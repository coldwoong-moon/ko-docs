<!-- 원문: https://docs.python.org/3.15/library/concurrent.interpreters.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `concurrent.interpreters` — 같은 프로세스의 여러 인터프리터

버전 3.14에 추가.

**소스 코드:** [Lib/concurrent/interpreters](https://github.com/python/cpython/tree/3.15/Lib/concurrent/interpreters)

---

`concurrent.interpreters` 모듈은 저수준 `_interpreters` 모듈 위에 고수준 인터페이스를 구성합니다.

이 모듈은 주로 인터프리터(“서브 인터프리터”라고도 합니다)를 관리하고 그 안에서 무언가를 실행하기 위한 기본 API를 제공하기 위한 것입니다. 실행은 대부분 (현재 스레드에서) 인터프리터로 전환하고 그 실행 컨텍스트에서 함수를 호출하는 것입니다.

동시성에 있어서, 인터프리터 자체(그리고 이 모듈)는 격리 이상의 것을 거의 제공하지 않으며, 격리는 그 자체로는 유용하지 않습니다. 실제 동시성은 [`스레드`](threading.md#module-threading "threading: Thread-based parallelism.")를 통해 별도로 사용할 수 있습니다. [아래](#interp-concurrency)를 참조하세요.

더 보기

**[`InterpreterPoolExecutor`](concurrent.futures.md#concurrent.futures.InterpreterPoolExecutor "concurrent.futures.InterpreterPoolExecutor")**
  스레드와 인터프리터를 친숙한 인터페이스로 결합합니다.

**[확장 모듈 격리하기](../howto/isolating-extensions.md#isolating-extensions-howto)**
  여러 인터프리터를 지원하도록 확장 모듈을 갱신하는 방법.

[**PEP 554**](https://peps.python.org/pep-0554/)

[**PEP 734**](https://peps.python.org/pep-0734/)

[**PEP 684**](https://peps.python.org/pep-0684/)

[가용성](intro.md#availability): not WASI.

이 모듈은 웹어셈블리에서 작동하지 않거나 제공되지 않습니다. 자세한 내용은 [웹어셈블리 플랫폼](intro.md#wasm-availability)을 참조하세요.

## 핵심 세부 사항

더 자세히 살펴보기 전에, 여러 인터프리터를 사용할 때 염두에 두어야 할 몇 가지 세부 사항이 있습니다:

- 기본적으로 [격리됨](#interp-isolation)
- 묵시적인 스레드가 없음
- 아직 모든 PyPI 패키지가 여러 인터프리터에서의 사용을 지원하는 것은 아님

## 소개

“인터프리터”는 사실상 파이썬 런타임의 실행 컨텍스트입니다. 런타임이 프로그램을 실행하는 데 필요한 모든 상태를 포함합니다. 여기에는 임포트 상태와 내장 객체 같은 것이 포함됩니다. (각 스레드에는, 메인 스레드만 있는 경우라도, 현재 인터프리터 외에 현재 예외와 바이트코드 평가 루프에 관련된 몇 가지 추가 런타임 상태가 있습니다.)

인터프리터의 개념과 기능은 버전 2.2부터 파이썬의 일부였지만, 이 기능은 C-API를 통해서만 사용할 수 있었고 잘 알려지지 않았으며, [격리](#interp-isolation)는 버전 3.12까지 상대적으로 불완전했습니다.

### 여러 인터프리터와 격리

파이썬 구현은 같은 프로세스에서 여러 인터프리터를 사용하는 것을 지원할 수 있습니다. CPython은 이를 지원합니다. 각 인터프리터는 사실상 다른 인터프리터와 격리됩니다 (신중하게 관리되는 소수의 프로세스 전역 예외가 있습니다).

이러한 격리는 주로 프로그램의 서로 다른 논리적 구성 요소들이 상호 작용하는 방식을 신중하게 제어하려는 경우에, 그 구성 요소들을 강하게 분리하는 데 유용합니다.

참고

같은 프로세스 내에서는 메모리 접근에 대한 제한이 거의 없으므로, 같은 프로세스에 있는 인터프리터들은 기술적으로 결코 서로 엄격하게 격리될 수 없습니다. 파이썬 런타임은 격리를 위해 최선을 다하지만, 확장 모듈은 이를 쉽게 위반할 수 있습니다. 따라서, 서로의 데이터에 접근해서는 안 되는 보안에 민감한 상황에서는 여러 인터프리터를 사용하지 마십시오.

### 인터프리터에서 실행하기

다른 인터프리터에서 실행하는 것은 현재 스레드에서 그 인터프리터로 전환한 다음 어떤 함수를 호출하는 것입니다. 런타임은 현재 인터프리터의 상태를 사용하여 함수를 실행합니다. `concurrent.interpreters` 모듈은 전환 후 호출 연산뿐만 아니라 인터프리터를 만들고 관리하기 위한 기본 API를 제공합니다.

이 연산을 위해 다른 스레드가 자동으로 시작되지는 않습니다. 하지만 이를 위한 [도우미](#interp-call-in-thread)가 있습니다. 인터프리터에서 내장 [`exec()`](../builtins/functions.md#exec "exec")를 호출하기 위한 또 다른 전용 도우미도 있습니다.

[`exec()`](../builtins/functions.md#exec "exec")(또는 [`eval()`](../builtins/functions.md#eval "eval"))이 인터프리터에서 호출되면, 인터프리터의 `__main__` 모듈을 “globals” 이름 공간으로 사용하여 실행됩니다. 어떤 모듈과도 연결되지 않은 함수도 마찬가지입니다. 이는 명령줄에서 호출된 스크립트가 `__main__` 모듈에서 실행되는 것과 같습니다.

### 동시성과 병렬성

앞서 언급했듯이, 인터프리터는 그 자체로는 동시성을 제공하지 않습니다. 인터프리터는 엄밀히 말해 런타임이 *현재 스레드에서* 사용할 격리된 실행 컨텍스트를 나타냅니다. 이러한 격리 때문에 프로세스와 비슷하지만, 스레드처럼 프로세스 내부의 효율성을 여전히 누립니다.

그렇기는 하지만, 인터프리터는 자연스럽게 특정한 형태의 동시성을 지원합니다. 그 격리에는 강력한 부수 효과가 있습니다. async나 스레드와는 다른 동시성 접근 방식을 가능하게 합니다. 이는 CSP나 액터 모델과 비슷한 동시성 모델로, 비교적 추론하기 쉬운 모델입니다.

Stackless 방식으로 인터프리터들 사이를 오가며, 단일 스레드에서 이 동시성 모델을 활용할 수 있습니다. 하지만 이 모델은 인터프리터를 여러 스레드와 결합할 때 더 유용합니다. 이는 대부분 새 스레드를 시작하고, 그곳에서 다른 인터프리터로 전환하여 원하는 것을 실행하는 것입니다.

파이썬의 각 실제 스레드는, 메인 스레드에서만 실행 중이더라도, 자체 *현재* 실행 컨텍스트를 갖습니다. 여러 스레드가 같은 인터프리터를 사용할 수도 있고 서로 다른 인터프리터를 사용할 수도 있습니다.

높은 수준에서 보면, 스레드와 인터프리터의 조합을 선택적으로 공유하는 스레드라고 생각할 수 있습니다.

중요한 이점으로, 인터프리터는 [GIL](../glossary.md#term-GIL)을 공유하지 않을 만큼 충분히 격리되어 있으므로, 스레드를 여러 인터프리터와 결합하면 완전한 다중 코어 병렬성이 가능합니다. (이는 파이썬 3.12부터 그러했습니다.)

### 인터프리터 간의 통신

실제로, 여러 인터프리터는 그들 사이에서 통신할 방법이 있을 때만 유용합니다. 이는 보통 어떤 형태의 메시지 전달을 수반하지만, 신중하게 관리되는 방식으로 데이터를 공유하는 것을 의미할 수도 있습니다.

이를 염두에 두고, `concurrent.interpreters` 모듈은 [`create_queue()`](#concurrent.interpreters.create_queue "concurrent.interpreters.create_queue")를 통해 사용할 수 있는 [`queue.Queue`](queue.md#queue.Queue "queue.Queue") 구현을 제공합니다.

### 객체 “공유하기”

인터프리터 간에 실제로 공유되는 모든 데이터는 [GIL](../glossary.md#term-GIL)이 제공하는 스레드 안전을 잃습니다. 확장 모듈에서는 이를 다루기 위한 다양한 옵션이 있습니다. 하지만 파이썬 코드에서는, 스레드 안전이 없다는 것은 몇 가지 예외를 제외하고는 객체를 실제로 공유할 수 없다는 뜻입니다. 대신, 사본을 만들어야 하며, 이는 가변 객체가 동기화된 상태로 유지되지 않는다는 뜻입니다.

기본적으로, 대부분의 객체는 다른 인터프리터로 전달될 때 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")로 복사됩니다. 거의 모든 불변 내장 객체는 직접 공유되거나 효율적으로 복사됩니다. 예를 들면:

- [`None`](../builtins/constants.md#None "None")
- [`bool`](../builtins/functions.md#bool "bool") ([`True`](../builtins/constants.md#True "True")와 [`False`](../builtins/constants.md#False "False"))
- [`bytes`](../builtins/stdtypes.md#bytes "bytes")
- [`str`](../builtins/stdtypes.md#str "str")
- [`int`](../builtins/functions.md#int "int")
- [`float`](../builtins/functions.md#float "float")
- [`tuple`](../builtins/stdtypes.md#tuple "tuple") (비슷하게 지원되는 객체들의)

인터프리터 간에 가변 데이터를 실제로 공유하는 소수의 파이썬 형이 있습니다:

- [`memoryview`](../builtins/stdtypes.md#memoryview "memoryview")
- [`Queue`](#concurrent.interpreters.Queue "concurrent.interpreters.Queue")

## 레퍼런스

이 모듈은 다음 함수를 정의합니다:

**concurrent.interpreters.list_all()**
  기존 인터프리터마다 하나씩, [`Interpreter`](#concurrent.interpreters.Interpreter "concurrent.interpreters.Interpreter") 객체의 [`list`](../builtins/stdtypes.md#list "list")를 반환합니다.

**concurrent.interpreters.get_current()**
  현재 실행 중인 인터프리터의 [`Interpreter`](#concurrent.interpreters.Interpreter "concurrent.interpreters.Interpreter") 객체를 반환합니다.

**concurrent.interpreters.get_main()**
  메인 인터프리터의 [`Interpreter`](#concurrent.interpreters.Interpreter "concurrent.interpreters.Interpreter") 객체를 반환합니다. 이는 런타임이 [REPL](../glossary.md#term-REPL)이나 명령줄에서 주어진 스크립트를 실행하기 위해 만든 인터프리터입니다. 보통 유일한 인터프리터입니다.

**concurrent.interpreters.create()**
  새로운 (유휴 상태의) 파이썬 인터프리터를 초기화하고 그 [`Interpreter`](#concurrent.interpreters.Interpreter "concurrent.interpreters.Interpreter") 객체를 반환합니다.

**concurrent.interpreters.create_queue(*maxsize=0*)**
  새로운 인터프리터 간 큐를 초기화하고 그 [`Queue`](#concurrent.interpreters.Queue "concurrent.interpreters.Queue") 객체를 반환합니다.

  *maxsize*는 큐에 넣을 수 있는 항목 수의 상한을 설정하는 정수입니다. 이 크기에 도달하면, 큐 항목이 소비될 때까지 삽입이 블록 됩니다. *maxsize*가 0보다 작거나 같으면, 큐 크기는 무한합니다.

### Interpreter 객체

**class concurrent.interpreters.Interpreter(*id*)**
  현재 프로세스의 단일 인터프리터.

  일반적으로, [`Interpreter`](#concurrent.interpreters.Interpreter "concurrent.interpreters.Interpreter")를 직접 호출해서는 안 됩니다. 대신, [`create()`](#concurrent.interpreters.create "concurrent.interpreters.create")나 다른 모듈 함수 중 하나를 사용하십시오.

  **id**
    (읽기 전용)

    하부 인터프리터의 ID.

  **whence**
    (읽기 전용)

    인터프리터가 어디에서 왔는지를 설명하는 문자열.

  **is_running()**
    인터프리터가 현재 `__main__` 모듈에서 코드를 실행하고 있으면 `True`를, 그렇지 않으면 `False`를 반환합니다.

  **close()**
    인터프리터를 파이널라이즈하고 파괴합니다.

  **prepare_main(*ns=None*, *kwargs*)**
    인터프리터의 `__main__` 모듈에 객체를 연결합니다.

    일부 객체는 실제로 공유되고 일부는 효율적으로 복사되지만, 대부분은 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")을 통해 복사됩니다. [객체 “공유하기”](#interp-object-sharing)을 참조하세요.

  **exec(*code*, */*)**
    주어진 소스 코드를 인터프리터에서 (현재 스레드에서) 실행합니다.

  **call(*callable*, */*, args*, *kwargs*)**
    주어진 함수를 인터프리터에서 (현재 스레드에서) 실행한 결과를 반환합니다.

  **call_in_thread(*callable*, */*, args*, *kwargs*)**
    주어진 함수를 인터프리터에서 (새 스레드에서) 실행합니다.

### 예외

**exception concurrent.interpreters.InterpreterError**
  이 예외는 [`Exception`](../builtins/exceptions.md#Exception "Exception")의 서브 클래스이며, 인터프리터 관련 에러가 발생할 때 발생합니다.

**exception concurrent.interpreters.InterpreterNotFoundError**
  이 예외는 [`InterpreterError`](#concurrent.interpreters.InterpreterError "concurrent.interpreters.InterpreterError")의 서브 클래스이며, 대상 인터프리터가 더는 존재하지 않을 때 발생합니다.

**exception concurrent.interpreters.ExecutionFailed**
  이 예외는 [`InterpreterError`](#concurrent.interpreters.InterpreterError "concurrent.interpreters.InterpreterError")의 서브 클래스이며, 실행 중인 코드가 잡히지 않은 예외를 발생시켰을 때 발생합니다.

  **excinfo**
    다른 인터프리터에서 발생한 예외의 기본적인 스냅샷.

**exception concurrent.interpreters.NotShareableError**
  이 예외는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")의 서브 클래스이며, 객체를 다른 인터프리터로 보낼 수 없을 때 발생합니다.

### 인터프리터 간에 통신하기

**class concurrent.interpreters.Queue(*id*)**
  저수준 인터프리터 간 큐를 감싸는 래퍼로, [`task_done()`](queue.md#queue.Queue.task_done "queue.Queue.task_done"), [`join()`](queue.md#queue.Queue.join "queue.Queue.join"), [`shutdown()`](queue.md#queue.Queue.shutdown "queue.Queue.shutdown")을 제외한 [`queue.Queue`](queue.md#queue.Queue "queue.Queue")의 모든 메서드를 구현합니다. 하부 큐는 [`create_queue()`](#concurrent.interpreters.create_queue "concurrent.interpreters.create_queue")를 통해서만 만들 수 있습니다.

  일부 객체는 실제로 공유되고 일부는 효율적으로 복사되지만, 대부분은 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")을 통해 복사됩니다. [객체 “공유하기”](#interp-object-sharing)을 참조하세요.

  **id**
    (읽기 전용)

    큐의 ID.

  **qsize()**
    큐에 있는 항목 수를 돌려줍니다.

  **empty()**
    큐가 비어 있다면 `True` 를, 그렇지 않으면 `False` 를 반환합니다.

  **full()**
    큐가 가득 차면 `True`를, 그렇지 않으면 `False`를 반환합니다.

  **put(*obj*, *block=True*, *timeout=None*)**
    *obj*를 큐에 넣습니다. 선택적 인자 *block*이 참이고 *timeout*이 `None`(기본값)이면, 필요하면 빈 슬롯이 확보될 때까지 블록 합니다. *timeout*이 양수이면, 최대 *timeout* 초 동안 블록 하고 그 시간 내에 빈 슬롯이 확보되지 않으면 [`QueueFull`](#concurrent.interpreters.QueueFull "concurrent.interpreters.QueueFull") 예외를 발생시킵니다. 그렇지 않으면(*block*이 거짓), 빈 슬롯을 즉시 사용할 수 있으면 큐에 객체를 넣고, 그렇지 않으면 `QueueFull` 예외를 발생시킵니다 (이 경우 *timeout*은 무시됩니다).

  **put_nowait(*obj*)**
    `put(obj, block=False)`와 동등합니다.

  **get(*block=True*, *timeout=None*)**
    큐에서 객체를 제거하고 반환합니다. 선택적 인자 *block*이 참이고 *timeout*이 `None`(기본값)이면, 필요하면 객체를 사용할 수 있을 때까지 블록 합니다. *timeout*이 양수이면, 최대 *timeout* 초 동안 블록 하고 그 시간 내에 객체를 사용할 수 없으면 [`QueueEmpty`](#concurrent.interpreters.QueueEmpty "concurrent.interpreters.QueueEmpty") 예외를 발생시킵니다. 그렇지 않으면(*block*이 거짓), 즉시 사용할 수 있는 객체가 있으면 반환하고, 그렇지 않으면 `QueueEmpty` 예외를 발생시킵니다 (이 경우 *timeout*은 무시됩니다).

  **get_nowait()**
    `get(block=False)`와 동등합니다.

**exception concurrent.interpreters.QueueEmpty**
  이 예외는 [`queue.Empty`](queue.md#queue.Empty "queue.Empty")의 서브 클래스이며, 큐가 비어 있을 때 [`Queue.get()`](#concurrent.interpreters.Queue.get "concurrent.interpreters.Queue.get")과 [`Queue.get_nowait()`](#concurrent.interpreters.Queue.get_nowait "concurrent.interpreters.Queue.get_nowait")에서 발생합니다.

**exception concurrent.interpreters.QueueFull**
  이 예외는 [`queue.Full`](queue.md#queue.Full "queue.Full")의 서브 클래스이며, 큐가 가득 찼을 때 [`Queue.put()`](#concurrent.interpreters.Queue.put "concurrent.interpreters.Queue.put")과 [`Queue.put_nowait()`](#concurrent.interpreters.Queue.put_nowait "concurrent.interpreters.Queue.put_nowait")에서 발생합니다.

## 기본 사용법

인터프리터를 만들고 그 안에서 코드를 실행하기:

```python
from concurrent import interpreters

interp = interpreters.create()

# Run in the current OS thread.

interp.exec('print("spam!")')

interp.exec("""if True:
    print('spam!')
    """)

from textwrap import dedent
interp.exec(dedent("""
    print('spam!')
    """))

def run(arg):
    return arg

res = interp.call(run, 'spam!')
print(res)

def run():
    print('spam!')

interp.call(run)

# Run in new OS thread.

t = interp.call_in_thread(run)
t.join()
```

큐를 사용하여 인터프리터 간에 통신하기:

```python
from concurrent import interpreters

interp = interpreters.create()
queue = interpreters.create_queue()

def worker(queue):
    queue.put('spam!')

t = interp.call_in_thread(worker, queue)
print(queue.get())
t.join()
```
