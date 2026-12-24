<!-- 원문: https://www.postgresql.org/docs/19/libpq-cancel.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.7. 진행 중인 쿼리 취소하기 {#LIBPQ-CANCEL}

## 32.7.1. 취소 요청을 보내는 함수 {#LIBPQ-CANCEL-FUNCTIONS}

<a id="LIBPQ-PQCANCELCREATE"></a>`PQcancelCreate`
:   취소 요청을 보낼 수 있는 연결을 준비합니다.

    ```text
    PGcancelConn *PQcancelCreate(PGconn *conn);
    ```

    [`PQcancelCreate`](#LIBPQ-PQCANCELCREATE)는 `PGcancelConn` 객체를 생성하지만, 이 연결을 통해 취소 요청을 즉시 보내기 시작하지는 않습니다. 이 연결을 통해 [`PQcancelBlocking`](#LIBPQ-PQCANCELBLOCKING)을 사용하여 차단 방식으로, [`PQcancelStart`](#LIBPQ-PQCANCELSTART)를 사용하여 비차단 방식으로 취소 요청을 보낼 수 있습니다. 반환 값을 [`PQcancelStatus`](#LIBPQ-PQCANCELSTATUS)에 전달하여 `PGcancelConn` 객체가 성공적으로 생성되었는지 확인할 수 있습니다. `PGcancelConn` 객체는 애플리케이션이 직접 접근하도록 만들어지지 않은 불투명 구조체입니다. 이 `PGcancelConn` 객체를 사용하면 원래 연결에서 실행 중인 쿼리를 스레드 안전한 방식으로 취소할 수 있습니다.

    취소 요청을 위한 연결을 설정할 때 원래 클라이언트의 많은 연결 매개변수가 재사용됩니다. 중요한 점은, 원래 연결에 (`sslmode`나 `gssencmode`를 사용한) 연결의 암호화 및/또는 대상 호스트의 검증이 필요하면, 취소 요청을 위한 연결도 이와 같은 요구 사항으로 맺어진다는 것입니다. 하지만 클라이언트의 인증 중이나 인증 후에만 사용되는 연결 옵션은 무시됩니다. 취소 요청에는 인증이 필요하지 않으며, 취소 요청을 제출한 직후에 연결이 닫히기 때문입니다.

    `PQcancelCreate`가 널이 아닌 포인터를 반환하면, 사용을 마쳤을 때 구조체와 연관된 메모리 블록을 처분하기 위해 [`PQcancelFinish`](#LIBPQ-PQCANCELFINISH)를 호출해야 한다는 점에 유의하세요. 취소 요청이 실패하거나 중단되었더라도 이렇게 해야 합니다.

<a id="LIBPQ-PQCANCELBLOCKING"></a>`PQcancelBlocking`
:   서버가 현재 명령의 처리를 중단하도록 차단 방식으로 요청합니다.

    ```text
    int PQcancelBlocking(PGcancelConn *cancelConn);
    ```

    요청은 주어진 `PGcancelConn`을 통해 이루어지며, 이는 [`PQcancelCreate`](#LIBPQ-PQCANCELCREATE)로 생성해야 합니다. [`PQcancelBlocking`](#LIBPQ-PQCANCELBLOCKING)의 반환 값은 취소 요청을 성공적으로 보냈으면 1이고, 그렇지 않으면 0입니다. 실패했으면 [`PQcancelErrorMessage`](#LIBPQ-PQCANCELERRORMESSAGE)를 사용하여 오류 메시지를 가져올 수 있습니다.

    하지만 취소를 성공적으로 보냈다고 해서 요청이 효과가 있을 것이라는 보장은 없습니다. 취소가 효과가 있으면 취소되는 명령은 일찍 종료되고 오류 결과를 반환합니다. 취소가 실패하면(예를 들어 서버가 이미 명령의 처리를 마쳤기 때문에) 눈에 보이는 결과가 전혀 없습니다.

<a id="LIBPQ-PQCANCELSTART"></a>`PQcancelStart`
`PQcancelPoll`
:   서버가 현재 명령의 처리를 중단하도록 비차단 방식으로 요청합니다.

    ```text
    int PQcancelStart(PGcancelConn *cancelConn);

    PostgresPollingStatusType PQcancelPoll(PGcancelConn *cancelConn);
    ```

    요청은 주어진 `PGcancelConn`을 통해 이루어지며, 이는 [`PQcancelCreate`](#LIBPQ-PQCANCELCREATE)로 생성해야 합니다. [`PQcancelStart`](#LIBPQ-PQCANCELSTART)의 반환 값은 취소 요청을 시작할 수 있었으면 1이고, 그렇지 않으면 0입니다. 실패했으면 [`PQcancelErrorMessage`](#LIBPQ-PQCANCELERRORMESSAGE)를 사용하여 오류 메시지를 가져올 수 있습니다.

    `PQcancelStart`가 성공하면, 다음 단계는 libpq가 취소 연결 절차를 진행할 수 있도록 libpq를 폴링하는 것입니다. [`PQcancelSocket`](#LIBPQ-PQCANCELSOCKET)을 사용하여 데이터베이스 연결의 기반이 되는 소켓의 디스크립터를 얻습니다. (주의: `PQcancelPoll` 호출 사이에 소켓이 그대로 유지된다고 가정하지 마세요.) 다음과 같이 반복합니다. `PQcancelPoll(cancelConn)`이 마지막으로 `PGRES_POLLING_READING`을 반환했으면 (`select()`, `poll()` 또는 비슷한 시스템 함수가 나타내는 대로) 소켓을 읽을 준비가 될 때까지 기다립니다. 그런 다음 `PQcancelPoll(cancelConn)`을 다시 호출합니다. 반대로 `PQcancelPoll(cancelConn)`이 마지막으로 `PGRES_POLLING_WRITING`을 반환했으면 소켓에 쓸 준비가 될 때까지 기다린 다음 `PQcancelPoll(cancelConn)`을 다시 호출합니다. 첫 번째 반복에서는, 즉 아직 `PQcancelPoll(cancelConn)`을 호출하지 않았으면 마지막으로 `PGRES_POLLING_WRITING`을 반환한 것처럼 동작합니다. `PQcancelPoll(cancelConn)`이 연결 절차가 실패했음을 나타내는 `PGRES_POLLING_FAILED`나 취소 요청을 성공적으로 보냈음을 나타내는 `PGRES_POLLING_OK`를 반환할 때까지 이 루프를 계속합니다.

    하지만 취소를 성공적으로 보냈다고 해서 요청이 효과가 있을 것이라는 보장은 없습니다. 취소가 효과가 있으면 취소되는 명령은 일찍 종료되고 오류 결과를 반환합니다. 취소가 실패하면(예를 들어 서버가 이미 명령의 처리를 마쳤기 때문에) 눈에 보이는 결과가 전혀 없습니다.

    연결하는 동안 언제든지 [`PQcancelStatus`](#LIBPQ-PQCANCELSTATUS)를 호출하여 연결 상태를 확인할 수 있습니다. 이 호출이 `CONNECTION_BAD`를 반환하면 취소 절차가 실패한 것이고, `CONNECTION_OK`를 반환하면 취소 요청을 성공적으로 보낸 것입니다. 이 두 상태는 위에서 설명한 `PQcancelPoll`의 반환 값으로도 똑같이 감지할 수 있습니다. 비동기 연결 절차 중에는(그리고 그동안에만) 다른 상태도 발생할 수 있습니다. 이들은 연결 절차의 현재 단계를 나타내며, 예를 들어 사용자에게 피드백을 제공하는 데 유용할 수 있습니다. 이 상태는 다음과 같습니다.

    <a id="LIBPQ-CANCEL-CONNECTION-ALLOCATED"></a>`CONNECTION_ALLOCATED`
    :   실제로 소켓을 열기 위해 [`PQcancelStart`](#LIBPQ-PQCANCELSTART)나 [`PQcancelBlocking`](#LIBPQ-PQCANCELBLOCKING)이 호출되기를 기다리는 중입니다. 이는 [`PQcancelCreate`](#LIBPQ-PQCANCELCREATE)나 [`PQcancelReset`](#LIBPQ-PQCANCELRESET)을 호출한 직후의 연결 상태입니다. 이 시점에는 아직 서버에 대한 연결이 시작되지 않았습니다. 실제로 취소 요청을 보내기 시작하려면 [`PQcancelStart`](#LIBPQ-PQCANCELSTART)나 [`PQcancelBlocking`](#LIBPQ-PQCANCELBLOCKING)을 사용하세요.

    <a id="LIBPQ-CANCEL-CONNECTION-STARTED"></a>`CONNECTION_STARTED`
    :   연결이 맺어지기를 기다리는 중입니다.

    <a id="LIBPQ-CANCEL-CONNECTION-MADE"></a>`CONNECTION_MADE`
    :   연결이 정상이며, 보내기를 기다리는 중입니다.

    <a id="LIBPQ-CANCEL-CONNECTION-AWAITING-RESPONSE"></a>`CONNECTION_AWAITING_RESPONSE`
    :   서버의 응답을 기다리는 중입니다.

    <a id="LIBPQ-CANCEL-CONNECTION-SSL-STARTUP"></a>`CONNECTION_SSL_STARTUP`
    :   SSL 암호화를 협상하는 중입니다.

    <a id="LIBPQ-CANCEL-CONNECTION-GSS-STARTUP"></a>`CONNECTION_GSS_STARTUP`
    :   GSS 암호화를 협상하는 중입니다.

    이 상수들은 (호환성을 유지하기 위해) 계속 남아 있겠지만, 애플리케이션은 이들이 특정 순서로 발생한다거나, 발생하기는 한다거나, 상태가 항상 여기에 문서화된 값 중 하나라는 데 결코 의존해서는 안 된다는 점에 유의하세요. 애플리케이션은 다음과 같이 할 수 있습니다.

    ```text
    switch(PQcancelStatus(conn))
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

    `PQcancelPoll`을 사용할 때 연결 매개변수 `connect_timeout`은 무시됩니다. 지나치게 많은 시간이 지났는지 판단하는 것은 애플리케이션의 책임입니다. 그 외에는 `PQcancelStart` 다음에 `PQcancelPoll` 루프를 실행하는 것이 [`PQcancelBlocking`](#LIBPQ-PQCANCELBLOCKING)과 동등합니다.

<a id="LIBPQ-PQCANCELSTATUS"></a>`PQcancelStatus`
:   취소 연결의 상태를 반환합니다.

    ```text
    ConnStatusType PQcancelStatus(const PGcancelConn *cancelConn);
    ```

    상태는 여러 값 중 하나일 수 있습니다. 하지만 비동기 취소 절차 밖에서는 그중 `CONNECTION_ALLOCATED`, `CONNECTION_OK`, `CONNECTION_BAD` 세 가지만 볼 수 있습니다. [`PQcancelCreate`](#LIBPQ-PQCANCELCREATE)를 사용하여 성공적으로 생성된 `PGcancelConn`의 초기 상태는 `CONNECTION_ALLOCATED`입니다. 성공적으로 보낸 취소 요청의 상태는 `CONNECTION_OK`입니다. 실패한 취소 시도는 `CONNECTION_BAD` 상태로 알려집니다. OK 상태는 [`PQcancelFinish`](#LIBPQ-PQCANCELFINISH)나 [`PQcancelReset`](#LIBPQ-PQCANCELRESET)을 호출할 때까지 유지됩니다.

    반환될 수 있는 다른 상태 코드에 관해서는 [`PQcancelStart`](#LIBPQ-PQCANCELSTART) 항목을 참고하세요.

    하지만 취소를 성공적으로 보냈다고 해서 요청이 효과가 있을 것이라는 보장은 없습니다. 취소가 효과가 있으면 취소되는 명령은 일찍 종료되고 오류 결과를 반환합니다. 취소가 실패하면(예를 들어 서버가 이미 명령의 처리를 마쳤기 때문에) 눈에 보이는 결과가 전혀 없습니다.

<a id="LIBPQ-PQCANCELSOCKET"></a>`PQcancelSocket`
:   서버에 대한 취소 연결 소켓의 파일 디스크립터 번호를 얻습니다.

    ```text
    int PQcancelSocket(const PGcancelConn *cancelConn);
    ```

    유효한 디스크립터는 0보다 크거나 같으며, 결과 -1은 현재 열려 있는 서버 연결이 없음을 나타냅니다. 이는 `PGcancelConn`에 대해 이 절의 함수를 호출하면([`PQcancelErrorMessage`](#LIBPQ-PQCANCELERRORMESSAGE)와 `PQcancelSocket` 자체는 제외) 그 결과로 바뀔 수 있습니다.

<a id="LIBPQ-PQCANCELERRORMESSAGE"></a>`PQcancelErrorMessage`
:   취소 연결에 대한 작업에서 가장 최근에 생성된 오류 메시지를 반환합니다.

    ```text
    char *PQcancelErrorMessage(const PGcancelConn *cancelconn);
    ```

    `PGcancelConn`을 받는 거의 모든 libpq 함수는 실패하면 [`PQcancelErrorMessage`](#LIBPQ-PQCANCELERRORMESSAGE)에 대한 메시지를 설정합니다. libpq의 관례에 따라 비어 있지 않은 [`PQcancelErrorMessage`](#LIBPQ-PQCANCELERRORMESSAGE) 결과는 여러 줄로 구성될 수 있으며 끝에 줄바꿈이 포함된다는 점에 유의하세요. 호출자는 결과를 직접 해제하면 안 됩니다. 연관된 `PGcancelConn` 핸들을 [`PQcancelFinish`](#LIBPQ-PQCANCELFINISH)에 전달할 때 해제됩니다. `PGcancelConn` 구조체에 대한 여러 작업에 걸쳐 결과 문자열이 그대로 유지될 것으로 기대해서는 안 됩니다.

<a id="LIBPQ-PQCANCELFINISH"></a>`PQcancelFinish`
:   취소 연결을 닫습니다(아직 취소 요청을 보내는 것을 마치지 않은 경우). `PGcancelConn` 객체가 사용하는 메모리도 해제합니다.

    ```text
    void PQcancelFinish(PGcancelConn *cancelConn);
    ```

    ([`PQcancelStatus`](#LIBPQ-PQCANCELSTATUS)가 나타내는 대로) 취소 시도가 실패하더라도, 애플리케이션은 [`PQcancelFinish`](#LIBPQ-PQCANCELFINISH)를 호출하여 `PGcancelConn` 객체가 사용하는 메모리를 해제해야 한다는 점에 유의하세요. [`PQcancelFinish`](#LIBPQ-PQCANCELFINISH)를 호출한 뒤에는 `PGcancelConn` 포인터를 다시 사용하면 안 됩니다.

<a id="LIBPQ-PQCANCELRESET"></a>`PQcancelReset`
:   새 취소 연결에 재사용할 수 있도록 `PGcancelConn`을 재설정합니다.

    ```text
    void PQcancelReset(PGcancelConn *cancelConn);
    ```

    `PGcancelConn`이 현재 취소 요청을 보내는 데 사용되고 있으면 이 연결은 닫힙니다. 그런 다음 새 취소 요청을 보내는 데 사용할 수 있도록 `PGcancelConn` 객체를 준비합니다.

    이를 사용하면 하나의 `PGconn`에 대해 `PGcancelConn`을 하나 생성하고, 원래 `PGconn`의 수명 동안 여러 번 재사용할 수 있습니다.

## 32.7.2. 취소 요청을 보내는 구식 함수 {#LIBPQ-CANCEL-DEPRECATED}

이 함수들은 취소 요청을 보내는 예전 방법입니다. 여전히 동작하지만, 원래 연결에서 암호화를 요구하도록 `sslmode`나 `gssencmode`를 지정했더라도 취소 요청을 암호화된 방식으로 보내지 않으므로 사용 중단되었습니다. 따라서 새 코드에서 이 예전 방법을 사용하는 것은 강력히 권장하지 않으며, 기존 코드도 새 함수를 사용하도록 변경할 것을 권장합니다.

<a id="LIBPQ-PQGETCANCEL"></a>`PQgetCancel`
:   [`PQcancel`](#LIBPQ-PQCANCEL)을 사용하여 명령을 취소하는 데 필요한 정보가 들어 있는 데이터 구조를 생성합니다.

    ```text
    PGcancel *PQgetCancel(PGconn *conn);
    ```

    [`PQgetCancel`](#LIBPQ-PQGETCANCEL)은 `PGconn` 연결 객체가 주어지면 `PGcancel` 객체를 생성합니다. 주어진 `conn`이 `NULL`이거나 유효하지 않은 연결이면 `NULL`을 반환합니다. `PGcancel` 객체는 애플리케이션이 직접 접근하도록 만들어지지 않은 불투명 구조체이며, [`PQcancel`](#LIBPQ-PQCANCEL)이나 [`PQfreeCancel`](#LIBPQ-PQFREECANCEL)에만 전달할 수 있습니다.

<a id="LIBPQ-PQFREECANCEL"></a>`PQfreeCancel`
:   [`PQgetCancel`](#LIBPQ-PQGETCANCEL)이 생성한 데이터 구조를 해제합니다.

    ```text
    void PQfreeCancel(PGcancel *cancel);
    ```

    [`PQfreeCancel`](#LIBPQ-PQFREECANCEL)은 이전에 [`PQgetCancel`](#LIBPQ-PQGETCANCEL)이 생성한 데이터 객체를 해제합니다.

<a id="LIBPQ-PQCANCEL"></a>`PQcancel`
:   [`PQcancel`](#LIBPQ-PQCANCEL)은 [`PQcancelBlocking`](#LIBPQ-PQCANCELBLOCKING)의 사용 중단된 안전하지 않은 변형이지만, 시그널 핸들러 안에서 안전하게 사용할 수 있는 것입니다.

    ```text
    int PQcancel(PGcancel *cancel, char *errbuf, int errbufsize);
    ```

    [`PQcancel`](#LIBPQ-PQCANCEL)은 하위 호환성을 위해서만 존재합니다. 대신 [`PQcancelBlocking`](#LIBPQ-PQCANCELBLOCKING)을 사용해야 합니다. [`PQcancel`](#LIBPQ-PQCANCEL)의 유일한 이점은 `errbuf`가 시그널 핸들러의 지역 변수이면 시그널 핸들러에서 안전하게 호출할 수 있다는 것입니다. 하지만 이는 일반적으로 이 함수가 가진 보안 문제를 감수할 만큼 큰 이점으로 여겨지지 않습니다.

    [`PQcancel`](#LIBPQ-PQCANCEL)에 관한 한 `PGcancel` 객체는 읽기 전용이므로, `PGconn` 객체를 조작하는 스레드와 별개인 스레드에서도 호출할 수 있습니다.

    [`PQcancel`](#LIBPQ-PQCANCEL)의 반환 값은 취소 요청을 성공적으로 보냈으면 1이고, 그렇지 않으면 0입니다. 그렇지 않은 경우 `errbuf`에 설명이 담긴 오류 메시지가 채워집니다. `errbuf`는 크기가 `errbufsize`인 char 배열이어야 합니다(권장 크기는 256바이트입니다).

<a id="LIBPQ-PQREQUESTCANCEL"></a>`PQrequestCancel`
:   [`PQrequestCancel`](#LIBPQ-PQREQUESTCANCEL)은 [`PQcancelBlocking`](#LIBPQ-PQCANCELBLOCKING)의 사용 중단된 안전하지 않은 변형입니다.

    ```text
    int PQrequestCancel(PGconn *conn);
    ```

    [`PQrequestCancel`](#LIBPQ-PQREQUESTCANCEL)은 하위 호환성을 위해서만 존재합니다. 대신 [`PQcancelBlocking`](#LIBPQ-PQCANCELBLOCKING)을 사용해야 합니다. [`PQcancelBlocking`](#LIBPQ-PQCANCELBLOCKING) 대신 [`PQrequestCancel`](#LIBPQ-PQREQUESTCANCEL)을 사용하는 이점은 없습니다.

    서버가 현재 명령의 처리를 중단하도록 요청합니다. 이 함수는 `PGconn` 객체에 직접 작용하며, 실패하면 오류 메시지를 `PGconn` 객체에 저장합니다(여기서 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)로 가져올 수 있습니다). 기능은 같지만, `PGconn`의 오류 메시지를 덮어쓰면 그 연결에서 현재 진행 중인 작업이 엉망이 될 수 있으므로, 이 방식은 멀티스레드 프로그램이나 시그널 핸들러 안에서 안전하지 않습니다.
