<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-parameter-acl.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.36. `pg_parameter_acl` {#CATALOG-PG-PARAMETER-ACL}

`pg_parameter_acl` 카탈로그는 하나 이상의 역할에 권한이 부여된 구성 매개변수를 기록합니다. 기본 권한을 가진 매개변수에 대해서는 항목을 만들지 않습니다.

대부분의 시스템 카탈로그와 달리 `pg_parameter_acl`은 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_parameter_acl` 사본이 하나만 있습니다.

**표 52.36. `pg_parameter_acl` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `parname text`<br>권한이 부여된 구성 매개변수의 이름입니다 |
| `paracl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |
