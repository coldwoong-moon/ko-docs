<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-developer.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.17. 개발자 옵션 {#RUNTIME-CONFIG-DEVELOPER}

다음 매개변수는 개발자 테스트용이며 운영 데이터베이스에서는 절대 사용해서는 안 됩니다. 하지만 그중 일부는 심하게 손상된 데이터베이스를 복구하는 데 도움이 될 수 있습니다. 따라서 예제 `postgresql.conf` 파일에서 제외되어 있습니다. 이 매개변수 중 다수는 작동하려면 특별한 소스 컴파일 플래그가 필요하다는 점에 유의하세요.

<a id="GUC-ALLOW-IN-PLACE-TABLESPACES"></a>`allow_in_place_tablespaces` (`boolean`)
:   `CREATE TABLESPACE` 명령에 빈 위치 문자열을 제공했을 때 `pg_tblspc` 안의 디렉터리로 테이블스페이스를 생성할 수 있게 합니다. 이는 주 서버와 대기 서버가 같은 머신에서 실행되는 복제 시나리오를 테스트할 수 있게 하기 위한 것입니다. 이런 디렉터리는 그 위치에 심볼릭 링크만 있을 것으로 예상하는 백업 도구를 혼란스럽게 할 가능성이 큽니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-ALLOW-SYSTEM-TABLE-MODS"></a>`allow_system_table_mods` (`boolean`)
:   시스템 테이블의 구조 수정과 시스템 테이블에 대한 그 밖의 위험한 동작을 허용합니다. 이 설정이 없으면 슈퍼유저에게도 허용되지 않습니다. 이 설정을 무분별하게 사용하면 되돌릴 수 없는 데이터 손실이 발생하거나 데이터베이스 시스템이 심각하게 손상될 수 있습니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-BACKTRACE-FUNCTIONS"></a>`backtrace_functions` (`string`)
:   이 매개변수에는 C 함수 이름을 쉼표로 구분한 목록이 들어갑니다. 오류가 발생하고 오류가 일어난 내부 C 함수의 이름이 목록의 값과 일치하면, 오류 메시지와 함께 백트레이스가 서버 로그에 기록됩니다. 소스 코드의 특정 영역을 디버깅하는 데 사용할 수 있습니다.

    백트레이스 지원은 모든 플랫폼에서 사용할 수 있는 것은 아니며, 백트레이스의 품질은 컴파일 옵션에 따라 달라집니다.

    슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-DEBUG-COPY-PARSE-PLAN-TREES"></a>`debug_copy_parse_plan_trees` (`boolean`)
:   이를 활성화하면 `copyObject()`의 오류와 누락을 쉽게 찾을 수 있도록 모든 구문 분석 트리와 플랜 트리를 강제로 `copyObject()`에 통과시킵니다. 기본값은 off입니다.

    이 매개변수는 컴파일할 때 `DEBUG_NODE_TESTS_ENABLED`가 정의된 경우에만 사용할 수 있습니다(configure 옵션 `--enable-cassert`를 사용하면 자동으로 정의됨).

<a id="GUC-DEBUG-DISCARD-CACHES"></a>`debug_discard_caches` (`integer`)
:   `1`로 설정하면 각 시스템 카탈로그 캐시 항목이, 실제로 무효로 만드는 일이 일어났는지와 관계없이 가능한 첫 번째 기회에 무효화됩니다. 그 결과 시스템 카탈로그의 캐싱이 사실상 비활성화되므로 서버가 극도로 느리게 실행됩니다. 더 높은 값은 캐시 무효화를 재귀적으로 실행하며, 이는 더욱 느리고 캐싱 로직 자체를 테스트하는 데만 유용합니다. 기본값 `0`은 일반적인 카탈로그 캐싱 동작을 선택합니다.

    이 매개변수는 동시 카탈로그 변경과 관련된 재현하기 어려운 버그를 일으키려고 할 때 매우 유용할 수 있지만, 그 외에는 거의 필요하지 않습니다. 자세한 내용은 소스 코드 파일 `inval.c`와 `pg_config_manual.h`를 참고하세요.

    이 매개변수는 컴파일할 때 `DISCARD_CACHES_ENABLED`가 정의된 경우에 지원됩니다(configure 옵션 `--enable-cassert`를 사용하면 자동으로 정의됨). 운영용 빌드에서는 값이 항상 `0`이며, 다른 값으로 설정하려고 하면 오류가 발생합니다.

<a id="GUC-DEBUG-IO-DIRECT"></a>`debug_io_direct` (`string`)
:   `O_DIRECT`(대부분의 Unix 계열 시스템), `F_NOCACHE`(macOS) 또는 `FILE_FLAG_NO_BUFFERING`(Windows)을 사용하여 릴레이션 데이터와 WAL 파일에 대한 캐싱 효과를 최소화하도록 커널에 요청합니다.

    직접 I/O 사용을 비활성화하는 빈 문자열(기본값)이나, 직접 I/O를 사용할 작업을 쉼표로 구분한 목록으로 설정할 수 있습니다. 유효한 옵션은 주 데이터 파일을 위한 `data`, WAL 파일을 위한 `wal`, 처음 할당되는 WAL 파일을 위한 `wal_init`입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    일부 운영 체제와 파일 시스템은 직접 I/O를 지원하지 않으므로, 기본값이 아닌 설정은 시작할 때 거부되거나 오류를 일으킬 수 있습니다.

    현재 이 기능은 성능을 떨어뜨리며, 개발자 테스트용으로만 만들어졌습니다.

<a id="GUC-DEBUG-PARALLEL-QUERY"></a>`debug_parallel_query` (`enum`)
:   성능상의 이점이 예상되지 않는 경우에도 테스트 목적으로 병렬 쿼리를 사용할 수 있게 합니다. `debug_parallel_query`에 허용되는 값은 `off`(성능을 높일 것으로 예상될 때만 병렬 모드를 사용), `on`(안전하다고 여겨지는 모든 쿼리에 병렬 쿼리를 강제), `regress`(`on`과 같지만 아래에 설명하는 추가 동작 변경이 있음)입니다.

    더 구체적으로, 이 값을 `on`으로 설정하면 안전해 보이는 모든 쿼리 플랜의 맨 위에 `Gather` 노드를 추가하여 쿼리가 병렬 워커 안에서 실행되게 합니다. 병렬 워커를 사용할 수 없는 경우에도, 서브트랜잭션 시작처럼 병렬 쿼리 컨텍스트에서 금지되는 작업은 플래너가 이 때문에 쿼리가 실패할 것이라고 판단하지 않는 한 금지됩니다. 이 옵션을 설정했을 때 실패하거나 예상치 못한 결과가 나오면, 쿼리가 사용하는 일부 함수를 `PARALLEL UNSAFE`(또는 경우에 따라 `PARALLEL RESTRICTED`)로 표시해야 할 수 있습니다.

    이 값을 `regress`로 설정하면 `on`으로 설정한 것과 같은 효과가 모두 있고, 자동화된 회귀 테스트를 쉽게 하기 위한 몇 가지 효과가 추가됩니다. 일반적으로 병렬 워커의 메시지에는 이를 나타내는 컨텍스트 줄이 포함되지만, `regress`로 설정하면 출력이 병렬이 아닌 실행과 같아지도록 이 줄을 표시하지 않습니다. 또한 이 설정으로 플랜에 추가된 `Gather` 노드는 `EXPLAIN` 출력에서 숨겨지므로, 이 설정을 `off`로 했을 때 얻을 출력과 일치합니다.

<a id="GUC-DEBUG-RAW-EXPRESSION-COVERAGE-TEST"></a>`debug_raw_expression_coverage_test` (`boolean`)
:   이를 활성화하면 `raw_expression_tree_walker()` 함수의 오류와 누락을 쉽게 찾을 수 있도록, DML 문의 모든 원시 구문 분석 트리를 강제로 이 함수로 스캔합니다. 기본값은 off입니다.

    이 매개변수는 컴파일할 때 `DEBUG_NODE_TESTS_ENABLED`가 정의된 경우에만 사용할 수 있습니다(configure 옵션 `--enable-cassert`를 사용하면 자동으로 정의됨).

<a id="GUC-DEBUG-WRITE-READ-PARSE-PLAN-TREES"></a>`debug_write_read_parse_plan_trees` (`boolean`)
:   이를 활성화하면 `outfuncs.c`/`readfuncs.c` 모듈의 오류와 누락을 쉽게 찾을 수 있도록, 모든 구문 분석 트리와 플랜 트리를 강제로 이 모듈에 통과시킵니다. 기본값은 off입니다.

    이 매개변수는 컴파일할 때 `DEBUG_NODE_TESTS_ENABLED`가 정의된 경우에만 사용할 수 있습니다(configure 옵션 `--enable-cassert`를 사용하면 자동으로 정의됨).

<a id="GUC-IGNORE-SYSTEM-INDEXES"></a>`ignore_system_indexes` (`boolean`)
:   시스템 테이블을 읽을 때 시스템 인덱스를 무시합니다(하지만 테이블을 수정할 때는 여전히 인덱스를 업데이트합니다). 손상된 시스템 인덱스를 복구할 때 유용합니다. 이 매개변수는 세션을 시작한 후에는 변경할 수 없습니다.

<a id="GUC-POST-AUTH-DELAY"></a>`post_auth_delay` (`integer`)
:   새 서버 프로세스가 시작되어 인증 절차를 수행한 후 지연할 시간입니다. 개발자가 디버거로 서버 프로세스에 연결할 기회를 주기 위한 것입니다. 단위 없이 값을 지정하면 초로 간주합니다. 값 0(기본값)은 지연을 비활성화합니다. 이 매개변수는 세션을 시작한 후에는 변경할 수 없습니다.

<a id="GUC-PRE-AUTH-DELAY"></a>`pre_auth_delay` (`integer`)
:   새 서버 프로세스가 포크된 직후, 인증 절차를 수행하기 전에 지연할 시간입니다. 인증의 잘못된 동작을 추적하기 위해 개발자가 디버거로 서버 프로세스에 연결할 기회를 주기 위한 것입니다. 단위 없이 값을 지정하면 초로 간주합니다. 값 0(기본값)은 지연을 비활성화합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-TRACE-NOTIFY"></a>`trace_notify` (`boolean`)
:   `LISTEN`과 `NOTIFY` 명령에 대해 많은 양의 디버깅 출력을 생성합니다. 이 출력을 클라이언트나 서버 로그로 보내려면 각각 [client_min_messages](runtime-config-client.md#GUC-CLIENT-MIN-MESSAGES)나 [log_min_messages](runtime-config-logging.md#GUC-LOG-MIN-MESSAGES)가 `DEBUG1` 이하여야 합니다.

<a id="GUC-TRACE-SORT"></a>`trace_sort` (`boolean`)
:   켜져 있으면 정렬 작업 중의 리소스 사용량에 대한 정보를 내보냅니다.

<a id="GUC-TRACE-LOCKS"></a>`trace_locks` (`boolean`)
:   켜져 있으면 잠금 사용에 대한 정보를 내보냅니다. 덤프되는 정보에는 잠금 작업의 타입, 잠금의 타입, 잠그거나 잠금을 해제하는 객체의 고유 식별자가 포함됩니다. 또한 이 객체에 이미 부여된 잠금 타입과 이 객체에서 대기 중인 잠금 타입의 비트 마스크도 포함됩니다. 각 잠금 타입에 대해 부여된 잠금 수와 대기 중인 잠금 수, 그리고 총계도 덤프됩니다. 로그 파일 출력의 예는 다음과 같습니다.

    ```text
    LOG:  LockAcquire: new: lock(0xb7acd844) id(24688,24696,0,0,0,1)
          grantMask(0) req(0,0,0,0,0,0,0)=0 grant(0,0,0,0,0,0,0)=0
          wait(0) type(AccessShareLock)
    LOG:  GrantLock: lock(0xb7acd844) id(24688,24696,0,0,0,1)
          grantMask(2) req(1,0,0,0,0,0,0)=1 grant(1,0,0,0,0,0,0)=1
          wait(0) type(AccessShareLock)
    LOG:  UnGrantLock: updated: lock(0xb7acd844) id(24688,24696,0,0,0,1)
          grantMask(0) req(0,0,0,0,0,0,0)=0 grant(0,0,0,0,0,0,0)=0
          wait(0) type(AccessShareLock)
    LOG:  CleanUpLock: deleting: lock(0xb7acd844) id(24688,24696,0,0,0,1)
          grantMask(0) req(0,0,0,0,0,0,0)=0 grant(0,0,0,0,0,0,0)=0
          wait(0) type(INVALID)
    ```

    덤프되는 구조체에 대한 자세한 내용은 `src/include/storage/lock.h`에서 찾을 수 있습니다.

    이 매개변수는 PostgreSQL을 컴파일할 때 `LOCK_DEBUG` 매크로가 정의된 경우에만 사용할 수 있습니다.

<a id="GUC-TRACE-LWLOCKS"></a>`trace_lwlocks` (`boolean`)
:   켜져 있으면 경량 잠금 사용에 대한 정보를 내보냅니다. 경량 잠금은 주로 공유 메모리 자료 구조에 대한 접근의 상호 배제를 제공하기 위한 것입니다.

    이 매개변수는 PostgreSQL을 컴파일할 때 `LOCK_DEBUG` 매크로가 정의된 경우에만 사용할 수 있습니다.

<a id="GUC-TRACE-USERLOCKS"></a>`trace_userlocks` (`boolean`)
:   켜져 있으면 사용자 잠금 사용에 대한 정보를 내보냅니다. 출력은 `trace_locks`와 같으며 권고 잠금에 대해서만 나옵니다.

    이 매개변수는 PostgreSQL을 컴파일할 때 `LOCK_DEBUG` 매크로가 정의된 경우에만 사용할 수 있습니다.

<a id="GUC-TRACE-LOCK-OIDMIN"></a>`trace_lock_oidmin` (`integer`)
:   설정하면 이 OID보다 작은 테이블의 잠금을 추적하지 않습니다(시스템 테이블에 대한 출력을 피하는 데 사용).

    이 매개변수는 PostgreSQL을 컴파일할 때 `LOCK_DEBUG` 매크로가 정의된 경우에만 사용할 수 있습니다.

<a id="GUC-TRACE-LOCK-TABLE"></a>`trace_lock_table` (`integer`)
:   이 테이블(OID)에 대한 잠금을 무조건 추적합니다.

    이 매개변수는 PostgreSQL을 컴파일할 때 `LOCK_DEBUG` 매크로가 정의된 경우에만 사용할 수 있습니다.

<a id="GUC-DEBUG-DEADLOCKS"></a>`debug_deadlocks` (`boolean`)
:   설정하면 교착 상태 시간 초과가 발생할 때 현재의 모든 잠금에 대한 정보를 덤프합니다.

    이 매개변수는 PostgreSQL을 컴파일할 때 `LOCK_DEBUG` 매크로가 정의된 경우에만 사용할 수 있습니다.

<a id="GUC-LOG-BTREE-BUILD-STATS"></a>`log_btree_build_stats` (`boolean`)
:   설정하면 여러 B-트리 작업의 시스템 리소스 사용량 통계(메모리와 CPU)를 로그에 남깁니다.

    이 매개변수는 PostgreSQL을 컴파일할 때 `BTREE_BUILD_STATS` 매크로가 정의된 경우에만 사용할 수 있습니다.

<a id="GUC-WAL-CONSISTENCY-CHECKING"></a>`wal_consistency_checking` (`string`)
:   이 매개변수는 WAL redo 루틴의 버그를 확인하는 데 사용하기 위한 것입니다. 활성화하면 WAL 레코드와 함께 수정된 모든 버퍼의 전체 페이지 이미지가 레코드에 추가됩니다. 이후 레코드가 재생되면 시스템은 먼저 각 레코드를 적용한 다음, 레코드가 수정한 버퍼가 저장된 이미지와 일치하는지 테스트합니다. 특정 경우(예: 힌트 비트)에는 사소한 차이가 허용되며 무시됩니다. 예상치 못한 차이가 있으면 치명적인 오류가 발생하여 복구가 종료됩니다.

    이 설정의 기본값은 빈 문자열이며, 이 기능을 비활성화합니다. 모든 레코드를 검사하도록 `all`로 설정하거나, 특정 리소스 관리자에서 나온 레코드만 검사하도록 리소스 관리자를 쉼표로 구분한 목록으로 설정할 수 있습니다. 현재 지원되는 리소스 관리자는 `heap`, `heap2`, `btree`, `hash`, `gin`, `gist`, `sequence`, `spgist`, `brin`, `generic`입니다. 확장은 추가 리소스 관리자를 정의할 수 있습니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-WAL-DEBUG"></a>`wal_debug` (`boolean`)
:   켜져 있으면 WAL 관련 디버깅 출력을 내보냅니다. 이 매개변수는 PostgreSQL을 컴파일할 때 `WAL_DEBUG` 매크로가 정의된 경우에만 사용할 수 있습니다.

<a id="GUC-IGNORE-CHECKSUM-FAILURE"></a>`ignore_checksum_failure` (`boolean`)
:   [데이터 체크섬](checksums.md)이 활성화된 경우에만 효과가 있습니다.

    읽는 중에 체크섬 실패가 감지되면 일반적으로 PostgreSQL이 오류를 보고하고 현재 트랜잭션을 중단합니다. `ignore_checksum_failure`를 on으로 설정하면 시스템이 실패를 무시하고(하지만 여전히 경고를 보고함) 처리를 계속합니다. 이 동작은 *충돌을 일으키거나, 손상을 전파하거나 숨기거나, 그 밖의 심각한 문제를 일으킬* 수 있습니다. 하지만 블록 헤더가 여전히 온전하다면, 오류를 지나쳐 테이블에 아직 남아 있을 수 있는 손상되지 않은 튜플을 가져올 수도 있습니다. 헤더가 손상되었으면 이 옵션이 활성화되어 있어도 오류가 보고됩니다. 기본 설정은 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-COMPOSITE-TYPE-MISMATCH"></a>`composite_type_mismatch` (`enum`)
:   복합 값이 만들어진 후 행 타입이 호환되지 않는 방식으로 변경되었다면, 그 값을 읽을 때 일반적으로 PostgreSQL이 오류를 보고합니다. 이 매개변수는 그 동작을 제어합니다. 기본값인 `error`에서는 오류를 보고하고 현재 트랜잭션을 중단합니다. `warn`에서는 불일치에 대해 경고하지만 실행을 계속할 수 있게 합니다. `disabled`에서는 검사를 전혀 수행하지 않습니다.

    `error`가 아닌 설정은 *충돌, 잘못된 결과, 그 밖의 심각한 문제를 일으킬* 수 있습니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-ZERO-DAMAGED-PAGES"></a>`zero_damaged_pages` (`boolean`)
:   손상된 페이지 헤더가 감지되면 일반적으로 PostgreSQL이 오류를 보고하고 현재 트랜잭션을 중단합니다. `zero_damaged_pages`를 on으로 설정하면 시스템은 대신 경고를 보고하고, 메모리에서 손상된 페이지를 0으로 채운 다음 처리를 계속합니다. 이 동작은 *데이터를 파괴합니다*. 즉 손상된 페이지의 모든 행이 사라집니다. 하지만 오류를 지나쳐 테이블에 있을 수 있는 손상되지 않은 페이지에서 행을 가져올 수 있습니다. 하드웨어나 소프트웨어 오류로 손상이 발생했을 때 데이터를 복구하는 데 유용합니다. 일반적으로 테이블의 손상된 페이지에서 데이터를 복구할 희망을 포기하기 전에는 이를 켜지 않아야 합니다. 0으로 채운 페이지는 디스크에 강제로 기록되지 않으므로, 이 매개변수를 다시 끄기 전에 테이블이나 인덱스를 다시 생성하는 것이 좋습니다. 기본 설정은 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-IGNORE-INVALID-PAGES"></a>`ignore_invalid_pages` (`boolean`)
:   `off`(기본값)로 설정하면, 복구 중에 유효하지 않은 페이지에 대한 참조가 있는 WAL 레코드가 감지되었을 때 PostgreSQL이 PANIC 수준의 오류를 발생시키고 복구를 중단합니다. `ignore_invalid_pages`를 `on`으로 설정하면 시스템이 WAL 레코드의 유효하지 않은 페이지 참조를 무시하고(하지만 여전히 경고를 보고함) 복구를 계속합니다. 이 동작은 *충돌이나 데이터 손실을 일으키거나, 손상을 전파하거나 숨기거나, 그 밖의 심각한 문제를 일으킬* 수 있습니다. 하지만 PANIC 수준의 오류를 지나쳐 복구를 완료하고 서버를 시작하게 할 수도 있습니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. 복구 중이거나 대기 모드일 때만 효과가 있습니다.

<a id="GUC-JIT-DEBUGGING-SUPPORT"></a>`jit_debugging_support` (`boolean`)
:   LLVM에 필요한 기능이 있으면 생성된 함수를 GDB에 등록합니다. 그러면 디버깅이 쉬워집니다. 기본 설정은 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 세션을 시작할 때 이 매개변수를 변경할 수 있으며, 세션 안에서는 전혀 변경할 수 없습니다.

<a id="GUC-JIT-DUMP-BITCODE"></a>`jit_dump_bitcode` (`boolean`)
:   생성된 LLVM IR을 [data_directory](runtime-config-file-locations.md#GUC-DATA-DIRECTORY) 안의 파일 시스템에 기록합니다. JIT 구현의 내부를 다루는 작업에만 유용합니다. 기본 설정은 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-JIT-EXPRESSIONS"></a>`jit_expressions` (`boolean`)
:   JIT 컴파일이 활성화되었을 때 표현식을 JIT 컴파일할지 결정합니다([30.2절](jit-decision.md) 참고). 기본값은 `on`입니다.

<a id="GUC-JIT-PROFILING-SUPPORT"></a>`jit_profiling_support` (`boolean`)
:   LLVM에 필요한 기능이 있으면 perf가 JIT으로 생성된 함수를 프로파일링하는 데 필요한 데이터를 내보냅니다. 이는 `~/.debug/jit/`에 파일을 기록하며, 원할 때 정리하는 것은 사용자의 책임입니다. 기본 설정은 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 세션을 시작할 때 이 매개변수를 변경할 수 있으며, 세션 안에서는 전혀 변경할 수 없습니다.

<a id="GUC-JIT-TUPLE-DEFORMING"></a>`jit_tuple_deforming` (`boolean`)
:   JIT 컴파일이 활성화되었을 때 튜플 변형(deforming)을 JIT 컴파일할지 결정합니다([30.2절](jit-decision.md) 참고). 기본값은 `on`입니다.

<a id="GUC-REMOVE-TEMP-FILES-AFTER-CRASH"></a>`remove_temp_files_after_crash` (`boolean`)
:   기본값인 `on`으로 설정하면 PostgreSQL은 백엔드 충돌 후 임시 파일을 자동으로 제거합니다. 비활성화하면 파일이 유지되어 예를 들어 디버깅에 사용할 수 있습니다. 하지만 충돌이 반복되면 쓸모없는 파일이 쌓일 수 있습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SEND-ABORT-FOR-CRASH"></a>`send_abort_for_crash` (`boolean`)
:   기본적으로 백엔드 충돌 후 postmaster는 남은 자식 프로세스에 SIGQUIT 신호를 보내 중지시키며, 이를 통해 자식 프로세스는 어느 정도 정상적으로 종료할 수 있습니다. 이 옵션을 `on`으로 설정하면 대신 SIGABRT를 보냅니다. 그러면 일반적으로 이런 자식 프로세스마다 코어 덤프 파일이 만들어집니다. 충돌 후 다른 프로세스의 상태를 조사할 때 편리할 수 있습니다. 충돌이 반복되면 많은 디스크 공간을 소비할 수도 있으므로, 주의 깊게 모니터링하지 않는 시스템에서는 활성화하지 마세요. 코어 파일을 자동으로 정리하는 기능은 없다는 점에 주의하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SEND-ABORT-FOR-KILL"></a>`send_abort_for_kill` (`boolean`)
:   기본적으로 SIGQUIT로 자식 프로세스를 중지하려고 시도한 후 postmaster는 5초를 기다린 다음 SIGKILL을 보내 즉시 강제로 종료합니다. 이 옵션을 `on`으로 설정하면 SIGKILL 대신 SIGABRT를 보냅니다. 그러면 일반적으로 이런 자식 프로세스마다 코어 덤프 파일이 만들어집니다. "멈춘" 자식 프로세스의 상태를 조사할 때 편리할 수 있습니다. 충돌이 반복되면 많은 디스크 공간을 소비할 수도 있으므로, 주의 깊게 모니터링하지 않는 시스템에서는 활성화하지 마세요. 코어 파일을 자동으로 정리하는 기능은 없다는 점에 주의하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-DEBUG-LOGICAL-REPLICATION-STREAMING"></a>`debug_logical_replication_streaming` (`enum`)
:   허용되는 값은 `buffered`와 `immediate`입니다. 기본값은 `buffered`입니다. 이 매개변수는 큰 트랜잭션의 논리적 디코딩과 복제를 테스트하는 데 사용하기 위한 것입니다. `debug_logical_replication_streaming`의 효과는 발행자와 구독자에서 다릅니다.

    발행자 측에서 `debug_logical_replication_streaming`은 논리적 디코딩에서 변경 사항을 즉시 스트리밍하거나 직렬화할 수 있게 합니다. `immediate`로 설정하면 [`CREATE SUBSCRIPTION`](sql-createsubscription.md)의 [`streaming`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-STREAMING) 옵션이 활성화된 경우 각 변경 사항을 스트리밍하고, 그렇지 않으면 각 변경 사항을 직렬화합니다. `buffered`로 설정하면 `logical_decoding_work_mem`에 도달했을 때 디코딩이 변경 사항을 스트리밍하거나 직렬화합니다.

    구독자 측에서 `streaming` 옵션이 `parallel`로 설정되어 있으면, `debug_logical_replication_streaming`을 사용하여 리더 적용 워커가 변경 사항을 공유 메모리 큐로 보내거나 모든 변경 사항을 파일로 직렬화하도록 지시할 수 있습니다. `buffered`로 설정하면 리더는 공유 메모리 큐를 통해 병렬 적용 워커에 변경 사항을 보냅니다. `immediate`로 설정하면 리더는 모든 변경 사항을 파일로 직렬화하고, 트랜잭션이 끝날 때 병렬 적용 워커가 이를 읽어 적용하도록 알립니다.
