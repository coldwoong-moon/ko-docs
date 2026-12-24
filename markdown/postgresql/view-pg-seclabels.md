<!-- 원문: https://www.postgresql.org/docs/19/view-pg-seclabels.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.25. `pg_seclabels` {#VIEW-PG-SECLABELS}

`pg_seclabels` 뷰는 보안 레이블에 관한 정보를 제공합니다. 이는 [`pg_seclabel`](https://www.postgresql.org/docs/19/catalog-pg-seclabel.html) 카탈로그를 더 쉽게 쿼리할 수 있게 한 버전입니다.

**표 53.25. `pg_seclabels` 열**

| 열 타입<br>설명 |
| --- |
| `objoid oid` (모든 OID 열 참조)<br>이 보안 레이블이 해당하는 객체의 OID입니다 |
| `classoid oid` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`oid` 참조)<br>이 객체가 나타나는 시스템 카탈로그의 OID입니다 |
| `objsubid int4`<br>테이블 열에 대한 보안 레이블이면 열 번호입니다(`objoid`와 `classoid`는 테이블 자체를 가리킵니다). 다른 모든 객체 유형의 경우 이 열은 0입니다. |
| `objtype text`<br>이 레이블이 적용되는 객체의 유형이며, 텍스트로 표시됩니다. |
| `objnamespace oid` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`oid` 참조)<br>해당되는 경우 이 객체의 네임스페이스 OID이며, 그렇지 않으면 NULL입니다. |
| `objname text`<br>이 레이블이 적용되는 객체의 이름이며, 텍스트로 표시됩니다. |
| `provider text` ([`pg_seclabel`](https://www.postgresql.org/docs/19/catalog-pg-seclabel.html).`provider` 참조)<br>이 레이블과 연관된 레이블 제공자입니다. |
| `label text` ([`pg_seclabel`](https://www.postgresql.org/docs/19/catalog-pg-seclabel.html).`label` 참조)<br>이 객체에 적용된 보안 레이블입니다. |
