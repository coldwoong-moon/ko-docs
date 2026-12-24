<!-- 원문: https://www.postgresql.org/docs/19/view-pg-policies.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.16. `pg_policies` {#VIEW-PG-POLICIES}

`pg_policies` 뷰는 데이터베이스의 각 행 수준 보안 정책에 관한 유용한 정보에 접근할 수 있게 해 줍니다.

**표 53.16. `pg_policies` 열**

| 열 타입<br>설명 |
| --- |
| `schemaname name` ([`pg_namespace`](https://www.postgresql.org/docs/19/catalog-pg-namespace.html).`nspname` 참조)<br>정책이 있는 테이블이 들어 있는 스키마의 이름입니다 |
| `tablename name` ([`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relname` 참조)<br>정책이 있는 테이블의 이름입니다 |
| `policyname name` ([`pg_policy`](https://www.postgresql.org/docs/19/catalog-pg-policy.html).`polname` 참조)<br>정책의 이름입니다 |
| `permissive text`<br>정책이 허용적인지 제한적인지 여부입니다 |
| `roles name[]`<br>이 정책이 적용되는 역할입니다 |
| `cmd text`<br>정책이 적용되는 명령 유형입니다 |
| `qual text`<br>이 정책이 적용되는 쿼리의 보안 장벽 한정 조건에 추가되는 표현식입니다 |
| `with_check text`<br>이 테이블에 행을 추가하려고 시도하는 쿼리의 WITH CHECK 한정 조건에 추가되는 표현식입니다 |
