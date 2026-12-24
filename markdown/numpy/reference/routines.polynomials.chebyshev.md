<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.chebyshev.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 체비쇼프 급수([`numpy.polynomial.chebyshev`](#module-numpy.polynomial.chebyshev "numpy.polynomial.chebyshev"))

이 모듈은 일반적인 산술 연산을 캡슐화하는 [`Chebyshev`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.Chebyshev.html) 클래스를 포함하여, 체비쇼프 급수를 다루는 데 유용한 여러 객체(대부분 함수)를 제공합니다. (이 모듈이 그러한 다항식을 표현하고 다루는 방식에 대한 일반적인 정보는 “상위” 하위 패키지인 [`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")의 독스트링에 있습니다.)

## 클래스

|  |  |
| --- | --- |
| [`Chebyshev`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.Chebyshev.html)(coef[, domain, window, symbol]) | 체비쇼프 급수 클래스입니다. |

## 상수

|  |  |
| --- | --- |
| [`chebdomain`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebdomain.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`chebzero`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebzero.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`chebone`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebone.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |
| [`chebx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebx.html) | ndarray(shape, dtype=None, buffer=None, offset=0, strides=None, order=None) |

## 산술

|  |  |
| --- | --- |
| [`chebadd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebadd.html)(c1, c2) | 체비쇼프 급수를 다른 체비쇼프 급수에 더합니다. |
| [`chebsub`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebsub.html)(c1, c2) | 체비쇼프 급수에서 다른 체비쇼프 급수를 뺍니다. |
| [`chebmulx`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebmulx.html)(c) | 체비쇼프 급수에 x를 곱합니다. |
| [`chebmul`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebmul.html)(c1, c2) | 체비쇼프 급수에 다른 체비쇼프 급수를 곱합니다. |
| [`chebdiv`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebdiv.html)(c1, c2) | 체비쇼프 급수를 다른 체비쇼프 급수로 나눕니다. |
| [`chebpow`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebpow.html)(c, pow[, maxpower]) | 체비쇼프 급수를 거듭제곱합니다. |
| [`chebval`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebval.html)(x, c[, tensor]) | 점 x에서 체비쇼프 급수를 평가합니다. |
| [`chebval2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebval2d.html)(x, y, c) | 점 (x, y)에서 2차원 체비쇼프 급수를 평가합니다. |
| [`chebval3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebval3d.html)(x, y, z, c) | 점 (x, y, z)에서 3차원 체비쇼프 급수를 평가합니다. |
| [`chebvalnd`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebvalnd.html)(pts, c) | 여러 점에서 N차원 체비쇼프 급수를 평가합니다. |
| [`chebgrid2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebgrid2d.html)(x, y, c) | x와 y의 데카르트 곱에서 2차원 체비쇼프 급수를 평가합니다. |
| [`chebgrid3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebgrid3d.html)(x, y, z, c) | x, y, z의 데카르트 곱에서 3차원 체비쇼프 급수를 평가합니다. |

## 미적분

|  |  |
| --- | --- |
| [`chebder`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebder.html)(c[, m, scl, axis]) | 체비쇼프 급수를 미분합니다. |
| [`chebint`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebint.html)(c[, m, k, lbnd, scl, axis]) | 체비쇼프 급수를 적분합니다. |

## 기타 함수

|  |  |
| --- | --- |
| [`chebfromroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebfromroots.html)(roots) | 주어진 근을 갖는 체비쇼프 급수를 생성합니다. |
| [`chebroots`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebroots.html)(c) | 체비쇼프 급수의 근을 계산합니다. |
| [`chebvander`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebvander.html)(x, deg) | 주어진 차수의 유사 방데르몽드 행렬입니다. |
| [`chebvander2d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebvander2d.html)(x, y, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`chebvander3d`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebvander3d.html)(x, y, z, deg) | 주어진 차수들의 유사 방데르몽드 행렬입니다. |
| [`chebgauss`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebgauss.html)(deg) | 가우스-체비쇼프 구적법입니다. |
| [`chebweight`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebweight.html)(x) | 체비쇼프 다항식의 가중 함수입니다. |
| [`chebcompanion`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebcompanion.html)(c) | c의 스케일링된 동반 행렬을 반환합니다. |
| [`chebfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebfit.html)(x, y, deg[, rcond, full, w]) | 데이터에 대한 체비쇼프 급수의 최소제곱 적합입니다. |
| [`chebpts1`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebpts1.html)(npts) | 제1종 체비쇼프 점입니다. |
| [`chebpts2`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebpts2.html)(npts) | 제2종 체비쇼프 점입니다. |
| [`chebtrim`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebtrim.html)(c[, tol]) | 다항식에서 "작은" "뒤쪽" 계수를 제거합니다. |
| [`chebline`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebline.html)(off, scl) | 그래프가 직선인 체비쇼프 급수입니다. |
| [`cheb2poly`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.cheb2poly.html)(c) | 체비쇼프 급수를 다항식으로 변환합니다. |
| [`poly2cheb`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.poly2cheb.html)(pol) | 다항식을 체비쇼프 급수로 변환합니다. |
| [`chebinterpolate`](https://numpy.org/doc/2.5/reference/generated/numpy.polynomial.chebyshev.chebinterpolate.html)(func, deg[, args]) | 제1종 체비쇼프 점에서 함수를 보간합니다. |

## 참고

[`numpy.polynomial`](routines.polynomials-package.md#module-numpy.polynomial "numpy.polynomial")

## 참고 사항

곱셈, 나눗셈, 적분, 미분의 구현은 다음 대수적 항등식을 사용합니다 [[1]](#r3f3efff98d00-1).

\[\begin{split}T_n(x) = \frac{z^n + z^{-n}}{2} \\ z\frac{dx}{dz} = \frac{z - z^{-1}}{2}.\end{split}\]

여기서

\[x = \frac{z + z^{-1}}{2}.\]

이러한 항등식을 통해 체비쇼프 급수를 유한하고 대칭적인 로랑 급수로 표현할 수 있습니다. 이 모듈에서는 이런 종류의 로랑 급수를 “z-급수(z-series)”라고 부릅니다.

## 참고 문헌

[[1](#id1)]

A. T. Benjamin, et al., “Combinatorial Trigonometry with Chebyshev
Polynomials,” *Journal of Statistical Planning and Inference 14*, 2008
(<https://web.archive.org/web/20080221202153/https://www.math.hmc.edu/~benjamin/papers/CombTrig.pdf>, pg. 4)
