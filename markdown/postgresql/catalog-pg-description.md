<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-description.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.19. `pg_description` {#CATALOG-PG-DESCRIPTION}

`pg_description` 카탈로그는 각 데이터베이스 객체에 대한 선택적 설명(주석)을 저장합니다. 설명은 [`COMMENT`](sql-comment.md) 명령으로 조작하고 psql의 `\d` 명령으로 볼 수 있습니다. 많은 내장 시스템 객체의 설명이 `pg_description`의 초기 내용에 제공됩니다.

데이터베이스 클러스터 전체에서 공유되는 객체와 관련된 설명에 대해 비슷한 기능을 수행하는 [`pg_shdescription`](catalog-pg-shdescription.md)도 참고하세요.

**표 52.19. `pg_description` 열**

| 열 타입<br>설명 |
| --- |
| `objoid oid` (모든 OID 열 참조)<br>이 설명이 해당하는 객체의 OID입니다 |
| `classoid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 객체가 나타나는 시스템 카탈로그의 OID입니다 |
| `objsubid int4`<br>테이블 열에 대한 주석이면 열 번호입니다(`objoid`와 `classoid`는 테이블 자체를 참조합니다). 다른 모든 객체 유형에서 이 열은 0입니다. |
| `description text`<br>이 객체의 설명 역할을 하는 임의의 텍스트입니다 |
