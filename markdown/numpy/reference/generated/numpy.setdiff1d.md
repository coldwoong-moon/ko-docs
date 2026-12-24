<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.setdiff1d.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.setdiff1d

**numpy.setdiff1d(*ar1*, *ar2*, *assume_unique=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_arraysetops_impl.py#L1120-L1158)**
  두 배열의 차집합을 찾습니다.

  *ar1*에는 있지만 *ar2*에는 없는 고유한 값을 반환합니다.

  **매개변수:**
    **ar1 : array_like**
      입력 배열.

    **ar2 : array_like**
      입력 비교 배열입니다.

    **assume_unique : bool**
      True이면 두 입력 배열이 모두 고유한 값으로 이루어져 있다고 가정하며, 이 경우 계산 속도가 빨라질 수 있습니다. 기본값은 False입니다.

  **반환값:**
    **setdiff1d : ndarray**
      *ar1*에는 있지만 *ar2*에는 없는 값의 1차원 배열입니다. *assume_unique=False*이면 결과가 정렬되지만, 그렇지 않으면 입력이 정렬된 경우에만 정렬됩니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([1, 2, 3, 2, 4, 1])
  >>> b = np.array([3, 4, 5, 6])
  >>> np.setdiff1d(a, b)
  array([1, 2])
  ```
