<!-- 원문: https://www.postgresql.org/docs/19/libpq-exec.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.3. 명령 실행 함수 {#LIBPQ-EXEC}

데이터베이스 서버에 대한 연결을 성공적으로 맺은 뒤에는 여기에서 설명하는 함수를 사용하여 SQL 쿼리와 명령을 수행합니다.

## 32.3.1. 주요 함수 {#LIBPQ-EXEC-MAIN}

<a id="LIBPQ-PQEXEC"></a>`PQexec`
:   서버에 명령을 제출하고 결과를 기다립니다.

    ```text
    PGresult *PQexec(PGconn *conn, const char *command);
    ```

    `PGresult` 포인터 또는 경우에 따라 널 포인터를 반환합니다. 메모리 부족 상황이나 서버에 명령을 보낼 수 없는 것과 같은 심각한 오류를 제외하면 일반적으로 널이 아닌 포인터가 반환됩니다. [`PQresultStatus`](#LIBPQ-PQRESULTSTATUS) 함수를 호출하여 반환 값에 오류가 있는지 확인해야 합니다(널 포인터 값도 포함되며, 이 경우 `PGRES_FATAL_ERROR`를 반환합니다). 이러한 오류에 관한 자세한 정보를 얻으려면 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 사용하세요.

명령 문자열에는 (세미콜론으로 구분된) 여러 SQL 명령이 들어 있을 수 있습니다. 한 번의 [`PQexec`](#LIBPQ-PQEXEC) 호출로 보낸 여러 쿼리는, 쿼리 문자열에 이를 여러 트랜잭션으로 나누는 명시적인 `BEGIN`/`COMMIT` 명령이 들어 있지 않은 한 단일 트랜잭션에서 처리됩니다. (서버가 다중 쿼리 문자열을 처리하는 방법에 관한 자세한 내용은 [54.2.2.1절](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-MULTI-STATEMENT)을 참고하세요.) 하지만 반환되는 `PGresult` 구조체는 문자열에서 마지막으로 실행된 명령의 결과만 설명한다는 점에 유의하세요. 명령 중 하나가 실패하면 문자열의 처리는 그 명령에서 중지되고, 반환되는 `PGresult`는 오류 상황을 설명합니다.

<a id="LIBPQ-PQEXECPARAMS"></a>`PQexecParams`
:   서버에 명령을 제출하고 결과를 기다리며, SQL 명령 텍스트와 별도로 매개변수를 전달할 수 있습니다.

    ```text
    PGresult *PQexecParams(PGconn *conn,
                           const char *command,
                           int nParams,
                           const Oid *paramTypes,
                           const char * const *paramValues,
                           const int *paramLengths,
                           const int *paramFormats,
                           int resultFormat);
    ```

    [`PQexecParams`](#LIBPQ-PQEXECPARAMS)는 [`PQexec`](#LIBPQ-PQEXEC)과 비슷하지만 추가 기능을 제공합니다. 매개변수 값을 명령 문자열 자체와 별도로 지정할 수 있고, 쿼리 결과를 텍스트 형식이나 바이너리 형식으로 요청할 수 있습니다.

    함수의 인수는 다음과 같습니다.

    `conn`
    :   명령을 보낼 연결 객체입니다.

    `command`
    :   실행할 SQL 명령 문자열입니다. 매개변수를 사용하면 명령 문자열에서 `$1`, `$2` 등으로 참조합니다.

    `nParams`
    :   제공하는 매개변수의 개수입니다. 이는 `paramTypes[]`, `paramValues[]`, `paramLengths[]`, `paramFormats[]` 배열의 길이입니다. (`nParams`가 0이면 배열 포인터는 `NULL`일 수 있습니다.)

    `paramTypes[]`
    :   매개변수 기호에 할당할 데이터 타입을 OID로 지정합니다. `paramTypes`가 `NULL`이거나 배열의 특정 요소가 0이면, 서버는 타입이 지정되지 않은 리터럴 문자열에 대해 하는 것과 같은 방식으로 매개변수 기호의 데이터 타입을 추론합니다.

    `paramValues[]`
    :   매개변수의 실제 값을 지정합니다. 이 배열의 널 포인터는 해당 매개변수가 널임을 의미합니다. 그렇지 않으면 포인터는 0으로 끝나는 텍스트 문자열(텍스트 형식의 경우)이나 서버가 기대하는 형식의 바이너리 데이터(바이너리 형식의 경우)를 가리킵니다.

    `paramLengths[]`
    :   바이너리 형식 매개변수의 실제 데이터 길이를 지정합니다. 널 매개변수와 텍스트 형식 매개변수에 대해서는 무시됩니다. 바이너리 매개변수가 없으면 배열 포인터는 널일 수 있습니다.

    `paramFormats[]`
    :   매개변수가 텍스트인지(해당 매개변수의 배열 항목에 0을 넣습니다) 바이너리인지(해당 매개변수의 배열 항목에 1을 넣습니다) 지정합니다. 배열 포인터가 널이면 모든 매개변수를 텍스트 문자열로 간주합니다.

        바이너리 형식으로 값을 전달하려면 백엔드가 기대하는 내부 표현을 알아야 합니다. 예를 들어 정수는 네트워크 바이트 순서로 전달해야 합니다. `numeric` 값을 전달하려면 `src/backend/utils/adt/numeric.c::numeric_send()`와 `src/backend/utils/adt/numeric.c::numeric_recv()`에 구현된 서버 저장 형식을 알아야 합니다.

    `resultFormat`
    :   결과를 텍스트 형식으로 얻으려면 0을, 바이너리 형식으로 얻으려면 1을 지정합니다. (현재는 결과 열마다 다른 형식으로 얻는 방법이 제공되지 않습니다. 다만 하위 프로토콜에서는 가능합니다.)

[`PQexec`](#LIBPQ-PQEXEC)에 비해 [`PQexecParams`](#LIBPQ-PQEXECPARAMS)가 갖는 주된 장점은 매개변수 값을 명령 문자열과 분리할 수 있어, 지루하고 오류가 발생하기 쉬운 따옴표 처리와 이스케이프가 필요 없다는 것입니다.

[`PQexec`](#LIBPQ-PQEXEC)과 달리 [`PQexecParams`](#LIBPQ-PQEXECPARAMS)는 주어진 문자열에 최대 하나의 SQL 명령만 허용합니다. (문자열에 세미콜론이 있을 수는 있지만, 비어 있지 않은 명령이 둘 이상 있으면 안 됩니다.) 이는 하위 프로토콜의 제한이지만, SQL 인젝션 공격에 대한 추가 방어 수단으로서 어느 정도 유용합니다.

!!! tip "Tip"

    OID를 통해 매개변수 타입을 지정하는 것은 번거로우며, 특히 특정 OID 값을 프로그램에 하드코딩하고 싶지 않다면 더욱 그렇습니다. 하지만 서버가 스스로 매개변수의 타입을 결정할 수 없거나 원하는 것과 다른 타입을 선택하는 경우에도 이를 피할 수 있습니다. SQL 명령 텍스트에서 매개변수 기호에 명시적 캐스트를 붙여 어떤 데이터 타입을 보낼지 나타내세요. 예를 들면 다음과 같습니다.

    ```sql
    SELECT * FROM mytable WHERE x = $1::bigint;
    ```

    이렇게 하면 매개변수 `$1`이 강제로 `bigint`로 처리됩니다. 기본적으로는 `x`와 같은 타입이 할당되었을 것입니다. 바이너리 형식으로 매개변수 값을 보낼 때는 이 방식이나 숫자 타입 OID를 지정하는 방식으로 매개변수 타입 결정을 강제할 것을 강력히 권장합니다. 바이너리 형식은 텍스트 형식보다 중복성이 적어서 서버가 타입 불일치 실수를 감지할 가능성이 더 낮기 때문입니다.

<a id="LIBPQ-PQPREPARE"></a>`PQprepare`
:   주어진 매개변수로 준비된 문을 생성하는 요청을 제출하고 완료를 기다립니다.

    ```text
    PGresult *PQprepare(PGconn *conn,
                        const char *stmtName,
                        const char *query,
                        int nParams,
                        const Oid *paramTypes);
    ```

    [`PQprepare`](#LIBPQ-PQPREPARE)는 나중에 [`PQexecPrepared`](#LIBPQ-PQEXECPREPARED)로 실행할 준비된 문을 생성합니다. 이 기능을 사용하면 명령을 매번 파싱하고 플랜을 세우지 않고도 반복해서 실행할 수 있습니다. 자세한 내용은 [PREPARE](sql-prepare.md)를 참고하세요.

    이 함수는 `query` 문자열로부터 `stmtName`이라는 이름의 준비된 문을 생성하며, 이 문자열에는 SQL 명령이 하나만 들어 있어야 합니다. `stmtName`을 `""`로 하여 이름 없는 문을 생성할 수 있으며, 이 경우 기존의 이름 없는 문은 자동으로 교체됩니다. 그렇지 않은 경우 문 이름이 현재 세션에 이미 정의되어 있으면 오류입니다. 매개변수를 사용하면 쿼리에서 `$1`, `$2` 등으로 참조합니다. `nParams`는 `paramTypes[]` 배열에 타입이 미리 지정된 매개변수의 개수입니다. (`nParams`가 0이면 배열 포인터는 `NULL`일 수 있습니다.) `paramTypes[]`는 매개변수 기호에 할당할 데이터 타입을 OID로 지정합니다. `paramTypes`가 `NULL`이거나 배열의 특정 요소가 0이면, 서버는 타입이 지정되지 않은 리터럴 문자열에 대해 하는 것과 같은 방식으로 매개변수 기호에 데이터 타입을 할당합니다. 또한 쿼리는 `nParams`보다 큰 번호의 매개변수 기호를 사용할 수 있으며, 이러한 기호의 데이터 타입도 추론됩니다. (어떤 데이터 타입이 추론되었는지 알아내는 방법은 [`PQdescribePrepared`](#LIBPQ-PQDESCRIBEPREPARED)를 참고하세요.)

    [`PQexec`](#LIBPQ-PQEXEC)과 마찬가지로 결과는 보통 서버 측의 성공이나 실패를 내용으로 나타내는 `PGresult` 객체입니다. 널 결과는 메모리가 부족하거나 명령을 아예 보낼 수 없음을 나타냅니다. 이러한 오류에 관한 자세한 정보를 얻으려면 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 사용하세요.

[`PQexecPrepared`](#LIBPQ-PQEXECPREPARED)와 함께 사용할 준비된 문은 SQL [PREPARE](sql-prepare.md) 문을 실행하여 생성할 수도 있습니다.

<a id="LIBPQ-PQEXECPREPARED"></a>`PQexecPrepared`
:   주어진 매개변수로 준비된 문을 실행하는 요청을 보내고 결과를 기다립니다.

    ```text
    PGresult *PQexecPrepared(PGconn *conn,
                             const char *stmtName,
                             int nParams,
                             const char * const *paramValues,
                             const int *paramLengths,
                             const int *paramFormats,
                             int resultFormat);
    ```

    [`PQexecPrepared`](#LIBPQ-PQEXECPREPARED)는 [`PQexecParams`](#LIBPQ-PQEXECPARAMS)와 비슷하지만, 쿼리 문자열을 제공하는 대신 이전에 준비된 문의 이름을 지정하여 실행할 명령을 나타냅니다. 이 기능을 사용하면 반복해서 사용할 명령을 실행할 때마다가 아니라 한 번만 파싱하고 플랜을 세울 수 있습니다. 문은 현재 세션에서 이전에 준비된 것이어야 합니다.

    매개변수는 [`PQexecParams`](#LIBPQ-PQEXECPARAMS)와 동일하지만, 쿼리 문자열 대신 준비된 문의 이름을 제공하고 `paramTypes[]` 매개변수가 없다는 점이 다릅니다(준비된 문의 매개변수 타입은 생성될 때 결정되었으므로 필요하지 않습니다).

<a id="LIBPQ-PQDESCRIBEPREPARED"></a>`PQdescribePrepared`
:   지정한 준비된 문에 관한 정보를 얻기 위한 요청을 제출하고 완료를 기다립니다.

    ```text
    PGresult *PQdescribePrepared(PGconn *conn, const char *stmtName);
    ```

    [`PQdescribePrepared`](#LIBPQ-PQDESCRIBEPREPARED)를 사용하면 애플리케이션이 이전에 준비된 문에 관한 정보를 얻을 수 있습니다.

    `stmtName`은 이름 없는 문을 참조하기 위해 `""` 또는 `NULL`일 수 있으며, 그렇지 않으면 기존 준비된 문의 이름이어야 합니다. 성공하면 상태가 `PGRES_COMMAND_OK`인 `PGresult`가 반환됩니다. 이 `PGresult`에 [`PQnparams`](#LIBPQ-PQNPARAMS)와 [`PQparamtype`](#LIBPQ-PQPARAMTYPE) 함수를 적용하여 준비된 문의 매개변수에 관한 정보를 얻을 수 있고, [`PQnfields`](#LIBPQ-PQNFIELDS), [`PQfname`](#LIBPQ-PQFNAME), [`PQftype`](#LIBPQ-PQFTYPE) 등의 함수는 문의 결과 열(있는 경우)에 관한 정보를 제공합니다.

<a id="LIBPQ-PQDESCRIBEPORTAL"></a>`PQdescribePortal`
:   지정한 포털에 관한 정보를 얻기 위한 요청을 제출하고 완료를 기다립니다.

    ```text
    PGresult *PQdescribePortal(PGconn *conn, const char *portalName);
    ```

    [`PQdescribePortal`](#LIBPQ-PQDESCRIBEPORTAL)을 사용하면 애플리케이션이 이전에 생성된 포털에 관한 정보를 얻을 수 있습니다. (libpq는 포털에 직접 접근하는 방법을 제공하지 않지만, 이 함수를 사용하여 `DECLARE CURSOR` SQL 명령으로 생성한 커서의 속성을 조사할 수 있습니다.)

    `portalName`은 이름 없는 포털을 참조하기 위해 `""` 또는 `NULL`일 수 있으며, 그렇지 않으면 기존 포털의 이름이어야 합니다. 성공하면 상태가 `PGRES_COMMAND_OK`인 `PGresult`가 반환됩니다. 이 `PGresult`에 [`PQnfields`](#LIBPQ-PQNFIELDS), [`PQfname`](#LIBPQ-PQFNAME), [`PQftype`](#LIBPQ-PQFTYPE) 등의 함수를 적용하여 포털의 결과 열(있는 경우)에 관한 정보를 얻을 수 있습니다.

<a id="LIBPQ-PQCLOSEPREPARED"></a>`PQclosePrepared`
:   지정한 준비된 문을 닫는 요청을 제출하고 완료를 기다립니다.

    ```text
    PGresult *PQclosePrepared(PGconn *conn, const char *stmtName);
    ```

    [`PQclosePrepared`](#LIBPQ-PQCLOSEPREPARED)를 사용하면 애플리케이션이 이전에 준비된 문을 닫을 수 있습니다. 문을 닫으면 서버에서 연관된 모든 리소스가 해제되고 그 이름을 재사용할 수 있게 됩니다.

    `stmtName`은 이름 없는 문을 참조하기 위해 `""` 또는 `NULL`일 수 있습니다. 이 이름의 문이 존재하지 않아도 괜찮으며, 이 경우 작업은 아무 일도 하지 않습니다. 성공하면 상태가 `PGRES_COMMAND_OK`인 `PGresult`가 반환됩니다.

<a id="LIBPQ-PQCLOSEPORTAL"></a>`PQclosePortal`
:   지정한 포털을 닫는 요청을 제출하고 완료를 기다립니다.

    ```text
    PGresult *PQclosePortal(PGconn *conn, const char *portalName);
    ```

    [`PQclosePortal`](#LIBPQ-PQCLOSEPORTAL)을 사용하면 애플리케이션이 이전에 생성된 포털을 닫게 할 수 있습니다. 포털을 닫으면 서버에서 연관된 모든 리소스가 해제되고 그 이름을 재사용할 수 있게 됩니다. (libpq는 포털에 직접 접근하는 방법을 제공하지 않지만, 이 함수를 사용하여 `DECLARE CURSOR` SQL 명령으로 생성한 커서를 닫을 수 있습니다.)

    `portalName`은 이름 없는 포털을 참조하기 위해 `""` 또는 `NULL`일 수 있습니다. 이 이름의 포털이 존재하지 않아도 괜찮으며, 이 경우 작업은 아무 일도 하지 않습니다. 성공하면 상태가 `PGRES_COMMAND_OK`인 `PGresult`가 반환됩니다.

`PGresult` 구조체는 서버가 반환한 결과를 캡슐화합니다. libpq 애플리케이션 프로그래머는 `PGresult` 추상화를 유지하도록 주의해야 합니다. `PGresult`의 내용을 얻으려면 아래의 접근자 함수를 사용하세요. `PGresult` 구조체의 필드는 앞으로 변경될 수 있으므로 직접 참조하지 마세요.

<a id="LIBPQ-PQRESULTSTATUS"></a>`PQresultStatus`
:   명령의 결과 상태를 반환합니다.

    ```text
    ExecStatusType PQresultStatus(const PGresult *res);
    ```

    [`PQresultStatus`](#LIBPQ-PQRESULTSTATUS)는 다음 값 중 하나를 반환할 수 있습니다.

    <a id="LIBPQ-PGRES-EMPTY-QUERY"></a>`PGRES_EMPTY_QUERY`
    :   서버에 보낸 문자열이 비어 있었습니다.

    <a id="LIBPQ-PGRES-COMMAND-OK"></a>`PGRES_COMMAND_OK`
    :   데이터를 반환하지 않는 명령이 성공적으로 완료되었습니다.

    <a id="LIBPQ-PGRES-TUPLES-OK"></a>`PGRES_TUPLES_OK`
    :   (`SELECT`나 `SHOW`와 같이) 데이터를 반환하는 명령이 성공적으로 완료되었습니다.

    <a id="LIBPQ-PGRES-COPY-OUT"></a>`PGRES_COPY_OUT`
    :   (서버로부터의) Copy Out 데이터 전송이 시작되었습니다.

    <a id="LIBPQ-PGRES-COPY-IN"></a>`PGRES_COPY_IN`
    :   (서버로의) Copy In 데이터 전송이 시작되었습니다.

    <a id="LIBPQ-PGRES-BAD-RESPONSE"></a>`PGRES_BAD_RESPONSE`
    :   서버의 응답을 이해할 수 없었습니다.

    <a id="LIBPQ-PGRES-NONFATAL-ERROR"></a>`PGRES_NONFATAL_ERROR`
    :   치명적이지 않은 오류(알림이나 경고)가 발생했습니다.

    <a id="LIBPQ-PGRES-FATAL-ERROR"></a>`PGRES_FATAL_ERROR`
    :   치명적인 오류가 발생했습니다.

    <a id="LIBPQ-PGRES-COPY-BOTH"></a>`PGRES_COPY_BOTH`
    :   (서버와의 양방향) Copy In/Out 데이터 전송이 시작되었습니다. 이 기능은 현재 스트리밍 복제에만 사용되므로 일반 애플리케이션에서는 이 상태가 발생하지 않아야 합니다.

    <a id="LIBPQ-PGRES-SINGLE-TUPLE"></a>`PGRES_SINGLE_TUPLE`
    :   `PGresult`에 현재 명령의 단일 결과 튜플이 들어 있습니다. 이 상태는 쿼리에 대해 단일 행 모드를 선택한 경우에만 발생합니다([32.6절](libpq-single-row-mode.md) 참고).

    <a id="LIBPQ-PGRES-TUPLES-CHUNK"></a>`PGRES_TUPLES_CHUNK`
    :   `PGresult`에 현재 명령의 결과 튜플이 여러 개 들어 있습니다. 이 상태는 쿼리에 대해 청크 모드를 선택한 경우에만 발생합니다([32.6절](libpq-single-row-mode.md) 참고). 튜플의 개수는 [`PQsetChunkedRowsMode`](libpq-single-row-mode.md#LIBPQ-PQSETCHUNKEDROWSMODE)에 전달한 한도를 넘지 않습니다.

    <a id="LIBPQ-PGRES-PIPELINE-SYNC"></a>`PGRES_PIPELINE_SYNC`
    :   `PGresult`가 [`PQpipelineSync`](libpq-pipeline-mode.md#LIBPQ-PQPIPELINESYNC)나 [`PQsendPipelineSync`](libpq-pipeline-mode.md#LIBPQ-PQSENDPIPELINESYNC)로 요청한 파이프라인 모드의 동기화 지점을 나타냅니다. 이 상태는 파이프라인 모드를 선택한 경우에만 발생합니다.

    <a id="LIBPQ-PGRES-PIPELINE-ABORTED"></a>`PGRES_PIPELINE_ABORTED`
    :   `PGresult`가 서버로부터 오류를 받은 파이프라인을 나타냅니다. `PQgetResult`를 반복해서 호출해야 하며, 현재 파이프라인이 끝날 때까지 매번 이 상태 코드를 반환합니다. 파이프라인이 끝나면 `PGRES_PIPELINE_SYNC`를 반환하고 정상 처리를 재개할 수 있습니다.

    결과 상태가 `PGRES_TUPLES_OK`, `PGRES_SINGLE_TUPLE` 또는 `PGRES_TUPLES_CHUNK`이면, 아래에서 설명하는 함수를 사용하여 쿼리가 반환한 행을 가져올 수 있습니다. 공교롭게도 0개의 행을 가져오는 `SELECT` 명령도 `PGRES_TUPLES_OK`를 나타낸다는 점에 유의하세요. `PGRES_COMMAND_OK`는 결코 행을 반환할 수 없는 명령(`RETURNING` 절이 없는 `INSERT`나 `UPDATE` 등)을 위한 것입니다. `PGRES_EMPTY_QUERY` 응답은 클라이언트 소프트웨어의 버그를 나타낼 수 있습니다.

    상태가 `PGRES_NONFATAL_ERROR`인 결과는 [`PQexec`](#LIBPQ-PQEXEC)이나 다른 쿼리 실행 함수가 직접 반환하는 일이 없습니다. 이런 종류의 결과는 대신 알림 처리기에 전달됩니다([32.13절](libpq-notice-processing.md) 참고).

<a id="LIBPQ-PQRESSTATUS"></a>`PQresStatus`
:   [`PQresultStatus`](#LIBPQ-PQRESULTSTATUS)가 반환한 열거형을 상태 코드를 설명하는 문자열 상수로 변환합니다. 호출자는 결과를 해제하면 안 됩니다.

    ```text
    char *PQresStatus(ExecStatusType status);
    ```

<a id="LIBPQ-PQRESULTERRORMESSAGE"></a>`PQresultErrorMessage`
:   명령과 연관된 오류 메시지를 반환하며, 오류가 없으면 빈 문자열을 반환합니다.

    ```text
    char *PQresultErrorMessage(const PGresult *res);
    ```

    오류가 있었으면 반환되는 문자열의 끝에 줄바꿈이 포함됩니다. 호출자는 결과를 직접 해제하면 안 됩니다. 연관된 `PGresult` 핸들을 [`PQclear`](#LIBPQ-PQCLEAR)에 전달할 때 해제됩니다.

    [`PQexec`](#LIBPQ-PQEXEC)이나 [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT) 호출 직후에는 (연결에 대한) [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)가 (결과에 대한) [`PQresultErrorMessage`](#LIBPQ-PQRESULTERRORMESSAGE)와 같은 문자열을 반환합니다. 하지만 `PGresult`는 파괴될 때까지 오류 메시지를 유지하는 반면, 연결의 오류 메시지는 이후 작업을 수행하면 바뀝니다. 특정 `PGresult`와 연관된 상태를 알고 싶으면 [`PQresultErrorMessage`](#LIBPQ-PQRESULTERRORMESSAGE)를 사용하고, 연결에서 가장 최근에 수행한 작업의 상태를 알고 싶으면 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 사용하세요.

<a id="LIBPQ-PQRESULTVERBOSEERRORMESSAGE"></a>`PQresultVerboseErrorMessage`
:   `PGresult` 객체와 연관된 오류 메시지의 형식을 다시 지정한 버전을 반환합니다.

    ```text
    char *PQresultVerboseErrorMessage(const PGresult *res,
                                      PGVerbosity verbosity,
                                      PGContextVisibility show_context);
    ```

    어떤 상황에서는 클라이언트가 이전에 보고된 오류의 더 자세한 버전을 얻고 싶을 수 있습니다. [`PQresultVerboseErrorMessage`](#LIBPQ-PQRESULTVERBOSEERRORMESSAGE)는 주어진 `PGresult`가 생성될 때 지정한 상세 수준 설정이 연결에 적용되어 있었다면 [`PQresultErrorMessage`](#LIBPQ-PQRESULTERRORMESSAGE)가 생성했을 메시지를 계산하여 이러한 요구를 해결합니다. `PGresult`가 오류 결과가 아니면 대신 "PGresult is not an error result"가 보고됩니다. 반환되는 문자열의 끝에는 줄바꿈이 포함됩니다.

    `PGresult`에서 데이터를 추출하는 대부분의 다른 함수와 달리, 이 함수의 결과는 새로 할당된 문자열입니다. 문자열이 더 이상 필요하지 않으면 호출자가 `PQfreemem()`을 사용하여 해제해야 합니다.

    메모리가 부족하면 NULL이 반환될 수 있습니다.

<a id="LIBPQ-PQRESULTERRORFIELD"></a>`PQresultErrorField`
:   오류 보고의 개별 필드를 반환합니다.

    ```text
    char *PQresultErrorField(const PGresult *res, int fieldcode);
    ```

    `fieldcode`는 오류 필드 식별자입니다. 아래에 나열된 기호를 참고하세요. `PGresult`가 오류나 경고 결과가 아니거나 지정한 필드를 포함하지 않으면 `NULL`이 반환됩니다. 필드 값의 끝에는 보통 줄바꿈이 포함되지 않습니다. 호출자는 결과를 직접 해제하면 안 됩니다. 연관된 `PGresult` 핸들을 [`PQclear`](#LIBPQ-PQCLEAR)에 전달할 때 해제됩니다.

    다음 필드 코드를 사용할 수 있습니다.

    <a id="LIBPQ-PG-DIAG-SEVERITY"></a>`PG_DIAG_SEVERITY`
    :   심각도입니다. 필드 내용은 `ERROR`, `FATAL`, `PANIC`(오류 메시지의 경우) 또는 `WARNING`, `NOTICE`, `DEBUG`, `INFO`, `LOG`(알림 메시지의 경우)이거나 이들 중 하나를 지역화한 번역입니다. 항상 존재합니다.

    <a id="LIBPQ-PG-DIAG-SEVERITY-NONLOCALIZED"></a>`PG_DIAG_SEVERITY_NONLOCALIZED`
    :   심각도입니다. 필드 내용은 `ERROR`, `FATAL`, `PANIC`(오류 메시지의 경우) 또는 `WARNING`, `NOTICE`, `DEBUG`, `INFO`, `LOG`(알림 메시지의 경우)입니다. 내용이 결코 지역화되지 않는다는 점을 제외하면 `PG_DIAG_SEVERITY` 필드와 동일합니다. 이 필드는 PostgreSQL 버전 9.6 이상에서 생성된 보고에만 존재합니다.

    <a id="LIBPQ-PG-DIAG-SQLSTATE"></a>`PG_DIAG_SQLSTATE`
    :   오류의 SQLSTATE 코드입니다. SQLSTATE 코드는 발생한 오류의 유형을 식별하며, 프런트엔드 애플리케이션이 특정 데이터베이스 오류에 대응하여 특정 작업(오류 처리 등)을 수행하는 데 사용할 수 있습니다. 가능한 SQLSTATE 코드의 목록은 [부록 A](errcodes-appendix.md)를 참고하세요. 이 필드는 지역화할 수 없으며 항상 존재합니다.

    <a id="LIBPQ-PG-DIAG-MESSAGE-PRIMARY"></a>`PG_DIAG_MESSAGE_PRIMARY`
    :   사람이 읽을 수 있는 기본 오류 메시지입니다(일반적으로 한 줄). 항상 존재합니다.

    <a id="LIBPQ-PG-DIAG-MESSAGE-DETAIL"></a>`PG_DIAG_MESSAGE_DETAIL`
    :   상세 정보입니다. 문제에 관한 더 자세한 내용을 담은 선택적인 보조 오류 메시지입니다. 여러 줄에 걸칠 수 있습니다.

    <a id="LIBPQ-PG-DIAG-MESSAGE-HINT"></a>`PG_DIAG_MESSAGE_HINT`
    :   힌트입니다. 문제에 대해 무엇을 해야 하는지에 관한 선택적인 제안입니다. 확실한 사실이 아니라 (적절하지 않을 수도 있는) 조언을 제공한다는 점에서 상세 정보와 구분하기 위한 것입니다. 여러 줄에 걸칠 수 있습니다.

    <a id="LIBPQ-PG-DIAG-STATEMENT-POSITION"></a>`PG_DIAG_STATEMENT_POSITION`
    :   원래 문 문자열에 대한 인덱스로 오류 커서 위치를 나타내는 10진 정수가 들어 있는 문자열입니다. 첫 번째 문자의 인덱스는 1이며, 위치는 바이트가 아니라 문자 단위로 측정합니다.

    <a id="LIBPQ-PG-DIAG-INTERNAL-POSITION"></a>`PG_DIAG_INTERNAL_POSITION`
    :   `PG_DIAG_STATEMENT_POSITION` 필드와 같게 정의되지만, 커서 위치가 클라이언트가 제출한 명령이 아니라 내부에서 생성된 명령을 가리킬 때 사용됩니다. 이 필드가 나타나면 `PG_DIAG_INTERNAL_QUERY` 필드가 항상 나타납니다.

    <a id="LIBPQ-PG-DIAG-INTERNAL-QUERY"></a>`PG_DIAG_INTERNAL_QUERY`
    :   실패한, 내부에서 생성된 명령의 텍스트입니다. 예를 들어 PL/pgSQL 함수가 실행한 SQL 쿼리일 수 있습니다.

    <a id="LIBPQ-PG-DIAG-CONTEXT"></a>`PG_DIAG_CONTEXT`
    :   오류가 발생한 컨텍스트를 나타냅니다. 현재는 활성 상태인 절차적 언어 함수와 내부에서 생성된 쿼리의 호출 스택 역추적이 포함됩니다. 역추적은 한 줄에 항목 하나씩이며, 가장 최근 항목이 먼저 나옵니다.

    <a id="LIBPQ-PG-DIAG-SCHEMA-NAME"></a>`PG_DIAG_SCHEMA_NAME`
    :   오류가 특정 데이터베이스 객체와 연관된 경우, 그 객체가 들어 있는 스키마가 있으면 그 이름입니다.

    <a id="LIBPQ-PG-DIAG-TABLE-NAME"></a>`PG_DIAG_TABLE_NAME`
    :   오류가 특정 테이블과 연관된 경우 그 테이블의 이름입니다. (테이블의 스키마 이름은 스키마 이름 필드를 참고하세요.)

    <a id="LIBPQ-PG-DIAG-COLUMN-NAME"></a>`PG_DIAG_COLUMN_NAME`
    :   오류가 특정 테이블 열과 연관된 경우 그 열의 이름입니다. (테이블을 식별하려면 스키마 이름과 테이블 이름 필드를 참고하세요.)

    <a id="LIBPQ-PG-DIAG-DATATYPE-NAME"></a>`PG_DIAG_DATATYPE_NAME`
    :   오류가 특정 데이터 타입과 연관된 경우 그 데이터 타입의 이름입니다. (데이터 타입의 스키마 이름은 스키마 이름 필드를 참고하세요.)

    <a id="LIBPQ-PG-DIAG-CONSTRAINT-NAME"></a>`PG_DIAG_CONSTRAINT_NAME`
    :   오류가 특정 제약 조건과 연관된 경우 그 제약 조건의 이름입니다. 연관된 테이블이나 도메인은 위에 나열된 필드를 참고하세요. (이 목적에서는 제약 조건 구문으로 생성하지 않은 인덱스도 제약 조건으로 취급합니다.)

    <a id="LIBPQ-PG-DIAG-SOURCE-FILE"></a>`PG_DIAG_SOURCE_FILE`
    :   오류가 보고된 소스 코드 위치의 파일 이름입니다.

    <a id="LIBPQ-PG-DIAG-SOURCE-LINE"></a>`PG_DIAG_SOURCE_LINE`
    :   오류가 보고된 소스 코드 위치의 줄 번호입니다.

    <a id="LIBPQ-PG-DIAG-SOURCE-FUNCTION"></a>`PG_DIAG_SOURCE_FUNCTION`
    :   오류를 보고한 소스 코드 함수의 이름입니다.

    !!! note "Note"

        스키마 이름, 테이블 이름, 열 이름, 데이터 타입 이름, 제약 조건 이름 필드는 제한된 수의 오류 유형에 대해서만 제공됩니다. [부록 A](errcodes-appendix.md)를 참고하세요. 이 필드 중 하나가 존재한다고 해서 다른 필드의 존재가 보장된다고 가정하지 마세요. 핵심 오류 소스는 위에 언급한 상호 관계를 지키지만, 사용자 정의 함수는 이 필드를 다른 방식으로 사용할 수 있습니다. 같은 맥락에서 이 필드가 현재 데이터베이스에 지금 존재하는 객체를 나타낸다고 가정하지 마세요.

    표시되는 정보의 형식을 필요에 맞게 지정하는 것은 클라이언트의 책임입니다. 특히 필요에 따라 긴 줄을 나누어야 합니다. 오류 메시지 필드에 나타나는 줄바꿈 문자는 줄 나눔이 아니라 문단 나눔으로 취급해야 합니다.

    libpq가 내부에서 생성한 오류에는 심각도와 기본 메시지가 있지만, 일반적으로 다른 필드는 없습니다.

    오류 필드는 `PGconn` 객체가 아니라 `PGresult` 객체에서만 사용할 수 있다는 점에 유의하세요. `PQerrorField` 함수는 없습니다.

<a id="LIBPQ-PQCLEAR"></a>`PQclear`
:   `PGresult`와 연관된 저장 공간을 해제합니다. 모든 명령 결과는 더 이상 필요하지 않으면 [`PQclear`](#LIBPQ-PQCLEAR)를 통해 해제해야 합니다.

    ```text
    void PQclear(PGresult *res);
    ```

    인수가 `NULL` 포인터이면 아무 작업도 수행하지 않습니다.

    `PGresult` 객체는 필요한 만큼 오래 유지할 수 있습니다. 새 명령을 실행해도, 심지어 연결을 닫아도 사라지지 않습니다. 이를 없애려면 [`PQclear`](#LIBPQ-PQCLEAR)를 호출해야 합니다. 그렇게 하지 않으면 애플리케이션에서 메모리 누수가 발생합니다.

## 32.3.2. 쿼리 결과 정보 가져오기 {#LIBPQ-EXEC-SELECT-INFO}

이 함수들은 성공적인 쿼리 결과를 나타내는(즉 상태가 `PGRES_TUPLES_OK`, `PGRES_SINGLE_TUPLE` 또는 `PGRES_TUPLES_CHUNK`인) `PGresult` 객체에서 정보를 추출하는 데 사용합니다. 성공적인 Describe 작업에서 정보를 추출하는 데도 사용할 수 있습니다. Describe의 결과에는 쿼리를 실제로 실행했을 때 제공되는 것과 똑같은 열 정보가 모두 있지만 행은 0개입니다. 다른 상태 값을 가진 객체에 대해서는 이 함수들이 결과의 행과 열이 0개인 것처럼 동작합니다.

<a id="LIBPQ-PQNTUPLES"></a>`PQntuples`
:   쿼리 결과의 행(튜플) 개수를 반환합니다. (`PGresult` 객체는 최대 `INT_MAX`개의 행으로 제한되므로 `int` 결과로 충분합니다.)

    ```text
    int PQntuples(const PGresult *res);
    ```

<a id="LIBPQ-PQNFIELDS"></a>`PQnfields`
:   쿼리 결과의 각 행에 있는 열(필드)의 개수를 반환합니다.

    ```text
    int PQnfields(const PGresult *res);
    ```

<a id="LIBPQ-PQFNAME"></a>`PQfname`
:   주어진 열 번호와 연관된 열 이름을 반환합니다. 열 번호는 0부터 시작합니다. 호출자는 결과를 직접 해제하면 안 됩니다. 연관된 `PGresult` 핸들을 [`PQclear`](#LIBPQ-PQCLEAR)에 전달할 때 해제됩니다.

    ```text
    char *PQfname(const PGresult *res,
                  int column_number);
    ```

    열 번호가 범위를 벗어나면 `NULL`이 반환됩니다.

<a id="LIBPQ-PQFNUMBER"></a>`PQfnumber`
:   주어진 열 이름과 연관된 열 번호를 반환합니다.

    ```text
    int PQfnumber(const PGresult *res,
                  const char *column_name);
    ```

    주어진 이름과 일치하는 열이 없으면 -1이 반환됩니다.

    주어진 이름은 SQL 명령의 식별자처럼 취급됩니다. 즉 큰따옴표로 묶지 않으면 소문자로 변환됩니다. 예를 들어 다음 SQL 명령에서 생성된 쿼리 결과가 있다고 가정합니다.

    ```sql
    SELECT 1 AS FOO, 2 AS "BAR";
    ```

    결과는 다음과 같습니다.

    ```text
    PQfname(res, 0)              foo
    PQfname(res, 1)              BAR
    PQfnumber(res, "FOO")        0
    PQfnumber(res, "foo")        0
    PQfnumber(res, "BAR")        -1
    PQfnumber(res, "\"BAR\"")    1
    ```

<a id="LIBPQ-PQFTABLE"></a>`PQftable`
:   주어진 열을 가져온 테이블의 OID를 반환합니다. 열 번호는 0부터 시작합니다.

    ```text
    Oid PQftable(const PGresult *res,
                 int column_number);
    ```

    열 번호가 범위를 벗어나거나 지정한 열이 테이블 열에 대한 단순 참조가 아니면 `InvalidOid`가 반환됩니다. 시스템 테이블 `pg_class`를 쿼리하면 정확히 어떤 테이블이 참조되는지 확인할 수 있습니다.

    `Oid` 타입과 `InvalidOid` 상수는 libpq 헤더 파일을 포함하면 정의됩니다. 둘 다 어떤 정수 타입입니다.

<a id="LIBPQ-PQFTABLECOL"></a>`PQftablecol`
:   지정한 쿼리 결과 열을 구성하는 열의 (테이블 내) 열 번호를 반환합니다. 쿼리 결과의 열 번호는 0부터 시작하지만 테이블 열의 번호는 0이 아닙니다.

    ```text
    int PQftablecol(const PGresult *res,
                    int column_number);
    ```

    열 번호가 범위를 벗어나거나 지정한 열이 테이블 열에 대한 단순 참조가 아니면 0이 반환됩니다.

<a id="LIBPQ-PQFFORMAT"></a>`PQfformat`
:   주어진 열의 형식을 나타내는 형식 코드를 반환합니다. 열 번호는 0부터 시작합니다.

    ```text
    int PQfformat(const PGresult *res,
                  int column_number);
    ```

    형식 코드 0은 텍스트 데이터 표현을, 형식 코드 1은 바이너리 표현을 나타냅니다. (다른 코드는 앞으로 정의하기 위해 예약되어 있습니다.)

<a id="LIBPQ-PQFTYPE"></a>`PQftype`
:   주어진 열 번호와 연관된 데이터 타입을 반환합니다. 반환되는 정수는 타입의 내부 OID 번호입니다. 열 번호는 0부터 시작합니다.

    ```text
    Oid PQftype(const PGresult *res,
                int column_number);
    ```

    시스템 테이블 `pg_type`을 쿼리하면 여러 데이터 타입의 이름과 속성을 얻을 수 있습니다. 내장 데이터 타입의 OID는 PostgreSQL 설치의 `include` 디렉터리에 있는 `catalog/pg_type_d.h` 파일에 정의되어 있습니다.

<a id="LIBPQ-PQFMOD"></a>`PQfmod`
:   주어진 열 번호와 연관된 열의 타입 수정자를 반환합니다. 열 번호는 0부터 시작합니다.

    ```text
    int PQfmod(const PGresult *res,
               int column_number);
    ```

    수정자 값의 해석은 타입마다 다르며, 일반적으로 정밀도나 크기 제한을 나타냅니다. 값 -1은 "사용할 수 있는 정보 없음"을 나타내는 데 사용됩니다. 대부분의 데이터 타입은 수정자를 사용하지 않으며, 이 경우 값은 항상 -1입니다.

<a id="LIBPQ-PQFSIZE"></a>`PQfsize`
:   주어진 열 번호와 연관된 열의 크기를 바이트 단위로 반환합니다. 열 번호는 0부터 시작합니다.

    ```text
    int PQfsize(const PGresult *res,
                int column_number);
    ```

    [`PQfsize`](#LIBPQ-PQFSIZE)는 데이터베이스 행에서 이 열에 할당된 공간, 즉 서버의 데이터 타입 내부 표현의 크기를 반환합니다. (따라서 클라이언트에게는 실제로 그다지 유용하지 않습니다.) 음수 값은 데이터 타입이 가변 길이임을 나타냅니다.

<a id="LIBPQ-PQBINARYTUPLES"></a>`PQbinaryTuples`
:   `PGresult`에 바이너리 데이터가 들어 있으면 1을, 텍스트 데이터가 들어 있으면 0을 반환합니다.

    ```text
    int PQbinaryTuples(const PGresult *res);
    ```

    단일 `PGresult`에서 일부 열에는 텍스트 데이터가, 다른 열에는 바이너리 데이터가 들어 있을 수 있으므로 이 함수는 (`COPY`와 관련하여 사용하는 경우를 제외하고) 사용 중단되었습니다. [`PQfformat`](#LIBPQ-PQFFORMAT)을 사용하는 것이 좋습니다. [`PQbinaryTuples`](#LIBPQ-PQBINARYTUPLES)는 결과의 모든 열이 바이너리(형식 1)인 경우에만 1을 반환합니다.

<a id="LIBPQ-PQGETVALUE"></a>`PQgetvalue`
:   `PGresult`의 한 행에서 단일 필드 값을 반환합니다. 행과 열 번호는 0부터 시작합니다. 호출자는 결과를 직접 해제하면 안 됩니다. 연관된 `PGresult` 핸들을 [`PQclear`](#LIBPQ-PQCLEAR)에 전달할 때 해제됩니다.

    ```text
    char *PQgetvalue(const PGresult *res,
                     int row_number,
                     int column_number);
    ```

    텍스트 형식 데이터의 경우 [`PQgetvalue`](#LIBPQ-PQGETVALUE)가 반환하는 값은 필드 값을 널로 끝나는 문자열로 나타낸 표현입니다. 바이너리 형식 데이터의 경우 값은 데이터 타입의 `typsend`와 `typreceive` 함수가 결정하는 바이너리 표현입니다. (이 경우에도 실제로는 값 뒤에 0 바이트가 오지만, 값에 널이 포함되어 있을 가능성이 높으므로 보통은 유용하지 않습니다.)

    필드 값이 널이면 빈 문자열이 반환됩니다. 널 값과 빈 문자열 값을 구별하려면 [`PQgetisnull`](#LIBPQ-PQGETISNULL)을 참고하세요.

    [`PQgetvalue`](#LIBPQ-PQGETVALUE)가 반환한 포인터는 `PGresult` 구조체의 일부인 저장 공간을 가리킵니다. 포인터가 가리키는 데이터를 수정하면 안 되며, `PGresult` 구조체 자체의 수명이 끝난 뒤에도 데이터를 사용하려면 명시적으로 다른 저장 공간에 복사해야 합니다.

<a id="LIBPQ-PQGETISNULL"></a>`PQgetisnull`
:   필드가 널 값인지 검사합니다. 행과 열 번호는 0부터 시작합니다.

    ```text
    int PQgetisnull(const PGresult *res,
                    int row_number,
                    int column_number);
    ```

    이 함수는 필드가 널이면 1을, 널이 아닌 값이 들어 있으면 0을 반환합니다. ([`PQgetvalue`](#LIBPQ-PQGETVALUE)는 널 필드에 대해 널 포인터가 아니라 빈 문자열을 반환한다는 점에 유의하세요.)

<a id="LIBPQ-PQGETLENGTH"></a>`PQgetlength`
:   필드 값의 실제 길이를 바이트 단위로 반환합니다. 행과 열 번호는 0부터 시작합니다.

    ```text
    int PQgetlength(const PGresult *res,
                    int row_number,
                    int column_number);
    ```

    이는 특정 데이터 값의 실제 데이터 길이, 즉 [`PQgetvalue`](#LIBPQ-PQGETVALUE)가 가리키는 객체의 크기입니다. 텍스트 데이터 형식의 경우 `strlen()`과 같습니다. 바이너리 형식의 경우 이는 필수적인 정보입니다. 실제 데이터 길이를 얻는 데 [`PQfsize`](#LIBPQ-PQFSIZE)에 의존해서는 *안 된다*는 점에 유의하세요.

<a id="LIBPQ-PQNPARAMS"></a>`PQnparams`
:   준비된 문의 매개변수 개수를 반환합니다.

    ```text
    int PQnparams(const PGresult *res);
    ```

    이 함수는 [`PQdescribePrepared`](#LIBPQ-PQDESCRIBEPREPARED)의 결과를 조사할 때만 유용합니다. 다른 유형의 결과에 대해서는 0을 반환합니다.

<a id="LIBPQ-PQPARAMTYPE"></a>`PQparamtype`
:   지정한 문 매개변수의 데이터 타입을 반환합니다. 매개변수 번호는 0부터 시작합니다.

    ```text
    Oid PQparamtype(const PGresult *res, int param_number);
    ```

    이 함수는 [`PQdescribePrepared`](#LIBPQ-PQDESCRIBEPREPARED)의 결과를 조사할 때만 유용합니다. 다른 유형의 결과에 대해서는 0을 반환합니다.

<a id="LIBPQ-PQPRINT"></a>`PQprint`
:   모든 행과 선택적으로 열 이름을 지정한 출력 스트림에 출력합니다.

    ```text
    void PQprint(FILE *fout,      /* output stream */
                 const PGresult *res,
                 const PQprintOpt *po);
    typedef struct
    {
        pqbool  header;      /* print output field headings and row count */
        pqbool  align;       /* fill align the fields */
        pqbool  standard;    /* old brain dead format */
        pqbool  html3;       /* output HTML tables */
        pqbool  expanded;    /* expand tables */
        pqbool  pager;       /* use pager for output if needed */
        char    *fieldSep;   /* field separator */
        char    *tableOpt;   /* attributes for HTML table element */
        char    *caption;    /* HTML table caption */
        char    **fieldName; /* null-terminated array of replacement field names */
    } PQprintOpt;
    ```

    이 함수는 이전에 psql이 쿼리 결과를 출력하는 데 사용했지만 이제는 그렇지 않습니다. 이 함수는 모든 데이터가 텍스트 형식이라고 가정한다는 점에 유의하세요.

## 32.3.3. 기타 결과 정보 가져오기 {#LIBPQ-EXEC-NONSELECT}

이 함수들은 `PGresult` 객체에서 다른 정보를 추출하는 데 사용합니다.

<a id="LIBPQ-PQCMDSTATUS"></a>`PQcmdStatus`
:   `PGresult`를 생성한 SQL 명령의 명령 상태 태그를 반환합니다.

    ```text
    char *PQcmdStatus(PGresult *res);
    ```

    일반적으로 이는 명령의 이름일 뿐이지만, 처리된 행의 개수와 같은 추가 데이터가 포함될 수 있습니다. 호출자는 결과를 직접 해제하면 안 됩니다. 연관된 `PGresult` 핸들을 [`PQclear`](#LIBPQ-PQCLEAR)에 전달할 때 해제됩니다.

<a id="LIBPQ-PQCMDTUPLES"></a>`PQcmdTuples`
:   SQL 명령의 영향을 받은 행의 개수를 반환합니다.

    ```text
    char *PQcmdTuples(PGresult *res);
    ```

    이 함수는 `PGresult`를 생성한 SQL 문의 영향을 받은 행의 개수가 들어 있는 문자열을 반환합니다. 이 함수는 `SELECT`, `CREATE TABLE AS`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`, `MOVE`, `FETCH`, `COPY` 문을 실행한 뒤나, `INSERT`, `UPDATE`, `DELETE`, `MERGE` 문이 들어 있는 준비된 쿼리를 `EXECUTE`한 뒤에만 사용할 수 있습니다. `PGresult`를 생성한 명령이 그 밖의 것이면 [`PQcmdTuples`](#LIBPQ-PQCMDTUPLES)는 빈 문자열을 반환합니다. 호출자는 반환 값을 직접 해제하면 안 됩니다. 연관된 `PGresult` 핸들을 [`PQclear`](#LIBPQ-PQCLEAR)에 전달할 때 해제됩니다.

<a id="LIBPQ-PQOIDVALUE"></a>`PQoidValue`
:   SQL 명령이 OID가 있는 테이블에 정확히 한 행을 삽입한 `INSERT`이거나 적절한 `INSERT` 문이 들어 있는 준비된 쿼리의 `EXECUTE`인 경우, 삽입된 행의 OID를 반환합니다. 그렇지 않으면 이 함수는 `InvalidOid`를 반환합니다. `INSERT` 문의 영향을 받은 테이블에 OID가 없는 경우에도 이 함수는 `InvalidOid`를 반환합니다.

    ```text
    Oid PQoidValue(const PGresult *res);
    ```

<a id="LIBPQ-PQOIDSTATUS"></a>`PQoidStatus`
:   이 함수는 [`PQoidValue`](#LIBPQ-PQOIDVALUE)를 위해 사용 중단되었으며 스레드 안전하지 않습니다. 이 함수는 삽입된 행의 OID가 담긴 문자열을 반환하는 반면, [`PQoidValue`](#LIBPQ-PQOIDVALUE)는 OID 값을 반환합니다.

    ```text
    char *PQoidStatus(const PGresult *res);
    ```

## 32.3.4. SQL 명령에 포함할 문자열 이스케이프하기 {#LIBPQ-EXEC-ESCAPE-STRING}

<a id="LIBPQ-PQESCAPELITERAL"></a>`PQescapeLiteral`
:   &nbsp;

    ```text
    char *PQescapeLiteral(PGconn *conn, const char *str, size_t length);
    ```

    [`PQescapeLiteral`](#LIBPQ-PQESCAPELITERAL)은 SQL 명령 안에서 사용할 문자열을 이스케이프합니다. 이는 데이터 값을 SQL 명령에 리터럴 상수로 삽입할 때 유용합니다. 특정 문자(따옴표와 백슬래시 등)는 SQL 파서가 특별하게 해석하지 않도록 이스케이프해야 합니다. [`PQescapeLiteral`](#LIBPQ-PQESCAPELITERAL)은 이 작업을 수행합니다.

    [`PQescapeLiteral`](#LIBPQ-PQESCAPELITERAL)은 `str` 매개변수를 이스케이프한 버전을 `malloc()`으로 할당한 메모리에 담아 반환합니다. 결과가 더 이상 필요하지 않으면 `PQfreemem()`을 사용하여 이 메모리를 해제해야 합니다. 종료 0 바이트는 필요하지 않으며 `length`에 포함해서는 안 됩니다. (`length` 바이트를 처리하기 전에 종료 0 바이트를 발견하면 [`PQescapeLiteral`](#LIBPQ-PQESCAPELITERAL)은 0에서 멈춥니다. 따라서 동작은 `strncpy`와 비슷합니다.) 반환 문자열은 PostgreSQL 문자열 리터럴 파서가 제대로 처리할 수 있도록 모든 특수 문자가 대체되어 있습니다. 종료 0 바이트도 추가됩니다. PostgreSQL 문자열 리터럴을 둘러싸야 하는 작은따옴표는 결과 문자열에 포함됩니다.

    오류가 발생하면 [`PQescapeLiteral`](#LIBPQ-PQESCAPELITERAL)은 `NULL`을 반환하고 적절한 메시지를 `conn` 객체에 저장합니다.

    !!! tip "Tip"

        신뢰할 수 없는 출처에서 받은 문자열을 다룰 때는 이스케이프를 제대로 하는 것이 특히 중요합니다. 그렇지 않으면 보안 위험이 있습니다. 원하지 않는 SQL 명령이 데이터베이스에 주입되는 "SQL 인젝션" 공격에 취약해집니다.

    [`PQexecParams`](#LIBPQ-PQEXECPARAMS)나 그 관련 루틴에서 데이터 값을 별도의 매개변수로 전달할 때는 이스케이프가 필요하지도 않고 올바르지도 않다는 점에 유의하세요.

<a id="LIBPQ-PQESCAPEIDENTIFIER"></a>`PQescapeIdentifier`
:   &nbsp;

    ```text
    char *PQescapeIdentifier(PGconn *conn, const char *str, size_t length);
    ```

    [`PQescapeIdentifier`](#LIBPQ-PQESCAPEIDENTIFIER)는 문자열을 테이블, 열, 함수 이름과 같은 SQL 식별자로 사용할 수 있도록 이스케이프합니다. 이는 사용자가 제공한 식별자에 SQL 파서가 식별자의 일부로 해석하지 않을 특수 문자가 들어 있을 수 있거나, 식별자에 대소문자를 유지해야 하는 대문자가 들어 있을 수 있을 때 유용합니다.

    [`PQescapeIdentifier`](#LIBPQ-PQESCAPEIDENTIFIER)는 `str` 매개변수를 SQL 식별자로 이스케이프한 버전을 `malloc()`으로 할당한 메모리에 담아 반환합니다. 결과가 더 이상 필요하지 않으면 `PQfreemem()`을 사용하여 이 메모리를 해제해야 합니다. 종료 0 바이트는 필요하지 않으며 `length`에 포함해서는 안 됩니다. (`length` 바이트를 처리하기 전에 종료 0 바이트를 발견하면 [`PQescapeIdentifier`](#LIBPQ-PQESCAPEIDENTIFIER)는 0에서 멈춥니다. 따라서 동작은 `strncpy`와 비슷합니다.) 반환 문자열은 SQL 식별자로 제대로 처리되도록 모든 특수 문자가 대체되어 있습니다. 종료 0 바이트도 추가됩니다. 반환 문자열은 큰따옴표로도 둘러싸입니다.

    오류가 발생하면 [`PQescapeIdentifier`](#LIBPQ-PQESCAPEIDENTIFIER)는 `NULL`을 반환하고 적절한 메시지를 `conn` 객체에 저장합니다.

    !!! tip "Tip"

        문자열 리터럴과 마찬가지로, SQL 인젝션 공격을 방지하려면 신뢰할 수 없는 출처에서 받은 SQL 식별자를 이스케이프해야 합니다.

<a id="LIBPQ-PQESCAPESTRINGCONN"></a>`PQescapeStringConn`
:   &nbsp;

    ```text
    size_t PQescapeStringConn(PGconn *conn,
                              char *to, const char *from, size_t length,
                              int *error);
    ```

    [`PQescapeStringConn`](#LIBPQ-PQESCAPESTRINGCONN)은 [`PQescapeLiteral`](#LIBPQ-PQESCAPELITERAL)과 비슷하게 문자열 리터럴을 이스케이프합니다. [`PQescapeLiteral`](#LIBPQ-PQESCAPELITERAL)과 달리 호출자가 적절한 크기의 버퍼를 제공할 책임이 있습니다. 또한 [`PQescapeStringConn`](#LIBPQ-PQESCAPESTRINGCONN)은 PostgreSQL 문자열 리터럴을 둘러싸야 하는 작은따옴표를 생성하지 않습니다. 작은따옴표는 결과를 삽입하는 SQL 명령에서 제공해야 합니다. `from` 매개변수는 이스케이프할 문자열의 첫 번째 문자를 가리키며, `length` 매개변수는 이 문자열의 바이트 수를 제공합니다. 종료 0 바이트는 필요하지 않으며 `length`에 포함해서는 안 됩니다. (`length` 바이트를 처리하기 전에 종료 0 바이트를 발견하면 [`PQescapeStringConn`](#LIBPQ-PQESCAPESTRINGCONN)은 0에서 멈춥니다. 따라서 동작은 `strncpy`와 비슷합니다.) `to`는 `length` 값의 두 배보다 최소 1바이트 더 담을 수 있는 버퍼를 가리켜야 하며, 그렇지 않으면 동작이 정의되지 않습니다. `to`와 `from` 문자열이 겹치는 경우에도 마찬가지로 동작이 정의되지 않습니다.

    `error` 매개변수가 `NULL`이 아니면 성공 시 `*error`가 0으로, 오류 시 0이 아닌 값으로 설정됩니다. 현재 가능한 유일한 오류 상황은 원본 문자열의 유효하지 않은 멀티바이트 인코딩과 관련된 것입니다. 오류가 발생해도 출력 문자열은 생성되지만, 서버가 형식이 잘못된 것으로 거부할 것으로 예상할 수 있습니다. 오류가 발생하면 `error`가 `NULL`인지 여부와 관계없이 적절한 메시지가 `conn` 객체에 저장됩니다.

    [`PQescapeStringConn`](#LIBPQ-PQESCAPESTRINGCONN)은 종료 0 바이트를 제외하고 `to`에 쓴 바이트 수를 반환합니다.

<a id="LIBPQ-PQESCAPESTRING"></a>`PQescapeString`
:   [`PQescapeString`](#LIBPQ-PQESCAPESTRING)은 [`PQescapeStringConn`](#LIBPQ-PQESCAPESTRINGCONN)의 오래되고 사용 중단된 버전입니다.

    ```text
    size_t PQescapeString (char *to, const char *from, size_t length);
    ```

    [`PQescapeStringConn`](#LIBPQ-PQESCAPESTRINGCONN)과의 유일한 차이점은 [`PQescapeString`](#LIBPQ-PQESCAPESTRING)이 `PGconn`이나 `error` 매개변수를 받지 않는다는 것입니다. 이 때문에 연결 속성(문자 인코딩 등)에 따라 동작을 조정할 수 없으며, 따라서 *잘못된 결과를 낼 수 있습니다*. 또한 오류 상황을 보고할 방법도 없습니다.

    [`PQescapeString`](#LIBPQ-PQESCAPESTRING)은 한 번에 하나의 PostgreSQL 연결로만 작업하는 클라이언트 프로그램에서 안전하게 사용할 수 있습니다(이 경우 필요한 정보를 "막후에서" 알아낼 수 있습니다). 다른 상황에서는 보안상 위험하므로 사용을 피하고 [`PQescapeStringConn`](#LIBPQ-PQESCAPESTRINGCONN)을 사용해야 합니다.

<a id="LIBPQ-PQESCAPEBYTEACONN"></a>`PQescapeByteaConn`
:   SQL 명령 안에서 `bytea` 타입으로 사용할 바이너리 데이터를 이스케이프합니다. [`PQescapeStringConn`](#LIBPQ-PQESCAPESTRINGCONN)과 마찬가지로 데이터를 SQL 명령 문자열에 직접 삽입할 때만 사용합니다.

    ```text
    unsigned char *PQescapeByteaConn(PGconn *conn,
                                     const unsigned char *from,
                                     size_t from_length,
                                     size_t *to_length);
    ```

    SQL 문에서 `bytea` 리터럴의 일부로 사용할 때는 특정 바이트 값을 이스케이프해야 합니다. [`PQescapeByteaConn`](#LIBPQ-PQESCAPEBYTEACONN)은 16진 인코딩이나 백슬래시 이스케이프를 사용하여 바이트를 이스케이프합니다. 자세한 내용은 [8.4절](datatype-binary.md)을 참고하세요.

    `from` 매개변수는 이스케이프할 문자열의 첫 번째 바이트를 가리키며, `from_length` 매개변수는 이 바이너리 문자열의 바이트 수를 제공합니다. (종료 0 바이트는 필요하지 않으며 개수에 포함되지도 않습니다.) `to_length` 매개변수는 결과로 나온 이스케이프된 문자열의 길이를 담을 변수를 가리킵니다. 이 결과 문자열 길이에는 결과의 종료 0 바이트가 포함됩니다.

    [`PQescapeByteaConn`](#LIBPQ-PQESCAPEBYTEACONN)은 `from` 매개변수의 바이너리 문자열을 이스케이프한 버전을 `malloc()`으로 할당한 메모리에 담아 반환합니다. 결과가 더 이상 필요하지 않으면 `PQfreemem()`을 사용하여 이 메모리를 해제해야 합니다. 반환 문자열은 PostgreSQL 문자열 리터럴 파서와 `bytea` 입력 함수가 제대로 처리할 수 있도록 모든 특수 문자가 대체되어 있습니다. 종료 0 바이트도 추가됩니다. PostgreSQL 문자열 리터럴을 둘러싸야 하는 작은따옴표는 결과 문자열의 일부가 아닙니다.

    오류가 발생하면 널 포인터가 반환되고 적절한 오류 메시지가 `conn` 객체에 저장됩니다. 현재 가능한 유일한 오류는 결과 문자열을 위한 메모리 부족입니다.

<a id="LIBPQ-PQESCAPEBYTEA"></a>`PQescapeBytea`
:   [`PQescapeBytea`](#LIBPQ-PQESCAPEBYTEA)는 [`PQescapeByteaConn`](#LIBPQ-PQESCAPEBYTEACONN)의 오래되고 사용 중단된 버전입니다.

    ```text
    unsigned char *PQescapeBytea(const unsigned char *from,
                                 size_t from_length,
                                 size_t *to_length);
    ```

    [`PQescapeByteaConn`](#LIBPQ-PQESCAPEBYTEACONN)과의 유일한 차이점은 [`PQescapeBytea`](#LIBPQ-PQESCAPEBYTEA)가 `PGconn` 매개변수를 받지 않는다는 것입니다. 이 때문에 [`PQescapeBytea`](#LIBPQ-PQESCAPEBYTEA)는 한 번에 단일 PostgreSQL 연결을 사용하는 클라이언트 프로그램에서만 안전하게 사용할 수 있습니다(이 경우 필요한 정보를 "막후에서" 알아낼 수 있습니다). 여러 데이터베이스 연결을 사용하는 프로그램에서 사용하면 *잘못된 결과를 낼 수 있습니다*(이런 경우에는 [`PQescapeByteaConn`](#LIBPQ-PQESCAPEBYTEACONN)을 사용하세요).

<a id="LIBPQ-PQUNESCAPEBYTEA"></a>`PQunescapeBytea`
:   바이너리 데이터의 문자열 표현을 바이너리 데이터로 변환합니다. [`PQescapeBytea`](#LIBPQ-PQESCAPEBYTEA)의 반대입니다. 이는 `bytea` 데이터를 텍스트 형식으로 가져올 때는 필요하지만 바이너리 형식으로 가져올 때는 필요하지 않습니다.

    ```text
    unsigned char *PQunescapeBytea(const unsigned char *from, size_t *to_length);
    ```

    `from` 매개변수는 [`PQgetvalue`](#LIBPQ-PQGETVALUE)를 `bytea` 열에 적용했을 때 반환될 수 있는 것과 같은 문자열을 가리킵니다. [`PQunescapeBytea`](#LIBPQ-PQUNESCAPEBYTEA)는 이 문자열 표현을 바이너리 표현으로 변환합니다. `malloc()`으로 할당한 버퍼에 대한 포인터를 반환하거나 오류 시 `NULL`을 반환하며, 버퍼의 크기를 `to_length`에 넣습니다. 결과가 더 이상 필요하지 않으면 [`PQfreemem`](libpq-misc.md#LIBPQ-PQFREEMEM)을 사용하여 해제해야 합니다.

    [`PQgetvalue`](#LIBPQ-PQGETVALUE)에서 받은 문자열은 "이스케이프된" 것으로 기대되지 않으므로, 이 변환은 [`PQescapeBytea`](#LIBPQ-PQESCAPEBYTEA)의 정확한 역이 아닙니다. 특히 이는 문자열 따옴표 처리를 고려할 필요가 없고, 따라서 `PGconn` 매개변수도 필요하지 않다는 뜻입니다.
