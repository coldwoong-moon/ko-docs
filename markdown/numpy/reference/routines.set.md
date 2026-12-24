<!-- 원문: https://numpy.org/doc/stable/reference/routines.set.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 집합 루틴

## 올바른 집합 만들기

|  |  |
| --- | --- |
| [`unique`](generated/numpy.unique.md#numpy.unique "numpy.unique")(ar[, return_index, return_inverse, ...]) | 배열의 고유한 요소를 찾습니다. |
| [`unique_all`](https://numpy.org/doc/2.5/reference/generated/numpy.unique_all.html#numpy.unique_all "(numpyref에서)")(x) | 배열의 고유한 요소와 개수, 역 인덱스, 인덱스를 찾습니다. |
| [`unique_counts`](https://numpy.org/doc/2.5/reference/generated/numpy.unique_counts.html#numpy.unique_counts "(numpyref에서)")(x) | 입력 배열 *x*의 고유한 요소와 개수를 찾습니다. |
| [`unique_inverse`](https://numpy.org/doc/2.5/reference/generated/numpy.unique_inverse.html#numpy.unique_inverse "(numpyref에서)")(x) | *x*의 고유한 요소와 *x*를 복원하기 위한 인덱스를 찾습니다. |
| [`unique_values`](https://numpy.org/doc/2.5/reference/generated/numpy.unique_values.html#numpy.unique_values "(numpyref에서)")(x) | 입력 배열 *x*의 고유한 요소를 반환합니다. |

## 불리언 연산

|  |  |
| --- | --- |
| [`intersect1d`](generated/numpy.intersect1d.md#numpy.intersect1d "numpy.intersect1d")(ar1, ar2[, assume_unique, ...]) | 두 배열의 교집합을 찾습니다. |
| [`isin`](generated/numpy.isin.md#numpy.isin "numpy.isin")(element, test_elements[, ...]) | *element*에 대해서만 브로드캐스팅하면서 `element in test_elements`를 계산합니다. |
| [`setdiff1d`](generated/numpy.setdiff1d.md#numpy.setdiff1d "numpy.setdiff1d")(ar1, ar2[, assume_unique]) | 두 배열의 차집합을 찾습니다. |
| [`setxor1d`](https://numpy.org/doc/2.5/reference/generated/numpy.setxor1d.html#numpy.setxor1d "(numpyref에서)")(ar1, ar2[, assume_unique]) | 두 배열의 대칭 차집합(배타적 논리합)을 찾습니다. |
| [`union1d`](generated/numpy.union1d.md#numpy.union1d "numpy.union1d")(ar1, ar2) | 두 배열의 합집합을 찾습니다. |
