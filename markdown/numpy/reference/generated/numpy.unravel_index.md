<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.unravel_index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.unravel_index

**numpy.unravel_index(*indices*, *shape*, *order='C'*)**
  평탄 인덱스 또는 평탄 인덱스의 배열을 좌표 배열의 튜플로 변환합니다.

  **매개변수:**
    **indices : array_like**
      각 요소가 차원이 `shape`인 배열을 평탄화한 버전에 대한 인덱스인 정수 배열입니다. 1.6.0 이전 버전에서는 이 함수가 인덱스 값 하나만 받았습니다.

    **shape : tuple of ints**
      `indices`를 풀 때 사용할 배열의 형상입니다.

    **order : {‘C’, ‘F’}, optional**
      인덱스를 행 우선(C 스타일) 순서로 볼지 열 우선(Fortran 스타일) 순서로 볼지를 결정합니다.

  **반환값:**
    **unraveled_coords : tuple of ndarray**
      튜플의 각 배열은 `indices` 배열과 형상이 같습니다.

  더 보기

  **[`ravel_multi_index`](https://numpy.org/doc/2.5/reference/generated/numpy.ravel_multi_index.html#numpy.ravel_multi_index "(numpyref에서)")**

  예제

  ```python
  >>> import numpy as np
  >>> np.unravel_index([22, 41, 37], (7,6))
  (array([3, 6, 6]), array([4, 5, 1]))
  >>> np.unravel_index([31, 41, 13], (7,6), order='F')
  (array([3, 6, 6]), array([4, 5, 1]))
  ```

  ```python
  >>> np.unravel_index(1621, (6,7,8,9))
  (3, 1, 4, 1)
  ```
