<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.cov.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.cov

**numpy.cov(*m*, *y=None*, *rowvar=True*, *bias=False*, *ddof=None*, *fweights=None*, *aweights=None*, *, *dtype=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L2688-L2903)**
  주어진 데이터와 가중치로 공분산 행렬을 추정합니다.

  공분산은 두 변수가 함께 변하는 정도를 나타냅니다. N차원 표본 \(X = [x_1, x_2, ..., x_N]^T\)를 살펴보면, 공분산 행렬 요소 \(C_{ij}\)는 \(x_i\)와 \(x_j\)의 공분산입니다. 요소 \(C_{ii}\)는 \(x_i\)의 분산입니다.

  알고리즘의 개요는 참고 사항을 참고하세요.

  **매개변수:**
    **m : array_like**
      여러 변수와 관측값을 담은 1차원 또는 2차원 배열입니다. *m*의 각 행은 변수를, 각 열은 모든 변수에 대한 하나의 관측값을 나타냅니다. 아래의 *rowvar*도 참고하세요.

    **y : array_like, optional**
      추가 변수 및 관측값의 집합입니다. *y*의 형태는 *m*과 같습니다.

    **rowvar : bool, 선택 사항**
      *rowvar*가 True(기본값)이면 각 행이 변수를 나타내고 관측값은 열에 있습니다. 그렇지 않으면 관계가 전치되어 각 열이 변수를 나타내고 행에 관측값이 담깁니다.

    **bias : bool, 선택 사항**
      기본 정규화(False)는 `(N - 1)`로 나누며, 여기서 `N`은 주어진 관측값의 수입니다(불편 추정값). *bias*가 True이면 `N`으로 정규화합니다. numpy 버전 1.5 이상에서는 `ddof` 키워드를 사용하여 이 값을 재정의할 수 있습니다.

    **ddof : int, optional**
      `None`이 아니면 *bias*가 의미하는 기본값을 재정의합니다. *fweights*와 *aweights*를 모두 지정하더라도 `ddof=1`은 불편 추정값을 반환하고 `ddof=0`은 단순 평균을 반환한다는 점에 유의하세요. 자세한 내용은 참고 사항을 참고하세요. 기본값은 `None`입니다.

    **fweights : array_like, int, optional**
      정수 빈도 가중치의 1차원 배열입니다. 각 관측 벡터를 반복해야 하는 횟수입니다.

    **aweights : array_like, optional**
      관측 벡터 가중치의 1차원 배열입니다. 이 상대 가중치는 보통 “중요하다”고 간주되는 관측값에서 크고 덜 “중요하다”고 간주되는 관측값에서 작습니다. `ddof=0`이면 가중치 배열을 사용하여 관측 벡터에 확률을 할당할 수 있습니다.

    **dtype : data-type, optional**
      결과의 데이터 타입입니다. 기본적으로 반환 데이터 타입은 최소한 [`numpy.float64`](../arrays.scalars.md#numpy.float64 "numpy.float64") 정밀도를 갖습니다.

      버전 1.20에 추가.

  **반환값:**
    **out : ndarray**
      변수의 공분산 행렬입니다.

  더 보기

  **[`corrcoef`](numpy.corrcoef.md#numpy.corrcoef "numpy.corrcoef")**
    정규화된 공분산 행렬입니다.

  참고 사항

  관측값이 관측 배열 *m*의 열에 있다고 가정하고, 간결하게 `f = fweights`, `a = aweights`라고 합시다. 가중 공분산을 계산하는 단계는 다음과 같습니다.

  ```python
  >>> m = np.arange(10, dtype=np.float64)
  >>> f = np.arange(10) * 2
  >>> a = np.arange(10) ** 2.
  >>> ddof = 1
  >>> w = f * a
  >>> v1 = np.sum(w)
  >>> v2 = np.sum(w * a)
  >>> m -= np.sum(m * w, axis=None, keepdims=True) / v1
  >>> cov = np.dot(m * w, m.T) * v1 / (v1**2 - ddof * v2)
  ```

  `a == 1`이면 정규화 계수 `v1 / (v1**2 - ddof * v2)`가 마땅히 `1 / (np.sum(f) - ddof)`가 된다는 점에 유의하세요.

  예제

  ```python
  >>> import numpy as np
  ```

  완벽하게 상관되지만 방향이 반대인 두 변수 \(x_0\)과 \(x_1\)을 살펴봅니다.

  ```python
  >>> x = np.array([[0, 2], [1, 1], [2, 0]]).T
  >>> x
  array([[0, 1, 2],
         [2, 1, 0]])
  ```

  \(x_0\)이 증가하는 동안 \(x_1\)은 감소한다는 점에 유의하세요. 공분산 행렬이 이를 분명하게 보여 줍니다.

  ```python
  >>> np.cov(x)
  array([[ 1., -1.],
         [-1.,  1.]])
  ```

  \(x_0\)과 \(x_1\) 사이의 상관관계를 보여 주는 요소 \(C_{0,1}\)이 음수라는 점에 유의하세요.

  또한 *x*와 *y*가 결합되는 방식에 유의하세요.

  ```python
  >>> x = [-2.1, -1,  4.3]
  >>> y = [3,  1.1,  0.12]
  >>> X = np.stack((x, y), axis=0)
  >>> np.cov(X)
  array([[11.71      , -4.286     ], # may vary
         [-4.286     ,  2.144133]])
  >>> np.cov(x, y)
  array([[11.71      , -4.286     ], # may vary
         [-4.286     ,  2.144133]])
  >>> np.cov(x)
  array(11.71)
  ```
