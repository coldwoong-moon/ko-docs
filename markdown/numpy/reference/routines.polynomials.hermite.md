<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.hermite.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 에르미트 급수, “물리학자용”([`numpy.polynomial.hermite`](#module-numpy.polynomial.hermite "numpy.polynomial.hermite"))

이 모듈은 일반적인 산술 연산을 캡슐화하는 [`Hermite`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.Hermite.html) 클래스를 포함하여, 에르미트 급수를 다루는 데 유용한 여러 객체(대부분 함수)를 제공합니다. (이 모듈이 그러한 다항식을 표현하고 다루는 방식에 대한 일반적인 정보는 “상위” 하위 패키지인 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")의 독스트링에 있습니다.)

## 클래스

|  |  |
| --- | --- |
| [`Hermite`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.Hermite.html)(coef[, domain, window, symbol]) | 에르미트 급수 클래스입니다. |

## 상수

|  |  |
| --- | --- |
| [`hermdomain`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermdomain.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`hermzero`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermzero.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`hermone`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermone.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`hermx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermx.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |

## 산술

|  |  |
| --- | --- |
| [`hermadd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermadd.html)(c1, c2) | 에르미트 급수를 다른 에르미트 급수에 더합니다. |
| [`hermsub`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermsub.html)(c1, c2) | 에르미트 급수에서 다른 에르미트 급수를 뺍니다. |
| [`hermmulx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermmulx.html)(c) | 에르미트 급수에 x를 곱합니다. |
| [`hermmul`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermmul.html)(c1, c2) | 에르미트 급수에 다른 에르미트 급수를 곱합니다. |
| [`hermdiv`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermdiv.html)(c1, c2) | 에르미트 급수를 다른 에르미트 급수로 나눕니다. |
| [`hermpow`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermpow.html)(c, pow[, maxpower]) | 에르미트 급수를 거듭제곱합니다. |
| [`hermval`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermval.html)(x, c[, tensor]) | 점 x에서 에르미트 급수를 평가합니다. |
| [`hermval2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermval2d.html)(x, y, c) | 점 (x, y)에서 2차원 에르미트 급수를 평가합니다. |
| [`hermval3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermval3d.html)(x, y, z, c) | 점 (x, y, z)에서 3차원 에르미트 급수를 평가합니다. |
| [`hermvalnd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermvalnd.html)(pts, c) | 여러 점에서 N차원 에르미트 급수를 평가합니다. |
| [`hermgrid2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermgrid2d.html)(x, y, c) | x와 y의 데카르트 곱에서 2차원 에르미트 급수를 평가합니다. |
| [`hermgrid3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermgrid3d.html)(x, y, z, c) | x, y, z의 데카르트 곱에서 3차원 에르미트 급수를 평가합니다. |

## 미적분

|  |  |
| --- | --- |
| [`hermder`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermder.html)(c[, m, scl, axis]) | 에르미트 급수를 미분합니다. |
| [`hermint`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermint.html)(c[, m, k, lbnd, scl, axis]) | 에르미트 급수를 적분합니다. |

## 기타 함수

|  |  |
| --- | --- |
| [`hermfromroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermfromroots.html)(roots) | 주어진 근을 갖는 에르미트 급수를 생성합니다. |
| [`hermroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermroots.html)(c) | 에르미트 급수의 근을 계산합니다. |
| [`hermvander`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermvander.html)(x, deg) | 주어진 차수의 유사 방데르몽드 행렬입니다. |
| [`hermvander2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermvander2d.html)(x, y, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`hermvander3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermvander3d.html)(x, y, z, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`hermgauss`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermgauss.html)(deg) | 가우스-에르미트 구적법입니다. |
| [`hermweight`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermweight.html)(x) | 에르미트 다항식의 가중 함수입니다. |
| [`hermcompanion`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermcompanion.html)(c) | c의 스케일링된 동반 행렬을 반환합니다. |
| [`hermfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermfit.html)(x, y, deg[, rcond, full, w]) | 데이터에 대한 에르미트 급수의 최소제곱 적합입니다. |
| [`hermtrim`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermtrim.html)(c[, tol]) | 다항식에서 "작은" "뒤쪽" 계수를 제거합니다. |
| [`hermline`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.hermline.html)(off, scl) | 그래프가 직선인 에르미트 급수입니다. |
| [`herm2poly`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.herm2poly.html)(c) | 에르미트 급수를 다항식으로 변환합니다. |
| [`poly2herm`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite.poly2herm.html)(pol) | 다항식을 에르미트 급수로 변환합니다. |

## 참고

[`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")
