<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/async/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# redis-py를 사용한 비동기 작업

asyncio와 함께 redis-py를 사용하여 논블로킹 방식으로 Redis에 접근하기

`redis-py`는 [`redis.asyncio`](https://redis.readthedocs.io/en/stable/examples/asyncio_examples.html) 네임스페이스에서 asyncio 호환 API를 제공합니다. 이 API는 동기 클라이언트 API를 그대로 반영하므로 대부분의 코드 패턴을 바로 옮길 수 있습니다. 명령을 호출하는 대신 `await`하면 됩니다.

I/O 바운드 워크로드, 비동기 웹 프레임워크([FastAPI](https://redis.io/docs/latest/integrate/fastapi/), [Starlette](https://www.starlette.dev/), [aiohttp](https://docs.aiohttp.org/en/stable/), [Sanic](https://sanic.dev/en/) 등)와의 통합, 또는 단일 프로세스에서 많은 Redis 작업을 동시에 실행해야 하는 경우에는 비동기 클라이언트를 사용하세요. 간단한 스크립트, CPU 바운드 작업, 기존 이벤트 루프가 없는 코드베이스에는 일반적으로 동기 클라이언트가 더 나은 선택입니다.

이 섹션의 다른 페이지에 있는 예제는 동기 클라이언트를 사용하지만, 아래의 [동기 예제 변환하기](#translating-sync-examples)에 있는 규칙을 따르면 모든 예제를 비동기로 변환할 수 있습니다.

## 기본 연결

`redis.asyncio`에서 비동기 클라이언트를 가져오고 각 명령을 `await`하세요.
생성은 동기로 이루어지며 연결을 열지 않습니다. 풀은 명령을 처음 실행할 때 지연 방식으로 연결을 설정합니다. 작업이 끝나면 `aclose()`를 호출하여 기반 소켓을 해제하세요.

```python
import redis.asyncio as redis

async def basic_example():
    r = redis.Redis(host='localhost', port=6379, decode_responses=True)
    await r.set('foo', 'bar')
    value = await r.get('foo')
    print(value)
    # bar
    await r.aclose()

asyncio.run(basic_example())
```

기초: 비동기 클라이언트로 Redis에 연결하고 기본 SET/GET 실행하기

권장 패턴은 클라이언트를 비동기 컨텍스트 관리자로 사용하는 것입니다. 이렇게 하면 예외가 발생하더라도 `aclose()`가 실행됩니다.

```python
async def context_example():
    async with redis.Redis(
        host='localhost', port=6379, decode_responses=True
    ) as r:
        await r.set('foo', 'bar')
        value = await r.get('foo')
        print(value)
        # bar

asyncio.run(context_example())
```

기초: 자동 정리를 위해 비동기 클라이언트를 컨텍스트 관리자로 사용하기

## 연결 풀

프로덕션 환경에서는 연결을 개별적으로 열고 닫는 대신 연결 풀로 연결을 관리해야 합니다.
작동 방식에 대한 자세한 내용은 [연결 풀과 멀티플렉싱](https://redis.io/docs/latest/develop/clients/pools-and-muxing/)을 참고하세요.

`Redis` 클라이언트 인스턴스는 이미 내부적으로 자체 연결 풀을 만들어 관리합니다. 따라서 오래 실행되는 비동기 애플리케이션에서 권장하는 패턴은 시작할 때 클라이언트를 하나 만들고, 요청과 태스크 간에 공유하고, 종료할 때 닫는 것입니다. 요청마다 새 `Redis()`를 만들지 마세요. 그러면 풀링의 의미가 없어지고 호출할 때마다 연결 비용을 치르게 됩니다.

```python
async def shared_client_example():
    # Create one client at startup. It owns its own internal pool,
    # which is sized by max_connections.
    r = redis.Redis(
        host='localhost', port=6379, decode_responses=True,
        max_connections=10,
    )
    try:
        # Share `r` across every request and task for the app's lifetime.
        await r.set('foo', 'bar')
        value = await r.get('foo')
        print(value)
        # bar
    finally:
        # Close the client at shutdown to release pooled connections.
        await r.aclose()

asyncio.run(shared_client_example())
```

기초: 단일 비동기 클라이언트를 만들어 앱 전체에서 공유하기

`max_connections`를 프로세스에서 예상되는 최대 동시 Redis 작업 수에 맞게 조정하세요. 풀이 고갈되었을 때 오류를 발생시키는 대신 블로킹하려면 `BlockingConnectionPool`로 클라이언트를 생성하세요.

!!! note "참고"

    여러 `Redis(connection_pool=...)` 인스턴스 간에 단일 `ConnectionPool`을 공유하지 마세요. 이러한 클라이언트 중 하나를 닫으면 공유 풀도 닫히므로, 이를 사용하는 다른 모든 클라이언트의 연결이 조용히 무효화됩니다. 대신 `Redis` 클라이언트 객체를 공유하세요.

## 명령 await하기

비동기 클라이언트의 모든 명령 메서드는 코루틴을 반환하므로 각 호출을 `await`해야 합니다. `await`를 잊으면 결과 대신 코루틴 객체가 반환되며, 이는 가장 흔히 저지르는 비동기 실수이므로 주의하세요.

각 명령은 코루틴이므로 `asyncio.gather()`를 사용하여 여러 명령을 동시에 실행할 수 있습니다.

```python
async def gather_example():
    async with redis.Redis(
        host='localhost', port=6379, decode_responses=True
    ) as r:
        await r.mset({'a': '1', 'b': '2', 'c': '3'})
        a, b, c = await asyncio.gather(
            r.get('a'),
            r.get('b'),
            r.get('c'),
        )
        print(a, b, c)
        # 1 2 3

asyncio.run(gather_example())
```

asyncio.gather로 여러 Redis 명령을 동시에 실행하기

진행 중인 각 명령은 실행되는 동안 풀의 연결을 하나씩 사용하므로, `max_connections`의 크기를 최대 동시성에 맞게 설정하세요. (대신 `single_connection_client=True`로 클라이언트를 인스턴스화하면 모든 명령이 단일 연결을 통해 순차적으로 처리됩니다.)

## 파이프라인과 트랜잭션

파이프라인과 트랜잭션은 동기 클라이언트에서와 같은 방식으로 작동합니다(개념적 배경은 [파이프라인과 트랜잭션](transpipe.md) 참고). 유일한 차이점은 `async with` 블록 안에서 파이프라인을 만들고 `await pipe.execute()`를 사용한다는 것입니다.

```python
async def pipeline_example():
    async with redis.Redis(
        host='localhost', port=6379, decode_responses=True
    ) as r:
        async with r.pipeline(transaction=True) as pipe:
            pipe.set('a', '1')
            pipe.set('b', '2')
            pipe.get('a')
            pipe.get('b')
            results = await pipe.execute()
            print(results)
            # [True, True, '1', '2']

asyncio.run(pipeline_example())
```

기초: 비동기 파이프라인에서 명령 실행하기

낙관적 잠금을 위한 `WATCH`/`MULTI`/`EXEC`에도 비동기 형식이 있습니다.
`watch()`와 `execute()`는 코루틴이지만, `multi()`는 내부 파이프라인 상태만 전환하므로 동기 방식으로 유지됩니다.

```python
from redis.exceptions import WatchError

async def watch_example():
    async with redis.Redis(
        host='localhost', port=6379, decode_responses=True
    ) as r:
        await r.set('counter', '0')
        async with r.pipeline(transaction=True) as pipe:
            while True:
                try:
                    await pipe.watch('counter')
                    current = int(await pipe.get('counter'))
                    pipe.multi()
                    pipe.set('counter', str(current + 1))
                    await pipe.execute()
                    break
                except WatchError:
                    continue
        print(await r.get('counter'))
        # 1

asyncio.run(watch_example())
```

비동기 파이프라인과 WATCH를 사용한 낙관적 잠금

## Pub/Sub

비동기 pub/sub 객체는 동기 버전과 같은 형태를 따릅니다. `await pubsub.subscribe(...)`를 호출하여 채널을 등록한 다음 `async for message in pubsub.listen():`으로 메시지를 반복 처리하세요. 연결을 해제하려면 `PubSub` 객체를 비동기 컨텍스트 관리자로 사용하거나(`async with r.pubsub() as pubsub:`) `await pubsub.aclose()`를 명시적으로 호출하세요.

```python
async def pubsub_example():
    async with redis.Redis(
        host='localhost', port=6379, decode_responses=True
    ) as r:
        async with r.pubsub() as pubsub:
            await pubsub.subscribe('channel-1')

            async def reader():
                async for message in pubsub.listen():
                    if message['type'] == 'message':
                        print(message['data'])
                        # hello
                        break

            reader_task = asyncio.create_task(reader())
            await asyncio.sleep(0.1)
            await r.publish('channel-1', 'hello')
            await reader_task

asyncio.run(pubsub_example())
```

비동기 pub/sub API로 구독하고 메시지 받기

단일 `PubSub` 객체를 태스크 간에 공유하는 것은 안전하지 않습니다. 메시지를 소비하는 각 태스크에 자체 구독을 할당하세요.

## 클러스터 연결

Redis 클러스터에 비동기로 연결하려면 `redis.asyncio.cluster`에서 `RedisCluster`를 가져오세요. API는 동기 클러스터 클라이언트([Redis 클러스터에 연결하기](connect.md#connect-to-a-redis-cluster) 참고)와 일치하며, 각 명령 앞에 `await`를 붙이면 됩니다.

```python
from redis.asyncio.cluster import RedisCluster

async def cluster_example():
    rc = RedisCluster(host='localhost', port=16379, decode_responses=True)
    await rc.set('foo', 'bar')
    value = await rc.get('foo')
    print(value)
    # bar
    await rc.aclose()

asyncio.run(cluster_example())
```

기초: 비동기 클라이언트로 Redis 클러스터에 연결하기

## 정리와 수명 주기

작업이 끝나면 항상 클라이언트와 풀을 닫으세요.

- 클라이언트의 수명이 단일 범위에 들어맞으면 항상 `async with Redis(...) as r:`을 사용하세요.
- 수명이 더 긴 클라이언트의 경우 `await r.aclose()`를 명시적으로 호출하세요. (이전의 `close()` 메서드는 사용 중단되었습니다.)
- 시작/종료 훅이 있는 프레임워크(예: [FastAPI](https://redis.io/docs/latest/integrate/fastapi/)의 `lifespan`)의 경우, 프로세스를 다시 시작할 때 연결이 누수되지 않도록 시작할 때 클라이언트나 풀을 만들고 종료할 때 닫으세요.

## 취소와 타임아웃

진행 중인 명령은 `asyncio.wait_for()`(또는 Python 3.11 이상에서는 `asyncio.timeout()`)로 감싸서 취소할 수 있습니다. 명령이 실행 도중에 취소되면, `redis-py`는 이후 읽기에서 응답과 요청이 어긋나는 것을 피하기 위해 기반 연결을 끊습니다. 다음 명령은 풀에서 새 연결을 투명하게 가져옵니다.

```python
async def timeout_example():
    async with redis.Redis(
        host='localhost', port=6379, decode_responses=True
    ) as r:
        try:
            # BLPOP blocks waiting for a value, so the timeout reliably fires.
            await asyncio.wait_for(r.blpop('empty-queue'), timeout=0.1)
        except asyncio.TimeoutError:
            print('command canceled')

asyncio.run(timeout_example())
```

Redis 명령에 asyncio 타임아웃 적용하기

`Redis` 클라이언트 인스턴스는 태스크 간에 안전하게 공유할 수 있지만(풀이 동시성을 처리합니다), 파이프라인과 pub/sub 구독처럼 여기서 파생된 상태 저장 객체는 그렇지 않습니다. 각 태스크에 자체 파이프라인이나 `PubSub`을 할당하세요.

## 동기 예제 변환하기

이 가이드의 다른 곳에 있는 동기 예제를 비동기 클라이언트에 맞게 조정하려면 다음 규칙을 적용하세요.

- `import redis`를 `import redis.asyncio as redis`로 바꾸세요.
- 예제를 `async def` 함수로 감싸고 `asyncio.run(...)`으로 호출하세요.
- 모든 명령 호출 앞에 `await`를 추가하세요. (예외: `pipe.set(...)`과 같이 버퍼링되는 파이프라인 명령은 await하지 않습니다. `pipe.watch(...)`, `pipe.multi()` 전에 실행하는 읽기, `pipe.execute()`만 await합니다.)
- `with r.pipeline(...) as pipe:`를 `async with r.pipeline(...) as pipe:`로 바꾸고 `await pipe.execute()`를 사용하세요.
- `r.close()`를 `await r.aclose()`로 바꾸거나 `async with redis.Redis(...) as r:`을 컨텍스트 관리자로 사용하세요.

## 추가 정보

- Read the Docs의 [`redis-py` asyncio 예제](https://redis.readthedocs.io/en/stable/examples/asyncio_examples.html)에서 더 많은 패턴을 다룹니다.
- 동기 클라이언트와 비동기 클라이언트 모두에 적용되는 복원력 패턴은 [오류 처리](error-handling.md)와 [클라이언트 측 지리적 장애 조치](failover.md)를 참고하세요.
