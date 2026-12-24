<!-- 원문: https://scikit-learn.org/stable/metadata_routing.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 4. 메타데이터 라우팅

참고

메타데이터 라우팅 API는 실험적이며 아직 모든 추정기에 구현되어 있지 않습니다. 자세한 내용은 [지원되는 모델과 지원되지 않는 모델의 목록](#metadata-routing-models)을 참고하세요. 일반적인 사용 중단 주기 없이 바뀔 수 있습니다. 기본적으로 이 기능은 활성화되어 있지 않습니다. `enable_metadata_routing` 플래그를 `True`로 설정해 활성화할 수 있습니다:

```python
>>> import sklearn
>>> sklearn.set_config(enable_metadata_routing=True)
```

이 문서에서 소개하는 메서드와 요구 사항은 메서드에 [메타데이터](glossary.md#term-metadata)(예: `sample_weight`)를 전달하려는 경우에만 관련이 있다는 점에 유의하세요. [fit](glossary.md#term-fit), [transform](glossary.md#term-transform) 등의 메서드에 `X`와 `y`만 전달하고 다른 매개변수나 메타데이터를 전달하지 않으면 아무것도 설정할 필요가 없습니다.

이 안내서는 scikit-learn의 객체 사이에서 [메타데이터](glossary.md#term-metadata)를 라우팅하고 전달하는 방법을 보여 줍니다. scikit-learn과 호환되는 추정기나 메타 추정기를 개발하고 있다면 관련 개발자 안내서인 [Developing Estimators Compliant with Metadata Routing](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_metadata_routing.html#sphx-glr-auto-examples-miscellaneous-plot-metadata-routing-py "(sklref에서)")를 확인하세요. 메타데이터 라우팅을 이야기 형식으로 소개하는 글은 [Scikit-learn의 메타데이터 라우팅 API](https://blog.probabl.ai/update-on-scikit-learn-metadata-routing-api)에 관한 블로그 글을 참고하세요.

메타데이터는 사용자가 매개변수로 명시적으로 전달하면 추정기, 스코어러 또는 CV 분할기가 고려하는 데이터입니다. 예를 들어 [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")는 `fit()` 메서드에서 `sample_weight`를 받아 중심점을 계산할 때 고려합니다. `classes`는 일부 분류기가 소비하고 `groups`는 일부 분할기에서 사용되지만, X와 y를 제외하고 객체의 메서드에 전달되는 모든 데이터를 메타데이터로 간주할 수 있습니다. scikit-learn에서 가장 많이 사용되는 메타데이터는 `sample_weight`입니다. 이를 처음 접하며 `sample_weight`가 언제 유용한지 이해하고 싶다면 [부분집합을 통한 모델 개선](https://www.youtube.com/watch?v=REIg5NH2SNc)에 관한 튜토리얼을 참고하세요.

scikit-learn 버전 1.3 이전에는 메타데이터를 다른 객체와 함께 사용하더라도(예: [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)") 안에서 `sample_weight`를 받는 스코어러) 이를 전달하는 단일 API가 없었습니다.

메타데이터 라우팅 API를 사용하면, 데이터를 다른 객체로 라우팅하는 [메타 추정기](glossary.md#term-meta-estimators)([`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")이나 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)") 등)나 [`cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)") 같은 함수로 추정기, 스코어러, CV 분할기에 메타데이터를 전달할 수 있습니다. `fit`이나 `score` 같은 메서드에 메타데이터를 전달하려면 메타데이터를 소비하는 객체가 이를 *요청*해야 합니다. 이는 `set_{method}_request()` 메서드로 하며, 여기서 `{method}`는 메타데이터를 요청하는 메서드의 이름으로 바꿉니다. 예를 들어 `fit()` 메서드에서 메타데이터를 사용하는 추정기는 `set_fit_request()`를 사용하고, 스코어러는 `set_score_request()`를 사용합니다. 이 메서드들을 사용하면 `set_fit_request(sample_weight=True)`처럼 어떤 메타데이터를 요청할지 지정할 수 있습니다. [`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html#sklearn.model_selection.GroupKFold "(sklref에서)") 같은 그룹 분할기는 기본적으로 `groups` 매개변수를 요청합니다.

## 4.1. 사용 예

편의를 위해, 그리고 메타데이터 라우팅을 더 빨리 시작하려면 [자동 요청 메타데이터](#metadata-routing-auto-request-user)를 참고하세요. 이 절에서는 (기본적으로 활성화되어 있는) 자동 요청을 비활성화합니다:

```python
>>> sklearn.set_config(enable_metadata_auto_requests=False)
```

다음 예들은 `set_{method}_request`를 명시적으로 호출하며, 몇 가지 일반적인 사용 사례를 보여 주기 위한 것입니다. 목표는 [`cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)")를 통해 `sample_weight`와 `groups`를 전달하는 것입니다. 이 함수는 메타데이터를 [`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")와 [`make_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.make_scorer.html#sklearn.metrics.make_scorer "(sklref에서)")로 만든 사용자 정의 스코어러로 라우팅하며, 둘 다 메서드에서 메타데이터를 사용할 *수 있습니다*. 이 예들에서는 서로 다른 [소비자](glossary.md#term-consumer) 안에서 메타데이터를 사용할지 여부를 개별적으로 설정하려고 합니다.

이 절의 예에는 다음 임포트와 데이터가 필요합니다:

```python
>>> import numpy as np
>>> from sklearn.metrics import make_scorer, accuracy_score
>>> from sklearn.linear_model import LogisticRegressionCV, LogisticRegression
>>> from sklearn.model_selection import cross_validate, GridSearchCV, GroupKFold
>>> from sklearn.feature_selection import SelectKBest
>>> from sklearn.pipeline import make_pipeline
>>> n_samples, n_features = 100, 4
>>> rng = np.random.RandomState(42)
>>> X = rng.rand(n_samples, n_features)
>>> y = rng.randint(0, 2, size=n_samples)
>>> my_groups = rng.randint(0, 10, size=n_samples)
>>> my_weights = rng.rand(n_samples)
>>> my_other_weights = rng.rand(n_samples)
```

### 4.1.1. 가중 채점과 가중 학습

[`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")에서 내부적으로 사용하는 분할기인 [`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html#sklearn.model_selection.GroupKFold "(sklref에서)")는 기본적으로 `groups`를 요청합니다. 하지만 [`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")의 `set_fit_request()` 메서드와 [`make_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.make_scorer.html#sklearn.metrics.make_scorer "(sklref에서)")의 `set_score_request()` 메서드에 `sample_weight=True`를 지정해, 추정기와 사용자 정의 스코어러에 대해 `sample_weight`를 명시적으로 요청해야 합니다. 두 [소비자](glossary.md#term-consumer) 모두 `fit()` 메서드나 `score()` 메서드에서 `sample_weight`를 사용하는 방법을 알고 있습니다. 그런 다음 [`cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)")에 메타데이터를 전달하면 활성화된 모든 소비자로 라우팅됩니다:

```python
>>> weighted_acc = make_scorer(accuracy_score).set_score_request(sample_weight=True)
>>> lr = LogisticRegressionCV(
...     alphas=10,
...     cv=GroupKFold(),
...     scoring=weighted_acc,
... ).set_fit_request(sample_weight=True)
>>> cv_results = cross_validate(
...     lr,
...     X,
...     y,
...     params={"sample_weight": my_weights, "groups": my_groups},
...     cv=GroupKFold(),
...     scoring=weighted_acc,
... )
```

이 예에서 [`cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)")는 `my_weights`를 스코어러와 [`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)") 양쪽으로 라우팅한다는 점에 유의하세요.

[`cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)")의 params에 `sample_weight`를 전달하지만 이를 요청하도록 설정한 객체가 없으면 `UnsetMetadataPassedError`가 발생하며, 어디로 라우팅할지 명시적으로 설정해야 한다고 알려 줍니다. `params={"sample_weights": my_weights, ...}`를 전달한 경우에도 마찬가지입니다(`weight` 대신 `weights`라는 오타에 주목하세요). `sample_weights`를 요청한 기저 객체가 없기 때문입니다.

### 4.1.2. 가중 채점과 비가중 학습

`sample_weight` 같은 메타데이터를 [라우터](glossary.md#term-router)([메타 추정기](glossary.md#term-meta-estimators)나 라우팅 함수)에 전달할 때는 `sample_weight`의 모든 [소비자](glossary.md#term-consumer)가 가중치를 명시적으로 요청하거나 명시적으로 요청하지 않아야 합니다(즉 `True` 또는 `False`). 따라서 비가중 학습을 수행하려면 [`cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)")가 가중치를 전달하지 않도록 [`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")가 샘플 가중치를 요청하지 않게 구성해야 합니다:

```python
>>> weighted_acc = make_scorer(accuracy_score).set_score_request(sample_weight=True)
>>> lr = LogisticRegressionCV(
...     alphas=10, cv=GroupKFold(), scoring=weighted_acc
... ).set_fit_request(sample_weight=False)
>>> cv_results = cross_validate(
...     lr,
...     X,
...     y,
...     cv=GroupKFold(),
...     params={"sample_weight": my_weights, "groups": my_groups},
...     scoring=weighted_acc,
... )
```

[`linear_model.LogisticRegressionCV.set_fit_request`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV.set_fit_request "(sklref에서)")를 호출하지 않았다면 [`cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)")에서 오류가 발생했을 것입니다. `sample_weight`를 전달하지만 [`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")가 가중치를 인식하도록 명시적으로 구성되지 않았기 때문입니다.

### 4.1.3. 비가중 특성 선택

메타데이터 라우팅은 객체의 메서드가 메타데이터를 사용하는 방법을 알고 있을 때만 가능하며, 대부분의 경우 이는 메타데이터가 명시적인 매개변수로 있다는 뜻입니다. 그래야만 예를 들어 `set_fit_request(sample_weight=True)`를 사용해 메타데이터의 요청값을 설정할 수 있습니다. 이렇게 하면 객체가 [소비자](glossary.md#term-consumer)가 됩니다.

[`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")와 달리 [`SelectKBest`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectKBest.html#sklearn.feature_selection.SelectKBest "(sklref에서)")는 가중치를 소비할 수 없으므로, 인스턴스에 `sample_weight`의 요청값이 설정되지 않으며 `sample_weight`가 라우팅되지 않습니다:

```python
>>> weighted_acc = make_scorer(accuracy_score).set_score_request(sample_weight=True)
>>> lr = LogisticRegressionCV(
...     alphas=10, cv=GroupKFold(), scoring=weighted_acc
... ).set_fit_request(sample_weight=True)
>>> sel = SelectKBest(k=2)
>>> pipe = make_pipeline(sel, lr)
>>> cv_results = cross_validate(
...     pipe,
...     X,
...     y,
...     cv=GroupKFold(),
...     params={"sample_weight": my_weights, "groups": my_groups},
...     scoring=weighted_acc,
... )
```

### 4.1.4. 서로 다른 채점 가중치와 학습 가중치

[`make_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.make_scorer.html#sklearn.metrics.make_scorer "(sklref에서)")와 [`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")는 모두 `sample_weight` 키를 기대하지만, 별칭을 사용하면 서로 다른 소비자에 서로 다른 가중치를 전달할 수 있습니다. 이 예에서는 스코어러에 `scoring_weight`를, [`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")에 `fitting_weight`를 전달합니다:

```python
>>> weighted_acc = make_scorer(accuracy_score).set_score_request(
...    sample_weight="scoring_weight"
... )
>>> lr = LogisticRegressionCV(
...     alphas=10, cv=GroupKFold(), scoring=weighted_acc
... ).set_fit_request(sample_weight="fitting_weight")
>>> cv_results = cross_validate(
...     lr,
...     X,
...     y,
...     cv=GroupKFold(),
...     params={
...         "scoring_weight": my_weights,
...         "fitting_weight": my_other_weights,
...         "groups": my_groups,
...     },
...     scoring=weighted_acc,
... )
```

## 4.2. API 인터페이스

[소비자](glossary.md#term-consumer)는 메서드 중 하나 이상(예: `fit`, `predict`, `inverse_transform`, `transform`, `score`, `split`)에서 어떤 [메타데이터](glossary.md#term-metadata)를 받아 사용하는 객체(추정기, 메타 추정기, 스코어러, 분할기)입니다. 메타데이터를 다른 객체(하위 추정기, 스코어러 또는 분할기)로 전달하기만 하고 스스로 사용하지 않는 메타 추정기는 소비자가 아닙니다. 메타데이터를 다른 객체로 라우팅하는 추정기나 메타 추정기는 [라우터](glossary.md#term-router)입니다. 추정기나 메타 추정기는 동시에 [소비자](glossary.md#term-consumer)이자 [라우터](glossary.md#term-router)일 수 있습니다. 추정기, 메타 추정기, 분할기는 메타데이터를 하나 이상 받는 각 메서드에 대해 `set_{method}_request` 메서드를 제공합니다. 예를 들어 추정기가 `fit`과 `score`에서 `sample_weight`를 지원하면 `estimator.set_fit_request(sample_weight=value)`와 `estimator.set_score_request(sample_weight=value)`를 제공합니다. 여기서 `value`는 다음 중 하나일 수 있습니다.

- `True`: 메서드가 `sample_weight`를 요청합니다. 즉 메타데이터가 제공되면 사용하고, 그렇지 않아도 오류가 발생하지 않습니다.
- `False`: 메서드가 `sample_weight`를 요청하지 않습니다.
- `None`: `sample_weight`를 전달하면 라우터에서 오류가 발생합니다. 거의 모든 경우 객체를 인스턴스화할 때의 기본값이며, 메타데이터를 전달할 때 사용자가 메타데이터 요청을 명시적으로 설정하게 합니다. 유일한 예외는 `Group*Fold` 분할기입니다.
- `"param_name"`: 서로 다른 소비자에 서로 다른 가중치를 전달하려는 경우에 사용하는 `sample_weight`의 별칭입니다. 별칭을 사용하면 메타 추정기는 소비자에 `"param_name"`이 아니라 `sample_weight`를 전달해야 합니다. 소비자는 `sample_weight`라는 매개변수를 기대하기 때문입니다. 즉 `sample_weight` 같은 객체에 필요한 메타데이터와 `my_weights` 같은 사용자가 제공한 변수 이름 사이의 매핑은 소비하는 객체 자체가 아니라 라우터 수준에서 이루어집니다.

스코어러에서도 `set_score_request`를 사용해 같은 방식으로 메타데이터를 요청합니다.

사용자가 `sample_weight` 같은 메타데이터를 전달하면, `sample_weight`를 소비할 가능성이 있는 모든 객체에 대해 사용자가 메타데이터 요청을 설정해야 합니다. 그렇지 않으면 라우터 객체에서 오류가 발생합니다. 예를 들어 다음 코드에서는 오류가 발생합니다. 추정기의 스코어러에 `sample_weight`를 전달해야 하는지 여부를 명시적으로 지정하지 않았기 때문입니다:

```python
>>> param_grid = {"alpha": [10, 1]}
>>> lr = LogisticRegression().set_fit_request(sample_weight=True)
>>> try:
...     GridSearchCV(
...         estimator=lr, param_grid=param_grid
...     ).fit(X, y, sample_weight=my_weights)
... except ValueError as e:
...     print(e)
[sample_weight] are passed but are not explicitly set as requested or not
requested for LogisticRegression.score, which is used within GridSearchCV.fit.
Call `LogisticRegression.set_score_request({metadata}=True/False)` for each metadata
you want to request/ignore. See the Metadata Routing User guide
<https://scikit-learn.org/stable/metadata_routing.html> for more information.
```

이 문제는 요청값을 명시적으로 설정해 해결할 수 있습니다:

```python
>>> lr = LogisticRegression().set_fit_request(
...     sample_weight=True
... ).set_score_request(sample_weight=False)
```

다음 절을 위해 `enable_metadata_auto_requests=True`(기본값)로 되돌립니다:

```python
>>> sklearn.set_config(enable_metadata_auto_requests=True)
```

## 4.3. 자동 요청 메타데이터

메타데이터 라우팅이 활성화되어 있으면 [소비자](glossary.md#term-consumer)는 기본적으로 선택된 메타데이터를 **자동 요청**합니다.

scikit-learn에서 `sample_weight`는 이를 받는 추정기 메서드(보통 `fit`과 `score`), 이를 스스로도 소비하는 메타 추정기, 지표가 `sample_weight`를 받는 스코어러(예: [`make_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.make_scorer.html#sklearn.metrics.make_scorer "(sklref에서)") / [`get_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.get_scorer.html#sklearn.metrics.get_scorer "(sklref에서)")에서 얻은 것)에서 자동 요청됩니다. 검증 세트 메타데이터(`X_val`, `y_val`, `sample_weight_val`)는 해당 인수를 소비하는 곳([`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)"))에서 자동 요청됩니다. (`Group*Fold`의 `groups`는 자동 요청이 아닙니다. 이 분할기들은 `groups`가 없으면 예외를 발생시키므로, 자동 요청이 켜져 있든 꺼져 있든 기본적으로 요청됩니다.)

자동 요청은 바뀔 수 있으며, scikit-learn API의 나머지 부분에 적용되는 안정성 보장이 여기에는 적용되지 않는다는 점에 유의하세요. 시간이 지나면서 늘어나거나 바뀔 수 있습니다.

대부분의 사용 사례에서는 메타데이터 라우팅을 활성화하고 요청값을 그대로 두는 것으로 충분합니다. 구체적으로 `set_fit_request`나 `set_score_request`를 호출하지 않고 라우터를 통해 `sample_weight`를 전달할 수 있습니다. 제외하거나, 별칭을 설정하거나, 전달하는 메타데이터를 아직 자동 요청하지 않는 소비자를 처리해야 할 때만 `set_{method}_request`를 사용하세요.

어떤 자동 요청(또는 기본 요청)이든 `set_{method}_request`로 재정의할 수 있습니다. 이렇게 설정한 값이 우선합니다. 특히 `set_fit_request(sample_weight=False)`를 사용하면 자동 요청이 활성화되어 있어도 `sample_weight`를 받지 않습니다.

(자동 요청을 포함해) 어떤 소비자도 요청하지 않는 메타데이터를 전달하면 라우터에서 여전히 오류가 발생합니다.

검증 세트(`X_val`, `y_val`)를 라우팅하는 전체 과정의 예는 [Routing a validation set through a Pipeline to HistGradientBoostingRegressor](https://scikit-learn.org/stable/auto_examples/compose/plot_metadata_routing_validation_set.html#sphx-glr-auto-examples-compose-plot-metadata-routing-validation-set-py "(sklref에서)")를 참고하세요.

자동 요청을 구현하는 개발자는 [Default and Auto-Requested Metadata](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_metadata_routing.html#metadata-routing-auto-request "(sklref에서)")를 따라야 합니다.

마지막으로 메타데이터 라우팅의 구성 플래그를 비활성화합니다:

```python
>>> sklearn.set_config(enable_metadata_routing=False)
```

## 4.4. 메타데이터 라우팅 지원 현황

모든 소비자(즉 메타데이터를 소비하기만 하고 라우팅하지 않는 단순 추정기)는 메타데이터 라우팅을 지원합니다. 즉 메타데이터 라우팅을 지원하는 메타 추정기 안에서 사용할 수 있습니다. 하지만 메타 추정기의 메타데이터 라우팅 지원은 개발이 진행 중이며, 다음은 메타데이터 라우팅을 지원하는 메타 추정기와 도구, 아직 지원하지 않는 메타 추정기와 도구의 목록입니다.

메타데이터 라우팅을 지원하는 메타 추정기와 함수:

- [`sklearn.calibration.CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)")
- [`sklearn.compose.ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)")
- [`sklearn.compose.TransformedTargetRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.TransformedTargetRegressor.html#sklearn.compose.TransformedTargetRegressor "(sklref에서)")
- [`sklearn.covariance.GraphicalLassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.GraphicalLassoCV.html#sklearn.covariance.GraphicalLassoCV "(sklref에서)")
- [`sklearn.ensemble.StackingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html#sklearn.ensemble.StackingClassifier "(sklref에서)")
- [`sklearn.ensemble.StackingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingRegressor.html#sklearn.ensemble.StackingRegressor "(sklref에서)")
- [`sklearn.ensemble.VotingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html#sklearn.ensemble.VotingClassifier "(sklref에서)")
- [`sklearn.ensemble.VotingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingRegressor.html#sklearn.ensemble.VotingRegressor "(sklref에서)")
- [`sklearn.ensemble.BaggingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.BaggingClassifier.html#sklearn.ensemble.BaggingClassifier "(sklref에서)")
- [`sklearn.ensemble.BaggingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.BaggingRegressor.html#sklearn.ensemble.BaggingRegressor "(sklref에서)")
- [`sklearn.feature_selection.RFE`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.RFE.html#sklearn.feature_selection.RFE "(sklref에서)")
- [`sklearn.feature_selection.RFECV`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.RFECV.html#sklearn.feature_selection.RFECV "(sklref에서)")
- [`sklearn.feature_selection.SelectFromModel`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFromModel.html#sklearn.feature_selection.SelectFromModel "(sklref에서)")
- [`sklearn.feature_selection.SequentialFeatureSelector`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SequentialFeatureSelector.html#sklearn.feature_selection.SequentialFeatureSelector "(sklref에서)")
- [`sklearn.impute.IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)")
- [`sklearn.linear_model.ElasticNetCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNetCV.html#sklearn.linear_model.ElasticNetCV "(sklref에서)")
- [`sklearn.linear_model.LarsCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LarsCV.html#sklearn.linear_model.LarsCV "(sklref에서)")
- [`sklearn.linear_model.LassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoCV.html#sklearn.linear_model.LassoCV "(sklref에서)")
- [`sklearn.linear_model.LassoLarsCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsCV.html#sklearn.linear_model.LassoLarsCV "(sklref에서)")
- [`sklearn.linear_model.LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")
- [`sklearn.linear_model.MultiTaskElasticNetCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskElasticNetCV.html#sklearn.linear_model.MultiTaskElasticNetCV "(sklref에서)")
- [`sklearn.linear_model.MultiTaskLassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskLassoCV.html#sklearn.linear_model.MultiTaskLassoCV "(sklref에서)")
- [`sklearn.linear_model.OrthogonalMatchingPursuitCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.OrthogonalMatchingPursuitCV.html#sklearn.linear_model.OrthogonalMatchingPursuitCV "(sklref에서)")
- [`sklearn.linear_model.RANSACRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RANSACRegressor.html#sklearn.linear_model.RANSACRegressor "(sklref에서)")
- [`sklearn.linear_model.RidgeClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifierCV.html#sklearn.linear_model.RidgeClassifierCV "(sklref에서)")
- [`sklearn.linear_model.RidgeCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeCV.html#sklearn.linear_model.RidgeCV "(sklref에서)")
- [`sklearn.model_selection.GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")
- [`sklearn.model_selection.HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")
- [`sklearn.model_selection.HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")
- [`sklearn.model_selection.RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")
- [`sklearn.model_selection.permutation_test_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.permutation_test_score.html#sklearn.model_selection.permutation_test_score "(sklref에서)")
- [`sklearn.model_selection.cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)")
- [`sklearn.model_selection.cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)")
- [`sklearn.model_selection.cross_val_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html#sklearn.model_selection.cross_val_predict "(sklref에서)")
- [`sklearn.model_selection.learning_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.learning_curve.html#sklearn.model_selection.learning_curve "(sklref에서)")
- [`sklearn.model_selection.validation_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.validation_curve.html#sklearn.model_selection.validation_curve "(sklref에서)")
- [`sklearn.multiclass.OneVsOneClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multiclass.OneVsOneClassifier.html#sklearn.multiclass.OneVsOneClassifier "(sklref에서)")
- [`sklearn.multiclass.OneVsRestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multiclass.OneVsRestClassifier.html#sklearn.multiclass.OneVsRestClassifier "(sklref에서)")
- [`sklearn.multiclass.OutputCodeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multiclass.OutputCodeClassifier.html#sklearn.multiclass.OutputCodeClassifier "(sklref에서)")
- [`sklearn.multioutput.ClassifierChain`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.ClassifierChain.html#sklearn.multioutput.ClassifierChain "(sklref에서)")
- [`sklearn.multioutput.MultiOutputClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.MultiOutputClassifier.html#sklearn.multioutput.MultiOutputClassifier "(sklref에서)")
- [`sklearn.multioutput.MultiOutputRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.MultiOutputRegressor.html#sklearn.multioutput.MultiOutputRegressor "(sklref에서)")
- [`sklearn.multioutput.RegressorChain`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.RegressorChain.html#sklearn.multioutput.RegressorChain "(sklref에서)")
- [`sklearn.preprocessing.TargetEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder "(sklref에서)")
- [`sklearn.pipeline.FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")
- [`sklearn.pipeline.Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")
- [`sklearn.semi_supervised.SelfTrainingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.SelfTrainingClassifier.html#sklearn.semi_supervised.SelfTrainingClassifier "(sklref에서)")

메타데이터 라우팅을 아직 지원하지 않는 메타 추정기와 도구:

- [`sklearn.ensemble.AdaBoostClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.AdaBoostClassifier.html#sklearn.ensemble.AdaBoostClassifier "(sklref에서)")
- [`sklearn.ensemble.AdaBoostRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.AdaBoostRegressor.html#sklearn.ensemble.AdaBoostRegressor "(sklref에서)")
