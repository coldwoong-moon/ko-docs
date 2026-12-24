<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.trace.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.trace

**numpy.trace(*a*, *offset=0*, *axis1=0*, *axis2=1*, *dtype=None*, *out=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L1844-L1910)**
  배열의 대각선 요소의 합을 반환합니다.

  *a*가 2차원이면 주어진 오프셋의 대각선을 따라 구한 합, 즉 모든 i에 대한 요소 `a[i,i+offset]`의 합을 반환합니다.

  *a*의 차원이 둘보다 많으면 axis1과 axis2로 지정한 축을 사용하여 대각합을 반환할 2차원 하위 배열을 결정합니다. 결과 배열의 형상은 *a*의 형상에서 *axis1*과 *axis2*를 제거한 것과 같습니다.

  **매개변수:**
    **a : array_like**
      대각선을 가져올 입력 배열입니다.

    **offset : int, optional**
      주대각선으로부터의 대각선 오프셋입니다. 양수와 음수 모두 가능합니다. 기본값은 0입니다.

    **axis1, axis2 : int, optional**
      대각선을 가져올 2차원 하위 배열의 첫 번째 축과 두 번째 축으로 사용할 축입니다. 기본값은 *a*의 처음 두 축입니다.

    **dtype : dtype, 선택 사항**
      반환되는 배열의 데이터 타입이자 요소를 합산하는 누산기의 데이터 타입을 결정합니다. dtype의 값이 None이고 *a*가 기본 정수 정밀도보다 정밀도가 낮은 정수 타입이면 기본 정수 정밀도를 사용합니다. 그렇지 않으면 정밀도는 *a*와 같습니다.

    **out : ndarray, optional**
      출력을 넣을 배열입니다. 타입은 유지되며, 출력을 담을 수 있는 올바른 형상이어야 합니다.

  **반환값:**
    **sum_along_diagonals : ndarray**
      *a*가 2차원이면 대각선을 따라 구한 합을 반환합니다. *a*의 차원이 더 크면 대각선을 따라 구한 합의 배열을 반환합니다.

  더 보기

  **[`diag`](numpy.diag.md#numpy.diag "numpy.diag"), [`diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.diagonal.html#numpy.diagonal "(numpyref에서)"), [`diagflat`](https://numpy.org/doc/2.5/reference/generated/numpy.diagflat.html#numpy.diagflat "(numpyref에서)")**

  예제

  ```python
  >>> import numpy as np
  >>> np.trace(np.eye(3))
  3.0
  >>> a = np.arange(8).reshape((2,2,2))
  >>> np.trace(a)
  array([6, 8])
  ```

  ```python
  >>> a = np.arange(24).reshape((2,2,2,3))
  >>> np.trace(a).shape
  (2, 3)
  ```
