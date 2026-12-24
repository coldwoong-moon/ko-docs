<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.argsort.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.argsort

**numpy.argsort(*a*, *axis=-1*, *kind=None*, *order=None*, *, *stable=None*, *descending=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L1115-L1253)**
  배열을 정렬하는 인덱스를 반환합니다.

  *kind* 키워드로 지정한 알고리즘을 사용하여 주어진 축을 따라 간접 정렬을 수행합니다. 주어진 축을 따라 데이터를 정렬된 순서로 인덱싱하는, *a*와 형상이 같은 인덱스 배열을 반환합니다.

  **매개변수:**
    **a : array_like**
      정렬할 배열입니다.

    **axis : int or None, optional**
      정렬할 축입니다. 기본값은 -1(마지막 축)입니다. None이면 평탄화된 배열을 사용합니다.

    **kind : {‘quicksort’, ‘mergesort’, ‘heapsort’, ‘stable’}, optional**
      정렬 알고리즘입니다. 기본값은 ‘quicksort’입니다. ‘stable’과 ‘mergesort’는 모두 내부적으로 timsort를 사용하며, 일반적으로 실제 구현은 데이터 타입에 따라 다르다는 점에 유의하세요. ‘mergesort’ 옵션은 이전 버전과의 호환성을 위해 유지됩니다.

    **order : str or list of str, optional**
      *a*가 필드가 정의된 배열이면 이 인수는 어떤 필드를 첫 번째, 두 번째 등으로 비교할지 지정합니다. 단일 필드는 문자열로 지정할 수 있습니다. 모든 필드를 지정할 필요는 없지만, 지정하지 않은 필드도 순위가 같을 때 우열을 가리기 위해 dtype에 나오는 순서대로 사용됩니다.

    **stable : bool, 선택 사항**
      정렬 안정성입니다. `True`이면 반환되는 배열은 비교 결과가 같은 `a` 값의 상대적 순서를 유지합니다. `False` 또는 `None`이면 이를 보장하지 않습니다. 내부적으로 이 옵션은 `kind='stable'`을 선택합니다. 기본값: `None`.

      버전 2.0.0에 추가.

    **descending : bool, 선택 사항**
      정렬 순서입니다. `True`이면 반환되는 배열이 내림차순으로 정렬됩니다. `False` 또는 `None`이면 반환되는 배열이 오름차순으로 정렬됩니다. 두 순서 모두에서 NaN인 값은 끝에 정렬됩니다. 기본값: `None`.

      버전 2.5.0에 추가.

  **반환값:**
    **index_array : ndarray, int**
      지정한 *axis*를 따라 *a*를 정렬하는 인덱스의 배열입니다. *a*가 1차원이면 `a[index_array]`는 정렬된 *a*를 만듭니다. 더 일반적으로, `np.take_along_axis(a, index_array, axis=axis)`는 차원 수와 관계없이 항상 정렬된 *a*를 만듭니다.

  더 보기

  **[`sort`](numpy.sort.md#numpy.sort "numpy.sort")**
    사용되는 정렬 알고리즘을 설명합니다.

  **[`lexsort`](https://numpy.org/doc/2.5/reference/generated/numpy.lexsort.html#numpy.lexsort "(numpyref에서)")**
    여러 키를 사용하는 간접 안정 정렬입니다.

  **[`ndarray.sort`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.sort.html#numpy.ndarray.sort "(numpyref에서)")**
    제자리 정렬입니다.

  **[`argpartition`](https://numpy.org/doc/2.5/reference/generated/numpy.argpartition.html#numpy.argpartition "(numpyref에서)")**
    간접 부분 정렬입니다.

  **[`take_along_axis`](numpy.take_along_axis.md#numpy.take_along_axis "numpy.take_along_axis")**
    argsort에서 얻은 `index_array`를 배열에 적용하여 sort를 호출한 것과 같은 결과를 얻습니다.

  참고 사항

  여러 정렬 알고리즘에 대한 참고 사항은 [`sort`](numpy.sort.md#numpy.sort "numpy.sort")를 참고하세요.

  NumPy 1.4.0부터 [`argsort`](#numpy.argsort "numpy.argsort")는 nan 값을 포함하는 실수/복소수 배열에서도 작동합니다. 확장된 정렬 순서는 [`sort`](numpy.sort.md#numpy.sort "numpy.sort")에 설명되어 있습니다.

  예제

  1차원 배열:

  ```python
  >>> import numpy as np
  >>> x = np.array([3, 1, 2])
  >>> np.argsort(x)
  array([1, 2, 0])
  ```

  2차원 배열:

  ```python
  >>> x = np.array([[0, 3], [2, 2]])
  >>> x
  array([[0, 3],
         [2, 2]])
  ```

  ```python
  >>> ind = np.argsort(x, axis=0)  # sorts along first axis (down)
  >>> ind
  array([[0, 1],
         [1, 0]])
  >>> np.take_along_axis(x, ind, axis=0)  # same as np.sort(x, axis=0)
  array([[0, 2],
         [2, 3]])
  ```

  ```python
  >>> ind = np.argsort(x, axis=1)  # sorts along last axis (across)
  >>> ind
  array([[0, 1],
         [0, 1]])
  >>> np.take_along_axis(x, ind, axis=1)  # same as np.sort(x, axis=1)
  array([[0, 3],
         [2, 2]])
  ```

  N차원 배열에서 정렬된 요소의 인덱스:

  ```python
  >>> ind = np.unravel_index(np.argsort(x, axis=None), x.shape)
  >>> ind
  (array([0, 1, 1, 0]), array([0, 0, 1, 1]))
  >>> x[ind]  # same as np.sort(x, axis=None)
  array([0, 2, 2, 3])
  ```

  키를 사용한 정렬:

  ```python
  >>> x = np.array([(1, 0), (0, 1)], dtype=[('x', '<i4'), ('y', '<i4')])
  >>> x
  array([(1, 0), (0, 1)],
        dtype=[('x', '<i4'), ('y', '<i4')])
  ```

  ```python
  >>> np.argsort(x, order=('x','y'))
  array([1, 0])
  ```

  ```python
  >>> np.argsort(x, order=('y','x'))
  array([0, 1])
  ```
