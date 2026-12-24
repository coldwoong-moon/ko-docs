<!-- 원문: https://docs.python.org/3.15/reference/compound_stmts.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 8. 복합문(Compound statements)

복합문은 다른 문장들(의 그룹들)을 포함합니다; 어떤 방법으로 그 다른 문장들의 실행에 영향을 주거나 제어합니다. 간단하게 표현할 때, 전체 복합문을 한 줄로 쓸 수 있기는 하지만, 일반적으로 복합문은 여러 줄에 걸칩니다.

[`if`](#if), [`while`](#while), [`for`](#for) 문장은 전통적인 제어 흐름 구조를 구현합니다. 문장들의 그룹에 대해 [`try`](#try) 는 예외 처리기나 정리(cleanup) 코드 또는 그 둘 모두를 지정하는 반면, [`with`](#with) 문은 코드 블록 주변으로 초기화와 파이널리제이션 코드를 실행할 수 있도록 합니다. 함수와 클래스 정의 또한 문법적으로 복합문입니다.

복합문은 하나나 그 이상의 ‘절’로 구성됩니다. 절은 헤더와 ‘스위트(suite)’로 구성됩니다. 특정 복합문의 절 헤더들은 모두 같은 들여쓰기 수준을 갖습니다. 각 절 헤더는 특별하게 식별되는 키워드로 시작하고 콜론으로 끝납니다. 스위트는 절에 의해 제어되는 문장들의 그룹입니다. 스위트는 헤더의 콜론 뒤에서 같은 줄에 세미콜론으로 분리된 하나나 그 이상의 단순문일 수 있습니다. 또는 그다음 줄에 들여쓰기 된 하나나 그 이상의 문장들일 수도 있습니다. 오직 후자의 형태만 중첩된 복합문을 포함할 수 있습니다; 다음과 같은 것은 올바르지 않은데, 대체로 뒤따르는 [`else`](#else) 절이 있다면 어떤 [`if`](#if) 절에 속하는지 명확하지 않기 때문입니다.

```python
if test1: if test2: print(x)
```

또한, 이 문맥에서 세미콜론이 콜론보다 더 강하게 결합해서, 다음과 같은 예에서, [`print()`](../builtins/functions.md#print "print") 호출들은 모두 실행되거나 어느 하나도 실행되지 않습니다는 것에 주의해야 합니다:

```python
if x < y < z: print(x); print(y); print(z)
```

요약하면:

```

compound_stmt: if_stmt
               | while_stmt
               | for_stmt
               | try_stmt
               | with_stmt
               | match_stmt
               | funcdef
               | classdef
               | async_with_stmt
               | async_for_stmt
               | async_funcdef
suite:         stmt_list NEWLINE | NEWLINE INDENT statement+ DEDENT
statement:     stmt_list NEWLINE | compound_stmt
stmt_list:     simple_stmt (";" simple_stmt)* [";"]
```

문장들이 항상 `NEWLINE` 으로 끝나고 `DEDENT` 가 그 뒤를 따를 수 있음에 주목해야 합니다. 또한, 생략 가능한 연결 절들이 항상 문장을 시작시킬 수 없는 키워드로 시작하기 때문에, 모호함이 없다는 것도 주목하세요 (파이썬에서는 중첩된 [`if`](#if) 문이 들여쓰기 되는 것을 요구함으로써 ‘매달린(dangling) [`else`](#else)’ 문제를 해결합니다).

명확함을 위해 다음에 오는 절들에서 나오는 문법 규칙들은 각 절을 별도의 줄에 놓도록 포매팅합니다.

## 8.1. `if` 문

[`if`](#if) 문은 조건부 실행에 사용됩니다:

```

if_stmt: "if" assignment_expression ":" suite
         ("elif" assignment_expression ":" suite)*
         ["else" ":" suite]
```

참이 되는 것을 발견할 때까지 표현식들의 값을 하나씩 차례대로 구해서 정확히 하나의 스위트를 선택합니다 (참과 거짓의 정의는 [논리 연산(Boolean operations)](expressions.md#booleans) 섹션을 보세요); 그런 다음 그 스위트를 실행합니다 (그리고는 [`if`](#if) 문의 다른 어떤 부분도 실행되거나 값이 구해지지 않습니다). 모든 표현식들이 거짓이면 [`else`](#else) 절의 스위트가 (있다면) 실행됩니다.

## 8.2. `while` 문

[`while`](#while) 문은 표현식이 참인 동안 실행을 반복하는 데 사용됩니다:

```

while_stmt: "while" assignment_expression ":" suite
            ["else" ":" suite]
```

이것은 표현식을 반복적으로 검사하고, 참이면, 첫 번째 스위트를 실행합니다; 표현식이 거짓이면 (처음부터 거짓일 수도 있습니다) `else` 절의 스위트가 (있다면) 실행되고 루프를 종료합니다.

첫 번째 스위트에서 실행되는 [`break`](simple_stmts.md#break) 문은 `else` 절을 실행하지 않고 루프를 종료합니다. 첫 번째 스위트에서 실행되는 [`continue`](simple_stmts.md#continue) 문은 스위트의 나머지 부분을 건너뛰고 표현식의 검사로 돌아갑니다.

## 8.3. `for` 문

[`for`](#for) 문은 (문자열, 튜플, 리스트 같은) 시퀀스 나 다른 이터러블 객체의 요소들을 이터레이트하는데 사용됩니다:

```

for_stmt: "for" target_list "in" starred_expression_list ":" suite
          ["else" ":" suite]
```

[`starred_expression_list`](expressions.md#grammar-token-python-grammar-starred_expression_list) 표현식은 한 번 평가됩니다; [이터러블](../glossary.md#term-iterable) 객체를 산출해야 합니다. 그 이터러블에 대한 [이터레이터](../glossary.md#term-iterator)가 만들어집니다. 그런 다음 이터레이터가 제공하는 첫 번째 항목이 대입의 표준 규칙([대입문](simple_stmts.md#assignment)을 참조하세요)에 따라 타깃 목록에 대입되고, 스위트가 실행됩니다. 이터레이터가 제공하는 각 항목에 대해 이 과정이 반복됩니다. 이터레이터가 [소진되면](../glossary.md#term-exhausted), `else` 절이 있다면 그 스위트가 실행되고, 루프가 종료됩니다.

첫 번째 스위트에서 실행되는 [`break`](simple_stmts.md#break) 문은 `else` 절을 실행하지 않고 루프를 종료합니다. 첫 번째 스위트에서 실행되는 [`continue`](simple_stmts.md#continue) 문은 스위트의 나머지 부분을 건너뛰고 다음 항목으로 넘어가거나, 다음 항목이 없으면 `else` 절로 갑니다.

for-루프는 타깃 목록의 변수들에 대입합니다. for-루프의 스위트에서 이루어진 것들도 포함해서, 그 변수에 앞서 대입된 값들을 모두 덮어씁니다:

```python
for i in range(10):
    print(i)
    i = 5             # this will not affect the for-loop
                      # because i will be overwritten with the next
                      # index in the range
```

타깃 목록의 이름들은 루프가 끝날 때 삭제되지 않지만, 시퀀스가 비어 있으면 루프에 의해 전혀 대입되지 않은 상태일 것입니다. 힌트: 내장형 [`range()`](../builtins/stdtypes.md#range "range")는 정수의 불변 등차수열을 나타냅니다. 예를 들어, `range(3)`을 이터레이트하면 0, 1, 2가 차례로 산출됩니다.

버전 3.11에서 변경: 이제 표현식 목록에 별표가 붙은 요소가 허용됩니다.

## 8.4. `try` 문

`try` 문은 문장 그룹에 대한 예외 처리기와 정리(cleanup) 코드 중 하나 이상을 지정합니다:

```

try_stmt:  try1_stmt | try2_stmt | try3_stmt
try1_stmt: "try" ":" suite
           ("except" [expression ["as" identifier]] ":" suite)+
           ["else" ":" suite]
           ["finally" ":" suite]
try2_stmt: "try" ":" suite
           ("except" "*" expression ["as" identifier] ":" suite)+
           ["else" ":" suite]
           ["finally" ":" suite]
try3_stmt: "try" ":" suite
           "finally" ":" suite
```

예외에 관한 추가의 정보는 [예외](executionmodel.md#exceptions) 섹션에서 찾을 수 있고, 예외를 일으키기 위해 [`raise`](simple_stmts.md#raise) 문을 사용하는 것에 관한 정보는 [raise 문](simple_stmts.md#raise) 섹션에서 찾을 수 있습니다.

버전 3.14에서 변경: 여러 예외 형을 사용할 때 그룹화 괄호를 선택적으로 생략할 수 있는 지원이 추가되었습니다. [**PEP 758**](https://peps.python.org/pep-0758/)을 참조하세요.

### 8.4.1. `except` 절

`except` 절(들)은 하나 이상의 예외 처리기를 지정합니다. [`try`](#try) 절에서 예외가 발생하지 않으면, 어떤 예외 처리기도 실행되지 않습니다. `try` 스위트에서 예외가 발생하면, 예외 처리기 검색이 시작됩니다. 이 검색은 예외와 일치하는 것을 찾을 때까지 `except` 절을 차례로 검사합니다. 표현식이 없는 `except` 절은, 있다면 마지막에 와야 합니다; 모든 예외와 일치합니다.

표현식이 있는 `except` 절의 경우, 표현식은 예외 형이나 예외 형의 튜플로 평가되어야 합니다. 여러 예외 형이 제공되고 `as` 절을 사용하지 않으면 괄호를 생략할 수 있습니다. 발생한 예외는 표현식이 예외 객체의 클래스나 [가상이 아닌 베이스 클래스](../glossary.md#term-abstract-base-class), 또는 그러한 클래스를 포함하는 튜플로 평가되는 `except` 절과 일치합니다.

예외와 일치하는 `except` 절이 없으면, 둘러싼 코드와 호출 스택에서 예외 처리기 검색이 계속됩니다. [[1]](#id22)

`except` 절의 헤더에 있는 표현식을 평가하다가 예외가 발생하면, 원래의 처리기 검색은 취소되고 둘러싼 코드와 호출 스택에서 새 예외에 대한 검색이 시작됩니다 (전체 [`try`](#try) 문이 예외를 발생시킨 것처럼 취급됩니다).

일치하는 `except` 절이 발견되면, 그 `except` 절에 `as` 키워드 뒤에 지정된 타깃이 있는 경우 예외가 그 타깃에 대입되고, `except` 절의 스위트가 실행됩니다. 모든 `except` 절은 실행 가능한 블록을 가져야 합니다. 이 블록의 끝에 도달하면, 전체 [`try`](#try) 문 다음부터 실행이 정상적으로 계속됩니다. (이는 같은 예외에 대해 두 개의 중첩된 처리기가 있고, 안쪽 처리기의 `try` 절에서 예외가 발생하면, 바깥쪽 처리기가 그 예외를 처리하지 않는다는 뜻입니다.)

`as target`을 사용하여 예외가 대입되었으면, `except` 절의 끝에서 지워집니다. 이는 마치 다음 코드가:

```python
except E as N:
    foo
```

다음과 같이 변환된 것과 같습니다:

```python
except E as N:
    try:
        foo
    finally:
        del N
```

이는 `except` 절 이후에 예외를 참조할 수 있으려면 다른 이름에 대입해야 한다는 뜻입니다. 예외를 지우는 이유는, 트레이스백이 첨부된 예외가 스택 프레임과 참조 순환을 형성하여, 다음 가비지 수거가 일어날 때까지 그 프레임의 모든 지역 변수를 살아있게 하기 때문입니다.

`except` 절의 스위트가 실행되기 전에, 예외가 [`sys`](../library/sys.md#module-sys "sys: Access system-specific parameters and functions.") 모듈에 저장되며, `except` 절의 본문 안에서 [`sys.exception()`](../library/sys.md#sys.exception "sys.exception")을 호출하여 액세스할 수 있습니다. 예외 처리기를 떠날 때, `sys` 모듈에 저장된 예외는 이전 값으로 재설정됩니다:

```python
>>> print(sys.exception())
None
>>> try:
...     raise TypeError
... except:
...     print(repr(sys.exception()))
...     try:
...          raise ValueError
...     except:
...         print(repr(sys.exception()))
...     print(repr(sys.exception()))
...
TypeError()
ValueError()
TypeError()
>>> print(sys.exception())
None
```

### 8.4.2. `except*` 절

`except*` 절(들)은 예외 그룹([`BaseExceptionGroup`](../builtins/exceptions.md#BaseExceptionGroup "BaseExceptionGroup") 인스턴스)에 대한 하나 이상의 처리기를 지정합니다. [`try`](#try) 문은 [`except`](#except) 절이나 `except*` 절 중 하나를 가질 수 있지만, 둘 다 가질 수는 없습니다. `except*`의 경우 일치시킬 예외 형은 필수이므로, `except*:`는 문법 에러입니다. 형은 `except`의 경우처럼 해석되지만, 일치 검사는 처리 중인 그룹에 포함된 예외들에 대해 수행됩니다. 일치시킬 형이 `BaseExceptionGroup`의 서브 클래스이면 의미가 모호해지므로 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

try 블록에서 예외 그룹이 발생하면, 각 `except*` 절은 그 그룹을 일치하는 예외와 일치하지 않는 예외의 하위 그룹으로 나눕니다 ([`split()`](../builtins/exceptions.md#BaseExceptionGroup.split "BaseExceptionGroup.split")을 참조하세요). 일치하는 하위 그룹이 비어 있지 않으면, 그것이 처리되는 예외([`sys.exception()`](../library/sys.md#sys.exception "sys.exception")이 반환하는 값)가 되고 `except*` 절의 타깃에 (있다면) 대입됩니다. 그런 다음, `except*` 절의 본문이 실행됩니다. 일치하지 않는 하위 그룹이 비어 있지 않으면, 다음 `except*`에서 같은 방식으로 처리됩니다. 이 과정은 그룹의 모든 예외가 일치되거나, 마지막 `except*` 절이 실행될 때까지 계속됩니다.

모든 `except*` 절이 실행된 후, 처리되지 않은 예외 그룹은 `except*` 절 안에서 발생했거나 다시 발생한 예외들과 병합됩니다. 이 병합된 예외 그룹이 계속 전파됩니다:

```python
>>> try:
...     raise ExceptionGroup("eg",
...         [ValueError(1), TypeError(2), OSError(3), OSError(4)])
... except* TypeError as e:
...     print(f'caught {type(e)} with nested {e.exceptions}')
... except* OSError as e:
...     print(f'caught {type(e)} with nested {e.exceptions}')
...
caught <class 'ExceptionGroup'> with nested (TypeError(2),)
caught <class 'ExceptionGroup'> with nested (OSError(3), OSError(4))
  + Exception Group Traceback (most recent call last):
  |   File "<doctest default[0]>", line 2, in <module>
  |     raise ExceptionGroup("eg",
  |         [ValueError(1), TypeError(2), OSError(3), OSError(4)])
  | ExceptionGroup: eg (1 sub-exception)
  +-+---------------- 1 ----------------
    | ValueError: 1
    +------------------------------------
```

[`try`](#try) 블록에서 발생한 예외가 예외 그룹이 아니고 그 형이 `except*` 절 중 하나와 일치하면, 예외는 잡혀서 빈 메시지 문자열을 가진 예외 그룹으로 감싸집니다. 이는 타깃 `e`의 형이 항상 [`BaseExceptionGroup`](../builtins/exceptions.md#BaseExceptionGroup "BaseExceptionGroup")이 되도록 보장합니다:

```python
>>> try:
...     raise BlockingIOError
... except* BlockingIOError as e:
...     print(repr(e))
...
ExceptionGroup('', (BlockingIOError(),))
```

[`break`](simple_stmts.md#break), [`continue`](simple_stmts.md#continue) 및 [`return`](simple_stmts.md#return)은 `except*` 절에 나타날 수 없습니다.

### 8.4.3. `else` 절

생략 가능한 `else` 절은 제어 흐름이 [`try`](#try) 스위트를 빠져나가고, 예외가 발생하지 않았고, [`return`](simple_stmts.md#return), [`continue`](simple_stmts.md#continue) 또는 [`break`](simple_stmts.md#break) 문이 실행되지 않으면 실행됩니다. `else` 절에서 발생하는 예외는 앞에 나오는 [`except`](#except) 절에서 처리되지 않습니다.

### 8.4.4. `finally` 절

`finally`가 있으면, ‘정리(cleanup)’ 처리기를 지정합니다. [`except`](#except)와 [`else`](#except-else) 절을 포함하여 [`try`](#try) 절이 실행됩니다. 이 절 중 어느 하나에서 예외가 발생하고 처리되지 않으면, 예외는 임시로 저장됩니다. `finally` 절이 실행됩니다. 저장된 예외가 있으면 `finally` 절의 끝에서 다시 발생합니다. `finally` 절이 다른 예외를 발생시키면, 저장된 예외는 새 예외의 컨텍스트로 설정됩니다. `finally` 절이 [`return`](simple_stmts.md#return), [`break`](simple_stmts.md#break) 또는 [`continue`](simple_stmts.md#continue) 문을 실행하면, 저장된 예외는 버려집니다. 예를 들어, 이 함수는 42를 반환합니다.

```python
def f():
    try:
        1/0
    finally:
        return 42
```

`finally` 절을 실행하는 동안에는 프로그램에서 예외 정보를 사용할 수 없습니다.

`try`…`finally` 문의 [`try`](#try) 스위트에서 [`return`](simple_stmts.md#return), [`break`](simple_stmts.md#break) 또는 [`continue`](simple_stmts.md#continue) 문이 실행될 때, ‘나가는 길에’ `finally` 절도 실행됩니다.

함수의 반환 값은 마지막으로 실행된 [`return`](simple_stmts.md#return) 문에 의해 결정됩니다. `finally` 절은 항상 실행되므로, `finally` 절에서 실행된 `return` 문이 항상 마지막으로 실행된 것이 됩니다. 다음 함수는 ‘finally’를 반환합니다.

```python
def foo():
    try:
        return 'try'
    finally:
        return 'finally'
```

버전 3.8에서 변경: 파이썬 3.8 이전에는, 구현상의 문제로 인해 `finally` 절에서 [`continue`](simple_stmts.md#continue) 문이 허용되지 않았습니다.

버전 3.14에서 변경: 컴파일러는 [`return`](simple_stmts.md#return), [`break`](simple_stmts.md#break) 또는 [`continue`](simple_stmts.md#continue)가 `finally` 블록에 나타날 때 [`SyntaxWarning`](../builtins/exceptions.md#SyntaxWarning "SyntaxWarning")을 방출합니다 ([**PEP 765**](https://peps.python.org/pep-0765/)를 참조하세요).

## 8.5. `with` 문

[`with`](#with) 문은 블록의 실행을 컨텍스트 관리자 ([with 문 컨텍스트 관리자](datamodel.md#context-managers) 섹션을 보세요) 가 정의한 메서드들로 감싸는 데 사용됩니다. 이것은 흔한 [`try`](#try)…[`except`](#except)…[`finally`](#finally) 사용 패턴을 편리하게 재사용할 수 있도록 캡슐화할 수 있도록 합니다.

```

with_stmt:          "with" ( "(" with_stmt_contents ","? ")" | with_stmt_contents ) ":" suite
with_stmt_contents: with_item ("," with_item)*
with_item:          expression ["as" target]
```

하나의 “item” 을 사용하는 [`with`](#with) 문의 실행은 다음과 같이 진행됩니다:

1. 컨텍스트 표현식([`with_item`](#grammar-token-python-grammar-with_item)에 주어진 표현식)이 평가되어 컨텍스트 관리자를 얻습니다.
2. 나중에 사용하기 위해 컨텍스트 관리자의 [`__enter__()`](datamodel.md#object.__enter__ "object.__enter__")가 로드됩니다.
3. 나중에 사용하기 위해 컨텍스트 관리자의 [`__exit__()`](datamodel.md#object.__exit__ "object.__exit__")가 로드됩니다.
4. 컨텍스트 관리자의 [`__enter__()`](datamodel.md#object.__enter__ "object.__enter__") 메서드가 호출됩니다.
5. [`with`](#with) 문에 타깃이 포함되었으면, [`__enter__()`](datamodel.md#object.__enter__ "object.__enter__")의 반환 값이 거기에 대입됩니다.

   참고

   [`with`](#with) 문은 [`__enter__()`](datamodel.md#object.__enter__ "object.__enter__") 메서드가 에러 없이 반환되면 [`__exit__()`](datamodel.md#object.__exit__ "object.__exit__")가 항상 호출되도록 보장합니다. 따라서, 타깃 목록에 대입하는 동안 에러가 발생하면, 스위트 안에서 발생하는 에러와 똑같이 취급됩니다. 아래의 7단계를 참조하세요.
6. 스위트가 실행됩니다.
7. 컨텍스트 관리자의 [`__exit__()`](datamodel.md#object.__exit__ "object.__exit__") 메서드가 호출됩니다. 예외로 인해 스위트가 종료되었으면, 예외의 형, 값 및 트레이스백이 `__exit__()`에 인자로 전달됩니다. 그렇지 않으면, 세 개의 [`None`](../builtins/constants.md#None "None") 인자가 제공됩니다.

   스위트가 예외로 인해 종료되었고, [`__exit__()`](datamodel.md#object.__exit__ "object.__exit__") 메서드의 반환 값이 거짓이면, 예외가 다시 발생합니다. 반환 값이 참이면, 예외는 억제되고, [`with`](#with) 문 다음에 오는 문장에서 실행이 계속됩니다.

   스위트가 예외 이외의 이유로 종료되었으면, [`__exit__()`](datamodel.md#object.__exit__ "object.__exit__")의 반환 값은 무시되고, 일어난 종료의 종류에 따른 정상적인 위치에서 실행이 계속됩니다.

다음과 같은 코드는:

```python
with EXPRESSION as TARGET:
    SUITE
```

의미상으로 다음과 동등합니다:

```python
manager = (EXPRESSION)
enter = manager.__enter__
exit = manager.__exit__
value = enter()
hit_except = False

try:
    TARGET = value
    SUITE
except:
    hit_except = True
    if not exit(*sys.exc_info()):
        raise
finally:
    if not hit_except:
        exit(None, None, None)
```

다만 [`__enter__()`](datamodel.md#object.__enter__ "object.__enter__")와 [`__exit__()`](datamodel.md#object.__exit__ "object.__exit__")에는 묵시적인 [특수 메서드 조회](datamodel.md#special-lookup)가 사용됩니다.

하나 보다 많은 항목을 주면, 컨텍스트 관리자는 [`with`](#with) 문이 중첩된 것처럼 진행합니다:

```python
with A() as a, B() as b:
    SUITE
```

의미상으로 다음과 동등합니다:

```python
with A() as a:
    with B() as b:
        SUITE
```

항목들을 괄호로 둘러싸면 여러 항목이 있는 컨텍스트 관리자를 여러 줄로 쓸 수도 있습니다. 예를 들어:

```python
with (
    A() as a,
    B() as b,
):
    SUITE
```

버전 3.1에서 변경: 다중 컨텍스트 표현식의 지원

버전 3.10에서 변경: 그룹화 괄호를 사용하여 문장을 여러 줄로 나누는 지원이 추가되었습니다.

더 보기

**[PEP 343](https://peps.python.org/pep-0343/) - “with” 문**
  파이썬 [`with`](#with) 문의 규격, 배경, 예.

## 8.6. `match` 문

버전 3.10에 추가.

match 문은 패턴 매칭에 사용됩니다. 문법은 다음과 같습니다:

```

match_stmt:   'match' subject_expr ":" NEWLINE INDENT case_block+ DEDENT
subject_expr: flexible_expression "," [flexible_expression_list [',']]
              | assignment_expression
case_block:   'case' patterns [guard] ":" suite
```

참고

이 섹션에서는 작은따옴표를 사용하여 [소프트 키워드](lexical_analysis.md#soft-keywords)를 나타냅니다.

패턴 매칭은 (`case` 뒤에 오는) 패턴과 (`match` 뒤에 오는) 대상 값(subject value)을 입력으로 받습니다. (서브 패턴을 포함할 수 있는) 패턴이 대상 값과 매치됩니다. 결과는 다음과 같습니다:

- 매치 성공 또는 실패 (패턴 성공 또는 실패라고도 합니다).
- 매치된 값이 이름에 연결될 수 있습니다. 이를 위한 전제 조건은 아래에서 더 설명합니다.

`match`와 `case` 키워드는 [소프트 키워드](lexical_analysis.md#soft-keywords)입니다.

더 보기

- [**PEP 634**](https://peps.python.org/pep-0634/) – 구조적 패턴 매칭: 명세
- [**PEP 636**](https://peps.python.org/pep-0636/) – 구조적 패턴 매칭: 자습서

### 8.6.1. 개요

다음은 match 문의 논리적 흐름에 대한 개요입니다:

1. 대상 표현식 `subject_expr`이 평가되고 결과 대상 값을 얻습니다. 대상 표현식에 쉼표가 포함되어 있으면, [표준 규칙](../builtins/stdtypes.md#typesseq-tuple)에 따라 튜플이 만들어집니다.
2. `case_block`의 각 패턴에 대해 대상 값과의 매치가 시도됩니다. 성공이나 실패에 대한 구체적인 규칙은 아래에 설명되어 있습니다. 매치 시도는 패턴 안의 독립된 이름 일부 또는 전부를 연결할 수도 있습니다. 정확한 패턴 연결 규칙은 패턴 유형마다 다르며 아래에 지정되어 있습니다. **성공한 패턴 매치 중에 만들어진 이름 연결은 실행된 블록보다 오래 유지되며 match 문 이후에도 사용할 수 있습니다**.

   참고

   패턴 매치가 실패하는 동안, 일부 서브 패턴은 성공할 수 있습니다. 실패한 매치에서 연결이 만들어질 것이라고 의존하지 마십시오. 반대로, 실패한 매치 이후에 변수가 변경되지 않은 채로 남아있을 것이라고 의존하지도 마십시오. 정확한 동작은 구현에 따라 다르며 달라질 수 있습니다. 이는 서로 다른 구현이 최적화를 추가할 수 있도록 하기 위한 의도적인 결정입니다.
3. 패턴이 성공하면, 해당하는 가드가 (있다면) 평가됩니다. 이 경우 모든 이름 연결이 이루어졌음이 보장됩니다.

   - 가드가 참으로 평가되거나 없으면, `case_block` 안의 `block`이 실행됩니다.
   - 그렇지 않으면, 위에서 설명한 대로 다음 `case_block`이 시도됩니다.
   - 더는 case 블록이 없으면, match 문이 완료됩니다.

참고

일반적으로 사용자는 패턴이 평가된다는 것에 절대 의존해서는 안 됩니다. 구현에 따라, 인터프리터는 값을 캐시 하거나 반복적인 평가를 건너뛰는 다른 최적화를 사용할 수 있습니다.

match 문의 예:

```python
>>> flag = False
>>> match (100, 200):
...    case (100, 300):  # Mismatch: 200 != 300
...        print('Case 1')
...    case (100, 200) if flag:  # Successful match, but guard fails
...        print('Case 2')
...    case (100, y):  # Matches and binds y to 200
...        print(f'Case 3, y: {y}')
...    case _:  # Pattern not attempted
...        print('Case 4, I match anything!')
...
Case 3, y: 200
```

이 경우, `if flag`는 가드입니다. 이에 대한 자세한 내용은 다음 섹션에서 읽어보세요.

### 8.6.2. 가드

```

guard: "if" assignment_expression
```

`case` 블록 안의 코드가 실행되려면 (`case`의 일부인) `guard`가 성공해야 합니다. [`if`](#if) 뒤에 표현식이 오는 형식을 취합니다.

`guard`가 있는 `case` 블록의 논리적 흐름은 다음과 같습니다:

1. `case` 블록의 패턴이 성공했는지 확인합니다. 패턴이 실패하면, `guard`는 평가되지 않고 다음 `case` 블록을 확인합니다.
2. 패턴이 성공하면, `guard`를 평가합니다.

   - `guard` 조건이 참으로 평가되면, 그 case 블록이 선택됩니다.
   - `guard` 조건이 거짓으로 평가되면, 그 case 블록은 선택되지 않습니다.
   - `guard`가 평가 중에 예외를 발생시키면, 예외는 위로 전파됩니다.

가드는 표현식이므로 부작용을 가질 수 있습니다. 가드 평가는 첫 번째 case 블록에서 마지막 case 블록까지 한 번에 하나씩 진행되어야 하며, 패턴이 모두 성공하지는 않은 case 블록은 건너뜁니다. (즉, 가드 평가는 순서대로 이루어져야 합니다.) case 블록이 선택되면 가드 평가를 중단해야 합니다.

### 8.6.3. 반박할 수 없는 case 블록

반박할 수 없는(irrefutable) case 블록은 모든 것과 매치되는 case 블록입니다. match 문은 반박할 수 없는 case 블록을 최대 하나 가질 수 있으며, 그것은 마지막에 와야 합니다.

case 블록은 가드가 없고 그 패턴이 반박할 수 없는 것이면 반박할 수 없는 것으로 간주합니다. 패턴은 그 문법만으로 항상 성공할 것임을 증명할 수 있으면 반박할 수 없는 것으로 간주합니다. 다음 패턴만 반박할 수 없습니다:

- 왼쪽이 반박할 수 없는 것인 [AS 패턴](#as-patterns)
- 반박할 수 없는 패턴을 적어도 하나 포함하는 [OR 패턴](#or-patterns)
- [캡처 패턴](#capture-patterns)
- [와일드카드 패턴](#wildcard-patterns)
- 괄호로 둘러싸인 반박할 수 없는 패턴

### 8.6.4. 패턴

참고

이 섹션에서는 표준 EBNF 이외의 문법 표기법을 사용합니다:

- 표기법 `SEP.RULE+`는 `RULE (SEP RULE)*`의 줄임 표현입니다
- 표기법 `!RULE`은 부정적 미리 보기 어서션(negative lookahead assertion)의 줄임 표현입니다

`patterns`의 최상위 문법은 다음과 같습니다:

```

patterns:       open_sequence_pattern | pattern
pattern:        as_pattern | or_pattern
closed_pattern: | literal_pattern
                | capture_pattern
                | wildcard_pattern
                | value_pattern
                | group_pattern
                | sequence_pattern
                | mapping_pattern
                | class_pattern
```

아래의 설명에는 패턴이 하는 일을 “간단히 말해” 보여주는 설명이 포함됩니다 (대부분의 설명에 영감을 준 문서를 작성한 Raymond Hettinger에게 감사드립니다). 이러한 설명은 순전히 예시를 위한 것이며 하부 구현을 반영하지 **않을 수 있습니다**. 또한, 유효한 모든 형식을 다루지는 않습니다.

#### 8.6.4.1. OR 패턴

OR 패턴은 세로 막대 `|`로 구분된 두 개 이상의 패턴입니다. 문법은 다음과 같습니다:

```

or_pattern: "|".closed_pattern+
```

마지막 서브 패턴만 [반박할 수 없는](#irrefutable-case) 것일 수 있으며, 모호함을 피하고자 각 서브 패턴은 같은 이름 집합을 연결해야 합니다.

OR 패턴은 하나가 성공할 때까지 각 서브 패턴을 차례로 대상 값과 매치합니다. 그러면 OR 패턴은 성공한 것으로 간주합니다. 그렇지 않고 서브 패턴 중 아무것도 성공하지 않으면, OR 패턴은 실패합니다.

간단히 말해, `P1 | P2 | ...`는 `P1`과의 매치를 시도하고, 실패하면 `P2`와의 매치를 시도하며, 어느 하나라도 성공하면 즉시 성공하고, 그렇지 않으면 실패합니다.

#### 8.6.4.2. AS 패턴

AS 패턴은 [`as`](#as) 키워드 왼쪽의 OR 패턴을 대상과 매치합니다. 문법은 다음과 같습니다:

```

as_pattern: or_pattern "as" capture_pattern
```

OR 패턴이 실패하면, AS 패턴도 실패합니다. 그렇지 않으면, AS 패턴은 대상을 as 키워드 오른쪽의 이름에 연결하고 성공합니다. `capture_pattern`은 `_`가 될 수 없습니다.

간단히 말해 `P as NAME`은 `P`와 매치하고, 성공하면 `NAME = <subject>`를 설정합니다.

#### 8.6.4.3. 리터럴 패턴

리터럴 패턴은 파이썬의 대부분의 [리터럴](lexical_analysis.md#literals)에 해당합니다. 문법은 다음과 같습니다:

```

literal_pattern: signed_number
                 | signed_number "+" NUMBER
                 | signed_number "-" NUMBER
                 | strings
                 | "None"
                 | "True"
                 | "False"
signed_number:   ["+" | "-"] NUMBER
```

규칙 `strings`와 토큰 `NUMBER`는 [표준 파이썬 문법](grammar.md)에 정의되어 있습니다. 삼중 따옴표로 둘러싸인 문자열이 지원됩니다. 날 문자열과 바이트 문자열이 지원됩니다. [포맷 문자열 리터럴](lexical_analysis.md#f-strings)와 [t-문자열](lexical_analysis.md#t-strings)는 지원되지 않습니다.

형식 `signed_number '+' NUMBER`와 `signed_number '-' NUMBER`는 [복소수](lexical_analysis.md#imaginary)를 표현하기 위한 것입니다; 왼쪽에는 실수가, 오른쪽에는 허수가 필요합니다. 예를 들어 `3 + 4j`.

간단히 말해, `LITERAL`은 `<subject> == LITERAL`인 경우에만 성공합니다. 싱글톤 `None`, `True` 및 `False`의 경우, [`is`](expressions.md#is) 연산자가 사용됩니다.

#### 8.6.4.4. 캡처 패턴

캡처 패턴은 대상 값을 이름에 연결합니다. 문법은 다음과 같습니다:

```

capture_pattern: !'_' NAME
```

밑줄 하나 `_`는 캡처 패턴이 아닙니다 (이것이 `!'_'`가 표현하는 것입니다). 대신 [`wildcard_pattern`](#grammar-token-python-grammar-wildcard_pattern)으로 취급됩니다.

주어진 패턴에서, 주어진 이름은 한 번만 연결될 수 있습니다. 예를 들어 `case x, x: ...`는 유효하지 않지만 `case [x] | x: ...`는 허용됩니다.

캡처 패턴은 항상 성공합니다. 연결은 [**PEP 572**](https://peps.python.org/pep-0572/)에서 대입 표현식 연산자에 대해 확립된 스코프 규칙을 따릅니다; 적용되는 [`global`](simple_stmts.md#global) 또는 [`nonlocal`](simple_stmts.md#nonlocal) 문이 없는 한 이름은 가장 가까운 둘러싸는 함수 스코프의 지역 변수가 됩니다.

간단히 말해 `NAME`은 항상 성공하며 `NAME = <subject>`를 설정합니다.

#### 8.6.4.5. 와일드카드 패턴

와일드카드 패턴은 항상 성공하며(모든 것과 매치합니다) 아무 이름도 연결하지 않습니다. 문법은 다음과 같습니다:

```

wildcard_pattern: '_'
```

`_`는 모든 패턴 안에서 [소프트 키워드](lexical_analysis.md#soft-keywords)이지만, 패턴 안에서만 그렇습니다. `match` 대상 표현식, `guard` 및 `case` 블록 안에서도 평소와 같이 식별자입니다.

간단히 말해, `_`는 항상 성공합니다.

#### 8.6.4.6. 값 패턴

값 패턴은 파이썬에서 이름이 붙은 값을 나타냅니다. 문법은 다음과 같습니다:

```

value_pattern: attr
attr:          name_or_attr "." NAME
name_or_attr:  attr | NAME
```

패턴 안의 점으로 구분된 이름은 표준 파이썬 [이름 결정 규칙](executionmodel.md#resolve-names)을 사용하여 조회됩니다. 찾은 값이 (`==` 동등 연산자를 사용하여) 대상 값과 같다고 비교되면 패턴이 성공합니다.

간단히 말해 `NAME1.NAME2`는 `<subject> == NAME1.NAME2`인 경우에만 성공합니다

참고

같은 값이 같은 match 문에 여러 번 나타나면, 인터프리터는 같은 조회를 반복하는 대신 처음 찾은 값을 캐시 해서 재사용할 수 있습니다. 이 캐시는 주어진 match 문의 주어진 실행에 엄격하게 묶여 있습니다.

#### 8.6.4.7. 그룹 패턴

그룹 패턴을 사용하면 의도한 그룹화를 강조하기 위해 패턴 주위에 괄호를 추가할 수 있습니다. 그 외에는 추가적인 문법이 없습니다. 문법은 다음과 같습니다:

```

group_pattern: "(" pattern ")"
```

간단히 말해 `(P)`는 `P`와 같은 효과를 갖습니다.

#### 8.6.4.8. 시퀀스 패턴

시퀀스 패턴은 시퀀스 요소들과 매치될 여러 서브 패턴을 포함합니다. 문법은 리스트나 튜플의 언패킹과 비슷합니다.

```

sequence_pattern:       "[" [maybe_sequence_pattern] "]"
                        | "(" [open_sequence_pattern] ")"
open_sequence_pattern:  maybe_star_pattern "," [maybe_sequence_pattern]
maybe_sequence_pattern: ",".maybe_star_pattern+ ","?
maybe_star_pattern:     star_pattern | pattern
star_pattern:           "*" (capture_pattern | wildcard_pattern)
```

시퀀스 패턴에 괄호를 사용하든 대괄호를 사용하든 차이가 없습니다 (즉 `(...)` 대 `[...]`).

참고

뒤따르는 쉼표 없이 괄호로 둘러싸인 단일 패턴(예를 들어 `(3 | 4)`)은 [그룹 패턴](#group-patterns)입니다. 반면 대괄호로 둘러싸인 단일 패턴(예를 들어 `[3 | 4]`)은 여전히 시퀀스 패턴입니다.

시퀀스 패턴에는 별표 서브 패턴이 최대 하나만 있을 수 있습니다. 별표 서브 패턴은 어떤 위치에나 올 수 있습니다. 별표 서브 패턴이 없으면, 시퀀스 패턴은 고정 길이 시퀀스 패턴입니다; 그렇지 않으면 가변 길이 시퀀스 패턴입니다.

다음은 시퀀스 패턴을 대상 값과 매치하는 논리적 흐름입니다:

1. 대상 값이 시퀀스 [[2]](#id23) 가 아니면, 시퀀스 패턴은 실패합니다.
2. 대상 값이 `str`, `bytes` 또는 `bytearray`의 인스턴스이면 시퀀스 패턴은 실패합니다.
3. 이후 단계는 시퀀스 패턴이 고정 길이인지 가변 길이인지에 따라 다릅니다.

   시퀀스 패턴이 고정 길이이면:

   1. 대상 시퀀스의 길이가 서브 패턴의 수와 같지 않으면, 시퀀스 패턴은 실패합니다
   2. 시퀀스 패턴의 서브 패턴들은 왼쪽에서 오른쪽으로 대상 시퀀스의 해당하는 항목과 매치됩니다. 서브 패턴이 실패하면 즉시 매치가 중단됩니다. 모든 서브 패턴이 해당하는 항목과의 매치에 성공하면, 시퀀스 패턴이 성공합니다.

   그렇지 않고, 시퀀스 패턴이 가변 길이이면:

   1. 대상 시퀀스의 길이가 별표가 아닌 서브 패턴의 수보다 작으면, 시퀀스 패턴은 실패합니다.
   2. 앞쪽의 별표가 아닌 서브 패턴들은 고정 길이 시퀀스와 마찬가지로 해당하는 항목과 매치됩니다.
   3. 이전 단계가 성공하면, 별표 서브 패턴은 남은 대상 항목으로 구성된 리스트와 매치됩니다. 이때 별표 서브 패턴 뒤에 오는 별표가 아닌 서브 패턴들에 해당하는 나머지 항목은 제외됩니다.
   4. 나머지 별표가 아닌 서브 패턴들은 고정 길이 시퀀스와 마찬가지로 해당하는 대상 항목과 매치됩니다.

   참고

   대상 시퀀스의 길이는 [`len()`](../builtins/functions.md#len "len")을 통해 (즉 [`__len__()`](datamodel.md#object.__len__ "object.__len__") 프로토콜을 통해) 얻습니다. 이 길이는 [값 패턴](#value-patterns)과 비슷한 방식으로 인터프리터가 캐시 할 수 있습니다.

간단히 말해 `[P1, P2, P3,` … `, P<N>]`은 다음이 모두 일어나는 경우에만 매치됩니다:

- `<subject>`가 시퀀스인지 확인합니다
- `len(subject) == <N>`
- `P1`이 `<subject>[0]`과 매치됩니다 (이 매치는 이름을 연결할 수도 있습니다)
- `P2`가 `<subject>[1]`과 매치됩니다 (이 매치는 이름을 연결할 수도 있습니다)
- … 해당하는 패턴/요소에 대해 이런 식으로 계속됩니다.

#### 8.6.4.9. 매핑 패턴

매핑 패턴은 하나 이상의 키-값 패턴을 포함합니다. 문법은 딕셔너리의 생성과 비슷합니다. 문법은 다음과 같습니다:

```

mapping_pattern:     "{" [items_pattern] "}"
items_pattern:       ",".key_value_pattern+ ","?
key_value_pattern:   (literal_pattern | value_pattern) ":" pattern
                     | double_star_pattern
double_star_pattern: "**" capture_pattern
```

매핑 패턴에는 이중 별표 패턴이 최대 하나만 있을 수 있습니다. 이중 별표 패턴은 매핑 패턴의 마지막 서브 패턴이어야 합니다.

매핑 패턴에서 중복된 키는 허용되지 않습니다. 중복된 리터럴 키는 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError")를 발생시킵니다. 그 외에 같은 값을 가진 두 키는 실행 시간에 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

다음은 매핑 패턴을 대상 값과 매치하는 논리적 흐름입니다:

1. 대상 값이 매핑 [[3]](#id24) 이 아니면, 매핑 패턴은 실패합니다.
2. 매핑 패턴에 주어진 모든 키가 대상 매핑에 있고, 각 키의 패턴이 대상 매핑의 해당하는 항목과 매치되면, 매핑 패턴이 성공합니다.
3. 매핑 패턴에서 중복된 키가 감지되면, 패턴은 유효하지 않은 것으로 간주합니다. 중복된 리터럴 값에 대해서는 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError")가 발생합니다; 또는 같은 값을 가진 이름이 붙은 키에 대해서는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

참고

키-값 쌍은 매핑 대상의 `get()` 메서드의 두 인자 형식을 사용하여 매치됩니다. 매치된 키-값 쌍은 이미 매핑에 있어야 하며, [`__missing__()`](datamodel.md#object.__missing__ "object.__missing__")이나 [`__getitem__()`](datamodel.md#object.__getitem__ "object.__getitem__")을 통해 즉석에서 만들어지지 않습니다.

간단히 말해 `{KEY1: P1, KEY2: P2, ... }`는 다음이 모두 일어나는 경우에만 매치됩니다:

- `<subject>`가 매핑인지 확인합니다
- `KEY1 in <subject>`
- `P1`이 `<subject>[KEY1]`과 매치됩니다
- … 해당하는 KEY/패턴 쌍에 대해 이런 식으로 계속됩니다.

#### 8.6.4.10. 클래스 패턴

클래스 패턴은 클래스와 그 위치 인자 및 키워드 인자(있다면)를 나타냅니다. 문법은 다음과 같습니다:

```

class_pattern:       name_or_attr "(" [pattern_arguments ","?] ")"
pattern_arguments:   positional_patterns ["," keyword_patterns]
                     | keyword_patterns
positional_patterns: ",".pattern+
keyword_patterns:    ",".keyword_pattern+
keyword_pattern:     NAME "=" pattern
```

클래스 패턴에서 같은 키워드를 반복해서는 안 됩니다.

다음은 클래스 패턴을 대상 값과 매치하는 논리적 흐름입니다:

1. `name_or_attr`이 내장 [`type`](../builtins/functions.md#type "type")의 인스턴스가 아니면, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다.
2. 대상 값이 ([`isinstance()`](../builtins/functions.md#isinstance "isinstance")를 통해 검사할 때) `name_or_attr`의 인스턴스가 아니면, 클래스 패턴은 실패합니다.
3. 패턴 인자가 없으면, 패턴이 성공합니다. 그렇지 않으면, 이후 단계는 키워드 인자 패턴이 있는지 위치 인자 패턴이 있는지에 따라 다릅니다.

   여러 내장형(아래에 지정되어 있습니다)의 경우, 대상 전체와 매치되는 하나의 위치 서브 패턴이 허용됩니다; 이러한 형에 대해서도 키워드 패턴은 다른 형과 마찬가지로 작동합니다.

   키워드 패턴만 있으면, 다음과 같이 하나씩 처리됩니다:

   1. 키워드를 대상의 어트리뷰트로 조회합니다.

      - 이것이 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError") 이외의 예외를 발생시키면, 예외는 위로 전파됩니다.
      - 이것이 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")를 발생시키면, 클래스 패턴은 실패한 것입니다.
      - 그렇지 않으면, 키워드 패턴과 연관된 서브 패턴이 대상의 어트리뷰트 값과 매치됩니다. 이것이 실패하면, 클래스 패턴은 실패합니다; 성공하면, 다음 키워드로 매치가 진행됩니다.
   2. 모든 키워드 패턴이 성공하면, 클래스 패턴이 성공합니다.

   위치 패턴이 있으면, 매치하기 전에 클래스 `name_or_attr`의 [`__match_args__`](datamodel.md#object.__match_args__ "object.__match_args__") 어트리뷰트를 사용하여 키워드 패턴으로 변환됩니다:

   1. `getattr(cls, "__match_args__", ())`와 동등한 것이 호출됩니다.

      - 이것이 예외를 발생시키면, 예외는 위로 전파됩니다.
      - 반환된 값이 튜플이 아니면, 변환은 실패하고 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.
      - `len(cls.__match_args__)`보다 많은 위치 패턴이 있으면, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.
      - 그렇지 않으면, 위치 패턴 `i`는 `__match_args__[i]`를 키워드로 사용하여 키워드 패턴으로 변환됩니다. `__match_args__[i]`는 문자열이어야 합니다; 그렇지 않으면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.
      - 중복된 키워드가 있으면, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

      더 보기

      [클래스 패턴 매칭에서 위치 인자를 사용자 정의하기](datamodel.md#class-pattern-matching)
   2. 모든 위치 패턴이 키워드 패턴으로 변환되면, 키워드 패턴만 있었던 것처럼 매치가 진행됩니다.

   다음 내장형의 경우 위치 서브 패턴의 처리가 다릅니다:

   - [`bool`](../builtins/functions.md#bool "bool")
   - [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray")
   - [`bytes`](../builtins/stdtypes.md#bytes "bytes")
   - [`dict`](../builtins/stdtypes.md#dict "dict")
   - [`float`](../builtins/functions.md#float "float")
   - [`frozendict`](../builtins/stdtypes.md#frozendict "frozendict")
   - [`frozenset`](../builtins/stdtypes.md#frozenset "frozenset")
   - [`int`](../builtins/functions.md#int "int")
   - [`list`](../builtins/stdtypes.md#list "list")
   - [`set`](../builtins/stdtypes.md#set "set")
   - [`str`](../builtins/stdtypes.md#str "str")
   - [`tuple`](../builtins/stdtypes.md#tuple "tuple")

   이러한 클래스는 하나의 위치 인자를 받아들이며, 거기에 있는 패턴은 어트리뷰트가 아니라 객체 전체와 매치됩니다. 예를 들어 `int(0|1)`은 값 `0`과 매치되지만, 값 `0.0`과는 매치되지 않습니다.

간단히 말해 `CLS(P1, attr=P2)`는 다음이 일어나는 경우에만 매치됩니다:

- `isinstance(<subject>, CLS)`
- `CLS.__match_args__`를 사용하여 `P1`을 키워드 패턴으로 변환합니다
- 각 키워드 인자 `attr=P2`에 대해:

  - `hasattr(<subject>, "attr")`
  - `P2`가 `<subject>.attr`과 매치됩니다
- … 해당하는 키워드 인자/패턴 쌍에 대해 이런 식으로 계속됩니다.

더 보기

- [**PEP 634**](https://peps.python.org/pep-0634/) – 구조적 패턴 매칭: 명세
- [**PEP 636**](https://peps.python.org/pep-0636/) – 구조적 패턴 매칭: 자습서

## 8.7. 함수 정의

함수 정의는 사용자 정의 함수 객체 ([표준형 계층](datamodel.md#types) 섹션을 보세요) 를 정의합니다:

```

funcdef:                   [decorators] "def" funcname [type_params] "(" [parameter_list] ")"
                           ["->" expression] ":" suite
decorators:                decorator+
decorator:                 "@" assignment_expression NEWLINE
parameter_list:            defparameter ("," defparameter)* "," "/" ["," [parameter_list_no_posonly]]
                             | parameter_list_no_posonly
parameter_list_no_posonly: defparameter ("," defparameter)* ["," [parameter_list_starargs]]
                           | parameter_list_starargs
parameter_list_starargs:   "*" star_parameter ("," defparameter)* ["," [parameter_star_kwargs]]
                           | "*" ("," defparameter)+ ["," [parameter_star_kwargs]]
                           | parameter_star_kwargs
parameter_star_kwargs:     "**" parameter [","]
parameter:                 identifier [":" expression]
star_parameter:            identifier [":" ["*"] expression]
defparameter:              parameter ["=" expression]
funcname:                  identifier
```

함수 정의는 실행할 수 있는 문장입니다. 실행하면 현재 지역 이름 공간의 함수 이름을 함수 객체 (함수의 실행 가능한 코드를 둘러싼 래퍼(wrapper)). 이 함수 객체는 현재의 이름 공간에 대한 참조를 포함하는데, 함수가 호출될 때 전역 이름 공간으로 사용됩니다.

함수 정의는 함수의 바디를 실행하지 않습니다. 함수가 호출될 때 실행됩니다. [[4]](#id25)

함수 정의는 하나나 그 이상의 [데코레이터](../glossary.md#term-decorator) 표현식으로 감싸질 수 있습니다. 데코레이터 표현식은 함수가 정의될 때, 함수 정의를 포함하는 스코프에서 값을 구합니다. 그 결과는 콜러블이어야 하는데, 함수 객체만을 인자로 사용해서 호출됩니다. 반환 값이 함수 객체 대신 함수의 이름에 연결됩니다. 여러 개의 데코레이터는 중첩되는 방식으로 적용됩니다. 예를 들어, 다음과 같은 코드

```python
@f1(arg)
@f2
def func(): pass
```

는 대략 다음과 동등합니다

```python
def func(): pass
func = f1(arg)(f2(func))
```

원래의 함수가 임시로 이름 `func` 에 연결되지 않는다는 점만 다릅니다.

버전 3.9에서 변경: 함수는 모든 유효한 [`assignment_expression`](expressions.md#grammar-token-python-grammar-assignment_expression)으로 데코레이트 될 수 있습니다. 이전에는, 문법이 훨씬 더 제한적이었습니다; 자세한 내용은 [**PEP 614**](https://peps.python.org/pep-0614/)를 참조하세요.

함수 이름과 매개변수 목록의 여는 괄호 사이에 [형 매개변수](#type-params)의 목록을 대괄호로 둘러싸서 제공할 수 있습니다. 이는 정적 형 검사기에 함수가 제네릭임을 나타냅니다. 실행 시간에, 형 매개변수는 함수의 [`__type_params__`](datamodel.md#function.__type_params__ "function.__type_params__") 어트리뷰트에서 꺼낼 수 있습니다. 자세한 내용은 [제네릭 함수](#generic-functions)를 참조하세요.

버전 3.12에서 변경: 형 매개변수 목록은 파이썬 3.12에서 새로 추가되었습니다.

하나나 그 이상의 [매개변수](../glossary.md#term-parameter) 들이 *parameter* `=` *expression* 형태를 가질 때, 함수가 “기본 매개변수 값”을 갖는다고 말합니다. 기본값이 있는 매개변수의 경우, 호출할 때 대응하는 [인자](../glossary.md#term-argument) 를 생략할 수 있고, 그럴 때 매개변수의 기본값이 적용됩니다. 만약 매개변수가 기본값을 가지면, “`*`” 까지 그 뒤를 따르는 모든 매개변수도 기본값을 가져야 합니다 — 이것은 문법 규칙에서 표현되지 않는 문법적 제약입니다.

**기본 매개변수 값은 함수 정의가 실행될 때 왼쪽에서 오른쪽으로 평가됩니다.** 이는 표현식이 함수가 정의될 때 한 번 평가되고, 각 호출에 대해 같은 “미리 계산된” 값이 사용된다는 뜻입니다. 기본 매개변수 값이 리스트나 딕셔너리와 같은 가변 객체일 때 이를 이해하는 것이 특히 중요합니다: 함수가 객체를 수정하면 (예를 들어 리스트에 항목을 추가함으로써), 기본 매개변수 값이 사실상 수정됩니다. 이것은 일반적으로 의도한 바가 아닙니다. 이를 피하는 방법은 `None`을 기본값으로 사용하고, 함수의 본문에서 명시적으로 검사하는 것입니다, 예를 들어:

```python
def whats_on_the_telly(penguin=None):
    if penguin is None:
        penguin = []
    penguin.append("property of the zoo")
    return penguin
```

함수 호출의 의미는 섹션 [호출](expressions.md#calls)에 더 자세히 설명되어 있습니다. 함수 호출은 항상 매개변수 목록에 언급된 모든 매개변수에 위치 인자, 키워드 인자 또는 기본값으로부터 값을 대입합니다. “`*identifier`” 형식이 있으면, 초과한 위치 매개변수를 받는 튜플로 초기화되며, 기본값은 빈 튜플입니다. “`**identifier`” 형식이 있으면, 초과한 키워드 인자를 받는 새로운 순서 있는 매핑으로 초기화되며, 기본값은 같은 형의 새로운 빈 매핑입니다. “`*`”나 “`*identifier`” 뒤에 오는 매개변수는 키워드 전용 매개변수이며 키워드 인자로만 전달될 수 있습니다. “`/`” 앞에 오는 매개변수는 위치 전용 매개변수이며 위치 인자로만 전달될 수 있습니다.

버전 3.8에서 변경: `/` 함수 매개변수 문법을 사용하여 위치 전용 매개변수를 나타낼 수 있습니다. 자세한 내용은 [**PEP 570**](https://peps.python.org/pep-0570/)을 참조하세요.

매개변수는 매개변수 이름 뒤에 오는 “`: expression`” 형식의 [어노테이션](../glossary.md#term-function-annotation)을 가질 수 있습니다. 모든 매개변수는 어노테이션을 가질 수 있으며, `*identifier`나 `**identifier` 형식의 매개변수도 마찬가지입니다. (특별한 경우로, `*identifier` 형식의 매개변수는 “`: *expression`” 어노테이션을 가질 수 있습니다.) 함수는 매개변수 목록 뒤에 “`-> expression`” 형식의 “반환” 어노테이션을 가질 수 있습니다. 이러한 어노테이션은 임의의 유효한 파이썬 표현식일 수 있습니다. 어노테이션의 존재는 함수의 의미를 변경하지 않습니다. 어노테이션에 대한 자세한 정보는 [어노테이션](#annotations)를 참조하세요.

버전 3.11에서 변경: “`*identifier`” 형식의 매개변수는 “`: *expression`” 어노테이션을 가질 수 있습니다. [**PEP 646**](https://peps.python.org/pep-0646/)을 참조하세요.

표현식에서 즉시 사용하기 위해, 이름 없는 함수(이름에 연결되지 않은 함수)를 만드는 것도 가능합니다. 이것은 람다 표현식을 사용하는데, [람다(Lambdas)](expressions.md#lambda) 섹션에서 설명합니다. 람다 표현식은 단순화된 함수 정의를 위한 줄임 표현에 지나지 않는다는 것에 주의하세요; “[`def`](#def)” 문장에서 정의된 함수는 람다 표현식으로 정의된 함수처럼 전달되거나 다른 이름에 대입될 수 있습니다. 여러 개의 문장을 실행하는 것과 어노테이션을 허락하기 때문에, “`def`” 형태가 사실 더 강력합니다.

**프로그래머 유의 사항:** 함수는 퍼스트 클래스(first-class) 객체다. 함수 정의 안에서 실행되는 “`def`” 문은 돌려주거나 전달할 수 있는 지역 함수를 정의합니다. 중첩된 함수에서 사용되는 자유 변수들은 그 def 를 포함하는 함수의 지역 변수들을 액세스할 수 있습니다. 더 자세한 내용은 [이름과 연결(binding)](executionmodel.md#naming) 섹션을 보세요.

더 보기

**[PEP 3107](https://peps.python.org/pep-3107/) - 함수 어노테이션**
  함수 어노테이션의 최초 규격.

**[PEP 484](https://peps.python.org/pep-0484/) - 형 힌트**
  어노테이션에 대한 표준 의미 정의: 형 힌트.

**[PEP 526](https://peps.python.org/pep-0526/) - 변수 어노테이션 문법**
  클래스 변수와 인스턴스 변수를 포함한 변수 선언에 형 힌트를 지정할 수 있는 기능.

**[PEP 563](https://peps.python.org/pep-0563/) - 어노테이션의 지연된 평가**
  즉시 평가하는 대신 실행시간에 어노테이션을 문자열 형식으로 보존하여 어노테이션 내에서의 전방 참조를 지원합니다.

**[PEP 318](https://peps.python.org/pep-0318/) - 함수와 메서드를 위한 데코레이터**
  함수와 메서드 데코레이터가 도입되었습니다. 클래스 데코레이터는 [**PEP 3129**](https://peps.python.org/pep-3129/)에서 도입되었습니다.

## 8.8. 클래스 정의

클래스 정의는 클래스 객체([표준형 계층](datamodel.md#types) 섹션을 보세요)를 정의합니다:

```

classdef:    [decorators] "class" classname [type_params] [inheritance] ":" suite
inheritance: "(" [argument_list] ")"
classname:   identifier
```

클래스 정의는 실행 가능한 문장입니다. 계승(inheritance) 목록은 보통 베이스 클래스들의 목록을 제공하는데 (더 고급 사용에 대해서는 [메타 클래스](datamodel.md#metaclasses) 를 보세요), 목록의 각 항목은 값을 구할 때 서브 클래싱을 허락하는 클래스 객체가 되어야 합니다. 계승 목록이 없는 클래스는, 기본적으로, 베이스 클래스 [`object`](../builtins/functions.md#object "object") 를 계승합니다; 그래서

```python
class Foo:
    pass
```

는 다음과 동등합니다

```python
class Foo(object):
    pass
```

하나 이상의 베이스 클래스가 있을 수 있습니다; 자세한 정보는 아래의 [다중 상속](#multiple-inheritance)를 참조하세요.

클래스의 스위트는 새로 만들어진 지역 이름 공간과 원래의 전역 이름 공간을 사용하는 새 실행 프레임 ([이름과 연결(binding)](executionmodel.md#naming) 을 보세요)에서 실행됩니다. (보통, 스위트는 대부분 함수 정의들을 포함합니다.) 클래스의 스위트가 실행을 마치면, 실행 프레임은 파기하지만, 그것의 지역 이름 공간은 보존합니다. [[5]](#id26) 그런 다음, 계승 목록을 베이스 클래스들로, 보존된 지역 이름 공간을 어트리뷰트 딕셔너리로 사용해서 새 클래스 객체를 만듭니다. 클래스의 이름은 원래의 지역 이름 공간에서 이 클래스 객체와 연결됩니다.

클래스 본문에서 어트리뷰트가 정의된 순서는 새 클래스의 [`__dict__`](datamodel.md#type.__dict__ "type.__dict__")에 보존됩니다. 이것은 클래스가 만들어진 직후에만, 그리고 정의 문법을 사용하여 정의된 클래스에 대해서만 신뢰할 수 있음에 유의하십시오.

클래스 생성은 [메타 클래스](datamodel.md#metaclasses) 를 사용해서 심하게 커스터마이즈할 수 있습니다.

클래스 역시 함수를 데코레이팅할 때처럼 테코레이트할 수 있습니다,

```python
@f1(arg)
@f2
class Foo: pass
```

는 대략 다음과 동등합니다

```python
class Foo: pass
Foo = f1(arg)(f2(Foo))
```

데코레이터 표현식의 값을 구하는 규칙은 함수 데코레이터와 같습니다. 그런 다음 그 결과가 클래스 이름에 연결됩니다.

버전 3.9에서 변경: 클래스는 모든 유효한 [`assignment_expression`](expressions.md#grammar-token-python-grammar-assignment_expression)으로 데코레이트 될 수 있습니다. 이전에는, 문법이 훨씬 더 제한적이었습니다; 자세한 내용은 [**PEP 614**](https://peps.python.org/pep-0614/)를 참조하세요.

클래스 이름 바로 뒤에 [형 매개변수](#type-params)의 목록을 대괄호로 둘러싸서 제공할 수 있습니다. 이는 정적 형 검사기에 클래스가 제네릭임을 나타냅니다. 실행 시간에, 형 매개변수는 클래스의 [`__type_params__`](datamodel.md#type.__type_params__ "type.__type_params__") 어트리뷰트에서 꺼낼 수 있습니다. 자세한 내용은 [제네릭 클래스](#generic-classes)를 참조하세요.

버전 3.12에서 변경: 형 매개변수 목록은 파이썬 3.12에서 새로 추가되었습니다.

**프로그래머 유의 사항:** 클래스 정의에서 정의되는 변수들은 클래스 어트리뷰트입니다; 이것들은 인스턴스 간에 공유됩니다. 인스턴스 어트리뷰트는 메서드에서 `self.name = value` 로 설정될 수 있습니다. 클래스와 인스턴스 어트리뷰트 모두 “`self.name`” 표기법으로 액세스할 수 있고, 이런 식으로 액세스할 때 인스턴스 어트리뷰트는 같은 이름의 클래스 어트리뷰트를 가립니다. 클래스 어트리뷰트는 인스턴스 어트리뷰트의 기본값으로 사용될 수 있지만, 가변 값을 사용하는 것은 예상하지 않은 결과를 줄 수 있습니다. [디스크립터](datamodel.md#descriptors) 를 다른 구현 상세를 갖는 인스턴스 변수를 만드는데 사용할 수 있습니다.

더 보기

**[PEP 3115](https://peps.python.org/pep-3115/) - 파이썬 3000의 메타 클래스**
  메타 클래스 선언을 현재 문법으로 변경하고, 메타 클래스가 있는 클래스를 구성하는 방법의 의미를 변경하는 제안.

**[PEP 3129](https://peps.python.org/pep-3129/) - 클래스 데코레이터**
  클래스 데코레이터를 추가하는 제안. 함수와 메서드 데코레이터는 [**PEP 318**](https://peps.python.org/pep-0318/)에서 도입되었습니다.

### 8.8.1. 다중 상속

파이썬 클래스는 여러 베이스 클래스를 가질 수 있으며, 이 기법을 *다중 상속*이라고 합니다. 베이스 클래스는 클래스 정의에서 클래스 이름 뒤의 괄호 안에 쉼표로 구분하여 나열함으로써 지정합니다. 예를 들어, 다음 클래스 정의는:

```pycon
>>> class A: pass
>>> class B: pass
>>> class C(A, B): pass
```

클래스 `A`와 `B`에서 상속하는 클래스 `C`를 정의합니다.

[메서드 결정 순서](../glossary.md#term-method-resolution-order)(MRO)는 클래스에서 어트리뷰트를 조회할 때 베이스 클래스를 검색하는 순서입니다. 파이썬이 클래스의 MRO를 결정하는 방법에 대한 설명은 [파이썬 2.3 메서드 결정 순서](../howto/mro.md#python-2-3-mro)를 참조하세요.

다중 상속이 항상 허용되는 것은 아닙니다. 베이스 중 하나가 서브 클래싱을 허용하지 않거나, 일관된 MRO를 만들 수 없거나, 유효한 메타 클래스를 결정할 수 없거나, 인스턴스 레이아웃 충돌이 있으면 다중 상속으로 클래스를 정의하려고 할 때 에러가 발생합니다. 이들 각각에 대해 차례로 논의하겠습니다.

첫째, 모든 베이스 클래스가 서브 클래싱을 허용해야 합니다. 대부분의 클래스는 서브 클래싱을 허용하지만, [`bool`](../builtins/functions.md#bool "bool")과 같은 일부 내장 클래스는 허용하지 않습니다:

```pycon
>>> class SubBool(bool):  # TypeError
...    pass
Traceback (most recent call last):
   ...
TypeError: type 'bool' is not an acceptable base type
```

클래스의 결정된 MRO에서, 클래스의 베이스들은 클래스의 베이스 목록에 지정된 순서대로 나타납니다. 또한, MRO는 항상 자식 클래스를 그 베이스들보다 먼저 나열합니다. 제공된 베이스 목록으로부터 이 규칙을 만족하는 일관된 MRO를 결정할 수 없으면 클래스 정의는 실패합니다:

```pycon
>>> class Base: pass
>>> class Child(Base): pass
>>> class Grandchild(Base, Child): pass  # TypeError
Traceback (most recent call last):
   ...
TypeError: Cannot create a consistent method resolution order (MRO) for bases Base, Child
```

`Grandchild`의 MRO에서, `Base`는 베이스 클래스 목록에서 첫 번째이므로 `Child`보다 먼저 나타나야 하지만, `Child`의 부모이므로 `Child`보다 뒤에 나타나기도 해야 합니다. 이것은 모순이므로, 이 클래스는 정의할 수 없습니다.

일부 베이스가 사용자 정의 [메타 클래스](../glossary.md#term-metaclass)를 가지면, 결과 클래스의 메타 클래스는 베이스들의 메타 클래스와 자식 클래스에 명시적으로 지정된 메타 클래스 중에서 선택됩니다. 다른 모든 후보 메타 클래스의 서브 클래스인 메타 클래스여야 합니다. 후보 중에 그러한 메타 클래스가 없으면, [적절한 메타 클래스 선택하기](datamodel.md#metaclass-determination)에서 설명한 대로 클래스를 만들 수 없습니다.

마지막으로, 베이스들의 인스턴스 레이아웃이 호환되어야 합니다. 이는 클래스의 *견고한 베이스(solid base)*를 계산할 수 있어야 한다는 뜻입니다. 정확히 어떤 클래스가 견고한 베이스인지는 파이썬 구현에 따라 다릅니다.

CPython에서, 클래스는 비어 있지 않은 [`__slots__`](datamodel.md#object.__slots__ "object.__slots__") 정의를 가지면 견고한 베이스입니다. C로 정의된 클래스도 전부는 아니지만 다수가 견고한 베이스이며, ([`int`](../builtins/functions.md#int "int")나 [`BaseException`](../builtins/exceptions.md#BaseException "BaseException") 같은) 대부분의 내장 클래스를 포함하지만 대부분의 구상 [`Exception`](../builtins/exceptions.md#Exception "Exception") 클래스는 제외됩니다. 일반적으로, C 클래스는 하부 구조체의 크기가 베이스 클래스와 다르면 견고한 베이스입니다.

모든 클래스에는 견고한 베이스가 있습니다. 베이스 클래스인 [`object`](../builtins/functions.md#object "object")는 자기 자신이 견고한 베이스입니다. 단일 베이스가 있으면, 자식 클래스의 견고한 베이스는 그 클래스가 견고한 베이스인 경우 그 클래스이고, 그렇지 않으면 베이스 클래스의 견고한 베이스입니다. 여러 베이스가 있으면, 먼저 각 베이스 클래스의 견고한 베이스를 찾아 후보 견고한 베이스의 목록을 만듭니다. 다른 모든 것의 서브 클래스인 유일한 견고한 베이스가 있으면, 그 클래스가 견고한 베이스입니다. 그렇지 않으면, 클래스 생성은 실패합니다.

예:

```pycon
>>> class Solid1:
...    __slots__ = ("solid1",)
>>>
>>> class Solid2:
...    __slots__ = ("solid2",)
>>>
>>> class SolidChild(Solid1):
...    __slots__ = ("solid_child",)
>>>
>>> class C1:  # solid base is `object`
...    pass
>>>
>>> # OK: solid bases are `Solid1` and `object`, and `Solid1` is a subclass of `object`.
>>> class C2(Solid1, C1):  # solid base is `Solid1`
...    pass
>>>
>>> # OK: solid bases are `SolidChild` and `Solid1`, and `SolidChild` is a subclass of `Solid1`.
>>> class C3(SolidChild, Solid1):  # solid base is `SolidChild`
...    pass
>>>
>>> # Error: solid bases are `Solid1` and `Solid2`, but neither is a subclass of the other.
>>> class C4(Solid1, Solid2):  # error: no single solid base
...    pass
Traceback (most recent call last):
  ...
TypeError: multiple bases have instance lay-out conflict
```

## 8.9. 코루틴

버전 3.5에 추가.

### 8.9.1. 코루틴 함수 정의

```

async_funcdef: [decorators] "async" "def" funcname "(" [parameter_list] ")"
               ["->" expression] ":" suite
```

파이썬 코루틴의 실행은 여러 지점에서 일시 중지되고 재개될 수 있습니다 ([코루틴](../glossary.md#term-coroutine)을 참조하세요). [`await`](expressions.md#await) 표현식, [`async for`](#async-for) 및 [`async with`](#async-with)는 코루틴 함수의 본문에서만 사용할 수 있습니다.

`async def` 문법으로 정의된 함수는 항상 코루틴 함수인데, `await` 나 `async` 키워드를 포함하지 않는 경우도 그렇습니다.

코루틴 함수의 바디 안에서 `yield from` 표현식을 사용하는 것은 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError") 입니다.

코루틴 함수의 예:

```python
async def func(param1, param2):
    do_stuff()
    await some_coroutine()
```

버전 3.7에서 변경: `await`와 `async`는 이제 키워드입니다; 이전에는 코루틴 함수의 본문 안에서만 키워드로 취급되었습니다.

### 8.9.2. `async for` 문

```

async_for_stmt: "async" for_stmt
```

[비동기 이터러블](../glossary.md#term-asynchronous-iterable) 은 [비동기 이터레이터](../glossary.md#term-asynchronous-iterator) 를 직접 반환하는 `__aiter__` 메서드를 제공하고, 비동기 이터레이터는 자신의 `__anext__` 메서드에서 비동기 코드를 호출할 수 있습니다.

`async for` 문은 비동기 이터러블에 대한 편리한 이터레이션을 허락합니다.

다음과 같은 코드는:

```python
async for TARGET in ITER:
    SUITE
else:
    SUITE2
```

의미상으로 다음과 동등합니다:

```python
iter = (ITER).__aiter__()
running = True

while running:
    try:
        TARGET = await iter.__anext__()
    except StopAsyncIteration:
        running = False
    else:
        SUITE
else:
    SUITE2
```

다만 [`__aiter__()`](datamodel.md#object.__aiter__ "object.__aiter__")와 [`__anext__()`](datamodel.md#object.__anext__ "object.__anext__")에는 묵시적인 [특수 메서드 조회](datamodel.md#special-lookup)가 사용됩니다.

코루틴 함수의 바디 밖에서 `async for` 문을 사용하는 것은 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError") 입니다.

### 8.9.3. `async with` 문

```

async_with_stmt: "async" with_stmt
```

[비동기 컨텍스트 관리자](../glossary.md#term-asynchronous-context-manager) 는 *enter* 와 *exit* 메서드에서 실행을 일시 중지할 수 있는 [컨텍스트 관리자](../glossary.md#term-context-manager) 입니다.

다음과 같은 코드는:

```python
async with EXPRESSION as TARGET:
    SUITE
```

의미상으로 다음과 동등합니다:

```python
manager = (EXPRESSION)
aenter = manager.__aenter__
aexit = manager.__aexit__
value = await aenter()
hit_except = False

try:
    TARGET = value
    SUITE
except:
    hit_except = True
    if not await aexit(*sys.exc_info()):
        raise
finally:
    if not hit_except:
        await aexit(None, None, None)
```

다만 [`__aenter__()`](datamodel.md#object.__aenter__ "object.__aenter__")와 [`__aexit__()`](datamodel.md#object.__aexit__ "object.__aexit__")에는 묵시적인 [특수 메서드 조회](datamodel.md#special-lookup)가 사용됩니다.

코루틴 함수의 바디 밖에서 `async with` 문을 사용하는 것은 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError") 입니다.

더 보기

**[PEP 492](https://peps.python.org/pep-0492/) - async 와 await 문법을 사용하는 코루틴**
  코루틴을 파이썬에서 적절한 독립적인 개념으로 만들고, 문법 지원을 추가한 제안.

## 8.10. 형 매개변수 목록

버전 3.12에 추가.

버전 3.13에서 변경: 기본값에 대한 지원이 추가되었습니다 ([**PEP 696**](https://peps.python.org/pep-0696/)을 참조하세요).

```

type_params:  "[" type_param ("," type_param)* "]"
type_param:   typevar | typevartuple | paramspec
typevar:      identifier (":" expression)? ("=" expression)?
typevartuple: "*" identifier ("=" expression)?
paramspec:    "**" identifier ("=" expression)?
```

[함수](#def)([코루틴](#async-def)을 포함합니다), [클래스](#class) 및 [형 에일리어스](simple_stmts.md#type)는 형 매개변수 목록을 포함할 수 있습니다:

```python
def max[T](args: list[T]) -> T:
    ...

async def amax[T](args: list[T]) -> T:
    ...

class Bag[T]:
    def __iter__(self) -> Iterator[T]:
        ...

    def add(self, arg: T) -> None:
        ...

type ListOrSet[T] = list[T] | set[T]
```

의미상으로, 이는 함수, 클래스 또는 형 에일리어스가 형 변수에 대해 제네릭임을 나타냅니다. 이 정보는 주로 정적 형 검사기에서 사용하며, 실행 시간에 제네릭 객체는 제네릭이 아닌 객체와 매우 비슷하게 동작합니다.

형 매개변수는 함수, 클래스 또는 형 에일리어스의 이름 바로 뒤에 대괄호(`[]`)로 선언됩니다. 형 매개변수는 제네릭 객체의 스코프 안에서는 액세스할 수 있지만, 다른 곳에서는 그렇지 않습니다. 따라서, `def func[T](): pass` 선언 후에, 이름 `T`는 모듈 스코프에서 사용할 수 없습니다. 아래에서 제네릭 객체의 의미를 더 정확하게 설명합니다. 형 매개변수의 스코프는 제네릭 객체의 생성을 감싸는 특별한 함수(기술적으로는 [어노테이션 스코프](executionmodel.md#annotation-scopes))로 모형화됩니다.

제네릭 함수, 클래스 및 형 에일리어스에는 형 매개변수를 나열하는 [`__type_params__`](../builtins/stdtypes.md#definition.__type_params__ "definition.__type_params__") 어트리뷰트가 있습니다.

형 매개변수에는 세 가지 종류가 있습니다:

- [`typing.TypeVar`](../library/typing.md#typing.TypeVar "typing.TypeVar"), 평범한 이름(예를 들어 `T`)으로 도입됩니다. 의미상으로, 형 검사기에 하나의 형을 나타냅니다.
- [`typing.TypeVarTuple`](../library/typing.md#typing.TypeVarTuple "typing.TypeVarTuple"), 별표 하나가 앞에 붙은 이름(예를 들어 `*Ts`)으로 도입됩니다. 의미상으로, 임의 개수의 형으로 이루어진 튜플을 나타냅니다.
- [`typing.ParamSpec`](../library/typing.md#typing.ParamSpec "typing.ParamSpec"), 별표 두 개가 앞에 붙은 이름(예를 들어 `**P`)으로 도입됩니다. 의미상으로, 콜러블의 매개변수들을 나타냅니다.

[`typing.TypeVar`](../library/typing.md#typing.TypeVar "typing.TypeVar") 선언은 콜론(`:`) 뒤에 표현식을 붙여 *한계(bounds)*와 *제약(constraints)*을 정의할 수 있습니다. 콜론 뒤의 단일 표현식은 한계를 나타냅니다 (예를 들어 `T: int`). 의미상으로, 이는 `typing.TypeVar`가 이 한계의 서브 형인 형만 나타낼 수 있다는 뜻입니다. 콜론 뒤의 괄호로 둘러싸인 표현식의 튜플은 제약의 집합을 나타냅니다 (예를 들어 `T: (str, bytes)`). 튜플의 각 멤버는 형이어야 합니다 (다시 말하지만, 이는 실행 시간에 강제되지 않습니다). 제약된 형 변수는 제약 목록에 있는 형 중 하나만 취할 수 있습니다.

형 매개변수 목록 문법을 사용하여 선언된 `typing.TypeVar`의 경우, 한계와 제약은 제네릭 객체가 만들어질 때 평가되지 않고, 어트리뷰트 `__bound__`와 `__constraints__`를 통해 값에 명시적으로 액세스할 때만 평가됩니다. 이를 위해, 한계나 제약은 별도의 [어노테이션 스코프](executionmodel.md#annotation-scopes)에서 평가됩니다.

[`typing.TypeVarTuple`](../library/typing.md#typing.TypeVarTuple "typing.TypeVarTuple")과 [`typing.ParamSpec`](../library/typing.md#typing.ParamSpec "typing.ParamSpec")은 한계나 제약을 가질 수 없습니다.

세 종류의 형 매개변수는 모두 *기본값*도 가질 수 있으며, 형 매개변수가 명시적으로 제공되지 않을 때 사용됩니다. 등호 하나(`=`)와 그 뒤에 오는 표현식을 덧붙여 추가합니다. 형 변수의 한계나 제약과 마찬가지로, 기본값은 객체가 만들어질 때 평가되지 않고, 형 매개변수의 `__default__` 어트리뷰트에 액세스할 때만 평가됩니다. 이를 위해, 기본값은 별도의 [어노테이션 스코프](executionmodel.md#annotation-scopes)에서 평가됩니다. 형 매개변수에 기본값이 지정되지 않으면, `__default__` 어트리뷰트는 특별한 센티널 객체 [`typing.NoDefault`](../library/typing.md#typing.NoDefault "typing.NoDefault")로 설정됩니다.

다음 예제는 허용되는 형 매개변수 선언 전부를 보여줍니다:

```python
def overly_generic[
   SimpleTypeVar,
   TypeVarWithBound: int,
   TypeVarWithConstraints: (str, bytes),
   TypeVarWithDefault = int,
   *SimpleTypeVarTuple = (int, float),
   **SimpleParamSpec = (str, bytearray),
](
   a: SimpleTypeVar,
   b: TypeVarWithDefault,
   c: TypeVarWithBound,
   d: Callable[SimpleParamSpec, TypeVarWithConstraints],
   *e: SimpleTypeVarTuple,
): ...
```

### 8.10.1. 제네릭 함수

제네릭 함수는 다음과 같이 선언됩니다:

```python
def func[T](arg: T): ...
```

이 문법은 다음과 동등합니다:

```python
annotation-def TYPE_PARAMS_OF_func():
    T = typing.TypeVar("T")
    def func(arg: T): ...
    func.__type_params__ = (T,)
    return func
func = TYPE_PARAMS_OF_func()
```

여기서 `annotation-def`는 [어노테이션 스코프](executionmodel.md#annotation-scopes)를 나타내며, 실행 시간에 실제로 어떤 이름에도 연결되지 않습니다. (이 변환에서는 한 가지를 더 자유롭게 표현했습니다: 이 문법은 [`typing`](../library/typing.md#module-typing "typing: Support for type hints (see :pep:`484`).") 모듈에 대한 어트리뷰트 액세스를 거치지 않고, [`typing.TypeVar`](../library/typing.md#typing.TypeVar "typing.TypeVar")의 인스턴스를 직접 만듭니다.)

제네릭 함수의 어노테이션은 형 매개변수를 선언하는 데 사용되는 어노테이션 스코프 안에서 평가되지만, 함수의 기본값과 데코레이터는 그렇지 않습니다.

다음 예제는 이러한 경우와 추가적인 종류의 형 매개변수에 대한 스코프 규칙을 보여줍니다:

```python
@decorator
def func[T: int, *Ts, **P](*args: *Ts, arg: Callable[P, T] = some_default):
    ...
```

[`TypeVar`](../library/typing.md#typing.TypeVar "typing.TypeVar") 한계의 [지연 평가](executionmodel.md#lazy-evaluation)를 제외하면, 이는 다음과 동등합니다:

```python
DEFAULT_OF_arg = some_default

annotation-def TYPE_PARAMS_OF_func():

    annotation-def BOUND_OF_T():
        return int
    # In reality, BOUND_OF_T() is evaluated only on demand.
    T = typing.TypeVar("T", bound=BOUND_OF_T())

    Ts = typing.TypeVarTuple("Ts")
    P = typing.ParamSpec("P")

    def func(*args: *Ts, arg: Callable[P, T] = DEFAULT_OF_arg):
        ...

    func.__type_params__ = (T, Ts, P)
    return func
func = decorator(TYPE_PARAMS_OF_func())
```

`DEFAULT_OF_arg`와 같은 대문자 이름은 실행 시간에 실제로 연결되지 않습니다.

### 8.10.2. 제네릭 클래스

제네릭 클래스는 다음과 같이 선언됩니다:

```python
class Bag[T]: ...
```

이 문법은 다음과 동등합니다:

```python
annotation-def TYPE_PARAMS_OF_Bag():
    T = typing.TypeVar("T")
    class Bag(typing.Generic[T]):
        __type_params__ = (T,)
        ...
    return Bag
Bag = TYPE_PARAMS_OF_Bag()
```

여기서도 (실제 키워드가 아닌) `annotation-def`는 [어노테이션 스코프](executionmodel.md#annotation-scopes)를 나타내며, 이름 `TYPE_PARAMS_OF_Bag`은 실행 시간에 실제로 연결되지 않습니다.

제네릭 클래스는 묵시적으로 [`typing.Generic`](../library/typing.md#typing.Generic "typing.Generic")에서 상속합니다. 제네릭 클래스의 베이스 클래스와 키워드 인자는 형 매개변수를 위한 형 스코프 안에서 평가되고, 데코레이터는 그 스코프 바깥에서 평가됩니다. 이는 다음 예제에서 보여줍니다:

```python
@decorator
class Bag[T](Base[T], arg=T): ...
```

이것은 다음과 동등합니다:

```python
annotation-def TYPE_PARAMS_OF_Bag():
    T = typing.TypeVar("T")
    class Bag(Base[T], typing.Generic[T], arg=T):
        __type_params__ = (T,)
        ...
    return Bag
Bag = decorator(TYPE_PARAMS_OF_Bag())
```

### 8.10.3. 제네릭 형 에일리어스

[`type`](simple_stmts.md#type) 문을 사용하여 제네릭 형 에일리어스를 만들 수도 있습니다:

```python
type ListOrSet[T] = list[T] | set[T]
```

값의 [지연 평가](executionmodel.md#lazy-evaluation)를 제외하면, 이는 다음과 동등합니다:

```python
annotation-def TYPE_PARAMS_OF_ListOrSet():
    T = typing.TypeVar("T")

    annotation-def VALUE_OF_ListOrSet():
        return list[T] | set[T]
    # In reality, the value is lazily evaluated
    return typing.TypeAliasType("ListOrSet", VALUE_OF_ListOrSet(), type_params=(T,))
ListOrSet = TYPE_PARAMS_OF_ListOrSet()
```

여기서, (실제 키워드가 아닌) `annotation-def`는 [어노테이션 스코프](executionmodel.md#annotation-scopes)를 나타냅니다. `TYPE_PARAMS_OF_ListOrSet`과 같은 대문자 이름은 실행 시간에 실제로 연결되지 않습니다.

## 8.11. 어노테이션

버전 3.14에서 변경: 이제 어노테이션은 기본적으로 지연 평가됩니다.

변수와 함수 매개변수는 [어노테이션](../glossary.md#term-annotation)을 가질 수 있으며, 이름 뒤에 콜론을 추가하고 그 뒤에 표현식을 붙여 만듭니다:

```python
x: annotation = 1
def f(param: annotation): ...
```

함수는 화살표 뒤에 오는 반환 어노테이션도 가질 수 있습니다:

```python
def f() -> annotation: ...
```

어노테이션은 관례적으로 [형 힌트](../glossary.md#term-type-hint)에 사용되지만, 언어가 이를 강제하지는 않으며, 일반적으로 어노테이션은 임의의 표현식을 포함할 수 있습니다. 어노테이션을 인트로스펙트 하고 사용하는 메커니즘(가령 [`dataclasses`](../library/dataclasses.md#module-dataclasses "dataclasses: Generate special methods on user-defined classes.")나 [`@functools.singledispatch`](../library/functools.md#functools.singledispatch "functools.singledispatch"))이 사용되는 경우를 제외하면, 어노테이션의 존재는 코드의 실행 시간 의미를 변경하지 않습니다.

기본적으로, 어노테이션은 [어노테이션 스코프](executionmodel.md#annotation-scopes)에서 지연 평가됩니다. 이는 어노테이션을 포함하는 코드가 평가될 때 어노테이션이 평가되지 않는다는 뜻입니다. 대신, 인터프리터는 나중에 요청되면 어노테이션을 평가하는 데 사용할 수 있는 정보를 저장합니다. [`annotationlib`](../library/annotationlib.md#module-annotationlib "annotationlib: Functionality for introspecting annotations") 모듈은 어노테이션을 평가하기 위한 도구를 제공합니다.

[퓨처 문](simple_stmts.md#future) `from __future__ import annotations`가 있으면, 모든 어노테이션은 대신 문자열로 저장됩니다:

```python
>>> from __future__ import annotations
>>> def f(param: annotation): ...
>>> f.__annotations__
{'param': 'annotation'}
```

이 퓨처 문은 향후 버전의 파이썬에서 폐지되고 제거될 것이지만, 파이썬 3.13이 수명을 다하기 전에는 그렇게 되지 않습니다 ([**PEP 749**](https://peps.python.org/pep-0749/)를 참조하세요). 이것을 사용하면, [`annotationlib.get_annotations()`](../library/annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")나 [`typing.get_type_hints()`](../library/typing.md#typing.get_type_hints "typing.get_type_hints")와 같은 인트로스펙션 도구가 실행 시간에 어노테이션을 결정하지 못할 가능성이 커집니다.

각주

[[1](#id1)]

다른 예외를 일으키는 [`finally`](#finally) 절이 있지 않은 한 예외는 호출 스택으로 퍼집니다. 그 새 예외는 예전의 것을 잃어버리게 만듭니다.

[[2](#id11)]

패턴 매칭에서, 시퀀스는 다음 중 하나로 정의됩니다:

- [`collections.abc.Sequence`](../library/collections.abc.md#collections.abc.Sequence "collections.abc.Sequence")에서 상속하는 클래스
- [`collections.abc.Sequence`](../library/collections.abc.md#collections.abc.Sequence "collections.abc.Sequence")로 등록된 파이썬 클래스
- (CPython) [`Py_TPFLAGS_SEQUENCE`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_TPFLAGS_SEQUENCE "Py_TPFLAGS_SEQUENCE") 비트가 설정된 내장 클래스
- 위의 것 중 하나에서 상속하는 클래스

다음 표준 라이브러리 클래스는 시퀀스입니다:

- [`array.array`](../library/array.md#array.array "array.array")
- [`collections.deque`](../library/collections.md#collections.deque "collections.deque")
- [`list`](../builtins/stdtypes.md#list "list")
- [`memoryview`](../builtins/stdtypes.md#memoryview "memoryview")
- [`range`](../builtins/stdtypes.md#range "range")
- [`tuple`](../builtins/stdtypes.md#tuple "tuple")

참고

`str`, `bytes` 및 `bytearray` 형의 대상 값은 시퀀스 패턴과 매치되지 않습니다.

[[3](#id13)]

패턴 매칭에서, 매핑은 다음 중 하나로 정의됩니다:

- [`collections.abc.Mapping`](../library/collections.abc.md#collections.abc.Mapping "collections.abc.Mapping")에서 상속하는 클래스
- [`collections.abc.Mapping`](../library/collections.abc.md#collections.abc.Mapping "collections.abc.Mapping")으로 등록된 파이썬 클래스
- (CPython) [`Py_TPFLAGS_MAPPING`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_TPFLAGS_MAPPING "Py_TPFLAGS_MAPPING") 비트가 설정된 내장 클래스
- 위의 것 중 하나에서 상속하는 클래스

표준 라이브러리 클래스 [`dict`](../builtins/stdtypes.md#dict "dict")와 [`types.MappingProxyType`](../library/types.md#types.MappingProxyType "types.MappingProxyType")은 매핑입니다.

[[4](#id15)]

함수 본문의 첫 번째 문장으로 나타나는 문자열 리터럴은 함수의 [`__doc__`](datamodel.md#function.__doc__ "function.__doc__") 어트리뷰트로 변환되며, 따라서 함수의 [독스트링](../glossary.md#term-docstring)이 됩니다.

[[5](#id16)]

클래스 본문의 첫 번째 문장으로 나타나는 문자열 리터럴은 이름 공간의 [`__doc__`](datamodel.md#type.__doc__ "type.__doc__") 항목으로 변환되며, 따라서 클래스의 [독스트링](../glossary.md#term-docstring)이 됩니다.
