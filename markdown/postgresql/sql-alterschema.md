<!-- 원문: https://www.postgresql.org/docs/19/sql-alterschema.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER SCHEMA {#SQL-ALTERSCHEMA}

ALTER SCHEMA: 스키마의 정의를 변경합니다

## 개요

```text
ALTER SCHEMA name RENAME TO new_name
ALTER SCHEMA name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
```

## 설명

`ALTER SCHEMA`는 스키마의 정의를 변경합니다.

`ALTER SCHEMA`를 사용하려면 스키마를 소유해야 합니다. 스키마의 이름을 바꾸려면 데이터베이스에 대한 `CREATE` 권한도 있어야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 데이터베이스에 대한 `CREATE` 권한을 가지고 있어야 합니다. (슈퍼유저는 이 모든 권한을 자동으로 가진다는 점에 유의하세요.)

## 매개변수

`name`
:   기존 스키마의 이름입니다.

`new_name`
:   스키마의 새 이름입니다. 새 이름은 `pg_`로 시작할 수 없습니다. 그러한 이름은 시스템 스키마용으로 예약되어 있기 때문입니다.

`new_owner`
:   스키마의 새 소유자입니다.

## 호환성

SQL 표준에는 `ALTER SCHEMA` 문이 없습니다.

## 함께 보기

-   [CREATE SCHEMA](sql-createschema.md)
-   [DROP SCHEMA](sql-dropschema.md)
