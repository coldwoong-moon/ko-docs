<!-- 원문: https://numpy.org/doc/stable/reference/routines.sort.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 정렬, 검색, 개수 세기

## 정렬

|  |  |
| --- | --- |
| [`sort`](generated/numpy.sort.md#numpy.sort "numpy.sort")(a[, axis, kind, order, stable, descending]) | 배열의 정렬된 사본을 반환합니다. |
| [`lexsort`](https://numpy.org/doc/2.5/reference/generated/numpy.lexsort.html#numpy.lexsort "(numpyref에서)")(keys[, axis]) | 키의 시퀀스를 사용하여 간접 안정 정렬을 수행합니다. |
| [`argsort`](generated/numpy.argsort.md#numpy.argsort "numpy.argsort")(a[, axis, kind, order, stable, ...]) | 배열을 정렬하는 인덱스를 반환합니다. |
| [`ndarray.sort`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.sort.html#numpy.ndarray.sort "(numpyref에서)")([axis, kind, order, stable, ...]) | 배열을 제자리에서 정렬합니다. |
| [`sort_complex`](https://numpy.org/doc/2.5/reference/generated/numpy.sort_complex.html#numpy.sort_complex "(numpyref에서)")(a) | 복소수 배열을 실수부를 먼저, 그다음 허수부를 사용하여 정렬합니다. |
| [`partition`](https://numpy.org/doc/2.5/reference/generated/numpy.partition.html#numpy.partition "(numpyref에서)")(a, kth[, axis, kind, order]) | 배열의 파티션된 사본을 반환합니다. |
| [`argpartition`](https://numpy.org/doc/2.5/reference/generated/numpy.argpartition.html#numpy.argpartition "(numpyref에서)")(a, kth[, axis, kind, order]) | *kind* 키워드로 지정한 알고리즘을 사용하여 주어진 축을 따라 간접 파티션을 수행합니다. |

## 검색

|  |  |
| --- | --- |
| [`argmax`](generated/numpy.argmax.md#numpy.argmax "numpy.argmax")(a[, axis, out, keepdims]) | 축을 따라 최댓값의 인덱스를 반환합니다. |
| [`nanargmax`](https://numpy.org/doc/2.5/reference/generated/numpy.nanargmax.html#numpy.nanargmax "(numpyref에서)")(a[, axis, out, keepdims]) | NaN을 무시하고 지정한 축에서 최댓값의 인덱스를 반환합니다. |
| [`argmin`](generated/numpy.argmin.md#numpy.argmin "numpy.argmin")(a[, axis, out, keepdims]) | 축을 따라 최솟값의 인덱스를 반환합니다. |
| [`nanargmin`](https://numpy.org/doc/2.5/reference/generated/numpy.nanargmin.html#numpy.nanargmin "(numpyref에서)")(a[, axis, out, keepdims]) | NaN을 무시하고 지정한 축에서 최솟값의 인덱스를 반환합니다. |
| [`argwhere`](generated/numpy.argwhere.md#numpy.argwhere "numpy.argwhere")(a) | 0이 아닌 배열 요소의 인덱스를 요소별로 묶어 찾습니다. |
| [`nonzero`](generated/numpy.nonzero.md#numpy.nonzero "numpy.nonzero")(a) | 0이 아닌 요소의 인덱스를 반환합니다. |
| [`flatnonzero`](generated/numpy.flatnonzero.md#numpy.flatnonzero "numpy.flatnonzero")(a) | a의 평탄화된 버전에서 0이 아닌 인덱스를 반환합니다. |
| [`where`](generated/numpy.where.md#numpy.where "numpy.where")(condition, [x, y], /) | *condition*에 따라 *x* 또는 *y*에서 선택한 요소를 반환합니다. |
| [`searchsorted`](generated/numpy.searchsorted.md#numpy.searchsorted "numpy.searchsorted")(a, v[, side, sorter]) | 순서를 유지하기 위해 요소를 삽입해야 할 인덱스를 찾습니다. |
| [`extract`](https://numpy.org/doc/2.5/reference/generated/numpy.extract.html#numpy.extract "(numpyref에서)")(condition, arr) | 어떤 조건을 만족하는 배열의 요소를 반환합니다. |

## 개수 세기

|  |  |
| --- | --- |
| [`count_nonzero`](generated/numpy.count_nonzero.md#numpy.count_nonzero "numpy.count_nonzero")(a[, axis, keepdims]) | 배열 `a`에서 0이 아닌 값의 수를 셉니다. |
