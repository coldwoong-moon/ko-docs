<!-- 원문: https://www.postgresql.org/docs/19/sql-dropuser.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP USER {#SQL-DROPUSER}

DROP USER: 데이터베이스 역할을 제거합니다

## 개요

```text
DROP USER [ IF EXISTS ] name [, ...]
```

## 설명

`DROP USER`는 단순히 [`DROP ROLE`](sql-droprole.md)의 다른 표기입니다.

## 호환성

`DROP USER` 문은 PostgreSQL 확장입니다. SQL 표준은 사용자의 정의를 구현에 맡깁니다.

## 함께 보기

-   [DROP ROLE](sql-droprole.md)
