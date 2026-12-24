<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.solve.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.solve

**numpy.linalg.solve(*a*, *b*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L374-L465)**
  선형 행렬 방정식 또는 선형 스칼라 방정식의 연립계를 풉니다.

  적정 결정(well-determined), 즉 완전 계수(full rank)인 선형 행렬 방정식 *ax = b*의 “정확한” 해 *x*를 계산합니다.

  **매개변수:**
    **a : (…, M, M) array_like**
      계수 행렬입니다.

    **b : {(M,), (…, M, K)}, array_like**
      세로 좌표 또는 “종속 변수” 값입니다.

  **반환값:**
    **x : {(…, M,), (…, M, K)} ndarray**
      연립방정식 a x = b의 해입니다. 반환되는 형상은 b의 형상이 (M,)이면 (…, M)이고, b가 (…, M, K)이면 (…, M, K)입니다. 여기서 “…” 부분은 a와 b 사이에서 브로드캐스트됩니다.

  **발생하는 예외:**
    **LinAlgError**
      *a*가 특이 행렬이거나 정사각 행렬이 아닌 경우.

  더 보기

  **[`scipy.linalg.solve`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.solve.html)**
    SciPy의 비슷한 함수입니다.

  참고 사항

  브로드캐스팅 규칙이 적용됩니다. 자세한 내용은 [`numpy.linalg`](../routines.linalg.md#module-numpy.linalg "numpy.linalg") 문서를 참고하세요.

  해는 LAPACK 루틴 `_gesv`를 사용해 계산합니다.

  *a*는 정사각 행렬이고 완전 계수여야 합니다. 즉 모든 행(또는 마찬가지로 모든 열)이 선형 독립이어야 합니다. 둘 중 하나라도 참이 아니면 [`lstsq`](numpy.linalg.lstsq.md#numpy.linalg.lstsq "numpy.linalg.lstsq")를 사용해 연립방정식의 최소제곱 의미로 가장 좋은 “해”를 구하세요.

  버전 2.0에서 변경: b 배열은 정확히 1차원인 경우에만 형상 (M,)의 열 벡터로 취급합니다. 그 밖의 모든 경우에는 (M, K) 행렬의 스택으로 취급합니다. 이전에는 b.ndim이 a.ndim - 1과 같으면 b를 (M,) 벡터의 스택으로 취급했습니다.

  참고 문헌

  [1]

  G. Strang, *Linear Algebra and Its Applications*, 2nd Ed., Orlando,
  FL, Academic Press, Inc., 1980, pg. 22.

  예제

  연립방정식 `x0 + 2 * x1 = 1`과 `3 * x0 + 5 * x1 = 2`를 풉니다:

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, 2], [3, 5]])
  >>> b = np.array([1, 2])
  >>> x = np.linalg.solve(a, b)
  >>> x
  array([-1.,  1.])
  ```

  해가 올바른지 확인합니다:

  ```python
  >>> np.allclose(np.dot(a, x), b)
  True
  ```
