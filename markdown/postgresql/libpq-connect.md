<!-- 원문: https://www.postgresql.org/docs/19/libpq-connect.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.1. 데이터베이스 접속 제어 함수 {#LIBPQ-CONNECT}

다음 함수는 PostgreSQL 백엔드 서버에 대한 연결을 맺는 것을 다룹니다. 애플리케이션 프로그램은 여러 백엔드 연결을 동시에 열어 둘 수 있습니다. (그렇게 하는 한 가지 이유는 둘 이상의 데이터베이스에 접근하기 위해서입니다.) 각 연결은 `PGconn` 객체로 표현되며, 이 객체는 [`PQconnectdb`](#LIBPQ-PQCONNECTDB), [`PQconnectdbParams`](#LIBPQ-PQCONNECTDBPARAMS), [`PQsetdbLogin`](#LIBPQ-PQSETDBLOGIN) 함수에서 얻습니다. `PGconn` 객체를 할당할 메모리조차 부족한 경우가 아니라면 이 함수들은 항상 널이 아닌 객체 포인터를 반환한다는 점에 유의하세요. 연결 객체를 통해 쿼리를 보내기 전에 [`PQstatus`](libpq-status.md#LIBPQ-PQSTATUS) 함수를 호출하여 연결이 성공했는지 반환 값을 확인해야 합니다.

!!! warning "Warning"

    신뢰할 수 없는 사용자가 [안전한 스키마 사용 패턴](ddl-schemas.md#DDL-SCHEMAS-PATTERNS)을 채택하지 않은 데이터베이스에 접근할 수 있으면, 누구나 쓸 수 있는 스키마를 `search_path`에서 제거하는 것으로 각 세션을 시작하세요. 매개변수 키워드 `options`를 `-csearch_path=` 값으로 설정할 수 있습니다. 또는 연결한 뒤에 `PQexec(conn, "SELECT pg_catalog.set_config('search_path', '', false)")`를 실행할 수 있습니다. 이 고려 사항은 libpq에만 해당하는 것이 아니라 임의의 SQL 명령을 실행하는 모든 인터페이스에 적용됩니다.

!!! warning "Warning"

    Unix에서 열려 있는 libpq 연결이 있는 프로세스를 포크하면, 부모 프로세스와 자식 프로세스가 같은 소켓과 운영 체제 리소스를 공유하기 때문에 예측할 수 없는 결과가 발생할 수 있습니다. 이런 이유로 그러한 사용은 권장하지 않습니다. 다만 자식 프로세스에서 `exec`를 수행하여 새 실행 파일을 로드하는 것은 안전합니다.

<a id="LIBPQ-PQCONNECTDBPARAMS"></a>`PQconnectdbParams`
:   데이터베이스 서버에 대한 새 연결을 만듭니다.

    ```text
    PGconn *PQconnectdbParams(const char * const *keywords,
                              const char * const *values,
                              int expand_dbname);
    ```

    이 함수는 `NULL`로 끝나는 두 배열에서 가져온 매개변수를 사용하여 새 데이터베이스 연결을 엽니다. 첫 번째인 `keywords`는 문자열의 배열로 정의되며 각 문자열이 키워드입니다. 두 번째인 `values`는 각 키워드의 값을 제공합니다. 아래의 [`PQsetdbLogin`](#LIBPQ-PQSETDBLOGIN)과 달리 함수 시그니처를 바꾸지 않고도 매개변수 집합을 확장할 수 있으므로, 새로운 애플리케이션 프로그래밍에는 이 함수(또는 이에 대응하는 비차단 함수인 [`PQconnectStartParams`](#LIBPQ-PQCONNECTSTARTPARAMS)와 `PQconnectPoll`)를 사용하는 것이 좋습니다.

    현재 인식되는 매개변수 키워드는 [32.1.2절](#LIBPQ-PARAMKEYWORDS)에 나열되어 있습니다.

    전달하는 배열은 비어 있어도 되며(모든 매개변수에 기본값을 사용), 하나 이상의 매개변수 설정이 들어 있어도 됩니다. 두 배열의 길이는 일치해야 합니다. `keywords` 배열의 첫 번째 `NULL` 항목에서 처리가 중지됩니다. 또한 `NULL`이 아닌 `keywords` 항목과 연관된 `values` 항목이 `NULL`이거나 빈 문자열이면, 그 항목은 무시되고 배열 항목의 다음 쌍으로 처리가 계속됩니다.

    `expand_dbname`이 0이 아니면 첫 번째 `dbname` 키워드의 값이 *연결 문자열*인지 검사합니다. 연결 문자열이면 문자열에서 추출한 개별 연결 매개변수로 "확장"됩니다. 값에 등호(`=`)가 들어 있거나 값이 URI 스킴 지정자로 시작하면, 단순한 데이터베이스 이름이 아니라 연결 문자열로 간주합니다. (연결 문자열 형식에 관한 자세한 내용은 [32.1.1절](#LIBPQ-CONNSTRING)에 나옵니다.) 첫 번째로 나타나는 `dbname`만 이런 방식으로 처리됩니다. 이후의 `dbname` 매개변수는 모두 일반 데이터베이스 이름으로 처리됩니다.

    일반적으로 매개변수 배열은 처음부터 끝까지 처리됩니다. 키워드가 반복되면 (`NULL`이 아니고 비어 있지 않은) 마지막 값이 사용됩니다. 이 규칙은 특히 연결 문자열에서 발견된 키워드가 `keywords` 배열에 나타나는 키워드와 충돌할 때 적용됩니다. 따라서 프로그래머는 배열 항목이 연결 문자열에서 가져온 값을 재정의할지, 아니면 그 값으로 재정의될지를 결정할 수 있습니다. 확장된 `dbname` 항목 앞에 나타나는 배열 항목은 연결 문자열의 필드로 재정의될 수 있고, 그 필드는 다시 `dbname` 뒤에 나타나는 배열 항목으로 재정의됩니다(하지만 이 경우에도 그 항목이 비어 있지 않은 값을 제공할 때만 그렇습니다).

    모든 배열 항목과 확장된 연결 문자열을 처리한 뒤에도 설정되지 않은 연결 매개변수는 기본값으로 채워집니다. 설정되지 않은 매개변수에 해당하는 환경 변수([32.15절](libpq-envars.md) 참고)가 설정되어 있으면 그 값을 사용합니다. 환경 변수도 설정되어 있지 않으면 매개변수의 내장 기본값을 사용합니다.

<a id="LIBPQ-PQCONNECTDB"></a>`PQconnectdb`
:   데이터베이스 서버에 대한 새 연결을 만듭니다.

    ```text
    PGconn *PQconnectdb(const char *conninfo);
    ```

    이 함수는 문자열 `conninfo`에서 가져온 매개변수를 사용하여 새 데이터베이스 연결을 엽니다.

    전달하는 문자열은 비어 있어도 되고(모든 매개변수에 기본값을 사용), 공백으로 구분된 하나 이상의 매개변수 설정이 들어 있어도 되며, URI가 들어 있어도 됩니다. 자세한 내용은 [32.1.1절](#LIBPQ-CONNSTRING)을 참고하세요.

<a id="LIBPQ-PQSETDBLOGIN"></a>`PQsetdbLogin`
:   데이터베이스 서버에 대한 새 연결을 만듭니다.

    ```text
    PGconn *PQsetdbLogin(const char *pghost,
                         const char *pgport,
                         const char *pgoptions,
                         const char *pgtty,
                         const char *dbName,
                         const char *login,
                         const char *pwd);
    ```

    이는 매개변수 집합이 고정된 [`PQconnectdb`](#LIBPQ-PQCONNECTDB)의 이전 함수입니다. 빠진 매개변수가 항상 기본값을 갖는다는 점을 제외하면 기능이 같습니다. 고정된 매개변수 중 기본값을 사용할 것에는 `NULL`이나 빈 문자열을 쓰세요.

    `dbName`에 `=` 기호가 들어 있거나 유효한 연결 URI 접두사가 있으면, [`PQconnectdb`](#LIBPQ-PQCONNECTDB)에 전달된 것과 정확히 같은 방식으로 `conninfo` 문자열로 취급한 다음, 나머지 매개변수를 [`PQconnectdbParams`](#LIBPQ-PQCONNECTDBPARAMS)에 지정된 대로 적용합니다.

    `pgtty`는 더 이상 사용되지 않으며 전달하는 모든 값은 무시됩니다.

<a id="LIBPQ-PQSETDB"></a>`PQsetdb`
:   데이터베이스 서버에 대한 새 연결을 만듭니다.

    ```text
    PGconn *PQsetdb(char *pghost,
                    char *pgport,
                    char *pgoptions,
                    char *pgtty,
                    char *dbName);
    ```

    이는 `login`과 `pwd` 매개변수에 널 포인터를 전달하여 [`PQsetdbLogin`](#LIBPQ-PQSETDBLOGIN)을 호출하는 매크로입니다. 아주 오래된 프로그램과의 하위 호환성을 위해 제공됩니다.

<a id="LIBPQ-PQCONNECTSTARTPARAMS"></a>`PQconnectStartParams`
`PQconnectStart`
`PQconnectPoll`<a id="LIBPQ-PQCONNECTPOLL"></a>
:   비차단 방식으로 데이터베이스 서버에 대한 연결을 만듭니다.

    ```text
    PGconn *PQconnectStartParams(const char * const *keywords,
                                 const char * const *values,
                                 int expand_dbname);

    PGconn *PQconnectStart(const char *conninfo);

    PostgresPollingStatusType PQconnectPoll(PGconn *conn);
    ```

    이 세 함수는 데이터베이스 서버에 대한 연결을 열면서 애플리케이션의 실행 스레드가 원격 I/O에서 차단되지 않게 하는 데 사용합니다. 이 방식의 요점은 I/O가 완료되기를 기다리는 일이 [`PQconnectdbParams`](#LIBPQ-PQCONNECTDBPARAMS)나 [`PQconnectdb`](#LIBPQ-PQCONNECTDB) 내부가 아니라 애플리케이션의 메인 루프에서 일어날 수 있으므로, 애플리케이션이 이 작업을 다른 활동과 병렬로 관리할 수 있다는 것입니다.

    [`PQconnectStartParams`](#LIBPQ-PQCONNECTSTARTPARAMS)를 사용하면, 위에서 [`PQconnectdbParams`](#LIBPQ-PQCONNECTDBPARAMS)에 대해 설명한 것처럼 `keywords`와 `values` 배열에서 가져온 매개변수를 사용하고 `expand_dbname`의 제어를 받아 데이터베이스 연결을 만듭니다.

    `PQconnectStart`를 사용하면, 위에서 [`PQconnectdb`](#LIBPQ-PQCONNECTDB)에 대해 설명한 것처럼 문자열 `conninfo`에서 가져온 매개변수를 사용하여 데이터베이스 연결을 만듭니다.

    여러 가지 제한 사항을 충족하기만 하면 [`PQconnectStartParams`](#LIBPQ-PQCONNECTSTARTPARAMS), `PQconnectStart`, `PQconnectPoll`은 모두 차단되지 않습니다.

    -   DNS 쿼리가 수행되지 않도록 `hostaddr` 매개변수를 적절히 사용해야 합니다. 자세한 내용은 [32.1.2절](#LIBPQ-PARAMKEYWORDS)에 있는 이 매개변수의 문서를 참고하세요.

    -   [`PQtrace`](libpq-control.md#LIBPQ-PQTRACE)를 호출하면 추적 내용을 쓰는 스트림 객체가 차단되지 않도록 하세요.

    -   아래에서 설명하는 것처럼 `PQconnectPoll`을 호출하기 전에 소켓이 적절한 상태에 있는지 확인해야 합니다.

    비차단 연결 요청을 시작하려면 `PQconnectStart`나 [`PQconnectStartParams`](#LIBPQ-PQCONNECTSTARTPARAMS)를 호출합니다. 결과가 널이면 libpq가 새 `PGconn` 구조체를 할당하지 못한 것입니다. 그렇지 않으면 유효한 `PGconn` 포인터가 반환됩니다(하지만 아직 데이터베이스에 대한 유효한 연결을 나타내지는 않습니다). 다음으로 `PQstatus(conn)`을 호출합니다. 결과가 `CONNECTION_BAD`이면 연결 시도가 이미 실패한 것이며, 일반적으로 유효하지 않은 연결 매개변수 때문입니다.

    `PQconnectStart`나 [`PQconnectStartParams`](#LIBPQ-PQCONNECTSTARTPARAMS)가 성공하면, 다음 단계는 libpq가 연결 절차를 진행할 수 있도록 libpq를 폴링하는 것입니다. `PQsocket(conn)`을 사용하여 데이터베이스 연결의 기반이 되는 소켓의 디스크립터를 얻습니다. (주의: `PQconnectPoll` 호출 사이에 소켓이 그대로 유지된다고 가정하지 마세요.) 다음과 같이 반복합니다. `PQconnectPoll(conn)`이 마지막으로 `PGRES_POLLING_READING`을 반환했으면 (`select()`, `poll()` 또는 비슷한 시스템 함수가 나타내는 대로) 소켓을 읽을 준비가 될 때까지 기다립니다. 시스템에서 사용할 수 있으면 `PQsocketPoll`이 `select(2)`나 `poll(2)`의 설정을 추상화하여 반복되는 코드를 줄이는 데 도움이 될 수 있다는 점에 유의하세요. 그런 다음 `PQconnectPoll(conn)`을 다시 호출합니다. 반대로 `PQconnectPoll(conn)`이 마지막으로 `PGRES_POLLING_WRITING`을 반환했으면 소켓에 쓸 준비가 될 때까지 기다린 다음 `PQconnectPoll(conn)`을 다시 호출합니다. 첫 번째 반복에서는, 즉 아직 `PQconnectPoll`을 호출하지 않았으면 마지막으로 `PGRES_POLLING_WRITING`을 반환한 것처럼 동작합니다. `PQconnectPoll(conn)`이 연결 절차가 실패했음을 나타내는 `PGRES_POLLING_FAILED`나 연결이 성공적으로 맺어졌음을 나타내는 `PGRES_POLLING_OK`를 반환할 때까지 이 루프를 계속합니다.

    연결하는 동안 언제든지 [`PQstatus`](libpq-status.md#LIBPQ-PQSTATUS)를 호출하여 연결 상태를 확인할 수 있습니다. 이 호출이 `CONNECTION_BAD`를 반환하면 연결 절차가 실패한 것이고, `CONNECTION_OK`를 반환하면 연결이 준비된 것입니다. 이 두 상태는 위에서 설명한 `PQconnectPoll`의 반환 값으로도 똑같이 감지할 수 있습니다. 비동기 연결 절차 중에는(그리고 그동안에만) 다른 상태도 발생할 수 있습니다. 이들은 연결 절차의 현재 단계를 나타내며, 예를 들어 사용자에게 피드백을 제공하는 데 유용할 수 있습니다. 이 상태는 다음과 같습니다.

    <a id="LIBPQ-CONNECTION-STARTED"></a>`CONNECTION_STARTED`
    :   연결이 맺어지기를 기다리는 중입니다.

    <a id="LIBPQ-CONNECTION-MADE"></a>`CONNECTION_MADE`
    :   연결이 정상이며, 보내기를 기다리는 중입니다.

    <a id="LIBPQ-CONNECTION-AWAITING-RESPONSE"></a>`CONNECTION_AWAITING_RESPONSE`
    :   서버의 응답을 기다리는 중입니다.

    <a id="LIBPQ-CONNECTION-AUTH-OK"></a>`CONNECTION_AUTH_OK`
    :   인증을 받았으며, 백엔드 시작이 끝나기를 기다리는 중입니다.

    <a id="LIBPQ-CONNECTION-SSL-STARTUP"></a>`CONNECTION_SSL_STARTUP`
    :   SSL 암호화를 협상하는 중입니다.

    <a id="LIBPQ-CONNECTION-GSS-STARTUP"></a>`CONNECTION_GSS_STARTUP`
    :   GSS 암호화를 협상하는 중입니다.

    <a id="LIBPQ-CONNECTION-CHECK-WRITABLE"></a>`CONNECTION_CHECK_WRITABLE`
    :   연결이 쓰기 트랜잭션을 처리할 수 있는지 확인하는 중입니다.

    <a id="LIBPQ-CONNECTION-CHECK-STANDBY"></a>`CONNECTION_CHECK_STANDBY`
    :   대기 모드인 서버에 대한 연결인지 확인하는 중입니다.

    <a id="LIBPQ-CONNECTION-CONSUME"></a>`CONNECTION_CONSUME`
    :   연결에 남아 있는 응답 메시지를 소비하는 중입니다.

    이 상수들은 (호환성을 유지하기 위해) 계속 남아 있겠지만, 애플리케이션은 이들이 특정 순서로 발생한다거나, 발생하기는 한다거나, 상태가 항상 여기에 문서화된 값 중 하나라는 데 결코 의존해서는 안 된다는 점에 유의하세요. 애플리케이션은 다음과 같이 할 수 있습니다.

    ```text
    switch(PQstatus(conn))
    {
            case CONNECTION_STARTED:
                feedback = "Connecting...";
                break;

            case CONNECTION_MADE:
                feedback = "Connected to server...";
                break;
    .
    .
    .
            default:
                feedback = "Connecting...";
    }
    ```

    `PQconnectPoll`을 사용할 때 연결 매개변수 `connect_timeout`은 무시됩니다. 지나치게 많은 시간이 지났는지 판단하는 것은 애플리케이션의 책임입니다. 그 외에는 `PQconnectStart` 다음에 `PQconnectPoll` 루프를 실행하는 것이 [`PQconnectdb`](#LIBPQ-PQCONNECTDB)와 동등합니다.

    `PQconnectStart`나 [`PQconnectStartParams`](#LIBPQ-PQCONNECTSTARTPARAMS)가 널이 아닌 포인터를 반환하면, 사용을 마쳤을 때 구조체와 연관된 메모리 블록을 처분하기 위해 [`PQfinish`](#LIBPQ-PQFINISH)를 호출해야 한다는 점에 유의하세요. 연결 시도가 실패하거나 중단되더라도 이렇게 해야 합니다.

<a id="LIBPQ-PQSOCKETPOLL"></a>`PQsocketPoll`
:   [`PQsocket`](libpq-status.md#LIBPQ-PQSOCKET)으로 가져온, 연결의 기반이 되는 소켓 디스크립터를 폴링합니다. 이 함수의 주된 용도는 [`PQconnectStartParams`](#LIBPQ-PQCONNECTSTARTPARAMS)의 문서에 설명된 연결 절차를 반복하는 것입니다.

    ```text
    typedef int64_t pg_usec_time_t;

    int PQsocketPoll(int sock, int forRead, int forWrite,
                     pg_usec_time_t end_time);
    ```

    이 함수는 파일 디스크립터의 폴링을 수행하며, 선택적으로 타임아웃을 지정할 수 있습니다. `forRead`가 0이 아니면 소켓을 읽을 준비가 되었을 때 함수가 종료됩니다. `forWrite`가 0이 아니면 소켓에 쓸 준비가 되었을 때 함수가 종료됩니다.

    타임아웃은 `end_time`으로 지정하며, 이는 기다리기를 중지할 시각을 Unix 에포크 이후의 마이크로초 수(즉, `time_t` 곱하기 100만)로 표현한 것입니다. `end_time`이 `-1`이면 타임아웃은 무한입니다. `end_time`이 `0`이면(또는 사실 현재보다 이전의 어떤 시각이든) 타임아웃은 즉시 발생합니다(차단하지 않습니다). 타임아웃 값은 원하는 마이크로초 수를 [`PQgetCurrentTimeUSec`](libpq-misc.md#LIBPQ-PQGETCURRENTTIMEUSEC)의 결과에 더하여 편리하게 계산할 수 있습니다. 기반 시스템 호출의 정밀도가 마이크로초보다 낮을 수 있으므로 실제 지연은 정확하지 않을 수 있다는 점에 유의하세요.

    이 함수는 지정된 조건이 충족되면 `0`보다 큰 값을, 타임아웃이 발생하면 `0`을, 오류가 발생하면 `-1`을 반환합니다. 오류는 `errno(3)` 값을 확인하여 가져올 수 있습니다. `forRead`와 `forWrite`가 모두 0이면 이 함수는 즉시 타임아웃 표시를 반환합니다.

    `PQsocketPoll`은 플랫폼에 따라 `poll(2)`이나 `select(2)`를 사용하여 구현됩니다. 자세한 정보는 `poll(2)`의 `POLLIN`과 `POLLOUT`, 또는 `select(2)`의 `readfds`와 `writefds`를 참고하세요.

<a id="LIBPQ-PQCONNDEFAULTS"></a>`PQconndefaults`
:   기본 연결 옵션을 반환합니다.

    ```text
    PQconninfoOption *PQconndefaults(void);

    typedef struct
    {
        char   *keyword;   /* The keyword of the option */
        char   *envvar;    /* Fallback environment variable name */
        char   *compiled;  /* Fallback compiled in default value */
        char   *val;       /* Option's current value, or NULL */
        char   *label;     /* Label for field in connect dialog */
        char   *dispchar;  /* Indicates how to display this field
                              in a connect dialog. Values are:
                              ""        Display entered value as is
                              "*"       Password field - hide value
                              "D"       Debug option - don't show by default */
        int     dispsize;  /* Field size in characters for dialog */
    } PQconninfoOption;
    ```

    연결 옵션 배열을 반환합니다. 이를 사용하여 가능한 모든 [`PQconnectdb`](#LIBPQ-PQCONNECTDB) 옵션과 그 현재 기본값을 알아낼 수 있습니다. 반환 값은 `PQconninfoOption` 구조체의 배열을 가리키며, 이 배열은 `keyword` 포인터가 널인 항목으로 끝납니다. 메모리를 할당할 수 없으면 널 포인터가 반환됩니다. 현재 기본값(`val` 필드)은 환경 변수와 그 밖의 맥락에 따라 달라진다는 점에 유의하세요. 서비스 파일이 없거나 유효하지 않으면 조용히 무시됩니다. 호출자는 연결 옵션 데이터를 읽기 전용으로 취급해야 합니다.

    옵션 배열을 처리한 뒤에는 [`PQconninfoFree`](libpq-misc.md#LIBPQ-PQCONNINFOFREE)에 전달하여 해제하세요. 이렇게 하지 않으면 [`PQconndefaults`](#LIBPQ-PQCONNDEFAULTS)를 호출할 때마다 적은 양의 메모리가 누수됩니다.

<a id="LIBPQ-PQCONNINFO"></a>`PQconninfo`
:   활성 연결이 사용하는 연결 옵션을 반환합니다.

    ```text
    PQconninfoOption *PQconninfo(PGconn *conn);
    ```

    연결 옵션 배열을 반환합니다. 이를 사용하여 가능한 모든 [`PQconnectdb`](#LIBPQ-PQCONNECTDB) 옵션과 서버에 연결하는 데 사용된 값을 알아낼 수 있습니다. 반환 값은 `PQconninfoOption` 구조체의 배열을 가리키며, 이 배열은 `keyword` 포인터가 널인 항목으로 끝납니다. 위에서 [`PQconndefaults`](#LIBPQ-PQCONNDEFAULTS)에 관해 유의할 점으로 언급한 내용은 모두 [`PQconninfo`](#LIBPQ-PQCONNINFO)의 결과에도 적용됩니다.

<a id="LIBPQ-PQCONNINFOPARSE"></a>`PQconninfoParse`
:   제공된 연결 문자열을 파싱한 연결 옵션을 반환합니다.

    ```text
    PQconninfoOption *PQconninfoParse(const char *conninfo, char **errmsg);
    ```

    연결 문자열을 파싱하고 결과 옵션을 배열로 반환하거나, 연결 문자열에 문제가 있으면 `NULL`을 반환합니다. 이 함수를 사용하여 제공된 연결 문자열에서 [`PQconnectdb`](#LIBPQ-PQCONNECTDB) 옵션을 추출할 수 있습니다. 반환 값은 `PQconninfoOption` 구조체의 배열을 가리키며, 이 배열은 `keyword` 포인터가 널인 항목으로 끝납니다.

    결과 배열에는 허용되는 모든 옵션이 있지만, 연결 문자열에 없는 옵션의 `PQconninfoOption`에는 `val`이 `NULL`로 설정됩니다. 기본값은 삽입되지 않습니다.

    `errmsg`가 `NULL`이 아니면, `*errmsg`는 성공 시 `NULL`로 설정되고, 그렇지 않으면 문제를 설명하는 `malloc`으로 할당된 오류 문자열로 설정됩니다. (`*errmsg`가 `NULL`로 설정되고 함수가 `NULL`을 반환할 수도 있습니다. 이는 메모리 부족 상태를 나타냅니다.)

    옵션 배열을 처리한 뒤에는 [`PQconninfoFree`](libpq-misc.md#LIBPQ-PQCONNINFOFREE)에 전달하여 해제하세요. 이렇게 하지 않으면 [`PQconninfoParse`](#LIBPQ-PQCONNINFOPARSE)를 호출할 때마다 일부 메모리가 누수됩니다. 반대로 오류가 발생하고 `errmsg`가 `NULL`이 아니면 반드시 [`PQfreemem`](libpq-misc.md#LIBPQ-PQFREEMEM)을 사용하여 오류 문자열을 해제하세요.

<a id="LIBPQ-PQFINISH"></a>`PQfinish`
:   서버에 대한 연결을 닫습니다. `PGconn` 객체가 사용하는 메모리도 해제합니다.

    ```text
    void PQfinish(PGconn *conn);
    ```

    ([`PQstatus`](libpq-status.md#LIBPQ-PQSTATUS)가 나타내는 대로) 서버 연결 시도가 실패하더라도, 애플리케이션은 [`PQfinish`](#LIBPQ-PQFINISH)를 호출하여 `PGconn` 객체가 사용하는 메모리를 해제해야 한다는 점에 유의하세요. [`PQfinish`](#LIBPQ-PQFINISH)를 호출한 뒤에는 `PGconn` 포인터를 다시 사용하면 안 됩니다.

<a id="LIBPQ-PQRESET"></a>`PQreset`
:   서버에 대한 통신 채널을 재설정합니다.

    ```text
    void PQreset(PGconn *conn);
    ```

    이 함수는 서버에 대한 연결을 닫고, 이전에 사용한 것과 모두 같은 매개변수를 사용하여 새 연결을 맺으려고 시도합니다. 동작하던 연결이 끊어졌을 때 오류를 복구하는 데 유용할 수 있습니다.

<a id="LIBPQ-PQRESETSTART"></a>`PQresetStart`
`PQresetPoll`
:   비차단 방식으로 서버에 대한 통신 채널을 재설정합니다.

    ```text
    int PQresetStart(PGconn *conn);

    PostgresPollingStatusType PQresetPoll(PGconn *conn);
    ```

    이 함수들은 서버에 대한 연결을 닫고, 이전에 사용한 것과 모두 같은 매개변수를 사용하여 새 연결을 맺으려고 시도합니다. 동작하던 연결이 끊어졌을 때 오류를 복구하는 데 유용할 수 있습니다. 비차단 방식으로 동작한다는 점에서 (위의) [`PQreset`](#LIBPQ-PQRESET)과 다릅니다. 이 함수들에는 [`PQconnectStartParams`](#LIBPQ-PQCONNECTSTARTPARAMS), `PQconnectStart`, `PQconnectPoll`과 같은 제한 사항이 있습니다.

    연결 재설정을 시작하려면 [`PQresetStart`](#LIBPQ-PQRESETSTART)를 호출합니다. 0을 반환하면 재설정이 실패한 것입니다. 1을 반환하면 `PQconnectPoll`을 사용하여 연결을 만들 때와 정확히 같은 방식으로 `PQresetPoll`을 사용하여 재설정을 폴링합니다.

<a id="LIBPQ-PQPINGPARAMS"></a>`PQpingParams`
:   [`PQpingParams`](#LIBPQ-PQPINGPARAMS)는 서버의 상태를 보고합니다. 위에서 설명한 [`PQconnectdbParams`](#LIBPQ-PQCONNECTDBPARAMS)의 연결 매개변수와 동일한 연결 매개변수를 받습니다. 서버 상태를 얻기 위해 올바른 사용자 이름, 비밀번호, 데이터베이스 이름 값을 제공할 필요는 없습니다. 하지만 올바르지 않은 값을 제공하면 서버가 실패한 연결 시도를 로그에 기록합니다.

    ```text
    PGPing PQpingParams(const char * const *keywords,
                        const char * const *values,
                        int expand_dbname);
    ```

    이 함수는 다음 값 중 하나를 반환합니다.

    <a id="LIBPQ-PQPINGPARAMS-PQPING_OK"></a>`PQPING_OK`
    :   서버가 실행 중이며 연결을 받아들이고 있는 것으로 보입니다.

    <a id="LIBPQ-PQPINGPARAMS-PQPING_REJECT"></a>`PQPING_REJECT`
    :   서버가 실행 중이지만 연결을 허용하지 않는 상태(시작, 종료, 충돌 복구)입니다.

    <a id="LIBPQ-PQPINGPARAMS-PQPING_NO_RESPONSE"></a>`PQPING_NO_RESPONSE`
    :   서버에 접속할 수 없었습니다. 이는 서버가 실행 중이 아니거나, 주어진 연결 매개변수에 문제가 있거나(예: 잘못된 포트 번호), 네트워크 연결 문제가 있음(예: 방화벽이 연결 요청을 차단)을 나타낼 수 있습니다.

    <a id="LIBPQ-PQPINGPARAMS-PQPING_NO_ATTEMPT"></a>`PQPING_NO_ATTEMPT`
    :   제공된 매개변수가 명백히 올바르지 않거나 클라이언트 쪽에 문제가 있어서(예: 메모리 부족) 서버에 접속을 시도하지 않았습니다.

<a id="LIBPQ-PQPING"></a>`PQping`
:   [`PQping`](#LIBPQ-PQPING)은 서버의 상태를 보고합니다. 위에서 설명한 [`PQconnectdb`](#LIBPQ-PQCONNECTDB)의 연결 매개변수와 동일한 연결 매개변수를 받습니다. 서버 상태를 얻기 위해 올바른 사용자 이름, 비밀번호, 데이터베이스 이름 값을 제공할 필요는 없습니다. 하지만 올바르지 않은 값을 제공하면 서버가 실패한 연결 시도를 로그에 기록합니다.

    ```text
    PGPing PQping(const char *conninfo);
    ```

    반환 값은 [`PQpingParams`](#LIBPQ-PQPINGPARAMS)와 같습니다.

<a id="LIBPQ-PQSETSSLKEYPASSHOOK-OPENSSL"></a>`PQsetSSLKeyPassHook_OpenSSL`
:   `PQsetSSLKeyPassHook_OpenSSL`을 사용하면 애플리케이션이 [sslpassword](#LIBPQ-CONNECT-SSLPASSWORD)나 대화형 프롬프트를 사용하는 libpq의 [암호화된 클라이언트 인증서 키 파일에 대한 기본 처리](libpq-ssl.md#LIBPQ-SSL-CLIENTCERT)를 재정의할 수 있습니다.

    ```text
    void PQsetSSLKeyPassHook_OpenSSL(PQsslKeyPassHook_OpenSSL_type hook);
    ```

    애플리케이션은 다음 시그니처를 가진 콜백 함수에 대한 포인터를 전달합니다.

    ```text
    int callback_fn(char *buf, int size, PGconn *conn);
    ```

    그러면 libpq는 기본 핸들러인 `PQdefaultSSLKeyPassHook_OpenSSL` *대신* 이 함수를 호출합니다. 콜백은 키의 비밀번호를 알아내어 크기가 `size`인 결과 버퍼 `buf`에 복사해야 합니다. `buf`의 문자열은 널로 끝나야 합니다. 콜백은 `buf`에 저장된 비밀번호의 길이를 널 종결자를 제외하고 반환해야 합니다. 실패하면 콜백은 `buf[0] = '\0'`으로 설정하고 0을 반환해야 합니다. 예제는 libpq 소스 코드의 `PQdefaultSSLKeyPassHook_OpenSSL`을 참고하세요.

    사용자가 명시적인 키 위치를 지정했으면 콜백이 호출될 때 그 경로가 `conn->sslkey`에 들어 있습니다. 기본 키 경로를 사용하고 있으면 비어 있습니다. 엔진 지정자인 키의 경우, OpenSSL 비밀번호 콜백을 사용할지 자체 처리를 정의할지는 엔진 구현에 달려 있습니다.

    애플리케이션 콜백은 처리하지 않는 경우를 `PQdefaultSSLKeyPassHook_OpenSSL`에 위임하거나, 이를 먼저 호출하고 0을 반환하면 다른 것을 시도하거나, 완전히 재정의하는 것 중에서 선택할 수 있습니다.

    콜백은 예외, `longjmp(...)` 등으로 정상적인 제어 흐름을 *벗어나면 안 됩니다*. 정상적으로 반환해야 합니다.

<a id="LIBPQ-PQGETSSLKEYPASSHOOK-OPENSSL"></a>`PQgetSSLKeyPassHook_OpenSSL`
:   `PQgetSSLKeyPassHook_OpenSSL`은 현재의 클라이언트 인증서 키 비밀번호 훅을 반환하거나, 설정된 것이 없으면 `NULL`을 반환합니다.

    ```text
    PQsslKeyPassHook_OpenSSL_type PQgetSSLKeyPassHook_OpenSSL(void);
    ```

## 32.1.1. 연결 문자열 {#LIBPQ-CONNSTRING}

여러 libpq 함수가 사용자가 지정한 문자열을 파싱하여 연결 매개변수를 얻습니다. 이 문자열에는 일반 키워드/값 문자열과 URI라는 두 가지 형식이 허용됩니다. URI는 일반적으로 [RFC 3986](https://datatracker.ietf.org/doc/html/rfc3986)을 따르지만, 아래에서 자세히 설명하는 것처럼 다중 호스트 연결 문자열이 허용된다는 점이 다릅니다.

### 32.1.1.1. 키워드/값 연결 문자열 {#LIBPQ-CONNSTRING-KEYWORD-VALUE}

키워드/값 형식에서 각 매개변수 설정은 `keyword = value` 형태이며, 설정 사이에는 공백이 있습니다. 설정의 등호 주위의 공백은 선택 사항입니다. 빈 값이나 공백이 들어 있는 값을 쓰려면 작은따옴표로 둘러싸세요. 예를 들면 `keyword = 'a value'`입니다. 값 안의 작은따옴표와 백슬래시는 백슬래시로 이스케이프해야 합니다. 즉, `\'`와 `\\`로 씁니다.

예를 들면 다음과 같습니다.

```text
host=localhost port=5432 dbname=mydb connect_timeout=10
```

인식되는 매개변수 키워드는 [32.1.2절](#LIBPQ-PARAMKEYWORDS)에 나열되어 있습니다.

### 32.1.1.2. 연결 URI {#LIBPQ-CONNSTRING-URIS}

연결 URI의 일반적인 형태는 다음과 같습니다.

```text
postgresql://[userspec@][hostspec][/dbname][?paramspec]

where userspec is:

user[:password]

and hostspec is:

[host][:port][,...]

and paramspec is:

name=value[&...]
```

URI 스킴 지정자는 `postgresql://` 또는 `postgres://`일 수 있습니다. 나머지 URI 부분은 각각 선택 사항입니다. 다음 예제는 유효한 URI 구문을 보여 줍니다.

```text
postgresql://
postgresql://localhost
postgresql://localhost:5433
postgresql://localhost/mydb
postgresql://user@localhost
postgresql://user:secret@localhost
postgresql://other@localhost/otherdb?connect_timeout=10&application_name=myapp
postgresql://host1:123,host2:456/somedb?target_session_attrs=any&application_name=myapp
```

보통 URI의 계층 부분에 나타나는 값은 이름 있는 매개변수로 지정할 수도 있습니다. 예를 들면 다음과 같습니다.

```text
postgresql:///mydb?host=localhost&port=5433
```

모든 이름 있는 매개변수는 [32.1.2절](#LIBPQ-PARAMKEYWORDS)에 나열된 키워드와 일치해야 합니다. 다만 JDBC 연결 URI와의 호환성을 위해 `ssl=true`는 `sslmode=require`로 변환됩니다.

연결 URI의 어느 부분에든 특별한 의미를 가진 기호가 들어 있으면 [퍼센트 인코딩](https://datatracker.ietf.org/doc/html/rfc3986#section-2.1)으로 인코딩해야 합니다. 다음은 등호(`=`)를 `%3D`로, 공백 문자를 `%20`으로 바꾼 예제입니다.

```text
postgresql://user@localhost:5433/mydb?options=-c%20synchronous_commit%3Doff
```

호스트 부분은 호스트 이름이거나 IP 주소일 수 있습니다. IPv6 주소를 지정하려면 대괄호로 둘러싸세요.

```text
postgresql://[2001:db8::1234]/database
```

호스트 부분은 매개변수 [host](#LIBPQ-CONNECT-HOST)에 대해 설명한 대로 해석됩니다. 특히 호스트 부분이 비어 있거나 절대 경로 이름처럼 보이면 Unix 도메인 소켓 연결이 선택되고, 그렇지 않으면 TCP/IP 연결이 시작됩니다. 하지만 슬래시는 URI의 계층 부분에서 예약 문자라는 점에 유의하세요. 따라서 표준이 아닌 Unix 도메인 소켓 디렉터리를 지정하려면 URI의 호스트 부분을 생략하고 호스트를 이름 있는 매개변수로 지정하거나, URI의 호스트 부분에 있는 경로를 퍼센트 인코딩하세요.

```text
postgresql:///dbname?host=/var/lib/postgresql
postgresql://%2Fvar%2Flib%2Fpostgresql/dbname
```

단일 URI에 호스트 구성 요소를 여러 개 지정할 수 있으며, 각각에 선택적으로 포트 구성 요소를 지정할 수 있습니다. `postgresql://host1:port1,host2:port2,host3:port3/` 형태의 URI는 `host=host1,host2,host3 port=port1,port2,port3` 형태의 연결 문자열과 동등합니다. 아래에서 자세히 설명하는 것처럼 연결이 성공적으로 맺어질 때까지 각 호스트를 차례로 시도합니다.

### 32.1.1.3. 여러 호스트 지정하기 {#LIBPQ-MULTIPLE-HOSTS}

연결할 호스트를 여러 개 지정하여 주어진 순서대로 시도하게 할 수 있습니다. 키워드/값 형식에서 `host`, `hostaddr`, `port` 옵션은 쉼표로 구분된 값의 목록을 받습니다. 지정하는 각 옵션에는 같은 수의 요소를 지정해야 합니다. 예를 들어 첫 번째 `hostaddr`은 첫 번째 호스트 이름에 해당하고, 두 번째 `hostaddr`은 두 번째 호스트 이름에 해당하는 식입니다. 예외로 `port`를 하나만 지정하면 모든 호스트에 적용됩니다.

연결 URI 형식에서는 URI의 `host` 구성 요소에 쉼표로 구분된 `host:port` 쌍을 여러 개 나열할 수 있습니다.

어느 형식에서든 단일 호스트 이름이 여러 네트워크 주소로 변환될 수 있습니다. 흔한 예로 IPv4 주소와 IPv6 주소를 모두 가진 호스트가 있습니다.

여러 호스트를 지정하거나 단일 호스트 이름이 여러 주소로 변환되면, 하나가 성공할 때까지 모든 호스트와 주소를 순서대로 시도합니다. 어떤 호스트에도 도달할 수 없으면 연결이 실패합니다. 연결은 성공적으로 맺어졌지만 인증에 실패하면 목록에 남아 있는 호스트는 시도하지 않습니다.

비밀번호 파일을 사용하면 호스트마다 다른 비밀번호를 사용할 수 있습니다. 다른 모든 연결 옵션은 목록의 모든 호스트에 대해 같습니다. 예를 들어 호스트마다 다른 사용자 이름을 지정하는 것은 불가능합니다.

## 32.1.2. 매개변수 키워드 {#LIBPQ-PARAMKEYWORDS}

현재 인식되는 매개변수 키워드는 다음과 같습니다.

<a id="LIBPQ-CONNECT-HOST"></a>`host`
:   연결할 호스트의 이름입니다. 호스트 이름이 절대 경로 이름처럼 보이면 TCP/IP 통신이 아니라 Unix 도메인 통신을 지정합니다. 이때 값은 소켓 파일이 저장된 디렉터리의 이름입니다. (Unix에서 절대 경로 이름은 슬래시로 시작합니다. Windows에서는 드라이브 문자로 시작하는 경로도 인식됩니다.) 호스트 이름이 `@`로 시작하면 추상 네임스페이스의 Unix 도메인 소켓으로 간주합니다(현재 Linux와 Windows에서 지원됨). `host`를 지정하지 않거나 비어 있을 때의 기본 동작은 `/tmp`(또는 PostgreSQL을 빌드할 때 지정한 소켓 디렉터리)에 있는 Unix 도메인 소켓에 연결하는 것입니다. Windows에서의 기본값은 `localhost`에 연결하는 것입니다.

    쉼표로 구분된 호스트 이름의 목록도 받으며, 이 경우 목록의 각 호스트 이름을 순서대로 시도합니다. 목록에 빈 항목이 있으면 위에서 설명한 기본 동작이 선택됩니다. 자세한 내용은 [32.1.1.3절](#LIBPQ-MULTIPLE-HOSTS)을 참고하세요.

<a id="LIBPQ-CONNECT-HOSTADDR"></a>`hostaddr`
:   연결할 호스트의 숫자 IP 주소입니다. 이는 `172.28.40.9`와 같은 표준 IPv4 주소 형식이어야 합니다. 시스템이 IPv6를 지원하면 IPv6 주소도 사용할 수 있습니다. 이 매개변수에 비어 있지 않은 문자열을 지정하면 항상 TCP/IP 통신이 사용됩니다. 이 매개변수를 지정하지 않으면 `host` 값을 조회하여 해당하는 IP 주소를 찾습니다. 또는 `host`가 IP 주소를 지정하면 그 값을 직접 사용합니다.

    `hostaddr`을 사용하면 애플리케이션이 호스트 이름 조회를 피할 수 있으며, 이는 시간 제약이 있는 애플리케이션에서 중요할 수 있습니다. 하지만 GSSAPI나 SSPI 인증 방법과 `verify-full` SSL 인증서 검증에는 호스트 이름이 필요합니다. 다음 규칙이 사용됩니다.

    -   `hostaddr` 없이 `host`를 지정하면 호스트 이름 조회가 일어납니다. (`PQconnectPoll`을 사용할 때는 `PQconnectPoll`이 이 호스트 이름을 처음 고려할 때 조회가 일어나며, 이로 인해 `PQconnectPoll`이 상당한 시간 동안 차단될 수 있습니다.)

    -   `host` 없이 `hostaddr`을 지정하면 `hostaddr` 값이 서버의 네트워크 주소가 됩니다. 인증 방법에 호스트 이름이 필요하면 연결 시도가 실패합니다.

    -   `host`와 `hostaddr`을 모두 지정하면 `hostaddr` 값이 서버의 네트워크 주소가 됩니다. 인증 방법에 필요하지 않으면 `host` 값은 무시되고, 필요하면 호스트 이름으로 사용됩니다.

    `host`가 네트워크 주소 `hostaddr`에 있는 서버의 이름이 아니면 인증이 실패할 가능성이 높다는 점에 유의하세요. 또한 `host`와 `hostaddr`을 모두 지정하면 비밀번호 파일에서 연결을 식별하는 데 `host`가 사용됩니다([32.16절](libpq-pgpass.md) 참고).

    쉼표로 구분된 `hostaddr` 값의 목록도 받으며, 이 경우 목록의 각 호스트를 순서대로 시도합니다. 목록에 빈 항목이 있으면 해당하는 호스트 이름을 사용하고, 그것도 비어 있으면 기본 호스트 이름을 사용합니다. 자세한 내용은 [32.1.1.3절](#LIBPQ-MULTIPLE-HOSTS)을 참고하세요.

    호스트 이름과 호스트 주소가 모두 없으면 libpq는 로컬 Unix 도메인 소켓을 사용하여 연결합니다. Windows에서는 `localhost`에 연결을 시도합니다.

<a id="LIBPQ-CONNECT-PORT"></a>`port`
:   서버 호스트에서 연결할 포트 번호이거나, Unix 도메인 연결의 소켓 파일 이름 확장자입니다. `host`나 `hostaddr` 매개변수에 여러 호스트를 지정했으면, 이 매개변수에는 호스트 목록과 길이가 같은 쉼표로 구분된 포트 목록을 지정하거나, 모든 호스트에 사용할 단일 포트 번호를 지정할 수 있습니다. 빈 문자열이나 쉼표로 구분된 목록의 빈 항목은 PostgreSQL을 빌드할 때 정한 기본 포트 번호를 지정합니다.

<a id="LIBPQ-CONNECT-DBNAME"></a>`dbname`
:   데이터베이스 이름입니다. 기본값은 사용자 이름과 같습니다. 특정 맥락에서는 값이 확장된 형식인지 검사합니다. 자세한 내용은 [32.1.1절](#LIBPQ-CONNSTRING)을 참고하세요.

<a id="LIBPQ-CONNECT-USER"></a>`user`
:   연결할 때 사용할 PostgreSQL 사용자 이름입니다. 기본값은 애플리케이션을 실행하는 사용자의 운영 체제 이름과 같습니다.

<a id="LIBPQ-CONNECT-PASSWORD"></a>`password`
:   서버가 비밀번호 인증을 요구할 때 사용할 비밀번호입니다.

<a id="LIBPQ-CONNECT-PASSFILE"></a>`passfile`
:   비밀번호를 저장하는 데 사용할 파일의 이름을 지정합니다([32.16절](libpq-pgpass.md) 참고). 기본값은 `~/.pgpass`이며, Microsoft Windows에서는 `%APPDATA%\postgresql\pgpass.conf`입니다. (이 파일이 존재하지 않아도 오류가 보고되지 않습니다.)

<a id="LIBPQ-CONNECT-REQUIRE-AUTH"></a>`require_auth`
:   클라이언트가 서버에 요구하는 인증 방법을 지정합니다. 서버가 필요한 방법을 사용하여 클라이언트를 인증하지 않거나 서버가 인증 핸드셰이크를 완전히 완료하지 않으면 연결이 실패합니다. 쉼표로 구분된 방법의 목록을 제공할 수도 있으며, 이 경우 연결이 성공하려면 서버가 그중 정확히 하나를 사용해야 합니다. 기본적으로 모든 인증 방법이 허용되며, 서버는 인증을 완전히 건너뛸 수도 있습니다.

    `!` 접두사를 추가하여 방법을 부정할 수 있습니다. 이 경우 서버는 나열된 방법을 시도하면 *안 됩니다*. 그 밖의 모든 방법은 허용되며, 서버는 클라이언트를 전혀 인증하지 않을 수도 있습니다. 쉼표로 구분된 목록을 제공하면 서버는 나열된 부정된 방법 중 *어느 것도* 시도할 수 없습니다. 부정된 형태와 부정되지 않은 형태를 같은 설정에서 함께 사용할 수 없습니다.

    마지막 특수한 경우로, `none` 방법은 서버가 인증 챌린지를 사용하지 않을 것을 요구합니다. (이 역시 부정하여 어떤 형태로든 인증을 요구할 수 있습니다.)

    다음 방법을 지정할 수 있습니다.

    `password`
    :   서버가 평문 비밀번호 인증을 요청해야 합니다.

    `md5`
    :   서버가 MD5로 해시한 비밀번호 인증을 요청해야 합니다.

        !!! warning "Warning"

            MD5로 암호화된 비밀번호 지원은 더 이상 사용되지 않으며(deprecated) 향후 PostgreSQL 릴리스에서 제거될 예정입니다. 다른 비밀번호 타입으로 이전하는 방법에 대한 자세한 내용은 [20.5절](auth-password.md)을 참고하세요.

    `gss`
    :   서버가 GSSAPI를 통한 Kerberos 핸드셰이크를 요청하거나 GSS로 암호화된 채널을 맺어야 합니다([gssencmode](#LIBPQ-CONNECT-GSSENCMODE)도 참고).

    `sspi`
    :   서버가 Windows SSPI 인증을 요청해야 합니다.

    `scram-sha-256`
    :   서버가 클라이언트와 SCRAM-SHA-256 인증 교환을 성공적으로 완료해야 합니다.

    `oauth`
    :   서버가 클라이언트에 OAuth 베어러 토큰을 요청해야 합니다.

    `none`
    :   서버가 클라이언트에 인증 교환을 요구하면 안 됩니다. (이는 TLS를 통한 클라이언트 인증서 인증이나 암호화된 전송을 통한 GSS 인증을 금지하지 않습니다.)

<a id="LIBPQ-CONNECT-CHANNEL-BINDING"></a>`channel_binding`
:   이 옵션은 클라이언트의 채널 바인딩 사용을 제어합니다. `require`로 설정하면 연결이 채널 바인딩을 사용해야 한다는 뜻이고, `prefer`는 사용할 수 있으면 클라이언트가 채널 바인딩을 선택한다는 뜻이며, `disable`은 채널 바인딩의 사용을 막습니다. PostgreSQL이 SSL 지원과 함께 컴파일되었으면 기본값은 `prefer`이고, 그렇지 않으면 기본값은 `disable`입니다.

    채널 바인딩은 서버가 클라이언트에 자신을 인증하는 방법입니다. `SCRAM` 인증 방법을 사용하는 PostgreSQL 11 이상 서버와의 SSL 연결에서만 지원됩니다.

<a id="LIBPQ-CONNECT-CONNECT-TIMEOUT"></a>`connect_timeout`
:   연결하는 동안 기다릴 최대 시간이며 초 단위입니다(`10`과 같이 10진 정수로 씁니다). 0이거나 음수이거나 지정하지 않으면 무한정 기다립니다. 이 타임아웃은 각 호스트 이름이나 IP 주소에 개별적으로 적용됩니다. 예를 들어 호스트를 두 개 지정하고 `connect_timeout`이 5이면, 각 호스트는 5초 안에 연결이 맺어지지 않으면 타임아웃됩니다. 따라서 연결을 기다리는 데 걸리는 총시간은 최대 10초가 될 수 있습니다.

<a id="LIBPQ-CONNECT-CLIENT-ENCODING"></a>`client_encoding`
:   이 연결에 대한 구성 매개변수 `client_encoding`을 설정합니다. 해당하는 서버 옵션이 받는 값 외에도 `auto`를 사용하여 클라이언트의 현재 로캘(Unix 시스템에서는 환경 변수 `LC_CTYPE`)에서 올바른 인코딩을 알아낼 수 있습니다.

<a id="LIBPQ-CONNECT-OPTIONS"></a>`options`
:   연결을 시작할 때 서버로 보낼 명령줄 옵션을 지정합니다. 예를 들어 이를 `-c geqo=off`나 `--geqo=off`로 설정하면 세션의 `geqo` 매개변수 값이 `off`로 설정됩니다. 이 문자열 안의 공백은 백슬래시(`\`)로 이스케이프하지 않는 한 명령줄 인수를 구분하는 것으로 간주합니다. 백슬래시 문자 자체를 나타내려면 `\\`로 쓰세요. 사용할 수 있는 옵션에 관한 자세한 설명은 [19장](runtime-config.md)을 참고하세요.

<a id="LIBPQ-CONNECT-APPLICATION-NAME"></a>`application_name`
:   구성 매개변수 [application_name](runtime-config-logging.md#GUC-APPLICATION-NAME)의 값을 지정합니다.

<a id="LIBPQ-CONNECT-FALLBACK-APPLICATION-NAME"></a>`fallback_application_name`
:   구성 매개변수 [application_name](runtime-config-logging.md#GUC-APPLICATION-NAME)의 대체 값을 지정합니다. 이 값은 연결 매개변수나 환경 변수 `PGAPPNAME`을 통해 `application_name`의 값이 주어지지 않았을 때 사용됩니다. 대체 이름을 지정하는 것은 기본 애플리케이션 이름을 설정하면서도 사용자가 재정의할 수 있게 하려는 일반 유틸리티 프로그램에서 유용합니다.

<a id="LIBPQ-KEEPALIVES"></a>`keepalives`
:   클라이언트 쪽 TCP keepalive를 사용할지 제어합니다. 기본값은 켜짐을 의미하는 1이지만, keepalive를 원하지 않으면 꺼짐을 의미하는 0으로 바꿀 수 있습니다. 이 매개변수는 Unix 도메인 소켓을 통한 연결에서는 무시됩니다.

<a id="LIBPQ-KEEPALIVES-IDLE"></a>`keepalives_idle`
:   TCP가 서버에 keepalive 메시지를 보내기까지의 비활동 시간을 초 단위로 제어합니다. 0이면 시스템 기본값을 사용합니다. 이 매개변수는 Unix 도메인 소켓을 통한 연결이거나 keepalive가 비활성화되어 있으면 무시됩니다. `TCP_KEEPIDLE`이나 동등한 소켓 옵션을 사용할 수 있는 시스템과 Windows에서만 지원되며, 다른 시스템에서는 효과가 없습니다.

<a id="LIBPQ-KEEPALIVES-INTERVAL"></a>`keepalives_interval`
:   서버가 확인 응답하지 않은 TCP keepalive 메시지를 다시 전송하기까지의 시간을 초 단위로 제어합니다. 0이면 시스템 기본값을 사용합니다. 이 매개변수는 Unix 도메인 소켓을 통한 연결이거나 keepalive가 비활성화되어 있으면 무시됩니다. `TCP_KEEPINTVL`이나 동등한 소켓 옵션을 사용할 수 있는 시스템과 Windows에서만 지원되며, 다른 시스템에서는 효과가 없습니다.

<a id="LIBPQ-KEEPALIVES-COUNT"></a>`keepalives_count`
:   클라이언트의 서버 연결이 끊긴 것으로 간주하기 전에 잃어버려도 되는 TCP keepalive의 수를 제어합니다. 0이면 시스템 기본값을 사용합니다. 이 매개변수는 Unix 도메인 소켓을 통한 연결이거나 keepalive가 비활성화되어 있으면 무시됩니다. `TCP_KEEPCNT`나 동등한 소켓 옵션을 사용할 수 있는 시스템에서만 지원되며, 다른 시스템에서는 효과가 없습니다.

<a id="LIBPQ-TCP-USER-TIMEOUT"></a>`tcp_user_timeout`
:   전송한 데이터가 확인 응답을 받지 못한 채로 있을 수 있는 시간을 밀리초 단위로 제어하며, 이 시간이 지나면 연결이 강제로 닫힙니다. 0이면 시스템 기본값을 사용합니다. 이 매개변수는 Unix 도메인 소켓을 통한 연결에서는 무시됩니다. `TCP_USER_TIMEOUT`을 사용할 수 있는 시스템에서만 지원되며, 다른 시스템에서는 효과가 없습니다.

<a id="LIBPQ-CONNECT-REPLICATION"></a>`replication`
:   이 옵션은 연결이 일반 프로토콜 대신 복제 프로토콜을 사용해야 하는지를 결정합니다. 이는 PostgreSQL 복제 연결과 pg_basebackup 같은 도구가 내부적으로 사용하는 것이지만, 서드파티 애플리케이션도 사용할 수 있습니다. 복제 프로토콜에 관한 설명은 [54.4절](https://www.postgresql.org/docs/19/protocol-replication.html)을 참고하세요.

    대소문자를 구분하지 않는 다음 값이 지원됩니다.

    `true`, `on`, `yes`, `1`
    :   연결이 물리적 복제 모드로 들어갑니다.

    `database`
    :   연결이 논리적 복제 모드로 들어가며, `dbname` 매개변수에 지정한 데이터베이스에 연결합니다.

    `false`, `off`, `no`, `0`
    :   일반 연결이며, 이것이 기본 동작입니다.

    물리적 복제 모드나 논리적 복제 모드에서는 단순 쿼리 프로토콜만 사용할 수 있습니다.

<a id="LIBPQ-CONNECT-GSSENCMODE"></a>`gssencmode`
:   이 옵션은 안전한 GSS TCP/IP 연결을 서버와 협상할지, 그리고 어떤 우선순위로 협상할지를 결정합니다. 세 가지 모드가 있습니다.

    `disable`
    :   GSSAPI로 암호화되지 않은 연결만 시도합니다

    `prefer`(기본값)
    :   GSSAPI 자격 증명이 있으면(즉, 자격 증명 캐시에 있으면) 먼저 GSSAPI로 암호화된 연결을 시도합니다. 실패하거나 자격 증명이 없으면 GSSAPI로 암호화되지 않은 연결을 시도합니다. PostgreSQL이 GSSAPI 지원과 함께 컴파일되었으면 이것이 기본값입니다.

    `require`
    :   GSSAPI로 암호화된 연결만 시도합니다

    Unix 도메인 소켓 통신에서는 `gssencmode`가 무시됩니다. PostgreSQL이 GSSAPI 지원 없이 컴파일되었으면 `require` 옵션을 사용할 때 오류가 발생하며, `prefer`는 허용되지만 libpq가 실제로 GSSAPI로 암호화된 연결을 시도하지는 않습니다.

<a id="LIBPQ-CONNECT-SSLMODE"></a>`sslmode`
:   이 옵션은 안전한 SSL TCP/IP 연결을 서버와 협상할지, 그리고 어떤 우선순위로 협상할지를 결정합니다. 여섯 가지 모드가 있습니다.

    `disable`
    :   SSL이 아닌 연결만 시도합니다

    `allow`
    :   먼저 SSL이 아닌 연결을 시도하고, 실패하면 SSL 연결을 시도합니다

    `prefer`(기본값)
    :   먼저 SSL 연결을 시도하고, 실패하면 SSL이 아닌 연결을 시도합니다

    `require`
    :   SSL 연결만 시도합니다. 루트 CA 파일이 있으면 `verify-ca`를 지정한 것과 같은 방식으로 인증서를 검증합니다

    `verify-ca`
    :   SSL 연결만 시도하고, 신뢰할 수 있는 인증 기관(CA)이 서버 인증서를 발급했는지 검증합니다

    `verify-full`
    :   SSL 연결만 시도하고, 신뢰할 수 있는 CA가 서버 인증서를 발급했는지와 요청한 서버 호스트 이름이 인증서의 이름과 일치하는지 검증합니다

    이 옵션들이 동작하는 방식에 관한 자세한 설명은 [32.19절](libpq-ssl.md)을 참고하세요.

    Unix 도메인 소켓 통신에서는 `sslmode`가 무시됩니다. PostgreSQL이 SSL 지원 없이 컴파일되었으면 `require`, `verify-ca`, `verify-full` 옵션을 사용할 때 오류가 발생하며, `allow`와 `prefer` 옵션은 허용되지만 libpq가 실제로 SSL 연결을 시도하지는 않습니다.

    GSSAPI 암호화가 가능하면 `sslmode`의 값과 관계없이 SSL 암호화보다 우선하여 사용된다는 점에 유의하세요. 동작하는 GSSAPI 인프라(Kerberos 서버 등)가 있는 환경에서 SSL 암호화를 강제로 사용하려면 `gssencmode`도 `disable`로 설정하세요.

<a id="LIBPQ-CONNECT-REQUIRESSL"></a>`requiressl`
:   이 옵션은 `sslmode` 설정을 위해 사용 중단되었습니다.

    1로 설정하면 서버에 대한 SSL 연결이 필수입니다(이는 `sslmode require`와 동등합니다). 그러면 서버가 SSL 연결을 받아들이지 않을 때 libpq가 연결을 거부합니다. 0(기본값)으로 설정하면 libpq가 서버와 연결 유형을 협상합니다(`sslmode prefer`와 동등합니다). 이 옵션은 PostgreSQL이 SSL 지원과 함께 컴파일된 경우에만 사용할 수 있습니다.

<a id="LIBPQ-CONNECT-SSLNEGOTIATION"></a>`sslnegotiation`
:   이 옵션은 SSL을 사용할 때 서버와 SSL 암호화를 협상하는 방식을 제어합니다. 기본 모드인 `postgres`에서는 클라이언트가 먼저 서버에 SSL이 지원되는지 묻습니다. `direct` 모드에서는 클라이언트가 TCP/IP 연결을 맺은 뒤 곧바로 표준 SSL 핸드셰이크를 시작합니다. 전통적인 PostgreSQL 프로토콜 협상은 다양한 서버 구성에서 가장 유연합니다. 서버가 직접 SSL 연결을 지원하는 것으로 알려져 있으면, 후자는 왕복이 한 번 적게 필요하여 연결 지연 시간이 줄어들고, 프로토콜에 구애받지 않는 SSL 네트워크 도구를 사용할 수도 있습니다. 직접 SSL 옵션은 PostgreSQL 버전 17에서 도입되었습니다.

    `postgres`
    :   PostgreSQL 프로토콜 협상을 수행합니다. 옵션을 제공하지 않으면 이것이 기본값입니다.

    `direct`
    :   TCP/IP 연결을 맺은 뒤 곧바로 SSL 핸드셰이크를 시작합니다. 이는 `sslmode=require` 이상에서만 허용됩니다. 더 약한 설정에서는 서버가 직접 SSL 핸드셰이크를 지원하지 않을 때 의도치 않게 평문 인증으로 대체될 수 있기 때문입니다.

<a id="LIBPQ-CONNECT-SSLCOMPRESSION"></a>`sslcompression`
:   1로 설정하면 SSL 연결을 통해 보내는 데이터가 압축됩니다. 0으로 설정하면 압축이 비활성화됩니다. 기본값은 0입니다. SSL 없이 연결하면 이 매개변수는 무시됩니다.

    SSL 압축은 오늘날 안전하지 않은 것으로 간주되며 더 이상 사용을 권장하지 않습니다. OpenSSL 1.1.0은 기본적으로 압축을 비활성화했고, 많은 운영 체제 배포판이 이전 버전에서도 압축을 비활성화했습니다. 따라서 서버가 압축을 받아들이지 않으면 이 매개변수를 켜도 아무런 효과가 없습니다. PostgreSQL 14는 백엔드에서 압축을 완전히 비활성화했습니다.

    보안이 주된 관심사가 아니라면, 네트워크가 병목일 때 압축이 처리량을 개선할 수 있습니다. CPU 성능이 제한 요인이면 압축을 비활성화하는 것이 응답 시간과 처리량을 개선할 수 있습니다.

<a id="LIBPQ-CONNECT-SSLCERT"></a>`sslcert`
:   이 매개변수는 기본값인 `~/.postgresql/postgresql.crt`를 대체하는 클라이언트 SSL 인증서의 파일 이름을 지정합니다. SSL 연결이 맺어지지 않으면 이 매개변수는 무시됩니다.

<a id="LIBPQ-CONNECT-SSLKEY"></a>`sslkey`
:   이 매개변수는 클라이언트 인증서에 사용되는 비밀 키의 위치를 지정합니다. 기본값인 `~/.postgresql/postgresql.key` 대신 사용할 파일 이름을 지정하거나, 외부 "엔진"(엔진은 OpenSSL의 로드 가능한 모듈입니다)에서 얻은 키를 지정할 수 있습니다. 외부 엔진 지정은 콜론으로 구분된 엔진 이름과 엔진별 키 식별자로 구성되어야 합니다. SSL 연결이 맺어지지 않으면 이 매개변수는 무시됩니다.

<a id="LIBPQ-CONNECT-SSLKEYLOGFILE"></a>`sslkeylogfile`
:   이 매개변수는 libpq가 이 SSL 컨텍스트에서 사용되는 키를 로그에 기록할 위치를 지정합니다. 이는 Wireshark 같은 네트워크 검사 도구를 사용하여 PostgreSQL 프로토콜 상호 작용이나 클라이언트 연결을 디버깅하는 데 유용합니다. SSL 연결이 맺어지지 않거나 LibreSSL을 사용하면(LibreSSL은 키 로깅을 지원하지 않습니다) 이 매개변수는 무시됩니다. 키는 NSS 형식을 사용하여 로그에 기록됩니다.

    !!! warning "Warning"

        키 로깅은 잠재적으로 민감한 정보를 키 로그 파일에 노출합니다. 키 로그 파일은 [sslkey](#LIBPQ-CONNECT-SSLKEY) 파일과 같은 주의를 기울여 다루어야 합니다.

<a id="LIBPQ-CONNECT-SSLPASSWORD"></a>`sslpassword`
:   이 매개변수는 `sslkey`에 지정된 비밀 키의 비밀번호를 지정합니다. 이를 통해 대화형 암호문(passphrase) 입력이 현실적이지 않은 경우에도 클라이언트 인증서 개인 키를 디스크에 암호화된 형태로 저장할 수 있습니다.

    이 매개변수를 비어 있지 않은 값으로 지정하면, 암호화된 클라이언트 인증서 키가 libpq에 제공되었을 때 OpenSSL이 기본적으로 내보내는 `Enter PEM pass phrase:` 프롬프트가 표시되지 않습니다.

    키가 암호화되어 있지 않으면 이 매개변수는 무시됩니다. 엔진이 프롬프트에 OpenSSL 비밀번호 콜백 메커니즘을 사용하지 않는 한, 이 매개변수는 OpenSSL 엔진이 지정하는 키에 효과가 없습니다.

    이 옵션에 해당하는 환경 변수는 없으며, `.pgpass`에서 조회하는 기능도 없습니다. 서비스 파일의 연결 정의에서는 사용할 수 있습니다. 더 정교하게 사용하려는 사용자는 OpenSSL 엔진과 PKCS#11이나 USB 암호화 오프로드 장치 같은 도구의 사용을 고려해야 합니다.

<a id="LIBPQ-CONNECT-SSLCERTMODE"></a>`sslcertmode`
:   이 옵션은 클라이언트 인증서를 서버로 보낼 수 있는지와 서버가 클라이언트 인증서를 요청해야 하는지를 결정합니다. 세 가지 모드가 있습니다.

    `disable`
    :   클라이언트 인증서를 사용할 수 있더라도(기본 위치에 있거나 [sslcert](#LIBPQ-CONNECT-SSLCERT)를 통해 제공된 경우) 결코 보내지 않습니다.

    `allow`(기본값)
    :   서버가 인증서를 요청하고 클라이언트에 보낼 인증서가 있으면 인증서를 보낼 수 있습니다.

    `require`
    :   서버가 *반드시* 인증서를 요청해야 합니다. 클라이언트가 인증서를 보내지 않았는데도 서버가 클라이언트를 성공적으로 인증하면 연결이 실패합니다.

    !!! note "Note"

        서버가 인증서를 올바르게 검증하고 있다는 보장이 없으므로 `sslcertmode=require`가 보안을 추가로 강화하지는 않습니다. PostgreSQL 서버는 일반적으로 검증 여부와 관계없이 클라이언트에 TLS 인증서를 요청합니다. 이 옵션은 더 복잡한 TLS 설정의 문제를 해결할 때 유용할 수 있습니다.

<a id="LIBPQ-CONNECT-SSLROOTCERT"></a>`sslrootcert`
:   이 매개변수는 SSL 인증 기관(CA) 인증서가 들어 있는 파일의 이름을 지정합니다. 파일이 존재하면 서버의 인증서가 이 기관 중 하나에 의해 서명되었는지 검증합니다. 기본값은 `~/.postgresql/root.crt`입니다.

    대신 특수 값 `system`을 지정할 수 있으며, 이 경우 SSL 구현의 신뢰할 수 있는 CA 루트가 로드됩니다. 이 루트 인증서의 정확한 위치는 SSL 구현과 플랫폼에 따라 다릅니다. 특히 OpenSSL의 경우 `SSL_CERT_DIR`과 `SSL_CERT_FILE` 환경 변수로 위치를 추가로 변경할 수 있습니다.

    !!! note "Note"

        `sslrootcert=system`을 사용하면 기본 `sslmode`가 `verify-full`로 바뀌며, 더 약한 설정은 오류를 일으킵니다. 대부분의 경우 누구나 자신이 제어하는 호스트 이름에 대해 시스템이 신뢰하는 인증서를 손쉽게 얻을 수 있으므로, `verify-ca`와 그보다 약한 모든 모드는 쓸모가 없어지기 때문입니다.

        특수 값 `system`은 같은 이름을 가진 로컬 인증서 파일보다 우선합니다. 어떤 이유로든 이런 상황에 처하면 대신 `sslrootcert=./system`과 같은 다른 경로를 사용하세요.

<a id="LIBPQ-CONNECT-SSLCRL"></a>`sslcrl`
:   이 매개변수는 SSL 서버 인증서 폐기 목록(CRL)의 파일 이름을 지정합니다. 이 파일이 존재하면, 서버의 인증서를 인증하려고 할 때 파일에 나열된 인증서는 거부됩니다. [sslcrl](#LIBPQ-CONNECT-SSLCRL)과 [sslcrldir](#LIBPQ-CONNECT-SSLCRLDIR)이 모두 설정되지 않았으면 이 설정은 `~/.postgresql/root.crl`로 간주됩니다.

<a id="LIBPQ-CONNECT-SSLCRLDIR"></a>`sslcrldir`
:   이 매개변수는 SSL 서버 인증서 폐기 목록(CRL)의 디렉터리 이름을 지정합니다. 이 디렉터리가 존재하면, 서버의 인증서를 인증하려고 할 때 디렉터리의 파일에 나열된 인증서는 거부됩니다.

    디렉터리는 OpenSSL 명령 `openssl rehash` 또는 `c_rehash`로 준비해야 합니다. 자세한 내용은 해당 문서를 참고하세요.

    `sslcrl`과 `sslcrldir`을 함께 지정할 수 있습니다.

<a id="LIBPQ-CONNECT-SSLSNI"></a>`sslsni`
:   1(기본값)로 설정하면 libpq는 SSL이 활성화된 연결에 TLS 확장 "서버 이름 표시(Server Name Indication)"(SNI)를 설정합니다. 이 매개변수를 0으로 설정하면 이 기능이 꺼집니다.

    서버 이름 표시는 SSL을 인식하는 프록시가 SSL 스트림을 복호화하지 않고도 연결을 라우팅하는 데 사용할 수 있습니다. (프록시가 PostgreSQL 프로토콜 핸드셰이크를 인식하지 않으면 `sslnegotiation`을 `direct`로 설정해야 한다는 점에 유의하세요.) 하지만 SNI를 사용하면 대상 호스트 이름이 네트워크 트래픽에 평문으로 나타나므로 바람직하지 않은 경우도 있습니다.

<a id="LIBPQ-CONNECT-REQUIREPEER"></a>`requirepeer`
:   이 매개변수는 서버의 운영 체제 사용자 이름을 지정합니다. 예를 들면 `requirepeer=postgres`입니다. Unix 도메인 소켓 연결을 맺을 때 이 매개변수가 설정되어 있으면, 클라이언트는 연결을 시작할 때 서버 프로세스가 지정된 사용자 이름으로 실행되고 있는지 확인합니다. 그렇지 않으면 연결이 오류와 함께 중단됩니다. 이 매개변수를 사용하면 TCP/IP 연결에서 SSL 인증서로 할 수 있는 것과 비슷한 서버 인증을 제공할 수 있습니다. (Unix 도메인 소켓이 `/tmp`나 누구나 쓸 수 있는 다른 위치에 있으면 어떤 사용자든 거기서 수신 대기하는 서버를 시작할 수 있다는 점에 유의하세요. 신뢰할 수 있는 사용자가 실행하는 서버에 연결되어 있는지 확인하려면 이 매개변수를 사용하세요.) 이 옵션은 `peer` 인증 방법이 구현된 플랫폼에서만 지원됩니다. [20.9절](auth-peer.md)을 참고하세요.

<a id="LIBPQ-CONNECT-SSL-MIN-PROTOCOL-VERSION"></a>`ssl_min_protocol_version`
:   이 매개변수는 연결에 허용할 최소 SSL/TLS 프로토콜 버전을 지정합니다. 유효한 값은 `TLSv1`, `TLSv1.1`, `TLSv1.2`, `TLSv1.3`입니다. 지원되는 프로토콜은 사용하는 OpenSSL 버전에 따라 다르며, 이전 버전은 최신 프로토콜 버전을 지원하지 않습니다. 지정하지 않으면 기본값은 `TLSv1.2`이며, 이는 이 글을 쓰는 시점의 업계 모범 사례를 충족합니다.

<a id="LIBPQ-CONNECT-SSL-MAX-PROTOCOL-VERSION"></a>`ssl_max_protocol_version`
:   이 매개변수는 연결에 허용할 최대 SSL/TLS 프로토콜 버전을 지정합니다. 유효한 값은 `TLSv1`, `TLSv1.1`, `TLSv1.2`, `TLSv1.3`입니다. 지원되는 프로토콜은 사용하는 OpenSSL 버전에 따라 다르며, 이전 버전은 최신 프로토콜 버전을 지원하지 않습니다. 설정하지 않으면 이 매개변수는 무시되고, 백엔드가 정의한 최대 한계가 설정되어 있으면 연결에 그 한계가 사용됩니다. 최대 프로토콜 버전을 설정하는 것은 주로 테스트할 때나 일부 구성 요소가 더 새로운 프로토콜에서 문제를 겪을 때 유용합니다.

<a id="LIBPQ-CONNECT-MIN-PROTOCOL-VERSION"></a>`min_protocol_version`
:   연결에 허용할 최소 프로토콜 버전을 지정합니다. 기본값은 libpq가 지원하는 모든 PostgreSQL 프로토콜 버전을 허용하는 것이며, 이는 현재 `3.0`을 의미합니다. 서버가 적어도 이 프로토콜 버전을 지원하지 않으면 연결이 닫힙니다.

    현재 지원되는 값은 `3.0`, `3.2`, `latest`입니다. `latest` 값은 사용 중인 libpq 버전이 지원하는 최신 프로토콜 버전과 동등하며, 현재는 `3.2`입니다.

<a id="LIBPQ-CONNECT-MAX-PROTOCOL-VERSION"></a>`max_protocol_version`
:   서버에 요청할 프로토콜 버전을 지정합니다. 기본값은 PostgreSQL 프로토콜의 `3.0` 버전을 사용하는 것입니다. 다만 연결 문자열이 더 높은 프로토콜 버전에 의존하는 기능을 지정하면 libpq가 지원하는 최신 버전을 사용합니다. 서버가 클라이언트가 요청한 프로토콜 버전을 지원하지 않으면, 연결은 서버가 지원하는 더 낮은 마이너 프로토콜 버전으로 자동으로 다운그레이드됩니다. 연결 시도가 완료된 뒤에 [`PQfullProtocolVersion`](libpq-status.md#LIBPQ-PQFULLPROTOCOLVERSION)을 사용하여 정확히 어떤 프로토콜 버전이 협상되었는지 알아낼 수 있습니다.

    현재 지원되는 값은 `3.0`, `3.2`, `latest`입니다. `latest` 값은 사용 중인 libpq 버전이 지원하는 최신 프로토콜 버전과 동등하며, 현재는 `3.2`입니다.

<a id="LIBPQ-CONNECT-KRBSRVNAME"></a>`krbsrvname`
:   GSSAPI로 인증할 때 사용할 Kerberos 서비스 이름입니다. Kerberos 인증이 성공하려면 이 이름이 서버 구성에 지정된 서비스 이름과 일치해야 합니다. ([20.6절](gssapi-auth.md)도 참고하세요.) 기본값은 보통 `postgres`이지만, PostgreSQL을 빌드할 때 configure의 `--with-krb-srvnam` 옵션으로 변경할 수 있습니다. 대부분의 환경에서는 이 매개변수를 변경할 필요가 없습니다. 일부 Kerberos 구현에서는 다른 서비스 이름이 필요할 수 있습니다. 예를 들어 Microsoft Active Directory에서는 서비스 이름이 대문자(`POSTGRES`)여야 합니다.

<a id="LIBPQ-CONNECT-GSSLIB"></a>`gsslib`
:   GSSAPI 인증에 사용할 GSS 라이브러리입니다. 현재 이는 GSSAPI와 SSPI 지원을 모두 포함하는 Windows 빌드를 제외하고는 무시됩니다. 그런 경우 이를 `gssapi`로 설정하면 libpq가 인증에 기본값인 SSPI 대신 GSSAPI 라이브러리를 사용합니다.

<a id="LIBPQ-CONNECT-GSSDELEGATION"></a>`gssdelegation`
:   GSS 자격 증명을 서버로 전달(위임)합니다. 기본값은 `0`이며, 이는 자격 증명을 서버로 전달하지 않는다는 뜻입니다. 가능할 때 자격 증명을 전달하려면 `1`로 설정하세요.

<a id="LIBPQ-CONNECT-SCRAM-CLIENT-KEY"></a>`scram_client_key`
:   base64로 인코딩된 SCRAM 클라이언트 키입니다. 외부 데이터 래퍼나 비슷한 미들웨어가 패스스루 SCRAM 인증을 활성화하는 데 사용할 수 있습니다. 그러한 구현의 한 예는 [F.40.1.10절](postgres-fdw.md#POSTGRES-FDW-OPTIONS-CONNECTION-MANAGEMENT)을 참고하세요. 사용자나 클라이언트 애플리케이션이 직접 지정하도록 만들어진 것이 아닙니다.

<a id="LIBPQ-CONNECT-SCRAM-SERVER-KEY"></a>`scram_server_key`
:   base64로 인코딩된 SCRAM 서버 키입니다. 외부 데이터 래퍼나 비슷한 미들웨어가 패스스루 SCRAM 인증을 활성화하는 데 사용할 수 있습니다. 그러한 구현의 한 예는 [F.40.1.10절](postgres-fdw.md#POSTGRES-FDW-OPTIONS-CONNECTION-MANAGEMENT)을 참고하세요. 사용자나 클라이언트 애플리케이션이 직접 지정하도록 만들어진 것이 아닙니다.

<a id="LIBPQ-CONNECT-SERVICE"></a>`service`
:   추가 매개변수에 사용할 서비스 이름입니다. 추가 연결 매개변수가 들어 있는 `pg_service.conf`의 서비스 이름을 지정합니다. 이를 통해 애플리케이션은 서비스 이름만 지정할 수 있으므로 연결 매개변수를 중앙에서 관리할 수 있습니다. [32.17절](libpq-pgservice.md)을 참고하세요.

<a id="LIBPQ-CONNECT-TARGET-SESSION-ATTRS"></a>`target_session_attrs`
:   이 옵션은 세션이 받아들여지려면 특정 속성을 가져야 하는지를 결정합니다. 일반적으로 여러 호스트 이름과 함께 사용하여 여러 호스트 중에서 받아들일 수 있는 첫 번째 대안을 선택합니다. 여섯 가지 모드가 있습니다.

    `any`(기본값)
    :   성공한 모든 연결을 받아들일 수 있습니다

    `read-write`
    :   세션이 기본적으로 읽기-쓰기 트랜잭션을 받아들여야 합니다(즉, 서버가 핫 스탠바이 모드가 아니어야 하고 `default_transaction_read_only` 매개변수가 `off`여야 합니다)

    `read-only`
    :   세션이 기본적으로 읽기-쓰기 트랜잭션을 받아들이지 않아야 합니다(위의 반대입니다)

    `primary`
    :   서버가 핫 스탠바이 모드가 아니어야 합니다

    `standby`
    :   서버가 핫 스탠바이 모드여야 합니다

    `prefer-standby`
    :   먼저 대기 서버를 찾으려고 시도하지만, 나열된 호스트 중 대기 서버가 없으면 `any` 모드로 다시 시도합니다

<a id="LIBPQ-CONNECT-LOAD-BALANCE-HOSTS"></a>`load_balance_hosts`
:   클라이언트가 사용 가능한 호스트와 주소에 연결을 시도하는 순서를 제어합니다. 연결 시도가 성공하면 다른 호스트와 주소는 시도하지 않습니다. 이 매개변수는 일반적으로 여러 호스트 이름이나 여러 IP를 반환하는 DNS 레코드와 함께 사용합니다. 이 매개변수를 [target_session_attrs](#LIBPQ-CONNECT-TARGET-SESSION-ATTRS)와 함께 사용하면 예를 들어 대기 서버에만 부하를 분산할 수 있습니다. 성공적으로 연결되고 나면, 반환된 연결에서 이후의 쿼리는 모두 같은 서버로 전송됩니다. 현재 두 가지 모드가 있습니다.

    `disable`(기본값)
    :   호스트 사이의 부하 분산을 수행하지 않습니다. 호스트는 제공된 순서대로 시도하고, 주소는 DNS나 hosts 파일에서 받은 순서대로 시도합니다.

    `random`
    :   호스트와 주소를 무작위 순서로 시도합니다. 이 값은 여러 연결을 동시에, 경우에 따라서는 서로 다른 머신에서 열 때 주로 유용합니다. 이렇게 하면 연결의 부하를 여러 PostgreSQL 서버에 분산할 수 있습니다.

        무작위 부하 분산은 그 무작위적인 특성 때문에 완전히 균일한 분포가 되는 일은 거의 없지만, 통계적으로는 상당히 가까워집니다. 여기서 한 가지 중요한 점은 이 알고리즘이 두 단계의 무작위 선택을 사용한다는 것입니다. 먼저 호스트를 무작위 순서로 확인(resolve)합니다. 그런 다음 다음 호스트를 확인하기 전에, 현재 호스트에 대해 확인된 모든 주소를 무작위 순서로 시도합니다. 이 동작은 어떤 경우에는 각 노드가 받는 연결의 양을 크게 치우치게 할 수 있습니다. 예를 들어 일부 호스트가 다른 호스트보다 더 많은 주소로 확인되는 경우가 그렇습니다. 하지만 그러한 치우침을 의도적으로 사용할 수도 있습니다. 예를 들어 호스트 문자열에 더 큰 서버의 호스트 이름을 여러 번 제공하여 그 서버가 받는 연결의 수를 늘릴 수 있습니다.

        이 값을 사용할 때는 [connect_timeout](#LIBPQ-CONNECT-CONNECT-TIMEOUT)에도 합리적인 값을 구성하는 것이 좋습니다. 그러면 부하 분산에 사용되는 노드 중 하나가 응답하지 않을 때 새 노드를 시도하기 때문입니다.

<a id="LIBPQ-CONNECT-OAUTH-ISSUER"></a>`oauth_issuer`
:   서버가 연결을 위해 OAuth 토큰을 요청할 때 접속할, 신뢰할 수 있는 발급자의 HTTPS URL입니다. 이 매개변수는 모든 OAuth 연결에 필수입니다. 이는 [서버의 HBA 구성](auth-oauth.md)에 있는 `issuer` 설정과 정확히 일치해야 합니다.

    표준 인증 핸드셰이크의 일부로 libpq는 서버에 *디스커버리 문서*, 즉 OAuth 구성 매개변수 집합을 제공하는 URL을 요청합니다. 서버는 `oauth_issuer`의 구성 요소로 직접 구성된 URL을 제공해야 하며, 이 값은 디스커버리 문서 자체에 선언된 발급자 식별자와 정확히 일치해야 합니다. 그렇지 않으면 연결이 실패합니다. 이는 OAuth 클라이언트에 대한 ["혼합 공격(mix-up attack)"](https://mailarchive.ietf.org/arch/msg/oauth/JIVxFBGsJBVtm7ljwJhPUm3Fr-w/)이라는 공격 유형을 막기 위해 필요합니다.

    OAuth 디스커버리에 사용되는 `/.well-known/` URI로 `oauth_issuer`를 명시적으로 설정할 수도 있습니다. 이 경우 서버가 다른 URL을 요구하면 연결이 실패하지만, [사용자 정의 OAuth 흐름](https://www.postgresql.org/docs/19/libpq-oauth.html#LIBPQ-OAUTH-AUTHDATA-HOOKS)이 이전에 캐시된 토큰을 사용하여 표준 핸드셰이크의 속도를 높일 수 있습니다. (이 경우 [oauth_scope](#LIBPQ-CONNECT-OAUTH-SCOPE)도 설정하는 것이 좋습니다. 클라이언트가 서버에 올바른 스코프 설정을 물어볼 기회가 없고, 토큰의 기본 스코프가 연결하기에 충분하지 않을 수 있기 때문입니다.) libpq는 현재 다음과 같은 well-known 엔드포인트를 지원합니다.

    -   `/.well-known/openid-configuration`

    -   `/.well-known/oauth-authorization-server`

    !!! warning "Warning"

        발급자는 OAuth 연결 핸드셰이크 중에 매우 높은 권한을 가집니다. 경험칙으로, 어떤 URL의 운영자가 서버에 대한 접근을 처리하거나 직접 사용자를 사칭해도 괜찮을 만큼 그 운영자를 신뢰하지 않는다면, 그 URL을 `oauth_issuer`로 신뢰해서는 안 됩니다.

<a id="LIBPQ-CONNECT-OAUTH-CLIENT-ID"></a>`oauth_client_id`
:   인가 서버가 발급한 OAuth 2.0 클라이언트 식별자입니다. PostgreSQL 서버가 연결을 위해 [OAuth 토큰을 요청하고](auth-oauth.md) (토큰을 제공하는 [사용자 정의 OAuth 훅](https://www.postgresql.org/docs/19/libpq-oauth.html#LIBPQ-OAUTH-AUTHDATA-HOOKS)이 설치되어 있지 않으면) 이 매개변수를 설정해야 합니다. 그렇지 않으면 연결이 실패합니다.

<a id="LIBPQ-CONNECT-OAUTH-CLIENT-SECRET"></a>`oauth_client_secret`
:   OAuth 인가 서버에 접속할 때 사용할 클라이언트 비밀번호(있는 경우)입니다. 이 매개변수가 필요한지는 OAuth 제공자가 결정합니다. "공개(public)" 클라이언트는 일반적으로 비밀을 사용하지 않는 반면, "기밀(confidential)" 클라이언트는 일반적으로 사용합니다.

<a id="LIBPQ-CONNECT-OAUTH-SCOPE"></a>`oauth_scope`
:   인가 서버로 보내는 접근 요청의 스코프이며, 공백으로 구분된 (비어 있을 수도 있는) OAuth 스코프 식별자의 목록으로 지정합니다. 이 매개변수는 선택 사항이며 고급 용도로 만들어졌습니다.

    보통 클라이언트는 PostgreSQL 서버에서 적절한 스코프 설정을 얻습니다. 이 매개변수를 사용하면 서버가 요청한 스코프 목록은 무시됩니다. 이는 신뢰도가 낮은 서버가 최종 사용자에게 부적절한 접근 스코프를 요청하는 것을 막을 수 있습니다. 하지만 클라이언트의 스코프 설정에 서버가 요구하는 스코프가 들어 있지 않으면 서버가 발급된 토큰을 거부할 가능성이 높으며, 연결이 실패합니다.

    빈 스코프 목록의 의미는 제공자에 따라 다릅니다. OAuth 인가 서버는 무엇이든 간에 "기본 스코프"를 가진 토큰을 발급하거나, 토큰 요청을 완전히 거부할 수 있습니다.

<a id="LIBPQ-CONNECT-OAUTH-CA-FILE"></a>`oauth_ca_file`
:   하나 이상의 SSL 인증 기관(CA) 인증서가 들어 있는 파일의 이름이며, 이 인증서들은 인가 서버와 그 엔드포인트의 신원을 검증하는 데 사용됩니다. 기본적으로 Curl 시스템 인증서 번들이 사용됩니다.

    이 매개변수는 PostgreSQL 서버 인증서의 검증에 영향을 주지 않습니다. 이에 대해서는 대신 [sslrootcert](#LIBPQ-CONNECT-SSLROOTCERT)를 참고하세요.
