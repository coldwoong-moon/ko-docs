<!-- 원문: https://www.postgresql.org/docs/19/sql-explain.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# EXPLAIN {#SQL-EXPLAIN}

EXPLAIN: 문의 실행 플랜을 보여 줍니다

## 개요

```text
EXPLAIN [ ( option [, ...] ) ] statement

where option can be one of:

    ANALYZE [ boolean ]
    VERBOSE [ boolean ]
    COSTS [ boolean ]
    SETTINGS [ boolean ]
    GENERIC_PLAN [ boolean ]
    BUFFERS [ boolean ]
    SERIALIZE [ { NONE | TEXT | BINARY } ]
    WAL [ boolean ]
    TIMING [ boolean ]
    SUMMARY [ boolean ]
    MEMORY [ boolean ]
    IO [ boolean ]
    FORMAT { TEXT | XML | JSON | YAML }
```

## 설명

이 명령은 제공된 문에 대해 PostgreSQL 플래너가 생성하는 실행 플랜을 표시합니다. 실행 플랜은 문이 참조하는 테이블을 어떻게 스캔할지(일반 순차 스캔, 인덱스 스캔 등), 그리고 여러 테이블을 참조하는 경우 각 입력 테이블에서 필요한 행을 결합하는 데 어떤 조인 알고리즘을 사용할지 보여 줍니다.

표시에서 가장 중요한 부분은 추정된 문 실행 비용이며, 이는 문을 실행하는 데 얼마나 걸릴지에 대한 플래너의 추측입니다(임의의 비용 단위로 측정되지만 관례적으로 디스크 페이지 가져오기를 의미함). 실제로는 두 개의 숫자가 표시됩니다. 첫 번째 행을 반환할 수 있기 전의 시작 비용과, 모든 행을 반환하는 총비용입니다. 대부분의 쿼리에서는 총비용이 중요하지만, `EXISTS`의 서브쿼리 같은 맥락에서는 플래너가 가장 작은 총비용 대신 가장 작은 시작 비용을 선택합니다(실행기가 어차피 행을 하나 얻은 후 중단하므로). 또한 `LIMIT` 절로 반환할 행의 수를 제한하면, 플래너는 끝점 비용 사이를 적절히 보간하여 어떤 플랜의 비용이 실제로 가장 적은지 추정합니다.

`ANALYZE` 옵션을 사용하면 문을 계획하기만 하는 것이 아니라 실제로 실행합니다. 그런 다음 각 플랜 노드에서 소비한 총 경과 시간(밀리초)과 실제로 반환한 총 행 수를 포함하여 실제 실행 시간 통계가 표시에 추가됩니다. 이는 플래너의 추정치가 현실에 가까운지 확인하는 데 유용합니다.

!!! important "Important"

    `ANALYZE` 옵션을 사용하면 문이 실제로 실행된다는 점을 명심하세요. `EXPLAIN`은 `SELECT`가 반환할 출력을 버리지만, 문의 다른 부작용은 평소처럼 발생합니다. 명령이 데이터에 영향을 주지 않게 하면서 `INSERT`, `UPDATE`, `DELETE`, `MERGE`, `CREATE TABLE AS`, `EXECUTE` 문에 `EXPLAIN ANALYZE`를 사용하려면 다음 방법을 사용하세요.

    ```sql
    BEGIN;
    EXPLAIN ANALYZE ...;
    ROLLBACK;
    ```

## 매개변수

`ANALYZE`
:   명령을 실행하고 실제 실행 시간과 기타 통계를 표시합니다. 이 매개변수의 기본값은 `FALSE`입니다.

`VERBOSE`
:   플랜에 관한 추가 정보를 표시합니다. 구체적으로 플랜 트리의 각 노드에 대한 출력 열 목록을 포함하고, 테이블과 함수 이름을 스키마로 한정하고, 표현식의 변수에 항상 범위 테이블 별칭으로 레이블을 붙이고, 통계가 표시되는 각 트리거의 이름을 항상 출력합니다. 쿼리 식별자가 계산되었으면 이것도 표시됩니다. 자세한 내용은 [compute_query_id](runtime-config-statistics.md#GUC-COMPUTE-QUERY-ID)를 참고하세요. 이 매개변수의 기본값은 `FALSE`입니다.

`COSTS`
:   각 플랜 노드의 추정 시작 비용과 총비용, 추정 행 수, 각 행의 추정 너비에 관한 정보를 포함합니다. 이 매개변수의 기본값은 `TRUE`입니다.

`SETTINGS`
:   구성 매개변수에 관한 정보를 포함합니다. 구체적으로 쿼리 계획에 영향을 주는 옵션 가운데 값이 내장 기본값과 다른 옵션을 포함합니다. 이 매개변수의 기본값은 `FALSE`입니다.

`GENERIC_PLAN`
:   문에 `$1` 같은 매개변수 자리 표시자가 들어 있을 수 있게 하고, 그 매개변수의 값에 의존하지 않는 일반 플랜을 생성합니다. 일반 플랜과 매개변수를 지원하는 문의 유형에 관한 자세한 내용은 [`PREPARE`](sql-prepare.md)를 참고하세요. 이 매개변수는 `ANALYZE`와 함께 사용할 수 없습니다. 기본값은 `FALSE`입니다.

`BUFFERS`
:   버퍼 사용량에 관한 정보를 포함합니다. 구체적으로 적중하고, 읽고, 더럽히고, 쓴 공유 블록의 수, 적중하고, 읽고, 더럽히고, 쓴 로컬 블록의 수, 읽고 쓴 임시 블록의 수를 포함하며, [track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화되어 있으면 데이터 파일 블록, 로컬 블록, 임시 파일 블록을 읽고 쓰는 데 소비한 시간(밀리초)을 포함합니다. *적중*은 필요할 때 블록이 이미 캐시에 있어 읽기를 피했음을 의미합니다. 공유 블록에는 일반 테이블과 인덱스의 데이터가 들어 있고, 로컬 블록에는 임시 테이블과 인덱스의 데이터가 들어 있으며, 임시 블록에는 정렬, 해시, Materialize 플랜 노드 및 비슷한 경우에 사용되는 단기 작업 데이터가 들어 있습니다. *더럽힌* 블록의 수는 이 쿼리가 변경한, 이전에 수정되지 않은 블록의 수를 나타내고, *쓴* 블록의 수는 쿼리를 처리하는 동안 이 백엔드가 캐시에서 내보낸, 이전에 더럽혀진 블록의 수를 나타냅니다. 상위 수준 노드에 표시된 블록의 수에는 모든 자식 노드가 사용한 블록이 포함됩니다. 텍스트 형식에서는 0이 아닌 값만 출력됩니다. 버퍼 정보는 `ANALYZE`를 사용하면 기본적으로 포함되지만 그 외에는 기본적으로 포함되지 않습니다. 이 매개변수가 `ANALYZE` 없이 `TRUE`이면 쿼리 계획 단계의 버퍼 사용량만 보고됩니다.

`SERIALIZE`
:   쿼리의 출력 데이터를 *직렬화*하는, 즉 클라이언트로 보내기 위해 텍스트나 바이너리 형식으로 변환하는 비용에 관한 정보를 포함합니다. 데이터 타입 출력 함수의 비용이 많이 들거나 TOAST된 값을 별도 저장소에서 가져와야 하면, 이는 쿼리를 일반적으로 실행하는 데 필요한 시간의 상당 부분을 차지할 수 있습니다. `EXPLAIN`의 기본 동작인 `SERIALIZE NONE`은 이러한 변환을 수행하지 않습니다. `SERIALIZE TEXT`나 `SERIALIZE BINARY`를 지정하면 적절한 변환을 수행하고, 그에 소비된 시간을 측정합니다(`TIMING OFF`를 지정하지 않은 경우). `BUFFERS` 옵션도 지정하면 변환에 관련된 버퍼 접근도 셉니다. 하지만 어떤 경우에도 `EXPLAIN`은 결과 데이터를 실제로 클라이언트에 보내지 않으므로, 네트워크 전송 비용은 이 방법으로 조사할 수 없습니다. 직렬화는 `ANALYZE`도 활성화되어 있을 때만 활성화할 수 있습니다. 인수 없이 `SERIALIZE`를 쓰면 `TEXT`로 가정합니다.

`WAL`
:   WAL 레코드 생성에 관한 정보를 포함합니다. 구체적으로 레코드 수, 전체 페이지 이미지(fpi) 수, 생성된 WAL의 바이트 단위 양, 생성된 전체 페이지 이미지의 바이트 단위 양, WAL 버퍼가 가득 찬 횟수를 포함합니다. 텍스트 형식에서는 0이 아닌 값만 출력됩니다. 이 매개변수는 `ANALYZE`도 활성화되어 있을 때만 사용할 수 있습니다. 기본값은 `FALSE`입니다.

`TIMING`
:   실제 시작 시간과 각 노드에서 소비한 시간을 출력에 포함합니다. 일부 시스템에서는 시스템 시계를 반복적으로 읽는 오버헤드가 쿼리를 상당히 느리게 할 수 있으므로, 정확한 시간이 아니라 실제 행 수만 필요하면 이 매개변수를 `FALSE`로 설정하는 것이 유용할 수 있습니다. 이 옵션으로 노드 수준 시간 측정을 끄더라도 전체 문의 실행 시간은 항상 측정됩니다. 이 매개변수는 `ANALYZE`도 활성화되어 있을 때만 사용할 수 있습니다. 기본값은 `TRUE`입니다.

`SUMMARY`
:   쿼리 플랜 뒤에 요약 정보(예: 합계 시간 정보)를 포함합니다. 요약 정보는 `ANALYZE`를 사용하면 기본적으로 포함되고 그 외에는 기본적으로 포함되지 않지만, 이 옵션을 사용하여 활성화할 수 있습니다. `EXPLAIN EXECUTE`의 계획 시간에는 캐시에서 플랜을 가져오는 데 필요한 시간과, 필요한 경우 다시 계획하는 데 필요한 시간이 포함됩니다.

`MEMORY`
:   쿼리 계획 단계의 메모리 소비량에 관한 정보를 포함합니다. 구체적으로 플래너의 메모리 내 구조가 사용한 정확한 저장소 양과, 할당 오버헤드를 고려한 총 메모리를 포함합니다. 이 매개변수의 기본값은 `FALSE`입니다.

`IO`
:   I/O 정보를 제공하는 스캔 노드가 수행한 I/O에 관한 정보를 포함합니다. 구체적으로 프리페치 큐에 관한 정보(평균 거리와 최대 거리, 큐 용량)와 실행된 I/O 요청에 관한 정보(총 요청 수, 평균 요청 크기, I/O 대기 횟수, 평균 동시 I/O 요청 수)를 포함합니다. 요청 크기는 블록 단위로 보고됩니다. 텍스트 형식에서는 0이 아닌 값만 출력됩니다. 이 매개변수는 `ANALYZE`도 활성화되어 있을 때만 사용할 수 있습니다. 기본값은 `FALSE`입니다.

`FORMAT`
:   출력 형식을 지정하며 TEXT, XML, JSON, YAML 가운데 하나일 수 있습니다. 텍스트가 아닌 출력에는 텍스트 출력 형식과 같은 정보가 들어 있지만 프로그램이 구문 분석하기 더 쉽습니다. 이 매개변수의 기본값은 `TEXT`입니다.

`boolean`
:   선택한 옵션을 켤지 끌지 지정합니다. 옵션을 활성화하려면 `TRUE`, `ON`, `1`을, 비활성화하려면 `FALSE`, `OFF`, `0`을 쓸 수 있습니다. `boolean` 값을 생략할 수도 있으며, 이 경우 `TRUE`로 가정합니다.

`statement`
:   실행 플랜을 보려는 `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`, `VALUES`, `EXECUTE`, `DECLARE`, `CREATE TABLE AS`, `CREATE MATERIALIZED VIEW AS` 문입니다.

## 출력

명령의 결과는 `statement`에 대해 선택된 플랜의 텍스트 설명이며, 선택적으로 실행 통계가 덧붙습니다. 제공되는 정보는 [14.1절](using-explain.md)에 설명되어 있습니다.

## 참고

PostgreSQL 쿼리 플래너가 쿼리를 최적화할 때 합리적으로 정보에 근거한 결정을 내릴 수 있도록, 쿼리에 사용된 모든 테이블에 대해 [`pg_statistic`](https://www.postgresql.org/docs/19/catalog-pg-statistic.html) 데이터가 최신이어야 합니다. 보통 [autovacuum 데몬](routine-vacuuming.md#AUTOVACUUM)이 이를 자동으로 처리합니다. 하지만 최근 테이블의 내용이 상당히 변경되었으면, autovacuum이 변경 사항을 따라잡기를 기다리는 대신 수동으로 [`ANALYZE`](sql-analyze.md)를 수행해야 할 수 있습니다.

실행 플랜에 있는 각 노드의 실행 시간 비용을 측정하기 위해 `EXPLAIN ANALYZE`의 현재 구현은 쿼리 실행에 프로파일링 오버헤드를 추가합니다. 그 결과 쿼리에 `EXPLAIN ANALYZE`를 실행하는 것이 쿼리를 일반적으로 실행하는 것보다 훨씬 오래 걸릴 때가 있습니다. 오버헤드의 양은 쿼리의 특성과 사용하는 플랫폼에 따라 달라집니다. 최악의 경우는 실행당 시간이 매우 적게 필요한 플랜 노드와, 시각을 얻는 운영 체제 호출이 상대적으로 느린 머신에서 발생합니다.

## 예제

단일 `integer` 열과 10000개의 행이 있는 테이블에 대한 간단한 쿼리의 플랜을 표시하려면 다음과 같이 합니다.

```text
EXPLAIN SELECT * FROM foo;

                       QUERY PLAN
---------------------------------------------------------
 Seq Scan on foo  (cost=0.00..155.00 rows=10000 width=4)
(1 row)
```

다음은 JSON 출력 형식을 사용한 같은 쿼리입니다.

```text
EXPLAIN (FORMAT JSON) SELECT * FROM foo;
           QUERY PLAN
--------------------------------
 [                             +
   {                           +
     "Plan": {                 +
       "Node Type": "Seq Scan",+
       "Relation Name": "foo", +
       "Alias": "foo",         +
       "Startup Cost": 0.00,   +
       "Total Cost": 155.00,   +
       "Plan Rows": 10000,     +
       "Plan Width": 4         +
     }                         +
   }                           +
 ]
(1 row)
```

인덱스가 있고 인덱스를 사용할 수 있는 `WHERE` 조건이 있는 쿼리를 사용하면 `EXPLAIN`은 다른 플랜을 표시할 수 있습니다.

```text
EXPLAIN SELECT * FROM foo WHERE i = 4;

                         QUERY PLAN
--------------------------------------------------------------
 Index Scan using fi on foo  (cost=0.00..5.98 rows=1 width=4)
   Index Cond: (i = 4)
(2 rows)
```

다음은 YAML 형식을 사용한 같은 쿼리입니다.

```text
EXPLAIN (FORMAT YAML) SELECT * FROM foo WHERE i='4';
          QUERY PLAN
-------------------------------
 - Plan:                      +
     Node Type: "Index Scan"  +
     Scan Direction: "Forward"+
     Index Name: "fi"         +
     Relation Name: "foo"     +
     Alias: "foo"             +
     Startup Cost: 0.00       +
     Total Cost: 5.98         +
     Plan Rows: 1             +
     Plan Width: 4            +
     Index Cond: "(i = 4)"
(1 row)
```

XML 형식은 독자의 연습 문제로 남겨 둡니다.

다음은 비용 추정치를 표시하지 않은 같은 플랜입니다.

```text
EXPLAIN (COSTS FALSE) SELECT * FROM foo WHERE i = 4;

        QUERY PLAN
----------------------------
 Index Scan using fi on foo
   Index Cond: (i = 4)
(2 rows)
```

다음은 집계 함수를 사용하는 쿼리에 대한 쿼리 플랜의 예입니다.

```text
EXPLAIN SELECT sum(i) FROM foo WHERE i < 10;

                             QUERY PLAN
-------------------------------------------------------------------​--
 Aggregate  (cost=23.93..23.93 rows=1 width=4)
   ->  Index Scan using fi on foo  (cost=0.00..23.92 rows=6 width=4)
         Index Cond: (i < 10)
(3 rows)
```

다음은 `EXPLAIN EXECUTE`를 사용하여 준비된 쿼리의 실행 플랜을 표시하는 예입니다.

```text
PREPARE query(int, int) AS SELECT sum(bar) FROM test
    WHERE id > $1 AND id < $2
    GROUP BY foo;

EXPLAIN ANALYZE EXECUTE query(100, 200);

                                                       QUERY PLAN
-------------------------------------------------------------------​------------------------------------------------------
 HashAggregate  (cost=10.77..10.87 rows=10 width=12) (actual time=0.043..0.044 rows=10.00 loops=1)
   Group Key: foo
   Batches: 1  Memory Usage: 24kB
   Buffers: shared hit=4
   ->  Index Scan using test_pkey on test  (cost=0.29..10.27 rows=99 width=8) (actual time=0.009..0.025 rows=99.00 loops=1)
         Index Cond: ((id > 100) AND (id < 200))
         Index Searches: 1
         Buffers: shared hit=4
 Planning Time: 0.244 ms
 Execution Time: 0.073 ms
(10 rows)
```

물론 여기에 표시된 구체적인 숫자는 관련된 테이블의 실제 내용에 따라 달라집니다. 또한 플래너 개선으로 인해 PostgreSQL 릴리스마다 숫자는 물론 선택된 쿼리 전략도 다를 수 있다는 점에 유의하세요. 게다가 `ANALYZE` 명령은 무작위 샘플링을 사용하여 데이터 통계를 추정하므로, 테이블의 실제 데이터 분포가 바뀌지 않았더라도 `ANALYZE`를 새로 실행한 후 비용 추정치가 바뀔 수 있습니다.

앞의 예제는 `EXECUTE`에 주어진 특정 매개변수 값에 대한 "사용자 정의" 플랜을 보여 주었다는 점에 주목하세요. 매개변수화된 쿼리에 대한 일반 플랜을 보고 싶을 수도 있으며, 이는 `GENERIC_PLAN`으로 할 수 있습니다.

```text
EXPLAIN (GENERIC_PLAN)
  SELECT sum(bar) FROM test
    WHERE id > $1 AND id < $2
    GROUP BY foo;

                                  QUERY PLAN
-------------------------------------------------------------------​------------
 HashAggregate  (cost=26.79..26.89 rows=10 width=12)
   Group Key: foo
   ->  Index Scan using test_pkey on test  (cost=0.29..24.29 rows=500 width=8)
         Index Cond: ((id > $1) AND (id < $2))
(4 rows)
```

이 경우 파서는 `$1`과 `$2`가 `id`와 같은 데이터 타입이어야 한다고 올바르게 추론했으므로, `PREPARE`의 매개변수 타입 정보가 없는 것이 문제가 되지 않았습니다. 다른 경우에는 매개변수 기호의 타입을 명시적으로 지정해야 할 수 있으며, 이는 매개변수를 캐스트하여 할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
EXPLAIN (GENERIC_PLAN)
  SELECT sum(bar) FROM test
    WHERE id > $1::integer AND id < $2::integer
    GROUP BY foo;
```

## 호환성

SQL 표준에는 `EXPLAIN` 문이 정의되어 있지 않습니다.

다음 구문은 PostgreSQL 버전 9.0 이전에 사용되었으며 여전히 지원됩니다.

```text
EXPLAIN [ ANALYZE ] [ VERBOSE ] statement
```

이 구문에서는 옵션을 정확히 표시된 순서대로 지정해야 한다는 점에 유의하세요.

## 함께 보기

-   [ANALYZE](sql-analyze.md)
