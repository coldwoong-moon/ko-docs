<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-index.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.26. `pg_index` {#CATALOG-PG-INDEX}

`pg_index` 카탈로그에는 인덱스에 대한 정보의 일부가 들어 있습니다. 나머지는 대부분 [`pg_class`](catalog-pg-class.md)에 있습니다.

**표 52.26. `pg_index` 열**

| 열 타입<br>설명 |
| --- |
| `indexrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 인덱스에 대한 [`pg_class`](catalog-pg-class.md) 항목의 OID입니다 |
| `indrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>이 인덱스가 속한 테이블에 대한 [`pg_class`](catalog-pg-class.md) 항목의 OID입니다 |
| `indnatts int2`<br>인덱스에 있는 열의 총수입니다(`pg_class.relnatts`와 중복됨). 이 수에는 키 어트리뷰트와 포함된 어트리뷰트가 모두 포함됩니다 |
| `indnkeyatts int2`<br>인덱스에 있는 *키 열*의 수입니다. 단순히 저장되기만 하고 인덱스 의미론에 참여하지 않는 *포함된 열*은 세지 않습니다 |
| `indisunique bool`<br>true이면 고유 인덱스입니다 |
| `indnullsnotdistinct bool`<br>이 값은 고유 인덱스에만 사용됩니다. false이면 이 고유 인덱스는 null 값을 서로 다른 것으로 간주합니다(따라서 인덱스의 한 열에 여러 null 값이 들어갈 수 있으며, 이것이 PostgreSQL의 기본 동작입니다). true이면 null 값을 같은 것으로 간주합니다(따라서 인덱스의 한 열에 null 값이 하나만 들어갈 수 있습니다). |
| `indisprimary bool`<br>true이면 이 인덱스는 테이블의 기본 키를 나타냅니다(이 값이 true이면 `indisunique`는 항상 true여야 합니다) |
| `indisexclusion bool`<br>true이면 이 인덱스는 배제 제약 조건을 지원합니다 |
| `indimmediate bool`<br>true이면 삽입 즉시 고유성 검사가 적용됩니다(`indisunique`가 true가 아니면 관련 없음) |
| `indisclustered bool`<br>true이면 테이블이 마지막으로 이 인덱스를 기준으로 클러스터링되었습니다 |
| `indisvalid bool`<br>true이면 인덱스는 현재 쿼리에 유효합니다. false는 인덱스가 불완전할 수 있음을 의미합니다. [`INSERT`](sql-insert.md)/[`UPDATE`](sql-update.md) 작업으로 여전히 수정되어야 하지만 쿼리에 안전하게 사용할 수는 없습니다. 고유 인덱스라면 고유성 프로퍼티도 참이라고 보장되지 않습니다. |
| `indcheckxmin bool`<br>true이면 이 `pg_index` 행의 `xmin`이 쿼리의 `TransactionXmin` 이벤트 지평선보다 아래가 될 때까지 쿼리가 인덱스를 사용해서는 안 됩니다. 쿼리가 볼 수 있는 호환되지 않는 행이 있는 깨진 [HOT 체인](storage-hot.md)이 테이블에 들어 있을 수 있기 때문입니다 |
| `indisready bool`<br>true이면 인덱스는 현재 삽입할 준비가 되어 있습니다. false는 [`INSERT`](sql-insert.md)/[`UPDATE`](sql-update.md) 작업이 인덱스를 무시해야 함을 의미합니다. |
| `indislive bool`<br>false이면 인덱스가 삭제되는 중이며, (HOT 안전성 결정을 포함한) 모든 목적에서 무시해야 합니다 |
| `indisreplident bool`<br>true이면 이 인덱스는 [`ALTER TABLE ... REPLICA IDENTITY USING INDEX ...`](sql-altertable.md#SQL-ALTERTABLE-REPLICA-IDENTITY)를 사용하여 "복제 식별자"로 선택되었습니다 |
| `indkey int2vector` ([`pg_attribute`](catalog-pg-attribute.md).`attnum` 참조)<br>이 인덱스가 어떤 테이블 열을 인덱싱하는지 나타내는 `indnatts`개 값의 배열입니다. 예를 들어 값 `1 3`은 첫 번째와 세 번째 테이블 열이 인덱스 항목을 구성함을 의미합니다. 키 열이 키가 아닌(포함된) 열보다 먼저 옵니다. 이 배열의 0은 해당 인덱스 어트리뷰트가 단순 열 참조가 아니라 테이블 열에 대한 표현식임을 나타냅니다. |
| `indcollation oidvector` ([`pg_collation`](catalog-pg-collation.md).`oid` 참조)<br>인덱스 키의 각 열(`indnkeyatts`개 값)에 대해, 인덱스에 사용할 콜레이션의 OID가 들어 있으며, 열이 콜레이션 가능한 데이터 타입이 아니면 0입니다. |
| `indclass oidvector` ([`pg_opclass`](catalog-pg-opclass.md).`oid` 참조)<br>인덱스 키의 각 열(`indnkeyatts`개 값)에 대해, 사용할 연산자 클래스의 OID가 들어 있습니다. 자세한 내용은 [`pg_opclass`](catalog-pg-opclass.md)를 참고하세요. |
| `indoption int2vector`<br>열별 플래그 비트를 저장하는 `indnkeyatts`개 값의 배열입니다. 비트의 의미는 인덱스의 접근 메서드가 정의합니다. |
| `indexprs pg_node_tree`<br>단순 열 참조가 아닌 인덱스 어트리뷰트의 표현식 트리(`nodeToString()` 표현)입니다. `indkey`의 0 항목마다 요소가 하나씩 있는 목록입니다. 모든 인덱스 어트리뷰트가 단순 참조이면 null입니다. |
| `indpred pg_node_tree`<br>부분 인덱스 술어의 표현식 트리(`nodeToString()` 표현)입니다. 부분 인덱스가 아니면 null입니다. |
