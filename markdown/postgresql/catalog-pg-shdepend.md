<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-shdepend.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.48. `pg_shdepend` {#CATALOG-PG-SHDEPEND}

`pg_shdepend` 카탈로그는 데이터베이스 객체와 역할 같은 공유 객체 사이의 의존 관계를 기록합니다. 이 정보를 통해 PostgreSQL은 그러한 객체를 삭제하려고 시도하기 전에 참조되지 않는지 확인할 수 있습니다.

단일 데이터베이스 안의 객체와 관련된 의존성에 대해 비슷한 기능을 수행하는 [`pg_depend`](catalog-pg-depend.md)도 참고하세요.

대부분의 시스템 카탈로그와 달리 `pg_shdepend`는 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_shdepend` 사본이 하나만 있습니다.

**표 52.48. `pg_shdepend` 열**

| 열 타입<br>설명 |
| --- |
| `dbid oid` ([`pg_database`](catalog-pg-database.md).`oid` 참조)<br>의존 객체가 있는 데이터베이스의 OID이며, 공유 객체이면 0입니다 |
| `classid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>의존 객체가 있는 시스템 카탈로그의 OID입니다 |
| `objid oid` (임의의 OID 열 참조)<br>특정 의존 객체의 OID입니다 |
| `objsubid int4`<br>테이블 열이면 열 번호입니다(`objid`와 `classid`는 테이블 자체를 참조합니다). 다른 모든 객체 유형에서 이 열은 0입니다. |
| `refclassid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>참조되는 객체가 있는 시스템 카탈로그(공유 카탈로그여야 함)의 OID입니다 |
| `refobjid oid` (모든 OID 열 참조)<br>참조되는 특정 객체의 OID입니다 |
| `deptype char`<br>이 의존 관계의 구체적인 의미론을 정의하는 코드입니다. 본문을 참고하세요 |

모든 경우에 `pg_shdepend` 항목은 의존 객체를 함께 삭제하지 않고는 참조되는 객체를 삭제할 수 없음을 나타냅니다. 하지만 `deptype`으로 식별되는 여러 하위 종류가 있습니다.

`SHARED_DEPENDENCY_OWNER` (`o`)
:   참조되는 객체(역할이어야 함)가 의존 객체의 소유자입니다.

`SHARED_DEPENDENCY_ACL` (`a`)
:   참조되는 객체(역할이어야 함)가 의존 객체의 ACL에 언급되어 있습니다. (객체의 소유자에 대해서는 어차피 `SHARED_DEPENDENCY_OWNER` 항목이 있으므로 `SHARED_DEPENDENCY_ACL` 항목을 만들지 않습니다.)

`SHARED_DEPENDENCY_INITACL` (`i`)
:   참조되는 객체(역할이어야 함)가 의존 객체에 대한 [`pg_init_privs`](catalog-pg-init-privs.md) 항목에 언급되어 있습니다.

`SHARED_DEPENDENCY_POLICY` (`r`)
:   참조되는 객체(역할이어야 함)가 의존 정책 객체의 대상으로 언급되어 있습니다.

`SHARED_DEPENDENCY_TABLESPACE` (`t`)
:   참조되는 객체(테이블스페이스여야 함)가 저장 공간이 없는 릴레이션의 테이블스페이스로 언급되어 있습니다.

앞으로 다른 종류의 의존성이 필요할 수 있습니다. 특히 현재 정의는 참조되는 객체로 역할과 테이블스페이스만 지원한다는 점에 유의하세요.

`pg_depend` 카탈로그와 마찬가지로 initdb 중에 생성되는 대부분의 객체는 "고정된(pinned)" 것으로 간주됩니다. 고정된 객체를 참조되는 객체나 의존 객체로 갖는 항목은 `pg_shdepend`에 만들지 않습니다.
