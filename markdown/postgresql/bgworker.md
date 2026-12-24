<!-- 원문: https://www.postgresql.org/docs/19/bgworker.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 46장. 백그라운드 워커 프로세스 {#BGWORKER}

PostgreSQL은 사용자가 제공한 코드를 별도의 프로세스에서 실행하도록 확장할 수 있습니다. 이런 프로세스는 `postgres`가 시작, 중지, 모니터링하므로 서버의 상태와 긴밀하게 연결된 수명을 가질 수 있습니다. 이 프로세스들은 PostgreSQL의 공유 메모리 영역에 연결되며, 내부적으로 데이터베이스에 접속하는 옵션이 있습니다. 일반적인 클라이언트 접속 서버 프로세스처럼 여러 트랜잭션을 차례로 실행할 수도 있습니다. 또한 libpq에 링크하여 서버에 접속하고 일반 클라이언트 애플리케이션처럼 동작할 수 있습니다.

!!! warning "Warning"

    백그라운드 워커 프로세스는 `C` 언어로 작성되어 데이터에 제한 없이 접근할 수 있으므로, 사용할 때 상당한 견고성 및 보안 위험이 있습니다. 백그라운드 워커 프로세스가 포함된 모듈을 활성화하려는 관리자는 극도로 주의해야 합니다. 신중하게 감사한 모듈만 백그라운드 워커 프로세스를 실행하도록 허용해야 합니다.

백그라운드 워커는 `shared_preload_libraries`에 모듈 이름을 포함하여 PostgreSQL이 시작될 때 초기화할 수 있습니다. 백그라운드 워커를 실행하려는 모듈은 `_PG_init()` 함수에서 `RegisterBackgroundWorker(BackgroundWorker *worker)`를 호출하여 워커를 등록할 수 있습니다. 시스템이 기동되어 실행 중인 후에도 `RegisterDynamicBackgroundWorker(BackgroundWorker *worker, BackgroundWorkerHandle **handle)`를 호출하여 백그라운드 워커를 시작할 수 있습니다. postmaster 프로세스 안에서만 호출할 수 있는 `RegisterBackgroundWorker`와 달리, `RegisterDynamicBackgroundWorker`는 일반 백엔드나 다른 백그라운드 워커에서 호출해야 합니다.

구조체 `BackgroundWorker`는 다음과 같이 정의됩니다.

```text
typedef void (*bgworker_main_type)(Datum main_arg);
typedef struct BackgroundWorker
{
    char        bgw_name[BGW_MAXLEN];
    char        bgw_type[BGW_MAXLEN];
    int         bgw_flags;
    BgWorkerStartTime bgw_start_time;
    int         bgw_restart_time;       /* in seconds, or BGW_NEVER_RESTART */
    char        bgw_library_name[MAXPGPATH];
    char        bgw_function_name[BGW_MAXLEN];
    Datum       bgw_main_arg;
    char        bgw_extra[BGW_EXTRALEN];
    pid_t       bgw_notify_pid;
} BackgroundWorker;
```

`bgw_name`과 `bgw_type`은 로그 메시지, 프로세스 목록 및 비슷한 맥락에서 사용할 문자열입니다. `bgw_type`은 같은 유형의 모든 백그라운드 워커에서 같아야 합니다. 그러면 예를 들어 프로세스 목록에서 그런 워커를 묶을 수 있습니다. 반면 `bgw_name`에는 특정 프로세스에 관한 추가 정보가 들어 있을 수 있습니다. (보통 `bgw_name` 문자열에는 어떤 식으로든 유형이 들어 있지만, 엄격하게 요구되지는 않습니다.)

`bgw_flags`는 모듈이 원하는 기능을 나타내는, 비트 단위 OR로 결합한 비트 마스크입니다. 가능한 값은 다음과 같습니다.

`BGWORKER_SHMEM_ACCESS`
:   공유 메모리 접근을 요청합니다. 이 플래그는 필수입니다.

`BGWORKER_BACKEND_DATABASE_CONNECTION`
:   나중에 트랜잭션과 쿼리를 실행할 수 있는 데이터베이스 접속을 맺는 기능을 요청합니다. `BGWORKER_BACKEND_DATABASE_CONNECTION`을 사용하여 데이터베이스에 접속하는 백그라운드 워커는 `BGWORKER_SHMEM_ACCESS`를 사용하여 공유 메모리에도 연결해야 하며, 그렇지 않으면 워커 시작이 실패합니다.

`BGWORKER_INTERRUPTIBLE`
:   접속한 데이터베이스가 삭제되거나, 이름이 바뀌거나, 다른 테이블스페이스로 이동되거나, `CREATE DATABASE`의 템플릿으로 사용될 때 백그라운드 워커를 종료하도록 요청합니다. 구체적으로는 다음 명령 중 하나가 워커의 데이터베이스에 영향을 줄 때 종료 신호가 전송됩니다.

    -   `DROP DATABASE`

    -   `ALTER DATABASE RENAME TO`

    -   `ALTER DATABASE SET TABLESPACE`

    -   `CREATE DATABASE`

    그러면 워커는 다른 종료 후와 마찬가지로 종료 코드와 `bgw_restart_time`에 따라 재시작되거나 등록이 해제됩니다. `BGWORKER_SHMEM_ACCESS`와 `BGWORKER_BACKEND_DATABASE_CONNECTION`이 모두 필요합니다.

`bgw_start_time`은 `postgres`가 프로세스를 시작해야 하는 서버 상태입니다. `BgWorkerStart_PostmasterStart`(`postgres` 자체가 자신의 초기화를 마치자마자 시작합니다. 이를 요청하는 프로세스는 데이터베이스에 접속할 수 없습니다), `BgWorkerStart_ConsistentState`(핫 스탠바이에서 일관된 상태에 도달하자마자 시작하여, 프로세스가 데이터베이스에 접속하고 읽기 전용 쿼리를 실행할 수 있게 합니다), `BgWorkerStart_RecoveryFinished`(시스템이 정상적인 읽기-쓰기 상태에 들어가자마자 시작합니다) 중 하나일 수 있습니다. 핫 스탠바이가 아닌 서버에서는 마지막 두 값이 동등하다는 점에 유의하세요. 이 설정은 프로세스를 언제 시작할지만 나타낸다는 점에도 유의하세요. 다른 상태에 도달해도 프로세스는 중지되지 않습니다.

`bgw_restart_time`은 프로세스가 크래시된 경우 `postgres`가 프로세스를 재시작하기 전에 기다려야 하는 간격(초)입니다. 임의의 양수 값이거나, 크래시된 경우 프로세스를 재시작하지 않음을 나타내는 `BGW_NEVER_RESTART`일 수 있습니다.

`bgw_library_name`은 백그라운드 워커의 초기 진입점을 찾을 라이브러리의 이름입니다. 이름을 지정한 라이브러리는 워커 프로세스가 동적으로 로드하며, `bgw_function_name`은 호출할 함수를 식별하는 데 사용됩니다. 코어 코드의 함수를 호출하는 경우 이를 `"postgres"`로 설정해야 합니다.

`bgw_function_name`은 새 백그라운드 워커의 초기 진입점으로 사용할 함수의 이름입니다. 이 함수가 동적으로 로드되는 라이브러리에 있으면 `PGDLLEXPORT`로 표시해야 합니다(그리고 `static`이 아니어야 합니다).

`bgw_main_arg`는 백그라운드 워커 메인 함수에 대한 `Datum` 인수입니다. 이 메인 함수는 `Datum` 타입의 단일 인수를 받고 `void`를 반환해야 합니다. `bgw_main_arg`가 그 인수로 전달됩니다. 또한 전역 변수 `MyBgworkerEntry`는 등록할 때 전달한 `BackgroundWorker` 구조체의 사본을 가리킵니다. 워커에서 이 구조체를 조사하는 것이 도움이 될 수 있습니다.

Windows(그리고 `EXEC_BACKEND`가 정의된 다른 모든 곳)나 동적 백그라운드 워커에서는 `Datum`을 참조로 전달하는 것이 안전하지 않으며, 값으로만 전달해야 합니다. 인수가 필요하면 int32나 다른 작은 값을 전달하고, 이를 공유 메모리에 할당한 배열의 인덱스로 사용하는 것이 가장 안전합니다. `cstring`이나 `text`와 같은 값을 전달하면 새 백그라운드 워커 프로세스에서 포인터가 유효하지 않습니다.

`bgw_extra`에는 백그라운드 워커에 전달할 추가 데이터가 들어 있을 수 있습니다. `bgw_main_arg`와 달리 이 데이터는 워커의 메인 함수에 인수로 전달되지 않지만, 위에서 설명한 대로 `MyBgworkerEntry`를 통해 접근할 수 있습니다.

`bgw_notify_pid`는 프로세스가 시작되거나 종료될 때 postmaster가 `SIGUSR1`을 보내야 하는 PostgreSQL 백엔드 프로세스의 PID입니다. postmaster 시작 시점에 등록하는 워커이거나, 워커를 등록하는 백엔드가 워커의 시작을 기다리고 싶지 않을 때는 0이어야 합니다. 그렇지 않으면 `MyProcPid`로 초기화해야 합니다.

실행된 후 프로세스는 `BackgroundWorkerInitializeConnection(char *dbname, char *username, uint32 flags)`나 `BackgroundWorkerInitializeConnectionByOid(Oid dboid, Oid useroid, uint32 flags)`를 호출하여 데이터베이스에 접속할 수 있습니다. 이를 통해 프로세스는 `SPI` 인터페이스를 사용하여 트랜잭션과 쿼리를 실행할 수 있습니다. `dbname`이 NULL이거나 `dboid`가 `InvalidOid`이면, 세션은 특정 데이터베이스에 접속하지 않지만 공유 카탈로그에는 접근할 수 있습니다. `username`이 NULL이거나 `useroid`가 `InvalidOid`이면, 프로세스는 `initdb` 중에 생성된 슈퍼유저로 실행됩니다. `flags`로 `BGWORKER_BYPASS_ALLOWCONN`을 지정하면, 사용자 접속을 허용하지 않는 데이터베이스에 대한 접속 제한을 우회할 수 있습니다. `flags`로 `BGWORKER_BYPASS_ROLELOGINCHECK`를 지정하면, 데이터베이스에 접속하는 데 사용하는 역할에 대한 로그인 검사를 우회할 수 있습니다. 백그라운드 워커는 이 두 함수 중 하나만, 그것도 한 번만 호출할 수 있습니다. 데이터베이스를 전환할 수는 없습니다.

제대로 동작하는 백그라운드 워커는 postmaster가 자식 프로세스를 제어하는 데 사용하는 표준 신호에 신속하게 반응해야 합니다. 신호는 제어가 백그라운드 워커의 메인 함수에 도달할 때 처음에는 차단되어 있으며, 메인 함수가 차단을 해제해야 합니다. 이는 필요한 경우 프로세스가 신호 핸들러를 사용자 정의할 수 있게 하기 위한 것입니다. 새 프로세스에서 신호는 `BackgroundWorkerUnblockSignals`를 호출하여 차단 해제하고, `BackgroundWorkerBlockSignals`를 호출하여 차단할 수 있습니다.

기본 신호 핸들러는 나중에 `CHECK_FOR_INTERRUPTS()`가 처리하는 인터럽트 플래그를 설정하기만 합니다. 백그라운드 워커가 시스템이 제때 종료되는 것을 막지 않도록, 오래 실행되는 모든 루프에서 `CHECK_FOR_INTERRUPTS()`를 호출해야 합니다.

백그라운드 워커의 `bgw_restart_time`이 `BGW_NEVER_RESTART`로 구성되어 있거나, 워커가 종료 코드 0으로 종료하거나 `TerminateBackgroundWorker`에 의해 종료되면, 종료할 때 postmaster가 자동으로 등록을 해제합니다. 그렇지 않으면 `bgw_restart_time`으로 구성한 시간이 지난 후 재시작되며, 백엔드 실패로 postmaster가 클러스터를 다시 초기화하는 경우에는 즉시 재시작됩니다. 일시적으로만 실행을 중단해야 하는 백엔드는 종료하는 대신 인터럽트할 수 있는 sleep을 사용해야 합니다. 이는 `WaitLatch()`를 호출하여 수행할 수 있습니다. 이 함수를 호출할 때는 `WL_POSTMASTER_DEATH` 플래그를 설정하고, `postgres` 자체가 종료된 비상 상황에서 신속하게 종료하도록 반환 코드를 확인하세요.

`RegisterDynamicBackgroundWorker` 함수를 사용하여 백그라운드 워커를 등록하면, 등록을 수행하는 백엔드가 워커의 상태에 관한 정보를 얻을 수 있습니다. 그렇게 하려는 백엔드는 `RegisterDynamicBackgroundWorker`의 두 번째 인수로 `BackgroundWorkerHandle *`의 주소를 전달해야 합니다. 워커가 성공적으로 등록되면 이 포인터는 불투명한 핸들로 초기화되며, 이후 `GetBackgroundWorkerPid(BackgroundWorkerHandle *, pid_t *)`나 `TerminateBackgroundWorker(BackgroundWorkerHandle *)`에 전달할 수 있습니다. `GetBackgroundWorkerPid`는 워커의 상태를 폴링하는 데 사용할 수 있습니다. 반환 값 `BGWH_NOT_YET_STARTED`는 postmaster가 아직 워커를 시작하지 않았음을, `BGWH_STOPPED`는 시작되었지만 더 이상 실행 중이 아님을, `BGWH_STARTED`는 현재 실행 중임을 나타냅니다. 이 마지막 경우에는 두 번째 인수를 통해 PID도 반환됩니다. `TerminateBackgroundWorker`는 워커가 실행 중이면 postmaster가 워커에 `SIGTERM`을 보내고, 실행이 끝나는 즉시 등록을 해제하게 합니다.

경우에 따라 백그라운드 워커를 등록하는 프로세스가 워커의 시작을 기다리고 싶을 수 있습니다. 이는 `bgw_notify_pid`를 `MyProcPid`로 초기화한 다음, 등록할 때 얻은 `BackgroundWorkerHandle *`를 `WaitForBackgroundWorkerStartup(BackgroundWorkerHandle *handle, pid_t *)` 함수에 전달하여 수행할 수 있습니다. 이 함수는 postmaster가 백그라운드 워커를 시작하려고 시도할 때까지, 또는 postmaster가 죽을 때까지 블록합니다. 백그라운드 워커가 실행 중이면 반환 값은 `BGWH_STARTED`이며 PID가 제공된 주소에 기록됩니다. 그렇지 않으면 반환 값은 `BGWH_STOPPED`나 `BGWH_POSTMASTER_DIED`입니다.

프로세스는 `WaitForBackgroundWorkerShutdown(BackgroundWorkerHandle *handle)` 함수를 사용하고 등록할 때 얻은 `BackgroundWorkerHandle *`를 전달하여 백그라운드 워커의 종료를 기다릴 수도 있습니다. 이 함수는 백그라운드 워커가 종료하거나 postmaster가 죽을 때까지 블록합니다. 백그라운드 워커가 종료하면 반환 값은 `BGWH_STOPPED`이고, postmaster가 죽으면 `BGWH_POSTMASTER_DIED`를 반환합니다.

백그라운드 워커는 SPI를 통해 `NOTIFY` 명령을 사용하거나 `Async_Notify()`를 직접 사용하여 비동기 알림 메시지를 보낼 수 있습니다. 이런 알림은 트랜잭션 커밋 시 전송됩니다. 워커가 그런 알림을 소비하기 위한 기반 구조가 없으므로, 백그라운드 워커는 `LISTEN` 명령으로 비동기 알림을 받도록 등록하지 말아야 합니다.

`src/test/modules/worker_spi` 모듈에는 몇 가지 유용한 기법을 보여 주는, 동작하는 예가 들어 있습니다.

등록된 백그라운드 워커의 최대 개수는 [max_worker_processes](runtime-config-resource.md#GUC-MAX-WORKER-PROCESSES)로 제한됩니다.
