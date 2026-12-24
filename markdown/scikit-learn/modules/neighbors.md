<!-- 원문: https://scikit-learn.org/stable/modules/neighbors.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.6. 최근접 이웃

[`sklearn.neighbors`](https://scikit-learn.org/stable/api/sklearn.neighbors.html#module-sklearn.neighbors "(sklref에서)")는 비지도 및 지도 이웃 기반 학습 방법의 기능을 제공합니다. 비지도 최근접 이웃은 다른 많은 학습 방법, 특히 매니폴드 학습과 스펙트럼 군집화의 기초입니다. 지도 이웃 기반 학습에는 두 가지가 있습니다. 이산 레이블이 있는 데이터를 위한 [분류](#classification)와 연속 레이블이 있는 데이터를 위한 [회귀](#regression)입니다.

최근접 이웃 방법의 원리는 새로운 점에서 거리가 가장 가까운 훈련 샘플을 미리 정한 개수만큼 찾아 이들로부터 레이블을 예측하는 것입니다. 샘플의 수는 사용자가 정의한 상수(k-최근접 이웃 학습)이거나 점의 국소 밀도에 따라 달라질 수 있습니다(반경 기반 이웃 학습). 거리는 일반적으로 어떤 거리 척도든 될 수 있지만, 표준 유클리드 거리가 가장 흔한 선택입니다. 이웃 기반 방법은 모든 훈련 데이터를 단순히 “기억”하므로([Ball Tree](#ball-tree)나 [KD Tree](#kd-tree) 같은 빠른 인덱싱 구조로 변환할 수도 있습니다) *일반화하지 않는* 머신러닝 방법으로 알려져 있습니다.

최근접 이웃은 단순하지만 손글씨 숫자와 위성 이미지 장면을 비롯한 많은 분류 문제와 회귀 문제에서 성공을 거두었습니다. 비모수적 방법이므로 결정 경계가 매우 불규칙한 분류 상황에서 성공적인 경우가 많습니다.

[`sklearn.neighbors`](https://scikit-learn.org/stable/api/sklearn.neighbors.html#module-sklearn.neighbors "(sklref에서)")의 클래스는 NumPy 배열이나 `scipy.sparse` 행렬을 입력으로 처리할 수 있습니다. 밀집 행렬의 경우 가능한 거리 척도를 많이 지원합니다. 희소 행렬의 경우 탐색에 임의의 민코프스키 거리 척도를 지원합니다.

최근접 이웃을 핵심으로 사용하는 학습 루틴이 많이 있습니다. 한 예로 [밀도 추정](density.md#density-estimation) 절에서 다루는 [커널 밀도 추정](density.md#kernel-density)이 있습니다.

## 1.6.1. 비지도 최근접 이웃

[`NearestNeighbors`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NearestNeighbors.html#sklearn.neighbors.NearestNeighbors "(sklref에서)")는 비지도 최근접 이웃 학습을 구현합니다. 서로 다른 세 가지 최근접 이웃 알고리즘인 [`BallTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.BallTree.html#sklearn.neighbors.BallTree "(sklref에서)"), [`KDTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KDTree.html#sklearn.neighbors.KDTree "(sklref에서)"), 그리고 [`sklearn.metrics.pairwise`](https://scikit-learn.org/stable/api/sklearn.metrics.html "(sklref에서)")의 루틴에 기반한 무차별 대입(brute-force) 알고리즘에 대한 통일된 인터페이스 역할을 합니다. 이웃 탐색 알고리즘은 키워드 `'algorithm'`으로 선택하며, `['auto', 'ball_tree', 'kd_tree', 'brute']` 중 하나여야 합니다. 기본값 `'auto'`를 전달하면 알고리즘은 훈련 데이터에서 가장 좋은 접근법을 결정하려고 합니다. 각 옵션의 장단점에 대한 설명은 [최근접 이웃 알고리즘](#nearest-neighbor-algorithms)을 참고하세요.

경고

최근접 이웃 알고리즘에서 두 이웃 \(k+1\)과 \(k\)의 거리가 같지만 레이블이 다르면, 결과는 훈련 데이터의 순서에 따라 달라집니다.

### 1.6.1.1. 최근접 이웃 찾기

두 데이터 집합 사이의 최근접 이웃을 찾는 간단한 작업에는 [`sklearn.neighbors`](https://scikit-learn.org/stable/api/sklearn.neighbors.html#module-sklearn.neighbors "(sklref에서)")의 비지도 알고리즘을 사용할 수 있습니다.

```python
>>> from sklearn.neighbors import NearestNeighbors
>>> import numpy as np
>>> X = np.array([[-1, -1], [-2, -1], [-3, -2], [1, 1], [2, 1], [3, 2]])
>>> nbrs = NearestNeighbors(n_neighbors=2, algorithm='ball_tree').fit(X)
>>> distances, indices = nbrs.kneighbors(X)
>>> indices
array([[0, 1],
       [1, 0],
       [2, 1],
       [3, 4],
       [4, 3],
       [5, 4]]...)
>>> distances
array([[0.        , 1.        ],
       [0.        , 1.        ],
       [0.        , 1.41421356],
       [0.        , 1.        ],
       [0.        , 1.        ],
       [0.        , 1.41421356]])
```

쿼리 집합이 훈련 집합과 일치하므로 각 점의 최근접 이웃은 거리가 0인 그 점 자신입니다.

이웃한 점 사이의 연결을 보여 주는 희소 그래프를 효율적으로 만들 수도 있습니다.

```python
>>> nbrs.kneighbors_graph(X).toarray()
array([[1., 1., 0., 0., 0., 0.],
       [1., 1., 0., 0., 0., 0.],
       [0., 1., 1., 0., 0., 0.],
       [0., 0., 0., 1., 1., 0.],
       [0., 0., 0., 1., 1., 0.],
       [0., 0., 0., 0., 1., 1.]])
```

이 데이터셋은 인덱스 순서로 가까운 점이 매개변수 공간에서도 가깝도록 구성되어 있어서, K-최근접 이웃의 행렬이 근사적으로 블록 대각 행렬이 됩니다. 이런 희소 그래프는 비지도 학습에서 점 사이의 공간적 관계를 활용하는 여러 상황에서 유용합니다. 특히 [`Isomap`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.Isomap.html#sklearn.manifold.Isomap "(sklref에서)"), [`LocallyLinearEmbedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.LocallyLinearEmbedding.html#sklearn.manifold.LocallyLinearEmbedding "(sklref에서)"), [`SpectralClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.SpectralClustering.html#sklearn.cluster.SpectralClustering "(sklref에서)")을 참고하세요.

### 1.6.1.2. KDTree 클래스와 BallTree 클래스

또는 [`KDTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KDTree.html#sklearn.neighbors.KDTree "(sklref에서)") 클래스나 [`BallTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.BallTree.html#sklearn.neighbors.BallTree "(sklref에서)") 클래스를 직접 사용해 최근접 이웃을 찾을 수 있습니다. 이는 위에서 사용한 [`NearestNeighbors`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NearestNeighbors.html#sklearn.neighbors.NearestNeighbors "(sklref에서)") 클래스가 감싸고 있는 기능입니다. Ball Tree와 KD Tree의 인터페이스는 같습니다. 여기서는 KD Tree를 사용하는 예를 보여 줍니다.

```python
>>> from sklearn.neighbors import KDTree
>>> import numpy as np
>>> X = np.array([[-1, -1], [-2, -1], [-3, -2], [1, 1], [2, 1], [3, 2]])
>>> kdt = KDTree(X, leaf_size=30, metric='euclidean')
>>> kdt.query(X, k=2, return_distance=False)
array([[0, 1],
       [1, 0],
       [2, 1],
       [3, 4],
       [4, 3],
       [5, 4]]...)
```

쿼리 전략과 거리 척도의 지정 등 최근접 이웃 탐색에 사용할 수 있는 옵션에 관한 자세한 정보는 [`KDTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KDTree.html#sklearn.neighbors.KDTree "(sklref에서)") 클래스와 [`BallTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.BallTree.html#sklearn.neighbors.BallTree "(sklref에서)") 클래스의 문서를 참고하세요. 유효한 거리 척도의 목록은 `KDTree.valid_metrics`와 `BallTree.valid_metrics`를 사용하세요.

```python
>>> from sklearn.neighbors import KDTree, BallTree
>>> KDTree.valid_metrics
['euclidean', 'l2', 'minkowski', 'p', 'manhattan', 'cityblock', 'l1', 'chebyshev', 'infinity']
>>> BallTree.valid_metrics
['euclidean', 'l2', 'minkowski', 'p', 'manhattan', 'cityblock', 'l1', 'chebyshev', 'infinity', 'seuclidean', 'mahalanobis', 'hamming', 'canberra', 'braycurtis', 'jaccard', 'dice', 'rogerstanimoto', 'russellrao', 'sokalmichener', 'sokalsneath', 'haversine', 'pyfunc']
```

## 1.6.2. Nearest Neighbors Classification

이웃 기반 분류는 *인스턴스 기반 학습* 또는 *일반화하지 않는 학습*의 한 종류입니다. 일반적인 내부 모델을 구성하려고 하지 않고 단순히 훈련 데이터의 인스턴스를 저장합니다. 분류는 각 점의 최근접 이웃의 단순 다수결로 계산합니다. 쿼리 점에는 그 점의 최근접 이웃 안에서 대표가 가장 많은 데이터 클래스가 할당됩니다.

scikit-learn은 서로 다른 두 가지 최근접 이웃 분류기를 구현합니다. [`KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)")는 각 쿼리 점의 \(k\)개 최근접 이웃에 기반한 학습을 구현하며, \(k\)는 사용자가 지정하는 정숫값입니다. [`RadiusNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.RadiusNeighborsClassifier.html#sklearn.neighbors.RadiusNeighborsClassifier "(sklref에서)")는 각 훈련 점의 고정 반경 \(r\) 안에 있는 이웃의 수에 기반한 학습을 구현하며, \(r\)은 사용자가 지정하는 부동 소수점 값입니다.

[`KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)")의 \(k\)-이웃 분류가 가장 흔히 사용되는 기법입니다. 최적의 \(k\) 값은 데이터에 크게 의존합니다. 일반적으로 \(k\)가 클수록 잡음의 영향을 억제하지만 분류 경계가 덜 뚜렷해집니다.

데이터가 균일하게 샘플링되지 않은 경우에는 [`RadiusNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.RadiusNeighborsClassifier.html#sklearn.neighbors.RadiusNeighborsClassifier "(sklref에서)")의 반경 기반 이웃 분류가 더 나은 선택일 수 있습니다. 사용자가 고정 반경 \(r\)을 지정하면, 더 희박한 이웃 영역에 있는 점은 분류에 더 적은 최근접 이웃을 사용합니다. 고차원 매개변수 공간에서는 이른바 “차원의 저주” 때문에 이 방법의 효과가 떨어집니다.

기본 최근접 이웃 분류는 균일한 가중치를 사용합니다. 즉 쿼리 점에 할당되는 값은 최근접 이웃의 단순 다수결로 계산됩니다. 어떤 상황에서는 더 가까운 이웃이 적합에 더 많이 기여하도록 이웃에 가중치를 주는 것이 더 좋습니다. 이는 `weights` 키워드로 할 수 있습니다. 기본값인 `weights = 'uniform'`은 각 이웃에 균일한 가중치를 할당합니다. `weights = 'distance'`는 쿼리 점으로부터의 거리에 반비례하는 가중치를 할당합니다. 또는 가중치를 계산하는 사용자 정의 거리 함수를 제공할 수도 있습니다.

**[![classification_1](../../../scikit-learn/_images/sphx_glr_plot_classification_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_classification.html)**

예제

- [Nearest Neighbors Classification](https://scikit-learn.org/stable/auto_examples/neighbors/plot_classification.html#sphx-glr-auto-examples-neighbors-plot-classification-py "(sklref에서)"): 최근접 이웃을 사용한 분류의 예.

## 1.6.3. 최근접 이웃 회귀

이웃 기반 회귀는 데이터 레이블이 이산 변수가 아니라 연속 변수인 경우에 사용할 수 있습니다. 쿼리 점에 할당되는 레이블은 최근접 이웃 레이블의 평균에 기반해 계산됩니다.

scikit-learn은 서로 다른 두 가지 이웃 회귀기를 구현합니다. [`KNeighborsRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsRegressor.html#sklearn.neighbors.KNeighborsRegressor "(sklref에서)")는 각 쿼리 점의 \(k\)개 최근접 이웃에 기반한 학습을 구현하며, \(k\)는 사용자가 지정하는 정숫값입니다. [`RadiusNeighborsRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.RadiusNeighborsRegressor.html#sklearn.neighbors.RadiusNeighborsRegressor "(sklref에서)")는 쿼리 점의 고정 반경 \(r\) 안에 있는 이웃에 기반한 학습을 구현하며, \(r\)은 사용자가 지정하는 부동 소수점 값입니다.

기본 최근접 이웃 회귀는 균일한 가중치를 사용합니다. 즉 국소 이웃의 각 점은 쿼리 점의 분류에 균일하게 기여합니다. 어떤 상황에서는 가까운 점이 먼 점보다 회귀에 더 많이 기여하도록 점에 가중치를 주는 것이 유리할 수 있습니다. 이는 `weights` 키워드로 할 수 있습니다. 기본값인 `weights = 'uniform'`은 모든 점에 같은 가중치를 할당합니다. `weights = 'distance'`는 쿼리 점으로부터의 거리에 반비례하는 가중치를 할당합니다. 또는 가중치를 계산하는 데 사용할 사용자 정의 거리 함수를 제공할 수도 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_regression_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_regression_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_regression.html)

회귀에 다중 출력 최근접 이웃을 사용하는 방법은 [Face completion with a multi-output estimators](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_multioutput_face_completion.html#sphx-glr-auto-examples-miscellaneous-plot-multioutput-face-completion-py "(sklref에서)")에서 보여 줍니다. 이 예제에서 입력 X는 얼굴 위쪽 절반의 픽셀이고 출력 Y는 그 얼굴 아래쪽 절반의 픽셀입니다.

[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_multioutput_face_completion_001.png)

예제

- [Nearest Neighbors regression](https://scikit-learn.org/stable/auto_examples/neighbors/plot_regression.html#sphx-glr-auto-examples-neighbors-plot-regression-py "(sklref에서)"): 최근접 이웃을 사용한 회귀의 예.
- [Face completion with a multi-output estimators](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_multioutput_face_completion.html#sphx-glr-auto-examples-miscellaneous-plot-multioutput-face-completion-py "(sklref에서)"): 최근접 이웃을 사용한 다중 출력 회귀의 예.

## 1.6.4. 최근접 이웃 알고리즘

### 1.6.4.1. 무차별 대입

최근접 이웃의 빠른 계산은 머신러닝에서 활발한 연구 분야입니다. 가장 단순한 이웃 탐색 구현은 데이터셋의 모든 점 쌍 사이의 거리를 무차별 대입으로 계산하는 것입니다. \(D\)차원의 샘플 \(N\)개에 대해 이 접근법은 \(O[D N^2]\)으로 증가합니다. 효율적인 무차별 대입 이웃 탐색은 작은 데이터 샘플에서는 매우 경쟁력이 있을 수 있습니다. 하지만 샘플 수 \(N\)이 커지면 무차별 대입 접근법은 금세 실행 불가능해집니다. [`sklearn.neighbors`](https://scikit-learn.org/stable/api/sklearn.neighbors.html#module-sklearn.neighbors "(sklref에서)")의 클래스에서 무차별 대입 이웃 탐색은 키워드 `algorithm = 'brute'`로 지정하며, [`sklearn.metrics.pairwise`](https://scikit-learn.org/stable/api/sklearn.metrics.html "(sklref에서)")에서 제공하는 루틴을 사용해 계산합니다.

### 1.6.4.2. K-D Tree

무차별 대입 접근법의 계산 비효율을 해결하기 위해 다양한 트리 기반 자료 구조가 고안되었습니다. 일반적으로 이 구조들은 샘플의 집계 거리 정보를 효율적으로 인코딩해 필요한 거리 계산의 횟수를 줄이려고 합니다. 기본 발상은 점 \(A\)가 점 \(B\)에서 매우 멀고 점 \(B\)가 점 \(C\)에 매우 가깝다면, *거리를 명시적으로 계산하지 않고도* 점 \(A\)와 \(C\)가 매우 멀다는 것을 알 수 있다는 것입니다. 이렇게 하면 최근접 이웃 탐색의 계산 비용을 \(O[D N \log(N)]\) 이하로 줄일 수 있습니다. 이는 \(N\)이 클 때 무차별 대입에 비해 상당한 개선입니다.

이 집계 정보를 활용하는 초기 접근법은 *KD 트리* 자료 구조(*K차원 트리*의 줄임말)로, 2차원 *쿼드 트리*와 3차원 *옥트리*를 임의의 차원 수로 일반화합니다. KD 트리는 데이터 축을 따라 매개변수 공간을 재귀적으로 분할하는 이진 트리 구조로, 공간을 중첩된 직교 영역으로 나누고 데이터 포인트를 그 안에 넣습니다. KD 트리는 데이터 축을 따라서만 분할하므로 \(D\)차원 거리를 계산할 필요가 없어 매우 빠르게 구성됩니다. 구성이 끝나면 단 \(O[\log(N)]\)번의 거리 계산만으로 쿼리 점의 최근접 이웃을 결정할 수 있습니다. KD 트리 접근법은 저차원(\(D < 20\)) 이웃 탐색에서 매우 빠르지만, \(D\)가 매우 커지면 비효율적이 됩니다. 이는 이른바 “차원의 저주”가 나타나는 한 모습입니다. scikit-learn에서 KD 트리 이웃 탐색은 키워드 `algorithm = 'kd_tree'`로 지정하며, [`KDTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KDTree.html#sklearn.neighbors.KDTree "(sklref에서)") 클래스를 사용해 계산합니다.

참고 문헌

- [“Multidimensional binary search trees used for associative searching”](https://dl.acm.org/citation.cfm?doid=361002.361007),
  Bentley, J.L., Communications of the ACM (1975)

### 1.6.4.3. Ball Tree

더 높은 차원에서 KD 트리가 비효율적인 문제를 해결하기 위해 *ball tree* 자료 구조가 개발되었습니다. KD 트리가 데카르트 축을 따라 데이터를 분할하는 반면, ball tree는 중첩된 일련의 초구로 데이터를 분할합니다. 이 때문에 트리 구성 비용은 KD 트리보다 크지만, 매우 높은 차원에서도 구조가 뚜렷한 데이터에 매우 효율적일 수 있는 자료 구조가 됩니다.

ball tree는 중심점 \(C\)와 반경 \(r\)로 정의되는 노드로 데이터를 재귀적으로 나누어, 노드의 각 점이 \(r\)과 \(C\)로 정의된 초구 안에 놓이게 합니다. 이웃 탐색의 후보 점 수는 *삼각 부등식*을 사용해 줄입니다.

\[|x+y| \leq |x| + |y|\]

이렇게 구성하면 테스트 점과 중심점 사이의 거리를 한 번만 계산해도 노드 안의 모든 점까지의 거리에 대한 하한과 상한을 결정할 수 있습니다. ball tree 노드의 구형 기하 구조 덕분에 고차원에서 *KD-트리*보다 성능이 좋을 수 있지만, 실제 성능은 훈련 데이터의 구조에 크게 의존합니다. scikit-learn에서 ball tree 기반 이웃 탐색은 키워드 `algorithm = 'ball_tree'`로 지정하며, [`BallTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.BallTree.html#sklearn.neighbors.BallTree "(sklref에서)") 클래스를 사용해 계산합니다. 또는 사용자가 [`BallTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.BallTree.html#sklearn.neighbors.BallTree "(sklref에서)") 클래스를 직접 사용할 수도 있습니다.

참고 문헌

- [“Five Balltree Construction Algorithms”](https://citeseerx.ist.psu.edu/document?repid=rep1&type=pdf&doi=17ac002939f8e950ffb32ec4dc8e86bdd8cb5ff1),
  Omohundro, S.M., International Computer Science Institute
  Technical Report (1989)

최근접 이웃 알고리즘 선택하기

주어진 데이터셋에 최적인 알고리즘을 고르는 것은 복잡한 문제이며 여러 요인에 따라 달라집니다.

- 샘플 수 \(N\)(즉 `n_samples`)과 차원 \(D\)(즉 `n_features`).

  - *무차별 대입* 쿼리 시간은 \(O[D N]\)으로 증가합니다
  - *Ball tree* 쿼리 시간은 대략 \(O[D \log(N)]\)으로 증가합니다
  - *KD tree* 쿼리 시간이 \(D\)에 따라 변하는 방식은 정확히 규정하기 어렵습니다. 작은 \(D\)(약 20 미만)에서는 비용이 대략 \(O[D\log(N)]\)이며 KD 트리 쿼리가 매우 효율적일 수 있습니다. \(D\)가 더 커지면 비용이 거의 \(O[DN]\)까지 증가하고, 트리 구조로 인한 오버헤드 때문에 쿼리가 무차별 대입보다 느려질 수 있습니다.

  작은 데이터셋(\(N\)이 약 30 미만)에서는 \(\log(N)\)이 \(N\)과 비슷해서 무차별 대입 알고리즘이 트리 기반 접근법보다 더 효율적일 수 있습니다. [`KDTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KDTree.html#sklearn.neighbors.KDTree "(sklref에서)")와 [`BallTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.BallTree.html#sklearn.neighbors.BallTree "(sklref에서)")는 모두 *리프 크기* 매개변수를 제공해 이를 해결합니다. 이 매개변수는 쿼리가 무차별 대입으로 전환되는 샘플 수를 제어합니다. 이렇게 하면 \(N\)이 작을 때 두 알고리즘이 무차별 대입 계산의 효율에 근접할 수 있습니다.
- 데이터 구조: 데이터의 *내재 차원*이나 *희박성*. 내재 차원은 데이터가 놓인 매니폴드의 차원 \(d \le D\)를 말하며, 이 매니폴드는 매개변수 공간에 선형이나 비선형으로 임베딩될 수 있습니다. 희박성은 데이터가 매개변수 공간을 채우는 정도를 말합니다(“희소” 행렬에서 쓰는 개념과 구별해야 합니다. 데이터 행렬에 0인 항목이 없더라도 **구조**는 이런 의미에서 여전히 “희박”할 수 있습니다).

  - *무차별 대입* 쿼리 시간은 데이터 구조에 따라 바뀌지 않습니다.
  - *Ball tree*와 *KD tree* 쿼리 시간은 데이터 구조의 영향을 크게 받을 수 있습니다. 일반적으로 내재 차원이 더 작고 더 희박한 데이터일수록 쿼리 시간이 빨라집니다. KD 트리의 내부 표현은 매개변수 축에 정렬되어 있으므로, 임의의 구조를 가진 데이터에서는 보통 ball tree만큼 개선되지 않습니다.

  머신러닝에서 사용하는 데이터셋은 구조가 매우 뚜렷한 경향이 있어 트리 기반 쿼리에 아주 적합합니다.
- 쿼리 점에 대해 요청하는 이웃의 수 \(k\).

  - *무차별 대입* 쿼리 시간은 \(k\) 값의 영향을 거의 받지 않습니다
  - *Ball tree*와 *KD tree* 쿼리 시간은 \(k\)가 커질수록 느려집니다. 여기에는 두 가지 효과가 있습니다. 첫째, \(k\)가 클수록 매개변수 공간의 더 큰 부분을 탐색해야 합니다. 둘째, \(k > 1\)을 사용하면 트리를 순회하면서 내부적으로 결과를 큐에 넣어야 합니다.

  \(k\)가 \(N\)에 비해 커지면 트리 기반 쿼리에서 가지를 잘라 내는 능력이 줄어듭니다. 이런 상황에서는 무차별 대입 쿼리가 더 효율적일 수 있습니다.
- 쿼리 점의 수. ball tree와 KD Tree에는 모두 구성 단계가 필요합니다. 이 구성 비용은 많은 쿼리에 걸쳐 분할 상환하면 무시할 수 있게 됩니다. 하지만 적은 수의 쿼리만 수행한다면 구성 비용이 전체 비용의 상당 부분을 차지할 수 있습니다. 필요한 쿼리 점이 아주 적다면 무차별 대입이 트리 기반 방법보다 낫습니다.

현재 `algorithm = 'auto'`는 다음 조건 가운데 하나라도 확인되면 `'brute'`를 선택합니다.

- 입력 데이터가 희소합니다
- `metric = 'precomputed'`
- \(D > 15\)
- \(k >= N/2\)
- `effective_metric_`이 `'kd_tree'`와 `'ball_tree'` 어느 쪽의 `VALID_METRICS` 목록에도 없습니다

그렇지 않으면 `'kd_tree'`와 `'ball_tree'` 가운데 `VALID_METRICS` 목록에 `effective_metric_`이 있는 첫 번째 것을 선택합니다. 이 휴리스틱은 다음 가정에 기반합니다.

- 쿼리 점의 수가 적어도 훈련 점의 수와 같은 자릿수입니다
- `leaf_size`가 기본값인 `30`에 가깝습니다
- \(D > 15\)일 때 데이터의 내재 차원은 일반적으로 트리 기반 방법에 너무 높습니다

`leaf_size`의 효과

위에서 언급했듯이 샘플 크기가 작으면 무차별 대입 탐색이 트리 기반 쿼리보다 더 효율적일 수 있습니다. ball tree와 KD tree는 리프 노드 안에서 내부적으로 무차별 대입 탐색으로 전환해 이 사실을 반영합니다. 이 전환의 수준은 `leaf_size` 매개변수로 지정할 수 있습니다. 이 매개변수의 선택에는 여러 가지 효과가 있습니다.

**구성 시간**
  `leaf_size`가 클수록 만들어야 할 노드가 적으므로 트리 구성 시간이 빨라집니다

**쿼리 시간**
  `leaf_size`가 크거나 작으면 모두 쿼리 비용이 최적에 미치지 못할 수 있습니다. `leaf_size`가 1에 가까워지면 노드를 순회하는 오버헤드 때문에 쿼리 시간이 상당히 느려질 수 있습니다. `leaf_size`가 훈련 세트의 크기에 가까워지면 쿼리는 사실상 무차별 대입이 됩니다. 둘 사이의 좋은 절충안은 매개변수의 기본값인 `leaf_size = 30`입니다.

**메모리**
  `leaf_size`가 커지면 트리 구조를 저장하는 데 필요한 메모리가 줄어듭니다. 이는 각 노드에 \(D\)차원 중심점을 저장하는 ball tree의 경우 특히 중요합니다. [`BallTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.BallTree.html#sklearn.neighbors.BallTree "(sklref에서)")에 필요한 저장 공간은 대략 훈련 세트 크기의 `1 / leaf_size`배입니다.

무차별 대입 쿼리에서는 `leaf_size`를 참조하지 않습니다.

최근접 이웃 알고리즘에 유효한 거리 척도

사용할 수 있는 거리 척도의 목록은 [`DistanceMetric`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.DistanceMetric.html#sklearn.metrics.DistanceMetric "(sklref에서)") 클래스의 문서와 `sklearn.metrics.pairwise.PAIRWISE_DISTANCE_FUNCTIONS`에 나열된 거리 척도를 참고하세요. “cosine” 거리 척도는 [`cosine_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_distances.html#sklearn.metrics.pairwise.cosine_distances "(sklref에서)")를 사용합니다.

위 알고리즘에 유효한 거리 척도의 목록은 각 알고리즘의 `valid_metric` 어트리뷰트를 사용해 얻을 수 있습니다. 예를 들어 `KDTree`에 유효한 거리 척도는 다음과 같이 생성할 수 있습니다.

```python
>>> from sklearn.neighbors import KDTree
>>> print(sorted(KDTree.valid_metrics))
['chebyshev', 'cityblock', 'euclidean', 'infinity', 'l1', 'l2', 'manhattan', 'minkowski', 'p']
```

## 1.6.5. 최근접 중심점 분류기

[`NearestCentroid`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NearestCentroid.html#sklearn.neighbors.NearestCentroid "(sklref에서)") 분류기는 각 클래스를 구성원의 중심점으로 표현하는 간단한 알고리즘입니다. 사실상 [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)") 알고리즘의 레이블 갱신 단계와 비슷합니다. 선택할 매개변수도 없어서 좋은 기준선 분류기입니다. 하지만 볼록하지 않은 클래스에서는 성능이 떨어지며, 모든 차원의 분산이 같다고 가정하므로 클래스의 분산이 크게 다를 때도 마찬가지입니다. 이 가정을 하지 않는 더 복잡한 방법은 선형 판별 분석([`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)"))과 이차 판별 분석([`QuadraticDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis.html#sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis "(sklref에서)"))을 참고하세요. 기본 [`NearestCentroid`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NearestCentroid.html#sklearn.neighbors.NearestCentroid "(sklref에서)")의 사용법은 간단합니다.

```python
>>> from sklearn.neighbors import NearestCentroid
>>> import numpy as np
>>> X = np.array([[-1, -1], [-2, -1], [-3, -2], [1, 1], [2, 1], [3, 2]])
>>> y = np.array([1, 1, 1, 2, 2, 2])
>>> clf = NearestCentroid()
>>> clf.fit(X, y)
NearestCentroid()
>>> print(clf.predict([[-0.8, -1]]))
[1]
```

### 1.6.5.1. 최근접 축소 중심점

[`NearestCentroid`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NearestCentroid.html#sklearn.neighbors.NearestCentroid "(sklref에서)") 분류기에는 최근접 축소 중심점 분류기를 구현하는 `shrink_threshold` 매개변수가 있습니다. 사실상 각 중심점의 각 특성값을 그 특성의 클래스 내 분산으로 나눕니다. 그런 다음 특성값을 `shrink_threshold`만큼 줄입니다. 가장 주목할 점은, 특정 특성값이 0을 지나면 0으로 설정된다는 것입니다. 사실상 그 특성이 분류에 영향을 주지 않도록 제거하는 셈입니다. 이는 예를 들어 잡음이 많은 특성을 제거하는 데 유용합니다.

아래 예에서는 작은 축소 임곗값을 사용해 모델의 정확도가 0.81에서 0.82로 높아집니다.

**[![nearest_centroid_1](../../../scikit-learn/_images/sphx_glr_plot_nearest_centroid_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nearest_centroid.html) [![nearest_centroid_2](../../../scikit-learn/_images/sphx_glr_plot_nearest_centroid_002.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nearest_centroid.html)**

예제

- [Nearest Centroid Classification](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nearest_centroid.html#sphx-glr-auto-examples-neighbors-plot-nearest-centroid-py "(sklref에서)"): 서로 다른 축소 임곗값을 사용한 최근접 중심점 분류의 예.

## 1.6.6. 최근접 이웃 변환기

많은 scikit-learn 추정기가 최근접 이웃에 의존합니다. [`KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)")와 [`KNeighborsRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsRegressor.html#sklearn.neighbors.KNeighborsRegressor "(sklref에서)") 같은 여러 분류기와 회귀기뿐 아니라, [`DBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.DBSCAN.html#sklearn.cluster.DBSCAN "(sklref에서)")과 [`SpectralClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.SpectralClustering.html#sklearn.cluster.SpectralClustering "(sklref에서)") 같은 일부 군집화 방법, [`TSNE`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.TSNE.html#sklearn.manifold.TSNE "(sklref에서)")와 [`Isomap`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.Isomap.html#sklearn.manifold.Isomap "(sklref에서)") 같은 일부 매니폴드 임베딩도 그렇습니다.

이 추정기들은 모두 내부에서 최근접 이웃을 계산할 수 있지만, 대부분은 [`kneighbors_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.kneighbors_graph.html#sklearn.neighbors.kneighbors_graph "(sklref에서)")와 [`radius_neighbors_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.radius_neighbors_graph.html#sklearn.neighbors.radius_neighbors_graph "(sklref에서)")가 제공하는 것과 같은 미리 계산된 최근접 이웃 [희소 그래프](../glossary.md#term-sparse-graph)도 받습니다. `mode='connectivity'` 모드에서 이 함수들은 예를 들어 [`SpectralClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.SpectralClustering.html#sklearn.cluster.SpectralClustering "(sklref에서)")에 필요한 이진 인접 희소 그래프를 반환합니다. 반면 `mode='distance'`에서는 예를 들어 [`DBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.DBSCAN.html#sklearn.cluster.DBSCAN "(sklref에서)")에 필요한 거리 희소 그래프를 반환합니다. 이 함수들을 scikit-learn 파이프라인에 포함하려면 대응하는 클래스 [`KNeighborsTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsTransformer.html#sklearn.neighbors.KNeighborsTransformer "(sklref에서)")와 [`RadiusNeighborsTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.RadiusNeighborsTransformer.html#sklearn.neighbors.RadiusNeighborsTransformer "(sklref에서)")를 사용할 수도 있습니다. 이 희소 그래프 API에는 여러 가지 이점이 있습니다.

첫째, 예를 들어 추정기의 매개변수를 바꾸면서 미리 계산한 그래프를 여러 번 재사용할 수 있습니다. 이는 사용자가 직접 하거나 scikit-learn 파이프라인의 캐싱 기능을 사용해 할 수 있습니다.

```python
>>> import tempfile
>>> from sklearn.manifold import Isomap
>>> from sklearn.neighbors import KNeighborsTransformer
>>> from sklearn.pipeline import make_pipeline
>>> from sklearn.datasets import make_regression
>>> cache_path = tempfile.gettempdir()  # we use a temporary folder here
>>> X, _ = make_regression(n_samples=50, n_features=25, random_state=0)
>>> estimator = make_pipeline(
...     KNeighborsTransformer(mode='distance'),
...     Isomap(n_components=3, metric='precomputed'),
...     memory=cache_path)
>>> X_embedded = estimator.fit_transform(X)
>>> X_embedded.shape
(50, 3)
```

둘째, 그래프를 미리 계산하면 최근접 이웃 추정을 더 세밀하게 제어할 수 있습니다. 예를 들어 모든 추정기에서 사용할 수 있는 것은 아닌 `n_jobs` 매개변수로 멀티프로세싱을 활성화할 수 있습니다.

마지막으로, 사용자 정의 추정기로 미리 계산하면 근사 최근접 이웃 방법이나 특수한 데이터 타입을 사용하는 구현 같은 다른 구현을 사용할 수 있습니다. 미리 계산한 이웃 [희소 그래프](../glossary.md#term-sparse-graph)는 [`radius_neighbors_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.radius_neighbors_graph.html#sklearn.neighbors.radius_neighbors_graph "(sklref에서)")의 출력과 같은 형식이어야 합니다.

- CSR 행렬(COO, CSC, LIL도 받습니다).
- 훈련 데이터에 대한 각 샘플의 최근접 이웃만 명시적으로 저장합니다. 여기에는 쿼리 점으로부터 거리가 0인 이웃도 포함되어야 하며, 훈련 데이터와 자기 자신 사이의 최근접 이웃을 계산할 때는 행렬 대각도 포함됩니다.
- 각 행의 `data`에는 거리가 오름차순으로 저장되어야 합니다(선택 사항. 정렬되지 않은 데이터는 안정 정렬되며 계산 오버헤드가 추가됩니다).
- data의 모든 값은 음수가 아니어야 합니다.
- 어떤 행에도 중복된 `indices`가 없어야 합니다(<https://github.com/scipy/scipy/issues/5807> 참고).
- 미리 계산한 행렬을 전달받는 알고리즘이 (반경 이웃이 아니라) k 최근접 이웃을 사용한다면, 각 행에 적어도 k개의 이웃(또는 다음 참고 상자에서 설명하는 것처럼 k+1개)을 저장해야 합니다.

참고

([`KNeighborsTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsTransformer.html#sklearn.neighbors.KNeighborsTransformer "(sklref에서)")를 사용해) 특정 수의 이웃을 쿼리할 때, 각 훈련 점을 자기 자신의 이웃으로 포함할 수도 있고 제외할 수도 있으므로 `n_neighbors`의 정의가 모호합니다. 어느 선택도 완벽하지 않습니다. 포함하면 훈련할 때와 테스트할 때 자기 자신이 아닌 이웃의 수가 달라지고, 제외하면 `fit(X).transform(X)`와 `fit_transform(X)` 사이에 차이가 생겨 scikit-learn API에 어긋납니다. [`KNeighborsTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsTransformer.html#sklearn.neighbors.KNeighborsTransformer "(sklref에서)")에서는 각 훈련 점을 자기 자신의 이웃으로 `n_neighbors` 개수에 포함하는 정의를 사용합니다. 하지만 다른 정의를 사용하는 추정기와의 호환성을 위해, `mode == 'distance'`일 때는 이웃을 하나 더 계산합니다. 모든 추정기와의 호환성을 최대화하려면, 사용자 정의 최근접 이웃 추정기에서 항상 이웃 하나를 추가로 포함하는 것이 안전합니다. 불필요한 이웃은 뒤따르는 추정기가 걸러 내기 때문입니다.

예제

- [Approximate nearest neighbors in TSNE](https://scikit-learn.org/stable/auto_examples/neighbors/approximate_nearest_neighbors.html#sphx-glr-auto-examples-neighbors-approximate-nearest-neighbors-py "(sklref에서)"): [`KNeighborsTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsTransformer.html#sklearn.neighbors.KNeighborsTransformer "(sklref에서)")와 [`TSNE`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.TSNE.html#sklearn.manifold.TSNE "(sklref에서)")를 파이프라인으로 연결하는 예. 외부 패키지에 기반한 사용자 정의 최근접 이웃 추정기 두 가지도 제안합니다.
- [Caching nearest neighbors](https://scikit-learn.org/stable/auto_examples/neighbors/plot_caching_nearest_neighbors.html#sphx-glr-auto-examples-neighbors-plot-caching-nearest-neighbors-py "(sklref에서)"): 하이퍼파라미터 그리드 탐색 중에 이웃 그래프를 캐싱할 수 있도록 [`KNeighborsTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsTransformer.html#sklearn.neighbors.KNeighborsTransformer "(sklref에서)")와 [`KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)")를 파이프라인으로 연결하는 예.

## 1.6.7. 이웃 성분 분석

이웃 성분 분석(NCA, [`NeighborhoodComponentsAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NeighborhoodComponentsAnalysis.html#sklearn.neighbors.NeighborhoodComponentsAnalysis "(sklref에서)"))은 표준 유클리드 거리에 비해 최근접 이웃 분류의 정확도를 높이는 것을 목표로 하는 거리 척도 학습 알고리즘입니다. 이 알고리즘은 훈련 세트에서 LOO k-최근접 이웃(KNN) 점수의 확률적 변형을 직접 최대화합니다. 데이터 시각화와 빠른 분류에 사용할 수 있는 저차원 선형 투영을 학습할 수도 있습니다.

**[![nca_illustration_1](../../../scikit-learn/_images/sphx_glr_plot_nca_illustration_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nca_illustration.html) [![nca_illustration_2](../../../scikit-learn/_images/sphx_glr_plot_nca_illustration_002.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nca_illustration.html)**

위의 예시 그림에서는 무작위로 생성한 데이터셋의 점 몇 개를 고려합니다. 3번 점의 확률적 KNN 분류에 초점을 맞춥니다. 샘플 3과 다른 점 사이의 연결선 두께는 거리에 비례하며, 확률적 최근접 이웃 예측 규칙이 그 점에 할당할 상대적 가중치(또는 확률)로 볼 수 있습니다. 원래 공간에서 샘플 3에는 여러 클래스에 속한 확률적 이웃이 많으므로 올바른 클래스가 될 가능성이 그다지 크지 않습니다. 하지만 NCA가 학습한 투영 공간에서는 무시할 수 없는 가중치를 가진 확률적 이웃이 모두 샘플 3과 같은 클래스에 속하므로, 샘플 3이 올바르게 분류되는 것이 보장됩니다. 자세한 내용은 [수학적 정식화](#nca-mathematical-formulation)를 참고하세요.

### 1.6.7.1. 분류

최근접 이웃 분류기([`KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)"))와 결합한 NCA는 모델 크기를 늘리지 않고도 다중 클래스 문제를 자연스럽게 처리할 수 있고, 사용자가 미세 조정해야 하는 추가 매개변수를 도입하지 않으므로 분류에 매력적입니다.

NCA 분류는 실제로 크기와 난이도가 다양한 데이터셋에서 잘 작동하는 것으로 나타났습니다. 선형 판별 분석 같은 관련 방법과 달리 NCA는 클래스 분포에 대해 아무런 가정도 하지 않습니다. 최근접 이웃 분류는 매우 불규칙한 결정 경계를 자연스럽게 만들어 낼 수 있습니다.

이 모델을 분류에 사용하려면, 최적의 변환을 학습하는 [`NeighborhoodComponentsAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NeighborhoodComponentsAnalysis.html#sklearn.neighbors.NeighborhoodComponentsAnalysis "(sklref에서)") 인스턴스와 투영 공간에서 분류를 수행하는 [`KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)") 인스턴스를 결합해야 합니다. 다음은 두 클래스를 사용하는 예입니다.

```python
>>> from sklearn.neighbors import (NeighborhoodComponentsAnalysis,
... KNeighborsClassifier)
>>> from sklearn.datasets import load_iris
>>> from sklearn.model_selection import train_test_split
>>> from sklearn.pipeline import Pipeline
>>> X, y = load_iris(return_X_y=True)
>>> X_train, X_test, y_train, y_test = train_test_split(X, y,
... stratify=y, test_size=0.7, random_state=42)
>>> nca = NeighborhoodComponentsAnalysis(random_state=42)
>>> knn = KNeighborsClassifier(n_neighbors=3)
>>> nca_pipe = Pipeline([('nca', nca), ('knn', knn)])
>>> nca_pipe.fit(X_train, y_train)
Pipeline(...)
>>> print(nca_pipe.score(X_test, y_test))
0.96190476...
```

**[![nca_classification_1](../../../scikit-learn/_images/sphx_glr_plot_nca_classification_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nca_classification.html) [![nca_classification_2](../../../scikit-learn/_images/sphx_glr_plot_nca_classification_002.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nca_classification.html)**

이 그래프는 시각화를 위해 두 특성만으로 훈련하고 점수를 매겼을 때, iris 데이터셋에서 최근접 이웃 분류와 이웃 성분 분석 분류의 결정 경계를 보여 줍니다.

### 1.6.7.2. 차원 축소

NCA는 지도 차원 축소를 수행하는 데 사용할 수 있습니다. 입력 데이터는 NCA 목적 함수를 최소화하는 방향으로 이루어진 선형 부분 공간에 투영됩니다. 원하는 차원은 `n_components` 매개변수로 설정할 수 있습니다. 예를 들어 다음 그림은 크기가 \(n_{samples} = 1797\)이고 \(n_{features} = 64\)인 Digits 데이터셋에서 주성분 분석([`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")), 선형 판별 분석([`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)")), 이웃 성분 분석([`NeighborhoodComponentsAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NeighborhoodComponentsAnalysis.html#sklearn.neighbors.NeighborhoodComponentsAnalysis "(sklref에서)"))을 사용한 차원 축소를 비교합니다. 데이터셋을 같은 크기의 훈련 세트와 테스트 세트로 나눈 다음 표준화합니다. 평가를 위해 각 방법이 찾은 2차원 투영 점에서 3-최근접 이웃 분류 정확도를 계산합니다. 각 데이터 샘플은 10개 클래스 중 하나에 속합니다.

**[![nca_dim_reduction_1](../../../scikit-learn/_images/sphx_glr_plot_nca_dim_reduction_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nca_dim_reduction.html) [![nca_dim_reduction_2](../../../scikit-learn/_images/sphx_glr_plot_nca_dim_reduction_002.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nca_dim_reduction.html) [![nca_dim_reduction_3](../../../scikit-learn/_images/sphx_glr_plot_nca_dim_reduction_003.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nca_dim_reduction.html)**

예제

- [Comparing Nearest Neighbors with and without Neighborhood Components Analysis](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nca_classification.html#sphx-glr-auto-examples-neighbors-plot-nca-classification-py "(sklref에서)")
- [Dimensionality Reduction with Neighborhood Components Analysis](https://scikit-learn.org/stable/auto_examples/neighbors/plot_nca_dim_reduction.html#sphx-glr-auto-examples-neighbors-plot-nca-dim-reduction-py "(sklref에서)")
- [Manifold learning on handwritten digits: Locally Linear Embedding, Isomap...](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html#sphx-glr-auto-examples-manifold-plot-lle-digits-py "(sklref에서)")

### 1.6.7.3. 수학적 정식화

NCA의 목표는 크기가 `(n_components, n_features)`이고, \(i\)가 올바르게 분류될 확률 \(p_i\)를 모든 샘플 \(i\)에 대해 합한 값을 최대화하는 최적의 선형 변환 행렬을 학습하는 것입니다. 즉 다음과 같습니다.

\[\underset{L}{\arg\max} \sum\limits_{i=0}^{N - 1} p_{i}\]

여기서 \(N\) = `n_samples`이고, \(p_i\)는 학습된 임베딩 공간에서 확률적 최근접 이웃 규칙에 따라 샘플 \(i\)가 올바르게 분류될 확률입니다.

\[p_{i}=\sum\limits_{j \in C_i}{p_{i j}}\]

여기서 \(C_i\)는 샘플 \(i\)와 같은 클래스에 속한 점의 집합이고, \(p_{i j}\)는 임베딩 공간의 유클리드 거리에 대한 소프트맥스입니다.

\[p_{i j} = \frac{\exp(-||L x_i - L x_j||^2)}{\sum\limits_{k \ne
i} {\exp{-(||L x_i - L x_k||^2)}}} , \quad p_{i i} = 0\]

마할라노비스 거리

NCA는 (제곱) 마할라노비스 거리 척도를 학습하는 것으로 볼 수 있습니다.

\[|| L(x_i - x_j)||^2 = (x_i - x_j)^TM(x_i - x_j),\]

여기서 \(M = L^T L\)은 크기가 `(n_features, n_features)`인 대칭 양의 준정부호 행렬입니다.

### 1.6.7.4. 구현

이 구현은 원 논문 [[1]](#id7)에서 설명하는 내용을 따릅니다. 최적화 방법으로는 현재 scipy의 L-BFGS-B를 사용하며, 학습률을 조정하지 않아도 되고 안정적으로 학습할 수 있도록 매 반복에서 전체 그레이디언트를 계산합니다.

자세한 내용은 아래 예제와 [`NeighborhoodComponentsAnalysis.fit`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NeighborhoodComponentsAnalysis.html#sklearn.neighbors.NeighborhoodComponentsAnalysis.fit "(sklref에서)")의 독스트링을 참고하세요.

### 1.6.7.5. 복잡도

#### 1.6.7.5.1. 훈련

NCA는 `n_samples ** 2`만큼의 메모리를 차지하는 쌍별 거리 행렬을 저장합니다. 시간 복잡도는 최적화 알고리즘이 수행하는 반복 횟수에 따라 달라집니다. 하지만 `max_iter` 인수로 최대 반복 횟수를 설정할 수 있습니다. 각 반복의 시간 복잡도는 `O(n_components x n_samples x min(n_samples, n_features))`입니다.

#### 1.6.7.5.2. 변환

여기서 `transform` 연산은 \(LX^T\)를 반환하므로 시간 복잡도는 `n_components * n_features * n_samples_test`와 같습니다. 이 연산에는 추가 공간 복잡도가 없습니다.

참고 문헌

[[1](#id6)]

[“Neighbourhood Components Analysis”](https://papers.nips.cc/paper_files/paper/2004/file/42fe880812925e520249e808937738d2-Paper.pdf),
J. Goldberger, S. Roweis, G. Hinton, R. Salakhutdinov, Advances in
Neural Information Processing Systems, Vol. 17, May 2005, pp. 513-520.

- [Wikipedia의 Neighborhood Components Analysis 항목](https://en.wikipedia.org/wiki/Neighbourhood_components_analysis)
