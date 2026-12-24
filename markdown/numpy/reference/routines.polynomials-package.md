<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials-package.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# [`numpy.polynomial`](#module-numpy.polynomial "numpy.polynomial")

다항식을 효율적으로 다루기 위한 하위 패키지입니다.

이 하위 패키지의 문서에서 “유한 거듭제곱 급수”, 즉 다항식(간단히 “급수”라고도 함)은 가장 낮은 차수의 항부터 가장 높은 차수의 항 순서로 놓인 다항식 계수의 1차원 numpy 배열로 표현됩니다. 예를 들어 array([1,2,3])은 `P_0 + 2*P_1 + 3*P_2`를 나타내며, 여기서 P_n은 해당 모듈에 적용되는 n차 기저 다항식입니다. 해당 모듈의 예로는 “표준” 기저를 “감싸는” [`polynomial`](routines.polynomials.polynomial.md#module-numpy.polynomial.polynomial "numpy.polynomial.polynomial")이나 [`chebyshev`](routines.polynomials.chebyshev.md#module-numpy.polynomial.chebyshev "numpy.polynomial.chebyshev")가 있습니다. 최적의 성능을 위해 인수에서의 평가를 포함한 다항식에 대한 모든 연산은 계수에 대한 연산으로 구현됩니다. 추가적인 (모듈별) 정보는 관심 있는 모듈의 독스트링에서 확인할 수 있습니다.

이 패키지는 여섯 가지 종류의 다항식 각각에 대해 *편의 클래스*(convenience class)를 제공합니다.

| **이름** | **제공하는 것** |
| --- | --- |
| [`Polynomial`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.Polynomial.html) | 거듭제곱 급수 |
| [`Chebyshev`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.Chebyshev.html) | 체비쇼프 급수 |
| [`Legendre`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.Legendre.html) | 르장드르 급수 |
| [`Laguerre`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.Laguerre.html) | 라게르 급수 |
| [`Hermite`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.Hermite.html) | 에르미트 급수 |
| [`HermiteE`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.HermiteE.html) | HermiteE 급수 |

이러한 *편의 클래스*는 서로 다른 기저의 다항식을 생성하고 조작하며 데이터를 적합하는 일관된 인터페이스를 제공합니다. 편의 클래스는 [`polynomial`](#module-numpy.polynomial "numpy.polynomial") 패키지의 권장 인터페이스이며 `numpy.polynomial` 네임스페이스에서 사용할 수 있습니다. 따라서 해당 하위 모듈로 찾아 들어갈 필요가 없습니다. 예를 들어 `np.polynomial.polynomial.Polynomial`이나 `np.polynomial.chebyshev.Chebyshev` 대신 각각 `np.polynomial.Polynomial`이나 `np.polynomial.Chebyshev`를 쓰면 됩니다. 이 클래스들은 다항식 종류별 하위 모듈에 정의된 타입별 함수보다 더 일관되고 간결한 인터페이스를 제공합니다. 예를 들어 배열 `xdata`와 `ydata`로 주어진 데이터에 차수가 `1`인 체비쇼프 다항식을 적합하려면, 다음과 같은 `fit` 클래스 메서드가:

```python
>>> from numpy.polynomial import Chebyshev
>>> xdata = [1, 2, 3, 4]
>>> ydata = [1, 4, 9, 16]
>>> c = Chebyshev.fit(xdata, ydata, deg=1)
```

`np.polynomial.chebyshev` 모듈의 다음과 같은 [`chebyshev.chebfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebfit.html) 함수보다 권장됩니다:

```python
>>> from numpy.polynomial.chebyshev import chebfit
>>> c = chebfit(xdata, ydata, deg=1)
```

자세한 내용은 [편의 클래스 사용하기](routines.polynomials.classes.md)를 참고하세요.

## 편의 클래스

다음은 여러 종류의 다항식을 나타내는 모든 클래스에 공통인 다양한 상수와 메서드의 목록입니다. 아래에서 `Poly`라는 용어는 편의 클래스 중 임의의 하나(예: [`Polynomial`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.Polynomial.html), [`Chebyshev`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.Chebyshev.html), [`Hermite`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.Hermite.html) 등)를 나타내고, 소문자 `p`는 다항식 클래스의 **인스턴스**를 나타냅니다.

### 상수

- `Poly.domain` – 기본 정의역(domain)입니다
- `Poly.window` – 기본 창(window)입니다
- `Poly.basis_name` – 기저를 나타내는 데 사용하는 문자열입니다
- `Poly.maxpower` – `p**n`이 허용되는 `n`의 최댓값입니다

### 생성

다항식 인스턴스를 생성하는 메서드입니다.

- `Poly.basis(degree)` – 주어진 차수의 기저 다항식입니다
- `Poly.identity()` – 모든 `x`에 대해 `p(x) = x`인 `p`입니다
- `Poly.fit(x, y, deg)` – 데이터 `x`, `y`에 대한 최소제곱 적합으로 계수가 결정되는 차수 `deg`의 `p`입니다
- `Poly.fromroots(roots)` – 지정한 근을 갖는 `p`입니다
- `p.copy()` – `p`의 사본을 생성합니다

### 변환

한 종류의 다항식 인스턴스를 다른 종류로 변환하는 메서드입니다.

- `p.cast(Poly)` – `p`를 `Poly` 종류의 인스턴스로 변환합니다
- `p.convert(Poly)` – `p`를 `Poly` 종류의 인스턴스로 변환하거나 `domain`과 `window` 사이를 매핑합니다

### 미적분

- `p.deriv()` – `p`의 도함수를 구합니다
- `p.integ()` – `p`를 적분합니다

### 검증

- `Poly.has_samecoef(p1, p2)` – 계수가 일치하는지 확인합니다
- `Poly.has_samedomain(p1, p2)` – 정의역이 일치하는지 확인합니다
- `Poly.has_sametype(p1, p2)` – 타입이 일치하는지 확인합니다
- `Poly.has_samewindow(p1, p2)` – 창이 일치하는지 확인합니다

### 기타

- `p.linspace()` – `domain` 안의 균등한 간격의 점에서 `x, p(x)`를 반환합니다
- `p.mapparms()` – `domain`과 `window` 사이의 선형 매핑에 대한 매개변수를 반환합니다.
- `p.roots()` – `p`의 근을 반환합니다.
- `p.trim()` – 뒤쪽 계수를 제거합니다.
- `p.cutdeg(degree)` – `p`를 주어진 차수로 자릅니다
- `p.truncate(size)` – `p`를 주어진 크기로 자릅니다

## 구성

|  |  |
| --- | --- |
| [`numpy.polynomial.set_default_printstyle`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.set_default_printstyle.html#numpy.polynomial.set_default_printstyle "(numpyref에서)")(style) | 다항식의 문자열 표현에 대한 기본 형식을 설정합니다. |
