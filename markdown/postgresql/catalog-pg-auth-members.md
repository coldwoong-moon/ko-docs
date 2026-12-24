<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-auth-members.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.9. `pg_auth_members` {#CATALOG-PG-AUTH-MEMBERS}

`pg_auth_members` 카탈로그는 역할 사이의 멤버십 관계를 보여 줍니다. 순환하지 않는 관계 집합이면 무엇이든 허용됩니다.

사용자 식별 정보는 클러스터 전체에 적용되므로 `pg_auth_members`는 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_auth_members` 사본이 하나만 있습니다.

**표 52.9. `pg_auth_members` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `roleid oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>멤버가 있는 역할의 ID입니다 |
| `member oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>`roleid`의 멤버인 역할의 ID입니다 |
| `grantor oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>이 멤버십을 부여한 역할의 ID입니다 |
| `admin_option bool`<br>`member`가 `roleid`의 멤버십을 다른 역할에 부여할 수 있으면 true입니다 |
| `inherit_option bool`<br>멤버가 부여된 역할의 권한을 자동으로 상속하면 true입니다 |
| `set_option bool`<br>멤버가 부여된 역할로 [`SET ROLE`](sql-set-role.md)을 할 수 있으면 true입니다 |
