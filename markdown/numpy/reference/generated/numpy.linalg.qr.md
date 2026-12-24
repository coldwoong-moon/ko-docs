<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.qr.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.qr

**numpy.linalg.qr(*a*, *mode='reduced'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L976-L1176)**
  행렬의 qr 분해를 계산합니다.

  행렬 *a*를 *qr* 로 분해합니다. 여기서 *q*는 정규직교 행렬이고 *r*은 상삼각 행렬입니다.

  **매개변수:**
    **a : array_like, shape (…, M, N)**
      차원이 2 이상인 유사 배열 객체입니다.

    **mode : {‘reduced’, ‘complete’, ‘r’, ‘raw’}, optional, default: ‘reduced’**
      K = min(M, N)일 때

      - ‘reduced’ : 차원이 (…, M, K), (…, K, N)인 Q, R을 반환합니다
      - ‘complete’ : 차원이 (…, M, M), (…, M, N)인 Q, R을 반환합니다
      - ‘r’ : 차원이 (…, K, N)인 R만 반환합니다
      - ‘raw’ : 차원이 (…, N, M), (…, K,)인 h, tau를 반환합니다

      옵션 ‘reduced’, ‘complete, ‘raw’는 numpy 1.8에 새로 추가되었습니다. 자세한 내용은 참고 사항(notes)을 보세요. 기본값은 ‘reduced’이며, 이전 버전 numpy와의 하위 호환성을 유지하기 위해 이 값과 옛 기본값 ‘full’은 모두 생략할 수 있습니다. ‘raw’ 모드에서 반환되는 배열 h는 Fortran 호출을 위해 전치되어 있다는 점에 유의하세요. ‘economic’ 모드는 사용 중단되었습니다. 하위 호환성을 위해 ‘full’과 ‘economic’ 모드는 첫 글자만으로 전달할 수 있지만, 다른 모드는 모두 전체 철자를 써야 합니다. 자세한 설명은 참고 사항(Notes)을 보세요.

  **반환값:**
    **Q : ndarray of float or complex, optional**
      정규직교 열을 가진 행렬입니다. mode = ‘complete’이면 결과는 a가 실수인지 복소수인지에 따라 직교/유니터리 행렬입니다. 이 경우 행렬식은 +/- 1 중 하나일 수 있습니다. 입력 배열의 차원 수가 2보다 크면 위의 성질을 가진 행렬들의 스택을 반환합니다.

    **R : ndarray of float or complex, optional**
      상삼각 행렬이며, 입력 배열의 차원 수가 2보다 크면 상삼각 행렬의 스택입니다.

    **(h, tau) : np.double 또는 np.cdouble의 ndarray, optional**
      배열 h에는 r과 함께 q를 생성하는 하우스홀더 반사자(Householder reflector)가 들어 있습니다. tau 배열에는 반사자의 스케일링 인자가 들어 있습니다. 사용 중단된 ‘economic’ 모드에서는 h만 반환합니다.

  **발생하는 예외:**
    **LinAlgError**
      분해에 실패한 경우.

  더 보기

  **[`scipy.linalg.qr`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.qr.html)**
    SciPy의 비슷한 함수입니다.

  **[`scipy.linalg.rq`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.rq.html)**
    행렬의 RQ 분해를 계산합니다.

  참고 사항

  mode가 ‘reduced’ 또는 ‘complete’이면 결과는 `Q`와 `R` 어트리뷰트를 가진 namedtuple입니다.

  LAPACK 루틴 `dgeqrf`, `zgeqrf`, `dorgqr`, `zungqr`에 대한 인터페이스입니다.

  qr 분해에 대한 자세한 내용은 예를 들어 다음을 참고하세요: <https://en.wikipedia.org/wiki/QR_factorization>

  ‘raw’ 모드를 제외하면 *ndarray*의 서브클래스가 유지됩니다. 따라서 *a*가 *matrix* 형이면 모든 반환값도 matrix입니다.

  NumPy 1.8.0에서 mode에 새 옵션 ‘reduced’, ‘complete’, ‘raw’가 추가되었고, 옛 옵션 ‘full’은 ‘reduced’의 별칭이 되었습니다. 또한 ‘full’과 ‘economic’ 옵션은 사용 중단되었습니다. ‘full’이 이전 기본값이고 ‘reduced’가 새 기본값이므로, *mode*를 기본값으로 두면 하위 호환성을 유지할 수 있습니다. ‘raw’ 옵션은 하우스홀더 반사자를 사용해 배열에 q를 곱할 수 있는 LAPACK 루틴을 사용할 수 있도록 추가되었습니다. 이 경우 반환되는 배열은 np.double 또는 np.cdouble 형이며, h 배열은 FORTRAN과 호환되도록 전치되어 있다는 점에 유의하세요. ‘raw’ 반환값을 사용하는 루틴은 현재 numpy에 공개되어 있지 않지만, 일부는 lapack_lite에 있으며 필요한 작업을 기다리고 있을 뿐입니다.

  예제

  ```python
  >>> import numpy as np
  >>> rng = np.random.default_rng()
  >>> a = rng.normal(size=(9, 6))
  >>> Q, R = np.linalg.qr(a)
  >>> np.allclose(a, np.dot(Q, R))  # a does equal QR
  True
  >>> R2 = np.linalg.qr(a, mode='r')
  >>> np.allclose(R, R2)  # mode='r' returns the same R as mode='full'
  True
  >>> a = np.random.normal(size=(3, 2, 2)) # Stack of 2 x 2 matrices as input
  >>> Q, R = np.linalg.qr(a)
  >>> Q.shape
  (3, 2, 2)
  >>> R.shape
  (3, 2, 2)
  >>> np.allclose(a, np.matmul(Q, R))
  True
  ```

  [`qr`](#numpy.linalg.qr "numpy.linalg.qr")의 일반적인 용도인 최소제곱 문제 풀이를 보여 주는 예입니다

  데이터 {(0,1), (1,0), (1,2), (2,1)}에 대해 `y = y0 + mx`에서 최소제곱의 의미로 가장 좋은 *m*과 *y0*는 무엇일까요? (점들을 그려 보면 y0 = 0, m = 1이어야 함을 알 수 있습니다.) 답은 과잉 결정 행렬 방정식 `Ax = b`를 풀어서 구하며, 여기서 각 항은 다음과 같습니다:

  ```python
  A = array([[0, 1], [1, 1], [1, 1], [2, 1]])
  x = array([[y0], [m]])
  b = array([[1], [0], [2], [1]])
  ```

  Q가 정규직교인 A = QR이면(그람-슈미트 과정으로 항상 가능합니다) `x = inv(R) * (Q.T) * b`입니다. (그러나 실제 numpy에서는 단순히 [`lstsq`](numpy.linalg.lstsq.md#numpy.linalg.lstsq "numpy.linalg.lstsq")를 사용합니다.)

  ```python
  >>> A = np.array([[0, 1], [1, 1], [1, 1], [2, 1]])
  >>> A
  array([[0, 1],
         [1, 1],
         [1, 1],
         [2, 1]])
  >>> b = np.array([1, 2, 2, 3])
  >>> Q, R = np.linalg.qr(A)
  >>> p = np.dot(Q.T, b)
  >>> np.dot(np.linalg.inv(R), p)
  array([  1.,   1.])
  ```
