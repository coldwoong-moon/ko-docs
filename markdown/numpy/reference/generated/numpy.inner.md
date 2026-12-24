<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.inner.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.inner

**numpy.inner(*a*, *b*, */*)**
  두 배열의 내적입니다.

  1차원 배열에서는 벡터의 일반적인 내적(복소 켤레 없음)이고, 더 높은 차원에서는 마지막 축들에 대한 곱의 합입니다.

  **매개변수:**
    **a, b : array_like**
      *a*와 *b*가 스칼라가 아니면 마지막 차원이 일치해야 합니다.

  **반환값:**
    **out : ndarray**
      *a*와 *b*가 둘 다 스칼라이거나 둘 다 1차원 배열이면 스칼라가 반환되고, 그렇지 않으면 배열이 반환됩니다. `out.shape = (*a.shape[:-1], *b.shape[:-1])`

  **발생하는 예외:**
    **ValueError**
      *a*와 *b*가 둘 다 스칼라가 아니고 마지막 차원의 크기가 서로 다른 경우.

  더 보기

  **[`tensordot`](numpy.tensordot.md#numpy.tensordot "numpy.tensordot")**
    임의의 축에 대해 곱의 합을 구합니다.

  **[`dot`](numpy.dot.md#numpy.dot "numpy.dot")**
    *b*의 끝에서 두 번째 차원을 사용하는 일반화된 행렬 곱입니다.

  **[`vecdot`](https://numpy.org/doc/2.5/reference/generated/numpy.vecdot.html#numpy.vecdot "(numpyref에서)")**
    두 배열의 벡터 점곱입니다.

  **[`einsum`](numpy.einsum.md#numpy.einsum "numpy.einsum")**
    아인슈타인 합 규약입니다.

  참고 사항

  벡터(1차원 배열)에 대해서는 일반적인 내적을 계산합니다:

  ```python
  np.inner(a, b) = sum(a[:]*b[:])
  ```

  더 일반적으로 `ndim(a) = r > 0`이고 `ndim(b) = s > 0`이면 다음과 같습니다:

  ```python
  np.inner(a, b) = np.tensordot(a, b, axes=(-1,-1))
  ```

  또는 명시적으로 쓰면 다음과 같습니다:

  ```python
  np.inner(a, b)[i0,...,ir-2,j0,...,js-2]
       = sum(a[i0,...,ir-2,:]*b[j0,...,js-2,:])
  ```

  또한 *a*나 *b*는 스칼라일 수 있으며, 이 경우 다음과 같습니다:

  ```python
  np.inner(a,b) = a*b
  ```

  예제

  벡터의 일반적인 내적:

  ```python
  >>> import numpy as np
  >>> a = np.array([1,2,3])
  >>> b = np.array([0,1,0])
  >>> np.inner(a, b)
  2
  ```

  몇 가지 다차원 예제:

  ```python
  >>> a = np.arange(24).reshape((2,3,4))
  >>> b = np.arange(4)
  >>> c = np.inner(a, b)
  >>> c.shape
  (2, 3)
  >>> c
  array([[ 14,  38,  62],
         [ 86, 110, 134]])
  ```

  ```python
  >>> a = np.arange(2).reshape((1,1,2))
  >>> b = np.arange(6).reshape((3,2))
  >>> c = np.inner(a, b)
  >>> c.shape
  (1, 1, 3)
  >>> c
  array([[[1, 3, 5]]])
  ```

  *b*가 스칼라인 예제:

  ```python
  >>> np.inner(np.eye(2), 7)
  array([[7., 0.],
         [0., 7.]])
  ```
