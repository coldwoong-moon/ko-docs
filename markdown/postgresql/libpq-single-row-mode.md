<!-- 원문: https://www.postgresql.org/docs/19/libpq-single-row-mode.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.6. 쿼리 결과를 청크로 가져오기 {#LIBPQ-SINGLE-ROW-MODE}

보통 libpq는 SQL 명령의 전체 결과를 수집하여 하나의 `PGresult`로 애플리케이션에 반환합니다. 이는 많은 수의 행을 반환하는 명령에는 현실적이지 않을 수 있습니다. 그런 경우 애플리케이션은 *단일 행 모드*나 *청크 모드*에서 [`PQsendQuery`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDQUERY)와 [`PQgetResult`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQGETRESULT)를 사용할 수 있습니다. 이 모드에서는 결과 행이 서버에서 수신되는 대로 애플리케이션에 반환됩니다. 단일 행 모드에서는 한 번에 하나씩, 청크 모드에서는 그룹 단위로 반환됩니다.

이 모드 중 하나로 들어가려면 [`PQsendQuery`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDQUERY)(또는 형제 함수)를 성공적으로 호출한 직후에 [`PQsetSingleRowMode`](#LIBPQ-PQSETSINGLEROWMODE)나 [`PQsetChunkedRowsMode`](#LIBPQ-PQSETCHUNKEDROWSMODE)를 호출하세요. 이 모드 선택은 현재 실행 중인 쿼리에만 효과가 있습니다. 그런 다음 [32.4절](https://www.postgresql.org/docs/19/libpq-async.html)에 문서화된 것처럼 널을 반환할 때까지 [`PQgetResult`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQGETRESULT)를 반복해서 호출합니다. 쿼리가 행을 반환하면 하나 이상의 `PGresult` 객체로 반환됩니다. 이 객체는 상태 코드가 `PGRES_TUPLES_OK`가 아니라 단일 행 모드에서는 `PGRES_SINGLE_TUPLE`, 청크 모드에서는 `PGRES_TUPLES_CHUNK`라는 점을 제외하면 일반적인 쿼리 결과처럼 보입니다. 각 `PGRES_SINGLE_TUPLE` 객체에는 결과 행이 정확히 하나 있고, `PGRES_TUPLES_CHUNK` 객체에는 적어도 하나의 행이 있지만 청크당 지정된 행 수를 넘지 않습니다. 마지막 행 뒤에, 또는 쿼리가 행을 하나도 반환하지 않으면 즉시, 상태가 `PGRES_TUPLES_OK`인 행이 없는 객체가 반환됩니다. 이는 더 이상 행이 도착하지 않는다는 신호입니다. (하지만 널을 반환할 때까지 [`PQgetResult`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQGETRESULT)를 계속 호출해야 한다는 점에 유의하세요.) 이 모든 `PGresult` 객체에는 그 쿼리에 대한 일반 `PGresult` 객체에 있을 것과 같은 행 설명 데이터(열 이름, 타입 등)가 들어 있습니다. 각 객체는 평소처럼 [`PQclear`](https://www.postgresql.org/docs/19/libpq-exec.html#LIBPQ-PQCLEAR)로 해제해야 합니다.

파이프라인 모드를 사용할 때는 파이프라인의 각 쿼리에 대해 `PQgetResult`로 그 쿼리의 결과를 가져오기 전에 단일 행 모드나 청크 모드를 활성화해야 합니다. 자세한 정보는 [32.5절](libpq-pipeline-mode.md)을 참고하세요.

<a id="LIBPQ-PQSETSINGLEROWMODE"></a>`PQsetSingleRowMode`
:   현재 실행 중인 쿼리에 대해 단일 행 모드를 선택합니다.

    ```text
    int PQsetSingleRowMode(PGconn *conn);
    ```

    이 함수는 [`PQsendQuery`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDQUERY)나 그 형제 함수 중 하나를 호출한 직후에, [`PQconsumeInput`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQCONSUMEINPUT)이나 [`PQgetResult`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQGETRESULT)와 같은 연결에 대한 다른 작업을 하기 전에만 호출할 수 있습니다. 올바른 시점에 호출하면 이 함수는 현재 쿼리에 대해 단일 행 모드를 활성화하고 1을 반환합니다. 그렇지 않으면 모드는 바뀌지 않고 함수는 0을 반환합니다. 어느 경우든 현재 쿼리가 완료되면 모드는 일반 모드로 돌아갑니다.

<a id="LIBPQ-PQSETCHUNKEDROWSMODE"></a>`PQsetChunkedRowsMode`
:   현재 실행 중인 쿼리에 대해 청크 모드를 선택합니다.

    ```text
    int PQsetChunkedRowsMode(PGconn *conn, int chunkSize);
    ```

    이 함수는 [`PQsetSingleRowMode`](#LIBPQ-PQSETSINGLEROWMODE)와 비슷하지만, 반드시 한 행이 아니라 `PGresult`당 최대 `chunkSize`개의 행을 가져오도록 지정한다는 점이 다릅니다. 이 함수는 [`PQsendQuery`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDQUERY)나 그 형제 함수 중 하나를 호출한 직후에, [`PQconsumeInput`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQCONSUMEINPUT)이나 [`PQgetResult`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQGETRESULT)와 같은 연결에 대한 다른 작업을 하기 전에만 호출할 수 있습니다. 올바른 시점에 호출하면 이 함수는 현재 쿼리에 대해 청크 모드를 활성화하고 1을 반환합니다. 그렇지 않으면 모드는 바뀌지 않고 함수는 0을 반환합니다. 어느 경우든 현재 쿼리가 완료되면 모드는 일반 모드로 돌아갑니다.

!!! caution "Caution"

    쿼리를 처리하는 동안 서버가 일부 행을 반환한 다음 오류를 만나 쿼리가 중단될 수 있습니다. 보통 libpq는 그런 행을 모두 버리고 오류만 보고합니다. 하지만 단일 행 모드나 청크 모드에서는 일부 행이 이미 애플리케이션에 반환되었을 수 있습니다. 따라서 애플리케이션은 `PGRES_SINGLE_TUPLE`이나 `PGRES_TUPLES_CHUNK PGresult` 객체를 몇 개 받은 다음 `PGRES_FATAL_ERROR` 객체를 받게 됩니다. 올바른 트랜잭션 동작을 위해, 애플리케이션은 쿼리가 최종적으로 실패하면 이전에 처리한 행으로 수행한 모든 작업을 버리거나 되돌리도록 설계되어야 합니다.
