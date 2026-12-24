<!-- 원문: https://docs.python.org/3.15/glossary.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 용어집

**`>>>`**
  [대화형](#term-interactive) 셸의 기본 파이썬 프롬프트. 인터프리터에서 대화형으로 실행될 수 있는 코드 예에서 자주 볼 수 있습니다.

**`...`**
  다음과 같은 것들을 가리킬 수 있습니다:

  - 들여쓰기 된 코드 블록의 코드를 입력할 때, 쌍을 이루는 구분자 (괄호, 대괄호, 중괄호) 안에 코드를 입력할 때, 데코레이터 지정 후의 [대화형](#term-interactive) 셸의 기본 파이썬 프롬프트.

  - [Ellipsis](builtins/stdtypes.md#bltin-ellipsis-object) 객체를 점 세 개로 적은 형태입니다.

**abstract base class (추상 베이스 클래스)**
  추상 베이스 클래스는 [`hasattr()`](builtins/functions.md#hasattr "hasattr") 같은 다른 기법이 어색하거나 미묘하게 잘못되는 경우(예를 들어 [매직 메서드](reference/datamodel.md#special-lookup))에 인터페이스를 정의할 방법을 제공하여 [덕 타이핑](#term-duck-typing)을 보완합니다. ABC는 [가상 서브 클래스](#term-virtual-subclass)를 도입하는데, 이는 어떤 클래스를 상속하지 않으면서도 [`isinstance()`](builtins/functions.md#isinstance "isinstance")와 [`issubclass()`](builtins/functions.md#issubclass "issubclass")에 의해 인식되는 클래스입니다. [`abc`](library/abc.md#module-abc "abc: Abstract base classes according to :pep:`3119`.") 모듈 설명서를 참조하세요. 파이썬에는 자료 구조([`collections.abc`](library/collections.abc.md#module-collections.abc "collections.abc: Abstract base classes for containers") 모듈), 숫자([`numbers`](library/numbers.md#module-numbers "numbers: Numeric abstract base classes (Complex, Real, Integral, etc.).") 모듈), 스트림([`io`](library/io.md#module-io "io: Core tools for working with streams.") 모듈), 임포트 파인더와 로더([`importlib.abc`](library/importlib.md#module-importlib.abc "importlib.abc: Abstract base classes related to import") 모듈)를 위한 많은 내장 ABC가 있습니다. `abc` 모듈로 자신만의 ABC를 만들 수 있습니다.

**annotate function (어노테이트 함수)**
  객체의 [어노테이션](#term-annotation)을 가져오기 위해 호출할 수 있는 콜러블입니다. 어노테이트 함수는 보통 [함수](#term-function)이며, 함수, 클래스, 모듈의 [`__annotate__`](reference/datamodel.md#object.__annotate__ "object.__annotate__") 어트리뷰트로 자동으로 만들어집니다. 어노테이트 함수는 [평가 함수](#term-evaluate-function)의 부분 집합입니다.

**annotation (어노테이션)**
  관습에 따라 [형 힌트](#term-type-hint) 로 사용되는 변수, 클래스 어트리뷰트 또는 함수 매개변수 나 반환 값과 연결된 레이블입니다.

  지역 변수의 어노테이션은 실행 시간에 액세스할 수 없지만, 전역 변수, 클래스 어트리뷰트 및 함수의 어노테이션은 각각 모듈, 클래스, 함수에 대해 [`annotationlib.get_annotations()`](library/annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")를 호출하여 가져올 수 있습니다.

  이 기능을 설명하는 [변수 어노테이션](#term-variable-annotation), [함수 어노테이션](#term-function-annotation), [**PEP 484**](https://peps.python.org/pep-0484/), [**PEP 526**](https://peps.python.org/pep-0526/), [**PEP 649**](https://peps.python.org/pep-0649/)를 참조하세요. 어노테이션 작업에 대한 모범 사례는 [어노테이션 모범 사례](howto/annotations.md#annotations-howto)도 참조하세요.

**argument (인자)**
  함수를 호출할 때 [함수](#term-function) (또는 [메서드](#term-method)) 로 전달되는 값. 두 종류의 인자가 있습니다:

  - *키워드 인자 (keyword argument)*: 함수 호출 때 식별자가 앞에 붙은 인자 (예를 들어, `name=`) 또는 `**` 를 앞에 붙인 딕셔너리로 전달되는 인자. 예를 들어, 다음과 같은 [`complex()`](builtins/functions.md#complex "complex") 호출에서 `3` 과 `5` 는 모두 키워드 인자입니다:

    ```python
    complex(real=3, imag=5)
    complex(**{'real': 3, 'imag': 5})
    ```
  - *위치 인자 (positional argument)*: 키워드 인자가 아닌 인자. 위치 인자들은 인자 목록의 처음에 나오거나 [이터러블](#term-iterable) 의 앞에 `*` 를 붙여 전달할 수 있습니다. 예를 들어, 다음과 같은 호출에서 `3` 과 `5` 는 모두 위치 인자입니다.

    ```python
    complex(3, 5)
    complex(*(3, 5))
    ```

  인자는 함수 바디의 이름 붙은 지역 변수에 대입됩니다. 이 대입에 적용되는 규칙들에 대해서는 [호출](reference/expressions.md#calls) 절을 보세요. 문법적으로, 어떤 표현식이건 인자로 사용될 수 있습니다; 구해진 값이 지역 변수에 대입됩니다.

  용어집의 [매개변수](#term-parameter) 항목과 FAQ 질문 [인자와 매개변수의 차이](faq/programming.md#faq-argument-vs-parameter) 와 [**PEP 362**](https://peps.python.org/pep-0362/)도 보세요.

**asynchronous context manager (비동기 컨텍스트 관리자)**
  [`__aenter__()`](reference/datamodel.md#object.__aenter__ "object.__aenter__") 와 [`__aexit__()`](reference/datamodel.md#object.__aexit__ "object.__aexit__") 메서드를 정의함으로써 [`async with`](reference/compound_stmts.md#async-with) 문에서 보이는 환경을 제어하는 객체. [**PEP 492**](https://peps.python.org/pep-0492/)로 도입되었습니다.

**asynchronous generator (비동기 제너레이터)**
  비공식적으로 문맥에 따라 [비동기 제너레이터 함수](#term-asynchronous-generator-function) 또는 [비동기 제너레이터 이터레이터](#term-asynchronous-generator-iterator)를 뜻하는 데 사용됩니다. 공식 용어인 비동기 제너레이터 함수와 비동기 제너레이터 이터레이터는 실제로는 흔히 쓰이지 않으며, “비동기 제너레이터”만으로도 거의 항상 충분합니다.

**asynchronous generator function (비동기 제너레이터 함수)**
  [비동기 제너레이터 이터레이터](#term-asynchronous-generator-iterator)를 반환하는 함수입니다. [`async def`](reference/compound_stmts.md#async-def)로 정의되는 코루틴 함수처럼 보이지만, [`async for`](reference/compound_stmts.md#async-for) 루프에서 사용할 수 있는 일련의 값을 만드는 [`yield`](reference/simple_stmts.md#yield) 표현식을 포함한다는 점이 다릅니다. [**PEP 525**](https://peps.python.org/pep-0525/)를 참조하세요.

  비동기 제너레이터 함수는 [`await`](reference/expressions.md#await) 표현식과, [`async for`](reference/compound_stmts.md#async-for) 문과, [`async with`](reference/compound_stmts.md#async-with) 문을 포함할 수 있습니다.

**asynchronous generator iterator (비동기 제너레이터 이터레이터)**
  [비동기 제너레이터 함수](#term-asynchronous-generator-function)가 만드는 객체입니다.

  [비동기 이터레이터](#term-asynchronous-iterator) 인데 [`__anext__()`](reference/datamodel.md#object.__anext__ "object.__anext__") 를 호출하면 어웨이터블 객체를 돌려주고, 이것은 다음 [`yield`](reference/simple_stmts.md#yield) 표현식 까지 비동기 제너레이터 함수의 바디를 실행합니다.

  각 [`yield`](reference/simple_stmts.md#yield)는 일시적으로 처리를 중단하고, (지역 변수들과 대기 중인 try-문들을 포함하는) 실행 상태를 기억합니다. *비동기 제너레이터 이터레이터* 가 [`__anext__()`](reference/datamodel.md#object.__anext__ "object.__anext__") 가 돌려주는 또 하나의 어웨이터블로 재개되면, 떠난 곳으로 복귀합니다. [**PEP 492**](https://peps.python.org/pep-0492/)와 [**PEP 525**](https://peps.python.org/pep-0525/)를 보세요.

**asynchronous iterable (비동기 이터러블)**
  [`async for`](reference/compound_stmts.md#async-for) 문에서 사용될 수 있는 객체. [`__aiter__()`](reference/datamodel.md#object.__aiter__ "object.__aiter__") 메서드는 [비동기 이터레이터](#term-asynchronous-iterator) 를 돌려줘야 합니다. [**PEP 492**](https://peps.python.org/pep-0492/) 로 도입되었습니다.

**asynchronous iterator (비동기 이터레이터)**
  [`__aiter__()`](reference/datamodel.md#object.__aiter__ "object.__aiter__") 와 [`__anext__()`](reference/datamodel.md#object.__anext__ "object.__anext__") 메서드를 구현하는 객체. `__anext__()` 는 [어웨이터블](#term-awaitable) 객체를 돌려줘야 합니다. [`async for`](reference/compound_stmts.md#async-for)는 [`StopAsyncIteration`](builtins/exceptions.md#StopAsyncIteration "StopAsyncIteration") 예외가 발생할 때까지 비동기 이터레이터의 `__anext__()` 메서드가 돌려주는 어웨이터블을 풉니다. [**PEP 492**](https://peps.python.org/pep-0492/)로 도입되었습니다.

**atomic operation (원자적 연산)**
  나눌 수 없는 하나의 단계로 실행되는 것처럼 보이는 연산입니다. 다른 스레드는 이 연산이 절반만 끝난 상태를 관찰할 수 없으며, 그 효과는 한꺼번에 보이게 됩니다. 파이썬은 고수준 문장이 원자적이라고 보장하지 않습니다(예를 들어, `x += 1`은 여러 바이트코드 연산을 수행하며 원자적이지 않습니다). 원자성은 명시적으로 문서화된 곳에서만 보장됩니다. [경쟁 조건](#term-race-condition)과 [데이터 경쟁](#term-data-race)도 참조하세요.

**attached thread state (연결된 스레드 상태)**
  현재 OS 스레드에 대해 활성화된 [스레드 상태](#term-thread-state)입니다.

  [스레드 상태](#term-thread-state)가 연결되면, OS 스레드는 전체 파이썬 C API에 액세스할 수 있으며 바이트코드 인터프리터를 안전하게 호출할 수 있습니다.

  함수가 명시적으로 달리 언급하지 않는 한, 연결된 스레드 상태 없이 C API를 호출하려고 하면 치명적인 에러나 정의되지 않은 동작이 발생합니다. 스레드 상태는 사용자가 C API를 통해 명시적으로 연결하거나 분리할 수 있고, 블로킹 C 호출 중이나 바이트코드 인터프리터가 호출 사이에 있을 때를 포함하여 런타임이 묵시적으로 연결하거나 분리할 수도 있습니다.

  대부분의 파이썬 빌드에서, 연결된 스레드 상태가 있다는 것은 호출자가 현재 인터프리터의 [GIL](#term-GIL)을 보유하고 있음을 뜻하므로, 주어진 순간에 하나의 OS 스레드만 연결된 스레드 상태를 가질 수 있습니다. 파이썬의 [자유 스레드 빌드](#term-free-threaded-build)에서는 여러 스레드가 동시에 연결된 스레드 상태를 가질 수 있어, 바이트코드 인터프리터의 진정한 병렬성이 가능합니다.

**attribute (어트리뷰트)**
  흔히 점표현식을 사용하는 이름으로 참조되는 객체와 결합한 값. 예를 들어, 객체 *o*가 어트리뷰트 *a*를 가지면, *o.a*처럼 참조됩니다.

  객체가 허용한다면, 예를 들어 [`setattr()`](builtins/functions.md#setattr "setattr")을 사용하여, [이름 (식별자와 키워드)](reference/lexical_analysis.md#identifiers)에서 정의하는 식별자가 아닌 이름의 어트리뷰트를 객체에 부여할 수 있습니다. 이러한 어트리뷰트는 점 표현식으로 액세스할 수 없으며, 대신 [`getattr()`](builtins/functions.md#getattr "getattr")로 가져와야 합니다.

**awaitable (어웨이터블)**
  [`await`](reference/expressions.md#await) 표현식에 사용할 수 있는 객체. [코루틴](#term-coroutine) 이나 [`__await__()`](reference/datamodel.md#object.__await__ "object.__await__") 메서드를 가진 객체가 될 수 있습니다. [**PEP 492**](https://peps.python.org/pep-0492/)를 보세요.

**BDFL**
  자비로운 종신 독재자 (Benevolent Dictator For Life), 즉 [Guido van Rossum](https://gvanrossum.github.io/), 파이썬의 창시자.

**binary file (바이너리 파일)**
  [바이트열류 객체들](#term-bytes-like-object)을 읽고 쓸 수 있는 [파일 객체](#term-file-object). 바이너리 파일의 예로는 바이너리 모드 (`'rb'`, `'wb'` 또는 `'rb+'`) 로 열린 파일, [`sys.stdin.buffer`](library/sys.md#sys.stdin "sys.stdin"), [`sys.stdout.buffer`](library/sys.md#sys.stdout "sys.stdout"), [`io.BytesIO`](library/io.md#io.BytesIO "io.BytesIO") 와 [`gzip.GzipFile`](library/gzip.md#gzip.GzipFile "gzip.GzipFile") 의 인스턴스를 들 수 있습니다.

  [`str`](builtins/stdtypes.md#str "str") 객체를 읽고 쓸 수 있는 파일 객체에 대해서는 [텍스트 파일](#term-text-file) 도 참조하세요.

**borrowed reference (빌린 참조)**
  파이썬의 C API에서, 빌린 참조는 객체를 사용하는 코드가 그 참조를 소유하지 않는 객체 참조입니다. 객체가 파괴되면 매달린 포인터(dangling pointer)가 됩니다. 예를 들어, 가비지 수거는 객체에 대한 마지막 [강한 참조](#term-strong-reference)를 제거하여 객체를 파괴할 수 있습니다.

  빌린 참조를 마지막으로 사용하기 전에 객체가 파괴될 수 없는 경우를 제외하고, [빌린 참조](#term-borrowed-reference)에 대해 [`Py_INCREF()`](https://docs.python.org/3.15/c-api/refcounting.html#c.Py_INCREF "Py_INCREF")를 호출하여 그 자리에서 [강한 참조](#term-strong-reference)로 변환하는 것이 좋습니다. [`Py_NewRef()`](https://docs.python.org/3.15/c-api/refcounting.html#c.Py_NewRef "Py_NewRef") 함수를 사용하여 새로운 강한 참조를 만들 수 있습니다.

**bytes-like object (바이트열류 객체)**
  [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects) 를 지원하고 C-[연속](#term-contiguous) 버퍼를 익스포트 할 수 있습니다. 여러 공통 [`memoryview`](builtins/stdtypes.md#memoryview "memoryview") 객체들은 물론이고 [`bytes`](builtins/stdtypes.md#bytes "bytes"), [`bytearray`](builtins/stdtypes.md#bytearray "bytearray"), [`array.array`](library/array.md#array.array "array.array") 객체들을 포함합니다. 바이트열류 객체들은 바이너리 데이터를 다루는 여러 가지 연산들에 사용될 수 있습니다; 압축, 바이너리 파일로 저장, 소켓을 통한 전송 같은 것들이 있습니다.

  어떤 연산들은 바이너리 데이터가 가변적일 필요가 있습니다. 이런 경우에 설명서는 종종 “읽고-쓰기 바이트열류 객체”라고 표현합니다. 가변 버퍼 객체의 예로는 [`bytearray`](builtins/stdtypes.md#bytearray "bytearray") 와 `bytearray` 의 [`memoryview`](builtins/stdtypes.md#memoryview "memoryview") 가 있습니다. 다른 연산들은 바이너리 데이터가 불변 객체 (“읽기 전용 바이트열류 객체”)에 저장되도록 요구합니다; 이런 것들의 예로는 [`bytes`](builtins/stdtypes.md#bytes "bytes")와 `bytes` 객체의 `memoryview` 가 있습니다.

**bytecode (바이트 코드)**
  파이썬 소스 코드는 바이트 코드로 컴파일되는데, CPython 인터프리터에서 파이썬 프로그램의 내부 표현입니다. 바이트 코드는 `.pyc` 파일에 캐시 되어, 같은 파일을 두 번째 실행할 때 더 빨라지게 만듭니다 (소스에서 바이트 코드로의 재컴파일을 피할 수 있습니다). 이 “중간 언어” 는 각 바이트 코드에 대응하는 기계를 실행하는 [가상 기계](#term-virtual-machine) 에서 실행된다고 말합니다. 바이트 코드는 서로 다른 파이썬 가상 기계에서 작동할 것으로 기대하지도, 파이썬 배포 간에 안정적이지도 않다는 것에 주의해야 합니다.

  바이트 코드 명령어들의 목록은 [dis 모듈](library/dis.md#bytecodes) 설명서에 나옵니다.

**callable (콜러블)**
  콜러블은 다음 문법으로, 필요하면 인자들([인자](#term-argument) 참조)과 함께, 호출할 수 있는 객체입니다:

  ```python
  callable(argument1, argument2, argumentN)
  ```

  [함수](#term-function)와, 더 나아가 [메서드](#term-method)는 콜러블입니다. [`__call__()`](reference/datamodel.md#object.__call__ "object.__call__") 메서드를 구현하는 클래스의 인스턴스도 콜러블입니다.

**callback (콜백)**
  인자로 전달되는 미래의 어느 시점에서 실행될 서브 루틴 함수.

**class (클래스)**
  사용자 정의 객체들을 만들기 위한 주형. 클래스 정의는 보통 클래스의 인스턴스를 대상으로 연산하는 메서드 정의들을 포함합니다.

**class variable (클래스 변수)**
  클래스에서 정의되고 클래스 수준 (즉, 클래스의 인스턴스에서가 아니라) 에서만 수정되는 변수.

**closure variable (클로저 변수)**
  [중첩된 스코프](#term-nested-scope)에서 참조되는 [자유 변수](#term-free-variable)로, 실행 시간에 전역이나 내장 이름 공간에서 찾는 것이 아니라 바깥 스코프에서 정의된 것입니다. 쓰기 액세스를 허용하기 위해 [`nonlocal`](reference/simple_stmts.md#nonlocal) 키워드로 명시적으로 정의하거나, 변수를 읽기만 한다면 묵시적으로 정의될 수 있습니다.

  예를 들어, 다음 코드의 `inner` 함수에서 `x`와 `print`는 모두 [자유 변수](#term-free-variable)이지만, `x`만 *클로저 변수*입니다:

  ```python
  def outer():
      x = 0
      def inner():
          nonlocal x
          x += 1
          print(x)
      return inner
  ```

  [`codeobject.co_freevars`](reference/datamodel.md#codeobject.co_freevars "codeobject.co_freevars") 어트리뷰트(이름과 달리, 참조된 모든 자유 변수를 나열하지 않고 클로저 변수의 이름만 포함합니다) 때문에, 의도한 의미가 구체적으로 클로저 변수를 가리키는 경우에도 더 일반적인 용어인 [자유 변수](#term-free-variable)가 사용될 때가 있습니다.

**complex number (복소수)**
  익숙한 실수 시스템의 확장인데, 모든 숫자가 실수부와 허수부의 합으로 표현됩니다. 허수부는 실수에 허수 단위(`-1`의 제곱근)를 곱한 것인데, 종종 수학에서는 `i`로, 공학에서는 `j`로 표기합니다. 파이썬은 후자의 표기법을 쓰는 복소수를 기본 지원합니다; 허수부는 `j` 접미사를 붙여서 표기합니다, 예를 들어, `3+1j`. [`math`](library/math.md#module-math "math: Mathematical functions (sin() etc.).") 모듈의 복소수 버전이 필요하면, [`cmath`](library/cmath.md#module-cmath "cmath: Mathematical functions for complex numbers.")를 사용합니다. 복소수의 활용은 꽤 수준 높은 수학적 기능입니다. 필요하다고 느끼지 못한다면, 거의 확실히 무시해도 좋습니다.

**concurrency (동시성)**
  컴퓨터 프로그램이 여러 작업을 동시에 수행하는 능력입니다. 파이썬은 여러 형태의 동시성을 활용하는 프로그램을 작성하기 위한 라이브러리를 제공합니다. [`asyncio`](library/asyncio.md#module-asyncio "asyncio: Asynchronous I/O.")는 비동기 태스크와 코루틴을 다루는 라이브러리입니다. [`threading`](library/threading.md#module-threading "threading: Thread-based parallelism.")은 운영 체제 스레드에, [`multiprocessing`](library/multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.")은 운영 체제 프로세스에 액세스할 수 있게 해줍니다. 멀티 코어 프로세서는 서로 다른 CPU 코어에서 스레드와 프로세스를 동시에 실행할 수 있습니다([병렬성](#term-parallelism) 참조).

**concurrent modification (동시 수정)**
  여러 스레드가 공유 데이터를 동시에 수정하는 것입니다. 적절한 동기화가 없는 동시 수정은 [경쟁 조건](#term-race-condition)을 일으킬 수 있으며, [데이터 경쟁](#term-data-race)이나 데이터 손상, 또는 둘 다를 유발할 수도 있습니다.

**context (컨텍스트)**
  이 용어는 사용되는 위치와 방식에 따라 의미가 다릅니다. 몇 가지 일반적인 의미는 다음과 같습니다:

  - [`with`](reference/compound_stmts.md#with) 문을 통해 [컨텍스트 관리자](#term-context-manager)가 만드는 일시적인 상태 또는 환경.
  - 특정 [`contextvars.Context`](library/contextvars.md#contextvars.Context "contextvars.Context") 객체와 연관되고 [`ContextVar`](library/contextvars.md#contextvars.ContextVar "contextvars.ContextVar") 객체를 통해 액세스되는 키-값 연결의 모음. [컨텍스트 변수](#term-context-variable)도 참조하세요.
  - [`contextvars.Context`](library/contextvars.md#contextvars.Context "contextvars.Context") 객체. [현재 컨텍스트](#term-current-context)도 참조하세요.

**context management protocol (컨텍스트 관리 프로토콜)**
  [`with`](reference/compound_stmts.md#with) 문이 호출하는 [`__enter__()`](reference/datamodel.md#object.__enter__ "object.__enter__")와 [`__exit__()`](reference/datamodel.md#object.__exit__ "object.__exit__") 메서드입니다. [**PEP 343**](https://peps.python.org/pep-0343/)을 참조하세요.

**context manager (컨텍스트 관리자)**
  [컨텍스트 관리 프로토콜](#term-context-management-protocol)을 구현하고 [`with`](reference/compound_stmts.md#with) 문에서 보이는 환경을 제어하는 객체. [**PEP 343**](https://peps.python.org/pep-0343/)을 참조하십시오.

**context variable (컨텍스트 변수)**
  어떤 컨텍스트가 [현재 컨텍스트](#term-current-context)인지에 따라 값이 달라지는 변수입니다. 값은 [`contextvars.ContextVar`](library/contextvars.md#contextvars.ContextVar "contextvars.ContextVar") 객체를 통해 액세스합니다. 컨텍스트 변수는 주로 동시에 실행되는 비동기 태스크 사이에서 상태를 격리하는 데 사용됩니다.

**contiguous (연속)**
  버퍼는 정확히 *C-연속(C-contiguous)*이거나 *포트란 연속(Fortran contiguous)*일 때 연속이라고 여겨집니다. 영차원 버퍼는 C-연속이면서 포트란 연속입니다. 일차원 배열에서, 항목들은 서로에 인접하고, 0에서 시작하는 오름차순 인덱스의 순서대로 메모리에 배치되어야 합니다. 다차원 C-연속 배열에서, 메모리 주소의 순서대로 항목들을 방문할 때 마지막 인덱스가 가장 빨리 변합니다. 하지만, 포트란 연속 배열에서는, 첫 번째 인덱스가 가장 빨리 변합니다.

**coroutine (코루틴)**
  코루틴은 서브루틴의 더 일반화된 형태입니다. 서브루틴은 한 지점에서 진입하고 다른 지점에서 탈출합니다. 코루틴은 여러 다른 지점에서 진입하고, 탈출하고, 재개할 수 있습니다. 이것들은 [`async def`](reference/compound_stmts.md#async-def) 문으로 구현할 수 있습니다. [**PEP 492**](https://peps.python.org/pep-0492/)를 보세요.

**coroutine function (코루틴 함수)**
  [코루틴](#term-coroutine) 객체를 돌려주는 함수. 코루틴 함수는 [`async def`](reference/compound_stmts.md#async-def) 문으로 정의될 수 있고, [`await`](reference/expressions.md#await) 와 [`async for`](reference/compound_stmts.md#async-for)와 [`async with`](reference/compound_stmts.md#async-with) 키워드를 포함할 수 있습니다. 이것들은 [**PEP 492**](https://peps.python.org/pep-0492/) 에 의해 도입되었습니다.

**CPython**
  파이썬 프로그래밍 언어의 규범적인 구현인데, [python.org](https://www.python.org)에서 배포됩니다. 이 구현을 Jython 이나 IronPython 과 같은 다른 것들과 구별할 필요가 있을 때 용어 “CPython” 이 사용됩니다.

**current context (현재 컨텍스트)**
  [`ContextVar`](library/contextvars.md#contextvars.ContextVar "contextvars.ContextVar") 객체가 [컨텍스트 변수](#term-context-variable)의 값에 액세스(가져오기 또는 설정)하기 위해 현재 사용하는 [컨텍스트](#term-context)([`contextvars.Context`](library/contextvars.md#contextvars.Context "contextvars.Context") 객체)입니다. 각 스레드에는 자체적인 현재 컨텍스트가 있습니다. 비동기 태스크를 실행하는 프레임워크([`asyncio`](library/asyncio.md#module-asyncio "asyncio: Asynchronous I/O.") 참조)는 각 태스크를 컨텍스트와 연관시키며, 태스크가 실행을 시작하거나 재개할 때마다 이 컨텍스트가 현재 컨텍스트가 됩니다.

**cyclic isolate (순환 격리)**
  참조 순환 안에서 서로를 참조하지만, 그룹 밖의 객체에서는 참조되지 않는 하나 이상의 객체로 이루어진 하위 그룹입니다. [순환 가비지 수거기](#term-garbage-collection)의 목표는 이러한 그룹을 식별하고 참조 순환을 끊어 메모리를 회수할 수 있게 하는 것입니다.

**data race (데이터 경쟁)**
  여러 스레드가 같은 메모리 위치에 동시에 액세스하고, 그 액세스 중 적어도 하나가 쓰기이며, 스레드들이 액세스를 제어하기 위한 동기화를 전혀 사용하지 않는 상황입니다. 데이터 경쟁은 [비결정적](#term-non-deterministic) 동작으로 이어지며 데이터 손상을 일으킬 수 있습니다. [록](#term-lock)과 다른 [동기화 프리미티브](#term-synchronization-primitive)를 적절히 사용하면 데이터 경쟁이 방지됩니다. 데이터 경쟁은 네이티브 코드에서만 일어날 수 있지만, 그 [네이티브 코드](#term-native-code)가 파이썬 API에 노출될 수 있다는 점에 유의하세요. [경쟁 조건](#term-race-condition)과 [스레드 안전](#term-thread-safe)도 참조하세요.

**deadlock (교착 상태)**
  둘 이상의 작업(스레드, 프로세스 또는 코루틴)이 서로 자원을 해제하거나 동작을 완료하기를 무한정 기다려, 어느 것도 진행하지 못하는 상황입니다. 예를 들어, 스레드 A가 록 1을 보유한 채 록 2를 기다리고, 스레드 B가 록 2를 보유한 채 록 1을 기다리면, 두 스레드는 무한정 기다리게 됩니다. 파이썬에서는 여러 록을 서로 충돌하는 순서로 획득하거나 순환하는 join/await 의존성이 있을 때 흔히 발생합니다. 여러 [록](#term-lock)을 항상 일관된 순서로 획득하면 교착 상태를 피할 수 있습니다. 록과 [재진입 가능](#term-reentrant)도 참조하세요.

**decorator (데코레이터)**
  다른 함수를 반환하는 함수로, 보통 `@wrapper` 문법을 사용하여 함수 변환으로 적용됩니다. 데코레이터의 흔한 예는 [`@classmethod`](builtins/functions.md#classmethod "classmethod")와 [`@staticmethod`](builtins/functions.md#staticmethod "staticmethod")입니다.

  데코레이터 문법은 단지 편의 문법일 뿐입니다. 다음 두 함수 정의는 의미상으로 동등합니다:

  ```python
  def f(arg):
      ...
  f = staticmethod(f)

  @staticmethod
  def f(arg):
      ...
  ```

  같은 개념이 클래스에도 존재하지만, 덜 자주 쓰입니다. 데코레이터에 대한 더 자세한 내용은 [함수 정의](reference/compound_stmts.md#function) 와 [클래스 정의](reference/compound_stmts.md#class) 의 설명서를 보면 됩니다.

**descriptor (디스크립터)**
  메서드 [`__get__()`](reference/datamodel.md#object.__get__ "object.__get__") 이나 [`__set__()`](reference/datamodel.md#object.__set__ "object.__set__") 이나 [`__delete__()`](reference/datamodel.md#object.__delete__ "object.__delete__")를 정의하는 객체. 클래스 어트리뷰트가 디스크립터일 때, 어트리뷰트 조회는 특별한 연결 작용을 일으킵니다. 보통, *a.b*를 읽거나, 쓰거나, 삭제하는데 사용할 때, *a*의 클래스 딕셔너리에서 *b* 라고 이름 붙여진 객체를 찾습니다. 하지만 *b*가 디스크립터면, 해당하는 디스크립터 메서드가 호출됩니다. 디스크립터를 이해하는 것은 파이썬에 대한 깊은 이해의 열쇠인데, 함수, 메서드, 프로퍼티, 클래스 메서드, 스태틱 메서드, 슈퍼 클래스 참조 등의 많은 기능의 기초를 이루고 있기 때문입니다.

  디스크립터의 메서드들에 대한 자세한 내용은 [디스크립터 구현하기](reference/datamodel.md#descriptors)나 [디스크립터 사용법 안내서](howto/descriptor.md#descriptorhowto)에 나옵니다.

**dictionary (딕셔너리)**
  임의의 키를 값에 대응시키는 연관 배열 (associative array). 키는 [`__hash__()`](reference/datamodel.md#object.__hash__ "object.__hash__") 와 [`__eq__()`](reference/datamodel.md#object.__eq__ "object.__eq__") 메서드를 갖는 모든 객체가 될 수 있습니다. 펄에서 해시라고 부릅니다.

**dictionary comprehension (딕셔너리 컴프리헨션)**
  이터러블에 있는 요소 전체나 일부를 처리하고 결과를 담은 딕셔너리를 반환하는 간결한 방법. `results = {n: n ** 2 for n in range(10)}`은 값 `n ** 2`에 매핑된 키 `n`을 포함하는 딕셔너리를 생성합니다. [컴프리헨션](reference/expressions.md#comprehensions)을 참조하십시오.

**dictionary view (딕셔너리 뷰)**
  [`dict.keys()`](builtins/stdtypes.md#dict.keys "dict.keys"), [`dict.values()`](builtins/stdtypes.md#dict.values "dict.values"), [`dict.items()`](builtins/stdtypes.md#dict.items "dict.items") 메서드가 돌려주는 객체들을 딕셔너리 뷰라고 부릅니다. 이것들은 딕셔너리 항목들에 대한 동적인 뷰를 제공하는데, 딕셔너리가 변경될 때, 뷰가 이 변화를 반영한다는 뜻입니다. 딕셔너리 뷰를 완전한 리스트로 바꾸려면 `list(dictview)`를 사용하면 됩니다. [딕셔너리 뷰 객체](builtins/stdtypes.md#dict-views)를 보세요.

**docstring (독스트링)**
  클래스, 함수, 모듈에서 첫 번째 표현식으로 나타나는 문자열 리터럴. 스위트가 실행될 때는 무시되지만, 컴파일러에 의해 인지되어 둘러싼 클래스, 함수, 모듈의 [`__doc__`](builtins/stdtypes.md#definition.__doc__ "definition.__doc__") 어트리뷰트로 삽입됩니다. 인트로스펙션을 통해 사용할 수 있으므로, 객체의 설명서를 위한 규범적인 장소입니다.

**duck-typing (덕 타이핑)**
  올바른 인터페이스를 가졌는지 판단하는데 객체의 형을 보지 않는 프로그래밍 스타일; 대신, 단순히 메서드나 어트리뷰트가 호출되거나 사용됩니다 (“오리처럼 보이고 오리처럼 꽥꽥댄다면, 그것은 오리다.”) 특정한 형 대신에 인터페이스를 강조함으로써, 잘 설계된 코드는 다형적인 치환을 허락함으로써 유연성을 개선할 수 있습니다. 덕 타이핑은 [`type()`](builtins/functions.md#type "type") 이나 [`isinstance()`](builtins/functions.md#isinstance "isinstance") 을 사용한 검사를 피합니다. (하지만, 덕 타이핑이 [추상 베이스 클래스](#term-abstract-base-class) 로 보완될 수 있음에 유의해야 합니다.) 대신에, [`hasattr()`](builtins/functions.md#hasattr "hasattr") 검사나 [EAFP](#term-EAFP) 프로그래밍을 씁니다.

**dunder (던더)**
  “이중 밑줄(double underscore)”의 비공식적인 줄임말로, [특수 메서드](#term-special-method)에 관해 이야기할 때 사용됩니다. 예를 들어, `__init__`은 흔히 “던더 이닛(dunder init)”이라고 발음합니다.

**EAFP**
  허락보다는 용서를 구하기가 쉽다 (Easier to ask for forgiveness than permission). 이 흔히 볼 수 있는 파이썬 코딩 스타일은, 올바른 키나 어트리뷰트의 존재를 가정하고, 그 가정이 틀리면 예외를 잡습니다. 이 깔끔하고 빠른 스타일은 많은 [`try`](reference/compound_stmts.md#try)와 [`except`](reference/compound_stmts.md#except) 문의 존재로 특징지어집니다. 이 테크닉은 C와 같은 다른 많은 언어에서 자주 사용되는 [LBYL](#term-LBYL) 스타일과 대비됩니다.

**evaluate function (평가 함수)**
  [`type`](reference/simple_stmts.md#type) 문으로 만든 형 에일리어스의 값처럼, 객체의 느긋하게 평가되는 어트리뷰트를 평가하기 위해 호출할 수 있는 함수입니다.

**exhausted (소진된)**
  모든 값을 만들어 낸 [이터레이터](#term-iterator)를 소진되었다(*exhausted*)고 합니다. 다음 값을 가져오려는 추가 시도(예를 들어, [`next()`](builtins/functions.md#next "next") 호출)는 [`StopIteration`](builtins/exceptions.md#StopIteration "StopIteration")(또는 [비동기 이터레이터](#term-asynchronous-iterator)의 경우 [`StopAsyncIteration`](builtins/exceptions.md#StopAsyncIteration "StopAsyncIteration"))을 발생시킵니다.

**expression (표현식)**
  어떤 값으로 평가될 수 있는 문법 조각입니다. 다시 말해, 표현식은 리터럴, 이름, 어트리뷰트 액세스, 연산자, 함수 호출처럼 모두 값을 반환하는 표현식 요소들이 모인 것입니다. 모든 언어 구조가 표현식인 것은 아닙니다. [`while`](reference/compound_stmts.md#while)처럼 표현식으로 사용할 수 없는 [문장](#term-statement)도 있습니다. 대입도 표현식이 아니라 문장입니다.

**extension module (확장 모듈)**
  C 나 C++로 작성된 모듈인데, 파이썬의 C API를 사용해서 핵심이나 사용자 코드와 상호 작용합니다.

**f-string (f-문자열)**

**포맷 문자열 리터럴**
  `f`나 `F`를 앞에 붙인 문자열 리터럴을 흔히 “f-문자열”이라고 부르는데, [포맷 문자열 리터럴](reference/lexical_analysis.md#f-strings)의 줄임말입니다. [**PEP 498**](https://peps.python.org/pep-0498/)도 참조하세요.

**file object (파일 객체)**
  하부 자원에 대해 파일 지향적 API(`read()` 나 `write()` 같은 메서드들)를 드러내는 객체. 만들어진 방법에 따라, 파일 객체는 실제 디스크 상의 파일이나 다른 저장 장치나 통신 장치 (예를 들어, 표준 입출력, 인-메모리 버퍼, 소켓, 파이프, 등등)에 대한 액세스를 중계할 수 있습니다. 파일 객체는 *파일류 객체 (file-like objects)*나 *스트림 (streams)* 이라고도 불립니다.

  실제로는 세 부류의 파일 객체들이 있습니다. 날(raw) [바이너리 파일](#term-binary-file), 버퍼드(buffered) 바이너리 파일, [텍스트 파일](#term-text-file). 이들의 인터페이스는 [`io`](library/io.md#module-io "io: Core tools for working with streams.") 모듈에서 정의됩니다. 파일 객체를 만드는 규범적인 방법은 [`open()`](builtins/functions.md#open "open") 함수를 쓰는 것입니다.

**file-like object (파일류 객체)**
  [파일 객체](#term-file-object) 의 비슷한 말.

**filesystem encoding and error handler (파일시스템 인코딩과 에러 처리기)**
  파이썬이 운영 체제에서 온 바이트열을 디코딩하고 운영 체제로 보낼 유니코드를 인코딩하는 데 사용하는 인코딩과 에러 처리기입니다.

  파일 시스템 인코딩은 128 미만의 모든 바이트를 성공적으로 디코딩하도록 보장해야 합니다. 파일 시스템 인코딩이 이를 보장하지 못하면, API 함수가 [`UnicodeError`](builtins/exceptions.md#UnicodeError "UnicodeError")를 발생시킬 수 있습니다.

  [`sys.getfilesystemencoding()`](library/sys.md#sys.getfilesystemencoding "sys.getfilesystemencoding")과 [`sys.getfilesystemencodeerrors()`](library/sys.md#sys.getfilesystemencodeerrors "sys.getfilesystemencodeerrors") 함수를 사용하여 파일 시스템 인코딩과 에러 처리기를 얻을 수 있습니다.

  [파일 시스템 인코딩과 에러 처리기](#term-filesystem-encoding-and-error-handler)는 파이썬이 시작할 때 [`PyConfig_Read()`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig_Read "PyConfig_Read") 함수가 구성합니다. [`PyConfig`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig "PyConfig")의 [`filesystem_encoding`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.filesystem_encoding "PyConfig.filesystem_encoding")과 [`filesystem_errors`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.filesystem_errors "PyConfig.filesystem_errors") 멤버를 참조하세요.

  [로케일 인코딩](#term-locale-encoding) 도 보세요.

**finder (파인더)**
  임포트될 모듈을 위한 [로더](#term-loader) 를 찾으려고 시도하는 객체.

  두 종류의 파인더가 있습니다: [`sys.meta_path`](library/sys.md#sys.meta_path "sys.meta_path") 와 함께 사용하는 [메타 경로 파인더](#term-meta-path-finder) 와 [`sys.path_hooks`](library/sys.md#sys.path_hooks "sys.path_hooks") 과 함께 사용하는 [경로 엔트리 파인더](#term-path-entry-finder).

  더 자세한 내용은 [파인더(finder)와 로더(loader)](reference/import.md#finders-and-loaders) 와 [`importlib`](library/importlib.md#module-importlib "importlib: The implementation of the import machinery.")를 참조하십시오.

**floor division (정수 나눗셈)**
  가장 가까운 정수로 내림하는 수학적 나눗셈. 정수 나눗셈 연산자는 `//` 다. 예를 들어, 표현식 `11 // 4` 의 값은 `2`가 되지만, 실수 나눗셈은 `2.75`를 돌려줍니다. `\ (-11) // 4` 가 `-2.75`를 *내림* 한 `-3`이 됨에 유의해야 합니다. [**PEP 238**](https://peps.python.org/pep-0238/)을 보세요.

**free threading (자유 스레딩)**
  같은 인터프리터 안에서 여러 스레드가 파이썬 바이트코드를 동시에 실행할 수 있는 스레딩 모델입니다. 한 번에 하나의 스레드만 파이썬 바이트코드를 실행할 수 있게 하는 [전역 인터프리터 록](#term-global-interpreter-lock)과 대비됩니다. [**PEP 703**](https://peps.python.org/pep-0703/)을 참조하세요.

**free-threaded build (자유 스레드 빌드)**
  [자유 스레딩](#term-free-threading)을 지원하는 [CPython](#term-CPython) 빌드로, 컴파일 전에 [`--disable-gil`](using/configure.md#cmdoption-disable-gil) 옵션을 사용하여 구성합니다.

  [자유 스레딩에 대한 파이썬 지원](howto/free-threading-python.md#freethreading-python-howto)를 참조하세요.

**free variable (자유 변수)**
  공식적으로, [언어 실행 모델](reference/executionmodel.md#bind-names)에 정의된 대로, 자유 변수는 어떤 이름 공간에서 사용되지만 그 이름 공간의 지역 변수가 아닌 모든 변수입니다. 예는 [클로저 변수](#term-closure-variable)를 참조하세요. 실용적으로는, [`codeobject.co_freevars`](reference/datamodel.md#codeobject.co_freevars "codeobject.co_freevars") 어트리뷰트의 이름 때문에, 이 용어가 클로저 변수의 동의어로 사용되기도 합니다.

**function (함수)**
  호출자에게 어떤 값을 돌려주는 일련의 문장들. 없거나 그 이상의 [인자](#term-argument) 가 전달될 수 있는데, 바디의 실행에 사용될 수 있습니다. [매개변수](#term-parameter) 와 [메서드](#term-method) 와 [함수 정의](reference/compound_stmts.md#function) 섹션도 보세요.

**function annotation (함수 어노테이션)**
  함수 매개변수나 반환 값의 [어노테이션](#term-annotation).

  함수 어노테이션은 일반적으로 [형 힌트](#term-type-hint) 로 사용됩니다: 예를 들어, 이 함수는 두 개의 [`int`](builtins/functions.md#int "int") 인자를 받아들일 것으로 기대되고, 동시에 `int` 반환 값을 줄 것으로 기대됩니다:

  ```python
  def sum_two_numbers(a: int, b: int) -> int:
     return a + b
  ```

  함수 어노테이션 문법은 [함수 정의](reference/compound_stmts.md#function) 절에서 설명합니다.

  이 기능을 설명하는 [변수 어노테이션](#term-variable-annotation) 과 [**PEP 484**](https://peps.python.org/pep-0484/)를 참조하세요. 또한 어노테이션에 대한 모범 사례는 [어노테이션 모범 사례](howto/annotations.md#annotations-howto)를 참조하세요.

**__future__**
  [퓨처 문](reference/simple_stmts.md#future)인 `from __future__ import <feature>`는 파이썬의 향후 릴리스에서 표준이 될 문법이나 의미론을 사용하여 현재 모듈을 컴파일하도록 컴파일러에 지시합니다. [`__future__`](library/__future__.md#module-__future__ "__future__: Future statement definitions") 모듈은 가능한 *feature* 값을 설명합니다. 이 모듈을 임포트하고 그 변수들을 평가하면, 새 기능이 언제 언어에 처음 추가되었고 언제 기본값이 될 것인지(또는 되었는지) 알 수 있습니다:

  ```python
  >>> import __future__
  >>> __future__.division
  _Feature((2, 2, 0, 'alpha', 2), (3, 0, 0, 'alpha', 0), 8192)
  ```

**garbage collection (가비지 수거)**
  더 사용되지 않는 메모리를 반납하는 절차. 파이썬은 참조 횟수 추적과 참조 순환을 감지하고 끊을 수 있는 순환 가비지 수거기를 통해 가비지 수거를 수행합니다. 가비지 수거기는 [`gc`](library/gc.md#module-gc "gc: Interface to the cycle-detecting garbage collector.") 모듈을 사용해서 제어할 수 있습니다.

**generator (제너레이터)**
  비공식적으로 문맥에 따라 [제너레이터 함수](#term-generator-function) 또는 [제너레이터 이터레이터](#term-generator-iterator)를 뜻하는 데 사용됩니다. 공식 용어인 제너레이터 함수와 제너레이터 이터레이터는 실제로는 흔히 쓰이지 않으며, “제너레이터”만으로도 거의 항상 충분합니다.

**generator function (제너레이터 함수)**
  [제너레이터](#term-generator) 객체를 반환하는 함수입니다. 일반 함수처럼 보이지만, [`for`](reference/compound_stmts.md#for) 루프에서 사용할 수 있거나 [`next()`](builtins/functions.md#next "next") 함수로 한 번에 하나씩 가져올 수 있는 일련의 값을 만드는 [`yield`](reference/simple_stmts.md#yield) 표현식을 포함한다는 점이 다릅니다. [일드 표현식(Yield expressions)](reference/expressions.md#yieldexpr)을 참조하세요.

**generator iterator (제너레이터 이터레이터)**
  [제너레이터 함수](#term-generator-function)나 [제너레이터 표현식](#term-generator-expression)이 만드는 객체입니다.

  각 [`yield`](reference/simple_stmts.md#yield)는 일시적으로 처리를 중단하고, (지역 변수들과 대기 중인 try-문들을 포함하는) 실행 상태를 기억합니다. *제너레이터 이터레이터*가 재개되면, 떠난 곳에서 다시 시작합니다(호출할 때마다 새로 시작하는 함수와 대비됩니다).

  제너레이터 이터레이터는 중단된 제너레이터로 값을 보내는 [`send()`](builtins/stdtypes.md#generator.send "generator.send") 메서드와, 제너레이터가 일시 중지된 지점에서 예외를 발생시키는 [`throw()`](builtins/stdtypes.md#generator.throw "generator.throw") 메서드도 구현합니다. [제너레이터 이터레이터](builtins/stdtypes.md#generator-methods)를 참조하세요.

**generator expression (제너레이터 표현식)**
  [이터레이터](#term-iterator)를 돌려주는 [표현식](#term-expression). 루프 변수와 범위를 정의하는 `for` 절과 생략 가능한 `if` 절이 뒤에 붙는 일반 표현식 처럼 보입니다. 결합한 표현식은 둘러싼 함수를 위한 값들을 만들어냅니다:

  ```python
  >>> sum(i*i for i in range(10))         # sum of squares 0, 1, 4, ... 81
  285
  ```

**generic function (제네릭 함수)**
  같은 연산을 서로 다른 형들에 대해 구현한 여러 함수로 구성된 함수. 호출 때 어떤 구현이 사용될지는 디스패치 알고리즘에 의해 결정됩니다.

  용어집의 [싱글 디스패치](#term-single-dispatch) 항목과 [`@functools.singledispatch`](library/functools.md#functools.singledispatch "functools.singledispatch") 데코레이터, [**PEP 443**](https://peps.python.org/pep-0443/)도 참조하세요.

**generic type (제네릭 형)**
  매개 변수화 할 수 있는 [형](#term-type); 일반적으로 [`list`](builtins/stdtypes.md#list "list") 나 [`dict`](builtins/stdtypes.md#dict "dict")와 같은 [컨테이너 클래스](reference/datamodel.md#sequence-types). [형 힌트](#term-type-hint)와 [어노테이션](#term-annotation)에 사용됩니다.

  자세한 내용은 [제네릭 에일리어스 형](builtins/stdtypes.md#types-genericalias), [**PEP 483**](https://peps.python.org/pep-0483/), [**PEP 484**](https://peps.python.org/pep-0484/), [**PEP 585**](https://peps.python.org/pep-0585/), [`typing`](library/typing.md#module-typing "typing: Support for type hints (see :pep:`484`).") 모듈을 참조하세요.

**GIL**
  [전역 인터프리터 록](#term-global-interpreter-lock) 을 보세요.

**global interpreter lock (전역 인터프리터 록)**
  한 번에 오직 하나의 스레드가 파이썬 [바이트 코드](#term-bytecode) 를 실행하도록 보장하기 위해 [CPython](#term-CPython) 인터프리터가 사용하는 메커니즘. ([`dict`](builtins/stdtypes.md#dict "dict")와 같은 중요한 내장형들을 포함하는) 객체 모델이 묵시적으로 동시 액세스에 대해 안전하도록 만들어서 CPython 구현을 단순하게 만듭니다. 인터프리터 전체를 잠그는 것은 인터프리터를 다중스레드화하기 쉽게 만드는 대신, 다중 프로세서 기계가 제공하는 병렬성의 많은 부분을 희생합니다.

  하지만, 어떤 확장 모듈들은, 표준이나 제삼자 모두, 압축이나 해싱 같은 계산 집약적인 작업을 수행할 때는 GIL을 반납하도록 설계되었습니다. 또한, I/O를 할 때는 항상 GIL을 반납합니다.

  파이썬 3.13부터 [`--disable-gil`](using/configure.md#cmdoption-disable-gil) 빌드 구성을 사용하여 GIL을 비활성화할 수 있습니다. 이 기능은 다중 스레드 응용 프로그램의 성능을 높이고 멀티 코어 CPU를 효율적으로 사용하기 쉽게 해줍니다. 자세한 내용은 [**PEP 703**](https://peps.python.org/pep-0703/)을 참조하세요.

  이전 버전의 파이썬 C API에서는, 함수를 사용하려면 GIL을 보유해야 한다고 선언하는 경우가 있었습니다. 이는 [연결된 스레드 상태](#term-attached-thread-state)가 있어야 함을 뜻합니다.

**global state (전역 상태)**
  모듈 수준 변수, 클래스 변수, 또는 [확장 모듈](#term-extension-module)의 C 정적 변수처럼 프로그램 전체에서 액세스할 수 있는 데이터입니다. 다중 스레드 프로그램에서, 스레드 사이에 공유되는 전역 상태는 일반적으로 [경쟁 조건](#term-race-condition)과 [데이터 경쟁](#term-data-race)을 피하기 위해 동기화가 필요합니다.

**hash-based pyc (해시 기반 pyc)**
  유효성을 판별하기 위해 해당 소스 파일의 최종 수정 시간이 아닌 해시를 사용하는 바이트 코드 캐시 파일. [캐시된 바이트 코드 무효화](reference/import.md#pyc-invalidation)을 참조하세요.

**hashable (해시 가능)**
  객체가 일생 그 값이 변하지 않는 해시값을 갖고 ([`__hash__()`](reference/datamodel.md#object.__hash__ "object.__hash__") 메서드가 필요합니다), 다른 객체와 비교될 수 있으면 ([`__eq__()`](reference/datamodel.md#object.__eq__ "object.__eq__") 메서드가 필요합니다), *해시 가능*하다고 합니다. 같다고 비교되는 해시 가능한 객체들의 해시값은 같아야 합니다.

  해시 가능성은 객체를 딕셔너리의 키나 집합의 멤버로 사용할 수 있게 하는데, 이 자료 구조들이 내부적으로 해시값을 사용하기 때문입니다.

  대부분 파이썬의 불변 내장 객체들은 해시 가능합니다; (리스트나 딕셔너리 같은) 가변 컨테이너들은 그렇지 않습니다; (튜플이나 frozenset 같은) 불변 컨테이너들은 그들의 요소들이 해시 가능할 때만 해시 가능합니다. 사용자 정의 클래스의 인스턴스 객체들은 기본적으로 해시 가능합니다. (자기 자신을 제외하고는) 모두 다르다고 비교되고, 해시값은 [`id()`](builtins/functions.md#id "id")로 부터 만들어집니다.

**IDLE**
  파이썬을 위한 통합 개발 및 학습 환경 (Integrated Development and Learning Environment). [IDLE — 파이썬 편집기와 셸](library/idle.md#idle)은 파이썬의 표준 배포판에 따라오는 기초적인 편집기와 인터프리터 환경입니다.

**immortal (불멸)**
  *불멸 객체(immortal objects)*는 [**PEP 683**](https://peps.python.org/pep-0683/)에서 도입된 CPython 구현 세부 사항입니다.

  객체가 불멸이면, 그 [참조 횟수](#term-reference-count)는 절대 수정되지 않으므로, 인터프리터가 실행되는 동안 절대 할당 해제되지 않습니다. 예를 들어, CPython에서 [`True`](builtins/constants.md#True "True")와 [`None`](builtins/constants.md#None "None")은 불멸입니다.

  불멸 객체는 [`sys._is_immortal()`](library/sys.md#sys._is_immortal "sys._is_immortal")이나 C API의 [`PyUnstable_IsImmortal()`](https://docs.python.org/3.15/c-api/object.html#c.PyUnstable_IsImmortal "PyUnstable_IsImmortal")을 통해 식별할 수 있습니다.

**immutable (불변)**
  값이 고정된 객체입니다. 불변 객체에는 숫자, 문자열, 튜플이 포함됩니다. 이러한 객체는 변경될 수 없습니다. 다른 값을 저장하려면 새 객체를 만들어야 합니다. 불변 객체는 변하지 않는 해시값이 필요한 곳, 예를 들어 딕셔너리의 키에서 중요한 역할을 합니다. 불변 객체는 생성된 후 상태를 수정할 수 없어 부적절하게 동기화된 [동시 수정](#term-concurrent-modification)에 대한 우려가 없으므로, 본질적으로 [스레드 안전](#term-thread-safe)합니다.

**import path (임포트 경로)**
  [경로 기반 파인더](#term-path-based-finder) 가 임포트 할 모듈을 찾기 위해 검색하는 장소들 (또는 [경로 엔트리](#term-path-entry)) 의 목록. 임포트 하는 동안, 이 장소들의 목록은 보통 [`sys.path`](library/sys.md#sys.path "sys.path") 로부터 옵니다, 하지만 서브 패키지의 경우 부모 패키지의 `__path__` 어트리뷰트로부터 올 수도 있습니다.

**importing (임포팅)**
  한 모듈의 파이썬 코드가 다른 모듈의 파이썬 코드에서 사용될 수 있도록 하는 절차.

**importer (임포터)**
  모듈을 찾기도 하고 로드 하기도 하는 객체; 동시에 [파인더](#term-finder) 이자 [로더](#term-loader) 객체입니다.

**index (인덱스)**
  [시퀀스](#term-sequence)에서 요소의 위치를 나타내는 숫자 값입니다.

  파이썬에서 인덱싱은 0에서 시작합니다. 예를 들어, `things[0]`은 `things`의 *첫 번째* 요소를 가리키고, `things[1]`은 두 번째 요소를 가리킵니다.

  어떤 문맥에서는, 파이썬이 시퀀스의 끝에서부터 세는 음수 인덱스와 [슬라이스](#term-slice)를 사용한 인덱싱을 허용합니다.

  [서브스크립트](#term-subscript)도 참조하세요.

**interactive (대화형)**
  파이썬은 대화형 인터프리터를 갖고 있는데, 인터프리터 프롬프트에서 문장과 표현식을 입력할 수 있고, 즉각 실행된 결과를 볼 수 있다는 뜻입니다. 인자 없이 단지 `python`을 실행하세요 (컴퓨터의 주메뉴에서 선택하는 것도 가능할 수 있습니다). 새 아이디어를 검사하거나 모듈과 패키지를 들여다보는 매우 강력한 방법입니다 (`help(x)`를 기억하세요). 대화형 모드에 대한 자세한 내용은 [대화형 모드](tutorial/appendix.md#tut-interac)를 보세요.

**interpreted (인터프리티드)**
  바이트 코드 컴파일러의 존재 때문에 그 구분이 흐릿해지기는 하지만, 파이썬은 컴파일 언어가 아니라 인터프리터 언어입니다. 이것은 명시적으로 실행 파일을 만들지 않고도, 소스 파일을 직접 실행할 수 있다는 뜻입니다. 그 프로그램이 좀 더 천천히 실행되기는 하지만, 인터프리터 언어는 보통 컴파일 언어보다 짧은 개발/디버깅 주기를 갖습니다. [대화형](#term-interactive) 도 보세요.

**interpreter shutdown (인터프리터 종료)**
  종료하라는 요청을 받을 때, 파이썬 인터프리터는 특별한 시기에 진입하는데, 모듈이나 여러 가지 중요한 내부 구조들과 같은 모든 할당된 자원들을 단계적으로 반납합니다. 또한, [가비지 수거기](#term-garbage-collection) 를 여러 번 호출합니다. 사용자 정의 파괴자나 weakref 콜백에 있는 코드들의 실행을 시작시킬 수 있습니다. 종료 시기 동안 실행되는 코드는 다양한 예외들을 만날 수 있는데, 그것이 의존하는 자원들이 더 기능하지 않을 수 있기 때문입니다 (흔한 예는 라이브러리 모듈이나 경고 장치들입니다).

  인터프리터 종료의 주된 원인은 실행되는 `__main__` 모듈이나 스크립트가 실행을 끝내는 것입니다.

**iterable (이터러블)**
  멤버들을 한 번에 하나씩 돌려줄 수 있는 객체. 이터러블의 예로는 모든 ([`list`](builtins/stdtypes.md#list "list"), [`str`](builtins/stdtypes.md#str "str"), [`tuple`](builtins/stdtypes.md#tuple "tuple") 같은) 시퀀스 형들, [`dict`](builtins/stdtypes.md#dict "dict") 같은 몇몇 비 시퀀스 형들, [파일 객체들](#term-file-object), [`__iter__()`](reference/datamodel.md#object.__iter__ "object.__iter__") 나 [시퀀스](#term-sequence) 개념을 구현하는 [`__getitem__()`](reference/datamodel.md#object.__getitem__ "object.__getitem__") 메서드를 써서 정의한 모든 클래스의 객체들이 있습니다.

  이터러블은 [`for`](reference/compound_stmts.md#for) 루프에 사용될 수 있고, 시퀀스를 필요로 하는 다른 많은 곳 ([`zip()`](builtins/functions.md#zip "zip"), [`map()`](builtins/functions.md#map "map"), …) 에 사용될 수 있습니다. 이터러블 객체가 내장 함수 [`iter()`](builtins/functions.md#iter "iter") 에 인자로 전달되면, 그 객체의 이터레이터를 돌려줍니다. 이 이터레이터는 값들의 집합을 한 번 거치는 동안 유효합니다. 이터러블을 사용할 때, 보통은 `iter()` 를 호출하거나, 이터레이터 객체를 직접 다룰 필요는 없습니다. `for` 문은 이것들을 여러분을 대신해서 자동으로 해주는데, 루프를 도는 동안 이터레이터를 잡아둘 이름 없는 변수를 만듭니다. [이터레이터](#term-iterator), [시퀀스](#term-sequence), [제너레이터](#term-generator) 도 보세요.

**iterator (이터레이터)**
  데이터의 스트림을 나타내는 객체입니다. 이터레이터의 [`__next__()`](builtins/stdtypes.md#iterator.__next__ "iterator.__next__") 메서드를 반복적으로 호출하면(또는 내장 함수 [`next()`](builtins/functions.md#next "next")로 전달하면) 스트림에 있는 항목들을 차례대로 반환합니다. 더 이상 데이터가 없을 때는 대신 [`StopIteration`](builtins/exceptions.md#StopIteration "StopIteration") 예외를 발생시킵니다. 이 지점에서, 이터레이터 객체는 [소진](#term-exhausted)되고, 이후의 모든 `__next__()` 메서드 호출은 다시 `StopIteration`을 발생시키기만 합니다. 이터레이터는 이터레이터 객체 자신을 반환하는 [`__iter__()`](builtins/stdtypes.md#iterator.__iter__ "iterator.__iter__") 메서드를 가질 것이 요구되므로, 모든 이터레이터는 이터러블이기도 하고 다른 이터러블이 받아들여지는 대부분의 곳에서 사용될 수 있습니다. 중요한 예외 중 하나는 여러 번의 이터레이션을 시도하는 코드입니다. ([`list`](builtins/stdtypes.md#list "list") 같은) 컨테이너 객체는 [`iter()`](builtins/functions.md#iter "iter") 함수로 전달하거나 [`for`](reference/compound_stmts.md#for) 루프에 사용할 때마다 새 이터레이터를 만듭니다. 이터레이터에 대해 이런 일을 하려고 하면, 앞선 이터레이션에 사용된 같은 소진된 이터레이터 객체를 반환하여, 빈 컨테이너처럼 보이게 만듭니다.

  [이터레이션 관련 형](builtins/stdtypes.md#typeiter) 에 더 자세한 내용이 있습니다.

  CPython은 이터레이터가 [`__iter__()`](builtins/stdtypes.md#iterator.__iter__ "iterator.__iter__")를 정의해야 한다는 요구 사항을 일관되게 적용하지 않습니다. 또한 [자유 스레드](#term-free-threading) CPython은 이터레이터 연산의 [스레드 안전](#term-thread-safe) 동작을 보장하지 않는다는 점에 유의하세요.

**key (키)**
  [매핑](#term-mapping)에서 항목을 식별하는 값입니다. [서브스크립트](#term-subscript)도 참조하세요.

**key function (키 함수)**
  키 함수 또는 콜레이션(collation) 함수는 정렬(sorting)이나 배열(ordering)에 사용되는 값을 돌려주는 콜러블입니다. 예를 들어, [`locale.strxfrm()`](library/locale.md#locale.strxfrm "locale.strxfrm") 은 로케일 특정 방식을 따르는 정렬 키를 만드는 데 사용됩니다.

  파이썬의 많은 도구가 요소들이 어떻게 순서 지어지고 묶이는지를 제어하기 위해 키 함수를 받아들입니다. 이런 것들에는 [`min()`](builtins/functions.md#min "min"), [`max()`](builtins/functions.md#max "max"), [`sorted()`](builtins/functions.md#sorted "sorted"), [`list.sort()`](builtins/stdtypes.md#list.sort "list.sort"), [`heapq.merge()`](library/heapq.md#heapq.merge "heapq.merge"), [`heapq.nsmallest()`](library/heapq.md#heapq.nsmallest "heapq.nsmallest"), [`heapq.nlargest()`](library/heapq.md#heapq.nlargest "heapq.nlargest"), [`itertools.groupby()`](library/itertools.md#itertools.groupby "itertools.groupby") 이 있습니다.

  키 함수를 만드는 여러 방법이 있습니다. 예를 들어, [`str.casefold()`](builtins/stdtypes.md#str.casefold "str.casefold") 메서드는 케이스 구분 없는 정렬을 위한 키 함수로 사용할 수 있습니다. 대안적으로, 키 함수는 `lambda r: (r[0], r[2])` 같은 [`lambda`](reference/expressions.md#lambda) 표현식으로 만들 수도 있습니다. 또한, [`operator.attrgetter()`](library/operator.md#operator.attrgetter "operator.attrgetter"), [`operator.itemgetter()`](library/operator.md#operator.itemgetter "operator.itemgetter"), [`operator.methodcaller()`](library/operator.md#operator.methodcaller "operator.methodcaller")는 세 가지 키 함수 생성자입니다. 키 함수를 만들고 사용하는 예는 [정렬 HOW TO](howto/sorting.md#sortinghowto)를 참조하세요.

**keyword argument (키워드 인자)**
  [인자](#term-argument) 를 보세요.

**lambda (람다)**
  호출될 때 값이 구해지는 하나의 [표현식](#term-expression) 으로 구성된 이름 없는 인라인 함수. 람다 함수를 만드는 문법은 `lambda [parameters]: expression` 입니다.

**지연 임포트**
  임포트한 이름이 처음 사용될 때까지 모듈의 검색과 실행을 미루는 임포트입니다. 결정될 때까지는 프락시가 임포트한 객체를 나타냅니다. [지연 임포트](reference/simple_stmts.md#lazy-imports)를 참조하세요.

**LBYL**
  뛰기 전에 보라 (Look before you leap). 이 코딩 스타일은 호출이나 조회를 하기 전에 명시적으로 사전 조건들을 검사합니다. 이 스타일은 [EAFP](#term-EAFP) 접근법과 대비되고, 많은 [`if`](reference/compound_stmts.md#if) 문의 존재로 특징지어집니다.

  다중 스레드 환경에서, LBYL 접근 방식은 “보기”와 “뛰기” 사이에 [경쟁 조건](#term-race-condition)을 만들 위험이 있습니다. 예를 들어, 코드 `if key in mapping: return mapping[key]`는 검사 후 조회 전에 다른 스레드가 *mapping*에서 *key*를 제거하면 실패할 수 있습니다. 이 문제는 [록](#term-lock)을 사용하거나 [EAFP](#term-EAFP) 접근 방식을 사용하여 해결할 수 있습니다. [스레드 안전](#term-thread-safe)도 참조하세요.

**lexical analyzer (어휘 분석기)**
  *토큰화기(tokenizer)*의 공식 이름입니다. [토큰](#term-token)을 참조하세요.

**list (리스트)**
  내장 파이썬 [시퀀스](#term-sequence)입니다. 이름과 달리, 요소에 대한 액세스가 *O*(1)이므로 연결 리스트보다는 다른 언어의 배열과 비슷합니다. [내장형에 대한 연산의 시간 복잡도](builtins/time-complexity.md#time-complexity)를 참조하세요.

**list comprehension (리스트 컴프리헨션)**
  시퀀스의 요소들 전부 또는 일부를 처리하고 그 결과를 리스트로 돌려주는 간결한 방법. `result = ['{:#04x}'.format(x) for x in range(256) if x % 2 == 0]` 는 0에서 255 사이에 있는 짝수들의 16진수 (0x..) 들을 포함하는 문자열의 리스트를 만듭니다. [`if`](reference/compound_stmts.md#if) 절은 생략할 수 있습니다. 생략하면, `range(256)`에 있는 모든 요소가 처리됩니다.

**lock (록)**
  한 번에 하나의 스레드만 공유 자원에 액세스할 수 있게 하는 [동기화 프리미티브](#term-synchronization-primitive)입니다. 스레드는 보호되는 자원에 액세스하기 전에 록을 획득하고 이후에 해제해야 합니다. 스레드가 다른 스레드에서 이미 보유 중인 록을 획득하려고 하면, 록을 사용할 수 있게 될 때까지 블록합니다. 파이썬의 [`threading`](library/threading.md#module-threading "threading: Thread-based parallelism.") 모듈은 [`Lock`](library/threading.md#threading.Lock "threading.Lock")(기본 록)과 [`RLock`](library/threading.md#threading.RLock "threading.RLock")([재진입 가능](#term-reentrant) 록)을 제공합니다. 록은 [경쟁 조건](#term-race-condition)을 방지하고 공유 데이터에 대한 [스레드 안전](#term-thread-safe) 액세스를 보장하는 데 사용됩니다. 큐, 생산자/소비자 패턴, 스레드 로컬 상태처럼 록을 대신하는 설계 패턴도 있습니다. [교착 상태](#term-deadlock)와 재진입 가능도 참조하세요.

**lock-free (록 없는)**
  [록](#term-lock)을 전혀 획득하지 않고 원자적 CPU 명령을 사용하여 정확성을 보장하는 연산입니다. 록 없는 연산은 서로 블록하지 않고 동시에 실행할 수 있으며, 록을 보유한 연산에 의해 블록되지 않습니다. [자유 스레드](#term-free-threading) 파이썬에서, [`dict`](builtins/stdtypes.md#dict "dict")와 [`list`](builtins/stdtypes.md#list "list") 같은 내장형은 록 없는 읽기 연산을 제공합니다. 이는 여러 단계의 수정이 [객체별 록](#term-per-object-lock)을 보유하고 있더라도, 수정하는 동안 다른 스레드가 중간 상태를 관찰할 수 있음을 뜻합니다.

**loader (로더)**
  모듈을 로드하는 객체입니다. [`Loader`](library/importlib.md#importlib.abc.Loader "importlib.abc.Loader") 인터페이스를 구현하려면 `exec_module()`과 `create_module()` 메서드를 정의해야 합니다. 로더는 보통 [파인더](#term-finder)가 반환합니다. 다음도 참조하세요:

  - [파인더(finder)와 로더(loader)](reference/import.md#finders-and-loaders)
  - [`importlib.abc.Loader`](library/importlib.md#importlib.abc.Loader "importlib.abc.Loader")
  - [**PEP 302**](https://peps.python.org/pep-0302/)

**locale encoding (로케일 인코딩)**
  유닉스에서는 LC_CTYPE 로케일의 인코딩입니다. [`locale.setlocale(locale.LC_CTYPE, new_locale)`](library/locale.md#locale.setlocale "locale.setlocale")로 설정할 수 있습니다.

  윈도우에서는 ANSI 코드 페이지입니다(예: `"cp1252"`).

  안드로이드와 VxWorks에서, 파이썬은 로케일 인코딩으로 `"utf-8"`을 사용합니다.

  [`locale.getencoding()`](library/locale.md#locale.getencoding "locale.getencoding")을 사용하여 로케일 인코딩을 얻을 수 있습니다.

  [파일 시스템 인코딩과 에러 처리기](#term-filesystem-encoding-and-error-handler)도 참조하세요.

**magic method (매직 메서드)**
  [특수 메서드](#term-special-method) 의 비공식적인 비슷한 말.

**mapping (매핑)**
  임의의 키 조회를 지원하고 [`collections.abc.Mapping`](library/collections.abc.md#collections.abc.Mapping "collections.abc.Mapping") 이나 [`collections.abc.MutableMapping`](library/collections.abc.md#collections.abc.MutableMapping "collections.abc.MutableMapping") [추상 베이스 클래스](library/collections.abc.md#collections-abstract-base-classes) 에 지정된 메서드들을 구현하는 컨테이너 객체. 예로는 [`dict`](builtins/stdtypes.md#dict "dict"), [`collections.defaultdict`](library/collections.md#collections.defaultdict "collections.defaultdict"), [`collections.OrderedDict`](library/collections.md#collections.OrderedDict "collections.OrderedDict"), [`collections.Counter`](library/collections.md#collections.Counter "collections.Counter") 를 들 수 있습니다.

**meta path finder (메타 경로 파인더)**
  [`sys.meta_path`](library/sys.md#sys.meta_path "sys.meta_path") 의 검색이 돌려주는 [파인더](#term-finder). 메타 경로 파인더는 [경로 엔트리 파인더](#term-path-entry-finder) 와 관련되어 있기는 하지만 다릅니다.

  메타 경로 파인더가 구현하는 메서드들에 대해서는 [`importlib.abc.MetaPathFinder`](library/importlib.md#importlib.abc.MetaPathFinder "importlib.abc.MetaPathFinder") 를 보면 됩니다.

**metaclass (메타 클래스)**
  클래스의 클래스. 클래스 정의는 클래스 이름, 클래스 딕셔너리, 베이스 클래스들의 목록을 만듭니다. 메타 클래스는 이 세 인자를 받아서 클래스를 만드는 책임을 집니다. 대부분의 객체 지향형 프로그래밍 언어들은 기본 구현을 제공합니다. 파이썬을 특별하게 만드는 것은 커스텀 메타 클래스를 만들 수 있다는 것입니다. 대부분 사용자에게는 이 도구가 전혀 필요 없지만, 필요가 생길 때, 메타 클래스는 강력하고 우아한 해법을 제공합니다. 어트리뷰트 액세스의 로깅(logging), 스레드 안전성의 추가, 객체 생성 추적, 싱글톤 구현과 많은 다른 작업에 사용됐습니다.

  [메타 클래스](reference/datamodel.md#metaclasses) 에서 더 자세한 내용을 찾을 수 있습니다.

**method (메서드)**
  클래스 바디 안에서 정의되는 함수. 그 클래스의 인스턴스의 어트리뷰트로서 호출되면, 그 메서드는 첫 번째 [인자](#term-argument) (보통 `self` 라고 불린다) 로 인스턴스 객체를 받습니다. [함수](#term-function) 와 [중첩된 스코프](#term-nested-scope) 를 보세요.

**method resolution order (메서드 결정 순서)**
  메서드 결정 순서는 조회하는 동안 멤버를 검색하는 베이스 클래스들의 순서입니다. 2.3 릴리스부터 파이썬 인터프리터에 사용된 알고리즘의 상세한 내용은 [파이썬 2.3 메서드 결정 순서](howto/mro.md#python-2-3-mro)를 보세요.

**module (모듈)**
  파이썬 코드의 조직화 단위를 담당하는 객체. 모듈은 임의의 파이썬 객체들을 담는 이름 공간을 갖습니다. 모듈은 [임포팅](#term-importing) 절차에 의해 파이썬으로 로드됩니다.

  [패키지](#term-package) 도 보세요.

**module spec (모듈 스펙)**
  모듈을 로드하는데 사용되는 임포트 관련 정보들을 담고 있는 이름 공간. [`importlib.machinery.ModuleSpec`](library/importlib.md#importlib.machinery.ModuleSpec "importlib.machinery.ModuleSpec") 의 인스턴스.

  [모듈 스펙](reference/import.md#module-specs) 도 보세요.

**MRO**
  [메서드 결정 순서](#term-method-resolution-order) 를 보세요.

**mutable (가변)**
  프로그램이 진행되는 동안 변경이 허용되는 상태를 가진 [객체](#term-object)입니다. 다중 스레드 프로그램에서, 스레드 사이에 공유되는 가변 객체는 [경쟁 조건](#term-race-condition)을 피하기 위해 주의 깊은 동기화가 필요합니다. [불변](#term-immutable), [스레드 안전](#term-thread-safe), [동시 수정](#term-concurrent-modification)도 참조하세요.

**named tuple (네임드 튜플)**
  “named tuple(네임드 튜플)”이라는 용어는 튜플에서 상속하고 이름 붙은 어트리뷰트를 사용하여 인덱스 할 수 있는 요소에 액세스 할 수 있는 모든 형이나 클래스에 적용됩니다. 형이나 클래스에는 다른 기능도 있을 수 있습니다.

  [`time.localtime()`](library/time.md#time.localtime "time.localtime")과 [`os.stat()`](library/os.md#os.stat "os.stat")가 반환한 값을 포함하여, 여러 내장형이 네임드 튜플입니다. 또 다른 예는 [`sys.float_info`](library/sys.md#sys.float_info "sys.float_info")입니다:

  ```python
  >>> sys.float_info[1]                   # indexed access
  1024
  >>> sys.float_info.max_exp              # named field access
  1024
  >>> isinstance(sys.float_info, tuple)   # kind of tuple
  True
  ```

  일부 네임드 튜플은 내장형(위의 예)입니다. 또는, [`tuple`](builtins/stdtypes.md#tuple "tuple")에서 상속하고 이름 붙은 필드를 정의하는 일반 클래스 정의로 네임드 튜플을 만들 수 있습니다. 이러한 클래스는 직접 작성하거나, [`typing.NamedTuple`](library/typing.md#typing.NamedTuple "typing.NamedTuple")를 계승하거나 팩토리 함수 [`collections.namedtuple()`](library/collections.md#collections.namedtuple "collections.namedtuple")로 만들 수 있습니다. 후자의 기법은 직접 작성하거나 내장 네임드 튜플에서는 찾을 수 없는 몇 가지 추가 메서드를 추가하기도 합니다.

**namespace (이름 공간)**
  변수가 저장되는 장소. 이름 공간은 딕셔너리로 구현됩니다. 객체에 중첩된 이름 공간 (메서드 에서) 뿐만 아니라 지역, 전역, 내장 이름 공간이 있습니다. 이름 공간은 이름 충돌을 방지해서 모듈성을 지원합니다. 예를 들어, 함수 [`builtins.open`](builtins/functions.md#open "open") 과 [`os.open()`](library/os.md#os.open "os.open") 은 그들의 이름 공간에 의해 구별됩니다. 또한, 이름 공간은 어떤 모듈이 함수를 구현하는지를 분명하게 만들어서 가독성과 유지 보수성에 도움을 줍니다. 예를 들어, [`random.seed()`](library/random.md#random.seed "random.seed") 또는 [`itertools.islice()`](library/itertools.md#itertools.islice "itertools.islice") 라고 쓰면 그 함수들이 각각 [`random`](library/random.md#module-random "random: Generate pseudo-random numbers with various common distributions.") 과 [`itertools`](library/itertools.md#module-itertools "itertools: Functions creating iterators for efficient looping.") 모듈에 의해 구현되었음이 명확해집니다.

**namespace package (이름 공간 패키지)**
  오직 서브 패키지들의 컨테이너로만 기능하는 [패키지](#term-package). 이름 공간 패키지는 물리적인 실체가 없을 수도 있고, 특히 `__init__.py` 파일이 없으므로 [정규 패키지](#term-regular-package) 와는 다릅니다.

  이름 공간 패키지는 개별적으로 설치할 수 있는 여러 패키지가 공통 부모 패키지를 가질 수 있게 합니다. 그렇지 않다면, [정규 패키지](#term-regular-package)를 사용하는 것이 좋습니다.

  자세한 내용은 [**PEP 420**](https://peps.python.org/pep-0420/)과 [이름 공간 패키지](reference/import.md#reference-namespace-package)를 참조하세요.

  [모듈](#term-module) 도 보세요.

**native code (네이티브 코드)**
  인터프리트되거나 가상 기계에서 실행되는 코드와 달리, 기계 명령으로 컴파일되어 프로세서에서 직접 실행되는 코드입니다. 파이썬의 맥락에서, 네이티브 코드는 보통 파이썬에서 호출할 수 있는 [확장 모듈](#term-extension-module)의 C, C++, Rust 또는 Fortran 코드를 가리킵니다. 확장 모듈도 참조하세요.

**nested scope (중첩된 스코프)**
  둘러싼 정의에서 변수를 참조하는 능력. 예를 들어, 다른 함수 내부에서 정의된 함수는 바깥 함수에 있는 변수들을 참조할 수 있습니다. 중첩된 스코프는 기본적으로는 참조만 가능할 뿐, 대입은 되지 않는다는 것에 주의해야 합니다. 지역 변수들은 가장 내부의 스코프에서 읽고 씁니다. 마찬가지로, 전역 변수들은 전역 이름 공간에서 읽고 씁니다. [`nonlocal`](reference/simple_stmts.md#nonlocal) 은 바깥 스코프에 쓰는 것을 허락합니다.

**new-style class (뉴스타일 클래스)**
  지금은 모든 클래스 객체에 사용되고 있는 클래스 버전의 예전 이름. 초기의 파이썬 버전에서는, 오직 뉴스타일 클래스만 [`__slots__`](reference/datamodel.md#object.__slots__ "object.__slots__"), 디스크립터, 프라퍼티, [`__getattribute__()`](reference/datamodel.md#object.__getattribute__ "object.__getattribute__"), 클래스 메서드, 스태틱 메서드와 같은 파이썬의 새롭고 다양한 기능들을 사용할 수 있었습니다.

**non-deterministic (비결정적)**
  같은 입력으로 실행하더라도 프로그램의 결과가 실행마다 달라질 수 있는 동작입니다. 다중 스레드 프로그램에서, 비결정적 동작은 흔히 스레드의 상대적인 타이밍이나 끼어드는 순서가 결과에 영향을 주는 [경쟁 조건](#term-race-condition)에서 비롯됩니다. [록](#term-lock)과 다른 [동기화 프리미티브](#term-synchronization-primitive)를 사용한 적절한 동기화는 결정적 동작을 보장하는 데 도움이 됩니다.

**object (객체)**
  상태 (어트리뷰트나 값) 를 갖고 동작 (메서드) 이 정의된 모든 데이터. 또한, 모든 [뉴스타일 클래스](#term-new-style-class) 의 최종적인 베이스 클래스입니다.

**optimized scope (최적화된 스코프)**
  코드를 컴파일할 때 대상 지역 변수 이름을 컴파일러가 확실하게 알 수 있어, 이러한 이름에 대한 읽기와 쓰기 액세스를 최적화할 수 있는 스코프입니다. 함수, 제너레이터, 코루틴, 컴프리헨션, 제너레이터 표현식의 지역 이름 공간은 이런 방식으로 최적화됩니다. 참고: 대부분의 인터프리터 최적화는 모든 스코프에 적용되며, 알려진 지역 및 비지역 변수 이름 집합에 의존하는 최적화만 최적화된 스코프로 제한됩니다.

**optional module (선택적 모듈)**
  [표준 라이브러리](#term-standard-library)의 일부인 [확장 모듈](#term-extension-module)이지만, 보통 제삼자 라이브러리가 없거나 주어진 플랫폼에서 모듈을 사용할 수 없어서 일부 [CPython](#term-CPython) 빌드에는 없을 수 있는 것입니다.

  제삼자 라이브러리가 필요한 선택적 모듈의 목록은 [선택적 모듈의 요구 사항](using/configure.md#optional-module-requirements)를 참조하세요.

**package (패키지)**
  서브 모듈들이나, 재귀적으로 서브 패키지들을 포함할 수 있는 파이썬 [모듈](#term-module). 기술적으로, 패키지는 `__path__` 어트리뷰트가 있는 파이썬 모듈입니다.

  [정규 패키지](#term-regular-package) 와 [이름 공간 패키지](#term-namespace-package) 도 보세요.

**parallelism (병렬성)**
  여러 연산을 동시에(예를 들어 여러 CPU 코어에서) 실행하는 것입니다. [전역 인터프리터 록 (GIL)](#term-global-interpreter-lock)이 있는 파이썬 빌드에서는 한 번에 하나의 스레드만 파이썬 바이트코드를 실행하므로, 여러 CPU 코어를 활용하려면 보통 여러 프로세스(예를 들어 [`multiprocessing`](library/multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism."))나 GIL을 해제하는 네이티브 확장이 필요합니다. [자유 스레드](#term-free-threading) 파이썬에서는, 여러 파이썬 스레드가 서로 다른 코어에서 파이썬 코드를 동시에 실행할 수 있습니다.

**parameter (매개변수)**
  [함수](#term-function) (또는 메서드) 정의에서 함수가 받을 수 있는 [인자](#term-argument) (또는 어떤 경우 인자들) 를 지정하는 이름 붙은 엔티티. 다섯 종류의 매개변수가 있습니다:

  - *위치-키워드 (positional-or-keyword)*: [위치](#term-argument) 나 키워드 인자 로 전달될 수 있는 인자를 지정합니다. 이것이 기본 형태의 매개변수입니다, 예를 들어 다음에서 *foo* 와 *bar*:

    ```python
    def func(foo, bar=None): ...
    ```

  - *위치-전용 (positional-only)*: 위치로만 제공될 수 있는 인자를 지정합니다. 위치 전용 매개변수는 함수 정의의 매개변수 목록에 `/` 문자를 포함하고 그 뒤에 정의할 수 있습니다, 예를 들어 다음에서 *posonly1*과 *posonly2*:

    ```python
    def func(posonly1, posonly2, /, positional_or_keyword): ...
    ```

  - *키워드-전용 (keyword-only)*: 키워드로만 제공될 수 있는 인자를 지정합니다. 키워드-전용 매개변수는 함수 정의의 매개변수 목록에서 앞에 하나의 가변-위치 매개변수나 `*`를 그대로 포함해서 정의할 수 있습니다. 예를 들어, 다음에서 *kw_only1* 와 *kw_only2*:

    ```python
    def func(arg, *, kw_only1, kw_only2): ...
    ```
  - *가변-위치 (var-positional)*: (다른 매개변수들에 의해서 이미 받아들여진 위치 인자들에 더해) 제공될 수 있는 위치 인자들의 임의의 시퀀스를 지정합니다. 이런 매개변수는 매개변수 이름에 `*` 를 앞에 붙여서 정의될 수 있습니다, 예를 들어 다음에서 *args*:

    ```python
    def func(*args, **kwargs): ...
    ```
  - *가변-키워드 (var-keyword)*: (다른 매개변수들에 의해서 이미 받아들여진 키워드 인자들에 더해) 제공될 수 있는 임의의 개수 키워드 인자들을 지정합니다. 이런 매개변수는 매개변수 이름에 `**`를 앞에 붙여서 정의될 수 있습니다, 예를 들어 위의 예에서 *kwargs*.

  매개변수는 선택적 인자들을 위한 기본값뿐만 아니라 선택적이거나 필수 인자들을 지정할 수 있습니다.

  [인자](#term-argument) 용어집 항목, [인자와 매개변수의 차이](faq/programming.md#faq-argument-vs-parameter)에 나오는 FAQ 질문, [`inspect.Parameter`](library/inspect.md#inspect.Parameter "inspect.Parameter") 클래스, [함수 정의](reference/compound_stmts.md#function) 절, [**PEP 362**](https://peps.python.org/pep-0362/)도 보세요.

**per-object lock (객체별 록)**
  모든 객체가 공유하는 전역 록이 아니라 개별 객체 인스턴스와 연관된 [록](#term-lock)입니다. [자유 스레드](#term-free-threading) 파이썬에서, [`dict`](builtins/stdtypes.md#dict "dict")와 [`list`](builtins/stdtypes.md#list "list") 같은 내장형은 객체별 록을 사용하여, 같은 객체에 대한 연산은 직렬화하면서 서로 다른 객체에 대한 연산은 동시에 수행할 수 있게 합니다. 객체별 록을 보유한 연산은 같은 객체에 대한 다른 록 연산이 진행되지 못하게 하지만, [록 없는](#term-lock-free) 연산은 블록하지 않습니다.

**path entry (경로 엔트리)**
  [경로 기반 파인더](#term-path-based-finder) 가 임포트 할 모듈들을 찾기 위해 참고하는 [임포트 경로](#term-import-path) 상의 하나의 장소.

**path entry finder (경로 엔트리 파인더)**
  [`sys.path_hooks`](library/sys.md#sys.path_hooks "sys.path_hooks") 에 있는 콜러블 (즉, [경로 엔트리 훅](#term-path-entry-hook)) 이 돌려주는 [파인더](#term-finder) 인데, 주어진 [경로 엔트리](#term-path-entry) 로 모듈을 찾는 방법을 알고 있습니다.

  경로 엔트리 파인더들이 구현하는 메서드들은 [`importlib.abc.PathEntryFinder`](library/importlib.md#importlib.abc.PathEntryFinder "importlib.abc.PathEntryFinder") 에 나옵니다.

**path entry hook (경로 엔트리 훅)**
  [`sys.path_hooks`](library/sys.md#sys.path_hooks "sys.path_hooks") 리스트에 있는 콜러블인데, 특정 [경로 엔트리](#term-path-entry) 에서 모듈을 찾는 법을 알고 있다면 [경로 엔트리 파인더](#term-path-entry-finder) 를 돌려줍니다.

**path based finder (경로 기반 파인더)**
  기본 [메타 경로 파인더들](#term-meta-path-finder) 중 하나인데, [임포트 경로](#term-import-path) 에서 모듈을 찾습니다.

**path-like object (경로류 객체)**
  파일 시스템 경로를 나타내는 객체. 경로류 객체는 경로를 나타내는 [`str`](builtins/stdtypes.md#str "str") 나 [`bytes`](builtins/stdtypes.md#bytes "bytes") 객체이거나 [`os.PathLike`](library/os.md#os.PathLike "os.PathLike") 프로토콜을 구현하는 객체입니다. `os.PathLike` 프로토콜을 지원하는 객체는 [`os.fspath()`](library/os.md#os.fspath "os.fspath") 함수를 호출해서 `str` 나 `bytes` 파일 시스템 경로로 변환될 수 있습니다; 대신 [`os.fsdecode()`](library/os.md#os.fsdecode "os.fsdecode") 와 [`os.fsencode()`](library/os.md#os.fsencode "os.fsencode") 는 각각 `str` 나 `bytes` 결과를 보장하는데 사용될 수 있습니다. [**PEP 519**](https://peps.python.org/pep-0519/)로 도입되었습니다.

**PEP**
  파이썬 개선 제안. PEP는 파이썬 커뮤니티에 정보를 제공하거나 파이썬 또는 그 프로세스 또는 환경에 대한 새로운 기능을 설명하는 설계 문서입니다. PEP는 제안된 기능에 대한 간결한 기술 사양 및 근거를 제공해야 합니다.

  PEP는 주요 새로운 기능을 제안하고 문제에 대한 커뮤니티 입력을 수집하며 파이썬에 들어간 설계 결정을 문서로 만들기 위한 기본 메커니즘입니다. PEP 작성자는 커뮤니티 내에서 합의를 구축하고 반대 의견을 문서화 할 책임이 있습니다.

  [**PEP 1**](https://peps.python.org/pep-0001/) 참조하세요.

**portion (포션)**
  [**PEP 420**](https://peps.python.org/pep-0420/) 에서 정의한 것처럼, 이름 공간 패키지에 이바지하는 하나의 디렉터리에 들어있는 파일들의 집합 (zip 파일에 저장되는 것도 가능합니다).

**positional argument (위치 인자)**
  [인자](#term-argument) 를 보세요.

**provisional API (잠정 API)**
  잠정 API는 표준 라이브러리의 과거 호환성 보장으로부터 신중히 제외된 것입니다. 인터페이스의 큰 변화가 예상되지는 않지만, 잠정적이라고 표시되는 한, 코어 개발자들이 필요하다고 생각한다면 과거 호환성이 유지되지 않는 변경이 일어날 수 있습니다. 그런 변경은 불필요한 방식으로 일어나지는 않을 것입니다 — API를 포함하기 전에 놓친 중대하고 근본적인 결함이 발견된 경우에만 일어날 것입니다.

  잠정 API에서조차도, 과거 호환성이 유지되지 않는 변경은 “최후의 수단”으로 여겨집니다 - 모든 식별된 문제들에 대해 과거 호환성을 유지하는 해법을 찾으려는 모든 시도가 선행됩니다.

  이 절차는 표준 라이브러리가 오랜 시간 동안 잘못된 설계 오류에 발목 잡히지 않고 발전할 수 있도록 만듭니다. 더 자세한 내용은 [**PEP 411**](https://peps.python.org/pep-0411/)을 보면 됩니다.

**provisional package (잠정 패키지)**
  [잠정 API](#term-provisional-API) 를 보세요.

**Python 3000 (파이썬 3000)**
  파이썬 3.x 배포 라인의 별명 (버전 3의 배포가 먼 미래의 이야기던 시절에 만들어진 이름이다.) 이것을 “Py3k” 로 줄여 쓰기도 합니다.

**Pythonic (파이썬다운)**
  다른 언어들에서 일반적인 개념들을 사용해서 코드를 구현하는 대신, 파이썬 언어에서 가장 자주 사용되는 이디엄들을 가까이 따르는 아이디어나 코드 조각. 예를 들어, 파이썬에서 자주 쓰는 이디엄은 [`for`](reference/compound_stmts.md#for) 문을 사용해서 이터러블의 모든 요소로 루핑하는 것입니다. 다른 많은 언어에는 이런 종류의 구성물이 없으므로, 파이썬에 익숙하지 않은 사람들은 대신에 숫자 카운터를 사용하기도 합니다:

  ```python
  for i in range(len(food)):
      print(food[i])
  ```

  더 깔끔한, 파이썬다운 방법은 이렇습니다:

  ```python
  for piece in food:
      print(piece)
  ```

**qualified name (정규화된 이름)**
  모듈의 전역 스코프에서 모듈에 정의된 클래스, 함수, 메서드에 이르는 “경로”를 보여주는 점으로 구분된 이름. [**PEP 3155**](https://peps.python.org/pep-3155/) 에서 정의됩니다. 최상위 함수와 클래스의 경우에, 정규화된 이름은 객체의 이름과 같습니다:

  ```python
  >>> class C:
  ...     class D:
  ...         def meth(self):
  ...             pass
  ...
  >>> C.__qualname__
  'C'
  >>> C.D.__qualname__
  'C.D'
  >>> C.D.meth.__qualname__
  'C.D.meth'
  ```

  모듈을 가리키는데 사용될 때, *완전히 정규화된 이름(fully qualified name)*은 모든 부모 패키지들을 포함해서 모듈로 가는 점으로 분리된 이름을 의미합니다, 예를 들어, `email.mime.text`:

  ```python
  >>> import email.mime.text
  >>> email.mime.text.__name__
  'email.mime.text'
  ```

**race condition (경쟁 조건)**
  동작이 이벤트의 상대적인 타이밍이나 순서에 의존하는 프로그램의 상태로, 특히 다중 스레드 프로그램에서 나타납니다. 경쟁 조건은 [비결정적](#term-non-deterministic) 동작과 재현하기 어려운 버그로 이어질 수 있습니다. [데이터 경쟁](#term-data-race)은 공유 메모리에 대한 동기화되지 않은 액세스와 관련된 특정한 유형의 경쟁 조건입니다. [LBYL](#term-LBYL) 코딩 스타일은 다중 스레드 코드에서 특히 경쟁 조건에 취약합니다. [록](#term-lock)과 다른 [동기화 프리미티브](#term-synchronization-primitive)를 사용하면 경쟁 조건을 방지하는 데 도움이 됩니다.

**reference count (참조 횟수)**
  객체에 대한 참조의 개수. 객체의 참조 횟수가 0으로 떨어지면, 메모리가 반납됩니다. 일부 객체는 [불멸](#term-immortal)이며 참조 횟수가 수정되지 않아서, 객체가 할당 해제되지 않습니다. 참조 횟수 추적은 일반적으로 파이썬 코드에 노출되지는 않지만, [CPython](#term-CPython) 구현의 핵심 요소입니다. 프로그래머는 특정 객체의 참조 횟수를 돌려주는 [`sys.getrefcount()`](library/sys.md#sys.getrefcount "sys.getrefcount") 함수를 호출할 수 있습니다.

  [CPython](#term-CPython)에서, 참조 횟수는 안정적이거나 잘 정의된 값으로 간주되지 않습니다. 객체에 대한 참조의 수와, 그 수가 파이썬 코드의 영향을 받는 방식은 버전마다 다를 수 있습니다.

**regular package (정규 패키지)**
  `__init__.py` 파일을 포함하는 디렉터리와 같은 전통적인 [패키지](#term-package).

  [이름 공간 패키지](#term-namespace-package) 도 보세요.

**reentrant (재진입 가능)**
  에러나 [교착 상태](#term-deadlock)를 일으키지 않고 같은 스레드가 여러 번 호출하거나 획득할 수 있는, 함수나 [록](#term-lock)의 성질입니다.

  함수의 경우, 재진입성은 이전 호출이 완료되기 전에 함수를 안전하게 다시 호출할 수 있음을 뜻하며, 함수가 재귀적으로 또는 시그널 처리기에서 호출될 수 있을 때 중요합니다. 스레드 안전하지 않은 함수가 다중 스레드 프로그램에서 재진입하여 호출되면 [비결정적](#term-non-deterministic)일 수 있습니다.

  록의 경우, 파이썬의 [`threading.RLock`](library/threading.md#threading.RLock "threading.RLock")(재진입 가능 록)은 재진입 가능하며, 이는 이미 록을 보유한 스레드가 블록하지 않고 록을 다시 획득할 수 있음을 뜻합니다. 이와 달리, [`threading.Lock`](library/threading.md#threading.Lock "threading.Lock")은 재진입 가능하지 않으므로, 같은 스레드에서 두 번 획득하려고 하면 교착 상태가 발생합니다.

  [록](#term-lock)과 [교착 상태](#term-deadlock)도 참조하세요.

**REPL**
  “읽기-평가-인쇄 루프(read-eval-print loop)”의 약자로, [대화형](#term-interactive) 인터프리터 셸의 다른 이름입니다.

**__slots__**
  클래스 내부의 선언인데, 인스턴스 어트리뷰트들을 위한 공간을 미리 선언하고 인스턴스 딕셔너리를 제거함으로써 메모리를 절감하는 효과를 줍니다. 인기 있기는 하지만, 이 테크닉은 올바르게 사용하기가 좀 까다로운 편이라서, 메모리에 민감한 응용 프로그램에서 많은 수의 인스턴스가 있는 특별한 경우로 한정하는 것이 좋습니다.

**sequence (시퀀스)**
  [`__getitem__()`](reference/datamodel.md#object.__getitem__ "object.__getitem__") 특수 메서드를 통해 정수 인덱스를 사용한 빠른 요소 액세스를 지원하고, 시퀀스의 길이를 돌려주는 [`__len__()`](reference/datamodel.md#object.__len__ "object.__len__") 메서드를 정의하는 [이터러블](#term-iterable). 몇몇 내장 시퀀스들을 나열해보면, [`list`](builtins/stdtypes.md#list "list"), [`str`](builtins/stdtypes.md#str "str"), [`tuple`](builtins/stdtypes.md#tuple "tuple"), [`bytes`](builtins/stdtypes.md#bytes "bytes") 가 있습니다. [`dict`](builtins/stdtypes.md#dict "dict") 또한 `__getitem__()` 과 `__len__()` 을 지원하지만, 조회에 정수 대신 임의의 [해시 가능](#term-hashable) 키를 사용하기 때문에 시퀀스가 아니라 매핑으로 취급된다는 것에 주의해야 합니다.

  [`collections.abc.Sequence`](library/collections.abc.md#collections.abc.Sequence "collections.abc.Sequence") 추상 베이스 클래스는 [`__getitem__()`](reference/datamodel.md#object.__getitem__ "object.__getitem__")과 [`__len__()`](reference/datamodel.md#object.__len__ "object.__len__")을 넘어서 훨씬 풍부한 인터페이스를 정의하는데, [`count()`](builtins/stdtypes.md#sequence.count "sequence.count"), [`index()`](builtins/stdtypes.md#sequence.index "sequence.index"), [`__contains__()`](reference/datamodel.md#object.__contains__ "object.__contains__"), [`__reversed__()`](reference/datamodel.md#object.__reversed__ "object.__reversed__")를 추가합니다. 이 확장된 인터페이스를 구현한 형은 [`register()`](library/abc.md#abc.ABCMeta.register "abc.ABCMeta.register")를 사용해서 명시적으로 등록할 수 있습니다. 시퀀스 메서드 일반에 대한 자세한 문서는 [공통 시퀀스 연산](builtins/stdtypes.md#typesseq-common)을 참조하세요.

**set comprehension (집합 컴프리헨션)**
  이터러블에 있는 요소 전체나 일부를 처리하고 결과를 담은 집합을 반환하는 간결한 방법. `results = {c for c in 'abracadabra' if c not in 'abc'}`는 문자열의 집합 `{'r', 'd'}`를 생성합니다. [컴프리헨션](reference/expressions.md#comprehensions)을 참조하십시오.

**single dispatch (싱글 디스패치)**
  구현이 하나의 인자의 형에 기초해서 결정되는 [제네릭 함수](#term-generic-function) 디스패치의 한 형태.

**slice (슬라이스)**
  [시퀀스](#term-sequence)의 일부를 기술하는 데 사용되는 [`slice`](builtins/functions.md#slice "slice") 형의 객체입니다. 슬라이스 객체는 `variable_name[1:3:5]`처럼 대괄호 안에 콜론을 쓰는, [서브스크립트 표기법](reference/expressions.md#subscriptions)의 [슬라이싱](reference/expressions.md#slicings) 형태를 사용할 때 만들어집니다.

**soft deprecated (약하게 폐지된)**
  약하게 폐지된 API는 새 코드에서 사용하지 말아야 하지만, 이미 존재하는 코드가 사용하는 것은 안전합니다. 이 API는 계속 문서화되고 테스트되지만, 더는 개선되지 않습니다.

  약한 폐지는 일반적인 폐지와 달리 API를 제거할 계획이 없으며 경고를 내지 않습니다.

  [PEP 387: 약한 폐지](https://peps.python.org/pep-0387/#soft-deprecation)를 참조하세요.

**special method (특수 메서드)**
  파이썬이 형에 어떤 연산을, 덧셈 같은, 실행할 때 묵시적으로 호출되는 메서드. 이런 메서드는 두 개의 밑줄로 시작하고 끝나는 이름을 갖고 있습니다. 특수 메서드는 [특수 메서드 이름들](reference/datamodel.md#specialnames) 에 문서로 만들어져 있습니다.

**standard library (표준 라이브러리)**
  공식 파이썬 인터프리터 패키지의 일부로 배포되는 [패키지](#term-package), [모듈](#term-module), [확장 모듈](#term-extension-module)의 모음입니다. 이 모음에 정확히 무엇이 들어가는지는 플랫폼, 사용 가능한 시스템 라이브러리 또는 다른 기준에 따라 달라질 수 있습니다. 설명서는 [파이썬 표준 라이브러리](library/index.md#library-index)에 있습니다.

  가능한 모든 표준 라이브러리 모듈 이름의 목록은 [`sys.stdlib_module_names`](library/sys.md#sys.stdlib_module_names "sys.stdlib_module_names")도 참조하세요.

**statement (문장)**
  문장은 스위트 (코드의 “블록(block)”) 를 구성하는 부분입니다. 문장은 [표현식](#term-expression) 이거나 키워드를 사용하는 여러 가지 구조물 중의 하나입니다. 가령 [`if`](reference/compound_stmts.md#if), [`while`](reference/compound_stmts.md#while), [`for`](reference/compound_stmts.md#for).

**static type checker (정적 형 검사기)**
  파이썬 코드를 읽고 분석하여 잘못된 형과 같은 문제를 찾는 외부 도구입니다. [형 힌트](#term-type-hint)와 [`typing`](library/typing.md#module-typing "typing: Support for type hints (see :pep:`484`).") 모듈도 참조하세요.

**stdlib**
  [표준 라이브러리](#term-standard-library)의 줄임말입니다.

**steal (훔치기)**
  파이썬의 C API에서, 인자를 “*훔친다(stealing)*”는 것은 인자의 소유권이 호출된 함수로 이전됨을 뜻합니다. 호출자는 호출 후 그 참조를 사용해서는 안 됩니다. 일반적으로, 인자를 “훔치는” 함수는 실패하더라도 인자를 훔칩니다.

  전체 설명은 [참조 횟수 상세](https://docs.python.org/3.15/c-api/intro.html#api-refcountdetails)를 참조하세요.

**strong reference (강한 참조)**
  파이썬의 C API에서, 강한 참조는 참조를 가진 코드가 소유하는 객체 참조입니다. 강한 참조는 참조가 만들어질 때 [`Py_INCREF()`](https://docs.python.org/3.15/c-api/refcounting.html#c.Py_INCREF "Py_INCREF")를 호출하여 얻고, 참조가 삭제될 때 [`Py_DECREF()`](https://docs.python.org/3.15/c-api/refcounting.html#c.Py_DECREF "Py_DECREF")로 해제합니다.

  [`Py_NewRef()`](https://docs.python.org/3.15/c-api/refcounting.html#c.Py_NewRef "Py_NewRef") 함수를 사용하여 객체에 대한 강한 참조를 만들 수 있습니다. 보통, 하나의 참조가 누수되는 것을 피하려면, 강한 참조의 스코프를 벗어나기 전에 강한 참조에 대해 [`Py_DECREF()`](https://docs.python.org/3.15/c-api/refcounting.html#c.Py_DECREF "Py_DECREF") 함수를 호출해야 합니다.

  [빌린 참조](#term-borrowed-reference) 도 보세요.

**subscript (서브스크립트)**
  [서브스크립션 표현식](reference/expressions.md#subscriptions)의 대괄호 안에 있는 표현식으로, 예를 들어 `items[3]`의 `3`입니다. 보통 컨테이너의 요소를 선택하는 데 사용됩니다. [매핑](#term-mapping)을 서브스크립트할 때는 [키](#term-key), [시퀀스](#term-sequence)를 서브스크립트할 때는 [인덱스](#term-index)라고도 부릅니다.

**synchronization primitive (동기화 프리미티브)**
  공유 자원에 대한 [스레드 안전](#term-thread-safe) 액세스를 보장하기 위해 여러 스레드의 실행을 조율(동기화)하는 기본 구성 요소입니다. 파이썬의 [`threading`](library/threading.md#module-threading "threading: Thread-based parallelism.") 모듈은 [`Lock`](library/threading.md#threading.Lock "threading.Lock"), [`RLock`](library/threading.md#threading.RLock "threading.RLock"), [`Semaphore`](library/threading.md#threading.Semaphore "threading.Semaphore"), [`Condition`](library/threading.md#threading.Condition "threading.Condition"), [`Event`](library/threading.md#threading.Event "threading.Event"), [`Barrier`](library/threading.md#threading.Barrier "threading.Barrier")를 포함한 여러 동기화 프리미티브를 제공합니다. 또한, [`queue`](library/queue.md#module-queue "queue: A synchronized queue class.") 모듈은 다중 스레드 프로그램에서 특히 유용한 다중 생산자, 다중 소비자 큐를 제공합니다. 이러한 프리미티브는 [경쟁 조건](#term-race-condition)을 방지하고 스레드 실행을 조율하는 데 도움이 됩니다. [록](#term-lock)도 참조하세요.

**t-string (t-문자열)**

**t-문자열**
  `t`나 `T`를 앞에 붙인 문자열 리터럴을 흔히 “t-문자열”이라고 부르는데, [템플릿 문자열 리터럴](reference/lexical_analysis.md#t-strings)의 줄임말입니다.

**text encoding (텍스트 인코딩)**
  파이썬에서 문자열은 (`U+0000`–`U+10FFFF` 범위의) 유니코드 코드 포인트의 시퀀스입니다. 문자열을 저장하거나 전송하려면, 바이트의 시퀀스로 직렬화해야 합니다.

  문자열을 바이트의 시퀀스로 직렬화하는 것을 “인코딩”이라고 하고, 바이트의 시퀀스에서 문자열을 다시 만드는 것을 “디코딩”이라고 합니다.

  다양한 텍스트 직렬화 [코덱](library/codecs.md#standard-encodings)이 있으며, 이를 통틀어 “텍스트 인코딩”이라고 합니다.

**text file (텍스트 파일)**
  [`str`](builtins/stdtypes.md#str "str") 객체를 읽고 쓸 수 있는 [파일 객체](#term-file-object). 종종, 텍스트 파일은 실제로는 바이트 지향 데이터스트림을 액세스하고 [텍스트 인코딩](#term-text-encoding) 을 자동 처리합니다. 텍스트 파일의 예로는 텍스트 모드 (`'r'` 또는 `'w'`) 로 열린 파일, [`sys.stdin`](library/sys.md#sys.stdin "sys.stdin"), [`sys.stdout`](library/sys.md#sys.stdout "sys.stdout"), [`io.StringIO`](library/io.md#io.StringIO "io.StringIO") 의 인스턴스를 들 수 있습니다.

  [바이트열류 객체](#term-bytes-like-object) 를 읽고 쓸 수 있는 파일 객체에 대해서는 [바이너리 파일](#term-binary-file) 도 참조하세요.

**thread state (스레드 상태)**
  [CPython](#term-CPython) 런타임이 OS 스레드에서 실행되기 위해 사용하는 정보입니다. 예를 들어, 현재 예외(있다면)와 바이트코드 인터프리터의 상태가 포함됩니다.

  각 스레드 상태는 하나의 OS 스레드에 결합하지만, 스레드는 사용할 수 있는 많은 스레드 상태를 가질 수 있습니다. 한 번에 최대 하나만 [연결](#term-attached-thread-state)될 수 있습니다.

  함수가 명시적으로 달리 설명하지 않는 한, 파이썬 C API 대부분을 호출하려면 [연결된 스레드 상태](#term-attached-thread-state)가 필요합니다. 바이트코드 인터프리터는 연결된 스레드 상태에서만 실행됩니다.

  각 스레드 상태는 하나의 인터프리터에 속하지만, 각 인터프리터는 같은 OS 스레드에 대한 여러 개를 포함하여 많은 스레드 상태를 가질 수 있습니다. 여러 인터프리터의 스레드 상태가 같은 스레드에 결합할 수 있지만, 주어진 순간에 그 스레드에서는 하나만 [연결](#term-attached-thread-state)될 수 있습니다.

  자세한 내용은 [스레드 상태와 전역 인터프리터 록](https://docs.python.org/3.15/c-api/threads.html#threads)을 참조하세요.

**thread-safe (스레드 안전)**
  여러 스레드가 동시에 사용할 때 올바르게 동작하는 모듈, 함수 또는 클래스입니다. 스레드 안전 코드는 공유 가변 상태를 보호하기 위해 [록](#term-lock) 같은 적절한 [동기화 프리미티브](#term-synchronization-primitive)를 사용하거나, 공유 가변 상태를 아예 피하도록 설계됩니다. [자유 스레드](#term-free-threading) 빌드에서, [`dict`](builtins/stdtypes.md#dict "dict"), [`list`](builtins/stdtypes.md#list "list"), [`set`](builtins/stdtypes.md#set "set") 같은 내장형은 내부 록을 사용하여 많은 연산을 스레드 안전하게 만들지만, 스레드 안전이 반드시 보장되는 것은 아닙니다. 스레드 안전하지 않은 코드는 다중 스레드 프로그램에서 사용될 때 [경쟁 조건](#term-race-condition)과 [데이터 경쟁](#term-data-race)을 겪을 수 있습니다.

**token (토큰)**
  [어휘 분석기](reference/lexical_analysis.md#lexical)(*토큰화기(tokenizer)*라고도 합니다)가 만드는 소스 코드의 작은 단위입니다. 이름, 숫자, 문자열, 연산자, 줄 넘김 등이 토큰으로 표현됩니다.

  [`tokenize`](library/tokenize.md#module-tokenize "tokenize: Lexical scanner for Python source code.") 모듈은 파이썬의 어휘 분석기를 노출합니다. [`token`](library/token.md#module-token "token: Constants representing terminal nodes of the parse tree.") 모듈에는 다양한 유형의 토큰에 대한 정보가 있습니다.

**triple-quoted string (삼중 따옴표 된 문자열)**
  따옴표 (”) 나 작은따옴표 (’) 세 개로 둘러싸인 문자열. 그냥 따옴표 하나로 둘러싸인 문자열에 없는 기능을 제공하지는 않지만, 여러 가지 이유에서 쓸모가 있습니다. 이스케이프 되지 않은 작은따옴표나 큰따옴표를 문자열 안에 포함할 수 있도록 하고, 연결 문자를 쓰지 않고도 여러 줄에 걸칠 수 있는데, 독스트링을 쓸 때 특히 쓸모 있습니다.

**type (형)**
  파이썬 객체의 형은 그것이 어떤 종류의 객체인지를 결정합니다; 모든 객체는 형이 있습니다. 객체의 형은 [`__class__`](reference/datamodel.md#object.__class__ "object.__class__") 어트리뷰트로 액세스할 수 있거나 `type(obj)`로 얻을 수 있습니다.

**type alias (형 에일리어스)**
  형을 식별자에 대입하여 만들어지는 형의 동의어.

  형 에일리어스는 [형 힌트](#term-type-hint)를 단순화하는 데 유용합니다. 예를 들면:

  ```python
  def remove_gray_shades(
          colors: list[tuple[int, int, int]]) -> list[tuple[int, int, int]]:
      pass
  ```

  는 다음과 같이 더 읽기 쉽게 만들 수 있습니다:

  ```python
  Color = tuple[int, int, int]

  def remove_gray_shades(colors: list[Color]) -> list[Color]:
      pass
  ```

  이 기능을 설명하는 [`typing`](library/typing.md#module-typing "typing: Support for type hints (see :pep:`484`).")과 [**PEP 484**](https://peps.python.org/pep-0484/)를 참조하세요.

**type hint (형 힌트)**
  변수, 클래스 어트리뷰트 및 함수 매개변수 나 반환 값의 기대되는 형을 지정하는 [어노테이션](#term-annotation).

  형 힌트는 선택 사항이고 파이썬에서 강제되지는 않지만, [정적 형 검사기](#term-static-type-checker)에 유용합니다. 또한 IDE의 코드 완성 및 리팩토링을 돕습니다.

  지역 변수를 제외하고, 전역 변수, 클래스 어트리뷰트 및 함수의 형 힌트는 [`typing.get_type_hints()`](library/typing.md#typing.get_type_hints "typing.get_type_hints")를 사용하여 액세스할 수 있습니다.

  이 기능을 설명하는 [`typing`](library/typing.md#module-typing "typing: Support for type hints (see :pep:`484`).")과 [**PEP 484**](https://peps.python.org/pep-0484/)를 참조하세요.

**universal newlines (유니버설 줄 넘김)**
  다음과 같은 것들을 모두 줄의 끝으로 인식하는, 텍스트 스트림을 해석하는 태도: 유닉스 개행 문자 관례 `'\n'`, 윈도우즈 관례 `'\r\n'`, 예전의 매킨토시 관례 `'\r'`. 추가적인 사용에 관해서는 [`bytes.splitlines()`](builtins/stdtypes.md#bytes.splitlines "bytes.splitlines") 뿐만 아니라 [**PEP 278**](https://peps.python.org/pep-0278/) 와 [**PEP 3116**](https://peps.python.org/pep-3116/) 도 보세요.

**variable annotation (변수 어노테이션)**
  변수 또는 클래스 어트리뷰트의 [어노테이션](#term-annotation).

  변수 또는 클래스 어트리뷰트에 어노테이션을 달 때 대입은 선택 사항입니다:

  ```python
  class C:
      field: 'annotation'
  ```

  변수 어노테이션은 일반적으로 [형 힌트](#term-type-hint)로 사용됩니다: 예를 들어, 이 변수는 [`int`](builtins/functions.md#int "int") 값을 가질 것으로 기대됩니다:

  ```python
  count: int = 0
  ```

  변수 어노테이션 문법은 섹션 [어노테이트된 대입문(Annotated assignment statements)](reference/simple_stmts.md#annassign) 에서 설명합니다.

  이 기능을 설명하는 [함수 어노테이션](#term-function-annotation), [**PEP 484**](https://peps.python.org/pep-0484/) 및 [**PEP 526**](https://peps.python.org/pep-0526/)을 참조하세요. 또한 어노테이션 작업에 대한 모범 사례는 [어노테이션 모범 사례](howto/annotations.md#annotations-howto)를 참조하세요.

**virtual environment (가상 환경)**
  파이썬 사용자와 응용 프로그램이, 같은 시스템에서 실행되는 다른 파이썬 응용 프로그램들의 동작에 영향을 주지 않으면서, 파이썬 배포 패키지들을 설치하거나 업그레이드하는 것을 가능하게 하는, 협력적으로 격리된 실행 환경.

  [`venv`](library/venv.md#module-venv "venv: Creation of virtual environments.") 도 보세요.

**virtual machine (가상 기계)**
  소프트웨어만으로 정의된 컴퓨터. 파이썬의 가상 기계는 바이트 코드 컴파일러가 출력하는 [바이트 코드](#term-bytecode)를 실행합니다.

**virtual subclass (가상 서브 클래스)**
  [추상 베이스 클래스](#term-abstract-base-class)를 상속하지 않더라도 [`issubclass()`](builtins/functions.md#issubclass "issubclass")와 [`isinstance()`](builtins/functions.md#isinstance "isinstance")가 그 서브 클래스로 취급하는 클래스입니다. ABC의 [`register()`](library/abc.md#abc.ABCMeta.register "abc.ABCMeta.register") 메서드로 클래스를 등록하면 가상 서브 클래스가 됩니다.

**walrus operator (바다코끼리 연산자)**
  [대입 표현식](reference/expressions.md#assignment-expressions) 연산자 `:=`를 가볍게 부르는 말로, 고개를 돌려 보면 바다코끼리(walrus)와 조금 닮았기 때문입니다.

**Zen of Python (파이썬 젠)**
  파이썬 디자인 원리와 철학들의 목록인데, 언어를 이해하고 사용하는 데 도움이 됩니다. 이 목록은 대화형 프롬프트에서 “`import this`” 를 입력하면 보입니다.
