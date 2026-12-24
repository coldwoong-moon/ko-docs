<!-- 원문: https://scikit-learn.org/stable/modules/ensemble.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.11. 앙상블: 그레이디언트 부스팅, 랜덤 포레스트, 배깅, 투표, 스태킹

**앙상블 방법**은 단일 추정기에 비해 일반화 성능과 강건성을 높이기 위해, 주어진 학습 알고리즘으로 만든 여러 베이스 추정기의 예측을 결합합니다.

앙상블 방법의 매우 유명한 두 가지 예는 [그레이디언트 부스팅 트리](#gradient-boosting)와 [랜덤 포레스트](#forest)입니다.

더 일반적으로 앙상블 모델은 트리가 아닌 어떤 베이스 학습기에도 적용할 수 있습니다. [배깅 방법](#bagging), [모델 스태킹](#stacking), [투표](#voting-classifier) 같은 평균화 방법이나 [AdaBoost](#adaboost) 같은 부스팅에 적용할 수 있습니다.

## 1.11.1. 그레이디언트 부스팅 트리

[그레이디언트 트리 부스팅](https://en.wikipedia.org/wiki/Gradient_boosting) 또는 그레이디언트 부스팅 결정 트리(GBDT)는 부스팅을 임의의 미분 가능한 손실 함수로 일반화한 것입니다. 선구적인 연구인 [[Friedman2001]](#friedman2001)을 참고하세요. GBDT는 회귀와 분류 모두에, 특히 표 형식 데이터에 탁월한 모델입니다.

[`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")의 비교

scikit-learn은 그레이디언트 부스팅 트리의 두 가지 구현을 제공합니다. 분류용으로는 [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")가 있고, 회귀용으로는 대응하는 클래스가 있습니다. 샘플 수가 수만 개보다 많으면 전자가 후자보다 **몇 자릿수나 더 빠를** 수 있습니다.

Hist… 버전은 결측값과 범주형 데이터를 기본적으로 지원하므로 대치 같은 추가 전처리가 필요 없습니다.

샘플 크기가 작은 경우에는 구간화로 분할점이 지나치게 근사적일 수 있으므로 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")와 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")가 더 나을 수 있습니다.

### 1.11.1.1. 히스토그램 기반 그레이디언트 부스팅

scikit-learn 0.21에서는 [LightGBM](https://github.com/lightgbm-org/LightGBM)에서 영감을 받은([[LightGBM]](#lightgbm) 참고) 그레이디언트 부스팅 트리의 새로운 구현 두 가지, 즉 [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")가 도입되었습니다.

샘플 수가 수만 개보다 많으면 이 히스토그램 기반 추정기는 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")와 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")보다 **몇 자릿수나 더 빠를** 수 있습니다.

또한 결측값 지원이 내장되어 있어 대치기가 필요하지 않습니다.

이 빠른 추정기들은 먼저 입력 샘플 `X`를 정숫값 구간(보통 256개 구간)으로 나눕니다. 이렇게 하면 고려할 분할점의 수가 크게 줄고, 트리를 만들 때 알고리즘이 정렬된 연속값에 의존하는 대신 정수 기반 자료 구조(히스토그램)를 활용할 수 있습니다. 이 추정기들의 API는 약간 다르며, 일부 손실 함수 등 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")와 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")의 일부 기능은 아직 지원되지 않습니다.

예제

- [Partial Dependence and Individual Conditional Expectation Plots](https://scikit-learn.org/stable/auto_examples/inspection/plot_partial_dependence.html#sphx-glr-auto-examples-inspection-plot-partial-dependence-py "(sklref에서)")
- [Comparing Random Forests and Histogram Gradient Boosting models](https://scikit-learn.org/stable/auto_examples/ensemble/plot_forest_hist_grad_boosting_comparison.html#sphx-glr-auto-examples-ensemble-plot-forest-hist-grad-boosting-comparison-py "(sklref에서)")

#### 1.11.1.1.1. 사용법

대부분의 매개변수는 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")와 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")에서 바뀌지 않았습니다. 한 가지 예외는 `n_estimators`를 대체하는 `max_iter` 매개변수로, 부스팅 과정의 반복 횟수를 제어합니다:

```python
>>> from sklearn.ensemble import HistGradientBoostingClassifier
>>> from sklearn.datasets import make_hastie_10_2

>>> X, y = make_hastie_10_2(random_state=0)
>>> X_train, X_test = X[:2000], X[2000:]
>>> y_train, y_test = y[:2000], y[2000:]

>>> clf = HistGradientBoostingClassifier(max_iter=100).fit(X_train, y_train)
>>> clf.score(X_test, y_test)
0.8965
```

**회귀**에 사용할 수 있는 손실은 다음과 같습니다.

- 기본 손실인 ‘squared_error’
- 제곱 오차보다 이상치에 덜 민감한 ‘absolute_error’
- 항상 양수인 결과를 모델링하는 데 적합한 ‘gamma’
- 카운트와 빈도를 모델링하는 데 적합한 ‘poisson’
- 조건부 분위수를 추정할 수 있으며, 이를 나중에 예측 구간을 얻는 데 사용할 수 있는 ‘quantile’

**분류**에는 ‘log_loss’가 유일한 옵션입니다. 이진 분류에서는 이항 이탈도 또는 이진 교차 엔트로피라고도 하는 이진 로그 손실을 사용합니다. `n_classes >= 3`이면 다중 클래스 로그 손실 함수를 사용하며, 이는 다항 이탈도와 범주형 교차 엔트로피라고도 합니다. 적절한 손실 버전은 [fit](../glossary.md#term-fit)에 전달된 [y](../glossary.md#term-y)에 따라 선택됩니다.

트리의 크기는 `max_leaf_nodes`, `max_depth`, `min_samples_leaf` 매개변수로 제어할 수 있습니다.

데이터를 구간화하는 데 사용하는 구간의 수는 `max_bins` 매개변수로 제어합니다. 구간을 적게 사용하면 규제의 한 형태로 작용합니다. 일반적으로 가능한 한 많은 구간(255개)을 사용하는 것이 좋으며, 이것이 기본값입니다.

`l2_regularization` 매개변수는 손실 함수에 대한 규제 항으로 작용하며, 다음 식의 \(\lambda\)에 해당합니다([[XGBoost]](#xgboost)의 식 (2) 참고).

\[\mathcal{L}(\phi) = \sum_i l(\hat{y}_i, y_i) + \frac12 \sum_k \lambda ||w_k||^2\]

l2 규제에 관한 세부 사항

손실 항 \(l(\hat{y}_i, y_i)\)는 핀볼 손실과 절대 오차를 제외하면 실제 손실 함수의 절반만 나타낸다는 점에 주목하는 것이 중요합니다.

인덱스 \(k\)는 트리 앙상블의 k번째 트리를 가리킵니다. 회귀와 이진 분류의 경우 그레이디언트 부스팅 모델은 반복마다 트리를 하나씩 키우며, 이때 \(k\)는 `max_iter`까지 증가합니다. 다중 클래스 분류 문제의 경우 인덱스 \(k\)의 최댓값은 `n_classes` \(\times\) `max_iter`입니다.

\(T_k\)가 k번째 트리의 리프 수라면, \(w_k\)는 길이가 \(T_k\)인 벡터로 `w = -sum_gradient / (sum_hessian + l2_regularization)` 형태의 리프 값을 담습니다([[XGBoost]](#xgboost)의 식 (5) 참고).

리프 값 \(w_k\)는 손실 함수의 그레이디언트 합을 헤세 행렬의 결합된 합으로 나누어 구합니다. 분모에 규제를 더하면 헤세 행렬 값이 작은 리프(평평한 영역)에 페널티를 주어 갱신이 더 작아집니다. 이 \(w_k\) 값들은 해당 리프에 도달하는 주어진 입력에 대한 모델의 예측에 기여합니다. 최종 예측은 기본 예측과 각 트리의 기여분을 더한 합입니다. 그런 다음 그 합의 결과를 손실 함수의 선택에 따라 달라지는 역연결 함수로 변환합니다([수학적 정식화](#gradient-boosting-formulation) 참고).

원 논문 [[XGBoost]](#xgboost)는 리프의 수에 페널티를 주는 항 \(\gamma\sum_k T_k\)를 도입하지만(`max_leaf_nodes`의 매끄러운 버전이 됩니다), scikit-learn에는 구현되어 있지 않으므로 여기서는 제시하지 않습니다. 반면 \(\lambda\)는 학습률로 스케일을 조정하기 전의 개별 트리 예측의 크기에 페널티를 줍니다. [학습률을 통한 축소](#gradient-boosting-shrinkage)를 참고하세요.

**샘플 수가 10,000개보다 많으면 기본적으로 조기 종료가 활성화됩니다**. 조기 종료 동작은 `early_stopping`, `scoring`, `validation_fraction`, `n_iter_no_change`, `tol` 매개변수로 제어합니다. 임의의 [스코어러](../glossary.md#term-scorer)를 사용하거나, 단순히 훈련 손실이나 검증 손실을 사용해 조기 종료할 수 있습니다. 기술적인 이유로 콜러블을 스코어러로 사용하면 손실을 사용하는 것보다 상당히 느립니다. 기본적으로 훈련 세트에 샘플이 10,000개 이상 있으면 검증 손실을 사용해 조기 종료를 수행합니다.

#### 1.11.1.1.2. 결측값 지원

[`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")에는 결측값(NaN) 지원이 내장되어 있습니다.

훈련하는 동안 트리 생성기는 각 분할점에서 결측값이 있는 샘플을 왼쪽 자식과 오른쪽 자식 중 어디로 보내야 하는지 잠재적 이득에 기반해 학습합니다. 예측할 때는 결측값이 있는 샘플이 그에 따라 왼쪽이나 오른쪽 자식에 할당됩니다:

```python
>>> from sklearn.ensemble import HistGradientBoostingClassifier
>>> import numpy as np

>>> X = np.array([0, 1, 2, np.nan]).reshape(-1, 1)
>>> y = [0, 0, 1, 1]

>>> gbdt = HistGradientBoostingClassifier(min_samples_leaf=1).fit(X, y)
>>> gbdt.predict(X)
array([0, 0, 1, 1])
```

결측 패턴에 예측력이 있으면 특성값의 결측 여부로 분할을 수행할 수 있습니다:

```python
>>> X = np.array([0, np.nan, 1, 2, np.nan]).reshape(-1, 1)
>>> y = [0, 1, 0, 0, 1]
>>> gbdt = HistGradientBoostingClassifier(min_samples_leaf=1,
...                                       max_depth=2,
...                                       learning_rate=1,
...                                       max_iter=1).fit(X, y)
>>> gbdt.predict(X)
array([0, 1, 0, 0, 1])
```

훈련 중에 주어진 특성에서 결측값을 만나지 않았다면, 결측값이 있는 샘플은 샘플이 가장 많은 자식으로 매핑됩니다.

예제

- [Features in Histogram Gradient Boosting Trees](https://scikit-learn.org/stable/auto_examples/ensemble/plot_hgbt_regression.html#sphx-glr-auto-examples-ensemble-plot-hgbt-regression-py "(sklref에서)")

#### 1.11.1.1.3. 샘플 가중치 지원

[`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")는 [fit](../glossary.md#term-fit) 중에 샘플 가중치를 지원합니다.

다음 간단한 예는 샘플 가중치가 0인 샘플이 무시됨을 보여 줍니다.

```python
>>> X = [[1, 0],
...      [1, 0],
...      [1, 0],
...      [0, 1]]
>>> y = [0, 0, 1, 0]
>>> # ignore the first 2 training samples by setting their weight to 0
>>> sample_weight = [0, 0, 1, 1]
>>> gb = HistGradientBoostingClassifier(min_samples_leaf=1)
>>> gb.fit(X, y, sample_weight=sample_weight)
HistGradientBoostingClassifier(...)
>>> gb.predict([[1, 0]])
array([1])
>>> gb.predict_proba([[1, 0]])[0, 1]
np.float64(0.999)
```

보다시피 처음 두 샘플은 샘플 가중치 때문에 무시되므로 `[1, 0]`은 무난히 `1`로 분류됩니다.

구현 세부 사항: 샘플 가중치를 고려하는 것은 그레이디언트(와 헤세 행렬)에 샘플 가중치를 곱하는 것과 같습니다. 구간화 단계(구체적으로 분위수 계산)에서는 가중치를 고려하지 않습니다.

`min_samples_leaf`는 샘플 개수(데이터 행의 수)에 적용되며 `sample_weight`를 무시합니다. 따라서 [sample_weight](../glossary.md#term-sample_weight)에서 설명하는 반복/가중 동등성은 `min_samples_leaf=1`일 때만 성립합니다.

#### 1.11.1.1.4. 범주형 특성 지원

[`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")는 범주형 특성을 기본적으로 지원합니다. 즉 순서가 없는 범주형 데이터에 대한 분할을 고려할 수 있습니다.

범주형 특성이 있는 데이터셋에서는 원-핫 인코딩([`OneHotEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder "(sklref에서)"))에 의존하는 것보다 기본 범주형 지원을 사용하는 것이 나은 경우가 많습니다. 원-핫 인코딩은 동등한 분할을 얻는 데 더 깊은 트리가 필요하기 때문입니다. 또한 순서형으로 인코딩된 범주형 데이터처럼 범주형 특성을 연속(순서형) 값으로 취급하는 것보다 기본 범주형 지원을 사용하는 것이 보통 더 좋습니다. 범주는 순서가 중요하지 않은 명목형 값이기 때문입니다.

범주형 지원을 활성화하려면 어떤 특성이 범주형인지 나타내는 불리언 마스크를 `categorical_features` 매개변수에 전달하면 됩니다. 다음 예에서 첫 번째 특성은 범주형으로, 두 번째 특성은 수치형으로 취급됩니다:

```python
>>> gbdt = HistGradientBoostingClassifier(categorical_features=[True, False])
```

이와 동등하게 범주형 특성의 인덱스를 나타내는 정수 목록을 전달할 수도 있습니다:

```python
>>> gbdt = HistGradientBoostingClassifier(categorical_features=[0])
```

입력이 DataFrame이면 열 이름의 목록을 전달할 수도 있습니다:

```python
>>> gbdt = HistGradientBoostingClassifier(categorical_features=["site", "manufacturer"])
```

마지막으로 입력이 DataFrame이면 `categorical_features="from_dtype"`을 사용할 수 있습니다. 이 경우 범주형 `dtype`을 가진 모든 열이 범주형 특성으로 취급됩니다.

각 범주형 특성의 카디널리티는 `max_bins` 매개변수보다 작아야 합니다. 범주형 특성에 히스토그램 기반 그레이디언트 부스팅을 사용하는 예는 [Categorical Feature Support in Gradient Boosting](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_categorical.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-categorical-py "(sklref에서)")를 참고하세요.

훈련 중에 결측값이 있으면 결측값을 하나의 온전한 범주로 취급합니다. 훈련 중에 결측값이 없으면 예측할 때 결측값은 (연속 특성에서와 마찬가지로) 샘플이 가장 많은 자식 노드로 매핑됩니다. 예측할 때, 학습 중에 보지 못한 범주는 결측값으로 취급됩니다.

범주형 특성으로 분할 찾기

트리에서 범주형 분할을 고려하는 표준적인 방법은 \(2^{K - 1} - 1\)개의 분할을 모두 고려하는 것입니다. 여기서 \(K\)는 범주의 수입니다. \(K\)가 크면 이 방법은 금세 감당할 수 없게 됩니다. 다행히 그레이디언트 부스팅 트리는 (분류 문제에서도) 항상 회귀 트리이므로 동등한 분할을 만들어 낼 수 있는 더 빠른 전략이 있습니다. 먼저 특성의 범주를 각 범주 `k`에 대한 타깃의 분산에 따라 정렬합니다. 범주를 정렬한 뒤에는 *연속 분할*을 고려할 수 있습니다. 즉 범주를 순서가 있는 연속값인 것처럼 취급합니다(형식적 증명은 Fisher [[Fisher1958]](#fisher1958)을 참고하세요). 그 결과 \(2^{K - 1} - 1\)개 대신 \(K - 1\)개의 분할만 고려하면 됩니다. 처음의 정렬은 \(\mathcal{O}(K \log(K))\) 연산이므로 총 복잡도는 \(\mathcal{O}(2^K)\)가 아니라 \(\mathcal{O}(K \log(K) + K)\)가 됩니다.

예제

- [Categorical Feature Support in Gradient Boosting](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_categorical.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-categorical-py "(sklref에서)")

#### 1.11.1.1.5. 단조 제약

다루는 문제에 따라, 주어진 특성이 일반적으로 타깃값에 양(또는 음)의 영향을 미쳐야 한다는 사전 지식이 있을 수 있습니다. 예를 들어 다른 모든 조건이 같다면 신용 점수가 높을수록 대출을 승인받을 확률이 높아져야 합니다. 단조 제약을 사용하면 이런 사전 지식을 모델에 반영할 수 있습니다.

특성이 두 개인 예측기 \(F\)에 대해 다음과 같습니다.

- **단조 증가 제약**은 다음 형태의 제약입니다.

  \[x_1 \leq x_1' \implies F(x_1, x_2) \leq F(x_1', x_2)\]
- **단조 감소 제약**은 다음 형태의 제약입니다.

  \[x_1 \leq x_1' \implies F(x_1, x_2) \geq F(x_1', x_2)\]

`monotonic_cst` 매개변수를 사용해 각 특성에 단조 제약을 지정할 수 있습니다. 각 특성에 대해 값 0은 제약이 없음을, 1과 -1은 각각 단조 증가 제약과 단조 감소 제약을 나타냅니다:

```python
>>> from sklearn.ensemble import HistGradientBoostingRegressor

... # monotonic increase, monotonic decrease, and no constraint on the 3 features
>>> gbdt = HistGradientBoostingRegressor(monotonic_cst=[1, -1, 0])
```

이진 분류의 맥락에서 단조 증가(감소) 제약을 적용한다는 것은, 특성값이 클수록 샘플이 양성 클래스에 속할 확률에 양(음)의 영향을 미친다고 가정하는 것을 뜻합니다.

하지만 단조 제약은 출력에 대한 특성의 효과를 미미하게만 제한합니다. 예를 들어 단조 증가 제약과 단조 감소 제약으로 다음과 같은 모델링 제약을 강제할 수는 없습니다.

\[x_1 \leq x_1' \implies F(x_1, x_2) \leq F(x_1', x_2')\]

또한 다중 클래스 분류에서는 단조 제약이 지원되지 않습니다.

도메인 지식이 있을 때 단조 제약이 일반화를 어떻게 개선할 수 있는지를 포함해, 히스토그램 기반 그레이디언트 부스팅에서 단조 제약을 실제로 구현하는 방법은 [Monotonic Constraints](https://scikit-learn.org/stable/auto_examples/ensemble/plot_monotonic_constraints.html#sphx-glr-auto-examples-ensemble-plot-monotonic-constraints-py "(sklref에서)")를 참고하세요.

참고

범주는 순서가 없는 값이므로 범주형 특성에는 단조 제약을 강제할 수 없습니다.

예제

- [Features in Histogram Gradient Boosting Trees](https://scikit-learn.org/stable/auto_examples/ensemble/plot_hgbt_regression.html#sphx-glr-auto-examples-ensemble-plot-hgbt-regression-py "(sklref에서)")

#### 1.11.1.1.6. 상호작용 제약

원칙적으로 히스토그램 그레이디언트 부스팅 트리는 노드를 자식 노드로 분할하는 데 어떤 특성이든 사용할 수 있습니다. 이로 인해 특성 사이에 이른바 상호작용, 즉 한 가지를 따라 서로 다른 특성을 분할에 사용하는 일이 생깁니다. 때로는 가능한 상호작용을 제한하고 싶을 수 있습니다. [[Mayer2022]](#mayer2022)를 참고하세요. 이는 상호작용이 허용되는 특성의 인덱스를 지정하는 `interaction_cst` 매개변수로 할 수 있습니다. 예를 들어 특성이 모두 3개일 때 `interaction_cst=[{0}, {1}, {2}]`는 모든 상호작용을 금지합니다. 제약 `[{0, 1}, {1, 2}]`는 상호작용할 수 있는 특성 그룹 두 개를 지정합니다. 특성 0과 1은 서로 상호작용할 수 있고, 특성 1과 2도 마찬가지입니다. 하지만 특성 0과 2의 상호작용은 금지됩니다. 다음은 트리 하나와 그 트리의 가능한 분할을 보여 줍니다.

```text
   1      <- Both constraint groups could be applied from now on
  / \
 1   2    <- Left split still fulfills both constraint groups.
/ \ / \      Right split at feature 2 has only group {1, 2} from now on.
```

LightGBM은 겹치는 그룹에 같은 논리를 사용합니다.

`interaction_cst`에 나열되지 않은 특성에는 자동으로 그 특성들만의 상호작용 그룹이 할당됩니다. 역시 특성이 3개일 때 이는 `[{0}]`이 `[{0}, {1, 2}]`와 같음을 뜻합니다.

예제

- [Partial Dependence and Individual Conditional Expectation Plots](https://scikit-learn.org/stable/auto_examples/inspection/plot_partial_dependence.html#sphx-glr-auto-examples-inspection-plot-partial-dependence-py "(sklref에서)")

참고 문헌

[[Mayer2022](#id8)]

M. Mayer, S.C. Bourassa, M. Hoesli, and D.F. Scognamiglio.
2022. [Machine Learning Applications to Land and Structure Valuation](https://doi.org/10.3390/jrfm15050193).
Journal of Risk and Financial Management 15, no. 5: 193

#### 1.11.1.1.7. 저수준 병렬 처리

[`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")는 Cython을 통한 OpenMP로 병렬화합니다. 스레드 수를 제어하는 방법에 관한 자세한 내용은 [병렬 처리](../computing/parallelism.md#parallelism) 문서를 참고하세요.

다음 부분이 병렬화됩니다.

- 샘플을 실숫값에서 정숫값 구간으로 매핑하는 작업(단, 구간 임곗값을 찾는 작업은 순차적입니다)
- 히스토그램 생성은 특성에 대해 병렬화됩니다
- 노드에서 가장 좋은 분할점을 찾는 작업은 특성에 대해 병렬화됩니다
- 학습하는 동안 샘플을 왼쪽 자식과 오른쪽 자식으로 매핑하는 작업은 샘플에 대해 병렬화됩니다
- 그레이디언트와 헤세 행렬 계산은 샘플에 대해 병렬화됩니다
- 예측은 샘플에 대해 병렬화됩니다

#### 1.11.1.1.8. 더 빠른 이유

그레이디언트 부스팅 절차의 병목은 결정 트리를 만드는 것입니다. (다른 GBDT인 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")와 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")에서처럼) 전통적인 결정 트리를 만들려면 각 노드에서 (각 특성에 대해) 샘플을 정렬해야 합니다. 정렬은 분할점의 잠재적 이득을 효율적으로 계산하는 데 필요합니다. 따라서 단일 노드를 분할하는 복잡도는 \(\mathcal{O}(n_\text{features} \times n \log(n))\)이며, 여기서 \(n\)은 노드에 있는 샘플의 수입니다.

반면 [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")는 특성값을 정렬할 필요가 없으며, 대신 샘플의 순서가 암묵적으로 정해지는 [히스토그램](https://en.wikipedia.org/wiki/Histogram)이라는 자료 구조를 사용합니다. 히스토그램을 만드는 복잡도는 \(\mathcal{O}(n)\)이므로 노드 분할 절차의 복잡도는 \(\mathcal{O}(n_\text{features} \times n)\)이 되어 앞의 것보다 훨씬 작습니다. 또한 \(n\)개의 분할점을 고려하는 대신, 훨씬 적을 수 있는 `max_bins`개의 분할점만 고려합니다.

히스토그램을 만들려면 입력 데이터 `X`를 정숫값 구간으로 나누어야 합니다. 이 구간화 절차에는 특성값의 정렬이 필요하지만, ([`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")와 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")에서처럼 각 노드에서가 아니라) 부스팅 과정의 맨 처음에 한 번만 수행합니다.

더 빠른 두 번째 주요 이유는 [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")가 모두 손실에 관한 2차 정보, 즉 헤세 행렬을 사용한다는 것입니다. 이를 뉴턴 부스팅이라고 하며, 일반 그레이디언트 부스팅의 선 탐색 단계를 피할 수 있습니다.

마지막으로 [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)") 구현의 많은 부분이 병렬화되어 있습니다.

참고 문헌

[XGBoost]
([1](#id4),[2](#id5),[3](#id6))

Tianqi Chen, Carlos Guestrin, [“XGBoost: A Scalable Tree
Boosting System”](https://arxiv.org/abs/1603.02754)

[[LightGBM](#id3)]

Ke et. al. [“LightGBM: A Highly Efficient Gradient
BoostingDecision Tree”](https://papers.nips.cc/paper/6907-lightgbm-a-highly-efficient-gradient-boosting-decision-tree)

[[Fisher1958](#id7)]

Fisher, W.D. (1958). [“On Grouping for Maximum Homogeneity”](https://doi.org/10.1080/01621459.1958.10501479)
Journal of the American Statistical Association, 53, 789-798.

### 1.11.1.2. [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")와 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")

아래에서는 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")와 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")의 사용법과 매개변수를 설명합니다. 이 추정기들에서 가장 중요한 매개변수 2개는 `n_estimators`와 `learning_rate`입니다.

분류

[`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")는 이진 분류와 다중 클래스 분류를 모두 지원합니다. 다음 예는 약한 학습기로 결정 그루터기 100개를 사용해 그레이디언트 부스팅 분류기를 학습시키는 방법을 보여 줍니다:

```python
>>> from sklearn.datasets import make_hastie_10_2
>>> from sklearn.ensemble import GradientBoostingClassifier

>>> X, y = make_hastie_10_2(random_state=0)
>>> X_train, X_test = X[:2000], X[2000:]
>>> y_train, y_test = y[:2000], y[2000:]

>>> clf = GradientBoostingClassifier(n_estimators=100, learning_rate=1.0,
...     max_depth=1, random_state=0).fit(X_train, y_train)
>>> clf.score(X_test, y_test)
0.913
```

약한 학습기(즉 회귀 트리)의 수는 `n_estimators` 매개변수로 제어합니다. [각 트리의 크기](#gradient-boosting-tree-size)는 `max_depth`로 트리 깊이를 설정하거나 `max_leaf_nodes`로 리프 노드의 수를 설정해 제어할 수 있습니다. `learning_rate`는 (0.0, 1.0] 범위의 하이퍼파라미터로 [축소](#gradient-boosting-shrinkage)를 통해 과대적합을 제어합니다.

참고

클래스가 2개보다 많은 분류에서는 반복마다 회귀 트리 `n_classes`개를 유도해야 하므로, 유도되는 트리의 총수는 `n_classes * n_estimators`와 같습니다. 클래스 수가 많은 데이터셋에서는 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)") 대신 [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")를 사용할 것을 강력히 권장합니다.

회귀

[`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")는 회귀를 위한 여러 가지 [손실 함수](#gradient-boosting-loss)를 지원하며, 이는 `loss` 인수로 지정할 수 있습니다. 회귀의 기본 손실 함수는 제곱 오차(`'squared_error'`)입니다.

```python
>>> import numpy as np
>>> from sklearn.metrics import mean_squared_error
>>> from sklearn.datasets import make_friedman1
>>> from sklearn.ensemble import GradientBoostingRegressor

>>> X, y = make_friedman1(n_samples=1200, random_state=0, noise=1.0)
>>> X_train, X_test = X[:200], X[200:]
>>> y_train, y_test = y[:200], y[200:]
>>> est = GradientBoostingRegressor(
...     n_estimators=100, learning_rate=0.1, max_depth=1, random_state=0,
...     loss='squared_error'
... ).fit(X_train, y_train)
>>> mean_squared_error(y_test, est.predict(X_test))
5.00
```

아래 그림은 최소제곱 손실과 베이스 학습기 500개를 사용해 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")를 diabetes 데이터셋([`sklearn.datasets.load_diabetes`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_diabetes.html#sklearn.datasets.load_diabetes "(sklref에서)"))에 적용한 결과를 보여 줍니다. 그래프는 각 반복에서의 훈련 오차와 테스트 오차를 보여 줍니다. 각 반복의 훈련 오차는 그레이디언트 부스팅 모델의 `train_score_` 어트리뷰트에 저장됩니다. 각 반복의 테스트 오차는 각 단계의 예측을 산출하는 제너레이터를 반환하는 [`staged_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor.staged_predict "(sklref에서)") 메서드로 얻을 수 있습니다. 이런 그래프는 조기 종료를 통해 최적의 트리 수(즉 `n_estimators`)를 결정하는 데 사용할 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gradient_boosting_regression_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gradient_boosting_regression_001.png.webp)](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_regression.html)

예제

- [Gradient Boosting regression](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_regression.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-regression-py "(sklref에서)")
- [Gradient Boosting Out-of-Bag estimates](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_oob.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-oob-py "(sklref에서)")

#### 1.11.1.2.1. 약한 학습기를 추가로 학습시키기

[`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")와 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")는 모두 이미 학습된 모델에 추정기를 더 추가할 수 있게 해 주는 `warm_start=True`를 지원합니다.

```python
>>> import numpy as np
>>> from sklearn.metrics import mean_squared_error
>>> from sklearn.datasets import make_friedman1
>>> from sklearn.ensemble import GradientBoostingRegressor

>>> X, y = make_friedman1(n_samples=1200, random_state=0, noise=1.0)
>>> X_train, X_test = X[:200], X[200:]
>>> y_train, y_test = y[:200], y[200:]
>>> est = GradientBoostingRegressor(
...     n_estimators=100, learning_rate=0.1, max_depth=1, random_state=0,
...     loss='squared_error'
... )
>>> est = est.fit(X_train, y_train)  # fit with 100 trees
>>> mean_squared_error(y_test, est.predict(X_test))
5.00
>>> _ = est.set_params(n_estimators=200, warm_start=True)  # set warm_start and increase num of trees
>>> _ = est.fit(X_train, y_train) # fit additional 100 trees to est
>>> mean_squared_error(y_test, est.predict(X_test))
3.84
```

#### 1.11.1.2.2. 트리 크기 제어하기

회귀 트리 베이스 학습기의 크기는 그레이디언트 부스팅 모델이 포착할 수 있는 변수 상호작용의 수준을 정의합니다. 일반적으로 깊이가 `h`인 트리는 `h`차 상호작용을 포착할 수 있습니다. 개별 회귀 트리의 크기를 제어하는 방법은 두 가지입니다.

`max_depth=h`를 지정하면 깊이가 `h`인 완전 이진 트리가 생성됩니다. 이런 트리에는 (최대) `2**h`개의 리프 노드와 `2**h - 1`개의 분할 노드가 있습니다.

또는 `max_leaf_nodes` 매개변수로 리프 노드의 수를 지정해 트리 크기를 제어할 수 있습니다. 이 경우 불순도가 가장 크게 개선되는 노드를 먼저 확장하는 최선 우선 탐색을 사용해 트리를 키웁니다. `max_leaf_nodes=k`인 트리에는 분할 노드가 `k - 1`개 있으므로 `max_leaf_nodes - 1`차까지의 상호작용을 모델링할 수 있습니다.

`max_leaf_nodes=k`는 `max_depth=k-1`과 비슷한 결과를 내지만, 훈련 오차가 약간 높아지는 대신 훈련이 상당히 더 빠르다는 것을 확인했습니다. `max_leaf_nodes` 매개변수는 [[Friedman2001]](#friedman2001)의 그레이디언트 부스팅 장에 나오는 변수 `J`에 해당하며, R의 gbm 패키지의 `interaction.depth` 매개변수와 `max_leaf_nodes == interaction.depth + 1`의 관계가 있습니다.

#### 1.11.1.2.3. 수학적 정식화

먼저 회귀를 위한 GBRT를 제시한 다음 분류의 경우를 자세히 설명합니다.

회귀

GBRT 회귀기는 주어진 입력 \(x_i\)에 대한 예측 \(\hat{y}_i\)가 다음과 같은 형태인 가법 모델입니다.

\[\hat{y}_i = F_M(x_i) = \sum_{m=1}^{M} h_m(x_i)\]

여기서 \(h_m\)은 부스팅의 맥락에서 *약한 학습기*라고 하는 추정기입니다. 그레이디언트 트리 부스팅은 크기가 고정된 [결정 트리 회귀기](tree.md#tree)를 약한 학습기로 사용합니다. 상수 M은 `n_estimators` 매개변수에 해당합니다.

다른 부스팅 알고리즘과 비슷하게 GBRT는 탐욕적인 방식으로 만들어집니다.

\[F_m(x) = F_{m-1}(x) + h_m(x),\]

여기서 새로 추가되는 트리 \(h_m\)은 이전 앙상블 \(F_{m-1}\)이 주어졌을 때 손실의 합 \(L_m\)을 최소화하도록 학습됩니다.

\[h_m = \arg\min_{h} L_m = \arg\min_{h} \sum_{i=1}^{n}
l(y_i, F_{m-1}(x_i) + h(x_i)),\]

여기서 \(l(y_i, F(x_i))\)는 `loss` 매개변수로 정의되며, 자세한 내용은 다음 절에서 설명합니다.

기본적으로 초기 모델 \(F_{0}\)은 손실을 최소화하는 상수로 선택됩니다. 최소제곱 손실의 경우 이는 타깃값의 경험적 평균입니다. 초기 모델은 `init` 인수로 지정할 수도 있습니다.

1차 테일러 근사를 사용하면 \(l\)의 값을 다음과 같이 근사할 수 있습니다.

\[l(y_i, F_{m-1}(x_i) + h_m(x_i)) \approx
l(y_i, F_{m-1}(x_i))
+ h_m(x_i)
\left[ \frac{\partial l(y_i, F(x_i))}{\partial F(x_i)} \right]_{F=F_{m - 1}}.\]

참고

간단히 말해 1차 테일러 근사는 \(l(z) \approx l(a) + (z - a) \frac{\partial l}{\partial z}(a)\)라는 것입니다. 여기서 \(z\)는 \(F_{m - 1}(x_i) + h_m(x_i)\)에, \(a\)는 \(F_{m-1}(x_i)\)에 해당합니다.

\(\left[ \frac{\partial l(y_i, F(x_i))}{\partial F(x_i)} \right]_{F=F_{m - 1}}\)이라는 양은 \(F_{m-1}(x)\)에서 평가한, 두 번째 매개변수에 대한 손실의 도함수입니다. 손실이 미분 가능하므로 주어진 어떤 \(F_{m - 1}(x_i)\)에 대해서도 닫힌 형식으로 쉽게 계산할 수 있습니다. 이를 \(g_i\)로 표기하겠습니다.

상수항을 제거하면 다음과 같습니다.

\[h_m \approx \arg\min_{h} \sum_{i=1}^{n} h(x_i) g_i\]

이는 \(h(x_i)\)가 음의 그레이디언트 \(-g_i\)에 비례하는 값을 예측하도록 학습될 때 최소가 됩니다. 따라서 각 반복에서 **추정기** \(h_m\)**은 샘플의 음의 그레이디언트를 예측하도록 학습됩니다**. 그레이디언트는 반복마다 갱신됩니다. 이는 함수 공간에서의 일종의 경사 하강법으로 볼 수 있습니다.

참고

그레이디언트가 \(\pm 1\)인 `'absolute_error'` 같은 일부 손실에서는 학습된 \(h_m\)이 예측한 값이 충분히 정확하지 않습니다. 트리가 정숫값만 출력할 수 있기 때문입니다. 그래서 트리 \(h_m\)을 학습시킨 다음 리프 값이 손실 \(L_m\)을 최소화하도록 트리의 리프 값을 수정합니다. 갱신은 손실에 따라 달라집니다. 절대 오차 손실의 경우 리프의 값은 그 리프에 있는 샘플의 중앙값으로 갱신됩니다.

분류

분류를 위한 그레이디언트 부스팅은 회귀의 경우와 매우 비슷합니다. 하지만 트리의 합 \(F_M(x_i) = \sum_m h_m(x_i)\)는 예측과 성질이 다릅니다. 트리는 연속값을 예측하므로 이 합은 클래스가 될 수 없습니다.

값 \(F_M(x_i)\)를 클래스나 확률로 매핑하는 방법은 손실에 따라 달라집니다. 로그 손실의 경우 \(x_i\)가 양성 클래스에 속할 확률은 \(p(y_i = 1 | x_i) = \sigma(F_M(x_i))\)로 모델링되며, 여기서 \(\sigma\)는 시그모이드 함수 또는 expit 함수입니다.

다중 클래스 분류의 경우 \(M\)번의 반복마다 (K개 클래스에 대해) K개의 트리를 만듭니다. \(x_i\)가 클래스 k에 속할 확률은 \(F_{M,k}(x_i)\) 값들의 소프트맥스로 모델링됩니다.

분류 작업에서도 하위 추정기 \(h_m\)은 분류기가 아니라 회귀기입니다. 하위 추정기는 항상 연속적인 양인 (음의) *그레이디언트*를 예측하도록 훈련되기 때문입니다.

#### 1.11.1.2.4. 손실 함수

다음 손실 함수가 지원되며 `loss` 매개변수로 지정할 수 있습니다.

회귀

- 제곱 오차(`'squared_error'`): 계산상의 성질이 뛰어나 회귀에서 자연스러운 선택입니다. 초기 모델은 타깃값의 평균으로 주어집니다.
- 절대 오차(`'absolute_error'`): 회귀를 위한 강건한 손실 함수입니다. 초기 모델은 타깃값의 중앙값으로 주어집니다.
- 후버(`'huber'`): 최소제곱과 최소 절대 편차를 결합한 또 다른 강건한 손실 함수입니다. `alpha`를 사용해 이상치에 대한 민감도를 제어합니다(자세한 내용은 [[Friedman2001]](#friedman2001) 참고).
- 분위수(`'quantile'`): 분위수 회귀를 위한 손실 함수입니다. `0 < alpha < 1`을 사용해 분위수를 지정합니다. 이 손실 함수는 예측 구간을 만드는 데 사용할 수 있습니다([Prediction Intervals for Gradient Boosting Regression](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_quantile.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-quantile-py "(sklref에서)") 참고).

분류

- 이진 로그 손실(`'log-loss'`): 이진 분류를 위한 이항 음의 로그 가능도 손실 함수입니다. 확률 추정값을 제공합니다. 초기 모델은 로그 오즈비로 주어집니다.
- 다중 클래스 로그 손실(`'log-loss'`): 상호 배타적인 클래스가 `n_classes`개인 다중 클래스 분류를 위한 다항 음의 로그 가능도 손실 함수입니다. 확률 추정값을 제공합니다. 초기 모델은 각 클래스의 사전 확률로 주어집니다. 반복마다 회귀 트리 `n_classes`개를 구성해야 하므로 클래스 수가 많은 데이터셋에서는 GBRT가 다소 비효율적입니다.
- 지수 손실(`'exponential'`): [`AdaBoostClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.AdaBoostClassifier.html#sklearn.ensemble.AdaBoostClassifier "(sklref에서)")와 같은 손실 함수입니다. `'log-loss'`보다 레이블이 잘못 붙은 예제에 덜 강건하며, 이진 분류에만 사용할 수 있습니다.

#### 1.11.1.2.5. 학습률을 통한 축소

[[Friedman2001]](#friedman2001)은 각 약한 학습기의 기여도를 상수 인자 \(\nu\)로 스케일링하는 간단한 규제 전략을 제안했습니다.

\[F_m(x) = F_{m-1}(x) + \nu h_m(x)\]

매개변수 \(\nu\)는 경사 하강 절차의 스텝 길이를 스케일링하므로 **학습률**이라고도 합니다. 이 값은 `learning_rate` 매개변수로 설정할 수 있습니다.

`learning_rate` 매개변수는 학습시킬 약한 학습기의 수인 `n_estimators` 매개변수와 강하게 상호작용합니다. `learning_rate` 값이 작을수록 훈련 오차를 일정하게 유지하는 데 더 많은 약한 학습기가 필요합니다. 경험적 증거에 따르면 `learning_rate` 값이 작을수록 테스트 오차가 더 좋습니다. [[HTF]](#htf)는 학습률을 작은 상수로 설정하고(예: `learning_rate <= 0.1`) 조기 종료가 적용될 만큼 충분히 큰 `n_estimators`를 선택할 것을 권장합니다. `learning_rate`와 `n_estimators` 사이의 상호작용에 관한 더 자세한 논의는 [Early stopping in Gradient Boosting](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_early_stopping.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-early-stopping-py "(sklref에서)")를 참고하고, [[R2007]](#r2007)도 참고하세요.

#### 1.11.1.2.6. 부분 샘플링

[[Friedman2002]](#friedman2002)는 그레이디언트 부스팅과 부트스트랩 평균화(배깅)를 결합한 확률적 그레이디언트 부스팅을 제안했습니다. 반복마다 베이스 분류기를 사용 가능한 훈련 데이터 중 `subsample` 비율만큼으로 훈련합니다. 부분 샘플은 비복원 추출합니다. `subsample`의 전형적인 값은 0.5입니다.

아래 그림은 축소와 부분 샘플링이 모델의 적합도에 미치는 효과를 보여 줍니다. 축소를 사용한 경우가 사용하지 않은 경우보다 성능이 뛰어나다는 것을 분명히 볼 수 있습니다. 축소와 함께 부분 샘플링을 사용하면 모델의 정확도를 더 높일 수 있습니다. 반면 축소 없이 부분 샘플링만 사용하면 성능이 좋지 않습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gradient_boosting_regularization_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gradient_boosting_regularization_001.png.webp)](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_regularization.html)

분산을 줄이는 또 다른 전략은 [`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")의 무작위 분할과 유사하게 특성을 부분 샘플링하는 것입니다. 부분 샘플링되는 특성의 수는 `max_features` 매개변수로 제어할 수 있습니다.

참고

작은 `max_features` 값을 사용하면 실행 시간을 상당히 줄일 수 있습니다.

확률적 그레이디언트 부스팅에서는 부트스트랩 샘플에 포함되지 않은 예제(즉 OOB(out-of-bag) 예제)에서 이탈도의 개선량을 계산해 테스트 이탈도의 OOB 추정값을 계산할 수 있습니다. 개선량은 `oob_improvement_` 어트리뷰트에 저장됩니다. `oob_improvement_[i]`는 현재 예측에 i번째 단계를 추가했을 때 OOB 샘플에서 손실이 개선되는 양을 담습니다. OOB 추정값은 모델 선택, 예를 들어 최적의 반복 횟수를 결정하는 데 사용할 수 있습니다. OOB 추정값은 보통 매우 비관적이므로, 교차 검증을 대신 사용하고 교차 검증에 시간이 너무 오래 걸리는 경우에만 OOB를 사용하는 것이 좋습니다.

예제

- [Gradient Boosting regularization](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_regularization.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-regularization-py "(sklref에서)")
- [Gradient Boosting Out-of-Bag estimates](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_oob.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-oob-py "(sklref에서)")
- [OOB Errors for Random Forests](https://scikit-learn.org/stable/auto_examples/ensemble/plot_ensemble_oob.html#sphx-glr-auto-examples-ensemble-plot-ensemble-oob-py "(sklref에서)")

#### 1.11.1.2.7. 특성 중요도로 해석하기

개별 결정 트리는 트리 구조를 시각화하기만 해도 쉽게 해석할 수 있습니다. 하지만 그레이디언트 부스팅 모델은 수백 개의 회귀 트리로 이루어지므로 개별 트리를 눈으로 살펴보는 것으로는 쉽게 해석할 수 없습니다. 다행히 그레이디언트 부스팅 모델을 요약하고 해석하는 여러 기법이 제안되어 있습니다.

특성이 타깃 응답을 예측하는 데 똑같이 기여하지 않는 경우가 많습니다. 실제로 많은 상황에서 대다수의 특성은 관련이 없습니다. 모델을 해석할 때 보통 첫 번째 질문은 ‘중요한 특성은 무엇이며, 그 특성이 타깃 응답을 예측하는 데 어떻게 기여하는가?’입니다.

개별 결정 트리는 적절한 분할점을 선택함으로써 본질적으로 특성 선택을 수행합니다. 이 정보를 각 특성의 중요도를 측정하는 데 사용할 수 있습니다. 기본 발상은 특성이 트리의 분할점에 자주 사용될수록 그 특성이 더 중요하다는 것입니다. 이 중요도 개념은 단순히 각 트리의 불순도 기반 특성 중요도를 평균함으로써 결정 트리 앙상블로 확장할 수 있습니다(자세한 내용은 [특성 중요도 평가](#random-forest-feature-importance) 참고).

학습된 그레이디언트 부스팅 모델의 특성 중요도 점수는 `feature_importances_` 프로퍼티로 접근할 수 있습니다:

```python
>>> from sklearn.datasets import make_hastie_10_2
>>> from sklearn.ensemble import GradientBoostingClassifier

>>> X, y = make_hastie_10_2(random_state=0)
>>> clf = GradientBoostingClassifier(n_estimators=100, learning_rate=1.0,
...     max_depth=1, random_state=0).fit(X, y)
>>> clf.feature_importances_
array([0.107, 0.105, 0.113, 0.0987, 0.0947,
       0.107, 0.0916, 0.0972, 0.0958, 0.0906])
```

이 특성 중요도 계산은 엔트로피에 기반하며, 특성의 순열에 기반하는 [`sklearn.inspection.permutation_importance`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.permutation_importance.html#sklearn.inspection.permutation_importance "(sklref에서)")와는 다릅니다.

예제

- [Gradient Boosting regression](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_regression.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-regression-py "(sklref에서)")

참고 문헌

[Friedman2001]
([1](#id1),[2](#id10),[3](#id11),[4](#id12))

Friedman, J.H. (2001). [Greedy function approximation: A gradient
boosting machine](https://doi.org/10.1214/aos/1013203451).
Annals of Statistics, 29, 1189-1232.

[[Friedman2002](#id15)]

Friedman, J.H. (2002). [Stochastic gradient boosting.](https://doi.org/10.1016/S0167-9473(01)00065-2).
Computational Statistics & Data Analysis, 38, 367-378.

[[R2007](#id14)]

G. Ridgeway (2006). [Generalized Boosted Models: A guide to the gbm
package](https://cran.r-project.org/web/packages/gbm/vignettes/gbm.pdf)

## 1.11.2. 랜덤 포레스트와 그 밖의 무작위 트리 앙상블

[`sklearn.ensemble`](https://scikit-learn.org/stable/api/sklearn.ensemble.html#module-sklearn.ensemble "(sklref에서)") 모듈에는 무작위화된 [결정 트리](tree.md#tree)에 기반한 평균화 알고리즘 두 가지, 즉 RandomForest 알고리즘과 Extra-Trees 방법이 포함되어 있습니다. 두 알고리즘 모두 트리를 위해 특별히 설계된 교란 후 결합(perturb-and-combine) 기법 [[B1998]](#b1998)입니다. 이는 분류기를 구성할 때 무작위성을 도입해 다양한 분류기 집합을 만든다는 뜻입니다. 앙상블의 예측은 개별 분류기 예측의 평균으로 주어집니다.

다른 분류기와 마찬가지로 포레스트 분류기는 두 배열로 학습시켜야 합니다. 훈련 샘플을 담은 형상 `(n_samples, n_features)`의 희소 또는 밀집 배열 X와, 훈련 샘플의 타깃값(클래스 레이블)을 담은 형상 `(n_samples,)`의 배열 Y입니다:

```python
>>> from sklearn.ensemble import RandomForestClassifier
>>> X = [[0, 0], [1, 1]]
>>> Y = [0, 1]
>>> clf = RandomForestClassifier(n_estimators=10)
>>> clf = clf.fit(X, Y)
```

[결정 트리](tree.md#tree)와 마찬가지로 트리의 포레스트도 [다중 출력 문제](tree.md#tree-multioutput)로 확장됩니다(Y가 형상 `(n_samples, n_outputs)`의 배열인 경우).

### 1.11.2.1. 랜덤 포레스트

랜덤 포레스트([`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)") 클래스와 [`RandomForestRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html#sklearn.ensemble.RandomForestRegressor "(sklref에서)") 클래스 참고)에서는 앙상블의 각 트리를 훈련 세트에서 복원 추출한 샘플(즉 부트스트랩 샘플)로 만듭니다.

포레스트의 각 트리를 구성하는 동안 특성의 무작위 부분 집합을 고려합니다. 이 부분 집합의 크기는 `max_features` 매개변수로 제어하며, 모든 입력 특성을 포함할 수도 있고 그 무작위 부분 집합을 포함할 수도 있습니다(자세한 내용은 [매개변수 조정 지침](#random-forest-parameters) 참고).

이 두 가지 무작위성(샘플의 부트스트랩과 각 분할에서 특성의 무작위 선택)의 목적은 포레스트 추정기의 분산을 줄이는 것입니다. 실제로 개별 결정 트리는 보통 분산이 크고 과대적합하는 경향이 있습니다. 포레스트에 주입된 무작위성은 예측 오차가 어느 정도 분리된 결정 트리를 만듭니다. 그 예측들의 평균을 취하면 일부 오차가 상쇄될 수 있습니다. 랜덤 포레스트는 다양한 트리를 결합해 분산을 줄이며, 때로는 편향이 약간 증가하는 대가를 치릅니다. 실제로는 분산 감소가 상당한 경우가 많아 전체적으로 더 나은 모델이 됩니다.

포레스트의 각 트리를 키울 때 “최선의” 분할(즉 내부 결정 트리에 `splitter="best"`를 전달하는 것과 같음)은 불순도 기준에 따라 선택됩니다. 자세한 내용은 [CART의 수학적 정식화](tree.md#tree-mathematical-formulation)를 참고하세요.

원 논문 [[B2001]](#b2001)과 달리 scikit-learn 구현은 각 분류기가 단일 클래스에 투표하게 하는 대신 분류기의 확률적 예측을 평균해 결합합니다.

랜덤 포레스트의 경쟁력 있는 대안은 [히스토그램 기반 그레이디언트 부스팅](#histogram-based-gradient-boosting)(HGBT) 모델입니다.

- 트리 만들기: 랜덤 포레스트는 보통 (개별적으로는 과대적합하는) 깊은 트리에 의존하는데, 깊은 트리는 여러 번의 분할과 후보 분할 평가가 필요하므로 계산 자원을 많이 사용합니다. 부스팅 모델은 학습과 예측이 더 빠른 (개별적으로는 과소적합하는) 얕은 트리를 만듭니다.
- 순차적 부스팅: HGBT에서는 결정 트리를 순차적으로 만들며, 각 트리는 이전 트리들이 만든 오차를 바로잡도록 훈련됩니다. 이렇게 하면 비교적 적은 트리로 모델의 성능을 반복적으로 개선할 수 있습니다. 반면 랜덤 포레스트는 다수결로 결과를 예측하므로 같은 수준의 정확도를 얻는 데 더 많은 트리가 필요할 수 있습니다.
- 효율적인 구간화: HGBT는 특성 수가 많은 큰 데이터셋을 처리할 수 있는 효율적인 구간화 알고리즘을 사용합니다. 구간화 알고리즘은 이후의 트리 구성을 빠르게 하기 위해 데이터를 전처리할 수 있습니다([더 빠른 이유](#why-it-s-faster) 참고). 반면 scikit-learn의 랜덤 포레스트 구현은 구간화를 사용하지 않고 정확한 분할에 의존하므로 계산 비용이 클 수 있습니다.

전반적으로 HGBT와 RF의 계산 비용은 데이터셋의 구체적인 특징과 모델링 작업에 따라 달라집니다. 두 모델을 모두 시도하고 구체적인 문제에서 성능과 계산 효율을 비교해 어떤 모델이 가장 적합한지 결정하는 것이 좋습니다.

예제

- [Comparing Random Forests and Histogram Gradient Boosting models](https://scikit-learn.org/stable/auto_examples/ensemble/plot_forest_hist_grad_boosting_comparison.html#sphx-glr-auto-examples-ensemble-plot-forest-hist-grad-boosting-comparison-py "(sklref에서)")

### 1.11.2.2. 극도로 무작위화된 트리

극도로 무작위화된 트리([`ExtraTreesClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesClassifier.html#sklearn.ensemble.ExtraTreesClassifier "(sklref에서)") 클래스와 [`ExtraTreesRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesRegressor.html#sklearn.ensemble.ExtraTreesRegressor "(sklref에서)") 클래스 참고)에서는 분할을 계산하는 방식에서 무작위성이 한 단계 더 나아갑니다. 랜덤 포레스트에서와 같이 후보 특성의 무작위 부분 집합을 사용하지만, 가장 구별력 있는 임곗값을 찾는 대신 각 후보 특성에 대해 임곗값을 무작위로 뽑고, 이렇게 무작위로 생성한 임곗값 가운데 가장 좋은 것을 분할 규칙으로 선택합니다. 이렇게 하면 보통 편향이 약간 더 커지는 대신 모델의 분산을 조금 더 줄일 수 있습니다:

```python
>>> from sklearn.model_selection import cross_val_score
>>> from sklearn.datasets import make_blobs
>>> from sklearn.ensemble import RandomForestClassifier
>>> from sklearn.ensemble import ExtraTreesClassifier
>>> from sklearn.tree import DecisionTreeClassifier

>>> X, y = make_blobs(n_samples=10000, n_features=10, centers=100,
...     random_state=0)

>>> clf = DecisionTreeClassifier(max_depth=None, min_samples_split=2,
...     random_state=0)
>>> scores = cross_val_score(clf, X, y, cv=5)
>>> scores.mean()
np.float64(0.98)

>>> clf = RandomForestClassifier(n_estimators=10, max_depth=None,
...     min_samples_split=2, random_state=0)
>>> scores = cross_val_score(clf, X, y, cv=5)
>>> scores.mean()
np.float64(0.999)

>>> clf = ExtraTreesClassifier(n_estimators=10, max_depth=None,
...     min_samples_split=2, random_state=0)
>>> scores = cross_val_score(clf, X, y, cv=5)
>>> scores.mean() > 0.999
np.True_
```

[![../../../../scikit-learn/_images/sphx_glr_plot_forest_iris_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_forest_iris_001.png.webp)](https://scikit-learn.org/stable/auto_examples/ensemble/plot_forest_iris.html)

### 1.11.2.3. 매개변수

이 방법들을 사용할 때 조정할 주요 매개변수는 `n_estimators`와 `max_features`입니다. 전자는 포레스트의 트리 수입니다. 클수록 좋지만 계산하는 데 시간이 더 오래 걸립니다. 또한 트리 수가 어떤 임계 수를 넘으면 결과가 더 이상 크게 좋아지지 않습니다. 후자는 노드를 분할할 때 고려할 특성의 무작위 부분 집합의 크기입니다. 작을수록 분산이 더 크게 줄지만 편향도 더 크게 증가합니다. 경험적으로 좋은 기본값은 회귀 문제에서는 `max_features=1.0` 또는 이와 동등한 `max_features=None`(무작위 부분 집합 대신 항상 모든 특성을 고려)이고, 분류 작업에서는 `max_features="sqrt"`(크기가 `sqrt(n_features)`인 무작위 부분 집합 사용)입니다(여기서 `n_features`는 데이터의 특성 수입니다). 기본값 `max_features=1.0`은 배깅된 트리와 같으며, 더 작은 값을 설정하면 무작위성을 높일 수 있습니다(예를 들어 0.3은 문헌에서 전형적인 기본값입니다). `max_depth=None`을 `min_samples_split=2`와 함께 설정하면(즉 트리를 완전히 성장시키면) 좋은 결과를 얻는 경우가 많습니다. 하지만 이 값들은 보통 최적이 아니며 RAM을 많이 소비하는 모델이 될 수 있음을 기억하세요. 가장 좋은 매개변수 값은 항상 교차 검증해야 합니다. 또한 랜덤 포레스트에서는 기본적으로 부트스트랩 샘플을 사용하지만(`bootstrap=True`), extra-trees의 기본 전략은 전체 데이터셋을 사용하는 것입니다(`bootstrap=False`). 부트스트랩 샘플링을 사용하면 제외된 샘플, 즉 OOB 샘플에서 일반화 오차를 추정할 수 있습니다. 이는 `oob_score=True`로 설정해 활성화할 수 있습니다.

참고

기본 매개변수를 사용한 모델의 크기는 \(O( M * N * log (N) )\)이며, 여기서 \(M\)은 트리의 수이고 \(N\)은 샘플의 수입니다. 모델의 크기를 줄이려면 `min_samples_split`, `max_leaf_nodes`, `max_depth`, `min_samples_leaf` 매개변수를 바꾸면 됩니다.

### 1.11.2.4. 병렬화

마지막으로 이 모듈은 `n_jobs` 매개변수를 통해 트리의 병렬 구성과 예측의 병렬 계산도 제공합니다. `n_jobs=k`이면 계산을 `k`개의 작업으로 나누어 머신의 `k`개 코어에서 실행합니다. `n_jobs=-1`이면 머신에서 사용 가능한 모든 코어를 사용합니다. 프로세스 간 통신 오버헤드 때문에 속도 향상이 선형적이지 않을 수 있습니다(즉 아쉽게도 `k`개의 작업을 사용한다고 해서 `k`배 빨라지지는 않습니다). 그래도 많은 수의 트리를 만들 때나 트리 하나를 만드는 데 상당한 시간이 걸릴 때(예: 큰 데이터셋)는 속도를 크게 높일 수 있습니다.

예제

- [Plot the decision surfaces of ensembles of trees on the iris dataset](https://scikit-learn.org/stable/auto_examples/ensemble/plot_forest_iris.html#sphx-glr-auto-examples-ensemble-plot-forest-iris-py "(sklref에서)")
- [Face completion with a multi-output estimators](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_multioutput_face_completion.html#sphx-glr-auto-examples-miscellaneous-plot-multioutput-face-completion-py "(sklref에서)")

참고 문헌

[[B2001](#id17)]

12. Breiman, “Random Forests”, Machine Learning, 45(1), 5-32, 2001.

[[B1998](#id16)]

12. Breiman, “Arcing Classifiers”, Annals of Statistics 1998.

- P. Geurts, D. Ernst., and L. Wehenkel, “Extremely randomized
  trees”, Machine Learning, 63(1), 3-42, 2006.

### 1.11.2.5. 특성 중요도 평가

트리에서 결정 노드로 사용된 특성의 상대적 순위(즉 깊이)는 타깃 변수의 예측 가능성에 대한 그 특성의 상대적 중요도를 평가하는 데 사용할 수 있습니다. 트리의 위쪽에서 사용된 특성은 더 큰 비율의 입력 샘플에 대한 최종 예측 결정에 기여합니다. 따라서 특성이 기여하는 **샘플의 기대 비율**을 **특성의 상대적 중요도**의 추정값으로 사용할 수 있습니다. scikit-learn에서는 특성이 기여하는 샘플의 비율을 그 샘플을 분할해 얻은 불순도 감소량과 결합해, 그 특성의 예측력에 대한 정규화된 추정값을 만듭니다.

여러 무작위 트리에 걸쳐 예측 능력의 추정값을 **평균하면** 그 추정값의 **분산을 줄여** 특성 선택에 사용할 수 있습니다. 이를 평균 불순도 감소량(mean decrease in impurity, MDI)이라고 합니다. MDI와 랜덤 포레스트를 사용한 특성 중요도 평가에 관한 자세한 내용은 [[L2014]](#l2014)를 참고하세요.

경고

트리 기반 모델에서 계산한 불순도 기반 특성 중요도에는 잘못된 결론으로 이어질 수 있는 두 가지 결함이 있습니다. 첫째, 훈련 데이터셋에서 얻은 통계량으로 계산되므로 **따로 떼어 둔 데이터셋에서 좋은 예측을 하는 데 어떤 특성이 가장 중요한지 반드시 알려 주지는 않습니다**. 둘째, **카디널리티가 높은 특성**, 즉 고유한 값이 많은 특성을 **선호합니다**. [순열 특성 중요도](permutation_importance.md#permutation-importance)는 이런 결함이 없는, 불순도 기반 특성 중요도의 대안입니다. 특성 중요도를 얻는 이 두 가지 방법은 [Permutation Importance vs Random Forest Feature Importance (MDI)](https://scikit-learn.org/stable/auto_examples/inspection/plot_permutation_importance.html#sphx-glr-auto-examples-inspection-plot-permutation-importance-py "(sklref에서)")에서 살펴봅니다.

실제로 이 추정값은 학습된 모델에 `feature_importances_`라는 이름의 어트리뷰트로 저장됩니다. 이는 형상이 `(n_features,)`인 배열로, 값이 양수이고 합이 1.0입니다. 값이 클수록 해당 특성이 예측 함수에 기여하는 바가 더 중요합니다.

예제

- [Feature importances with a forest of trees](https://scikit-learn.org/stable/auto_examples/ensemble/plot_forest_importances.html#sphx-glr-auto-examples-ensemble-plot-forest-importances-py "(sklref에서)")

참고 문헌

[[L2014](#id18)]

G. Louppe, [“Understanding Random Forests: From Theory to
Practice”](https://arxiv.org/abs/1407.7502),
PhD Thesis, U. of Liege, 2014.

### 1.11.2.6. 완전 무작위 트리 임베딩

[`RandomTreesEmbedding`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomTreesEmbedding.html#sklearn.ensemble.RandomTreesEmbedding "(sklref에서)")은 데이터의 비지도 변환을 구현합니다. [`RandomTreesEmbedding`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomTreesEmbedding.html#sklearn.ensemble.RandomTreesEmbedding "(sklref에서)")은 완전히 무작위인 트리의 포레스트를 사용해 데이터 포인트가 도달하는 리프의 인덱스로 데이터를 인코딩합니다. 그런 다음 이 인덱스를 one-of-K 방식으로 인코딩해 고차원의 희소 이진 코딩을 만듭니다. 이 코딩은 매우 효율적으로 계산할 수 있으며 다른 학습 작업의 기초로 사용할 수 있습니다. 코드의 크기와 희소성은 트리의 수와 트리별 최대 깊이를 선택해 조절할 수 있습니다. 앙상블의 각 트리에 대해 코딩에는 1인 항목이 하나 있습니다. 코딩의 크기는 최대 `n_estimators * 2 ** max_depth`, 즉 포레스트의 최대 리프 수입니다.

이웃한 데이터 포인트는 트리의 같은 리프에 놓일 가능성이 더 높으므로, 이 변환은 암묵적인 비모수적 밀도 추정을 수행합니다.

예제

- [Hashing feature transformation using Totally Random Trees](https://scikit-learn.org/stable/auto_examples/ensemble/plot_random_forest_embedding.html#sphx-glr-auto-examples-ensemble-plot-random-forest-embedding-py "(sklref에서)")
- [Manifold learning on handwritten digits: Locally Linear Embedding, Isomap...](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html#sphx-glr-auto-examples-manifold-plot-lle-digits-py "(sklref에서)")는 손글씨 숫자에서 비선형 차원 축소 기법들을 비교합니다.
- [Feature transformations with ensembles of trees](https://scikit-learn.org/stable/auto_examples/ensemble/plot_feature_transformation.html#sphx-glr-auto-examples-ensemble-plot-feature-transformation-py "(sklref에서)")는 지도 및 비지도 트리 기반 특성 변환을 비교합니다.

더 보기

[매니폴드 학습](manifold.md#manifold) 기법도 특성 공간의 비선형 표현을 도출하는 데 유용할 수 있으며, 이 접근법들은 차원 축소에도 초점을 맞춥니다.

### 1.11.2.7. 트리를 추가로 학습시키기

RandomForest, Extra-Trees, [`RandomTreesEmbedding`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomTreesEmbedding.html#sklearn.ensemble.RandomTreesEmbedding "(sklref에서)") 추정기는 모두 이미 학습된 모델에 트리를 더 추가할 수 있게 해 주는 `warm_start=True`를 지원합니다.

```python
>>> from sklearn.datasets import make_classification
>>> from sklearn.ensemble import RandomForestClassifier

>>> X, y = make_classification(n_samples=100, random_state=1)
>>> clf = RandomForestClassifier(n_estimators=10)
>>> clf = clf.fit(X, y)  # fit with 10 trees
>>> len(clf.estimators_)
10
>>> # set warm_start and increase num of estimators
>>> _ = clf.set_params(n_estimators=20, warm_start=True)
>>> _ = clf.fit(X, y) # fit additional 10 trees
>>> len(clf.estimators_)
20
```

`random_state`도 설정하면 `fit` 호출 사이에 내부 난수 상태도 유지됩니다. 즉 추정기 `n`개로 모델을 한 번 훈련하는 것은, 최종 추정기 수가 `n`과 같아지도록 `fit`을 여러 번 호출해 모델을 반복적으로 만드는 것과 같습니다.

```python
>>> clf = RandomForestClassifier(n_estimators=20)  # set `n_estimators` to 10 + 10
>>> _ = clf.fit(X, y)  # fit `estimators_` will be the same as `clf` above
```

이는 서로 다른 호출에서 같은 결과가 *나오지 않는다*는 점에서 [random_state](../glossary.md#term-random_state)의 일반적인 동작과 다릅니다.

## 1.11.3. 배깅 메타 추정기

앙상블 알고리즘에서 배깅 방법은 원래 훈련 세트의 무작위 부분 집합에서 블랙박스 추정기의 인스턴스를 여러 개 만든 다음, 개별 예측을 집계해 최종 예측을 만드는 알고리즘의 부류를 이룹니다. 이 방법들은 베이스 추정기(예: 결정 트리)의 구성 절차에 무작위화를 도입한 다음 이로부터 앙상블을 만들어 베이스 추정기의 분산을 줄이는 방법으로 사용됩니다. 많은 경우 배깅 방법은 내부의 베이스 알고리즘을 수정할 필요 없이 단일 모델보다 성능을 개선하는 매우 간단한 방법입니다. 배깅 방법은 과대적합을 줄이는 방법을 제공하므로 강하고 복잡한 모델(예: 완전히 성장한 결정 트리)에서 가장 잘 작동합니다. 반면 부스팅 방법은 보통 약한 모델(예: 얕은 결정 트리)에서 가장 잘 작동합니다.

배깅 방법에는 여러 종류가 있지만 주로 훈련 세트의 무작위 부분 집합을 추출하는 방식이 서로 다릅니다.

- 데이터셋의 무작위 부분 집합을 샘플의 무작위 부분 집합으로 추출하는 알고리즘을 Pasting이라고 합니다 [[B1999]](#b1999).
- 샘플을 복원 추출하는 방법을 배깅(Bagging)이라고 합니다 [[B1996]](#b1996).
- 데이터셋의 무작위 부분 집합을 특성의 무작위 부분 집합으로 추출하는 방법을 Random Subspaces라고 합니다 [[H1998]](#h1998).
- 마지막으로, 샘플과 특성 모두의 부분 집합에서 베이스 추정기를 만드는 방법을 Random Patches라고 합니다 [[LG2012]](#lg2012).

scikit-learn에서 배깅 방법은 통합된 [`BaggingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.BaggingClassifier.html#sklearn.ensemble.BaggingClassifier "(sklref에서)") 메타 추정기(회귀의 경우 [`BaggingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.BaggingRegressor.html#sklearn.ensemble.BaggingRegressor "(sklref에서)"))로 제공되며, 사용자가 지정한 추정기와 함께 무작위 부분 집합을 추출하는 전략을 지정하는 매개변수를 입력으로 받습니다. 특히 `max_samples`와 `max_features`는 (샘플과 특성 측면에서) 부분 집합의 크기를 제어하고, `bootstrap`과 `bootstrap_features`는 샘플과 특성을 복원 추출할지 비복원 추출할지 제어합니다. 사용 가능한 샘플의 부분 집합을 사용할 때는 `oob_score=True`로 설정해 OOB 샘플로 일반화 정확도를 추정할 수 있습니다. 예를 들어 아래 코드는 각각 샘플의 50%와 특성의 50%로 이루어진 무작위 부분 집합으로 만든 [`KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)") 추정기의 배깅 앙상블을 인스턴스화하는 방법을 보여 줍니다.

```python
>>> from sklearn.ensemble import BaggingClassifier
>>> from sklearn.neighbors import KNeighborsClassifier
>>> bagging = BaggingClassifier(KNeighborsClassifier(),
...                             max_samples=0.5, max_features=0.5)
```

예제

- [Single estimator versus bagging: bias-variance decomposition](https://scikit-learn.org/stable/auto_examples/ensemble/plot_bias_variance.html#sphx-glr-auto-examples-ensemble-plot-bias-variance-py "(sklref에서)")

참고 문헌

[[B1999](#id19)]

L. Breiman, “Pasting small votes for classification in large
databases and on-line”, Machine Learning, 36(1), 85-103, 1999.

[[B1996](#id20)]

L. Breiman, “Bagging predictors”, Machine Learning, 24(2),
123-140, 1996.

[[H1998](#id21)]

T. Ho, “The random subspace method for constructing decision
forests”, Pattern Analysis and Machine Intelligence, 20(8), 832-844, 1998.

[[LG2012](#id22)]

G. Louppe and P. Geurts, “Ensembles on Random Patches”,
Machine Learning and Knowledge Discovery in Databases, 346-361, 2012.

## 1.11.4. 투표 분류기

[`VotingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html#sklearn.ensemble.VotingClassifier "(sklref에서)")의 기본 발상은 개념적으로 서로 다른 머신러닝 분류기를 결합하고, 다수결 또는 예측 확률의 평균(소프트 투표)을 사용해 클래스 레이블을 예측하는 것입니다. 이런 분류기는 성능이 비슷하게 좋은 모델들의 개별적인 약점을 상쇄하는 데 유용할 수 있습니다.

### 1.11.4.1. 다수 클래스 레이블(다수결/하드 투표)

다수결 투표에서 특정 샘플의 예측 클래스 레이블은 각 개별 분류기가 예측한 클래스 레이블 가운데 다수(최빈값)를 나타내는 클래스 레이블입니다.

예를 들어 주어진 샘플에 대한 예측이 다음과 같으면

- 분류기 1 -> 클래스 1
- 분류기 2 -> 클래스 1
- 분류기 3 -> 클래스 2

(`voting='hard'`인) VotingClassifier는 다수 클래스 레이블에 따라 이 샘플을 “클래스 1”로 분류합니다.

동점인 경우 [`VotingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html#sklearn.ensemble.VotingClassifier "(sklref에서)")는 오름차순 정렬 순서에 따라 클래스를 선택합니다. 예를 들어 다음 시나리오에서는

- 분류기 1 -> 클래스 2
- 분류기 2 -> 클래스 1

클래스 레이블 1이 샘플에 할당됩니다.

### 1.11.4.2. 사용법

다음 예는 다수결 규칙 분류기를 학습시키는 방법을 보여 줍니다:

```python
>>> from sklearn import datasets
>>> from sklearn.model_selection import cross_val_score
>>> from sklearn.linear_model import LogisticRegression
>>> from sklearn.naive_bayes import GaussianNB
>>> from sklearn.ensemble import RandomForestClassifier
>>> from sklearn.ensemble import VotingClassifier

>>> iris = datasets.load_iris()
>>> X, y = iris.data[:, 1:3], iris.target

>>> clf1 = LogisticRegression()
>>> clf2 = RandomForestClassifier(n_estimators=50, random_state=1)
>>> clf3 = GaussianNB()

>>> eclf = VotingClassifier(
...     estimators=[('lr', clf1), ('rf', clf2), ('gnb', clf3)],
...     voting='hard')

>>> for clf, label in zip([clf1, clf2, clf3, eclf], ['Logistic Regression', 'Random Forest', 'naive Bayes', 'Ensemble']):
...     scores = cross_val_score(clf, X, y, scoring='accuracy', cv=5)
...     print("Accuracy: %0.2f (+/- %0.2f) [%s]" % (scores.mean(), scores.std(), label))
Accuracy: 0.95 (+/- 0.04) [Logistic Regression]
Accuracy: 0.94 (+/- 0.04) [Random Forest]
Accuracy: 0.91 (+/- 0.04) [naive Bayes]
Accuracy: 0.95 (+/- 0.04) [Ensemble]
```

### 1.11.4.3. 가중 평균 확률(소프트 투표)

다수결 투표(하드 투표)와 달리 소프트 투표는 예측 확률의 합의 argmax를 클래스 레이블로 반환합니다.

`weights` 매개변수로 각 분류기에 특정 가중치를 할당할 수 있습니다. 가중치를 제공하면 각 분류기의 예측 클래스 확률을 모아 분류기 가중치를 곱한 다음 평균합니다. 그런 다음 평균 확률이 가장 높은 클래스 레이블에서 최종 클래스 레이블을 얻습니다.

간단한 예로 설명하기 위해, 분류기가 3개이고 클래스가 3개인 분류 문제에서 모든 분류기에 같은 가중치 w1=1, w2=1, w3=1을 할당한다고 가정해 보겠습니다.

그러면 한 샘플의 가중 평균 확률은 다음과 같이 계산됩니다.

| 분류기 | 클래스 1 | 클래스 2 | 클래스 3 |
| --- | --- | --- | --- |
| 분류기 1 | w1 * 0.2 | w1 * 0.5 | w1 * 0.3 |
| 분류기 2 | w2 * 0.6 | w2 * 0.3 | w2 * 0.1 |
| 분류기 3 | w3 * 0.3 | w3 * 0.4 | w3 * 0.3 |
| 가중 평균 | 0.37 | 0.4 | 0.23 |

여기서는 평균 예측 확률이 가장 높은 2가 예측 클래스 레이블입니다. 예측 확률의 가중 평균에서 예측 클래스 레이블을 얻는 방법은 [Visualizing the probabilistic predictions of a VotingClassifier](https://scikit-learn.org/stable/auto_examples/ensemble/plot_voting_decision_regions.html#sphx-glr-auto-examples-ensemble-plot-voting-decision-regions-py "(sklref에서)") 예제를 참고하세요.

다음 그림은 세 선형 모델에 가중치를 주어 소프트 [`VotingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html#sklearn.ensemble.VotingClassifier "(sklref에서)")를 훈련할 때 결정 영역이 어떻게 달라질 수 있는지 보여 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_voting_decision_regions_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_voting_decision_regions_002.png.webp)](https://scikit-learn.org/stable/auto_examples/ensemble/plot_voting_decision_regions.html)

### 1.11.4.4. 사용법

예측된 클래스 확률에 기반해 클래스 레이블을 예측하려면 다음과 같이 합니다(VotingClassifier의 scikit-learn 추정기가 `predict_proba` 메서드를 지원해야 합니다):

```python
>>> eclf = VotingClassifier(
...     estimators=[('lr', clf1), ('rf', clf2), ('gnb', clf3)],
...     voting='soft'
... )
```

필요하면 개별 분류기에 가중치를 제공할 수 있습니다:

```python
>>> eclf = VotingClassifier(
...     estimators=[('lr', clf1), ('rf', clf2), ('gnb', clf3)],
...     voting='soft', weights=[2,5,1]
... )
```

[`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")와 함께 [`VotingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html#sklearn.ensemble.VotingClassifier "(sklref에서)") 사용하기

개별 추정기의 하이퍼파라미터를 조정하기 위해 [`VotingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html#sklearn.ensemble.VotingClassifier "(sklref에서)")를 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")와 함께 사용할 수도 있습니다:

```python
>>> from sklearn.model_selection import GridSearchCV
>>> clf1 = LogisticRegression()
>>> clf2 = RandomForestClassifier(random_state=1)
>>> clf3 = GaussianNB()
>>> eclf = VotingClassifier(
...     estimators=[('lr', clf1), ('rf', clf2), ('gnb', clf3)],
...     voting='soft'
... )

>>> params = {'lr__alpha': [1.0, 1e-2], 'rf__n_estimators': [20, 200]}

>>> grid = GridSearchCV(estimator=eclf, param_grid=params, cv=5)
>>> grid = grid.fit(iris.data, iris.target)
```

## 1.11.5. 투표 회귀기

[`VotingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingRegressor.html#sklearn.ensemble.VotingRegressor "(sklref에서)")의 기본 발상은 개념적으로 서로 다른 머신러닝 회귀기를 결합하고 예측값의 평균을 반환하는 것입니다. 이런 회귀기는 성능이 비슷하게 좋은 모델들의 개별적인 약점을 상쇄하는 데 유용할 수 있습니다.

### 1.11.5.1. 사용법

다음 예는 VotingRegressor를 학습시키는 방법을 보여 줍니다:

```python
>>> from sklearn.datasets import load_diabetes
>>> from sklearn.ensemble import GradientBoostingRegressor
>>> from sklearn.ensemble import RandomForestRegressor
>>> from sklearn.linear_model import LinearRegression
>>> from sklearn.ensemble import VotingRegressor

>>> # Loading some example data
>>> X, y = load_diabetes(return_X_y=True)

>>> # Training classifiers
>>> reg1 = GradientBoostingRegressor(random_state=1)
>>> reg2 = RandomForestRegressor(random_state=1)
>>> reg3 = LinearRegression()
>>> ereg = VotingRegressor(estimators=[('gb', reg1), ('rf', reg2), ('lr', reg3)])
>>> ereg = ereg.fit(X, y)
```

[![../../../../scikit-learn/_images/sphx_glr_plot_voting_regressor_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_voting_regressor_001.png.webp)](https://scikit-learn.org/stable/auto_examples/ensemble/plot_voting_regressor.html)

예제

- [Plot individual and voting regression predictions](https://scikit-learn.org/stable/auto_examples/ensemble/plot_voting_regressor.html#sphx-glr-auto-examples-ensemble-plot-voting-regressor-py "(sklref에서)")

## 1.11.6. 스택 일반화

스택 일반화는 추정기의 편향을 줄이기 위해 추정기를 결합하는 방법입니다 [[W1992]](#w1992) [[HTF]](#htf). 더 정확히 말하면, 각 개별 추정기의 예측을 쌓아 최종 추정기의 입력으로 사용해 예측을 계산합니다. 이 최종 추정기는 교차 검증을 통해 훈련됩니다.

[`StackingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html#sklearn.ensemble.StackingClassifier "(sklref에서)")와 [`StackingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingRegressor.html#sklearn.ensemble.StackingRegressor "(sklref에서)")는 분류 문제와 회귀 문제에 적용할 수 있는 이런 전략을 제공합니다.

`estimators` 매개변수는 입력 데이터에 대해 병렬로 쌓이는 추정기의 목록에 해당합니다. 이름과 추정기의 목록으로 지정해야 합니다:

```python
>>> from sklearn.linear_model import RidgeCV, LassoCV
>>> from sklearn.neighbors import KNeighborsRegressor
>>> estimators = [('ridge', RidgeCV()),
...               ('lasso', LassoCV(random_state=42)),
...               ('knr', KNeighborsRegressor(n_neighbors=20,
...                                           metric='euclidean'))]
```

`final_estimator`는 `estimators`의 예측을 입력으로 사용합니다. [`StackingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html#sklearn.ensemble.StackingClassifier "(sklref에서)")나 [`StackingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingRegressor.html#sklearn.ensemble.StackingRegressor "(sklref에서)")를 사용할 때 각각 분류기 또는 회귀기여야 합니다:

```python
>>> from sklearn.ensemble import GradientBoostingRegressor
>>> from sklearn.ensemble import StackingRegressor
>>> final_estimator = GradientBoostingRegressor(
...     n_estimators=25, subsample=0.5, min_samples_leaf=25, max_features=1,
...     random_state=42)
>>> reg = StackingRegressor(
...     estimators=estimators,
...     final_estimator=final_estimator)
```

`estimators`와 `final_estimator`를 훈련하려면 훈련 데이터로 `fit` 메서드를 호출해야 합니다:

```python
>>> from sklearn.datasets import load_diabetes
>>> X, y = load_diabetes(return_X_y=True)
>>> from sklearn.model_selection import train_test_split
>>> X_train, X_test, y_train, y_test = train_test_split(X, y,
...                                                     random_state=42)
>>> reg.fit(X_train, y_train)
StackingRegressor(...)
```

훈련하는 동안 `estimators`는 전체 훈련 데이터 `X_train`에 학습됩니다. 이들은 `predict`나 `predict_proba`를 호출할 때 사용됩니다. 일반화하고 과대적합을 피하기 위해, `final_estimator`는 내부적으로 [`sklearn.model_selection.cross_val_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html#sklearn.model_selection.cross_val_predict "(sklref에서)")를 사용해 얻은 외부 샘플로 훈련됩니다.

[`StackingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html#sklearn.ensemble.StackingClassifier "(sklref에서)")의 경우 `estimators`의 출력은 `stack_method` 매개변수로 제어되며 각 추정기가 이를 호출합니다. 이 매개변수는 추정기 메서드 이름인 문자열이거나 `'auto'`입니다. `'auto'`는 사용 가능 여부에 따라 사용할 수 있는 메서드를 자동으로 식별하며, 선호 순서인 `predict_proba`, `decision_function`, `predict` 순으로 확인합니다.

[`StackingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingRegressor.html#sklearn.ensemble.StackingRegressor "(sklref에서)")와 [`StackingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html#sklearn.ensemble.StackingClassifier "(sklref에서)")는 다른 회귀기나 분류기와 똑같이 사용할 수 있으며, `predict`, `predict_proba`, `decision_function` 메서드를 제공합니다. 예를 들면 다음과 같습니다:

```python
>>> y_pred = reg.predict(X_test)
>>> from sklearn.metrics import r2_score
>>> print('R2 score: {:.2f}'.format(r2_score(y_test, y_pred)))
R2 score: 0.53
```

`transform` 메서드를 사용해 쌓은 `estimators`의 출력을 얻을 수도 있습니다:

```python
>>> reg.transform(X_test[:5])
array([[142, 138, 146],
       [179, 182, 151],
       [139, 132, 158],
       [286, 292, 225],
       [126, 124, 164]])
```

실제로 스태킹 예측기는 기본 층의 가장 좋은 예측기만큼 잘 예측하며, 이 예측기들의 서로 다른 강점을 결합해 때로는 그보다 성능이 더 좋습니다. 하지만 스태킹 예측기를 훈련하는 데는 계산 비용이 많이 듭니다.

참고

[`StackingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html#sklearn.ensemble.StackingClassifier "(sklref에서)")의 경우 `stack_method_='predict_proba'`를 사용할 때 문제가 이진 분류 문제이면 첫 번째 열이 제거됩니다. 각 추정기가 예측한 두 확률 열이 완전히 공선적이기 때문입니다.

참고

`final_estimator`에 [`StackingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html#sklearn.ensemble.StackingClassifier "(sklref에서)")나 [`StackingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingRegressor.html#sklearn.ensemble.StackingRegressor "(sklref에서)")를 할당해 여러 층의 스태킹을 만들 수 있습니다:

```python
>>> final_layer_rfr = RandomForestRegressor(
...     n_estimators=10, max_features=1, max_leaf_nodes=5,random_state=42)
>>> final_layer_gbr = GradientBoostingRegressor(
...     n_estimators=10, max_features=1, max_leaf_nodes=5,random_state=42)
>>> final_layer = StackingRegressor(
...     estimators=[('rf', final_layer_rfr),
...                 ('gbrt', final_layer_gbr)],
...     final_estimator=RidgeCV()
...     )
>>> multi_layer_regressor = StackingRegressor(
...     estimators=[('ridge', RidgeCV()),
...                 ('lasso', LassoCV(random_state=42)),
...                 ('knr', KNeighborsRegressor(n_neighbors=20,
...                                             metric='euclidean'))],
...     final_estimator=final_layer
... )
>>> multi_layer_regressor.fit(X_train, y_train)
StackingRegressor(...)
>>> print('R2 score: {:.2f}'
...       .format(multi_layer_regressor.score(X_test, y_test)))
R2 score: 0.53
```

예제

- [Combine predictors using stacking](https://scikit-learn.org/stable/auto_examples/ensemble/plot_stack_predictors.html#sphx-glr-auto-examples-ensemble-plot-stack-predictors-py "(sklref에서)")

참고 문헌

[[W1992](#id28)]

Wolpert, David H. “Stacked generalization.” Neural networks 5.2
(1992): 241-259.

## 1.11.7. AdaBoost

[`sklearn.ensemble`](https://scikit-learn.org/stable/api/sklearn.ensemble.html#module-sklearn.ensemble "(sklref에서)") 모듈에는 1995년에 Freund와 Schapire가 도입한 [[FS1995]](#fs1995) 널리 쓰이는 부스팅 알고리즘 AdaBoost가 포함되어 있습니다.

AdaBoost의 핵심 원리는 반복적으로 수정한 버전의 데이터에 약한 학습기(즉 작은 결정 트리처럼 무작위 추측보다 약간만 나은 모델)의 시퀀스를 학습시키는 것입니다. 그런 다음 모든 학습기의 예측을 가중 다수결(또는 가중 합)로 결합해 최종 예측을 만듭니다. 이른바 부스팅 반복마다 이루어지는 데이터 수정은 각 훈련 샘플에 가중치 \(w_1\), \(w_2\), …, \(w_N\)을 적용하는 것입니다. 처음에는 이 가중치를 모두 \(w_i = 1/N\)으로 설정하므로 첫 번째 단계는 단순히 원래 데이터로 약한 학습기를 훈련합니다. 이어지는 각 반복에서는 샘플 가중치를 개별적으로 수정하고, 다시 가중치를 부여한 데이터에 학습 알고리즘을 다시 적용합니다. 주어진 단계에서, 이전 단계에서 유도한 부스팅 모델이 잘못 예측한 훈련 예제는 가중치가 커지고, 올바르게 예측한 예제는 가중치가 작아집니다. 반복이 진행될수록 예측하기 어려운 예제의 영향력이 점점 커집니다. 따라서 이후의 각 약한 학습기는 시퀀스의 이전 학습기들이 놓친 예제에 집중하게 됩니다 [[HTF]](#htf).

[![../../../../scikit-learn/_images/sphx_glr_plot_adaboost_multiclass_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_adaboost_multiclass_001.png.webp)](https://scikit-learn.org/stable/auto_examples/ensemble/plot_adaboost_multiclass.html)

AdaBoost는 분류 문제와 회귀 문제 모두에 사용할 수 있습니다.

- 다중 클래스 분류에는 [`AdaBoostClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.AdaBoostClassifier.html#sklearn.ensemble.AdaBoostClassifier "(sklref에서)")가 AdaBoost.SAMME [[ZZRH2009]](#zzrh2009)를 구현합니다.
- 회귀에는 [`AdaBoostRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.AdaBoostRegressor.html#sklearn.ensemble.AdaBoostRegressor "(sklref에서)")가 AdaBoost.R2 [[D1997]](#d1997)를 구현합니다.

### 1.11.7.1. 사용법

다음 예는 약한 학습기 100개로 AdaBoost 분류기를 학습시키는 방법을 보여 줍니다:

```python
>>> from sklearn.model_selection import cross_val_score
>>> from sklearn.datasets import load_iris
>>> from sklearn.ensemble import AdaBoostClassifier

>>> X, y = load_iris(return_X_y=True)
>>> clf = AdaBoostClassifier(n_estimators=100)
>>> scores = cross_val_score(clf, X, y, cv=5)
>>> scores.mean()
np.float64(0.95)
```

약한 학습기의 수는 `n_estimators` 매개변수로 제어합니다. `learning_rate` 매개변수는 최종 결합에서 약한 학습기의 기여도를 제어합니다. 기본적으로 약한 학습기는 결정 그루터기입니다. `estimator` 매개변수로 다른 약한 학습기를 지정할 수 있습니다. 좋은 결과를 얻기 위해 조정할 주요 매개변수는 `n_estimators`와 베이스 추정기의 복잡도(예: 깊이 `max_depth`나 분할을 고려하는 데 필요한 최소 샘플 수 `min_samples_split`)입니다.

예제

- [Multi-class AdaBoosted Decision Trees](https://scikit-learn.org/stable/auto_examples/ensemble/plot_adaboost_multiclass.html#sphx-glr-auto-examples-ensemble-plot-adaboost-multiclass-py "(sklref에서)")는 다중 클래스 문제에서 AdaBoost의 성능을 보여 줍니다.
- [Two-class AdaBoost](https://scikit-learn.org/stable/auto_examples/ensemble/plot_adaboost_twoclass.html#sphx-glr-auto-examples-ensemble-plot-adaboost-twoclass-py "(sklref에서)")는 AdaBoost-SAMME를 사용해 선형으로 분리할 수 없는 2클래스 문제의 결정 경계와 결정 함수 값을 보여 줍니다.
- [Decision Tree Regression with AdaBoost](https://scikit-learn.org/stable/auto_examples/ensemble/plot_adaboost_regression.html#sphx-glr-auto-examples-ensemble-plot-adaboost-regression-py "(sklref에서)")는 AdaBoost.R2 알고리즘을 사용한 회귀를 보여 줍니다.

참고 문헌

[[FS1995](#id31)]

Y. Freund, and R. Schapire, “A Decision-Theoretic Generalization of
On-Line Learning and an Application to Boosting”, 1997.

[[ZZRH2009](#id33)]

10. Zhu, H. Zou, S. Rosset, T. Hastie. “Multi-class AdaBoost”, 2009.

[[D1997](#id34)]

8. Drucker. “Improving Regressors using Boosting Techniques”, 1997.

[HTF]
([1](#id13),[2](#id29),[3](#id32))

T. Hastie, R. Tibshirani and J. Friedman, “Elements of Statistical Learning
Ed. 2”, Springer, 2009.
