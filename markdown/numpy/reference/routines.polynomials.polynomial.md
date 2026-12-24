<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.polynomial.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 거듭제곱 급수([`numpy.polynomial.polynomial`](#module-numpy.polynomial.polynomial "numpy.polynomial.polynomial"))

이 모듈은 일반적인 산술 연산을 캡슐화하는 `Polynomial` 클래스를 포함하여, 다항식을 다루는 데 유용한 여러 객체(대부분 함수)를 제공합니다. (이 모듈이 다항식 객체를 표현하고 다루는 방식에 대한 일반적인 정보는 “상위” 하위 패키지인 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")의 독스트링에 있습니다.)

## 클래스

|  |  |
| --- | --- |
| `Polynomial`(coef[, domain, window, symbol]) | 거듭제곱 급수 클래스입니다. |

## 상수

|  |  |
| --- | --- |
| `polydomain` | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| `polyzero` | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| `polyone` | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| `polyx` | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |

## 산술

|  |  |
| --- | --- |
| `polyadd`(c1, c2) | 다항식을 다른 다항식에 더합니다. |
| `polysub`(c1, c2) | 다항식에서 다른 다항식을 뺍니다. |
| `polymulx`(c) | 다항식에 x를 곱합니다. |
| `polymul`(c1, c2) | 다항식에 다른 다항식을 곱합니다. |
| `polydiv`(c1, c2) | 다항식을 다른 다항식으로 나눕니다. |
| `polypow`(c, pow[, maxpower]) | 다항식을 거듭제곱합니다. |
| `polyval`(x, c[, tensor]) | 점 x에서 다항식을 평가합니다. |
| `polyval2d`(x, y, c) | 점 (x, y)에서 2차원 다항식을 평가합니다. |
| `polyval3d`(x, y, z, c) | 점 (x, y, z)에서 3차원 다항식을 평가합니다. |
| `polyvalnd`(pts, c) | 여러 점에서 N차원 다항식을 평가합니다. |
| `polygrid2d`(x, y, c) | x와 y의 데카르트 곱에서 2차원 다항식을 평가합니다. |
| `polygrid3d`(x, y, z, c) | x, y, z의 데카르트 곱에서 3차원 다항식을 평가합니다. |

## 미적분

|  |  |
| --- | --- |
| `polyder`(c[, m, scl, axis]) | 다항식을 미분합니다. |
| `polyint`(c[, m, k, lbnd, scl, axis]) | 다항식을 적분합니다. |

## 기타 함수

|  |  |
| --- | --- |
| `polyfromroots`(roots) | 주어진 근을 갖는 모닉(monic) 다항식을 생성합니다. |
| `polyroots`(c) | 다항식의 근을 계산합니다. |
| `polyvalfromroots`(x, r[, tensor]) | 근으로 지정한 다항식을 점 x에서 평가합니다. |
| `polyvander`(x, deg) | 주어진 차수의 방데르몽드 행렬입니다. |
| `polyvander2d`(x, y, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| `polyvander3d`(x, y, z, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| `polycompanion`(c) | c의 동반 행렬을 반환합니다. |
| `polyfit`(x, y, deg[, rcond, full, w]) | 데이터에 대한 다항식의 최소제곱 적합입니다. |
| `polytrim`(c[, tol]) | 다항식에서 "작은" "뒤쪽" 계수를 제거합니다. |
| `polyline`(off, scl) | 선형 다항식을 나타내는 배열을 반환합니다. |

## 함께 보기

[`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")
