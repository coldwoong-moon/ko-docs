<!-- 원문: https://www.postgresql.org/docs/19/sql-select.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SELECT {#SQL-SELECT}

SELECT, TABLE, WITH: 테이블이나 뷰에서 행을 가져옵니다

## 개요

```text
[ WITH [ RECURSIVE ] with_query [, ...] ]
SELECT [ ALL | DISTINCT [ ON ( expression [, ...] ) ] ]
    [ { * | expression [ [ AS ] output_name ] } [, ...] ]
    [ FROM from_item [, ...] ]
    [ WHERE condition ]
    [ GROUP BY [ ALL | DISTINCT ] grouping_element [, ...] ]
    [ HAVING condition ]
    [ WINDOW window_name AS ( window_definition ) [, ...] ]
    [ { UNION | INTERSECT | EXCEPT } [ ALL | DISTINCT ] select ]
    [ ORDER BY expression [ ASC | DESC | USING operator ] [ NULLS { FIRST | LAST } ] [, ...] ]
    [ LIMIT { count | ALL } ]
    [ OFFSET start [ ROW | ROWS ] ]
    [ FETCH { FIRST | NEXT } [ count ] { ROW | ROWS } { ONLY | WITH TIES } ]
    [ FOR { UPDATE | NO KEY UPDATE | SHARE | KEY SHARE } [ OF from_reference [, ...] ] [ NOWAIT | SKIP LOCKED ] [...] ]

where from_item can be one of:

    [ ONLY ] table_name [ * ] [ [ AS ] alias [ ( column_alias [, ...] ) ] ]
                [ TABLESAMPLE sampling_method ( argument [, ...] ) [ REPEATABLE ( seed ) ] ]
    [ LATERAL ] ( select ) [ [ AS ] alias [ ( column_alias [, ...] ) ] ]
    with_query_name [ [ AS ] alias [ ( column_alias [, ...] ) ] ]
    [ LATERAL ] function_name ( [ argument [, ...] ] )
                [ WITH ORDINALITY ] [ [ AS ] alias [ ( column_alias [, ...] ) ] ]
    [ LATERAL ] function_name ( [ argument [, ...] ] ) [ AS ] alias ( column_definition [, ...] )
    [ LATERAL ] function_name ( [ argument [, ...] ] ) AS ( column_definition [, ...] )
    [ LATERAL ] ROWS FROM( function_name ( [ argument [, ...] ] ) [ AS ( column_definition [, ...] ) ] [, ...] )
                [ WITH ORDINALITY ] [ [ AS ] alias [ ( column_alias [, ...] ) ] ]
    from_item join_type from_item { ON join_condition | USING ( join_column [, ...] ) [ AS join_using_alias ] }
    from_item NATURAL join_type from_item
    from_item CROSS JOIN from_item

and grouping_element can be one of:

    ( )
    expression
    ( expression [, ...] )
    ROLLUP ( { expression | ( expression [, ...] ) } [, ...] )
    CUBE ( { expression | ( expression [, ...] ) } [, ...] )
    GROUPING SETS ( grouping_element [, ...] )

and with_query is:

    with_query_name [ ( column_name [, ...] ) ] AS [ [ NOT ] MATERIALIZED ] ( select | values | insert | update | delete | merge )
        [ SEARCH { BREADTH | DEPTH } FIRST BY column_name [, ...] SET search_seq_col_name ]
        [ CYCLE column_name [, ...] SET cycle_mark_col_name [ TO cycle_mark_value DEFAULT cycle_mark_default ] USING cycle_path_col_name ]

TABLE [ ONLY ] table_name [ * ]
```

## 설명

`SELECT`는 0개 이상의 테이블에서 행을 가져옵니다. `SELECT`의 일반적인 처리 과정은 다음과 같습니다.

1.  `WITH` 목록에 있는 모든 쿼리를 계산합니다. 이 쿼리들은 사실상 `FROM` 목록에서 참조할 수 있는 임시 테이블 역할을 합니다. `NOT MATERIALIZED`로 달리 지정하지 않는 한, `FROM`에서 두 번 이상 참조된 `WITH` 쿼리는 한 번만 계산됩니다. (아래의 [WITH 절](#SQL-WITH) 참고.)

2.  `FROM` 목록에 있는 모든 요소를 계산합니다. (`FROM` 목록의 각 요소는 실제 테이블이나 가상 테이블입니다.) `FROM` 목록에 요소가 둘 이상 지정되어 있으면 함께 교차 조인됩니다. (아래의 [FROM 절](#SQL-FROM) 참고.)

3.  `WHERE` 절을 지정하면 조건을 만족하지 않는 모든 행이 출력에서 제거됩니다. (아래의 [WHERE 절](#SQL-WHERE) 참고.)

4.  `GROUP BY` 절을 지정하거나 집계 함수 호출이 있으면, 출력은 하나 이상의 값이 일치하는 행 그룹으로 결합되고 집계 함수의 결과가 계산됩니다. `HAVING` 절이 있으면 주어진 조건을 만족하지 않는 그룹을 제거합니다. (아래의 [GROUP BY 절](#SQL-GROUPBY)과 [HAVING 절](#SQL-HAVING) 참고.) 쿼리 출력 열은 명목상 다음 단계에서 계산되지만, `GROUP BY` 절에서 (이름이나 순번으로) 참조할 수도 있습니다.

5.  선택된 각 행이나 행 그룹에 대해 `SELECT` 출력 표현식을 사용하여 실제 출력 행을 계산합니다. (아래의 [SELECT 목록](#SQL-SELECT-LIST) 참고.)

6.  `SELECT DISTINCT`는 결과에서 중복된 행을 제거합니다. `SELECT DISTINCT ON`은 지정한 모든 표현식에서 일치하는 행을 제거합니다. `SELECT ALL`(기본값)은 중복을 포함하여 모든 후보 행을 반환합니다. (아래의 [DISTINCT 절](#SQL-DISTINCT) 참고.)

7.  `UNION`, `INTERSECT`, `EXCEPT` 연산자를 사용하여 둘 이상의 `SELECT` 문의 출력을 결합해 단일 결과 집합을 만들 수 있습니다. `UNION` 연산자는 결과 집합 가운데 하나 또는 둘 다에 있는 모든 행을 반환합니다. `INTERSECT` 연산자는 엄격하게 두 결과 집합 모두에 있는 모든 행을 반환합니다. `EXCEPT` 연산자는 첫 번째 결과 집합에는 있지만 두 번째에는 없는 행을 반환합니다. 세 경우 모두 `ALL`을 지정하지 않으면 중복된 행이 제거됩니다. 의미에 영향이 없는 단어 `DISTINCT`를 추가하여 중복된 행을 제거하도록 명시적으로 지정할 수 있습니다. `SELECT` 자체의 기본값은 `ALL`이지만 여기에서는 `DISTINCT`가 기본 동작이라는 점에 주목하세요. (아래의 [UNION 절](#SQL-UNION), [INTERSECT 절](#SQL-INTERSECT), [EXCEPT 절](#SQL-EXCEPT) 참고.)

8.  `ORDER BY` 절을 지정하면 반환된 행이 지정한 순서로 정렬됩니다. `ORDER BY`가 주어지지 않으면 시스템이 가장 빠르게 생성할 수 있다고 판단한 순서로 행이 반환됩니다. (아래의 [ORDER BY 절](#SQL-ORDERBY) 참고.)

9.  `LIMIT`(또는 `FETCH FIRST`)나 `OFFSET` 절을 지정하면 `SELECT` 문은 결과 행의 부분 집합만 반환합니다. (아래의 [LIMIT 절](#SQL-LIMIT) 참고.)

10. `FOR UPDATE`, `FOR NO KEY UPDATE`, `FOR SHARE`, `FOR KEY SHARE`를 지정하면 `SELECT` 문은 선택한 행을 동시 갱신으로부터 잠급니다. (아래의 [잠금 절](#SQL-FOR-UPDATE-SHARE) 참고.)

`SELECT` 명령에 사용하는 각 열에 대한 `SELECT` 권한이 있어야 합니다. `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE`를 사용하려면 `UPDATE` 권한도 필요합니다(그렇게 선택한 각 테이블에서 적어도 하나의 열에 대해).

## 매개변수

### `WITH` 절 {#SQL-WITH}

`WITH` 절을 사용하면 주 쿼리에서 이름으로 참조할 수 있는 하나 이상의 서브쿼리를 지정할 수 있습니다. 서브쿼리는 주 쿼리가 지속되는 동안 사실상 임시 테이블이나 뷰의 역할을 합니다. 각 서브쿼리는 `SELECT`, `TABLE`, `VALUES`, `INSERT`, `UPDATE`, `DELETE`, `MERGE` 문일 수 있습니다. `WITH`에 데이터 수정 문(`INSERT`, `UPDATE`, `DELETE`, `MERGE`)을 쓸 때는 보통 `RETURNING` 절을 포함합니다. 주 쿼리가 읽는 임시 테이블을 구성하는 것은 `RETURNING`의 출력이며, 문이 수정하는 기반 테이블이 *아닙니다*. `RETURNING`을 생략해도 문은 여전히 실행되지만, 출력을 생성하지 않으므로 주 쿼리에서 테이블로 참조할 수 없습니다.

각 `WITH` 쿼리에 이름(스키마로 한정하지 않음)을 지정해야 합니다. 선택적으로 열 이름 목록을 지정할 수 있습니다. 생략하면 서브쿼리에서 열 이름을 추론합니다.

`RECURSIVE`를 지정하면 `SELECT` 서브쿼리가 이름으로 자기 자신을 참조할 수 있습니다. 이런 서브쿼리는 다음 형식이어야 합니다.

```text
non_recursive_term UNION [ ALL | DISTINCT ] recursive_term
```

여기에서 재귀적 자기 참조는 `UNION`의 오른쪽에 나타나야 합니다. 쿼리마다 재귀적 자기 참조는 하나만 허용됩니다. 재귀적 데이터 수정 문은 지원되지 않지만, 데이터 수정 문에서 재귀적 `SELECT` 쿼리의 결과를 사용할 수 있습니다. 예는 [7.8절](queries-with.md)을 참고하세요.

`RECURSIVE`의 또 다른 효과는 `WITH` 쿼리들의 순서를 맞출 필요가 없다는 것입니다. 쿼리는 목록에서 뒤에 있는 다른 쿼리를 참조할 수 있습니다. (하지만 순환 참조, 즉 상호 재귀는 구현되어 있지 않습니다.) `RECURSIVE`가 없으면 `WITH` 쿼리는 `WITH` 목록에서 앞에 있는 형제 `WITH` 쿼리만 참조할 수 있습니다.

`WITH` 절에 쿼리가 여러 개 있으면 `RECURSIVE`는 `WITH` 바로 뒤에 한 번만 써야 합니다. 이는 `WITH` 절의 모든 쿼리에 적용되지만, 재귀나 전방 참조를 사용하지 않는 쿼리에는 효과가 없습니다.

선택적 `SEARCH` 절은 재귀 쿼리의 결과를 너비 우선 또는 깊이 우선 순서로 정렬하는 데 사용할 수 있는 *탐색 순서 열*을 계산합니다. 제공된 열 이름 목록은 방문한 행을 추적하는 데 사용할 행 키를 지정합니다. `search_seq_col_name`이라는 이름의 열이 `WITH` 쿼리의 결과 열 목록에 추가됩니다. 바깥쪽 쿼리에서 이 열을 기준으로 정렬하여 해당 순서를 얻을 수 있습니다. 예는 [7.8.2.1절](queries-with.md#QUERIES-WITH-SEARCH)을 참고하세요.

선택적 `CYCLE` 절은 재귀 쿼리에서 순환을 감지하는 데 사용됩니다. 제공된 열 이름 목록은 방문한 행을 추적하는 데 사용할 행 키를 지정합니다. `cycle_mark_col_name`이라는 이름의 열이 `WITH` 쿼리의 결과 열 목록에 추가됩니다. 이 열은 순환이 감지되면 `cycle_mark_value`로, 그러지 않으면 `cycle_mark_default`로 설정됩니다. 또한 순환이 감지되면 재귀적 통합의 처리가 중단됩니다. `cycle_mark_value`와 `cycle_mark_default`는 상수여야 하고 공통 데이터 타입으로 강제 변환할 수 있어야 하며, 그 데이터 타입에는 같지 않음 연산자가 있어야 합니다. (SQL 표준에서는 불리언 상수나 문자열이어야 하지만 PostgreSQL에서는 그럴 필요가 없습니다.) 기본적으로 `TRUE`와 `FALSE`(`boolean` 타입)를 사용합니다. 또한 `cycle_path_col_name`이라는 이름의 열이 `WITH` 쿼리의 결과 열 목록에 추가됩니다. 이 열은 방문한 행을 추적하기 위해 내부적으로 사용됩니다. 예는 [7.8.2.2절](queries-with.md#QUERIES-WITH-CYCLE)를 참고하세요.

`SEARCH`와 `CYCLE` 절은 모두 재귀 `WITH` 쿼리에서만 유효합니다. `with_query`는 두 `SELECT`(또는 동등한) 명령의 `UNION`(또는 `UNION ALL`)이어야 합니다(중첩된 `UNION`은 불가능). 두 절을 모두 사용하면 `SEARCH` 절이 추가한 열이 `CYCLE` 절이 추가한 열보다 앞에 나타납니다.

주 쿼리와 `WITH` 쿼리는 모두 (개념적으로) 동시에 실행됩니다. 이는 `WITH`에 있는 데이터 수정 문의 효과를 `RETURNING` 출력을 읽는 것 외에는 쿼리의 다른 부분에서 볼 수 없다는 것을 의미합니다. 이런 데이터 수정 문 두 개가 같은 행을 수정하려고 하면 결과는 지정되지 않습니다.

`WITH` 쿼리의 핵심 속성은 주 쿼리가 두 번 이상 참조하더라도 보통 주 쿼리가 실행될 때마다 한 번만 평가된다는 것입니다. 특히 데이터 수정 문은 주 쿼리가 그 출력을 전부 읽는지 일부라도 읽는지에 관계없이 정확히 한 번만 실행되도록 보장됩니다.

하지만 `WITH` 쿼리를 `NOT MATERIALIZED`로 표시하여 이 보장을 제거할 수 있습니다. 이 경우 `WITH` 쿼리는 주 쿼리의 `FROM` 절에 있는 단순한 하위 `SELECT`인 것처럼 주 쿼리에 병합될 수 있습니다. 주 쿼리가 그 `WITH` 쿼리를 두 번 이상 참조하면 중복 계산이 발생합니다. 하지만 각각의 사용에 `WITH` 쿼리의 전체 출력 가운데 몇 개의 행만 필요하면, `NOT MATERIALIZED`는 쿼리들을 함께 최적화할 수 있게 하여 전체적으로 이득이 될 수 있습니다. 재귀적이거나 부작용이 없지 않은(즉, 변동성 함수가 들어 있지 않은 일반 `SELECT`가 아닌) `WITH` 쿼리에 `NOT MATERIALIZED`를 붙이면 무시됩니다.

기본적으로 부작용이 없는 `WITH` 쿼리는 주 쿼리의 `FROM` 절에서 정확히 한 번 사용되면 주 쿼리에 병합됩니다. 이렇게 하면 의미상 드러나지 않는 상황에서 두 쿼리 수준을 함께 최적화할 수 있습니다. 하지만 `WITH` 쿼리를 `MATERIALIZED`로 표시하여 이런 병합을 막을 수 있습니다. 예를 들어 플래너가 나쁜 플랜을 선택하지 못하게 하는 최적화 울타리로 `WITH` 쿼리를 사용하고 있을 때 유용할 수 있습니다. v12 이전의 PostgreSQL 버전은 이런 병합을 절대 하지 않았으므로, 이전 버전용으로 작성된 쿼리는 `WITH`가 최적화 울타리 역할을 하는 데 의존할 수 있습니다.

추가 정보는 [7.8절](queries-with.md)을 참고하세요.

### `FROM` 절 {#SQL-FROM}

`FROM` 절은 `SELECT`의 원본 테이블을 하나 이상 지정합니다. 원본을 여러 개 지정하면 결과는 모든 원본의 데카르트 곱(교차 조인)입니다. 하지만 보통은 (`WHERE`를 통해) 한정 조건을 추가하여 반환되는 행을 데카르트 곱의 작은 부분 집합으로 제한합니다.

`FROM` 절에는 다음 요소가 들어갈 수 있습니다.

`table_name`
:   기존 테이블이나 뷰의 이름(선택적으로 스키마로 한정)입니다. 테이블 이름 앞에 `ONLY`를 지정하면 그 테이블만 스캔합니다. `ONLY`를 지정하지 않으면 그 테이블과 (있으면) 모든 하위 테이블을 스캔합니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 포함됨을 명시적으로 나타낼 수 있습니다.

`alias`
:   별칭이 들어 있는 `FROM` 항목의 대체 이름입니다. 별칭은 간결하게 하거나, 자체 조인(같은 테이블을 여러 번 스캔하는 경우)에서 모호함을 없애기 위해 사용합니다. 별칭을 제공하면 테이블이나 함수의 실제 이름은 완전히 가려집니다. 예를 들어 `FROM foo AS f`가 주어지면 `SELECT`의 나머지 부분에서는 이 `FROM` 항목을 `foo`가 아니라 `f`로 참조해야 합니다. 별칭을 쓰면 열 별칭 목록도 써서 테이블의 하나 이상의 열에 대한 대체 이름을 제공할 수 있습니다.

`TABLESAMPLE sampling_method ( argument [, ...] ) [ REPEATABLE ( seed ) ]`
:   `table_name` 뒤의 `TABLESAMPLE` 절은 지정한 `sampling_method`를 사용하여 그 테이블에 있는 행의 부분 집합을 가져와야 함을 나타냅니다. 이 샘플링은 `WHERE` 절 같은 다른 필터를 적용하기 전에 이루어집니다. 표준 PostgreSQL 배포판에는 `BERNOULLI`와 `SYSTEM`의 두 가지 샘플링 방법이 포함되어 있으며, 확장을 통해 데이터베이스에 다른 샘플링 방법을 설치할 수 있습니다.

    `BERNOULLI`와 `SYSTEM` 샘플링 방법은 각각 단일 `argument`를 받으며, 이는 샘플링할 테이블의 비율을 0에서 100 사이의 백분율로 나타낸 것입니다. 이 인수는 `real` 값을 가지는 어떤 표현식이든 될 수 있습니다. (다른 샘플링 방법은 더 많은 인수나 다른 인수를 받을 수 있습니다.) 이 두 방법은 각각 테이블 행의 대략 지정한 백분율이 들어 있는, 무작위로 선택된 테이블 샘플을 반환합니다. `BERNOULLI` 방법은 전체 테이블을 스캔하고 지정한 확률로 개별 행을 독립적으로 선택하거나 무시합니다. `SYSTEM` 방법은 각 블록이 지정한 확률로 선택되는 블록 수준 샘플링을 수행하며, 선택된 각 블록의 모든 행이 반환됩니다. 작은 샘플링 백분율을 지정하면 `SYSTEM` 방법이 `BERNOULLI` 방법보다 훨씬 빠르지만, 군집 효과 때문에 덜 무작위적인 테이블 샘플을 반환할 수 있습니다.

    선택적 `REPEATABLE` 절은 샘플링 방법 안에서 난수를 생성하는 데 사용할 `seed` 숫자나 표현식을 지정합니다. 시드 값은 null이 아닌 어떤 부동소수점 값이든 될 수 있습니다. 같은 시드와 `argument` 값을 지정한 두 쿼리는 그동안 테이블이 변경되지 않았으면 테이블의 같은 샘플을 선택합니다. 하지만 시드 값이 다르면 보통 다른 샘플이 생성됩니다. `REPEATABLE`이 주어지지 않으면 시스템이 생성한 시드를 기반으로 각 쿼리마다 새로운 무작위 샘플이 선택됩니다. 일부 추가 샘플링 방법은 `REPEATABLE`을 받아들이지 않으며 사용할 때마다 항상 새 샘플을 생성한다는 점에 유의하세요.

`select`
:   하위 `SELECT`가 `FROM` 절에 나타날 수 있습니다. 이는 이 단일 `SELECT` 명령이 지속되는 동안 그 출력이 임시 테이블로 만들어진 것처럼 작동합니다. 하위 `SELECT`는 괄호로 묶어야 하며, 테이블과 같은 방식으로 별칭을 제공할 수 있다는 점에 유의하세요. 여기에 [`VALUES`](sql-values.md) 명령을 사용할 수도 있습니다.

`with_query_name`
:   `WITH` 쿼리는 쿼리의 이름이 테이블 이름인 것처럼 이름을 써서 참조합니다. (실제로 `WITH` 쿼리는 주 쿼리에 대해 같은 이름의 실제 테이블을 가립니다. 필요하면 테이블 이름을 스키마로 한정하여 같은 이름의 실제 테이블을 참조할 수 있습니다.) 테이블과 같은 방식으로 별칭을 제공할 수 있습니다.

`function_name`
:   함수 호출이 `FROM` 절에 나타날 수 있습니다. (이는 결과 집합을 반환하는 함수에 특히 유용하지만 어떤 함수든 사용할 수 있습니다.) 이는 이 단일 `SELECT` 명령이 지속되는 동안 함수의 출력이 임시 테이블로 만들어진 것처럼 작동합니다. 함수의 결과 타입이 복합 타입이면(`OUT` 매개변수가 여러 개인 함수의 경우 포함) 각 속성은 암시적 테이블에서 별도의 열이 됩니다.

    함수 호출에 선택적 `WITH ORDINALITY` 절을 추가하면, `bigint` 타입의 추가 열이 함수의 결과 열 뒤에 붙습니다. 이 열은 함수 결과 집합의 행에 1부터 시작하여 번호를 매깁니다. 기본적으로 이 열의 이름은 `ordinality`입니다.

    테이블과 같은 방식으로 별칭을 제공할 수 있습니다. 별칭을 쓰면 열 별칭 목록도 써서, 순번 열이 있으면 이를 포함하여 함수의 복합 반환 타입의 하나 이상의 속성에 대한 대체 이름을 제공할 수 있습니다.

    여러 함수 호출을 `ROWS FROM( ... )`으로 둘러싸서 단일 `FROM` 절 항목으로 결합할 수 있습니다. 이런 항목의 출력은 각 함수의 첫 번째 행을 연결한 것, 그다음 각 함수의 두 번째 행을 연결한 것 등입니다. 일부 함수가 다른 함수보다 적은 행을 생성하면 누락된 데이터를 null 값으로 대체하므로, 반환되는 행의 총수는 항상 가장 많은 행을 생성한 함수와 같습니다.

    함수가 `record` 데이터 타입을 반환하도록 정의되어 있으면, 별칭이나 키워드 `AS`가 있어야 하고 그 뒤에 `( column_name data_type [, ... ])` 형식의 열 정의 목록이 와야 합니다. 열 정의 목록은 함수가 반환하는 열의 실제 개수 및 타입과 일치해야 합니다.

    `ROWS FROM( ... )` 구문을 사용할 때 함수 가운데 하나에 열 정의 목록이 필요하면, `ROWS FROM( ... )` 안의 함수 호출 뒤에 열 정의 목록을 두는 것이 좋습니다. 함수가 하나뿐이고 `WITH ORDINALITY` 절이 없는 경우에만 `ROWS FROM( ... )` 구성 뒤에 열 정의 목록을 둘 수 있습니다.

    열 정의 목록과 함께 `ORDINALITY`를 사용하려면 `ROWS FROM( ... )` 구문을 사용하고 열 정의 목록을 `ROWS FROM( ... )` 안에 두어야 합니다.

`join_type`
:   다음 가운데 하나입니다.

    -   `[ INNER ] JOIN`

    -   `LEFT [ OUTER ] JOIN`

    -   `RIGHT [ OUTER ] JOIN`

    -   `FULL [ OUTER ] JOIN`

    `INNER`와 `OUTER` 조인 유형의 경우 조인 조건을 지정해야 합니다. 즉, `ON join_condition`, `USING (join_column [, ...])`, `NATURAL` 가운데 정확히 하나를 지정해야 합니다. 의미는 아래를 참고하세요.

    `JOIN` 절은 두 `FROM` 항목을 결합합니다. 편의상 "테이블"이라고 부르지만 실제로는 어떤 유형의 `FROM` 항목이든 될 수 있습니다. 필요하면 괄호를 사용하여 중첩 순서를 결정하세요. 괄호가 없으면 `JOIN`은 왼쪽에서 오른쪽으로 중첩됩니다. 어떤 경우든 `JOIN`은 `FROM` 목록 항목을 구분하는 쉼표보다 더 강하게 결합합니다. 모든 `JOIN` 옵션은 일반 `FROM`과 `WHERE`로 할 수 없는 일을 하지는 않으므로 표기상의 편의일 뿐입니다.

    `LEFT OUTER JOIN`은 한정된 데카르트 곱의 모든 행(즉, 조인 조건을 통과한 모든 결합된 행)과, 조인 조건을 통과한 오른쪽 행이 없는 왼쪽 테이블의 각 행의 복사본 하나를 반환합니다. 이 왼쪽 행은 오른쪽 열에 null 값을 삽입하여 조인된 테이블의 전체 너비로 확장됩니다. 어떤 행에 일치하는 것이 있는지 결정할 때는 `JOIN` 절 자체의 조건만 고려한다는 점에 유의하세요. 바깥쪽 조건은 그 후에 적용됩니다.

    반대로 `RIGHT OUTER JOIN`은 조인된 모든 행과, 일치하지 않는 오른쪽 행마다 행 하나(왼쪽이 null로 확장됨)를 반환합니다. 왼쪽 테이블과 오른쪽 테이블을 바꾸면 `LEFT OUTER JOIN`으로 변환할 수 있으므로 이는 표기상의 편의일 뿐입니다.

    `FULL OUTER JOIN`은 조인된 모든 행과, 일치하지 않는 왼쪽 행마다 행 하나(오른쪽이 null로 확장됨), 그리고 일치하지 않는 오른쪽 행마다 행 하나(왼쪽이 null로 확장됨)를 반환합니다.

`ON join_condition`
:   `join_condition`은 조인에서 어떤 행이 일치하는 것으로 간주되는지 지정하는, `boolean` 타입의 값이 나오는 표현식입니다(`WHERE` 절과 비슷함).

`USING ( join_column [, ...] ) [ AS join_using_alias ]`
:   `USING ( a, b, ... )` 형식의 절은 `ON left_table.a = right_table.a AND left_table.b = right_table.b ...`의 축약입니다. 또한 `USING`은 동등한 열의 각 쌍에서 둘 다가 아니라 하나만 조인 출력에 포함됨을 의미합니다.

    `join_using_alias` 이름을 지정하면 조인 열에 대한 테이블 별칭을 제공합니다. `USING` 절에 나열된 조인 열만 이 이름으로 지정할 수 있습니다. 일반 `alias`와 달리 이는 조인된 테이블의 이름을 쿼리의 나머지 부분에서 가리지 않습니다. 또한 일반 `alias`와 달리 열 별칭 목록을 쓸 수 없습니다. 조인 열의 출력 이름은 `USING` 목록에 나타나는 것과 같습니다.

`NATURAL`
:   `NATURAL`은 두 테이블에서 이름이 일치하는 모든 열을 언급하는 `USING` 목록의 축약입니다. 공통 열 이름이 없으면 `NATURAL`은 `ON TRUE`와 동등합니다.

`CROSS JOIN`
:   `CROSS JOIN`은 `INNER JOIN ON (TRUE)`와 동등합니다. 즉, 한정 조건으로 제거되는 행이 없습니다. 단순한 데카르트 곱을 생성하며, 이는 `FROM`의 최상위 수준에 두 테이블을 나열하여 얻는 것과 같은 결과이지만 (있으면) 조인 조건으로 제한됩니다.

`LATERAL`
:   `LATERAL` 키워드는 하위 `SELECT FROM` 항목 앞에 올 수 있습니다. 이렇게 하면 하위 `SELECT`가 `FROM` 목록에서 자신보다 앞에 나타나는 `FROM` 항목의 열을 참조할 수 있습니다. (`LATERAL`이 없으면 각 하위 `SELECT`는 독립적으로 평가되므로 다른 `FROM` 항목을 상호 참조할 수 없습니다.)

    `LATERAL`은 함수 호출 `FROM` 항목 앞에도 올 수 있지만, 이 경우 함수 표현식은 어떤 경우든 앞의 `FROM` 항목을 참조할 수 있으므로 의미에 영향이 없는 단어입니다.

    `LATERAL` 항목은 `FROM` 목록의 최상위 수준이나 `JOIN` 트리 안에 나타날 수 있습니다. 후자의 경우 자신이 오른쪽에 있는 `JOIN`의 왼쪽에 있는 모든 항목도 참조할 수 있습니다.

    `FROM` 항목에 `LATERAL` 상호 참조가 있으면 평가는 다음과 같이 진행됩니다. 상호 참조되는 열을 제공하는 `FROM` 항목의 각 행, 또는 열을 제공하는 여러 `FROM` 항목의 행 집합마다, 그 행이나 행 집합의 열 값을 사용하여 `LATERAL` 항목을 평가합니다. 결과 행은 평소처럼 그 계산에 사용된 행과 조인됩니다. 이 과정을 열 원본 테이블의 각 행이나 행 집합에 대해 반복합니다.

    열의 원본 테이블은 `LATERAL` 항목에 `INNER`나 `LEFT`로 조인되어야 합니다. 그러지 않으면 `LATERAL` 항목의 각 행 집합을 계산할 잘 정의된 행 집합이 없게 됩니다. 따라서 `X RIGHT JOIN LATERAL Y` 같은 구성은 구문상 유효하지만, 실제로 `Y`가 `X`를 참조하는 것은 허용되지 않습니다.

### `WHERE` 절 {#SQL-WHERE}

선택적 `WHERE` 절의 일반적인 형식은 다음과 같습니다.

```text
WHERE condition
```

여기에서 `condition`은 `boolean` 타입의 결과로 평가되는 모든 표현식입니다. 이 조건을 만족하지 않는 모든 행은 출력에서 제거됩니다. 변수 참조를 실제 행 값으로 대체했을 때 조건이 참을 반환하면 행이 조건을 만족합니다.

### `GROUP BY` 절 {#SQL-GROUPBY}

선택적 `GROUP BY` 절의 일반적인 형식은 다음과 같습니다.

```text
GROUP BY [ ALL | DISTINCT ] grouping_element [, ...]
```

`GROUP BY`는 그룹화된 표현식에 대해 같은 값을 공유하는 모든 선택된 행을 단일 행으로 압축합니다. `grouping_element` 안에 사용하는 `expression`은 입력 열 이름, 출력 열(`SELECT` 목록 항목)의 이름이나 순번, 또는 입력 열 값으로 구성된 임의의 표현식일 수 있습니다. 하지만 집계 함수나 윈도 함수는 들어갈 수 없습니다. 모호한 경우 `GROUP BY` 이름은 출력 열 이름이 아니라 입력 열 이름으로 해석됩니다.

그룹화 요소로 `GROUPING SETS`, `ROLLUP`, `CUBE` 가운데 하나라도 있으면, `GROUP BY` 절 전체가 여러 개의 독립적인 `grouping sets`를 정의합니다. 이 효과는 개별 그룹화 집합을 `GROUP BY` 절로 가진 서브쿼리들 사이에 `UNION ALL`을 구성하는 것과 동등합니다. 선택적 `DISTINCT` 키워드는 처리하기 전에 중복된 그룹화 집합을 제거합니다. 암시된 `UNION ALL`을 `UNION DISTINCT`로 변환하지는 *않습니다*. 그룹화 집합의 처리에 관한 자세한 내용은 [7.2.4절](queries-table-expressions.md#QUERIES-GROUPING-SETS)를 참고하세요.

집계 함수를 사용하면 각 그룹을 이루는 모든 행에 걸쳐 계산되어 각 그룹마다 별도의 값을 생성합니다. (집계 함수는 있지만 `GROUP BY` 절이 없으면, 쿼리는 선택된 모든 행으로 이루어진 단일 그룹이 있는 것으로 취급됩니다.) 집계 함수 호출에 `FILTER` 절을 붙여 각 집계 함수에 전달되는 행 집합을 추가로 필터링할 수 있습니다. 자세한 정보는 [4.2.7절](sql-expressions.md#SYNTAX-AGGREGATES)을 참고하세요. `FILTER` 절이 있으면 이와 일치하는 행만 그 집계 함수의 입력에 포함됩니다.

`GROUP BY`나 집계 함수가 있으면, 집계 함수 안이거나 그룹화되지 않은 열이 그룹화된 열에 함수적으로 종속되는 경우를 제외하고, `SELECT` 목록 표현식이 그룹화되지 않은 열을 참조하는 것은 유효하지 않습니다. 그러지 않으면 그룹화되지 않은 열에 대해 반환할 수 있는 값이 둘 이상 있게 되기 때문입니다. 그룹화된 열(또는 그 부분 집합)이 그룹화되지 않은 열이 들어 있는 테이블의 기본 키이면 함수 종속성이 존재합니다.

모든 집계 함수는 `HAVING` 절이나 `SELECT` 목록의 "스칼라" 표현식을 평가하기 전에 평가된다는 점을 명심하세요. 이는 예를 들어 `CASE` 표현식을 사용하여 집계 함수의 평가를 건너뛸 수 없다는 의미입니다. [4.2.14절](sql-expressions.md#SYNTAX-EXPRESS-EVAL)를 참고하세요.

현재 `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE`는 `GROUP BY`와 함께 지정할 수 없습니다.

### `HAVING` 절 {#SQL-HAVING}

선택적 `HAVING` 절의 일반적인 형식은 다음과 같습니다.

```text
HAVING condition
```

여기에서 `condition`은 `WHERE` 절에 지정하는 것과 같습니다.

`HAVING`은 조건을 만족하지 않는 그룹 행을 제거합니다. `HAVING`은 `WHERE`와 다릅니다. `WHERE`는 `GROUP BY`를 적용하기 전에 개별 행을 필터링하는 반면, `HAVING`은 `GROUP BY`가 만든 그룹 행을 필터링합니다. `condition`에서 참조하는 각 열은, 참조가 집계 함수 안에 나타나거나 그룹화되지 않은 열이 그룹화 열에 함수적으로 종속되는 경우가 아니면, 그룹화 열을 모호하지 않게 참조해야 합니다.

`HAVING`이 있으면 `GROUP BY` 절이 없더라도 쿼리가 그룹화된 쿼리로 바뀝니다. 이는 쿼리에 집계 함수가 있지만 `GROUP BY` 절이 없을 때 일어나는 일과 같습니다. 선택된 모든 행이 단일 그룹을 이루는 것으로 간주되며, `SELECT` 목록과 `HAVING` 절은 집계 함수 안에서만 테이블 열을 참조할 수 있습니다. 이런 쿼리는 `HAVING` 조건이 참이면 단일 행을 내보내고, 참이 아니면 0개의 행을 내보냅니다.

현재 `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE`는 `HAVING`과 함께 지정할 수 없습니다.

### `WINDOW` 절 {#SQL-WINDOW}

선택적 `WINDOW` 절의 일반적인 형식은 다음과 같습니다.

```text
WINDOW window_name AS ( window_definition ) [, ...]
```

여기에서 `window_name`은 `OVER` 절이나 이후의 윈도 정의에서 참조할 수 있는 이름이고, `window_definition`은 다음과 같습니다.

```text
[ existing_window_name ]
[ PARTITION BY expression [, ...] ]
[ ORDER BY expression [ ASC | DESC | USING operator ] [ NULLS { FIRST | LAST } ] [, ...] ]
[ frame_clause ]
```

`existing_window_name`을 지정하면 `WINDOW` 목록에서 앞에 있는 항목을 참조해야 합니다. 새 윈도는 그 항목에서 분할 절을 복사하고, 정렬 절이 있으면 그것도 복사합니다. 이 경우 새 윈도는 자체 `PARTITION BY` 절을 지정할 수 없으며, 복사된 윈도에 `ORDER BY`가 없는 경우에만 `ORDER BY`를 지정할 수 있습니다. 새 윈도는 항상 자체 프레임 절을 사용합니다. 복사된 윈도는 프레임 절을 지정하지 않아야 합니다.

`PARTITION BY` 목록의 요소는 [`GROUP BY`](#SQL-GROUPBY) 절의 요소와 거의 같은 방식으로 해석됩니다. 단, 항상 단순한 표현식이며 출력 열의 이름이나 번호가 될 수 없습니다. 또 다른 차이점은 이 표현식에는 일반 `GROUP BY` 절에서는 허용되지 않는 집계 함수 호출이 들어갈 수 있다는 것입니다. 윈도 처리가 그룹화와 집계 후에 일어나므로 여기에서는 허용됩니다.

마찬가지로 `ORDER BY` 목록의 요소는 문 수준 [`ORDER BY`](#SQL-ORDERBY) 절의 요소와 거의 같은 방식으로 해석됩니다. 단, 표현식은 항상 단순한 표현식으로 받아들여지며 출력 열의 이름이나 번호가 될 수 없습니다.

선택적 `frame_clause`는 프레임에 의존하는 윈도 함수(모두 의존하지는 않음)에 대한 *윈도 프레임*을 정의합니다. 윈도 프레임은 쿼리의 각 행(*현재 행*이라고 함)에 대한 관련 행의 집합입니다. `frame_clause`는 다음 가운데 하나일 수 있습니다.

```text
{ RANGE | ROWS | GROUPS } frame_start [ frame_exclusion ]
{ RANGE | ROWS | GROUPS } BETWEEN frame_start AND frame_end [ frame_exclusion ]
```

여기에서 `frame_start`와 `frame_end`는 다음 가운데 하나일 수 있습니다.

```text
UNBOUNDED PRECEDING
offset PRECEDING
CURRENT ROW
offset FOLLOWING
UNBOUNDED FOLLOWING
```

그리고 `frame_exclusion`은 다음 가운데 하나일 수 있습니다.

```text
EXCLUDE CURRENT ROW
EXCLUDE GROUP
EXCLUDE TIES
EXCLUDE NO OTHERS
```

`frame_end`를 생략하면 기본값은 `CURRENT ROW`입니다. 제한 사항으로 `frame_start`는 `UNBOUNDED FOLLOWING`일 수 없고, `frame_end`는 `UNBOUNDED PRECEDING`일 수 없으며, `frame_end` 선택은 위의 `frame_start`와 `frame_end` 옵션 목록에서 `frame_start` 선택보다 앞에 나타날 수 없습니다. 예를 들어 `RANGE BETWEEN CURRENT ROW AND offset PRECEDING`은 허용되지 않습니다.

기본 프레임 옵션은 `RANGE UNBOUNDED PRECEDING`이며, 이는 `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`와 같습니다. 이는 파티션 시작부터 현재 행의 마지막 *피어*(윈도의 `ORDER BY` 절이 현재 행과 동등하다고 간주하는 행. `ORDER BY`가 없으면 모든 행이 피어)까지의 모든 행으로 프레임을 설정합니다. 일반적으로 `UNBOUNDED PRECEDING`은 프레임이 파티션의 첫 번째 행에서 시작함을 의미하고, 마찬가지로 `UNBOUNDED FOLLOWING`은 `RANGE`, `ROWS`, `GROUPS` 모드에 관계없이 프레임이 파티션의 마지막 행에서 끝남을 의미합니다. `ROWS` 모드에서 `CURRENT ROW`는 프레임이 현재 행에서 시작하거나 끝남을 의미하지만, `RANGE`나 `GROUPS` 모드에서는 프레임이 `ORDER BY` 순서에서 현재 행의 첫 번째 피어나 마지막 피어에서 시작하거나 끝남을 의미합니다. `offset PRECEDING`과 `offset FOLLOWING` 옵션은 프레임 모드에 따라 의미가 달라집니다. `ROWS` 모드에서 `offset`은 프레임이 현재 행보다 그만큼의 행 앞이나 뒤에서 시작하거나 끝남을 나타내는 정수입니다. `GROUPS` 모드에서 `offset`은 프레임이 현재 행의 피어 그룹보다 그만큼의 피어 그룹 앞이나 뒤에서 시작하거나 끝남을 나타내는 정수입니다. 여기에서 *피어 그룹*은 윈도의 `ORDER BY` 절에 따라 동등한 행의 그룹입니다. `RANGE` 모드에서 `offset` 옵션을 사용하려면 윈도 정의에 정확히 하나의 `ORDER BY` 열이 있어야 합니다. 그러면 프레임에는 정렬 열 값이 현재 행의 정렬 열 값보다 `offset`을 넘지 않게 작거나(`PRECEDING`의 경우) 큰(`FOLLOWING`의 경우) 행이 들어갑니다. 이러한 경우 `offset` 표현식의 데이터 타입은 정렬 열의 데이터 타입에 따라 달라집니다. 숫자 정렬 열의 경우 일반적으로 정렬 열과 같은 타입이지만, 날짜/시간 정렬 열의 경우 `interval`입니다. 이 모든 경우에 `offset`의 값은 null이 아니고 음수가 아니어야 합니다. 또한 `offset`은 단순한 상수일 필요는 없지만 변수, 집계 함수, 윈도 함수는 들어갈 수 없습니다.

`frame_exclusion` 옵션을 사용하면 프레임 시작 및 프레임 끝 옵션에 따라 포함될 행이라도 현재 행 주변의 행을 프레임에서 제외할 수 있습니다. `EXCLUDE CURRENT ROW`는 프레임에서 현재 행을 제외합니다. `EXCLUDE GROUP`은 프레임에서 현재 행과 그 정렬 피어를 제외합니다. `EXCLUDE TIES`는 프레임에서 현재 행의 모든 피어를 제외하지만 현재 행 자체는 제외하지 않습니다. `EXCLUDE NO OTHERS`는 현재 행이나 그 피어를 제외하지 않는 기본 동작을 명시적으로 지정할 뿐입니다.

`ORDER BY` 순서가 행의 순서를 고유하게 정하지 않으면 `ROWS` 모드는 예측할 수 없는 결과를 생성할 수 있으므로 주의하세요. `RANGE`와 `GROUPS` 모드는 `ORDER BY` 순서에서 피어인 행들이 똑같이 취급되도록 설계되었습니다. 주어진 피어 그룹의 모든 행은 프레임에 포함되거나 제외됩니다.

`WINDOW` 절의 목적은 쿼리의 [`SELECT` 목록](#SQL-SELECT-LIST)이나 [`ORDER BY`](#SQL-ORDERBY) 절에 나타나는 *윈도 함수*의 동작을 지정하는 것입니다. 이 함수들은 `OVER` 절에서 이름으로 `WINDOW` 절 항목을 참조할 수 있습니다. 하지만 `WINDOW` 절 항목이 어디에서든 반드시 참조되어야 하는 것은 아닙니다. 쿼리에서 사용하지 않으면 단순히 무시됩니다. 윈도 함수 호출은 `OVER` 절에 윈도 정의를 직접 지정할 수 있으므로, `WINDOW` 절 없이 윈도 함수를 사용할 수 있습니다. 하지만 둘 이상의 윈도 함수에 같은 윈도 정의가 필요할 때 `WINDOW` 절을 사용하면 입력을 줄일 수 있습니다.

현재 `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE`는 `WINDOW`와 함께 지정할 수 없습니다.

윈도 함수는 [3.5절](tutorial-window.md), [4.2.8절](sql-expressions.md#SYNTAX-WINDOW-FUNCTIONS), [7.2.5절](queries-table-expressions.md#QUERIES-WINDOW)에 자세히 설명되어 있습니다.

### `SELECT` 목록 {#SQL-SELECT-LIST}

`SELECT` 목록(키워드 `SELECT`와 `FROM` 사이)은 `SELECT` 문의 출력 행을 구성하는 표현식을 지정합니다. 표현식은 `FROM` 절에서 계산된 열을 참조할 수 있습니다(보통 그렇게 합니다).

테이블과 마찬가지로 `SELECT`의 모든 출력 열에는 이름이 있습니다. 단순한 `SELECT`에서 이 이름은 표시할 때 열의 레이블로만 사용되지만, `SELECT`가 더 큰 쿼리의 서브쿼리이면 더 큰 쿼리는 이 이름을 서브쿼리가 생성한 가상 테이블의 열 이름으로 봅니다. 출력 열에 사용할 이름을 지정하려면 열의 표현식 뒤에 `AS output_name`을 쓰세요. (`AS`를 생략할 수 있지만, 원하는 출력 이름이 PostgreSQL 키워드([부록 C](https://www.postgresql.org/docs/19/sql-keywords-appendix.html) 참고)와 일치하지 않는 경우에만 가능합니다. 향후 키워드가 추가될 가능성에 대비하기 위해, 항상 `AS`를 쓰거나 출력 이름을 큰따옴표로 묶는 것이 좋습니다.) 열 이름을 지정하지 않으면 PostgreSQL이 이름을 자동으로 선택합니다. 열의 표현식이 단순한 열 참조이면 선택되는 이름은 그 열의 이름과 같습니다. 더 복잡한 경우에는 함수 이름이나 타입 이름이 사용될 수 있으며, 시스템이 `?column?` 같은 생성된 이름으로 대체할 수도 있습니다.

출력 열의 이름을 사용하여 `ORDER BY`와 `GROUP BY` 절에서 열의 값을 참조할 수 있지만, `WHERE`나 `HAVING` 절에서는 사용할 수 없습니다. 그곳에서는 대신 표현식을 써야 합니다.

출력 목록에 표현식 대신 `*`를 선택한 행의 모든 열에 대한 축약으로 쓸 수 있습니다. 또한 `table_name.*`를 그 테이블에서만 온 열에 대한 축약으로 쓸 수 있습니다. 이러한 경우 `AS`로 새 이름을 지정할 수 없습니다. 출력 열 이름은 테이블 열의 이름과 같아집니다.

SQL 표준에 따르면 출력 목록의 표현식은 `DISTINCT`, `ORDER BY`, `LIMIT`를 적용하기 전에 계산해야 합니다. `DISTINCT`를 사용할 때는 그러지 않으면 어떤 값의 중복을 제거하는지 명확하지 않으므로 이는 분명히 필요합니다. 하지만 많은 경우, 특히 출력 목록에 변동성 함수나 비용이 많이 드는 함수가 들어 있으면 출력 표현식을 `ORDER BY`와 `LIMIT` 후에 계산하는 것이 편리합니다. 그렇게 동작하면 함수 평가 순서가 더 직관적이고, 출력에 절대 나타나지 않는 행에 해당하는 평가가 없습니다. PostgreSQL은 출력 표현식이 `DISTINCT`, `ORDER BY`, `GROUP BY`에서 참조되지 않는 한, 사실상 정렬과 제한 후에 출력 표현식을 평가합니다. (반례로, `SELECT f(x) FROM tab ORDER BY 1`은 정렬하기 전에 `f(x)`를 평가해야 하는 것이 분명합니다.) 집합 반환 함수가 들어 있는 출력 표현식은 사실상 정렬 후 제한 전에 평가되므로, `LIMIT`가 집합 반환 함수의 출력을 잘라 내는 역할을 합니다.

!!! note "Note"

    9.6 이전의 PostgreSQL 버전은 출력 표현식을 평가하는 시점과 정렬 및 제한 시점의 관계에 대해 아무것도 보장하지 않았습니다. 이는 선택된 쿼리 플랜의 형식에 따라 달라졌습니다.

### `DISTINCT` 절 {#SQL-DISTINCT}

`SELECT DISTINCT`를 지정하면 결과 집합에서 모든 중복된 행이 제거됩니다(각 중복 그룹에서 행 하나가 유지됨). `SELECT ALL`은 그 반대를 지정합니다. 모든 행이 유지되며 이것이 기본값입니다.

`SELECT DISTINCT ON ( expression [, ...] )`은 주어진 표현식들이 같은 값으로 평가되는 각 행 집합의 첫 번째 행만 유지합니다. `DISTINCT ON` 표현식은 `ORDER BY`와 같은 규칙을 사용하여 해석됩니다(위 참고). `ORDER BY`를 사용하여 원하는 행이 먼저 나타나도록 하지 않으면 각 집합의 "첫 번째 행"은 예측할 수 없다는 점에 유의하세요. 예를 들어 다음은

```sql
SELECT DISTINCT ON (location) location, time, report
    FROM weather_reports
    ORDER BY location, time DESC;
```

각 위치에 대한 가장 최근 날씨 보고서를 가져옵니다. 하지만 `ORDER BY`를 사용하여 각 위치에 대해 시간 값을 내림차순으로 강제하지 않았다면, 각 위치에 대해 예측할 수 없는 시간의 보고서를 얻었을 것입니다.

`DISTINCT ON` 표현식은 가장 왼쪽 `ORDER BY` 표현식과 일치해야 합니다. `ORDER BY` 절에는 보통 각 `DISTINCT ON` 그룹 안에서 원하는 행의 우선순위를 결정하는 추가 표현식이 들어 있습니다.

현재 `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE`는 `DISTINCT`와 함께 지정할 수 없습니다.

### `UNION` 절 {#SQL-UNION}

`UNION` 절의 일반적인 형식은 다음과 같습니다.

```text
select_statement UNION [ ALL | DISTINCT ] select_statement
```

`select_statement`는 `ORDER BY`, `LIMIT`, `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE` 절이 없는 모든 `SELECT` 문입니다. (하위 표현식을 괄호로 묶으면 `ORDER BY`와 `LIMIT`를 붙일 수 있습니다. 괄호가 없으면 이 절들은 오른쪽 입력 표현식이 아니라 `UNION`의 결과에 적용되는 것으로 받아들여집니다.)

`UNION` 연산자는 관련된 `SELECT` 문이 반환하는 행의 합집합을 계산합니다. 행이 결과 집합 가운데 적어도 하나에 나타나면 두 결과 집합의 합집합에 속합니다. `UNION`의 직접 피연산자를 나타내는 두 `SELECT` 문은 같은 수의 열을 생성해야 하며, 대응하는 열은 호환되는 데이터 타입이어야 합니다.

`ALL` 옵션을 지정하지 않으면 `UNION`의 결과에는 중복된 행이 들어 있지 않습니다. `ALL`은 중복 제거를 막습니다. (따라서 `UNION ALL`은 보통 `UNION`보다 훨씬 빠릅니다. 가능하면 `ALL`을 사용하세요.) `DISTINCT`를 써서 중복된 행을 제거하는 기본 동작을 명시적으로 지정할 수 있습니다.

같은 `SELECT` 문에 있는 여러 `UNION` 연산자는 괄호로 달리 나타내지 않는 한 왼쪽에서 오른쪽으로 평가됩니다.

현재 `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE`는 `UNION` 결과나 `UNION`의 어떤 입력에도 지정할 수 없습니다.

### `INTERSECT` 절 {#SQL-INTERSECT}

`INTERSECT` 절의 일반적인 형식은 다음과 같습니다.

```text
select_statement INTERSECT [ ALL | DISTINCT ] select_statement
```

`select_statement`는 `ORDER BY`, `LIMIT`, `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE` 절이 없는 모든 `SELECT` 문입니다.

`INTERSECT` 연산자는 관련된 `SELECT` 문이 반환하는 행의 교집합을 계산합니다. 행이 두 결과 집합 모두에 나타나면 두 결과 집합의 교집합에 속합니다.

`ALL` 옵션을 지정하지 않으면 `INTERSECT`의 결과에는 중복된 행이 들어 있지 않습니다. `ALL`을 사용하면 왼쪽 테이블에 중복이 `m`개, 오른쪽 테이블에 중복이 `n`개 있는 행은 결과 집합에 min(`m`,`n`)번 나타납니다. `DISTINCT`를 써서 중복된 행을 제거하는 기본 동작을 명시적으로 지정할 수 있습니다.

같은 `SELECT` 문에 있는 여러 `INTERSECT` 연산자는 괄호로 달리 지시하지 않는 한 왼쪽에서 오른쪽으로 평가됩니다. `INTERSECT`는 `UNION`보다 더 강하게 결합합니다. 즉, `A UNION B INTERSECT C`는 `A UNION (B INTERSECT C)`로 읽힙니다.

현재 `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE`는 `INTERSECT` 결과나 `INTERSECT`의 어떤 입력에도 지정할 수 없습니다.

### `EXCEPT` 절 {#SQL-EXCEPT}

`EXCEPT` 절의 일반적인 형식은 다음과 같습니다.

```text
select_statement EXCEPT [ ALL | DISTINCT ] select_statement
```

`select_statement`는 `ORDER BY`, `LIMIT`, `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE` 절이 없는 모든 `SELECT` 문입니다.

`EXCEPT` 연산자는 왼쪽 `SELECT` 문의 결과에는 있지만 오른쪽의 결과에는 없는 행의 집합을 계산합니다.

`ALL` 옵션을 지정하지 않으면 `EXCEPT`의 결과에는 중복된 행이 들어 있지 않습니다. `ALL`을 사용하면 왼쪽 테이블에 중복이 `m`개, 오른쪽 테이블에 중복이 `n`개 있는 행은 결과 집합에 max(`m`-`n`,0)번 나타납니다. `DISTINCT`를 써서 중복된 행을 제거하는 기본 동작을 명시적으로 지정할 수 있습니다.

같은 `SELECT` 문에 있는 여러 `EXCEPT` 연산자는 괄호로 달리 지시하지 않는 한 왼쪽에서 오른쪽으로 평가됩니다. `EXCEPT`는 `UNION`과 같은 수준으로 결합합니다.

현재 `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE`는 `EXCEPT` 결과나 `EXCEPT`의 어떤 입력에도 지정할 수 없습니다.

### `ORDER BY` 절 {#SQL-ORDERBY}

선택적 `ORDER BY` 절의 일반적인 형식은 다음과 같습니다.

```text
ORDER BY expression [ ASC | DESC | USING operator ] [ NULLS { FIRST | LAST } ] [, ...]
```

`ORDER BY` 절은 지정한 표현식에 따라 결과 행을 정렬하게 합니다. 가장 왼쪽 표현식에 따라 두 행이 같으면 다음 표현식에 따라 비교하며, 이런 식으로 계속합니다. 지정한 모든 표현식에 따라 같으면 구현에 의존하는 순서로 반환됩니다.

각 `expression`은 출력 열(`SELECT` 목록 항목)의 이름이나 순번이거나, 입력 열 값으로 구성된 임의의 표현식일 수 있습니다.

순번은 출력 열의 (왼쪽에서 오른쪽으로의) 순서 위치를 가리킵니다. 이 기능을 사용하면 고유한 이름이 없는 열을 기준으로 정렬을 정의할 수 있습니다. `AS` 절을 사용하여 출력 열에 항상 이름을 할당할 수 있으므로 이 기능이 절대적으로 필요한 경우는 없습니다.

`ORDER BY` 절에는 `SELECT` 출력 목록에 나타나지 않는 열을 포함하여 임의의 표현식을 사용할 수도 있습니다. 따라서 다음 문은 유효합니다.

```sql
SELECT name FROM distributors ORDER BY code;
```

이 기능의 한계는 `UNION`, `INTERSECT`, `EXCEPT` 절의 결과에 적용되는 `ORDER BY` 절에는 표현식이 아니라 출력 열 이름이나 번호만 지정할 수 있다는 것입니다.

`ORDER BY` 표현식이 출력 열 이름과 입력 열 이름 모두와 일치하는 단순한 이름이면 `ORDER BY`는 이를 출력 열 이름으로 해석합니다. 이는 같은 상황에서 `GROUP BY`가 하는 선택과 반대입니다. 이 비일관성은 SQL 표준과 호환되도록 하기 위한 것입니다.

선택적으로 `ORDER BY` 절의 모든 표현식 뒤에 키워드 `ASC`(오름차순)나 `DESC`(내림차순)를 추가할 수 있습니다. 지정하지 않으면 기본적으로 `ASC`로 가정합니다. 또는 `USING` 절에 특정 정렬 연산자 이름을 지정할 수 있습니다. 정렬 연산자는 어떤 B-tree 연산자 패밀리의 보다 작음 또는 보다 큼 구성원이어야 합니다. `ASC`는 보통 `USING <`와 동등하고 `DESC`는 보통 `USING >`와 동등합니다. (하지만 사용자 정의 데이터 타입을 만든 사람은 기본 정렬 순서가 정확히 무엇인지 정의할 수 있으며, 이는 다른 이름의 연산자에 해당할 수 있습니다.)

`NULLS LAST`를 지정하면 null 값은 null이 아닌 모든 값 뒤에 정렬되고, `NULLS FIRST`를 지정하면 null 값은 null이 아닌 모든 값 앞에 정렬됩니다. 둘 다 지정하지 않으면 기본 동작은 `ASC`가 지정되거나 암시될 때 `NULLS LAST`이고, `DESC`가 지정될 때 `NULLS FIRST`입니다(따라서 기본값은 null이 null이 아닌 값보다 큰 것처럼 작동하는 것입니다). `USING`을 지정하면 기본 null 순서는 연산자가 보다 작음 연산자인지 보다 큼 연산자인지에 따라 달라집니다.

정렬 옵션은 바로 앞의 표현식에만 적용된다는 점에 유의하세요. 예를 들어 `ORDER BY x, y DESC`는 `ORDER BY x DESC, y DESC`와 의미가 같지 않습니다.

문자열 데이터는 정렬되는 열에 적용되는 콜레이션에 따라 정렬됩니다. 필요하면 `expression`에 `COLLATE` 절을 포함하여 이를 재정의할 수 있습니다. 예를 들면 `ORDER BY mycolumn COLLATE "en_US"`입니다. 자세한 정보는 [4.2.10절](sql-expressions.md#SQL-SYNTAX-COLLATE-EXPRS)과 [23.2절](collation.md)을 참고하세요.

### `LIMIT` 절 {#SQL-LIMIT}

`LIMIT` 절은 두 개의 독립적인 하위 절로 구성됩니다.

```text
LIMIT { count | ALL }
OFFSET start
```

매개변수 `count`는 반환할 최대 행 수를 지정하고, `start`는 행을 반환하기 시작하기 전에 건너뛸 행 수를 지정합니다. 둘 다 지정하면 반환할 `count`개의 행을 세기 시작하기 전에 `start`개의 행을 건너뜁니다.

`count` 표현식이 NULL로 평가되면 `LIMIT ALL`, 즉 제한 없음으로 취급합니다. `start`가 NULL로 평가되면 `OFFSET 0`과 똑같이 취급합니다.

SQL:2008은 같은 결과를 얻기 위한 다른 구문을 도입했으며 PostgreSQL도 이를 지원합니다. 다음과 같습니다.

```text
OFFSET start { ROW | ROWS }
FETCH { FIRST | NEXT } [ count ] { ROW | ROWS } { ONLY | WITH TIES }
```

이 구문에서 표준에 따르면 `start`나 `count` 값은 리터럴 상수, 매개변수, 변수 이름이어야 합니다. PostgreSQL 확장으로 다른 표현식도 허용되지만, 일반적으로 모호함을 피하기 위해 괄호로 묶어야 합니다. `FETCH` 절에서 `count`를 생략하면 기본값은 1입니다. `WITH TIES` 옵션은 `ORDER BY` 절에 따라 결과 집합에서 마지막 자리와 순위가 같은 추가 행을 모두 반환하는 데 사용합니다. 이 경우 `ORDER BY`는 필수이며 `SKIP LOCKED`는 허용되지 않습니다. `ROW`와 `ROWS`, 그리고 `FIRST`와 `NEXT`는 이 절들의 효과에 영향을 주지 않는 단어입니다. 표준에 따르면 `OFFSET` 절과 `FETCH` 절이 모두 있을 때 `OFFSET` 절이 먼저 와야 하지만, PostgreSQL은 더 느슨하여 어느 순서든 허용합니다.

`LIMIT`를 사용할 때는 결과 행을 고유한 순서로 제약하는 `ORDER BY` 절을 사용하는 것이 좋습니다. 그러지 않으면 쿼리 행의 예측할 수 없는 부분 집합을 얻게 됩니다. 10번째부터 20번째까지의 행을 요청할 수 있지만, 어떤 순서에서의 10번째부터 20번째일까요? `ORDER BY`를 지정하지 않으면 어떤 순서인지 알 수 없습니다.

쿼리 플래너는 쿼리 플랜을 생성할 때 `LIMIT`를 고려하므로, `LIMIT`와 `OFFSET`에 무엇을 사용하는지에 따라 서로 다른 플랜(서로 다른 행 순서를 산출하는)을 얻을 가능성이 매우 높습니다. 따라서 서로 다른 `LIMIT`/`OFFSET` 값을 사용하여 쿼리 결과의 서로 다른 부분 집합을 선택하면, `ORDER BY`로 예측할 수 있는 결과 순서를 강제하지 않는 한 *일관되지 않은 결과가 나옵니다*. 이는 버그가 아닙니다. `ORDER BY`를 사용하여 순서를 제약하지 않는 한 SQL이 쿼리 결과를 특정 순서로 전달한다고 약속하지 않는다는 사실에서 비롯된 본질적인 결과입니다.

결정적인 부분 집합의 선택을 강제하는 `ORDER BY`가 없으면, 같은 `LIMIT` 쿼리를 반복하여 실행해도 테이블 행의 서로 다른 부분 집합이 반환될 수 있습니다. 역시 이는 버그가 아닙니다. 이런 경우에는 결과의 결정성이 보장되지 않을 뿐입니다.

### 잠금 절 {#SQL-FOR-UPDATE-SHARE}

`FOR UPDATE`, `FOR NO KEY UPDATE`, `FOR SHARE`, `FOR KEY SHARE`는 *잠금 절*이며, `SELECT`가 테이블에서 행을 얻을 때 행을 잠그는 방식에 영향을 줍니다.

잠금 절의 일반적인 형식은 다음과 같습니다.

```text
FOR lock_strength [ OF from_reference [, ...] ] [ NOWAIT | SKIP LOCKED ]
```

여기에서 `lock_strength`는 다음 가운데 하나일 수 있습니다.

```text
UPDATE
NO KEY UPDATE
SHARE
KEY SHARE
```

`from_reference`는 `FROM` 절에서 참조된 테이블 `alias`나 가려지지 않은 `table_name`이어야 합니다. 각 행 수준 잠금 모드에 관한 자세한 정보는 [13.3.2절](explicit-locking.md#LOCKING-ROWS)를 참고하세요.

다른 트랜잭션이 커밋하기를 기다리지 않도록 하려면 `NOWAIT`나 `SKIP LOCKED` 옵션을 사용하세요. `NOWAIT`를 사용하면 선택한 행을 즉시 잠글 수 없을 때 기다리지 않고 오류를 보고합니다. `SKIP LOCKED`를 사용하면 즉시 잠글 수 없는 선택된 행을 건너뜁니다. 잠긴 행을 건너뛰면 일관되지 않은 데이터의 뷰를 제공하므로 일반적인 용도의 작업에는 적합하지 않지만, 여러 소비자가 큐와 비슷한 테이블에 접근할 때 잠금 경합을 피하는 데 사용할 수 있습니다. `NOWAIT`와 `SKIP LOCKED`는 행 수준 잠금에만 적용된다는 점에 유의하세요. 필요한 `ROW SHARE` 테이블 수준 잠금은 여전히 일반적인 방식으로 획득합니다([13장](mvcc.md) 참고). 기다리지 않고 테이블 수준 잠금을 획득해야 하면 먼저 `NOWAIT` 옵션과 함께 [`LOCK`](sql-lock.md)을 사용할 수 있습니다.

잠금 절에 특정 테이블의 이름을 지정하면 그 테이블에서 온 행만 잠기며, `SELECT`에 사용된 다른 테이블은 평소처럼 읽기만 합니다. 테이블 목록이 없는 잠금 절은 문에 사용된 모든 테이블에 영향을 줍니다. 잠금 절을 뷰나 서브쿼리에 적용하면 뷰나 서브쿼리에 사용된 모든 테이블에 영향을 줍니다. 하지만 이 절들은 주 쿼리가 참조하는 `WITH` 쿼리에는 적용되지 않습니다. `WITH` 쿼리 안에서 행 잠금이 일어나게 하려면 `WITH` 쿼리 안에 잠금 절을 지정하세요.

테이블마다 서로 다른 잠금 동작을 지정해야 하면 여러 잠금 절을 쓸 수 있습니다. 같은 테이블이 둘 이상의 잠금 절에 언급되거나 암시적으로 영향을 받으면, 가장 강한 잠금 절로만 지정된 것처럼 처리됩니다. 마찬가지로 테이블에 영향을 주는 절 가운데 하나라도 `NOWAIT`가 지정되어 있으면 테이블은 `NOWAIT`로 처리됩니다. 그러지 않고 영향을 주는 절 가운데 하나라도 `SKIP LOCKED`가 지정되어 있으면 `SKIP LOCKED`로 처리됩니다.

잠금 절은 반환된 행을 개별 테이블 행과 명확하게 식별할 수 없는 맥락에서는 사용할 수 없습니다. 예를 들어 집계와 함께 사용할 수 없습니다.

잠금 절이 `SELECT` 쿼리의 최상위 수준에 나타나면 잠기는 행은 쿼리가 반환하는 행과 정확히 같습니다. 조인 쿼리의 경우 잠기는 행은 반환된 조인 행에 기여하는 행입니다. 또한 쿼리 스냅숏 시점에 쿼리 조건을 만족한 행은 잠기지만, 스냅숏 이후 갱신되어 더 이상 쿼리 조건을 만족하지 않으면 반환되지 않습니다. `LIMIT`를 사용하면 제한을 만족할 만큼 충분한 행이 반환된 후 잠금이 중단됩니다(하지만 `OFFSET`으로 건너뛴 행은 잠긴다는 점에 유의하세요). 마찬가지로 커서의 쿼리에 잠금 절을 사용하면 커서가 실제로 가져오거나 지나간 행만 잠깁니다.

잠금 절이 하위 `SELECT`에 나타나면 잠기는 행은 서브쿼리가 바깥쪽 쿼리에 반환하는 행입니다. 바깥쪽 쿼리의 조건이 서브쿼리의 실행을 최적화하는 데 사용될 수 있으므로, 서브쿼리만 살펴보았을 때 예상되는 것보다 적은 행이 관련될 수 있습니다. 예를 들어 다음은

```sql
SELECT * FROM (SELECT * FROM mytable FOR UPDATE) ss WHERE col1 = 5;
```

그 조건이 서브쿼리 텍스트 안에 있지 않더라도 `col1 = 5`인 행만 잠급니다.

이전 릴리스는 이후의 세이브포인트에서 업그레이드된 잠금을 보존하지 못했습니다. 예를 들어 다음 코드는

```sql
BEGIN;
SELECT * FROM mytable WHERE key = 1 FOR UPDATE;
SAVEPOINT s;
UPDATE mytable SET ... WHERE key = 1;
ROLLBACK TO s;
```

`ROLLBACK TO` 이후 `FOR UPDATE` 잠금을 보존하지 못했습니다. 이는 릴리스 9.3에서 수정되었습니다.

!!! caution "Caution"

    `READ COMMITTED` 트랜잭션 격리 수준에서 실행되고 `ORDER BY`와 잠금 절을 사용하는 `SELECT` 명령은 순서에 맞지 않게 행을 반환할 수 있습니다. `ORDER BY`가 먼저 적용되기 때문입니다. 명령은 결과를 정렬하지만, 그런 다음 하나 이상의 행에 대한 잠금을 얻으려고 하면서 차단될 수 있습니다. `SELECT`의 차단이 해제되면 정렬 열 값 가운데 일부가 수정되었을 수 있으며, 그 결과 그 행들이 순서에 맞지 않는 것처럼 보일 수 있습니다(원래 열 값을 기준으로 하면 순서에 맞더라도). 필요하면 `FOR UPDATE/SHARE` 절을 서브쿼리에 두어 이를 우회할 수 있습니다. 예를 들면 다음과 같습니다.

    ```sql
    SELECT * FROM (SELECT * FROM mytable FOR UPDATE) ss ORDER BY column1;
    ```

    이렇게 하면 `mytable`의 모든 행이 잠기는 반면, 최상위 수준의 `FOR UPDATE`는 실제로 반환된 행만 잠근다는 점에 유의하세요. 이는 특히 `ORDER BY`가 `LIMIT`나 다른 제한과 결합된 경우 상당한 성능 차이를 만들 수 있습니다. 따라서 이 기법은 정렬 열의 동시 갱신이 예상되고 엄격하게 정렬된 결과가 필요한 경우에만 권장됩니다.

    `REPEATABLE READ`나 `SERIALIZABLE` 트랜잭션 격리 수준에서는 이것이 직렬화 실패(`SQLSTATE`가 `'40001'`)를 일으키므로, 이 격리 수준에서는 순서에 맞지 않는 행을 받을 가능성이 없습니다.

### `TABLE` 명령 {#SQL-TABLE}

다음 명령은

```sql
TABLE name
```

다음과 동등합니다.

```sql
SELECT * FROM name
```

최상위 명령으로 사용하거나 복잡한 쿼리의 일부에서 공간을 절약하는 구문 변형으로 사용할 수 있습니다. `TABLE`과 함께 `WITH`, `UNION`, `INTERSECT`, `EXCEPT`, `ORDER BY`, `LIMIT`, `OFFSET`, `FETCH`, `FOR` 잠금 절만 사용할 수 있습니다. `WHERE` 절과 모든 형식의 집계는 사용할 수 없습니다.

## 예제

테이블 `films`를 테이블 `distributors`와 조인하려면 다음과 같이 합니다.

```text
SELECT f.title, f.did, d.name, f.date_prod, f.kind
    FROM distributors d JOIN films f USING (did);

       title       | did |     name     | date_prod  |   kind
-------------------+-----+--------------+------------+----------
 The Third Man     | 101 | British Lion | 1949-12-23 | Drama
 The African Queen | 101 | British Lion | 1951-08-11 | Romantic
 ...
```

모든 영화의 `len` 열을 합산하고 결과를 `kind`로 그룹화하려면 다음과 같이 합니다.

```text
SELECT kind, sum(len) AS total FROM films GROUP BY kind;

   kind   | total
----------+-------
 Action   | 07:34
 Comedy   | 02:58
 Drama    | 14:28
 Musical  | 06:42
 Romantic | 04:38
```

모든 영화의 `len` 열을 합산하고, 결과를 `kind`로 그룹화하고, 5시간보다 짧은 그룹 합계를 표시하려면 다음과 같이 합니다.

```text
SELECT kind, sum(len) AS total
    FROM films
    GROUP BY kind
    HAVING sum(len) < interval '5 hours';

   kind   | total
----------+-------
 Comedy   | 02:58
 Romantic | 04:38
```

다음 두 예제는 두 번째 열(`name`)의 내용에 따라 개별 결과를 정렬하는 동일한 방법입니다.

```text
SELECT * FROM distributors ORDER BY name;
SELECT * FROM distributors ORDER BY 2;

 did |       name
-----+------------------
 109 | 20th Century Fox
 110 | Bavaria Atelier
 101 | British Lion
 107 | Columbia
 102 | Jean Luc Godard
 113 | Luso films
 104 | Mosfilm
 103 | Paramount
 106 | Toho
 105 | United Artists
 111 | Walt Disney
 112 | Warner Bros.
 108 | Westward
```

다음 예제는 테이블 `distributors`와 `actors`의 합집합을 얻는 방법을 보여 주며, 각 테이블에서 문자 W로 시작하는 결과로 제한합니다. 서로 다른 행만 원하므로 키워드 `ALL`은 생략했습니다.

```text
distributors:               actors:
 did |     name              id |     name
-----+--------------        ----+----------------
 108 | Westward               1 | Woody Allen
 111 | Walt Disney            2 | Warren Beatty
 112 | Warner Bros.           3 | Walter Matthau
 ...                         ...

SELECT distributors.name
    FROM distributors
    WHERE distributors.name LIKE 'W%'
UNION
SELECT actors.name
    FROM actors
    WHERE actors.name LIKE 'W%';

      name
----------------
 Walt Disney
 Walter Matthau
 Warner Bros.
 Warren Beatty
 Westward
 Woody Allen
```

이 예제는 열 정의 목록이 있을 때와 없을 때 `FROM` 절에서 함수를 사용하는 방법을 보여 줍니다.

```text
CREATE FUNCTION distributors(int) RETURNS SETOF distributors AS $$
    SELECT * FROM distributors WHERE did = $1;
$$ LANGUAGE SQL;

SELECT * FROM distributors(111);
 did |    name
-----+-------------
 111 | Walt Disney

CREATE FUNCTION distributors_2(int) RETURNS SETOF record AS $$
    SELECT * FROM distributors WHERE did = $1;
$$ LANGUAGE SQL;

SELECT * FROM distributors_2(111) AS (f1 int, f2 text);
 f1  |     f2
-----+-------------
 111 | Walt Disney
```

다음은 순번 열을 추가한 함수의 예입니다.

```text
SELECT * FROM unnest(ARRAY['a','b','c','d','e','f']) WITH ORDINALITY;
 unnest | ordinality
--------+----------
 a      |        1
 b      |        2
 c      |        3
 d      |        4
 e      |        5
 f      |        6
(6 rows)
```

이 예제는 간단한 `WITH` 절을 사용하는 방법을 보여 줍니다.

```text
WITH t AS (
    SELECT random() AS x FROM generate_series(1, 3)
  )
SELECT * FROM t
UNION ALL
SELECT * FROM t;
         x
--------------------
  0.534150459803641
  0.520092216785997
 0.0735620250925422
  0.534150459803641
  0.520092216785997
 0.0735620250925422
```

`WITH` 쿼리가 한 번만 평가되어 같은 무작위 값 세 개의 집합을 두 개 얻었다는 점에 주목하세요.

이 예제는 `WITH RECURSIVE`를 사용하여, 직접 부하만 보여 주는 테이블에서 직원 Mary의 모든 (직접 또는 간접) 부하와 간접 수준을 찾습니다.

```sql
WITH RECURSIVE employee_recursive(distance, employee_name, manager_name) AS (
    SELECT 1, employee_name, manager_name
    FROM employee
    WHERE manager_name = 'Mary'
  UNION ALL
    SELECT er.distance + 1, e.employee_name, e.manager_name
    FROM employee_recursive er, employee e
    WHERE er.employee_name = e.manager_name
  )
SELECT distance, employee_name FROM employee_recursive;
```

재귀 쿼리의 전형적인 형식에 주목하세요. 초기 조건, 그 뒤에 `UNION`, 그 뒤에 쿼리의 재귀 부분이 옵니다. 쿼리의 재귀 부분이 결국 튜플을 반환하지 않도록 하세요. 그러지 않으면 쿼리가 무한히 반복됩니다. (더 많은 예는 [7.8절](queries-with.md)을 참고하세요.)

이 예제는 `LATERAL`을 사용하여 `manufacturers` 테이블의 각 행에 집합 반환 함수 `get_product_names()`를 적용합니다.

```sql
SELECT m.name AS mname, pname
FROM manufacturers m, LATERAL get_product_names(m.id) pname;
```

이는 내부 조인이므로 현재 제품이 없는 제조업체는 결과에 나타나지 않습니다. 그런 제조업체의 이름을 결과에 포함하려면 다음과 같이 할 수 있습니다.

```sql
SELECT m.name AS mname, pname
FROM manufacturers m LEFT JOIN LATERAL get_product_names(m.id) pname ON true;
```

## 호환성

물론 `SELECT` 문은 SQL 표준과 호환됩니다. 하지만 몇 가지 확장과 누락된 기능이 있습니다.

### 생략된 `FROM` 절

PostgreSQL에서는 `FROM` 절을 생략할 수 있습니다. 이는 단순한 표현식의 결과를 계산하는 데 바로 사용할 수 있습니다.

```text
SELECT 2+2;

 ?column?
----------
        4
```

일부 다른 SQL 데이터베이스에서는 `SELECT`를 수행할 행이 하나인 더미 테이블을 도입하지 않으면 이렇게 할 수 없습니다.

### 빈 `SELECT` 목록

`SELECT` 뒤의 출력 표현식 목록은 비어 있을 수 있으며, 이 경우 열이 0개인 결과 테이블이 생성됩니다. SQL 표준에 따르면 이는 유효한 구문이 아닙니다. PostgreSQL은 열이 0개인 테이블을 허용하는 것과 일관되도록 이를 허용합니다. 하지만 `DISTINCT`를 사용하면 빈 목록이 허용되지 않습니다.

### `AS` 키워드 생략

SQL 표준에서 선택적 키워드 `AS`는 새 열 이름이 유효한 열 이름일 때마다(즉, 예약된 키워드와 같지 않을 때) 출력 열 이름 앞에서 생략할 수 있습니다. PostgreSQL은 약간 더 제한적입니다. 새 열 이름이 예약되었는지에 관계없이 어떤 키워드와든 일치하면 `AS`가 필요합니다. 향후 키워드 추가로 인한 충돌 가능성을 방지하기 위해 `AS`를 사용하거나 출력 열 이름을 큰따옴표로 묶는 것이 좋습니다.

`FROM` 항목에서는 표준과 PostgreSQL 모두 예약되지 않은 키워드인 별칭 앞에서 `AS`를 생략할 수 있습니다. 하지만 구문상의 모호함 때문에 출력 열 이름에서는 이것이 현실적이지 않습니다.

### `FROM`에서 하위 `SELECT` 별칭 생략

SQL 표준에 따르면 `FROM` 목록의 하위 `SELECT`에는 별칭이 있어야 합니다. PostgreSQL에서는 이 별칭을 생략할 수 있습니다.

### `ONLY`와 상속

SQL 표준에서는 `ONLY`를 쓸 때 테이블 이름을 괄호로 묶어야 합니다. 예를 들면 `SELECT * FROM ONLY (tab1), ONLY (tab2) WHERE ...`입니다. PostgreSQL은 이 괄호를 선택 사항으로 간주합니다.

PostgreSQL에서는 뒤에 `*`를 써서 자식 테이블을 포함하는, `ONLY`가 아닌 동작을 명시적으로 지정할 수 있습니다. 표준은 이를 허용하지 않습니다.

(이 사항들은 `ONLY` 옵션을 지원하는 모든 SQL 명령에 똑같이 적용됩니다.)

### `TABLESAMPLE` 절 제한 사항

`TABLESAMPLE` 절은 현재 일반 테이블과 구체화된 뷰에서만 허용됩니다. SQL 표준에 따르면 어떤 `FROM` 항목에든 적용할 수 있어야 합니다.

### `FROM`의 함수 호출

PostgreSQL에서는 함수 호출을 `FROM` 목록의 구성원으로 직접 쓸 수 있습니다. SQL 표준에서는 이런 함수 호출을 하위 `SELECT`로 감싸야 합니다. 즉, 구문 `FROM func(...) alias`는 대략 `FROM LATERAL (SELECT func(...)) alias`와 동등합니다. `LATERAL`은 암시적인 것으로 간주된다는 점에 유의하세요. 표준에서 `FROM`의 `UNNEST()` 항목에 `LATERAL` 의미를 요구하기 때문입니다. PostgreSQL은 `UNNEST()`를 다른 집합 반환 함수와 똑같이 취급합니다.

### `GROUP BY`와 `ORDER BY`에서 사용할 수 있는 네임스페이스

SQL-92 표준에서 `ORDER BY` 절은 출력 열 이름이나 번호만 사용할 수 있고, `GROUP BY` 절은 입력 열 이름을 기반으로 하는 표현식만 사용할 수 있습니다. PostgreSQL은 이 절들을 각각 확장하여 다른 쪽 선택도 허용합니다(하지만 모호함이 있으면 표준의 해석을 사용합니다). PostgreSQL에서는 두 절 모두에 임의의 표현식을 지정할 수도 있습니다. 표현식에 나타나는 이름은 항상 출력 열 이름이 아니라 입력 열 이름으로 받아들여진다는 점에 유의하세요.

SQL:1999 이상은 SQL-92와 완전히 상위 호환되지는 않는 약간 다른 정의를 사용합니다. 하지만 대부분의 경우 PostgreSQL은 `ORDER BY`나 `GROUP BY` 표현식을 SQL:1999와 같은 방식으로 해석합니다.

### 함수 종속성

PostgreSQL은 테이블의 기본 키가 `GROUP BY` 목록에 포함된 경우에만 함수 종속성을 인식합니다(`GROUP BY`에서 열을 생략할 수 있게 함). SQL 표준은 인식해야 하는 추가 조건을 지정합니다.

### `LIMIT`와 `OFFSET`

`LIMIT`와 `OFFSET` 절은 PostgreSQL 전용 구문이며 MySQL에서도 사용합니다. SQL:2008 표준은 위의 [LIMIT 절](#SQL-LIMIT)에 나온 것처럼 같은 기능을 위해 `OFFSET ... FETCH {FIRST|NEXT} ...` 절을 도입했습니다. 이 구문은 IBM DB2에서도 사용합니다. (Oracle용으로 작성된 애플리케이션은 이 절들의 효과를 구현하기 위해, PostgreSQL에서는 사용할 수 없는 자동 생성된 `rownum` 열이 관련된 우회 방법을 자주 사용합니다.)

### `FOR NO KEY UPDATE`, `FOR UPDATE`, `FOR SHARE`, `FOR KEY SHARE`

`FOR UPDATE`는 SQL 표준에 나타나지만 표준은 이를 `DECLARE CURSOR`의 옵션으로만 허용합니다. PostgreSQL은 모든 `SELECT` 쿼리와 하위 `SELECT`에서 허용하지만 이는 확장입니다. `FOR NO KEY UPDATE`, `FOR SHARE`, `FOR KEY SHARE` 변형과 `NOWAIT` 및 `SKIP LOCKED` 옵션은 표준에 나타나지 않습니다.

### `WITH` 안의 데이터 수정 문

PostgreSQL에서는 `INSERT`, `UPDATE`, `DELETE`, `MERGE`를 `WITH` 쿼리로 사용할 수 있습니다. 이는 SQL 표준에 없습니다.

### 비표준 절

`DISTINCT ON ( ... )`은 SQL 표준의 확장입니다.

`ROWS FROM( ... )`은 SQL 표준의 확장입니다.

`WITH`의 `MATERIALIZED`와 `NOT MATERIALIZED` 옵션은 SQL 표준의 확장입니다.
