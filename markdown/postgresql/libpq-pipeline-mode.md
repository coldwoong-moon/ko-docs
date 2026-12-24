<!-- 원문: https://www.postgresql.org/docs/19/libpq-pipeline-mode.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.5. 파이프라인 모드 {#LIBPQ-PIPELINE-MODE}

libpq 파이프라인 모드를 사용하면 애플리케이션이 이전에 보낸 쿼리의 결과를 읽지 않고도 쿼리를 보낼 수 있습니다. 파이프라인 모드를 활용하면 여러 쿼리/결과를 단일 네트워크 트랜잭션으로 보내고 받을 수 있으므로 클라이언트가 서버를 기다리는 시간이 줄어듭니다.

파이프라인 모드는 성능을 크게 높여 주지만, 대기 중인 쿼리의 큐를 관리하고 어떤 결과가 큐의 어떤 쿼리에 해당하는지 찾아야 하므로 파이프라인 모드를 사용하는 클라이언트를 작성하는 것은 더 복잡합니다.

파이프라인 모드는 또한 일반적으로 클라이언트와 서버 모두에서 더 많은 메모리를 소비합니다. 다만 전송/수신 큐를 신중하고 적극적으로 관리하면 이를 완화할 수 있습니다. 이는 연결이 차단 모드인지 비차단 모드인지와 관계없이 적용됩니다.

libpq의 파이프라인 API는 PostgreSQL 14에서 도입되었지만, 이는 특별한 서버 지원이 필요하지 않은 클라이언트 쪽 기능이며 v3 확장 쿼리 프로토콜을 지원하는 모든 서버에서 동작합니다. 자세한 정보는 [54.2.4절](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-PIPELINING)을 참고하세요.

## 32.5.1. 파이프라인 모드 사용하기 {#LIBPQ-PIPELINE-USING}

파이프라인을 실행하려면 애플리케이션이 연결을 파이프라인 모드로 전환해야 하며, 이는 [`PQenterPipelineMode`](#LIBPQ-PQENTERPIPELINEMODE)로 수행합니다. [`PQpipelineStatus`](#LIBPQ-PQPIPELINESTATUS)를 사용하여 파이프라인 모드가 활성 상태인지 검사할 수 있습니다. 파이프라인 모드에서는 확장 쿼리 프로토콜을 사용하는 [비동기 작업](https://www.postgresql.org/docs/19/libpq-async.html)만 허용되고, 여러 SQL 명령이 들어 있는 명령 문자열은 허용되지 않으며, `COPY`도 허용되지 않습니다. `PQfn`, `PQexec`, `PQexecParams`, `PQprepare`, `PQexecPrepared`, `PQdescribePrepared`, `PQdescribePortal`, `PQclosePrepared`, `PQclosePortal`과 같은 동기 명령 실행 함수를 사용하는 것은 오류 상태입니다. `PQsendQuery`도 단순 쿼리 프로토콜을 사용하므로 허용되지 않습니다. 보낸 모든 명령의 결과가 처리되고 파이프라인 종료 결과를 소비하고 나면, 애플리케이션은 [`PQexitPipelineMode`](#LIBPQ-PQEXITPIPELINEMODE)로 비파이프라인 모드로 돌아갈 수 있습니다.

!!! note "Note"

    libpq에서 파이프라인 모드는 [비차단 모드](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSETNONBLOCKING)로 사용하는 것이 가장 좋습니다. 차단 모드로 사용하면 클라이언트/서버 교착 상태가 발생할 수 있습니다. [^1]

### 32.5.1.1. 쿼리 실행하기 {#LIBPQ-PIPELINE-SENDING}

파이프라인 모드로 들어간 뒤, 애플리케이션은 [`PQsendQueryParams`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDQUERYPARAMS)나 이에 대응하는 준비된 쿼리용 함수인 [`PQsendQueryPrepared`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDQUERYPREPARED)를 사용하여 요청을 보냅니다. 이 요청은 서버로 플러시될 때까지 클라이언트 쪽 큐에 쌓입니다. 플러시는 [`PQpipelineSync`](#LIBPQ-PQPIPELINESYNC)를 사용하여 파이프라인에 동기화 지점을 설정하거나 [`PQflush`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQFLUSH)를 호출할 때 일어납니다. [`PQsendPrepare`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDPREPARE), [`PQsendDescribePrepared`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDDESCRIBEPREPARED), [`PQsendDescribePortal`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDDESCRIBEPORTAL), [`PQsendClosePrepared`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDCLOSEPREPARED), [`PQsendClosePortal`](https://www.postgresql.org/docs/19/libpq-async.html#LIBPQ-PQSENDCLOSEPORTAL) 함수도 파이프라인 모드에서 동작합니다. 결과 처리는 아래에서 설명합니다.

서버는 클라이언트가 보낸 순서대로 문을 실행하고 결과를 반환합니다. 서버는 파이프라인의 끝을 기다리지 않고 파이프라인의 명령을 즉시 실행하기 시작합니다. 결과는 서버 쪽에서 버퍼링된다는 점에 유의하세요. 서버는 `PQpipelineSync`나 `PQsendPipelineSync`로 동기화 지점이 설정되거나 `PQsendFlushRequest`가 호출될 때 그 버퍼를 플러시합니다. 어떤 문에서든 오류가 발생하면 서버는 현재 트랜잭션을 중단하고, 다음 동기화 지점까지 큐에 있는 이후의 명령을 실행하지 않습니다. 그런 명령마다 `PGRES_PIPELINE_ABORTED` 결과가 생성됩니다. (파이프라인의 명령이 트랜잭션을 롤백하는 경우에도 마찬가지입니다.) 쿼리 처리는 동기화 지점 뒤에 재개됩니다.

한 작업이 이전 작업의 결과에 의존해도 괜찮습니다. 예를 들어 한 쿼리에서 정의한 테이블을 같은 파이프라인의 다음 쿼리에서 사용할 수 있습니다. 마찬가지로 애플리케이션은 이름 있는 준비된 문을 생성하고 같은 파이프라인의 이후 문에서 실행할 수 있습니다.

### 32.5.1.2. 결과 처리하기 {#LIBPQ-PIPELINE-RESULTS}

파이프라인에서 한 쿼리의 결과를 처리하려면, 애플리케이션은 `PQgetResult`를 반복해서 호출하고 `PQgetResult`가 널을 반환할 때까지 각 결과를 처리합니다. 그런 다음 `PQgetResult`를 다시 사용하여 파이프라인의 다음 쿼리 결과를 가져올 수 있으며, 이 주기를 반복합니다. 애플리케이션은 개별 문의 결과를 평소처럼 처리합니다. 파이프라인의 모든 쿼리 결과가 반환되면, `PQgetResult`는 상태 값 `PGRES_PIPELINE_SYNC`가 들어 있는 결과를 반환합니다

클라이언트는 전체 파이프라인을 보낼 때까지 결과 처리를 미루거나, 파이프라인에서 추가 쿼리를 보내는 일과 결과 처리를 번갈아 할 수 있습니다. [32.5.1.4절](#LIBPQ-PIPELINE-INTERLEAVE)을 참고하세요.

`PQgetResult`는 새로운 `PGresult` 유형인 `PGRES_PIPELINE_SYNC`와 `PGRES_PIPELINE_ABORTED`가 들어 있을 수 있다는 점을 제외하면 일반적인 비동기 처리와 똑같이 동작합니다. `PGRES_PIPELINE_SYNC`는 파이프라인의 해당 지점에서 `PQpipelineSync`나 `PQsendPipelineSync`마다 정확히 한 번씩 보고됩니다. `PGRES_PIPELINE_ABORTED`는 첫 번째 오류와 다음 `PGRES_PIPELINE_SYNC`까지의 모든 이후 결과에 대해 일반 쿼리 결과 대신 내보내집니다. [32.5.1.3절](#LIBPQ-PIPELINE-ERRORS)을 참고하세요.

`PQisBusy`, `PQconsumeInput` 등은 파이프라인 결과를 처리할 때 평소처럼 동작합니다. 특히 파이프라인 중간에 `PQisBusy`를 호출하면, 지금까지 실행한 모든 쿼리의 결과를 소비했을 때 0을 반환합니다.

libpq는 현재 처리 중인 쿼리에 관한 정보를 애플리케이션에 제공하지 않습니다(다만 `PQgetResult`는 다음 쿼리의 결과를 반환하기 시작한다는 것을 나타내기 위해 널을 반환합니다). 애플리케이션은 쿼리를 해당하는 결과와 연관시키기 위해 쿼리를 보낸 순서를 추적해야 합니다. 애플리케이션은 일반적으로 이를 위해 상태 머신이나 FIFO 큐를 사용합니다.

### 32.5.1.3. 오류 처리 {#LIBPQ-PIPELINE-ERRORS}

클라이언트의 관점에서 보면, `PQresultStatus`가 `PGRES_FATAL_ERROR`를 반환한 뒤에는 파이프라인이 중단된 것으로 표시됩니다. `PQresultStatus`는 중단된 파이프라인에서 큐에 남아 있는 각 작업에 대해 `PGRES_PIPELINE_ABORTED` 결과를 보고합니다. `PQpipelineSync`나 `PQsendPipelineSync`의 결과는 중단된 파이프라인의 끝과 정상적인 결과 처리의 재개를 알리기 위해 `PGRES_PIPELINE_SYNC`로 보고됩니다.

클라이언트는 오류를 복구하는 동안 *반드시* `PQgetResult`로 결과를 처리해야 합니다.

파이프라인이 암시적 트랜잭션을 사용했다면, 이미 실행된 작업은 롤백되고 실패한 작업 뒤에 이어지도록 큐에 넣은 작업은 완전히 건너뜁니다. 파이프라인이 단일 명시적 트랜잭션을 시작하고 커밋하는 경우(즉, 첫 번째 문이 `BEGIN`이고 마지막 문이 `COMMIT`인 경우)에도 같은 동작이 적용되지만, 파이프라인이 끝날 때 세션이 중단된 트랜잭션 상태로 남아 있다는 점이 다릅니다. 파이프라인에 *여러 명시적 트랜잭션*이 들어 있으면, 오류 전에 커밋된 모든 트랜잭션은 커밋된 상태로 남고, 현재 진행 중인 트랜잭션은 중단되며, 이후의 트랜잭션을 포함한 모든 이후 작업은 완전히 건너뜁니다. 명시적 트랜잭션 블록이 중단된 상태에서 파이프라인 동기화 지점이 나타나면, 다음 명령이 `ROLLBACK`으로 트랜잭션을 정상 모드로 되돌리지 않는 한 다음 파이프라인은 즉시 중단됩니다.

!!! note "Note"

    클라이언트는 `COMMIT`을 *보낼* 때 작업이 커밋되었다고 가정하면 안 됩니다. 커밋이 완료되었음을 확인하는 해당 결과를 받았을 때만 커밋된 것입니다. 오류는 비동기적으로 도착하므로, 문제가 발생하면 애플리케이션은 마지막으로 *받은* 커밋된 변경 사항부터 다시 시작하여 그 지점 이후에 수행한 작업을 다시 보낼 수 있어야 합니다.

### 32.5.1.4. 결과 처리와 쿼리 전송 번갈아 하기 {#LIBPQ-PIPELINE-INTERLEAVE}

큰 파이프라인에서 교착 상태를 피하려면, 클라이언트는 `select`, `poll`, `WaitForMultipleObjectEx` 등과 같은 운영 체제 기능을 사용하는 비차단 이벤트 루프를 중심으로 구성되어야 합니다.

클라이언트 애플리케이션은 일반적으로 아직 보내지 않은 작업의 큐와, 보냈지만 결과가 아직 처리되지 않은 작업의 큐를 유지해야 합니다. 소켓에 쓸 수 있으면 작업을 더 보내야 합니다. 소켓을 읽을 수 있으면 결과를 읽고 처리하면서, 해당하는 결과 큐의 다음 항목과 대응시켜야 합니다. 사용 가능한 메모리에 따라 소켓의 결과를 자주 읽어야 합니다. 결과를 읽기 위해 파이프라인이 끝날 때까지 기다릴 필요는 없습니다. 파이프라인의 범위는 논리적 작업 단위로 정해야 하며, 보통(하지만 반드시 그럴 필요는 없습니다) 파이프라인당 트랜잭션 하나입니다. 파이프라인 사이에 파이프라인 모드를 종료했다가 다시 들어가거나, 한 파이프라인이 끝나기를 기다린 다음에 다음 파이프라인을 보낼 필요는 없습니다.

`select()`와 간단한 상태 머신을 사용하여 보낸 작업과 받은 작업을 추적하는 예제는 PostgreSQL 소스 배포판의 `src/test/modules/libpq_pipeline/libpq_pipeline.c`에 있습니다.

## 32.5.2. 파이프라인 모드와 관련된 함수 {#LIBPQ-PIPELINE-FUNCTIONS}

<a id="LIBPQ-PQPIPELINESTATUS"></a>`PQpipelineStatus`
:   libpq 연결의 현재 파이프라인 모드 상태를 반환합니다.

    ```text
    PGpipelineStatus PQpipelineStatus(const PGconn *conn);
    ```

    `PQpipelineStatus`는 다음 값 중 하나를 반환할 수 있습니다.

    `PQ_PIPELINE_ON`
    :   libpq 연결이 파이프라인 모드입니다.

    `PQ_PIPELINE_OFF`
    :   libpq 연결이 파이프라인 모드가 *아닙니다*.

    `PQ_PIPELINE_ABORTED`
    :   libpq 연결이 파이프라인 모드이며, 현재 파이프라인을 처리하는 동안 오류가 발생했습니다. 중단 플래그는 `PQgetResult`가 `PGRES_PIPELINE_SYNC` 유형의 결과를 반환할 때 지워집니다.

<a id="LIBPQ-PQENTERPIPELINEMODE"></a>`PQenterPipelineMode`
:   연결이 현재 유휴 상태이거나 이미 파이프라인 모드이면, 연결을 파이프라인 모드로 들어가게 합니다.

    ```text
    int PQenterPipelineMode(PGconn *conn);
    ```

    성공하면 1을 반환합니다. 연결이 현재 유휴 상태가 아니면, 즉 준비된 결과가 있거나 서버에서 더 많은 입력을 기다리는 중 등이면 0을 반환하고 아무런 효과가 없습니다. 이 함수는 실제로 서버에 아무것도 보내지 않으며, libpq 연결 상태만 변경합니다.

<a id="LIBPQ-PQEXITPIPELINEMODE"></a>`PQexitPipelineMode`
:   연결이 현재 파이프라인 모드이고 큐가 비어 있으며 대기 중인 결과가 없으면, 연결을 파이프라인 모드에서 나오게 합니다.

    ```text
    int PQexitPipelineMode(PGconn *conn);
    ```

    성공하면 1을 반환합니다. 파이프라인 모드가 아니면 1을 반환하고 아무 동작도 하지 않습니다. 현재 문의 처리가 끝나지 않았거나, 이전에 보낸 모든 쿼리의 결과를 수집하기 위해 `PQgetResult`를 호출하지 않았으면 0을 반환합니다(이 경우 [`PQerrorMessage`](libpq-status.md#LIBPQ-PQERRORMESSAGE)를 사용하여 실패에 관한 자세한 정보를 얻으세요).

<a id="LIBPQ-PQPIPELINESYNC"></a>`PQpipelineSync`
:   [동기화 메시지](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-EXT-QUERY)를 보내고 전송 버퍼를 플러시하여 파이프라인에 동기화 지점을 표시합니다. 이는 암시적 트랜잭션의 구분자이자 오류 복구 지점 역할을 합니다. [32.5.1.3절](#LIBPQ-PIPELINE-ERRORS)을 참고하세요.

    ```text
    int PQpipelineSync(PGconn *conn);
    ```

    성공하면 1을 반환합니다. 연결이 파이프라인 모드가 아니거나 [동기화 메시지](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-EXT-QUERY)를 보내지 못하면 0을 반환합니다.

<a id="LIBPQ-PQSENDPIPELINESYNC"></a>`PQsendPipelineSync`
:   전송 버퍼를 플러시하지 않고 [동기화 메시지](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-EXT-QUERY)를 보내 파이프라인에 동기화 지점을 표시합니다. 이는 암시적 트랜잭션의 구분자이자 오류 복구 지점 역할을 합니다. [32.5.1.3절](#LIBPQ-PIPELINE-ERRORS)을 참고하세요.

    ```text
    int PQsendPipelineSync(PGconn *conn);
    ```

    성공하면 1을 반환합니다. 연결이 파이프라인 모드가 아니거나 [동기화 메시지](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-EXT-QUERY)를 보내지 못하면 0을 반환합니다. 메시지 자체는 서버로 자동으로 플러시되지 않는다는 점에 유의하세요. 필요하면 `PQflush`를 사용하세요.

<a id="LIBPQ-PQSENDFLUSHREQUEST"></a>`PQsendFlushRequest`
:   서버에 출력 버퍼를 플러시하라는 요청을 보냅니다.

    ```text
    int PQsendFlushRequest(PGconn *conn);
    ```

    성공하면 1을 반환합니다. 실패하면 0을 반환합니다.

    서버는 `PQpipelineSync`가 호출된 결과로, 또는 파이프라인 모드가 아닐 때는 모든 요청에서 출력 버퍼를 자동으로 플러시합니다. 이 함수는 파이프라인 모드에서 동기화 지점을 설정하지 않고 서버가 출력 버퍼를 플러시하게 하는 데 유용합니다. 요청 자체는 서버로 자동으로 플러시되지 않는다는 점에 유의하세요. 필요하면 `PQflush`를 사용하세요.

## 32.5.3. 파이프라인 모드를 사용해야 하는 경우 {#LIBPQ-PIPELINE-TIPS}

비동기 쿼리 모드와 마찬가지로 파이프라인 모드를 사용할 때 의미 있는 성능 오버헤드는 없습니다. 클라이언트 애플리케이션의 복잡성이 늘어나고 클라이언트/서버 교착 상태를 막기 위해 특별히 주의해야 하지만, 상태를 더 오래 유지하는 데 따른 메모리 사용량 증가의 대가로 파이프라인 모드는 상당한 성능 향상을 제공할 수 있습니다.

파이프라인 모드는 서버가 멀리 있을 때, 즉 네트워크 지연 시간("핑 시간")이 길 때와, 작은 작업을 많이 빠르게 연속해서 수행할 때 가장 유용합니다. 각 쿼리를 실행하는 데 클라이언트/서버 왕복 시간의 몇 배가 걸리면 파이프라인 명령을 사용하는 이점이 보통 더 적습니다. 왕복 시간이 300ms인 서버에서 문 100개로 된 작업을 실행하면, 파이프라인을 사용하지 않을 때는 네트워크 지연 시간만으로 30초가 걸립니다. 파이프라인을 사용하면 서버의 결과를 기다리는 데 0.3초만 걸릴 수도 있습니다.

애플리케이션이 집합에 대한 작업이나 `COPY` 작업으로 쉽게 바꿀 수 없는 작은 `INSERT`, `UPDATE`, `DELETE` 작업을 많이 수행할 때 파이프라인 명령을 사용하세요.

클라이언트가 다음 작업을 만들기 위해 한 작업의 정보가 필요할 때는 파이프라인 모드가 유용하지 않습니다. 그런 경우 클라이언트는 필요한 결과를 얻기 위해 동기화 지점을 넣고 클라이언트/서버 왕복이 완전히 끝나기를 기다려야 합니다. 하지만 필요한 정보를 서버 쪽에서 교환하도록 클라이언트 설계를 조정할 수 있는 경우가 많습니다. 읽기-수정-쓰기 주기가 특히 좋은 후보입니다. 예를 들어 다음은

```sql
BEGIN;
SELECT x FROM mytable WHERE id = 42 FOR UPDATE;
-- result: x=2
-- client adds 1 to x:
UPDATE mytable SET x = 3 WHERE id = 42;
COMMIT;
```

다음과 같이 훨씬 더 효율적으로 할 수 있습니다.

```sql
UPDATE mytable SET x = x + 1 WHERE id = 42;
```

단일 파이프라인에 여러 트랜잭션이 들어 있으면 파이프라인은 덜 유용하고 더 복잡합니다([32.5.1.3절](#LIBPQ-PIPELINE-ERRORS) 참고).

[^1]: 클라이언트는 서버에 쿼리를 보내려고 하면서 차단되지만, 서버는 이미 처리한 쿼리의 결과를 클라이언트에 보내려고 하면서 차단됩니다. 이는 클라이언트가 서버의 입력을 처리하는 것으로 전환하기 전에 자신의 출력 버퍼와 서버의 수신 버퍼를 모두 채울 만큼 충분한 쿼리를 보낼 때만 발생하지만, 정확히 언제 그런 일이 일어날지 예측하기는 어렵습니다.
