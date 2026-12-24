<!-- 원문: https://www.postgresql.org/docs/19/infoschema-enabled-roles.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.25. `enabled_roles` {#INFOSCHEMA-ENABLED-ROLES}

`enabled_roles` 뷰는 현재 "활성화된 역할"을 식별합니다. 활성화된 역할은 현재 사용자와, 자동 상속으로 활성화된 역할에 부여된 모든 역할로 재귀적으로 정의됩니다. 즉 현재 사용자가 직접 또는 간접적으로 자동 상속되는 멤버십을 가진 모든 역할입니다.

권한 검사에는 "적용 가능한 역할"의 집합이 적용되며, 이는 활성화된 역할의 집합보다 넓을 수 있습니다. 따라서 일반적으로 이 뷰 대신 `applicable_roles` 뷰를 사용하는 것이 더 좋습니다. `applicable_roles` 뷰에 관한 자세한 내용은 [35.5절](infoschema-applicable-roles.md)을 참고하세요.

**표 35.23. `enabled_roles` 열**

| 열 타입<br>설명 |
| --- |
| `role_name sql_identifier`<br>역할의 이름입니다 |
