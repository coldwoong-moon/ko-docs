<!-- 원문: https://www.postgresql.org/docs/19/infoschema-applicable-roles.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.5. `applicable_roles` {#INFOSCHEMA-APPLICABLE-ROLES}

`applicable_roles` 뷰는 현재 사용자가 권한을 사용할 수 있는 모든 역할을 식별합니다. 이는 현재 사용자에서 해당 역할까지 이어지는 역할 부여의 사슬이 있다는 의미입니다. 현재 사용자 자신도 적용 가능한 역할입니다. 적용 가능한 역할의 집합은 일반적으로 권한 검사에 사용됩니다.

**표 35.3. `applicable_roles` 열**

| 열 타입<br>설명 |
| --- |
| `grantee sql_identifier`<br>이 역할 멤버십을 부여받은 역할의 이름입니다(현재 사용자이거나, 중첩된 역할 멤버십의 경우 다른 역할일 수 있음) |
| `role_name sql_identifier`<br>역할의 이름입니다 |
| `is_grantable yes_or_no`<br>피부여자가 그 역할에 대한 admin 옵션을 가지면 `YES`, 그렇지 않으면 `NO`입니다 |
