<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.matrix_power.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.matrix_power

**numpy.linalg.matrix_power(*a*, *n*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L667-L780)**
  정사각 행렬을 (정수) *n*제곱합니다.

  양의 정수 *n*에 대해서는 행렬 제곱과 행렬 곱셈을 반복해 거듭제곱을 계산합니다. `n == 0`이면 M과 같은 형상의 단위 행렬을 반환합니다. `n < 0`이면 역행렬을 계산한 다음 `abs(n)` 거듭제곱합니다.

  참고

  object 행렬의 스택은 현재 지원하지 않습니다.

  **매개변수:**
    **a : (…, M, M) array_like**
      “거듭제곱”할 행렬입니다.

    **n : int**
      지수는 양수, 음수, 0을 가리지 않고 모든 정수 또는 long 정수일 수 있습니다.

  **반환값:**
    **an : (…, M, M) ndarray 또는 matrix 객체**
      반환값은 *M*과 같은 형상과 형입니다. 지수가 양수이거나 0이면 요소의 형은 *M*의 요소와 같습니다. 지수가 음수이면 요소는 부동소수점입니다.

  **발생하는 예외:**
    **LinAlgError**
      정사각 행렬이 아니거나 (음의 거듭제곱에서) 수치적으로 역행렬을 구할 수 없는 행렬인 경우.

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.linalg import matrix_power
  >>> i = np.array([[0, 1], [-1, 0]]) # matrix equiv. of the imaginary unit
  >>> matrix_power(i, 3) # should = -i
  array([[ 0, -1],
         [ 1,  0]])
  >>> matrix_power(i, 0)
  array([[1, 0],
         [0, 1]])
  >>> matrix_power(i, -3) # should = 1/(-i) = i, but w/ f.p. elements
  array([[ 0.,  1.],
         [-1.,  0.]])
  ```

  조금 더 정교한 예입니다

  ```python
  >>> q = np.zeros((4, 4))
  >>> q[0:2, 0:2] = -i
  >>> q[2:4, 2:4] = i
  >>> q # one of the three quaternion units not equal to 1
  array([[ 0., -1.,  0.,  0.],
         [ 1.,  0.,  0.,  0.],
         [ 0.,  0.,  0.,  1.],
         [ 0.,  0., -1.,  0.]])
  >>> matrix_power(q, 2) # = -np.eye(4)
  array([[-1.,  0.,  0.,  0.],
         [ 0., -1.,  0.,  0.],
         [ 0.,  0., -1.,  0.],
         [ 0.,  0.,  0., -1.]])
  ```
