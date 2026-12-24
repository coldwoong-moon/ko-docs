<!-- 원문: https://docs.python.org/3.15/library/numbers.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `numbers` — 숫자 추상 베이스 클래스

**소스 코드:** [Lib/numbers.py](https://github.com/python/cpython/tree/3.15/Lib/numbers.py)

---

`numbers` 모듈([**PEP 3141**](https://peps.python.org/pep-3141/))은 숫자에 대한 [추상 베이스 클래스](../glossary.md#term-abstract-base-class) 의 계층 구조를 정의합니다. 계층 구조가 깊어질수록 더 많은 연산이 정의되어 있습니다. 이 모듈에 정의된 모든 형은 인스턴스로 만들 수 없습니다.

**class numbers.Number**
  숫자 계층의 최상위 클래스입니다. 형에 상관없이 인자 *x* 가 숫자인지 확인하려면 `isinstance(x, Number)` 를 사용하세요.

## 숫자 계층

**class numbers.Complex**
  이 서브 클래스는 복소수를 표현하고 내장 [`complex`](../builtins/functions.md#complex "complex") 형에 사용되는 연산을 포함합니다. 여기에는 `complex` 와 [`bool`](../builtins/functions.md#bool "bool") 형으로의 변환과 [`real`](#numbers.Complex.real "numbers.Complex.real"), [`imag`](#numbers.Complex.imag "numbers.Complex.imag"), `+`, `-`, `*`, `/`, `**`, [`abs()`](../builtins/functions.md#abs "abs"), [`conjugate()`](#numbers.Complex.conjugate "numbers.Complex.conjugate"), `==`, `!=` 이 포함됩니다. `-` 와 `!=` 를 제외하고는 모두 추상입니다.

  **real**
    추상. 복소수의 실수부를 반환합니다.

  **imag**
    추상. 복소수의 허수부를 반환합니다.

  **abstractmethod conjugate()**
    추상 메서드. 켤레 복소수를 반환합니다. 예를 들어 `(1+3j).conjugate() == (1-3j)` 입니다.

**class numbers.Real**
  `Real` 클래스는 [`Complex`](#numbers.Complex "numbers.Complex") 클래스에 실수 연산을 추가합니다.

  요약하면 [`float`](../builtins/functions.md#float "float") 로의 변환과 [`math.trunc()`](math.md#math.trunc "math.trunc"), [`round()`](../builtins/functions.md#round "round"), [`math.floor()`](math.md#math.floor "math.floor"), [`math.ceil()`](math.md#math.ceil "math.ceil"), [`divmod()`](../builtins/functions.md#divmod "divmod"), `//`, `%`, `<`, `<=`, `>`, `>=` 가 포함됩니다.

  이 클래스는 또한 [`complex()`](../builtins/functions.md#complex "complex"), [`real`](#numbers.Complex.real "numbers.Complex.real"), [`imag`](#numbers.Complex.imag "numbers.Complex.imag"), [`conjugate()`](#numbers.Complex.conjugate "numbers.Complex.conjugate") 를 위한 기본값을 제공합니다.

**class numbers.Rational**
  [`Real`](#numbers.Real "numbers.Real") 의 하위 형이고 [`numerator`](#numbers.Rational.numerator "numbers.Rational.numerator") 와 [`denominator`](#numbers.Rational.denominator "numbers.Rational.denominator") 프로퍼티가 추가됩니다. 또한 [`float()`](../builtins/functions.md#float "float") 함수를 위한 기본값을 제공합니다.

  [`numerator`](#numbers.Rational.numerator "numbers.Rational.numerator")와 [`denominator`](#numbers.Rational.denominator "numbers.Rational.denominator") 값은 [`Integral`](#numbers.Integral "numbers.Integral")의 인스턴스여야 하고, `denominator`가 양수인 기약 분수여야 합니다.

  **numerator**
    추상. 이 유리수의 분자.

  **denominator**
    추상. 이 유리수의 분모.

**class numbers.Integral**
  [`Rational`](#numbers.Rational "numbers.Rational") 의 하위 형이고 [`int`](../builtins/functions.md#int "int") 클래스로 변환 기능이 추가됩니다. [`float()`](../builtins/functions.md#float "float"), [`numerator`](#numbers.Rational.numerator "numbers.Rational.numerator"), [`denominator`](#numbers.Rational.denominator "numbers.Rational.denominator") 를 위한 기본값을 제공합니다. 모듈러스가 있는 [`pow()`](../builtins/functions.md#pow "pow")를 위한 추상 메서드와 비트 연산 `<<`, `>>`, `&`, `^`, `|`, `~` 를 추가합니다.

## 형 구현자를 위한 주의 사항

구현자는 같은 수가 같다고 비교되고 같은 값으로 해시 되도록 주의해야 합니다. 실수의 서로 다른 두 확장이 있는 경우 이는 까다로울 수 있습니다. [숫자 형의 해싱](../builtins/stdtypes.md#numeric-hash)도 참조하세요.

### 더 많은 숫자 ABC 추가하기

물론 숫자를 위한 ABC를 추가하는 것이 가능합니다. 그렇지 않으면 엉망으로 상속 계층이 구현될 것입니다. [`Complex`](#numbers.Complex "numbers.Complex") 와 [`Real`](#numbers.Real "numbers.Real") 사이에 다음과 같이 `MyFoo` 를 추가할 수 있습니다:

```python
class MyFoo(Complex): ...
MyFoo.register(Real)
```

### 산술 연산 구현

다른 형에 대한 연산은 두 인자의 형에 관해 알고 있는 구현을 호출하거나 두 인자를 가장 비슷한 내장형으로 변환하여 연산하도록 산술 연산을 구현하는 것이 좋습니다. [`Integral`](#numbers.Integral "numbers.Integral") 클래스의 하위 형일 경우에 [`__add__()`](../reference/datamodel.md#object.__add__ "object.__add__") 와 [`__radd__()`](../reference/datamodel.md#object.__radd__ "object.__radd__") 메서드는 다음과 같이 정의되어야 함을 의미합니다:

```python
class MyIntegral(Integral):

    def __add__(self, other):
        if isinstance(other, MyIntegral):
            return do_my_adding_stuff(self, other)
        elif isinstance(other, OtherTypeIKnowAbout):
            return do_my_other_adding_stuff(self, other)
        else:
            return NotImplemented

    def __radd__(self, other):
        if isinstance(other, MyIntegral):
            return do_my_adding_stuff(other, self)
        elif isinstance(other, OtherTypeIKnowAbout):
            return do_my_other_adding_stuff(other, self)
        elif isinstance(other, Integral):
            return int(other) + int(self)
        elif isinstance(other, Real):
            return float(other) + float(self)
        elif isinstance(other, Complex):
            return complex(other) + complex(self)
        else:
            return NotImplemented
```

[`Complex`](#numbers.Complex "numbers.Complex")의 서브 클래스에 대한 혼합형 연산에는 5가지 다른 경우가 있습니다. 위의 모든 코드 중 `MyIntegral`과 `OtherTypeIKnowAbout`을 참조하지 않는 코드를 “상용구(boilerplate)”라고 하겠습니다.

이 설명에서, `a`는 `A`의 인스턴스이고 `b`는 `B`의 인스턴스이며, 여기서 `A`와 `B`는 모두 [`Complex`](#numbers.Complex "numbers.Complex")의 서브 형입니다. `a + b`를 생각해 봅시다:

1. 만약 `A` 가 `b` 를 받는 [`__add__()`](../reference/datamodel.md#object.__add__ "object.__add__") 메서드를 정의했다면 모든 것이 문제없이 처리됩니다.
2. `A` 가 기본구조 코드로 진입하고 [`__add__()`](../reference/datamodel.md#object.__add__ "object.__add__")로 부터 어떤 값을 반환한다면 `B` 가 똑똑하게 정의한 [`__radd__()`](../reference/datamodel.md#object.__radd__ "object.__radd__") 메서드를 놓칠 수 있습니다. 이를 피하려면 기본구조는 `__add__()` 에서 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented") 를 반환해야 합니다. (또는 `A` 가 `__add__()` 메서드를 전혀 구현하지 않을 수도 있습니다.)
3. 그다음 `B` 의 [`__radd__()`](../reference/datamodel.md#object.__radd__ "object.__radd__") 메서드가 기회를 얻습니다. 이 메서드가 `a` 를 받을 수 있다면 모든 것이 문제없이 처리됩니다.
4. 기본구조 코드로 돌아온다면 더 시도해 볼 수 있는 메서드가 없으므로 기본적으로 수행될 구현을 작성해야 합니다.
5. `B`가 `A`의 서브 형이면, 파이썬은 `A.__add__`보다 `B.__radd__`를 먼저 시도합니다. 이것은 `A`에 대한 지식을 갖고 구현되었으므로, [`Complex`](#numbers.Complex "numbers.Complex")에 위임하기 전에 그 인스턴스들을 처리할 수 있어서 괜찮습니다.

`A`가 [`Complex`](#numbers.Complex "numbers.Complex")의 서브 형이고 `B`가 다른 지식을 공유하지 않으면서 [`Real`](#numbers.Real "numbers.Real")의 서브 형이면, 적절한 공유 연산은 내장 [`complex`](../builtins/functions.md#complex "complex")를 수반하는 것이고, 양쪽의 [`__radd__()`](../reference/datamodel.md#object.__radd__ "object.__radd__")가 모두 그곳에 도달하므로, `a+b == b+a`입니다.

대부분 주어진 어떤 형에 대한 연산은 매우 비슷하므로, 주어진 연산자의 정방향(forward) 인스턴스와 역방향(reverse) 인스턴스를 생성하는 헬퍼 함수를 정의하는 것이 유용합니다. 예를 들어 [`fractions.Fraction`](fractions.md#fractions.Fraction "fractions.Fraction") 클래스는 다음과 같이 사용합니다:

```python
def _operator_fallbacks(monomorphic_operator, fallback_operator):
    def forward(a, b):
        if isinstance(b, (int, Fraction)):
            return monomorphic_operator(a, b)
        elif isinstance(b, float):
            return fallback_operator(float(a), b)
        elif isinstance(b, complex):
            return fallback_operator(complex(a), b)
        else:
            return NotImplemented
    forward.__name__ = '__' + fallback_operator.__name__ + '__'
    forward.__doc__ = monomorphic_operator.__doc__

    def reverse(b, a):
        if isinstance(a, Rational):
            # 정수를 포함합니다.
            return monomorphic_operator(a, b)
        elif isinstance(a, Real):
            return fallback_operator(float(a), float(b))
        elif isinstance(a, Complex):
            return fallback_operator(complex(a), complex(b))
        else:
            return NotImplemented
    reverse.__name__ = '__r' + fallback_operator.__name__ + '__'
    reverse.__doc__ = monomorphic_operator.__doc__

    return forward, reverse

def _add(a, b):
    """a + b"""
    return Fraction(a.numerator * b.denominator +
                    b.numerator * a.denominator,
                    a.denominator * b.denominator)

__add__, __radd__ = _operator_fallbacks(_add, operator.add)

# ...
```
