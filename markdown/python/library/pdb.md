<!-- 원문: https://docs.python.org/3.15/library/pdb.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `pdb` — 파이썬 디버거

**소스 코드:** [Lib/pdb.py](https://github.com/python/cpython/tree/3.15/Lib/pdb.py)

---

모듈 `pdb`는 파이썬 프로그램을 위한 대화형 소스 코드 디버거를 정의합니다. (조건부) 중단점 설정, 소스 줄 수준의 단일 단계 실행, 스택 프레임 검사, 소스 코드 목록 표시, 모든 스택 프레임의 컨텍스트에서 임의의 파이썬 코드 평가를 지원합니다. 포스트-모템(post-mortem) 디버깅도 지원하며 프로그램 제어 하에 호출할 수 있습니다.

이 디버거는 확장이 가능합니다 – 디버거는 실제로 [`Pdb`](#pdb.Pdb "pdb.Pdb") 클래스로 정의됩니다. 현재 문서화되어 있진 않지만, 소스를 읽어보시면 쉽게 이해하실 수 있습니다. 확장 인터페이스는 [`bdb`](bdb.md#module-bdb "bdb: Debugger framework.") 와 [`cmd`](cmd.md#module-cmd "cmd: Build line-oriented command interpreters.") 모듈을 활용합니다.

더 보기

**모듈 [`faulthandler`](faulthandler.md#module-faulthandler "faulthandler: Dump the Python traceback.")**
  결함이 있을 때, 시간 초과 후에 또는 사용자 시그널에 파이썬 트레이스백을 명시적으로 덤프하는 데 사용됩니다.

**모듈 [`traceback`](traceback.md#module-traceback "traceback: Print or retrieve a stack traceback.")**
  파이썬 프로그램의 스택 트레이스를 추출, 포맷, 인쇄하기 위한 표준 인터페이스.

디버거로 진입하는 일반적인 사용법은:

```python
import pdb; pdb.set_trace()
```

또는:

```python
breakpoint()
```

위 코드를 디버거로 진입하고 싶은 구간에 추가한 다음, 프로그램을 실행하면 됩니다. 그런 다음 이 문장 뒤에 오는 코드를 단계별로 실행하고, [`continue`](#pdbcommand-continue) 명령을 사용하여 디버거 없이 프로그램을 계속 실행할 수 있습니다.

버전 3.7에서 변경: 내장 [`breakpoint()`](../builtins/functions.md#breakpoint "breakpoint")가, 기본값으로 호출될 때는, `import pdb; pdb.set_trace()`를 대신해서 사용할 수 있습니다.

```python
def double(x):
   breakpoint()
   return x * 2
val = 3
print(f"{val} * 2 is {double(val)}")
```

디버거의 프롬프트는 `(Pdb)`이며, 이는 디버그 모드에 있음을 나타냅니다:

```python
> ...(2)double()
-> breakpoint()
(Pdb) p x
3
(Pdb) continue
3 * 2 is 6
```

버전 3.3에서 변경: [`readline`](readline.md#module-readline "readline: GNU readline support for Python.") 모듈을 통한 탭-완성은 명령과 명령 인자에 사용할 수 있습니다, 예를 들면, 현재 전역 및 지역 이름들은 `p` 명령의 인자로 제공됩니다.

## 명령 줄 인터페이스

명령 줄에서 `pdb`를 호출하여 다른 스크립트를 디버그 할 수도 있습니다. 예를 들어:

```python
python -m pdb [-c command] (-m module | -p pid | pyfile) [args ...]
```

모듈로 호출하는 경우, 디버깅 중인 프로그램이 비정상적으로 종료되면 pdb는 자동으로 포스트-모템(post-mortem) 디버깅을 시작합니다. 포스트-모템 디버깅이 끝나면 (또는 프로그램이 정상적으로 종료되면), pdb는 프로그램을 재시작합니다. 자동 재시작은 중단점과 같은 pdb의 상태를 유지하고 대부분의 경우 프로그램 종료 시 디버거를 종료하는 것보다 유용합니다.

**-c, --command <command>**
  `.pdbrc` 파일에 주어진 것처럼 명령을 실행하기; [디버거 명령들](#debugger-commands) 을 확인해보세요.

  버전 3.2에서 변경: `-c` 옵션을 추가했습니다.

**-m <module>**
  `python -m`과 비슷한 방식으로 모듈을 실행하기. 스크립트와 마찬가지로, 디버거는 모듈의 첫 번째 줄 바로 전에 실행을 일시정지합니다.

  버전 3.7에서 변경: `-m` 옵션을 추가했습니다.

**-p, --pid <pid>**
  지정된 PID의 프로세스에 연결합니다.

  버전 3.14에 추가.

원격 디버깅을 위해 실행 중인 파이썬 프로세스에 연결하려면, 대상 프로세스의 PID와 함께 `-p`나 `--pid` 옵션을 사용하십시오:

```python
python -m pdb -p 1234
```

참고

시스템 호출에서 블록 되었거나 I/O를 기다리는 프로세스에 연결하는 것은 다음 바이트 코드 명령이 실행되거나 프로세스가 시그널을 받을 때만 작동합니다.

디버거 제어하에 문장을 실행하는 일반적인 사용법은 다음과 같습니다:

```python
>>> import pdb
>>> def f(x):
...     print(1 / x)
>>> pdb.run("f(2)")
> <string>(1)<module>()
(Pdb) continue
0.5
>>>
```

에러가 발생하는 프로그램을 검사하는 일반적인 사용법은 다음과 같습니다:

```python
>>> import pdb
>>> def f(x):
...     print(1 / x)
...
>>> f(0)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  File "<stdin>", line 2, in f
ZeroDivisionError: division by zero
>>> pdb.pm()
> <stdin>(2)f()
(Pdb) p x
0
(Pdb)
```

버전 3.13에서 변경: [**PEP 667**](https://peps.python.org/pep-0667/)의 구현은 `pdb`를 통해 이루어진 이름 대입이, [최적화된 스코프](../glossary.md#term-optimized-scope) 안에서 실행 중일 때도, 활성 스코프에 즉시 영향을 미친다는 것을 의미합니다.

이 모듈은 다음과 같은 함수를 정의합니다; 각 함수는 조금 다른 방식으로 디버거로 진입합니다:

**pdb.run(*statement*, *globals=None*, *locals=None*)**
  디버거 제어하에 *statement* (주어진 문자열 또는 코드 객체)를 실행합니다. 코드가 실행하기 전에 디버거 프롬프트가 나타납니다; 중단점을 지정하고 [`continue`](#pdbcommand-continue)를 입력하거나, [`step`](#pdbcommand-step) 또는 [`next`](#pdbcommand-next)를 통해 문장을 단계별로 살펴볼 수 있습니다. (이 모든 명령은 아래에 설명되어 있습니다.) 선택적 인자 *globals* 와 *locals*는 코드가 실행되는 환경을 구체적으로 명시합니다; 기본적으로는 이 모듈의 딕셔너리 [`__main__`](__main__.md#module-__main__ "__main__: The environment where top-level code is run. Covers command-line interfaces, import-time behavior, and ``__name__ == '__main__'``.") 이 사용됩니다. (내장 함수 [`exec()`](../builtins/functions.md#exec "exec") 또는 [`eval()`](../builtins/functions.md#eval "eval") 에 대한 설명 참조.)

**pdb.runeval(*expression*, *globals=None*, *locals=None*)**
  디버거 제어하에 문자열 또는 코드 객체로 주어진 *expression*을 평가합니다. [`runeval()`](#pdb.runeval "pdb.runeval") 이 반환될 때, *expression*의 값을 반환합니다. 그렇지 않으면 이 함수는 [`run()`](#pdb.run "pdb.run")과 유사한 함수입니다.

**pdb.runcall(*function*, args*, *kwds*)**
  주어진 인자와 함께 *function* (문자열이 아닌, 함수 또는 메서드 객체)를 호출합니다. [`runcall()`](#pdb.runcall "pdb.runcall") 이 반환될 때, 함수 호출로 반환된 값을 반환합니다. 디버거 프롬프트는 함수에 진입하자마자 나타납니다.

**pdb.set_trace(*, *header=None*, *commands=None*)**
  호출하는 스택 프레임에서 디버거에 진입합니다. 코드가 달리 디버그 되고 있지 않더라도 (예를 들어 어서션이 실패할 때) 프로그램의 특정 지점에 중단점을 하드 코딩하는 데 유용합니다. 제공되면, *header*는 디버깅이 시작되기 직전에 콘솔에 인쇄됩니다. *commands* 인자는, 제공되면, 디버거가 시작될 때 실행할 명령의 리스트입니다.

  버전 3.7에서 변경: 키워드 전용 인자 *header*.

  버전 3.13에서 변경: [`set_trace()`](#pdb.set_trace "pdb.set_trace")는 실행될 코드의 다음 줄이 아니라 즉시 디버거에 진입합니다.

  버전 3.14에 추가: *commands* 인자.

**awaitable pdb.set_trace_async(*, *header=None*, *commands=None*)**
  [`set_trace()`](#pdb.set_trace "pdb.set_trace")의 비동기 버전. 이 함수는 [코루틴 함수](../glossary.md#term-coroutine-function) 안에서 [`await`](../reference/expressions.md#await)와 함께 사용해야 합니다. 예를 들어:

  ```python
  async def f():
      await pdb.set_trace_async()
  ```

  디버거가 이 함수에 의해 호출되면 [`await`](../reference/expressions.md#await) 문이 지원됩니다.

  버전 3.14에 추가.

**pdb.post_mortem(*t=None*)**
  주어진 예외나 [트레이스백 객체](../reference/datamodel.md#traceback-objects)의 포스트-모템(post-mortem) 디버깅으로 진입합니다. 만약 값이 주어지지 않았다면, 현재 처리되고 있는 예외를 사용거나, 없다면 `ValueError`를 발생시킵니다.

  버전 3.13에서 변경: 예외 객체에 대한 지원이 추가되었습니다.

**pdb.pm()**
  [`sys.last_exc`](sys.md#sys.last_exc "sys.last_exc") 에서 찾은 예외의 포스트-모템(post-mortem) 디버깅으로 진입합니다.

**pdb.set_default_backend(*backend*)**
  pdb에는 두 가지 지원되는 백엔드가 있습니다: `'settrace'`와 `'monitoring'`. 자세한 내용은 [`bdb.Bdb`](bdb.md#bdb.Bdb "bdb.Bdb")를 참조하세요. 사용자는 [`Pdb`](#pdb.Pdb "pdb.Pdb")의 인스턴스를 만들 때 백엔드가 지정되지 않으면 사용할 기본 백엔드를 설정할 수 있습니다. 백엔드가 지정되지 않으면, 기본값은 `'settrace'`입니다.

  참고

  [`breakpoint()`](../builtins/functions.md#breakpoint "breakpoint")와 [`set_trace()`](#pdb.set_trace "pdb.set_trace")는 이 함수의 영향을 받지 않습니다. 이들은 항상 `'monitoring'` 백엔드를 사용합니다.

  버전 3.14에 추가.

**pdb.get_default_backend()**
  pdb의 기본 백엔드를 반환합니다.

  버전 3.14에 추가.

`run*` 함수와 [`set_trace()`](#pdb.set_trace "pdb.set_trace")는 [`Pdb`](#pdb.Pdb "pdb.Pdb") 클래스를 인스턴스 화하고 같은 이름의 메서드를 호출하는 에일리어스(alias) 입니다. 더 많은 기능에 액세스하려면, 아래를 참고하여 직접 하셔야 합니다:

**class pdb.Pdb(*completekey='tab'*, *stdin=None*, *stdout=None*, *skip=None*, *nosigint=False*, *readrc=True*, *mode=None*, *backend=None*, *colorize=False*)**
  [`Pdb`](#pdb.Pdb "pdb.Pdb") 는 디버거 클래스입니다.

  *completekey*, *stdin* 그리고 *stdout* 인자는 내부 [`cmd.Cmd`](cmd.md#cmd.Cmd "cmd.Cmd") 클래스로 전달됩니다; 자세한 설명은 해당 클래스에서 확인할 수 있습니다.

  *skip* 인자가 주어진다면, 반드시 글로브-스타일(glob-style) 모듈 이름 패턴의 이터러블(iterable) 이어야 합니다. 디버거는 이 패턴 중 하나와 일치하는 모듈에서 시작되는 프레임 단계로 들어가지 않습니다. [[1]](#id3)

  기본적으로, Pdb는 사용자가 [`continue`](#pdbcommand-continue) 명령을 내릴 때, SIGINT 신호(사용자가 콘솔에서 `Ctrl`-`C`를 누를 때 전송되는 신호) 에 대한 핸들러를 설정합니다. 사용자는 `Ctrl`-`C`를 눌러서 디버거를 벗어날 수 있습니다. 만약 Pdb가 SIGINT 핸들러를 건드리지 않길 원한다면 *nosigint* 설정을 참으로 변경하면 됩니다.

  *readrc* 인자는 기본적으로 참이고 Pdb가 파일 시스템으로부터 .pdbrc를 불러올지 여부를 제어합니다.

  *mode* 인자는 디버거가 어떻게 호출되었는지를 지정합니다. 일부 디버거 명령의 작동에 영향을 줍니다. 유효한 값은 `'inline'`(breakpoint() 내장 함수에서 사용), `'cli'`(명령 줄 호출에서 사용) 또는 `None`(*mode* 인자가 추가되기 전과 같은 이전 버전과 호환되는 동작)입니다.

  *backend* 인자는 디버거에 사용할 백엔드를 지정합니다. `None`이 전달되면, 기본 백엔드가 사용됩니다. [`set_default_backend()`](#pdb.set_default_backend "pdb.set_default_backend")를 참조하세요. 그 외에 지원되는 백엔드는 `'settrace'`와 `'monitoring'`입니다.

  *colorize* 인자를 `True`로 설정하면, 색상이 지원되는 경우, 디버거에서 색상 출력을 활성화합니다. 이는 pdb에 표시되는 소스 코드를 강조합니다.

  *skip*으로 추적하기 위한 호출 예시:

  ```python
  import pdb; pdb.Pdb(skip=['django.*']).set_trace()
  ```

  인자 없이 [감사 이벤트](sys.md#auditing) `pdb.Pdb`를 발생시킵니다.

  버전 3.1에서 변경: *skip* 매개 변수를 추가했습니다.

  버전 3.2에서 변경: *nosigint* 매개 변수를 추가했습니다. 이전에는, Pdb가 SIGINT 핸들러를 설정하지 않았습니다.

  버전 3.6에서 변경: *readrc* 인자.

  버전 3.14에 추가: *mode* 인자가 추가되었습니다.

  버전 3.14에 추가: *backend* 인자가 추가되었습니다.

  버전 3.14에 추가: *colorize* 인자가 추가되었습니다.

  버전 3.14에서 변경: [`breakpoint()`](../builtins/functions.md#breakpoint "breakpoint")나 [`pdb.set_trace()`](#pdb.set_trace "pdb.set_trace")와 같은 인라인 중단점은 (있다면) *skip* 패턴을 무시하고 항상 호출하는 프레임에서 프로그램을 멈춥니다.

  **run(*statement*, *globals=None*, *locals=None*)**

  **runeval(*expression*, *globals=None*, *locals=None*)**

  **runcall(*function*, args*, *kwds*)**

  **set_trace()**
    위에 설명된 함수에 대한 설명서를 참조하시면 됩니다.

## 디버거 명령들

디버거가 인식할 수 있는 명령이 아래 나열되어 있습니다. 대부분의 명령은 한두 문자로 단축될 수 있습니다; 예를 들면, `h(elp)` 는 `h` 또는 `help`로 help 명령을 입력할 때 사용할 수 있습니다. (하지만 `he`, `hel`, `H`, `Help` 또는 `HELP`는 사용할 수 없습니다.) 인자는 반드시 명령과 공백(스페이스나 탭)으로 분리되어야 합니다. 선택적 인자는 명령 문법에서 대괄호(`[]`)로 묶여있습니다; 대괄호는 입력하지 않습니다. 명령 문법에서 대체 가능한 인자는 세로 바(`|`)로 분리되어 있습니다.

빈 줄을 입력하면 마지막으로 입력된 명령이 반복됩니다. 예외: 만약 마지막 명령이 [`list`](#pdbcommand-list) 명령이면, 다음 11줄이 나열됩니다.

디버거가 인식하지 못하는 명령은 파이썬 문장으로 가정하고 디버깅 중인 프로그램의 컨텍스트에서 실행됩니다. 파이썬 문장 앞에 느낌표(`!`)를 붙여 사용할 수도 있습니다. 이 방법은 디버깅 중인 프로그램을 검사하는 강력한 방법입니다. 변수를 변경하거나 함수를 호출하는 것도 가능합니다. 이 문장에서 예외가 발생하면, 예외 명은 출력되지만 디버거의 상태는 변경되지 않습니다.

버전 3.13에서 변경: 접두사가 pdb 명령인 표현식/문장이 이제 올바르게 식별되고 실행됩니다.

디버거는 [에일리어스](#debugger-aliases)을 지원합니다. 에일리어스는 검사 중인 컨텍스트에서 특정 수준의 적응성을 허용하는 매개변수를 가질 수 있습니다.

한 줄에 여러 명령은 `;;` 로 구분하여 입력할 수 있습니다. (단일 `;` 는 파이썬 파서로 전달되는 한 줄에서, 여러 명령을 구분하기 위한 분리 기호이므로 사용되지 않습니다.) 명령을 똑똑하게 분리하진 못합니다; 입력의 맨 처음 `;;` 에서 나뉘며, 따옴표로 묶인 문자열 중간에 있더라도 나눠집니다. 이중 세미콜론이 있는 문자열의 해결 방법은 묵시적 문자열 이어붙이기 `';'';'` 나 `";"";"`를 사용하는 것입니다.

임시 전역 변수를 설정하려면, *편의 변수*를 사용하십시오. *편의 변수*는 이름이 `$`로 시작하는 변수입니다. 예를 들어, `$foo = 1`은 디버거 세션에서 사용할 수 있는 전역 변수 `$foo`를 설정합니다. *편의 변수*는 프로그램이 실행을 재개할 때 지워지므로, `foo = 1`과 같은 일반 변수를 사용하는 것에 비해 프로그램을 방해할 가능성이 작습니다.

네 개의 미리 설정된 *편의 변수*가 있습니다:

- `$_frame`: 디버깅 중인 현재 프레임
- `$_retval`: 프레임이 반환 중이면 반환 값
- `$_exception`: 프레임이 예외를 발생시키고 있으면 그 예외
- `$_asynctask`: pdb가 비동기 함수에서 멈추면 그 asyncio 태스크

버전 3.12에 추가: *편의 변수* 기능이 추가되었습니다.

버전 3.14에 추가: `$_asynctask` 편의 변수가 추가되었습니다.

만약 파일 `.pdbrc` 가 사용자의 홈 디렉터리 또는 현재 디렉터리에 있으면, 디버거 프롬프트에서 입력된 것처럼 `'utf-8'` 인코딩으로 읽히고 실행됩니다. 빈 줄과 `#`로 시작하는 줄은 무시됩니다. 이것은 특히 에일리어스에 유용합니다. 만약 두 파일이 모두 존재하면, 홈 디렉터리에 있는 파일이 먼저 읽히고 거기에 정의된 에일리어스는 로컬 파일에 의해 무시될 수 있습니다.

버전 3.2에서 변경: `.pdbrc` 는 [`continue`](#pdbcommand-continue)와 [`next`](#pdbcommand-next)같이 디버깅을 계속하는 명령을 포함할 수 있습니다. 이전에는, 이런 명령이 효과가 없었습니다.

버전 3.11에서 변경: `.pdbrc`는 이제 `'utf-8'` 인코딩으로 읽습니다. 이전에는, 시스템 로케일 인코딩으로 읽었습니다.

**h(elp) [command]**
  인자가 없는 경우에는, 사용 가능한 명령 리스트를 출력합니다. *command* 인자가 주어진 경우에는, 해당 명령의 도움말을 출력합니다. `help pdb` 는 전체 문서([`pdb`](#module-pdb "pdb: The Python debugger for interactive interpreters.") 모듈의 독스트링)를 표시합니다. *command* 인자는 반드시 식별자이어야 하므로, `!` 명령의 도움말을 얻기 위해서 `help exec` 가 꼭 입력되어야 합니다.

**w(here) [count]**
  가장 최근 프레임이 맨 아래에 오도록 스택 트레이스를 인쇄합니다. *count*가 0이면, 현재 프레임 항목을 인쇄합니다. *count*가 음수이면, 가장 오래된 - *count* 개의 프레임을 인쇄합니다. *count*가 양수이면, 가장 최근의 *count* 개의 프레임을 인쇄합니다. 화살표(`>`)는 현재 프레임을 나타내며, 이는 대부분의 명령의 컨텍스트를 결정합니다.

  버전 3.14에서 변경: *count* 인자가 추가되었습니다.

**d(own) [count]**
  스택 트레이스에서 현재 프레임을 *count* (기본 1) 단계 아래로 (새로운 프레임으로) 이동합니다.

**u(p) [count]**
  스택 트레이스에서 현재 프레임을 *count* (기본 1) 단계 위로 (이전 프레임으로) 이동합니다.

**b(reak) [([filename:]lineno | function) [, condition]]**
  *lineno* 인자가 있으면, 현재 파일의 줄 *lineno*에 중단점을 설정합니다. 다른 파일(아마도 아직 로드되지 않은 파일)에 중단점을 지정하기 위해, 줄 번호 앞에 *filename*과 콜론을 붙일 수 있습니다. 파일은 [`sys.path`](sys.md#sys.path "sys.path")에서 검색됩니다. 허용되는 *filename* 형식은 `/abspath/to/file.py`, `relpath/file.py`, `module` 및 `package.module`입니다.

  *function* 인자가 주어진 경우, 함수 내에서 첫 번째 실행 가능한 문장에서 브레이크를 설정합니다. *function*은 현재 이름 공간에서 함수로 평가되는 모든 표현식이 될 수 있습니다.

  두 번째 인자가 있는 경우, 중단점을 적용하기 전에 표현식이 반드시 참이어야 합니다.

  인자가 없다면, 각 중단점, 중단점에 도달한 횟수, 현재까지 무시 횟수, 그리고 관련 조건(있는 경우)을 포함한 모든 중단지점을 나열합니다.

  각 중단점에는 번호가 할당되며, 다른 모든 중단점 명령은 이 번호를 참조합니다.

**tbreak [([filename:]lineno | function) [, condition]]**
  한번 도달하면 제거되는 임시중단점입니다. 인자는 [`break`](#pdbcommand-break)과 동일합니다.

**cl(ear) [filename:lineno | bpnumber ...]**
  *filename:lineno* 인자가 주어진 경우, 해당 줄에 있는 모든 중단점을 제거합니다. 공백으로 구분된 중단점 번호 배열이 주어진 경우, 해당 중단점을 제거합니다. 인자가 없는 경우, 모든 중단지점을 재차 확인 후 제거합니다.

**disable bpnumber [bpnumber ...]**
  공백으로 구분된 중단점 번호로 해당 중단점을 비활성화합니다. 중단점을 비활성화하는 것은 프로그램이 실행을 중단할 수 없다는 것입니다, 하지만 중단점을 제거하는 것과는 달리, 중단점 목록에 남아있으며 (재-)활성화할 수 있습니다.

**enable bpnumber [bpnumber ...]**
  지정된 중단점을 활성화합니다.

**ignore bpnumber [count]**
  해당 중단점 번호를 무시할 횟수를 설정합니다. 만약 *count*가 생략되면, 무시 횟수는 0으로 설정됩니다. 무시 횟수가 0일 때 중단점이 활성화됩니다. 0이 아닐 때는, 중단점에 도달하고 중단점이 비활성화되지 않고 연관 조건이 참일 때마다 *count*가 차감됩니다.

**condition bpnumber [condition]**
  중단점에 새로운 *condition*을 설정합니다, 표현식이 참일 때만 중단점이 적용됩니다. 만약 *condition*이 없다면, 설정되어있던 모든 조건이 제거됩니다; 즉, 중단점에 적용되어있던 조건이 없어집니다.

**commands [bpnumber]**
  중단점 번호 *bpnumber* 에 대한 명령을 지정합니다. 명령 목록은 다음 줄에 나타나게 됩니다. 명령을 종료하려면 `end`만 입력하면 됩니다. 예를 들면:

  ```python
  (Pdb) commands 1
  (com) p some_variable
  (com) end
  (Pdb)
  ```

  중단점에 지정된 모든 명령을 제거하려면, `commands` 입력 후에 바로 `end`를 입력하면 됩니다; 즉, 아무 명령을 설정하지 않는 것입니다.

  *bpnumber* 인자가 없으면, `commands`는 아직 존재하는 가장 최근에 설정된 중단점을 참조합니다.

  중단점 명령을 활용해서 프로그램을 다시 시작할 수도 있습니다. [`continue`](#pdbcommand-continue) 명령이나, [`step`](#pdbcommand-step) 또는 실행을 재개하는 다른 명령을 사용하기만 하면 됩니다.

  실행을 재개하는 명령(현재 [`continue`](#pdbcommand-continue), [`step`](#pdbcommand-step), [`next`](#pdbcommand-next), [`return`](#pdbcommand-return), [`until`](#pdbcommand-until), [`jump`](#pdbcommand-jump), [`quit`](#pdbcommand-quit) 및 이들의 약어)을 지정하면 (마치 그 명령 바로 뒤에 end가 오는 것처럼) 명령 목록이 종료됩니다. 이는 (단순한 next나 step이더라도) 실행을 재개할 때마다 다른 중단점을 만날 수 있고, 그 중단점은 자신만의 명령 목록을 가질 수 있어, 어떤 목록을 실행할지 모호해지기 때문입니다.

  명령 목록에 `silent` 명령이나 실행을 재개하는 명령이 포함되어 있으면, 프레임에 대한 정보가 포함된 중단점 메시지가 표시되지 않습니다.

  버전 3.14에서 변경: 실행을 재개하는 명령이 명령 목록에 있으면 프레임 정보가 표시되지 않습니다.

**s(tep)**
  현재 줄을 실행하고, 멈출 수 있는 가장 첫 번째 줄(호출되는 함수 또는 현재 함수의 다음 줄) 에서 멈춥니다.

**n(ext)**
  현재 함수의 다음 줄에 도달하거나, 반환할 때까지 계속 실행합니다. [`next`](#pdbcommand-next)와 [`step`](#pdbcommand-step)의 차이점은 `step`은 호출된 함수 안에서 멈추고, `next`는 호출된 함수를 재빠르게 실행하고 현재 함수의 바로 다음 줄에서만 멈춥니다.

**unt(il) [lineno]**
  인자가 없는 경우에는, 현재 줄 번호보다 높은 줄 번호에 도달할 때까지 계속 실행합니다.

  *lineno*가 주어진 경우에는, *lineno*보다 크거나 같은 줄에 도달할 때까지 계속 실행합니다. 두 경우 모두 현재 프레임이 반환될 때 멈춥니다.

  버전 3.2에서 변경: 줄 번호를 명시적으로 줄 수 있도록 허용합니다.

**r(eturn)**
  현재 함수가 반환될 때까지 계속 실행합니다.

**c(ont(inue))**
  중단점을 마주칠 때까지 계속 실행합니다.

**j(ump) lineno**
  다음으로 실행될 줄을 설정할 수 있습니다. 프레임의 맨 마지막에서만 실행이 가능합니다. 이전 줄로 돌아가 코드를 재실행하거나, 실행을 원치 않는 코드를 건너뛸 수 있습니다.

  중요한 점은 이 명령은 언제나 실행할 수 있진 않습니다 – [`for`](../reference/compound_stmts.md#for) 루프 내부로 들어가거나 [`finally`](../reference/compound_stmts.md#finally) 절을 건너뛰는 것은 불가능합니다.

**l(ist) [first[, last]]**
  현재 파일의 소스 코드를 나열합니다. 인자가 없는 경우, 현재 줄 주위로 11줄을 나열하거나 이전 줄을 이어서 나열합니다. 인자로 `.`을 입력한 경우, 현재 줄 주위로 11줄을 나열합니다. 한 인자만 주어진 경우, 해당 줄 주위로 11줄을 나열합니다. 두 인자가 주어진 경우, 두 인자 사이의 모든 줄을 나열합니다; 만약 두 번째 인자가 첫 번째 인자보다 작은 경우, 첫 번째 인자로부터 나열하는 줄 수로 인식합니다.

  현재 프레임에서 현재 위치는 `->`로 표시됩니다. 예외를 디버깅할 때, 예외가 최초로 발생하거나 전파된 줄이 현재 줄과 다른 경우에는 `>>`로 표시됩니다.

  버전 3.2에서 변경: `>>`표시를 추가했습니다.

**ll | longlist**
  현재 함수나 프레임의 소스 코드 전체를 나열합니다. 참고할만한 줄은 [`list`](#pdbcommand-list)처럼 표시됩니다.

  버전 3.2에 추가.

**a(rgs)**
  현재 함수의 인자와 그들의 현재 값을 출력합니다.

**p expression**
  현재 컨텍스트에서 *expression*을 평가하고 값을 출력합니다.

  참고

  디버거 명령은 아니지만, `print()`도 사용될 수 있습니다 — 이때는 파이썬의 [`print()`](../builtins/functions.md#print "print") 함수를 실행하게 됩니다.

**pp expression**
  [`p`](#pdbcommand-p) 명령과 비슷하지만, *expression*의 값을 [`pprint`](pprint.md#module-pprint "pprint: Data pretty printer.") 모듈을 활용하여 보기 좋은 형태로 출력합니다.

**whatis expression**
  *expression*의 형(type)을 출력합니다.

**source expression**
  *expression*의 소스 코드를 가져와서 보여줍니다.

  버전 3.2에 추가.

**display [expression]**
  현재 프레임에서 실행이 중지될 때마다, *expression*의 값이 변경된 경우 표시합니다.

  *expression*이 주어지지 않은 경우, 현재 프레임에서 표시되는 모든 표현식을 나열합니다.

  참고

  display는 *expression*을 평가하고 *expression*의 이전 평가 결과와 비교하므로, 결과가 가변이면, display가 변경 사항을 알아차리지 못할 수 있습니다.

  예제:

  ```python
  lst = []
  breakpoint()
  pass
  lst.append(1)
  print(lst)
  ```

  비교하기 전에 `lst.append(1)`에 의해 평가 결과가 제자리에서 수정되기 때문에 display는 `lst`가 변경되었음을 인식하지 못합니다:

  ```python
  > example.py(3)<module>()
  -> pass
  (Pdb) display lst
  display lst: []
  (Pdb) n
  > example.py(4)<module>()
  -> lst.append(1)
  (Pdb) n
  > example.py(5)<module>()
  -> print(lst)
  (Pdb)
  ```

  복사 메커니즘을 사용한 요령으로 작동하게 만들 수 있습니다:

  ```python
  > example.py(3)<module>()
  -> pass
  (Pdb) display lst[:]
  display lst[:]: []
  (Pdb) n
  > example.py(4)<module>()
  -> lst.append(1)
  (Pdb) n
  > example.py(5)<module>()
  -> print(lst)
  display lst[:]: [1]  [old: []]
  (Pdb)
  ```

  버전 3.2에 추가.

**undisplay [expression]**
  현재 프레임에서 *expression*을 더는 표시하지 않습니다. *expression*이 주어지지 않은 경우, 현재 프레임에서 표시되는 모든 표현식을 제거합니다.

  버전 3.2에 추가.

**interact**
  현재 스코프에 대한 지역 및 전역 이름 공간에서 초기화된 새 전역 이름 공간에서 ([`code`](code.md#module-code "code: Facilities to implement read-eval-print loops.") 모듈을 활용하는) 대화형 인터프리터를 시작합니다. 인터프리터를 종료하고 디버거로 돌아가려면 `exit()`나 `quit()`를 사용하세요.

  참고

  `interact`는 코드 실행을 위해 새로운 전용 이름 공간을 만들므로, 변수에 대한 대입은 원래 이름 공간에 영향을 주지 않습니다. 그러나, 참조되는 가변 객체에 대한 수정은 평소와 같이 원래 이름 공간에 반영됩니다.

  버전 3.2에 추가.

  버전 3.13에서 변경: `exit()`와 `quit()`를 사용하여 [`interact`](#pdbcommand-interact) 명령을 종료할 수 있습니다.

  버전 3.13에서 변경: [`interact`](#pdbcommand-interact)는 출력을 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")가 아니라 디버거의 출력 채널로 보냅니다.

**alias [name [command]]**
  *command*를 실행하는 *name*이라 불리는 에일리어스를 생성합니다. *command*는 따옴표로 감싸지 *않아야* 합니다. 대체할 수 있는 파라미터는 `%1`, `%2`, … 및 `%9` 로 표시되지만, `%*` 는 모든 파라미터로 대체됩니다. 만약 *command*가 생략되면, 현재 *name*의 에일리어스가 표시됩니다. 만약 아무 인자가 주어지지 않으면, 모든 에일리어스가 나열됩니다.

  에일리어스는 중첩될 수 있고 pdb 프롬프트 내에서 정당하게 입력할 수 있는 모든 것을 담을 수 있습니다. 주의할 점은 pdb 내부 명령들이 에일리어스에 의해 오버라이드 *될 수 있습니다*. 그 명령은 에일리어스가 없어질 때까지 사용할 수 없게 됩니다. 에일리어싱은 명령 줄의 첫 번째 단어에 회귀적으로 적용됩니다; 나머지 단어들은 적용되지 않습니다.

  `.pdbrc`파일에 추가되면 특히 유용한 두 에일리어스 예시:

  ```python
  # 인스턴스 변수를 인쇄합니다 (사용법 "pi classInst")
  alias pi for k in %1.__dict__.keys(): print(f"%1.{k} = {%1.__dict__[k]}")
  # self 의 인스턴스 변수를 인쇄합니다
  alias ps pi self
  ```

**unalias name**
  지정된 에일리어스 *name*을 제거합니다.

**! statement**
  현재 스택 프레임의 컨텍스트에서 단일 *statement*를 실행합니다. 문장의 첫 단어가 디버거 명령이 아닌 경우, 느낌표는 제외해도 됩니다, 예를 들면:

  ```text
  (Pdb) ! n=42
  (Pdb)
  ```

  전역 변수를 설정하려면 실행하려는 명령과 동일한 줄 맨 앞에 [`global`](../reference/simple_stmts.md#global)문장을 붙이면 됩니다, 예를 들면:

  ```text
  (Pdb) global list_options; list_options = ['-l']
  (Pdb)
  ```

**run [args ...]**

**restart [args ...]**
  디버그 된 파이썬 프로그램을 재시작합니다. 만약 *args*가 주어지면, [`shlex`](shlex.md#module-shlex "shlex: Simple lexical analysis for Unix shell-like languages.")으로 나뉘게 되고 결과는 새 [`sys.argv`](sys.md#sys.argv "sys.argv")로 사용됩니다. 이전 기록, 중단점, 행동 그리고 디버거 옵션은 유지됩니다. [`restart`](#pdbcommand-restart)는 [`run`](#pdbcommand-run)의 에일리어스입니다.

  버전 3.14에서 변경: 디버거가 `'inline'` 모드로 호출되면 [`run`](#pdbcommand-run)과 [`restart`](#pdbcommand-restart) 명령이 비활성화됩니다.

**q(uit)**
  디버거를 종료합니다. 실행 중인 프로그램이 중단됩니다. 파일 끝(end-of-file) 입력은 [`quit`](#pdbcommand-quit)와 동등합니다.

  디버거가 `'inline'` 모드로 호출되면 확인 프롬프트가 표시됩니다. `y`, `Y`, `<Enter>` 또는 `EOF`가 종료를 확인합니다.

  버전 3.14에서 변경: 디버거가 `'inline'` 모드로 호출되면 확인 프롬프트가 표시됩니다. 확인 후, 디버거는 다음 추적 이벤트에서 [`bdb.BdbQuit`](bdb.md#bdb.BdbQuit "bdb.BdbQuit")을 발생시키는 대신 즉시 [`sys.exit()`](sys.md#sys.exit "sys.exit")를 호출합니다.

**debug code**
  *code*(현재 환경에서 실행될 임의의 표현식이나 문장)를 단계별로 수행하는 재귀적 디버거에 진입합니다.

**retval**
  현재 함수의 마지막 반환에 대한 반환 값을 인쇄합니다.

**exceptions [excnumber]**
  연쇄된 예외를 나열하거나 예외 사이를 이동합니다.

  트레이스백 대신 연쇄된 예외와 함께 `pdb.pm()`이나 `pdb.post_mortem(...)`을 사용하면, 사용자는 `exceptions` 명령으로 예외를 나열하고 `exceptions <number>`로 해당 예외로 전환하여 연쇄된 예외들 사이를 이동할 수 있습니다.

  예제:

  ```python
  def out():
      try:
          middle()
      except Exception as e:
          raise ValueError("reraise middle() error") from e

  def middle():
      try:
          return inner(0)
      except Exception as e:
          raise ValueError("Middle fail")

  def inner(x):
      1 / x

  out()
  ```

  `pdb.pm()`을 호출하면 예외 사이를 이동할 수 있습니다:

  ```python
  > example.py(5)out()
  -> raise ValueError("reraise middle() error") from e

  (Pdb) exceptions
    0 ZeroDivisionError('division by zero')
    1 ValueError('Middle fail')
  > 2 ValueError('reraise middle() error')

  (Pdb) exceptions 0
  > example.py(16)inner()
  -> 1 / x

  (Pdb) up
  > example.py(10)middle()
  -> return inner(0)
  ```

  버전 3.13에 추가.

각주

[[1](#id1)]

프레임이 특정 모듈에서 시작되는 것으로 간주하는지 여부는 프레임 전역에 있는 `__name__`에 의해 결정됩니다.
