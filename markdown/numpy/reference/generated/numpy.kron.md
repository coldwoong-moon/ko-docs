<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.kron.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.kron

**numpy.kron(*a*, *b*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_shape_base_impl.py#L1038-L1150)**
  두 배열의 크로네커 곱입니다.

  크로네커 곱을 계산합니다. 크로네커 곱은 첫 번째 배열로 스케일링한 두 번째 배열의 블록들로 이루어진 합성 배열입니다.

  **매개변수:**
    **a, b : array_like**

  **반환값:**
    **out : ndarray**

  더 보기

  **[`outer`](numpy.outer.md#numpy.outer "numpy.outer")**
    외적(outer product)입니다

  참고 사항

  이 함수는 *a*와 *b*의 차원 수가 같다고 가정하며, 필요하면 더 작은 쪽의 앞에 1을 붙입니다. `a.shape = (r0,r1,...,rN)`이고 `b.shape = (s0,s1,...,sN)`이면 크로네커 곱의 형상은 `(r0*s0, r1*s1, ..., rN*SN)`입니다. 요소는 *a*와 *b*의 요소의 곱이며, 명시적으로 다음과 같이 구성됩니다:

  ```python
  kron(a,b)[k0,k1,...,kN] = a[i0,i1,...,iN] * b[j0,j1,...,jN]
  ```

  여기서 각 기호는 다음과 같습니다:

  ```python
  kt = it * st + jt,  t = 0,...,N
  ```

  흔한 2차원의 경우(N=1) 블록 구조는 다음과 같이 나타낼 수 있습니다:

  ```python
  [[ a[0,0]*b,   a[0,1]*b,  ... , a[0,-1]*b  ],
   [  ...                              ...   ],
   [ a[-1,0]*b,  a[-1,1]*b, ... , a[-1,-1]*b ]]
  ```

  예제

  ```python
  >>> import numpy as np
  >>> np.kron([1,10,100], [5,6,7])
  array([  5,   6,   7, ..., 500, 600, 700])
  >>> np.kron([5,6,7], [1,10,100])
  array([  5,  50, 500, ...,   7,  70, 700])
  ```

  ```python
  >>> np.kron(np.eye(2), np.ones((2,2)))
  array([[1.,  1.,  0.,  0.],
         [1.,  1.,  0.,  0.],
         [0.,  0.,  1.,  1.],
         [0.,  0.,  1.,  1.]])
  ```

  ```python
  >>> a = np.arange(100).reshape((2,5,2,5))
  >>> b = np.arange(24).reshape((2,3,4))
  >>> c = np.kron(a,b)
  >>> c.shape
  (2, 10, 6, 20)
  >>> I = (1,3,0,2)
  >>> J = (0,2,1)
  >>> J1 = (0,) + J             # extend to ndim=4
  >>> S1 = (1,) + b.shape
  >>> K = tuple(np.array(I) * np.array(S1) + np.array(J1))
  >>> c[K] == a[I]*b[J]
  True
  ```
