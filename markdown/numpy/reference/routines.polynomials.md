<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 다항식

NumPy의 다항식은 NumPy 1.4에 도입된 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial") 패키지의 [편의 클래스](routines.polynomials.classes.md)를 사용하여 *생성*하고, *조작*하고, *적합*할 수도 있습니다.

NumPy 1.4 이전에는 [`numpy.poly1d`](https://numpy.org/doc/2.5/reference/generated/numpy.poly1d.html#numpy.poly1d "(numpyref에서)")가 주로 선택되는 클래스였으며, 하위 호환성을 유지하기 위해 지금도 사용할 수 있습니다. 그러나 더 새로운 [`polynomial 패키지`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")가 더 완전하며, 그 *편의 클래스*는 다항식 표현을 다루는 더 일관되고 더 잘 동작하는 인터페이스를 제공합니다. 따라서 새 코드에는 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")을 권장합니다.

참고

**용어**

*polynomial 모듈*이라는 용어는 `numpy.lib.polynomial`에 정의된 옛 API를 가리킵니다. 여기에는 [`numpy.poly1d`](https://numpy.org/doc/2.5/reference/generated/numpy.poly1d.html#numpy.poly1d "(numpyref에서)") 클래스와 [`numpy`](index.md#module-numpy "numpy") 네임스페이스에서 접근할 수 있는, *poly* 접두어가 붙은 다항식 함수(예: [`numpy.polyadd`](https://numpy.org/doc/2.5/reference/generated/numpy.polyadd.html#numpy.polyadd "(numpyref에서)"), [`numpy.polyval`](https://numpy.org/doc/2.5/reference/generated/numpy.polyval.html#numpy.polyval "(numpyref에서)"), [`numpy.polyfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polyfit.html#numpy.polyfit "(numpyref에서)") 등)가 포함됩니다.

*polynomial 패키지*라는 용어는 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")에 정의된 새 API를 가리키며, 여러 종류의 다항식을 위한 편의 클래스([`Polynomial`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.Polynomial.html), [`Chebyshev`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.Chebyshev.html) 등)를 포함합니다.

## [`numpy.poly1d`](https://numpy.org/doc/2.5/reference/generated/numpy.poly1d.html#numpy.poly1d "(numpyref에서)")에서 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")로 전환하기

위에서 언급했듯이 [`poly1d 클래스`](https://numpy.org/doc/2.5/reference/generated/numpy.poly1d.html#numpy.poly1d "(numpyref에서)")와 `numpy.lib.polynomial`에 정의된 관련 함수([`numpy.polyfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polyfit.html#numpy.polyfit "(numpyref에서)"), [`numpy.poly`](https://numpy.org/doc/2.5/reference/generated/numpy.poly.html#numpy.poly "(numpyref에서)") 등)는 레거시로 간주되며 새 코드에서 사용해서는 **안 됩니다**. NumPy 버전 1.4부터는 다항식을 다룰 때 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial") 패키지를 권장합니다.

### 빠른 참조

다음 표는 일반적인 작업에 대해 레거시 polynomial 모듈과 polynomial 패키지의 주요 차이점 일부를 보여 줍니다. 간결하게 표기하기 위해 [`Polynomial`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.Polynomial.html) 클래스를 임포트합니다:

```python
from numpy.polynomial import Polynomial
```

|  |  |  |
| --- | --- | --- |
| **방법…** | 레거시([`numpy.poly1d`](https://numpy.org/doc/2.5/reference/generated/numpy.poly1d.html#numpy.poly1d "(numpyref에서)")) | [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial") |
| 계수에서 다항식 객체 생성하기 [[1]](#id3) | `p = np.poly1d([1, 2, 3])` | `p = Polynomial([3, 2, 1])` |
| 근에서 다항식 객체 생성하기 | `r = np.poly([-1, 1])` `p = np.poly1d(r)` | `p = Polynomial.fromroots([-1, 1])` |
| 데이터에 차수가 `deg`인 다항식 적합하기 | `np.polyfit(x, y, deg)` | `Polynomial.fit(x, y, deg)` |
| 한 점에서 다항식 평가하기 [[2]](#id4) | `p(2.0)` 또는 `np.polyval([1, 2, 3], 2.0)` | `p(2.0)` 또는 `polyval(2.0, p.coef)` (적합 후에는 `p.convert().coef`를 사용) |

[[1](#id1)]

계수의 순서가 반대라는 점에 유의하세요

[[2](#id2)]

`fit()`으로 생성한 다항식을 평가할 때는 정의역/창 스케일링을 올바르게 처리하기 위해 `p(x)` 또는 `polyval(x, p.convert().coef)`를 사용하세요.

### 전환 가이드

`numpy.lib.polynomial`과 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial") 사이에는 큰 차이가 있습니다. 가장 중요한 차이는 다항식 표현의 계수 순서입니다. [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")의 여러 루틴은 모두 계수가 0차부터 위로 올라가는 급수를 다루며, 이는 poly1d 규약의 *역순*입니다. 이를 기억하는 쉬운 방법은 인덱스가 차수에 대응한다는 것입니다. 즉 `coef[i]`는 차수가 *i*인 항의 계수입니다.

규약의 차이가 혼란스러울 수 있지만, 레거시 다항식 API에서 새 API로 변환하는 것은 간단합니다. 예를 들어 다음은 \(x^{2} + 2x + 3\)이라는 식을 나타내는 [`numpy.poly1d`](https://numpy.org/doc/2.5/reference/generated/numpy.poly1d.html#numpy.poly1d "(numpyref에서)") 인스턴스를 같은 식을 나타내는 [`Polynomial`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.Polynomial.html) 인스턴스로 변환하는 방법을 보여 줍니다.

```python
>>> import numpy as np
```

```python
>>> p1d = np.poly1d([1, 2, 3])
>>> p = np.polynomial.Polynomial(p1d.coef[::-1])
```

`coef` 속성 외에도, polynomial 패키지의 다항식에는 `domain`과 `window` 속성이 있습니다. 이 속성들은 다항식을 데이터에 피팅할 때 가장 관련이 있지만, `domain`과 `window` 속성이 다른 다항식은 같은 것으로 간주되지 않으며 산술 연산에서 섞어 쓸 수 없다는 점에 유의해야 합니다:

```python
>>> p1 = np.polynomial.Polynomial([1, 2, 3])
>>> p1
Polynomial([1., 2., 3.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
>>> p2 = np.polynomial.Polynomial([1, 2, 3], domain=[-2, 2])
>>> p1 == p2
False
>>> p1 + p2
Traceback (most recent call last):
    ...
TypeError: Domains differ
```

`domain`과 `window` 어트리뷰트에 대한 자세한 내용은 [편의 클래스](https://numpy.org/doc/stable/reference/routines.polynomials/routines.polynomials.classes.html) 문서를 참고하세요.

레거시 polynomial 모듈과 polynomial 패키지의 또 다른 주요 차이는 다항식 적합입니다. 옛 모듈에서는 [`polyfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polyfit.html#numpy.polyfit "(numpyref에서)") 함수로 적합을 수행했습니다. polynomial 패키지에서는 `fit` 클래스 메서드를 권장합니다. 예를 들어 다음 데이터에 대한 간단한 선형 적합을 생각해 보겠습니다.

```ipython
In [1]: rng = np.random.default_rng()

In [2]: x = np.arange(10)

In [3]: y = np.arange(10) + rng.standard_normal(10)
```

레거시 polynomial 모듈에서는 [`polyfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polyfit.html#numpy.polyfit "(numpyref에서)")으로 이 데이터에 선형 적합(즉 1차 다항식)을 적용할 수 있습니다.

```ipython
In [4]: np.polyfit(x, y, deg=1)
Out[4]: array([1.010441  , 0.06362863])
```

새 다항식 API에서는 `fit` 클래스 메서드를 권장합니다.

```ipython
In [5]: p_fitted = np.polynomial.Polynomial.fit(x, y, deg=1)

In [6]: p_fitted
Out[6]: Polynomial([4.61061315, 4.54698452], domain=[0., 9.], window=[-1.,  1.], symbol='x')
```

계수는 `window`와 `domain` 사이의 선형 매핑으로 정의되는 *스케일링된 정의역에서* 주어진다는 점에 유의하세요. 스케일링되지 않은 데이터 정의역에서의 계수를 얻으려면 `convert`를 사용할 수 있습니다.

```ipython
In [7]: p_fitted.convert()
Out[7]: Polynomial([0.06362863, 1.010441  ], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

## [`polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial") 패키지 문서

polynomial 패키지는 표준 거듭제곱 급수 다항식 외에도 체비쇼프, 에르미트(두 가지 하위 유형), 라게르, 르장드르 다항식을 비롯한 여러 종류의 다항식을 추가로 제공합니다. 각각에는 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial") 네임스페이스에서 사용할 수 있는 관련 *편의 클래스*가 있으며, 종류에 관계없이 다항식을 다루는 일관된 인터페이스를 제공합니다.

- [편의 클래스 사용하기](routines.polynomials.classes.md)

각 다항식 종류별로 정의된 특정 함수에 관한 문서는 해당 모듈 문서에서 확인할 수 있습니다.

- [거듭제곱 급수(`numpy.polynomial.polynomial`)](routines.polynomials.polynomial.md)
- [체비쇼프 급수(`numpy.polynomial.chebyshev`)](routines.polynomials.chebyshev.md)
- [에르미트 급수, “물리학자용”(`numpy.polynomial.hermite`)](routines.polynomials.hermite.md)
- [HermiteE 급수, “확률론자용”(`numpy.polynomial.hermite_e`)](routines.polynomials.hermite_e.md)
- [라게르 급수(`numpy.polynomial.laguerre`)](routines.polynomials.laguerre.md)
- [르장드르 급수(`numpy.polynomial.legendre`)](routines.polynomials.legendre.md)
- [Polyutils](routines.polynomials.polyutils.md)

## 레거시 다항식 문서

- [Poly1d](routines.polynomials.poly1d.md)
  - [기초](routines.polynomials.poly1d.md#basics)
  - [적합](routines.polynomials.poly1d.md#fitting)
  - [미적분](routines.polynomials.poly1d.md#calculus)
  - [산술](routines.polynomials.poly1d.md#arithmetic)
