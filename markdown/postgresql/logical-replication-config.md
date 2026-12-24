<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-config.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.13. 구성 설정 {#LOGICAL-REPLICATION-CONFIG}

논리적 복제를 사용하려면 여러 구성 옵션을 설정해야 합니다. 이 옵션들은 복제의 한쪽에만 관련됩니다.

## 29.13.1. 발행자 {#LOGICAL-REPLICATION-CONFIG-PUBLISHER}

[`wal_level`](runtime-config-wal.md#GUC-WAL-LEVEL)은 `replica`나 `logical`로 설정해야 합니다.

[`max_replication_slots`](runtime-config-replication.md#GUC-MAX-REPLICATION-SLOTS)는 적어도 연결될 것으로 예상되는 구독 수에 테이블 동기화를 위한 여유분을 더한 값으로 설정해야 합니다.

논리적 복제 슬롯은 [`idle_replication_slot_timeout`](runtime-config-replication.md#GUC-IDLE-REPLICATION-SLOT-TIMEOUT)의 영향도 받습니다.

[`max_wal_senders`](runtime-config-replication.md#GUC-MAX-WAL-SENDERS)는 적어도 `max_replication_slots`에 동시에 연결되는 물리적 복제본의 수를 더한 값으로 설정해야 합니다.

논리적 복제 walsender는 [`wal_sender_timeout`](runtime-config-replication.md#GUC-WAL-SENDER-TIMEOUT)의 영향도 받습니다.

## 29.13.2. 구독자 {#LOGICAL-REPLICATION-CONFIG-SUBSCRIBER}

[`max_active_replication_origins`](runtime-config-replication.md#GUC-MAX-ACTIVE-REPLICATION-ORIGINS)는 적어도 구독자에 추가될 구독 수에 테이블 동기화를 위한 여유분을 더한 값으로 설정해야 합니다.

어떤 구독에서든 [`retain_dead_tuples`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-RETAIN-DEAD-TUPLES)가 활성화되어 있으면 [`max_replication_slots`](runtime-config-replication.md#GUC-MAX-REPLICATION-SLOTS)는 적어도 1로 설정해야 합니다.

[`max_logical_replication_workers`](runtime-config-replication.md#GUC-MAX-LOGICAL-REPLICATION-WORKERS)는 적어도 (리더 적용 워커를 위한) 구독 수에 병렬 적용 워커와 테이블/시퀀스 동기화 워커를 위한 여유분을 더한 값으로 설정해야 합니다.

[`max_worker_processes`](runtime-config-resource.md#GUC-MAX-WORKER-PROCESSES)는 복제 워커를 수용하도록 적어도 ([`max_logical_replication_workers`](runtime-config-replication.md#GUC-MAX-LOGICAL-REPLICATION-WORKERS) + `1`)로 조정해야 할 수 있습니다. 일부 확장과 병렬 쿼리도 `max_worker_processes`에서 워커 슬롯을 가져간다는 점에 유의하세요.

[`max_sync_workers_per_subscription`](runtime-config-replication.md#GUC-MAX-SYNC-WORKERS-PER-SUBSCRIPTION)은 구독을 초기화할 때나 새 테이블을 추가할 때 병렬로 동기화할 수 있는 테이블의 수를 제어합니다. 시퀀스 동기화에도 추가 워커 하나가 필요합니다.

[`max_parallel_apply_workers_per_subscription`](runtime-config-replication.md#GUC-MAX-PARALLEL-APPLY-WORKERS-PER-SUBSCRIPTION)은 구독 매개변수 `streaming = parallel`을 사용할 때 진행 중인 트랜잭션 스트리밍의 병렬 정도를 제어합니다.

논리적 복제 워커는 [`wal_receiver_timeout`](runtime-config-replication.md#GUC-WAL-RECEIVER-TIMEOUT), [`wal_receiver_status_interval`](runtime-config-replication.md#GUC-WAL-RECEIVER-STATUS-INTERVAL), [`wal_retrieve_retry_interval`](runtime-config-replication.md#GUC-WAL-RETRIEVE-RETRY-INTERVAL)의 영향도 받습니다.
