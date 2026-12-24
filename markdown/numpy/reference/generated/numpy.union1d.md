<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.union1d.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.union1d

**numpy.union1d(*ar1*, *ar2*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_arraysetops_impl.py#L1083-L1113)**
  두 배열의 합집합을 찾습니다.

  두 입력 배열 중 어느 하나에라도 있는 값을 중복 없이 정렬한 배열을 반환합니다.

  **매개변수:**
    **ar1, ar2 : array_like**
      입력 배열입니다. 1차원이 아니면 평탄화합니다.

  **반환값:**
    **union1d : ndarray**
      입력 배열의 중복 없는 정렬된 합집합입니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.union1d([-1, 0, 1], [-2, 0, 2])
  array([-2, -1,  0,  1,  2])
  ```

  셋 이상의 배열의 합집합을 구하려면 functools.reduce를 사용하십시오.

  ```python
  >>> from functools import reduce
  >>> reduce(np.union1d, ([1, 3, 4, 3], [3, 1, 2, 1], [6, 3, 4, 2]))
  array([1, 2, 3, 4, 6])
  ```
