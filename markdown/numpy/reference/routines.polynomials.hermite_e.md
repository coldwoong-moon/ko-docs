<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.hermite_e.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# HermiteE 급수, “확률론자용”([`numpy.polynomial.hermite_e`](#module-numpy.polynomial.hermite_e "numpy.polynomial.hermite_e"))

이 모듈은 일반적인 산술 연산을 캡슐화하는 `HermiteE` 클래스를 포함하여, Hermite_e 급수를 다루는 데 유용한 여러 객체(대부분 함수)를 제공합니다. (이 모듈이 그러한 다항식을 표현하고 다루는 방식에 대한 일반적인 정보는 “상위” 하위 패키지인 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")의 독스트링에 있습니다.)

## 클래스

|  |  |
| --- | --- |
| `HermiteE`(coef[, domain, window, symbol]) | HermiteE 급수 클래스입니다. |

## 상수

|  |  |
| --- | --- |
| `hermedomain` | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| `hermezero` | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| `hermeone` | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| `hermex` | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |

## 산술

|  |  |
| --- | --- |
| `hermeadd`(c1, c2) | 에르미트 급수를 다른 에르미트 급수에 더합니다. |
| `hermesub`(c1, c2) | 에르미트 급수에서 다른 에르미트 급수를 뺍니다. |
| `hermemulx`(c) | 에르미트 급수에 x를 곱합니다. |
| `hermemul`(c1, c2) | 에르미트 급수에 다른 에르미트 급수를 곱합니다. |
| `hermediv`(c1, c2) | 에르미트 급수를 다른 에르미트 급수로 나눕니다. |
| `hermepow`(c, pow[, maxpower]) | 에르미트 급수를 거듭제곱합니다. |
| `hermeval`(x, c[, tensor]) | 점 x에서 HermiteE 급수를 평가합니다. |
| `hermeval2d`(x, y, c) | 점 (x, y)에서 2차원 HermiteE 급수를 평가합니다. |
| `hermeval3d`(x, y, z, c) | 점 (x, y, z)에서 3차원 Hermite_e 급수를 평가합니다. |
| `hermevalnd`(pts, c) | 여러 점에서 N차원 Hermite_e 급수를 평가합니다. |
| `hermegrid2d`(x, y, c) | x와 y의 데카르트 곱에서 2차원 HermiteE 급수를 평가합니다. |
| `hermegrid3d`(x, y, z, c) | x, y, z의 데카르트 곱에서 3차원 HermiteE 급수를 평가합니다. |

## 미적분

|  |  |
| --- | --- |
| `hermeder`(c[, m, scl, axis]) | Hermite_e 급수를 미분합니다. |
| `hermeint`(c[, m, k, lbnd, scl, axis]) | Hermite_e 급수를 적분합니다. |

## 기타 함수

|  |  |
| --- | --- |
| `hermefromroots`(roots) | 주어진 근을 갖는 HermiteE 급수를 생성합니다. |
| `hermeroots`(c) | HermiteE 급수의 근을 계산합니다. |
| `hermevander`(x, deg) | 주어진 차수의 유사 방데르몽드 행렬입니다. |
| `hermevander2d`(x, y, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| `hermevander3d`(x, y, z, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| `hermegauss`(deg) | 가우스-HermiteE 구적법입니다. |
| `hermeweight`(x) | Hermite_e 다항식의 가중 함수입니다. |
| `hermecompanion`(c) | c의 스케일링된 동반 행렬을 반환합니다. |
| `hermefit`(x, y, deg[, rcond, full, w]) | 데이터에 대한 에르미트 급수의 최소제곱 적합입니다. |
| `hermetrim`(c[, tol]) | 다항식에서 "작은" "뒤쪽" 계수를 제거합니다. |
| `hermeline`(off, scl) | 그래프가 직선인 에르미트 급수입니다. |
| `herme2poly`(c) | 에르미트 급수를 다항식으로 변환합니다. |
| `poly2herme`(pol) | 다항식을 에르미트 급수로 변환합니다. |

## 참고

[`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")
