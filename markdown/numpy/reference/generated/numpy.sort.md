<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.sort.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.sort

**numpy.sort(*a*, *axis=-1*, *kind=None*, *order=None*, *, *stable=None*, *descending=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L941-L1106)**
  배열의 정렬된 사본을 반환합니다.

  **매개변수:**
    **a : array_like**
      정렬할 배열입니다.

    **axis : int or None, optional**
      정렬할 축입니다. None이면 정렬하기 전에 배열을 평탄화합니다. 기본값은 -1이며, 마지막 축을 따라 정렬합니다.

    **kind : {‘quicksort’, ‘mergesort’, ‘heapsort’, ‘stable’}, optional**
      정렬 알고리즘입니다. 기본값은 ‘quicksort’입니다. ‘stable’과 ‘mergesort’는 모두 내부적으로 timsort나 radix sort를 사용하며, 일반적으로 실제 구현은 데이터 타입에 따라 달라집니다. ‘mergesort’ 옵션은 이전 버전과의 호환성을 위해 유지됩니다.

    **order : str or list of str, optional**
      *a*가 필드가 정의된 배열이면 이 인수는 어떤 필드를 첫 번째, 두 번째 등으로 비교할지 지정합니다. 단일 필드는 문자열로 지정할 수 있습니다. 모든 필드를 지정할 필요는 없지만, 지정하지 않은 필드도 순위가 같을 때 우열을 가리기 위해 dtype에 나오는 순서대로 사용됩니다.

    **stable : bool, 선택 사항**
      정렬 안정성입니다. `True`이면 반환되는 배열은 비교 결과가 같은 `a` 값의 상대적 순서를 유지합니다. `False` 또는 `None`이면 이를 보장하지 않습니다. 내부적으로 이 옵션은 `kind='stable'`을 선택합니다. 기본값: `None`.

      버전 2.0.0에 추가.

    **descending : bool, 선택 사항**
      정렬 순서입니다. `True`이면 반환되는 배열이 내림차순으로 정렬됩니다. `False` 또는 `None`이면 반환되는 배열이 오름차순으로 정렬됩니다. 두 순서 모두에서 NaN인 값은 끝에 정렬됩니다. 기본값: `None`.

      버전 2.5.0에 추가.

  **반환값:**
    **sorted_array : ndarray**
      *a*와 타입과 형상이 같은 배열입니다.

  더 보기

  **[`ndarray.sort`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.sort.html#numpy.ndarray.sort "(numpyref에서)")**
    배열을 제자리에서 정렬하는 메서드입니다.

  **[`argsort`](numpy.argsort.md#numpy.argsort "numpy.argsort")**
    간접 정렬입니다.

  **[`lexsort`](https://numpy.org/doc/2.5/reference/generated/numpy.lexsort.html#numpy.lexsort "(numpyref에서)")**
    여러 키에 대한 간접 안정 정렬입니다.

  **[`searchsorted`](numpy.searchsorted.md#numpy.searchsorted "numpy.searchsorted")**
    정렬된 배열에서 요소를 찾습니다.

  **[`partition`](https://numpy.org/doc/2.5/reference/generated/numpy.partition.html#numpy.partition "(numpyref에서)")**
    부분 정렬입니다.

  참고 사항

  여러 정렬 알고리즘은 평균 속도, 최악의 경우의 성능, 작업 공간 크기, 안정성 여부로 특징지어집니다. 안정 정렬은 키가 같은 항목의 상대적 순서를 그대로 유지합니다. NumPy에 구현된 네 가지 알고리즘의 특성은 다음과 같습니다.

  | 종류 | 속도 | 최악의 경우 | 작업 공간 | 안정성 |
  | --- | --- | --- | --- | --- |
  | ‘quicksort’ | 1 | O(n^2) | 0 | 아니요 |
  | ‘heapsort’ | 3 | O(n*log(n)) | 0 | 아니요 |
  | ‘mergesort’ | 2 | O(n*log(n)) | ~n/2 | 예 |
  | ‘timsort’ | 2 | O(n*log(n)) | ~n/2 | 예 |

  참고

  ‘mergesort’를 지정하더라도 ‘mergesort’와 ‘timsort’ 중 어느 것이 실제로 사용되는지는 데이터 타입에 따라 결정됩니다. 현재는 사용자가 더 세밀하게 선택할 수 없습니다.

  성능을 위해 `sort`는 필요한 경우 정렬 축을 따라 데이터가 메모리에서 [연속](https://numpy.org/doc/stable/glossary.html#term-contiguous) 되도록 임시 사본을 만듭니다. 성능을 더 높이고 메모리 사용량을 줄이려면 배열이 이미 정렬 축을 따라 연속되어 있는지 확인하세요.

  복소수의 정렬 순서는 사전식입니다. 실수부와 허수부가 모두 nan이 아니면 순서는 실수부에 따라 결정되며, 실수부가 같은 경우에는 허수부에 따라 결정됩니다.

  numpy 1.4.0 이전에는 nan 값이 있는 실수 및 복소수 배열을 정렬하면 정의되지 않은 동작이 발생했습니다. numpy 버전 >= 1.4.0에서는 nan 값이 끝에 정렬됩니다. 확장된 정렬 순서는 다음과 같습니다.

  > - 실수: [R, nan]
  > - 복소수: [R + Rj, R + nanj, nan + Rj, nan + nanj]

  여기서 R은 nan이 아닌 실숫값입니다. nan의 위치가 같은 복소수 값은 nan이 아닌 부분이 있으면 그 부분에 따라 정렬됩니다. nan이 아닌 값은 이전과 같이 정렬됩니다.

  quicksort가 [introsort](https://en.wikipedia.org/wiki/Introsort) 로 변경되었습니다. 정렬이 충분히 진행되지 않으면 [heapsort](https://en.wikipedia.org/wiki/Heapsort) 로 전환합니다. 이 구현에서는 최악의 경우 quicksort가 O(n*log(n))이 됩니다.

  ‘stable’은 정렬할 데이터 타입에 가장 적합한 안정 정렬 알고리즘을 자동으로 선택합니다. 현재 ‘stable’은 ‘mergesort’와 함께 데이터 타입에 따라 [timsort](https://en.wikipedia.org/wiki/Timsort) 또는 [radix sort](https://en.wikipedia.org/wiki/Radix_sort) 에 매핑됩니다. API 상위 호환성 때문에 현재는 구현을 선택하는 기능이 제한되며, 구현은 데이터 타입별로 고정되어 있습니다.

  이미 정렬되었거나 거의 정렬된 데이터에서 더 나은 성능을 내기 위해 timsort가 추가되었습니다. 무작위 데이터에서 timsort는 mergesort와 거의 같습니다. 이제 안정 정렬에 timsort를 사용하며, 아무것도 선택하지 않으면 여전히 quicksort가 기본 정렬입니다. timsort에 대한 자세한 내용은 [CPython listsort.txt](https://github.com/python/cpython/blob/3.7/Objects/listsort.txt) 를 참고하세요. ‘mergesort’와 ‘stable’은 정수 데이터 타입에서 radix sort에 매핑됩니다. radix sort는 O(n log n)이 아니라 O(n) 정렬입니다.

  NaN과의 일관성을 위해 이제 NaT는 배열의 끝에 정렬됩니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1,4],[3,1]])
  >>> np.sort(a)                # sort along the last axis
  array([[1, 4],
         [1, 3]])
  >>> np.sort(a, axis=None)     # sort the flattened array
  array([1, 1, 3, 4])
  >>> np.sort(a, axis=0)        # sort along the first axis
  array([[1, 1],
         [3, 4]])
  ```

  구조화된 배열을 정렬할 때 사용할 필드를 지정하려면 *order* 키워드를 사용합니다.

  ```python
  >>> dtype = [('name', 'S10'), ('height', float), ('age', int)]
  >>> values = [('Arthur', 1.8, 41), ('Lancelot', 1.9, 38),
  ...           ('Galahad', 1.7, 38)]
  >>> a = np.array(values, dtype=dtype)       # create a structured array
  >>> np.sort(a, order='height')
  array([('Galahad', 1.7, 38), ('Arthur', 1.8, 41),
         ('Lancelot', 1.8999999999999999, 38)],
        dtype=[('name', '|S10'), ('height', '<f8'), ('age', '<i4')])
  ```

  나이순으로 정렬하고, 나이가 같으면 키순으로 정렬합니다.

  ```python
  >>> np.sort(a, order=['age', 'height'])
  array([('Galahad', 1.7, 38), ('Lancelot', 1.8999999999999999, 38),
         ('Arthur', 1.8, 41)],
        dtype=[('name', '|S10'), ('height', '<f8'), ('age', '<i4')])
  ```
