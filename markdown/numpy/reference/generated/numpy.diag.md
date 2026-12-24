<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.diag.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.diag

**numpy.diag(*v*, *k=0*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_twodim_base_impl.py#L260-L330)**
  대각선을 추출하거나 대각 배열을 구성합니다.

  이 함수로 대각선을 추출하고 결과 배열에 쓰려는 경우 `numpy.diagonal`의 더 자세한 문서를 참고하세요. 복사본을 반환하는지 뷰를 반환하는지는 사용 중인 numpy 버전에 따라 다릅니다.

  **매개변수:**
    **v : array_like**
      *v*가 2차원 배열이면 *k*번째 대각선의 복사본을 반환합니다. *v*가 1차원 배열이면 *k*번째 대각선에 *v*가 있는 2차원 배열을 반환합니다.

    **k : int, optional**
      대상 대각선입니다. 기본값은 0입니다. 주대각선 위의 대각선에는 *k>0*을, 주대각선 아래의 대각선에는 *k<0*을 사용하세요.

  **반환값:**
    **out : ndarray**
      추출한 대각선 또는 구성한 대각 배열입니다.

  더 보기

  **[`diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.diagonal.html#numpy.diagonal "(numpyref에서)")**
    지정한 대각선을 반환합니다.

  **[`diagflat`](https://numpy.org/doc/2.5/reference/generated/numpy.diagflat.html#numpy.diagflat "(numpyref에서)")**
    평탄화한 입력을 대각선으로 하는 2차원 배열을 생성합니다.

  **[`trace`](numpy.trace.md#numpy.trace "numpy.trace")**
    대각선을 따라 합을 구합니다.

  **[`triu`](numpy.triu.md#numpy.triu "numpy.triu")**
    배열의 상삼각 부분입니다.

  **[`tril`](numpy.tril.md#numpy.tril "numpy.tril")**
    배열의 하삼각 부분입니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.arange(9).reshape((3,3))
  >>> x
  array([[0, 1, 2],
         [3, 4, 5],
         [6, 7, 8]])
  ```

  ```python
  >>> np.diag(x)
  array([0, 4, 8])
  >>> np.diag(x, k=1)
  array([1, 5])
  >>> np.diag(x, k=-1)
  array([3, 7])
  ```

  ```python
  >>> np.diag(np.diag(x))
  array([[0, 0, 0],
         [0, 4, 0],
         [0, 0, 8]])
  ```
