<!-- 원문: https://www.postgresql.org/docs/19/libpq-events.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.14. 이벤트 시스템 {#LIBPQ-EVENTS}

libpq의 이벤트 시스템은 `PGconn`과 `PGresult` 객체의 생성이나 파괴와 같은 관심 있는 libpq 이벤트를 등록된 이벤트 핸들러에 알리도록 설계되었습니다. 주요 사용 사례는 애플리케이션이 자신의 데이터를 `PGconn`이나 `PGresult`와 연관시키고 그 데이터가 적절한 시점에 해제되도록 보장하는 것입니다.

등록된 각 이벤트 핸들러는 두 가지 데이터와 연관되며, libpq는 이를 불투명한 `void *` 포인터로만 알고 있습니다. 이벤트 핸들러를 `PGconn`에 등록할 때 애플리케이션이 제공하는 *패스스루(pass-through)* 포인터가 있습니다. 패스스루 포인터는 `PGconn`과 그것에서 생성된 모든 `PGresult`의 수명 동안 결코 바뀌지 않습니다. 따라서 사용하는 경우 수명이 긴 데이터를 가리켜야 합니다. 또한 *인스턴스 데이터(instance data)* 포인터가 있으며, 이는 모든 `PGconn`과 `PGresult`에서 `NULL`로 시작합니다. 이 포인터는 [`PQinstanceData`](#LIBPQ-PQINSTANCEDATA), [`PQsetInstanceData`](#LIBPQ-PQSETINSTANCEDATA), [`PQresultInstanceData`](#LIBPQ-PQRESULTINSTANCEDATA), [`PQresultSetInstanceData`](#LIBPQ-PQRESULTSETINSTANCEDATA) 함수를 사용하여 조작할 수 있습니다. 패스스루 포인터와 달리 `PGconn`의 인스턴스 데이터는 그것에서 생성된 `PGresult`에 자동으로 상속되지 않는다는 점에 유의하세요. libpq는 패스스루 포인터와 인스턴스 데이터 포인터가 무엇을 가리키는지(가리키는 것이 있다면) 알지 못하며 결코 해제하려고 하지 않습니다. 이는 이벤트 핸들러의 책임입니다.

## 32.14.1. 이벤트 유형 {#LIBPQ-EVENTS-TYPES}

열거형 `PGEventId`는 이벤트 시스템이 처리하는 이벤트 유형의 이름을 지정합니다. 모든 값의 이름은 `PGEVT`로 시작합니다. 각 이벤트 유형에는 이벤트 핸들러에 전달되는 매개변수를 담는 해당 이벤트 정보 구조체가 있습니다. 이벤트 유형은 다음과 같습니다.

<a id="LIBPQ-PGEVT-REGISTER"></a>`PGEVT_REGISTER`
:   등록 이벤트는 [`PQregisterEventProc`](#LIBPQ-PQREGISTEREVENTPROC)를 호출할 때 발생합니다. 이벤트 프로시저에 필요할 수 있는 `instanceData`를 초기화하기에 이상적인 시점입니다. 등록 이벤트는 연결마다 이벤트 핸들러당 한 번만 발생합니다. 이벤트 프로시저가 실패하면(0을 반환하면) 등록이 취소됩니다.

    ```text
    typedef struct
    {
        PGconn *conn;
    } PGEventRegister;
    ```

    `PGEVT_REGISTER` 이벤트를 받으면 `evtInfo` 포인터를 `PGEventRegister *`로 캐스트해야 합니다. 이 구조체에는 `CONNECTION_OK` 상태여야 하는 `PGconn`이 들어 있습니다. 정상적인 `PGconn`을 얻은 직후에 [`PQregisterEventProc`](#LIBPQ-PQREGISTEREVENTPROC)를 호출하면 이 상태가 보장됩니다. 실패 코드를 반환할 때는 `PGEVT_CONNDESTROY` 이벤트가 전송되지 않으므로 모든 정리를 수행해야 합니다.

<a id="LIBPQ-PGEVT-CONNRESET"></a>`PGEVT_CONNRESET`
:   연결 재설정 이벤트는 [`PQreset`](libpq-connect.md#LIBPQ-PQRESET)이나 `PQresetPoll`이 완료될 때 발생합니다. 두 경우 모두 재설정이 성공한 경우에만 이벤트가 발생합니다. PostgreSQL v15 이상에서는 이벤트 프로시저의 반환 값이 무시됩니다. 하지만 이전 버전에서는 성공(0이 아닌 값)을 반환하는 것이 중요하며, 그렇지 않으면 연결이 중단됩니다.

    ```text
    typedef struct
    {
        PGconn *conn;
    } PGEventConnReset;
    ```

    `PGEVT_CONNRESET` 이벤트를 받으면 `evtInfo` 포인터를 `PGEventConnReset *`로 캐스트해야 합니다. 들어 있는 `PGconn`은 방금 재설정되었지만 모든 이벤트 데이터는 바뀌지 않은 채로 남아 있습니다. 이 이벤트는 연관된 `instanceData`를 재설정하거나 다시 로드하거나 다시 쿼리하는 데 사용해야 합니다. 이벤트 프로시저가 `PGEVT_CONNRESET`을 처리하는 데 실패하더라도 연결이 닫힐 때 여전히 `PGEVT_CONNDESTROY` 이벤트를 받는다는 점에 유의하세요.

<a id="LIBPQ-PGEVT-CONNDESTROY"></a>`PGEVT_CONNDESTROY`
:   연결 파괴 이벤트는 [`PQfinish`](libpq-connect.md#LIBPQ-PQFINISH)에 대한 응답으로 발생합니다. libpq는 이 메모리를 관리할 수 없으므로 이벤트 데이터를 제대로 정리하는 것은 이벤트 프로시저의 책임입니다. 정리하지 않으면 메모리 누수가 발생합니다.

    ```text
    typedef struct
    {
        PGconn *conn;
    } PGEventConnDestroy;
    ```

    `PGEVT_CONNDESTROY` 이벤트를 받으면 `evtInfo` 포인터를 `PGEventConnDestroy *`로 캐스트해야 합니다. 이 이벤트는 [`PQfinish`](libpq-connect.md#LIBPQ-PQFINISH)가 다른 정리를 수행하기 전에 발생합니다. [`PQfinish`](libpq-connect.md#LIBPQ-PQFINISH)에서 실패를 나타낼 방법이 없으므로 이벤트 프로시저의 반환 값은 무시됩니다. 또한 이벤트 프로시저의 실패가 불필요한 메모리를 정리하는 과정을 중단해서는 안 됩니다.

<a id="LIBPQ-PGEVT-RESULTCREATE"></a>`PGEVT_RESULTCREATE`
:   결과 생성 이벤트는 [`PQgetResult`](libpq-async.md#LIBPQ-PQGETRESULT)를 포함하여 결과를 생성하는 모든 쿼리 실행 함수에 대한 응답으로 발생합니다. 이 이벤트는 결과가 성공적으로 생성된 뒤에만 발생합니다.

    ```text
    typedef struct
    {
        PGconn *conn;
        PGresult *result;
    } PGEventResultCreate;
    ```

    `PGEVT_RESULTCREATE` 이벤트를 받으면 `evtInfo` 포인터를 `PGEventResultCreate *`로 캐스트해야 합니다. `conn`은 결과를 생성하는 데 사용된 연결입니다. 결과와 연관시켜야 하는 `instanceData`를 초기화하기에 이상적인 곳입니다. 이벤트 프로시저가 실패하면(0을 반환하면) 그 이벤트 프로시저는 결과의 남은 수명 동안 무시됩니다. 즉 이 결과나 이 결과에서 복사된 결과에 대해 `PGEVT_RESULTCOPY`나 `PGEVT_RESULTDESTROY` 이벤트를 받지 않습니다.

<a id="LIBPQ-PGEVT-RESULTCOPY"></a>`PGEVT_RESULTCOPY`
:   결과 복사 이벤트는 [`PQcopyResult`](libpq-misc.md#LIBPQ-PQCOPYRESULT)에 대한 응답으로 발생합니다. 이 이벤트는 복사가 완료된 뒤에만 발생합니다. 원본 결과에 대한 `PGEVT_RESULTCREATE`나 `PGEVT_RESULTCOPY` 이벤트를 성공적으로 처리한 이벤트 프로시저만 `PGEVT_RESULTCOPY` 이벤트를 받습니다.

    ```text
    typedef struct
    {
        const PGresult *src;
        PGresult *dest;
    } PGEventResultCopy;
    ```

    `PGEVT_RESULTCOPY` 이벤트를 받으면 `evtInfo` 포인터를 `PGEventResultCopy *`로 캐스트해야 합니다. `src` 결과는 복사된 원본이고 `dest` 결과는 복사 대상입니다. `PQcopyResult`는 `instanceData`의 깊은 복사를 할 수 없으므로, 이 이벤트를 사용하여 깊은 복사를 제공할 수 있습니다. 이벤트 프로시저가 실패하면(0을 반환하면) 그 이벤트 프로시저는 새 결과의 남은 수명 동안 무시됩니다. 즉 그 결과나 그 결과에서 복사된 결과에 대해 `PGEVT_RESULTCOPY`나 `PGEVT_RESULTDESTROY` 이벤트를 받지 않습니다.

<a id="LIBPQ-PGEVT-RESULTDESTROY"></a>`PGEVT_RESULTDESTROY`
:   결과 파괴 이벤트는 [`PQclear`](libpq-exec.md#LIBPQ-PQCLEAR)에 대한 응답으로 발생합니다. libpq는 이 메모리를 관리할 수 없으므로 이벤트 데이터를 제대로 정리하는 것은 이벤트 프로시저의 책임입니다. 정리하지 않으면 메모리 누수가 발생합니다.

    ```text
    typedef struct
    {
        PGresult *result;
    } PGEventResultDestroy;
    ```

    `PGEVT_RESULTDESTROY` 이벤트를 받으면 `evtInfo` 포인터를 `PGEventResultDestroy *`로 캐스트해야 합니다. 이 이벤트는 [`PQclear`](libpq-exec.md#LIBPQ-PQCLEAR)가 다른 정리를 수행하기 전에 발생합니다. [`PQclear`](libpq-exec.md#LIBPQ-PQCLEAR)에서 실패를 나타낼 방법이 없으므로 이벤트 프로시저의 반환 값은 무시됩니다. 또한 이벤트 프로시저의 실패가 불필요한 메모리를 정리하는 과정을 중단해서는 안 됩니다.

## 32.14.2. 이벤트 콜백 프로시저 {#LIBPQ-EVENTS-PROC}

<a id="LIBPQ-PGEVENTPROC"></a>`PGEventProc`
:   `PGEventProc`은 이벤트 프로시저, 즉 libpq에서 이벤트를 받는 사용자 콜백 함수에 대한 포인터의 typedef입니다. 이벤트 프로시저의 시그니처는 다음과 같아야 합니다.

    ```text
    int eventproc(PGEventId evtId, void *evtInfo, void *passThrough)
    ```

    `evtId` 매개변수는 어떤 `PGEVT` 이벤트가 발생했는지 나타냅니다. 이벤트에 관한 추가 정보를 얻으려면 `evtInfo` 포인터를 적절한 구조체 타입으로 캐스트해야 합니다. `passThrough` 매개변수는 이벤트 프로시저를 등록할 때 [`PQregisterEventProc`](#LIBPQ-PQREGISTEREVENTPROC)에 제공한 포인터입니다. 함수는 성공하면 0이 아닌 값을, 실패하면 0을 반환해야 합니다.

    특정 이벤트 프로시저는 하나의 `PGconn`에 한 번만 등록할 수 있습니다. 프로시저의 주소가 연관된 인스턴스 데이터를 식별하는 조회 키로 사용되기 때문입니다.

    !!! caution "Caution"

        Windows에서 함수는 서로 다른 두 주소를 가질 수 있습니다. 하나는 DLL 외부에서 보이는 주소이고 다른 하나는 DLL 내부에서 보이는 주소입니다. libpq의 이벤트 프로시저 함수에는 이 주소 중 하나만 사용하도록 주의해야 하며, 그렇지 않으면 혼란이 발생합니다. 제대로 동작하는 코드를 작성하는 가장 간단한 규칙은 이벤트 프로시저를 반드시 `static`으로 선언하는 것입니다. 프로시저의 주소를 자신의 소스 파일 외부에서 사용할 수 있어야 하면, 주소를 반환하는 별도의 함수를 노출하세요.

## 32.14.3. 이벤트 지원 함수 {#LIBPQ-EVENTS-FUNCS}

<a id="LIBPQ-PQREGISTEREVENTPROC"></a>`PQregisterEventProc`
:   libpq에 이벤트 콜백 프로시저를 등록합니다.

    ```text
    int PQregisterEventProc(PGconn *conn, PGEventProc proc,
                            const char *name, void *passThrough);
    ```

    이벤트를 받고자 하는 각 `PGconn`에 이벤트 프로시저를 한 번씩 등록해야 합니다. 하나의 연결에 등록할 수 있는 이벤트 프로시저의 수에는 메모리 외에 제한이 없습니다. 함수는 성공하면 0이 아닌 값을, 실패하면 0을 반환합니다.

    libpq 이벤트가 발생하면 `proc` 인수가 호출됩니다. 그 메모리 주소는 `instanceData`를 조회하는 데도 사용됩니다. `name` 인수는 오류 메시지에서 이벤트 프로시저를 가리키는 데 사용됩니다. 이 값은 `NULL`이거나 길이가 0인 문자열일 수 없습니다. 이름 문자열은 `PGconn`에 복사되므로 전달하는 값의 수명이 길 필요는 없습니다. `passThrough` 포인터는 이벤트가 발생할 때마다 `proc`에 전달됩니다. 이 인수는 `NULL`일 수 있습니다.

<a id="LIBPQ-PQSETINSTANCEDATA"></a>`PQsetInstanceData`
:   프로시저 `proc`에 대한 연결 `conn`의 `instanceData`를 `data`로 설정합니다. 성공하면 0이 아닌 값을, 실패하면 0을 반환합니다. (`proc`이 `conn`에 제대로 등록되지 않은 경우에만 실패할 수 있습니다.)

    ```text
    int PQsetInstanceData(PGconn *conn, PGEventProc proc, void *data);
    ```

<a id="LIBPQ-PQINSTANCEDATA"></a>`PQinstanceData`
:   프로시저 `proc`과 연관된 연결 `conn`의 `instanceData`를 반환하며, 없으면 `NULL`을 반환합니다.

    ```text
    void *PQinstanceData(const PGconn *conn, PGEventProc proc);
    ```

<a id="LIBPQ-PQRESULTSETINSTANCEDATA"></a>`PQresultSetInstanceData`
:   `proc`에 대한 결과의 `instanceData`를 `data`로 설정합니다. 성공하면 0이 아닌 값을, 실패하면 0을 반환합니다. (`proc`이 결과에 제대로 등록되지 않은 경우에만 실패할 수 있습니다.)

    ```text
    int PQresultSetInstanceData(PGresult *res, PGEventProc proc, void *data);
    ```

    `data`가 나타내는 저장 공간은 [`PQresultAlloc`](libpq-misc.md#LIBPQ-PQRESULTALLOC)을 사용하여 할당하지 않는 한 [`PQresultMemorySize`](libpq-misc.md#LIBPQ-PQRESULTMEMORYSIZE)의 계산에 포함되지 않는다는 점에 주의하세요. (결과가 파괴될 때 그 저장 공간을 명시적으로 해제할 필요가 없어지므로 이렇게 할당하는 것이 좋습니다.)

<a id="LIBPQ-PQRESULTINSTANCEDATA"></a>`PQresultInstanceData`
:   `proc`과 연관된 결과의 `instanceData`를 반환하며, 없으면 `NULL`을 반환합니다.

    ```text
    void *PQresultInstanceData(const PGresult *res, PGEventProc proc);
    ```

## 32.14.4. 이벤트 예제 {#LIBPQ-EVENTS-EXAMPLE}

다음은 libpq 연결 및 결과와 연관된 비공개 데이터를 관리하는 골격 예제입니다.

```text

/* required header for libpq events (note: includes libpq-fe.h) */
#include <libpq-events.h>

/* The instanceData */
typedef struct
{
    int n;
    char *str;
} mydata;

/* PGEventProc */
static int myEventProc(PGEventId evtId, void *evtInfo, void *passThrough);

int
main(void)
{
    mydata *data;
    PGresult *res;
    PGconn *conn =
        PQconnectdb("dbname=postgres options=-csearch_path=");

    if (PQstatus(conn) != CONNECTION_OK)
    {
        /* PQerrorMessage's result includes a trailing newline */
        fprintf(stderr, "%s", PQerrorMessage(conn));
        PQfinish(conn);
        return 1;
    }

    /* called once on any connection that should receive events.
     * Sends a PGEVT_REGISTER to myEventProc.
     */
    if (!PQregisterEventProc(conn, myEventProc, "mydata_proc", NULL))
    {
        fprintf(stderr, "Cannot register PGEventProc\n");
        PQfinish(conn);
        return 1;
    }

    /* conn instanceData is available */
    data = PQinstanceData(conn, myEventProc);

    /* Sends a PGEVT_RESULTCREATE to myEventProc */
    res = PQexec(conn, "SELECT 1 + 1");

    /* result instanceData is available */
    data = PQresultInstanceData(res, myEventProc);

    /* If PG_COPYRES_EVENTS is used, sends a PGEVT_RESULTCOPY to myEventProc */
    res_copy = PQcopyResult(res, PG_COPYRES_TUPLES | PG_COPYRES_EVENTS);

    /* result instanceData is available if PG_COPYRES_EVENTS was
     * used during the PQcopyResult call.
     */
    data = PQresultInstanceData(res_copy, myEventProc);

    /* Both clears send a PGEVT_RESULTDESTROY to myEventProc */
    PQclear(res);
    PQclear(res_copy);

    /* Sends a PGEVT_CONNDESTROY to myEventProc */
    PQfinish(conn);

    return 0;
}

static int
myEventProc(PGEventId evtId, void *evtInfo, void *passThrough)
{
    switch (evtId)
    {
        case PGEVT_REGISTER:
        {
            PGEventRegister *e = (PGEventRegister *)evtInfo;
            mydata *data = get_mydata(e->conn);

            /* associate app specific data with connection */
            PQsetInstanceData(e->conn, myEventProc, data);
            break;
        }

        case PGEVT_CONNRESET:
        {
            PGEventConnReset *e = (PGEventConnReset *)evtInfo;
            mydata *data = PQinstanceData(e->conn, myEventProc);

            if (data)
              memset(data, 0, sizeof(mydata));
            break;
        }

        case PGEVT_CONNDESTROY:
        {
            PGEventConnDestroy *e = (PGEventConnDestroy *)evtInfo;
            mydata *data = PQinstanceData(e->conn, myEventProc);

            /* free instance data because the conn is being destroyed */
            if (data)
              free_mydata(data);
            break;
        }

        case PGEVT_RESULTCREATE:
        {
            PGEventResultCreate *e = (PGEventResultCreate *)evtInfo;
            mydata *conn_data = PQinstanceData(e->conn, myEventProc);
            mydata *res_data = dup_mydata(conn_data);

            /* associate app specific data with result (copy it from conn) */
            PQresultSetInstanceData(e->result, myEventProc, res_data);
            break;
        }

        case PGEVT_RESULTCOPY:
        {
            PGEventResultCopy *e = (PGEventResultCopy *)evtInfo;
            mydata *src_data = PQresultInstanceData(e->src, myEventProc);
            mydata *dest_data = dup_mydata(src_data);

            /* associate app specific data with result (copy it from a result) */
            PQresultSetInstanceData(e->dest, myEventProc, dest_data);
            break;
        }

        case PGEVT_RESULTDESTROY:
        {
            PGEventResultDestroy *e = (PGEventResultDestroy *)evtInfo;
            mydata *data = PQresultInstanceData(e->result, myEventProc);

            /* free instance data because the result is being destroyed */
            if (data)
              free_mydata(data);
            break;
        }

        /* unknown event ID, just return true. */
        default:
            break;
    }

    return true; /* event processing succeeded */
}
```
