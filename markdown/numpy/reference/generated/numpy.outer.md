<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.outer.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.outer

**numpy.outer(*a*, *b*, *out=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L905-L990)**
  두 벡터의 외적(outer product)을 계산합니다.

  길이가 각각 `M`과 `N`인 두 벡터 *a*와 *b*가 주어질 때 외적 [[1]](#r14e6c54b746b-1) 은 다음과 같습니다:

  ```python
  [[a_0*b_0  a_0*b_1 ... a_0*b_{N-1} ]
   [a_1*b_0    .
   [ ...          .
   [a_{M-1}*b_0            a_{M-1}*b_{N-1} ]]
  ```

  **매개변수:**
    **a : (M,) array_like**
      첫 번째 입력 벡터입니다. 입력이 1차원이 아니면 평탄화합니다.

    **b : (N,) array_like**
      두 번째 입력 벡터입니다. 입력이 1차원이 아니면 평탄화합니다.

    **out : (M, N) ndarray, optional**
      결과를 저장할 위치입니다.

  **반환값:**
    **out : (M, N) ndarray**
      `out[i, j] = a[i] * b[j]`

  더 보기

  **[`inner`](numpy.inner.md#numpy.inner "numpy.inner")**

  **[`einsum`](numpy.einsum.md#numpy.einsum "numpy.einsum")**
    `einsum('i,j->ij', a.ravel(), b.ravel())`이 동등한 표현입니다.

  **[`ufunc.outer`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.outer.html#numpy.ufunc.outer "(numpyref에서)")**
    1차원이 아닌 차원과 다른 연산으로 일반화한 것입니다. `np.multiply.outer(a.ravel(), b.ravel())`이 동등한 표현입니다.

  **[`linalg.outer`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.outer.html#numpy.linalg.outer "(numpyref에서)")**
    `np.outer`의 Array API 호환 변형이며, 1차원 입력만 받습니다.

  **[`tensordot`](numpy.tensordot.md#numpy.tensordot "numpy.tensordot")**
    `np.tensordot(a.ravel(), b.ravel(), axes=((), ()))`가 동등한 표현입니다.

  참고 문헌

  [[1](#id1)]

  G. H. Golub and C. F. Van Loan, *Matrix Computations*, 3rd
  ed., Baltimore, MD, Johns Hopkins University Press, 1996,
  pg. 8.

  예제

  망델브로 집합을 계산하기 위한 (*매우* 거친) 격자를 만듭니다.

  ```python
  >>> import numpy as np
  >>> rl = np.outer(np.ones((5,)), np.linspace(-2, 2, 5))
  >>> rl
  array([[-2., -1.,  0.,  1.,  2.],
         [-2., -1.,  0.,  1.,  2.],
         [-2., -1.,  0.,  1.,  2.],
         [-2., -1.,  0.,  1.,  2.],
         [-2., -1.,  0.,  1.,  2.]])
  >>> im = np.outer(1j*np.linspace(2, -2, 5), np.ones((5,)))
  >>> im
  array([[0.+2.j, 0.+2.j, 0.+2.j, 0.+2.j, 0.+2.j],
         [0.+1.j, 0.+1.j, 0.+1.j, 0.+1.j, 0.+1.j],
         [0.+0.j, 0.+0.j, 0.+0.j, 0.+0.j, 0.+0.j],
         [0.-1.j, 0.-1.j, 0.-1.j, 0.-1.j, 0.-1.j],
         [0.-2.j, 0.-2.j, 0.-2.j, 0.-2.j, 0.-2.j]])
  >>> grid = rl + im
  >>> grid
  array([[-2.+2.j, -1.+2.j,  0.+2.j,  1.+2.j,  2.+2.j],
         [-2.+1.j, -1.+1.j,  0.+1.j,  1.+1.j,  2.+1.j],
         [-2.+0.j, -1.+0.j,  0.+0.j,  1.+0.j,  2.+0.j],
         [-2.-1.j, -1.-1.j,  0.-1.j,  1.-1.j,  2.-1.j],
         [-2.-2.j, -1.-2.j,  0.-2.j,  1.-2.j,  2.-2.j]])
  ```

  문자로 이루어진 “벡터”를 사용하는 예제입니다.

  ```python
  >>> x = np.array(['a', 'b', 'c'], dtype=np.object_)
  >>> np.outer(x, [1, 2, 3])
  array([['a', 'aa', 'aaa'],
         ['b', 'bb', 'bbb'],
         ['c', 'cc', 'ccc']], dtype=object)
  ```
