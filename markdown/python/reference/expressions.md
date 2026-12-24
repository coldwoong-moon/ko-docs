<!-- 원문: https://docs.python.org/3.15/reference/expressions.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 6. 표현식

이 장은 파이썬에서 사용되는 표현식 요소들의 의미를 설명합니다.

**문법 유의 사항:** 여기와 이어지는 장에서는, 어휘 분석이 아니라 문법을 설명하기 위해 [문법 표기법](introduction.md#notation)을 사용합니다.

문법 규칙(또는 그 대안 중 하나)이 다음과 같은 형태를 가질 때:

```

name: othername
```

뜻(semantics)을 주지 않으면, 이 형태의 `name` 의 뜻은 `othername` 과 같습니다.

## 6.1. 산술 변환

다음에 나오는 산술 연산자의 설명이 “숫자 인자들은 공통 실수형으로 변환된다”라는 구절을 사용할 때, 이는 내장 숫자 형의 연산자 구현이 표준 라이브러리 설명서의 [숫자 형](../builtins/stdtypes.md#stdtypes-mixed-arithmetic) 절에서 설명하는 대로 동작한다는 뜻입니다.

어떤 연산자와 숫자가 아닌 피연산자(예를 들어, `%` 연산자의 왼쪽 인자로 주어지는 문자열)에 대해서는 몇 가지 추가 규칙이 적용됩니다. 확장은 자신의 변환 동작을 정의해야 합니다.

## 6.2. 아톰 (Atoms)

아톰은 표현식의 가장 기본적인 요소입니다. 가장 간단한 아톰은 [내장 상수](#atom-singletons), [이름](lexical_analysis.md#identifiers), [리터럴](#atom-literals)입니다. 더 복잡한 아톰은 쌍을 이루는 구분자로 둘러싸입니다:

- `()` (괄호): [그룹](#parenthesized), [튜플 디스플레이](#tuple-display), [일드 아톰](#yieldexpr), [제너레이터 표현식](#genexpr);
- `[]` (대괄호): [리스트 디스플레이](#lists);
- `{}` (중괄호): [딕셔너리](#dict)와 [집합](#set) 디스플레이.

형식적으로, 아톰의 문법은 다음과 같습니다:

```

atom:
   | builtin_constant
   | identifier
   | literal
   | parenthesized_enclosure
   | bracketed_enclosure
   | braced_enclosure
parenthesized_enclosure:
   | group
   | tuple
   | yield_atom
   | generator_expression
bracketed_enclosure:
   | listcomp
   | list
braced_enclosure:
   | dictcomp
   | dict
   | setcomp
   | set
```

### 6.2.1. 내장 상수

키워드 `True`, `False`, `None`은 [내장 상수](../builtins/constants.md#built-in-consts)의 이름입니다. 토큰 `...`은 [`Ellipsis`](../builtins/constants.md#Ellipsis "Ellipsis") 상수의 이름입니다.

이 아톰들의 값을 구하면 해당하는 값이 나옵니다.

참고

몇 가지 내장 상수가 전역 변수로 더 제공되지만, 여기에서 언급한 것들만 [키워드](lexical_analysis.md#keywords)입니다. 특히, 이 이름들은 다시 대입하거나 어트리뷰트로 사용할 수 없습니다:

```pycon
>>> False = 123
  File "<input>", line 1
   False = 123
   ^^^^^
SyntaxError: cannot assign to False
```

형식적으로, 내장 상수의 문법은 다음과 같습니다:

```

builtin_constant: 'True' | 'False' | 'None' | '...'
```

### 6.2.2. 식별자 (이름)

아톰으로 등장하는 식별자는 이름입니다. 어휘 정의에 대해서는 [이름 (식별자와 키워드)](lexical_analysis.md#identifiers) 섹션을, 이름과 연결에 대한 문서는 [이름과 연결(binding)](executionmodel.md#naming) 섹션을 보세요.

이름이 객체에 연결될 때, 아톰의 값을 구하면 객체가 나옵니다. 이름이 연결되지 않았을 때, 값을 구하려고 하면 [`NameError`](../builtins/exceptions.md#NameError "NameError") 예외가 일어납니다.

#### 6.2.2.1. 비공개 이름 뒤섞기

클래스 정의에 텍스트로 등장하는 식별자가 두 개 이상의 밑줄 문자로 시작하고 두 개 이상의 밑줄로 끝나지 않으면, 그 클래스의 *비공개 이름 (private name)*으로 간주합니다.

더 보기

[클래스 명세](compound_stmts.md#class).

더 정확하게 말하면, 비공개 이름은 그에 대한 코드가 만들어지기 전에 더 긴 형태로 변환됩니다. 변환된 이름이 255자보다 길면, 구현이 정의하는 잘라내기가 일어날 수 있습니다.

변환은 식별자가 사용되는 문법적 문맥과는 무관하지만, 다음과 같은 비공개 식별자만 뒤섞입니다:

- 대입되거나 읽히는 변수의 이름으로 사용되는 모든 이름 또는 액세스되는 어트리뷰트의 모든 이름.

  하지만 중첩된 함수, 클래스, 형 에일리어스의 [`__name__`](../builtins/stdtypes.md#definition.__name__ "definition.__name__") 어트리뷰트는 뒤섞이지 않습니다.
- 임포트된 모듈의 이름, 예를 들어 `import __spam`의 `__spam`. 모듈이 패키지의 일부이면(즉, 이름에 점이 포함되어 있으면), 이름은 뒤섞이지 *않습니다*. 예를 들어, `import __foo.bar`의 `__foo`는 뒤섞이지 않습니다.
- 임포트된 멤버의 이름, 예를 들어 `from spam import __f`의 `__f`.

변환 규칙은 다음과 같이 정의됩니다:

- 앞에 오는 밑줄을 제거하고 하나의 밑줄을 앞에 삽입한 클래스 이름이 식별자 앞에 삽입됩니다. 예를 들어, `Foo`, `_Foo` 또는 `__Foo`라는 이름의 클래스에 등장하는 식별자 `__spam`은 `_Foo__spam`으로 변환됩니다.
- 클래스 이름이 밑줄만으로 구성되면, 변환은 항등 변환입니다. 예를 들어, `_` 또는 `__`라는 이름의 클래스에 등장하는 식별자 `__spam`은 그대로 남습니다.

### 6.2.3. 리터럴 (Literals)

*리터럴 (literal)*은 값의 텍스트 표현입니다. 파이썬은 숫자, 문자열, 바이트열 리터럴을 지원합니다. [포맷 문자열](lexical_analysis.md#f-strings)과 [템플릿 문자열](lexical_analysis.md#t-strings)은 문자열 리터럴로 취급됩니다.

숫자 리터럴은 하나의 [`NUMBER`](lexical_analysis.md#grammar-token-python-grammar-NUMBER) 토큰으로 구성되며, 이 토큰은 정수, 부동 소수점 수 또는 허수를 나타냅니다. 자세한 내용은 어휘 분석 설명서의 [숫자 리터럴](lexical_analysis.md#numbers) 절을 참조하세요.

문자열과 바이트열 리터럴은 여러 토큰으로 구성될 수 있습니다. 자세한 내용은 [문자열 리터럴 이어붙이기](#string-concatenation) 절을 참조하세요.

`-3`이나 `3+4.2j`와 같은 음수와 복소수는 문법적으로 리터럴이 아니라, `-` 또는 `+` 연산자를 사용하는 [단항](#unary) 또는 [이항](#binary) 산술 연산이라는 점에 유의하세요.

리터럴의 값을 구하면 주어진 값을 갖는 주어진 형([`int`](../builtins/functions.md#int "int"), [`float`](../builtins/functions.md#float "float"), [`complex`](../builtins/functions.md#complex "complex"), [`str`](../builtins/stdtypes.md#str "str"), [`bytes`](../builtins/stdtypes.md#bytes "bytes") 또는 [`Template`](../library/string.templatelib.md#string.templatelib.Template "string.templatelib.Template"))의 객체가 나옵니다. 부동 소수점과 허수 리터럴의 경우 값이 근사될 수 있습니다.

리터럴의 형식 문법은 다음과 같습니다:

```

literal: strings | NUMBER
```

#### 6.2.3.1. 리터럴과 객체 아이덴티티

모든 리터럴은 불변 데이터형에 대응하기 때문에, 객체의 아이덴티티는 값 보다 덜 중요합니다. 같은 값의 리터럴에 대해 반복적으로 값을 구하면 (프로그램 텍스트의 같은 장소에 있거나 다른 장소에 있을 때) 같은 객체를 얻을 수도 있고, 같은 값의 다른 객체를 얻을 수도 있습니다.

CPython 구현 세부 사항

예를 들어, CPython에서 같은 값을 갖는 *작은* 정수들은 같은 객체로 평가됩니다:

```python
>>> x = 7
>>> y = 7
>>> x is y
True
```

하지만, 큰 정수들은 서로 다른 객체로 평가됩니다:

```python
>>> x = 123456789
>>> y = 123456789
>>> x is y
False
```

이 동작은 CPython의 향후 버전에서 변경될 수 있습니다. 특히, “작은” 정수와 “큰” 정수 사이의 경계는 과거에 이미 변경된 적이 있습니다.

`is`를 사용하여 리터럴을 비교하면 CPython은 [`SyntaxWarning`](../builtins/exceptions.md#SyntaxWarning "SyntaxWarning")을 방출합니다:

```python
>>> x = 7
>>> x is 7
<input>:1: SyntaxWarning: "is" with 'int' literal. Did you mean "=="?
True
```

자세한 내용은 [is 연산자를 사용한 아이덴티티 검사는 언제 신뢰할 수 있습니까?](../faq/programming.md#faq-identity-with-is)를 참조하세요.

[템플릿 문자열](lexical_analysis.md#t-strings)은 불변이지만 [`Interpolation`](../library/string.templatelib.md#string.templatelib.Interpolation "string.templatelib.Interpolation") 값으로 가변 객체를 참조할 수 있습니다. 이 절에서는, 두 t-문자열의 구조와 값의 *아이덴티티*가 모두 일치하면 “같은 값”을 가진 것으로 봅니다.

현재는, 템플릿 문자열의 값을 구할 때마다 다른 객체가 만들어집니다.

#### 6.2.3.2. 문자열 리터럴 이어붙이기

서로 다른 따옴표 방식을 사용할 수도 있는, 인접한 여러 개의 문자열 또는 바이트열 리터럴이 허용되며, 그 의미는 이어붙인 것과 같습니다:

```python
>>> "hello" 'world'
"helloworld"
```

이 기능은 문법 수준에서 정의되므로, 리터럴에서만 작동합니다. 실행 시간에 문자열 표현식을 이어붙이려면, ‘+’ 연산자를 사용할 수 있습니다:

```python
>>> greeting = "Hello"
>>> space = " "
>>> name = "Blaise"
>>> print(greeting + space + name)   # not: print(greeting space name)
Hello Blaise
```

리터럴 이어붙이기는 날 문자열, 삼중 따옴표 문자열, 포맷 문자열 리터럴을 자유롭게 섞을 수 있습니다. 예를 들면:

```python
>>> "Hello" r', ' f"{name}!"
"Hello, Blaise!"
```

이 기능은 필요한 역슬래시의 수를 줄이거나, 긴 문자열을 여러 줄에 걸쳐 편리하게 나누거나, 심지어 문자열의 일부에 주석을 추가하는 데 사용할 수 있습니다. 예를 들면:

```python
re.compile("[A-Za-z_]"       # 영문자 또는 밑줄
           "[A-Za-z0-9_]*"   # 영문자, 숫자 또는 밑줄
          )
```

하지만, 바이트열 리터럴은 다른 바이트열 리터럴과만 결합할 수 있으며, 어떤 종류의 문자열 리터럴과도 결합할 수 없습니다. 또한, 템플릿 문자열 리터럴은 다른 템플릿 문자열 리터럴과만 결합할 수 있습니다:

```python
>>> t"Hello" t"{name}!"
Template(strings=('Hello', '!'), interpolations=(...))
```

형식적으로는 다음과 같습니다:

```

strings: (STRING | fstring)+ | tstring+
```

### 6.2.4. 괄호로 둘러싼 그룹

*괄호로 둘러싼 그룹 (parenthesized group)*은 괄호로 둘러싸인 표현식입니다. 그룹은 안에 있는 표현식과 같은 값으로 평가됩니다.

그룹은 수학 표기법에서와 같은 방식으로 [연산자 우선순위](#operator-precedence)를 바꾸거나 명확히 하는 데 사용됩니다. 예를 들면:

```python
>>> 3 << 2 | 4
12
>>> 3 << (2 | 4)   # Override precedence of the | (bitwise OR)
192
>>> (3 << 2) | 4   # Same as without parentheses (but more clear)
12
```

괄호 안에 있는 모든 것이 *그룹*은 아니라는 점에 유의하세요. 구체적으로, 괄호로 둘러싼 그룹은 정확히 하나의 표현식을 포함해야 하며, 쉼표로 끝날 수 없습니다. 괄호로 둘러싼 다른 형태는 [튜플 디스플레이](#tuple-display)와 [제너레이터 표현식](#genexpr)을 참조하세요.

형식적으로, 그룹의 문법은 다음과 같습니다:

```

group: '(' assignment_expression ')'
```

### 6.2.5. 컨테이너 디스플레이

내장 컨테이너(리스트, 집합, 튜플 또는 딕셔너리)를 구성하기 위해, 파이썬은 *디스플레이 (displays)*라는 특별한 문법을 제공합니다. 네 종류의 디스플레이 사이에는 미묘한 차이가 있으며, 이어지는 절에서 자세히 설명합니다. 하지만, 모든 디스플레이는 쌍을 이루는 구분자로 둘러싸인, 쉼표로 구분된 항목들로 구성됩니다.

예를 들어, *리스트 디스플레이*는 대괄호로 둘러싸인 일련의 표현식입니다:

```python
>>> ["one", "two", "three"]
['one', 'two', 'three']
>>> [1 + 2, 2 + 3]
[3, 5]
```

리스트, 튜플, 딕셔너리(하지만 집합은 아닙니다) 디스플레이에서는, 이 나열이 비어 있을 수 있습니다:

```python
>>> []  # empty list
[]
>>> ()  # empty tuple
()
>>> {}  # empty dictionary
{}
```

나열이 비어 있지 않으면, 항목들 뒤에 추가 쉼표가 올 수 있으며, 이 쉼표는 아무런 효과가 없습니다:

```python
>>> ["one", "two", "three",]  # note comma after "three"
['one', 'two', 'three']
```

참고

후행 쉼표는 ([묵시적인 줄 결합](lexical_analysis.md#implicit-joining)을 사용하여) 여러 줄에 걸친 디스플레이에 자주 사용됩니다. 그러면 미래의 프로그래머가 끝에 새 항목을 추가할 때 기존 줄을 수정할 필요가 없습니다:

```python
>>> [
...     'one',
...     'two',
...     'three',
... ]
['one', 'two', 'three']
```

실행 시간에 디스플레이의 값을 구할 때, 나열된 항목들의 값이 왼쪽에서 오른쪽으로 구해져서 적절한 형의 새 컨테이너에 배치됩니다.

튜플, 리스트, 집합(하지만 딕셔너리는 아닙니다) 디스플레이에서는, 디스플레이의 모든 항목 앞에 애스터리스크(`*`)를 붙일 수 있습니다. 이는 [이터러블 언 패킹](#iterable-unpacking)을 나타냅니다. 실행 시간에, 애스터리스크가 앞에 붙은 표현식은 이터러블로 평가되어야 하며, 그 내용이 언 패킹의 위치에서 컨테이너에 삽입됩니다. 예를 들면:

```python
>>> numbers = (1, 2)
>>> [*numbers, 'word', *numbers]
[1, 2, 'word', 1, 2]
```

딕셔너리 디스플레이는 *딕셔너리 언 패킹*이라는 비슷한 메커니즘을 사용하며, 이중 애스터리스크(`**`)로 표시합니다. 자세한 내용은 [딕셔너리 디스플레이](#dict)를 참조하세요.

디스플레이의 더 고급 형태는 *컴프리헨션 (comprehensions)*으로, 일련의 루프와 필터링 지시들을 통해 항목이 계산됩니다. 자세한 내용은 [컴프리헨션](#comprehensions) 절을 참조하세요.

버전 3.5에 추가: 디스플레이에서의 이터러블 언 패킹과 딕셔너리 언 패킹, 최초로 [**PEP 448**](https://peps.python.org/pep-0448/)에서 제안되었습니다.

#### 6.2.5.1. 리스트 디스플레이

*리스트 디스플레이 (list display)*는 대괄호로 둘러싸인 일련의 표현식이며, 비어 있을 수 있습니다. 예를 들면:

```python
>>> ["one", "two", "three"]
['one', 'two', 'three']
>>> ["one"]  # One-element list
['one']
>>> []       # empty list
[]
```

디스플레이에 대한 일반적인 정보는 [컨테이너 디스플레이](#displays)를 참조하세요.

리스트 디스플레이의 형식 문법은 다음과 같습니다:

```

list: '[' [flexible_expression_list] ']'
```

#### 6.2.5.2. 집합 디스플레이

*집합 디스플레이 (set display)*는 중괄호로 둘러싸인, *비어 있지 않은* 일련의 표현식입니다. 예를 들면:

```python
>>> {"one", "two", "three"}
{'one', 'three', 'two'}
>>> {"one"}  # One-element set
{'one'}
```

디스플레이에 대한 일반적인 정보는 [컨테이너 디스플레이](#displays)를 참조하세요.

빈 집합을 위한 특별한 문법은 없습니다. `{}` 리터럴은 빈 딕셔너리를 구성하는 [딕셔너리 디스플레이](#dict)입니다. 빈 집합을 얻으려면 인자 없이 [`set()`](../builtins/stdtypes.md#set "set")을 호출하세요.

집합 디스플레이의 형식 문법은 다음과 같습니다:

```

set: '{' flexible_expression_list '}'
```

#### 6.2.5.3. 튜플 디스플레이

*튜플 디스플레이 (tuple display)*는 괄호로 둘러싸인 일련의 표현식입니다. 예를 들면:

```python
>>> (1, 2)
(1, 2)
>>> ()  # an empty tuple
()
```

디스플레이에 대한 일반적인 정보는 [컨테이너 디스플레이](#displays)를 참조하세요.

모호함을 피하기 위해, 튜플 디스플레이가 정확히 하나의 요소를 가지면 후행 쉼표가 필요합니다. 쉼표가 없으면 [괄호로 둘러싼 그룹](#parenthesized)이 됩니다:

```python
>>> ('single',)  # single-element tuple
('single',)
>>> ('single')   # no comma: single string
'single'
```

다르게 표현하면, 튜플 디스플레이는 다음 중 하나를 괄호로 둘러싼 목록입니다:

- 쉼표로 구분된 두 개 이상의 표현식, 또는
- 각각 뒤에 쉼표가 붙은 0개 이상의 표현식.

튜플은 불변이므로, [리터럴의 객체 아이덴티티 규칙](#literals-identity)이 튜플에도 적용됩니다: 실행 시간에, 같은 값을 가진 튜플이 두 번 등장하면 같은 객체가 나올 수도 있고 그렇지 않을 수도 있습니다.

참고

파이썬의 문법에는 [표현식 목록](#exprlists)도 포함되는데, 쉼표로 구분된 표현식의 목록이 괄호로 둘러싸여 있지 *않지만* 튜플로 평가됩니다.

다시 말해서, 튜플 문법에 관한 한, 괄호의 사용보다 쉼표가 더 중요합니다. 빈 튜플만 쉼표 없이 표기합니다.

튜플 디스플레이의 형식 문법은 다음과 같습니다:

```

tuple:
   | '(' flexible_expression (',' flexible_expression)+ [','] ')'
   | '(' flexible_expression ',' ')'
   | '(' ')'
```

#### 6.2.5.4. 딕셔너리 디스플레이

*딕셔너리 디스플레이 (dictionary display)*는 중괄호로 둘러싸인 일련의 *딕셔너리 항목 (dict items)*이며, 비어 있을 수 있습니다. 각 딕셔너리 항목은 콜론으로 구분된 표현식의 쌍으로, *키 (key)*와 그에 연관된 *값 (value)*입니다. 예를 들면:

```python
>>> {1: 'one', 2: 'two'}
{1: 'one', 2: 'two'}
```

실행 시간에 딕셔너리 컴프리헨션의 값을 구할 때, 표현식들의 값은 왼쪽에서 오른쪽으로 구해집니다. 각 키 객체는 해당하는 값을 저장하기 위해 딕셔너리의 키로 사용됩니다. 이는 컴프리헨션에서 같은 키를 여러 번 지정할 수 있으며, 주어진 키에 대한 최종 딕셔너리의 값은 마지막에 주어진 값이 된다는 것을 의미합니다. 예를 들면:

```python
>>> {
...     1: 'this will be overridden',
...     2: 'two',
...     1: 'also overridden',
...     1: 'one',
... }
{1: 'one', 2: 'two'}
```

키-값 쌍 대신에, 딕셔너리 항목은 이중 애스터리스크 `**`가 앞에 붙은 표현식일 수 있습니다. 이는 *딕셔너리 언 패킹 (dictionary unpacking)*을 나타냅니다. 실행 시간에, 표현식은 [매핑](../glossary.md#term-mapping)으로 평가되어야 하며, 매핑의 각 항목은 새 딕셔너리에 추가됩니다. 키-값 쌍과 마찬가지로, 뒤에 오는 값이 앞의 항목과 언 패킹에서 이미 설정한 값을 대체합니다. 이것을 사용하여 기본값의 집합을 재정의할 수 있습니다:

```python
>>> defaults = {'color': 'blue', 'count': 8}
>>> overrides = {'color': 'yellow'}
>>> {**defaults, **overrides}
{'color': 'yellow', 'count': 8}
```

버전 3.5에 추가: [**PEP 448**](https://peps.python.org/pep-0448/) 에서 처음 제안된 딕셔너리 디스플레이로의 언 패킹.

딕셔너리 디스플레이의 형식 문법은 다음과 같습니다:

```

dict:                   '{' [double_starred_kvpairs] '}'
double_starred_kvpairs: ','.double_starred_kvpair+ [',']
double_starred_kvpair:  '**' or_expr | kvpair
kvpair:                 expression ':' expression
```

### 6.2.6. 컴프리헨션

리스트, 집합, 딕셔너리 *컴프리헨션 (comprehensions)*은 항목을 명시적으로 나열하는 대신 일련의 루프와 필터링 지시들을 통해 계산하는, [컨테이너 디스플레이](#displays)의 한 형태입니다.

가장 간단한 형태에서, 컴프리헨션은 하나의 표현식과 그 뒤를 따르는 `for` 절로 구성됩니다. `for` 절은 후행 콜론이 없는 [for 문](compound_stmts.md#for)의 헤더와 같은 문법을 갖습니다.

예를 들어, 처음 열 개의 제곱수 리스트는 다음과 같습니다:

```python
>>> [x**2 for x in range(10)]
[0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
```

실행 시간에, 리스트 컴프리헨션은 새 리스트를 만듭니다. `in` 뒤의 표현식은 [이터러블](../glossary.md#term-iterable)로 평가되어야 합니다. 이 이터러블의 각 요소에 대해, `for` 문에서처럼 요소가 `for` 절의 타깃에 연결된 다음, 타깃이 스코프에 있는 상태에서 `for` 앞의 표현식의 값을 구하고 그 결과를 새 리스트에 추가합니다. 따라서, 위의 예는 다음 함수를 정의하고 호출하는 것과 대략 동등합니다:

```python
def make_list_of_squares(iterable):
    result = []
    for x in iterable:
        result.append(x**2)
    return result

make_list_of_squares(range(10))
```

집합 컴프리헨션도 비슷하게 작동합니다. 예를 들어, 다음은 소문자의 집합입니다:

```python
>>> {x.lower() for x in ['a', 'A', 'b', 'C']}
{'c', 'a', 'b'}
```

실행 시간에, 이것은 대략 다음 함수를 호출하는 것에 해당합니다:

```python
def make_lowercase_set(iterable):
    result = set()
    for x in iterable:
        result.add(x.lower())
    return result

make_lowercase_set(['a', 'A', 'b', 'C'])
```

딕셔너리 컴프리헨션은 표현식 대신 콜론으로 구분된 키-값 쌍으로 시작합니다. 예를 들면:

```python
>>> {func.__name__: func for func in [print, hex, any]}
{'print': <built-in function print>,
 'hex': <built-in function hex>,
 'any': <built-in function any>}
```

실행 시간에, 이것은 대략 다음에 해당합니다:

```python
def make_dict_mapping_names_to_functions(iterable):
    result = {}
    for func in iterable:
        result[func.__name__] = func
    return result

make_dict_mapping_names_to_functions([print, hex, any])
```

다른 종류의 딕셔너리 디스플레이에서와 마찬가지로, 같은 키를 여러 번 지정할 수 있습니다. 앞의 값은 나중에 구해진 값으로 덮어쓰입니다.

*튜플 컴프리헨션*은 없습니다. 비슷한 문법이 대신 [제너레이터 표현식](#genexpr)에 사용되며, 여기에서 다음과 같이 튜플을 만들 수 있습니다:

```python
>>> tuple(x**2 for x in range(10))
(0, 1, 4, 9, 16, 25, 36, 49, 64, 81)
```

버전 3.8에서 변경: 파이썬 3.8 이전에는, 딕셔너리 컴프리헨션에서, 키와 값의 평가 순서가 잘 정의되어 있지 않았습니다. CPython에서, 값이 키보다 먼저 평가되었습니다. 3.8부터는, [**PEP 572**](https://peps.python.org/pep-0572/)의 제안에 따라 키가 값보다 먼저 평가됩니다.

#### 6.2.6.1. 컴프리헨션에서의 필터링

`for` 절 뒤에 표현식이 있는 `if` 절이 올 수 있습니다.

예를 들어, [`math`](../library/math.md#module-math "math: Mathematical functions (sin() etc.).") 모듈에서 `f`로 시작하는 이름의 리스트는 다음과 같습니다:

```python
>>> [name for name in vars(math) if name.startswith('f')]
['fabs', 'factorial', 'floor', 'fma', 'fmod', 'frexp', 'fsum']
```

실행 시간에, 각 요소를 결과 컨테이너에 추가하기 전에 `if` 뒤의 표현식의 값을 구하고, 그 값이 거짓이면 요소를 건너뜁니다. 따라서, 위의 예는 다음 함수를 정의하고 호출하는 것에 대략 해당합니다:

```python
def get_math_f_names(iterable):
    result = []
    for name in iterable:
        if name.startswith('f'):
           result.append(name)
    return result

get_math_f_names(vars(math))
```

필터링은 더 복잡한 컴프리헨션의 특수한 경우입니다. 더 형식적인 설명은 다음 절을 참조하세요.

#### 6.2.6.2. 복잡한 컴프리헨션

일반적으로, 컴프리헨션의 첫 `for` 절 뒤에는 0개 이상의 추가 `for` 또는 `if` 절이 올 수 있습니다. 예를 들어, 다음은 두 파이썬 모듈이 노출하는 이름 중 `a`로 시작하는 이름만 포함하도록 필터링한 리스트입니다:

```python
>>> import array
>>> import math
>>> [
...     name
...     for module in [array, math]
...     for name in vars(module)
...     if name.startswith('a')
... ]
['array', 'acos', 'acosh', 'asin', 'asinh', 'atan', 'atan2', 'atanh']
```

실행 시간에, 이것은 대략 다음을 정의하고 호출하는 것에 해당합니다:

```python
def get_a_names(iterable):
    result = []
    for module in iterable:
        for name in vars(module):
            if name.startswith('a'):
                result.append(name)
    return result

get_a_names([array, math])
```

새 컨테이너의 요소들은 각 `for` 또는 `if` 절이 왼쪽에서 오른쪽으로 중첩된 블록을 이룬다고 보고, 가장 안쪽 블록에 도달할 때마다 표현식의 값을 구해서 요소(또는 딕셔너리 항목)를 만들어냈을 때 얻어지는 것들입니다.

가장 왼쪽의 `for` 절에 있는 이터러블 표현식을 제외하고는, 컴프리헨션은 묵시적으로 중첩된 별도의 스코프에서 실행됩니다. 이렇게 해서 타깃 목록에서 대입되는 이름이 둘러싸는 스코프로 “누수”되지 않도록 합니다. 예를 들면:

```python
>>> x = 'old value'
>>> [x**2 for x in range(10)]  # this `x` is local to the comprehension
>>> x
'old value'
```

가장 왼쪽의 `for` 절에 있는 이터러블 표현식은 둘러싸는 스코프에서 직접 값을 구한 다음, 묵시적으로 중첩된 스코프에 인자로 전달됩니다.

이어지는 `for` 절들과 가장 왼쪽 `for` 절의 모든 필터 조건은 가장 왼쪽 이터러블에서 얻은 값에 의존할 수 있으므로, 둘러싸는 스코프에서 값을 구할 수 없습니다.

컴프리헨션이 항상 적절한 형의 컨테이너가 되게 하려고, 묵시적으로 중첩된 스코프에서 `yield` 와 `yield from` 표현식은 금지됩니다.

[대입 표현식](#assignment-expressions)은 컴프리헨션의 이터러블 표현식(즉, `in` 키워드 뒤의 표현식) 안에서도, 클래스 정의에 직접 나타나는 컴프리헨션 안의 어느 곳에서도 허용되지 않습니다.

버전 3.8에서 변경: `yield` 와 `yield from` 은 묵시적으로 중첩된 스코프에서 금지됩니다.

#### 6.2.6.3. 컴프리헨션에서의 언 패킹

리스트나 집합 컴프리헨션의 표현식에 별표가 붙어 있으면, 그 결과가 [언 패킹](#iterable-unpacking)되어 0개 이상의 요소를 만듭니다.

이것은 예를 들어 리스트를 “평탄화”하는 데 자주 사용됩니다:

```python
>>> students = ['Petr', 'Blaise', 'Jarka']
>>> teachers = ['Salim', 'Bartosz']
>>> lists_of_people = [students, teachers]
>>> [*people for people in lists_of_people]
['Petr', 'Blaise', 'Jarka', 'Salim', 'Bartosz']
```

실행 시간에, 이 컴프리헨션은 대략 다음에 해당합니다:

```python
def flatten_names(lists_of_people):
    result = []
    for people in lists_of_people:
        result.extend(people)
    return result
```

딕셔너리 컴프리헨션에서는, 이중 별표가 붙은 표현식의 값을 구한 다음 [딕셔너리 언 패킹](#dict-unpacking)을 사용하여 언 패킹하고, 0개 이상의 키/값 쌍을 새 딕셔너리에 삽입합니다. 다른 종류의 딕셔너리 디스플레이에서와 마찬가지로, 같은 키가 여러 번 지정되면, 결과 딕셔너리의 연관된 값은 마지막에 지정된 값이 됩니다.

예를 들면:

```python
>>> system_defaults = {'color': 'blue', 'count': 8}
>>> user_defaults = {'color': 'yellow'}
>>> overrides = {'count': 5}

>>> configuration_sets = [system_defaults, user_defaults, overrides]

>>> {**d for d in configuration_sets}
{'color': 'yellow', 'count': 5}
```

버전 3.15에 추가: `*`와 `**` 연산자를 사용하는 컴프리헨션에서의 언 패킹은 [**PEP 798**](https://peps.python.org/pep-0798/)에서 도입되었습니다.

#### 6.2.6.4. 비동기 컴프리헨션

[`async def`](compound_stmts.md#async-def) 함수에서는, `async for` 절을 사용하여 [비동기 이터레이터](../glossary.md#term-asynchronous-iterator)를 이터레이트 할 수 있습니다. `async def` 함수의 컴프리헨션은 선행 표현식 뒤에 `for` 또는 `async for` 절이 오는 형태로 구성될 수 있고, 추가 `for` 또는 `async for` 절을 포함할 수 있으며, [`await`](#await) 표현식도 사용할 수 있습니다.

컴프리헨션이 `async for` 절을 포함하거나, 가장 왼쪽 `for` 절의 이터러블 표현식을 제외한 어느 곳에든 `await` 표현식이나 다른 비동기 컴프리헨션을 포함하면, *비동기 컴프리헨션 (asynchronous comprehension)*이라고 합니다. 비동기 컴프리헨션은 자신이 등장하는 코루틴 함수의 실행을 일시 중지할 수 있습니다.

버전 3.6에 추가: 비동기 컴프리헨션은 [**PEP 530**](https://peps.python.org/pep-0530/)에서 도입되었습니다.

버전 3.11에서 변경: 이제 비동기 함수의 컴프리헨션 내에서 비동기 컴프리헨션이 허용됩니다. 외부 컴프리헨션은 묵시적으로 비동기가 됩니다.

#### 6.2.6.5. 컴프리헨션의 형식 문법

컴프리헨션의 형식 문법은 다음과 같습니다:

```

listcomp:      '[' comprehension ']'
setcomp:       '{' comprehension '}'
comprehension: flexible_expression for_if_clause+

dictcomp:
    | '{' kvpair for_if_clause+ '}'
    | '{' '**' expression for_if_clause+ '}'

for_if_clause:
    | ['async'] 'for' target_list 'in' or_test ('if' or_test)*
```

### 6.2.7. 제너레이터 표현식 (Generator expressions)

*제너레이터 표현식 (generator expressions)*의 문법은 대괄호 대신 괄호로 둘러싸인다는 점을 제외하면 리스트 [컴프리헨션](#comprehensions)과 같습니다. 예를 들면:

```python
>>> iterator = (x ** 2 for x in range(10))
>>> iterator
<generator object <genexpr> at ...>
```

실행 시간에, 제너레이터 표현식은 해당하는 리스트 컴프리헨션과 같은 값을 산출하는 [제너레이터 이터레이터](../glossary.md#term-generator-iterator)로 평가됩니다:

```python
>>> list(iterator)
[0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
```

따라서, 위의 예는 다음 제너레이터 함수를 정의하고 호출하는 것과 대략 동등합니다:

```python
def make_generator_of_squares(iterator):
    for x in iterator:
        yield x ** 2

make_generator_of_squares(iter(range(10)))
```

제너레이터 표현식이 유일한 위치 인자이고 키워드 인자가 없는 호출에서는 둘러싸는 괄호를 생략할 수 있습니다. 자세한 내용은 [호출 절](#calls)을 참조하세요. 예를 들면:

```python
# The parentheses after `sum` are part of the call syntax:
>>> sum(x ** 2 for x in range(10))
285

# The generator needs its own parentheses if it's not the only argument:
>>> sum((x ** 2 for x in range(10)), start=1000)
1285
```

가장 왼쪽의 `for` 절에 있는 이터러블 표현식의 값은 즉시 구해집니다. 그래서 이 표현식에서 발생하는 에러는 첫 번째 값을 가져오는 지점이 아니라 제너레이터 표현식이 정의된 지점에서 방출됩니다:

```python
>>> (x ** 2 for x in nonexistent_iterable)
Traceback (most recent call last):
  ...
NameError: name 'nonexistent_iterable' is not defined
```

표현식의 값을 구한 후에는, 마치 [`iter()`](../builtins/functions.md#iter "iter")를 호출한 것처럼 그 결과에서 이터레이터가 만들어집니다. 이터레이터를 만들 때 발생하는 에러도 즉시 방출됩니다:

```python
>>> (x ** 2 for x in None)
Traceback (most recent call last):
  ...
TypeError: 'NoneType' object is not iterable
```

다른 모든 표현식은 일반 제너레이터와 같은 방식으로 느긋하게 (즉, 이터레이터가 값을 산출하도록 요청받을 때) 값을 구합니다:

```python
>>> iterator = (nonexistent_value for x in range(10))
>>> iterator
<generator object <genexpr> at ...>
>>> list(iterator)
Traceback (most recent call last):
  ...
NameError: name 'nonexistent_value' is not defined
```

```python
>>> iterator = (x * y for x in range(10) for y in nonexistent_iterable)
>>> iterator
<generator object <genexpr> at ...>
>>> list(iterator)
Traceback (most recent call last):
  ...
NameError: name 'nonexistent_iterable' is not defined
```

제너레이터 표현식 자체의 기대되는 연산을 방해하지 않기 위해, 묵시적으로 중첩된 스코프 안에서 `yield`와 `yield from` 표현식은 금지됩니다.

제너레이터 표현식이 `async for` 절이나 [`await`](#await) 표현식을 포함하면 *비동기 제너레이터 표현식 (asynchronous generator expression)*이라고 합니다. 비동기 제너레이터 표현식은 새 비동기 제너레이터 객체를 반환하는데, 이것은 비동기 이터레이터입니다 ([비동기 이터레이터(Asynchronous Iterators)](datamodel.md#async-iterators)를 참조하세요).

제너레이터 표현식의 형식 문법은 다음과 같습니다:

```

generator_expression: "(" comprehension ")"
```

버전 3.6에 추가: 비동기식 제너레이터 표현식이 도입되었습니다.

버전 3.7에서 변경: 파이썬 3.7 이전에는, 비동기 제너레이터 표현식이 [`async def`](compound_stmts.md#async-def) 코루틴에만 나타날 수 있었습니다. 3.7부터는, 모든 함수가 비동기식 제너레이터 표현식을 사용할 수 있습니다.

버전 3.8에서 변경: `yield` 와 `yield from` 은 묵시적으로 중첩된 스코프에서 금지됩니다.

### 6.2.8. 일드 표현식(Yield expressions)

```

yield_atom:       "(" yield_expression ")"
yield_from:       "yield" "from" expression
yield_expression: "yield" yield_list | yield_from
```

일드 표현식은 [제너레이터](../glossary.md#term-generator) 함수나 [비동기 제너레이터](../glossary.md#term-asynchronous-generator) 함수를 정의할 때 사용되며, 따라서 함수 정의의 바디에서만 사용할 수 있습니다. 함수의 바디에서 일드 표현식을 사용하면 그 함수는 제너레이터 함수가 되고, [`async def`](compound_stmts.md#async-def) 함수의 바디에서 사용하면 그 코루틴 함수는 비동기 제너레이터 함수가 됩니다. 예를 들면:

```python
def gen():  # defines a generator function
    yield 123

async def agen(): # defines an asynchronous generator function
    yield 123
```

둘러싸는 스코프에 대한 부작용으로 인해, `yield` 표현식은 컴프리헨션과 제너레이터 표현식을 구현하는 데 사용되는 묵시적으로 정의된 스코프에 사용될 수 없습니다.

버전 3.8에서 변경: 일드 표현식은 컴프리헨션과 제너레이터 표현식을 구현하는 데 사용되는 묵시적으로 정의된 스코프에서 금지됩니다.

제너레이터 함수는 다음에서 설명합니다. 반면에 비동기 제너레이터 함수는 [비동기 제너레이터 함수](#asynchronous-generator-functions) 섹션에서 별도로 설명합니다.

제너레이터 함수가 호출되면, 제너레이터라고 하는 이터레이터를 반환합니다. 그러면 그 제너레이터가 제너레이터 함수의 실행을 제어합니다. 제너레이터의 메서드 중 하나가 호출될 때 실행이 시작됩니다. 그때, 실행은 첫 번째 일드 표현식까지 진행된 후, 거기에서 다시 일시 중지되고 제너레이터의 호출자에게 [`yield_list`](#grammar-token-python-grammar-yield_list)의 값을, `yield_list`가 생략되었으면 `None`을 반환합니다. 일시 중지된다는 것은, 지역 변수의 현재 연결, 명령 포인터, 내부 평가 스택, 모든 예외 처리의 상태를 포함하는 모든 지역 상태가 보존된다는 뜻입니다. 제너레이터의 메서드 중 하나를 호출하여 실행이 재개되면, 함수는 일드 표현식이 단지 또 하나의 외부 호출인 것처럼 진행될 수 있습니다. 재개된 후의 일드 표현식의 값은 실행을 재개한 메서드에 따라 달라집니다. [`__next__()`](../builtins/stdtypes.md#generator.__next__ "generator.__next__")가 (보통 [`for`](compound_stmts.md#for)나 [`next()`](../builtins/functions.md#next "next") 내장 함수를 통해) 사용되면 결과는 [`None`](../builtins/constants.md#None "None")입니다. 그렇지 않고, [`send()`](../builtins/stdtypes.md#generator.send "generator.send")가 사용되면, 결과는 그 메서드에 전달된 값이 됩니다.

이 모든 것들은 제너레이터 함수를 코루틴과 아주 비슷하게 만듭니다; 여러 번 결과를 만들고, 하나 이상의 진입 지점을 갖고 있으며, 실행이 일시 중지될 수 있습니다. 유일한 차이점은 제너레이터 함수는 yield 한 후에 실행이 어디에서 계속되어야 하는지를 제어할 수 없다는 점입니다; 제어는 항상 제너레이터의 호출자로 전달됩니다.

일드 표현식은 [`try`](compound_stmts.md#try) 구조물의 어디에서건 허락됩니다. 제너레이터가 (참조 횟수가 0이 되거나 가비지 수거됨으로써) 파이널라이즈(finalize)되기 전에 재개되지 않으면, 제너레이터-이터레이터의 [`close()`](../builtins/stdtypes.md#generator.close "generator.close") 메서드가 호출되어, 대기 중인 [`finally`](compound_stmts.md#finally) 절이 실행되도록 허락합니다.

`yield from <expr>` 이 사용될 때, 제공된 표현식은 어터러블이어야 합니다. 그 이터러블을 이터레이트 해서 생성되는 값들은 현재 제너레이터 메서드의 호출자에게 바로 전달됩니다. [`send()`](../builtins/stdtypes.md#generator.send "generator.send") 로 전달된 모든 값과 [`throw()`](../builtins/stdtypes.md#generator.throw "generator.throw") 로 전달된 모든 예외는 밑에 있는(underlying) 이터레이터가 해당 메서드를 갖고 있다면 그곳으로 전달됩니다. 그렇지 않다면, `send()` 는 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError") 나 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 일으키지만, `throw()` 는 전달된 예외를 즉시 일으킨다.

밑에 있는 이러레이터가 완료될 때, 발생하는 [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration") 인스턴스의 [`value`](../builtins/exceptions.md#StopIteration.value "StopIteration.value") 어트리뷰트는 일드 표현식의 값이 됩니다. `StopIteration` 를 일으킬 때 명시적으로 설정되거나, 서브 이터레이터가 제너레이터일 경우는 자동으로 이루어집니다 (서브 제너레이터가 값을 돌려(return)줌으로써).

버전 3.3에서 변경: 서브 이터레이터로 제어 흐름을 위임하는 `yield from <expr>` 를 추가했습니다.

일드 표현식이 대입문의 우변에 홀로 나온다면 괄호를 생략할 수 있습니다.

더 보기

**[PEP 255](https://peps.python.org/pep-0255/) - 간단한 제너레이터**
  파이썬에 제너레이터와 [`yield`](simple_stmts.md#yield) 문을 추가하는 제안.

**[PEP 342](https://peps.python.org/pep-0342/) - 개선된 제너레이터를 통한 코루틴**
  제너레이터의 API와 문법을 개선해서, 간단한 코루틴으로 사용할 수 있도록 만드는 제안.

**[PEP 380](https://peps.python.org/pep-0380/) - 서브 제너레이터로 위임하는 문법**
  [`yield_from`](#grammar-token-python-grammar-yield_from) 문법을 도입하여, 서브 제너레이터로의 위임을 쉽게 만드는 제안.

**[PEP 525](https://peps.python.org/pep-0525/) - 비동기 제너레이터**
  코루틴 함수에 제너레이터 기능을 추가하여 [**PEP 492**](https://peps.python.org/pep-0492/)을 확장한 제안.

#### 6.2.8.1. 사용 예

여기에 제너레이터와 제너레이터 함수의 동작을 시연하는 간단한 예가 있습니다:

```python
>>> def echo(value=None):
...     print("Execution starts when 'next()' is called for the first time.")
...     try:
...         while True:
...             try:
...                 value = (yield value)
...             except Exception as e:
...                 value = e
...     finally:
...         print("Don't forget to clean up when 'close()' is called.")
...
>>> generator = echo(1)
>>> print(next(generator))
Execution starts when 'next()' is called for the first time.
1
>>> print(next(generator))
None
>>> print(generator.send(2))
2
>>> generator.throw(TypeError, "spam")
TypeError('spam',)
>>> generator.close()
Don't forget to clean up when 'close()' is called.
```

`yield from` 을 사용하는 예는, “What’s New in Python.” 에 있는 [PEP 380: Syntax for Delegating to a Subgenerator](https://docs.python.org/3.15/whatsnew/3.3.html#pep-380) 을 보세요.

#### 6.2.8.2. 비동기 제너레이터 함수

[`async def`](compound_stmts.md#async-def) 를 사용한 함수나 메서드에서 일드 표현식의 존재는 그 함수를 [비동기 제너레이터](../glossary.md#term-asynchronous-generator) 함수로 정의합니다.

비동기 제너레이터 함수가 호출되면, 비동기 제너레이터 객체로 알려진 비동기 이터레이터를 돌려줍니다. 그런 다음 그 객체는 제너레이터 함수의 실행을 제어합니다. 비동기 제너레이터 객체는 보통 코루틴 함수의 [`async for`](compound_stmts.md#async-for) 문에서 사용되는데, 제너레이터 객체가 [`for`](compound_stmts.md#for) 문에서 사용되는 방식과 유사합니다.

비동기 제너레이터의 메서드 중 하나를 호출하면 [어웨이터블](../glossary.md#term-awaitable) 객체가 반환되고, 이 객체를 어웨이트 할 때 실행이 시작됩니다. 그때, 실행은 첫 번째 일드 표현식까지 진행된 후, 거기에서 다시 일시 중지되고, 어웨이트 하는 코루틴에 [`yield_list`](#grammar-token-python-grammar-yield_list)의 값을 반환합니다. 제너레이터와 마찬가지로, 일시 중지는 지역 변수의 현재 연결, 명령 포인터, 내부 평가 스택, 모든 예외 처리의 상태를 포함하는 모든 지역 상태가 보존된다는 뜻입니다. 비동기 제너레이터의 메서드가 반환한 다음 객체를 어웨이트 하여 실행이 재개되면, 함수는 일드 표현식이 단지 또 하나의 외부 호출인 것처럼 진행될 수 있습니다. 재개된 후의 일드 표현식의 값은 실행을 재개한 메서드에 따라 달라집니다. [`__anext__()`](../builtins/stdtypes.md#agen.__anext__ "agen.__anext__")가 사용되면 결과는 [`None`](../builtins/constants.md#None "None")입니다. 그렇지 않고, [`asend()`](../builtins/stdtypes.md#agen.asend "agen.asend")가 사용되면, 결과는 그 메서드에 전달된 값이 됩니다.

비동기 제너레이터가 [`break`](simple_stmts.md#break), 호출자 태스크의 취소 또는 다른 예외로 인해 일찍 종료되면, 제너레이터의 비동기 정리 코드가 실행되면서 예기치 않은 컨텍스트에서 예외를 발생시키거나 컨텍스트 변수에 액세스할 수 있습니다. 의존하는 태스크의 수명이 끝난 후이거나, 이벤트 루프가 종료되는 동안일 수 있습니다. 이를 방지하려면, 호출자가 [`aclose()`](../builtins/stdtypes.md#agen.aclose "agen.aclose") 메서드를 호출하여 비동기 제너레이터를 명시적으로 닫아서 제너레이터를 파이널라이즈하고 궁극적으로 이벤트 루프에서 분리해야 합니다.

비동기 제너레이터 함수에서, 일드 표현식은 [`try`](compound_stmts.md#try) 구조물의 어디에서건 허락됩니다. 하지만, 비동기 제너레이터가 (참조 횟수가 0이 되거나 가비지 수거됨으로써) 파이널라이즈되기 전에 재개되지 않으면, `try` 구조물 내의 일드 표현식은 대기 중인 [`finally`](compound_stmts.md#finally) 절을 실행하는 데 실패할 수 있습니다. 이 경우, 비동기 제너레이터-이터레이터의 [`aclose()`](../builtins/stdtypes.md#agen.aclose "agen.aclose") 메서드를 호출하고 그 결과로 얻은 어웨이터블을 실행하여, 대기 중인 `finally` 절이 실행되도록 하는 것은 비동기 제너레이터를 실행하는 이벤트 루프나 스케줄러의 책임입니다.

비동기 제너레이터가 가비지 수거되려고 할 때 파이널리제이션을 처리하려면, 이벤트 루프는 비동기 제너레이터-이터레이터를 받아서 [`aclose()`](../builtins/stdtypes.md#agen.aclose "agen.aclose")가 반환하는 어웨이터블을 예약하는 *파이널라이저* 함수를 정의해야 합니다. 이 *파이널라이저*는 [`sys.set_asyncgen_hooks()`](../library/sys.md#sys.set_asyncgen_hooks "sys.set_asyncgen_hooks")를 호출하여 등록할 수 있습니다. 비동기 제너레이터-이터레이터는 처음 이터레이트 될 때, 파이널리제이션 시 호출하도록 등록된 *파이널라이저*를 저장합니다. *파이널라이저* 메서드의 참조 예는 [Lib/asyncio/base_events.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/base_events.py)에 있는 `asyncio.BaseEventLoop._asyncgen_finalizer_hook`의 구현을 참조하세요.

표현식 `yield from <expr>` 를 비동기 제너레이터 함수에서 사용하는 것은 문법 에러다.

## 6.3. 프라이머리

프라이머리는 언어에서 가장 강하게 결합하는 연산들을 나타냅니다. 문법은 이렇습니다:

```

primary: atom | attributeref | subscription | call
```

### 6.3.1. 어트리뷰트 참조

어트리뷰트 참조는 마침표(period)와 이름이 뒤에 붙은 프라이머리다:

```

attributeref: primary "." identifier
```

프라이머리는 어트리뷰트 참조를 지원하는 형의 객체로 평가되어야 하는데, 대부분의 객체가 이를 지원합니다. 그런 다음 이 객체는 그 이름이 식별자인 어트리뷰트를 생성하도록 요청받습니다. 생성되는 형과 값은 객체에 의해 결정됩니다. 같은 어트리뷰트 참조의 값을 여러 번 구하면 서로 다른 객체가 나올 수 있습니다.

이 생성은 [`__getattribute__()`](datamodel.md#object.__getattribute__ "object.__getattribute__") 메서드나 [`__getattr__()`](datamodel.md#object.__getattr__ "object.__getattr__") 메서드를 재정의하여 사용자 정의할 수 있습니다. `__getattribute__()` 메서드가 먼저 호출되며, 값을 반환하거나 어트리뷰트가 없으면 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")를 발생시킵니다.

[`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")가 발생하고 객체에 `__getattr__()` 메서드가 있으면, 그 메서드가 대체 수단으로 호출됩니다.

### 6.3.2. 서브스크립션과 슬라이싱

*서브스크립션 (subscription)* 문법은 보통 [컨테이너](datamodel.md#sequence-types)에서 요소를 선택하는 데 사용됩니다. 예를 들어, [`dict`](../builtins/stdtypes.md#dict "dict")에서 값을 얻으려면 다음과 같이 합니다:

```python
>>> digits_by_name = {'one': 1, 'two': 2}
>>> digits_by_name['two']  # Subscripting a dictionary using the key 'two'
2
```

서브스크립션 문법에서는, 서브스크립트되는 객체인 [프라이머리](#primaries) 뒤에 대괄호로 둘러싸인 *서브스크립트 (subscript)*가 옵니다. 가장 간단한 경우, 서브스크립트는 하나의 표현식입니다.

서브스크립트되는 객체의 형에 따라, 서브스크립트는 때로 (매핑의 경우) [키](../glossary.md#term-key), (시퀀스의 경우) [인덱스](../glossary.md#term-index) 또는 ([제네릭 형](../glossary.md#term-generic-type)의 경우) *형 인자*라고 불립니다. 문법적으로는, 이들 모두 동등합니다:

```python
>>> colors = ['red', 'blue', 'green', 'black']
>>> colors[3]  # Subscripting a list using the index 3
'black'

>>> list[str]  # Parameterizing the list type using the type argument str
list[str]
```

실행 시간에, 인터프리터는 프라이머리와 서브스크립트의 값을 구하고, 서브스크립트를 인자로 사용하여 프라이머리의 [`__getitem__()`](datamodel.md#object.__getitem__ "object.__getitem__") 또는 [`__class_getitem__()`](datamodel.md#object.__class_getitem__ "object.__class_getitem__") [특수 메서드](../glossary.md#term-special-method)를 호출합니다. 이 메서드 중 어느 것이 호출되는지에 대한 자세한 내용은 [__class_getitem__ 대 __getitem__](datamodel.md#classgetitem-versus-getitem)을 참조하세요.

서브스크립션이 어떻게 작동하는지 보여주기 위해, [`__getitem__()`](datamodel.md#object.__getitem__ "object.__getitem__")을 구현하고 서브스크립트의 값을 출력하는 사용자 정의 객체를 정의할 수 있습니다:

```python
>>> class SubscriptionDemo:
...     def __getitem__(self, key):
...         print(f'subscripted with: {key!r}')
...
>>> demo = SubscriptionDemo()
>>> demo[1]
subscripted with: 1
>>> demo['a' * 3]
subscripted with: 'aaa'
```

내장형이 서브스크립션을 처리하는 방법은 [`__getitem__()`](datamodel.md#object.__getitem__ "object.__getitem__") 설명서를 참조하세요.

서브스크립션은 [대입](simple_stmts.md#assignment)이나 [삭제](simple_stmts.md#del) 문의 타깃으로도 사용할 수 있습니다. 이 경우, 인터프리터는 [`__getitem__()`](datamodel.md#object.__getitem__ "object.__getitem__") 대신 서브스크립트되는 객체의 [`__setitem__()`](datamodel.md#object.__setitem__ "object.__setitem__") 또는 [`__delitem__()`](datamodel.md#object.__delitem__ "object.__delitem__") [특수 메서드](../glossary.md#term-special-method)를 각각 호출합니다.

```python
>>> colors = ['red', 'blue', 'green', 'black']
>>> colors[3] = 'white'  # Setting item at index
>>> colors
['red', 'blue', 'green', 'white']
>>> del colors[3]  # Deleting item at index 3
>>> colors
['red', 'blue', 'green']
```

이어지는 절에서 설명하는 모든 고급 형태의 *서브스크립트*는 대입과 삭제에도 사용할 수 있습니다.

#### 6.3.2.1. 슬라이싱(Slicings)

서브스크립션의 더 고급 형태인 *슬라이싱 (slicing)*은 일반적으로 [시퀀스](datamodel.md#datamodel-sequences)의 일부를 추출하는 데 사용됩니다. 이 형태에서, 서브스크립트는 [슬라이스](../glossary.md#term-slice), 즉 콜론으로 구분된 최대 세 개의 표현식입니다. 어떤 표현식이든 생략할 수 있지만, 슬라이스에는 적어도 하나의 콜론이 있어야 합니다:

```python
>>> number_names = ['zero', 'one', 'two', 'three', 'four', 'five']
>>> number_names[1:3]
['one', 'two']
>>> number_names[1:]
['one', 'two', 'three', 'four', 'five']
>>> number_names[:3]
['zero', 'one', 'two']
>>> number_names[:]
['zero', 'one', 'two', 'three', 'four', 'five']
>>> number_names[::2]
['zero', 'two', 'four']
>>> number_names[:-3]
['zero', 'one', 'two']
>>> del number_names[4:]
>>> number_names
['zero', 'one', 'two', 'three']
```

슬라이스의 값을 구할 때, 인터프리터는 [`slice`](../builtins/functions.md#slice "slice") 객체를 구성하며, 그 [`start`](../builtins/functions.md#slice.start "slice.start"), [`stop`](../builtins/functions.md#slice.stop "slice.stop"), [`step`](../builtins/functions.md#slice.step "slice.step") 어트리뷰트는 각각 콜론 사이에 있는 표현식의 결과입니다. 빠진 표현식은 [`None`](../builtins/constants.md#None "None")으로 평가됩니다. 그런 다음 이 `slice` 객체는 위와 같이 [`__getitem__()`](datamodel.md#object.__getitem__ "object.__getitem__") 또는 [`__class_getitem__()`](datamodel.md#object.__class_getitem__ "object.__class_getitem__") [특수 메서드](../glossary.md#term-special-method)에 전달됩니다.

```python
# continuing with the SubscriptionDemo instance defined above:
>>> demo[2:3]
subscripted with: slice(2, 3, None)
>>> demo[::'spam']
subscripted with: slice(None, None, 'spam')
```

#### 6.3.2.2. 쉼표로 구분된 서브스크립트

서브스크립트는 쉼표로 구분된 두 개 이상의 표현식이나 슬라이스로도 주어질 수 있습니다:

```python
# continuing with the SubscriptionDemo instance defined above:
>>> demo[1, 2, 3]
subscripted with: (1, 2, 3)
>>> demo[1:2, 3]
subscripted with: (slice(1, 2, None), 3)
```

이 형태는 다차원 데이터를 슬라이싱하기 위해 숫자 라이브러리에서 흔히 사용됩니다. 이 경우, 인터프리터는 표현식이나 슬라이스의 결과들로 [`tuple`](../builtins/stdtypes.md#tuple "tuple")을 구성하고, 위와 같이 이 튜플을 [`__getitem__()`](datamodel.md#object.__getitem__ "object.__getitem__") 또는 [`__class_getitem__()`](datamodel.md#object.__class_getitem__ "object.__class_getitem__") [특수 메서드](../glossary.md#term-special-method)에 전달합니다.

요소가 하나인 튜플을 지정하기 위해, 서브스크립트를 하나의 표현식이나 슬라이스 뒤에 쉼표를 붙인 형태로 줄 수도 있습니다:

```python
>>> demo['spam',]
subscripted with: ('spam',)
```

#### 6.3.2.3. “별표가 붙은” 서브스크립션

버전 3.11에 추가: *tuple_slices*의 표현식에 별표를 붙일 수 있습니다. [**PEP 646**](https://peps.python.org/pep-0646/)을 참조하세요.

서브스크립트는 별표가 붙은 표현식도 포함할 수 있습니다. 이 경우, 인터프리터는 결과를 튜플로 언 패킹하고, 이 튜플을 [`__getitem__()`](datamodel.md#object.__getitem__ "object.__getitem__") 또는 [`__class_getitem__()`](datamodel.md#object.__class_getitem__ "object.__class_getitem__")에 전달합니다:

```python
# continuing with the SubscriptionDemo instance defined above:
>>> demo[*range(10)]
subscripted with: (0, 1, 2, 3, 4, 5, 6, 7, 8, 9)
```

별표가 붙은 표현식은 쉼표로 구분된 표현식과 슬라이스와 결합할 수 있습니다:

```python
>>> demo['a', 'b', *range(3), 'c']
subscripted with: ('a', 'b', 0, 1, 2, 'c')
```

#### 6.3.2.4. 서브스크립션의 형식 문법

```

subscription:     primary '[' subscript ']'
subscript:        single_subscript | tuple_subscript
single_subscript: proper_slice | assignment_expression
proper_slice:     [expression] ":" [expression] [ ":" [expression] ]
tuple_subscript:  ','.(single_subscript | starred_expression)+ [',']
```

`|` 연산자가 [순서 있는 선택을 나타낸다](introduction.md#notation)는 것을 상기하세요. 구체적으로, `subscript`에서 두 대안이 모두 일치하면, 첫 번째 것(`single_subscript`)이 우선합니다.

### 6.3.3. 호출

호출은 콜러블 객체 (예를 들어, [함수](../glossary.md#term-function)) 를 빌 수도 있는 [인자](../glossary.md#term-argument) 들의 목록으로 호출합니다.

```

call:                 primary "(" [argument_list [","] | comprehension] ")"
argument_list:        positional_arguments ["," starred_and_keywords]
                        ["," keywords_arguments]
                      | starred_and_keywords ["," keywords_arguments]
                      | keywords_arguments
positional_arguments: positional_item ("," positional_item)*
positional_item:      assignment_expression | "*" expression
starred_and_keywords: ("*" expression | keyword_item)
                      ("," "*" expression | "," keyword_item)*
keywords_arguments:   (keyword_item | "**" expression)
                      ("," keyword_item | "," "**" expression)*
keyword_item:         identifier "=" expression
```

생략할 수 있는 마지막 쉼표가 위치나 키워드 인자 뒤에 나타날 수 있지만, 의미를 바꾸지 않습니다.

프라이머리는 콜러블 객체로 평가되어야 합니다 (사용자 정의 함수, 내장 함수, 내장 객체의 메서드, 클래스 객체, 클래스 인스턴스의 메서드, [`__call__()`](datamodel.md#object.__call__ "object.__call__") 메서드를 가진 모든 객체가 콜러블입니다). 호출을 시도하기 전에 모든 인자 표현식의 값을 구합니다. 형식 [매개변수](../glossary.md#term-parameter) 목록의 문법은 [함수 정의](compound_stmts.md#function) 절을 참조하세요.

키워드 인자가 있으면, 먼저 다음과 같이 위치 인자로 변환됩니다. 먼저, 형식 매개변수에 대해 채워지지 않은 슬롯의 목록이 만들어집니다. N개의 위치 인자가 있으면, 처음 N개의 슬롯에 배치됩니다. 다음으로, 각 키워드 인자에 대해, 식별자를 사용하여 대응하는 슬롯을 결정합니다 (식별자가 첫 번째 형식 매개변수 이름과 같으면 첫 번째 슬롯이 사용되고, 이런 식으로 계속됩니다). 슬롯이 이미 채워져 있으면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 예외가 발생합니다. 그렇지 않으면, 인자를 슬롯에 배치하여 채웁니다 (표현식이 `None`이더라도 슬롯을 채웁니다). 모든 인자가 처리되면, 아직 채워지지 않은 슬롯은 함수 정의에 있는 해당 기본값으로 채워집니다. (기본값은 함수가 정의될 때 한 번만 계산됩니다. 따라서, 기본값으로 사용된 리스트나 딕셔너리와 같은 가변 객체는 해당 슬롯에 대한 인자 값을 지정하지 않는 모든 호출에서 공유됩니다. 일반적으로 이것은 피해야 합니다.) 기본값이 지정되지 않은 채워지지 않은 슬롯이 있으면 `TypeError` 예외가 발생합니다. 그렇지 않으면, 채워진 슬롯의 목록이 호출의 인자 목록으로 사용됩니다.

구현은 위치 매개변수가 이름을 갖지 않아서, 설사 문서화의 목적으로 이름이 붙여졌다 하더라도, 키워드로 공급될 수 없는 내장 함수들을 제공할 수 있습니다. CPython 에서, 인자들을 파싱하기 위해 [`PyArg_ParseTuple()`](https://docs.python.org/3.15/c-api/arg.html#c.PyArg_ParseTuple "PyArg_ParseTuple") 를 사용하는 C로 구현된 함수들이 이 경우입니다.

형식 매개변수 슬롯들보다 많은 위치 인자들이 있으면, `*identifier` 문법을 사용하는 형식 매개변수가 있지 않은 한, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 예외를 일으킵니다; 이 경우, 그 형식 매개변수는 남는 위치 인자들을 포함하는 튜플을 전달받습니다 (또는 남는 위치 인자들이 없으면 빈 튜플).

키워드 인자가 형식 매개변수 이름에 대응하지 않으면, `**identifier` 문법을 사용하는 형식 매개변수가 있지 않은 한, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 예외를 일으킵니다; 이 경우, 그 형식 매개변수는 남는 키워드 인자들을 포함하는 딕셔너리나, 남는 위치기반 인자들이 없으면 빈 (새) 딕셔너리를 전달받습니다.

문법 `*expression` 이 함수 호출에 등장하면, `expression` 의 값은 [이터러블](../glossary.md#term-iterable) 이 되어야 합니다. 이 이터러블의 요소들은, 그것들이 추가의 위치 인자들인 것처럼 취급됩니다. 호출 `f(x1, x2, *y, x3, x4)` 의 경우, *y* 의 값을 구할 때 시퀀스 *y1*, …, *yM* 이 나온다면, 이것은 M+4개의 위치 인자들 *x1*, *x2*, *y1*, …, *yM*, *x3*, *x4* 로 호출하는 것과 동등합니다.

이로 인한 결과는 설사 `*expression` 문법이 명시적인 키워드 인자 *뒤에* 나올 수는 있어도, 키워드 인자 (그리고 모든 `**expression` 인자들 – 아래를 보라) *전에* 처리된다는 것입니다. 그래서:

```python
>>> def f(a, b):
...     print(a, b)
...
>>> f(b=1, *(2,))
2 1
>>> f(a=1, *(2,))
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: f() got multiple values for keyword argument 'a'
>>> f(1, *(2,))
1 2
```

키워드 인자와 `*expression` 문법을 같은 호출에서 함께 사용하는 것은 드문 일이므로, 실제로 이런 혼란은 자주 일어나지 않습니다.

문법 `**expression`이 함수 호출에 등장하면, `expression`은 [매핑](../glossary.md#term-mapping)으로 평가되어야 하며, 그 내용은 추가 키워드 인자로 취급됩니다. 키와 일치하는 매개변수에 이미 (명시적인 키워드 인자나 다른 언 패킹으로부터) 값이 주어졌으면, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 예외가 발생합니다.

`**expression`이 사용될 때, 이 매핑의 각 키는 문자열이어야 합니다. 매핑의 각 값은 키워드 대입이 가능한 형식 매개변수 중 이름이 키와 같은 첫 번째 것에 대입됩니다. 키는 파이썬 식별자일 필요가 없습니다 (예를 들어 `"max-temp °F"`도 허용되지만, 선언될 수 있는 어떤 형식 매개변수와도 일치하지 않습니다). 일치하는 형식 매개변수가 없으면, `**` 매개변수가 있는 경우 키-값 쌍은 이 매개변수에 수집되고, 없는 경우 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 예외가 발생합니다.

문법 `*identifier` 이나 `**identifier` 를 사용하는 형식 매개변수들은 위치 인자 슬롯이나 키워드 인자 아름들로 사용될 수 없습니다.

버전 3.5에서 변경: 함수 호출은 임의의 개수의 `*` and `**` 언 패킹을 받아들이고, 위치 인자들이 이터러블 언 패킹 (`*`) 뒤에 올 수 있고, 키워드 인자가 딕셔너리 언 패킹 (`**`) 뒤에 올 수 있습니다. 최초로 [**PEP 448**](https://peps.python.org/pep-0448/) 에서 제안되었습니다.

호출은 예외를 일으키지 않는 한, 항상 어떤 값을 돌려줍니다, `None` 일 수 있습니다. 이 값이 어떻게 계산되는지는 콜러블 객체의 형에 달려있습니다.

만약 그것이—

**사용자 정의 함수면:**
  인자 목록을 전달하여 함수의 코드 블록이 실행됩니다. 코드 블록이 가장 먼저 하는 일은 형식 매개변수를 인자에 연결하는 것입니다. 이것은 [함수 정의](compound_stmts.md#function) 절에서 설명합니다. 코드 블록이 [`return`](simple_stmts.md#return) 문을 실행하면, 함수 호출의 반환 값이 지정됩니다. `return` 문을 실행하지 않고 실행이 코드 블록의 끝에 도달하면, 반환 값은 `None`입니다.

**내장 함수나 메서드면:**
  결과는 인터프리터에 달려있습니다; 내장 함수와 메서드들에 대한 설명은 [내장 함수(Built-in functions)](../builtins/functions.md#built-in-funcs) 를 보세요.

**클래스 객체면:**
  그 클래스의 새 인스턴스가 반환됩니다.

**클래스 인스턴스 메서드면:**
  대응하는 사용자 정의 함수가 호출되는데, 그 인스턴스가 첫 번째 인자가 되는 하나만큼 더 긴 인자 목록이 전달됩니다.

**클래스 인스턴스면:**
  클래스는 [`__call__()`](datamodel.md#object.__call__ "object.__call__") 메서드를 정의해야 합니다. 그러면 효과는 그 메서드가 호출된 것과 같습니다.

## 6.4. 어웨이트 표현식

[어웨이터블](../glossary.md#term-awaitable) 에서 [코루틴](../glossary.md#term-coroutine) 의 실행을 일시 중지합니다. 오직 [코루틴 함수](../glossary.md#term-coroutine-function) 에서만 사용할 수 있습니다.

```

await_expr: "await" primary
```

버전 3.5에 추가.

## 6.5. 거듭제곱 연산자

거듭제곱 연산자는 그것의 왼쪽에 붙는 일 항 연산자보다 더 강하게 결합합니다; 그것의 오른쪽에 붙는 일 항 연산자보다는 약하게 결합합니다. 문법은 이렇습니다:

```

power: (await_expr | primary) ["**" u_expr]
```

그래서, 괄호가 없는 거듭제곱과 일 항 연산자의 시퀀스에서, 연산자는 오른쪽에서 왼쪽으로 값이 구해집니다 (이것이 피연산자의 값을 구하는 순서를 제약하는 것은 아닙니다): `-1**2` 은 `-1` 이 됩니다.

거듭제곱 연산자는 두 개의 인자로 호출된 내장 [`pow()`](../builtins/functions.md#pow "pow") 함수와 같은 의미를 갖습니다: 왼쪽 인자를 오른쪽 인자만큼 거듭제곱한 값을 산출합니다. 숫자 인자는 먼저 [공통 형으로 변환](../builtins/stdtypes.md#stdtypes-mixed-arithmetic)되고, 결과는 그 형입니다.

int 피연산자의 경우, 두 번째 인자가 음수가 아닌 이상 결과는 피연산자들과 같은 형을 갖습니다; 두 번째 인자가 음수면, 모든 인자는 float로 변환되고, float 결과가 전달됩니다. 예를 들어, `10**2` 는 `100` 를 돌려주지만, `10**-2` 는 `0.01` 를 돌려줍니다.

`0.0` 를 음수로 거듭제곱하면 [`ZeroDivisionError`](../builtins/exceptions.md#ZeroDivisionError "ZeroDivisionError") 를 일으킵니다. 음수를 분수로 거듭제곱하면 복소수([`complex`](../builtins/functions.md#complex "complex"))가 나옵니다. (예전 버전에서는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 를 일으켰습니다.)

이 연산은 특수 [`__pow__()`](datamodel.md#object.__pow__ "object.__pow__")와 [`__rpow__()`](datamodel.md#object.__rpow__ "object.__rpow__") 메서드를 사용하여 사용자 정의할 수 있습니다.

## 6.6. 일 항 산술과 비트 연산

모든 일 항 산술과 비트 연산자는 같은 우선순위를 갖습니다.

```

u_expr: power | "-" u_expr | "+" u_expr | "~" u_expr
```

단항 `-` (마이너스) 연산자는 숫자 인자의 음의 값을 산출합니다. 이 연산은 [`__neg__()`](datamodel.md#object.__neg__ "object.__neg__") 특수 메서드로 재정의할 수 있습니다.

단항 `+` (플러스) 연산자는 숫자 인자를 변경 없이 산출합니다. 이 연산은 [`__pos__()`](datamodel.md#object.__pos__ "object.__pos__") 특수 메서드로 재정의할 수 있습니다.

단항 `~` (반전) 연산자는 정수 인자의 비트 반전을 산출합니다. `x`의 비트 반전은 `-(x+1)`로 정의됩니다. 정수나 [`__invert__()`](datamodel.md#object.__invert__ "object.__invert__") 특수 메서드를 재정의하는 사용자 정의 객체에만 적용됩니다.

세 가지 경우 모두, 인자가 올바른 형을 갖지 않는다면, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 예외가 발생합니다.

## 6.7. 이항 산술 연산

이항 산술 연산자는 관습적인 우선순위를 갖습니다. 이 연산자 중 일부는 일부 비 숫자 형에도 적용됨에 주의해야 합니다. 거듭제곱 연산자와는 별개로, 오직 두 가지 수준만 있는데, 하나는 곱셈형 연산자들이고, 하나는 덧셈형 연산자들입니다.

```

m_expr: u_expr | m_expr "*" u_expr | m_expr "@" m_expr |
        m_expr "//" u_expr | m_expr "/" u_expr |
        m_expr "%" u_expr
a_expr: m_expr | a_expr "+" m_expr | a_expr "-" m_expr
```

`*` (곱셈) 연산자는 인자들의 곱을 산출합니다. 인자들은 모두 숫자이거나, 한 인자는 정수이고 다른 인자는 시퀀스여야 합니다. 전자의 경우, 숫자들은 [공통 실수형으로 변환](../builtins/stdtypes.md#stdtypes-mixed-arithmetic)된 다음 함께 곱해집니다. 후자의 경우, 시퀀스의 반복이 수행됩니다. 음의 반복 계수는 빈 시퀀스를 만듭니다.

이 연산은 특수 [`__mul__()`](datamodel.md#object.__mul__ "object.__mul__")과 [`__rmul__()`](datamodel.md#object.__rmul__ "object.__rmul__") 메서드를 사용하여 사용자 정의할 수 있습니다.

버전 3.14에서 변경: 한 피연산자만 복소수이면, 다른 피연산자는 부동 소수점 수로 변환됩니다.

`@` (at) 연산자는 행렬 곱셈에 사용하려는 것입니다. 파이썬의 내장형들 어느 것도 이 연산자를 구현하지 않습니다.

이 연산은 특수 [`__matmul__()`](datamodel.md#object.__matmul__ "object.__matmul__")과 [`__rmatmul__()`](datamodel.md#object.__rmatmul__ "object.__rmatmul__") 메서드를 사용하여 사용자 정의할 수 있습니다.

버전 3.5에 추가.

`/` (나눗셈)와 `//` (정수 나눗셈, floor division) 연산자는 인자들의 몫을 산출합니다. 숫자 인자들은 먼저 [공통 형으로 변환](../builtins/stdtypes.md#stdtypes-mixed-arithmetic)됩니다. 정수의 나눗셈은 실수를 산출하고, 정수의 정수 나눗셈은 정수를 산출합니다. 그 결과는 수학적 나눗셈의 결과에 ‘floor’ 함수를 적용한 것입니다. 0으로 나누면 [`ZeroDivisionError`](../builtins/exceptions.md#ZeroDivisionError "ZeroDivisionError") 예외가 발생합니다.

나눗셈 연산은 특수 [`__truediv__()`](datamodel.md#object.__truediv__ "object.__truediv__")와 [`__rtruediv__()`](datamodel.md#object.__rtruediv__ "object.__rtruediv__") 메서드를 사용하여 사용자 정의할 수 있습니다. 정수 나눗셈 연산은 특수 [`__floordiv__()`](datamodel.md#object.__floordiv__ "object.__floordiv__")와 [`__rfloordiv__()`](datamodel.md#object.__rfloordiv__ "object.__rfloordiv__") 메서드를 사용하여 사용자 정의할 수 있습니다.

`%` (모듈로) 연산자는 첫 번째 인자를 두 번째 인자로 나눈 나머지를 산출합니다. 숫자 인자들은 먼저 [공통 형으로 변환](../builtins/stdtypes.md#stdtypes-mixed-arithmetic)됩니다. 오른쪽 인자가 0이면 [`ZeroDivisionError`](../builtins/exceptions.md#ZeroDivisionError "ZeroDivisionError") 예외가 발생합니다. 인자들은 부동 소수점 수일 수 있습니다. 예를 들어, `3.14%0.7`은 `0.34`와 같습니다 (`3.14`가 `4*0.7 + 0.34`와 같기 때문입니다). 모듈로 연산자는 항상 두 번째 피연산자와 같은 부호를 갖는 결과(또는 0)를 산출합니다. 결과의 절댓값은 두 번째 피연산자의 절댓값보다 엄격히 작습니다 [[1]](#id22).

정수 나눗셈과 모듈로 연산자는 다음과 같은 항등식으로 연결되어 있습니다: `x == (x//y)*y + (x%y)`. 정수 나눗셈과 모듈로는 내장 함수 [`divmod()`](../builtins/functions.md#divmod "divmod") 와도 연결되어 있습니다: `divmod(x, y) == (x//y, x%y)`. [[2]](#id23).

숫자들에 대해 모듈로 연산을 수행하는 것에 더해, `%` 연산자는 예전 스타일의 문자열 포매팅 (인터폴레이션이라고도 알려져 있습니다)을 수행하기 위해 문자열 객체에 의해 다시 정의됩니다. 문자열 포매팅의 문법은 파이썬 라이브러리 레퍼런스의 섹션 [printf 스타일 문자열 포매팅](../builtins/stdtypes.md#old-string-formatting) 에서 설명합니다.

*모듈로* 연산은 특수 [`__mod__()`](datamodel.md#object.__mod__ "object.__mod__")와 [`__rmod__()`](datamodel.md#object.__rmod__ "object.__rmod__") 메서드를 사용하여 사용자 정의할 수 있습니다.

정수 나눗셈 연산자, 모듈로 연산자, [`divmod()`](../builtins/functions.md#divmod "divmod") 함수는 복소수에 대해서는 정의되지 않습니다. 대신, 적절하다면 [`abs()`](../builtins/functions.md#abs "abs") 함수를 사용하여 부동 소수점 수로 변환하세요.

`+` (덧셈) 연산자는 인자들의 합을 산출합니다. 인자들은 모두 숫자이거나 모두 같은 형의 시퀀스여야 합니다. 전자의 경우, 숫자들은 [공통 실수형으로 변환](../builtins/stdtypes.md#stdtypes-mixed-arithmetic)된 다음 함께 더해집니다. 후자의 경우, 시퀀스들이 이어붙여집니다.

이 연산은 특수 [`__add__()`](datamodel.md#object.__add__ "object.__add__")와 [`__radd__()`](datamodel.md#object.__radd__ "object.__radd__") 메서드를 사용하여 사용자 정의할 수 있습니다.

버전 3.14에서 변경: 한 피연산자만 복소수이면, 다른 피연산자는 부동 소수점 수로 변환됩니다.

`-` (뺄셈) 연산자는 인자들의 차를 산출합니다. 숫자 인자들은 먼저 [공통 실수형으로 변환](../builtins/stdtypes.md#stdtypes-mixed-arithmetic)됩니다.

이 연산은 특수 [`__sub__()`](datamodel.md#object.__sub__ "object.__sub__")와 [`__rsub__()`](datamodel.md#object.__rsub__ "object.__rsub__") 메서드를 사용하여 사용자 정의할 수 있습니다.

버전 3.14에서 변경: 한 피연산자만 복소수이면, 다른 피연산자는 부동 소수점 수로 변환됩니다.

## 6.8. 시프트 연산

시프트 연산은 산술 연산보다 낮은 우선순위를 갖습니다.

```

shift_expr: a_expr | shift_expr ("<<" | ">>") a_expr
```

이 연산들은 정수들을 인자로 받아들입니다. 첫 번째 인자를 두 번째 인자로 주어진 비트 수만큼 왼쪽이나 오른쪽으로 밉니다(shift).

왼쪽 시프트 연산은 특수 [`__lshift__()`](datamodel.md#object.__lshift__ "object.__lshift__")와 [`__rlshift__()`](datamodel.md#object.__rlshift__ "object.__rlshift__") 메서드를 사용하여 사용자 정의할 수 있습니다. 오른쪽 시프트 연산은 특수 [`__rshift__()`](datamodel.md#object.__rshift__ "object.__rshift__")와 [`__rrshift__()`](datamodel.md#object.__rrshift__ "object.__rrshift__") 메서드를 사용하여 사용자 정의할 수 있습니다.

오른쪽으로 *n* 비트 시프트 하는 것은 `pow(2,n)` 로 정수 나눗셈하는 것으로 정의됩니다. 왼쪽으로 *n* 비트 시프트 하는 것은 `pow(2,n)` 를 곱하는 것으로 정의됩니다.

## 6.9. 이항 비트 연산

세 개의 비트 연산은 각기 다른 우선순위를 갖습니다:

```

and_expr: shift_expr | and_expr "&" shift_expr
xor_expr: and_expr | xor_expr "^" and_expr
or_expr:  xor_expr | or_expr "|" xor_expr
```

`&` 연산자는 인자들의 비트 AND를 산출합니다. 인자들은 정수이거나, 그중 하나가 [`__and__()`](datamodel.md#object.__and__ "object.__and__") 또는 [`__rand__()`](datamodel.md#object.__rand__ "object.__rand__") 특수 메서드를 재정의하는 사용자 정의 객체여야 합니다.

`^` 연산자는 인자들의 비트 XOR(배타적 OR)을 산출합니다. 인자들은 정수이거나, 그중 하나가 [`__xor__()`](datamodel.md#object.__xor__ "object.__xor__") 또는 [`__rxor__()`](datamodel.md#object.__rxor__ "object.__rxor__") 특수 메서드를 재정의하는 사용자 정의 객체여야 합니다.

`|` 연산자는 인자들의 비트 (포함적) OR을 산출합니다. 인자들은 정수이거나, 그중 하나가 [`__or__()`](datamodel.md#object.__or__ "object.__or__") 또는 [`__ror__()`](datamodel.md#object.__ror__ "object.__ror__") 특수 메서드를 재정의하는 사용자 정의 객체여야 합니다.

## 6.10. 비교

C와는 달리, 파이썬에서 모든 비교 연산은 같은 우선순위를 갖는데, 산술, 시프팅, 비트 연산들보다 낮습니다. 또한, C와는 달리, `a < b < c` 와 같은 표현식이 수학에서와 같은 방식으로 해석됩니다.

```

comparison:    or_expr (comp_operator or_expr)*
comp_operator: "<" | ">" | "==" | ">=" | "<=" | "!="
               | "is" ["not"] | ["not"] "in"
```

비교는 불리언 값 `True` 또는 `False`를 산출합니다. 사용자 정의 *풍부한 비교 메서드 (rich comparison methods)*는 불리언이 아닌 값을 반환할 수 있습니다. 이 경우 파이썬은 불리언 문맥에서 그런 값에 대해 [`bool()`](../builtins/functions.md#bool "bool")을 호출합니다.

비교는 자유롭게 연결될 수 있습니다, 예를 들어, `x < y <= z` 는 `x < y and y <= z` 와 동등한데, 차이점은 `y` 의 값을 오직 한 번만 구한다는 것입니다 (하지만 두 경우 모두 `x < y` 가 거짓이면 `z` 의 값은 구하지 않습니다).

형식적으로, *a*, *b*, *c*, …, *y*, *z* 가 표현식이고, *op1*, *op2*, …, *opN* 가 비교 연산자면, `a op1 b op2 c ... y opN z` 는 각 표현식의 값을 최대 한 번만 구한다는 점을 제외하고는 `a op1 b and b op2 c and ... y opN z` 와 동등합니다.

`a op1 b op2 c` 가 *a* 와 *c* 간의 어떤 종류의 비교도 암시하지 않기 때문에, 예를 들어, `x < y > z` 이 완벽하게 (아마 이쁘지는 않더라도) 올바르다는 것에 주의해야 합니다.

### 6.10.1. 값 비교

연산자 `<`, `>`, `==`, `>=`, `<=`, `!=` 는 두 객체의 값을 비교합니다. 객체들이 같은 형일 필요는 없습니다.

[객체, 값, 형](datamodel.md#objects) 장은 객체들이 (형과 아이덴티티에 더해) 값을 갖는다고 말하고 있습니다. 파이썬에서 객체의 값은 좀 추상적인 개념입니다: 예를 들어, 객체의 값에 대한 규범적인(canonical) 액세스 방법은 없습니다. 또한, 객체의 값이 특별한 방식(예를 들어, 모든 데이터 어트리뷰트로 구성되는 것)으로 구성되어야 한다는 요구 사항도 없습니다. 비교 연산자는 객체의 값이 무엇인지에 대한 특정한 종류의 개념을 구현합니다. 객체의 값을 비교를 통해 간접적으로 정의한다고 생각해도 좋습니다.

모든 형은 [`object`](../builtins/functions.md#object "object")의 (직접적이거나 간접적인) 서브 형이므로, `object`의 기본 비교 동작을 상속합니다. 형은 [기본적인 커스터마이제이션](datamodel.md#customization)에서 설명하는 [`__lt__()`](datamodel.md#object.__lt__ "object.__lt__")와 같은 *풍부한 비교 메서드 (rich comparison methods)*를 구현하여 비교 동작을 사용자 정의할 수 있습니다.

동등 비교 (`==` 와 `!=`) 의 기본 동작은 객체의 아이덴티티에 기반을 둡니다. 그래서, 같은 아이덴티티를 갖는 인스턴스 간의 동등 비교는 같음을 주고, 다른 아이덴티티를 갖는 인스턴스 간의 동등 비교는 다름을 줍니다. 이 기본 동작의 동기는 모든 객체가 반사적(reflexive) (즉, `x is y` 는 `x == y` 를 암시합니다) 이도록 만들고자 하는 욕구입니다.

기본 대소 비교(order comparison) (`<`, `>`, `<=`, `>=`) 는 제공되지 않습니다; 시도하면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 일으킵니다. 이 기본 동작의 동기는 동등함과 유사한 항등 관계가 없다는 것입니다.

다른 아이덴티티를 갖는 인스턴스들이 항상 서로 다르다는, 기본 동등 비교의 동작은, 객체의 값과 값 기반의 동등함에 대한 나름의 정의를 가진 형들이 필요로 하는 것과는 크게 다를 수 있습니다. 그런 형들은 자신의 비교 동작을 커스터마이즈 할 필요가 있고, 사실 많은 내장형이 그렇게 하고 있습니다.

다음 목록은 가장 중요한 내장형들의 비교 동작을 기술합니다.

- 내장 숫자 형 (([숫자 형 — int, float, complex](../builtins/stdtypes.md#typesnumeric))) 과 표준 라이브러리 형 [`fractions.Fraction`](../library/fractions.md#fractions.Fraction "fractions.Fraction") 과 [`decimal.Decimal`](../library/decimal.md#decimal.Decimal "decimal.Decimal") 에 속하는 숫자들은, 복소수가 대소 비교를 지원하지 않는다는 제약 사항만 빼고는, 같거나 다른 형들 간의 비교가 가능합니다. 관련된 형들의 한계 안에서, 정밀도의 손실 없이 수학적으로 (알고리즘 적으로) 올바르게 비교합니다.

  `float('NaN')`과 같은 NaN(not-a-number) 부동 소수점 수는 특별합니다. 숫자와 NaN 값의 모든 순서 비교는 거짓입니다. 직관에 반하는 결과 중 하나는 NaN 값이 자신과 같지 않다는 것입니다. 예를 들어, `x = float('NaN')`이면, `3 < x`, `x < 3`, `x == x`는 모두 거짓이고, `x != x`는 참입니다. 이 동작은 IEEE 754를 준수합니다. `Decimal('NaN')`과 같은 [`decimal.Decimal`](../library/decimal.md#decimal.Decimal "decimal.Decimal")의 NaN 값에도 비슷한 동작이 적용됩니다. [`decimal`](../library/decimal.md#module-decimal "decimal: Implementation of the General Decimal Arithmetic Specification.") 설명서의 [특수 값](../library/decimal.md#decimal-notes-specials) 절을 참조하세요.
- `None`과 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")는 싱글톤입니다. [**PEP 8**](https://peps.python.org/pep-0008/)은 싱글톤에 대한 비교는 항상 `is`나 `is not`으로 해야 하며, 절대 동등 연산자로 하지 말라고 조언합니다.
- 바이너리 시퀀스들 ([`bytes`](../builtins/stdtypes.md#bytes "bytes") 나 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 의 인스턴스들)은 형을 건너 상호 비교될 수 있습니다. 이것들은 요소들의 숫자 값을 사용해서 사전식으로(lexicographically) 비교합니다.
- 문자열들 ([`str`](../builtins/stdtypes.md#str "str") 의 인스턴스들) 은 문자들의 유니코드 코드 포인트(Unicode code points) (내장 함수 [`ord()`](../builtins/functions.md#ord "ord") 의 결과)를 사용해서 사전식으로 비교합니다. [[3]](#id24)

  문자열과 바이너리 시퀀스는 직접 비교할 수 없습니다.
- 시퀀스들 ([`tuple`](../builtins/stdtypes.md#tuple "tuple"), [`list`](../builtins/stdtypes.md#list "list"), [`range`](../builtins/stdtypes.md#range "range") 의 인스턴스들)은 같은 형끼리 비교될 수 있는데, range는 대소 비교를 지원하지 않습니다. 서로 다른 형들 간의 동등 비교는 다름을 주고, 서로 다른 형들 간의 대소 비교는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 일으킵니다.

  시퀀스는 대응하는 요소 간의 비교를 사용해서 사전적으로 비교합니다. 내장 컨테이너는 일반적으로 동일한(identical) 객체가 자신과 같다고(equal) 가정합니다. 이를 통해 동일한 객체에 대한 동등성(equality) 검사를 우회하여 성능을 개선하고 내부 불변성을 유지합니다.

  내장 컬렉션들의 사전적인 비교는 다음과 같이 이루어집니다:

  - 두 컬렉션이 같다고 비교되기 위해서는, 같은 형이고, 길이가 같고, 대응하는 요소들의 각 쌍이 같다고 비교되어야 합니다 (예를 들어, `[1,2] == (1,2)` 는 거짓인데, 형이 다르기 때문입니다).
  - 대소 비교를 지원하는 컬렉션들은 첫 번째로 다른 요소들과 같은 순서를 줍니다 (예를 들어, `[1,2,x] <= [1,2,y]` 는 `x <= y` 와 같은 값입니다). 대응하는 요소가 없는 경우 더 짧은 컬렉션이 작다고 비교됩니다 (예를 들어, `[1,2] < [1,2,3]` 은 참입니다).
- 매핑([`dict`](../builtins/stdtypes.md#dict "dict")의 인스턴스)은 같은 `(key, value)` 쌍을 가지고 있을 때, 그리고 그때만 같다고 비교됩니다. 키와 값의 동등 비교는 반사성을 강제합니다.

  대소 비교 (`<`, `>`, `<=`, `>=`) 는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 일으킵니다.
- 집합들 ([`set`](../builtins/stdtypes.md#set "set") 이나 [`frozenset`](../builtins/stdtypes.md#frozenset "frozenset") 의 인스턴스들)은 같은 형들과 서로 다른 형들 간에 비교될 수 있습니다.

  이것들은 부분집합(subset)과 상위집합(superset)을 뜻하는 대소비교 연산자들을 정의합니다. 이 관계는 전 순서(total ordering)를 정의하지 않습니다 (예를 들어, 두 집합 `{1,2}` 와 `{2,3}` 는 다르면서도, 하나가 다른 하나의 부분집합이지도, 하나가 다른 하나의 상위집합이지도 않습니다). 따라서, 전 순서에 의존하는 함수의 인자로는 적합하지 않습니다 (예를 들어, [`min()`](../builtins/functions.md#min "min"), [`max()`](../builtins/functions.md#max "max"), [`sorted()`](../builtins/functions.md#sorted "sorted") 에 입력으로 집합의 리스트를 제공하면 정의되지 않은 결과를 줍니다).

  집합의 비교는 그 요소들의 반사성을 강제합니다.
- 대부분의 다른 내장형들은 비교 메서드들을 구현하지 않기 때문에, 기본 비교 동작을 계승합니다.

비교 동작을 커스터마이즈하는 사용자 정의 클래스들은 가능하다면 몇 가지 일관성 규칙을 준수해야 합니다:

- 동등 비교는 반사적(reflexive)이어야 합니다. 다른 말로 표현하면, 아이덴티티가 같은 객체는 같다고 비교되어야 합니다:

  > `x is y` 면 `x == y` 다.
- 비교는 대칭적(symmetric)이어야 합니다. 다른 말로 표현하면, 다음과 같은 표현식은 같은 결과를 주어야 합니다:

  > `x == y` 와 `y == x`
  >
  > `x != y` 와 `y != x`
  >
  > `x < y` 와 `y > x`
  >
  > `x <= y` 와 `y >= x`
- 비교는 추이적(transitive)이어야 합니다. 다음 (철저하지 않은) 예들이 이것을 예증합니다:

  > `x > y and y > z` 면 `x > z` 다
  >
  > `x < y and y <= z` 면 `x < z` 다
- 역 비교는 논리적 부정이 되어야 합니다. 다른 말로 표현하면, 다음 표현식들이 같은 값을 주어야 합니다:

  > `x == y` 와 `not x != y`
  >
  > `x < y` 와 `not x >= y` (전 순서의 경우)
  >
  > `x > y` 와 `not x <= y` (전 순서의 경우)

  마지막 두 표현식은 전 순서 컬렉션에 적용됩니다 (예를 들어, 시퀀스에는 적용되지만, 집합이나 매핑에는 적용되지 않습니다). [`@total_ordering`](../library/functools.md#functools.total_ordering "functools.total_ordering") 데코레이터도 참조하세요.
- [`hash()`](../builtins/functions.md#hash "hash") 결과는 동등성과 일관성을 유지해야 합니다. 같은 객체들은 같은 해시값을 같거나 해시 불가능으로 지정되어야 합니다.

파이썬은 이 일관성 규칙들을 강제하지 않습니다. 사실 NaN 값들은 이 규칙을 따르지 않는 예입니다.

### 6.10.2. 멤버십 검사 연산

연산자 [`in`](#in) 과 [`not in`](#not-in) 은 멤버십을 검사합니다. `x in s` 는 *x* 가 *s* 의 멤버일 때 `True` 를, 그렇지 않을 때 `False` 를 줍니다. `x not in s` 은 `x in s` 의 부정을 줍니다. 딕셔너리 뿐만 아니라 모든 내장 시퀀스들과 집합 형들이 이것을 지원하는데, 딕셔너리의 경우는 `in` 이 딕셔너리에 주어진 키가 있는지 검사합니다. list, tuple, set, frozenset, dict, collections.deque 와 같은 컨테이너형들의 경우, 표현식 `x in y` 는 `any(x is e or x == e for e in y)` 와 동등합니다.

문자열과 바이트열 형의 경우, `x in y` 는 *x* 가 *y* 의 부분 문자열(substring)인 경우, 그리고 오직 그 경우만 `True` 입니다. 동등한 검사는 `y.find(x) != -1` 입니다. 빈 문자열은 항상 다른 문자열들의 부분 문자열로 취급되기 때문에, `"" in "abc"` 은 `True` 를 돌려줍니다.

[`__contains__()`](datamodel.md#object.__contains__ "object.__contains__") 메서드를 정의하는 사용자 정의 클래스의 경우, `x in y`는 `y.__contains__(x)`가 참으로 평가되는 값을 반환하면 `True`를, 그렇지 않으면 `False`를 반환합니다.

[`__contains__()`](datamodel.md#object.__contains__ "object.__contains__")를 정의하지 않지만 [`__iter__()`](datamodel.md#object.__iter__ "object.__iter__")를 정의하는 사용자 정의 클래스의 경우, `y`를 이터레이트 하는 동안 표현식 `x is z or x == z`가 참인 어떤 값 `z`가 생성되면 `x in y`는 `True`입니다. 이터레이션 중에 예외가 발생하면, [`in`](#in)이 그 예외를 발생시킨 것과 같습니다.

마지막으로, 이전 스타일의 이터레이션 프로토콜을 시도합니다: 클래스가 [`__getitem__()`](datamodel.md#object.__getitem__ "object.__getitem__")을 정의하면, `x is y[i] or x == y[i]`를 만족하는 음이 아닌 정수 인덱스 *i*가 있고, 그보다 작은 정수 인덱스가 [`IndexError`](../builtins/exceptions.md#IndexError "IndexError") 예외를 발생시키지 않을 때, 그리고 그때만 `x in y`가 `True`입니다. (다른 예외가 발생하면, [`in`](#in)이 그 예외를 발생시킨 것과 같습니다).

연산자 [`not in`](#not-in) 은 [`in`](#in) 의 논리적 부정으로 정의됩니다.

### 6.10.3. 아이덴티티 비교

연산자 [`is`](#is) 와 [`is not`](#is-not) 은 객체의 아이덴티티를 검사합니다: `x is y` 는 *x* 와 *y* 가 아이덴티티가 같은 객체일 때, 그리고 오직 그 경우만 참입니다. 객체의 아이덴티티는 [`id()`](../builtins/functions.md#id "id") 함수를 사용해서 결정됩니다. `x is not y` 은 논리적 부정 값을 줍니다. [[4]](#id25)

## 6.11. 논리 연산(Boolean operations)

```

or_test:  and_test | or_test "or" and_test
and_test: not_test | and_test "and" not_test
not_test: comparison | "not" not_test
```

불리언 연산의 문맥에서, 그리고 표현식이 제어 흐름문에서 사용될 때도, 다음 값들은 거짓으로 해석됩니다: `False`, `None`, 모든 형의 숫자 0, 빈 문자열과 컨테이너(문자열, 튜플, 리스트, 딕셔너리, 집합, 불변 집합을 포함합니다). 다른 모든 값은 참으로 해석됩니다. 사용자 정의 객체는 [`__bool__()`](datamodel.md#object.__bool__ "object.__bool__") 메서드를 제공하여 논릿값을 사용자 정의할 수 있습니다.

연산자 [`not`](#not) 은 그 인자가 거짓이면 `True` 를, 그렇지 않으면 `False` 를 줍니다.

표현식 `x and y` 는 먼저 *x* 의 값을 구합니다; *x* 가 거짓이면 그 값을 돌려줍니다; 그렇지 않으면 *y* 의 값을 구한 후에 그 결과를 돌려줍니다.

표현식 `x or y` 는 먼저 *x* 의 값을 구합니다; *x* 가 참이면 그 값을 돌려줍니다. 그렇지 않으면 *y* 의 값을 구한 후에 그 결과를 돌려줍니다.

[`and`](#and) 와 [`or`](#or) 어느 것도 반환 값이나 그 형을 `False` 와 `True` 로 제한하지 않고, 대신 마지막에 값이 구해진 인자를 돌려줌에 주의해야 합니다. 이것은 때로 쓸모가 있습니다, 예를 들어 `s` 가 문자열이고 비어 있으면 기본값으로 대체되어야 한다면, 표현식 `s or 'foo'` 는 원하는 값을 제공합니다. [`not`](#not) 은 새 값을 만들어야 하므로, 그 인자의 형과 관계없이 논리값(boolean value)을 돌려줍니다 (예를 들어, `not 'foo'` 는 `''` 가 아니라 `False` 를 만듭니다.)

## 6.12. 대입 표현식

```

assignment_expression: [identifier ":="] expression
```

대입 표현식(때로 “명명된 표현식” 또는 “바다코끼리”라고도 합니다)은 [`expression`](#grammar-token-python-grammar-expression)을 [`identifier`](lexical_analysis.md#grammar-token-python-grammar-identifier)에 대입하면서, `expression`의 값도 반환합니다.

일반적인 사용 사례 중 하나는 일치하는 정규식을 처리할 때입니다:

```python
if matching := pattern.search(data):
    do_something(matching)
```

또는, 청크로 파일 스트림을 처리할 때:

```python
while chunk := file.read(9000):
    process(chunk)
```

대입 표현식은 표현식 문으로 사용될 때, 그리고 슬라이싱, 조건, 람다, 키워드 인자, 컴프리헨션의 if 표현식과 `assert`, `with`, `assignment` 문에서 하위 표현식으로 사용될 때 괄호로 둘러싸야 합니다. `if`와 `while` 문을 포함하여 대입 표현식을 사용할 수 있는 다른 모든 곳에서는 괄호가 필요하지 않습니다.

버전 3.8에 추가: 대입 표현식에 대한 더 자세한 내용은 [**PEP 572**](https://peps.python.org/pep-0572/)를 참조하세요.

## 6.13. 조건 표현식(Conditional expressions)

```

conditional_expression: or_test ["if" or_test "else" expression]
expression:             conditional_expression | lambda_expr
```

조건 표현식(때로 “삼항 연산자”라고 합니다)은 if-else 문의 대안입니다. 표현식이므로, 값을 반환하며 하위 표현식으로 나타날 수 있습니다.

표현식 `x if C else y` 은 먼저 *x* 대신에 조건 *C* 의 값을 구합니다. *C* 가 참이면, *x* 의 값이 구해지고 그 값을 돌려줍니다; 그렇지 않으면, *y* 의 값을 구한 후에 그 결과를 돌려줍니다.

조건 표현식은 오른쪽에서 왼쪽으로 묶이므로, `a if b else c if d else e`는 `a if b else (c if d else e)`를 의미합니다:

```python
>>> n = 2
>>> print('positive' if n > 0
...       else 'negative' if n < 0
...       else 'zero')
positive
```

조건 표현식에 대한 더 자세한 내용은 [**PEP 308**](https://peps.python.org/pep-0308/) 를 참조하세요.

## 6.14. 람다(Lambdas)

```

lambda_expr: "lambda" [parameter_list] ":" expression
```

람다 표현식은 (때로 람다 형식(lambda forms)이라고 불립니다) 이름 없는 함수를 만드는 데 사용됩니다. 표현식 `lambda parameters: expression` 는 함수 객체를 줍니다. 이 이름 없는 객체는 이렇게 정의된 함수 객체처럼 동작합니다:

```text
def <lambda>(parameters):
    return expression
```

매개변수 목록의 문법은 [함수 정의](compound_stmts.md#function) 섹션을 보세요. 람다 표현식으로 만들어진 함수는 문장(statements)이나 어노테이션(annotations)을 포함할 수 없음에 주의해야 합니다.

## 6.15. 표현식 목록(Expression lists)

```

starred_expression:       "*" or_expr | expression
flexible_expression:      assignment_expression | starred_expression
flexible_expression_list: flexible_expression ("," flexible_expression)* [","]
starred_expression_list:  starred_expression ("," starred_expression)* [","]
expression_list:          expression ("," expression)* [","]
yield_list:               expression_list | starred_expression "," [starred_expression_list]
```

리스트나 집합 디스플레이의 일부일 때를 제외하고, 최소한 하나의 쉼표를 포함하는 표현식 목록은 튜플을 줍니다. 튜플의 길이는 목록에 있는 표현식의 개수입니다. 표현식들은 왼쪽에서 오른쪽으로 값이 구해집니다.

후행 쉼표는 `1,`와 같이 항목이 하나인 튜플을 만들 때만 필요합니다. 다른 모든 경우에는 선택적입니다. 후행 쉼표가 없는 하나의 표현식은 튜플을 만들지 않고, 그 표현식의 값을 산출합니다. (빈 튜플을 만들려면, 빈 괄호 쌍 `\ ()`를 사용하세요.)

### 6.15.1. 이터러블 언 패킹

표현식 목록이나 튜플, 리스트, 집합 디스플레이에서, 모든 표현식 앞에 애스터리스크(`*`)를 붙일 수 있습니다. 이는 *이터러블 언 패킹 (iterable unpacking)*을 나타냅니다.

실행 시간에, 애스터리스크가 앞에 붙은 표현식은 [이터러블](../glossary.md#term-iterable)로 평가되어야 합니다. 이 이터러블은 항목들의 시퀀스로 확장되어, 언 패킹 지점에서 새 튜플, 리스트 또는 집합에 포함됩니다.

버전 3.5에 추가: 표현식 목록에서의 이터러블 언 패킹, [**PEP 448**](https://peps.python.org/pep-0448/) 에서 최초로 제안되었습니다.

버전 3.11에 추가: 표현식 목록의 모든 항목에 별표를 붙일 수 있습니다. [**PEP 646**](https://peps.python.org/pep-0646/)을 참조하세요.

## 6.16. 값을 구하는 순서

파이썬은 왼쪽에서 오른쪽으로 표현식의 값을 구합니다. 대입의 값을 구하는 동안, 우변의 값이 좌변보다 먼저 구해짐에 주목하십시오.

다음 줄들에서, 표현식은 그들의 끝에 붙은 숫자들의 순서대로 값이 구해집니다:

```python
expr1, expr2, expr3, expr4
(expr1, expr2, expr3, expr4)
{expr1: expr2, expr3: expr4}
expr1 + expr2 * (expr3 - expr4)
expr1(expr2, expr3, *expr4, **expr5)
expr3, expr4 = expr1, expr2
```

## 6.17. 연산자 우선순위

다음 표는 파이썬의 연산자 우선순위를 가장 높은 우선순위(가장 강하게 결합함)에서 가장 낮은 우선순위(가장 약하게 결합함)의 순서로 요약합니다. 같은 칸에 있는 연산자들은 같은 우선순위를 갖습니다. 문법이 명시적으로 주어지지 않는 한, 연산자는 이항입니다. 같은 칸에 있는 연산자들은 왼쪽에서 오른쪽으로 묶입니다 (오른쪽에서 왼쪽으로 묶이는 거듭제곱과 조건 표현식은 예외입니다).

비교, 멤버십 검사, 아이덴티티 검사들은 모두 같은 우선순위를 갖고 [비교](#comparisons) 섹션에서 설명한 것처럼 왼쪽에서 오른쪽으로 이어붙이기(chaining) 하는 기능을 갖습니다.

| 연산자 | 설명 |
| --- | --- |
| `(expressions...)`,  `[expressions...]`, `{key: value...}`, `{expressions...}` | 결합(binding) 또는 괄호 친 표현식, 리스트 디스플레이, 딕셔너리 디스플레이, 집합 디스플레이 |
| `x[index]`, `x[index:index]` `x(arguments...)`, `x.attribute` | 서브스크립션 (슬라이싱 포함), 호출, 어트리뷰트 참조 |
| [`await x`](#await) | 어웨이트 표현식 |
| `**` | 거듭제곱 [[5]](#id26) |
| `+x`, `-x`, `~x` | 양, 음, 비트 NOT |
| `*`, `@`, `/`, `//`, `%` | 곱셈, 행렬 곱셈, 나눗셈, 정수 나눗셈, 나머지 [[6]](#id27) |
| `+`, `-` | 덧셈과 뺄셈 |
| `<<`, `>>` | 시프트 |
| `&` | 비트 AND |
| `^` | 비트 XOR |
| `|` | 비트 OR |
| [`in`](#in), [`not in`](#not-in), [`is`](#is), [`is not`](#is-not), `<`, `<=`, `>`, `>=`, `!=`, `==` | 비교, 멤버십 검사와 아이덴티티 검사를 포함합니다 |
| [`not x`](#not) | 논리 NOT |
| [`and`](#and) | 논리 AND |
| [`or`](#or) | 논리 OR |
| [`if`](#if-expr) – `else` | 조건 표현식 |
| [`lambda`](#lambda) | 람다 표현식 |
| `:=` | 대입 표현식 |

각주

[[1](#id11)]

`abs(x%y) < abs(y)` 이 수학적으로는 참이지만, float의 경우에는 소수점 자름(roundoff) 때문에 수치적으로 참이 아닐 수 있습니다. 예를 들어, 파이썬 float가 IEEE 754 배정도 숫자인 플랫폼을 가정할 때, `-1e-100 % 1e100` 가 `1e100` 와 같은 부호를 가지기 위해, 계산된 결과는 `-1e-100 + 1e100` 인데, 수치적으로는 `1e100` 과 정확히 같은 값입니다. 함수 [`math.fmod()`](../library/math.md#math.fmod "math.fmod") 는 부호가 첫 번째 인자의 부호에 맞춰진 결과를 주기 때문에, 이 경우 `-1e-100` 을 돌려줍니다. 어떤 접근법이 더 적절한지는 응용 프로그램에 달려있습니다.

[[2](#id12)]

x가 y의 정확한 정수배와 아주 가까우면, 라운딩(rounding) 때문에 `x//y` 는 `\ (x-x%y)//y` 보다 1 클 수 있습니다. 그런 경우, `divmod(x,y)[0] * y + x % y` 가 `x` 와 아주 가깝도록 유지하기 위해, 파이썬은 뒤의 결과를 돌려줍니다.

[[3](#id14)]

유니코드 표준은 코드 포인트(*code points*) (예를 들어, U+0041) 와 추상 문자(*abstract characters*) (예를 들어, “LATIN CAPITAL LETTER A”) 를 구분합니다. 유니코드에 있는 대부분의 추상 문자들이 오직 하나의 코드 포인트만으로 표현되지만, 추가로 하나 이상의 코드 포인트의 시퀀스로 표현될 수 있는 추상 문자들이 많이 있습니다. 예를 들어, 추상 문자 “LATIN CAPITAL LETTER C WITH CEDILLA” 는 코드 위치 U+00C7 에 있는 한 개의 복합 문자(*precomposed character*) 나 코드 위치 U+0043 (LATIN CAPITAL LETTER C) 에 있는 기본 문자(*base character*) 와 뒤따르는 코드 위치 U+0327 (COMBINING CEDILLA) 에 있는 결합 문자(*combining character*) 의 시퀀스로 표현될 수 있습니다.

문자열의 비교 연산자는 유니코드 코드 포인트 수준에서 비교합니다. 이것은 사람에게 반 직관적일 수 있습니다. 예를 들어, `"\u00C7" == "\u0043\u0327"` 는 거짓입니다, 설사 두 문자열이 같은 추상 문자 “LATIN CAPITAL LETTER C WITH CEDILLA”를 표현할지라도 그렇습니다.

문자열을 추상 문자 수준에서 비교하려면 (즉, 사람에게 직관적인 방법으로), [`unicodedata.normalize()`](../library/unicodedata.md#unicodedata.normalize "unicodedata.normalize") 를 사용하십시오.

[[4](#id15)]

자동 가비지-수거(automatic garbage-collection)와 자유 목록(free lists)과 디스크립터(descriptor)의 동적인 성격 때문에, [`is`](#is) 연산자를 인스턴스 메서드들이나 상수들을 비교하는 것과 같은 특정한 방식으로 사용할 때, 겉으로 보기에 이상한 동작을 감지할 수 있습니다. 더 자세한 정보는 그들의 문서를 확인하십시오.

[[5](#id20)]

거듭제곱 연산자 `**` 는 오른쪽에 오는 산술이나 비트 일 항 연산자보다 약하게 결합합니다, 즉, `2**-1` 는 `0.5` 입니다.

[[6](#id21)]

`%` 연산자는 문자열 포매팅에도 사용됩니다; 같은 우선순위가 적용됩니다.
