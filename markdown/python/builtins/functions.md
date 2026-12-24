<!-- 원문: https://docs.python.org/3.15/builtins/functions.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 내장 함수(Built-in functions)

파이썬 인터프리터에는 항상 사용할 수 있는 많은 함수와 형이 내장되어 있습니다. 여기에서 알파벳 순으로 나열합니다.

| 내장 함수 | | | |
| --- | --- | --- | --- |
| **A**  [`abs()`](#abs "abs")  [`aiter()`](#aiter "aiter")  [`all()`](#all "all")  [`anext()`](#anext "anext")  [`any()`](#any "any")  [`ascii()`](#ascii "ascii")    **B**  [`bin()`](#bin "bin")  [`bool()`](#bool "bool")  [`breakpoint()`](#breakpoint "breakpoint")  [`bytearray()`](#func-bytearray)  [`bytes()`](#func-bytes)    **C**  [`callable()`](#callable "callable")  [`chr()`](#chr "chr")  [`classmethod()`](#classmethod "classmethod")  [`compile()`](#compile "compile")  [`complex()`](#complex "complex")    **D**  [`delattr()`](#delattr "delattr")  [`dict()`](#func-dict)  [`dir()`](#dir "dir")  [`divmod()`](#divmod "divmod") | **E**  [`enumerate()`](#enumerate "enumerate")  [`eval()`](#eval "eval")  [`exec()`](#exec "exec")    **F**  [`filter()`](#filter "filter")  [`float()`](#float "float")  [`format()`](#format "format")  [`frozendict()`](#func-frozendict)  [`frozenset()`](#func-frozenset)    **G**  [`getattr()`](#getattr "getattr")  [`globals()`](#globals "globals")    **H**  [`hasattr()`](#hasattr "hasattr")  [`hash()`](#hash "hash")  [`help()`](#help "help")  [`hex()`](#hex "hex")    **I**  [`id()`](#id "id")  [`input()`](#input "input")  [`int()`](#int "int")  [`isinstance()`](#isinstance "isinstance")  [`issubclass()`](#issubclass "issubclass")  [`iter()`](#iter "iter") | **L**  [`len()`](#len "len")  [`list()`](#func-list)  [`locals()`](#locals "locals")    **M**  [`map()`](#map "map")  [`max()`](#max "max")  [`memoryview()`](#func-memoryview)  [`min()`](#min "min")    **N**  [`next()`](#next "next")    **O**  [`object()`](#object "object")  [`oct()`](#oct "oct")  [`open()`](#open "open")  [`ord()`](#ord "ord")    **P**  [`pow()`](#pow "pow")  [`print()`](#print "print")  [`property()`](#property "property") | **R**  [`range()`](#func-range)  [`repr()`](#repr "repr")  [`reversed()`](#reversed "reversed")  [`round()`](#round "round")    **S**  [`set()`](#func-set)  [`setattr()`](#setattr "setattr")  [`sentinel()`](#sentinel "sentinel")  [`slice()`](#slice "slice")  [`sorted()`](#sorted "sorted")  [`staticmethod()`](#staticmethod "staticmethod")  [`str()`](#func-str)  [`sum()`](#sum "sum")  [`super()`](#super "super")    **T**  [`tuple()`](#func-tuple)  [`type()`](#type "type")    **V**  [`vars()`](#vars "vars")    **Z**  [`zip()`](#zip "zip")    **_**  [`__import__()`](#import__ "__import__") |

**abs(*number*, */*)**
  숫자의 절댓값을 반환합니다. 인자는 정수, 부동 소수점 숫자 또는 [`__abs__()`](../reference/datamodel.md#object.__abs__ "object.__abs__")를 구현하는 객체일 수 있습니다. 인자가 복소수면 그 크기가 반환됩니다.

**aiter(*async_iterable*, */*)**
  [비동기 이터러블](../glossary.md#term-asynchronous-iterable)에 대한 [비동기 이터레이터](../glossary.md#term-asynchronous-iterator)를 반환합니다. `x.__aiter__()`를 호출하는 것과 동등합니다.

  참고: [`iter()`](#iter "iter")와 달리, [`aiter()`](#aiter "aiter")에는 인자가 2개인 변형이 없습니다.

  버전 3.10에 추가.

**all(*iterable*, */*)**
  *iterable* 의 모든 요소가 참이면 (또는 iterable 이 비어있으면) `True` 를 돌려줍니다. 다음과 동등합니다:

  ```python
  def all(iterable):
      for element in iterable:
          if not element:
              return False
      return True
  ```

**awaitable anext(*async_iterator*, */*)**

**awaitable anext(*async_iterator*, *default*, */*)**
  어웨이트할 때, 주어진 [비동기 이터레이터](../glossary.md#term-asynchronous-iterator)의 다음 항목을 반환하거나, *default*가 주어졌고 이터레이터가 [소진](../glossary.md#term-exhausted)되었으면 *default*를 반환합니다.

  이것은 내장 함수 [`next()`](#next "next")의 비동기 변형이며, 비슷하게 동작합니다.

  *async_iterator*의 [`__anext__()`](../reference/datamodel.md#object.__anext__ "object.__anext__") 메서드를 호출하여 [어웨이터블](../glossary.md#term-awaitable)을 반환합니다. 이것을 어웨이트하면 이터레이터의 다음 값을 반환합니다. *default*가 주어지면 이터레이터가 소진되었을 때 이 값이 반환되고, 그렇지 않으면 [`StopAsyncIteration`](exceptions.md#StopAsyncIteration "StopAsyncIteration")이 발생합니다.

  버전 3.10에 추가.

**any(*iterable*, */*)**
  *iterable* 의 요소 중 어느 하나라도 참이면 `True` 를 돌려줍니다. iterable이 비어 있으면 `False` 를 돌려줍니다. 다음과 동등합니다:

  ```python
  def any(iterable):
      for element in iterable:
          if element:
              return True
      return False
  ```

**ascii(*object*, */*)**
  [`repr()`](#repr "repr")처럼 객체의 인쇄 가능한 표현을 담은 문자열을 반환하지만, `repr()`이 반환한 문자열에 있는 비 ASCII 문자는 `\x`, `\u` 또는 `\U` 이스케이프를 사용하여 이스케이프 합니다. 이것은 파이썬 2의 `repr()`이 반환하는 것과 비슷한 문자열을 만듭니다.

**bin(*integer*, */*)**
  정수를 “0b”가 앞에 붙은 이진 문자열로 변환합니다. 결과는 유효한 파이썬 표현식입니다. *integer*가 파이썬 [`int`](#int "int") 객체가 아니면, 정수를 반환하는 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__") 메서드를 정의해야 합니다. 몇 가지 예:

  ```python
  >>> bin(3)
  '0b11'
  >>> bin(-10)
  '-0b1010'
  ```

  접두사 “0b”가 필요한지 아닌지에 따라 다음 방법 중 하나를 사용할 수 있습니다.

  ```python
  >>> format(14, '#b'), format(14, 'b')
  ('0b1110', '1110')
  >>> f'{14:#b}', f'{14:b}'
  ('0b1110', '1110')
  ```

  음수를 2의 보수로 표현하려면 [`enum.bin()`](../library/enum.md#enum.bin "enum.bin")도 참조하세요.

  자세한 내용은 [`format()`](#format "format")을 보세요.

**class bool(*object=False*, */*)**
  불리언 값, 즉 `True`나 `False` 중 하나를 반환합니다. 인자는 표준 [논리값 검사 절차](stdtypes.md#truth)를 사용하여 변환됩니다. 인자가 거짓이거나 생략되면 `False`를 반환하고, 그렇지 않으면 `True`를 반환합니다. [`bool`](#bool "bool") 클래스는 [`int`](#int "int")의 서브 클래스입니다 ([숫자 형 — int, float, complex](stdtypes.md#typesnumeric)을 참조하세요). 더 이상 서브 클래싱할 수 없습니다. 인스턴스는 `False`와 `True`뿐입니다 ([불리언 형 - bool](stdtypes.md#typebool)을 참조하세요).

  버전 3.7에서 변경: 이제 매개변수는 위치 전용입니다.

**breakpoint(args*, *kws*)**
  이 함수는 호출 지점에서 디버거로 진입하게 합니다. 구체적으로, [`sys.breakpointhook()`](../library/sys.md#sys.breakpointhook "sys.breakpointhook")을 호출하면서 `args`와 `kws`를 그대로 전달합니다. 기본적으로, `sys.breakpointhook()`은 인자 없이 [`pdb.set_trace()`](../library/pdb.md#pdb.set_trace "pdb.set_trace")를 호출합니다. 이 경우, 이 함수는 순전히 편의 함수여서 디버거에 들어가기 위해 [`pdb`](../library/pdb.md#module-pdb "pdb: The Python debugger for interactive interpreters.")를 명시적으로 임포트하거나 많은 코드를 입력하지 않아도 됩니다. 그러나 `sys.breakpointhook()`은 다른 함수로 설정될 수 있으며, [`breakpoint()`](#breakpoint "breakpoint")는 자동으로 그것을 호출하여 원하는 디버거로 진입할 수 있게 합니다. `sys.breakpointhook()`에 접근할 수 없으면, 이 함수는 [`RuntimeError`](exceptions.md#RuntimeError "RuntimeError")를 발생시킵니다.

  기본적으로, [`breakpoint()`](#breakpoint "breakpoint")의 동작은 [`PYTHONBREAKPOINT`](../using/cmdline.md#envvar-PYTHONBREAKPOINT) 환경 변수로 변경할 수 있습니다. 사용법에 대한 자세한 내용은 [`sys.breakpointhook()`](../library/sys.md#sys.breakpointhook "sys.breakpointhook")을 참조하세요.

  [`sys.breakpointhook()`](../library/sys.md#sys.breakpointhook "sys.breakpointhook")이 교체되었으면 이것이 보장되지 않는다는 점에 유의하세요.

  `breakpointhook`을 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `builtins.breakpoint`를 발생시킵니다.

  버전 3.7에 추가.

**class bytearray(*source=b''*)**

**class bytearray(*source*, *encoding*, *errors='strict'*)**
  새로운 바이트 배열을 돌려줍니다. [`bytearray`](stdtypes.md#bytearray "bytearray") 클래스는 0 <= x < 256 범위에 있는 정수의 가변 시퀀스입니다. [`bytes`](stdtypes.md#bytes "bytes") 형이 가진 대부분의 메서드뿐만 아니라 ([바이트열 과 바이트 배열 연산](stdtypes.md#bytes-methods) 를 보세요), [가변 시퀀스 형](stdtypes.md#typesseq-mutable) 에 기술된 가변 시퀀스의 일반적인 메서드 대부분을 갖고 있습니다.

  선택적 *source* 매개변수는 몇 가지 다른 방법으로 배열을 초기화하는 데 사용할 수 있습니다:

  - *문자열* 이면, 반드시 *encoding* 매개변수도 제공해야 합니다 (그리고 선택적으로 *errors* 도); 그러면 [`bytearray()`](stdtypes.md#bytearray "bytearray") 는 [`str.encode()`](stdtypes.md#str.encode "str.encode") 를 사용하여 문자열을 바이트로 변환합니다.
  - *정수* 면, 배열은 그 크기를 갖고, 널 바이트로 초기화됩니다.
  - [버퍼 인터페이스](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects)를 제공하는 객체면, 객체의 읽기 전용 버퍼가 바이트 배열을 초기화하는 데 사용됩니다.
  - *이터러블* 이면, 범위 `0 <= x < 256` 의 정수를 제공하는 이터러블이어야 하고, 그 값들이 배열의 초기 내용물로 사용됩니다.

  인자가 없으면 크기 0의 배열이 만들어집니다.

  [바이너리 시퀀스 형 — bytes, bytearray, memoryview](stdtypes.md#binaryseq)와 [바이트 배열 객체](stdtypes.md#typebytearray) 도 보세요.

**class bytes(*source=b''*)**

**class bytes(*source*, *encoding*, *errors='strict'*)**
  `0 <= x < 256` 범위에 있는 정수의 불변 시퀀스인 새 “bytes” 객체를 반환합니다. [`bytes`](stdtypes.md#bytes "bytes")는 [`bytearray`](stdtypes.md#bytearray "bytearray")의 불변 버전이며, 객체를 변경하지 않는 같은 메서드들과 같은 인덱싱 및 슬라이싱 동작을 제공합니다.

  따라서 생성자 인자는 [`bytearray()`](stdtypes.md#bytearray "bytearray") 와 같이 해석됩니다.

  바이트열 객체는 리터럴을 사용하여 만들 수도 있습니다 ([문자열과 바이트열 리터럴](../reference/lexical_analysis.md#strings) 를 보세요).

  [바이너리 시퀀스 형 — bytes, bytearray, memoryview](stdtypes.md#binaryseq), [바이트열 객체](stdtypes.md#typebytes) 및 [바이트열 과 바이트 배열 연산](stdtypes.md#bytes-methods) 도 보세요.

**callable(*object*, */*)**
  *object* 인자가 콜러블인 것으로 보이면 [`True`](constants.md#True "True")를, 그렇지 않으면 [`False`](constants.md#False "False")를 반환합니다. `True`를 반환하더라도 여전히 호출이 실패할 수 있지만, `False`면 *object*를 호출하는 것은 절대 성공하지 못합니다. 클래스는 콜러블이라는 점에 유의하세요 (클래스를 호출하면 새 인스턴스를 반환합니다). 인스턴스는 클래스에 [`__call__()`](../reference/datamodel.md#object.__call__ "object.__call__") 메서드가 있으면 콜러블입니다.

  버전 3.2에 추가: 이 함수는 파이썬 3.0에서 먼저 제거된 다음 파이썬 3.2에서 다시 도입했습니다.

**chr(*codepoint*, */*)**
  지정된 유니코드 코드 포인트를 갖는 문자를 나타내는 문자열을 반환합니다. 예를 들어, `chr(97)`은 문자열 `'a'`를 반환하고, `chr(8364)`는 문자열 `'€'`를 반환합니다. 이것은 [`ord()`](#ord "ord")의 역입니다.

  인자의 유효한 범위는 0에서 1,114,111(16진수로 0x10FFFF)까지입니다. 이 범위를 벗어나면 [`ValueError`](exceptions.md#ValueError "ValueError")가 발생합니다.

**@classmethod**
  메서드를 클래스 메서드로 변환합니다.

  클래스 메서드는 인스턴스 메서드가 인스턴스를 받는 것처럼 클래스를 묵시적인 첫 번째 인자로 받습니다. 클래스 메서드를 선언하려면 이 관용구를 사용하세요:

  ```python
  class C:
      @classmethod
      def f(cls, arg1, arg2): ...
  ```

  `@classmethod` 형식은 함수 [데코레이터](../glossary.md#term-decorator) 입니다 – 자세한 내용은 [함수 정의](../reference/compound_stmts.md#function)를 보세요.

  클래스 메서드는 클래스 (`C.f()` 처럼) 또는 인스턴스 (`C().f()` 처럼) 를 통해 호출할 수 있습니다. 인스턴스는 클래스만 참조하고 무시됩니다. 파생 클래스에 대해 클래스 메서드가 호출되면, 파생 클래스 객체가 묵시적인 첫 번째 인자로 전달됩니다.

  클래스 메서드는 C++ 또는 자바의 정적 메서드와 다릅니다. 그것들을 원하면, 이 섹션의 [`staticmethod()`](#staticmethod "staticmethod")를 보세요. 클래스 메서드에 대한 더 자세한 정보는, [표준형 계층](../reference/datamodel.md#types)을 참고하세요.

  버전 3.9에서 변경: 클래스 메서드는 이제 [`property()`](#property "property")와 같은 다른 [디스크립터](../glossary.md#term-descriptor)를 래핑 할 수 있습니다.

  버전 3.10에서 변경: 이제 클래스 메서드는 메서드 어트리뷰트([`__module__`](../reference/datamodel.md#function.__module__ "function.__module__"), [`__name__`](../reference/datamodel.md#function.__name__ "function.__name__"), [`__qualname__`](../reference/datamodel.md#function.__qualname__ "function.__qualname__"), [`__doc__`](../reference/datamodel.md#function.__doc__ "function.__doc__") 및 [`__annotations__`](../reference/datamodel.md#function.__annotations__ "function.__annotations__"))를 상속하고 새 `__wrapped__` 어트리뷰트를 갖습니다.

  Deprecated since version 3.11, removed in version 3.13: 클래스 메서드는 더 이상 [`property()`](#property "property")와 같은 다른 [디스크립터](../glossary.md#term-descriptor)를 감쌀 수 없습니다.

**compile(*source*, *filename*, *mode*, *flags=0*, *dont_inherit=False*, *optimize=-1*, *, *module=None*)**
  *source* 를 코드 또는 AST 객체로 컴파일합니다. 코드 객체는 [`exec()`](#exec "exec") 또는 [`eval()`](#eval "eval") 로 실행할 수 있습니다. *source* 는 일반 문자열, 바이트열 또는 AST 객체 일 수 있습니다. AST 객체로 작업하는 방법에 대한 정보는 [`ast`](../library/ast.md#module-ast "ast: Abstract Syntax Tree classes and manipulation.") 모듈 문서를 참조하세요.

  *filename* 인자는 코드를 읽은 파일을 제공해야 합니다; 파일에서 읽지 않으면 인식 가능한 값을 전달합니다 (`'<string>'` 이 일반적으로 사용됩니다).

  *mode* 인자는 어떤 종류의 코드를 컴파일해야 하는지 지정합니다. *source*가 문장의 시퀀스로 구성되면 `'exec'`, 단일 표현식으로 구성되면 `'eval'`, 단일 대화형 문장으로 구성되면 `'single'`일 수 있습니다 (마지막의 경우, `None`이 아닌 다른 값으로 평가되는 표현식 문장은 인쇄됩니다). *source*가 함수 형 시그니처(예를 들어 `\ (int) -> str`)로 구성되면 `'func_type'`일 수도 있습니다. 자세한 내용은 [`ast.parse()`](../library/ast.md#ast.parse "ast.parse")를 참조하세요. 이 모드에는 *flags*에 [`ast.PyCF_ONLY_AST`](../library/ast.md#ast.PyCF_ONLY_AST "ast.PyCF_ONLY_AST")를 전달해야 합니다.

  선택적 인자 *flags* 와 *dont_inherit* 는 어떤 [컴파일러 옵션](../library/ast.md#ast-compiler-flags)이 활성화되어야 하고 어떤 [퓨처 기능](../reference/simple_stmts.md#future)이 허락되어야 하는지 제어합니다. 둘 다 제공되지 않는 경우 (또는 둘 다 0의 경우), 코드는 [`compile()`](#compile "compile") 을 호출하는 코드에 적용되고 있는 것과 같은 플래그로 컴파일됩니다. *flags* 인자가 주어지고, *dont_inherit* 가 없으면 (또는 0) 원래 사용될 것에 더해 *flags* 인자로 지정된 컴파일러 옵션과 퓨처 문이 사용됩니다. *dont_inherit* 가 0이 아닌 정수면 *flags* 인자가 사용됩니다 – 둘러싼 코드의 플래그(퓨처 기능과 컴파일러 옵션)는 무시됩니다.

  컴파일러 옵션과 퓨처 문은 여러 개의 옵션을 지정하기 위해 비트 OR 될 수 있는 비트에 의해 지정됩니다. 주어진 퓨처 기능을 지정하는 데 필요한 비트 필드는 [`__future__`](../library/__future__.md#module-__future__ "__future__: Future statement definitions") 모듈의 [`_Feature`](../library/__future__.md#future__._Feature "__future__._Feature") 인스턴스에서 [`compiler_flag`](../library/__future__.md#future__._Feature.compiler_flag "__future__._Feature.compiler_flag") 어트리뷰트로 찾을 수 있습니다. [컴파일러 플래그](../library/ast.md#ast-compiler-flags)는 `PyCF_` 접두사로 [`ast`](../library/ast.md#module-ast "ast: Abstract Syntax Tree classes and manipulation.") 모듈에서 찾을 수 있습니다.

  인자 *optimize* 는 컴파일러의 최적화 수준을 지정합니다; 기본값 `-1` 은 [`-O`](../using/cmdline.md#cmdoption-O) 옵션에 의해 주어진 인터프리터의 최적화 수준을 선택합니다. 명시적 수준은 `0` (최적화 없음, `__debug__` 이 참입니다), `1` (assert가 제거됩니다, `__debug__` 이 거짓입니다) 또는 `2` 다 (독스트링도 제거됩니다).

  선택적 인자 *module*은 모듈 이름을 지정합니다. 모듈 이름으로 문법 경고를 모호하지 않게 [필터링](../library/warnings.md#warning-filter)하는 데 필요합니다.

  이 함수는 컴파일되는 소스가 유효하지 않으면 [`SyntaxError`](exceptions.md#SyntaxError "SyntaxError")를 발생시키는데, *source*가 널 문자를 포함하거나 디코딩될 수 없는 경우도 포함됩니다. *mode*나 *flags*가 유효하지 않거나 문자열 *source*가 서로게이트 문자를 포함하면 [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다. *source*가 구문 분석하거나 컴파일하기에 너무 복잡하면(예를 들어 수천 개의 중첩된 연산자가 있는 표현식) [`MemoryError`](exceptions.md#MemoryError "MemoryError")나 [`RecursionError`](exceptions.md#RecursionError "RecursionError")를, *source*가 너무 크면 [`OverflowError`](exceptions.md#OverflowError "OverflowError")를 발생시킵니다.

  파이썬 코드를 AST 표현으로 파싱하려면, [`ast.parse()`](../library/ast.md#ast.parse "ast.parse") 를 보세요.

  `source`와 `filename`을 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `compile`을 발생시킵니다. 이 이벤트는 묵시적 컴파일로 인해 발생할 수도 있습니다.

  참고

  `'single'` 또는 `'eval'` mode로 여러 줄 코드를 가진 문자열을 컴파일할 때, 적어도 하나의 개행 문자로 입력을 끝내야 합니다. 이것은 [`code`](../library/code.md#module-code "code: Facilities to implement read-eval-print loops.") 모듈에서 문장이 불완전한지 완전한지를 쉽게 탐지하게 하기 위함입니다.

  경고

  파이썬의 AST 컴파일러에서 스택 깊이 제한으로 인해, AST 객체로 컴파일할 때 충분히 크고 복잡한 문자열로 파이썬 인터프리터가 크래시를 일으키도록 만들 수 있습니다.

  버전 3.2에서 변경: 윈도우와 Mac 줄 넘김을 사용할 수 있게 되었습니다. 또한, `'exec'` 모드의 입력이 더 이상 줄 넘김으로 끝날 필요가 없습니다. *optimize* 매개변수가 추가되었습니다.

  버전 3.5에서 변경: 이전에는, *source* 에서 널 바이트가 발견될 때 [`TypeError`](exceptions.md#TypeError "TypeError") 가 발생했습니다.

  버전 3.8에서 변경: 이제 `ast.PyCF_ALLOW_TOP_LEVEL_AWAIT`를 flags로 전달하여 최상위 수준 `await`, `async for` 및 `async with`를 지원할 수 있습니다.

  버전 3.8에서 변경: `mode='func_type'` 지원이 추가되었습니다.

  버전 3.12에서 변경: *source*에서 널 바이트가 발견될 때 [`ValueError`](exceptions.md#ValueError "ValueError") 대신 [`SyntaxError`](exceptions.md#SyntaxError "SyntaxError")가 발생합니다.

  버전 3.15에서 변경: *module* 매개 변수를 추가했습니다.

**class complex(*number=0*, */*)**

**class complex(*string*, */*)**

**class complex(*real=0*, *imag=0*)**
  단일 문자열이나 숫자를 복소수로 변환하거나, 실수부와 허수부로부터 복소수를 만듭니다.

  예:

  ```pycon
  >>> complex('+1.23')
  (1.23+0j)
  >>> complex('-4.5j')
  -4.5j
  >>> complex('-1.23+4.5j')
  (-1.23+4.5j)
  >>> complex('\t( -1.23+4.5J )\n')
  (-1.23+4.5j)
  >>> complex('-Infinity+NaNj')
  (-inf+nanj)
  >>> complex(1.23)
  (1.23+0j)
  >>> complex(imag=-4.5)
  -4.5j
  >>> complex(-1.23, 4.5)
  (-1.23+4.5j)
  ```

  인자가 문자열이면, 실수부([`float()`](#float "float")와 같은 형식) 또는 허수부(같은 형식이지만 `'j'`나 `'J'` 접미사가 붙은 것), 또는 실수부와 허수부 모두(이 경우 허수부의 부호는 필수입니다)를 포함해야 합니다. 문자열은 선택적으로 공백과 둥근 괄호 `'('`와 `')'`로 둘러싸일 수 있으며, 이들은 무시됩니다. 문자열은 `'+'`, `'-'`, `'j'`나 `'J'` 접미사, 십진수 사이에 공백을 포함해서는 안 됩니다. 예를 들어, `complex('1+2j')`는 괜찮지만, `complex('1 + 2j')`는 [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다. 더 정확하게는, 괄호와 선행 및 후행 공백 문자를 제거한 후의 입력이 다음 문법의 [`complexvalue`](#grammar-token-float-complexvalue) 생성 규칙을 준수해야 합니다:

  ```

  complexvalue: floatvalue |
                floatvalue ("j" | "J") |
                floatvalue sign absfloatvalue ("j" | "J")
  ```

  인자가 숫자면, 생성자는 [`int`](#int "int")와 [`float`](#float "float")처럼 숫자 변환 역할을 합니다. 일반 파이썬 객체 `x`의 경우, `complex(x)`는 `x.__complex__()`로 위임합니다. [`__complex__()`](../reference/datamodel.md#object.__complex__ "object.__complex__")가 정의되지 않았으면 [`__float__()`](../reference/datamodel.md#object.__float__ "object.__float__")로 대체합니다. `__float__()`가 정의되지 않았으면 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__")로 대체합니다.

  두 개의 인자가 제공되거나 키워드 인자가 사용되면, 각 인자는 모든 숫자 형(복소수 포함)일 수 있습니다. 두 인자가 모두 실수면, 실수부가 *real*이고 허수부가 *imag*인 복소수를 반환합니다. 두 인자가 모두 복소수면, 실수부가 `real.real-imag.imag`이고 허수부가 `real.imag+imag.real`인 복소수를 반환합니다. 인자 중 하나가 실수면, 위 표현식에서 그 실수부만 사용됩니다.

  단일 숫자 인자만 받아들이는 [`complex.from_number()`](stdtypes.md#complex.from_number "complex.from_number")도 참조하세요.

  모든 인자가 생략되면, `0j`를 반환합니다.

  복소수 형은 [숫자 형 — int, float, complex](stdtypes.md#typesnumeric) 에서 설명합니다.

  버전 3.6에서 변경: 코드 리터럴 처럼 숫자를 밑줄로 그룹화할 수 있습니다.

  버전 3.8에서 변경: [`__complex__()`](../reference/datamodel.md#object.__complex__ "object.__complex__")와 [`__float__()`](../reference/datamodel.md#object.__float__ "object.__float__")가 정의되지 않았으면 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__")로 대체합니다.

  버전 3.14부터 폐지됨: 이제 복소수를 *real*이나 *imag* 인자로 전달하는 것은 폐지되었습니다. 단일 위치 인자로만 전달해야 합니다.

**delattr(*object*, *name*, */*)**
  이것은 [`setattr()`](#setattr "setattr")의 친척입니다. 인자는 객체와 문자열입니다. 문자열은 객체의 어트리뷰트 중 하나의 이름이어야 합니다. 이 함수는 객체가 허용하는 경우 명명된 어트리뷰트를 삭제합니다. 예를 들어, `delattr(x, 'foobar')`는 `del x.foobar`와 동등합니다. *name*이 파이썬 식별자일 필요는 없습니다 (`setattr()`를 참조하세요).

**class dict(*kwargs*)**

**class dict(*mapping*, */*, *kwargs*)**

**class dict(*iterable*, */*, *kwargs*)**
  새 딕셔너리를 만듭니다. [`dict`](stdtypes.md#dict "dict") 객체는 딕셔너리 클래스입니다. 이 클래스에 대한 설명서는 [매핑 형: dict, frozendict](stdtypes.md#typesmapping)도 참조하세요.

  다른 컨테이너는 내장 [`frozendict`](stdtypes.md#frozendict "frozendict"), [`list`](stdtypes.md#list "list"), [`set`](stdtypes.md#set "set"), [`tuple`](stdtypes.md#tuple "tuple") 클래스와 [`collections`](../library/collections.md#module-collections "collections: Container datatypes") 모듈을 참조하세요.

**dir()**

**dir(*object*, */*)**
  인자가 없으면, 현재 지역 스코프에 있는 이름들의 리스트를 돌려줍니다. 인자가 있으면, 해당 객체에 유효한 어트리뷰트들의 리스트를 돌려주려고 시도합니다.

  객체에 [`__dir__()`](../reference/datamodel.md#object.__dir__ "object.__dir__")이라는 메서드가 있으면, 이 메서드가 호출되며 어트리뷰트 리스트를 반환해야 합니다. 이를 통해 사용자 정의 [`__getattr__()`](../reference/datamodel.md#object.__getattr__ "object.__getattr__")나 [`__getattribute__()`](../reference/datamodel.md#object.__getattribute__ "object.__getattribute__") 함수를 구현하는 객체는 [`dir()`](#dir "dir")이 자신의 어트리뷰트를 보고하는 방식을 사용자 정의할 수 있습니다.

  객체가 [`__dir__()`](../reference/datamodel.md#object.__dir__ "object.__dir__")을 제공하지 않으면, 이 함수는 객체의 [`__dict__`](../reference/datamodel.md#object.__dict__ "object.__dict__") 어트리뷰트(정의된 경우)와 형 객체로부터 정보를 수집하기 위해 최선을 다합니다. 결과 리스트가 반드시 완전하지는 않으며, 객체에 사용자 정의 [`__getattr__()`](../reference/datamodel.md#object.__getattr__ "object.__getattr__")이 있으면 부정확할 수 있습니다.

  기본 [`dir()`](#dir "dir") 메커니즘은 다른 형의 객체에 대해서 다르게 동작하는데, 완전한 정보보다는 가장 적절한 정보를 만들려고 시도하기 때문입니다:

  - 객체가 모듈 객체면, 리스트에는 모듈 어트리뷰트의 이름이 포함됩니다.
  - 객체가 형 또는 클래스 객체면, 리스트에는 그것의 어트리뷰트 이름과 베이스의 어트리뷰트 이름들이 재귀적으로 포함됩니다.
  - 그 밖의 경우, 리스트에는 객체의 어트리뷰트 이름, 해당 클래스의 어트리뷰트 이름 및 해당 클래스의 베이스 클래스들의 어트리뷰트 이름을 재귀적으로 포함합니다.

  결과 리스트는 알파벳 순으로 정렬됩니다. 예를 들어:

  ```python
  >>> import struct
  >>> dir()   # show the names in the module namespace
  ['__builtins__', '__name__', 'struct']
  >>> dir(struct)   # show the names in the struct module
  ['Struct', '__all__', '__builtins__', '__doc__', '__file__',
   '__initializing__', '__loader__', '__name__', '__package__',
   '_clearcache', 'calcsize', 'error', 'pack', 'pack_into',
   'unpack', 'unpack_from']
  >>> class Shape:
  ...     def __dir__(self):
  ...         return ['area', 'perimeter', 'location']
  ...
  >>> s = Shape()
  >>> dir(s)
  ['area', 'location', 'perimeter']
  ```

  참고

  [`dir()`](#dir "dir") 은 주로 대화형 프롬프트에서의 사용 편의를 위해 제공되기 때문에, 엄격하거나 일관되게 정의된 이름 집합을 제공하기보다 흥미로운 이름 집합을 제공하려고 시도하며, 상세한 동작은 배포마다 변경될 수 있습니다. 예를 들어, 인자가 클래스면 메타 클래스 어트리뷰트는 결과 리스트에 없습니다.

**divmod(*a*, *b*, */*)**
  두 개의 (복소수가 아닌) 숫자를 인자로 취하고, 정수 나눗셈을 사용할 때의 몫과 나머지로 구성된 숫자 쌍을 반환합니다. 피연산자의 형이 섞여 있으면 이항 산술 연산자의 규칙이 적용됩니다. 정수의 경우, 결과는 `(a // b, a % b)`와 같습니다. 부동 소수점 숫자의 경우 결과는 `\ (q, a % b)`이며, 여기서 *q*는 보통 `math.floor(a / b)`이지만 그보다 1 작을 수 있습니다. 어떤 경우든 `q * b + a % b`는 *a*에 매우 가깝고, `a % b`가 0이 아니면 *b*와 같은 부호를 가지며, `0 <= abs(a % b) < abs(b)`입니다.

**enumerate(*iterable*, *start=0*)**
  열거 객체를 돌려줍니다. *iterable* 은 시퀀스, [이터레이터](../glossary.md#term-iterator) 또는 이터레이션을 지원하는 다른 객체여야 합니다. [`enumerate()`](#enumerate "enumerate") 에 의해 반환된 이터레이터의 [`__next__()`](stdtypes.md#iterator.__next__ "iterator.__next__") 메서드는 카운트 (기본값 0을 갖는 *start* 부터)와 *iterable* 을 이터레이션 해서 얻어지는 값을 포함하는 튜플을 돌려줍니다.

  ```python
  >>> seasons = ['Spring', 'Summer', 'Fall', 'Winter']
  >>> list(enumerate(seasons))
  [(0, 'Spring'), (1, 'Summer'), (2, 'Fall'), (3, 'Winter')]
  >>> list(enumerate(seasons, start=1))
  [(1, 'Spring'), (2, 'Summer'), (3, 'Fall'), (4, 'Winter')]
  ```

  다음 코드와 동등합니다:

  ```python
  def enumerate(iterable, start=0):
      n = start
      for elem in iterable:
          yield n, elem
          n += 1
  ```

**eval(*source*, */*, *globals=None*, *locals=None*)**
  **매개변수:**
    - **source** ([`str`](stdtypes.md#str "str") | [code object](../reference/datamodel.md#code-objects)) – 파이썬 표현식.
    - **globals** ([`dict`](stdtypes.md#dict "dict") | [`frozendict`](stdtypes.md#frozendict "frozendict") | `None`) – 전역 이름 공간 (기본값: `None`).
    - **locals** ([mapping](../glossary.md#term-mapping) | `None`) – 지역 이름 공간 (기본값: `None`).

  **반환:**
    평가된 표현식의 결과.

  **예외:**
    문법 에러는 예외로 보고됩니다.

  경고

  이 함수는 임의의 코드를 실행합니다. 신뢰할 수 없는 사용자 제공 입력으로 호출하면 보안 취약점이 발생합니다.

  *source* 인자는 *globals*와 *locals* 매핑을 전역 및 지역 이름 공간으로 사용하여 파이썬 표현식(기술적으로 말하면, [표현식 목록](../reference/expressions.md#exprlists))으로 구문 분석되고 평가됩니다. *globals* 딕셔너리가 존재하고 `__builtins__` 키에 대한 값을 포함하지 않으면, *source*가 구문 분석되기 전에 내장 모듈 [`builtins`](../library/builtins.md#module-builtins "builtins: The module that provides the built-in namespace.")의 딕셔너리에 대한 참조가 그 키로 삽입됩니다. `__builtins__`를 재정의하여 사용 가능한 이름을 제한하거나 변경할 수 있지만, 이것은 보안 메커니즘이 **아닙니다**. 실행되는 코드는 여전히 모든 내장 객체에 접근할 수 있습니다. *locals* 매핑이 생략되면 *globals* 딕셔너리가 기본값이 됩니다. 두 매핑이 모두 생략되면, 소스는 [`eval()`](#eval "eval")이 호출된 환경의 *globals*와 *locals*로 실행됩니다. *eval()*은 둘러싸는 환경의 [중첩된 스코프](../glossary.md#term-nested-scope) (비지역)를, `eval()`을 호출하는 스코프에서 이미 참조된 경우에만 (예를 들어 [`nonlocal`](../reference/simple_stmts.md#nonlocal) 문을 통해) 액세스할 수 있다는 점에 유의하세요.

  예:

  ```python
  >>> x = 1
  >>> eval('x+1')
  2
  ```

  ```python
  >>> eval("1, 2")
  (1, 2)
  ```

  이 함수는 임의의 코드 객체(가령 [`compile()`](#compile "compile")로 만든 것)를 실행하는 데에도 사용할 수 있습니다. 이 경우, 문자열 대신 코드 객체를 전달합니다. 코드 객체가 *mode* 인자로 `'exec'`를 사용하여 컴파일되었으면, [`eval()`](#eval "eval")의 반환 값은 `None`이 됩니다.

  힌트: 문장의 동적 실행은 [`exec()`](#exec "exec") 함수에서 지원됩니다. [`globals()`](#globals "globals")와 [`locals()`](#locals "locals") 함수는 각각 현재 전역 및 지역 딕셔너리를 반환하는데, 이는 [`eval()`](#eval "eval")이나 `exec()`에서 사용하도록 전달하는 데 유용할 수 있습니다.

  주어진 소스가 문자열이면, 선행 및 후행 스페이스와 탭이 제거됩니다.

  리터럴만 포함하는 표현식 문자열을 평가하는 함수는 [`ast.literal_eval()`](../library/ast.md#ast.literal_eval "ast.literal_eval")을 참조하세요.

  코드 객체를 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `exec`를 발생시킵니다. 코드 컴파일 이벤트도 발생할 수 있습니다.

  버전 3.13에서 변경: 이제 *globals*와 *locals* 인자를 키워드로 전달할 수 있습니다.

  버전 3.13에서 변경: 기본 *locals* 이름 공간의 의미가 내장 함수 [`locals()`](#locals "locals")에 설명된 대로 조정되었습니다.

  버전 3.15에서 변경: 이제 *globals*가 [`frozendict`](stdtypes.md#frozendict "frozendict")일 수 있습니다.

**exec(*source*, */*, *globals=None*, *locals=None*, *, *closure=None*)**
  경고

  이 함수는 임의의 코드를 실행합니다. 신뢰할 수 없는 사용자 제공 입력으로 호출하면 보안 취약점이 발생합니다.

  이 함수는 파이썬 코드의 동적 실행을 지원합니다. *source*는 문자열이나 코드 객체여야 합니다. 문자열이면, 문자열은 파이썬 문장들의 스위트로 구문 분석된 다음 실행됩니다 (문법 에러가 발생하지 않는 한). 코드 객체면, 단순히 실행됩니다. 모든 경우에, 실행되는 코드는 파일 입력으로 유효해야 합니다 (레퍼런스 매뉴얼의 [파일 입력](../reference/toplevel_components.md#file-input) 절을 참조하세요). [`exec()`](#exec "exec") 함수에 전달된 코드의 문맥 안에서도 [`nonlocal`](../reference/simple_stmts.md#nonlocal), [`yield`](../reference/simple_stmts.md#yield) 및 [`return`](../reference/simple_stmts.md#return) 문은 함수 정의 밖에서 사용할 수 없음에 유의하세요. 반환 값은 `None`입니다.

  모든 경우에, 선택적 부분을 생략하면 코드는 현재 스코프에서 실행됩니다. *globals*만 제공되면, 딕셔너리(딕셔너리의 서브 클래스가 아니라)여야 하며, 전역과 지역 변수 모두에 사용됩니다. *globals*와 *locals*가 주어지면, 각각 전역과 지역 변수에 사용됩니다. 제공되면, *locals*는 임의의 매핑 객체일 수 있습니다. 모듈 수준에서는 전역과 지역이 같은 딕셔너리라는 점을 기억하세요.

  참고

  `exec`가 *globals*와 *locals*로 두 개의 개별 객체를 받으면, 코드는 마치 클래스 정의에 포함된 것처럼 실행됩니다. 이것은 실행된 코드에서 정의된 함수와 클래스가 최상위 수준에서 대입된 변수에 접근할 수 없음을 의미합니다 (“최상위 수준” 변수가 클래스 정의의 클래스 변수로 취급되기 때문입니다).

  *globals* 딕셔너리가 `__builtins__` 키에 대한 값을 포함하지 않으면, 내장 모듈 [`builtins`](../library/builtins.md#module-builtins "builtins: The module that provides the built-in namespace.")의 딕셔너리에 대한 참조가 그 키로 삽입됩니다. `__builtins__`를 재정의하여 사용 가능한 이름을 제한하거나 변경할 수 있지만, 이것은 보안 메커니즘이 **아닙니다**. 실행되는 코드는 여전히 모든 내장 객체에 접근할 수 있습니다.

  *closure* 인자는 클로저, 즉 셀 변수의 튜플을 지정합니다. *source*가 [자유 (클로저) 변수](../glossary.md#term-closure-variable)를 포함하는 코드 객체일 때만 유효합니다. 튜플의 길이는 코드 객체의 [`co_freevars`](../reference/datamodel.md#codeobject.co_freevars "codeobject.co_freevars") 어트리뷰트의 길이와 정확히 일치해야 합니다.

  코드 객체를 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `exec`를 발생시킵니다. 코드 컴파일 이벤트도 발생할 수 있습니다.

  참고

  내장 함수 [`globals()`](#globals "globals")와 [`locals()`](#locals "locals")는 각각 현재 전역 및 지역 이름 공간을 반환하는데, [`exec()`](#exec "exec")의 두 번째와 세 번째 인자로 사용하도록 전달하는 데 유용할 수 있습니다.

  참고

  기본 *locals*는 아래 [`locals()`](#locals "locals") 함수에 설명된 대로 동작합니다. 함수 [`exec()`](#exec "exec")가 반환된 후 코드가 *locals*에 미친 영향을 확인해야 하면 명시적인 *locals* 딕셔너리를 전달하세요.

  버전 3.11에서 변경: *closure* 매개변수가 추가되었습니다.

  버전 3.13에서 변경: 이제 *globals*와 *locals* 인자를 키워드로 전달할 수 있습니다.

  버전 3.13에서 변경: 기본 *locals* 이름 공간의 의미가 내장 함수 [`locals()`](#locals "locals")에 설명된 대로 조정되었습니다.

  버전 3.15에서 변경: 이제 *globals*가 [`frozendict`](stdtypes.md#frozendict "frozendict")일 수 있습니다.

**filter(*function*, *iterable*, */*)**
  *iterable*의 요소 중 *function*이 참인 것들로 이터레이터를 구성합니다. *iterable*은 시퀀스, 이터레이션을 지원하는 컨테이너 또는 이터레이터일 수 있습니다. *function*이 `None`이면, 항등함수를 가정합니다. 즉, *iterable*에서 거짓인 모든 요소가 제거됩니다.

  `filter(function, iterable)` 는 function이 `None` 이 아닐 때 제너레이터 표현식 `\ (item for item in iterable if function(item))` 과, `None` 일 때 `\ (item for item in iterable if item)` 와 동등함에 유의하세요.

  *function*이 거짓인 *iterable*의 요소를 반환하는 보완 함수는 [`itertools.filterfalse()`](../library/itertools.md#itertools.filterfalse "itertools.filterfalse")를 참조하세요.

**class float(*number=0.0*, */*)**

**class float(*string*, */*)**
  숫자나 문자열로 구성한 부동 소수점 숫자를 반환합니다.

  예:

  ```pycon
  >>> float('+1.23')
  1.23
  >>> float('   -12345\n')
  -12345.0
  >>> float('1e-003')
  0.001
  >>> float('+1E6')
  1000000.0
  >>> float('-Infinity')
  -inf
  ```

  인자가 문자열이면 십진수를 포함해야 하며, 선택적으로 앞에 부호가 붙을 수 있고, 선택적으로 공백으로 둘러싸일 수 있습니다. 선택적 부호는 `'+'`나 `'-'`일 수 있습니다. `'+'` 부호는 생성되는 값에 영향을 주지 않습니다. 인자는 NaN(not-a-number)이나 양 또는 음의 무한대를 나타내는 문자열일 수도 있습니다. 더 정확하게는, 선행 및 후행 공백 문자를 제거한 후의 입력이 다음 문법의 [`floatvalue`](#grammar-token-float-floatvalue) 생성 규칙을 준수해야 합니다:

  ```

  sign:          "+" | "-"
  infinity:      "Infinity" | "inf"
  nan:           "nan"
  digit:         <a Unicode decimal digit, i.e. characters in Unicode general category Nd>
  digitpart:     digit (["_"] digit)*
  number:        [digitpart] "." digitpart | digitpart ["."]
  exponent:      ("e" | "E") [sign] digitpart
  floatnumber:   number [exponent]
  absfloatvalue: floatnumber | infinity | nan
  floatvalue:    [sign] absfloatvalue
  ```

  대소 문자는 중요하지 않습니다. 따라서, 예를 들어 “inf”, “Inf”, “INFINITY”, “iNfINity”는 모두 양의 무한대로 허용되는 철자입니다.

  그렇지 않고 인자가 정수나 부동 소수점 숫자면, (파이썬의 부동 소수점 정밀도 내에서) 같은 값을 갖는 부동 소수점 숫자가 반환됩니다. 인자가 파이썬 float의 범위를 벗어나면 [`OverflowError`](exceptions.md#OverflowError "OverflowError")가 발생합니다.

  일반 파이썬 객체 `x`의 경우, `float(x)`는 `x.__float__()`로 위임합니다. [`__float__()`](../reference/datamodel.md#object.__float__ "object.__float__")가 정의되지 않았으면 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__")로 대체합니다.

  숫자 인자만 받아들이는 [`float.from_number()`](stdtypes.md#float.from_number "float.from_number")도 참조하세요.

  인자가 주어지지 않으면, `0.0` 을 돌려줍니다.

  float 형은 [숫자 형 — int, float, complex](stdtypes.md#typesnumeric) 에 설명되어 있습니다.

  버전 3.6에서 변경: 코드 리터럴 처럼 숫자를 밑줄로 그룹화할 수 있습니다.

  버전 3.7에서 변경: 이제 매개변수는 위치 전용입니다.

  버전 3.8에서 변경: [`__float__()`](../reference/datamodel.md#object.__float__ "object.__float__")가 정의되지 않았으면 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__")로 대체합니다.

**format(*value*, *format_spec=''*, */*)**
  *value*를 *format_spec*의 제어에 따라 “포맷된” 표현으로 변환합니다. *format_spec*의 해석은 *value* 인자의 형에 따라 달라집니다. 그러나 대부분의 내장형이 사용하는 표준 포매팅 문법이 있습니다: [포맷 명세 미니 언어](../library/string.md#formatspec).

  기본 *format_spec* 은 빈 문자열이며 일반적으로 [`str(value)`](stdtypes.md#str "str") 를 호출하는 것과 같은 효과를 줍니다.

  `format(value, format_spec)` 호출은 `type(value).__format__(value, format_spec)`로 변환되는데, 값의 [`__format__()`](../reference/datamodel.md#object.__format__ "object.__format__") 메서드를 검색할 때 인스턴스 딕셔너리를 건너뜁니다. 메서드 검색이 [`object`](#object "object")에 도달하고 *format_spec*이 비어 있지 않거나, *format_spec*이나 반환 값이 문자열이 아니면 [`TypeError`](exceptions.md#TypeError "TypeError") 예외가 발생합니다.

  버전 3.4에서 변경: `object().__format__(format_spec)` 은 *format_spec* 이 빈 문자열이 아닌 경우 [`TypeError`](exceptions.md#TypeError "TypeError") 를 일으킵니다.

**class frozendict(*kwargs*)**

**class frozendict(*mapping*, */*, *kwargs*)**

**class frozendict(*iterable*, */*, *kwargs*)**
  새 불변 딕셔너리(frozen dictionary)를 만듭니다. [`frozendict`](stdtypes.md#frozendict "frozendict") 객체는 내장 클래스입니다. 이 클래스에 대한 설명서는 [매핑 형: dict, frozendict](stdtypes.md#typesmapping)도 참조하세요.

  다른 컨테이너는 내장 [`dict`](stdtypes.md#dict "dict"), [`list`](stdtypes.md#list "list"), [`set`](stdtypes.md#set "set"), [`tuple`](stdtypes.md#tuple "tuple") 클래스와 [`collections`](../library/collections.md#module-collections "collections: Container datatypes") 모듈을 참조하세요.

  버전 3.15에 추가.

**class frozenset(*iterable=()*, */*)**
  새 [`frozenset`](stdtypes.md#frozenset "frozenset") 객체를 반환합니다. 선택적으로 *iterable*에서 가져온 요소를 포함합니다. `frozenset`은 내장 클래스입니다. 이 클래스에 대한 설명서는 [집합 형 — set, frozenset](stdtypes.md#types-set)도 참조하세요.

  다른 컨테이너의 경우 [`set`](stdtypes.md#set "set"), [`list`](stdtypes.md#list "list"), [`tuple`](stdtypes.md#tuple "tuple") 및 [`dict`](stdtypes.md#dict "dict") 클래스와 [`collections`](../library/collections.md#module-collections "collections: Container datatypes") 모듈을 보세요.

**getattr(*object*, *name*, */*)**

**getattr(*object*, *name*, *default*, */*)**
  *object*의 명명된 어트리뷰트의 값을 반환합니다. *name*은 문자열이어야 합니다. 문자열이 객체의 어트리뷰트 중 하나의 이름이면, 결과는 그 어트리뷰트의 값입니다. 예를 들어, `getattr(x, 'foobar')`는 `x.foobar`와 동등합니다. 명명된 어트리뷰트가 없으면, *default*가 제공된 경우 그 값이 반환되고, 그렇지 않으면 [`AttributeError`](exceptions.md#AttributeError "AttributeError")가 발생합니다. *name*이 파이썬 식별자일 필요는 없습니다 ([`setattr()`](#setattr "setattr")를 참조하세요).

  참고

  [비공개 이름 뒤섞기](../reference/expressions.md#private-name-mangling)는 컴파일 시간에 일어나므로, 비공개 어트리뷰트(두 개의 밑줄로 시작하는 어트리뷰트)를 [`getattr()`](#getattr "getattr")로 가져오려면 이름을 수동으로 뒤섞어야 합니다.

**globals()**
  현재 모듈 이름 공간을 구현하는 딕셔너리를 반환합니다. 함수 내의 코드에서는, 함수가 정의될 때 설정되며 함수가 어디에서 호출되는지와 상관없이 같게 유지됩니다.

**hasattr(*object*, *name*, */*)**
  인자는 객체와 문자열입니다. 문자열이 객체의 속성 중 하나의 이름이면 결과는 `True` 이고, 그렇지 않으면 `False` 가 됩니다. (이것은 `getattr(object, name)` 을 호출하고 [`AttributeError`](exceptions.md#AttributeError "AttributeError") 를 발생시키는지를 보는 식으로 구현됩니다.)

**hash(*object*, */*)**
  객체의 해시값을 돌려줍니다 (해시가 있는 경우). 해시값은 정수다. 딕셔너리 조회 중에 딕셔너리 키를 빨리 비교하는 데 사용됩니다. 같다고 비교되는 숫자 값은 같은 해시값을 갖습니다 (1과 1.0의 경우와 같이 형이 다른 경우조차도 그렇습니다).

  참고

  사용자 정의 [`__hash__()`](../reference/datamodel.md#object.__hash__ "object.__hash__") 메서드가 있는 객체의 경우, [`hash()`](#hash "hash")는 호스트 기계의 비트 폭에 따라 반환 값을 자른다는 점에 유의하세요.

**help()**

**help(*request*)**
  내장 도움말 시스템을 호출합니다. (이 함수는 대화형 사용을 위한 것입니다.) 인자가 제공되지 않으면, 인터프리터 콘솔에서 대화형 도움말 시스템이 시작됩니다. 인자가 문자열이면 문자열은 모듈, 함수, 클래스, 메서드, 키워드 또는 설명서 주제의 이름으로 조회되고, 도움말 페이지가 콘솔에 인쇄됩니다. 인자가 다른 종류의 객체면, 객체에 대한 도움말 페이지가 만들어집니다.

  [`help()`](#help "help")를 호출할 때 함수의 매개변수 목록에 슬래시(/)가 나타나면, 슬래시 앞의 매개변수들이 위치 전용임을 의미합니다. 자세한 내용은 [위치 전용 매개변수에 대한 FAQ 항목](../faq/programming.md#faq-positional-only-arguments)을 참조하세요.

  이 함수는 [`site`](../library/site.md#module-site "site: Module responsible for site-specific configuration.") 모듈에 의해 내장 이름 공간에 추가됩니다.

  버전 3.4에서 변경: [`pydoc`](../library/pydoc.md#module-pydoc "pydoc: Documentation generator and online help system.") 과 [`inspect`](../library/inspect.md#module-inspect "inspect: Extract information and source code from live objects.") 의 변경 사항은 콜러블의 시그니처가 이제 더 포괄적이고 일관성이 있음을 의미합니다.

**hex(*integer*, */*)**
  정수를 “0x”가 앞에 붙은 소문자 16진수 문자열로 변환합니다. *integer*가 파이썬 [`int`](#int "int") 객체가 아니면, 정수를 반환하는 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__") 메서드를 정의해야 합니다. 몇 가지 예:

  ```python
  >>> hex(255)
  '0xff'
  >>> hex(-42)
  '-0x2a'
  ```

  정수를 대문자 또는 소문자 16진수로, 접두사가 있거나 없는 형태로 변환하려면 다음 방법의 하나를 사용할 수 있습니다:

  ```python
  >>> '%#x' % 255, '%x' % 255, '%X' % 255
  ('0xff', 'ff', 'FF')
  >>> format(255, '#x'), format(255, 'x'), format(255, 'X')
  ('0xff', 'ff', 'FF')
  >>> f'{255:#x}', f'{255:x}', f'{255:X}'
  ('0xff', 'ff', 'FF')
  ```

  자세한 내용은 [`format()`](#format "format")을 보세요.

  16진수 문자열을 진수 16을 사용해서 정수로 변환하려면 [`int()`](#int "int") 도 보세요.

  참고

  float에 대한 16진수 문자열 표현을 얻으려면, [`float.hex()`](stdtypes.md#float.hex "float.hex") 메서드를 사용하세요.

**id(*object*, */*)**
  객체의 “아이덴티티”를 돌려준다. 이것은 객체의 수명 동안 유일하고 바뀌지 않음이 보장되는 정수입니다. 수명이 겹치지 않는 두 개의 객체는 같은 [`id()`](#id "id") 값을 가질 수 있습니다.

  이것은 메모리에 있는 객체의 주소입니다.

  `id` 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `builtins.id`를 발생시킵니다.

**input()**

**input(*prompt*, */*)**
  *prompt* 인자가 있으면, 끝에 개행 문자를 붙이지 않고 표준 출력에 씁니다. 그런 다음 함수는 입력에서 한 줄을 읽고, 문자열로 변환해서 (줄 끝의 줄 바꿈 문자를 제거한다) 돌려줍니다. EOF를 읽으면 [`EOFError`](exceptions.md#EOFError "EOFError") 를 일으킵니다. 예:

  ```python
  >>> s = input('--> ')
  --> Monty Python's Flying Circus
  >>> s
  "Monty Python's Flying Circus"
  ```

  [`readline`](../library/readline.md#module-readline "readline: GNU readline support for Python.") 모듈이 로드되었다면, [`input()`](#input "input") 은 그것을 사용하여 정교한 줄 편집과 히스토리 기능을 제공합니다.

  입력을 읽기 전에 `prompt` 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `builtins.input`을 발생시킵니다.

  입력을 성공적으로 읽은 후 결과와 함께 [감사 이벤트](../library/sys.md#auditing) `builtins.input/result`를 발생시킵니다.

**class int(*number=0*, */*)**

**class int(*string*, */*, *base=10*)**
  숫자나 문자열로 구성한 정수 객체를 반환하거나, 인자가 주어지지 않으면 `0`을 반환합니다.

  예:

  ```pycon
  >>> int(123.45)
  123
  >>> int('123')
  123
  >>> int('   -12_345\n')
  -12345
  >>> int('FACE', 16)
  64206
  >>> int('0xface', 0)
  64206
  >>> int('01110011', base=2)
  115
  ```

  인자가 [`__int__()`](../reference/datamodel.md#object.__int__ "object.__int__")를 정의하면, `int(x)`는 `x.__int__()`를 반환합니다. 인자가 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__")를 정의하면, `x.__index__()`를 반환합니다. 부동 소수점 숫자의 경우, 0을 향해 자릅니다.

  인자가 숫자가 아니거나 *base*가 주어지면, 인자는 *base* 진수로 정수를 나타내는 문자열, [`bytes`](stdtypes.md#bytes "bytes") 또는 [`bytearray`](stdtypes.md#bytearray "bytearray") 인스턴스여야 합니다. 선택적으로, 문자열은 앞에 `+`나 `-`가 올 수 있고 (중간에 스페이스 없이), 선행 0을 가질 수 있고, 공백으로 둘러싸일 수 있으며, 숫자들 사이에 단일 밑줄이 들어갈 수 있습니다.

  n진수 정수 문자열은 각각 0에서 n-1까지의 값을 나타내는 숫자들을 포함합니다. 값 0–9는 임의의 유니코드 십진 숫자로 나타낼 수 있습니다. 값 10–35는 `a`에서 `z`까지(또는 `A`에서 `Z`까지)로 나타낼 수 있습니다. 기본 *base*는 10입니다. 허용되는 진수는 0과 2–36입니다. 2, 8, 16진수 문자열은 코드의 정수 리터럴과 마찬가지로 선택적으로 `0b`/`0B`, `0o`/`0O` 또는 `0x`/`0X` 접두사를 붙일 수 있습니다. 진수 0의 경우, 문자열은 [코드의 정수 리터럴](../reference/lexical_analysis.md#integers)과 비슷한 방식으로 해석됩니다. 즉, 실제 진수는 접두사에 의해 결정되는 2, 8, 10 또는 16입니다. 진수 0은 선행 0도 허용하지 않습니다: `int('010', 0)`은 허용되지 않지만, `int('010')`과 `int('010', 8)`은 허용됩니다.

  정수 형은 [숫자 형 — int, float, complex](stdtypes.md#typesnumeric) 에 설명되어 있습니다.

  버전 3.4에서 변경: *base* 가 [`int`](#int "int") 의 인스턴스가 아니고 *base* 객체가 [`base.__index__`](../reference/datamodel.md#object.__index__ "object.__index__") 메서드를 가지면, 그 진수로 쓸 정수를 얻기 위해 그 메서드를 호출합니다. 예전 버전에서는 `base.__index__` 대신에 [`base.__int__`](../reference/datamodel.md#object.__int__ "object.__int__") 가 사용되었습니다.

  버전 3.6에서 변경: 코드 리터럴 처럼 숫자를 밑줄로 그룹화할 수 있습니다.

  버전 3.7에서 변경: 이제 첫 번째 매개변수는 위치 전용입니다.

  버전 3.8에서 변경: [`__int__()`](../reference/datamodel.md#object.__int__ "object.__int__")가 정의되지 않았으면 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__")로 대체합니다.

  버전 3.11에서 변경: 서비스 거부 공격을 피하는 데 도움이 되도록 [`int`](#int "int") 문자열 입력과 문자열 표현을 제한할 수 있습니다. 문자열을 `int`로 변환하는 동안 제한을 초과하거나, `int`를 문자열로 변환할 때 제한을 초과하게 되면 [`ValueError`](exceptions.md#ValueError "ValueError")가 발생합니다. [정수 문자열 변환 길이 제한](stdtypes.md#int-max-str-digits) 설명서를 참조하세요.

  버전 3.14에서 변경: [`int()`](#int "int")는 더 이상 [`__trunc__()`](../reference/datamodel.md#object.__trunc__ "object.__trunc__") 메서드로 위임하지 않습니다.

**isinstance(*object*, *classinfo*, */*)**
  *object* 인자가 *classinfo* 인자의 인스턴스이거나, 그 (직접, 간접 또는 [가상](../glossary.md#term-abstract-base-class)) 서브 클래스의 인스턴스면 `True`를 반환합니다. *object*가 주어진 형의 객체가 아니면, 함수는 항상 `False`를 반환합니다. *classinfo*가 형 객체의 튜플(또는 재귀적으로 다른 그러한 튜플)이나 여러 형의 [유니언 형](stdtypes.md#types-union)이면, *object*가 그 형 중 어느 하나의 인스턴스일 때 `True`를 반환합니다. *classinfo*가 형이나, 형과 그러한 튜플들의 튜플이 아니면 [`TypeError`](exceptions.md#TypeError "TypeError") 예외가 발생합니다. 앞선 검사가 성공하면 유효하지 않은 형에 대해 `TypeError`가 발생하지 않을 수도 있습니다.

  버전 3.10에서 변경: *classinfo*는 [유니언 형](stdtypes.md#types-union)일 수 있습니다.

**issubclass(*cls*, *classinfo*, */*)**
  *cls*가 *classinfo*의 (직접, 간접 또는 [가상](../glossary.md#term-abstract-base-class)) 서브 클래스면 `True`를 반환합니다. 클래스는 자신의 서브 클래스로 간주합니다. *classinfo*는 클래스 객체의 튜플(또는 재귀적으로 다른 그러한 튜플)이나 [유니언 형](stdtypes.md#types-union)일 수 있으며, 이 경우 *cls*가 *classinfo*의 항목 중 어느 하나의 서브 클래스면 `True`를 반환합니다. 그 밖의 경우에는 [`TypeError`](exceptions.md#TypeError "TypeError") 예외가 발생합니다.

  버전 3.10에서 변경: *classinfo*는 [유니언 형](stdtypes.md#types-union)일 수 있습니다.

**iter(*iterable*, */*)**

**iter(*callable*, *sentinel*, */*)**
  [이터레이터](../glossary.md#term-iterator) 객체를 반환합니다. 첫 번째 인자는 두 번째 인자의 존재 여부에 따라 매우 다르게 해석됩니다. 두 번째 인자가 없으면, 단일 인자는 [이터러블](../glossary.md#term-iterable) 프로토콜([`__iter__()`](../reference/datamodel.md#object.__iter__ "object.__iter__") 메서드)을 지원하는 컬렉션 객체이거나, 시퀀스 프로토콜(`0`부터 시작하는 정수 인자를 받는 [`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__") 메서드)을 지원해야 합니다. 이 프로토콜 중 어느 것도 지원하지 않으면 [`TypeError`](exceptions.md#TypeError "TypeError")가 발생합니다. 두 번째 인자 *sentinel*이 주어지면, 첫 번째 인자는 콜러블 객체여야 합니다. 이 경우 만들어진 이터레이터는 [`__next__()`](stdtypes.md#iterator.__next__ "iterator.__next__") 메서드를 호출할 때마다 인자 없이 *callable*을 호출합니다. 반환된 값이 *sentinel*과 같으면 [`StopIteration`](exceptions.md#StopIteration "StopIteration")이 발생하고, 그렇지 않으면 값이 반환됩니다.

  [이터레이션 관련 형](stdtypes.md#typeiter) 도 보세요.

  두 번째 형태의 [`iter()`](#iter "iter") 의 한가지 유용한 응용은 블록 리더를 만드는 것입니다. 예를 들어, 바이너리 데이터베이스 파일에서 파일의 끝까지 고정 폭 블록 읽기입니다:

  ```python
  from functools import partial
  with open('mydata.db', 'rb') as f:
      for block in iter(partial(f.read, 64), b''):
          process_block(block)
  ```

**len(*object*, */*)**
  객체의 길이 (항목 수)를 돌려줍니다. 인자는 시퀀스 (문자열, 바이트열, 튜플, 리스트 또는 range 같은) 또는 컬렉션 (딕셔너리, 집합 또는 불변 집합 같은) 일 수 있습니다.

  `len`은 [`range(2 ** 100)`](stdtypes.md#range "range")와 같이 [`sys.maxsize`](../library/sys.md#sys.maxsize "sys.maxsize")보다 긴 길이에서 [`OverflowError`](exceptions.md#OverflowError "OverflowError")를 발생시킵니다.

**class list(*iterable=()*, */*)**
  함수이기보다, [리스트(Lists)](stdtypes.md#typesseq-list) 와 [시퀀스 형 — list, tuple, range](stdtypes.md#typesseq) 에 문서화 된 것처럼, [`list`](stdtypes.md#list "list") 는 실제로는 가변 시퀀스 형입니다.

**locals()**
  변수 이름을 키로, 현재 연결된 참조를 값으로 하여 현재 지역 심볼 테이블을 나타내는 매핑 객체를 반환합니다.

  모듈 스코프에서, 그리고 단일 이름 공간으로 [`exec()`](#exec "exec")나 [`eval()`](#eval "eval")을 사용할 때, 이 함수는 [`globals()`](#globals "globals")와 같은 이름 공간을 반환합니다.

  클래스 스코프에서는, 메타 클래스 생성자에 전달될 이름 공간을 반환합니다.

  별도의 지역 및 전역 인자로 `exec()`나 `eval()`을 사용할 때는, 함수 호출에 전달된 지역 이름 공간을 반환합니다.

  위의 모든 경우에, 주어진 실행 프레임에서 `locals()`를 호출할 때마다 *같은* 매핑 객체를 반환합니다. `locals()`가 반환한 매핑 객체를 통해 이루어진 변경은 대입, 재대입 또는 삭제된 지역 변수로 보이며, 지역 변수를 대입, 재대입 또는 삭제하면 반환된 매핑 객체의 내용에 즉시 영향을 줍니다.

  [최적화된 스코프](../glossary.md#term-optimized-scope) (함수, 제너레이터, 코루틴 포함)에서는, `locals()`를 호출할 때마다 함수의 지역 변수와 모든 비지역 셀 참조의 현재 연결을 담은 새 딕셔너리를 대신 반환합니다. 이 경우, 반환된 딕셔너리를 통해 이루어진 이름 연결 변경은 해당 지역 변수나 비지역 셀 참조에 다시 기록되지 *않으며*, 지역 변수와 비지역 셀 참조를 대입, 재대입 또는 삭제해도 이전에 반환된 딕셔너리의 내용에 영향을 주지 *않습니다*.

  함수, 제너레이터 또는 코루틴에 있는 컴프리헨션의 일부로 `locals()`를 호출하는 것은 컴프리헨션의 초기화된 이터레이션 변수가 포함된다는 점을 제외하면 컴프리헨션을 포함하는 스코프에서 호출하는 것과 동등합니다. 다른 스코프에서는, 컴프리헨션이 중첩된 함수로 실행되는 것처럼 동작합니다.

  제너레이터 표현식의 일부로 `locals()`를 호출하는 것은 중첩된 제너레이터 함수에서 호출하는 것과 동등합니다.

  버전 3.12에서 변경: 컴프리헨션에서의 `locals()` 동작이 [**PEP 709**](https://peps.python.org/pep-0709/)에 설명된 대로 갱신되었습니다.

  버전 3.13에서 변경: [**PEP 667**](https://peps.python.org/pep-0667/)의 일부로, 이제 이 함수가 반환한 매핑 객체를 변경하는 것의 의미가 정의되었습니다. [최적화된 스코프](../glossary.md#term-optimized-scope)에서의 동작은 이제 위에 설명된 것과 같습니다. 다른 스코프에서의 동작은 정의되었다는 점 외에는 이전 버전과 달라지지 않았습니다.

**map(*function*, *iterable*, */*, iterables*, *strict=False*)**
  *iterable*의 모든 항목에 *function*을 적용하여 그 결과를 산출하는 이터레이터를 반환합니다. 추가 *iterables* 인자가 전달되면, *function*은 그만큼의 인자를 받아야 하며 모든 이터러블에서 병렬로 가져온 항목에 적용됩니다. 여러 이터러블을 사용하면, 이터레이터는 가장 짧은 이터러블이 [소진](../glossary.md#term-exhausted)될 때 멈춥니다. *strict*가 `True`이고 이터러블 중 하나가 다른 것보다 먼저 소진되면, [`ValueError`](exceptions.md#ValueError "ValueError")가 발생합니다. 함수 입력이 이미 인자 튜플로 배치된 경우에는 [`itertools.starmap()`](../library/itertools.md#itertools.starmap "itertools.starmap")을 참조하세요.

  버전 3.14에서 변경: *strict* 매개변수가 추가되었습니다.

**max(*iterable*, */*, *, *key=None*)**

**max(*iterable*, */*, *, *default*, *key=None*)**

**max(*arg1*, *arg2*, */*, args*, *key=None*)**
  iterable 에서 가장 큰 항목이나 두 개 이상의 인자 중 가장 큰 것을 돌려줍니다.

  하나의 위치 인자가 제공되면, 그것은 [이터러블](../glossary.md#term-iterable) 이어야 합니다. iterable에서 가장 큰 항목을 돌려줍니다. 두 개 이상의 위치 인자가 제공되면, 위치 인자 중 가장 큰 것을 돌려줍니다.

  선택적 키워드-전용 인자가 두 개 있습니다. *key* 인자는 [`list.sort()`](stdtypes.md#list.sort "list.sort") 에 사용되는 것처럼 단일 인자 순서 함수를 지정합니다. *default* 인자는 제공된 iterable이 비어있는 경우 돌려줄 객체를 지정합니다. iterable이 비어 있고 *default* 가 제공되지 않으면 [`ValueError`](exceptions.md#ValueError "ValueError") 가 발생합니다.

  여러 항목이 최댓값이면, 함수는 처음 만난 항목을 돌려줍니다. 이것은 `sorted(iterable, key=keyfunc, reverse=True)[0]` 와 `heapq.nlargest(1, iterable, key=keyfunc)` 같은 다른 정렬 안정성 보존 도구와 일관성을 유지합니다.

  버전 3.4에서 변경: *default* 키워드 전용 매개변수가 추가되었습니다.

  버전 3.8에서 변경: *key*는 `None` 일 수 있습니다.

**class memoryview(*object*)**
  지정된 인자로부터 만들어진 “메모리 뷰” 객체를 돌려줍니다. 자세한 정보는 [메모리 뷰](stdtypes.md#typememoryview) 를 보세요.

**min(*iterable*, */*, *, *key=None*)**

**min(*iterable*, */*, *, *default*, *key=None*)**

**min(*arg1*, *arg2*, */*, args*, *key=None*)**
  iterable 에서 가장 작은 항목이나 두 개 이상의 인자 중 가장 작은 것을 돌려줍니다.

  하나의 위치 인자가 제공되면, 그것은 [이터러블](../glossary.md#term-iterable) 이어야 합니다. iterable에서 가장 작은 항목을 돌려줍니다. 두 개 이상의 위치 인자가 제공되면, 위치 인자 중 가장 작은 것을 돌려줍니다.

  선택적 키워드-전용 인자가 두 개 있습니다. *key* 인자는 [`list.sort()`](stdtypes.md#list.sort "list.sort") 에 사용되는 것처럼 단일 인자 순서 함수를 지정합니다. *default* 인자는 제공된 iterable이 비어있는 경우 돌려줄 객체를 지정합니다. iterable이 비어 있고 *default* 가 제공되지 않으면 [`ValueError`](exceptions.md#ValueError "ValueError") 가 발생합니다.

  여러 항목이 최솟값이면, 함수는 처음 만난 항목을 돌려줍니다. 이것은 `sorted(iterable, key=keyfunc)[0]` 와 `heapq.nsmallest(1, iterable, key=keyfunc)` 같은 다른 정렬 안정성 보존 도구와 일관성을 유지합니다.

  버전 3.4에서 변경: *default* 키워드 전용 매개변수가 추가되었습니다.

  버전 3.8에서 변경: *key*는 `None` 일 수 있습니다.

**next(*iterator*, */*)**

**next(*iterator*, *default*, */*)**
  [`__next__()`](stdtypes.md#iterator.__next__ "iterator.__next__") 메서드를 호출하여 [이터레이터](../glossary.md#term-iterator)에서 다음 항목을 가져옵니다. *default*가 주어지면 이터레이터가 [소진](../glossary.md#term-exhausted)되었을 때 이 값이 반환되고, 그렇지 않으면 [`StopIteration`](exceptions.md#StopIteration "StopIteration")이 발생합니다.

**class object**
  이것은 다른 모든 클래스의 궁극적인 베이스 클래스입니다. 모든 파이썬 클래스 인스턴스에 공통적인 메서드를 갖고 있습니다. 생성자가 호출되면, 아무 기능이 없는 새 객체를 반환합니다. 생성자는 어떤 인자도 받지 않습니다.

  참고

  [`object`](#object "object") 인스턴스는 [`__dict__`](../reference/datamodel.md#object.__dict__ "object.__dict__") 어트리뷰트를 갖지 *않으므로*, `object`의 인스턴스에 임의의 어트리뷰트를 대입할 수 없습니다.

**oct(*integer*, */*)**
  정수를 “0o”가 앞에 붙은 8진수 문자열로 변환합니다. 결과는 유효한 파이썬 표현식입니다. *integer*가 파이썬 [`int`](#int "int") 객체가 아니면, 정수를 반환하는 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__") 메서드를 정의해야 합니다. 예를 들어:

  ```python
  >>> oct(8)
  '0o10'
  >>> oct(-56)
  '-0o70'
  ```

  정수를 접두사 “0o”가 있거나 없는 8진수 문자열로 변환하려면, 다음 방법 중 하나를 사용할 수 있습니다.

  ```python
  >>> '%#o' % 10, '%o' % 10
  ('0o12', '12')
  >>> format(10, '#o'), format(10, 'o')
  ('0o12', '12')
  >>> f'{10:#o}', f'{10:o}'
  ('0o12', '12')
  ```

  자세한 내용은 [`format()`](#format "format")을 보세요.

**open(*file*, *mode='r'*, *buffering=-1*, *encoding=None*, *errors=None*, *newline=None*, *closefd=True*, *opener=None*)**
  *file* 을 열고 해당 [파일 객체](../glossary.md#term-file-object) 를 돌려줍니다. 파일을 열 수 없으면, [`OSError`](exceptions.md#OSError "OSError") 가 발생합니다. 이 함수를 사용하는 방법에 대한 더 많은 예제는 [파일을 읽고 쓰기](../tutorial/inputoutput.md#tut-files)를 참조하십시오.

  *file*은 열 파일의 경로명(절대 경로 또는 현재 작업 디렉터리에 상대적인 경로)을 제공하는 [경로류 객체](../glossary.md#term-path-like-object)이거나 감쌀 파일의 정수 파일 기술자입니다. (파일 기술자가 주어지면, *closefd*가 `False`로 설정되지 않는 한 반환된 I/O 객체가 닫힐 때 닫힙니다.)

  *mode*는 파일이 열리는 모드를 지정하는 선택적 문자열입니다. 기본값은 텍스트 모드로 읽기 위해 여는 것을 의미하는 `'r'`입니다. 다른 일반적인 값은 쓰기를 위한 `'w'` (파일이 이미 있으면 잘라냅니다), 배타적 생성을 위한 `'x'`, 덧붙이기를 위한 `'a'`입니다 (*일부* 유닉스 시스템에서, 이것은 현재 탐색 위치와 관계없이 *모든* 쓰기가 파일의 끝에 덧붙여짐을 의미합니다). 텍스트 모드에서 *encoding*이 지정되지 않으면 기본적으로 UTF-8이 사용됩니다. [파이썬 UTF-8 모드](../library/os.md#utf8-mode)가 비활성화되면, 현재 로케일 인코딩을 얻기 위해 [`locale.getencoding()`](../library/locale.md#locale.getencoding "locale.getencoding")이 호출됩니다. (원시 바이트를 읽고 쓰려면 바이너리 모드를 사용하고 *encoding*을 지정하지 마세요.) 사용 가능한 모드는 다음과 같습니다:

  | 문자 | 의미 |
  | --- | --- |
  | `'r'` | 읽기용으로 엽니다 (기본값) |
  | `'w'` | 쓰기용으로 엽니다, 파일을 먼저 자릅니다. |
  | `'x'` | 독점적인 파일 만들기용으로 엽니다, 이미 존재하는 경우에는 실패합니다. |
  | `'a'` | 쓰기 위해 엽니다. 파일이 있으면 파일의 끝에 덧붙입니다 |
  | `'b'` | 바이너리 모드 |
  | `'t'` | 텍스트 모드 (기본값) |
  | `'+'` | 갱신(읽기 및 쓰기)용으로 엽니다 |

  기본 모드는 `'r'`입니다 (텍스트를 읽기 위해 엽니다, `'rt'`의 동의어). 모드 `'w+'`와 `'w+b'`는 파일을 열고 잘라냅니다. 모드 `'r+'`와 `'r+b'`는 잘라내지 않고 파일을 엽니다.

  [개요](../library/io.md#io-overview)에서 언급했듯이, 파이썬은 바이너리 I/O와 텍스트 I/O를 구별합니다. 바이너리 모드로 열린 파일(*mode* 인자에 `'b'`를 포함하는 것)은 디코딩 없이 내용을 [`bytes`](stdtypes.md#bytes "bytes") 객체로 반환합니다. 텍스트 모드(기본값, 또는 *mode* 인자에 `'t'`가 포함될 때)에서는, 파일의 내용이 [`str`](stdtypes.md#str "str")로 반환되는데, 바이트를 먼저 기본 인코딩이나, 주어진 경우 지정된 *encoding*을 사용하여 디코딩합니다.

  참고

  파이썬은 하위 운영 체제의 텍스트 파일 개념에 의존하지 않습니다. 모든 처리는 파이썬 자체에 의해 수행되므로 플랫폼에 독립적입니다.

  *buffering*은 버퍼링 정책을 설정하는 데 사용되는 선택적 정수입니다. 버퍼링을 끄려면 0을(바이너리 모드에서만 허용됩니다), 줄 버퍼링을 선택하려면 1을(텍스트 모드로 쓸 때만 사용할 수 있습니다), 고정 크기 청크 버퍼의 바이트 단위 크기를 나타내려면 1보다 큰 정수를 전달합니다. 이런 식으로 버퍼 크기를 지정하면 바이너리 버퍼링 I/O에는 적용되지만, `TextIOWrapper` (즉, `mode='r+'`로 열린 파일)에는 또 다른 버퍼링이 있다는 점에 유의하세요. `TextIOWrapper`의 버퍼링을 비활성화하려면, [`io.TextIOWrapper.reconfigure()`](../library/io.md#io.TextIOWrapper.reconfigure "io.TextIOWrapper.reconfigure")의 `write_through` 플래그 사용을 고려하세요. *buffering* 인자가 주어지지 않으면, 기본 버퍼링 정책은 다음과 같이 동작합니다:

  - 바이너리 파일은 고정 크기 청크로 버퍼링 됩니다. 장치 블록 크기를 사용할 수 있으면 버퍼의 크기는 `max(min(blocksize, 8 MiB), DEFAULT_BUFFER_SIZE)`입니다. 대부분의 시스템에서, 버퍼의 길이는 보통 128킬로바이트입니다.
  - “대화형” 텍스트 파일 ([`isatty()`](../library/io.md#io.IOBase.isatty "io.IOBase.isatty") 가 `True` 를 돌려주는 파일)은 줄 버퍼링을 사용합니다. 다른 텍스트 파일은 바이너리 파일에 대해 위에서 설명한 정책을 사용합니다.

  *encoding*은 파일을 디코딩하거나 인코딩하는 데 사용되는 인코딩의 이름입니다. 텍스트 모드에서만 사용해야 합니다. 기본 인코딩은 UTF-8입니다. [파이썬 UTF-8 모드](../library/os.md#utf8-mode)가 비활성화되면, 기본값은 플랫폼에 따라 다릅니다 ([`locale.getencoding()`](../library/locale.md#locale.getencoding "locale.getencoding")이 반환하는 값). 파이썬이 지원하는 모든 [텍스트 인코딩](../glossary.md#term-text-encoding)을 사용할 수 있으며, `encoding="locale"`은 현재 로케일 인코딩을 명시적으로 지정합니다. 지원되는 인코딩의 목록은 [`codecs`](../library/codecs.md#module-codecs "codecs: Encode and decode data and streams.") 모듈을 참조하세요.

  *errors*는 인코딩 및 디코딩 에러를 처리하는 방법을 지정하는 선택적 문자열입니다. 바이너리 모드에서는 사용할 수 없습니다. 다양한 표준 에러 처리기를 사용할 수 있지만, [`codecs.register_error()`](../library/codecs.md#codecs.register_error "codecs.register_error")로 등록된 모든 에러 처리 이름도 유효합니다. 표준 이름은 [에러 처리기](../library/codecs.md#error-handlers)에서 찾을 수 있습니다.

  *newline*은 스트림에서 줄 넘김 문자를 구문 분석하는 방법을 결정합니다. `None`, `''`, `'\n'`, `'\r'` 및 `'\r\n'`일 수 있습니다. 다음과 같이 동작합니다:

  - 스트림에서 입력을 읽을 때, *newline* 이 `None` 이면, 유니버설 줄 넘김 모드가 활성화됩니다. 입력에 있는 줄은 `'\n'`, `'\r'` 또는 `'\r\n'` 로 끝날 수 있으며, 호출자에게 돌려주기 전에 모두 `'\n'` 로 변환됩니다. 그것이 `''` 이면, 유니버설 줄 넘김 모드가 활성화되지만, 줄 끝은 변환되지 않은 채로 호출자에게 반환됩니다. 다른 유효한 값이면, 입력 줄은 주어진 문자열로만 끝나며, 줄 끝은 변환되지 않은 채로 호출자에게 돌려줍니다.
  - 스트림에 출력을 기록할 때, *newline*이 `None`이면, 기록되는 모든 `'\n'` 문자는 시스템 기본 줄 구분자 [`os.linesep`](../library/os.md#os.linesep "os.linesep")으로 변환됩니다. *newline*이 `''`이나 `'\n'`이면, 변환이 수행되지 않습니다. *newline*이 다른 유효한 값이면, 기록되는 모든 `'\n'` 문자는 주어진 문자열로 변환됩니다.

  *closefd*가 `False`이고 파일명 대신 파일 기술자가 주어졌으면, 파일이 닫힐 때 하부 파일 기술자는 열린 상태로 유지됩니다. 파일명이 주어지면 *closefd*는 `True` (기본값)여야 합니다. 그렇지 않으면 에러가 발생합니다.

  콜러블을 *opener* 로 전달하여 커스텀 오프너를 사용할 수 있습니다. 파일 객체를 위한 하위 파일 디스크립터는 *opener* 를 (*file*, *flags*) 로 호출해서 얻습니다. *opener* 는 열린 파일 디스크립터를 반환해야 합니다 (*opener* 에 [`os.open`](../library/os.md#os.open "os.open") 을 전달하는 것은 `None` 을 전달하는 것과 비슷한 기능을 수행하게 됩니다).

  새로 만들어진 파일은 [상속 불가능](../library/os.md#fd-inheritance)합니다.

  다음 예는 주어진 디렉터리에 상대적인 파일을 열기 위해 [`os.open()`](../library/os.md#os.open "os.open") 함수의 [dir_fd](../library/os.md#dir-fd) 매개변수를 사용합니다:

  ```python
  >>> import os
  >>> dir_fd = os.open('somedir', os.O_RDONLY)
  >>> def opener(path, flags):
  ...     return os.open(path, flags, dir_fd=dir_fd)
  ...
  >>> with open('spamspam.txt', 'w', opener=opener) as f:
  ...     print('This will be written to somedir/spamspam.txt', file=f)
  ...
  >>> os.close(dir_fd)  # don't leak a file descriptor
  ```

  [`open()`](#open "open") 함수에 의해 반환된 [파일 객체](../glossary.md#term-file-object) 의 형은 모드에 의존합니다. `open()` 이 텍스트 모드(`'w'`, `'r'`, `'wt'`, `'rt'`, 등)로 파일을 여는 데 사용되면, [`io.TextIOBase`](../library/io.md#io.TextIOBase "io.TextIOBase") 의 서브 클래스를 돌려줍니다 (구체적으로 [`io.TextIOWrapper`](../library/io.md#io.TextIOWrapper "io.TextIOWrapper")). 버퍼링과 함께 바이너리 모드로 파일을 여는 데 사용되는 경우, 반환되는 클래스는 [`io.BufferedIOBase`](../library/io.md#io.BufferedIOBase "io.BufferedIOBase") 의 서브 클래스입니다. 정확한 클래스는 다양합니다: 읽기 바이너리 모드에서는, [`io.BufferedReader`](../library/io.md#io.BufferedReader "io.BufferedReader") 를 돌려줍니다; 쓰기 바이너리와 덧붙이기 바이너리 모드에서는, [`io.BufferedWriter`](../library/io.md#io.BufferedWriter "io.BufferedWriter") 를 돌려주고, 읽기/쓰기 모드에서는, [`io.BufferedRandom`](../library/io.md#io.BufferedRandom "io.BufferedRandom") 을 돌려줍니다. 버퍼링을 끄면, 날 스트림, [`io.RawIOBase`](../library/io.md#io.RawIOBase "io.RawIOBase") 의 서브 클래스, [`io.FileIO`](../library/io.md#io.FileIO "io.FileIO"), 을 돌려줍니다.

  [`fileinput`](../library/fileinput.md#module-fileinput "fileinput: Loop over standard input or a list of files."), [`io`](../library/io.md#module-io "io: Core tools for working with streams.") ([`open()`](#open "open")이 선언된 곳), [`os`](../library/os.md#module-os "os: Miscellaneous operating system interfaces."), [`os.path`](../library/os.path.md#module-os.path "os.path: Operations on pathnames."), [`tempfile`](../library/tempfile.md#module-tempfile "tempfile: Generate temporary files and directories."), [`shutil`](../library/shutil.md#module-shutil "shutil: High-level file operations, including copying.")과 같은 파일 처리 모듈도 참조하세요.

  `path`, `mode`, `flags`를 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `open`을 발생시킵니다.

  `mode`와 `flags` 인자는 원래 호출에서 수정되거나 추론되었을 수 있습니다.

  버전 3.3에서 변경:

  - *opener* 매개변수가 추가되었습니다.
  - `'x'` 모드가 추가되었습니다.
  - [`IOError`](exceptions.md#IOError "IOError")가 발생했었지만, 이제는 [`OSError`](exceptions.md#OSError "OSError")의 별칭입니다.
  - 독점적 파일 만들기 모드(`'x'`)로 여는 파일이 이미 존재하면, 이제 [`FileExistsError`](exceptions.md#FileExistsError "FileExistsError") 를 일으킵니다.

  버전 3.4에서 변경:

  - 이제 파일이 상속 불가능합니다.

  버전 3.5에서 변경:

  - 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 함수는 이제 [`InterruptedError`](exceptions.md#InterruptedError "InterruptedError") 예외를 일으키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하세요).
  - `'namereplace'` 오류 처리기가 추가되었습니다.

  버전 3.6에서 변경:

  - [`os.PathLike`](../library/os.md#os.PathLike "os.PathLike") 를 구현하는 객체를 받아들이도록 지원이 추가되었습니다.
  - 윈도우에서, 콘솔 버퍼를 열면 [`io.FileIO`](../library/io.md#io.FileIO "io.FileIO") 가 아닌 [`io.RawIOBase`](../library/io.md#io.RawIOBase "io.RawIOBase") 의 서브 클래스가 반환될 수 있습니다.

  버전 3.11에서 변경: `'U'` 모드가 제거되었습니다.

  버전 3.15에서 변경: 이제 플랫폼에 의존하는 로케일 인코딩 대신 UTF-8이 기본 인코딩입니다 ([**PEP 686**](https://peps.python.org/pep-0686/)).

**ord(*character*, */*)**
  문자의 서수 값을 반환합니다.

  인자가 한 글자 문자열이면, 그 문자의 유니코드 코드 포인트를 반환합니다. 예를 들어, `ord('a')`는 정수 `97`을 반환하고 `ord('€')` (유로 기호)는 `8364`를 반환합니다. 이것은 [`chr()`](#chr "chr")의 역입니다.

  인자가 길이가 1인 [`bytes`](stdtypes.md#bytes "bytes")나 [`bytearray`](stdtypes.md#bytearray "bytearray") 객체면, 그 단일 바이트 값을 반환합니다. 예를 들어, `ord(b'a')`는 정수 `97`을 반환합니다.

**pow(*base*, *exp*, *mod=None*)**
  *base* 의 *exp* 거듭제곱을 돌려줍니다; *mod* 가 있는 경우, *base* 의 *exp* 거듭제곱의 모듈로 *mod* 를 돌려줍니다 (`pow(base, exp) % mod` 보다 더 빠르게 계산됩니다). 두 개의 인자 형식인 `pow(base, exp)` 는 거듭제곱 연산자를 사용하는 것과 동등합니다: `base**exp`.

  인자가 피연산자 형이 섞인 내장 숫자 형이면, 이항 산술 연산자에 대한 코어션 규칙이 적용됩니다. [`int`](#int "int") 피연산자의 경우, 두 번째 인자가 음수가 아닌 한 결과는 (코어션 후의) 피연산자와 같은 형을 갖습니다. 두 번째 인자가 음수면, 모든 인자가 float로 변환되고 float 결과가 전달됩니다. 예를 들어, `pow(10, 2)`는 `100`을 반환하지만, `pow(10, -2)`는 `0.01`을 반환합니다. `int`나 [`float`](#float "float") 형의 음수 밑과 정수가 아닌 지수의 경우, 복소수 결과가 전달됩니다. 예를 들어, `pow(-9, 0.5)`는 `3j`에 가까운 값을 반환합니다. 반면에, `int`나 `float` 형의 음수 밑과 정수 지수의 경우, float 결과가 전달됩니다. 예를 들어, `pow(-9, 2.0)`은 `81.0`을 반환합니다.

  [`int`](#int "int") 피연산자 *base* 및 *exp*의 경우, *mod*가 있으면, *mod*도 정수 형이어야 하고 *mod*는 0이 아니어야 합니다. *mod*가 있고 *exp*가 음수면, *base*는 *mod*와 서로 소(relatively prime)여야 합니다. 이 경우, `pow(inv_base, -exp, mod)`가 반환되며, 여기서 *inv_base*는 *base* 모듈로 *mod*의 역입니다.

  다음은 `38` 모듈로 `97`의 역을 계산하는 예입니다:

  ```python
  >>> pow(38, -1, mod=97)
  23
  >>> 23 * 38 % 97 == 1
  True
  ```

  버전 3.8에서 변경: [`int`](#int "int") 피연산자의 경우, `pow`의 3 인자 형식은 이제 두 번째 인자가 음수가 되는 것을 허용하여, 모듈러 역수를 계산할 수 있게 합니다.

  버전 3.8에서 변경: 키워드 인자를 허용합니다. 이전에는, 위치 인자만 지원되었습니다.

**print(objects*, *sep=' '*, *end='\n'*, *file=None*, *flush=False*)**
  *objects*를 텍스트 스트림 *file*로 인쇄하는데, *sep*으로 구분하고 *end*를 뒤에 붙입니다. *sep*, *end*, *file* 및 *flush*가 있으면, 반드시 키워드 인자로 제공해야 합니다.

  모든 비 키워드 인자는 [`str()`](stdtypes.md#str "str") 이 하듯이 문자열로 변환된 후 스트림에 쓰이는데, *sep* 로 구분되고 *end* 를 뒤에 붙입니다. *sep* 과 *end* 는 모두 문자열이어야 합니다; `None` 일 수도 있는데, 기본값을 사용한다는 뜻입니다. *objects* 가 주어지지 않으면 [`print()`](#print "print") 는 *end* 만 씁니다.

  *file* 인자는 `write(string)` 메서드를 가진 객체여야 합니다; 존재하지 않거나 `None` 이면, [`sys.stdout`](../library/sys.md#sys.stdout "sys.stdout") 이 사용됩니다. 인쇄된 인자는 텍스트 문자열로 변환되기 때문에, [`print()`](#print "print") 는 바이너리 모드 파일 객체와 함께 사용할 수 없습니다. 이를 위해서는. 대신 `file.write(...)` 를 사용합니다.

  출력 버퍼링은 일반적으로 *file*에 의해 결정됩니다. 그러나 *flush*가 참이면 스트림이 강제로 플러시 됩니다.

  버전 3.3에서 변경: *flush* 키워드 인자가 추가되었습니다.

**class property(*fget=None*, *fset=None*, *fdel=None*, *doc=None*)**
  프로퍼티 어트리뷰트를 돌려줍니다.

  *fget* 은 어트리뷰트 값을 얻는 함수입니다. *fset* 은 어트리뷰트 값을 설정하는 함수입니다. *fdel* 은 어트리뷰트 값을 삭제하는 함수입니다. 그리고 *doc* 은 어트리뷰트의 독스트링을 만듭니다.

  전형적인 사용은 관리되는 어트리뷰트 `x` 를 정의하는 것입니다:

  ```python
  class C:
      def __init__(self):
          self._x = None

      def getx(self):
          return self._x

      def setx(self, value):
          self._x = value

      def delx(self):
          del self._x

      x = property(getx, setx, delx, "I'm the 'x' property.")
  ```

  *c*가 *C*의 인스턴스면, `c.x`는 게터를 호출하고, `c.x = value`는 세터를, `del c.x`는 딜리터를 호출합니다.

  주어지면, *doc*은 프로퍼티 어트리뷰트의 독스트링이 됩니다. 그렇지 않으면, 프로퍼티는 *fget*의 독스트링(있는 경우)을 복사합니다. 이를 통해 [`@property`](#property "property")를 [데코레이터](../glossary.md#term-decorator)로 사용하여 읽기 전용 프로퍼티를 쉽게 만들 수 있습니다:

  ```python
  class Parrot:
      def __init__(self):
          self._voltage = 100000

      @property
      def voltage(self):
          """Get the current voltage."""
          return self._voltage
  ```

  `@property` 데코레이터는 `voltage()` 메서드를 같은 이름의 읽기 전용 어트리뷰트에 대한 “게터”로 바꾸고, *voltage*의 독스트링을 “Get the current voltage.”로 설정합니다.

  **@getter**

  **@setter**

  **@deleter**
    프로퍼티 객체는 데코레이터로 사용할 수 있는 `getter`, `setter` 및 `deleter` 메서드를 갖는데, 해당 접근자 함수를 데코레이트된 함수로 설정한 프로퍼티의 사본을 만듭니다. 이것은 예제로 가장 잘 설명됩니다:

    ```python
    class C:
        def __init__(self):
            self._x = None

        @property
        def x(self):
            """I'm the 'x' property."""
            return self._x

        @x.setter
        def x(self, value):
            self._x = value

        @x.deleter
        def x(self):
            del self._x
    ```

    이 코드는 첫 번째 예제와 정확히 동등합니다. 추가적인 함수들에 원래 프로퍼티(이 경우 `x`)와 같은 이름을 사용해야 합니다.

    반환된 프로퍼티 객체는 생성자 인자에 해당하는 `fget`, `fset` 및 `fdel` 어트리뷰트를 가집니다.

  버전 3.5에서 변경: 이제 프로퍼티 개체의 독스트링이 쓰기 가능합니다.

  **__name__**
    프로퍼티의 이름을 담는 어트리뷰트. 프로퍼티의 이름은 실행 시간에 변경할 수 있습니다.

    버전 3.13에 추가.

**class range(*stop*, */*)**

**class range(*start*, *stop*, *step=1*, */*)**
  함수라기보다, [`range`](stdtypes.md#range "range") 는 실제로는 [범위](stdtypes.md#typesseq-range) 와 [시퀀스 형 — list, tuple, range](stdtypes.md#typesseq) 에 설명된 대로 불변 시퀀스 형입니다.

**repr(*object*, */*)**
  객체의 인쇄 가능한 표현을 담은 문자열을 반환합니다. 많은 형에서, 이 함수는 [`eval()`](#eval "eval")에 전달했을 때 같은 값을 갖는 객체를 산출하는 문자열을 반환하려고 시도합니다. 그렇지 않으면, 표현은 꺾쇠괄호로 묶인 문자열이며 객체의 형 이름과 함께 종종 객체의 이름과 주소를 포함하는 추가 정보를 담습니다. 클래스는 [`__repr__()`](../reference/datamodel.md#object.__repr__ "object.__repr__") 메서드를 정의하여 이 함수가 인스턴스에 대해 반환하는 것을 제어할 수 있습니다.

  이 클래스는 평가할 수 있는 사용자 정의 표현을 갖고 있습니다:

  ```python
  class Person:
     def __init__(self, name, age):
        self.name = name
        self.age = age

     def __repr__(self):
        return f"Person({self.name!r}, {self.age!r})"
  ```

**reversed(*object*, */*)**
  역순 [이터레이터](../glossary.md#term-iterator)를 반환합니다. 인자는 [`__reversed__()`](../reference/datamodel.md#object.__reversed__ "object.__reversed__") 메서드를 갖거나 시퀀스 프로토콜([`__len__()`](../reference/datamodel.md#object.__len__ "object.__len__") 메서드와 `0`부터 시작하는 정수 인자를 받는 [`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__") 메서드)을 지원하는 객체여야 합니다.

**round(*number*, *ndigits=None*)**
  *number* 를 소수점 다음에 *ndigits* 정밀도로 반올림한 값을 돌려줍니다. *ndigits* 가 생략되거나 `None` 이면, 입력에 가장 가까운 정수를 돌려줍니다.

  [`round()`](#round "round")를 지원하는 내장형의 경우, 값은 10의 마이너스 *ndigits* 거듭제곱의 가장 가까운 배수로 반올림됩니다. 두 배수가 똑같이 가까우면, 짝수를 선택하는 쪽으로 반올림합니다 (그래서, 예를 들어 `round(0.5)`와 `round(-0.5)`는 모두 `0`이고, `round(1.5)`는 `2`입니다). *ndigits*에는 모든 정숫값이 유효합니다 (양수, 0 또는 음수). *ndigits*가 생략되거나 `None`이면 반환 값은 정수입니다. 그렇지 않으면, 반환 값은 *number*와 같은 형을 갖습니다.

  일반적인 파이썬 객체 `number` 의 경우, `round` 는 `number.__round__` 에 위임합니다.

  참고

  float에 대한 [`round()`](#round "round") 의 동작은 예상과 다를 수 있습니다: 예를 들어, `round(2.675, 2)` 는 `2.68` 대신에 `2.67` 을 제공합니다. 이것은 버그가 아닙니다: 대부분의 십진 소수가 float로 정확히 표현될 수 없다는 사실로부터 오는 결과입니다. 자세한 정보는 [부동 소수점 산술: 문제점 및 한계](../tutorial/floatingpoint.md#tut-fp-issues) 를 보세요.

**class set(*iterable=()*, */*)**
  새 [`set`](stdtypes.md#set "set") 객체를 반환합니다. 선택적으로 *iterable*에서 가져온 요소를 포함합니다. `set`은 내장 클래스입니다. 이 클래스에 대한 설명서는 [집합 형 — set, frozenset](stdtypes.md#types-set)도 참조하세요.

  다른 컨테이너의 경우 내장 [`frozenset`](stdtypes.md#frozenset "frozenset"), [`list`](stdtypes.md#list "list"), [`tuple`](stdtypes.md#tuple "tuple") 및 [`dict`](stdtypes.md#dict "dict") 클래스와 [`collections`](../library/collections.md#module-collections "collections: Container datatypes") 모듈을 보세요.

**setattr(*object*, *name*, *value*, */*)**
  이것은 [`getattr()`](#getattr "getattr")의 상대입니다. 인자는 객체, 문자열 및 임의의 값입니다. 문자열은 기존 어트리뷰트나 새 어트리뷰트의 이름일 수 있습니다. 이 함수는 객체가 허용하는 경우 값을 어트리뷰트에 대입합니다. 예를 들어, `setattr(x, 'foobar', 123)`은 `x.foobar = 123`과 동등합니다.

  예를 들어 사용자 정의 [`__getattribute__()`](../reference/datamodel.md#object.__getattribute__ "object.__getattribute__")에서나 [`__slots__`](../reference/datamodel.md#object.__slots__ "object.__slots__")를 통해 객체가 강제하기로 선택하지 않는 한, *name*이 [이름 (식별자와 키워드)](../reference/lexical_analysis.md#identifiers)에 정의된 파이썬 식별자일 필요는 없습니다. 이름이 식별자가 아닌 어트리뷰트는 점 표기법으로는 액세스할 수 없지만, [`getattr()`](#getattr "getattr") 등을 통해 액세스할 수 있습니다.

  참고

  [비공개 이름 뒤섞기](../reference/expressions.md#private-name-mangling)는 컴파일 시간에 일어나므로, 비공개 어트리뷰트(두 개의 밑줄로 시작하는 어트리뷰트)를 [`setattr()`](#setattr "setattr")로 설정하려면 이름을 수동으로 뒤섞어야 합니다.

**class sentinel(*name*, */*, *, *repr=None*)**
  새 고유한 센티널 객체를 반환합니다. *name*은 [`str`](stdtypes.md#str "str")이어야 하며, 기본적으로 반환된 객체의 표현으로 사용됩니다:

  ```python
  >>> MISSING = sentinel("MISSING")
  >>> MISSING
  MISSING
  ```

  선택적 *repr* 인자를 사용하여 다른 표현을 지정할 수 있습니다:

  ```python
  >>> MISSING = sentinel("MISSING", repr="<MISSING>")
  >>> MISSING
  <MISSING>
  ```

  센티널 객체는 참이며 자신과만 같다고 비교됩니다. [`is`](../reference/expressions.md#is) 연산자로 비교하도록 만들어졌습니다.

  `sentinel`은 서브 클래싱을 지원하지 않습니다.

  센티널 객체의 얕은 복사와 깊은 복사는 객체 자체를 반환합니다.

  관례적으로 센티널은 이름이 일치하는 변수에 대입됩니다. 이런 식으로 정의된 센티널은 [형 힌트](../glossary.md#term-type-hint)에 사용할 수 있습니다:

  ```python
  MISSING = sentinel("MISSING")

  def next_value(default: int | MISSING = MISSING):
      ...
  ```

  센티널 객체는 형 표현식에 사용하기 위해 [|](../reference/expressions.md#bitwise) 연산자를 지원합니다.

  [`피클링`](../library/pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")은 센티널의 이름과 일치하는 이름으로 모듈의 전역 스코프에 배치된 센티널 객체와, 센티널의 [정규화된 이름](../glossary.md#term-qualified-name)과 일치하는 이름으로 클래스 스코프에 배치된 센티널에 대해 지원됩니다. 함수 스코프에서 정의된 것과 같은 다른 센티널은 피클 할 수 없습니다. 센티널의 아이덴티티는 피클링 후에도 유지됩니다:

  ```python
  import pickle

  PICKLABLE = sentinel("PICKLABLE")

  assert pickle.loads(pickle.dumps(PICKLABLE)) is PICKLABLE

  class Cls:
      PICKLABLE = sentinel("Cls.PICKLABLE")

  assert pickle.loads(pickle.dumps(Cls.PICKLABLE)) is Cls.PICKLABLE
  ```

  센티널 객체에는 다음과 같은 어트리뷰트가 있습니다:

  **__name__**
    센티널의 이름.

  **__module__**
    센티널이 만들어진 모듈의 이름. 이 어트리뷰트는 쓸 수 있습니다.

  버전 3.15에 추가.

**class slice(*stop*, */*)**

**class slice(*start*, *stop*, *step=None*, */*)**
  `range(start, stop, step)`으로 지정된 인덱스의 집합을 나타내는 [슬라이스](../glossary.md#term-slice) 객체를 반환합니다. *start*와 *step* 인자의 기본값은 `None`입니다.

  슬라이스 객체는 [슬라이싱 문법](../reference/expressions.md#slicings)이 사용될 때도 만들어집니다. 예를 들어: `a[start:stop:step]`이나 `a[start:stop, i]`.

  [이터레이터](../glossary.md#term-iterator)를 반환하는 대체 버전은 [`itertools.islice()`](../library/itertools.md#itertools.islice "itertools.islice")를 참조하세요.

  **start**

  **stop**

  **step**
    이 읽기 전용 어트리뷰트들은 인자 값(또는 기본값)으로 설정됩니다. 다른 명시적인 기능은 없지만, NumPy와 다른 제삼자 패키지에서 사용됩니다.

  버전 3.12에서 변경: 이제 슬라이스 객체는 ([`start`](#slice.start "slice.start"), [`stop`](#slice.stop "slice.stop") 및 [`step`](#slice.step "slice.step")이 해시 가능하면) [해시 가능](../glossary.md#term-hashable)합니다.

**sorted(*iterable*, */*, *, *key=None*, *reverse=False*)**
  *iterable* 의 항목들로 새 정렬된 리스트를 돌려줍니다.

  키워드 인자로 지정해야 하는 두 개의 선택적 인자가 있습니다.

  *key* 는 하나의 인자를 받는 함수를 지정하는데, *iterable*의 각 요소들로부터 비교 키를 추출하는 데 사용됩니다 (예를 들어, `key = str.lower`). 기본값은 `None` 입니다 (요소를 직접 비교합니다).

  *reverse* 는 논리값입니다. `True` 로 설정되면, 각 비교가 역전된 것처럼 리스트 요소들이 정렬됩니다.

  예전 스타일의 *cmp* 함수를 *key* 함수로 변환하려면 [`functools.cmp_to_key()`](../library/functools.md#functools.cmp_to_key "functools.cmp_to_key") 를 사용하세요.

  내장 [`sorted()`](#sorted "sorted") 함수는 안정적(stable)임이 보장됩니다. 정렬은 같다고 비교되는 요소의 상대적 순서를 변경하지 않으면 안정적입니다 — 이는 여러 번 정렬할 때 유용합니다 (예를 들어, 부서별로 정렬한 후에 급여 등급별로 정렬하기).

  정렬 알고리즘은 항목 간에 `<` 비교만 사용합니다. 정렬하는 데는 [`__lt__()`](../reference/datamodel.md#object.__lt__ "object.__lt__") 메서드를 정의하는 것으로 충분하지만, [**PEP 8**](https://peps.python.org/pep-0008/)은 여섯 가지 [풍부한 비교](../reference/expressions.md#comparisons)를 모두 구현하도록 권장합니다. 이렇게 하면 같은 데이터를 다른 하부 메서드에 의존하는 [`max()`](#max "max")와 같은 다른 순서 관련 도구와 함께 사용할 때 버그를 피하는 데 도움이 됩니다. 여섯 가지 비교를 모두 구현하면 뒤집힌 [`__gt__()`](../reference/datamodel.md#object.__gt__ "object.__gt__") 메서드를 호출할 수 있는 혼합형 비교에 대한 혼란을 피하는 데도 도움이 됩니다.

  정렬 예제와 간단한 정렬 자습서는 [정렬 기법](../howto/sorting.md#sortinghowto)를 참조하십시오.

**@staticmethod**
  메서드를 정적 메서드로 변환합니다.

  정적 메서드는 묵시적인 첫 번째 인자를 받지 않습니다. 정적 메서드를 선언하려면, 이 관용구를 사용하세요:

  ```python
  class C:
      @staticmethod
      def f(arg1, arg2, argN): ...
  ```

  `@staticmethod` 형식은 함수 [데코레이터](../glossary.md#term-decorator) 입니다 – 자세한 내용은 [함수 정의](../reference/compound_stmts.md#function)를 보세요.

  정적 메서드는 클래스(가령 `C.f()`)나 인스턴스(가령 `C().f()`)에서 호출할 수 있습니다. 또한, 정적 메서드 [디스크립터](../glossary.md#term-descriptor)도 콜러블이므로, 클래스 정의 안에서 사용할 수 있습니다 (가령 `f()`).

  파이썬의 정적 메서드는 Java나 C++에서 볼 수 있는 것과 비슷합니다. 또한, 대체 클래스 생성자를 만드는 데 유용한 변형은 [`@classmethod`](#classmethod "classmethod")를 참조하세요.

  모든 데코레이터와 마찬가지로, `staticmethod` 를 정규 함수로 호출하여 그 결과로 어떤 일을 할 수도 있습니다. 이것은 클래스 바디에서 함수에 대한 참조가 필요하고 인스턴스 메서드로 자동 변환되는 것을 피하고자 할 때 필요합니다. 이 경우 다음 관용구를 사용하세요:

  ```python
  def regular_function():
      ...

  class C:
      method = staticmethod(regular_function)
  ```

  정적 메서드에 대한 더 자세한 정보는, [표준형 계층](../reference/datamodel.md#types)을 참조하세요.

  버전 3.10에서 변경: 이제 정적 메서드는 메서드 어트리뷰트([`__module__`](../reference/datamodel.md#function.__module__ "function.__module__"), [`__name__`](../reference/datamodel.md#function.__name__ "function.__name__"), [`__qualname__`](../reference/datamodel.md#function.__qualname__ "function.__qualname__"), [`__doc__`](../reference/datamodel.md#function.__doc__ "function.__doc__") 및 [`__annotations__`](../reference/datamodel.md#function.__annotations__ "function.__annotations__"))를 상속하고, 새 `__wrapped__` 어트리뷰트를 가지며, 일반 함수로 호출할 수 있습니다.

**class str(*, *encoding='utf-8'*, *errors='strict'*)**

**class str(*object*)**

**class str(*object*, *encoding*, *errors='strict'*)**

**class str(*object*, *, *errors*)**
  *object* 의 [`str`](stdtypes.md#str "str") 버전을 돌려줍니다. 자세한 내용은 [`str()`](stdtypes.md#str "str") 을 보세요.

  `str` 은 내장 문자열 [클래스](../glossary.md#term-class) 입니다. 문자열에 대한 일반적인 정보는 [텍스트 시퀀스 형 — str](stdtypes.md#textseq) 를 보세요.

**sum(*iterable*, */*, *start=0*)**
  *start* 및 *iterable* 의 항목들을 왼쪽에서 오른쪽으로 합하고 합계를 돌려줍니다. *iterable* 의 항목은 일반적으로 숫자며 시작 값은 문자열이 될 수 없습니다.

  일부 사용 사례의 경우, [`sum()`](#sum "sum")의 좋은 대안이 있습니다. 문자열의 시퀀스를 이어붙이는 데 선호되는 빠른 방법은 `''.join(sequence)`를 호출하는 것입니다. 확장된 정밀도로 부동 소수점 값을 더하려면 [`math.fsum()`](../library/math.md#math.fsum "math.fsum")을 참조하세요. 일련의 이터러블을 이어붙이려면 [`itertools.chain()`](../library/itertools.md#itertools.chain "itertools.chain") 사용을 고려하세요.

  버전 3.8에서 변경: *start* 매개 변수는 키워드 인자로만 지정될 수 있습니다.

  버전 3.12에서 변경: float의 합산이 대부분의 빌드에서 더 높은 정확도와 더 나은 교환 법칙을 제공하는 알고리즘으로 전환되었습니다.

  버전 3.14에서 변경: float의 합산과 같은 알고리즘을 사용하는, 복소수 합산에 대한 특수화가 추가되었습니다.

**class super**

**class super(*type*, *object_or_type=None*, */*)**
  메서드 호출을 *type* 의 부모나 형제 클래스에 위임하는 프락시 객체를 돌려줍니다. 이는 클래스에서 재정의된 상속 된 메서드를 액세스할 때 유용합니다.

  *object_or_type*은 검색할 [메서드 결정 순서](../glossary.md#term-method-resolution-order)를 결정합니다. 검색은 *type* 바로 다음 클래스부터 시작합니다.

  예를 들어, *object_or_type*의 [`__mro__`](../reference/datamodel.md#type.__mro__ "type.__mro__")가 `D -> B -> C -> A -> object`이고 *type*의 값이 `B`면, [`super()`](#super "super")는 `C -> A -> object`를 검색합니다.

  *object_or_type*에 해당하는 클래스의 [`__mro__`](../reference/datamodel.md#type.__mro__ "type.__mro__") 어트리뷰트는 [`getattr()`](#getattr "getattr")과 [`super()`](#super "super")가 모두 사용하는 메서드 결정 검색 순서를 나열합니다. 이 어트리뷰트는 동적이며 상속 계층이 갱신될 때마다 변경될 수 있습니다.

  두 번째 인자가 생략되면, 반환되는 슈퍼 객체는 연결되지 않았습니다(unbound). 두 번째 인자가 객체면, `isinstance(obj, type)` 는 참이어야 합니다. 두 번째 인자가 형이면, `issubclass(type2, type)` 는 참이어야 합니다 (이것은 클래스 메서드에 유용합니다).

  클래스의 일반 메서드 내에서 직접 호출될 때는, 두 인자를 모두 생략할 수 있습니다 (“인자 없는 `super()`”). 이 경우, *type*은 둘러싸는 클래스가 되고, *object_or_type*은 바로 둘러싸는 함수의 첫 번째 인자(일반적으로 `self`)가 됩니다. 인자 없는 `super()`는 중첩된 함수를 묵시적으로 만드는 제너레이터 표현식을 포함하여, 중첩된 함수 내에서는 예상대로 동작하지 않습니다.

  *super* 에는 두 가지 일반적인 사용 사례가 있습니다. 단일 상속 클래스 계층 구조에서는, *super* 를 사용하여 명시적으로 이름을 지정하지 않고 부모 클래스를 참조할 수 있으므로, 코드를 더 유지 관리하기 쉽게 만들 수 있습니다. 이 사용은 다른 프로그래밍 언어에서 *super* 를 쓰는 것과 매우 유사합니다.

  두 번째 사용 사례는 동적 실행 환경에서 협력적 다중 상속을 지원하는 것입니다. 이 사용 사례는 파이썬에 고유하며, 정적으로 컴파일되는 언어나 단일 상속만 지원하는 언어에서는 찾아볼 수 없습니다. 이를 통해 여러 베이스 클래스가 같은 메서드를 구현하는 “다이아몬드 다이어그램”을 구현할 수 있습니다. 좋은 설계를 위해서는 그러한 구현들이 모든 경우에 같은 호출 시그니처를 가져야 합니다 (호출 순서가 실행 시간에 결정되고, 그 순서가 클래스 계층의 변경에 적응하며, 그 순서가 실행 시간 전에는 알 수 없는 형제 클래스를 포함할 수 있기 때문입니다).

  두 경우 모두, 일반적인 슈퍼 클래스 호출은 이런 식입니다:

  ```python
  class C(B):
      def method(self, arg):
          super().method(arg)    # This does the same thing as:
                                 # super(C, self).method(arg)
  ```

  메서드 조회 외에, [`super()`](#super "super")는 어트리뷰트 조회에도 작동합니다. 한가지 가능한 사용 사례는 부모나 형제 클래스에 있는 [디스크립터](../glossary.md#term-descriptor)를 호출하는 것입니다.

  [`super()`](#super "super")는 `super().__getitem__(name)`과 같은 명시적인 점으로 구분된 어트리뷰트 조회를 위한 연결 절차의 일부로 구현되었음에 유의하세요. 협력적 다중 상속을 지원하는 예측 가능한 순서로 클래스를 검색하기 위해 자체 [`__getattribute__()`](../reference/datamodel.md#object.__getattribute__ "object.__getattribute__") 메서드를 구현하여 이를 수행합니다. 따라서, `super()`는 `super()[name]`과 같이 문장이나 연산자를 사용하는 묵시적 조회에 대해서는 정의되지 않습니다.

  또한, 인자가 없는 형식을 제외하고는, [`super()`](#super "super") 는 메서드 내부에서만 사용하도록 제한되지 않는다는 점에 유의하세요. 두 개의 인자 형식은 인자를 정확하게 지정하고 적절한 참조를 만듭니다. 인자가 없는 형식은 클래스 정의 내에서만 작동하는데, 컴파일러가 정의되고 있는 클래스를 올바르게 가져오고 일반 메서드에서 현재 인스턴스에 액세스하는 데 필요한 세부 정보를 채우기 때문입니다.

  [`super()`](#super "super")를 사용하여 협력적 클래스를 설계하는 방법에 대한 실용적인 제안은 [super() 사용 안내](https://rhettinger.wordpress.com/2011/05/26/super-considered-super/) 를 보세요.

  버전 3.14에서 변경: 이제 [`super`](#super "super") 객체를 [`피클`](../library/pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")하고 [`복사`](../library/copy.md#module-copy "copy: Shallow and deep copy operations.")할 수 있습니다.

**class tuple(*iterable=()*, */*)**
  함수이기보다, [`tuple`](stdtypes.md#tuple "tuple") 은 실제로 [튜플(Tuples)](stdtypes.md#typesseq-tuple) 과 [시퀀스 형 — list, tuple, range](stdtypes.md#typesseq) 에 문서화 된 것처럼 불변 시퀀스 형입니다.

**class type(*object*, */*)**

**class type(*name*, *bases*, *dict*, */*, *kwargs*)**
  인자가 하나면, *object*의 형을 반환합니다. 반환 값은 형 객체이며 일반적으로 [`object.__class__`](../reference/datamodel.md#object.__class__ "object.__class__")가 반환하는 것과 같은 객체입니다.

  객체의 형을 검사하는 데는 [`isinstance()`](#isinstance "isinstance") 내장 함수가 권장되는데, 서브 클래스를 고려하기 때문입니다.

  인자가 세 개면, 새 형 객체를 반환합니다. 이것은 본질적으로 [`class`](../reference/compound_stmts.md#class) 문의 동적 형태입니다. *name* 문자열은 클래스 이름이며 [`__name__`](../reference/datamodel.md#type.__name__ "type.__name__") 어트리뷰트가 됩니다. *bases* 튜플은 베이스 클래스들을 포함하며 [`__bases__`](../reference/datamodel.md#type.__bases__ "type.__bases__") 어트리뷰트가 됩니다. 비어 있으면, 모든 클래스의 궁극적인 베이스인 [`object`](#object "object")가 추가됩니다. *dict* 딕셔너리는 클래스 바디에 대한 어트리뷰트와 메서드 정의를 포함합니다. [`__dict__`](../reference/datamodel.md#type.__dict__ "type.__dict__") 어트리뷰트가 되기 전에 복사되거나 감싸질 수 있습니다. 다음 두 문장은 똑같은 `type` 객체를 만듭니다:

  ```python
  >>> class X:
  ...     a = 1
  ...
  >>> X = type('X', (), dict(a=1))
  ```

  다음도 참조하세요:

  - [클래스의 어트리뷰트와 메서드에 대한 문서](../reference/datamodel.md#class-attrs-and-methods).
  - [형 객체](stdtypes.md#bltin-type-objects)

  세 인자 형식에 제공된 키워드 인자는 클래스 정의의 (*metaclass* 를 제외한) 키워드와 같은 방식으로 적절한 메타 클래스 장치(일반적으로 [`__init_subclass__()`](../reference/datamodel.md#object.__init_subclass__ "object.__init_subclass__"))에 전달됩니다.

  [`class`](../reference/compound_stmts.md#class) 문과 달리, 인자가 세 개인 형식은 메타 클래스 `__prepare__` 메서드를 호출하지 않습니다 ([클래스 이름 공간 준비하기](../reference/datamodel.md#prepare)를 참조하세요). 적절한 메타 클래스를 사용하여 클래스를 동적으로 만들려면 [`types.new_class()`](../library/types.md#types.new_class "types.new_class")를 사용하세요.

  [클래스 생성 커스터마이제이션](../reference/datamodel.md#class-customization) 도 보세요.

  버전 3.6에서 변경: `type.__new__`를 재정의하지 않는 `type`의 서브 클래스는 더 이상 인자가 하나인 형식을 사용하여 객체의 형을 얻을 수 없습니다.

  버전 3.15에서 변경: 이제 *dict*가 [`frozendict`](stdtypes.md#frozendict "frozendict")일 수 있습니다.

**vars()**

**vars(*object*, */*)**
  모듈, 클래스, 인스턴스 또는 `__dict__` 어트리뷰트가 있는 다른 모든 객체의 [`__dict__`](../reference/datamodel.md#object.__dict__ "object.__dict__") 어트리뷰트를 반환합니다.

  모듈과 인스턴스 같은 객체는 갱신할 수 있는 [`__dict__`](../reference/datamodel.md#object.__dict__ "object.__dict__") 어트리뷰트를 갖습니다. 그러나 다른 객체는 `__dict__` 어트리뷰트에 쓰기 제한이 있을 수 있습니다 (예를 들어, 클래스는 직접적인 딕셔너리 갱신을 방지하기 위해 [`types.MappingProxyType`](../library/types.md#types.MappingProxyType "types.MappingProxyType")을 사용합니다).

  인자가 없으면, [`vars()`](#vars "vars")는 [`locals()`](#locals "locals")처럼 동작합니다.

  객체가 지정되었지만 [`__dict__`](../reference/datamodel.md#object.__dict__ "object.__dict__") 어트리뷰트가 없으면 [`TypeError`](exceptions.md#TypeError "TypeError") 예외가 발생합니다 (예를 들어, 해당 클래스가 [`__slots__`](../reference/datamodel.md#object.__slots__ "object.__slots__") 어트리뷰트를 정의하면).

  버전 3.13에서 변경: 인자 없이 이 함수를 호출한 결과가 내장 함수 [`locals()`](#locals "locals")에 설명된 대로 갱신되었습니다.

**zip(iterables*, *strict=False*)**
  여러 이터러블을 병렬로 이터레이트 하여, 각각에서 하나씩의 항목을 가져온 튜플을 생성합니다.

  예:

  ```python
  >>> for item in zip([1, 2, 3], ['sugar', 'spice', 'everything nice']):
  ...     print(item)
  ...
  (1, 'sugar')
  (2, 'spice')
  (3, 'everything nice')
  ```

  더 형식적으로: [`zip()`](#zip "zip")은 튜플의 이터레이터를 반환하는데, *i* 번째 튜플은 각 인자 이터러블의 *i* 번째 요소를 포함합니다.

  [`zip()`](#zip "zip")을 생각하는 또 다른 방법은 행을 열로, 열을 행으로 바꾼다는 것입니다. 이것은 [행렬 전치](https://en.wikipedia.org/wiki/Transpose)와 비슷합니다.

  [`zip()`](#zip "zip")은 게으릅니다(lazy): 요소들은 `for` 루프나 [`list`](stdtypes.md#list "list")로 감싸는 등의 방법으로 이터러블이 이터레이트 될 때까지 처리되지 않습니다.

  고려해야 할 한 가지는 [`zip()`](#zip "zip")에 전달된 이터러블들의 길이가 다를 수 있다는 것입니다. 때로는 의도적으로, 때로는 이 이터러블들을 준비한 코드의 버그 때문입니다. 파이썬은 이 문제를 처리하는 세 가지 접근 방식을 제공합니다:

  - 기본적으로, [`zip()`](#zip "zip")은 가장 짧은 이터러블이 [소진](../glossary.md#term-exhausted)될 때 멈춥니다. 더 긴 이터러블의 나머지 항목을 무시하고, 결과를 가장 짧은 이터러블의 길이로 자릅니다:

    ```python
    >>> list(zip(range(3), ['fee', 'fi', 'fo', 'fum']))
    [(0, 'fee'), (1, 'fi'), (2, 'fo')]
    ```
  - [`zip()`](#zip "zip")은 종종 이터러블들의 길이가 같다고 가정되는 경우에 사용됩니다. 이런 경우, `strict=True` 옵션을 사용하는 것이 좋습니다. 출력은 일반 `zip()`과 같습니다:

    ```python
    >>> list(zip(('a', 'b', 'c'), (1, 2, 3), strict=True))
    [('a', 1), ('b', 2), ('c', 3)]
    ```

    기본 동작과 달리, 한 이터러블이 다른 것들보다 먼저 [소진](../glossary.md#term-exhausted)되면 [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다:

    ```python
    >>> for item in zip(range(3), ['fee', 'fi', 'fo', 'fum'], strict=True):
    ...     print(item)
    ...
    (0, 'fee')
    (1, 'fi')
    (2, 'fo')
    Traceback (most recent call last):
      ...
    ValueError: zip() argument 2 is longer than argument 1
    ```

    `strict=True` 인자가 없으면, 이터러블들의 길이가 달라지게 하는 버그가 조용히 묻혀, 프로그램의 다른 부분에서 찾기 어려운 버그로 나타날 수 있습니다.
  - 더 짧은 이터러블은 모든 이터러블이 같은 길이를 갖도록 상숫값으로 채울 수 있습니다. 이것은 [`itertools.zip_longest()`](../library/itertools.md#itertools.zip_longest "itertools.zip_longest")가 수행합니다.

  경계 사례: 단일 이터러블 인자를 사용하면, [`zip()`](#zip "zip")은 1-튜플의 이터레이터를 반환합니다. 인자가 없으면, 빈 이터레이터를 반환합니다.

  요령과 비법:

  - 이터러블들의 왼쪽에서 오른쪽으로의 평가 순서가 보장됩니다. 이 때문에 `zip(*[iter(s)]*n, strict=True)`를 사용하여 데이터 계열을 길이 n인 그룹으로 묶는 관용구가 가능합니다. 이것은 *같은* 이터레이터를 `n` 번 반복하여 각 출력 튜플이 이터레이터를 `n` 번 호출한 결과를 갖게 합니다. 이는 입력을 길이 n인 청크로 나누는 효과가 있습니다.
  - [`zip()`](#zip "zip")을 `*` 연산자와 함께 쓰면 리스트를 unzip 할 수 있습니다:

    ```python
    >>> x = [1, 2, 3]
    >>> y = [4, 5, 6]
    >>> list(zip(x, y))
    [(1, 4), (2, 5), (3, 6)]
    >>> x2, y2 = zip(*zip(x, y))
    >>> x == list(x2) and y == list(y2)
    True
    ```

  버전 3.10에서 변경: `strict` 인자가 추가되었습니다.

**__import__(*name*, *globals=None*, *locals=None*, *fromlist=()*, *level=0*)**
  참고

  이것은 [`importlib.import_module()`](../library/importlib.md#importlib.import_module "importlib.import_module") 과 달리 일상적인 파이썬 프로그래밍에서는 필요하지 않은 고급 함수입니다.

  즉시 실행되는 [`import`](../reference/simple_stmts.md#import) 문은 이 함수를 호출합니다. [지연 임포트](../reference/simple_stmts.md#lazy-imports)의 경우, 파이썬은 해소 시점에 이 함수를 호출합니다.

  `builtins.__import__`에 대입하여 [`__import__()`](#import__ "__import__")를 교체할 수 있습니다. 보통 [임포트 훅](../reference/import.md#import-hooks)이 임포트를 사용자 정의하는 더 간단한 방법을 제공합니다. 교체는 기본 임포트 구현을 기대하는 코드에 문제를 일으킬 수 있습니다. 임포트 훅이 필요한 동작을 제공할 수 없는 경우가 아니면 `__import__()`를 교체하지 마세요. 이름으로 모듈을 임포트 하려면 [`importlib.import_module()`](../library/importlib.md#importlib.import_module "importlib.import_module")을 사용하세요.

  이 함수는 모듈 *name*을 임포트 하는데, 패키지 문맥에서 이름을 해석하는 방법을 결정하기 위해 주어진 *globals*와 *locals*를 사용할 수 있습니다. *fromlist*는 *name*으로 주어진 모듈에서 임포트 해야 하는 객체나 서브 모듈의 이름을 제공합니다. 표준 구현은 *locals* 인자를 전혀 사용하지 않으며 *globals*는 [`import`](../reference/simple_stmts.md#import) 문의 패키지 문맥을 결정하는 데만 사용합니다.

  *level*은 절대 또는 상대 임포트를 사용할지를 지정합니다. `0` (기본값)은 절대 임포트만 수행함을 의미합니다. 상대 임포트의 경우, `1`은 현재 패키지를, `2`는 부모 패키지를 가리키는 식입니다 (자세한 내용은 [**PEP 328**](https://peps.python.org/pep-0328/)을 참조하세요).

  *name* 변수가 `package.module` 형식일 때, 일반적으로 *name* 에 의해 명명된 모듈이 *아니라*, 최상위 패키지(첫 번째 점까지의 이름)가 반환됩니다. 그러나 비어 있지 않은 *fromlist* 인자가 주어지면 *name* 에 의해 명명된 모듈이 반환됩니다.

  예를 들어, 문장 `import spam` 은 다음 코드를 닮은 바이트 코드를 생성합니다:

  ```python
  spam = __import__('spam', globals(), locals(), [], 0)
  ```

  문장 `import spam.ham` 은 이런 호출로 이어집니다:

  ```python
  spam = __import__('spam.ham', globals(), locals(), [], 0)
  ```

  여기에서 [`__import__()`](#import__ "__import__") 가 최상위 모듈을 돌려주는 것에 주목하세요. 이것이 [`import`](../reference/simple_stmts.md#import) 문에 의해 이름에 연결되는 객체이기 때문입니다.

  반면에, 문장 `from spam.ham import eggs, sausage as saus` 는 이런 결과를 줍니다:

  ```python
  _temp = __import__('spam.ham', globals(), locals(), ['eggs', 'sausage'], 0)
  eggs = _temp.eggs
  saus = _temp.sausage
  ```

  여기서 `spam.ham` 모듈이 [`__import__()`](#import__ "__import__") 에서 반환됩니다. 이 객체로부터, 임포트할 이름들을 가져온 후 해당 이름들로 대입됩니다.

  단순히 이름으로 모듈을 임포트 하기 원한다면 (잠재적으로 패키지 내에서), [`importlib.import_module()`](../library/importlib.md#importlib.import_module "importlib.import_module") 을 사용하세요.

  버전 3.3에서 변경: 음수 *level* 은 더 지원되지 않습니다 (기본값도 0으로 변경합니다).

  버전 3.9에서 변경: 명령 줄 옵션 [`-E`](../using/cmdline.md#cmdoption-E)나 [`-I`](../using/cmdline.md#cmdoption-I)를 사용 중일 때, 환경 변수 [`PYTHONCASEOK`](../using/cmdline.md#envvar-PYTHONCASEOK)는 이제 무시됩니다.
