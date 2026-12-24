<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-restrictions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.9. 제한 사항 {#LOGICAL-REPLICATION-RESTRICTIONS}

논리적 복제에는 현재 다음과 같은 제한이나 누락된 기능이 있습니다. 이들은 향후 릴리스에서 해결될 수 있습니다.

-   데이터베이스 스키마와 DDL 명령은 복제되지 않습니다. 초기 스키마는 `pg_dump --schema-only`를 사용하여 수동으로 복사할 수 있습니다. 이후의 스키마 변경은 수동으로 동기화를 유지해야 합니다. (하지만 스키마가 양쪽에서 완전히 같을 필요는 없다는 점에 유의하세요.) 운영 중인 데이터베이스에서 스키마 정의가 바뀌어도 논리적 복제는 견고합니다. 발행자에서 스키마가 변경되고 복제된 데이터가 구독자에 도착하기 시작했지만 테이블 스키마에 맞지 않으면, 스키마를 업데이트할 때까지 복제에서 오류가 발생합니다. 많은 경우 추가하는 스키마 변경을 구독자에 먼저 적용하면 간헐적인 오류를 피할 수 있습니다.

-   시퀀스의 증분 변경은 복제되지 않습니다. 시퀀스를 기반으로 하는 serial 열이나 ID 열의 데이터는 테이블의 일부로 복제되지만, 시퀀스 자체는 진행 중인 변경을 복제하지 않습니다. 구독자에서 시퀀스는 발행자에서 동기화한 마지막 값을 유지합니다. 구독자를 읽기 전용 데이터베이스로 사용한다면 일반적으로 문제가 되지 않을 것입니다. 하지만 구독자 데이터베이스로의 전환이나 장애 조치를 의도한다면 시퀀스를 최신 값으로 업데이트해야 합니다. [`ALTER SUBSCRIPTION ... REFRESH SEQUENCES`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-SEQUENCES)를 실행하거나, (아마도 `pg_dump`를 사용하여) 발행자에서 현재 데이터를 복사하거나, 테이블 자체에서 충분히 높은 값을 결정하면 됩니다. [`ALTER SUBSCRIPTION ... REFRESH SEQUENCES`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-SEQUENCES)는 이미 구독에 알려진 시퀀스만 다시 동기화한다는 점에 유의하세요([29.7절](logical-replication-sequences.md) 참고). 특히 발행자가 PostgreSQL 19 이상을 실행하고 있어야 합니다. 전환이나 장애 조치를 준비하기 위해 이 명령에 의존하기 전에, 발행자의 버전이 시퀀스 복제를 지원하는지와 관심 있는 시퀀스가 이미 구독에 알려져 있는지 확인하세요.

-   `TRUNCATE` 명령의 복제는 지원되지만, 외래 키로 연결된 테이블 그룹을 비울 때는 약간의 주의가 필요합니다. 비우기 동작을 복제할 때 구독자는, 명시적으로 지정했거나 `CASCADE`를 통해 암시적으로 수집되어 발행자에서 비워진 것과 같은 테이블 그룹에서 구독에 속하지 않는 테이블을 뺀 것을 비웁니다. 영향을 받는 모든 테이블이 같은 구독에 속하면 올바르게 작동합니다. 하지만 구독자에서 비울 일부 테이블에 같은 구독(또는 어떤 구독)에도 속하지 않는 테이블과의 외래 키 연결이 있으면, 구독자에서 비우기 동작을 적용하는 것이 실패합니다.

-   대형 객체([33장](https://www.postgresql.org/docs/19/largeobjects.html) 참고)는 복제되지 않습니다. 데이터를 일반 테이블에 저장하는 것 외에는 해결 방법이 없습니다.

-   복제는 파티션된 테이블을 포함한 테이블에서만 지원됩니다. 뷰, 구체화된 뷰, 외부 테이블 같은 다른 유형의 릴레이션을 복제하려고 하면 오류가 발생합니다.

-   파티션된 테이블 사이에서 복제할 때 실제 복제는 기본적으로 발행자의 리프 파티션에서 시작되므로, 발행자의 파티션이 구독자에도 유효한 대상 테이블로 존재해야 합니다. (대상 테이블은 그 자체가 리프 파티션이거나, 더 하위 파티션으로 나뉘어 있거나, 독립된 테이블일 수도 있습니다.) 발행물은 변경이 실제로 시작된 개별 리프 파티션 대신 파티션된 루트 테이블의 ID와 스키마를 사용하여 변경을 복제하도록 지정할 수도 있습니다(`CREATE PUBLICATION`의 [`publish_via_partition_root`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH-VIA-PARTITION-ROOT) 매개변수 참고).

-   발행된 테이블에 [`REPLICA IDENTITY FULL`](sql-altertable.md#SQL-ALTERTABLE-REPLICA-IDENTITY-FULL)을 사용할 때, 테이블에 B-tree나 Hash의 기본 연산자 클래스가 없는 데이터 타입(예: point나 box)의 속성이 포함되어 있으면 `UPDATE`와 `DELETE` 작업을 구독자에 적용할 수 없다는 점에 유의해야 합니다. 하지만 테이블에 기본 키나 복제 ID가 정의되어 있도록 하면 이 제한을 극복할 수 있습니다.
