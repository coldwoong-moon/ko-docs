<!-- 원문: https://www.postgresql.org/docs/19/libpq-status.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.2. 접속 상태 함수 {#LIBPQ-STATUS}

이 함수들은 기존 데이터베이스 연결 객체의 상태를 조회하는 데 사용할 수 있습니다.

!!! tip "Tip"

    libpq 애플리케이션 프로그래머는 `PGconn` 추상화를 유지하도록 주의해야 합니다. `PGconn`의 내용에 접근하려면 아래에서 설명하는 접근자 함수를 사용하세요. `libpq-int.h`를 사용하여 내부 `PGconn` 필드를 참조하는 것은 권장하지 않습니다. 이 필드들은 향후 변경될 수 있기 때문입니다.

다음 함수는 연결할 때 정해진 매개변수 값을 반환합니다. 이 값은 연결이 유지되는 동안 고정됩니다. 다중 호스트 연결 문자열을 사용하는 경우, 같은 `PGconn` 객체를 사용하여 새 연결을 맺으면 [`PQhost`](#LIBPQ-PQHOST), [`PQport`](#LIBPQ-PQPORT), [`PQpass`](#LIBPQ-PQPASS)의 값이 바뀔 수 있습니다. 다른 값은 `PGconn` 객체의 수명 동안 고정됩니다.

<a id="LIBPQ-PQDB"></a>`PQdb`
:   연결의 데이터베이스 이름을 반환합니다.

    ```text
    char *PQdb(const PGconn *conn);
    ```

<a id="LIBPQ-PQUSER"></a>`PQuser`
:   연결의 사용자 이름을 반환합니다.

    ```text
    char *PQuser(const PGconn *conn);
    ```

<a id="LIBPQ-PQPASS"></a>`PQpass`
:   연결의 비밀번호를 반환합니다.

    ```text
    char *PQpass(const PGconn *conn);
    ```

    [`PQpass`](#LIBPQ-PQPASS)는 연결 매개변수에 지정된 비밀번호를 반환하거나, 지정된 것이 없고 비밀번호를 [비밀번호 파일](libpq-pgpass.md)에서 얻었으면 그 비밀번호를 반환합니다. 후자의 경우 연결 매개변수에 여러 호스트를 지정했으면, 연결이 맺어질 때까지 [`PQpass`](#LIBPQ-PQPASS)의 결과에 의존할 수 없습니다. 연결 상태는 [`PQstatus`](#LIBPQ-PQSTATUS) 함수를 사용하여 확인할 수 있습니다.

<a id="LIBPQ-PQHOST"></a>`PQhost`
:   활성 연결의 서버 호스트 이름을 반환합니다. 이는 호스트 이름이나 IP 주소일 수 있고, Unix 소켓을 통한 연결이면 디렉터리 경로일 수 있습니다. (경로인 경우는 항상 `/`로 시작하는 절대 경로이므로 구별할 수 있습니다.)

    ```text
    char *PQhost(const PGconn *conn);
    ```

    연결 매개변수에 `host`와 `hostaddr`을 모두 지정했으면 [`PQhost`](#LIBPQ-PQHOST)는 `host` 정보를 반환합니다. `hostaddr`만 지정했으면 그것을 반환합니다. 연결 매개변수에 여러 호스트를 지정했으면 [`PQhost`](#LIBPQ-PQHOST)는 실제로 연결된 호스트를 반환합니다.

    `conn` 인수가 `NULL`이면 [`PQhost`](#LIBPQ-PQHOST)는 `NULL`을 반환합니다. 그렇지 않고 호스트 정보를 생성하는 데 오류가 있으면(아마도 연결이 완전히 맺어지지 않았거나 오류가 있었던 경우) 빈 문자열을 반환합니다.

    연결 매개변수에 여러 호스트를 지정했으면, 연결이 맺어질 때까지 [`PQhost`](#LIBPQ-PQHOST)의 결과에 의존할 수 없습니다. 연결 상태는 [`PQstatus`](#LIBPQ-PQSTATUS) 함수를 사용하여 확인할 수 있습니다.

<a id="LIBPQ-PQHOSTADDR"></a>`PQhostaddr`
:   활성 연결의 서버 IP 주소를 반환합니다. 이는 호스트 이름이 확인된 주소이거나, `hostaddr` 매개변수를 통해 제공된 IP 주소일 수 있습니다.

    ```text
    char *PQhostaddr(const PGconn *conn);
    ```

    `conn` 인수가 `NULL`이면 [`PQhostaddr`](#LIBPQ-PQHOSTADDR)은 `NULL`을 반환합니다. 그렇지 않고 호스트 정보를 생성하는 데 오류가 있으면(아마도 연결이 완전히 맺어지지 않았거나 오류가 있었던 경우) 빈 문자열을 반환합니다.

<a id="LIBPQ-PQPORT"></a>`PQport`
:   활성 연결의 포트를 반환합니다.

    ```text
    char *PQport(const PGconn *conn);
    ```

    연결 매개변수에 여러 포트를 지정했으면 [`PQport`](#LIBPQ-PQPORT)는 실제로 연결된 포트를 반환합니다.

    `conn` 인수가 `NULL`이면 [`PQport`](#LIBPQ-PQPORT)는 `NULL`을 반환합니다. 그렇지 않고 포트 정보를 생성하는 데 오류가 있으면(아마도 연결이 완전히 맺어지지 않았거나 오류가 있었던 경우) 빈 문자열을 반환합니다.

    연결 매개변수에 여러 포트를 지정했으면, 연결이 맺어질 때까지 [`PQport`](#LIBPQ-PQPORT)의 결과에 의존할 수 없습니다. 연결 상태는 [`PQstatus`](#LIBPQ-PQSTATUS) 함수를 사용하여 확인할 수 있습니다.

<a id="LIBPQ-PQTTY"></a>`PQtty`
:   이 함수는 더 이상 아무 일도 하지 않지만 하위 호환성을 위해 남아 있습니다. 이 함수는 항상 빈 문자열을 반환하며, `conn` 인수가 `NULL`이면 `NULL`을 반환합니다.

    ```text
    char *PQtty(const PGconn *conn);
    ```

<a id="LIBPQ-PQOPTIONS"></a>`PQoptions`
:   연결 요청에 전달된 명령줄 옵션을 반환합니다.

    ```text
    char *PQoptions(const PGconn *conn);
    ```

다음 함수는 `PGconn` 객체에 대한 작업이 실행됨에 따라 바뀔 수 있는 상태 데이터를 반환합니다.

<a id="LIBPQ-PQSTATUS"></a>`PQstatus`
:   연결의 상태를 반환합니다.

    ```text
    ConnStatusType PQstatus(const PGconn *conn);
    ```

    상태는 여러 값 중 하나일 수 있습니다. 하지만 비동기 연결 절차 밖에서는 그중 `CONNECTION_OK`와 `CONNECTION_BAD` 두 가지만 볼 수 있습니다. 데이터베이스에 대한 정상적인 연결의 상태는 `CONNECTION_OK`입니다. 실패한 연결 시도는 `CONNECTION_BAD` 상태로 알려집니다. 보통 OK 상태는 [`PQfinish`](libpq-connect.md#LIBPQ-PQFINISH)를 호출할 때까지 유지되지만, 통신 장애로 인해 상태가 그보다 일찍 `CONNECTION_BAD`로 바뀔 수 있습니다. 그런 경우 애플리케이션은 [`PQreset`](libpq-connect.md#LIBPQ-PQRESET)을 호출하여 복구를 시도할 수 있습니다.

    반환될 수 있는 다른 상태 코드에 관해서는 [`PQconnectStartParams`](libpq-connect.md#LIBPQ-PQCONNECTSTARTPARAMS), `PQconnectStart`, `PQconnectPoll` 항목을 참고하세요.

<a id="LIBPQ-PQTRANSACTIONSTATUS"></a>`PQtransactionStatus`
:   서버의 현재 트랜잭션 상태를 반환합니다.

    ```text
    PGTransactionStatusType PQtransactionStatus(const PGconn *conn);
    ```

    상태는 `PQTRANS_IDLE`(현재 유휴 상태), `PQTRANS_ACTIVE`(명령이 진행 중), `PQTRANS_INTRANS`(유휴 상태이며 유효한 트랜잭션 블록 안에 있음), `PQTRANS_INERROR`(유휴 상태이며 실패한 트랜잭션 블록 안에 있음)일 수 있습니다. 연결에 문제가 있으면 `PQTRANS_UNKNOWN`이 보고됩니다. `PQTRANS_ACTIVE`는 쿼리를 서버에 보냈고 아직 완료되지 않았을 때만 보고됩니다.

<a id="LIBPQ-PQPARAMETERSTATUS"></a>`PQparameterStatus`
:   서버의 현재 매개변수 설정을 조회합니다.

    ```text
    const char *PQparameterStatus(const PGconn *conn, const char *paramName);
    ```

    특정 매개변수 값은 연결을 시작할 때나 값이 바뀔 때마다 서버가 자동으로 보고합니다. [`PQparameterStatus`](#LIBPQ-PQPARAMETERSTATUS)를 사용하여 이 설정을 조회할 수 있습니다. 알고 있는 매개변수이면 현재 값을 반환하고, 알 수 없는 매개변수이면 `NULL`을 반환합니다.

    현재 릴리스에서 보고되는 매개변수는 다음과 같습니다.

    -   `application_name`
    -   `client_encoding`
    -   `DateStyle`
    -   `default_transaction_read_only`
    -   `in_hot_standby`
    -   `integer_datetimes`
    -   `IntervalStyle`
    -   `is_superuser`
    -   `scram_iterations`
    -   `search_path`
    -   `server_encoding`
    -   `server_version`
    -   `session_authorization`
    -   `standard_conforming_strings`
    -   `TimeZone`

    (`default_transaction_read_only`와 `in_hot_standby`는 14 이전 릴리스에서 보고되지 않았고, `scram_iterations`는 16 이전 릴리스에서 보고되지 않았으며, `search_path`는 18 이전 릴리스에서 보고되지 않았습니다.) `server_version`과 `server_encoding`은 시작 후에 바뀔 수 없다는 점에 유의하세요. 또한 `integer_datetimes`는 릴리스 9.5 이상에서 항상 `on`이고, `standard_conforming_strings`는 릴리스 19 이상에서 항상 `on`입니다.

    반환된 포인터는 `const`로 선언되어 있지만, 실제로는 `PGconn` 구조체와 연관된 변경 가능한 저장 공간을 가리킵니다. 포인터가 여러 쿼리에 걸쳐 유효하게 유지될 것이라고 가정하는 것은 현명하지 않습니다.

<a id="LIBPQ-PQFULLPROTOCOLVERSION"></a>`PQfullProtocolVersion`
:   사용 중인 프런트엔드/백엔드 프로토콜을 조회합니다.

    ```text
    int PQfullProtocolVersion(const PGconn *conn);
    ```

    애플리케이션은 특정 기능이 지원되는지 판단하기 위해 이 함수를 사용할 수 있습니다. 결과는 서버의 메이저 버전 번호에 10000을 곱하고 마이너 버전 번호를 더하여 만듭니다. 예를 들어 버전 3.2는 30002로, 버전 4.0은 40000으로 반환됩니다. 연결에 문제가 있으면 0이 반환됩니다. 3.0 프로토콜은 PostgreSQL 서버 버전 7.4 이상에서 지원됩니다.

    프로토콜 버전은 연결 시작이 완료된 뒤에는 바뀌지 않지만, 이론적으로 연결을 재설정하는 동안에는 바뀔 수 있습니다.

<a id="LIBPQ-PQPROTOCOLVERSION"></a>`PQprotocolVersion`
:   프런트엔드/백엔드 프로토콜의 메이저 버전을 조회합니다.

    ```text
    int PQprotocolVersion(const PGconn *conn);
    ```

    [`PQfullProtocolVersion`](#LIBPQ-PQFULLPROTOCOLVERSION)과 달리 이 함수는 사용 중인 메이저 프로토콜 버전만 반환하지만, 버전 7.4까지 거슬러 올라가는 더 넓은 범위의 libpq 릴리스에서 지원됩니다. 현재 가능한 값은 3(3.0 프로토콜) 또는 0(연결에 문제가 있음)입니다. 릴리스 버전 14.0 이전에는 libpq가 추가로 2(2.0 프로토콜)를 반환할 수 있었습니다.

<a id="LIBPQ-PQSERVERVERSION"></a>`PQserverVersion`
:   서버 버전을 나타내는 정수를 반환합니다.

    ```text
    int PQserverVersion(const PGconn *conn);
    ```

    애플리케이션은 연결된 데이터베이스 서버의 버전을 알아내기 위해 이 함수를 사용할 수 있습니다. 결과는 서버의 메이저 버전 번호에 10000을 곱하고 마이너 버전 번호를 더하여 만듭니다. 예를 들어 버전 10.1은 100001로, 버전 11.0은 110000으로 반환됩니다. 연결에 문제가 있으면 0이 반환됩니다.

    메이저 버전 10 이전에는 PostgreSQL이 세 부분으로 된 버전 번호를 사용했으며, 처음 두 부분이 함께 메이저 버전을 나타냈습니다. 그러한 버전의 경우 [`PQserverVersion`](#LIBPQ-PQSERVERVERSION)은 각 부분에 두 자리를 사용합니다. 예를 들어 버전 9.1.5는 90105로, 버전 9.2.0은 90200으로 반환됩니다.

    따라서 기능 호환성을 판단할 목적으로 논리적 메이저 버전 번호를 구하려면, 애플리케이션은 [`PQserverVersion`](#LIBPQ-PQSERVERVERSION)의 결과를 10000이 아니라 100으로 나누어야 합니다. 모든 릴리스 계열에서 마이너 릴리스(버그 수정 릴리스) 사이에는 마지막 두 자리만 다릅니다.

<a id="LIBPQ-PQERRORMESSAGE"></a>`PQerrorMessage`
:   연결에 대한 작업에서 가장 최근에 생성된 오류 메시지를 반환합니다.

    ```text
    char *PQerrorMessage(const PGconn *conn);
    ```

    거의 모든 libpq 함수는 실패하면 [`PQerrorMessage`](#LIBPQ-PQERRORMESSAGE)에 대한 메시지를 설정합니다. libpq의 관례에 따라 비어 있지 않은 [`PQerrorMessage`](#LIBPQ-PQERRORMESSAGE) 결과는 여러 줄로 구성될 수 있으며 끝에 줄바꿈이 포함된다는 점에 유의하세요. 호출자는 결과를 직접 해제하면 안 됩니다. 연관된 `PGconn` 핸들을 [`PQfinish`](libpq-connect.md#LIBPQ-PQFINISH)에 전달할 때 해제됩니다. `PGconn` 구조체에 대한 여러 작업에 걸쳐 결과 문자열이 그대로 유지될 것으로 기대해서는 안 됩니다.

<a id="LIBPQ-PQSOCKET"></a>`PQsocket`
:   서버에 대한 연결 소켓의 파일 디스크립터 번호를 얻습니다. 유효한 디스크립터는 0보다 크거나 같으며, 결과 -1은 현재 열려 있는 서버 연결이 없음을 나타냅니다. (이는 정상적인 작업 중에는 바뀌지 않지만, 연결을 설정하거나 재설정하는 동안에는 바뀔 수 있습니다.)

    ```text
    int PQsocket(const PGconn *conn);
    ```

<a id="LIBPQ-PQBACKENDPID"></a>`PQbackendPID`
:   이 연결을 처리하는 백엔드 프로세스의 프로세스 ID(PID)를 반환합니다.

    ```text
    int PQbackendPID(const PGconn *conn);
    ```

    백엔드 PID는 디버깅 목적과 (알림을 보내는 백엔드 프로세스의 PID가 포함된) `NOTIFY` 메시지와 비교하는 데 유용합니다. 이 PID는 로컬 호스트가 아니라 데이터베이스 서버 호스트에서 실행 중인 프로세스에 속한다는 점에 유의하세요!

<a id="LIBPQ-PQCONNECTIONNEEDSPASSWORD"></a>`PQconnectionNeedsPassword`
:   연결 인증 방법에 비밀번호가 필요했지만 사용할 수 있는 비밀번호가 없었으면 참(1)을 반환합니다. 그렇지 않으면 거짓(0)을 반환합니다.

    ```text
    int PQconnectionNeedsPassword(const PGconn *conn);
    ```

    이 함수는 연결 시도가 실패한 뒤에 사용자에게 비밀번호를 요청할지 결정하는 데 적용할 수 있습니다.

<a id="LIBPQ-PQCONNECTIONUSEDPASSWORD"></a>`PQconnectionUsedPassword`
:   연결 인증 방법이 비밀번호를 사용했으면 참(1)을 반환합니다. 그렇지 않으면 거짓(0)을 반환합니다.

    ```text
    int PQconnectionUsedPassword(const PGconn *conn);
    ```

    이 함수는 연결 시도가 실패하거나 성공한 뒤에 서버가 비밀번호를 요구했는지 감지하는 데 적용할 수 있습니다.

<a id="LIBPQ-PQCONNECTIONUSEDGSSAPI"></a>`PQconnectionUsedGSSAPI`
:   연결 인증 방법이 GSSAPI를 사용했으면 참(1)을 반환합니다. 그렇지 않으면 거짓(0)을 반환합니다.

    ```text
    int PQconnectionUsedGSSAPI(const PGconn *conn);
    ```

    이 함수는 연결이 GSSAPI로 인증되었는지 감지하는 데 적용할 수 있습니다.

다음 함수는 SSL과 관련된 정보를 반환합니다. 이 정보는 보통 연결이 맺어진 뒤에는 바뀌지 않습니다.

<a id="LIBPQ-PQSSLINUSE"></a>`PQsslInUse`
:   연결이 SSL을 사용하면 참(1)을, 그렇지 않으면 거짓(0)을 반환합니다.

    ```text
    int PQsslInUse(const PGconn *conn);
    ```

<a id="LIBPQ-PQSSLATTRIBUTE"></a>`PQsslAttribute`
:   연결에 관한 SSL 관련 정보를 반환합니다.

    ```text
    const char *PQsslAttribute(const PGconn *conn, const char *attribute_name);
    ```

    사용할 수 있는 어트리뷰트의 목록은 사용 중인 SSL 라이브러리와 연결 유형에 따라 다릅니다. 연결이 SSL을 사용하지 않거나 지정한 어트리뷰트 이름이 사용 중인 라이브러리에 정의되어 있지 않으면 NULL을 반환합니다.

    다음 어트리뷰트는 일반적으로 사용할 수 있습니다.

    `library`
    :   사용 중인 SSL 구현의 이름입니다. (현재는 `"OpenSSL"`만 구현되어 있습니다)

    `protocol`
    :   사용 중인 SSL/TLS 버전입니다. 일반적인 값은 `"TLSv1"`, `"TLSv1.1"`, `"TLSv1.2"`이지만, 다른 프로토콜을 사용하면 구현이 다른 문자열을 반환할 수 있습니다.

    `key_bits`
    :   암호화 알고리즘이 사용하는 키 비트의 수입니다.

    `cipher`
    :   사용된 암호 스위트의 짧은 이름입니다. 예를 들면 `"DHE-RSA-DES-CBC3-SHA"`입니다. 이름은 각 SSL 구현에 따라 다릅니다.

    `compression`
    :   SSL 압축을 사용 중이면 "on"을 반환하고, 그렇지 않으면 "off"를 반환합니다.

    `alpn`
    :   TLS 애플리케이션 계층 프로토콜 협상(ALPN) 확장이 선택한 애플리케이션 프로토콜입니다. libpq가 지원하는 유일한 프로토콜은 `postgresql`이므로, 이는 주로 서버가 ALPN을 지원했는지 확인하는 데 유용합니다. ALPN을 사용하지 않았으면 빈 문자열입니다.

    특수한 경우로, `conn` 인수로 NULL을 전달하여 연결 없이 `library` 어트리뷰트를 조회할 수 있습니다. 결과는 기본 SSL 라이브러리 이름이거나, libpq가 SSL 지원 없이 컴파일되었으면 NULL입니다. (PostgreSQL 버전 15 이전에는 `conn` 인수로 NULL을 전달하면 항상 결과가 NULL이었습니다. 이 경우에 대해 새 구현과 이전 구현을 구별해야 하는 클라이언트 프로그램은 기능 매크로 `LIBPQ_HAS_SSL_LIBRARY_DETECTION`을 확인할 수 있습니다.)

<a id="LIBPQ-PQSSLATTRIBUTENAMES"></a>`PQsslAttributeNames`
:   `PQsslAttribute()`에 사용할 수 있는 SSL 어트리뷰트 이름의 배열을 반환합니다. 배열은 NULL 포인터로 끝납니다.

    ```text
    const char * const * PQsslAttributeNames(const PGconn *conn);
    ```

    `conn`이 NULL이면 기본 SSL 라이브러리에서 사용할 수 있는 어트리뷰트를 반환하거나, libpq가 SSL 지원 없이 컴파일되었으면 빈 목록을 반환합니다. `conn`이 NULL이 아니면 연결에 사용 중인 SSL 라이브러리에서 사용할 수 있는 어트리뷰트를 반환하거나, 연결이 암호화되어 있지 않으면 빈 목록을 반환합니다.

<a id="LIBPQ-PQSSLSTRUCT"></a>`PQsslStruct`
:   연결을 설명하는, SSL 구현에 특정한 객체에 대한 포인터를 반환합니다. 연결이 암호화되어 있지 않거나 요청한 유형의 객체를 연결의 SSL 구현에서 사용할 수 없으면 NULL을 반환합니다.

    ```text
    void *PQsslStruct(const PGconn *conn, const char *struct_name);
    ```

    사용할 수 있는 구조체는 사용 중인 SSL 구현에 따라 다릅니다. OpenSSL의 경우 `OpenSSL`이라는 이름으로 사용할 수 있는 구조체가 하나 있으며, OpenSSL의 `SSL` 구조체에 대한 포인터를 반환합니다. 이 함수를 사용하려면 다음과 같은 코드를 사용할 수 있습니다.

    ```text
    #include <libpq-fe.h>
    #include <openssl/ssl.h>

    ...

        SSL *ssl;

        dbconn = PQconnectdb(...);
        ...

        ssl = PQsslStruct(dbconn, "OpenSSL");
        if (ssl)
        {
            /* use OpenSSL functions to access ssl */
        }
    ```

    이 구조체는 암호화 수준을 확인하고, 서버 인증서를 검사하는 등의 작업에 사용할 수 있습니다. 이 구조체에 관한 정보는 OpenSSL 문서를 참고하세요.

<a id="LIBPQ-PQGETSSL"></a>`PQgetssl`
:   연결에 사용된 SSL 구조체를 반환하거나, SSL을 사용하지 않으면 NULL을 반환합니다.

    ```text
    void *PQgetssl(const PGconn *conn);
    ```

    이 함수는 `PQsslStruct(conn, "OpenSSL")`과 동등합니다. 반환되는 구조체는 OpenSSL에 특정한 것이며 다른 SSL 구현을 사용하면 사용할 수 없으므로, 새 애플리케이션에서는 사용하지 않아야 합니다. 연결이 SSL을 사용하는지 확인하려면 대신 [`PQsslInUse`](#LIBPQ-PQSSLINUSE)를 호출하고, 연결에 관한 자세한 내용을 얻으려면 [`PQsslAttribute`](#LIBPQ-PQSSLATTRIBUTE)를 사용하세요.
