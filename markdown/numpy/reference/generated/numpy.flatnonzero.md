<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.flatnonzero.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.flatnonzero

**numpy.flatnonzero(*a*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L675-L714)**
  a의 평탄화된 버전에서 0이 아닌 인덱스를 반환합니다.

  이는 `np.nonzero(np.ravel(a))[0]`과 동등합니다.

  **매개변수:**
    **a : array_like**
      입력 데이터입니다.

  **반환값:**
    **res : ndarray**
      `a.ravel()`의 요소 중 0이 아닌 요소의 인덱스를 담은 출력 배열입니다.

  더 보기

  **[`nonzero`](numpy.nonzero.md#numpy.nonzero "numpy.nonzero")**
    입력 배열에서 0이 아닌 요소의 인덱스를 반환합니다.

  **[`ravel`](numpy.ravel.md#numpy.ravel "numpy.ravel")**
    입력 배열의 요소를 담은 1차원 배열을 반환합니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.arange(-2, 3)
  >>> x
  array([-2, -1,  0,  1,  2])
  >>> np.flatnonzero(x)
  array([0, 1, 3, 4])
  ```

  0이 아닌 요소의 인덱스를 인덱스 배열로 사용하여 이 요소들을 추출합니다.

  ```python
  >>> x.ravel()[np.flatnonzero(x)]
  array([-2, -1,  1,  2])
  ```
