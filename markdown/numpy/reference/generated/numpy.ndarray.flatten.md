<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ndarray.flatten.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ndarray.flatten

**ndarray.flatten(*order='C'*)**
  한 차원으로 축소한 배열의 사본을 반환합니다.

  **매개변수:**
    **order : {‘C’, ‘F’, ‘A’, ‘K’}, optional**
      ‘C’는 행 우선(C 스타일) 순서로 평탄화한다는 뜻입니다. ‘F’는 열 우선(Fortran 스타일) 순서로 평탄화한다는 뜻입니다. ‘A’는 *a*가 메모리에서 Fortran *연속* 이면 열 우선 순서로, 그렇지 않으면 행 우선 순서로 평탄화한다는 뜻입니다. ‘K’는 요소가 메모리에 나타나는 순서로 *a*를 평탄화한다는 뜻입니다. 기본값은 ‘C’입니다.

  **반환값:**
    **y : ndarray**
      1차원으로 평탄화한 입력 배열의 사본입니다.

  더 보기

  **[`ravel`](numpy.ravel.md#numpy.ravel "numpy.ravel")**
    평탄화된 배열을 반환합니다.

  **[`flat`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flat.html#numpy.ndarray.flat "(numpyref에서)")**
    배열에 대한 1차원 flat 이터레이터입니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1,2], [3,4]])
  >>> a.flatten()
  array([1, 2, 3, 4])
  >>> a.flatten('F')
  array([1, 3, 2, 4])
  ```
