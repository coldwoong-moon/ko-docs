<!-- 원문: https://docs.python.org/3.15/library/asyncio-threading.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# asyncio와 자유 스레드 파이썬

asyncio는 이벤트 루프를 스케줄러로 사용하여 태스크 간에 전환함으로써 비 블로킹 I/O 연산을 허용하고 매우 효율적인 동시성을 가능하게 합니다. 이는 I/O 병목 사용 사례에서 더 나은 성능으로 이어집니다. 또한 CPU 병목 작업을 스레드나 프로세스 풀로 떠넘길 수 있지만, 이는 CPython의 [전역 인터프리터 록](../glossary.md#term-global-interpreter-lock)에 의해 여전히 제한됩니다.

하지만 [자유 스레드 파이썬](../howto/free-threading-python.md#freethreading-python-howto)에서는 GIL이 비활성화되어 파이썬이 진정한 다중 스레드 코드를 실행할 수 있습니다. 이는 asyncio가 이제 GIL이 부과하는 제한 없이 여러 CPU 코어를 활용할 수 있음을 의미합니다.

파이썬 3.14부터 asyncio는 자유 스레드 파이썬을 일급으로 지원하며, asyncio 구현은 다중 스레드 환경에서 안전하게 사용할 수 있습니다.

하나의 코어에 있는 단일 이벤트 루프는 많은 연결을 동시에 처리할 수 있지만, 각 연결을 처리하기 위해 실행되는 파이썬 코드는 여전히 순차적으로 실행됩니다. 요청에 요청당 적지 않은 양의 계산이 수반되면, 그 처리가 병목이 되고 단일 코어로는 더는 감당할 수 없습니다. 바로 이럴 때 asyncio와 스레드를 결합하는 것이 가장 유용합니다: 스레드마다 이벤트 루프를 실행함으로써, 서로 다른 요청의 처리가 여러 CPU 코어에 걸쳐 병렬로 실행될 수 있습니다. asyncio 응용 프로그램에서 블로킹 코드나 CPU 병목 코드를 실행해야 할 때도 유용합니다.

더 보기

[Scaling asyncio on Free-Threaded Python](https://labs.quansight.org/blog/scaling-asyncio-on-free-threaded-python), 자유 스레드 파이썬에서 asyncio를 안전하고 효율적으로 만드는 내부 변경 사항을 그에 따른 개선의 벤치마크와 함께 설명하는 Kumar Aditya의 블로그 게시물.

## 스레드 안전 고려 사항

asyncio는 자유 스레드 파이썬 환경에서 스레드 안전하도록 설계되었지만, asyncio를 스레드와 함께 사용할 때 염두에 두어야 할 몇 가지 고려 사항이 있습니다:

1. **이벤트 루프**: 각 스레드는 스레드 간에 공유되지 않는 자체 이벤트 루프를 가져야 합니다. 이렇게 하면 이벤트 루프가 다른 스레드의 간섭 없이 자신의 태스크와 콜백을 관리할 수 있습니다.
2. **태스크 관리**: 한 스레드에서 만들어진 태스크와 퓨처를 다른 스레드에서 await 하거나 조작해서는 안 됩니다.
3. **스레드 안전 API**: 여러 스레드에서 asyncio와 상호 작용할 때는, 다른 스레드에서 이벤트 루프로 코루틴을 제출하는 [`asyncio.run_coroutine_threadsafe()`](asyncio-task.md#asyncio.run_coroutine_threadsafe "asyncio.run_coroutine_threadsafe")와 같이 asyncio가 제공하는 스레드 안전 API를 사용하는 것이 중요합니다. 다른 스레드에서 콜백을 호출해야 하면, [`loop.call_soon_threadsafe()`](asyncio-eventloop.md#asyncio.loop.call_soon_threadsafe "asyncio.loop.call_soon_threadsafe")를 사용하여 안전하게 예약할 수 있습니다.
4. **동기화**: asyncio가 제공하는 동기화 프리미티브([`asyncio.Lock`](asyncio-sync.md#asyncio.Lock "asyncio.Lock")과 [`asyncio.Event`](asyncio-sync.md#asyncio.Event "asyncio.Event") 등)는 스레드 간에 사용하도록 설계되지 않았습니다. 스레드 간에 동기화해야 하면, 대신 [`threading`](threading.md#module-threading "threading: Thread-based parallelism.") 모듈의 동기화 프리미티브를 사용해야 합니다.

## 스레드와 함께 asyncio 사용하기

asyncio는 스레드마다 하나의 이벤트 루프를 실행하는 것을 지원하며, 이를 통해 자유 스레드 파이썬 환경에서 여러 CPU 코어를 활용할 수 있습니다. 각 스레드는 자체 이벤트 루프를 실행할 수 있으며, 태스크는 그 루프들에 독립적으로 예약될 수 있습니다.

다음은 스레드와 함께 asyncio를 사용하는 방법의 예입니다:

```python
import asyncio
import threading

async def worker(name: str) -> None:
    print(f"Worker {name} starting")
    await asyncio.sleep(1)
    print(f"Worker {name} done")

def run_loop(name: str) -> None:
    asyncio.run(worker(name))

threads = [
    threading.Thread(target=run_loop, args=(f"T{i}",))
    for i in range(4)
]
for t in threads:
    t.start()
for t in threads:
    t.join()
```

이 예제에서, 각 스레드는 [`asyncio.run()`](asyncio-runner.md#asyncio.run "asyncio.run")으로 자체 이벤트 루프를 만들고 그 위에서 코루틴을 실행합니다. 스레드는 동시에 실행되며, 자유 스레드 빌드에서는 별도의 CPU 코어에서 병렬로 실행될 수 있습니다.

## 스레드 간 생산자/소비자

일반(asyncio가 아닌) 스레드가 다른 스레드에서 실행 중인 asyncio 이벤트 루프에 작업을 넘겨야 하면, 단일 이벤트 루프 안에서만 안전한 [`asyncio.Queue`](asyncio-queue.md#asyncio.Queue "asyncio.Queue") 대신 [`queue.Queue`](queue.md#queue.Queue "queue.Queue")와 같은 스레드 안전 프리미티브를 사용하세요.:

```python
import asyncio
import queue
import threading

def producer(q: queue.Queue[int]) -> None:
    for i in range(5):
        print(f"Producing {i}")
        q.put(i)
    q.shutdown()

async def consumer(q: queue.Queue[int]) -> None:
    while True:
        try:
            item = q.get_nowait()
        except queue.Empty:
            await asyncio.sleep(0.1)
            continue
        except queue.ShutDown:
            break
        print(f"Consumed {item}")
        await asyncio.sleep(item)

q: queue.Queue[int] = queue.Queue()
consumer_thread = threading.Thread(
    target=lambda: asyncio.run(consumer(q))
)
consumer_thread.start()
producer(q)
consumer_thread.join()
```

생산자는 메인 스레드에서 실행되고 소비자는 자체 스레드의 이벤트 루프 안에서 실행되지만, 둘은 `queue.Queue`를 통해 안전하게 통신합니다. 큐가 비어 있으면 소비자는 잠시 잠들었다가 다시 시도합니다. 생산자가 작업을 마치면 [`shutdown()`](queue.md#queue.Queue.shutdown "queue.Queue.shutdown")을 호출하고, 이는 이후의 [`get_nowait()`](queue.md#queue.Queue.get_nowait "queue.Queue.get_nowait") 호출이 [`queue.ShutDown`](queue.md#queue.ShutDown "queue.ShutDown")을 발생시키게 하여 소비자가 깔끔하게 종료할 수 있습니다.
