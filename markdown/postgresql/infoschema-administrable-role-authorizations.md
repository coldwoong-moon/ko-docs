<!-- 원문: https://www.postgresql.org/docs/19/infoschema-administrable-role-authorizations.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.4. `administrable_role_​authorizations` {#INFOSCHEMA-ADMINISTRABLE-ROLE-AUTHORIZATIONS}

`administrable_role_authorizations` 뷰는 현재 사용자가 admin 옵션을 가진 모든 역할을 식별합니다.

**표 35.2. `administrable_role_authorizations` 열**

| 열 타입<br>설명 |
| --- |
| `grantee sql_identifier`<br>이 역할 멤버십을 부여받은 역할의 이름입니다(현재 사용자이거나, 중첩된 역할 멤버십의 경우 다른 역할일 수 있음) |
| `role_name sql_identifier`<br>역할의 이름입니다 |
| `is_grantable yes_or_no`<br>항상 `YES`입니다 |
