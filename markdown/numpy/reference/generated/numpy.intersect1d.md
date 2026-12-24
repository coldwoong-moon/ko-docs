<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.intersect1d.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.intersect1d

**numpy.intersect1d(*ar1*, *ar2*, *assume_unique=False*, *return_indices=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_arraysetops_impl.py#L666-L755)**
  두 배열의 교집합을 찾습니다.

  두 입력 배열에 모두 있는 고유한 값을 정렬하여 반환합니다.

  **매개변수:**
    **ar1, ar2 : array_like**
      입력 배열입니다. 아직 1차원이 아니면 1차원으로 펼칩니다.

    **assume_unique : bool**
      True이면 두 입력 배열이 모두 고유하다고 가정하며, 계산 속도가 빨라질 수 있습니다. True인데 `ar1`이나 `ar2`가 고유하지 않으면 잘못된 결과와 범위를 벗어난 인덱스가 나올 수 있습니다. 기본값은 False입니다.

    **return_indices : bool**
      True이면 두 배열의 교집합에 해당하는 인덱스를 반환합니다. 값이 여러 개 있으면 첫 번째 값을 사용합니다. 기본값은 False입니다.

  **반환값:**
    **intersect1d : ndarray**
      공통이면서 고유한 요소를 정렬한 1차원 배열입니다.

    **comm1 : ndarray**
      *ar1*에서 공통 값이 처음 나타나는 위치의 인덱스입니다. *return_indices*가 True인 경우에만 제공됩니다.

    **comm2 : ndarray**
      *ar2*에서 공통 값이 처음 나타나는 위치의 인덱스입니다. *return_indices*가 True인 경우에만 제공됩니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.intersect1d([1, 3, 4, 3], [3, 1, 2, 1])
  array([1, 3])
  ```

  세 개 이상의 배열의 교집합을 구하려면 functools.reduce를 사용하십시오.

  ```python
  >>> from functools import reduce
  >>> reduce(np.intersect1d, ([1, 3, 4, 3], [3, 1, 2, 1], [6, 3, 4, 2]))
  array([3])
  ```

  교집합 값과 함께 입력 배열들에 공통인 값의 인덱스를 반환하려면 다음과 같이 합니다.

  ```python
  >>> x = np.array([1, 1, 2, 3, 4])
  >>> y = np.array([2, 1, 4, 6])
  >>> xy, x_ind, y_ind = np.intersect1d(x, y, return_indices=True)
  >>> x_ind, y_ind
  (array([0, 2, 4]), array([1, 0, 2]))
  >>> xy, x[x_ind], y[y_ind]
  (array([1, 2, 4]), array([1, 2, 4]), array([1, 2, 4]))
  ```
