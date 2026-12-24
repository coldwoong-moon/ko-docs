<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.svd.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.svd

**numpy.linalg.svd(*a*, *full_matrices=True*, *compute_uv=True*, *hermitian=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L1666-L1852)**
  특잇값 분해입니다.

  *a*가 2차원 배열이고 `full_matrices=False`이면 `u @ np.diag(s) @ vh = (u * s) @ vh`로 분해됩니다. 여기서 *u*와 *vh*의 에르미트 전치는 정규직교 열을 가진 2차원 배열이고, *s*는 *a*의 특잇값으로 이루어진 1차원 배열입니다. *a*가 더 높은 차원이면 아래에서 설명하는 것처럼 스택 모드로 SVD를 적용합니다.

  **매개변수:**
    **a : (…, M, N) array_like**
      `a.ndim >= 2`인 실수 또는 복소수 배열입니다.

    **full_matrices : bool, 선택 사항**
      True(기본값)이면 *u*와 *vh*의 형상은 각각 `(..., M, M)`과 `(..., N, N)`입니다. 그렇지 않으면 형상은 각각 `(..., M, K)`와 `(..., K, N)`이며, 여기서 `K = min(M, N)`입니다.

    **compute_uv : bool, 선택 사항**
      *s*에 더해 *u*와 *vh*도 계산할지 여부입니다. 기본값은 True입니다.

    **hermitian : bool, 선택 사항**
      True이면 *a*를 에르미트(실수 값이면 대칭) 행렬로 가정하여 더 효율적인 방법으로 특잇값을 구합니다. 기본값은 False입니다.

  **반환값:**
    **U : { (…, M, M), (…, M, K) } array**
      유니터리 배열(들)입니다. 처음 `a.ndim - 2`개 차원의 크기는 입력 *a*와 같습니다. 마지막 두 차원의 크기는 *full_matrices* 값에 따라 달라집니다. *compute_uv*가 True일 때만 반환합니다.

    **S : (…, K) array**
      특잇값을 담은 벡터(들)이며, 각 벡터 안에서 내림차순으로 정렬됩니다. 처음 `a.ndim - 2`개 차원의 크기는 입력 *a*와 같습니다.

    **Vh : { (…, N, N), (…, K, N) } array**
      유니터리 배열(들)입니다. 처음 `a.ndim - 2`개 차원의 크기는 입력 *a*와 같습니다. 마지막 두 차원의 크기는 *full_matrices* 값에 따라 달라집니다. *compute_uv*가 True일 때만 반환합니다.

  **발생하는 예외:**
    **LinAlgError**
      SVD 계산이 수렴하지 않는 경우.

  더 보기

  **[`scipy.linalg.svd`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.svd.html)**
    SciPy의 비슷한 함수입니다.

  **[`scipy.linalg.svdvals`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.svdvals.html)**
    행렬의 특잇값을 계산합니다.

  참고 사항

  *compute_uv*가 True이면 결과는 *U*, *S*, *Vh*라는 어트리뷰트 이름을 가진 namedtuple입니다.

  분해는 LAPACK 루틴 `_gesdd`를 사용해 수행합니다.

  SVD는 보통 2차원 행렬 \(A\)의 분해로 설명합니다. 더 높은 차원의 경우는 아래에서 논의합니다. 2차원의 경우 SVD는 \(A = U S V^H\)로 쓰며, 여기서 \(A = a\), \(U= u\), \(S= \mathtt{np.diag}(s)\), \(V^H = vh\)입니다. 1차원 배열 *s*에는 *a*의 특잇값이 들어 있고, *u*와 *vh*는 유니터리입니다. *vh*의 행은 \(A^H A\)의 고유벡터이고, *u*의 열은 \(A A^H\)의 고유벡터입니다. 두 경우 모두 대응하는 (0이 아닐 수 있는) 고윳값은 `s**2`로 주어집니다.

  *a*의 차원이 두 개보다 많으면 [여러 행렬에 대한 동시 선형대수](../routines.linalg.md#routines-linalg-broadcasting)에서 설명하는 브로드캐스팅 규칙이 적용됩니다. 이는 SVD가 “스택” 모드로 작동한다는 뜻입니다. 즉 처음 `a.ndim - 2`개 차원의 모든 인덱스를 순회하면서 각 조합마다 마지막 두 인덱스에 SVD를 적용합니다. 행렬 *a*는 분해 결과로부터 `(u * s[..., None, :]) @ vh` 또는 `u @ (s[..., None] * vh)`로 재구성할 수 있습니다. (3.5 미만의 python 버전에서는 `@` 연산자를 `np.matmul` 함수로 바꿀 수 있습니다.)

  *a*가 (`ndarray`가 아니라) `matrix` 객체이면 모든 반환값도 그렇습니다.

  예제

  ```python
  >>> import numpy as np
  >>> rng = np.random.default_rng()
  >>> a = rng.normal(size=(9, 6)) + 1j*rng.normal(size=(9, 6))
  >>> b = rng.normal(size=(2, 7, 8, 3)) + 1j*rng.normal(size=(2, 7, 8, 3))
  ```

  전체 SVD에 기반한 재구성, 2차원의 경우:

  ```python
  >>> U, S, Vh = np.linalg.svd(a, full_matrices=True)
  >>> U.shape, S.shape, Vh.shape
  ((9, 9), (6,), (6, 6))
  >>> np.allclose(a, np.dot(U[:, :6] * S, Vh))
  True
  >>> smat = np.zeros((9, 6), dtype=np.complex128)
  >>> smat[:6, :6] = np.diag(S)
  >>> np.allclose(a, np.dot(U, np.dot(smat, Vh)))
  True
  ```

  축소된 SVD에 기반한 재구성, 2차원의 경우:

  ```python
  >>> U, S, Vh = np.linalg.svd(a, full_matrices=False)
  >>> U.shape, S.shape, Vh.shape
  ((9, 6), (6,), (6, 6))
  >>> np.allclose(a, np.dot(U * S, Vh))
  True
  >>> smat = np.diag(S)
  >>> np.allclose(a, np.dot(U, np.dot(smat, Vh)))
  True
  ```

  전체 SVD에 기반한 재구성, 4차원의 경우:

  ```python
  >>> U, S, Vh = np.linalg.svd(b, full_matrices=True)
  >>> U.shape, S.shape, Vh.shape
  ((2, 7, 8, 8), (2, 7, 3), (2, 7, 3, 3))
  >>> np.allclose(b, np.matmul(U[..., :3] * S[..., None, :], Vh))
  True
  >>> np.allclose(b, np.matmul(U[..., :3], S[..., None] * Vh))
  True
  ```

  축소된 SVD에 기반한 재구성, 4차원의 경우:

  ```python
  >>> U, S, Vh = np.linalg.svd(b, full_matrices=False)
  >>> U.shape, S.shape, Vh.shape
  ((2, 7, 8, 3), (2, 7, 3), (2, 7, 3, 3))
  >>> np.allclose(b, np.matmul(U * S[..., None, :], Vh))
  True
  >>> np.allclose(b, np.matmul(U, S[..., None] * Vh))
  True
  ```
