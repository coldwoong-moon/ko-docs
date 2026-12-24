<!-- 원문: https://www.postgresql.org/docs/19/view-pg-replication-slots.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.22. `pg_replication_slots` {#VIEW-PG-REPLICATION-SLOTS}

`pg_replication_slots` 뷰는 데이터베이스 클러스터에 현재 존재하는 모든 복제 슬롯의 목록을 현재 상태와 함께 제공합니다.

복제 슬롯에 관한 자세한 내용은 [26.2.6절](warm-standby.md#STREAMING-REPLICATION-SLOTS)과 [47장](logicaldecoding.md)을 참고하세요.

**표 53.22. `pg_replication_slots` 열**

| 열 타입<br>설명 |
| --- |
| `slot_name name`<br>클러스터 전체에서 고유한 복제 슬롯의 식별자입니다. |
| `plugin name`<br>이 논리 슬롯이 사용하는 출력 플러그인이 들어 있는 공유 객체의 기본 이름입니다. 물리 슬롯이면 null입니다. |
| `slot_type text`<br>슬롯 유형입니다. `physical` 또는 `logical`입니다 |
| `datoid oid` ([`pg_database`](https://www.postgresql.org/docs/19/catalog-pg-database.html).`oid` 참조)<br>이 슬롯과 연관된 데이터베이스의 OID이거나 null입니다. 논리 슬롯에만 연관된 데이터베이스가 있습니다. |
| `database name` ([`pg_database`](https://www.postgresql.org/docs/19/catalog-pg-database.html).`datname` 참조)<br>이 슬롯과 연관된 데이터베이스의 이름이거나 null입니다. 논리 슬롯에만 연관된 데이터베이스가 있습니다. |
| `temporary bool`<br>임시 복제 슬롯이면 true입니다. 임시 슬롯은 디스크에 저장되지 않으며, 오류가 발생하거나 세션이 끝나면 자동으로 삭제됩니다. |
| `active bool`<br>이 슬롯이 현재 스트리밍되고 있으면 true입니다 |
| `active_pid int4`<br>이 슬롯의 데이터를 스트리밍하는 세션의 프로세스 ID입니다. 비활성 상태이면 `NULL`입니다. |
| `xmin xid`<br>이 슬롯이 데이터베이스에 유지하도록 요구하는 가장 오래된 트랜잭션입니다. `VACUUM`은 그 이후의 트랜잭션이 삭제한 튜플을 제거할 수 없습니다. |
| `catalog_xmin xid`<br>시스템 카탈로그에 영향을 주는 트랜잭션 가운데 이 슬롯이 데이터베이스에 유지하도록 요구하는 가장 오래된 트랜잭션입니다. `VACUUM`은 그 이후의 트랜잭션이 삭제한 카탈로그 튜플을 제거할 수 없습니다. |
| `restart_lsn pg_lsn`<br>이 슬롯의 소비자에게 아직 필요할 수 있는 가장 오래된 WAL의 주소(`LSN`)입니다. 따라서 이 LSN이 현재 LSN보다 [max_slot_wal_keep_size](runtime-config-replication.md#GUC-MAX-SLOT-WAL-KEEP-SIZE) 넘게 뒤처지지 않는 한 체크포인트 중에 자동으로 제거되지 않습니다. 이 슬롯의 `LSN`이 예약된 적이 없으면 `NULL`입니다. |
| `confirmed_flush_lsn pg_lsn`<br>논리 슬롯의 소비자가 데이터를 받았다고 확인한 지점까지의 주소(`LSN`)입니다. 이 `LSN` 이전에 커밋된 트랜잭션에 해당하는 데이터는 더 이상 사용할 수 없습니다. 물리 슬롯이면 `NULL`입니다. |
| `wal_status text`<br>이 슬롯이 요구하는 WAL 파일의 가용성입니다. 가능한 값은 다음과 같습니다.<br>• `reserved`는 요구하는 파일이 `max_wal_size` 안에 있음을 의미합니다.<br>• `extended`는 `max_wal_size`를 초과했지만 복제 슬롯이나 `wal_keep_size`에 의해 파일이 아직 유지되고 있음을 의미합니다.<br>• `unreserved`는 슬롯이 더 이상 필요한 WAL 파일을 유지하지 않으며, 그 가운데 일부가 다음 체크포인트에서 제거됨을 의미합니다. 이는 보통 [max_slot_wal_keep_size](runtime-config-replication.md#GUC-MAX-SLOT-WAL-KEEP-SIZE)를 음수가 아닌 값으로 설정했을 때 발생합니다. 이 상태는 `reserved`나 `extended`로 돌아갈 수 있습니다.<br>• `lost`는 이 슬롯을 더 이상 사용할 수 없음을 의미합니다. |
| `safe_wal_size int8`<br>이 슬롯이 "lost" 상태가 될 위험 없이 WAL에 쓸 수 있는 바이트 수입니다. lost 슬롯이거나 `max_slot_wal_keep_size`가 `-1`이면 NULL입니다. |
| `two_phase bool`<br>슬롯이 준비된 트랜잭션의 디코딩에 대해 활성화되어 있으면 true입니다. 물리 슬롯에서는 항상 false입니다. |
| `two_phase_at pg_lsn`<br>준비된 트랜잭션의 디코딩이 활성화된 시작 주소(`LSN`)입니다. `two_phase`가 false인 논리 슬롯과 물리 슬롯에서는 `NULL`입니다. |
| `inactive_since timestamptz`<br>슬롯이 비활성 상태가 된 시각입니다. 슬롯이 현재 스트리밍되고 있으면 `NULL`입니다. 슬롯이 유효하지 않게 되면 이 값은 절대 업데이트되지 않습니다. 주 서버에서 동기화되고 있는 대기 서버 슬롯(`synced` 필드가 `true`인 슬롯)의 경우, `inactive_since`는 슬롯 동기화([47.2.3절](logicaldecoding-explanation.md#LOGICALDECODING-REPLICATION-SLOTS-SYNCHRONIZATION) 참고)가 가장 최근에 중지된 시각을 나타냅니다. 슬롯이 항상 동기화되어 왔으면 `NULL`입니다. 이는 대기 서버 슬롯이 동기화가 중단된 시점을 추적하는 데 도움이 됩니다. |
| `conflicting bool`<br>이 논리 슬롯이 복구와 충돌하여 이제 무효화되었으면 true입니다. 이 열이 true이면 충돌 이유를 `invalidation_reason` 열에서 확인하세요. 물리 슬롯에서는 항상 `NULL`입니다. |
| `invalidation_reason text`<br>슬롯이 무효화된 이유입니다. 논리 슬롯과 물리 슬롯 모두에 설정됩니다. 슬롯이 무효화되지 않았으면 `NULL`입니다. 가능한 값은 다음과 같습니다.<br>• `wal_removed`는 필요한 WAL이 제거되었음을 의미합니다.<br>• `rows_removed`는 필요한 행이 제거되었음을 의미합니다. 논리 슬롯에만 설정됩니다.<br>• `wal_level_insufficient`는 주 서버의 [effective_wal_level](runtime-config-preset.md#GUC-EFFECTIVE-WAL-LEVEL)이 논리 디코딩을 수행하기에 충분하지 않음을 의미합니다. 논리 슬롯에만 설정됩니다.<br>• `idle_timeout`은 슬롯이 구성된 [idle_replication_slot_timeout](runtime-config-replication.md#GUC-IDLE-REPLICATION-SLOT-TIMEOUT) 기간보다 오래 비활성 상태로 있었음을 의미합니다. |
| `failover bool`<br>장애 조치 후 새 주 서버에서 논리적 복제를 재개할 수 있도록 대기 서버로 동기화되도록 활성화된 논리 슬롯이면 true입니다. 물리 슬롯에서는 항상 false입니다. |
| `synced bool`<br>주 서버에서 동기화된 논리 슬롯이면 true입니다. 핫 스탠바이에서 synced 열이 true로 표시된 슬롯은 논리 디코딩에 사용할 수도 없고 수동으로 삭제할 수도 없습니다. 이 열의 값은 주 서버에서 의미가 없습니다. 주 서버에서 열 값은 모든 슬롯에 대해 기본적으로 false이지만, (승격된 대기 서버에서 남은 것이면) true일 수도 있습니다. |
| `slotsync_skip_reasontext`<br>마지막으로 슬롯 동기화를 건너뛴 이유입니다. 슬롯 동기화는 대기 서버에서만 일어나므로 이 열은 주 서버에서 의미가 없습니다. 주로 `synced` 필드가 `true`인 대기 서버의 논리 슬롯과 관련이 있습니다. 슬롯 동기화가 성공했으면 `NULL`입니다. 가능한 값은 다음과 같습니다.<br>• `wal_or_rows_removed`는 필요한 WAL이나 카탈로그 행이 대기 서버에서 이미 제거되었거나 제거될 위험이 있음을 의미합니다.<br>• `wal_not_flushed`는 대기 서버가 장애 조치 슬롯에 예약된 위치에 해당하는 WAL을 플러시하지 않았음을 의미합니다.<br>• `no_consistent_snapshot`은 대기 서버가 `restart_lsn`부터 WAL을 디코딩하기 위한 일관된 스냅숏을 만들 수 없었음을 의미합니다.<br>• `slot_invalidated`는 동기화된 슬롯이 무효화되었음을 의미합니다. |
