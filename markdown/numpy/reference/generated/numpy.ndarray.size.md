<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ndarray.size.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ndarray.size

**ndarray.size**
  배열의 요소 수입니다.

  `np.prod(a.shape)`, 즉 배열 차원의 곱과 같습니다.

  참고 사항

  *a.size*는 표준 임의 정밀도 Python 정수를 반환합니다. 같은 값을 얻는 다른 방법(예: `np.int_` 인스턴스를 반환하는, 앞에서 제안한 `np.prod(a.shape)`)에서는 그렇지 않을 수 있으며, 고정 크기 정수 타입에서 오버플로가 발생할 수 있는 계산에 이 값을 계속 사용하는 경우 이 차이가 중요할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.zeros((3, 5, 2), dtype=np.complex128)
  >>> x.size
  30
  >>> np.prod(x.shape)
  30
  ```
