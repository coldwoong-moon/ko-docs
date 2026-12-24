<!-- 원문: https://www.postgresql.org/docs/19/logical-replication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29장. 논리 복제 {#LOGICAL-REPLICATION}

논리적 복제는 복제 ID(보통 기본 키)를 기반으로 데이터 객체와 그 변경 사항을 복제하는 방법입니다. 정확한 블록 주소와 바이트 단위 복제를 사용하는 물리적 복제와 대조하여 논리적이라는 용어를 사용합니다. PostgreSQL은 두 메커니즘을 동시에 지원합니다. [26장](high-availability.md)을 참고하세요. 논리적 복제를 사용하면 데이터 복제와 보안을 모두 세밀하게 제어할 수 있습니다.

논리적 복제는 하나 이상의 *구독자*가 *발행자* 노드의 하나 이상의 *발행물*을 구독하는 *발행*과 *구독* 모델을 사용합니다. 구독자는 구독하는 발행물에서 데이터를 가져오며, 이후 데이터를 다시 발행하여 계단식 복제나 더 복잡한 구성을 만들 수 있습니다.

테이블의 논리적 복제가 시작되면 일반적으로 PostgreSQL은 발행자 데이터베이스에 있는 테이블 데이터의 스냅숏을 만들어 구독자로 복사합니다. 완료되면 최초 복사 이후 발행자에서 일어난 변경 사항이 계속해서 구독자로 전송됩니다. 구독자는 발행자와 같은 순서로 데이터를 적용하므로, 단일 구독 안의 발행물에 대해 트랜잭션 일관성이 보장됩니다. 이런 데이터 복제 방법을 트랜잭션 복제라고도 합니다.

논리적 복제의 일반적인 사용 사례는 다음과 같습니다.

-   단일 데이터베이스 또는 데이터베이스 일부의 증분 변경 사항을 발생하는 대로 구독자에게 보내기

-   데이터베이스의 일부를 여러 데이터베이스로 보내기(즉, 브로드캐스트)

-   여러 데이터베이스를 하나로 통합하기(예: 분석용)

-   서로 다른 PostgreSQL 주 버전 사이에서 복제하기

-   서로 다른 플랫폼의 PostgreSQL 인스턴스 사이에서 복제하기(예: Linux에서 Windows로)

-   복제된 데이터에 대한 접근 권한을 서로 다른 사용자 그룹에 제공하기

-   개별 변경 사항이 구독자에 도착할 때 트리거 실행하기

구독자 데이터베이스는 다른 PostgreSQL 인스턴스와 똑같이 동작하며, 자체 발행물을 정의하여 다른 데이터베이스의 발행자로 사용할 수 있습니다. 애플리케이션이 구독자를 읽기 전용으로 취급하면 단일 구독에서는 충돌이 생기지 않습니다. 반면 애플리케이션이나 다른 구독자가 같은 테이블 집합에 다른 쓰기를 하면 충돌이 생길 수 있습니다.

**목차**

-   [29.1. 발행물](logical-replication-publication.md)
    -   [29.1.1. 복제 ID](logical-replication-publication.md#LOGICAL-REPLICATION-PUBLICATION-REPLICA-IDENTITY)
-   [29.2. 구독](logical-replication-subscription.md)
    -   [29.2.1. 논리적 복제 슬롯 관리](logical-replication-subscription.md#LOGICAL-REPLICATION-SUBSCRIPTION-SLOT)
    -   [29.2.2. 예: 논리적 복제 설정](logical-replication-subscription.md#LOGICAL-REPLICATION-SUBSCRIPTION-EXAMPLES)
    -   [29.2.3. 예: 논리적 복제 슬롯의 지연된 생성](logical-replication-subscription.md#LOGICAL-REPLICATION-SUBSCRIPTION-EXAMPLES-DEFERRED-SLOT)
-   [29.3. 논리적 복제 장애 조치](logical-replication-failover.md)
-   [29.4. 행 필터](logical-replication-row-filter.md)
    -   [29.4.1. 행 필터 규칙](logical-replication-row-filter.md#LOGICAL-REPLICATION-ROW-FILTER-RULES)
    -   [29.4.2. 표현식 제한](logical-replication-row-filter.md#LOGICAL-REPLICATION-ROW-FILTER-RESTRICTIONS)
    -   [29.4.3. UPDATE 변환](logical-replication-row-filter.md#LOGICAL-REPLICATION-ROW-FILTER-TRANSFORMATIONS)
    -   [29.4.4. 파티션된 테이블](logical-replication-row-filter.md#LOGICAL-REPLICATION-ROW-FILTER-PARTITIONED-TABLE)
    -   [29.4.5. 초기 데이터 동기화](logical-replication-row-filter.md#LOGICAL-REPLICATION-ROW-FILTER-INITIAL-DATA-SYNC)
    -   [29.4.6. 여러 행 필터 결합](logical-replication-row-filter.md#LOGICAL-REPLICATION-ROW-FILTER-COMBINING)
    -   [29.4.7. 예제](logical-replication-row-filter.md#LOGICAL-REPLICATION-ROW-FILTER-EXAMPLES)
-   [29.5. 열 목록](logical-replication-col-lists.md)
    -   [29.5.1. 예제](logical-replication-col-lists.md#LOGICAL-REPLICATION-COL-LIST-EXAMPLES)
-   [29.6. 생성된 열 복제](logical-replication-gencols.md)
-   [29.7. 시퀀스 복제](logical-replication-sequences.md)
    -   [29.7.1. 시퀀스 정의 불일치](logical-replication-sequences.md#SEQUENCE-DEFINITION-MISMATCHES)
    -   [29.7.2. 동기화되지 않은 시퀀스 새로 고침](logical-replication-sequences.md#SEQUENCES-OUT-OF-SYNC)
    -   [29.7.3. 예제](logical-replication-sequences.md#LOGICAL-REPLICATION-SEQUENCES-EXAMPLES)
-   [29.8. 충돌](logical-replication-conflicts.md)
-   [29.9. 제한 사항](logical-replication-restrictions.md)
-   [29.10. 아키텍처](logical-replication-architecture.md)
    -   [29.10.1. 초기 스냅숏](logical-replication-architecture.md#LOGICAL-REPLICATION-SNAPSHOT)
-   [29.11. 모니터링](logical-replication-monitoring.md)
-   [29.12. 보안](logical-replication-security.md)
-   [29.13. 구성 설정](logical-replication-config.md)
    -   [29.13.1. 발행자](logical-replication-config.md#LOGICAL-REPLICATION-CONFIG-PUBLISHER)
    -   [29.13.2. 구독자](logical-replication-config.md#LOGICAL-REPLICATION-CONFIG-SUBSCRIBER)
-   [29.14. 업그레이드](logical-replication-upgrade.md)
    -   [29.14.1. 발행자 업그레이드 준비](logical-replication-upgrade.md#PREPARE-PUBLISHER-UPGRADES)
    -   [29.14.2. 구독자 업그레이드 준비](logical-replication-upgrade.md#PREPARE-SUBSCRIBER-UPGRADES)
    -   [29.14.3. 논리적 복제 클러스터 업그레이드](logical-replication-upgrade.md#UPGRADING-LOGICAL-REPLICATION-CLUSTERS)
-   [29.15. 빠른 설정](logical-replication-quick-setup.md)
