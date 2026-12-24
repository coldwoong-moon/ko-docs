<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.legendre.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 르장드르 급수([`numpy.polynomial.legendre`](#module-numpy.polynomial.legendre "numpy.polynomial.legendre"))

이 모듈은 일반적인 산술 연산을 캡슐화하는 [`Legendre`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.Legendre.html) 클래스를 포함하여, 르장드르 급수를 다루는 데 유용한 여러 객체(대부분 함수)를 제공합니다. (이 모듈이 그러한 다항식을 표현하고 다루는 방식에 대한 일반적인 정보는 “상위” 하위 패키지인 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")의 독스트링에 있습니다.)

## 클래스

|  |  |
| --- | --- |
| [`Legendre`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.Legendre.html)(coef[, domain, window, symbol]) | 르장드르 급수 클래스입니다. |

## 상수

|  |  |
| --- | --- |
| [`legdomain`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legdomain.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`legzero`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legzero.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`legone`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legone.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`legx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legx.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |

## 산술

|  |  |
| --- | --- |
| [`legadd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legadd.html)(c1, c2) | 르장드르 급수를 다른 르장드르 급수에 더합니다. |
| [`legsub`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legsub.html)(c1, c2) | 르장드르 급수에서 다른 르장드르 급수를 뺍니다. |
| [`legmulx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legmulx.html)(c) | 르장드르 급수에 x를 곱합니다. |
| [`legmul`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legmul.html)(c1, c2) | 르장드르 급수에 다른 르장드르 급수를 곱합니다. |
| [`legdiv`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legdiv.html)(c1, c2) | 르장드르 급수를 다른 르장드르 급수로 나눕니다. |
| [`legpow`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legpow.html)(c, pow[, maxpower]) | 르장드르 급수를 거듭제곱합니다. |
| [`legval`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legval.html)(x, c[, tensor]) | 점 x에서 르장드르 급수를 평가합니다. |
| [`legval2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legval2d.html)(x, y, c) | 점 (x, y)에서 2차원 르장드르 급수를 평가합니다. |
| [`legval3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legval3d.html)(x, y, z, c) | 점 (x, y, z)에서 3차원 르장드르 급수를 평가합니다. |
| [`legvalnd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legvalnd.html)(pts, c) | 여러 점에서 N차원 르장드르 급수를 평가합니다. |
| [`leggrid2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.leggrid2d.html)(x, y, c) | x와 y의 데카르트 곱에서 2차원 르장드르 급수를 평가합니다. |
| [`leggrid3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.leggrid3d.html)(x, y, z, c) | x, y, z의 데카르트 곱에서 3차원 르장드르 급수를 평가합니다. |

## 미적분

|  |  |
| --- | --- |
| [`legder`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legder.html)(c[, m, scl, axis]) | 르장드르 급수를 미분합니다. |
| [`legint`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legint.html)(c[, m, k, lbnd, scl, axis]) | 르장드르 급수를 적분합니다. |

## 기타 함수

|  |  |
| --- | --- |
| [`legfromroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legfromroots.html)(roots) | 주어진 근을 갖는 르장드르 급수를 생성합니다. |
| [`legroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legroots.html)(c) | 르장드르 급수의 근을 계산합니다. |
| [`legvander`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legvander.html)(x, deg) | 주어진 차수의 유사 방데르몽드 행렬입니다. |
| [`legvander2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legvander2d.html)(x, y, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`legvander3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legvander3d.html)(x, y, z, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`leggauss`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.leggauss.html)(deg) | 가우스-르장드르 구적법입니다. |
| [`legweight`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legweight.html)(x) | 르장드르 다항식의 가중 함수입니다. |
| [`legcompanion`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legcompanion.html)(c) | c의 스케일링된 동반 행렬을 반환합니다. |
| [`legfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legfit.html)(x, y, deg[, rcond, full, w]) | 데이터에 대한 르장드르 급수의 최소제곱 적합입니다. |
| [`legtrim`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legtrim.html)(c[, tol]) | 다항식에서 "작은" "뒤쪽" 계수를 제거합니다. |
| [`legline`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.legline.html)(off, scl) | 그래프가 직선인 르장드르 급수입니다. |
| [`leg2poly`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.leg2poly.html)(c) | 르장드르 급수를 다항식으로 변환합니다. |
| [`poly2leg`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.legendre.poly2leg.html)(pol) | 다항식을 르장드르 급수로 변환합니다. |

## 참고

numpy.polynomial
