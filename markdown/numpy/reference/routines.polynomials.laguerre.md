<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.laguerre.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 라게르 급수([`numpy.polynomial.laguerre`](#module-numpy.polynomial.laguerre "numpy.polynomial.laguerre"))

이 모듈은 일반적인 산술 연산을 캡슐화하는 [`Laguerre`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.Laguerre.html) 클래스를 포함하여, 라게르 급수를 다루는 데 유용한 여러 객체(대부분 함수)를 제공합니다. (이 모듈이 그러한 다항식을 표현하고 다루는 방식에 대한 일반적인 정보는 “상위” 하위 패키지인 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")의 독스트링에 있습니다.)

## 클래스

|  |  |
| --- | --- |
| [`Laguerre`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.Laguerre.html)(coef[, domain, window, symbol]) | 라게르 급수 클래스입니다. |

## 상수

|  |  |
| --- | --- |
| [`lagdomain`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagdomain.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`lagzero`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagzero.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`lagone`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagone.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`lagx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagx.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |

## 산술

|  |  |
| --- | --- |
| [`lagadd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagadd.html)(c1, c2) | 라게르 급수를 다른 라게르 급수에 더합니다. |
| [`lagsub`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagsub.html)(c1, c2) | 라게르 급수에서 다른 라게르 급수를 뺍니다. |
| [`lagmulx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagmulx.html)(c) | 라게르 급수에 x를 곱합니다. |
| [`lagmul`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagmul.html)(c1, c2) | 라게르 급수에 다른 라게르 급수를 곱합니다. |
| [`lagdiv`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagdiv.html)(c1, c2) | 라게르 급수를 다른 라게르 급수로 나눕니다. |
| [`lagpow`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagpow.html)(c, pow[, maxpower]) | 라게르 급수를 거듭제곱합니다. |
| [`lagval`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagval.html)(x, c[, tensor]) | 점 x에서 라게르 급수를 평가합니다. |
| [`lagval2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagval2d.html)(x, y, c) | 점 (x, y)에서 2차원 라게르 급수를 평가합니다. |
| [`lagval3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagval3d.html)(x, y, z, c) | 점 (x, y, z)에서 3차원 라게르 급수를 평가합니다. |
| [`lagvalnd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagvalnd.html)(pts, c) | 여러 점에서 N차원 라게르 급수를 평가합니다. |
| [`laggrid2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.laggrid2d.html)(x, y, c) | x와 y의 데카르트 곱에서 2차원 라게르 급수를 평가합니다. |
| [`laggrid3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.laggrid3d.html)(x, y, z, c) | x, y, z의 데카르트 곱에서 3차원 라게르 급수를 평가합니다. |

## 미적분

|  |  |
| --- | --- |
| [`lagder`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagder.html)(c[, m, scl, axis]) | 라게르 급수를 미분합니다. |
| [`lagint`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagint.html)(c[, m, k, lbnd, scl, axis]) | 라게르 급수를 적분합니다. |

## 기타 함수

|  |  |
| --- | --- |
| [`lagfromroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagfromroots.html)(roots) | 주어진 근을 갖는 라게르 급수를 생성합니다. |
| [`lagroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagroots.html)(c) | 라게르 급수의 근을 계산합니다. |
| [`lagvander`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagvander.html)(x, deg) | 주어진 차수의 유사 방데르몽드 행렬입니다. |
| [`lagvander2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagvander2d.html)(x, y, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`lagvander3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagvander3d.html)(x, y, z, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`laggauss`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.laggauss.html)(deg) | 가우스-라게르 구적법입니다. |
| [`lagweight`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagweight.html)(x) | 라게르 다항식의 가중 함수입니다. |
| [`lagcompanion`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagcompanion.html)(c) | c의 동반 행렬을 반환합니다. |
| [`lagfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagfit.html)(x, y, deg[, rcond, full, w]) | 데이터에 대한 라게르 급수의 최소제곱 적합입니다. |
| [`lagtrim`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagtrim.html)(c[, tol]) | 다항식에서 "작은" "뒤쪽" 계수를 제거합니다. |
| [`lagline`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lagline.html)(off, scl) | 그래프가 직선인 라게르 급수입니다. |
| [`lag2poly`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.lag2poly.html)(c) | 라게르 급수를 다항식으로 변환합니다. |
| [`poly2lag`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.laguerre.poly2lag.html)(pol) | 다항식을 라게르 급수로 변환합니다. |

## 참고

[`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")
