<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-shdescription.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.49. `pg_shdescription` {#CATALOG-PG-SHDESCRIPTION}

`pg_shdescription` 카탈로그는 공유 데이터베이스 객체에 대한 선택적 설명(주석)을 저장합니다. 설명은 [`COMMENT`](sql-comment.md) 명령으로 조작하고 psql의 `\d` 명령으로 볼 수 있습니다.

단일 데이터베이스 안의 객체와 관련된 설명에 대해 비슷한 기능을 수행하는 [`pg_description`](catalog-pg-description.md)도 참고하세요.

대부분의 시스템 카탈로그와 달리 `pg_shdescription`은 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_shdescription` 사본이 하나만 있습니다.

**표 52.49. `pg_shdescription` 열**

| 열 타입<br>설명 |
| --- |
| `objoid oid` (모든 OID 열 참조)<br>이 설명이 해당하는 객체의 OID입니다 |
| `classoid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 객체가 나타나는 시스템 카탈로그의 OID입니다 |
| `description text`<br>이 객체의 설명 역할을 하는 임의의 텍스트입니다 |
