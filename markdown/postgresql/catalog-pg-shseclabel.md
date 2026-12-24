<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-shseclabel.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.50. `pg_shseclabel` {#CATALOG-PG-SHSECLABEL}

`pg_shseclabel` 카탈로그는 공유 데이터베이스 객체의 보안 레이블을 저장합니다. 보안 레이블은 [`SECURITY LABEL`](sql-security-label.md) 명령으로 조작할 수 있습니다. 보안 레이블을 더 쉽게 보는 방법은 [53.25절](view-pg-seclabels.md)을 참고하세요.

단일 데이터베이스 안의 객체와 관련된 보안 레이블에 대해 비슷한 기능을 수행하는 [`pg_seclabel`](catalog-pg-seclabel.md)도 참고하세요.

대부분의 시스템 카탈로그와 달리 `pg_shseclabel`은 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_shseclabel` 사본이 하나만 있습니다.

**표 52.50. `pg_shseclabel` 열**

| 열 타입<br>설명 |
| --- |
| `objoid oid` (모든 OID 열 참조)<br>이 보안 레이블이 해당하는 객체의 OID입니다 |
| `classoid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 객체가 나타나는 시스템 카탈로그의 OID입니다 |
| `provider text`<br>이 레이블과 연관된 레이블 제공자입니다. |
| `label text`<br>이 객체에 적용된 보안 레이블입니다. |
