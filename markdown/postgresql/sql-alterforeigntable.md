<!-- 원문: https://www.postgresql.org/docs/19/sql-alterforeigntable.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER FOREIGN TABLE {#SQL-ALTERFOREIGNTABLE}

ALTER FOREIGN TABLE: 외부 테이블의 정의를 변경합니다

## 개요

```text
ALTER FOREIGN TABLE [ IF EXISTS ] [ ONLY ] name [ * ]
    action [, ... ]
ALTER FOREIGN TABLE [ IF EXISTS ] [ ONLY ] name [ * ]
    RENAME [ COLUMN ] column_name TO new_column_name
ALTER FOREIGN TABLE [ IF EXISTS ] name
    RENAME TO new_name
ALTER FOREIGN TABLE [ IF EXISTS ] name
    SET SCHEMA new_schema

where action is one of:

    ADD [ COLUMN ] [ IF NOT EXISTS ] column_name data_type [ COLLATE collation ] [ column_constraint [ ... ] ]
    DROP [ COLUMN ] [ IF EXISTS ] column_name [ RESTRICT | CASCADE ]
    ALTER [ COLUMN ] column_name [ SET DATA ] TYPE data_type [ COLLATE collation ]
    ALTER [ COLUMN ] column_name SET DEFAULT expression
    ALTER [ COLUMN ] column_name DROP DEFAULT
    ALTER [ COLUMN ] column_name { SET | DROP } NOT NULL
    ALTER [ COLUMN ] column_name SET STATISTICS integer
    ALTER [ COLUMN ] column_name SET ( attribute_option = value [, ... ] )
    ALTER [ COLUMN ] column_name RESET ( attribute_option [, ... ] )
    ALTER [ COLUMN ] column_name SET STORAGE { PLAIN | EXTERNAL | EXTENDED | MAIN | DEFAULT }
    ALTER [ COLUMN ] column_name OPTIONS ( [ ADD | SET | DROP ] option ['value'] [, ... ])
    ADD table_constraint [ NOT VALID ]
    VALIDATE CONSTRAINT constraint_name
    DROP CONSTRAINT [ IF EXISTS ]  constraint_name [ RESTRICT | CASCADE ]
    DISABLE TRIGGER [ trigger_name | ALL | USER ]
    ENABLE TRIGGER [ trigger_name | ALL | USER ]
    ENABLE REPLICA TRIGGER trigger_name
    ENABLE ALWAYS TRIGGER trigger_name
    SET WITHOUT OIDS
    INHERIT parent_table
    NO INHERIT parent_table
    OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
    OPTIONS ( [ ADD | SET | DROP ] option ['value'] [, ... ])
```

## 설명 {#SQL-ALTERFOREIGNTABLE-DESCRIPTION}

`ALTER FOREIGN TABLE`은 기존 외부 테이블의 정의를 변경합니다. 여러 하위 형식이 있습니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-ADD-COLUMN"></a>`ADD [ COLUMN ] [ IF NOT EXISTS ]`
:   이 형식은 [`CREATE FOREIGN TABLE`](sql-createforeigntable.md)과 같은 구문을 사용하여 외부 테이블에 새 열을 추가합니다. `IF NOT EXISTS`를 지정하고 이 이름의 열이 이미 존재하면 오류가 발생하지 않습니다. 일반 테이블에 열을 추가하는 경우와 달리 기반 저장소에는 아무 일도 일어나지 않습니다. 이 동작은 어떤 새 열에 이제 외부 테이블을 통해 접근할 수 있다고 선언할 뿐입니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-DROP-COLUMN"></a>`DROP [ COLUMN ] [ IF EXISTS ]`
:   이 형식은 외부 테이블에서 열을 삭제합니다. 뷰와 같이 테이블 외부의 무언가가 열에 의존하면 `CASCADE`를 지정해야 합니다. `IF EXISTS`를 지정하고 열이 존재하지 않으면 오류가 발생하지 않습니다. 이 경우 대신 알림이 표시됩니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-SET-DATA-TYPE"></a>`SET DATA TYPE`
:   이 형식은 외부 테이블 열의 타입을 변경합니다. 역시 기반 저장소에는 아무 영향이 없습니다. 이 동작은 PostgreSQL이 그 열의 타입이라고 믿는 타입을 변경할 뿐입니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-SET-DROP-DEFAULT"></a>`SET`/`DROP DEFAULT`
:   이 형식들은 열의 기본값을 설정하거나 제거합니다. 기본값은 이후의 `INSERT`나 `UPDATE` 명령에만 적용되며, 이미 테이블에 있는 행을 변경하지 않습니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-SET-DROP-NOT-NULL"></a>`SET`/`DROP NOT NULL`
:   열을 null 값을 허용하거나 허용하지 않는 것으로 표시합니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-SET-STATISTICS"></a>`SET STATISTICS`
:   이 형식은 이후의 [`ANALYZE`](sql-analyze.md) 작업에 대한 열별 통계 수집 목표를 설정합니다. 자세한 내용은 [`ALTER TABLE`](sql-altertable.md)의 비슷한 형식을 참고하세요.

<a id="SQL-ALTERFOREIGNTABLE-DESC-SET-ATTRIBUTE-OPTION"></a>`SET ( attribute_option = value [, ... ] )`
`RESET ( attribute_option [, ... ] )`
:   이 형식은 어트리뷰트별 옵션을 설정하거나 재설정합니다. 자세한 내용은 [`ALTER TABLE`](sql-altertable.md)의 비슷한 형식을 참고하세요.

<a id="SQL-ALTERFOREIGNTABLE-DESC-SET-STORAGE-PARAMETER"></a>`SET STORAGE`
:   이 형식은 열의 저장 모드를 설정합니다. 자세한 내용은 [`ALTER TABLE`](sql-altertable.md)의 비슷한 형식을 참고하세요. 저장 모드는 테이블의 외부 데이터 래퍼가 이를 고려하기로 선택하지 않으면 아무 효과가 없다는 점에 유의하세요.

<a id="SQL-ALTERFOREIGNTABLE-DESC-ADD-TABLE-CONSTRAINT"></a>`ADD table_constraint [ NOT VALID ]`
:   이 형식은 [`CREATE FOREIGN TABLE`](sql-createforeigntable.md)과 같은 구문을 사용하여 외부 테이블에 새 제약 조건을 추가합니다. 현재는 `CHECK`와 `NOT NULL` 제약 조건만 지원됩니다.

    일반 테이블에 제약 조건을 추가하는 경우와 달리, 제약 조건이 올바른지 확인하기 위한 작업은 전혀 수행하지 않습니다. 이 동작은 외부 테이블의 모든 행에 대해 어떤 새 조건이 성립한다고 가정해야 한다고 선언할 뿐입니다. ([`CREATE FOREIGN TABLE`](sql-createforeigntable.md)의 설명을 참고하세요.) 제약 조건을 `NOT VALID`로 표시하면(`CHECK`의 경우에만 허용됨) 성립한다고 가정하지 않고, 나중에 사용할 수 있도록 기록만 합니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-VALIDATE-CONSTRAINT"></a>`VALIDATE CONSTRAINT`
:   이 형식은 이전에 `NOT VALID`로 표시된 제약 조건을 유효한 것으로 표시합니다. 제약 조건을 확인하기 위한 작업은 수행하지 않지만, 이후의 쿼리는 제약 조건이 성립한다고 가정합니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-DROP-CONSTRAINT"></a>`DROP CONSTRAINT [ IF EXISTS ]`
:   이 형식은 외부 테이블에서 지정한 제약 조건을 삭제합니다. `IF EXISTS`를 지정하고 제약 조건이 존재하지 않으면 오류가 발생하지 않습니다. 이 경우 대신 알림이 표시됩니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-DISABLE-ENABLE-TRIGGER"></a>`DISABLE`/`ENABLE [ REPLICA | ALWAYS ] TRIGGER`
:   이 형식들은 외부 테이블에 속한 트리거의 실행을 구성합니다. 자세한 내용은 [`ALTER TABLE`](sql-altertable.md)의 비슷한 형식을 참고하세요.

<a id="SQL-ALTERFOREIGNTABLE-DESC-SET-WITHOUT-OIDS"></a>`SET WITHOUT OIDS`
:   `oid` 시스템 열을 제거하기 위한 하위 호환성 구문입니다. `oid` 시스템 열은 더 이상 추가할 수 없으므로 이 구문은 아무 효과가 없습니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-INHERIT"></a>`INHERIT parent_table`
:   이 형식은 대상 외부 테이블을 지정한 부모 테이블의 새 자식으로 추가합니다. 자세한 내용은 [`ALTER TABLE`](sql-altertable.md)의 비슷한 형식을 참고하세요.

<a id="SQL-ALTERFOREIGNTABLE-DESC-NO-INHERIT"></a>`NO INHERIT parent_table`
:   이 형식은 지정한 부모 테이블의 자식 목록에서 대상 외부 테이블을 제거합니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-OWNER-TO"></a>`OWNER`
:   이 형식은 외부 테이블의 소유자를 지정한 사용자로 변경합니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-CHANGES-OPTIONS"></a>`OPTIONS ( [ ADD | SET | DROP ] option ['value'] [, ... ] )`
:   외부 테이블이나 그 열 가운데 하나의 옵션을 변경합니다. `ADD`, `SET`, `DROP`은 수행할 동작을 지정합니다. 작업을 명시적으로 지정하지 않으면 `ADD`로 간주합니다. 중복된 옵션 이름은 허용되지 않습니다(하지만 테이블 옵션과 열 옵션의 이름이 같은 것은 괜찮습니다). 옵션 이름과 값은 외부 데이터 래퍼 라이브러리로도 검증합니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-RENAME"></a>`RENAME`
:   `RENAME` 형식은 외부 테이블의 이름이나 외부 테이블에 있는 개별 열의 이름을 변경합니다.

<a id="SQL-ALTERFOREIGNTABLE-DESC-SET-SCHEMA"></a>`SET SCHEMA`
:   이 형식은 외부 테이블을 다른 스키마로 이동합니다.

`RENAME`과 `SET SCHEMA`를 제외한 모든 동작은 병렬로 적용할 여러 변경의 목록으로 결합할 수 있습니다. 예를 들어 단일 명령으로 여러 열을 추가하거나 여러 열의 타입을 변경할 수 있습니다.

명령을 `ALTER FOREIGN TABLE IF EXISTS ...`로 쓰고 외부 테이블이 존재하지 않으면 오류가 발생하지 않습니다. 이 경우 알림이 표시됩니다.

`ALTER FOREIGN TABLE`을 사용하려면 테이블을 소유해야 합니다. 외부 테이블의 스키마를 변경하려면 새 스키마에 대한 `CREATE` 권한도 있어야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 테이블의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 테이블을 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 테이블의 소유권을 변경할 수 있습니다.) 열을 추가하거나 열 타입을 변경하려면 데이터 타입에 대한 `USAGE` 권한도 있어야 합니다.

## 매개변수 {#SQL-ALTERFOREIGNTABLE-PARAMETERS}

<a id="SQL-ALTERFOREIGNTABLE-PARMS-NAME"></a>`name`
:   변경할 기존 외부 테이블의 이름(스키마로 한정할 수 있음)입니다. 테이블 이름 앞에 `ONLY`를 지정하면 그 테이블만 변경됩니다. `ONLY`를 지정하지 않으면 그 테이블과 모든 하위 테이블(있는 경우)이 변경됩니다. 선택적으로 테이블 이름 뒤에 `*`를 지정하여 하위 테이블이 포함된다는 것을 명시적으로 나타낼 수 있습니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-COLUMN-NAME"></a>`column_name`
:   새 열이나 기존 열의 이름입니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-NEW-COLUMN-NAME"></a>`new_column_name`
:   기존 열의 새 이름입니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-NEW-NAME"></a>`new_name`
:   테이블의 새 이름입니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-DATA-TYPE"></a>`data_type`
:   새 열의 데이터 타입 또는 기존 열의 새 데이터 타입입니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-TABLE-CONSTRAINT"></a>`table_constraint`
:   외부 테이블의 새 테이블 제약 조건입니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-CONSTRAINT-NAME"></a>`constraint_name`
:   삭제할 기존 제약 조건의 이름입니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-CASCADE"></a>`CASCADE`
:   삭제된 열이나 제약 조건에 의존하는 객체(예: 그 열을 참조하는 뷰)와, 다시 그 객체에 의존하는 모든 객체를 자동으로 삭제합니다([5.16절](ddl-depend.md) 참고).

<a id="SQL-ALTERFOREIGNTABLE-PARMS-RESTRICT"></a>`RESTRICT`
:   종속된 객체가 있으면 열이나 제약 조건의 삭제를 거부합니다. 이것이 기본 동작입니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-TRIGGER-NAME"></a>`trigger_name`
:   비활성화하거나 활성화할 단일 트리거의 이름입니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-ALL"></a>`ALL`
:   외부 테이블에 속한 모든 트리거를 비활성화하거나 활성화합니다. (트리거 가운데 내부적으로 생성된 트리거가 있으면 슈퍼유저 권한이 필요합니다. 코어 시스템은 외부 테이블에 그러한 트리거를 추가하지 않지만, 추가 코드는 그렇게 할 수 있습니다.)

<a id="SQL-ALTERFOREIGNTABLE-PARMS-USER"></a>`USER`
:   내부적으로 생성된 트리거를 제외하고 외부 테이블에 속한 모든 트리거를 비활성화하거나 활성화합니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-PARENT-TABLE"></a>`parent_table`
:   이 외부 테이블과 연관시키거나 연관을 해제할 부모 테이블입니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-NEW-OWNER"></a>`new_owner`
:   테이블의 새 소유자의 사용자 이름입니다.

<a id="SQL-ALTERFOREIGNTABLE-PARMS-NEW-SCHEMA"></a>`new_schema`
:   테이블을 이동할 스키마의 이름입니다.

## 참고 {#SQL-ALTERFOREIGNTABLE-NOTES}

키워드 `COLUMN`은 의미가 없으며 생략할 수 있습니다.

`ADD COLUMN`이나 `DROP COLUMN`으로 열을 추가하거나 제거할 때, `NOT NULL`이나 `CHECK` 제약 조건을 추가할 때, `SET DATA TYPE`으로 열 타입을 변경할 때 외부 서버와의 일관성은 검사하지 않습니다. 테이블 정의가 원격 쪽과 일치하도록 하는 것은 사용자의 책임입니다.

유효한 매개변수에 관한 자세한 설명은 [`CREATE FOREIGN TABLE`](sql-createforeigntable.md)을 참고하세요.

## 예제 {#SQL-ALTERFOREIGNTABLE-EXAMPLES}

열을 not-null로 표시하려면 다음과 같이 합니다.

```sql
ALTER FOREIGN TABLE distributors ALTER COLUMN street SET NOT NULL;
```

외부 테이블의 옵션을 변경하려면 다음과 같이 합니다.

```sql
ALTER FOREIGN TABLE myschema.distributors OPTIONS (ADD opt1 'value', SET opt2 'value2', DROP opt3);
```

## 호환성 {#SQL-ALTERFOREIGNTABLE-COMPATIBILITY}

`ADD`, `DROP`, `SET DATA TYPE` 형식은 SQL 표준을 따릅니다. 다른 형식은 SQL 표준에 대한 PostgreSQL 확장입니다. 또한 단일 `ALTER FOREIGN TABLE` 명령에 둘 이상의 조작을 지정할 수 있는 기능도 확장입니다.

`ALTER FOREIGN TABLE DROP COLUMN`을 사용하여 외부 테이블의 유일한 열을 삭제하고 열이 0개인 테이블을 남길 수 있습니다. 이는 SQL의 확장으로, SQL은 열이 0개인 외부 테이블을 허용하지 않습니다.

## 함께 보기

-   [CREATE FOREIGN TABLE](sql-createforeigntable.md)
-   [DROP FOREIGN TABLE](sql-dropforeigntable.md)
