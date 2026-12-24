<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.classes.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 편의 클래스 사용하기

polynomial 패키지가 제공하는 편의 클래스는 다음과 같습니다.

| 이름 | 제공하는 것 |
| --- | --- |
| [`Polynomial`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.Polynomial.html) | 거듭제곱 급수 |
| [`Chebyshev`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.Chebyshev.html) | 체비쇼프 급수 |
| [`Legendre`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.Legendre.html) | 르장드르 급수 |
| [`Laguerre`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.Laguerre.html) | 라게르 급수 |
| [`Hermite`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.Hermite.html) | 에르미트 급수 |
| [`HermiteE`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.HermiteE.html) | HermiteE 급수 |

여기서 말하는 급수는 대응하는 다항식 기저 함수에 계수를 곱한 것의 유한 합입니다. 예를 들어 거듭제곱 급수는 다음과 같은 모양이며

\[p(x) = 1 + 2x + 3x^2\]

계수는 \([1, 2, 3]\)입니다. 같은 계수를 갖는 체비쇼프 급수는 다음과 같고

\[p(x) = 1 T_0(x) + 2 T_1(x) + 3 T_2(x)\]

더 일반적으로는 다음과 같습니다

\[p(x) = \sum_{i=0}^n c_i T_i(x)\]

이 경우 \(T_n\)은 차수가 \(n\)인 체비쇼프 함수이지만, 다른 어떤 클래스의 기저 함수라도 될 수 있습니다. 모든 클래스의 규약은 계수 \(c[i]\)가 차수 i의 기저 함수와 짝을 이룬다는 것입니다.

모든 클래스는 불변이고 같은 메서드를 가지며, 특히 Python 숫자 연산자 +, -, *, //, %, divmod, **, ==, !=를 구현합니다. 마지막 두 연산자는 부동소수점 반올림 오차 때문에 다소 문제가 될 수 있습니다. 이제 NumPy 버전 1.7.0을 사용하여 여러 연산을 간단히 살펴보겠습니다.

## 기초

먼저 다뤄 볼 다항식 클래스와 다항식 인스턴스가 필요합니다. 클래스는 polynomial 패키지에서 직접 임포트하거나 해당 타입의 모듈에서 임포트할 수 있습니다. 여기서는 패키지에서 임포트하고, 친숙한 일반 Polynomial 클래스를 사용합니다:

```python
>>> from numpy.polynomial import Polynomial as P
>>> p = P([1,2,3])
>>> p
Polynomial([1., 2., 3.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

긴 버전의 출력에는 세 부분이 있다는 점에 유의하세요. 첫 번째는 계수, 두 번째는 정의역(domain), 세 번째는 창(window)입니다:

```python
>>> p.coef
array([1., 2., 3.])
>>> p.domain
array([-1.,  1.])
>>> p.window
array([-1.,  1.])
```

다항식을 출력하면 더 친숙한 형식의 다항식 표현이 나옵니다:

```python
>>> print(p)
1.0 + 2.0·x + 3.0·x²
```

다항식의 문자열 표현은 거듭제곱과 아래 첨자를 나타내기 위해 기본적으로 유니코드 문자를 사용합니다(Windows 제외). ASCII 기반 표현도 사용할 수 있습니다(Windows의 기본값). 다항식 문자열 형식은 [`set_default_printstyle`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.set_default_printstyle.html#numpy.polynomial.set_default_printstyle "(numpyref에서)") 함수를 사용하여 패키지 수준에서 전환할 수 있습니다:

```python
>>> np.polynomial.set_default_printstyle('ascii')
>>> print(p)
1.0 + 2.0 x + 3.0 x**2
```

또는 문자열 형식 지정을 사용하여 개별 다항식 인스턴스별로 제어할 수 있습니다:

```python
>>> print(f"{p:unicode}")
1.0 + 2.0·x + 3.0·x²
```

정의역과 창은 적합을 설명할 때 다루기로 하고, 지금은 이를 무시한 채 기본적인 대수 연산과 산술 연산을 살펴보겠습니다.

덧셈과 뺄셈:

```python
>>> p + p
Polynomial([2., 4., 6.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
>>> p - p
Polynomial([0.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

곱셈:

```python
>>> p * p
Polynomial([ 1.,   4.,  10.,  12.,   9.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

거듭제곱:

```python
>>> p**2
Polynomial([ 1.,   4., 10., 12.,  9.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

나눗셈:

내림 나눗셈 ‘//’가 다항식 클래스의 나눗셈 연산자이며, 이 점에서 다항식은 정수처럼 취급됩니다. Python 버전 < 3.x에서는 Python에서와 마찬가지로 ‘/’ 연산자가 ‘//’에 매핑되고, 이후 버전에서는 ‘/’가 스칼라로 나눌 때만 동작합니다. 이는 언젠가 사용 중단될 것입니다:

```python
>>> p // P([-1, 1])
Polynomial([5.,  3.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

나머지:

```python
>>> p % P([-1, 1])
Polynomial([6.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

Divmod(몫과 나머지):

```python
>>> quo, rem = divmod(p, P([-1, 1]))
>>> quo
Polynomial([5.,  3.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
>>> rem
Polynomial([6.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

평가:

```python
>>> x = np.arange(5)
>>> p(x)
array([  1.,   6.,  17.,  34.,  57.])
>>> x = np.arange(6).reshape(3,2)
>>> p(x)
array([[ 1.,   6.],
       [17.,  34.],
       [57.,  86.]])
```

치환:

x를 다항식으로 치환하고 결과를 전개합니다. 여기서는 p를 자기 자신에 대입하므로 전개한 뒤 차수가 4인 새 다항식이 됩니다. 다항식을 함수로 본다면 이는 함수의 합성입니다:

```python
>>> p(p)
Polynomial([ 6., 16., 36., 36., 27.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

근:

```python
>>> p.roots()
array([-0.33333333-0.47140452j, -0.33333333+0.47140452j])
```

Polynomial 인스턴스를 명시적으로 사용하는 것이 항상 편리하지는 않으므로, 산술 연산에서 튜플, 리스트, 배열, 스칼라는 자동으로 캐스팅됩니다:

```python
>>> p + [1, 2, 3]
Polynomial([2., 4., 6.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
>>> [1, 2, 3] * p
Polynomial([ 1.,  4., 10., 12.,  9.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
>>> p / 2
Polynomial([0.5, 1. , 1.5], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

정의역, 창 또는 클래스가 다른 다항식은 산술에서 섞어 쓸 수 없습니다:

```python
>>> from numpy.polynomial import Chebyshev as T
>>> p + P([1], domain=[0,1])
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  File "<string>", line 213, in __add__
TypeError: Domains differ
>>> p + P([1], window=[0,1])
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  File "<string>", line 215, in __add__
TypeError: Windows differ
>>> p + T([1])
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  File "<string>", line 211, in __add__
TypeError: Polynomial types differ
```

그러나 치환에는 서로 다른 타입을 사용할 수 있습니다. 실제로 Polynomial 클래스들 사이에서 타입, 정의역, 창의 캐스팅을 위한 변환은 이런 방식으로 수행됩니다:

```python
>>> p(T([0, 1]))
Chebyshev([2.5, 2. , 1.5], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

이렇게 하면 다항식 *p*가 체비쇼프 형식으로 나옵니다. 이것이 동작하는 이유는 \(T_1(x) = x\)이고 \(x\)를 \(x\)로 치환해도 원래 다항식이 변하지 않기 때문입니다. 다만 모든 곱셈과 나눗셈은 체비쇼프 급수를 사용하여 수행되므로 결과의 타입도 그에 따릅니다.

모든 다항식 인스턴스는 불변이도록 의도되었습니다. 따라서 복합 연산(`+=`, `-=` 등)과 다항식 인스턴스의 불변성을 위반하는 다른 모든 기능은 의도적으로 구현하지 않았습니다.

## 미적분

다항식 인스턴스는 적분하고 미분할 수 있습니다:

```python
>>> from numpy.polynomial import Polynomial as P
>>> p = P([2, 6])
>>> p.integ()
Polynomial([0., 2., 3.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
>>> p.integ(2)
Polynomial([0., 0., 1., 1.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

첫 번째 예제는 *p*를 한 번 적분하고, 두 번째 예제는 두 번 적분합니다. 기본적으로 적분의 하한과 적분 상수는 0이지만 둘 다 지정할 수 있습니다:

```python
>>> p.integ(lbnd=-1)
Polynomial([-1.,  2.,  3.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
>>> p.integ(lbnd=-1, k=1)
Polynomial([0., 2., 3.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

첫 번째 경우에는 적분의 하한이 -1로 설정되고 적분 상수는 0입니다. 두 번째 경우에는 적분 상수도 1로 설정됩니다. 미분은 다항식을 미분하는 횟수만이 유일한 옵션이므로 더 간단합니다:

```python
>>> p = P([1, 2, 3])
>>> p.deriv(1)
Polynomial([2., 6.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
>>> p.deriv(2)
Polynomial([6.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

## 기타 다항식 생성자

계수를 지정하여 다항식을 구성하는 것은 다항식 인스턴스를 얻는 한 가지 방법일 뿐입니다. 근을 지정하거나, 다른 다항식 타입에서 변환하거나, 최소제곱 적합을 통해 생성할 수도 있습니다. 적합은 별도의 절에서 설명하며, 나머지 방법은 아래에서 보여 줍니다:

```python
>>> from numpy.polynomial import Polynomial as P
>>> from numpy.polynomial import Chebyshev as T
>>> p = P.fromroots([1, 2, 3])
>>> p
Polynomial([-6., 11., -6.,  1.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
>>> p.convert(kind=T)
Chebyshev([-9.  , 11.75, -3.  ,  0.25], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

convert 메서드는 정의역과 창도 변환할 수 있습니다:

```python
>>> p.convert(kind=T, domain=[0, 1])
Chebyshev([-2.4375 ,  2.96875, -0.5625 ,  0.03125], domain=[0.,  1.], window=[-1.,  1.], symbol='x')
>>> p.convert(kind=P, domain=[0, 1])
Polynomial([-1.875,  2.875, -1.125,  0.125], domain=[0.,  1.], window=[-1.,  1.], symbol='x')
```

numpy 버전 >= 1.7.0에서는 *basis*와 *cast* 클래스 메서드도 사용할 수 있습니다. cast 메서드는 convert 메서드처럼 동작하고, basis 메서드는 주어진 차수의 기저 다항식을 반환합니다:

```python
>>> P.basis(3)
Polynomial([0., 0., 0., 1.], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
>>> T.cast(p)
Chebyshev([-9.  , 11.75, -3. ,  0.25], domain=[-1.,  1.], window=[-1.,  1.], symbol='x')
```

타입 간 변환은 유용할 수 있지만 일상적으로 사용하는 것은 권장하지 *않습니다*. 차수가 50인 체비쇼프 급수를 같은 차수의 Polynomial 급수로 바꿀 때의 수치 정밀도 손실 때문에 수치 평가 결과가 사실상 무작위 값이 될 수 있습니다.

## 적합

적합이야말로 편의 클래스에 *domain*과 *window* 어트리뷰트가 있는 이유입니다. 문제를 설명하기 위해 5차까지의 체비쇼프 다항식 값을 아래에 그렸습니다.

```python
>>> import matplotlib.pyplot as plt
>>> from numpy.polynomial import Chebyshev as T
>>> x = np.linspace(-1, 1, 100)
>>> for i in range(6):
...     ax = plt.plot(x, T.basis(i)(x), lw=2, label=f"$T_{i}$")
...
>>> plt.legend(loc="upper left")
>>> plt.show()
```

![../../../../numpy/_images/routines-polynomials-classes-1.png.webp](../../../numpy/_images/routines-polynomials-classes-1.png.webp)

-1 <= *x* <= 1 범위에서 이들은 +/- 1 사이에 놓인 깔끔한 등리플(equiripple) 함수입니다. 같은 그래프를 -2 <= *x* <= 2 범위에서 그리면 매우 다르게 보입니다.

```python
>>> import matplotlib.pyplot as plt
>>> from numpy.polynomial import Chebyshev as T
>>> x = np.linspace(-2, 2, 100)
>>> for i in range(6):
...     ax = plt.plot(x, T.basis(i)(x), lw=2, label=f"$T_{i}$")
...
>>> plt.legend(loc="lower right")
>>> plt.show()
```

![../../../../numpy/_images/routines-polynomials-classes-2.png.webp](../../../numpy/_images/routines-polynomials-classes-2.png.webp)

보다시피 “좋은” 부분이 무시할 수 있을 정도로 줄어들었습니다. 적합에 체비쇼프 다항식을 사용할 때는 *x*가 -1과 1 사이에 있는 영역을 사용하고자 하며, *window*가 지정하는 것이 바로 이 영역입니다. 그러나 적합할 데이터의 모든 데이터 점이 그 구간에 있을 가능성은 낮으므로, *domain*을 사용하여 데이터 점이 놓인 구간을 지정합니다. 적합을 수행할 때는 먼저 선형 변환으로 정의역을 창에 매핑하고, 매핑된 데이터 점을 사용하여 통상적인 최소제곱 적합을 수행합니다. 적합의 창과 정의역은 반환되는 급수의 일부이며, 값, 도함수 등을 계산할 때 자동으로 사용됩니다. 호출에서 지정하지 않으면 적합 루틴은 기본 창과 모든 데이터 점을 포함하는 가장 작은 정의역을 사용합니다. 아래는 잡음이 섞인 사인 곡선에 대한 적합으로 이를 보여 줍니다.

```python
>>> import numpy as np
>>> import matplotlib.pyplot as plt
>>> from numpy.polynomial import Chebyshev as T
>>> np.random.seed(11)
>>> x = np.linspace(0, 2*np.pi, 20)
>>> y = np.sin(x) + np.random.normal(scale=.1, size=x.shape)
>>> p = T.fit(x, y, 5)
>>> plt.plot(x, y, 'o')
>>> xx, yy = p.linspace()
>>> plt.plot(xx, yy, lw=2)
>>> p.domain
array([0.        ,  6.28318531])
>>> p.window
array([-1.,  1.])
>>> plt.show()
```

![../../../../numpy/_images/routines-polynomials-classes-3.png.webp](../../../numpy/_images/routines-polynomials-classes-3.png.webp)
