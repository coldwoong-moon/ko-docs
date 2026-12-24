<!-- 원문: https://docs.python.org/3.15/builtins/exceptions.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 내장 예외

파이썬에서, 모든 예외는 [`BaseException`](#BaseException "BaseException") 에서 파생된 클래스의 인스턴스여야 합니다. 특정 클래스를 언급하는 [`except`](../reference/compound_stmts.md#except) 절을 갖는 [`try`](../reference/compound_stmts.md#try) 문에서, 그 절은 그 클래스에서 파생된 모든 예외 클래스를 처리합니다 (하지만 *그것* 이 계승하는 예외 클래스는 처리하지 않습니다). 서브 클래싱을 통해 관련되지 않은 두 개의 예외 클래스는 같은 이름을 갖는다 할지라도 결코 등등하게 취급되지 않습니다.

이 장에서 나열된 내장 예외는 인터프리터나 내장 함수에 의해 생성될 수 있습니다. 따로 언급된 경우를 제외하고는, 에러의 자세한 원인을 나타내는 “연관된 값”을 갖습니다. 이것은 여러 항목의 정보 (예, 에러 코드와 그 코드를 설명하는 문자열)를 담은 문자열이나 튜플 일 수 있습니다. 연관된 값은 보통 예외 클래스의 생성자에 인자로 전달됩니다.

사용자 코드는 내장 예외를 일으킬 수 있습니다. 이것은 예외 처리기를 검사하거나 인터프리터가 같은 예외를 발생시키는 상황과 “같은” 에러 조건을 보고하는 데 사용할 수 있습니다. 그러나 사용자 코드가 부적절한 에러를 발생시키는 것을 막을 방법이 없음을 유의하십시오.

내장 예외 클래스는 새 예외를 정의하기 위해 서브 클래싱 될 수 있습니다. [`BaseException`](#BaseException "BaseException") 이 아니라 [`Exception`](#Exception "Exception") 클래스 나 그 서브 클래스 중 하나에서 새로운 예외를 파생시킬 것을 권장합니다. 예외 정의에 대한 더 많은 정보는 파이썬 자습서의 [사용자 정의 예외](../tutorial/errors.md#tut-userexceptions) 에 있습니다.

## 예외 컨텍스트

예외 객체의 세 어트리뷰트가 예외가 발생한 컨텍스트에 대한 정보를 제공합니다:

**BaseException.__context__**

**BaseException.__cause__**

**BaseException.__suppress_context__**
  다른 예외가 이미 처리되고 있는 동안 새 예외를 발생시키면, 새 예외의 `__context__` 어트리뷰트가 처리 중인 예외로 자동 설정됩니다. 예외는 [`except`](../reference/compound_stmts.md#except)나 [`finally`](../reference/compound_stmts.md#finally) 절, 또는 [`with`](../reference/compound_stmts.md#with) 문이 사용될 때 처리될 수 있습니다.

  이 묵시적인 예외 컨텍스트는 암시적인 예외 상황은 명시적 원인으로 보충될 수 있는데, [`raise`](../reference/simple_stmts.md#raise)와 `from`을 사용합니다:

  ```python
  raise new_exc from original_exc
  ```

  [`from`](../reference/simple_stmts.md#raise) 다음의 표현식은 예외이거나 `None` 이어야 합니다. 이 표현식을 새로 일으키는 예외의 `__cause__` 로 설정합니다. `__cause__` 를 설정하면, 묵시적으로 `__suppress_context__` 를 `True` 로 설정합니다. 그래서, `raise new_exc from None` 을 사용하면 표시의 목적상 이전 예외를 새로운 것으로 대체 하는 효과를 주면서 (예를 들어 [`KeyError`](#KeyError "KeyError") 를 [`AttributeError`](#AttributeError "AttributeError") 로), 디버깅할 때 검사할 수 있도록 이전의 예외를 `__context__` 에 남겨둡니다.

  기본 트레이스백 표시 코드는 예외 자체의 트레이스백 뿐만 아니라 이러한 연결된 예외를 보여줍니다. `__cause__` 에 명시적으로 연결된 예외는 있으면 항상 표시됩니다. `__context__` 에 묵시적으로 연결된 예외는 `__cause__` 가 [`None`](constants.md#None "None") 이고 `__suppress_context__` 가 거짓인 경우에만 표시됩니다.

  두 경우 모두, 예외 자신은 항상 연결된 예외 뒤에 표시되어서, 트레이스백의 마지막 줄은 항상 마지막에 발생한 예외를 보여줍니다.

## 내장 예외를 상속받기

사용자 코드는 예외 형에서 상속하는 서브 클래스를 만들 수 있습니다. 베이스들이 `args` 어트리뷰트를 처리하는 방법 사이의 충돌 가능성과 메모리 레이아웃의 비호환 가능성을 피하기 위해, 한 번에 하나의 예외 형만 서브 클래싱하는 것이 좋습니다.

대부분의 내장 예외는 효율성을 위해 C로 구현되어 있습니다. [Objects/exceptions.c](https://github.com/python/cpython/tree/3.15/Objects/exceptions.c)를 참조하세요. 일부는 사용자 정의 메모리 레이아웃을 가지고 있어서 여러 예외 형에서 상속하는 서브 클래스를 만들 수 없습니다. 형의 메모리 레이아웃은 구현 세부 사항이며 파이썬 버전 간에 변경될 수 있으므로, 향후 새로운 충돌로 이어질 수 있습니다. 따라서, 여러 예외 형을 서브 클래싱하는 것을 완전히 피하는 것이 좋습니다.

## 베이스 클래스

다음 예외는 주로 다른 예외의 베이스 클래스로 사용됩니다.

**exception BaseException**
  모든 내장 예외의 베이스 클래스입니다. 사용자 정의 클래스에 의해 직접 상속되는 것이 아닙니다 (그런 목적으로는 [`Exception`](#Exception "Exception")을 사용하세요). 이 클래스의 인스턴스에 대해 [`str()`](stdtypes.md#str "str") 이 호출되면, 인스턴스로 전달된 인자(들)의 표현을 돌려줍니다. 인자가 없는 경우는 빈 문자열을 돌려줍니다.

  **args**
    예외 생성자에 주어진 인자들의 튜플. 일부 내장 예외(예, [`OSError`](#OSError "OSError"))는 특정 수의 인자를 기대하고 이 튜플의 요소에 특별한 의미를 할당하는 반면, 다른 것들은 보통 오류 메시지를 제공하는 단일 문자열로만 호출됩니다.

  **with_traceback(*tb*)**
    이 메서드는 *tb*를 예외의 새 트레이스백으로 설정하고 예외 객체를 반환합니다. [**PEP 3134**](https://peps.python.org/pep-3134/)의 예외 연쇄 기능이 사용 가능해지기 전에 더 흔히 사용되었습니다. 다음 예제는 트레이스백을 보존하면서 `SomeException`의 인스턴스를 `OtherException`의 인스턴스로 변환하는 방법을 보여줍니다. 일단 발생하면, 현재 프레임이 `OtherException`의 트레이스백에 푸시 됩니다. 원래의 `SomeException`이 호출자에게 전파되도록 허용했더라면 그 트레이스백에 일어났을 일과 같습니다.

    ```python
    try:
        ...
    except SomeException:
        tb = sys.exception().__traceback__
        raise OtherException(...).with_traceback(tb)
    ```

  **__traceback__**
    이 예외와 연관된 [트레이스백 객체](../reference/datamodel.md#traceback-objects)를 담는 쓰기 가능한 필드. [raise 문](../reference/simple_stmts.md#raise)도 참조하세요.

  **add_note(*note*)**
    표준 트레이스백에서 예외 문자열 뒤에 나타나는 예외의 노트에 문자열 `note`를 추가합니다. `note`가 문자열이 아니면 [`TypeError`](#TypeError "TypeError")가 발생합니다.

    버전 3.11에 추가.

  **__notes__**
    [`add_note()`](#BaseException.add_note "BaseException.add_note")로 추가된, 이 예외의 노트들의 리스트. 이 어트리뷰트는 `add_note()`가 호출될 때 만들어집니다.

    버전 3.11에 추가.

**exception Exception**
  모든 시스템 종료 외의 내장 예외는 이 클래스 파생됩니다. 모든 사용자 정의 예외도 이 클래스에서 파생되어야 합니다.

**exception ArithmeticError**
  다양한 산술 에러가 일으키는 내장 예외들의 베이스 클래스: [`OverflowError`](#OverflowError "OverflowError"), [`ZeroDivisionError`](#ZeroDivisionError "ZeroDivisionError"), [`FloatingPointError`](#FloatingPointError "FloatingPointError").

**exception BufferError**
  [버퍼](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects) 관련 연산을 수행할 수 없을 때 발생합니다.

**exception LookupError**
  매핑 또는 시퀀스에 사용된 키 나 인덱스가 잘못되었을 때 발생하는 예외의 베이스 클래스: [`IndexError`](#IndexError "IndexError"), [`KeyError`](#KeyError "KeyError"). [`codecs.lookup()`](../library/codecs.md#codecs.lookup "codecs.lookup") 은 이 예외를 직접 일으킬 수 있습니다.

## 구체적인 예외

다음 예외는 일반적으로 직접 일으키는데 사용하는 예외입니다.

**exception AssertionError**
  [`assert`](../reference/simple_stmts.md#assert) 문이 실패할 때 발생합니다.

**exception AttributeError**
  어트리뷰트 참조([어트리뷰트 참조](../reference/expressions.md#attribute-references)를 보세요)나 대입이 실패할 때 발생합니다. (객체가 어트리뷰트 참조나 어트리뷰트 대입을 아예 지원하지 않으면 [`TypeError`](#TypeError "TypeError") 가 발생합니다.)

  선택적 *name*과 *obj* 키워드 전용 인자는 해당하는 어트리뷰트를 설정합니다:

  **name**
    액세스하려고 시도한 어트리뷰트의 이름.

  **obj**
    이름이 지정된 어트리뷰트를 찾기 위해 액세스한 객체.

  버전 3.10에서 변경: [`name`](#AttributeError.name "AttributeError.name")과 [`obj`](#AttributeError.obj "AttributeError.obj") 어트리뷰트를 추가했습니다.

**exception EOFError**
  [`input()`](functions.md#input "input") 함수가 데이터를 읽지 못한 채 파일 끝(EOF) 조건에 도달할 때 발생합니다. (참고: [`io.TextIOBase.read()`](../library/io.md#io.TextIOBase.read "io.TextIOBase.read")와 [`io.IOBase.readline()`](../library/io.md#io.IOBase.readline "io.IOBase.readline") 메서드는 EOF에 도달하면 빈 문자열을 반환합니다.)

**exception FloatingPointError**
  현재 사용되지 않습니다.

**exception GeneratorExit**
  [제너레이터](../glossary.md#term-generator) 또는 [코루틴](../glossary.md#term-coroutine) 이 닫힐 때 발생합니다; [`generator.close()`](stdtypes.md#generator.close "generator.close") 와 [`coroutine.close()`](../reference/datamodel.md#coroutine.close "coroutine.close") 를 보십시오. 기술적으로 에러가 아니므로 [`Exception`](#Exception "Exception") 대신에 [`BaseException`](#BaseException "BaseException") 을 직접 계승합니다.

**exception ImportError**
  [`import`](../reference/simple_stmts.md#import) 문이 모듈을 로드하는 데 문제가 있을 때 발생합니다. 또한 `from ... import` 에서 임포트 하려는 이름을 찾을 수 없을 때도 발생합니다.

  선택적 *name*과 *path* 키워드 전용 인자는 해당하는 어트리뷰트를 설정합니다:

  **name**
    임포트가 시도된 모듈의 이름.

  **path**
    예외를 유발한 파일의 경로.

  버전 3.3에서 변경: [`name`](#ImportError.name "ImportError.name")과 [`path`](#ImportError.path "ImportError.path") 어트리뷰트를 추가했습니다.

**exception ModuleNotFoundError**
  [`ImportError`](#ImportError "ImportError") 의 서브 클래스인데, 모듈을 찾을 수 없을 때 [`import`](../reference/simple_stmts.md#import) 가 일으킵니다. [`sys.modules`](../library/sys.md#sys.modules "sys.modules") 에서 `None` 이 발견될 때도 발생합니다.

  버전 3.6에 추가.

**exception ImportCycleError**
  지연 임포트가 (직접 또는 간접적으로) 자기 자신을 임포트 하려고 해서 실패할 때 발생하는 [`ImportError`](#ImportError "ImportError")의 서브 클래스.

  버전 3.15에 추가.

**exception IndexError**
  시퀀스 인덱스가 범위를 벗어날 때 발생합니다. (슬라이스 인덱스는 허용된 범위 내에 들어가도록 자동으로 잘립니다; 인덱스가 정수가 아니면 [`TypeError`](#TypeError "TypeError") 가 발생합니다.)

**exception KeyError**
  매핑 (딕셔너리) 키가 기존 키 집합에서 발견되지 않을 때 발생합니다.

**exception KeyboardInterrupt**
  사용자가 인터럽트 키(일반적으로 `Control`-`C` 또는 `Delete`)를 누를 때 발생합니다. 실행 중에 인터럽트 검사가 정기적으로 수행됩니다. [`Exception`](#Exception "Exception")을 잡는 코드에 의해 우연히 잡혀서, 인터프리터가 종료하는 것을 막지 못하도록 [`BaseException`](#BaseException "BaseException") 를 계승합니다.

  참고

  [`KeyboardInterrupt`](#KeyboardInterrupt "KeyboardInterrupt")를 잡는 것은 특별한 고려가 필요합니다. 예측할 수 없는 지점에서 발생할 수 있으므로, 어떤 상황에서는 실행 중인 프로그램을 일관성 없는 상태로 남겨둘 수 있습니다. 일반적으로 `KeyboardInterrupt`가 가능한 한 빨리 프로그램을 끝내도록 허용하거나 아예 발생하지 않도록 하는 것이 가장 좋습니다. ([신호 처리기와 예외에 대한 참고 사항](../library/signal.md#handlers-and-exceptions)를 참조하세요.)

**exception MemoryError**
  작업에 메모리가 부족하지만, 상황이 여전히 (일부 객체를 삭제해서) 복구될 수 있는 경우 발생합니다. 연관된 값은 어떤 종류의 (내부) 연산이 메모리를 다 써 버렸는지를 나타내는 문자열입니다. 하부 메모리 관리 아키텍처(C의 `malloc()` 함수)때문에, 인터프리터가 항상 이 상황을 완벽하게 복구할 수 있는 것은 아닙니다; 그런데도 통제를 벗어난 프로그램이 원인인 경우를 위해, 스택 트레이스백을 인쇄할 수 있도록 예외를 일으킵니다.

**exception NameError**
  지역 또는 전역 이름을 찾을 수 없을 때 발생합니다. 이는 정규화되지 않은 이름에만 적용됩니다. 연관된 값은 찾을 수 없는 이름을 포함하는 에러 메시지입니다.

  선택적 *name* 키워드 전용 인자는 다음 어트리뷰트를 설정합니다:

  **name**
    액세스하려고 시도한 변수의 이름.

  버전 3.10에서 변경: [`name`](#NameError.name "NameError.name") 어트리뷰트를 추가했습니다.

**exception NotImplementedError**
  이 예외는 [`RuntimeError`](#RuntimeError "RuntimeError") 에서 파생됩니다. 사용자 정의 베이스 클래스에서, 파생 클래스가 재정의하도록 요구하는 추상 메서드나, 클래스가 개발되는 도중에 실제 구현이 추가될 필요가 있음을 나타낼 때 이 예외를 발생시켜야 합니다.

  참고

  연산자 나 메서드가 아예 지원되지 않는다는 것을 나타내는 데 사용해서는 안 됩니다 – 그 경우는 연산자 / 메서드를 정의하지 않거나, 서브 클래스면 [`None`](constants.md#None "None") 으로 설정하십시오.

  조심

  `NotImplementedError` 와 `NotImplemented` 는 바꿔쓸 수 없습니다. 이 예외는 위에서 설명한 대로만 사용되어야 합니다; 내장 상수의 올바른 사용에 대한 자세한 내용은 [`NotImplemented`](constants.md#NotImplemented "NotImplemented") 를 참조하세요.

**exception OSError([*arg*])**

**exception OSError(*errno*, *strerror*[, *filename*[, *winerror*[, *filename2*]]])**
  이 예외는 시스템 함수가 시스템 관련 에러를 돌려줄 때 발생하는데, “파일을 찾을 수 없습니다(file not found)” 나 “디스크가 꽉 찼습니다(disk full)” 와 같은 (잘못된 인자형이나 다른 부수적인 에러가 아닌) 입출력 실패를 포함합니다.

  생성자의 두 번째 형식은 아래에 설명된 해당 어트리뷰트를 설정합니다. 어트리뷰트를 지정하지 않으면 기본적으로 [`None`](constants.md#None "None") 이 됩니다. 이전 버전과의 호환성을 위해, 세 개의 인자가 전달되면, [`args`](#BaseException.args "BaseException.args") 어트리뷰트는 처음 두 생성자 인자의 2-튜플만 포함합니다.

  아래의 [OS 예외](#os-exceptions) 에서 설명하는 것처럼, 생성자는 종종 [`OSError`](#OSError "OSError") 의 서브 클래스를 돌려줍니다. 구체적인 서브 클래스는 최종 [`errno`](#OSError.errno "OSError.errno") 값에 따라 다릅니다. 이 동작은 `OSError` 를 직접 혹은 별칭을 통해 생성할 때만 일어나고, 서브 클래싱할 때는 상속되지 않습니다.

  **errno**
    C 변수 `errno` 로부터 온 숫자 에러 코드.

  **winerror**
    윈도우에서, 네이티브 윈도우 에러 코드를 제공합니다. [`errno`](#OSError.errno "OSError.errno") 어트리뷰트는 이 네이티브 에러 코드를 POSIX 코드로 대략 변환한 것입니다.

    윈도우에서, *winerror* 생성자 인자가 정수인 경우, [`errno`](#OSError.errno "OSError.errno") 어트리뷰트는 윈도우 에러 코드에서 결정되며 *errno* 인자는 무시됩니다. 다른 플랫폼에서는 *winerror* 인자가 무시되고 [`winerror`](#OSError.winerror "OSError.winerror") 어트리뷰트가 없습니다.

  **strerror**
    운영 체제가 제공하는 해당 에러 메시지. POSIX에서는 C 함수 `strerror()`나 `strerror_r()`를 사용하여 얻습니다; 윈도우에서는 `FormatMessage()`를 사용합니다.

  **filename**

  **filename2**
    ([`open()`](functions.md#open "open") 또는 [`os.unlink()`](../library/os.md#os.unlink "os.unlink") 와 같은) 파일 시스템 경로와 관련된 예외의 경우, [`filename`](#OSError.filename "OSError.filename") 은 함수에 전달 된 파일 이름입니다. ([`os.rename()`](../library/os.md#os.rename "os.rename")처럼) 두 개의 파일 시스템 경로를 수반하는 함수의 경우, [`filename2`](#OSError.filename2 "OSError.filename2") 는 두 번째 파일 이름에 해당합니다.

  버전 3.3에서 변경: [`EnvironmentError`](#EnvironmentError "EnvironmentError"), [`IOError`](#IOError "IOError"), [`WindowsError`](#WindowsError "WindowsError"), [`socket.error`](../library/socket.md#socket.error "socket.error"), [`select.error`](../library/select.md#select.error "select.error") 및 `mmap.error`가 [`OSError`](#OSError "OSError")로 병합되었으며, 생성자는 서브 클래스를 반환할 수 있습니다.

  버전 3.4에서 변경: [`filename`](#OSError.filename "OSError.filename") 속성은 이제 [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)로 인코딩되거나 디코딩된 이름 대신 함수에 전달 된 원래 파일 이름입니다. 또한 *filename2* 생성자 인자 및 어트리뷰트가 추가되었습니다.

**exception OverflowError**
  산술 연산의 결과가 너무 커서 표현할 수 없을 때 발생합니다. 정수에서는 발생하지 않습니다 (포기하기보다는 [`MemoryError`](#MemoryError "MemoryError") 를 일으키게 될 겁니다). 그러나, 역사적인 이유로, 때로 OverflowError는 요구되는 범위를 벗어난 정수의 경우도 발생합니다. C에서 부동 소수점 예외 처리의 표준화가 부족하므로, 대부분의 부동 소수점 연산은 검사되지 않습니다.

**exception PythonFinalizationError**
  이 예외는 [`RuntimeError`](#RuntimeError "RuntimeError")에서 파생됩니다. [파이썬 파이널리제이션](../glossary.md#term-interpreter-shutdown)이라고도 하는 인터프리터 종료 중에 연산이 막힐 때 발생합니다.

  파이썬 파이널리제이션 중에 [`PythonFinalizationError`](#PythonFinalizationError "PythonFinalizationError")로 막힐 수 있는 연산의 예:

  - 새 파이썬 스레드를 만드는 것.
  - 실행 중인 데몬 스레드를 [`조인`](../library/threading.md#threading.Thread.join "threading.Thread.join")하는 것.
  - [`os.fork()`](../library/os.md#os.fork "os.fork"),
  - 그렇게 하지 않으면 교착 상태에 빠질 것으로 알려진 경우에, [`threading.Lock`](../library/threading.md#threading.Lock "threading.Lock")과 같은 록을 획득하는 것.

  [`sys.is_finalizing()`](../library/sys.md#sys.is_finalizing "sys.is_finalizing") 함수도 참조하세요.

  버전 3.13에 추가: 이전에는 평범한 [`RuntimeError`](#RuntimeError "RuntimeError") 가 발생했습니다.

  버전 3.14에서 변경: [`threading.Thread.join()`](../library/threading.md#threading.Thread.join "threading.Thread.join")은 이제 이 예외를 발생시킬 수 있습니다.

  버전 3.15에서 변경: 이 예외는 [`threading.Lock()`](../library/threading.md#threading.Lock "threading.Lock")이나 [`threading.RLock()`](../library/threading.md#threading.RLock "threading.RLock")을 획득할 때 발생할 수 있습니다.

**exception RecursionError**
  이 예외는 [`RuntimeError`](#RuntimeError "RuntimeError") 에서 파생됩니다. 인터프리터가 최대 재귀 깊이([`sys.getrecursionlimit()`](../library/sys.md#sys.getrecursionlimit "sys.getrecursionlimit") 참조)가 초과하였음을 감지할 때 발생합니다.

  버전 3.5에 추가: 이전에는 평범한 [`RuntimeError`](#RuntimeError "RuntimeError") 가 발생했습니다.

**exception ReferenceError**
  이 예외는 [`weakref.proxy()`](../library/weakref.md#weakref.proxy "weakref.proxy") 함수가 만든 약한 참조 프락시가 이미 가비지 수집된 참조 대상의 어트리뷰트를 액세스하는 데 사용될 때 발생합니다. 약한 참조에 대한 더 자세한 정보는 [`weakref`](../library/weakref.md#module-weakref "weakref: Support for weak references and weak dictionaries.") 모듈을 보십시오.

**exception RuntimeError**
  다른 범주에 속하지 않는 에러가 감지될 때 발생합니다. 연관된 값은 정확히 무엇이 잘못되었는지를 나타내는 문자열입니다.

**exception StopIteration**
  이터레이터에 의해 생성된 항목이 더 없다는 것을 알려주기 위해, 내장 함수 [`next()`](functions.md#next "next")와 [이터레이터](../glossary.md#term-iterator)의 [`__next__()`](stdtypes.md#iterator.__next__ "iterator.__next__") 메서드가 일으킵니다.

  **value**
    예외 객체는 `value`라는 하나의 어트리뷰트를 가지고 있습니다. 이 어트리뷰트는 예외를 생성할 때 인자로 주어지며, 기본값은 [`None`](constants.md#None "None") 입니다.

  [제너레이터](../glossary.md#term-generator) 나 [코루틴](../glossary.md#term-coroutine) 함수가 복귀할 때, 새 [`StopIteration`](#StopIteration "StopIteration") 인스턴스를 발생시키고, 함수가 돌려주는 값을 예외 생성자의 [`value`](#StopIteration.value "StopIteration.value") 매개변수로 사용합니다.

  제너레이터 코드가 직간접적으로 [`StopIteration`](#StopIteration "StopIteration") 를 일으키면, [`RuntimeError`](#RuntimeError "RuntimeError") 로 변환됩니다 (`StopIteration` 은 새 예외의 원인(`__cause__`)으로 남겨둡니다).

  버전 3.3에서 변경: `value` 어트리뷰트와 제너레이터 함수가 이 값을 돌려주는 기능을 추가했습니다.

  버전 3.5에서 변경: `from __future__ import generator_stop` 를 통한 RuntimeError 변환을 도입했습니다. [**PEP 479**](https://peps.python.org/pep-0479/)를 참조하세요.

  버전 3.7에서 변경: 기본적으로 모든 코드에서 [**PEP 479**](https://peps.python.org/pep-0479/)를 활성화합니다: 제너레이터에서 발생한 [`StopIteration`](#StopIteration "StopIteration") 에러는 [`RuntimeError`](#RuntimeError "RuntimeError") 로 변환됩니다.

**exception StopAsyncIteration**
  반드시 [비동기 이터레이터](../glossary.md#term-asynchronous-iterator) 객체의 [`__anext__()`](../reference/datamodel.md#object.__anext__ "object.__anext__") 메서드가 이터레이션을 멈추고자 할 때 발생시켜야 합니다.

  버전 3.5에 추가.

**exception SyntaxError(*message*, *details*)**
  파서가 문법 오류를 만날 때 발생합니다. [`import`](../reference/simple_stmts.md#import) 문에서, 내장 함수 [`compile()`](functions.md#compile "compile"), [`exec()`](functions.md#exec "exec") 또는 [`eval()`](functions.md#eval "eval") 호출에서, 초기 스크립트나 (대화형으로) 표준 입력을 읽을 때 발생할 수 있습니다.

  예외 인스턴스의 [`str()`](stdtypes.md#str "str")은 에러 메시지만 돌려줍니다. details는 각 멤버가 별도의 어트리뷰트로도 제공되는 튜플입니다.

  **filename**
    문법 오류가 발생한 파일의 이름.

  **lineno**
    오류가 발생한 파일의 줄 번호. 1-인덱싱됩니다: 파일의 첫 번째 줄은 `lineno`가 1입니다.

  **offset**
    오류가 발생한 줄의 열. 1-인덱싱됩니다: 줄의 첫 번째 문자는 `offset`이 1입니다.

  **text**
    오류를 수반한 소스 코드 텍스트.

  **end_lineno**
    오류가 발생한 파일의 끝나는 줄 번호. 1-인덱싱됩니다: 파일의 첫 번째 줄은 `lineno`가 1입니다.

  **end_offset**
    발생한 오류가 끝나는 줄의 열. 1-인덱싱됩니다: 줄의 첫 번째 문자는 `offset`이 1입니다.

  버전 3.10에서 변경: [`end_lineno`](#SyntaxError.end_lineno "SyntaxError.end_lineno")과 [`end_offset`](#SyntaxError.end_offset "SyntaxError.end_offset") 어트리뷰트를 추가했습니다.

**exception IndentationError**
  잘못된 들여쓰기와 관련된 문법 오류의 베이스 클래스입니다. [`SyntaxError`](#SyntaxError "SyntaxError") 의 서브 클래스입니다.

**exception TabError**
  들여쓰기가 일관성없는 탭과 스페이스 사용을 포함하는 경우 발생합니다. [`IndentationError`](#IndentationError "IndentationError") 의 서브 클래스입니다.

**exception SystemError**
  인터프리터가 내부 에러를 발견했지만, 모든 희망을 포기할 만큼 상황이 심각해 보이지는 않을 때 발생합니다. 연관된 값은 무엇이 잘못되었는지 (저수준의 용어로) 나타내는 문자열입니다. [CPython](../glossary.md#term-CPython)에서, 이는 가령 예외를 설정하지 않고 `NULL`을 반환하는 것과 같이, 파이썬의 C API를 잘못 사용함으로써 발생할 수 있습니다.

  이 예외가 여러분이나 사용 중인 패키지의 책임이 아니라고 확싱한다면, 파이썬 인터프리터의 저자나 관리자에게 알려야 합니다. 파이썬 인터프리터의 버전 (`sys.version`; 대화식 파이썬 세션의 시작 부분에도 출력됩니다), 정확한 에러 메시지 (예외의 연관된 값) 그리고 가능하다면 에러를 일으킨 프로그램의 소스를 제공해 주십시오.

**exception SystemExit**
  이 예외는 [`sys.exit()`](../library/sys.md#sys.exit "sys.exit") 함수에 의해 발생합니다. [`Exception`](#Exception "Exception")을 잡는 코드에 의해 우연히 잡히지 않도록 `Exception` 대신 [`BaseException`](#BaseException "BaseException")에서 상속합니다. 이를 통해 예외가 올바르게 위로 전파되어 인터프리터가 종료됩니다. 처리되지 않으면, 파이썬 인터프리터가 종료됩니다; 스택 트레이스백은 인쇄되지 않습니다. 생성자는 `sys.exit()`에 전달되는 것과 같은 선택적 인자를 받아들입니다. 값이 정수이면, 시스템 종료 상태를 지정합니다 (C의 `exit()` 함수에 전달됩니다); `None`이면, 종료 상태는 0입니다; (문자열과 같은) 다른 형이면, 객체의 값이 인쇄되고 종료 상태는 1입니다.

  [`sys.exit()`](../library/sys.md#sys.exit "sys.exit") 에 대한 호출은 예외로 변환되어 뒷정리 처리기 ([`try`](../reference/compound_stmts.md#try) 문의 [`finally`](../reference/compound_stmts.md#finally) 절) 가 실행될 수 있도록 합니다. 그래서 디버거는 제어권을 잃을 위험 없이 스크립트를 실행할 수 있습니다. 즉시 종료가 절대적으로 필요한 경우에는 [`os._exit()`](../library/os.md#os._exit "os._exit") 함수를 사용할 수 있습니다 (예를 들어, [`os.fork()`](../library/os.md#os.fork "os.fork") 호출 후의 자식 프로세스에서).

  **code**
    생성자에 전달되는 종료 상태 또는 에러 메시지입니다. (기본값은 `None` 입니다.)

**exception TypeError**
  연산이나 함수가 부적절한 형의 객체에 적용될 때 발생합니다. 연관된 값은 형 불일치에 대한 세부 정보를 제공하는 문자열입니다.

  이 예외는 객체에 시도된 연산이 지원되지 않으며 그럴 의도도 없음을 나타내기 위해 사용자 코드가 발생시킬 수 있습니다. 만약 객체가 주어진 연산을 지원할 의사는 있지만, 아직 구현을 제공하지 않는 경우라면, [`NotImplementedError`](#NotImplementedError "NotImplementedError") 를 발생시키는 것이 적합합니다.

  잘못된 형의 인자를 전달하면 (가령 [`int`](functions.md#int "int") 를 기대하는데 [`list`](stdtypes.md#list "list")를 전달하기), [`TypeError`](#TypeError "TypeError") 를 일으켜야 합니다. 하지만 잘못된 값을 갖는 인자를 전달하면 (가령 범위를 넘어서는 숫자) [`ValueError`](#ValueError "ValueError") 를 일으켜야 합니다.

**exception UnboundLocalError**
  함수 나 메서드에서 지역 변수를 참조하지만, 해당 변수에 값이 연결되지 않으면 발생합니다. 이것은 [`NameError`](#NameError "NameError") 의 서브 클래스입니다.

**exception UnicodeError**
  유니코드 관련 인코딩 또는 디코딩 에러가 일어날 때 발생합니다. [`ValueError`](#ValueError "ValueError") 의 서브 클래스입니다.

  [`UnicodeError`](#UnicodeError "UnicodeError") 는 인코딩이나 디코딩 에러를 설명하는 어트리뷰트를 가지고 있습니다. 예를 들어, `err.object[err.start:err.end]` 는 코덱이 실패한 잘못된 입력을 제공합니다.

  **encoding**
    에러를 발생시킨 인코딩의 이름입니다.

  **reason**
    구체적인 코덱 오류를 설명하는 문자열입니다.

  **object**
    코덱이 인코딩 또는 디코딩하려고 시도한 객체입니다.

  **start**
    [`object`](functions.md#object "object") 에 있는 잘못된 데이터의 최초 인덱스입니다.

    이 값은 절대 오프셋으로 해석되므로 음수여서는 안 되지만, 이 제약은 실행 시간에 강제되지 않습니다.

  **end**
    [`object`](functions.md#object "object") 에 있는 마지막으로 잘못된 데이터의 바로 다음 인덱스입니다.

    이 값은 절대 오프셋으로 해석되므로 음수여서는 안 되지만, 이 제약은 실행 시간에 강제되지 않습니다.

**exception UnicodeEncodeError**
  인코딩 중에 유니코드 관련 에러가 일어나면 발생합니다. [`UnicodeError`](#UnicodeError "UnicodeError") 의 서브 클래스입니다.

**exception UnicodeDecodeError**
  디코딩 중에 유니코드 관련 에러가 일어나면 발생합니다. [`UnicodeError`](#UnicodeError "UnicodeError") 의 서브 클래스입니다.

**exception UnicodeTranslateError**
  번역 중에 유니코드 관련 에러가 일어나면 발생합니다. [`UnicodeError`](#UnicodeError "UnicodeError") 의 서브 클래스입니다.

**exception ValueError**
  연산이나 함수가 올바른 형이지만 부적절한 값을 가진 인자를 받았고, 상황이 [`IndexError`](#IndexError "IndexError") 처럼 더 구체적인 예외로 설명되지 않는 경우 발생합니다.

**exception ZeroDivisionError**
  나누기 또는 모듈로 연산의 두 번째 인자가 0일 때 발생합니다. 연관된 값은 피연산자의 형과 연산을 나타내는 문자열입니다.

다음 예외는 이전 버전과의 호환성을 위해 유지됩니다; 파이썬 3.3부터는 [`OSError`](#OSError "OSError") 의 별칭입니다.

**exception EnvironmentError**

**exception IOError**

**exception WindowsError**
  윈도우에서만 사용할 수 있습니다.

### OS 예외

다음의 예외는 [`OSError`](#OSError "OSError") 의 서브 클래스이며, 시스템 에러 코드에 따라 발생합니다.

**exception BlockingIOError**
  비 블록 동작으로 설정된 객체(가령 소켓)에 블록이 필요한 연산이 수행되면 발생합니다. `errno` [`EAGAIN`](../library/errno.md#errno.EAGAIN "errno.EAGAIN"), [`EALREADY`](../library/errno.md#errno.EALREADY "errno.EALREADY"), [`EWOULDBLOCK`](../library/errno.md#errno.EWOULDBLOCK "errno.EWOULDBLOCK"), [`EINPROGRESS`](../library/errno.md#errno.EINPROGRESS "errno.EINPROGRESS") 에 해당합니다.

  [`OSError`](#OSError "OSError") 의 것 외에도, [`BlockingIOError`](#BlockingIOError "BlockingIOError") 는 어트리뷰트를 하나 더 가질 수 있습니다:

  **characters_written**
    블록 되기 전에 스트림에 쓴 **바이트** 수를 포함하는 정수. 이 어트리뷰트는 [`io`](../library/io.md#module-io "io: Core tools for working with streams.") 모듈의 버퍼링 된 I/O 클래스를 사용할 때 사용할 수 있습니다.

**exception ChildProcessError**
  자식 프로세스에 대한 작업이 실패할 때 발생합니다. `errno` [`ECHILD`](../library/errno.md#errno.ECHILD "errno.ECHILD") 에 해당합니다.

**exception ConnectionError**
  연결 관련 문제에 대한 베이스 클래스입니다.

  서브 클래스는 [`BrokenPipeError`](#BrokenPipeError "BrokenPipeError"), [`ConnectionAbortedError`](#ConnectionAbortedError "ConnectionAbortedError"), [`ConnectionRefusedError`](#ConnectionRefusedError "ConnectionRefusedError") 및 [`ConnectionResetError`](#ConnectionResetError "ConnectionResetError") 입니다.

**exception BrokenPipeError**
  [`ConnectionError`](#ConnectionError "ConnectionError") 의 서브 클래스로서, 다른 쪽 끝이 닫힌 파이프에 쓰려고 하거나, 쓰기가 종료된 소켓에 쓰려고 할 때 발생합니다. `errno` [`EPIPE`](../library/errno.md#errno.EPIPE "errno.EPIPE") 와 [`ESHUTDOWN`](../library/errno.md#errno.ESHUTDOWN "errno.ESHUTDOWN") 에 해당합니다.

**exception ConnectionAbortedError**
  [`ConnectionError`](#ConnectionError "ConnectionError") 의 서브 클래스로서, 연결 시도가 상대방에 의해 중단(abort)될 때 발생합니다. `errno` [`ECONNABORTED`](../library/errno.md#errno.ECONNABORTED "errno.ECONNABORTED") 에 해당합니다.

**exception ConnectionRefusedError**
  [`ConnectionError`](#ConnectionError "ConnectionError") 의 서브 클래스로서, 연결 시도가 상대방에 의해 거부(refuse)될 때 발생합니다. `errno` [`ECONNREFUSED`](../library/errno.md#errno.ECONNREFUSED "errno.ECONNREFUSED") 에 해당합니다.

**exception ConnectionResetError**
  [`ConnectionError`](#ConnectionError "ConnectionError") 의 서브 클래스로서, 연결이 상대방에 의해 강제 종료(reset)될 때 발생합니다. `errno` [`ECONNRESET`](../library/errno.md#errno.ECONNRESET "errno.ECONNRESET") 에 해당합니다.

**exception FileExistsError**
  이미 존재하는 파일이나 디렉터리를 만들려고 할 때 발생합니다. `errno` [`EEXIST`](../library/errno.md#errno.EEXIST "errno.EEXIST") 에 해당합니다.

**exception FileNotFoundError**
  파일이나 디렉터리가 요청되었지만 존재하지 않을 때 발생합니다. `errno` [`ENOENT`](../library/errno.md#errno.ENOENT "errno.ENOENT") 에 해당합니다.

**exception InterruptedError**
  시스템 호출이 들어오는 시그널에 의해 중단될 때 발생합니다. `errno` [`EINTR`](../library/errno.md#errno.EINTR "errno.EINTR") 에 해당합니다.

  버전 3.5에서 변경: 이제 파이썬은 시스템 호출이 시그널에 의해 중단될 때, 시그널 처리기가 예외를 일으키는 경우를 제외하고 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/) 를 참조하세요), [`InterruptedError`](#InterruptedError "InterruptedError") 를 일으키는 대신 시스템 호출을 재시도합니다.

**exception IsADirectoryError**
  디렉터리에 파일 연산(가령 [`os.remove()`](../library/os.md#os.remove "os.remove"))이 요청되었을 때 발생합니다. `errno` [`EISDIR`](../library/errno.md#errno.EISDIR "errno.EISDIR") 에 해당합니다.

**exception NotADirectoryError**
  디렉터리가 아닌 것에 디렉터리 연산(가령 [`os.listdir()`](../library/os.md#os.listdir "os.listdir"))이 요청되었을 때 발생합니다. 대부분의 POSIX 플랫폼에서, 연산이 디렉터리가 아닌 파일을 디렉터리인 것처럼 열거나 탐색하려고 할 때도 발생합니다. `errno` [`ENOTDIR`](../library/errno.md#errno.ENOTDIR "errno.ENOTDIR") 에 해당합니다.

**exception PermissionError**
  적절한 접근권 (가령 파일 시스템 권한) 없이 연산을 실행하려고 할 때 발생합니다. `errno` [`EACCES`](../library/errno.md#errno.EACCES "errno.EACCES"), [`EPERM`](../library/errno.md#errno.EPERM "errno.EPERM") 및 [`ENOTCAPABLE`](../library/errno.md#errno.ENOTCAPABLE "errno.ENOTCAPABLE") 에 해당합니다.

  버전 3.11.1에서 변경: WASI의 [`ENOTCAPABLE`](../library/errno.md#errno.ENOTCAPABLE "errno.ENOTCAPABLE")은 이제 [`PermissionError`](#PermissionError "PermissionError")로 매핑됩니다.

**exception ProcessLookupError**
  주어진 프로세스가 존재하지 않을 때 발생합니다. `errno` [`ESRCH`](../library/errno.md#errno.ESRCH "errno.ESRCH") 에 해당합니다.

**exception TimeoutError**
  시스템 함수가 시스템 수준에서 시간 초과 될 때 발생합니다. `errno` [`ETIMEDOUT`](../library/errno.md#errno.ETIMEDOUT "errno.ETIMEDOUT") 에 해당합니다.

버전 3.3에 추가: 위의 모든 [`OSError`](#OSError "OSError") 서브 클래스가 추가되었습니다.

더 보기

[**PEP 3151**](https://peps.python.org/pep-3151/) - OS 및 IO 예외 계층 구조 재작업

## 경고

다음 예외는 경고 범주로 사용됩니다; 자세한 정보는 [경고 범주](../library/warnings.md#warning-categories) 설명서를 보십시오.

**exception Warning**
  경고 범주의 베이스 클래스입니다.

**exception UserWarning**
  사용자 코드에 의해 만들어지는 경고의 베이스 클래스입니다.

**exception DeprecationWarning**
  폐지된 기능에 대한 경고의 베이스 클래스인데, 그 경고가 다른 파이썬 개발자를 대상으로 하는 경우입니다.

  `__main__` 모듈을 제외하고, 기본 경고 필터에 의해 무시됩니다 ([**PEP 565**](https://peps.python.org/pep-0565/)). [파이썬 개발 모드](../library/devmode.md#devmode)를 활성화하면 이 경고가 표시됩니다.

  폐지 정책은 [**PEP 387**](https://peps.python.org/pep-0387/)에 설명되어 있습니다.

**exception PendingDeprecationWarning**
  더는 사용되지 않고 장래에 폐지될 예정이지만, 지금 당장 폐지되지는 않은 기능에 관한 경고의 베이스 클래스입니다.

  앞으로 있을 수도 있는 폐지에 관한 경고는 일반적이지 않기 때문에, 이 클래스는 거의 사용되지 않습니다. 이미 활성화된 폐지에는 [`DeprecationWarning`](#DeprecationWarning "DeprecationWarning")을 선호합니다.

  기본 경고 필터에 의해 무시됩니다. [파이썬 개발 모드](../library/devmode.md#devmode)를 활성화하면 이 경고가 표시됩니다.

  폐지 정책은 [**PEP 387**](https://peps.python.org/pep-0387/)에 설명되어 있습니다.

**exception SyntaxWarning**
  모호한 문법에 대한 경고의 베이스 클래스입니다.

  이 경고는 일반적으로 파이썬 소스 코드를 컴파일할 때 방출되며, 이미 컴파일된 코드를 실행할 때는 보통 보고되지 않습니다.

**exception RuntimeWarning**
  모호한 실행 시간 동작에 대한 경고의 베이스 클래스입니다.

**exception FutureWarning**
  폐지된 기능에 대한 경고의 베이스 클래스인데, 그 경고가 파이썬으로 작성된 응용 프로그램의 최종 사용자를 대상으로 하는 경우입니다.

**exception ImportWarning**
  모듈 임포트에 있을 수 있는 실수에 대한 경고의 베이스 클래스입니다.

  기본 경고 필터에 의해 무시됩니다. [파이썬 개발 모드](../library/devmode.md#devmode)를 활성화하면 이 경고가 표시됩니다.

**exception UnicodeWarning**
  유니코드와 관련된 경고의 베이스 클래스입니다.

**exception EncodingWarning**
  인코딩과 관련된 경고의 베이스 클래스입니다.

  자세한 내용은 [선택적 EncodingWarning](../library/io.md#io-encoding-warning)을 참조하세요.

  버전 3.10에 추가.

**exception BytesWarning**
  [`bytes`](stdtypes.md#bytes "bytes") 및 [`bytearray`](stdtypes.md#bytearray "bytearray") 와 관련된 경고의 베이스 클래스입니다.

**exception ResourceWarning**
  자원 사용과 관련된 경고의 베이스 클래스입니다.

  기본 경고 필터에 의해 무시됩니다. [파이썬 개발 모드](../library/devmode.md#devmode)를 활성화하면 이 경고가 표시됩니다.

  버전 3.2에 추가.

## 예외 그룹

다음은 여러 관련 없는 예외를 발생시켜야 할 때 사용됩니다. 예외 계층 구조의 일부이므로 다른 모든 예외와 마찬가지로 [`except`](../reference/compound_stmts.md#except)로 처리할 수 있습니다. 또한, 포함된 예외의 형에 따라 하위 그룹을 일치시키는 [`except*`](../reference/compound_stmts.md#except-star)에서도 인식됩니다.

**exception ExceptionGroup(*msg*, *excs*)**

**exception BaseExceptionGroup(*msg*, *excs*)**
  이 두 예외 형은 모두 시퀀스 `excs`에 있는 예외들을 감쌉니다. `msg` 매개변수는 문자열이어야 합니다. 두 클래스의 차이점은 [`BaseExceptionGroup`](#BaseExceptionGroup "BaseExceptionGroup")은 [`BaseException`](#BaseException "BaseException")을 확장하며 모든 예외를 감쌀 수 있지만, [`ExceptionGroup`](#ExceptionGroup "ExceptionGroup")은 [`Exception`](#Exception "Exception")을 확장하며 `Exception`의 서브 클래스만 감쌀 수 있다는 것입니다. 이 설계는 `except Exception`이 `ExceptionGroup`은 잡지만 `BaseExceptionGroup`은 잡지 않도록 하기 위한 것입니다.

  [`BaseExceptionGroup`](#BaseExceptionGroup "BaseExceptionGroup") 생성자는 포함된 모든 예외가 [`Exception`](#Exception "Exception") 인스턴스이면 `BaseExceptionGroup`이 아니라 [`ExceptionGroup`](#ExceptionGroup "ExceptionGroup")을 반환하므로, 선택을 자동으로 하는 데 사용할 수 있습니다. 반면에 `ExceptionGroup` 생성자는 포함된 예외 중 하나라도 `Exception` 서브 클래스가 아니면 [`TypeError`](#TypeError "TypeError")를 발생시킵니다.

  예외 그룹은 포함된 예외의 형에 대해 [제네릭](../library/typing.md#generics)입니다.

  `excs` 매개변수는 임의의 시퀀스일 수 있지만, 여기서는 리스트와 튜플이 특별히 더 효율적으로 처리됩니다. 최적의 성능을 위해서는, `excs`로 튜플을 전달하십시오.

  **message**
    생성자에 대한 `msg` 인자. 이것은 읽기 전용 어트리뷰트입니다.

  **exceptions**
    생성자에 제공된 `excs` 시퀀스에 있는 예외들의 튜플. 이것은 읽기 전용 어트리뷰트입니다.

  **subgroup(*condition*)**
    현재 그룹에서 *condition*과 일치하는 예외만 포함하는 예외 그룹을 반환합니다. 결과가 비어 있으면 `None`을 반환합니다.

    조건은 예외 형이나 예외 형의 튜플일 수 있으며, 이 경우 각 예외는 `except` 절에서 사용되는 것과 같은 검사를 사용하여 일치하는지 확인됩니다. 조건은 예외를 유일한 인자로 받아들이고 하위 그룹에 있어야 하는 예외에 대해 참을 반환하는 (형 객체 이외의) 콜러블일 수도 있습니다.

    현재 예외의 중첩 구조는 결과에 보존되며, [`message`](#BaseExceptionGroup.message "BaseExceptionGroup.message"), [`__traceback__`](#BaseException.__traceback__ "BaseException.__traceback__"), [`__cause__`](#BaseException.__cause__ "BaseException.__cause__"), [`__context__`](#BaseException.__context__ "BaseException.__context__") 및 [`__notes__`](#BaseException.__notes__ "BaseException.__notes__") 필드의 값도 마찬가지입니다. 비어 있는 중첩된 그룹은 결과에서 생략됩니다.

    최상위 예외 그룹과 중첩된 예외 그룹을 포함하여, 중첩된 예외 그룹에 있는 모든 예외에 대해 조건을 검사합니다. 그러한 예외 그룹에 대해 조건이 참이면, 그 그룹은 결과에 온전히 포함됩니다.

    버전 3.13에 추가: `condition`은 형 객체가 아닌 임의의 콜러블일 수 있습니다.

  **split(*condition*)**
    [`subgroup()`](#BaseExceptionGroup.subgroup "BaseExceptionGroup.subgroup")과 비슷하지만, 쌍 `(match, rest)`를 반환합니다. 여기서 `match`는 `subgroup(condition)`이고 `rest`는 나머지 일치하지 않는 부분입니다.

  **derive(*excs*)**
    같은 [`message`](#BaseExceptionGroup.message "BaseExceptionGroup.message")를 갖지만 `excs`에 있는 예외들을 감싸는 예외 그룹을 반환합니다.

    이 메서드는 예외 그룹을 분할하기 위해 다양한 컨텍스트에서 사용되는 [`subgroup()`](#BaseExceptionGroup.subgroup "BaseExceptionGroup.subgroup")과 [`split()`](#BaseExceptionGroup.split "BaseExceptionGroup.split")이 사용합니다. 서브 클래스는 `subgroup()`과 `split()`이 [`ExceptionGroup`](#ExceptionGroup "ExceptionGroup")이 아니라 서브 클래스의 인스턴스를 반환하도록 하려면 이 메서드를 재정의해야 합니다.

    [`subgroup()`](#BaseExceptionGroup.subgroup "BaseExceptionGroup.subgroup")과 [`split()`](#BaseExceptionGroup.split "BaseExceptionGroup.split")은 원래 예외 그룹의 [`__traceback__`](#BaseException.__traceback__ "BaseException.__traceback__"), [`__cause__`](#BaseException.__cause__ "BaseException.__cause__"), [`__context__`](#BaseException.__context__ "BaseException.__context__") 및 [`__notes__`](#BaseException.__notes__ "BaseException.__notes__") 필드를 [`derive()`](#BaseExceptionGroup.derive "BaseExceptionGroup.derive")가 반환한 예외 그룹으로 복사하므로, `derive()`가 이 필드들을 갱신할 필요는 없습니다.

    ```pycon
    >>> class MyGroup(ExceptionGroup):
    ...     def derive(self, excs):
    ...         return MyGroup(self.message, excs)
    ...
    >>> e = MyGroup("eg", [ValueError(1), TypeError(2)])
    >>> e.add_note("a note")
    >>> e.__context__ = Exception("context")
    >>> e.__cause__ = Exception("cause")
    >>> try:
    ...    raise e
    ... except Exception as e:
    ...    exc = e
    ...
    >>> match, rest = exc.split(ValueError)
    >>> exc, exc.__context__, exc.__cause__, exc.__notes__
    (MyGroup('eg', [ValueError(1), TypeError(2)]), Exception('context'), Exception('cause'), ['a note'])
    >>> match, match.__context__, match.__cause__, match.__notes__
    (MyGroup('eg', [ValueError(1)]), Exception('context'), Exception('cause'), ['a note'])
    >>> rest, rest.__context__, rest.__cause__, rest.__notes__
    (MyGroup('eg', [TypeError(2)]), Exception('context'), Exception('cause'), ['a note'])
    >>> exc.__traceback__ is match.__traceback__ is rest.__traceback__
    True
    ```

  [`BaseExceptionGroup`](#BaseExceptionGroup "BaseExceptionGroup")은 [`__new__()`](../reference/datamodel.md#object.__new__ "object.__new__")를 정의하므로, 다른 생성자 서명이 필요한 서브 클래스는 [`__init__()`](../reference/datamodel.md#object.__init__ "object.__init__")가 아니라 그것을 재정의해야 함에 유의하십시오. 예를 들어, 다음은 exit_code를 받아들이고 그것으로 그룹의 메시지를 구성하는 예외 그룹 서브 클래스를 정의합니다.

  ```python
  class Errors(ExceptionGroup):
     def __new__(cls, errors, exit_code):
        self = super().__new__(Errors, f"exit code: {exit_code}", errors)
        self.exit_code = exit_code
        return self

     def derive(self, excs):
        return Errors(excs, self.exit_code)
  ```

  [`ExceptionGroup`](#ExceptionGroup "ExceptionGroup")과 마찬가지로, [`Exception`](#Exception "Exception")의 서브 클래스이기도 한 [`BaseExceptionGroup`](#BaseExceptionGroup "BaseExceptionGroup")의 모든 서브 클래스는 `Exception`의 인스턴스만 감쌀 수 있습니다.

  버전 3.11에 추가.

## 예외 계층 구조

내장 예외의 클래스 계층 구조는 다음과 같습니다:

```text
BaseException
 ├── BaseExceptionGroup
 ├── GeneratorExit
 ├── KeyboardInterrupt
 ├── SystemExit
 └── Exception
      ├── ArithmeticError
      │    ├── FloatingPointError
      │    ├── OverflowError
      │    └── ZeroDivisionError
      ├── AssertionError
      ├── AttributeError
      ├── BufferError
      ├── EOFError
      ├── ExceptionGroup [BaseExceptionGroup]
      ├── ImportError
      │    ├── ImportCycleError
      │    └── ModuleNotFoundError
      ├── LookupError
      │    ├── IndexError
      │    └── KeyError
      ├── MemoryError
      ├── NameError
      │    └── UnboundLocalError
      ├── OSError
      │    ├── BlockingIOError
      │    ├── ChildProcessError
      │    ├── ConnectionError
      │    │    ├── BrokenPipeError
      │    │    ├── ConnectionAbortedError
      │    │    ├── ConnectionRefusedError
      │    │    └── ConnectionResetError
      │    ├── FileExistsError
      │    ├── FileNotFoundError
      │    ├── InterruptedError
      │    ├── IsADirectoryError
      │    ├── NotADirectoryError
      │    ├── PermissionError
      │    ├── ProcessLookupError
      │    └── TimeoutError
      ├── ReferenceError
      ├── RuntimeError
      │    ├── NotImplementedError
      │    ├── PythonFinalizationError
      │    └── RecursionError
      ├── StopAsyncIteration
      ├── StopIteration
      ├── SyntaxError
      │    └── IndentationError
      │         └── TabError
      ├── SystemError
      ├── TypeError
      ├── ValueError
      │    └── UnicodeError
      │         ├── UnicodeDecodeError
      │         ├── UnicodeEncodeError
      │         └── UnicodeTranslateError
      └── Warning
           ├── BytesWarning
           ├── DeprecationWarning
           ├── EncodingWarning
           ├── FutureWarning
           ├── ImportWarning
           ├── PendingDeprecationWarning
           ├── ResourceWarning
           ├── RuntimeWarning
           ├── SyntaxWarning
           ├── UnicodeWarning
           └── UserWarning
```
