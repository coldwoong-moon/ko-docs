<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-seclabel.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.46. `pg_seclabel` {#CATALOG-PG-SECLABEL}

`pg_seclabel` 카탈로그는 데이터베이스 객체의 보안 레이블을 저장합니다. 보안 레이블은 [`SECURITY LABEL`](sql-security-label.md) 명령으로 조작할 수 있습니다. 보안 레이블을 더 쉽게 보는 방법은 [53.25절](view-pg-seclabels.md)을 참고하세요.

데이터베이스 클러스터 전체에서 공유되는 데이터베이스 객체의 보안 레이블에 대해 비슷한 기능을 수행하는 [`pg_shseclabel`](catalog-pg-shseclabel.md)도 참고하세요.

**표 52.46. `pg_seclabel` 열**

| 열 타입<br>설명 |
| --- |
| `objoid oid` (모든 OID 열 참조)<br>이 보안 레이블이 해당하는 객체의 OID입니다 |
| `classoid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 객체가 나타나는 시스템 카탈로그의 OID입니다 |
| `objsubid int4`<br>테이블 열에 대한 보안 레이블이면 열 번호입니다(`objoid`와 `classoid`는 테이블 자체를 가리킵니다). 다른 모든 객체 유형의 경우 이 열은 0입니다. |
| `provider text`<br>이 레이블과 연관된 레이블 제공자입니다. |
| `label text`<br>이 객체에 적용된 보안 레이블입니다. |
