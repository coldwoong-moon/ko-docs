<!-- 원문: https://scikit-learn.org/stable/modules/metrics.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 8.8. 쌍별 거리 척도, 유사도, 커널

[`sklearn.metrics.pairwise`](https://scikit-learn.org/stable/api/sklearn.metrics.html "(sklref에서)") 하위 모듈은 샘플 집합의 쌍별 거리나 유사도를 평가하는 유틸리티를 구현합니다.

이 모듈에는 거리 척도와 커널이 모두 들어 있습니다. 여기서는 이 둘을 간단히 요약합니다.

거리 척도는 객체 `a`와 `b`가 객체 `a`와 `c`보다 “더 비슷하다”고 간주되면 `d(a, b) < d(a, c)`가 되는 함수 `d(a, b)`입니다. 정확히 같은 두 객체의 거리는 0입니다. 가장 널리 쓰이는 예 중 하나는 유클리드 거리입니다. ‘진정한’ 거리 척도이려면 다음 네 가지 조건을 만족해야 합니다:

```python
1. d(a, b) >= 0, for all a and b
2. d(a, b) == 0, if and only if a = b, positive definiteness
3. d(a, b) == d(b, a), symmetry
4. d(a, c) <= d(a, b) + d(b, c), the triangle inequality
```

커널은 유사도의 척도입니다. 즉 객체 `a`와 `b`가 객체 `a`와 `c`보다 “더 비슷하다”고 간주되면 `s(a, b) > s(a, c)`입니다. 커널은 양의 준정부호이기도 해야 합니다.

거리 척도와 커널 같은 유사도 척도 사이를 변환하는 방법은 여러 가지가 있습니다. `D`를 거리, `S`를 커널이라고 합시다.

1. **`S = np.exp(-D * gamma)`. 여기서 `gamma`를 선택하는 휴리스틱 하나는**
     `1 / num_features`입니다
2. `S = 1. / (D / np.max(D))`

`X`의 행 벡터와 `Y`의 행 벡터 사이의 거리는 [`pairwise_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise_distances.html#sklearn.metrics.pairwise_distances "(sklref에서)")를 사용해 평가할 수 있습니다. `Y`를 생략하면 `X`의 행 벡터 사이의 쌍별 거리를 계산합니다. 마찬가지로 [`pairwise.pairwise_kernels`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.pairwise_kernels.html#sklearn.metrics.pairwise.pairwise_kernels "(sklref에서)")는 여러 커널 함수를 사용해 `X`와 `Y` 사이의 커널을 계산하는 데 사용할 수 있습니다. 자세한 내용은 API 참조를 확인하세요.

```python
>>> import numpy as np
>>> from sklearn.metrics import pairwise_distances
>>> from sklearn.metrics.pairwise import pairwise_kernels
>>> X = np.array([[2, 3], [3, 5], [5, 8]])
>>> Y = np.array([[1, 0], [2, 1]])
>>> pairwise_distances(X, Y, metric='manhattan')
array([[ 4.,  2.],
       [ 7.,  5.],
       [12., 10.]])
>>> pairwise_distances(X, metric='manhattan')
array([[0., 3., 8.],
       [3., 0., 5.],
       [8., 5., 0.]])
>>> pairwise_kernels(X, Y, metric='linear')
array([[ 2.,  7.],
       [ 3., 11.],
       [ 5., 18.]])
```

## 8.8.1. 코사인 유사도

[`cosine_similarity`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html#sklearn.metrics.pairwise.cosine_similarity "(sklref에서)")는 벡터의 L2 정규화된 점곱을 계산합니다. 즉 \(x\)와 \(y\)가 행 벡터이면 코사인 유사도 \(k\)는 다음과 같이 정의됩니다.

\[k(x, y) = \frac{x y^\top}{\|x\| \|y\|}\]

유클리드(L2) 정규화는 벡터를 단위 구면에 투영하고, 그 점곱은 벡터가 나타내는 점 사이의 각도의 코사인이 되므로 이를 코사인 유사도라고 합니다.

이 커널은 tf-idf 벡터로 표현된 문서의 유사도를 계산하는 데 널리 쓰입니다. [`cosine_similarity`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html#sklearn.metrics.pairwise.cosine_similarity "(sklref에서)")는 `scipy.sparse` 행렬을 받습니다. (`sklearn.feature_extraction.text`의 tf-idf 기능은 정규화된 벡터를 만들 수 있으며, 이 경우 [`cosine_similarity`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html#sklearn.metrics.pairwise.cosine_similarity "(sklref에서)")는 [`linear_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.linear_kernel.html#sklearn.metrics.pairwise.linear_kernel "(sklref에서)")과 동등하고 더 느릴 뿐이라는 점에 유의하세요.)

참고 문헌

- C.D. Manning, P. Raghavan and H. Schütze (2008). Introduction to
  Information Retrieval. Cambridge University Press.
  <https://nlp.stanford.edu/IR-book/html/htmledition/the-vector-space-model-for-scoring-1.html>

## 8.8.2. 선형 커널

[`linear_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.linear_kernel.html#sklearn.metrics.pairwise.linear_kernel "(sklref에서)") 함수는 선형 커널, 즉 `degree=1`이고 `coef0=0`(동차)인 [`polynomial_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.polynomial_kernel.html#sklearn.metrics.pairwise.polynomial_kernel "(sklref에서)")의 특수한 경우를 계산합니다. `x`와 `y`가 열 벡터이면 선형 커널은 다음과 같습니다.

\[k(x, y) = x^\top y\]

## 8.8.3. 다항 커널

[`polynomial_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.polynomial_kernel.html#sklearn.metrics.pairwise.polynomial_kernel "(sklref에서)") 함수는 두 벡터 사이의 d차 다항 커널을 계산합니다. 다항 커널은 두 벡터 사이의 유사도를 나타냅니다. 개념적으로 다항 커널은 같은 차원에서의 벡터 사이의 유사도뿐 아니라 차원에 걸친 유사도도 고려합니다. 머신러닝 알고리즘에서 사용하면 특성의 상호작용을 고려할 수 있습니다.

다항 커널은 다음과 같이 정의됩니다.

\[k(x, y) = (\gamma x^\top y +c_0)^d\]

여기서:

- `x`, `y`는 입력 벡터입니다
- `d`는 커널 차수입니다

\(c_0 = 0\)이면 커널이 동차라고 합니다.

## 8.8.4. 시그모이드 커널

[`sigmoid_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.sigmoid_kernel.html#sklearn.metrics.pairwise.sigmoid_kernel "(sklref에서)") 함수는 두 벡터 사이의 시그모이드 커널을 계산합니다. 시그모이드 커널은 쌍곡탄젠트 또는 다층 퍼셉트론이라고도 합니다(신경망 분야에서 뉴런 활성화 함수로 자주 사용되기 때문입니다). 다음과 같이 정의됩니다.

\[k(x, y) = \tanh( \gamma x^\top y + c_0)\]

여기서:

- `x`, `y`는 입력 벡터입니다
- \(\gamma\)는 기울기라고 합니다
- \(c_0\)은 절편이라고 합니다

## 8.8.5. RBF 커널

[`rbf_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.rbf_kernel.html#sklearn.metrics.pairwise.rbf_kernel "(sklref에서)") 함수는 두 벡터 사이의 방사 기저 함수(RBF) 커널을 계산합니다. 이 커널은 다음과 같이 정의됩니다.

\[k(x, y) = \exp( -\gamma \| x-y \|^2)\]

여기서 `x`와 `y`는 입력 벡터입니다. \(\gamma = \sigma^{-2}\)이면 이 커널은 분산이 \(\sigma^2\)인 가우스 커널이라고 합니다.

## 8.8.6. 라플라스 커널

[`laplacian_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.laplacian_kernel.html#sklearn.metrics.pairwise.laplacian_kernel "(sklref에서)") 함수는 방사 기저 함수 커널의 변형으로, 다음과 같이 정의됩니다.

\[k(x, y) = \exp( -\gamma \| x-y \|_1)\]

여기서 `x`와 `y`는 입력 벡터이고 \(\|x-y\|_1\)은 입력 벡터 사이의 맨해튼 거리입니다.

잡음 없는 데이터에 적용하는 ML에서 유용한 것으로 입증되었습니다. 예를 들어 [Machine learning for quantum mechanics in a nutshell](https://onlinelibrary.wiley.com/doi/10.1002/qua.24954/abstract/)을 참고하세요.

## 8.8.7. 카이제곱 커널

카이제곱 커널은 컴퓨터 비전 애플리케이션에서 비선형 SVM을 훈련하는 데 매우 널리 쓰입니다. [`chi2_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.chi2_kernel.html#sklearn.metrics.pairwise.chi2_kernel "(sklref에서)")을 사용해 계산한 다음 `kernel="precomputed"`와 함께 [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")에 전달할 수 있습니다:

```python
>>> from sklearn.svm import SVC
>>> from sklearn.metrics.pairwise import chi2_kernel
>>> X = [[0, 1], [1, 0], [.2, .8], [.7, .3]]
>>> y = [0, 1, 0, 1]
>>> K = chi2_kernel(X, gamma=.5)
>>> K
array([[1.        , 0.36787944, 0.89483932, 0.58364548],
       [0.36787944, 1.        , 0.51341712, 0.83822343],
       [0.89483932, 0.51341712, 1.        , 0.7768366 ],
       [0.58364548, 0.83822343, 0.7768366 , 1.        ]])

>>> svm = SVC(kernel='precomputed').fit(K, y)
>>> svm.predict(K)
array([0, 1, 0, 1])
```

`kernel` 인수로 직접 사용할 수도 있습니다:

```python
>>> svm = SVC(kernel=chi2_kernel).fit(X, y)
>>> svm.predict(X)
array([0, 1, 0, 1])
```

카이제곱 커널은 다음과 같습니다.

\[k(x, y) = \exp \left (-\gamma \sum_i \frac{(x[i] - y[i]) ^ 2}{x[i] + y[i]} \right )\]

데이터는 음수가 아니라고 가정하며, L1 노름이 1이 되도록 정규화하는 경우가 많습니다. 정규화의 근거는 이산 확률 분포 사이의 거리인 카이제곱 거리와의 연관성입니다.

카이제곱 커널은 시각 단어의 히스토그램(가방)에 가장 흔히 사용됩니다.

참고 문헌

- Zhang, J. and Marszalek, M. and Lazebnik, S. and Schmid, C.
  Local features and kernels for classification of texture and object
  categories: A comprehensive study
  International Journal of Computer Vision 2007
  <https://hal.archives-ouvertes.fr/hal-00171412/document>
