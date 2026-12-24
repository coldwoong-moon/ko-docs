<!-- 원문: https://scikit-learn.org/stable/developers/develop.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# scikit-learn 추정기 개발하기

scikit-learn에 포함할 추정기를 제안하든, scikit-learn과 호환되는 별도의 패키지를 개발하든, 자신의 프로젝트를 위한 사용자 정의 구성 요소를 구현하든, 이 장에서는 scikit-learn 파이프라인 및 모델 선택 도구와 안전하게 상호 작용하는 객체를 개발하는 방법을 자세히 설명합니다.

이 절에서는 scikit-learn과 호환되는 추정기를 위해 사용하고 구현해야 하는 공개 API를 자세히 설명합니다. scikit-learn 내부에서는 몇몇 비공개 도구를 실험하고 사용하며, 충분히 안정되면 공개해서 여러분도 자신의 프로젝트에서 사용할 수 있게 하는 것을 언제나 목표로 합니다.

## scikit-learn 객체의 API

추정기에는 크게 두 가지 유형이 있습니다. 첫 번째 그룹은 단순 추정기라고 생각할 수 있으며, [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")이나 [`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)") 같은 대부분의 추정기가 여기에 속합니다. 두 번째 그룹은 다른 추정기를 감싸는 추정기인 메타 추정기입니다. [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")과 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")가 메타 추정기의 두 가지 예입니다.

여기서는 몇 가지 용어부터 시작한 다음, 자신만의 추정기를 구현하는 방법을 보여 줍니다.

scikit-learn API의 요소는 [일반 용어 및 API 요소 용어집](../glossary.md#glossary)에 더 명확하게 설명되어 있습니다.

### 여러 가지 객체

scikit-learn의 주요 객체는 다음과 같습니다(한 클래스가 여러 인터페이스를 구현할 수 있습니다).

**추정기(Estimator):**
  기본 객체로, 데이터로부터 학습하는 `fit` 메서드를 구현합니다. 다음 중 하나입니다:

  ```python
  estimator = estimator.fit(data, targets)
  ```

  또는:

  ```python
  estimator = estimator.fit(data)
  ```

**예측기(Predictor):**
  지도 학습이나 일부 비지도 문제를 위해 다음을 구현합니다:

  ```python
  prediction = predictor.predict(data)
  ```

  분류 알고리즘은 보통 `decision_function` 또는 `predict_proba`를 사용해 예측의 확실성을 수량화하는 방법도 제공합니다:

  ```python
  probability = predictor.predict_proba(data)
  ```

**변환기(Transformer):**
  지도 또는 비지도 방식으로 데이터를 수정합니다(예: 열을 추가, 변경, 제거하지만 행을 추가하거나 제거하지는 않습니다). 다음을 구현합니다:

  ```python
  new_data = transformer.transform(data)
  ```

  학습과 변환을 따로 하는 것보다 함께 하는 것이 훨씬 효율적일 때는 다음을 구현합니다:

  ```python
  new_data = transformer.fit_transform(data)
  ```

**모델(Model):**
  [적합도](https://en.wikipedia.org/wiki/Goodness_of_fit) 척도나 본 적 없는 데이터의 가능도를 제공할 수 있는 모델은 다음을 구현합니다(높을수록 좋습니다):

  ```python
  score = model.score(data)
  ```

### 추정기

API에는 가장 중요한 객체가 하나 있는데, 바로 추정기입니다. 추정기는 훈련 데이터를 바탕으로 모델을 학습하고 새 데이터에 대해 어떤 속성을 추론할 수 있는 객체입니다. 예를 들어 분류기나 회귀기일 수 있습니다. 모든 추정기는 fit 메서드를 구현합니다:

```python
estimator.fit(X, y)
```

추정기가 구현하는 모든 메서드 가운데 보통 직접 구현하려는 것은 `fit`입니다. `set_params`, `get_params` 등 다른 메서드는 [`BaseEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.base.BaseEstimator.html#sklearn.base.BaseEstimator "(sklref에서)")에 구현되어 있으며, 이 클래스를 상속해야 합니다. 더 많은 믹스인을 상속해야 할 수도 있는데, 이는 나중에 설명합니다.

#### 인스턴스화

이것은 객체의 생성에 관한 것입니다. 객체의 `__init__` 메서드는 추정기의 동작을 결정하는 상수(예: [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")의 `alpha` 상수)를 인수로 받을 수 있습니다. 하지만 실제 훈련 데이터는 `fit()` 메서드의 몫이므로 인수로 받으면 안 됩니다:

```python
clf2 = SGDClassifier(alpha=2.3)
clf3 = SGDClassifier([[1, 2], [2, 3]], [-1, 1]) # WRONG!
```

이상적으로는 `__init__`이 받는 인수는 모두 기본값이 있는 키워드 인수여야 합니다. 즉, 사용자가 아무 인수도 전달하지 않고 추정기를 인스턴스화할 수 있어야 합니다. 인수에 합리적인 기본값이 없는 경우에는 기본값 없이 둘 수 있습니다. scikit-learn 자체에서는 하위 추정기 인수가 필수 인수인 일부 메타 추정기에서만 드물게 이런 경우가 있습니다.

대부분의 인수는 모델이나 추정기가 풀려고 하는 최적화 문제를 설명하는 하이퍼파라미터에 해당합니다. 다른 매개변수는 데이터를 저장할 캐시의 위치를 정의하는 것처럼 추정기의 동작 방식을 정의할 수 있습니다. 이런 초기 인수(또는 매개변수)는 항상 추정기가 기억합니다. 또한 이들은 “Attributes” 절이 아니라 해당 추정기의 “Parameters” 절에 문서화해야 합니다.

또한 `__init__`**이 받는 모든 키워드 인수는 인스턴스의 어트리뷰트에 대응해야 합니다**. scikit-learn은 모델 선택을 할 때 추정기에 설정할 관련 어트리뷰트를 찾기 위해 이 점에 의존합니다.

요약하면 `__init__`은 다음과 같아야 합니다:

```python
def __init__(self, param1=1, param2=2):
    self.param1 = param1
    self.param2 = param2
```

입력 검증조차 포함해 어떤 로직도 있어서는 안 되며, 매개변수를 변경해서도 안 됩니다. 이는 이상적으로는 매개변수가 리스트나 딕셔너리처럼 가변 객체가 아니어야 한다는 뜻이기도 합니다. 가변 객체라면 수정하기 전에 복사해야 합니다. 해당 로직은 매개변수를 사용하는 곳, 보통 `fit`에 두어야 합니다. 다음은 잘못된 예입니다:

```python
def __init__(self, param1=1, param2=2, param3=3):
    # WRONG: parameters should not be modified
    if param1 > 1:
        param2 += 1
    self.param1 = param1
    # WRONG: the object's attributes should have exactly the name of
    # the argument in the constructor
    self.param3 = param2
```

검증을 미루는 이유는 `__init__`에 입력 검증을 넣으면 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)") 같은 알고리즘에서 사용하는 `set_params`에서도 같은 검증을 수행해야 하기 때문입니다.

또한 끝에 `_`가 붙은 매개변수는 `__init__` **메서드 안에서 설정하지 않아야 합니다**. init 인수가 아닌 어트리뷰트에 관한 자세한 내용은 곧이어 나옵니다.

#### 학습

다음으로 하고 싶은 일은 아마 모델의 매개변수를 추정하는 것일 겁니다. 이는 `fit()` 메서드에 구현하며, 여기서 훈련이 이루어집니다. 예를 들어 선형 모델의 계수를 학습하거나 추정하는 계산이 여기에 들어갑니다.

`fit()` 메서드는 훈련 데이터를 인수로 받습니다. 비지도 학습에서는 배열 하나, 지도 학습에서는 배열 두 개일 수 있습니다. `sample_weight`처럼 훈련 데이터에 딸린 다른 메타데이터도 키워드 인수로 `fit`에 전달할 수 있습니다.

모델은 `X`와 `y`를 사용해 학습하지만 객체는 `X`와 `y`에 대한 참조를 갖지 않습니다. 하지만 미리 계산된 커널처럼 예측 메서드에서 사용하기 위해 이 데이터를 저장해야 하는 경우 등 몇 가지 예외가 있습니다.

| 매개변수 |  |
| --- | --- |
| X | (n_samples, n_features) 형상의 배열과 유사한 객체 |
| y | (n_samples,) 형상의 배열과 유사한 객체 |
| kwargs | 선택적인 데이터 의존 매개변수 |

샘플의 수, 즉 `X.shape[0]`은 `y.shape[0]`과 같아야 합니다. 이 요구 사항이 충족되지 않으면 `ValueError` 타입의 예외를 발생시켜야 합니다.

비지도 학습에서는 `y`가 무시될 수 있습니다. 하지만 지도 변환기와 비지도 변환기를 섞을 수 있는 파이프라인의 일부로 추정기를 사용할 수 있으려면, 비지도 추정기도 두 번째 위치에 `y=None` 키워드 인수를 받아야 하며 추정기는 이를 그냥 무시합니다. 같은 이유로 `fit_predict`, `fit_transform`, `score`, `partial_fit` 메서드도 구현한다면 두 번째 위치에 `y` 인수를 받아야 합니다.

이 메서드는 객체(`self`)를 반환해야 합니다. 이 패턴은 다음과 같이 IPython 세션에서 빠르게 한 줄로 작성할 수 있어 유용합니다:

```python
y_predicted = SGDClassifier(alpha=10).fit(X_train, y_train).predict(X_test)
```

알고리즘의 특성에 따라 `fit`은 추가 키워드 인수를 받기도 합니다. 하지만 데이터에 접근하기 전에 값을 지정할 수 있는 매개변수는 `__init__` 키워드 인수여야 합니다. 이상적으로 **fit 매개변수는 데이터에 직접 의존하는 변수로 제한해야 합니다**. 예를 들어 데이터 행렬 `X`로부터 미리 계산한 그람 행렬이나 유사도 행렬은 데이터에 의존합니다. 허용 오차 중지 기준 `tol`은 데이터에 직접 의존하지 않습니다(어떤 점수 함수에 따른 최적값은 아마 데이터에 의존하겠지만).

`fit`을 호출하면 이전의 `fit` 호출은 무시되어야 합니다. 일반적으로 `estimator.fit(X1)`을 호출한 다음 `estimator.fit(X2)`를 호출하는 것은 `estimator.fit(X2)`만 호출하는 것과 같아야 합니다. 하지만 `fit`이 어떤 무작위 과정에 의존하면 실제로는 그렇지 않을 수 있습니다. [random_state](../glossary.md#term-random_state)를 참고하세요. 이 규칙의 또 다른 예외는 하이퍼파라미터 `warm_start`를 지원하는 추정기에서 이를 `True`로 설정한 경우입니다. `warm_start=True`는 기본 초기화 전략을 사용하는 대신 추정기의 훈련 가능한 매개변수의 이전 상태를 재사용한다는 뜻입니다.

#### 추정된 어트리뷰트

scikit-learn의 관례에 따르면, 사용자에게 공개 어트리뷰트로 노출하려는 것 가운데 데이터로부터 추정하거나 학습한 어트리뷰트는 항상 이름 끝에 밑줄이 붙어야 합니다. 예를 들어 어떤 회귀 추정기의 계수는 `fit`이 호출된 뒤 `coef_` 어트리뷰트에 저장됩니다. 마찬가지로 과정 중에 학습하고 저장하고 싶지만 사용자에게는 노출하지 않으려는 어트리뷰트는 `_intermediate_coefs`처럼 앞에 밑줄이 있어야 합니다. 첫 번째 그룹(끝에 밑줄이 있는 것)은 “Attributes”로 문서화해야 하고, 두 번째 그룹(앞에 밑줄이 있는 것)은 문서화할 필요가 없습니다.

추정된 어트리뷰트는 `fit`을 두 번째로 호출할 때 덮어써져야 합니다.

#### 보편적인 어트리뷰트

표 형식 입력을 기대하는 추정기는 `fit` 시점에 `n_features_in_` 어트리뷰트를 설정해, 이후 [predict](../glossary.md#term-predict)나 [transform](../glossary.md#term-transform)을 호출할 때 추정기가 기대하는 특성의 수를 나타내야 합니다. 자세한 내용은 [SLEP010](https://scikit-learn-enhancement-proposals.readthedocs.io/en/latest/slep010/proposal.html)을 참고하세요.

마찬가지로 추정기에 pandas나 polars 같은 데이터프레임이 주어지면 `feature_names_in_` 어트리뷰트를 설정해 입력 데이터의 특성 이름을 나타내야 합니다. 자세한 내용은 [SLEP007](https://scikit-learn-enhancement-proposals.readthedocs.io/en/latest/slep007/proposal.html)에 있습니다. [`validate_data`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.validation.validate_data.html#sklearn.utils.validation.validate_data "(sklref에서)")를 사용하면 이 어트리뷰트가 자동으로 설정됩니다.

## 자신만의 추정기 만들기

scikit-learn과 호환되는 새 추정기를 구현하려면 위에서 설명한 scikit-learn API 외에도 알아 두어야 할 scikit-learn의 내부 요소가 몇 가지 있습니다. 인스턴스에 [`check_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.estimator_checks.check_estimator.html#sklearn.utils.estimator_checks.check_estimator "(sklref에서)")를 실행하면 추정기가 scikit-learn 인터페이스와 표준을 따르는지 확인할 수 있습니다. [`parametrize_with_checks`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.estimator_checks.parametrize_with_checks.html#sklearn.utils.estimator_checks.parametrize_with_checks "(sklref에서)") pytest 데코레이터도 사용할 수 있습니다(자세한 내용과 `pytest`와의 가능한 상호 작용은 독스트링을 참고하세요):

```python
>>> from sklearn.utils.estimator_checks import check_estimator
>>> from sklearn.tree import DecisionTreeClassifier
>>> check_estimator(DecisionTreeClassifier())  # passes
[...]
```

클래스를 scikit-learn 추정기 인터페이스와 호환되게 만드는 주된 동기는 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")나 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)") 같은 모델 평가 및 선택 도구와 함께 사용하고 싶다는 것일 수 있습니다.

아래에서 필요한 인터페이스를 자세히 설명하기 전에, 올바른 인터페이스를 더 쉽게 갖추는 두 가지 방법을 설명합니다.

프로젝트 템플릿:

scikit-learn과 호환되는 추정기를 담은 Python 패키지를 만드는 데 도움이 되는 [프로젝트 템플릿](https://github.com/scikit-learn-contrib/project-template/)을 제공합니다. 이 템플릿은 다음을 제공합니다.

- Python 패키지 디렉터리 구조를 갖춘 초기 git 저장소
- scikit-learn 추정기의 템플릿
- `parametrize_with_checks` 사용을 포함한 초기 테스트 모음
- 문서와 예제 갤러리를 컴파일하기 위한 디렉터리 구조와 스크립트
- 지속적 통합(Linux, MacOS, Windows에서의 테스트)을 관리하는 스크립트
- 시작하기부터 [PyPi](https://pypi.org/)에 게시하기까지의 지침

[`base.BaseEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.base.BaseEstimator.html#sklearn.base.BaseEstimator "(sklref에서)")와 믹스인:

scikit-learn에서는 [`isinstance`](../../python/builtins/functions.md#isinstance "(in Python v3.15)")를 확인하는 대신 “덕 타이핑”을 사용하는 경향이 있으므로, 기술적으로는 scikit-learn 클래스를 상속하지 않고도 추정기를 구현할 수 있습니다. 하지만 알맞은 믹스인을 상속하지 않으면 많은 상용구 코드를 직접 구현하고 scikit-learn의 개발에 맞춰 계속 동기화해야 하거나, 추정기가 scikit-learn 추정기와 같은 방식으로 동작하지 않을 수 있습니다. 여기서는 믹스인을 사용해 추정기를 개발하는 방법만 설명합니다. scikit-learn 믹스인을 상속하지 않고 추정기를 구현하고 싶다면 scikit-learn의 구현을 살펴봐야 합니다.

예를 들어 아래는 사용자 정의 분류기입니다. 더 많은 예제는 scikit-learn-contrib의 [프로젝트 템플릿](https://github.com/scikit-learn-contrib/project-template/blob/master/skltemplate/_template.py)에 있습니다.

올바른 MRO를 위해 상속 목록에서 믹스인은 “왼쪽에”, `BaseEstimator`는 “오른쪽에” 있어야 한다는 점에 특히 주의해야 합니다.

```python
>>> import numpy as np
>>> from sklearn.base import BaseEstimator, ClassifierMixin
>>> from sklearn.utils.validation import validate_data, check_is_fitted
>>> from sklearn.utils.multiclass import unique_labels
>>> from sklearn.metrics import euclidean_distances
>>> class TemplateClassifier(ClassifierMixin, BaseEstimator):
...
...     def __init__(self, demo_param='demo'):
...         self.demo_param = demo_param
...
...     def fit(self, X, y):
...
...         # Check that X and y have correct shape, set n_features_in_, etc.
...         X, y = validate_data(self, X, y)
...         # Store the classes seen during fit
...         self.classes_ = unique_labels(y)
...
...         self.X_ = X
...         self.y_ = y
...         # Return the classifier
...         return self
...
...     def predict(self, X):
...
...         # Check if fit has been called
...         check_is_fitted(self)
...
...         # Input validation
...         X = validate_data(self, X, reset=False)
...
...         closest = np.argmin(euclidean_distances(X, self.X_), axis=1)
...         return self.y_[closest]
```

그리고 위의 추정기가 모든 공통 검사를 통과하는지 확인할 수 있습니다:

```python
>>> from sklearn.utils.estimator_checks import check_estimator
>>> check_estimator(TemplateClassifier())  # passes
```

### get_params와 set_params

모든 scikit-learn 추정기에는 `get_params`와 `set_params` 함수가 있습니다.

`get_params` 함수는 인수를 받지 않으며, 추정기의 `__init__` 매개변수와 그 값을 담은 딕셔너리를 반환합니다.

이 함수는 키워드 인수 `deep` 하나를 받습니다. 이 인수는 메서드가 하위 추정기의 매개변수를 반환해야 하는지를 결정하는 불리언 값입니다(메타 추정기에만 해당합니다). `deep`의 기본값은 `True`입니다. 예를 들어 다음 추정기를 생각해 봅시다:

```python
>>> from sklearn.base import BaseEstimator
>>> from sklearn.linear_model import LogisticRegression
>>> class MyEstimator(BaseEstimator):
...     def __init__(self, subestimator=None, my_extra_param="random"):
...         self.subestimator = subestimator
...         self.my_extra_param = my_extra_param
```

`deep` 매개변수는 `subestimator`의 매개변수를 보고할지를 제어합니다. 따라서 `deep=True`이면 출력은 다음과 같습니다:

```python
>>> my_estimator = MyEstimator(subestimator=LogisticRegression())
>>> for param, value in my_estimator.get_params(deep=True).items():
...     print(f"{param} -> {value}")
my_extra_param -> random
subestimator__C -> deprecated
subestimator__alpha -> 1.0
subestimator__class_weight -> None
subestimator__dual -> deprecated
subestimator__fit_intercept -> True
subestimator__intercept_scaling -> deprecated
subestimator__l1_ratio -> 0.0
subestimator__max_iter -> 100
subestimator__random_state -> None
subestimator__solver -> auto
subestimator__tol -> 0.0001
subestimator__verbose -> 0
subestimator__warm_start -> False
subestimator -> LogisticRegression()
```

메타 추정기가 여러 하위 추정기를 받는 경우, 그 하위 추정기에는 이름이 있는 경우가 많습니다(예: [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)") 객체의 이름 있는 단계). 이때 키는 `<name>__alpha`, `<name>__class_weight` 등이 되어야 합니다.

`deep=False`이면 출력은 다음과 같습니다:

```python
>>> for param, value in my_estimator.get_params(deep=False).items():
...     print(f"{param} -> {value}")
my_extra_param -> random
subestimator -> LogisticRegression()
```

반면 `set_params`는 `__init__`의 매개변수를 키워드 인수로 받아 `'parameter': value` 형태의 딕셔너리로 풀고, 이 딕셔너리를 사용해 추정기의 매개변수를 설정합니다. 추정기 자신을 반환합니다.

[`set_params`](https://scikit-learn.org/stable/modules/generated/sklearn.base.BaseEstimator.html#sklearn.base.BaseEstimator.set_params "(sklref에서)") 함수는 예를 들어 그리드 서치 중에 매개변수를 설정하는 데 사용됩니다.

### 복제

이미 언급했듯이 생성자 인수가 가변이면 수정하기 전에 복사해야 합니다. 이는 추정기인 생성자 인수에도 적용됩니다. 그래서 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)") 같은 메타 추정기는 주어진 추정기를 수정하기 전에 사본을 만듭니다.

하지만 scikit-learn에서 추정기를 복사하면 생성자 인수만 복사된 학습되지 않은 추정기를 얻습니다(메타데이터 라우팅처럼 특정 내부 장치와 관련된 어트리뷰트 등 일부 예외가 있습니다).

이 동작을 담당하는 함수는 [`clone`](https://scikit-learn.org/stable/modules/generated/sklearn.base.clone.html#sklearn.base.clone "(sklref에서)")입니다.

추정기는 `base.BaseEstimator.__sklearn_clone__` 메서드를 재정의해 [`base.clone`](https://scikit-learn.org/stable/modules/generated/sklearn.base.clone.html#sklearn.base.clone "(sklref에서)")의 동작을 사용자 지정할 수 있습니다. `__sklearn_clone__`은 추정기의 인스턴스를 반환해야 합니다. `__sklearn_clone__`은 추정기에 [`base.clone`](https://scikit-learn.org/stable/modules/generated/sklearn.base.clone.html#sklearn.base.clone "(sklref에서)")이 호출될 때 추정기가 어떤 상태를 유지해야 하는 경우에 유용합니다. 예를 들어 [`FrozenEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.frozen.FrozenEstimator.html#sklearn.frozen.FrozenEstimator "(sklref에서)")가 이를 활용합니다.

### 추정기 유형

(메타 추정기가 아닌) 단순 추정기 중 가장 일반적인 유형은 변환기, 분류기, 회귀기, 군집화 알고리즘입니다.

**변환기** 는 [`TransformerMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.TransformerMixin.html#sklearn.base.TransformerMixin "(sklref에서)")을 상속하고 `transform` 메서드를 구현합니다. 입력을 받아 어떤 방식으로 변환하는 추정기입니다. 입력 샘플의 수를 절대 변경하면 안 되며, `transform`의 출력은 주어진 순서 그대로 입력 샘플에 대응해야 합니다.

**회귀기** 는 [`RegressorMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.RegressorMixin.html#sklearn.base.RegressorMixin "(sklref에서)")을 상속하고 `predict` 메서드를 구현합니다. `fit` 메서드에서 숫자형 `y`를 받아야 합니다. 회귀기는 [`score`](https://scikit-learn.org/stable/modules/generated/sklearn.base.RegressorMixin.html#sklearn.base.RegressorMixin.score "(sklref에서)") 메서드에서 기본적으로 [`r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)")를 사용합니다.

**분류기** 는 [`ClassifierMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.ClassifierMixin.html#sklearn.base.ClassifierMixin "(sklref에서)")을 상속합니다. 해당하는 경우 분류기는 `decision_function`을 구현해 원시 결정값을 반환할 수 있으며, `predict`는 이를 바탕으로 결정을 내릴 수 있습니다. 확률 계산을 지원한다면 `predict_proba`와 `predict_log_proba`도 구현할 수 있습니다.

분류기는 `fit`에서 문자열 또는 정수의 시퀀스(리스트, 배열)인 `y`(타깃) 인수를 받아야 합니다. 클래스 레이블이 연속된 정수 범위라고 가정하면 안 되며, 대신 클래스 목록을 `classes_` 어트리뷰트나 프로퍼티에 저장해야 합니다. 이 어트리뷰트에 있는 클래스 레이블의 순서는 `predict_proba`, `predict_log_proba`, `decision_function`이 값을 반환하는 순서와 일치해야 합니다. 이를 달성하는 가장 쉬운 방법은 다음을:

```python
self.classes_, y = np.unique(y, return_inverse=True)
```

`fit`에 넣는 것입니다. 이렇게 하면 레이블이 아니라 [0, `n_classes`) 범위의 클래스 인덱스를 담은 새 `y`를 반환합니다.

분류기의 `predict` 메서드는 `classes_`에 있는 클래스 레이블을 담은 배열을 반환해야 합니다. `decision_function`을 구현하는 분류기에서는 다음과 같이 할 수 있습니다:

```python
def predict(self, X):
    D = self.decision_function(X)
    return self.classes_[np.argmax(D, axis=1)]
```

[`multiclass`](https://scikit-learn.org/stable/api/sklearn.utils.html "(sklref에서)") 모듈에는 다중 클래스 및 다중 레이블 문제를 다루는 데 유용한 함수가 있습니다.

**군집화 알고리즘** 은 [`ClusterMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.ClusterMixin.html#sklearn.base.ClusterMixin "(sklref에서)")을 상속합니다. 이상적으로는 `fit` 메서드에서 `y` 매개변수를 받아야 하지만 무시해야 합니다. 군집화 알고리즘은 각 샘플에 할당된 레이블을 저장하는 `labels_` 어트리뷰트를 설정해야 합니다. 해당하는 경우 새로 주어진 샘플에 할당된 레이블을 반환하는 `predict` 메서드도 구현할 수 있습니다.

메타 추정기 등에서 주어진 추정기의 유형을 확인해야 한다면, 변환기의 경우 주어진 객체가 `transform` 메서드를 구현하는지 확인하고, 그 밖의 경우 [`is_classifier`](https://scikit-learn.org/stable/modules/generated/sklearn.base.is_classifier.html#sklearn.base.is_classifier "(sklref에서)")나 [`is_regressor`](https://scikit-learn.org/stable/modules/generated/sklearn.base.is_regressor.html#sklearn.base.is_regressor "(sklref에서)") 같은 도우미 함수를 사용할 수 있습니다.

### 추정기 태그

참고

scikit-learn은 0.21 버전에서 추정기 태그를 비공개 API로 도입했으며 주로 테스트에서 사용했습니다. 하지만 시간이 지나면서 태그가 확장되었고 많은 서드파티 개발자도 이를 사용해야 하게 되었습니다. 그래서 1.6 버전에서 태그 API를 개편해 공개 API로 제공했습니다.

추정기 태그는 희소 행렬 지원, 지원하는 출력 타입, 지원하는 메서드 같은 추정기의 기능을 프로그램으로 검사할 수 있게 하는 추정기의 주석입니다. 추정기 태그는 `__sklearn_tags__` 메서드가 반환하는 [`Tags`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.Tags.html#sklearn.utils.Tags "(sklref에서)")의 인스턴스입니다. 이 태그는 [`is_regressor`](https://scikit-learn.org/stable/modules/generated/sklearn.base.is_regressor.html#sklearn.base.is_regressor "(sklref에서)"), 그리고 [`check_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.estimator_checks.check_estimator.html#sklearn.utils.estimator_checks.check_estimator "(sklref에서)")와 [`parametrize_with_checks`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.estimator_checks.parametrize_with_checks.html#sklearn.utils.estimator_checks.parametrize_with_checks "(sklref에서)")가 실행하는 공통 검사 등 여러 곳에서 사용됩니다. 공통 검사에서는 태그가 어떤 검사를 실행하고 어떤 입력 데이터가 적절한지를 결정합니다. 태그는 추정기의 매개변수나 심지어 시스템 아키텍처에 따라 달라질 수 있어 일반적으로 런타임에만 결정할 수 있으며, 따라서 클래스 어트리뷰트가 아니라 인스턴스 어트리뷰트입니다. 개별 태그에 관한 자세한 내용은 [`Tags`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.Tags.html#sklearn.utils.Tags "(sklref에서)")를 참고하세요.

각 태그의 기본값이 특정 추정기의 요구에 꼭 맞을 가능성은 낮습니다. 추정기 태그의 새 값을 반환하는 `__sklearn_tags__()` 메서드를 정의해 기본값을 변경할 수 있습니다. 예를 들면 다음과 같습니다:

```python
class MyMultiOutputEstimator(BaseEstimator):

    def __sklearn_tags__(self):
        tags = super().__sklearn_tags__()
        tags.target_tags.single_output = False
        tags.non_deterministic = True
        return tags
```

기존 집합에 새 태그를 추가하고 싶다면 [`Tags`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.Tags.html#sklearn.utils.Tags "(sklref에서)")의 새 서브클래스를 만들 수 있습니다. 자식 클래스에 추가하는 모든 어트리뷰트에는 기본값이 있어야 합니다. 다음과 같은 형태가 될 수 있습니다:

```python
from dataclasses import dataclass, fields

@dataclass
class MyTags(Tags):
    my_tag: bool = True

class MyEstimator(BaseEstimator):
    def __sklearn_tags__(self):
        tags_orig = super().__sklearn_tags__()
        as_dict = {
            field.name: getattr(tags_orig, field.name)
            for field in fields(tags_orig)
        }
        tags = MyTags(**as_dict)
        tags.my_tag = True
        return tags
```

## `set_output`을 위한 개발자 API

[SLEP018](https://scikit-learn-enhancement-proposals.readthedocs.io/en/latest/slep018/proposal.html)에 따라 scikit-learn은 변환기가 pandas DataFrame을 출력하도록 설정하는 `set_output` API를 도입했습니다. 변환기가 [get_feature_names_out](../glossary.md#term-get_feature_names_out)을 정의하고 [`base.TransformerMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.TransformerMixin.html#sklearn.base.TransformerMixin "(sklref에서)")의 서브클래스이면 `set_output` API가 자동으로 정의됩니다. [get_feature_names_out](../glossary.md#term-get_feature_names_out)은 pandas 출력의 열 이름을 얻는 데 사용됩니다.

[`base.OneToOneFeatureMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.OneToOneFeatureMixin.html#sklearn.base.OneToOneFeatureMixin "(sklref에서)")과 [`base.ClassNamePrefixFeaturesOutMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.ClassNamePrefixFeaturesOutMixin.html#sklearn.base.ClassNamePrefixFeaturesOutMixin "(sklref에서)")은 [get_feature_names_out](../glossary.md#term-get_feature_names_out)을 정의하는 데 도움이 되는 믹스인입니다. [`base.OneToOneFeatureMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.OneToOneFeatureMixin.html#sklearn.base.OneToOneFeatureMixin "(sklref에서)")은 [`StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")처럼 변환기의 입력 특성과 출력 특성이 일대일로 대응할 때 유용합니다. [`base.ClassNamePrefixFeaturesOutMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.ClassNamePrefixFeaturesOutMixin.html#sklearn.base.ClassNamePrefixFeaturesOutMixin "(sklref에서)")은 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")처럼 변환기가 자체적인 출력 특성 이름을 생성해야 할 때 유용합니다.

사용자 정의 서브클래스를 정의할 때 `auto_wrap_output_keys=None`을 설정하면 `set_output` API를 사용하지 않을 수 있습니다:

```python
class MyTransformer(TransformerMixin, BaseEstimator, auto_wrap_output_keys=None):

    def fit(self, X, y=None):
        return self
    def transform(self, X, y=None):
        return X
    def get_feature_names_out(self, input_features=None):
        ...
```

`auto_wrap_output_keys`의 기본값은 `("transform",)`이며, `fit_transform`과 `transform`을 자동으로 감쌉니다. `TransformerMixin`은 `__init_subclass__` 메커니즘을 사용해 `auto_wrap_output_keys`를 소비하고 다른 모든 키워드 인수를 상위 클래스에 전달합니다. 상위 클래스의 `__init_subclass__`는 `auto_wrap_output_keys`에 의존하면 **안 됩니다**.

`transform`에서 여러 배열을 반환하는 변환기의 경우, 자동 감싸기는 첫 번째 배열만 감싸고 다른 배열은 변경하지 않습니다.

자세한 내용은 [사용자 안내서](../modules/df_output_transform.md#df-output-transform)를, API 사용 방법의 예제는 [Introducing the set_output API](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_set_output.html#sphx-glr-auto-examples-miscellaneous-plot-set-output-py "(sklref에서)")를 참고하세요.

## `check_is_fitted`를 위한 개발자 API

기본적으로 [`check_is_fitted`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.validation.check_is_fitted.html#sklearn.utils.validation.check_is_fitted "(sklref에서)")는 인스턴스에 `coef_`처럼 끝에 밑줄이 있는 어트리뷰트가 있는지 확인합니다. 추정기는 입력을 받지 않고 불리언을 반환하는 `__sklearn_is_fitted__` 메서드를 구현해 이 동작을 변경할 수 있습니다. 이 메서드가 있으면 [`check_is_fitted`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.validation.check_is_fitted.html#sklearn.utils.validation.check_is_fitted "(sklref에서)")는 단순히 그 출력을 반환합니다.

API 사용 방법의 예제는 [__sklearn_is_fitted__ as Developer API](https://scikit-learn.org/stable/auto_examples/developing_estimators/sklearn_is_fitted.html#sphx-glr-auto-examples-developing-estimators-sklearn-is-fitted-py "(sklref에서)")를 참고하세요.

## HTML 표현을 위한 개발자 API

경고

HTML 표현 API는 실험적이며 변경될 수 있습니다.

[`BaseEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.base.BaseEstimator.html#sklearn.base.BaseEstimator "(sklref에서)")를 상속하는 추정기는 Jupyter 노트북 같은 대화형 프로그래밍 환경에서 자신의 HTML 표현을 표시합니다. 예를 들어 다음 HTML 다이어그램을 표시할 수 있습니다:

```python
from sklearn.base import BaseEstimator

BaseEstimator()
```

원시 HTML 표현은 추정기 인스턴스에 [`estimator_html_repr`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.estimator_html_repr.html#sklearn.utils.estimator_html_repr "(sklref에서)") 함수를 호출해 얻습니다.

추정기 문서로 연결되는 URL(즉 “?” 아이콘을 클릭할 때)을 사용자 지정하려면 `_doc_link_module`과 `_doc_link_template` 어트리뷰트를 재정의하세요. 추가로 `_doc_link_url_param_generator` 메서드를 제공할 수 있습니다. `_doc_link_module`은 추정기를 담은 (최상위) 모듈의 이름으로 설정합니다. 값이 최상위 모듈 이름과 일치하지 않으면 HTML 표현에 문서 링크가 포함되지 않습니다. scikit-learn 추정기에서는 `"sklearn"`으로 설정되어 있습니다.

`_doc_link_template`은 최종 URL을 구성하는 데 사용됩니다. 기본적으로 `estimator_module`(추정기를 담은 모듈의 전체 이름)과 `estimator_name`(추정기의 클래스 이름)이라는 두 변수를 포함할 수 있습니다. 더 많은 변수가 필요하면 변수와 그 값의 딕셔너리를 반환하는 `_doc_link_url_param_generator` 메서드를 구현해야 합니다. 이 딕셔너리는 `_doc_link_template`을 렌더링하는 데 사용됩니다.

## 코딩 지침

다음은 scikit-learn에 포함할 새 코드를 어떻게 작성해야 하는지에 관한 지침이며, 외부 프로젝트에서 채택하기에도 적절할 수 있습니다. 물론 특수한 경우가 있고 이 규칙에는 예외가 있을 것입니다. 하지만 새 코드를 제출할 때 이 규칙을 따르면 리뷰가 쉬워져 새 코드를 더 짧은 시간에 통합할 수 있습니다.

서식이 통일된 코드는 코드 소유권을 공유하기 쉽게 합니다. scikit-learn 프로젝트는 코드의 서식과 들여쓰기 방법을 자세히 설명하는 [PEP8](https://www.python.org/dev/peps/pep-0008)의 공식 Python 지침을 충실히 따르려고 합니다. 이 문서를 읽고 따라 주세요.

이에 더해 다음 지침을 추가합니다.

- 클래스가 아닌 이름에서는 밑줄로 단어를 구분합니다. `nsamples`가 아니라 `n_samples`로 씁니다.
- 한 줄에 여러 문을 쓰지 않습니다. 제어 흐름 문(`if`/`for`) 뒤에는 줄을 바꾸는 것이 좋습니다.
- 절대 임포트를 사용합니다.
- 단위 테스트에서는 클라이언트 코드와 똑같이 임포트해야 합니다. `sklearn.foo.bar.baz`에 구현된 클래스나 함수를 `sklearn.foo`가 내보낸다면, 테스트는 `sklearn.foo`에서 임포트해야 합니다.
- **어떤 경우에도** `import *`**를 사용하지 마세요**. [공식 Python 권장 사항](https://docs.python.org/3.1/howto/doanddont.html#at-module-level)에서는 이를 해로운 것으로 봅니다. 기호의 출처가 더 이상 명시적으로 참조되지 않아 코드를 읽기 어려워지지만, 가장 중요한 점은 scikit-learn의 버그를 자동으로 찾기 위해 [pyflakes](https://divmod.readthedocs.io/en/latest/products/pyflakes.html) 같은 정적 분석 도구를 사용하지 못하게 된다는 것입니다.
- 모든 독스트링에서 [numpy 독스트링 표준](https://numpydoc.readthedocs.io/en/latest/format.html#docstring-standard)을 사용합니다.
- 해당하는 경우 [`sklearn.utils`](https://scikit-learn.org/stable/api/sklearn.utils.html#module-sklearn.utils "(sklref에서)") 모듈의 검증 도구와 스크립트를 사용합니다. 개발자가 사용할 수 있는 유틸리티 루틴의 개요는 아래 절과 [개발자를 위한 유틸리티](utilities.md#developers-utils) 페이지에서 볼 수 있습니다.
- 가치를 더하는 인라인 주석만 작성하고 뻔한 내용은 쓰지 않습니다. “무엇”보다 “왜”를 설명하세요.

좋은 코드의 예는 [여기](https://gist.github.com/nateGeorge/5455d2c57fb33c1ae04706f2dc4fee01)에서 볼 수 있습니다.

참고

scikit-learn 코드베이스의 현재 상태가 이 지침을 모두 따르는 것은 아니지만, 모든 새 기여에 이 제약을 적용하면 전체 코드베이스의 품질이 올바른 방향으로 나아갈 것으로 기대합니다.

### 입력 검증

[`sklearn.utils`](https://scikit-learn.org/stable/api/sklearn.utils.html#module-sklearn.utils "(sklref에서)") 모듈에는 입력 검증과 변환을 위한 다양한 함수가 있습니다. 때로는 검증에 `np.asarray`로 충분합니다. `np.asanyarray`나 `np.atleast_2d`는 사용하지 *마세요*. 이들은 API가 다른 NumPy의 `np.matrix`를 통과시키기 때문입니다(예: `*`는 `np.matrix`에서는 내적을 뜻하지만 `np.ndarray`에서는 아다마르 곱을 뜻합니다).

다른 경우에는 scikit-learn API 함수에 전달되는 모든 배열과 유사한 인수에 대해 반드시 [`check_array`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.check_array.html#sklearn.utils.check_array "(sklref에서)")를 호출하세요. 사용할 정확한 매개변수는 주로 `scipy.sparse` 행렬을 받아야 하는지, 받는다면 어떤 것을 받아야 하는지에 따라 달라집니다.

자세한 내용은 [개발자를 위한 유틸리티](utilities.md#developers-utils) 페이지를 참고하세요.

### 난수

코드가 난수 생성기에 의존한다면 `numpy.random.random()`이나 비슷한 루틴을 사용하지 마세요. 오류 검사의 재현성을 보장하려면 루틴이 `random_state` 키워드를 받고 이를 사용해 `numpy.random.RandomState` 객체를 만들어야 합니다. [개발자를 위한 유틸리티](utilities.md#developers-utils)의 [`sklearn.utils.check_random_state`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.check_random_state.html#sklearn.utils.check_random_state "(sklref에서)")를 참고하세요.

다음은 위 지침 중 일부를 사용하는 간단한 코드 예제입니다:

```python
from sklearn.utils import check_array, check_random_state

def choose_random_sample(X, random_state=0):
    """Choose a random point from X.

    Parameters
    ----------
    X : array-like of shape (n_samples, n_features)
        An array representing the data.
    random_state : int or RandomState instance, default=0
        The seed of the pseudo random number generator that selects a
        random sample. Pass an int for reproducible output across multiple
        function calls.
        See :term:`Glossary <random_state>`.

    Returns
    -------
    x : ndarray of shape (n_features,)
        A random point selected from X.
    """
    X = check_array(X)
    random_state = check_random_state(random_state)
    i = random_state.randint(X.shape[0])
    return X[i]
```

독립된 함수가 아니라 추정기에서 무작위성을 사용한다면 몇 가지 추가 지침이 적용됩니다.

먼저 추정기는 `__init__`에서 기본값이 `None`인 `random_state` 인수를 받아야 합니다. 이 인수의 값을 **수정하지 않은 채** `random_state` 어트리뷰트에 저장해야 합니다. `fit`은 이 어트리뷰트에 대해 `check_random_state`를 호출해 실제 난수 생성기를 얻을 수 있습니다. 어떤 이유로 `fit` 이후에도 무작위성이 필요하다면 난수 생성기를 `random_state_` 어트리뷰트에 저장해야 합니다. 다음 예제를 보면 명확해집니다:

```python
class GaussianNoise(BaseEstimator, TransformerMixin):
    """This estimator ignores its input and returns random Gaussian noise.

    It also does not adhere to all scikit-learn conventions,
    but showcases how to handle randomness.
    """

    def __init__(self, n_components=100, random_state=None):
        self.random_state = random_state
        self.n_components = n_components

    # the arguments are ignored anyway, so we make them optional
    def fit(self, X=None, y=None):
        self.random_state_ = check_random_state(self.random_state)

    def transform(self, X):
        n_samples = X.shape[0]
        return self.random_state_.randn(n_samples, self.n_components)
```

이렇게 구성하는 이유는 재현성입니다. 추정기를 같은 데이터에 두 번 `fit`하면 두 번 모두 동일한 모델을 만들어야 하므로, 검증은 `__init__`이 아니라 `fit`에서 합니다.

### 테스트의 수치 단언

연속 값 배열이 거의 같은지 단언할 때는 `sklearn.utils._testing.assert_allclose`를 사용하세요.

상대 허용 오차는 제공된 배열의 dtype으로부터 자동으로 추론되지만(특히 float32와 float64 dtype의 경우) `rtol`로 재정의할 수 있습니다.

0인 요소로 이루어진 배열을 비교할 때는 `atol`로 절대 허용 오차에 0이 아닌 값을 제공하세요.

자세한 내용은 `sklearn.utils._testing.assert_allclose`의 독스트링을 참고하세요.
