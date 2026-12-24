<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.matrix_rank.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.matrix_rank

**numpy.linalg.matrix_rank(*A*, *tol=None*, *hermitian=False*, *, *rtol=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L2051-L2161)**
  SVD 방법을 사용하여 배열의 행렬 랭크를 반환합니다

  배열의 계수(rank)는 *tol*보다 큰 배열 특잇값의 개수입니다.

  **매개변수:**
    **A : {(M,), (…, M, N)} array_like**
      입력 벡터 또는 행렬의 스택입니다.

    **tol : (…) array_like, float, optional**
      이 값보다 작은 SVD 값을 0으로 간주하는 임곗값입니다. *tol*이 None이고, `S`가 *M*의 특잇값을 담은 배열이며 `eps`가 `S`의 데이터 타입에 대한 엡실론 값이면, *tol*은 `S.max() * max(M, N) * eps`로 설정됩니다.

    **hermitian : bool, 선택 사항**
      True이면 *A*를 에르미트(실수 값이면 대칭) 행렬로 가정하여 더 효율적인 방법으로 특잇값을 구합니다. 기본값은 False입니다.

    **rtol : (…) array_like, float, optional**
      상대 허용 오차 성분에 대한 매개변수입니다. `tol`과 `rtol` 중 한 번에 하나만 설정할 수 있습니다. 기본값은 `max(M, N) * eps`입니다.

      버전 2.0.0에 추가.

  **반환값:**
    **rank : (…) array_like**
      A의 계수(rank)입니다.

  참고 사항

  계수 부족(rank deficiency)을 감지하는 기본 임곗값은 *A*의 특잇값 크기에 대한 검사입니다. 기본적으로 `S.max() * max(M, N) * eps`보다 작은 특잇값을 계수 부족을 나타내는 것으로 봅니다(기호는 위에서 정의한 것과 같습니다). 이는 MATLAB이 사용하는 알고리즘입니다 [[1]](#ra43e662d710b-1). 또한 *Numerical recipes* 의 선형 최소제곱에 대한 SVD 해를 논의하는 부분에도 나옵니다 [[2]](#ra43e662d710b-2).

  이 기본 임곗값은 SVD 계산의 수치 오차를 고려해 계수 부족을 감지하도록 설계되었습니다. *A*에 *A*의 다른 열들의 (부동소수점에서) 정확한 선형 결합인 열이 있다고 생각해 보세요. *A*에 대해 SVD를 계산해도 일반적으로 정확히 0인 특잇값이 나오지는 않습니다. 가장 작은 SVD 값이 0과 차이 나는 것은 SVD 계산의 수치적 부정확성 때문입니다. 작은 SVD 값에 대한 임곗값은 이 수치적 부정확성을 고려하며, 기본 임곗값은 그러한 수치적 계수 부족을 감지합니다. *A*의 일부 열의 선형 결합이 *A*의 다른 열과 정확히 같지 않고 *A*의 다른 열에 수치적으로 매우 가깝기만 하더라도, 이 임곗값은 행렬 *A*를 계수 부족으로 판정할 수 있습니다.

  이 기본 임곗값을 선택한 이유는 널리 쓰이기 때문입니다. 다른 임곗값도 가능합니다. 예를 들어 *Numerical recipes* 2007년판의 다른 부분에는 `S.max() * np.finfo(A.dtype).eps / 2. * np.sqrt(m + n + 1.)`라는 대안 임곗값이 있습니다. 저자들은 이 임곗값이 “예상 반올림 오차(expected roundoff error)”에 기반한다고 설명합니다(p 71).

  위의 임곗값들은 SVD 계산의 부동소수점 반올림 오차를 다룹니다. 그러나 *A*의 오차 원인에 대해 더 많은 정보가 있어서 *유효* 계수 부족을 감지하기 위해 다른 허용 오차 값을 고려할 수도 있습니다. 가장 유용한 허용 오차의 척도는 행렬에 사용하려는 연산에 따라 달라집니다. 예를 들어 데이터가 부동소수점 엡실론보다 큰 불확도를 가진 불확실한 측정에서 나온 것이라면, 그 불확도에 가까운 허용 오차를 선택하는 것이 나을 수 있습니다. 불확도가 상대적이지 않고 절대적이라면 허용 오차도 절대적일 수 있습니다.

  참고 문헌

  [[1](#id1)]

  MATLAB reference documentation, “Rank”
  <https://www.mathworks.com/help/techdoc/ref/rank.html>

  [[2](#id2)]

  W. H. Press, S. A. Teukolsky, W. T. Vetterling and B. P. Flannery,
  “Numerical Recipes (3rd edition)”, Cambridge University Press, 2007,
  page 795.

  예제

  ```python
  >>> import numpy as np
  >>> from numpy.linalg import matrix_rank
  >>> matrix_rank(np.eye(4)) # Full rank matrix
  4
  >>> I=np.eye(4); I[-1,-1] = 0. # rank deficient matrix
  >>> matrix_rank(I)
  3
  >>> matrix_rank(np.ones((4,))) # 1 dimension - rank 1 unless all 0
  1
  >>> matrix_rank(np.zeros((4,)))
  0
  ```
