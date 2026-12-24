<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.searchsorted.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.searchsorted

**numpy.searchsorted(*a*, *v*, *side='left'*, *sorter=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L1459-L1539)**
  순서를 유지하기 위해 요소를 삽입해야 할 인덱스를 찾습니다.

  *v*의 대응하는 요소를 해당 인덱스 앞에 삽입해도 *a*의 순서가 유지되도록 하는, 정렬된 배열 *a*에서의 인덱스를 찾습니다.

  *a*가 정렬되어 있다고 가정하면 다음과 같습니다.

  | *side* | 반환되는 인덱스 *i*가 만족하는 조건 |
  | --- | --- |
  | left | `a[i-1] < v <= a[i]` |
  | right | `a[i-1] <= v < a[i]` |

  **매개변수:**
    **a : 1-D array_like**
      입력 배열입니다. *sorter*가 None이면 오름차순으로 정렬되어 있어야 하고, 그렇지 않으면 *sorter*가 이 배열을 정렬하는 인덱스의 배열이어야 합니다.

    **v : array_like**
      *a*에 삽입할 값입니다.

    **side : {‘left’, ‘right’}, optional**
      ‘left’이면 찾은 적합한 위치 중 첫 번째의 인덱스를 제공합니다. ‘right’이면 그러한 인덱스 중 마지막 것을 반환합니다. 적합한 인덱스가 없으면 0 또는 N(N은 *a*의 길이)을 반환합니다.

    **sorter : 1-D array_like, optional**
      배열 a를 오름차순으로 정렬하는 정수 인덱스의 선택적 배열입니다. 보통 argsort의 결과입니다.

  **반환값:**
    **indices : int or array of ints**
      *v*와 형상이 같은 삽입 지점의 배열이며, *v*가 스칼라이면 정수입니다.

  더 보기

  **[`sort`](numpy.sort.md#numpy.sort "numpy.sort")**
    배열의 정렬된 사본을 반환합니다.

  **[`histogram`](numpy.histogram.md#numpy.histogram "numpy.histogram")**
    1차원 데이터에서 히스토그램을 만듭니다.

  참고 사항

  필요한 삽입 지점을 찾는 데 이진 탐색을 사용합니다.

  NumPy 1.4.0부터 [`searchsorted`](#numpy.searchsorted "numpy.searchsorted")는 [`nan`](../constants.md#numpy.nan "numpy.nan") 값이 있는 실수/복소수 배열에서도 동작합니다. 확장된 정렬 순서는 [`sort`](numpy.sort.md#numpy.sort "numpy.sort")에 문서화되어 있습니다.

  이 함수는 내장 Python 함수 [`bisect.bisect_left`](../../../python/library/bisect.md#bisect.bisect_left "(in Python v3.15)") (`side='left'`) 및 [`bisect.bisect_right`](../../../python/library/bisect.md#bisect.bisect_right "(in Python v3.15)") (`side='right'`)와 같은 알고리즘을 사용하며, *v* 인수에 대해 벡터화되어 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.searchsorted([11,12,13,14,15], 13)
  2
  >>> np.searchsorted([11,12,13,14,15], 13, side='right')
  3
  >>> np.searchsorted([11,12,13,14,15], [-10, 20, 12, 13])
  array([0, 5, 1, 2])
  ```

  *sorter*를 사용하면 반환되는 인덱스는 *a* 자체가 아니라 *a*를 정렬한 배열을 가리킵니다.

  ```python
  >>> a = np.array([40, 10, 20, 30])
  >>> sorter = np.argsort(a)
  >>> sorter
  array([1, 2, 3, 0])  # Indices that would sort the array 'a'
  >>> result = np.searchsorted(a, 25, sorter=sorter)
  >>> result
  2
  >>> a[sorter[result]]
  30  # The element at index 2 of the sorted array is 30.
  ```
