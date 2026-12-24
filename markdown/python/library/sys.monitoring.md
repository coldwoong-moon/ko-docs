<!-- 원문: https://docs.python.org/3.15/library/sys.monitoring.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `sys.monitoring` — 실행 이벤트 모니터링

버전 3.12에 추가.

---

참고

`sys.monitoring`은 독립적인 모듈이 아니라 [`sys`](sys.md#module-sys "sys: Access system-specific parameters and functions.") 모듈 안의 이름 공간이므로, `import sys.monitoring`은 [`ModuleNotFoundError`](../builtins/exceptions.md#ModuleNotFoundError "ModuleNotFoundError")로 실패합니다. 대신 간단히 `import sys`를 한 다음 `sys.monitoring`을 사용하세요.

이 이름 공간은 이벤트 모니터링을 활성화하고 제어하는 데 필요한 함수와 상수에 대한 접근을 제공합니다.

프로그램이 실행되면서, 실행을 모니터링하는 도구가 관심을 가질 만한 이벤트가 발생합니다. `sys.monitoring` 이름 공간은 관심 있는 이벤트가 발생할 때 콜백을 받는 수단을 제공합니다.

모니터링 API는 세 가지 구성 요소로 이루어집니다:

- [Tool identifiers](#tool-identifiers)
- [Events](#events)
- [Callbacks](#callbacks)

## 도구 식별자

도구 식별자는 정수와 이에 연관된 이름입니다. 도구 식별자는 도구들이 서로 간섭하지 않게 하고 여러 도구가 동시에 동작할 수 있게 하는 데 사용됩니다. 현재 도구들은 완전히 독립적이며 서로를 모니터링하는 데 사용할 수 없습니다. 이 제한은 미래에 해제될 수 있습니다.

이벤트를 등록하거나 활성화하기 전에, 도구는 식별자를 선택해야 합니다. 식별자는 0에서 5까지(양 끝 포함)의 정수입니다.

### 도구 등록과 사용

**sys.monitoring.use_tool_id(*tool_id: [int](../builtins/functions.md#int "int")*, *name: [str](../builtins/stdtypes.md#str "str")*, */*) → [None](../builtins/constants.md#None "None")**
  *tool_id*를 사용하기 전에 반드시 호출해야 합니다. *tool_id*는 0에서 5까지(양 끝 포함)의 범위에 있어야 합니다. *tool_id*가 사용 중이면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

**sys.monitoring.clear_tool_id(*tool_id: [int](../builtins/functions.md#int "int")*, */*) → [None](../builtins/constants.md#None "None")**
  *tool_id*와 연관된 모든 이벤트와 콜백 함수의 등록을 해제합니다.

  버전 3.14에 추가.

**sys.monitoring.free_tool_id(*tool_id: [int](../builtins/functions.md#int "int")*, */*) → [None](../builtins/constants.md#None "None")**
  도구에 *tool_id*가 더는 필요하지 않으면 호출해야 합니다. *tool_id*를 해제하기 전에 [`clear_tool_id()`](#sys.monitoring.clear_tool_id "sys.monitoring.clear_tool_id")를 호출합니다.

  버전 3.14에서 변경: 이제 *tool_id*를 해제하기 전에 [`clear_tool_id()`](#sys.monitoring.clear_tool_id "sys.monitoring.clear_tool_id")를 호출합니다. 이전에는 *tool_id*와 연관된 전역이나 지역 이벤트를 비활성화하지 않았고, 콜백 함수의 등록도 해제하지 않았습니다.

**sys.monitoring.get_tool(*tool_id: [int](../builtins/functions.md#int "int")*, */*) → [str](../builtins/stdtypes.md#str "str") | [None](../builtins/constants.md#None "None")**
  *tool_id*가 사용 중이면 도구의 이름을 반환하고, 그렇지 않으면 `None`을 반환합니다. *tool_id*는 0에서 5까지(양 끝 포함)의 범위에 있어야 합니다.

이벤트와 관련해서 VM은 모든 ID를 똑같이 취급하지만, 도구들이 더 쉽게 협력할 수 있도록 다음 ID들이 미리 정의되어 있습니다:

```python
sys.monitoring.DEBUGGER_ID = 0
sys.monitoring.COVERAGE_ID = 1
sys.monitoring.PROFILER_ID = 2
sys.monitoring.OPTIMIZER_ID = 5
```

## 이벤트

다음 이벤트가 지원됩니다:

**sys.monitoring.events.BRANCH_LEFT**
  조건 분기가 왼쪽으로 갑니다.

  “왼쪽”과 “오른쪽” 분기를 어떻게 표시할지는 도구가 결정합니다. 어느 분기가 “왼쪽”이고 어느 것이 “오른쪽”인지는 보장되지 않으며, 프로그램이 실행되는 동안 일관된다는 것만 보장됩니다.

**sys.monitoring.events.BRANCH_RIGHT**
  조건 분기가 오른쪽으로 갑니다.

**sys.monitoring.events.CALL**
  파이썬 코드에서의 호출 (이벤트는 호출 전에 발생합니다).

**sys.monitoring.events.C_RAISE**
  파이썬 함수를 제외한 모든 콜러블에서 발생한 예외 (이벤트는 빠져나온 후에 발생합니다).

**sys.monitoring.events.C_RETURN**
  파이썬 함수를 제외한 모든 콜러블에서의 반환 (이벤트는 반환 후에 발생합니다).

**sys.monitoring.events.EXCEPTION_HANDLED**
  예외가 처리됩니다.

**sys.monitoring.events.INSTRUCTION**
  VM 명령어가 막 실행되려고 합니다.

**sys.monitoring.events.JUMP**
  제어 흐름 그래프에서 무조건 점프가 일어납니다.

**sys.monitoring.events.LINE**
  이전 명령어와 다른 줄 번호를 가진 명령어가 막 실행되려고 합니다.

**sys.monitoring.events.PY_RESUME**
  `throw()` 호출을 제외한, (제너레이터와 코루틴 함수의 경우) 파이썬 함수의 재개.

**sys.monitoring.events.PY_RETURN**
  파이썬 함수에서의 반환 (반환 직전에 발생하며, 피호출자의 프레임이 스택에 있습니다).

**sys.monitoring.events.PY_START**
  파이썬 함수의 시작 (호출 직후에 발생하며, 피호출자의 프레임이 스택에 있습니다)

**sys.monitoring.events.PY_THROW**
  `throw()` 호출에 의해 파이썬 함수가 재개됩니다.

**sys.monitoring.events.PY_UNWIND**
  예외 되감기 중 파이썬 함수에서 빠져나옴. 함수 안에서 직접 발생해서 계속 전파되도록 허용된 예외도 포함합니다.

**sys.monitoring.events.PY_YIELD**
  파이썬 함수에서의 산출 (산출 직전에 발생하며, 피호출자의 프레임이 스택에 있습니다).

**sys.monitoring.events.RAISE**
  [`STOP_ITERATION`](#monitoring-event-STOP_ITERATION) 이벤트를 일으키는 것을 제외한 예외가 발생합니다.

**sys.monitoring.events.RERAISE**
  예외가 다시 발생합니다. 예를 들어 [`finally`](../reference/compound_stmts.md#finally) 블록의 끝에서 그렇습니다.

**sys.monitoring.events.STOP_ITERATION**
  인위적인 [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration")이 발생합니다. [STOP_ITERATION 이벤트](#the-stop-iteration-event)를 참조하세요.

미래에 더 많은 이벤트가 추가될 수 있습니다.

이 이벤트들은 `sys.monitoring.events` 이름 공간의 어트리뷰트입니다. 각 이벤트는 2의 거듭제곱인 정수 상수로 표현됩니다. 이벤트 집합을 정의하려면, 간단히 개별 이벤트들을 비트별 OR 하면 됩니다. 예를 들어, [`PY_RETURN`](#monitoring-event-PY_RETURN)과 [`PY_START`](#monitoring-event-PY_START) 이벤트를 모두 지정하려면, 표현식 `PY_RETURN | PY_START`를 사용하세요.

**sys.monitoring.events.NO_EVENTS**
  사용자가 다음과 같이 명시적으로 비교할 수 있도록 하는 `0`의 별칭:

  ```python
  if get_events(DEBUGGER_ID) == NO_EVENTS:
      ...
  ```

  이 이벤트를 설정하면 모든 이벤트가 비활성화됩니다.

### 지역 이벤트

지역 이벤트는 프로그램의 정상적인 실행과 연관되며 명확하게 정의된 위치에서 발생합니다. 모든 지역 이벤트는 위치별로 비활성화할 수 있습니다. 지역 이벤트는 다음과 같습니다:

- [`PY_START`](#monitoring-event-PY_START)
- [`PY_RESUME`](#monitoring-event-PY_RESUME)
- [`PY_RETURN`](#monitoring-event-PY_RETURN)
- [`PY_YIELD`](#monitoring-event-PY_YIELD)
- [`CALL`](#monitoring-event-CALL)
- [`LINE`](#monitoring-event-LINE)
- [`INSTRUCTION`](#monitoring-event-INSTRUCTION)
- [`JUMP`](#monitoring-event-JUMP)
- [`BRANCH_LEFT`](#monitoring-event-BRANCH_LEFT)
- [`BRANCH_RIGHT`](#monitoring-event-BRANCH_RIGHT)
- [`STOP_ITERATION`](#monitoring-event-STOP_ITERATION)

### 폐지된 이벤트

- `BRANCH`

`BRANCH` 이벤트는 3.14에서 폐지되었습니다. [`BRANCH_LEFT`](#monitoring-event-BRANCH_LEFT)와 [`BRANCH_RIGHT`](#monitoring-event-BRANCH_RIGHT) 이벤트는 독립적으로 비활성화할 수 있으므로, 이들을 사용하면 성능이 훨씬 좋아집니다.

### 보조 이벤트

보조 이벤트는 다른 이벤트처럼 모니터링할 수 있지만, 다른 이벤트에 의해 제어됩니다:

- [`C_RAISE`](#monitoring-event-C_RAISE)
- [`C_RETURN`](#monitoring-event-C_RETURN)

[`C_RETURN`](#monitoring-event-C_RETURN)과 [`C_RAISE`](#monitoring-event-C_RAISE) 이벤트는 [`CALL`](#monitoring-event-CALL) 이벤트에 의해 제어됩니다. `C_RETURN`과 `C_RAISE` 이벤트는 해당하는 `CALL` 이벤트가 모니터링되고 있을 때만 볼 수 있습니다.

### 기타 이벤트

기타 이벤트는 프로그램의 특정 위치에 묶여 있지 않을 수 있으며, 위치별로 개별적으로 비활성화할 수 없습니다.

모니터링할 수 있는 기타 이벤트는 다음과 같습니다:

- [`PY_THROW`](#monitoring-event-PY_THROW)
- [`PY_UNWIND`](#monitoring-event-PY_UNWIND)
- [`RAISE`](#monitoring-event-RAISE)
- [`EXCEPTION_HANDLED`](#monitoring-event-EXCEPTION_HANDLED)
- [`RERAISE`](#monitoring-event-RERAISE)

버전 3.15에서 변경: 이제 기타 이벤트를 코드 객체별로 켜고 비활성화할 수 있습니다. 콜백에서 [`DISABLE`](#sys.monitoring.DISABLE "sys.monitoring.DISABLE")을 반환하면 (현재 도구에 대해) 코드 객체 전체의 이벤트가 비활성화됩니다.

### STOP_ITERATION 이벤트

[**PEP 380**](https://peps.python.org/pep-0380/#use-of-stopiteration-to-return-values)은 제너레이터나 코루틴에서 값을 반환할 때 [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration") 예외가 발생한다고 명시합니다. 하지만 이는 값을 반환하는 매우 비효율적인 방법이라서, 일부 파이썬 구현, 특히 CPython 3.12+은 다른 코드에서 보일 때가 아니면 예외를 발생시키지 않습니다.

제너레이터와 코루틴을 느리게 만들지 않으면서 도구가 실제 예외를 모니터링할 수 있도록, [`STOP_ITERATION`](#monitoring-event-STOP_ITERATION) 이벤트가 제공됩니다. `STOP_ITERATION`은 지역적으로 비활성화할 수 있습니다.

[`STOP_ITERATION`](#monitoring-event-STOP_ITERATION) 이벤트와 [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration") 예외에 대한 [`RAISE`](#monitoring-event-RAISE) 이벤트는 동등하며, 이벤트를 생성할 때 서로 바꿔 쓸 수 있는 것으로 취급됨에 유의하세요. 구현은 성능상의 이유로 `STOP_ITERATION`을 선호하지만, `StopIteration`으로 `RAISE` 이벤트를 생성할 수도 있습니다.

## 이벤트 켜고 끄기

이벤트를 모니터링하려면, 이벤트를 켜고 해당 콜백을 등록해야 합니다. 이벤트는 전역적으로, 그리고/또는 특정 코드 객체에 대해 설정해서 켜거나 끌 수 있습니다. 이벤트는 전역과 지역 모두에서 켜져 있더라도 한 번만 발생합니다.

### 전역적으로 이벤트 설정하기

모니터링되는 이벤트의 집합을 수정해서 이벤트를 전역적으로 제어할 수 있습니다.

**sys.monitoring.get_events(*tool_id: [int](../builtins/functions.md#int "int")*, */*) → [int](../builtins/functions.md#int "int")**
  모든 활성 이벤트를 나타내는 `int`를 반환합니다.

**sys.monitoring.set_events(*tool_id: [int](../builtins/functions.md#int "int")*, *event_set: [int](../builtins/functions.md#int "int")*, */*) → [None](../builtins/constants.md#None "None")**
  *event_set*에 설정된 모든 이벤트를 활성화합니다. *tool_id*가 사용 중이 아니면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

기본적으로 활성화된 이벤트는 없습니다.

### 코드 객체별 이벤트

이벤트는 코드 객체별로도 제어할 수 있습니다. 아래에 정의된 함수 중 [`types.CodeType`](types.md#types.CodeType "types.CodeType")을 받아들이는 함수들은, 파이썬에서 정의되지 않은 함수의 유사 객체를 받아들일 준비가 되어 있어야 합니다 ([Monitoring C API](https://docs.python.org/3.15/c-api/monitoring.html#c-api-monitoring)을 참조하세요).

**sys.monitoring.get_local_events(*tool_id: [int](../builtins/functions.md#int "int")*, *code: [CodeType](types.md#types.CodeType "types.CodeType")*, */*) → [int](../builtins/functions.md#int "int")**
  *code*의 모든 [지역 이벤트](#monitoring-event-local)를 반환합니다

**sys.monitoring.set_local_events(*tool_id: [int](../builtins/functions.md#int "int")*, *code: [CodeType](types.md#types.CodeType "types.CodeType")*, *event_set: [int](../builtins/functions.md#int "int")*, */*) → [None](../builtins/constants.md#None "None")**
  *event_set*에 설정된 *code*의 모든 [지역 이벤트](#monitoring-event-local)를 활성화합니다. *tool_id*가 사용 중이 아니면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

### 이벤트 비활성화하기

**sys.monitoring.DISABLE**
  현재 코드 위치의 이벤트를 비활성화하기 위해 콜백 함수에서 반환할 수 있는 특수한 값.

콜백 함수에서 [`sys.monitoring.DISABLE`](#sys.monitoring.DISABLE "sys.monitoring.DISABLE")을 반환해서 특정 코드 위치의 [지역 이벤트](#monitoring-event-local)를 비활성화할 수 있습니다. 이는 어떤 이벤트가 설정되어 있는지나, 같은 이벤트의 다른 코드 위치를 변경하지 않습니다.

콜백 함수에서 [`sys.monitoring.DISABLE`](#sys.monitoring.DISABLE "sys.monitoring.DISABLE")을 반환해서 코드 객체별로 [기타 이벤트](#monitoring-event-global)를 비활성화할 수 있습니다. 이는 (현재 도구에 대해) 코드 객체 전체의 이벤트를 비활성화합니다.

특정 위치의 이벤트를 비활성화하는 것은 고성능 모니터링에 매우 중요합니다. 예를 들어, 디버거가 몇 개의 중단점을 제외한 모든 모니터링을 비활성화하면 프로그램을 오버헤드 없이 디버거에서 실행할 수 있습니다.

**sys.monitoring.restart_events() → [None](../builtins/constants.md#None "None")**
  모든 도구에 대해 [`sys.monitoring.DISABLE`](#sys.monitoring.DISABLE "sys.monitoring.DISABLE")로 비활성화된 모든 이벤트를 활성화합니다.

## 콜백 함수 등록하기

**sys.monitoring.register_callback(*tool_id: [int](../builtins/functions.md#int "int")*, *event: [int](../builtins/functions.md#int "int")*, *func: [Callable](collections.abc.md#collections.abc.Callable "collections.abc.Callable") | [None](../builtins/constants.md#None "None")*, */*) → [Callable](collections.abc.md#collections.abc.Callable "collections.abc.Callable") | [None](../builtins/constants.md#None "None")**
  주어진 *tool_id*로 *event*에 대한 콜러블 *func*를 등록합니다

  주어진 *tool_id*와 *event*에 대해 다른 콜백이 등록되어 있었으면, 등록이 해제되고 반환됩니다. 그렇지 않으면 [`register_callback()`](#sys.monitoring.register_callback "sys.monitoring.register_callback")은 `None`을 반환합니다.

  인자 `func`로 [감사 이벤트](sys.md#auditing) `sys.monitoring.register_callback`을 발생시킵니다.

`sys.monitoring.register_callback(tool_id, event, None)`을 호출해서 함수의 등록을 해제할 수 있습니다.

콜백 함수는 언제든지 등록하고 등록 해제할 수 있습니다.

이벤트가 전역과 지역 모두에서 켜져 있는지와 관계없이 콜백은 한 번만 호출됩니다. 따라서 여러분의 코드가 전역과 지역 이벤트 모두에 대해 이벤트를 켤 수 있다면, 콜백은 어느 쪽에 의해 호출되더라도 처리할 수 있도록 작성되어야 합니다.

### 콜백 함수 인자

**sys.monitoring.MISSING**
  호출에 인자가 없음을 나타내기 위해 콜백 함수로 전달되는 특수한 값.

활성 이벤트가 발생하면, 등록된 콜백 함수가 호출됩니다. 콜백 함수가 [`DISABLE`](#sys.monitoring.DISABLE "sys.monitoring.DISABLE") 이외의 객체를 반환하면 아무런 효과도 없습니다. 이벤트마다 콜백 함수에 다음과 같이 서로 다른 인자를 제공합니다:

- [`PY_START`](#monitoring-event-PY_START)와 [`PY_RESUME`](#monitoring-event-PY_RESUME):

  ```python
  func(code: CodeType, instruction_offset: int) -> object
  ```
- [`PY_RETURN`](#monitoring-event-PY_RETURN)과 [`PY_YIELD`](#monitoring-event-PY_YIELD):

  ```python
  func(code: CodeType, instruction_offset: int, retval: object) -> object
  ```
- [`CALL`](#monitoring-event-CALL), [`C_RAISE`](#monitoring-event-C_RAISE), [`C_RETURN`](#monitoring-event-C_RETURN)(특히 *arg0*는 [`MISSING`](#sys.monitoring.MISSING "sys.monitoring.MISSING")일 수 있습니다):

  ```python
  func(code: CodeType, instruction_offset: int, callable: object, arg0: object) -> object
  ```

  *code*는 호출이 이루어지고 있는 코드 객체를 나타내고, *callable*은 막 호출되려고 하는 (그래서 이벤트를 일으킨) 객체입니다. 인자가 없으면, *arg0*는 [`sys.monitoring.MISSING`](#sys.monitoring.MISSING "sys.monitoring.MISSING")으로 설정됩니다.

  인스턴스 메서드의 경우, *callable*은 클래스에서 발견되는 함수 객체이고 *arg0*는 인스턴스(즉, 메서드의 `self` 인자)로 설정됩니다.
- [`RAISE`](#monitoring-event-RAISE), [`RERAISE`](#monitoring-event-RERAISE), [`EXCEPTION_HANDLED`](#monitoring-event-EXCEPTION_HANDLED), [`PY_UNWIND`](#monitoring-event-PY_UNWIND), [`PY_THROW`](#monitoring-event-PY_THROW), [`STOP_ITERATION`](#monitoring-event-STOP_ITERATION):

  ```python
  func(code: CodeType, instruction_offset: int, exception: BaseException) -> object
  ```
- [`LINE`](#monitoring-event-LINE):

  ```python
  func(code: CodeType, line_number: int) -> object
  ```
- [`BRANCH_LEFT`](#monitoring-event-BRANCH_LEFT), [`BRANCH_RIGHT`](#monitoring-event-BRANCH_RIGHT), [`JUMP`](#monitoring-event-JUMP):

  ```python
  func(code: CodeType, instruction_offset: int, destination_offset: int) -> object
  ```

  *destination_offset*은 코드가 다음에 실행될 위치임에 유의하세요.
- [`INSTRUCTION`](#monitoring-event-INSTRUCTION):

  ```python
  func(code: CodeType, instruction_offset: int) -> object
  ```
