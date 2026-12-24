<!-- 원문: https://numpy.org/doc/stable/reference/routines.logic.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 논리 함수

## 참/거짓 값 검사

|  |  |
| --- | --- |
| [`all`](generated/numpy.all.md#numpy.all "numpy.all")(a[, axis, out, keepdims, where]) | 주어진 축을 따라 모든 배열 요소가 True로 평가되는지 검사합니다. |
| [`any`](generated/numpy.any.md#numpy.any "numpy.any")(a[, axis, out, keepdims, where]) | 주어진 축을 따라 True로 평가되는 배열 요소가 하나라도 있는지 검사합니다. |

## 배열 내용

|  |  |
| --- | --- |
| [`isfinite`](generated/numpy.isfinite.md#numpy.isfinite "numpy.isfinite") |  |
| [`isinf`](generated/numpy.isinf.md#numpy.isinf "numpy.isinf") |  |
| [`isnan`](generated/numpy.isnan.md#numpy.isnan "numpy.isnan") |  |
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
| [`logical_and`](generated/numpy.logical_and.md#numpy.logical_and "numpy.logical_and") |  |
| [`logical_or`](generated/numpy.logical_or.md#numpy.logical_or "numpy.logical_or") |  |
| [`logical_not`](generated/numpy.logical_not.md#numpy.logical_not "numpy.logical_not") |  |
| [`logical_xor`](generated/numpy.logical_xor.md#numpy.logical_xor "numpy.logical_xor") |  |

## 비교

|  |  |
| --- | --- |
| [`allclose`](generated/numpy.allclose.md#numpy.allclose "numpy.allclose")(a, b[, rtol, atol, equal_nan]) | 두 배열이 허용 오차 안에서 요소별로 같으면 True를 반환합니다. |
| [`isclose`](generated/numpy.isclose.md#numpy.isclose "numpy.isclose")(a, b[, rtol, atol, equal_nan]) | 두 배열이 허용 오차 안에서 요소별로 같은 위치를 나타내는 불리언 배열을 반환합니다. |
| [`array_equal`](generated/numpy.array_equal.md#numpy.array_equal "numpy.array_equal")(a1, a2[, equal_nan]) | 두 배열의 형상과 요소가 같으면 True, 그렇지 않으면 False입니다. |
| [`array_equiv`](https://numpy.org/doc/2.5/reference/generated/numpy.array_equiv.html#numpy.array_equiv "(numpyref에서)")(a1, a2) | 입력 배열들의 형상이 일관되고 모든 요소가 같으면 True를 반환합니다. |

|  |  |
| --- | --- |
| [`greater`](generated/numpy.greater.md#numpy.greater "numpy.greater") |  |
| [`greater_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.greater_equal.html#numpy.greater_equal "(numpyref에서)") |  |
| [`less`](generated/numpy.less.md#numpy.less "numpy.less") |  |
| [`less_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.less_equal.html#numpy.less_equal "(numpyref에서)") |  |
| [`equal`](generated/numpy.equal.md#numpy.equal "numpy.equal") |  |
| [`not_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.not_equal.html#numpy.not_equal "(numpyref에서)") |  |
