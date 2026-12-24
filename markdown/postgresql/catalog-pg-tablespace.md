<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-tablespace.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.56. `pg_tablespace` {#CATALOG-PG-TABLESPACE}

`pg_tablespace` 카탈로그는 사용할 수 있는 테이블스페이스에 대한 정보를 저장합니다. 디스크 레이아웃 관리를 돕기 위해 테이블을 특정 테이블스페이스에 배치할 수 있습니다.

대부분의 시스템 카탈로그와 달리 `pg_tablespace`는 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_tablespace` 사본이 하나만 있습니다.

**표 52.56. `pg_tablespace` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `spcname name`<br>테이블스페이스 이름입니다 |
| `spcowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>테이블스페이스의 소유자이며, 보통 테이블스페이스를 생성한 사용자입니다 |
| `spcacl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |
| `spcoptions text[]`<br>"keyword=value" 문자열로 된 테이블스페이스 수준 옵션입니다 |
