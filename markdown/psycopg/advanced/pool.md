<!-- 원문: https://www.psycopg.org/psycopg3/docs/advanced/pool.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 커넥션 풀

[커넥션 풀](https://en.wikipedia.org/wiki/Connection_pool)은 연결의 집합을 관리하고, 연결이 필요한 함수에서 이를 사용할 수 있게 해 주는 객체입니다. 새 연결을 맺는 데 걸리는 시간이 비교적 길 수 있으므로, 연결을 열어 두면 지연 시간을 줄일 수 있습니다.

이 페이지에서는 Psycopg 커넥션 풀의 동작에 대한 몇 가지 기본 개념을 설명합니다. 풀 작업에 대한 자세한 내용은 [`ConnectionPool`](../api/pool.md#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool") 객체 API를 참고하세요.

참고

커넥션 풀 객체는 메인 [`psycopg`](../api/module.md#module-psycopg "psycopg") 패키지와 별도의 패키지로 배포됩니다. [`psycopg_pool`](../api/pool.md#module-psycopg_pool "psycopg_pool") 패키지를 사용하려면 `pip install "psycopg[pool]"`이나 `pip install psycopg_pool`을 사용하세요. [커넥션 풀 설치하기](../basic/install.md#pool-installation)을 참고하세요.

## 기본 커넥션 풀 사용법

[`ConnectionPool`](../api/pool.md#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool") 객체를 사용하면 여러 동시 스레드에서 연결을 요청할 수 있습니다. 간단하고 안전한 사용 방법은 *컨텍스트 관리자*로 사용하는 것입니다. `with` 블록 안에서 [`connection()`](../api/pool.md#psycopg_pool.ConnectionPool.connection "psycopg_pool.ConnectionPool.connection") 메서드로 풀에서 연결을 요청하고, 그 연결도 컨텍스트 관리자로 사용할 수 있습니다:

```python
with ConnectionPool(...) as pool:
    with pool.connection() as conn:
        conn.execute("SELECT something FROM somewhere ...")

        with conn.cursor() as cur:
            cur.execute("SELECT something else...")

    # At the end of the `connection()` context, the transaction is committed
    # or rolled back, and the connection returned to the pool

# At the end of the pool context, all the resources used by the pool are released
```

`connection()` 컨텍스트는 [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection") 객체 컨텍스트처럼 동작합니다. 블록이 끝날 때 열린 트랜잭션이 있으면, 컨텍스트를 정상적으로 빠져나온 경우 커밋되고 예외로 빠져나온 경우 롤백됩니다. 자세한 내용은 [트랜잭션 컨텍스트](../basic/transactions.md#transaction-context)를 참고하세요.

풀은 일정한 수의 연결(`min_size`와 `max_size` 사이)을 관리합니다. 풀의 상태에 준비된 연결이 있으면 `connection()` 호출자에게 즉시 제공하고, 없으면 호출자를 큐에 넣고 연결을 사용할 수 있게 되는 즉시 제공합니다.

애플리케이션이 스레드 대신 비동기 코드를 사용한다면 [`AsyncConnectionPool`](../api/pool.md#psycopg_pool.AsyncConnectionPool "psycopg_pool.AsyncConnectionPool")을 사용하고, 필요한 메서드에 `async`와 `await` 키워드를 사용하면 됩니다:

```python
async with AsyncConnectionPool(...) as pool:
    async with pool.connection() as conn:
        await conn.execute("SELECT something FROM somewhere ...")

        async with conn.cursor() as cur:
            await cur.execute("SELECT something else...")
```

## 풀 시작 확인

풀이 열리면 아직 `min_size`개의 연결이 준비되지 않았더라도 새 클라이언트를 받을 수 있습니다. 하지만 애플리케이션이 잘못 설정되어 데이터베이스 서버에 연결할 수 없다면, 클라이언트는 [`PoolTimeout`](../api/pool.md#psycopg_pool.PoolTimeout "psycopg_pool.PoolTimeout")으로 실패할 때까지 블로킹됩니다.

애플리케이션 수명의 초기에 환경이 잘 설정되었는지 확인하려면, 풀을 연 뒤 [`wait()`](../api/pool.md#psycopg_pool.ConnectionPool.wait "psycopg_pool.ConnectionPool.wait") 메서드를 사용할 수 있습니다. 이 메서드는 `min_size`개의 연결을 확보할 때까지 블로킹되며, 제때 확보하지 못하면 `PoolTimeout`으로 실패합니다:

```python
with ConnectionPool(...) as pool:
    pool.wait()
    use_the(pool)
```

## 연결의 수명 주기

풀에 새 연결이 필요하면(방금 열렸거나, 기존 연결이 닫혔거나, 활동이 급증해 새 연결이 필요한 경우) 백그라운드 풀 워커를 사용해 백그라운드에서 연결을 준비합니다.

- 워커는 [`ConnectionPool`](../api/pool.md#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool") 생성자에 전달된 `conninfo`, `kwargs`, `connection_class` 매개변수에 따라, `connection_class(conninfo, **kwargs)`와 비슷한 것을 호출해 연결을 만듭니다.
- `configure` 콜백이 제공되었다면 새 연결을 매개변수로 호출됩니다. 예를 들어 연결 어댑터를 설정하는 데 사용할 수 있습니다.

연결이 준비되면 풀의 상태에 저장되거나, 이미 요청 큐에 누군가 있다면 그 클라이언트에 전달됩니다.

클라이언트가 연결을 요청하면(보통 [`connection()`](../api/pool.md#psycopg_pool.ConnectionPool.connection "psycopg_pool.ConnectionPool.connection") 컨텍스트에 진입할 때) 다음과 같이 진행됩니다.

- 풀에 사용할 수 있는 연결이 있으면 클라이언트에 즉시 제공합니다.
- 사용할 수 있는 연결이 없으면 클라이언트를 큐에 넣고, 연결을 사용할 수 있게 되면(다른 클라이언트가 반환하거나 새 연결이 만들어져서) 제공합니다.
- `check` 콜백이 제공되었다면 연결을 클라이언트에 전달하기 전에 그 연결로 호출됩니다. 확인에 실패하면 새 연결을 얻습니다.

클라이언트가 연결 사용을 마치면(보통 [`connection()`](../api/pool.md#psycopg_pool.ConnectionPool.connection "psycopg_pool.ConnectionPool.connection")으로 시작한 컨텍스트가 끝날 때) 다음과 같이 진행됩니다.

- 열린 트랜잭션이 있으면 커밋되거나(블록을 정상적으로 빠져나온 경우) 롤백됩니다(예외로 빠져나온 경우).
- `reset` 콜백이 제공되었다면, 필요한 경우 애플리케이션별 정리 작업을 할 수 있도록 연결을 이 콜백에 전달합니다.
- 이 과정에서 연결이 망가진 상태로 발견되거나 풀을 만들 때 설정한 `max_lifetime`을 넘겼다면, 연결을 폐기하고 워커에 새 연결을 요청합니다.
- 연결은 마지막으로 풀에 반환되거나, 큐에 클라이언트가 있다면 기다리는 첫 번째 클라이언트에 전달됩니다.

## 풀을 만드는 다른 방법

풀을 반드시 컨텍스트 관리자로 사용해야 하는 것은 아닙니다. 컨텍스트 패턴을 사용하지 않고도 풀을 만들고 사용할 수 있습니다. 하지만 컨텍스트를 사용하는 것이 자원을 관리하는 가장 안전한 방법입니다.

풀을 만들 때 `open` 매개변수가 `True`이면 연결 과정이 즉시 시작됩니다. 간단한 프로그램에서는 풀을 전역 객체로 만들고 나머지 코드에서 사용할 수 있습니다:

```python
# module db.py in your program
from psycopg_pool import ConnectionPool

pool = ConnectionPool(..., open=True, ...)
# the pool starts connecting immediately.

# in another module
from .db import pool

def my_function():
    with pool.connection() as conn:
        conn.execute(...)
```

이 패턴을 사용하면 풀은 임포트 시점에 이미 연결 과정을 시작합니다. 이것이 너무 이르고 애플리케이션이 준비될 때까지 연결 열기를 미루고 싶다면, 닫힌 풀을 만들고 [`open()`](../api/pool.md#psycopg_pool.ConnectionPool.open "psycopg_pool.ConnectionPool.open") 메서드를 호출하면 됩니다.

풀을 컨텍스트 관리자로 사용하지 않는다면 프로그램이 종료될 때 [`close()`](../api/pool.md#psycopg_pool.ConnectionPool.close "psycopg_pool.ConnectionPool.close") 메서드를 호출하는 것이 좋습니다. 일부 Python 버전에서는 그러지 않으면 프로그램 종료가 지연될 수 있습니다. 이를 보장하는 방법은 프로그램을 작성하는 방식에 따라 다릅니다. 한 가지 간단한 방법은 [`atexit`](../../python/library/atexit.md#module-atexit "(in Python v3.15)") 모듈을 사용하는 것입니다:

```python
atexit.register(pool.close)
```

다른 프레임워크는 적절한 훅을 제공할 수 있습니다. 예를 들어 FastAPI에서는 [lifespan](https://fastapi.tiangolo.com/advanced/events/#lifespan) 함수를 사용할 수 있습니다:

```python
pool = AsyncConnectionPool(..., open=False, ...)

@asynccontextmanager
async def lifespan(instance: FastAPI):
    await pool.open()
    yield
    await pool.close()

app = FastAPI(lifespan=lifespan)
```

경고

현재 `open` 매개변수의 기본값은 `True`입니다. 하지만 이것이 최선의 생각은 아니었던 것으로 드러났고, 향후 릴리스에서 기본값이 `False`로 바뀔 수 있습니다. 따라서 풀이 생성 시에 열리는 것에 의존한다면 `open=True`를 명시적으로 지정해야 합니다.

경고

생성자에서 비동기 풀을 여는 것은 사용 중단되었으며 앞으로 제거될 예정입니다. [`AsyncConnectionPool`](../api/pool.md#psycopg_pool.AsyncConnectionPool "psycopg_pool.AsyncConnectionPool")을 사용할 때는 `await pool.open()`이나 `async with ... as pool`을 명시적으로 호출해야 합니다.

## 널 커넥션 풀

버전 3.1에 추가.

커넥션 풀의 사용 여부를 애플리케이션의 설정 매개변수로 남겨 두고 싶을 때가 있습니다. 예를 들어 애플리케이션의 ‘대형 인스턴스’를 배포하고 연결 몇 개를 전담시킬 수 있다면 풀을 사용하고 싶을 수 있습니다. 반대로 애플리케이션을 로드 밸런서 뒤에 여러 인스턴스로 배포하거나 PgBouncer 같은 외부 커넥션 풀 프로세스를 사용한다면 풀을 사용하지 않는 편이 나을 수 있습니다.

풀을 사용하는 것과 사용하지 않는 것 사이를 전환하려면 코드를 어느 정도 변경해야 합니다. [`ConnectionPool`](../api/pool.md#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool") API가 일반 [`connect()`](../api/module.md#psycopg.connect "psycopg.connect") 함수와 다르고, 풀은 (`configure` 매개변수로) 추가적인 연결 설정을 수행할 수 있는데 풀을 제거하면 이 설정을 애플리케이션의 다른 코드 경로에서 수행해야 하기 때문입니다.

`psycopg_pool` 3.1 패키지는 [`NullConnectionPool`](../api/pool.md#psycopg_pool.NullConnectionPool "psycopg_pool.NullConnectionPool") 클래스를 도입합니다. 이 클래스는 `ConnectionPool`과 인터페이스가 같고 동작도 거의 같지만, 연결을 미리 만들지 않습니다. 연결이 반환되면, 이미 기다리는 다른 클라이언트가 없는 한 풀의 상태에 보관하지 않고 즉시 닫습니다.

널 풀은 설정의 편의를 위한 것만이 아니라, 클라이언트 프로그램의 서버 접근을 조절하는 데도 사용할 수 있습니다. `max_size`를 0보다 큰 값으로 설정하면, 풀은 어느 시점에도 `max_size`개를 초과하는 연결이 만들어지지 않게 합니다. 더 많은 클라이언트가 연결을 추가로 요청하면, 기본 풀에서처럼 큐에 들어가고 이전 클라이언트가 연결 사용을 마치는 즉시 연결을 제공받습니다. 클라이언트 요청을 제한하는 다른 메커니즘(`timeout`이나 `max_waiting` 등)도 적용됩니다.

참고

큐에 있는 클라이언트는 이전 클라이언트가 연결 사용을 마치는 즉시(그리고 풀이 연결을 유휴 상태로 되돌리고 필요하면 `reset()`을 호출한 뒤에) 이미 맺어진 연결을 건네받습니다.

보통은(즉 큐에 들어가지 않는 한) 모든 클라이언트가 새 연결을 제공받으므로, 연결을 얻는 데 드는 시간은 기다리는 클라이언트가 부담합니다. 백그라운드 워커는 일반적으로 새 연결을 얻는 데 관여하지 않습니다.

## 풀의 연결과 크기 조정

풀은 고정 크기(`max_size`를 지정하지 않거나 `max_size` = `min_size`)이거나 동적 크기(`max_size` > `min_size`)일 수 있습니다. 두 경우 모두 풀은 만들어지는 즉시 백그라운드에서 `min_size`개의 연결을 확보하려고 합니다.

연결을 만들려는 시도가 실패하면 곧 새로 시도하며, 지수 백오프를 사용해 시도 사이의 시간을 늘려 최대 `reconnect_timeout`에 이를 때까지 계속합니다. 여기에 이르면 풀은 (풀에 제공되었다면) `reconnect_failed()` 함수를 호출하고 새로운 연결 시도를 시작합니다. 이 함수를 사용해 알림을 보내거나, 프로그램을 중단해 나머지 인프라가 프로그램을 다시 시작하게 할 수 있습니다.

동시에 요청된 연결이 `min_size`개를 넘으면 `max_size`개까지 새 연결이 만들어집니다. 연결은 항상 연결을 요청한 스레드가 아니라 백그라운드 워커가 만든다는 점에 유의하세요. 클라이언트가 새 연결을 요청했는데 새 연결이 준비되기 전에 이전 클라이언트가 작업을 끝내면, 기다리던 클라이언트는 기존 연결을 제공받습니다. 이는 연결을 맺는 시간이 연결을 사용하는 시간보다 훨씬 긴 상황에서 특히 유용합니다(예를 들어 [이 분석](https://github.com/brettwooldridge/HikariCP/blob/dev/documents/Welcome-To-The-Jungle.md)을 참고하세요).

풀이 `min_size`를 넘어 커졌다가 이후 사용량이 줄어들면 결국 여러 연결이 닫힙니다. 연결이 풀 생성자에 지정한 `max_idle` 시간 동안 사용되지 않을 때마다 하나씩 닫힙니다.

### 풀의 적절한 크기는 얼마인가요?

어려운 질문입니다. 아무도 모릅니다. 하지만 아마 상상하는 만큼 크지는 않을 것입니다. [이 분석](https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing)에서 몇 가지 아이디어를 얻을 수 있습니다.

유용한 방법은 아마 [`get_stats()`](../api/pool.md#psycopg_pool.ConnectionPool.get_stats "psycopg_pool.ConnectionPool.get_stats") 메서드를 사용하고 프로그램의 동작을 모니터링해 설정 매개변수를 조정하는 것입니다. [`resize()`](../api/pool.md#psycopg_pool.ConnectionPool.resize "psycopg_pool.ConnectionPool.resize") 메서드로 런타임에 풀의 크기를 변경할 수도 있습니다.

## 연결 품질

버전 3.2에 추가.

풀은 보관 중인 연결의 상태를 적극적으로 확인하지 않습니다. 따라서 서버와의 통신이 끊기거나 다른 이유로 연결이 닫히면(예를 들어 [idle_session_timeout](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-IDLE-SESSION-TIMEOUT)이 설정된 서버가 일정 시간 사용되지 않은 연결을 종료하는 경우), 애플리케이션이 망가진 상태의 연결을 제공받을 수 있습니다.

풀이 연결의 상태를 확인하도록 설정하고 애플리케이션이 항상 동작하는 연결을 받게 하려면 `check` 콜백을 설정하면 됩니다. 이 콜백은 연결의 품질을 검증하는 작업을 수행할 수 있고, 예외를 발생시키지 않고 완료되면 연결이 클라이언트에 전달됩니다. 물론 이 때문에 풀의 클라이언트가 부담해야 할 네트워크 시간이 생깁니다.

간단한 구현이 정적 메서드 [`ConnectionPool.check_connection`](../api/pool.md#psycopg_pool.ConnectionPool.check_connection "psycopg_pool.ConnectionPool.check_connection")으로 제공되며, 다음과 같이 사용할 수 있습니다:

```python
with ConnectionPool(
    ..., check=ConnectionPool.check_connection, ...
) as pool:
    ...
```

## 풀 작업 로깅

풀은 [`logging`](../../python/library/logging.md#module-logging "(in Python v3.15)") 모듈을 사용해 몇 가지 핵심 작업을 `psycopg.pool` 로거에 기록합니다. 풀의 동작을 디버깅하려면 적어도 그 로거의 `INFO` 작업을 로깅해 볼 수 있습니다.

예를 들어 다음 스크립트는:

```python
import time
import logging
from concurrent.futures import ThreadPoolExecutor, as_completed
from psycopg_pool import ConnectionPool

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)
logging.getLogger("psycopg.pool").setLevel(logging.INFO)

pool = ConnectionPool(min_size=2)
pool.wait()
logging.info("pool ready")

def square(n):
    with pool.connection() as conn:
        time.sleep(1)
        rec = conn.execute("SELECT %s * %s", (n, n)).fetchone()
        logging.info(f"The square of {n} is {rec[0]}.")

with ThreadPoolExecutor(max_workers=4) as executor:
    futures = [executor.submit(square, n) for n in range(4)]
    for future in as_completed(futures):
        future.result()
```

다음과 같은 내용을 출력할 수 있습니다.

```text
2023-09-20 11:02:39,718 INFO psycopg.pool: waiting for pool 'pool-1' initialization
2023-09-20 11:02:39,720 INFO psycopg.pool: adding new connection to the pool
2023-09-20 11:02:39,720 INFO psycopg.pool: adding new connection to the pool
2023-09-20 11:02:39,720 INFO psycopg.pool: pool 'pool-1' is ready to use
2023-09-20 11:02:39,720 INFO root: pool ready
2023-09-20 11:02:39,721 INFO psycopg.pool: connection requested from 'pool-1'
2023-09-20 11:02:39,721 INFO psycopg.pool: connection given by 'pool-1'
2023-09-20 11:02:39,721 INFO psycopg.pool: connection requested from 'pool-1'
2023-09-20 11:02:39,721 INFO psycopg.pool: connection given by 'pool-1'
2023-09-20 11:02:39,721 INFO psycopg.pool: connection requested from 'pool-1'
2023-09-20 11:02:39,722 INFO psycopg.pool: connection requested from 'pool-1'
2023-09-20 11:02:40,724 INFO root: The square of 0 is 0.
2023-09-20 11:02:40,724 INFO root: The square of 1 is 1.
2023-09-20 11:02:40,725 INFO psycopg.pool: returning connection to 'pool-1'
2023-09-20 11:02:40,725 INFO psycopg.pool: connection given by 'pool-1'
2023-09-20 11:02:40,725 INFO psycopg.pool: returning connection to 'pool-1'
2023-09-20 11:02:40,726 INFO psycopg.pool: connection given by 'pool-1'
2023-09-20 11:02:41,728 INFO root: The square of 3 is 9.
2023-09-20 11:02:41,729 INFO root: The square of 2 is 4.
2023-09-20 11:02:41,729 INFO psycopg.pool: returning connection to 'pool-1'
2023-09-20 11:02:41,730 INFO psycopg.pool: returning connection to 'pool-1'
```

생성되는 메시지가 버전 사이에 바뀌지 않으리라고 의존하지 마세요. 안정적인 인터페이스가 아닙니다.

## 풀 통계

풀은 [`get_stats()`](../api/pool.md#psycopg_pool.ConnectionPool.get_stats "psycopg_pool.ConnectionPool.get_stats")나 [`pop_stats()`](../api/pool.md#psycopg_pool.ConnectionPool.pop_stats "psycopg_pool.ConnectionPool.pop_stats") 메서드로 사용량에 대한 정보를 반환할 수 있습니다. 두 메서드는 같은 값을 반환하지만, 후자는 사용한 뒤 카운터를 초기화합니다. 이 값은 [Graphite](https://graphiteapp.org/)나 [Prometheus](https://prometheus.io/) 같은 모니터링 시스템으로 보낼 수 있습니다.

다음 값이 제공되어야 하지만, 이를 엄격한 인터페이스로 여기지 마세요. 앞으로 바뀔 수 있습니다. 값이 0인 키는 반환되지 않을 수 있습니다.

| 지표 | 의미 |
| --- | --- |
| `pool_min` | [`min_size`](../api/pool.md#psycopg_pool.ConnectionPool.min_size "psycopg_pool.ConnectionPool.min_size")의 현재 값 |
| `pool_max` | [`max_size`](../api/pool.md#psycopg_pool.ConnectionPool.max_size "psycopg_pool.ConnectionPool.max_size")의 현재 값 |
| `pool_size` | 풀이 현재 관리하는 연결 수(풀에 있는 것, 클라이언트에 제공된 것, 준비 중인 것) |
| `pool_available` | 현재 풀에서 유휴 상태인 연결 수 |
| `requests_waiting` | 현재 연결을 받기 위해 큐에서 기다리는 요청 수 |
| `usage_ms` | 풀 밖에서 연결이 사용된 총 시간 |
| `requests_num` | 풀에 요청된 연결 수 |
| `requests_queued` | 풀에서 연결을 즉시 사용할 수 없어 큐에 들어간 요청 수 |
| `requests_wait_ms` | 기다린 클라이언트가 큐에서 보낸 총 시간 |
| `requests_errors` | 오류로 끝난 연결 요청 수(타임아웃, 큐가 가득 참 등) |
| `returns_bad` | 잘못된 상태로 풀에 반환된 연결 수 |
| `connections_num` | 풀이 서버에 시도한 연결 횟수 |
| `connections_ms` | 서버와 연결을 맺는 데 쓴 총 시간 |
| `connections_errors` | 실패한 연결 시도 횟수 |
| `connections_lost` | [`check()`](../api/pool.md#psycopg_pool.ConnectionPool.check "psycopg_pool.ConnectionPool.check")나 `check` 콜백이 끊어진 것으로 확인한 연결 수 |

## SQLAlchemy와 통합하기

버전 3.3에 추가.

Psycopg의 커넥션 풀과 함께 [SQLAlchemy](https://sqlalchemy.org)를 사용하려면, 풀의 [`getconn`](../api/pool.md#psycopg_pool.ConnectionPool.getconn "psycopg_pool.ConnectionPool.getconn")을 `creator` 함수로 사용해 SQLAlchemy의 [NullPool](https://docs.sqlalchemy.org/en/20/core/pooling.html#sqlalchemy.pool.NullPool) 기능을 쓰면 됩니다. 하지만 SQLAlchemy는 연결에서 [`close()`](../api/connections.md#psycopg.Connection.close "psycopg.Connection.close")를 호출하면 연결이 풀에 반환되기를 기대하는데, 이는 Psycopg의 기본 동작이 아닙니다.

`psycopg_pool` 버전 3.3부터 풀의 `close_returns` 매개변수로 이 동작을 바꿀 수 있습니다. `close()`가 호출될 때 연결을 닫는 대신 풀에 반환하게 합니다.

예를 들어 비동기 애플리케이션의 초기화는 다음과 같은 모습일 수 있습니다.

```python
import psycopg_pool
import sqlalchemy.pool
import sqlalchemy.ext.asyncio

db_url = "postgresql://postgres:postgres@hostname:port/database"

async def main():
    # Create and open a Psycopg pool
    pgpool = psycopg_pool.AsyncConnectionPool(
        conninfo=db_url, open=False, close_returns=True
    )
    await pgpool.open()

    # Create a SQLAlchemy engine using the pool just created
    engine = sqlalchemy.ext.asyncio.create_async_engine(
        url="postgresql+psycopg://",
        poolclass=sqlalchemy.pool.NullPool,
        async_creator=pgpool.getconn,
    )

    # Use the `engine` in the rest of your application.
    await run_my_app(engine)

if __name__ == "__main__":
    asyncio.run(main())
```

3.3보다 오래된 `psycopg_pool` 버전으로 Psycopg 풀을 SQLAlchemy와 통합하려면, [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection")이나 [`AsyncConnection`](../api/connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection") 클래스의 서브클래스를 만들고 `close()` 메서드를 다음과 비슷한 구현으로 재정의해야 합니다.

```python
class MyAsyncConnection(psycopg.AsyncConnection):
    # If you need to subclass a sync connection, just drop the
    # 'async' and 'await' keywords from this example.
    async def close(self) -> None:
        if pool := getattr(self, "_pool", None):
            # Connection currently checked out from the pool.
            # Instead of closing it, return it to the pool.
            await pool.putconn(self)
        else:
            # Connection not part of any pool, or currently into the pool.
            # Close the connection for real.
            await super().close()
```

이 메서드를 구현한 연결을 사용하면 풀 생성자에 `close_returns`를 지정할 필요 없이 `connection_class`만 지정하면 됩니다. 위 예제는 다음과 같이 수정됩니다.

```python
pgpool = psycopg_pool.AsyncConnectionPool(
    conninfo=db_url, open=False, connection_class=MyAsyncConnection
)
```
