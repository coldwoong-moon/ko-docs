<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-class.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.11. `pg_class` {#CATALOG-PG-CLASS}

`pg_class` 카탈로그는 테이블과, 열이 있거나 다른 면에서 테이블과 비슷한 객체를 설명합니다. 여기에는 인덱스([`pg_index`](catalog-pg-index.md)도 참고), 시퀀스([`pg_sequence`](catalog-pg-sequence.md)도 참고), 뷰, 구체화된 뷰, 복합 타입, TOAST 테이블이 포함됩니다. `relkind`를 참고하세요. 아래에서 이 모든 종류의 객체를 의미할 때는 "릴레이션"이라고 합니다. `pg_class`의 모든 열이 모든 종류의 릴레이션에 의미가 있는 것은 아닙니다.

**표 52.11. `pg_class` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `relname name`<br>테이블, 인덱스, 뷰 등의 이름입니다 |
| `relnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 릴레이션이 들어 있는 네임스페이스의 OID입니다 |
| `reltype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>이 테이블의 행 타입에 해당하는 데이터 타입이 있으면 그 OID입니다. `pg_type` 항목이 없는 인덱스, 시퀀스, TOAST 테이블에서는 0입니다 |
| `reloftype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>타입 지정 테이블이면 기반 복합 타입의 OID이고, 다른 모든 릴레이션에서는 0입니다 |
| `relowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>릴레이션의 소유자입니다 |
| `relam oid` ([`pg_am`](catalog-pg-am.md).`oid` 참조)<br>이 테이블이나 인덱스에 접근하는 데 사용되는 접근 메서드입니다. 릴레이션이 시퀀스이거나 디스크 파일이 없으면 의미가 없습니다. 다만 파티션된 테이블은 예외로, 이 값이 설정되어 있으면 생성 명령에 접근 메서드를 지정하지 않고 생성한 파티션에 사용할 접근 메서드를 결정할 때 `default_table_access_method`보다 우선합니다. |
| `relfilenode oid`<br>이 릴레이션의 디스크 파일 이름입니다. 0은 디스크 파일 이름이 저수준 상태에 의해 결정되는 "매핑된" 릴레이션임을 의미합니다 |
| `reltablespace oid`([`pg_tablespace`](catalog-pg-tablespace.md).`oid`를 참조)<br>이 릴레이션이 저장된 테이블스페이스입니다. 0이면 데이터베이스의 기본 테이블스페이스를 의미합니다. 릴레이션에 디스크 파일이 없으면 의미가 없습니다. 다만 파티션된 테이블은 예외로, 생성 명령에 테이블스페이스를 지정하지 않은 경우 파티션이 생성될 테이블스페이스입니다. |
| `relpages int4`<br>이 테이블의 디스크 표현 크기를 페이지(크기 `BLCKSZ`) 단위로 나타낸 것입니다. 플래너가 사용하는 추정치일 뿐입니다. [`VACUUM`](sql-vacuum.md), [`ANALYZE`](sql-analyze.md)와 [`CREATE INDEX`](sql-createindex.md) 같은 일부 DDL 명령이 갱신합니다. |
| `reltuples float4`<br>테이블에 있는 살아 있는 행의 수입니다. 플래너가 사용하는 추정치일 뿐입니다. [`VACUUM`](sql-vacuum.md), [`ANALYZE`](sql-analyze.md)와 [`CREATE INDEX`](sql-createindex.md) 같은 일부 DDL 명령이 갱신합니다. 테이블이 아직 한 번도 vacuum되거나 분석되지 않았으면 `reltuples`에는 행 수를 알 수 없음을 나타내는 `-1`이 들어 있습니다. |
| `relallvisible int4`<br>테이블의 가시성 맵에 전체 가시(all-visible)로 표시된 페이지의 수입니다. 플래너가 사용하는 추정치일 뿐입니다. [`VACUUM`](sql-vacuum.md), [`ANALYZE`](sql-analyze.md)와 [`CREATE INDEX`](sql-createindex.md) 같은 일부 DDL 명령이 갱신합니다. |
| `relallfrozen int4`<br>테이블의 가시성 맵에 전체 동결(all-frozen)로 표시된 페이지의 수입니다. autovacuum을 트리거하는 데 사용되는 추정치일 뿐입니다. `relallvisible`과 함께 수동 vacuum을 예약하고 [vacuum의 동결 동작](runtime-config-vacuum.md#RUNTIME-CONFIG-VACUUM-FREEZING)을 튜닝하는 데에도 사용할 수 있습니다. [`VACUUM`](sql-vacuum.md), [`ANALYZE`](sql-analyze.md)와 [`CREATE INDEX`](sql-createindex.md) 같은 일부 DDL 명령이 갱신합니다. |
| `reltoastrelid oid` ([`pg_class`](#).`oid` 참조)<br>이 테이블과 연결된 TOAST 테이블의 OID이며, 없으면 0입니다. TOAST 테이블은 큰 어트리뷰트를 보조 테이블에 "행 외부"로 저장합니다. |
| `relhasindex bool`<br>테이블이며 인덱스가 있거나 최근에 있었으면 true입니다 |
| `relisshared bool`<br>이 테이블을 클러스터의 모든 데이터베이스가 공유하면 true입니다. ([`pg_database`](catalog-pg-database.md) 같은) 특정 시스템 카탈로그만 공유됩니다. |
| `relpersistence char`<br>`p` = 영구 테이블/시퀀스, `u` = 로그되지 않는 테이블/시퀀스, `t` = 임시 테이블/시퀀스입니다 |
| `relkind char`<br>`r` = 일반 테이블, `i` = 인덱스, `S` = 시퀀스, `t` = TOAST 테이블, `v` = 뷰, `m` = 구체화된 뷰, `c` = 복합 타입, `f` = 외부 테이블, `p` = 파티션된 테이블, `I` = 파티션된 인덱스입니다 |
| `relnatts int2`<br>릴레이션에 있는 사용자 열의 수입니다(시스템 열은 세지 않음). [`pg_attribute`](catalog-pg-attribute.md)에 이 수만큼의 해당 항목이 있어야 합니다. `pg_attribute.attnum`도 참고하세요. |
| `relchecks int2`<br>테이블에 있는 `CHECK` 제약 조건의 수입니다. [`pg_constraint`](catalog-pg-constraint.md) 카탈로그를 참고하세요 |
| `relhasrules bool`<br>테이블에 규칙이 있으면(또는 있었으면) true입니다. [`pg_rewrite`](catalog-pg-rewrite.md) 카탈로그를 참고하세요 |
| `relhastriggers bool`<br>테이블에 트리거가 있으면(또는 있었으면) true입니다. [`pg_trigger`](catalog-pg-trigger.md) 카탈로그를 참고하세요 |
| `relhassubclass bool`<br>테이블이나 인덱스에 상속 자식이나 파티션이 있으면(또는 있었으면) true입니다 |
| `relrowsecurity bool`<br>테이블에 행 수준 보안이 활성화되어 있으면 true입니다. [`pg_policy`](catalog-pg-policy.md) 카탈로그를 참고하세요 |
| `relforcerowsecurity bool`<br>행 수준 보안이 (활성화되었을 때) 테이블 소유자에게도 적용되면 true입니다. [`pg_policy`](catalog-pg-policy.md) 카탈로그를 참고하세요 |
| `relispopulated bool`<br>릴레이션이 채워져 있으면 true입니다(일부 구체화된 뷰를 제외한 모든 릴레이션에서 true입니다) |
| `relreplident char`<br>행의 "복제 식별자"를 구성하는 데 사용되는 열입니다. `d` = 기본값(기본 키가 있으면 기본 키), `n` = 없음, `f` = 모든 열, `i` = `indisreplident`가 설정된 인덱스(사용된 인덱스가 삭제되었으면 없음과 같음)입니다 |
| `relispartition bool`<br>테이블이나 인덱스가 파티션이면 true입니다 |
| `relrewrite oid` ([`pg_class`](#).`oid` 참조)<br>테이블 재작성이 필요한 DDL 작업 중에 쓰이는 새 릴레이션의 경우 원래 릴레이션의 OID가 들어 있고, 그렇지 않으면 0입니다. 그 상태는 내부에서만 볼 수 있으며, 사용자에게 보이는 릴레이션에서 이 필드에 0이 아닌 값이 들어 있어서는 안 됩니다. |
| `relfrozenxid xid`<br>이 값 이전의 모든 트랜잭션 ID는 이 테이블에서 영구("동결된") 트랜잭션 ID로 대체되었습니다. 이는 트랜잭션 ID 랩어라운드를 막거나 `pg_xact`를 축소할 수 있도록 테이블을 vacuum해야 하는지 추적하는 데 사용됩니다. 릴레이션이 테이블이 아니면 0(`InvalidTransactionId`)입니다. |
| `relminmxid xid`<br>이 값 이전의 모든 멀티트랜잭션 ID는 이 테이블에서 트랜잭션 ID로 대체되었습니다. 이는 멀티트랜잭션 ID 랩어라운드를 막거나 `pg_multixact`를 축소할 수 있도록 테이블을 vacuum해야 하는지 추적하는 데 사용됩니다. 릴레이션이 테이블이 아니면 0(`InvalidMultiXactId`)입니다. |
| `relacl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |
| `reloptions text[]`<br>"keyword=value" 문자열로 된 접근 메서드별 옵션입니다 |
| `relpartbound pg_node_tree`<br>테이블이 파티션이면(`relispartition` 참고) 파티션 경계의 내부 표현입니다 |

`pg_class`의 불리언 플래그 중 여러 개는 지연 방식으로 유지됩니다. 즉 올바른 상태가 true이면 true임이 보장되지만, 조건이 더 이상 참이 아니게 되었을 때 즉시 false로 재설정되지 않을 수 있습니다. 예를 들어 `relhasindex`는 [`CREATE INDEX`](sql-createindex.md)가 설정하지만, [`DROP INDEX`](sql-dropindex.md)가 지우는 일은 없습니다. 대신 [`VACUUM`](sql-vacuum.md)이 테이블에 인덱스가 없음을 발견하면 `relhasindex`를 지웁니다. 이 방식은 경쟁 상태를 피하고 동시성을 향상시킵니다.
