<!-- 원문: https://www.postgresql.org/docs/19/release-19.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# E.1. 릴리스 19 {#RELEASE-19}

**릴리스 날짜:** 2026-11-19

## E.1.1. 개요 {#RELEASE-19-HIGHLIGHTS}

PostgreSQL 19에는 다음을 포함하여 많은 새로운 기능과 개선 사항이 들어 있습니다.

-   디스크 공간을 회수하고 테이블 내용을 재구성하여 쿼리 성능을 향상할 수 있는 새로운 [REPACK](sql-repack.md) 명령. `REPACK (CONCURRENTLY)`를 사용하면 테이블에 대한 읽기와 쓰기를 차단하지 않고 재구성할 수 있습니다.

-   쿼리 플래너의 결정을 제어하는 [pg_plan_advice](pgplanadvice.md) 확장과, 쿼리에 따라 플랜 조언을 자동으로 적용하는 [pg_stash_advice](pgstashadvice.md) 확장.

-   I/O 작업자 프로세스 수의 자동 조정, 더 빨라진 외래 키 검사, 플래닝과 실행의 추가 최적화를 비롯한 여러 영역의 성능 향상.

-   이제 [wal_level](runtime-config-wal.md#GUC-WAL-LEVEL)이 `replica`로 설정되어 있을 때 서버를 재시작하지 않고 논리 복제를 활성화할 수 있습니다.

-   [시퀀스 값](logical-replication-sequences.md)의 논리 복제.

-   새로운 [WAIT](sql-wait.md) 명령을 통해 대기 서버에서 "자신이 쓴 내용 읽기(read-your-writes)" 일관성 지원.

-   [테이블 인덱스의 병렬 autovacuum](runtime-config-vacuum.md#GUC-AUTOVACUUM-MAX-PARALLEL-WORKERS)과 새로운 점수 체계를 통한 [autovacuum 우선순위 지정](routine-vacuuming.md#AUTOVACUUM-PRIORITY).

위의 항목과 PostgreSQL 19의 다른 새로운 기능은 아래 절에서 더 자세히 설명합니다.

## E.1.2. 버전 19로 마이그레이션 {#RELEASE-19-MIGRATION}

이전 릴리스에서 데이터를 마이그레이션하려면 [pg_dumpall](app-pg-dumpall.md)을 사용한 덤프/복원이나 [pg_upgrade](pgupgrade.md) 또는 논리 복제를 사용해야 합니다. 새로운 주 릴리스로 마이그레이션하는 일반적인 방법은 [18.6절](upgrading.md)을 참고하세요.

버전 19에는 이전 릴리스와의 호환성에 영향을 줄 수 있는 여러 변경 사항이 있습니다. 다음 비호환성에 유의하세요.

-   비밀번호 만료를 경고하는 서버 변수 [`password_expiration_warning_threshold`](runtime-config-connection.md#GUC-PASSWORD-EXPIRATION-WARNING-THRESHOLD)를 추가했습니다(Gilles Darold, Nathan Bossart) [§](https://postgr.es/c/1d92e0c2c)

    기본 경고 기간은 7일입니다.

-   MD5 비밀번호 인증에 성공한 뒤 경고를 표시합니다(Nathan Bossart) [§](https://postgr.es/c/bc60ee860)

    이 경고는 서버 변수 [`md5_password_warnings`](runtime-config-connection.md#GUC-MD5-PASSWORD-WARNINGS)로 비활성화할 수 있습니다. MD5 비밀번호는 PostgreSQL 18에서 사용 중단으로 표시되었습니다.

-   RADIUS 지원을 제거했습니다(Thomas Munro) [§](https://postgr.es/c/a1643d40b)

    PostgreSQL은 UDP를 통한 RADIUS만 지원했으며, 이는 고칠 수 없을 정도로 안전하지 않습니다.

-   데이터베이스 서버에서 [`standard_conforming_strings`](runtime-config-compatible.md#GUC-STANDARD-CONFORMING-STRINGS)가 항상 `on`이 되도록 강제했습니다(Tom Lane) [§](https://postgr.es/c/457620845)

    PostgreSQL 19 이전 버전의 [pg_dump](app-pgdump.md) 또는 [pg_dumpall](app-pg-dumpall.md)로 `standard_conforming_strings = off`를 사용하여 만든 덤프는 PostgreSQL 19 이상의 서버에 제대로 로드되지 않습니다. 사용자는 PostgreSQL 19 이상 버전의 이 애플리케이션으로 덤프를 만들거나 `standard_conforming_strings = on`을 사용해야 합니다.

    클라이언트 애플리케이션은 오래된 서버와의 호환성을 위해 `standard_conforming_strings = off`인 서버와의 작업을 계속 지원합니다. 서버 변수 `escape_string_warning`은 불필요하여 제거되었습니다.

-   데이터베이스, 역할, 테이블스페이스 이름에 캐리지 리턴과 줄바꿈을 허용하지 않습니다(Mahendra Singh Thalor) [§](https://postgr.es/c/b380a56a3)

    [pg_upgrade](pgupgrade.md)도 이러한 이름을 사용하는 클러스터의 업그레이드를 허용하지 않습니다. 이는 보안 문제를 피하기 위해 변경되었습니다.

-   [`inet`](datatype-net-types.md)와 [`cidr`](datatype-net-types.md) 데이터 타입의 기본 인덱스 연산자 클래스를 [btree_gist](btree-gist.md)에서 [GiST](gist.md)로 변경했습니다(Tom Lane) [§](https://postgr.es/c/b3b0b4571) [§](https://postgr.es/c/b352d3d80)

    [btree_gist](btree-gist.md) `inet`/`cidr` 연산자 클래스는 반환해야 할 행을 제외할 수 있으므로 손상된 것입니다. [pg_upgrade](pgupgrade.md)는 [btree_gist](btree-gist.md) `inet`/`cidr` 인덱스가 있는 클러스터의 업그레이드를 허용하지 않습니다.

-   [`COPY FROM ... WHERE`](sql-copy.md)에서 시스템 열을 사용할 수 없게 했습니다(Tom Lane) [§](https://postgr.es/c/21c69dc73)

    이러한 열의 값은 잘 정의되어 있지 않았습니다.

-   행을 반환하지 않는 [`json_array()`](functions-json.md) 호출이 빈 JSON 배열을 반환하도록 변경했습니다(Richard Guo) [§](https://postgr.es/c/8d829f5a0)

    이전에는 `NULL`을 반환했습니다.

-   트랜잭션이 자신의 `READ ONLY` 및 `DEFERRABLE` 상태를 [postgres_fdw](postgres-fdw.md) 세션에 전달하게 했습니다(Etsuro Fujita) [§](https://postgr.es/c/de28140de)

    이는 `READ ONLY` 트랜잭션이 더 이상 [postgres_fdw](postgres-fdw.md) 세션에서 처리하는 행을 수정할 수 없음을 의미합니다.

-   [`max_locks_per_transaction`](runtime-config-locks.md#GUC-MAX-LOCKS-PER-TRANSACTION)의 기본값을 64에서 128로 변경했습니다(Heikki Linnakangas) [§](https://postgr.es/c/79534f906)

    잠금 크기 할당 방식이 바뀌었으므로, 이전 릴리스와 같은 용량을 얻으려면 이제 사실상 설정을 두 배로 늘려야 합니다.

-   서버 변수 `io_workers`를 제거했습니다(Thomas Munro) [§](https://postgr.es/c/d1c01b79d)

    네 개의 새로운 변수로 대체되었습니다. [E.1.3.1.2절](#RELEASE-19-PERFORMANCE)을 참고하세요.

-   [JIT](jit.md)를 기본적으로 비활성화하도록 변경했습니다(Jelte Fennema-Nio) [§](https://postgr.es/c/7f8c88c2b)

    이전에는 JIT가 기본적으로 활성화되어 있고 최적화기 비용에 따라 작동했지만, 이 비용 산정은 신뢰할 수 없는 것으로 판명되었습니다. 이 변경에 따라 대규모 분석 쿼리를 많이 수행하는 곳에서는 JIT를 수동으로 활성화해야 합니다.

-   [병렬 vacuum](routine-vacuuming.md#PARALLEL-VACUUM)의 리더와 작업자가 비용 기반 vacuum 지연 한도를 공유하도록 변경했습니다(Bharath Rupireddy) [§](https://postgr.es/c/8628df889)

    이전에는 각 작업자 프로세스가 자신이 발생시킨 비용만을 기준으로 대기했으므로, 병렬 vacuum이 [`vacuum_cost_limit`](runtime-config-vacuum.md#GUC-VACUUM-COST-LIMIT)로 설정한 예산의 몇 배를 소비할 수 있었습니다. 이 변경으로 병렬 작업자와 비용 기반 지연을 활성화한 [`VACUUM`](sql-vacuum.md)은 이전 릴리스보다 느리게 실행될 수 있습니다.

-   시스템 뷰 [`pg_stat_subscription_stats`](monitoring-stats.md#PG-STAT-SUBSCRIPTION-STATS)의 열 `sync_error_count`의 이름을 `sync_table_error_count`로 바꿨습니다(Vignesh C) [§](https://postgr.es/c/3edaf29fa)

    이제 시퀀스 오류를 별도로 추적하므로 이 변경이 필요합니다.

-   대기 이벤트 *타입* `BUFFERPIN`의 이름을 `BUFFER`로, 대기 이벤트 `BufferPin`의 이름을 `BufferCleanup`으로 바꿨습니다(Andres Freund) [§](https://postgr.es/c/6c5c393b7)

-   대기 이벤트 `BufferContent`를 제거하고 더 정밀한 대기 이벤트 `BufferShared`, `BufferShareExclusive`, `BufferExclusive`를 추가했습니다(Andres Freund) [§](https://postgr.es/c/fcb9c977a)

-   인덱스 접근 메서드 핸들러가 동적으로 할당된 구조체 대신 정적 [`IndexAmRoutines`](indexam.md) 구조체를 사용하도록 변경했습니다(Matthias van de Meent) [§](https://postgr.es/c/bc6374cd7)

-   최적화기 훅 get_relation_info_hook을 제거하고 더 적절한 위치에 있는 훅 build_simple_rel_hook을 추가했습니다(Robert Haas) [§](https://postgr.es/c/91f33a2ae)

-   [psql](app-psql.md)의 `\crosstabview` 명령이 `\pset null` 설정을 따르도록 변경했습니다(Chao Li) [§](https://postgr.es/c/4df5fe383)

-   텍스트를 파싱할 때 [전문 검색](textsearch.md)과 [pg_trgm](pgtrgm.md)이 문자 분류에 데이터베이스의 로캘 제공자를 사용하도록 변경했습니다(Jeff Davis) [§](https://postgr.es/c/e113f9c102b)

    이전에는 로캘 제공자와 관계없이 libc를 사용하여 문자를 분류했습니다. libc가 아닌 로캘 제공자(예: `ICU`, `builtin`)를 사용하고, 그 로캘 제공자를 통해 구성된 로캘이 데이터베이스에 구성된 `LC_CTYPE` 설정과 다르게 동작하는 데이터베이스에서는(특히 LC_CTYPE이 `C`인 경우) 일부 전문 검색 함수와 pg_trgm 함수의 출력이 바뀔 수 있습니다. [pg_upgrade](pgupgrade.md)로 이러한 데이터베이스를 업그레이드할 때는 업그레이드 후 전문 검색과 pg_trgm을 사용하는 모든 인덱스를 다시 인덱싱하고, 저장된 `tsvector` 값을 다시 계산하는 것이 좋습니다.

-   [fuzzystrmatch](fuzzystrmatch.md) 함수가 비 ASCII 문자를 처리하는 방식을 변경했습니다(Peter Eisentraut, Jeff Davis) [§](https://postgr.es/c/e39ece034) [§](https://postgr.es/c/b96a9fd76f3)

    이제 `dmetaphone()`과 `dmetaphone_alt()`는 항상 libc를 사용하는 대신 데이터베이스의 기본 콜레이션을 사용하여 입력을 대문자로 바꾸며, `soundex()`, `metaphone()`, `difference()`는 ASCII 문자만 글자로 취급합니다. [pg_upgrade](pgupgrade.md)로 업그레이드할 때는 업그레이드 후 이러한 함수를 사용하는 모든 인덱스를 다시 인덱싱하는 것이 좋습니다.

-   `MULE_INTERNAL` 인코딩을 제거했습니다(Thomas Munro) [§](https://postgr.es/c/77645d44e)

    이 인코딩은 복잡하고 거의 사용되지 않았습니다. 이를 사용하는 데이터베이스는 덤프한 다음 다른 인코딩으로 복원해야 합니다.

## E.1.3. 변경 사항 {#RELEASE-19-CHANGES}

아래에서 PostgreSQL 19와 이전 주 릴리스 사이의 변경 사항에 대한 자세한 설명을 볼 수 있습니다.

### E.1.3.1. 서버(server) {#RELEASE-19-SERVER}

#### E.1.3.1.1. 최적화기(optimizer) {#RELEASE-19-OPTIMIZER}

-   NULL이 없을 때 `NOT IN` 절을 더 효율적인 `ANTI JOIN`으로 변환할 수 있게 했습니다(Richard Guo) [§](https://postgr.es/c/383eb21eb)

-   더 많은 `LEFT JOIN`을 `ANTI JOIN`으로 변환할 수 있게 했습니다(Tender Wang, Richard Guo) [§](https://postgr.es/c/cf74558fe)

-   안쪽이 고유한 `ANTI JOIN`에 Memoize를 사용할 수 있게 했습니다(Richard Guo) [§](https://postgr.es/c/0da29e4cb)

-   일부 집계 처리를 조인 전에 수행할 수 있게 했습니다(Richard Guo, Antonin Houska) [§](https://postgr.es/c/8e1185910) [§](https://postgr.es/c/bd94845e8) [§](https://postgr.es/c/3a08a2a8b)

    이렇게 하면 처리해야 할 행 수를 줄일 수 있습니다.

-   조인 키가 `NULL`인 튜플에 대한 해시 조인의 처리를 개선했습니다(Tom Lane) [§](https://postgr.es/c/1811f1af9)

-   세미 조인의 플래닝을 개선했습니다(Richard Guo) [§](https://postgr.es/c/24225ad9a)

-   Append와 MergeAppend가 명시적 증분 정렬을 고려할 수 있게 했습니다(Richard Guo) [§](https://postgr.es/c/55a780e94)

-   상수 폴딩 중에 [`IS [NOT] DISTINCT FROM NULL`](functions-comparison.md#FUNCTIONS-COMPARISON-PRED-TABLE)을 `IS [NOT] NULL`로 변환합니다(Richard Guo) [§](https://postgr.es/c/f41ab5157)

    후자의 형식이 더 쉽게 최적화됩니다.

-   입력이 null일 수 없음이 증명되면 [`IS [NOT] DISTINCT FROM`](functions-comparison.md#FUNCTIONS-COMPARISON-PRED-TABLE)을 같음/같지 않음 연산자로 단순화합니다(Richard Guo) [§](https://postgr.es/c/0a3796125)

-   최적화기에서 `var IS [NOT] NULL`의 상수 폴딩을 더 일찍 수행합니다(Richard Guo) [§](https://postgr.es/c/e2debb643)

    이렇게 하면 이후에 최적화를 할 수 있습니다.

-   불필요한 인수를 평가하지 않도록 [`COALESCE()`](functions-conditional.md#FUNCTIONS-COALESCE-NVL-IFNULL)와 `ROW(...) IS [NOT] NULL`을 단순화합니다(Richard Guo) [§](https://postgr.es/c/10c4fe074) [§](https://postgr.es/c/cb7b7ec7a)

-   입력이 null일 수 없음이 증명되면 `IS [NOT] TRUE/FALSE/UNKNOWN`을 일반 불리언 표현식으로 단순화합니다(Richard Guo) [§](https://postgr.es/c/0aaf0de7f)

-   최적화기 통계 대상이 클 때 조인 선택도 계산 속도를 높였습니다(Ilia Evdokimov, David Geier) [§](https://postgr.es/c/057012b20)

-   불리언 값을 반환하는 함수에 적절한 최적화기 통계를 추가했습니다(Tom Lane) [§](https://postgr.es/c/1eccb9315)

-   가상 생성된 열에 [확장 통계](sql-createstatistics.md)를 사용할 수 있게 했습니다(Yugo Nagata) [§](https://postgr.es/c/f7f4052a4)

-   함수 [`pg_restore_extended_stats()`](functions-admin.md#FUNCTIONS-ADMIN-STATSMOD)로 최적화기 확장 통계를 복원할 수 있게 했습니다(Corey Huinker, Michael Paquier, Chao Li) [§](https://postgr.es/c/0e80f3f88) [§](https://postgr.es/c/302879bd6) [§](https://postgr.es/c/efbebb4e8) [§](https://postgr.es/c/ba97bf9cb)

-   확장 통계를 제거하는 함수 [`pg_clear_extended_stats()`](functions-admin.md#FUNCTIONS-ADMIN-STATSMOD)를 추가했습니다(Corey Huinker, Michael Paquier) [§](https://postgr.es/c/d756fa101)

-   최적화기가 부분 경로의 시작 비용을 고려하도록 조정했습니다(Robert Haas, Tomas Vondra) [§](https://postgr.es/c/8300d3ad4)

-   [`pg_aggregate`](catalog-pg-aggregate.md).[`aggtransspace`](catalog-pg-aggregate.md)에 음수 값을 허용하여 무제한 메모리 사용을 나타낼 수 있게 했습니다(Richard Guo) [§](https://postgr.es/c/185e30426)

    이 정보는 최적화기가 메모리 사용을 계획하는 데 사용합니다.

#### E.1.3.1.2. 일반 성능 {#RELEASE-19-PERFORMANCE}

-   외래 키 제약 조건 검사의 성능을 향상했습니다(Junwang Zhao, Amit Langote, Chao Li) [§](https://postgr.es/c/2da86c1ef) [§](https://postgr.es/c/e484b0eea)

-   대규모 요청에 대한 [비동기 I/O](runtime-config-resource.md#GUC-IO-METHOD) 미리 읽기 스케줄링을 개선했습니다(Andres Freund) [§](https://postgr.es/c/a9ee66881) [§](https://postgr.es/c/8ca147d58) [§](https://postgr.es/c/f63ca3379)

-   [`io_method`](runtime-config-resource.md#GUC-IO-METHOD)의 `worker` 메서드가 필요한 백그라운드 작업자를 자동으로 제어할 수 있게 했습니다(Thomas Munro) [§](https://postgr.es/c/d1c01b79d)

    새로운 서버 변수는 [`io_min_workers`](runtime-config-resource.md#GUC-IO-MIN-WORKERS), [`io_max_workers`](runtime-config-resource.md#GUC-IO-MAX-WORKERS), [`io_worker_idle_timeout`](runtime-config-resource.md#GUC-IO-WORKER-IDLE-TIMEOUT), [`io_worker_launch_interval`](runtime-config-resource.md#GUC-IO-WORKER-LAUNCH-INTERVAL)입니다.

-   쿼리의 테이블 스캔이 [가시성 맵](routine-vacuuming.md#VACUUM-FOR-VISIBILITY-MAP)에서 페이지를 모두 보임(all-visible)으로 표시할 수 있게 했습니다(Melanie Plageman) [§](https://postgr.es/c/b46e1e54d)

    이전에는 [`VACUUM`](sql-vacuum.md)과 [`COPY ... FREEZE`](sql-copy.md)만 이 작업을 할 수 있었습니다.

-   [autovacuum](routine-vacuuming.md#AUTOVACUUM)이 [`parallel autovacuum workers`](sql-createtable.md#RELOPTION-AUTOVACUUM-PARALLEL-WORKERS)를 사용할 수 있게 했습니다(Daniil Davydov) [§](https://postgr.es/c/1ff3180ca) [§](https://postgr.es/c/2a3d2f9f6)

    최대 작업자 수는 서버 변수 [`autovacuum_max_parallel_workers`](runtime-config-vacuum.md#GUC-AUTOVACUUM-MAX-PARALLEL-WORKERS)와 테이블별 저장 매개변수 `autovacuum_parallel_workers`로 제어합니다.

-   [`TID`](datatype-oid.md) 범위 스캔을 병렬화할 수 있게 했습니다(Cary Huang, David Rowley) [§](https://postgr.es/c/0ca3b1697)

-   SIMD CPU 명령을 사용하여 텍스트 및 CSV 입력에 대한 [`COPY FROM`](sql-copy.md) 성능을 향상했습니다(Nazir Bilal Yavuz, Shinya Kato) [§](https://postgr.es/c/e0a3a3fd5)

-   지정된 알림을 수신 대기하는 백엔드만 깨우도록 [`NOTIFY`](sql-notify.md)를 개선했습니다(Joel Jacobson) [§](https://postgr.es/c/282b1cde9)

    이전에는 [`NOTIFY`](sql-notify.md)가 대부분의 백엔드를 깨웠습니다.

-   [`wal_compression`](runtime-config-wal.md#GUC-WAL-COMPRESSION)이 `on`이면 사용할 수 있는 최선의 WAL 압축 방법을 사용하도록 변경했습니다(wenhui qiu) [§](https://postgr.es/c/5838806ce)

    이전에는 항상 `pglz`를 사용했습니다.

-   기본 [TOAST](storage-toast.md) 압축 방법을 `pglz`에서 더 효율적인 `lz4`로 변경했습니다(Euler Taveira) [§](https://postgr.es/c/34dfca293)

    이는 서버 변수 [`default_toast_compression`](runtime-config-client.md#GUC-DEFAULT-TOAST-COMPRESSION)의 기본값을 변경하여 이루어집니다.

-   내부 행 분해(deformation)의 성능을 향상했습니다(David Rowley) [§](https://postgr.es/c/c456e3911)

-   반복되는 UTF-8 대소문자 폴딩 작업의 성능을 향상했습니다(Andreas Karlsson) [§](https://postgr.es/c/c4ff35f10)

-   스트리밍 읽기를 사용하여 해시 인덱스 일괄 삭제와 [`GIN`](gin.md) 인덱스 vacuum의 성능을 향상했습니다(Xuneng Zhou) [§](https://postgr.es/c/bfa3c4f10) [§](https://postgr.es/c/6c228755a)

-   기수 정렬을 사용하여 정렬 성능을 향상했습니다(John Naylor) [§](https://postgr.es/c/ef3c3cf6d)

-   시간 측정의 성능을 향상했습니다(Lukas Fittl, Andres Freund, David Geier) [§](https://postgr.es/c/294520c44) [§](https://postgr.es/c/16fca4825)

    이는 [`EXPLAIN (ANALYZE, TIMING)`](sql-explain.md)과 [pg_test_timing](pgtesttiming.md)에 도움이 되며, 서버 변수 [`timing_clock_source`](runtime-config-resource.md#GUC-TIMING-CLOCK-SOURCE)로 제어합니다.

-   [plpgsql](plpgsql.md) 구문 `SELECT simple-expression INTO var`를 최적화했습니다(Tom Lane) [§](https://postgr.es/c/ce8d5fe0e)

#### E.1.3.1.3. 시스템 뷰 {#RELEASE-19-SYSTEM-VIEWS}

-   잠금 유형별 통계를 보고하는 시스템 뷰 [`pg_stat_lock`](monitoring-stats.md#PG-STAT-LOCK-VIEW)과 함수 [`pg_stat_get_lock()`](monitoring-stats.md#MONITORING-PG-STAT-LOCK-VIEW)을 추가했습니다(Bertrand Drouvot) [§](https://postgr.es/c/4019f725f)

-   복구 상태를 보고하는 시스템 뷰 [`pg_stat_recovery`](monitoring-stats.md#PG-STAT-RECOVERY-VIEW)를 추가했습니다(Xuneng Zhou, Shinya Kato) [§](https://postgr.es/c/01d485b14) [§](https://postgr.es/c/2d4ead6f4)

-   `REPACK`, `CLUSTER`, `VACUUM FULL`의 진행 상황을 보고하는 시스템 뷰 [`pg_stat_progress_repack`](progress-reporting.md#PG-STAT-PROGRESS-REPACK-VIEW)을 추가했습니다(Álvaro Herrera) [§](https://postgr.es/c/ac58465e0)

-   테이블별 [autovacuum](routine-vacuuming.md#AUTOVACUUM) 세부 정보를 보고하는 시스템 뷰 [`pg_stat_autovacuum_scores`](monitoring-stats.md#PG-STAT-AUTOVACUUM-SCORES-VIEW)를 추가했습니다(Sami Imseih) [§](https://postgr.es/c/87f61f0c8)

-   시스템 뷰 [`pg_stat_progress_vacuum`](progress-reporting.md#PG-STAT-PROGRESS-VACUUM-VIEW)에 vacuum 시작에 대한 세부 정보를 추가했습니다(Shinya Kato) [§](https://postgr.es/c/0d7895206)

    새로운 `started_by` 열은 vacuum을 시작한 주체를 보고하고, `mode`는 vacuum의 적극성을 나타냅니다.

-   시스템 뷰 [`pg_stat_progress_analyze`](progress-reporting.md#PG-STAT-PROGRESS-ANALYZE-VIEW)에 analyze 시작에 대한 세부 정보를 추가했습니다(Shinya Kato) [§](https://postgr.es/c/ab40db385)

    새로운 `started_by` 열은 analyze를 시작한 주체를 보고합니다.

-   [동적 공유 메모리](runtime-config-resource.md#GUC-DYNAMIC-SHARED-MEMORY-TYPE) 세부 정보를 보고하는 시스템 뷰 [`pg_dsm_registry_allocations`](view-pg-dsm-registry-allocations.md)를 추가했습니다(Florents Tselai, Nathan Bossart) [§](https://postgr.es/c/167ed8082) [§](https://postgr.es/c/f894acb24)

-   시스템 뷰 [`pg_stat_replication_slots`](monitoring-stats.md#PG-STAT-REPLICATION-SLOTS-VIEW)에 `mem_exceeded_count` 열을 추가했습니다(Bertrand Drouvot) [§](https://postgr.es/c/d3b6183dd)

    이 열은 [`logical_decoding_work_mem`](runtime-config-resource.md#GUC-LOGICAL-DECODING-WORK-MEM)을 초과한 횟수를 보고합니다.

-   [`pg_stat_replication_slots`](monitoring-stats.md#PG-STAT-REPLICATION-SLOTS-VIEW)와 [`pg_replication_slots`](view-pg-replication-slots.md)에 슬롯 동기화 건너뛰기 정보를 추가했습니다(Shlok Kyal) [§](https://postgr.es/c/76b78721c) [§](https://postgr.es/c/e68b6adad) [§](https://postgr.es/c/5db6a344a)

    새로운 열은 `slotsync_skip_count`, `slotsync_last_skip`, `slotsync_skip_reason`입니다.

-   시스템 뷰 [`pg_stat_subscription_stats`](monitoring-stats.md#MONITORING-PG-STAT-SUBSCRIPTION-STATS)에 `update_deleted` 열을 추가했습니다(Zhijie Hou) [§](https://postgr.es/c/fd5a1a0c3)

    이 열은 동시 삭제 때문에 업데이트가 무시된 행의 수를 보고합니다. 이를 위해서는 구독자에서 `retain_dead_tuples`가 활성화되어 있어야 합니다.

-   시퀀스 동기화 오류를 보고하도록 시스템 뷰 [`pg_stat_subscription_stats`](monitoring-stats.md#PG-STAT-SUBSCRIPTION-STATS)에 `sync_seq_error_count` 열을 추가했습니다(Vignesh C) [§](https://postgr.es/c/f6a4c498d) [§](https://postgr.es/c/3edaf29fa)

-   시스템 뷰 [`pg_stat_all_tables`](monitoring-stats.md#PG-STAT-ALL-TABLES-VIEW), [`pg_stat_all_indexes`](monitoring-stats.md#PG-STAT-ALL-INDEXES-VIEW), [`pg_statio_all_sequences`](monitoring-stats.md#PG-STATIO-ALL-SEQUENCES-VIEW)에 `stats_reset` 열을 추가했습니다(Bertrand Drouvot, Sami Imseih, Shihao Zhong) [§](https://postgr.es/c/a5b543258)

    이 열은 `sys` 및 `user` 뷰 변형에도 나타납니다.

-   시스템 뷰 [`pg_stat_user_functions`](monitoring-stats.md#PG-STAT-USER-FUNCTIONS-VIEW)와 [`pg_stat_database_conflicts`](monitoring-stats.md#PG-STAT-DATABASE-CONFLICTS-VIEW)에 `stats_reset` 열을 추가했습니다(Bertrand Drouvot, Shihao Zhong) [§](https://postgr.es/c/b71bae41a) [§](https://postgr.es/c/8fe315f18)

-   확장의 파일 시스템 디렉터리를 보고하도록 시스템 뷰 [`pg_available_extensions`](view-pg-available-extensions.md)와 [`pg_available_extension_versions`](view-pg-available-extension-versions.md)에 `location` 열을 추가했습니다(Matheus Alcantara) [§](https://postgr.es/c/f3c9e341c)

-   백업 유형을 보고하도록 시스템 뷰 [`pg_stat_progress_basebackup`](progress-reporting.md#PG-STAT-PROGRESS-BASEBACKUP-VIEW)에 `backup_type` 열을 추가했습니다(Shinya Kato) [§](https://postgr.es/c/deb674454)

    가능한 값은 `full` 또는 `incremental`입니다.

-   시스템 뷰 열 [`pg_stat_wal_receiver`](monitoring-stats.md#PG-STAT-WAL-RECEIVER-VIEW).[`status`](monitoring-stats.md#PG-STAT-WAL-RECEIVER-VIEW)에 `connecting` 값을 추가했습니다(Xuneng Zhou) [§](https://postgr.es/c/a36164e74)

-   전체 페이지 이미지를 위해 WAL에 기록된 바이트 수의 보고를 추가했습니다(Shinya Kato) [§](https://postgr.es/c/f9a09aa29)

    이는 시스템 뷰 [`pg_stat_wal`](monitoring-stats.md#PG-STAT-WAL-VIEW)과 함수 [`pg_stat_get_backend_wal()`](monitoring-stats.md#PG-STAT-GET-BACKEND-WAL)을 통해 접근할 수 있습니다.

-   시스템 뷰 [`pg_stats`](view-pg-stats.md), [`pg_stats_ext`](view-pg-stats-ext.md), [`pg_stats_ext_exprs`](view-pg-stats-ext-exprs.md)에 열을 추가했습니다(Corey Huinker) [§](https://postgr.es/c/3b88e50d6)

    [`pg_stats`](view-pg-stats.md)에는 테이블 `OID`와 어트리뷰트 번호 열을 추가하고, 나머지 두 뷰에는 테이블 `OID`와 통계 객체 `OID` 열을 추가합니다.

-   시스템 뷰 [`pg_stats_ext_exprs`](view-pg-stats-ext-exprs.md)에 범위 타입 [확장 통계](sql-createstatistics.md)에 대한 정보를 추가했습니다(Corey Huinker, Michael Paquier) [§](https://postgr.es/c/307447e6d)

#### E.1.3.1.4. 모니터링 {#RELEASE-19-MONITORING}

-   프로세스 유형별로 [`log_min_messages`](runtime-config-logging.md#GUC-LOG-MIN-MESSAGES) 로그 수준을 지정할 수 있게 했습니다(Euler Taveira) [§](https://postgr.es/c/38e0190ce)

    새로운 형식은 `type`:`level`입니다. 콜론이 없는 값은 모든 프로세스 유형을 제어하므로 이전 버전과의 호환성이 유지됩니다.

-   [autovacuum](routine-vacuuming.md#AUTOVACUUM) 작업에 의한 오래 실행되는 analyze 작업을 로그로 남기는 서버 변수 [`log_autoanalyze_min_duration`](runtime-config-logging.md#GUC-LOG-AUTOANALYZE-MIN-DURATION)을 추가했습니다(Shinya Kato) [§](https://postgr.es/c/dd3ae3783)

    서버 변수 [`log_autovacuum_min_duration`](runtime-config-logging.md#GUC-LOG-AUTOVACUUM-MIN-DURATION)은 이제 autovacuum에 의한 vacuum 작업의 로깅만 제어합니다.

-   서버 변수 [`log_lock_waits`](runtime-config-logging.md#GUC-LOG-LOCK-WAITS)를 기본적으로 활성화했습니다(Laurenz Albe) [§](https://postgr.es/c/2aac62be8)

-   원시 구문 분석 트리를 로그로 남기는 서버 변수 [`debug_print_raw_parse`](runtime-config-logging.md#GUC-DEBUG-PRINT-RAW-PARSE)를 추가했습니다(Chao Li) [§](https://postgr.es/c/06473f5a3)

    디버그 수준 3 이상으로 서버를 시작할 때도 활성화됩니다.

-   원격 서버에서 오는 메시지가 로컬 서버 메시지와 같은 형식으로 서버 로그에 나타나게 했습니다(Vignesh C) [§](https://postgr.es/c/112faf137)

    여기에는 복제, [postgres_fdw](postgres-fdw.md), [dblink](dblink.md) 서버가 포함됩니다.

-   [`VACUUM`](sql-vacuum.md)과 [`ANALYZE`](sql-analyze.md) 로깅에 WAL [전체 페이지 쓰기](runtime-config-wal.md#GUC-FULL-PAGE-WRITES) 바이트의 보고를 추가했습니다(Shinya Kato) [§](https://postgr.es/c/ad25744f4)

-   파이프, 파일, 프로그램에 대한 [`COPY FROM/TO`](sql-copy.md)에 IO 대기 이벤트를 추가했습니다(Nikolay Samokhvalov) [§](https://postgr.es/c/e05a24c2d)

-   [commit_delay](runtime-config-wal.md#GUC-COMMIT-DELAY)와 WAL 쓰기 및 플러시 [LSN](wal-internals.md)에 대한 대기 이벤트를 추가했습니다(Xuneng Zhou) [§](https://postgr.es/c/7a39f43d8) [§](https://postgr.es/c/3cb5808bd)

-   [`pg_get_sequence_data()`](functions-sequence.md#FUNC-PG-GET-SEQUENCE-DATA)가 시퀀스 페이지 [LSN](wal-internals.md)을 반환하게 했습니다(Vignesh C) [§](https://postgr.es/c/b93172ca5)

-   [multixact](routine-vacuuming.md#VACUUM-FOR-MULTIXACT-WRAPAROUND) 활동을 보고하는 함수 [`pg_get_multixact_stats()`](functions-info.md#FUNCTIONS-INFO-SNAPSHOT)를 추가했습니다(Naga Appani) [§](https://postgr.es/c/97b101776)

-   트랜잭션 ID나 multixact의 [랩어라운드](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND)까지 1억 미만으로 남으면 경고를 표시합니다(Nathan Bossart) [§](https://postgr.es/c/48f11bfa0)

    이전 경고 기준은 4천만이었습니다. 경고는 클라이언트와 서버 로그에 표시됩니다.

#### E.1.3.1.5. 서버 구성 {#RELEASE-19-SERVER-CONFIG}

-   [autovacuum](routine-vacuuming.md#AUTOVACUUM)이 테이블을 처리하는 순서를 제어하는 점수 체계를 추가했습니다(Nathan Bossart) [§](https://postgr.es/c/d7965d65f)

    새로운 서버 변수는 [`autovacuum_freeze_score_weight`](runtime-config-vacuum.md#GUC-AUTOVACUUM-FREEZE-SCORE-WEIGHT), [`autovacuum_multixact_freeze_score_weight`](runtime-config-vacuum.md#GUC-AUTOVACUUM-MULTIXACT-FREEZE-SCORE-WEIGHT), [`autovacuum_vacuum_score_weight`](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-SCORE-WEIGHT), [`autovacuum_vacuum_insert_score_weight`](runtime-config-vacuum.md#GUC-AUTOVACUUM-VACUUM-INSERT-SCORE-WEIGHT), [`autovacuum_analyze_score_weight`](runtime-config-vacuum.md#GUC-AUTOVACUUM-ANALYZE-SCORE-WEIGHT)입니다.

-   [SNI](ssl-tcp.md#SSL-SNI)(Server Name Indication)에 대한 서버 측 지원을 추가했습니다(Daniel Gustafsson, Jacob Champion) [§](https://postgr.es/c/4f433025f)

    새로운 구성 파일 [`PGDATA/pg_hosts.conf`](runtime-config-file-locations.md#GUC-HOSTS-FILE)는 호스트 이름/키 쌍을 지정합니다.

-   OAuth 검증기가 사용자 지정 [`pg_hba.conf`](auth-pg-hba-conf.md) 인증 옵션을 등록할 수 있게 했습니다(Jacob Champion, Zsolt Parragi) [§](https://postgr.es/c/b977bd308)

-   역할 [`pg_read_all_data`](predefined-roles.md#PREDEFINED-ROLE-PG-READ-ALL-DATA)와 [`pg_write_all_data`](predefined-roles.md#PREDEFINED-ROLE-PG-READ-ALL-DATA)가 대형 객체를 읽고 쓸 수 있게 했습니다(Nitin Motiani, Nathan Bossart) [§](https://postgr.es/c/d98197602)

    이 역할은 슈퍼유저가 아닌 사용자가 [pg_dump](app-pgdump.md)를 실행할 수 있도록 설계되었습니다.

-   데이터베이스 수준 작업 전에 종료하도록 백그라운드 작업자를 구성할 수 있게 했습니다(Aya Iwata) [§](https://postgr.es/c/f1e251be8)

    이제 차단하는 백그라운드 작업자를 종료할 수 있으므로 데이터베이스 수준 작업을 더 빨리 완료할 수 있습니다.

-   목록을 나타내는 [서버 변수](config-setting.md)의 값을 `NULL`로 설정하여 비울 수 있게 했습니다(Tom Lane) [§](https://postgr.es/c/ff4597acd)

-   [GB18030 인코딩](multibyte.md#MULTIBYTE-CHARSET-SUPPORTED)을 2000 버전에서 2022 버전으로 업데이트했습니다(Chao Li, Zheng Tao) [§](https://postgr.es/c/5334620ee)

    호환성에 대한 자세한 내용은 커밋 메시지를 참고하세요.

#### E.1.3.1.6. [스트리밍 복제와 복구](warm-standby.md#STREAMING-REPLICATION) {#RELEASE-19-REPLICATION}

-   대기 서버가 [LSN](wal-internals.md) 값이 기록, 플러시 또는 재생되기를 기다릴 수 있도록 [`WAIT`](sql-wait.md) 명령을 추가했습니다(Kartyshov Ivan, Alexander Korotkov, Xuneng Zhou) [§](https://postgr.es/c/447aae13b) [§](https://postgr.es/c/49a181b5d)

-   복제 동기화 완료를 기다리도록 함수 [`pg_sync_replication_slots()`](functions-admin.md#PG-SYNC-REPLICATION-SLOTS)를 개선했습니다(Ajin Cherian, Zhijie Hou) [§](https://postgr.es/c/0d2d4a0ec)

    이전에는 특정 동기화 실패가 보고되지 않았습니다.

-   종료 중 복제본 동기화 대기를 제한하는 서버 변수 [`wal_sender_shutdown_timeout`](runtime-config-replication.md#GUC-WAL-SENDER-SHUTDOWN-TIMEOUT)을 추가했습니다(Andrey Silitskiy, Hayato Kuroda) [§](https://postgr.es/c/a8f45dee9)

    기본적으로 송신기는 여전히 동기화를 무기한 기다립니다.

#### E.1.3.1.7. [논리 복제](logical-replication.md) {#RELEASE-19-LOGICAL}

-   구독자에 저장된 시퀀스 값이 발행자와 일치할 수 있게 했습니다(Vignesh C) [§](https://postgr.es/c/f0b3573c3) [§](https://postgr.es/c/5509055d6) [§](https://postgr.es/c/55cefadde)

    이는 [`ALTER SUBSCRIPTION ... [ADD|SET|REFRESH|DROP] PUBLICATION`](sql-altersubscription.md) 중에 일어납니다. 함수 [`pg_get_sequence_data()`](functions-sequence.md#FUNC-PG-GET-SEQUENCE-DATA)로 시퀀스 동기화를 살펴볼 수 있습니다.

-   [`CREATE`](sql-createpublication.md)/[`ALTER PUBLICATION`](sql-alterpublication.md)으로 모든 시퀀스를 발행할 수 있게 했습니다(Vignesh C, Tomas Vondra) [§](https://postgr.es/c/96b378497)

    이는 `ALL SEQUENCES` 절로 활성화합니다.

-   발행에 대한 [`ALTER SUBSCRIPTION`](sql-altersubscription.md)으로 구독자의 시퀀스 존재 여부를 발행자와 일치하도록 동기화할 수 있게 했습니다(Vignesh C) [§](https://postgr.es/c/f0b3573c3)

    이는 `REFRESH SEQUENCES` 절로 활성화합니다.

-   [`CREATE`](sql-createpublication.md)/[`ALTER PUBLICATION`](sql-alterpublication.md)에서 일부 테이블을 제외할 수 있게 했습니다(Vignesh C, Shlok Kyal) [§](https://postgr.es/c/493f8c643) [§](https://postgr.es/c/6b0550c45) [§](https://postgr.es/c/fd366065e) [§](https://postgr.es/c/5984ea868)

    이는 `EXCEPT` 절로 제어하며, `ALL TABLES`를 지정할 때 유용합니다.

-   충돌 감지에 필요한 정보를 유지하는 [`CREATE`](sql-createsubscription.md)/[`ALTER SUBSCRIPTION`](sql-altersubscription.md) 설정 [`retain_dead_tuples`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-RETAIN-DEAD-TUPLES)를 추가했습니다(Zhijie Hou) [§](https://postgr.es/c/228c37086) [§](https://postgr.es/c/0d48d393d) [§](https://postgr.es/c/a850be2fe)

    또한 `retain_dead_tuples` 유지를 제한하는 설정 [`max_retention_duration`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-MAX-RETENTION-DURATION)을 추가했습니다.

-   [`CREATE SUBSCRIPTION`](sql-createsubscription.md)에서 [postgres_fdw](postgres-fdw.md) 외부 데이터 래퍼 연결 매개변수를 사용할 수 있게 했습니다(Jeff Davis) [§](https://postgr.es/c/8185bb534)

    연결 매개변수는 [`CREATE SUBSCRIPTION ... SERVER`](sql-createsubscription.md)를 통해 참조합니다.

-   서버 변수 [`wal_level`](runtime-config-wal.md#GUC-WAL-LEVEL)이 `replica`일 때 필요하면 논리 복제를 자동으로 활성화할 수 있게 했습니다(Masahiko Sawada) [§](https://postgr.es/c/67c20979c)

    새로운 서버 변수 [`effective_wal_level`](runtime-config-preset.md#GUC-EFFECTIVE-WAL-LEVEL), 애플리케이션 [pg_controldata](app-pgcontroldata.md), 함수 [`pg_control_checkpoint()`](functions-info.md#FUNCTIONS-PG-CONTROL-CHECKPOINT)는 유효한 WAL 수준을 보고합니다.

-   [`wal_receiver_timeout`](runtime-config-replication.md#GUC-WAL-RECEIVER-TIMEOUT)을 구독별 및 사용자별로 설정할 수 있게 했습니다(Fujii Masao) [§](https://postgr.es/c/8a6af3ad0) [§](https://postgr.es/c/fb80f388f)

    이렇게 하면 구독자가 서로 다른 [`wal_receiver_timeout`](runtime-config-replication.md#GUC-WAL-RECEIVER-TIMEOUT) 값을 사용할 수 있습니다.

-   SQL 수준 복제 솔루션을 병렬화할 수 있도록 [`pg_replication_origin_session_setup()`](functions-admin.md#PG-REPLICATION-ORIGIN-SESSION-SETUP)에 선택적 pid 매개변수를 추가했습니다(Doruk Yilmaz, Hayato Kuroda) [§](https://postgr.es/c/5b148706c)

### E.1.3.2. 쿼리 명령 {#RELEASE-19-QUERY}

-   서브쿼리가 아닌 열을 참조하는 표현식이 있는 대상 목록 서브쿼리를 `GROUP BY`가 처리할 수 있게 했습니다(Tom Lane) [§](https://postgr.es/c/415100aa6)

    또한 [`GROUPING()`](functions-aggregate.md#FUNCTIONS-GROUPING-TABLE)이 대상 목록 서브쿼리 별칭을 처리하는 방식의 버그를 수정했습니다.

-   [윈도 함수](functions-window.md)가 `IGNORE NULLS`/`RESPECT NULLS` 절로 NULL을 무시할 수 있게 했습니다(Oliver Ford, Tatsuo Ishii) [§](https://postgr.es/c/25a30bbd4)

    지원되는 윈도 함수는 `lead()`, `lag()`, `first_value()`, `last_value()`, `nth_value()`입니다.

-   [`INSERT ... ON CONFLICT DO SELECT ... RETURNING`](sql-insert.md)에 대한 지원을 추가했습니다(Andreas Karlsson, Marko Tiikkaja, Viktor Holmberg) [§](https://postgr.es/c/88327092f)

    이렇게 하면 충돌하는 행을 반환할 수 있으며, 선택적으로 `FOR UPDATE`/`SHARE`로 잠글 수 있습니다.

### E.1.3.3. 유틸리티 명령 {#RELEASE-19-UTILITY}

-   [`VACUUM FULL`](sql-vacuum.md)과 [`CLUSTER`](sql-cluster.md)를 대체하는 [`REPACK`](sql-repack.md) 명령을 추가했습니다(Antonin Houska) [§](https://postgr.es/c/ac58465e0)

    앞의 두 명령은 비슷한 일을 하면서도 이름이 혼동을 주었으므로 [`REPACK`](sql-repack.md)으로 통합했습니다. 예전 명령은 호환성을 위해 유지됩니다.

-   [`REPACK`](sql-repack.md)이 access-exclusive 잠금 없이 테이블을 다시 빌드할 수 있게 했습니다(Antonin Houska, Mihail Nikalayeu, Álvaro Herrera) [§](https://postgr.es/c/28d534e2a) [§](https://postgr.es/c/8fb95a8ab) [§](https://postgr.es/c/e76d8c749)

    이는 `CONCURRENTLY` 옵션으로 활성화합니다. 서버 변수 [`max_repack_replication_slots`](runtime-config-replication.md#GUC-MAX-REPACK-REPLICATION-SLOTS)도 추가되었습니다.

-   [`GRANT`](sql-grant.md)/[`REVOKE`](sql-revoke.md)에서 권한 조정을 수행하는 유효 역할을 지정할 수 있게 했습니다(Nathan Bossart, Tom Lane) [§](https://postgr.es/c/dd1398f13)

    `GRANTED BY` 절이 이를 제어합니다.

-   [`CREATE SCHEMA`](sql-createschema.md) 안의 `FOREIGN KEY` 제약 조건 절에서 전방 참조를 지원합니다(Jian He, Tom Lane) [§](https://postgr.es/c/404db8f9e)

-   [`CHECKPOINT`](sql-checkpoint.md)가 옵션 목록을 받을 수 있게 했습니다(Christoph Berg) [§](https://postgr.es/c/a4f126516) [§](https://postgr.es/c/2f698d7f4) [§](https://postgr.es/c/8d33fbacb)

    지원되는 옵션은 `MODE`와 `FLUSH_UNLOGGED`입니다.

-   구독 연결 매개변수를 위해 호출할 함수를 지정하는 `CONNECTION` 절을 [`CREATE FOREIGN DATA WRAPPER`](sql-createforeigndatawrapper.md)에 추가했습니다(Jeff Davis, Noriyoshi Shinoda) [§](https://postgr.es/c/8185bb534) [§](https://postgr.es/c/90630ec42)

-   확장이 집계 호출을 최적화하는 지원 함수를 지정할 수 있도록 [`CREATE AGGREGATE`](sql-createaggregate.md)에 `SUPPORT` 절을 추가했습니다(Tom Lane) [§](https://postgr.es/c/165aa5040)

-   [`VACUUM (VERBOSE)`](sql-vacuum.md)와 [autovacuum](routine-vacuuming.md#AUTOVACUUM) 로그에 메모리 사용량과 병렬 처리 보고를 추가했습니다(Tatsuya Kawata, Daniil Davydov) [§](https://postgr.es/c/736f754ee) [§](https://postgr.es/c/adcdbe938)

#### E.1.3.3.1. [제약 조건](ddl-constraints.md) {#RELEASE-19-CONSTRAINTS}

-   `CHECK` 제약 조건에 [`ALTER TABLE ALTER CONSTRAINT ... [NOT] ENFORCED`](sql-altertable.md)를 사용할 수 있게 했습니다(Jian He) [§](https://postgr.es/c/342051d73)

    이전에는 외래 키 제약 조건에서만 강제 적용 변경이 지원되었습니다.

-   `CHECK` 제약 조건이 있는 가상 열에서 [`ALTER TABLE ... COLUMN SET EXPRESSION`](sql-altertable.md)이 성공할 수 있게 했습니다(Jian He) [§](https://postgr.es/c/f80bedd52)

    이전에는 금지되어 있었습니다.

#### E.1.3.3.2. [COPY](sql-copy.md) {#RELEASE-19-COPY}

-   [`COPY FROM`](sql-copy.md)이 여러 헤더 줄을 건너뛸 수 있게 했습니다(Shinya Kato, Fujii Masao) [§](https://postgr.es/c/bc2f348e8)

    이전에는 헤더 줄 하나만 건너뛸 수 있었습니다.

-   [`COPY FROM`](sql-copy.md)이 유효하지 않은 입력 값을 `NULL`로 설정할 수 있게 했습니다(Jian He, Kirill Reshke) [§](https://postgr.es/c/2a525cc97)

    이는 [`COPY`](sql-copy.md) 옵션 `ON_ERROR SET_NULL`을 사용하여 수행합니다.

-   [`COPY TO`](sql-copy.md)가 JSON 형식을 출력할 수 있게 했습니다(Joe Conway, Jian He, Andrew Dunstan) [§](https://postgr.es/c/7dadd38cd) [§](https://postgr.es/c/4c0390ac5)

    [`COPY`](sql-copy.md) 옵션 `FORCE_ARRAY`를 사용하면 JSON 출력을 단일 JSON 배열로 만들 수도 있습니다.

-   [`COPY TO`](sql-copy.md)가 파티션된 테이블을 처리할 수 있게 했습니다(Jian He, Ajin Cherian) [§](https://postgr.es/c/4bea91f21) [§](https://postgr.es/c/266543a62)

    이전에는 파티션된 테이블을 출력하려면 [`COPY (SELECT ...)`](sql-copy.md)를 사용해야 했습니다. 이는 논리 복제의 테이블 동기화도 개선합니다.

#### E.1.3.3.3. [EXPLAIN](sql-explain.md) {#RELEASE-19-EXPLAIN}

-   비동기 IO 활동을 보고하는 [`EXPLAIN ANALYZE`](sql-explain.md) 옵션 `IO`를 추가했습니다(Tomas Vondra) [§](https://postgr.es/c/681daed93) [§](https://postgr.es/c/3b1117d6e) [§](https://postgr.es/c/e157fe6f7)

-   [`EXPLAIN (ANALYZE, WAL)`](sql-explain.md) 출력에 WAL [전체 페이지 쓰기](runtime-config-wal.md#GUC-FULL-PAGE-WRITES) 바이트의 보고를 추가했습니다(Shinya Kato) [§](https://postgr.es/c/5ab0b6a24)

-   [`EXPLAIN`](sql-explain.md) 출력에 Memoize 캐시와 조회 추정치를 추가했습니다(Ilia Evdokimov, Lukas Fittl) [§](https://postgr.es/c/4bc62b868)

    이를 통해 Memoize가 선택된 이유를 알 수 있습니다.

### E.1.3.4. 데이터 타입 {#RELEASE-19-DATATYPES}

-   64비트 부호 없는 데이터 타입 [`oid8`](datatype-oid.md)을 추가했습니다(Michael Paquier) [§](https://postgr.es/c/b139bd3b6)

-   더 많은 [`jsonpath`](datatype-json.md#DATATYPE-JSONPATH) 문자열 메서드를 추가했습니다(Florents Tselai, David E. Wheeler) [§](https://postgr.es/c/bd4f879a9)

    추가된 메서드는 [`ltrim()`](functions-json.md#FUNCTIONS-SQLJSON-PATH-OPERATORS), [`rtrim()`](functions-json.md#FUNCTIONS-SQLJSON-PATH-OPERATORS), [`btrim()`](functions-json.md#FUNCTIONS-SQLJSON-PATH-OPERATORS), [`lower()`](functions-json.md#FUNCTIONS-SQLJSON-PATH-OPERATORS), [`upper()`](functions-json.md#FUNCTIONS-SQLJSON-PATH-OPERATORS), [`initcap()`](functions-json.md#FUNCTIONS-SQLJSON-PATH-OPERATORS), [`replace()`](functions-json.md#FUNCTIONS-SQLJSON-PATH-OPERATORS), [`split_part()`](functions-json.md#FUNCTIONS-SQLJSON-PATH-OPERATORS)입니다. 이들은 JSON이 아닌 문자열 변형과 마찬가지로 immutable입니다.

-   [`bytea`](datatype-binary.md)와 [`uuid`](datatype-uuid.md) 데이터 타입 사이의 캐스트를 허용합니다(Dagfinn Ilmari Mannsåker, Aleksander Alekseev) [§](https://postgr.es/c/ba21f5bf8)

-   [`regdatabase`](datatype-oid.md)를 사용하여 데이터베이스 이름과 [`oid`](datatype-oid.md) 사이를 캐스트하는 기능을 추가했습니다(Ian Lawrence Barwick) [§](https://postgr.es/c/bd09f024a)

-   [`tid`](datatype-oid.md) 값에서 블록 번호와 오프셋을 추출하는 함수 [`tid_block()`](functions-tid.md)과 [`tid_offset()`](functions-tid.md)을 추가했습니다(Ayush Tiwari) [§](https://postgr.es/c/df6949ccf)

### E.1.3.5. 함수 {#RELEASE-19-FUNCTIONS}

-   [`random(min, max)`](functions-math.md#FUNCTIONS-MATH-RANDOM-TABLE)의 [`date`](datatype-datetime.md), [`timestamp`](datatype-datetime.md), [`timestamptz`](datatype-datetime.md) 버전을 추가했습니다(Damien Clochard, Dean Rasheed) [§](https://postgr.es/c/faf071b55) [§](https://postgr.es/c/9c24111c4)

-   [`encode()`](functions-binarystring.md#FUNCTIONS-BINARYSTRING-CONVERSIONS)와 [`decode()`](functions-binarystring.md#FUNCTIONS-BINARYSTRING-CONVERSIONS)가 `base64url` 및 `base32hex` 형식의 데이터를 처리할 수 있게 했습니다(Andrey Borodin, Aleksander Alekseev, Florents Tselai) [§](https://postgr.es/c/497c1170c) [§](https://postgr.es/c/e752a2ccc) [§](https://postgr.es/c/e1d917182)

    이 형식은 `base32`와 달리 순서를 유지합니다.

-   범위 빼기의 결과인 범위 집합을 반환하는 함수를 추가했습니다(Paul A. Jungwirth) [§](https://postgr.es/c/5eed8ce50)

    이 함수는 [`range_minus_multi()`](functions-range.md#RANGE-FUNCTIONS-TABLE)와 [`multirange_minus_multi()`](functions-range.md#MULTIRANGE-FUNCTIONS-TABLE)입니다. 간격이 있는 범위 빼기 결과를 나타내는 데 유용합니다.

-   제공된 매개변수를 반환하거나 `NULL` 입력에 대해 오류를 발생시키는 함수 [`error_on_null()`](functions-comparison.md#FUNCTIONS-COMPARISON-FUNC-TABLE)을 추가했습니다(Joel Jacobson) [§](https://postgr.es/c/2b75c38b7)

-   지원되는 기본 타입 위에 정의된 도메인에서 [`IS JSON`](functions-json.md#FUNCTIONS-SQLJSON-MISC)이 동작할 수 있게 했습니다(Jian He) [§](https://postgr.es/c/3b4c2b9db)

    지원되는 기본 타입은 [`TEXT`](datatype-character.md), [`JSON`](datatype-json.md), [`JSONB`](datatype-json.md), [`BYTEA`](datatype-binary.md)입니다.

-   폴란드어와 에스페란토어용 [전문 검색 어간 추출기](textsearch-dictionaries.md#TEXTSEARCH-SNOWBALL-DICTIONARY)를 추가했습니다(Tom Lane) [§](https://postgr.es/c/7dc95cc3b)

    네덜란드어 어간 추출기는 이제 다른 알고리즘을 사용하므로 많은 단어의 어간이 바뀝니다. 이전 알고리즘은 [`dutch_porter`](textsearch-dictionaries.md#TEXTSEARCH-SNOWBALL-DICTIONARY)를 통해 사용할 수 있습니다.

    영어, 프랑스어, 독일어, 리투아니아어, 노르웨이어, 스페인어, 스웨덴어, 튀르키예어 어간 추출기도 업데이트되었으며 일부 단어에 대해 다른 어간을 생성합니다.

-   [PL/Python](plpython.md)으로 이벤트 트리거를 작성할 수 있게 했습니다(Euler Taveira, Dimitri Fontaine) [§](https://postgr.es/c/53eff471c)

### E.1.3.6. [Libpq](libpq.md) {#RELEASE-19-LIBPQ}

-   호환성 테스트를 위한 특별한 libpq 프로토콜 매개변수를 추가했습니다(Jelte Fennema-Nio, Jacob Champion) [§](https://postgr.es/c/d8d7c5dc8)

    [프로토콜 그리스(protocol grease)](https://wiki.postgresql.org/wiki/Grease)라고도 하며, 19 베타 기간에 활성화되어 있었습니다. PostgreSQL 19 공식 릴리스부터는 더 이상 전송되지 않지만, 향후 사용할 가능성에 대비해 매개변수 예약은 유지됩니다.

-   OAuth 제공자와 통신할 때 대체 인증 기관을 지정하는 libpq 연결 매개변수 [`oauth_ca_file`](libpq-connect.md#LIBPQ-CONNECT-OAUTH-CA-FILE)을 추가했습니다(Jonathan Gonzalez V., Jacob Champion) [§](https://postgr.es/c/993368113)

    이는 [`PGOAUTHCAFILE`](libpq-envars.md) 환경 변수로도 설정할 수 있습니다. 기본값은 curl에 내장된 인증서를 사용하는 것입니다.

-   libpq 환경 변수 [`PGOAUTHDEBUG`](libpq-envars.md)로 특정 디버그 옵션을 지정할 수 있게 했습니다(Zsolt Parragi, Jacob Champion) [§](https://postgr.es/c/6d00fb904)

    `UNSAFE` 옵션은 여전히 모든 디버깅 출력을 생성합니다.

-   사용자 지정 OAuth 클라이언트 흐름을 개선했습니다(Jacob Champion) [§](https://postgr.es/c/e982331b5) [§](https://postgr.es/c/0af4d402c)

    이전에는 사용자 지정 흐름이 실패했을 때 libpq가 일반적인 오류 메시지만 보고했으며, 각 흐름 구현이 발급자 식별자를 독립적으로 계산해야 했습니다. 발급자 ID를 미리 계산하고 훅이 오류 세부 정보를 제공할 수 있게 하는 새로운 authdata 훅 타입 [`PQAUTHDATA_OAUTH_BEARER_TOKEN_V2`](libpq-oauth.md#LIBPQ-OAUTH-AUTHDATA-OAUTH-BEARER-TOKEN-V2)를 추가했습니다.

-   현재 잠금 콜백을 가져오는 libpq 함수 [`PQgetThreadLock()`](libpq-threading.md)을 추가했습니다(Jacob Champion) [§](https://postgr.es/c/b8d768583)

### E.1.3.7. [psql](app-psql.md) {#RELEASE-19-PSQL}

-   [`%S`](app-psql.md#APP-PSQL-PROMPTING-S)를 통해 [psql](app-psql.md) 프롬프트에 검색 경로를 표시할 수 있게 했습니다(Florents Tselai) [§](https://postgr.es/c/b3ce55f41)

    이는 [psql](app-psql.md)이 PostgreSQL 18 이상에 연결되어 있을 때 동작합니다.

-   [`%i`](app-psql.md#APP-PSQL-PROMPTING-I)를 통해 [psql](app-psql.md) 프롬프트에 핫 스탠바이 상태를 표시할 수 있게 했습니다(Jim Jones) [§](https://postgr.es/c/dddbbc253)

-   발행, 구독, 확장 통계의 주석을 표시하도록 [psql](app-psql.md) 백슬래시 명령을 수정했습니다(Fujii Masao, Jim Jones) [§](https://postgr.es/c/aecc55866)

    수정된 명령은 [`\dRp+`](app-psql.md#APP-PSQL-META-COMMAND-DRP), [`\dRs+`](app-psql.md#APP-PSQL-META-COMMAND-DRS), [`\dX+`](app-psql.md#APP-PSQL-META-COMMAND-DX-UC)입니다.

-   [psql](app-psql.md)에서 불리언이 표시되는 방식을 제어할 수 있게 했습니다(David G. Johnston) [§](https://postgr.es/c/645cb44c5)

    \\pset 변수는 [`display_true`](app-psql.md#APP-PSQL-META-COMMAND-PSET-DISPLAY-TRUE)와 [`display_false`](app-psql.md#APP-PSQL-META-COMMAND-PSET-DISPLAY-FALSE)입니다.

-   [psql](app-psql.md)이 [페이저](app-psql.md#APP-PSQL-META-COMMAND-PSET-PAGER)가 필요한지 더 정확하게 판단할 수 있게 했습니다(Erik Wienhold) [§](https://postgr.es/c/27da1a796)

-   [psql](app-psql.md) 탭 완성을 추가하거나 개선했습니다(Yamaguchi Atsuo, Yugo Nagata, Haruna Miwa, Xuneng Zhou, Dagfinn Ilmari Mannsåker, Fujii Masao, Álvaro Herrera, Jian He, Tatsuya Kawata, Ian Lawrence Barwick, Vasuki M) [§](https://postgr.es/c/5fa7837d9) [§](https://postgr.es/c/c6a7d3bab) [§](https://postgr.es/c/81966c545) [§](https://postgr.es/c/a1f7f91be) [§](https://postgr.es/c/6d2ff1de4) [§](https://postgr.es/c/02fd47dbf) [§](https://postgr.es/c/14ee8e640) [§](https://postgr.es/c/ff0bcb248) [§](https://postgr.es/c/86c539c5a) [§](https://postgr.es/c/a604affad) [§](https://postgr.es/c/a4c10de92) [§](https://postgr.es/c/28c4b8a05) [§](https://postgr.es/c/0bf7d4ca9) [§](https://postgr.es/c/344b572e3)

### E.1.3.8. 서버 애플리케이션 {#RELEASE-19-SERVER-APPS}

-   [pg_dump](app-pgdump.md)에 복원 가능한 확장 통계를 포함할 수 있게 했습니다(Corey Huinker) [§](https://postgr.es/c/c32fb29e9)

-   대상을 지정하지 않으면 파티션된 테이블을 분석하도록 [vacuumdb](app-vacuumdb.md)의 `--analyze-only`와 `--analyze-in-stages` 옵션을 변경했습니다(Laurenz Albe, Mircea Cadariu, Chao Li) [§](https://postgr.es/c/6429e5b77) [§](https://postgr.es/c/95b6ec52e)

    이전에는 파티션된 테이블을 건너뛰었습니다. 이제 [`ANALYZE`](sql-analyze.md)의 동작과 일치합니다.

-   `--dry-run` 옵션을 사용하여 [vacuumdb](app-vacuumdb.md)가 명령을 실행하지 않고 보고하게 할 수 있습니다(Corey Huinker) [§](https://postgr.es/c/d107176d2)

-   [pg_verifybackup](app-pgverifybackup.md)이 tar 아카이브에 저장된 WAL 파일을 읽을 수 있게 했습니다(Amul Sul) [§](https://postgr.es/c/b3cf461b3)

    기존의 사용 중단된 `--wal-directory` 옵션의 별칭으로 `--wal-path` 옵션을 추가했습니다.

-   [pg_waldump](pgwaldump.md)가 tar 아카이브에 저장된 WAL 파일을 읽을 수 있게 했습니다(Amul Sul) [§](https://postgr.es/c/b15c15139)

-   대형 객체 메타데이터를 복사하는 [pg_upgrade](pgupgrade.md)의 성능을 향상했습니다(Nathan Bossart) [§](https://postgr.es/c/3bcfcd815) [§](https://postgr.es/c/158408fef) [§](https://postgr.es/c/161a3e8b6) [§](https://postgr.es/c/b33f75361)

    이전 클러스터의 PostgreSQL 버전에 따라 여러 방법을 사용합니다.

-   [pg_upgrade](pgupgrade.md)가 `PGDATA` 디렉터리에 저장된 기본이 아닌 테이블스페이스를 처리할 수 있게 했습니다(Nathan Bossart) [§](https://postgr.es/c/412036c22)

    이전에는 이러한 테이블스페이스가 오류를 일으켰습니다.

-   SQL 오류가 발생한 뒤에도 계속하는 [pgbench](pgbench.md) 옵션 `--continue-on-error`를 추가했습니다(Rintaro Ikeda, Yugo Nagata, Fujii Masao) [§](https://postgr.es/c/0ab208fa5)

-   [pg_test_timing](pgtesttiming.md)의 사용성을 개선했습니다(Hannu Krosing, Tom Lane) [§](https://postgr.es/c/0b096e379) [§](https://postgr.es/c/9dcc76414)

    마이크로초 대신 나노초를 보고합니다. 히스토그램 출력에 더해 정확한 시간을 보고하는 두 번째 표를 출력하며, `--cutoff`로 선택적 컷오프를 설정할 수 있습니다.

#### E.1.3.8.1. [pg_createsubscriber](app-pgcreatesubscriber.md) {#RELEASE-19-PG-CREATESUBSCRIBER}

-   [pg_createsubscriber](app-pgcreatesubscriber.md)가 이미 존재하는 지정된 발행을 무시할 수 있게 했습니다(Shubham Khanna) [§](https://postgr.es/c/85ddcc2f4)

    이전에는 오류가 발생했습니다.

-   [pg_createsubscriber](app-pgcreatesubscriber.md)가 복구 매개변수를 저장하는 방식을 변경했습니다(Alyona Vinter) [§](https://postgr.es/c/639352d90)

    변경 사항은 `postgresql.auto.conf`에 직접 저장하지 않고, 선택적으로 포함되는 `pg_createsubscriber.conf`에 저장합니다.

-   출력을 파일로 리디렉션하는 [pg_createsubscriber](app-pgcreatesubscriber.md) 옵션 `-l`/`--logdir`을 추가했습니다(Gyan Sreejith, Hayato Kuroda) [§](https://postgr.es/c/6b5b7eae3)

### E.1.3.9. 소스 코드 {#RELEASE-19-SOURCE-CODE}

-   [AIX](installation-platform-notes.md#INSTALLATION-NOTES-AIX)에 대한 지원을 복원했습니다(Aditya Kamath, Srirama Kucherlapati, Peter Eisentraut) [§](https://postgr.es/c/ecae09725) [§](https://postgr.es/c/4a1b05caa)

    gcc를 사용하며 64비트 빌드만 지원합니다.

-   [Solaris](installation-platform-notes.md#INSTALLATION-NOTES-SOLARIS)에서 이름 없는 POSIX 세마포어를 사용하도록 변경했습니다(Tom Lane) [§](https://postgr.es/c/0123ce131)

    이전에는 System V 세마포어를 사용했습니다.

-   [Visual Studio 2019](installation-platform-notes.md#INSTALLATION-NOTES-VISUAL-STUDIO) 이상이 필요합니다(Peter Eisentraut) [§](https://postgr.es/c/8fd9bb1d9)

-   [MSVC](installation-platform-notes.md#INSTALLATION-NOTES-VISUAL-STUDIO)에서 Python Limited API를 사용하여 [PL/Python](plpython.md)을 만들 수 있게 했습니다(Bryan Green) [§](https://postgr.es/c/2bc60f862)

-   [MSVC](installation-platform-notes.md#INSTALLATION-NOTES-VISUAL-STUDIO)를 사용하여 AArch64에서 빌드할 수 있게 했습니다(Niyas Sait, Greg Burd, Dave Cramer) [§](https://postgr.es/c/a516b3f00)

-   [Windows](installation-platform-notes.md#INSTALLATION-NOTES-VISUAL-STUDIO)에서 `DbgHelp`를 사용하여 실행 스택 백트레이스를 얻을 수 있게 했습니다(Bryan Green) [§](https://postgr.es/c/65707ed9a)

-   지원하는 C 언어 버전을 C11로 변경했습니다(Peter Eisentraut) [§](https://postgr.es/c/f5e0186f8) [§](https://postgr.es/c/4fbe01514)

    이전에는 C99를 사용했습니다.

-   사용할 수 있으면 표준 C23 및 C++ 어트리뷰트를 사용합니다(Peter Eisentraut) [§](https://postgr.es/c/76f4b92ba)

-   [페이지 체크섬](checksums.md) 계산에 AVX2 CPU 명령을 사용합니다(Matthew Sterrett, Andrew Kim) [§](https://postgr.es/c/5e13b0f24)

-   CRC32C 계산에 ARM Crypto Extension을 사용합니다(John Naylor) [§](https://postgr.es/c/fbc57f2bc)

-   SIMD CPU 명령을 사용하도록 [`hex_encode()`](functions-binarystring.md)와 [`hex_decode()`](functions-binarystring.md)를 변경했습니다(Nathan Bossart, Chiranmoy Bhattacharya) [§](https://postgr.es/c/ec8719ccb)

-   [Meson](install-meson.md) 버전 0.57.2 이상이 필요합니다(Peter Eisentraut) [§](https://postgr.es/c/f039c2244)

-   공유 라이브러리와 정적 라이브러리를 모두 빌드하거나 공유 라이브러리만 빌드하는 Meson 옵션을 추가했습니다(Peter Eisentraut) [§](https://postgr.es/c/78727dcba)

-   [유니코드](collation.md#COLLATION-MANAGING-STANDARD) 데이터를 버전 17.0.0으로 업데이트했습니다(Peter Eisentraut) [§](https://postgr.es/c/57ee39795)

-   훅 `planner_setup_hook`, `planner_shutdown_hook`, `joinrel_setup_hook`, `join_path_setup_hook`을 추가했습니다(Robert Haas) [§](https://postgr.es/c/94f3ad396) [§](https://postgr.es/c/4020b370f)

-   확장이 `FROM` 절의 [집합 반환 함수](xfunc-sql.md#XFUNC-SQL-FUNCTIONS-RETURNING-SET)를 SQL 쿼리로 대체할 수 있게 했습니다(Paul A. Jungwirth) [§](https://postgr.es/c/b140c8d7a)

-   [multixact 멤버](functions-info.md#FUNCTIONS-INFO-SNAPSHOT)를 64비트로 만들었습니다(Maxim Orlov) [§](https://postgr.es/c/bd8d9c9bd)

-   `bit*` typedef 대신 `uint*`를 사용하도록 함수 프로토타입을 변경했습니다(Nathan Bossart) [§](https://postgr.es/c/bab2f27ea)

-   OAuth 검증기가 실패 세부 정보를 제공할 수 있게 했습니다(Jacob Champion) [§](https://postgr.es/c/d438a3659)

    이는 [`ValidatorModuleResult`](oauth-validator-callbacks.md#OAUTH-VALIDATOR-CALLBACK-VALIDATE) 구조체 멤버 error_detail을 설정하여 수행합니다.

-   단순화되고 개선된 공유 메모리 등록 함수 [`ShmemRequestStruct()`](xfunc-c.md#XFUNC-SHARED-ADDIN-AT-STARTUP)를 추가했습니다(Heikki Linnakangas, Ashutosh Bapat) [§](https://postgr.es/c/283e823f9)

    함수 [`ShmemInitStruct()`](xfunc-c.md#XFUNC-SHARED-ADDIN-AT-STARTUP)와 [`ShmemInitHash()`](xfunc-c.md#XFUNC-SHARED-ADDIN-AT-STARTUP)는 이전 버전과의 호환성을 위해 유지됩니다.

-   새 백엔드에 매개변수를 전달하는 방법을 보고하는 서버 변수 [`debug_exec_backend`](runtime-config-preset.md#GUC-DEBUG-EXEC-BACKEND)를 추가했습니다(Daniel Gustafsson) [§](https://postgr.es/c/b3fe098d3)

-   [시간 테이블](ddl-temporal-tables.md)에 대한 문서 절을 추가했습니다(Paul A. Jungwirth) [§](https://postgr.es/c/e4d8a2af0)

-   [회귀 테스트](regress-run.md#REGRESS-RUN-PATH-SUBSTITUTION)를 제어하는 환경 변수를 문서화했습니다(Michael Paquier) [§](https://postgr.es/c/02976b0a1)

-   재시작 설정을 포함하도록 문서의 [systemd 예제](server-start.md)를 업데이트했습니다(Andrew Jackson) [§](https://postgr.es/c/b30656ce0)

### E.1.3.10. 추가 모듈 {#RELEASE-19-MODULES}

-   플래너 결정을 안정화하고 제어하는 [pg_plan_advice](pgplanadvice.md) 모듈을 추가했습니다(Robert Haas) [§](https://postgr.es/c/5883ff30b) [§](https://postgr.es/c/6455e55b0)

-   쿼리 ID별 조언을 지정할 수 있는 [pg_stash_advice](pgstashadvice.md) 확장을 추가했습니다(Robert Haas, Lukas Fittl) [§](https://postgr.es/c/e8ec19aa3) [§](https://postgr.es/c/c10edb102)

-   [pg_stat_statements](pgstatstatements.md)에서 [`FETCH`](sql-fetch.md) 쿼리의 크기를 상수로 표시합니다(Sami Imseih) [§](https://postgr.es/c/bee23ea4d)

    크기가 다른 fetch는 이제 [pg_stat_statements](pgstatstatements.md) 출력에서 함께 그룹화됩니다.

-   [pg_stat_statements](pgstatstatements.md)에 [범용 플랜과 사용자 지정 플랜](sql-prepare.md)의 횟수를 추가했습니다(Sami Imseih) [§](https://postgr.es/c/3357471cf)

-   공유 메모리 매핑에 대한 [pg_buffercache](pgbuffercache.md)의 보고를 리팩터링했습니다(Bertrand Drouvot) [§](https://postgr.es/c/4b203d499)

    새로운 함수 `pg_buffercache_os_pages()`와 시스템 뷰 `pg_buffercache_os_pages`로 공유 메모리 매핑을 보고할 수 있으며, 함수는 선택적으로 NUMA 세부 정보를 포함합니다. 함수 `pg_buffercache_numa_pages()`는 이전 버전과의 호환성을 위해 유지됩니다.

-   버퍼를 더티로 표시하는 함수를 [pg_buffercache](pgbuffercache.md)에 추가했습니다(Nazir Bilal Yavuz) [§](https://postgr.es/c/9ccc049df)

    이 함수는 `pg_buffercache_mark_dirty()`, `pg_buffercache_mark_dirty_relation()`, `pg_buffercache_mark_dirty_all()`입니다.

-   [준비된 문](sql-prepare.md)의 배열 비교를 [postgres_fdw](postgres-fdw.md) 외부 서버로 푸시다운할 수 있게 했습니다(Alexander Pyhalov) [§](https://postgr.es/c/62c3b4cd9)

-   [외부 데이터 래퍼 서버](sql-createforeigndatawrapper.md)에서 통계를 가져올 수 있게 했습니다(Corey Huinker, Etsuro Fujita) [§](https://postgr.es/c/28972b6fc) [§](https://postgr.es/c/48965e146)

    [postgres_fdw](postgres-fdw.md)에서는 `import_stats` 옵션을 사용하여 이를 활성화합니다. 기본적으로는 [`ANALYZE`](sql-analyze.md)가 원격 서버에서 행을 가져와 로컬에서 통계를 생성합니다.

-   [file_fdw](file-fdw.md)가 여러 줄 헤더를 사용하는 파일이나 프로그램 출력을 읽을 수 있게 했습니다(Shinya Kato) [§](https://postgr.es/c/26cb14aea)

-   [auto_explain](auto-explain.md)에 IO 보고를 추가하는 서버 변수 `auto_explain.log_io`를 추가했습니다(Tomas Vondra) [§](https://postgr.es/c/61c36a34a)

-   [auto_explain](auto-explain.md)이 서버 변수 `auto_explain.log_extension_options`를 통해 확장별 [`EXPLAIN`](sql-explain.md) 옵션을 추가할 수 있게 했습니다(Robert Haas) [§](https://postgr.es/c/e972dff6c)

-   btree가 지원하는 모든 타입 간 비교를 지원하도록 [btree_gin](btree-gin.md)을 변경했습니다(Tom Lane) [§](https://postgr.es/c/e2b64fcef) [§](https://postgr.es/c/fc896821c)

-   스트리밍 읽기를 사용하여 [bloom](bloom.md) 인덱스의 성능을 향상했습니다(Xuneng Zhou) [§](https://postgr.es/c/4c910f3bb) [§](https://postgr.es/c/d841ca2d1)

-   스트리밍 읽기를 사용하여 [pgstattuple](pgstattuple.md)의 성능을 향상했습니다(Xuneng Zhou) [§](https://postgr.es/c/213f0079b) [§](https://postgr.es/c/ae58189a4)

-   릴레이션 파일 경로를 보고하도록 [oid2name](oid2name.md) `--extended`를 수정했습니다(David Bidoc) [§](https://postgr.es/c/3c5ec35de)

## E.1.4. 감사의 말 {#RELEASE-19-ACKNOWLEDGEMENTS}

다음 사람들은 패치 작성자, 커미터, 검토자, 테스터 또는 문제 보고자로 이 릴리스에 기여했습니다(알파벳순).

-   Adam Lee
-   Adam Pickering
-   Adam Warland
-   Aditya Gollamudi
-   Aditya Kamath
-   Afrah Razzak
-   Aidar Imamov
-   Ajay Pal
-   Ajin Cherian
-   Akshay Joshi
-   Alberto Piai
-   Aleksander Alekseev
-   Aleksey Solovev
-   Alex Guo
-   Alex Shapalov
-   Alex Young
-   Alexander Borisov
-   Alexander Kjäll
-   Alexander Korotkov
-   Alexander Kozhemyakin
-   Alexander Kukushkin
-   Alexander Kuzmenkov
-   Alexander Kuznetsov
-   Alexander Lakhin
-   Alexander Pyhalov
-   Alexandra Wang
-   Alexandre Felipe
-   Alexey Makhmutov
-   Alexey Shishkin
-   Ali Akbar
-   Altan Birler
-   Álvaro Herrera
-   Alyona Vinter
-   Amit Kapila
-   Amit Langote
-   Amjad Shahzad
-   Amul Sul
-   Amy Burnett
-   Andreas Karlsson
-   Andreas Lind
-   Andrei Klychkov
-   Andrei Lepikhov
-   Andrei Varashen
-   Andres Freund
-   Andrew Bille
-   Andrew Dunstan
-   Andrew Gierth
-   Andrew Jackson
-   Andrew Kim
-   Andrew Krylosov
-   Andrew Watkins
-   Andrey Borodin
-   Andrey Chernyy
-   Andrey Rachitskiy
-   Andrey Rudometov
-   Andrey Silitskiy
-   Andrzej Doros
-   Andy Fan
-   Anh Khoa
-   Ante Kresic
-   Anthonin Bonnefoy
-   Antoine Violin
-   Anton Voloshin
-   Antonin Houska
-   Ants Aasma
-   Arne Roland
-   Arseniy Mukhin
-   Artem Gavrilov
-   Arthur Nascimento
-   Artur Zakirov
-   Ashutosh Bapat
-   Ashutosh Sharma
-   Atsuo Yamaguchi
-   Atsushi Torikoshi
-   Aya Iwata
-   Ayoub Kazar
-   Ayush Tiwari
-   Ayush Vatsa
-   Baji Shaik
-   Ben Morris
-   Benoit Lobréau
-   Bernd Helmle
-   Bernd Reiß
-   Bernice Southey
-   Bertrand Drouvot
-   Bharath Rupireddy
-   Bihua Wang
-   Bill Kim
-   Bing Tian
-   Bing’e Jin
-   Bob Kline
-   Bowen Shi
-   Brian Carpenter
-   Bruce Dang
-   Bruce Momjian
-   Bryan Fox
-   Bryan Green
-   Bykov Ivan
-   Cai Mengjuan
-   Cándido Antonio Martínez Descalzo
-   Cary Huang
-   Casey Shobe
-   Chaitanya Choudhary
-   ChangAo Chen
-   Changhong Fei
-   Chao Li
-   Charles Samborski
-   Chee Wooson
-   Chengpeng Yan
-   Chengxi Sun
-   Chi Zhang
-   Chiranmoy Bhattacharya
-   Chong Peng
-   Christian Ullrich
-   Christoph Berg
-   Christophe Pettus
-   Chuanwen Hu
-   Corey Huinker
-   DaeMyung Kang
-   Dagfinn Ilmari Mannsåker
-   Daisuke Higuchi
-   Damien Clochard
-   Dan Stefura
-   Daniel Bakker
-   Daniel Bauman
-   Daniel Farkaš
-   Daniel Firer
-   Daniel Gustafsson
-   Daniel Vérité
-   Daniel Woelfel
-   Daniele Varrazzo
-   Daniil Davydov
-   Dapeng Wang
-   Daria Shanina
-   Dave Cramer
-   David Bidoc
-   David Christensen
-   David Fetter
-   David G. Johnston
-   David Geier
-   David Rowley
-   David Steele
-   David Wheeler
-   Davin Shearer
-   Dean Rasheed
-   Dennis Björklund
-   Devanga Susmitha
-   Devrim Gündüz
-   Dewei Dai
-   Dharin Shah
-   Dhruv Chauhan
-   Dian Fay
-   Diego Frias
-   Dilip Kumar
-   Dimitre Radoulov
-   Dimitri Fontaine
-   Dimitrios Apostolou
-   Dipesh Dhameliya
-   Dmitriy Kuzmin
-   Dmitry Astapov
-   Dmitry Dolgov
-   Dmitry Fomin
-   Dmitry Igrishin
-   Dmitry Koval
-   Dmitry Kovalenko
-   Dmitry Mityugov
-   Dmitry Yurichev
-   Domenico Sgarbossa
-   Dominique Devienne
-   Donghang Lin
-   Doruk Yilmaz
-   Egor Chindyaskin
-   Ekaterina Sokolova
-   Emmanuel Sibi
-   Emmanuel Touzery
-   Eric Ridge
-   Erik Nordström
-   Erik Rijkers
-   Erik Wienhold
-   Ethan Mertz
-   Etsuro Fujita
-   Eugene Morgunov
-   Euler Taveira
-   Evan Montgomery-Recht
-   Evan Si
-   Evgeniy Gorbanev
-   Evgeny Voropaev
-   Ewan Young
-   Fabrice Chapuis
-   Fabrízio de Royes Mello
-   Feilong Meng
-   Feng Wu
-   Filip Janus
-   Florents Tselai
-   Florin Irion
-   Francesco Verardi
-   François Jehl
-   Frédéric Yhuel
-   Fredrik Widlert
-   Gabriel Gibson
-   Gaurav Singh
-   Gavin Panella
-   George Tarasov
-   Gilles Darold
-   Gilles Parc
-   Giovanni Fabris
-   Glauber Batista
-   Gleb Kashkin
-   Greg Burd
-   Greg Sabino Mullane
-   Gregory Smith
-   Grem Snoort
-   Grigorev Jurij
-   Grigory Smolkin
-   Guillaume Lelarge
-   Gunnar Morling
-   Guoqing Yang
-   Gurjeet Singh
-   Gyan Sreejith
-   Haibo Yan
-   Haiyang Li
-   Hang Ammmkilo
-   Hannu Krosing
-   Hans Buschmann
-   Haowu Ge
-   Haoyan Wang
-   Haruka Takatsuka
-   Haruna Miwa
-   Hayato Kuroda
-   Heewon Song
-   Heikki Linnakangas
-   Henrik TJ
-   Henson Choi
-   Hillai Ben Sasson
-   Holger Hoffstätte
-   Hubert Lubaczewski
-   Hugo Dubois
-   Hüseyin Demir
-   Ian Barwick
-   Ignat Remizov
-   Igor Stepansky
-   Ilia Evdokimov
-   Ilia Kashintsev
-   Ilya Cherdakov
-   Ilya Portnov
-   Ilya Staroverov
-   Ilyasov Ian
-   Imran Zaheer
-   Ivan Kush
-   Izumi Igi
-   Jack Bonatakis
-   Jacob Brazeal
-   Jacob Champion
-   Jacques Combrink
-   Jakob Egger
-   Jakub Wartak
-   Jan Nidzwetzki
-   Japin Li
-   Jasper Smit
-   Javier Maestro
-   Jeevan Chalke
-   Jeff Davis
-   Jeff Janes
-   Jehan-Guillaume de Rorthais
-   Jelte Fennema-Nio
-   Jérémie Hodnik
-   Jeroen Gui
-   Ji Xu
-   Jian He
-   Jianghua Yang
-   Jiao Shuntian
-   Jie Wang
-   Jihe Wang
-   Jim Jones
-   Jim Nasby
-   Jingtang Zhang
-   Jingzhou Fu
-   Jinhui Lai
-   Jinyang Liu
-   João Costa
-   Jochen Bandhauer
-   Joe Conway
-   Joel Jacobson
-   John Hsu
-   John Naylor
-   Jonas Boberg
-   Jonathan Gonzalez V.
-   Jonathan S. Katz
-   Jorge Solórzano
-   Josef Šimánek
-   Joseph Koshakow
-   Joshua Shanks
-   Julien Rouhaud
-   Julien Tachoires
-   Junwang Zhao
-   Junwen An
-   Justin Kwan
-   Justin Pryzby
-   Kamil Monicz
-   Karavaev Alexey
-   Karina Litskevich
-   Karthik S
-   Kartyshov Ivan
-   Ke Lan
-   Keisuke Kuroda
-   Keith Paskett
-   Kenny Chen
-   Kentaro Sato
-   Kevin K Biju
-   Kevin Oommen Anish
-   Kiran Kaki
-   Kirill Reshke
-   Konstantin Knizhnik
-   Krasiyan Andreev
-   Kristian Lejao
-   Kuan-Ting Kuo
-   Kunpeng Yi
-   Kuntal Ghosh
-   Kyotaro Horiguchi
-   Lakshmi G
-   Lakshmi N
-   Lars Kanis
-   Laurenz Albe
-   Lauri Siltanen
-   Lev Nikolaev
-   Lihui Zhang
-   Lori Corbani
-   Lu Feng
-   Lucas Velgus
-   Lucio Chiessi
-   Lukas Eder
-   Lukas Fittl
-   Maciek Sakrejda
-   Madhukar Prasad
-   Magnus Hagander
-   Mahendra Singh Thalor
-   Maksim Logvinenko
-   Maksim Melnikov
-   Maksim Milyutin
-   Man Zeng
-   Manni Wood
-   Manuel Reyes Bravo
-   Marco Nenciarini
-   Marcos Pegoraro
-   Marcus Gartner
-   Marian Muller Rebeyrol
-   Mario González
-   Mark Callaghan
-   Mark Dilger
-   Mark Frost
-   Mark Wong
-   Marko Grujic
-   Marko Tiikkaja
-   Martin Heistermann
-   Martin Rakhmanov
-   Masahiko Sawada
-   Masahiro Ikeda
-   Masao Fujii
-   Masashi Kamura
-   Matheus Alcantara
-   Mats Kindahl
-   Matt Long
-   Matthew Sterrett
-   Matthias van de Meent
-   Matthieu Denais
-   Matthijs van der Vleuten
-   Maxim Boguk
-   Maxim Orlov
-   Maxime Schoemans
-   Mehmet D. Ince
-   Melanie Plageman
-   Melih Mutlu
-   Meng Zhang
-   Merlin Moncure
-   Mert Alev
-   Michael Banck
-   Michael Malis
-   Michael Paquier
-   Michael Schönitzer
-   Mikael Gustavsson
-   Mikhail Gribkov
-   Mikhail Kot
-   Mikhail Litsarev
-   Mikhail Nikalayeu
-   Milosz Bieniek
-   Mingyang Zhen
-   Mircea Cadariu
-   Mohamed Ali
-   Moritz Sanft
-   Muhammad Taha Naveed
-   Mutaamba Maasha
-   Naga Appani
-   Natalya Aksman
-   Nathan Bossart
-   Nazir Bilal Yavuz
-   Neil Chen
-   Neil Conway
-   Niall Newman
-   Niccolò Fei
-   Nick Ivanov
-   Nicolas Adenis-Lamarre
-   Nikhil Kumar Veldanda
-   Nikhil Sontakke
-   Nikita Kalinin
-   Nikolay Samokhvalov
-   Nikolay Shaplov
-   Ning Sun
-   Ning Wu
-   Nisha Moond
-   Nishant Sharma
-   Nitin Jadhav
-   Nitin Motiani
-   Niyas Sait
-   Noah Misch
-   Noboru Saito
-   Noriyoshi Shinoda
-   Oleg Ivanov
-   Oleg Samoylov
-   Oleg Sibiryakov
-   Oleg Tkachenko
-   Oleg Tselebrovskiy
-   Oli Sennhauser
-   Oliver Ford
-   Oreo Yang
-   Orestis Markou
-   Osama Abdul Qader
-   Palak Chaturvedi
-   Palayret Jacques
-   Patrick Reynolds
-   Patrick Stählin
-   Paul Bunn
-   Paul Gerste
-   Paul Jungwirth
-   Paul Kim
-   Paul Ramsey
-   Pavel Borisov
-   Pavel Kohout
-   Pavel Kopylov
-   Pavel Luzanov
-   Pavel Seleznev
-   Pavel Stehule
-   Pavel Tyslacki
-   Pavlo Golub
-   Pedro Brantes
-   Peng Wang
-   Peter Eisentraut
-   Peter Geoghegen
-   Peter Mitteregger
-   Peter Smith
-   Pierre Ducroquet
-   Pierre Forstmann
-   Pierre Senellart
-   Pierrick Chovelon
-   Potapov Alexander
-   Pradeep Kumar
-   Przemyslaw Sztoch
-   Qifan Liu
-   Qing Zhang
-   Quan Zongliang
-   Radim Marek
-   Rafia Sabih
-   Rahila Syed
-   Rambabu V
-   Ran Benita
-   Ranier Vilela
-   Renan Davanzo
-   Renli Zou
-   Renzo Dani
-   Richard Guo
-   Richard Neill
-   Rick de Jager
-   Rintaro Ikeda
-   Rithvika Devisetti
-   Robert Haas
-   Robert Pang
-   Robert Treat
-   Rogers Wang
-   Rohit Prasad
-   Roman Khapov
-   Ronan Dunklau
-   Ruben Ruiz
-   Rui Zhao
-   Ruikai Peng
-   Runyuan He
-   Ruohang Feng
-   Rustam Allakov
-   Rustam Khamidullin
-   Ryan Bird
-   Ryo Kanbayashi
-   Ryo Matsumura
-   Sadhuprasad Patro
-   Sahitya Chandra
-   Sajeeb Lohani
-   Sami Imseih
-   Samuel Thibault
-   Sandeep Thakkar
-   Sandro Santilli
-   Sanjaya Waruna
-   Sarath Kumar
-   Satya Narlapuram
-   Satyanarayana Narlapuram
-   Sehrope Sarkuni
-   Semih Dogan
-   Sergei Glukhov
-   Sergei Kornilov
-   Sergei Patiakin
-   Sergey Fukanchik
-   Sergey Koposov
-   Sergey Prokhorenko
-   Sergey Shinderuk
-   Sergey Soloviev
-   Sergey Tatarintsev
-   Sergey Zhuravlev
-   Shengbin Zhao
-   Shenhao Wang
-   Shihao Zhong
-   Shinya Kato
-   Shinya Sugamoto
-   Shishir Sharma
-   Shixin Wang
-   Shiyu Qin
-   Shlok Kyal
-   Shruthi Gowda
-   Shubham Khanna
-   Shveta Malik
-   Siddharth Kothari
-   Sirisha Chamarthi
-   Solaimurugan V
-   Songjin Zhou
-   Sophie Alpert
-   Soumya S Murali
-   Srinath Reddy Sadipiralla
-   Srirama Kucherlapati
-   Stepan Neretin
-   Stephan Springl
-   Stéphane Schildknecht
-   Stephane Tachoires
-   Stephen Frost
-   Steve Baldwin
-   Steve Lau
-   Steven Niu
-   Stolpovskikh Danil
-   Sungwoo Chang
-   Sunil S
-   Surya Poondla
-   Suyang Zhong
-   Sven Klemm
-   Swirl Smog Dowry
-   Sylvie Mayer
-   Taiki Koshino
-   Takamichi Osumi
-   Tan Yang
-   Tan Zhen
-   Tatsuhito Kasahara
-   Tatsuo Ishii
-   Tatsuro Yamada
-   Tatsuya Kawata
-   Temuri Doghonadze
-   Tender Wang
-   Tenglong Gu
-   Thom Brown
-   Thomas Gabriel de Medeiros Silva
-   Thomas Kellerer
-   Thomas Munro
-   Tianchen Zhang
-   Tiancheng Ge
-   Tim Wood
-   Timur Magomedov
-   Tingchuan Sun
-   Tobias Bussmann
-   Todd Lang
-   Todd Liebenschutz-Jones
-   Tom Lane
-   Tomas Vondra
-   Tomer Fichman
-   Torsten Förtsch
-   Torsten Rupp
-   Tristan Partin
-   Tushar Ahuja
-   Tyler Smart
-   Ulisses de Mello dos Santos
-   Vaibhav Dalvi
-   Vaibhav Jain
-   Vaibhave Sekar
-   Valery Gubanov
-   Varik Matevosyan
-   Vasuki M
-   Victor Yegorov
-   Vignesh C
-   Vik Fearing
-   Viktor Holmberg
-   Viktor Leis
-   Vinod Sridharan
-   Vishal Prasanna
-   Vismay Tiwari
-   Vitaly Davydov
-   Vlad Lesin
-   Vladimir Tokarev
-   Walid Ibrahim
-   Wenhui Qiu
-   Xiangyu Liang
-   Xiaohui Liu
-   Xiaopeng Wang
-   Xing Guo
-   Xingbin She
-   Xingwang Xiang
-   Xueyu Gao
-   Xuneng Zhou
-   Xunqi Hu
-   Yang Zhu
-   Yanjie Zhao
-   Yanliang Lei
-   Yaroslav Saburov
-   Yaroslav Syrytsia
-   Yasuo Honda
-   Yi Ding
-   Yilin Zhang
-   Yingying Chen
-   Yiyang Liu
-   Yonghao Lee
-   Yonghwa Lee
-   Yu Wang
-   Yuan Li
-   Yuanchao Zhang
-   Yuanzhou Yang
-   Yuchen Li
-   Yuefei Shi
-   Yuelin Wang
-   Yugo Nagata
-   Yuhang Qiu
-   Yuhang Wu
-   Yura Sokolov
-   Yuri Zamyatin
-   Yuxiao Guo
-   Zane Duffield
-   Zechman, Derek S
-   Zengqi Gao
-   Zepeng Zhang
-   Zexin Li
-   Zhang Hu
-   Zhang Mingli
-   Zheng Tao
-   Zheng Wang
-   Zheng Yu
-   Zhenpeng Lin
-   Zhenwei Shang
-   Zhibai Song
-   Zhibin Wang
-   Zhihong Yu
-   Zhijie Hou
-   Zhiyuan Su
-   Zhou Digoal
-   Zizhen Qiao
-   Zizhuan Liu
-   Zsolt Parragi
