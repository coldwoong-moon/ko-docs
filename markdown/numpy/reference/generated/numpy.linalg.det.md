<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.det.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.det

**numpy.linalg.det(*a*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L2372-L2425)**
  배열의 행렬식을 계산합니다.

  **매개변수:**
    **a : (…, M, M) array_like**
      행렬식을 계산할 입력 배열입니다.

  **반환값:**
    **det : (…) array_like**
      *a*의 행렬식입니다.

  더 보기

  **[`slogdet`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.slogdet.html#numpy.linalg.slogdet "(numpyref에서)")**
    행렬식을 나타내는 또 다른 방법으로, 언더플로/오버플로가 발생할 수 있는 큰 행렬에 더 적합합니다.

  **[`scipy.linalg.det`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.det.html)**
    SciPy의 비슷한 함수입니다.

  참고 사항

  브로드캐스팅 규칙이 적용됩니다. 자세한 내용은 [`numpy.linalg`](../routines.linalg.md#module-numpy.linalg "numpy.linalg") 문서를 참고하세요.

  행렬식은 LAPACK 루틴 `z/dgetrf`를 사용한 LU 분해로 계산합니다.

  예제

  2차원 배열 [[a, b], [c, d]]의 행렬식은 ad - bc입니다.

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, 2], [3, 4]])
  >>> np.linalg.det(a)
  -2.0 # may vary
  ```

  행렬 스택의 행렬식을 계산합니다.

  ```python
  >>> a = np.array([ [[1, 2], [3, 4]], [[1, 2], [2, 1]], [[1, 3], [3, 1]] ])
  >>> a.shape
  (3, 2, 2)
  >>> np.linalg.det(a)
  array([-2., -3., -8.])
  ```
