<!-- 원문: https://www.postgresql.org/docs/19/view-pg-group.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.10. `pg_group` {#VIEW-PG-GROUP}

`pg_group` 뷰는 하위 호환성을 위해 존재합니다. 이 뷰는 PostgreSQL 버전 8.1 이전에 존재하던 카탈로그를 에뮬레이션합니다. `rolcanlogin`으로 표시되지 않은 모든 역할의 이름과 멤버를 보여 주며, 이는 그룹으로 사용되는 역할 집합의 근사치입니다.

**표 53.10. `pg_group` 열**

| 열 타입<br>설명 |
| --- |
| `groname name` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`rolname` 참조)<br>그룹의 이름입니다 |
| `grosysid oid` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`oid` 참조)<br>이 그룹의 ID입니다 |
| `grolist oid[]` ([`pg_authid`](https://www.postgresql.org/docs/19/catalog-pg-authid.html).`oid` 참조)<br>이 그룹에 속한 역할의 ID가 들어 있는 배열입니다 |
