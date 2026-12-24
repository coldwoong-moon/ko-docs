<!-- 원문: https://www.postgresql.org/docs/19/monitoring-stats.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 27.2. 누적 통계 시스템 {#MONITORING-STATS}

PostgreSQL의 *누적 통계 시스템*은 서버 활동에 대한 정보의 수집과 보고를 지원합니다. 현재 테이블과 인덱스에 대한 접근을 디스크 블록 단위와 개별 행 단위로 모두 셉니다. 각 테이블의 총 행 수와 각 테이블의 vacuum 및 analyze 작업에 대한 정보도 셉니다. 활성화하면 사용자 정의 함수의 호출 횟수와 각 함수에서 소비한 총 시간도 셉니다.

PostgreSQL은 다른 서버 프로세스가 현재 실행 중인 정확한 명령이나 시스템에 존재하는 다른 연결처럼, 지금 시스템에서 정확히 무슨 일이 일어나고 있는지에 대한 동적 정보를 보고하는 것도 지원합니다. 이 기능은 누적 통계 시스템과 독립적입니다.

## 27.2.1. 통계 수집 구성 {#MONITORING-STATS-SETUP}

통계 수집은 쿼리 실행에 약간의 오버헤드를 더하므로, 정보를 수집하거나 수집하지 않도록 시스템을 구성할 수 있습니다. 이는 일반적으로 `postgresql.conf`에 설정하는 구성 매개변수로 제어합니다. (구성 매개변수 설정에 대한 자세한 내용은 [19장](runtime-config.md)을 참고하세요.)

매개변수 [track_activities](runtime-config-statistics.md#GUC-TRACK-ACTIVITIES)는 모든 서버 프로세스가 현재 실행 중인 명령의 모니터링을 활성화합니다.

매개변수 [track_cost_delay_timing](runtime-config-statistics.md#GUC-TRACK-COST-DELAY-TIMING)은 비용 기반 vacuum 지연의 모니터링을 활성화합니다.

매개변수 [track_counts](runtime-config-statistics.md#GUC-TRACK-COUNTS)는 테이블과 인덱스 접근에 대한 누적 통계를 수집할지 제어합니다.

매개변수 [track_functions](runtime-config-statistics.md#GUC-TRACK-FUNCTIONS)는 사용자 정의 함수 사용의 추적을 활성화합니다.

매개변수 [track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)은 블록 읽기, 쓰기, 확장, fsync 시간의 모니터링을 활성화합니다.

매개변수 [track_wal_io_timing](runtime-config-statistics.md#GUC-TRACK-WAL-IO-TIMING)은 WAL 읽기, 쓰기, fsync 시간의 모니터링을 활성화합니다.

일반적으로 이 매개변수들은 모든 서버 프로세스에 적용되도록 `postgresql.conf`에 설정하지만, [SET](sql-set.md) 명령을 사용하여 개별 세션에서 켜거나 끌 수 있습니다. (일반 사용자가 관리자에게 자신의 활동을 숨기지 못하도록, 슈퍼유저만 `SET`으로 이 매개변수들을 변경할 수 있습니다.)

누적 통계는 공유 메모리에 수집됩니다. 모든 PostgreSQL 프로세스는 통계를 로컬에서 수집한 다음, 적절한 간격으로 공유 데이터를 업데이트합니다. 물리적 복제본을 포함한 서버가 정상적으로 종료되면, 서버를 다시 시작해도 통계를 유지할 수 있도록 통계 데이터의 영구 사본이 `pg_stat` 하위 디렉터리에 저장됩니다. 반대로 비정상 종료 후 시작할 때(예: 즉시 종료나 서버 충돌 후, 베이스 백업에서 시작, 시점 복구)는 모든 통계 카운터가 초기화됩니다.

## 27.2.2. 통계 보기 {#MONITORING-STATS-VIEWS}

시스템의 현재 상태를 보여 주는, [표 27.1](#MONITORING-STATS-DYNAMIC-VIEWS-TABLE)에 나열된 여러 미리 정의된 뷰를 사용할 수 있습니다. 누적된 통계를 보여 주는, [표 27.2](#MONITORING-STATS-VIEWS-TABLE)에 나열된 다른 여러 뷰도 있습니다. 또는 [27.2.29절](#MONITORING-STATS-FUNCTIONS)에서 설명하는 대로 기반이 되는 누적 통계 함수를 사용하여 사용자 정의 뷰를 만들 수 있습니다.

누적 통계 뷰와 함수를 사용하여 수집된 데이터를 모니터링할 때는 정보가 즉시 업데이트되지 않는다는 점을 아는 것이 중요합니다. 각 개별 서버 프로세스는 유휴 상태가 되기 직전에 누적된 통계를 공유 메모리로 플러시하지만, `PGSTAT_MIN_INTERVAL`밀리초(서버를 빌드할 때 변경하지 않았으면 1초)에 한 번보다 자주 하지는 않습니다. 따라서 아직 진행 중인 쿼리나 트랜잭션은 표시되는 합계에 영향을 주지 않으며, 표시되는 정보는 실제 활동보다 뒤처집니다. 하지만 `track_activities`가 수집하는 현재 쿼리 정보는 항상 최신입니다.

또 다른 중요한 점은, 서버 프로세스가 누적된 통계를 표시하도록 요청받으면 기본 구성에서는 접근한 값이 현재 트랜잭션이 끝날 때까지 캐시된다는 것입니다. 따라서 현재 트랜잭션을 계속하는 한 통계는 고정된 정보를 보여 줍니다. 마찬가지로 모든 세션의 현재 쿼리에 대한 정보는 트랜잭션 안에서 그런 정보를 처음 요청할 때 수집되며, 트랜잭션 내내 같은 정보가 표시됩니다. 이는 버그가 아니라 기능입니다. 숫자가 도중에 바뀔까 걱정하지 않고 통계에 여러 쿼리를 수행하고 결과를 서로 연관시킬 수 있기 때문입니다. 통계를 대화형으로 분석하거나 비용이 많이 드는 쿼리로 분석할 때는, 개별 통계에 접근하는 시점의 차이 때문에 캐시된 통계에 상당한 왜곡이 생길 수 있습니다. 왜곡을 최소화하려면 `stats_fetch_consistency`를 `snapshot`으로 설정할 수 있지만, 필요 없는 통계 데이터를 캐시하느라 메모리 사용량이 늘어납니다. 반대로 통계에 한 번만 접근한다는 것을 안다면 접근한 통계를 캐시할 필요가 없으며, `stats_fetch_consistency`를 `none`으로 설정하여 캐시를 피할 수 있습니다. `pg_stat_clear_snapshot()`을 호출하여 현재 트랜잭션의 통계 스냅숏이나 캐시된 값(있는 경우)을 버릴 수 있습니다. 다음에 통계 정보를 사용하면 (snapshot 모드에서는) 새 스냅숏이 만들어지거나 (cache 모드에서는) 접근한 통계가 캐시됩니다.

트랜잭션은 `pg_stat_xact_all_tables`, `pg_stat_xact_sys_tables`, `pg_stat_xact_user_tables`, `pg_stat_xact_user_functions` 뷰에서 (아직 공유 메모리 통계로 플러시되지 않은) 자체 통계도 볼 수 있습니다. 이 숫자들은 위에서 설명한 것처럼 동작하지 않고, 트랜잭션 내내 계속 업데이트됩니다.

[표 27.1](#MONITORING-STATS-DYNAMIC-VIEWS-TABLE)에 표시된 동적 통계 뷰의 정보 중 일부는 보안상 제한됩니다. 일반 사용자는 자신의 세션(자신이 구성원인 역할에 속한 세션)에 대한 정보만 모두 볼 수 있습니다. 다른 세션에 대한 행에서는 많은 열이 null입니다. 하지만 세션의 존재와 세션 사용자, 데이터베이스 같은 일반적인 속성은 모든 사용자에게 보인다는 점에 유의하세요. 슈퍼유저와 내장 역할 [`pg_read_all_stats`](predefined-roles.md#PREDEFINED-ROLE-PG-MONITOR)의 권한이 있는 역할은 모든 세션에 대한 모든 정보를 볼 수 있습니다.

<a id="MONITORING-STATS-DYNAMIC-VIEWS-TABLE"></a>**표 27.1. 동적 통계 뷰**

| 뷰 이름 | 설명 |
| --- | --- |
| `pg_stat_activity` | 서버 프로세스마다 행이 하나씩 있으며, 상태와 현재 쿼리처럼 그 프로세스의 현재 활동과 관련된 정보를 보여 줍니다. 자세한 내용은 [`pg_stat_activity`](#MONITORING-PG-STAT-ACTIVITY-VIEW)를 참고하세요. |
| `pg_stat_replication` | WAL 송신 프로세스마다 행이 하나씩 있으며, 그 송신 프로세스에 연결된 대기 서버로의 복제에 대한 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_replication`](#MONITORING-PG-STAT-REPLICATION-VIEW)을 참고하세요. |
| `pg_stat_wal_receiver` | 행이 하나만 있으며, WAL 수신 프로세스가 연결된 서버에서 얻은 WAL 수신 프로세스에 대한 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_wal_receiver`](#MONITORING-PG-STAT-WAL-RECEIVER-VIEW)를 참고하세요. |
| `pg_stat_recovery` | 최대 한 개의 행이 있으며, 복구 상태에 대한 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_recovery`](#MONITORING-PG-STAT-RECOVERY-VIEW)를 참고하세요. |
| `pg_stat_recovery_prefetch` | 행이 하나만 있으며, 복구 중에 미리 가져온 블록에 대한 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_recovery_prefetch`](#MONITORING-PG-STAT-RECOVERY-PREFETCH)를 참고하세요. |
| `pg_stat_subscription` | 구독마다 적어도 한 개의 행이 있으며, 구독 워커에 대한 정보를 보여 줍니다. 자세한 내용은 [`pg_stat_subscription`](#MONITORING-PG-STAT-SUBSCRIPTION)을 참고하세요. |
| `pg_stat_ssl` | 연결(일반 및 복제)마다 행이 하나씩 있으며, 이 연결에 사용된 SSL에 대한 정보를 보여 줍니다. 자세한 내용은 [`pg_stat_ssl`](#MONITORING-PG-STAT-SSL-VIEW)을 참고하세요. |
| `pg_stat_gssapi` | 연결(일반 및 복제)마다 행이 하나씩 있으며, 이 연결에 사용된 GSSAPI 인증과 암호화에 대한 정보를 보여 줍니다. 자세한 내용은 [`pg_stat_gssapi`](#MONITORING-PG-STAT-GSSAPI-VIEW)를 참고하세요. |
| `pg_stat_progress_analyze` | `ANALYZE`를 실행 중인 백엔드(autovacuum 워커 프로세스 포함)마다 행이 하나씩 있으며, 현재 진행 상황을 보여 줍니다. [27.4.1절](progress-reporting.md#ANALYZE-PROGRESS-REPORTING)을 참고하세요. |
| `pg_stat_progress_create_index` | `CREATE INDEX`나 `REINDEX`를 실행 중인 백엔드마다 행이 하나씩 있으며, 현재 진행 상황을 보여 줍니다. [27.4.4절](progress-reporting.md#CREATE-INDEX-PROGRESS-REPORTING)을 참고하세요. |
| `pg_stat_progress_vacuum` | `VACUUM`을 실행 중인 백엔드(autovacuum 워커 프로세스 포함)마다 행이 하나씩 있으며, 현재 진행 상황을 보여 줍니다. [27.4.6절](progress-reporting.md#VACUUM-PROGRESS-REPORTING)을 참고하세요. |
| `pg_stat_progress_cluster` | `REPACK`, `CLUSTER`, `VACUUM FULL`을 실행 중인 백엔드마다 행이 하나씩 있으며, 현재 진행 상황을 보여 줍니다. [27.4.2절](progress-reporting.md#CLUSTER-PROGRESS-REPORTING)을 참고하세요. |
| `pg_stat_progress_repack` | `REPACK`, `CLUSTER`, `VACUUM FULL`을 실행 중인 백엔드마다 행이 하나씩 있으며, 현재 진행 상황을 보여 줍니다. [27.4.5절](progress-reporting.md#REPACK-PROGRESS-REPORTING)을 참고하세요. |
| `pg_stat_progress_basebackup` | 베이스 백업을 스트리밍 중인 WAL 송신 프로세스마다 행이 하나씩 있으며, 현재 진행 상황을 보여 줍니다. [27.4.7절](progress-reporting.md#BASEBACKUP-PROGRESS-REPORTING)을 참고하세요. |
| `pg_stat_progress_copy` | `COPY`를 실행 중인 백엔드마다 행이 하나씩 있으며, 현재 진행 상황을 보여 줍니다. [27.4.3절](progress-reporting.md#COPY-PROGRESS-REPORTING)을 참고하세요. |

<a id="MONITORING-STATS-VIEWS-TABLE"></a>**표 27.2. 수집된 통계 뷰**

| 뷰 이름 | 설명 |
| --- | --- |
| `pg_stat_archiver` | 행이 하나만 있으며, WAL 아카이버 프로세스의 활동에 대한 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_archiver`](#MONITORING-PG-STAT-ARCHIVER-VIEW)를 참고하세요. |
| `pg_stat_bgwriter` | 행이 하나만 있으며, 백그라운드 라이터 프로세스의 활동에 대한 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_bgwriter`](#MONITORING-PG-STAT-BGWRITER-VIEW)를 참고하세요. |
| `pg_stat_checkpointer` | 행이 하나만 있으며, 체크포인터 프로세스의 활동에 대한 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_checkpointer`](#MONITORING-PG-STAT-CHECKPOINTER-VIEW)를 참고하세요. |
| `pg_stat_database` | 데이터베이스마다 행이 하나씩 있으며, 데이터베이스 전체 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_database`](#MONITORING-PG-STAT-DATABASE-VIEW)를 참고하세요. |
| `pg_stat_database_conflicts` | 데이터베이스마다 행이 하나씩 있으며, 대기 서버에서 복구와의 충돌로 인한 쿼리 취소에 대한 데이터베이스 전체 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_database_conflicts`](#MONITORING-PG-STAT-DATABASE-CONFLICTS-VIEW)를 참고하세요. |
| `pg_stat_io` | 백엔드 유형, 컨텍스트, 대상 객체의 조합마다 행이 하나씩 있으며, 클러스터 전체 I/O 통계가 들어 있습니다. 자세한 내용은 [`pg_stat_io`](#MONITORING-PG-STAT-IO-VIEW)를 참고하세요. |
| `pg_stat_lock` | 잠금 유형마다 행이 하나씩 있으며, 클러스터 전체 잠금 통계가 들어 있습니다. 자세한 내용은 [`pg_stat_lock`](#MONITORING-PG-STAT-LOCK-VIEW)을 참고하세요. |
| `pg_stat_replication_slots` | 복제 슬롯마다 행이 하나씩 있으며, 복제 슬롯 사용에 대한 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_replication_slots`](#MONITORING-PG-STAT-REPLICATION-SLOTS-VIEW)를 참고하세요. |
| `pg_stat_slru` | SLRU마다 행이 하나씩 있으며, 작업 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_slru`](#MONITORING-PG-STAT-SLRU-VIEW)를 참고하세요. |
| `pg_stat_subscription_stats` | 구독마다 행이 하나씩 있으며, 오류와 충돌에 대한 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_subscription_stats`](#MONITORING-PG-STAT-SUBSCRIPTION-STATS)를 참고하세요. |
| `pg_stat_wal` | 행이 하나만 있으며, WAL 활동에 대한 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_wal`](#MONITORING-PG-STAT-WAL-VIEW)을 참고하세요. |
| `pg_stat_all_tables` | 현재 데이터베이스의 테이블마다 행이 하나씩 있으며, 해당 테이블에 대한 접근 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_all_tables`](#MONITORING-PG-STAT-ALL-TABLES-VIEW)를 참고하세요. |
| `pg_stat_sys_tables` | 시스템 테이블만 표시한다는 점을 제외하면 `pg_stat_all_tables`와 같습니다. |
| `pg_stat_user_tables` | 사용자 테이블만 표시한다는 점을 제외하면 `pg_stat_all_tables`와 같습니다. |
| `pg_stat_xact_all_tables` | `pg_stat_all_tables`와 비슷하지만, 현재 트랜잭션 안에서 지금까지 수행한 작업을 셉니다(이 작업은 `pg_stat_all_tables`와 관련 뷰에 *아직* 포함되지 *않습니다*). 살아 있는 행과 죽은 행의 수, vacuum과 analyze 작업에 대한 열은 이 뷰에 없습니다. |
| `pg_stat_xact_sys_tables` | 시스템 테이블만 표시한다는 점을 제외하면 `pg_stat_xact_all_tables`와 같습니다. |
| `pg_stat_xact_user_tables` | 사용자 테이블만 표시한다는 점을 제외하면 `pg_stat_xact_all_tables`와 같습니다. |
| `pg_stat_autovacuum_scores` | 현재 데이터베이스의 테이블마다 행이 하나씩 있으며, 해당 테이블의 현재 autovacuum 점수를 보여 줍니다. 자세한 내용은 [`pg_stat_autovacuum_scores`](#MONITORING-PG-STAT-AUTOVACUUM-SCORES-VIEW)를 참고하세요. |
| `pg_stat_all_indexes` | 현재 데이터베이스의 인덱스마다 행이 하나씩 있으며, 해당 인덱스에 대한 접근 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_all_indexes`](#MONITORING-PG-STAT-ALL-INDEXES-VIEW)를 참고하세요. |
| `pg_stat_sys_indexes` | 시스템 테이블의 인덱스만 표시한다는 점을 제외하면 `pg_stat_all_indexes`와 같습니다. |
| `pg_stat_user_indexes` | 사용자 테이블의 인덱스만 표시한다는 점을 제외하면 `pg_stat_all_indexes`와 같습니다. |
| `pg_stat_user_functions` | 추적되는 함수마다 행이 하나씩 있으며, 해당 함수의 실행 통계를 보여 줍니다. 자세한 내용은 [`pg_stat_user_functions`](#MONITORING-PG-STAT-USER-FUNCTIONS-VIEW)를 참고하세요. |
| `pg_stat_xact_user_functions` | `pg_stat_user_functions`와 비슷하지만, 현재 트랜잭션 중의 호출만 셉니다(이 호출은 `pg_stat_user_functions`에 *아직* 포함되지 *않습니다*). |
| `pg_statio_all_tables` | 현재 데이터베이스의 테이블마다 행이 하나씩 있으며, 해당 테이블의 I/O 통계를 보여 줍니다. 자세한 내용은 [`pg_statio_all_tables`](#MONITORING-PG-STATIO-ALL-TABLES-VIEW)를 참고하세요. |
| `pg_statio_sys_tables` | 시스템 테이블만 표시한다는 점을 제외하면 `pg_statio_all_tables`와 같습니다. |
| `pg_statio_user_tables` | 사용자 테이블만 표시한다는 점을 제외하면 `pg_statio_all_tables`와 같습니다. |
| `pg_statio_all_indexes` | 현재 데이터베이스의 인덱스마다 행이 하나씩 있으며, 해당 인덱스의 I/O 통계를 보여 줍니다. 자세한 내용은 [`pg_statio_all_indexes`](#MONITORING-PG-STATIO-ALL-INDEXES-VIEW)를 참고하세요. |
| `pg_statio_sys_indexes` | 시스템 테이블의 인덱스만 표시한다는 점을 제외하면 `pg_statio_all_indexes`와 같습니다. |
| `pg_statio_user_indexes` | 사용자 테이블의 인덱스만 표시한다는 점을 제외하면 `pg_statio_all_indexes`와 같습니다. |
| `pg_statio_all_sequences` | 현재 데이터베이스의 시퀀스마다 행이 하나씩 있으며, 해당 시퀀스의 I/O 통계를 보여 줍니다. 자세한 내용은 [`pg_statio_all_sequences`](#MONITORING-PG-STATIO-ALL-SEQUENCES-VIEW)를 참고하세요. |
| `pg_statio_sys_sequences` | 시스템 시퀀스만 표시한다는 점을 제외하면 `pg_statio_all_sequences`와 같습니다. (현재 정의된 시스템 시퀀스가 없으므로 이 뷰는 항상 비어 있습니다.) |
| `pg_statio_user_sequences` | 사용자 시퀀스만 표시한다는 점을 제외하면 `pg_statio_all_sequences`와 같습니다. |

인덱스별 통계는 어떤 인덱스가 사용되고 있고 얼마나 효과적인지 알아내는 데 특히 유용합니다.

`pg_stat_io`와 `pg_statio_` 뷰 집합은 버퍼 캐시의 효과를 판단하는 데 유용합니다. 이 뷰들을 사용하여 캐시 적중률을 계산할 수 있습니다. PostgreSQL의 I/O 통계는 I/O를 수행하기 위해 커널을 호출한 대부분의 경우를 포착하지만, 디스크에서 가져와야 했던 데이터와 이미 커널 페이지 캐시에 있던 데이터를 구별하지 않는다는 점에 유의하세요. 데이터베이스의 I/O 성능을 더 완전하게 파악하려면 PostgreSQL 통계 뷰를 운영 체제 유틸리티와 함께 사용하는 것이 좋습니다.

## 27.2.3. `pg_stat_activity` {#MONITORING-PG-STAT-ACTIVITY-VIEW}

`pg_stat_activity` 뷰에는 서버 프로세스마다 행이 하나씩 있으며, 그 프로세스의 현재 활동과 관련된 정보를 보여 줍니다.

<a id="PG-STAT-ACTIVITY-VIEW"></a>**pg_stat_activity. `pg_stat_activity` 뷰**

| 열 타입<br>설명 |
| --- |
| `datid oid`<br>이 백엔드가 연결된 데이터베이스의 OID입니다. |
| `datname name`<br>이 백엔드가 연결된 데이터베이스의 이름입니다. |
| `pid integer`<br>이 백엔드의 프로세스 ID입니다. |
| `leader_pid integer`<br>이 프로세스가 병렬 쿼리 워커이면 병렬 그룹 리더의 프로세스 ID이고, 병렬 적용 워커이면 리더 적용 워커의 프로세스 ID입니다. `NULL`은 이 프로세스가 병렬 그룹 리더나 리더 적용 워커이거나, 어떤 병렬 작업에도 참여하지 않음을 나타냅니다. |
| `usesysid oid`<br>이 백엔드에 로그인한 사용자의 OID입니다. |
| `usename name`<br>이 백엔드에 로그인한 사용자의 이름입니다. |
| `application_name text`<br>이 백엔드에 연결된 애플리케이션의 이름입니다. |
| `client_addr inet`<br>이 백엔드에 연결된 클라이언트의 IP 주소입니다. 이 필드가 null이면 클라이언트가 서버 머신의 Unix 소켓을 통해 연결되었거나, autovacuum 같은 내부 프로세스임을 나타냅니다. |
| `client_hostname text`<br>`client_addr`의 역방향 DNS 조회로 보고된, 연결된 클라이언트의 호스트 이름입니다. 이 필드는 IP 연결에서 [log_hostname](runtime-config-logging.md#GUC-LOG-HOSTNAME)이 활성화된 경우에만 null이 아닙니다. |
| `client_port integer`<br>클라이언트가 이 백엔드와 통신하는 데 사용하는 TCP 포트 번호이며, Unix 소켓을 사용하면 `-1`입니다. 이 필드가 null이면 내부 서버 프로세스임을 나타냅니다. |
| `backend_start timestamp with time zone`<br>이 프로세스가 시작된 시각입니다. 클라이언트 백엔드의 경우 클라이언트가 서버에 연결한 시각입니다. |
| `xact_start timestamp with time zone`<br>이 프로세스의 현재 트랜잭션이 시작된 시각이며, 활성 트랜잭션이 없으면 null입니다. 현재 쿼리가 트랜잭션의 첫 번째 쿼리이면 이 열은 `query_start` 열과 같습니다. |
| `query_start timestamp with time zone`<br>현재 활성 쿼리가 시작된 시각이며, `state`가 `active`가 아니면 마지막 쿼리가 시작된 시각입니다. |
| `state_change timestamp with time zone`<br>`state`가 마지막으로 변경된 시각입니다. |
| `wait_event_type text`<br>백엔드가 기다리고 있는 이벤트가 있으면 그 유형이고, 그렇지 않으면 NULL입니다. [표 27.4](#WAIT-EVENT-TABLE)를 참고하세요. |
| `wait_event text`<br>백엔드가 현재 기다리고 있으면 대기 이벤트 이름이고, 그렇지 않으면 NULL입니다. [표 27.5](#WAIT-EVENT-ACTIVITY-TABLE)부터 [표 27.13](#WAIT-EVENT-TIMEOUT-TABLE)까지 참고하세요. |
| `state text`<br>이 백엔드의 현재 전체 상태입니다. 가능한 값은 다음과 같습니다.<br>• `starting`: 백엔드가 초기 시작 중입니다. 이 단계에서 클라이언트 인증이 수행됩니다.<br>• `active`: 백엔드가 쿼리를 실행하고 있습니다.<br>• `idle`: 백엔드가 새 클라이언트 명령을 기다리고 있습니다.<br>• `idle in transaction`: 백엔드가 트랜잭션 안에 있지만 현재 쿼리를 실행하고 있지 않습니다.<br>• `idle in transaction (aborted)`: 트랜잭션의 문장 중 하나가 오류를 일으켰다는 점을 제외하면 `idle in transaction`과 비슷한 상태입니다.<br>• `fastpath function call`: 백엔드가 빠른 경로 함수를 실행하고 있습니다.<br>• `disabled`: 이 백엔드에서 [track_activities](runtime-config-statistics.md#GUC-TRACK-ACTIVITIES)가 비활성화되어 있으면 이 상태가 보고됩니다. |
| `backend_xid xid`<br>이 백엔드의 최상위 트랜잭션 식별자입니다(있는 경우). [67.1절](https://www.postgresql.org/docs/19/transaction-id.html)을 참고하세요. |
| `backend_xmin xid`<br>현재 백엔드의 `xmin` 지평선입니다. |
| `query_id bigint`<br>이 백엔드의 가장 최근 쿼리의 식별자입니다. `state`가 `active`이면 이 필드는 현재 실행 중인 쿼리의 식별자를 보여 줍니다. 다른 모든 상태에서는 마지막으로 실행된 쿼리의 식별자를 보여 줍니다. 쿼리 식별자는 기본적으로 계산되지 않으므로, [compute_query_id](runtime-config-statistics.md#GUC-COMPUTE-QUERY-ID) 매개변수가 활성화되어 있거나 쿼리 식별자를 계산하는 서드파티 모듈이 구성되어 있지 않으면 이 필드는 null입니다. |
| `query text`<br>이 백엔드의 가장 최근 쿼리의 텍스트입니다. `state`가 `active`이면 이 필드는 현재 실행 중인 쿼리를 보여 줍니다. 다른 모든 상태에서는 마지막으로 실행된 쿼리를 보여 줍니다. 기본적으로 쿼리 텍스트는 1024바이트에서 잘립니다. 이 값은 매개변수 [track_activity_query_size](runtime-config-statistics.md#GUC-TRACK-ACTIVITY-QUERY-SIZE)로 변경할 수 있습니다. |
| `backend_type text`<br>현재 백엔드의 유형입니다. 가능한 유형은 `autovacuum launcher`, `autovacuum worker`, `logical replication launcher`, `logical replication worker`, `parallel worker`, `background writer`, `client backend`, `checkpointer`, `archiver`, `standalone backend`, `startup`, `walreceiver`, `walsender`, `walwriter`, `walsummarizer`입니다. 또한 확장이 등록한 백그라운드 워커에는 추가 유형이 있을 수 있습니다. |

!!! note "Note"

    `wait_event`와 `state` 열은 서로 독립적입니다. 백엔드가 `active` 상태이면 어떤 이벤트를 `waiting` 중일 수도 있고 아닐 수도 있습니다. 상태가 `active`이고 `wait_event`가 null이 아니면, 쿼리가 실행되고 있지만 시스템 어딘가에서 차단되어 있다는 뜻입니다. 보고 오버헤드를 낮게 유지하기 위해 시스템은 백엔드의 활동 데이터의 서로 다른 측면을 동기화하려고 하지 않습니다. 그 결과 뷰의 열 사이에 일시적인 불일치가 있을 수 있습니다.

<a id="WAIT-EVENT-TABLE"></a>**표 27.4. 대기 이벤트 유형**

| 대기 이벤트 유형 | 설명 |
| --- | --- |
| `Activity` | 서버 프로세스가 유휴 상태입니다. 이 이벤트 유형은 프로세스가 주 처리 루프에서 활동을 기다리고 있음을 나타냅니다. `wait_event`가 구체적인 대기 지점을 식별합니다. [표 27.5](#WAIT-EVENT-ACTIVITY-TABLE)를 참고하세요. |
| `Buffer` | 서버 프로세스가 데이터 버퍼에 대한 접근을 기다리고 있습니다. [표 27.6](#WAIT-EVENT-BUFFER-TABLE)을 참고하세요. |
| `Client` | 서버 프로세스가 사용자 애플리케이션에 연결된 소켓의 활동을 기다리고 있습니다. 즉, 서버는 내부 프로세스와 독립적인 어떤 일이 일어나기를 기대합니다. `wait_event`가 구체적인 대기 지점을 식별합니다. [표 27.7](#WAIT-EVENT-CLIENT-TABLE)을 참고하세요. |
| `Extension` | 서버 프로세스가 확장 모듈이 정의한 어떤 조건을 기다리고 있습니다. [표 27.8](#WAIT-EVENT-EXTENSION-TABLE)을 참고하세요. |
| `InjectionPoint` | 서버 프로세스가 주입 지점이 테스트에 정의된 결과에 도달하기를 기다리고 있습니다. 자세한 내용은 [36.10.14절](xfunc-c.md#XFUNC-ADDIN-INJECTION-POINTS)을 참고하세요. 이 유형에는 미리 정의된 대기 지점이 없습니다. |
| `IO` | 서버 프로세스가 I/O 작업이 완료되기를 기다리고 있습니다. `wait_event`가 구체적인 대기 지점을 식별합니다. [표 27.9](#WAIT-EVENT-IO-TABLE)를 참고하세요. |
| `IPC` | 서버 프로세스가 다른 서버 프로세스와의 상호 작용을 기다리고 있습니다. `wait_event`가 구체적인 대기 지점을 식별합니다. [표 27.10](#WAIT-EVENT-IPC-TABLE)을 참고하세요. |
| `Lock` | 서버 프로세스가 무거운 잠금을 기다리고 있습니다. 잠금 관리자 잠금 또는 단순히 잠금이라고도 하는 무거운 잠금은 주로 테이블처럼 SQL에서 볼 수 있는 객체를 보호합니다. 하지만 릴레이션 확장 같은 특정 내부 작업의 상호 배제를 보장하는 데도 사용됩니다. `wait_event`가 기다리는 잠금의 유형을 식별합니다. [표 27.11](#WAIT-EVENT-LOCK-TABLE)을 참고하세요. |
| `LWLock` | 서버 프로세스가 경량 잠금을 기다리고 있습니다. 이런 잠금은 대부분 공유 메모리의 특정 데이터 구조를 보호합니다. `wait_event`에는 경량 잠금의 목적을 식별하는 이름이 들어 있습니다. (일부 잠금에는 구체적인 이름이 있고, 다른 잠금은 각각 비슷한 목적을 가진 잠금 그룹의 일부입니다.) [표 27.12](#WAIT-EVENT-LWLOCK-TABLE)를 참고하세요. |
| `Timeout` | 서버 프로세스가 시간 초과가 만료되기를 기다리고 있습니다. `wait_event`가 구체적인 대기 지점을 식별합니다. [표 27.13](#WAIT-EVENT-TIMEOUT-TABLE)을 참고하세요. |

<a id="WAIT-EVENT-ACTIVITY-TABLE"></a>**표 27.5. `Activity` 유형의 대기 이벤트**

| `Activity` 대기 이벤트 | 설명 |
| --- | --- |
| `ArchiverMain` | 아카이버 프로세스의 주 루프에서 대기 중입니다. |
| `AutovacuumMain` | autovacuum 시작 프로세스의 주 루프에서 대기 중입니다. |
| `BgwriterHibernate` | 백그라운드 라이터 프로세스에서 최대 절전 상태로 대기 중입니다. |
| `BgwriterMain` | 백그라운드 라이터 프로세스의 주 루프에서 대기 중입니다. |
| `CheckpointerMain` | 체크포인터 프로세스의 주 루프에서 대기 중입니다. |
| `CheckpointerShutdown` | 체크포인터 프로세스가 종료되기를 기다리는 중입니다. |
| `IoWorkerMain` | IO 워커 프로세스의 주 루프에서 대기 중입니다. |
| `LogicalApplyMain` | 논리적 복제 적용 프로세스의 주 루프에서 대기 중입니다. |
| `LogicalLauncherMain` | 논리적 복제 시작 프로세스(launcher)의 주 루프에서 대기 중입니다. |
| `LogicalParallelApplyMain` | 논리적 복제 병렬 적용 프로세스의 주 루프에서 대기 중입니다. |
| `RecoveryWalStream` | 스트리밍 복구 중에 시작 프로세스(startup process)의 주 루프에서 WAL이 도착하기를 기다리는 중입니다. |
| `ReplicationSlotsyncMain` | 슬롯 동기화의 주 루프에서 대기 중입니다. |
| `ReplicationSlotsyncShutdown` | 슬롯 동기화 워커가 종료되기를 기다리는 중입니다. |
| `SysloggerMain` | syslogger 프로세스의 주 루프에서 대기 중입니다. |
| `WalReceiverMain` | WAL 수신 프로세스의 주 루프에서 대기 중입니다. |
| `WalSenderMain` | WAL 송신 프로세스의 주 루프에서 대기 중입니다. |
| `WalSummarizerWal` | WAL 요약기에서 더 많은 WAL이 생성되기를 기다리는 중입니다. |
| `WalWriterMain` | WAL 라이터 프로세스의 주 루프에서 대기 중입니다. |

<a id="WAIT-EVENT-BUFFER-TABLE"></a>**표 27.6. `Buffer` 유형의 대기 이벤트**

| `Buffer` 대기 이벤트 | 설명 |
| --- | --- |
| `BufferCleanup` | 버퍼에 대한 배타적 핀을 획득하려고 기다리는 중입니다. 해당 버퍼에서 마지막으로 데이터를 읽은 열린 커서를 다른 프로세스가 보유하고 있으면 버퍼 핀 대기가 길어질 수 있습니다. |
| `BufferExclusive` | 버퍼에 대한 배타적 잠금을 획득하려고 기다리는 중입니다. |
| `BufferShared` | 버퍼에 대한 공유 잠금을 획득하려고 기다리는 중입니다. |
| `BufferShareExclusive` | 버퍼에 대한 공유 배타적 잠금을 획득하려고 기다리는 중입니다. |

<a id="WAIT-EVENT-CLIENT-TABLE"></a>**표 27.7. `Client` 유형의 대기 이벤트**

| `Client` 대기 이벤트 | 설명 |
| --- | --- |
| `ClientRead` | 클라이언트에서 데이터를 읽으려고 기다리는 중입니다. |
| `ClientWrite` | 클라이언트에 데이터를 쓰려고 기다리는 중입니다. |
| `GssOpenServer` | GSSAPI 세션을 설정하는 동안 클라이언트에서 데이터를 읽으려고 기다리는 중입니다. |
| `LibpqwalreceiverConnect` | WAL 수신 프로세스에서 원격 서버와의 연결이 설정되기를 기다리는 중입니다. |
| `LibpqwalreceiverReceive` | WAL 수신 프로세스에서 원격 서버의 데이터를 받으려고 기다리는 중입니다. |
| `SslOpenServer` | 연결을 시도하는 동안 SSL을 기다리는 중입니다. |
| `WaitForStandbyConfirmation` | 물리적 대기 서버가 WAL을 받아 플러시하기를 기다리는 중입니다. |
| `WalSenderWaitForWal` | WAL 송신 프로세스에서 WAL이 플러시되기를 기다리는 중입니다. |
| `WalSenderWriteData` | WAL 송신 프로세스에서 WAL 수신 프로세스의 응답을 처리할 때 활동을 기다리는 중입니다. |

<a id="WAIT-EVENT-EXTENSION-TABLE"></a>**표 27.8. `Extension` 유형의 대기 이벤트**

| `Extension` 대기 이벤트 | 설명 |
| --- | --- |
| `Extension` | 확장에서 대기 중입니다. |

<a id="WAIT-EVENT-IO-TABLE"></a>**표 27.9. `Io` 유형의 대기 이벤트**

| `IO` 대기 이벤트 | 설명 |
| --- | --- |
| `AioIoCompletion` | 다른 프로세스가 IO를 완료하기를 기다리는 중입니다. |
| `AioIoUringExecution` | io_uring을 통한 IO 실행을 기다리는 중입니다. |
| `AioIoUringSubmit` | io_uring을 통한 IO 제출을 기다리는 중입니다. |
| `BasebackupRead` | 베이스 백업이 파일에서 읽기를 기다리는 중입니다. |
| `BasebackupSync` | 베이스 백업이 쓴 데이터가 영구 저장소에 도달하기를 기다리는 중입니다. |
| `BasebackupWrite` | 베이스 백업이 파일에 쓰기를 기다리는 중입니다. |
| `BuffileRead` | 버퍼링된 파일의 읽기를 기다리는 중입니다. |
| `BuffileTruncate` | 버퍼링된 파일이 잘리기를 기다리는 중입니다. |
| `BuffileWrite` | 버퍼링된 파일에 대한 쓰기를 기다리는 중입니다. |
| `ControlFileRead` | `pg_control` 파일의 읽기를 기다리는 중입니다. |
| `ControlFileSync` | `pg_control` 파일이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `ControlFileSyncUpdate` | `pg_control` 파일의 업데이트가 영구 저장소에 도달하기를 기다리는 중입니다. |
| `ControlFileWrite` | `pg_control` 파일에 대한 쓰기를 기다리는 중입니다. |
| `ControlFileWriteUpdate` | `pg_control` 파일을 업데이트하기 위한 쓰기를 기다리는 중입니다. |
| `CopyFileCopy` | 파일 복사 작업을 기다리는 중입니다. |
| `CopyFileRead` | 파일 복사 작업 중에 읽기를 기다리는 중입니다. |
| `CopyFileWrite` | 파일 복사 작업 중에 쓰기를 기다리는 중입니다. |
| `CopyFromRead` | COPY FROM 중에 파이프, 파일, 프로그램에서 데이터를 읽으려고 기다리는 중입니다. |
| `CopyToWrite` | COPY TO 중에 파이프, 파일, 프로그램에 데이터를 쓰려고 기다리는 중입니다. |
| `DataFileExtend` | 릴레이션 데이터 파일이 확장되기를 기다리는 중입니다. |
| `DataFileFlush` | 릴레이션 데이터 파일이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `DataFileImmediateSync` | 릴레이션 데이터 파일이 영구 저장소에 즉시 동기화되기를 기다리는 중입니다. |
| `DataFilePrefetch` | 릴레이션 데이터 파일의 비동기 미리 가져오기를 기다리는 중입니다. |
| `DataFileRead` | 릴레이션 데이터 파일의 읽기를 기다리는 중입니다. |
| `DataFileSync` | 릴레이션 데이터 파일의 변경 사항이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `DataFileTruncate` | 릴레이션 데이터 파일이 잘리기를 기다리는 중입니다. |
| `DataFileWrite` | 릴레이션 데이터 파일에 대한 쓰기를 기다리는 중입니다. |
| `DsmAllocate` | 동적 공유 메모리 세그먼트가 할당되기를 기다리는 중입니다. |
| `DsmFillZeroWrite` | 동적 공유 메모리의 백업 파일(backing file)을 0으로 채우려고 기다리는 중입니다. |
| `LockFileAddtodatadirRead` | 데이터 디렉터리 잠금 파일에 줄을 추가하는 동안 읽기를 기다리는 중입니다. |
| `LockFileAddtodatadirSync` | 데이터 디렉터리 잠금 파일에 줄을 추가하는 동안 데이터가 영구 저장소에 도달하기를 기다리는 중입니다. |
| `LockFileAddtodatadirWrite` | 데이터 디렉터리 잠금 파일에 줄을 추가하는 동안 쓰기를 기다리는 중입니다. |
| `LockFileCreateRead` | 데이터 디렉터리 잠금 파일을 만드는 동안 읽기를 기다리는 중입니다. |
| `LockFileCreateSync` | 데이터 디렉터리 잠금 파일을 만드는 동안 데이터가 영구 저장소에 도달하기를 기다리는 중입니다. |
| `LockFileCreateWrite` | 데이터 디렉터리 잠금 파일을 만드는 동안 쓰기를 기다리는 중입니다. |
| `LockFileRecheckdatadirRead` | 데이터 디렉터리 잠금 파일을 다시 확인하는 동안 읽기를 기다리는 중입니다. |
| `LogicalRewriteCheckpointSync` | 체크포인트 중에 논리적 재작성 매핑이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `LogicalRewriteMappingSync` | 논리적 재작성 중에 매핑 데이터가 영구 저장소에 도달하기를 기다리는 중입니다. |
| `LogicalRewriteMappingWrite` | 논리적 재작성 중에 매핑 데이터의 쓰기를 기다리는 중입니다. |
| `LogicalRewriteSync` | 논리적 재작성 매핑이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `LogicalRewriteTruncate` | 논리적 재작성 중에 매핑 데이터의 잘라내기를 기다리는 중입니다. |
| `LogicalRewriteWrite` | 논리적 재작성 매핑의 쓰기를 기다리는 중입니다. |
| `RelationMapRead` | 릴레이션 맵 파일의 읽기를 기다리는 중입니다. |
| `RelationMapReplace` | 릴레이션 맵 파일의 영구적인 교체를 기다리는 중입니다. |
| `RelationMapWrite` | 릴레이션 맵 파일에 대한 쓰기를 기다리는 중입니다. |
| `ReorderBufferRead` | 재정렬 버퍼 관리 중에 읽기를 기다리는 중입니다. |
| `ReorderBufferWrite` | 재정렬 버퍼 관리 중에 쓰기를 기다리는 중입니다. |
| `ReorderLogicalMappingRead` | 재정렬 버퍼 관리 중에 논리적 매핑의 읽기를 기다리는 중입니다. |
| `ReplicationSlotRead` | 복제 슬롯 제어 파일의 읽기를 기다리는 중입니다. |
| `ReplicationSlotRestoreSync` | 복제 슬롯 제어 파일을 메모리로 복원하는 동안 그 파일이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `ReplicationSlotSync` | 복제 슬롯 제어 파일이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `ReplicationSlotWrite` | 복제 슬롯 제어 파일에 대한 쓰기를 기다리는 중입니다. |
| `SlruFlushSync` | 체크포인트나 데이터베이스 종료 중에 SLRU 데이터가 영구 저장소에 도달하기를 기다리는 중입니다. |
| `SlruRead` | SLRU 페이지의 읽기를 기다리는 중입니다. |
| `SlruSync` | 페이지 쓰기 후 SLRU 데이터가 영구 저장소에 도달하기를 기다리는 중입니다. |
| `SlruWrite` | SLRU 페이지의 쓰기를 기다리는 중입니다. |
| `SnapbuildRead` | 직렬화된 과거 카탈로그 스냅숏의 읽기를 기다리는 중입니다. |
| `SnapbuildSync` | 직렬화된 과거 카탈로그 스냅숏이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `SnapbuildWrite` | 직렬화된 과거 카탈로그 스냅숏의 쓰기를 기다리는 중입니다. |
| `TimelineHistoryFileSync` | 스트리밍 복제로 받은 타임라인 이력 파일이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `TimelineHistoryFileWrite` | 스트리밍 복제로 받은 타임라인 이력 파일의 쓰기를 기다리는 중입니다. |
| `TimelineHistoryRead` | 타임라인 이력 파일의 읽기를 기다리는 중입니다. |
| `TimelineHistorySync` | 새로 만든 타임라인 이력 파일이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `TimelineHistoryWrite` | 새로 만든 타임라인 이력 파일의 쓰기를 기다리는 중입니다. |
| `TwophaseFileRead` | 2단계 상태 파일의 읽기를 기다리는 중입니다. |
| `TwophaseFileSync` | 2단계 상태 파일이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `TwophaseFileWrite` | 2단계 상태 파일의 쓰기를 기다리는 중입니다. |
| `VersionFileSync` | 데이터베이스를 생성하는 동안 버전 파일이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `VersionFileWrite` | 데이터베이스를 생성하는 동안 버전 파일이 기록되기를 기다리는 중입니다. |
| `WalsenderTimelineHistoryRead` | walsender 타임라인 명령 중에 타임라인 이력 파일의 읽기를 기다리는 중입니다. |
| `WalBootstrapSync` | 부트스트랩 중에 WAL이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `WalBootstrapWrite` | 부트스트랩 중에 WAL 페이지의 쓰기를 기다리는 중입니다. |
| `WalCopyRead` | 기존 WAL 세그먼트를 복사하여 새 WAL 세그먼트를 만들 때 읽기를 기다리는 중입니다. |
| `WalCopySync` | 기존 WAL 세그먼트를 복사하여 만든 새 WAL 세그먼트가 영구 저장소에 도달하기를 기다리는 중입니다. |
| `WalCopyWrite` | 기존 WAL 세그먼트를 복사하여 새 WAL 세그먼트를 만들 때 쓰기를 기다리는 중입니다. |
| `WalInitSync` | 새로 초기화한 WAL 파일이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `WalInitWrite` | 새 WAL 파일을 초기화하는 동안 쓰기를 기다리는 중입니다. |
| `WalRead` | WAL 파일의 읽기를 기다리는 중입니다. |
| `WalSummaryRead` | WAL 요약 파일의 읽기를 기다리는 중입니다. |
| `WalSummaryWrite` | WAL 요약 파일에 대한 쓰기를 기다리는 중입니다. |
| `WalSync` | WAL 파일이 영구 저장소에 도달하기를 기다리는 중입니다. |
| `WalSyncMethodAssign` | 새 WAL 동기화 방법을 할당하는 동안 데이터가 영구 저장소에 도달하기를 기다리는 중입니다. |
| `WalWrite` | WAL 파일에 대한 쓰기를 기다리는 중입니다. |

<a id="WAIT-EVENT-IPC-TABLE"></a>**표 27.10. `Ipc` 유형의 대기 이벤트**

| `IPC` 대기 이벤트 | 설명 |
| --- | --- |
| `AppendReady` | `Append` 플랜 노드의 하위 플랜 노드가 준비되기를 기다리는 중입니다. |
| `ArchiveCleanupCommand` | [archive_cleanup_command](runtime-config-wal.md#GUC-ARCHIVE-CLEANUP-COMMAND)가 완료되기를 기다리는 중입니다. |
| `ArchiveCommand` | [archive_command](runtime-config-wal.md#GUC-ARCHIVE-COMMAND)가 완료되기를 기다리는 중입니다. |
| `BackendTermination` | 다른 백엔드의 종료를 기다리는 중입니다. |
| `BackupWaitWalArchive` | 백업에 필요한 WAL 파일이 성공적으로 아카이브되기를 기다리는 중입니다. |
| `BgworkerShutdown` | 백그라운드 워커가 종료되기를 기다리는 중입니다. |
| `BgworkerStartup` | 백그라운드 워커가 시작되기를 기다리는 중입니다. |
| `BtreePage` | 병렬 B-tree 스캔을 계속하는 데 필요한 페이지 번호를 사용할 수 있게 되기를 기다리는 중입니다. |
| `BufferIo` | 버퍼 I/O가 완료되기를 기다리는 중입니다. |
| `CheckpointDelayComplete` | 체크포인트의 완료를 막는 백엔드를 기다리는 중입니다. |
| `CheckpointDelayStart` | 체크포인트의 시작을 막는 백엔드를 기다리는 중입니다. |
| `CheckpointDone` | 체크포인트가 완료되기를 기다리는 중입니다. |
| `CheckpointStart` | 체크포인트가 시작되기를 기다리는 중입니다. |
| `ExecuteGather` | `Gather` 플랜 노드를 실행하는 동안 자식 프로세스의 활동을 기다리는 중입니다. |
| `HashBatchAllocate` | 선출된 병렬 해시 참여자가 해시 테이블을 할당하기를 기다리는 중입니다. |
| `HashBatchElect` | 해시 테이블을 할당할 병렬 해시 참여자를 선출하려고 기다리는 중입니다. |
| `HashBatchLoad` | 다른 병렬 해시 참여자가 해시 테이블 로드를 끝내기를 기다리는 중입니다. |
| `HashBuildAllocate` | 선출된 병렬 해시 참여자가 초기 해시 테이블을 할당하기를 기다리는 중입니다. |
| `HashBuildElect` | 초기 해시 테이블을 할당할 병렬 해시 참여자를 선출하려고 기다리는 중입니다. |
| `HashBuildHashInner` | 다른 병렬 해시 참여자가 내부 릴레이션의 해시를 끝내기를 기다리는 중입니다. |
| `HashBuildHashOuter` | 다른 병렬 해시 참여자가 외부 릴레이션의 파티셔닝을 끝내기를 기다리는 중입니다. |
| `HashGrowBatchesDecide` | 향후 배치 증가를 결정할 병렬 해시 참여자를 선출하려고 기다리는 중입니다. |
| `HashGrowBatchesElect` | 배치를 더 할당할 병렬 해시 참여자를 선출하려고 기다리는 중입니다. |
| `HashGrowBatchesFinish` | 선출된 병렬 해시 참여자가 향후 배치 증가를 결정하기를 기다리는 중입니다. |
| `HashGrowBatchesReallocate` | 선출된 병렬 해시 참여자가 배치를 더 할당하기를 기다리는 중입니다. |
| `HashGrowBatchesRepartition` | 다른 병렬 해시 참여자가 다시 파티셔닝하는 작업을 끝내기를 기다리는 중입니다. |
| `HashGrowBucketsElect` | 버킷을 더 할당할 병렬 해시 참여자를 선출하려고 기다리는 중입니다. |
| `HashGrowBucketsReallocate` | 선출된 병렬 해시 참여자가 버킷을 더 할당하는 작업을 끝내기를 기다리는 중입니다. |
| `HashGrowBucketsReinsert` | 다른 병렬 해시 참여자가 새 버킷에 튜플을 삽입하는 작업을 끝내기를 기다리는 중입니다. |
| `LogicalApplySendData` | 논리적 복제 리더 적용 프로세스가 병렬 적용 프로세스에 데이터를 보내기를 기다리는 중입니다. |
| `LogicalParallelApplyStateChange` | 논리적 복제 병렬 적용 프로세스가 상태를 변경하기를 기다리는 중입니다. |
| `LogicalSyncData` | 논리적 복제 원격 서버가 초기 테이블 동기화를 위한 데이터를 보내기를 기다리는 중입니다. |
| `LogicalSyncStateChange` | 논리적 복제 원격 서버가 상태를 변경하기를 기다리는 중입니다. |
| `MessageQueueInternal` | 다른 프로세스가 공유 메시지 큐에 연결되기를 기다리는 중입니다. |
| `MessageQueuePutMessage` | 공유 메시지 큐에 프로토콜 메시지를 쓰려고 기다리는 중입니다. |
| `MessageQueueReceive` | 공유 메시지 큐에서 바이트를 받으려고 기다리는 중입니다. |
| `MessageQueueSend` | 공유 메시지 큐로 바이트를 보내려고 기다리는 중입니다. |
| `MultixactCreation` | multixact 생성이 완료되기를 기다리는 중입니다. |
| `ParallelBitmapScan` | 병렬 비트맵 스캔이 초기화되기를 기다리는 중입니다. |
| `ParallelCreateIndexScan` | 병렬 `CREATE INDEX` 워커가 힙 스캔을 끝내기를 기다리는 중입니다. |
| `ParallelFinish` | 병렬 워커가 계산을 끝내기를 기다리는 중입니다. |
| `ProcarrayGroupUpdate` | 그룹 리더가 트랜잭션 종료 시 트랜잭션 ID를 지우기를 기다리는 중입니다. |
| `ProcSignalBarrier` | 모든 백엔드가 배리어 이벤트를 처리하기를 기다리는 중입니다. |
| `Promote` | 대기 서버 승격을 기다리는 중입니다. |
| `RecoveryConflictSnapshot` | vacuum 정리에 대한 복구 충돌 해결을 기다리는 중입니다. |
| `RecoveryConflictTablespace` | 테이블스페이스 삭제에 대한 복구 충돌 해결을 기다리는 중입니다. |
| `RecoveryEndCommand` | [recovery_end_command](runtime-config-wal.md#GUC-RECOVERY-END-COMMAND)가 완료되기를 기다리는 중입니다. |
| `RecoveryPause` | 복구가 재개되기를 기다리는 중입니다. |
| `RepackWorkerExport` | 디코딩 워커가 새 출력 파일을 내보내기를 기다리는 중입니다. |
| `ReplicationOriginDrop` | 삭제할 수 있도록 복제 출처가 비활성 상태가 되기를 기다리는 중입니다. |
| `ReplicationSlotDrop` | 삭제할 수 있도록 복제 슬롯이 비활성 상태가 되기를 기다리는 중입니다. |
| `RestoreCommand` | [restore_command](runtime-config-wal.md#GUC-RESTORE-COMMAND)가 완료되기를 기다리는 중입니다. |
| `SafeSnapshot` | `READ ONLY DEFERRABLE` 트랜잭션에 유효한 스냅숏을 얻으려고 기다리는 중입니다. |
| `SyncRep` | 동기 복제 중에 원격 서버의 확인을 기다리는 중입니다. |
| `WaitForWalFlush` | 주 서버나 대기 서버에서 WAL 플러시가 대상 LSN에 도달하기를 기다리는 중입니다. |
| `WaitForWalReplay` | 대기 서버에서 WAL 재생이 대상 LSN에 도달하기를 기다리는 중입니다. |
| `WaitForWalWrite` | 대기 서버에서 WAL 쓰기가 대상 LSN에 도달하기를 기다리는 중입니다. |
| `WalReceiverExit` | WAL 수신 프로세스가 종료되기를 기다리는 중입니다. |
| `WalReceiverUpstreamCatchup` | 업스트림 서버의 WAL 플러시 위치가 요청한 시작 지점을 따라잡기를 기다리는 중입니다. |
| `WalReceiverWaitStart` | 시작 프로세스(startup process)가 스트리밍 복제를 위한 초기 데이터를 보내기를 기다리는 중입니다. |
| `WalSummaryReady` | 새 WAL 요약이 생성되기를 기다리는 중입니다. |
| `XactGroupUpdate` | 그룹 리더가 트랜잭션 종료 시 트랜잭션 상태를 업데이트하기를 기다리는 중입니다. |

<a id="WAIT-EVENT-LOCK-TABLE"></a>**표 27.11. `Lock` 유형의 대기 이벤트**

| `Lock` 대기 이벤트 | 설명 |
| --- | --- |
| `advisory` | 권고 사용자 잠금을 획득하려고 기다리는 중입니다. |
| `applytransaction` | 논리적 복제 구독자가 적용 중인 원격 트랜잭션에 대한 잠금을 획득하려고 기다리는 중입니다. |
| `extend` | 릴레이션을 확장하려고 기다리는 중입니다. |
| `frozenid` | `pg_database.datfrozenxid`와 `pg_database.datminmxid`를 업데이트하려고 기다리는 중입니다. |
| `object` | 릴레이션이 아닌 데이터베이스 객체에 대한 잠금을 획득하려고 기다리는 중입니다. |
| `page` | 릴레이션의 페이지에 대한 잠금을 획득하려고 기다리는 중입니다. |
| `relation` | 릴레이션에 대한 잠금을 획득하려고 기다리는 중입니다. |
| `spectoken` | 추측 삽입 잠금을 획득하려고 기다리는 중입니다. |
| `transactionid` | 트랜잭션이 끝나기를 기다리는 중입니다. |
| `tuple` | 튜플에 대한 잠금을 획득하려고 기다리는 중입니다. |
| `userlock` | 사용자 잠금을 획득하려고 기다리는 중입니다. |
| `virtualxid` | 가상 트랜잭션 ID 잠금을 획득하려고 기다리는 중입니다. [67.1절](https://www.postgresql.org/docs/19/transaction-id.html)을 참고하세요. |

<a id="WAIT-EVENT-LWLOCK-TABLE"></a>**표 27.12. `Lwlock` 유형의 대기 이벤트**

| `LWLock` 대기 이벤트 | 설명 |
| --- | --- |
| `AddinShmemInit` | 공유 메모리에서 확장의 공간 할당을 관리하려고 기다리는 중입니다. |
| `AioUringCompletion` | 다른 프로세스가 io_uring을 통한 IO를 완료하기를 기다리는 중입니다. |
| `AioWorkerControl` | AIO 워커 정보를 업데이트하려고 기다리는 중입니다. |
| `AioWorkerSubmissionQueue` | AIO 워커 제출 큐에 접근하려고 기다리는 중입니다. |
| `AutoFile` | `postgresql.auto.conf` 파일을 업데이트하려고 기다리는 중입니다. |
| `Autovacuum` | autovacuum 워커의 현재 상태를 읽거나 업데이트하려고 기다리는 중입니다. |
| `AutovacuumSchedule` | autovacuum 대상으로 선택된 테이블에 여전히 vacuum이 필요한지 확인하려고 기다리는 중입니다. |
| `BackgroundWorker` | 백그라운드 워커 상태를 읽거나 업데이트하려고 기다리는 중입니다. |
| `BtreeVacuum` | B-tree 인덱스의 vacuum 관련 정보를 읽거나 업데이트하려고 기다리는 중입니다. |
| `BufferMapping` | 데이터 블록을 버퍼 풀의 버퍼와 연결하려고 기다리는 중입니다. |
| `CheckpointerComm` | fsync 요청을 관리하려고 기다리는 중입니다. |
| `CommitTs` | 트랜잭션 커밋 타임스탬프에 설정된 마지막 값을 읽거나 업데이트하려고 기다리는 중입니다. |
| `CommitTsBuffer` | 커밋 타임스탬프 SLRU 버퍼의 I/O를 기다리는 중입니다. |
| `CommitTsSLRU` | 커밋 타임스탬프 SLRU 캐시에 접근하려고 기다리는 중입니다. |
| `ControlFile` | `pg_control` 파일을 읽거나 업데이트하거나 새 WAL 파일을 만들려고 기다리는 중입니다. |
| `DSMRegistry` | 동적 공유 메모리 레지스트리를 읽거나 업데이트하려고 기다리는 중입니다. |
| `DSMRegistryDSA` | 동적 공유 메모리 레지스트리의 동적 공유 메모리 할당자에 접근하려고 기다리는 중입니다. |
| `DSMRegistryHash` | 동적 공유 메모리 레지스트리의 공유 해시 테이블에 접근하려고 기다리는 중입니다. |
| `DynamicSharedMemoryControl` | 동적 공유 메모리 할당 정보를 읽거나 업데이트하려고 기다리는 중입니다. |
| `InjectionPoint` | 주입 지점과 관련된 정보를 읽거나 업데이트하려고 기다리는 중입니다. |
| `LockFastPath` | 프로세스의 빠른 경로 잠금 정보를 읽거나 업데이트하려고 기다리는 중입니다. |
| `LockManager` | "무거운" 잠금에 대한 정보를 읽거나 업데이트하려고 기다리는 중입니다. |
| `LogicalDecodingControl` | 논리적 디코딩 상태 정보를 읽거나 업데이트하려고 기다리는 중입니다. |
| `LogicalRepLauncherDSA` | 논리적 복제 시작 프로세스(launcher)의 동적 공유 메모리 할당자에 접근하려고 기다리는 중입니다. |
| `LogicalRepLauncherHash` | 논리적 복제 시작 프로세스(launcher)의 공유 해시 테이블에 접근하려고 기다리는 중입니다. |
| `LogicalRepWorker` | 논리적 복제 워커의 상태를 읽거나 업데이트하려고 기다리는 중입니다. |
| `MultiXactGen` | 공유 multixact 상태를 읽거나 업데이트하려고 기다리는 중입니다. |
| `MultiXactMemberBuffer` | multixact 멤버 SLRU 버퍼의 I/O를 기다리는 중입니다. |
| `MultiXactMemberSLRU` | multixact 멤버 SLRU 캐시에 접근하려고 기다리는 중입니다. |
| `MultiXactOffsetBuffer` | multixact 오프셋 SLRU 버퍼의 I/O를 기다리는 중입니다. |
| `MultiXactOffsetSLRU` | multixact 오프셋 SLRU 캐시에 접근하려고 기다리는 중입니다. |
| `MultiXactTruncation` | multixact 정보를 읽거나 자르려고 기다리는 중입니다. |
| `NotifyBuffer` | `NOTIFY` 메시지 SLRU 버퍼의 I/O를 기다리는 중입니다. |
| `NotifyChannelHash` | `NOTIFY` 채널 해시 테이블에 접근하려고 기다리는 중입니다. |
| `NotifyQueue` | `NOTIFY` 메시지를 읽거나 업데이트하려고 기다리는 중입니다. |
| `NotifyQueueTail` | `NOTIFY` 메시지 저장소의 한도를 업데이트하려고 기다리는 중입니다. |
| `NotifySLRU` | `NOTIFY` 메시지 SLRU 캐시에 접근하려고 기다리는 중입니다. |
| `OidGen` | 새 OID를 할당하려고 기다리는 중입니다. |
| `ParallelAppend` | Parallel Append 플랜 실행 중에 다음 하위 플랜을 선택하려고 기다리는 중입니다. |
| `ParallelBtreeScan` | 병렬 B-tree 스캔 플랜 실행 중에 워커를 동기화하려고 기다리는 중입니다. |
| `ParallelHashJoin` | 병렬 해시 조인 플랜 실행 중에 워커를 동기화하려고 기다리는 중입니다. |
| `ParallelQueryDSA` | 병렬 쿼리의 동적 공유 메모리 할당을 기다리는 중입니다. |
| `ParallelVacuumDSA` | 병렬 vacuum의 동적 공유 메모리 할당을 기다리는 중입니다. |
| `PerSessionDSA` | 병렬 쿼리의 동적 공유 메모리 할당을 기다리는 중입니다. |
| `PerSessionRecordType` | 병렬 쿼리의 복합 타입 정보에 접근하려고 기다리는 중입니다. |
| `PerSessionRecordTypmod` | 익명 레코드 타입을 식별하는 타입 수정자에 대한 병렬 쿼리의 정보에 접근하려고 기다리는 중입니다. |
| `PerXactPredicateList` | 병렬 쿼리 중에 현재 직렬화 가능 트랜잭션이 보유한 술어 잠금 목록에 접근하려고 기다리는 중입니다. |
| `PgStatsData` | 공유 메모리 통계 데이터 접근을 기다리는 중입니다. |
| `PgStatsDSA` | 통계 동적 공유 메모리 할당자 접근을 기다리는 중입니다. |
| `PgStatsHash` | 통계 공유 메모리 해시 테이블 접근을 기다리는 중입니다. |
| `PredicateLockManager` | 직렬화 가능 트랜잭션이 사용하는 술어 잠금 정보에 접근하려고 기다리는 중입니다. |
| `ProcArray` | 프로세스별 공유 데이터 구조에 접근하려고 기다리는 중입니다(일반적으로 스냅숏을 얻거나 세션의 트랜잭션 ID를 보고하기 위해). |
| `RelationMapping` | `pg_filenode.map` 파일(특정 시스템 카탈로그의 파일 노드 할당을 추적하는 데 사용)을 읽거나 업데이트하려고 기다리는 중입니다. |
| `RelCacheInit` | `pg_internal.init` 릴레이션 캐시 초기화 파일을 읽거나 업데이트하려고 기다리는 중입니다. |
| `ReplicationOrigin` | 복제 출처를 생성, 삭제, 사용하려고 기다리는 중입니다. |
| `ReplicationOriginState` | 복제 출처 하나의 진행 상황을 읽거나 업데이트하려고 기다리는 중입니다. |
| `ReplicationSlotAllocation` | 복제 슬롯을 할당하거나 해제하려고 기다리는 중입니다. |
| `ReplicationSlotControl` | 복제 슬롯 상태를 읽거나 업데이트하려고 기다리는 중입니다. |
| `ReplicationSlotIO` | 복제 슬롯의 I/O를 기다리는 중입니다. |
| `SerialBuffer` | 직렬화 가능 트랜잭션 충돌 SLRU 버퍼의 I/O를 기다리는 중입니다. |
| `SerialControl` | 공유 `pg_serial` 상태를 읽거나 업데이트하려고 기다리는 중입니다. |
| `SerializableFinishedList` | 끝난 직렬화 가능 트랜잭션 목록에 접근하려고 기다리는 중입니다. |
| `SerializablePredicateList` | 직렬화 가능 트랜잭션이 보유한 술어 잠금 목록에 접근하려고 기다리는 중입니다. |
| `SerializableXactHash` | 직렬화 가능 트랜잭션에 대한 정보를 읽거나 업데이트하려고 기다리는 중입니다. |
| `SerialSLRU` | 직렬화 가능 트랜잭션 충돌 SLRU 캐시에 접근하려고 기다리는 중입니다. |
| `SharedTidBitmap` | 병렬 비트맵 인덱스 스캔 중에 공유 TID 비트맵에 접근하려고 기다리는 중입니다. |
| `SharedTupleStore` | 병렬 쿼리 중에 공유 튜플 저장소에 접근하려고 기다리는 중입니다. |
| `ShmemIndex` | 공유 메모리에서 공간을 찾거나 할당하려고 기다리는 중입니다. |
| `SInvalRead` | 공유 카탈로그 무효화 큐에서 메시지를 가져오려고 기다리는 중입니다. |
| `SInvalWrite` | 공유 카탈로그 무효화 큐에 메시지를 추가하려고 기다리는 중입니다. |
| `SubtransBuffer` | 서브트랜잭션 SLRU 버퍼의 I/O를 기다리는 중입니다. |
| `SubtransSLRU` | 서브트랜잭션 SLRU 캐시에 접근하려고 기다리는 중입니다. |
| `SyncRep` | 동기 복제 상태에 대한 정보를 읽거나 업데이트하려고 기다리는 중입니다. |
| `SyncScan` | 동기화된 테이블 스캔의 시작 위치를 선택하려고 기다리는 중입니다. |
| `TablespaceCreate` | 테이블스페이스를 생성하거나 삭제하려고 기다리는 중입니다. |
| `TwoPhaseState` | 준비된 트랜잭션의 상태를 읽거나 업데이트하려고 기다리는 중입니다. |
| `WaitEventCustom` | 사용자 정의 대기 이벤트 정보를 읽거나 업데이트하려고 기다리는 중입니다. |
| `WaitLSN` | 공유 LSN 대기(Wait-for-LSN) 상태를 읽거나 업데이트하려고 기다리는 중입니다. |
| `WALBufMapping` | WAL 버퍼의 페이지를 교체하려고 기다리는 중입니다. |
| `WALInsert` | 메모리 버퍼에 WAL 데이터를 삽입하려고 기다리는 중입니다. |
| `WALSummarizer` | WAL 요약 상태를 읽거나 업데이트하려고 기다리는 중입니다. |
| `WALWrite` | WAL 버퍼가 디스크에 기록되기를 기다리는 중입니다. |
| `WrapLimitsVacuum` | 트랜잭션 ID와 multixact 소비 한도를 업데이트하려고 기다리는 중입니다. |
| `XactBuffer` | 트랜잭션 상태 SLRU 버퍼의 I/O를 기다리는 중입니다. |
| `XactSLRU` | 트랜잭션 상태 SLRU 캐시에 접근하려고 기다리는 중입니다. |
| `XactTruncation` | `pg_xact_status`를 실행하거나 여기에서 사용할 수 있는 가장 오래된 트랜잭션 ID를 업데이트하려고 기다리는 중입니다. |
| `XidGen` | 새 트랜잭션 ID를 할당하려고 기다리는 중입니다. |

<a id="WAIT-EVENT-TIMEOUT-TABLE"></a>**표 27.13. `Timeout` 유형의 대기 이벤트**

| `Timeout` 대기 이벤트 | 설명 |
| --- | --- |
| `BaseBackupThrottle` | 베이스 백업 중에 활동을 조절하면서 대기 중입니다. |
| `CheckpointWriteDelay` | 체크포인트를 수행하는 동안 쓰기 사이에서 대기 중입니다. |
| `CommitDelay` | WAL 플러시 전의 커밋 지연을 기다리는 중입니다. |
| `PgSleep` | `pg_sleep`이나 비슷한 함수의 호출 때문에 대기 중입니다. |
| `RecoveryApplyDelay` | 지연 설정 때문에 복구 중에 WAL을 적용하려고 기다리는 중입니다. |
| `RecoveryRetrieveRetryInterval` | 복구 중에 어떤 소스(`pg_wal`, 아카이브, 스트림)에서도 WAL 데이터를 사용할 수 없어 대기 중입니다. |
| `RegisterSyncRequest` | 요청 큐가 가득 차서, 체크포인터에 동기화 요청을 보내는 동안 대기 중입니다. |
| `SpinDelay` | 경합 중인 스핀락을 획득하는 동안 대기 중입니다. |
| `VacuumDelay` | 비용 기반 vacuum 지연 지점에서 대기 중입니다. |
| `VacuumTruncate` | vacuum한 테이블 끝의 빈 페이지를 잘라내기 위해 배타적 잠금을 획득하려고 기다리는 중입니다. |
| `WalSummarizerError` | WAL 요약기 오류 후 대기 중입니다. |

다음은 대기 이벤트를 보는 방법의 예입니다.

```text
SELECT pid, wait_event_type, wait_event FROM pg_stat_activity WHERE wait_event IS NOT NULL;
 pid  | wait_event_type | wait_event
------+-----------------+------------
 2540 | Lock            | relation
 6644 | LWLock          | ProcArray
(2 rows)
```

```sql
SELECT a.pid, a.wait_event, w.description
  FROM pg_stat_activity a JOIN
       pg_wait_events w ON (a.wait_event_type = w.type AND
                            a.wait_event = w.name)
  WHERE a.wait_event IS NOT NULL AND a.state = 'active';
-[ RECORD 1 ]------------------------------------------------------​------------
pid         | 686674
wait_event  | WALInitSync
description | Waiting for a newly initialized WAL file to reach durable storage
```

!!! note "Note"

    확장은 [표 27.8](#WAIT-EVENT-EXTENSION-TABLE)과 [표 27.12](#WAIT-EVENT-LWLOCK-TABLE)에 표시된 목록에 `Extension`, `InjectionPoint`, `LWLock` 이벤트를 추가할 수 있습니다.

## 27.2.4. `pg_stat_replication` {#MONITORING-PG-STAT-REPLICATION-VIEW}

`pg_stat_replication` 뷰에는 WAL 송신 프로세스마다 행이 하나씩 있으며, 그 송신 프로세스에 연결된 대기 서버로의 복제에 대한 통계를 보여 줍니다. 직접 연결된 대기 서버만 나열되며, 다운스트림 대기 서버에 대한 정보는 제공되지 않습니다.

<a id="PG-STAT-REPLICATION-VIEW"></a>**pg_stat_replication. `pg_stat_replication` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>WAL 송신 프로세스의 프로세스 ID입니다. |
| `usesysid oid`<br>이 WAL 송신 프로세스에 로그인한 사용자의 OID입니다. |
| `usename name`<br>이 WAL 송신 프로세스에 로그인한 사용자의 이름입니다. |
| `application_name text`<br>이 WAL 송신 프로세스에 연결된 애플리케이션의 이름입니다. |
| `client_addr inet`<br>이 WAL 송신 프로세스에 연결된 클라이언트의 IP 주소입니다. 이 필드가 null이면 클라이언트가 서버 머신의 Unix 소켓을 통해 연결되었음을 나타냅니다. |
| `client_hostname text`<br>`client_addr`의 역방향 DNS 조회로 보고된, 연결된 클라이언트의 호스트 이름입니다. 이 필드는 IP 연결에서 [log_hostname](runtime-config-logging.md#GUC-LOG-HOSTNAME)이 활성화된 경우에만 null이 아닙니다. |
| `client_port integer`<br>클라이언트가 이 WAL 송신 프로세스와 통신하는 데 사용하는 TCP 포트 번호이며, Unix 소켓을 사용하면 `-1`입니다. |
| `backend_start timestamp with time zone`<br>이 프로세스가 시작된 시각, 즉 클라이언트가 이 WAL 송신 프로세스에 연결한 시각입니다. |
| `backend_xmin xid`<br>[hot_standby_feedback](runtime-config-replication.md#GUC-HOT-STANDBY-FEEDBACK)으로 보고된 이 대기 서버의 `xmin` 지평선입니다. 복제 슬롯을 사용하거나(이 경우 대기 서버의 `xmin`은 [pg_replication_slots](https://www.postgresql.org/docs/19/view-pg-replication-slots.html)에 표시됨) `hot_standby_feedback`이 비활성화되어 있으면 이 필드는 null입니다. |
| `state text`<br>현재 WAL 송신 프로세스의 상태입니다. 가능한 값은 다음과 같습니다.<br>• `startup`: 이 WAL 송신 프로세스가 시작 중입니다.<br>• `catchup`: 이 WAL 송신 프로세스에 연결된 대기 서버가 주 서버를 따라잡는 중입니다.<br>• `streaming`: 연결된 대기 서버가 주 서버를 따라잡은 후, 이 WAL 송신 프로세스가 변경 사항을 스트리밍하고 있습니다.<br>• `backup`: 이 WAL 송신 프로세스가 백업을 보내고 있습니다.<br>• `stopping`: 이 WAL 송신 프로세스가 중지 중입니다. |
| `sent_lsn pg_lsn`<br>이 연결에서 보낸 마지막 미리 쓰기 로그 위치입니다. |
| `write_lsn pg_lsn`<br>이 대기 서버가 디스크에 쓴 마지막 미리 쓰기 로그 위치입니다. |
| `flush_lsn pg_lsn`<br>이 대기 서버가 디스크로 플러시한 마지막 미리 쓰기 로그 위치입니다. |
| `replay_lsn pg_lsn`<br>이 대기 서버의 데이터베이스에 재생된 마지막 미리 쓰기 로그 위치입니다. |
| `write_lag interval`<br>최근 WAL을 로컬에서 플러시한 시점부터 이 대기 서버가 그것을 썼다는(하지만 아직 플러시하거나 적용하지는 않은) 알림을 받은 시점까지 경과한 시간입니다. 이 서버가 동기 대기 서버로 구성되었다면, `synchronous_commit` 수준 `remote_write`가 커밋 중에 일으킨 지연을 가늠하는 데 사용할 수 있습니다. |
| `flush_lag interval`<br>최근 WAL을 로컬에서 플러시한 시점부터 이 대기 서버가 그것을 쓰고 플러시했다는(하지만 아직 적용하지는 않은) 알림을 받은 시점까지 경과한 시간입니다. 이 서버가 동기 대기 서버로 구성되었다면, `synchronous_commit` 수준 `on`이 커밋 중에 일으킨 지연을 가늠하는 데 사용할 수 있습니다. |
| `replay_lag interval`<br>최근 WAL을 로컬에서 플러시한 시점부터 이 대기 서버가 그것을 쓰고, 플러시하고, 적용했다는 알림을 받은 시점까지 경과한 시간입니다. 이 서버가 동기 대기 서버로 구성되었다면, `synchronous_commit` 수준 `remote_apply`가 커밋 중에 일으킨 지연을 가늠하는 데 사용할 수 있습니다. |
| `sync_priority integer`<br>우선순위 기반 동기 복제에서 이 대기 서버가 동기 대기 서버로 선택되는 우선순위입니다. 쿼럼 기반 동기 복제에서는 효과가 없습니다. |
| `sync_state text`<br>이 대기 서버의 동기 상태입니다. 가능한 값은 다음과 같습니다.<br>• `async`: 이 대기 서버는 비동기입니다.<br>• `potential`: 이 대기 서버는 지금은 비동기이지만, 현재 동기 대기 서버 중 하나가 실패하면 동기가 될 수 있습니다.<br>• `sync`: 이 대기 서버는 동기입니다.<br>• `quorum`: 이 대기 서버는 쿼럼 대기 서버의 후보로 간주됩니다. |
| `reply_time timestamp with time zone`<br>대기 서버에서 받은 마지막 응답 메시지의 전송 시각입니다. |

`pg_stat_replication` 뷰에 보고되는 지연 시간은 최근 WAL이 기록되고, 플러시되고, 재생되고, 송신 프로세스가 이를 알기까지 걸린 시간을 측정한 것입니다. 이 시간들은 원격 서버가 동기 대기 서버로 구성되었다면 각 동기 커밋 수준이 일으킨(또는 일으켰을) 커밋 지연을 나타냅니다. 비동기 대기 서버의 경우 `replay_lag` 열은 최근 트랜잭션이 쿼리에 보이게 되기까지의 지연에 가깝습니다. 대기 서버가 송신 서버를 완전히 따라잡았고 더 이상 WAL 활동이 없으면, 가장 최근에 측정된 지연 시간이 잠시 계속 표시된 다음 NULL이 표시됩니다.

물리적 복제에서는 지연 시간이 자동으로 작동합니다. 논리적 디코딩 플러그인은 선택적으로 추적 메시지를 내보낼 수 있습니다. 내보내지 않으면 추적 메커니즘은 단순히 NULL 지연을 표시합니다.

!!! note "Note"

    보고되는 지연 시간은 현재 재생 속도를 가정했을 때 대기 서버가 송신 서버를 따라잡는 데 얼마나 걸릴지 예측한 것이 아닙니다. 그런 시스템은 새 WAL이 생성되는 동안에는 비슷한 시간을 보여 주겠지만, 송신 프로세스가 유휴 상태가 되면 달라집니다. 특히 대기 서버가 완전히 따라잡았을 때 `pg_stat_replication`은 일부 사용자가 기대할 수 있는 0이 아니라, 가장 최근에 보고된 WAL 위치를 쓰고, 플러시하고, 재생하는 데 걸린 시간을 보여 줍니다. 이는 최근 쓰기 트랜잭션의 동기 커밋 지연과 트랜잭션 가시성 지연을 측정한다는 목표와 일치합니다. 다른 지연 모델을 기대하는 사용자의 혼란을 줄이기 위해, 완전히 재생된 유휴 시스템에서는 짧은 시간이 지나면 지연 열이 NULL로 돌아갑니다. 모니터링 시스템은 이를 누락된 데이터로 나타낼지, 0으로 나타낼지, 마지막으로 알려진 값을 계속 표시할지 선택해야 합니다.

## 27.2.5. `pg_stat_replication_slots` {#MONITORING-PG-STAT-REPLICATION-SLOTS-VIEW}

`pg_stat_replication_slots` 뷰에는 논리적 복제 슬롯마다 행이 하나씩 있으며, 슬롯 사용에 대한 통계를 보여 줍니다.

<a id="PG-STAT-REPLICATION-SLOTS-VIEW"></a>**pg_stat_replication_slots. `pg_stat_replication_slots` 뷰**

| 열 타입<br>설명 |
| --- |
| `slot_name text`<br>클러스터 전체에서 고유한 복제 슬롯의 식별자입니다. |
| `spill_txns bigint`<br>WAL의 변경 사항을 디코딩하기 위해 논리적 디코딩이 사용하는 메모리가 `logical_decoding_work_mem`을 초과하여 디스크로 내보낸 트랜잭션의 수입니다. 카운터는 최상위 트랜잭션과 서브트랜잭션 모두에 대해 증가합니다. |
| `spill_count bigint`<br>이 슬롯에 대해 WAL의 변경 사항을 디코딩하는 동안 트랜잭션을 디스크로 내보낸 횟수입니다. 이 카운터는 트랜잭션을 내보낼 때마다 증가하며, 같은 트랜잭션을 여러 번 내보낼 수 있습니다. |
| `spill_bytes bigint`<br>이 슬롯에 대해 WAL의 변경 사항을 디코딩하는 동안 디스크로 내보낸, 디코딩된 트랜잭션 데이터의 양입니다. 이 카운터와 다른 내보내기 카운터를 사용하여 논리적 디코딩 중에 발생한 I/O를 가늠하고 `logical_decoding_work_mem`을 조정할 수 있습니다. |
| `stream_txns bigint`<br>이 슬롯에 대해 WAL의 변경 사항을 디코딩하기 위해 논리적 디코딩이 사용하는 메모리가 `logical_decoding_work_mem`을 초과한 후, 디코딩 출력 플러그인으로 스트리밍한 진행 중인 트랜잭션의 수입니다. 스트리밍은 최상위 트랜잭션에서만 작동하므로(서브트랜잭션은 독립적으로 스트리밍할 수 없음) 서브트랜잭션에 대해서는 카운터가 증가하지 않습니다. |
| `stream_countbigint`<br>이 슬롯에 대해 WAL의 변경 사항을 디코딩하는 동안 진행 중인 트랜잭션을 디코딩 출력 플러그인으로 스트리밍한 횟수입니다. 이 카운터는 트랜잭션을 스트리밍할 때마다 증가하며, 같은 트랜잭션을 여러 번 스트리밍할 수 있습니다. |
| `stream_bytesbigint`<br>이 슬롯에 대해 WAL의 변경 사항을 디코딩하는 동안, 진행 중인 트랜잭션을 디코딩 출력 플러그인으로 스트리밍하기 위해 디코딩한 트랜잭션 데이터의 양입니다. 이 카운터와 이 슬롯의 다른 스트리밍 카운터를 사용하여 `logical_decoding_work_mem`을 조정할 수 있습니다. |
| `mem_exceeded_countbigint`<br>논리적 디코딩이 사용하는 메모리가 `logical_decoding_work_mem`을 초과한 횟수입니다. |
| `total_txns bigint`<br>이 슬롯에 대해 디코딩 출력 플러그인으로 보낸 디코딩된 트랜잭션의 수입니다. 최상위 트랜잭션만 세며 서브트랜잭션에 대해서는 증가하지 않습니다. 스트리밍하거나 디스크로 내보낸 트랜잭션도 포함된다는 점에 유의하세요. |
| `total_bytesbigint`<br>이 슬롯에 대해 WAL의 변경 사항을 디코딩하는 동안, 트랜잭션을 디코딩 출력 플러그인으로 보내기 위해 디코딩한 트랜잭션 데이터의 양입니다. 스트리밍하거나 디스크로 내보낸 데이터도 포함된다는 점에 유의하세요. |
| `slotsync_skip_countbigint`<br>슬롯 동기화를 건너뛴 횟수입니다. 슬롯 동기화는 대기 서버에서만 일어나므로 주 서버에서 이 열은 의미가 없습니다. |
| `slotsync_last_skiptimestamp with time zone`<br>마지막으로 슬롯 동기화를 건너뛴 시각입니다. 슬롯 동기화는 대기 서버에서만 일어나므로 주 서버에서 이 열은 의미가 없습니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.6. `pg_stat_wal_receiver` {#MONITORING-PG-STAT-WAL-RECEIVER-VIEW}

`pg_stat_wal_receiver` 뷰에는 행이 하나만 있으며, WAL 수신 프로세스가 연결된 서버에서 얻은 WAL 수신 프로세스에 대한 통계를 보여 줍니다.

<a id="PG-STAT-WAL-RECEIVER-VIEW"></a>**pg_stat_wal_receiver. `pg_stat_wal_receiver` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>WAL 수신 프로세스의 프로세스 ID입니다. |
| `status text`<br>WAL 수신 프로세스의 활동 상태입니다. 가능한 값은 다음과 같습니다.<br>• `restarting`: WAL 수신 프로세스가 스트리밍을 다시 시작하도록 요청받았습니다.<br>• `starting`: WAL 수신 프로세스가 시작되었지만 아직 초기화되지 않았습니다.<br>• `connecting`: WAL 수신 프로세스가 업스트림 서버에 연결하고 있으며, 복제는 아직 시작되지 않았습니다.<br>• `stopping`: WAL 수신 프로세스가 중지하도록 요청받았습니다.<br>• `streaming`: WAL 수신 프로세스가 WAL 데이터를 스트리밍하고 있습니다.<br>• `waiting`: WAL 수신 프로세스가 스트리밍을 중지하고 시작 프로세스(startup process)의 새 지시를 기다리고 있습니다. |
| `receive_start_lsn pg_lsn`<br>WAL 수신 프로세스가 시작될 때 사용된 첫 번째 미리 쓰기 로그 위치입니다. |
| `receive_start_tli integer`<br>WAL 수신 프로세스가 시작될 때 사용된 첫 번째 타임라인 번호입니다. |
| `written_lsn pg_lsn`<br>이미 받아서 디스크에 썼지만 플러시하지 않은 마지막 미리 쓰기 로그 위치입니다. 데이터 무결성 검사에 사용해서는 안 됩니다. |
| `flushed_lsn pg_lsn`<br>이미 받아서 디스크로 플러시한 마지막 미리 쓰기 로그 위치입니다. 이 필드의 초깃값은 WAL 수신 프로세스가 시작될 때 사용된 첫 번째 로그 위치입니다. |
| `received_tli integer`<br>받아서 디스크로 플러시한 마지막 미리 쓰기 로그 위치의 타임라인 번호입니다. 이 필드의 초깃값은 WAL 수신 프로세스가 시작될 때 사용된 첫 번째 로그 위치의 타임라인 번호입니다. |
| `last_msg_send_time timestamp with time zone`<br>원본 WAL 송신 프로세스에서 받은 마지막 메시지의 전송 시각입니다. |
| `last_msg_receipt_time timestamp with time zone`<br>원본 WAL 송신 프로세스에서 받은 마지막 메시지의 수신 시각입니다. |
| `latest_end_lsn pg_lsn`<br>원본 WAL 송신 프로세스에 보고한 마지막 미리 쓰기 로그 위치입니다. |
| `latest_end_time timestamp with time zone`<br>원본 WAL 송신 프로세스에 마지막 미리 쓰기 로그 위치를 보고한 시각입니다. |
| `slot_name text`<br>이 WAL 수신 프로세스가 사용하는 복제 슬롯 이름입니다. |
| `sender_host text`<br>이 WAL 수신 프로세스가 연결된 PostgreSQL 인스턴스의 호스트입니다. 호스트 이름이나 IP 주소일 수 있으며, Unix 소켓을 통한 연결이면 디렉터리 경로일 수 있습니다. (경로는 항상 `/`로 시작하는 절대 경로이므로 구별할 수 있습니다.) |
| `sender_port integer`<br>이 WAL 수신 프로세스가 연결된 PostgreSQL 인스턴스의 포트 번호입니다. |
| `conninfo text`<br>이 WAL 수신 프로세스가 사용하는 연결 문자열이며, 보안에 민감한 필드는 난독화됩니다. |

## 27.2.7. `pg_stat_recovery` {#MONITORING-PG-STAT-RECOVERY-VIEW}

`pg_stat_recovery` 뷰에는 최대 한 개의 행이 있으며, 시작 프로세스(startup process)의 복구 상태에 대한 통계를 보여 줍니다. 서버가 복구 중이 아니거나 사용자에게 `pg_read_all_stats` 역할의 권한이 없으면 이 뷰는 행을 반환하지 않습니다.

<a id="PG-STAT-RECOVERY-VIEW"></a>**pg_stat_recovery. `pg_stat_recovery` 뷰**

| 열 타입<br>설명 |
| --- |
| `promote_triggered boolean`<br>승격이 트리거되었으면 true입니다. |
| `last_replayed_read_lsn pg_lsn`<br>마지막으로 성공적으로 재생된 WAL 레코드의 시작 미리 쓰기 로그 위치입니다. |
| `last_replayed_end_lsn pg_lsn`<br>마지막으로 성공적으로 재생된 WAL 레코드의 끝 미리 쓰기 로그 위치에 1을 더한 값입니다. |
| `last_replayed_tli integer`<br>마지막으로 성공적으로 재생된 WAL 레코드의 타임라인입니다. |
| `replay_end_lsn pg_lsn`<br>현재 재생 중인 레코드의 미리 쓰기 로그 위치(끝 위치에 1을 더한 값)입니다. 활발하게 재생 중인 레코드가 없으면 `last_replayed_end_lsn`과 같습니다. |
| `replay_end_tli integer`<br>현재 재생 중인 WAL 레코드의 타임라인입니다. 활발하게 재생 중인 레코드가 없으면 `last_replayed_tli`와 같습니다. |
| `recovery_last_xact_time timestamp with time zone`<br>복구 중에 재생된 마지막 트랜잭션 커밋 또는 중단 레코드의 타임스탬프입니다. 이는 주 서버에서 그 트랜잭션의 커밋 또는 중단 WAL 레코드가 생성된 시각입니다. |
| `current_chunk_start_time timestamp with time zone`<br>스트리밍 복제로 받은 최신 WAL 청크를 재생이 따라잡았음을 시작 프로세스(startup process)가 확인한 시각입니다. 복구 충돌 시간 계산과 재생/적용 지연 진단에 사용됩니다. 스트리밍 WAL을 아직 받지 않았거나 시각을 사용할 수 없으면 NULL입니다. |
| `pause_state text`<br>복구 일시 중지 상태입니다. 가능한 값은 다음과 같습니다.<br>• `not paused`: 복구가 정상적으로 진행되고 있습니다.<br>• `pause requested`: 일시 중지가 요청되었지만 복구가 아직 일시 중지되지 않았습니다.<br>• `paused`: 복구가 일시 중지되었습니다. |

## 27.2.8. `pg_stat_recovery_prefetch` {#MONITORING-PG-STAT-RECOVERY-PREFETCH}

`pg_stat_recovery_prefetch` 뷰에는 행이 하나만 있습니다. `wal_distance`, `block_distance`, `io_depth` 열은 현재 값을 보여 주고, 다른 열은 `pg_stat_reset_shared` 함수로 초기화할 수 있는 누적 카운터를 보여 줍니다.

<a id="PG-STAT-RECOVERY-PREFETCH-VIEW"></a>**pg_stat_recovery_prefetch. `pg_stat_recovery_prefetch` 뷰**

| 열 타입<br>설명 |
| --- |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |
| `prefetch bigint`<br>버퍼 풀에 없어서 미리 가져온 블록의 수입니다. |
| `hit bigint`<br>이미 버퍼 풀에 있어서 미리 가져오지 않은 블록의 수입니다. |
| `skip_init bigint`<br>0으로 초기화될 것이어서 미리 가져오지 않은 블록의 수입니다. |
| `skip_new bigint`<br>아직 존재하지 않아서 미리 가져오지 않은 블록의 수입니다. |
| `skip_fpw bigint`<br>WAL에 전체 페이지 이미지가 포함되어 있어서 미리 가져오지 않은 블록의 수입니다. |
| `skip_rep bigint`<br>이미 최근에 미리 가져왔기 때문에 미리 가져오지 않은 블록의 수입니다. |
| `wal_distance int`<br>미리 가져오기 기능이 몇 바이트 앞을 보고 있는지 나타냅니다. |
| `block_distance int`<br>미리 가져오기 기능이 몇 블록 앞을 보고 있는지 나타냅니다. |
| `io_depth int`<br>시작했지만 아직 완료된 것으로 알려지지 않은 미리 가져오기의 수입니다. |

## 27.2.9. `pg_stat_subscription` {#MONITORING-PG-STAT-SUBSCRIPTION}

<a id="PG-STAT-SUBSCRIPTION"></a>**pg_stat_subscription. `pg_stat_subscription` 뷰**

| 열 타입<br>설명 |
| --- |
| `subid oid`<br>구독의 OID입니다. |
| `subname name`<br>구독의 이름입니다. |
| `worker_type text`<br>구독 워커 프로세스의 유형입니다. 가능한 유형은 `apply`, `parallel apply`, `table synchronization`, `sequence synchronization`입니다. |
| `pid integer`<br>구독 워커 프로세스의 프로세스 ID입니다. |
| `leader_pid integer`<br>이 프로세스가 병렬 적용 워커이면 리더 적용 워커의 프로세스 ID입니다. 이 프로세스가 리더 적용 워커, 테이블 동기화 워커, 시퀀스 동기화 워커이면 NULL입니다. |
| `relid oid`<br>워커가 동기화하는 릴레이션의 OID입니다. 리더 적용 워커, 병렬 적용 워커, 시퀀스 동기화 워커의 경우 NULL입니다. |
| `received_lsn pg_lsn`<br>받은 마지막 미리 쓰기 로그 위치이며, 이 필드의 초깃값은 0입니다. 병렬 적용 워커와 시퀀스 동기화 워커의 경우 NULL입니다. |
| `last_msg_send_time timestamp with time zone`<br>원본 WAL 송신 프로세스에서 받은 마지막 메시지의 전송 시각입니다. 병렬 적용 워커와 시퀀스 동기화 워커의 경우 NULL입니다. |
| `last_msg_receipt_time timestamp with time zone`<br>원본 WAL 송신 프로세스에서 받은 마지막 메시지의 수신 시각입니다. 병렬 적용 워커와 시퀀스 동기화 워커의 경우 NULL입니다. |
| `latest_end_lsn pg_lsn`<br>원본 WAL 송신 프로세스에 보고한 마지막 미리 쓰기 로그 위치입니다. 병렬 적용 워커와 시퀀스 동기화 워커의 경우 NULL입니다. |
| `latest_end_time timestamp with time zone`<br>원본 WAL 송신 프로세스에 마지막 미리 쓰기 로그 위치를 보고한 시각입니다. 병렬 적용 워커와 시퀀스 동기화 워커의 경우 NULL입니다. |

## 27.2.10. `pg_stat_subscription_stats` {#MONITORING-PG-STAT-SUBSCRIPTION-STATS}

`pg_stat_subscription_stats` 뷰에는 구독마다 행이 하나씩 있습니다.

<a id="PG-STAT-SUBSCRIPTION-STATS"></a>**pg_stat_subscription_stats. `pg_stat_subscription_stats` 뷰**

| 열 타입<br>설명 |
| --- |
| `subid oid`<br>구독의 OID입니다. |
| `subname name`<br>구독의 이름입니다. |
| `apply_error_count bigint`<br>변경 사항을 적용하는 동안 오류가 발생한 횟수입니다. 적용 오류를 일으킨 모든 충돌은 `apply_error_count`와 해당 충돌 횟수(예: `confl_*`) 양쪽에 모두 집계된다는 점에 유의하세요. |
| `sync_seq_error_count bigint`<br>시퀀스 동기화 워커에서 오류가 발생한 횟수입니다. 워커 하나가 모든 시퀀스를 동기화하므로, 오류가 한 번 증가해도 여러 시퀀스의 실패를 나타낼 수 있습니다. |
| `sync_table_error_count bigint`<br>초기 테이블 동기화 중에 오류가 발생한 횟수입니다. |
| `confl_insert_exists bigint`<br>변경 사항을 적용하는 동안 행 삽입이 `NOT DEFERRABLE` 고유 제약 조건을 위반한 횟수입니다. 이 충돌에 대한 자세한 내용은 [insert_exists](logical-replication-conflicts.md#CONFLICT-INSERT-EXISTS)를 참고하세요. |
| `confl_update_origin_differs bigint`<br>변경 사항을 적용하는 동안, 이전에 다른 소스가 수정한 행에 업데이트를 적용한 횟수입니다. 이 충돌에 대한 자세한 내용은 [update_origin_differs](logical-replication-conflicts.md#CONFLICT-UPDATE-ORIGIN-DIFFERS)를 참고하세요. |
| `confl_update_exists bigint`<br>변경 사항을 적용하는 동안 업데이트된 행 값이 `NOT DEFERRABLE` 고유 제약 조건을 위반한 횟수입니다. 이 충돌에 대한 자세한 내용은 [update_exists](logical-replication-conflicts.md#CONFLICT-UPDATE-EXISTS)를 참고하세요. |
| `confl_update_deleted bigint`<br>변경 사항을 적용하는 동안 업데이트할 튜플을 다른 소스가 동시에 삭제한 횟수입니다. 이 충돌에 대한 자세한 내용은 [update_deleted](logical-replication-conflicts.md#CONFLICT-UPDATE-DELETED)를 참고하세요. |
| `confl_update_missing bigint`<br>변경 사항을 적용하는 동안 업데이트할 튜플을 찾지 못한 횟수입니다. 이 충돌에 대한 자세한 내용은 [update_missing](logical-replication-conflicts.md#CONFLICT-UPDATE-MISSING)을 참고하세요. |
| `confl_delete_origin_differs bigint`<br>변경 사항을 적용하는 동안, 이전에 다른 소스가 수정한 행에 삭제 작업을 적용한 횟수입니다. 이 충돌에 대한 자세한 내용은 [delete_origin_differs](logical-replication-conflicts.md#CONFLICT-DELETE-ORIGIN-DIFFERS)를 참고하세요. |
| `confl_delete_missing bigint`<br>변경 사항을 적용하는 동안 삭제할 튜플을 찾지 못한 횟수입니다. 이 충돌에 대한 자세한 내용은 [delete_missing](logical-replication-conflicts.md#CONFLICT-DELETE-MISSING)을 참고하세요. |
| `confl_multiple_unique_conflicts bigint`<br>변경 사항을 적용하는 동안 행 삽입이나 업데이트된 행 값이 여러 `NOT DEFERRABLE` 고유 제약 조건을 위반한 횟수입니다. 이 충돌에 대한 자세한 내용은 [multiple_unique_conflicts](logical-replication-conflicts.md#CONFLICT-MULTIPLE-UNIQUE-CONFLICTS)를 참고하세요. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.11. `pg_stat_ssl` {#MONITORING-PG-STAT-SSL-VIEW}

`pg_stat_ssl` 뷰에는 백엔드나 WAL 송신 프로세스마다 행이 하나씩 있으며, 이 연결의 SSL 사용에 대한 통계를 보여 줍니다. 연결에 대한 자세한 내용을 얻으려면 `pid` 열로 `pg_stat_activity`나 `pg_stat_replication`과 조인할 수 있습니다.

<a id="PG-STAT-SSL-VIEW"></a>**pg_stat_ssl. `pg_stat_ssl` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>백엔드나 WAL 송신 프로세스의 프로세스 ID입니다. |
| `ssl boolean`<br>이 연결에서 SSL을 사용하면 true입니다. |
| `version text`<br>사용 중인 SSL의 버전이며, 이 연결에서 SSL을 사용하지 않으면 NULL입니다. |
| `cipher text`<br>사용 중인 SSL 암호의 이름이며, 이 연결에서 SSL을 사용하지 않으면 NULL입니다. |
| `bits integer`<br>사용하는 암호화 알고리즘의 비트 수이며, 이 연결에서 SSL을 사용하지 않으면 NULL입니다. |
| `client_dn text`<br>사용하는 클라이언트 인증서의 고유 이름(DN) 필드이며, 클라이언트 인증서가 제공되지 않았거나 이 연결에서 SSL을 사용하지 않으면 NULL입니다. DN 필드가 `NAMEDATALEN`(표준 빌드에서 64자)보다 길면 이 필드는 잘립니다. |
| `client_serial numeric`<br>클라이언트 인증서의 일련번호이며, 클라이언트 인증서가 제공되지 않았거나 이 연결에서 SSL을 사용하지 않으면 NULL입니다. 인증서 일련번호와 인증서 발급자의 조합은 인증서를 고유하게 식별합니다(발급자가 일련번호를 잘못 재사용하지 않는 한). |
| `issuer_dn text`<br>클라이언트 인증서 발급자의 DN이며, 클라이언트 인증서가 제공되지 않았거나 이 연결에서 SSL을 사용하지 않으면 NULL입니다. 이 필드는 `client_dn`처럼 잘립니다. |

## 27.2.12. `pg_stat_gssapi` {#MONITORING-PG-STAT-GSSAPI-VIEW}

`pg_stat_gssapi` 뷰에는 백엔드마다 행이 하나씩 있으며, 이 연결의 GSSAPI 사용에 대한 정보를 보여 줍니다. 연결에 대한 자세한 내용을 얻으려면 `pid` 열로 `pg_stat_activity`나 `pg_stat_replication`과 조인할 수 있습니다.

<a id="PG-STAT-GSSAPI-VIEW"></a>**pg_stat_gssapi. `pg_stat_gssapi` 뷰**

| 열 타입<br>설명 |
| --- |
| `pid integer`<br>백엔드의 프로세스 ID입니다. |
| `gss_authenticated boolean`<br>이 연결에 GSSAPI 인증을 사용했으면 true입니다. |
| `principal text`<br>이 연결을 인증하는 데 사용된 주체(principal)이며, 이 연결을 인증하는 데 GSSAPI를 사용하지 않았으면 NULL입니다. 주체가 `NAMEDATALEN`(표준 빌드에서 64자)보다 길면 이 필드는 잘립니다. |
| `encrypted boolean`<br>이 연결에서 GSSAPI 암호화를 사용 중이면 true입니다. |
| `credentials_delegated boolean`<br>이 연결에서 GSSAPI 자격 증명이 위임되었으면 true입니다. |

## 27.2.13. `pg_stat_archiver` {#MONITORING-PG-STAT-ARCHIVER-VIEW}

`pg_stat_archiver` 뷰에는 항상 행이 하나 있으며, 클러스터의 아카이버 프로세스에 대한 데이터가 들어 있습니다.

<a id="PG-STAT-ARCHIVER-VIEW"></a>**pg_stat_archiver. `pg_stat_archiver` 뷰**

| 열 타입<br>설명 |
| --- |
| `archived_count bigint`<br>성공적으로 아카이브된 WAL 파일의 수입니다. |
| `last_archived_wal text`<br>가장 최근에 성공적으로 아카이브된 WAL 파일의 이름입니다. |
| `last_archived_time timestamp with time zone`<br>가장 최근에 성공한 아카이브 작업의 시각입니다. |
| `failed_count bigint`<br>WAL 파일 아카이브에 실패한 시도의 수입니다. |
| `last_failed_wal text`<br>가장 최근에 실패한 아카이브 작업의 WAL 파일 이름입니다. |
| `last_failed_time timestamp with time zone`<br>가장 최근에 실패한 아카이브 작업의 시각입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

일반적으로 WAL 파일은 가장 오래된 것부터 최신 것까지 순서대로 아카이브되지만, 이는 보장되지 않으며 대기 서버를 승격할 때나 충돌 복구 후 같은 특수한 상황에서는 성립하지 않습니다. 따라서 `last_archived_wal`보다 오래된 모든 파일도 성공적으로 아카이브되었다고 가정하는 것은 안전하지 않습니다.

## 27.2.14. `pg_stat_io` {#MONITORING-PG-STAT-IO-VIEW}

`pg_stat_io` 뷰에는 백엔드 유형, 대상 I/O 객체, I/O 컨텍스트의 조합마다 행이 하나씩 있으며, 클러스터 전체 I/O 통계를 보여 줍니다. 의미가 없는 조합은 생략됩니다.

현재 릴레이션(예: 테이블, 인덱스)의 I/O와 WAL 활동이 추적됩니다. 하지만 공유 버퍼를 우회하는 릴레이션 I/O(예: 테이블을 한 테이블스페이스에서 다른 테이블스페이스로 옮길 때)는 현재 추적되지 않습니다.

<a id="PG-STAT-IO-VIEW"></a>**pg_stat_io. `pg_stat_io` 뷰**

| 열 타입<br>설명 |
| --- |
| `backend_type text`<br>백엔드의 유형입니다(예: 백그라운드 워커, autovacuum 워커). `backend_type`에 대한 자세한 정보는 [`pg_stat_activity`](#MONITORING-PG-STAT-ACTIVITY-VIEW)를 참고하세요. 일부 `backend_type`은 I/O 작업 통계를 누적하지 않으므로 뷰에 포함되지 않습니다. |
| `object text`<br>I/O 작업의 대상 객체입니다. 가능한 값은 다음과 같습니다.<br>• `relation`: 영구 릴레이션.<br>• `temp relation`: 임시 릴레이션.<br>• `wal`: 미리 쓰기 로그. |
| `context text`<br>I/O 작업의 컨텍스트입니다. 가능한 값은 다음과 같습니다.<br>• `normal`: I/O 작업 유형의 기본 또는 표준 `context`입니다. 예를 들어 기본적으로 릴레이션 데이터는 공유 버퍼로 읽어 들이고 공유 버퍼에서 씁니다. 따라서 공유 버퍼로의 릴레이션 데이터 읽기와 공유 버퍼에서의 쓰기는 `context normal`에서 추적됩니다.<br>• `init`: WAL 세그먼트를 만드는 동안 수행된 I/O 작업은 `context init`에서 추적됩니다.<br>• `vacuum`: 영구 릴레이션을 vacuum하고 분석하는 동안 공유 버퍼 밖에서 수행된 I/O 작업입니다. 임시 테이블의 vacuum은 다른 임시 테이블 I/O 작업과 같은 로컬 버퍼 풀을 사용하며 `context normal`에서 추적됩니다.<br>• `bulkread`: 큰 테이블의 순차 스캔처럼 공유 버퍼 밖에서 수행된 특정 대량 읽기 I/O 작업입니다.<br>• `bulkwrite`: `COPY`처럼 공유 버퍼 밖에서 수행된 특정 대량 쓰기 I/O 작업입니다. |
| `reads bigint`<br>읽기 작업의 수입니다. |
| `read_bytes numeric`<br>읽기 작업의 총 크기(바이트)입니다. |
| `read_time double precision`<br>읽기 작업을 기다리는 데 소비한 시간(밀리초)입니다([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화되어 있고 `object`가 `wal`이 아니거나, [track_wal_io_timing](runtime-config-statistics.md#GUC-TRACK-WAL-IO-TIMING)이 활성화되어 있고 `object`가 `wal`인 경우이며, 그렇지 않으면 0). 다른 백엔드가 시작한 읽기를 기다리는 데 소비한 시간이 포함될 수 있습니다. 이 경우 `reads`는 여전히 0일 수 있습니다. |
| `writes bigint`<br>쓰기 작업의 수입니다. |
| `write_bytes numeric`<br>쓰기 작업의 총 크기(바이트)입니다. |
| `write_time double precision`<br>쓰기 작업을 기다리는 데 소비한 시간(밀리초)입니다([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화되어 있고 `object`가 `wal`이 아니거나, [track_wal_io_timing](runtime-config-statistics.md#GUC-TRACK-WAL-IO-TIMING)이 활성화되어 있고 `object`가 `wal`인 경우이며, 그렇지 않으면 0). |
| `writebacks bigint`<br>프로세스가 커널에 영구 저장소로 기록하도록 요청한, `BLCKSZ` 크기(일반적으로 8kB) 단위의 수입니다. |
| `writeback_time double precision`<br>writeback 작업을 기다리는 데 소비한 시간(밀리초)입니다([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화된 경우이며, 그렇지 않으면 0). 쓰기 요청을 큐에 넣는 데 소비한 시간과, 경우에 따라 더티 데이터를 쓰는 데 소비한 시간이 포함됩니다. |
| `extends bigint`<br>릴레이션 확장 작업의 수입니다. |
| `extend_bytes numeric`<br>릴레이션 확장 작업의 총 크기(바이트)입니다. |
| `extend_time double precision`<br>확장 작업을 기다리는 데 소비한 시간(밀리초)입니다([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화되어 있고 `object`가 `wal`이 아니거나, [track_wal_io_timing](runtime-config-statistics.md#GUC-TRACK-WAL-IO-TIMING)이 활성화되어 있고 `object`가 `wal`인 경우이며, 그렇지 않으면 0). |
| `hits bigint`<br>원하는 블록을 공유 버퍼에서 찾은 횟수입니다. |
| `evictions bigint`<br>다른 용도로 사용할 수 있게 하기 위해 공유 버퍼나 로컬 버퍼에서 블록을 쓴 횟수입니다.<br>`context normal`에서는 블록이 버퍼에서 퇴출되고 다른 블록으로 교체된 횟수를 셉니다. `context`가 `bulkwrite`, `bulkread`, `vacuum`인 경우에는, 대량 I/O 작업에 사용할 크기가 제한된 별도의 링 버퍼에 공유 버퍼를 추가하기 위해 블록이 공유 버퍼에서 퇴출된 횟수를 셉니다. |
| `reuses bigint`<br>`bulkread`, `bulkwrite`, `vacuum context`에서 I/O 작업의 일부로, 공유 버퍼 밖의 크기가 제한된 링 버퍼에 있는 기존 버퍼를 재사용한 횟수입니다. |
| `fsyncs bigint`<br>`fsync` 호출의 수입니다. `context normal`에서만 추적됩니다. |
| `fsync_time double precision`<br>fsync 작업을 기다리는 데 소비한 시간(밀리초)입니다([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화되어 있고 `object`가 `wal`이 아니거나, [track_wal_io_timing](runtime-config-statistics.md#GUC-TRACK-WAL-IO-TIMING)이 활성화되어 있고 `object`가 `wal`인 경우이며, 그렇지 않으면 0). |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

일부 백엔드 유형은 일부 I/O 객체나 일부 I/O 컨텍스트에서 I/O 작업을 전혀 수행하지 않습니다. 이런 행은 뷰에서 생략됩니다. 예를 들어 체크포인터는 임시 테이블을 체크포인트하지 않으므로 `backend_type checkpointer`와 `object temp relation`에 대한 행은 없습니다.

또한 일부 I/O 작업은 특정 백엔드 유형이 전혀 수행하지 않거나, 특정 I/O 객체나 특정 I/O 컨텍스트에서 전혀 수행되지 않습니다. 이런 셀은 NULL입니다. 예를 들어 임시 테이블은 `fsync`되지 않으므로 `object temp relation`의 `fsyncs`는 NULL입니다. 또한 백그라운드 라이터는 읽기를 수행하지 않으므로 `backend_type background writer` 행의 `reads`는 NULL입니다.

`object wal`의 경우 `fsyncs`와 `fsync_time`은 `issue_xlog_fsync`에서 수행된 WAL 파일의 fsync 활동을 추적합니다. `writes`와 `write_time`은 `XLogWrite`에서 수행된 WAL 파일의 쓰기 활동을 추적합니다. 자세한 정보는 [28.5절](wal-configuration.md)을 참고하세요.

`pg_stat_io`를 데이터베이스 튜닝에 활용할 수 있습니다. 예를 들면 다음과 같습니다.

-   `evictions` 횟수가 많으면 공유 버퍼를 늘려야 함을 나타낼 수 있습니다.

-   클라이언트 백엔드는 데이터가 영구 저장소에 저장되도록 하는 일을 체크포인터에 의존합니다. `client backend`의 `fsyncs` 수가 많으면 공유 버퍼나 체크포인터가 잘못 구성되었음을 나타낼 수 있습니다. 체크포인터 구성에 대한 자세한 정보는 [28.5절](wal-configuration.md)에서 찾을 수 있습니다.

-   일반적으로 클라이언트 백엔드는 가능한 한 더티 데이터를 쓰는 일을 체크포인터와 백그라운드 라이터 같은 보조 프로세스에 의존할 수 있어야 합니다. 클라이언트 백엔드의 쓰기 수가 많으면 공유 버퍼나 체크포인터가 잘못 구성되었음을 나타낼 수 있습니다. 체크포인터 구성에 대한 자세한 정보는 [28.5절](wal-configuration.md)에서 찾을 수 있습니다.

!!! note "Note"

    I/O 대기 시간을 추적하는 열은 [track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화된 경우에만 0이 아닙니다. 마지막 통계 초기화 이후 전체 기간 동안 `track_io_timing`이 활성화되어 있지 않았을 수 있으므로, 이 열들을 해당 I/O 작업과 함께 참조할 때는 주의해야 합니다.

## 27.2.15. `pg_stat_lock` {#MONITORING-PG-STAT-LOCK-VIEW}

`pg_stat_lock` 뷰에는 잠금 유형마다 행이 하나씩 있으며, 클러스터 전체 잠금 통계를 보여 줍니다.

<a id="PG-STAT-LOCK-VIEW"></a>**pg_stat_lock. `pg_stat_lock` 뷰**

| 열 타입<br>설명 |
| --- |
| `locktype text`<br>잠글 수 있는 객체의 유형입니다. 자세한 내용은 [`pg_locks`](https://www.postgresql.org/docs/19/view-pg-locks.html)를 참고하세요. |
| `waits bigint`<br>충돌하는 잠금 때문에 이 유형의 잠금이 기다려야 했던 횟수입니다. [deadlock_timeout](runtime-config-locks.md#GUC-DEADLOCK-TIMEOUT)보다 오래 기다린 후 잠금을 성공적으로 획득했을 때만 증가합니다. |
| `wait_time double precision`<br>이 유형의 잠금을 기다리는 데 소비한 총 시간(밀리초)입니다. [deadlock_timeout](runtime-config-locks.md#GUC-DEADLOCK-TIMEOUT)보다 오래 기다린 후 잠금을 성공적으로 획득했을 때만 증가합니다. |
| `fastpath_exceeded bigint`<br>빠른 경로 슬롯 한도를 초과하여 이 유형의 잠금을 빠른 경로로 획득하지 못한 횟수입니다. [max_locks_per_transaction](runtime-config-locks.md#GUC-MAX-LOCKS-PER-TRANSACTION)을 늘리면 이 수를 줄일 수 있습니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.16. `pg_stat_bgwriter` {#MONITORING-PG-STAT-BGWRITER-VIEW}

`pg_stat_bgwriter` 뷰에는 항상 행이 하나 있으며, 클러스터의 백그라운드 라이터에 대한 데이터가 들어 있습니다.

<a id="PG-STAT-BGWRITER-VIEW"></a>**pg_stat_bgwriter. `pg_stat_bgwriter` 뷰**

| 열 타입<br>설명 |
| --- |
| `buffers_clean bigint`<br>백그라운드 라이터가 쓴 버퍼의 수입니다. |
| `maxwritten_clean bigint`<br>너무 많은 버퍼를 써서 백그라운드 라이터가 정리 스캔을 중지한 횟수입니다. |
| `buffers_alloc bigint`<br>할당된 버퍼의 수입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.17. `pg_stat_checkpointer` {#MONITORING-PG-STAT-CHECKPOINTER-VIEW}

`pg_stat_checkpointer` 뷰에는 항상 행이 하나 있으며, 클러스터의 체크포인터 프로세스에 대한 데이터가 들어 있습니다.

<a id="PG-STAT-CHECKPOINTER-VIEW"></a>**pg_stat_checkpointer. `pg_stat_checkpointer` 뷰**

| 열 타입<br>설명 |
| --- |
| `num_timed bigint`<br>시간 초과로 예정된 체크포인트의 수입니다. |
| `num_requested bigint`<br>요청된 체크포인트의 수입니다. |
| `num_done bigint`<br>수행된 체크포인트의 수입니다. |
| `restartpoints_timed bigint`<br>시간 초과로 또는 수행 시도가 실패한 후에 예정된 재시작 지점의 수입니다. |
| `restartpoints_req bigint`<br>요청된 재시작 지점의 수입니다. |
| `restartpoints_done bigint`<br>수행된 재시작 지점의 수입니다. |
| `write_time double precision`<br>체크포인트와 재시작 지점 처리 중 파일을 디스크에 쓰는 부분에서 소비한 총 시간(밀리초)입니다. |
| `sync_time double precision`<br>체크포인트와 재시작 지점 처리 중 파일을 디스크에 동기화하는 부분에서 소비한 총 시간(밀리초)입니다. |
| `buffers_written bigint`<br>체크포인트와 재시작 지점 중에 쓴 공유 버퍼의 수입니다. |
| `slru_written bigint`<br>체크포인트와 재시작 지점 중에 쓴 SLRU 버퍼의 수입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

마지막 체크포인트 이후 서버가 유휴 상태였으면 체크포인트를 건너뛸 수 있습니다. `num_timed`와 `num_requested`는 완료된 체크포인트와 건너뛴 체크포인트를 모두 세고, `num_done`은 완료된 것만 추적합니다. 마찬가지로 마지막으로 재생된 체크포인트 레코드가 이미 마지막 재시작 지점이면 재시작 지점을 건너뛸 수 있습니다. `restartpoints_timed`와 `restartpoints_req`는 완료된 재시작 지점과 건너뛴 재시작 지점을 모두 세고, `restartpoints_done`은 완료된 것만 추적합니다.

## 27.2.18. `pg_stat_wal` {#MONITORING-PG-STAT-WAL-VIEW}

`pg_stat_wal` 뷰에는 항상 행이 하나 있으며, 클러스터의 WAL 활동에 대한 데이터가 들어 있습니다.

<a id="PG-STAT-WAL-VIEW"></a>**pg_stat_wal. `pg_stat_wal` 뷰**

| 열 타입<br>설명 |
| --- |
| `wal_records bigint`<br>생성된 WAL 레코드의 총수입니다. |
| `wal_fpi bigint`<br>생성된 WAL 전체 페이지 이미지의 총수입니다. |
| `wal_bytes numeric`<br>생성된 WAL의 총량(바이트)입니다. |
| `wal_fpi_bytes numeric`<br>WAL 전체 페이지 이미지의 총량(바이트)입니다. |
| `wal_buffers_full bigint`<br>WAL 버퍼가 가득 차서 WAL 데이터를 디스크에 쓴 횟수입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.19. `pg_stat_database` {#MONITORING-PG-STAT-DATABASE-VIEW}

`pg_stat_database` 뷰에는 클러스터의 데이터베이스마다 행이 하나씩 있고 공유 객체를 위한 행이 하나 더 있으며, 데이터베이스 전체 통계를 보여 줍니다.

<a id="PG-STAT-DATABASE-VIEW"></a>**pg_stat_database. `pg_stat_database` 뷰**

| 열 타입<br>설명 |
| --- |
| `datid oid`<br>이 데이터베이스의 OID이며, 공유 릴레이션에 속한 객체의 경우 0입니다. |
| `datname name`<br>이 데이터베이스의 이름이며, 공유 객체의 경우 `NULL`입니다. |
| `numbackends integer`<br>현재 이 데이터베이스에 연결된 백엔드의 수이며, 공유 객체의 경우 `NULL`입니다. 이 뷰에서 현재 상태를 반영하는 값을 반환하는 유일한 열입니다. 다른 모든 열은 마지막 초기화 이후 누적된 값을 반환합니다. |
| `xact_commit bigint`<br>이 데이터베이스에서 커밋된 트랜잭션의 수입니다. |
| `xact_rollback bigint`<br>이 데이터베이스에서 롤백된 트랜잭션의 수입니다. |
| `blks_read bigint`<br>이 데이터베이스에서 읽은 디스크 블록의 수입니다. |
| `blks_hit bigint`<br>디스크 블록이 이미 버퍼 캐시에 있어서 읽을 필요가 없었던 횟수입니다(운영 체제의 파일 시스템 캐시가 아니라 PostgreSQL 버퍼 캐시의 적중만 포함합니다). |
| `tup_returned bigint`<br>이 데이터베이스에서 순차 스캔이 가져온 살아 있는 행과 인덱스 스캔이 반환한 인덱스 항목의 수입니다. |
| `tup_fetched bigint`<br>이 데이터베이스에서 인덱스 스캔이 가져온 살아 있는 행의 수입니다. |
| `tup_inserted bigint`<br>이 데이터베이스에서 쿼리가 삽입한 행의 수입니다. |
| `tup_updated bigint`<br>이 데이터베이스에서 쿼리가 업데이트한 행의 수입니다. |
| `tup_deleted bigint`<br>이 데이터베이스에서 쿼리가 삭제한 행의 수입니다. |
| `conflicts bigint`<br>이 데이터베이스에서 복구와의 충돌로 취소된 쿼리의 수입니다. (충돌은 대기 서버에서만 발생합니다. 자세한 내용은 [`pg_stat_database_conflicts`](#MONITORING-PG-STAT-DATABASE-CONFLICTS-VIEW)를 참고하세요.) |
| `temp_files bigint`<br>이 데이터베이스에서 쿼리가 만든 임시 파일의 수입니다. 임시 파일을 만든 이유(예: 정렬이나 해시)와 [log_temp_files](runtime-config-logging.md#GUC-LOG-TEMP-FILES) 설정에 관계없이 모든 임시 파일을 셉니다. |
| `temp_bytes bigint`<br>이 데이터베이스에서 쿼리가 임시 파일에 쓴 데이터의 총량입니다. 임시 파일을 만든 이유와 [log_temp_files](runtime-config-logging.md#GUC-LOG-TEMP-FILES) 설정에 관계없이 모든 임시 파일을 셉니다. |
| `deadlocks bigint`<br>이 데이터베이스에서 감지된 교착 상태의 수입니다. |
| `checksum_failures bigint`<br>이 데이터베이스(또는 공유 객체)에서 감지된 데이터 페이지 체크섬 실패의 수이며, 데이터 체크섬이 비활성화되어 있으면 NULL입니다. |
| `checksum_last_failure timestamp with time zone`<br>이 데이터베이스(또는 공유 객체)에서 마지막 데이터 페이지 체크섬 실패가 감지된 시각이며, 데이터 체크섬이 비활성화되어 있으면 NULL입니다. |
| `blk_read_time double precision`<br>이 데이터베이스의 백엔드가 데이터 파일 블록을 읽는 데 소비한 시간(밀리초)입니다([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화된 경우이며, 그렇지 않으면 0). |
| `blk_write_time double precision`<br>이 데이터베이스의 백엔드가 데이터 파일 블록을 쓰는 데 소비한 시간(밀리초)입니다([track_io_timing](runtime-config-statistics.md#GUC-TRACK-IO-TIMING)이 활성화된 경우이며, 그렇지 않으면 0). |
| `session_time double precision`<br>이 데이터베이스에서 데이터베이스 세션이 소비한 시간(밀리초)입니다(통계는 세션의 상태가 변경될 때만 업데이트되므로, 세션이 오랫동안 유휴 상태였다면 이 유휴 시간은 포함되지 않는다는 점에 유의하세요). |
| `active_time double precision`<br>이 데이터베이스에서 SQL 문을 실행하는 데 소비한 시간(밀리초)입니다(이는 [`pg_stat_activity`](#MONITORING-PG-STAT-ACTIVITY-VIEW)의 `active` 및 `fastpath function call` 상태에 해당합니다). |
| `idle_in_transaction_time double precision`<br>이 데이터베이스에서 트랜잭션 안에 있는 동안 유휴 상태로 소비한 시간(밀리초)입니다(이는 [`pg_stat_activity`](#MONITORING-PG-STAT-ACTIVITY-VIEW)의 `idle in transaction` 및 `idle in transaction (aborted)` 상태에 해당합니다). |
| `sessions bigint`<br>이 데이터베이스에 설정된 세션의 총수입니다. |
| `sessions_abandoned bigint`<br>클라이언트와의 연결이 끊어져서 종료된, 이 데이터베이스에 대한 데이터베이스 세션의 수입니다. |
| `sessions_fatal bigint`<br>치명적 오류로 종료된, 이 데이터베이스에 대한 데이터베이스 세션의 수입니다. |
| `sessions_killed bigint`<br>운영자의 개입으로 종료된, 이 데이터베이스에 대한 데이터베이스 세션의 수입니다. |
| `parallel_workers_to_launch bigint`<br>이 데이터베이스의 쿼리가 시작하려고 계획한 병렬 워커의 수입니다. |
| `parallel_workers_launched bigint`<br>이 데이터베이스의 쿼리가 시작한 병렬 워커의 수입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.20. `pg_stat_database_conflicts` {#MONITORING-PG-STAT-DATABASE-CONFLICTS-VIEW}

`pg_stat_database_conflicts` 뷰에는 데이터베이스마다 행이 하나씩 있으며, 대기 서버에서 복구와의 충돌로 발생하는 쿼리 취소에 대한 데이터베이스 전체 통계를 보여 줍니다. 충돌은 주 서버에서 발생하지 않으므로 이 뷰에는 대기 서버에서만 정보가 들어 있습니다.

<a id="PG-STAT-DATABASE-CONFLICTS-VIEW"></a>**pg_stat_database_conflicts. `pg_stat_database_conflicts` 뷰**

| 열 타입<br>설명 |
| --- |
| `datid oid`<br>데이터베이스의 OID입니다. |
| `datname name`<br>이 데이터베이스의 이름입니다. |
| `confl_tablespace bigint`<br>이 데이터베이스에서 삭제된 테이블스페이스 때문에 취소된 쿼리의 수입니다. |
| `confl_lock bigint`<br>이 데이터베이스에서 잠금 시간 초과 때문에 취소된 쿼리의 수입니다. |
| `confl_snapshot bigint`<br>이 데이터베이스에서 오래된 스냅숏 때문에 취소된 쿼리의 수입니다. |
| `confl_bufferpin bigint`<br>이 데이터베이스에서 핀이 걸린 버퍼 때문에 취소된 쿼리의 수입니다. |
| `confl_deadlock bigint`<br>이 데이터베이스에서 교착 상태 때문에 취소된 쿼리의 수입니다. |
| `confl_active_logicalslot bigint`<br>이 데이터베이스에서 오래된 스냅숏이나 주 서버의 너무 낮은 [wal_level](runtime-config-wal.md#GUC-WAL-LEVEL) 때문에 취소된 논리적 슬롯 사용의 수입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.21. `pg_stat_all_tables` {#MONITORING-PG-STAT-ALL-TABLES-VIEW}

`pg_stat_all_tables` 뷰에는 현재 데이터베이스의 테이블(TOAST 테이블 포함)마다 행이 하나씩 있으며, 해당 테이블에 대한 접근 통계를 보여 줍니다. `pg_stat_user_tables`와 `pg_stat_sys_tables` 뷰에는 같은 정보가 들어 있지만, 각각 사용자 테이블과 시스템 테이블만 표시하도록 필터링됩니다.

<a id="PG-STAT-ALL-TABLES-VIEW"></a>**pg_stat_all_tables. `pg_stat_all_tables` 뷰**

| 열 타입<br>설명 |
| --- |
| `relid oid`<br>테이블의 OID입니다. |
| `schemaname name`<br>이 테이블이 있는 스키마의 이름입니다. |
| `relname name`<br>이 테이블의 이름입니다. |
| `seq_scan bigint`<br>이 테이블에서 시작된 순차 스캔의 수입니다. |
| `last_seq_scan timestamp with time zone`<br>가장 최근 트랜잭션 종료 시각을 기준으로 한, 이 테이블의 마지막 순차 스캔 시각입니다. |
| `seq_tup_read bigint`<br>순차 스캔이 가져온 살아 있는 행의 수입니다. |
| `idx_scan bigint`<br>이 테이블에서 시작된 인덱스 스캔의 수입니다. |
| `last_idx_scan timestamp with time zone`<br>가장 최근 트랜잭션 종료 시각을 기준으로 한, 이 테이블의 마지막 인덱스 스캔 시각입니다. |
| `idx_tup_fetch bigint`<br>인덱스 스캔이 가져온 살아 있는 행의 수입니다. |
| `n_tup_ins bigint`<br>삽입된 행의 총수입니다. |
| `n_tup_upd bigint`<br>업데이트된 행의 총수입니다. (`n_tup_hot_upd`와 `n_tup_newpage_upd`에 집계된 행 업데이트와 나머지 비 HOT 업데이트가 포함됩니다.) |
| `n_tup_del bigint`<br>삭제된 행의 총수입니다. |
| `n_tup_hot_upd bigint`<br>[HOT 업데이트된](https://www.postgresql.org/docs/19/storage-hot.html) 행의 수입니다. 인덱스에 후속 버전이 필요하지 않은 업데이트입니다. |
| `n_tup_newpage_upd bigint`<br>후속 버전이 *새* 힙 페이지로 가고, 다른 힙 페이지를 가리키는 [`t_ctid` 필드](https://www.postgresql.org/docs/19/storage-page-layout.html#STORAGE-TUPLE-LAYOUT)가 있는 원래 버전을 남기는 업데이트된 행의 수입니다. 이는 항상 비 HOT 업데이트입니다. |
| `n_live_tup bigint`<br>살아 있는 행의 추정 수입니다. |
| `n_dead_tup bigint`<br>죽은 행의 추정 수입니다. |
| `n_mod_since_analyze bigint`<br>이 테이블을 마지막으로 분석한 이후 수정된 행의 추정 수입니다. |
| `n_ins_since_vacuum bigint`<br>이 테이블을 마지막으로 vacuum한 이후 삽입된 행의 추정 수입니다(`VACUUM FULL` 제외). |
| `last_vacuum timestamp with time zone`<br>이 테이블을 마지막으로 수동 vacuum한 시각입니다(`VACUUM FULL` 제외). |
| `last_autovacuum timestamp with time zone`<br>autovacuum 데몬이 이 테이블을 마지막으로 vacuum한 시각입니다. |
| `last_analyze timestamp with time zone`<br>이 테이블을 마지막으로 수동 분석한 시각입니다. |
| `last_autoanalyze timestamp with time zone`<br>autovacuum 데몬이 이 테이블을 마지막으로 분석한 시각입니다. |
| `vacuum_count bigint`<br>이 테이블을 수동 vacuum한 횟수입니다(`VACUUM FULL` 제외). |
| `autovacuum_count bigint`<br>autovacuum 데몬이 이 테이블을 vacuum한 횟수입니다. |
| `analyze_count bigint`<br>이 테이블을 수동 분석한 횟수입니다. |
| `autoanalyze_count bigint`<br>autovacuum 데몬이 이 테이블을 분석한 횟수입니다. |
| `total_vacuum_time double precision`<br>이 테이블을 수동 vacuum한 총 시간(밀리초)입니다(`VACUUM FULL` 제외). (비용 기반 지연으로 대기한 시간이 포함됩니다.) |
| `total_autovacuum_time double precision`<br>autovacuum 데몬이 이 테이블을 vacuum한 총 시간(밀리초)입니다. (비용 기반 지연으로 대기한 시간이 포함됩니다.) |
| `total_analyze_time double precision`<br>이 테이블을 수동 분석한 총 시간(밀리초)입니다. (비용 기반 지연으로 대기한 시간이 포함됩니다.) |
| `total_autoanalyze_time double precision`<br>autovacuum 데몬이 이 테이블을 분석한 총 시간(밀리초)입니다. (비용 기반 지연으로 대기한 시간이 포함됩니다.) |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.22. `pg_stat_autovacuum_scores` {#MONITORING-PG-STAT-AUTOVACUUM-SCORES-VIEW}

`pg_stat_autovacuum_scores` 뷰에는 현재 데이터베이스의 테이블(TOAST 테이블 포함)마다 행이 하나씩 있으며, 해당 테이블의 현재 autovacuum 점수를 보여 줍니다. autovacuum은 처리 대상으로 판단된 테이블의 우선순위를 `score`를 기준으로 정하며, 점수가 높을수록 우선순위가 높습니다. 자세한 정보는 [24.1.6.1절](routine-vacuuming.md#AUTOVACUUM-PRIORITY)을 참고하세요.

이 뷰는 autovacuum 워커와 같은 방식으로 결과를 생성하지만 현재의 원본 정보를 사용하므로, autovacuum 워커가 처리할 테이블 목록을 수집할 때 보는 원본 정보와 다를 수 있습니다. 따라서 이 뷰는 autovacuum이 어떤 테이블을 어떤 순서로 처리할지 완전히 신뢰할 수 있게 보여 주는 지표가 아닙니다.

<a id="PG-STAT-AUTOVACUUM-SCORES-VIEW"></a>**pg_stat_autovacuum_scores. `pg_stat_autovacuum_scores` 뷰**

| 열 타입<br>설명 |
| --- |
| `relid oid`<br>테이블의 OID입니다. |
| `schemaname name`<br>테이블이 있는 스키마의 이름입니다. |
| `relname name`<br>테이블의 이름입니다. |
| `score double precision`<br>모든 구성 요소 점수 중 최댓값입니다. autovacuum이 처리할 테이블 목록을 정렬하는 데 사용할 값입니다. |
| `xid_score double precision`<br>트랜잭션 ID 나이 구성 요소 점수입니다. 점수가 [autovacuum_freeze_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-FREEZE-SCORE-WEIGHT)보다 크면 autovacuum이 트랜잭션 ID 순환을 막기 위해 테이블을 vacuum할 것임을 나타냅니다. |
| `mxid_score double precision`<br>멀티트랜잭션 ID 나이 구성 요소 점수입니다. 점수가 [autovacuum_multixact_freeze_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-MULTIXACT-FREEZE-SCORE-WEIGHT)보다 크면 autovacuum이 멀티트랜잭션 ID 순환을 막기 위해 테이블을 vacuum할 것임을 나타냅니다. |
| `vacuum_score double precision`<br>vacuum 구성 요소 점수입니다. 점수가 [autovacuum_vacuum_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-SCORE-WEIGHT)보다 크면 autovacuum이 테이블을 vacuum할 것임을 나타냅니다(autovacuum이 비활성화되어 있지 않은 한). |
| `vacuum_insert_score double precision`<br>vacuum 삽입 구성 요소 점수입니다. 점수가 [autovacuum_vacuum_insert_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-INSERT-SCORE-WEIGHT)보다 크면 autovacuum이 테이블을 vacuum할 것임을 나타냅니다(autovacuum이 비활성화되어 있지 않은 한). |
| `analyze_score double precision`<br>분석 구성 요소 점수입니다. 점수가 [autovacuum_analyze_score_weight](runtime-config-vacuum.md#GUC-AUTOVACUUM-ANALYZE-SCORE-WEIGHT)보다 크면 autovacuum이 테이블을 분석할 것임을 나타냅니다(autovacuum이 비활성화되어 있지 않은 한). |
| `do_vacuum bool`<br>autovacuum이 테이블을 vacuum할지 여부입니다. 구성 요소 점수가 autovacuum이 테이블을 vacuum할 것임을 나타내더라도, autovacuum이 비활성화되어 있으면 `false`일 수 있다는 점에 유의하세요. |
| `do_analyze bool`<br>autovacuum이 테이블을 분석할지 여부입니다. 구성 요소 점수가 autovacuum이 테이블을 분석할 것임을 나타내더라도, autovacuum이 비활성화되어 있으면 `false`일 수 있다는 점에 유의하세요. |
| `for_wraparound bool`<br>autovacuum이 순환을 막기 위해 테이블을 vacuum할지 여부입니다. |

## 27.2.23. `pg_stat_all_indexes` {#MONITORING-PG-STAT-ALL-INDEXES-VIEW}

`pg_stat_all_indexes` 뷰에는 현재 데이터베이스의 인덱스마다 행이 하나씩 있으며, 해당 인덱스에 대한 접근 통계를 보여 줍니다. `pg_stat_user_indexes`와 `pg_stat_sys_indexes` 뷰에는 같은 정보가 들어 있지만, 각각 사용자 인덱스와 시스템 인덱스만 표시하도록 필터링됩니다.

<a id="PG-STAT-ALL-INDEXES-VIEW"></a>**pg_stat_all_indexes. `pg_stat_all_indexes` 뷰**

| 열 타입<br>설명 |
| --- |
| `relid oid`<br>이 인덱스가 속한 테이블의 OID입니다. |
| `indexrelid oid`<br>이 인덱스의 OID입니다. |
| `schemaname name`<br>이 인덱스가 있는 스키마의 이름입니다. |
| `relname name`<br>이 인덱스가 속한 테이블의 이름입니다. |
| `indexrelname name`<br>이 인덱스의 이름입니다. |
| `idx_scan bigint`<br>이 인덱스에서 시작된 인덱스 스캔의 수입니다. |
| `last_idx_scan timestamp with time zone`<br>가장 최근 트랜잭션 종료 시각을 기준으로 한, 이 인덱스의 마지막 스캔 시각입니다. |
| `idx_tup_read bigint`<br>이 인덱스의 스캔이 반환한 인덱스 항목의 수입니다. |
| `idx_tup_fetch bigint`<br>이 인덱스를 사용한 단순 인덱스 스캔이 가져온 살아 있는 테이블 행의 수입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

인덱스는 단순 인덱스 스캔, "비트맵" 인덱스 스캔, 최적화기가 사용할 수 있습니다. 비트맵 스캔에서는 여러 인덱스의 출력을 AND나 OR 규칙으로 결합할 수 있으므로, 비트맵 스캔을 사용하면 개별 힙 행 가져오기를 특정 인덱스와 연관시키기 어렵습니다. 따라서 비트맵 스캔은 사용하는 인덱스의 `pg_stat_all_indexes.idx_tup_read` 횟수를 늘리고 테이블의 `pg_stat_all_tables.idx_tup_fetch` 횟수를 늘리지만, `pg_stat_all_indexes.idx_tup_fetch`에는 영향을 주지 않습니다. 최적화기 통계가 오래되었을 수 있으므로, 최적화기는 제공된 상수의 값이 최적화기 통계에 기록된 범위를 벗어나는지 확인하기 위해서도 인덱스에 접근합니다.

!!! note "Note"

    비트맵 스캔을 전혀 사용하지 않더라도 `idx_tup_read`와 `idx_tup_fetch` 횟수는 다를 수 있습니다. `idx_tup_read`는 인덱스에서 가져온 인덱스 항목을 세고, `idx_tup_fetch`는 테이블에서 가져온 살아 있는 행을 세기 때문입니다. 인덱스를 사용하여 죽은 행이나 아직 커밋되지 않은 행을 가져오거나, 인덱스 전용 스캔으로 힙 가져오기를 피하면 후자가 더 작습니다.

!!! note "Note"

    인덱스 스캔은 때때로 실행당 여러 번의 인덱스 검색을 수행할 수 있습니다. 각 인덱스 검색은 `pg_stat_all_indexes.idx_scan`을 늘리므로, 인덱스 스캔 횟수가 인덱스 스캔 실행기 노드의 총 실행 횟수를 크게 초과할 수 있습니다.

    이는 특정 SQL 구문을 사용하여 여러 스칼라 값의 목록이나 배열 중 어느 값과든 일치하는 행을 검색하는 쿼리에서 일어날 수 있습니다([9.26절](functions-comparisons.md) 참고). `column_name = value1 OR column_name = value2 ...` 구문이 있는 쿼리에서도 일어날 수 있지만, 최적화기가 그 구문을 동등한 다중 값 배열 표현으로 변환하는 경우에만 그렇습니다. 마찬가지로 B-tree 인덱스 스캔이 스킵 스캔 최적화를 사용하면, 일치하는 튜플이 있을 수 있는 다음 인덱스 리프 페이지로 스캔의 위치를 옮길 때마다 인덱스 검색이 수행됩니다([11.3절](indexes-multicolumn.md) 참고).

!!! tip "Tip"

    `EXPLAIN ANALYZE`는 각 인덱스 스캔 노드가 수행한 인덱스 검색의 총수를 출력합니다. 작동 방식을 보여 주는 예는 [14.1.2절](using-explain.md#USING-EXPLAIN-ANALYZE)을 참고하세요.

## 27.2.24. `pg_statio_all_tables` {#MONITORING-PG-STATIO-ALL-TABLES-VIEW}

`pg_statio_all_tables` 뷰에는 현재 데이터베이스의 테이블(TOAST 테이블 포함)마다 행이 하나씩 있으며, 해당 테이블의 I/O 통계를 보여 줍니다. `pg_statio_user_tables`와 `pg_statio_sys_tables` 뷰에는 같은 정보가 들어 있지만, 각각 사용자 테이블과 시스템 테이블만 표시하도록 필터링됩니다.

<a id="PG-STATIO-ALL-TABLES-VIEW"></a>**pg_statio_all_tables. `pg_statio_all_tables` 뷰**

| 열 타입<br>설명 |
| --- |
| `relid oid`<br>테이블의 OID입니다. |
| `schemaname name`<br>이 테이블이 있는 스키마의 이름입니다. |
| `relname name`<br>이 테이블의 이름입니다. |
| `heap_blks_read bigint`<br>이 테이블에서 읽은 디스크 블록의 수입니다. |
| `heap_blks_hit bigint`<br>이 테이블의 버퍼 적중 횟수입니다. |
| `idx_blks_read bigint`<br>이 테이블의 모든 인덱스에서 읽은 디스크 블록의 수입니다. |
| `idx_blks_hit bigint`<br>이 테이블의 모든 인덱스의 버퍼 적중 횟수입니다. |
| `toast_blks_read bigint`<br>이 테이블의 TOAST 테이블(있는 경우)에서 읽은 디스크 블록의 수입니다. |
| `toast_blks_hit bigint`<br>이 테이블의 TOAST 테이블(있는 경우)의 버퍼 적중 횟수입니다. |
| `tidx_blks_read bigint`<br>이 테이블의 TOAST 테이블 인덱스(있는 경우)에서 읽은 디스크 블록의 수입니다. |
| `tidx_blks_hit bigint`<br>이 테이블의 TOAST 테이블 인덱스(있는 경우)의 버퍼 적중 횟수입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.25. `pg_statio_all_indexes` {#MONITORING-PG-STATIO-ALL-INDEXES-VIEW}

`pg_statio_all_indexes` 뷰에는 현재 데이터베이스의 인덱스마다 행이 하나씩 있으며, 해당 인덱스의 I/O 통계를 보여 줍니다. `pg_statio_user_indexes`와 `pg_statio_sys_indexes` 뷰에는 같은 정보가 들어 있지만, 각각 사용자 인덱스와 시스템 인덱스만 표시하도록 필터링됩니다.

<a id="PG-STATIO-ALL-INDEXES-VIEW"></a>**pg_statio_all_indexes. `pg_statio_all_indexes` 뷰**

| 열 타입<br>설명 |
| --- |
| `relid oid`<br>이 인덱스가 속한 테이블의 OID입니다. |
| `indexrelid oid`<br>이 인덱스의 OID입니다. |
| `schemaname name`<br>이 인덱스가 있는 스키마의 이름입니다. |
| `relname name`<br>이 인덱스가 속한 테이블의 이름입니다. |
| `indexrelname name`<br>이 인덱스의 이름입니다. |
| `idx_blks_read bigint`<br>이 인덱스에서 읽은 디스크 블록의 수입니다. |
| `idx_blks_hit bigint`<br>이 인덱스의 버퍼 적중 횟수입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.26. `pg_statio_all_sequences` {#MONITORING-PG-STATIO-ALL-SEQUENCES-VIEW}

`pg_statio_all_sequences` 뷰에는 현재 데이터베이스의 시퀀스마다 행이 하나씩 있으며, 해당 시퀀스의 I/O 통계를 보여 줍니다.

<a id="PG-STATIO-ALL-SEQUENCES-VIEW"></a>**pg_statio_all_sequences. `pg_statio_all_sequences` 뷰**

| 열 타입<br>설명 |
| --- |
| `relid oid`<br>시퀀스의 OID입니다. |
| `schemaname name`<br>이 시퀀스가 있는 스키마의 이름입니다. |
| `relname name`<br>이 시퀀스의 이름입니다. |
| `blks_read bigint`<br>이 시퀀스에서 읽은 디스크 블록의 수입니다. |
| `blks_hit bigint`<br>이 시퀀스의 버퍼 적중 횟수입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.27. `pg_stat_user_functions` {#MONITORING-PG-STAT-USER-FUNCTIONS-VIEW}

`pg_stat_user_functions` 뷰에는 추적되는 함수마다 행이 하나씩 있으며, 해당 함수의 실행 통계를 보여 줍니다. [track_functions](runtime-config-statistics.md#GUC-TRACK-FUNCTIONS) 매개변수는 정확히 어떤 함수를 추적할지 제어합니다.

<a id="PG-STAT-USER-FUNCTIONS-VIEW"></a>**pg_stat_user_functions. `pg_stat_user_functions` 뷰**

| 열 타입<br>설명 |
| --- |
| `funcid oid`<br>함수의 OID입니다. |
| `schemaname name`<br>이 함수가 있는 스키마의 이름입니다. |
| `funcname name`<br>이 함수의 이름입니다. |
| `calls bigint`<br>이 함수가 호출된 횟수입니다. |
| `total_time double precision`<br>이 함수와 이 함수가 호출한 다른 모든 함수에서 소비한 총 시간(밀리초)입니다. |
| `self_time double precision`<br>이 함수가 호출한 다른 함수를 제외하고, 이 함수 자체에서 소비한 총 시간(밀리초)입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.28. `pg_stat_slru` {#MONITORING-PG-STAT-SLRU-VIEW}

PostgreSQL은 `SLRU`(*simple least-recently-used*) 캐시를 통해 디스크에 있는 특정 정보에 접근합니다. `pg_stat_slru` 뷰에는 추적되는 SLRU 캐시마다 행이 하나씩 있으며, 캐시된 페이지에 대한 접근 통계를 보여 줍니다.

핵심 서버의 일부인 각 `SLRU` 캐시에는 그 크기를 제어하는, 접미사 `_buffers`가 붙은 구성 매개변수가 있습니다.

<a id="PG-STAT-SLRU-VIEW"></a>**pg_stat_slru. `pg_stat_slru` 뷰**

| 열 타입<br>설명 |
| --- |
| `name text`<br>SLRU의 이름입니다. |
| `blks_zeroed bigint`<br>초기화 중에 0으로 채운 블록의 수입니다. |
| `blks_hit bigint`<br>디스크 블록이 이미 SLRU에 있어서 읽을 필요가 없었던 횟수입니다(운영 체제의 파일 시스템 캐시가 아니라 SLRU의 적중만 포함합니다). |
| `blks_read bigint`<br>이 SLRU에 대해 읽은 디스크 블록의 수입니다. |
| `blks_written bigint`<br>이 SLRU에 대해 쓴 디스크 블록의 수입니다. |
| `blks_exists bigint`<br>이 SLRU에 대해 존재 여부를 확인한 블록의 수입니다. |
| `flushes bigint`<br>이 SLRU에 대해 더티 데이터를 플러시한 횟수입니다. |
| `truncates bigint`<br>이 SLRU에 대해 잘라낸 횟수입니다. |
| `stats_reset timestamp with time zone`<br>이 통계가 마지막으로 초기화된 시각입니다. |

## 27.2.29. 통계 함수 {#MONITORING-STATS-FUNCTIONS}

위에 표시된 표준 뷰가 사용하는 것과 같은 기반 통계 접근 함수를 사용하는 쿼리를 작성하여, 통계를 보는 다른 방법을 만들 수 있습니다. 함수 이름 같은 자세한 내용은 표준 뷰의 정의를 참고하세요. (예를 들어 psql에서 `\d+ pg_stat_activity`를 실행할 수 있습니다.) 데이터베이스별 통계의 접근 함수는 어떤 데이터베이스에 대해 보고할지 식별하는 데이터베이스 OID를 인수로 받습니다. 테이블별 함수와 인덱스별 함수는 테이블이나 인덱스의 OID를 받습니다. 함수별 통계의 함수는 함수 OID를 받습니다. 이 함수들로는 현재 데이터베이스의 테이블, 인덱스, 함수만 볼 수 있다는 점에 유의하세요.

누적 통계 시스템과 관련된 추가 함수는 [표 27.39](#MONITORING-STATS-FUNCS-TABLE)에 나열되어 있습니다.

<a id="MONITORING-STATS-FUNCS-TABLE"></a>**표 27.39. 추가 통계 함수**

| 함수<br>설명 |
| --- |
| `pg_backend_pid ()` → `integer`<br>현재 세션에 연결된 서버 프로세스의 프로세스 ID를 반환합니다. |
| <a id="PG-STAT-GET-BACKEND-IO"></a><br>`pg_stat_get_backend_io ( integer )` → `setof record`<br>지정한 프로세스 ID를 가진 백엔드의 I/O 통계를 반환합니다. 출력 필드는 `pg_stat_io` 뷰의 필드와 정확히 같습니다.<br>이 함수는 체크포인터, 백그라운드 라이터, 시작 프로세스(startup process), autovacuum 시작 프로세스의 I/O 통계는 반환하지 않습니다. 이 통계는 이미 `pg_stat_io` 뷰에서 볼 수 있고 각각 하나씩만 있기 때문입니다. |
| `pg_stat_get_activity ( integer )` → `setof record`<br>지정한 프로세스 ID를 가진 백엔드에 대한 정보 레코드를 반환하며, `NULL`을 지정하면 시스템의 활성 백엔드마다 레코드를 하나씩 반환합니다. 반환되는 필드는 `pg_stat_activity` 뷰 필드의 일부입니다. |
| <a id="PG-STAT-GET-BACKEND-WAL"></a><br>`pg_stat_get_backend_wal ( integer )` → `record`<br>지정한 프로세스 ID를 가진 백엔드의 WAL 통계를 반환합니다. 출력 필드는 `pg_stat_wal` 뷰의 필드와 정확히 같습니다.<br>이 함수는 체크포인터, 백그라운드 라이터, 시작 프로세스(startup process), autovacuum 시작 프로세스의 WAL 통계는 반환하지 않습니다. |
| `pg_stat_get_snapshot_timestamp ()` → `timestamp with time zone`<br>현재 통계 스냅숏의 타임스탬프를 반환하며, 통계 스냅숏을 만들지 않았으면 NULL을 반환합니다. `stats_fetch_consistency`가 `snapshot`으로 설정되어 있으면 트랜잭션에서 누적 통계에 처음 접근할 때 스냅숏이 만들어집니다. |
| `pg_stat_get_xact_blocks_fetched ( oid )` → `bigint`<br>현재 트랜잭션에서 테이블이나 인덱스에 대한 블록 읽기 요청의 수를 반환합니다. 이 수에서 `pg_stat_get_xact_blocks_hit`를 빼면 커널 `read()` 호출의 수가 됩니다. 실제 물리적 읽기 수는 커널 수준 버퍼링 때문에 보통 더 적습니다. |
| `pg_stat_get_xact_blocks_hit ( oid )` → `bigint`<br>현재 트랜잭션에서 테이블이나 인덱스에 대한 블록 읽기 요청 중 캐시에서 찾은 것(커널 `read()` 호출을 일으키지 않은 것)의 수를 반환합니다. |
| `pg_stat_clear_snapshot ()` → `void`<br>현재 통계 스냅숏이나 캐시된 정보를 버립니다. |
| `pg_stat_reset ()` → `void`<br>현재 데이터베이스의 모든 통계 카운터를 0으로 초기화합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_stat_reset_shared ( [ target text DEFAULT NULL ] )` → `void`<br>인수에 따라 일부 클러스터 전체 통계 카운터를 0으로 초기화합니다. `target`은 다음 중 하나일 수 있습니다.<br>• `archiver`: `pg_stat_archiver` 뷰에 표시되는 모든 카운터를 초기화합니다.<br>• `bgwriter`: `pg_stat_bgwriter` 뷰에 표시되는 모든 카운터를 초기화합니다.<br>• `checkpointer`: `pg_stat_checkpointer` 뷰에 표시되는 모든 카운터를 초기화합니다.<br>• `io`: `pg_stat_io` 뷰에 표시되는 모든 카운터를 초기화합니다.<br>• `lock`: `pg_stat_lock` 뷰에 표시되는 모든 카운터를 초기화합니다.<br>• `recovery_prefetch`: `pg_stat_recovery_prefetch` 뷰에 표시되는 모든 카운터를 초기화합니다.<br>• `slru`: `pg_stat_slru` 뷰에 표시되는 모든 카운터를 초기화합니다.<br>• `wal`: `pg_stat_wal` 뷰에 표시되는 모든 카운터를 초기화합니다.<br>• `NULL`이거나 지정하지 않음: 위에 나열된 뷰의 모든 카운터가 초기화됩니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_stat_reset_single_table_counters ( oid )` → `void`<br>현재 데이터베이스에 있거나 클러스터의 모든 데이터베이스가 공유하는 단일 테이블이나 인덱스의 통계를 0으로 초기화합니다. 현재 데이터베이스의 단일 시퀀스나 구체화된 뷰의 통계도 초기화합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_stat_reset_backend_stats ( integer )` → `void`<br>지정한 프로세스 ID를 가진 단일 백엔드의 통계를 0으로 초기화합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_stat_reset_single_function_counters ( oid )` → `void`<br>현재 데이터베이스에 있는 단일 함수의 통계를 0으로 초기화합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_stat_reset_slru ( [ target text DEFAULT NULL ] )` → `void`<br>단일 SLRU 캐시 또는 클러스터의 모든 SLRU의 통계를 0으로 초기화합니다. `target`이 `NULL`이거나 지정되지 않으면, 모든 SLRU 캐시에 대해 `pg_stat_slru` 뷰에 표시되는 모든 카운터가 초기화됩니다. 인수로 `commit_timestamp`, `multixact_member`, `multixact_offset`, `notify`, `serializable`, `subtransaction`, `transaction` 중 하나를 지정하면 해당 항목의 카운터만 초기화할 수 있습니다. 인수가 `other`이면(또는 인식할 수 없는 이름이면) 확장이 정의한 캐시 같은 다른 모든 SLRU 캐시의 카운터가 초기화됩니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_stat_reset_replication_slot ( text )` → `void`<br>인수로 정의된 복제 슬롯의 통계를 초기화합니다. 인수가 `NULL`이면 모든 복제 슬롯의 통계를 초기화합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |
| `pg_stat_reset_subscription_stats ( oid )` → `void`<br>`pg_stat_subscription_stats` 뷰에 표시되는 단일 구독의 통계를 0으로 초기화합니다. 인수가 `NULL`이면 모든 구독의 통계를 초기화합니다.<br>이 함수는 기본적으로 슈퍼유저로 제한되지만, 다른 사용자에게 함수를 실행할 수 있도록 EXECUTE를 부여할 수 있습니다. |

!!! warning "Warning"

    `pg_stat_reset()`을 사용하면 autovacuum이 언제 vacuum이나 analyze를 트리거할지 결정하는 데 사용하는 카운터도 초기화됩니다. 이 카운터를 초기화하면 autovacuum이 필요한 작업을 수행하지 않아 테이블 비대화나 오래된 테이블 통계 같은 문제가 생길 수 있습니다. 통계를 초기화한 후에는 데이터베이스 전체에 `ANALYZE`를 실행하는 것이 좋습니다.

`pg_stat_activity` 뷰의 기반 함수인 `pg_stat_get_activity`는 각 백엔드 프로세스에 대해 사용할 수 있는 모든 정보가 들어 있는 레코드 집합을 반환합니다. 때로는 이 정보의 일부만 얻는 것이 더 편리할 수 있습니다. 이런 경우 다른 백엔드별 통계 접근 함수 집합을 사용할 수 있으며, [표 27.40](#MONITORING-STATS-BACKEND-FUNCS-TABLE)에 표시되어 있습니다. 이 접근 함수들은 세션의 백엔드 ID 번호를 사용합니다. 이는 동시에 실행 중인 다른 세션의 백엔드 ID와 구별되는 작은 정수(>= 0)이지만, 세션이 종료되는 즉시 그 ID가 재활용될 수 있습니다. 백엔드 ID는 무엇보다도 세션의 임시 스키마(있는 경우)를 식별하는 데 사용됩니다. `pg_stat_get_backend_idset` 함수는 이 함수들을 호출하기 위해 모든 활성 백엔드의 ID 번호를 나열하는 편리한 방법을 제공합니다. 예를 들어 모든 백엔드의 PID와 현재 쿼리를 표시하려면 다음과 같이 합니다.

```sql
SELECT pg_stat_get_backend_pid(backendid) AS pid,
       pg_stat_get_backend_activity(backendid) AS query
FROM pg_stat_get_backend_idset() AS backendid;
```

<a id="MONITORING-STATS-BACKEND-FUNCS-TABLE"></a>**표 27.40. 백엔드별 통계 함수**

| 함수<br>설명 |
| --- |
| `pg_stat_get_backend_activity ( integer )` → `text`<br>이 백엔드의 가장 최근 쿼리의 텍스트를 반환합니다. |
| `pg_stat_get_backend_activity_start ( integer )` → `timestamp with time zone`<br>백엔드의 가장 최근 쿼리가 시작된 시각을 반환합니다. |
| `pg_stat_get_backend_client_addr ( integer )` → `inet`<br>이 백엔드에 연결된 클라이언트의 IP 주소를 반환합니다. |
| `pg_stat_get_backend_client_port ( integer )` → `integer`<br>클라이언트가 통신에 사용하는 TCP 포트 번호를 반환합니다. |
| `pg_stat_get_backend_dbid ( integer )` → `oid`<br>이 백엔드가 연결된 데이터베이스의 OID를 반환합니다. |
| `pg_stat_get_backend_idset ()` → `setof integer`<br>현재 활성 상태인 백엔드 ID 번호의 집합을 반환합니다. |
| `pg_stat_get_backend_pid ( integer )` → `integer`<br>이 백엔드의 프로세스 ID를 반환합니다. |
| `pg_stat_get_backend_start ( integer )` → `timestamp with time zone`<br>이 프로세스가 시작된 시각을 반환합니다. |
| `pg_stat_get_backend_subxact ( integer )` → `record`<br>지정한 ID를 가진 백엔드의 서브트랜잭션에 대한 정보 레코드를 반환합니다. 반환되는 필드는 백엔드의 서브트랜잭션 캐시에 있는 서브트랜잭션의 수인 `subxact_count`와, 백엔드의 서브트랜잭션 캐시가 넘쳤는지 여부를 나타내는 `subxact_overflowed`입니다. |
| `pg_stat_get_backend_userid ( integer )` → `oid`<br>이 백엔드에 로그인한 사용자의 OID를 반환합니다. |
| `pg_stat_get_backend_wait_event ( integer )` → `text`<br>이 백엔드가 현재 기다리고 있으면 대기 이벤트 이름을 반환하고, 그렇지 않으면 NULL을 반환합니다. [표 27.5](#WAIT-EVENT-ACTIVITY-TABLE)부터 [표 27.13](#WAIT-EVENT-TIMEOUT-TABLE)까지 참고하세요. |
| `pg_stat_get_backend_wait_event_type ( integer )` → `text`<br>이 백엔드가 현재 기다리고 있으면 대기 이벤트 유형 이름을 반환하고, 그렇지 않으면 NULL을 반환합니다. 자세한 내용은 [표 27.4](#WAIT-EVENT-TABLE)를 참고하세요. |
| `pg_stat_get_backend_xact_start ( integer )` → `timestamp with time zone`<br>백엔드의 현재 트랜잭션이 시작된 시각을 반환합니다. |
