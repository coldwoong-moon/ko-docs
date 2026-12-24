<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.unique.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.unique

**numpy.unique(*ar*, *return_index=False*, *return_inverse=False*, *return_counts=False*, *axis=None*, *, *equal_nan=True*, *sorted=True*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_arraysetops_impl.py#L145-L347)**
  배열의 고유한 요소를 찾습니다.

  배열의 고유한 요소를 정렬하여 반환합니다. 고유한 요소 외에 선택적 출력이 세 가지 있습니다.

  - 고유한 값을 제공하는 입력 배열의 인덱스
  - 입력 배열을 재구성하는 고유 배열의 인덱스
  - 입력 배열에서 각 고유한 값이 나타나는 횟수

  **매개변수:**
    **ar : array_like**
      입력 배열입니다. *axis*를 지정하지 않으면, 1차원이 아닌 경우 평탄화합니다.

    **return_index : bool, 선택 사항**
      True이면 고유 배열을 만드는 *ar*의 인덱스도 반환합니다(axis를 제공한 경우 지정한 축을 따라, 그렇지 않으면 평탄화한 배열에서의 인덱스).

    **return_inverse : bool, 선택 사항**
      True이면 *ar*을 재구성하는 데 사용할 수 있는 고유 배열의 인덱스도 반환합니다(axis를 제공한 경우 지정한 축에 대해).

    **return_counts : bool, 선택 사항**
      True이면 각 고유한 항목이 *ar*에 나타나는 횟수도 반환합니다.

    **axis : int or None, optional**
      연산할 축입니다. None이면 *ar*을 평탄화합니다. 정수이면 주어진 축으로 인덱싱한 하위 배열을 평탄화하여, 주어진 축의 크기를 가진 1차원 배열의 요소로 취급합니다. 자세한 내용은 참고 사항을 보십시오. *axis* 키워드 인수를 사용하면 객체 배열이나 객체를 포함하는 구조화 배열은 지원되지 않습니다. 기본값은 None입니다.

    **equal_nan : bool, 선택 사항**
      True이면 반환 배열의 여러 NaN 값을 하나로 합칩니다.

      버전 1.24에 추가.

    **sorted : bool, 선택 사항**
      True이면 고유한 요소를 정렬합니다. `sorted=False`이더라도 실제로는 요소가 정렬되어 있을 수 있지만, 이는 예고 없이 바뀔 수 있습니다.

      버전 2.3에 추가.

  **반환값:**
    **unique : ndarray**
      정렬된 고유한 값입니다.

    **unique_indices : ndarray, optional**
      원본 배열에서 고유한 값이 처음 나타나는 위치의 인덱스입니다. *return_index*가 True일 때만 제공됩니다.

    **unique_inverse : ndarray, optional**
      고유 배열로부터 원본 배열을 재구성하는 인덱스입니다. *return_inverse*가 True일 때만 제공됩니다.

    **unique_counts : ndarray, optional**
      각 고유한 값이 원본 배열에 나타나는 횟수입니다. *return_counts*가 True일 때만 제공됩니다.

  더 보기

  **[`repeat`](numpy.repeat.md#numpy.repeat "numpy.repeat")**
    배열의 요소를 반복합니다.

  **[`sort`](numpy.sort.md#numpy.sort "numpy.sort")**
    배열의 정렬된 사본을 반환합니다.

  참고 사항

  축을 지정하면 그 축으로 인덱싱한 하위 배열을 정렬합니다. 이를 위해 지정한 축을 배열의 첫 번째 차원으로 만들고(다른 축의 순서를 유지하도록 해당 축을 첫 번째 차원으로 이동) 하위 배열을 C 순서로 평탄화합니다. 그런 다음 평탄화한 하위 배열을 각 요소에 레이블을 부여한 구조화 타입으로 봅니다. 그 결과 다른 1차원 배열과 같은 방식으로 다룰 수 있는 구조화 타입의 1차원 배열이 됩니다. 결과적으로 평탄화한 하위 배열은 첫 번째 요소부터 시작하는 사전식 순서로 정렬됩니다.

  버전 1.21에서 변경: np.sort와 마찬가지로 NaN은 값의 끝으로 정렬됩니다. 복소수 배열에서는 (NaN이 실수부에 있든 허수부에 있든 관계없이) 모든 NaN 값을 동등한 것으로 간주합니다. 반환 배열의 대표값으로는 사전식 순서에서 가장 작은 것을 선택합니다. 복소수 배열에서 사전식 순서가 어떻게 정의되는지는 np.sort를 참고하세요.

  버전 2.0에서 변경: 다차원 입력의 경우 `np.take(unique, unique_inverse, axis=axis)`로 입력을 재구성할 수 있도록 `unique_inverse`의 형상을 변경합니다. 이제 `axis=None`일 때 결과는 1차원이 아닙니다.

  NumPy 2.0.0에서는 `axis`가 `None`이 아닐 때도 더 높은 차원의 배열을 반환했다는 점에 유의하십시오. 이 변경은 되돌려졌지만, `inverse.reshape(-1)`을 사용하면 두 버전 모두와의 호환성을 보장할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.unique([1, 1, 2, 2, 3, 3])
  array([1, 2, 3])
  >>> a = np.array([[1, 1], [2, 3]])
  >>> np.unique(a)
  array([1, 2, 3])
  ```

  2차원 배열의 고유한 행을 반환합니다

  ```python
  >>> a = np.array([[1, 0, 0], [1, 0, 0], [2, 3, 4]])
  >>> np.unique(a, axis=0)
  array([[1, 0, 0], [2, 3, 4]])
  ```

  고유한 값을 제공하는 원본 배열의 인덱스를 반환합니다.

  ```python
  >>> a = np.array(['a', 'b', 'b', 'c', 'a'])
  >>> u, indices = np.unique(a, return_index=True)
  >>> u
  array(['a', 'b', 'c'], dtype='<U1')
  >>> indices
  array([0, 1, 3])
  >>> a[indices]
  array(['a', 'b', 'c'], dtype='<U1')
  ```

  고유한 값과 역인덱스로 입력 배열을 재구성합니다.

  ```python
  >>> a = np.array([1, 2, 6, 4, 2, 3, 2])
  >>> u, indices = np.unique(a, return_inverse=True)
  >>> u
  array([1, 2, 3, 4, 6])
  >>> indices
  array([0, 1, 4, 3, 1, 2, 1])
  >>> u[indices]
  array([1, 2, 6, 4, 2, 3, 2])
  ```

  고유한 값과 개수로 입력 값을 재구성합니다.

  ```python
  >>> a = np.array([1, 2, 6, 4, 2, 3, 2])
  >>> values, counts = np.unique(a, return_counts=True)
  >>> values
  array([1, 2, 3, 4, 6])
  >>> counts
  array([1, 3, 1, 1, 1])
  >>> np.repeat(values, counts)
  array([1, 2, 2, 2, 3, 4, 6])    # original order not preserved
  ```
