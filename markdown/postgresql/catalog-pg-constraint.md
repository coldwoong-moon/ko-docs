<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-constraint.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.13. `pg_constraint` {#CATALOG-PG-CONSTRAINT}

`pg_constraint` 카탈로그는 테이블의 체크, not-null, 기본 키, 고유, 외래 키, 배제 제약 조건을 저장합니다. (열 제약 조건은 특별하게 취급하지 않습니다. 모든 열 제약 조건은 어떤 테이블 제약 조건과 동등합니다.)

([`CREATE CONSTRAINT TRIGGER`](sql-createtrigger.md)로 생성한) 사용자 정의 제약 조건 트리거도 이 테이블에 항목을 만듭니다.

도메인의 체크 제약 조건도 여기에 저장됩니다.

**표 52.13. `pg_constraint` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `conname name`<br>제약 조건 이름입니다(반드시 고유하지는 않습니다!) |
| `connamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 제약 조건이 들어 있는 네임스페이스의 OID입니다 |
| `contype char`<br>`c` = 체크 제약 조건, `f` = 외래 키 제약 조건, `n` = not-null 제약 조건, `p` = 기본 키 제약 조건, `u` = 고유 제약 조건, `t` = 제약 조건 트리거, `x` = 배제 제약 조건입니다 |
| `condeferrable bool`<br>제약 조건이 지연 가능한지 여부입니다 |
| `condeferred bool`<br>제약 조건이 기본적으로 지연되는지 여부입니다 |
| `conenforced bool`<br>제약 조건이 강제되는지 여부입니다 |
| `convalidated bool`<br>제약 조건이 검증되었는지 여부입니다 |
| `conrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 제약 조건이 있는 테이블이며, 테이블 제약 조건이 아니면 0입니다 |
| `contypid oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>이 제약 조건이 있는 도메인이며, 도메인 제약 조건이 아니면 0입니다 |
| `conindid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>고유, 기본 키, 외래 키, 배제 제약 조건이면 이 제약 조건을 지원하는 인덱스이고, 그렇지 않으면 0입니다 |
| `conparentid oid` ([`pg_constraint`](#).`oid` 참조)<br>파티션의 제약 조건이면 부모 파티션된 테이블의 해당 제약 조건이고, 그렇지 않으면 0입니다 |
| `confrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>외래 키이면 참조되는 테이블이고, 그렇지 않으면 0입니다 |
| `confupdtype char`<br>외래 키 갱신 동작 코드입니다. `a` = 동작 없음, `r` = 제한, `c` = 연쇄, `n` = null로 설정, `d` = 기본값으로 설정입니다 |
| `confdeltype char`<br>외래 키 삭제 동작 코드입니다. `a` = 동작 없음, `r` = 제한, `c` = 연쇄, `n` = null로 설정, `d` = 기본값으로 설정입니다 |
| `confmatchtype char`<br>외래 키 일치 유형입니다. `f` = 전체, `p` = 부분, `s` = 단순입니다 |
| `conislocal bool`<br>이 제약 조건은 릴레이션에 로컬로 정의되어 있습니다. 제약 조건은 로컬로 정의되면서 동시에 상속될 수 있다는 점에 유의하세요. |
| `coninhcount int2`<br>이 제약 조건이 가진 직접 상속 조상의 수입니다. 조상의 수가 0이 아닌 제약 조건은 삭제하거나 이름을 바꿀 수 없습니다. |
| `connoinherit bool`<br>이 제약 조건은 릴레이션에 로컬로 정의되어 있습니다. 상속할 수 없는 제약 조건입니다. |
| `conperiod bool`<br>이 제약 조건은 `WITHOUT OVERLAPS`(기본 키와 고유 제약 조건의 경우) 또는 `PERIOD`(외래 키의 경우)로 정의되어 있습니다. |
| `conkey int2[]` ([`pg_attribute`](catalog-pg-attribute.md).`attnum` 참조)<br>테이블 제약 조건이면(외래 키는 포함하지만 제약 조건 트리거는 제외) 제약되는 열의 목록입니다 |
| `confkey int2[]` ([`pg_attribute`](catalog-pg-attribute.md).`attnum` 참조)<br>외래 키이면 참조되는 열의 목록입니다 |
| `conpfeqop oid[]` ([`pg_operator`](catalog-pg-operator.md).`oid` 참조)<br>외래 키이면 PK = FK 비교에 사용할 등호 연산자의 목록입니다 |
| `conppeqop oid[]` ([`pg_operator`](catalog-pg-operator.md).`oid` 참조)<br>외래 키이면 PK = PK 비교에 사용할 등호 연산자의 목록입니다 |
| `conffeqop oid[]` ([`pg_operator`](catalog-pg-operator.md).`oid` 참조)<br>외래 키이면 FK = FK 비교에 사용할 등호 연산자의 목록입니다 |
| `confdelsetcols int2[]` ([`pg_attribute`](catalog-pg-attribute.md).`attnum` 참조)<br>삭제 동작이 `SET NULL` 또는 `SET DEFAULT`인 외래 키이면 갱신될 열입니다. null이면 참조하는 모든 열이 갱신됩니다. |
| `conexclop oid[]` ([`pg_operator`](catalog-pg-operator.md).`oid` 참조)<br>배제 제약 조건이거나 `WITHOUT OVERLAPS` 기본 키/고유 제약 조건이면 열별 배제 연산자의 목록입니다. |
| `conbin pg_node_tree`<br>체크 제약 조건이면 표현식의 내부 표현입니다. (체크 제약 조건의 정의를 추출할 때는 `pg_get_constraintdef()`를 사용하는 것이 좋습니다.) |

배제 제약 조건의 경우 `conkey`는 단순 열 참조인 제약 조건 요소에만 유용합니다. 다른 경우에는 `conkey`에 0이 나타나며, 제약되는 표현식을 알아내려면 연결된 인덱스를 참조해야 합니다. (따라서 `conkey`의 내용은 인덱스에 대한 [`pg_index`](catalog-pg-index.md).`indkey`와 같습니다.)

!!! note "Note"

    `pg_class.relchecks`는 이 테이블에서 각 릴레이션에 대해 발견되는 체크 제약 조건 항목의 수와 일치해야 합니다.
