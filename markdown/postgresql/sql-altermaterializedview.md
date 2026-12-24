<!-- 원문: https://www.postgresql.org/docs/19/sql-altermaterializedview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER MATERIALIZED VIEW {#SQL-ALTERMATERIALIZEDVIEW}

ALTER MATERIALIZED VIEW: 구체화된 뷰의 정의를 변경합니다

## 개요

```text
ALTER MATERIALIZED VIEW [ IF EXISTS ] name
    action [, ... ]
ALTER MATERIALIZED VIEW name
    [ NO ] DEPENDS ON EXTENSION extension_name
ALTER MATERIALIZED VIEW [ IF EXISTS ] name
    RENAME [ COLUMN ] column_name TO new_column_name
ALTER MATERIALIZED VIEW [ IF EXISTS ] name
    RENAME TO new_name
ALTER MATERIALIZED VIEW [ IF EXISTS ] name
    SET SCHEMA new_schema
ALTER MATERIALIZED VIEW ALL IN TABLESPACE name [ OWNED BY role_name [, ... ] ]
    SET TABLESPACE new_tablespace [ NOWAIT ]

where action is one of:

    ALTER [ COLUMN ] column_name SET STATISTICS integer
    ALTER [ COLUMN ] column_name SET ( attribute_option = value [, ... ] )
    ALTER [ COLUMN ] column_name RESET ( attribute_option [, ... ] )
    ALTER [ COLUMN ] column_name SET STORAGE { PLAIN | EXTERNAL | EXTENDED | MAIN | DEFAULT }
    ALTER [ COLUMN ] column_name SET COMPRESSION compression_method
    CLUSTER ON index_name
    SET WITHOUT CLUSTER
    SET ACCESS METHOD new_access_method
    SET TABLESPACE new_tablespace
    SET ( storage_parameter [= value] [, ... ] )
    RESET ( storage_parameter [, ... ] )
    OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
```

## 설명

`ALTER MATERIALIZED VIEW`는 기존 구체화된 뷰의 여러 보조 속성을 변경합니다.

`ALTER MATERIALIZED VIEW`를 사용하려면 구체화된 뷰를 소유해야 합니다. 구체화된 뷰의 스키마를 변경하려면 새 스키마에 대한 `CREATE` 권한도 있어야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 구체화된 뷰의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 구체화된 뷰를 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 뷰의 소유권을 변경할 수 있습니다.)

`ALTER MATERIALIZED VIEW`에서 사용할 수 있는 문의 하위 형식과 동작은 `ALTER TABLE`에서 사용할 수 있는 것의 부분집합이며, 구체화된 뷰에 사용할 때도 같은 의미를 갖습니다. 자세한 내용은 [`ALTER TABLE`](sql-altertable.md)의 설명을 참고하세요.

## 매개변수

`name`
:   기존 구체화된 뷰의 이름(선택적으로 스키마로 한정)입니다.

`column_name`
:   기존 열의 이름입니다.

`extension_name`
:   구체화된 뷰가 의존할(또는 `NO`를 지정하면 더 이상 의존하지 않을) 확장의 이름입니다. 확장에 의존하는 것으로 표시된 구체화된 뷰는 확장을 삭제할 때 자동으로 삭제됩니다.

`new_column_name`
:   기존 열의 새 이름입니다.

`new_owner`
:   구체화된 뷰의 새 소유자의 사용자 이름입니다.

`new_name`
:   구체화된 뷰의 새 이름입니다.

`new_schema`
:   구체화된 뷰의 새 스키마입니다.

## 예제

구체화된 뷰 `foo`의 이름을 `bar`로 바꾸려면 다음과 같이 합니다.

```sql
ALTER MATERIALIZED VIEW foo RENAME TO bar;
```

## 호환성

`ALTER MATERIALIZED VIEW`는 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE MATERIALIZED VIEW](sql-creatematerializedview.md)
-   [DROP MATERIALIZED VIEW](sql-dropmaterializedview.md)
-   [REFRESH MATERIALIZED VIEW](sql-refreshmaterializedview.md)
