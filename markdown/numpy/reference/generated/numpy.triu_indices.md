<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.triu_indices.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.triu_indices

**numpy.triu_indices(*n*, *k=0*, *m=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_twodim_base_impl.py#L1081-L1179)**
  (n, m) 배열의 상삼각 부분에 대한 인덱스를 반환합니다.

  **매개변수:**
    **n : int**
      반환된 인덱스를 유효하게 사용할 수 있는 배열의 크기입니다.

    **k : int, optional**
      대각선 오프셋입니다(자세한 내용은 [`triu`](numpy.triu.md#numpy.triu "numpy.triu") 참고).

    **m : int, optional**
      반환된 배열을 유효하게 사용할 수 있는 배열의 열 차원입니다. 기본적으로 *m*은 *n*과 같은 것으로 간주합니다.

  **반환값:**
    **inds : tuple, shape(2) of ndarrays, shape(*n*)**
      각각 행 인덱스와 열 인덱스입니다. 행 인덱스는 감소하지 않는 순서로 정렬되며, 대응하는 열 인덱스는 각 행에서 순증가합니다.

  더 보기

  **[`tril_indices`](https://numpy.org/doc/2.5/reference/generated/numpy.tril_indices.html#numpy.tril_indices "(numpyref에서)")**
    하삼각 부분에 대한 비슷한 함수입니다.

  **[`mask_indices`](https://numpy.org/doc/2.5/reference/generated/numpy.mask_indices.html#numpy.mask_indices "(numpyref에서)")**
    임의의 마스크 함수를 받는 범용 함수입니다.

  **[`triu`](numpy.triu.md#numpy.triu "numpy.triu"), [`tril`](numpy.tril.md#numpy.tril "numpy.tril")**

  예제

  ```python
  >>> import numpy as np
  ```

  4x4 배열에 접근하기 위한 서로 다른 두 인덱스 집합을 계산합니다. 하나는 주대각선에서 시작하는 상삼각 부분을 위한 것이고, 다른 하나는 그보다 대각선 두 개만큼 오른쪽에서 시작합니다.

  ```python
  >>> iu1 = np.triu_indices(4)
  >>> iu1
  (array([0, 0, 0, 0, 1, 1, 1, 2, 2, 3]), array([0, 1, 2, 3, 1, 2, 3, 2, 3, 3]))
  ```

  행 인덱스(첫 번째 배열)는 감소하지 않으며, 대응하는 열 인덱스(두 번째 배열)는 각 행에서 순증가한다는 점에 유의하십시오.

  예시 배열에 사용하는 방법은 다음과 같습니다.

  ```python
  >>> a = np.arange(16).reshape(4, 4)
  >>> a
  array([[ 0,  1,  2,  3],
         [ 4,  5,  6,  7],
         [ 8,  9, 10, 11],
         [12, 13, 14, 15]])
  ```

  인덱싱에 사용할 수 있고:

  ```python
  >>> a[iu1]
  array([ 0,  1,  2, ..., 10, 11, 15])
  ```

  값을 대입하는 데도 사용할 수 있습니다:

  ```python
  >>> a[iu1] = -1
  >>> a
  array([[-1, -1, -1, -1],
         [ 4, -1, -1, -1],
         [ 8,  9, -1, -1],
         [12, 13, 14, -1]])
  ```

  다음은 전체 배열의 작은 부분만 포함합니다(주대각선에서 오른쪽으로 대각선 두 개만큼 떨어진 곳).

  ```python
  >>> iu2 = np.triu_indices(4, 2)
  >>> a[iu2] = -10
  >>> a
  array([[ -1,  -1, -10, -10],
         [  4,  -1,  -1, -10],
         [  8,   9,  -1,  -1],
         [ 12,  13,  14,  -1]])
  ```
