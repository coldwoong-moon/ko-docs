<!-- 원문: https://docs.python.org/3.15/reference/executionmodel.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 4. 실행 모델

## 4.1. 프로그램의 구조

파이썬 프로그램은 코드 블록으로 만들어집니다. *블록 (block)* 은 한 단위로 실행되는 한 조각의 파이썬 프로그램 텍스트입니다. 다음과 같은 것들이 블록입니다: 모듈, 함수 바디, 클래스 정의. 대화형으로 입력되는 각 명령은 블록입니다. 스크립트 파일(표준 입력을 통해 인터프리터로 제공되는 파일이나 인터프리터에 명령행 인자로 지정된 파일)은 코드 블록입니다. 스크립트 명령([`-c`](../using/cmdline.md#cmdoption-c) 옵션으로 인터프리터 명령행에 지정된 명령)은 코드 블록입니다. [`-m`](../using/cmdline.md#cmdoption-m) 인자를 사용하여 명령 줄에서 최상위 수준 스크립트로 (모듈 `__main__`으로) 실행되는 모듈도 코드 블록입니다. 내장함수 [`eval()`](../builtins/functions.md#eval "eval") 과 [`exec()`](../builtins/functions.md#exec "exec") 로 전달되는 문자열 인자도 코드 블록입니다.

코드 블록은 *실행 프레임 (execution frame)* 에서 실행됩니다. 프레임은 몇몇 관리를 위한 정보(디버깅에 사용됩니다)를 포함하고, 코드 블록의 실행이 끝난 후에 어디서 어떻게 실행을 계속할 것인지를 결정합니다.

## 4.2. 이름과 연결(binding)

### 4.2.1. 이름의 연결

*이름 (Names)* 은 객체를 가리킵니다. 이름은 이름 연결 연산 때문에 만들어집니다.

다음과 같은 구조가 이름을 연결합니다:

- 함수의 형식 매개변수,
- 클래스 정의,
- 함수 정의,
- 대입 표현식,
- 다음과 같은 대입에 나오는, 식별자인 [대상](simple_stmts.md#assignment):

  - [`for`](compound_stmts.md#for) 루프 헤더,
  - [`with`](compound_stmts.md#with) 문, [`except`](compound_stmts.md#except) 절, [`except*`](compound_stmts.md#except-star) 절이나 구조적 패턴 매칭의 as 패턴에 있는 `as` 다음,
  - 구조적 패턴 매칭의 캡처 패턴
- [`import`](simple_stmts.md#import) 문.
- [`type`](simple_stmts.md#type) 문.
- [형 매개변수 목록](compound_stmts.md#type-params).

`from ... import *` 형태의 `import` 문은 임포트된 모듈에 정의된 모든 이름을 연결하는데, 밑줄로 시작하는 이름은 예외입니다. 이 형태는 모듈 수준에서만 사용될 수 있습니다.

[`del`](simple_stmts.md#del) 문에 나오는 대상 역시 이 목적에서 연결된 것으로 간주합니다(실제 의미가 이름을 연결 해제하는 것이기는 해도).

각 대입이나 임포트 문은 클래스나 함수 정의 때문에 정의되는 블록 내에 등장할 수 있고, 모듈 수준(최상위 코드 블록)에서 등장할 수도 있습니다.

만약 이름이 블록 내에서 연결되면, [`nonlocal`](simple_stmts.md#nonlocal) 이나 [`global`](simple_stmts.md#global) 로 선언되지 않는 이상, 그 블록의 지역 변수입니다. 만약 이름이 모듈 수준에서 연결되면, 전역 변수입니다. (모듈 코드 블록의 변수들 지역이면서 전역입니다.) 만약 변수가 코드 블록에서 사용되지만, 거기에서 정의되지 않았으면 [자유 변수](../glossary.md#term-free-variable) 입니다.

프로그램 텍스트에 등장하는 각각의 이름들은 다음에 나오는 이름 검색(name resolution) 규칙에 따라 확정되는 이름의 *연결 (binding)* 을 가리킵니다.

### 4.2.2. 이름의 검색(resolution)

*스코프 (scope)* 는 블록 내에서 이름의 가시성(visibility)을 정의합니다. 지역 변수가 블록에서 정의되면, 그것의 스코프는 그 블록을 포함합니다. 만약 정의가 함수 블록에서 이루어지면, 포함된 블록이 그 이름에 대해 다른 결합을 만들지 않는 이상, 스코프는 정의하고 있는 것 안에 포함된 모든 블록으로 확대됩니다.

이름이 코드 블록 내에서 사용될 때, 가장 가깝게 둘러싸고 있는 스코프에 있는 것으로 검색됩니다. 코드 블록이 볼 수 있는 모든 스코프의 집합을 블록의 *환경 (environment)* 이라고 부릅니다.

이름이 어디에서도 발견되지 않으면 [`NameError`](../builtins/exceptions.md#NameError "NameError") 예외가 발생합니다. 만약 현재 스코프가 함수 스코프이고, 그 이름이 사용되는 시점에 아직 연결되지 않은 지역 변수면 [`UnboundLocalError`](../builtins/exceptions.md#UnboundLocalError "UnboundLocalError") 예외가 발생합니다. `UnboundLocalError` 는 `NameError` 의 서브 클래스입니다.

만약 이름 연결 연산이 코드 블록 내의 어디에서 건 일어난다면, 그 블록 내에서 그 이름의 모든 사용은 현재 블록을 가리키는 것으로 취급됩니다. 이것은 연결되기 전에 블록에서 사용될 때 에러로 이어질 수 있습니다. 이 규칙은 미묘합니다. 파이썬에는 선언(declaration)이 없고, 이름 연결 연산이 코드 블록 내의 어디에서나 일어날 수 있도록 허락합니다. 코드 블록의 지역 변수는 블록의 텍스트 전체에서 이름 연결 연산을 찾아야 결정될 수 있습니다. 예제는 [UnboundLocalError 에 관한 FAQ 항목](../faq/programming.md#faq-unboundlocalerror)을 참조하세요.

만약 [`global`](simple_stmts.md#global) 문이 블록 내에서 나오면, 문장에서 지정한 이름의 모든 사용은 최상위 이름 공간(top-level namespace)에 연결된 것을 가리키게 됩니다. 최상위 이름 공간에서 이름을 검색한다는 것은, 전역 이름 공간, 즉 코드 블록을 포함하는 모듈의 이름 공간, 과 내장 이름 공간, 모듈 [`builtins`](../library/builtins.md#module-builtins "builtins: The module that provides the built-in namespace.") 의 이름 공간, 을 검색한다는 뜻입니다. 전역 이름 공간이 먼저 검색됩니다. 거기에서 이름이 발견되지 않으면, 내장 이름 공간을 다음에 검색합니다. 내장 이름 공간에서도 이름이 발견되지 않으면, 전역 이름 공간에 새 변수가 만들어집니다. global 문은 나열된 이름을 사용하기 전에 나와야 합니다.

[`global`](simple_stmts.md#global) 문은 같은 블록의 이름 연결 연산과 같은 스코프를 갖습니다. 자유 변수의 경우 가장 가까이서 둘러싸는 스코프가 global 문을 포함한다면, 그 자유 변수는 전역으로 취급됩니다.

[`nonlocal`](simple_stmts.md#nonlocal) 문은 대응하는 이름이 가장 가까이서 둘러싸는 함수 스코프에서 이미 연결된 이름을 가리키도록 만듭니다. 만약 주어진 이름이 둘러싸는 함수 스코프 어디에도 없다면 컴파일 시점에 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError") 를 일으킵니다. [형 매개 변수](compound_stmts.md#type-params)는 `nonlocal` 문으로 재연결할 수 없습니다.

모듈의 이름 공간은 모듈이 처음 임포트될 때 자동으로 만들어집니다. 스크립트의 메인 모듈은 항상 [`__main__`](../library/__main__.md#module-__main__ "__main__: The environment where top-level code is run. Covers command-line interfaces, import-time behavior, and ``__name__ == '__main__'``.") 이라고 불립니다.

클래스 정의 블록과 [`exec()`](../builtins/functions.md#exec "exec") 와 [`eval()`](../builtins/functions.md#eval "eval") 로 전달되는 인자는 특별한 이름 검색 문맥을 갖습니다. 클래스 정의는 이름을 사용하고 정의할 수 있는 실행 가능한 문장입니다. 이 참조들은 연결되지 않은 지역 변수를 전역 이름 공간에서 찾는다는 점을 제외하고는 이름 검색의 일반적인 규칙을 따릅니다. 클래스 정의의 이름 공간은 클래스의 어트리뷰트 딕셔너리가 됩니다. 클래스 블록에서 정의된 이름들의 스코프는 클래스 블록으로 제한됩니다; 메서드들의 코드 블록으로 확대되지 않습니다. 이것은 컴프리헨션과 제너레이터 표현을 포함하지만, 둘러싸는 클래스 스코프에 액세스하는 [어노테이션 스코프](#annotation-scopes)는 포함하지 않습니다. 이것은 다음과 같은 것이 실패한다는 뜻입니다:

```python
class A:
    a = 42
    b = list(a + i for i in range(10))
```

그러나 다음은 성공합니다:

```python
class A:
    type Alias = Nested
    class Nested: pass

print(A.Alias.__value__)  # <type 'A.Nested'>
```

### 4.2.3. 어노테이션 스코프

[어노테이션](../glossary.md#term-annotation), [형 매개변수 목록](compound_stmts.md#type-params), [`type`](simple_stmts.md#type) 문은 *어노테이션 스코프(annotation scopes)*를 도입하는데, 대체로 함수 스코프처럼 동작하지만 아래에서 설명하는 몇 가지 예외가 있습니다.

어노테이션 스코프는 다음 문맥에서 사용됩니다:

- [함수 어노테이션](../glossary.md#term-function-annotation).
- [변수 어노테이션](../glossary.md#term-variable-annotation).
- [제네릭 형 에일리어스](compound_stmts.md#generic-type-aliases)의 형 매개변수 목록.
- [제네릭 함수](compound_stmts.md#generic-functions)의 형 매개변수 목록. 제네릭 함수의 어노테이션은 어노테이션 스코프 안에서 실행되지만, 기본값과 데코레이터는 그렇지 않습니다.
- [제네릭 클래스](compound_stmts.md#generic-classes)의 형 매개변수 목록. 제네릭 클래스의 베이스 클래스와 키워드 인자는 어노테이션 스코프 안에서 실행되지만, 데코레이터는 그렇지 않습니다.
- 형 매개변수의 경계, 제약, 기본값 ([느긋하게 평가됩니다](#lazy-evaluation)).
- 형 에일리어스의 값 ([느긋하게 평가됩니다](#lazy-evaluation)).

어노테이션 스코프는 다음과 같은 점에서 함수 스코프와 다릅니다:

- 어노테이션 스코프는 자신을 둘러싸는 클래스 이름 공간에 액세스할 수 있습니다. 어노테이션 스코프가 클래스 스코프 바로 안에 있거나, 클래스 스코프 바로 안에 있는 다른 어노테이션 스코프 안에 있으면, 어노테이션 스코프의 코드는 클래스 바디 안에서 직접 실행되는 것처럼 클래스 스코프에 정의된 이름을 사용할 수 있습니다. 이는 클래스 스코프에 정의된 이름에 액세스할 수 없는, 클래스 안에 정의된 일반 함수와 대비됩니다.
- 어노테이션 스코프의 표현식은 [`yield`](simple_stmts.md#yield), `yield from`, [`await`](expressions.md#await) 또는 [`:=`](expressions.md#grammar-token-python-grammar-assignment_expression) 표현식을 포함할 수 없습니다. (이러한 표현식은 어노테이션 스코프 안에 포함된 다른 스코프에서는 허용됩니다.)
- 어노테이션 스코프에 정의된 이름은 안쪽 스코프에서 [`nonlocal`](simple_stmts.md#nonlocal) 문으로 다시 연결할 수 없습니다. 여기에는 형 매개변수만 포함되는데, 어노테이션 스코프 안에 나올 수 있는 다른 문법 요소는 새로운 이름을 도입할 수 없기 때문입니다.
- 어노테이션 스코프에는 내부 이름이 있지만, 그 이름은 스코프 안에 정의된 객체의 [정규화된 이름](../glossary.md#term-qualified-name)에 반영되지 않습니다. 대신, 이러한 객체의 [`__qualname__`](../builtins/stdtypes.md#definition.__qualname__ "definition.__qualname__")은 객체가 둘러싸는 스코프에 정의된 것과 같습니다.

버전 3.12에 추가: 어노테이션 스코프는 [**PEP 695**](https://peps.python.org/pep-0695/)의 일부로 파이썬 3.12에서 도입되었습니다.

버전 3.13에서 변경: 어노테이션 스코프는 [**PEP 696**](https://peps.python.org/pep-0696/)에서 도입된 형 매개변수 기본값에도 사용됩니다.

버전 3.14에서 변경: [**PEP 649**](https://peps.python.org/pep-0649/)와 [**PEP 749**](https://peps.python.org/pep-0749/)에 지정된 대로, 어노테이션 스코프는 이제 어노테이션에도 사용됩니다.

### 4.2.4. 느긋한 평가

대부분의 어노테이션 스코프는 *느긋하게 평가(lazily evaluated)*됩니다. 여기에는 어노테이션, [`type`](simple_stmts.md#type) 문으로 만든 형 에일리어스의 값, [형 매개변수 문법](compound_stmts.md#type-params)으로 만든 형 변수의 경계, 제약, 기본값이 포함됩니다. 이는 형 에일리어스나 형 변수가 만들어질 때, 또는 어노테이션을 지닌 객체가 만들어질 때 이들이 평가되지 않음을 뜻합니다. 대신, 예를 들어 형 에일리어스의 `__value__` 어트리뷰트에 액세스할 때처럼, 필요한 경우에만 평가됩니다.

예:

```pycon
>>> type Alias = 1/0
>>> Alias.__value__
Traceback (most recent call last):
  ...
ZeroDivisionError: division by zero
>>> def func[T: 1/0](): pass
>>> T = func.__type_params__[0]
>>> T.__bound__
Traceback (most recent call last):
  ...
ZeroDivisionError: division by zero
```

여기에서 예외는 형 에일리어스의 `__value__` 어트리뷰트나 형 변수의 `__bound__` 어트리뷰트에 액세스할 때만 발생합니다.

이 동작은 주로 형 에일리어스나 형 변수를 만들 때 아직 정의되지 않은 형을 참조하는 데 유용합니다. 예를 들어, 느긋한 평가를 사용하면 상호 재귀적인 형 에일리어스를 만들 수 있습니다:

```python
from typing import Literal

type SimpleExpr = int | Parenthesized
type Parenthesized = tuple[Literal["("], Expr, Literal[")"]]
type Expr = SimpleExpr | tuple[SimpleExpr, Literal["+", "-"], Expr]
```

느긋하게 평가되는 값은 [어노테이션 스코프](#annotation-scopes)에서 평가되는데, 이는 느긋하게 평가되는 값 안에 나오는 이름을 바로 바깥에서 둘러싸는 스코프에서 사용된 것처럼 조회함을 뜻합니다.

버전 3.12에 추가.

### 4.2.5. builtins 와 제한된 실행

사용자는 `__builtins__` 를 건드리지 말아야 합니다; 이것은 구현 세부사항입니다. 내장 이름 공간의 값을 변경하고 싶은 사용자는 [`builtins`](../library/builtins.md#module-builtins "builtins: The module that provides the built-in namespace.") 모듈을 [`import`](simple_stmts.md#import) 하고 그것의 어트리뷰트를 적절하게 수정해야 합니다.

코드 블록의 실행과 연관된 내장 이름 공간은, 사실 전역 이름 공간의 이름 `__builtins__` 를 조회함으로써 발견됩니다. 이것은 딕셔너리나 모듈이어야 합니다(후자의 경우 모듈의 딕셔너리가 사용됩니다). 기본적으로, [`__main__`](../library/__main__.md#module-__main__ "__main__: The environment where top-level code is run. Covers command-line interfaces, import-time behavior, and ``__name__ == '__main__'``.") 모듈에 있을 때는 `__builtins__` 가 내장 모듈 [`builtins`](../library/builtins.md#module-builtins "builtins: The module that provides the built-in namespace.") 이고, 다른 모듈에 있을 때는 `__builtins__` 는 `builtins` 모듈의 딕셔너리에 대한 별칭입니다.

### 4.2.6. 동적 기능과의 상호작용

자유 변수에 대해 이름 검색은 컴파일 시점이 아니라 실행 시점에 이루어집니다. 이것은 다음과 같은 코드가 42를 출력한다는 것을 뜻합니다:

```python
i = 10
def f():
    print(i)
i = 42
f()
```

[`eval()`](../builtins/functions.md#eval "eval") 과 [`exec()`](../builtins/functions.md#exec "exec") 함수는 이름 검색을 위한 완전한 환경에 대한 접근권이 없습니다. 이름은 호출자의 지역과 전역 이름 공간에서 검색될 수 있습니다. 자유 변수는 가장 가까이 둘러싼 이름 공간이 아니라 전역 이름 공간에서 검색됩니다. [[1]](#id5) `exec()` 과 `eval()` 함수에는 전역과 지역 이름 공간을 재정의할 수 있는 생략 가능한 인자가 있습니다. 만약 단지 한 이름 공간만 주어지면, 그것이 두 가지 모두로 사용됩니다.

## 4.3. 예외

예외는 에러나 예외적인 조건을 처리하기 위해 코드 블록의 일반적인 제어 흐름을 깨는 수단입니다. 에러가 감지된 지점에서 예외를 *일으킵니다(raised)*; 둘러싼 코드 블록이나 직접적 혹은 간접적으로 에러가 발생한 코드 블록을 호출한 어떤 코드 블록에서건 예외는 처리될 수 있습니다.

파이썬 인터프리터는 실행 시간 에러(0으로 나누는 것 같은)를 감지할 때 예외를 일으킵니다. 파이썬 프로그램은 [`raise`](simple_stmts.md#raise) 문을 사용해서 명시적으로 예외를 일으킬 수 있습니다. 예외 처리기는 [`try`](compound_stmts.md#try) … [`except`](compound_stmts.md#except) 문으로 지정됩니다. 그런 문장에서 [`finally`](compound_stmts.md#finally) 구는 정리(cleanup) 코드를 지정하는 데 사용되는데, 예외를 처리하는 것이 아니라 앞선 코드에서 예외가 발생하건 그렇지 않건 실행됩니다.

파이썬은 에러 처리에 “종결 (termination)” 모델을 사용합니다; 예외 처리기가 뭐가 발생했는지 발견할 수 있고, 바깥 단계에서 실행을 계속할 수는 있지만, 에러의 원인을 제거한 후에 실패한 연산을 재시도할 수는 없습니다(문제의 코드 조각을 처음부터 다시 시작시키는 것은 예외입니다).

예외가 어디서도 처리되지 않을 때, 인터프리터는 프로그램의 실행을 종료하거나, 대화형 메인 루프로 돌아갑니다. 두 경우 모두, 예외가 [`SystemExit`](../builtins/exceptions.md#SystemExit "SystemExit") 인 경우를 제외하고, 스택 트레이스백을 인쇄합니다.

예외는 클래스 인스턴스로 구분됩니다. [`except`](compound_stmts.md#except) 절은 인스턴스의 클래스에 따라 선택됩니다: 인스턴스의 클래스나 그것의 [비가상(non-virtual) 베이스 클래스](../glossary.md#term-abstract-base-class)를 가리켜야 합니다. 인스턴스는 핸들러가 수신할 수 있고 예외적인 조건에 대한 추가적인 정보를 포함할 수 있습니다.

참고

예외 메시지는 파이썬 API 일부가 아닙니다. 그 내용은 파이썬의 버전이 바뀔 때 경고 없이 변경될 수 있고, 코드는 여러 버전의 인터프리터에서 실행될 수 있는 코드는 이것에 의존하지 말아야 합니다.

섹션 [try 문](compound_stmts.md#try) 에서 [`try`](compound_stmts.md#try) 문, [raise 문](simple_stmts.md#raise) 에서 [`raise`](simple_stmts.md#raise) 문에 대한 설명이 제공됩니다.

## 4.4. 실행 시간 구성 요소

### 4.4.1. 일반적인 컴퓨팅 모델

파이썬의 실행 모델은 진공 속에서 동작하지 않습니다. 호스트 기계에서, 그리고 (있다면) 운영 체제(OS)를 포함한 그 호스트의 실행 시간 환경을 통해 실행됩니다. 프로그램이 실행될 때, 호스트에서 실행되는 방식의 개념적 계층은 다음과 같은 모습입니다:

> **호스트 기계**
>
> **프로세스** (전역 자원)
>
> **스레드** (기계 코드를 실행)

각 프로세스는 호스트에서 실행되는 프로그램을 나타냅니다. 각 프로세스 자체를 프로그램의 데이터 부분으로 생각하세요. 프로세스의 스레드들을 프로그램의 실행 부분으로 생각하세요. 이 구분은 개념적인 파이썬 런타임을 이해하는 데 중요합니다.

데이터 부분으로서의 프로세스는 프로그램이 실행되는 실행 컨텍스트입니다. 대부분 메모리, 시그널, 파일 핸들, 소켓, 환경 변수를 포함하여 호스트가 프로그램에 할당한 자원의 집합으로 구성됩니다.

프로세스는 서로 격리되어 있고 독립적입니다. (호스트도 마찬가지입니다.) 호스트는 프로세스 간의 조율과 더불어, 할당된 자원에 대한 프로세스의 액세스를 관리합니다.

각 스레드는 프로그램의 프로세스에 할당된 자원을 기준으로 실행되는, 프로그램 기계 코드의 실제 실행을 나타냅니다. 그 실행이 언제 어떻게 일어나는지는 전적으로 호스트에 달려 있습니다.

파이썬의 관점에서, 프로그램은 항상 정확히 하나의 스레드로 시작합니다. 그러나 프로그램은 여러 동시 스레드에서 실행되도록 커질 수 있습니다. 모든 호스트가 프로세스당 여러 스레드를 지원하는 것은 아니지만, 대부분은 지원합니다. 프로세스와 달리, 프로세스 안의 스레드는 서로 격리되어 있거나 독립적이지 않습니다. 구체적으로, 프로세스 안의 모든 스레드는 프로세스의 모든 자원을 공유합니다.

스레드의 근본적인 요점은 각 스레드가 다른 스레드와 동시에, 독립적으로 *실행된다*는 것입니다. 이는 개념적으로만 동시(“동시적으로”)일 수도 있고 물리적으로 동시(“병렬로”)일 수도 있습니다. 어느 쪽이든, 스레드는 사실상 동기화되지 않은 속도로 실행됩니다.

참고

그 동기화되지 않은 속도는 주어진 스레드에서 실행되는 코드에 대해 프로세스의 어떤 메모리도 일관되게 유지된다고 보장되지 않음을 뜻합니다. 따라서 다중 스레드 프로그램은 의도적으로 공유하는 자원에 대한 액세스를 조율하도록 주의해야 합니다. 마찬가지로, 여러 스레드에서 *다른* 어떤 자원에도 액세스하지 않도록 철저히 주의해야 합니다. 그렇지 않으면 동시에 실행되는 두 스레드가 어떤 공유 데이터의 사용을 서로 우연히 방해할 수 있습니다. 이 모든 것은 파이썬 프로그램과 파이썬 런타임 모두에 해당합니다.

이 광범위하고 구조화되지 않은 요구 사항의 비용은 스레드가 제공하는 날것의 동시성에 대한 대가입니다. 요구되는 규율을 지키지 않으면 일반적으로 비결정적 버그와 데이터 손상을 다루게 됩니다.

### 4.4.2. 파이썬 런타임 모델

같은 개념적 계층이 각 파이썬 프로그램에 적용되며, 파이썬에 특정한 몇 가지 추가 데이터 계층이 있습니다:

> **호스트 기계**
>
> **프로세스** (전역 자원)
>
> 파이썬 전역 런타임 (*상태*)
>
> 파이썬 인터프리터 (*상태*)
>
> **스레드** (파이썬 바이트코드와 “C-API”를 실행)
>
> 파이썬 스레드 *상태*

개념적 수준에서, 파이썬 프로그램이 시작될 때는 각각 하나씩 있는 이 다이어그램과 똑같은 모습입니다. 런타임은 여러 인터프리터를 포함하도록 커질 수 있고, 각 인터프리터는 여러 스레드 상태를 포함하도록 커질 수 있습니다.

참고

파이썬 구현이 런타임 계층을 반드시 구별되게, 또는 구체적으로 구현하는 것은 아닙니다. 유일한 예외는 [`threading`](../library/threading.md#module-threading "threading: Thread-based parallelism.") 모듈을 통하는 것처럼 별개의 계층이 직접 지정되거나 사용자에게 노출되는 곳입니다.

참고

초기 인터프리터는 보통 “메인” 인터프리터라고 부릅니다. CPython 같은 일부 파이썬 구현은 메인 인터프리터에 특별한 역할을 할당합니다.

마찬가지로, 런타임이 초기화된 호스트 스레드를 “메인” 스레드라고 합니다. 이 스레드는 프로세스의 초기 스레드와 다를 수 있지만, 같은 경우가 많습니다. 어떤 경우에는 “메인 스레드”가 더 구체적으로 초기 스레드 상태를 가리킬 수도 있습니다. 파이썬 런타임은 시그널 처리와 같은 특정 책임을 메인 스레드에 할당할 수 있습니다.

전체적으로, 파이썬 런타임은 전역 런타임 상태, 인터프리터, 스레드 상태로 구성됩니다. 런타임은 특히 여러 호스트 스레드와 함께 사용될 때, 수명 동안 이 모든 상태가 일관되게 유지되도록 합니다.

개념적 수준에서, 전역 런타임은 그저 인터프리터의 집합입니다. 이러한 인터프리터는 그 밖에는 서로 격리되어 있고 독립적이지만, 일부 데이터나 다른 자원을 공유할 수 있습니다. 런타임은 이러한 전역 자원을 안전하게 관리할 책임이 있습니다. 이러한 자원의 실제 본질과 관리는 구현에 따라 다릅니다. 궁극적으로, 전역 런타임의 외부적 효용은 인터프리터를 관리하는 것으로 제한됩니다.

이와 달리, “인터프리터”는 개념적으로 우리가 일반적으로 (모든 기능을 갖춘) “파이썬 런타임”이라고 생각하는 것입니다. 호스트 스레드에서 실행되는 기계 코드가 파이썬 런타임과 상호 작용할 때, 특정 인터프리터의 컨텍스트에서 파이썬을 호출합니다.

참고

여기서 “인터프리터”라는 용어는, 보통 스레드에서 실행되며 컴파일된 파이썬 코드를 실행하는 “바이트코드 인터프리터”와 같지 않습니다.

이상적인 세계라면, “파이썬 런타임”은 우리가 현재 “인터프리터”라고 부르는 것을 가리킬 것입니다. 그러나 적어도 1997년에 도입된 이후로 “인터프리터”라고 불려 왔습니다([CPython:a027efa5b](https://github.com/python/cpython/commit/a027efa5b)).

각 인터프리터는 파이썬 런타임이 동작하는 데 필요한, 프로세스 전역도 아니고 스레드에 특정하지도 않은 모든 상태를 완전히 캡슐화합니다. 특히, 인터프리터의 상태는 사용 사이에 지속됩니다. 여기에는 [`sys.modules`](../library/sys.md#sys.modules "sys.modules") 같은 기본적인 데이터가 포함됩니다. 런타임은 같은 인터프리터를 사용하는 여러 스레드가 그것을 서로 안전하게 공유하도록 합니다.

파이썬 구현은 같은 프로세스에서 여러 인터프리터를 동시에 사용하는 것을 지원할 수 있습니다. 이들은 서로 독립적이고 격리되어 있습니다. 예를 들어, 각 인터프리터는 자체적인 [`sys.modules`](../library/sys.md#sys.modules "sys.modules")를 갖습니다.

스레드에 특정한 런타임 상태를 위해, 전역 런타임이 인터프리터의 집합을 포함하는 것과 같은 방식으로, 각 인터프리터에는 자신이 관리하는 스레드 상태의 집합이 있습니다. 필요한 만큼의 호스트 스레드에 대한 스레드 상태를 가질 수 있습니다. 흔하지는 않지만, 같은 호스트 스레드에 대해 여러 스레드 상태를 가질 수도 있습니다.

각 스레드 상태는, 개념적으로, 인터프리터가 하나의 호스트 스레드에서 동작하는 데 필요한 모든 스레드 특정 런타임 데이터를 갖습니다. 스레드 상태에는 현재 발생한 예외와 스레드의 파이썬 호출 스택이 포함됩니다. 다른 스레드 특정 자원을 포함할 수도 있습니다.

참고

“파이썬 스레드”라는 용어는 때때로 스레드 상태를 가리킬 수 있지만, 일반적으로는 [`threading`](../library/threading.md#module-threading "threading: Thread-based parallelism.") 모듈을 사용하여 만든 스레드를 뜻합니다.

각 스레드 상태는, 수명 동안, 항상 정확히 하나의 인터프리터와 정확히 하나의 호스트 스레드에 묶여 있습니다. 오직 그 스레드에서 그 인터프리터와 함께만 사용됩니다.

서로 다른 인터프리터를 위한 것이든 심지어 같은 인터프리터를 위한 것이든, 여러 스레드 상태가 같은 호스트 스레드에 묶일 수 있습니다. 그러나 주어진 호스트 스레드에 대해, 그 스레드에 묶인 스레드 상태 중 하나만 한 번에 그 스레드에서 사용될 수 있습니다.

스레드 상태는 서로 격리되어 있고 독립적이며, 인터프리터와 그 인터프리터에 속한 객체나 다른 자원을 공유할 수 있다는 점을 제외하면 어떤 데이터도 공유하지 않습니다.

프로그램이 실행되면, (스레드를 지원하는 플랫폼과 파이썬 구현에서) [`threading`](../library/threading.md#module-threading "threading: Thread-based parallelism.") 모듈을 사용하여 새 파이썬 스레드를 만들 수 있습니다. [`os`](../library/os.md#module-os "os: Miscellaneous operating system interfaces."), [`subprocess`](../library/subprocess.md#module-subprocess "subprocess: Subprocess management."), [`multiprocessing`](../library/multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.") 모듈을 사용하여 추가 프로세스를 만들 수 있습니다. [`interpreters`](../library/concurrent.interpreters.md#module-concurrent.interpreters "concurrent.interpreters: Multiple interpreters in the same process") 모듈로 인터프리터를 만들고 사용할 수 있습니다. 코루틴(async)은 각 인터프리터에서 [`asyncio`](../library/asyncio.md#module-asyncio "asyncio: Asynchronous I/O.")를 사용하여 실행할 수 있으며, 보통 하나의 스레드(흔히 메인 스레드)에서만 실행합니다.

각주

[[1](#id3)]

이 한계는 이 연산들 때문에 실행되는 코드가 모듈이 컴파일되는 시점에는 존재하지 않았기 때문입니다.
