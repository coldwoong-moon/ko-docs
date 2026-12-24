<!-- 원문: https://docs.python.org/3.15/builtins/stdtypes.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 내장형

다음 섹션에서는 인터프리터에 내장된 표준형에 관해 설명합니다.

기본 내장 유형은 숫자, 시퀀스, 매핑, 클래스, 인스턴스 및 예외입니다.

일부 컬렉션 클래스는 가변입니다. 제자리에서 멤버를 추가, 삭제 또는 재배치하고 특정 항목을 반환하지 않는 메서드는 컬렉션 인스턴스 자체를 반환하지 않고 `None` 을 반환합니다.

일부 연산들은 여러 객체 형에서 지원됩니다; 특히 사실상 모든 객체를 동등 비교하고, 논리값을 검사하고, ([`repr()`](functions.md#repr "repr") 함수 또는 약간 다른 [`str()`](#str "str") 함수를 사용해서) 문자열로 변환할 수 있습니다. 두 번째 함수는 [`print()`](functions.md#print "print") 함수로 객체를 쓸 때 묵시적으로 사용됩니다.

## 논리값 검사

모든 객체는 논리값을 검사할 수 있는데, [`if`](../reference/compound_stmts.md#if) 또는 [`while`](../reference/compound_stmts.md#while) 조건 또는 다음에 나오는 논리 연산의 피연산자로 사용될 수 있도록 합니다.

기본적으로 객체는 참으로 간주합니다. 단, 그 객체로 호출했을 때 `False`를 반환하는 [`__bool__()`](../reference/datamodel.md#object.__bool__ "object.__bool__") 메서드나 0을 반환하는 [`__len__()`](../reference/datamodel.md#object.__len__ "object.__len__") 메서드를 클래스가 정의하면 그렇지 않습니다. [[1]](#id12) 이 메서드 중 하나가 호출될 때 예외를 발생시키면, 예외가 전파되고 그 객체는 논릿값을 갖지 않습니다 (예를 들어, [`NotImplemented`](constants.md#NotImplemented "NotImplemented")). 거짓으로 간주하는 내장 객체는 대부분 다음과 같습니다:

- 거짓으로 정의된 상수: `None`과 `False`
- 모든 숫자 형들의 영: `0`, `0.0`, `0j`, `Decimal(0)`, `Fraction(0, 1)`
- 빈 시퀀스와 컬렉션: `''`, `\ ()`, `[]`, `{}`, `set()`, `range(0)`

논리값을 돌려주는 연산과 내장 함수는 달리 명시하지 않는 한 항상 거짓의 경우 `0` 이나 `False` 를, 참이면 `1` 이나 `True` 를 돌려줍니다. (중요한 예외: 논리 연산 `or` 와 `and` 는 항상 피연산자 중 하나를 돌려줍니다.)

## 논리 연산 — `and`, `or`, `not`

이것들은 우선순위에 따라 오름차순으로 정렬된 논리 연산들입니다:

| 연산 | 결과 | 노트 |
| --- | --- | --- |
| `x or y` | *x*가 참이면 *x*, 그렇지 않으면 *y* | (1) |
| `x and y` | *x*가 거짓이면 *x*, 그렇지 않으면 *y* | (2) |
| `not x` | *x* 가 거짓이면 `True`, 그렇지 않으면 `False` | (3) |

노트:

1. 이것은 단락-회로 연산자이므로 첫 번째 인자가 거짓일 때만 두 번째의 값을 구합니다.
2. 이것은 단락-회로 연산자이므로 첫 번째 인자가 참일 때만 두 번째의 값을 구합니다.
3. `not` 은 비논리 연산자들보다 낮은 우선순위를 갖습니다. 그래서, `not a == b` 는 `not (a == b)` 로 해석되고, `a == not b` 는 문법 오류입니다.

## 비교

파이썬에는 8가지 비교 연산이 있습니다. 이들 모두는 같은 우선순위를 가집니다 (논리 연산보다는 높습니다). 비교는 임의로 연결될 수 있습니다; 예를 들어 `x < y <= z` 는 *y* 의 값을 한 번만 구한다는 점을 제외하고는 `x < y and y <= z` 와 동등합니다 (하지만 두 경우 모두 `x < y` 가 거짓으로 밝혀지면 *z* 의 값을 구하지 않습니다).

이 표는 비교 연산을 요약합니다:

| 연산 | 의미 |
| --- | --- |
| `<` | 엄격히 작다 |
| `<=` | 작거나 같다 |
| `>` | 엄격히 크다 |
| `>=` | 크거나 같다 |
| `==` | 같다 |
| `!=` | 같지 않다 |
| `is` | 객체 아이덴티티 |
| `is not` | 부정된 객체 아이덴티티 |

달리 언급하지 않는 한, 형이 다른 객체들은 결코 같다고 비교되지 않습니다. `==` 연산자는 항상 정의되지만, 일부 객체 형(예를 들어, 클래스 객체)에서는 [`is`](../reference/expressions.md#is)와 동등합니다. `<`, `<=`, `>`, `>=` 연산자는 의미가 있는 경우에만 정의됩니다. 예를 들어, 인자 중 하나가 복소수이면 [`TypeError`](exceptions.md#TypeError "TypeError") 예외를 발생시킵니다.

클래스가 [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__") 메서드를 정의하지 않는 한, 클래스의 동일하지 않은 인스턴스들은 일반적으로 다르다고 비교됩니다.

클래스가 [`__lt__()`](../reference/datamodel.md#object.__lt__ "object.__lt__"), [`__le__()`](../reference/datamodel.md#object.__le__ "object.__le__"), [`__gt__()`](../reference/datamodel.md#object.__gt__ "object.__gt__"), [`__ge__()`](../reference/datamodel.md#object.__ge__ "object.__ge__") 메서드 중 충분한 만큼을 정의하지 않으면, 클래스의 인스턴스는 같은 클래스의 다른 인스턴스나 다른 형의 객체와 순서를 비교할 수 없습니다 (비교 연산자의 관례적인 의미를 원한다면, 일반적으로 `__lt__()`와 [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__")로 충분합니다).

[`is`](../reference/expressions.md#is) 와 [`is not`](../reference/expressions.md#is-not) 연산자의 동작은 사용자 정의할 수 없습니다; 또한 임의의 두 객체에 적용할 수 있으며 예외를 발생시키지 않습니다.

문법적 우선순위가 같은 두 가지 연산 [`in`](../reference/expressions.md#in)과 [`not in`](../reference/expressions.md#not-in)이 더 있으며, [이터러블](../glossary.md#term-iterable)이거나 [`__contains__()`](../reference/datamodel.md#object.__contains__ "object.__contains__") 메서드를 구현하는 형이 지원합니다.

## 숫자 형 — [`int`](functions.md#int "int"), [`float`](functions.md#float "float"), [`complex`](functions.md#complex "complex")

세 가지 서로 다른 숫자 형이 있습니다: *정수*, *부동 소수점 수*, *복소수*. 또한, 불리언은 정수의 서브 형입니다. 정수는 무제한의 정밀도를 갖습니다. 부동 소수점 수는 보통 C의 double을 사용하여 구현됩니다. 프로그램이 실행되는 기계에서 부동 소수점 수의 정밀도와 내부 표현에 대한 정보는 [`sys.float_info`](../library/sys.md#sys.float_info "sys.float_info")에서 얻을 수 있습니다. 복소수는 실수부와 허수부를 가지며, 각각은 부동 소수점 수입니다. 복소수 *z*에서 이 부분들을 추출하려면 `z.real`과 `z.imag`를 사용하십시오. (표준 라이브러리에는 유리수를 위한 [`fractions.Fraction`](../library/fractions.md#fractions.Fraction "fractions.Fraction")과 사용자가 정밀도를 정의할 수 있는 부동 소수점 수를 위한 [`decimal.Decimal`](../library/decimal.md#decimal.Decimal "decimal.Decimal")이라는 추가 숫자 형이 포함되어 있습니다.)

숫자는 숫자 리터럴로 만들어지거나 내장 함수와 연산자의 결과로 만들어집니다. 꾸밈이 없는 정수 리터럴(16진수, 8진수, 2진수 포함)은 정수를 만듭니다. 소수점이나 지수 기호를 포함하는 숫자 리터럴은 부동 소수점 수를 만듭니다. 숫자 리터럴에 `'j'`나 `'J'`를 덧붙이면 허수(실수부가 0인 복소수)가 만들어지며, 이를 정수나 실수에 더해 실수부와 허수부가 있는 복소수를 얻을 수 있습니다.

생성자 [`int()`](functions.md#int "int"), [`float()`](functions.md#float "float"), [`complex()`](functions.md#complex "complex")를 특정 형의 숫자를 만드는데 사용할 수 있습니다.

파이썬은 혼합 산술을 완전히 지원합니다. 이항 산술 연산자의 피연산자들이 서로 다른 내장 숫자 형이면, “더 좁은” 형의 피연산자가 다른 피연산자의 형으로 넓혀집니다:

- 어느 한 인자가 복소수면 다른 하나는 복소수로 변환됩니다;
- 그렇지 않고, 어느 한 인자가 실수면, 다른 하나는 실수로 변환됩니다;
- 그렇지 않으면, 두 인자는 모두 정수여야 하고, 변환은 필요 없습니다.

복소수와 실수 피연산자의 산술은 일반적인 수학 공식으로 정의됩니다. 예를 들면:

```python
x + complex(u, v) = complex(x + u, v)
x * complex(u, v) = complex(x * u, x * v)
```

서로 다른 형의 숫자 간의 비교는 그 숫자들의 정확한 값을 비교하는 것처럼 동작합니다. [[2]](#id13)

(복소수를 제외한) 모든 숫자 형은 다음과 같은 연산들을 지원합니다 (연산의 우선순위는 [연산자 우선순위](../reference/expressions.md#operator-summary)를 참조하십시오):

| 연산 | 결과 | 노트 | 전체 문서 |
| --- | --- | --- | --- |
| `x + y` | *x* 와 *y* 의 합 |  |  |
| `x - y` | *x* 와 *y* 의 차 |  |  |
| `x * y` | *x* 와 *y* 의 곱 |  |  |
| `x / y` | *x* 와 *y* 의 몫 |  |  |
| `x // y` | *x* 와 *y* 의 정수로 내림한 몫 | (1)(2) |  |
| `x % y` | `x / y` 의 나머지 | (2) |  |
| `-x` | 음의 *x* |  |  |
| `+x` | *x* 그대로 |  |  |
| `abs(x)` | *x* 의 절댓값 또는 크기 |  | [`abs()`](functions.md#abs "abs") |
| `int(x)` | 정수로 변환된 *x* | (3)(6) | [`int()`](functions.md#int "int") |
| `float(x)` | 실수로 변환된 *x* | (4)(6) | [`float()`](functions.md#float "float") |
| `complex(re, im)` | 실수부 *re* 와 허수부 *im* 으로 구성된 복소수. *im* 의 기본값은 0입니다. | (6) | [`complex()`](functions.md#complex "complex") |
| `c.conjugate()` | 복소수 *c* 의 켤레 |  |  |
| `divmod(x, y)` | 쌍 `(x // y, x % y)` | (2) | [`divmod()`](functions.md#divmod "divmod") |
| `pow(x, y)` | *x* 의 *y* 거듭제곱 | (5) | [`pow()`](functions.md#pow "pow") |
| `x ** y` | *x* 의 *y* 거듭제곱 | (5) |  |

노트:

1. 정수 나눗셈이라고도 합니다. 피연산자가 [`int`](functions.md#int "int") 형이면, 결과의 형은 `int`입니다. 피연산자가 [`float`](functions.md#float "float") 형이면, 결과의 형은 `float`입니다. 일반적으로 결과는 온전한 정수이지만, 결과의 형이 반드시 `int`인 것은 아닙니다. 결과는 항상 음의 무한대를 향해 자리 내림 됩니다: `1//2`는 `0`, `\ (-1)//2`는 `-1`, `1//(-2)`는 `-1`, `\ (-1)//(-2)`는 `0`입니다.
2. 복소수에는 사용할 수 없습니다. 적절한 경우 [`abs()`](functions.md#abs "abs")를 사용하여 실수로 변환하십시오.
3. [`float`](functions.md#float "float")에서 [`int`](functions.md#int "int")로의 변환은 소수부를 버리고 자릅니다. 다른 변환 방법은 [`math.floor()`](../library/math.md#math.floor "math.floor")와 [`math.ceil()`](../library/math.md#math.ceil "math.ceil") 함수를 참조하세요.
4. float는 또한 숫자가 아님(NaN)과 양 또는 음의 무한대를 나타내는 문자열 “nan”과 접두사 “+” 나 “-” 가 선택적으로 붙을 수 있는 “inf”를 받아들입니다.
5. 파이썬은 프로그래밍 언어들에서 흔히 그렇듯이, 있는 것처럼 `pow(0, 0)` 와 `0 ** 0` 이 `1` 이 되도록 정의합니다.
6. 받아들여지는 숫자 리터럴은 `0` 에서 `9` 까지 또는 모든 동등한 유니코드들을 (`Nd` 속성을 가진 코드 포인트들) 포함합니다.

   `Nd` 속성을 가진 코드 포인트의 전체 목록은 [유니코드 표준](https://unicode.org/Public/UNIDATA/extracted/DerivedNumericType.txt)을 참조하세요.

모든 [`numbers.Real`](../library/numbers.md#numbers.Real "numbers.Real") 형 ([`int`](functions.md#int "int") 와 [`float`](functions.md#float "float")) 은 또한 다음과 같은 연산들을 포함합니다:

| 연산 | 결과 |
| --- | --- |
| [`math.trunc(x)`](../library/math.md#math.trunc "math.trunc") | *x* 는 [`Integral`](../library/numbers.md#numbers.Integral "numbers.Integral") 로 잘립니다 |
| [`round(x[, n])`](functions.md#round "round") | *x* 를 *n* 자리로 반올림하는데, 절반 값은 짝수로 반올림합니다. *n* 을 생략하면 기본값은 0입니다. |
| [`math.floor(x)`](../library/math.md#math.floor "math.floor") | 가장 큰 [`Integral`](../library/numbers.md#numbers.Integral "numbers.Integral") <= *x* |
| [`math.ceil(x)`](../library/math.md#math.ceil "math.ceil") | 가장 작은 [`Integral`](../library/numbers.md#numbers.Integral "numbers.Integral") >= *x* |

추가적인 숫자 연산은 [`math`](../library/math.md#module-math "math: Mathematical functions (sin() etc.).")와 [`cmath`](../library/cmath.md#module-cmath "cmath: Mathematical functions for complex numbers.") 모듈을 보십시오.

### 정수 형에 대한 비트 연산

비트 연산은 정수에 대해서만 의미가 있습니다. 비트 연산의 결과는 무한한 부호 비트를 갖는 2의 보수로 수행되는 것처럼 계산됩니다.

이진 비트 연산의 우선순위는 모두 숫자 연산보다 낮고 비교보다 높습니다; 일항 연산 `~` 은 다른 일항 연산들 (`+` 와 `-`) 과 같은 우선순위를 가집니다.

이 표는 비트 연산을 나열하는데, 우선순위에 따라 오름차순으로 정렬되어 있습니다:

| 연산 | 결과 | 노트 |
| --- | --- | --- |
| `x | y` | *x* 와 *y* 의 비트별 *or* | (4) |
| `x ^ y` | *x* 와 *y* 의 비트별 *배타적 or (exclusive or)* | (4) |
| `x & y` | *x* 와 *y* 의 비트별 *and* | (4) |
| `x << n` | *x* 를 *n* 비트만큼 왼쪽으로 시프트 | (1)(2) |
| `x >> n` | *x* 를 *n* 비트만큼 오른쪽으로 시프트 | (1)(3) |
| `~x` | *x* 의 비트 반전 |  |

노트:

1. 음의 시프트 수는 허락되지 않고 [`ValueError`](exceptions.md#ValueError "ValueError") 를 일으킵니다.
2. *n* 비트만큼의 왼쪽 시프트는 `pow(2, n)` 를 곱하는 것과 동등합니다.
3. *n* 비트만큼 오른쪽으로 시프트 하는 것은 `pow(2, n)` 로 정수 나눗셈(floor division)하는 것과 동등합니다.
4. 무한한 부호 비트가 있는 것과 같은 결과를 얻으려면, 유한한 2의 보수 표현으로 적어도 하나의 추가적인 부호 확장 비트를 사용하여 (`1 + max(x.bit_length(), y.bit_length())` 이상의 작업 비트 폭) 이러한 계산을 수행하는 것으로 충분합니다.

### 정수 형에 대한 추가 메서드

int 형은 [`numbers.Integral`](../library/numbers.md#numbers.Integral "numbers.Integral") [추상 베이스 클래스](../glossary.md#term-abstract-base-class) 를 구현합니다. 또한, 몇 가지 메서드를 더 제공합니다:

**int.bit_length()**
  부호와 선행 0을 제외하고, 이진수로 정수를 나타내는 데 필요한 비트 수를 돌려줍니다:

  ```python
  >>> n = -37
  >>> bin(n)
  '-0b100101'
  >>> n.bit_length()
  6
  ```

  좀 더 정확하게 말하자면, `x` 가 0이 아니면, `x.bit_length()` 는 `2**(k-1) <= abs(x) < 2**k` 를 만족하는 유일한 양의 정수 `k` 입니다. 동등하게, `abs(x)` 가 정확하게 반올림된 로그값을 가질 만큼 아주 작으면, `k = 1 + int(log(abs(x), 2))` 가 됩니다. `x` 가 0이면, `x.bit_length()` 는 `0` 을 돌려줍니다.

  다음 코드와 동등합니다:

  ```python
  def bit_length(self):
      s = bin(self)       # binary representation:  bin(-37) --> '-0b100101'
      s = s.lstrip('-0b') # remove leading zeros and minus sign
      return len(s)       # len('100101') --> 6
  ```

  버전 3.1에 추가.

**int.bit_count()**
  정수의 절댓값을 이진수로 표현했을 때 1의 개수를 반환합니다. 이를 인구수(population count)라고도 합니다. 예:

  ```python
  >>> n = 19
  >>> bin(n)
  '0b10011'
  >>> n.bit_count()
  3
  >>> (-n).bit_count()
  3
  ```

  다음 코드와 동등합니다:

  ```python
  def bit_count(self):
      return bin(self).count("1")
  ```

  버전 3.10에 추가.

**int.to_bytes(*length=1*, *byteorder='big'*, *, *signed=False*)**
  정수를 나타내는 바이트의 배열을 돌려줍니다.

  ```python
  >>> (1024).to_bytes(2, byteorder='big')
  b'\x04\x00'
  >>> (1024).to_bytes(10, byteorder='big')
  b'\x00\x00\x00\x00\x00\x00\x00\x00\x04\x00'
  >>> (-1024).to_bytes(10, byteorder='big', signed=True)
  b'\xff\xff\xff\xff\xff\xff\xff\xff\xfc\x00'
  >>> x = 1000
  >>> x.to_bytes((x.bit_length() + 7) // 8, byteorder='little')
  b'\xe8\x03'
  ```

  정수는 *length* 바이트를 사용하여 표현되며, 기본값은 1입니다. 주어진 바이트 수로 정수를 표현할 수 없으면 [`OverflowError`](exceptions.md#OverflowError "OverflowError")를 발생시킵니다.

  *byteorder* 인자는 정수를 나타내는 데 사용되는 바이트 순서를 결정하며, 기본값은 `"big"`입니다. *byteorder*가 `"big"`이면, 최상위 바이트가 바이트 배열의 처음에 옵니다. *byteorder*가 `"little"`이면, 최상위 바이트가 바이트 배열의 끝에 옵니다.

  *signed* 인자는 정수를 표현하는데 2의 보수가 사용되는지를 결정합니다. *signed* 가 `False` 이고 음의 정수가 주어지면, [`OverflowError`](exceptions.md#OverflowError "OverflowError") 가 일어납니다. *signed* 의 기본값은 `False` 입니다.

  기본값을 사용하면 정수를 단일 바이트 객체로 편리하게 변환할 수 있습니다:

  ```python
  >>> (65).to_bytes()
  b'A'
  ```

  하지만 기본 인자를 사용할 때 255보다 큰 값을 변환하려고 하지 마십시오. 그러면 [`OverflowError`](exceptions.md#OverflowError "OverflowError")가 발생합니다.

  다음 코드와 동등합니다:

  ```python
  def to_bytes(n, length=1, byteorder='big', signed=False):
      if byteorder == 'little':
          order = range(length)
      elif byteorder == 'big':
          order = reversed(range(length))
      else:
          raise ValueError("byteorder must be either 'little' or 'big'")

      return bytes((n >> i*8) & 0xff for i in order)
  ```

  버전 3.2에 추가.

  버전 3.11에서 변경: `length`와 `byteorder`에 기본 인자 값이 추가되었습니다.

**classmethod int.from_bytes(*bytes*, *byteorder='big'*, *, *signed=False*)**
  주어진 바이트 배열로 표현되는 정수를 돌려줍니다.

  ```python
  >>> int.from_bytes(b'\x00\x10', byteorder='big')
  16
  >>> int.from_bytes(b'\x00\x10', byteorder='little')
  4096
  >>> int.from_bytes(b'\xfc\x00', byteorder='big', signed=True)
  -1024
  >>> int.from_bytes(b'\xfc\x00', byteorder='big', signed=False)
  64512
  >>> int.from_bytes([255, 0, 0], byteorder='big')
  16711680
  ```

  인자 *bytes* 는 [바이트열류 객체](../glossary.md#term-bytes-like-object) 이거나 바이트를 생성하는 이터러블이어야 합니다.

  *byteorder* 인자는 정수를 나타내는 데 사용되는 바이트 순서를 결정하며, 기본값은 `"big"`입니다. *byteorder*가 `"big"`이면, 최상위 바이트가 바이트 배열의 처음에 옵니다. *byteorder*가 `"little"`이면, 최상위 바이트가 바이트 배열의 끝에 옵니다. 호스트 시스템의 네이티브 바이트 순서를 요청하려면, 바이트 순서 값으로 [`sys.byteorder`](../library/sys.md#sys.byteorder "sys.byteorder")를 사용하십시오.

  *signed* 인자는 정수를 표현하는데 2의 보수가 사용되는지를 나타냅니다.

  다음 코드와 동등합니다:

  ```python
  def from_bytes(bytes, byteorder='big', signed=False):
      if byteorder == 'little':
          little_ordered = list(bytes)
      elif byteorder == 'big':
          little_ordered = list(reversed(bytes))
      else:
          raise ValueError("byteorder must be either 'little' or 'big'")

      n = sum(b << i*8 for i, b in enumerate(little_ordered))
      if signed and little_ordered and (little_ordered[-1] & 0x80):
          n -= 1 << 8*len(little_ordered)

      return n
  ```

  버전 3.2에 추가.

  버전 3.11에서 변경: `byteorder`에 기본 인자 값이 추가되었습니다.

**int.as_integer_ratio()**
  비율이 원래 정수와 같고 양의 분모를 갖는 정수의 쌍을 반환합니다. 정수의 정수 비율은 항상 그 정수가 분자이고 `1`이 분모입니다.

  버전 3.8에 추가.

**int.is_integer()**
  `True`를 반환합니다. [`float.is_integer()`](#float.is_integer "float.is_integer")와의 덕 타이핑 호환성을 위해 존재합니다.

  버전 3.12에 추가.

### 실수에 대한 추가 메서드

float 형은 [`numbers.Real`](../library/numbers.md#numbers.Real "numbers.Real") [추상 베이스 클래스](../glossary.md#term-abstract-base-class) 를 구현합니다. 또한, float는 다음과 같은 추가 메서드를 갖습니다.

**classmethod float.from_number(*x*)**
  숫자 *x*로 만들어진 부동 소수점 수를 반환하는 클래스 메서드.

  인자가 정수나 부동 소수점 수이면, (파이썬의 부동 소수점 정밀도 내에서) 같은 값을 가진 부동 소수점 수를 반환합니다. 인자가 파이썬 float의 범위를 벗어나면, [`OverflowError`](exceptions.md#OverflowError "OverflowError")가 발생합니다.

  일반적인 파이썬 객체 `x`의 경우, `float.from_number(x)`는 `x.__float__()`로 위임합니다. [`__float__()`](../reference/datamodel.md#object.__float__ "object.__float__")가 정의되지 않았으면 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__")로 대체합니다.

  버전 3.14에 추가.

**float.as_integer_ratio()**
  비율이 원래 float와 정확히 같은 정수의 쌍을 반환합니다. 비율은 기약분수이고 분모는 양수입니다. 무한대에는 [`OverflowError`](exceptions.md#OverflowError "OverflowError")를, NaN에는 [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다.

**float.is_integer()**
  float 인스턴스가 정숫값을 가진 유한이면 `True` 를, 그렇지 않으면 `False` 를 돌려줍니다:

  ```python
  >>> (-2.0).is_integer()
  True
  >>> (3.2).is_integer()
  False
  ```

두 가지 메서드가 16진수 문자열과의 변환을 지원합니다. 파이썬의 float는 내부적으로 이진수로 저장되기 때문에 float를 *십진수* 문자열로 또는 그 반대로 변환하는 것은 보통 반올림 오류를 수반합니다. 이에 반해, 16진수 문자열은 부동 소수점 숫자의 정확한 표현과 지정을 가능하게 합니다. 이것은 디버깅 및 수치 작업에 유용할 수 있습니다.

**float.hex()**
  부동 소수점의 16진수 문자열 표현을 돌려줍니다. 유한 부동 소수점의 경우, 이 표현은 항상 선행하는 `0x` 와 후행하는 `p` 와 지수를 포함합니다.

**classmethod float.fromhex(*s*)**
  16진수 문자열 *s* 로 표현되는 float를 돌려주는 클래스 메서드. 문자열 *s* 는 앞뒤 공백을 가질 수 있습니다.

[`float.hex()`](#float.hex "float.hex") 는 인스턴스 메서드인 반면, [`float.fromhex()`](#float.fromhex "float.fromhex") 는 클래스 메서드임에 주의하세요.

16진수 문자열은 다음과 같은 형식을 취합니다:

```python
[sign] ['0x'] integer ['.' fraction] ['p' exponent]
```

여기서 선택적인 `sign`은 `+`나 `-`가 될 수 있고, `integer`와 `fraction`은 16진수 숫자의 문자열이며, `exponent`는 선행 부호가 선택적으로 붙을 수 있는 10진 정수입니다. 대소 문자는 중요하지 않으며, 정수부나 소수부에 적어도 하나의 16진수 숫자가 있어야 합니다. 이 문법은 C99 표준의 섹션 6.4.4.2에 지정된 문법과 유사하고, Java 1.5부터 사용되는 문법과도 유사합니다. 특히, [`float.hex()`](#float.hex "float.hex")의 출력은 C나 Java 코드에서 16진수 부동 소수점 리터럴로 사용할 수 있으며, C의 `%a` 포맷 문자나 Java의 `Double.toHexString`이 만든 16진수 문자열은 [`float.fromhex()`](#float.fromhex "float.fromhex")가 받아들입니다.

지수는 16진수가 아닌 십진수로 쓰이고, 숫자에 곱해지는 2의 거듭제곱을 제공한다는 점에 유의하십시오. 예를 들어, 16진수 문자열 `0x3.a7p10` 는 부동 소수점 숫자 `\ (3 + 10./16 + 7./16**2) * 2.0**10` 또는 `3740.0` 를 나타냅니다:

```python
>>> float.fromhex('0x3.a7p10')
3740.0
```

`3740.0` 에 역변환을 적용하면 같은 숫자를 나타내는 다른 16진수 문자열을 얻을 수 있습니다:

```python
>>> float.hex(3740.0)
'0x1.d380000000000p+11'
```

### Complex의 추가 메서드

`complex` 형은 [`numbers.Complex`](../library/numbers.md#numbers.Complex "numbers.Complex") [추상 베이스 클래스](../glossary.md#term-abstract-base-class)를 구현합니다. `complex`에는 다음과 같은 추가 메서드도 있습니다.

**classmethod complex.from_number(*x*)**
  숫자를 복소수로 변환하는 클래스 메서드.

  일반적인 파이썬 객체 `x`의 경우, `complex.from_number(x)`는 `x.__complex__()`로 위임합니다. [`__complex__()`](../reference/datamodel.md#object.__complex__ "object.__complex__")가 정의되지 않았으면 [`__float__()`](../reference/datamodel.md#object.__float__ "object.__float__")로 대체합니다. `__float__()`가 정의되지 않았으면 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__")로 대체합니다.

  버전 3.14에 추가.

### 숫자 형의 해싱

형이 다를 수도 있는 숫자 `x`와 `y`에 대해, `x == y`이면 항상 `hash(x) == hash(y)`여야 합니다 (자세한 내용은 [`__hash__()`](../reference/datamodel.md#object.__hash__ "object.__hash__") 메서드 설명서를 참조하세요). 여러 숫자 형([`int`](functions.md#int "int"), [`float`](functions.md#float "float"), [`decimal.Decimal`](../library/decimal.md#decimal.Decimal "decimal.Decimal"), [`fractions.Fraction`](../library/fractions.md#fractions.Fraction "fractions.Fraction")을 포함합니다)에 걸친 구현의 용이함과 효율성을 위해, 숫자 형에 대한 파이썬의 해시는 모든 유리수에 대해 정의된 하나의 수학 함수에 기반합니다. 따라서 `int`와 `fractions.Fraction`의 모든 인스턴스와, `float`와 `decimal.Decimal`의 모든 유한 인스턴스에 적용됩니다. 본질적으로, 이 함수는 고정된 소수 `P`에 대한 모듈로 `P` 환원으로 주어집니다. `P`의 값은 [`sys.hash_info`](../library/sys.md#sys.hash_info "sys.hash_info")의 [`modulus`](../library/sys.md#sys.hash_info.modulus "sys.hash_info.modulus") 어트리뷰트로 파이썬에서 사용할 수 있습니다.

현재, 사용되는 소수는 32-비트 C long을 가진 기계에서는 `P = 2**31 - 1` 이고, 64-비트 C long을 가진 기계에서는 `P = 2**61 - 1` 입니다.

다음은 규칙에 대한 세부 사항입니다:

- `x = m / n` 이 음이 아닌 유리수이고 `n` 이 `P` 로 나뉘지 않는다면, `hash(x)` 를 `m * invmod(n, P) % P` 로 정의합니다. 여기서 `invmod(n, P)` 는 `n` 의 모듈로 `P` 역수를 줍니다.
- `x = m / n` 이 음이 아닌 유리수이고 `n` 이 `P` 나뉘면 (하지만 `m` 은 나뉘지 않으면) `n` 은 모듈로 `P` 역수를 가지지 않고 위의 규칙은 적용되지 않습니다; 이 경우 `hash(x)` 를 상숫값 `sys.hash_info.inf` 로 정의합니다.
- `x = m / n` 이 음의 유리수이면 `hash(x)` 를 `-hash(-x)` 로 정의합니다. 얻어진 해시가 `-1` 이면 `-2` 로 바꿉니다.
- 특정 값 `sys.hash_info.inf`와 `-sys.hash_info.inf`는 각각 양의 무한대와 음의 무한대의 해시값으로 사용됩니다.
- 복소수([`complex`](functions.md#complex "complex")) `z` 의 경우, `hash(z.real) + sys.hash_info.imag * hash(z.imag)` 를 계산하여 실수부와 허수부의 해시값을 결합하는데, `2**sys.hash_info.width` 의 모듈로로 환원해서 `range(-2**(sys.hash_info.width - 1), 2**(sys.hash_info.width - 1))` 범위에 들어가도록 만듭니다. 다시 한번, 결과가 `-1` 이라면 `-2` 로 바꿉니다.

위의 규칙을 명확히 하기 위해, 여기에 유리수, [`float`](functions.md#float "float"), [`complex`](functions.md#complex "complex") 의 해시를 계산하는, 내장 해시와 동등한, 파이썬 코드를 예시합니다:

```python
import sys, math

def hash_fraction(m, n):
    """Compute the hash of a rational number m / n.

    Assumes m and n are integers, with n positive.
    Equivalent to hash(fractions.Fraction(m, n)).

    """
    P = sys.hash_info.modulus
    # Remove common factors of P.  (Unnecessary if m and n already coprime.)
    while m % P == n % P == 0:
        m, n = m // P, n // P

    if n % P == 0:
        hash_value = sys.hash_info.inf
    else:
        # Fermat's Little Theorem: pow(n, P-1, P) is 1, so
        # pow(n, P-2, P) gives the inverse of n modulo P.
        hash_value = (abs(m) % P) * pow(n, P - 2, P) % P
    if m < 0:
        hash_value = -hash_value
    if hash_value == -1:
        hash_value = -2
    return hash_value

def hash_float(x):
    """Compute the hash of a float x."""

    if math.isnan(x):
        return object.__hash__(x)
    elif math.isinf(x):
        return sys.hash_info.inf if x > 0 else -sys.hash_info.inf
    else:
        return hash_fraction(*x.as_integer_ratio())

def hash_complex(z):
    """Compute the hash of a complex number z."""

    hash_value = hash_float(z.real) + sys.hash_info.imag * hash_float(z.imag)
    # do a signed reduction modulo 2**sys.hash_info.width
    M = 2**(sys.hash_info.width - 1)
    hash_value = (hash_value & (M - 1)) - (hash_value & M)
    if hash_value == -1:
        hash_value = -2
    return hash_value
```

## 불리언 형 - [`bool`](functions.md#bool "bool")

불리언은 논릿값을 나타냅니다. [`bool`](functions.md#bool "bool") 형에는 정확히 두 개의 상수 인스턴스 `True`와 `False`가 있습니다.

내장 함수 [`bool()`](functions.md#bool "bool")은 값을 논릿값으로 해석할 수 있는 경우 모든 값을 불리언으로 변환합니다 (위의 [논리값 검사](#truth) 섹션을 참조하세요).

논리 연산에는 [불리언 연산자](#boolean) `and`, `or`, `not`을 사용하십시오. 비트 연산자 `&`, `|`, `^`를 두 불리언에 적용하면, 논리 연산 “and”, “or”, “xor”와 동등한 bool을 반환합니다. 하지만 `&`, `|`, `^`보다는 논리 연산자 `and`, `or`, `!=`를 사용하는 것이 좋습니다.

버전 3.12부터 폐지됨: 비트 반전 연산자 `~`의 사용은 폐지되었으며 파이썬 3.16에서 에러를 발생시킬 것입니다.

[`bool`](functions.md#bool "bool")은 [`int`](functions.md#int "int")의 서브 클래스입니다 ([숫자 형 — int, float, complex](#typesnumeric)을 참조하세요). 많은 숫자 문맥에서, `False`와 `True`는 각각 정수 0과 1처럼 동작합니다. 하지만 이에 의존하는 것은 권장되지 않습니다. 대신 [`int()`](functions.md#int "int")를 사용하여 명시적으로 변환하십시오.

## 이터레이션 관련 형

파이썬은 컨테이너에 대한 이터레이션 개념을 지원합니다. 이것은 두 개의 메서드를 사용해서 구현됩니다; 이것들은 사용자 정의 클래스가 이터레이션을 지원할 수 있도록 하는 데 사용됩니다. 아래에서 더 자세히 설명할 시퀀스는 항상 이터레이션 메서드를 지원합니다.

### 이터러블

컨테이너 객체가 [이터러블](../glossary.md#term-iterable) 지원을 제공하려면 메서드 하나를 정의해야 합니다:

**container.__iter__()**
  [이터레이터](../glossary.md#term-iterator) 객체를 반환합니다. 이 객체는 아래에서 설명하는 이터레이터 프로토콜을 지원해야 합니다. 컨테이너가 여러 유형의 이터레이션을 지원하면, 그 이터레이션 유형에 대한 이터레이터를 명시적으로 요청하는 추가 메서드를 제공할 수 있습니다. (여러 형태의 이터레이션을 지원하는 객체의 예로는 너비 우선 탐색과 깊이 우선 탐색을 모두 지원하는 트리 구조가 있습니다.) 이 메서드는 파이썬/C API에서 파이썬 객체를 위한 형 구조체의 [`tp_iter`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_iter "PyTypeObject.tp_iter") 슬롯에 대응합니다.

### 이터레이터

이터레이터 객체 자체는 다음과 같은 두 가지 메서드를 지원해야 하는데, 둘이 함께 *이터레이터 프로토콜 (iterator protocol)* 를 이룹니다.:

**iterator.__iter__()**
  [이터레이터](../glossary.md#term-iterator) 객체 자신을 반환합니다. 이는 컨테이너와 이터레이터 모두 [`for`](../reference/compound_stmts.md#for)와 [`in`](../reference/expressions.md#in) 문에 사용할 수 있게 하는 데 필요합니다. 이 메서드는 파이썬/C API에서 파이썬 객체를 위한 형 구조체의 [`tp_iter`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_iter "PyTypeObject.tp_iter") 슬롯에 대응합니다.

**iterator.__next__()**
  [이터레이터](../glossary.md#term-iterator)에서 다음 항목을 반환합니다. 더 이상 항목이 없으면 [`StopIteration`](exceptions.md#StopIteration "StopIteration") 예외를 발생시킵니다. 이 메서드는 파이썬/C API에서 파이썬 객체를 위한 형 구조체의 [`tp_iternext`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_iternext "PyTypeObject.tp_iternext") 슬롯에 대응합니다.

파이썬은 일반적이거나 특정한 시퀀스 형, 딕셔너리, 기타 더 특화된 형태에 대한 이터레이션을 지원하기 위해 여러 이터레이터 객체를 정의합니다. 이터레이터 프로토콜의 구현을 넘어서 개별적인 형이 중요하지는 않습니다.

일단 이터레이터의 [`__next__()`](#iterator.__next__ "iterator.__next__") 메서드가 [`StopIteration`](exceptions.md#StopIteration "StopIteration") 를 일으키면, 그 이후의 호출에 대해서도 같이 동작해야 합니다. 이 속성을 따르지 않는 구현은 망가진 것으로 간주합니다.

### 제너레이터 형

파이썬의 [제너레이터](../glossary.md#term-generator), 더 정확하게는 [제너레이터 함수](../glossary.md#term-generator-function)와 [제너레이터 이터레이터](../glossary.md#term-generator-iterator)는 이터레이터 프로토콜을 구현하는 편리한 방법을 제공합니다.

하나 이상의 [일드 표현식](../reference/expressions.md#yieldexpr)을 포함하는 함수는 [제너레이터 함수](../glossary.md#term-generator-function)입니다. 예를 들면:

```python
>>> def count_to_three():
...     yield 0
...     yield 1
...     yield 2
...     yield 3
```

제너레이터 함수는 일반 [사용자 정의 함수](../reference/datamodel.md#user-defined-funcs)처럼 동작하지만(예를 들어, 같은 어트리뷰트를 갖습니다), 제너레이터 함수를 호출하면 [제너레이터 이터레이터](#generator-methods)를 반환합니다:

```python
>>> count_to_three()
<generator object count_to_three at 0x7f33a2305000>
```

제너레이터 이터레이터를 이터레이트하면 하부 제너레이터 함수의 코드를 실행하여, [`yield`](../reference/simple_stmts.md#yield)된 각 값을 차례로 생성합니다:

```python
>>> for number in count_to_three():
...     print(number)
0
1
2
3

>>> list(count_to_three())
[0, 1, 2, 3]
```

제너레이터 함수의 일반적인 용도 중 하나는 사용자 정의 이터러블 객체의 [`__iter__()`](../reference/datamodel.md#object.__iter__ "object.__iter__") 메서드를 구현하는 것입니다. 예를 들면:

```python
>>> class CardDeck:
...     def __iter__(self):
...         yield 'three of clubs'
...         yield 'ace of hearts'

>>> list(CardDeck())
['three of clubs', 'ace of hearts']
```

#### 제너레이터 이터레이터

제너레이터 이터레이터는 [이터레이터 프로토콜](#stdtypes-iterators)을 구현합니다. 이를 이터레이트하면 하부 제너레이터 함수의 실행이 진행됩니다.

**generator.__next__()**
  제너레이터 함수의 실행을 시작하거나, 함수가 현재 일시 중지된 [일드 표현식](../reference/expressions.md#yieldexpr)에서 재개합니다. 제너레이터 함수가 [`__next__()`](#generator.__next__ "generator.__next__") 메서드로 재개될 때, 현재의 일드 표현식은 항상 [`None`](constants.md#None "None")으로 평가됩니다. 그런 다음 실행은 다음 일드 표현식까지 계속되고, 거기에서 제너레이터는 다시 일시 중지되며, [`yield`](../reference/simple_stmts.md#yield) 키워드 뒤에 있는 표현식의 값이 `__next__()`의 호출자에게 반환됩니다. 제너레이터가 다른 값을 일드하지 않고 종료하면, `__next__()`는 [`StopIteration`](exceptions.md#StopIteration "StopIteration") 예외를 발생시켜 이터레이션이 완료되었음을 알립니다.

  이 메서드는 보통 묵시적으로 호출됩니다. 예를 들어, [`for`](../reference/compound_stmts.md#for) 루프나 내장 [`next()`](functions.md#next "next") 함수가 호출합니다.

제너레이터 이터레이터에는 일반 이터레이터보다 몇 가지 메서드가 더 있으며, 하부 제너레이터 함수의 실행을 제어하는 데 사용할 수 있습니다:

**generator.send(*value*)**
  제너레이터 함수로 값을 “보냅니다”: *value* 인자는 현재 일드 표현식의 결과가 됩니다.

  그 외에는, 이 메서드는 [`__next__()`](#generator.__next__ "generator.__next__")처럼 동작합니다. 하부 함수를 재개하고, 다음에 일드된 값을 반환하거나 [`StopIteration`](exceptions.md#StopIteration "StopIteration")을 발생시킵니다.

  제너레이터를 시작하기 위해 [`send()`](#generator.send "generator.send")를 호출할 때는, 값을 받을 수 있는 현재 일드 표현식이 없으므로 반드시 인자로 [`None`](constants.md#None "None")을 사용하여 호출해야 합니다.

**generator.throw(*value*)**

**generator.throw(*type*[, *value*[, *traceback*]])**
  제너레이터가 현재 일시 중지된 지점에서 예외를 발생시킵니다.

  그 외에는, 이 메서드는 [`__next__()`](#generator.__next__ "generator.__next__")처럼 동작합니다. 하부 함수를 재개하고, 다음에 일드된 값을 반환하거나 [`StopIteration`](exceptions.md#StopIteration "StopIteration")을 발생시킵니다. 제너레이터 함수가 전달된 예외를 잡지 않거나 다른 예외를 발생시키면, 그 예외가 호출자로 전파됩니다.

  제너레이터를 시작하기 위해 [`throw()`](#generator.throw "generator.throw")를 호출하면, 제너레이터는 즉시 종료하고(즉, 이후의 [`__next__()`](#generator.__next__ "generator.__next__") 호출은 [`StopIteration`](exceptions.md#StopIteration "StopIteration")을 발생시킵니다) 던져진 예외는 `throw()`의 호출자로 전파됩니다.

  일반적인 사용에서는, [`raise`](../reference/simple_stmts.md#raise) 키워드를 사용하는 방식과 비슷하게, 예외 인스턴스인 단일 인자로 호출됩니다.

  하지만 이전 버전과의 호환성을 위해, 이전 파이썬 버전의 관례를 따르는 두 번째 서명도 지원됩니다. *type* 인자는 예외 클래스여야 하고, *value*는 예외 인스턴스여야 합니다. *value*가 제공되지 않으면, *type* 생성자를 호출하여 인스턴스를 얻습니다. *traceback*이 제공되면 예외에 설정되고, 그렇지 않으면 *value*에 저장된 기존 [`__traceback__`](exceptions.md#BaseException.__traceback__ "BaseException.__traceback__") 어트리뷰트가 지워질 수 있습니다.

  버전 3.12에서 변경: 두 번째 서명 (type[, value[, traceback]])는 폐지되었으며, 향후 파이썬 버전에서 제거될 수 있습니다.

**generator.close()**
  제너레이터 함수가 현재 일시 중지된 지점에서 [`GeneratorExit`](exceptions.md#GeneratorExit "GeneratorExit") 예외를 발생시킵니다 (`throw(GeneratorExit)`를 호출하는 것과 동등합니다).

  제너레이터 함수가 이미 종료했거나(예외나 정상적인 반환으로 인해), (예외를 잡지 않아) [`GeneratorExit`](exceptions.md#GeneratorExit "GeneratorExit")를 발생시키면, [`close()`](#generator.close "generator.close")는 [`None`](constants.md#None "None")을 반환합니다. 제너레이터가 값을 일드하면, [`RuntimeError`](exceptions.md#RuntimeError "RuntimeError")가 발생합니다. 제너레이터가 다른 예외를 발생시키면, 호출자로 전파됩니다. 제너레이터가 닫힐 때 값을 반환하면, `close()`가 그 값을 반환합니다.

  제너레이터 이터레이터가 종료하기 전에 가비지 수거되면, [`close()`](#generator.close "generator.close")가 자동으로 호출됩니다.

  버전 3.13에서 변경: 제너레이터가 닫힐 때 값을 반환하면, [`close()`](#generator.close "generator.close")가 그 값을 반환합니다. 이전에는 `None`을 반환했습니다.

제너레이터 메서드([`__next__()`](#generator.__next__ "generator.__next__"), [`send()`](#generator.send "generator.send"), [`throw()`](#generator.throw "generator.throw"), [`close()`](#generator.close "generator.close")) 중 하나가 이미 실행 중일 때 이 메서드 중 어느 것이라도 호출하면 [`ValueError`](exceptions.md#ValueError "ValueError") 예외가 발생합니다.

#### 비동기 제너레이터 이터레이터

이 하위 섹션에서는 비동기 제너레이터 이터레이터의 메서드를 설명합니다. 이 메서드들은 비동기 제너레이터 함수의 실행을 제어하는 데 사용됩니다.

**async agen.__anext__()**
  [어웨이터블](../glossary.md#term-awaitable)을 반환합니다. 이 어웨이터블이 실행되면 비동기 제너레이터 함수의 실행을 시작하거나, 함수가 현재 일시 중지된 [일드 표현식](../reference/expressions.md#yieldexpr)에서 재개합니다. 비동기 제너레이터 함수가 [`__anext__()`](#agen.__anext__ "agen.__anext__") 메서드로 재개될 때, 반환된 어웨이터블에서 현재의 일드 표현식은 항상 [`None`](constants.md#None "None")으로 평가되며, 어웨이터블이 실행되면 다음 일드 표현식까지 계속됩니다. [`yield`](../reference/simple_stmts.md#yield) 키워드 뒤에 있는 표현식의 값은 완료되는 코루틴이 발생시키는 [`StopIteration`](exceptions.md#StopIteration "StopIteration") 예외의 값입니다. 비동기 제너레이터가 다른 값을 일드하지 않고 종료하면, 어웨이터블은 대신 [`StopAsyncIteration`](exceptions.md#StopAsyncIteration "StopAsyncIteration") 예외를 발생시켜 비동기 이터레이션이 완료되었음을 알립니다.

  이 메서드는 보통 [`async for`](../reference/compound_stmts.md#async-for) 루프나 내장 [`anext()`](functions.md#anext "anext") 함수가 묵시적으로 호출합니다.

비동기 제너레이터 이터레이터에는 일반 비동기 이터레이터보다 몇 가지 메서드가 더 있으며, 하부 제너레이터 함수의 실행을 제어하는 데 사용할 수 있습니다:

**async agen.asend(*value*)**
  어웨이터블을 반환합니다. 이 어웨이터블이 실행되면 하부 비동기 제너레이터 함수로 값을 “보냅니다”: *value* 인자는 현재 일드 표현식의 결과가 됩니다.

  그 외에는, 이 메서드는 [`__anext__()`](#agen.__anext__ "agen.__anext__")처럼 동작합니다. 반환된 어웨이터블이 실행되면, 하부 함수를 재개하고, 다음에 일드된 값을 발생한 [`StopIteration`](exceptions.md#StopIteration "StopIteration")의 값으로 반환하거나 [`StopAsyncIteration`](exceptions.md#StopAsyncIteration "StopAsyncIteration")을 발생시킵니다.

  비동기 제너레이터를 시작하기 위해 [`asend()`](#agen.asend "agen.asend")를 호출할 때는, 값을 받을 수 있는 일드 표현식이 없으므로 반드시 인자로 [`None`](constants.md#None "None")을 사용하여 호출해야 합니다.

**async agen.athrow(*value*)**

**async agen.athrow(*type*[, *value*[, *traceback*]])**
  어웨이터블을 반환합니다. 이 어웨이터블이 실행되면 하부 비동기 제너레이터 함수가 현재 일시 중지된 지점에서 예외를 발생시킵니다.

  그 외에는, 이 메서드는 [`__anext__()`](#agen.__anext__ "agen.__anext__")처럼 동작합니다. 반환된 어웨이터블이 실행되면, (예외가 발생한 상태로) 하부 함수를 재개하고, 다음에 일드된 값을 발생한 [`StopIteration`](exceptions.md#StopIteration "StopIteration")의 값으로 반환하거나 [`StopAsyncIteration`](exceptions.md#StopAsyncIteration "StopAsyncIteration")을 발생시킵니다. 하부 함수가 전달된 예외를 잡지 않거나 다른 예외를 발생시키면, 어웨이터블이 실행될 때 그 예외가 어웨이터블의 호출자로 전파됩니다.

  제너레이터를 시작하기 위해 [`athrow()`](#agen.athrow "agen.athrow")를 호출하면, 어웨이터블이 실행될 때 제너레이터가 종료하고(즉, 이후의 [`__anext__()`](#agen.__anext__ "agen.__anext__") 결과는 실행될 때 [`StopAsyncIteration`](exceptions.md#StopAsyncIteration "StopAsyncIteration")을 발생시킵니다) 던져진 예외는 어웨이터블의 호출자로 전파됩니다.

  일반적인 사용에서는, [`raise`](../reference/simple_stmts.md#raise) 키워드를 사용하는 방식과 비슷하게, 예외 인스턴스인 단일 인자로 호출됩니다.

  하지만 이전 버전과의 호환성을 위해, 두 번째 서명도 지원됩니다. [`generator.throw()`](#generator.throw "generator.throw")와 같은 방식으로 세 개의 인자로부터 예외 인스턴스를 만듭니다.

  버전 3.12에서 변경: 두 번째 서명 (type[, value[, traceback]])는 폐지되었으며, 향후 파이썬 버전에서 제거될 수 있습니다.

**async agen.aclose()**
  어웨이터블을 반환합니다. 이 어웨이터블이 실행되면 하부 비동기 제너레이터 함수가 현재 일시 중지된 지점에 [`GeneratorExit`](exceptions.md#GeneratorExit "GeneratorExit")를 던집니다 (`athrow(GeneratorExit)`를 호출하는 것과 동등합니다).

  그런 다음 비동기 제너레이터 함수가 정상적으로 종료하거나, 이미 닫혔거나, (예외를 잡지 않아) [`GeneratorExit`](exceptions.md#GeneratorExit "GeneratorExit")를 발생시키면, 반환된 어웨이터블은 [`StopIteration`](exceptions.md#StopIteration "StopIteration") 예외를 발생시킵니다. 이후의 [`__anext__()`](#agen.__anext__ "agen.__anext__")나 [`asend()`](#agen.asend "agen.asend") 호출이 반환하는 어웨이터블은 [`StopAsyncIteration`](exceptions.md#StopAsyncIteration "StopAsyncIteration") 예외를 발생시킵니다.

  비동기 제너레이터가 값을 일드하면, 어웨이터블이 [`RuntimeError`](exceptions.md#RuntimeError "RuntimeError")를 발생시킵니다. 비동기 제너레이터가 다른 예외를 발생시키면, 그 예외는 어웨이터블의 호출자로 전파됩니다.

  비동기 제너레이터가 예외나 정상 종료로 인해 이미 종료했으면, 이후의 [`aclose()`](#agen.aclose "agen.aclose") 호출은 아무 일도 하지 않는 어웨이터블을 반환합니다.

## 시퀀스 형 — [`list`](#list "list"), [`tuple`](#tuple "tuple"), [`range`](#range "range")

세 가지 기본 시퀀스 형이 있습니다: 리스트, 튜플, 범위 객체. [바이너리 데이터](#binaryseq) 와 [텍스트 문자열](#textseq) 의 처리를 위해 추가된 시퀀스 형들은 별도의 섹션에서 설명합니다.

### 공통 시퀀스 연산

다음 표의 연산들은 대부분의 가변과 불변 시퀀스에서 지원됩니다. 사용자 정의 시퀀스에서 이 연산들을 올바르게 구현하기 쉽게 하려고 [`collections.abc.Sequence`](../library/collections.abc.md#collections.abc.Sequence "collections.abc.Sequence") ABC가 제공됩니다.

이 표는 우선순위에 따라 오름차순으로 시퀀스 연산들을 나열합니다. 표에서, *s* 와 *t* 는 같은 형의 시퀀스고, *n*, *i*, *j*, *k* 는 정수이고, *x* 는 *s* 가 요구하는 형과 값 제한을 만족하는 임의의 객체입니다.

`in` 과 `not in` 연산은 비교 연산과 우선순위가 같습니다. `+` (이어 붙이기)와 `*` (반복) 연산은 대응하는 숫자 연산과 같은 우선순위를 갖습니다. [[3]](#id14)

여러 시퀀스 연산의 비용은 [내장형에 대한 연산의 시간 복잡도](time-complexity.md#time-complexity)를 참조하세요.

| 연산 | 결과 | 노트 |
| --- | --- | --- |
| `x in s` | *s* 의 항목 중 하나가 *x* 와 같으면 `True`, 그렇지 않으면 `False` | (1) |
| `x not in s` | *s* 의 항목 중 하나가 *x* 와 같으면 `False`, 그렇지 않으면 `True` | (1) |
| `s + t` | *s* 와 *t* 의 이어 붙이기 | (6)(7) |
| `s * n` 또는 `n * s` | *s* 를 그 자신에 *n* 번 더하는 것과 같습니다 | (2)(7) |
| `s[i]` | *s* 의 *i* 번째 항목, 0에서 시작합니다 | (3)(8) |
| `s[i:j]` | *s* 의 *i* 에서 *j* 까지의 슬라이스 | (3)(4) |
| `s[i:j:k]` | *s* 의 *i* 에서 *j* 까지 스텝 *k* 의 슬라이스 | (3)(5) |
| `len(s)` | *s* 의 길이 |  |
| `min(s)` | *s* 의 가장 작은 항목 |  |
| `max(s)` | *s* 의 가장 큰 항목 |  |

같은 형의 시퀀스는 비교를 지원합니다. 특히, 튜플과 리스트는 대응하는 항목들을 사전적으로 비교합니다. 이것은 같다고 비교되기 위해서는, 모든 항목이 같다고 비교되고, 두 시퀀스의 형과 길이가 같아야 함을 의미합니다. (자세한 내용은 언어 레퍼런스의 [비교](../reference/expressions.md#comparisons)를 참조하십시오.)

가변 시퀀스에 대한 순방향과 역방향 이터레이터는 인덱스를 사용하여 값에 접근합니다. 하부 시퀀스가 변경되더라도 이 인덱스는 계속 앞으로(또는 뒤로) 나아갑니다. 이터레이터는 [`IndexError`](exceptions.md#IndexError "IndexError")나 [`StopIteration`](exceptions.md#StopIteration "StopIteration")을 만날 때만(또는 인덱스가 0 미만으로 떨어질 때만) 종료합니다.

노트:

1. `in` 과 `not in` 연산은 일반적으로 단순한 포함 검사를 위해서만 사용되지만, 몇몇 특수한 시퀀스 ([`str`](#str "str"), [`bytes`](#bytes "bytes"), [`bytearray`](#bytearray "bytearray") 같은) 들은 서브 시퀀스 검사에 사용하기도 합니다:

   ```python
   >>> "gg" in "eggs"
   True
   ```
2. *n* 의 값이 `0` 보다 작으면 `0` 으로 처리됩니다 (*s* 와 같은 형의 빈 시퀀스가 됩니다). 시퀀스 *s* 의 항목들이 복사되지 않음에 주의해야 합니다; 그들은 여러 번 참조됩니다. 이것은 종종 새 파이썬 프로그래머들을 괴롭힙니다; 이 코드를 살펴보세요:

   ```python
   >>> lists = [[]] * 3
   >>> lists
   [[], [], []]
   >>> lists[0].append(3)
   >>> lists
   [[3], [3], [3]]
   ```

   무슨 일이 일어났는가 하면, `[[]]` 는 빈 리스트를 포함하는 길이 1인 리스트인데, `[[]] * 3` 의 세 항목은 모두 같은 빈 리스트를 참조합니다. `lists` 의 어느 항목을 수정하더라도 이 하나의 리스트를 수정하게 됩니다. 서로 다른 리스트들을 포함하는 리스트는 이런 식으로 만들 수 있습니다:

   ```python
   >>> lists = [[] for i in range(3)]
   >>> lists[0].append(3)
   >>> lists[1].append(5)
   >>> lists[2].append(7)
   >>> lists
   [[3], [5], [7]]
   ```

   더 자세한 설명은 FAQ 항목 [다차원 리스트를 어떻게 만듭니까?](../faq/programming.md#faq-multidimensional-list)에서 얻을 수 있습니다.
3. *i* 또는 *j* 가 음수인 경우, 인덱스는 시퀀스 *s* 의 끝에 상대적입니다: `len(s) + i` 이나 `len(s) + j` 로 치환됩니다. 하지만 `-0` 은 여전히 `0` 입니다.
4. *i*에서 *j*까지의 *s*의 슬라이스는 `i <= k < j`를 만족하는 인덱스 *k*의 항목들로 구성된 시퀀스로 정의됩니다.

   - *i*가 생략되거나 `None`이면, `0`을 사용합니다.
   - *j*가 생략되거나 `None`이면, `len(s)`를 사용합니다.
   - *i*나 *j*가 `-len(s)`보다 작으면, `0`을 사용합니다.
   - *i*나 *j*가 `len(s)`보다 크면, `len(s)`를 사용합니다.
   - *i*가 *j*보다 크거나 같으면, 슬라이스는 비어 있습니다.
5. 스텝 *k* 가 있는 *i* 에서 *j* 까지의 슬라이스는 `0 <= n < (j-i)/k` 를 만족하는 인덱스 `x = i + n*k` 의 항목들로 구성된 시퀀스로 정의됩니다. 다시 말하면, 인덱스는 `i`, `i+k`, `i+2*k`, `i+3*k` 등이며 *j* 에 도달할 때 멈춥니다 (하지만 절대 *j* 를 포함하지는 않습니다). *k* 가 양수면 *i* 와 *j* 는 더 큰 경우 `len(s)` 로 줄어듭니다. *k* 가 음수면, *i* 와 *j* 는 더 큰 경우 `len(s) - 1` 로 줄어듭니다. *i* 또는 *j* 가 생략되거나 `None` 이면, 그것들은 “끝” 값이 됩니다 (끝은 *k* 의 부호에 따라 달라집니다). *k* 는 0일 수 없음에 주의하세요. *k* 가 `None` 이면 `1` 로 취급됩니다.

6. 불변 시퀀스를 이어 붙이면 항상 새로운 객체가 생성됩니다. 이것은 반복적으로 이어붙이기를 해서 시퀀스를 만들 때 실행 시간이 시퀀스의 총 길이의 제곱에 비례한다는 뜻입니다. 선형 실행 시간 비용을 얻으려면 아래 대안 중 하나로 전환해야 합니다:

   - [`str`](#str "str") 객체를 이어붙이기를 한다면, 리스트를 만들고 마지막에 [`str.join()`](#str.join "str.join") 을 사용하거나 [`io.StringIO`](../library/io.md#io.StringIO "io.StringIO") 인스턴스에 쓰고 완료될 때 값을 꺼낼 수 있습니다
   - [`bytes`](#bytes "bytes") 객체를 연결하는 경우 비슷하게 [`bytes.join()`](#bytes.join "bytes.join") 또는 [`io.BytesIO`](../library/io.md#io.BytesIO "io.BytesIO") 를 사용하거나, [`bytearray`](#bytearray "bytearray") 객체를 사용하여 제자리에서 이어붙이기를 할 수 있습니다. `bytearray` 객체는 가변이고 효율적인 과할당(overallocation) 메커니즘을 가지고 있습니다.
   - [`tuple`](#tuple "tuple") 객체를 이어붙이기를 한다면, 대신 [`list`](#list "list")를 extend 하십시오.
   - 다른 형의 경우 관련 클래스 문서를 조사하십시오.
7. 일부 시퀀스 형 (예를 들어 [`range`](#range "range"))은 특정 패턴을 따르는 항목 시퀀스 만 지원하기 때문에 시퀀스 이어붙이기나 반복을 지원하지 않습니다.
8. *i*가 시퀀스 범위를 벗어나면 [`IndexError`](exceptions.md#IndexError "IndexError")를 발생시킵니다.

시퀀스 메서드

시퀀스 형은 다음 메서드도 지원합니다:

**sequence.count(*value*, */*)**
  *sequence*에서 *value*가 나타나는 총횟수를 반환합니다.

**sequence.index(*value*[, *start*[, *stop*]])**
  *sequence*에서 *value*가 처음 나타나는 인덱스를 반환합니다.

  *sequence*에서 *value*를 찾을 수 없으면 [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다.

  *start*나 *stop* 인자를 사용하면 *start*에서 시작하여 *stop*에서 끝나는 시퀀스의 하위 섹션을 효율적으로 검색할 수 있습니다. 이는 대략 `start + sequence[start:stop].index(value)`와 동등하지만, 데이터를 복사하지 않습니다.

  조심

  모든 시퀀스 형이 *start*와 *stop* 인자 전달을 지원하는 것은 아닙니다.

### 불변 시퀀스 형

불변 시퀀스 형이 일반적으로 구현하지만, 가변 시퀀스 형에서는 구현되지 않는 연산은 내장 [`hash()`](functions.md#hash "hash") 에 대한 지원입니다.

이 지원은 [`tuple`](#tuple "tuple") 인스턴스와 같은 불변 시퀀스를 [`dict`](#dict "dict") 키로 사용하고 [`set`](#set "set") 및 [`frozenset`](#frozenset "frozenset") 인스턴스에 저장할 수 있도록 합니다.

해시 불가능 값을 포함하는 불변 시퀀스를 해시 하려고 하면 [`TypeError`](exceptions.md#TypeError "TypeError") 를 일으킵니다.

### 가변 시퀀스 형

다음 표의 연산들은 가변 시퀀스 형에 정의되어 있습니다. 사용자 정의 시퀀스에서 이 연산들을 올바르게 구현하기 쉽게 하려고 [`collections.abc.MutableSequence`](../library/collections.abc.md#collections.abc.MutableSequence "collections.abc.MutableSequence") ABC가 제공됩니다.

표에서 *s* 는 가변 시퀀스 형의 인스턴스이고, *t* 는 임의의 이터러블 객체이며, *x* 는 *s* 가 요구하는 형 및 값 제한을 충족시키는 임의의 객체입니다 (예를 들어, [`bytearray`](#bytearray "bytearray") 는 값 제한 `0 <= x <= 255` 를 만족하는 정수만 받아들입니다.

| 연산 | 결과 | 노트 |
| --- | --- | --- |
| `s[i] = x` | *s* 의 항목 *i* 를 *x* 로 대체합니다 |  |
| `del s[i]` | *s*의 항목 *i*를 제거합니다 |  |
| `s[i:j] = t` | *i* 에서 *j* 까지의 *s* 슬라이스가 이터러블 *t* 의 내용으로 대체됩니다 |  |
| `del s[i:j]` | 리스트에서 `s[i:j]`의 요소들을 제거합니다 (`s[i:j] = []`와 같습니다) |  |
| `s[i:j:k] = t` | `s[i:j:k]` 의 항목들이 *t* 의 항목들로 대체됩니다 | (1) |
| `del s[i:j:k]` | 리스트에서 `s[i:j:k]` 의 항목들을 제거합니다 |  |
| `s += t` | *t* 의 내용으로 *s* 를 확장합니다 (대부분 `s[len(s):len(s)] = t` 와 같습니다) |  |
| `s *= n` | 내용이 *n* 번 반복되도록 *s* 를 갱신합니다 | (2) |

노트:

1. *k*가 `1`과 같지 않으면, *t*는 대체하려는 슬라이스와 길이가 같아야 합니다.
2. *n* 값은 정수이거나, [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__") 를 구현하는 객체입니다. *n* 이 0 이거나 음수면 시퀀스를 지웁니다. 시퀀스의 항목들은 복사되지 않습니다; [공통 시퀀스 연산](#typesseq-common)에서 `s * n` 를 위해 설명한 것처럼 여러 번 참조됩니다.

가변 시퀀스 메서드

가변 시퀀스 형은 다음 메서드도 지원합니다:

**sequence.append(*value*, */*)**
  시퀀스의 끝에 *value*를 추가합니다. 이는 `seq[len(seq):len(seq)] = [value]`를 쓰는 것과 동등합니다.

**sequence.clear()**
  버전 3.3에 추가.

  *sequence*에서 모든 항목을 제거합니다. 이는 `del sequence[:]`를 쓰는 것과 동등합니다.

**sequence.copy()**
  버전 3.3에 추가.

  *sequence*의 얕은 사본을 만듭니다. 이는 `sequence[:]`를 쓰는 것과 동등합니다.

  힌트

  `copy()` 메서드는 [`MutableSequence`](../library/collections.abc.md#collections.abc.MutableSequence "collections.abc.MutableSequence") [`ABC`](../library/abc.md#abc.ABC "abc.ABC")의 일부가 아니지만, 대부분의 구상 가변 시퀀스 형이 제공합니다.

**sequence.extend(*iterable*, */*)**
  *iterable*의 내용으로 *sequence*를 확장합니다. 대부분의 경우, 이는 `seq[len(seq):len(seq)] = iterable`을 쓰는 것과 같습니다.

**sequence.insert(*index*, *value*, */*)**
  주어진 *index*에서 *sequence*에 *value*를 삽입합니다. 이는 `sequence[index:index] = [value]`를 쓰는 것과 동등합니다.

**sequence.pop(*index=-1*, */*)**
  *index*에 있는 항목을 가져오고 *sequence*에서 제거하기도 합니다. 기본적으로, *sequence*의 마지막 항목이 제거되고 반환됩니다.

**sequence.remove(*value*, */*)**
  *sequence*에서 `sequence[i] == value`인 첫 번째 항목을 제거합니다.

  *sequence*에서 *value*를 찾을 수 없으면 [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다.

**sequence.reverse()**
  *sequence*의 항목들을 제자리에서 뒤집습니다. 이 메서드는 큰 시퀀스를 뒤집을 때 공간 절약을 유지합니다. 부작용으로 동작한다는 것을 사용자에게 상기시키기 위해, `None`을 반환합니다.

### 리스트(Lists)

리스트는 가변 시퀀스로, 일반적으로 등질 항목들의 모음을 저장하는 데 사용됩니다 (정확한 유사도는 응용 프로그램마다 다를 수 있습니다).

**class list(*iterable=()*, */*)**
  리스트는 여러 가지 방법으로 만들 수 있습니다:

  - 대괄호를 사용하여 빈 리스트를 표시하기: `[]`
  - 대괄호를 사용하여 쉼표로 항목 구분하기: `[a]`, `[a, b, c]`
  - 리스트 컴프리헨션 사용하기: `[x for x in iterable]`
  - 형 생성자를 사용하기: `list()` 또는 `list(iterable)`

  생성자는 항목들과 그 순서가 *iterable* 과 같은 리스트를 만듭니다. *iterable* 은 시퀀스, 이터레이션을 지원하는 컨테이너, 이터레이터 객체가 될 수 있습니다. *iterable* 이 이미 리스트라면, `iterable[:]` 과 비슷하게 복사본을 만들어서 반환합니다. 예를 들어, `list('abc')` 는 `['a', 'b', 'c']` 를 반환하고 `list( (1, 2, 3) )` 는 `[1, 2, 3]` 를 반환합니다. 인자가 주어지지 않으면, 생성자는 새로운 빈 리스트인 `[]` 을 만듭니다.

  다른 많은 연산도 리스트를 만드는데, 내장 [`sorted()`](functions.md#sorted "sorted") 도 그런 것 중 하나다.

  리스트는 항목의 형에 대해 [제네릭](../library/typing.md#generics)입니다.

  리스트는 [공통](#typesseq-common) 과 [가변](#typesseq-mutable) 시퀀스 연산들을 모두 구현합니다. 또한, 리스트는 다음과 같은 추가 메서드를 제공합니다:

  **sort(*, *key=None*, *reverse=False*)**
    이 메서드는 항목 간의 `<` 비교만 사용하여 리스트를 제자리에서 정렬합니다. 예외는 억제되지 않습니다 - 비교 연산이 실패하면 전체 정렬 연산이 실패합니다 (리스트는 부분적으로 수정된 상태로 남아있게 됩니다).

    [`sort()`](#list.sort "list.sort") 는 키워드로만 전달할 수 있는 두 개의 인자를 받아들입니다 ([키워드-전용 인자](../glossary.md#keyword-only-parameter)):

    *key* 는 인자 하나를 받아들이는 함수를 지정하는데, 각 리스트 요소에서 비교 키를 추출하는 데 사용됩니다 (예를 들어, `key=str.lower`). 리스트의 각 항목에 해당하는 키는 한 번만 계산된 후 전체 정렬 프로세스에 사용됩니다. 기본값 `None` 은 리스트 항목들이 별도의 키값을 계산하지 않고 직접 정렬된다는 것을 의미합니다.

    [`functools.cmp_to_key()`](../library/functools.md#functools.cmp_to_key "functools.cmp_to_key") 유틸리티는 2.x 스타일 *cmp* 함수를 *key* 함수로 변환하는 데 사용할 수 있습니다.

    *reverse* 는 논리값입니다. `True` 로 설정되면, 각 비교가 역전된 것처럼 리스트 요소들이 정렬됩니다.

    이 메서드는 큰 시퀀스를 정렬할 때 공간 절약을 위해 시퀀스를 제자리에서 수정합니다. 부작용으로 작동한다는 것을 사용자에게 상기시키기 위해 정렬된 시퀀스를 돌려주지 않습니다 (새 정렬 된 리스트 인스턴스를 명시적으로 요청하려면 [`sorted()`](functions.md#sorted "sorted")를 사용하십시오).

    [`sort()`](#list.sort "list.sort") 메서드는 안정적임이 보장됩니다. 정렬은 같다고 비교되는 요소들의 상대적 순서를 변경하지 않으면 안정적입니다 — 이는 여러 번 정렬하는 데 유용합니다 (예를 들어, 부서별로 정렬한 후에 급여 등급으로 정렬).

    정렬 예제와 간단한 정렬 자습서는 [정렬 기법](../howto/sorting.md#sortinghowto)를 참조하십시오.

    리스트가 정렬되는 동안, 리스트를 변경하려고 할 때의, 또는 관찰하려고 할 때조차, 효과는 정의되지 않습니다. 파이썬의 C 구현은 그동안 리스트를 비어있는 것으로 보이게 하고, 정렬 중에 리스트가 변경되었음을 감지할 수 있다면 [`ValueError`](exceptions.md#ValueError "ValueError") 를 일으킵니다.

더 보기

[`list`](#list "list") 객체의 스레드 안전 보장에 대한 자세한 정보는 [리스트 객체의 스레드 안전](threadsafety.md#thread-safety-list)를 참조하세요.

### 튜플(Tuples)

튜플은 불변 시퀀스인데, 보통 이질적인 데이터의 모음을 저장하는 데 사용됩니다 (예를 들어, 내장 [`enumerate()`](functions.md#enumerate "enumerate") 가 만드는 2-튜플). 튜플은 등질적인 데이터의 불변 시퀀스가 필요한 경우에도 사용됩니다 (예를 들어, [`set`](#set "set") 이나 [`dict`](#dict "dict") 인스턴스에 저장하고자 하는 경우).

**class tuple(*iterable=()*, */*)**
  튜플은 여러 가지 방법으로 만들 수 있습니다:

  - 괄호를 사용하여 빈 튜플을 나타내기: `()`
  - 단일 항목 튜플을 위해 끝에 쉼표를 붙이기: `a,` 또는 `\ (a,)`
  - 항목을 쉼표로 구분하기: `a, b, c` 또는 `\ (a, b, c)`
  - 내장 [`tuple()`](#tuple "tuple") 사용하기: `tuple()` 또는 `tuple(iterable)`

  생성자는 항목들과 그 순서가 *iterable* 과 같은 튜플을 만듭니다. *iterable* 은 시퀀스, 이터레이션을 지원하는 컨테이너, 이터레이터 객체가 될 수 있습니다. *iterable* 이 이미 튜플이라면 변경되지 않은 상태로 반환됩니다. 예를 들어 `tuple('abc')` 는 `\ ('a', 'b', 'c')` 를 반환하고, `tuple( [1, 2, 3] )` 는 `\ (1, 2, 3)` 을 반환합니다. 인자가 주어지지 않으면, 생성자는 새로운 빈 튜플인 `\ ()` 을 만듭니다.

  튜플을 만드는 것은 실제로는 괄호가 아닌 쉼표임에 유의하십시오. 괄호는 빈 튜플의 경우를 제외하고는 선택적이거나 문법상의 모호함을 피하고자 필요합니다. 예를 들어, `f(a, b, c)` 는 3개의 인자를 가진 함수 호출이지만, `f((a, b, c))` 는 하나의 인자로 3-튜플을 갖는 함수 호출입니다.

  튜플은 [공통](#typesseq-common) 시퀀스 연산을 모두 구현합니다.

  튜플은 내용의 형에 대해 [제네릭](../library/typing.md#generics)입니다. 자세한 정보는 [튜플 어노테이션에 관한 typing 설명서](../library/typing.md#annotating-tuples)를 참조하세요.

이름에 의한 액세스가 인덱스에 의한 액세스보다 더 명확한 이질적 데이터 컬렉션의 경우, [`collections.namedtuple()`](../library/collections.md#collections.namedtuple "collections.namedtuple") 이 단순한 튜플 객체보다 더 적절한 선택일 수 있습니다.

### 범위

[`range`](#range "range") 형은 숫자의 불변 시퀀스를 나타내며 [`for`](../reference/compound_stmts.md#for) 루프에서 특정 횟수만큼 반복하는 데 흔히 사용됩니다.

**class range(*stop*, */*)**

**class range(*start*, *stop*, *step=1*, */*)**
  range 생성자의 인자는 정수(내장 [`int`](functions.md#int "int")이거나 [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__") 특수 메서드를 구현하는 임의의 객체)여야 합니다. *step* 인자가 생략되면, 기본값은 `1`입니다. *start* 인자가 생략되면, 기본값은 `0`입니다. *step*이 0이면, [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다.

  양수 *step* 의 경우, 범위 `r` 의 내용은 식 `r[i] = start + step*i` 에 의해 결정됩니다. 이때 `i >= 0` 이고 `r[i] < stop` 입니다.

  음수 *step* 의 경우, 범위의 내용은 여전히 식 `r[i] = start + step*i` 에 의해 결정되지만, 제약 조건은 `i >= 0` 과 `r[i] > stop` 이 됩니다.

  `r[0]` 제약 조건을 만족시키지 않으면 범위 객체는 비게 됩니다. 범위는 음의 인덱스를 지원하지만, 이는 시퀀스의 끝에서부터 양의 인덱스만큼 떨어진 인덱스로 해석됩니다.

  [`sys.maxsize`](../library/sys.md#sys.maxsize "sys.maxsize") 보다 큰 절댓값을 포함하는 범위는 허용되지만, ([`len()`](functions.md#len "len") 과 같은) 일부 기능은 [`OverflowError`](exceptions.md#OverflowError "OverflowError") 를 발생시킬 수 있습니다.

  범위 예제:

  ```python
  >>> list(range(10))
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  >>> list(range(1, 11))
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  >>> list(range(0, 30, 5))
  [0, 5, 10, 15, 20, 25]
  >>> list(range(0, 10, 3))
  [0, 3, 6, 9]
  >>> list(range(0, -10, -1))
  [0, -1, -2, -3, -4, -5, -6, -7, -8, -9]
  >>> list(range(0))
  []
  >>> list(range(1, 0))
  []
  ```

  범위는 이어 붙이기와 반복을 제외한 [공통](#typesseq-common) 시퀀스 연산을 모두 구현합니다 (범위 객체는 엄격한 패턴을 따르는 시퀀스 만 나타낼 수 있는데 반복과 이어 붙이기는 보통 그 패턴을 위반한다는 사실에 기인합니다).

  **start**
    *start* 매개변수의 값 (또는 매개변수가 제공되지 않으면 `0`)

  **stop**
    *stop* 매개변수의 값

  **step**
    *step* 매개변수의 값 (또는 매개변수가 제공되지 않으면 `1`)

정규 [`list`](#list "list") 나 [`tuple`](#tuple "tuple") 에 비해 [`range`](#range "range") 형의 장점은 `range` 객체는 표현하는 범위의 크기에 무관하게 항상 같은 (작은) 양의 메모리를 사용한다는 것입니다 (`start`, `stop`, `step` 값만을 저장하고, 필요에 따라 개별 항목과 하위 범위를 계산하기 때문입니다).

범위 객체는 [`collections.abc.Sequence`](../library/collections.abc.md#collections.abc.Sequence "collections.abc.Sequence") ABC를 구현하고, 포함 검사, 요소 인덱스 검색, 슬라이싱, 음수 인덱스 지원과 같은 기능을 제공합니다 ([시퀀스 형 — list, tuple, range](#typesseq) 를 보세요):

```python
>>> r = range(0, 20, 2)
>>> r
range(0, 20, 2)
>>> 11 in r
False
>>> 10 in r
True
>>> r.index(10)
5
>>> r[5]
10
>>> r[:5]
range(0, 10, 2)
>>> r[-1]
18
```

`==` 나 `!=` 로 범위 객체가 같은지 검사하면 시퀀스처럼 비교합니다. 즉, 두 범위 객체가 같은 시퀀스의 값을 나타낼 때 같다고 취급됩니다. (같다고 비교되는 두 개의 범위 객체가 서로 다른 [`start`](#range.start "range.start"), [`stop`](#range.stop "range.stop"), [`step`](#range.step "range.step") 어트리뷰트를 가질 수 있음에 주의하세요. 예를 들어, `range(0) == range(2, 1, 3)` 또는 `range(0, 3, 2) == range(0, 4, 2)`.)

버전 3.2에서 변경: 시퀀스 ABC를 구현합니다. [`int`](functions.md#int "int") 객체의 포함 검사는 모든 항목을 이터레이트하는 대신 상수 시간으로 수행됩니다.

버전 3.3에서 변경: (객체 아이덴티티에 기반을 두는 대신) 범위 객체가 정의하는 값들의 시퀀스에 기반을 둔 비교를 위해 ‘==’ 와 ‘!=’ 를 정의합니다.

[`start`](#range.start "range.start"), [`stop`](#range.stop "range.stop"), [`step`](#range.step "range.step") 어트리뷰트가 추가되었습니다.

더 보기

- [linspace 조리법](https://code.activestate.com/recipes/579000-equally-spaced-numbers-linspace/)은 부동 소수점 응용에 적합한 지연 버전의 range를 구현하는 방법을 보여줍니다.

## 텍스트와 바이너리 시퀀스 형 메서드 요약

다음 표는 텍스트와 바이너리 시퀀스 형의 메서드를 범주별로 요약합니다.

| 범주 | [`str`](#str "str") 메서드 | | | | [`bytes`](#bytes "bytes")와 [`bytearray`](#bytearray "bytearray") 메서드 | | | |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 포매팅 | [`str.format()`](#str.format "str.format") | | | |  | | | |
| [`str.format_map()`](#str.format_map "str.format_map") | | | |  | | | |
| [포맷 문자열 리터럴](../reference/lexical_analysis.md#f-strings) | | | |  | | | |
| [printf 스타일 문자열 포매팅](#old-string-formatting) | | | | [printf 스타일 바이너리 포매팅](#bytes-formatting) | | | |
| 검색과 치환 | [`str.find()`](#str.find "str.find") | [`str.rfind()`](#str.rfind "str.rfind") | | | [`bytes.find()`](#bytes.find "bytes.find") | [`bytes.rfind()`](#bytes.rfind "bytes.rfind") | | |
| [`str.index()`](#str.index "str.index") | [`str.rindex()`](#str.rindex "str.rindex") | | | [`bytes.index()`](#bytes.index "bytes.index") | [`bytes.rindex()`](#bytes.rindex "bytes.rindex") | | |
| [`str.startswith()`](#str.startswith "str.startswith") | | | | [`bytes.startswith()`](#bytes.startswith "bytes.startswith") | | | |
| [`str.endswith()`](#str.endswith "str.endswith") | | | | [`bytes.endswith()`](#bytes.endswith "bytes.endswith") | | | |
| [`str.count()`](#str.count "str.count") | | | | [`bytes.count()`](#bytes.count "bytes.count") | | | |
| [`str.replace()`](#str.replace "str.replace") | | | | [`bytes.replace()`](#bytes.replace "bytes.replace") | | | |
| 분할과 결합 | [`str.split()`](#str.split "str.split") | | [`str.rsplit()`](#str.rsplit "str.rsplit") | | [`bytes.split()`](#bytes.split "bytes.split") | | [`bytes.rsplit()`](#bytes.rsplit "bytes.rsplit") | |
| [`str.splitlines()`](#str.splitlines "str.splitlines") | | | | [`bytes.splitlines()`](#bytes.splitlines "bytes.splitlines") | | | |
| [`str.partition()`](#str.partition "str.partition") | | | | [`bytes.partition()`](#bytes.partition "bytes.partition") | | | |
| [`str.rpartition()`](#str.rpartition "str.rpartition") | | | | [`bytes.rpartition()`](#bytes.rpartition "bytes.rpartition") | | | |
| [`str.join()`](#str.join "str.join") | | | | [`bytes.join()`](#bytes.join "bytes.join") | | | |
| 문자열 분류 | [`str.isalpha()`](#str.isalpha "str.isalpha") | | | | [`bytes.isalpha()`](#bytes.isalpha "bytes.isalpha") | | | |
| [`str.isdecimal()`](#str.isdecimal "str.isdecimal") | | | |  | | | |
| [`str.isdigit()`](#str.isdigit "str.isdigit") | | | | [`bytes.isdigit()`](#bytes.isdigit "bytes.isdigit") | | | |
| [`str.isnumeric()`](#str.isnumeric "str.isnumeric") | | | |  | | | |
| [`str.isalnum()`](#str.isalnum "str.isalnum") | | | | [`bytes.isalnum()`](#bytes.isalnum "bytes.isalnum") | | | |
| [`str.isidentifier()`](#str.isidentifier "str.isidentifier") | | | |  | | | |
| [`str.islower()`](#str.islower "str.islower") | | | | [`bytes.islower()`](#bytes.islower "bytes.islower") | | | |
| [`str.isupper()`](#str.isupper "str.isupper") | | | | [`bytes.isupper()`](#bytes.isupper "bytes.isupper") | | | |
| [`str.istitle()`](#str.istitle "str.istitle") | | | | [`bytes.istitle()`](#bytes.istitle "bytes.istitle") | | | |
| [`str.isspace()`](#str.isspace "str.isspace") | | | | [`bytes.isspace()`](#bytes.isspace "bytes.isspace") | | | |
| [`str.isprintable()`](#str.isprintable "str.isprintable") | | | |  | | | |
| 대소 문자 조작 | [`str.lower()`](#str.lower "str.lower") | | | | [`bytes.lower()`](#bytes.lower "bytes.lower") | | | |
| [`str.upper()`](#str.upper "str.upper") | | | | [`bytes.upper()`](#bytes.upper "bytes.upper") | | | |
| [`str.casefold()`](#str.casefold "str.casefold") | | | |  | | | |
| [`str.capitalize()`](#str.capitalize "str.capitalize") | | | | [`bytes.capitalize()`](#bytes.capitalize "bytes.capitalize") | | | |
| [`str.title()`](#str.title "str.title") | | | | [`bytes.title()`](#bytes.title "bytes.title") | | | |
| [`str.swapcase()`](#str.swapcase "str.swapcase") | | | | [`bytes.swapcase()`](#bytes.swapcase "bytes.swapcase") | | | |
| 채우기와 제거 | [`str.ljust()`](#str.ljust "str.ljust") | | [`str.rjust()`](#str.rjust "str.rjust") | | [`bytes.ljust()`](#bytes.ljust "bytes.ljust") | | [`bytes.rjust()`](#bytes.rjust "bytes.rjust") | |
| [`str.center()`](#str.center "str.center") | | | | [`bytes.center()`](#bytes.center "bytes.center") | | | |
| [`str.expandtabs()`](#str.expandtabs "str.expandtabs") | | | | [`bytes.expandtabs()`](#bytes.expandtabs "bytes.expandtabs") | | | |
| [`str.strip()`](#str.strip "str.strip") | | | | [`bytes.strip()`](#bytes.strip "bytes.strip") | | | |
| [`str.lstrip()`](#str.lstrip "str.lstrip") | | | [`str.rstrip()`](#str.rstrip "str.rstrip") | [`bytes.lstrip()`](#bytes.lstrip "bytes.lstrip") | | | [`bytes.rstrip()`](#bytes.rstrip "bytes.rstrip") |
| [`str.removeprefix()`](#str.removeprefix "str.removeprefix") | | | | [`bytes.removeprefix()`](#bytes.removeprefix "bytes.removeprefix") | | | |
| [`str.removesuffix()`](#str.removesuffix "str.removesuffix") | | | | [`bytes.removesuffix()`](#bytes.removesuffix "bytes.removesuffix") | | | |
| 변환과 인코딩 | [`str.translate()`](#str.translate "str.translate") | | | | [`bytes.translate()`](#bytes.translate "bytes.translate") | | | |
| [`str.maketrans()`](#str.maketrans "str.maketrans") | | | | [`bytes.maketrans()`](#bytes.maketrans "bytes.maketrans") | | | |
| [`str.encode()`](#str.encode "str.encode") | | | |  | | | |
|  | | | | [`bytes.decode()`](#bytes.decode "bytes.decode") | | | |

## 텍스트 시퀀스 형 — [`str`](#str "str")

파이썬의 텍스트 데이터는 [`str`](#str "str"), 또는 *문자열 (strings)*, 객체를 사용하여 처리됩니다. 문자열은 유니코드 코드 포인트의 불변 [시퀀스](#typesseq) 입니다. 문자열 리터럴은 다양한 방법으로 작성됩니다:

- 작은따옴표: `'"큰" 따옴표를 담을 수 있습니다'`
- 큰따옴표: `"allows embedded 'single' quotes"`
- 삼중 따옴표: `'''세 개의 작은따옴표'''`, `"""세 개의 큰따옴표"""`

삼중 따옴표로 묶인 문자열은 여러 줄에 걸쳐있을 수 있습니다 - 연관된 모든 공백이 문자열 리터럴에 포함됩니다.

단일 표현식의 일부이고 그 들 사이에 공백만 있는 문자열 리터럴은 묵시적으로 단일 문자열 리터럴로 변환됩니다. 즉, `("spam " "eggs") == "spam eggs"`.

지원되는 [이스케이프 시퀀스](../reference/lexical_analysis.md#escape-sequences)와 대부분의 이스케이프 시퀀스 처리를 비활성화하는 `r` (“날”) 접두사를 포함하여, 문자열 리터럴의 여러 형식에 대한 자세한 내용은 [문자열과 바이트열 리터럴](../reference/lexical_analysis.md#strings)를 참조하세요.

문자열은 [`str`](#str "str") 생성자를 사용하여 다른 객체로부터 만들어질 수도 있습니다.

별도의 “문자” 형이 없으므로 문자열을 인덱싱하면 길이가 1인 문자열이 생성됩니다. 즉, 비어 있지 않은 문자열 *s* 의 경우, `s[0] == s[0:1]` 입니다.

또한, 가변 문자열형은 없지만, 여러 단편으로부터 문자열을 효율적으로 구성하는데 [`str.join()`](#str.join "str.join") 또는 [`io.StringIO`](../library/io.md#io.StringIO "io.StringIO") 를 사용할 수 있습니다.

버전 3.3에서 변경: 파이썬 2시리즈와의 하위 호환성을 위해서, `u` 접두어가 문자열 리터럴에 다시 한번 허용됩니다. 문자열 리터럴의 의미에 영향을 미치지 않으며 `r` 접두사와 결합 될 수 없습니다.

**class str(*, *encoding='utf-8'*, *errors='strict'*)**

**class str(*object*)**

**class str(*object*, *encoding*, *errors='strict'*)**

**class str(*object*, *, *errors*)**
  *object* 의 [문자열](#textseq) 버전을 돌려줍니다. *object* 가 제공되지 않으면, 빈 문자열을 돌려줍니다. 그렇지 않으면, `str()` 의 동작은 *encoding* 또는 *errors* 가 주어졌는지에 따라 달라지는데, 다음과 같습니다.

  *encoding*과 *errors*가 모두 주어지지 않으면, `str(object)`는 *object*의 “비형식적인” 또는 보기 좋게 인쇄할 수 있는 문자열 표현인 [`type(object).__str__(object)`](../reference/datamodel.md#object.__str__ "object.__str__")을 반환합니다. 문자열 객체의 경우, 이는 문자열 자체입니다. *object*에 `__str__()` 메서드가 없으면, [`str()`](#str "str")은 대신 [`repr(object)`](functions.md#repr "repr")을 반환합니다.

  *encoding* 또는 *errors* 중 적어도 하나가 주어지면, *object* 는 [bytes-like object](../glossary.md#term-bytes-like-object) (예, [`bytes`](#bytes "bytes") 또는 [`bytearray`](#bytearray "bytearray")) 이어야 합니다. 이 경우, *object* 가 `bytes` (또는 `bytearray`) 객체이면, `str(bytes, encoding, errors)` 는 [`bytes.decode(encoding, errors)`](#bytes.decode "bytes.decode") 와 동등합니다. 그 이외의 경우, `bytes.decode()` 호출 전에 버퍼 객체의 하부 바이트열 객체를 얻습니다. 버퍼 객체에 대한 정보는 [바이너리 시퀀스 형 — bytes, bytearray, memoryview](#binaryseq)와 [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects) 를 보십시오.

  *encoding* 또는 *errors* 인자 없이 [`bytes`](#bytes "bytes") 객체를 [`str()`](#str "str") 에 전달하는 것은 비형식적 문자열 표현을 반환하는 첫 번째 상황에 해당합니다 (파이썬 명령행 옵션 [`-b`](../using/cmdline.md#cmdoption-b) 도 보십시오). 예를 들면:

  ```python
  >>> str(b'Zoot!')
  "b'Zoot!'"
  ```

  `str` 클래스와 그 메서드에 대한 더 자세한 정보는 [텍스트 시퀀스 형 — str](#textseq)와 아래의 [문자열 메서드](#string-methods) 섹션을 보십시오. 포맷된 문자열을 출력하려면 [포맷 문자열 리터럴](../reference/lexical_analysis.md#f-strings) 및 [포맷 문자열 문법](../library/string.md#formatstrings) 섹션을 참조하십시오. 또한, [텍스트 처리 서비스](../library/text.md#stringservices) 섹션을 보십시오.

### 문자열 메서드

문자열은 [공통](#typesseq-common) 시퀀스 연산들을 모두 구현하고, 아래에 기술된 추가적인 메서드도 구현합니다.

문자열은 또한 두 가지 스타일의 문자열 포매팅을 지원합니다. 하나는 큰 폭의 유연성과 사용자 지정을 제공하고 (참조 [`str.format()`](#str.format "str.format"), [포맷 문자열 문법](../library/string.md#formatstrings), [사용자 정의 문자열 포매팅](../library/string.md#string-formatting)을 참조하세요) 다른 하나는 C `printf` 스타일에 기반을 두는데, 더 좁은 범위의 형을 처리하고 올바르게 사용하기는 다소 어렵지만, 처리할 수 있는 경우에는 종종 더 빠릅니다 ([printf 스타일 문자열 포매팅](#old-string-formatting)).

표준 라이브러리의 [텍스트 처리 서비스](../library/text.md#textservices) 섹션은 다양한 텍스트 관련 유틸리티를 ([`re`](../library/re.md#module-re "re: Regular expression operations.") 모듈의 정규식 지원을 포함합니다) 제공하는 많은 다른 모듈들을 다룹니다.

**str.capitalize()**
  첫 문자를 대문자로, 나머지를 소문자로 만든 문자열의 사본을 반환합니다. 예를 들면:

  ```pycon
  >>> 'PYTHON IS AMAZING'.capitalize()
  'Python is amazing'
  >>> 'ǋemačka starts With a non-ASCII digraph'.capitalize()
  'ǋemačka starts with a non-ascii digraph'
  ```

  [`title()`](#str.title "str.title")도 참조하세요.

  버전 3.8에서 변경: 이제 첫 번째 문자는 대문자가 아닌 제목 케이스로 바뀝니다. 이는 이중 문자(digraph)와 같은 문자는 전체 문자 대신 첫 문자만 대문자로 표시된다는 뜻입니다.

**str.casefold()**
  케이스 폴딩 된 문자열을 반환합니다. 케이스 폴딩 된 문자열은 대소문자를 무시한 매칭에 사용될 수 있습니다.

  케이스 폴딩은 소문자 변환과 비슷하지만, 문자열에서 모든 대소 문자 구분을 제거하기 위한 것이므로 더 적극적입니다. 예를 들어, 독일어 소문자 `'ß'`는 `"ss"`와 동등합니다. 이미 소문자이므로, [`lower()`](#str.lower "str.lower")는 `'ß'`에 아무런 영향을 주지 않지만, [`casefold()`](#str.casefold "str.casefold")는 `"ss"`로 변환합니다. 예를 들면:

  ```pycon
  >>> 'straße'.lower()
  'straße'
  >>> 'straße'.casefold()
  'strasse'
  ```

  케이스 폴딩 알고리즘은 [유니코드 표준의 3.13.3절 ‘Default Case Folding’에 설명되어 있습니다](https://www.unicode.org/versions/Unicode17.0.0/core-spec/chapter-3/#G53253).

  버전 3.3에 추가.

**str.center(*width*, *fillchar=' '*, */*)**
  길이 *width*인 문자열의 가운데에 정렬하여 반환합니다. 지정된 *fillchar*(기본값은 ASCII 스페이스)를 사용하여 채웁니다. *width*가 `len(s)`보다 작거나 같으면 원래 문자열을 반환합니다. 예를 들면:

  ```python
  >>> 'Python'.center(10)
  '  Python  '
  >>> 'Python'.center(10, '-')
  '--Python--'
  >>> 'Python'.center(4)
  'Python'
  ```

**str.count(*sub*[, *start*[, *end*]])**
  범위 [*start*, *end*] 에서 부분 문자열 *sub* 가 중첩되지 않고 등장하는 횟수를 돌려줍니다. 선택적 인자 *start* 와 *end* 는 슬라이스 표기법으로 해석됩니다.

  *sub*가 비어 있으면, 문자 사이의 빈 문자열 수를 반환하며, 이는 문자열의 길이에 1을 더한 값입니다. 예를 들면:

  ```python
  >>> 'spam, spam, spam'.count('spam')
  3
  >>> 'spam, spam, spam'.count('spam', 5)
  2
  >>> 'spam, spam, spam'.count('spam', 5, 10)
  1
  >>> 'spam, spam, spam'.count('eggs')
  0
  >>> 'spam, spam, spam'.count('')
  17
  ```

**str.encode(*encoding='utf-8'*, *errors='strict'*)**
  [`bytes`](#bytes "bytes")로 인코딩된 문자열을 반환합니다.

  *encoding*의 기본값은 `'utf-8'`입니다. 가능한 값은 [표준 인코딩](../library/codecs.md#standard-encodings)를 참조하세요.

  *errors*는 인코딩 에러를 처리하는 방법을 제어합니다. `'strict'`(기본값)이면, [`UnicodeError`](exceptions.md#UnicodeError "UnicodeError") 예외가 발생합니다. 다른 가능한 값은 `'ignore'`, `'replace'`, `'xmlcharrefreplace'`, `'backslashreplace'`와 [`codecs.register_error()`](../library/codecs.md#codecs.register_error "codecs.register_error")를 통해 등록된 다른 이름입니다. 자세한 내용은 [에러 처리기](../library/codecs.md#error-handlers)를 참조하세요.

  성능상의 이유로, 인코딩 에러가 실제로 발생하거나, [파이썬 개발 모드](../library/devmode.md#devmode)가 활성화되거나, [디버그 빌드](../using/configure.md#debug-build)를 사용하지 않는 한 *errors* 값의 유효성은 검사하지 않습니다. 예를 들면:

  ```python
  >>> encoded_str_to_bytes = 'Python'.encode()
  >>> type(encoded_str_to_bytes)
  <class 'bytes'>
  >>> encoded_str_to_bytes
  b'Python'
  ```

  버전 3.1에서 변경: 키워드 인자 지원이 추가되었습니다.

  버전 3.9에서 변경: 이제 *errors* 인자의 값은 [파이썬 개발 모드](../library/devmode.md#devmode)와 [디버그 모드](../using/configure.md#debug-build)에서 검사됩니다.

**str.endswith(*suffix*[, *start*[, *end*]])**
  문자열이 지정된 *suffix*로 끝나면 `True`를 반환하고, 그렇지 않으면 `False`를 반환합니다. *suffix*는 찾고자 하는 접미사들의 튜플일 수도 있습니다. 선택적 *start*가 제공되면, 그 위치에서 검사를 시작합니다. 선택적 *end*가 제공되면, 그 위치에서 비교를 중지합니다. *start*와 *end*를 사용하는 것은 `str[start:end].endswith(suffix)`와 동등합니다. 예를 들면:

  ```python
  >>> 'Python'.endswith('on')
  True
  >>> 'a tuple of suffixes'.endswith(('at', 'in'))
  False
  >>> 'a tuple of suffixes'.endswith(('at', 'es'))
  True
  >>> 'Python is amazing'.endswith('is', 0, 9)
  True
  ```

  [`startswith()`](#str.startswith "str.startswith")와 [`removesuffix()`](#str.removesuffix "str.removesuffix")도 참조하세요.

**str.expandtabs(*tabsize=8*)**
  모든 탭 문자를 현재 열과 주어진 탭 크기에 따라 하나 이상의 스페이스로 치환한 문자열의 사본을 반환합니다. 탭 위치는 *tabsize* 문자마다 옵니다 (기본값은 8이고, 열 0, 8, 16 등에 탭 위치를 지정합니다). 문자열을 확장하기 위해, 현재 열을 0으로 설정하고 문자열을 문자 단위로 검사합니다. 문자가 탭(`\t`)이면, 현재 열이 다음 탭 위치와 같아질 때까지 하나 이상의 스페이스 문자를 결과에 삽입합니다. (탭 문자 자체는 복사되지 않습니다.) 문자가 개행 문자(`\n`)나 캐리지 리턴(`\r`)이면, 복사하고 현재 열을 0으로 재설정합니다. 다른 문자는 변경되지 않고 복사되며, 인쇄할 때 문자가 어떻게 표현되는지와 관계없이 현재 열이 1씩 증가합니다. 예를 들면:

  ```python
  >>> '01\t012\t0123\t01234'.expandtabs()
  '01      012     0123    01234'
  >>> '01\t012\t0123\t01234'.expandtabs(4)
  '01  012 0123    01234'
  >>> print('01\t012\n0123\t01234'.expandtabs(4))
  01  012
  0123    01234
  ```

**str.find(*sub*[, *start*[, *end*]])**
  부분 문자열 *sub*가 슬라이스 `s[start:end]` 내에서 발견되는 문자열의 가장 작은 인덱스를 반환합니다. 선택적 인자 *start*와 *end*는 슬라이스 표기법처럼 해석됩니다. *sub*가 없으면 `-1`을 반환합니다. 예를 들면:

  ```python
  >>> 'spam, spam, spam'.find('sp')
  0
  >>> 'spam, spam, spam'.find('sp', 5)
  6
  ```

  [`rfind()`](#str.rfind "str.rfind")와 [`index()`](#str.index "str.index")도 참조하세요.

  참고

  [`find()`](#str.find "str.find") 메서드는 *sub* 의 위치를 알아야 할 경우에만 사용해야 합니다. *sub* 가 부분 문자열인지 확인하려면 [`in`](../reference/expressions.md#in) 연산자를 사용하십시오:

  ```python
  >>> 'Py' in 'Python'
  True
  ```

**str.format(args*, *kwargs*)**
  문자열 포매팅 연산을 수행합니다. 이 메서드가 호출되는 문자열은 리터럴 텍스트나 중괄호 `{}`로 구분된 치환 필드를 포함할 수 있습니다. 각 치환 필드는 (명시적으로나 자동으로 번호가 매겨진) 위치 인자나 키워드 인자를 가리킵니다. 각 치환 필드를 해당 인자의 문자열 값으로 치환한 문자열의 사본을 반환합니다. 예를 들면:

  ```pycon
  >>> "The sum of {} + {} is {}".format(1, 2, 1+2)
  'The sum of 1 + 2 is 3'
  >>> "{1} expects the {0} Inquisition!".format("Spanish", "Nobody")
  'Nobody expects the Spanish Inquisition!'
  >>> "The sum of {a} + {b} is {answer}".format(answer=1+2, a=1, b=2)
  'The sum of 1 + 2 is 3'
  ```

  포맷 문자열에 지정할 수 있는 다양한 포맷 옵션에 대한 설명은 [포맷 문자열 문법](../library/string.md#formatstrings) 을 참조하십시오.

  참고

  숫자([`int`](functions.md#int "int"), [`float`](functions.md#float "float"), [`complex`](functions.md#complex "complex"), [`decimal.Decimal`](../library/decimal.md#decimal.Decimal "decimal.Decimal")와 서브 클래스)를 `n` 형식으로 포매팅할 때 (예: `'{:n}'.format(1234)`), 이 함수는 일시적으로 `LC_CTYPE` 로케일을 `LC_NUMERIC` 로케일로 설정하여 `localeconv()` 의 `decimal_point` 와 `thousands_sep` 필드를 디코드하는데, 이 필드들이 ASCII가 아니거나 1바이트보다 길고, `LC_NUMERIC` 로케일이 `LC_CTYPE` 로케일과 다를 때만 그렇게 합니다. 이 임시 변경은 다른 스레드에 영향을 줍니다.

  버전 3.7에서 변경: 숫자를 `n` 형식으로 포매팅할 때, 이 함수는 어떤 경우에 일시적으로 `LC_CTYPE` 로케일을 `LC_NUMERIC` 로케일로 설정합니다.

**str.format_map(*mapping*, */*)**
  `str.format(**mapping)` 과 비슷하지만, [`dict`](#dict "dict")로 복사되지 않고 `mapping` 을 직접 사용합니다. 예를 들어 `mapping` 이 dict 서브 클래스면 유용합니다:

  ```python
  >>> class Default(dict):
  ...     def __missing__(self, key):
  ...         return key
  ...
  >>> '{name} was born in {country}'.format_map(Default(name='Guido'))
  'Guido was born in country'
  ```

  버전 3.2에 추가.

**str.index(*sub*[, *start*[, *end*]])**
  [`find()`](#str.find "str.find")와 비슷하지만, 부분 문자열을 찾을 수 없으면 [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다. 예를 들면:

  ```pycon
  >>> 'spam, spam, spam'.index('spam')
  0
  >>> 'spam, spam, spam'.index('eggs')
  Traceback (most recent call last):
    File "<python-input-0>", line 1, in <module>
      'spam, spam, spam'.index('eggs')
      ~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^
  ValueError: substring not found
  ```

  [`rindex()`](#str.rindex "str.rindex")도 참조하세요.

**str.isalnum()**
  문자열의 모든 문자가 알파벳이나 숫자이고 적어도 하나의 문자가 있으면 `True`를, 그렇지 않으면 `False`를 반환합니다. `c.isalpha()`, `c.isdecimal()`, `c.isdigit()`, `c.isnumeric()` 중 하나가 `True`를 반환하면 문자 `c`는 알파벳이나 숫자입니다. 예를 들면:

  ```pycon
  >>> 'abc123'.isalnum()
  True
  >>> 'abc123!@#'.isalnum()
  False
  >>> ''.isalnum()
  False
  >>> ' '.isalnum()
  False
  ```

**str.isalpha()**
  문자열의 모든 문자가 알파벳이고 적어도 하나의 문자가 있으면 `True`를, 그렇지 않으면 `False`를 반환합니다. 알파벳 문자는 유니코드 문자 데이터베이스에서 “Letter”로 정의된 문자, 즉 일반 범주 속성이 “Lm”, “Lt”, “Lu”, “Ll”, “Lo” 중 하나인 문자입니다. 이것은 [유니코드 표준의 4.10절 ‘Letters, Alphabetic, and Ideographic’에 정의된 Alphabetic 속성](https://www.unicode.org/versions/Unicode17.0.0/core-spec/chapter-4/#G91002)과 다릅니다. 예를 들면:

  ```pycon
  >>> 'Letters and spaces'.isalpha()
  False
  >>> 'LettersOnly'.isalpha()
  True
  >>> 'µ'.isalpha()  # non-ASCII characters can be considered alphabetical too
  True
  ```

  [유니코드 속성](../howto/unicode.md#unicode-properties)를 참조하세요.

**str.isascii()**
  문자열이 비어 있거나 문자열의 모든 문자가 ASCII이면 `True`를, 그렇지 않으면 `False`를 반환합니다. ASCII 문자는 U+0000-U+007F 범위의 코드 포인트를 갖습니다. 예를 들면:

  ```pycon
  >>> 'ASCII characters'.isascii()
  True
  >>> 'µ'.isascii()
  False
  ```

  버전 3.7에 추가.

**str.isdecimal()**
  문자열의 모든 문자가 10진수 문자이고 적어도 하나의 문자가 있으면 `True`를, 그렇지 않으면 `False`를 반환합니다. 10진수 문자는 10진법으로 숫자를 구성할 때 사용될 수 있는 문자들입니다. 예를 들어, U+0660, ARABIC-INDIC DIGIT ZERO. 형식적으로 10진수 문자는 유니코드 일반 범주 “Nd”에 속하는 문자입니다. 예를 들면:

  ```pycon
  >>> '0123456789'.isdecimal()
  True
  >>> '٠١٢٣٤٥٦٧٨٩'.isdecimal()  # Arabic-Indic digits zero to nine
  True
  >>> 'alphabetic'.isdecimal()
  False
  ```

**str.isdigit()**
  문자열의 모든 문자가 디지트이고 적어도 하나의 문자가 있으면 `True`를, 그렇지 않으면 `False`를 반환합니다. 디지트에는 10진수 문자와 호환성 위 첨자 숫자와 같은 특수 처리가 필요한 숫자가 포함됩니다. 여기에는 [카로슈티 숫자](https://en.wikipedia.org/wiki/Kharosthi#Numerals)처럼 10진법으로 숫자를 구성할 때 사용될 수 없는 것들이 포함됩니다. 형식적으로, 디지트는 속성값이 Numeric_Type=Digit 또는 Numeric_Type=Decimal인 문자입니다.

  예를 들면:

  ```pycon
  >>> '0123456789'.isdigit()
  True
  >>> '٠١٢٣٤٥٦٧٨٩'.isdigit()  # Arabic-Indic digits zero to nine
  True
  >>> '⅕'.isdigit()  # Vulgar fraction one fifth
  False
  >>> '²'.isdecimal(), '²'.isdigit(),  '²'.isnumeric()
  (False, True, True)
  ```

  [`isdecimal()`](#str.isdecimal "str.isdecimal")과 [`isnumeric()`](#str.isnumeric "str.isnumeric")도 참조하세요.

**str.isidentifier()**
  문자열이 섹션 section [이름 (식별자와 키워드)](../reference/lexical_analysis.md#identifiers) 의 언어 정의에 따른 유효한 식별자면 `True`를 돌려줍니다.

  [`keyword.iskeyword()`](../library/keyword.md#keyword.iskeyword "keyword.iskeyword")를 사용하면 문자열 `s`가 [`def`](../reference/compound_stmts.md#def)와 [`class`](../reference/compound_stmts.md#class)와 같은 예약된 식별자인지 검사할 수 있습니다.

  예제:

  ```python
  >>> from keyword import iskeyword

  >>> 'hello'.isidentifier(), iskeyword('hello')
  (True, False)
  >>> 'def'.isidentifier(), iskeyword('def')
  (True, True)
  ```

**str.islower()**
  문자열 내의 모든 케이스 문자가 [[4]](#id15) 소문자이고, 적어도 하나의 케이스 문자가 존재하는 경우 `True`를 돌려주고, 그렇지 않으면 `False`를 돌려줍니다.

  예를 들면:

  ```pycon
  >>> 'banana'.islower()
  True
  >>> 'BANANA'.islower()
  False
  >>> 'baNana'.islower()
  False
  >>> ' '.islower()
  False
  >>> ''.islower()
  False
  ```

  [`isupper()`](#str.isupper "str.isupper")와 [`lower()`](#str.lower "str.lower")도 참조하세요.

**str.isnumeric()**
  문자열의 모든 문자가 숫자이고 적어도 하나의 문자가 있으면 `True`를, 그렇지 않으면 `False`를 반환합니다. 숫자는 디지트 문자와 유니코드 숫자 값 속성을 갖는 모든 문자를 포함합니다. 예를 들어, U+2155, VULGAR FRACTION ONE FIFTH. 형식적으로, 숫자는 속성값이 Numeric_Type=Digit, Numeric_Type=Decimal 또는 Numeric_Type=Numeric인 문자입니다. 예를 들면:

  ```pycon
  >>> '0123456789'.isnumeric()
  True
  >>> '٠١٢٣٤٥٦٧٨٩'.isnumeric()  # Arabic-Indic digits zero to nine
  True
  >>> '⅕'.isnumeric()  # Vulgar fraction one fifth
  True
  >>> '²'.isdecimal(), '²'.isdigit(),  '²'.isnumeric()
  (False, True, True)
  ```

  [`isdecimal()`](#str.isdecimal "str.isdecimal")과 [`isdigit()`](#str.isdigit "str.isdigit")도 참조하세요.

**str.isprintable()**
  문자열의 모든 문자가 인쇄할 수 있으면 `True`를, 인쇄할 수 없는 문자가 적어도 하나 포함되어 있으면 `False`를 반환합니다.

  여기서 “인쇄할 수 있는”은 [`repr()`](functions.md#repr "repr")이 출력에 사용하기에 적합한 문자라는 뜻이고, “인쇄할 수 없는”은 내장형에 대한 `repr()`이 그 문자를 16진수로 이스케이프 한다는 뜻입니다. [`sys.stdout`](../library/sys.md#sys.stdout "sys.stdout")이나 [`sys.stderr`](../library/sys.md#sys.stderr "sys.stderr")에 쓴 문자열을 처리하는 것과는 관계가 없습니다.

  인쇄할 수 있는 문자는 유니코드 문자 데이터베이스([`unicodedata`](../library/unicodedata.md#module-unicodedata "unicodedata: Access the Unicode Database.")를 참조하세요)에서 일반 범주가 Letter, Mark, Number, Punctuation, Symbol(L, M, N, P, S) 그룹에 속하는 문자와 ASCII 스페이스 0x20입니다. 인쇄할 수 없는 문자는 ASCII 스페이스를 제외한 Separator나 Other(Z 또는 C) 그룹의 문자입니다.

  예를 들면:

  ```pycon
  >>> ''.isprintable(), ' '.isprintable()
  (True, True)
  >>> '\t'.isprintable(), '\n'.isprintable()
  (False, False)
  ```

  [`isspace()`](#str.isspace "str.isspace")도 참조하세요.

**str.isspace()**
  문자열 내에 공백 문자만 있고, 적어도 하나의 문자가 존재하는 경우 `True`를 돌려주고, 그렇지 않으면 `False`를 돌려줍니다.

  예를 들면:

  ```pycon
  >>> ''.isspace()
  False
  >>> ' '.isspace()
  True
  >>> '\t\n'.isspace() # TAB and BREAK LINE
  True
  >>> '\u3000'.isspace() # IDEOGRAPHIC SPACE
  True
  ```

  유니코드 문자 데이터베이스([`unicodedata`](../library/unicodedata.md#module-unicodedata "unicodedata: Access the Unicode Database.")를 참조하십시오)에서, 일반 범주(general category)가 `Zs`(“Separator, space”)이거나 양방향 클래스(bidirectional class)가 `WS`, `B` 또는 `S` 중 하나이면 문자는 *공백(whitespace)*입니다.

  [`isprintable()`](#str.isprintable "str.isprintable")도 참조하세요.

**str.istitle()**
  문자열이 제목 케이스 문자열이고 하나 이상의 문자가 있는 경우 `True`를 돌려줍니다. 예를 들어 대문자 앞에는 케이스 없는 문자만 올 수 있고 소문자는 케이스 문자 뒤에만 올 수 있습니다. 그렇지 않은 경우는 `False`를 돌려줍니다.

  예를 들면:

  ```pycon
  >>> 'Spam, Spam, Spam'.istitle()
  True
  >>> 'spam, spam, spam'.istitle()
  False
  >>> 'SPAM, SPAM, SPAM'.istitle()
  False
  ```

  [`title()`](#str.title "str.title")도 참조하세요.

**str.isupper()**
  문자열 내의 모든 케이스 문자가 [[4]](#id15) 대문자이고, 적어도 하나의 케이스 문자가 존재하는 경우 `True`를 돌려주고, 그렇지 않으면 `False`를 돌려줍니다.

  예를 들면:

  ```pycon
  >>> 'BANANA'.isupper()
  True
  >>> 'banana'.isupper()
  False
  >>> 'baNana'.isupper()
  False
  >>> ' '.isupper()
  False
  >>> ''.isupper()
  False
  ```

  [`islower()`](#str.islower "str.islower")와 [`upper()`](#str.upper "str.upper")도 참조하세요.

**str.join(*iterable*, */*)**
  *iterable*의 문자열들을 이어 붙인 문자열을 반환합니다. *iterable*에 [`bytes`](#bytes "bytes") 객체를 포함하여 문자열이 아닌 값이 있으면 [`TypeError`](exceptions.md#TypeError "TypeError")를 발생시킵니다. 요소들 사이의 구분자는 이 메서드를 제공하는 문자열입니다. 예를 들면:

  ```pycon
  >>> ', '.join(['spam', 'spam', 'spam'])
  'spam, spam, spam'
  >>> '-'.join('Python')
  'P-y-t-h-o-n'
  ```

  [`split()`](#str.split "str.split")도 참조하세요.

**str.ljust(*width*, *fillchar=' '*, */*)**
  왼쪽으로 정렬된 문자열을 길이 *width* 인 문자열로 돌려줍니다. 지정된 *fillchar* (기본값은 ASCII 스페이스)을 사용하여 채웁니다. *width* 가 `len(s)` 보다 작거나 같은 경우 원래 문자열이 반환됩니다.

  예를 들면:

  ```pycon
  >>> 'Python'.ljust(10)
  'Python    '
  >>> 'Python'.ljust(10, '.')
  'Python....'
  >>> 'Monty Python'.ljust(10, '.')
  'Monty Python'
  ```

  [`rjust()`](#str.rjust "str.rjust")도 참조하세요.

**str.lower()**
  모든 케이스 문자 [[4]](#id15)가 소문자로 변환된 문자열의 사본을 반환합니다. 예를 들면:

  ```pycon
  >>> 'Lower Method Example'.lower()
  'lower method example'
  ```

  `s`가 케이스 없는 문자를 포함하거나 결과 문자의 유니코드 범주가 “Lu”(Letter, uppercase)가 아니라 예를 들어 “Lt”(Letter, titlecase)이면 `s.lower().islower()`가 `False`일 수 있음에 유의하십시오.

  예를 들어, 펀자브어로 쓴 단어 “Python”을 보십시오:

  ```pycon
  >>> 'ازگر'.lower().islower()
  False
  ```

  사용되는 소문자 변환 알고리즘은 [유니코드 표준의 3.13.2절 ‘Default Case Conversion’에 설명되어 있습니다](https://www.unicode.org/versions/Unicode17.0.0/core-spec/chapter-3/#G34078).

  [`islower()`](#str.islower "str.islower")와 [`upper()`](#str.upper "str.upper")도 참조하세요.

**str.lstrip(*chars=None*, */*)**
  선행 문자가 제거된 문자열의 복사본을 돌려줍니다. *chars* 인자는 제거할 문자 집합을 지정하는 문자열입니다. 생략되거나 `None` 이라면, *chars* 인자의 기본값은 공백을 제거하도록 합니다. *chars* 인자는 접두사가 아닙니다; 모든 값 조합이 제거됩니다:

  ```python
  >>> '   spacious   '.lstrip()
  'spacious   '
  >>> 'www.example.com'.lstrip('cmowz.')
  'example.com'
  ```

  문자 집합의 모든 것이 아닌 단일 접두사 문자열을 제거하는 메서드는 [`str.removeprefix()`](#str.removeprefix "str.removeprefix")를 참조하십시오. 예를 들면:

  ```python
  >>> 'Arthur: three!'.lstrip('Arthur: ')
  'ee!'
  >>> 'Arthur: three!'.removeprefix('Arthur: ')
  'three!'
  ```

**static str.maketrans(*dict*, */*)**

**static str.maketrans(*from*, *to*, *remove=''*, */*)**
  이 정적 메서드는 [`str.translate()`](#str.translate "str.translate") 에 사용할 수 있는 변환표를 돌려줍니다.

  인자가 하나만 있으면 유니코드 포인트 (정수) 또는 문자 (길이가 1인 문자열)를 유니코드 포인트, 문자열 (임의 길이) 또는 `None` 으로 매핑하는 딕셔너리여야 합니다. 문자 키는 유니코드 포인트로 변환됩니다.

  인자가 두 개면, 길이가 같은 문자열이어야 하며, 결과 딕셔너리에서 *from*의 각 문자는 *to*의 같은 위치에 있는 문자로 매핑됩니다. 세 번째 인자가 있으면, 문자열이어야 하고, 그 문자들은 결과에서 `None`으로 매핑됩니다.

  버전 3.15에서 변경: 이제 *dict*가 [`frozendict`](#frozendict "frozendict")일 수 있습니다.

**str.partition(*sep*, */*)**
  *sep* 가 처음 나타나는 위치에서 문자열을 나누고, 구분자 앞에 있는 부분, 구분자 자체, 구분자 뒤에 오는 부분으로 구성된 3-튜플을 돌려줍니다. 구분자가 발견되지 않으면, 문자열 자신과 그 뒤를 따르는 두 개의 빈 문자열로 구성된 3-튜플을 돌려줍니다.

  예를 들면:

  ```pycon
  >>> 'Monty Python'.partition(' ')
  ('Monty', ' ', 'Python')
  >>> "Monty Python's Flying Circus".partition(' ')
  ('Monty', ' ', "Python's Flying Circus")
  >>> 'Monty Python'.partition('-')
  ('Monty Python', '', '')
  ```

  [`rpartition()`](#str.rpartition "str.rpartition")도 참조하세요.

**str.removeprefix(*prefix*, */*)**
  문자열이 *prefix* 문자열로 시작하면, `string[len(prefix):]`를 반환합니다. 그렇지 않으면, 원래 문자열의 사본을 반환합니다:

  ```pycon
  >>> 'TestHook'.removeprefix('Test')
  'Hook'
  >>> 'BaseTestCase'.removeprefix('Test')
  'BaseTestCase'
  ```

  버전 3.9에 추가.

  [`removesuffix()`](#str.removesuffix "str.removesuffix")와 [`startswith()`](#str.startswith "str.startswith")도 참조하세요.

**str.removesuffix(*suffix*, */*)**
  문자열이 *suffix* 문자열로 끝나고 그 *suffix*가 비어 있지 않으면, `string[:-len(suffix)]`를 반환합니다. 그렇지 않으면, 원래 문자열의 사본을 반환합니다:

  ```pycon
  >>> 'MiscTests'.removesuffix('Tests')
  'Misc'
  >>> 'TmpDirMixin'.removesuffix('Tests')
  'TmpDirMixin'
  ```

  버전 3.9에 추가.

  [`removeprefix()`](#str.removeprefix "str.removeprefix")와 [`endswith()`](#str.endswith "str.endswith")도 참조하세요.

**str.replace(*old*, *new*, */*, *count=-1*)**
  모든 부분 문자열 *old*가 *new*로 치환된 문자열의 사본을 반환합니다. *count*가 주어지면, 앞의 *count*개만 치환됩니다. *count*가 지정되지 않거나 `-1`이면, 모두 치환됩니다. 예를 들면:

  ```pycon
  >>> 'spam, spam, spam'.replace('spam', 'eggs')
  'eggs, eggs, eggs'
  >>> 'spam, spam, spam'.replace('spam', 'eggs', 1)
  'eggs, spam, spam'
  ```

  버전 3.13에서 변경: 이제 *count*가 키워드 인자로 지원됩니다.

**str.rfind(*sub*[, *start*[, *end*]])**
  부분 문자열 *sub*가 `s[start:end]` 내에 들어있는 문자열의 가장 큰 인덱스를 반환합니다. 선택적 인자 *start*와 *end*는 슬라이스 표기법처럼 해석됩니다. 실패하면 `-1`을 반환합니다. 예를 들면:

  ```pycon
  >>> 'spam, spam, spam'.rfind('sp')
  12
  >>> 'spam, spam, spam'.rfind('sp', 0, 10)
  6
  ```

  [`find()`](#str.find "str.find")와 [`rindex()`](#str.rindex "str.rindex")도 참조하세요.

**str.rindex(*sub*[, *start*[, *end*]])**
  [`rfind()`](#str.rfind "str.rfind")와 비슷하지만, 부분 문자열 *sub*를 찾을 수 없으면 [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다. 예를 들면:

  ```pycon
  >>> 'spam, spam, spam'.rindex('spam')
  12
  >>> 'spam, spam, spam'.rindex('eggs')
  Traceback (most recent call last):
    File "<stdin-0>", line 1, in <module>
      'spam, spam, spam'.rindex('eggs')
      ~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^
  ValueError: substring not found
  ```

  [`index()`](#str.index "str.index")와 [`find()`](#str.find "str.find")도 참조하세요.

**str.rjust(*width*, *fillchar=' '*, */*)**
  오른쪽으로 정렬된 문자열을 길이 *width* 인 문자열로 돌려줍니다. 지정된 *fillchar* (기본값은 ASCII 스페이스)을 사용하여 채웁니다. *width* 가 `len(s)` 보다 작거나 같은 경우 원래 문자열이 반환됩니다.

  예를 들면:

  ```pycon
  >>> 'Python'.rjust(10)
  '    Python'
  >>> 'Python'.rjust(10, '.')
  '....Python'
  >>> 'Monty Python'.rjust(10, '.')
  'Monty Python'
  ```

  [`ljust()`](#str.ljust "str.ljust")와 [`zfill()`](#str.zfill "str.zfill")도 참조하세요.

**str.rpartition(*sep*, */*)**
  *sep* 가 마지막으로 나타나는 위치에서 문자열을 나누고, 구분자 앞에 있는 부분, 구분자 자체, 구분자 뒤에 오는 부분으로 구성된 3-튜플을 돌려줍니다. 구분자가 발견되지 않으면, 두 개의 빈 문자열과 그 뒤를 따르는 문자열 자신으로 구성된 3-튜플을 돌려줍니다.

  예를 들면:

  ```pycon
  >>> 'Monty Python'.rpartition(' ')
  ('Monty', ' ', 'Python')
  >>> "Monty Python's Flying Circus".rpartition(' ')
  ("Monty Python's Flying", ' ', 'Circus')
  >>> 'Monty Python'.rpartition('-')
  ('', '', 'Monty Python')
  ```

  [`partition()`](#str.partition "str.partition")도 참조하세요.

**str.rsplit(*sep=None*, *maxsplit=-1*)**
  *sep*을 구분자 문자열로 사용하여 문자열에 있는 단어들의 리스트를 반환합니다. *maxsplit*이 주어지면 *가장 오른쪽*에서 최대 *maxsplit*번의 분할이 수행됩니다. *sep*이 지정되지 않거나 `None`이면, 모든 [`공백`](#str.isspace "str.isspace") 문자열이 구분자입니다. 오른쪽에서 분할하는 것을 제외하면, [`rsplit()`](#str.rsplit "str.rsplit")는 아래에서 자세히 설명하는 [`split()`](#str.split "str.split")처럼 동작합니다.

**str.rstrip(*chars=None*, */*)**
  후행 문자가 제거된 문자열의 사본을 반환합니다. *chars* 인자는 제거할 문자 집합을 지정하는 문자열입니다. 생략되거나 `None`이면, *chars* 인자의 기본값은 공백을 제거하도록 합니다. *chars* 인자는 접미사가 아닙니다. 대신, 모든 값 조합이 제거됩니다. 예를 들면:

  ```pycon
  >>> '   spacious   '.rstrip()
  '   spacious'
  >>> 'mississippi'.rstrip('ipz')
  'mississ'
  ```

  문자 집합 전체가 아니라 단일 접미사 문자열을 제거하는 메서드는 [`removesuffix()`](#str.removesuffix "str.removesuffix")를 참조하세요. 예를 들면:

  ```python
  >>> 'Monty Python'.rstrip(' Python')
  'M'
  >>> 'Monty Python'.removesuffix(' Python')
  'Monty'
  ```

  [`strip()`](#str.strip "str.strip")도 참조하세요.

**str.split(*sep=None*, *maxsplit=-1*)**
  *sep* 를 구분자 문자열로 사용하여 문자열에 있는 단어들의 리스트를 돌려줍니다. *maxsplit* 이 주어지면 최대 *maxsplit* 번의 분할이 수행됩니다 (따라서, 리스트는 최대 `maxsplit+1` 개의 요소를 가지게 됩니다). *maxsplit* 이 지정되지 않았거나 `-1` 이라면 분할 수에 제한이 없습니다 (가능한 모든 분할이 만들어집니다).

  *sep*이 주어지면, 연속된 구분자는 묶이지 않고 빈 문자열을 구분하는 것으로 간주합니다 (예를 들어, `'1,,2'.split(',')`는 `['1', '', '2']`를 반환합니다). *sep* 인자는 여러 문자로 이루어진 단일 구분자일 수 있습니다 (여러 구분자로 분할하려면 [`re.split()`](../library/re.md#re.split "re.split")을 사용하십시오). 지정된 구분자로 빈 문자열을 분할하면 `['']`를 반환합니다.

  예를 들면:

  ```pycon
  >>> '1,2,3'.split(',')
  ['1', '2', '3']
  >>> '1,2,3'.split(',', maxsplit=1)
  ['1', '2,3']
  >>> '1,2,,3,'.split(',')
  ['1', '2', '', '3', '']
  >>> '1<>2<>3<4'.split('<>')
  ['1', '2', '3<4']
  ```

  *sep*이 지정되지 않거나 `None`이면, 다른 분할 알고리즘이 적용됩니다. 연속된 [`공백`](#str.isspace "str.isspace")은 단일한 구분자로 간주하고, 문자열에 선행이나 후행 공백이 있어도 결과는 시작과 끝에 빈 문자열을 포함하지 않습니다. 결과적으로, 빈 문자열이나 공백만으로 구성된 문자열을 `None` 구분자로 분할하면 `[]`를 반환합니다.

  예를 들면:

  ```pycon
  >>> '1 2 3'.split()
  ['1', '2', '3']
  >>> '1 2 3'.split(maxsplit=1)
  ['1', '2 3']
  >>> '   1   2   3   '.split()
  ['1', '2', '3']
  ```

  *sep*이 지정되지 않거나 `None`이고 *maxsplit*이 `0`이면, 선행하는 연속된 공백만 고려됩니다.

  예를 들면:

  ```pycon
  >>> "".split(None, 0)
  []
  >>> "   ".split(None, 0)
  []
  >>> "   foo   ".split(maxsplit=0)
  ['foo   ']
  ```

  [`join()`](#str.join "str.join")과 [`rsplit()`](#str.rsplit "str.rsplit")도 참조하세요.

**str.splitlines(*keepends=False*)**
  줄 경계에서 나눈 문자열의 줄 리스트를 돌려줍니다. *keepends* 가 참으로 주어지지 않는 한 결과 리스트에 줄 바꿈은 포함되지 않습니다.

  이 메서드는 다음 줄 경계에서 나눕니다. 특히, 경계는 [유니버설 줄 넘김](../glossary.md#term-universal-newlines) 을 포함합니다.

  | 표현 | 설명 |
  | --- | --- |
  | `\n` | 줄 넘김 |
  | `\r` | 캐리지 리턴 |
  | `\r\n` | 캐리지 리턴 + 줄 넘김 |
  | `\v` 또는 `\x0b` | 수직 탭 |
  | `\f` 또는 `\x0c` | 폼 피드 |
  | `\x1c` | 파일 구분자 |
  | `\x1d` | 그룹 구분자 |
  | `\x1e` | 레코드 구분자 |
  | `\x85` | 다음 줄 (C1 제어 코드) |
  | `\u2028` | 줄 구분자 |
  | `\u2029` | 문단 구분자 |

  버전 3.2에서 변경: `\v` 와 `\f` 를 줄 경계 목록에 추가했습니다.

  예를 들면:

  ```python
  >>> 'ab c\n\nde fg\rkl\r\n'.splitlines()
  ['ab c', '', 'de fg', 'kl']
  >>> 'ab c\n\nde fg\rkl\r\n'.splitlines(keepends=True)
  ['ab c\n', '\n', 'de fg\r', 'kl\r\n']
  ```

  구분자 문자열 *sep* 이 주어졌을 때 [`split()`](#str.split "str.split") 와 달리, 이 메서드는 빈 문자열에 대해서 빈 리스트를 돌려주고, 마지막 줄 바꿈은 새 줄을 만들지 않습니다:

  ```python
  >>> "".splitlines()
  []
  >>> "One line\n".splitlines()
  ['One line']
  ```

  비교해 보면, `split('\n')` 는 이렇게 됩니다:

  ```python
  >>> ''.split('\n')
  ['']
  >>> 'Two lines\n'.split('\n')
  ['Two lines', '']
  ```

**str.startswith(*prefix*[, *start*[, *end*]])**
  문자열이 지정된 *prefix* 로 시작하면 `True` 를 돌려주고, 그렇지 않으면 `False` 를 돌려줍니다. *prefix* 는 찾고자 하는 접두사들의 튜플이 될 수도 있습니다. 선택적 *start* 가 제공되면 그 위치에서 검사를 시작합니다. 선택적 *end* 를 사용하면 해당 위치에서 비교를 중단합니다.

  예를 들면:

  ```pycon
  >>> 'Python'.startswith('Py')
  True
  >>> 'a tuple of prefixes'.startswith(('at', 'a'))
  True
  >>> 'Python is amazing'.startswith('is', 7)
  True
  ```

  [`endswith()`](#str.endswith "str.endswith")와 [`removeprefix()`](#str.removeprefix "str.removeprefix")도 참조하세요.

**str.strip(*chars=None*, */*)**
  선행과 후행 문자가 제거된 문자열의 사본을 반환합니다. *chars* 인자는 제거할 문자 집합을 지정하는 문자열입니다. 생략되거나 `None`이면, *chars* 인자의 기본값은 공백을 제거하도록 합니다. *chars* 인자는 접두사나 접미사가 아닙니다. 대신, 모든 값 조합이 제거됩니다.

  공백 문자는 [`str.isspace()`](#str.isspace "str.isspace")로 정의됩니다.

  예를 들면:

  ```pycon
  >>> '   spacious   '.strip()
  'spacious'
  >>> 'www.example.com'.strip('cmowz.')
  'example'
  ```

  가장 바깥쪽의 선행과 후행 *chars* 인자 값들이 문자열에서 제거됩니다. 선행 끝에서부터, *chars*의 문자 집합에 포함되지 않은 문자에 도달할 때까지 문자를 제거합니다. 후행 끝에서도 비슷한 동작이 수행됩니다.

  예를 들면:

  ```pycon
  >>> comment_string = '#....... Section 3.2.1 Issue #32 .......'
  >>> comment_string.strip('.#! ')
  'Section 3.2.1 Issue #32'
  ```

  [`rstrip()`](#str.rstrip "str.rstrip")도 참조하세요.

**str.swapcase()**
  대문자는 소문자로, 소문자는 대문자로 변환된 문자열의 사본을 반환합니다. 예를 들면:

  ```pycon
  >>> 'Hello World'.swapcase()
  'hELLO wORLD'
  ```

  `s.swapcase().swapcase() == s`가 반드시 성립하는 것은 아님에 유의하십시오. 예를 들면:

  ```pycon
  >>> 'straße'.swapcase().swapcase()
  'strasse'
  ```

  [`str.lower()`](#str.lower "str.lower")와 [`str.upper()`](#str.upper "str.upper")도 참조하세요.

**str.title()**
  단어가 대문자로 시작하고 나머지 문자는 소문자가 되도록 문자열의 제목 케이스 버전을 돌려줍니다.

  예를 들면:

  ```python
  >>> 'Hello world'.title()
  'Hello World'
  ```

  이 알고리즘은 단어를 글자들의 연속으로 보는 간단한 언어 독립적 정의를 사용합니다. 이 정의는 여러 상황에서 작동하지만, 축약과 소유의 아포스트로피가 단어 경계를 형성한다는 것을 의미하고, 이는 원하는 결과가 아닐 수도 있습니다:

  ```python
  >>> "they're bill's friends from the UK".title()
  "They'Re Bill'S Friends From The Uk"
  ```

  [`string.capwords()`](../library/string.md#string.capwords "string.capwords") 함수는 스페이스에서만 단어를 분할하므로, 이런 문제가 없습니다.

  또는, 정규식을 사용하여 어퍼스트로피에 대한 해결 방법을 구성할 수 있습니다:

  ```python
  >>> import re
  >>> def titlecase(s):
  ...     return re.sub(r"[A-Za-z]+('[A-Za-z]+)?",
  ...                   lambda mo: mo.group(0).capitalize(),
  ...                   s)
  ...
  >>> titlecase("they're bill's friends.")
  "They're Bill's Friends."
  ```

  [`istitle()`](#str.istitle "str.istitle")과 [`capitalize()`](#str.capitalize "str.capitalize")도 참조하세요.

**str.translate(*table*, */*)**
  주어진 변환 표를 통해 각 문자를 매핑한 문자열의 사본을 반환합니다. 표는 [`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__")을 통해 인덱싱을 구현하는 객체여야 하며, 일반적으로 [매핑](../glossary.md#term-mapping)이나 [시퀀스](../glossary.md#term-sequence)입니다. 유니코드 서수(정수)로 인덱싱할 때, 표 객체는 다음 중 하나를 할 수 있습니다. 문자를 하나 이상의 다른 문자로 매핑하려면 유니코드 서수나 문자열을 반환합니다. 반환 문자열에서 문자를 삭제하려면 `None`을 반환합니다. 문자를 자기 자신으로 매핑하려면 [`LookupError`](exceptions.md#LookupError "LookupError") 예외를 발생시킵니다.

  [`str.maketrans()`](#str.maketrans "str.maketrans") 를 사용하여 다른 형식의 문자 대 문자 매핑으로 부터 변환 맵을 만들 수 있습니다.

  다음 예는 매핑을 사용하여 `'a'`를 `'X'`로, `'b'`를 `'Y'`로 치환하고, `'c'`를 삭제합니다:

  ```pycon
  >>> 'abc123'.translate({ord('a'): 'X', ord('b'): 'Y', ord('c'): None})
  'XY123'
  ```

  커스텀 문자 매핑에 대한 보다 유연한 접근법은 [`codecs`](../library/codecs.md#module-codecs "codecs: Encode and decode data and streams.") 모듈을 참고하십시오.

**str.upper()**
  모든 케이스 문자 [[4]](#id15)가 대문자로 변환된 문자열의 사본을 반환합니다.

  예를 들면:

  ```pycon
  >>> 'Upper Method Example'.upper()
  'UPPER METHOD EXAMPLE'
  ```

  `s`가 케이스 문자를 포함하지 않거나 결과 문자의 유니코드 범주가 “Lu”(Letter, uppercase)가 아니라 예를 들어 “Lt”(Letter, titlecase)이면 `s.upper().isupper()`가 `False`일 수 있음에 유의하십시오.

  예를 들어, 펀자브어로 쓴 단어 “Python”을 보십시오:

  ```pycon
  >>> 'ازگر'.upper().isupper()
  False
  ```

  사용되는 대문자 변환 알고리즘은 [유니코드 표준의 3.13.2절 ‘Default Case Conversion’에 설명되어 있습니다](https://www.unicode.org/versions/Unicode17.0.0/core-spec/chapter-3/#G34078).

  [`isupper()`](#str.isupper "str.isupper")와 [`lower()`](#str.lower "str.lower")도 참조하세요.

**str.zfill(*width*, */*)**
  길이가 *width* 인 문자열을 만들기 위해 ASCII `'0'` 문자를 왼쪽에 채운 문자열의 복사본을 돌려줍니다. 선행 부호 접두어(`'+'`/`'-'`)는 부호 문자의 앞이 아니라 *뒤* 에 채워 넣는 것으로 처리됩니다. *width* 가 `len(s)` 보다 작거나 같은 경우 원래 문자열을 돌려줍니다.

  예를 들면:

  ```pycon
  >>> "42".zfill(5)
  '00042'
  >>> "-42".zfill(5)
  '-0042'
  ```

  [`rjust()`](#str.rjust "str.rjust")도 참조하세요.

### 포맷 문자열 리터럴 (f-문자열)

버전 3.6에 추가.

버전 3.7에서 변경: [`await`](../reference/expressions.md#await)와 [`async for`](../reference/compound_stmts.md#async-for)를 f-문자열 안의 표현식에서 사용할 수 있습니다.

버전 3.8에서 변경: 디버그 지정자(`=`)가 추가되었습니다

버전 3.12에서 변경: f-문자열 안의 표현식에 대한 많은 제한이 제거되었습니다. 특히, 중첩된 문자열, 주석, 역 슬래시가 이제 허용됩니다.

*f-문자열*(공식적으로는 *포맷 문자열 리터럴*)은 `f`나 `F` 접두사가 붙은 문자열 리터럴입니다. 이 유형의 문자열 리터럴을 사용하면 중괄호(`{}`)로 구분된 *치환 필드* 안에 임의의 파이썬 표현식의 결과를 포함할 수 있습니다. 각 치환 필드는 표현식을 포함해야 하며, 그 뒤에 선택적으로 다음이 올 수 있습니다:

- *디버그 지정자*: 등호 (`=`);
- *변환 지정자(conversion specifier)*: `!s`, `!r` 또는 `!a`.
- 콜론(`:`)을 앞에 붙인 *포맷 지정자(format specifier)*.

이 필드들의 문법에 대한 자세한 내용은 [어휘 분석의 f-문자열 섹션](../reference/lexical_analysis.md#f-strings)을 참조하세요.

#### 디버그 지정자

버전 3.8에 추가.

치환 필드 표현식 뒤에 디버그 지정자, 즉 등호(`=`)가 나타나면, 결과 f-문자열은 표현식의 소스, 등호, 표현식의 값을 포함합니다. 이는 디버깅에 종종 유용합니다:

```python
>>> number = 14.3
>>> f'{number=}'
'number=14.3'
```

표현식 앞, 안, 뒤의 공백과 등호 뒤의 공백은 의미가 있으며, 결과에 그대로 유지됩니다:

```python
>>> f'{ number  -  4  = }'
' number  -  4  = 10.3'
```

#### 변환 지정자

기본적으로, 치환 필드 표현식의 값은 [`str()`](#str "str")을 사용하여 문자열로 변환됩니다:

```python
>>> from fractions import Fraction
>>> one_third = Fraction(1, 3)
>>> f'{one_third}'
'1/3'
```

디버그 지정자가 사용되었지만 포맷 지정자가 없으면, 기본 변환은 대신 [`repr()`](functions.md#repr "repr")을 사용합니다:

```python
>>> f'{one_third = }'
'one_third = Fraction(1, 3)'
```

다음 지정자 중 하나를 사용하여 변환을 명시적으로 지정할 수 있습니다:

- `!s`는 [`str()`](#str "str")
- `!r`은 [`repr()`](functions.md#repr "repr")
- `!a`는 [`ascii()`](functions.md#ascii "ascii")

예를 들면:

```python
>>> str(one_third)
'1/3'
>>> repr(one_third)
'Fraction(1, 3)'

>>> f'{one_third!s} is {one_third!r}'
'1/3 is Fraction(1, 3)'

>>> string = "¡kočka 😸!"
>>> ascii(string)
"'\\xa1ko\\u010dka \\U0001f638!'"

>>> f'{string = !a}'
"string = '\\xa1ko\\u010dka \\U0001f638!'"
```

#### 포맷 지정자

표현식이 평가되고 명시적 변환 지정자를 사용하여 변환된 다음(있는 경우), [`format()`](functions.md#format "format") 함수를 사용하여 포맷됩니다. 치환 필드가 콜론(`:`)으로 시작하는 *포맷 지정자*를 포함하면, 그 지정자가 `format()`의 두 번째 인자로 전달됩니다. 그런 다음 `format()`의 결과가 치환 필드의 최종값으로 사용됩니다. 예를 들면:

```python
>>> from fractions import Fraction
>>> one_third = Fraction(1, 3)
>>> f'{one_third:.6f}'
'0.333333'
>>> f'{one_third:_^+10}'
'___+1/3___'
>>> f'{one_third!r:_^20}'
'___Fraction(1, 3)___'
>>> f'{one_third = :~>10}~'
'one_third = ~~~~~~~1/3~'
```

### 템플릿 문자열 리터럴 (t-문자열)

*t-문자열*(공식적으로는 *템플릿 문자열 리터럴*)은 `t`나 `T` 접두사가 붙은 문자열 리터럴입니다.

이 문자열은 [포맷 문자열 리터럴](#stdtypes-fstrings)과 같은 문법과 평가 규칙을 따르지만, 다음과 같은 차이점이 있습니다:

- 템플릿 문자열 리터럴은 `str` 객체로 평가되지 않고 [`string.templatelib.Template`](../library/string.templatelib.md#string.templatelib.Template "string.templatelib.Template") 객체로 평가됩니다.
- [`format()`](functions.md#format "format") 프로토콜은 사용되지 않습니다. 대신, 포맷 지정자와 변환(있는 경우)은 평가된 각 표현식마다 만들어지는 새로운 [`Interpolation`](../library/string.templatelib.md#string.templatelib.Interpolation "string.templatelib.Interpolation") 객체로 전달됩니다. 포맷 지정자와 변환을 어떻게 처리할지는 결과 [`Template`](../library/string.templatelib.md#string.templatelib.Template "string.templatelib.Template") 객체를 처리하는 코드가 결정합니다.
- 중첩된 치환 필드를 포함하는 포맷 지정자는 [`Interpolation`](../library/string.templatelib.md#string.templatelib.Interpolation "string.templatelib.Interpolation") 객체로 전달되기 전에 즉시 평가됩니다. 예를 들어, `{amount:.{precision}f}` 형식의 보간은 내부 표현식 `{precision}`을 평가하여 `format_spec` 어트리뷰트의 값을 결정합니다. `precision`이 `2`라면, 결과 포맷 지정자는 `'.2f'`가 됩니다.
- 보간 표현식에 등호 `'='`가 제공되면, 표현식의 텍스트가 해당 보간 앞에 오는 리터럴 문자열에 추가됩니다. 여기에는 등호와 주변의 모든 공백이 포함됩니다. 표현식의 `Interpolation` 인스턴스는 평소처럼 만들어지지만, [`conversion`](../library/string.templatelib.md#string.templatelib.Interpolation.conversion "string.templatelib.Interpolation.conversion")이 기본적으로 ‘`r`’ ([`repr()`](functions.md#repr "repr"))로 설정된다는 점이 다릅니다. 명시적 변환이나 포맷 지정자가 제공되면, 이것이 기본 동작을 대체합니다.

### `printf` 스타일 문자열 포매팅

참고

여기에 설명된 포맷 연산에는 여러 가지 별난 점이 있어서 흔한 에러들을 일으킵니다 (가령 튜플과 딕셔너리를 올바르게 표시하지 못하는 것).

[포맷 문자열 리터럴](../reference/lexical_analysis.md#f-strings), [`str.format()`](#str.format "str.format") 인터페이스, [`string.Template`](../library/string.md#string.Template "string.Template")을 사용하면 이러한 에러를 피하는 데 도움이 될 수 있습니다. 이 대안들은 각각 단순성, 유연성, 확장성 면에서 나름의 절충점과 이점을 제공합니다.

문자열 객체에는 하나의 고유한 내장 연산, `%` 연산자(모듈로)가 있습니다. 이를 문자열 *포매팅*이나 *보간* 연산자라고도 합니다. `format % values`가 주어질 때(*format*은 문자열입니다), *format*의 `%` 변환 명세는 *values*의 0개 이상의 요소로 치환됩니다. 그 효과는 C 언어에서 `sprintf()` 함수를 사용하는 것과 비슷합니다. 예를 들면:

```pycon
>>> print('%s has %d quote types.' % ('Python', 2))
Python has 2 quote types.
```

*format* 이 하나의 인자를 요구하면, *values* 는 하나의 비 튜플 객체 일 수 있습니다. [[5]](#id16) 그렇지 않으면, *values* 는 format 문자열이 지정하는 항목의 수와 같은 튜플이거나 단일 매핑 객체 (예를 들어, 딕셔너리) 이어야 합니다.

변환 명세는 두 개 이상의 문자를 포함하며 다음과 같은 구성 요소들을 포함하는데, 반드시 이 순서대로 나와야 합니다:

1. `'%'` 문자: 명세의 시작을 나타냅니다.
2. 매핑 키 (선택 사항): 괄호로 둘러싸인 문자들의 시퀀스로 구성됩니다 (예를 들어, `(somename)`).
3. 변환 플래그 (선택 사항): 일부 변환 유형의 결과에 영향을 줍니다.
4. 최소 필드 폭 (선택 사항): `'*'` (애스터리스크) 로 지정하면, 실제 폭은 *values* 튜플의 다음 요소에서 읽히고, 변환할 객체는 최소 필드 폭과 선택적 정밀도 뒤에 옵니다.
5. 정밀도 (선택 사항): `'.'` (점) 다음에 정밀도가 옵니다. `'*'` (애스터리스크) 로 지정하면, 실제 정밀도는 *values* 튜플의 다음 요소에서 읽히고, 변환할 값은 정밀도 뒤에 옵니다.
6. 길이 수정자 (선택 사항).
7. 변환 유형.

오른쪽 인자가 딕셔너리 (또는 다른 매핑 형) 인 경우, 문자열에 있는 변환 명세는 *반드시* `'%'` 문자 바로 뒤에 그 딕셔너리의 매핑 키를 괄호로 둘러싼 형태로 포함해야 합니다. 매핑 키는 포맷할 값을 매핑으로 부터 선택합니다. 예를 들어:

```python
>>> print('%(language)s has %(number)03d quote types.' %
...       {'language': "Python", "number": 2})
Python has 002 quote types.
```

이 경우 `*` 지정자를 사용할 수 없습니다 (순차적인 매개변수 목록이 필요하기 때문입니다).

변환 플래그 문자는 다음과 같습니다:

| 플래그 | 의미 |
| --- | --- |
| `'#'` | 값 변환에 “대체 형식” (아래에 정의되어있습니다) 을 사용합니다. |
| `'0'` | 변환은 숫자 값의 경우 0으로 채웁니다. |
| `'-'` | 변환된 값은 왼쪽으로 정렬됩니다 (둘 다 주어지면 `'0'` 변환보다 우선 합니다). |
| `' '` | (스페이스) 부호 있는 변환 때문에 만들어진 양수 앞에 빈칸을 남겨둡니다 (음수면 빈 문자열입니다). |
| `'+'` | 부호 문자 (`'+'` or `'-'`) 가 변환 앞에 놓입니다 (`' '` 플래그에 우선합니다). |

길이 수정자 (`h`, `l`, `L`) 를 제공할 수는 있지만, 파이썬에서 필요하지 않기 때문에 무시됩니다 – 예를 들어 `%ld` 는 `%d` 와 같습니다.

변환 유형은 다음과 같습니다:

| 변환 | 의미 | 노트 |
| --- | --- | --- |
| `'d'` | 부호 있는 정수 십진 표기. |  |
| `'i'` | 부호 있는 정수 십진 표기. |  |
| `'o'` | 부호 있는 8진수 값. | (1) |
| `'u'` | 쓸데없는 유형 – `'d'` 와 같습니다. | (6) |
| `'x'` | 부호 있는 16진수 (소문자). | (2) |
| `'X'` | 부호 있는 16진수 (대문자). | (2) |
| `'e'` | 부동 소수점 지수 형식 (소문자). | (3) |
| `'E'` | 부동 소수점 지수 형식 (대문자). | (3) |
| `'f'` | 부동 소수점 십진수 형식. | (3) |
| `'F'` | 부동 소수점 십진수 형식. | (3) |
| `'g'` | 부동 소수점 형식. 지수가 -4보다 작거나 정밀도 이상이면 소문자 지수 형식을, 그렇지 않으면 십진수 형식을 사용합니다. | (4) |
| `'G'` | 부동 소수점 형식. 지수가 -4보다 작거나 정밀도 이상이면 대문자 지수 형식을, 그렇지 않으면 십진수 형식을 사용합니다. | (4) |
| `'c'` | 단일 문자 (정수 또는 길이 1인 문자열을 허용합니다). |  |
| `'r'` | 문자열 ([`repr()`](functions.md#repr "repr")을 사용하여 파이썬 객체를 변환합니다). | (5) |
| `'s'` | 문자열 ([`str()`](#str "str") 을 사용하여 파이썬 객체를 변환합니다). | (5) |
| `'a'` | 문자열 ([`ascii()`](functions.md#ascii "ascii") 를 사용하여 파이썬 객체를 변환합니다). | (5) |
| `'%'` | 인자는 변환되지 않고, 결과에 `'%'` 문자가 표시됩니다. |  |

부동 소수점 형식의 경우, 결과는 지정된 정밀도로 올바르게 자리 올림/내림 되어야 합니다. 자리 올림/내림 모드는 내장 [`round()`](functions.md#round "round")의 모드와 일치합니다.

노트:

1. 대체 형식은 첫 번째 숫자 앞에 선행 8진수 지정자 (`'0o'`)를 삽입합니다.
2. 대체 형식은 첫 번째 숫자 앞에 선행 `'0x'` 또는 `'0X'` (`'x'` 나 `'X'` 유형 중 어느 것을 사용하느냐에 따라 달라집니다) 를 삽입합니다.
3. 대체 형식은 그 뒤에 숫자가 나오지 않더라도 항상 소수점을 포함합니다.

   정밀도는 소수점 이하 자릿수를 결정하며 기본값은 6입니다.
4. 대체 형식은 결과에 항상 소수점을 포함하고 뒤에 오는 0은 제거되지 않습니다.

   정밀도는 소수점 앞뒤의 유효 자릿수를 결정하며 기본값은 6입니다.
5. 정밀도가 `N` 이라면, 출력은 `N` 문자로 잘립니다.
6. [**PEP 237**](https://peps.python.org/pep-0237/)을 참조하세요.

파이썬 문자열은 명시적인 길이를 가지고 있으므로, `%s` 변환은 문자열의 끝이 `'\0'` 이라고 가정하지 않습니다.

버전 3.1에서 변경: 절댓값이 1e50 을 넘는 숫자에 대한 `%f` 변환은 더는 `%g` 변환으로 대체되지 않습니다.

## 바이너리 시퀀스 형 — [`bytes`](#bytes "bytes"), [`bytearray`](#bytearray "bytearray"), [`memoryview`](#memoryview "memoryview")

바이너리 데이터를 조작하기 위한 핵심 내장형은 [`bytes`](#bytes "bytes") 와 [`bytearray`](#bytearray "bytearray") 입니다. 이것들은 [`memoryview`](#memoryview "memoryview") 에 의해 지원되는데, 다른 바이너리 객체들의 메모리에 복사 없이 접근하기 위해 [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects) 을 사용합니다.

[`array`](../library/array.md#module-array "array: Space efficient arrays of uniformly typed numeric values.") 모듈은 32-비트 정수와 IEEE754 배정도 부동 소수점 같은 기본 데이터형의 효율적인 저장을 지원합니다.

### 바이트열 객체

바이트열 객체는 단일 바이트들의 불변 시퀀스입니다. 많은 주요 바이너리 프로토콜이 ASCII 텍스트 인코딩을 기반으로 하므로, 바이트열 객체는 ASCII 호환 데이터로 작업 할 때만 유효한 여러 가지 메서드를 제공하며 다양한 다른 방법으로 문자열 객체와 밀접한 관련이 있습니다.

**class bytes(*source=b''*)**

**class bytes(*source*, *encoding*, *errors='strict'*)**
  첫째로, 바이트열 리터럴의 문법은 문자열 리터럴과 거의 같지만 `b` 접두사가 추가된다는 점이 다릅니다.:

  - 작은따옴표: `b'still allows embedded "double" quotes'`
  - 큰따옴표: `b"still allows embedded 'single' quotes"`
  - 삼중 따옴표: `b'''3 single quotes'''`, `b"""3 double quotes"""`

  바이트열 리터럴에는 ASCII 문자만 허용됩니다 (선언된 소스 코드 인코딩과 관계없습니다). 127 보다 큰 바이너리 값은 적절한 이스케이프 시퀀스를 사용하여 바이트열 리터럴에 입력해야 합니다.

  문자열 리터럴의 경우와 마찬가지로 바이트열 리터럴은 이스케이프 시퀀스 처리를 비활성화하기 위해 `r` 접두사를 사용할 수도 있습니다. 지원되는 이스케이프 시퀀스를 포함하여 바이트열 리터럴의 다양한 형식에 대한 자세한 내용은 [문자열과 바이트열 리터럴](../reference/lexical_analysis.md#strings) 을 참조하십시오.

  바이트열 리터럴과 그 표현은 ASCII 텍스트를 기반으로 하지만, 바이트열 객체는 실제로는 정수의 불변 시퀀스처럼 동작하고, 시퀀스의 각 값은 `0 <= x < 256` 이 되도록 제한됩니다 (이 제한을 위반하려고 시도하면 [`ValueError`](exceptions.md#ValueError "ValueError") 를 일으킵니다). 이것은 많은 바이너리 형식이 ASCII 기반 요소를 포함하고 일부 텍스트 지향 알고리즘으로 유용하게 조작될 수 있지만, 임의의 바이너리 데이터에 일반적으로 적용될 수는 없음을 강조하기 위한 것입니다 (텍스트 처리 알고리즘을 맹목적으로 ASCII 호환이 아닌 바이너리 데이터 형식에 적용하면 대개 데이터 손상으로 이어집니다).

  리터럴 형식 외에도, 바이트열 객체는 여러 가지 다른 방법으로 만들 수 있습니다.:

  - 지정된 길이의 0으로 채워진 바이트열 객체: `bytes(10)`
  - 정수의 이터러블로부터: `bytes(range(20))`
  - 버퍼 프로토콜을 통해 기존 바이너리 데이터 복사: `bytes(obj)`

  내장 [bytes](functions.md#func-bytes) 도 참조하세요.

  2개의 16진수는 정확히 하나의 바이트에 대응하기 때문에 16진수는 바이너리 데이터를 설명하는 데 일반적으로 사용되는 형식입니다. 따라서, 바이트열 형은 그 형식의 데이터를 읽는 추가의 클래스 메서드를 갖습니다:

  **classmethod fromhex(*string*, */*)**
    이 [`bytes`](#bytes "bytes") 클래스 메서드는 주어진 문자열 객체를 디코딩해서 바이트열 객체를 돌려줍니다. 문자열은 바이트 당 두 개의 16진수가 포함되어야 하며 ASCII 공백은 무시됩니다.

    ```python
    >>> bytes.fromhex('2Ef0 F1f2  ')
    b'.\xf0\xf1\xf2'
    ```

    버전 3.7에서 변경: 이제 [`bytes.fromhex()`](#bytes.fromhex "bytes.fromhex") 는 스페이스뿐만 아니라 문자열에 있는 모든 ASCII 공백을 건너뜁니다.

    버전 3.14에서 변경: 이제 [`bytes.fromhex()`](#bytes.fromhex "bytes.fromhex")는 ASCII [`bytes`](#bytes "bytes")와 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 입력으로 받아들입니다.

  바이트열 객체를 16진수 표현으로 변환하기 위한 역변환 함수가 있습니다.

  **hex(*, *bytes_per_sep=1*)**

  **hex(*sep*, *bytes_per_sep=1*)**
    인스턴스의 바이트마다 2 자릿수의 16진수로 표현한 문자열 객체를 돌려줍니다.

    ```python
    >>> b'\xf0\xf1\xf2'.hex()
    'f0f1f2'
    ```

    16진수 문자열을 읽기 쉽게 만들려면, 출력에 포함할 단일 문자 구분자를 *sep* 매개변수로 지정할 수 있습니다. 기본적으로, 이 구분자는 각 바이트 사이에 포함됩니다. 두 번째 선택적 *bytes_per_sep* 매개변수는 간격을 제어합니다. 양수 값은 오른쪽에서부터, 음수 값은 왼쪽에서부터 구분자의 위치를 계산합니다.

    ```python
    >>> value = b'\xf0\xf1\xf2'
    >>> value.hex('-')
    'f0-f1-f2'
    >>> value.hex('_', 2)
    'f0_f1f2'
    >>> b'UUDDLRLRAB'.hex(' ', -4)
    '55554444 4c524c52 4142'
    ```

    버전 3.5에 추가.

    버전 3.8에서 변경: 이제 [`bytes.hex()`](#bytes.hex "bytes.hex")는 16진수 출력의 바이트 사이에 구분 기호를 삽입하기 위해 선택적 *sep*과 *bytes_per_sep* 매개 변수를 지원합니다.

바이트열 객체는 정수의 시퀀스(튜플과 유사)이기 때문에, 바이트열 객체 *b* 에 대해서, `b[0]` 는 정수가 됩니다. 반면, `b[0:1]` 는 길이 1인 바이트열 객체가 됩니다. (이것은 인덱싱과 슬라이싱 모두 길이 1인 문자열을 생성하는 텍스트 문자열과 대조됩니다)

바이트열 객체의 표현은 리터럴 형식 (`b'...'`) 을 사용하는데, 종종 `bytes([46, 46, 46])` 보다 유용하기 때문입니다. `list(b)` 를 사용하면 바이트열 객체를 항상 정수 리스트로 변환할 수 있습니다.

### 바이트 배열 객체

[`bytearray`](#bytearray "bytearray") 객체는 [`bytes`](#bytes "bytes") 객체의 가변형입니다.

**class bytearray(*source=b''*)**

**class bytearray(*source*, *encoding*, *errors='strict'*)**
  바이트 배열 객체에 대한 전용 리터럴 문법은 없으며 항상 생성자를 호출하여 만듭니다:

  - 빈 인스턴스 만들기: `bytearray()`
  - 주어진 길이의 0으로 채워진 인스턴스 만들기: `bytearray(10)`
  - 정수의 이터러블로부터: `bytearray(range(20))`
  - 버퍼 프로토콜을 통해 기존 바이너리 데이터 복사: `bytearray(b'Hi!')`

  바이트 배열 객체는 가변이기 때문에, [바이트열 과 바이트 배열 연산](#bytes-methods) 에 설명되어있는 공통 바이트열과 바이트 배열 연산에 더해, [가변](#typesseq-mutable) 시퀀스 연산도 지원합니다.

  내장 [bytearray](functions.md#func-bytearray) 도 참조하세요.

  2개의 16진수는 정확히 하나의 바이트에 대응하기 때문에 16진수는 바이너리 데이터를 설명하는 데 일반적으로 사용되는 형식입니다. 따라서, 바이트 배열형은 그 형식의 데이터를 읽는 추가의 클래스 메서드를 갖습니다:

  **classmethod fromhex(*string*, */*)**
    이 [`bytearray`](#bytearray "bytearray") 클래스 메서드는 주어진 문자열 객체를 디코딩하여 bytearray 객체를 반환합니다. 문자열은 바이트마다 두 개의 16진수 숫자를 포함해야 하며, ASCII 공백은 무시됩니다.

    ```python
    >>> bytearray.fromhex('2Ef0 F1f2  ')
    bytearray(b'.\xf0\xf1\xf2')
    ```

    버전 3.7에서 변경: 이제 [`bytearray.fromhex()`](#bytearray.fromhex "bytearray.fromhex") 는 스페이스뿐만 아니라 문자열에 있는 모든 ASCII 공백을 건너뜁니다.

    버전 3.14에서 변경: 이제 [`bytearray.fromhex()`](#bytearray.fromhex "bytearray.fromhex")는 ASCII [`bytes`](#bytes "bytes")와 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 입력으로 받아들입니다.

  바이트 배열 객체를 16진수 표현으로 변환하기 위한 역변환 함수가 있습니다.

  **hex(*, *bytes_per_sep=1*)**

  **hex(*sep*, *bytes_per_sep=1*)**
    인스턴스의 바이트마다 2 자릿수의 16진수로 표현한 문자열 객체를 돌려줍니다.

    ```python
    >>> bytearray(b'\xf0\xf1\xf2').hex()
    'f0f1f2'
    ```

    버전 3.5에 추가.

    버전 3.8에서 변경: [`bytes.hex()`](#bytes.hex "bytes.hex")와 비슷하게, 이제 [`bytearray.hex()`](#bytearray.hex "bytearray.hex")는 16진수 출력의 바이트 사이에 구분 기호를 삽입하기 위해 선택적 *sep*과 *bytes_per_sep* 매개 변수를 지원합니다.

  **resize(*size*, */*)**
    [`bytearray`](#bytearray "bytearray")의 크기를 *size* 바이트를 담도록 조정합니다. *size*는 0보다 크거나 같아야 합니다.

    [`bytearray`](#bytearray "bytearray")를 줄여야 하면, *size*를 넘는 바이트는 잘립니다.

    [`bytearray`](#bytearray "bytearray")를 늘려야 하면, 모든 새 바이트는 널 바이트로 설정됩니다.

    이는 다음과 동등합니다:

    ```python
    >>> def resize(ba, size):
    ...     if len(ba) > size:
    ...         del ba[size:]
    ...     else:
    ...         ba += b'\0' * (size - len(ba))
    ```

    예:

    ```python
    >>> shrink = bytearray(b'abc')
    >>> shrink.resize(1)
    >>> (shrink, len(shrink))
    (bytearray(b'a'), 1)
    >>> grow = bytearray(b'abc')
    >>> grow.resize(5)
    >>> (grow, len(grow))
    (bytearray(b'abc\x00\x00'), 5)
    ```

    버전 3.14에 추가.

  **take_bytes(*n=None*, */*)**
    bytearray에서 처음 *n* 바이트를 제거하고 불변 [`bytes`](#bytes "bytes")로 반환합니다. 기본적으로(*n*이 `None`이면), 모든 바이트를 반환하고 bytearray를 비웁니다.

    *n*이 음수이면, 끝에서부터 인덱싱하여 처음 [`len()`](functions.md#len "len") 더하기 *n* 바이트를 가져옵니다. *n*이 범위를 벗어나면, [`IndexError`](exceptions.md#IndexError "IndexError")를 발생시킵니다.

    전체 길이보다 적게 가져오면 남은 바이트가 [`bytearray`](#bytearray "bytearray")에 남으며, 이때 복사가 필요합니다. 남은 바이트를 버려야 한다면, [`resize()`](#bytearray.resize "bytearray.resize")나 [`del`](../reference/simple_stmts.md#del)을 사용하여 자른 다음 크기 없이 [`take_bytes()`](#bytearray.take_bytes "bytearray.take_bytes")를 사용하십시오.

    모든 바이트를 가져오는 것은 제로 카피 연산입니다.

    버전 3.15에 추가: [`bytearray.take_bytes()`](#bytearray.take_bytes "bytearray.take_bytes")로 최적화할 수 있는 일반적인 코드 패턴은 [새로운 기능](https://docs.python.org/3.15/whatsnew/3.15.html#whatsnew315-bytearray-take-bytes) 항목을 참조하세요.

바이트 배열 객체는 정수의 시퀀스(리스트와 유사)이기 때문에, 바이트 배열 객체 *b* 에 대해서, `b[0]` 는 정수가 됩니다. 반면, `b[0:1]` 는 길이 1인 바이트 배열 객체가 됩니다. (이것은 인덱싱과 슬라이싱 모두 길이 1인 문자열을 생성하는 텍스트 문자열과 대조됩니다)

바이트 배열 객체의 표현은 바이트열 리터럴 형식 (`bytearray(b'...')`) 을 사용하는데, 종종 `bytearray([46, 46, 46])` 보다 유용하기 때문입니다. `list(b)` 를 사용하면 바이트 배열 객체를 항상 정수 리스트로 변환할 수 있습니다.

더 보기

[`bytearray`](#bytearray "bytearray") 객체의 스레드 안전 보장에 대한 자세한 정보는 [bytearray 객체의 스레드 안전](threadsafety.md#thread-safety-bytearray)를 참조하세요.

### 바이트열 과 바이트 배열 연산

바이트열와 바이트 배열 객체는 [공통](#typesseq-common) 시퀀스 연산을 지원합니다. 이것들은 같은 형의 피연산자뿐만 아니라 모든 [bytes-like object](../glossary.md#term-bytes-like-object)와 상호 운용됩니다. 이러한 유연성으로 인해, 오류 없이 작업을 자유롭게 혼합할 수 있습니다. 그러나, 결과의 반환형은 피연산자의 순서에 따라 달라질 수 있습니다.

참고

바이트열 및 바이트 배열 객체의 메서드는 인자로 문자열을 받아들이지 않습니다, 문자열의 메서드가 바이트열을 인자로 허용하지 않는 것과 마찬가지입니다. 예를 들어, 다음과 같이 작성해야 합니다:

```python
a = "abc"
b = a.replace("a", "f")
```

와:

```python
a = b"abc"
b = a.replace(b"a", b"f")
```

일부 바이트열 및 바이트 배열 연산은 ASCII 호환 바이너리 형식을 가정하므로, 임의의 바이너리 데이터로 작업 할 때는 피해야 합니다. 이러한 제한 사항은 아래에서 다룹니다.

참고

이러한 ASCII 기반 연산을 사용하여 ASCII 기반 형식으로 저장되지 않은 바이너리 데이터를 조작하면 데이터가 손상될 수 있습니다.

바이트열 및 바이트 배열 객체에 대한 다음 메서드는 임의의 바이너리 데이터와 함께 사용할 수 있습니다.

**bytes.count(*sub*[, *start*[, *end*]])**

**bytearray.count(*sub*[, *start*[, *end*]])**
  범위 [*start*, *end*] 에서 서브 시퀀스 *sub* 가 중첩되지 않고 등장하는 횟수를 돌려줍니다. 선택적 인자 *start* 와 *end* 는 슬라이스 표기법으로 해석됩니다.

  검색할 서브 시퀀스는 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 또는 0에서 255 사이의 정수일 수 있습니다.

  *sub*가 비어 있으면, 문자 사이의 빈 슬라이스 수를 반환하며, 이는 바이트열 객체의 길이에 1을 더한 값입니다.

  버전 3.3에서 변경: 서브 시퀀스로 0에서 255 사이의 정수도 허용합니다.

**bytes.removeprefix(*prefix*, */*)**

**bytearray.removeprefix(*prefix*, */*)**
  바이너리 데이터가 *prefix* 문자열로 시작하면, `bytes[len(prefix):]`를 반환합니다. 그렇지 않으면, 원래 바이너리 데이터의 사본을 반환합니다:

  ```python
  >>> b'TestHook'.removeprefix(b'Test')
  b'Hook'
  >>> b'BaseTestCase'.removeprefix(b'Test')
  b'BaseTestCase'
  ```

  *prefix*는 임의의 [바이트열류 객체](../glossary.md#term-bytes-like-object) 일 수 있습니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

  버전 3.9에 추가.

**bytes.removesuffix(*suffix*, */*)**

**bytearray.removesuffix(*suffix*, */*)**
  바이너리 데이터가 *suffix* 문자열로 끝나고 해당 *suffix*가 비어 있지 않으면 `bytes[:-len(suffix)]`를 반환합니다. 그렇지 않으면, 원래 바이너리 데이터의 사본을 반환합니다:

  ```python
  >>> b'MiscTests'.removesuffix(b'Tests')
  b'Misc'
  >>> b'TmpDirMixin'.removesuffix(b'Tests')
  b'TmpDirMixin'
  ```

  *suffix*는 임의의 [바이트열류 객체](../glossary.md#term-bytes-like-object) 일 수 있습니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

  버전 3.9에 추가.

**bytes.decode(*encoding='utf-8'*, *errors='strict'*)**

**bytearray.decode(*encoding='utf-8'*, *errors='strict'*)**
  [`str`](#str "str")로 디코딩된 바이트열을 반환합니다.

  *encoding*의 기본값은 `'utf-8'`입니다. 가능한 값은 [표준 인코딩](../library/codecs.md#standard-encodings)를 참조하세요.

  *errors*는 디코딩 에러를 처리하는 방법을 제어합니다. `'strict'`(기본값)이면, [`UnicodeError`](exceptions.md#UnicodeError "UnicodeError") 예외가 발생합니다. 다른 가능한 값은 `'ignore'`, `'replace'`와 [`codecs.register_error()`](../library/codecs.md#codecs.register_error "codecs.register_error")를 통해 등록된 다른 이름입니다. 자세한 내용은 [에러 처리기](../library/codecs.md#error-handlers)를 참조하세요.

  성능상의 이유로, 디코딩 에러가 실제로 발생하거나, [파이썬 개발 모드](../library/devmode.md#devmode)가 활성화되거나, [디버그 빌드](../using/configure.md#debug-build)를 사용하지 않는 한 *errors* 값의 유효성은 검사하지 않습니다.

  참고

  *encoding* 인자를 [`str`](#str "str")에 전달하면, 임시 `bytes`나 `bytearray` 객체를 만들 필요 없이 모든 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 직접 디코딩할 수 있습니다.

  버전 3.1에서 변경: 키워드 인자 지원이 추가되었습니다.

  버전 3.9에서 변경: 이제 *errors* 인자의 값은 [파이썬 개발 모드](../library/devmode.md#devmode)와 [디버그 모드](../using/configure.md#debug-build)에서 검사됩니다.

**bytes.endswith(*suffix*[, *start*[, *end*]])**

**bytearray.endswith(*suffix*[, *start*[, *end*]])**
  바이너리 데이터가 지정된 *suffix* 로 끝나면 `True` 를 돌려주고, 그렇지 않으면 `False` 를 돌려줍니다. *suffix* 는 찾고자 하는 접미사들의 튜플이 될 수도 있습니다. 선택적 *start* 가 제공되면 그 위치에서 검사를 시작합니다. 선택적 *end* 를 사용하면 해당 위치에서 비교를 중단합니다.

  검색할 접미사(들)는 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 일 수 있습니다.

**bytes.find(*sub*[, *start*[, *end*]])**

**bytearray.find(*sub*[, *start*[, *end*]])**
  서브 시퀀스 *sub* 가 슬라이스 `s[start:end]` 내에 등장하는 가장 작은 데이터의 인덱스를 돌려줍니다. 선택적 인자 *start* 와 *end* 는 슬라이스 표기법으로 해석됩니다. *sub* 가 없으면 `-1` 을 돌려줍니다.

  검색할 서브 시퀀스는 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 또는 0에서 255 사이의 정수일 수 있습니다.

  참고

  [`find()`](#bytes.find "bytes.find") 메서드는 *sub* 의 위치를 알아야 할 경우에만 사용해야 합니다. *sub* 가 부분 문자열인지 여부를 확인하려면 [`in`](../reference/expressions.md#in) 연산자를 사용하십시오:

  ```python
  >>> b'Py' in b'Python'
  True
  ```

  버전 3.3에서 변경: 서브 시퀀스로 0에서 255 사이의 정수도 허용합니다.

**bytes.index(*sub*[, *start*[, *end*]])**

**bytearray.index(*sub*[, *start*[, *end*]])**
  [`find()`](#bytes.find "bytes.find") 과 비슷하지만, 서브 시퀀스를 찾을 수 없는 경우 [`ValueError`](exceptions.md#ValueError "ValueError") 를 일으킵니다.

  검색할 서브 시퀀스는 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 또는 0에서 255 사이의 정수일 수 있습니다.

  버전 3.3에서 변경: 서브 시퀀스로 0에서 255 사이의 정수도 허용합니다.

**bytes.join(*iterable*, */*)**

**bytearray.join(*iterable*, */*)**
  *iterable* 의 바이너리 데이터 시퀀스들을 이어 붙이기 한 바이트열 또는 바이트 배열 객체를 돌려줍니다. *iterable* 에 [`str`](#str "str") 객체나 기타 [bytes-like object](../glossary.md#term-bytes-like-object) 가 아닌 값이 있으면 [`TypeError`](exceptions.md#TypeError "TypeError") 를 일으킵니다. 요소들 사이의 구분자는 이 메서드를 제공하는 바이트열 이나 바이트 배열 객체입니다.

**static bytes.maketrans(*from*, *to*, */*)**

**static bytearray.maketrans(*from*, *to*, */*)**
  이 정적 메서드는 [`bytes.translate()`](#bytes.translate "bytes.translate") 에 사용할 수 있는 변환표를 돌려주는데, *from* 에 있는 문자를 *to* 의 같은 위치에 있는 문자로 매핑합니다; *from* 과 *to* 는 모두 [bytes-like object](../glossary.md#term-bytes-like-object) 여야 하고 길이가 같아야 합니다.

  버전 3.1에 추가.

**bytes.partition(*sep*, */*)**

**bytearray.partition(*sep*, */*)**
  *sep* 가 처음 나타나는 위치에서 시퀀스를 나누고, 구분자 앞에 있는 부분, 구분자 자체, 구분자 뒤에 오는 부분으로 구성된 3-튜플을 돌려줍니다. 구분자가 발견되지 않으면, 원래 시퀀스의 복사본과 그 뒤를 따르는 두 개의 빈 바이트열 또는 바이트 배열 객체로 구성된 3-튜플을 돌려줍니다.

  검색할 구분자는 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 일 수 있습니다.

**bytes.replace(*old*, *new*, */*, *count=-1*)**

**bytearray.replace(*old*, *new*, */*, *count=-1*)**
  모든 부분 시퀀스 *old*가 *new*로 치환된 시퀀스의 사본을 반환합니다. *count*가 주어지면, 앞의 *count*개만 치환됩니다. *count*가 지정되지 않거나 `-1`이면, 모두 치환됩니다.

  검색할 서브 시퀀스와 그 대체물은 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 일 수 있습니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

  버전 3.15에서 변경: 이제 *count*가 키워드 인자로 지원됩니다.

**bytes.rfind(*sub*[, *start*[, *end*]])**

**bytearray.rfind(*sub*[, *start*[, *end*]])**
  서브 시퀀스 *sub* 가 `s[start:end]` 내에 등장하는 가장 큰 시퀀스의 인덱스를 돌려줍니다. 선택적 인자 *start* 와 *end* 는 슬라이스 표기법으로 해석됩니다. 실패하면 `-1` 을 돌려줍니다.

  검색할 서브 시퀀스는 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 또는 0에서 255 사이의 정수일 수 있습니다.

  버전 3.3에서 변경: 서브 시퀀스로 0에서 255 사이의 정수도 허용합니다.

**bytes.rindex(*sub*[, *start*[, *end*]])**

**bytearray.rindex(*sub*[, *start*[, *end*]])**
  [`rfind()`](#bytes.rfind "bytes.rfind") 와 비슷하지만, 서브 시퀀스 *sub* 를 찾을 수 없는 경우 [`ValueError`](exceptions.md#ValueError "ValueError") 를 일으킵니다.

  검색할 서브 시퀀스는 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 또는 0에서 255 사이의 정수일 수 있습니다.

  버전 3.3에서 변경: 서브 시퀀스로 0에서 255 사이의 정수도 허용합니다.

**bytes.rpartition(*sep*, */*)**

**bytearray.rpartition(*sep*, */*)**
  *sep* 가 마지막으로 나타나는 위치에서 시퀀스를 나누고, 구분자 앞에 있는 부분, 구분자 자체, 구분자 뒤에 오는 부분으로 구성된 3-튜플을 돌려줍니다. 구분자가 발견되지 않으면, 두 개의 빈 바이트열 또는 바이트 배열 객체와 그 뒤를 따르는 원래 시퀀스의 복사본으로 구성된 3-튜플을 돌려줍니다.

  검색할 구분자는 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 일 수 있습니다.

**bytes.startswith(*prefix*[, *start*[, *end*]])**

**bytearray.startswith(*prefix*[, *start*[, *end*]])**
  바이너리 데이터가 지정된 *prefix* 로 시작하면 `True` 를 돌려주고, 그렇지 않으면 `False` 를 돌려줍니다. *prefix* 는 찾고자 하는 접두사들의 튜플이 될 수도 있습니다. 선택적 *start* 가 제공되면 그 위치에서 검사를 시작합니다. 선택적 *end* 를 사용하면 해당 위치에서 비교를 중단합니다.

  검색할 접두사(들)는 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 일 수 있습니다.

**bytes.translate(*table*, */*, *delete=b''*)**

**bytearray.translate(*table*, */*, *delete=b''*)**
  생략 가능한 인자 *delete* 의 모든 바이트를 제거하고, 나머지 바이트들을 주어진 변환표로 매핑한 바이트열이나 바이트 배열 객체의 복사본을 돌려줍니다. table은 길이 256인 바이트열 객체이어야 합니다.

  [`bytes.maketrans()`](#bytes.maketrans "bytes.maketrans") 메서드를 사용하여 변환표를 만들 수 있습니다.

  문자를 지우기만 하는 변환에는 *table* 인자를 `None` 으로 설정하십시오:

  ```python
  >>> b'read this short text'.translate(None, b'aeiou')
  b'rd ths shrt txt'
  ```

  버전 3.6에서 변경: 이제 *delete* 는 키워드 인자로 지원됩니다.

바이트열 및 바이트 배열 객체에 대한 다음 메서드는 ASCII 호환 바이너리 형식의 사용을 가정하는 기본 동작을 갖지만, 적절한 인자를 전달하여 임의의 바이너리 데이터와 함께 사용할 수 있습니다. 이 섹션의 바이트 배열 메서드는 모두 제자리에서 작동하지 않고 대신 새로운 객체를 생성함에 주의하십시오.

**bytes.center(*width*, *fillbyte=b' '*, */*)**

**bytearray.center(*width*, *fillbyte=b' '*, */*)**
  길이 *width* 인 시퀀스의 가운데에 정렬한 객체의 복사본을 돌려줍니다. 지정된 *fillbyte* (기본값은 ASCII 스페이스)를 사용하여 채웁니다. [`bytes`](#bytes "bytes") 객체의 경우, *width* 가 `len(s)` 보다 작거나 같은 경우 원래 시퀀스가 반환됩니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.ljust(*width*, *fillbyte=b' '*, */*)**

**bytearray.ljust(*width*, *fillbyte=b' '*, */*)**
  왼쪽으로 정렬된 객체의 복사본을 길이 *width* 인 시퀀스로 돌려줍니다. 지정된 *fillbyte* (기본값은 ASCII 스페이스)을 사용하여 채웁니다. [`bytes`](#bytes "bytes") 객체의 경우, *width* 가 `len(s)` 보다 작거나 같은 경우 원래 시퀀스가 반환됩니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.lstrip(*bytes=None*, */*)**

**bytearray.lstrip(*bytes=None*, */*)**
  지정된 선행 바이트가 제거된 시퀀스의 사본을 반환합니다. *bytes* 인자는 제거할 바이트 값의 집합을 지정하는 바이너리 시퀀스입니다. 생략되거나 `None`이면, *bytes* 인자의 기본값은 [`ASCII 공백`](#bytes.isspace "bytes.isspace")을 제거하도록 합니다. *bytes* 인자는 접두사가 아닙니다. 대신, 모든 값 조합이 제거됩니다:

  ```python
  >>> b'   spacious   '.lstrip()
  b'spacious   '
  >>> b'www.example.com'.lstrip(b'cmowz.')
  b'example.com'
  ```

  제거할 바이트 값의 바이너리 시퀀스는 임의의 [바이트열류 객체](../glossary.md#term-bytes-like-object)일 수 있습니다. 문자 집합의 모든 것이 아닌 단일 접두사 문자열을 제거하는 메서드는 [`removeprefix()`](#bytes.removeprefix "bytes.removeprefix")를 참조하십시오. 예를 들면:

  ```python
  >>> b'Arthur: three!'.lstrip(b'Arthur: ')
  b'ee!'
  >>> b'Arthur: three!'.removeprefix(b'Arthur: ')
  b'three!'
  ```

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.rjust(*width*, *fillbyte=b' '*, */*)**

**bytearray.rjust(*width*, *fillbyte=b' '*, */*)**
  오른쪽으로 정렬된 객체의 복사본을 길이 *width* 인 시퀀스로 돌려줍니다. 지정된 *fillbyte* (기본값은 ASCII 스페이스)를 사용하여 채웁니다. [`bytes`](#bytes "bytes") 객체의 경우, *width* 가 `len(s)` 보다 작거나 같은 경우 원래 시퀀스가 반환됩니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.rsplit(*sep=None*, *maxsplit=-1*)**

**bytearray.rsplit(*sep=None*, *maxsplit=-1*)**
  *sep*을 구분자 문자열로 사용하여 바이너리 시퀀스를 같은 형의 부분 시퀀스로 나눕니다. *maxsplit*이 주어지면 *가장 오른쪽*에서 최대 *maxsplit*번의 분할이 수행됩니다. *sep*이 지정되지 않거나 `None`이면, [`ASCII 공백`](#bytes.isspace "bytes.isspace")만으로 구성된 모든 부분 시퀀스가 구분자입니다. 오른쪽에서 분할하는 것을 제외하면, [`rsplit()`](#bytearray.rsplit "bytearray.rsplit")는 아래에서 자세히 설명하는 [`split()`](#bytearray.split "bytearray.split")처럼 동작합니다.

**bytes.rstrip(*bytes=None*, */*)**

**bytearray.rstrip(*bytes=None*, */*)**
  지정된 후행 바이트가 제거된 시퀀스의 사본을 반환합니다. *bytes* 인자는 제거할 바이트 값의 집합을 지정하는 바이너리 시퀀스입니다. 생략되거나 `None`이면, *bytes* 인자의 기본값은 [`ASCII 공백`](#bytes.isspace "bytes.isspace")을 제거하도록 합니다. *bytes* 인자는 접미사가 아닙니다. 대신, 모든 값 조합이 제거됩니다:

  ```python
  >>> b'   spacious   '.rstrip()
  b'   spacious'
  >>> b'mississippi'.rstrip(b'ipz')
  b'mississ'
  ```

  제거할 바이트 값의 바이너리 시퀀스는 임의의 [바이트열류 객체](../glossary.md#term-bytes-like-object)일 수 있습니다. 문자 집합의 모든 것이 아닌 단일 접미사 문자열을 제거하는 메서드는 [`removesuffix()`](#bytes.removesuffix "bytes.removesuffix")를 참조하십시오. 예를 들면:

  ```python
  >>> b'Monty Python'.rstrip(b' Python')
  b'M'
  >>> b'Monty Python'.removesuffix(b' Python')
  b'Monty'
  ```

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.split(*sep=None*, *maxsplit=-1*)**

**bytearray.split(*sep=None*, *maxsplit=-1*)**
  *sep* 를 구분자 시퀀스로 사용하여 바이너리 시퀀스를 같은 형의 서브 시퀀스로 나눕니다. *maxsplit* 이 지정되고 음수가 아닌 경우, 최대 *maxsplit* 분할이 수행됩니다 (따라서, 리스트는 최대 `maxsplit+1` 개의 요소를 가지게 됩니다). *maxsplit* 이 지정되지 않았거나 `-1` 이라면 분할 수에 제한이 없습니다 (가능한 모든 분할이 만들어집니다).

  *sep*이 주어지면, 연속된 구분자는 묶이지 않고 빈 부분 시퀀스를 구분하는 것으로 간주합니다 (예를 들어, `b'1,,2'.split(b',')`는 `[b'1', b'', b'2']`를 반환합니다). *sep* 인자는 다중 바이트 시퀀스로 이루어진 단일 구분자일 수 있습니다. 지정된 구분자로 빈 시퀀스를 분할하면 분할되는 객체의 형에 따라 `[b'']`나 `[bytearray(b'')]`를 반환합니다. *sep* 인자는 모든 [바이트열류 객체](../glossary.md#term-bytes-like-object)가 될 수 있습니다.

  예를 들면:

  ```python
  >>> b'1,2,3'.split(b',')
  [b'1', b'2', b'3']
  >>> b'1,2,3'.split(b',', maxsplit=1)
  [b'1', b'2,3']
  >>> b'1,2,,3,'.split(b',')
  [b'1', b'2', b'', b'3', b'']
  >>> b'1<>2<>3<4'.split(b'<>')
  [b'1', b'2', b'3<4']
  ```

  *sep*이 지정되지 않거나 `None`이면, 다른 분할 알고리즘이 적용됩니다. 연속된 [`ASCII 공백`](#bytes.isspace "bytes.isspace")은 단일한 구분자로 간주하고, 시퀀스에 선행이나 후행 공백이 있어도 결과는 시작과 끝에 빈 문자열을 포함하지 않습니다. 결과적으로, 빈 시퀀스나 ASCII 공백만으로 구성된 시퀀스를 구분자를 지정하지 않고 분할하면 `[]`를 반환합니다.

  예를 들면:

  ```python
  >>> b'1 2 3'.split()
  [b'1', b'2', b'3']
  >>> b'1 2 3'.split(maxsplit=1)
  [b'1', b'2 3']
  >>> b'   1   2   3   '.split()
  [b'1', b'2', b'3']
  ```

**bytes.strip(*bytes=None*, */*)**

**bytearray.strip(*bytes=None*, */*)**
  지정된 선행과 후행 바이트가 제거된 시퀀스의 사본을 반환합니다. *bytes* 인자는 제거할 바이트 값의 집합을 지정하는 바이너리 시퀀스입니다. 생략되거나 `None`이면, *bytes* 인자의 기본값은 [`ASCII 공백`](#bytes.isspace "bytes.isspace")을 제거하도록 합니다. *bytes* 인자는 접두사나 접미사가 아닙니다. 대신, 모든 값 조합이 제거됩니다:

  ```python
  >>> b'   spacious   '.strip()
  b'spacious'
  >>> b'www.example.com'.strip(b'cmowz.')
  b'example'
  ```

  제거할 바이트 값의 바이너리 시퀀스는 임의의 [bytes-like object](../glossary.md#term-bytes-like-object) 일 수 있습니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

바이트열 및 바이트 배열 객체에 대한 다음 메서드는 ASCII 호환 바이너리 형식의 사용을 가정하며 임의의 바이너리 데이터에 적용하면 안 됩니다. 이 섹션의 바이트 배열 메서드는 모두 제자리에서 작동하지 *않고* 대신 새로운 객체를 생성합니다.

**bytes.capitalize()**

**bytearray.capitalize()**
  각 바이트가 ASCII 문자로 해석되고 첫 번째 바이트는 대문자로, 나머지는 소문자로 만든 시퀀스의 복사본을 돌려줍니다. ASCII 바이트가 아닌 값들은 변경되지 않고 전달됩니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.expandtabs(*tabsize=8*)**

**bytearray.expandtabs(*tabsize=8*)**
  모든 ASCII 탭 문자들을 현재의 열과 주어진 탭 크기에 따라 하나나 그 이상의 ASCII 스페이스로 치환한 시퀀스의 복사본을 돌려줍니다. 탭 위치는 *tabsize* 바이트마다 발생합니다 (기본값은 8이고, 열 0, 8, 16 등에 탭 위치를 지정합니다). 시퀀스를 확장하기 위해 현재 열이 0으로 설정되고 시퀀스를 바이트 단위로 검사합니다. 바이트가 ASCII 탭 문자 (`b'\t'`) 이면, 현재 열이 다음 탭 위치와 같아질 때까지 하나 이상의 스페이스 문자가 삽입됩니다. (탭 문자 자체는 복사되지 않습니다.) 현재 바이트가 ASCII 개행 문자 (`b'\n'`) 또는 캐리지 리턴 (`b'\r'`) 이면 복사되고 현재 열은 0으로 재설정됩니다. 다른 바이트는 변경되지 않고 복사되고 현재 열은 인쇄할 때 바이트가 어떻게 표시되는지에 관계없이 1씩 증가합니다.

  ```python
  >>> b'01\t012\t0123\t01234'.expandtabs()
  b'01      012     0123    01234'
  >>> b'01\t012\t0123\t01234'.expandtabs(4)
  b'01  012 0123    01234'
  ```

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.isalnum()**

**bytearray.isalnum()**
  시퀀스의 모든 바이트가 알파벳 ASCII 문자 또는 ASCII 십진수이고 시퀀스가 비어 있지 않으면 `True`를 돌려주고 그렇지 않으면 `False`를 돌려줍니다. 알파벳 ASCII 문자는, 시퀀스 `b'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'` 에 있는 바이트 값입니다. ASCII 십진수는 시퀀스 `b'0123456789'` 에 있는 바이트 값입니다.

  예를 들면:

  ```python
  >>> b'ABCabc1'.isalnum()
  True
  >>> b'ABC abc1'.isalnum()
  False
  ```

**bytes.isalpha()**

**bytearray.isalpha()**
  시퀀스의 모든 바이트가 알파벳 ASCII 문자이고 시퀀스가 비어 있지 않으면 `True`를 돌려주고 그렇지 않으면 `False`를 돌려줍니다. 알파벳 ASCII 문자는, 시퀀스 `b'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'` 에 있는 바이트 값입니다.

  예를 들면:

  ```python
  >>> b'ABCabc'.isalpha()
  True
  >>> b'ABCabc1'.isalpha()
  False
  ```

**bytes.isascii()**

**bytearray.isascii()**
  시퀀스가 비어 있거나 시퀀스의 모든 바이트가 ASCII면 `True`를 돌려주고, 그렇지 않으면 `False`를 돌려줍니다. ASCII 바이트의 범위는 0-0x7F 입니다.

  버전 3.7에 추가.

**bytes.isdigit()**

**bytearray.isdigit()**
  시퀀스의 모든 바이트가 ASCII 십진수이며 시퀀스가 비어 있지 않으면 `True`를 돌려주고 그렇지 않으면 `False`를 돌려줍니다. ASCII 십진수는 시퀀스 `b'0123456789'` 에 있는 바이트 값입니다.

  예를 들면:

  ```python
  >>> b'1234'.isdigit()
  True
  >>> b'1.23'.isdigit()
  False
  ```

**bytes.islower()**

**bytearray.islower()**
  시퀀스에 적어도 하나의 ASCII 소문자가 있고, ASCII 대문자가 없으면 `True`를, 그렇지 않으면 `False`를 돌려줍니다.

  예를 들면:

  ```python
  >>> b'hello world'.islower()
  True
  >>> b'Hello world'.islower()
  False
  ```

  ASCII 소문자는 시퀀스 `b'abcdefghijklmnopqrstuvwxyz'` 에 있는 바이트 값입니다. ASCII 대문자는, 시퀀스 `b'ABCDEFGHIJKLMNOPQRSTUVWXYZ'` 에 있는 바이트 값입니다.

**bytes.isspace()**

**bytearray.isspace()**
  시퀀스의 모든 바이트가 ASCII 공백이고, 시퀀스가 비어 있지 않으면 `True`를 돌려주고 그렇지 않으면 `False`를 돌려줍니다. ASCII 공백 문자는 시퀀스 `b' \t\n\r\x0b\f'`(스페이스, 탭, 줄 바꿈, 캐리지 리턴, 수직 탭, 폼 피드)에 있는 바이트 값입니다.

**bytes.istitle()**

**bytearray.istitle()**
  시퀀스가 ASCII 제목 케이스고 시퀀스가 비어있지 않으면 `True`를 돌려주고 그렇지 않으면 `False`를 돌려줍니다. “제목 케이스” 의 정의에 대한 자세한 내용은 [`bytes.title()`](#bytes.title "bytes.title") 을 참조하십시오.

  예를 들면:

  ```python
  >>> b'Hello World'.istitle()
  True
  >>> b'Hello world'.istitle()
  False
  ```

**bytes.isupper()**

**bytearray.isupper()**
  시퀀스에 적어도 하나의 ASCII 대문자가 있고, ASCII 소문자가 없으면 `True`를, 그렇지 않으면 `False`를 돌려줍니다.

  예를 들면:

  ```python
  >>> b'HELLO WORLD'.isupper()
  True
  >>> b'Hello world'.isupper()
  False
  ```

  ASCII 소문자는 시퀀스 `b'abcdefghijklmnopqrstuvwxyz'` 에 있는 바이트 값입니다. ASCII 대문자는, 시퀀스 `b'ABCDEFGHIJKLMNOPQRSTUVWXYZ'` 에 있는 바이트 값입니다.

**bytes.lower()**

**bytearray.lower()**
  모든 ASCII 대문자를 해당 소문자로 변환한 시퀀스의 복사본을 돌려줍니다.

  예를 들면:

  ```python
  >>> b'Hello World'.lower()
  b'hello world'
  ```

  ASCII 소문자는 시퀀스 `b'abcdefghijklmnopqrstuvwxyz'` 에 있는 바이트 값입니다. ASCII 대문자는, 시퀀스 `b'ABCDEFGHIJKLMNOPQRSTUVWXYZ'` 에 있는 바이트 값입니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.splitlines(*keepends=False*)**

**bytearray.splitlines(*keepends=False*)**
  ASCII 줄 경계에서 나눈 바이너리 시퀀스의 줄 리스트를 돌려줍니다. 이 메서드는 줄을 나누는데 [universal newlines](../glossary.md#term-universal-newlines) 접근법을 사용합니다. *keepends* 가 참으로 주어지지 않는 한 결과 리스트에 줄 바꿈은 포함되지 않습니다.

  예를 들면:

  ```python
  >>> b'ab c\n\nde fg\rkl\r\n'.splitlines()
  [b'ab c', b'', b'de fg', b'kl']
  >>> b'ab c\n\nde fg\rkl\r\n'.splitlines(keepends=True)
  [b'ab c\n', b'\n', b'de fg\r', b'kl\r\n']
  ```

  구분자 시퀀스 *sep* 이 주어졌을 때 [`split()`](#bytes.split "bytes.split") 와 달리, 이 메서드는 빈 시퀀스에 대해서 빈 리스트를 돌려주고, 마지막 줄 바꿈은 새 줄을 만들지 않습니다:

  ```python
  >>> b"".split(b'\n'), b"Two lines\n".split(b'\n')
  ([b''], [b'Two lines', b''])
  >>> b"".splitlines(), b"One line\n".splitlines()
  ([], [b'One line'])
  ```

**bytes.swapcase()**

**bytearray.swapcase()**
  모든 ASCII 소문자를 해당 대문자로, 그 반대도 마찬가지로 변환한 시퀀스의 복사본을 돌려줍니다.

  예를 들면:

  ```python
  >>> b'Hello World'.swapcase()
  b'hELLO wORLD'
  ```

  ASCII 소문자는 시퀀스 `b'abcdefghijklmnopqrstuvwxyz'` 에 있는 바이트 값입니다. ASCII 대문자는, 시퀀스 `b'ABCDEFGHIJKLMNOPQRSTUVWXYZ'` 에 있는 바이트 값입니다.

  [`str.swapcase()`](#str.swapcase "str.swapcase")와 달리, 바이너리 버전에서는 항상 `bin.swapcase().swapcase() == bin`이 성립합니다. 임의의 유니코드 코드 포인트에서는 일반적으로 참이 아니지만, ASCII에서 케이스 변환은 대칭적입니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.title()**

**bytearray.title()**
  단어가 ASCII 대문자로 시작하고 나머지 문자들은 소문자인 제목 케이스 버전의 바이너리 시퀀스를 돌려줍니다. 케이스 없는 바이트 값은 수정되지 않은 상태로 남습니다.

  예를 들면:

  ```python
  >>> b'Hello world'.title()
  b'Hello World'
  ```

  ASCII 소문자는 시퀀스 `b'abcdefghijklmnopqrstuvwxyz'` 에 있는 바이트 값입니다. ASCII 대문자는 시퀀스 `b'ABCDEFGHIJKLMNOPQRSTUVWXYZ'` 에 있는 바이트 값입니다. 다른 모든 바이트 값은 케이스가 없습니다.

  이 알고리즘은 단어를 글자들의 연속으로 보는 간단한 언어 독립적 정의를 사용합니다. 이 정의는 여러 상황에서 작동하지만, 축약과 소유의 아포스트로피가 단어 경계를 형성한다는 것을 의미하고, 이는 원하는 결과가 아닐 수도 있습니다:

  ```python
  >>> b"they're bill's friends from the UK".title()
  b"They'Re Bill'S Friends From The Uk"
  ```

  정규식을 사용하여 아포스트로피에 대한 해결 방법을 구성할 수 있습니다:

  ```python
  >>> import re
  >>> def titlecase(s):
  ...     return re.sub(rb"[A-Za-z]+('[A-Za-z]+)?",
  ...                   lambda mo: mo.group(0)[0:1].upper() +
  ...                              mo.group(0)[1:].lower(),
  ...                   s)
  ...
  >>> titlecase(b"they're bill's friends.")
  b"They're Bill's Friends."
  ```

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.upper()**

**bytearray.upper()**
  모든 ASCII 소문자를 해당 대문자로 변환한 시퀀스의 복사본을 돌려줍니다.

  예를 들면:

  ```python
  >>> b'Hello World'.upper()
  b'HELLO WORLD'
  ```

  ASCII 소문자는 시퀀스 `b'abcdefghijklmnopqrstuvwxyz'` 에 있는 바이트 값입니다. ASCII 대문자는, 시퀀스 `b'ABCDEFGHIJKLMNOPQRSTUVWXYZ'` 에 있는 바이트 값입니다.

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

**bytes.zfill(*width*, */*)**

**bytearray.zfill(*width*, */*)**
  길이가 *width* 인 시퀀스를 만들기 위해 ASCII `b'0'` 문자를 왼쪽에 채운 시퀀스의 복사본을 돌려줍니다. 선행 부호 접두어(`b'+'`/`b'-'`)는 부호 문자의 앞이 아니라 *뒤* 에 채우는 것으로 처리됩니다. [`bytes`](#bytes "bytes") 객체의 경우, *width* 가 `len(s)` 보다 작거나 같은 경우 원래 시퀀스를 돌려줍니다.

  예를 들면:

  ```python
  >>> b"42".zfill(5)
  b'00042'
  >>> b"-42".zfill(5)
  b'-0042'
  ```

  참고

  이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

### `printf` 스타일 바이너리 포매팅

참고

여기에 설명된 포맷 연산은 여러 가지 일반적인 오류를 (예를 들어 튜플과 딕셔너리를 올바르게 표시하지 못하는 것) 유발하는 다양한 문제점들이 있습니다. 인쇄될 값이 튜플 또는 딕셔너리일 경우 튜플로 감싸야 합니다.

바이트열 객체(`bytes`/`bytearray`)에는 하나의 고유한 내장 연산, `%` 연산자(모듈로)가 있습니다. 이를 바이트열 *포매팅*이나 *보간* 연산자라고도 합니다. `format % values`가 주어질 때(*format*은 바이트열 객체입니다), *format*의 `%` 변환 명세는 *values*의 0개 이상의 요소로 치환됩니다. 그 효과는 C 언어에서 `sprintf()` 함수를 사용하는 것과 비슷합니다.

*format* 이 하나의 인자를 요구하면, *values* 는 하나의 비 튜플 객체 일 수 있습니다. [[5]](#id16) 그렇지 않으면, *values* 는 format 바이너리 시퀀스 객체가 지정하는 항목의 수와 같은 튜플이거나 단일 매핑 객체 (예를 들어, 딕셔너리) 여야 합니다.

변환 명세는 두 개 이상의 문자를 포함하며 다음과 같은 구성 요소들을 포함하는데, 반드시 이 순서대로 나와야 합니다:

1. `'%'` 문자: 명세의 시작을 나타냅니다.
2. 매핑 키 (선택 사항): 괄호로 둘러싸인 문자들의 시퀀스로 구성됩니다 (예를 들어, `(somename)`).
3. 변환 플래그 (선택 사항): 일부 변환 유형의 결과에 영향을 줍니다.
4. 최소 필드 폭 (선택 사항): `'*'` (애스터리스크) 로 지정하면, 실제 폭은 *values* 튜플의 다음 요소에서 읽히고, 변환할 객체는 최소 필드 폭과 선택적 정밀도 뒤에 옵니다.
5. 정밀도 (선택 사항): `'.'` (점) 다음에 정밀도가 옵니다. `'*'` (애스터리스크) 로 지정하면, 실제 정밀도는 *values* 튜플의 다음 요소에서 읽히고, 변환할 값은 정밀도 뒤에 옵니다.
6. 길이 수정자 (선택 사항).
7. 변환 유형.

오른쪽 인자가 딕셔너리 (또는 다른 매핑 형) 인 경우, 바이너리 시퀀스 객체에 있는 변환 명세는 *반드시* `'%'` 문자 바로 뒤에 그 딕셔너리의 매핑 키를 괄호로 둘러싼 형태로 포함해야 합니다. 매핑 키는 포맷할 값을 매핑으로 부터 선택합니다. 예를 들어:

```python
>>> print(b'%(language)s has %(number)03d quote types.' %
...       {b'language': b"Python", b"number": 2})
b'Python has 002 quote types.'
```

이 경우 `*` 지정자를 사용할 수 없습니다 (순차적인 매개변수 목록이 필요하기 때문입니다).

변환 플래그 문자는 다음과 같습니다:

| 플래그 | 의미 |
| --- | --- |
| `'#'` | 값 변환에 “대체 형식” (아래에 정의되어있습니다) 을 사용합니다. |
| `'0'` | 변환은 숫자 값의 경우 0으로 채웁니다. |
| `'-'` | 변환된 값은 왼쪽으로 정렬됩니다 (둘 다 주어지면 `'0'` 변환보다 우선 합니다). |
| `' '` | (스페이스) 부호 있는 변환 때문에 만들어진 양수 앞에 빈칸을 남겨둡니다 (음수면 빈 문자열입니다). |
| `'+'` | 부호 문자 (`'+'` or `'-'`) 가 변환 앞에 놓입니다 (`' '` 플래그에 우선합니다). |

길이 수정자 (`h`, `l`, `L`) 를 제공할 수는 있지만, 파이썬에서 필요하지 않기 때문에 무시됩니다 – 예를 들어 `%ld` 는 `%d` 와 같습니다.

변환 유형은 다음과 같습니다:

| 변환 | 의미 | 노트 |
| --- | --- | --- |
| `'d'` | 부호 있는 정수 십진 표기. |  |
| `'i'` | 부호 있는 정수 십진 표기. |  |
| `'o'` | 부호 있는 8진수 값. | (1) |
| `'u'` | 쓸데없는 유형 – `'d'` 와 같습니다. | (8) |
| `'x'` | 부호 있는 16진수 (소문자). | (2) |
| `'X'` | 부호 있는 16진수 (대문자). | (2) |
| `'e'` | 부동 소수점 지수 형식 (소문자). | (3) |
| `'E'` | 부동 소수점 지수 형식 (대문자). | (3) |
| `'f'` | 부동 소수점 십진수 형식. | (3) |
| `'F'` | 부동 소수점 십진수 형식. | (3) |
| `'g'` | 부동 소수점 형식. 지수가 -4보다 작거나 정밀도 이상이면 소문자 지수 형식을, 그렇지 않으면 십진수 형식을 사용합니다. | (4) |
| `'G'` | 부동 소수점 형식. 지수가 -4보다 작거나 정밀도 이상이면 대문자 지수 형식을, 그렇지 않으면 십진수 형식을 사용합니다. | (4) |
| `'c'` | 단일 바이트 (정수 또는 길이 1인 바이너리 시퀀스를 허용합니다). |  |
| `'b'` | 바이트열 ([버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects)을 따르거나 [`__bytes__()`](../reference/datamodel.md#object.__bytes__ "object.__bytes__")가 있는 모든 객체). | (5) |
| `'s'` | `'s'` 는 `'b'` 의 별칭이고 파이썬 2/3에서만 사용되어야 합니다. | (6) |
| `'a'` | 바이트열 (`repr(obj).encode('ascii', 'backslashreplace')`를 사용하여 임의의 파이썬 객체를 변환합니다). | (5) |
| `'r'` | `'r'` 는 `'a'` 의 별칭이고 파이썬 2/3에서만 사용되어야 합니다. | (7) |
| `'%'` | 인자는 변환되지 않고, 결과에 `'%'` 문자가 표시됩니다. |  |

노트:

1. 대체 형식은 첫 번째 숫자 앞에 선행 8진수 지정자 (`'0o'`)를 삽입합니다.
2. 대체 형식은 첫 번째 숫자 앞에 선행 `'0x'` 또는 `'0X'` (`'x'` 나 `'X'` 유형 중 어느 것을 사용하느냐에 따라 달라집니다) 를 삽입합니다.
3. 대체 형식은 그 뒤에 숫자가 나오지 않더라도 항상 소수점을 포함합니다.

   정밀도는 소수점 이하 자릿수를 결정하며 기본값은 6입니다.
4. 대체 형식은 결과에 항상 소수점을 포함하고 뒤에 오는 0은 제거되지 않습니다.

   정밀도는 소수점 앞뒤의 유효 자릿수를 결정하며 기본값은 6입니다.
5. 정밀도가 `N` 이라면, 출력은 `N` 문자로 잘립니다.
6. `b'%s'` 는 폐지되었습니다. 하지만 3.x 시리즈에서는 제거되지 않습니다.
7. `b'%r'` 는 폐지되었습니다. 하지만 3.x 시리즈에서는 제거되지 않습니다.
8. [**PEP 237**](https://peps.python.org/pep-0237/)을 참조하세요.

참고

이 메서드의 바이트 배열 버전은 제자리에서 동작하지 *않습니다* - 변경되지 않는 경우조차 항상 새 객체를 만듭니다.

더 보기

[**PEP 461**](https://peps.python.org/pep-0461/) - bytes와 bytearray에 % 포매팅 추가

버전 3.5에 추가.

### 메모리 뷰

[`memoryview`](#memoryview "memoryview") 객체는 파이썬 코드가 [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects) 을 지원하는 객체의 내부 데이터에 복사 없이 접근할 수 있게 합니다.

**class memoryview(*object*)**
  *object*를 참조하는 [`memoryview`](#memoryview "memoryview")를 만듭니다. *object*는 버퍼 프로토콜을 지원해야 합니다. 버퍼 프로토콜을 지원하는 내장 객체에는 [`bytes`](#bytes "bytes")와 [`bytearray`](#bytearray "bytearray")가 있습니다.

  [`memoryview`](#memoryview "memoryview")에는 *요소*라는 개념이 있는데, 원래 *object*가 다루는 원자적 메모리 단위입니다. [`bytes`](#bytes "bytes")나 [`bytearray`](#bytearray "bytearray")와 같은 많은 단순한 형에서는 요소가 단일 바이트이지만, [`array.array`](../library/array.md#array.array "array.array")와 같은 다른 형은 요소가 더 클 수 있습니다.

  `memoryview`는 하부 데이터의 형에 대해 [제네릭](../library/typing.md#generics)입니다.

  `len(view)`는 뷰의 중첩된 리스트 표현인 [`tolist()`](#memoryview.tolist "memoryview.tolist")의 길이와 같습니다. `view.ndim == 1`이면, 이는 뷰에 있는 요소의 수와 같습니다.

  버전 3.12에서 변경: `view.ndim == 0`이면, 이제 `len(view)`는 1을 반환하는 대신 [`TypeError`](exceptions.md#TypeError "TypeError")를 발생시킵니다.

  [`itemsize`](#memoryview.itemsize "memoryview.itemsize") 어트리뷰트는 단일 요소의 바이트 수를 제공합니다.

  [`memoryview`](#memoryview "memoryview") 는 슬라이싱과 인덱싱을 지원하여 데이터를 노출합니다. 일차원 슬라이스는 서브 뷰를 만듭니다:

  ```python
  >>> v = memoryview(b'abcefg')
  >>> v[1]
  98
  >>> v[-1]
  103
  >>> v[1:4]
  <memory at 0x7f3ddc9f4350>
  >>> bytes(v[1:4])
  b'bce'
  ```

  [`format`](#memoryview.format "memoryview.format") 이 [`struct`](../library/struct.md#module-struct "struct: Interpret bytes as packed binary data.") 모듈의 네이티브 형식 지정자 중 하나인 경우, 정수 또는 정수의 튜플을 사용하는 인덱싱도 지원되며 올바른 형으로 하나의 요소를 돌려줍니다. 일차원 메모리 뷰는 정수 또는 하나의 정수를 갖는 튜플로 인덱싱 할 수 있습니다. 다차원 메모리 뷰는 정확히 *ndim* 개의 정수를 갖는 튜플로 인덱싱할 수 있습니다. 여기서 *ndim* 은 차원 수입니다. 영차원 메모리 뷰는 빈 튜플로 인덱싱할 수 있습니다.

  다음은 바이트가 아닌 형식의 예입니다:

  ```python
  >>> import array
  >>> a = array.array('l', [-11111111, 22222222, -33333333, 44444444])
  >>> m = memoryview(a)
  >>> m[0]
  -11111111
  >>> m[-1]
  44444444
  >>> m[::2].tolist()
  [-11111111, -33333333]
  ```

  하부 객체가 쓰기 가능하면, 메모리 뷰는 일차원 슬라이스 대입을 지원합니다. 크기 변경은 허용되지 않습니다:

  ```python
  >>> data = bytearray(b'abcefg')
  >>> v = memoryview(data)
  >>> v.readonly
  False
  >>> v[0] = ord(b'z')
  >>> data
  bytearray(b'zbcefg')
  >>> v[1:4] = b'123'
  >>> data
  bytearray(b'z123fg')
  >>> v[2:3] = b'spam'
  Traceback (most recent call last):
    File "<stdin>", line 1, in <module>
  ValueError: memoryview assignment: lvalue and rvalue have different structures
  >>> v[2:6] = b'spam'
  >>> data
  bytearray(b'z1spam')
  ```

  포맷이 ‘B’, ‘b’ 또는 ‘c’이고 [해시 가능한](../glossary.md#term-hashable) (읽기 전용) 형의 1차원 memoryview도 해시 가능합니다. 해시는 `hash(m) == hash(m.tobytes())`로 정의됩니다:

  ```python
  >>> v = memoryview(b'abcefg')
  >>> hash(v) == hash(b'abcefg')
  True
  >>> hash(v[2:4]) == hash(b'ce')
  True
  >>> hash(v[::-2]) == hash(b'abcefg'[::-2])
  True
  ```

  버전 3.3에서 변경: 이제 1차원 memoryview를 슬라이스할 수 있습니다. 포맷이 ‘B’, ‘b’ 또는 ‘c’인 1차원 memoryview는 이제 [해시 가능](../glossary.md#term-hashable)합니다.

  버전 3.4에서 변경: 이제 메모리 뷰는 자동으로 [`collections.abc.Sequence`](../library/collections.abc.md#collections.abc.Sequence "collections.abc.Sequence") 로 등록됩니다

  버전 3.5에서 변경: 이제 memoryview를 정수의 튜플로 인덱싱할 수 있습니다.

  버전 3.14에서 변경: 이제 memoryview는 [제네릭 형](../glossary.md#term-generic-type)입니다.

  [`memoryview`](#memoryview "memoryview") 는 몇 가지 메서드를 가지고 있습니다:

  **__eq__(*exporter*)**
    메모리 뷰와 [**PEP 3118**](https://peps.python.org/pep-3118/) 제공자(exporter)는 다음과 같은 조건을 만족할 때 같다고 비교됩니다: 모양이 동등하고 피연산자의 각 형식 코드가 [`struct`](../library/struct.md#module-struct "struct: Interpret bytes as packed binary data.") 문법을 사용하여 해석될 때 모든 해당 값이 같다.

    현재 [`tolist()`](#memoryview.tolist "memoryview.tolist") 가 지원하는 [`struct`](../library/struct.md#module-struct "struct: Interpret bytes as packed binary data.") 형식 문자열의 부분 집합의 경우, `v.tolist() == w.tolist()` 면 `v` 와 `w` 는 같습니다:

    ```python
    >>> import array
    >>> a = array.array('I', [1, 2, 3, 4, 5])
    >>> b = array.array('d', [1.0, 2.0, 3.0, 4.0, 5.0])
    >>> c = array.array('b', [5, 3, 1])
    >>> x = memoryview(a)
    >>> y = memoryview(b)
    >>> x == a == y == b
    True
    >>> x.tolist() == a.tolist() == y.tolist() == b.tolist()
    True
    >>> z = y[::-2]
    >>> z == c
    True
    >>> z.tolist() == c.tolist()
    True
    ```

    형식 문자열이 [`struct`](../library/struct.md#module-struct "struct: Interpret bytes as packed binary data.") 모듈에서 지원되지 않으면 객체는 항상 같지 않다고 비교됩니다 (형식 문자열과 버퍼 내용이 같더라도 그렇습니다):

    ```python
    >>> from ctypes import BigEndianStructure, c_long
    >>> class BEPoint(BigEndianStructure):
    ...     _fields_ = [("x", c_long), ("y", c_long)]
    ...
    >>> point = BEPoint(100, 200)
    >>> a = memoryview(point)
    >>> b = memoryview(point)
    >>> a == point
    False
    >>> a == b
    False
    ```

    부동 소수점 수와 마찬가지로, memoryview 객체에서 `v is w`는 `v == w`를 의미하지 *않습니다*.

    버전 3.3에서 변경: 이전 버전에서는 항목 형식과 논리 배열 구조를 무시하고 원시 메모리를 비교했습니다.

  **tobytes(*order='C'*)**
    버퍼의 데이터를 바이트열로 돌려줍니다. 이는 메모리 뷰에 [`bytes`](#bytes "bytes") 생성자를 호출하는 것과 동등합니다.

    ```python
    >>> m = memoryview(b"abc")
    >>> m.tobytes()
    b'abc'
    >>> bytes(m)
    b'abc'
    ```

    불연속 배열의 경우 결과는 모든 요소를 바이트로 변환하여 평평한 리스트로 만든 것과 같습니다. [`tobytes()`](#memoryview.tobytes "memoryview.tobytes") 는 [`struct`](../library/struct.md#module-struct "struct: Interpret bytes as packed binary data.") 모듈 문법에 없는 것을 포함하여 모든 형식 문자열을 지원합니다.

    버전 3.8에 추가: *order*는 {‘C’, ‘F’, ‘A’} 일 수 있습니다. *order*가 ‘C’ 나 ‘F’ 이면, 원래 배열의 데이터가 C 나 포트란 순서로 변환됩니다. 연속 뷰의 경우, ‘A’ 는 물리적 메모리의 정확한 사본을 반환합니다. 특히, 메모리 내 포트란 순서가 보존됩니다. 연속적이지 않은 뷰의 경우, 데이터는 먼저 C로 변환됩니다. *order=None*은 *order=’C’*와 같습니다.

  **hex(*, *bytes_per_sep=1*)**

  **hex(*sep*, *bytes_per_sep=1*)**
    버퍼 내의 각 바이트를 두 개의 16진수로 표현한 문자열 객체를 돌려줍니다.

    ```python
    >>> m = memoryview(b"abc")
    >>> m.hex()
    '616263'
    ```

    버전 3.5에 추가.

    버전 3.8에서 변경: [`bytes.hex()`](#bytes.hex "bytes.hex")와 비슷하게, 이제 [`memoryview.hex()`](#memoryview.hex "memoryview.hex")는 16진수 출력의 바이트 사이에 구분 기호를 삽입하기 위해 선택적 *sep*과 *bytes_per_sep* 매개 변수를 지원합니다.

  **tolist()**
    버퍼 내의 데이터를 요소들의 리스트로 돌려줍니다.

    ```python
    >>> memoryview(b'abc').tolist()
    [97, 98, 99]
    >>> import array
    >>> a = array.array('d', [1.1, 2.2, 3.3])
    >>> m = memoryview(a)
    >>> m.tolist()
    [1.1, 2.2, 3.3]
    ```

    버전 3.3에서 변경: [`tolist()`](#memoryview.tolist "memoryview.tolist") 는 이제 [`struct`](../library/struct.md#module-struct "struct: Interpret bytes as packed binary data.") 모듈 문법의 모든 단일 문자 네이티브 형식과 다차원 표현을 지원합니다.

  **toreadonly()**
    메모리 뷰 객체의 읽기 전용 버전을 반환합니다. 원래 메모리 뷰 객체는 변경되지 않습니다.

    ```python
    >>> m = memoryview(bytearray(b'abc'))
    >>> mm = m.toreadonly()
    >>> mm.tolist()
    [97, 98, 99]
    >>> mm[0] = 42
    Traceback (most recent call last):
      File "<stdin>", line 1, in <module>
    TypeError: cannot modify read-only memory
    >>> m[0] = 43
    >>> mm.tolist()
    [43, 98, 99]
    ```

    버전 3.8에 추가.

  **release()**
    메모리 뷰 객체에 의해 노출된 하부 버퍼를 해제합니다. 많은 객체는 뷰가 그 객체에 연결될 때 특별한 조처를 합니다 (예를 들어, [`bytearray`](#bytearray "bytearray") 는 일시적으로 크기 조절을 금지합니다); 따라서, release()를 호출하면 가능한 한 빨리 이 제한 사항을 제거하고 붙잡힌 자원을 해제할 수 있습니다.

    이 메서드가 호출된 후에는, 뷰에 대한 모든 추가 연산은 [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다 (여러 번 호출될 수 있는 [`release()`](#memoryview.release "memoryview.release") 자체는 예외입니다):

    ```python
    >>> m = memoryview(b'abc')
    >>> m.release()
    >>> m[0]
    Traceback (most recent call last):
      File "<stdin>", line 1, in <module>
    ValueError: operation forbidden on released memoryview object
    ```

    `with` 문을 사용한 컨텍스트 관리 프로토콜은 비슷한 효과를 낼 수 있습니다:

    ```python
    >>> with memoryview(b'abc') as m:
    ...     m[0]
    ...
    97
    >>> m[0]
    Traceback (most recent call last):
      File "<stdin>", line 1, in <module>
    ValueError: operation forbidden on released memoryview object
    ```

    버전 3.2에 추가.

  **cast(*format*, */*)**

  **cast(*format*, *shape*, */*)**
    메모리 뷰를 새로운 형식이나 모양으로 캐스팅합니다. *shape* 의 기본값은 `[byte_length//new_itemsize]` 인데, 결과 뷰가 일차원이 된다는 의미입니다. 반환 값은 새로운 메모리 뷰이지만 버퍼 자체는 복사되지 않습니다. 지원되는 캐스팅은 1D -> C-[연속](../glossary.md#term-contiguous) 과 C-연속 -> 1D입니다.

    대상 포맷은 [`struct`](../library/struct.md#module-struct "struct: Interpret bytes as packed binary data.") 문법의 단일 요소 네이티브 포맷으로 제한됩니다. 포맷 중 하나는 바이트 포맷(‘B’, ‘b’ 또는 ‘c’)이어야 합니다. 결과의 바이트 길이는 원래 길이와 같아야 합니다. 모든 바이트 길이는 운영 체제에 따라 달라질 수 있음에 유의하십시오.

    1D/long 을 1D/unsigned bytes 로 캐스트:

    ```python
    >>> import array
    >>> a = array.array('l', [1,2,3])
    >>> x = memoryview(a)
    >>> x.format
    'l'
    >>> x.itemsize
    8
    >>> len(x)
    3
    >>> x.nbytes
    24
    >>> y = x.cast('B')
    >>> y.format
    'B'
    >>> y.itemsize
    1
    >>> len(y)
    24
    >>> y.nbytes
    24
    ```

    1D/unsigned bytes 를 1D/char 로 캐스트:

    ```python
    >>> b = bytearray(b'zyz')
    >>> x = memoryview(b)
    >>> x[0] = b'a'
    Traceback (most recent call last):
      ...
    TypeError: memoryview: invalid type for format 'B'
    >>> y = x.cast('c')
    >>> y[0] = b'a'
    >>> b
    bytearray(b'ayz')
    ```

    1D/bytes 를 3D/ints 로 캐스트 한 후 다시 1D/signed char 로 캐스트:

    ```python
    >>> import struct
    >>> buf = struct.pack("i"*12, *list(range(12)))
    >>> x = memoryview(buf)
    >>> y = x.cast('i', shape=[2,2,3])
    >>> y.tolist()
    [[[0, 1, 2], [3, 4, 5]], [[6, 7, 8], [9, 10, 11]]]
    >>> y.format
    'i'
    >>> y.itemsize
    4
    >>> len(y)
    2
    >>> y.nbytes
    48
    >>> z = y.cast('b')
    >>> z.format
    'b'
    >>> z.itemsize
    1
    >>> len(z)
    48
    >>> z.nbytes
    48
    ```

    1D/unsigned long 을 2D/unsigned long 으로 캐스트:

    ```python
    >>> buf = struct.pack("L"*6, *list(range(6)))
    >>> x = memoryview(buf)
    >>> y = x.cast('L', shape=[2,3])
    >>> len(y)
    2
    >>> y.nbytes
    48
    >>> y.tolist()
    [[0, 1, 2], [3, 4, 5]]
    ```

    버전 3.3에 추가.

    버전 3.5에서 변경: 바이트 형식으로 변환할 때 소스 형식이 더는 제한되지 않습니다.

  **count(*value*, */*)**
    *value*가 나타나는 횟수를 셉니다.

    버전 3.14에 추가.

  **index(*value*, *start=0*, *stop=sys.maxsize*, */*)**
    (인덱스 *start* 이후 그리고 인덱스 *stop* 이전에) *value*가 처음 나타나는 인덱스를 반환합니다.

    *value*를 찾을 수 없으면 [`ValueError`](exceptions.md#ValueError "ValueError")를 발생시킵니다.

    버전 3.14에 추가.

  몇 가지 읽기 전용 어트리뷰트도 사용할 수 있습니다:

  **obj**
    메모리 뷰의 하부 객체:

    ```python
    >>> b  = bytearray(b'xyz')
    >>> m = memoryview(b)
    >>> m.obj is b
    True
    ```

    버전 3.3에 추가.

  **nbytes**
    `nbytes == product(shape) * itemsize == len(m.tobytes())`. 배열이 연속적일 때 차지하게 될 바이트 수입니다. 꼭 `len(m)`과 같을 필요는 없습니다:

    ```python
    >>> import array
    >>> a = array.array('i', [1,2,3,4,5])
    >>> m = memoryview(a)
    >>> len(m)
    5
    >>> m.nbytes
    20
    >>> y = m[::2]
    >>> len(y)
    3
    >>> y.nbytes
    12
    >>> len(y.tobytes())
    12
    ```

    다차원 배열:

    ```python
    >>> import struct
    >>> buf = struct.pack("d"*12, *[1.5*x for x in range(12)])
    >>> x = memoryview(buf)
    >>> y = x.cast('d', shape=[3,4])
    >>> y.tolist()
    [[0.0, 1.5, 3.0, 4.5], [6.0, 7.5, 9.0, 10.5], [12.0, 13.5, 15.0, 16.5]]
    >>> len(y)
    3
    >>> y.nbytes
    96
    ```

    버전 3.3에 추가.

  **readonly**
    메모리가 읽기 전용인지 여부를 나타내는 논리값.

  **format**
    뷰의 각 요소에 대한 형식([`struct`](../library/struct.md#module-struct "struct: Interpret bytes as packed binary data.") 모듈 스타일)을 포함하는 문자열입니다. 메모리 뷰는 제공자로부터 임의의 형식 문자열로 만들어질 수 있지만, 일부 메서드(예, [`tolist()`](#memoryview.tolist "memoryview.tolist"))는 원시 네이티브 단일 요소 형식으로 제한됩니다.

    버전 3.3에서 변경: `'B'` 형식은 이제 struct 모듈 문법에 따라 처리됩니다. 이것은 `memoryview(b'abc')[0] == b'abc'[0] == 97` 이 됨을 의미합니다.

  **itemsize**
    메모리 뷰 각 요소의 크기 (바이트):

    ```python
    >>> import array, struct
    >>> m = memoryview(array.array('H', [32000, 32001, 32002]))
    >>> m.itemsize
    2
    >>> m[0]
    32000
    >>> struct.calcsize('H') == m.itemsize
    True
    ```

  **ndim**
    메모리가 나타내는 다차원 배열의 차원 수를 나타내는 정수.

  **shape**
    N-차원 배열로서의 메모리의 모양을 가리키는, 길이 [`ndim`](#memoryview.ndim "memoryview.ndim") 인 정수의 튜플입니다.

    버전 3.3에서 변경: ndim = 0 일 때 `None` 대신 빈 튜플을 제공합니다.

  **strides**
    배열의 각 차원에 대해 각 요소를 참조하는데 필요한 바이트 수를 제공하는, 길이 [`ndim`](#memoryview.ndim "memoryview.ndim") 인 정수의 튜플입니다.

    버전 3.3에서 변경: ndim = 0 일 때 `None` 대신 빈 튜플을 제공합니다.

  **suboffsets**
    PIL 스타일 배열에 내부적으로 사용됩니다. 값은 정보 제공용입니다.

  **c_contiguous**
    메모리가 C-[연속](../glossary.md#term-contiguous) 인지를 나타내는 논리값.

    버전 3.3에 추가.

  **f_contiguous**
    메모리가 포트란 [연속](../glossary.md#term-contiguous) 인지를 나타내는 논리값.

    버전 3.3에 추가.

  **contiguous**
    메모리가 [연속](../glossary.md#term-contiguous) 인지를 나타내는 논리값.

    버전 3.3에 추가.

[자유 스레드 빌드](../glossary.md#term-free-threaded-build)에서 [`memoryview`](#memoryview "memoryview") 객체의 스레드 안전에 대한 정보는 [memoryview 객체의 스레드 안전](threadsafety.md#thread-safety-memoryview)를 참조하세요.

## 집합 형 — [`set`](#set "set"), [`frozenset`](#frozenset "frozenset")

*집합* 객체는 서로 다른 [해시 가능](../glossary.md#term-hashable) 객체의 순서 없는 컬렉션입니다. 일반적인 용도는 멤버십 검사, 시퀀스에서 중복 제거하기, 교집합, 합집합, 차집합, 대칭 차집합과 같은 수학 연산을 계산하는 것입니다. (다른 컨테이너들은 내장 [`dict`](#dict "dict"), [`list`](#list "list"), [`tuple`](#tuple "tuple") 클래스와 [`collections`](../library/collections.md#module-collections "collections: Container datatypes") 모듈을 참조하세요.) 여러 집합 연산의 비용은 [내장형에 대한 연산의 시간 복잡도](time-complexity.md#time-complexity)를 참조하세요.

다른 컬렉션과 마찬가지로, 집합은 `x in set`, `len(set)`, `for x in set` 을 지원합니다. 순서가 없는 컬렉션이므로, 집합은 원소의 위치나 삽입 순서를 기록하지 않습니다. 따라서 집합은 인덱싱, 슬라이싱 또는 기타 시퀀스와 유사한 동작을 지원하지 않습니다.

현재 두 가지 내장 집합 형인 [`set`](#set "set")과 [`frozenset`](#frozenset "frozenset")이 있습니다. `set` 형은 가변입니다. 즉, [`add()`](#set.add "set.add")나 [`remove()`](#set.remove "set.remove")와 같은 메서드를 사용하여 내용을 변경할 수 있습니다. 가변이기 때문에, 해시값이 없으며 딕셔너리 키나 다른 집합의 요소로 사용할 수 없습니다. `frozenset` 형은 불변이고 [해시 가능](../glossary.md#term-hashable)합니다. 즉, 만들어진 후에는 내용을 바꿀 수 없습니다. 따라서 딕셔너리 키나 다른 집합의 요소로 사용할 수 있습니다.

비어 있지 않은 set은 (frozenset 은 아닙니다) [`set`](#set "set") 생성자뿐만 아니라 중괄호 안에 쉼표로 구분된 원소 목록을 넣어서 만들 수 있습니다, 예를 들어: `{'jack', 'sjoerd'}`.

두 클래스의 생성자는 같게 작동합니다:

**class set(*iterable=()*, */*)**

**class frozenset(*iterable=()*, */*)**
  *iterable* 에서 요소를 취하는 새 set 또는 frozenset 객체를 돌려줍니다. 집합의 원소는 반드시 [해시 가능](../glossary.md#term-hashable) 해야 합니다. 집합의 집합을 표현하려면, 포함되는 집합은 반드시 [`frozenset`](#frozenset "frozenset") 객체여야 합니다. *iterable* 을 지정하지 않으면 새 빈 집합을 돌려줍니다.

집합은 여러 가지 방법으로 만들 수 있습니다:

- 중괄호 안에 쉼표로 구분된 요소 나열하기: `{'jack', 'sjoerd'}`
- 집합 컴프리헨션 사용하기: `{c for c in 'abracadabra' if c not in 'abc'}`
- 형 생성자 사용하기: `set()`, `set('foobar')`, `set(['a', 'b', 'foo'])`

[`set`](#set "set")과 [`frozenset`](#frozenset "frozenset") 의 인스턴스는 다음과 같은 연산을 제공합니다:

**len(s)**
  집합 *s* 의 원소 수(*s* 의 크기)를 돌려줍니다.

**x in s**
  *s* 에 대해 *x* 의 멤버십을 검사합니다.

**x not in s**
  *s* 에 대해 *x* 의 비 멤버십을 검사합니다.

**frozenset.isdisjoint(*other*, */*)**

**set.isdisjoint(*other*, */*)**
  집합이 *other* 와 공통 원소를 갖지 않는 경우 `True` 을 돌려줍니다. 집합은 교집합이 공집합일 때, 그리고 그때만 서로소(disjoint)라고 합니다.

**frozenset.issubset(*other*, */*)**

**set.issubset(*other*, */*)**

**set <= other**
  집합의 모든 원소가 *other* 에 포함되는지 검사합니다.

**set < other**
  집합이 *other* 의 진부분집합인지 검사합니다, 즉, `set <= other and set != other`.

**frozenset.issuperset(*other*, */*)**

**set.issuperset(*other*, */*)**

**set >= other**
  *other* 의 모든 원소가 집합에 포함되는지 검사합니다.

**set > other**
  집합이 *other* 의 진상위집합인지 검사합니다, 즉, `set >= other and set != other`.

**frozenset.union(others*)**

**set.union(others*)**

**set | other | ...**
  집합과 모든 others에 있는 원소들로 구성된 새 집합을 돌려줍니다.

**frozenset.intersection(others*)**

**set.intersection(others*)**

**set & other & ...**
  집합과 모든 others의 공통 원소들로 구성된 새 집합을 돌려줍니다.

**frozenset.difference(others*)**

**set.difference(others*)**

**set - other - ...**
  집합에는 포함되었으나 others에는 포함되지 않은 원소들로 구성된 새 집합을 돌려줍니다.

**frozenset.symmetric_difference(*other*, */*)**

**set.symmetric_difference(*other*, */*)**

**set ^ other**
  집합이나 other에 포함되어 있으나 둘 모두에 포함되지는 않은 원소들로 구성된 새 집합을 돌려줍니다.

**frozenset.copy()**

**set.copy()**
  집합의 얕은 복사본을 돌려줍니다.

[`union()`](#frozenset.union "frozenset.union"), [`intersection()`](#frozenset.intersection "frozenset.intersection"), [`difference()`](#frozenset.difference "frozenset.difference"), [`symmetric_difference()`](#frozenset.symmetric_difference "frozenset.symmetric_difference"), [`issubset()`](#frozenset.issubset "frozenset.issubset"), [`issuperset()`](#frozenset.issuperset "frozenset.issuperset") 메서드의 비 연산자 버전은 임의의 이터러블을 인자로 받아들입니다. 이와는 대조적으로, 연산자를 기반으로 하는 대응 연산들은 인자가 집합이어야 합니다. 이것은 `set('abc') & 'cbs'`와 같은 에러가 발생하기 쉬운 구성을 배제하고 더 읽기 쉬운 `set('abc').intersection('cbs')`를 선호하도록 만듭니다.

[`set`](#set "set")과 [`frozenset`](#frozenset "frozenset") 모두 집합 간의 비교를 지원합니다. 두 집합은 각 집합의 모든 원소가 다른 집합에 포함되어있는 경우에만 같습니다 (서로 다른 집합의 부분집합입니다). 집합이 다른 집합의 진부분집합(부분집합이지만 같지는 않은 경우)일 때만 첫 번째 집합이 두 번째 집합보다 작습니다. 집합이 다른 집합의 진상위집합(상위집합이지만 같지는 않은 경우)일 때만 첫 번째 집합이 두 번째 집합보다 큽니다.

[`set`](#set "set") 의 인스턴스는 그 원소를 기반으로 [`frozenset`](#frozenset "frozenset") 의 인스턴스와 비교됩니다. 예를 들어, `set('abc') == frozenset('abc')` 는 `True` 를 돌려주고 `set('abc') in set([frozenset('abc')])` 도 마찬가지입니다.

부분 집합 및 동등 비교는 전 순서(total ordering) 함수로 일반화되지 않습니다. 예를 들어, 비어 있지 않은 두 개의 서로소인 집합은 같지 않고 서로의 부분 집합이 아닙니다, 그래서 다음은 *모두* `False` 를 돌려줍니다: `a<b`, `a==b`, `a>b`.

집합은 부분 순서(부분 집합 관계)만 정의하기 때문에, 집합의 리스트에 대한 [`list.sort()`](#list.sort "list.sort") 메서드의 결과는 정의되지 않습니다.

딕셔너리 키처럼, 집합의 원소는 반드시 [해시 가능](../glossary.md#term-hashable) 해야 합니다.

[`set`](#set "set") 인스턴스와 [`frozenset`](#frozenset "frozenset") 을 혼합 한 이항 연산은 첫 번째 피연산자의 형을 돌려줍니다. 예를 들어: `frozenset('ab') | set('bc')` 는 `frozenset` 의 인스턴스를 돌려줍니다.

다음 표는 [`frozenset`](#frozenset "frozenset") 의 불변 인스턴스에는 적용되지 않고 [`set`](#set "set") 에서만 사용할 수 있는 연산들을 나열합니다:

**set.update(others*)**

**set |= other | ...**
  집합을 갱신해서, 모든 others의 원소들을 더합니다.

**set.intersection_update(others*)**

**set &= other & ...**
  집합을 갱신해서, 그 집합과 others에 공통으로 포함된 원소들만 남깁니다.

**set.difference_update(others*)**

**set -= other | ...**
  집합을 갱신해서, others에 있는 원소들을 제거합니다.

**set.symmetric_difference_update(*other*, */*)**

**set ^= other**
  집합을 갱신해서, 두 집합의 어느 한 곳에만 포함된 원소들만 남깁니다.

**set.add(*elem*, */*)**
  원소 *elem* 을 집합에 추가합니다.

**set.remove(*elem*, */*)**
  원소 *elem* 을 집합에서 제거합니다. *elem* 가 집합에 포함되어 있지 않으면 [`KeyError`](exceptions.md#KeyError "KeyError") 를 일으킵니다.

**set.discard(*elem*, */*)**
  원소 *elem* 이 집합에 포함되어 있으면 제거합니다.

**set.pop()**
  집합으로부터 임의의 원소를 제거해 돌려줍니다. 집합이 비어있는 경우 [`KeyError`](exceptions.md#KeyError "KeyError") 를 일으킵니다.

**set.clear()**
  집합의 모든 원소를 제거합니다.

[`update()`](#set.update "set.update"), [`intersection_update()`](#set.intersection_update "set.intersection_update"), [`difference_update()`](#set.difference_update "set.difference_update"), [`symmetric_difference_update()`](#set.symmetric_difference_update "set.symmetric_difference_update") 메서드의 비 연산자 버전은 임의의 이터러블을 인자로 받아들입니다.

[`__contains__()`](../reference/datamodel.md#object.__contains__ "object.__contains__"), [`remove()`](#set.remove "set.remove"), [`discard()`](#set.discard "set.discard") 메서드의 *elem* 인자는 집합일 수 있습니다. 이 경우, 동등한 frozenset을 검색합니다.

집합과 frozenset은 요소의 형에 대해 [제네릭](../library/typing.md#generics)입니다.

더 보기

[`set`](#set "set") 객체의 스레드 안전 보장에 대한 자세한 정보는 [집합 객체의 스레드 안전](threadsafety.md#thread-safety-set)를 참조하세요.

## 매핑 형: `dict`, `frozendict`

[매핑](../glossary.md#term-mapping) 객체는 [해시 가능](../glossary.md#term-hashable) 값을 임의의 객체에 매핑합니다. 현재 두 가지 표준 매핑 형인 *딕셔너리*와 [`frozendict`](#frozendict "frozendict")가 있습니다. (다른 컨테이너들은 내장 [`list`](#list "list"), [`set`](#set "set"), [`tuple`](#tuple "tuple") 클래스와 [`collections`](../library/collections.md#module-collections "collections: Container datatypes") 모듈을 참조하세요.) 여러 딕셔너리 연산의 비용은 [내장형에 대한 연산의 시간 복잡도](time-complexity.md#time-complexity)를 참조하세요.

딕셔너리의 키는 *거의* 임의의 값입니다. [해시 가능](../glossary.md#term-hashable)하지 않은 값들, 즉 리스트, 딕셔너리 또는 다른 가변형(객체 아이덴티티가 아니라 값으로 비교됩니다)을 포함하는 값들은 키로 사용할 수 없습니다. 같다고 비교되는 값들(가령 `1`, `1.0`, `True`)은 같은 딕셔너리 항목을 인덱싱하는 데 서로 바꿔 사용할 수 있습니다.

**class dict(*kwargs*)**

**class dict(*mapping*, */*, *kwargs*)**

**class dict(*iterable*, */*, *kwargs*)**
  선택적 위치 인자와 (비어있을 수 있는) 키워드 인자들의 집합으로부터 초기화된 새 딕셔너리를 돌려줍니다.

  딕셔너리는 여러 가지 방법으로 만들 수 있습니다:

  - 중괄호 안에 쉼표로 구분된 `key: value` 쌍을 나열하기: `{'jack': 4098, 'sjoerd': 4127}` 또는 `{4098: 'jack', 4127: 'sjoerd'}`
  - 딕셔너리 컴프리헨션을 사용합니다: `{x: x ** 2 for x in range(10)}`
  - 형 생성자 사용하기: `dict()`, `dict([('foo', 100), ('bar', 200)])`, `dict(foo=100, bar=200)`

  위치 인자가 주어지지 않으면, 빈 딕셔너리가 만들어집니다. 위치 인자가 주어지고 `keys()` 메서드를 정의하면, 그 메서드가 반환한 각 키로 인자의 [`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__")을 호출하여 딕셔너리를 만듭니다. 그렇지 않으면, 위치 인자는 [이터러블](../glossary.md#term-iterable) 객체여야 합니다. 이터러블의 각 항목은 그 자체로 정확히 두 개의 요소가 있는 이터러블이어야 합니다. 각 항목의 첫 번째 요소는 새 딕셔너리의 키가 되고, 두 번째 요소는 해당하는 값이 됩니다. 키가 두 번 이상 나타나면, 그 키의 마지막 값이 새 딕셔너리의 해당하는 값이 됩니다.

  키워드 인자가 제공되면, 키워드 인자와 해당 값이 위치 인자로부터 만들어진 딕셔너리에 추가됩니다. 추가되는 키가 이미 존재하면, 키워드 인자에서 온 값이 위치 인자에게서 온 값을 대체합니다.

  딕셔너리는 (순서와 관계없이) 같은 `(key, value)` 쌍들을 가질 때, 그리고 오직 그때만 같다고 비교됩니다. 순서 비교(‘<’, ‘<=’, ‘>=’, ‘>’)는 [`TypeError`](exceptions.md#TypeError "TypeError")를 발생시킵니다. 딕셔너리 생성과 같음을 보여주기 위해, 다음 예제들은 모두 `{"one": 1, "two": 2, "three": 3}`과 같은 딕셔너리를 반환합니다:

  ```python
  >>> a = dict(one=1, two=2, three=3)
  >>> b = {'one': 1, 'two': 2, 'three': 3}
  >>> c = dict(zip(['one', 'two', 'three'], [1, 2, 3]))
  >>> d = dict([('two', 2), ('one', 1), ('three', 3)])
  >>> e = dict({'three': 3, 'one': 1, 'two': 2})
  >>> f = dict({'one': 1, 'three': 3}, two=2)
  >>> a == b == c == d == e == f
  True
  ```

  첫 번째 예제에서와같이 키워드 인자는 유효한 파이썬 식별자인 키에 대해서만 작동합니다. 그 외의 경우는 모든 유효한 키를 사용할 수 있습니다.

  딕셔너리는 삽입 순서를 유지합니다. 키를 갱신해도 순서에는 영향을 미치지 않습니다. 삭제 후에 추가된 키는 끝에 삽입됩니다.:

  ```python
  >>> d = {"one": 1, "two": 2, "three": 3, "four": 4}
  >>> d
  {'one': 1, 'two': 2, 'three': 3, 'four': 4}
  >>> list(d)
  ['one', 'two', 'three', 'four']
  >>> list(d.values())
  [1, 2, 3, 4]
  >>> d["one"] = 42
  >>> d
  {'one': 42, 'two': 2, 'three': 3, 'four': 4}
  >>> del d["two"]
  >>> d["two"] = None
  >>> d
  {'one': 42, 'three': 3, 'four': 4, 'two': None}
  ```

  버전 3.7에서 변경: 딕셔너리 순서는 삽입 순서임이 보장됩니다. 이 동작은 3.6부터 CPython의 구현 세부 사항입니다.

  딕셔너리는 두 형에 대해 [제네릭](../library/typing.md#generics)이며, 각각 딕셔너리의 키의 형과 값의 형을 나타냅니다.

  이것들은 딕셔너리가 지원하는 연산들입니다 (그러므로, 사용자 정의 매핑 형도 지원해야 합니다):

  **list(d)**
    딕셔너리 *d* 에 사용된 모든 키의 리스트를 돌려줍니다.

  **len(d)**
    딕셔너리 *d* 에 있는 항목의 수를 돌려줍니다.

  **d[key]**
    키 *key* 인 *d* 의 항목을 돌려줍니다. *key* 가 매핑에 없는 경우 [`KeyError`](exceptions.md#KeyError "KeyError") 를 일으킵니다.

    dict의 서브 클래스가 메서드 [`__missing__()`](../reference/datamodel.md#object.__missing__ "object.__missing__")을 정의하고 *key*가 없으면, `d[key]` 연산은 키 *key*를 인자로 하여 그 메서드를 호출합니다. 그런 다음 `d[key]` 연산은 `__missing__(key)` 호출이 반환하거나 발생시키는 것을 그대로 반환하거나 발생시킵니다. 다른 연산이나 메서드는 `__missing__()`을 호출하지 않습니다. `__missing__()`이 정의되지 않았으면, [`KeyError`](exceptions.md#KeyError "KeyError")가 발생합니다. `__missing__()`은 메서드여야 하며, 인스턴스 변수일 수 없습니다:

    ```python
    >>> class Counter(dict):
    ...     def __missing__(self, key):
    ...         return 0
    ...
    >>> c = Counter()
    >>> c['red']
    0
    >>> c['red'] += 1
    >>> c['red']
    1
    ```

    위의 예는 [`collections.Counter`](../library/collections.md#collections.Counter "collections.Counter") 구현의 일부를 보여줍니다. [`collections.defaultdict`](../library/collections.md#collections.defaultdict "collections.defaultdict")는 다른 `__missing__()` 메서드를 사용합니다.

  **d[key] = value**
    `d[key]` 를 *value* 로 설정합니다.

  **del d[key]**
    *d* 에서 `d[key]` 를 제거합니다. *key* 가 매핑에 없는 경우 [`KeyError`](exceptions.md#KeyError "KeyError") 를 일으킵니다.

  **key in d**
    *d* 에 키 *key* 가 있으면 `True` 를, 그렇지 않으면 `False` 를 돌려줍니다.

  **key not in d**
    `not key in d` 와 동등합니다.

  **iter(d)**
    딕셔너리의 키에 대한 이터레이터를 돌려줍니다. 이것은 `iter(d.keys())` 의 단축입니다.

  **clear()**
    딕셔너리에서 모든 항목을 제거합니다.

  **copy()**
    딕셔너리의 얕은 복사본을 돌려줍니다.

  **classmethod fromkeys(*iterable*, *value=None*, */*)**
    *iterable* 이 제공하는 값들을 키로 사용하고 모든 값을 *value* 로 설정한 새 딕셔러리를 돌려줍니다.

    [`fromkeys()`](#dict.fromkeys "dict.fromkeys") 는 새로운 딕셔너리를 돌려주는 클래스 메서드입니다. *value* 의 기본값은 `None` 입니다. 모든 값이 단일 인스턴스를 참조하므로, *value*가 빈 목록과 같은 가변 객체가 되는 것은 일반적으로 의미가 없습니다. 별개의 값을 얻으려면, 대신 [딕셔너리 컴프리헨션](../reference/expressions.md#dict)을 사용하십시오.

  **get(*key*, *default=None*, */*)**
    *key* 가 딕셔너리에 있는 경우 *key* 에 대응하는 값을 돌려주고, 그렇지 않으면 *default* 를 돌려줍니다. *default* 가 주어지지 않으면 기본값 `None` 이 사용됩니다. 그래서 이 메서드는 절대로 [`KeyError`](exceptions.md#KeyError "KeyError") 를 일으키지 않습니다.

  **items()**
    딕셔너리 항목들(`(key, value)` 쌍들)의 새 뷰를 돌려줍니다. [뷰 객체의 설명서](#dict-views) 을 참조하세요.

  **keys()**
    딕셔너리 키들의 새 뷰를 돌려줍니다. [뷰 객체의 설명서](#dict-views) 을 참조하세요.

  **pop(*key*, */*)**

  **pop(*key*, *default*, */*)**
    *key* 가 딕셔너리에 있으면 제거하고 그 값을 돌려줍니다. 그렇지 않으면 *default* 를 돌려줍니다. *default* 가 주어지지 않고 *key* 가 딕셔너리에 없으면 [`KeyError`](exceptions.md#KeyError "KeyError") 를 일으킵니다.

  **popitem()**
    딕셔너리에서 `(key, value)` 쌍을 제거하고 돌려줍니다. 쌍은 LIFO 순서로 반환됩니다.

    [`popitem()`](#dict.popitem "dict.popitem") 은 집합 알고리즘에서 종종 사용되듯이 딕셔너리를 파괴적으로 이터레이션 하는 데 유용합니다. 딕셔너리가 비어 있으면 `popitem()` 호출은 [`KeyError`](exceptions.md#KeyError "KeyError") 를 일으킵니다.

    버전 3.7에서 변경: 이제 LIFO 순서가 보장됩니다. 이전 버전에서는, [`popitem()`](#dict.popitem "dict.popitem")가 임의의 키/값 쌍을 반환합니다.

  **reversed(d)**
    딕셔너리의 키에 대한 역순 이터레이터를 돌려줍니다. 이것은 `reversed(d.keys())` 의 단축입니다.

    버전 3.8에 추가.

  **setdefault(*key*, *default=None*, */*)**
    *key* 가 딕셔너리에 있으면 해당 값을 돌려줍니다. 그렇지 않으면, *default* 값을 갖는 *key* 를 삽입한 후 *default* 를 돌려줍니다. *default* 의 기본값은 `None` 입니다.

  **update(*kwargs*)**

  **update(*mapping*, */*, *kwargs*)**

  **update(*iterable*, */*, *kwargs*)**
    *mapping*이나 *iterable*그리고 *kwargs*의 키/값 쌍으로 딕셔너리를 갱신하며, 기존 키를 덮어씁니다. `None`을 반환합니다.

    [`update()`](#dict.update "dict.update")는 `keys()` 메서드가 있는 다른 객체(이 경우 메서드가 반환한 모든 키로 [`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__")을 호출합니다)나 키/값 쌍의 이터러블(튜플이나 길이가 2인 다른 이터러블)을 받아들입니다. 키워드 인자가 지정되면, 딕셔너리는 그 키/값 쌍으로 갱신됩니다: `d.update(red=1, blue=2)`.

  **values()**
    딕셔너리 값들의 새 뷰를 돌려줍니다. [뷰 객체의 설명서](#dict-views) 을 참조하세요.

    서로 다른 두 `dict.values()` 뷰 간의 동등 비교는 항상 `False`를 반환합니다. 같은 딕셔너리의 뷰라도 마찬가지입니다:

    ```python
    >>> d = {'a': 1}
    >>> d.values() == d.values()
    False
    ```

  **d | other**
    *d*와 *other*의 병합된 키와 값으로 새 딕셔너리를 만듭니다. 둘 다 딕셔너리이어야 합니다. *d*와 *other*가 키를 공유하면 *other*의 값이 우선합니다.

    버전 3.9에 추가.

  **d |= other**
    *other*의 키와 값으로 딕셔너리 *d*를 갱신합니다. *other*는 [매핑](../glossary.md#term-mapping)이나 키/값 쌍의 [이터러블](../glossary.md#term-iterable)일 수 있습니다. *d*와 *other*가 키를 공유하면 *other*의 값이 우선합니다.

    버전 3.9에 추가.

  딕셔너리와 딕셔너리 뷰는 뒤집을 수 있습니다.

  ```python
  >>> d = {"one": 1, "two": 2, "three": 3, "four": 4}
  >>> d
  {'one': 1, 'two': 2, 'three': 3, 'four': 4}
  >>> list(reversed(d))
  ['four', 'three', 'two', 'one']
  >>> list(reversed(d.values()))
  [4, 3, 2, 1]
  >>> list(reversed(d.items()))
  [('four', 4), ('three', 3), ('two', 2), ('one', 1)]
  ```

  버전 3.8에서 변경: 딕셔너리는 이제 뒤집을 수 있습니다.

  더 보기

  [`types.MappingProxyType`](../library/types.md#types.MappingProxyType "types.MappingProxyType")을 사용하여 [`dict`](#dict "dict")의 읽기 전용 뷰를 만들 수 있습니다. [`frozendict`](#frozendict "frozendict")는 `dict`의 불변 버전입니다.

더 보기

[`dict`](#dict "dict") 객체의 스레드 안전 보장에 대한 자세한 정보는 [딕셔너리 객체의 스레드 안전](threadsafety.md#thread-safety-dict)를 참조하세요.

### 딕셔너리 뷰 객체

[`dict.keys()`](#dict.keys "dict.keys"), [`dict.values()`](#dict.values "dict.values"), [`dict.items()`](#dict.items "dict.items") 가 돌려주는 객체는 *뷰 객체* 입니다. 딕셔너리의 항목들에 대한 동적 뷰를 제공합니다. 즉, 딕셔너리가 변경되면 뷰는 이러한 변경 사항을 반영합니다.

딕셔너리 뷰는 이터레이션을 통해 각각의 데이터를 산출할 수 있고, 멤버십 검사를 지원합니다:

**len(dictview)**
  딕셔너리에 있는 항목 수를 돌려줍니다.

**iter(dictview)**
  딕셔너리에서 키, 값, 항목(`(key, value)` 튜플로 표현됩니다)에 대한 이터레이터를 돌려줍니다.

  키와 값은 삽입 순서로 이터레이션 됩니다. 이 때문에 [`zip()`](functions.md#zip "zip")을 사용해서 `(value, key)` 쌍을 만들 수 있습니다: `pairs = zip(d.values(), d.keys())`. 같은 리스트를 만드는 다른 방법은 `pairs = [(v, k) for (k, v) in d.items()]` 입니다.

  딕셔너리에 항목을 추가하거나 삭제하는 동안 뷰를 이터레이션 하면 [`RuntimeError`](exceptions.md#RuntimeError "RuntimeError") 를 일으키거나 모든 항목을 이터레이션 하지 못할 수 있습니다.

  버전 3.7에서 변경: 딕셔너리의 순서가 삽입 순서임이 보장됩니다.

**x in dictview**
  *x* 가 하부 딕셔너리의 키, 갑, 항목에 있는 경우 `True` 를 돌려줍니다 (마지막의 경우 *x* 는 `\ (key, value)` 튜플이어야 합니다).

**reversed(dictview)**
  딕셔너리의 키, 값 또는 항목에 대한 역방향 이터레이터를 반환합니다. 뷰는 삽입의 역순으로 이터레이트됩니다.

  버전 3.8에서 변경: 딕셔너리 뷰는 이제 역 탐색할 수 있습니다.

**dictview.mapping**
  뷰가 가리키는 원래 딕셔너리를 감싸는 [`types.MappingProxyType`](../library/types.md#types.MappingProxyType "types.MappingProxyType")을 반환합니다.

  버전 3.10에 추가.

키 뷰는 항목이 고유하고 [해시 가능](../glossary.md#term-hashable)하므로 집합과 비슷합니다. 항목 뷰도 (키, 값) 쌍이 고유하고 키가 해시 가능하므로 집합과 비슷한 연산을 갖습니다. 항목 뷰의 모든 값도 해시 가능하면, 항목 뷰는 다른 집합과 상호 운용할 수 있습니다. (값 뷰는 항목이 일반적으로 고유하지 않으므로 집합처럼 취급되지 않습니다.) 집합과 비슷한 뷰에는 추상 베이스 클래스 [`collections.abc.Set`](../library/collections.abc.md#collections.abc.Set "collections.abc.Set")에 정의된 모든 연산을 사용할 수 있습니다 (예를 들어, `==`, `<`, `^`). 집합 연산자를 사용할 때, 집합과 비슷한 뷰는 임의의 이터러블을 다른 피연산자로 받아들입니다. 이는 집합만 입력으로 받아들이는 집합과 다른 점입니다.

딕셔너리 뷰 사용의 예:

```python
>>> dishes = {'eggs': 2, 'sausage': 1, 'bacon': 1, 'spam': 500}
>>> keys = dishes.keys()
>>> values = dishes.values()

>>> # iteration
>>> n = 0
>>> for val in values:
...     n += val
...
>>> print(n)
504

>>> # keys and values are iterated over in the same order (insertion order)
>>> list(keys)
['eggs', 'sausage', 'bacon', 'spam']
>>> list(values)
[2, 1, 1, 500]

>>> # view objects are dynamic and reflect dict changes
>>> del dishes['eggs']
>>> del dishes['sausage']
>>> list(keys)
['bacon', 'spam']

>>> # set operations
>>> keys & {'eggs', 'bacon', 'salad'}
{'bacon'}
>>> keys ^ {'sausage', 'juice'} == {'juice', 'sausage', 'bacon', 'spam'}
True
>>> keys | ['juice', 'juice', 'juice'] == {'bacon', 'spam', 'juice'}
True

>>> # get back a read-only proxy for the original dictionary
>>> values.mapping
mappingproxy({'bacon': 1, 'spam': 500})
>>> values.mapping['spam']
500
```

### 고정 딕셔너리

**class frozendict(*kwargs*)**

**class frozendict(*mapping*, */*, *kwargs*)**

**class frozendict(*iterable*, */*, *kwargs*)**
  선택적 위치 인자와 비어 있을 수 있는 키워드 인자 집합으로 초기화된 새 고정 딕셔너리를 반환합니다.

  `frozendict`는 [`dict`](#dict "dict") API와 비슷한 API를 갖지만, 다음과 같은 차이점이 있습니다:

  - `dict`에는 `frozendict`보다 더 많은 메서드가 있습니다:

    > - `__delitem__()`
    > - `__setitem__()`
    > - [`clear()`](#dict.clear "dict.clear")
    > - [`pop()`](#dict.pop "dict.pop")
    > - [`popitem()`](#dict.popitem "dict.popitem")
    > - [`setdefault()`](#dict.setdefault "dict.setdefault")
    > - [`update()`](#dict.update "dict.update")
  - 모든 키와 값을 해시할 수 있으면 `hash(frozendict)`로 `frozendict`를 해시할 수 있습니다.
  - `frozendict |= other`는 `frozendict`를 제자리에서 수정하지 않고 새 고정 딕셔너리를 만듭니다.

  `frozendict`는 `dict` 서브 클래스가 아니라 `object`를 직접 상속합니다.

  딕셔너리와 마찬가지로, frozendict는 두 형에 대해 [제네릭](../library/typing.md#generics)이며, 각각 frozendict의 키의 형과 값의 형을 나타냅니다.

  **classmethod fromkeys(*iterable*, *value=None*, */*)**
    [`dict.fromkeys()`](#dict.fromkeys "dict.fromkeys")와 비슷하지만, 형이 [`frozendict`](#frozendict "frozendict") 서브 클래스이면 초기화된 `frozendict`로 형 생성자를 다시 호출합니다.

  버전 3.15에 추가.

## 컨텍스트 관리자 형

파이썬의 [`with`](../reference/compound_stmts.md#with) 문은 컨텍스트 관리자가 정의한 실행 시간 컨텍스트 개념을 지원합니다. 이는 한 쌍의 메서드를 사용해서 구현되는데, 사용자 정의 클래스가 문장 바디가 실행되기 전에 진입하고, 문장이 끝날 때 탈출하는 실행 시간 컨텍스트를 정의할 수 있게 합니다:

**contextmanager.__enter__()**
  실행시간 컨텍스트에 진입하고 이 객체 자신이나 실행 시간 컨텍스트와 관련된 다른 객체를 돌려줍니다. 이 메서드가 돌려주는 값은, 이 컨텍스트 관리자를 사용하는 [`with`](../reference/compound_stmts.md#with) 문의 `as` 절의 식별자에 연결됩니다.

  자신을 돌려주는 컨텍스트 관리자의 예는 [파일 객체](../glossary.md#term-file-object) 입니다. 파일 객체는 __enter__() 에서 자기 자신을 돌려주는데 [`with`](../reference/compound_stmts.md#with) 문의 컨텍스트 표현식으로 [`open()`](functions.md#open "open") 을 사용할 수 있도록 하기 위함입니다.

  관련 객체를 돌려주는 컨텍스트 관리자의 예는 [`decimal.localcontext()`](../library/decimal.md#decimal.localcontext "decimal.localcontext") 가 돌려주는 것입니다. 이 관리자들은 활성 십진 소수 컨텍스트를 원래 십진 소수 컨텍스트의 복사본으로 설정한 다음 복사본을 돌려줍니다. 이것은 `with` 문 바깥의 코드에 영향을 주지 않으면서 [`with`](../reference/compound_stmts.md#with) 문 바디에 있는 현재 십진 소수 컨텍스트를 변경할 수 있게 합니다.

**contextmanager.__exit__(*exc_type*, *exc_val*, *exc_tb*)**
  실행 시간 컨텍스트를 탈출하고 발생한 예외를 막아야 하는지를 가리키는 논리 플래그를 돌려줍니다. [`with`](../reference/compound_stmts.md#with) 문의 바디를 실행하는 동안 예외가 발생하면, 인자에 예외 형, 값 및 추적 정보가 포함됩니다. 그렇지 않으면, 세 가지 인자 모두 `None` 입니다.

  이 메서드에서 참 값을 반환하면 [`with`](../reference/compound_stmts.md#with) 문이 예외를 억제하고 `with` 문 바로 다음에 오는 문장에서 실행을 계속합니다. 그렇지 않으면, 이 메서드의 실행이 완료된 후 예외가 계속 전파됩니다.

  이 메서드가 [`with`](../reference/compound_stmts.md#with) 블록에서 발생한 앞선 예외를 처리하는 동안 예외를 발생시키면, 새 예외가 발생하고, 원래 예외는 새 예외의 [`__context__`](exceptions.md#BaseException.__context__ "BaseException.__context__") 어트리뷰트에 저장됩니다.

  전달된 예외를 명시적으로 다시 발생시켜서는 안 됩니다. 대신, 이 메서드는 메서드가 성공적으로 완료되었으며 발생한 예외를 억제하지 않으려 한다는 것을 나타내기 위해 거짓 값을 반환해야 합니다. 이렇게 하면 컨텍스트 관리 코드가 [`__exit__()`](../reference/datamodel.md#object.__exit__ "object.__exit__") 메서드가 실제로 실패했는지를 쉽게 감지할 수 있습니다.

파이썬은 쉬운 스레드 동기화, 파일이나 다른 객체의 신속한 닫기, 그리고 활성 십진 소수 산술 컨텍스트의 보다 간단한 조작을 지원하기 위해 몇 가지 컨텍스트 관리자를 정의합니다. 컨텍스트 관리 프로토콜의 구현을 넘어 구체적인 형은 특별히 취급되지 않습니다. 몇 가지 예제는 [`contextlib`](../library/contextlib.md#module-contextlib "contextlib: Utilities for with-statement contexts.") 모듈을 보십시오.

파이썬의 [제너레이터](../glossary.md#term-generator)와 [`contextlib.contextmanager`](../library/contextlib.md#contextlib.contextmanager "contextlib.contextmanager") 데코레이터는 이 프로토콜들을 구현하는 편리한 방법을 제공합니다. 제너레이터 함수를 `contextlib.contextmanager` 데코레이터로 데코레이트하면, 데코레이트되지 않은 제너레이터 함수가 만드는 이터레이터 대신, 필요한 [`__enter__()`](#contextmanager.__enter__ "contextmanager.__enter__")와 [`__exit__()`](#contextmanager.__exit__ "contextmanager.__exit__") 메서드를 구현하는 컨텍스트 관리자를 반환합니다.

파이썬/C API의 파이썬 객체에 대한 형 구조체에는 이러한 메서드들을 위해 준비된 슬롯이 없다는 점에 유의하십시오. 이러한 메서드를 정의하고자 하는 확장형은 일반적인 파이썬 액세스가 가능한 메서드로 제공해야 합니다. 실행 시간 컨텍스트를 설정하는 오버헤드와 비교할 때 한 번의 클래스 딕셔너리 조회의 오버헤드는 무시할 수 있습니다.

## 형 어노테이션 형: [제네릭 에일리어스](#types-genericalias), [유니언](#types-union)

[형 어노테이션](../glossary.md#term-annotation)을 위한 핵심 내장형은 [제네릭 에일리어스](#types-genericalias)와 [유니언](#types-union)입니다.

### 제네릭 에일리어스 형

`GenericAlias` 객체는 일반적으로 클래스를 [서브스크립션](../reference/expressions.md#subscriptions) 하여 만들어집니다. [`list`](#list "list")나 [`dict`](#dict "dict")와 같은 [컨테이너 클래스](../reference/datamodel.md#sequence-types)에 가장 자주 사용됩니다. 예를 들어, `list[int]`는 `list` 클래스를 인자 [`int`](functions.md#int "int")로 서브스크립션 하여 만들어진 `GenericAlias` 객체입니다. `GenericAlias` 객체는 주로 [형 어노테이션](../glossary.md#term-annotation)에 사용하기 위한 것입니다.

참고

일반적으로 클래스가 특수 메서드 [`__class_getitem__()`](../reference/datamodel.md#object.__class_getitem__ "object.__class_getitem__")을 구현하는 경우에만 클래스를 서브스크립션 할 수 있습니다.

`GenericAlias` 객체는 [제네릭 형](../glossary.md#term-generic-type)의 프락시 역할을 하며, *매개변수화된 제네릭*을 구현합니다.

컨테이너 클래스의 경우, 클래스의 [서브스크립션](../reference/expressions.md#subscriptions)에 제공된 인자는 객체가 포함하는 요소의 형을 나타낼 수 있습니다. 예를 들어, `set[bytes]`는 형 어노테이션에서 모든 요소가 [`bytes`](#bytes "bytes") 형인 [`set`](#set "set")을 나타내는 데 사용할 수 있습니다.

[`__class_getitem__()`](../reference/datamodel.md#object.__class_getitem__ "object.__class_getitem__")을 정의하지만 컨테이너가 아닌 클래스의 경우, 클래스의 서브스크립션에 제공된 인자는 종종 객체에 정의된 하나 이상의 메서드의 반환형을 나타냅니다. 예를 들어, [`정규식`](../library/re.md#module-re "re: Regular expression operations.")은 [`str`](#str "str") 데이터형과 [`bytes`](#bytes "bytes") 데이터형 모두에 사용할 수 있습니다:

- `x = re.search('foo', 'foo')`이면, `x`는 [re.Match](../library/re.md#match-objects) 객체가 되며, `x.group(0)`과 `x[0]`의 반환 값은 모두 [`str`](#str "str") 형입니다. 형 어노테이션에서는 이런 종류의 객체를 `GenericAlias` `re.Match[str]`로 나타낼 수 있습니다.
- `y = re.search(b'bar', b'bar')`이면([`bytes`](#bytes "bytes")를 뜻하는 `b`에 주목하십시오), `y`도 `re.Match`의 인스턴스가 되지만, `y.group(0)`과 `y[0]`의 반환 값은 모두 `bytes` 형입니다. 형 어노테이션에서는 이런 종류의 [re.Match](../library/re.md#match-objects) 객체를 `re.Match[bytes]`로 나타냅니다.

`GenericAlias` 객체는 [`types.GenericAlias`](../library/types.md#types.GenericAlias "types.GenericAlias") 클래스의 인스턴스이며, 이 클래스를 사용하여 `GenericAlias` 객체를 직접 만들 수도 있습니다. 사용자 정의 [제네릭 클래스](../reference/compound_stmts.md#generic-classes)의 특수화는 `types.GenericAlias`의 인스턴스가 아닐 수도 있지만, 비슷한 기능을 제공합니다.

**T[X, Y, ...]**
  *X*, *Y* 형과 사용된 `T`에 따라 그 이상의 형으로 매개변수화된 `T` 형을 나타내는 `GenericAlias`를 만듭니다. 예를 들어, [`float`](functions.md#float "float") 요소를 포함하는 [`list`](#list "list")를 기대하는 함수는 다음과 같습니다:

  ```python
  def average(values: list[float]) -> float:
      return sum(values) / len(values)
  ```

  키 형과 값 형을 나타내는 두 개의 형 매개 변수를 기대하는 제네릭 형인 [`dict`](#dict "dict")를 사용하는 [매핑](../glossary.md#term-mapping) 객체의 또 다른 예. 이 예에서, 함수는 [`str`](#str "str") 형의 키와 [`int`](functions.md#int "int") 형의 값을 갖는 `dict`를 기대합니다:

  ```python
  def send_post_request(url: str, body: dict[str, int]) -> None:
      ...
  ```

내장 함수 [`isinstance()`](functions.md#isinstance "isinstance")와 [`issubclass()`](functions.md#issubclass "issubclass")는 두 번째 인자로 `GenericAlias` 형을 받아들이지 않습니다:

```python
>>> isinstance([1, 2], list[str])
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: isinstance() argument 2 cannot be a parameterized generic
```

파이썬 런타임은 [형 어노테이션](../glossary.md#term-annotation)을 강제하지 않습니다. 이는 제네릭 형과 그 형 매개변수에도 적용됩니다. `GenericAlias`에서 컨테이너 객체를 만들 때, 컨테이너의 요소가 형과 맞는지 검사하지 않습니다. 예를 들어, 다음 코드는 권장되지 않지만, 에러 없이 실행됩니다:

```python
>>> t = list[str]
>>> t([1, 2, 3])
[1, 2, 3]
```

또한, 매개 변수화된 제네릭은 객체 생성 중에 형 매개 변수를 지웁니다:

```python
>>> t = list[str]
>>> type(t)
<class 'types.GenericAlias'>

>>> l = t()
>>> type(l)
<class 'list'>
```

`GenericAlias`의 인스턴스는 클래스처럼 동작하지만(인스턴스를 만들고 서브 클래싱할 수 있습니다), 런타임에 클래스가 아닙니다:

```python
>>> import inspect
>>> inspect.isclass(list[int])
False
```

이는 [사용자 정의 제네릭](../library/typing.md#user-defined-generics)에도 해당합니다.

제네릭에서 [`repr()`](functions.md#repr "repr")이나 [`str()`](#str "str")을 호출하면 매개 변수화된 형이 표시됩니다:

```python
>>> repr(list[int])
'list[int]'

>>> str(list[int])
'list[int]'
```

제네릭 컨테이너의 [`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__") 메서드는 `dict[str][str]`과 같은 실수를 허용하지 않기 위해 예외를 발생시킵니다:

```python
>>> dict[str][str]
Traceback (most recent call last):
  ...
TypeError: dict[str] is not a generic class
```

하지만 [형 변수](../library/typing.md#generics)를 사용할 때는 그러한 표현식이 유효합니다. 인덱스에는 `GenericAlias` 객체의 [`__args__`](#genericalias.__args__ "genericalias.__args__")에 있는 형 변수 항목 수만큼의 요소가 있어야 합니다.

```python
>>> from typing import TypeVar
>>> Y = TypeVar('Y')
>>> dict[str, Y][int]
dict[str, int]
```

#### 표준 제네릭 클래스

다음 표준 라이브러리 클래스는 매개변수화된 제네릭을 지원합니다. 이 목록은 전체 목록이 아닙니다.

- [`tuple`](#tuple "tuple")
- [`list`](#list "list")
- [`dict`](#dict "dict")
- [`set`](#set "set")
- [`frozendict`](#frozendict "frozendict")
- [`frozenset`](#frozenset "frozenset")
- [`type`](functions.md#type "type")
- [`asyncio.Future`](../library/asyncio-future.md#asyncio.Future "asyncio.Future")
- [`asyncio.Task`](../library/asyncio-task.md#asyncio.Task "asyncio.Task")
- [`collections.deque`](../library/collections.md#collections.deque "collections.deque")
- [`collections.defaultdict`](../library/collections.md#collections.defaultdict "collections.defaultdict")
- [`collections.OrderedDict`](../library/collections.md#collections.OrderedDict "collections.OrderedDict")
- [`collections.Counter`](../library/collections.md#collections.Counter "collections.Counter")
- [`collections.ChainMap`](../library/collections.md#collections.ChainMap "collections.ChainMap")
- [`collections.abc.Awaitable`](../library/collections.abc.md#collections.abc.Awaitable "collections.abc.Awaitable")
- [`collections.abc.Coroutine`](../library/collections.abc.md#collections.abc.Coroutine "collections.abc.Coroutine")
- [`collections.abc.AsyncIterable`](../library/collections.abc.md#collections.abc.AsyncIterable "collections.abc.AsyncIterable")
- [`collections.abc.AsyncIterator`](../library/collections.abc.md#collections.abc.AsyncIterator "collections.abc.AsyncIterator")
- [`collections.abc.AsyncGenerator`](../library/collections.abc.md#collections.abc.AsyncGenerator "collections.abc.AsyncGenerator")
- [`collections.abc.Iterable`](../library/collections.abc.md#collections.abc.Iterable "collections.abc.Iterable")
- [`collections.abc.Iterator`](../library/collections.abc.md#collections.abc.Iterator "collections.abc.Iterator")
- [`collections.abc.Generator`](../library/collections.abc.md#collections.abc.Generator "collections.abc.Generator")
- [`collections.abc.Reversible`](../library/collections.abc.md#collections.abc.Reversible "collections.abc.Reversible")
- [`collections.abc.Container`](../library/collections.abc.md#collections.abc.Container "collections.abc.Container")
- [`collections.abc.Collection`](../library/collections.abc.md#collections.abc.Collection "collections.abc.Collection")
- [`collections.abc.Callable`](../library/collections.abc.md#collections.abc.Callable "collections.abc.Callable")
- [`collections.abc.Set`](../library/collections.abc.md#collections.abc.Set "collections.abc.Set")
- [`collections.abc.MutableSet`](../library/collections.abc.md#collections.abc.MutableSet "collections.abc.MutableSet")
- [`collections.abc.Mapping`](../library/collections.abc.md#collections.abc.Mapping "collections.abc.Mapping")
- [`collections.abc.MutableMapping`](../library/collections.abc.md#collections.abc.MutableMapping "collections.abc.MutableMapping")
- [`collections.abc.Sequence`](../library/collections.abc.md#collections.abc.Sequence "collections.abc.Sequence")
- [`collections.abc.MutableSequence`](../library/collections.abc.md#collections.abc.MutableSequence "collections.abc.MutableSequence")
- [`collections.abc.ByteString`](../library/collections.abc.md#collections.abc.ByteString "collections.abc.ByteString")
- [`collections.abc.MappingView`](../library/collections.abc.md#collections.abc.MappingView "collections.abc.MappingView")
- [`collections.abc.KeysView`](../library/collections.abc.md#collections.abc.KeysView "collections.abc.KeysView")
- [`collections.abc.ItemsView`](../library/collections.abc.md#collections.abc.ItemsView "collections.abc.ItemsView")
- [`collections.abc.ValuesView`](../library/collections.abc.md#collections.abc.ValuesView "collections.abc.ValuesView")
- [`contextlib.AbstractContextManager`](../library/contextlib.md#contextlib.AbstractContextManager "contextlib.AbstractContextManager")
- [`contextlib.AbstractAsyncContextManager`](../library/contextlib.md#contextlib.AbstractAsyncContextManager "contextlib.AbstractAsyncContextManager")
- [`dataclasses.Field`](../library/dataclasses.md#dataclasses.Field "dataclasses.Field")
- [`functools.cached_property`](../library/functools.md#functools.cached_property "functools.cached_property")
- [`functools.partialmethod`](../library/functools.md#functools.partialmethod "functools.partialmethod")
- [`os.PathLike`](../library/os.md#os.PathLike "os.PathLike")
- [`queue.LifoQueue`](../library/queue.md#queue.LifoQueue "queue.LifoQueue")
- [`queue.Queue`](../library/queue.md#queue.Queue "queue.Queue")
- [`queue.PriorityQueue`](../library/queue.md#queue.PriorityQueue "queue.PriorityQueue")
- [`queue.SimpleQueue`](../library/queue.md#queue.SimpleQueue "queue.SimpleQueue")
- [re.Pattern](../library/re.md#re-objects)
- [re.Match](../library/re.md#match-objects)
- [`shelve.BsdDbShelf`](../library/shelve.md#shelve.BsdDbShelf "shelve.BsdDbShelf")
- [`shelve.DbfilenameShelf`](../library/shelve.md#shelve.DbfilenameShelf "shelve.DbfilenameShelf")
- [`shelve.Shelf`](../library/shelve.md#shelve.Shelf "shelve.Shelf")
- [`types.MappingProxyType`](../library/types.md#types.MappingProxyType "types.MappingProxyType")
- [`weakref.WeakKeyDictionary`](../library/weakref.md#weakref.WeakKeyDictionary "weakref.WeakKeyDictionary")
- [`weakref.WeakMethod`](../library/weakref.md#weakref.WeakMethod "weakref.WeakMethod")
- [`weakref.WeakSet`](../library/weakref.md#weakref.WeakSet "weakref.WeakSet")
- [`weakref.WeakValueDictionary`](../library/weakref.md#weakref.WeakValueDictionary "weakref.WeakValueDictionary")

#### `GenericAlias` 객체의 특수 어트리뷰트

모든 매개 변수화된 제네릭은 특수 읽기 전용 어트리뷰트를 구현합니다.

**genericalias.__origin__**
  이 어트리뷰트는 매개 변수화되지 않은 제네릭 클래스를 가리킵니다:

  ```python
  >>> list[int].__origin__
  <class 'list'>
  ```

**genericalias.__args__**
  이 어트리뷰트는 제네릭 클래스의 원래 [`__class_getitem__()`](../reference/datamodel.md#object.__class_getitem__ "object.__class_getitem__")에 전달된 제네릭 형들의 (길이가 1일 수도 있는) [`tuple`](#tuple "tuple")입니다:

  ```python
  >>> dict[str, list[int]].__args__
  (<class 'str'>, list[int])
  ```

**genericalias.__parameters__**
  이 어트리뷰트는 `__args__`에서 발견된 고유한 형 변수의 게으르게(lazily) 계산된 튜플(비어있을 수 있습니다)입니다:

  ```python
  >>> from typing import TypeVar

  >>> T = TypeVar('T')
  >>> list[T].__parameters__
  (~T,)
  ```

  참고

  [`typing.ParamSpec`](../library/typing.md#typing.ParamSpec "typing.ParamSpec")은 주로 정적 형 검사를 위한 것이므로, `typing.ParamSpec` 매개변수가 있는 `GenericAlias` 객체는 치환 후 올바른 `__parameters__`를 갖지 않을 수 있습니다.

**genericalias.__unpacked__**
  에일리어스가 `*` 연산자를 사용하여 언패킹되었으면 참인 불리언 ([`TypeVarTuple`](../library/typing.md#typing.TypeVarTuple "typing.TypeVarTuple")을 참조하세요).

  버전 3.11에 추가.

더 보기

**[PEP 484](https://peps.python.org/pep-0484/) - 형 힌트**
  형 어노테이션을 위한 파이썬의 프레임워크를 소개합니다.

**[PEP 585](https://peps.python.org/pep-0585/) - 표준 컬렉션의 형 힌트 제네릭**
  표준 라이브러리 클래스가 특수 클래스 메서드 [`__class_getitem__()`](../reference/datamodel.md#object.__class_getitem__ "object.__class_getitem__")을 구현하는 경우, 이를 네이티브로 매개변수화하는 기능을 소개합니다.

**[제네릭](../library/typing.md#generics), [사용자 정의 제네릭](../library/typing.md#user-defined-generics), [`typing.Generic`](../library/typing.md#typing.Generic "typing.Generic")**
  런타임에 매개변수화할 수 있고 정적 형 검사기가 이해할 수 있는 제네릭 클래스를 구현하는 방법에 대한 설명서.

버전 3.9에 추가.

### 유니언 형

유니언 객체는 여러 [형 객체](#bltin-type-objects)에 대한 `|`(비트별 or) 연산의 값을 담습니다. 이 형들은 주로 [형 어노테이션](../glossary.md#term-annotation)을 위한 것입니다. 유니언 형 표현식을 사용하면 [`typing.Union`](../library/typing.md#typing.Union "typing.Union")을 서브스크립션 하는 것보다 더 깔끔한 형 힌트 문법을 사용할 수 있습니다.

**X | Y | ...**
  *X*, *Y* 등의 형을 담는 유니언 객체를 정의합니다. `X | Y`는 X 또는 Y를 의미합니다. `typing.Union[X, Y]`와 동등합니다. 예를 들어, 다음 함수는 [`int`](functions.md#int "int")나 [`float`](functions.md#float "float") 형의 인자를 기대합니다:

  ```python
  def square(number: int | float) -> int | float:
      return number ** 2
  ```

  참고

  하나 이상의 멤버가 전방 참조인 유니언을 정의하는 데는 런타임에 `|` 연산자를 사용할 수 없습니다. 예를 들어, `"Foo"`가 아직 정의되지 않은 클래스에 대한 참조일 때, `int | "Foo"`는 런타임에 실패합니다. 전방 참조를 포함하는 유니언은 전체 표현식을 문자열로 표시하십시오. 예를 들어 `"int | Foo"`.

**union_object == other**
  유니언 객체는 다른 유니언 객체와 같은지 검사할 수 있습니다. 세부 사항:

  - 유니언의 유니언은 평탄화됩니다:

    ```python
    (int | str) | float == int | str | float
    ```
  - 중복된 형은 제거됩니다:

    ```python
    int | str | int == int | str
    ```
  - 유니언을 비교할 때, 순서는 무시됩니다:

    ```python
    int | str == str | int
    ```
  - [`typing.Union`](../library/typing.md#typing.Union "typing.Union")의 인스턴스를 만듭니다:

    ```python
    int | str == typing.Union[int, str]
    type(int | str) is typing.Union
    ```
  - 선택적 형은 `None`과의 유니언으로 표기할 수 있습니다:

    ```python
    str | None == typing.Optional[str]
    ```

**isinstance(obj, union_object)**

**issubclass(obj, union_object)**
  [`isinstance()`](functions.md#isinstance "isinstance")와 [`issubclass()`](functions.md#issubclass "issubclass") 호출도 유니언 객체를 지원합니다:

  ```python
  >>> isinstance("", int | str)
  True
  ```

  하지만 유니언 객체의 [매개변수화된 제네릭](#types-genericalias)은 검사할 수 없습니다:

  ```python
  >>> isinstance(1, int | list[int])  # short-circuit evaluation
  True
  >>> isinstance([1], int | list[int])
  Traceback (most recent call last):
    ...
  TypeError: isinstance() argument 2 cannot be a parameterized generic
  ```

유니언 객체의 사용자에게 노출된 형은 [`typing.Union`](../library/typing.md#typing.Union "typing.Union")에서 접근할 수 있으며 [`isinstance()`](functions.md#isinstance "isinstance") 검사에 사용할 수 있습니다:

```python
>>> import typing
>>> isinstance(int | str, typing.Union)
True
>>> typing.Union()
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: cannot create 'typing.Union' instances
```

참고

`X | Y` 문법을 지원하기 위해 형 객체에 `__or__()` 메서드가 추가되었습니다. 메타 클래스가 `__or__()`를 구현하면, 유니언을 만드는 기본 동작을 재정의할 수 있습니다:

```pycon
>>> class M(type):
...     def __or__(self, other):
...         return "Hello"
...
>>> class C(metaclass=M):
...     pass
...
>>> C | int
'Hello'
>>> int | C
int | C
```

더 보기

[**PEP 604**](https://peps.python.org/pep-0604/): `X | Y` 문법과 Union 형을 제안하는 PEP.

버전 3.10에 추가.

버전 3.14에서 변경: 유니언 객체는 이제 [`typing.Union`](../library/typing.md#typing.Union "typing.Union")의 인스턴스입니다. 이전에는 [`types.UnionType`](../library/types.md#types.UnionType "types.UnionType")의 인스턴스였으며, 이는 `typing.Union`의 별칭으로 남아 있습니다.

## 기타 내장형

인터프리터는 여러 가지 다른 객체를 지원합니다. 이것들 대부분은 한두 가지 연산만 지원합니다.

### 모듈

모듈에 대한 유일한 특별한 연산은 어트리뷰트 액세스입니다: `m.name`. 여기서 *m* 은 모듈이고 *name* 은 *m* 의 심볼 테이블에 정의된 이름에 액세스합니다. 모듈 어트리뷰트는 대입할 수 있습니다. ([`import`](../reference/simple_stmts.md#import) 문은 엄밀히 말하면 모듈 객체에 대한 연산이 아닙니다; `import foo` 는 *foo* 라는 이름의 모듈 객체가 존재할 것을 요구하지 않고, 어딘가에 있는 *foo* 라는 이름의 (외부) *정의* 를 요구합니다.

모든 모듈의 특수 어트리뷰트는 [`__dict__`](../reference/datamodel.md#object.__dict__ "object.__dict__") 입니다. 이것은 모듈의 심볼 테이블을 저장하는 딕셔너리입니다. 이 딕셔너리를 수정하면 모듈의 심볼 테이블이 실제로 변경되지만, `__dict__` 어트리뷰트에 대한 직접 대입은 불가능합니다 (`m.__dict__['a'] = 1` 라고 쓸 수 있고, `m.a` 가 `1` 이 되지만, `m.__dict__ = {}` 라고 쓸 수는 없습니다). `__dict__` 의 직접적인 수정은 추천하지 않습니다.

인터프리터에 내장된 모듈은 다음과 같이 쓰입니다: `<module 'sys' (built-in)>`. 파일에서 로드되면, `<module 'os' from '/usr/local/lib/pythonX.Y/os.pyc'>` 처럼 쓰입니다.

### 클래스와 클래스 인스턴스

여기에 대해서는 [객체, 값, 형](../reference/datamodel.md#objects)와 [클래스 정의](../reference/compound_stmts.md#class)를 참조하세요.

### 함수

함수 객체는 함수 정의로 만들어집니다. 함수 객체에 대한 유일한 연산은 호출하는 것입니다: `func(argument-list)`.

함수 객체에는 내장 함수와 사용자 정의 함수라는 두 가지 종류가 있습니다. 두 함수 모두 같은 연산(함수 호출)을 지원하지만, 구현이 다르므로 서로 다른 객체 형입니다.

자세한 정보는 [함수 정의](../reference/compound_stmts.md#function)을 보십시오.

### 메서드

메서드는 어트리뷰트 표기법을 사용하여 호출하는 함수입니다. 두 종류가 있습니다: [내장 메서드](../reference/datamodel.md#builtin-methods)(리스트의 [`append()`](#list.append "list.append")와 같은 것)와 [클래스 인스턴스 메서드](../reference/datamodel.md#instance-methods). 내장 메서드는 이를 지원하는 형과 함께 설명됩니다.

인스턴스를 통해 메서드(클래스 이름 공간에 정의된 함수)에 접근하면, 특별한 객체인 *연결된 메서드*([인스턴스 메서드](../reference/datamodel.md#instance-methods)라고도 합니다) 객체를 얻게 됩니다. 호출되면, 인자 목록에 `self` 인자를 추가합니다. 연결된 메서드에는 두 가지 특수한 읽기 전용 어트리뷰트가 있습니다. [`m.__self__`](../reference/datamodel.md#method.__self__ "method.__self__")는 메서드가 작동하는 객체이고, [`m.__func__`](../reference/datamodel.md#method.__func__ "method.__func__")는 메서드를 구현하는 함수입니다. `m(arg-1, arg-2, ..., arg-n)`을 호출하는 것은 `m.__func__(m.__self__, arg-1, arg-2, ..., arg-n)`을 호출하는 것과 완전히 동등합니다.

[함수 객체](../reference/datamodel.md#user-defined-funcs)와 마찬가지로, 연결된 메서드 객체는 임의의 어트리뷰트를 얻는 것을 지원합니다. 하지만 메서드 어트리뷰트는 실제로 하부 함수 객체([`method.__func__`](../reference/datamodel.md#method.__func__ "method.__func__"))에 저장되므로, 연결된 메서드에 메서드 어트리뷰트를 설정하는 것은 허용되지 않습니다. 메서드에 어트리뷰트를 설정하려고 하면 [`AttributeError`](exceptions.md#AttributeError "AttributeError")가 발생합니다. 메서드 어트리뷰트를 설정하려면, 하부 함수 객체에 명시적으로 설정해야 합니다:

```pycon
>>> class C:
...     def method(self):
...         pass
...
>>> c = C()
>>> c.method.whoami = 'my name is method'  # can't set on the method
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
AttributeError: 'method' object has no attribute 'whoami'
>>> c.method.__func__.whoami = 'my name is method'
>>> c.method.whoami
'my name is method'
```

자세한 내용은 [인스턴스 메서드(Instance methods)](../reference/datamodel.md#instance-methods)를 참조하세요.

### 코드 객체

코드 객체는 함수 본문과 같은 “의사 컴파일된” 실행 가능한 파이썬 코드를 나타내기 위해 구현에서 사용됩니다. 전역 실행 환경에 대한 참조를 포함하지 않는다는 점에서 함수 객체와 다릅니다. 코드 객체는 내장 [`compile()`](functions.md#compile "compile") 함수가 반환하며, 함수 객체에서 [`__code__`](../reference/datamodel.md#function.__code__ "function.__code__") 어트리뷰트를 통해 추출할 수 있습니다. [`code`](../library/code.md#module-code "code: Facilities to implement read-eval-print loops.") 모듈도 참조하세요.

[`__code__`](../reference/datamodel.md#function.__code__ "function.__code__")에 접근하면 인자 `obj`와 `"__code__"`로 [감사 이벤트](../library/sys.md#auditing) `object.__getattr__`를 발생시킵니다.

코드 객체는 [`exec()`](functions.md#exec "exec") 또는 [`eval()`](functions.md#eval "eval") 내장 함수에 (소스 문자열 대신) 전달하여 실행하거나 값을 구할 수 있습니다.

자세한 정보는 [표준형 계층](../reference/datamodel.md#types)를 보십시오.

### 형 객체

형 객체는 다양한 객체 형을 나타냅니다. 객체의 형은 내장 함수 [`type()`](functions.md#type "type")으로 액세스할 수 있습니다. 형에는 특별한 연산이 없습니다. 표준 모듈 [`types`](../library/types.md#module-types "types: Names for built-in types.") 는 모든 표준 내장형의 이름을 정의합니다.

형은 다음과 같이 쓰입니다: `<class 'int'>`.

### 널 객체

이 객체는 명시적으로 값을 돌려주지 않는 함수에 의해 반환됩니다. 특별한 연산을 지원하지 않습니다. 정확하게 하나의 널 객체가 있으며, 이름은 `None`(내장 이름)입니다. `type(None)()` 은 같은 싱글톤을 만듭니다.

`None` 이라고 쓰입니다.

### Ellipsis 객체

이 객체는 일반적으로 무언가가 생략되었음을 나타내는 데 사용됩니다. 특별한 연산을 지원하지 않습니다. 정확히 하나의 Ellipsis 객체가 있으며, 이름은 [`Ellipsis`](constants.md#Ellipsis "Ellipsis")(내장 이름)입니다. `type(Ellipsis)()`는 `Ellipsis` 싱글톤을 만듭니다.

`Ellipsis` 나 `...` 로 쓰입니다.

일반적인 사용에서, `Ellipsis` 객체로서의 `...`은 몇 가지 다른 곳에 나타납니다. 예를 들면:

- [콜러블 인자](../library/typing.md#annotating-callables)나 [튜플 요소](../library/typing.md#annotating-tuples)와 같은 형 어노테이션.
- [pass 문](../tutorial/controlflow.md#tut-pass) 대신 함수의 본문으로.
- [Numpy의 슬라이싱과 스트라이딩](https://numpy.org/doc/stable/user/basics.indexing.html#slicing-and-striding)과 같은 제삼자 라이브러리.

파이썬은 `Ellipsis` 객체가 아닌 방식으로도 점 세 개를 사용합니다. 예를 들면:

- 누락된 내용에 대한 패턴으로 사용되는 Doctest의 [`ELLIPSIS`](../library/doctest.md#doctest.ELLIPSIS "doctest.ELLIPSIS").
- 부분 입력이 완료되지 않았을 때 나타나는 [대화형](../glossary.md#term-interactive) 셸의 기본 파이썬 프롬프트.

마지막으로, 파이썬 설명서는 생략된 내용을 의미하기 위해 일반적인 영어 용법으로 점 세 개를 자주 사용하며, 점 세 개를 `Ellipsis`로도 사용하는 코드 예제에서도 그렇습니다.

### NotImplemented 객체

이 객체는 지원하지 않는 형에 대해 연산하도록 요청받았을 때 비교와 이항 연산에서 반환됩니다. 자세한 내용은 [비교](../reference/expressions.md#comparisons)를 참조하세요. 정확히 하나의 [`NotImplemented`](constants.md#NotImplemented "NotImplemented") 객체가 있습니다. `type(NotImplemented)()`는 싱글톤 인스턴스를 만듭니다.

`NotImplemented`로 표기합니다.

### 내부 객체

이 정보는 [표준형 계층](../reference/datamodel.md#types)를 참조하세요. [스택 프레임 객체](../reference/datamodel.md#frame-objects), [트레이스백 객체](../reference/datamodel.md#traceback-objects), 슬라이스 객체를 설명합니다.

## 특수 어트리뷰트

관련성이 있을 때, 구현은 몇 가지 객체 유형에 몇 가지 특수 읽기 전용 어트리뷰트를 추가합니다. 이 중 일부는 [`dir()`](functions.md#dir "dir") 내장 함수에 의해 보고되지 않습니다.

**definition.__name__**
  클래스, 함수, 메서드, 디스크립터 또는 제너레이터 인스턴스의 이름.

**definition.__qualname__**
  클래스, 함수, 메서드, 디스크립터 또는 제너레이터 인스턴스의 [정규화된 이름](../glossary.md#term-qualified-name).

  버전 3.3에 추가.

**definition.__module__**
  클래스나 함수가 정의된 모듈의 이름.

**definition.__doc__**
  클래스나 함수의 설명 문자열, 또는 정의되지 않았으면 `None`.

**definition.__type_params__**
  제네릭 클래스, 함수, [형 에일리어스](../library/typing.md#type-aliases)의 [형 매개변수](../reference/compound_stmts.md#type-params). 제네릭이 아닌 클래스와 함수의 경우, 빈 튜플입니다.

  버전 3.12에 추가.

## 정수 문자열 변환 길이 제한

CPython은 서비스 거부 공격을 완화하기 위해 [`int`](functions.md#int "int")와 [`str`](#str "str") 간의 변환에 전역 제한을 둡니다. 이 제한은 십진수나 2의 거듭제곱이 아닌 다른 진법에*만* 적용됩니다. 16진수, 8진수, 2진수 변환은 제한이 없습니다. 제한은 구성할 수 있습니다.

CPython의 [`int`](functions.md#int "int") 형은 이진 형식으로 저장된 임의 길이의 숫자(흔히 “bignum”이라고 합니다)입니다. 밑이 2의 거듭제곱이 *아닌 한*, 문자열을 이진 정수로 변환하거나 이진 정수를 문자열로 변환하는 것을 선형 시간에 할 수 있는 알고리즘은 존재하지 않습니다. 밑이 10인 경우에 가장 좋다고 알려진 알고리즘도 이차에 조금 못 미치는(sub-quadratic) 복잡도를 갖습니다. `int('1' * 500_000)`과 같은 큰 값을 변환하면 빠른 CPU에서도 1초 이상 걸릴 수 있습니다.

변환 크기를 제한하는 것은 [**CVE 2020-10735**](https://www.cve.org/CVERecord?id=CVE-2020-10735)를 피하는 실용적인 방법을 제공합니다.

제한은 비선형 변환 알고리즘이 관련될 때 입력이나 출력 문자열의 숫자 문자 수에 적용됩니다. 밑줄과 부호는 제한에 포함되지 않습니다.

정수를 문자열로 변환하는 경우, 검사는 결과 크기의 하한에 기반하므로 결과가 제한을 약간 초과할 수 있습니다.

연산이 제한을 초과하면, [`ValueError`](exceptions.md#ValueError "ValueError")가 발생합니다:

```pycon
>>> import sys
>>> sys.set_int_max_str_digits(4300)  # Illustrative, this is the default.
>>> _ = int('2' * 5432)
Traceback (most recent call last):
...
ValueError: Exceeds the limit (4300 digits) for integer string conversion: value has 5432 digits; use sys.set_int_max_str_digits() to increase the limit
>>> i = int('2' * 4300)
>>> len(str(i))
4300
>>> i_squared = i*i
>>> len(str(i_squared))
Traceback (most recent call last):
...
ValueError: Exceeds the limit (4300 digits) for integer string conversion; use sys.set_int_max_str_digits() to increase the limit
>>> len(hex(i_squared))
7144
>>> assert int(hex(i_squared), base=16) == i*i  # Hexadecimal is unlimited.
```

기본 제한은 [`sys.int_info.default_max_str_digits`](../library/sys.md#sys.int_info "sys.int_info")에 제공된 4300자리입니다. 구성할 수 있는 가장 낮은 제한은 `sys.int_info.str_digits_check_threshold`에 제공된 640자리입니다.

확인:

```pycon
>>> import sys
>>> assert sys.int_info.default_max_str_digits == 4300, sys.int_info
>>> assert sys.int_info.str_digits_check_threshold == 640, sys.int_info
>>> msg = int('578966293710682886880994035146873798396722250538762761564'
...           '9252925514383915483333812743580549779436104706260696366600'
...           '571186405732').to_bytes(53, 'big')
...
```

버전 3.11에 추가.

### 영향을 받는 API

이 제한은 [`int`](functions.md#int "int")와 [`str`](#str "str")이나 [`bytes`](#bytes "bytes") 간의 잠재적으로 느린 변환에만 적용됩니다:

- 기본 밑이 10인 `int(string)`.
- 2의 거듭제곱이 아닌 모든 밑에 대한 `int(string, base)`.
- `str(integer)`.
- `repr(integer)`.
- 밑이 10인 다른 모든 문자열 변환. 예를 들어 `f"{integer}"`, `"{}".format(integer)`, `b"%d" % integer`.

이 제한은 선형 알고리즘을 사용하는 함수에는 적용되지 않습니다:

- 밑이 2, 4, 8, 16, 32인 `int(string, base)`.
- [`int.from_bytes()`](#int.from_bytes "int.from_bytes")와 [`int.to_bytes()`](#int.to_bytes "int.to_bytes").
- [`hex()`](functions.md#hex "hex"), [`oct()`](functions.md#oct "oct"), [`bin()`](functions.md#bin "bin").
- 16진수, 8진수, 2진수를 위한 [포맷 명세 미니 언어](../library/string.md#formatspec).
- [`str`](#str "str")에서 [`float`](functions.md#float "float")로.
- [`str`](#str "str")에서 [`decimal.Decimal`](../library/decimal.md#decimal.Decimal "decimal.Decimal")로.

### 제한 구성하기

파이썬이 시작되기 전에 환경 변수나 인터프리터 명령줄 플래그를 사용하여 제한을 구성할 수 있습니다:

- [`PYTHONINTMAXSTRDIGITS`](../using/cmdline.md#envvar-PYTHONINTMAXSTRDIGITS). 예를 들어 제한을 640으로 설정하려면 `PYTHONINTMAXSTRDIGITS=640 python3`, 제한을 비활성화하려면 `PYTHONINTMAXSTRDIGITS=0 python3`.
- [`-X int_max_str_digits`](../using/cmdline.md#cmdoption-X), e.g.
  `python3 -X int_max_str_digits=640`
- [`sys.flags.int_max_str_digits`](../library/sys.md#sys.flags.int_max_str_digits "sys.flags.int_max_str_digits")에는 [`PYTHONINTMAXSTRDIGITS`](../using/cmdline.md#envvar-PYTHONINTMAXSTRDIGITS)나 [`-X int_max_str_digits`](../using/cmdline.md#cmdoption-X)의 값이 들어 있습니다. 환경 변수와 `-X` 옵션이 모두 설정되면, `-X` 옵션이 우선합니다. *-1* 값은 둘 다 설정되지 않아서, 초기화 중에 [`sys.int_info.default_max_str_digits`](../library/sys.md#sys.int_info.default_max_str_digits "sys.int_info.default_max_str_digits") 값이 사용되었음을 나타냅니다.

코드에서 다음 [`sys`](../library/sys.md#module-sys "sys: Access system-specific parameters and functions.") API를 사용하여 현재 제한을 검사하고 새 제한을 설정할 수 있습니다:

- [`sys.get_int_max_str_digits()`](../library/sys.md#sys.get_int_max_str_digits "sys.get_int_max_str_digits")와 [`sys.set_int_max_str_digits()`](../library/sys.md#sys.set_int_max_str_digits "sys.set_int_max_str_digits")는 인터프리터 전체 제한의 게터와 세터입니다. 서브 인터프리터는 자체 제한을 갖습니다.

기본값과 최솟값에 대한 정보는 [`sys.int_info`](../library/sys.md#sys.int_info "sys.int_info")에서 찾을 수 있습니다:

- [`sys.int_info.default_max_str_digits`](../library/sys.md#sys.int_info "sys.int_info")는 컴파일 시 포함된 기본 제한입니다.
- [`sys.int_info.str_digits_check_threshold`](../library/sys.md#sys.int_info "sys.int_info")는 제한으로 받아들여지는 가장 낮은 값입니다 (제한을 비활성화하는 0은 제외).

버전 3.11에 추가.

조심

제한을 낮게 설정하면 문제가 발생할 *수* 있습니다. 드물지만, 소스에 최소 임곗값을 초과하는 십진 정수 상수를 포함하는 코드가 존재합니다. 제한을 설정하면, 제한보다 긴 십진 정수 리터럴을 포함하는 파이썬 소스 코드는 구문 분석 중에 에러를 만나게 됩니다. 이는 보통 시작 시점이나 임포트 시점, 심지어 설치 시점에 발생하며, 코드에 대한 최신 `.pyc`가 아직 없으면 언제든지 발생할 수 있습니다. 그러한 큰 상수를 포함하는 소스에 대한 해결 방법은 제한이 없는 `0x` 16진수 형식으로 변환하는 것입니다.

낮은 제한을 사용한다면 응용 프로그램을 철저히 테스트하십시오. 시작 중에, 그리고 파이썬을 호출하여 `.py` 소스를 `.pyc` 파일로 미리 컴파일할 수 있는 모든 설치 단계에서도 제한이 적용되도록, 환경이나 플래그를 통해 제한을 일찍 설정하고 테스트를 실행해야 합니다.

### 권장 구성

기본값인 [`sys.int_info.default_max_str_digits`](../library/sys.md#sys.int_info.default_max_str_digits "sys.int_info.default_max_str_digits")는 대부분의 응용 프로그램에 적절할 것으로 예상됩니다. 응용 프로그램에 다른 제한이 필요하다면, 이 API들이 3.12 이전 버전의 보안 패치 릴리스에서 추가되었으므로 파이썬 버전에 구애받지 않는 코드를 사용하여 메인 진입점에서 설정하십시오.

예:

```python
>>> import sys
>>> if hasattr(sys, "set_int_max_str_digits"):
...     upper_bound = 68000
...     lower_bound = 4004
...     current_limit = sys.get_int_max_str_digits()
...     if current_limit == 0 or current_limit > upper_bound:
...         sys.set_int_max_str_digits(upper_bound)
...     elif current_limit < lower_bound:
...         sys.set_int_max_str_digits(lower_bound)
```

완전히 비활성화해야 한다면, `0`으로 설정하십시오.

각주

[[1](#id1)]

이 특수 메서드에 대한 추가 정보는 파이썬 레퍼런스 설명서([기본적인 커스터마이제이션](../reference/datamodel.md#customization))에서 찾을 수 있습니다.

[[2](#id2)]

결과적으로, 리스트 `[1, 2]` 는 `[1.0, 2.0]` 과 같다고 취급되고, 튜플도 마찬가지입니다.

[[3](#id4)]

파서가 피연산자 유형을 알 수 없으므로 그럴 수밖에 없습니다.

[4]
([1](#id6),[2](#id7),[3](#id8),[4](#id9))

케이스 문자는 일반 범주 속성이 “Lu” (Letter, 대문자), “Ll” (Letter, 소문자), “Lt” (Letter, 제목 문자) 중 한 가지인 경우입니다.

[5]
([1](#id10),[2](#id11))

그래서, 튜플만을 포매팅하려면 포맷할 튜플 하나만을 포함하는 1-튜플을 제공해야 합니다.
