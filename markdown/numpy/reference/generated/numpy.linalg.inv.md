<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.inv.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.inv

**numpy.linalg.inv(*a*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L547-L660)**
  행렬의 역행렬을 계산합니다.

  정사각 행렬 *a*가 주어지면 `a @ ainv = ainv @ a = eye(a.shape[0])`를 만족하는 행렬 *ainv*를 반환합니다.

  **매개변수:**
    **a : (…, M, M) array_like**
      역행렬을 구할 행렬입니다.

  **반환값:**
    **ainv : (…, M, M) ndarray 또는 행렬**
      행렬 *a*의 역행렬입니다.

  **발생하는 예외:**
    **LinAlgError**
      *a*가 정사각 행렬이 아니거나 역행렬 계산에 실패한 경우.

  더 보기

  **[`scipy.linalg.inv`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.inv.html)**
    SciPy의 비슷한 함수입니다.

  **[`numpy.linalg.cond`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.cond.html#numpy.linalg.cond "(numpyref에서)")**
    행렬의 조건수를 계산합니다.

  **[`numpy.linalg.svd`](numpy.linalg.svd.md#numpy.linalg.svd "numpy.linalg.svd")**
    행렬의 특잇값 분해를 계산합니다.

  참고 사항

  브로드캐스팅 규칙이 적용됩니다. 자세한 내용은 [`numpy.linalg`](../routines.linalg.md#module-numpy.linalg "numpy.linalg") 문서를 참고하세요.

  *a*가 특이 행렬로 감지되면 [`LinAlgError`](numpy.linalg.LinAlgError.md#numpy.linalg.LinAlgError "numpy.linalg.LinAlgError")가 발생합니다. *a*가 나쁜 조건(ill-conditioned)이면 [`LinAlgError`](numpy.linalg.LinAlgError.md#numpy.linalg.LinAlgError "numpy.linalg.LinAlgError")가 발생할 수도 있고 발생하지 않을 수도 있으며, 부동소수점 오차 때문에 결과가 부정확할 수 있습니다.

  참고 문헌

  [[1](#id2)]

  Wikipedia, “Condition number”,
  <https://en.wikipedia.org/wiki/Condition_number>

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.linalg import inv
  >>> a = np.array([[1., 2.], [3., 4.]])
  >>> ainv = inv(a)
  >>> np.allclose(a @ ainv, np.eye(2))
  True
  >>> np.allclose(ainv @ a, np.eye(2))
  True
  ```

  a가 matrix 객체이면 반환값도 matrix입니다:

  ```python
  >>> ainv = inv(np.matrix(a))
  >>> ainv
  matrix([[-2. ,  1. ],
          [ 1.5, -0.5]])
  ```

  여러 행렬의 역행렬을 한 번에 계산할 수 있습니다:

  ```python
  >>> a = np.array([[[1., 2.], [3., 4.]], [[1, 3], [3, 5]]])
  >>> inv(a)
  array([[[-2.  ,  1.  ],
          [ 1.5 , -0.5 ]],
         [[-1.25,  0.75],
          [ 0.75, -0.25]]])
  ```

  행렬이 특이 행렬에 가까우면, [`LinAlgError`](numpy.linalg.LinAlgError.md#numpy.linalg.LinAlgError "numpy.linalg.LinAlgError")가 발생하지 않더라도 계산된 역행렬이 `a @ ainv = ainv @ a = eye(a.shape[0])`를 만족하지 않을 수 있습니다:

  ```python
  >>> a = np.array([[2,4,6],[2,0,2],[6,8,14]])
  >>> inv(a)  # No errors raised
  array([[-1.12589991e+15, -5.62949953e+14,  5.62949953e+14],
     [-1.12589991e+15, -5.62949953e+14,  5.62949953e+14],
     [ 1.12589991e+15,  5.62949953e+14, -5.62949953e+14]])
  >>> a @ inv(a)
  array([[ 0.   , -0.5  ,  0.   ],  # may vary
         [-0.5  ,  0.625,  0.25 ],
         [ 0.   ,  0.   ,  1.   ]])
  ```

  나쁜 조건의 행렬을 감지하려면 [`numpy.linalg.cond`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.cond.html#numpy.linalg.cond "(numpyref에서)")를 사용해 행렬의 *조건수(condition number)* 를 계산할 수 있습니다 [[1]](#r02f022d4b0fe-1). 조건수가 클수록 행렬의 조건이 더 나쁩니다. 경험칙으로, 조건수가 `cond(a) = 10**k`이면 산술 방법의 정밀도 손실로 수치 기법에서 잃는 것에 더해 최대 `k` 자리의 정확도를 잃을 수 있습니다.

  ```python
  >>> from numpy.linalg import cond
  >>> cond(a)
  np.float64(8.659885634118668e+17)  # may vary
  ```

  행렬의 특잇값을 직접 살펴보는 방법으로도 나쁜 조건을 감지할 수 있습니다. 가장 큰 특잇값과 가장 작은 특잇값의 비가 조건수입니다:

  ```python
  >>> from numpy.linalg import svd
  >>> sigma = svd(a, compute_uv=False)  # Do not compute singular vectors
  >>> sigma.max()/sigma.min()
  8.659885634118668e+17  # may vary
  ```
