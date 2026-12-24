<!-- 원문: https://www.postgresql.org/docs/19/jit-decision.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 30.2. 언제 JIT를 사용하는가? {#JIT-DECISION}

JIT 컴파일은 주로 오래 실행되고 CPU에 의해 제한되는 쿼리에 이롭습니다. 이런 쿼리는 분석 쿼리인 경우가 많습니다. 짧은 쿼리에서는 JIT 컴파일을 수행하는 추가 오버헤드가 절약할 수 있는 시간보다 큰 경우가 많습니다.

JIT 컴파일을 사용할지 결정하기 위해 쿼리의 총 추정 비용([69장](https://www.postgresql.org/docs/19/planner-stats-details.html)과 [19.7.2절](runtime-config-query.md#RUNTIME-CONFIG-QUERY-CONSTANTS) 참고)을 사용합니다. 쿼리의 추정 비용을 [jit_above_cost](runtime-config-query.md#GUC-JIT-ABOVE-COST) 설정과 비교합니다. 비용이 더 높으면 JIT 컴파일을 수행합니다. 그런 다음 두 가지 결정이 더 필요합니다. 첫째, 추정 비용이 [jit_inline_above_cost](runtime-config-query.md#GUC-JIT-INLINE-ABOVE-COST) 설정보다 크면 쿼리에 사용된 짧은 함수와 연산자를 인라인합니다. 둘째, 추정 비용이 [jit_optimize_above_cost](runtime-config-query.md#GUC-JIT-OPTIMIZE-ABOVE-COST) 설정보다 크면 생성된 코드를 개선하기 위해 비용이 많이 드는 최적화를 적용합니다. 이 옵션은 각각 JIT 컴파일 오버헤드를 늘리지만 쿼리 실행 시간을 상당히 줄일 수 있습니다.

비용에 기반한 이 결정은 실행 시점이 아니라 플랜 시점에 이루어집니다. 즉 준비된 문을 사용하고 일반 플랜([PREPARE](sql-prepare.md) 참고)을 사용할 때는, 실행 시점의 설정이 아니라 준비 시점에 적용되던 구성 매개변수의 값이 결정을 제어합니다.

!!! note "Note"

    [jit](runtime-config-query.md#GUC-JIT)가 `off`로 설정되어 있거나 사용할 수 있는 JIT 구현이 없으면(예를 들어 서버가 `--with-llvm` 없이 컴파일되었으면), 위의 기준에 따라 이롭더라도 JIT를 수행하지 않습니다. [jit](runtime-config-query.md#GUC-JIT)를 `off`로 설정하면 플랜 시점과 실행 시점 모두에 효과가 있습니다.

[EXPLAIN](sql-explain.md)을 사용하여 JIT를 사용하는지 확인할 수 있습니다. 예를 들어 다음은 JIT를 사용하지 않는 쿼리입니다.

```text
=# EXPLAIN ANALYZE SELECT SUM(relpages) FROM pg_class;
                                                 QUERY PLAN
-------------------------------------------------------------------​------------------------------------------
 Aggregate  (cost=16.27..16.29 rows=1 width=8) (actual time=0.303..0.303 rows=1.00 loops=1)
   Buffers: shared hit=14
   ->  Seq Scan on pg_class  (cost=0.00..15.42 rows=342 width=4) (actual time=0.017..0.111 rows=356.00 loops=1)
         Buffers: shared hit=14
 Planning Time: 0.116 ms
 Execution Time: 0.365 ms
```

플랜의 비용을 고려하면 JIT를 사용하지 않은 것은 매우 합리적입니다. JIT의 비용이 잠재적인 절약보다 컸을 것이기 때문입니다. 비용 한도를 조정하면 JIT를 사용하게 됩니다.

```text
=# SET jit_above_cost = 10;
SET
=# EXPLAIN ANALYZE SELECT SUM(relpages) FROM pg_class;
                                                 QUERY PLAN
-------------------------------------------------------------------​------------------------------------------
 Aggregate  (cost=16.27..16.29 rows=1 width=8) (actual time=6.049..6.049 rows=1.00 loops=1)
   Buffers: shared hit=14
   ->  Seq Scan on pg_class  (cost=0.00..15.42 rows=342 width=4) (actual time=0.019..0.052 rows=356.00 loops=1)
         Buffers: shared hit=14
 Planning Time: 0.133 ms
 JIT:
   Functions: 3
   Options: Inlining false, Optimization false, Expressions true, Deforming true
   Timing: Generation 1.259 ms (Deform 0.000 ms), Inlining 0.000 ms, Optimization 0.797 ms, Emission 5.048 ms, Total 7.104 ms
 Execution Time: 7.416 ms
```

여기서 볼 수 있듯이 JIT를 사용했지만 인라이닝과 비용이 많이 드는 최적화는 사용하지 않았습니다. [jit_inline_above_cost](runtime-config-query.md#GUC-JIT-INLINE-ABOVE-COST)나 [jit_optimize_above_cost](runtime-config-query.md#GUC-JIT-OPTIMIZE-ABOVE-COST)도 낮추면 이것이 바뀝니다.
