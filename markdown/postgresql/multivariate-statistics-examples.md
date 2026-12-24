<!-- 원문: https://www.postgresql.org/docs/19/multivariate-statistics-examples.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 69.2. 다변량 통계 예제 {#MULTIVARIATE-STATISTICS-EXAMPLES}

## 69.2.1. 함수 종속성 {#FUNCTIONAL-DEPENDENCIES}

다변량 상관관계는 두 열에 같은 값이 들어 있는, 열이 두 개인 테이블이라는 매우 단순한 데이터 집합으로 보여 줄 수 있습니다.

```sql
CREATE TABLE t (a INT, b INT);
INSERT INTO t SELECT i % 100, i % 100 FROM generate_series(1, 10000) s(i);
ANALYZE t;
```

[14.2절](planner-stats.md)에서 설명한 것처럼, 플래너는 `pg_class`에서 얻은 페이지 수와 행 수를 사용하여 `t`의 카디널리티를 결정할 수 있습니다.

```text
SELECT relpages, reltuples FROM pg_class WHERE relname = 't';

 relpages | reltuples
----------+-----------
       45 |     10000
```

데이터 분포는 매우 단순합니다. 각 열에는 고유한 값이 100개뿐이며 균등하게 분포되어 있습니다.

다음 예제는 `a` 열에 대한 `WHERE` 조건을 추정한 결과를 보여 줍니다.

```text
EXPLAIN (ANALYZE, TIMING OFF, BUFFERS OFF) SELECT * FROM t WHERE a = 1;
                                 QUERY PLAN
-------------------------------------------------------------------​------------
 Seq Scan on t  (cost=0.00..170.00 rows=100 width=8) (actual rows=100.00 loops=1)
   Filter: (a = 1)
   Rows Removed by Filter: 9900
```

플래너는 조건을 검토하여 이 절의 선택도를 1%로 결정합니다. 이 추정값을 실제 행 수와 비교하면 추정이 매우 정확함을 알 수 있습니다(테이블이 아주 작기 때문에 사실상 정확히 일치합니다). `WHERE` 조건을 `b` 열을 사용하도록 변경해도 동일한 플랜이 생성됩니다. 하지만 같은 조건을 두 열 모두에 적용하고 `AND`로 결합하면 어떤 일이 일어나는지 살펴보세요.

```text
EXPLAIN (ANALYZE, TIMING OFF, BUFFERS OFF) SELECT * FROM t WHERE a = 1 AND b = 1;
                                 QUERY PLAN
-------------------------------------------------------------------​----------
 Seq Scan on t  (cost=0.00..195.00 rows=1 width=8) (actual rows=100.00 loops=1)
   Filter: ((a = 1) AND (b = 1))
   Rows Removed by Filter: 9900
```

플래너는 각 조건의 선택도를 개별적으로 추정하여 위와 같은 1% 추정값에 이릅니다. 그런 다음 조건들이 독립적이라고 가정하여 선택도를 곱하므로, 최종 선택도 추정값은 겨우 0.01%가 됩니다. 조건과 일치하는 실제 행 수(100)가 두 자릿수 배만큼 더 많으므로 이는 상당한 과소 추정입니다.

이 문제는 두 열에 대한 함수 종속성 다변량 통계를 계산하도록 `ANALYZE`에 지시하는 통계 객체를 만들어 해결할 수 있습니다.

```text
CREATE STATISTICS stts (dependencies) ON a, b FROM t;
ANALYZE t;
EXPLAIN (ANALYZE, TIMING OFF, BUFFERS OFF) SELECT * FROM t WHERE a = 1 AND b = 1;
                                  QUERY PLAN
-------------------------------------------------------------------​------------
 Seq Scan on t  (cost=0.00..195.00 rows=100 width=8) (actual rows=100.00 loops=1)
   Filter: ((a = 1) AND (b = 1))
   Rows Removed by Filter: 9900
```

## 69.2.2. 다변량 N-Distinct 개수 {#MULTIVARIATE-NDISTINCT-COUNTS}

비슷한 문제는 `GROUP BY` 절이 생성할 그룹의 수와 같이 여러 열로 이루어진 집합의 카디널리티를 추정할 때도 발생합니다. `GROUP BY`에 열이 하나만 나열되면 n-distinct 추정값(HashAggregate 노드가 반환하는 추정 행 수로 볼 수 있습니다)은 매우 정확합니다.

```text
EXPLAIN (ANALYZE, TIMING OFF, BUFFERS OFF) SELECT COUNT(*) FROM t GROUP BY a;
                                       QUERY PLAN
-------------------------------------------------------------------​----------------------
 HashAggregate  (cost=195.00..196.00 rows=100 width=12) (actual rows=100.00 loops=1)
   Group Key: a
   ->  Seq Scan on t  (cost=0.00..145.00 rows=10000 width=4) (actual rows=10000.00 loops=1)
```

하지만 다변량 통계가 없으면, 다음 예제처럼 `GROUP BY`에 두 열이 있는 쿼리의 그룹 수 추정값은 한 자릿수 배만큼 어긋납니다.

```text
EXPLAIN (ANALYZE, TIMING OFF, BUFFERS OFF) SELECT COUNT(*) FROM t GROUP BY a, b;
                                       QUERY PLAN
-------------------------------------------------------------------​-------------------------
 HashAggregate  (cost=220.00..230.00 rows=1000 width=16) (actual rows=100.00 loops=1)
   Group Key: a, b
   ->  Seq Scan on t  (cost=0.00..145.00 rows=10000 width=8) (actual rows=10000.00 loops=1)
```

두 열에 대한 n-distinct 개수를 포함하도록 통계 객체를 다시 정의하면 추정이 훨씬 개선됩니다.

```text
DROP STATISTICS stts;
CREATE STATISTICS stts (dependencies, ndistinct) ON a, b FROM t;
ANALYZE t;
EXPLAIN (ANALYZE, TIMING OFF, BUFFERS OFF) SELECT COUNT(*) FROM t GROUP BY a, b;
                                       QUERY PLAN
-------------------------------------------------------------------​-------------------------
 HashAggregate  (cost=220.00..221.00 rows=100 width=16) (actual rows=100.00 loops=1)
   Group Key: a, b
   ->  Seq Scan on t  (cost=0.00..145.00 rows=10000 width=8) (actual rows=10000.00 loops=1)
```

## 69.2.3. MCV 목록 {#MCV-LISTS}

[69.2.1절](#FUNCTIONAL-DEPENDENCIES)에서 설명한 것처럼 함수 종속성은 매우 저렴하고 효율적인 유형의 통계이지만, 전역적이라는 성격(개별 열 값 사이가 아니라 열 수준에서만 종속성을 추적합니다)이 주된 한계입니다.

이 절에서는 [69.1절](row-estimation-examples.md)에서 설명한 열별 통계를 간단히 확장한 MCV(최빈값) 목록의 다변량 변형을 소개합니다. 이 통계는 개별 값을 저장하여 그 한계를 해결하지만, `ANALYZE`에서 통계를 만드는 비용, 저장 공간, 계획 시간 면에서 당연히 더 비쌉니다.

[69.2.1절](#FUNCTIONAL-DEPENDENCIES)의 쿼리를 다시 살펴보되, 이번에는 같은 열 집합에 대해 MCV 목록을 만들어 보겠습니다(플래너가 새로 만든 통계를 사용하도록 함수 종속성을 반드시 삭제하세요).

```text
DROP STATISTICS stts;
CREATE STATISTICS stts2 (mcv) ON a, b FROM t;
ANALYZE t;
EXPLAIN (ANALYZE, TIMING OFF, BUFFERS OFF) SELECT * FROM t WHERE a = 1 AND b = 1;
                                   QUERY PLAN
-------------------------------------------------------------------​------------
 Seq Scan on t  (cost=0.00..195.00 rows=100 width=8) (actual rows=100.00 loops=1)
   Filter: ((a = 1) AND (b = 1))
   Rows Removed by Filter: 9900
```

추정은 함수 종속성을 사용할 때만큼 정확하며, 이는 대체로 테이블이 꽤 작고 고유한 값의 개수가 적은 단순한 분포를 가지고 있기 때문입니다. 함수 종속성이 그다지 잘 처리하지 못했던 두 번째 쿼리를 살펴보기 전에, MCV 목록을 조금 살펴보겠습니다.

집합 반환 함수 `pg_mcv_list_items`를 사용하여 MCV 목록을 살펴볼 수 있습니다.

```text
SELECT m.* FROM pg_statistic_ext JOIN pg_statistic_ext_data ON (oid = stxoid),
                pg_mcv_list_items(stxdmcv) m WHERE stxname = 'stts2';
 index |  values  | nulls | frequency | base_frequency
-------+----------+-------+-----------+----------------
     0 | {0, 0}   | {f,f} |      0.01 |         0.0001
     1 | {1, 1}   | {f,f} |      0.01 |         0.0001
   ...
    49 | {49, 49} | {f,f} |      0.01 |         0.0001
    50 | {50, 50} | {f,f} |      0.01 |         0.0001
   ...
    97 | {97, 97} | {f,f} |      0.01 |         0.0001
    98 | {98, 98} | {f,f} |      0.01 |         0.0001
    99 | {99, 99} | {f,f} |      0.01 |         0.0001
(100 rows)
```

이는 두 열에 100개의 고유한 조합이 있고, 모든 조합의 가능성이 거의 같음(각각 1% 빈도)을 확인해 줍니다. 기준 빈도(base frequency)는 다중 열 통계가 없는 것처럼 열별 통계에서 계산한 빈도입니다. 어느 한 열에라도 널 값이 있었다면 `nulls` 열에서 확인할 수 있었을 것입니다.

선택도를 추정할 때 플래너는 MCV 목록의 항목에 모든 조건을 적용한 다음 일치하는 항목의 빈도를 합산합니다. 자세한 내용은 `src/backend/statistics/mcv.c`의 `mcv_clauselist_selectivity`를 참고하세요.

함수 종속성과 비교하면 MCV 목록에는 두 가지 주요 장점이 있습니다. 첫째, 목록이 실제 값을 저장하므로 어떤 조합이 양립할 수 있는지 판단할 수 있습니다.

```text
EXPLAIN (ANALYZE, TIMING OFF, BUFFERS OFF) SELECT * FROM t WHERE a = 1 AND b = 10;
                                 QUERY PLAN
-------------------------------------------------------------------​--------
 Seq Scan on t  (cost=0.00..195.00 rows=1 width=8) (actual rows=0.00 loops=1)
   Filter: ((a = 1) AND (b = 10))
   Rows Removed by Filter: 10000
```

둘째, MCV 목록은 함수 종속성처럼 등호 절만이 아니라 더 넓은 범위의 절 유형을 처리합니다. 예를 들어 같은 테이블에 대한 다음 범위 쿼리를 살펴보세요.

```text
EXPLAIN (ANALYZE, TIMING OFF, BUFFERS OFF) SELECT * FROM t WHERE a <= 49 AND b > 49;
                                QUERY PLAN
-------------------------------------------------------------------​--------
 Seq Scan on t  (cost=0.00..195.00 rows=1 width=8) (actual rows=0.00 loops=1)
   Filter: ((a <= 49) AND (b > 49))
   Rows Removed by Filter: 10000
```
