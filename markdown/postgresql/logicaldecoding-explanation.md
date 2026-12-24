<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-explanation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.2. 논리적 디코딩 개념 {#LOGICALDECODING-EXPLANATION}

## 47.2.1. 논리 디코딩 {#LOGICALDECODING-EXPLANATION-LOG-DEC}

논리적 디코딩은 데이터베이스 테이블에 대한 모든 영속적인 변경을, 데이터베이스의 내부 상태에 관한 자세한 지식 없이도 해석할 수 있는 일관되고 이해하기 쉬운 형식으로 추출하는 과정입니다.

PostgreSQL에서 논리적 디코딩은 저장 수준의 변경을 기술하는 [미리 쓰기 로그](wal.md)의 내용을 튜플이나 SQL 문의 스트림과 같은 애플리케이션별 형태로 디코딩하여 구현됩니다.

논리적 디코딩은 두 가지 조건에서 사용할 수 있게 됩니다.

-   [wal_level](runtime-config-wal.md#GUC-WAL-LEVEL)이 `logical`로 설정된 경우.

-   [wal_level](runtime-config-wal.md#GUC-WAL-LEVEL)이 `replica`로 설정되어 있고 시스템에 유효한 논리 복제 슬롯이 하나 이상 존재하는 경우.

둘 중 하나의 조건이 충족되면 실제 동작하는 WAL 수준은 `logical`과 동등해지며, 이는 [effective_wal_level](runtime-config-preset.md#GUC-EFFECTIVE-WAL-LEVEL) 매개변수를 통해 모니터링할 수 있습니다.

`wal_level`이 `replica`로 설정되어 있으면, 첫 번째 논리 복제 슬롯을 생성할 때 논리적 디코딩이 자동으로 활성화됩니다. 이 활성화 과정에는 여러 단계가 포함되며 프로세스 간 동기화가 필요하여 시스템 전체의 일관성을 보장합니다. 반대로 `wal_level`이 `replica`로 설정되어 있고 마지막 논리 복제 슬롯이 삭제되거나 무효화되면, 논리적 디코딩은 자동으로 비활성화됩니다. 논리적 디코딩의 비활성화는 체크포인터 프로세스가 비동기적으로 수행하므로 시간이 걸릴 수 있다는 점에 유의하세요.

!!! caution "Caution"

    `wal_level`이 `replica`로 설정되어 있을 때 마지막 논리 슬롯을 삭제하거나 무효화하면 프라이머리에서 논리적 디코딩이 비활성화되며, 그 결과 대기 서버의 슬롯이 무효화됩니다.

## 47.2.2. 복제 슬롯 {#LOGICALDECODING-REPLICATION-SLOTS}

논리 복제의 맥락에서 슬롯은 원본 서버에서 이루어진 순서대로 클라이언트에 재생할 수 있는 변경의 스트림을 나타냅니다. 각 슬롯은 단일 데이터베이스의 변경 순서를 스트리밍합니다.

!!! note "Note"

    PostgreSQL은 대기 서버를 유지하는 데에도 스트리밍 복제 슬롯을 사용할 수 있지만([26.2.5절](warm-standby.md#STREAMING-REPLICATION) 참고), 이는 보통 논리 복제가 아니라 물리 복제를 사용합니다.

복제 슬롯에는 PostgreSQL 클러스터의 모든 데이터베이스에서 고유한 식별자가 있습니다. 슬롯은 이를 사용하는 접속과 독립적으로 유지되며 크래시에 안전합니다.

논리 슬롯은 정상 동작에서 각 변경을 한 번만 내보냅니다. 각 슬롯의 현재 위치는 체크포인트에서만 영속화되므로, 크래시가 발생하면 슬롯이 더 이전 LSN으로 돌아갈 수 있으며, 그러면 서버가 재시작할 때 최근 변경이 다시 전송됩니다. 같은 메시지를 두 번 이상 처리하여 생기는 나쁜 영향을 피하는 것은 논리적 디코딩 클라이언트의 책임입니다. 클라이언트는 디코딩할 때 마지막으로 본 LSN을 기록해 두고 반복된 데이터를 건너뛰거나, (복제 프로토콜을 사용하는 경우) 서버가 시작점을 결정하게 하는 대신 그 LSN부터 디코딩을 시작하도록 요청할 수 있습니다. 복제 진행 추적(Replication Progress Tracking) 기능은 이 목적을 위해 설계되었습니다. [복제 오리진](https://www.postgresql.org/docs/19/replication-origins.html)을 참고하세요.

단일 데이터베이스에 여러 개의 독립적인 슬롯이 존재할 수 있습니다. 각 슬롯은 자체 상태를 가지므로, 서로 다른 소비자가 데이터베이스 변경 스트림의 서로 다른 지점에서 변경을 받을 수 있습니다. 대부분의 애플리케이션에서는 소비자마다 별도의 슬롯이 필요합니다.

논리 복제 슬롯은 수신자의 상태에 관해 아무것도 알지 못합니다. 서로 다른 시점에 여러 수신자가 같은 슬롯을 사용하는 것도 가능합니다. 이들은 마지막 수신자가 소비를 멈춘 지점 이후의 변경을 받을 뿐입니다. 어느 한 시점에는 하나의 수신자만 슬롯의 변경을 소비할 수 있습니다.

논리 복제 슬롯은 핫 스탠바이에서도 만들 수 있습니다. `VACUUM`이 시스템 카탈로그에서 필요한 행을 제거하지 못하게 하려면 대기 서버에서 `hot_standby_feedback`을 설정해야 합니다. 그럼에도 필요한 행이 제거되면 슬롯은 무효화됩니다. 프라이머리와 대기 서버 사이에 물리 슬롯을 사용하는 것을 강력히 권장합니다. 그렇지 않으면 `hot_standby_feedback`은 동작하지만 접속이 살아 있는 동안에만 동작합니다(예를 들어 노드가 재시작되면 깨집니다). 그러면 프라이머리는 (대기 서버의 `catalog_xmin`을 알지 못하므로) 대기 서버의 논리적 디코딩에 필요할 수 있는 시스템 카탈로그 행을 삭제할 수 있습니다. 프라이머리의 `effective_wal_level`이 `logical`보다 낮아지는 경우에도 대기 서버의 기존 논리 슬롯이 무효화됩니다. 이는 대기 서버가 WAL 스트림에서 그런 변경을 감지하는 즉시 수행됩니다. 즉 뒤처진 walsender가 있는 경우, 프라이머리의 `wal_level` 매개변수 변경 시점까지의 일부 WAL 레코드가 디코딩되지 않습니다.

논리 슬롯을 생성하려면 현재 실행 중인 모든 트랜잭션에 관한 정보가 필요합니다. 프라이머리에서는 이 정보를 직접 사용할 수 있지만, 대기 서버에서는 프라이머리에서 얻어야 합니다. 따라서 슬롯 생성은 프라이머리에서 어떤 활동이 일어나기를 기다려야 할 수 있습니다. 프라이머리가 유휴 상태이면 대기 서버에서 논리 슬롯을 생성하는 데 눈에 띄는 시간이 걸릴 수 있습니다. 프라이머리에서 `pg_log_standby_snapshot` 함수를 호출하면 이를 빠르게 할 수 있습니다.

!!! caution "Caution"

    복제 슬롯은 크래시 후에도 유지되며 소비자의 상태에 관해 아무것도 알지 못합니다. 슬롯을 사용하는 접속이 없을 때에도 필요한 자원의 제거를 막습니다. 복제 슬롯이 필요로 하는 한 필요한 WAL도 시스템 카탈로그의 필요한 행도 `VACUUM`이 제거할 수 없으므로, 이는 저장 공간을 소비합니다. 극단적인 경우 트랜잭션 ID 랩어라운드를 방지하기 위해 데이터베이스가 종료될 수 있습니다([24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND) 참고). 따라서 슬롯이 더 이상 필요하지 않으면 삭제해야 합니다.

## 47.2.3. 복제 슬롯 동기화 {#LOGICALDECODING-REPLICATION-SLOTS-SYNCHRONIZATION}

프라이머리의 논리 복제 슬롯은 [`pg_create_logical_replication_slot`](functions-admin.md#PG-CREATE-LOGICAL-REPLICATION-SLOT)의 `failover` 매개변수를 사용하거나, 슬롯 생성 중에 `CREATE SUBSCRIPTION`의 [`failover`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-FAILOVER) 옵션을 사용하여 핫 스탠바이로 동기화할 수 있습니다. 또한 대기 서버에서 [`sync_replication_slots`](runtime-config-replication.md#GUC-SYNC-REPLICATION-SLOTS)를 활성화해야 합니다. 대기 서버에서 [`sync_replication_slots`](runtime-config-replication.md#GUC-SYNC-REPLICATION-SLOTS)를 활성화하면 slotsync 워커에서 페일오버 슬롯을 주기적으로 동기화할 수 있습니다. 동기화가 동작하려면 프라이머리와 대기 서버 사이에 물리 복제 슬롯이 반드시 있어야 하고(즉 대기 서버에서 [`primary_slot_name`](runtime-config-replication.md#GUC-PRIMARY-SLOT-NAME)을 구성해야 함), 대기 서버에서 [`hot_standby_feedback`](runtime-config-replication.md#GUC-HOT-STANDBY-FEEDBACK)을 활성화해야 합니다. [`primary_conninfo`](runtime-config-replication.md#GUC-PRIMARY-CONNINFO)에 유효한 `dbname`을 지정하는 것도 필요합니다. 구독자가 핫 스탠바이보다 빨리 변경을 소비하지 못하게 하려면, 해당 물리 복제 슬롯의 이름을 프라이머리의 [`synchronized_standby_slots`](runtime-config-replication.md#GUC-SYNCHRONIZED-STANDBY-SLOTS) 목록에 지정하는 것을 강력히 권장합니다. 올바르게 구성한 경우에도, [`synchronized_standby_slots`](runtime-config-replication.md#GUC-SYNCHRONIZED-STANDBY-SLOTS)에 지정한 슬롯을 기다리기 때문에 논리 구독자에게 변경을 보낼 때 약간의 지연이 예상됩니다. `synchronized_standby_slots`를 사용하면, `synchronized_standby_slots`에 지정한 물리 복제 슬롯과 연관된 해당 대기 서버들이 프라이머리 서버에서 가장 최근에 플러시된 위치까지의 WAL을 받았음을 확인할 때까지 프라이머리 서버는 완전히 종료되지 않습니다.

!!! note "Note"

    [`sync_replication_slots`](runtime-config-replication.md#GUC-SYNC-REPLICATION-SLOTS)를 활성화하면 페일오버 슬롯을 자동으로 주기적으로 동기화할 수 있지만, 대기 서버에서 [`pg_sync_replication_slots`](functions-admin.md#PG-SYNC-REPLICATION-SLOTS) 함수를 사용하여 수동으로 동기화할 수도 있습니다. 하지만 자동 동기화와 달리 이 함수는 증분 갱신을 수행하지 않습니다. 함수 호출을 시작할 때 프라이머리에 존재하던 모든 페일오버 슬롯이 동기화될 때까지 주기적으로 재시도합니다. 함수가 시작된 후 생성된 슬롯은 동기화되지 않습니다. 반면 `sync_replication_slots`를 통한 자동 동기화는 지속적인 슬롯 갱신을 제공하여 원활한 페일오버를 가능하게 하고 고가용성을 지원합니다. 따라서 슬롯을 동기화하는 데 권장하는 방법입니다.

슬롯 동기화를 권장 사항대로 구성하고 초기 동기화를 자동으로 또는 `pg_sync_replication_slots`를 통해 수동으로 수행한 경우, 대기 서버는 다음 조건이 충족될 때만 동기화된 슬롯을 영속화할 수 있습니다. 프라이머리의 논리 복제 슬롯이 대기 서버에서 아직 사용할 수 있는 WAL과 시스템 카탈로그 행을 유지하고 있어야 합니다. 이는 데이터 무결성을 보장하고 승격 후에도 논리 복제가 원활하게 계속될 수 있게 합니다. 필요한 WAL이나 카탈로그 행이 대기 서버에서 이미 제거되었으면, 데이터 손실을 피하기 위해 슬롯은 영속화되지 않습니다. 그런 경우 다음 로그 메시지가 나타날 수 있습니다.

```text
LOG:  could not synchronize replication slot "failover_slot"
DETAIL:  Synchronization could lead to data loss, because the remote slot needs WAL at LSN 0/03003F28 and catalog xmin 754, but the standby has LSN 0/03003F28 and catalog xmin 756.
```

소비자가 논리 복제 슬롯을 활발하게 사용하고 있으면 수동 개입은 필요하지 않습니다. 슬롯은 자동으로 전진하며 다음 주기에 동기화가 재개됩니다. 하지만 구성된 소비자가 없으면, 동기화가 진행될 수 있도록 [`pg_logical_slot_get_changes`](functions-admin.md#PG-LOGICAL-SLOT-GET-CHANGES)나 [`pg_logical_slot_get_binary_changes`](functions-admin.md#PG-LOGICAL-SLOT-GET-BINARY-CHANGES)를 사용하여 프라이머리에서 슬롯을 수동으로 전진시키는 것이 좋습니다.

페일오버 후 논리 복제를 재개할 수 있는지는 페일오버 시점에 대기 서버의 동기화된 슬롯에 대한 [pg_replication_slots](https://www.postgresql.org/docs/19/view-pg-replication-slots.html).`synced` 값에 따라 다릅니다. 페일오버 전에 대기 서버에서 synced 상태가 true가 된 영속 슬롯만 페일오버 후 논리 복제에 사용할 수 있습니다. 동기화된 임시 슬롯은 논리적 디코딩에 사용할 수 없으므로 그런 슬롯의 논리 복제는 재개할 수 없습니다. 예를 들어 비활성화된 구독 때문에 동기화된 슬롯이 대기 서버에서 영속화될 수 없었다면, 페일오버 후 구독을 활성화하더라도 구독을 재개할 수 없습니다.

페일오버 후 동기화된 논리 슬롯에서 논리 복제를 재개하려면, 구독의 'conninfo'를 새 프라이머리 서버를 가리키도록 변경해야 합니다. 이는 [`ALTER SUBSCRIPTION ... CONNECTION`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-CONNECTION)을 사용하여 수행합니다. 대기 서버를 승격하기 전에 먼저 구독을 비활성화하고, 접속 문자열을 변경한 후 다시 활성화하는 것이 좋습니다.

!!! caution "Caution"

    승격 중에 이전 프라이머리가 다시 기동될 가능성이 있으며, 구독을 비활성화하지 않으면 논리 구독자는 접속 문자열을 변경할 때까지 승격 후에도 이전 프라이머리 서버에서 계속 데이터를 받을 수 있습니다. 이는 데이터 불일치 문제를 일으켜 논리 구독자가 새 프라이머리 서버에서 복제를 계속하지 못하게 할 수 있습니다.

## 47.2.4. 출력 플러그인 {#LOGICALDECODING-EXPLANATION-OUTPUT-PLUGINS}

출력 플러그인은 미리 쓰기 로그의 내부 표현에 있는 데이터를 복제 슬롯의 소비자가 원하는 형식으로 변환합니다.

## 47.2.5. 내보낸 스냅숏 {#LOGICALDECODING-EXPLANATION-EXPORTED-SNAPSHOTS}

스트리밍 복제 인터페이스를 사용하여 새 복제 슬롯을 생성하면([CREATE_REPLICATION_SLOT](https://www.postgresql.org/docs/19/protocol-replication.html#PROTOCOL-REPLICATION-CREATE-REPLICATION-SLOT) 참고) 스냅숏이 내보내지며([9.29.5절](functions-admin.md#FUNCTIONS-SNAPSHOT-SYNCHRONIZATION) 참고), 이 스냅숏은 그 이후의 모든 변경이 변경 스트림에 포함되는 시점의 데이터베이스 상태를 정확히 보여 줍니다. [`SET TRANSACTION SNAPSHOT`](sql-set-transaction.md)을 사용하여 슬롯이 생성된 순간의 데이터베이스 상태를 읽음으로써, 이를 새 복제본을 만드는 데 사용할 수 있습니다. 그런 다음 이 트랜잭션을 사용하여 그 시점의 데이터베이스 상태를 덤프할 수 있으며, 이후 변경을 잃지 않고 슬롯의 내용을 사용하여 갱신할 수 있습니다.

스냅숏 내보내기가 필요하지 않은 애플리케이션은 `SNAPSHOT 'nothing'` 옵션으로 이를 억제할 수 있습니다.
