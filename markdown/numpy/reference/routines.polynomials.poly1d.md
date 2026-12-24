<!-- 원문: https://numpy.org/doc/stable/reference/routines.polynomials.poly1d.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Poly1d

## 기초

|  |  |
| --- | --- |
| [`poly1d`](https://numpy.org/doc/2.5/reference/generated/numpy.poly1d.html#numpy.poly1d "(numpyref에서)")(c_or_r[, r, variable]) | 1차원 다항식 클래스입니다. |
| [`polyval`](https://numpy.org/doc/2.5/reference/generated/numpy.polyval.html#numpy.polyval "(numpyref에서)")(p, x) | 특정 값에서 다항식을 평가합니다. |
| [`poly`](https://numpy.org/doc/2.5/reference/generated/numpy.poly.html#numpy.poly "(numpyref에서)")(seq_of_zeros) | 주어진 근의 시퀀스를 갖는 다항식의 계수를 구합니다. |
| [`roots`](https://numpy.org/doc/2.5/reference/generated/numpy.roots.html#numpy.roots "(numpyref에서)")(p) | p로 주어진 계수를 갖는 다항식의 근을 반환합니다. |

## 적합

|  |  |
| --- | --- |
| [`polyfit`](https://numpy.org/doc/2.5/reference/generated/numpy.polyfit.html#numpy.polyfit "(numpyref에서)")(x, y, deg[, rcond, full, w, cov]) | 최소제곱 다항식 적합입니다. |

## 미적분

|  |  |
| --- | --- |
| [`polyder`](https://numpy.org/doc/2.5/reference/generated/numpy.polyder.html#numpy.polyder "(numpyref에서)")(p[, m]) | 다항식의 지정한 차수의 도함수를 반환합니다. |
| [`polyint`](https://numpy.org/doc/2.5/reference/generated/numpy.polyint.html#numpy.polyint "(numpyref에서)")(p[, m, k]) | 다항식의 역도함수(부정적분)를 반환합니다. |

## 산술

|  |  |
| --- | --- |
| [`polyadd`](https://numpy.org/doc/2.5/reference/generated/numpy.polyadd.html#numpy.polyadd "(numpyref에서)")(a1, a2) | 두 다항식의 합을 구합니다. |
| [`polydiv`](https://numpy.org/doc/2.5/reference/generated/numpy.polydiv.html#numpy.polydiv "(numpyref에서)")(u, v) | 다항식 나눗셈의 몫과 나머지를 반환합니다. |
| [`polymul`](https://numpy.org/doc/2.5/reference/generated/numpy.polymul.html#numpy.polymul "(numpyref에서)")(a1, a2) | 두 다항식의 곱을 구합니다. |
| [`polysub`](https://numpy.org/doc/2.5/reference/generated/numpy.polysub.html#numpy.polysub "(numpyref에서)")(a1, a2) | 두 다항식의 차(뺄셈)입니다. |
