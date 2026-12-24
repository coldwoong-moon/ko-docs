<!-- 원문: https://www.postgresql.org/docs/19/sql-createuser.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE USER {#SQL-CREATEUSER}

CREATE USER: 새 데이터베이스 역할을 정의합니다

## 개요

```text
CREATE USER name [ [ WITH ] option [ ... ] ]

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

`CREATE USER`는 이제 [`CREATE ROLE`](sql-createrole.md)의 별칭입니다. 유일한 차이는 명령을 `CREATE USER`로 쓰면 기본적으로 `LOGIN`이 가정되고, `CREATE ROLE`로 쓰면 `NOLOGIN`이 가정된다는 것입니다.

## 호환성

`CREATE USER` 문은 PostgreSQL 확장입니다. SQL 표준은 사용자의 정의를 구현에 맡깁니다.

## 함께 보기

-   [CREATE ROLE](sql-createrole.md)
