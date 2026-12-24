<!-- 원문: https://docs.python.org/3.15/library/fractions.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `fractions` — 유리수

**소스 코드:** [Lib/fractions.py](https://github.com/python/cpython/tree/3.15/Lib/fractions.py)

---

`fractions` 모듈은 유리수 산술을 지원합니다.

Fraction 인스턴스는 한 쌍의 유리수, 단일 숫자, 또는 문자열로 만들 수 있습니다.

**class fractions.Fraction(*numerator=0*, *denominator=1*)**

**class fractions.Fraction(*number*)**

**class fractions.Fraction(*string*)**
  첫 번째 버전은 *numerator*와 *denominator*가 [`numbers.Rational`](numbers.md#numbers.Rational "numbers.Rational")의 인스턴스일 것을 요구하고, 값이 `numerator/denominator`와 같은 새 [`Fraction`](#fractions.Fraction "fractions.Fraction") 인스턴스를 반환합니다. *denominator*가 0이면, [`ZeroDivisionError`](../builtins/exceptions.md#ZeroDivisionError "ZeroDivisionError")를 발생시킵니다.

  두 번째 버전은 *number*가 [`numbers.Rational`](numbers.md#numbers.Rational "numbers.Rational")의 인스턴스이거나 `as_integer_ratio()` 메서드를 가질 것을 요구합니다 (여기에는 [`float`](../builtins/functions.md#float "float")와 [`decimal.Decimal`](decimal.md#decimal.Decimal "decimal.Decimal")이 포함됩니다). 정확히 같은 값을 갖는 [`Fraction`](#fractions.Fraction "fractions.Fraction") 인스턴스를 반환합니다. `as_integer_ratio()` 메서드는 서로소인 정수의 쌍을 반환하고 마지막 것은 양수라고 가정합니다. 이진 소수점의 일반적인 문제([부동 소수점 산술: 문제점 및 한계](../tutorial/floatingpoint.md#tut-fp-issues)를 참조하세요)로 인해, `Fraction(1.1)`의 인자는 정확히 11/10과 같지 않으므로, `Fraction(1.1)`은 흔히 기대하는 것처럼 `Fraction(11, 10)`을 반환하지 *않음*에 유의하세요. (하지만 아래의 [`limit_denominator()`](#fractions.Fraction.limit_denominator "fractions.Fraction.limit_denominator") 메서드에 대한 설명서를 참조하세요.)

  생성자의 마지막 버전은 문자열을 기대합니다. 이 인스턴스의 일반적인 형식은 다음과 같습니다:

  ```python
  [sign] numerator ['/' denominator]
  ```

  이때, 선택적 `sign`은 ‘+’ 나 ‘-‘일 수 있으며 `numerator` 와 `denominator`(있다면)는 십진수 문자열입니다 (밑줄은 코드에서 정수 리터럴과 마찬가지로 숫자를 구분하는 데 사용할 수 있습니다). 또한, 유한한 값을 나타내고 [`float`](../builtins/functions.md#float "float") 생성자에서 허용하는 모든 문자열은 [`Fraction`](#fractions.Fraction "fractions.Fraction") 생성자에서도 허용됩니다. 모든 형식에서, 입력 문자열에는 선행과/이나 후행 공백이 있을 수도 있습니다. 여기 예제가 있습니다:

  ```python
  >>> from fractions import Fraction
  >>> Fraction(16, -10)
  Fraction(-8, 5)
  >>> Fraction(123)
  Fraction(123, 1)
  >>> Fraction()
  Fraction(0, 1)
  >>> Fraction('3/7')
  Fraction(3, 7)
  >>> Fraction(' -3/7 ')
  Fraction(-3, 7)
  >>> Fraction('1.414213 \t\n')
  Fraction(1414213, 1000000)
  >>> Fraction('-.125')
  Fraction(-1, 8)
  >>> Fraction('7e-6')
  Fraction(7, 1000000)
  >>> Fraction(2.25)
  Fraction(9, 4)
  >>> Fraction(1.1)
  Fraction(2476979795053773, 2251799813685248)
  >>> from decimal import Decimal
  >>> Fraction(Decimal('1.1'))
  Fraction(11, 10)
  ```

  [`Fraction`](#fractions.Fraction "fractions.Fraction") 클래스는 추상 베이스 클래스 [`numbers.Rational`](numbers.md#numbers.Rational "numbers.Rational")를 상속하며, 그 클래스의 모든 메서드와 연산을 구현합니다. `Fraction` 인스턴스는 [해시 가능](../glossary.md#term-hashable)하고, 불변으로 취급해야 합니다. 또한, `Fraction`에는 다음과 같은 프로퍼티와 메서드가 있습니다:

  버전 3.2에서 변경: [`Fraction`](#fractions.Fraction "fractions.Fraction") 생성자는 이제 [`float`](../builtins/functions.md#float "float")와 [`decimal.Decimal`](decimal.md#decimal.Decimal "decimal.Decimal") 인스턴스를 받아들입니다.

  버전 3.9에서 변경: [`math.gcd()`](math.md#math.gcd "math.gcd") 함수가 이제 *numerator*와 *denominator*를 정규화하는 데 사용됩니다. `math.gcd()`는 항상 [`int`](../builtins/functions.md#int "int") 형을 반환합니다. 이전에는, GCD 형이 *numerator*와 *denominator*에 의존했습니다.

  버전 3.11에서 변경: 이제 문자열로 [`Fraction`](#fractions.Fraction "fractions.Fraction") 인스턴스를 만들 때, [**PEP 515**](https://peps.python.org/pep-0515/) 규칙에 따라 밑줄이 허용됩니다.

  버전 3.11에서 변경: 이제 [`Fraction`](#fractions.Fraction "fractions.Fraction")은 `typing.SupportsInt` 인스턴스 검사를 충족하도록 `__int__`를 구현합니다.

  버전 3.12에서 변경: 문자열 입력에서 슬래시 주위에 스페이스가 허용됩니다: `Fraction('2 / 3')`.

  버전 3.12에서 변경: 이제 [`Fraction`](#fractions.Fraction "fractions.Fraction") 인스턴스는 표시 유형 `"e"`, `"E"`, `"f"`, `"F"`, `"g"`, `"G"`, `"%"`를 사용한 float 스타일 포매팅을 지원합니다.

  버전 3.13에서 변경: 이제 표시 유형이 없는 [`Fraction`](#fractions.Fraction "fractions.Fraction") 인스턴스의 포매팅은 채우기, 정렬, 부호 처리, 최소 너비, 그룹화를 지원합니다.

  버전 3.14에서 변경: 이제 [`Fraction`](#fractions.Fraction "fractions.Fraction") 생성자는 `as_integer_ratio()` 메서드가 있는 모든 객체를 받아들입니다.

  **numerator**
    기약 분수로 나타낼 때 Fraction의 분자.

  **denominator**
    기약 분수로 나타낸 Fraction의 분모. 양수임이 보장됩니다.

  **as_integer_ratio()**
    비율이 원래 Fraction과 같습니다. 비율은 양의 분모를 갖는 가장 작은 항으로 표현됩니다.

    버전 3.8에 추가.

  **is_integer()**
    Fraction이 정수이면 `True`를 반환합니다.

    버전 3.12에 추가.

  **classmethod from_float(*f*)**
    [`float`](../builtins/functions.md#float "float") 나 [`numbers.Integral`](numbers.md#numbers.Integral "numbers.Integral")의 인스턴스만 받아들이는 대체 생성자. `Fraction.from_float(0.3)`가 `Fraction(3, 10)`와 같은 값이 아니라는 점에 유의하십시오.

    참고

    파이썬 3.2 이상에서는, [`float`](../builtins/functions.md#float "float")에서 직접 [`Fraction`](#fractions.Fraction "fractions.Fraction") 인스턴스를 생성할 수도 있습니다.

  **classmethod from_decimal(*dec*)**
    [`decimal.Decimal`](decimal.md#decimal.Decimal "decimal.Decimal") 나 [`numbers.Integral`](numbers.md#numbers.Integral "numbers.Integral")의 인스턴스만 받아들이는 대체 생성자.

    참고

    파이썬 3.2 이상에서는, [`decimal.Decimal`](decimal.md#decimal.Decimal "decimal.Decimal") 인스턴스에서 직접 [`Fraction`](#fractions.Fraction "fractions.Fraction") 인스턴스를 생성할 수도 있습니다.

  **classmethod from_number(*number*)**
    [`numbers.Integral`](numbers.md#numbers.Integral "numbers.Integral"), [`numbers.Rational`](numbers.md#numbers.Rational "numbers.Rational"), [`float`](../builtins/functions.md#float "float"), [`decimal.Decimal`](decimal.md#decimal.Decimal "decimal.Decimal")의 인스턴스와 `as_integer_ratio()` 메서드가 있는 객체만 받아들이고, 문자열은 받아들이지 않는 대체 생성자.

    버전 3.14에 추가.

  **limit_denominator(*max_denominator=1000000*)**
    분모가 최대 max_denominator인 `self`에 가장 가까운 [`Fraction`](#fractions.Fraction "fractions.Fraction")을 찾아서 반환합니다. 이 메서드는 주어진 부동 소수점 수에 대한 유리한 근사를 찾는 데 유용합니다:

    ```python
    >>> from fractions import Fraction
    >>> Fraction('3.1415926535897932').limit_denominator(1000)
    Fraction(355, 113)
    ```

    또는 float로 표현된 유리수를 복구할 때 유용합니다:

    ```python
    >>> from math import pi, cos
    >>> Fraction(cos(pi/3))
    Fraction(4503599627370497, 9007199254740992)
    >>> Fraction(cos(pi/3)).limit_denominator()
    Fraction(1, 2)
    >>> Fraction(1.1).limit_denominator()
    Fraction(11, 10)
    ```

  **__floor__()**
    가장 큰 [`int`](../builtins/functions.md#int "int") `<= self`를 반환합니다. 이 메서드는 [`math.floor()`](math.md#math.floor "math.floor") 함수를 통해 액세스할 수도 있습니다:

    ```python
    >>> from math import floor
    >>> floor(Fraction(355, 113))
    3
    ```

  **__ceil__()**
    가장 작은 [`int`](../builtins/functions.md#int "int") `>= self`를 반환합니다. 이 메서드는 [`math.ceil()`](math.md#math.ceil "math.ceil") 함수를 통해 액세스할 수도 있습니다.

  **__round__()**

  **__round__(*ndigits*)**
    첫 번째 버전은 `self`에 가장 가까운 [`int`](../builtins/functions.md#int "int")를 반환하는데, 절반은 짝수로 자리 올림 합니다. 두 번째 버전은 `self`를 가장 가까운 `Fraction(1, 10**ndigits)`의 배수로 자리 올림 하는데 (`ndigits`가 음수면 논리적으로), 역시 짝수로 자리 올림 합니다. 이 메서드는 [`round()`](../builtins/functions.md#round "round") 함수를 통해 액세스할 수도 있습니다.

  **__format__(*format_spec*, */*)**
    [`str.format()`](../builtins/stdtypes.md#str.format "str.format") 메서드, [`format()`](../builtins/functions.md#format "format") 내장 함수, 또는 [포맷 문자열 리터럴](../reference/lexical_analysis.md#f-strings)을 통한 [`Fraction`](#fractions.Fraction "fractions.Fraction") 인스턴스의 포매팅을 지원합니다.

    `format_spec` 포맷 명세 문자열이 표시 유형 `'e'`, `'E'`, `'f'`, `'F'`, `'g'`, `'G'`, `'%'` 중 하나로 끝나지 않으면, 포매팅은 [포맷 명세 미니 언어](string.md#formatspec)에 설명된 채우기, 정렬, 부호 처리, 최소 너비, 그룹화에 대한 일반 규칙을 따릅니다. “대체 형식” 플래그 `'#'`이 지원됩니다. 이 플래그가 있으면, 포맷되는 값이 정확한 정수일 때도 출력 문자열이 항상 명시적인 분모를 포함하도록 강제합니다. 0 채우기 플래그 `'0'`은 지원되지 않습니다.

    `format_spec` 포맷 명세 문자열이 표시 유형 `'e'`, `'E'`, `'f'`, `'F'`, `'g'`, `'G'`, `'%'` 중 하나로 끝나면, 포매팅은 [포맷 명세 미니 언어](string.md#formatspec) 섹션에서 [`float`](../builtins/functions.md#float "float") 형에 대해 설명한 규칙을 따릅니다.

    여기 예제가 있습니다:

    ```python
    >>> from fractions import Fraction
    >>> format(Fraction(103993, 33102), '_')
    '103_993/33_102'
    >>> format(Fraction(1, 7), '.^+10')
    '...+1/7...'
    >>> format(Fraction(3, 1), '')
    '3'
    >>> format(Fraction(3, 1), '#')
    '3/1'
    >>> format(Fraction(1, 7), '.40g')
    '0.1428571428571428571428571428571428571429'
    >>> format(Fraction('1234567.855'), '_.2f')
    '1_234_567.86'
    >>> f"{Fraction(355, 113):*>20.6e}"
    '********3.141593e+00'
    >>> old_price, new_price = 499, 672
    >>> "{:.2%} price increase".format(Fraction(new_price, old_price) - 1)
    '34.67% price increase'
    ```

더 보기

**모듈 [`numbers`](numbers.md#module-numbers "numbers: Numeric abstract base classes (Complex, Real, Integral, etc.).")**
  숫자 계층을 구성하는 추상 베이스 클래스.
