<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-statistics.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.9. 런타임 통계 {#RUNTIME-CONFIG-STATISTICS}

## 19.9.1. 누적 쿼리 및 인덱스 통계 {#RUNTIME-CONFIG-CUMULATIVE-STATISTICS}

이 매개변수들은 서버 전체의 누적 통계 시스템을 제어합니다. 활성화하면 수집된 데이터를 `pg_stat`와 `pg_statio` 계열의 시스템 뷰로 접근할 수 있습니다. 자세한 내용은 [27장](monitoring.md)을 참고하세요.

<a id="GUC-TRACK-ACTIVITIES"></a>`track_activities` (`boolean`)
:   각 세션에서 현재 실행 중인 명령에 대한 정보를 그 식별자 및 실행을 시작한 시각과 함께 수집하도록 활성화합니다. 이 매개변수는 기본적으로 켜져 있습니다. 활성화되어 있더라도 이 정보는 슈퍼유저, `pg_read_all_stats` 역할의 권한을 가진 역할, 보고되는 세션을 소유한 사용자(자신이 권한을 가진 역할에 속하는 세션 포함)에게만 보이므로 보안 위험이 되지 않는다는 점에 유의하세요. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-TRACK-ACTIVITY-QUERY-SIZE"></a>`track_activity_query_size` (`integer`)
:   `pg_stat_activity.query` 필드를 위해, 각 활성 세션에서 현재 실행 중인 명령의 텍스트를 저장하도록 예약하는 메모리 양을 지정합니다. 단위 없이 값을 지정하면 바이트로 간주합니다. 기본값은 1024바이트입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-TRACK-COUNTS"></a>`track_counts` (`boolean`)
:   데이터베이스 활동에 대한 통계 수집을 활성화합니다. autovacuum 데몬에 수집된 정보가 필요하므로 이 매개변수는 기본적으로 켜져 있습니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-TRACK-COST-DELAY-TIMING"></a>`track_cost_delay_timing` (`boolean`)
:   비용 기반 vacuum 지연([19.10.2절](runtime-config-vacuum.md#RUNTIME-CONFIG-RESOURCE-VACUUM-COST) 참고)의 시간 측정을 활성화합니다. 이 매개변수를 켜면 운영 체제에 현재 시각을 반복해서 질의하여 일부 플랫폼에서 상당한 오버헤드가 발생할 수 있으므로 기본적으로 꺼져 있습니다. [pg_test_timing](pgtesttiming.md) 도구를 사용하여 시스템에서 시간 측정의 오버헤드를 측정할 수 있습니다. 비용 기반 vacuum 지연의 시간 정보는 [`pg_stat_progress_vacuum`](progress-reporting.md#VACUUM-PROGRESS-REPORTING), [`pg_stat_progress_analyze`](progress-reporting.md#ANALYZE-PROGRESS-REPORTING), `VERBOSE` 옵션을 사용할 때의 [VACUUM](sql-vacuum.md)과 [ANALYZE](sql-analyze.md)의 출력, 그리고 [log_autovacuum_min_duration](runtime-config-logging.md#GUC-LOG-AUTOVACUUM-MIN-DURATION)이 설정된 경우 자동 vacuum과 자동 analyze에 대해 autovacuum이 남기는 로그에 표시됩니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-TRACK-IO-TIMING"></a>`track_io_timing` (`boolean`)
:   데이터베이스 I/O 대기의 시간 측정을 활성화합니다. 이 매개변수를 켜면 운영 체제에 현재 시각을 반복해서 질의하여 일부 플랫폼에서 상당한 오버헤드가 발생할 수 있으므로 기본적으로 꺼져 있습니다. [pg_test_timing](pgtesttiming.md) 도구를 사용하여 시스템에서 시간 측정의 오버헤드를 측정할 수 있습니다. I/O 시간 정보는 [`pg_stat_database`](monitoring-stats.md#MONITORING-PG-STAT-DATABASE-VIEW), [`pg_stat_io`](monitoring-stats.md#MONITORING-PG-STAT-IO-VIEW)(`object`가 `wal`이 아닌 경우), [`pg_stat_get_backend_io()`](monitoring-stats.md#PG-STAT-GET-BACKEND-IO) 함수의 출력(`object`가 `wal`이 아닌 경우), `BUFFERS` 옵션을 사용할 때의 [EXPLAIN](sql-explain.md)의 출력, `VERBOSE` 옵션을 사용할 때의 [VACUUM](sql-vacuum.md)의 출력, [log_autovacuum_min_duration](runtime-config-logging.md#GUC-LOG-AUTOVACUUM-MIN-DURATION)이 설정된 경우 자동 vacuum과 자동 analyze에 대해 autovacuum이 남기는 로그, 그리고 [pg_stat_statements](pgstatstatements.md)에 표시됩니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-TRACK-WAL-IO-TIMING"></a>`track_wal_io_timing` (`boolean`)
:   WAL I/O 대기의 시간 측정을 활성화합니다. 이 매개변수를 켜면 운영 체제에 현재 시각을 반복해서 질의하여 일부 플랫폼에서 상당한 오버헤드가 발생할 수 있으므로 기본적으로 꺼져 있습니다. pg_test_timing 도구를 사용하여 시스템에서 시간 측정의 오버헤드를 측정할 수 있습니다. I/O 시간 정보는 `object wal`에 대한 [`pg_stat_io`](monitoring-stats.md#MONITORING-PG-STAT-IO-VIEW)와 `object wal`에 대한 [`pg_stat_get_backend_io()`](monitoring-stats.md#PG-STAT-GET-BACKEND-IO) 함수의 출력에 표시됩니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-TRACK-FUNCTIONS"></a>`track_functions` (`enum`)
:   함수 호출 횟수와 사용 시간의 추적을 활성화합니다. 절차적 언어 함수만 추적하려면 `pl`을, SQL과 C 언어 함수도 추적하려면 `all`을 지정합니다. 기본값은 `none`이며, 함수 통계 추적을 비활성화합니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    !!! note "Note"

        호출하는 쿼리에 "인라인"될 만큼 단순한 SQL 언어 함수는 이 설정과 관계없이 추적되지 않습니다.

<a id="GUC-STATS-FETCH-CONSISTENCY"></a>`stats_fetch_consistency` (`enum`)
:   한 트랜잭션 안에서 누적 통계에 여러 번 접근할 때의 동작을 결정합니다. `none`으로 설정하면 접근할 때마다 공유 메모리에서 카운터를 다시 가져옵니다. `cache`로 설정하면 객체의 통계에 처음 접근할 때, `pg_stat_clear_snapshot()`을 호출하지 않는 한 트랜잭션이 끝날 때까지 해당 통계를 캐시합니다. `snapshot`으로 설정하면 통계에 처음 접근할 때, `pg_stat_clear_snapshot()`을 호출하지 않는 한 트랜잭션이 끝날 때까지 현재 데이터베이스에서 접근할 수 있는 모든 통계를 캐시합니다. 트랜잭션 안에서 이 매개변수를 변경하면 통계 스냅숏이 버려집니다. 기본값은 `cache`입니다.

    !!! note "Note"

        `none`은 모니터링 시스템에 가장 적합합니다. 값에 한 번만 접근한다면 가장 효율적입니다. `cache`는 반복해서 접근해도 같은 값이 나오도록 보장하며, 이는 예를 들어 자체 조인이 포함된 쿼리에서 중요합니다. `snapshot`은 대화형으로 통계를 살펴볼 때 유용할 수 있지만, 특히 데이터베이스 객체가 많으면 오버헤드가 더 큽니다.

## 19.9.2. 통계 모니터링 {#RUNTIME-CONFIG-STATISTICS-MONITOR}

<a id="GUC-COMPUTE-QUERY-ID"></a>`compute_query_id` (`enum`)
:   코어에서 쿼리 식별자를 계산하도록 활성화합니다. 쿼리 식별자는 [`pg_stat_activity`](monitoring-stats.md#MONITORING-PG-STAT-ACTIVITY-VIEW) 뷰나 `EXPLAIN`을 사용하여 표시하거나, [log_line_prefix](runtime-config-logging.md#GUC-LOG-LINE-PREFIX) 매개변수로 구성하면 로그에 내보낼 수 있습니다. [pg_stat_statements](pgstatstatements.md) 확장에도 쿼리 식별자 계산이 필요합니다. 코어의 쿼리 식별자 계산 방법이 적합하지 않다면 외부 모듈을 대신 사용할 수 있다는 점에 유의하세요. 이 경우 코어의 계산은 항상 비활성화해야 합니다. 유효한 값은 `off`(항상 비활성화), `on`(항상 활성화), [pg_stat_statements](pgstatstatements.md) 같은 모듈이 자동으로 활성화할 수 있게 하는 `auto`, 그리고 `auto`와 효과가 같지만 자동화된 회귀 테스트를 쉽게 하기 위해 `EXPLAIN` 출력에 쿼리 식별자를 표시하지 않는 `regress`입니다. 기본값은 `auto`입니다.

    !!! note "Note"

        쿼리 식별자가 하나만 계산되고 표시되도록, 쿼리 식별자를 계산하는 확장은 쿼리 식별자가 이미 계산되어 있으면 오류를 발생시켜야 합니다.

<a id="GUC-LOG-STATEMENT-STATS"></a>`log_statement_stats` (`boolean`)
`log_parser_stats` (`boolean`)
`log_planner_stats` (`boolean`)
`log_executor_stats` (`boolean`)
:   각 쿼리에 대해 해당 모듈의 성능 통계를 서버 로그에 출력합니다. 이는 Unix의 `getrusage()` 운영 체제 기능과 비슷한 거친 프로파일링 도구입니다. `log_statement_stats`는 전체 문장 통계를 보고하고, 나머지는 모듈별 통계를 보고합니다. `log_statement_stats`는 모듈별 옵션과 함께 활성화할 수 없습니다. 이 옵션들은 모두 기본적으로 비활성화되어 있습니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정들을 변경할 수 있습니다.
