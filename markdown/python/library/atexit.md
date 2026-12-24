<!-- 원문: https://docs.python.org/3.15/library/atexit.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `atexit` — 종료 처리기

---

`atexit` 모듈은 *종료 처리기(exit handlers)*를 등록하고 등록 해제하는 함수를 정의합니다. 종료 처리기는 “종료 시에”, 즉 정상적인 프로그램 종료 시에(예를 들어, [`sys.exit()`](sys.md#sys.exit "sys.exit")가 호출되거나 메인 모듈의 실행이 완료될 때), 또는 더 일반적으로 [인터프리터 종료](../glossary.md#term-interpreter-shutdown) 시에 자동으로 실행되는 함수입니다.

종료 시에, 등록된 모든 종료 처리기는 등록된 순서의 *역순*으로 호출됩니다. `A`, `B`, `C`를 등록하면, 인터프리터 종료 시에 `C`, `B`, `A` 순서로 실행됩니다. 저수준 모듈은 보통 고수준 모듈보다 먼저 임포트되므로 나중에 정리되어야 한다고 가정합니다.

종료 처리기를 실행하는 동안 예외가 발생하면, ([`SystemExit`](../builtins/exceptions.md#SystemExit "SystemExit")가 발생하지 않는 한) 트레이스백이 인쇄되고 예외 정보가 저장됩니다. 모든 종료 처리기가 실행될 기회를 가진 후에, 마지막으로 발생한 예외가 다시 발생합니다.

여러 인터프리터를 사용하는 프로그램에서, 각 인터프리터는 자신의 종료 처리기 스택을 가지며, 이는 그 인터프리터가 종료할 때 (예를 들어, [`concurrent.interpreters.Interpreter.close()`](concurrent.interpreters.md#concurrent.interpreters.Interpreter.close "concurrent.interpreters.Interpreter.close")나 C API [`Py_EndInterpreter()`](https://docs.python.org/3.15/c-api/subinterpreters.html#c.Py_EndInterpreter "Py_EndInterpreter")로) 실행됩니다. 이 모듈의 등록 함수는 호출된 인터프리터에만 영향을 줍니다.

**참고:** 파이썬이 처리하지 않는 시그널로 프로그램이 죽거나, 파이썬의 치명적인 내부 에러가 감지되거나, [`os._exit()`](os.md#os._exit "os._exit")가 호출되면 종료 처리기는 호출되지 않습니다.

**참고:** 정리 함수 안에서 함수를 등록하거나 등록 해제하는 것의 효과는 정의되지 않습니다.

경고

종료 처리기를 작성할 때, 특히 C API 확장에서는, 여러분이 정리한 후에도 다른 종료 처리기가 임의의 파이썬 코드를 실행할 수 있음을 명심하세요. 그런 코드는 충돌하지 않고, 성공하거나 예외로 실패해야 합니다.

버전 3.12에서 변경: 종료 처리기에서 새 스레드를 시작하거나 [`os.fork()`](os.md#os.fork "os.fork")로 새 프로세스를 만들려고 하면 이제 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다. 이전에는, 내부 [`threading`](threading.md#module-threading "threading: Thread-based parallelism.") 루틴이나 새 프로세스가 스레드 상태를 사용하려고 하는 동안 메인 파이썬 런타임 스레드가 그 상태를 해제하는 경쟁 조건이 생길 수 있었고, 이는 깔끔한 종료가 아니라 충돌로 이어질 수 있었습니다.

버전 3.7에서 변경: 서브 인터프리터와 함께 사용될 때, 등록된 함수는 등록된 인터프리터에 지역적입니다.

**atexit.register(*func*, args*, *kwargs*)**
  *func*를 종료 처리기로 등록합니다. *func*에 전달할 선택적 인자는 [`register()`](#atexit.register "atexit.register")에 인자로 전달해야 합니다. 같은 함수와 인자를 두 번 이상 등록할 수 있습니다.

  이 함수는 *func* 을 반환하므로 데코레이터로 사용할 수 있습니다.

**atexit.unregister(*func*)**
  종료 처리기 목록에서 *func*를 제거합니다. *func*가 이전에 등록되지 않았으면 [`unregister()`](#atexit.unregister "atexit.unregister")는 조용히 아무 일도 하지 않습니다. *func*가 두 번 이상 등록되었으면, `atexit` 호출 스택에 있는 그 함수의 모든 등장이 제거됩니다. 등록 해제 중에 내부적으로 동등 비교(`==`)가 사용되므로, 함수 참조의 아이덴티티가 일치할 필요는 없습니다.

더 보기

**모듈 [`readline`](readline.md#module-readline "readline: GNU readline support for Python.")**
  [`readline`](readline.md#module-readline "readline: GNU readline support for Python.") 히스토리 파일을 읽고 쓰는 `atexit`의 유용한 예.

## `atexit` 예제

다음의 간단한 예제는, 모듈이 임포트 될 때 파일에서 카운터를 읽고 프로그램이 종료할 때 프로그램의 명시적인 호출에 의존하지 않고 카운터의 변경된 값을 자동으로 저장하는 방법을 보여줍니다.:

```python
try:
    with open('counterfile') as infile:
        _count = int(infile.read())
except FileNotFoundError:
    _count = 0

def incrcounter(n):
    global _count
    _count = _count + n

def savecounter():
    with open('counterfile', 'w') as outfile:
        outfile.write('%d' % _count)

import atexit

atexit.register(savecounter)
```

위치 및 키워드 인자가 등록된 함수가 호출될 때 전달되도록 [`register()`](#atexit.register "atexit.register") 에 전달할 수 있습니다:

```python
def goodbye(name, adjective):
    print('Goodbye %s, it was %s to meet you.' % (name, adjective))

import atexit

atexit.register(goodbye, 'Donny', 'nice')
# or:
atexit.register(goodbye, adjective='nice', name='Donny')
```

[데코레이터](../glossary.md#term-decorator) 로 사용하기:

```python
import atexit

@atexit.register
def goodbye():
    print('You are now leaving the Python sector.')
```

이 방법은 인자 없이 호출할 수 있는 함수에서만 작동합니다.
