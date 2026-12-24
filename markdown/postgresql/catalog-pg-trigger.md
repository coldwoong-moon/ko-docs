<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-trigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.58. `pg_trigger` {#CATALOG-PG-TRIGGER}

`pg_trigger` 카탈로그는 테이블과 뷰의 트리거를 저장합니다. 자세한 내용은 [CREATE TRIGGER](sql-createtrigger.md)를 참고하세요.

**표 52.58. `pg_trigger` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `tgrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 트리거가 있는 테이블입니다 |
| `tgparentid oid` ([`pg_trigger`](#).`oid` 참조)<br>이 트리거가 복제된 원본인 부모 트리거이며(파티션을 생성하거나 파티션된 테이블에 연결할 때 일어남), 복제본이 아니면 0입니다 |
| `tgname name`<br>트리거 이름입니다(같은 테이블의 트리거 사이에서 고유해야 함) |
| `tgfoid oid` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>호출할 함수입니다 |
| `tgtype int2`<br>트리거 발동 조건을 식별하는 비트 마스크입니다 |
| `tgenabled char`<br>트리거가 어떤 [session_replication_role](runtime-config-client.md#GUC-SESSION-REPLICATION-ROLE) 모드에서 발동되는지 제어합니다. `O` = 트리거가 "origin"과 "local" 모드에서 발동됨, `D` = 트리거가 비활성화됨, `R` = 트리거가 "replica" 모드에서 발동됨, `A` = 트리거가 항상 발동됨입니다. |
| `tgisinternal bool`<br>트리거가 (보통 `tgconstraint`로 식별되는 제약 조건을 적용하기 위해) 내부적으로 생성되었으면 true입니다 |
| `tgconstrrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>참조 무결성 제약 조건이 참조하는 테이블입니다(트리거가 참조 무결성 제약 조건에 대한 것이 아니면 0) |
| `tgconstrindid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>고유, 기본 키, 참조 무결성, 배제 제약 조건을 지원하는 인덱스입니다(트리거가 이러한 유형의 제약 조건에 대한 것이 아니면 0) |
| `tgconstraint oid` ([`pg_constraint`](catalog-pg-constraint.md).`oid` 참조)<br>트리거와 연결된 [`pg_constraint`](catalog-pg-constraint.md) 항목입니다(트리거가 제약 조건에 대한 것이 아니면 0) |
| `tgdeferrable bool`<br>제약 조건 트리거가 지연 가능하면 true입니다 |
| `tginitdeferred bool`<br>제약 조건 트리거가 처음에 지연되는 상태이면 true입니다 |
| `tgnargs int2`<br>트리거 함수에 전달되는 인수 문자열의 수입니다 |
| `tgattr int2vector` ([`pg_attribute`](catalog-pg-attribute.md).`attnum` 참조)<br>트리거가 특정 열에 한정되면 열 번호이고, 그렇지 않으면 빈 배열입니다 |
| `tgargs bytea`<br>트리거에 전달할 인수 문자열이며, 각각 NULL로 끝납니다 |
| `tgqual pg_node_tree`<br>트리거의 `WHEN` 조건에 대한 표현식 트리(`nodeToString()` 표현)이며, 없으면 null입니다 |
| `tgoldtable name`<br>`OLD TABLE`에 대한 `REFERENCING` 절 이름이며, 없으면 null입니다 |
| `tgnewtable name`<br>`NEW TABLE`에 대한 `REFERENCING` 절 이름이며, 없으면 null입니다 |

현재 열별 트리거는 `UPDATE` 이벤트에만 지원되므로, `tgattr`은 그 이벤트 유형에만 관련이 있습니다. `tgtype`에는 다른 이벤트 유형의 비트도 들어 있을 수 있지만, 이들은 `tgattr`의 내용과 관계없이 테이블 전체에 적용되는 것으로 간주합니다.

!!! note "Note"

    `tgconstraint`가 0이 아니면 `tgconstrrelid`, `tgconstrindid`, `tgdeferrable`, `tginitdeferred`는 참조된 [`pg_constraint`](catalog-pg-constraint.md) 항목과 대체로 중복됩니다. 하지만 지연할 수 없는 트리거가 지연 가능한 제약 조건과 연결될 수 있습니다. 외래 키 제약 조건에는 지연 가능한 트리거와 지연할 수 없는 트리거가 함께 있을 수 있습니다.

!!! note "Note"

    릴레이션에 이 카탈로그의 트리거가 하나라도 있으면 `pg_class.relhastriggers`가 true여야 합니다.
