<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.polynomial.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 거듭제곱 급수([`numpy.polynomial.polynomial`](#module-numpy.polynomial.polynomial "numpy.polynomial.polynomial"))

이 모듈은 일반적인 산술 연산을 캡슐화하는 [`Polynomial`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.Polynomial.html) 클래스를 포함하여, 다항식을 다루는 데 유용한 여러 객체(대부분 함수)를 제공합니다. (이 모듈이 다항식 객체를 표현하고 다루는 방식에 대한 일반적인 정보는 “상위” 하위 패키지인 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")의 독스트링에 있습니다.)

## 클래스

|  |  |
| --- | --- |
| [`Polynomial`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.Polynomial.html)(coef[, domain, window, symbol]) | 거듭제곱 급수 클래스입니다. |

## 상수

|  |  |
| --- | --- |
| [`polydomain`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polydomain.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`polyzero`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyzero.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`polyone`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyone.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`polyx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyx.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |

## 산술

|  |  |
| --- | --- |
| [`polyadd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyadd.html)(c1, c2) | 다항식을 다른 다항식에 더합니다. |
| [`polysub`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polysub.html)(c1, c2) | 다항식에서 다른 다항식을 뺍니다. |
| [`polymulx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polymulx.html)(c) | 다항식에 x를 곱합니다. |
| [`polymul`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polymul.html)(c1, c2) | 다항식에 다른 다항식을 곱합니다. |
| [`polydiv`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polydiv.html)(c1, c2) | 다항식을 다른 다항식으로 나눕니다. |
| [`polypow`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polypow.html)(c, pow[, maxpower]) | 다항식을 거듭제곱합니다. |
| [`polyval`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyval.html)(x, c[, tensor]) | 점 x에서 다항식을 평가합니다. |
| [`polyval2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyval2d.html)(x, y, c) | 점 (x, y)에서 2차원 다항식을 평가합니다. |
| [`polyval3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyval3d.html)(x, y, z, c) | 점 (x, y, z)에서 3차원 다항식을 평가합니다. |
| [`polyvalnd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyvalnd.html)(pts, c) | 여러 점에서 N차원 다항식을 평가합니다. |
| [`polygrid2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polygrid2d.html)(x, y, c) | x와 y의 데카르트 곱에서 2차원 다항식을 평가합니다. |
| [`polygrid3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polygrid3d.html)(x, y, z, c) | x, y, z의 데카르트 곱에서 3차원 다항식을 평가합니다. |

## 미적분

|  |  |
| --- | --- |
| [`polyder`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyder.html)(c[, m, scl, axis]) | 다항식을 미분합니다. |
| [`polyint`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyint.html)(c[, m, k, lbnd, scl, axis]) | 다항식을 적분합니다. |

## 기타 함수

|  |  |
| --- | --- |
| [`polyfromroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyfromroots.html)(roots) | 주어진 근을 갖는 모닉(monic) 다항식을 생성합니다. |
| [`polyroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyroots.html)(c) | 다항식의 근을 계산합니다. |
| [`polyvalfromroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyvalfromroots.html)(x, r[, tensor]) | 근으로 지정한 다항식을 점 x에서 평가합니다. |
| [`polyvander`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyvander.html)(x, deg) | 주어진 차수의 방데르몽드 행렬입니다. |
| [`polyvander2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyvander2d.html)(x, y, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`polyvander3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyvander3d.html)(x, y, z, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`polycompanion`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polycompanion.html)(c) | c의 동반 행렬을 반환합니다. |
| [`polyfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyfit.html)(x, y, deg[, rcond, full, w]) | 데이터에 대한 다항식의 최소제곱 적합입니다. |
| [`polytrim`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polytrim.html)(c[, tol]) | 다항식에서 "작은" "뒤쪽" 계수를 제거합니다. |
| [`polyline`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.polynomial.polyline.html)(off, scl) | 선형 다항식을 나타내는 배열을 반환합니다. |

## 함께 보기

[`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")
