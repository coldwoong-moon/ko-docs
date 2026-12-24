<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.lstsq.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.lstsq

**numpy.linalg.lstsq(*a*, *b*, *rcond=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L2434-L2580)**
  선형 행렬 방정식의 최소제곱 해를 반환합니다.

  방정식 `a @ x = b`를 근사적으로 푸는 벡터 *x*를 계산합니다. 방정식은 부족 결정(under-determined), 적정 결정(well-determined), 과잉 결정(over-determined)일 수 있습니다(즉 *a*의 선형 독립인 행의 수가 선형 독립인 열의 수보다 작거나, 같거나, 클 수 있습니다). *a*가 정사각 행렬이고 완전 계수(full rank)이면 *x*는 (반올림 오차를 제외하면) 방정식의 “정확한” 해입니다. 그렇지 않으면 *x*는 유클리드 2-노름 \(||b - ax||\)을 최소화합니다. 최소화하는 해가 여러 개이면 2-노름 \(||x||\)이 가장 작은 해를 반환합니다.

  **매개변수:**
    **a : (M, N) array_like**
      “계수” 행렬입니다.

    **b : {(M,), (M, K)} array_like**
      세로 좌표 또는 “종속 변수” 값입니다. *b*가 2차원이면 *b*의 *K*개 열 각각에 대해 최소제곱 해를 계산합니다.

    **rcond : float, optional**
      *a*의 작은 특잇값에 대한 절단 비율입니다. 계수(rank)를 결정할 때, 특잇값이 *a*의 가장 큰 특잇값의 *rcond* 배보다 작으면 0으로 취급합니다. 기본값은 기계 정밀도에 `max(M, N)`을 곱한 값입니다. `-1`을 전달하면 기계 정밀도를 사용합니다.

      버전 2.0에서 변경: 이전에는 기본값이 `-1`이었지만, 이것이 바뀔 것이라는 경고가 표시되었습니다.

  **반환값:**
    **x : {(N,), (N, K)} ndarray**
      최소제곱 해입니다. *b*가 2차원이면 해는 *x*의 *K*개 열에 있습니다.

    **residuals : {(1,), (K,), (0,)} ndarray**
      잔차 제곱합입니다. `b - a @ x`의 각 열에 대한 유클리드 2-노름의 제곱입니다. *a*의 계수가 N보다 작거나 M <= N이면 빈 배열입니다. *b*가 1차원이면 (1,) 형상의 배열입니다. 그 밖의 경우 형상은 (K,)입니다.

    **rank : int**
      행렬 *a*의 계수(rank)입니다.

    **s : (min(M, N),) ndarray**
      *a*의 특잇값입니다.

  **발생하는 예외:**
    **LinAlgError**
      계산이 수렴하지 않는 경우.

  더 보기

  **[`scipy.linalg.lstsq`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.lstsq.html)**
    SciPy의 비슷한 함수입니다.

  참고 사항

  *b*가 matrix이면 모든 배열 결과가 matrix로 반환됩니다.

  예제

  잡음이 섞인 데이터 점들에 직선 `y = mx + c`를 맞춥니다:

  ```python
  >>> import numpy as np
  >>> x = np.array([0, 1, 2, 3])
  >>> y = np.array([-1, 0.2, 0.9, 2.1])
  ```

  계수를 살펴보면 직선의 기울기는 대략 1이고 y축과는 대략 -1에서 만나야 함을 알 수 있습니다.

  직선의 방정식을 `y = Ap`로 다시 쓸 수 있습니다. 여기서 `A = [[x 1]]`이고 `p = [[m], [c]]`입니다. 이제 [`lstsq`](#numpy.linalg.lstsq "numpy.linalg.lstsq")를 사용해 *p*를 구합니다:

  ```python
  >>> A = np.vstack([x, np.ones(len(x))]).T
  >>> A
  array([[ 0.,  1.],
         [ 1.,  1.],
         [ 2.,  1.],
         [ 3.,  1.]])
  ```

  ```python
  >>> m, c = np.linalg.lstsq(A, y)[0]
  >>> m, c
  (1.0 -0.95) # may vary
  ```

  데이터를 맞춘 직선과 함께 그립니다:

  ```python
  >>> import matplotlib.pyplot as plt
  >>> _ = plt.plot(x, y, 'o', label='Original data', markersize=10)
  >>> _ = plt.plot(x, m*x + c, 'r', label='Fitted line')
  >>> _ = plt.legend()
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-linalg-lstsq-1.png.webp](../../../../numpy/_images/numpy-linalg-lstsq-1.png.webp)
