<!-- 원문: https://www.postgresql.org/docs/19/progress-reporting.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 27.4. 진행 상황 보고 {#PROGRESS-REPORTING}

PostgreSQL은 명령을 실행하는 동안 특정 명령의 진행 상황을 보고할 수 있습니다. 현재 진행 상황 보고를 지원하는 명령은 `ANALYZE`, `COPY`, `CREATE INDEX`, `REPACK`(과 더 이상 쓰지 않는 표기인 `CLUSTER`), `VACUUM`, [BASE_BACKUP](https://www.postgresql.org/docs/19/protocol-replication.html#PROTOCOL-REPLICATION-BASE-BACKUP)(즉, [pg_basebackup](app-pgbasebackup.md)이 베이스 백업을 만들기 위해 실행하는 복제 명령)뿐입니다. 이는 향후 확장될 수 있습니다.

## 27.4.1. ANALYZE 진행 상황 보고 {#ANALYZE-PROGRESS-REPORTING}

`ANALYZE`가 실행 중일 때마다 `pg_stat_progress_analyze` 뷰에는 현재 그 명령을 실행 중인 백엔드마다 행이 하나씩 있습니다. 아래 표에서는 보고되는 정보를 설명하고 이를 해석하는 방법에 대한 정보를 제공합니다.

<a id="PG-STAT-PROGRESS-ANALYZE-VIEW"></a>**pg_stat_progress_analyze. `pg_stat_progress_analyze` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>백엔드의 프로세스 ID입니다. |
| `datid oid`<br>이 백엔드가 연결된 데이터베이스의 OID입니다. |
| `datname name`<br>이 백엔드가 연결된 데이터베이스의 이름입니다. |
| `relid oid`<br>분석 중인 테이블의 OID입니다. |
| `phase text`<br>현재 처리 단계입니다. [표 27.42](#ANALYZE-PHASES)를 참고하세요. |
| `sample_blks_total bigint`<br>샘플링할 힙 블록의 총수입니다. |
| `sample_blks_scanned bigint`<br>스캔한 힙 블록의 수입니다. |
| `ext_stats_total bigint`<br>확장 통계의 수입니다. |
| `ext_stats_computed bigint`<br>계산한 확장 통계의 수입니다. 이 카운터는 단계가 `computing extended statistics`일 때만 증가합니다. |
| `child_tables_total bigint`<br>자식 테이블의 수입니다. |
| `child_tables_done bigint`<br>스캔한 자식 테이블의 수입니다. 이 카운터는 단계가 `acquiring inherited sample rows`일 때만 증가합니다. |
| `current_child_table_relid oid`<br>현재 스캔 중인 자식 테이블의 OID입니다. 이 필드는 단계가 `acquiring inherited sample rows`일 때만 유효합니다. |
| `delay_time double precision`<br>비용 기반 지연([19.10.2절](runtime-config-vacuum.md#RUNTIME-CONFIG-RESOURCE-VACUUM-COST) 참고)으로 대기한 총 시간(밀리초)입니다([track_cost_delay_timing](runtime-config-statistics.md#GUC-TRACK-COST-DELAY-TIMING)이 활성화된 경우이며, 그렇지 않으면 0). |
| `started_by text`<br>현재 `ANALYZE` 작업이 시작된 원인을 표시합니다. 가능한 값은 다음과 같습니다.<br>• `manual`: 명시적인 `ANALYZE`나 `ANALYZE` 옵션이 있는 `VACUUM`으로 분석이 시작되었습니다.<br>• `autovacuum`: autovacuum 워커가 분석을 시작했습니다. |

<a id="ANALYZE-PHASES"></a>**표 27.42. ANALYZE 단계**

| 단계 | 설명 |
| --- | --- |
| `initializing` | 명령이 힙 스캔을 시작할 준비를 하고 있습니다. 이 단계는 매우 짧을 것으로 예상됩니다. |
| `acquiring sample rows` | 명령이 현재 샘플 행을 얻기 위해 `relid`로 지정된 테이블을 스캔하고 있습니다. |
| `acquiring inherited sample rows` | 명령이 현재 샘플 행을 얻기 위해 자식 테이블을 스캔하고 있습니다. `child_tables_total`, `child_tables_done`, `current_child_table_relid` 열에 이 단계의 진행 정보가 들어 있습니다. |
| `computing statistics` | 명령이 테이블 스캔 중에 얻은 샘플 행에서 통계를 계산하고 있습니다. |
| `computing extended statistics` | 명령이 테이블 스캔 중에 얻은 샘플 행에서 확장 통계를 계산하고 있습니다. |
| `finalizing analyze` | 명령이 `pg_class`를 업데이트하고 있습니다. 이 단계가 완료되면 `ANALYZE`가 끝납니다. |

!!! note "Note"

    `ONLY` 키워드 없이 파티션된 테이블에 `ANALYZE`를 실행하면 모든 파티션도 재귀적으로 분석된다는 점에 유의하세요. 이 경우 `ANALYZE` 진행 상황은 상속 통계를 수집하는 부모 테이블에 대해 먼저 보고되고, 그다음 각 파티션에 대해 보고됩니다.

## 27.4.2. CLUSTER 진행 상황 보고 {#CLUSTER-PROGRESS-REPORTING}

`REPACK`, `CLUSTER`, `VACUUM FULL`이 실행 중일 때마다 하위 호환성을 위한 `pg_stat_progress_cluster` 뷰에는 현재 이 명령 중 하나를 실행 중인 백엔드마다 행이 하나씩 있습니다. 아래 표에서는 보고되는 정보를 설명하고 이를 해석하는 방법에 대한 정보를 제공합니다.

<a id="PG-STAT-PROGRESS-CLUSTER-VIEW"></a>**pg_stat_progress_cluster. `pg_stat_progress_cluster` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>백엔드의 프로세스 ID입니다. |
| `datid oid`<br>이 백엔드가 연결된 데이터베이스의 OID입니다. |
| `datname name`<br>이 백엔드가 연결된 데이터베이스의 이름입니다. |
| `relid oid`<br>클러스터링 중인 테이블의 OID입니다. |
| `command text`<br>실행 중인 명령입니다. `CLUSTER`나 `VACUUM FULL` 중 하나입니다. 이 뷰는 하위 호환성을 위해서만 존재하므로, 인덱스 순서가 요청되면 `REPACK` 명령을 `CLUSTER`로 바꾸어 표시하고 그렇지 않으면 `VACUUM FULL`로 바꾸어 표시합니다. |
| `phase text`<br>현재 처리 단계입니다. [표 27.44](#CLUSTER-PHASES)를 참고하세요. |
| `cluster_index_relid oid`<br>다시 작성되는 테이블의 순서를 정의하는 인덱스의 OID이며, 인덱스 순서가 요청되지 않았으면 0입니다. |
| `heap_tuples_scanned bigint`<br>스캔한 힙 튜플의 수입니다. 이 카운터는 단계가 `seq scanning heap`, `index scanning heap`, `writing new heap`일 때만 증가합니다. |
| `heap_tuples_written bigint`<br>기록한 힙 튜플의 수입니다. 이 카운터는 단계가 `seq scanning heap`, `index scanning heap`, `writing new heap`일 때만 증가합니다. |
| `heap_blks_total bigint`<br>테이블에 있는 힙 블록의 총수입니다. 이 수는 `seq scanning heap`이 시작되는 시점을 기준으로 보고됩니다. |
| `heap_blks_scanned bigint`<br>스캔한 힙 블록의 수입니다. 이 카운터는 단계가 `seq scanning heap`일 때만 증가합니다. |
| `index_rebuild_count bigint`<br>다시 구축한 인덱스의 수입니다. 이 카운터는 단계가 `rebuilding index`일 때만 증가합니다. |

<a id="CLUSTER-PHASES"></a>**표 27.44. CLUSTER와 VACUUM FULL 단계**

| 단계 | 설명 |
| --- | --- |
| `initializing` | 명령이 힙 스캔을 시작할 준비를 하고 있습니다. 이 단계는 매우 짧을 것으로 예상됩니다. |
| `seq scanning heap` | 명령이 현재 순차 스캔을 사용하여 테이블을 스캔하고 있습니다. |
| `index scanning heap` | `CLUSTER`가 현재 인덱스 스캔을 사용하여 테이블을 스캔하고 있습니다. |
| `sorting tuples` | `CLUSTER`가 현재 튜플을 정렬하고 있습니다. |
| `writing new heap` | `CLUSTER`가 현재 새 힙을 기록하고 있습니다. |
| `swapping relation files` | 명령이 현재 새로 만든 파일을 제자리로 교체하고 있습니다. |
| `rebuilding index` | 명령이 현재 인덱스를 다시 구축하고 있습니다. |
| `performing final cleanup` | 명령이 최종 정리를 수행하고 있습니다. 이 단계가 완료되면 `CLUSTER`나 `VACUUM FULL`이 끝납니다. |

## 27.4.3. COPY 진행 상황 보고 {#COPY-PROGRESS-REPORTING}

`COPY`가 실행 중일 때마다 `pg_stat_progress_copy` 뷰에는 현재 `COPY` 명령을 실행 중인 백엔드마다 행이 하나씩 있습니다. 아래 표에서는 보고되는 정보를 설명하고 이를 해석하는 방법에 대한 정보를 제공합니다.

<a id="PG-STAT-PROGRESS-COPY-VIEW"></a>**pg_stat_progress_copy. `pg_stat_progress_copy` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>백엔드의 프로세스 ID입니다. |
| `datid oid`<br>이 백엔드가 연결된 데이터베이스의 OID입니다. |
| `datname name`<br>이 백엔드가 연결된 데이터베이스의 이름입니다. |
| `relid oid`<br>`COPY` 명령이 실행되는 테이블의 OID입니다. `SELECT` 쿼리에서 복사하면 `0`으로 설정됩니다. |
| `command text`<br>실행 중인 명령입니다. `COPY FROM` 또는 `COPY TO`입니다. |
| `type text`<br>데이터를 읽거나 쓰는 I/O 유형입니다. `FILE`, `PROGRAM`, `PIPE`(`COPY FROM STDIN`과 `COPY TO STDOUT`의 경우), `CALLBACK`(예를 들어 논리적 복제의 초기 테이블 동기화 중에 사용) 중 하나입니다. |
| `bytes_processed bigint`<br>`COPY` 명령이 이미 처리한 바이트 수입니다. |
| `bytes_total bigint`<br>`COPY FROM` 명령의 원본 파일 크기(바이트)입니다. 사용할 수 없으면 `0`으로 설정됩니다. |
| `tuples_processed bigint`<br>`COPY` 명령이 이미 처리한 튜플의 수입니다. |
| `tuples_excluded bigint`<br>`COPY` 명령의 `WHERE` 절로 제외되어 처리되지 않은 튜플의 수입니다. |
| `tuples_skipped bigint`<br>형식이 잘못된 데이터가 들어 있어 건너뛴 튜플의 수입니다. 이 카운터는 `ON_ERROR` 옵션에 `ignore`를 지정했을 때만 증가합니다. |

## 27.4.4. CREATE INDEX 진행 상황 보고 {#CREATE-INDEX-PROGRESS-REPORTING}

`CREATE INDEX`나 `REINDEX`가 실행 중일 때마다 `pg_stat_progress_create_index` 뷰에는 현재 인덱스를 생성 중인 백엔드마다 행이 하나씩 있습니다. 아래 표에서는 보고되는 정보를 설명하고 이를 해석하는 방법에 대한 정보를 제공합니다.

<a id="PG-STAT-PROGRESS-CREATE-INDEX-VIEW"></a>**pg_stat_progress_create_index. `pg_stat_progress_create_index` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>인덱스를 생성하는 백엔드의 프로세스 ID입니다. |
| `datid oid`<br>이 백엔드가 연결된 데이터베이스의 OID입니다. |
| `datname name`<br>이 백엔드가 연결된 데이터베이스의 이름입니다. |
| `relid oid`<br>인덱스가 생성되는 테이블의 OID입니다. |
| `index_relid oid`<br>생성하거나 다시 인덱싱하는 인덱스의 OID입니다. 동시 모드가 아닌 `CREATE INDEX` 중에는 0입니다. |
| `command text`<br>구체적인 명령 유형입니다. `CREATE INDEX`, `CREATE INDEX CONCURRENTLY`, `REINDEX`, `REINDEX CONCURRENTLY` 중 하나입니다. |
| `phase text`<br>인덱스 생성의 현재 처리 단계입니다. [표 27.47](#CREATE-INDEX-PHASES)을 참고하세요. |
| `lockers_total bigint`<br>해당하는 경우 기다려야 할 잠금 보유자의 총수입니다. |
| `lockers_done bigint`<br>이미 기다린 잠금 보유자의 수입니다. |
| `current_locker_pid bigint`<br>현재 기다리고 있는 잠금 보유자의 프로세스 ID입니다. |
| `blocks_total bigint`<br>현재 단계에서 처리할 블록의 총수입니다. |
| `blocks_done bigint`<br>현재 단계에서 이미 처리한 블록의 수입니다. |
| `tuples_total bigint`<br>현재 단계에서 처리할 튜플의 총수입니다. |
| `tuples_done bigint`<br>현재 단계에서 이미 처리한 튜플의 수입니다. |
| `partitions_total bigint`<br>직접 파티션과 간접 파티션을 모두 포함하여 인덱스를 생성하거나 연결할 파티션의 총수입니다. `REINDEX` 중이거나 인덱스가 파티션되어 있지 않으면 `0`입니다. |
| `partitions_done bigint`<br>직접 파티션과 간접 파티션을 모두 포함하여 인덱스가 이미 생성되거나 연결된 파티션의 수입니다. `REINDEX` 중이거나 인덱스가 파티션되어 있지 않으면 `0`입니다. |

<a id="CREATE-INDEX-PHASES"></a>**표 27.47. CREATE INDEX 단계**

| 단계 | 설명 |
| --- | --- |
| `initializing` | `CREATE INDEX`나 `REINDEX`가 인덱스를 생성할 준비를 하고 있습니다. 이 단계는 매우 짧을 것으로 예상됩니다. |
| `waiting for writers before build` | `CREATE INDEX CONCURRENTLY`나 `REINDEX CONCURRENTLY`가 테이블을 볼 수 있는 쓰기 잠금을 가진 트랜잭션이 끝나기를 기다리고 있습니다. 동시 모드가 아니면 이 단계를 건너뜁니다. `lockers_total`, `lockers_done`, `current_locker_pid` 열에 이 단계의 진행 정보가 들어 있습니다. |
| `building index` | 접근 방법별 코드가 인덱스를 구축하고 있습니다. 이 단계에서 진행 상황 보고를 지원하는 접근 방법은 자체 진행 데이터를 채우며, 하위 단계가 이 열에 표시됩니다. 일반적으로 `blocks_total`과 `blocks_done`에 진행 데이터가 들어 있으며, `tuples_total`과 `tuples_done`에도 들어 있을 수 있습니다. |
| `waiting for writers before validation` | `CREATE INDEX CONCURRENTLY`나 `REINDEX CONCURRENTLY`가 테이블에 쓸 수 있는 쓰기 잠금을 가진 트랜잭션이 끝나기를 기다리고 있습니다. 동시 모드가 아니면 이 단계를 건너뜁니다. `lockers_total`, `lockers_done`, `current_locker_pid` 열에 이 단계의 진행 정보가 들어 있습니다. |
| `index validation: scanning index` | `CREATE INDEX CONCURRENTLY`가 검증해야 할 튜플을 찾기 위해 인덱스를 스캔하고 있습니다. 동시 모드가 아니면 이 단계를 건너뜁니다. `blocks_total`(인덱스의 총 크기로 설정됨)과 `blocks_done` 열에 이 단계의 진행 정보가 들어 있습니다. |
| `index validation: sorting tuples` | `CREATE INDEX CONCURRENTLY`가 인덱스 스캔 단계의 출력을 정렬하고 있습니다. |
| `index validation: scanning table` | `CREATE INDEX CONCURRENTLY`가 앞의 두 단계에서 수집한 인덱스 튜플을 검증하기 위해 테이블을 스캔하고 있습니다. 동시 모드가 아니면 이 단계를 건너뜁니다. `blocks_total`(테이블의 총 크기로 설정됨)과 `blocks_done` 열에 이 단계의 진행 정보가 들어 있습니다. |
| `waiting for old snapshots` | `CREATE INDEX CONCURRENTLY`나 `REINDEX CONCURRENTLY`가 테이블을 볼 수 있는 트랜잭션이 스냅숏을 해제하기를 기다리고 있습니다. 동시 모드가 아니면 이 단계를 건너뜁니다. `lockers_total`, `lockers_done`, `current_locker_pid` 열에 이 단계의 진행 정보가 들어 있습니다. |
| `waiting for readers before marking dead` | `REINDEX CONCURRENTLY`가 이전 인덱스를 죽은 것으로 표시하기 전에, 테이블에 읽기 잠금을 가진 트랜잭션이 끝나기를 기다리고 있습니다. 동시 모드가 아니면 이 단계를 건너뜁니다. `lockers_total`, `lockers_done`, `current_locker_pid` 열에 이 단계의 진행 정보가 들어 있습니다. |
| `waiting for readers before dropping` | `REINDEX CONCURRENTLY`가 이전 인덱스를 삭제하기 전에, 테이블에 읽기 잠금을 가진 트랜잭션이 끝나기를 기다리고 있습니다. 동시 모드가 아니면 이 단계를 건너뜁니다. `lockers_total`, `lockers_done`, `current_locker_pid` 열에 이 단계의 진행 정보가 들어 있습니다. |

## 27.4.5. REPACK 진행 상황 보고 {#REPACK-PROGRESS-REPORTING}

`REPACK`, `CLUSTER`, `VACUUM FULL`이 실행 중일 때마다 `pg_stat_progress_repack` 뷰에는 현재 이 명령 중 하나를 실행 중인 백엔드마다 행이 하나씩 있습니다. 아래 표에서는 보고되는 정보를 설명하고 이를 해석하는 방법에 대한 정보를 제공합니다.

<a id="PG-STAT-PROGRESS-REPACK-VIEW"></a>**pg_stat_progress_repack. `pg_stat_progress_repack` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>백엔드의 프로세스 ID입니다. |
| `datid oid`<br>이 백엔드가 연결된 데이터베이스의 OID입니다. |
| `datname name`<br>이 백엔드가 연결된 데이터베이스의 이름입니다. |
| `relid oid`<br>처리 중인 테이블의 OID입니다. |
| `command text`<br>실행 중인 명령입니다. `CLUSTER`, `REPACK`, `VACUUM FULL` 중 하나입니다. |
| `phase text`<br>현재 처리 단계입니다. [표 27.49](#REPACK-PHASES)를 참고하세요. |
| `repack_index_relid oid`<br>다시 작성되는 테이블의 순서를 정의하는 인덱스의 OID이며, 인덱스 순서가 요청되지 않았으면 0입니다. |
| `heap_tuples_scanned bigint`<br>스캔한 힙 튜플의 수입니다. 이 카운터는 단계가 `seq scanning heap`, `index scanning heap`, `writing new heap`일 때만 증가합니다. |
| `heap_tuples_inserted bigint`<br>삽입한 힙 튜플의 수입니다. 이 카운터는 단계가 `seq scanning heap`, `index scanning heap`, `writing new heap`, `catch-up`일 때만 증가합니다. |
| `heap_tuples_updated bigint`<br>업데이트한 힙 튜플의 수입니다. 이 카운터는 단계가 `catch-up`일 때만 증가합니다. |
| `heap_tuples_deleted bigint`<br>삭제한 힙 튜플의 수입니다. 이 카운터는 단계가 `catch-up`일 때만 증가합니다. |
| `heap_blks_total bigint`<br>테이블에 있는 힙 블록의 총수입니다. 이 수는 `seq scanning heap`이 시작되는 시점을 기준으로 보고됩니다. |
| `heap_blks_scanned bigint`<br>스캔한 힙 블록의 수입니다. 이 카운터는 단계가 `seq scanning heap`일 때만 증가합니다. |
| `index_rebuild_count bigint`<br>다시 구축한 인덱스의 수입니다. 이 카운터는 단계가 `rebuilding index`일 때만 증가합니다. |

<a id="REPACK-PHASES"></a>**표 27.49. REPACK 단계**

| 단계 | 설명 |
| --- | --- |
| `initializing` | 명령이 힙 스캔을 시작할 준비를 하고 있습니다. 이 단계는 매우 짧을 것으로 예상되지만, `REPACK CONCURRENTLY`는 예외이며 이 경우 논리적 디코딩을 활성화한 다음 초기화하는 것도 이 단계에 포함됩니다. [effective_wal_level](runtime-config-preset.md#GUC-EFFECTIVE-WAL-LEVEL)이 이미 `logical`이면 활성화에서 할 일이 없습니다. 그렇지 않으면 논리적 디코딩에 필요한 추가 WAL 정보를 쓰기 시작했음을 모든 프로세스가 확인할 때까지 기다립니다. 그런 다음 초기화는 이 대기가 진행되는 동안 시작된 것을 포함하여 트랜잭션 ID가 할당된 트랜잭션이 끝나기를 기다리므로, 이 단계는 명령이 시작될 때 실행 중이던 가장 긴 트랜잭션보다 오래 걸릴 수 있습니다. 여기에는 끝날 때까지 트랜잭션 ID를 보유하는 다른 `REPACK CONCURRENTLY`도 포함됩니다. |
| `seq scanning heap` | 명령이 현재 순차 스캔을 사용하여 테이블을 스캔하고 있습니다. |
| `index scanning heap` | `REPACK`이 현재 인덱스 스캔을 사용하여 테이블을 스캔하고 있습니다. |
| `sorting tuples` | `REPACK`이 현재 튜플을 정렬하고 있습니다. |
| `writing new heap` | `REPACK`이 현재 새 힙을 기록하고 있습니다. |
| `catch-up` | `REPACK CONCURRENTLY`가 현재 앞의 단계 중에 다른 트랜잭션이 실행한 DML 명령을 처리하고 있습니다. 이 단계에는 파일을 교체하는 데 필요한 `ACCESS EXCLUSIVE` 잠금을 기다리는 것도 포함되므로, 충돌하는 잠금에 차단된 명령은 이 단계에 머무릅니다. 동시 모드가 아니면 이 단계를 건너뜁니다. |
| `swapping relation files` | 명령이 현재 새로 만든 파일을 제자리로 교체하고 있습니다. |
| `rebuilding index` | 명령이 현재 인덱스를 다시 구축하고 있습니다. |
| `performing final cleanup` | 명령이 최종 정리를 수행하고 있습니다. 이 단계가 완료되면 `REPACK`이 끝납니다. |

## 27.4.6. VACUUM 진행 상황 보고 {#VACUUM-PROGRESS-REPORTING}

`VACUUM`이 실행 중일 때마다 `pg_stat_progress_vacuum` 뷰에는 현재 vacuum을 수행 중인 백엔드(autovacuum 워커 프로세스 포함)마다 행이 하나씩 있습니다. 아래 표에서는 보고되는 정보를 설명하고 이를 해석하는 방법에 대한 정보를 제공합니다. `VACUUM FULL` 명령의 진행 상황은 `pg_stat_progress_repack`을 통해 보고되며, 하위 호환성을 위한 `pg_stat_progress_cluster`를 통해서도 볼 수 있습니다. `VACUUM FULL`과 `CLUSTER`는 모두 테이블을 다시 작성하지만 일반 `VACUUM`은 제자리에서 수정하기만 하기 때문입니다. [27.4.5절](#REPACK-PROGRESS-REPORTING)과 [27.4.2절](#CLUSTER-PROGRESS-REPORTING)을 참고하세요.

<a id="PG-STAT-PROGRESS-VACUUM-VIEW"></a>**pg_stat_progress_vacuum. `pg_stat_progress_vacuum` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>백엔드의 프로세스 ID입니다. |
| `datid oid`<br>이 백엔드가 연결된 데이터베이스의 OID입니다. |
| `datname name`<br>이 백엔드가 연결된 데이터베이스의 이름입니다. |
| `relid oid`<br>vacuum 중인 테이블의 OID입니다. |
| `phase text`<br>vacuum의 현재 처리 단계입니다. [표 27.51](#VACUUM-PHASES)을 참고하세요. |
| `heap_blks_total bigint`<br>테이블에 있는 힙 블록의 총수입니다. 이 수는 스캔이 시작되는 시점을 기준으로 보고됩니다. 나중에 추가된 블록은 이 `VACUUM`이 방문하지 않습니다(방문할 필요도 없습니다). |
| `heap_blks_scanned bigint`<br>스캔한 힙 블록의 수입니다. 스캔을 최적화하는 데 [가시성 맵](https://www.postgresql.org/docs/19/storage-vm.html)이 사용되므로 일부 블록은 검사 없이 건너뜁니다. 건너뛴 블록도 이 총수에 포함되므로, vacuum이 완료되면 이 수는 결국 `heap_blks_total`과 같아집니다. 이 카운터는 단계가 `scanning heap`일 때만 증가합니다. |
| `heap_blks_vacuumed bigint`<br>vacuum한 힙 블록의 수입니다. 테이블에 인덱스가 없는 경우를 제외하면 이 카운터는 단계가 `vacuuming heap`일 때만 증가합니다. 죽은 튜플이 없는 블록은 건너뛰므로 카운터가 때때로 크게 건너뛰며 증가할 수 있습니다. |
| `index_vacuum_count bigint`<br>완료된 인덱스 vacuum 주기의 수입니다. |
| `max_dead_tuple_bytes bigint`<br>[maintenance_work_mem](runtime-config-resource.md#GUC-MAINTENANCE-WORK-MEM)을 기준으로, 인덱스 vacuum 주기를 수행하기 전에 저장할 수 있는 죽은 튜플 데이터의 양입니다. |
| `dead_tuple_bytes bigint`<br>마지막 인덱스 vacuum 주기 이후 수집한 죽은 튜플 데이터의 양입니다. |
| `num_dead_item_ids bigint`<br>마지막 인덱스 vacuum 주기 이후 수집한 죽은 항목 식별자의 수입니다. |
| `indexes_total bigint`<br>vacuum하거나 정리할 인덱스의 총수입니다. 이 수는 `vacuuming indexes` 단계나 `cleaning up indexes` 단계가 시작될 때 보고됩니다. |
| `indexes_processed bigint`<br>처리한 인덱스의 수입니다. 이 카운터는 단계가 `vacuuming indexes`나 `cleaning up indexes`일 때만 증가합니다. |
| `delay_time double precision`<br>비용 기반 지연([19.10.2절](runtime-config-vacuum.md#RUNTIME-CONFIG-RESOURCE-VACUUM-COST) 참고)으로 대기한 총 시간(밀리초)입니다([track_cost_delay_timing](runtime-config-statistics.md#GUC-TRACK-COST-DELAY-TIMING)이 활성화된 경우이며, 그렇지 않으면 0). 연결된 병렬 워커가 대기한 시간도 포함됩니다. 하지만 병렬 워커는 대기 시간을 1초에 한 번보다 자주 보고하지 않으므로, 보고된 값은 약간 오래된 것일 수 있습니다. |
| `mode text`<br>현재 `VACUUM` 작업이 실행 중인 모드입니다. 각 모드에 대한 자세한 내용은 [24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)를 참고하세요. 가능한 값은 다음과 같습니다.<br>• `normal`: 작업이 표준 vacuum을 수행하고 있습니다. 적극적인 모드로 실행할 필요가 없고 안전장치 모드로 작동하고 있지도 않습니다.<br>• `aggressive`: 작업이 적극적인 vacuum을 실행하고 있으며, 전체 동결로 표시되지 않은 모든 페이지를 스캔해야 합니다. 매개변수 [vacuum_freeze_table_age](runtime-config-vacuum.md#GUC-VACUUM-FREEZE-TABLE-AGE)와 [vacuum_multixact_freeze_table_age](runtime-config-vacuum.md#GUC-VACUUM-MULTIXACT-FREEZE-TABLE-AGE)가 테이블에 적극적인 vacuum이 필요한 시점을 결정합니다.<br>• `failsafe`: vacuum이 안전장치 모드로 들어갔으며, 이 모드에서는 트랜잭션 ID나 멀티트랜잭션 ID 순환 장애를 피하는 데 필요한 최소한의 작업만 수행합니다. 매개변수 [vacuum_failsafe_age](runtime-config-vacuum.md#GUC-VACUUM-FAILSAFE-AGE)와 [vacuum_multixact_failsafe_age](runtime-config-vacuum.md#GUC-VACUUM-MULTIXACT-FAILSAFE-AGE)가 vacuum이 안전장치 모드로 들어가는 시점을 결정합니다. vacuum은 이 모드로 시작하거나 실행 중에 이 모드로 전환할 수 있습니다. 작업 중에 `mode` 열의 값이 다른 모드에서 `failsafe`로 바뀔 수 있습니다. |
| `started_by text`<br>현재 `VACUUM` 작업이 시작된 원인을 표시합니다. 가능한 값은 다음과 같습니다.<br>• `manual`: 명시적인 `VACUUM` 명령으로 vacuum이 시작되었습니다.<br>• `autovacuum`: autovacuum 워커가 vacuum을 시작했습니다. autovacuum 워커가 실행하는 vacuum은 잠금 충돌로 중단될 수 있습니다.<br>• `autovacuum_wraparound`: 트랜잭션 ID나 멀티트랜잭션 ID 순환을 막기 위해 autovacuum 워커가 vacuum을 시작했습니다. 순환 방지를 위해 실행되는 vacuum은 잠금 충돌로 중단되지 않습니다. |

<a id="VACUUM-PHASES"></a>**표 27.51. VACUUM 단계**

| 단계 | 설명 |
| --- | --- |
| `initializing` | `VACUUM`이 힙 스캔을 시작할 준비를 하고 있습니다. 이 단계는 매우 짧을 것으로 예상됩니다. |
| `scanning heap` | `VACUUM`이 현재 힙을 스캔하고 있습니다. 필요하면 각 페이지를 가지치기하고 조각 모음을 하며, 동결 활동을 수행할 수도 있습니다. `heap_blks_scanned` 열을 사용하여 스캔의 진행 상황을 모니터링할 수 있습니다. |
| `vacuuming indexes` | `VACUUM`이 현재 인덱스를 vacuum하고 있습니다. 테이블에 인덱스가 있으면, 힙을 완전히 스캔한 후 vacuum마다 적어도 한 번 일어납니다. [maintenance_work_mem](runtime-config-resource.md#GUC-MAINTENANCE-WORK-MEM)(또는 autovacuum의 경우 설정되어 있으면 [autovacuum_work_mem](runtime-config-resource.md#GUC-AUTOVACUUM-WORK-MEM))이 발견된 죽은 튜플의 수를 저장하기에 부족하면 vacuum마다 여러 번 일어날 수 있습니다. |
| `vacuuming heap` | `VACUUM`이 현재 힙을 vacuum하고 있습니다. 힙을 vacuum하는 것은 힙을 스캔하는 것과 다르며, 인덱스를 vacuum할 때마다 그 후에 일어납니다. `heap_blks_scanned`가 `heap_blks_total`보다 작으면 이 단계가 완료된 후 시스템이 힙 스캔으로 돌아갑니다. 그렇지 않으면 이 단계가 완료된 후 인덱스 정리를 시작합니다. |
| `cleaning up indexes` | `VACUUM`이 현재 인덱스를 정리하고 있습니다. 이는 힙을 완전히 스캔하고 인덱스와 힙의 vacuum을 모두 완료한 후에 일어납니다. |
| `truncating heap` | `VACUUM`이 현재 릴레이션 끝의 빈 페이지를 운영 체제에 반환하기 위해 힙을 자르고 있습니다. 이는 인덱스를 정리한 후에 일어납니다. |
| `performing final cleanup` | `VACUUM`이 최종 정리를 수행하고 있습니다. 이 단계에서 `VACUUM`은 여유 공간 맵을 vacuum하고, `pg_class`의 통계를 업데이트하고, 누적 통계 시스템에 통계를 보고합니다. 이 단계가 완료되면 `VACUUM`이 끝납니다. |

## 27.4.7. 베이스 백업 진행 상황 보고 {#BASEBACKUP-PROGRESS-REPORTING}

pg_basebackup 같은 애플리케이션이 베이스 백업을 만들고 있을 때마다 `pg_stat_progress_basebackup` 뷰에는 현재 `BASE_BACKUP` 복제 명령을 실행하고 백업을 스트리밍 중인 WAL 송신 프로세스마다 행이 하나씩 있습니다. 아래 표에서는 보고되는 정보를 설명하고 이를 해석하는 방법에 대한 정보를 제공합니다.

<a id="PG-STAT-PROGRESS-BASEBACKUP-VIEW"></a>**pg_stat_progress_basebackup. `pg_stat_progress_basebackup` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>WAL 송신 프로세스의 프로세스 ID입니다. |
| `phase text`<br>현재 처리 단계입니다. [표 27.53](#BASEBACKUP-PHASES)을 참고하세요. |
| `backup_total bigint`<br>스트리밍할 데이터의 총량입니다. 서버 쪽 압축 전의 아카이브 데이터를 셉니다. 추정치는 `streaming database files` 단계가 시작되는 시점을 기준으로 보고됩니다. `streaming database files` 단계 중에 데이터베이스가 변경될 수 있고 나중에 WAL 로그가 백업에 포함될 수 있으므로, 이는 근사치일 뿐이라는 점에 유의하세요. 스트리밍한 데이터의 양이 추정된 총 크기를 초과하면 이 값은 항상 `backup_streamed`와 같습니다. pg_basebackup에서 추정을 비활성화하면(즉, `--no-estimate-size` 옵션을 지정하면) `NULL`입니다. |
| `backup_streamed bigint`<br>스트리밍한 데이터의 양입니다. 서버 쪽 압축 전의 아카이브 데이터를 셉니다. 이 카운터는 단계가 `streaming database files`나 `transferring wal files`일 때만 증가합니다. |
| `tablespaces_total bigint`<br>스트리밍할 테이블스페이스의 총수입니다. |
| `tablespaces_streamed bigint`<br>스트리밍한 테이블스페이스의 수입니다. 이 카운터는 단계가 `streaming database files`일 때만 증가합니다. |
| `backup_type text`<br>백업 유형입니다. `full`이나 `incremental`입니다. |

<a id="BASEBACKUP-PHASES"></a>**표 27.53. 베이스 백업 단계**

| 단계 | 설명 |
| --- | --- |
| `initializing` | WAL 송신 프로세스가 백업을 시작할 준비를 하고 있습니다. 이 단계는 매우 짧을 것으로 예상됩니다. |
| `waiting for checkpoint to finish` | WAL 송신 프로세스가 현재 베이스 백업을 만들 준비를 하기 위해 `pg_backup_start`를 수행하고 있으며, 백업 시작 체크포인트가 끝나기를 기다리고 있습니다. |
| `estimating backup size` | WAL 송신 프로세스가 현재 베이스 백업으로 스트리밍할 데이터베이스 파일의 총량을 추정하고 있습니다. |
| `streaming database files` | WAL 송신 프로세스가 현재 데이터베이스 파일을 베이스 백업으로 스트리밍하고 있습니다. |
| `waiting for wal archiving to finish` | WAL 송신 프로세스가 현재 백업을 끝내기 위해 `pg_backup_stop`을 수행하고 있으며, 베이스 백업에 필요한 모든 WAL 파일이 성공적으로 아카이브되기를 기다리고 있습니다. pg_basebackup에 `--wal-method=none`이나 `--wal-method=stream`을 지정하면 이 단계가 완료될 때 백업이 끝납니다. |
| `transferring wal files` | WAL 송신 프로세스가 현재 백업 중에 생성된 모든 WAL 로그를 전송하고 있습니다. pg_basebackup에 `--wal-method=fetch`를 지정하면 이 단계는 `waiting for wal archiving to finish` 단계 후에 일어납니다. 이 단계가 완료되면 백업이 끝납니다. |
