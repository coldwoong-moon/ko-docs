<!-- 원문: https://numpy.org/doc/stable/reference/routines.logic.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 논리 함수

## 참/거짓 값 검사

|  |  |
| --- | --- |
| [`all`](https://numpy.org/doc/2.5/reference/generated/numpy.all.html#numpy.all "(numpyref에서)")(a[, axis, out, keepdims, where]) | 주어진 축을 따라 모든 배열 요소가 True로 평가되는지 검사합니다. |
| [`any`](https://numpy.org/doc/2.5/reference/generated/numpy.any.html#numpy.any "(numpyref에서)")(a[, axis, out, keepdims, where]) | 주어진 축을 따라 True로 평가되는 배열 요소가 하나라도 있는지 검사합니다. |

## 배열 내용

|  |  |
| --- | --- |
| [`isfinite`](https://numpy.org/doc/2.5/reference/generated/numpy.isfinite.html#numpy.isfinite "(numpyref에서)") |  |
| [`isinf`](https://numpy.org/doc/2.5/reference/generated/numpy.isinf.html#numpy.isinf "(numpyref에서)") |  |
| [`isnan`](https://numpy.org/doc/2.5/reference/generated/numpy.isnan.html#numpy.isnan "(numpyref에서)") |  |
| [`isnat`](https://numpy.org/doc/2.5/reference/generated/numpy.isnat.html#numpy.isnat "(numpyref에서)") |  |
| [`isneginf`](https://numpy.org/doc/2.5/reference/generated/numpy.isneginf.html#numpy.isneginf "(numpyref에서)")(x[, out]) | 음의 무한대인지 요소별로 검사하고 결과를 불리언 배열로 반환합니다. |
| [`isposinf`](https://numpy.org/doc/2.5/reference/generated/numpy.isposinf.html#numpy.isposinf "(numpyref에서)")(x[, out]) | 양의 무한대인지 요소별로 검사하고 결과를 불리언 배열로 반환합니다. |

## 배열 타입 검사

|  |  |
| --- | --- |
| [`iscomplex`](https://numpy.org/doc/2.5/reference/generated/numpy.iscomplex.html#numpy.iscomplex "(numpyref에서)")(x) | 입력 요소가 복소수이면 True인 불리언 배열을 반환합니다. |
| [`iscomplexobj`](https://numpy.org/doc/2.5/reference/generated/numpy.iscomplexobj.html#numpy.iscomplexobj "(numpyref에서)")(x) | 복소수 타입이거나 복소수 배열인지 확인합니다. |
| [`isfortran`](https://numpy.org/doc/2.5/reference/generated/numpy.isfortran.html#numpy.isfortran "(numpyref에서)")(a) | 배열이 Fortran 연속이면서 C 연속이 *아닌지* 확인합니다. |
| [`isreal`](https://numpy.org/doc/2.5/reference/generated/numpy.isreal.html#numpy.isreal "(numpyref에서)")(x) | 입력 요소가 실수이면 True인 불리언 배열을 반환합니다. |
| [`isrealobj`](https://numpy.org/doc/2.5/reference/generated/numpy.isrealobj.html#numpy.isrealobj "(numpyref에서)")(x) | x가 복소수 타입이나 복소수 배열이 아니면 True를 반환합니다. |
| [`isscalar`](https://numpy.org/doc/2.5/reference/generated/numpy.isscalar.html#numpy.isscalar "(numpyref에서)")(element) | *element*의 타입이 스칼라 타입이면 True를 반환합니다. |

## 논리 연산

|  |  |
| --- | --- |
| [`logical_and`](https://numpy.org/doc/2.5/reference/generated/numpy.logical_and.html#numpy.logical_and "(numpyref에서)") |  |
| [`logical_or`](https://numpy.org/doc/2.5/reference/generated/numpy.logical_or.html#numpy.logical_or "(numpyref에서)") |  |
| [`logical_not`](https://numpy.org/doc/2.5/reference/generated/numpy.logical_not.html#numpy.logical_not "(numpyref에서)") |  |
| [`logical_xor`](https://numpy.org/doc/2.5/reference/generated/numpy.logical_xor.html#numpy.logical_xor "(numpyref에서)") |  |

## 비교

|  |  |
| --- | --- |
| [`allclose`](https://numpy.org/doc/2.5/reference/generated/numpy.allclose.html#numpy.allclose "(numpyref에서)")(a, b[, rtol, atol, equal_nan]) | 두 배열이 허용 오차 안에서 요소별로 같으면 True를 반환합니다. |
| [`isclose`](https://numpy.org/doc/2.5/reference/generated/numpy.isclose.html#numpy.isclose "(numpyref에서)")(a, b[, rtol, atol, equal_nan]) | 두 배열이 허용 오차 안에서 요소별로 같은 위치를 나타내는 불리언 배열을 반환합니다. |
| [`array_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.array_equal.html#numpy.array_equal "(numpyref에서)")(a1, a2[, equal_nan]) | 두 배열의 형상과 요소가 같으면 True, 그렇지 않으면 False입니다. |
| [`array_equiv`](https://numpy.org/doc/2.5/reference/generated/numpy.array_equiv.html#numpy.array_equiv "(numpyref에서)")(a1, a2) | 입력 배열들의 형상이 일관되고 모든 요소가 같으면 True를 반환합니다. |

|  |  |
| --- | --- |
| [`greater`](https://numpy.org/doc/2.5/reference/generated/numpy.greater.html#numpy.greater "(numpyref에서)") |  |
| [`greater_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.greater_equal.html#numpy.greater_equal "(numpyref에서)") |  |
| [`less`](https://numpy.org/doc/2.5/reference/generated/numpy.less.html#numpy.less "(numpyref에서)") |  |
| [`less_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.less_equal.html#numpy.less_equal "(numpyref에서)") |  |
| [`equal`](https://numpy.org/doc/2.5/reference/generated/numpy.equal.html#numpy.equal "(numpyref에서)") |  |
| [`not_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.not_equal.html#numpy.not_equal "(numpyref에서)") |  |
