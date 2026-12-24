<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.pinv.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.pinv

**numpy.linalg.pinv(*a*, *rcond=None*, *hermitian=False*, *, *rtol=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L2170-L2282)**
  행렬의 (무어-펜로즈) 유사역행렬을 계산합니다.

  특잇값 분해(SVD)를 사용하고 모든 *큰* 특잇값을 포함하여 행렬의 일반화 역행렬을 계산합니다.

  **매개변수:**
    **a : (…, M, N) array_like**
      유사 역행렬을 구할 행렬 또는 행렬의 스택입니다.

    **rcond : (…) array_like of float, optional**
      작은 특잇값에 대한 절단값입니다. `rcond * largest_singular_value` 이하인 특잇값은 0으로 설정됩니다. 행렬의 스택에 대해 브로드캐스트됩니다. 기본값: `1e-15`.

    **hermitian : bool, 선택 사항**
      True이면 *a*를 에르미트(실수 값이면 대칭) 행렬로 가정하여 더 효율적인 방법으로 특잇값을 구합니다. 기본값은 False입니다.

    **rtol : (…) array_like of float, optional**
      *rcond*와 같지만 Array API와 호환되는 매개변수 이름입니다. *rcond*와 *rtol* 중 한 번에 하나만 설정할 수 있습니다. 둘 다 제공하지 않으면 NumPy의 기본값인 `1e-15`를 사용합니다. `rtol=None`을 전달하면 API 표준 기본값을 사용합니다.

      버전 2.0.0에 추가.

  **반환값:**
    **B : (…, N, M) ndarray**
      *a*의 유사 역행렬입니다. *a*가 *matrix* 인스턴스이면 *B*도 그렇습니다.

  **발생하는 예외:**
    **LinAlgError**
      SVD 계산이 수렴하지 않는 경우.

  더 보기

  **[`scipy.linalg.pinv`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.pinv.html)**
    SciPy의 비슷한 함수입니다.

  **[`scipy.linalg.pinvh`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.pinvh.html)**
    에르미트 행렬의 (무어-펜로즈) 유사 역행렬을 계산합니다.

  참고 사항

  행렬 A의 유사 역행렬은 \(A^+\)로 표기하며 다음과 같이 정의됩니다. “[최소제곱 문제] \(Ax = b\)를 ‘푸는’ 행렬”, 즉 \(\bar{x}\)가 그 해라면 \(A^+\)는 \(\bar{x} = A^+b\)를 만족하는 행렬입니다.

  \(Q_1 \Sigma Q_2^T = A\)가 A의 특잇값 분해이면 \(A^+ = Q_2 \Sigma^+ Q_1^T\)임을 보일 수 있습니다. 여기서 \(Q_{1,2}\)는 직교 행렬이고, \(\Sigma\)는 A의 이른바 특잇값들로 이루어진 (보통 그 뒤에 0이 이어지는) 대각 행렬이며, \(\Sigma^+\)는 단순히 A의 특잇값들의 역수로 이루어진 (역시 그 뒤에 0이 이어지는) 대각 행렬입니다. [[1]](#rec505eafac9d-1)

  참고 문헌

  [[1](#id1)]

  G. Strang, *Linear Algebra and Its Applications*, 2nd Ed., Orlando,
  FL, Academic Press, Inc., 1980, pp. 139-142.

  예제

  다음 예는 `a * a+ * a == a`와 `a+ * a * a+ == a+`를 확인합니다:

  ```python
  >>> import numpy as np
  >>> rng = np.random.default_rng()
  >>> a = rng.normal(size=(9, 6))
  >>> B = np.linalg.pinv(a)
  >>> np.allclose(a, np.dot(a, np.dot(B, a)))
  True
  >>> np.allclose(B, np.dot(B, np.dot(a, B)))
  True
  ```
