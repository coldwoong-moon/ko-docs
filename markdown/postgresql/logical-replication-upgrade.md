<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-upgrade.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.14. 업그레이드 {#LOGICAL-REPLICATION-UPGRADE}

*논리적 복제 클러스터*의 마이그레이션은 이전 논리적 복제 클러스터의 모든 멤버가 버전 17.0 이상일 때만 가능합니다.

## 29.14.1. 발행자 업그레이드 준비 {#PREPARE-PUBLISHER-UPGRADES}

pg_upgrade는 논리적 슬롯을 마이그레이션하려고 시도합니다. 이렇게 하면 새 발행자에 같은 논리적 슬롯을 수동으로 정의할 필요가 없습니다. 논리적 슬롯의 마이그레이션은 이전 클러스터가 버전 17.0 이상일 때만 지원됩니다. 버전 17.0 이전 클러스터의 논리적 슬롯은 아무 알림 없이 무시됩니다.

발행자 클러스터의 업그레이드를 시작하기 전에 [`ALTER SUBSCRIPTION ... DISABLE`](sql-altersubscription.md)를 실행하여 구독이 일시적으로 비활성화되어 있는지 확인하세요. 업그레이드 후 구독을 다시 활성화하세요.

pg_upgrade가 논리적 슬롯을 업그레이드하려면 몇 가지 전제 조건이 있습니다. 충족되지 않으면 오류가 보고됩니다.

-   새 클러스터의 [`wal_level`](runtime-config-wal.md#GUC-WAL-LEVEL)이 `replica`나 `logical`이어야 합니다.

-   새 클러스터의 [`max_replication_slots`](runtime-config-replication.md#GUC-MAX-REPLICATION-SLOTS)가 이전 클러스터에 있는 슬롯의 수보다 크거나 같은 값으로 구성되어 있어야 합니다.

-   이전 클러스터의 슬롯이 참조하는 출력 플러그인이 새 PostgreSQL 실행 파일 디렉터리에 설치되어 있어야 합니다. 새 클러스터의 [output_plugin_libraries](runtime-config-replication.md#GUC-OUTPUT-PLUGIN-LIBRARIES)에도 포함되어 있어야 합니다. 안전 관련 정보는 그 매개변수의 문서를 참고하세요.

-   이전 클러스터가 모든 트랜잭션과 논리적 디코딩 메시지를 구독자로 복제했어야 합니다.

-   이전 클러스터의 모든 슬롯을 사용할 수 있어야 합니다. 즉 슬롯의 [pg_replication_slots](https://www.postgresql.org/docs/19/view-pg-replication-slots.html).`conflicting`이 `false`여야 합니다.

-   새 클러스터에 영구 논리적 슬롯이 없어야 합니다. 즉 기존 논리적 슬롯은 모두 [pg_replication_slots](https://www.postgresql.org/docs/19/view-pg-replication-slots.html).`temporary`가 `true`로 설정되어 있어야 합니다.

## 29.14.2. 구독자 업그레이드 준비 {#PREPARE-SUBSCRIBER-UPGRADES}

새 구독자에 [구독자 구성](logical-replication-config.md#LOGICAL-REPLICATION-CONFIG-SUBSCRIBER)을 설정합니다. pg_upgrade는 [pg_subscription_rel](https://www.postgresql.org/docs/19/catalog-pg-subscription-rel.html) 시스템 카탈로그에 있는 구독의 테이블 정보와 구독의 복제 출처를 포함하는 구독 종속성을 마이그레이션하려고 시도합니다. 이를 통해 새 구독자의 논리적 복제가 이전 구독자가 진행한 지점부터 계속될 수 있습니다. 구독 종속성의 마이그레이션은 이전 클러스터가 버전 17.0 이상일 때만 지원됩니다. 버전 17.0 이전 클러스터의 구독 종속성은 아무 알림 없이 무시됩니다.

!!! note "Note"

    업그레이드 중에 커밋 타임스탬프와 출처 데이터는 보존되지 않습니다. 따라서 [`retain_dead_tuples`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-RETAIN-DEAD-TUPLES)가 활성화되어 있더라도, 업그레이드 전에 일어난 발행자의 변경을 적용할 때 업그레이드된 구독자가 충돌을 감지하거나 관련 커밋 타임스탬프와 출처를 로그에 남기지 못할 수 있습니다. 또한 업그레이드 직후 vacuum이 충돌 감지에 필요한 삭제된 행을 제거할 수 있습니다. 이는 업그레이드 전에 복제되지 않은 변경에 영향을 줄 수 있습니다. 일관된 충돌 추적을 보장하려면, 업그레이드를 시작하기 전에 충돌할 수 있는 모든 변경이 구독자로 복제되었는지 확인해야 합니다.

pg_upgrade가 구독을 업그레이드하려면 몇 가지 전제 조건이 있습니다. 충족되지 않으면 오류가 보고됩니다.

-   이전 구독자의 모든 구독 테이블이 상태 `i`(초기화) 또는 `r`(준비됨)이어야 합니다. [pg_subscription_rel](https://www.postgresql.org/docs/19/catalog-pg-subscription-rel.html).`srsubstate`를 확인하여 검증할 수 있습니다.

-   각 구독에 해당하는 복제 출처 항목이 이전 클러스터에 존재해야 합니다. [pg_subscription](https://www.postgresql.org/docs/19/catalog-pg-subscription.html)과 [pg_replication_origin](https://www.postgresql.org/docs/19/catalog-pg-replication-origin.html) 시스템 테이블을 확인하여 찾을 수 있습니다.

-   새 클러스터의 [`max_active_replication_origins`](runtime-config-replication.md#GUC-MAX-ACTIVE-REPLICATION-ORIGINS)가 이전 클러스터에 있는 구독의 수보다 크거나 같은 값으로 구성되어 있어야 합니다.

-   retain_dead_tuples가 활성화된 구독이 있으면, 예약된 복제 슬롯 "`pg_conflict_detection`"이 새 클러스터에 존재해서는 안 됩니다. 또한 새 클러스터의 [`wal_level`](runtime-config-wal.md#GUC-WAL-LEVEL)을 `replica`나 `logical`로 설정해야 합니다.

## 29.14.3. 논리적 복제 클러스터 업그레이드 {#UPGRADING-LOGICAL-REPLICATION-CLUSTERS}

구독자를 업그레이드하는 동안 발행자에서 쓰기 작업을 수행할 수 있습니다. 이런 변경은 구독자 업그레이드가 완료되면 구독자로 복제됩니다.

!!! note "Note"

    논리적 복제의 제한은 논리적 복제 클러스터 업그레이드에도 적용됩니다. 자세한 내용은 [29.9절](logical-replication-restrictions.md)을 참고하세요.

    발행자 업그레이드의 전제 조건은 논리적 복제 클러스터 업그레이드에도 적용됩니다. 자세한 내용은 [29.14.1절](#PREPARE-PUBLISHER-UPGRADES)을 참고하세요.

    구독자 업그레이드의 전제 조건은 논리적 복제 클러스터 업그레이드에도 적용됩니다. 자세한 내용은 [29.14.2절](#PREPARE-SUBSCRIBER-UPGRADES)을 참고하세요.

!!! warning "Warning"

    논리적 복제 클러스터를 업그레이드하려면 여러 노드에서 여러 단계를 수행해야 합니다. 모든 작업이 트랜잭션 방식은 아니므로 [25.3.2절](continuous-archiving.md#BACKUP-BASE-BACKUP)에서 설명하는 대로 백업을 만드는 것이 좋습니다.

다음 논리적 복제 클러스터를 업그레이드하는 단계를 아래에서 자세히 설명합니다.

-   두 노드 논리적 복제 클러스터를 업그레이드하려면 [29.14.3.1절](#STEPS-TWO-NODE-LOGICAL-REPLICATION-CLUSTER)에 지정된 단계를 따릅니다.

-   계단식 논리적 복제 클러스터를 업그레이드하려면 [29.14.3.2절](#STEPS-CASCADED-LOGICAL-REPLICATION-CLUSTER)에 지정된 단계를 따릅니다.

-   두 노드 순환 논리적 복제 클러스터를 업그레이드하려면 [29.14.3.3절](#STEPS-TWO-NODE-CIRCULAR-LOGICAL-REPLICATION-CLUSTER)에 지정된 단계를 따릅니다.

### 29.14.3.1. 두 노드 논리적 복제 클러스터를 업그레이드하는 단계 {#STEPS-TWO-NODE-LOGICAL-REPLICATION-CLUSTER}

발행자가 `node1`에 있고 구독자가 `node2`에 있다고 가정하겠습니다. 구독자 `node2`에는 `node1`의 변경을 구독하는 구독 `sub1_node1_node2`가 있습니다.

1.  <a id="TWO-NODE-CLUSTER-DISABLE-SUBSCRIPTIONS-NODE2"></a>[`ALTER SUBSCRIPTION ... DISABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-DISABLE)를 사용하여 `node1`의 변경을 구독하는 `node2`의 모든 구독을 비활성화합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ ALTER SUBSCRIPTION sub1_node1_node2 DISABLE;
    ```

2.  `node1`의 발행자 서버를 중지합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data1 stop
    ```

3.  필요한 최신 버전을 사용하여 `data1_upgraded` 인스턴스를 초기화합니다.

4.  발행자 `node1`의 서버를 필요한 최신 버전으로 업그레이드합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_upgrade
            --old-datadir "/opt/PostgreSQL/postgres/17/data1"
            --new-datadir "/opt/PostgreSQL/postgres/18/data1_upgraded"
            --old-bindir "/opt/PostgreSQL/postgres/17/bin"
            --new-bindir "/opt/PostgreSQL/postgres/18/bin"
    ```

5.  `node1`에서 업그레이드된 발행자 서버를 시작합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data1_upgraded start -l logfile
    ```

6.  `node2`의 구독자 서버를 중지합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data2 stop
    ```

7.  필요한 최신 버전을 사용하여 `data2_upgraded` 인스턴스를 초기화합니다.

8.  구독자 `node2`의 서버를 필요한 새 버전으로 업그레이드합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_upgrade
           --old-datadir "/opt/PostgreSQL/postgres/17/data2"
           --new-datadir "/opt/PostgreSQL/postgres/18/data2_upgraded"
           --old-bindir "/opt/PostgreSQL/postgres/17/bin"
           --new-bindir "/opt/PostgreSQL/postgres/18/bin"
    ```

9.  `node2`에서 업그레이드된 구독자 서버를 시작합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data2_upgraded start -l logfile
    ```

10. [1](#TWO-NODE-CLUSTER-DISABLE-SUBSCRIPTIONS-NODE2)단계와 지금 사이에 업그레이드된 발행자 `node1` 서버에 생성된 테이블을 `node2`에 생성합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ CREATE TABLE distributors (did integer PRIMARY KEY, name varchar(40));
    ```

11. [`ALTER SUBSCRIPTION ... ENABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-ENABLE)를 사용하여 `node1`의 변경을 구독하는 `node2`의 모든 구독을 활성화합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ ALTER SUBSCRIPTION sub1_node1_node2 ENABLE;
    ```

12. [`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-PUBLICATION)을 사용하여 `node2` 구독의 발행물을 새로 고칩니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ ALTER SUBSCRIPTION sub1_node1_node2 REFRESH PUBLICATION;
    ```

!!! note "Note"

    위에서 설명한 단계에서는 발행자를 먼저 업그레이드한 다음 구독자를 업그레이드합니다. 또는 비슷한 단계를 사용하여 구독자를 먼저 업그레이드한 다음 발행자를 업그레이드할 수도 있습니다.

### 29.14.3.2. 계단식 논리적 복제 클러스터를 업그레이드하는 단계 {#STEPS-CASCADED-LOGICAL-REPLICATION-CLUSTER}

계단식 논리적 복제 구성 `node1`->`node2`->`node3`이 있다고 가정하겠습니다. 여기서 `node2`는 `node1`의 변경을 구독하고 `node3`은 `node2`의 변경을 구독합니다. `node2`에는 `node1`의 변경을 구독하는 구독 `sub1_node1_node2`가 있습니다. `node3`에는 `node2`의 변경을 구독하는 구독 `sub1_node2_node3`이 있습니다.

1.  <a id="CASCADED-CLUSTER-DISABLE-SUB-NODE1-NODE2"></a>[`ALTER SUBSCRIPTION ... DISABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-DISABLE)를 사용하여 `node1`의 변경을 구독하는 `node2`의 모든 구독을 비활성화합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ ALTER SUBSCRIPTION sub1_node1_node2 DISABLE;
    ```

2.  `node1`의 서버를 중지합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data1 stop
    ```

3.  필요한 최신 버전을 사용하여 `data1_upgraded` 인스턴스를 초기화합니다.

4.  `node1`의 서버를 필요한 최신 버전으로 업그레이드합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_upgrade
            --old-datadir "/opt/PostgreSQL/postgres/17/data1"
            --new-datadir "/opt/PostgreSQL/postgres/18/data1_upgraded"
            --old-bindir "/opt/PostgreSQL/postgres/17/bin"
            --new-bindir "/opt/PostgreSQL/postgres/18/bin"
    ```

5.  `node1`에서 업그레이드된 서버를 시작합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data1_upgraded start -l logfile
    ```

6.  <a id="CASCADED-CLUSTER-DISABLE-SUB-NODE2-NODE3"></a>[`ALTER SUBSCRIPTION ... DISABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-DISABLE)를 사용하여 `node2`의 변경을 구독하는 `node3`의 모든 구독을 비활성화합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node3 # */ ALTER SUBSCRIPTION sub1_node2_node3 DISABLE;
    ```

7.  `node2`의 서버를 중지합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data2 stop
    ```

8.  필요한 최신 버전을 사용하여 `data2_upgraded` 인스턴스를 초기화합니다.

9.  `node2`의 서버를 필요한 새 버전으로 업그레이드합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_upgrade
            --old-datadir "/opt/PostgreSQL/postgres/17/data2"
            --new-datadir "/opt/PostgreSQL/postgres/18/data2_upgraded"
            --old-bindir "/opt/PostgreSQL/postgres/17/bin"
            --new-bindir "/opt/PostgreSQL/postgres/18/bin"
    ```

10. `node2`에서 업그레이드된 서버를 시작합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data2_upgraded start -l logfile
    ```

11. [1](#CASCADED-CLUSTER-DISABLE-SUB-NODE1-NODE2)단계와 지금 사이에 업그레이드된 발행자 `node1` 서버에 생성된 테이블을 `node2`에 생성합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ CREATE TABLE distributors (did integer PRIMARY KEY, name varchar(40));
    ```

12. [`ALTER SUBSCRIPTION ... ENABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-ENABLE)를 사용하여 `node1`의 변경을 구독하는 `node2`의 모든 구독을 활성화합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ ALTER SUBSCRIPTION sub1_node1_node2 ENABLE;
    ```

13. [`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-PUBLICATION)을 사용하여 `node2` 구독의 발행물을 새로 고칩니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ ALTER SUBSCRIPTION sub1_node1_node2 REFRESH PUBLICATION;
    ```

14. `node3`의 서버를 중지합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data3 stop
    ```

15. 필요한 최신 버전을 사용하여 `data3_upgraded` 인스턴스를 초기화합니다.

16. `node3`의 서버를 필요한 새 버전으로 업그레이드합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_upgrade
            --old-datadir "/opt/PostgreSQL/postgres/17/data3"
            --new-datadir "/opt/PostgreSQL/postgres/18/data3_upgraded"
            --old-bindir "/opt/PostgreSQL/postgres/17/bin"
            --new-bindir "/opt/PostgreSQL/postgres/18/bin"
    ```

17. `node3`에서 업그레이드된 서버를 시작합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data3_upgraded start -l logfile
    ```

18. [6](#CASCADED-CLUSTER-DISABLE-SUB-NODE2-NODE3)단계와 지금 사이에 업그레이드된 `node2`에 생성된 테이블을 `node3`에 생성합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node3 # */ CREATE TABLE distributors (did integer PRIMARY KEY, name varchar(40));
    ```

19. [`ALTER SUBSCRIPTION ... ENABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-ENABLE)를 사용하여 `node2`의 변경을 구독하는 `node3`의 모든 구독을 활성화합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node3 # */ ALTER SUBSCRIPTION sub1_node2_node3 ENABLE;
    ```

20. [`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-PUBLICATION)을 사용하여 `node3` 구독의 발행물을 새로 고칩니다. 예를 들면 다음과 같습니다.

    ```text
    /* node3 # */ ALTER SUBSCRIPTION sub1_node2_node3 REFRESH PUBLICATION;
    ```

### 29.14.3.3. 두 노드 순환 논리적 복제 클러스터를 업그레이드하는 단계 {#STEPS-TWO-NODE-CIRCULAR-LOGICAL-REPLICATION-CLUSTER}

순환 논리적 복제 구성 `node1`->`node2`와 `node2`->`node1`이 있다고 가정하겠습니다. 여기서 `node2`는 `node1`의 변경을 구독하고 `node1`은 `node2`의 변경을 구독합니다. `node1`에는 `node2`의 변경을 구독하는 구독 `sub1_node2_node1`이 있습니다. `node2`에는 `node1`의 변경을 구독하는 구독 `sub1_node1_node2`가 있습니다.

1.  <a id="CIRCULAR-CLUSTER-DISABLE-SUB-NODE2"></a>[`ALTER SUBSCRIPTION ... DISABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-DISABLE)를 사용하여 `node1`의 변경을 구독하는 `node2`의 모든 구독을 비활성화합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ ALTER SUBSCRIPTION sub1_node1_node2 DISABLE;
    ```

2.  `node1`의 서버를 중지합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data1 stop
    ```

3.  필요한 최신 버전을 사용하여 `data1_upgraded` 인스턴스를 초기화합니다.

4.  `node1`의 서버를 필요한 최신 버전으로 업그레이드합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_upgrade
            --old-datadir "/opt/PostgreSQL/postgres/17/data1"
            --new-datadir "/opt/PostgreSQL/postgres/18/data1_upgraded"
            --old-bindir "/opt/PostgreSQL/postgres/17/bin"
            --new-bindir "/opt/PostgreSQL/postgres/18/bin"
    ```

5.  `node1`에서 업그레이드된 서버를 시작합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data1_upgraded start -l logfile
    ```

6.  [`ALTER SUBSCRIPTION ... ENABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-ENABLE)를 사용하여 `node1`의 변경을 구독하는 `node2`의 모든 구독을 활성화합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ ALTER SUBSCRIPTION sub1_node1_node2 ENABLE;
    ```

7.  [1](#CIRCULAR-CLUSTER-DISABLE-SUB-NODE2)단계와 지금 사이에 `node2`에 생성된 테이블을 `node1`에 생성합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node1 # */ CREATE TABLE distributors (did integer PRIMARY KEY, name varchar(40));
    ```

8.  [`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-PUBLICATION)을 사용하여 `node1` 구독의 발행물을 새로 고쳐 `node2`에서 초기 테이블 데이터를 복사합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node1 # */ ALTER SUBSCRIPTION sub1_node2_node1 REFRESH PUBLICATION;
    ```

9.  <a id="CIRCULAR-CLUSTER-DISABLE-SUB-NODE1"></a>[`ALTER SUBSCRIPTION ... DISABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-DISABLE)를 사용하여 `node2`의 변경을 구독하는 `node1`의 모든 구독을 비활성화합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node1 # */ ALTER SUBSCRIPTION sub1_node2_node1 DISABLE;
    ```

10. `node2`의 서버를 중지합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data2 stop
    ```

11. 필요한 최신 버전을 사용하여 `data2_upgraded` 인스턴스를 초기화합니다.

12. `node2`의 서버를 필요한 새 버전으로 업그레이드합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_upgrade
            --old-datadir "/opt/PostgreSQL/postgres/17/data2"
            --new-datadir "/opt/PostgreSQL/postgres/18/data2_upgraded"
            --old-bindir "/opt/PostgreSQL/postgres/17/bin"
            --new-bindir "/opt/PostgreSQL/postgres/18/bin"
    ```

13. `node2`에서 업그레이드된 서버를 시작합니다. 예를 들면 다음과 같습니다.

    ```text
    pg_ctl -D /opt/PostgreSQL/data2_upgraded start -l logfile
    ```

14. [`ALTER SUBSCRIPTION ... ENABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-ENABLE)를 사용하여 `node2`의 변경을 구독하는 `node1`의 모든 구독을 활성화합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node1 # */ ALTER SUBSCRIPTION sub1_node2_node1 ENABLE;
    ```

15. [9](#CIRCULAR-CLUSTER-DISABLE-SUB-NODE1)단계와 지금 사이에 업그레이드된 `node1`에 생성된 테이블을 `node2`에 생성합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ CREATE TABLE distributors (did integer PRIMARY KEY, name varchar(40));
    ```

16. [`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-PUBLICATION)을 사용하여 `node2` 구독의 발행물을 새로 고쳐 `node1`에서 초기 테이블 데이터를 복사합니다. 예를 들면 다음과 같습니다.

    ```text
    /* node2 # */ ALTER SUBSCRIPTION sub1_node1_node2 REFRESH PUBLICATION;
    ```
