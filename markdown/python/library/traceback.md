<!-- 원문: https://docs.python.org/3.15/library/traceback.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `traceback` — 스택 트레이스백 인쇄와 조회

**소스 코드:** [Lib/traceback.py](https://github.com/python/cpython/tree/3.15/Lib/traceback.py)

---

이 모듈은 파이썬 프로그램의 스택 트레이스를 추출, 포맷, 인쇄하기 위한 표준 인터페이스를 제공합니다. 인터프리터의 기본 트레이스백 표시보다 더 유연하므로, 출력의 특정 측면을 구성할 수 있습니다. 마지막으로, 실제 예외에 대한 참조를 저장할 필요 없이 나중에 인쇄할 수 있도록 예외에 대한 충분한 정보를 캡처하는 유틸리티를 포함합니다. 예외는 큰 객체 그래프의 루트가 될 수 있으므로, 이 유틸리티는 메모리 관리를 크게 개선할 수 있습니다.

이 모듈은 [트레이스백 객체](../reference/datamodel.md#traceback-objects)를 사용합니다. 이들은 [`types.TracebackType`](types.md#types.TracebackType "types.TracebackType") 형의 객체이며, [`BaseException`](../builtins/exceptions.md#BaseException "BaseException") 인스턴스의 [`__traceback__`](../builtins/exceptions.md#BaseException.__traceback__ "BaseException.__traceback__") 필드에 대입됩니다.

더 보기

**모듈 [`faulthandler`](faulthandler.md#module-faulthandler "faulthandler: Dump the Python traceback.")**
  결함이 있을 때, 시간 초과 후에 또는 사용자 시그널에 파이썬 트레이스백을 명시적으로 덤프하는 데 사용됩니다.

**모듈 [`pdb`](pdb.md#module-pdb "pdb: The Python debugger for interactive interpreters.")**
  파이썬 프로그램을 위한 대화형 소스 코드 디버거.

모듈의 API는 두 부분으로 나눌 수 있습니다:

- 기본 기능을 제공하는 모듈 수준 함수. 예외와 트레이스백을 대화식으로 검사하는 데 유용합니다.
- [`TracebackException`](#traceback.TracebackException "traceback.TracebackException") 클래스와 그 도우미 클래스 [`StackSummary`](#traceback.StackSummary "traceback.StackSummary")와 [`FrameSummary`](#traceback.FrameSummary "traceback.FrameSummary"). 이들은 생성되는 출력에 더 많은 유연성을 제공하고, 실제 예외와 트레이스백 객체에 대한 참조를 유지하지 않고도 나중에 포매팅하는 데 필요한 정보를 저장하는 기능을 제공합니다.

## 모듈 수준 함수

**traceback.print_tb(*tb*, *limit=None*, *file=None*)**
  *limit*가 양수면 (호출자 프레임에서 시작하여) [트레이스백 객체](../reference/datamodel.md#traceback-objects) *tb*의 최대 *limit* 개의 스택 트레이스 항목을 인쇄합니다. 그렇지 않으면, 마지막 `abs(limit)` 항목을 인쇄합니다. *limit*가 생략되거나 `None`이면, 모든 항목이 인쇄됩니다. *file*이 생략되거나 `None`이면, 출력은 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")로 갑니다; 그렇지 않으면 출력을 받을 열린 [파일](../glossary.md#term-file-object)이나 [파일류 객체](../glossary.md#term-file-like-object)여야 합니다.

  참고

  *limit* 매개변수의 의미는 [`sys.tracebacklimit`](sys.md#sys.tracebacklimit "sys.tracebacklimit")의 의미와 다릅니다. 음수 *limit* 값은 `sys.tracebacklimit`의 양수 값에 대응하지만, 양수 *limit* 값의 동작은 `sys.tracebacklimit`로 얻을 수 없습니다.

  버전 3.5에서 변경: 음수 *limit* 지원을 추가했습니다.

**traceback.print_exception(*exc*, */*, [*value*, *tb*, ]*limit=None*, *file=None*, *chain=True*)**
  예외 정보와 [트레이스백 객체](../reference/datamodel.md#traceback-objects) *tb*의 스택 트레이스 항목을 *file*로 인쇄합니다. 이것은 다음과 같은 점에서 [`print_tb()`](#traceback.print_tb "traceback.print_tb")와 다릅니다:

  - *tb*가 `None`이 아니면, 헤더 `Traceback (most recent call last):`를 인쇄합니다.
  - 스택 트레이스 다음에 예외 형과 *value*를 인쇄합니다

  - *type(value)*가 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError")고 *value*가 적절한 형식을 가지면, 에러의 대략적인 위치를 나타내는 캐럿(caret)과 함께 문법 에러가 발생한 줄을 인쇄합니다.

  파이썬 3.10부터, *value*와 *tb*를 전달하는 대신, 예외 객체를 첫 번째 인자로 전달할 수 있습니다. *value*와 *tb*가 제공되면, 이전 버전과의 호환성을 제공하기 위해 첫 번째 인자는 무시됩니다.

  선택적 *limit* 인자는 [`print_tb()`](#traceback.print_tb "traceback.print_tb")와 같은 의미입니다. *chain*이 참(기본값)이면, 처리되지 않은 예외를 인쇄할 때 인터프리터 자체가 하는 것과 마찬가지로, 연결된 예외(예외의 [`__cause__`](../builtins/exceptions.md#BaseException.__cause__ "BaseException.__cause__")나 [`__context__`](../builtins/exceptions.md#BaseException.__context__ "BaseException.__context__") 어트리뷰트)도 인쇄됩니다.

  버전 3.5에서 변경: *etype* 인자는 무시되고 *value* 형에서 유추됩니다.

  버전 3.10에서 변경: *etype* 매개변수의 이름이 *exc*로 변경되었으며 이제 위치 전용입니다.

**traceback.print_exc(*limit=None*, *file=None*, *chain=True*)**
  이것은 `print_exception(sys.exception(), limit=limit, file=file, chain=chain)`의 줄임 표현입니다.

**traceback.print_last(*limit=None*, *file=None*, *chain=True*)**
  이것은 `print_exception(sys.last_exc, limit=limit, file=file, chain=chain)`의 줄임 표현입니다. 일반적으로 예외가 대화식 프롬프트에 도달한 후에만 작동합니다 ([`sys.last_exc`](sys.md#sys.last_exc "sys.last_exc")을 참조하십시오).

**traceback.print_stack(*f=None*, *limit=None*, *file=None*)**
  *limit*가 양수면 (호출 지점에서 시작하여) 최대 *limit* 개의 스택 트레이스 항목을 인쇄합니다. 그렇지 않으면, 마지막 `abs(limit)` 항목을 인쇄합니다. *limit*가 생략되거나 `None`이면, 모든 항목이 인쇄됩니다. 선택적 *f* 인자를 사용하여 시작할 대체 [스택 프레임](../reference/datamodel.md#frame-objects)을 지정할 수 있습니다. 선택적 *file* 인자는 [`print_tb()`](#traceback.print_tb "traceback.print_tb")와 같은 의미입니다.

  버전 3.5에서 변경: 음수 *limit* 지원을 추가했습니다.

**traceback.extract_tb(*tb*, *limit=None*)**
  [트레이스백 객체](../reference/datamodel.md#traceback-objects) *tb*에서 추출한 “사전 처리된” 스택 트레이스 항목의 리스트를 나타내는 [`StackSummary`](#traceback.StackSummary "traceback.StackSummary") 객체를 반환합니다. 스택 트레이스를 다르게 포매팅하는 데 유용합니다. 선택적 *limit* 인자는 [`print_tb()`](#traceback.print_tb "traceback.print_tb")에서와 같은 의미입니다. “사전 처리된” 스택 트레이스 항목은 일반적으로 스택 트레이스에 인쇄되는 정보를 나타내는 어트리뷰트를 가진 [`FrameSummary`](#traceback.FrameSummary "traceback.FrameSummary") 객체입니다.

**traceback.extract_stack(*f=None*, *limit=None*)**
  현재 [스택 프레임](../reference/datamodel.md#frame-objects)에서 날 트레이스백을 추출합니다. 반환 값은 [`extract_tb()`](#traceback.extract_tb "traceback.extract_tb")와 같은 형식입니다. 선택적 *f*와 *limit* 인자는 [`print_stack()`](#traceback.print_stack "traceback.print_stack")과 같은 의미입니다.

**traceback.print_list(*extracted_list*, *file=None*)**
  [`extract_tb()`](#traceback.extract_tb "traceback.extract_tb")나 [`extract_stack()`](#traceback.extract_stack "traceback.extract_stack")이 반환한 [`FrameSummary`](#traceback.FrameSummary "traceback.FrameSummary") 객체의 리스트나, 이전 스타일 튜플의 리스트([`StackSummary.from_list()`](#traceback.StackSummary.from_list "traceback.StackSummary.from_list")를 참조하세요)를, 포맷된 스택 트레이스로 주어진 파일에 인쇄합니다. *file*이 `None`이면, 출력은 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")에 기록됩니다.

**traceback.format_list(*extracted_list*)**
  [`extract_tb()`](#traceback.extract_tb "traceback.extract_tb")나 [`extract_stack()`](#traceback.extract_stack "traceback.extract_stack")이 반환한 [`FrameSummary`](#traceback.FrameSummary "traceback.FrameSummary") 객체의 리스트나, 이전 스타일 튜플의 리스트([`StackSummary.from_list()`](#traceback.StackSummary.from_list "traceback.StackSummary.from_list")를 참조하세요)가 주어지면, 인쇄할 준비가 된 문자열 리스트를 반환합니다. 결과 리스트의 각 문자열은 인자 리스트에서 같은 인덱스를 가진 항목에 해당합니다. 각 문자열은 개행으로 끝납니다. 소스 텍스트 줄이 `None`이 아닌 항목의 경우, 문자열에 내부 개행도 포함될 수 있습니다.

**traceback.format_exception_only(*exc*, */*, [*value*, ]*, *show_group=False*)**
  [`sys.last_exc`](sys.md#sys.last_exc "sys.last_exc")로 주어지는 것과 같은 예외 값을 사용하여 트레이스백의 예외 부분을 포맷합니다. 반환 값은 각각 개행으로 끝나는 문자열의 리스트입니다. 리스트에는 예외의 메시지가 포함되며, 이는 일반적으로 단일 문자열입니다. 하지만 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError") 예외의 경우, (인쇄될 때) 문법 에러가 발생한 위치에 대한 자세한 정보를 표시하는 여러 줄을 포함합니다. 메시지 다음에, 리스트에는 예외의 [`노트`](../builtins/exceptions.md#BaseException.__notes__ "BaseException.__notes__")가 포함됩니다.

  파이썬 3.10부터, *value*를 전달하는 대신, 예외 객체를 첫 번째 인자로 전달할 수 있습니다. *value*가 제공되면, 이전 버전과의 호환성을 제공하기 위해 첫 번째 인자는 무시됩니다.

  *show_group*이 `True`이고, 예외가 [`BaseExceptionGroup`](../builtins/exceptions.md#BaseExceptionGroup "BaseExceptionGroup")의 인스턴스이면, 중첩된 예외들도 중첩 깊이에 따라 들여쓰기되어 재귀적으로 포함됩니다.

  버전 3.10에서 변경: *etype* 매개변수의 이름이 *exc*로 변경되었으며 이제 위치 전용입니다.

  버전 3.11에서 변경: 이제 반환된 리스트에는 예외에 첨부된 모든 [`노트`](../builtins/exceptions.md#BaseException.__notes__ "BaseException.__notes__")가 포함됩니다.

  버전 3.13에서 변경: *show_group* 매개변수가 추가되었습니다.

**traceback.format_exception(*exc*, */*, [*value*, *tb*, ]*limit=None*, *chain=True*)**
  스택 트레이스와 예외 정보를 포맷합니다. 인자는 [`print_exception()`](#traceback.print_exception "traceback.print_exception")의 해당하는 인자와 같은 의미입니다. 반환 값은 각각 줄 바꿈으로 끝나고 일부는 내부 줄 바꿈을 포함하는 문자열의 리스트입니다. 이 줄들을 이어붙여서 인쇄하면, `print_exception()`과 정확히 같은 텍스트가 인쇄됩니다.

  버전 3.5에서 변경: *etype* 인자는 무시되고 *value* 형에서 유추됩니다.

  버전 3.10에서 변경: 이 함수의 동작과 서명이 [`print_exception()`](#traceback.print_exception "traceback.print_exception")과 일치하도록 수정되었습니다.

**traceback.format_exc(*limit=None*, *chain=True*)**
  이것은 `print_exc(limit)`와 비슷하지만, 파일로 인쇄하는 대신 문자열을 반환합니다.

**traceback.format_tb(*tb*, *limit=None*)**
  `format_list(extract_tb(tb, limit))`의 줄임 표현입니다.

**traceback.format_stack(*f=None*, *limit=None*)**
  `format_list(extract_stack(f, limit))`의 줄임 표현입니다.

**traceback.clear_frames(*tb*)**
  각 [프레임 객체](../reference/datamodel.md#frame-objects)의 [`clear()`](../reference/datamodel.md#frame.clear "frame.clear") 메서드를 호출하여 [트레이스백](../reference/datamodel.md#traceback-objects) *tb*에 있는 모든 스택 프레임의 지역 변수를 지웁니다.

  버전 3.4에 추가.

**traceback.walk_stack(*f*)**
  주어진 프레임에서 [`f.f_back`](../reference/datamodel.md#frame.f_back "frame.f_back")을 따라 스택을 걸어가며 각 프레임의 프레임과 줄 번호를 산출(yield)합니다. *f*가 `None`이면, 현재 스택이 사용됩니다. 이 도우미는 [`StackSummary.extract()`](#traceback.StackSummary.extract "traceback.StackSummary.extract")와 함께 사용됩니다.

  버전 3.5에 추가.

  버전 3.14에서 변경: 이전에 이 함수는 처음 이터레이트될 때 스택을 탐색하는 제너레이터를 반환했습니다. 이제 반환되는 제너레이터는 `walk_stack`이 호출될 때의 스택 상태입니다.

**traceback.walk_tb(*tb*)**
  [`tb_next`](../reference/datamodel.md#traceback.tb_next "traceback.tb_next")를 따라 트레이스백을 걸으면서 각 프레임의 프레임과 줄 번호를 산출(yield)합니다. 이 도우미는 [`StackSummary.extract()`](#traceback.StackSummary.extract "traceback.StackSummary.extract")와 함께 사용됩니다.

  버전 3.5에 추가.

## `TracebackException` 객체

버전 3.5에 추가.

`TracebackException` 객체는 나중에 인쇄할 데이터를 캡처하기 위해 실제 예외에서 만들어집니다. [트레이스백](../reference/datamodel.md#traceback-objects)과 [프레임](../reference/datamodel.md#frame-objects) 객체에 대한 참조를 유지하지 않음으로써, 이 정보를 저장하는 더 가벼운 방법을 제공합니다. 또한, 위에서 설명한 모듈 수준 함수에 비해 출력을 구성하기 위한 더 많은 옵션을 노출합니다.

**class traceback.TracebackException(*exc_type*, *exc_value*, *exc_traceback*, *, *limit=None*, *lookup_lines=True*, *capture_locals=False*, *compact=False*, *max_group_width=15*, *max_group_depth=10*)**
  나중에 렌더링하기 위해 예외를 포착합니다. *limit*, *lookup_lines* 및 *capture_locals*의 의미는 [`StackSummary`](#traceback.StackSummary "traceback.StackSummary") 클래스와 같습니다.

  *compact*가 참이면, `TracebackException`의 [`format()`](../builtins/functions.md#format "format") 메서드에 필요한 데이터만 클래스 어트리뷰트에 저장됩니다. 특히, [`__context__`](#traceback.TracebackException.__context__ "traceback.TracebackException.__context__") 필드는 [`__cause__`](#traceback.TracebackException.__cause__ "traceback.TracebackException.__cause__")가 `None`이고 [`__suppress_context__`](#traceback.TracebackException.__suppress_context__ "traceback.TracebackException.__suppress_context__")가 거짓인 경우에만 계산됩니다.

  locals가 포착되면, 트레이스백에도 표시됨에 유의하십시오.

  *max_group_width*와 *max_group_depth*는 예외 그룹([`BaseExceptionGroup`](../builtins/exceptions.md#BaseExceptionGroup "BaseExceptionGroup")을 참조하세요)의 포매팅을 제어합니다. 깊이는 그룹의 중첩 수준을 가리키고, 너비는 단일 예외 그룹의 예외 배열의 크기를 가리킵니다. 둘 중 하나의 제한을 초과하면 포맷된 출력이 잘립니다.

  버전 3.10에서 변경: *compact* 매개 변수가 추가되었습니다.

  버전 3.11에서 변경: *max_group_width*와 *max_group_depth* 매개변수가 추가되었습니다.

  **__cause__**
    원래 [`__cause__`](../builtins/exceptions.md#BaseException.__cause__ "BaseException.__cause__")의 `TracebackException`.

  **__context__**
    원래 [`__context__`](../builtins/exceptions.md#BaseException.__context__ "BaseException.__context__")의 `TracebackException`.

  **exceptions**
    `self`가 [`ExceptionGroup`](../builtins/exceptions.md#ExceptionGroup "ExceptionGroup")을 나타내면, 이 필드는 중첩된 예외를 나타내는 `TracebackException` 인스턴스의 리스트를 담습니다. 그렇지 않으면 `None`입니다.

    버전 3.11에 추가.

  **__suppress_context__**
    원래 예외의 [`__suppress_context__`](../builtins/exceptions.md#BaseException.__suppress_context__ "BaseException.__suppress_context__") 값.

  **__notes__**
    원래 예외의 [`__notes__`](../builtins/exceptions.md#BaseException.__notes__ "BaseException.__notes__") 값, 또는 예외에 노트가 없으면 `None`. `None`이 아니면, 트레이스백에서 예외 문자열 뒤에 포맷됩니다.

    버전 3.11에 추가.

  **stack**
    트레이스백을 나타내는 [`StackSummary`](#traceback.StackSummary "traceback.StackSummary").

  **exc_type**
    원래 예외의 클래스.

    버전 3.13부터 폐지됨.

  **exc_type_str**
    원래 예외 클래스의 문자열 표시.

    버전 3.13에 추가.

  **filename**
    문법 에러일 때 - 에러가 발생한 파일 이름.

  **lineno**
    문법 에러일 때 - 에러가 발생한 줄 번호.

  **end_lineno**
    문법 에러일 때 - 에러가 발생한 끝 줄 번호. 존재하지 않으면 `None`일 수 있습니다.

    버전 3.10에 추가.

  **text**
    문법 에러일 때 - 에러가 발생한 텍스트.

  **offset**
    문법 에러일 때 - 에러가 발생한 텍스트에서의 오프셋.

  **end_offset**
    문법 에러일 때 - 에러가 발생한 텍스트에서의 끝 오프셋. 존재하지 않으면 `None`일 수 있습니다.

    버전 3.10에 추가.

  **msg**
    문법 에러일 때 - 컴파일러 에러 메시지.

  **classmethod from_exception(*exc*, *, *limit=None*, *lookup_lines=True*, *capture_locals=False*, *compact=False*, *max_group_width=15*, *max_group_depth=10*)**
    나중에 렌더링하기 위해 예외를 포착합니다. *limit*, *lookup_lines* 및 *capture_locals*는 [`StackSummary`](#traceback.StackSummary "traceback.StackSummary") 클래스와 같습니다.

    locals가 포착되면, 트레이스백에도 표시됨에 유의하십시오.

  **print(*, *file=None*, *chain=True*)**
    [`format()`](../builtins/functions.md#format "format")이 반환한 예외 정보를 *file*(기본값은 `sys.stderr`)에 인쇄합니다.

    버전 3.11에 추가.

  **format(*, *chain=True*)**
    예외를 포맷합니다.

    *chain*이 `True`가 아니면, [`__cause__`](#traceback.TracebackException.__cause__ "traceback.TracebackException.__cause__")와 [`__context__`](#traceback.TracebackException.__context__ "traceback.TracebackException.__context__")는 포맷되지 않습니다.

    반환 값은 각각 줄 바꿈으로 끝나고 일부는 내부 줄 바꿈을 포함하는 문자열의 제너레이터입니다. [`print_exception()`](#traceback.print_exception "traceback.print_exception")은 단지 파일에 줄을 인쇄하는 이 메서드를 둘러싸는 래퍼입니다.

  **format_exception_only(*, *show_group=False*)**
    트레이스백의 예외 부분을 포맷합니다.

    반환 값은 각각 줄 바꿈으로 끝나는 문자열의 제너레이터입니다.

    *show_group*이 `False`일 때, 제너레이터는 예외 메시지와 (노트가 있다면) 그 뒤를 따르는 노트를 방출합니다. 예외 메시지는 일반적으로 단일 문자열입니다; 그러나 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError") 예외의 경우, 문법 에러가 발생한 위치에 대한 자세한 정보를 (인쇄할 때) 표시하는 여러 줄로 구성됩니다.

    *show_group*이 `True`이고, 예외가 [`BaseExceptionGroup`](../builtins/exceptions.md#BaseExceptionGroup "BaseExceptionGroup")의 인스턴스이면, 중첩된 예외들도 중첩 깊이에 따라 들여쓰기되어 재귀적으로 포함됩니다.

    버전 3.11에서 변경: 이제 예외의 [`노트`](../builtins/exceptions.md#BaseException.__notes__ "BaseException.__notes__")가 출력에 포함됩니다.

    버전 3.13에서 변경: *show_group* 매개변수가 추가되었습니다.

## `StackSummary` 객체

버전 3.5에 추가.

`StackSummary` 객체는 포맷 준비가 된 호출 스택을 나타냅니다.

**class traceback.StackSummary**
  **classmethod extract(*frame_gen*, *, *limit=None*, *lookup_lines=True*, *capture_locals=False*)**
    ([`walk_stack()`](#traceback.walk_stack "traceback.walk_stack")이나 [`walk_tb()`](#traceback.walk_tb "traceback.walk_tb")에서 반환된 것과 같은) 프레임 제너레이터로 `StackSummary` 객체를 생성합니다.

    *limit*가 제공되면, *frame_gen*에서 이 수 만큼의 프레임만 취합니다. *lookup_lines*가 `False`이면, 반환된 [`FrameSummary`](#traceback.FrameSummary "traceback.FrameSummary") 객체는 아직 해당 줄을 읽지 않아서 `StackSummary`를 만드는 비용을 줄입니다 (실제로 포맷되지 않을 수 있다면 유용 할 수 있습니다). *capture_locals*가 `True`이면, 각 `FrameSummary`의 지역 변수는 객체 표현(representation)으로 포착됩니다.

    버전 3.12에서 변경: (*capture_locals*가 `True`일 때) 지역 변수에 대한 [`repr()`](../builtins/functions.md#repr "repr")에서 발생한 예외는 더는 호출자로 전파되지 않습니다.

  **classmethod from_list(*a_list*)**
    제공된 [`FrameSummary`](#traceback.FrameSummary "traceback.FrameSummary") 객체의 리스트나 이전 스타일의 튜플 리스트로 `StackSummary` 객체를 생성합니다. 각 튜플은 *filename*, *lineno*, *name*, *line*을 요소로 하는 4-튜플이어야 합니다.

  **format()**
    인쇄 준비가 된 문자열의 리스트를 반환합니다. 결과 리스트의 각 문자열은 스택의 단일 [프레임](../reference/datamodel.md#frame-objects)에 해당합니다. 각 문자열은 줄 바꿈으로 끝납니다; 소스 텍스트 줄이 있는 항목의 경우, 문자열에 내부 줄 바꿈도 포함될 수 있습니다.

    같은 프레임과 줄의 긴 시퀀스의 경우, 처음 몇 번의 반복이 표시된 다음, 정확한 추가의 반복 횟수를 나타내는 요약 줄이 표시됩니다.

    버전 3.6에서 변경: 반복되는 프레임의 긴 시퀀스가 이제 축약됩니다.

  **format_frame_summary(*frame_summary*)**
    스택에 관련된 [프레임](../reference/datamodel.md#frame-objects) 중 하나를 인쇄하기 위한 문자열을 반환합니다. 이 메서드는 [`StackSummary.format()`](#traceback.StackSummary.format "traceback.StackSummary.format")이 인쇄할 각 [`FrameSummary`](#traceback.FrameSummary "traceback.FrameSummary") 객체에 대해 호출됩니다. `None`을 반환하면, 그 프레임은 출력에서 생략됩니다.

    버전 3.11에 추가.

## `FrameSummary` 객체

버전 3.5에 추가.

`FrameSummary` 객체는 [트레이스백](../reference/datamodel.md#traceback-objects)에서 단일 [프레임](../reference/datamodel.md#frame-objects)을 나타냅니다.

**class traceback.FrameSummary(*filename*, *lineno*, *name*, *, *lookup_line=True*, *locals=None*, *line=None*, *end_lineno=None*, *colno=None*, *end_colno=None*)**
  포맷되거나 인쇄 중인 [트레이스백](../reference/datamodel.md#traceback-objects)이나 스택의 단일 [프레임](../reference/datamodel.md#frame-objects)을 나타냅니다. 선택적으로 문자열로 변환된 버전의 프레임 지역 변수를 포함할 수 있습니다. *lookup_line*이 `False`이면, `FrameSummary`의 [`line`](#traceback.FrameSummary.line "traceback.FrameSummary.line") 어트리뷰트에 액세스할 때까지 ([`tuple`](../builtins/stdtypes.md#tuple "tuple")로 캐스트 할 때도 발생합니다) 소스 코드를 찾지 않습니다. `line`은 직접 제공될 수 있으며, 줄 조회가 전혀 발생하지 않도록 합니다. *locals*는 선택적 지역 변수 매핑이며, 제공되면 변수 표현(representation)은 나중에 표시할 수 있도록 요약에 저장됩니다.

  `FrameSummary` 인스턴스에는 다음과 같은 어트리뷰트가 있습니다:

  **filename**
    이 프레임의 소스 코드 파일명. [프레임 객체](../reference/datamodel.md#frame-objects) *f*에서 [`f.f_code.co_filename`](../reference/datamodel.md#codeobject.co_filename "codeobject.co_filename")에 접근하는 것과 동등합니다.

  **lineno**
    이 프레임의 소스 코드 줄 번호.

  **name**
    [프레임 객체](../reference/datamodel.md#frame-objects) *f*에서 [`f.f_code.co_name`](../reference/datamodel.md#codeobject.co_name "codeobject.co_name")에 접근하는 것과 동등합니다.

  **line**
    선행과 후행 공백이 제거된 [`lineno`](#traceback.FrameSummary.lineno "traceback.FrameSummary.lineno")의 소스 줄. 소스를 사용할 수 없으면, `None`입니다.

  **end_lineno**
    이 프레임의 소스 코드의 마지막 줄 번호. 기본적으로, `lineno`로 설정되며 인덱스는 1부터 시작합니다.

    버전 3.13에서 변경: 기본값이 `None`에서 `lineno`로 변경되었습니다.

  **colno**
    이 프레임의 소스 코드의 열 번호. 기본적으로, `None`이며 인덱스는 0부터 시작합니다.

  **end_colno**
    이 프레임의 소스 코드의 마지막 열 번호. 기본적으로, `None`이며 인덱스는 0부터 시작합니다.

## 모듈 수준 함수를 사용하는 예제

이 간단한 예제는 표준 파이썬 대화식 인터프리터 루프와 비슷하지만 (하지만 덜 유용한) 기본적인 읽기-평가-인쇄 루프를 구현합니다. 인터프리터 루프의 더욱 완전한 구현은 [`code`](code.md#module-code "code: Facilities to implement read-eval-print loops.") 모듈을 참조하십시오.

```python
import sys, traceback

def run_user_code(envdir):
    source = input(">>> ")
    try:
        exec(source, envdir)
    except Exception:
        print("Exception in user code:")
        print("-"*60)
        traceback.print_exc(file=sys.stdout)
        print("-"*60)

envdir = {}
while True:
    run_user_code(envdir)
```

다음 예제는 예외와 추적을 인쇄하고 포맷하는 다양한 방법을 보여줍니다:

```python
import sys, traceback

def lumberjack():
    bright_side_of_life()

def bright_side_of_life():
    return tuple()[0]

try:
    lumberjack()
except IndexError as exc:
    print("*** print_tb:")
    traceback.print_tb(exc.__traceback__, limit=1, file=sys.stdout)
    print("*** print_exception:")
    traceback.print_exception(exc, limit=2, file=sys.stdout)
    print("*** print_exc:")
    traceback.print_exc(limit=2, file=sys.stdout)
    print("*** format_exc, first and last line:")
    formatted_lines = traceback.format_exc().splitlines()
    print(formatted_lines[0])
    print(formatted_lines[-1])
    print("*** format_exception:")
    print(repr(traceback.format_exception(exc)))
    print("*** extract_tb:")
    print(repr(traceback.extract_tb(exc.__traceback__)))
    print("*** format_tb:")
    print(repr(traceback.format_tb(exc.__traceback__)))
    print("*** tb_lineno:", exc.__traceback__.tb_lineno)
```

예제의 출력은 다음과 유사합니다:

```text
*** print_tb:
  File "<doctest...>", line 10, in <module>
    lumberjack()
    ~~~~~~~~~~^^
*** print_exception:
Traceback (most recent call last):
  File "<doctest...>", line 10, in <module>
    lumberjack()
    ~~~~~~~~~~^^
  File "<doctest...>", line 4, in lumberjack
    bright_side_of_life()
    ~~~~~~~~~~~~~~~~~~~^^
IndexError: tuple index out of range
*** print_exc:
Traceback (most recent call last):
  File "<doctest...>", line 10, in <module>
    lumberjack()
    ~~~~~~~~~~^^
  File "<doctest...>", line 4, in lumberjack
    bright_side_of_life()
    ~~~~~~~~~~~~~~~~~~~^^
IndexError: tuple index out of range
*** format_exc, first and last line:
Traceback (most recent call last):
IndexError: tuple index out of range
*** format_exception:
['Traceback (most recent call last):\n',
 '  File "<doctest default[0]>", line 10, in <module>\n    lumberjack()\n    ~~~~~~~~~~^^\n',
 '  File "<doctest default[0]>", line 4, in lumberjack\n    bright_side_of_life()\n    ~~~~~~~~~~~~~~~~~~~^^\n',
 '  File "<doctest default[0]>", line 7, in bright_side_of_life\n    return tuple()[0]\n           ~~~~~~~^^^\n',
 'IndexError: tuple index out of range\n']
*** extract_tb:
[<FrameSummary file <doctest...>, line 10 in <module>>,
 <FrameSummary file <doctest...>, line 4 in lumberjack>,
 <FrameSummary file <doctest...>, line 7 in bright_side_of_life>]
*** format_tb:
['  File "<doctest default[0]>", line 10, in <module>\n    lumberjack()\n    ~~~~~~~~~~^^\n',
 '  File "<doctest default[0]>", line 4, in lumberjack\n    bright_side_of_life()\n    ~~~~~~~~~~~~~~~~~~~^^\n',
 '  File "<doctest default[0]>", line 7, in bright_side_of_life\n    return tuple()[0]\n           ~~~~~~~^^^\n']
*** tb_lineno: 10
```

다음 예제는 스택을 인쇄하고 포맷하는 다양한 방법을 보여줍니다:

```python
>>> import traceback
>>> def another_function():
...     lumberstack()
...
>>> def lumberstack():
...     traceback.print_stack()
...     print(repr(traceback.extract_stack()))
...     print(repr(traceback.format_stack()))
...
>>> another_function()
  File "<doctest>", line 10, in <module>
    another_function()
  File "<doctest>", line 3, in another_function
    lumberstack()
  File "<doctest>", line 6, in lumberstack
    traceback.print_stack()
[('<doctest>', 10, '<module>', 'another_function()'),
 ('<doctest>', 3, 'another_function', 'lumberstack()'),
 ('<doctest>', 7, 'lumberstack', 'print(repr(traceback.extract_stack()))')]
['  File "<doctest>", line 10, in <module>\n    another_function()\n',
 '  File "<doctest>", line 3, in another_function\n    lumberstack()\n',
 '  File "<doctest>", line 8, in lumberstack\n    print(repr(traceback.format_stack()))\n']
```

이 마지막 예제는 마지막 몇 가지 포매팅 함수를 예시합니다:

```pycon
>>> import traceback
>>> traceback.format_list([('spam.py', 3, '<module>', 'spam.eggs()'),
...                        ('eggs.py', 42, 'eggs', 'return "bacon"')])
['  File "spam.py", line 3, in <module>\n    spam.eggs()\n',
 '  File "eggs.py", line 42, in eggs\n    return "bacon"\n']
>>> an_error = IndexError('tuple index out of range')
>>> traceback.format_exception_only(an_error)
['IndexError: tuple index out of range\n']
```

## [`TracebackException`](#traceback.TracebackException "traceback.TracebackException")을 사용하는 예제

도우미 클래스를 사용하면, 더 많은 옵션을 사용할 수 있습니다:

```python
>>> import sys
>>> from traceback import TracebackException
>>>
>>> def lumberjack():
...     bright_side_of_life()
...
>>> def bright_side_of_life():
...     t = "bright", "side", "of", "life"
...     return t[5]
...
>>> try:
...     lumberjack()
... except IndexError as e:
...     exc = e
...
>>> try:
...     try:
...         lumberjack()
...     except:
...         1/0
... except Exception as e:
...     chained_exc = e
...
>>> # limit 는 모듈 수준 함수처럼 작동합니다
>>> TracebackException.from_exception(exc, limit=-2).print()
Traceback (most recent call last):
  File "<python-input-1>", line 6, in lumberjack
    bright_side_of_life()
    ~~~~~~~~~~~~~~~~~~~^^
  File "<python-input-1>", line 10, in bright_side_of_life
    return t[5]
           ~^^^
IndexError: tuple index out of range

>>> # capture_locals 는 프레임에 지역 변수를 추가합니다
>>> TracebackException.from_exception(exc, limit=-2, capture_locals=True).print()
Traceback (most recent call last):
  File "<python-input-1>", line 6, in lumberjack
    bright_side_of_life()
    ~~~~~~~~~~~~~~~~~~~^^
  File "<python-input-1>", line 10, in bright_side_of_life
    return t[5]
           ~^^^
    t = ("bright", "side", "of", "life")
IndexError: tuple index out of range

>>> # print() 의 *chain* 키워드 인자는 연결된 예외를
>>> # 표시할지를 제어합니다
>>> TracebackException.from_exception(chained_exc).print()
Traceback (most recent call last):
  File "<python-input-19>", line 4, in <module>
    lumberjack()
    ~~~~~~~~~~^^
  File "<python-input-8>", line 7, in lumberjack
    bright_side_of_life()
    ~~~~~~~~~~~~~~~~~~~^^
  File "<python-input-8>", line 11, in bright_side_of_life
    return t[5]
           ~^^^
IndexError: tuple index out of range

During handling of the above exception, another exception occurred:

Traceback (most recent call last):
  File "<python-input-19>", line 6, in <module>
    1/0
    ~^~
ZeroDivisionError: division by zero

>>> TracebackException.from_exception(chained_exc).print(chain=False)
Traceback (most recent call last):
  File "<python-input-19>", line 6, in <module>
    1/0
    ~^~
ZeroDivisionError: division by zero
```
