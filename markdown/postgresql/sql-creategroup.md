<!-- 원문: https://www.postgresql.org/docs/19/sql-creategroup.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE GROUP {#SQL-CREATEGROUP}

CREATE GROUP: 새 데이터베이스 역할을 정의합니다

## 개요

```text
CREATE GROUP name [ [ WITH ] option [ ... ] ]

where option can be:

      SUPERUSER | NOSUPERUSER
    | CREATEDB | NOCREATEDB
    | CREATEROLE | NOCREATEROLE
    | INHERIT | NOINHERIT
    | LOGIN | NOLOGIN
    | REPLICATION | NOREPLICATION
    | BYPASSRLS | NOBYPASSRLS
    | CONNECTION LIMIT connlimit
    | [ ENCRYPTED ] PASSWORD 'password' | PASSWORD NULL
    | VALID UNTIL 'timestamp'
    | IN ROLE role_name [, ...]
    | ROLE role_name [, ...]
    | ADMIN role_name [, ...]
    | SYSID uid
```

## 설명

`CREATE GROUP`은 이제 [CREATE ROLE](sql-createrole.md)의 별칭입니다.

## 호환성

SQL 표준에는 `CREATE GROUP` 문이 없습니다.

## 함께 보기

-   [CREATE ROLE](sql-createrole.md)
