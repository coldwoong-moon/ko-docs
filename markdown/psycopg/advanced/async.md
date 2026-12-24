<!-- 원문: https://www.psycopg.org/psycopg3/docs/advanced/async.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 동시 작업

Psycopg를 사용하면 한 번에 둘 이상의 작업을 실행하는 *동시* 코드를 작성할 수 있습니다.

- [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection") 객체는 *스레드 안전합니다*. 둘 이상의 스레드가 동시에 같은 연결을 사용할 수 있습니다. 서로 다른 스레드는 서로 다른 커서를 만들어 같은 연결을 사용할 수 있습니다.
- [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor") 객체는 *스레드 안전하지 않으며*, 여러 스레드가 동시에 사용하도록 설계되지 않았습니다. 하지만 커서는 가벼운 객체이므로, 각 스레드가 자신의 커서를 만들어 다른 스레드와 독립적으로 사용할 수 있습니다.

참고

같은 연결을 공유하는 모든 커서는 *같은 트랜잭션도 공유합니다*. 즉 한 스레드가 트랜잭션을 시작하면 같은 연결의 모든 커서가 같은 트랜잭션에서 쿼리를 실행하고, 한 스레드가 데이터베이스 서버 오류를 일으키면 다른 모든 커서도 트랜잭션이 롤백될 때까지 오류 상태가 됩니다.

또한 트랜잭션이 아직 커밋되지 않았더라도, 같은 세션에서 다른 커서가 변경한 내용을 모든 커서가 보게 됩니다. 이 효과는 바람직할 수도 있고 아닐 수도 있으므로, 연결을 공유할지 결정할 때 고려해야 합니다.

힌트

커서를 많이 사용해야 할까요, 연결을 많이 사용해야 할까요?

한 연결에서 쿼리 실행과 결과 가져오기는 직렬화됩니다. 같은 연결에서는 한 번에 한 커서만 쿼리를 실행할 수 있습니다(`Connection` 객체가 여러 커서의 접근을 조율합니다). 프로그램이 여러 스레드에서 데이터베이스 작업과 그 밖의 작업을 섞어 실행한다면 그 스레드들이 같은 연결을 공유할 수 있을 것입니다. 하지만 데이터베이스에서 대규모 병렬 작업을 실행할 예정이라면, 같은 연결에서 많은 커서를 사용하기보다 동시에 둘 이상의 연결을 사용하는(또는 둘을 섞는) 것이 유용할 수 있습니다.

하지만 여러 연결을 사용하면 서버 성능에 영향을 주며, 서버가 처리할 수 있는 연결 수는 보통 [max_connections](https://www.postgresql.org/docs/current/runtime-config-connection.html#GUC-MAX-CONNECTIONS) 서버 설정을 엄격하게 통제하는, 수염을 길게 기른 성미 까다로운 시스템 관리자가 제한합니다.

동시에 둘 이상의 연결을 사용하면서도 너무 많은 연결을 만들어 서버를 고갈시키는 일은 피하려면 [커넥션 풀](pool.md#connection-pools)을 사용하는 것이 좋습니다.

경고

*연결은 프로세스 안전하지 않으며* 프로세스 사이에서 공유할 수 없습니다. 예를 들어 [`multiprocessing`](../../python/library/multiprocessing.md#module-multiprocessing "(in Python v3.15)") 모듈의 기능을 사용해 공유할 수 없습니다.

포크하는 프레임워크에서 Psycopg를 사용한다면(예를 들어 멀티프로세싱으로 동시성을 구현하는 웹 서버), 워커 프로세스가 포크된 뒤에 데이터베이스 연결을 만들어야 합니다. 그러지 않으면 아마 연결이 망가진 상태로 발견될 것입니다.

## 비동기 작업

Psycopg의 [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection")과 [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor")에는 [`asyncio`](../../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 인터페이스를 지원하는 [`AsyncConnection`](../api/connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")과 [`AsyncCursor`](../api/cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")가 각각 대응합니다.

비동기 객체의 설계는 동기 객체와 거의 같습니다. 사용하려면 여기저기에 `await` 키워드를 넣기만 하면 됩니다.

```python
async with await psycopg.AsyncConnection.connect(
        "dbname=test user=postgres") as aconn:
    async with aconn.cursor() as acur:
        await acur.execute(
            "INSERT INTO test (num, data) VALUES (%s, %s)",
            (100, "abc'def"))
        await acur.execute("SELECT * FROM test")
        await acur.fetchone()
        # will return (1, 100, "abc'def")
        async for record in acur:
            print(record)
```

`AsyncConnection`은 여러 [`asyncio.Task`](../../python/library/asyncio-task.md#asyncio.Task "(in Python v3.15)")가 동시에 사용할 수 있습니다. 하지만 스레드와 마찬가지로 같은 연결의 모든 [`AsyncCursor`](../api/cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")는 같은 세션을 공유하고 연결에 대한 접근이 직렬화됩니다.

버전 3.1에서 변경: [`AsyncConnection.connect()`](../api/connections.md#psycopg.AsyncConnection.connect "psycopg.AsyncConnection.connect")가 DNS 이름 해석을 논블로킹 방식으로 수행합니다.

경고

버전 3.1 이전에는 [`AsyncConnection.connect()`](../api/connections.md#psycopg.AsyncConnection.connect "psycopg.AsyncConnection.connect")가 DNS 이름 해석에서 여전히 블로킹될 수 있습니다. 이를 피하려면 [hostaddr 연결 매개변수를 설정](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-PARAMKEYWORDS)하거나, [`resolve_hostaddr_async()`](../api/dns.md#psycopg._dns.resolve_hostaddr_async "psycopg._dns.resolve_hostaddr_async")를 사용해 자동으로 설정해야 합니다.

경고

Windows에서 Psycopg는 기본 [`ProactorEventLoop`](../../python/library/asyncio-eventloop.md#asyncio.ProactorEventLoop "(in Python v3.15)")와 호환되지 않습니다. [`SelectorEventLoop`](../../python/library/asyncio-eventloop.md#asyncio.SelectorEventLoop "(in Python v3.15)") 같은 다른 루프를 사용하세요. 자세한 내용은 [asyncio 문서](https://docs.python.org/3.14/library/asyncio-eventloop.html#asyncio.SelectorEventLoop)를 참고하세요.

## 비동기 연결에 `with` 사용하기

[기본 사용법](../basic/usage.md#usage)에서 본 것처럼 연결과 커서는 컨텍스트 관리자 역할을 할 수 있으므로 다음과 같이 실행할 수 있습니다.

```python
with psycopg.connect("dbname=test user=postgres") as conn:
    with conn.cursor() as cur:
        cur.execute(...)
    # the cursor is closed upon leaving the context
# the transaction is committed, the connection closed
```

비동기 연결에서도 *거의* 예상하는 대로이지만 완전히 같지는 않습니다. [`connect()`](../api/connections.md#psycopg.Connection.connect "psycopg.Connection.connect")와 [`cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")는 *컨텍스트를 반환하지 않는다*는 점에 유의하세요. 둘 다 *컨텍스트로 사용할 수 있는 객체*를 반환하는 팩토리 메서드입니다. 객체를 직접 다루다가 필요할 때만 `close()`하는 편이 유용한 사용 사례가 여럿 있기 때문입니다.

따라서 `async with connect()`를 사용할 수 없으며, 대신 다음과 같이 두 단계로 해야 합니다.

```python
aconn = await psycopg.AsyncConnection.connect()
async with aconn:
    async with aconn.cursor() as cur:
        await cur.execute(...)
```

이를 `async with await`로 압축할 수 있습니다.

```python
async with await psycopg.AsyncConnection.connect() as aconn:
    async with aconn.cursor() as cur:
        await cur.execute(...)
```

…하지만 그보다 더 줄일 수는 없습니다. 여전히 async를 이중으로 써야 합니다.

[`AsyncConnection.cursor()`](../api/connections.md#psycopg.AsyncConnection.cursor "psycopg.AsyncConnection.cursor") 함수는 `async` 함수가 아니므로(I/O를 전혀 수행하지 않습니다) `await`가 필요하지 않다는 점에 유의하세요. 따라서 일반적인 `async with` 컨텍스트 관리자를 사용할 수 있습니다.

## 비동기 작업 중단하기

메인 스레드에서 실행 중인 일반 연결에서 오래 걸리는 작업이 Ctrl-C로 중단되면, 작업이 취소되고 연결은 오류 상태가 됩니다. 일반적인 [`rollback()`](../api/connections.md#psycopg.Connection.rollback "psycopg.Connection.rollback")으로 이 상태에서 복구할 수 있습니다.

비동기 연결도 비슷하게 동작합니다. 비동기 태스크가 취소되면 연결에서 수행 중인 작업도 마찬가지로 취소됩니다. 이는 Ctrl-C나 비슷한 시그널을 통해 간접적으로 일어날 수도 있고, 일반적인 방법으로 Python Task를 직접 취소해 일어날 수도 있습니다. Psycopg는 표준 Python [CancelledError](https://docs.python.org/3/library/asyncio-task.html#task-cancellation)를 만나면 PostgreSQL postmaster에 작업 취소를 요청합니다.

Python Task를 취소한다고 해서 작업이 완료되지 않는다는 보장은 없다는 점을 기억하세요. 태스크가 결국 CancelledError 때문에 일찍 종료되더라도 마찬가지입니다. 문의 최종 결과를 알아야 한다면 태스크를 취소하는 대신 [`Connection.cancel()`](../api/connections.md#psycopg.Connection.cancel "psycopg.Connection.cancel")을 호출하는 것을 고려하세요.

이전 버전의 Psycopg에서는 연결을 수동으로 취소하도록 시그널 핸들러를 설정할 것을 권장했습니다. 이제는 그럴 필요가 없습니다.

## Gevent 지원

Psycopg 3은 [gevent](https://www.gevent.org/)를 기본으로 지원합니다. [`select`](../../python/library/select.md#module-select "(in Python v3.15)") 모듈이 [gevent.monkey.patch_select()](http://www.gevent.org/api/gevent.monkey.html#gevent.monkey.patch_select)나 [patch_all()](http://www.gevent.org/api/gevent.monkey.html#gevent.monkey.patch_all) 같은 함수로 패치된 것이 확인되면 Psycopg는 협력적인 방식으로 동작합니다.

`psycopg2`와 달리 `psycogreen` 모듈을 사용할 필요가 없습니다.

경고

gevent 지원은 처음에 우연히 생긴 것이었고, Psycopg 3.1.4에서 우연히 깨졌습니다.

gevent는 Psycopg 3.1.14부터만 공식적으로 지원됩니다.

## 서버 메시지

PostgreSQL은 쿼리 결과와 함께 방금 수행한 작업에 대한 경고나 디버그 정보 같은 [정보성 메시지](https://www.postgresql.org/docs/current/runtime-config-logging.html#RUNTIME-CONFIG-SEVERITY-LEVELS)를 보낼 수 있습니다. 작업이 성공했더라도 알림(notice)이 발생할 수 있으며, 이는 오류를 나타내지 않습니다. 그중 일부는 **psql**이 보고하므로 아마 익숙할 것입니다:

```python
$ psql
=# ROLLBACK;
WARNING:  there is no transaction in progress
ROLLBACK
```

메시지는 [PL/pgSQL ‘RAISE’ 문](https://www.postgresql.org/docs/current/plpgsql-errors-and-messages.html)으로도 보낼 수 있습니다(EXCEPTION보다 낮은 수준에서 그렇습니다. 그렇지 않으면 적절한 [`DatabaseError`](../api/errors.md#psycopg.DatabaseError "psycopg.DatabaseError")가 발생합니다). 받는 메시지의 수준은 [client_min_messages](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-CLIENT-MIN-MESSAGES) 설정으로 제어할 수 있습니다.

기본적으로 받은 메시지는 무시됩니다. 클라이언트에서 처리하려면 [`Connection.add_notice_handler()`](../api/connections.md#psycopg.Connection.add_notice_handler "psycopg.Connection.add_notice_handler") 함수를 사용해, 메시지를 받을 때마다 호출될 함수를 등록하면 됩니다. 메시지는 [`Diagnostic`](../api/errors.md#psycopg.errors.Diagnostic "psycopg.errors.Diagnostic") 인스턴스로 콜백에 전달되며, 메시지 텍스트와 심각도 등 서버가 전달한 모든 정보가 들어 있습니다. 이 객체는 서버가 발생시킨 오류의 [`diag`](../api/errors.md#psycopg.Error.diag "psycopg.Error.diag") 어트리뷰트에 있는 것과 같습니다.

```python
>>> import psycopg

>>> def log_notice(diag):
...     print(f"The server says: {diag.severity} - {diag.message_primary}")

>>> conn = psycopg.connect(autocommit=True)
>>> conn.add_notice_handler(log_notice)

>>> cur = conn.execute("ROLLBACK")
The server says: WARNING - there is no transaction in progress
>>> print(cur.statusmessage)
ROLLBACK
```

경고

콜백이 받은 `Diagnostic` 객체는 콜백 함수가 끝난 뒤에 사용하면 안 됩니다. 콜백이 처리된 뒤 데이터가 해제되기 때문입니다. 나중에 정보를 사용해야 한다면 `Diagnostic` 객체 전체를 전달하지 말고, 필요한 어트리뷰트를 추출해 전달하세요.

## 비동기 알림

Psycopg는 PostgreSQL 명령 [`LISTEN`](https://www.postgresql.org/docs/current/sql-listen.html) 및 [`NOTIFY`](https://www.postgresql.org/docs/current/sql-notify.html) 기능을 사용해 다른 데이터베이스 세션과 비동기로 상호 작용할 수 있습니다. 이 통신 방식을 사용하는 예제는 PostgreSQL 문서를 참고하세요.

트랜잭션이 알림과 상호 작용하는 방식 때문에([`NOTIFY`](https://www.postgresql.org/docs/current/sql-notify.html) 문서 참고), 알림을 제때 받거나 보내려면 연결을 [`autocommit`](../api/connections.md#psycopg.Connection.autocommit "psycopg.Connection.autocommit") 모드로 유지해야 합니다.

참고

알림을 처리하는 데 [`AsyncConnection`](../api/connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")이 필요하지는 않습니다. 일반적인 블로킹 [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection")으로도 충분합니다.

알림은 [`Notify`](../api/objects.md#psycopg.Notify "psycopg.Notify") 객체의 인스턴스로 받습니다. [notifies 제너레이터](#notifies-generator)나 [notifies 핸들러](#notifies-handlers)를 사용해 알림을 받을 수 있습니다.

경고

알림을 받을 때는 두 방법 중 하나만 사용해야 합니다.

Psycopg 3.2.10부터 제너레이터와 핸들러를 동시에 사용하면 런타임 경고가 발생합니다.

### Notifies 제너레이터

알림만 받기 위해 연결을 따로 둔다면, 알림을 받는 가장 간단한 방법은 [`Connection.notifies()`](../api/connections.md#psycopg.Connection.notifies "psycopg.Connection.notifies") 제너레이터를 소비하는 것입니다. 제너레이터는 `close()` 메서드로 중지할 수 있고, `timeout`이나 `stop_after` 매개변수를 사용해 일정 시간 동안만 또는 일정 개수까지만 알림을 받을 수도 있습니다.

다음 예제는 알림을 출력하다가 `"stop"` 메시지가 담긴 알림을 받으면 멈춥니다.

```python
import psycopg
conn = psycopg.connect("", autocommit=True)
conn.execute("LISTEN mychan")
gen = conn.notifies()
for notify in gen:
    print(notify)
    if notify.payload == "stop":
        gen.close()
print("there, I stopped")
```

**psql** 세션에서 `NOTIFY`를 몇 번 실행하면 다음과 같습니다.

```psql
=# NOTIFY mychan, 'hello';
NOTIFY
=# NOTIFY mychan, 'hey';
NOTIFY
=# NOTIFY mychan, 'stop';
NOTIFY
```

Python 프로세스에서 다음과 같은 출력을 볼 수 있습니다:

```python
Notify(channel='mychan', payload='hello', pid=961823)
Notify(channel='mychan', payload='hey', pid=961823)
Notify(channel='mychan', payload='stop', pid=961823)
there, I stopped
```

경고

notifies 제너레이터의 동작은 문제가 발견되면서 조금씩 바뀌었습니다.

- Psycopg 3.2.4 이전에는 `LISTEN`을 호출한 때와 제너레이터를 시작한 때 사이에 받은 알림이 유실되었습니다.
- [Psycopg 3.2.4](https://www.psycopg.org/psycopg3/docs/news.html#psycopg-3-2-4)부터 이러한 알림은 보관되었다가 제너레이터가 시작되면 반환됩니다. 하지만 이 때문에 누수가 생겨(ticket [#1091](https://github.com/psycopg/psycopg/issues/1091)), 제너레이터를 정기적으로 사용하지 않으면 일부 메모리가 무한정 할당됩니다.
- [Psycopg 3.2.10](https://www.psycopg.org/psycopg3/docs/news.html#psycopg-3-2-10)부터 핸들러가 등록되어 있으면 제너레이터가 실행 중이 아닐 때 알림을 보관하지 않습니다. 따라서 동작은 3.2.4 이전과 비슷하지만 *핸들러도 등록되어 있을 때만* 그렇습니다. 결국 핸들러와 제너레이터를 함께 사용하는 것은 좋지 않은 생각으로 보이기 시작했고, 이후 사용 중단되었습니다.

### Notifies 핸들러

또는 [`add_notify_handler()`](../api/connections.md#psycopg.Connection.add_notify_handler "psycopg.Connection.add_notify_handler")를 사용해 콜백 함수를 등록할 수 있습니다. 이 함수는 일반적인 쿼리 처리 중에 알림을 받을 때마다 호출되며, 연결은 평소처럼 사용할 수 있습니다. 이 경우 알림을 즉시 받는 것이 아니라 쿼리 같은 연결 작업 중에만 받는다는 점에 유의하세요.

```python
conn.add_notify_handler(lambda n: print(f"got this: {n}"))

# meanwhile in psql...
# =# NOTIFY mychan, 'hey';
# NOTIFY

print(conn.execute("SELECT 1").fetchone())
# got this: Notify(channel='mychan', payload='hey', pid=961823)
# (1,)
```

## 연결 끊김 감지하기

데이터베이스와의 연결이 끊어진 순간 바로 감지하면 유용할 때가 있습니다. 무식한 방법 하나는 루프에서 `SELECT 1`을 끝없이 실행하며 연결을 폴링하는 것입니다… 그렇게 하지 *마세요*. 폴링은 유행이 *한참* 지났습니다. 게다가 비효율적이고(정말로 원하는 것이 1을 만드는 클라이언트-서버 제너레이터가 아니라면), 쓸모없는 트래픽을 만들며, 평균적으로 폴링 시간의 절반만큼 늦게야 연결 끊김을 감지합니다.

서버 연결 끊김을 감지하는 더 효율적이고 시기적절한 방법은, 추가 연결을 하나 만들고 이 연결에 할 말이 있다는 OS의 알림을 기다리는 것입니다. 그때에만 확인 작업을 실행하면 됩니다. 이 연결을 기다리는 데 스레드(또는 asyncio 태스크) 하나를 전담시킬 수 있습니다. 이런 스레드는 OS가 깨울 때까지 아무 활동도 하지 않습니다.

일반적인(asyncio가 아닌) 프로그램에서는 [`selectors`](../../python/library/selectors.md#module-selectors "(in Python v3.15)") 모듈을 사용할 수 있습니다. `Connection`은 [`fileno()`](../api/connections.md#psycopg.Connection.fileno "psycopg.Connection.fileno") 메서드를 구현하므로 파일류 객체로 등록하기만 하면 됩니다. 프로그램의 나머지 부분이 다른 할 일도 있다면 이 코드를 전용 스레드에서(그리고 전용 연결을 사용해) 실행할 수 있습니다.

```python
import selectors

sel = selectors.DefaultSelector()
sel.register(conn, selectors.EVENT_READ)
while True:
    if not sel.select(timeout=60.0):
        continue  # No FD activity detected in one minute

    # Activity detected. Is the connection still ok?
    try:
        conn.execute("SELECT 1")
    except psycopg.OperationalError:
        # You were disconnected: do something useful such as panicking
        logger.error("we lost our database!")
        sys.exit(1)
```

[`asyncio`](../../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 프로그램에서는 대신 [`Task`](../../python/library/asyncio-task.md#asyncio.Task "(in Python v3.15)") 하나를 전담시키고 [`add_reader`](../../python/library/asyncio-eventloop.md#asyncio.loop.add_reader "(in Python v3.15)")를 사용해 비슷하게 할 수 있습니다.

```python
import asyncio

ev = asyncio.Event()
loop = asyncio.get_event_loop()
loop.add_reader(conn.fileno(), ev.set)

while True:
    try:
        await asyncio.wait_for(ev.wait(), 60.0)
    except asyncio.TimeoutError:
        continue  # No FD activity detected in one minute

    # Activity detected. Is the connection still ok?
    try:
        await conn.execute("SELECT 1")
    except psycopg.OperationalError:
        # Guess what happened
        ...
```
