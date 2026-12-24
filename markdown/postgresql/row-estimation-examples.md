<!-- 원문: https://www.postgresql.org/docs/19/row-estimation-examples.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 69.1. 행 추정 예제 {#ROW-ESTIMATION-EXAMPLES}

아래에 나오는 예제는 PostgreSQL 회귀 테스트 데이터베이스의 테이블을 사용합니다. 또한 `ANALYZE`는 통계를 생성할 때 무작위 샘플링을 사용하므로, 새로 `ANALYZE`를 할 때마다 결과가 조금씩 달라진다는 점에 유의하세요.

아주 간단한 쿼리부터 시작해 보겠습니다.

```text
EXPLAIN SELECT * FROM tenk1;

                         QUERY PLAN
-------------------------------------------------------------
 Seq Scan on tenk1  (cost=0.00..458.00 rows=10000 width=244)
```

플래너가 `tenk1`의 카디널리티를 결정하는 방법은 [14.2절](planner-stats.md)에서 다루지만, 완결성을 위해 여기서 반복합니다. 페이지 수와 행 수는 `pg_class`에서 조회합니다.

```text
SELECT relpages, reltuples FROM pg_class WHERE relname = 'tenk1';

 relpages | reltuples
----------+-----------
      358 |     10000
```

이 숫자들은 테이블에 대해 마지막으로 `VACUUM`이나 `ANALYZE`를 수행한 시점 기준입니다. 그런 다음 플래너는 테이블의 실제 현재 페이지 수를 가져옵니다(이는 테이블 스캔이 필요하지 않은 저렴한 작업입니다). 이 값이 `relpages`와 다르면 그에 따라 `reltuples`의 크기를 조정하여 현재 행 수 추정값을 구합니다. 위 예제에서는 `relpages`의 값이 최신이므로 행 추정값이 `reltuples`와 같습니다.

이제 `WHERE` 절에 범위 조건이 있는 예제로 넘어가 보겠습니다.

```text
EXPLAIN SELECT * FROM tenk1 WHERE unique1 < 1000;

                                   QUERY PLAN
-------------------------------------------------------------------​-------------
 Bitmap Heap Scan on tenk1  (cost=24.06..394.64 rows=1007 width=244)
   Recheck Cond: (unique1 < 1000)
   ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..23.80 rows=1007 width=0)
         Index Cond: (unique1 < 1000)
```

플래너는 `WHERE` 절 조건을 검토하고 `pg_operator`에서 연산자 `<`에 대한 선택도 함수를 조회합니다. 이 함수는 `oprrest` 열에 있으며, 이 경우의 항목은 `scalarltsel`입니다. `scalarltsel` 함수는 `pg_statistic`에서 `unique1`의 히스토그램을 가져옵니다. 수동으로 쿼리할 때는 더 간단한 `pg_stats` 뷰를 살펴보는 것이 더 편리합니다.

```text
SELECT histogram_bounds FROM pg_stats
WHERE tablename='tenk1' AND attname='unique1';

                   histogram_bounds
------------------------------------------------------
 {0,993,1997,3050,4040,5036,5957,7057,8029,9016,9995}
```

다음으로 히스토그램에서 "&lt; 1000"이 차지하는 비율을 계산합니다. 이것이 선택도입니다. 히스토그램은 범위를 빈도가 같은 버킷으로 나누므로, 값이 들어 있는 버킷을 찾아 그 버킷의 *일부*와 그 앞 버킷 *전부*를 세기만 하면 됩니다. 값 1000은 분명히 두 번째 버킷(993–1997)에 있습니다. 각 버킷 안에서 값이 선형으로 분포한다고 가정하면 선택도를 다음과 같이 계산할 수 있습니다.

```text
selectivity = (1 + (1000 - bucket[2].min)/(bucket[2].max - bucket[2].min))/num_buckets
            = (1 + (1000 - 993)/(1997 - 993))/10
            = 0.100697
```

즉, 버킷 하나 전체에 두 번째 버킷의 선형 비율을 더한 값을 버킷 수로 나눈 것입니다. 이제 추정 행 수를 선택도와 `tenk1`의 카디널리티의 곱으로 계산할 수 있습니다.

```text
rows = rel_cardinality * selectivity
     = 10000 * 0.100697
     = 1007  (rounding off)
```

다음으로 `WHERE` 절에 등호 조건이 있는 예제를 살펴보겠습니다.

```text
EXPLAIN SELECT * FROM tenk1 WHERE stringu1 = 'CRAAAA';

                        QUERY PLAN
----------------------------------------------------------
 Seq Scan on tenk1  (cost=0.00..483.00 rows=30 width=244)
   Filter: (stringu1 = 'CRAAAA'::name)
```

이번에도 플래너는 `WHERE` 절 조건을 검토하고 `=`에 대한 선택도 함수를 조회하며, 이는 `eqsel`입니다. 등호 추정에는 히스토그램이 유용하지 않습니다. 대신 *최빈값*(MCV) 목록을 사용하여 선택도를 결정합니다. MCV와 함께 나중에 유용할 몇 가지 추가 열을 살펴보겠습니다.

```sql
SELECT null_frac, n_distinct, most_common_vals, most_common_freqs FROM pg_stats
WHERE tablename='tenk1' AND attname='stringu1';

null_frac         | 0
n_distinct        | 676
most_common_vals  | {EJAAAA,BBAAAA,CRAAAA,FCAAAA,FEAAAA,GSAAAA,​JOAAAA,MCAAAA,NAAAAA,WGAAAA}
most_common_freqs | {0.00333333,0.003,0.003,0.003,0.003,0.003,​0.003,0.003,0.003,0.003}
```

`CRAAAA`가 MCV 목록에 나타나므로, 선택도는 단순히 최빈값 빈도(MCF) 목록의 해당 항목입니다.

```text
selectivity = mcf[3]
            = 0.003
```

앞에서와 같이 추정 행 수는 이 값과 `tenk1`의 카디널리티의 곱일 뿐입니다.

```text
rows = 10000 * 0.003
     = 30
```

이제 같은 쿼리이지만 MCV 목록에 없는 상수를 사용하는 경우를 살펴보겠습니다.

```text
EXPLAIN SELECT * FROM tenk1 WHERE stringu1 = 'xxx';

                        QUERY PLAN
----------------------------------------------------------
 Seq Scan on tenk1  (cost=0.00..483.00 rows=15 width=244)
   Filter: (stringu1 = 'xxx'::name)
```

이는 상당히 다른 문제입니다. 값이 MCV 목록에 *없을* 때 선택도를 어떻게 추정할까요? 접근 방식은 값이 목록에 없다는 사실을 모든 MCV의 빈도에 대한 지식과 결합하여 사용하는 것입니다.

```text
selectivity = (1 - sum(mcv_freqs))/(num_distinct - num_mcv)
            = (1 - (0.00333333 + 0.003 + 0.003 + 0.003 + 0.003 + 0.003 +
                    0.003 + 0.003 + 0.003 + 0.003))/(676 - 10)
            = 0.0014559
```

즉, MCV의 빈도를 모두 더하여 1에서 뺀 다음, *다른* 고유한 값의 개수로 나눕니다. 이는 열에서 MCV가 아닌 비율이 다른 모든 고유한 값에 균등하게 분포한다고 가정하는 것과 같습니다. 널 값이 없으므로 널에 대해 걱정할 필요가 없다는 점에 주목하세요(그렇지 않으면 분자에서 널 비율도 뺄 것입니다). 그런 다음 추정 행 수를 평소와 같이 계산합니다.

```text
rows = 10000 * 0.0014559
     = 15  (rounding off)
```

`unique1 < 1000`을 사용한 앞의 예제는 `scalarltsel`이 실제로 하는 일을 지나치게 단순화한 것입니다. 이제 MCV를 사용하는 예제를 보았으므로 세부 사항을 좀 더 채울 수 있습니다. `unique1`은 고유한 열이므로 MCV가 없기 때문에(분명히 어떤 값도 다른 값보다 더 흔하지 않습니다), 예제는 그 범위 안에서는 올바른 것이었습니다. 고유하지 않은 열에는 보통 히스토그램과 MCV 목록이 모두 있으며, *히스토그램에는 열 모집단 중 MCV가 나타내는 부분이 포함되지 않습니다*. 이렇게 하는 이유는 더 정밀하게 추정할 수 있기 때문입니다. 이 상황에서 `scalarltsel`은 조건(예: "&lt; 1000")을 MCV 목록의 각 값에 직접 적용하고, 조건이 참인 MCV의 빈도를 합산합니다. 이는 테이블에서 MCV인 부분 안에서의 선택도에 대한 정확한 추정값을 제공합니다. 그런 다음 위와 같은 방식으로 히스토그램을 사용하여 테이블에서 MCV가 아닌 부분의 선택도를 추정하고, 두 숫자를 결합하여 전체 선택도를 추정합니다. 예를 들어 다음을 살펴보세요.

```text
EXPLAIN SELECT * FROM tenk1 WHERE stringu1 < 'IAAAAA';

                         QUERY PLAN
------------------------------------------------------------
 Seq Scan on tenk1  (cost=0.00..483.00 rows=3077 width=244)
   Filter: (stringu1 < 'IAAAAA'::name)
```

`stringu1`에 대한 MCV 정보는 이미 보았고, 그 히스토그램은 다음과 같습니다.

```text
SELECT histogram_bounds FROM pg_stats
WHERE tablename='tenk1' AND attname='stringu1';

                                histogram_bounds
-------------------------------------------------------------------​-------------
 {AAAAAA,CQAAAA,FRAAAA,IBAAAA,KRAAAA,NFAAAA,PSAAAA,SGAAAA,VAAAAA,​XLAAAA,ZZAAAA}
```

MCV 목록을 확인하면 조건 `stringu1 < 'IAAAAA'`가 처음 여섯 항목에서는 충족되고 마지막 네 항목에서는 충족되지 않음을 알 수 있습니다. 따라서 모집단의 MCV 부분 안에서의 선택도는 다음과 같습니다.

```text
selectivity = sum(relevant mvfs)
            = 0.00333333 + 0.003 + 0.003 + 0.003 + 0.003 + 0.003
            = 0.01833333
```

모든 MCF를 합산하면 모집단 중 MCV가 나타내는 전체 비율이 0.03033333이고, 따라서 히스토그램이 나타내는 비율이 0.96966667이라는 것도 알 수 있습니다(이번에도 널이 없으며, 널이 있었다면 여기서 제외해야 합니다). 값 `IAAAAA`는 세 번째 히스토그램 버킷의 거의 끝에 놓인다는 것을 알 수 있습니다. 여러 문자의 빈도에 대한 다소 조악한 가정을 사용하여, 플래너는 히스토그램 모집단에서 `IAAAAA`보다 작은 부분에 대해 추정값 0.298387에 이릅니다. 그런 다음 MCV 모집단과 비 MCV 모집단에 대한 추정값을 결합합니다.

```text
selectivity = mcv_selectivity + histogram_selectivity * histogram_fraction
            = 0.01833333 + 0.298387 * 0.96966667
            = 0.307669

rows        = 10000 * 0.307669
            = 3077  (rounding off)
```

이 특정 예제에서는 열 분포가 실제로 꽤 평평하기 때문에(이 특정 값들이 다른 값보다 더 흔하다고 보여 주는 통계는 대부분 샘플링 오차 때문입니다) MCV 목록에 의한 보정이 상당히 작습니다. 일부 값이 다른 값보다 훨씬 더 흔한 보다 일반적인 경우에는, 최빈값에 대한 선택도를 정확하게 구하므로 이 복잡한 과정이 정확도를 유용하게 개선합니다.

이제 `WHERE` 절에 조건이 둘 이상 있는 경우를 살펴보겠습니다.

```text
EXPLAIN SELECT * FROM tenk1 WHERE unique1 < 1000 AND stringu1 = 'xxx';

                                   QUERY PLAN
-------------------------------------------------------------------​-------------
 Bitmap Heap Scan on tenk1  (cost=23.80..396.91 rows=1 width=244)
   Recheck Cond: (unique1 < 1000)
   Filter: (stringu1 = 'xxx'::name)
   ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..23.80 rows=1007 width=0)
         Index Cond: (unique1 < 1000)
```

플래너는 두 조건이 독립적이라고 가정하므로, 절의 개별 선택도를 서로 곱할 수 있습니다.

```text
selectivity = selectivity(unique1 < 1000) * selectivity(stringu1 = 'xxx')
            = 0.100697 * 0.0014559
            = 0.0001466

rows        = 10000 * 0.0001466
            = 1  (rounding off)
```

비트맵 인덱스 스캔이 반환할 것으로 추정되는 행 수는 인덱스와 함께 사용된 조건만 반영한다는 점에 주목하세요. 이는 이후의 힙 가져오기에 대한 비용 추정에 영향을 주므로 중요합니다.

마지막으로 조인이 포함된 쿼리를 살펴보겠습니다.

```text
EXPLAIN SELECT * FROM tenk1 t1, tenk2 t2
WHERE t1.unique1 < 50 AND t1.unique2 = t2.unique2;

                                      QUERY PLAN
-------------------------------------------------------------------​-------------------
 Nested Loop  (cost=4.64..456.23 rows=50 width=488)
   ->  Bitmap Heap Scan on tenk1 t1  (cost=4.64..142.17 rows=50 width=244)
         Recheck Cond: (unique1 < 50)
         ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..4.63 rows=50 width=0)
               Index Cond: (unique1 < 50)
   ->  Index Scan using tenk2_unique2 on tenk2 t2  (cost=0.00..6.27 rows=1 width=244)
         Index Cond: (unique2 = t1.unique2)
```

`tenk1`에 대한 제한 `unique1 < 50`은 중첩 루프 조인 전에 평가됩니다. 이는 앞의 범위 예제와 비슷하게 처리됩니다. 이번에는 값 50이 `unique1` 히스토그램의 첫 번째 버킷에 들어갑니다.

```text
selectivity = (0 + (50 - bucket[1].min)/(bucket[1].max - bucket[1].min))/num_buckets
            = (0 + (50 - 0)/(993 - 0))/10
            = 0.005035

rows        = 10000 * 0.005035
            = 50  (rounding off)
```

조인에 대한 제한은 `t2.unique2 = t1.unique2`입니다. 연산자는 익숙한 `=`일 뿐이지만, 선택도 함수는 `pg_operator`의 `oprjoin` 열에서 얻으며 `eqjoinsel`입니다. `eqjoinsel`은 `tenk2`와 `tenk1` 모두에 대한 통계 정보를 조회합니다.

```text
SELECT tablename, null_frac,n_distinct, most_common_vals FROM pg_stats
WHERE tablename IN ('tenk1', 'tenk2') AND attname='unique2';

tablename  | null_frac | n_distinct | most_common_vals
-----------+-----------+------------+------------------
 tenk1     |         0 |         -1 |
 tenk2     |         0 |         -1 |
```

이 경우 `unique2`에 대한 MCV 정보가 없고 모든 값이 고유한 것으로 보이므로(n_distinct = -1), 두 릴레이션에 대한 행 수 추정값(num_rows. 표시되지 않았지만 "tenk"입니다)과 열의 널 비율(둘 다 0입니다)에 의존하는 알고리즘을 사용합니다.

```text
selectivity = (1 - null_frac1) * (1 - null_frac2) / max(num_rows1, num_rows2)
            = (1 - 0) * (1 - 0) / max(10000, 10000)
            = 0.0001
```

즉, 각 릴레이션에 대해 1에서 널 비율을 빼고, 더 큰 릴레이션의 행 수로 나눕니다(고유하지 않은 경우에는 이 값의 크기가 조정됩니다). 조인이 내보낼 가능성이 있는 행 수는 두 입력의 데카르트 곱의 카디널리티에 선택도를 곱하여 계산합니다.

```text
rows = (outer_cardinality * inner_cardinality) * selectivity
     = (50 * 10000) * 0.0001
     = 50
```

두 열에 대한 MCV 목록이 있었다면, `eqjoinsel`은 MCV 목록을 직접 비교하여 열 모집단 중 MCV가 나타내는 부분 안에서의 조인 선택도를 결정했을 것입니다. 모집단의 나머지에 대한 추정은 여기에 나온 것과 같은 접근 방식을 따릅니다.

`inner_cardinality`를 10000, 즉 `tenk2`의 수정되지 않은 크기로 표시했다는 점에 주목하세요. `EXPLAIN` 출력을 살펴보면 조인 행의 추정값이 50 \* 1, 즉 외부 행의 수에 `tenk2`에 대한 각 내부 인덱스 스캔에서 얻는 추정 행 수를 곱한 값에서 나온 것처럼 보일 수 있습니다. 하지만 그렇지 않습니다. 조인 릴레이션의 크기는 특정 조인 플랜을 고려하기 전에 추정됩니다. 모든 것이 잘 작동하면 조인 크기를 추정하는 두 가지 방법은 거의 같은 답을 내지만, 반올림 오차와 다른 요인 때문에 때로는 크게 달라집니다.

더 자세한 내용에 관심이 있는 경우, (`WHERE` 절을 적용하기 전의) 테이블 크기 추정은 `src/backend/optimizer/util/plancat.c`에서 이루어집니다. 절 선택도에 대한 일반 로직은 `src/backend/optimizer/path/clausesel.c`에 있습니다. 연산자별 선택도 함수는 대부분 `src/backend/utils/adt/selfuncs.c`에 있습니다.
