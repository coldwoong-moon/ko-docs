<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-failover.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.3. 논리적 복제 장애 조치 {#LOGICAL-REPLICATION-FAILOVER}

발행자 노드가 중단되더라도 구독자 노드가 발행자 노드에서 데이터를 계속 복제할 수 있게 하려면, 발행자 노드에 해당하는 물리적 대기 서버가 있어야 합니다. 구독을 생성할 때 `failover = true`를 지정하면 주 서버에 있는 구독에 해당하는 논리적 슬롯을 대기 서버로 동기화할 수 있습니다. 자세한 내용은 [47.2.3절](logicaldecoding-explanation.md#LOGICALDECODING-REPLICATION-SLOTS-SYNCHRONIZATION)을 참고하세요. [`failover`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-FAILOVER) 매개변수를 활성화하면 대기 서버가 승격된 후 그 구독들이 순조롭게 전환됩니다. 구독은 새 주 서버의 발행물을 계속 구독할 수 있습니다.

슬롯 동기화 로직은 비동기식으로 복사하므로, 장애 조치가 일어나기 전에 복제 슬롯이 대기 서버로 동기화되었는지 확인해야 합니다. 장애 조치에 성공하려면 대기 서버가 구독자보다 앞서 있어야 합니다. [`synchronized_standby_slots`](runtime-config-replication.md#GUC-SYNCHRONIZED-STANDBY-SLOTS)를 구성하면 이를 달성할 수 있습니다.

대기 서버가 특정 구독자에 대한 장애 조치 준비가 실제로 되었는지 확인하려면, 다음 단계를 따라 그 구독자에 필요한 모든 논리적 복제 슬롯이 대기 서버로 동기화되었는지 확인합니다.

1.  구독자 노드에서 다음 SQL을 사용하여, 승격할 계획인 대기 서버로 동기화해야 하는 복제 슬롯을 식별합니다. 이 쿼리는 장애 조치가 활성화된 구독과 연결된 관련 복제 슬롯을 반환합니다.

    ```text
    /* sub # */ SELECT
                   array_agg(quote_literal(s.subslotname)) AS slots
               FROM  pg_subscription s
               WHERE s.subfailover AND
                     s.subslotname IS NOT NULL;
     slots
    -------
     {'sub1','sub2','sub3'}
    (1 row)
    ```

2.  구독자 노드에서 다음 SQL을 사용하여, 승격할 계획인 대기 서버로 동기화해야 하는 테이블 동기화 슬롯을 식별합니다. 이 쿼리는 장애 조치가 활성화된 구독이 있는 각 데이터베이스에서 실행해야 합니다. 테이블 동기화 슬롯은 테이블 복사가 끝난 경우에만 대기 서버로 동기화해야 한다는 점에 유의하세요([52.55절](https://www.postgresql.org/docs/19/catalog-pg-subscription-rel.html) 참고). 다른 경우에는 새 주 서버에서 테이블 동기화 슬롯이 삭제되거나 다시 생성되므로, 슬롯이 동기화되었는지 확인할 필요가 없습니다.

    ```text
    /* sub # */ SELECT
                   array_agg(quote_literal(slot_name)) AS slots
               FROM
               (
                   SELECT CONCAT('pg_', srsubid, '_sync_', srrelid, '_', ctl.system_identifier) AS slot_name
                   FROM pg_control_system() ctl, pg_subscription_rel r, pg_subscription s
                   WHERE r.srsubstate = 'f' AND s.oid = r.srsubid AND s.subfailover
               );
     slots
    -------
     {'pg_16394_sync_16385_7394666715149055164'}
    (1 row)
    ```

3.  위에서 식별한 논리적 복제 슬롯이 대기 서버에 존재하고 장애 조치 준비가 되었는지 확인합니다.

    ```text
    /* standby # */ SELECT slot_name, (synced AND NOT temporary AND invalidation_reason IS NULL) AS failover_ready
                   FROM pg_replication_slots
                   WHERE slot_name IN
                       ('sub1','sub2','sub3', 'pg_16394_sync_16385_7394666715149055164');
      slot_name                                 | failover_ready
    --------------------------------------------+----------------
      sub1                                      | t
      sub2                                      | t
      sub3                                      | t
      pg_16394_sync_16385_7394666715149055164   | t
    (4 rows)
    ```

모든 슬롯이 대기 서버에 있고 위 SQL 쿼리의 결과(`failover_ready`)가 true이면, 기존 구독은 새 주 서버의 발행물을 계속 구독할 수 있습니다.

위 절차의 처음 두 단계는 PostgreSQL 구독자를 위한 것입니다. 복제 슬롯의 전체 목록을 얻으려면, 장애 조치 후 지정된 대기 서버가 서비스할 각 구독자 노드에서 이 단계를 실행하는 것이 좋습니다. 그런 다음 3단계에서 이 목록을 확인하여 장애 조치 준비가 되었는지 확인할 수 있습니다. 반면 PostgreSQL이 아닌 구독자는 자체 방법을 사용하여 해당 구독이 사용하는 복제 슬롯을 식별할 수 있습니다.

계획된 장애 조치 중처럼 경우에 따라, PostgreSQL이든 아니든 모든 구독자가 특정 대기 서버로 장애 조치한 후 복제를 계속할 수 있는지 확인해야 합니다. 이런 경우 위의 처음 두 단계를 수행하는 대신 다음 SQL을 사용하여, 승격할 대기 서버로 동기화해야 하는 주 서버의 복제 슬롯을 식별합니다. 이 쿼리는 장애 조치가 활성화된 모든 구독과 연결된 관련 복제 슬롯을 반환합니다.

```text
/* primary # */ SELECT array_agg(quote_literal(r.slot_name)) AS slots
               FROM pg_replication_slots r
               WHERE r.failover AND NOT r.temporary;
 slots
-------
 {'sub1','sub2','sub3', 'pg_16394_sync_16385_7394666715149055164'}
(1 row)
```
