<!-- 원문: https://www.postgresql.org/docs/19/sql-createstatistics.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE STATISTICS {#SQL-CREATESTATISTICS}

CREATE STATISTICS: 확장 통계를 정의합니다

## 개요

```text
CREATE STATISTICS [ [ IF NOT EXISTS ] statistics_name ]
    ON { column_name | ( expression ) }
    FROM table_name

CREATE STATISTICS [ [ IF NOT EXISTS ] statistics_name ]
    [ ( statistics_kind [, ... ] ) ]
    ON { column_name | ( expression ) }, { column_name | ( expression ) } [, ...]
    FROM table_name
```

## 설명 {#SQL-CREATESTATISTICS-DESCRIPTION}

`CREATE STATISTICS`는 지정한 테이블, 외부 테이블, 구체화된 뷰에 관한 데이터를 추적하는 새 확장 통계 객체를 만듭니다. 통계 객체는 현재 데이터베이스에 만들어지며 명령을 실행한 사용자가 소유합니다.

`CREATE STATISTICS` 명령에는 두 가지 기본 형식이 있습니다. 첫 번째 형식을 사용하면 단일 표현식이나 가상 생성된 열에 대한 단변량 통계를 수집할 수 있으며, 인덱스 유지 관리의 오버헤드 없이 표현식 인덱스와 비슷한 이점을 제공합니다. 다양한 통계 종류는 다변량 통계만을 가리키므로 이 형식에서는 통계 종류를 지정할 수 없습니다. 명령의 두 번째 형식을 사용하면 여러 열과 표현식에 대한 다변량 통계를 수집할 수 있으며, 선택적으로 포함할 통계 종류를 지정할 수 있습니다. 이 형식은 또한 목록에 포함된 모든 표현식과 가상 생성된 열에 대한 단변량 통계를 자동으로 수집합니다.

스키마 이름을 지정하면(예: `CREATE STATISTICS myschema.mystat ...`) 통계 객체가 지정한 스키마에 만들어집니다. 그렇지 않으면 현재 스키마에 만들어집니다. 통계 객체의 이름을 지정하는 경우 같은 스키마에 있는 다른 모든 통계 객체의 이름과 달라야 합니다.

## 매개변수

`IF NOT EXISTS`
:   같은 이름의 통계 객체가 이미 존재하더라도 오류를 발생시키지 않습니다. 이 경우 알림이 표시됩니다. 여기서는 통계 객체의 이름만 고려하고 그 정의의 세부 사항은 고려하지 않는다는 점에 유의하세요. `IF NOT EXISTS`를 지정하면 통계 이름이 필요합니다.

`statistics_name`
:   만들 통계 객체의 이름(선택적으로 스키마로 한정)입니다. 이름을 생략하면 PostgreSQL이 부모 테이블의 이름과 정의된 열 이름 및 표현식을 바탕으로 적절한 이름을 선택합니다.

`statistics_kind`
:   이 통계 객체에서 계산할 다변량 통계의 종류입니다. 현재 지원되는 종류는 n-distinct 통계를 활성화하는 `ndistinct`, 함수 종속성 통계를 활성화하는 `dependencies`, 최빈값 목록을 활성화하는 `mcv`입니다. 이 절을 생략하면 지원되는 모든 통계 종류가 통계 객체에 포함됩니다. 통계 정의에 단순한 열 참조만이 아니라 복잡한 표현식이나 가상 생성된 열에 대한 참조가 포함되어 있으면 단변량 표현식 통계가 자동으로 만들어집니다. 자세한 정보는 [14.2.2절](planner-stats.md#PLANNER-STATS-EXTENDED)과 [69.2절](https://www.postgresql.org/docs/19/multivariate-statistics-examples.html)을 참고하세요.

`column_name`
:   계산되는 통계가 다룰 테이블 열의 이름입니다. 단일 가상 생성된 열에 대한 단변량 통계를 만드는 데 사용하거나, 다변량 통계를 만들기 위해 여러 열(가상 또는 비가상)과 표현식의 목록의 일부로 사용할 수 있습니다. 후자의 경우 목록에 있는 각 표현식과 가상 생성된 열마다 별도의 단변량 통계가 자동으로 만들어집니다.

    단일 *비가상* 열에 대한 확장 통계를 정의하는 것은 지원되지 않으며 필요하지도 않습니다. 그러한 열에 대한 통계는 확장 통계를 정의하지 않아도 자동으로 만들어지기 때문입니다.

`expression`
:   계산되는 통계가 다룰 표현식입니다. 단일 표현식에 대한 단변량 통계를 만드는 데 사용하거나, 다변량 통계를 만들기 위해 여러 열 이름과 표현식의 목록의 일부로 사용할 수 있습니다. 후자의 경우 목록에 있는 각 표현식과 가상 생성된 열마다 별도의 단변량 통계가 자동으로 만들어집니다.

`table_name`
:   통계를 계산할 열이 들어 있는 테이블의 이름(선택적으로 스키마로 한정)입니다. 상속과 파티션의 처리에 관한 설명은 [ANALYZE](sql-analyze.md)를 참고하세요.

## 참고

테이블을 읽는 통계 객체를 만들려면 테이블의 소유자여야 합니다. 하지만 일단 만든 후에는 통계 객체의 소유권은 기반 테이블과 독립적입니다.

표현식 통계는 표현식별로 만들어지며, 인덱스 유지 관리의 오버헤드를 피한다는 점을 제외하면 표현식에 인덱스를 만드는 것과 비슷합니다. 표현식 통계는 통계 객체 정의에 있는 각 표현식마다 자동으로 만들어집니다. 가상 생성된 열에 대한 확장 통계는 그 열의 생성 표현식에 대한 표현식 통계와 똑같이 동작합니다.

현재 플래너는 테이블 조인의 선택도를 추정할 때 확장 통계를 사용하지 않습니다. 이 제한은 PostgreSQL의 향후 버전에서 제거될 가능성이 높습니다.

## 예제 {#SQL-CREATESTATISTICS-EXAMPLES}

함수적으로 종속된 두 열, 즉 첫 번째 열의 값을 알면 다른 열의 값을 결정하기에 충분한 두 열이 있는 테이블 `t1`을 만듭니다. 그런 다음 그 열들에 대한 함수 종속성 통계를 만듭니다.

```sql
CREATE TABLE t1 (
    a   int,
    b   int
);

INSERT INTO t1 SELECT i/100, i/500
                 FROM generate_series(1,1000000) s(i);

ANALYZE t1;

-- the number of matching rows will be drastically underestimated:
EXPLAIN ANALYZE SELECT * FROM t1 WHERE (a = 1) AND (b = 0);

CREATE STATISTICS s1 (dependencies) ON a, b FROM t1;

ANALYZE t1;

-- now the row count estimate is more accurate:
EXPLAIN ANALYZE SELECT * FROM t1 WHERE (a = 1) AND (b = 0);
```

함수 종속성 통계가 없으면 플래너는 두 `WHERE` 조건이 독립적이라고 가정하고 선택도를 서로 곱하여 행 수를 실제보다 훨씬 작게 추정합니다. 그러한 통계가 있으면 플래너는 `WHERE` 조건이 중복된다는 것을 인식하고 행 수를 과소평가하지 않습니다.

완벽하게 상관된 두 열(똑같은 데이터가 들어 있음)이 있는 테이블 `t2`를 만들고, 그 열들에 대한 MCV 목록을 만듭니다.

```sql
CREATE TABLE t2 (
    a   int,
    b   int
);

INSERT INTO t2 SELECT mod(i,100), mod(i,100)
                 FROM generate_series(1,1000000) s(i);

CREATE STATISTICS s2 (mcv) ON a, b FROM t2;

ANALYZE t2;

-- valid combination (found in MCV)
EXPLAIN ANALYZE SELECT * FROM t2 WHERE (a = 1) AND (b = 1);

-- invalid combination (not found in MCV)
EXPLAIN ANALYZE SELECT * FROM t2 WHERE (a = 1) AND (b = 2);
```

MCV 목록은 테이블에 흔히 나타나는 특정 값에 관한 더 자세한 정보와 함께, 테이블에 나타나지 않는 값 조합의 선택도에 대한 상한을 플래너에 제공하여 두 경우 모두 더 나은 추정치를 만들 수 있게 합니다.

타임스탬프 열이 하나 있는 테이블 `t3`을 만들고 그 열에 대한 표현식을 사용하는 쿼리를 실행합니다. 확장 통계가 없으면 플래너는 표현식의 데이터 분포에 관한 정보가 없으므로 기본 추정치를 사용합니다. 또한 플래너는 월 단위로 자른 날짜 값이 일 단위로 자른 날짜 값으로 완전히 결정된다는 것도 알지 못합니다. 그런 다음 그 두 표현식에 대한 표현식 통계와 ndistinct 통계를 만듭니다.

```sql
CREATE TABLE t3 (
    a   timestamp
);

INSERT INTO t3 SELECT i FROM generate_series('2020-01-01'::timestamp,
                                             '2020-12-31'::timestamp,
                                             '1 minute'::interval) s(i);

ANALYZE t3;

-- the number of matching rows will be drastically underestimated:
EXPLAIN ANALYZE SELECT * FROM t3
  WHERE date_trunc('month', a) = '2020-01-01'::timestamp;

EXPLAIN ANALYZE SELECT * FROM t3
  WHERE date_trunc('day', a) BETWEEN '2020-01-01'::timestamp
                                 AND '2020-06-30'::timestamp;

EXPLAIN ANALYZE SELECT date_trunc('month', a), date_trunc('day', a)
   FROM t3 GROUP BY 1, 2;

-- build ndistinct statistics on the pair of expressions (per-expression
-- statistics are built automatically)
CREATE STATISTICS s3 (ndistinct) ON date_trunc('month', a), date_trunc('day', a) FROM t3;

ANALYZE t3;

-- now the row count estimates are more accurate:
EXPLAIN ANALYZE SELECT * FROM t3
  WHERE date_trunc('month', a) = '2020-01-01'::timestamp;

EXPLAIN ANALYZE SELECT * FROM t3
  WHERE date_trunc('day', a) BETWEEN '2020-01-01'::timestamp
                                 AND '2020-06-30'::timestamp;

EXPLAIN ANALYZE SELECT date_trunc('month', a), date_trunc('day', a)
   FROM t3 GROUP BY 1, 2;
```

표현식 통계와 ndistinct 통계가 없으면 플래너는 표현식의 고유 값 개수에 관한 정보가 없으므로 기본 추정치에 의존해야 합니다. 같음 조건과 범위 조건은 선택도가 0.5%라고 가정하며, 표현식의 고유 값 개수는 열의 고유 값 개수와 같다고(즉 고유하다고) 가정합니다. 그 결과 처음 두 쿼리에서 행 수를 상당히 과소평가하게 됩니다. 게다가 플래너는 표현식 사이의 관계에 관한 정보가 없으므로 두 `WHERE` 조건과 `GROUP BY` 조건이 독립적이라고 가정하고, 선택도를 서로 곱하여 집계 쿼리의 그룹 개수를 심하게 과대평가하게 됩니다. 표현식에 대한 정확한 통계가 없어서 플래너가 열의 ndistinct에서 파생된 표현식의 기본 ndistinct 추정치를 사용할 수밖에 없기 때문에 이 문제는 더욱 악화됩니다. 그러한 통계가 있으면 플래너는 조건들이 상관되어 있음을 인식하고 훨씬 더 정확한 추정치를 얻습니다.

## 호환성

SQL 표준에는 `CREATE STATISTICS` 명령이 없습니다.

## 함께 보기

-   [ALTER STATISTICS](sql-alterstatistics.md)
-   [DROP STATISTICS](sql-dropstatistics.md)
