<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-vacuum.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.10. vacuum 작업 {#RUNTIME-CONFIG-VACUUM}

이 매개변수들은 vacuum 동작을 제어합니다. vacuum의 목적과 역할에 대한 자세한 내용은 [24.1절](routine-vacuuming.md)을 참고하세요.

## 19.10.1. 자동 vacuum {#RUNTIME-CONFIG-AUTOVACUUM}

이 설정들은 *autovacuum* 기능의 동작을 제어합니다. 자세한 내용은 [24.1.6절](routine-vacuuming.md#AUTOVACUUM)을 참고하세요. 이 설정 중 다수는 테이블별로 재정의할 수 있다는 점에 유의하세요. [저장소 매개변수](sql-createtable.md#SQL-CREATETABLE-STORAGE-PARAMETERS)를 참고하세요.

<a id="GUC-AUTOVACUUM"></a>`autovacuum` (`boolean`)
:   서버가 autovacuum 시작 데몬을 실행할지 제어합니다. 기본적으로 켜져 있지만, autovacuum이 작동하려면 [track_counts](runtime-config-statistics.md#GUC-TRACK-COUNTS)도 활성화되어 있어야 합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 autovacuum을 비활성화할 수 있습니다.

    이 매개변수가 비활성화되어 있더라도, 트랜잭션 ID 순환을 막기 위해 필요하면 시스템이 autovacuum 프로세스를 시작한다는 점에 유의하세요. 자세한 내용은 [24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)을 참고하세요.

<a id="GUC-AUTOVACUUM-WORKER-SLOTS"></a>`autovacuum_worker_slots` (`integer`)
:   autovacuum 워커 프로세스를 위해 예약할 백엔드 슬롯의 수를 지정합니다. 기본값은 일반적으로 16슬롯이지만, 커널 설정이 이를 지원하지 않으면(initdb 중에 결정됨) 더 적을 수 있습니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    이 값을 변경할 때는 [autovacuum_max_workers](#GUC-AUTOVACUUM-MAX-WORKERS)도 함께 조정하는 것을 고려하세요.

<a id="GUC-AUTOVACUUM-MAX-WORKERS"></a>`autovacuum_max_workers` (`integer`)
:   한 번에 실행될 수 있는 autovacuum 프로세스(autovacuum 시작 프로세스 제외)의 최대 수를 지정합니다. 기본값은 `3`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    autovacuum 워커는 [autovacuum_worker_slots](#GUC-AUTOVACUUM-WORKER-SLOTS)로 설정한 슬롯 풀에서 가져오므로, 이 값을 그 설정보다 높게 설정해도 효과가 없다는 점에 유의하세요.

<a id="GUC-AUTOVACUUM-NAPTIME"></a>`autovacuum_naptime` (`integer`)
:   주어진 데이터베이스에서 autovacuum 실행 사이의 최소 지연을 지정합니다. 각 라운드에서 데몬은 데이터베이스를 검사하고, 필요에 따라 그 데이터베이스의 테이블에 `VACUUM`과 `ANALYZE` 명령을 실행합니다. 단위 없이 값을 지정하면 초로 간주합니다. 기본값은 1분(`1min`)입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-AUTOVACUUM-VACUUM-THRESHOLD"></a>`autovacuum_vacuum_threshold` (`integer`)
:   한 테이블에서 `VACUUM`을 실행시키는 데 필요한, 업데이트되거나 삭제된 튜플의 최소 수를 지정합니다. 기본값은 튜플 50개입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-AUTOVACUUM-VACUUM-INSERT-THRESHOLD"></a>`autovacuum_vacuum_insert_threshold` (`integer`)
:   한 테이블에서 `VACUUM`을 실행시키는 데 필요한, 삽입된 튜플의 수를 지정합니다. 기본값은 튜플 1000개입니다. -1을 지정하면 autovacuum은 삽입 수를 기준으로 어떤 테이블에서도 `VACUUM` 작업을 실행하지 않습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-AUTOVACUUM-ANALYZE-THRESHOLD"></a>`autovacuum_analyze_threshold` (`integer`)
:   한 테이블에서 `ANALYZE`를 실행시키는 데 필요한, 삽입, 업데이트 또는 삭제된 튜플의 최소 수를 지정합니다. 기본값은 튜플 50개입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-AUTOVACUUM-VACUUM-SCALE-FACTOR"></a>`autovacuum_vacuum_scale_factor` (`floating point`)
:   `VACUUM`을 실행할지 결정할 때 `autovacuum_vacuum_threshold`에 더할 테이블 크기의 비율을 지정합니다. 기본값은 `0.2`(테이블 크기의 20%)입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-AUTOVACUUM-VACUUM-INSERT-SCALE-FACTOR"></a>`autovacuum_vacuum_insert_scale_factor` (`floating point`)
:   `VACUUM`을 실행할지 결정할 때 `autovacuum_vacuum_insert_threshold`에 더할, 테이블에서 동결되지 않은 페이지의 비율을 지정합니다. 기본값은 `0.2`(테이블에서 동결되지 않은 페이지의 20%)입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-AUTOVACUUM-ANALYZE-SCALE-FACTOR"></a>`autovacuum_analyze_scale_factor` (`floating point`)
:   `ANALYZE`를 실행할지 결정할 때 `autovacuum_analyze_threshold`에 더할 테이블 크기의 비율을 지정합니다. 기본값은 `0.1`(테이블 크기의 10%)입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-AUTOVACUUM-VACUUM-MAX-THRESHOLD"></a>`autovacuum_vacuum_max_threshold` (`integer`)
:   한 테이블에서 `VACUUM`을 실행시키는 데 필요한, 업데이트되거나 삭제된 튜플의 최대 수를 지정합니다. 즉 `autovacuum_vacuum_threshold`와 `autovacuum_vacuum_scale_factor`로 계산한 값에 대한 제한입니다. 기본값은 튜플 100,000,000개입니다. -1을 지정하면 autovacuum은 `VACUUM` 작업을 실행시키는, 업데이트되거나 삭제된 튜플의 최대 수를 적용하지 않습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-AUTOVACUUM-FREEZE-MAX-AGE"></a>`autovacuum_freeze_max_age` (`integer`)
:   테이블 안에서 트랜잭션 ID 순환을 막기 위해 `VACUUM` 작업이 강제되기 전까지, 테이블의 `pg_class.relfrozenxid` 필드가 도달할 수 있는 최대 나이(트랜잭션 수)를 지정합니다. autovacuum이 다른 방식으로 비활성화되어 있더라도 시스템은 순환을 막기 위해 autovacuum 프로세스를 시작한다는 점에 유의하세요.

    vacuum은 `pg_xact` 하위 디렉터리에서 오래된 파일을 제거할 수 있게도 하며, 이 때문에 기본값이 비교적 낮은 2억 트랜잭션입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있지만, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 설정을 줄일 수 있습니다. 자세한 내용은 [24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)을 참고하세요.

<a id="GUC-AUTOVACUUM-MULTIXACT-FREEZE-MAX-AGE"></a>`autovacuum_multixact_freeze_max_age` (`integer`)
:   테이블 안에서 멀티트랜잭션 ID 순환을 막기 위해 `VACUUM` 작업이 강제되기 전까지, 테이블의 `pg_class.relminmxid` 필드가 도달할 수 있는 최대 나이(멀티트랜잭션 수)를 지정합니다. autovacuum이 다른 방식으로 비활성화되어 있더라도 시스템은 순환을 막기 위해 autovacuum 프로세스를 시작한다는 점에 유의하세요.

    멀티트랜잭션을 vacuum하면 `pg_multixact/members`와 `pg_multixact/offsets` 하위 디렉터리에서 오래된 파일을 제거할 수도 있으며, 이 때문에 기본값이 비교적 낮은 4억 멀티트랜잭션입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있지만, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 설정을 줄일 수 있습니다. 자세한 내용은 [24.1.5.1절](routine-vacuuming.md#VACUUM-FOR-MULTIXACT-WRAPAROUND)을 참고하세요.

<a id="GUC-AUTOVACUUM-VACUUM-COST-DELAY"></a>`autovacuum_vacuum_cost_delay` (`floating point`)
:   자동 `VACUUM` 작업에 사용할 비용 지연 값을 지정합니다. -1을 지정하면 일반 [vacuum_cost_delay](#GUC-VACUUM-COST-DELAY) 값을 사용합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 2밀리초입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-AUTOVACUUM-VACUUM-COST-LIMIT"></a>`autovacuum_vacuum_cost_limit` (`integer`)
:   자동 `VACUUM` 작업에 사용할 비용 제한 값을 지정합니다. `-1`(기본값)을 지정하면 일반 [vacuum_cost_limit](#GUC-VACUUM-COST-LIMIT) 값을 사용합니다. 실행 중인 autovacuum 워커가 둘 이상이면, 각 워커의 제한의 합이 이 변수의 값을 초과하지 않도록 값이 워커 사이에 비례하여 배분된다는 점에 유의하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-AUTOVACUUM-FREEZE-SCORE-WEIGHT"></a>`autovacuum_freeze_score_weight` (`floating point`)
:   autovacuum이 우선순위를 정하기 위해 사용하는 점수 중 트랜잭션 ID 나이 구성 요소의 배율을 지정합니다. 기본값은 `1.0`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 자세한 내용은 [24.1.6.1절](routine-vacuuming.md#AUTOVACUUM-PRIORITY)을 참고하세요.

<a id="GUC-AUTOVACUUM-MULTIXACT-FREEZE-SCORE-WEIGHT"></a>`autovacuum_multixact_freeze_score_weight` (`floating point`)
:   autovacuum이 우선순위를 정하기 위해 사용하는 점수 중 멀티트랜잭션 ID 나이 구성 요소의 배율을 지정합니다. 기본값은 `1.0`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 자세한 내용은 [24.1.6.1절](routine-vacuuming.md#AUTOVACUUM-PRIORITY)을 참고하세요.

<a id="GUC-AUTOVACUUM-VACUUM-SCORE-WEIGHT"></a>`autovacuum_vacuum_score_weight` (`floating point`)
:   autovacuum이 우선순위를 정하기 위해 사용하는 점수 중 vacuum 임계값 구성 요소의 배율을 지정합니다. 기본값은 `1.0`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 자세한 내용은 [24.1.6.1절](routine-vacuuming.md#AUTOVACUUM-PRIORITY)을 참고하세요.

<a id="GUC-AUTOVACUUM-VACUUM-INSERT-SCORE-WEIGHT"></a>`autovacuum_vacuum_insert_score_weight` (`floating point`)
:   autovacuum이 우선순위를 정하기 위해 사용하는 점수 중 vacuum 삽입 임계값 구성 요소의 배율을 지정합니다. 기본값은 `1.0`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 자세한 내용은 [24.1.6.1절](routine-vacuuming.md#AUTOVACUUM-PRIORITY)을 참고하세요.

<a id="GUC-AUTOVACUUM-ANALYZE-SCORE-WEIGHT"></a>`autovacuum_analyze_score_weight` (`floating point`)
:   autovacuum이 우선순위를 정하기 위해 사용하는 점수 중 analyze 임계값 구성 요소의 배율을 지정합니다. 기본값은 `1.0`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 자세한 내용은 [24.1.6.1절](routine-vacuuming.md#AUTOVACUUM-PRIORITY)을 참고하세요.

<a id="GUC-AUTOVACUUM-MAX-PARALLEL-WORKERS"></a>`autovacuum_max_parallel_workers` (`integer`)
:   단일 autovacuum 워커가 인덱스를 처리하는 데 사용할 수 있는 최대 병렬 워커 수를 설정합니다. 이 제한은 특히 인덱스 vacuum과 인덱스 정리 단계에 적용됩니다(각 autovacuum 단계에 대한 자세한 내용은 [표 27.51](progress-reporting.md#VACUUM-PHASES)을 참고하세요). 실제 병렬 워커 수는 [max_parallel_workers](runtime-config-resource.md#GUC-MAX-PARALLEL-WORKERS)로 추가로 제한됩니다. 이는 [`VACUUM`](sql-vacuum.md) 명령의 `PARALLEL` 옵션에 해당하는 autovacuum 워커별 설정입니다. 이 값을 0으로 설정하면 autovacuum 중에 병렬 vacuum이 비활성화됩니다. 기본값은 0입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, [해당 테이블 저장소 매개변수](sql-createtable.md#RELOPTION-AUTOVACUUM-PARALLEL-WORKERS)를 변경하여 개별 테이블에 대해 설정을 줄일 수 있습니다.

## 19.10.2. 비용 기반 vacuum 지연 {#RUNTIME-CONFIG-RESOURCE-VACUUM-COST}

[VACUUM](sql-vacuum.md)과 [ANALYZE](sql-analyze.md) 명령을 실행하는 동안 시스템은 수행되는 여러 I/O 작업의 추정 비용을 추적하는 내부 카운터를 유지합니다. 누적된 비용이 제한(`vacuum_cost_limit`으로 지정)에 도달하면, 작업을 수행하는 프로세스는 `vacuum_cost_delay`로 지정한 짧은 시간 동안 대기합니다. 그런 다음 카운터를 재설정하고 실행을 계속합니다.

이 기능의 의도는 이런 명령이 동시 데이터베이스 활동에 주는 I/O 영향을 관리자가 줄일 수 있게 하는 것입니다. `VACUUM`과 `ANALYZE` 같은 유지 관리 명령이 빨리 끝나는 것이 중요하지 않은 상황은 많습니다. 하지만 이런 명령이 시스템의 다른 데이터베이스 작업 수행 능력을 크게 방해하지 않는 것은 보통 매우 중요합니다. 비용 기반 vacuum 지연은 관리자가 이를 달성하는 방법을 제공합니다.

이 기능은 수동으로 실행한 `VACUUM` 명령에 대해서는 기본적으로 비활성화되어 있습니다. 활성화하려면 `vacuum_cost_delay` 변수를 0이 아닌 값으로 설정하세요.

<a id="GUC-VACUUM-COST-DELAY"></a>`vacuum_cost_delay` (`floating point`)
:   비용 제한을 초과했을 때 프로세스가 대기하는 시간입니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 `0`이며, 비용 기반 vacuum 지연 기능을 비활성화합니다. 양수 값은 비용 기반 vacuum을 활성화합니다.

    비용 기반 vacuum을 사용할 때 `vacuum_cost_delay`의 적절한 값은 보통 매우 작으며, 아마 1밀리초 미만일 것입니다. `vacuum_cost_delay`는 소수 밀리초 값으로 설정할 수 있지만, 오래된 플랫폼에서는 이런 지연이 정확하게 측정되지 않을 수 있습니다. 그런 플랫폼에서 제한된 `VACUUM`의 리소스 소비를 1ms에서 얻는 것보다 늘리려면 다른 vacuum 비용 매개변수를 변경해야 합니다. 그렇더라도 `vacuum_cost_delay`는 플랫폼이 일관되게 측정하는 한 작게 유지해야 합니다. 큰 지연은 도움이 되지 않습니다.

<a id="GUC-VACUUM-COST-PAGE-HIT"></a>`vacuum_cost_page_hit` (`integer`)
:   공유 버퍼 캐시에서 찾은 버퍼를 vacuum하는 추정 비용입니다. 버퍼 풀을 잠그고, 공유 해시 테이블을 조회하고, 페이지의 내용을 스캔하는 비용을 나타냅니다. 기본값은 `1`입니다.

<a id="GUC-VACUUM-COST-PAGE-MISS"></a>`vacuum_cost_page_miss` (`integer`)
:   디스크에서 읽어야 하는 버퍼를 vacuum하는 추정 비용입니다. 버퍼 풀을 잠그고, 공유 해시 테이블을 조회하고, 디스크에서 원하는 블록을 읽어 들이고, 그 내용을 스캔하는 수고를 나타냅니다. 기본값은 `2`입니다.

<a id="GUC-VACUUM-COST-PAGE-DIRTY"></a>`vacuum_cost_page_dirty` (`integer`)
:   vacuum이 이전에 깨끗했던 블록을 수정할 때 부과되는 추정 비용입니다. 더티 블록을 다시 디스크로 플러시하는 데 필요한 추가 I/O를 나타냅니다. 기본값은 `20`입니다.

<a id="GUC-VACUUM-COST-LIMIT"></a>`vacuum_cost_limit` (`integer`)
:   vacuum 프로세스를 `vacuum_cost_delay` 동안 대기하게 하는 누적 비용입니다. 기본값은 `200`입니다.

!!! note "Note"

    중요한 잠금을 보유하고 있어 가능한 한 빨리 완료해야 하는 작업이 있습니다. 이런 작업 중에는 비용 기반 vacuum 지연이 발생하지 않습니다. 따라서 비용이 지정한 제한보다 훨씬 높게 누적될 수 있습니다. 그런 경우 쓸데없이 오래 지연되는 것을 피하기 위해, 병렬이 아닌 vacuum의 실제 지연은 `vacuum_cost_delay` \* `accumulated_balance` / `vacuum_cost_limit`으로 계산하며 최댓값은 `vacuum_cost_delay` \* 4입니다. [병렬 vacuum](routine-vacuuming.md#PARALLEL-VACUUM)에서는 각 프로세스가 제한의 일부를 나누어 사용하므로, 지연은 `vacuum_cost_delay` \* `accumulated_balance` \* `active_processes` / `vacuum_cost_limit`으로 계산하며 최댓값은 `vacuum_cost_delay` \* 4 \* `active_processes`이고, 한 번에 1초를 넘지 않습니다.

## 19.10.3. 기본 동작 {#RUNTIME-CONFIG-VACUUM-DEFAULT}

<a id="GUC-VACUUM-TRUNCATE"></a>`vacuum_truncate` (`boolean`)
:   vacuum이 테이블 끝의 빈 페이지를 잘라 내려고 시도할지 활성화하거나 비활성화합니다. 기본값은 `true`입니다. `true`이면 `VACUUM`과 autovacuum이 잘라 내기를 수행하며, 잘라 낸 페이지의 디스크 공간은 운영 체제에 반환됩니다. 잘라 내기에는 테이블에 대한 `ACCESS EXCLUSIVE` 잠금이 필요하다는 점에 유의하세요. [`VACUUM`](sql-vacuum.md)의 `TRUNCATE` 매개변수를 지정하면 이 매개변수의 값을 재정의합니다. 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 설정을 재정의할 수도 있습니다.

## 19.10.4. 동결 {#RUNTIME-CONFIG-VACUUM-FREEZING}

트랜잭션 ID가 순환한 후에도 정확성을 유지하기 위해 PostgreSQL은 충분히 오래된 행을 *동결된* 것으로 표시합니다. 이 행들은 모두에게 보이며, 다른 트랜잭션은 가시성을 판단하기 위해 삽입한 XID를 검사할 필요가 없습니다. 행을 동결된 것으로 표시하는 일은 `VACUUM`이 담당합니다. 다음 설정은 `VACUUM`의 동결 동작을 제어하며, 시스템의 XID 소비 속도와 주된 워크로드의 데이터 접근 패턴에 따라 조정해야 합니다. 트랜잭션 ID 순환과 이 매개변수들의 조정에 대한 자세한 내용은 [24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)을 참고하세요.

<a id="GUC-VACUUM-FREEZE-TABLE-AGE"></a>`vacuum_freeze_table_age` (`integer`)
:   `VACUUM`은 테이블의 `pg_class.relfrozenxid` 필드가 이 설정으로 지정한 나이에 도달하면 적극적인 스캔을 수행합니다. 적극적인 스캔은 죽은 튜플이 있을 수 있는 페이지뿐만 아니라 동결되지 않은 XID나 MXID가 있을 수 있는 모든 페이지를 방문한다는 점에서 일반 `VACUUM`과 다릅니다. 기본값은 1억 5천만 트랜잭션입니다. 사용자는 이 값을 0부터 20억까지 어느 값으로든 설정할 수 있지만, 테이블에 대해 순환 방지 autovacuum이 시작되기 전에 주기적인 수동 `VACUUM`이 실행될 기회를 갖도록, `VACUUM`은 아무 알림 없이 유효 값을 [autovacuum_freeze_max_age](#GUC-AUTOVACUUM-FREEZE-MAX-AGE)의 95%로 제한합니다. 자세한 내용은 [24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)을 참고하세요.

<a id="GUC-VACUUM-FREEZE-MIN-AGE"></a>`vacuum_freeze_min_age` (`integer`)
:   더 오래된 XID가 있는 페이지의 동결을 실행할지 결정하는 데 `VACUUM`이 사용할 기준 나이(트랜잭션 수)를 지정합니다. 기본값은 5천만 트랜잭션입니다. 사용자는 이 값을 0부터 10억까지 어느 값으로든 설정할 수 있지만, 강제되는 autovacuum 사이의 시간이 지나치게 짧아지지 않도록, `VACUUM`은 아무 알림 없이 유효 값을 [autovacuum_freeze_max_age](#GUC-AUTOVACUUM-FREEZE-MAX-AGE) 값의 절반으로 제한합니다. 자세한 내용은 [24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)을 참고하세요.

<a id="GUC-VACUUM-FAILSAFE-AGE"></a>`vacuum_failsafe_age` (`integer`)
:   시스템 전체의 트랜잭션 ID 순환 장애를 피하기 위해 `VACUUM`이 비상 조치를 취하기 전까지, 테이블의 `pg_class.relfrozenxid` 필드가 도달할 수 있는 최대 나이(트랜잭션 수)를 지정합니다. 이는 `VACUUM`의 최후의 수단입니다. 안전장치는 일반적으로 트랜잭션 ID 순환을 막기 위한 autovacuum이 이미 한동안 실행되고 있을 때 작동하지만, 어떤 `VACUUM` 중에도 작동할 수 있습니다.

    안전장치가 작동하면 적용 중인 비용 기반 지연은 더 이상 적용되지 않고, 필수적이지 않은 추가 유지 관리 작업(예: 인덱스 vacuum)은 건너뛰며, 사용 중인 *버퍼 접근 전략*이 비활성화되어 `VACUUM`이 *공유 버퍼* 전부를 자유롭게 사용할 수 있습니다.

    기본값은 16억 트랜잭션입니다. 사용자는 이 값을 0부터 21억까지 어느 값으로든 설정할 수 있지만, `VACUUM`은 아무 알림 없이 유효 값을 [autovacuum_freeze_max_age](#GUC-AUTOVACUUM-FREEZE-MAX-AGE)의 105% 이상으로 조정합니다.

<a id="GUC-VACUUM-MULTIXACT-FREEZE-TABLE-AGE"></a>`vacuum_multixact_freeze_table_age` (`integer`)
:   `VACUUM`은 테이블의 `pg_class.relminmxid` 필드가 이 설정으로 지정한 나이에 도달하면 적극적인 스캔을 수행합니다. 적극적인 스캔은 죽은 튜플이 있을 수 있는 페이지뿐만 아니라 동결되지 않은 XID나 MXID가 있을 수 있는 모든 페이지를 방문한다는 점에서 일반 `VACUUM`과 다릅니다. 기본값은 1억 5천만 멀티트랜잭션입니다. 사용자는 이 값을 0부터 20억까지 어느 값으로든 설정할 수 있지만, 테이블에 대해 순환 방지 작업이 시작되기 전에 주기적인 수동 `VACUUM`이 실행될 기회를 갖도록, `VACUUM`은 아무 알림 없이 유효 값을 [autovacuum_multixact_freeze_max_age](#GUC-AUTOVACUUM-MULTIXACT-FREEZE-MAX-AGE)의 95%로 제한합니다. 자세한 내용은 [24.1.5.1절](routine-vacuuming.md#VACUUM-FOR-MULTIXACT-WRAPAROUND)을 참고하세요.

<a id="GUC-VACUUM-MULTIXACT-FREEZE-MIN-AGE"></a>`vacuum_multixact_freeze_min_age` (`integer`)
:   더 오래된 멀티트랜잭션 ID가 있는 페이지의 동결을 실행할지 결정하는 데 `VACUUM`이 사용할 기준 나이(멀티트랜잭션 수)를 지정합니다. 기본값은 5백만 멀티트랜잭션입니다. 사용자는 이 값을 0부터 10억까지 어느 값으로든 설정할 수 있지만, 강제되는 autovacuum 사이의 시간이 지나치게 짧아지지 않도록, `VACUUM`은 아무 알림 없이 유효 값을 [autovacuum_multixact_freeze_max_age](#GUC-AUTOVACUUM-MULTIXACT-FREEZE-MAX-AGE) 값의 절반으로 제한합니다. 자세한 내용은 [24.1.5.1절](routine-vacuuming.md#VACUUM-FOR-MULTIXACT-WRAPAROUND)을 참고하세요.

<a id="GUC-VACUUM-MULTIXACT-FAILSAFE-AGE"></a>`vacuum_multixact_failsafe_age` (`integer`)
:   시스템 전체의 멀티트랜잭션 ID 순환 장애를 피하기 위해 `VACUUM`이 비상 조치를 취하기 전까지, 테이블의 `pg_class.relminmxid` 필드가 도달할 수 있는 최대 나이(멀티트랜잭션 수)를 지정합니다. 이는 `VACUUM`의 최후의 수단입니다. 안전장치는 일반적으로 트랜잭션 ID 순환을 막기 위한 autovacuum이 이미 한동안 실행되고 있을 때 작동하지만, 어떤 `VACUUM` 중에도 작동할 수 있습니다.

    안전장치가 작동하면 적용 중인 비용 기반 지연은 더 이상 적용되지 않으며, 필수적이지 않은 추가 유지 관리 작업(예: 인덱스 vacuum)은 건너뜁니다.

    기본값은 16억 멀티트랜잭션입니다. 사용자는 이 값을 0부터 21억까지 어느 값으로든 설정할 수 있지만, `VACUUM`은 아무 알림 없이 유효 값을 [autovacuum_multixact_freeze_max_age](#GUC-AUTOVACUUM-MULTIXACT-FREEZE-MAX-AGE)의 105% 이상으로 조정합니다.

<a id="GUC-VACUUM-MAX-EAGER-FREEZE-FAILURE-RATE"></a>`vacuum_max_eager_freeze_failure_rate` (`floating point`)
:   조기 스캔을 비활성화하기 전에, `VACUUM`이 스캔하고도 가시성 맵에서 전체 동결로 설정하는 데 *실패*할 수 있는 최대 페이지 수(릴레이션의 전체 페이지에 대한 비율)를 지정합니다. 값 `0`은 조기 스캔을 완전히 비활성화합니다. 기본값은 `0.03`(3%)입니다.

    조기 스캔이 활성화되어 있을 때는 동결 실패만 상한에 포함되며, 성공한 동결은 포함되지 않는다는 점에 유의하세요. 성공한 페이지 동결은 내부적으로 릴레이션에서 전체 가시 상태이지만 전체 동결 상태는 아닌 페이지의 20%로 제한됩니다. 성공한 페이지 동결을 제한하면 오버헤드를 여러 일반 vacuum에 걸쳐 분산하는 데 도움이 되고, 다음 적극적인 vacuum 전에 다시 수정되는 페이지를 미리 동결하는 낭비의 잠재적 단점도 제한됩니다.

    [해당 테이블 저장소 매개변수](sql-createtable.md#RELOPTION-VACUUM-MAX-EAGER-FREEZE-FAILURE-RATE)를 변경하여 개별 테이블에 대해 설정을 재정의할 수 있습니다. vacuum의 동결 동작을 조정하는 방법에 대한 자세한 내용은 [24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)을 참고하세요.
