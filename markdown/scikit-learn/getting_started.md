<!-- 원문: https://scikit-learn.org/stable/getting_started.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 시작하기

`Scikit-learn`은 지도 학습과 비지도 학습을 지원하는 오픈 소스 머신러닝 라이브러리입니다. 모델 학습, 데이터 전처리, 모델 선택, 모델 평가를 위한 다양한 도구와 그 밖의 많은 유틸리티도 제공합니다.

이 안내서의 목적은 `scikit-learn`의 주요 기능 몇 가지를 보여 주는 것입니다. 머신러닝 실무(모델 학습, 예측, 교차 검증 등)에 대한 매우 기본적인 지식이 있다고 가정합니다. `scikit-learn`을 설치하려면 [설치 안내](install.md#installation-instructions)를 참고하고, `scikit-learn` 사용에 관한 추가 안내를 보려면 [다음 단계](#next-steps) 절로 바로 이동하세요.

## 학습과 예측: 추정기의 기초

`Scikit-learn`은 [추정기](glossary.md#term-estimators)라고 부르는 수십 가지의 내장 머신러닝 알고리즘과 모델을 제공합니다. 각 추정기는 [fit](glossary.md#term-fit) 메서드를 사용해 데이터로 학습시킬 수 있습니다.

다음은 [`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")를 아주 기본적인 데이터로 학습시키는 간단한 예제입니다:

```python
>>> from sklearn.ensemble import RandomForestClassifier
>>> clf = RandomForestClassifier(random_state=0)
>>> X = [[ 1,  2,  3],  # 2 samples, 3 features
...      [11, 12, 13]]
>>> y = [0, 1]  # classes of each sample
>>> clf.fit(X, y)
RandomForestClassifier(random_state=0)
```

[fit](glossary.md#term-fit) 메서드는 일반적으로 두 가지 입력을 받습니다.

- 샘플 행렬(또는 설계 행렬) [X](glossary.md#term-X). `X`의 크기는 보통 `(n_samples, n_features)`이며, 이는 샘플이 행으로, 특성이 열로 표현된다는 뜻입니다.
- 타깃값 [y](glossary.md#term-y). 회귀 작업에서는 실수이고 분류에서는 정수(또는 다른 이산적인 값의 집합)입니다. 비지도 학습 작업에서는 `y`를 지정할 필요가 없습니다. `y`는 보통 1차원 배열이며, `i`번째 항목은 `X`의 `i`번째 샘플(행)의 타깃에 해당합니다.

`X`와 `y`는 모두 보통 numpy 배열이나 그에 상응하는 [유사 배열](glossary.md#term-array-like) 데이터 타입이어야 하지만, 일부 추정기는 희소 행렬 같은 다른 형식도 처리합니다.

추정기를 학습시키고 나면 새로운 데이터의 타깃값을 예측하는 데 사용할 수 있습니다. 추정기를 다시 훈련할 필요는 없습니다:

```python
>>> clf.predict(X)  # predict classes of the training data
array([0, 1])
>>> clf.predict([[4, 5, 6], [14, 15, 16]])  # predict classes of new data
array([0, 1])
```

사용 사례에 맞는 모델을 고르는 방법은 [알맞은 추정기 선택하기](machine_learning_map.md#ml-map)에서 확인할 수 있습니다.

## 변환기와 전처리기

머신러닝 워크플로는 여러 부분으로 구성되는 경우가 많습니다. 일반적인 파이프라인은 데이터를 변환하거나 대치하는 전처리 단계와, 타깃값을 예측하는 최종 예측기로 구성됩니다.

`scikit-learn`에서 전처리기와 변환기는 추정기 객체와 같은 API를 따릅니다(실제로 모두 같은 `BaseEstimator` 클래스를 상속합니다). 변환기 객체에는 [predict](glossary.md#term-predict) 메서드가 없고, 그 대신 새로 변환된 샘플 행렬 `X`를 출력하는 [transform](glossary.md#term-transform) 메서드가 있습니다:

```python
>>> from sklearn.preprocessing import StandardScaler
>>> X = [[0, 15],
...      [1, -10]]
>>> # scale data according to computed scaling values
>>> StandardScaler().fit(X).transform(X)
array([[-1.,  1.],
       [ 1., -1.]])
```

특성마다 서로 다른 변환을 적용하고 싶을 때가 있습니다. [ColumnTransformer](modules/compose.md#column-transformer)는 이런 사용 사례를 위해 설계되었습니다.

## 파이프라인: 전처리기와 추정기 연결하기

변환기와 추정기(예측기)는 하나의 통합 객체인 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")으로 결합할 수 있습니다. 파이프라인은 일반 추정기와 같은 API를 제공합니다. `fit`과 `predict`로 학습하고 예측에 사용할 수 있습니다. 나중에 살펴보겠지만, 파이프라인을 사용하면 데이터 누출, 즉 훈련 데이터에 테스트 데이터 일부가 노출되는 일도 막을 수 있습니다.

다음 예제에서는 [Iris 데이터셋을 불러와](datasets.md#datasets) 훈련 세트와 테스트 세트로 나누고, 테스트 데이터에 대한 파이프라인의 정확도 점수를 계산합니다:

```python
>>> from sklearn.preprocessing import StandardScaler
>>> from sklearn.linear_model import LogisticRegression
>>> from sklearn.pipeline import make_pipeline
>>> from sklearn.datasets import load_iris
>>> from sklearn.model_selection import train_test_split
>>> from sklearn.metrics import accuracy_score
...
>>> # create a pipeline object
>>> pipe = make_pipeline(
...     StandardScaler(),
...     LogisticRegression()
... )
...
>>> # load the iris dataset and split it into train and test sets
>>> X, y = load_iris(return_X_y=True)
>>> X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)
...
>>> # fit the whole pipeline
>>> pipe.fit(X_train, y_train)
Pipeline(steps=[('standardscaler', StandardScaler()),
                ('logisticregression', LogisticRegression())])
>>> # we can now use it like any other estimator
>>> accuracy_score(pipe.predict(X_test), y_test)
0.97...
```

## 모델 평가

모델을 어떤 데이터로 학습시켰다고 해서 보지 못한 데이터에서도 잘 예측하는 것은 아닙니다. 이는 직접 평가해야 합니다. 데이터셋을 훈련 세트와 테스트 세트로 나누는 [`train_test_split`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html#sklearn.model_selection.train_test_split "(sklref에서)") 도우미는 방금 살펴보았지만, `scikit-learn`은 그 밖에도 모델 평가를 위한 도구, 특히 [교차 검증](modules/cross_validation.md#cross-validation)을 위한 도구를 많이 제공합니다.

여기서는 [`cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)") 도우미를 사용해 5겹 교차 검증 절차를 수행하는 방법을 간단히 보여 줍니다. 폴드를 직접 순회하거나, 다른 데이터 분할 전략을 사용하거나, 사용자 정의 점수 함수를 사용할 수도 있습니다. 자세한 내용은 [사용자 안내서](modules/cross_validation.md#cross-validation)를 참고하세요:

```python
>>> from sklearn.datasets import make_regression
>>> from sklearn.linear_model import LinearRegression
>>> from sklearn.model_selection import cross_validate
...
>>> X, y = make_regression(n_samples=1000, random_state=0)
>>> lr = LinearRegression()
...
>>> result = cross_validate(lr, X, y)  # defaults to 5-fold CV
>>> result['test_score']  # r_squared score is high because dataset is easy
array([1., 1., 1., 1., 1.])
```

## 자동 매개변수 탐색

모든 추정기에는 조정할 수 있는 매개변수(문헌에서는 흔히 하이퍼파라미터라고 부릅니다)가 있습니다. 추정기의 일반화 성능은 몇 가지 매개변수에 결정적으로 좌우되는 경우가 많습니다. 예를 들어 [`RandomForestRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html#sklearn.ensemble.RandomForestRegressor "(sklref에서)")에는 포레스트의 트리 수를 결정하는 `n_estimators` 매개변수와 각 트리의 최대 깊이를 결정하는 `max_depth` 매개변수가 있습니다. 이런 매개변수의 정확한 값은 주어진 데이터에 따라 달라지므로, 어떤 값이어야 하는지 분명하지 않은 경우가 많습니다.

`Scikit-learn`은 (교차 검증을 통해) 가장 좋은 매개변수 조합을 자동으로 찾는 도구를 제공합니다. 다음 예제에서는 [`RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)") 객체로 랜덤 포레스트의 매개변수 공간을 무작위로 탐색합니다. 탐색이 끝나면 [`RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")는 가장 좋은 매개변수 집합으로 학습된 [`RandomForestRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html#sklearn.ensemble.RandomForestRegressor "(sklref에서)")처럼 동작합니다. 자세한 내용은 [사용자 안내서](modules/grid_search.md#grid-search)에서 읽을 수 있습니다:

```python
>>> from sklearn.datasets import make_regression
>>> from sklearn.ensemble import RandomForestRegressor
>>> from sklearn.model_selection import RandomizedSearchCV
>>> from sklearn.model_selection import train_test_split
>>> from scipy.stats import randint
...
>>> # create a synthetic dataset
>>> X, y = make_regression(n_samples=20640,
...                        n_features=8,
...                        noise=0.1,
...                        random_state=0)
>>> X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)
...
>>> # define the parameter space that will be searched over
>>> param_distributions = {'n_estimators': randint(1, 5),
...                        'max_depth': randint(5, 10)}
...
>>> # now create a searchCV object and fit it to the data
>>> search = RandomizedSearchCV(estimator=RandomForestRegressor(random_state=0),
...                             n_iter=5,
...                             param_distributions=param_distributions,
...                             random_state=0)
>>> search.fit(X_train, y_train)
RandomizedSearchCV(estimator=RandomForestRegressor(random_state=0), n_iter=5,
                   param_distributions={'max_depth': ...,
                                        'n_estimators': ...},
                   random_state=0)
>>> search.best_params_
{'max_depth': 9, 'n_estimators': 4}

>>> # the search object now acts like a normal random forest estimator
>>> # with max_depth=9 and n_estimators=4
>>> search.score(X_test, y_test)
0.84...
```

참고

실무에서는 거의 항상 단일 추정기가 아니라 [파이프라인 전체를 탐색](modules/grid_search.md#composite-grid-search)하는 것이 좋습니다. 주된 이유 가운데 하나는, 파이프라인을 쓰지 않고 전체 데이터셋에 전처리 단계를 적용한 다음 교차 검증을 수행하면 훈련 데이터와 테스트 데이터가 서로 독립이라는 기본 가정이 깨지기 때문입니다. 실제로 전체 데이터셋을 사용해 데이터를 전처리했으므로 테스트 세트에 관한 일부 정보를 훈련 세트에서 이용할 수 있게 됩니다. 그 결과 추정기의 일반화 성능을 과대평가하게 됩니다(이에 관해서는 이 [Kaggle 글](https://www.kaggle.com/alexisbcook/data-leakage)에서 더 읽을 수 있습니다).

교차 검증과 탐색에 파이프라인을 사용하면 이 흔한 함정을 대체로 피할 수 있습니다.

## 다음 단계

추정기의 학습과 예측, 전처리 단계, 파이프라인, 교차 검증 도구, 자동 하이퍼파라미터 탐색을 간단히 다루었습니다. 이 안내서로 라이브러리의 주요 기능 일부를 개괄할 수 있지만, `scikit-learn`에는 훨씬 더 많은 기능이 있습니다!

제공하는 모든 도구에 관한 자세한 내용은 [사용자 안내서](user_guide.md#user-guide)를 참고하세요. 공개 API의 전체 목록은 [API Reference](https://scikit-learn.org/stable/api/index.html#api-ref)에서 찾을 수 있습니다.

다양한 맥락에서 `scikit-learn`을 사용하는 방법을 보여 주는 수많은 [예제](https://scikit-learn.org/stable/auto_examples/index.html#general-examples)를 살펴보거나, 학습 자료가 있는 [외부 자료, 비디오, 발표](presentations.md#external-resources)를 살펴볼 수도 있습니다.
