<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.hermite_e.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# HermiteE 급수, “확률론자용”([`numpy.polynomial.hermite_e`](#module-numpy.polynomial.hermite_e "numpy.polynomial.hermite_e"))

이 모듈은 일반적인 산술 연산을 캡슐화하는 [`HermiteE`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.HermiteE.html) 클래스를 포함하여, Hermite_e 급수를 다루는 데 유용한 여러 객체(대부분 함수)를 제공합니다. (이 모듈이 그러한 다항식을 표현하고 다루는 방식에 대한 일반적인 정보는 “상위” 하위 패키지인 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")의 독스트링에 있습니다.)

## 클래스

|  |  |
| --- | --- |
| [`HermiteE`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.HermiteE.html)(coef[, domain, window, symbol]) | HermiteE 급수 클래스입니다. |

## 상수

|  |  |
| --- | --- |
| [`hermedomain`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermedomain.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`hermezero`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermezero.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`hermeone`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermeone.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`hermex`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermex.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |

## 산술

|  |  |
| --- | --- |
| [`hermeadd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermeadd.html)(c1, c2) | 에르미트 급수를 다른 에르미트 급수에 더합니다. |
| [`hermesub`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermesub.html)(c1, c2) | 에르미트 급수에서 다른 에르미트 급수를 뺍니다. |
| [`hermemulx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermemulx.html)(c) | 에르미트 급수에 x를 곱합니다. |
| [`hermemul`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermemul.html)(c1, c2) | 에르미트 급수에 다른 에르미트 급수를 곱합니다. |
| [`hermediv`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermediv.html)(c1, c2) | 에르미트 급수를 다른 에르미트 급수로 나눕니다. |
| [`hermepow`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermepow.html)(c, pow[, maxpower]) | 에르미트 급수를 거듭제곱합니다. |
| [`hermeval`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermeval.html)(x, c[, tensor]) | 점 x에서 HermiteE 급수를 평가합니다. |
| [`hermeval2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermeval2d.html)(x, y, c) | 점 (x, y)에서 2차원 HermiteE 급수를 평가합니다. |
| [`hermeval3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermeval3d.html)(x, y, z, c) | 점 (x, y, z)에서 3차원 Hermite_e 급수를 평가합니다. |
| [`hermevalnd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermevalnd.html)(pts, c) | 여러 점에서 N차원 Hermite_e 급수를 평가합니다. |
| [`hermegrid2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermegrid2d.html)(x, y, c) | x와 y의 데카르트 곱에서 2차원 HermiteE 급수를 평가합니다. |
| [`hermegrid3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermegrid3d.html)(x, y, z, c) | x, y, z의 데카르트 곱에서 3차원 HermiteE 급수를 평가합니다. |

## 미적분

|  |  |
| --- | --- |
| [`hermeder`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermeder.html)(c[, m, scl, axis]) | Hermite_e 급수를 미분합니다. |
| [`hermeint`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermeint.html)(c[, m, k, lbnd, scl, axis]) | Hermite_e 급수를 적분합니다. |

## 기타 함수

|  |  |
| --- | --- |
| [`hermefromroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermefromroots.html)(roots) | 주어진 근을 갖는 HermiteE 급수를 생성합니다. |
| [`hermeroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermeroots.html)(c) | HermiteE 급수의 근을 계산합니다. |
| [`hermevander`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermevander.html)(x, deg) | 주어진 차수의 유사 방데르몽드 행렬입니다. |
| [`hermevander2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermevander2d.html)(x, y, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`hermevander3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermevander3d.html)(x, y, z, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`hermegauss`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermegauss.html)(deg) | 가우스-HermiteE 구적법입니다. |
| [`hermeweight`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermeweight.html)(x) | Hermite_e 다항식의 가중 함수입니다. |
| [`hermecompanion`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermecompanion.html)(c) | c의 스케일링된 동반 행렬을 반환합니다. |
| [`hermefit`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermefit.html)(x, y, deg[, rcond, full, w]) | 데이터에 대한 에르미트 급수의 최소제곱 적합입니다. |
| [`hermetrim`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermetrim.html)(c[, tol]) | 다항식에서 "작은" "뒤쪽" 계수를 제거합니다. |
| [`hermeline`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.hermeline.html)(off, scl) | 그래프가 직선인 에르미트 급수입니다. |
| [`herme2poly`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.herme2poly.html)(c) | 에르미트 급수를 다항식으로 변환합니다. |
| [`poly2herme`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.hermite_e.poly2herme.html)(pol) | 다항식을 에르미트 급수로 변환합니다. |

## 참고

[`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")
