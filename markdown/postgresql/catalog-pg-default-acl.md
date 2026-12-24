<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-default-acl.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.17. `pg_default_acl` {#CATALOG-PG-DEFAULT-ACL}

`pg_default_acl` 카탈로그는 새로 생성되는 객체에 할당할 초기 권한을 저장합니다.

**표 52.17. `pg_default_acl` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `defaclrole oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>이 항목과 연결된 역할의 OID입니다 |
| `defaclnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 항목과 연결된 네임스페이스의 OID이며, 없으면 0입니다 |
| `defaclobjtype char`<br>이 항목이 적용되는 객체의 유형입니다. `r` = 릴레이션(테이블, 뷰), `S` = 시퀀스, `f` = 함수, `T` = 타입, `n` = 스키마, `L` = 대형 객체입니다 |
| `defaclacl aclitem[]`<br>이 유형의 객체가 생성될 때 가져야 하는 접근 권한입니다 |

`pg_default_acl` 항목은 지정된 사용자에게 속한 객체에 할당할 초기 권한을 보여 줍니다. 현재 두 가지 유형의 항목이 있습니다. `defaclnamespace` = 0인 "전역" 항목과 특정 스키마를 참조하는 "스키마별" 항목입니다. 전역 항목이 있으면 그 객체 유형에 대해 하드코딩된 일반적인 기본 권한을 *재정의합니다*. 스키마별 항목이 있으면 전역 또는 하드코딩된 기본 권한에 *추가할* 권한을 나타냅니다.

다른 카탈로그의 ACL 항목이 null이면 그 순간 `pg_default_acl`에 있는 내용이 *아니라* 그 객체의 하드코딩된 기본 권한을 나타내는 것으로 간주한다는 점에 유의하세요. `pg_default_acl`은 객체를 생성할 때만 참조됩니다.
