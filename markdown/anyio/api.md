<!-- 원문: https://anyio.readthedocs.io/en/stable/api.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# API 레퍼런스

## 이벤트 루프

**anyio.run(*func*, args*, *backend='asyncio'*, *backend_options=None*)**
  비동기 이벤트 루프에서 주어진 코루틴 함수를 실행합니다.

  현재 스레드가 이미 이벤트 루프를 실행하고 있어서는 안 됩니다.

  **매개변수:**
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T_Retval`]]) – 코루틴 함수
    - **args** (*`PosArgsT`) – `func`에 전달할 위치 인자
    - **backend** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 비동기 이벤트 루프 구현의 이름. 현재는 `asyncio` 또는 `trio`
    - **backend_options** ([`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")] | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 백엔드 `run()` 구현을 호출할 때 사용할 키워드 인자([여기](basics.md#backend-options)에 문서화되어 있음)

  **반환 형식:**
    `T_Retval`

  **반환:**
    코루틴 함수의 반환 값

  **예외 발생:**
    - [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 이 스레드에서 이미 비동기 이벤트 루프가 실행 중인 경우
    - [**LookupError**](../python/builtins/exceptions.md#LookupError "(in Python v3.15)") – 지정된 이름의 백엔드를 찾을 수 없는 경우

**anyio.get_all_backends()**
  모든 내장 백엔드 이름의 튜플을 반환합니다.

  **반환 형식:**
    [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")]

**anyio.get_available_backends()**
  내장 백엔드의 사용 가능 여부를 테스트합니다.

  :return 성공적으로 임포트된 내장 백엔드 이름의 튜플

  버전 4.12에 추가.

  **반환 형식:**
    [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")]

**anyio.get_cancelled_exc_class()**
  현재 비동기 라이브러리의 취소 예외 클래스를 반환합니다.

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  **반환 형식:**
    [`type`](../python/builtins/functions.md#type "(in Python v3.15)")[[`BaseException`](../python/builtins/exceptions.md#BaseException "(in Python v3.15)")]

**async anyio.sleep(*delay*)**
  지정된 시간 동안 현재 태스크를 일시 중지합니다.

  **매개변수:**
    **delay** ([`float`](../python/builtins/functions.md#float "(in Python v3.15)")) – 시간(초)

  **예외 발생:**
    [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – `delay`가 음수(`-inf` 포함)이거나 NaN인 경우

  **반환 형식:**
    [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**async anyio.sleep_forever()**
  취소될 때까지 현재 태스크를 일시 중지합니다.

  `sleep(math.inf)`의 단축 표현입니다.

  버전 3.1에 추가.

  **반환 형식:**
    [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**async anyio.sleep_until(*deadline*)**
  주어진 시각까지 현재 태스크를 일시 중지합니다.

  **매개변수:**
    **deadline** ([`float`](../python/builtins/functions.md#float "(in Python v3.15)")) – 깨어날 절대 시각(이벤트 루프의 내부 단조 시계 기준)

  **반환 형식:**
    [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  버전 3.1에 추가.

**anyio.current_time()**
  이벤트 루프 내부 시계의 현재 값을 반환합니다.

  **반환 형식:**
    [`float`](../python/builtins/functions.md#float "(in Python v3.15)")

  **반환:**
    시계 값(초)

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

## 비동기 리소스

**async anyio.aclose_forcefully(*resource*)**
  취소된 스코프에서 비동기 리소스를 닫습니다.

  이렇게 하면 아무것도 기다리지 않고 리소스를 닫습니다.

  **매개변수:**
    **resource** ([`AsyncResource`](#anyio.abc.AsyncResource "anyio.abc.AsyncResource")) – 닫을 리소스

  **반환 형식:**
    [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.AsyncResource**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  닫을 수 있는 모든 비동기 리소스의 추상 기본 클래스.

  비동기 컨텍스트 매니저로 동작하며, 진입할 때 인스턴스 자체를 반환하고 빠져나갈 때 [`aclose()`](#anyio.abc.AsyncResource.aclose "anyio.abc.AsyncResource.aclose")를 호출합니다.

  **abstractmethod async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

## 타입이 지정된 어트리뷰트

**anyio.typed_attribute()**
  타입이 지정된 어트리뷰트를 표시하는 데 사용되는 고유한 객체를 반환합니다.

  **반환 형식:**
    [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")

**class anyio.TypedAttributeSet**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  타입이 지정된 어트리뷰트 모음의 슈퍼클래스.

  모든 서브클래스의 모든 공개 어트리뷰트에 타입 어노테이션이 있는지 확인합니다.

**class anyio.TypedAttributeProvider**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  타입이 지정된 추가 어트리뷰트를 제공하려는 클래스의 기본 클래스.

  **extra(*attribute*, *default=undefined*)**
    주어진 타입 지정 추가 어트리뷰트의 값을 반환합니다.

    **오버로드:**
      - **attribute** (`T_Attr`) → `T_Attr`
      - **attribute** (`T_Attr`), **default** (`T_Default`) → [`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[`T_Attr`, `T_Default`]

    **매개변수:**
      - **attribute** ([`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")) – 찾을 어트리뷰트([`TypedAttributeSet`](#anyio.TypedAttributeSet "anyio.TypedAttributeSet")의 멤버)
      - **default** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) – 어트리뷰트의 값을 찾을 수 없는 경우 반환해야 하는 값

    **예외 발생:**
      [**TypedAttributeLookupError**](#anyio.TypedAttributeLookupError "anyio.TypedAttributeLookupError") – 검색에 실패하고 기본값이 주어지지 않은 경우

  **property extra_attributes: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[T_Attr, [Callable](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], T_Attr]]**
    추가 어트리뷰트를, 해당 값을 반환하는 콜러블에 매핑한 것.

    제공자가 다른 제공자를 감싸는 경우, 해당 래퍼의 어트리뷰트도 반환된 매핑에 포함되어야 합니다(그러나 래퍼는 감싸인 인스턴스의 콜러블을 재정의할 수 있습니다).

## 타임아웃과 취소

**anyio.move_on_after(*delay*, *shield=False*)**
  주어진 지연 시간 후에 만료되는 마감 시간을 가진 취소 스코프를 만듭니다.

  **매개변수:**
    - **delay** ([`float`](../python/builtins/functions.md#float "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 컨텍스트 블록을 빠져나가기 전까지 허용되는 최대 시간(초). `None`이면 타임아웃을 비활성화합니다
    - **shield** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 취소 스코프를 외부 취소로부터 보호합니다

  **반환 형식:**
    [`CancelScope`](#anyio.CancelScope "anyio.CancelScope")

  **반환:**
    취소 스코프

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  참고

  [`fail_after()`](#anyio.fail_after "anyio.fail_after")와 달리, 타이머는 컨텍스트 매니저에 진입할 때가 아니라 이 함수가 호출될 때 시작됩니다. 이는 v5.0에서 변경될 예정입니다.

**anyio.move_on_at(*deadline*, *shield=False*)**
  주어진 지연 시간 후에 만료되는 마감 시간을 가진 취소 스코프를 만듭니다.

  **매개변수:**
    - **deadline** ([`float`](../python/builtins/functions.md#float "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 컨텍스트 블록을 빠져나가기 전까지의 마감 시간. `None`이면 타임아웃을 비활성화합니다
    - **shield** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 취소 스코프를 외부 취소로부터 보호합니다

  **반환 형식:**
    [`CancelScope`](#anyio.CancelScope "anyio.CancelScope")

  **반환:**
    취소 스코프

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  버전 4.15.0에 추가.

**anyio.fail_after(*delay*, *shield=False*, *reason=None*)**
  감싸는 컨텍스트 블록의 코드가 제시간에 끝나지 않으면 [`TimeoutError`](../python/builtins/exceptions.md#TimeoutError "(in Python v3.15)")를 발생시키는 컨텍스트 매니저를 만듭니다.

  **매개변수:**
    - **delay** ([`float`](../python/builtins/functions.md#float "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 예외를 발생시키기 전까지 허용되는 최대 시간(초). `None`이면 타임아웃을 비활성화합니다
    - **shield** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 취소 스코프를 외부 취소로부터 보호합니다
    - **reason** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 발생한 TimeoutError의 메시지에 추가할 타임아웃 설명

  **반환:**
    취소 스코프를 산출하는 컨텍스트 매니저

  **반환 형식:**
    [`Generator`](../python/library/collections.abc.md#collections.abc.Generator "(in Python v3.15)")[[`CancelScope`](#anyio.CancelScope "anyio.CancelScope"), [`None`](../python/builtins/constants.md#None "(in Python v3.15)"), [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

**anyio.fail_at(*deadline*, *shield=False*, *reason=None*)**
  감싸는 컨텍스트의 코드가 주어진 마감 시간까지 끝나지 않으면 [`TimeoutError`](../python/builtins/exceptions.md#TimeoutError "(in Python v3.15)")를 발생시키는 컨텍스트 매니저를 만듭니다.

  **매개변수:**
    - **deadline** ([`float`](../python/builtins/functions.md#float "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 예외를 발생시키기 전까지의 마감 시간. `None`이면 타임아웃을 비활성화합니다
    - **shield** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 취소 스코프를 외부 취소로부터 보호합니다
    - **reason** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 발생한 TimeoutError의 메시지에 추가할 타임아웃 설명

  **반환:**
    취소 스코프를 산출하는 컨텍스트 매니저

  **반환 형식:**
    [`Generator`](../python/library/collections.abc.md#collections.abc.Generator "(in Python v3.15)")[[`CancelScope`](#anyio.CancelScope "anyio.CancelScope"), [`None`](../python/builtins/constants.md#None "(in Python v3.15)"), [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  버전 4.15.0에 추가.

**anyio.current_effective_deadline()**
  현재 태스크에 유효한 모든 취소 스코프 중 가장 가까운 마감 시간을 반환합니다.

  **반환:**
    이벤트 루프 내부 시계의 시계 값(유효한 마감 시간이 없으면 `float('inf')`, 현재 스코프가 취소되었으면 `float('-inf')`)

  **반환 형식:**
    [`float`](../python/builtins/functions.md#float "(in Python v3.15)")

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

**class anyio.CancelScope(*, *deadline=inf*, *shield=False*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  별도로 취소할 수 있게 만들 수 있는 작업 단위를 감쌉니다.

  **매개변수:**
    - **deadline** ([`float`](../python/builtins/functions.md#float "(in Python v3.15)")) – 이 스코프가 자동으로 취소되는 시각(시계 값)
    - **shield** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 취소 스코프를 외부 취소로부터 보호합니다

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  **cancel(*reason=None*)**
    이 스코프를 즉시 취소합니다.

    **매개변수:**
      **reason** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 취소 이유를 설명하는 메시지

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property cancel_called: [bool](../python/builtins/functions.md#bool "(in Python v3.15)")**
    [`cancel()`](#anyio.CancelScope.cancel "anyio.CancelScope.cancel")이 호출되었으면 `True`.

  **property cancelled_caught: [bool](../python/builtins/functions.md#bool "(in Python v3.15)")**
    이 스코프가 자신이 발생시킨 취소 예외를 억제했으면 `True`.

    이는 일반적으로 어떤 작업이 중단되었는지 확인하거나, 마감 시간에 도달하여 스코프가 취소되었는지 확인하는 데 사용됩니다. 그러나 이 값은 (외부 스코프가 아니라) 스코프 자체에 의해 취소가 트리거된 경우에만 `True`입니다.

  **property deadline: [float](../python/builtins/functions.md#float "(in Python v3.15)")**
    이 스코프가 자동으로 취소되는 시각(시계 값).

    타임아웃이 설정되지 않았으면 `float('inf')`입니다.

  **property shield: [bool](../python/builtins/functions.md#bool "(in Python v3.15)")**
    이 스코프가 외부 취소로부터 보호되면 `True`.

    스코프가 보호되는 동안에는 외부에서 취소를 받지 않습니다.

## 태스크 그룹

**anyio.create_task_group()**
  태스크 그룹을 만듭니다.

  **반환 형식:**
    [`TaskGroup`](#anyio.abc.TaskGroup "anyio.abc.TaskGroup")

  **반환:**
    태스크 그룹

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

**class anyio.TaskHandle[*T_co*, *T_startval_co = [Never](../python/library/typing.md#typing.Never "(in Python v3.15)")*](*coro*, *name*, *cancel_scope=None*)**
  기반 클래스: [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T_co`, `T_startval_co`]

  `TaskGroup`의 태스크 생성 메서드에서 반환됩니다. 어웨이트하여 태스크의 반환 값(또는 발생한 예외)을 얻을 수 있습니다. 태스크가 [`BaseException`](../python/builtins/exceptions.md#BaseException "(in Python v3.15)")으로 종료되었으면 [`TaskFailed`](#anyio.TaskFailed "anyio.TaskFailed")가 발생합니다(또는 태스크가 취소되었으면 그 서브클래스인 [`TaskCancelled`](#anyio.TaskCancelled "anyio.TaskCancelled")가 발생합니다).

  버전 4.14.0에 추가.

  **class Status(values*)**
    기반 클래스: [`Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)")

    태스크 핸들의 상태.

    **PENDING**
      태스크가 아직 끝나지 않았습니다.

    **FINISHED**
      태스크가 반환 값과 함께 끝났습니다.

    **CANCELLING**
      태스크가 취소되었지만 아직 끝나지 않았습니다.

    **CANCELLED**
      태스크가 취소되었고 그 후 끝났습니다.

    **FAILED**
      태스크가 예외를 발생시켰습니다.

  **cancel()**
    태스크를 취소된 상태로 설정합니다.

    중단할 수 있는 모든 비동기 연산을 중단하며, 보호된 취소 스코프에서 수행하지 않는 한 이 태스크의 이후 어웨이트는 즉시 취소됩니다.

    태스크가 이미 끝났으면 이 메서드는 효과가 없습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property coro: [Coroutine](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), [Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), T_co]**
    `TaskGroup`의 태스크 생성 메서드 중 하나에 전달된 코루틴 객체.

  **property exception: [BaseException](../python/builtins/exceptions.md#BaseException "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    태스크가 발생시킨 예외. 예외를 발생시키지 않고 끝났으면 `None`.

    **예외 발생:**
      - [**TaskNotFinished**](#anyio.TaskNotFinished "anyio.TaskNotFinished") – 태스크가 아직 끝나지 않은 경우
      - [**TaskCancelled**](#anyio.TaskCancelled "anyio.TaskCancelled") – 태스크가 취소된 경우

  **property name: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")**
    태스크의 이름.

  **property return_value: T_co**
    태스크의 반환 값.

    **예외 발생:**
      - [**TaskNotFinished**](#anyio.TaskNotFinished "anyio.TaskNotFinished") – 태스크가 아직 끝나지 않은 경우
      - [**TaskCancelled**](#anyio.TaskCancelled "anyio.TaskCancelled") – 태스크가 취소된 경우
      - [**TaskFailed**](#anyio.TaskFailed "anyio.TaskFailed") – 태스크가 예외를 발생시킨 경우

  **property start_value: T_startval_co**
    [`task_status.started()`](#anyio.abc.TaskStatus.started "anyio.abc.TaskStatus.started")에 전달된 값,

    **예외 발생:**
      [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 태스크가 [`TaskGroup.start()`](#anyio.abc.TaskGroup.start "anyio.abc.TaskGroup.start")로 시작되지 않은 경우

  **property status: [Status](#anyio.TaskHandle.Status "anyio.TaskHandle.Status")**
    태스크의 현재 상태.

    모든 태스크는 [`PENDING`](#anyio.TaskHandle.Status.PENDING "anyio.TaskHandle.Status.PENDING") 상태에서 시작합니다. 이 상태에서 태스크가 취소되면 [`CANCELLING`](#anyio.TaskHandle.Status.CANCELLING "anyio.TaskHandle.Status.CANCELLING") 상태로 전환됩니다. 태스크가 끝나면, 태스크가 발생시킨 예외가 있는 경우 그에 따라 세 가지 최종 상태([`FINISHED`](#anyio.TaskHandle.Status.FINISHED "anyio.TaskHandle.Status.FINISHED"), [`FAILED`](#anyio.TaskHandle.Status.FAILED "anyio.TaskHandle.Status.FAILED") 또는 [`CANCELLING`](#anyio.TaskHandle.Status.CANCELLING "anyio.TaskHandle.Status.CANCELLING")) 중 하나로 전환됩니다. 다른 상태 전환은 일어나지 않습니다.

  **async wait()**
    태스크가 끝날 때까지 기다립니다.

    이 메서드는 어떻게 끝났는지에 관계없이 태스크가 끝나는 즉시 반환됩니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.TaskGroup**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  여러 비동기 태스크를 하나로 묶습니다.

  **변수:**
    **cancel_scope** ([*CancelScope*](#anyio.CancelScope "anyio.CancelScope")) – 모든 자식 태스크가 상속하는 취소 스코프

  참고

  asyncio에서 즉시 태스크 팩토리에 대한 지원은 **실험적**인 것으로 간주됩니다. 특히, 새 태스크가 이벤트 루프의 다음 이터레이션에 예약되는 일반적인 의미론을 따르지 않으므로, 이러한 의미론을 염두에 두고 작성되지 않은 코드에서 예상치 못한 동작이 발생할 수 있습니다.

  **cancel(*reason=None*)**
    이 태스크 그룹의 취소 스코프를 즉시 취소합니다.

    태스크 그룹에서 `.cancel_scope.cancel()`을 호출하는 것의 단축 표현입니다.

    **매개변수:**
      **reason** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 취소 이유를 설명하는 메시지

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

    버전 4.14.0에 추가.

  **abstractmethod create_task(*coro*, *, *name=None*, *context=None*)**
    코루틴 객체에서 새 태스크를 만들고 실행되도록 예약합니다.

    **매개변수:**
      - **coro** ([`Coroutine`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), `T_co`]) – 코루틴 객체
      - **name** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) – 태스크에 지정할 선택적 이름
      - **context** ([`Context`](../python/library/contextvars.md#contextvars.Context "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 태스크를 실행할 선택적 컨텍스트

    **반환 형식:**
      [`TaskHandle`](#anyio.TaskHandle "anyio.TaskHandle")[`T_co`]

    **반환:**
      태스크 핸들

    버전 4.14.0에 추가.

  **abstractmethod async start(*func*, args*, *name=None*, *return_handle=False*)**
    새 태스크를 시작하고 준비가 되었음을 알릴 때까지 기다립니다.

    **오버로드:**
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)"), [`Coroutine`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), `T_co`]]), ***args** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")), **name** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) = `None`, **return_handle** ([`Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)")[[`False`](../python/builtins/constants.md#False "(in Python v3.15)")]) = `...` → [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)"), [`Coroutine`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), `T_co`]]), ***args** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")), **name** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) = `None`, **return_handle** ([`Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)")[[`True`](../python/builtins/constants.md#True "(in Python v3.15)")]) → [`TaskHandle`](#anyio.TaskHandle "anyio.TaskHandle")[`T_co`, [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]

    대상 콜러블은 ([`TaskStatus`](#anyio.abc.TaskStatus "anyio.abc.TaskStatus") 타입의) 키워드 인자 `task_status`를 받아야 합니다. 이 메서드를 어웨이트하면 `task_status.started()`에 전달된 값(기본값은 `None`)을 반환합니다.

    참고

    [`TaskStatus`](#anyio.abc.TaskStatus "anyio.abc.TaskStatus") 클래스는 제네릭이며, 타입 인자는 `task_status.started()`에 전달될 값의 타입을 나타내야 합니다.

    **매개변수:**
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)"), [`Coroutine`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), `T_co`]]) – `task_status` 키워드 인자를 받는 코루틴 함수
      - **args** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) – 함수를 호출할 때 사용할 위치 인자
      - **name** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) – 인트로스펙션과 디버깅을 위한 태스크의 선택적 이름
      - **return_handle** ([`Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)")[[`False`](../python/builtins/constants.md#False "(in Python v3.15)"), [`True`](../python/builtins/constants.md#True "(in Python v3.15)")]) – `True`이면 `start_value`에 시작 값도 들어 있는 `TaskHandle`을 반환합니다

    **반환:**
      `task_status.started()`에 전달된 값

    **예외 발생:**
      [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 태스크가 `task_status.started()`를 호출하지 않고 끝난 경우

    더 보기

    [태스크 시작하고 초기화하기](tasks.md#start-initialize)

    버전 3.0에 추가.

  **start_soon(*func*, args*, *name=None*)**
    이 태스크 그룹에서 새 태스크를 시작합니다.

    **매개변수:**
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], [`Coroutine`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), `T_co`]]) – 코루틴 함수
      - **args** (*`PosArgsT`) – 함수를 호출할 때 사용할 위치 인자
      - **name** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) – 인트로스펙션과 디버깅 목적의 태스크 이름

    **반환 형식:**
      [`TaskHandle`](#anyio.TaskHandle "anyio.TaskHandle")[`T_co`]

    **반환:**
      태스크 핸들

    버전 3.0에 추가.

    버전 4.14.0에서 변경: 이 메서드는 이제 태스크 핸들을 반환합니다.

**class anyio.abc.TaskStatus[*T_contra = [None](../python/builtins/constants.md#None "(in Python v3.15)")*](args*, *kwargs*)**
  기반 클래스: [`Protocol`](../python/library/typing.md#typing.Protocol "(in Python v3.15)")[`T_contra`]

  **started(*value=None*)**
    태스크가 시작되었음을 알립니다.

    **오버로드:**
      - () → [`None`](../python/builtins/constants.md#None "(in Python v3.15)")
      - **value** (`T_contra`) → [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

    **매개변수:**
      **value** ([`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")[`T_contra`]) – 태스크를 시작한 쪽에 다시 전달되는 객체

## 워커 스레드에서 코드 실행하기

**async anyio.to_thread.run_sync(*func*, args*, *abandon_on_cancel=False*, *cancellable=None*, *limiter=None*)**
  워커 스레드에서 주어진 인자로 주어진 함수를 호출합니다.

  `abandon_on_cancel` 옵션이 활성화되어 있고 완료를 기다리는 태스크가 취소되면, 스레드는 여전히 끝까지 실행되지만 그 반환 값(또는 발생한 예외)은 무시됩니다.

  **매개변수:**
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], `T_Retval`]) – 콜러블
    - **args** (*`PosArgsT`) – 콜러블에 전달할 위치 인자
    - **abandon_on_cancel** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 호스트 태스크가 취소될 때 스레드를 버립니다(통제 없이 혼자 실행되도록 둠). `False`이면 워커 스레드에서 연산이 완료될 때까지 호스트 태스크의 취소를 무시합니다
    - **cancellable** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – `abandon_on_cancel`의 사용 중단된 별칭. 두 매개변수가 모두 전달되면 `abandon_on_cancel`을 재정의합니다
    - **limiter** ([`CapacityLimiter`](#anyio.CapacityLimiter "anyio.CapacityLimiter") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 실행 중인 스레드의 총수를 제한하는 데 사용할 용량 제한기(생략하면 기본 제한기가 사용됨)

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  **반환 형식:**
    `T_Retval`

  **반환:**
    함수의 반환 값을 산출하는 어웨이터블.

**anyio.to_thread.current_default_thread_limiter()**
  기본적으로 동시 스레드 수를 제한하는 데 사용되는 용량 제한기를 반환합니다.

  **반환 형식:**
    [`CapacityLimiter`](#anyio.CapacityLimiter "anyio.CapacityLimiter")

  **반환:**
    용량 제한기 객체

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

## 서브인터프리터에서 코드 실행하기

**async anyio.to_interpreter.run_sync(*func*, args*, *limiter=None*)**
  서브인터프리터에서 주어진 인자로 주어진 함수를 호출합니다.

  경고

  Python 3.13에서는 [`concurrent.interpreters`](../python/library/concurrent.interpreters.md#module-concurrent.interpreters "(in Python v3.15)") 모듈을 아직 사용할 수 없었으므로, 해당 Python 버전의 코드 경로는 문서화되지 않은 비공개 API에 의존합니다. 따라서 Python 3.13에서는 중요한 작업에 이 함수를 의존하지 않는 것이 좋습니다.

  **매개변수:**
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], `T_Retval`]) – 콜러블
    - **args** (*`PosArgsT`) – 콜러블에 전달할 위치 인자
    - **limiter** ([`CapacityLimiter`](#anyio.CapacityLimiter "anyio.CapacityLimiter") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 실행 중인 서브인터프리터의 총수를 제한하는 데 사용할 용량 제한기(생략하면 기본 제한기가 사용됨)

  **반환 형식:**
    `T_Retval`

  **반환:**
    호출의 결과

  **예외 발생:**
    [**BrokenWorkerInterpreter**](#anyio.BrokenWorkerInterpreter "anyio.BrokenWorkerInterpreter") – 서브인터프리터에 내부 오류가 있는 경우

**anyio.to_interpreter.current_default_interpreter_limiter()**
  기본적으로 동시에 실행되는 서브인터프리터 수를 제한하는 데 사용되는 용량 제한기를 반환합니다.

  기본값은 CPU 코어 수입니다.

  **반환 형식:**
    [`CapacityLimiter`](#anyio.CapacityLimiter "anyio.CapacityLimiter")

  **반환:**
    용량 제한기 객체

## 워커 프로세스에서 코드 실행하기

**async anyio.to_process.run_sync(*func*, args*, *cancellable=False*, *limiter=None*)**
  워커 프로세스에서 주어진 인자로 주어진 함수를 호출합니다.

  `cancellable` 옵션이 활성화되어 있고 완료를 기다리는 태스크가 취소되면, 이를 실행하는 워커 프로세스는 SIGKILL(Windows에서는 `terminateProcess()`)을 사용하여 갑작스럽게 종료됩니다.

  **매개변수:**
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], `T_Retval`]) – 콜러블
    - **args** (*`PosArgsT`) – 콜러블에 전달할 위치 인자
    - **cancellable** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 실행 중인 연산의 취소를 허용합니다
    - **limiter** ([`CapacityLimiter`](#anyio.CapacityLimiter "anyio.CapacityLimiter") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 실행 중인 프로세스의 총수를 제한하는 데 사용할 용량 제한기(생략하면 기본 제한기가 사용됨)

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  **반환 형식:**
    `T_Retval`

  **반환:**
    함수의 반환 값을 산출하는 어웨이터블.

**anyio.to_process.current_default_process_limiter()**
  기본적으로 워커 프로세스 수를 제한하는 데 사용되는 용량 제한기를 반환합니다.

  **반환 형식:**
    [`CapacityLimiter`](#anyio.CapacityLimiter "anyio.CapacityLimiter")

  **반환:**
    용량 제한기 객체

## 다른 스레드에서 비동기 코드 실행하기

**anyio.from_thread.run(*func*, args*, *token=None*)**
  워커 스레드에서 코루틴 함수를 호출합니다.

  **매개변수:**
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], [`Coroutine`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), `T_co`]]) – 코루틴 함수
    - **args** (*`PosArgsT`) – 콜러블에 전달할 위치 인자
    - **token** ([`EventLoopToken`](#anyio.lowlevel.EventLoopToken "anyio.lowlevel.EventLoopToken") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 이벤트 루프 스레드로 돌아가는 데 사용할 이벤트 루프 토큰(AnyIO 워커 스레드 외부에서 이 함수를 호출하는 경우 필수)

  **반환 형식:**
    `T_co`

  **반환:**
    코루틴 함수의 반환 값

  **예외 발생:**
    - **MissingTokenError** – 토큰이 제공되지 않았고 AnyIO 워커 스레드 외부에서 호출된 경우
    - [**RunFinishedError**](#anyio.RunFinishedError "anyio.RunFinishedError") – `token`에 연결된 이벤트 루프가 더 이상 실행 중이지 않은 경우

  버전 4.11.0에서 변경: `token` 매개변수가 추가되었습니다.

**anyio.from_thread.run_sync(*func*, args*, *token=None*)**
  워커 스레드에서 이벤트 루프 스레드의 함수를 호출합니다.

  **매개변수:**
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], `T_Retval`]) – 콜러블
    - **args** (*`PosArgsT`) – 콜러블에 전달할 위치 인자
    - **token** ([`EventLoopToken`](#anyio.lowlevel.EventLoopToken "anyio.lowlevel.EventLoopToken") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 이벤트 루프 스레드로 돌아가는 데 사용할 이벤트 루프 토큰(AnyIO 워커 스레드 외부에서 이 함수를 호출하는 경우 필수)

  **반환 형식:**
    `T_Retval`

  **반환:**
    콜러블의 반환 값

  **예외 발생:**
    - **MissingTokenError** – 토큰이 제공되지 않았고 AnyIO 워커 스레드 외부에서 호출된 경우
    - [**RunFinishedError**](#anyio.RunFinishedError "anyio.RunFinishedError") – `token`에 연결된 이벤트 루프가 더 이상 실행 중이지 않은 경우

  버전 4.11.0에서 변경: `token` 매개변수가 추가되었습니다.

**anyio.from_thread.check_cancelled()**
  현재 워커 스레드를 실행하는 호스트 태스크의 취소 스코프가 취소되었는지 확인합니다.

  호스트 태스크의 현재 취소 스코프가 실제로 취소되었으면, 백엔드별 취소 예외가 발생합니다.

  **예외 발생:**
    [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 현재 스레드가 [`to_thread.run_sync()`](#anyio.to_thread.run_sync "anyio.to_thread.run_sync")로 생성되지 않은 경우

  **반환 형식:**
    [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**anyio.from_thread.start_blocking_portal(*backend='asyncio'*, *backend_options=None*, *, *name=None*)**
  새 스레드에서 새 이벤트 루프를 시작하고 그 메인 태스크에서 블로킹 포털을 실행합니다.

  매개변수는 [`run()`](#anyio.run "anyio.run")과 같습니다.

  **매개변수:**
    - **backend** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 백엔드의 이름
    - **backend_options** ([`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")] | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 백엔드 옵션
    - **name** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 스레드의 이름

  **반환 형식:**
    [`Generator`](../python/library/collections.abc.md#collections.abc.Generator "(in Python v3.15)")[[`BlockingPortal`](#anyio.from_thread.BlockingPortal "anyio.from_thread.BlockingPortal"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

  **반환:**
    블로킹 포털을 산출하는 컨텍스트 매니저

  버전 3.0에서 변경: 이제 컨텍스트 매니저로 사용해야 합니다.

**class anyio.from_thread.BlockingPortal**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  외부 스레드가 비동기 이벤트 루프에서 코드를 실행할 수 있게 하는 객체.

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  **call(*func*, args*)**
    이벤트 루프 스레드에서 주어진 함수를 호출합니다.

    **오버로드:**
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T_Retval`]]), ***args** (*`PosArgsT`) → `T_Retval`
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], `T_Retval`]), ***args** (*`PosArgsT`) → `T_Retval`

    콜러블이 코루틴 객체를 반환하면 이를 어웨이트합니다.

    **매개변수:**
      **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], [`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T_Retval`], `T_Retval`]]) – 임의의 콜러블

    **예외 발생:**
      [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 포털이 실행 중이지 않거나 이 메서드가 이벤트 루프 스레드 안에서 호출된 경우

  **async call_async(*func*, args*, *abandon_on_cancel=False*)**
    다른 이벤트 루프에서 포털의 이벤트 루프에 있는 주어진 함수를 호출합니다.

    **오버로드:**
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T_Retval`]]), ***args** (*`PosArgsT`), **abandon_on_cancel** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) = `False` → `T_Retval`
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], `T_Retval`]), ***args** (*`PosArgsT`), **abandon_on_cancel** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) = `False` → `T_Retval`

    콜러블이 어웨이터블을 반환하면 이를 어웨이트합니다. 호출하는 태스크를 취소하면 포털에서 실행 중인 태스크가 취소됩니다.

    **매개변수:**
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], [`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T_Retval`], `T_Retval`]]) – 임의의 콜러블
      - **abandon_on_cancel** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `False`이면 취소된 태스크가 끝날 때까지 기다리고 정리 중에 발생한 모든 예외를 전파하거나, 그렇지 않으면 호출자의 취소를 다시 발생시킵니다. `True`이면 즉시 기다리는 것을 멈추고 태스크의 이후 반환 값이나 예외를 무시합니다

    **예외 발생:**
      [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 포털이 실행 중이지 않거나 이 메서드가 포털의 이벤트 루프 스레드 안에서 호출된 경우

    버전 4.16.0에 추가.

  **async sleep_until_stopped()**
    [`stop()`](#anyio.from_thread.BlockingPortal.stop "anyio.from_thread.BlockingPortal.stop")이 호출될 때까지 잠듭니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **start_task(*func*, args*, *name=None*)**
    포털의 태스크 그룹에서 태스크를 시작하고 준비가 되었음을 알릴 때까지 기다립니다.

    이 메서드는 [`abc.TaskGroup.start()`](#anyio.abc.TaskGroup.start "anyio.abc.TaskGroup.start")와 같은 방식으로 동작합니다.

    **매개변수:**
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)"), [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T_Retval`]]) – 대상 함수
      - **args** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) – `func`에 전달되는 위치 인자
      - **name** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) – 태스크의 이름(`None`이 아니면 문자열로 강제 변환됨)

    **반환:**
      (future, task_status_value)의 튜플. 여기서 `task_status_value`는 대상 함수 안에서 `task_status.started()`에 전달된 값입니다

    **반환 형식:**
      [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`Future`](../python/library/concurrent.futures.md#concurrent.futures.Future "(in Python v3.15)")[`T_Retval`], [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]

    버전 3.0에 추가.

  **start_task_soon(*func*, args*, *name=None*)**
    포털의 태스크 그룹에서 태스크를 시작합니다.

    **오버로드:**
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T_Retval`]]), ***args** (*`PosArgsT`), **name** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) = `None` → [`Future`](../python/library/concurrent.futures.md#concurrent.futures.Future "(in Python v3.15)")[`T_Retval`]
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], `T_Retval`]), ***args** (*`PosArgsT`), **name** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) = `None` → [`Future`](../python/library/concurrent.futures.md#concurrent.futures.Future "(in Python v3.15)")[`T_Retval`]

    태스크는 반환된 퓨처를 취소하여 취소할 수 있는 취소 스코프 안에서 실행됩니다.

    **매개변수:**
      - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[*`PosArgsT`], [`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T_Retval`], `T_Retval`]]) – 대상 함수
      - **args** (*`PosArgsT`) – `func`에 전달되는 위치 인자
      - **name** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) – 태스크의 이름(`None`이 아니면 문자열로 강제 변환됨)

    **반환:**
      태스크가 성공적으로 완료되면 콜러블의 반환 값으로, 그렇지 않으면 태스크에서 발생한 예외로 해결되는 퓨처

    **예외 발생:**
      [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 포털이 실행 중이지 않거나 이 메서드가 이벤트 루프 스레드 안에서 호출된 경우

    **반환 형식:**
      [concurrent.futures.Future](../python/library/concurrent.futures.md#concurrent.futures.Future "(in Python v3.15)")[T_Retval]

    버전 3.0에 추가.

  **async stop(*cancel_remaining=False*)**
    포털에 종료하도록 알립니다.

    포털이 더 이상 새 호출을 받지 않는 것으로 표시하고 [`sleep_until_stopped()`](#anyio.from_thread.BlockingPortal.sleep_until_stopped "anyio.from_thread.BlockingPortal.sleep_until_stopped")에서 빠져나갑니다.

    **매개변수:**
      **cancel_remaining** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 남아 있는 모든 태스크를 취소하고, `False`이면 반환하기 전에 끝나게 합니다

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **wrap_async_context_manager(*cm*)**
    이 포털을 통해 비동기 컨텍스트 매니저를 동기 컨텍스트 매니저로 감쌉니다.

    `__aenter__()`와 `__aexit__()`를 모두 호출하는 태스크를 생성하며, 동기 컨텍스트 매니저가 종료될 때까지 중간에서 멈춥니다.

    **매개변수:**
      **cm** ([`AbstractAsyncContextManager`](../python/library/contextlib.md#contextlib.AbstractAsyncContextManager "(in Python v3.15)")[`T_co`]) – 비동기 컨텍스트 매니저

    **반환 형식:**
      [`AbstractContextManager`](../python/library/contextlib.md#contextlib.AbstractContextManager "(in Python v3.15)")[`T_co`]

    **반환:**
      동기 컨텍스트 매니저

    버전 2.1에 추가.

**class anyio.from_thread.BlockingPortalProvider(*backend='asyncio'*, *backend_options=None*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  블로킹 포털의 매니저. 컨텍스트 매니저로 사용됩니다. 이 컨텍스트 매니저에 진입하는 첫 번째 스레드는 특정 매개변수로 블로킹 포털을 시작하게 하고, 마지막으로 빠져나가는 스레드는 포털을 종료하게 합니다. 따라서 적어도 하나의 스레드가 이 컨텍스트 매니저에 진입해 있는 한, 이 컨텍스트에서는 정확히 하나의 블로킹 포털이 실행됩니다.

  매개변수는 [`run()`](#anyio.run "anyio.run")과 같습니다.

  **매개변수:**
    - **backend** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 백엔드의 이름
    - **backend_options** ([`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")] | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 백엔드 옵션

  버전 4.4에 추가.

## 비동기 파일 I/O

**async anyio.open_file(*file*, *mode='r'*, *buffering=-1*, *encoding=None*, *errors=None*, *newline=None*, *closefd=True*, *opener=None*, *, *limiter=None*)**
  파일을 비동기로 엽니다.

  `limiter`를 제외하면 인자는 내장 [`open()`](../python/builtins/functions.md#open "(in Python v3.15)")과 정확히 같습니다.

  **매개변수:**
    **limiter** ([`CapacityLimiter`](#anyio.CapacityLimiter "anyio.CapacityLimiter") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 기본 제한기 대신 파일에 사용할 선택적 용량 제한기

  **반환 형식:**
    [`AsyncFile`](#anyio.AsyncFile "anyio.AsyncFile")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]

  **반환:**
    비동기 파일 객체

  버전 4.14.0에서 변경: `limiter` 키워드 인자가 추가되었습니다.

**anyio.wrap_file(*file*, *, *limiter=None*)**
  기존 파일을 비동기 파일로 감쌉니다.

  **매개변수:**
    - **file** ([`IO`](../python/library/typing.md#typing.IO "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]) – 기존 파일류 객체
    - **limiter** ([`CapacityLimiter`](#anyio.CapacityLimiter "anyio.CapacityLimiter") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 기본 제한기 대신 파일에 사용할 선택적 용량 제한기

  **반환 형식:**
    [`AsyncFile`](#anyio.AsyncFile "anyio.AsyncFile")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]

  **반환:**
    비동기 파일 객체

  버전 4.14.0에서 변경: `limiter` 키워드 인자가 추가되었습니다.

**class anyio.AsyncFile[*AnyStr: ([bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)"))*](*fp*, *, *limiter=None*)**
  기반 클래스: [`AsyncResource`](#anyio.abc.AsyncResource "anyio.abc.AsyncResource"), [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]

  비동기 파일 객체.

  이 클래스는 표준 파일 객체를 감싸고, (원본 파일 객체에서 사용할 수 있는 경우) 다음 블로킹 메서드의 비동기 친화적인 버전을 제공합니다:

  - read
  - read1
  - readline
  - readlines
  - readinto
  - readinto1
  - write
  - writelines
  - truncate
  - seek
  - tell
  - flush

  다른 모든 메서드는 그대로 전달됩니다.

  이 클래스는 컨텍스트 블록의 끝에서 하부 파일을 닫는 비동기 컨텍스트 매니저 프로토콜을 지원합니다.

  이 클래스는 비동기 이터레이션도 지원합니다:

  ```python
  async with await open_file(...) as f:
      async for line in f:
          print(line)
  ```

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property limiter: [CapacityLimiter](#anyio.CapacityLimiter "anyio.CapacityLimiter") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    전역 제한기가 아닌 경우, 이 파일 객체가 사용하는 용량 제한기.

  **property wrapped: [IO](../python/library/typing.md#typing.IO "(in Python v3.15)")[[AnyStr](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]**
    감싸인 파일 객체.

**class anyio.Path(args*, *limiter=None*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)")의 비동기 버전.

  이 클래스는 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)")나 [`pathlib.PurePath`](../python/library/pathlib.md#pathlib.PurePath "(in Python v3.15)")를 대체할 수 없지만, [`os.PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)") 인터페이스와 호환됩니다.

  사용 중단된 `link_to()` 메서드를 제외하고, [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)") 인터페이스의 Python 3.10 버전을 구현합니다.

  Python 버전에 따라 일부 메서드를 사용할 수 없거나 기능이 제한될 수 있습니다:

  - [`copy()`](../python/library/pathlib.md#pathlib.Path.copy "(in Python v3.15)")(Python 3.14 이상에서 사용 가능)
  - [`copy_into()`](../python/library/pathlib.md#pathlib.Path.copy_into "(in Python v3.15)")(Python 3.14 이상에서 사용 가능)
  - [`from_uri()`](../python/library/pathlib.md#pathlib.Path.from_uri "(in Python v3.15)")(Python 3.13 이상에서 사용 가능)
  - [`full_match()`](../python/library/pathlib.md#pathlib.PurePath.full_match "(in Python v3.15)")(Python 3.13 이상에서 사용 가능)
  - [`info`](../python/library/pathlib.md#pathlib.Path.info "(in Python v3.15)")(Python 3.14 이상에서 사용 가능)
  - [`is_junction()`](../python/library/pathlib.md#pathlib.Path.is_junction "(in Python v3.15)")(Python 3.12 이상에서 사용 가능)
  - [`match()`](../python/library/pathlib.md#pathlib.PurePath.match "(in Python v3.15)")(`case_sensitive` 매개변수는 Python 3.13 이상에서만 사용 가능)
  - [`move()`](../python/library/pathlib.md#pathlib.Path.move "(in Python v3.15)")(Python 3.14 이상에서 사용 가능)
  - [`move_into()`](../python/library/pathlib.md#pathlib.Path.move_into "(in Python v3.15)")(Python 3.14 이상에서 사용 가능)
  - [`relative_to()`](../python/library/pathlib.md#pathlib.PurePath.relative_to "(in Python v3.15)")(`walk_up` 매개변수는 Python 3.12 이상에서만 사용 가능)
  - [`walk()`](../python/library/pathlib.md#pathlib.Path.walk "(in Python v3.15)")(Python 3.12 이상에서 사용 가능)

  디스크 I/O를 수행하는 모든 메서드는 어웨이트해야 합니다. 해당 메서드는 다음과 같습니다:

  - [`absolute()`](../python/library/pathlib.md#pathlib.Path.absolute "(in Python v3.15)")
  - [`chmod()`](../python/library/pathlib.md#pathlib.Path.chmod "(in Python v3.15)")
  - [`cwd()`](../python/library/pathlib.md#pathlib.Path.cwd "(in Python v3.15)")
  - [`exists()`](../python/library/pathlib.md#pathlib.Path.exists "(in Python v3.15)")
  - [`expanduser()`](../python/library/pathlib.md#pathlib.Path.expanduser "(in Python v3.15)")
  - [`group()`](../python/library/pathlib.md#pathlib.Path.group "(in Python v3.15)")
  - [`hardlink_to()`](../python/library/pathlib.md#pathlib.Path.hardlink_to "(in Python v3.15)")
  - [`home()`](../python/library/pathlib.md#pathlib.Path.home "(in Python v3.15)")
  - [`is_block_device()`](../python/library/pathlib.md#pathlib.Path.is_block_device "(in Python v3.15)")
  - [`is_char_device()`](../python/library/pathlib.md#pathlib.Path.is_char_device "(in Python v3.15)")
  - [`is_dir()`](../python/library/pathlib.md#pathlib.Path.is_dir "(in Python v3.15)")
  - [`is_fifo()`](../python/library/pathlib.md#pathlib.Path.is_fifo "(in Python v3.15)")
  - [`is_file()`](../python/library/pathlib.md#pathlib.Path.is_file "(in Python v3.15)")
  - [`is_junction()`](../python/library/pathlib.md#pathlib.Path.is_junction "(in Python v3.15)")
  - [`is_mount()`](../python/library/pathlib.md#pathlib.Path.is_mount "(in Python v3.15)")
  - [`is_socket()`](../python/library/pathlib.md#pathlib.Path.is_socket "(in Python v3.15)")
  - [`is_symlink()`](../python/library/pathlib.md#pathlib.Path.is_symlink "(in Python v3.15)")
  - [`lchmod()`](../python/library/pathlib.md#pathlib.Path.lchmod "(in Python v3.15)")
  - [`lstat()`](../python/library/pathlib.md#pathlib.Path.lstat "(in Python v3.15)")
  - [`mkdir()`](../python/library/pathlib.md#pathlib.Path.mkdir "(in Python v3.15)")
  - [`open()`](../python/library/pathlib.md#pathlib.Path.open "(in Python v3.15)")
  - [`owner()`](../python/library/pathlib.md#pathlib.Path.owner "(in Python v3.15)")
  - [`read_bytes()`](../python/library/pathlib.md#pathlib.Path.read_bytes "(in Python v3.15)")
  - [`read_text()`](../python/library/pathlib.md#pathlib.Path.read_text "(in Python v3.15)")
  - [`readlink()`](../python/library/pathlib.md#pathlib.Path.readlink "(in Python v3.15)")
  - [`rename()`](../python/library/pathlib.md#pathlib.Path.rename "(in Python v3.15)")
  - [`replace()`](../python/library/pathlib.md#pathlib.Path.replace "(in Python v3.15)")
  - [`resolve()`](../python/library/pathlib.md#pathlib.Path.resolve "(in Python v3.15)")
  - [`rmdir()`](../python/library/pathlib.md#pathlib.Path.rmdir "(in Python v3.15)")
  - [`samefile()`](../python/library/pathlib.md#pathlib.Path.samefile "(in Python v3.15)")
  - [`stat()`](../python/library/pathlib.md#pathlib.Path.stat "(in Python v3.15)")
  - [`symlink_to()`](../python/library/pathlib.md#pathlib.Path.symlink_to "(in Python v3.15)")
  - [`touch()`](../python/library/pathlib.md#pathlib.Path.touch "(in Python v3.15)")
  - [`unlink()`](../python/library/pathlib.md#pathlib.Path.unlink "(in Python v3.15)")
  - [`walk()`](../python/library/pathlib.md#pathlib.Path.walk "(in Python v3.15)")
  - [`write_bytes()`](../python/library/pathlib.md#pathlib.Path.write_bytes "(in Python v3.15)")
  - [`write_text()`](../python/library/pathlib.md#pathlib.Path.write_text "(in Python v3.15)")

  또한 다음 메서드는 [`Path`](#anyio.Path "anyio.Path") 객체를 산출하는 비동기 이터레이터를 반환합니다:

  - [`glob()`](../python/library/pathlib.md#pathlib.Path.glob "(in Python v3.15)")
  - [`iterdir()`](../python/library/pathlib.md#pathlib.Path.iterdir "(in Python v3.15)")
  - [`rglob()`](../python/library/pathlib.md#pathlib.Path.rglob "(in Python v3.15)")

  버전 4.14.0에서 변경: `limiter` 키워드 인자가 추가되었습니다.

  **property limiter: [CapacityLimiter](#anyio.CapacityLimiter "anyio.CapacityLimiter") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    전역 제한기가 아닌 경우, 이 경로가 사용하는 용량 제한기.

  **parser: ClassVar[ModuleType] = <module 'posixpath' (frozen)>**

## 임시 파일과 디렉터리

**async anyio.mkstemp(*suffix=None*, *prefix=None*, *dir=None*, *text=False*)**
  비동기로 임시 파일을 만들고 OS 수준 핸들과 파일 이름을 반환합니다.

  이 함수는 tempfile.mkstemp를 감싸고 백그라운드 스레드에서 실행합니다.

  **매개변수:**
    - **suffix** ([`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]) – 파일 이름에 추가할 접미사.
    - **prefix** ([`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]) – 파일 이름에 추가할 접두사.
    - **dir** ([`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]) – 임시 파일이 만들어지는 디렉터리.
    - **text** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – 파일을 텍스트 모드로 열지 여부.

  **반환 형식:**
    [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)"), [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]

  **반환:**
    파일 디스크립터와 파일 이름을 담고 있는 튜플.

**async anyio.mkdtemp(*suffix=None*, *prefix=None*, *dir=None*)**
  비동기로 임시 디렉터리를 만들고 그 경로를 반환합니다.

  이 함수는 tempfile.mkdtemp를 감싸고 백그라운드 스레드에서 실행합니다.

  **매개변수:**
    - **suffix** ([`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]) – 디렉터리 이름에 추가할 접미사.
    - **prefix** ([`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]) – 디렉터리 이름에 추가할 접두사.
    - **dir** ([`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]) – 임시 디렉터리가 만들어지는 부모 디렉터리.

  **반환 형식:**
    [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

  **반환:**
    만들어진 임시 디렉터리의 경로.

**async anyio.gettempdir()**
  비동기로 임시 파일에 사용되는 디렉터리의 이름을 반환합니다.

  이 함수는 tempfile.gettempdir을 감싸고 백그라운드 스레드에서 실행합니다.

  **반환 형식:**
    [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")

  **반환:**
    문자열로 된 임시 디렉터리의 경로.

**async anyio.gettempdirb()**
  비동기로 임시 파일에 사용되는 디렉터리의 이름을 바이트로 반환합니다.

  이 함수는 tempfile.gettempdirb를 감싸고 백그라운드 스레드에서 실행합니다.

  **반환 형식:**
    [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

  **반환:**
    바이트로 된 임시 디렉터리의 경로.

**class anyio.TemporaryFile[*AnyStr: ([bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)"))*](*mode='w+b'*, *buffering=-1*, *encoding=None*, *newline=None*, *suffix=None*, *prefix=None*, *dir=None*, *, *errors=None*)**
  기반 클래스: [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]

  자동으로 만들어지고 정리되는 비동기 임시 파일.

  **오버로드:**
    - **mode** (`OpenBinaryMode`) = `...`, **buffering** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) = `...`, **encoding** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **newline** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **suffix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **prefix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **dir** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, *, **errors** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`
    - **mode** (`OpenTextMode`), **buffering** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) = `...`, **encoding** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **newline** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **suffix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **prefix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **dir** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, *, **errors** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`

  이 클래스는 임시 파일에 대한 비동기 컨텍스트 매니저 인터페이스를 제공합니다. 파일은 백그라운드 스레드에서 Python의 표준 tempfile.TemporaryFile 함수를 사용하여 만들어지고, AsyncFile을 사용하여 비동기 파일로 감싸집니다.

  **매개변수:**
    - **mode** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[`OpenTextMode`, `OpenBinaryMode`]) – 파일을 여는 모드. 기본값은 “w+b”입니다.
    - **buffering** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 버퍼링 정책(-1은 기본 버퍼링을 의미함).
    - **encoding** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 파일을 디코딩하거나 인코딩하는 데 사용되는 인코딩. 텍스트 모드에서만 적용됩니다.
    - **newline** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 유니버설 줄 넘김 모드의 동작 방식을 제어합니다(텍스트 모드에서만 적용됨).
    - **suffix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 임시 파일 이름의 접미사.
    - **prefix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 임시 파일 이름의 접두사.
    - **dir** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 임시 파일이 만들어지는 디렉터리.
    - **errors** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 인코딩/디코딩 오류에 사용되는 오류 처리 방식.

**class anyio.NamedTemporaryFile[*AnyStr: ([bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)"))*](*mode='w+b'*, *buffering=-1*, *encoding=None*, *newline=None*, *suffix=None*, *prefix=None*, *dir=None*, *delete=True*, *, *errors=None*, *delete_on_close=True*)**
  기반 클래스: [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]

  자동으로 만들어지고 정리되는, 이름 있는 비동기 임시 파일.

  **오버로드:**
    - **mode** (`OpenBinaryMode`) = `...`, **buffering** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) = `...`, **encoding** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **newline** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **suffix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **prefix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **dir** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **delete** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) = `...`, *, **errors** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **delete_on_close** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) = `...`
    - **mode** (`OpenTextMode`), **buffering** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) = `...`, **encoding** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **newline** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **suffix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **prefix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **dir** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **delete** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) = `...`, *, **errors** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **delete_on_close** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) = `...`

  이 클래스는 파일 시스템에서 이름이 보이는 임시 파일을 위한 비동기 컨텍스트 매니저를 제공합니다. Python의 표준 [`NamedTemporaryFile()`](../python/library/tempfile.md#tempfile.NamedTemporaryFile "(in Python v3.15)") 함수를 사용하고, 비동기 연산을 위해 파일 객체를 [`AsyncFile`](#anyio.AsyncFile "anyio.AsyncFile")로 감쌉니다.

  **매개변수:**
    - **mode** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[`OpenBinaryMode`, `OpenTextMode`]) – 파일을 여는 모드. 기본값은 “w+b”입니다.
    - **buffering** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 버퍼링 정책(-1은 기본 버퍼링을 의미함).
    - **encoding** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 파일을 디코딩하거나 인코딩하는 데 사용되는 인코딩. 텍스트 모드에서만 적용됩니다.
    - **newline** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 유니버설 줄 넘김 모드의 동작 방식을 제어합니다(텍스트 모드에서만 적용됨).
    - **suffix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 임시 파일 이름의 접미사.
    - **prefix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 임시 파일 이름의 접두사.
    - **dir** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 임시 파일이 만들어지는 디렉터리.
    - **delete** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – 파일을 닫을 때 삭제할지 여부.
    - **errors** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 인코딩/디코딩 오류에 사용되는 오류 처리 방식.
    - **delete_on_close** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – (Python 3.12+) 닫을 때 파일을 삭제할지 여부.

**class anyio.SpooledTemporaryFile[*AnyStr: ([bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)"))*](*max_size=0*, *mode='w+b'*, *buffering=-1*, *encoding=None*, *newline=None*, *suffix=None*, *prefix=None*, *dir=None*, *, *errors=None*)**
  기반 클래스: [`AsyncFile`](#anyio.AsyncFile "anyio.AsyncFile")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]

  메모리에서 시작하여 디스크로 스풀링되는 비동기 임시 파일.

  **오버로드:**
    - **max_size** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) = `...`, **mode** (`OpenBinaryMode`) = `...`, **buffering** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) = `...`, **encoding** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **newline** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **suffix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **prefix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **dir** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, *, **errors** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`
    - **max_size** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) = `...`, **mode** (`OpenTextMode`) = `...`, **buffering** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) = `...`, **encoding** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **newline** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **suffix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **prefix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **dir** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, *, **errors** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`

  이 클래스는 Python의 표준 [`SpooledTemporaryFile`](../python/library/tempfile.md#tempfile.SpooledTemporaryFile "(in Python v3.15)")과 매우 비슷하게, 스풀링된 임시 파일에 대한 비동기 인터페이스를 제공합니다. 비동기 쓰기 연산을 지원하며 디스크로의 롤오버를 강제하는 메서드를 제공합니다.

  **매개변수:**
    - **max_size** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 파일이 디스크로 롤오버되기 전의 최대 크기(바이트). 값 0(기본값)은 자동 롤오버를 비활성화합니다.
    - **mode** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[`OpenBinaryMode`, `OpenTextMode`]) – 파일을 여는 모드. 기본값은 “w+b”입니다.
    - **buffering** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 버퍼링 정책(-1은 기본 버퍼링을 의미함).
    - **encoding** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 파일을 디코딩하거나 인코딩하는 데 사용되는 인코딩(텍스트 모드만).
    - **newline** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 유니버설 줄 넘김 모드의 동작 방식을 제어합니다(텍스트 모드만).
    - **suffix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 임시 파일 이름의 접미사.
    - **prefix** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 임시 파일 이름의 접두사.
    - **dir** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 임시 파일이 만들어지는 디렉터리.
    - **errors** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 인코딩/디코딩 오류에 사용되는 오류 처리 방식.

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async write(*b*)**
    스풀링된 임시 파일에 비동기로 데이터를 씁니다.

    **오버로드:**
      - **b** (`ReadableBuffer`) → [`int`](../python/builtins/functions.md#int "(in Python v3.15)")
      - **b** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")) → [`int`](../python/builtins/functions.md#int "(in Python v3.15)")

    파일이 아직 롤오버되지 않았으면 데이터는 동기적으로 쓰이며, 크기가 최대 크기를 초과하면 롤오버가 트리거됩니다.

    **매개변수:**
      **b** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[`ReadableBuffer`, [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]) – 쓸 데이터.

    **반환:**
      쓴 바이트 수.

    **예외 발생:**
      [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 하부 파일이 초기화되지 않은 경우.

  **async writelines(*lines*)**
    스풀링된 임시 파일에 비동기로 줄 리스트를 씁니다.

    **오버로드:**
      - **lines** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`ReadableBuffer`]) → [`None`](../python/builtins/constants.md#None "(in Python v3.15)")
      - **lines** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]) → [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

    파일이 아직 롤오버되지 않았으면 줄은 동기적으로 쓰이며, 크기가 최대 크기를 초과하면 롤오버가 트리거됩니다.

    **매개변수:**
      **lines** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`ReadableBuffer`]) – 쓸 줄의 이터러블.

    **예외 발생:**
      [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 하부 파일이 초기화되지 않은 경우.

**class anyio.TemporaryDirectory[*AnyStr: ([bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)"))*](*suffix=None*, *prefix=None*, *dir=None*, *, *ignore_cleanup_errors=False*, *delete=True*)**
  기반 클래스: [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]

  자동으로 만들어지고 정리되는 비동기 임시 디렉터리.

  이 클래스는 임시 디렉터리를 만들기 위한 비동기 컨텍스트 매니저를 제공합니다. Python의 표준 [`TemporaryDirectory`](../python/library/tempfile.md#tempfile.TemporaryDirectory "(in Python v3.15)")를 감싸서 백그라운드 스레드에서 디렉터리 생성과 정리 연산을 수행합니다.

  **매개변수:**
    - **suffix** ([`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]) – 임시 디렉터리 이름에 추가할 접미사.
    - **prefix** ([`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]) – 임시 디렉터리 이름에 추가할 접두사.
    - **dir** ([`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)")[[`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")]) – 임시 디렉터리가 만들어지는 부모 디렉터리.
    - **ignore_cleanup_errors** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – 정리 중에 오류를 무시할지 여부
    - **delete** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – 닫을 때 디렉터리를 삭제할지 여부(Python 3.12+).

## 컨텍스트 매니저 믹스인 클래스

**class anyio.ContextManagerMixin**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  제너레이터 기반 구현을 통해 컨텍스트 매니저 기능을 제공하는 믹스인 클래스.

  이 클래스를 사용하면 제너레이터를 반환해야 하는 [`__contextmanager__()`](#anyio.ContextManagerMixin.__contextmanager__ "anyio.ContextManagerMixin.__contextmanager__")를 통해 컨텍스트 매니저를 구현할 수 있습니다. 동작 방식은 [`@contextmanager`](../python/library/contextlib.md#contextlib.contextmanager "(in Python v3.15)")를 본뜨도록 의도되었습니다.

  참고

  이 믹스인을 사용하는 클래스는 컨텍스트 매니저로서 재진입할 수 없습니다. 즉, 일단 진입하면 먼저 빠져나가기 전에는 다시 진입할 수 없습니다.

  더 보기

  [컨텍스트 매니저 믹스인 클래스](contextmanagers.md)

  **abstractmethod __contextmanager__()**
    여기에 컨텍스트 매니저 로직을 구현하세요.

    이 메서드는 **반드시** [`@contextmanager`](../python/library/contextlib.md#contextlib.contextmanager "(in Python v3.15)")로 데코레이트해야 합니다.

    참고

    `yield`는 감싸인 컨텍스트 블록에서 발생한 모든 예외를 발생시킨다는 점을 기억하고, `finally:` 블록을 사용하여 리소스를 정리하세요!

    **반환 형식:**
      [`AbstractContextManager`](../python/library/contextlib.md#contextlib.AbstractContextManager "(in Python v3.15)")[[`object`](../python/builtins/functions.md#object "(in Python v3.15)"), [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

    **반환:**
      컨텍스트 매니저 객체

**class anyio.AsyncContextManagerMixin**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  제너레이터 기반 구현을 통해 비동기 컨텍스트 매니저 기능을 제공하는 믹스인 클래스.

  이 클래스를 사용하면 [`__asynccontextmanager__()`](#anyio.AsyncContextManagerMixin.__asynccontextmanager__ "anyio.AsyncContextManagerMixin.__asynccontextmanager__")를 통해 컨텍스트 매니저를 구현할 수 있습니다. 동작 방식은 [`@asynccontextmanager`](../python/library/contextlib.md#contextlib.asynccontextmanager "(in Python v3.15)")를 본뜨도록 의도되었습니다.

  참고

  이 믹스인을 사용하는 클래스는 컨텍스트 매니저로서 재진입할 수 없습니다. 즉, 일단 진입하면 먼저 빠져나가기 전에는 다시 진입할 수 없습니다.

  더 보기

  [컨텍스트 매니저 믹스인 클래스](contextmanagers.md)

  **abstractmethod __asynccontextmanager__()**
    여기에 비동기 컨텍스트 매니저 로직을 구현하세요.

    이 메서드는 **반드시** [`@asynccontextmanager`](../python/library/contextlib.md#contextlib.asynccontextmanager "(in Python v3.15)")로 데코레이트해야 합니다.

    참고

    `yield`는 감싸인 컨텍스트 블록에서 발생한 모든 예외를 발생시킨다는 점을 기억하고, `finally:` 블록을 사용하여 리소스를 정리하세요!

    **반환 형식:**
      [`AbstractAsyncContextManager`](../python/library/contextlib.md#contextlib.AbstractAsyncContextManager "(in Python v3.15)")[[`object`](../python/builtins/functions.md#object "(in Python v3.15)"), [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

    **반환:**
      비동기 컨텍스트 매니저 객체

## 스트림과 스트림 래퍼

**anyio.create_memory_object_stream(*max_buffer_size=0*, *item_type=None*)**
  메모리 객체 스트림을 만듭니다.

  스트림의 항목 타입은 `create_memory_object_stream[T_Item]()`처럼 어노테이션할 수 있습니다.

  **매개변수:**
    - **max_buffer_size** ([`float`](../python/builtins/functions.md#float "(in Python v3.15)")) – `send()`가 블록되기 시작할 때까지 버퍼에 보관되는 항목의 수
    - **item_type** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) –

      정적 타이핑을 위해 스트림에 올바른 제네릭 타입을 표시하는 이전 방법(AnyIO 4에서는 아무것도 하지 않음)

      버전 4.0부터 폐지됨: 대신 `create_memory_object_stream[YourItemType](...)`를 사용하세요.

  **반환:**
    (송신 스트림, 수신 스트림)의 튜플

**class anyio.abc.UnreliableObjectReceiveStream[*T_co*]**
  기반 클래스: [`AsyncResource`](#anyio.abc.AsyncResource "anyio.abc.AsyncResource"), [`TypedAttributeProvider`](#anyio.TypedAttributeProvider "anyio.TypedAttributeProvider"), [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T_co`]

  객체를 받기 위한 인터페이스.

  이 인터페이스는 받은 메시지가 전송된 순서대로 도착하거나 누락되는 메시지가 없다는 것을 보장하지 않습니다.

  이 타입의 객체를 비동기로 순회하면 주어진 타입 매개변수와 일치하는 객체를 산출합니다.

  **abstractmethod async receive()**
    다음 항목을 받습니다.

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 수신 스트림이 명시적으로 닫힌 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 이 스트림이 다른 쪽 끝에서 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 이 스트림이 외부 원인으로 인해 사용할 수 없게 된 경우

    **반환 형식:**
      `T_co`

**class anyio.abc.UnreliableObjectSendStream[*T_contra*]**
  기반 클래스: [`AsyncResource`](#anyio.abc.AsyncResource "anyio.abc.AsyncResource"), [`TypedAttributeProvider`](#anyio.TypedAttributeProvider "anyio.TypedAttributeProvider"), [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T_contra`]

  객체를 보내기 위한 인터페이스.

  이 인터페이스는 보낸 메시지가 전송된 순서와 같은 순서로 수신자에게 도착하거나 도착한다는 것 자체를 보장하지 않습니다.

  **abstractmethod async send(*item*)**
    상대방에게 항목을 보냅니다.

    **매개변수:**
      **item** (`T_contra`) – 보낼 항목

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 송신 스트림이 명시적으로 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 이 스트림이 외부 원인으로 인해 사용할 수 없게 된 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.UnreliableObjectStream[*T_Item*]**
  기반 클래스: [`UnreliableObjectReceiveStream`](#anyio.abc.UnreliableObjectReceiveStream "anyio.abc.UnreliableObjectReceiveStream")[`T_Item`], [`UnreliableObjectSendStream`](#anyio.abc.UnreliableObjectSendStream "anyio.abc.UnreliableObjectSendStream")[`T_Item`]

  메시지 전달의 순서나 신뢰성을 보장하지 않는 양방향 메시지 스트림.

**class anyio.abc.ObjectReceiveStream[*T_co*]**
  기반 클래스: [`UnreliableObjectReceiveStream`](#anyio.abc.UnreliableObjectReceiveStream "anyio.abc.UnreliableObjectReceiveStream")[`T_co`]

  메시지가 전송된 순서와 같은 순서로 수신되고 누락되는 메시지가 없음을 보장하는 수신 메시지 스트림.

**class anyio.abc.ObjectSendStream[*T_contra*]**
  기반 클래스: [`UnreliableObjectSendStream`](#anyio.abc.UnreliableObjectSendStream "anyio.abc.UnreliableObjectSendStream")[`T_contra`]

  중간에 누락되는 메시지 없이, 전송된 순서와 같은 순서로 메시지가 전달됨을 보장하는 송신 메시지 스트림.

**class anyio.abc.ObjectStream[*T_Item*]**
  기반 클래스: [`ObjectReceiveStream`](#anyio.abc.ObjectReceiveStream "anyio.abc.ObjectReceiveStream")[`T_Item`], [`ObjectSendStream`](#anyio.abc.ObjectSendStream "anyio.abc.ObjectSendStream")[`T_Item`], [`UnreliableObjectStream`](#anyio.abc.UnreliableObjectStream "anyio.abc.UnreliableObjectStream")[`T_Item`]

  메시지 전달의 순서와 신뢰성을 보장하는 양방향 메시지 스트림.

  **abstractmethod async send_eof()**
    상대방에게 파일 끝 표시를 보냅니다.

    이 메서드를 호출한 후에는 이 스트림에 더 이상 데이터를 보내려고 해서는 안 됩니다. 이 메서드는 멱등적입니다(연속으로 호출해도 아무것도 하지 않습니다).

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.ByteReceiveStream**
  기반 클래스: [`AsyncResource`](#anyio.abc.AsyncResource "anyio.abc.AsyncResource"), [`TypedAttributeProvider`](#anyio.TypedAttributeProvider "anyio.TypedAttributeProvider")

  단일 상대방에게서 바이트를 받기 위한 인터페이스.

  이 바이트 스트림을 순회하면 임의 길이의 바이트 문자열을 산출하지만, 65536바이트를 넘지 않습니다.

  **abstractmethod async receive(*max_bytes=65536*)**
    상대방에게서 최대 `max_bytes`바이트를 받습니다.

    참고

    이 인터페이스의 구현자는 빈 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") 객체를 반환해서는 안 되며, 사용자는 이를 무시해야 합니다.

    **매개변수:**
      **max_bytes** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 받을 최대 바이트 수(양의 정수여야 함)

    **반환 형식:**
      [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

    **반환:**
      받은 바이트

    **예외 발생:**
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – `max_bytes`가 1보다 작은 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 이 스트림이 다른 쪽 끝에서 닫힌 경우

**class anyio.abc.ByteSendStream**
  기반 클래스: [`AsyncResource`](#anyio.abc.AsyncResource "anyio.abc.AsyncResource"), [`TypedAttributeProvider`](#anyio.TypedAttributeProvider "anyio.TypedAttributeProvider")

  단일 상대방에게 바이트를 보내기 위한 인터페이스.

  **abstractmethod async send(*item*)**
    주어진 바이트를 상대방에게 보냅니다.

    **매개변수:**
      **item** ([`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 보낼 바이트

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.ByteStream**
  기반 클래스: [`ByteReceiveStream`](#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream"), [`ByteSendStream`](#anyio.abc.ByteSendStream "anyio.abc.ByteSendStream")

  양방향 바이트 스트림.

  **abstractmethod async send_eof()**
    상대방에게 파일 끝 표시를 보냅니다.

    이 메서드를 호출한 후에는 이 스트림에 더 이상 데이터를 보내려고 해서는 안 됩니다. 이 메서드는 멱등적입니다(연속으로 호출해도 아무것도 하지 않습니다).

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.Listener[*T_co*]**
  기반 클래스: [`AsyncResource`](#anyio.abc.AsyncResource "anyio.abc.AsyncResource"), [`TypedAttributeProvider`](#anyio.TypedAttributeProvider "anyio.TypedAttributeProvider"), [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T_co`]

  들어오는 연결을 수락할 수 있게 하는 객체의 인터페이스.

  **abstractmethod async serve(*handler*, *task_group=None*)**
    들어오는 연결을 도착하는 대로 수락하고 이를 처리할 태스크를 시작합니다.

    **매개변수:**
      - **handler** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`T_co`], [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]) – 수락된 각 연결을 처리하는 데 사용될 콜러블
      - **task_group** ([`TaskGroup`](#anyio.abc.TaskGroup "anyio.abc.TaskGroup") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 수락된 각 연결을 처리하는 태스크를 시작하는 데 사용될 태스크 그룹(생략하면 임시 태스크 그룹이 만들어짐)

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.ObjectStreamConnectable[*T_co*]**
  기반 클래스: [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T_co`]

  **abstractmethod async connect()**
    원격 엔드포인트에 연결합니다.

    **반환 형식:**
      [`ObjectStream`](#anyio.abc.ObjectStream "anyio.abc.ObjectStream")[`T_co`]

    **반환:**
      원격 측에 연결된 객체 스트림

    **예외 발생:**
      [**ConnectionFailed**](#anyio.ConnectionFailed "anyio.ConnectionFailed") – 연결에 실패한 경우

**class anyio.abc.ByteStreamConnectable**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **abstractmethod async connect()**
    원격 엔드포인트에 연결합니다.

    **반환 형식:**
      [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream")

    **반환:**
      원격 측에 연결된 바이트 스트림

    **예외 발생:**
      [**ConnectionFailed**](#anyio.ConnectionFailed "anyio.ConnectionFailed") – 연결에 실패한 경우

**anyio.abc.AnyUnreliableByteReceiveStream**
  `UnreliableObjectReceiveStream`[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`ByteReceiveStream`](#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream")의 별칭

**anyio.abc.AnyUnreliableByteSendStream**
  `UnreliableObjectSendStream`[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`ByteSendStream`](#anyio.abc.ByteSendStream "anyio.abc.ByteSendStream")의 별칭

**anyio.abc.AnyUnreliableByteStream**
  `UnreliableObjectStream`[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream")의 별칭

**anyio.abc.AnyByteReceiveStream**
  `ObjectReceiveStream`[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`ByteReceiveStream`](#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream")의 별칭

**anyio.abc.AnyByteSendStream**
  `ObjectSendStream`[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`ByteSendStream`](#anyio.abc.ByteSendStream "anyio.abc.ByteSendStream")의 별칭

**anyio.abc.AnyByteStream**
  `ObjectStream`[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream")의 별칭

**anyio.abc.AnyByteStreamConnectable**
  `ObjectStreamConnectable`[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`ByteStreamConnectable`](#anyio.abc.ByteStreamConnectable "anyio.abc.ByteStreamConnectable")의 별칭

**class anyio.streams.buffered.BufferedByteReceiveStream(*receive_stream*)**
  기반 클래스: [`ByteReceiveStream`](#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream")

  임의의 바이트 기반 수신 스트림을 감싸고, 버퍼를 사용하여 바이트 스트림 형태로 정교한 수신 기능을 제공합니다.

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property buffer: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")**
    현재 버퍼에 있는 바이트.

  **property extra_attributes: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), [Callable](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")]]**
    추가 어트리뷰트를, 해당 값을 반환하는 콜러블에 매핑한 것.

    제공자가 다른 제공자를 감싸는 경우, 해당 래퍼의 어트리뷰트도 반환된 매핑에 포함되어야 합니다(그러나 래퍼는 감싸인 인스턴스의 콜러블을 재정의할 수 있습니다).

  **feed_data(*data*, */*)**
    버퍼에 데이터를 직접 추가합니다.

    버퍼에 있는 모든 데이터는 감싸인 스트림에서 무언가를 받기 전에 수신 연산에서 소비됩니다.

    **매개변수:**
      **data** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[[`SupportsIndex`](../python/library/typing.md#typing.SupportsIndex "(in Python v3.15)")]) – 버퍼에 추가할 데이터(바이트 또는 `__index__()`를 지원하는 다른 무엇이든 가능)

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async receive(*max_bytes=65536*)**
    상대방에게서 최대 `max_bytes`바이트를 받습니다.

    참고

    이 인터페이스의 구현자는 빈 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") 객체를 반환해서는 안 되며, 사용자는 이를 무시해야 합니다.

    **매개변수:**
      **max_bytes** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 받을 최대 바이트 수(양의 정수여야 함)

    **반환 형식:**
      [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

    **반환:**
      받은 바이트

    **예외 발생:**
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – `max_bytes`가 1보다 작은 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 이 스트림이 다른 쪽 끝에서 닫힌 경우

  **async receive_exactly(*nbytes*)**
    스트림에서 정확히 주어진 양의 바이트를 읽습니다.

    **매개변수:**
      **nbytes** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 읽을 바이트 수

    **반환 형식:**
      [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

    **반환:**
      읽은 바이트

    **예외 발생:**
      - [**IncompleteRead**](#anyio.IncompleteRead "anyio.IncompleteRead") – 요청된 양의 바이트를 스트림에서 읽기 전에 스트림이 닫힌 경우
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 이 스트림이 명시적으로 닫힌 경우

  **async receive_until(*delimiter*, *max_bytes*)**
    구분자를 찾거나 max_bytes를 읽을 때까지 스트림에서 읽습니다.

    **매개변수:**
      - **delimiter** ([`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 스트림에서 찾을 표시
      - **max_bytes** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – [`DelimiterNotFound`](#anyio.DelimiterNotFound "anyio.DelimiterNotFound")를 발생시키기 전에 읽을 최대 바이트 수

    **반환 형식:**
      [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

    **반환:**
      읽은 바이트(구분자는 포함하지 않음)

    **예외 발생:**
      - [**IncompleteRead**](#anyio.IncompleteRead "anyio.IncompleteRead") – 구분자를 찾기 전에 스트림이 닫힌 경우
      - [**DelimiterNotFound**](#anyio.DelimiterNotFound "anyio.DelimiterNotFound") – 허용된 최대치까지 읽은 바이트 안에서 구분자를 찾을 수 없는 경우
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 이 스트림이 명시적으로 닫힌 경우

**class anyio.streams.buffered.BufferedByteStream(*stream*)**
  기반 클래스: [`BufferedByteReceiveStream`](#anyio.streams.buffered.BufferedByteReceiveStream "anyio.streams.buffered.BufferedByteReceiveStream"), [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream")

  [`BufferedByteReceiveStream`](#anyio.streams.buffered.BufferedByteReceiveStream "anyio.streams.buffered.BufferedByteReceiveStream")의 전이중 변형. 모든 쓰기는 감싸인 스트림으로 그대로 전달됩니다.

  **async send(*item*)**
    주어진 바이트를 상대방에게 보냅니다.

    **매개변수:**
      **item** ([`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 보낼 바이트

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

    **재정의:**
      [`ByteSendStream.send`](#anyio.abc.ByteSendStream.send "anyio.abc.ByteSendStream.send")

  **async send_eof()**
    상대방에게 파일 끝 표시를 보냅니다.

    이 메서드를 호출한 후에는 이 스트림에 더 이상 데이터를 보내려고 해서는 안 됩니다. 이 메서드는 멱등적입니다(연속으로 호출해도 아무것도 하지 않습니다).

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

    **재정의:**
      [`ByteStream.send_eof`](#anyio.abc.ByteStream.send_eof "anyio.abc.ByteStream.send_eof")

**class anyio.streams.file.FileStreamAttribute**
  기반 클래스: [`TypedAttributeSet`](#anyio.TypedAttributeSet "anyio.TypedAttributeSet")

  **file: [IO](../python/library/typing.md#typing.IO "(in Python v3.15)")[[bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] = <object object>**
    열린 파일 디스크립터

  **fileno: [int](../python/builtins/functions.md#int "(in Python v3.15)") = <object object>**
    사용할 수 있는 경우 파일 번호(파일이 실제 파일이나 TTY여야 함)

  **path: [Path](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)") = <object object>**
    사용할 수 있는 경우 파일 시스템에서의 파일 경로(파일이 실제 파일이어야 함)

**class anyio.streams.file.FileReadStream(*file*)**
  기반 클래스: `_BaseFileStream`, [`ByteReceiveStream`](#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream")

  파일 시스템의 파일에서 읽는 바이트 스트림.

  **매개변수:**
    **file** ([`IO`](../python/library/typing.md#typing.IO "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]) – 바이너리 모드로 읽기 위해 연 파일

  버전 3.0에 추가.

  **async classmethod from_path(*path*)**
    주어진 파일을 열어 파일 읽기 스트림을 만듭니다.

    **매개변수:**
      **path** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]) – 읽을 파일의 경로

    **반환 형식:**
      [`FileReadStream`](#anyio.streams.file.FileReadStream "anyio.streams.file.FileReadStream")

  **async receive(*max_bytes=65536*)**
    상대방에게서 최대 `max_bytes`바이트를 받습니다.

    참고

    이 인터페이스의 구현자는 빈 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") 객체를 반환해서는 안 되며, 사용자는 이를 무시해야 합니다.

    **매개변수:**
      **max_bytes** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 받을 최대 바이트 수(양의 정수여야 함)

    **반환 형식:**
      [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

    **반환:**
      받은 바이트

    **예외 발생:**
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – `max_bytes`가 1보다 작은 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 이 스트림이 다른 쪽 끝에서 닫힌 경우

  **async seek(*position*, *whence=0*)**
    파일을 주어진 위치로 이동합니다.

    더 보기

    [`io.IOBase.seek()`](../python/library/io.md#io.IOBase.seek "(in Python v3.15)")

    참고

    모든 파일 디스크립터가 위치를 이동할 수 있는 것은 아닙니다.

    **매개변수:**
      - **position** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 파일을 이동할 위치
      - **whence** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – `position`이 해석되는 방식을 제어합니다

    **반환 형식:**
      [`int`](../python/builtins/functions.md#int "(in Python v3.15)")

    **반환:**
      새로운 절대 위치

    **예외 발생:**
      [**OSError**](../python/builtins/exceptions.md#OSError "(in Python v3.15)") – 파일의 위치를 이동할 수 없는 경우

  **async tell()**
    현재 스트림 위치를 반환합니다.

    참고

    모든 파일 디스크립터가 위치를 이동할 수 있는 것은 아닙니다.

    **반환 형식:**
      [`int`](../python/builtins/functions.md#int "(in Python v3.15)")

    **반환:**
      현재 절대 위치

    **예외 발생:**
      [**OSError**](../python/builtins/exceptions.md#OSError "(in Python v3.15)") – 파일의 위치를 이동할 수 없는 경우

**class anyio.streams.file.FileWriteStream(*file*)**
  기반 클래스: `_BaseFileStream`, [`ByteSendStream`](#anyio.abc.ByteSendStream "anyio.abc.ByteSendStream")

  파일 시스템의 파일에 쓰는 바이트 스트림.

  **매개변수:**
    **file** ([`IO`](../python/library/typing.md#typing.IO "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]) – 바이너리 모드로 쓰기 위해 연 파일

  버전 3.0에 추가.

  **async classmethod from_path(*path*, *append=False*)**
    쓰기 위해 주어진 파일을 열어 파일 쓰기 스트림을 만듭니다.

    **매개변수:**
      - **path** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]) – 쓸 파일의 경로
      - **append** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 추가하기 위해 파일을 엽니다. `False`이면 주어진 경로의 기존 파일은 잘립니다

    **반환 형식:**
      [`FileWriteStream`](#anyio.streams.file.FileWriteStream "anyio.streams.file.FileWriteStream")

  **async send(*item*)**
    주어진 바이트를 상대방에게 보냅니다.

    **매개변수:**
      **item** ([`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 보낼 바이트

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.streams.memory.MemoryObjectReceiveStream[*T_co*](*_state*)**
  기반 클래스: [`ObjectReceiveStream`](#anyio.abc.ObjectReceiveStream "anyio.abc.ObjectReceiveStream")[`T_co`], [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T_co`]

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **clone()**
    이 수신 스트림의 복제본을 만듭니다.

    각 복제본은 별도로 닫을 수 있습니다. 모든 복제본이 닫혔을 때만 송신 끝에서 메모리 스트림의 수신 끝이 닫힌 것으로 간주합니다.

    **반환 형식:**
      [`MemoryObjectReceiveStream`](#anyio.streams.memory.MemoryObjectReceiveStream "anyio.streams.memory.MemoryObjectReceiveStream")[`T_co`]

    **반환:**
      복제된 스트림

  **close()**
    스트림을 닫습니다.

    이것은 [`aclose()`](#anyio.streams.memory.MemoryObjectReceiveStream.aclose "anyio.streams.memory.MemoryObjectReceiveStream.aclose")와 정확히 같은 방식으로 동작하지만, 동기 콜백을 위한 특별한 경우로 제공됩니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async receive()**
    다음 항목을 받습니다.

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 수신 스트림이 명시적으로 닫힌 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 이 스트림이 다른 쪽 끝에서 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 이 스트림이 외부 원인으로 인해 사용할 수 없게 된 경우

    **반환 형식:**
      `T_co`

  **receive_nowait()**
    기다리지 않고 할 수 있으면 다음 항목을 받습니다.

    **반환 형식:**
      `T_co`

    **반환:**
      받은 항목

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 이 송신 스트림이 닫힌 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 버퍼가 비어 있고 이 스트림이 송신 끝에서 닫힌 경우
      - [**WouldBlock**](#anyio.WouldBlock "anyio.WouldBlock") – 버퍼에 항목이 없고 보내기를 기다리는 태스크가 없는 경우

  **statistics()**
    이 스트림의 현재 상태에 대한 통계를 반환합니다.

    버전 3.0에 추가.

    **반환 형식:**
      [`MemoryObjectStreamStatistics`](#anyio.streams.memory.MemoryObjectStreamStatistics "anyio.streams.memory.MemoryObjectStreamStatistics")

**class anyio.streams.memory.MemoryObjectSendStream[*T_contra*](*_state*)**
  기반 클래스: [`ObjectSendStream`](#anyio.abc.ObjectSendStream "anyio.abc.ObjectSendStream")[`T_contra`], [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T_contra`]

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **clone()**
    이 송신 스트림의 복제본을 만듭니다.

    각 복제본은 별도로 닫을 수 있습니다. 모든 복제본이 닫혔을 때만 수신 끝에서 메모리 스트림의 송신 끝이 닫힌 것으로 간주합니다.

    **반환 형식:**
      [`MemoryObjectSendStream`](#anyio.streams.memory.MemoryObjectSendStream "anyio.streams.memory.MemoryObjectSendStream")[`T_contra`]

    **반환:**
      복제된 스트림

  **close()**
    스트림을 닫습니다.

    이것은 [`aclose()`](#anyio.streams.memory.MemoryObjectSendStream.aclose "anyio.streams.memory.MemoryObjectSendStream.aclose")와 정확히 같은 방식으로 동작하지만, 동기 콜백을 위한 특별한 경우로 제공됩니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async send(*item*)**
    스트림에 항목을 보냅니다.

    버퍼가 가득 차면, 이 메서드는 버퍼에 다시 공간이 생기거나 항목을 수신자에게 직접 보낼 수 있을 때까지 블록합니다.

    **매개변수:**
      **item** (`T_contra`) – 보낼 항목

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 이 송신 스트림이 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 스트림이 수신 끝에서 닫힌 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **send_nowait(*item*)**
    기다리지 않고 할 수 있으면 즉시 항목을 보냅니다.

    **매개변수:**
      **item** (`T_contra`) – 보낼 항목

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 이 송신 스트림이 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 스트림이 수신 끝에서 닫힌 경우
      - [**WouldBlock**](#anyio.WouldBlock "anyio.WouldBlock") – 버퍼가 가득 찼고 받기를 기다리는 태스크가 없는 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **statistics()**
    이 스트림의 현재 상태에 대한 통계를 반환합니다.

    버전 3.0에 추가.

    **반환 형식:**
      [`MemoryObjectStreamStatistics`](#anyio.streams.memory.MemoryObjectStreamStatistics "anyio.streams.memory.MemoryObjectStreamStatistics")

**class anyio.streams.memory.MemoryObjectStreamStatistics(*current_buffer_used*, *max_buffer_size*, *open_send_streams*, *open_receive_streams*, *tasks_waiting_send*, *tasks_waiting_receive*)**
  기반 클래스: [`NamedTuple`](../python/library/typing.md#typing.NamedTuple "(in Python v3.15)")

  **current_buffer_used: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    버퍼에 저장된 항목의 수

  **max_buffer_size: [float](../python/builtins/functions.md#float "(in Python v3.15)")**
    이 스트림에 저장할 수 있는 최대 항목 수(또는 [`math.inf`](../python/library/math.md#math.inf "(in Python v3.15)"))

  **open_receive_streams: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    수신 스트림의 닫히지 않은 복제본 수

  **open_send_streams: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    송신 스트림의 닫히지 않은 복제본 수

  **tasks_waiting_receive: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    [`MemoryObjectReceiveStream.receive()`](#anyio.streams.memory.MemoryObjectReceiveStream.receive "anyio.streams.memory.MemoryObjectReceiveStream.receive")에서 블록된 태스크의 수

  **tasks_waiting_send: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    [`MemoryObjectSendStream.send()`](#anyio.streams.memory.MemoryObjectSendStream.send "anyio.streams.memory.MemoryObjectSendStream.send")에서 블록된 태스크의 수

**class anyio.streams.stapled.MultiListener[*T_Stream*](*listeners*)**
  기반 클래스: [`Listener`](#anyio.abc.Listener "anyio.abc.Listener")[`T_Stream`], [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T_Stream`]

  여러 리스너를 하나로 결합하여 모든 리스너의 연결을 한 번에 처리합니다.

  주어진 리스너 컬렉션에 있는 모든 MultiListener의 리스너는 이 리스너로 이동됩니다.

  추가 어트리뷰트는 각 리스너에서 제공되며, 뒤에 오는 각 리스너가 앞선 리스너의 충돌하는 어트리뷰트를 재정의합니다.

  **매개변수:**
    **listeners** ([`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)")[[`Listener`](#anyio.abc.Listener "anyio.abc.Listener")[`T_Stream`]]) – 처리할 리스너

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property extra_attributes: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), [Callable](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")]]**
    추가 어트리뷰트를, 해당 값을 반환하는 콜러블에 매핑한 것.

    제공자가 다른 제공자를 감싸는 경우, 해당 래퍼의 어트리뷰트도 반환된 매핑에 포함되어야 합니다(그러나 래퍼는 감싸인 인스턴스의 콜러블을 재정의할 수 있습니다).

  **async serve(*handler*, *task_group=None*)**
    들어오는 연결을 도착하는 대로 수락하고 이를 처리할 태스크를 시작합니다.

    **매개변수:**
      - **handler** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`T_Stream`], [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]) – 수락된 각 연결을 처리하는 데 사용될 콜러블
      - **task_group** ([`TaskGroup`](#anyio.abc.TaskGroup "anyio.abc.TaskGroup") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 수락된 각 연결을 처리하는 태스크를 시작하는 데 사용될 태스크 그룹(생략하면 임시 태스크 그룹이 만들어짐)

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.streams.stapled.StapledByteStream(*send_stream*, *receive_stream*)**
  기반 클래스: [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream")

  두 바이트 스트림을 하나의 양방향 바이트 스트림으로 결합합니다.

  추가 어트리뷰트는 두 스트림 모두에서 제공되며, 충돌하는 경우 수신 스트림이 값을 제공합니다.

  **매개변수:**
    - **send_stream** ([`ByteSendStream`](#anyio.abc.ByteSendStream "anyio.abc.ByteSendStream")) – 송신 바이트 스트림
    - **receive_stream** ([`ByteReceiveStream`](#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream")) – 수신 바이트 스트림

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property extra_attributes: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), [Callable](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")]]**
    추가 어트리뷰트를, 해당 값을 반환하는 콜러블에 매핑한 것.

    제공자가 다른 제공자를 감싸는 경우, 해당 래퍼의 어트리뷰트도 반환된 매핑에 포함되어야 합니다(그러나 래퍼는 감싸인 인스턴스의 콜러블을 재정의할 수 있습니다).

  **async receive(*max_bytes=65536*)**
    상대방에게서 최대 `max_bytes`바이트를 받습니다.

    참고

    이 인터페이스의 구현자는 빈 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") 객체를 반환해서는 안 되며, 사용자는 이를 무시해야 합니다.

    **매개변수:**
      **max_bytes** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 받을 최대 바이트 수(양의 정수여야 함)

    **반환 형식:**
      [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

    **반환:**
      받은 바이트

    **예외 발생:**
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – `max_bytes`가 1보다 작은 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 이 스트림이 다른 쪽 끝에서 닫힌 경우

  **async send(*item*)**
    주어진 바이트를 상대방에게 보냅니다.

    **매개변수:**
      **item** ([`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 보낼 바이트

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async send_eof()**
    상대방에게 파일 끝 표시를 보냅니다.

    이 메서드를 호출한 후에는 이 스트림에 더 이상 데이터를 보내려고 해서는 안 됩니다. 이 메서드는 멱등적입니다(연속으로 호출해도 아무것도 하지 않습니다).

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.streams.stapled.StapledObjectStream[*T_Item*](*send_stream*, *receive_stream*)**
  기반 클래스: [`ObjectStream`](#anyio.abc.ObjectStream "anyio.abc.ObjectStream")[`T_Item`], [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T_Item`]

  두 객체 스트림을 하나의 양방향 객체 스트림으로 결합합니다.

  추가 어트리뷰트는 두 스트림 모두에서 제공되며, 충돌하는 경우 수신 스트림이 값을 제공합니다.

  **매개변수:**
    - **send_stream** ([`ObjectSendStream`](#anyio.abc.ObjectSendStream "anyio.abc.ObjectSendStream")[`T_Item`]) – 송신 객체 스트림
    - **receive_stream** ([`ObjectReceiveStream`](#anyio.abc.ObjectReceiveStream "anyio.abc.ObjectReceiveStream")[`T_Item`]) – 수신 객체 스트림

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property extra_attributes: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), [Callable](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")]]**
    추가 어트리뷰트를, 해당 값을 반환하는 콜러블에 매핑한 것.

    제공자가 다른 제공자를 감싸는 경우, 해당 래퍼의 어트리뷰트도 반환된 매핑에 포함되어야 합니다(그러나 래퍼는 감싸인 인스턴스의 콜러블을 재정의할 수 있습니다).

  **async receive()**
    다음 항목을 받습니다.

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 수신 스트림이 명시적으로 닫힌 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 이 스트림이 다른 쪽 끝에서 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 이 스트림이 외부 원인으로 인해 사용할 수 없게 된 경우

    **반환 형식:**
      `T_Item`

  **async send(*item*)**
    상대방에게 항목을 보냅니다.

    **매개변수:**
      **item** (`T_Item`) – 보낼 항목

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 송신 스트림이 명시적으로 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 이 스트림이 외부 원인으로 인해 사용할 수 없게 된 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async send_eof()**
    상대방에게 파일 끝 표시를 보냅니다.

    이 메서드를 호출한 후에는 이 스트림에 더 이상 데이터를 보내려고 해서는 안 됩니다. 이 메서드는 멱등적입니다(연속으로 호출해도 아무것도 하지 않습니다).

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.streams.text.TextReceiveStream(*transport_stream*, *encoding='utf-8'*, *errors='strict'*)**
  기반 클래스: [`ObjectReceiveStream`](#anyio.abc.ObjectReceiveStream "anyio.abc.ObjectReceiveStream")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]

  주어진 인코딩을 사용하여 바이트를 문자열로 디코딩하는 스트림 래퍼.

  디코딩은 완전히 받은 유니코드 문자를 도착하는 즉시 반환하는 [`IncrementalDecoder`](../python/library/codecs.md#codecs.IncrementalDecoder "(in Python v3.15)")를 사용하여 수행됩니다.

  **매개변수:**
    - **transport_stream** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`ObjectReceiveStream`](#anyio.abc.ObjectReceiveStream "anyio.abc.ObjectReceiveStream")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")], [`ByteReceiveStream`](#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream")]) – 임의의 바이트 기반 수신 스트림
    - **encoding** ([`InitVar`](../python/library/dataclasses.md#dataclasses.InitVar "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]) – 바이트를 문자열로 디코딩하는 데 사용할 문자 인코딩(기본값은 `utf-8`)
    - **errors** ([`InitVar`](../python/library/dataclasses.md#dataclasses.InitVar "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]) – 디코딩 오류의 처리 방식(기본값은 `strict`. 전체 옵션 목록은 [codecs module documentation](https://docs.python.org/3/library/codecs.html#codec-objects)을 참조하세요)

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property extra_attributes: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), [Callable](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")]]**
    추가 어트리뷰트를, 해당 값을 반환하는 콜러블에 매핑한 것.

    제공자가 다른 제공자를 감싸는 경우, 해당 래퍼의 어트리뷰트도 반환된 매핑에 포함되어야 합니다(그러나 래퍼는 감싸인 인스턴스의 콜러블을 재정의할 수 있습니다).

  **async receive()**
    다음 항목을 받습니다.

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 수신 스트림이 명시적으로 닫힌 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 이 스트림이 다른 쪽 끝에서 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 이 스트림이 외부 원인으로 인해 사용할 수 없게 된 경우

    **반환 형식:**
      [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")

**class anyio.streams.text.TextSendStream(*transport_stream*, *encoding='utf-8'*, *errors='strict'*)**
  기반 클래스: [`ObjectSendStream`](#anyio.abc.ObjectSendStream "anyio.abc.ObjectSendStream")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]

  주어진 인코딩을 사용하여 문자열을 바이트로 감싸인 스트림에 보냅니다.

  **매개변수:**
    - **transport_stream** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`ObjectSendStream`](#anyio.abc.ObjectSendStream "anyio.abc.ObjectSendStream")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")], [`ByteSendStream`](#anyio.abc.ByteSendStream "anyio.abc.ByteSendStream")]) – 임의의 바이트 기반 송신 스트림
    - **encoding** ([`InitVar`](../python/library/dataclasses.md#dataclasses.InitVar "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]) – 문자열을 바이트로 인코딩하는 데 사용할 문자 인코딩(기본값은 `utf-8`)
    - **errors** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 인코딩 오류의 처리 방식(기본값은 `strict`. 전체 옵션 목록은 [codecs module documentation](https://docs.python.org/3/library/codecs.html#codec-objects)을 참조하세요)

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property extra_attributes: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), [Callable](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")]]**
    추가 어트리뷰트를, 해당 값을 반환하는 콜러블에 매핑한 것.

    제공자가 다른 제공자를 감싸는 경우, 해당 래퍼의 어트리뷰트도 반환된 매핑에 포함되어야 합니다(그러나 래퍼는 감싸인 인스턴스의 콜러블을 재정의할 수 있습니다).

  **async send(*item*)**
    상대방에게 항목을 보냅니다.

    **매개변수:**
      **item** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 보낼 항목

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 송신 스트림이 명시적으로 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 이 스트림이 외부 원인으로 인해 사용할 수 없게 된 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.streams.text.TextStream(*transport_stream*, *encoding='utf-8'*, *errors='strict'*)**
  기반 클래스: [`ObjectStream`](#anyio.abc.ObjectStream "anyio.abc.ObjectStream")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]

  받을 때 바이트를 문자열로 디코딩하고 보낼 때 문자열을 바이트로 인코딩하는 양방향 스트림.

  추가 어트리뷰트는 두 스트림 모두에서 제공되며, 충돌하는 경우 수신 스트림이 값을 제공합니다.

  **매개변수:**
    - **transport_stream** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`ObjectStream`](#anyio.abc.ObjectStream "anyio.abc.ObjectStream")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")], [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream")]) – 임의의 바이트 기반 스트림
    - **encoding** ([`InitVar`](../python/library/dataclasses.md#dataclasses.InitVar "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]) – 문자열을 바이트로 인코딩하거나 바이트에서 문자열로 디코딩하는 데 사용할 문자 인코딩(기본값은 `utf-8`)
    - **errors** ([`InitVar`](../python/library/dataclasses.md#dataclasses.InitVar "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]) – 인코딩 오류의 처리 방식(기본값은 `strict`. 전체 옵션 목록은 [codecs module documentation](https://docs.python.org/3/library/codecs.html#codec-objects)을 참조하세요)

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property extra_attributes: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), [Callable](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")]]**
    추가 어트리뷰트를, 해당 값을 반환하는 콜러블에 매핑한 것.

    제공자가 다른 제공자를 감싸는 경우, 해당 래퍼의 어트리뷰트도 반환된 매핑에 포함되어야 합니다(그러나 래퍼는 감싸인 인스턴스의 콜러블을 재정의할 수 있습니다).

  **async receive()**
    다음 항목을 받습니다.

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 수신 스트림이 명시적으로 닫힌 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 이 스트림이 다른 쪽 끝에서 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 이 스트림이 외부 원인으로 인해 사용할 수 없게 된 경우

    **반환 형식:**
      [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")

  **async send(*item*)**
    상대방에게 항목을 보냅니다.

    **매개변수:**
      **item** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 보낼 항목

    **예외 발생:**
      - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 송신 스트림이 명시적으로 닫힌 경우
      - [**BrokenResourceError**](#anyio.BrokenResourceError "anyio.BrokenResourceError") – 이 스트림이 외부 원인으로 인해 사용할 수 없게 된 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async send_eof()**
    상대방에게 파일 끝 표시를 보냅니다.

    이 메서드를 호출한 후에는 이 스트림에 더 이상 데이터를 보내려고 해서는 안 됩니다. 이 메서드는 멱등적입니다(연속으로 호출해도 아무것도 하지 않습니다).

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.streams.text.TextConnectable(*connectable*)**
  기반 클래스: [`ObjectStreamConnectable`](#anyio.abc.ObjectStreamConnectable "anyio.abc.ObjectStreamConnectable")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]

  **async connect()**
    원격 엔드포인트에 연결합니다.

    **반환 형식:**
      [`TextStream`](#anyio.streams.text.TextStream "anyio.streams.text.TextStream")

    **반환:**
      원격 측에 연결된 객체 스트림

    **예외 발생:**
      [**ConnectionFailed**](#anyio.ConnectionFailed "anyio.ConnectionFailed") – 연결에 실패한 경우

    **재정의:**
      [`ObjectStreamConnectable.connect`](#anyio.abc.ObjectStreamConnectable.connect "anyio.abc.ObjectStreamConnectable.connect")

**class anyio.streams.tls.TLSAttribute**
  기반 클래스: [`TypedAttributeSet`](#anyio.TypedAttributeSet "anyio.TypedAttributeSet")

  TLS(Transport Layer Security) 관련 어트리뷰트를 담고 있습니다.

  **alpn_protocol: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = <object object>**
    선택된 ALPN 프로토콜

  **channel_binding_tls_unique: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") = <object object>**
    `tls-unique` 유형의 채널 바인딩

  **cipher: [tuple](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [int](../python/builtins/functions.md#int "(in Python v3.15)")] = <object object>**
    선택된 암호

  **peer_certificate_binary: [bytes](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)") = <object object>**
    바이너리 형식의 상대방 인증서

  **server_side: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = <object object>**
    연결의 서버 측이면 `True`

  **shared_ciphers: [list](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[tuple](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [int](../python/builtins/functions.md#int "(in Python v3.15)")]] | [None](../python/builtins/constants.md#None "(in Python v3.15)") = <object object>**
    TLS 핸드셰이크 중에 클라이언트가 공유한 암호(클라이언트 측이면 `None`)

  **ssl_object: [SSLObject](../python/library/ssl.md#ssl.SSLObject "(in Python v3.15)") = <object object>**
    암호화에 사용되는 [`SSLObject`](../python/library/ssl.md#ssl.SSLObject "(in Python v3.15)")

  **standard_compatible: [bool](../python/builtins/functions.md#bool "(in Python v3.15)") = <object object>**
    스트림을 닫을 때 이 스트림이 종료 TLS 핸드셰이크를 수행하면(그리고 기대하면) `True`

  **tls_version: [str](../python/builtins/stdtypes.md#str "(in Python v3.15)") = <object object>**
    TLS 프로토콜 버전(예: `TLSv1.2`)

**class anyio.streams.tls.TLSStream(*transport_stream*, *standard_compatible*, *_ssl_object*, *_read_bio*, *_write_bio*)**
  기반 클래스: [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream")

  보내는 모든 데이터를 암호화하고 받은 데이터를 복호화하는 스트림 래퍼.

  이 클래스에는 공개 초기화 메서드가 없습니다. 대신 [`wrap()`](#anyio.streams.tls.TLSStream.wrap "anyio.streams.tls.TLSStream.wrap")을 사용하세요. [`TLSAttribute`](#anyio.streams.tls.TLSAttribute "anyio.streams.tls.TLSAttribute")의 모든 추가 어트리뷰트가 지원됩니다.

  **변수:**
    **transport_stream** ([*AnyByteStream*](#anyio.abc.AnyByteStream "anyio.abc.AnyByteStream")) – 감싸인 스트림

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property extra_attributes: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), [Callable](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")]]**
    추가 어트리뷰트를, 해당 값을 반환하는 콜러블에 매핑한 것.

    제공자가 다른 제공자를 감싸는 경우, 해당 래퍼의 어트리뷰트도 반환된 매핑에 포함되어야 합니다(그러나 래퍼는 감싸인 인스턴스의 콜러블을 재정의할 수 있습니다).

  **async receive(*max_bytes=65536*)**
    상대방에게서 최대 `max_bytes`바이트를 받습니다.

    참고

    이 인터페이스의 구현자는 빈 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") 객체를 반환해서는 안 되며, 사용자는 이를 무시해야 합니다.

    **매개변수:**
      **max_bytes** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 받을 최대 바이트 수(양의 정수여야 함)

    **반환 형식:**
      [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")

    **반환:**
      받은 바이트

    **예외 발생:**
      - [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – `max_bytes`가 1보다 작은 경우
      - [**EndOfStream**](#anyio.EndOfStream "anyio.EndOfStream") – 이 스트림이 다른 쪽 끝에서 닫힌 경우

  **async send(*item*)**
    주어진 바이트를 상대방에게 보냅니다.

    **매개변수:**
      **item** ([`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 보낼 바이트

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async send_eof()**
    상대방에게 파일 끝 표시를 보냅니다.

    이 메서드를 호출한 후에는 이 스트림에 더 이상 데이터를 보내려고 해서는 안 됩니다. 이 메서드는 멱등적입니다(연속으로 호출해도 아무것도 하지 않습니다).

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async unwrap()**
    TLS 종료 핸드셰이크를 수행합니다.

    **반환 형식:**
      [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`ObjectStream`](#anyio.abc.ObjectStream "anyio.abc.ObjectStream")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")], [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream")], [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]

    **반환:**
      (감싸인 바이트 스트림, 읽기 버퍼에 남은 바이트)의 튜플

  **async classmethod wrap(*transport_stream*, *, *server_side=None*, *hostname=None*, *ssl_context=None*, *standard_compatible=True*)**
    기존 스트림을 TLS(Transport Layer Security)로 감쌉니다.

    상대방과 TLS 핸드셰이크를 수행합니다.

    **매개변수:**
      - **transport_stream** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`ObjectStream`](#anyio.abc.ObjectStream "anyio.abc.ObjectStream")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")], [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream")]) – 감쌀, 바이트를 전송하는 스트림
      - **server_side** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 연결의 서버 측이면 `True`, 클라이언트 측이면 `False`(생략하면 `hostname`이 제공된 경우 `False`로, 그렇지 않으면 `False`로 설정됨). 명시적인 컨텍스트가 제공되지 않은 경우 기본 컨텍스트를 만드는 데만 사용됩니다.
      - **hostname** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 상대방의 호스트 이름(호스트 이름 확인이 필요한 경우)
      - **ssl_context** ([`SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 사용할 SSLContext 객체(제공되지 않으면 안전한 기본값이 만들어짐)
      - **standard_compatible** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `False`이면 연결을 닫을 때 종료 핸드셰이크를 건너뛰고, 상대방이 똑같이 하더라도 예외를 발생시키지 않습니다

    **예외 발생:**
      [**SSLError**](../python/library/ssl.md#ssl.SSLError "(in Python v3.15)") – TLS 핸드셰이크에 실패한 경우

    **반환 형식:**
      [`TLSStream`](#anyio.streams.tls.TLSStream "anyio.streams.tls.TLSStream")

**class anyio.streams.tls.TLSListener(*listener*, *ssl_context*, *standard_compatible=True*, *handshake_timeout=30*)**
  기반 클래스: [`Listener`](#anyio.abc.Listener "anyio.abc.Listener")[[`TLSStream`](#anyio.streams.tls.TLSStream "anyio.streams.tls.TLSStream")]

  다른 리스너를 감싸고 수락된 모든 연결에서 TLS 세션을 자동으로 협상하는 편의 리스너.

  TLS 핸드셰이크가 타임아웃되거나 예외를 발생시키면, 필요하다고 판단되는 사후 처리를 하기 위해 [`handle_handshake_error()`](#anyio.streams.tls.TLSListener.handle_handshake_error "anyio.streams.tls.TLSListener.handle_handshake_error")가 호출됩니다.

  [`standard_compatible`](#anyio.streams.tls.TLSAttribute.standard_compatible "anyio.streams.tls.TLSAttribute.standard_compatible") 추가 어트리뷰트만 지원합니다.

  **매개변수:**
    - **listener** ([`Listener`](#anyio.abc.Listener "anyio.abc.Listener")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]) – 감쌀 리스너
    - **ssl_context** ([`SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)")) – SSL 컨텍스트 객체
    - **standard_compatible** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – [`TLSStream.wrap()`](#anyio.streams.tls.TLSStream.wrap "anyio.streams.tls.TLSStream.wrap")에 그대로 전달되는 플래그
    - **handshake_timeout** ([`float`](../python/builtins/functions.md#float "(in Python v3.15)")) – TLS 핸드셰이크의 시간제한([`fail_after()`](#anyio.fail_after "anyio.fail_after")에 전달됨)

  **async aclose()**
    리소스를 닫습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property extra_attributes: [Mapping](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[Any](../python/library/typing.md#typing.Any "(in Python v3.15)"), [Callable](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], [Any](../python/library/typing.md#typing.Any "(in Python v3.15)")]]**
    추가 어트리뷰트를, 해당 값을 반환하는 콜러블에 매핑한 것.

    제공자가 다른 제공자를 감싸는 경우, 해당 래퍼의 어트리뷰트도 반환된 매핑에 포함되어야 합니다(그러나 래퍼는 감싸인 인스턴스의 콜러블을 재정의할 수 있습니다).

  **async static handle_handshake_error(*exc*, *stream*)**
    TLS 핸드셰이크 중에 발생한 예외를 처리합니다.

    이 메서드는 세 가지 작업을 합니다:

    1. 원본 스트림을 강제로 닫습니다
    2. `anyio.streams.tls` 로거를 사용하여 예외를 로깅합니다(취소 예외인 경우 제외)
    3. 기본 예외이거나 취소 예외이면 예외를 다시 발생시킵니다

    **매개변수:**
      - **exc** ([`BaseException`](../python/builtins/exceptions.md#BaseException "(in Python v3.15)")) – 예외
      - **stream** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`ObjectStream`](#anyio.abc.ObjectStream "anyio.abc.ObjectStream")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")], [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream")]) – 원본 스트림

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async serve(*handler*, *task_group=None*)**
    들어오는 연결을 도착하는 대로 수락하고 이를 처리할 태스크를 시작합니다.

    **매개변수:**
      - **handler** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[[`TLSStream`](#anyio.streams.tls.TLSStream "anyio.streams.tls.TLSStream")], [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]) – 수락된 각 연결을 처리하는 데 사용될 콜러블
      - **task_group** ([`TaskGroup`](#anyio.abc.TaskGroup "anyio.abc.TaskGroup") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 수락된 각 연결을 처리하는 태스크를 시작하는 데 사용될 태스크 그룹(생략하면 임시 태스크 그룹이 만들어짐)

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.streams.tls.TLSConnectable(*connectable*, *, *hostname=None*, *ssl_context=None*, *standard_compatible=True*)**
  기반 클래스: [`ByteStreamConnectable`](#anyio.abc.ByteStreamConnectable "anyio.abc.ByteStreamConnectable")

  다른 connectable을 감싸고 성공적으로 연결된 후 TLS 협상을 수행합니다.

  **매개변수:**
    - **connectable** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`ObjectStreamConnectable`](#anyio.abc.ObjectStreamConnectable "anyio.abc.ObjectStreamConnectable")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")], [`ByteStreamConnectable`](#anyio.abc.ByteStreamConnectable "anyio.abc.ByteStreamConnectable")]) – 감쌀 connectable
    - **hostname** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 서버의 호스트 이름(호스트 이름 확인이 필요한 경우)
    - **ssl_context** ([`SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 사용할 SSLContext 객체(제공되지 않으면 안전한 기본값이 만들어짐)
    - **standard_compatible** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `False`이면 연결을 닫을 때 종료 핸드셰이크를 건너뛰고, 서버가 똑같이 하더라도 예외를 발생시키지 않습니다

  **async connect()**
    원격 엔드포인트에 연결합니다.

    **반환 형식:**
      [`TLSStream`](#anyio.streams.tls.TLSStream "anyio.streams.tls.TLSStream")

    **반환:**
      원격 측에 연결된 바이트 스트림

    **예외 발생:**
      [**ConnectionFailed**](#anyio.ConnectionFailed "anyio.ConnectionFailed") – 연결에 실패한 경우

    **재정의:**
      [`ByteStreamConnectable.connect`](#anyio.abc.ByteStreamConnectable.connect "anyio.abc.ByteStreamConnectable.connect")

## 소켓과 네트워킹

**anyio.as_connectable(*remote*, */*, *, *tls=False*, *ssl_context=None*, *tls_hostname=None*, *tls_standard_compatible=True*)**
  주어진 객체에서 바이트 스트림 connectable을 반환합니다.

  바이트 스트림 connectable이 주어지면 변경 없이 반환됩니다. (host, port)의 튜플이 주어지면 TCP connectable이 반환됩니다. 문자열이나 바이트 경로가 주어지면 UNIX connectable이 반환됩니다.

  `tls=True`이면 connectable은 [`TLSConnectable`](#anyio.streams.tls.TLSConnectable "anyio.streams.tls.TLSConnectable")로 감싸집니다.

  **매개변수:**
    - **remote** ([`ByteStreamConnectable`](#anyio.abc.ByteStreamConnectable "anyio.abc.ByteStreamConnectable") | [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`IPv4Address`](../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)") | [`IPv6Address`](../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)"), [`int`](../python/builtins/functions.md#int "(in Python v3.15)")] | [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]) – connectable, (host, port)의 튜플 또는 UNIX 소켓의 경로
    - **tls** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 제공된 TLS 설정을 사용하여 평문 connectable을 [`TLSConnectable`](#anyio.streams.tls.TLSConnectable "anyio.streams.tls.TLSConnectable")로 감쌉니다)
    - **ssl_context** ([`SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – `tls=True`인 경우 사용할 SSLContext 객체(제공되지 않으면 안전한 기본값이 만들어짐)
    - **tls_hostname** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – `tls=True`인 경우 서버 인증서를 확인하는 데 사용할 서버의 호스트 이름(TCP connectable의 경우 기본값은 주소의 호스트 부분)
    - **tls_standard_compatible** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `False`이고 `tls=True`이면, 연결을 닫을 때 TLS 스트림이 종료 핸드셰이크를 건너뛰게 하여 서버가 똑같이 하더라도 예외를 발생시키지 않게 합니다

  **반환 형식:**
    [`ByteStreamConnectable`](#anyio.abc.ByteStreamConnectable "anyio.abc.ByteStreamConnectable")

**async anyio.connect_tcp(*remote_host*, *remote_port*, *, *local_host=None*, *local_port=None*, *tls=False*, *ssl_context=None*, *tls_standard_compatible=True*, *tls_hostname=None*, *happy_eyeballs_delay=0.25*)**
  TCP 프로토콜을 사용하여 호스트에 연결합니다.

  이 함수는 Happy Eyeballs 알고리즘(RFC 6555)의 상태 없는 버전을 구현합니다. `remote_host`가 여러 IP 주소로 확인되는 호스트 이름이면, 하나의 연결 시도가 성공할 때까지 각각을 시도합니다. 첫 번째 시도가 250밀리초 안에 연결되지 않으면 목록의 다음 주소를 사용하여 두 번째 시도를 시작하는 식으로 계속됩니다. IPv6가 활성화된 시스템에서는 (사용할 수 있는 경우) IPv6 주소를 먼저 시도합니다.

  연결이 설정되면, `ssl_context`나 `tls_hostname`이 `None`이 아니거나 `tls`가 `True`인 경우 TLS 핸드셰이크가 수행됩니다.

  **매개변수:**
    - **remote_host** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`IPv4Address`](../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)") | [`IPv6Address`](../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)")) – 연결할 IP 주소 또는 호스트 이름
    - **remote_port** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 연결할 대상 호스트의 포트
    - **local_host** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`IPv4Address`](../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)") | [`IPv6Address`](../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 연결하기 전에 소켓을 바인딩할 인터페이스 주소 또는 이름
    - **local_port** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 바인딩할 로컬 포트(`local_host`도 설정해야 함)
    - **tls** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 연결된 스트림으로 TLS 핸드셰이크를 수행하고 대신 [`TLSStream`](#anyio.streams.tls.TLSStream "anyio.streams.tls.TLSStream")을 반환합니다
    - **ssl_context** ([`SSLContext`](../python/library/ssl.md#ssl.SSLContext "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 사용할 SSL 컨텍스트 객체(생략하면 기본 컨텍스트가 만들어짐)
    - **tls_standard_compatible** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 스트림을 닫기 전에 TLS 종료 핸드셰이크를 수행하고 서버도 이를 수행하도록 요구합니다. 그렇지 않으면 스트림에서 읽는 동안 [`SSLEOFError`](../python/library/ssl.md#ssl.SSLEOFError "(in Python v3.15)")가 발생할 수 있습니다. HTTP 같은 일부 프로토콜에서는 이 옵션이 `False`여야 합니다. 자세한 내용은 [`wrap_socket()`](../python/library/ssl.md#ssl.SSLContext.wrap_socket "(in Python v3.15)")을 참조하세요.
    - **tls_hostname** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 서버 인증서를 확인할 기준이 되는 호스트 이름(기본값은 `remote_host`의 값)
    - **happy_eyeballs_delay** ([`float`](../python/builtins/functions.md#float "(in Python v3.15)")) – 다음 연결 시도를 시작하기 전의 지연 시간(초)

  **반환 형식:**
    [`SocketStream`](#anyio.abc.SocketStream "anyio.abc.SocketStream") | [`TLSStream`](#anyio.streams.tls.TLSStream "anyio.streams.tls.TLSStream")

  **반환:**
    TLS 핸드셰이크가 수행되지 않았으면 소켓 스트림 객체, 그렇지 않으면 TLS 스트림

  **예외 발생:**
    [**ConnectionFailed**](#anyio.ConnectionFailed "anyio.ConnectionFailed") – 연결에 실패한 경우

**async anyio.connect_unix(*path*, *kind=SocketKind.SOCK_STREAM*)**
  주어진 UNIX 소켓에 연결합니다.

  Windows에서는 사용할 수 없습니다.

  **매개변수:**
    - **path** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]) – 소켓의 경로
    - **kind** ([`Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)")[`SocketKind.SOCK_STREAM`, `SocketKind.SOCK_SEQPACKET`]) – 소켓 유형(`SOCK_STREAM` 또는 `SOCK_SEQPACKET`)

  **반환 형식:**
    [`UNIXSocketStream`](#anyio.abc.UNIXSocketStream "anyio.abc.UNIXSocketStream")

  **반환:**
    소켓 스트림 객체

  **예외 발생:**
    [**ConnectionFailed**](#anyio.ConnectionFailed "anyio.ConnectionFailed") – 연결에 실패한 경우

**async anyio.create_tcp_listener(*, *local_host=None*, *local_port=0*, *family=AddressFamily.AF_UNSPEC*, *backlog=65536*, *reuse_port=False*)**
  TCP 소켓 리스너를 만듭니다.

  **매개변수:**
    - **local_port** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 수신 대기할 포트 번호
    - **local_host** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`IPv4Address`](../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)") | [`IPv6Address`](../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 수신 대기할 인터페이스의 IP 주소. 생략하면 모든 IPv4 및 IPv6 인터페이스에서 수신 대기합니다. 특정 주소 패밀리의 모든 인터페이스에서 수신 대기하려면 IPv4에는 `0.0.0.0`을, IPv6에는 `::`을 사용하세요.
    - **family** ([`Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)")[`AddressFamily.AF_UNSPEC`, `AddressFamily.AF_INET`, `AddressFamily.AF_INET6`]) – 주소 패밀리(`local_host`가 생략된 경우 사용됨)
    - **backlog** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 큐에 대기하는 들어오는 연결의 최대 수(최대 2**16, 즉 65536)
    - **reuse_port** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 여러 소켓이 같은 주소/포트에 바인딩되는 것을 허용합니다(Windows에서는 지원되지 않음)

  **반환 형식:**
    [`MultiListener`](#anyio.streams.stapled.MultiListener "anyio.streams.stapled.MultiListener")[[`SocketStream`](#anyio.abc.SocketStream "anyio.abc.SocketStream")]

  **반환:**
    하나 이상의 소켓 리스너를 담고 있는 다중 리스너 객체

  **예외 발생:**
    [**OSError**](../python/builtins/exceptions.md#OSError "(in Python v3.15)") – 소켓을 만드는 중에 오류가 발생했거나, 하나 이상의 인터페이스에 바인딩하는 데 실패한 경우

**async anyio.create_unix_listener(*path*, *, *mode=None*, *backlog=65536*, *kind=SocketKind.SOCK_STREAM*)**
  UNIX 소켓 리스너를 만듭니다.

  Windows에서는 사용할 수 없습니다.

  **매개변수:**
    - **path** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]) – 소켓의 경로
    - **mode** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 소켓에 설정할 권한
    - **backlog** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 큐에 대기하는 들어오는 연결의 최대 수(최대 2**16, 즉 65536)
    - **kind** ([`Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)")[`SocketKind.SOCK_STREAM`, `SocketKind.SOCK_SEQPACKET`]) – 소켓 유형(`SOCK_STREAM` 또는 `SOCK_SEQPACKET`)

  **반환 형식:**
    [`SocketListener`](#anyio.abc.SocketListener "anyio.abc.SocketListener")

  **반환:**
    리스너 객체

  버전 3.0에서 변경: 파일 시스템의 주어진 경로에 소켓이 이미 존재하면 먼저 제거됩니다.

**async anyio.create_udp_socket(*family=AddressFamily.AF_UNSPEC*, *, *local_host=None*, *local_port=0*, *reuse_port=False*)**
  UDP 소켓을 만듭니다.

  `port`가 주어지면 소켓은 로컬 머신의 이 포트에 바인딩되어, UDP 기반 서비스를 제공하기에 적합해집니다.

  **매개변수:**
    - **family** ([`Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)")[`AddressFamily.AF_UNSPEC`, `AddressFamily.AF_INET`, `AddressFamily.AF_INET6`]) – 주소 패밀리(`AF_INET` 또는 `AF_INET6`) – 생략하면 `local_host`에서 자동으로 결정됨
    - **local_host** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`IPv4Address`](../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)") | [`IPv6Address`](../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 바인딩할 로컬 인터페이스의 IP 주소 또는 호스트 이름
    - **local_port** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 바인딩할 로컬 포트
    - **reuse_port** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 여러 소켓이 같은 주소/포트에 바인딩되는 것을 허용합니다(Windows에서는 지원되지 않음)

  **반환 형식:**
    [`UDPSocket`](#anyio.abc.UDPSocket "anyio.abc.UDPSocket")

  **반환:**
    UDP 소켓

**async anyio.create_connected_udp_socket(*remote_host*, *remote_port*, *, *family=AddressFamily.AF_UNSPEC*, *local_host=None*, *local_port=0*, *reuse_port=False*)**
  연결된 UDP 소켓을 만듭니다.

  연결된 UDP 소켓은 지정된 원격 호스트/포트와만 통신할 수 있으며, 다른 출처에서 전송된 모든 패킷은 버려집니다.

  **매개변수:**
    - **remote_host** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`IPv4Address`](../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)") | [`IPv6Address`](../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)")) – 기본 대상으로 설정할 원격 호스트
    - **remote_port** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 기본 대상으로 설정할 원격 호스트의 포트
    - **family** ([`Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)")[`AddressFamily.AF_UNSPEC`, `AddressFamily.AF_INET`, `AddressFamily.AF_INET6`]) – 주소 패밀리(`AF_INET` 또는 `AF_INET6`) – 생략하면 `local_host`나 `remote_host`에서 자동으로 결정됨
    - **local_host** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`IPv4Address`](../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)") | [`IPv6Address`](../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 바인딩할 로컬 인터페이스의 IP 주소 또는 호스트 이름
    - **local_port** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 바인딩할 로컬 포트
    - **reuse_port** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 여러 소켓이 같은 주소/포트에 바인딩되는 것을 허용합니다(Windows에서는 지원되지 않음)

  **반환 형식:**
    [`ConnectedUDPSocket`](#anyio.abc.ConnectedUDPSocket "anyio.abc.ConnectedUDPSocket")

  **반환:**
    연결된 UDP 소켓

**async anyio.getaddrinfo(*host*, *port*, *, *family=0*, *type=0*, *proto=0*, *flags=0*)**
  주어진 호스트 이름의 숫자 IP 주소를 조회합니다.

  국제화 도메인 이름은 (비과도기적) IDNA 2008 표준에 따라 변환됩니다.

  참고

  [`socket.getaddrinfo()`](../python/library/socket.md#socket.getaddrinfo "(in Python v3.15)")와 달리, 4-튜플 IPv6 소켓 주소는 자동으로 (host, port)의 2-튜플로 변환됩니다.

  **매개변수:**
    - **host** ([`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 호스트 이름
    - **port** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 포트 번호
    - **family** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | `AddressFamily`) – 소켓 패밀리(‘AF_INET`, …)
    - **type** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | `SocketKind`) – 소켓 유형(`SOCK_STREAM`, …)
    - **proto** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 프로토콜 번호
    - **flags** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 업스트림 `getaddrinfo()`에 전달할 플래그

  **반환 형식:**
    [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[`AddressFamily`, `SocketKind`, [`int`](../python/builtins/functions.md#int "(in Python v3.15)"), [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`int`](../python/builtins/functions.md#int "(in Python v3.15)")]]]

  **반환:**
    (family, type, proto, canonname, sockaddr)을 담고 있는 튜플의 리스트

  더 보기

  [`socket.getaddrinfo()`](../python/library/socket.md#socket.getaddrinfo "(in Python v3.15)")

**anyio.getnameinfo(*sockaddr*, *flags=0*)**
  IP 주소의 호스트 이름을 조회합니다.

  **매개변수:**
    - **sockaddr** ([`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`int`](../python/builtins/functions.md#int "(in Python v3.15)")]) – 소켓 주소(예: IPv4의 경우 (ipaddress, port))
    - **flags** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 업스트림 `getnameinfo()`에 전달할 플래그

  **반환 형식:**
    [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]]

  **반환:**
    (호스트 이름, 서비스 이름)의 튜플

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  더 보기

  [`socket.getnameinfo()`](../python/library/socket.md#socket.getnameinfo "(in Python v3.15)")

**anyio.wait_readable(*obj*)**
  주어진 객체에 읽을 데이터가 생길 때까지 기다립니다.

  Unix 시스템에서 `obj`는 정수 파일 디스크립터이거나, 정수 파일 디스크립터를 반환하는 `.fileno()` 메서드가 있는 객체여야 합니다. 모든 종류의 파일 디스크립터를 전달할 수 있지만, 정확한 의미론은 커널에 따라 달라집니다. 예를 들어, 디스크에 있는 파일에 대해서는 아마 유용한 작업을 하지 않을 것입니다.

  Windows 시스템에서 `obj`는 정수 `SOCKET` 핸들이거나, 정수 `SOCKET` 핸들을 반환하는 `.fileno()` 메서드가 있는 객체여야 합니다. 파일 디스크립터는 지원되지 않으며, `SOCKET` 이외의 것을 가리키는 핸들도 지원되지 않습니다.

  이 기능이 네이티브로 제공되지 않는 백엔드(Windows의 asyncio `ProactorEventLoop`)에서는, 인터프리터가 종료될 때 종료되도록 설정된 별도의 셀렉터 스레드를 사용하여 제공됩니다.

  경고

  소켓 스트림 같은 더 고수준의 구조로 감싸진 원시 소켓에는 사용하지 마세요!

  **매개변수:**
    **obj** (`FileDescriptorLike`) – `.fileno()` 메서드가 있는 객체 또는 정수 핸들

  **예외 발생:**
    - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 객체가 읽을 수 있게 되기를 기다리는 동안 객체가 닫힌 경우
    - [**BusyResourceError**](#anyio.BusyResourceError "anyio.BusyResourceError") – 다른 태스크가 이미 객체가 읽을 수 있게 되기를 기다리고 있는 경우
    - [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  **반환 형식:**
    [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[[`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**anyio.wait_socket_readable(*sock*)**
  버전 4.7.0부터 폐지됨: 대신 [`wait_readable()`](#anyio.wait_readable "anyio.wait_readable")을 사용하세요.

  주어진 소켓에 읽을 데이터가 생길 때까지 기다립니다.

  경고

  소켓 스트림 같은 더 고수준의 구조로 감싸지지 않은 원시 소켓에만 사용하세요!

  **매개변수:**
    **sock** ([`socket`](../python/library/socket.md#socket.socket "(in Python v3.15)")) – 소켓 객체

  **예외 발생:**
    - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 소켓이 읽을 수 있게 되기를 기다리는 동안 소켓이 닫힌 경우
    - [**BusyResourceError**](#anyio.BusyResourceError "anyio.BusyResourceError") – 다른 태스크가 이미 소켓이 읽을 수 있게 되기를 기다리고 있는 경우
    - [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  **반환 형식:**
    [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[[`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**anyio.wait_socket_writable(*sock*)**
  버전 4.7.0부터 폐지됨: 대신 [`wait_writable()`](#anyio.wait_writable "anyio.wait_writable")을 사용하세요.

  주어진 소켓에 쓸 수 있을 때까지 기다립니다.

  Windows에서 프로액터 이벤트 루프(py3.8+의 기본값)와 함께 asyncio 백엔드를 사용하는 경우 동작하지 **않습니다**.

  경고

  소켓 스트림 같은 더 고수준의 구조로 감싸지지 않은 원시 소켓에만 사용하세요!

  **매개변수:**
    **sock** ([`socket`](../python/library/socket.md#socket.socket "(in Python v3.15)")) – 소켓 객체

  **예외 발생:**
    - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 소켓이 쓸 수 있게 되기를 기다리는 동안 소켓이 닫힌 경우
    - [**BusyResourceError**](#anyio.BusyResourceError "anyio.BusyResourceError") – 다른 태스크가 이미 소켓이 쓸 수 있게 되기를 기다리고 있는 경우
    - [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  **반환 형식:**
    [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[[`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**anyio.wait_writable(*obj*)**
  주어진 객체에 쓸 수 있을 때까지 기다립니다.

  **매개변수:**
    **obj** (`FileDescriptorLike`) – `.fileno()` 메서드가 있는 객체 또는 정수 핸들

  **예외 발생:**
    - [**ClosedResourceError**](#anyio.ClosedResourceError "anyio.ClosedResourceError") – 객체가 쓸 수 있게 되기를 기다리는 동안 객체가 닫힌 경우
    - [**BusyResourceError**](#anyio.BusyResourceError "anyio.BusyResourceError") – 다른 태스크가 이미 객체가 쓸 수 있게 되기를 기다리고 있는 경우
    - [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  **반환 형식:**
    [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[[`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

  더 보기

  `obj`의 정의와 백엔드 호환성에 대한 참고 사항은 [`wait_readable()`](#anyio.wait_readable "anyio.wait_readable")의 문서를 참조하세요.

  경고

  소켓 스트림 같은 더 고수준의 구조로 감싸진 원시 소켓에는 사용하지 마세요!

**class anyio.abc.SocketAttribute**
  기반 클래스: [`TypedAttributeSet`](#anyio.TypedAttributeSet "anyio.TypedAttributeSet")

  **family: socket.AddressFamily**
    하부 소켓의 주소 패밀리

  **local_address: [tuple](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [int](../python/builtins/functions.md#int "(in Python v3.15)")] | [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")**
    하부 소켓이 연결된 로컬 주소

  **local_port: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    IP 기반 소켓의 경우, 하부 소켓이 바인딩된 로컬 포트

  **raw_socket: [socket.socket](../python/library/socket.md#socket.socket "(in Python v3.15)")**
    하부 표준 라이브러리 소켓 객체

  **remote_address: [tuple](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[str](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [int](../python/builtins/functions.md#int "(in Python v3.15)")] | [str](../python/builtins/stdtypes.md#str "(in Python v3.15)")**
    하부 소켓이 연결된 원격 주소

  **remote_port: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    IP 기반 소켓의 경우, 하부 소켓이 연결된 원격 포트

**class anyio.abc.SocketStream**
  기반 클래스: [`ByteStream`](#anyio.abc.ByteStream "anyio.abc.ByteStream"), `_SocketProvider`

  소켓을 통해 바이트를 전송합니다.

  [`SocketAttribute`](#anyio.abc.SocketAttribute "anyio.abc.SocketAttribute")의 모든 관련 추가 어트리뷰트를 지원합니다.

  **async classmethod from_socket(*sock_or_fd*)**
    기존 소켓 객체나 파일 디스크립터를 소켓 스트림으로 감쌉니다.

    새로 만든 소켓 래퍼는 전달된 소켓의 소유권을 갖습니다. 기존 소켓은 이미 연결되어 있어야 합니다.

    **매개변수:**
      **sock_or_fd** ([`socket`](../python/library/socket.md#socket.socket "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 소켓 객체 또는 파일 디스크립터

    **반환 형식:**
      [`SocketStream`](#anyio.abc.SocketStream "anyio.abc.SocketStream")

    **반환:**
      소켓 스트림

**class anyio.abc.SocketListener**
  기반 클래스: [`Listener`](#anyio.abc.Listener "anyio.abc.Listener")[[`SocketStream`](#anyio.abc.SocketStream "anyio.abc.SocketStream")], `_SocketProvider`

  들어오는 소켓 연결을 수신 대기합니다.

  [`SocketAttribute`](#anyio.abc.SocketAttribute "anyio.abc.SocketAttribute")의 모든 관련 추가 어트리뷰트를 지원합니다.

  **abstractmethod async accept()**
    들어오는 연결을 수락합니다.

    **반환 형식:**
      [`SocketStream`](#anyio.abc.SocketStream "anyio.abc.SocketStream")

  **async classmethod from_socket(*sock_or_fd*)**
    기존 소켓 객체나 파일 디스크립터를 소켓 리스너로 감쌉니다.

    새로 만든 리스너는 전달된 소켓의 소유권을 갖습니다.

    **매개변수:**
      **sock_or_fd** ([`socket`](../python/library/socket.md#socket.socket "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 소켓 객체 또는 파일 디스크립터

    **반환 형식:**
      [`SocketListener`](#anyio.abc.SocketListener "anyio.abc.SocketListener")

    **반환:**
      소켓 리스너

  **async serve(*handler*, *task_group=None*)**
    들어오는 연결을 도착하는 대로 수락하고 이를 처리할 태스크를 시작합니다.

    **매개변수:**
      - **handler** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[[`SocketStream`](#anyio.abc.SocketStream "anyio.abc.SocketStream")], [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]) – 수락된 각 연결을 처리하는 데 사용될 콜러블
      - **task_group** ([`TaskGroup`](#anyio.abc.TaskGroup "anyio.abc.TaskGroup") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 수락된 각 연결을 처리하는 태스크를 시작하는 데 사용될 태스크 그룹(생략하면 임시 태스크 그룹이 만들어짐)

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.UDPSocket**
  기반 클래스: [`UnreliableObjectStream`](#anyio.abc.UnreliableObjectStream "anyio.abc.UnreliableObjectStream")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`int`](../python/builtins/functions.md#int "(in Python v3.15)")]]], `_SocketProvider`

  연결되지 않은 UDP 소켓을 나타냅니다.

  [`SocketAttribute`](#anyio.abc.SocketAttribute "anyio.abc.SocketAttribute")의 모든 관련 추가 어트리뷰트를 지원합니다.

  **async classmethod from_socket(*sock_or_fd*)**
    기존 소켓 객체나 파일 디스크립터를 UDP 소켓으로 감쌉니다.

    새로 만든 소켓 래퍼는 전달된 소켓의 소유권을 갖습니다. 기존 소켓은 로컬 주소에 바인딩되어 있어야 합니다.

    **매개변수:**
      **sock_or_fd** ([`socket`](../python/library/socket.md#socket.socket "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 소켓 객체 또는 파일 디스크립터

    **반환 형식:**
      [`UDPSocket`](#anyio.abc.UDPSocket "anyio.abc.UDPSocket")

    **반환:**
      UDP 소켓

  **async sendto(*data*, *host*, *port*)**
    [`send()`](#anyio.abc.UnreliableObjectSendStream.send "anyio.abc.UnreliableObjectSendStream.send") ((data, (host, port)))의 별칭.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.ConnectedUDPSocket**
  기반 클래스: [`UnreliableObjectStream`](#anyio.abc.UnreliableObjectStream "anyio.abc.UnreliableObjectStream")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")], `_SocketProvider`

  연결된 UDP 소켓을 나타냅니다.

  [`SocketAttribute`](#anyio.abc.SocketAttribute "anyio.abc.SocketAttribute")의 모든 관련 추가 어트리뷰트를 지원합니다.

  **async classmethod from_socket(*sock_or_fd*)**
    기존 소켓 객체나 파일 디스크립터를 연결된 UDP 소켓으로 감쌉니다.

    새로 만든 소켓 래퍼는 전달된 소켓의 소유권을 갖습니다. 기존 소켓은 이미 연결되어 있어야 합니다.

    **매개변수:**
      **sock_or_fd** ([`socket`](../python/library/socket.md#socket.socket "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 소켓 객체 또는 파일 디스크립터

    **반환 형식:**
      [`ConnectedUDPSocket`](#anyio.abc.ConnectedUDPSocket "anyio.abc.ConnectedUDPSocket")

    **반환:**
      연결된 UDP 소켓

**class anyio.abc.UNIXSocketStream**
  기반 클래스: [`SocketStream`](#anyio.abc.SocketStream "anyio.abc.SocketStream")

  **async classmethod from_socket(*sock_or_fd*)**
    기존 소켓 객체나 파일 디스크립터를 UNIX 소켓 스트림으로 감쌉니다.

    새로 만든 소켓 래퍼는 전달된 소켓의 소유권을 갖습니다. 기존 소켓은 이미 연결되어 있어야 합니다.

    **매개변수:**
      **sock_or_fd** ([`socket`](../python/library/socket.md#socket.socket "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 소켓 객체 또는 파일 디스크립터

    **반환 형식:**
      [`UNIXSocketStream`](#anyio.abc.UNIXSocketStream "anyio.abc.UNIXSocketStream")

    **반환:**
      UNIX 소켓 스트림

  **abstractmethod async receive_fds(*msglen*, *maxfds*)**
    상대방에게서 메시지와 함께 파일 디스크립터를 받습니다.

    **매개변수:**
      - **msglen** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 상대방에게서 예상되는 메시지의 길이
      - **maxfds** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 상대방에게서 예상되는 파일 디스크립터의 최대 수

    **반환 형식:**
      [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)")]]

    **반환:**
      (메시지, 파일 디스크립터)의 튜플

  **abstractmethod async send_fds(*message*, *fds*)**
    상대방에게 메시지와 함께 파일 디스크립터를 보냅니다.

    **매개변수:**
      - **message** ([`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")) – 비어 있지 않은 바이트 문자열
      - **fds** ([`Collection`](../python/library/collections.abc.md#collections.abc.Collection "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`IOBase`](../python/library/io.md#io.IOBase "(in Python v3.15)")]) – 파일의 컬렉션(숫자 파일 디스크립터이거나 열린 파일 또는 소켓 객체)

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.UNIXDatagramSocket**
  기반 클래스: [`UnreliableObjectStream`](#anyio.abc.UnreliableObjectStream "anyio.abc.UnreliableObjectStream")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)"), [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")]], `_SocketProvider`

  연결되지 않은 Unix 데이터그램 소켓을 나타냅니다.

  [`SocketAttribute`](#anyio.abc.SocketAttribute "anyio.abc.SocketAttribute")의 모든 관련 추가 어트리뷰트를 지원합니다.

  **async classmethod from_socket(*sock_or_fd*)**
    기존 소켓 객체나 파일 디스크립터를 UNIX 데이터그램 소켓으로 감쌉니다.

    새로 만든 소켓 래퍼는 전달된 소켓의 소유권을 갖습니다.

    **매개변수:**
      **sock_or_fd** ([`socket`](../python/library/socket.md#socket.socket "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 소켓 객체 또는 파일 디스크립터

    **반환 형식:**
      [`UNIXDatagramSocket`](#anyio.abc.UNIXDatagramSocket "anyio.abc.UNIXDatagramSocket")

    **반환:**
      UNIX 데이터그램 소켓

  **async sendto(*data*, *path*)**
    [`send()`](#anyio.abc.UnreliableObjectSendStream.send "anyio.abc.UnreliableObjectSendStream.send") ((data, path))의 별칭.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.abc.ConnectedUNIXDatagramSocket**
  기반 클래스: [`UnreliableObjectStream`](#anyio.abc.UnreliableObjectStream "anyio.abc.UnreliableObjectStream")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")], `_SocketProvider`

  연결된 Unix 데이터그램 소켓을 나타냅니다.

  [`SocketAttribute`](#anyio.abc.SocketAttribute "anyio.abc.SocketAttribute")의 모든 관련 추가 어트리뷰트를 지원합니다.

  **async classmethod from_socket(*sock_or_fd*)**
    기존 소켓 객체나 파일 디스크립터를 연결된 UNIX 데이터그램 소켓으로 감쌉니다.

    새로 만든 소켓 래퍼는 전달된 소켓의 소유권을 갖습니다. 기존 소켓은 이미 연결되어 있어야 합니다.

    **매개변수:**
      **sock_or_fd** ([`socket`](../python/library/socket.md#socket.socket "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 소켓 객체 또는 파일 디스크립터

    **반환 형식:**
      [`ConnectedUNIXDatagramSocket`](#anyio.abc.ConnectedUNIXDatagramSocket "anyio.abc.ConnectedUNIXDatagramSocket")

    **반환:**
      연결된 UNIX 데이터그램 소켓

**class anyio.TCPConnectable(*host*, *port*)**
  기반 클래스: [`ByteStreamConnectable`](#anyio.abc.ByteStreamConnectable "anyio.abc.ByteStreamConnectable")

  주어진 호스트와 포트의 TCP 서버에 연결합니다.

  **매개변수:**
    - **host** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`IPv4Address`](../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)") | [`IPv6Address`](../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)")) – 서버의 호스트 이름 또는 IP 주소
    - **port** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 서버의 TCP 포트 번호

  **async connect()**
    원격 엔드포인트에 연결합니다.

    **반환 형식:**
      [`SocketStream`](#anyio.abc.SocketStream "anyio.abc.SocketStream")

    **반환:**
      원격 측에 연결된 바이트 스트림

    **예외 발생:**
      [**ConnectionFailed**](#anyio.ConnectionFailed "anyio.ConnectionFailed") – 연결에 실패한 경우

    **재정의:**
      [`ByteStreamConnectable.connect`](#anyio.abc.ByteStreamConnectable.connect "anyio.abc.ByteStreamConnectable.connect")

**class anyio.UNIXConnectable(*path*)**
  기반 클래스: [`ByteStreamConnectable`](#anyio.abc.ByteStreamConnectable "anyio.abc.ByteStreamConnectable")

  주어진 경로의 UNIX 도메인 소켓에 연결합니다.

  **매개변수:**
    **path** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]) – 소켓의 파일 시스템 경로

  **async connect()**
    원격 엔드포인트에 연결합니다.

    **반환 형식:**
      [`UNIXSocketStream`](#anyio.abc.UNIXSocketStream "anyio.abc.UNIXSocketStream")

    **반환:**
      원격 측에 연결된 바이트 스트림

    **예외 발생:**
      [**ConnectionFailed**](#anyio.ConnectionFailed "anyio.ConnectionFailed") – 연결에 실패한 경우

    **재정의:**
      [`ByteStreamConnectable.connect`](#anyio.abc.ByteStreamConnectable.connect "anyio.abc.ByteStreamConnectable.connect")

## 서브프로세스

**async anyio.run_process(*command*, *, *input=None*, *stdin=None*, *stdout=-1*, *stderr=-1*, *check=True*, *cwd=None*, *env=None*, *startupinfo=None*, *creationflags=0*, *start_new_session=False*, *pass_fds=()*, *user=None*, *group=None*, *extra_groups=None*, *umask=-1*)**
  서브프로세스에서 외부 명령을 실행하고 완료될 때까지 기다립니다.

  더 보기

  [`subprocess.run()`](../python/library/subprocess.md#subprocess.run "(in Python v3.15)")

  **매개변수:**
    - **command** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]]) – 셸에 전달할 문자열이거나, 실행 파일 이름 또는 경로와 그 인자를 담고 있는 문자열의 이터러블
    - **input** ([`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 서브프로세스의 표준 입력에 전달되는 바이트
    - **stdin** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)"), [`IO`](../python/library/typing.md#typing.IO "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]) – one of [`subprocess.PIPE`](../python/library/subprocess.md#subprocess.PIPE "(in Python v3.15)"), [`subprocess.DEVNULL`](../python/library/subprocess.md#subprocess.DEVNULL "(in Python v3.15)"),
      a file-like object, or None; `input` overrides this
    - **stdout** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)"), [`IO`](../python/library/typing.md#typing.IO "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]) – [`subprocess.PIPE`](../python/library/subprocess.md#subprocess.PIPE "(in Python v3.15)"), [`subprocess.DEVNULL`](../python/library/subprocess.md#subprocess.DEVNULL "(in Python v3.15)"), 파일류 객체 또는 None 중 하나
    - **stderr** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)"), [`IO`](../python/library/typing.md#typing.IO "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]) – [`subprocess.PIPE`](../python/library/subprocess.md#subprocess.PIPE "(in Python v3.15)"), [`subprocess.DEVNULL`](../python/library/subprocess.md#subprocess.DEVNULL "(in Python v3.15)"), [`subprocess.STDOUT`](../python/library/subprocess.md#subprocess.STDOUT "(in Python v3.15)"), 파일류 객체 또는 None 중 하나
    - **check** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 프로세스가 0이 아닌 반환 코드로 종료될 때 [`CalledProcessError`](../python/library/subprocess.md#subprocess.CalledProcessError "(in Python v3.15)")를 발생시킵니다
    - **cwd** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – `None`이 아니면 명령을 실행하기 전에 작업 디렉터리를 이것으로 변경합니다
    - **env** ([`Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – `None`이 아니면 이 매핑이 부모 프로세스에서 상속된 환경 변수를 대체합니다
    - **startupinfo** ([`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")) – 프로세스 시작 매개변수를 지정하는 데 사용할 수 있는 [`subprocess.STARTUPINFO`](../python/library/subprocess.md#subprocess.STARTUPINFO "(in Python v3.15)")의 인스턴스(Windows만)
    - **creationflags** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 서브프로세스의 생성을 제어하는 데 사용할 수 있는 플래그(자세한 내용은 [`subprocess.Popen`](../python/library/subprocess.md#subprocess.Popen "(in Python v3.15)") 참조)
    - **start_new_session** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `true`이면 서브프로세스를 실행하기 전에 자식 프로세스에서 setsid() 시스템 호출이 이루어집니다. (POSIX만)
    - **pass_fds** ([`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)")]) – 부모 프로세스와 자식 프로세스 사이에 열어 둘 파일 디스크립터의 시퀀스. (POSIX만)
    - **user** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 프로세스를 실행할 유효 사용자(Python >= 3.9, POSIX만)
    - **group** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 프로세스를 실행할 유효 그룹(Python >= 3.9, POSIX만)
    - **extra_groups** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)")] | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 서브프로세스에 설정할 보조 그룹(Python >= 3.9, POSIX만)
    - **umask** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 음수가 아니면 주어진 명령을 실행하기 전에 자식 프로세스에서 이 umask가 적용됩니다(Python >= 3.9, POSIX만)

  **반환 형식:**
    [`CompletedProcess`](../python/library/subprocess.md#subprocess.CompletedProcess "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]

  **반환:**
    완료된 프로세스를 나타내는 객체

  **예외 발생:**
    [**CalledProcessError**](../python/library/subprocess.md#subprocess.CalledProcessError "(in Python v3.15)") – `check`가 `True`이고 프로세스가 0이 아닌 반환 코드로 종료된 경우

**async anyio.open_process(*command*, *, *stdin=-1*, *stdout=-1*, *stderr=-1*, *cwd=None*, *env=None*, *startupinfo=None*, *creationflags=0*, *start_new_session=False*, *pass_fds=()*, *user=None*, *group=None*, *extra_groups=None*, *umask=-1*)**
  서브프로세스에서 외부 명령을 시작합니다.

  더 보기

  [`subprocess.Popen`](../python/library/subprocess.md#subprocess.Popen "(in Python v3.15)")

  **매개변수:**
    - **command** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")]]) – 셸에 전달할 문자열이거나, 실행 파일 이름 또는 경로와 그 인자를 담고 있는 문자열의 이터러블
    - **stdin** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)"), [`IO`](../python/library/typing.md#typing.IO "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]) – [`subprocess.PIPE`](../python/library/subprocess.md#subprocess.PIPE "(in Python v3.15)"), [`subprocess.DEVNULL`](../python/library/subprocess.md#subprocess.DEVNULL "(in Python v3.15)"), 파일류 객체 또는 `None` 중 하나
    - **stdout** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)"), [`IO`](../python/library/typing.md#typing.IO "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]) – [`subprocess.PIPE`](../python/library/subprocess.md#subprocess.PIPE "(in Python v3.15)"), [`subprocess.DEVNULL`](../python/library/subprocess.md#subprocess.DEVNULL "(in Python v3.15)"), 파일류 객체 또는 `None` 중 하나
    - **stderr** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)"), [`IO`](../python/library/typing.md#typing.IO "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]) – [`subprocess.PIPE`](../python/library/subprocess.md#subprocess.PIPE "(in Python v3.15)"), [`subprocess.DEVNULL`](../python/library/subprocess.md#subprocess.DEVNULL "(in Python v3.15)"), [`subprocess.STDOUT`](../python/library/subprocess.md#subprocess.STDOUT "(in Python v3.15)"), 파일류 객체 또는 `None` 중 하나
    - **cwd** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [`PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")[[`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")] | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – `None`이 아니면 실행하기 전에 작업 디렉터리가 변경됩니다
    - **env** ([`Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")] | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – env가 `None`이 아니면, 새 프로세스의 환경 변수를 정의하는 매핑이어야 합니다
    - **creationflags** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 서브프로세스의 생성을 제어하는 데 사용할 수 있는 플래그(자세한 내용은 [`subprocess.Popen`](../python/library/subprocess.md#subprocess.Popen "(in Python v3.15)") 참조)
    - **startupinfo** ([`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")) – 프로세스 시작 매개변수를 지정하는 데 사용할 수 있는 [`subprocess.STARTUPINFO`](../python/library/subprocess.md#subprocess.STARTUPINFO "(in Python v3.15)")의 인스턴스(Windows만)
    - **start_new_session** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `true`이면 서브프로세스를 실행하기 전에 자식 프로세스에서 setsid() 시스템 호출이 이루어집니다. (POSIX만)
    - **pass_fds** ([`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)")]) – 부모 프로세스와 자식 프로세스 사이에 열어 둘 파일 디스크립터의 시퀀스. (POSIX만)
    - **user** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 프로세스를 실행할 유효 사용자(POSIX만)
    - **group** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 프로세스를 실행할 유효 그룹(POSIX만)
    - **extra_groups** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[[`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`int`](../python/builtins/functions.md#int "(in Python v3.15)")] | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 서브프로세스에 설정할 보조 그룹(POSIX만)
    - **umask** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)")) – 음수가 아니면 주어진 명령을 실행하기 전에 자식 프로세스에서 이 umask가 적용됩니다(POSIX만)

  **반환 형식:**
    [`Process`](#anyio.abc.Process "anyio.abc.Process")

  **반환:**
    비동기 프로세스 객체

**class anyio.abc.Process**
  기반 클래스: [`AsyncResource`](#anyio.abc.AsyncResource "anyio.abc.AsyncResource")

  [`subprocess.Popen`](../python/library/subprocess.md#subprocess.Popen "(in Python v3.15)")의 비동기 버전.

  **abstractmethod kill()**
    프로세스를 강제 종료합니다.

    Windows에서는 `TerminateProcess()`를 호출합니다. POSIX 시스템에서는 프로세스에 `SIGKILL`을 보냅니다.

    더 보기

    [`subprocess.Popen.kill()`](../python/library/subprocess.md#subprocess.Popen.kill "(in Python v3.15)")

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **abstract property pid: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    프로세스의 프로세스 ID.

  **abstract property returncode: [int](../python/builtins/functions.md#int "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    프로세스의 반환 코드. 프로세스가 아직 종료되지 않았으면 `None`입니다.

  **abstractmethod send_signal(*signal*)**
    서브프로세스에 시그널을 보냅니다.

    더 보기

    [`subprocess.Popen.send_signal()`](../python/library/subprocess.md#subprocess.Popen.send_signal "(in Python v3.15)")

    **매개변수:**
      **signal** ([`Signals`](../python/library/signal.md#signal.Signals "(in Python v3.15)")) – 시그널 번호(예: [`signal.SIGHUP`](../python/library/signal.md#signal.SIGHUP "(in Python v3.15)"))

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **abstract property stderr: [ByteReceiveStream](#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    프로세스의 표준 오류 출력을 위한 스트림.

  **abstract property stdin: [ByteSendStream](#anyio.abc.ByteSendStream "anyio.abc.ByteSendStream") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    프로세스의 표준 입력을 위한 스트림.

  **abstract property stdout: [ByteReceiveStream](#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    프로세스의 표준 출력을 위한 스트림.

  **abstractmethod terminate()**
    가능하면 우아하게 프로세스를 종료합니다.

    Windows에서는 `TerminateProcess()`를 호출합니다. POSIX 시스템에서는 프로세스에 `SIGTERM`을 보냅니다.

    더 보기

    [`subprocess.Popen.terminate()`](../python/library/subprocess.md#subprocess.Popen.terminate "(in Python v3.15)")

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **abstractmethod async wait()**
    프로세스가 종료될 때까지 기다립니다.

    **반환 형식:**
      [`int`](../python/builtins/functions.md#int "(in Python v3.15)")

    **반환:**
      프로세스의 종료 코드

## 동기화

**class anyio.Event**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **is_set()**
    플래그가 설정되었으면 `True`를, 그렇지 않으면 `False`를 반환합니다.

    **반환 형식:**
      [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")

  **set()**
    플래그를 설정하고 모든 리스너에 알립니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **statistics()**
    이 이벤트의 현재 상태에 대한 통계를 반환합니다.

    **반환 형식:**
      [`EventStatistics`](#anyio.EventStatistics "anyio.EventStatistics")

  **async wait()**
    플래그가 설정될 때까지 기다립니다.

    이 메서드가 호출될 때 플래그가 이미 설정되어 있으면 즉시 반환됩니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.Future[*T*](*, *name=None*)**
  기반 클래스: [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T`]

  [`asyncio.Future`](../python/library/asyncio-future.md#asyncio.Future "(in Python v3.15)")와 비슷하게 동작하지만 [`TaskHandle`](#anyio.TaskHandle "anyio.TaskHandle")과 비슷한 특성을 가진 어웨이터블 객체.

  **class Status(values*)**
    기반 클래스: [`Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)")

    퓨처 핸들의 상태.

    **PENDING**
      퓨처가 아직 끝나지 않았습니다.

    **FINISHED**
      퓨처가 반환 값과 함께 끝났습니다.

    **CANCELLED**
      퓨처가 취소되었고 그 후 끝났습니다.

    **FAILED**
      퓨처가 예외를 발생시켰습니다.

  **cancel()**
    보류 중인 .Future 객체를 취소합니다

    Future가 이미 끝났으면 아무것도 하지 않습니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property exception: [BaseException](../python/builtins/exceptions.md#BaseException "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    .Future의 예외 값

    **예외 발생:**
      - [**FutureNotFinished**](#anyio.FutureNotFinished "anyio.FutureNotFinished") – 퓨처가 아직 보류 중인 경우
      - [**FutureCancelled**](#anyio.FutureCancelled "anyio.FutureCancelled") – 퓨처가 취소된 경우

    **반환:**
      대신 결과가 전송되어 퓨처가 성공하면 None, 그렇지 않으면 예외입니다

    **설정자가 받는 값:**
      [`BaseException`](../python/builtins/exceptions.md#BaseException "(in Python v3.15)")

  **property return_value: T**
    퓨처의 반환 값.

    **예외 발생:**
      - [**FutureNotFinished**](#anyio.FutureNotFinished "anyio.FutureNotFinished") – 퓨처가 아직 끝나지 않은 경우
      - [**FutureCancelled**](#anyio.FutureCancelled "anyio.FutureCancelled") – 퓨처가 취소된 경우
      - [**FutureFailed**](#anyio.FutureFailed "anyio.FutureFailed") – 퓨처가 예외를 발생시킨 경우

  **property status: [Status](#anyio.Future.Status "anyio.Future.Status")**
    퓨처의 현재 상태.

    모든 퓨처는 [`PENDING`](#anyio.Future.Status.PENDING "anyio.Future.Status.PENDING") 상태에서 시작합니다. 이 상태에서 퓨처가 취소되면 [`Future.Status.CANCELLED`](#anyio.Future.Status.CANCELLED "anyio.Future.Status.CANCELLED") 상태로 전환됩니다. 태스크가 끝나면, 태스크가 발생시킨 예외가 있는 경우 그에 따라 세 가지 최종 상태([`Future.Status.FINISHED`](#anyio.Future.Status.FINISHED "anyio.Future.Status.FINISHED"), [`Future.Status.FAILED`](#anyio.Future.Status.FAILED "anyio.Future.Status.FAILED") 또는 [`Future.Status.CANCELLED`](#anyio.Future.Status.CANCELLED "anyio.Future.Status.CANCELLED")) 중 하나로 전환됩니다. 다른 상태 전환은 일어나지 않습니다.

  **async wait()**
    퓨처가 끝날 때까지 기다립니다.

    이 메서드는 결과나 예외를 기다리려고 시도합니다

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**class anyio.Lock(*, *fast_acquire=False*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **async acquire()**
    록을 획득합니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **acquire_nowait()**
    블록하지 않고 록을 획득합니다.

    **예외 발생:**
      [**WouldBlock**](#anyio.WouldBlock "anyio.WouldBlock") – 연산이 블록될 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **locked()**
    록이 현재 보유되어 있으면 True를 반환합니다.

    **반환 형식:**
      [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")

  **release()**
    록을 해제합니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **statistics()**
    이 록의 현재 상태에 대한 통계를 반환합니다.

    버전 3.0에 추가.

    **반환 형식:**
      [`LockStatistics`](#anyio.LockStatistics "anyio.LockStatistics")

**class anyio.Condition(*lock=None*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **async acquire()**
    하부 록을 획득합니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **acquire_nowait()**
    블록하지 않고 하부 록을 획득합니다.

    **예외 발생:**
      [**WouldBlock**](#anyio.WouldBlock "anyio.WouldBlock") – 연산이 블록될 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **locked()**
    록이 설정되어 있으면 True를 반환합니다.

    **반환 형식:**
      [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")

  **notify(*n=1*)**
    정확히 n개의 리스너에 알립니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **notify_all()**
    모든 리스너에 알립니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **release()**
    하부 록을 해제합니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **statistics()**
    이 조건의 현재 상태에 대한 통계를 반환합니다.

    버전 3.0에 추가.

    **반환 형식:**
      [`ConditionStatistics`](#anyio.ConditionStatistics "anyio.ConditionStatistics")

  **async wait()**
    알림을 기다립니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async wait_for(*predicate*)**
    조건자가 참이 될 때까지 기다립니다.

    **매개변수:**
      **predicate** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[], `T`]) – 조건이 충족되면 참으로 평가되는 값을 반환하는 콜러블

    **반환 형식:**
      `T`

    **반환:**
      조건자의 결과

    버전 4.11.0에 추가.

**class anyio.Semaphore(*initial_value*, *, *max_value=None*, *fast_acquire=False*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **async acquire()**
    필요하면 블록하면서 세마포어 값을 감소시킵니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **acquire_nowait()**
    블록하지 않고 하부 록을 획득합니다.

    **예외 발생:**
      [**WouldBlock**](#anyio.WouldBlock "anyio.WouldBlock") – 연산이 블록될 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property max_value: [int](../python/builtins/functions.md#int "(in Python v3.15)") | [None](../python/builtins/constants.md#None "(in Python v3.15)")**
    세마포어의 최댓값.

  **release()**
    세마포어 값을 증가시킵니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **statistics()**
    이 세마포어의 현재 상태에 대한 통계를 반환합니다.

    버전 3.0에 추가.

    **반환 형식:**
      [`SemaphoreStatistics`](#anyio.SemaphoreStatistics "anyio.SemaphoreStatistics")

  **property value: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    세마포어의 현재 값.

**class anyio.CapacityLimiter(*total_tokens*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **async acquire()**
    필요하면 사용할 수 있게 될 때까지 기다리면서 현재 태스크를 위한 토큰을 획득합니다.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **acquire_nowait()**
    사용할 수 있게 될 때까지 기다리지 않고 현재 태스크를 위한 토큰을 획득합니다.

    **예외 발생:**
      [**WouldBlock**](#anyio.WouldBlock "anyio.WouldBlock") – 빌릴 수 있는 토큰이 없는 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **async acquire_on_behalf_of(*borrower*)**
    필요하면 사용할 수 있게 될 때까지 기다리면서 토큰을 획득합니다.

    **매개변수:**
      **borrower** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) – 토큰을 빌리는 개체

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **acquire_on_behalf_of_nowait(*borrower*)**
    사용할 수 있게 될 때까지 기다리지 않고 토큰을 획득합니다.

    **매개변수:**
      **borrower** ([`object`](../python/builtins/functions.md#object "(in Python v3.15)")) – 토큰을 빌리는 개체

    **예외 발생:**
      [**WouldBlock**](#anyio.WouldBlock "anyio.WouldBlock") – 빌릴 수 있는 토큰이 없는 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **property available_tokens: [float](../python/builtins/functions.md#float "(in Python v3.15)")**
    현재 빌릴 수 있는 토큰의 수

  **property borrowed_tokens: [int](../python/builtins/functions.md#int "(in Python v3.15)")**
    현재 빌려 간 토큰의 수.

  **release()**
    현재 태스크가 보유한 토큰을 해제합니다.

    **예외 발생:**
      [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 현재 태스크가 이 제한기에서 토큰을 빌리지 않은 경우.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **release_on_behalf_of(*borrower*)**
    주어진 차용자가 보유한 토큰을 해제합니다.

    **예외 발생:**
      [**RuntimeError**](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") – 차용자가 이 제한기에서 토큰을 빌리지 않은 경우.

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **statistics()**
    이 제한기의 현재 상태에 대한 통계를 반환합니다.

    버전 3.0에 추가.

    **반환 형식:**
      [`CapacityLimiterStatistics`](#anyio.CapacityLimiterStatistics "anyio.CapacityLimiterStatistics")

  **property total_tokens: [float](../python/builtins/functions.md#float "(in Python v3.15)")**
    빌릴 수 있는 토큰의 총수.

    읽고 쓸 수 있는 프로퍼티입니다. 토큰의 총수가 증가하면, 이 제한기에서 기다리는 태스크 중 그에 비례하는 수의 태스크에 토큰이 부여됩니다.

    버전 3.0에서 변경: 이제 프로퍼티에 쓸 수 있습니다.

    버전 4.12에서 변경: 이제 값을 0으로 설정할 수 있습니다.

**class anyio.ResourceGuard(*action='using'*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  리소스가 한 번에 하나의 태스크에서만 사용되도록 보장하는 컨텍스트 매니저.

  이전 태스크가 아직 빠져나가지 않은 동안 이 컨텍스트 매니저에 진입하면 [`BusyResourceError`](#anyio.BusyResourceError "anyio.BusyResourceError")가 발생합니다.

  **매개변수:**
    **action** ([`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 방지할 동작(트리거될 때 [`BusyResourceError`](#anyio.BusyResourceError "anyio.BusyResourceError")에 표시됨. 예: “Another task is already {action} this resource”)

  버전 4.1에 추가.

**class anyio.LockStatistics(*locked*, *owner*, *tasks_waiting*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **변수:**
    - **locked** ([*bool*](../python/builtins/functions.md#bool "(in Python v3.15)")) – 이 록이 잠겨 있는지 여부를 나타내는 플래그
    - **owner** ([*TaskInfo*](#anyio.TaskInfo "anyio.TaskInfo")) – 현재 록을 보유하고 있는 태스크(록을 보유한 태스크가 없으면 `None`)
    - **tasks_waiting** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – [`acquire()`](#anyio.Lock.acquire "anyio.Lock.acquire")에서 기다리는 태스크의 수

**class anyio.EventStatistics(*tasks_waiting*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **변수:**
    **tasks_waiting** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – [`wait()`](#anyio.Event.wait "anyio.Event.wait")에서 기다리는 태스크의 수

**class anyio.ConditionStatistics(*tasks_waiting*, *lock_statistics*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **변수:**
    - **tasks_waiting** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – [`wait()`](#anyio.Condition.wait "anyio.Condition.wait")에서 블록된 태스크의 수
    - **lock_statistics** ([*LockStatistics*](#anyio.LockStatistics "anyio.LockStatistics")) – 하부 [`Lock`](#anyio.Lock "anyio.Lock")의 통계

**class anyio.CapacityLimiterStatistics(*borrowed_tokens*, *total_tokens*, *borrowers*, *tasks_waiting*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **변수:**
    - **borrowed_tokens** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 현재 태스크가 빌려 간 토큰의 수
    - **total_tokens** ([*float*](../python/builtins/functions.md#float "(in Python v3.15)")) – 사용 가능한 토큰의 총수
    - **borrowers** ([*tuple*](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")) – 현재 이 제한기에서 빌린 토큰을 보유하고 있는 태스크나 다른 객체
    - **tasks_waiting** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – [`acquire()`](#anyio.CapacityLimiter.acquire "anyio.CapacityLimiter.acquire")나 [`acquire_on_behalf_of()`](#anyio.CapacityLimiter.acquire_on_behalf_of "anyio.CapacityLimiter.acquire_on_behalf_of")에서 기다리는 태스크의 수

**class anyio.SemaphoreStatistics(*tasks_waiting*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  **변수:**
    **tasks_waiting** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – [`acquire()`](#anyio.Semaphore.acquire "anyio.Semaphore.acquire")에서 기다리는 태스크의 수

## 운영 체제 시그널

**anyio.open_signal_receiver(signals*)**
  운영 체제 시그널을 받기 시작합니다.

  **매개변수:**
    **signals** ([`Signals`](../python/library/signal.md#signal.Signals "(in Python v3.15)")) – 받을 시그널(예: `signal.SIGINT`)

  **반환 형식:**
    [`AbstractContextManager`](../python/library/contextlib.md#contextlib.AbstractContextManager "(in Python v3.15)")[[`AsyncIterator`](../python/library/collections.abc.md#collections.abc.AsyncIterator "(in Python v3.15)")[[`Signals`](../python/library/signal.md#signal.Signals "(in Python v3.15)")]]

  **반환:**
    시그널 번호를 산출하는 비동기 이터레이터를 위한 비동기 컨텍스트 매니저

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  경고

  Windows는 시그널을 네이티브로 지원하지 않으므로, 크로스 플랫폼 애플리케이션에서는 이에 의존하지 않는 것이 가장 좋습니다.

  경고

  asyncio에서는 [`add_signal_handler()`](../python/library/asyncio-eventloop.md#asyncio.loop.add_signal_handler "(in Python v3.15)")로 설정된, 주어진 시그널의 이전 시그널 핸들러를 영구적으로 교체합니다.

## 비동기 functools

**anyio.functools.cache(*func*, */*)**
  `maxsize=None`인 [`lru_cache()`](#anyio.functools.lru_cache "anyio.functools.lru_cache")의 편리한 단축 표현.

  **오버로드:**
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[`P`, [`Coroutine`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), `T`]]), / → `AsyncLRUCacheWrapper`[`P`, `T`]
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)"), `T`]), / → functools._lru_cache_wrapper[T]

  이것은 [`functools.cache()`](../python/library/functools.md#functools.cache "(in Python v3.15)")의 비동기 버전입니다.

**anyio.functools.lru_cache(*func=None*, */*, *, *maxsize=128*, *typed=False*, *always_checkpoint=False*, *ttl=None*)**
  [`functools.lru_cache()`](../python/library/functools.md#functools.lru_cache "(in Python v3.15)")의 비동기 버전.

  **오버로드:**
    - *, **maxsize** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...`, **typed** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) = `...`, **always_checkpoint** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) = `...`, **ttl** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `...` → `_LRUCacheWrapper`
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[`P`, [`Coroutine`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), `T`]]), / → `AsyncLRUCacheWrapper`[`P`, `T`]
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)"), `T`]), / → functools._lru_cache_wrapper[T]

  동기 함수가 전달되면 대신 표준 라이브러리 [`functools.lru_cache()`](../python/library/functools.md#functools.lru_cache "(in Python v3.15)")가 적용됩니다.

  **매개변수:**
    - **always_checkpoint** ([`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")) – `True`이면 캐시된 함수를 호출할 때마다 적어도 한 번은 이벤트 루프에 제어를 양보하는 것이 보장됩니다
    - **ttl** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) – 캐시 항목을 무효화할 때까지의 시간(초)

  참고

  캐시와 록은 이벤트 루프별로 관리됩니다.

**async anyio.functools.reduce(*function*, *iterable*, */*, *initial=<anyio.functools._InitialMissingType object>*)**
  [`functools.reduce()`](../python/library/functools.md#functools.reduce "(in Python v3.15)")의 비동기 버전.

  **오버로드:**
    - **function** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`T`, `S`], [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T`]]), **iterable** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`S`] | [`AsyncIterable`](../python/library/collections.abc.md#collections.abc.AsyncIterable "(in Python v3.15)")[`S`]), /, **initial** (`T`) → `T`
    - **function** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`T`, `T`], [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T`]]), **iterable** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`T`] | [`AsyncIterable`](../python/library/collections.abc.md#collections.abc.AsyncIterable "(in Python v3.15)")[`T`]), / → `T`

  **매개변수:**
    - **function** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`T`, `T`], [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T`]] | [`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`T`, `S`], [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`T`]]) – 누적된 값과 이터러블의 다음 요소라는 두 인자를 받는 코루틴 함수
    - **iterable** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`T`] | [`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`S`] | [`AsyncIterable`](../python/library/collections.abc.md#collections.abc.AsyncIterable "(in Python v3.15)")[`T`] | [`AsyncIterable`](../python/library/collections.abc.md#collections.abc.AsyncIterable "(in Python v3.15)")[`S`]) – 이터러블 또는 비동기 이터러블
    - **initial** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[`T`, `_InitialMissingType`]) – 초깃값(없으면 이터러블의 첫 번째 요소가 초깃값으로 사용됨)

## 비동기 itertools

**async anyio.itertools.accumulate(*iterable*, *function=<function _operator_add>*, *, *initial=None*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[`T`, [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.batched(*iterable*, *n*, *, *strict=False*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[`T`, [`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**anyio.itertools.chain: [Chain](#anyio.itertools.Chain "anyio.itertools.Chain") = <anyio.itertools.Chain object>**

**class anyio.itertools.Chain**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

**async anyio.itertools.combinations(*iterable*, *r*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[`T`, [`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.combinations_with_replacement(*iterable*, *r*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[`T`, [`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.compress(*data*, *selectors*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[`T`, [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.count(*start=0*, *step=1*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`int`](../python/builtins/functions.md#int "(in Python v3.15)"), [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.cycle(*iterable*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[`T`, [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.dropwhile(*predicate*, *iterable*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[`T`, [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.filterfalse(*predicate*, *iterable*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[`T`, [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.groupby(*iterable*, *key=None*)**
  **오버로드:**
    - **iterable** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`T`] | [`AsyncIterable`](../python/library/collections.abc.md#collections.abc.AsyncIterable "(in Python v3.15)")[`T`]) → [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[`T`, [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")[`T`]], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]
    - **iterable** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`T`] | [`AsyncIterable`](../python/library/collections.abc.md#collections.abc.AsyncIterable "(in Python v3.15)")[`T`]), **key** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`T`], [`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`R`]]) → [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[`R`, [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")[`T`]], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.islice(*iterable*, args*)**
  **오버로드:**
    - **iterable** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`T`] | [`AsyncIterable`](../python/library/collections.abc.md#collections.abc.AsyncIterable "(in Python v3.15)")[`T`]), **stop** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")), / → [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[`T`, [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]
    - **iterable** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`T`] | [`AsyncIterable`](../python/library/collections.abc.md#collections.abc.AsyncIterable "(in Python v3.15)")[`T`]), **start** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")), **stop** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")), **step** ([`int`](../python/builtins/functions.md#int "(in Python v3.15)") | [`None`](../python/builtins/constants.md#None "(in Python v3.15)")) = `1`, / → [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[`T`, [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.pairwise(*iterable*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[`T`, `T`], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.permutations(*iterable*, *r=None*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[`T`, [`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.product(iterables*, *repeat=1*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[`T`, [`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.repeat(*element*, *times=None*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[`T`, [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.starmap(*function*, *iterable*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[`R`, [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**anyio.itertools.tee(*iterable*, *n=2*)**
  **반환 형식:**
    [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`AsyncIterator`](../python/library/collections.abc.md#collections.abc.AsyncIterator "(in Python v3.15)")[`T`], [`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")]

**async anyio.itertools.takewhile(*predicate*, *iterable*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[`T`, [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

**async anyio.itertools.zip_longest(iterables*, *fillvalue=None*)**
  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`object`](../python/builtins/functions.md#object "(in Python v3.15)"), [`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")], [`None`](../python/builtins/constants.md#None "(in Python v3.15)")]

## 저수준 연산

**async anyio.lowlevel.checkpoint()**
  취소를 확인하고 스케줄러가 다른 태스크로 전환할 수 있게 합니다.

  다음과 동등합니다(그러나 더 효율적입니다):

  ```python
  await checkpoint_if_cancelled()
  await cancel_shielded_checkpoint()
  ```

  버전 3.0에 추가.

  **반환 형식:**
    [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**async anyio.lowlevel.checkpoint_if_cancelled()**
  감싸는 취소 스코프가 취소되었으면 체크포인트에 진입합니다.

  스케줄러가 다른 태스크로 전환하는 것을 허용하지 않습니다.

  버전 3.0에 추가.

  **반환 형식:**
    [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**async anyio.lowlevel.cancel_shielded_checkpoint()**
  스케줄러가 다른 태스크로 전환할 수 있게 하지만 취소는 확인하지 않습니다.

  다음과 동등합니다(그러나 잠재적으로 더 효율적입니다):

  ```python
  with CancelScope(shield=True):
      await checkpoint()
  ```

  버전 3.0에 추가.

  **반환 형식:**
    [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

**anyio.lowlevel.current_token()**
  다른 스레드에서 현재 이벤트 루프의 코드를 호출하는 데 사용할 수 있는 토큰 객체를 반환합니다.

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

  **반환 형식:**
    [`EventLoopToken`](#anyio.lowlevel.EventLoopToken "anyio.lowlevel.EventLoopToken")

  버전 4.11.0에 추가.

**class anyio.lowlevel.RunVar[*T*](*name*, *default=_NoValueSet.NO_VALUE_SET*)**
  기반 클래스: [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")[`T`]

  [`ContextVar`](../python/library/contextvars.md#contextvars.ContextVar "(in Python v3.15)")와 비슷하지만, 실행 중인 이벤트 루프로 범위가 한정됩니다.

  [`ContextVar`](../python/library/contextvars.md#contextvars.ContextVar "(in Python v3.15)")처럼 컨텍스트 매니저로 사용할 수 있으며, 컨텍스트 블록을 빠져나갈 때 변수를 이전 값으로 재설정합니다.

  **get(*default=_NoValueSet.NO_VALUE_SET*)**
    이 실행 변수의 현재 값을 반환합니다.

    **오버로드:**
      - **default** (`D`) → [`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[`T`, `D`]
      - () → `T`

    **매개변수:**
      **default** ([`Union`](../python/library/typing.md#typing.Union "(in Python v3.15)")[`D`, [`Literal`](../python/library/typing.md#typing.Literal "(in Python v3.15)")[`_NoValueSet.NO_VALUE_SET`]]) – 설정된 값이 없는 경우 반환할 폴백 값

    **반환:**
      현재 값, 제공된 기본값 또는 변수 자체의 기본값

    **예외 발생:**
      [**LookupError**](../python/builtins/exceptions.md#LookupError "(in Python v3.15)") – 설정된 값이 없고 사용할 수 있는 기본값이 없는 경우

  **reset(*token*)**
    이 실행 변수를 해당하는 [`set()`](#anyio.lowlevel.RunVar.set "anyio.lowlevel.RunVar.set") 이전에 가지고 있던 값으로 복원합니다.

    **매개변수:**
      **token** (`RunvarToken`[`T`]) – [`set()`](#anyio.lowlevel.RunVar.set "anyio.lowlevel.RunVar.set")이 반환한 토큰

    **예외 발생:**
      [**ValueError**](../python/builtins/exceptions.md#ValueError "(in Python v3.15)") – 토큰이 다른 [`RunVar`](#anyio.lowlevel.RunVar "anyio.lowlevel.RunVar")에 속하거나 토큰이 이미 사용된 경우

    **반환 형식:**
      [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

  **set(*value*)**
    현재 이벤트 루프에 대해 이 실행 변수의 값을 설정합니다.

    **매개변수:**
      **value** (`T`) – 새 값

    **반환 형식:**
      `RunvarToken`[`T`]

    **반환:**
      이전 값을 복원하는 데 사용할 수 있는 토큰

**final class anyio.lowlevel.EventLoopToken(*backend_class*, *native_token*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  이벤트 루프에 대한 참조를 보유하는 불투명 객체.

  버전 4.11.0에 추가.

## 테스트와 디버깅

**class anyio.TaskInfo(*id*, *parent_id*, *name*, *coro*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  비동기 태스크를 나타냅니다.

  **변수:**
    - **id** ([*int*](../python/builtins/functions.md#int "(in Python v3.15)")) – 태스크의 고유 식별자
    - **parent_id** (*Optional**[*[*int*](../python/builtins/functions.md#int "(in Python v3.15)")*]*) – 부모 태스크가 있는 경우 그 식별자
    - **name** ([*str*](../python/builtins/stdtypes.md#str "(in Python v3.15)")) – 태스크의 설명(있는 경우)
    - **coro** ([*Coroutine*](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")) – 태스크의 코루틴 객체

  **has_pending_cancellation()**
    태스크에 보류 중인 취소가 있으면 `True`를, 그렇지 않으면 `False`를 반환합니다.

    **반환 형식:**
      [`bool`](../python/builtins/functions.md#bool "(in Python v3.15)")

**class anyio.pytest_plugin.FreePortFactory(*kind*)**
  기반 클래스: [`object`](../python/builtins/functions.md#object "(in Python v3.15)")

  지정된 소켓 종류를 기반으로 포트 생성을 관리하며, 중복된 포트가 생성되지 않도록 보장합니다.

  이 클래스는 시스템에서 사용 가능한 빈 포트를 생성하는 기능을 제공합니다. 특정 소켓 종류로 초기화되며, 이전에 생성된 포트의 재사용을 피하면서 주어진 주소 패밀리의 포트를 생성할 수 있습니다.

  사용자는 이 클래스를 직접 인스턴스화해서는 안 되며, 대신 `free_tcp_port_factory`와 `free_udp_port_factory` 픽스처를 사용해야 합니다. 간단한 사용 사례에서는 대신 `free_tcp_port`와 `free_udp_port`를 사용할 수 있습니다.

  **property kind: SocketKind**
    포트 사용 가능 여부를 확인하기 위해 바인딩하는 데 사용되는 소켓 연결의 유형(예: [`SOCK_STREAM`](../python/library/socket.md#socket.SOCK_STREAM "(in Python v3.15)") 또는 [`SOCK_DGRAM`](../python/library/socket.md#socket.SOCK_DGRAM "(in Python v3.15)"))

**anyio.get_current_task()**
  현재 태스크를 반환합니다.

  **반환 형식:**
    [`TaskInfo`](#anyio.TaskInfo "anyio.TaskInfo")

  **반환:**
    현재 태스크의 표현

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

**anyio.get_running_tasks()**
  현재 이벤트 루프에서 실행 중인 태스크의 리스트를 반환합니다.

  **반환 형식:**
    [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")[[`TaskInfo`](#anyio.TaskInfo "anyio.TaskInfo")]

  **반환:**
    태스크 정보 객체의 리스트

  **예외 발생:**
    [**NoEventLoopError**](#anyio.NoEventLoopError "anyio.NoEventLoopError") – 현재 스레드에서 지원되는 비동기 이벤트 루프가 실행 중이지 않은 경우

**async anyio.wait_all_tasks_blocked()**
  다른 모든 태스크가 무언가를 기다리게 될 때까지 기다립니다.

  **반환 형식:**
    [`None`](../python/builtins/constants.md#None "(in Python v3.15)")

## 예외

**exception anyio.BrokenResourceError**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  외부 원인으로 인해 사용할 수 없게 된 리소스(예: 상대방의 연결이 끊어진 송신 스트림)를 사용하려고 할 때 발생합니다.

**exception anyio.BrokenWorkerInterpreter(*excinfo*)**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  서브인터프리터에서 예상치 못한 예외가 발생하면 [`run_sync()`](#anyio.to_interpreter.run_sync "anyio.to_interpreter.run_sync")가 발생시킵니다.

**exception anyio.BrokenWorkerProcess**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  워커 프로세스가 갑자기 종료되거나 달리 오동작하면 [`run_sync()`](#anyio.to_process.run_sync "anyio.to_process.run_sync")가 발생시킵니다.

**exception anyio.BusyResourceError(*action*)**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  두 태스크가 같은 리소스에서 동시에 읽거나 쓰려고 할 때 발생합니다.

**exception anyio.ClosedResourceError**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  닫힌 리소스를 사용하려고 할 때 발생합니다.

**exception anyio.ConnectionFailed**
  기반 클래스: [`OSError`](../python/builtins/exceptions.md#OSError "(in Python v3.15)")

  연결 시도가 실패할 때 발생합니다.

  참고

  이 클래스는 하위 호환성을 위해 [`OSError`](../python/builtins/exceptions.md#OSError "(in Python v3.15)")를 상속합니다.

**exception anyio.DelimiterNotFound(*max_bytes*)**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  구분자를 찾지 못한 채 최대 바이트 수를 읽으면 [`receive_until()`](#anyio.streams.buffered.BufferedByteReceiveStream.receive_until "anyio.streams.buffered.BufferedByteReceiveStream.receive_until") 중에 발생합니다.

**exception anyio.EndOfStream**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  다른 쪽 끝에서 닫힌 스트림에서 읽으려고 할 때 발생합니다.

**exception anyio.FutureAlreadyFinished**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  이미 완료된 [`Future`](#anyio.Future "anyio.Future")의 결과를 설정하거나 어웨이트하려고 할 때 발생합니다.

**exception anyio.FutureCancelled**
  기반 클래스: [`FutureFailed`](#anyio.FutureFailed "anyio.FutureFailed")

  취소된 [`Future`](#anyio.Future "anyio.Future")의 반환 값이나 예외에 접근하려고 할 때 발생합니다.

**exception anyio.FutureFailed**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  예외를 발생시킨 [`Future`](#anyio.Future "anyio.Future")를 어웨이트하거나 그 반환 값에 접근하려고 할 때 발생합니다.

**exception anyio.FutureNotFinished**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  아직 완료되지 않고 보류 중인 [`Future`](#anyio.Future "anyio.Future")의 반환 값이나 예외에 접근하려고 할 때 발생합니다.

**exception anyio.IncompleteRead**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  요청된 양의 바이트를 읽기 전에 연결이 닫히면 [`receive_exactly()`](#anyio.streams.buffered.BufferedByteReceiveStream.receive_exactly "anyio.streams.buffered.BufferedByteReceiveStream.receive_exactly")나 [`receive_until()`](#anyio.streams.buffered.BufferedByteReceiveStream.receive_until "anyio.streams.buffered.BufferedByteReceiveStream.receive_until") 중에 발생합니다.

**exception anyio.NoEventLoopError**
  기반 클래스: [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")

  현재 스레드에서 이벤트 루프가 실행 중이어야 하는 여러 함수가, 실행 중인 이벤트 루프가 없을 때 발생시킵니다.

  AnyIO 워커 스레드에서 호출하지 않고 `token`도 전달되지 않은 경우, [`from_thread.run()`](#anyio.from_thread.run "anyio.from_thread.run")과 [`from_thread.run_sync()`](#anyio.from_thread.run_sync "anyio.from_thread.run_sync")도 이를 발생시킵니다.

**exception anyio.RunFinishedError**
  기반 클래스: [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")

  명시적으로 전달된 토큰과 연결된 이벤트 루프가 이미 끝났으면 [`from_thread.run()`](#anyio.from_thread.run "anyio.from_thread.run")과 [`from_thread.run_sync()`](#anyio.from_thread.run_sync "anyio.from_thread.run_sync")가 발생시킵니다.

**exception anyio.TaskFailed**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  예외를 발생시킨 [`TaskHandle`](#anyio.TaskHandle "anyio.TaskHandle")을 어웨이트하거나 그 반환 값에 접근하려고 할 때 발생합니다.

**exception anyio.TaskCancelled**
  기반 클래스: [`TaskFailed`](#anyio.TaskFailed "anyio.TaskFailed")

  취소된 [`TaskHandle`](#anyio.TaskHandle "anyio.TaskHandle")을 어웨이트하거나 그 반환 값에 접근하려고 할 때 발생합니다.

**exception anyio.TaskNotFinished**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  아직 완료되지 않고 보류 중인 [`TaskHandle`](#anyio.TaskHandle "anyio.TaskHandle")의 반환 값이나 예외에 접근하려고 할 때 발생합니다.

**exception anyio.TypedAttributeLookupError**
  기반 클래스: [`LookupError`](../python/builtins/exceptions.md#LookupError "(in Python v3.15)")

  주어진 타입 지정 어트리뷰트를 찾을 수 없고 기본값이 주어지지 않았을 때 [`extra()`](#anyio.TypedAttributeProvider.extra "anyio.TypedAttributeProvider.extra")가 발생시킵니다.

**exception anyio.WouldBlock**
  기반 클래스: [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")

  `X()`가 블록될 경우 `X_nowait` 함수가 발생시킵니다.

## 동시성 유틸리티

**async anyio.amap(*func*, *args*)**
  여러 인자 값에 대해 주어진 코루틴 함수를 동시에 실행합니다.

  **매개변수:**
    - **func** ([`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")[[`T`], [`Coroutine`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), `R`]]) – 단일 인자를 받는 코루틴 함수
    - **args** ([`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")[`T`]) – `func`에 전달할 인자 값의 시퀀스

  **반환 형식:**
    [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")[`R`]

  **반환:**
    전달된 순서와 같은 순서의, 각 인자에 대한 태스크 결과

**anyio.as_completed(awaitables*)**
  태스크 그룹에서 어웨이터블 객체를 동시에 실행하고, 완료된 순서대로 끝난 태스크 핸들을 얻는 데 사용할 수 있는 이터레이터를 반환합니다.

  **매개변수:**
    **awaitables** ([`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")[`R`]) – 태스크로 실행할 어웨이터블 객체

  **반환 형식:**
    [`AsyncGenerator`](../python/library/collections.abc.md#collections.abc.AsyncGenerator "(in Python v3.15)")[[`MemoryObjectReceiveStream`](#anyio.streams.memory.MemoryObjectReceiveStream "anyio.streams.memory.MemoryObjectReceiveStream")[[`TaskHandle`](#anyio.TaskHandle "anyio.TaskHandle")[`R`]]]

  **반환:**
    태스크가 완료되는 대로 태스크 핸들을 순회하기 위한 MemoryObjectReceiveStream.

**async anyio.gather(coros*)**
  태스크 그룹에서 코루틴을 동시에 실행합니다. 결과 값의 순서는 전달된 코루틴의 순서에 해당합니다.

  **매개변수:**
    **coros** ([`Coroutine`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)")]) – 태스크로 실행할 코루틴 객체

  **반환 형식:**
    [`tuple`](../python/builtins/stdtypes.md#tuple "(in Python v3.15)")[[`Any`](../python/library/typing.md#typing.Any "(in Python v3.15)"), [`...`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")]

  **반환:**
    전달된 순서와 같은 순서의, 각 인자에 대한 태스크 결과
