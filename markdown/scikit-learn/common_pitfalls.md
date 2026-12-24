<!-- 원문: https://scikit-learn.org/stable/common_pitfalls.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 12. 흔한 함정과 권장 관행

이 장의 목적은 scikit-learn을 사용할 때 발생하는 몇 가지 흔한 함정과 안티패턴을 보여 주는 것입니다. 하지 **말아야** 할 것의 예와 그에 해당하는 올바른 예를 함께 제공합니다.

## 12.1. 일관되지 않은 전처리

scikit-learn은 특성 표현을 정제하거나([데이터 전처리](modules/preprocessing.md#preprocessing) 참고), 축소하거나([비지도 차원 축소](modules/unsupervised_reduction.md#data-reduction) 참고), 확장하거나([커널 근사](modules/kernel_approximation.md#kernel-approximation) 참고), 생성할([특성 추출](modules/feature_extraction.md#feature-extraction) 참고) 수 있는 [데이터셋 변환](data_transforms.md#data-transforms) 라이브러리를 제공합니다. 모델을 훈련할 때 이런 데이터 변환을 사용하면 테스트 데이터든 프로덕션 시스템의 데이터든 이후의 데이터셋에도 사용해야 합니다. 그렇지 않으면 특성 공간이 바뀌어 모델이 효과적으로 동작할 수 없습니다.

다음 예를 위해 특성이 하나인 합성 데이터셋을 만들어 봅시다:

```python
>>> from sklearn.datasets import make_regression
>>> from sklearn.model_selection import train_test_split

>>> random_state = 42
>>> X, y = make_regression(random_state=random_state, n_features=1, noise=1)
>>> X_train, X_test, y_train, y_test = train_test_split(
...     X, y, test_size=0.4, random_state=random_state)
```

**잘못된 예**

훈련 데이터셋은 스케일링했지만 테스트 데이터셋은 스케일링하지 않았으므로, 테스트 데이터셋에서 모델 성능이 예상보다 나쁩니다:

```python
>>> from sklearn.metrics import mean_squared_error
>>> from sklearn.linear_model import LinearRegression
>>> from sklearn.preprocessing import StandardScaler

>>> scaler = StandardScaler()
>>> X_train_transformed = scaler.fit_transform(X_train)
>>> model = LinearRegression().fit(X_train_transformed, y_train)
>>> mean_squared_error(y_test, model.predict(X_test))
62.80...
```

**올바른 예**

변환되지 않은 `X_test`를 `predict`에 전달하는 대신, 훈련 데이터를 변환한 것과 같은 방식으로 테스트 데이터를 변환해야 합니다:

```python
>>> X_test_transformed = scaler.transform(X_test)
>>> mean_squared_error(y_test, model.predict(X_test_transformed))
0.90...
```

또는 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")을 사용하는 것을 권장합니다. 이렇게 하면 변환과 추정기를 연결하기가 더 쉽고 변환을 잊을 가능성이 줄어듭니다:

```python
>>> from sklearn.pipeline import make_pipeline

>>> model = make_pipeline(StandardScaler(), LinearRegression())
>>> model.fit(X_train, y_train)
Pipeline(steps=[('standardscaler', StandardScaler()),
                ('linearregression', LinearRegression())])
>>> mean_squared_error(y_test, model.predict(X_test))
0.90...
```

파이프라인은 또 다른 흔한 함정인 테스트 데이터가 훈련 데이터로 누출되는 것을 피하는 데도 도움이 됩니다.

## 12.2. 데이터 누출

데이터 누출은 예측 시점에 사용할 수 없는 정보를 모델을 만들 때 사용하면 발생합니다. 그 결과 예를 들어 [교차 검증](modules/cross_validation.md#cross-validation)에서 성능 추정값이 지나치게 낙관적이 되며, 따라서 프로덕션처럼 실제로 새로운 데이터에 모델을 사용할 때 성능이 더 나빠집니다.

흔한 원인은 테스트 데이터 부분집합과 훈련 데이터 부분집합을 분리해 두지 않는 것입니다. 테스트 데이터는 모델에 관한 선택을 하는 데 절대 사용해서는 안 됩니다. **일반적인 규칙은 테스트 데이터에 대해** `fit`**을 절대 호출하지 않는 것입니다**. 당연하게 들릴 수 있지만, 예를 들어 특정 전처리 단계를 적용할 때처럼 어떤 경우에는 놓치기 쉽습니다.

훈련 데이터 부분집합과 테스트 데이터 부분집합 모두 (이전 절에서 설명한 대로) 같은 전처리 변환을 받아야 하지만, 이런 변환은 훈련 데이터에서만 학습하는 것이 중요합니다. 예를 들어 평균값으로 나누는 정규화 단계가 있으면, 그 평균은 전체 데이터의 평균이 **아니라** 훈련 부분집합의 평균이어야 합니다. 테스트 부분집합이 평균 계산에 포함되면 테스트 부분집합의 정보가 모델에 영향을 주게 됩니다.

### 12.2.1. 데이터 누출을 피하는 방법

다음은 데이터 누출을 피하기 위한 몇 가지 팁입니다.

- 항상 데이터를 훈련 부분집합과 테스트 부분집합으로 먼저 분할하세요. 특히 모든 전처리 단계 전에 분할하세요.
- `fit` 메서드와 `fit_transform` 메서드를 사용할 때 테스트 데이터를 절대 포함하지 마세요. 예를 들어 `fit(X)`처럼 모든 데이터를 사용하면 지나치게 낙관적인 점수가 나올 수 있습니다.

  반대로 `transform` 메서드는 훈련 부분집합과 테스트 부분집합 모두에 사용해야 합니다. 같은 전처리를 모든 데이터에 적용해야 하기 때문입니다. 이는 훈련 부분집합에 `fit_transform`을, 테스트 부분집합에 `transform`을 사용해 달성할 수 있습니다.
- scikit-learn의 [파이프라인](modules/compose.md#pipeline)은 적절한 메서드가 올바른 데이터 부분집합에 수행되도록 보장하므로 데이터 누출을 방지하는 훌륭한 방법입니다. 파이프라인은 교차 검증 함수와 하이퍼파라미터 튜닝 함수에서 사용하기에 이상적입니다.

아래에서는 전처리 중 데이터 누출의 예를 자세히 설명합니다.

### 12.2.2. 전처리 중 데이터 누출

참고

여기서는 특성 선택 단계로 데이터 누출을 보여 줍니다. 하지만 이 누출 위험은 [`StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)"), [`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)"), [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")를 포함해(이에 국한되지 않음) scikit-learn의 거의 모든 변환과 관련이 있습니다.

scikit-learn에서는 여러 [특성 선택](modules/feature_selection.md#feature-selection) 함수를 사용할 수 있습니다. 이 함수들은 관련 없는 특성, 중복된 특성, 잡음이 있는 특성을 제거하는 데 도움이 되며 모델 구축 시간과 성능도 개선할 수 있습니다. 다른 유형의 전처리와 마찬가지로 특성 선택은 훈련 데이터**만** 사용해야 합니다. 특성 선택에 테스트 데이터를 포함하면 모델이 낙관적으로 편향됩니다.

이를 보여 주기 위해 무작위로 생성된 특성이 10,000개인 이진 분류 문제를 만듭니다:

```python
>>> import numpy as np
>>> n_samples, n_features, n_classes = 200, 10000, 2
>>> rng = np.random.RandomState(42)
>>> X = rng.standard_normal((n_samples, n_features))
>>> y = rng.choice(n_classes, n_samples)
```

**잘못된 예**

모든 데이터를 사용해 특성 선택을 수행하면 타깃이 완전히 무작위인데도 우연 수준보다 훨씬 높은 정확도 점수가 나옵니다. 이 무작위성은 `X`와 `y`가 독립임을 의미하므로 정확도는 약 0.5일 것으로 예상됩니다. 하지만 특성 선택 단계가 테스트 데이터를 ‘보기’ 때문에 모델은 불공정한 이점을 갖습니다. 아래의 잘못된 예에서는 먼저 모든 데이터를 특성 선택에 사용한 다음, 모델 학습을 위해 데이터를 훈련 부분집합과 테스트 부분집합으로 분할합니다. 결과적으로 예상보다 훨씬 높은 정확도 점수가 나옵니다:

```python
>>> from sklearn.model_selection import train_test_split
>>> from sklearn.feature_selection import SelectKBest
>>> from sklearn.ensemble import HistGradientBoostingClassifier
>>> from sklearn.metrics import accuracy_score

>>> # Incorrect preprocessing: the entire data is transformed
>>> X_selected = SelectKBest(k=25).fit_transform(X, y)

>>> X_train, X_test, y_train, y_test = train_test_split(
...     X_selected, y, random_state=42)
>>> gbc = HistGradientBoostingClassifier(random_state=1)
>>> gbc.fit(X_train, y_train)
HistGradientBoostingClassifier(random_state=1)

>>> y_pred = gbc.predict(X_test)
>>> accuracy_score(y_test, y_pred)
0.76
```

**올바른 예**

데이터 누출을 방지하려면 데이터를 **먼저** 훈련 부분집합과 테스트 부분집합으로 분할하는 것이 좋은 관행입니다. 그러면 훈련 데이터셋만 사용해 특성 선택을 할 수 있습니다. `fit`이나 `fit_transform`을 사용할 때마다 훈련 데이터셋만 사용한다는 점에 주목하세요. 이제 점수는 이 데이터에서 예상하는 대로 우연 수준에 가깝습니다:

```python
>>> X_train, X_test, y_train, y_test = train_test_split(
...     X, y, random_state=42)
>>> select = SelectKBest(k=25)
>>> X_train_selected = select.fit_transform(X_train, y_train)

>>> gbc = HistGradientBoostingClassifier(random_state=1)
>>> gbc.fit(X_train_selected, y_train)
HistGradientBoostingClassifier(random_state=1)

>>> X_test_selected = select.transform(X_test)
>>> y_pred = gbc.predict(X_test_selected)
>>> accuracy_score(y_test, y_pred)
0.5
```

여기서도 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")을 사용해 특성 선택 추정기와 모델 추정기를 연결하는 것을 권장합니다. 파이프라인은 `fit`을 수행할 때 훈련 데이터만 사용하고 테스트 데이터는 정확도 점수를 계산하는 데만 사용하도록 보장합니다:

```python
>>> from sklearn.pipeline import make_pipeline
>>> X_train, X_test, y_train, y_test = train_test_split(
...     X, y, random_state=42)
>>> pipeline = make_pipeline(SelectKBest(k=25),
...                          HistGradientBoostingClassifier(random_state=1))
>>> pipeline.fit(X_train, y_train)
Pipeline(steps=[('selectkbest', SelectKBest(k=25)),
                ('histgradientboostingclassifier',
                 HistGradientBoostingClassifier(random_state=1))])

>>> y_pred = pipeline.predict(X_test)
>>> accuracy_score(y_test, y_pred)
0.5
```

파이프라인을 [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)") 같은 교차 검증 함수에 입력할 수도 있습니다. 여기서도 파이프라인은 학습과 예측 중에 올바른 데이터 부분집합과 추정기 메서드를 사용하도록 보장합니다:

```python
>>> from sklearn.model_selection import cross_val_score
>>> scores = cross_val_score(pipeline, X, y)
>>> print(f"Mean accuracy: {scores.mean():.2f}+/-{scores.std():.2f}")
Mean accuracy: 0.43+/-0.05
```

## 12.3. 무작위성 제어하기

일부 scikit-learn 객체는 본질적으로 무작위입니다. 이런 객체는 보통 추정기(예: [`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)"))와 교차 검증 분할기(예: [`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)"))입니다. 이 객체들의 무작위성은 [용어집](glossary.md#term-random_state)에서 설명하는 대로 `random_state` 매개변수로 제어합니다. 이 절에서는 용어집 항목을 확장해 이 미묘한 매개변수와 관련된 좋은 관행과 흔한 함정을 설명합니다.

참고

권장 사항 요약

교차 검증(CV) 결과의 강건성을 최대로 하려면 추정기를 만들 때 `RandomState` 인스턴스를 전달하거나 `random_state`를 `None`으로 두세요. CV 분할기에는 정수를 전달하는 것이 보통 가장 안전한 선택지이며 바람직합니다. 분할기에 `RandomState` 인스턴스를 전달하는 것은 매우 특정한 용도를 위해 때로 유용할 수 있습니다. 추정기와 분할기 모두에서 정수를 전달하는 것과 인스턴스(또는 `None`)를 전달하는 것은, 특히 CV 절차에서 미묘하지만 중요한 차이로 이어집니다. 이 차이는 결과를 보고할 때 이해하는 것이 중요합니다.

여러 실행에 걸쳐 재현 가능한 결과를 얻으려면 `random_state=None`을 사용하는 곳을 모두 제거하세요.

### 12.3.1. `None` 또는 `RandomState` 인스턴스의 사용과 `fit` 및 `split`의 반복 호출

`random_state` 매개변수는 다음 규칙에 따라 [fit](glossary.md#term-fit)(추정기의 경우)이나 [split](glossary.md#term-split)(CV 분할기의 경우)을 여러 번 호출할 때 같은 결과가 나올지를 결정합니다.

- 정수를 전달하면 `fit`이나 `split`을 여러 번 호출해도 항상 같은 결과가 나옵니다.
- `None`이나 `RandomState` 인스턴스를 전달하면 `fit`과 `split`은 호출할 때마다 다른 결과를 내며, 연속된 호출은 모든 엔트로피 원천을 탐색합니다. `None`은 모든 `random_state` 매개변수의 기본값입니다.

여기서는 추정기와 CV 분할기 모두에 대해 이 규칙을 보여 줍니다.

참고

`random_state=None`을 전달하는 것은 `numpy`의 전역 `RandomState` 인스턴스를 전달하는 것(`random_state=np.random.mtrand._rand`)과 동등하므로, 여기서는 `None`을 명시적으로 언급하지 않습니다. 인스턴스에 적용되는 모든 것은 `None`을 사용할 때도 적용됩니다.

#### 12.3.1.1. 추정기

인스턴스를 전달하면 같은 데이터와 같은 하이퍼파라미터로 추정기를 학습시키더라도 `fit`을 여러 번 호출할 때 같은 결과가 나오지 않습니다:

```python
>>> from sklearn.linear_model import SGDClassifier
>>> from sklearn.datasets import make_classification
>>> import numpy as np

>>> rng = np.random.RandomState(0)
>>> X, y = make_classification(n_features=5, random_state=rng)
>>> sgd = SGDClassifier(random_state=rng)

>>> sgd.fit(X, y).coef_
array([[ 8.85418642,  4.79084103, -3.13077794,  8.11915045, -0.56479934]])

>>> sgd.fit(X, y).coef_
array([[ 6.70814003,  5.25291366, -7.55212743,  5.18197458,  1.37845099]])
```

위의 코드 조각에서 `sgd.fit`을 반복해서 호출하면 데이터가 같아도 서로 다른 모델이 만들어진 것을 볼 수 있습니다. 이는 `fit`을 호출할 때 추정기의 난수 생성기(RNG)가 소비되고(즉 변경되고), 변경된 이 RNG가 이후의 `fit` 호출에 사용되기 때문입니다. 또한 `rng` 객체는 이를 사용하는 모든 객체가 공유하므로, 그 결과 이 객체들은 어느 정도 상호 의존하게 됩니다. 예를 들어 나중에 복제를 논의할 때 보겠지만, 같은 `RandomState` 인스턴스를 공유하는 추정기 두 개는 서로 영향을 줍니다. 디버깅할 때 이 점을 기억하는 것이 중요합니다.

[`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")의 `random_state` 매개변수에 정수를 전달했다면 매번 같은 모델을, 따라서 같은 점수를 얻었을 것입니다. 정수를 전달하면 모든 `fit` 호출에 같은 RNG가 사용됩니다. 내부적으로는 `fit`을 호출할 때 RNG가 소비되더라도, `fit`이 시작될 때 항상 원래 상태로 재설정됩니다.

#### 12.3.1.2. CV 분할기

무작위화된 CV 분할기도 `RandomState` 인스턴스를 전달하면 비슷하게 동작합니다. `split`을 여러 번 호출하면 서로 다른 데이터 분할이 나옵니다:

```python
>>> from sklearn.model_selection import KFold
>>> import numpy as np

>>> X = y = np.arange(10)
>>> rng = np.random.RandomState(0)
>>> cv = KFold(n_splits=2, shuffle=True, random_state=rng)

>>> for train, test in cv.split(X, y):
...     print(train, test)
[0 3 5 6 7] [1 2 4 8 9]
[1 2 4 8 9] [0 3 5 6 7]

>>> for train, test in cv.split(X, y):
...     print(train, test)
[0 4 6 7 8] [1 2 3 5 9]
[1 2 3 5 9] [0 4 6 7 8]
```

`split`을 두 번째로 호출할 때부터 분할이 다른 것을 볼 수 있습니다. 다음 절에서 보겠지만, `split`을 여러 번 호출해 여러 추정기의 성능을 비교하면 예상하지 못한 결과로 이어질 수 있습니다.

### 12.3.2. 흔한 함정과 미묘한 점

`random_state` 매개변수를 지배하는 규칙은 단순해 보이지만 몇 가지 미묘한 의미를 담고 있습니다. 경우에 따라서는 잘못된 결론으로 이어질 수도 있습니다.

#### 12.3.2.1. 추정기

**서로 다른** `random_state` **타입은 서로 다른 교차 검증 절차로 이어집니다**

`random_state` 매개변수의 타입에 따라 추정기는 특히 교차 검증 절차에서 다르게 동작합니다. 다음 코드 조각을 살펴보세요:

```python
>>> from sklearn.ensemble import RandomForestClassifier
>>> from sklearn.datasets import make_classification
>>> from sklearn.model_selection import cross_val_score
>>> import numpy as np

>>> X, y = make_classification(random_state=0)

>>> rf_123 = RandomForestClassifier(random_state=123)
>>> cross_val_score(rf_123, X, y)
array([0.85, 0.95, 0.95, 0.9 , 0.9 ])

>>> rf_inst = RandomForestClassifier(random_state=np.random.RandomState(0))
>>> cross_val_score(rf_inst, X, y)
array([0.9 , 0.95, 0.95, 0.9 , 0.9 ])
```

`rf_123`과 `rf_inst`의 교차 검증 점수가 다른 것을 볼 수 있으며, 같은 `random_state` 매개변수를 전달하지 않았으므로 이는 예상대로입니다. 하지만 이 점수들의 차이는 보이는 것보다 더 미묘하며, 두 경우에 [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)")**가 수행한 교차 검증 절차는 크게 다릅니다**.

- `rf_123`에는 정수가 전달되었으므로 모든 `fit` 호출이 같은 RNG를 사용합니다. 이는 랜덤 포레스트 추정기의 모든 무작위 특징이 CV 절차의 폴드 5개 각각에서 같다는 것을 의미합니다. 특히 추정기의 (무작위로 선택된) 특성 부분집합이 모든 폴드에서 같습니다.
- `rf_inst`에는 `RandomState` 인스턴스가 전달되었으므로 각 `fit` 호출은 서로 다른 RNG에서 시작합니다. 그 결과 특성의 무작위 부분집합이 폴드마다 다릅니다.

폴드 전체에서 추정기의 RNG가 일정한 것이 본질적으로 잘못된 것은 아니지만, 보통은 추정기의 무작위성에 대해 강건한 CV 결과를 원합니다. 따라서 정수 대신 인스턴스를 전달하는 것이 바람직할 수 있습니다. 그러면 추정기의 RNG가 폴드마다 달라질 수 있기 때문입니다.

참고

여기서 [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)")는 (기본값대로) 무작위화되지 않은 CV 분할기를 사용하므로 두 추정기는 같은 분할에서 평가됩니다. 이 절은 분할의 변동성에 관한 것이 아닙니다. 또한 [`make_classification`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_classification.html#sklearn.datasets.make_classification "(sklref에서)")에 정수를 전달하는지 인스턴스를 전달하는지는 이 설명의 목적과 관련이 없습니다. 중요한 것은 [`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)") 추정기에 무엇을 전달하는지입니다.

복제

`RandomState` 인스턴스를 전달할 때의 또 다른 미묘한 부작용은 [`clone`](https://scikit-learn.org/stable/modules/generated/sklearn.base.clone.html#sklearn.base.clone "(sklref에서)")의 동작 방식입니다:

```python
>>> from sklearn import clone
>>> from sklearn.ensemble import RandomForestClassifier
>>> import numpy as np

>>> rng = np.random.RandomState(0)
>>> a = RandomForestClassifier(random_state=rng)
>>> b = clone(a)
```

`a`에 `RandomState` 인스턴스가 전달되었으므로 `a`와 `b`는 엄밀한 의미의 복제본이 아니라 통계적 의미의 복제본입니다. 같은 데이터에 `fit(X, y)`를 호출하더라도 `a`와 `b`는 여전히 서로 다른 모델이 됩니다. 게다가 `a`와 `b`는 같은 내부 RNG를 공유하므로 서로 영향을 줍니다. 둘의 RNG가 같으므로 `a.fit`을 호출하면 `b`의 RNG가 소비되고, `b.fit`을 호출하면 `a`의 RNG가 소비됩니다. 이 점은 `random_state` 매개변수를 공유하는 모든 추정기에 해당하며, 복제본에만 국한되지 않습니다.

정수를 전달했다면 `a`와 `b`는 정확한 복제본이 되고 서로 영향을 주지 않을 것입니다.

경고

[`clone`](https://scikit-learn.org/stable/modules/generated/sklearn.base.clone.html#sklearn.base.clone "(sklref에서)")은 사용자 코드에서 거의 사용되지 않지만 scikit-learn 코드베이스 전반에서 널리 호출됩니다. 특히 학습되지 않은 추정기를 받는 대부분의 메타 추정기는 내부적으로 [`clone`](https://scikit-learn.org/stable/modules/generated/sklearn.base.clone.html#sklearn.base.clone "(sklref에서)")을 호출합니다([`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)"), [`StackingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html#sklearn.ensemble.StackingClassifier "(sklref에서)"), [`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)") 등).

#### 12.3.2.2. CV 분할기

`RandomState` 인스턴스를 전달하면 CV 분할기는 `split`을 호출할 때마다 다른 분할을 냅니다. 서로 다른 추정기를 비교할 때 이는 추정기 사이의 성능 차이의 분산을 과대추정하는 결과로 이어질 수 있습니다:

```python
>>> from sklearn.naive_bayes import GaussianNB
>>> from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
>>> from sklearn.datasets import make_classification
>>> from sklearn.model_selection import KFold
>>> from sklearn.model_selection import cross_val_score
>>> import numpy as np

>>> rng = np.random.RandomState(0)
>>> X, y = make_classification(random_state=rng)
>>> cv = KFold(shuffle=True, random_state=rng)
>>> lda = LinearDiscriminantAnalysis()
>>> nb = GaussianNB()

>>> for est in (lda, nb):
...     print(cross_val_score(est, X, y, cv=cv))
[0.8  0.75 0.75 0.7  0.85]
[0.85 0.95 0.95 0.85 0.95]
```

**각 폴드에서** [`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)") 추정기와 [`GaussianNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.GaussianNB.html#sklearn.naive_bayes.GaussianNB "(sklref에서)") 추정기의 성능을 직접 비교하는 것은 실수입니다. **추정기를 평가하는 분할이 서로 다르기 때문입니다**. 실제로 [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)")는 내부적으로 같은 [`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)") 인스턴스에 `cv.split`을 호출하지만, 분할은 매번 다릅니다. 이는 예를 들어 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")와 [`RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")처럼 교차 검증으로 모델 선택을 수행하는 모든 도구에도 해당합니다. `cv.split`이 여러 번 호출되었을 것이므로 서로 다른 `search.fit` 호출 사이에서는 점수를 폴드별로 비교할 수 없습니다. 하지만 단일 `search.fit` 호출 안에서는 검색 추정기가 `cv.split`을 한 번만 호출하므로 폴드별 비교가 가능합니다.

모든 상황에서 폴드별로 비교할 수 있는 결과를 얻으려면 CV 분할기에 정수를 전달해야 합니다: `cv = KFold(shuffle=True, random_state=0)`.

참고

`RandomState` 인스턴스에서는 폴드별 비교가 바람직하지 않지만, 충분한 폴드와 데이터를 사용하는 한 평균 점수로 한 추정기가 다른 추정기보다 더 나은지 결론을 내릴 수 있을 것으로 기대할 수 있습니다.

참고

이 예에서 중요한 것은 [`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)")에 무엇이 전달되었는지입니다. [`make_classification`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_classification.html#sklearn.datasets.make_classification "(sklref에서)")에 `RandomState` 인스턴스를 전달하는지 정수를 전달하는지는 이 설명의 목적과 관련이 없습니다. 또한 [`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)")와 [`GaussianNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.GaussianNB.html#sklearn.naive_bayes.GaussianNB "(sklref에서)")는 모두 무작위화된 추정기가 아닙니다.

### 12.3.3. 일반적인 권장 사항

#### 12.3.3.1. 여러 실행에 걸쳐 재현 가능한 결과 얻기

여러 *프로그램 실행*에 걸쳐 재현 가능한(즉 일정한) 결과를 얻으려면, 기본값인 `random_state=None`을 사용하는 곳을 모두 제거해야 합니다. 권장하는 방법은 프로그램 맨 위에 `rng` 변수를 선언하고, `random_state` 매개변수를 받는 모든 객체에 전달하는 것입니다:

```python
>>> from sklearn.ensemble import RandomForestClassifier
>>> from sklearn.datasets import make_classification
>>> from sklearn.model_selection import train_test_split
>>> import numpy as np

>>> rng = np.random.RandomState(0)
>>> X, y = make_classification(random_state=rng)
>>> rf = RandomForestClassifier(random_state=rng)
>>> X_train, X_test, y_train, y_test = train_test_split(X, y,
...                                                     random_state=rng)
>>> rf.fit(X_train, y_train).score(X_test, y_test)
0.84
```

이제 이 스크립트를 몇 번 실행하든 결과가 항상 0.84라는 것이 보장됩니다. 예상대로 전역 `rng` 변수를 다른 값으로 바꾸면 결과에 영향을 줍니다.

`rng` 변수를 정수로 선언할 수도 있습니다. 하지만 다음 절에서 보겠지만 이 경우 교차 검증 결과가 덜 강건해질 수 있습니다.

참고

`np.random.seed(0)`을 호출해 전역 `numpy` 시드를 설정하는 것은 권장하지 않습니다. 이에 대한 논의는 [여기](https://stackoverflow.com/questions/5836335/consistently-create-same-random-numpy-array/5837352#comment6712034_5837352)를 참고하세요.

#### 12.3.3.2. 교차 검증 결과의 강건성

무작위화된 추정기의 성능을 교차 검증으로 평가할 때는 추정기가 새로운 데이터에 대해 정확한 예측을 낼 수 있는지 확인하고자 하지만, 추정기가 무작위 초기화에 대해 강건한지도 확인하고자 합니다. 예를 들어 [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")의 무작위 가중치 초기화가 모든 폴드에서 일관되게 좋기를 원합니다. 그렇지 않으면 그 추정기를 새로운 데이터에서 훈련할 때 운이 나빠 무작위 초기화가 나쁜 성능으로 이어질 수 있습니다. 마찬가지로 랜덤 포레스트는 각 트리가 사용할, 무작위로 선택된 특성의 집합에 대해 강건하기를 원합니다.

이런 이유로 폴드마다 추정기가 다른 RNG를 사용하게 해 교차 검증 성능을 평가하는 것이 바람직합니다. 이는 추정기를 초기화할 때 `RandomState` 인스턴스(또는 `None`)를 전달해 수행합니다.

정수를 전달하면 추정기는 각 폴드에서 같은 RNG를 사용합니다. CV로 평가했을 때 추정기의 성능이 좋으면(또는 나쁘면), 단지 그 특정 시드에서 운이 좋았기(또는 나빴기) 때문일 수도 있습니다. 인스턴스를 전달하면 더 강건한 CV 결과를 얻고, 여러 알고리즘 사이의 비교가 더 공정해집니다. 추정기의 RNG를 튜닝할 수 있는 하이퍼파라미터로 취급하려는 유혹을 제한하는 데도 도움이 됩니다.

CV 분할기에 `RandomState` 인스턴스를 전달하는지 정수를 전달하는지는 `split`을 한 번만 호출하는 한 강건성에 영향을 주지 않습니다. `split`을 여러 번 호출하면 더 이상 폴드별 비교가 가능하지 않습니다. 따라서 CV 분할기에 정수를 전달하는 것이 보통 더 안전하며 대부분의 용도를 충족합니다.
