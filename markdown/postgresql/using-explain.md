<!-- 원문: https://www.postgresql.org/docs/19/using-explain.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 14.1. `EXPLAIN` 사용하기 {#USING-EXPLAIN}

PostgreSQL은 받은 각 쿼리에 대해 *쿼리 플랜*을 만듭니다. 쿼리 구조와 데이터의 속성에 맞는 올바른 플랜을 선택하는 것은 좋은 성능을 위해 절대적으로 중요하므로, 시스템에는 좋은 플랜을 선택하려고 하는 복잡한 *플래너*가 포함되어 있습니다. [`EXPLAIN`](sql-explain.md) 명령을 사용하여 플래너가 어떤 쿼리에 대해 어떤 쿼리 플랜을 만드는지 볼 수 있습니다. 플랜 읽기는 숙달하는 데 어느 정도 경험이 필요한 기술이지만, 이 절에서는 기초를 다루려고 합니다.

이 절의 예제는 v18 개발 소스를 사용하여 `VACUUM ANALYZE`를 수행한 후 회귀 테스트 데이터베이스에서 가져온 것입니다. 예제를 직접 시도하면 비슷한 결과를 얻을 수 있지만, `ANALYZE`의 통계는 정확한 값이 아니라 무작위 샘플이고 비용은 본질적으로 플랫폼에 어느 정도 의존하므로, 추정 비용과 행 수는 약간 다를 수 있습니다.

예제에서는 간결하고 사람이 읽기 편리한 `EXPLAIN`의 기본 "text" 출력 형식을 사용합니다. 추가 분석을 위해 `EXPLAIN`의 출력을 프로그램에 전달하려면 대신 기계가 읽을 수 있는 출력 형식(XML, JSON, YAML) 가운데 하나를 사용해야 합니다.

## 14.1.1. `EXPLAIN` 기초 {#USING-EXPLAIN-BASICS}

쿼리 플랜의 구조는 *플랜 노드*의 트리입니다. 트리의 맨 아래 수준에 있는 노드는 스캔 노드이며, 테이블에서 원시 행을 반환합니다. 테이블 접근 방법에 따라 순차 스캔, 인덱스 스캔, 비트맵 인덱스 스캔 등 서로 다른 유형의 스캔 노드가 있습니다. `FROM`에 있는 `VALUES` 절과 집합 반환 함수처럼 테이블이 아닌 행 원본도 있으며, 이들에는 자체 스캔 노드 유형이 있습니다. 쿼리에서 원시 행에 대한 조인, 집계, 정렬 또는 기타 연산이 필요하면, 스캔 노드 위에 이 연산을 수행하는 추가 노드가 있습니다. 역시 이 연산을 하는 방법은 보통 둘 이상 있으므로 여기에도 서로 다른 노드 유형이 나타날 수 있습니다. `EXPLAIN`의 출력에는 플랜 트리의 각 노드마다 한 줄이 있으며, 기본 노드 유형과 그 플랜 노드의 실행에 대해 플래너가 추정한 비용을 보여 줍니다. 노드의 추가 속성을 보여 주기 위해 노드의 요약 줄에서 들여 쓴 추가 줄이 나타날 수 있습니다. 맨 첫 번째 줄(최상위 노드의 요약 줄)에는 플랜의 총 추정 실행 비용이 있습니다. 플래너가 최소화하려고 하는 것이 바로 이 숫자입니다.

출력이 어떤 모습인지 보여 주기 위한 간단한 예는 다음과 같습니다.

```text
EXPLAIN SELECT * FROM tenk1;

                         QUERY PLAN
-------------------------------------------------------------
 Seq Scan on tenk1  (cost=0.00..445.00 rows=10000 width=244)
```

이 쿼리에는 `WHERE` 절이 없으므로 테이블의 모든 행을 스캔해야 합니다. 따라서 플래너는 단순한 순차 스캔 플랜을 사용하기로 선택했습니다. 괄호 안에 있는 숫자는 다음과 같습니다(왼쪽에서 오른쪽으로).

-   추정 시작 비용. 출력 단계가 시작될 수 있기 전에 소비되는 시간입니다. 예를 들면 정렬 노드에서 정렬을 수행하는 시간입니다.

-   추정 총비용. 플랜 노드가 끝까지 실행된다는, 즉 사용할 수 있는 모든 행을 가져온다는 가정하에 표시됩니다. 실제로는 노드의 부모 노드가 사용할 수 있는 모든 행을 읽기 전에 중단할 수 있습니다(아래의 `LIMIT` 예제 참고).

-   이 플랜 노드가 출력하는 행의 추정 수. 역시 노드가 끝까지 실행된다고 가정합니다.

-   이 플랜 노드가 출력하는 행의 추정 평균 너비(바이트).

비용은 플래너의 비용 매개변수로 결정되는 임의의 단위로 측정됩니다([19.7.2절](runtime-config-query.md#RUNTIME-CONFIG-QUERY-CONSTANTS) 참고). 전통적인 관행은 비용을 디스크 페이지 가져오기 단위로 측정하는 것입니다. 즉, [seq_page_cost](runtime-config-query.md#GUC-SEQ-PAGE-COST)는 관례적으로 `1.0`으로 설정되고 다른 비용 매개변수는 그에 상대적으로 설정됩니다. 이 절의 예제는 기본 비용 매개변수로 실행한 것입니다.

상위 수준 노드의 비용에는 모든 자식 노드의 비용이 포함된다는 점을 이해하는 것이 중요합니다. 비용은 플래너가 신경 쓰는 것만 반영한다는 점을 인식하는 것도 중요합니다. 특히 비용은 출력 값을 텍스트 형식으로 변환하거나 클라이언트로 전송하는 데 소비되는 시간을 고려하지 않습니다. 이는 실제 경과 시간에서 중요한 요인이 될 수 있지만, 플래너는 플랜을 변경하여 이 비용을 바꿀 수 없으므로 무시합니다. (모든 올바른 플랜은 같은 행 집합을 출력한다고 믿습니다.)

`rows` 값은 플랜 노드가 처리하거나 스캔한 행의 수가 아니라 노드가 내보낸 행의 수이므로 약간 까다롭습니다. 노드에 적용되는 `WHERE` 절 조건으로 필터링되므로 스캔한 수보다 적은 경우가 많습니다. 이상적으로 최상위 수준의 행 추정치는 쿼리가 실제로 반환, 갱신, 삭제한 행의 수에 가까울 것입니다.

예제로 돌아가겠습니다.

```text
EXPLAIN SELECT * FROM tenk1;

                         QUERY PLAN
-------------------------------------------------------------
 Seq Scan on tenk1  (cost=0.00..445.00 rows=10000 width=244)
```

이 숫자들은 매우 간단하게 도출됩니다. 다음을 실행하면

```sql
SELECT relpages, reltuples FROM pg_class WHERE relname = 'tenk1';
```

`tenk1`에 디스크 페이지 345개와 행 10000개가 있음을 알 수 있습니다. 추정 비용은 (읽은 디스크 페이지 \* [seq_page_cost](runtime-config-query.md#GUC-SEQ-PAGE-COST)) + (스캔한 행 \* [cpu_tuple_cost](runtime-config-query.md#GUC-CPU-TUPLE-COST))로 계산됩니다. 기본적으로 `seq_page_cost`는 1.0이고 `cpu_tuple_cost`는 0.01이므로 추정 비용은 (345 \* 1.0) + (10000 \* 0.01) = 445입니다.

이제 쿼리를 수정하여 `WHERE` 조건을 추가해 보겠습니다.

```text
EXPLAIN SELECT * FROM tenk1 WHERE unique1 < 7000;

                         QUERY PLAN
------------------------------------------------------------
 Seq Scan on tenk1  (cost=0.00..470.00 rows=7000 width=244)
   Filter: (unique1 < 7000)
```

`EXPLAIN` 출력에 `WHERE` 절이 Seq Scan 플랜 노드에 붙은 "filter" 조건으로 적용됨이 표시된다는 점에 주목하세요. 이는 플랜 노드가 스캔하는 각 행에 대해 조건을 확인하고 조건을 통과한 행만 출력한다는 의미입니다. `WHERE` 절 때문에 출력 행의 추정치가 줄었습니다. 하지만 스캔은 여전히 10000개의 행을 모두 방문해야 하므로 비용은 줄지 않았습니다. 실제로는 `WHERE` 조건을 확인하는 데 소비된 추가 CPU 시간을 반영하여 약간(정확히는 10000 \* [cpu_operator_cost](runtime-config-query.md#GUC-CPU-OPERATOR-COST)만큼) 올라갔습니다.

이 쿼리가 선택하는 실제 행 수는 7000이지만 `rows` 추정치는 근삿값일 뿐입니다. 이 실험을 재현해 보면 약간 다른 추정치를 얻을 수 있습니다. 또한 `ANALYZE`가 생성하는 통계는 테이블의 무작위 샘플에서 가져오므로, 추정치는 각 `ANALYZE` 명령 후에 바뀔 수 있습니다.

이제 조건을 더 제한적으로 만들어 보겠습니다.

```text
EXPLAIN SELECT * FROM tenk1 WHERE unique1 < 100;

                                  QUERY PLAN
-------------------------------------------------------------------​-----------
 Bitmap Heap Scan on tenk1  (cost=5.06..224.98 rows=100 width=244)
   Recheck Cond: (unique1 < 100)
   ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..5.04 rows=100 width=0)
         Index Cond: (unique1 < 100)
```

여기에서 플래너는 두 단계 플랜을 사용하기로 결정했습니다. 자식 플랜 노드가 인덱스를 방문하여 인덱스 조건과 일치하는 행의 위치를 찾은 다음, 상위 플랜 노드가 테이블 자체에서 그 행들을 실제로 가져옵니다. 행을 따로 가져오는 것은 순차적으로 읽는 것보다 비용이 훨씬 많이 들지만, 테이블의 모든 페이지를 방문할 필요가 없으므로 이 방법이 여전히 순차 스캔보다 비용이 적게 듭니다. (두 플랜 수준을 사용하는 이유는, 상위 플랜 노드가 별도로 가져오는 비용을 최소화하기 위해 인덱스가 식별한 행 위치를 읽기 전에 물리적 순서로 정렬하기 때문입니다. 노드 이름에 언급된 "bitmap"은 정렬을 수행하는 메커니즘입니다.)

이제 `WHERE` 절에 다른 조건을 추가해 보겠습니다.

```text
EXPLAIN SELECT * FROM tenk1 WHERE unique1 < 100 AND stringu1 = 'xxx';

                                  QUERY PLAN
-------------------------------------------------------------------​-----------
 Bitmap Heap Scan on tenk1  (cost=5.04..225.20 rows=1 width=244)
   Recheck Cond: (unique1 < 100)
   Filter: (stringu1 = 'xxx'::name)
   ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..5.04 rows=100 width=0)
         Index Cond: (unique1 < 100)
```

추가한 조건 `stringu1 = 'xxx'`는 출력 행 수 추정치를 줄이지만, 여전히 같은 행 집합을 방문해야 하므로 비용은 줄이지 않습니다. 이 인덱스는 `unique1` 열에만 있으므로 `stringu1` 절을 인덱스 조건으로 적용할 수 없기 때문입니다. 대신 인덱스를 사용하여 가져온 행에 필터로 적용됩니다. 따라서 이 추가 확인을 반영하여 비용은 실제로 약간 올라갔습니다.

경우에 따라 플래너는 "단순한" 인덱스 스캔 플랜을 선호합니다.

```text
EXPLAIN SELECT * FROM tenk1 WHERE unique1 = 42;

                                 QUERY PLAN
-------------------------------------------------------------------​----------
 Index Scan using tenk1_unique1 on tenk1  (cost=0.29..8.30 rows=1 width=244)
   Index Cond: (unique1 = 42)
```

이 유형의 플랜에서는 테이블 행을 인덱스 순서로 가져오므로 읽는 비용이 더 많이 들지만, 행이 매우 적어서 행 위치를 정렬하는 추가 비용을 들일 가치가 없습니다. 이 플랜 유형은 단일 행만 가져오는 쿼리에서 가장 자주 볼 수 있습니다. 또한 인덱스 순서와 일치하는 `ORDER BY` 조건이 있는 쿼리에도 자주 사용됩니다. `ORDER BY`를 만족하는 데 추가 정렬 단계가 필요하지 않기 때문입니다. 이 예제에서 `ORDER BY unique1`을 추가하면, 인덱스가 이미 요청한 순서를 암시적으로 제공하므로 같은 플랜을 사용합니다.

플래너는 `ORDER BY` 절을 여러 가지 방법으로 구현할 수 있습니다. 위의 예제는 이런 정렬 절이 암시적으로 구현될 수 있음을 보여 줍니다. 플래너는 명시적인 `Sort` 단계를 추가할 수도 있습니다.

```text
EXPLAIN SELECT * FROM tenk1 ORDER BY unique1;

                            QUERY PLAN
-------------------------------------------------------------------
 Sort  (cost=1109.39..1134.39 rows=10000 width=244)
   Sort Key: unique1
   ->  Seq Scan on tenk1  (cost=0.00..445.00 rows=10000 width=244)
```

플랜의 일부가 필요한 정렬 키의 접두사에 대한 순서를 보장하면, 플래너는 대신 `Incremental Sort` 단계를 사용하기로 결정할 수 있습니다.

```text
EXPLAIN SELECT * FROM tenk1 ORDER BY hundred, ten LIMIT 100;

                                              QUERY PLAN
-------------------------------------------------------------------​-----------------------------
 Limit  (cost=19.35..39.49 rows=100 width=244)
   ->  Incremental Sort  (cost=19.35..2033.39 rows=10000 width=244)
         Sort Key: hundred, ten
         Presorted Key: hundred
         ->  Index Scan using tenk1_hundred on tenk1  (cost=0.29..1574.20 rows=10000 width=244)
```

일반적인 정렬에 비해 증분 정렬은 전체 결과 집합을 정렬하기 전에 튜플을 반환할 수 있게 하며, 이는 특히 `LIMIT` 쿼리의 최적화를 가능하게 합니다. 또한 메모리 사용량과 정렬이 디스크로 넘칠 가능성을 줄일 수 있지만, 결과 집합을 여러 정렬 배치로 나누는 오버헤드가 증가하는 대가가 따릅니다.

`WHERE`에서 참조하는 여러 열에 별도의 인덱스가 있으면 플래너는 인덱스의 AND 또는 OR 조합을 사용하기로 선택할 수 있습니다.

```text
EXPLAIN SELECT * FROM tenk1 WHERE unique1 < 100 AND unique2 > 9000;

                                     QUERY PLAN
-------------------------------------------------------------------​------------------
 Bitmap Heap Scan on tenk1  (cost=25.07..60.11 rows=10 width=244)
   Recheck Cond: ((unique1 < 100) AND (unique2 > 9000))
   ->  BitmapAnd  (cost=25.07..25.07 rows=10 width=0)
         ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..5.04 rows=100 width=0)
               Index Cond: (unique1 < 100)
         ->  Bitmap Index Scan on tenk1_unique2  (cost=0.00..19.78 rows=999 width=0)
               Index Cond: (unique2 > 9000)
```

하지만 이렇게 하려면 두 인덱스를 모두 방문해야 하므로, 인덱스 하나만 사용하고 다른 조건을 필터로 취급하는 것보다 반드시 유리하지는 않습니다. 관련된 범위를 바꾸면 그에 따라 플랜이 바뀌는 것을 볼 수 있습니다.

다음은 `LIMIT`의 효과를 보여 주는 예입니다.

```text
EXPLAIN SELECT * FROM tenk1 WHERE unique1 < 100 AND unique2 > 9000 LIMIT 2;

                                     QUERY PLAN
-------------------------------------------------------------------​------------------
 Limit  (cost=0.29..14.28 rows=2 width=244)
   ->  Index Scan using tenk1_unique2 on tenk1  (cost=0.29..70.27 rows=10 width=244)
         Index Cond: (unique2 > 9000)
         Filter: (unique1 < 100)
```

이는 위와 같은 쿼리이지만 모든 행을 가져올 필요가 없도록 `LIMIT`를 추가했으며, 플래너는 무엇을 할지에 대한 생각을 바꾸었습니다. Index Scan 노드의 총비용과 행 수가 마치 끝까지 실행된 것처럼 표시된다는 점에 주목하세요. 하지만 Limit 노드는 그 행들의 5분의 1만 가져온 후 중단할 것으로 예상되므로 총비용은 5분의 1에 불과하며, 이것이 쿼리의 실제 추정 비용입니다. 이 플랜은 이전 플랜에 Limit 노드를 추가하는 것보다 선호됩니다. Limit는 비트맵 스캔의 시작 비용을 치르는 것을 피할 수 없으므로 그 방법으로는 총비용이 25단위를 넘을 것이기 때문입니다.

지금까지 다룬 열을 사용하여 두 테이블을 조인해 보겠습니다.

```text
EXPLAIN SELECT *
FROM tenk1 t1, tenk2 t2
WHERE t1.unique1 < 10 AND t1.unique2 = t2.unique2;

                                      QUERY PLAN
-------------------------------------------------------------------​-------------------
 Nested Loop  (cost=4.65..118.50 rows=10 width=488)
   ->  Bitmap Heap Scan on tenk1 t1  (cost=4.36..39.38 rows=10 width=244)
         Recheck Cond: (unique1 < 10)
         ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..4.36 rows=10 width=0)
               Index Cond: (unique1 < 10)
   ->  Index Scan using tenk2_unique2 on tenk2 t2  (cost=0.29..7.90 rows=1 width=244)
         Index Cond: (unique2 = t1.unique2)
```

이 플랜에는 두 테이블 스캔을 입력, 즉 자식으로 가진 중첩 루프 조인 노드가 있습니다. 노드 요약 줄의 들여쓰기는 플랜 트리 구조를 반영합니다. 조인의 첫 번째 자식, 즉 "바깥쪽" 자식은 앞에서 본 것과 비슷한 비트맵 스캔입니다. 그 노드에서 `WHERE` 절 `unique1 < 10`을 적용하므로 비용과 행 수는 `SELECT ... WHERE unique1 < 10`에서 얻는 것과 같습니다. `t1.unique2 = t2.unique2` 절은 아직 관련이 없으므로 바깥쪽 스캔의 행 수에 영향을 주지 않습니다. 중첩 루프 조인 노드는 바깥쪽 자식에서 얻은 각 행마다 두 번째 자식, 즉 "안쪽" 자식을 한 번씩 실행합니다. 현재 바깥쪽 행의 열 값을 안쪽 스캔에 넣을 수 있습니다. 여기에서는 바깥쪽 행의 `t1.unique2` 값을 사용할 수 있으므로, 위에서 단순한 `SELECT ... WHERE t2.unique2 = constant`의 경우에 본 것과 비슷한 플랜과 비용을 얻습니다. (`t2`에 대한 반복적인 인덱스 스캔 중에 발생할 것으로 예상되는 캐싱의 결과로, 추정 비용은 위에서 본 것보다 실제로 약간 낮습니다.) 그런 다음 루프 노드의 비용은 바깥쪽 스캔의 비용에 각 바깥쪽 행마다 안쪽 스캔을 한 번 반복하는 비용(여기에서는 10 \* 7.90)과 조인 처리를 위한 약간의 CPU 시간을 더하여 설정됩니다.

이 예제에서 조인의 출력 행 수는 두 스캔의 행 수를 곱한 것과 같지만, 모든 경우에 그렇지는 않습니다. 두 테이블을 모두 언급하므로 어느 입력 스캔에도 적용할 수 없고 조인 지점에서만 적용할 수 있는 추가 `WHERE` 절이 있을 수 있기 때문입니다. 예는 다음과 같습니다.

```text
EXPLAIN SELECT *
FROM tenk1 t1, tenk2 t2
WHERE t1.unique1 < 10 AND t2.unique2 < 10 AND t1.hundred < t2.hundred;

                                         QUERY PLAN
-------------------------------------------------------------------​--------------------------
 Nested Loop  (cost=4.65..49.36 rows=33 width=488)
   Join Filter: (t1.hundred < t2.hundred)
   ->  Bitmap Heap Scan on tenk1 t1  (cost=4.36..39.38 rows=10 width=244)
         Recheck Cond: (unique1 < 10)
         ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..4.36 rows=10 width=0)
               Index Cond: (unique1 < 10)
   ->  Materialize  (cost=0.29..8.51 rows=10 width=244)
         ->  Index Scan using tenk2_unique2 on tenk2 t2  (cost=0.29..8.46 rows=10 width=244)
               Index Cond: (unique2 < 10)
```

조건 `t1.hundred < t2.hundred`는 `tenk2_unique2` 인덱스에서 검사할 수 없으므로 조인 노드에서 적용됩니다. 이렇게 하면 조인 노드의 추정 출력 행 수는 줄지만 어느 입력 스캔도 바뀌지 않습니다.

여기에서 플래너는 조인의 안쪽 릴레이션 위에 Materialize 플랜 노드를 두어 "구체화"하기로 선택했다는 점에 주목하세요. 이는 중첩 루프 조인 노드가 바깥쪽 릴레이션의 각 행마다 한 번씩, 그 데이터를 열 번 읽어야 하더라도 `t2` 인덱스 스캔은 한 번만 수행된다는 의미입니다. Materialize 노드는 데이터를 읽을 때 메모리에 저장한 다음, 이후에 지날 때마다 메모리에서 데이터를 반환합니다.

외부 조인을 다룰 때는 "Join Filter"와 일반 "Filter" 조건이 모두 붙은 조인 플랜 노드를 볼 수 있습니다. Join Filter 조건은 외부 조인의 `ON` 절에서 오므로, Join Filter 조건을 통과하지 못한 행도 null로 확장된 행으로 내보내질 수 있습니다. 하지만 일반 Filter 조건은 외부 조인 규칙 이후에 적용되므로 무조건 행을 제거하는 역할을 합니다. 내부 조인에서는 이 필터 유형들 사이에 의미상 차이가 없습니다.

쿼리의 선택도를 약간 바꾸면 매우 다른 조인 플랜을 얻을 수 있습니다.

```text
EXPLAIN SELECT *
FROM tenk1 t1, tenk2 t2
WHERE t1.unique1 < 100 AND t1.unique2 = t2.unique2;

                                        QUERY PLAN
-------------------------------------------------------------------​-----------------------
 Hash Join  (cost=226.23..709.73 rows=100 width=488)
   Hash Cond: (t2.unique2 = t1.unique2)
   ->  Seq Scan on tenk2 t2  (cost=0.00..445.00 rows=10000 width=244)
   ->  Hash  (cost=224.98..224.98 rows=100 width=244)
         ->  Bitmap Heap Scan on tenk1 t1  (cost=5.06..224.98 rows=100 width=244)
               Recheck Cond: (unique1 < 100)
               ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..5.04 rows=100 width=0)
                     Index Cond: (unique1 < 100)
```

여기에서 플래너는 해시 조인을 사용하기로 선택했습니다. 해시 조인에서는 한 테이블의 행을 메모리 내 해시 테이블에 넣은 다음, 다른 테이블을 스캔하면서 각 행과 일치하는 것을 해시 테이블에서 조사합니다. 들여쓰기가 플랜 구조를 어떻게 반영하는지 다시 주목하세요. `tenk1`에 대한 비트맵 스캔은 해시 테이블을 구성하는 Hash 노드의 입력입니다. 그런 다음 해시 테이블이 Hash Join 노드에 반환되고, Hash Join 노드는 바깥쪽 자식 플랜에서 행을 읽어 각 행에 대해 해시 테이블을 검색합니다.

또 다른 가능한 조인 유형은 병합 조인이며, 다음과 같습니다.

```text
EXPLAIN SELECT *
FROM tenk1 t1, onek t2
WHERE t1.unique1 < 100 AND t1.unique2 = t2.unique2;

                                        QUERY PLAN
-------------------------------------------------------------------​-----------------------
 Merge Join  (cost=0.56..233.49 rows=10 width=488)
   Merge Cond: (t1.unique2 = t2.unique2)
   ->  Index Scan using tenk1_unique2 on tenk1 t1  (cost=0.29..643.28 rows=100 width=244)
         Filter: (unique1 < 100)
   ->  Index Scan using onek_unique2 on onek t2  (cost=0.28..166.28 rows=1000 width=244)
```

병합 조인에서는 입력 데이터가 조인 키를 기준으로 정렬되어 있어야 합니다. 이 예제에서는 인덱스 스캔을 사용하여 올바른 순서로 행을 방문하는 방식으로 각 입력을 정렬하지만, 순차 스캔과 정렬을 사용할 수도 있습니다. (인덱스 스캔에는 비순차 디스크 접근이 필요하므로, 많은 행을 정렬할 때는 순차 스캔 후 정렬이 인덱스 스캔보다 나은 경우가 자주 있습니다.)

변형 플랜을 살펴보는 한 가지 방법은 [19.7.1절](runtime-config-query.md#RUNTIME-CONFIG-QUERY-ENABLE)에 설명된 활성화/비활성화 플래그를 사용하여, 플래너가 가장 비용이 적게 든다고 생각한 전략을 무시하도록 강제하는 것입니다. (이는 조잡하지만 유용한 도구입니다. [14.3절](explicit-joins.md)도 참고하세요.) 예를 들어 이전 예제에서 병합 조인이 가장 좋은 조인 유형인지 확신할 수 없다면 다음을 시도할 수 있습니다.

```text
SET enable_mergejoin = off;

EXPLAIN SELECT *
FROM tenk1 t1, onek t2
WHERE t1.unique1 < 100 AND t1.unique2 = t2.unique2;

                                        QUERY PLAN
-------------------------------------------------------------------​-----------------------
 Hash Join  (cost=226.23..344.08 rows=10 width=488)
   Hash Cond: (t2.unique2 = t1.unique2)
   ->  Seq Scan on onek t2  (cost=0.00..114.00 rows=1000 width=244)
   ->  Hash  (cost=224.98..224.98 rows=100 width=244)
         ->  Bitmap Heap Scan on tenk1 t1  (cost=5.06..224.98 rows=100 width=244)
               Recheck Cond: (unique1 < 100)
               ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..5.04 rows=100 width=0)
                     Index Cond: (unique1 < 100)
```

이는 플래너가 이 경우 해시 조인이 병합 조인보다 비용이 거의 50% 더 많이 든다고 생각함을 보여 줍니다. 물론 다음 질문은 그것이 맞는지입니다. [아래](#USING-EXPLAIN-ANALYZE)에서 다루는 것처럼 `EXPLAIN ANALYZE`를 사용하여 이를 조사할 수 있습니다.

활성화/비활성화 플래그를 사용하여 플랜 노드 유형을 비활성화할 때, 많은 플래그는 해당 플랜 노드의 사용을 억제할 뿐이며 플래너가 그 플랜 노드 유형을 사용하는 것을 완전히 금지하지는 않습니다. 이는 플래너가 주어진 쿼리에 대한 플랜을 만들 수 있는 능력을 유지하도록 의도된 설계입니다. 결과 플랜에 비활성화된 노드가 들어 있으면 `EXPLAIN` 출력에 이 사실이 표시됩니다.

```text
SET enable_seqscan = off;
EXPLAIN SELECT * FROM unit;

                       QUERY PLAN
---------------------------------------------------------
 Seq Scan on unit  (cost=0.00..21.30 rows=1130 width=44)
   Disabled: true
```

`unit` 테이블에는 인덱스가 없어 테이블 데이터를 읽을 다른 수단이 없으므로, 순차 스캔이 쿼리 플래너가 사용할 수 있는 유일한 옵션입니다.

일부 쿼리 플랜에는 원래 쿼리의 하위 `SELECT`에서 생기는 *하위 플랜*이 포함됩니다. 이런 쿼리는 일반적인 조인 플랜으로 변환할 수 있을 때도 있지만, 그럴 수 없으면 다음과 같은 플랜을 얻습니다.

```text
EXPLAIN VERBOSE SELECT unique1
FROM tenk1 t
WHERE t.ten < ALL (SELECT o.ten FROM onek o WHERE o.four = t.four);

                               QUERY PLAN
-------------------------------------------------------------------​------
 Seq Scan on public.tenk1 t  (cost=0.00..586095.00 rows=5000 width=4)
   Output: t.unique1
   Filter: (ALL (t.ten < (SubPlan 1).col1))
   SubPlan 1
     ->  Seq Scan on public.onek o  (cost=0.00..116.50 rows=250 width=4)
           Output: o.ten
           Filter: (o.four = t.four)
```

이 다소 인위적인 예제는 몇 가지 점을 보여 줍니다. 바깥쪽 플랜 수준의 값을 하위 플랜으로 전달할 수 있으며(여기에서는 `t.four`를 전달함), 하위 SELECT의 결과를 바깥쪽 플랜에서 사용할 수 있습니다. 이 결과 값은 `EXPLAIN`에서 `(subplan_name).colN` 같은 표기로 표시되며, 이는 하위 `SELECT`의 `N`번째 출력 열을 가리킵니다.

위의 예제에서 `ALL` 연산자는 바깥쪽 쿼리의 각 행마다 하위 플랜을 다시 실행합니다(추정 비용이 높은 이유입니다). 일부 쿼리는 이를 피하기 위해 *해시된 하위 플랜*을 사용할 수 있습니다.

```text
EXPLAIN SELECT *
FROM tenk1 t
WHERE t.unique1 NOT IN (SELECT o.unique1 FROM onek o);

                                         QUERY PLAN
-------------------------------------------------------------------​-------------------------
 Seq Scan on tenk1 t  (cost=61.77..531.77 rows=5000 width=244)
   Filter: (NOT (ANY (unique1 = (hashed SubPlan 1).col1)))
   SubPlan 1
     ->  Index Only Scan using onek_unique1 on onek o  (cost=0.28..59.27 rows=1000 width=4)
(4 rows)
```

여기에서 하위 플랜은 한 번만 실행되고 그 출력은 메모리 내 해시 테이블에 로드되며, 바깥쪽 `ANY` 연산자가 이 해시 테이블을 조사합니다. 이렇게 하려면 하위 `SELECT`가 바깥쪽 쿼리의 변수를 참조하지 않아야 하고, `ANY`의 비교 연산자가 해싱에 적합해야 합니다.

바깥쪽 쿼리의 변수를 참조하지 않는 것에 더하여 하위 `SELECT`가 행을 둘 이상 반환할 수 없으면, 대신 *초기 플랜*(initplan)으로 구현될 수 있습니다.

```text
EXPLAIN VERBOSE SELECT unique1
FROM tenk1 t1 WHERE t1.ten = (SELECT (random() * 10)::integer);

                             QUERY PLAN
------------------------------------------------------------​--------
 Seq Scan on public.tenk1 t1  (cost=0.02..470.02 rows=1000 width=4)
   Output: t1.unique1
   Filter: (t1.ten = (InitPlan 1).col1)
   InitPlan 1
     ->  Result  (cost=0.00..0.02 rows=1 width=4)
           Output: ((random() * '10'::double precision))::integer
```

초기 플랜은 바깥쪽 플랜이 실행될 때마다 한 번만 실행되고, 그 결과는 바깥쪽 플랜의 이후 행에서 다시 사용하기 위해 저장됩니다. 따라서 이 예제에서 `random()`은 한 번만 평가되고 `t1.ten`의 모든 값이 무작위로 선택된 같은 정수와 비교됩니다. 이는 하위 `SELECT` 구성이 없을 때 일어나는 일과 상당히 다릅니다.

## 14.1.2. `EXPLAIN ANALYZE` {#USING-EXPLAIN-ANALYZE}

`EXPLAIN`의 `ANALYZE` 옵션을 사용하여 플래너 추정치의 정확성을 확인할 수 있습니다. 이 옵션을 사용하면 `EXPLAIN`은 실제로 쿼리를 실행한 다음, 일반 `EXPLAIN`이 보여 주는 것과 같은 추정치와 함께 각 플랜 노드에서 누적된 실제 행 수와 실제 실행 시간을 표시합니다. 예를 들어 다음과 같은 결과를 얻을 수 있습니다.

```text
EXPLAIN ANALYZE SELECT *
FROM tenk1 t1, tenk2 t2
WHERE t1.unique1 < 10 AND t1.unique2 = t2.unique2;

                                                           QUERY PLAN
-------------------------------------------------------------------​--------------------------------------------------------------
 Nested Loop  (cost=4.65..118.50 rows=10 width=488) (actual time=0.017..0.051 rows=10.00 loops=1)
   Buffers: shared hit=36 read=6
   ->  Bitmap Heap Scan on tenk1 t1  (cost=4.36..39.38 rows=10 width=244) (actual time=0.009..0.017 rows=10.00 loops=1)
         Recheck Cond: (unique1 < 10)
         Heap Blocks: exact=10
         Buffers: shared hit=3 read=5 written=4
         ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..4.36 rows=10 width=0) (actual time=0.004..0.004 rows=10.00 loops=1)
               Index Cond: (unique1 < 10)
               Index Searches: 1
               Buffers: shared hit=2
   ->  Index Scan using tenk2_unique2 on tenk2 t2  (cost=0.29..7.90 rows=1 width=244) (actual time=0.003..0.003 rows=1.00 loops=10)
         Index Cond: (unique2 = t1.unique2)
         Index Searches: 10
         Buffers: shared hit=24 read=6
 Planning:
   Buffers: shared hit=15 dirtied=9
 Planning Time: 0.485 ms
 Execution Time: 0.073 ms
```

"actual time" 값은 실제 시간의 밀리초 단위인 반면 `cost` 추정치는 임의의 단위로 표현되므로, 서로 일치할 가능성이 낮다는 점에 유의하세요. 보통 가장 중요하게 살펴볼 것은 추정 행 수가 현실에 합리적으로 가까운지 여부입니다. 이 예제에서는 추정치가 모두 정확히 맞았지만 실제로는 상당히 드문 일입니다.

일부 쿼리 플랜에서는 하위 플랜 노드가 두 번 이상 실행될 수 있습니다. 예를 들어 위의 중첩 루프 플랜에서 안쪽 인덱스 스캔은 바깥쪽 행마다 한 번씩 실행됩니다. 이런 경우 `loops` 값은 노드의 총 실행 횟수를 보고하며, 표시된 실제 시간과 행 값은 실행당 평균입니다. 이는 숫자를 비용 추정치가 표시되는 방식과 비교할 수 있게 하기 위한 것입니다. `loops` 값을 곱하면 노드에서 실제로 소비한 총 시간과 모든 실행에 걸쳐 노드가 처리한 총 행 수를 얻을 수 있습니다. 위의 예제에서는 `tenk2`에 대한 인덱스 스캔을 실행하는 데 총 0.030밀리초가 걸렸으며, 총 10개의 행을 처리했습니다.

병렬 실행에서도 노드가 두 번 이상 실행됩니다. 이 역시 `loops` 값으로 보고됩니다. 일부 플래너 설정을 변경하여 플래너가 위 쿼리에 병렬 플랜을 선택하게 할 수 있습니다.

```text
SET min_parallel_table_scan_size = 0;
SET parallel_tuple_cost = 0;
SET parallel_setup_cost = 0;

EXPLAIN ANALYZE SELECT *
FROM tenk1 t1, tenk2 t2
WHERE t1.unique1 < 10 AND t1.unique2 = t2.unique2;
                                                                QUERY PLAN
-------------------------------------------------------------------​-------------------------------------------------------------------​----
 Gather  (cost=4.65..70.96 rows=10 width=488) (actual time=1.161..11.655 rows=10.00 loops=1)
   Workers Planned: 2
   Workers Launched: 2
   Buffers: shared hit=78 read=6
   ->  Nested Loop  (cost=4.65..70.96 rows=4 width=488) (actual time=0.247..0.317 rows=3.33 loops=3)
         Buffers: shared hit=78 read=6
         ->  Parallel Bitmap Heap Scan on tenk1 t1  (cost=4.36..39.31 rows=4 width=244) (actual time=0.228..0.249 rows=3.33 loops=3)
               Recheck Cond: (unique1 < 10)
               Heap Blocks: exact=10
               Buffers: shared hit=54
               ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..4.36 rows=10 width=0) (actual time=0.438..0.439 rows=10.00 loops=1)
                     Index Cond: (unique1 < 10)
                     Index Searches: 1
                     Buffers: shared hit=2
         ->  Index Scan using tenk2_unique2 on tenk2 t2  (cost=0.29..7.90 rows=1 width=244) (actual time=0.016..0.017 rows=1.00 loops=10)
               Index Cond: (unique2 = t1.unique2)
               Index Searches: 10
               Buffers: shared hit=24 read=6
 Planning:
   Buffers: shared hit=327 read=3
 Planning Time: 4.781 ms
 Execution Time: 11.858 ms
(22 rows)
```

병렬 비트맵 힙 스캔은 세 개의 별도 실행으로 나뉘었습니다. 하나는 리더에서([parallel_leader_participation](runtime-config-resource.md#GUC-PARALLEL-LEADER-PARTICIPATION)이 기본적으로 켜져 있으므로), 나머지는 시작된 두 워커에서 각각 하나씩 실행되었습니다. 순차적으로 반복되는 실행과 마찬가지로 행과 실제 시간은 워커당 평균입니다. `loops` 값을 곱하면 모든 워커에 걸쳐 노드가 처리한 총 행 수를 얻을 수 있습니다. 모든 워커에서 소비한 총 시간도 비슷하게 계산할 수 있지만, 이 시간은 동시에 소비되므로 총 경과 시간과 같지 않습니다.

경우에 따라 `EXPLAIN ANALYZE`는 플랜 노드의 실행 시간과 행 수 외에 추가 실행 통계를 표시합니다. 예를 들어 Sort와 Hash 노드는 추가 정보를 제공합니다.

```text
EXPLAIN ANALYZE SELECT *
FROM tenk1 t1, tenk2 t2
WHERE t1.unique1 < 100 AND t1.unique2 = t2.unique2 ORDER BY t1.fivethous;

                                                                 QUERY PLAN
-------------------------------------------------------------------​-------------------------------------------------------------------​------
 Sort  (cost=713.05..713.30 rows=100 width=488) (actual time=2.995..3.002 rows=100.00 loops=1)
   Sort Key: t1.fivethous
   Sort Method: quicksort  Memory: 74kB
   Buffers: shared hit=440
   ->  Hash Join  (cost=226.23..709.73 rows=100 width=488) (actual time=0.515..2.920 rows=100.00 loops=1)
         Hash Cond: (t2.unique2 = t1.unique2)
         Buffers: shared hit=437
         ->  Seq Scan on tenk2 t2  (cost=0.00..445.00 rows=10000 width=244) (actual time=0.026..1.790 rows=10000.00 loops=1)
               Buffers: shared hit=345
         ->  Hash  (cost=224.98..224.98 rows=100 width=244) (actual time=0.476..0.477 rows=100.00 loops=1)
               Buckets: 1024  Batches: 1  Memory Usage: 35kB
               Buffers: shared hit=92
               ->  Bitmap Heap Scan on tenk1 t1  (cost=5.06..224.98 rows=100 width=244) (actual time=0.030..0.450 rows=100.00 loops=1)
                     Recheck Cond: (unique1 < 100)
                     Heap Blocks: exact=90
                     Buffers: shared hit=92
                     ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..5.04 rows=100 width=0) (actual time=0.013..0.013 rows=100.00 loops=1)
                           Index Cond: (unique1 < 100)
                           Index Searches: 1
                           Buffers: shared hit=2
 Planning:
   Buffers: shared hit=12
 Planning Time: 0.187 ms
 Execution Time: 3.036 ms
```

Sort 노드는 사용한 정렬 방법(특히 정렬이 메모리 내에서 이루어졌는지 디스크에서 이루어졌는지)과 필요한 메모리나 디스크 공간의 양을 보여 줍니다. Hash 노드는 해시 버킷과 배치의 수, 해시 테이블에 사용된 최대 메모리 양을 보여 줍니다. (배치 수가 1을 초과하면 디스크 공간도 사용되지만 이는 표시되지 않습니다.)

Index Scan 노드(그리고 Bitmap Index Scan과 Index-Only Scan 노드)는 *모든* 노드 실행/`loops`에 걸친 총 검색 횟수를 보고하는 "Index Searches" 줄을 표시합니다.

```text
EXPLAIN ANALYZE SELECT * FROM tenk1 WHERE thousand IN (1, 500, 700, 999);
                                                            QUERY PLAN
-------------------------------------------------------------------​---------------------------------------------------------------
 Bitmap Heap Scan on tenk1  (cost=9.45..73.44 rows=40 width=244) (actual time=0.012..0.028 rows=40.00 loops=1)
   Recheck Cond: (thousand = ANY ('{1,500,700,999}'::integer[]))
   Heap Blocks: exact=39
   Buffers: shared hit=47
   ->  Bitmap Index Scan on tenk1_thous_tenthous  (cost=0.00..9.44 rows=40 width=0) (actual time=0.009..0.009 rows=40.00 loops=1)
         Index Cond: (thousand = ANY ('{1,500,700,999}'::integer[]))
         Index Searches: 4
         Buffers: shared hit=8
 Planning Time: 0.029 ms
 Execution Time: 0.034 ms
```

여기에서는 별도의 인덱스 검색이 4번 필요했던 Bitmap Index Scan 노드를 볼 수 있습니다. 스캔은 술어의 `IN` 구성에 있는 `integer` 값마다 한 번씩 `tenk1_thous_tenthous` 인덱스 루트 페이지부터 인덱스를 검색해야 했습니다. 하지만 인덱스 검색 횟수가 쿼리 술어와 이렇게 단순하게 대응하지 않는 경우가 많습니다.

```text
EXPLAIN ANALYZE SELECT * FROM tenk1 WHERE thousand IN (1, 2, 3, 4);
                                                            QUERY PLAN
-------------------------------------------------------------------​---------------------------------------------------------------
 Bitmap Heap Scan on tenk1  (cost=9.45..73.44 rows=40 width=244) (actual time=0.009..0.019 rows=40.00 loops=1)
   Recheck Cond: (thousand = ANY ('{1,2,3,4}'::integer[]))
   Heap Blocks: exact=38
   Buffers: shared hit=40
   ->  Bitmap Index Scan on tenk1_thous_tenthous  (cost=0.00..9.44 rows=40 width=0) (actual time=0.005..0.005 rows=40.00 loops=1)
         Index Cond: (thousand = ANY ('{1,2,3,4}'::integer[]))
         Index Searches: 1
         Buffers: shared hit=2
 Planning Time: 0.029 ms
 Execution Time: 0.026 ms
```

이 `IN` 쿼리의 변형은 인덱스 검색을 1번만 수행했습니다. `IN` 구성이 같은 `tenk1_thous_tenthous` 인덱스 리프 페이지에 나란히 저장된 인덱스 튜플과 일치하는 값을 사용하므로, 인덱스를 탐색하는 데 (원래 쿼리에 비해) 더 적은 시간이 걸렸습니다.

"Index Searches" 줄은 *스킵 스캔* 최적화를 적용하여 인덱스를 더 효율적으로 탐색하는 B-tree 인덱스 스캔에서도 유용합니다.

```text
EXPLAIN ANALYZE SELECT four, unique1 FROM tenk1 WHERE four BETWEEN 1 AND 3 AND unique1 = 42;
                                                              QUERY PLAN
-------------------------------------------------------------------​---------------------------------------------------------------
 Index Only Scan using tenk1_four_unique1_idx on tenk1  (cost=0.29..6.90 rows=1 width=8) (actual time=0.006..0.007 rows=1.00 loops=1)
   Index Cond: ((four >= 1) AND (four <= 3) AND (unique1 = 42))
   Heap Fetches: 0
   Index Searches: 3
   Buffers: shared hit=7
 Planning Time: 0.029 ms
 Execution Time: 0.012 ms
```

여기에서는 `tenk1` 테이블의 `four`와 `unique1` 열에 대한 다중 열 인덱스 `tenk1_four_unique1_idx`를 사용하는 Index-Only Scan 노드를 볼 수 있습니다. 스캔은 각각 단일 인덱스 리프 페이지를 읽는 3번의 검색을 수행합니다. "`four = 1 AND unique1 = 42`", "`four = 2 AND unique1 = 42`", "`four = 3 AND unique1 = 42`"입니다. [11.3절](indexes-multicolumn.md)에서 다룬 것처럼, 이 인덱스는 앞쪽 열(`four` 열)에 서로 다른 값이 4개만 들어 있고 두 번째/마지막 열(`unique1` 열)에 서로 다른 값이 많이 들어 있으므로 일반적으로 스킵 스캔에 좋은 대상입니다.

또 다른 유형의 추가 정보는 필터 조건으로 제거된 행의 수입니다.

```text
EXPLAIN ANALYZE SELECT * FROM tenk1 WHERE ten < 7;

                                               QUERY PLAN
-------------------------------------------------------------------​--------------------------------------
 Seq Scan on tenk1  (cost=0.00..470.00 rows=7000 width=244) (actual time=0.030..1.995 rows=7000.00 loops=1)
   Filter: (ten < 7)
   Rows Removed by Filter: 3000
   Buffers: shared hit=345
 Planning Time: 0.102 ms
 Execution Time: 2.145 ms
```

이 수는 조인 노드에 적용된 필터 조건에서 특히 유용할 수 있습니다. "Rows Removed" 줄은 스캔한 행이나 조인 노드의 경우 잠재적 조인 쌍이 하나 이상 필터 조건으로 거부될 때만 나타납니다.

필터 조건과 비슷한 경우가 "손실이 있는" 인덱스 스캔에서 발생합니다. 예를 들어 특정 점이 들어 있는 다각형에 대한 다음 검색을 생각해 보세요.

```text
EXPLAIN ANALYZE SELECT * FROM polygon_tbl WHERE f1 @> polygon '(0.5,2.0)';

                                              QUERY PLAN
-------------------------------------------------------------------​-----------------------------------
 Seq Scan on polygon_tbl  (cost=0.00..1.09 rows=1 width=85) (actual time=0.023..0.023 rows=0.00 loops=1)
   Filter: (f1 @> '((0.5,2))'::polygon)
   Rows Removed by Filter: 7
   Buffers: shared hit=1
 Planning Time: 0.039 ms
 Execution Time: 0.033 ms
```

플래너는 이 샘플 테이블이 너무 작아서 인덱스 스캔을 할 필요가 없다고 (꽤 올바르게) 생각하므로, 모든 행이 필터 조건으로 거부된 일반 순차 스캔이 나옵니다. 하지만 인덱스 스캔을 사용하도록 강제하면 다음과 같습니다.

```text
SET enable_seqscan TO off;

EXPLAIN ANALYZE SELECT * FROM polygon_tbl WHERE f1 @> polygon '(0.5,2.0)';

                                                        QUERY PLAN
-------------------------------------------------------------------​-------------------------------------------------------
 Index Scan using gpolygonind on polygon_tbl  (cost=0.13..8.15 rows=1 width=85) (actual time=0.074..0.074 rows=0.00 loops=1)
   Index Cond: (f1 @> '((0.5,2))'::polygon)
   Rows Removed by Index Recheck: 1
   Index Searches: 1
   Buffers: shared hit=1
 Planning Time: 0.039 ms
 Execution Time: 0.098 ms
```

여기에서는 인덱스가 후보 행 하나를 반환했고, 그 행이 인덱스 조건의 재검사로 거부되었음을 알 수 있습니다. 이는 GiST 인덱스가 다각형 포함 검사에 대해 "손실이 있기" 때문에 발생합니다. 실제로는 대상과 겹치는 다각형이 있는 행을 반환하며, 그런 다음 그 행들에 대해 정확한 포함 검사를 해야 합니다.

`EXPLAIN`에는 주어진 쿼리의 계획과 실행 중에 수행된 I/O 작업에 관한 추가 세부 정보를 제공하는 `BUFFERS` 옵션이 있습니다. 표시되는 버퍼 숫자는 주어진 노드와 모든 자식 노드에서 적중하고, 읽고, 더럽히고, 쓴 버퍼의 중복을 제거하지 않은 개수를 보여 줍니다. `ANALYZE` 옵션은 암시적으로 `BUFFERS` 옵션을 활성화합니다. 이를 원하지 않으면 `BUFFERS`를 명시적으로 비활성화할 수 있습니다.

```text
EXPLAIN (ANALYZE, BUFFERS OFF) SELECT * FROM tenk1 WHERE unique1 < 100 AND unique2 > 9000;

                                                           QUERY PLAN
-------------------------------------------------------------------​--------------------------------------------------------------
 Bitmap Heap Scan on tenk1  (cost=25.07..60.11 rows=10 width=244) (actual time=0.105..0.114 rows=10.00 loops=1)
   Recheck Cond: ((unique1 < 100) AND (unique2 > 9000))
   Heap Blocks: exact=10
   ->  BitmapAnd  (cost=25.07..25.07 rows=10 width=0) (actual time=0.100..0.101 rows=0.00 loops=1)
         ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..5.04 rows=100 width=0) (actual time=0.027..0.027 rows=100.00 loops=1)
               Index Cond: (unique1 < 100)
               Index Searches: 1
         ->  Bitmap Index Scan on tenk1_unique2  (cost=0.00..19.78 rows=999 width=0) (actual time=0.070..0.070 rows=999.00 loops=1)
               Index Cond: (unique2 > 9000)
               Index Searches: 1
 Planning Time: 0.162 ms
 Execution Time: 0.143 ms
```

`EXPLAIN ANALYZE`는 실제로 쿼리를 실행하므로, 쿼리가 출력할 수 있는 결과가 `EXPLAIN` 데이터를 출력하기 위해 버려지더라도 모든 부작용은 평소처럼 발생한다는 점을 명심하세요. 테이블을 변경하지 않고 데이터 수정 쿼리를 분석하려면 나중에 명령을 롤백할 수 있습니다. 예를 들면 다음과 같습니다.

```text
BEGIN;

EXPLAIN ANALYZE UPDATE tenk1 SET hundred = hundred + 1 WHERE unique1 < 100;

                                                           QUERY PLAN
-------------------------------------------------------------------​-------------------------------------------------------------
 Update on tenk1  (cost=5.06..225.23 rows=0 width=0) (actual time=1.634..1.635 rows=0.00 loops=1)
   ->  Bitmap Heap Scan on tenk1  (cost=5.06..225.23 rows=100 width=10) (actual time=0.065..0.141 rows=100.00 loops=1)
         Recheck Cond: (unique1 < 100)
         Heap Blocks: exact=90
         Buffers: shared hit=4 read=2
         ->  Bitmap Index Scan on tenk1_unique1  (cost=0.00..5.04 rows=100 width=0) (actual time=0.031..0.031 rows=100.00 loops=1)
               Index Cond: (unique1 < 100)
               Index Searches: 1
               Buffers: shared read=2
 Planning Time: 0.151 ms
 Execution Time: 1.856 ms

ROLLBACK;
```

이 예제에서 볼 수 있듯이 쿼리가 `INSERT`, `UPDATE`, `DELETE`, `MERGE` 명령이면, 테이블 변경 사항을 적용하는 실제 작업은 최상위 Insert, Update, Delete, Merge 플랜 노드가 수행합니다. 이 노드 아래의 플랜 노드는 이전 행을 찾거나 새 데이터를 계산하는 작업을 수행합니다. 따라서 위에서는 이미 본 것과 같은 종류의 비트맵 테이블 스캔이 있고, 그 출력은 갱신된 행을 저장하는 Update 노드로 전달됩니다. 데이터 수정 노드는 상당한 실행 시간이 걸릴 수 있지만(여기에서는 시간의 대부분을 소비하고 있음), 플래너는 현재 그 작업을 고려하여 비용 추정치에 아무것도 추가하지 않는다는 점에 주목할 만합니다. 해야 할 작업이 모든 올바른 쿼리 플랜에서 같으므로 계획 결정에 영향을 주지 않기 때문입니다.

`UPDATE`, `DELETE`, `MERGE` 명령이 파티션된 테이블이나 상속 계층에 영향을 주면 출력은 다음과 같을 수 있습니다.

```text
EXPLAIN UPDATE gtest_parent SET f1 = CURRENT_DATE WHERE f2 = 101;

                                       QUERY PLAN
-------------------------------------------------------------------​---------------------
 Update on gtest_parent  (cost=0.00..3.06 rows=0 width=0)
   Update on gtest_child gtest_parent_1
   Update on gtest_child2 gtest_parent_2
   Update on gtest_child3 gtest_parent_3
   ->  Append  (cost=0.00..3.06 rows=3 width=14)
         ->  Seq Scan on gtest_child gtest_parent_1  (cost=0.00..1.01 rows=1 width=14)
               Filter: (f2 = 101)
         ->  Seq Scan on gtest_child2 gtest_parent_2  (cost=0.00..1.01 rows=1 width=14)
               Filter: (f2 = 101)
         ->  Seq Scan on gtest_child3 gtest_parent_3  (cost=0.00..1.01 rows=1 width=14)
               Filter: (f2 = 101)
```

이 예제에서 Update 노드는 자식 테이블 세 개를 고려해야 하지만, 원래 언급된 파티션된 테이블은 고려할 필요가 없습니다(그 테이블은 데이터를 절대 저장하지 않으므로). 따라서 테이블마다 하나씩, 세 개의 입력 스캔 하위 플랜이 있습니다. 명확하게 하기 위해 Update 노드에는 갱신될 특정 대상 테이블이 해당 하위 플랜과 같은 순서로 표시되어 있습니다.

`EXPLAIN ANALYZE`가 표시하는 `Planning time`은 구문 분석된 쿼리에서 쿼리 플랜을 생성하고 최적화하는 데 걸린 시간입니다. 구문 분석이나 다시 쓰기는 포함하지 않습니다.

`EXPLAIN ANALYZE`가 표시하는 `Execution time`에는 실행기 시작 및 종료 시간과 실행된 트리거를 실행하는 시간이 포함되지만, 구문 분석, 다시 쓰기, 계획 시간은 포함되지 않습니다. `BEFORE` 트리거가 있으면 이를 실행하는 데 소비된 시간은 관련 Insert, Update, Delete 노드의 시간에 포함됩니다. 하지만 `AFTER` 트리거는 전체 플랜이 완료된 후 실행되므로 `AFTER` 트리거를 실행하는 데 소비된 시간은 그곳에 포함되지 않습니다. 각 트리거(`BEFORE`나 `AFTER`)에서 소비된 총 시간도 별도로 표시됩니다. 지연된 제약 조건 트리거는 트랜잭션이 끝날 때까지 실행되지 않으므로 `EXPLAIN ANALYZE`에서 전혀 고려되지 않는다는 점에 유의하세요.

최상위 노드에 표시되는 시간에는 쿼리의 출력 데이터를 표시할 수 있는 형식으로 변환하거나 클라이언트로 보내는 데 필요한 시간이 포함되지 않습니다. `EXPLAIN ANALYZE`는 데이터를 클라이언트로 절대 보내지 않지만, `SERIALIZE` 옵션을 지정하여 쿼리의 출력 데이터를 표시할 수 있는 형식으로 변환하고 그에 필요한 시간을 측정하도록 할 수 있습니다. 그 시간은 별도로 표시되며 총 `Execution time`에도 포함됩니다.

## 14.1.3. 주의 사항 {#USING-EXPLAIN-CAVEATS}

`EXPLAIN ANALYZE`가 측정한 실행 시간이 같은 쿼리의 일반적인 실행과 달라질 수 있는 중요한 점이 두 가지 있습니다. 첫째, 출력 행이 클라이언트에 전달되지 않으므로 네트워크 전송 비용이 포함되지 않습니다. `SERIALIZE`를 지정하지 않으면 I/O 변환 비용도 포함되지 않습니다. 둘째, `EXPLAIN ANALYZE`가 추가하는 측정 오버헤드는 특히 `gettimeofday()` 운영 체제 호출이 느린 머신에서 상당할 수 있습니다. [pg_test_timing](pgtesttiming.md) 도구를 사용하여 시스템에서 시간 측정의 오버헤드를 측정할 수 있습니다.

`EXPLAIN` 결과를 실제로 테스트하는 상황과 크게 다른 상황으로 확대 해석해서는 안 됩니다. 예를 들어 장난감 크기의 테이블에서 나온 결과가 큰 테이블에도 적용된다고 가정할 수 없습니다. 플래너의 비용 추정은 선형이 아니므로 더 크거나 더 작은 테이블에는 다른 플랜을 선택할 수 있습니다. 극단적인 예로, 디스크 페이지를 하나만 차지하는 테이블에서는 인덱스를 사용할 수 있는지에 관계없이 거의 항상 순차 스캔 플랜을 얻습니다. 플래너는 어떤 경우든 테이블을 처리하는 데 디스크 페이지를 하나 읽어야 하므로, 인덱스를 보기 위해 추가로 페이지를 읽는 것은 가치가 없음을 인식합니다. (위의 `polygon_tbl` 예제에서 이런 일이 일어나는 것을 보았습니다.)

실제 값과 추정 값이 잘 일치하지 않지만 실제로 잘못된 것은 없는 경우가 있습니다. 그런 경우 하나는 `LIMIT`나 비슷한 효과로 플랜 노드의 실행이 중간에 중단될 때 발생합니다. 예를 들어 앞에서 사용한 `LIMIT` 쿼리에서

```text
EXPLAIN ANALYZE SELECT * FROM tenk1 WHERE unique1 < 100 AND unique2 > 9000 LIMIT 2;

                                                          QUERY PLAN
-------------------------------------------------------------------​------------------------------------------------------------
 Limit  (cost=0.29..14.33 rows=2 width=244) (actual time=0.051..0.071 rows=2.00 loops=1)
   Buffers: shared hit=16
   ->  Index Scan using tenk1_unique2 on tenk1  (cost=0.29..70.50 rows=10 width=244) (actual time=0.051..0.070 rows=2.00 loops=1)
         Index Cond: (unique2 > 9000)
         Filter: (unique1 < 100)
         Rows Removed by Filter: 287
         Index Searches: 1
         Buffers: shared hit=16
 Planning Time: 0.077 ms
 Execution Time: 0.086 ms
```

Index Scan 노드의 추정 비용과 행 수는 마치 끝까지 실행된 것처럼 표시됩니다. 하지만 실제로는 Limit 노드가 행 두 개를 얻은 후 행 요청을 중단했으므로, 실제 행 수는 2에 불과하고 실행 시간은 비용 추정치가 시사하는 것보다 적습니다. 이는 추정 오류가 아니라 추정치와 실제 값이 표시되는 방식의 차이일 뿐입니다.

병합 조인에도 부주의한 사람을 혼란스럽게 할 수 있는 측정상의 특이점이 있습니다. 병합 조인은 한쪽 입력을 모두 소진했고 다른 쪽 입력의 다음 키 값이 소진된 입력의 마지막 키 값보다 크면 그 입력의 읽기를 중단합니다. 이런 경우 더 이상 일치하는 것이 있을 수 없으므로 첫 번째 입력의 나머지를 스캔할 필요가 없습니다. 그 결과 한 자식을 모두 읽지 않게 되며, `LIMIT`에 대해 언급한 것과 같은 결과가 나옵니다. 또한 바깥쪽(첫 번째) 자식에 키 값이 중복된 행이 들어 있으면, 안쪽(두 번째) 자식은 그 키 값과 일치하는 행 부분에 대해 되돌아가 다시 스캔됩니다. `EXPLAIN ANALYZE`는 같은 안쪽 행을 이렇게 반복하여 내보내는 것을 실제 추가 행인 것처럼 셉니다. 바깥쪽에 중복이 많으면 안쪽 자식 플랜 노드에 보고된 실제 행 수가 안쪽 릴레이션에 실제로 있는 행의 수보다 훨씬 클 수 있습니다.

BitmapAnd와 BitmapOr 노드는 구현상의 한계 때문에 실제 행 수를 항상 0으로 보고합니다.

보통 `EXPLAIN`은 플래너가 만든 모든 플랜 노드를 표시합니다. 하지만 계획 시점에 사용할 수 없었던 매개변수 값을 기준으로, 특정 노드가 어떤 행도 생성할 수 없으므로 실행할 필요가 없다고 실행기가 판단할 수 있는 경우가 있습니다. (현재 이는 파티션된 테이블을 스캔하는 Append나 MergeAppend 노드의 자식 노드에서만 일어날 수 있습니다.) 이런 일이 발생하면 그 플랜 노드는 `EXPLAIN` 출력에서 생략되고 대신 `Subplans Removed: N` 주석이 나타납니다.
