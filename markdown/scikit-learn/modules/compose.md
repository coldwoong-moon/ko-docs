<!-- 원문: https://scikit-learn.org/stable/modules/compose.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 8.1. 파이프라인과 복합 추정기

복합 추정기를 만들 때는 보통 변환기를 다른 변환기나 (분류기나 회귀기 같은) [예측기](../glossary.md#term-predictors)와 결합합니다. 추정기를 조합하는 데 가장 일반적으로 사용하는 도구는 [Pipeline](#pipeline)입니다. 파이프라인에서는 마지막 단계를 제외한 모든 단계가 [변환기](../glossary.md#term-transformer)여야 합니다. 마지막 단계는 변환기, [예측기](../glossary.md#term-predictor), 또는 `.predict(...)` 메서드가 있을 수도 있고 없을 수도 있는 군집화 추정기 등 무엇이든 될 수 있습니다. 파이프라인은 마지막 추정기가 제공하는 모든 메서드를 제공합니다. 마지막 단계가 `transform` 메서드를 제공하면 파이프라인에도 `transform` 메서드가 있고 변환기처럼 동작합니다. 마지막 단계가 `predict` 메서드를 제공하면 파이프라인도 그 메서드를 제공하며, 데이터 [X](../glossary.md#term-X)가 주어지면 마지막을 제외한 모든 단계를 사용해 데이터를 변환한 다음 변환된 데이터를 파이프라인 마지막 단계의 `predict` 메서드에 전달합니다. `Pipeline` 클래스는 변환기의 출력을 복합 특성 공간으로 이어 붙이는 [ColumnTransformer](#column-transformer)나 [FeatureUnion](#feature-union)과 함께 사용하는 경우가 많습니다. [TransformedTargetRegressor](#transformed-target-regressor)는 [타깃](../glossary.md#term-target)을 변환하는 것(즉 [y](../glossary.md#term-y)의 로그 변환)을 다룹니다.

## 8.1.1. Pipeline: 추정기 연결하기

[`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")은 여러 추정기를 하나로 연결하는 데 사용할 수 있습니다. 특성 선택, 정규화, 분류처럼 데이터를 처리하는 단계의 순서가 고정된 경우가 많으므로 유용합니다. 여기서 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")의 목적은 여러 가지입니다.

**편의성과 캡슐화**
  데이터에 [fit](../glossary.md#term-fit)과 [predict](../glossary.md#term-predict)를 한 번씩만 호출하면 전체 추정기 시퀀스를 학습시킬 수 있습니다.

**공동 매개변수 선택**
  파이프라인에 있는 모든 추정기의 매개변수에 대해 한 번에 [그리드 검색](grid_search.md#grid-search)을 할 수 있습니다.

**안전성**
  파이프라인은 변환기와 예측기를 훈련하는 데 같은 샘플을 사용하도록 보장해, 교차 검증에서 테스트 데이터의 통계량이 훈련된 모델로 누출되는 것을 막는 데 도움이 됩니다.

파이프라인에서 마지막을 제외한 모든 추정기는 변환기여야 합니다(즉 [transform](../glossary.md#term-transform) 메서드가 있어야 합니다). 마지막 추정기는 어떤 유형이든(변환기, 분류기 등) 될 수 있습니다.

참고

파이프라인에서 `fit`을 호출하는 것은 각 추정기에서 차례로 `fit`을 호출하고 입력을 `transform`해 다음 단계로 전달하는 것과 같습니다. 파이프라인에는 파이프라인의 마지막 추정기에 있는 모든 메서드가 있습니다. 즉 마지막 추정기가 분류기이면 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")을 분류기로 사용할 수 있습니다. 마지막 추정기가 변환기이면 파이프라인도 변환기입니다.

### 8.1.1.1. 사용법

#### 8.1.1.1.1. 파이프라인 만들기

[`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")은 `(key, value)` 쌍의 리스트를 사용해 만듭니다. 여기서 `key`는 이 단계에 붙일 이름이 들어 있는 문자열이고 `value`는 추정기 객체입니다:

```python
>>> from sklearn.pipeline import Pipeline
>>> from sklearn.svm import SVC
>>> from sklearn.decomposition import PCA
>>> estimators = [('reduce_dim', PCA()), ('clf', SVC())]
>>> pipe = Pipeline(estimators)
>>> pipe
Pipeline(steps=[('reduce_dim', PCA()), ('clf', SVC())])
```

[`make_pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.make_pipeline.html#sklearn.pipeline.make_pipeline "(sklref에서)")을 사용한 단축 버전

유틸리티 함수 [`make_pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.make_pipeline.html#sklearn.pipeline.make_pipeline "(sklref에서)")은 파이프라인을 구성하는 단축 방법입니다. 가변 개수의 추정기를 받아 이름을 자동으로 채운 파이프라인을 반환합니다:

```python
>>> from sklearn.pipeline import make_pipeline
>>> make_pipeline(PCA(), SVC())
Pipeline(steps=[('pca', PCA()), ('svc', SVC())])
```

#### 8.1.1.1.2. 파이프라인 단계에 접근하기

파이프라인의 추정기는 `steps` 어트리뷰트에 리스트로 저장됩니다. 리스트나 문자열 같은 Python 시퀀스에 흔히 사용하는 슬라이싱 표기법으로 하위 파이프라인을 추출할 수 있습니다(단 간격은 1만 허용됩니다). 이는 변환 중 일부(또는 그 역변환)만 수행할 때 편리합니다.

```python
>>> pipe[:1]
Pipeline(steps=[('reduce_dim', PCA())])
>>> pipe[-1:]
Pipeline(steps=[('clf', SVC())])
```

이름이나 위치로 단계에 접근하기

(`[idx]`로) 파이프라인을 인덱싱해 인덱스나 이름으로 특정 단계에 접근할 수도 있습니다:

```python
>>> pipe.steps[0]
('reduce_dim', PCA())
>>> pipe[0]
PCA()
>>> pipe['reduce_dim']
PCA()
```

`Pipeline`의 `named_steps` 어트리뷰트를 사용하면 대화형 환경에서 탭 완성으로 이름을 사용해 단계에 접근할 수 있습니다:

```python
>>> pipe.named_steps.reduce_dim is pipe['reduce_dim']
True
```

#### 8.1.1.1.3. 파이프라인에서 특성 이름 추적하기

모델 검사를 할 수 있도록 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")에는 모든 변환기와 마찬가지로 `get_feature_names_out()` 메서드가 있습니다. 파이프라인 슬라이싱을 사용하면 각 단계에 들어가는 특성 이름을 얻을 수 있습니다:

```python
>>> from sklearn.datasets import load_iris
>>> from sklearn.linear_model import LogisticRegression
>>> from sklearn.feature_selection import SelectKBest
>>> iris = load_iris()
>>> pipe = Pipeline(steps=[
...    ('select', SelectKBest(k=2)),
...    ('clf', LogisticRegression())])
>>> pipe.fit(iris.data, iris.target)
Pipeline(steps=[('select', SelectKBest(...)), ('clf', LogisticRegression(...))])
>>> pipe[:-1].get_feature_names_out()
array(['x2', 'x3'], ...)
```

특성 이름 사용자 정의하기

`get_feature_names_out`을 사용해 입력 데이터에 사용자 정의 특성 이름을 제공할 수도 있습니다:

```python
>>> pipe[:-1].get_feature_names_out(iris.feature_names)
array(['petal length (cm)', 'petal width (cm)'], ...)
```

#### 8.1.1.1.4. 중첩된 매개변수에 접근하기

파이프라인 안에 있는 추정기의 매개변수를 조정하는 것은 흔한 일입니다. 이 매개변수는 특정 하위 단계에 속하므로 중첩되어 있습니다. 파이프라인에 있는 추정기의 매개변수는 `<estimator>__<parameter>` 구문을 사용해 접근할 수 있습니다:

```python
>>> pipe = Pipeline(steps=[("reduce_dim", PCA()), ("clf", SVC())])
>>> pipe.set_params(clf__C=10)
Pipeline(steps=[('reduce_dim', PCA()), ('clf', SVC(C=10))])
```

언제 중요한가요?

이는 그리드 검색을 할 때 특히 중요합니다:

```python
>>> from sklearn.model_selection import GridSearchCV
>>> param_grid = dict(reduce_dim__n_components=[2, 5, 10],
...                   clf__C=[0.1, 10, 100])
>>> grid_search = GridSearchCV(pipe, param_grid=param_grid)
```

개별 단계도 매개변수로 교체할 수 있으며, 마지막이 아닌 단계는 `'passthrough'`로 설정해 무시할 수 있습니다:

```python
>>> param_grid = dict(reduce_dim=['passthrough', PCA(5), PCA(10)],
...                   clf=[SVC(), LogisticRegression()],
...                   clf__alpha=[1e1, 1e-1, 1e-2])
>>> grid_search = GridSearchCV(pipe, param_grid=param_grid)
```

더 보기

- [복합 추정기와 매개변수 공간](grid_search.md#composite-grid-search)

예제

- [Pipeline ANOVA SVM](https://scikit-learn.org/stable/auto_examples/feature_selection/plot_feature_selection_pipeline.html#sphx-glr-auto-examples-feature-selection-plot-feature-selection-pipeline-py "(sklref에서)")
- [Sample pipeline for text feature extraction and evaluation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_text_feature_extraction.html#sphx-glr-auto-examples-model-selection-plot-grid-search-text-feature-extraction-py "(sklref에서)")
- [Pipelining: chaining a PCA and a logistic regression](https://scikit-learn.org/stable/auto_examples/compose/plot_digits_pipe.html#sphx-glr-auto-examples-compose-plot-digits-pipe-py "(sklref에서)")
- [Explicit feature map approximation for RBF kernels](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_kernel_approximation.html#sphx-glr-auto-examples-miscellaneous-plot-kernel-approximation-py "(sklref에서)")
- [SVM-Anova: SVM with univariate feature selection](https://scikit-learn.org/stable/auto_examples/svm/plot_svm_anova.html#sphx-glr-auto-examples-svm-plot-svm-anova-py "(sklref에서)")
- [Selecting dimensionality reduction with Pipeline and GridSearchCV](https://scikit-learn.org/stable/auto_examples/compose/plot_compare_reduction.html#sphx-glr-auto-examples-compose-plot-compare-reduction-py "(sklref에서)")
- [Displaying Pipelines](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_pipeline_display.html#sphx-glr-auto-examples-miscellaneous-plot-pipeline-display-py "(sklref에서)")

### 8.1.1.2. 변환기 캐싱: 반복 계산 피하기

변환기를 학습시키는 것은 계산 비용이 클 수 있습니다. `memory` 매개변수를 설정하면 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")은 `fit`을 호출한 다음 각 변환기를 캐시합니다. 이 기능은 매개변수와 입력 데이터가 같을 때 파이프라인 안에서 변환기의 학습을 다시 계산하는 것을 피하는 데 사용됩니다. 일반적인 예는 변환기를 한 번만 학습시키고 각 구성에서 재사용할 수 있는 그리드 검색입니다. 마지막 단계는 변환기이더라도 절대 캐시되지 않습니다.

변환기를 캐시하려면 `memory` 매개변수가 필요합니다. `memory`는 변환기를 캐시할 디렉터리가 들어 있는 문자열이거나 [joblib.Memory](https://joblib.readthedocs.io/en/latest/user_guide/memory.html) 객체일 수 있습니다:

```python
>>> from tempfile import mkdtemp
>>> from shutil import rmtree
>>> from sklearn.decomposition import PCA
>>> from sklearn.svm import SVC
>>> from sklearn.pipeline import Pipeline
>>> estimators = [('reduce_dim', PCA()), ('clf', SVC())]
>>> cachedir = mkdtemp()
>>> pipe = Pipeline(estimators, memory=cachedir)
>>> pipe
Pipeline(memory=...,
         steps=[('reduce_dim', PCA()), ('clf', SVC())])
>>> # Clear the cache directory when you don't need it anymore
>>> rmtree(cachedir)
```

변환기 캐싱의 부작용

캐시를 활성화하지 않고 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")을 사용하면 다음과 같이 원래 인스턴스를 검사할 수 있습니다:

```python
>>> from sklearn.datasets import load_digits
>>> X_digits, y_digits = load_digits(return_X_y=True)
>>> pca1 = PCA(n_components=10)
>>> svm1 = SVC()
>>> pipe = Pipeline([('reduce_dim', pca1), ('clf', svm1)])
>>> pipe.fit(X_digits, y_digits)
Pipeline(steps=[('reduce_dim', PCA(n_components=10)), ('clf', SVC())])
>>> # The pca instance can be inspected directly
>>> pca1.components_.shape
(10, 64)
```

캐싱을 활성화하면 학습하기 전에 변환기가 복제됩니다. 따라서 파이프라인에 제공한 변환기 인스턴스를 직접 검사할 수 없습니다. 다음 예에서 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)") 인스턴스 `pca2`에 접근하면 `pca2`는 학습되지 않은 변환기이므로 `AttributeError`가 발생합니다. 대신 `named_steps` 어트리뷰트를 사용해 파이프라인 안의 추정기를 검사하세요:

```python
>>> cachedir = mkdtemp()
>>> pca2 = PCA(n_components=10)
>>> svm2 = SVC()
>>> cached_pipe = Pipeline([('reduce_dim', pca2), ('clf', svm2)],
...                        memory=cachedir)
>>> cached_pipe.fit(X_digits, y_digits)
Pipeline(memory=...,
         steps=[('reduce_dim', PCA(n_components=10)), ('clf', SVC())])
>>> cached_pipe.named_steps['reduce_dim'].components_.shape
(10, 64)
>>> # Remove the cache directory
>>> rmtree(cachedir)
```

예제

- [Selecting dimensionality reduction with Pipeline and GridSearchCV](https://scikit-learn.org/stable/auto_examples/compose/plot_compare_reduction.html#sphx-glr-auto-examples-compose-plot-compare-reduction-py "(sklref에서)")

## 8.1.2. 회귀에서 타깃 변환하기

[`TransformedTargetRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.TransformedTargetRegressor.html#sklearn.compose.TransformedTargetRegressor "(sklref에서)")는 회귀 모델을 학습시키기 전에 타깃 `y`를 변환합니다. 예측은 역변환을 통해 원래 공간으로 다시 매핑됩니다. 인수로 예측에 사용할 회귀기와 타깃 변수에 적용할 변환기를 받습니다:

```python
>>> import numpy as np
>>> from sklearn.datasets import make_regression
>>> from sklearn.compose import TransformedTargetRegressor
>>> from sklearn.preprocessing import QuantileTransformer
>>> from sklearn.linear_model import LinearRegression
>>> from sklearn.model_selection import train_test_split
>>> # create a synthetic dataset
>>> X, y = make_regression(n_samples=20640,
...                        n_features=8,
...                        noise=100.0,
...                        random_state=0)
>>> y = np.exp( 1 + (y - y.min()) * (4 / (y.max() - y.min())))
>>> X, y = X[:2000, :], y[:2000]  # select a subset of data
>>> transformer = QuantileTransformer(output_distribution='normal')
>>> regressor = LinearRegression()
>>> regr = TransformedTargetRegressor(regressor=regressor,
...                                   transformer=transformer)
>>> X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)
>>> regr.fit(X_train, y_train)
TransformedTargetRegressor(...)
>>> print(f"R2 score: {regr.score(X_test, y_test):.2f}")
R2 score: 0.67
>>> raw_target_regr = LinearRegression().fit(X_train, y_train)
>>> print(f"R2 score: {raw_target_regr.score(X_test, y_test):.2f}")
R2 score: 0.64
```

간단한 변환에서는 Transformer 객체 대신 변환과 그 역매핑을 정의하는 함수 쌍을 전달할 수 있습니다:

```python
>>> def func(x):
...     return np.log(x)
>>> def inverse_func(x):
...     return np.exp(x)
```

그런 다음 객체를 다음과 같이 만듭니다:

```python
>>> regr = TransformedTargetRegressor(regressor=regressor,
...                                   func=func,
...                                   inverse_func=inverse_func)
>>> regr.fit(X_train, y_train)
TransformedTargetRegressor(...)
>>> print(f"R2 score: {regr.score(X_test, y_test):.2f}")
R2 score: 0.67
```

기본적으로 제공된 함수들이 서로 역함수인지 학습할 때마다 확인합니다. 하지만 `check_inverse`를 `False`로 설정하면 이 확인을 건너뛸 수 있습니다:

```python
>>> def inverse_func(x):
...     return x
>>> regr = TransformedTargetRegressor(regressor=regressor,
...                                   func=func,
...                                   inverse_func=inverse_func,
...                                   check_inverse=False)
>>> regr.fit(X_train, y_train)
TransformedTargetRegressor(...)
>>> print(f"R2 score: {regr.score(X_test, y_test):.2f}")
R2 score: -3.02
```

참고

변환은 `transformer`를 설정하거나 `func`와 `inverse_func` 함수 쌍을 설정해 실행할 수 있습니다. 하지만 두 옵션을 모두 설정하면 오류가 발생합니다.

예제

- [Effect of transforming the targets in regression model](https://scikit-learn.org/stable/auto_examples/compose/plot_transformed_target.html#sphx-glr-auto-examples-compose-plot-transformed-target-py "(sklref에서)")

## 8.1.3. FeatureUnion: 복합 특성 공간

[`FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")은 여러 변환기 객체를 그 출력을 결합하는 새로운 변환기로 결합합니다. [`FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")은 변환기 객체의 리스트를 받습니다. 학습 중에 각 변환기는 데이터에 독립적으로 학습됩니다. 변환기는 병렬로 적용되며, 출력하는 특성 행렬은 나란히 이어 붙여져 더 큰 행렬이 됩니다.

데이터의 각 필드에 서로 다른 변환을 적용하려면 관련 클래스 [`ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)")를 참고하세요([사용자 안내서](#column-transformer) 참고).

[`FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")의 목적은 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")과 같이 편의성과 공동 매개변수 추정 및 검증입니다.

[`FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")과 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")을 결합해 복잡한 모델을 만들 수 있습니다.

([`FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")에는 두 변환기가 같은 특성을 만들 수 있는지 확인하는 방법이 없습니다. 특성 집합이 서로소일 때만 합집합을 만들며, 이를 보장하는 것은 호출자의 책임입니다.)

### 8.1.3.1. 사용법

[`FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")은 `(key, value)` 쌍의 리스트를 사용해 만듭니다. 여기서 `key`는 주어진 변환에 붙일 이름(임의의 문자열로, 식별자 역할만 합니다)이고 `value`는 추정기 객체입니다:

```python
>>> from sklearn.pipeline import FeatureUnion
>>> from sklearn.decomposition import PCA
>>> from sklearn.decomposition import KernelPCA
>>> estimators = [('linear_pca', PCA()), ('kernel_pca', KernelPCA())]
>>> combined = FeatureUnion(estimators)
>>> combined
FeatureUnion(transformer_list=[('linear_pca', PCA()),
                               ('kernel_pca', KernelPCA())])
```

파이프라인처럼 특성 유니언에도 구성 요소의 이름을 명시적으로 붙일 필요가 없는 [`make_union`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.make_union.html#sklearn.pipeline.make_union "(sklref에서)")이라는 단축 생성자가 있습니다.

`Pipeline`처럼 개별 단계는 `set_params`를 사용해 교체할 수 있고, `'drop'`으로 설정해 무시할 수 있습니다:

```python
>>> combined.set_params(kernel_pca='drop')
FeatureUnion(transformer_list=[('linear_pca', PCA()),
                               ('kernel_pca', 'drop')])
```

예제

- [Concatenating multiple feature extraction methods](https://scikit-learn.org/stable/auto_examples/compose/plot_feature_union.html#sphx-glr-auto-examples-compose-plot-feature-union-py "(sklref에서)")

## 8.1.4. 이질적인 데이터를 위한 ColumnTransformer

많은 데이터셋에는 텍스트, 부동소수점 수, 날짜처럼 서로 다른 유형의 특성이 들어 있으며, 특성의 유형마다 별도의 전처리나 특성 추출 단계가 필요합니다. scikit-learn 메서드를 적용하기 전에 예를 들어 [pandas](https://pandas.pydata.org/)를 사용해 데이터를 전처리하는 것이 가장 쉬운 경우가 많습니다. 하지만 데이터를 scikit-learn에 전달하기 전에 처리하는 것은 다음과 같은 이유로 문제가 될 수 있습니다.

1. 테스트 데이터의 통계량을 전처리기에 포함하면 교차 검증 점수를 신뢰할 수 없게 됩니다(*데이터 누출*이라고 함). 스케일러나 결측값 대치의 경우가 그 예입니다.
2. [매개변수 검색](grid_search.md#grid-search)에 전처리기의 매개변수를 포함하고 싶을 수 있습니다.

[`ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)")를 사용하면 데이터 누출로부터 안전하고 매개변수화할 수 있는 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)") 안에서 데이터의 여러 열에 서로 다른 변환을 수행할 수 있습니다. [`ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)")는 배열, 희소 행렬, [pandas DataFrame](https://pandas.pydata.org/pandas-docs/stable/)에서 작동합니다.

각 열에는 전처리나 특정 특성 추출 방법처럼 서로 다른 변환을 적용할 수 있습니다:

```python
>>> import pandas as pd
>>> X = pd.DataFrame(
...     {'city': ['London', 'London', 'Paris', 'Sallisaw'],
...      'title': ["His Last Bow", "How Watson Learned the Trick",
...                "A Moveable Feast", "The Grapes of Wrath"],
...      'expert_rating': [5, 3, 4, 5],
...      'user_rating': [4, 5, 4, 3]})
```

이 데이터에서는 [`OneHotEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder "(sklref에서)")를 사용해 `'city'` 열을 범주형 변수로 인코딩하고, `'title'` 열에는 [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")를 적용하고 싶을 수 있습니다. 같은 열에 여러 특성 추출 방법을 사용할 수도 있으므로, 각 변환기에 `'city_category'`와 `'title_bow'` 같은 고유한 이름을 붙입니다. 기본적으로 나머지 평점 열은 무시됩니다(`remainder='drop'`):

```python
>>> from sklearn.compose import ColumnTransformer
>>> from sklearn.feature_extraction.text import CountVectorizer
>>> from sklearn.preprocessing import OneHotEncoder
>>> column_trans = ColumnTransformer(
...     [('categories', OneHotEncoder(dtype='int'), ['city']),
...      ('title_bow', CountVectorizer(), 'title')],
...     remainder='drop', verbose_feature_names_out=False)

>>> column_trans.fit(X)
ColumnTransformer(transformers=[('categories', OneHotEncoder(dtype='int'),
                                 ['city']),
                                ('title_bow', CountVectorizer(), 'title')],
                  verbose_feature_names_out=False)

>>> column_trans.get_feature_names_out()
array(['city_London', 'city_Paris', 'city_Sallisaw', 'bow', 'feast',
'grapes', 'his', 'how', 'last', 'learned', 'moveable', 'of', 'the',
 'trick', 'watson', 'wrath'], ...)

>>> column_trans.transform(X).toarray()
array([[1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
       [1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0],
       [0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
       [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1]]...)
```

위 예에서 [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")는 입력으로 1D 배열을 기대하므로 열을 문자열(`'title'`)로 지정했습니다. 하지만 [`OneHotEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder "(sklref에서)")는 대부분의 다른 변환기처럼 2D 데이터를 기대하므로, 이 경우 열을 문자열의 리스트(`['city']`)로 지정해야 합니다.

스칼라나 항목이 하나인 리스트 외에도 열 선택은 여러 항목의 리스트, 정수 배열, 슬라이스, 불리언 마스크 또는 [`make_column_selector`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.make_column_selector.html#sklearn.compose.make_column_selector "(sklref에서)")로 지정할 수 있습니다. [`make_column_selector`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.make_column_selector.html#sklearn.compose.make_column_selector "(sklref에서)")는 데이터 타입이나 열 이름에 기반해 열을 선택하는 데 사용합니다:

```python
>>> from sklearn.preprocessing import StandardScaler
>>> from sklearn.compose import make_column_selector
>>> ct = ColumnTransformer([
...       ('scale', StandardScaler(),
...       make_column_selector(dtype_include=np.number)),
...       ('onehot',
...       OneHotEncoder(),
...       make_column_selector(pattern='city', dtype_include=[object, "string"]))])
>>> ct.fit_transform(X)
array([[ 0.904,  0.      ,  1. ,  0. ,  0. ],
       [-1.507,  1.414,  1. ,  0. ,  0. ],
       [-0.301,  0.      ,  0. ,  1. ,  0. ],
       [ 0.904, -1.414,  0. ,  0. ,  1. ]])
```

입력이 DataFrame이면 문자열로 열을 참조할 수 있으며, 정수는 항상 열의 위치로 해석됩니다.

`remainder='passthrough'`로 설정하면 나머지 평점 열을 유지할 수 있습니다. 값은 변환 결과의 끝에 추가됩니다:

```python
>>> column_trans = ColumnTransformer(
...     [('city_category', OneHotEncoder(dtype='int'),['city']),
...      ('title_bow', CountVectorizer(), 'title')],
...     remainder='passthrough')

>>> column_trans.fit_transform(X)
array([[1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 5, 4],
       [1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 3, 5],
       [0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 4, 4],
       [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 5, 3]]...)
```

`remainder` 매개변수를 추정기로 설정해 나머지 평점 열을 변환할 수 있습니다. 변환된 값은 변환 결과의 끝에 추가됩니다:

```python
>>> from sklearn.preprocessing import MinMaxScaler
>>> column_trans = ColumnTransformer(
...     [('city_category', OneHotEncoder(), ['city']),
...      ('title_bow', CountVectorizer(), 'title')],
...     remainder=MinMaxScaler())

>>> column_trans.fit_transform(X)[:, -2:]
array([[1. , 0.5],
       [0. , 1. ],
       [0.5, 0.5],
       [1. , 0. ]])
```

[`make_column_transformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.make_column_transformer.html#sklearn.compose.make_column_transformer "(sklref에서)") 함수를 사용하면 [`ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)") 객체를 더 쉽게 만들 수 있습니다. 구체적으로 이름이 자동으로 지정됩니다. 위 예와 동등한 코드는 다음과 같습니다:

```python
>>> from sklearn.compose import make_column_transformer
>>> column_trans = make_column_transformer(
...     (OneHotEncoder(), ['city']),
...     (CountVectorizer(), 'title'),
...     remainder=MinMaxScaler())
>>> column_trans
ColumnTransformer(remainder=MinMaxScaler(),
                  transformers=[('onehotencoder', OneHotEncoder(), ['city']),
                                ('countvectorizer', CountVectorizer(),
                                 'title')])
```

데이터프레임으로 [`ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)")를 학습시켰고 데이터프레임에 문자열 열 이름만 있으면, 데이터프레임을 변환할 때 열 이름을 사용해 열을 선택합니다:

```python
>>> ct = ColumnTransformer(
...          [("scale", StandardScaler(), ["expert_rating"])]).fit(X)
>>> X_new = pd.DataFrame({"expert_rating": [5, 6, 1],
...                       "ignored_new_col": [1.2, 0.3, -0.1]})
>>> ct.transform(X_new)
array([[ 0.9],
       [ 2.1],
       [-3.9]])
```

## 8.1.5. 복합 추정기 시각화하기

jupyter 노트북에서 추정기를 표시하면 HTML 표현으로 표시됩니다. 이는 추정기가 많은 Pipeline을 진단하거나 시각화하는 데 유용합니다. 이 시각화는 기본적으로 활성화되어 있습니다:

```python
>>> column_trans
```

[`set_config`](https://scikit-learn.org/stable/modules/generated/sklearn.set_config.html#sklearn.set_config "(sklref에서)")의 `display` 옵션을 ‘text’로 설정해 비활성화할 수 있습니다:

```python
>>> from sklearn import set_config
>>> set_config(display='text')
>>> # displays text representation in a jupyter context
>>> column_trans
```

HTML 출력의 예는 [Column Transformer with Mixed Types](https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer_mixed_types.html#sphx-glr-auto-examples-compose-plot-column-transformer-mixed-types-py "(sklref에서)")의 **HTML representation of Pipeline** 절에서 볼 수 있습니다. 다른 방법으로 [`estimator_html_repr`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.estimator_html_repr.html#sklearn.utils.estimator_html_repr "(sklref에서)")을 사용해 HTML을 파일에 쓸 수 있습니다:

```python
>>> from sklearn.utils import estimator_html_repr
>>> with open('my_estimator.html', 'w') as f:
...     f.write(estimator_html_repr(clf))
```

예제

- [Column Transformer with Heterogeneous Data Sources](https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer.html#sphx-glr-auto-examples-compose-plot-column-transformer-py "(sklref에서)")
- [Column Transformer with Mixed Types](https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer_mixed_types.html#sphx-glr-auto-examples-compose-plot-column-transformer-mixed-types-py "(sklref에서)")
