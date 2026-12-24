<!-- 원문: https://www.postgresql.org/docs/19/libpq-copy.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.10. `COPY` 명령과 관련된 함수 {#LIBPQ-COPY}

PostgreSQL의 `COPY` 명령에는 libpq가 사용하는 네트워크 연결에서 읽거나 그 연결에 쓰는 옵션이 있습니다. 이 절에서 설명하는 함수를 사용하면 애플리케이션이 복사된 데이터를 제공하거나 소비하여 이 기능을 활용할 수 있습니다.

전체 과정은 애플리케이션이 먼저 [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)이나 동등한 함수 중 하나를 통해 SQL `COPY` 명령을 실행하는 것입니다. (명령에 오류가 없으면) 이에 대한 응답은 (지정한 복사 방향에 따라) `PGRES_COPY_OUT` 또는 `PGRES_COPY_IN` 상태 코드를 가진 `PGresult` 객체입니다. 그런 다음 애플리케이션은 이 절의 함수를 사용하여 데이터 행을 받거나 전송해야 합니다. 데이터 전송이 완료되면 전송의 성공 또는 실패를 나타내는 또 다른 `PGresult` 객체가 반환됩니다. 상태는 성공하면 `PGRES_COMMAND_OK`이고, 어떤 문제가 발생했으면 `PGRES_FATAL_ERROR`입니다. 이 시점에는 [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)을 통해 추가 SQL 명령을 실행할 수 있습니다. (`COPY` 작업이 진행되는 동안에는 같은 연결을 사용하여 다른 SQL 명령을 실행할 수 없습니다.)

추가 명령이 들어 있을 수 있는 문자열로 [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)을 통해 `COPY` 명령을 실행하면, 애플리케이션은 `COPY` 과정을 완료한 뒤 [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT)를 통해 결과를 계속 가져와야 합니다. [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT)가 `NULL`을 반환해야만 [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC) 명령 문자열이 끝났으며 추가 명령을 실행해도 안전하다고 확신할 수 있습니다.

이 절의 함수는 [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)이나 [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT)에서 결과 상태 `PGRES_COPY_OUT` 또는 `PGRES_COPY_IN`을 얻은 뒤에만 실행해야 합니다.

이러한 상태 값 중 하나를 가진 `PGresult` 객체에는 시작되는 `COPY` 작업에 관한 추가 데이터가 들어 있습니다. 이 추가 데이터는 쿼리 결과와 관련해서도 사용하는 함수로 얻을 수 있습니다.

<a id="LIBPQ-PQNFIELDS-1"></a>`PQnfields`
:   복사할 열(필드)의 개수를 반환합니다.

<a id="LIBPQ-PQBINARYTUPLES-1"></a>`PQbinaryTuples`
:   0은 전체 복사 형식이 텍스트임을 나타냅니다(행은 줄바꿈으로, 열은 구분 문자로 구분되는 등). 1은 전체 복사 형식이 바이너리임을 나타냅니다. 자세한 내용은 [COPY](sql-copy.md)를 참고하세요.

<a id="LIBPQ-PQFFORMAT-1"></a>`PQfformat`
:   복사 작업의 각 열과 연관된 형식 코드(텍스트는 0, 바이너리는 1)를 반환합니다. 전체 복사 형식이 텍스트이면 열별 형식 코드는 항상 0이지만, 바이너리 형식은 텍스트 열과 바이너리 열을 모두 지원할 수 있습니다. (하지만 `COPY`의 현재 구현에서는 바이너리 복사에 바이너리 열만 나타나므로, 현재 열별 형식은 항상 전체 형식과 일치합니다.)

## 32.10.1. `COPY` 데이터를 보내는 함수 {#LIBPQ-COPY-SEND}

이 함수들은 `COPY FROM STDIN` 중에 데이터를 보내는 데 사용합니다. 연결이 `COPY_IN` 상태가 아닐 때 호출하면 실패합니다.

<a id="LIBPQ-PQPUTCOPYDATA"></a>`PQputCopyData`
:   `COPY_IN` 상태에서 서버에 데이터를 보냅니다.

    ```text
    int PQputCopyData(PGconn *conn,
                      const char *buffer,
                      int nbytes);
    ```

    지정한 `buffer`에 있는 길이 `nbytes`의 `COPY` 데이터를 서버에 전송합니다. 결과는 데이터가 큐에 들어갔으면 1, 버퍼가 가득 차서 큐에 들어가지 못했으면 0(비차단 모드에서만 발생합니다), 오류가 발생했으면 -1입니다. (반환 값이 -1이면 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 사용하여 자세한 내용을 가져옵니다. 값이 0이면 쓰기가 가능해질 때까지 기다렸다가 다시 시도합니다.)

    애플리케이션은 `COPY` 데이터 스트림을 편리한 크기의 버퍼 단위로 나눌 수 있습니다. 보낼 때 버퍼 단위의 경계에는 의미상 중요성이 없습니다. 데이터 스트림의 내용은 `COPY` 명령이 기대하는 데이터 형식과 일치해야 합니다. 자세한 내용은 [COPY](sql-copy.md)를 참고하세요.

<a id="LIBPQ-PQPUTCOPYEND"></a>`PQputCopyEnd`
:   `COPY_IN` 상태에서 서버에 데이터의 끝 표시를 보냅니다.

    ```text
    int PQputCopyEnd(PGconn *conn,
                     const char *errormsg);
    ```

    `errormsg`가 `NULL`이면 `COPY_IN` 작업을 성공적으로 끝냅니다. `errormsg`가 `NULL`이 아니면 `COPY`를 강제로 실패시키며, `errormsg`가 가리키는 문자열을 오류 메시지로 사용합니다. (하지만 서버가 이미 자체적인 이유로 `COPY`를 실패시켰을 수도 있으므로, 정확히 이 오류 메시지가 서버에서 돌아온다고 가정하면 안 됩니다.)

    종료 메시지를 보냈으면 결과는 1입니다. 비차단 모드에서는 이것이 종료 메시지가 성공적으로 큐에 들어갔음만을 나타낼 수도 있습니다. (비차단 모드에서 데이터를 보냈음을 확신하려면, 다음으로 쓰기가 가능해질 때까지 기다렸다가 [`PQflush`](libpq-async.md#LIBPQ-PQFLUSH)를 호출하고 0을 반환할 때까지 반복해야 합니다.) 0은 버퍼가 가득 차서 함수가 종료 메시지를 큐에 넣을 수 없었음을 나타냅니다. 이는 비차단 모드에서만 발생합니다. (이 경우 쓰기가 가능해질 때까지 기다렸다가 [`PQputCopyEnd`](#LIBPQ-PQPUTCOPYEND) 호출을 다시 시도합니다.) 심각한 오류가 발생하면 -1이 반환되며, [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 사용하여 자세한 내용을 가져올 수 있습니다.

    [`PQputCopyEnd`](#LIBPQ-PQPUTCOPYEND)를 성공적으로 호출한 뒤에는 [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT)를 호출하여 `COPY` 명령의 최종 결과 상태를 얻습니다. 이 결과를 사용할 수 있게 될 때까지 일반적인 방법으로 기다릴 수 있습니다. 그런 다음 정상 작업으로 돌아갑니다.

## 32.10.2. `COPY` 데이터를 받는 함수 {#LIBPQ-COPY-RECEIVE}

이 함수들은 `COPY TO STDOUT` 중에 데이터를 받는 데 사용합니다. 연결이 `COPY_OUT` 상태가 아닐 때 호출하면 실패합니다.

<a id="LIBPQ-PQGETCOPYDATA"></a>`PQgetCopyData`
:   `COPY_OUT` 상태에서 서버로부터 데이터를 받습니다.

    ```text
    int PQgetCopyData(PGconn *conn,
                      char **buffer,
                      int async);
    ```

    `COPY` 중에 서버로부터 데이터의 다른 행을 얻으려고 시도합니다. 데이터는 항상 한 번에 한 데이터 행씩 반환되며, 행의 일부만 사용할 수 있으면 반환되지 않습니다. 데이터 행을 성공적으로 반환할 때는 데이터를 담을 메모리 덩어리를 할당합니다. `buffer` 매개변수는 `NULL`이 아니어야 합니다. `*buffer`는 할당된 메모리를 가리키도록 설정되며, 버퍼가 반환되지 않는 경우에는 `NULL`로 설정됩니다. `NULL`이 아닌 결과 버퍼는 더 이상 필요하지 않으면 [`PQfreemem`](libpq-misc.md#LIBPQ-PQFREEMEM)을 사용하여 해제해야 합니다.

    행이 성공적으로 반환되면 반환 값은 행의 데이터 바이트 수입니다(항상 0보다 큽니다). 반환되는 문자열은 항상 널로 끝나지만, 이는 아마 텍스트 `COPY`에만 유용할 것입니다. 결과 0은 `COPY`가 아직 진행 중이지만 사용할 수 있는 행이 아직 없음을 나타냅니다(이는 `async`가 참일 때만 가능합니다). 결과 -1은 `COPY`가 완료되었음을 나타냅니다. 결과 -2는 오류가 발생했음을 나타냅니다(이유는 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 참고하세요).

    `async`가 참(0이 아님)이면 [`PQgetCopyData`](#LIBPQ-PQGETCOPYDATA)는 입력을 기다리며 차단되지 않습니다. `COPY`가 아직 진행 중이지만 사용할 수 있는 완전한 행이 없으면 0을 반환합니다. (이 경우 읽기가 가능해질 때까지 기다린 다음 [`PQconsumeInput`](libpq-async.md#LIBPQ-PQCONSUMEINPUT)을 호출하고 나서 [`PQgetCopyData`](#LIBPQ-PQGETCOPYDATA)를 다시 호출합니다.) `async`가 거짓(0)이면 [`PQgetCopyData`](#LIBPQ-PQGETCOPYDATA)는 데이터를 사용할 수 있거나 작업이 완료될 때까지 차단됩니다.

    [`PQgetCopyData`](#LIBPQ-PQGETCOPYDATA)가 -1을 반환한 뒤에는 [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT)를 호출하여 `COPY` 명령의 최종 결과 상태를 얻습니다. 이 결과를 사용할 수 있게 될 때까지 일반적인 방법으로 기다릴 수 있습니다. 그런 다음 정상 작업으로 돌아갑니다.

## 32.10.3. `COPY`용 구식 함수 {#LIBPQ-COPY-DEPRECATED}

이 함수들은 `COPY`를 처리하는 예전 방법을 나타냅니다. 여전히 동작하지만, 오류 처리가 미흡하고 데이터의 끝을 감지하는 방법이 불편하며 바이너리 전송이나 비차단 전송을 지원하지 않으므로 사용 중단되었습니다.

<a id="LIBPQ-PQGETLINE"></a>`PQgetline`
:   (서버가 전송한) 줄바꿈으로 끝나는 한 줄의 문자를 크기가 `length`인 버퍼 문자열로 읽어 들입니다.

    ```text
    int PQgetline(PGconn *conn,
                  char *buffer,
                  int length);
    ```

    이 함수는 최대 `length`-1개의 문자를 버퍼에 복사하고 끝의 줄바꿈을 0 바이트로 변환합니다. [`PQgetline`](#LIBPQ-PQGETLINE)은 입력의 끝에서 `EOF`를, 줄 전체를 읽었으면 0을, 버퍼가 가득 찼지만 끝의 줄바꿈을 아직 읽지 않았으면 1을 반환합니다.

    애플리케이션은 새 줄이 두 문자 `\.`으로 구성되어 있는지 확인해야 한다는 점에 유의하세요. 이는 서버가 `COPY` 명령의 결과를 보내는 것을 마쳤음을 나타냅니다. 애플리케이션이 `length`-1자보다 긴 줄을 받을 수 있으면, `\.` 줄을 올바르게 인식하도록(그리고 예를 들어 긴 데이터 줄의 끝을 종료 줄로 오인하지 않도록) 주의해야 합니다.

<a id="LIBPQ-PQGETLINEASYNC"></a>`PQgetlineAsync`
:   (서버가 전송한) `COPY` 데이터의 행을 차단 없이 버퍼로 읽어 들입니다.

    ```text
    int PQgetlineAsync(PGconn *conn,
                       char *buffer,
                       int bufsize);
    ```

    이 함수는 [`PQgetline`](#LIBPQ-PQGETLINE)과 비슷하지만, `COPY` 데이터를 비동기적으로, 즉 차단 없이 읽어야 하는 애플리케이션이 사용할 수 있습니다. `COPY` 명령을 실행하고 `PGRES_COPY_OUT` 응답을 받은 뒤, 애플리케이션은 데이터의 끝 신호가 감지될 때까지 [`PQconsumeInput`](libpq-async.md#LIBPQ-PQCONSUMEINPUT)과 [`PQgetlineAsync`](#LIBPQ-PQGETLINEASYNC)를 호출해야 합니다.

    [`PQgetline`](#LIBPQ-PQGETLINE)과 달리 이 함수는 데이터의 끝을 감지하는 책임을 집니다.

    호출할 때마다 [`PQgetlineAsync`](#LIBPQ-PQGETLINEASYNC)는 libpq의 입력 버퍼에 완전한 데이터 행이 있으면 데이터를 반환합니다. 그렇지 않으면 행의 나머지가 도착할 때까지 데이터를 반환하지 않습니다. 이 함수는 복사 데이터의 끝 표시를 인식했으면 -1을, 사용할 수 있는 데이터가 없으면 0을, 그렇지 않으면 반환된 데이터의 바이트 수를 나타내는 양수를 반환합니다. -1이 반환되면 호출자는 다음으로 [`PQendcopy`](#LIBPQ-PQENDCOPY)를 호출한 다음 정상 처리로 돌아가야 합니다.

    반환되는 데이터는 데이터 행의 경계를 넘지 않습니다. 가능하면 한 번에 행 전체가 반환됩니다. 하지만 호출자가 제공한 버퍼가 서버가 보낸 행을 담기에 너무 작으면 데이터 행의 일부가 반환됩니다. 텍스트 데이터에서는 마지막으로 반환된 바이트가 `\n`인지 검사하여 이를 감지할 수 있습니다. (바이너리 `COPY`에서 같은 판단을 하려면 `COPY` 데이터 형식을 실제로 파싱해야 합니다.) 반환되는 문자열은 널로 끝나지 않습니다. (끝에 널을 추가하려면 실제로 사용할 수 있는 공간보다 1만큼 작은 `bufsize`를 전달해야 합니다.)

<a id="LIBPQ-PQPUTLINE"></a>`PQputline`
:   널로 끝나는 문자열을 서버에 보냅니다. 성공하면 0을, 문자열을 보낼 수 없으면 `EOF`를 반환합니다.

    ```text
    int PQputline(PGconn *conn,
                  const char *string);
    ```

    일련의 [`PQputline`](#LIBPQ-PQPUTLINE) 호출로 보내는 `COPY` 데이터 스트림의 형식은 [`PQgetlineAsync`](#LIBPQ-PQGETLINEASYNC)가 반환하는 것과 같지만, 애플리케이션이 [`PQputline`](#LIBPQ-PQPUTLINE) 호출마다 정확히 하나의 데이터 행을 보낼 의무는 없습니다. 호출마다 줄의 일부나 여러 줄을 보내도 괜찮습니다.

    !!! note "Note"

        PostgreSQL 프로토콜 3.0 이전에는 `COPY` 데이터를 보내는 것을 마쳤음을 서버에 알리기 위해 애플리케이션이 마지막 줄로 두 문자 `\.`을 명시적으로 보내야 했습니다. 이는 여전히 동작하지만 사용 중단되었으며, `\.`의 특별한 의미는 앞으로의 릴리스에서 제거될 것으로 예상할 수 있습니다. (`CSV` 모드에서는 이미 제대로 동작하지 않습니다.) 실제 데이터를 보낸 뒤 [`PQendcopy`](#LIBPQ-PQENDCOPY)를 호출하는 것으로 충분합니다.

<a id="LIBPQ-PQPUTNBYTES"></a>`PQputnbytes`
:   널로 끝나지 않는 문자열을 서버에 보냅니다. 성공하면 0을, 문자열을 보낼 수 없으면 `EOF`를 반환합니다.

    ```text
    int PQputnbytes(PGconn *conn,
                    const char *buffer,
                    int nbytes);
    ```

    보낼 바이트 수를 직접 지정하므로 데이터 버퍼가 널로 끝날 필요가 없다는 점을 제외하면 [`PQputline`](#LIBPQ-PQPUTLINE)과 똑같습니다. 바이너리 데이터를 보낼 때 이 프로시저를 사용하세요.

<a id="LIBPQ-PQENDCOPY"></a>`PQendcopy`
:   서버와 동기화합니다.

    ```text
    int PQendcopy(PGconn *conn);
    ```

    이 함수는 서버가 복사를 마칠 때까지 기다립니다. [`PQputline`](#LIBPQ-PQPUTLINE)을 사용하여 마지막 문자열을 서버에 보냈을 때나 `PQgetline`을 사용하여 서버에서 마지막 문자열을 받았을 때 호출해야 합니다. 반드시 호출해야 하며, 그렇지 않으면 서버가 클라이언트와 "동기화가 어긋나게" 됩니다. 이 함수가 반환되면 서버는 다음 SQL 명령을 받을 준비가 된 것입니다. 반환 값은 성공적으로 완료되면 0이고, 그렇지 않으면 0이 아닌 값입니다. (반환 값이 0이 아니면 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 사용하여 자세한 내용을 가져옵니다.)

    [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT)를 사용할 때 애플리케이션은 `PGRES_COPY_OUT` 결과에 대해 [`PQgetline`](#LIBPQ-PQGETLINE)을 반복해서 실행하고, 종료 줄이 보이면 이어서 [`PQendcopy`](#LIBPQ-PQENDCOPY)를 실행해야 합니다. 그런 다음 [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT)가 널 포인터를 반환할 때까지 [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT) 루프로 돌아가야 합니다. 마찬가지로 `PGRES_COPY_IN` 결과는 일련의 [`PQputline`](#LIBPQ-PQPUTLINE) 호출과 그에 이은 [`PQendcopy`](#LIBPQ-PQENDCOPY)로 처리한 다음 [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT) 루프로 돌아갑니다. 이렇게 하면 일련의 SQL 명령에 포함된 `COPY` 명령이 올바르게 실행됩니다.

    오래된 애플리케이션은 [`PQexec`](libpq-exec.md#LIBPQ-PQEXEC)을 통해 `COPY`를 제출하고 [`PQendcopy`](#LIBPQ-PQENDCOPY) 뒤에 트랜잭션이 완료되었다고 가정할 가능성이 높습니다. 이는 `COPY`가 명령 문자열에 있는 유일한 SQL 명령인 경우에만 올바르게 동작합니다.
