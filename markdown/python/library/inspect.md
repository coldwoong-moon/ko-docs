<!-- 원문: https://docs.python.org/3.15/library/inspect.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `inspect` — 라이브 객체 검사

**소스 코드:** [Lib/inspect.py](https://github.com/python/cpython/tree/3.15/Lib/inspect.py)

---

`inspect` 모듈은 모듈, 클래스, 메서드, 함수, 트레이스백, 프레임 객체 및 코드 객체와 같은 라이브 객체에 대한 정보를 얻는 데 도움이 되는 몇 가지 유용한 함수를 제공합니다. 예를 들어, 클래스의 내용을 검사하거나, 메서드의 소스 코드를 꺼내오거나, 함수의 인자 리스트를 추출하고 포맷하거나, 자세한 트레이스백을 표시하는 데 필요한 모든 정보를 얻는 데 도움이 될 수 있습니다.

이 모듈은 4가지 종류의 주요 서비스를 제공합니다: 형 검사, 소스 코드 가져오기, 클래스와 함수 검사, 인터프리터 스택 검사.

## 형과 멤버

[`getmembers()`](#inspect.getmembers "inspect.getmembers") 함수는 클래스나 모듈과 같은 객체의 멤버를 검색합니다. 이름이 “is”로 시작하는 함수는 주로 `getmembers()`의 두 번째 인자로 쓰기에 편리하도록 제공됩니다. 또한 다음과 같은 특수 어트리뷰트를 언제 찾을 수 있는지 결정하는 데 도움이 됩니다 (모듈 어트리뷰트에 관해서는 [모듈 객체의 임포트 관련 어트리뷰트](../reference/datamodel.md#import-mod-attrs)를 참조하세요):

| 형 | 어트리뷰트 | 설명 |
| --- | --- | --- |
| 클래스 | __doc__ | 도큐멘테이션 문자열 |
|  | __name__ | 이 클래스가 정의된 이름 |
|  | __qualname__ | 정규화된 이름 |
|  | __module__ | 이 클래스가 정의된 모듈의 이름 |
|  | __type_params__ | 제네릭 클래스의 [형 매개변수](../reference/compound_stmts.md#type-params)를 담고 있는 튜플 |
| 메서드 | __doc__ | 도큐멘테이션 문자열 |
|  | __name__ | 이 메서드가 정의된 이름 |
|  | __qualname__ | 정규화된 이름 |
|  | __func__ | 메서드의 구현을 포함하는 함수 객체 |
|  | __self__ | 이 메서드가 연결된 인스턴스, 또는 `None` |
|  | __module__ | 이 메서드가 정의된 모듈의 이름 |
| 함수 | __doc__ | 도큐멘테이션 문자열 |
|  | __name__ | 이 함수가 정의된 이름 |
|  | __qualname__ | 정규화된 이름 |
|  | __code__ | 컴파일된 함수 [바이트 코드](../glossary.md#term-bytecode)를 포함하는 코드 객체 |
|  | __defaults__ | 위치나 키워드 매개 변수에 대한 기본값의 튜플 |
|  | __kwdefaults__ | 키워드 전용 매개 변수의 기본값 매핑 |
|  | __globals__ | 이 함수가 정의된 전역 이름 공간 |
|  | __builtins__ | 내장 이름 공간 |
|  | __annotations__ | 매개 변수 이름에서 어노테이션으로의 매핑; `"return"` 키는 반환 값 어노테이션을 위해 예약되어 있습니다. |
|  | __type_params__ | 제네릭 함수의 [형 매개변수](../reference/compound_stmts.md#type-params)를 담고 있는 튜플 |
|  | __module__ | 이 함수가 정의된 모듈의 이름 |
| 트레이스백 | tb_frame | 이 수준의 프레임 객체 |
|  | tb_lasti | 바이트 코드에서 마지막으로 시도한 명령의 인덱스 |
|  | tb_lineno | 파이썬 소스 코드의 현재 줄 번호 |
|  | tb_next | (이 수준에서 호출된) 다음 내부(inner) 트레이스백 객체 |
| 프레임 | f_back | 다음 외부(outer) 프레임 객체 (이 프레임의 호출자) |
|  | f_builtins | 이 프레임이 보는 내장 이름 공간 |
|  | f_code | 이 프레임에서 실행되는 코드 객체 |
|  | f_globals | 이 프레임이 보는 전역 이름 공간 |
|  | f_lasti | 바이트 코드에서 마지막으로 시도한 명령의 인덱스 |
|  | f_lineno | 파이썬 소스 코드의 현재 줄 번호 |
|  | f_locals | 이 프레임이 보는 지역 이름 공간 |
|  | f_generator | 이 프레임을 소유하는 제너레이터나 코루틴 객체를 반환하거나, 일반 함수의 프레임이면 `None`을 반환합니다 |
|  | f_trace | 이 프레임의 추적 함수(tracing function), 또는 `None` |
|  | f_trace_lines | 각 소스 줄에 대해 추적 이벤트가 트리거되는지를 나타냅니다 |
|  | f_trace_opcodes | 옵코드별 이벤트가 요청되는지를 나타냅니다 |
|  | clear() | 지역 변수에 대한 모든 참조를 지우는 데 사용됩니다 |
| 코드 | co_argcount | 인자 개수 (키워드 전용 인자, * 또는 ** 인자는 포함하지 않습니다) |
|  | co_code | 컴파일된 날 바이트 코드의 문자열 |
|  | co_cellvars | (포함하는 스코프가 참조하는) 셀 변수 이름의 튜플 |
|  | co_consts | 바이트 코드에서 사용되는 상수의 튜플 |
|  | co_filename | 이 코드 객체가 만들어진 파일의 이름 |
|  | co_firstlineno | 파이썬 소스 코드의 첫 줄 번호 |
|  | co_flags | `CO_*` 플래그의 비트맵, [여기](#inspect-module-co-flags)를 더 읽어보십시오 |
|  | co_freevars | (함수의 클로저를 통해 참조되는) 자유 변수(free variables) 이름의 튜플 |
|  | co_posonlyargcount | 위치 전용 인자의 개수 |
|  | co_kwonlyargcount | 키워드 전용 인자의 개수 (** 인자는 제외합니다) |
|  | co_name | 이 코드 객체가 정의된 이름 |
|  | co_qualname | 이 코드 객체가 정의된 완전히 정규화된 이름 |
|  | co_names | 인자와 함수 지역이 아닌 이름의 튜플 |
|  | co_nlocals | 지역 변수의 개수 |
|  | co_stacksize | 필요한 가상 기계 스택 공간 |
|  | co_varnames | 인자와 지역 변수 이름의 튜플 |
|  | co_lines() | 연속적인 바이트 코드 범위를 산출하는 이터레이터를 반환합니다 |
|  | co_positions() | 각 바이트 코드 명령어에 대한 소스 코드 위치의 이터레이터를 반환합니다 |
|  | replace() | 새 값을 갖는 코드 객체의 복사본을 반환합니다 |
| 제너레이터 | __name__ | 이름 |
|  | __qualname__ | 정규화된 이름 |
|  | gi_frame | 프레임 |
|  | gi_running | 제너레이터가 실행 중입니까? |
|  | gi_suspended | 제너레이터가 일시 중단되었습니까? |
|  | gi_code | 코드 |
|  | gi_yieldfrom | `yield from`에 의해 이터레이트 중인 객체, 또는 `None` |
|  | gi_state | 제너레이터의 상태, `GEN_CREATED`, `GEN_RUNNING`, `GEN_SUSPENDED`, `GEN_CLOSED` 중 하나 |
| 비동기 제너레이터 | __name__ | 이름 |
|  | __qualname__ | 정규화된 이름 |
|  | ag_await | 어웨이트 중인 객체, 또는 `None` |
|  | ag_frame | 프레임 |
|  | ag_running | 제너레이터가 실행 중입니까? |
|  | ag_suspended | 제너레이터가 일시 중단되었습니까? |
|  | ag_code | 코드 |
|  | ag_state | 비동기 제너레이터의 상태, `AGEN_CREATED`, `AGEN_RUNNING`, `AGEN_SUSPENDED`, `AGEN_CLOSED` 중 하나 |
| 코루틴 | __name__ | 이름 |
|  | __qualname__ | 정규화된 이름 |
|  | cr_await | 어웨이트 중인 객체, 또는 `None` |
|  | cr_frame | 프레임 |
|  | cr_running | 코루틴이 실행 중입니까? |
|  | cr_suspended | 코루틴이 일시 중단되었습니까? |
|  | cr_code | 코드 |
|  | cr_origin | 코루틴이 생성된 곳, 또는 `None`. [`sys.set_coroutine_origin_tracking_depth()`](sys.md#sys.set_coroutine_origin_tracking_depth "sys.set_coroutine_origin_tracking_depth")를 참조하세요 |
|  | cr_state | 코루틴의 상태, `CORO_CREATED`, `CORO_RUNNING`, `CORO_SUSPENDED`, `CORO_CLOSED` 중 하나 |
| 내장 | __doc__ | 도큐멘테이션 문자열 |
|  | __name__ | 이 함수나 메서드의 원래 이름 |
|  | __qualname__ | 정규화된 이름 |
|  | __self__ | 메서드가 연결된 인스턴스, 또는 함수가 정의된 모듈 객체, 또는 `None` |

버전 3.5에서 변경: `__qualname__`과 `gi_yieldfrom` 어트리뷰트를 제너레이터에 추가합니다.

제너레이터의 `__name__` 어트리뷰트는 이제 코드 이름 대신 함수 이름에서 설정되며, 이제 수정할 수 있습니다.

버전 3.7에서 변경: 코루틴에 `cr_origin` 어트리뷰트를 추가합니다.

버전 3.10에서 변경: 함수에 `__builtins__` 어트리뷰트를 추가합니다.

버전 3.11에서 변경: 제너레이터에 `gi_suspended` 어트리뷰트가 추가되었습니다.

버전 3.11에서 변경: 코루틴에 `cr_suspended` 어트리뷰트가 추가되었습니다.

버전 3.12에서 변경: 비동기 제너레이터에 `ag_suspended` 어트리뷰트가 추가되었습니다.

버전 3.14에서 변경: 프레임에 `f_generator` 어트리뷰트가 추가되었습니다.

버전 3.15에서 변경: 제너레이터에 `gi_state` 어트리뷰트, 코루틴에 `cr_state` 어트리뷰트, 비동기 제너레이터에 `ag_state` 어트리뷰트가 추가되었습니다.

**inspect.getmembers(*object*[, *predicate*])**
  이름으로 정렬된 `(name, value)` 쌍의 리스트로 객체(object)의 모든 멤버를 반환합니다. 각 멤버의 `value` 객체로 호출될 선택적 *predicate* 인자가 제공되면, predicate가 참값을 반환하는 멤버만 포함됩니다.

  참고

  [`getmembers()`](#inspect.getmembers "inspect.getmembers")는 인자가 클래스이고 해당 클래스 어트리뷰트가 메타 클래스의 사용자 정의 [`__dir__()`](../reference/datamodel.md#object.__dir__ "object.__dir__")에서 나열될 때만 메타 클래스에 정의된 클래스 어트리뷰트를 반환합니다.

**inspect.getmembers_static(*object*[, *predicate*])**
  디스크립터 프로토콜, __getattr__ 또는 __getattribute__를 통한 동적 조회를 트리거하지 않고, 객체의 모든 멤버를 이름으로 정렬된 `(name, value)` 쌍의 리스트로 반환합니다. 선택적으로, 주어진 술어를 만족하는 멤버만 반환합니다.

  참고

  [`getmembers_static()`](#inspect.getmembers_static "inspect.getmembers_static")은 getmembers 가 가져올 수 있는 모든 멤버를 조회하지 못할 수 있으며 (가령 동적으로 만들어진 어트리뷰트), getmembers 가 가져올 수 없는 멤버를 찾을 수 있습니다 (가령 AttributeError를 발생시키는 디스크립터). 어떤 경우에는 인스턴스 멤버 대신 디스크립터 객체를 반환할 수도 있습니다.

  버전 3.11에 추가.

**inspect.getmodulename(*path*)**
  감싸고 있는 패키지 이름 없이, 파일 경로(*path*)가 가리키는 모듈의 이름을 반환합니다. 파일 확장자는 [`importlib.machinery.all_suffixes()`](importlib.md#importlib.machinery.all_suffixes "importlib.machinery.all_suffixes")의 모든 항목에 대해 점검됩니다. 일치하면, 확장명이 제거된 최종 경로 구성 요소가 반환됩니다. 그렇지 않으면, `None`이 반환됩니다.

  이 함수는 *오직* 실제 파이썬 모듈로 의미 있는 이름만 반환합니다. 잠재적으로 파이썬 패키지를 가리키는 경로는 여전히 `None`을 반환합니다.

  버전 3.3에서 변경: 이 함수는 [`importlib`](importlib.md#module-importlib "importlib: The implementation of the import machinery.")에 직접 기반합니다.

**inspect.ismodule(*object*)**
  객체가 모듈이면 `True`를 반환합니다.

**inspect.isclass(*object*)**
  객체가 (내장이거나 파이썬 코드로 만든) 클래스이면 `True`를 반환합니다.

  이 함수는 `list[int]`와 같은 클래스의 [제네릭 에일리어스](../builtins/stdtypes.md#types-genericalias)에 대해서는 `False`를 반환합니다.

**inspect.ismethod(*object*)**
  객체가 파이썬으로 작성된 연결된(bound) 메서드면 `True`를 반환합니다.

  참고

  예를 들어, 다음과 같은 클래스가 있다고 합시다:

  ```python
  >>> class Greeter:
  ...     def say_hello(self):
  ...         print('hello!')
  ```

  연결된 메서드(*인스턴스 메서드*라고도 합니다)는 `Greeter` 클래스의 인스턴스를 통해 `say_hello`(`Greeter` 이름 공간에 정의된 [함수](../glossary.md#term-function))에 액세스할 때 만들어집니다:

  ```python
  >>> instance = Greeter()

  >>> instance.say_hello
  <bound method Greeter.say_hello of <__main__.Greeter object ...>>
  >>> ismethod(instance.say_hello)
  True
  >>> isfunction(instance.say_hello)
  False
  ```

  `Greeter` 클래스를 통해 `say_hello`에 액세스하면 함수 자체가 반환됩니다. 이 함수에 대해, [`ismethod()`](#inspect.ismethod "inspect.ismethod")는 `False`를 반환하지만, [`isfunction()`](#inspect.isfunction "inspect.isfunction")은 `True`를 반환합니다:

  ```python
  >>> Greeter.say_hello
  <function Greeter.say_hello at 0x7f7503854a90>
  >>> ismethod(Greeter.say_hello)
  False
  >>> isfunction(Greeter.say_hello)
  True
  ```

  자세한 내용은 [메서드](../builtins/stdtypes.md#typesmethods)를 참조하세요.

**inspect.isfunction(*object*)**
  객체가 파이썬 함수이면 `True`를 반환합니다. [람다](../glossary.md#term-lambda) 표현식으로 만든 함수를 포함합니다.

  예는 [`ismethod()`](#inspect.ismethod "inspect.ismethod")의 노트를 참조하세요.

**inspect.ispackage(*object*)**
  객체가 [패키지](../glossary.md#term-package)이면 `True`를 반환합니다.

  버전 3.14에 추가.

**inspect.isgeneratorfunction(*object*)**
  객체가 파이썬 제너레이터 함수이면 `True`를 반환합니다.

  파이썬 제너레이터 함수에서 만들어진 연결된 메서드에 대해서도 `True`를 반환합니다 (자세한 정보는 [메서드](../builtins/stdtypes.md#typesmethods)를 참조하세요).

  버전 3.8에서 변경: 래핑 된 함수가 파이썬 제너레이터 함수일 때 [`functools.partial()`](functools.md#functools.partial "functools.partial")로 래핑 된 함수는 이제 `True`를 반환합니다.

  버전 3.10.6에서 변경: [덕 타이핑된](../glossary.md#term-duck-typing) 함수류 객체는 이제 코드 객체에 [`CO_GENERATOR`](#inspect.CO_GENERATOR "inspect.CO_GENERATOR") 플래그가 있으면 `True`를 반환합니다.

  버전 3.13에서 변경: 래핑 된 함수가 파이썬 제너레이터 함수일 때 [`functools.partialmethod()`](functools.md#functools.partialmethod "functools.partialmethod")로 래핑 된 함수는 이제 `True`를 반환합니다.

**inspect.isgenerator(*object*)**
  객체가 제너레이터이면 `True`를 반환합니다.

**inspect.iscoroutinefunction(*object*)**
  객체가 [코루틴 함수](../glossary.md#term-coroutine-function) ([`async def`](../reference/compound_stmts.md#async-def) 문법으로 정의된 함수), 코루틴 함수를 감싸는 [`functools.partial()`](functools.md#functools.partial "functools.partial") 또는 [`markcoroutinefunction()`](#inspect.markcoroutinefunction "inspect.markcoroutinefunction")으로 표시된 동기 함수이면 `True`를 반환합니다.

  버전 3.5에 추가.

  버전 3.8에서 변경: 래핑 된 함수가 [코루틴 함수](../glossary.md#term-coroutine-function)일 때 [`functools.partial()`](functools.md#functools.partial "functools.partial")로 래핑 된 함수는 이제 `True`를 반환합니다.

  버전 3.10.6에서 변경: [덕 타이핑된](../glossary.md#term-duck-typing) 함수류 객체는 이제 코드 객체에 [`CO_COROUTINE`](#inspect.CO_COROUTINE "inspect.CO_COROUTINE") 플래그가 있으면 `True`를 반환합니다.

  버전 3.12에서 변경: [`markcoroutinefunction()`](#inspect.markcoroutinefunction "inspect.markcoroutinefunction")으로 표시된 동기 함수는 이제 `True`를 반환합니다.

  버전 3.13에서 변경: 래핑 된 함수가 [코루틴 함수](../glossary.md#term-coroutine-function)일 때 [`functools.partialmethod()`](functools.md#functools.partialmethod "functools.partialmethod")로 래핑 된 함수는 이제 `True`를 반환합니다.

**inspect.markcoroutinefunction(*func*)**
  [`iscoroutinefunction()`](#inspect.iscoroutinefunction "inspect.iscoroutinefunction")으로 감지되지 않을 콜러블을 [코루틴 함수](../glossary.md#term-coroutine-function)로 표시하는 데코레이터.

  이는 [코루틴](../glossary.md#term-coroutine)을 반환하는 동기 함수가 [`iscoroutinefunction()`](#inspect.iscoroutinefunction "inspect.iscoroutinefunction")을 요구하는 API에 전달되는 경우에 유용할 수 있습니다.

  가능하면, [`async def`](../reference/compound_stmts.md#async-def) 함수를 사용하는 것이 바람직합니다. 함수를 호출하고 [`iscoroutine()`](#inspect.iscoroutine "inspect.iscoroutine")으로 반환 값을 검사하는 것도 괜찮습니다.

  버전 3.12에 추가.

**inspect.iscoroutine(*object*)**
  객체가 [`async def`](../reference/compound_stmts.md#async-def) 함수가 만든 [코루틴](../glossary.md#term-coroutine)이면 `True`를 반환합니다.

  버전 3.5에 추가.

**inspect.isawaitable(*object*)**
  [`await`](../reference/expressions.md#await) 표현식에서 객체를 사용할 수 있으면 `True`를 반환합니다.

  제너레이터 기반 코루틴을 일반 제너레이터와 구별하는 데 사용할 수도 있습니다:

  ```python
  import types

  def gen():
      yield
  @types.coroutine
  def gen_coro():
      yield

  assert not isawaitable(gen())
  assert isawaitable(gen_coro())
  ```

  버전 3.5에 추가.

**inspect.isasyncgenfunction(*object*)**
  객체가 [비동기 제너레이터](../glossary.md#term-asynchronous-generator) 함수이면 `True`를 반환합니다, 예를 들면:

  ```pycon
  >>> async def agen():
  ...     yield 1
  ...
  >>> inspect.isasyncgenfunction(agen)
  True
  ```

  버전 3.6에 추가.

  버전 3.8에서 변경: 래핑 된 함수가 [비동기 제너레이터](../glossary.md#term-asynchronous-generator) 함수일 때 [`functools.partial()`](functools.md#functools.partial "functools.partial")로 래핑 된 함수는 이제 `True`를 반환합니다.

  버전 3.10.6에서 변경: [덕 타이핑된](../glossary.md#term-duck-typing) 함수류 객체는 이제 코드 객체에 [`CO_ASYNC_GENERATOR`](#inspect.CO_ASYNC_GENERATOR "inspect.CO_ASYNC_GENERATOR") 플래그가 있으면 `True`를 반환합니다.

  버전 3.13에서 변경: 래핑된 함수가 [비동기 제너레이터](../glossary.md#term-asynchronous-generator) 함수이면, [`functools.partialmethod()`](functools.md#functools.partialmethod "functools.partialmethod")로 래핑된 함수는 이제 `True`를 반환합니다.

**inspect.isasyncgen(*object*)**
  객체가 [asynchronous generator](../glossary.md#term-asynchronous-generator) 함수가 만든 [비동기 제너레이터 이터레이터](../glossary.md#term-asynchronous-generator-iterator)이면 `True`를 반환합니다.

  버전 3.6에 추가.

**inspect.istraceback(*object*)**
  객체가 트레이스백이면 `True`를 반환합니다.

**inspect.isframe(*object*)**
  객체가 프레임이면 `True`를 반환합니다.

**inspect.iscode(*object*)**
  객체가 코드이면 `True`를 반환합니다.

**inspect.isbuiltin(*object*)**
  객체가 내장 함수나 연결된(bound) 내장 메서드이면 `True`를 반환합니다.

**inspect.ismethodwrapper(*object*)**
  객체의 형이 [`MethodWrapperType`](types.md#types.MethodWrapperType "types.MethodWrapperType")이면 `True`를 반환합니다.

  이들은 [`__str__()`](../reference/datamodel.md#object.__str__ "object.__str__"), [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__"), [`__repr__()`](../reference/datamodel.md#object.__repr__ "object.__repr__")와 같은 [`MethodWrapperType`](types.md#types.MethodWrapperType "types.MethodWrapperType")의 인스턴스입니다.

  버전 3.11에 추가.

**inspect.isroutine(*object*)**
  객체가 사용자 정의이거나 내장 함수나 메서드이면 `True`를 반환합니다.

**inspect.isabstract(*object*)**
  객체가 추상 베이스 클래스이면 `True`를 반환합니다.

**inspect.ismethoddescriptor(*object*)**
  객체가 메서드 디스크립터이면 `True`를 반환하지만, [`isclass()`](#inspect.isclass "inspect.isclass"), [`ismethod()`](#inspect.ismethod "inspect.ismethod") 또는 [`isfunction()`](#inspect.isfunction "inspect.isfunction")이 참이면 그렇지 않습니다.

  예를 들어, 이것은 `int.__add__`에 대해서 참입니다. 이 테스트를 통과한 객체에는 [`__get__()`](../reference/datamodel.md#object.__get__ "object.__get__") 메서드가 있지만 [`__set__()`](../reference/datamodel.md#object.__set__ "object.__set__") 메서드나 [`__delete__()`](../reference/datamodel.md#object.__delete__ "object.__delete__") 메서드는 없습니다. 하지만 그 외의 어트리뷰트 집합은 달라집니다. [`__name__`](../builtins/stdtypes.md#definition.__name__ "definition.__name__") 어트리뷰트는 보통 존재하고, [`__doc__`](../builtins/stdtypes.md#definition.__doc__ "definition.__doc__")도 종종 그렇습니다.

  다른 검사(`isclass()`, `ismethod()` 또는 `isfunction()`) 중 하나도 통과하는 메서드 디스크립터에 대해 이 함수는 `False`를 반환합니다. 단지 다른 검사가 더 많은 것을 약속하기 때문입니다. 예를 들어, 객체가 [`ismethod()`](#inspect.ismethod "inspect.ismethod")를 통과하면 [`__func__`](../reference/datamodel.md#method.__func__ "method.__func__") 어트리뷰트가 있다고 기대할 수 있습니다.

  버전 3.13에서 변경: 이 함수는 [`__get__()`](../reference/datamodel.md#object.__get__ "object.__get__")과 [`__delete__()`](../reference/datamodel.md#object.__delete__ "object.__delete__")가 있지만 [`__set__()`](../reference/datamodel.md#object.__set__ "object.__set__")은 없는 객체를 더는 메서드 디스크립터로 잘못 보고하지 않습니다 (이러한 객체는 메서드 디스크립터가 아니라 데이터 디스크립터입니다).

**inspect.isdatadescriptor(*object*)**
  객체가 데이터 디스크립터이면 `True`를 반환하지만, [`isclass()`](#inspect.isclass "inspect.isclass"), [`ismethod()`](#inspect.ismethod "inspect.ismethod") 또는 [`isfunction()`](#inspect.isfunction "inspect.isfunction")이 참이면 그렇지 않습니다.

  데이터 디스크립터에는 항상 [`__set__()`](../reference/datamodel.md#object.__set__ "object.__set__") 메서드 및/또는 [`__delete__()`](../reference/datamodel.md#object.__delete__ "object.__delete__") 메서드가 있습니다. 선택적으로, [`__get__()`](../reference/datamodel.md#object.__get__ "object.__get__") 메서드도 있을 수 있습니다.

  데이터 디스크립터의 예는 [`프로퍼티`](../builtins/functions.md#property "property"), getset 및 멤버 디스크립터입니다. 뒤의 두 가지(C 확장 모듈에서만 정의됩니다)에 대해서는 더 구체적인 검사를 사용할 수 있습니다. 각각 [`isgetsetdescriptor()`](#inspect.isgetsetdescriptor "inspect.isgetsetdescriptor")와 [`ismemberdescriptor()`](#inspect.ismemberdescriptor "inspect.ismemberdescriptor")입니다.

  데이터 디스크립터에는 (프로퍼티, getset 및 멤버 디스크립터처럼) [`__name__`](../builtins/stdtypes.md#definition.__name__ "definition.__name__")과 `__doc__` 어트리뷰트도 있을 수 있지만, 일반적으로 반드시 그런 것은 아닙니다.

  버전 3.8에서 변경: 이 함수는 이제 [`__set__()`](../reference/datamodel.md#object.__set__ "object.__set__") 메서드만 있는 객체를 데이터 디스크립터로 보고합니다 (이를 위해 [`__get__()`](../reference/datamodel.md#object.__get__ "object.__get__")이 더는 필요하지 않습니다). 또한, [`__delete__()`](../reference/datamodel.md#object.__delete__ "object.__delete__")가 있지만 `__set__()`은 없는 객체도 이제 데이터 디스크립터로 올바르게 인식되는데, 이전에는 그렇지 않았습니다.

**inspect.isgetsetdescriptor(*object*)**
  객체가 getset 디스크립터이면 `True`를 반환합니다.

  getset은 [`PyGetSetDef`](https://docs.python.org/3.15/c-api/structures.html#c.PyGetSetDef "PyGetSetDef") 구조체를 통해 확장 모듈에서 정의된 어트리뷰트입니다. 이러한 형이 없는 파이썬 구현에서, 이 메서드는 항상 `False`를 반환합니다.

**inspect.ismemberdescriptor(*object*)**
  객체가 멤버 디스크립터이면 `True`를 반환합니다.

  멤버 디스크립터는 [`PyMemberDef`](https://docs.python.org/3.15/c-api/structures.html#c.PyMemberDef "PyMemberDef") 구조체를 통해 확장 모듈에서 정의된 어트리뷰트입니다. 이러한 형이 없는 파이썬 구현에서, 이 메서드는 항상 `False`를 반환합니다.

## 소스 코드 가져오기

**inspect.getdoc(*object*, *, *inherit_class_doc=True*, *fallback_to_class_doc=True*)**
  [`cleandoc()`](#inspect.cleandoc "inspect.cleandoc")으로 정리된, 객체의 문서화 문자열을 가져옵니다. 객체의 문서화 문자열이 제공되지 않으면:

  - 객체가 클래스이고 *inherit_class_doc*이 참(기본값)이면, 상속 계층에서 문서화 문자열을 가져옵니다.
  - 객체가 메서드, 프로퍼티 또는 디스크립터이면, 상속 계층에서 문서화 문자열을 가져옵니다.
  - 그렇지 않으면, *fallback_to_class_doc*이 참(기본값)일 때, 객체의 클래스에서 문서화 문자열을 가져옵니다.

  문서화 문자열이 유효하지 않거나 없으면 `None`을 반환합니다.

  버전 3.5에서 변경: 이제 재정의되지 않으면 독스트링이 상속됩니다.

  버전 3.15에서 변경: 매개변수 *inherit_class_doc*과 *fallback_to_class_doc*이 추가되었습니다.

  [`cached_property`](functools.md#functools.cached_property "functools.cached_property") 객체의 문서화 문자열은 이제 재정의되지 않으면 상속됩니다.

**inspect.getcomments(*object*)**
  객체의 소스 코드 바로 앞(클래스, 함수 또는 메서드일 때)이나 파이썬 소스 파일의 최상단 (객체가 모듈일 때) 주석 줄들을 단일 문자열로 반환합니다. 객체의 소스 코드를 사용할 수 없으면, `None`을 반환합니다. 객체가 C나 대화식 셸에서 정의될 때 이런 일이 일어날 수 있습니다.

**inspect.getfile(*object*)**
  객체가 정의된 (텍스트 또는 바이너리) 파일의 이름을 반환합니다. 소스 코드를 가져올 수 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 객체가 내장 모듈, 클래스 또는 함수이면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")로 실패합니다.

**inspect.getmodule(*object*)**
  객체가 정의된 모듈을 추측합니다. 모듈이 결정될 수 없으면 `None`을 반환합니다.

**inspect.getsourcefile(*object*)**
  객체가 정의된 파이썬 소스 파일의 이름을 반환하거나, 소스를 얻을 방법을 찾을 수 없으면 `None`을 반환합니다. 소스 코드를 가져올 수 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 객체가 내장 모듈, 클래스 또는 함수이면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")로 실패합니다.

**inspect.getsourcelines(*object*)**
  객체의 소스 줄의 리스트와 시작 줄 번호를 반환합니다. 인자는 모듈, 클래스, 메서드, 함수, 트레이스백, 프레임 또는 코드 객체일 수 있습니다. 소스 코드는 객체에 해당하는 줄 리스트로 반환되며 줄 번호는 원본 소스 파일에서 첫 번째 코드 줄이 발견되는 위치를 나타냅니다. 소스 코드를 가져올 수 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 객체가 내장 모듈, 클래스 또는 함수면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  버전 3.3에서 변경: [`IOError`](../builtins/exceptions.md#IOError "IOError") 대신 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 이제 IOError는 OSError의 별칭입니다.

**inspect.getsource(*object*)**
  객체의 소스 코드 텍스트를 반환합니다. 인자는 모듈, 클래스, 메서드, 함수, 트레이스백, 프레임 또는 코드 객체일 수 있습니다. 소스 코드는 단일 문자열로 반환됩니다. 소스 코드를 가져올 수 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 객체가 내장 모듈, 클래스 또는 함수면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  버전 3.3에서 변경: [`IOError`](../builtins/exceptions.md#IOError "IOError") 대신 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 이제 IOError는 OSError의 별칭입니다.

**inspect.cleandoc(*doc*)**
  코드 블록과 일치하도록 들여쓰기 된 독스트링에서 들여쓰기를 정리합니다.

  모든 선행 공백이 첫 번째 줄에서 제거됩니다. 두 번째 줄부터 균일하게 제거할 수 있는 선행 공백이 제거됩니다. 시작과 끝의 빈 줄은 그다음에 제거됩니다. 또한, 모든 탭이 스페이스로 확장됩니다.

## Signature 객체로 콜러블 검사하기

버전 3.3에 추가.

[`Signature`](#inspect.Signature "inspect.Signature") 객체는 콜러블 객체의 호출 서명과 반환 값 어노테이션을 나타냅니다. `Signature` 객체를 가져오려면, `signature()` 함수를 사용하십시오.

**inspect.signature(*callable*, *, *follow_wrapped=True*, *globals=None*, *locals=None*, *eval_str=False*, *annotation_format=Format.VALUE*)**
  주어진 *callable*에 대한 [`Signature`](#inspect.Signature "inspect.Signature") 객체를 반환합니다:

  ```pycon
  >>> from inspect import signature
  >>> def foo(a, *, b:int, **kwargs):
  ...     pass

  >>> sig = signature(foo)

  >>> str(sig)
  '(a, *, b: int, **kwargs)'

  >>> str(sig.parameters['b'])
  'b: int'

  >>> sig.parameters['b'].annotation
  <class 'int'>
  ```

  일반 함수와 클래스에서 [`functools.partial()`](functools.md#functools.partial "functools.partial") 객체에 이르기까지 광범위한 파이썬 콜러블을 받아들입니다.

  어노테이션 중 일부가 문자열이면 (예를 들어, `from __future__ import annotations`가 사용되었기 때문에), [`signature()`](#inspect.signature "inspect.signature")는 [`annotationlib.get_annotations()`](annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")를 사용하여 어노테이션의 문자열화를 자동으로 되돌리려고 시도합니다. 어노테이션을 해석할 때 *globals*, *locals*, *eval_str* 매개변수가 `annotationlib.get_annotations()`에 전달됩니다. 이 매개변수를 사용하는 방법에 대한 지침은 `annotationlib.get_annotations()`의 설명서를 참조하세요. [`annotationlib.Format`](annotationlib.md#annotationlib.Format "annotationlib.Format") 열거형의 멤버를 *annotation_format* 매개변수에 전달하여 반환되는 어노테이션의 형식을 제어할 수 있습니다. 예를 들어, 어노테이션을 문자열 형식으로 반환하려면 `annotation_format=annotationlib.Format.STRING`을 사용하세요.

  서명을 제공할 수 없으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를, 해당 유형의 객체가 지원되지 않으면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다. 또한, 어노테이션이 문자열화되어 있고 *eval_str*이 거짓이 아니면, [`annotationlib.get_annotations()`](annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")에서 어노테이션의 문자열화를 되돌리기 위한 `eval()` 호출이 잠재적으로 모든 종류의 예외를 발생시킬 수 있습니다.

  함수 서명에서 슬래시(/)는 그 앞의 매개변수가 위치 전용임을 나타냅니다. 자세한 정보는 [위치 전용 매개변수에 관한 FAQ 항목](../faq/programming.md#faq-positional-only-arguments)을 참조하세요.

  버전 3.5에서 변경: *follow_wrapped* 매개 변수를 추가했습니다. 구체적으로 *callable*의 서명을 가져오려면 `False`를 전달하십시오 (데코레이트 된 콜러블의 래핑을 풀기 위해 `callable.__wrapped__`를 사용하지 않게 됩니다).

  버전 3.10에서 변경: *globals*, *locals* 및 *eval_str* 매개변수가 추가되었습니다.

  버전 3.14에서 변경: *annotation_format* 매개변수가 추가되었습니다.

  참고

  특정 파이썬 구현에서 일부 콜러블은 검사할 수 없습니다. 예를 들어, CPython에서, C로 정의된 일부 내장 함수는 인자에 대한 메타 데이터를 제공하지 않습니다.

  전달된 객체에 `__signature__` 어트리뷰트가 있으면, 이를 사용하여 서명을 만들 수 있습니다. 정확한 의미론은 구현 세부 사항이며 예고 없이 변경될 수 있습니다. 현재 의미론은 소스 코드를 참고하세요.

**class inspect.Signature(*parameters=None*, *, *return_annotation=Signature.empty*)**
  `Signature` 객체는 함수의 호출 서명과 반환 값 어노테이션을 나타냅니다. 함수가 받아들이는 각 매개 변수에 대해 [`parameters`](#inspect.Signature.parameters "inspect.Signature.parameters") 컬렉션에 [`Parameter`](#inspect.Parameter "inspect.Parameter") 객체를 저장합니다.

  선택적 *parameters* 인자는 [`Parameter`](#inspect.Parameter "inspect.Parameter") 객체의 시퀀스이며, 중복된 이름을 가진 매개 변수가 없는지, 매개 변수가 올바른 순서인지 (즉, 위치 전용이 먼저 온 후, 위치-키워드가 그다음에 오는지), 기본값이 있는 매개 변수가 그렇지 않은 매개 변수 뒤에 오는지 검사합니다.

  선택적 *return_annotation* 인자는 임의의 파이썬 객체일 수 있습니다. 콜러블의 “반환 값” 어노테이션을 나타냅니다.

  `Signature` 객체는 *불변(immutable)*입니다. 수정된 사본을 만들려면 [`Signature.replace()`](#inspect.Signature.replace "inspect.Signature.replace")나 [`copy.replace()`](copy.md#copy.replace "copy.replace")를 사용하십시오.

  버전 3.5에서 변경: `Signature` 객체는 이제 피클 가능하고 [해시 가능](../glossary.md#term-hashable)합니다.

  **empty**
    반환 값 어노테이션이 없음을 지정하는 특수 클래스 수준 마커입니다.

  **parameters**
    매개 변수 이름에서 해당 [`Parameter`](#inspect.Parameter "inspect.Parameter") 객체로의 순서 있는 매핑. 키워드 전용 매개 변수를 포함하여, 매개 변수는 엄격한 정의 순서대로 나타납니다.

    버전 3.7에서 변경: 실제로 파이썬 3에서 항상 유지되었습니다만, 파이썬은 버전 3.7부터 키워드 전용 매개 변수의 선언 순서를 유지한다는 것을 명시적으로 보장합니다.

  **return_annotation**
    콜러블의 “반환 값” 어노테이션. 콜러블에 “반환 값” 어노테이션이 없으면, 이 어트리뷰트는 [`Signature.empty`](#inspect.Signature.empty "inspect.Signature.empty")로 설정됩니다.

  **bind(args*, *kwargs*)**
    위치와 키워드 인자에서 매개 변수로의 매핑을 만듭니다. `*args`와 `**kwargs`가 서명과 일치하면 [`BoundArguments`](#inspect.BoundArguments "inspect.BoundArguments")를 반환하고, 그렇지 않으면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다.

  **bind_partial(args*, *kwargs*)**
    [`Signature.bind()`](#inspect.Signature.bind "inspect.Signature.bind")와 같은 방식으로 작동하지만, 일부 필수 인자를 생략 할 수 있습니다 ([`functools.partial()`](functools.md#functools.partial "functools.partial") 동작을 흉내 냅니다). [`BoundArguments`](#inspect.BoundArguments "inspect.BoundArguments")를 반환하거나, 전달된 인자가 서명과 일치하지 않으면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다.

  **replace([, parameters][, return_annotation]*)**
    [`replace()`](#inspect.Signature.replace "inspect.Signature.replace")가 호출된 인스턴스를 기반으로 새 [`Signature`](#inspect.Signature "inspect.Signature") 인스턴스를 만듭니다. 다른 *parameters*나 *return_annotation* 또는 둘 모두를 전달하여 기반 서명의 해당 속성을 재정의할 수 있습니다. 복사된 `Signature`에서 `return_annotation`을 제거하려면, [`Signature.empty`](#inspect.Signature.empty "inspect.Signature.empty")를 전달하십시오.

    ```pycon
    >>> def test(a, b):
    ...     pass
    ...
    >>> sig = signature(test)
    >>> new_sig = sig.replace(return_annotation="new return anno")
    >>> str(new_sig)
    "(a, b) -> 'new return anno'"
    ```

    [`Signature`](#inspect.Signature "inspect.Signature") 객체는 제네릭 함수 [`copy.replace()`](copy.md#copy.replace "copy.replace")에서도 지원됩니다.

  **format(*, *max_width=None*, *quote_annotation_strings=True*)**
    [`Signature`](#inspect.Signature "inspect.Signature") 객체의 문자열 표현을 만듭니다.

    *max_width*가 전달되면, 이 메서드는 서명을 최대 *max_width* 문자의 줄에 맞추려고 시도합니다. 서명이 *max_width*보다 길면, 모든 매개변수가 별도의 줄에 놓입니다.

    *quote_annotation_strings*가 False이면, 서명의 [어노테이션](../glossary.md#term-annotation)이 문자열일 때 여는 따옴표와 닫는 따옴표 없이 표시됩니다. 이는 서명이 [`STRING`](annotationlib.md#annotationlib.Format.STRING "annotationlib.Format.STRING") 형식으로 만들어졌거나 `from __future__ import annotations`가 사용된 경우에 유용합니다.

    버전 3.13에 추가.

    버전 3.14에서 변경: *unquote_annotations* 매개변수가 추가되었습니다.

  **classmethod from_callable(*obj*, *, *follow_wrapped=True*, *globals=None*, *locals=None*, *eval_str=False*)**
    주어진 콜러블 *obj*에 대한 [`Signature`](#inspect.Signature "inspect.Signature") (또는 그 서브 클래스) 객체를 반환합니다:

    이 메서드는 [`Signature`](#inspect.Signature "inspect.Signature")의 서브 클래싱을 단순화합니다:

    ```python
    class MySignature(Signature):
        pass
    sig = MySignature.from_callable(sum)
    assert isinstance(sig, MySignature)
    ```

    그 외의 동작은 [`signature()`](#inspect.signature "inspect.signature")의 동작과 같습니다.

    버전 3.5에 추가.

    버전 3.10에서 변경: *globals*, *locals* 및 *eval_str* 매개변수가 추가되었습니다.

**class inspect.Parameter(*name*, *kind*, *, *default=Parameter.empty*, *annotation=Parameter.empty*)**
  `Parameter` 객체는 *불변(immutable)*입니다. `Parameter` 객체를 수정하는 대신, 수정된 사본을 만들려면 [`Parameter.replace()`](#inspect.Parameter.replace "inspect.Parameter.replace")나 [`copy.replace()`](copy.md#copy.replace "copy.replace")를 사용하십시오.

  버전 3.5에서 변경: Parameter 객체는 이제 피클 가능하고 [해시 가능](../glossary.md#term-hashable)합니다.

  **empty**
    기본값과 어노테이션이 없음을 지정하는 특수 클래스 수준 마커.

  **name**
    문자열로 표현한 매개 변수의 이름. 이름은 유효한 파이썬 식별자여야 합니다.

    CPython은 컴프리헨션과 제너레이터 표현식을 구현하는 데 사용되는 코드 객체에서 `.0` 형식의 묵시적 매개 변수 이름을 생성합니다.

    버전 3.6에서 변경: 이 매개 변수 이름은 이제 이 모듈에서 `implicit0`과 같은 이름으로 노출됩니다.

  **default**
    매개 변수의 기본값. 매개 변수에 기본값이 없으면, 이 어트리뷰트는 [`Parameter.empty`](#inspect.Parameter.empty "inspect.Parameter.empty")로 설정됩니다.

  **annotation**
    매개 변수의 어노테이션. 매개 변수에 어노테이션이 없으면, 이 어트리뷰트는 [`Parameter.empty`](#inspect.Parameter.empty "inspect.Parameter.empty")로 설정됩니다.

  **kind**
    인자 값이 매개 변수에 연결되는 방법을 설명합니다. 가능한 값은 (`Parameter.KEYWORD_ONLY`처럼) [`Parameter`](#inspect.Parameter "inspect.Parameter")를 통해 액세스할 수 있고, 다음과 같은 순서로 비교와 순서를 지원합니다:

    | 이름 | 의미 |
    | --- | --- |
    | *POSITIONAL_ONLY* | 위치 인자로만 값을 제공해야 합니다. 위치 전용 매개 변수는 파이썬 함수 정의에서 `/` 항목 (있다면) 앞에 나오는 매개 변수입니다. |
    | *POSITIONAL_OR_KEYWORD* | 값은 키워드나 위치 인자로 제공될 수 있습니다 (이것이 파이썬으로 구현된 함수의 표준 연결 동작입니다). |
    | *VAR_POSITIONAL* | 다른 매개 변수에 연결되지 않은 위치 인자의 튜플. 이것은 파이썬 함수 정의의 `*args` 매개 변수에 해당합니다. |
    | *KEYWORD_ONLY* | 키워드 인자로만 값을 제공해야 합니다. 키워드 전용 매개 변수는 파이썬 함수 정의에서 `*`나 `*args` 항목 다음에 나오는 매개 변수입니다. |
    | *VAR_KEYWORD* | 다른 매개 변수에 연결되지 않은 키워드 인자의 딕셔너리. 이것은 파이썬 함수 정의의 `**kwargs` 매개 변수에 해당합니다. |

    예: 기본값이 없는 모든 키워드 전용 인자를 인쇄합니다:

    ```pycon
    >>> def foo(a, b, *, c, d=10):
    ...     pass

    >>> sig = signature(foo)
    >>> for param in sig.parameters.values():
    ...     if (param.kind == param.KEYWORD_ONLY and
    ...                        param.default is param.empty):
    ...         print('Parameter:', param)
    Parameter: c
    ```

  **kind.description**
    [`Parameter.kind`](#inspect.Parameter.kind "inspect.Parameter.kind")의 열거형 값을 설명합니다.

    버전 3.8에 추가.

    예: 모든 인자의 설명을 인쇄합니다:

    ```pycon
    >>> def foo(a, b, *, c, d=10):
    ...     pass

    >>> sig = signature(foo)
    >>> for param in sig.parameters.values():
    ...     print(param.kind.description)
    positional or keyword
    positional or keyword
    keyword-only
    keyword-only
    ```

  **replace([, name][, kind][, default][, annotation]*)**
    replace가 호출된 인스턴스를 기반으로 새 [`Parameter`](#inspect.Parameter "inspect.Parameter") 인스턴스를 만듭니다. `Parameter` 어트리뷰트를 재정의하려면, 해당 인자를 전달하십시오. `Parameter`에서 기본값이나 어노테이션, 또는 둘 다 제거하려면 [`Parameter.empty`](#inspect.Parameter.empty "inspect.Parameter.empty")를 전달하십시오.

    ```pycon
    >>> from inspect import Parameter
    >>> param = Parameter('foo', Parameter.KEYWORD_ONLY, default=42)
    >>> str(param)
    'foo=42'

    >>> str(param.replace()) # 'param'의 얕은 사본을 만듭니다
    'foo=42'

    >>> str(param.replace(default=Parameter.empty, annotation='spam'))
    "foo: 'spam'"
    ```

    [`Parameter`](#inspect.Parameter "inspect.Parameter") 객체는 제네릭 함수 [`copy.replace()`](copy.md#copy.replace "copy.replace")에서도 지원됩니다.

  버전 3.4에서 변경: 파이썬 3.3에서, `kind`가 `POSITIONAL_ONLY`로 설정되었을 때 [`Parameter`](#inspect.Parameter "inspect.Parameter") 객체의 `name`을 `None`으로 설정할 수 있었습니다. 이는 더는 허용되지 않습니다.

**class inspect.BoundArguments**
  [`Signature.bind()`](#inspect.Signature.bind "inspect.Signature.bind")나 [`Signature.bind_partial()`](#inspect.Signature.bind_partial "inspect.Signature.bind_partial") 호출의 결과. 인자에서 함수의 매개 변수로의 매핑을 보관합니다.

  **arguments**
    매개 변수 이름에서 인자 값으로의 가변 매핑. 명시적으로 연결된 인자만 포함합니다. [`arguments`](#inspect.BoundArguments.arguments "inspect.BoundArguments.arguments")의 변경 사항은 [`args`](#inspect.BoundArguments.args "inspect.BoundArguments.args")와 [`kwargs`](#inspect.BoundArguments.kwargs "inspect.BoundArguments.kwargs")에 반영됩니다.

    인자 처리 목적으로 [`Signature.parameters`](#inspect.Signature.parameters "inspect.Signature.parameters")와 함께 사용해야 합니다.

    참고

    [`Signature.bind()`](#inspect.Signature.bind "inspect.Signature.bind")나 [`Signature.bind_partial()`](#inspect.Signature.bind_partial "inspect.Signature.bind_partial")이 기본값에 의존하는 인자는 건너뜁니다. 그러나, 필요하다면 [`BoundArguments.apply_defaults()`](#inspect.BoundArguments.apply_defaults "inspect.BoundArguments.apply_defaults")를 사용하여 추가하십시오.

    버전 3.9에서 변경: [`arguments`](#inspect.BoundArguments.arguments "inspect.BoundArguments.arguments")는 이제 [`dict`](../builtins/stdtypes.md#dict "dict") 형입니다. 이전에는, [`collections.OrderedDict`](collections.md#collections.OrderedDict "collections.OrderedDict") 형이었습니다.

  **args**
    위치 인자 값의 튜플. [`arguments`](#inspect.BoundArguments.arguments "inspect.BoundArguments.arguments") 어트리뷰트에서 동적으로 계산됩니다.

  **kwargs**
    키워드 인자 값의 딕셔너리. [`arguments`](#inspect.BoundArguments.arguments "inspect.BoundArguments.arguments") 어트리뷰트에서 동적으로 계산됩니다. 위치적으로 전달될 수 있는 인자는 대신 [`args`](#inspect.BoundArguments.args "inspect.BoundArguments.args")에 포함됩니다.

  **signature**
    부모 [`Signature`](#inspect.Signature "inspect.Signature") 객체에 대한 참조.

  **apply_defaults()**
    누락된 인자에 대한 기본값을 설정합니다.

    가변 위치 인자(`*args`)의 기본값은 빈 튜플입니다.

    가변 변수 키워드 인자(`**kwargs`)의 기본값은 빈 딕셔너리입니다.

    ```pycon
    >>> def foo(a, b='ham', *args): pass
    >>> ba = inspect.signature(foo).bind('spam')
    >>> ba.apply_defaults()
    >>> ba.arguments
    {'a': 'spam', 'b': 'ham', 'args': ()}
    ```

    버전 3.5에 추가.

  [`args`](#inspect.BoundArguments.args "inspect.BoundArguments.args")와 [`kwargs`](#inspect.BoundArguments.kwargs "inspect.BoundArguments.kwargs") 프로퍼티를 사용하여 함수를 호출할 수 있습니다:

  ```python
  def test(a, *, b):
      ...

  sig = signature(test)
  ba = sig.bind(10, b=20)
  test(*ba.args, **ba.kwargs)
  ```

더 보기

**[PEP 362](https://peps.python.org/pep-0362/) - 함수 Signature 객체.**
  자세한 명세, 구현 세부 사항 및 예

## 클래스와 함수

**inspect.getclasstree(*classes*, *unique=False*)**
  주어진 클래스 리스트를 중첩된 리스트의 계층 구조로 배치합니다. 중첩된 리스트가 나타나면, 리스트 바로 앞에 나오는 항목의 클래스에서 파생된 클래스를 포함합니다. 각 항목은 클래스와 베이스 클래스의 튜플을 포함하는 2-튜플입니다. *unique* 인자가 참이면, 주어진 리스트의 각 클래스가 반환된 구조에 정확히 하나의 항목으로 나타납니다. 그렇지 않으면, 다중 상속을 사용하는 클래스와 그 자식들이 여러 번 나타납니다.

**inspect.getfullargspec(*func*, *, *annotation_format=Format.VALUE*)**
  파이썬 함수 매개 변수의 이름과 기본값을 가져옵니다. [네임드 튜플](../glossary.md#term-named-tuple)이 반환됩니다:

  `FullArgSpec(args, varargs, varkw, defaults, kwonlyargs, kwonlydefaults,
  annotations)`

  *args*는 위치 매개 변수 이름의 리스트입니다. *varargs*는 `*` 매개 변수의 이름이거나 임의의 위치 인자가 허용되지 않으면 `None`입니다. *varkw*는 `**` 매개 변수의 이름이거나 임의의 키워드 인자가 허용되지 않으면 `None`입니다. *defaults*는 마지막 *n* 개의 위치 매개 변수에 해당하는 기본 인자 값의 *n*-튜플이거나, 이러한 기본값이 정의되지 않으면 `None`입니다. *kwonlyargs*는 선언 순서를 따르는 키워드 전용 매개 변수 이름 리스트입니다. *kwonlydefaults*는 *kwonlyargs*의 매개 변수 이름에서 인자가 제공되지 않을 때 사용되는 기본값으로의 딕셔너리 매핑입니다. *annotations*는 매개 변수 이름에서 어노테이션으로의 딕셔너리 매핑입니다. 특수키 `"return"`은 함수 반환 값 어노테이션(있다면)을 보고하는 데 사용됩니다.

  [`signature()`](#inspect.signature "inspect.signature")와 [Signature 객체](#inspect-signature-object)가 콜러블 내부 검사에 권장되는 API를 제공하고, 확장 모듈 API에서 종종 등장하는 추가 동작(위치 전용 인자와 같은)을 지원함에 유의하십시오. 이 함수는 주로 파이썬 2 `inspect` 모듈 API와의 호환성을 유지해야 하는 코드에서 사용하기 위해 유지됩니다.

  [`annotationlib.Format`](annotationlib.md#annotationlib.Format "annotationlib.Format") 열거형의 멤버를 *annotation_format* 매개변수에 전달하여 반환되는 어노테이션의 형식을 제어할 수 있습니다. 예를 들어, 어노테이션을 문자열 형식으로 반환하려면 `annotation_format=annotationlib.Format.STRING`을 사용하세요. 기본 `VALUE` 형식에서는 일부 argspec을 만들 때 예외가 발생할 수 있다는 점에 유의하세요.

  버전 3.4에서 변경: 이 함수는 이제 [`signature()`](#inspect.signature "inspect.signature")를 기반으로 하지만, 여전히 `__wrapped__` 어트리뷰트를 무시하고 연결된(bound) 메서드의 서명 출력에 이미 연결된 첫 번째 매개 변수를 포함합니다.

  버전 3.6에서 변경: 이 메서드는 이전에 파이썬 3.5에서 [`signature()`](#inspect.signature "inspect.signature")로 대신하면서 폐지된 것으로 문서화되었지만, 레거시 `getargspec()` API에서 마이그레이션 하는 단일 소스 파이썬 2/3 코드를 위한 명확하게 지원되는 표준 인터페이스를 복원하기 위해 이 결정을 번복했습니다.

  버전 3.7에서 변경: 실제로 파이썬 3에서 항상 유지되었습니다만, 파이썬은 버전 3.7부터 키워드 전용 매개 변수의 선언 순서를 유지한다는 것을 명시적으로 보장합니다.

  버전 3.15에서 변경: *annotation_format* 매개변수가 추가되었습니다.

**inspect.getargvalues(*frame*)**
  특정 프레임으로 전달된 인자에 대한 정보를 얻습니다. [네임드 튜플](../glossary.md#term-named-tuple) `ArgInfo(args, varargs, keywords, locals)`가 반환됩니다. *args*는 인자 이름의 리스트입니다. *varargs*와 *keywords*는 `*`와 `**` 인자의 이름이거나 `None`입니다. *locals*는 주어진 프레임의 지역 딕셔너리입니다.

  참고

  이 함수는 실수로 파이썬 3.5에서 폐지된 것으로 표시되었습니다.

**inspect.formatargvalues(*args*[, *varargs*, *varkw*, *locals*, *formatarg*, *formatvarargs*, *formatvarkw*, *formatvalue*])**
  [`getargvalues()`](#inspect.getargvalues "inspect.getargvalues")가 반환한 4개의 값으로 예쁜 인자 명세를 포맷합니다. format* 인자는 해당 이름과 값을 문자열로 변환하기 위해 호출되는 선택적 포매팅 함수입니다.

  참고

  이 함수는 실수로 파이썬 3.5에서 폐지된 것으로 표시되었습니다.

**inspect.getmro(*cls*)**
  클래스 cls의 베이스 클래스의 튜플(cls를 포함합니다)을 메서드 결정 순서로 반환합니다. 이 튜플에는 클래스가 두 번 이상 나타나지 않습니다. 메서드 결정 순서는 cls의 형에 따라 다릅니다. 매우 독특한 사용자 정의 메타 형을 사용하지 않는 한, cls는 튜플의 첫 번째 요소가 됩니다.

**inspect.getcallargs(*func*, */*, args*, *kwds*)**
  *args*와 *kwds*를 마치 이들로 호출된 것처럼 파이썬 함수나 메서드 *func*의 인자 이름에 연결합니다. 연결된 메서드의 경우, 첫 번째 인자(일반적으로 `self`라고 합니다)도 해당 인스턴스에 연결합니다. 인자 이름(있다면, `*`와 `**` 인자의 이름도 포함합니다)을 *args*와 *kwds*의 값으로 매핑하는 딕셔너리가 반환됩니다. *func*를 잘못 호출하는 경우, 즉 호환되지 않는 서명으로 인해 `func(*args, **kwds)`가 예외를 발생시키게 될 때마다, 같은 형의 예외가 같거나 유사한 메시지로 발생합니다. 예를 들면:

  ```pycon
  >>> from inspect import getcallargs
  >>> def f(a, b=1, *pos, **named):
  ...     pass
  ...
  >>> getcallargs(f, 1, 2, 3) == {'a': 1, 'named': {}, 'b': 2, 'pos': (3,)}
  True
  >>> getcallargs(f, a=2, x=4) == {'a': 2, 'named': {'x': 4}, 'b': 1, 'pos': ()}
  True
  >>> getcallargs(f)
  Traceback (most recent call last):
  ...
  TypeError: f() missing 1 required positional argument: 'a'
  ```

  버전 3.2에 추가.

  버전 3.5부터 폐지됨: 대신 [`Signature.bind()`](#inspect.Signature.bind "inspect.Signature.bind")와 [`Signature.bind_partial()`](#inspect.Signature.bind_partial "inspect.Signature.bind_partial")을 사용하십시오.

**inspect.getclosurevars(*func*)**
  파이썬 함수나 메서드 *func*에 있는 외부 이름 참조에서 현재 값으로의 매핑을 얻습니다. [네임드 튜플](../glossary.md#term-named-tuple) `ClosureVars(nonlocals, globals, builtins, unbound)`가 반환됩니다. *nonlocals*는 참조된 이름을 어휘 클로저(closure) 변수로, *globals*는 함수의 모듈 전역으로, *builtins*는 함수 바디에서 볼 수 있는 내장으로 매핑합니다. *unbound*는 현재 모듈 전역과 내장에서 전혀 결정할 수 없는 함수에서 참조된 이름 집합입니다.

  *func*가 파이썬 함수나 메서드가 아니면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  버전 3.3에 추가.

**inspect.unwrap(*func*, *, *stop=None*)**
  *func*로 래핑 된 객체를 가져옵니다. 체인의 마지막 객체를 반환하는 `__wrapped__` 어트리뷰트의 체인을 따라갑니다.

  *stop*은 래퍼 체인의 객체를 유일한 인자로 받아들이는 선택적 콜백으로, 콜백이 참값을 반환할 때 언 래핑을 조기에 종료 할 수 있도록 합니다. 콜백이 참값을 반환하지 않으면, 체인의 마지막 객체가 평소처럼 반환됩니다. 예를 들어, [`signature()`](#inspect.signature "inspect.signature")는 이것을 사용하여 체인에 있는 객체에 `__signature__` 어트리뷰트가 정의되면 언 래핑을 중지합니다.

  순환이 발견되면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  버전 3.4에 추가.

**inspect.get_annotations(*obj*, *, *globals=None*, *locals=None*, *eval_str=False*, *format=annotationlib.Format.VALUE*)**
  객체의 어노테이션 딕셔너리를 계산합니다.

  이것은 [`annotationlib.get_annotations()`](annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")의 별칭입니다. 자세한 정보는 해당 함수의 설명서를 참조하세요.

  조심

  이 함수는 어노테이션에 포함된 임의의 코드를 실행할 수 있습니다. 자세한 정보는 [어노테이션 인트로스펙션의 보안상 영향](annotationlib.md#annotationlib-security)를 참조하세요.

  버전 3.10에 추가.

  버전 3.14에서 변경: 이 함수는 이제 [`annotationlib.get_annotations()`](annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")의 별칭입니다. `inspect.get_annotations`로 호출하는 것은 계속 작동합니다.

## 인터프리터 스택

다음 함수 중 일부는 [`FrameInfo`](#inspect.FrameInfo "inspect.FrameInfo") 객체를 반환합니다. 이전 버전과의 호환성을 위해 이 객체들은 `positions`를 제외한 모든 어트리뷰트에 대해 튜플류 연산을 허용합니다. 이 동작은 폐지된 것으로 간주되며 향후 제거될 수 있습니다.

**class inspect.FrameInfo**
  **frame**
    이 레코드에 해당하는 [프레임 객체](../reference/datamodel.md#frame-objects).

  **filename**
    이 레코드에 해당하는 프레임이 실행 중인 코드와 연관된 파일 이름.

  **lineno**
    이 레코드에 해당하는 프레임이 실행 중인 코드와 연관된 현재 줄의 줄 번호.

  **function**
    이 레코드에 해당하는 프레임이 실행 중인 함수의 이름.

  **code_context**
    이 레코드에 해당하는 프레임이 실행 중인 소스 코드의 컨텍스트 줄 리스트.

  **index**
    [`code_context`](#inspect.FrameInfo.code_context "inspect.FrameInfo.code_context") 리스트에서 실행 중인 현재 줄의 인덱스.

  **positions**
    이 레코드에 해당하는 프레임이 실행 중인 명령어와 연관된 시작 줄 번호, 끝 줄 번호, 시작 열 오프셋 및 끝 열 오프셋을 담고 있는 [`dis.Positions`](dis.md#dis.Positions "dis.Positions") 객체.

  버전 3.5에서 변경: [`tuple`](../builtins/stdtypes.md#tuple "tuple") 대신 [네임드 튜플](../glossary.md#term-named-tuple)을 반환합니다.

  버전 3.11에서 변경: `FrameInfo`는 이제 (이전의 [네임드 튜플](../glossary.md#term-named-tuple)과 이전 버전 호환되는) 클래스 인스턴스입니다.

**class inspect.Traceback**
  **filename**
    이 트레이스백에 해당하는 프레임이 실행 중인 코드와 연관된 파일 이름.

  **lineno**
    이 트레이스백에 해당하는 프레임이 실행 중인 코드와 연관된 현재 줄의 줄 번호.

  **function**
    이 트레이스백에 해당하는 프레임이 실행 중인 함수의 이름.

  **code_context**
    이 트레이스백에 해당하는 프레임이 실행 중인 소스 코드의 컨텍스트 줄 리스트.

  **index**
    [`code_context`](#inspect.Traceback.code_context "inspect.Traceback.code_context") 리스트에서 실행 중인 현재 줄의 인덱스.

  **positions**
    이 트레이스백에 해당하는 프레임이 실행 중인 명령어와 연관된 시작 줄 번호, 끝 줄 번호, 시작 열 오프셋 및 끝 열 오프셋을 담고 있는 [`dis.Positions`](dis.md#dis.Positions "dis.Positions") 객체.

  버전 3.11에서 변경: `Traceback`은 이제 (이전의 [네임드 튜플](../glossary.md#term-named-tuple)과 이전 버전 호환되는) 클래스 인스턴스입니다.

참고

이러한 함수가 반환하는 프레임 레코드의 첫 번째 요소에서 발견되는 것처럼, 프레임 객체에 대한 참조를 유지하면 프로그램이 참조 순환을 만들 수 있습니다. 일단 참조 순환이 생성되면, 파이썬의 선택적 순환 검출기가 활성화되어 있어도, 순환을 형성하는 객체에서 액세스 할 수 있는 모든 객체의 수명이 훨씬 더 길어질 수 있습니다. 이러한 순환을 만들어야만 하면, 명시적으로 끊어서 객체의 지연된 파괴와 메모리 소비 증가를 피하는 것이 중요합니다.

순환 감지기가 이를 잡기는 하겠지만, [`finally`](../reference/compound_stmts.md#finally) 절에서 순환을 제거하여 프레임(과 지역 변수)의 파괴를 결정적(deterministic)으로 만들 수 있습니다. 파이썬을 컴파일할 때나 [`gc.disable()`](gc.md#gc.disable "gc.disable")을 사용해서 순환 감지기를 비활성화했을 때도 중요합니다. 예를 들면:

```python
def handle_stackframe_without_leak():
    frame = inspect.currentframe()
    try:
        # frame으로 뭔가 합니다
    finally:
        del frame
```

프레임을 계속 유지하려면 (예를 들어 나중에 트레이스백을 인쇄하려고) [`frame.clear()`](../reference/datamodel.md#frame.clear "frame.clear") 메서드를 사용하여 참조 순환을 끊을 수도 있습니다.

이 함수들 대부분이 지원하는 선택적 *context* 인자는 반환할 문맥(context) 줄 수를 지정합니다. 이 줄들은 현재 줄을 중심으로 합니다.

**inspect.getframeinfo(*frame*, *context=1*)**
  프레임이나 트레이스백 객체에 대한 정보를 얻습니다. [`Traceback`](#inspect.Traceback "inspect.Traceback") 객체가 반환됩니다.

  버전 3.11에서 변경: 네임드 튜플 대신 [`Traceback`](#inspect.Traceback "inspect.Traceback") 객체가 반환됩니다.

**inspect.getouterframes(*frame*, *context=1*)**
  frame과 모든 외부(outer) 프레임에 대한 [`FrameInfo`](#inspect.FrameInfo "inspect.FrameInfo") 객체 리스트를 얻습니다. 이 프레임들은 *frame*을 만들도록 한 호출을 나타냅니다. 반환된 리스트의 첫 번째 항목은 *frame*을 나타냅니다; 마지막 항목은 *frame*의 스택에서 가장 바깥쪽 호출을 나타냅니다.

  버전 3.5에서 변경: [네임드 튜플](../glossary.md#term-named-tuple) `FrameInfo(frame, filename, lineno, function, code_context, index)`의 리스트가 반환됩니다.

  버전 3.11에서 변경: [`FrameInfo`](#inspect.FrameInfo "inspect.FrameInfo") 객체의 리스트가 반환됩니다.

**inspect.getinnerframes(*traceback*, *context=1*)**
  traceback의 프레임과 모든 내부(inner) 프레임에 대한 [`FrameInfo`](#inspect.FrameInfo "inspect.FrameInfo") 객체 리스트를 얻습니다. 이 프레임들은 *frame*의 결과로 만들어진 호출을 나타냅니다. 리스트의 첫 번째 항목은 *traceback*을 나타냅니다; 마지막 항목은 예외가 발생한 위치를 나타냅니다.

  버전 3.5에서 변경: [네임드 튜플](../glossary.md#term-named-tuple) `FrameInfo(frame, filename, lineno, function, code_context, index)`의 리스트가 반환됩니다.

  버전 3.11에서 변경: [`FrameInfo`](#inspect.FrameInfo "inspect.FrameInfo") 객체의 리스트가 반환됩니다.

**inspect.currentframe()**
  호출자의 스택 프레임에 대한 프레임 객체를 반환합니다.

  이 함수는 인터프리터의 파이썬 스택 프레임 지원에 의존하며, 모든 파이썬 구현에서 제공된다고 보장되는 것은 아닙니다. 파이썬 스택 프레임 지원이 없는 구현에서 실행하면, 이 함수는 `None`을 반환합니다.

**inspect.stack(*context=1*)**
  호출자의 스택에 대한 [`FrameInfo`](#inspect.FrameInfo "inspect.FrameInfo") 객체 리스트를 반환합니다. 반환된 리스트의 첫 번째 항목은 호출자를 나타냅니다; 마지막 항목은 스택에서 가장 바깥쪽 호출을 나타냅니다.

  버전 3.5에서 변경: [네임드 튜플](../glossary.md#term-named-tuple) `FrameInfo(frame, filename, lineno, function, code_context, index)`의 리스트가 반환됩니다.

  버전 3.11에서 변경: [`FrameInfo`](#inspect.FrameInfo "inspect.FrameInfo") 객체의 리스트가 반환됩니다.

**inspect.trace(*context=1*)**
  현재 프레임과 현재 처리 중인 예외가 발생한 프레임 사이의 스택에 대한 [`FrameInfo`](#inspect.FrameInfo "inspect.FrameInfo") 객체 리스트를 반환합니다. 리스트의 첫 번째 항목은 호출자를 나타냅니다; 마지막 항목은 예외가 발생한 위치를 나타냅니다.

  버전 3.5에서 변경: [네임드 튜플](../glossary.md#term-named-tuple) `FrameInfo(frame, filename, lineno, function, code_context, index)`의 리스트가 반환됩니다.

  버전 3.11에서 변경: [`FrameInfo`](#inspect.FrameInfo "inspect.FrameInfo") 객체의 리스트가 반환됩니다.

## 정적으로 어트리뷰트 가져오기

[`getattr()`](../builtins/functions.md#getattr "getattr")과 [`hasattr()`](../builtins/functions.md#hasattr "hasattr")은 모두 어트리뷰트를 가져오거나 존재하는지 확인할 때 코드 실행을 유발할 수 있습니다. 프로퍼티와 같은 디스크립터가 호출되고 [`__getattr__()`](../reference/datamodel.md#object.__getattr__ "object.__getattr__")과 [`__getattribute__()`](../reference/datamodel.md#object.__getattribute__ "object.__getattribute__")가 호출될 수 있습니다.

문서화 도구처럼 수동적인(passive) 인트로스펙션을 원할 때는 불편할 수 있습니다. [`getattr_static()`](#inspect.getattr_static "inspect.getattr_static")은 [`getattr()`](../builtins/functions.md#getattr "getattr")과 비슷한 서명을 갖지만 어트리뷰트를 가져올 때 코드 실행을 피합니다.

**inspect.getattr_static(*obj*, *attr*)**

**inspect.getattr_static(*obj*, *attr*, *default*)**
  디스크립터 프로토콜, [`__getattr__()`](../reference/datamodel.md#object.__getattr__ "object.__getattr__") 또는 [`__getattribute__()`](../reference/datamodel.md#object.__getattribute__ "object.__getattribute__")를 통한 동적 조회를 일으키지 않고 어트리뷰트를 조회합니다.

  참고: 이 함수는 getattr이 가져올 수 있는 모든 어트리뷰트를 조회하지 못할 수 있으며 (가령 동적으로 만들어진 어트리뷰트), getattr이 가져올 수 없는 어트리뷰트를 찾을 수 있습니다 (가령 AttributeError를 발생시키는 디스크립터). 또한 인스턴스 멤버 대신 디스크립터 객체를 반환할 수도 있습니다.

  인스턴스 [`__dict__`](../reference/datamodel.md#object.__dict__ "object.__dict__")가 다른 멤버(예를 들어 프로퍼티)에 의해 가려지면 이 함수는 인스턴스 멤버를 찾을 수 없습니다.

  버전 3.2에 추가.

[`getattr_static()`](#inspect.getattr_static "inspect.getattr_static")은 디스크립터를 해석하지 않습니다, 예를 들어 C로 구현된 객체의 슬롯 디스크립터나 getset 디스크립터. 하부 어트리뷰트 대신 디스크립터 객체가 반환됩니다.

다음과 같은 코드로 이를 처리할 수 있습니다. 임의의 getset 디스크립터에 대해 이를 호출하면 코드 실행이 유발될 수 있음에 유의하십시오:

```python
# 내장 디스크립터 형을 해석하기 위한 예제 코드
class _foo:
    __slots__ = ['foo']

slot_descriptor = type(_foo.foo)
getset_descriptor = type(type(open(__file__)).name)
wrapper_descriptor = type(str.__dict__['__add__'])
descriptor_types = (slot_descriptor, getset_descriptor, wrapper_descriptor)

result = getattr_static(some_object, 'foo')
if type(result) in descriptor_types:
    try:
        result = result.__get__()
    except AttributeError:
        # 디스크립터는 AttributeError를 발생 시켜
        # 하부 값이 없음을 나타냅니다.
        # 이 경우 디스크립터 자체가
        # 수행해야 합니다.
        pass
```

## 제너레이터, 코루틴 및 비동기 제너레이터의 현재 상태

코루틴 스케줄러를 구현할 때와 기타 제너레이터의 고급 사용을 위해, 제너레이터가 현재 실행 중인지, 시작, 재개 또는 실행을 대기하는 중인지, 또는 이미 종료되었는지를 판별하는 것이 유용합니다. [`getgeneratorstate()`](#inspect.getgeneratorstate "inspect.getgeneratorstate")를 사용하면 제너레이터의 현재 상태를 쉽게 확인할 수 있습니다.

**inspect.getgeneratorstate(*generator*)**
  제너레이터-이터레이터의 현재 상태를 가져옵니다.

  가능한 상태는 다음과 같습니다:

  - GEN_CREATED: 실행 시작을 기다리는 중입니다.
  - GEN_RUNNING: 현재 인터프리터에서 실행 중입니다.
  - GEN_SUSPENDED: 현재 일드(yield) 표현식에서 일시 중지되었습니다.
  - GEN_CLOSED: 실행이 완료되었습니다.

  버전 3.2에 추가.

**inspect.getcoroutinestate(*coroutine*)**
  코루틴 객체의 현재 상태를 가져옵니다. 이 함수는 [`async def`](../reference/compound_stmts.md#async-def) 함수가 만든 코루틴 객체와 함께 사용하기 위한 것이지만, `cr_running`과 `cr_frame` 어트리뷰트가 있는 임의의 코루틴류 객체를 허용합니다.

  가능한 상태는 다음과 같습니다:

  - CORO_CREATED: 실행 시작을 기다리는 중입니다.
  - CORO_RUNNING: 현재 인터프리터에서 실행 중입니다.
  - CORO_SUSPENDED: 현재 어웨이트(await) 표현식에서 일시 중지되었습니다.
  - CORO_CLOSED: 실행이 완료되었습니다.

  버전 3.5에 추가.

**inspect.getasyncgenstate(*agen*)**
  비동기 제너레이터 객체의 현재 상태를 가져옵니다. 이 함수는 [`yield`](../reference/simple_stmts.md#yield) 문을 사용하는 [`async def`](../reference/compound_stmts.md#async-def) 함수가 만든 비동기 이터레이터 객체와 함께 사용하기 위한 것이지만, `ag_running`과 `ag_frame` 어트리뷰트가 있는 임의의 비동기 제너레이터류 객체를 허용합니다.

  가능한 상태는 다음과 같습니다:

  - AGEN_CREATED: 실행 시작을 기다리는 중입니다.
  - AGEN_RUNNING: 현재 인터프리터에서 실행 중입니다.
  - AGEN_SUSPENDED: 현재 일드(yield) 표현식에서 일시 중지되었습니다.
  - AGEN_CLOSED: 실행이 완료되었습니다.

  버전 3.12에 추가.

제너레이터의 현재 내부 상태도 조회할 수 있습니다. 이는 주로 내부 상태가 예상대로 갱신되었는지 확인하는 테스트 목적으로 유용합니다:

**inspect.getgeneratorlocals(*generator*)**
  *generator*의 라이브 로컬 변수에서 그것의 현재 값으로의 매핑을 얻습니다. 변수 이름을 값으로 매핑하는 딕셔너리가 반환됩니다. 이것은 제너레이터 바디에서 [`locals()`](../builtins/functions.md#locals "locals")를 호출하는 것과 동등하며, 같은 경고가 모두 적용됩니다.

  *generator*가 현재 연결된 프레임이 없는 [제너레이터](../glossary.md#term-generator)이면, 빈 딕셔너리가 반환됩니다. *generator*가 파이썬 제너레이터 객체가 아니면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  이 함수는 내부 검사를 위해 파이썬 스택 프레임을 노출하는 제너레이터에 의존하며, 모든 파이썬 구현에서 보장되는 것은 아닙니다. 그럴 경우, 이 함수는 항상 빈 딕셔너리를 반환합니다.

  버전 3.3에 추가.

**inspect.getcoroutinelocals(*coroutine*)**
  이 함수는 [`getgeneratorlocals()`](#inspect.getgeneratorlocals "inspect.getgeneratorlocals")와 유사하지만, [`async def`](../reference/compound_stmts.md#async-def) 함수가 만든 코루틴 객체에 작동합니다.

  버전 3.5에 추가.

**inspect.getasyncgenlocals(*agen*)**
  이 함수는 [`getgeneratorlocals()`](#inspect.getgeneratorlocals "inspect.getgeneratorlocals")와 유사하지만, [`yield`](../reference/simple_stmts.md#yield) 문을 사용하는 [`async def`](../reference/compound_stmts.md#async-def) 함수가 만든 비동기 제너레이터 객체에 작동합니다.

  버전 3.12에 추가.

## 코드 객체 비트 플래그

파이썬 코드 객체에는 [`co_flags`](../reference/datamodel.md#codeobject.co_flags "codeobject.co_flags") 어트리뷰트가 있으며, 이는 다음 플래그의 비트맵입니다:

**inspect.CO_OPTIMIZED**
  코드 객체는 빠른 locals(fast locals)를 사용하여 최적화되었습니다.

**inspect.CO_NEWLOCALS**
  설정되면, 코드 객체가 실행될 때 프레임의 [`f_locals`](../reference/datamodel.md#frame.f_locals "frame.f_locals")에 대한 새 딕셔너리가 만들어집니다.

**inspect.CO_VARARGS**
  코드 객체에는 (`*args` 같은) 가변 위치 매개 변수가 있습니다.

**inspect.CO_VARKEYWORDS**
  코드 객체에는 (`**kwargs` 같은) 가변 키워드 매개 변수가 있습니다.

**inspect.CO_NESTED**
  코드 객체가 중첩 함수일 때 이 플래그가 설정됩니다.

**inspect.CO_GENERATOR**
  코드 객체가 제너레이터 함수일 때, 즉 코드 객체가 실행될 때 제너레이터 객체를 반환할 때 이 플래그가 설정됩니다.

**inspect.CO_COROUTINE**
  코드 객체가 코루틴 함수일 때 이 플래그가 설정됩니다. 코드 객체가 실행될 때 코루틴 객체를 반환합니다. 자세한 내용은 [**PEP 492**](https://peps.python.org/pep-0492/)를 참조하십시오.

  버전 3.5에 추가.

**inspect.CO_ITERABLE_COROUTINE**
  이 플래그는 제너레이터를 제너레이터 기반 코루틴으로 변환하는 데 사용됩니다. 이 플래그가 있는 제너레이터 객체는 `await` 표현식에 사용될 수 있으며, 코루틴 객체를 `yield from` 할 수 있습니다. 자세한 내용은 [**PEP 492**](https://peps.python.org/pep-0492/)를 참조하십시오.

  버전 3.5에 추가.

**inspect.CO_ASYNC_GENERATOR**
  코드 객체가 비동기 제너레이터 함수일 때 이 플래그가 설정됩니다. 코드 객체가 실행될 때 비동기 제너레이터 객체가 반환됩니다. 자세한 내용은 [**PEP 525**](https://peps.python.org/pep-0525/)를 참조하십시오.

  버전 3.6에 추가.

**inspect.CO_HAS_DOCSTRING**
  이 플래그는 소스 코드에 코드 객체의 독스트링이 있을 때 설정됩니다. 설정되어 있으면, 독스트링은 [`co_consts`](../reference/datamodel.md#codeobject.co_consts "codeobject.co_consts")의 첫 번째 항목이 됩니다.

  버전 3.14에 추가.

**inspect.CO_METHOD**
  이 플래그는 코드 객체가 클래스 스코프에 정의된 함수일 때 설정됩니다.

  버전 3.14에 추가.

참고

이 플래그들은 CPython에만 해당하며, 다른 파이썬 구현에서는 정의되지 않을 수 있습니다. 또한 플래그는 구현 세부 사항이며, 향후 파이썬 배포에서 제거되거나 폐지될 수 있습니다. 모든 내부 검사에는 `inspect` 모듈의 공개 API를 사용하는 것이 좋습니다.

## 버퍼 플래그

**class inspect.BufferFlags**
  이것은 [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects)을 구현하는 객체의 [`__buffer__()`](../reference/datamodel.md#object.__buffer__ "object.__buffer__") 메서드에 전달할 수 있는 플래그를 나타내는 [`enum.IntFlag`](enum.md#enum.IntFlag "enum.IntFlag")입니다.

  플래그의 의미는 [버퍼 요청 유형](https://docs.python.org/3.15/c-api/buffer.html#buffer-request-types)에 설명되어 있습니다.

  **SIMPLE**

  **WRITABLE**

  **FORMAT**

  **ND**

  **STRIDES**

  **C_CONTIGUOUS**

  **F_CONTIGUOUS**

  **ANY_CONTIGUOUS**

  **INDIRECT**

  **CONTIG**

  **CONTIG_RO**

  **STRIDED**

  **STRIDED_RO**

  **RECORDS**

  **RECORDS_RO**

  **FULL**

  **FULL_RO**

  **READ**

  **WRITE**

  버전 3.12에 추가.

## 명령 줄 인터페이스

`inspect` 모듈은 명령 줄에서 기본 내부 검사 기능을 제공하기도 합니다.

기본적으로, 모듈의 이름을 받아들이고 해당 모듈의 소스를 인쇄합니다. 콜론과 대상 객체의 정규화된 이름을 덧붙여, 대신 모듈 내의 클래스나 함수를 인쇄할 수 있습니다.

**--details**
  소스 코드 대신에 지정된 객체에 대한 정보를 인쇄합니다

버전 3.15에서 변경: `--details` 옵션은 이제 사용 가능한 소스 코드가 없는 모듈에 대한 기본적인 인트로스펙션을 지원하고 모듈이 프로즌일 때 이를 표시합니다. 주어진 대상 참조가 참조되는 객체의 정식 이름이 아닐 때도 이를 표시합니다.
