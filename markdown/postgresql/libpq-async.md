<!-- 원문: https://www.postgresql.org/docs/19/libpq-async.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.4. 비동기 명령 처리 {#LIBPQ-ASYNC}

[`PQexec`](libpq-exec.md#LIBPQ-PQEXEC) 함수는 일반적인 동기 애플리케이션에서 명령을 제출하는 데 적합합니다. 하지만 일부 사용자에게는 중요할 수 있는 몇 가지 단점이 있습니다.

-   [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)은 명령이 완료되기를 기다립니다. 애플리케이션에는 해야 할 다른 작업(사용자 인터페이스 유지 등)이 있을 수 있으며, 이 경우 응답을 기다리느라 차단되는 것을 원하지 않을 것입니다.

-   클라이언트 애플리케이션의 실행은 결과를 기다리는 동안 중단되므로, 애플리케이션이 진행 중인 명령을 취소하려고 결정하기가 어렵습니다. (시그널 핸들러에서는 할 수 있지만 그 밖의 방법으로는 할 수 없습니다.)

-   [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)은 `PGresult` 구조체를 하나만 반환할 수 있습니다. 제출한 명령 문자열에 여러 SQL 명령이 들어 있으면 [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)은 마지막을 제외한 모든 `PGresult`를 버립니다.

-   [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)은 항상 명령의 전체 결과를 수집하여 단일 `PGresult`에 버퍼링합니다. 이는 애플리케이션의 오류 처리 로직을 단순하게 하지만, 행이 많이 들어 있는 결과에는 비실용적일 수 있습니다.

이러한 제한을 원하지 않는 애플리케이션은 대신 [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)을 구성하는 하위 함수인 [`PQsendQuery`](#LIBPQ-PQSENDQUERY)와 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 사용할 수 있습니다. [`PQsendQueryParams`](#LIBPQ-PQSENDQUERYPARAMS), [`PQsendPrepare`](#LIBPQ-PQSENDPREPARE), [`PQsendQueryPrepared`](#LIBPQ-PQSENDQUERYPREPARED), [`PQsendDescribePrepared`](#LIBPQ-PQSENDDESCRIBEPREPARED), [`PQsendDescribePortal`](#LIBPQ-PQSENDDESCRIBEPORTAL), [`PQsendClosePrepared`](#LIBPQ-PQSENDCLOSEPREPARED), [`PQsendClosePortal`](#LIBPQ-PQSENDCLOSEPORTAL)도 있으며, 이들을 [`PQgetResult`](#LIBPQ-PQGETRESULT)와 함께 사용하면 각각 [`PQexecParams`](libpq-exec.md#LIBPQ-PQEXECPARAMS), [`PQprepare`](libpq-exec.md#LIBPQ-PQPREPARE), [`PQexecPrepared`](libpq-exec.md#LIBPQ-PQEXECPREPARED), [`PQdescribePrepared`](libpq-exec.md#LIBPQ-PQDESCRIBEPREPARED), [`PQdescribePortal`](libpq-exec.md#LIBPQ-PQDESCRIBEPORTAL), [`PQclosePrepared`](libpq-exec.md#LIBPQ-PQCLOSEPREPARED), [`PQclosePortal`](libpq-exec.md#LIBPQ-PQCLOSEPORTAL)의 기능을 그대로 구현할 수 있습니다.

<a id="LIBPQ-PQSENDQUERY"></a>`PQsendQuery`
:   결과를 기다리지 않고 서버에 명령을 제출합니다. 명령을 성공적으로 전송했으면 1이, 그렇지 않으면 0이 반환됩니다(이 경우 실패에 관한 자세한 정보를 얻으려면 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 사용하세요).

    ```text
    int PQsendQuery(PGconn *conn, const char *command);
    ```

    [`PQsendQuery`](#LIBPQ-PQSENDQUERY)를 성공적으로 호출한 뒤에는 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 한 번 이상 호출하여 결과를 얻습니다. [`PQgetResult`](#LIBPQ-PQGETRESULT)가 명령이 완료되었음을 나타내는 널 포인터를 반환할 때까지 (같은 연결에서) [`PQsendQuery`](#LIBPQ-PQSENDQUERY)를 다시 호출할 수 없습니다.

    파이프라인 모드에서는 이 함수를 사용할 수 없습니다.

<a id="LIBPQ-PQSENDQUERYPARAMS"></a>`PQsendQueryParams`
:   결과를 기다리지 않고 명령과 별도의 매개변수를 서버에 제출합니다.

    ```text
    int PQsendQueryParams(PGconn *conn,
                          const char *command,
                          int nParams,
                          const Oid *paramTypes,
                          const char * const *paramValues,
                          const int *paramLengths,
                          const int *paramFormats,
                          int resultFormat);
    ```

    쿼리 매개변수를 쿼리 문자열과 별도로 지정할 수 있다는 점을 제외하면 [`PQsendQuery`](#LIBPQ-PQSENDQUERY)와 동등합니다. 함수의 매개변수는 [`PQexecParams`](libpq-exec.md#LIBPQ-PQEXECPARAMS)와 동일하게 처리됩니다. [`PQexecParams`](libpq-exec.md#LIBPQ-PQEXECPARAMS)와 마찬가지로 쿼리 문자열에 명령을 하나만 허용합니다.

<a id="LIBPQ-PQSENDPREPARE"></a>`PQsendPrepare`
:   완료를 기다리지 않고 주어진 매개변수로 준비된 문을 생성하는 요청을 보냅니다.

    ```text
    int PQsendPrepare(PGconn *conn,
                      const char *stmtName,
                      const char *query,
                      int nParams,
                      const Oid *paramTypes);
    ```

    [`PQprepare`](libpq-exec.md#LIBPQ-PQPREPARE)의 비동기 버전입니다. 요청을 전송할 수 있었으면 1을, 그렇지 않으면 0을 반환합니다. 호출에 성공한 뒤에는 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 호출하여 서버가 준비된 문을 성공적으로 생성했는지 확인합니다. 함수의 매개변수는 [`PQprepare`](libpq-exec.md#LIBPQ-PQPREPARE)와 동일하게 처리됩니다.

<a id="LIBPQ-PQSENDQUERYPREPARED"></a>`PQsendQueryPrepared`
:   결과를 기다리지 않고 주어진 매개변수로 준비된 문을 실행하는 요청을 보냅니다.

    ```text
    int PQsendQueryPrepared(PGconn *conn,
                            const char *stmtName,
                            int nParams,
                            const char * const *paramValues,
                            const int *paramLengths,
                            const int *paramFormats,
                            int resultFormat);
    ```

    [`PQsendQueryParams`](#LIBPQ-PQSENDQUERYPARAMS)와 비슷하지만, 쿼리 문자열을 제공하는 대신 이전에 준비된 문의 이름을 지정하여 실행할 명령을 나타냅니다. 함수의 매개변수는 [`PQexecPrepared`](libpq-exec.md#LIBPQ-PQEXECPREPARED)와 동일하게 처리됩니다.

<a id="LIBPQ-PQSENDDESCRIBEPREPARED"></a>`PQsendDescribePrepared`
:   완료를 기다리지 않고 지정한 준비된 문에 관한 정보를 얻기 위한 요청을 제출합니다.

    ```text
    int PQsendDescribePrepared(PGconn *conn, const char *stmtName);
    ```

    [`PQdescribePrepared`](libpq-exec.md#LIBPQ-PQDESCRIBEPREPARED)의 비동기 버전입니다. 요청을 전송할 수 있었으면 1을, 그렇지 않으면 0을 반환합니다. 호출에 성공한 뒤에는 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 호출하여 결과를 얻습니다. 함수의 매개변수는 [`PQdescribePrepared`](libpq-exec.md#LIBPQ-PQDESCRIBEPREPARED)와 동일하게 처리됩니다.

<a id="LIBPQ-PQSENDDESCRIBEPORTAL"></a>`PQsendDescribePortal`
:   완료를 기다리지 않고 지정한 포털에 관한 정보를 얻기 위한 요청을 제출합니다.

    ```text
    int PQsendDescribePortal(PGconn *conn, const char *portalName);
    ```

    [`PQdescribePortal`](libpq-exec.md#LIBPQ-PQDESCRIBEPORTAL)의 비동기 버전입니다. 요청을 전송할 수 있었으면 1을, 그렇지 않으면 0을 반환합니다. 호출에 성공한 뒤에는 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 호출하여 결과를 얻습니다. 함수의 매개변수는 [`PQdescribePortal`](libpq-exec.md#LIBPQ-PQDESCRIBEPORTAL)과 동일하게 처리됩니다.

<a id="LIBPQ-PQSENDCLOSEPREPARED"></a>`PQsendClosePrepared`
:   완료를 기다리지 않고 지정한 준비된 문을 닫는 요청을 제출합니다.

    ```text
    int PQsendClosePrepared(PGconn *conn, const char *stmtName);
    ```

    [`PQclosePrepared`](libpq-exec.md#LIBPQ-PQCLOSEPREPARED)의 비동기 버전입니다. 요청을 전송할 수 있었으면 1을, 그렇지 않으면 0을 반환합니다. 호출에 성공한 뒤에는 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 호출하여 결과를 얻습니다. 함수의 매개변수는 [`PQclosePrepared`](libpq-exec.md#LIBPQ-PQCLOSEPREPARED)와 동일하게 처리됩니다.

<a id="LIBPQ-PQSENDCLOSEPORTAL"></a>`PQsendClosePortal`
:   완료를 기다리지 않고 지정한 포털을 닫는 요청을 제출합니다.

    ```text
    int PQsendClosePortal(PGconn *conn, const char *portalName);
    ```

    [`PQclosePortal`](libpq-exec.md#LIBPQ-PQCLOSEPORTAL)의 비동기 버전입니다. 요청을 전송할 수 있었으면 1을, 그렇지 않으면 0을 반환합니다. 호출에 성공한 뒤에는 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 호출하여 결과를 얻습니다. 함수의 매개변수는 [`PQclosePortal`](libpq-exec.md#LIBPQ-PQCLOSEPORTAL)과 동일하게 처리됩니다.

<a id="LIBPQ-PQGETRESULT"></a>`PQgetResult`
:   이전의 [`PQsendQuery`](#LIBPQ-PQSENDQUERY), [`PQsendQueryParams`](#LIBPQ-PQSENDQUERYPARAMS), [`PQsendPrepare`](#LIBPQ-PQSENDPREPARE), [`PQsendQueryPrepared`](#LIBPQ-PQSENDQUERYPREPARED), [`PQsendDescribePrepared`](#LIBPQ-PQSENDDESCRIBEPREPARED), [`PQsendDescribePortal`](#LIBPQ-PQSENDDESCRIBEPORTAL), [`PQsendClosePrepared`](#LIBPQ-PQSENDCLOSEPREPARED), [`PQsendClosePortal`](#LIBPQ-PQSENDCLOSEPORTAL), [`PQsendPipelineSync`](libpq-pipeline-mode.md#LIBPQ-PQSENDPIPELINESYNC) 또는 [`PQpipelineSync`](libpq-pipeline-mode.md#LIBPQ-PQPIPELINESYNC) 호출의 다음 결과를 기다렸다가 반환합니다. 명령이 완료되어 더 이상 결과가 없으면 널 포인터가 반환됩니다.

    ```text
    PGresult *PQgetResult(PGconn *conn);
    ```

    [`PQgetResult`](#LIBPQ-PQGETRESULT)는 명령이 완료되었음을 나타내는 널 포인터를 반환할 때까지 반복해서 호출해야 합니다. (활성 명령이 없을 때 호출하면 [`PQgetResult`](#LIBPQ-PQGETRESULT)는 즉시 널 포인터를 반환합니다.) [`PQgetResult`](#LIBPQ-PQGETRESULT)가 반환하는 널이 아닌 각 결과는 앞에서 설명한 것과 같은 `PGresult` 접근자 함수를 사용하여 처리해야 합니다. 사용이 끝나면 각 결과 객체를 [`PQclear`](libpq-exec.md#LIBPQ-PQCLEAR)로 해제하는 것을 잊지 마세요. [`PQgetResult`](#LIBPQ-PQGETRESULT)는 명령이 활성 상태이고 필요한 응답 데이터를 [`PQconsumeInput`](#LIBPQ-PQCONSUMEINPUT)이 아직 읽지 않은 경우에만 차단된다는 점에 유의하세요.

    파이프라인 모드에서 `PQgetResult`는 오류가 발생하지 않는 한 정상적으로 반환합니다. 오류를 일으킨 쿼리 뒤에 보낸 이후의 모든 쿼리에 대해서는, 다음 동기화 지점 전까지(그 지점은 제외) `PGRES_PIPELINE_ABORTED` 유형의 특별한 결과가 반환되고 그 뒤에 널 포인터가 반환됩니다. 파이프라인 동기화 지점에 도달하면 `PGRES_PIPELINE_SYNC` 유형의 결과가 반환됩니다. 동기화 지점 다음에 있는 쿼리의 결과가 바로 이어집니다(즉 동기화 지점 뒤에는 널 포인터가 반환되지 않습니다).

    !!! note "Note"

        [`PQresultStatus`](libpq-exec.md#LIBPQ-PQRESULTSTATUS)가 치명적인 오류를 나타내더라도, libpq가 오류 정보를 완전히 처리할 수 있도록 [`PQgetResult`](#LIBPQ-PQGETRESULT)가 널 포인터를 반환할 때까지 호출해야 합니다.

[`PQsendQuery`](#LIBPQ-PQSENDQUERY)와 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 사용하면 [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)의 문제 중 하나가 해결됩니다. 명령 문자열에 여러 SQL 명령이 들어 있으면 그 명령들의 결과를 개별적으로 얻을 수 있습니다. (그런데 이는 단순한 형태의 중첩 처리를 가능하게 합니다. 서버가 같은 명령 문자열의 뒤쪽 쿼리를 아직 처리하는 동안 클라이언트는 한 명령의 결과를 처리할 수 있습니다.)

[`PQsendQuery`](#LIBPQ-PQSENDQUERY)와 [`PQgetResult`](#LIBPQ-PQGETRESULT)로 얻을 수 있는, 자주 요구되는 또 다른 기능은 큰 쿼리 결과를 한 번에 제한된 수의 행씩 가져오는 것입니다. 이에 관해서는 [32.6절](libpq-single-row-mode.md)에서 설명합니다.

[`PQgetResult`](#LIBPQ-PQGETRESULT)를 호출하는 것만으로는 서버가 다음 SQL 명령을 완료할 때까지 여전히 클라이언트가 차단됩니다. 이는 다음 두 함수를 추가로 적절히 사용하여 피할 수 있습니다.

<a id="LIBPQ-PQCONSUMEINPUT"></a>`PQconsumeInput`
:   서버에서 받은 입력이 있으면 이를 소비합니다.

    ```text
    int PQconsumeInput(PGconn *conn);
    ```

    [`PQconsumeInput`](#LIBPQ-PQCONSUMEINPUT)은 보통 "오류 없음"을 나타내는 1을 반환하지만, 어떤 문제가 있었으면 0을 반환합니다(이 경우 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 참고할 수 있습니다). 결과는 입력 데이터를 실제로 수집했는지 여부를 알려 주지 않는다는 점에 유의하세요. [`PQconsumeInput`](#LIBPQ-PQCONSUMEINPUT)을 호출한 뒤 애플리케이션은 [`PQisBusy`](#LIBPQ-PQISBUSY)나 `PQnotifies`를 확인하여 상태가 바뀌었는지 볼 수 있습니다.

    애플리케이션이 아직 결과나 알림을 처리할 준비가 되지 않았더라도 [`PQconsumeInput`](#LIBPQ-PQCONSUMEINPUT)을 호출할 수 있습니다. 이 함수는 사용 가능한 데이터를 읽어 버퍼에 저장하며, 그러면 `select()`의 읽기 준비 표시가 사라집니다. 따라서 애플리케이션은 [`PQconsumeInput`](#LIBPQ-PQCONSUMEINPUT)을 사용하여 `select()` 조건을 즉시 해소한 다음 여유 있게 결과를 살펴볼 수 있습니다.

<a id="LIBPQ-PQISBUSY"></a>`PQisBusy`
:   명령이 바쁜 상태이면, 즉 [`PQgetResult`](#LIBPQ-PQGETRESULT)가 입력을 기다리며 차단될 상황이면 1을 반환합니다. 0이 반환되면 차단되지 않는다는 확신을 가지고 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 호출할 수 있음을 나타냅니다.

    ```text
    int PQisBusy(PGconn *conn);
    ```

    [`PQisBusy`](#LIBPQ-PQISBUSY)는 스스로 서버에서 데이터를 읽으려고 하지 않습니다. 따라서 [`PQconsumeInput`](#LIBPQ-PQCONSUMEINPUT)을 먼저 호출해야 하며, 그렇지 않으면 바쁜 상태가 결코 끝나지 않습니다.

이 함수들을 사용하는 일반적인 애플리케이션에는 `select()`나 `poll()`을 사용하여 응답해야 하는 모든 조건을 기다리는 메인 루프가 있습니다. 조건 중 하나는 서버에서 사용할 수 있는 입력이며, `select()`의 관점에서는 [`PQsocket`](libpq-status.md#LIBPQ-PQSOCKET)으로 식별되는 파일 디스크립터에 읽을 수 있는 데이터가 있음을 의미합니다. 메인 루프가 입력이 준비되었음을 감지하면 [`PQconsumeInput`](#LIBPQ-PQCONSUMEINPUT)을 호출하여 입력을 읽어야 합니다. 그런 다음 [`PQisBusy`](#LIBPQ-PQISBUSY)를 호출하고, [`PQisBusy`](#LIBPQ-PQISBUSY)가 거짓(0)을 반환하면 이어서 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 호출할 수 있습니다. 또한 `PQnotifies`를 호출하여 `NOTIFY` 메시지를 감지할 수도 있습니다([32.9절](libpq-notify.md) 참고).

[`PQsendQuery`](#LIBPQ-PQSENDQUERY)/[`PQgetResult`](#LIBPQ-PQGETRESULT)를 사용하는 클라이언트는 서버가 아직 처리 중인 명령을 취소하려고 시도할 수도 있습니다. [32.7절](libpq-cancel.md)을 참고하세요. 하지만 [`PQcancelBlocking`](libpq-cancel.md#LIBPQ-PQCANCELBLOCKING)의 반환 값과 관계없이 애플리케이션은 [`PQgetResult`](#LIBPQ-PQGETRESULT)를 사용하는 일반적인 결과 읽기 순서를 계속해야 합니다. 취소가 성공하면 단지 명령이 그렇지 않았을 때보다 더 일찍 종료될 뿐입니다.

위에서 설명한 함수를 사용하면 데이터베이스 서버의 입력을 기다리는 동안 차단되는 것을 피할 수 있습니다. 하지만 애플리케이션이 서버에 출력을 보내기 위해 기다리면서 차단될 가능성은 여전히 있습니다. 이는 비교적 드물지만 매우 긴 SQL 명령이나 데이터 값을 보내면 발생할 수 있습니다. (하지만 애플리케이션이 `COPY IN`을 통해 데이터를 보내면 발생할 가능성이 훨씬 더 높습니다.) 이 가능성을 방지하고 완전히 비차단인 데이터베이스 작업을 구현하려면 다음의 추가 함수를 사용할 수 있습니다.

<a id="LIBPQ-PQSETNONBLOCKING"></a>`PQsetnonblocking`
:   연결의 비차단 상태를 설정합니다.

    ```text
    int PQsetnonblocking(PGconn *conn, int arg);
    ```

    `arg`가 1이면 연결의 상태를 비차단으로, `arg`가 0이면 차단으로 설정합니다. 성공하면 0을, 오류가 발생하면 -1을 반환합니다.

    비차단 상태에서는 [`PQsendQuery`](#LIBPQ-PQSENDQUERY), [`PQputline`](libpq-copy.md#LIBPQ-PQPUTLINE), [`PQputnbytes`](libpq-copy.md#LIBPQ-PQPUTNBYTES), [`PQputCopyData`](libpq-copy.md#LIBPQ-PQPUTCOPYDATA), [`PQendcopy`](libpq-copy.md#LIBPQ-PQENDCOPY)에 대한 성공적인 호출이 차단되지 않습니다. 이들의 변경 사항은 플러시될 때까지 로컬 출력 버퍼에 저장됩니다. 실패한 호출은 오류를 반환하며 다시 시도해야 합니다.

    [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)은 비차단 모드를 따르지 않는다는 점에 유의하세요. 호출하면 어쨌든 차단 방식으로 동작합니다.

<a id="LIBPQ-PQISNONBLOCKING"></a>`PQisnonblocking`
:   데이터베이스 연결의 차단 상태를 반환합니다.

    ```text
    int PQisnonblocking(const PGconn *conn);
    ```

    연결이 비차단 모드로 설정되어 있으면 1을, 차단 모드이면 0을 반환합니다.

<a id="LIBPQ-PQFLUSH"></a>`PQflush`
:   대기 중인 출력 데이터를 서버로 플러시하려고 시도합니다. 성공하면(또는 전송 큐가 비어 있으면) 0을, 어떤 이유로 실패하면 -1을, 전송 큐의 데이터를 아직 모두 보낼 수 없었으면 1을 반환합니다(이 경우는 연결이 비차단일 때만 발생할 수 있습니다).

    ```text
    int PQflush(PGconn *conn);
    ```

비차단 연결에서 명령이나 데이터를 보낸 뒤에는 [`PQflush`](#LIBPQ-PQFLUSH)를 호출합니다. 1을 반환하면 소켓이 읽기나 쓰기가 가능한 상태가 될 때까지 기다립니다. 쓰기가 가능해지면 [`PQflush`](#LIBPQ-PQFLUSH)를 다시 호출합니다. 읽기가 가능해지면 [`PQconsumeInput`](#LIBPQ-PQCONSUMEINPUT)을 호출한 다음 [`PQflush`](#LIBPQ-PQFLUSH)를 다시 호출합니다. [`PQflush`](#LIBPQ-PQFLUSH)가 0을 반환할 때까지 반복합니다. (서버가 NOTICE 메시지 등의 데이터를 클라이언트에 보내려다 차단될 수 있고, 클라이언트가 서버의 데이터를 읽을 때까지 서버도 클라이언트의 데이터를 읽지 않으므로, 읽기가 가능한지 확인하고 [`PQconsumeInput`](#LIBPQ-PQCONSUMEINPUT)으로 입력을 비워야 합니다.) [`PQflush`](#LIBPQ-PQFLUSH)가 0을 반환하면 소켓이 읽기 가능해질 때까지 기다린 다음 위에서 설명한 대로 응답을 읽습니다.
