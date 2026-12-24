<!-- 원문: https://www.postgresql.org/docs/19/sql-createview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE VIEW {#SQL-CREATEVIEW}

CREATE VIEW: 새 뷰를 정의합니다

## 개요

```text
CREATE [ OR REPLACE ] [ TEMP | TEMPORARY ] [ RECURSIVE ] VIEW name [ ( column_name [, ...] ) ]
    [ WITH ( view_option_name [= view_option_value] [, ... ] ) ]
    AS query
    [ WITH [ CASCADED | LOCAL ] CHECK OPTION ]
```

## 설명

`CREATE VIEW`는 쿼리의 뷰를 정의합니다. 뷰는 물리적으로 구체화되지 않습니다. 대신 쿼리에서 뷰를 참조할 때마다 쿼리가 실행됩니다.

`CREATE OR REPLACE VIEW`는 비슷하지만, 같은 이름의 뷰가 이미 존재하면 교체합니다. 새 쿼리는 기존 뷰 쿼리가 생성한 것과 같은 열(즉, 같은 순서의 같은 열 이름과 같은 데이터 타입)을 생성해야 하지만, 목록 끝에 추가 열을 덧붙일 수 있습니다. 출력 열을 만드는 계산은 완전히 달라도 됩니다.

스키마 이름이 주어지면(예: `CREATE VIEW myschema.myview ...`) 뷰는 지정한 스키마에 만들어집니다. 그러지 않으면 현재 스키마에 만들어집니다. 임시 뷰는 특수한 스키마에 존재하므로, 임시 뷰를 만들 때는 스키마 이름을 지정할 수 없습니다. 뷰의 이름은 같은 스키마에 있는 다른 모든 릴레이션(테이블, 시퀀스, 인덱스, 뷰, 구체화된 뷰, 외부 테이블)의 이름과 달라야 합니다.

## 매개변수

`TEMPORARY` 또는 `TEMP`
:   지정하면 뷰가 임시 뷰로 만들어집니다. 임시 뷰는 현재 세션이 끝날 때 자동으로 삭제됩니다. 임시 뷰가 존재하는 동안, 같은 이름의 기존 영구 릴레이션은 스키마로 한정한 이름으로 참조하지 않는 한 현재 세션에 보이지 않습니다.

    뷰가 참조하는 테이블 가운데 임시 테이블이 있으면 (`TEMPORARY`를 지정했는지에 관계없이) 뷰는 임시 뷰로 만들어집니다.

`RECURSIVE`
:   재귀 뷰를 만듭니다. 다음 구문은

    ```text
    CREATE RECURSIVE VIEW [ schema . ] view_name (column_names) AS SELECT ...;
    ```

    다음과 동등합니다.

    ```text
    CREATE VIEW [ schema . ] view_name AS WITH RECURSIVE view_name (column_names) AS (SELECT ...) SELECT column_names FROM view_name;
    ```

    재귀 뷰에는 뷰 열 이름 목록을 지정해야 합니다.

`name`
:   만들 뷰의 이름(선택적으로 스키마로 한정)입니다.

`column_name`
:   뷰의 열에 사용할 이름의 선택적 목록입니다. 주어지지 않으면 쿼리에서 열 이름을 추론합니다.

`WITH ( view_option_name [= view_option_value] [, ... ] )`
:   이 절은 뷰의 선택적 매개변수를 지정합니다. 다음 매개변수가 지원됩니다.

    `check_option` (`enum`)
    :   이 매개변수는 `local`이나 `cascaded`일 수 있으며, `WITH [ CASCADED | LOCAL ] CHECK OPTION`(아래 참고)을 지정하는 것과 동등합니다.

    `security_barrier` (`boolean`)
    :   뷰가 행 수준 보안을 제공하기 위한 것이면 이를 사용해야 합니다. 전체 내용은 [39.5절](rules-privileges.md)를 참고하세요.

    `security_invoker` (`boolean`)
    :   이 옵션을 사용하면 기반 릴레이션을 뷰 소유자가 아니라 뷰 사용자의 권한에 대해 확인합니다. 전체 내용은 아래의 참고 사항을 참고하세요.

    위의 모든 옵션은 [`ALTER VIEW`](sql-alterview.md)를 사용하여 기존 뷰에서 변경할 수 있습니다.

`query`
:   뷰의 열과 행을 제공하는 [`SELECT`](sql-select.md)나 [`VALUES`](sql-values.md) 명령입니다.

`WITH [ CASCADED | LOCAL ] CHECK OPTION`
:   이 옵션은 자동으로 갱신 가능한 뷰의 동작을 제어합니다. 이 옵션을 지정하면 뷰에 대한 `INSERT`, `UPDATE`, `MERGE` 명령에서 새 행이 뷰를 정의하는 조건을 만족하는지 확인합니다(즉, 새 행이 뷰를 통해 보이는지 확인함). 만족하지 않으면 갱신이 거부됩니다. `CHECK OPTION`을 지정하지 않으면 뷰에 대한 `INSERT`, `UPDATE`, `MERGE` 명령이 뷰를 통해 보이지 않는 행을 만드는 것이 허용됩니다. 다음 체크 옵션이 지원됩니다.

    `LOCAL`
    :   새 행을 뷰 자체에 직접 정의된 조건에 대해서만 확인합니다. 기반 뷰에 정의된 조건은 확인하지 않습니다(기반 뷰에도 `CHECK OPTION`이 지정된 경우 제외).

    `CASCADED`
    :   새 행을 뷰와 모든 기반 뷰의 조건에 대해 확인합니다. `CHECK OPTION`을 지정하고 `LOCAL`과 `CASCADED`를 모두 지정하지 않으면 `CASCADED`로 가정합니다.

    `CHECK OPTION`은 `RECURSIVE` 뷰와 함께 사용할 수 없습니다.

    `CHECK OPTION`은 자동으로 갱신 가능하고 `INSTEAD OF` 트리거나 `INSTEAD` 규칙이 없는 뷰에서만 지원된다는 점에 유의하세요. 자동으로 갱신 가능한 뷰가 `INSTEAD OF` 트리거가 있는 기반 뷰 위에 정의되어 있으면, `LOCAL CHECK OPTION`을 사용하여 자동으로 갱신 가능한 뷰의 조건을 확인할 수 있지만 `INSTEAD OF` 트리거가 있는 기반 뷰의 조건은 확인되지 않습니다(연쇄 체크 옵션은 트리거로 갱신 가능한 뷰까지 이어지지 않으며, 트리거로 갱신 가능한 뷰에 직접 정의된 체크 옵션은 무시됩니다). 뷰나 뷰의 기반 릴레이션에 `INSERT`나 `UPDATE` 명령을 다시 쓰게 하는 `INSTEAD` 규칙이 있으면, `INSTEAD` 규칙이 있는 릴레이션 위에 정의된 자동으로 갱신 가능한 뷰의 검사를 포함하여 다시 쓴 쿼리에서 모든 체크 옵션이 무시됩니다. 뷰나 뷰의 기반 릴레이션에 규칙이 있으면 `MERGE`는 지원되지 않습니다.

## 참고

뷰를 삭제하려면 [`DROP VIEW`](sql-dropview.md) 문을 사용하세요.

뷰의 열 이름과 타입이 원하는 방식으로 할당되도록 주의하세요. 예를 들어 다음은

```sql
CREATE VIEW vista AS SELECT 'Hello World';
```

열 이름의 기본값이 `?column?`가 되므로 좋지 않은 형식입니다. 또한 열 데이터 타입의 기본값이 `text`가 되는데 이는 원하던 것이 아닐 수 있습니다. 뷰의 결과에 문자열 리터럴을 쓰는 더 나은 스타일은 다음과 같습니다.

```sql
CREATE VIEW vista AS SELECT text 'Hello World' AS hello;
```

기본적으로 뷰에서 참조하는 기반 릴레이션에 대한 접근은 뷰 소유자의 권한에 따라 결정됩니다. 경우에 따라 이를 사용하여 기반 테이블에 대한 안전하지만 제한된 접근을 제공할 수 있습니다. 하지만 모든 뷰가 변조로부터 안전한 것은 아닙니다. 자세한 내용은 [39.5절](rules-privileges.md)를 참고하세요.

뷰의 `security_invoker` 속성이 `true`로 설정되어 있으면, 기반 릴레이션에 대한 접근은 뷰 소유자가 아니라 쿼리를 실행하는 사용자의 권한에 따라 결정됩니다. 따라서 보안 호출자 뷰의 사용자에게는 뷰와 그 기반 릴레이션에 대한 관련 권한이 있어야 합니다.

기반 릴레이션 가운데 보안 호출자 뷰가 있으면 원래 쿼리에서 직접 접근한 것처럼 취급됩니다. 따라서 보안 호출자 뷰는 `security_invoker` 속성이 없는 뷰에서 접근하더라도 항상 현재 사용자의 권한을 사용하여 기반 릴레이션을 확인합니다.

기반 릴레이션 가운데 [행 수준 보안](ddl-rowsecurity.md)이 활성화된 것이 있으면, 기본적으로 뷰 소유자의 행 수준 보안 정책이 적용되고, 그 정책이 참조하는 추가 릴레이션에 대한 접근은 뷰 소유자의 권한에 따라 결정됩니다. 하지만 뷰의 `security_invoker`가 `true`로 설정되어 있으면, 뷰를 사용하는 쿼리에서 기반 릴레이션을 직접 참조한 것처럼 호출하는 사용자의 정책과 권한을 대신 사용합니다.

뷰에서 호출하는 함수는 뷰를 사용하는 쿼리에서 직접 호출한 것과 똑같이 취급됩니다. 따라서 뷰의 사용자에게는 뷰가 사용하는 모든 함수를 호출할 권한이 있어야 합니다. 뷰의 함수는 함수가 `SECURITY INVOKER`나 `SECURITY DEFINER` 가운데 무엇으로 정의되었는지에 따라, 쿼리를 실행하는 사용자나 함수 소유자의 권한으로 실행됩니다. 따라서 예를 들어 뷰에서 `CURRENT_USER`를 직접 호출하면 항상 뷰 소유자가 아니라 호출하는 사용자를 반환합니다. 이는 뷰의 `security_invoker` 설정의 영향을 받지 않으므로, `security_invoker`가 `false`로 설정된 뷰는 `SECURITY DEFINER` 함수와 동등하지 *않으며* 이 개념들을 혼동해서는 안 됩니다.

뷰를 만들거나 교체하는 사용자에게는 뷰 쿼리에서 참조하는 모든 스키마에 대한 `USAGE` 권한이 있어야 합니다. 그 스키마에서 참조된 객체를 찾기 위해서입니다. 하지만 이 조회는 뷰를 만들거나 교체할 때만 일어난다는 점에 유의하세요. 따라서 보안 호출자 뷰의 경우에도, 뷰의 사용자에게는 뷰 쿼리에서 참조하는 스키마가 아니라 뷰가 들어 있는 스키마에 대한 `USAGE` 권한만 필요합니다.

기존 뷰에 `CREATE OR REPLACE VIEW`를 사용하면 뷰를 정의하는 SELECT 규칙과 `WITH ( ... )` 매개변수 및 `CHECK OPTION`만 변경됩니다. 소유권, 권한, SELECT가 아닌 규칙을 포함한 다른 뷰 속성은 변경되지 않고 유지됩니다. 뷰를 교체하려면 뷰를 소유해야 합니다(소유 역할의 구성원인 경우 포함).

### 갱신 가능한 뷰 {#SQL-CREATEVIEW-UPDATABLE-VIEWS}

단순한 뷰는 자동으로 갱신 가능합니다. 시스템은 일반 테이블과 같은 방식으로 뷰에 `INSERT`, `UPDATE`, `DELETE`, `MERGE` 문을 사용할 수 있게 합니다. 뷰는 다음 조건을 모두 만족하면 자동으로 갱신 가능합니다.

-   뷰의 `FROM` 목록에는 정확히 하나의 항목이 있어야 하며, 그 항목은 테이블이나 다른 갱신 가능한 뷰여야 합니다.

-   뷰 정의의 최상위 수준에 `WITH`, `DISTINCT`, `GROUP BY`, `HAVING`, `LIMIT`, `OFFSET` 절이 들어 있지 않아야 합니다.

-   뷰 정의의 최상위 수준에 집합 연산(`UNION`, `INTERSECT`, `EXCEPT`)이 들어 있지 않아야 합니다.

-   뷰의 SELECT 목록에 집계, 윈도 함수, 집합 반환 함수가 들어 있지 않아야 합니다.

자동으로 갱신 가능한 뷰에는 갱신 가능한 열과 갱신할 수 없는 열이 섞여 있을 수 있습니다. 열이 기반 릴레이션의 갱신 가능한 열에 대한 단순한 참조이면 갱신 가능합니다. 그러지 않으면 열은 읽기 전용이며, `INSERT`, `UPDATE`, `MERGE` 문이 그 열에 값을 할당하려고 하면 오류가 발생합니다.

뷰가 자동으로 갱신 가능하면 시스템은 뷰에 대한 모든 `INSERT`, `UPDATE`, `DELETE`, `MERGE` 문을 기반 릴레이션에 대한 대응하는 문으로 변환합니다. `ON CONFLICT` 절이 있는 `INSERT` 문은 완전히 지원됩니다.

자동으로 갱신 가능한 뷰에 `WHERE` 조건이 들어 있으면, 이 조건은 뷰에 대한 `UPDATE`, `DELETE`, `MERGE` 문으로 기반 릴레이션의 어떤 행을 수정할 수 있는지 제한합니다. 마찬가지로 `ON CONFLICT DO SELECT`나 `ON CONFLICT DO UPDATE` 절이 있는 `INSERT`는 뷰를 통해 보이는 충돌하는 기반 릴레이션 행에만 작용할 수 있습니다. 행이 `WHERE` 조건이나, 뷰가 정의된 기반이 되는 뷰의 조건을 만족하지 않으면 오류가 발생합니다. 하지만 `UPDATE`, `MERGE`, 또는 `ON CONFLICT DO UPDATE` 절이 있는 `INSERT`는 행이 더 이상 `WHERE` 조건을 만족하지 않도록, 따라서 더 이상 뷰를 통해 보이지 않도록 변경할 수 있습니다. 마찬가지로 `INSERT`나 `MERGE` 명령은 `WHERE` 조건을 만족하지 않아 뷰를 통해 보이지 않는 기반 릴레이션 행을 삽입할 수 있습니다. `CHECK OPTION`을 사용하면 `INSERT`, `UPDATE`, `MERGE` 명령이 뷰를 통해 보이지 않는 그런 행을 만들지 못하게 할 수 있습니다.

자동으로 갱신 가능한 뷰에 `security_barrier` 속성이 표시되어 있으면, 뷰의 모든 `WHERE` 조건(및 `LEAKPROOF`로 표시된 연산자를 사용하는 모든 조건)이 항상 뷰 사용자가 추가한 조건보다 먼저 평가됩니다. 전체 내용은 [39.5절](rules-privileges.md)를 참고하세요. 이 때문에 (사용자의 `WHERE` 조건을 통과하지 못하여) 궁극적으로 반환되지 않는 행도 잠기게 될 수 있다는 점에 유의하세요. `EXPLAIN`을 사용하여 어떤 조건이 릴레이션 수준에서 적용되고(따라서 행을 잠그지 않음) 어떤 조건이 그러지 않는지 볼 수 있습니다.

이 조건을 모두 만족하지 않는 더 복잡한 뷰는 기본적으로 읽기 전용입니다. 시스템은 뷰에 대한 `INSERT`, `UPDATE`, `DELETE`, `MERGE`를 허용하지 않습니다. 뷰에 `INSTEAD OF` 트리거를 만들어 갱신 가능한 뷰의 효과를 얻을 수 있으며, 이 트리거는 뷰에 대해 시도된 삽입 등을 다른 테이블에 대한 적절한 동작으로 변환해야 합니다. 자세한 정보는 [CREATE TRIGGER](sql-createtrigger.md)를 참고하세요. 또 다른 가능성은 규칙을 만드는 것이지만([CREATE RULE](sql-createrule.md) 참고), 실제로는 트리거가 이해하고 올바르게 사용하기 더 쉽습니다. 또한 규칙이 있는 릴레이션에서는 `MERGE`가 지원되지 않는다는 점에 유의하세요.

뷰에 삽입, 갱신, 삭제를 수행하는 사용자에게는 뷰에 대한 해당 삽입, 갱신, 삭제 권한이 있어야 한다는 점에 유의하세요. 또한 기본적으로 뷰의 소유자에게 기반 릴레이션에 대한 관련 권한이 있어야 하는 반면, 갱신을 수행하는 사용자에게는 기반 릴레이션에 대한 권한이 필요하지 않습니다([39.5절](rules-privileges.md) 참고). 하지만 뷰의 `security_invoker`가 `true`로 설정되어 있으면, 뷰 소유자가 아니라 갱신을 수행하는 사용자에게 기반 릴레이션에 대한 관련 권한이 있어야 합니다.

## 예제

모든 코미디 영화로 이루어진 뷰를 만듭니다.

```sql
CREATE VIEW comedies AS
    SELECT *
    FROM films
    WHERE kind = 'Comedy';
```

이렇게 하면 뷰를 만드는 시점에 `film` 테이블에 있는 열이 들어 있는 뷰가 만들어집니다. 뷰를 만드는 데 `*`를 사용했지만, 나중에 테이블에 추가된 열은 뷰에 포함되지 않습니다.

`LOCAL CHECK OPTION`이 있는 뷰를 만듭니다.

```sql
CREATE VIEW universal_comedies AS
    SELECT *
    FROM comedies
    WHERE classification = 'U'
    WITH LOCAL CHECK OPTION;
```

이렇게 하면 `comedies` 뷰를 기반으로 `kind = 'Comedy'`이고 `classification = 'U'`인 영화만 보여 주는 뷰가 만들어집니다. 새 행이 `classification = 'U'`가 아니면 뷰에 행을 `INSERT`하거나 `UPDATE`하려는 모든 시도가 거부되지만, 영화 `kind`는 확인되지 않습니다.

`CASCADED CHECK OPTION`이 있는 뷰를 만듭니다.

```sql
CREATE VIEW pg_comedies AS
    SELECT *
    FROM comedies
    WHERE classification = 'PG'
    WITH CASCADED CHECK OPTION;
```

이렇게 하면 새 행의 `kind`와 `classification`을 모두 확인하는 뷰가 만들어집니다.

갱신 가능한 열과 갱신할 수 없는 열이 섞인 뷰를 만듭니다.

```sql
CREATE VIEW comedies AS
    SELECT f.*,
           country_code_to_name(f.country_code) AS country,
           (SELECT avg(r.rating)
            FROM user_ratings r
            WHERE r.film_id = f.id) AS avg_rating
    FROM films f
    WHERE f.kind = 'Comedy';
```

이 뷰는 `INSERT`, `UPDATE`, `DELETE`를 지원합니다. `films` 테이블의 모든 열은 갱신 가능하지만, 계산된 열 `country`와 `avg_rating`은 읽기 전용입니다.

1부터 100까지의 숫자로 이루어진 재귀 뷰를 만듭니다.

```sql
CREATE RECURSIVE VIEW public.nums_1_100 (n) AS
    VALUES (1)
UNION ALL
    SELECT n+1 FROM nums_1_100 WHERE n < 100;
```

이 `CREATE`에서 재귀 뷰의 이름은 스키마로 한정되어 있지만, 내부의 자기 참조는 스키마로 한정되어 있지 않다는 점에 주목하세요. 암시적으로 만들어지는 CTE의 이름은 스키마로 한정할 수 없기 때문입니다.

## 호환성

`CREATE OR REPLACE VIEW`는 PostgreSQL 언어 확장입니다. 임시 뷰의 개념도 마찬가지입니다. `WITH ( ... )` 절도 확장이며, 보안 장벽 뷰와 보안 호출자 뷰도 마찬가지입니다.

## 함께 보기

-   [ALTER VIEW](sql-alterview.md)
-   [DROP VIEW](sql-dropview.md)
-   [CREATE MATERIALIZED VIEW](sql-creatematerializedview.md)
