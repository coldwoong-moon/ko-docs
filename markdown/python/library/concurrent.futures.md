<!-- 원문: https://docs.python.org/3.15/library/concurrent.futures.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `concurrent.futures` — 병렬 작업 실행하기

버전 3.2에 추가.

**소스 코드:** [Lib/concurrent/futures/thread.py](https://github.com/python/cpython/tree/3.15/Lib/concurrent/futures/thread.py), [Lib/concurrent/futures/process.py](https://github.com/python/cpython/tree/3.15/Lib/concurrent/futures/process.py), [Lib/concurrent/futures/interpreter.py](https://github.com/python/cpython/tree/3.15/Lib/concurrent/futures/interpreter.py)

---

`concurrent.futures` 모듈은 비동기적으로 콜러블을 실행하는 고수준 인터페이스를 제공합니다.

비동기 실행은 [`ThreadPoolExecutor`](#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor")나 [`InterpreterPoolExecutor`](#concurrent.futures.InterpreterPoolExecutor "concurrent.futures.InterpreterPoolExecutor")를 사용하여 스레드로 수행하거나, [`ProcessPoolExecutor`](#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor")를 사용하여 별도의 프로세스로 수행할 수 있습니다. 각각은 추상 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 클래스로 정의된 같은 인터페이스를 구현합니다.

[`concurrent.futures.Future`](#concurrent.futures.Future "concurrent.futures.Future")를 [`asyncio.Future`](asyncio-future.md#asyncio.Future "asyncio.Future")와 혼동해서는 안 됩니다. 후자는 [`asyncio`](asyncio.md#module-asyncio "asyncio: Asynchronous I/O.") 태스크와 코루틴에서 사용하도록 설계되었습니다. 둘의 자세한 비교는 [asyncio의 Future](asyncio-future.md) 설명서를 참조하세요.

[가용성](intro.md#availability): not WASI.

이 모듈은 웹어셈블리에서 작동하지 않거나 제공되지 않습니다. 자세한 내용은 [웹어셈블리 플랫폼](intro.md#wasm-availability)을 참조하세요.

## Executor 객체

**class concurrent.futures.Executor**
  비동기적으로 호출을 실행하는 메서드를 제공하는 추상 클래스입니다. 직접 사용해서는 안 되며, 구체적인 하위 클래스를 통해 사용해야 합니다.

  **submit(*fn*, */*, args*, *kwargs*)**
    콜러블 *fn* 이 `fn(*args, **kwargs)` 처럼 실행되도록 예약하고, 콜러블 객체의 실행을 나타내는 [`Future`](#concurrent.futures.Future "concurrent.futures.Future") 객체를 반환합니다.

    ```python
    with ThreadPoolExecutor(max_workers=1) as executor:
        future = executor.submit(pow, 323, 1235)
        print(future.result())
    ```

  **map(*fn*, iterables*, *timeout=None*, *chunksize=1*, *buffersize=None*)**
    [`map(fn, *iterables)`](../builtins/functions.md#map "map") 과 비슷하지만, 다음과 같은 차이가 있습니다:

    - 아직 결과가 산출되지 않은 제출된 태스크의 수를 제한하기 위해 *buffersize*가 지정되지 않는 한, *iterables*는 느긋하게가 아니라 즉시 수집됩니다. 버퍼가 가득 차면, 버퍼에서 결과가 산출될 때까지 *iterables*에 대한 이터레이션이 일시 중지됩니다.
    - *fn* 는 비동기적으로 실행되며 *fn* 에 대한 여러 호출이 동시에 이루어질 수 있습니다.

    반환된 이터레이터는 [`__next__()`](../builtins/stdtypes.md#iterator.__next__ "iterator.__next__") 가 호출되었을 때, [`Executor.map()`](#concurrent.futures.Executor.map "concurrent.futures.Executor.map") 에 대한 최초 호출에서 *timeout* 초 후에도 결과를 사용할 수 없는 경우 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError") 를 발생시킵니다. *timeout* 은 int 또는 float가 될 수 있습니다. *timeout* 이 지정되지 않았거나 `None` 인 경우, 대기 시간에는 제한이 없습니다.

    *fn* 호출이 예외를 일으키면, 값을 이터레이터에서 꺼낼 때 해당 예외가 발생합니다.

    [`ProcessPoolExecutor`](#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor")를 사용할 때, 이 메서드는 *iterables*를 다수의 덩어리로 잘라서 별도의 태스크로 풀에 제출합니다. 이러한 덩어리의 (대략적인) 크기는 *chunksize*를 양의 정수로 설정하여 지정할 수 있습니다. 매우 긴 이터러블의 경우, *chunksize*에 큰 값을 사용하면 기본 크기인 1에 비해 성능이 크게 향상될 수 있습니다. [`ThreadPoolExecutor`](#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor")와 [`InterpreterPoolExecutor`](#concurrent.futures.InterpreterPoolExecutor "concurrent.futures.InterpreterPoolExecutor")의 경우, *chunksize*는 아무런 효과가 없습니다.

    버전 3.5에서 변경: *chunksize* 매개변수를 추가했습니다.

    버전 3.14에서 변경: *buffersize* 매개변수를 추가했습니다.

  **shutdown(*wait=True*, *, *cancel_futures=False*)**
    현재 계류 중인 퓨처가 실행 완료될 때, 사용 중인 모든 자원을 해제해야 한다는 것을 실행기에 알립니다. 종료(shutdown) 후에 이루어지는 [`Executor.submit()`](#concurrent.futures.Executor.submit "concurrent.futures.Executor.submit") 과 [`Executor.map()`](#concurrent.futures.Executor.map "concurrent.futures.Executor.map") 호출은 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError") 를 발생시킵니다.

    *wait* 가 `True` 면, 계류 중인 모든 퓨처가 실행을 마치고 실행기와 관련된 자원이 해제될 때까지 이 메서드는 돌아오지 않습니다. *wait* 가 `False` 면, 이 메서드는 즉시 돌아오고 실행기와 연관된 자원은 계류 중인 모든 퓨처가 실행을 마칠 때 해제됩니다. *wait* 의 값과 관계없이, 모든 계류 중인 퓨처가 실행을 마칠 때까지 전체 파이썬 프로그램이 종료되지 않습니다.

    *cancel_futures*가 `True`이면, 이 메서드는 실행기가 실행을 시작시키지 않은 계류 중인 모든 퓨처를 취소합니다. *cancel_futures*의 값과 관계없이 완료되었거나 실행 중인 퓨처는 취소되지 않습니다.

    *cancel_futures*와 *wait*가 모두 `True`이면, 이 메서드가 반환하기 전에 실행기가 실행을 시작한 모든 퓨처가 완료됩니다. 나머지 퓨처는 취소됩니다.

    실행기를 [컨텍스트 관리자](../glossary.md#term-context-manager)로 사용하면 이 메서드를 명시적으로 호출할 필요가 없어집니다. 이때 [`with`](../reference/compound_stmts.md#with) 문이 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor")를 종료합니다 (*wait*를 `True`로 설정하여 [`Executor.shutdown()`](#concurrent.futures.Executor.shutdown "concurrent.futures.Executor.shutdown")을 호출한 것처럼 대기합니다):

    ```python
    import shutil
    with ThreadPoolExecutor(max_workers=4) as e:
        e.submit(shutil.copy, 'src1.txt', 'dest1.txt')
        e.submit(shutil.copy, 'src2.txt', 'dest2.txt')
        e.submit(shutil.copy, 'src3.txt', 'dest3.txt')
        e.submit(shutil.copy, 'src4.txt', 'dest4.txt')
    ```

    버전 3.9에서 변경: *cancel_futures* 매개변수를 추가했습니다.

## ThreadPoolExecutor

[`ThreadPoolExecutor`](#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor") 는 스레드 풀을 사용하여 호출을 비동기적으로 실행하는 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 서브 클래스입니다.

[`Future`](#concurrent.futures.Future "concurrent.futures.Future")와 관련된 콜러블 객체가 다른 `Future` 의 결과를 기다릴 때 교착 상태가 발생할 수 있습니다. 예를 들면:

```python
import time
def wait_on_b():
    time.sleep(5)
    print(b.result())  # b 는 a 를 기다리기 때문에 완료되지 않습니다.
    return 5

def wait_on_a():
    time.sleep(5)
    print(a.result())  # a 는 b 를 기다리기 때문에 완료되지 않습니다.
    return 6

executor = ThreadPoolExecutor(max_workers=2)
a = executor.submit(wait_on_b)
b = executor.submit(wait_on_a)
```

그리고:

```python
def wait_on_future():
    f = executor.submit(pow, 5, 2)
    # This will never complete because there is only one worker thread and
    # it is executing this function.
    print(f.result())

executor = ThreadPoolExecutor(max_workers=1)
future = executor.submit(wait_on_future)
# Note: calling future.result() would also cause a deadlock because
# the single worker thread is already waiting for wait_on_future().
```

**class concurrent.futures.ThreadPoolExecutor(*max_workers=None*, *thread_name_prefix=''*, *initializer=None*, *initargs=()*, *ctxkwargs*)**
  최대 *max_workers* 스레드의 풀을 사용하여 호출을 비동기적으로 실행하는 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 서브 클래스.

  `ThreadPoolExecutor`의 큐에 넣은 모든 스레드는 인터프리터가 종료되기 전에 조인됩니다. 이를 수행하는 종료 처리기는 `atexit`를 사용하여 추가된 모든 종료 처리기보다 *먼저* 실행된다는 점에 유의하세요. 이는 스레드가 정상적으로 종료되도록 신호를 보내려면 메인 스레드의 예외를 잡아서 처리해야 함을 의미합니다. 이러한 이유로, `ThreadPoolExecutor`를 오래 실행되는 태스크에 사용하지 않는 것이 좋습니다.

  *initializer* 는 각 작업자 스레드의 시작 부분에서 호출되는 선택적 콜러블입니다; *initargs* 는 initializer에 전달되는 인자들의 튜플입니다. *initializer* 가 예외를 발생시키는 경우, 현재 계류 중인 모든 작업과 풀에 추가로 작업을 제출하려는 시도는 [`BrokenThreadPool`](#concurrent.futures.thread.BrokenThreadPool "concurrent.futures.thread.BrokenThreadPool") 을 발생시킵니다.

  *ctxkwargs*는 [`prepare_context()`](#concurrent.futures.ThreadPoolExecutor.prepare_context "concurrent.futures.ThreadPoolExecutor.prepare_context")에 전달되는 추가 키워드 인자의 매핑이며, 작업자 실행 컨텍스트를 사용자 정의할 수 있게 합니다.

  **classmethod prepare_context(*initializer*, *initargs*)**
    풀 기반 실행기에서 작업자 인스턴스를 만드는 데 필요한 컨텍스트를 설정합니다 (예를 들어, 스레드나 인터프리터와 같은 동시성 환경에서).

    버전 3.14에 추가.

  버전 3.5에서 변경: *max_workers* 가 `None` 이거나 주어지지 않았다면, 기본값으로 기계의 프로세서 수에 `5` 를 곱한 값을 사용합니다. [`ThreadPoolExecutor`](#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor") 가 CPU 작업보다는 I/O를 동시에 진행하는데 자주 쓰이고, 작업자의 수가 [`ProcessPoolExecutor`](#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor") 보다 많아야 한다고 가정하고 있습니다.

  버전 3.6에서 변경: 디버깅 편의를 위해 사용자가 풀이 만드는 작업자 스레드의 [`threading.Thread`](threading.md#threading.Thread "threading.Thread") 이름을 제어 할 수 있도록, *thread_name_prefix* 매개 변수를 추가했습니다.

  버전 3.7에서 변경: *initializer* 및 *initargs* 인자가 추가되었습니다.

  버전 3.8에서 변경: *max_workers*의 기본값은 `min(32, os.cpu_count() + 4)`로 변경됩니다. 이 기본값은 I/O 병목 작업을 위해 최소 5개의 작업자를 유지합니다. GIL을 반납하는 CPU 병목 작업을 위해 최대 32개의 CPU 코어를 사용합니다. 또한 많은 코어를 가진 시스템에서 매우 큰 자원을 묵시적으로 사용하는 것을 방지합니다.

  ThreadPoolExecutor는 이제 *max_workers* 작업자 스레드를 시작하기 전에 유휴 작업자 스레드를 재사용합니다.

  버전 3.13에서 변경: *max_workers*의 기본값이 `min(32, (os.process_cpu_count() or 1) + 4)`로 변경되었습니다.

  버전 3.14에서 변경: [`prepare_context()`](#concurrent.futures.ThreadPoolExecutor.prepare_context "concurrent.futures.ThreadPoolExecutor.prepare_context") 클래스 메서드에 추가 인자를 전달하기 위한 *ctxkwargs*가 추가되었습니다.

### ThreadPoolExecutor 예제

```python
import concurrent.futures
import urllib.request

URLS = ['http://www.foxnews.com/',
        'http://www.cnn.com/',
        'http://europe.wsj.com/',
        'http://www.bbc.co.uk/',
        'http://nonexistent-subdomain.python.org/']

# 페이지 하나를 가져오고 URL 과 내용을 보고합니다
def load_url(url, timeout):
    with urllib.request.urlopen(url, timeout=timeout) as conn:
        return conn.read()

# with 문을 사용하여 스레드가 즉시 정리되도록 할 수 있습니다
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
    # 로드 작업을 시작하고 각 퓨처의 해당 URL을 기록합니다
    future_to_url = {executor.submit(load_url, url, 60): url for url in URLS}
    for future in concurrent.futures.as_completed(future_to_url):
        url = future_to_url[future]
        try:
            data = future.result()
        except Exception as exc:
            print('%r generated an exception: %s' % (url, exc))
        else:
            print('%r page is %d bytes' % (url, len(data)))
```

## InterpreterPoolExecutor

버전 3.14에 추가.

[`InterpreterPoolExecutor`](#concurrent.futures.InterpreterPoolExecutor "concurrent.futures.InterpreterPoolExecutor") 클래스는 인터프리터의 풀을 사용하여 호출을 비동기적으로 실행합니다. [`ThreadPoolExecutor`](#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor")의 서브 클래스이며, 이는 각 작업자가 자체 스레드에서 실행됨을 의미합니다. 여기서 차이점은 각 작업자가 자체 인터프리터를 갖고, 그 인터프리터를 사용하여 각 태스크를 실행한다는 것입니다.

스레드만 사용하는 대신 인터프리터를 사용할 때의 가장 큰 이점은 진정한 다중 코어 병렬 처리입니다. 각 인터프리터에는 자체 [전역 인터프리터 록](../glossary.md#term-global-interpreter-lock)이 있으므로, 한 인터프리터에서 실행되는 코드는 한 CPU 코어에서 실행될 수 있고, 다른 인터프리터의 코드는 다른 코어에서 블록되지 않고 실행됩니다.

단점은 여러 인터프리터에서 사용할 동시성 코드를 작성하는 데 추가적인 노력이 필요할 수 있다는 것입니다. 하지만, 이는 인터프리터가 상호 작용하는 방법과 시기에 대해 신중하게 생각하고, 인터프리터 간에 어떤 데이터가 공유되는지 명시하도록 강제하기 때문입니다. 그 결과로 진정한 다중 코어 병렬 처리를 포함하여, 추가적인 노력을 상쇄하는 데 도움이 되는 여러 이점이 생깁니다. 예를 들어, 이런 방식으로 작성된 코드는 동시성에 대해 추론하기 더 쉽게 만들 수 있습니다. 또 다른 주요 이점은 경쟁 조건과 같은, 스레드 사용의 큰 골칫거리 몇 가지를 다루지 않아도 된다는 것입니다.

각 작업자의 인터프리터는 다른 모든 인터프리터와 격리됩니다. “격리”란 각 인터프리터가 자체 런타임 상태를 갖고 완전히 독립적으로 작동한다는 것을 의미합니다. 예를 들어, 한 인터프리터에서 [`sys.stdout`](sys.md#sys.stdout "sys.stdout")을 리디렉션해도, 다른 인터프리터에는 자동으로 리디렉션되지 않습니다. 한 인터프리터에서 모듈을 임포트 해도, 다른 인터프리터에서 자동으로 임포트 되지 않습니다. 모듈이 필요한 인터프리터에서 따로 임포트 해야 합니다. 사실, 인터프리터에서 임포트 된 각 모듈은 [`sys`](sys.md#module-sys "sys: Access system-specific parameters and functions."), [`builtins`](builtins.md#module-builtins "builtins: The module that provides the built-in namespace."), 심지어 `__main__`을 포함하여, 다른 인터프리터의 같은 모듈과 완전히 별개의 객체입니다.

격리는 가변 객체나 다른 데이터를 둘 이상의 인터프리터가 동시에 사용할 수 없음을 의미합니다. 이는 사실상 인터프리터가 이러한 객체나 데이터를 실제로 공유할 수 없다는 것을 의미합니다. 대신, 각 인터프리터는 자체 사본을 가져야 하며, 사본 간의 모든 변경 사항을 수동으로 동기화해야 합니다. 내장 싱글톤, 문자열, 불변 객체의 튜플과 같은 불변 객체와 데이터에는 이러한 제한이 없습니다.

인터프리터 간의 통신과 동기화는 [**PEP 734**](https://peps.python.org/pep-0734/)에서 제안된 것과 같은 전용 도구를 사용하는 것이 가장 효과적입니다. 덜 효율적인 한 가지 대안은 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")로 직렬화한 다음 공유 [`소켓`](socket.md#module-socket "socket: Low-level networking interface.")이나 [`파이프`](os.md#os.pipe "os.pipe")를 통해 바이트를 보내는 것입니다.

**class concurrent.futures.InterpreterPoolExecutor(*max_workers=None*, *thread_name_prefix=''*, *initializer=None*, *initargs=()*)**
  최대 *max_workers*개의 스레드 풀을 사용하여 호출을 비동기적으로 실행하는 [`ThreadPoolExecutor`](#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor") 서브 클래스. 각 스레드는 자체 인터프리터에서 태스크를 실행합니다. 작업자 인터프리터들은 서로 격리되어 있으며, 이는 각각 자체 런타임 상태를 갖고 가변 객체나 다른 데이터를 공유할 수 없음을 의미합니다. 각 인터프리터에는 자체 [전역 인터프리터 록](../glossary.md#term-global-interpreter-lock)이 있으며, 이는 이 실행기로 실행되는 코드가 진정한 다중 코어 병렬 처리를 갖는다는 것을 의미합니다.

  선택적 *initializer*와 *initargs* 인자는 `ThreadPoolExecutor`에서와 같은 의미입니다: 각 작업자가 만들어질 때 initializer가 실행됩니다. 다만 이 경우에는 작업자의 인터프리터에서 실행됩니다. 실행기는 작업자의 인터프리터로 보낼 때 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")을 사용하여 *initializer*와 *initargs*를 직렬화합니다.

  참고

  실행기는 *initializer*에서 발생한 잡히지 않은 예외를 [`ExecutionFailed`](concurrent.interpreters.md#concurrent.interpreters.ExecutionFailed "concurrent.interpreters.ExecutionFailed")로 대체할 수 있습니다.

  부모인 [`ThreadPoolExecutor`](#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor")의 다른 주의 사항이 여기에도 적용됩니다.

[`submit()`](#concurrent.futures.Executor.submit "concurrent.futures.Executor.submit")과 [`map()`](#concurrent.futures.Executor.map "concurrent.futures.Executor.map")은 정상적으로 작동합니다. 다만 작업자가 콜러블과 인자를 자신의 인터프리터로 보낼 때 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")을 사용하여 직렬화합니다. 마찬가지로 작업자는 반환 값을 돌려보낼 때 직렬화합니다.

작업자의 현재 태스크가 잡히지 않은 예외를 발생시키면, 작업자는 항상 예외를 있는 그대로 보존하려고 시도합니다. 성공하면 `__cause__`도 원래 예외의 요약이 포함된 해당 [`ExecutionFailed`](concurrent.interpreters.md#concurrent.interpreters.ExecutionFailed "concurrent.interpreters.ExecutionFailed") 인스턴스로 설정합니다. 작업자가 원래 예외를 있는 그대로 보존할 수 없는 드문 경우에는 대신 해당 `ExecutionFailed` 인스턴스를 직접 보존합니다.

## ProcessPoolExecutor

[`ProcessPoolExecutor`](#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor") 클래스는 프로세스 풀을 사용하여 호출을 비동기적으로 실행하는 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 서브 클래스입니다. `ProcessPoolExecutor` 는 [`multiprocessing`](multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.") 모듈을 사용합니다. [전역 인터프리터 록](../glossary.md#term-global-interpreter-lock) 을 피할 수 있도록 하지만, 오직 피클 가능한 객체만 실행되고 반환될 수 있음을 의미합니다.

`__main__` 모듈은 작업자 서브 프로세스가 임포트 할 수 있어야 합니다. 즉, [`ProcessPoolExecutor`](#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor") 는 대화형 인터프리터에서 작동하지 않습니다.

[`ProcessPoolExecutor`](#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor") 에 제출된 콜러블에서 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 나 [`Future`](#concurrent.futures.Future "concurrent.futures.Future") 메서드를 호출하면 교착 상태가 발생합니다.

[`ProcessPoolExecutor`](#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor")에서 [`submit()`](#concurrent.futures.Executor.submit "concurrent.futures.Executor.submit")과 [`map()`](#concurrent.futures.Executor.map "concurrent.futures.Executor.map")을 사용할 때는 [`multiprocessing.Process`](multiprocessing.md#multiprocessing.Process "multiprocessing.Process")에서와 같이 함수와 인자가 피클 가능해야 한다는 제한이 적용된다는 점에 유의하세요. REPL에서 정의된 함수나 람다가 작동할 것으로 기대해서는 안 됩니다.

**class concurrent.futures.ProcessPoolExecutor(*max_workers=None*, *mp_context=None*, *initializer=None*, *initargs=()*, *max_tasks_per_child=None*)**
  최대 *max_workers* 프로세스의 풀을 사용하여 호출을 비동기적으로 실행하는 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 서브 클래스. *max_workers* 가 `None` 이거나 주어지지 않았다면, [`os.process_cpu_count()`](os.md#os.process_cpu_count "os.process_cpu_count")를 기본값으로 사용합니다. *max_workers* 가 `0` 보다 작거나 같으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 가 발생합니다. 윈도우에서, *max_workers*는 `61`보다 작거나 같아야 합니다. 그렇지 않으면 `ValueError`가 발생합니다. *max_workers*가 `None` 이면, 더 많은 프로세서를 사용할 수 있다 할지라도 선택된 기본값은 최대 `61`이 될 것입니다. *mp_context* 는 [`multiprocessing`](multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.") 컨텍스트이거나 `None`일 수 있습니다. 작업자들을 만드는데 사용될 것입니다. *mp_context* 가 `None` 이거나 주어지지 않으면 기본 `multiprocessing` 컨텍스트가 사용됩니다. [컨텍스트 및 시작 방법](multiprocessing.md#multiprocessing-start-methods)을 참조하세요.

  *initializer* 는 각 작업자 프로세스의 시작 부분에서 호출되는 선택적 콜러블입니다; *initargs* 는 initializer에 전달되는 인자들의 튜플입니다. *initializer* 가 예외를 발생시키는 경우, 현재 계류 중인 모든 작업과 풀에 추가로 작업을 제출하려는 시도는 [`BrokenProcessPool`](#concurrent.futures.process.BrokenProcessPool "concurrent.futures.process.BrokenProcessPool") 을 발생시킵니다.

  *max_tasks_per_child*는 단일 프로세스가 종료되고 새 작업자 프로세스로 교체되기 전에 실행할 수 있는 최대 태스크 수를 지정하는 선택적 인자입니다. 기본적으로 *max_tasks_per_child*는 `None`이며, 이는 작업자 프로세스가 풀만큼 오래 살아있음을 의미합니다. 최댓값이 지정되면, *mp_context* 매개변수가 없을 때 기본적으로 “spawn” 다중 처리 시작 방법이 사용됩니다. 이 기능은 “fork” 시작 방법과 호환되지 않습니다.

  버전 3.3에서 변경: 작업자 프로세스 중 하나가 갑자기 종료되면, [`BrokenProcessPool`](#concurrent.futures.process.BrokenProcessPool "concurrent.futures.process.BrokenProcessPool") 오류가 발생합니다. 이전에는, 동작이 정의되지 않았지만, 실행기나 그 퓨처에 대한 연산이 종종 멈추거나 교착 상태에 빠졌습니다.

  버전 3.7에서 변경: *mp_context* 인자가 추가되어 사용자가 풀에서 만드는 작업자 프로세스의 시작 방법을 제어 할 수 있습니다.

  *initializer* 및 *initargs* 인자가 추가되었습니다.

  버전 3.11에서 변경: *max_tasks_per_child* 인자가 추가되어 사용자가 풀에 있는 작업자의 수명을 제어 할 수 있습니다.

  버전 3.12에서 변경: POSIX 시스템에서, 애플리케이션에 여러 스레드가 있고 [`multiprocessing`](multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.") 컨텍스트가 `"fork"` 시작 방법을 사용하면, 작업자를 생성하기 위해 내부적으로 호출되는 [`os.fork()`](os.md#os.fork "os.fork") 함수가 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")을 발생시킬 수 있습니다. 다른 시작 방법을 사용하도록 구성된 *mp_context*를 전달하세요. 자세한 설명은 `os.fork()` 설명서를 참조하세요.

  버전 3.13에서 변경: *max_workers*는 기본적으로 [`os.cpu_count()`](os.md#os.cpu_count "os.cpu_count") 대신 [`os.process_cpu_count()`](os.md#os.process_cpu_count "os.process_cpu_count")를 사용합니다.

  버전 3.14에서 변경: 기본 프로세스 시작 방법([컨텍스트 및 시작 방법](multiprocessing.md#multiprocessing-start-methods)를 참조하세요)이 *fork*에서 다른 것으로 변경되었습니다. [`ProcessPoolExecutor`](#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor")에 *fork* 시작 방법이 필요하면 `mp_context=multiprocessing.get_context("fork")`를 명시적으로 전달해야 합니다.

  버전 3.15에서 변경: 태스크가 큐에 남아 있는 동안 작업자 프로세스가 *max_tasks_per_child* 제한에 도달하여 종료된 후 실행기가 멈출 수 있는 교착 상태([gh-115634](https://github.com/python/cpython/issues/115634))를 수정했습니다.

  **terminate_workers()**
    살아있는 모든 작업자 프로세스에 대해 [`Process.terminate`](multiprocessing.md#multiprocessing.Process.terminate "multiprocessing.Process.terminate")를 호출하여 즉시 종료하려고 시도합니다. 내부적으로, 실행기와 연관된 다른 모든 자원이 해제되도록 [`Executor.shutdown()`](#concurrent.futures.Executor.shutdown "concurrent.futures.Executor.shutdown")도 호출합니다.

    이 메서드를 호출한 후 호출자는 더는 실행기에 태스크를 제출해서는 안 됩니다.

    버전 3.14에 추가.

  **kill_workers()**
    살아있는 모든 작업자 프로세스에 대해 [`Process.kill`](multiprocessing.md#multiprocessing.Process.kill "multiprocessing.Process.kill")을 호출하여 즉시 강제 종료하려고 시도합니다. 내부적으로, 실행기와 연관된 다른 모든 자원이 해제되도록 [`Executor.shutdown()`](#concurrent.futures.Executor.shutdown "concurrent.futures.Executor.shutdown")도 호출합니다.

    이 메서드를 호출한 후 호출자는 더는 실행기에 태스크를 제출해서는 안 됩니다.

    버전 3.14에 추가.

### ProcessPoolExecutor 예제

```python
import concurrent.futures
import math

PRIMES = [
    112272535095293,
    112582705942171,
    112272535095293,
    115280095190773,
    115797848077099,
    1099726899285419]

def is_prime(n):
    if n < 2:
        return False
    if n == 2:
        return True
    if n % 2 == 0:
        return False

    sqrt_n = int(math.floor(math.sqrt(n)))
    for i in range(3, sqrt_n + 1, 2):
        if n % i == 0:
            return False
    return True

def main():
    with concurrent.futures.ProcessPoolExecutor() as executor:
        for number, prime in zip(PRIMES, executor.map(is_prime, PRIMES)):
            print('%d is prime: %s' % (number, prime))

if __name__ == '__main__':
    main()
```

## Future 객체

[`Future`](#concurrent.futures.Future "concurrent.futures.Future") 클래스는 콜러블 객체의 비동기 실행을 캡슐화합니다. `Future` 인스턴스는 [`Executor.submit()`](#concurrent.futures.Executor.submit "concurrent.futures.Executor.submit") 에 의해 생성됩니다.

**class concurrent.futures.Future**
  콜러블 객체의 비동기 실행을 캡슐화합니다. [`Future`](#concurrent.futures.Future "concurrent.futures.Future") 인스턴스는 [`Executor.submit()`](#concurrent.futures.Executor.submit "concurrent.futures.Executor.submit") 에 의해 생성되며 테스트를 제외하고는 직접 생성되어서는 안 됩니다.

  **cancel()**
    호출을 취소하려고 시도합니다. 호출이 현재 실행 중이거나 실행 종료했고 취소할 수 없는 경우 메서드는 `False` 를 반환하고, 그렇지 않으면 호출이 취소되고 메서드는 `True` 를 반환합니다.

  **cancelled()**
    호출이 성공적으로 취소되었으면 `True` 를 반환합니다.

  **running()**
    호출이 현재 실행 중이고 취소할 수 없는 경우 `True` 를 반환합니다.

  **done()**
    호출이 성공적으로 취소되었거나 실행이 완료되었으면 `True` 를 반환합니다.

  **result(*timeout=None*)**
    호출이 반환한 값을 돌려줍니다. 호출이 아직 완료되지 않는 경우, 이 메서드는 *timeout* 초까지 대기합니다. *timeout* 초 내에 호출이 완료되지 않으면 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError") 가 발생합니다. *timeout* 은 int 또는 float가 될 수 있습니다. *timeout* 이 지정되지 않았거나 `None` 인 경우, 대기 시간에는 제한이 없습니다.

    완료하기 전에 퓨처가 취소되면 [`CancelledError`](#concurrent.futures.CancelledError "concurrent.futures.CancelledError") 가 발생합니다.

    호출이 예외를 일으키는 경우, 이 메서드는 같은 예외를 발생시킵니다.

  **exception(*timeout=None*)**
    호출이 일으킨 예외를 돌려줍니다. 호출이 아직 완료되지 않는 경우, 이 메서드는 *timeout* 초까지 대기합니다. *timeout* 초 내에 호출이 완료되지 않으면 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError") 가 발생합니다. *timeout* 은 int 또는 float가 될 수 있습니다. *timeout* 이 지정되지 않았거나 `None` 인 경우, 대기 시간에는 제한이 없습니다.

    완료하기 전에 퓨처가 취소되면 [`CancelledError`](#concurrent.futures.CancelledError "concurrent.futures.CancelledError") 가 발생합니다.

    호출이 예외 없이 완료되면, `None` 이 반환됩니다.

  **add_done_callback(*fn*)**
    콜러블 *fn* 을 퓨처에 연결합니다. *fn* 은 퓨처가 취소되거나 실행이 종료될 때 퓨처를 유일한 인자로 호출됩니다.

    추가된 콜러블은 추가된 순서대로 호출되며, 항상 콜러블을 추가한 프로세스에 속하는 스레드에서 호출됩니다. 콜러블이 [`Exception`](../builtins/exceptions.md#Exception "Exception") 서브 클래스를 발생시키면, 로그 되고 무시됩니다. 콜러블이 [`BaseException`](../builtins/exceptions.md#BaseException "BaseException") 서브 클래스를 발생시키면, 동작은 정의되지 않습니다.

    퓨처가 이미 완료되었거나 취소된 경우 *fn* 이 즉시 호출됩니다.

  다음 [`Future`](#concurrent.futures.Future "concurrent.futures.Future") 메서드는 단위 테스트와 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 의 구현을 위한 것입니다.

  **set_running_or_notify_cancel()**
    이 메서드는 [`Future`](#concurrent.futures.Future "concurrent.futures.Future")와 관련된 작업을 실행하기 전에 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 구현에 의해서만 호출되거나 단위 테스트에서만 호출되어야 합니다.

    메서드가 `False` 를 반환하면, [`Future`](#concurrent.futures.Future "concurrent.futures.Future") 가 취소된 것입니다. 즉 [`Future.cancel()`](#concurrent.futures.Future.cancel "concurrent.futures.Future.cancel") 이 호출되었고 `True`를 반환했습니다. `Future` 완료를 기다리는 (즉, [`as_completed()`](#concurrent.futures.as_completed "concurrent.futures.as_completed") 또는 [`wait()`](#concurrent.futures.wait "concurrent.futures.wait")를 통해) 모든 스레드는 깨어납니다.

    메서드가 `True` 를 반환하면, [`Future`](#concurrent.futures.Future "concurrent.futures.Future") 가 취소되지 않았고 실행 상태로 진입했습니다. 즉 [`Future.running()`](#concurrent.futures.Future.running "concurrent.futures.Future.running") 을 호출하면 `True` 가 반환됩니다.

    이 메서드는 한 번만 호출 할 수 있으며, [`Future.set_result()`](#concurrent.futures.Future.set_result "concurrent.futures.Future.set_result") 또는 [`Future.set_exception()`](#concurrent.futures.Future.set_exception "concurrent.futures.Future.set_exception") 이 호출 된 후에는 호출할 수 없습니다.

  **set_result(*result*)**
    [`Future`](#concurrent.futures.Future "concurrent.futures.Future")와 관련된 작업 결과를 *result* 로 설정합니다.

    이 메서드는 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 구현과 단위 테스트에서만 사용해야 합니다.

    버전 3.8에서 변경: 이 메서드는 [`Future`](#concurrent.futures.Future "concurrent.futures.Future")가 이미 완료되었으면 [`concurrent.futures.InvalidStateError`](#concurrent.futures.InvalidStateError "concurrent.futures.InvalidStateError")를 발생시킵니다.

  **set_exception(*exception*)**
    [`Future`](#concurrent.futures.Future "concurrent.futures.Future")와 관련된 작업 결과를 [`Exception`](../builtins/exceptions.md#Exception "Exception") *exception* 으로 설정합니다.

    이 메서드는 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 구현과 단위 테스트에서만 사용해야 합니다.

    버전 3.8에서 변경: 이 메서드는 [`Future`](#concurrent.futures.Future "concurrent.futures.Future")가 이미 완료되었으면 [`concurrent.futures.InvalidStateError`](#concurrent.futures.InvalidStateError "concurrent.futures.InvalidStateError")를 발생시킵니다.

## 모듈 함수

**concurrent.futures.wait(*fs*, *timeout=None*, *return_when=ALL_COMPLETED*)**
  *fs* 로 주어진 여러 (서로 다른 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 인스턴스가 만든 것들도 가능합니다) [`Future`](#concurrent.futures.Future "concurrent.futures.Future") 인스턴스들이 완료할 때까지 기다립니다. *fs* 로 주어진 중복 퓨처는 제거되고 한 번만 반환됩니다. 집합들의 이름있는 2-튜플을 돌려줍니다. `done` 이라는 이름의 첫 번째 집합은 대기가 끝나기 전에 완료된 (끝났거나 취소된) 퓨처를 담고 있습니다. `not_done` 이라는 이름의 두 번째 집합은 완료되지 않은 (계류 중이거나 실행 중인) 퓨처를 담고 있습니다.

  *timeout* 은 반환하기 전에 대기 할 최대 시간(초)을 제어하는 데 사용할 수 있습니다. *timeout* 은 int 또는 float가 될 수 있습니다. *timeout* 이 지정되지 않았거나 `None` 인 경우, 대기 시간에는 제한이 없습니다.

  *return_when* 은, 이 함수가 언제 반환되어야 하는지를 나타냅니다. 다음 상수 중 하나여야 합니다:

  | 상수 | 설명 |
  | --- | --- |
  | **concurrent.futures.FIRST_COMPLETED** | 퓨처가 어느 하나라도 끝나거나 취소될 때 함수가 반환됩니다. |
  | **concurrent.futures.FIRST_EXCEPTION** | 어느 한 퓨처가 예외를 일으켜 완료하면 함수가 반환됩니다. 어떤 퓨처도 예외를 발생시키지 않으면 [`ALL_COMPLETED`](#concurrent.futures.ALL_COMPLETED "concurrent.futures.ALL_COMPLETED")와 같습니다. |
  | **concurrent.futures.ALL_COMPLETED** | 모든 퓨처가 끝나거나 취소되면 함수가 반환됩니다. |

**concurrent.futures.as_completed(*fs*, *timeout=None*)**
  *fs* 로 주어진 여러 (서로 다른 [`Executor`](#concurrent.futures.Executor "concurrent.futures.Executor") 인스턴스가 만든 것들도 가능합니다) 퓨처들이 완료되는 대로 (끝났거나 취소된 퓨처) 일드 하는 [`Future`](#concurrent.futures.Future "concurrent.futures.Future") 인스턴스의 이터레이터를 반환합니다. *fs* 에 중복된 퓨처가 들어있으면 한 번만 반환됩니다. [`as_completed()`](#concurrent.futures.as_completed "concurrent.futures.as_completed") 가 호출되기 전에 완료한 모든 퓨처들이 먼저 일드 됩니다. 반환된 이터레이터는, [`__next__()`](../builtins/stdtypes.md#iterator.__next__ "iterator.__next__") 가 호출되고, `as_completed()` 호출 시점으로부터 *timeout* 초 후에 결과를 얻을 수 없는 경우 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError") 를 발생시킵니다. *timeout* 은 int 또는 float가 될 수 있습니다. *timeout* 이 지정되지 않았거나 `None` 인 경우, 대기 시간에는 제한이 없습니다.

더 보기

**[PEP 3148](https://peps.python.org/pep-3148/) – 퓨처 - 계산을 비동기적으로 실행**
  파이썬 표준 라이브러리에 포함하기 위해, 이 기능을 설명한 제안.

## 예외 클래스

**exception concurrent.futures.CancelledError**
  퓨처가 취소될 때 발생합니다.

**exception concurrent.futures.TimeoutError**
  [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")의 폐지된 별칭, 퓨처 연산이 지정된 시간제한을 초과할 때 발생합니다.

  버전 3.11에서 변경: 이 클래스를 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")의 별칭으로 만들었습니다.

**exception concurrent.futures.BrokenExecutor**
  [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError") 에서 파생됩니다, 이 예외 클래스는 어떤 이유로 실행기가 망가져서 새 작업을 제출하거나 실행할 수 없을 때 발생합니다.

  버전 3.7에 추가.

**exception concurrent.futures.InvalidStateError**
  퓨처에 현재 상태에서 허용되지 않는 연산이 수행될 때 발생합니다.

  버전 3.8에 추가.

**exception concurrent.futures.thread.BrokenThreadPool**
  [`BrokenExecutor`](#concurrent.futures.BrokenExecutor "concurrent.futures.BrokenExecutor") 에서 파생됩니다, 이 예외 클래스는 [`ThreadPoolExecutor`](#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor") 의 작업자 중 하나가 초기화에 실패했을 때 발생합니다.

  버전 3.7에 추가.

**exception concurrent.futures.interpreter.BrokenInterpreterPool**
  [`BrokenThreadPool`](#concurrent.futures.thread.BrokenThreadPool "concurrent.futures.thread.BrokenThreadPool")에서 파생된 이 예외 클래스는 [`InterpreterPoolExecutor`](#concurrent.futures.InterpreterPoolExecutor "concurrent.futures.InterpreterPoolExecutor")의 작업자 중 하나가 초기화에 실패했을 때 발생합니다.

  버전 3.14에 추가.

**exception concurrent.futures.process.BrokenProcessPool**
  [`BrokenExecutor`](#concurrent.futures.BrokenExecutor "concurrent.futures.BrokenExecutor") 에서 파생됩니다 (예전에는 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")), 이 예외 클래스는 [`ProcessPoolExecutor`](#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor") 의 작업자 중 하나가 깨끗하지 못한 방식으로 (예를 들어, 외부에서 강제 종료된 경우) 종료되었을 때 발생합니다.

  버전 3.3에 추가.
