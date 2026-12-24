<!-- 원문: https://scikit-learn.org/stable/modules/partial_dependence.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 5.1. 부분 의존도 그래프와 개별 조건부 기댓값 그래프

부분 의존도 그래프(PDP)와 개별 조건부 기댓값(ICE) 그래프는 타깃 반응 [[1]](#id6)과 관심 있는 입력 특성 집합 사이의 상호작용을 시각화하고 분석하는 데 사용할 수 있습니다.

PDP [[H2009]](#h2009)와 ICE [[G2015]](#g2015)는 모두 관심 있는 입력 특성이 여집합 특성과 독립이라고 가정하지만, 이 가정은 실제로 위반되는 경우가 많습니다. 따라서 특성에 상관관계가 있으면 PDP/ICE를 계산하기 위해 비현실적인 데이터 포인트를 만들게 됩니다 [[M2025]](#m2025).

## 5.1.1. 부분 의존도 그래프

부분 의존도 그래프(PDP)는 다른 모든 입력 특성(‘여집합’ 특성)의 값에 대해 주변화하면서 타깃 반응과 관심 있는 입력 특성 집합 사이의 의존성을 보여 줍니다. 직관적으로 부분 의존도는 관심 있는 입력 특성의 함수로 나타낸 예상 타깃 반응으로 해석할 수 있습니다.

인간 지각의 한계 때문에 관심 있는 입력 특성 집합의 크기는 작아야 하므로(보통 하나 또는 둘), 관심 있는 입력 특성은 보통 가장 중요한 특성 중에서 선택합니다.

아래 그림은 자전거 공유 데이터셋에서 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")를 사용한 일원 부분 의존도 그래프 두 개와 이원 부분 의존도 그래프 하나를 보여 줍니다.

[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_partial_dependence_006.png)

일원 PDP는 타깃 반응과 관심 있는 입력 특성 사이의 상호작용(예: 선형, 비선형)을 알려 줍니다. 위 그림의 왼쪽 그래프는 기온이 자전거 대여 수에 미치는 영향을 보여 줍니다. 기온이 높을수록 자전거 대여 수가 많다는 관계를 분명하게 볼 수 있습니다. 마찬가지로 습도가 자전거 대여 수에 미치는 영향도 분석할 수 있습니다(가운데 그래프). 따라서 이런 해석은 한 번에 특성 하나를 고려하는 주변적인 해석입니다.

관심 있는 입력 특성이 두 개인 PDP는 두 특성 사이의 상호작용을 보여 줍니다. 예를 들어 위 그림의 두 변수 PDP는 기온과 습도의 결합값에 대한 자전거 대여 수의 의존성을 보여 줍니다. 두 특성 사이의 상호작용을 분명하게 볼 수 있습니다. 기온이 섭씨 20도보다 높으면 주로 습도가 자전거 대여 수에 강한 영향을 줍니다. 기온이 더 낮으면 기온과 습도가 모두 자전거 대여 수에 영향을 줍니다.

[`sklearn.inspection`](https://scikit-learn.org/stable/api/sklearn.inspection.html#module-sklearn.inspection "(sklref에서)") 모듈은 일원 및 이원 부분 의존도 그래프를 만드는 편의 함수 [`from_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.PartialDependenceDisplay.html#sklearn.inspection.PartialDependenceDisplay.from_estimator "(sklref에서)")를 제공합니다. 아래 예는 부분 의존도 그래프의 그리드, 즉 특성 `0`과 `1`에 대한 일원 PDP 두 개와 두 특성 사이의 이원 PDP 하나를 만드는 방법을 보여 줍니다:

```python
>>> from sklearn.datasets import make_hastie_10_2
>>> from sklearn.ensemble import GradientBoostingClassifier
>>> from sklearn.inspection import PartialDependenceDisplay

>>> X, y = make_hastie_10_2(random_state=0)
>>> clf = GradientBoostingClassifier(n_estimators=100, learning_rate=1.0,
...     max_depth=1, random_state=0).fit(X, y)
>>> features = [0, 1, (0, 1)]
>>> PartialDependenceDisplay.from_estimator(clf, X, features)
<...>
```

새로 만든 figure 객체와 Axes 객체는 `plt.gcf()`와 `plt.gca()`를 사용해 접근할 수 있습니다.

범주형 특성이 있는 부분 의존도 그래프를 만들려면 `categorical_features` 매개변수를 사용해 어떤 특성이 범주형인지 지정해야 합니다. 이 매개변수는 인덱스의 리스트, 범주형 특성의 이름 또는 불리언 마스크를 받습니다. 범주형 특성에 대한 부분 의존도의 그래픽 표현은 막대그래프 또는 2D 히트맵입니다.

다중 클래스 분류를 위한 PDP

다중 클래스 분류에서는 `target` 인수로 PDP를 만들 클래스 레이블을 설정해야 합니다:

```python
>>> from sklearn.datasets import load_iris
>>> iris = load_iris()
>>> mc_clf = GradientBoostingClassifier(n_estimators=10,
...     max_depth=1).fit(iris.data, iris.target)
>>> features = [3, 2, (3, 2)]
>>> PartialDependenceDisplay.from_estimator(mc_clf, X, features, target=0)
<...>
```

다중 출력 회귀 설정에서 타깃을 지정할 때도 같은 `target` 매개변수를 사용합니다.

그래프가 아니라 부분 의존도 함수의 원시 값이 필요하면 [`sklearn.inspection.partial_dependence`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.partial_dependence.html#sklearn.inspection.partial_dependence "(sklref에서)") 함수를 사용할 수 있습니다:

```python
>>> from sklearn.inspection import partial_dependence

>>> results = partial_dependence(clf, X, [0])
>>> results["average"]
array([[ 2.466...,  2.466..., ...
>>> results["grid_values"]
[array([-1.624..., -1.591..., ...
```

부분 의존도를 평가할 값은 `X`에서 직접 생성됩니다. 이원 부분 의존도의 경우 값의 2D 그리드가 생성됩니다. [`sklearn.inspection.partial_dependence`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.partial_dependence.html#sklearn.inspection.partial_dependence "(sklref에서)")가 반환하는 `values` 필드는 관심 있는 각 입력 특성에 대해 그리드에서 실제로 사용한 값을 제공합니다. 이 값은 그래프의 축에도 해당합니다.

## 5.1.2. 개별 조건부 기댓값(ICE) 그래프

PDP와 비슷하게 개별 조건부 기댓값(ICE) 그래프는 타깃 함수와 관심 있는 입력 특성 사이의 의존성을 보여 줍니다. 하지만 입력 특성의 평균적인 영향을 보여 주는 PDP와 달리, ICE 그래프는 샘플마다 선을 하나씩 그려 특성에 대한 예측의 의존성을 샘플별로 따로 시각화합니다. 인간 지각의 한계 때문에 ICE 그래프에서는 관심 있는 입력 특성을 하나만 지원합니다.

아래 그림들은 자전거 공유 데이터셋에서 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")를 사용한 ICE 그래프 두 개를 보여 줍니다. 그림에는 ICE 선 위에 해당하는 PD 선이 겹쳐 그려져 있습니다.

[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_partial_dependence_004.png)

PDP는 타깃 특성의 평균적인 영향을 보여 주는 데 좋지만, 상호작용으로 생긴 이질적인 관계를 가릴 수 있습니다. 상호작용이 있으면 ICE 그래프가 훨씬 더 많은 통찰을 제공합니다. 예를 들어 기온 특성의 ICE는 추가 정보를 제공합니다. ICE 선 중 일부는 평평한 반면, 다른 일부는 기온이 섭씨 35도를 넘으면 의존도가 감소합니다. 습도 특성에서도 비슷한 패턴을 관찰할 수 있습니다. ICE 선 중 일부는 습도가 80%를 넘으면 급격하게 감소합니다.

[`sklearn.inspection`](https://scikit-learn.org/stable/api/sklearn.inspection.html#module-sklearn.inspection "(sklref에서)") 모듈의 [`PartialDependenceDisplay.from_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.PartialDependenceDisplay.html#sklearn.inspection.PartialDependenceDisplay.from_estimator "(sklref에서)") 편의 함수에 `kind='individual'`을 설정하면 ICE 그래프를 만들 수 있습니다. 아래 예는 ICE 그래프의 그리드를 만드는 방법을 보여 줍니다.

```python
>>> from sklearn.datasets import make_hastie_10_2
>>> from sklearn.ensemble import GradientBoostingClassifier
>>> from sklearn.inspection import PartialDependenceDisplay
```

```python
>>> X, y = make_hastie_10_2(random_state=0)
>>> clf = GradientBoostingClassifier(n_estimators=100, learning_rate=1.0,
...     max_depth=1, random_state=0).fit(X, y)
>>> features = [0, 1]
>>> PartialDependenceDisplay.from_estimator(clf, X, features,
...     kind='individual')
<...>
```

ICE 그래프에서는 관심 있는 입력 특성의 평균적인 영향을 알아보기가 쉽지 않을 수 있습니다. 따라서 ICE 그래프를 PDP와 함께 사용하는 것이 좋습니다. `kind='both'`를 사용해 함께 그릴 수 있습니다.

```python
>>> PartialDependenceDisplay.from_estimator(clf, X, features,
...     kind='both')
<...>
```

ICE 그래프에 선이 너무 많으면 개별 샘플 사이의 차이를 알아보고 모델을 해석하기가 어려울 수 있습니다. ICE를 x축의 첫 번째 값에서 중심화하면 중심화된 개별 조건부 기댓값(cICE) 그래프가 만들어집니다 [[G2015]](#g2015). 이는 개별 조건부 기댓값이 평균선에서 벗어나는 것을 강조하므로 이질적인 관계를 더 쉽게 탐색할 수 있습니다. cICE 그래프는 `centered=True`로 설정해 그릴 수 있습니다.

```python
>>> PartialDependenceDisplay.from_estimator(clf, X, features,
...     kind='both', centered=True)
<...>
```

## 5.1.3. 수학적 정의

\(X_S\)를 관심 있는 입력 특성의 집합(즉 `features` 매개변수)이라 하고 \(X_C\)를 그 여집합이라고 합시다.

점 \(x_S\)에서 반응 \(f\)의 부분 의존도는 다음과 같이 정의됩니다.

\[\begin{split}pd_{X_S}(x_S) &\overset{def}{=} \mathbb{E}_{X_C}\left[ f(x_S, X_C) \right]\\
&= \int f(x_S, x_C) p(x_C) dx_C,\end{split}\]

여기서 \(f(x_S, x_C)\)는 \(X_S\)에 있는 특성의 값이 \(x_S\)로, \(X_C\)에 있는 특성의 값이 \(x_C\)로 정의되는 주어진 샘플에 대한 반응 함수([predict](../glossary.md#term-predict), [predict_proba](../glossary.md#term-predict_proba) 또는 [decision_function](../glossary.md#term-decision_function))입니다. \(x_S\)와 \(x_C\)는 튜플일 수 있다는 점에 유의하세요.

여러 \(x_S\) 값에 대해 이 적분을 계산하면 위와 같은 PDP 그래프가 만들어집니다. ICE 선은 \(x_{S}\)에서 평가한 단일 \(f(x_{S}, x_{C}^{(i)})\)로 정의됩니다.

## 5.1.4. 계산 방법

위의 적분을 근사하는 주요 방법은 `'brute'` 방법과 `'recursion'` 방법 두 가지입니다. `method` 매개변수로 어떤 방법을 사용할지 제어합니다.

`'brute'` 방법은 모든 추정기에서 작동하는 일반적인 방법입니다. ICE 그래프의 계산은 `'brute'` 방법에서만 지원된다는 점에 유의하세요. 이 방법은 데이터 `X`에 대한 평균을 계산해 위의 적분을 근사합니다.

\[pd_{X_S}(x_S) \approx \frac{1}{n_\text{samples}} \sum_{i=1}^n f(x_S, x_C^{(i)}),\]

여기서 \(x_C^{(i)}\)는 \(X_C\)에 있는 특성에 대한 i번째 샘플의 값입니다. 이 방법은 \(x_S\)의 값마다 데이터셋 `X`를 한 번 모두 훑어야 하므로 계산량이 많습니다.

각 \(f(x_{S}, x_{C}^{(i)})\)는 \(x_{S}\)에서 평가한 ICE 선 하나에 해당합니다. 이를 \(x_{S}\)의 여러 값에 대해 계산하면 완전한 ICE 선을 얻습니다. 보다시피 ICE 선의 평균은 부분 의존도 선에 해당합니다.

`'recursion'` 방법은 `'brute'` 방법보다 빠르지만, 일부 트리 기반 추정기의 PDP 그래프에서만 지원됩니다. 다음과 같이 계산합니다. 주어진 점 \(x_S\)에 대해 가중 트리 순회를 수행합니다. 분할 노드에 관심 있는 입력 특성이 포함되어 있으면 해당하는 왼쪽이나 오른쪽 가지를 따라가고, 그렇지 않으면 두 가지를 모두 따라가며 각 가지에는 그 가지에 들어간 훈련 샘플의 비율로 가중치를 부여합니다. 마지막으로 부분 의존도는 방문한 모든 리프의 값의 가중 평균으로 주어집니다.

`'brute'` 방법에서는 `X` 매개변수가 값 \(x_S\)의 그리드와 여집합 특성값 \(x_C\)를 모두 생성하는 데 사용됩니다. 하지만 ‘recursion’ 방법에서는 `X`가 그리드 값에만 사용되며, 암묵적으로 \(x_C\) 값은 훈련 데이터의 값입니다.

기본적으로 `'recursion'` 방법을 지원하는 트리 기반 추정기에서 PDP를 그릴 때는 이 방법을 사용하고, 나머지에는 ‘brute’를 사용합니다.

참고

일반적으로 두 방법의 결과는 비슷해야 하지만 일부 특정 설정에서는 다를 수 있습니다. `'brute'` 방법은 데이터 포인트 \((x_S, x_C^{(i)})\)가 존재한다고 가정합니다. 특성에 상관관계가 있으면 이런 인공 샘플의 확률 질량이 매우 낮을 수 있습니다. `'brute'` 방법과 `'recursion'` 방법은 이런 가능성이 낮은 샘플을 다르게 처리하므로 부분 의존도의 값이 일치하지 않을 가능성이 큽니다. 하지만 PDP를 해석하기 위한 주요 가정은 특성이 서로 독립이어야 한다는 점을 기억하세요.

예제

- [Partial Dependence and Individual Conditional Expectation Plots](https://scikit-learn.org/stable/auto_examples/inspection/plot_partial_dependence.html#sphx-glr-auto-examples-inspection-plot-partial-dependence-py "(sklref에서)")

각주

[[1](#id1)]

분류에서 타깃 반응은 클래스(이진 분류의 경우 양성 클래스)의 확률이거나 결정 함수일 수 있습니다.

참고 문헌

[[H2009](#id2)]

T. Hastie, R. Tibshirani and J. Friedman,
[The Elements of Statistical Learning](https://web.stanford.edu/~hastie/ElemStatLearn//),
Second Edition, Section 10.13.2, Springer, 2009.

[[M2025](#id4)]

C. Molnar,
[Interpretable Machine Learning](https://christophm.github.io/interpretable-ml-book/),
Sections 13 and 19, 2025.

[G2015]
([1](#id3),[2](#id5))

[A. Goldstein, A. Kapelner, J. Bleich, and E. Pitkin,
“Peeking Inside the Black Box: Visualizing Statistical
Learning With Plots of Individual Conditional Expectation”
Journal of Computational and Graphical Statistics,
24(1): 44-65, Springer, 2015.](https://arxiv.org/abs/1309.6392)
