<!-- 원문: https://www.postgresql.org/docs/19/sql-merge.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# MERGE {#SQL-MERGE}

MERGE: 테이블의 행을 조건에 따라 삽입, 갱신, 삭제합니다

## 개요

```text
[ WITH with_query [, ...] ]
MERGE INTO [ ONLY ] target_table_name [ * ] [ [ AS ] target_alias ]
    USING data_source ON join_condition
    when_clause [...]
    [ RETURNING [ WITH ( { OLD | NEW } AS output_alias [, ...] ) ]
                { * | output_expression [ [ AS ] output_name ] } [, ...] ]

where data_source is:

    { [ ONLY ] source_table_name [ * ] | ( source_query ) } [ [ AS ] source_alias ]

and when_clause is:

    { WHEN MATCHED [ AND condition ] THEN { merge_update | merge_delete | DO NOTHING } |
      WHEN NOT MATCHED BY SOURCE [ AND condition ] THEN { merge_update | merge_delete | DO NOTHING } |
      WHEN NOT MATCHED [ BY TARGET ] [ AND condition ] THEN { merge_insert | DO NOTHING } }

and merge_insert is:

    INSERT [( column_name [, ...] )]
        [ OVERRIDING { SYSTEM | USER } VALUE ]
        { VALUES ( { expression | DEFAULT } [, ...] ) | DEFAULT VALUES }

and merge_update is:

    UPDATE SET { column_name = { expression | DEFAULT } |
                 ( column_name [, ...] ) = [ ROW ] ( { expression | DEFAULT } [, ...] ) |
                 ( column_name [, ...] ) = ( sub-SELECT )
               } [, ...]

and merge_delete is:

    DELETE
```

## 설명

`MERGE`는 `data_source`를 사용하여, `target_table_name`으로 식별되는 대상 테이블의 행을 수정하는 동작을 수행합니다. `MERGE`는 행을 조건에 따라 `INSERT`, `UPDATE`, `DELETE`할 수 있는 단일 SQL 문을 제공합니다. 그러지 않으면 이 작업에는 여러 절차적 언어 문이 필요합니다.

먼저 `MERGE` 명령은 `data_source`에서 대상 테이블로의 조인을 수행하여 0개 이상의 후보 변경 행을 생성합니다. 각 후보 변경 행에 대해 `MATCHED`, `NOT MATCHED BY SOURCE`, `NOT MATCHED [BY TARGET]`의 상태가 한 번만 설정되며, 그 후 지정한 순서대로 `WHEN` 절이 평가됩니다. 각 후보 변경 행에 대해 참으로 평가되는 첫 번째 절이 실행됩니다. 어떤 후보 변경 행에 대해서든 `WHEN` 절은 최대 하나만 실행됩니다.

`MERGE` 동작은 같은 이름의 일반 `UPDATE`, `INSERT`, `DELETE` 명령과 효과가 같습니다. 그 명령들의 구문은 다르며, 특히 `WHERE` 절이 없고 테이블 이름을 지정하지 않습니다. 모든 동작은 대상 테이블을 가리키지만, 트리거를 사용하여 다른 테이블을 수정할 수 있습니다.

`DO NOTHING`을 지정하면 원본 행을 건너뜁니다. 동작은 지정한 순서대로 평가되므로, 더 세밀하게 처리하기 전에 관심 없는 원본 행을 건너뛰는 데 `DO NOTHING`이 편리할 수 있습니다.

선택적 `RETURNING` 절은 `MERGE`가 삽입, 갱신, 삭제된 각 행을 기반으로 값을 계산하여 반환하게 합니다. 원본 테이블이나 대상 테이블의 열, 또는 [`merge_action()`](functions-merge-support.md#MERGE-ACTION) 함수를 사용하는 모든 표현식을 계산할 수 있습니다. 기본적으로 `INSERT`나 `UPDATE` 동작을 수행하면 대상 테이블 열의 새 값을 사용하고, `DELETE`를 수행하면 대상 테이블 열의 이전 값을 사용하지만, 이전 값과 새 값을 명시적으로 요청할 수도 있습니다. `RETURNING` 목록의 구문은 `SELECT` 출력 목록의 구문과 동일합니다.

별도의 `MERGE` 권한은 없습니다. 갱신 동작을 지정하면 `SET` 절에서 참조하는 대상 테이블의 열에 대한 `UPDATE` 권한이 있어야 합니다. 삽입 동작을 지정하면 대상 테이블에 대한 `INSERT` 권한이 있어야 합니다. 삭제 동작을 지정하면 대상 테이블에 대한 `DELETE` 권한이 있어야 합니다. `DO NOTHING` 동작을 지정하면 대상 테이블의 적어도 하나의 열에 대한 `SELECT` 권한이 있어야 합니다. 또한 `condition`(`join_condition` 포함)이나 `expression`에서 참조하는 `data_source`와 대상 테이블의 모든 열에 대한 `SELECT` 권한이 필요합니다. 권한은 문이 시작될 때 한 번 검사되며, 특정 `WHEN` 절이 실행되는지에 관계없이 확인됩니다.

대상 테이블이 구체화된 뷰나 외부 테이블이거나 규칙이 정의되어 있으면 `MERGE`는 지원되지 않습니다.

## 매개변수

`with_query`
:   `WITH` 절을 사용하면 `MERGE` 쿼리에서 이름으로 참조할 수 있는 하나 이상의 서브쿼리를 지정할 수 있습니다. 자세한 내용은 [7.8절](queries-with.md)과 [SELECT](sql-select.md)를 참고하세요. `MERGE`는 `WITH RECURSIVE`를 지원하지 않는다는 점에 유의하세요.

`target_table_name`
:   병합할 대상 테이블이나 뷰의 이름(선택적으로 스키마로 한정)입니다. 테이블 이름 앞에 `ONLY`를 지정하면 일치하는 행이 이름을 지정한 테이블에서만 갱신되거나 삭제됩니다. `ONLY`를 지정하지 않으면 이름을 지정한 테이블을 상속하는 모든 테이블에서도 일치하는 행이 갱신되거나 삭제됩니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 포함됨을 명시적으로 나타낼 수 있습니다. `ONLY` 키워드와 `*` 옵션은 삽입 동작에 영향을 주지 않으며, 삽입 동작은 항상 이름을 지정한 테이블에만 삽입합니다.

    `target_table_name`이 뷰이면 `INSTEAD OF` 트리거가 없는 자동으로 갱신 가능한 뷰이거나, `WHEN` 절에 지정한 모든 유형의 동작(`INSERT`, `UPDATE`, `DELETE`)에 대한 `INSTEAD OF` 트리거가 있어야 합니다. 규칙이 있는 뷰는 지원되지 않습니다.

`target_alias`
:   대상 테이블의 대체 이름입니다. 별칭을 제공하면 테이블의 실제 이름은 완전히 가려집니다. 예를 들어 `MERGE INTO foo AS f`가 주어지면 `MERGE` 문의 나머지 부분에서는 이 테이블을 `foo`가 아니라 `f`로 참조해야 합니다.

`source_table_name`
:   원본 테이블, 뷰, 전이 테이블의 이름(선택적으로 스키마로 한정)입니다. 테이블 이름 앞에 `ONLY`를 지정하면 이름을 지정한 테이블의 일치하는 행만 포함됩니다. `ONLY`를 지정하지 않으면 이름을 지정한 테이블을 상속하는 모든 테이블의 일치하는 행도 포함됩니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 포함됨을 명시적으로 나타낼 수 있습니다.

`source_query`
:   대상 테이블에 병합할 행을 제공하는 쿼리(`SELECT` 문이나 `VALUES` 문)입니다. 구문에 관한 설명은 [SELECT](sql-select.md) 문이나 [VALUES](sql-values.md) 문을 참고하세요.

`source_alias`
:   데이터 원본의 대체 이름입니다. 별칭을 제공하면 테이블의 실제 이름이나 쿼리가 실행되었다는 사실이 완전히 가려집니다.

`join_condition`
:   `join_condition`은 `data_source`의 어떤 행이 대상 테이블의 행과 일치하는지 지정하는, `boolean` 타입의 값이 나오는 표현식입니다(`WHERE` 절과 비슷함).

    !!! warning "Warning"

        `data_source` 행과의 일치를 시도하는 대상 테이블의 열만 `join_condition`에 나타나야 합니다. 대상 테이블의 열만 참조하는 `join_condition` 하위 표현식은 어떤 동작을 수행할지에 영향을 줄 수 있으며, 그 방식이 뜻밖인 경우가 많습니다.

        `WHEN NOT MATCHED BY SOURCE`와 `WHEN NOT MATCHED [BY TARGET]` 절을 모두 지정하면 `MERGE` 명령은 `data_source`와 대상 테이블 사이에 `FULL` 조인을 수행합니다. 이것이 작동하려면 적어도 하나의 `join_condition` 하위 표현식이 해시 조인을 지원할 수 있는 연산자를 사용하거나, 모든 하위 표현식이 병합 조인을 지원할 수 있는 연산자를 사용해야 합니다.

`when_clause`
:   적어도 하나의 `WHEN` 절이 필요합니다.

    `WHEN` 절은 `WHEN MATCHED`, `WHEN NOT MATCHED BY SOURCE`, `WHEN NOT MATCHED [BY TARGET]`을 지정할 수 있습니다. SQL 표준은 `WHEN MATCHED`와 `WHEN NOT MATCHED`(일치하는 대상 행이 없음을 의미하도록 정의됨)만 정의한다는 점에 유의하세요. `WHEN NOT MATCHED BY SOURCE`는 SQL 표준의 확장이며, 의미를 더 명확하게 하기 위해 `WHEN NOT MATCHED`에 `BY TARGET`을 덧붙이는 옵션도 마찬가지입니다.

    `WHEN` 절이 `WHEN MATCHED`를 지정하고 후보 변경 행이 `data_source`의 행을 대상 테이블의 행과 일치시키면, `condition`이 없거나 `true`로 평가될 때 `WHEN` 절이 실행됩니다.

    `WHEN` 절이 `WHEN NOT MATCHED BY SOURCE`를 지정하고 후보 변경 행이 `data_source`의 행과 일치하지 않는 대상 테이블의 행을 나타내면, `condition`이 없거나 `true`로 평가될 때 `WHEN` 절이 실행됩니다.

    `WHEN` 절이 `WHEN NOT MATCHED [BY TARGET]`을 지정하고 후보 변경 행이 대상 테이블의 행과 일치하지 않는 `data_source`의 행을 나타내면, `condition`이 없거나 `true`로 평가될 때 `WHEN` 절이 실행됩니다.

`condition`
:   `boolean` 타입의 값을 반환하는 표현식입니다. `WHEN` 절에 대한 이 표현식이 `true`를 반환하면 그 행에 대해 그 절의 동작이 실행됩니다.

    `WHEN MATCHED` 절의 조건은 원본 릴레이션과 대상 릴레이션 모두의 열을 참조할 수 있습니다. `WHEN NOT MATCHED BY SOURCE` 절의 조건은 정의상 일치하는 원본 행이 없으므로 대상 릴레이션의 열만 참조할 수 있습니다. `WHEN NOT MATCHED [BY TARGET]` 절의 조건은 정의상 일치하는 대상 행이 없으므로 원본 릴레이션의 열만 참조할 수 있습니다. 대상 테이블의 시스템 속성에만 접근할 수 있습니다.

`merge_insert`
:   대상 테이블에 행 하나를 삽입하는 `INSERT` 동작의 지정입니다. 대상 열 이름은 어떤 순서로든 나열할 수 있습니다. 열 이름 목록이 전혀 주어지지 않으면 기본값은 선언된 순서대로의 테이블의 모든 열입니다.

    명시적 또는 암시적 열 목록에 없는 각 열은 기본값으로 채워집니다. 선언된 기본값이 있으면 그 값으로, 없으면 null로 채워집니다.

    대상 테이블이 파티션된 테이블이면 각 행은 적절한 파티션으로 라우팅되어 삽입됩니다. 대상 테이블이 파티션이면 입력 행이 파티션 제약 조건을 위반할 때 오류가 발생합니다.

    열 이름은 두 번 이상 지정할 수 없습니다. `INSERT` 동작에는 하위 SELECT가 들어갈 수 없습니다.

    `VALUES` 절은 하나만 지정할 수 있습니다. 정의상 일치하는 대상 행이 없으므로 `VALUES` 절은 원본 릴레이션의 열만 참조할 수 있습니다.

`merge_update`
:   대상 테이블의 현재 행을 갱신하는 `UPDATE` 동작의 지정입니다. 열 이름은 두 번 이상 지정할 수 없습니다.

    테이블 이름과 `WHERE` 절은 모두 허용되지 않습니다.

`merge_delete`
:   대상 테이블의 현재 행을 삭제하는 `DELETE` 동작을 지정합니다. 일반적으로 [DELETE](sql-delete.md) 명령에서 하는 것처럼 테이블 이름이나 다른 절을 포함하지 마세요.

`column_name`
:   대상 테이블의 열 이름입니다. 필요하면 열 이름을 하위 필드 이름이나 배열 첨자로 한정할 수 있습니다. (복합 열의 일부 필드에만 삽입하면 다른 필드는 null로 남습니다.) 대상 열 지정에 테이블 이름을 포함하지 마세요.

`OVERRIDING SYSTEM VALUE`
:   이 절이 없으면 `GENERATED ALWAYS`로 정의된 식별 열에 (`DEFAULT`가 아닌) 명시적 값을 지정하는 것은 오류입니다. 이 절은 그 제한을 재정의합니다.

`OVERRIDING USER VALUE`
:   이 절을 지정하면 `GENERATED BY DEFAULT`로 정의된 식별 열에 제공된 모든 값이 무시되고 시퀀스가 생성한 기본값이 적용됩니다.

`DEFAULT VALUES`
:   모든 열이 기본값으로 채워집니다. (이 형식에서는 `OVERRIDING` 절이 허용되지 않습니다.)

`expression`
:   열에 할당할 표현식입니다. `WHEN MATCHED` 절에 사용하면 표현식은 대상 테이블의 원래 행의 값과 `data_source` 행의 값을 사용할 수 있습니다. `WHEN NOT MATCHED BY SOURCE` 절에 사용하면 표현식은 대상 테이블의 원래 행의 값만 사용할 수 있습니다. `WHEN NOT MATCHED [BY TARGET]` 절에 사용하면 표현식은 `data_source` 행의 값만 사용할 수 있습니다.

`DEFAULT`
:   열을 기본값으로 설정합니다(특정 기본 표현식이 할당되지 않았으면 `NULL`).

`sub-SELECT`
:   바로 앞의 괄호로 묶은 열 목록에 나열된 것과 같은 수의 출력 열을 생성하는 `SELECT` 서브쿼리입니다. 서브쿼리는 실행될 때 행을 하나 넘게 산출하지 않아야 합니다. 행을 하나 산출하면 그 열 값이 대상 열에 할당되고, 행을 산출하지 않으면 대상 열에 NULL 값이 할당됩니다. `WHEN MATCHED` 절에 사용하면 서브쿼리는 대상 테이블의 원래 행의 값과 `data_source` 행의 값을 참조할 수 있습니다. `WHEN NOT MATCHED BY SOURCE` 절에 사용하면 서브쿼리는 대상 테이블의 원래 행의 값만 참조할 수 있습니다.

`output_alias`
:   `RETURNING` 목록에서 `OLD`나 `NEW` 행의 선택적 대체 이름입니다.

    기본적으로 `OLD.column_name`이나 `OLD.*`를 써서 대상 테이블의 이전 값을 반환하고, `NEW.column_name`이나 `NEW.*`를 써서 새 값을 반환할 수 있습니다. 별칭을 제공하면 이 이름들은 가려지며, 별칭을 사용하여 이전 행이나 새 행을 참조해야 합니다. 예를 들면 `RETURNING WITH (OLD AS o, NEW AS n) o.*, n.*`입니다.

`output_expression`
:   각 행이 변경된(삽입, 갱신, 삭제된) 후 `MERGE` 명령이 계산하여 반환할 표현식입니다. 표현식에는 원본 테이블이나 대상 테이블의 모든 열, 또는 실행된 동작에 관한 추가 정보를 반환하는 [`merge_action()`](functions-merge-support.md#MERGE-ACTION) 함수를 사용할 수 있습니다.

    `*`를 쓰면 원본 테이블의 모든 열에 이어 대상 테이블의 모든 열을 반환합니다. 원본 테이블과 대상 테이블에 같은 열이 많은 것이 흔하므로, 이렇게 하면 중복이 많이 생기는 경우가 많습니다. 원본 테이블이나 대상 테이블의 이름이나 별칭으로 `*`를 한정하면 이를 피할 수 있습니다.

    열 이름이나 `*`를 `OLD`나 `NEW`, 또는 `OLD`나 `NEW`에 해당하는 `output_alias`로 한정하여 대상 테이블의 이전 값이나 새 값을 반환하게 할 수도 있습니다. 대상 테이블의 한정하지 않은 열 이름이나, 대상 테이블 이름이나 별칭으로 한정한 열 이름이나 `*`는 `INSERT`와 `UPDATE` 동작에서는 새 값을, `DELETE` 동작에서는 이전 값을 반환합니다.

`output_name`
:   반환되는 열에 사용할 이름입니다.

## 출력

성공적으로 완료되면 `MERGE` 명령은 다음 형식의 명령 태그를 반환합니다.

```text
MERGE total_count
```

`total_count`는 변경된(삽입, 갱신, 삭제된) 행의 총수입니다. `total_count`가 0이면 어떤 식으로도 행이 변경되지 않은 것입니다.

`MERGE` 명령에 `RETURNING` 절이 들어 있으면, 결과는 명령이 삽입, 갱신, 삭제한 행에 대해 계산된, `RETURNING` 목록에 정의된 열과 값이 들어 있는 `SELECT` 문의 결과와 비슷합니다.

## 참고

`MERGE`를 실행하는 동안 다음 단계가 수행됩니다.

1.  `WHEN` 절이 일치하는지에 관계없이, 지정한 모든 동작에 대한 `BEFORE STATEMENT` 트리거를 수행합니다.

2.  원본 테이블에서 대상 테이블로의 조인을 수행합니다. 결과 쿼리는 일반적으로 최적화되며 후보 변경 행의 집합을 생성합니다. 각 후보 변경 행에 대해 다음을 수행합니다.

    1.  각 행이 `MATCHED`, `NOT MATCHED BY SOURCE`, `NOT MATCHED [BY TARGET]` 가운데 어느 것인지 평가합니다.

    2.  하나가 참을 반환할 때까지 지정한 순서대로 각 `WHEN` 조건을 검사합니다.

    3.  조건이 참을 반환하면 다음 동작을 수행합니다.

        1.  동작의 이벤트 유형에 대해 실행되는 `BEFORE ROW` 트리거를 수행합니다.

        2.  지정한 동작을 수행하고, 대상 테이블에 대한 체크 제약 조건을 호출합니다.

        3.  동작의 이벤트 유형에 대해 실행되는 `AFTER ROW` 트리거를 수행합니다.

        대상 릴레이션이 동작의 이벤트 유형에 대한 `INSTEAD OF ROW` 트리거가 있는 뷰이면, 대신 그 트리거를 사용하여 동작을 수행합니다.

3.  실제로 일어나는지에 관계없이, 지정한 동작에 대한 `AFTER STATEMENT` 트리거를 수행합니다. 이는 행을 수정하지 않는 `UPDATE` 문의 동작과 비슷합니다.

요약하면 이벤트 유형(예: `INSERT`)에 대한 문 트리거는 그런 종류의 동작을 *지정*할 때마다 실행됩니다. 반면 행 수준 트리거는 *실행*되는 특정 이벤트 유형에 대해서만 실행됩니다. 따라서 `UPDATE` 행 트리거만 실행되었더라도 `MERGE` 명령은 `UPDATE`와 `INSERT` 모두에 대한 문 트리거를 실행할 수 있습니다.

조인이 각 대상 행마다 후보 변경 행을 최대 하나 생성하도록 해야 합니다. 즉, 대상 행은 데이터 원본 행 둘 이상과 조인되지 않아야 합니다. 그렇게 되면 후보 변경 행 가운데 하나만 대상 행을 수정하는 데 사용되고, 이후에 그 행을 수정하려고 하면 오류가 발생합니다. 이는 행 트리거가 대상 테이블을 변경하고 그렇게 수정된 행이 이후 `MERGE`로도 수정되는 경우에도 발생할 수 있습니다. 반복된 동작이 `INSERT`이면 고유성 위반이 발생하고, 반복된 `UPDATE`나 `DELETE`는 카디널리티 위반을 일으킵니다. 후자의 동작은 SQL 표준에서 요구합니다. 이는 같은 행을 수정하려는 두 번째 이후의 시도를 단순히 무시하는, `UPDATE`와 `DELETE` 문의 조인에 대한 PostgreSQL의 역사적인 동작과 다릅니다.

`WHEN` 절이 `AND` 하위 절을 생략하면 그 종류(`MATCHED`, `NOT MATCHED BY SOURCE`, `NOT MATCHED [BY TARGET]`)의 마지막 도달 가능한 절이 됩니다. 그 뒤에 그 종류의 `WHEN` 절을 지정하면 도달할 수 없음이 증명되므로 오류가 발생합니다. 어느 종류든 마지막 도달 가능한 절을 지정하지 않으면 후보 변경 행에 대해 아무 동작도 수행되지 않을 수 있습니다.

데이터 원본에서 행이 생성되는 순서는 기본적으로 정해지지 않습니다. 필요하면 `source_query`를 사용하여 일관된 순서를 지정할 수 있으며, 이는 동시 트랜잭션 사이의 교착 상태를 피하는 데 필요할 수 있습니다.

대상 테이블을 수정하는 다른 명령과 동시에 `MERGE`를 실행하면 일반적인 트랜잭션 격리 규칙이 적용됩니다. 각 격리 수준에서의 동작에 관한 설명은 [13.2절](transaction-iso.md)을 참고하세요. 동시 `INSERT`가 발생하면 `UPDATE`를 실행하거나 (`DO SELECT`를 사용하여) 기존 행을 반환하는 기능을 제공하는 대체 문으로 `INSERT ... ON CONFLICT`를 사용하는 것도 고려할 수 있습니다. 두 문 유형 사이에는 여러 가지 차이와 제한이 있으며 서로 바꾸어 사용할 수 없습니다.

## 예제

새 `recent_transactions`를 기반으로 `customer_accounts`에 유지 관리를 수행합니다.

```sql
MERGE INTO customer_account ca
USING recent_transactions t
ON t.customer_id = ca.customer_id
WHEN MATCHED THEN
  UPDATE SET balance = balance + transaction_value
WHEN NOT MATCHED THEN
  INSERT (customer_id, balance)
  VALUES (t.customer_id, t.transaction_value);
```

재고 수량과 함께 새 재고 품목을 삽입하려고 시도합니다. 품목이 이미 존재하면 대신 기존 품목의 재고 수를 갱신합니다. 재고가 0인 항목은 허용하지 않습니다. 수행한 모든 변경의 세부 정보를 반환합니다.

```sql
MERGE INTO wines w
USING wine_stock_changes s
ON s.winename = w.winename
WHEN NOT MATCHED AND s.stock_delta > 0 THEN
  INSERT VALUES(s.winename, s.stock_delta)
WHEN MATCHED AND w.stock + s.stock_delta > 0 THEN
  UPDATE SET stock = w.stock + s.stock_delta
WHEN MATCHED THEN
  DELETE
RETURNING merge_action(), w.winename, old.stock AS old_stock, new.stock AS new_stock;
```

`wine_stock_changes` 테이블은 예를 들어 최근 데이터베이스에 로드한 임시 테이블일 수 있습니다.

교체용 와인 목록을 기반으로 `wines`를 갱신합니다. 새 재고에 대한 행을 삽입하고, 수정된 재고 항목을 갱신하고, 새 목록에 없는 와인을 삭제합니다.

```sql
MERGE INTO wines w
USING new_wine_list s
ON s.winename = w.winename
WHEN NOT MATCHED BY TARGET THEN
  INSERT VALUES(s.winename, s.stock)
WHEN MATCHED AND w.stock != s.stock THEN
  UPDATE SET stock = s.stock
WHEN NOT MATCHED BY SOURCE THEN
  DELETE;
```

## 호환성

이 명령은 SQL 표준을 따릅니다.

`WITH` 절, `WHEN NOT MATCHED`에 대한 `BY SOURCE`와 `BY TARGET` 한정자, `DO NOTHING` 동작, `RETURNING` 절은 SQL 표준의 확장입니다.
