<!-- 원문: https://scikit-learn.org/stable/glossary.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 일반 용어 및 API 요소 용어집

이 용어집은 사용자와 기여자를 위한 참조를 제공하면서, Scikit-learn과 그 API에 적용되는 암묵적인 관례와 명시적인 관례를 확정적으로 나타내고자 합니다. 개념을 설명하고, 그에 해당하는 API를 자세히 설명하거나 이를 설명하는 문서의 다른 관련 부분으로 링크하는 것을 목표로 합니다. API 참조와 사용자 안내서에서 용어집 항목으로 링크하면 중복과 불일치를 최소화할 수 있습니다.

먼저 일반적인 개념(그리고 다른 곳에 맞지 않는 개념)을 나열하지만, 관련 용어의 더 구체적인 모음은 아래에 나열되어 있습니다: [클래스 API와 추정기 유형](#glossary-estimator-types), [메타데이터 라우팅](#glossary-metadata-routing), [콜백](#glossary-callbacks), [타깃 유형](#glossary-target-types), [메서드](#glossary-methods), [매개변수](#glossary-parameters), [어트리뷰트](#glossary-attributes), [데이터와 샘플 속성](#glossary-sample-props).

## 일반 개념

**1d**

**1차원 배열(1d array)**
  1차원 배열입니다. `.shape`의 길이가 1인 NumPy 배열입니다. 벡터입니다.

**2d**

**2차원 배열(2d array)**
  2차원 배열입니다. `.shape`의 길이가 2인 NumPy 배열입니다. 행렬을 나타내는 경우가 많습니다.

**API**
  Scikit-learn에 구현된 추정기의 *구체적인* 인터페이스와, 이 용어집과 [기여자 문서의 개요](https://scikit-learn.org/stable/developers/develop.html#api-overview "(sklref에서)")에서 설명하는 추정기 유형 전반의 *일반화된* 관례를 모두 가리킵니다.

  Scikit-learn의 공개 API를 구성하는 구체적인 인터페이스는 대부분 [API Reference](https://scikit-learn.org/stable/api/index.html#api-ref)에 문서화되어 있습니다. 하지만 덜 형식적으로는, 접근하는 데 필요한 식별자 중 `_`로 시작하는 것이 없으면 무엇이든 공개 API로 간주합니다. 일반적으로 공개 API의 모든 객체에 대해 [하위 호환성](#term-backwards-compatibility)을 유지하려고 합니다.

  `_`로 시작하는 함수, 모듈, 메서드를 포함한 비공개 API는 안정적임을 보장하지 않습니다.

**유사 배열(array-like)**
  Scikit-learn 추정기와 함수에 대한 *입력*의 가장 일반적인 데이터 형식입니다. 유사 배열은 [`numpy.asarray`](https://numpy.org/doc/stable/reference/generated/numpy.asarray.html#numpy.asarray "(numpyref에서)")가 적절한 dtype(보통 숫자)의 적절한 형상(보통 1차원 또는 2차원)의 배열을 만드는 모든 타입의 객체입니다.

  여기에는 다음이 포함됩니다.

  - numpy 배열
  - 숫자의 리스트
  - 어떤 고정된 길이 k에 대해 길이가 k인 숫자 리스트의 리스트
  - 모든 열이 숫자인 [`pandas.DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")
  - 숫자 [`pandas.Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")

  그 밖의 배열 API 입력. 단, 이를 사용하는 권장 방법은 [배열 API 지원(실험적)](modules/array_api.md#array-api)을 참고하세요.

  - ‘cpu’ 장치에 있는 [PyTorch](https://pytorch.org/) 텐서
  - [JAX](https://docs.jax.dev/en/latest/index.html) 배열

  다음은 제외됩니다.

  - a [sparse matrix](#term-sparse-matrix)
  - 희소 배열
  - 이터레이터
  - 제너레이터

  scikit-learn 추정기와 함수의 *출력*(예: 예측)은 일반적으로 배열이나 희소 행렬, 또는 (다중 출력 [`tree.DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)")의 `predict_proba`에서처럼) 이들의 리스트여야 한다는 점에 유의하세요. `predict()`가 리스트나 `pandas.Series`를 반환하는 추정기는 유효하지 않습니다.

**어트리뷰트(attribute)**

**어트리뷰트(attributes)**
  어트리뷰트는 주로 학습 중에 모델 정보가 추정기에 저장되는 방식을 가리키는 데 사용합니다. 추정기 인스턴스에 저장되는 모든 공개 어트리뷰트는 [fit](#term-fit)이나 [partial_fit](#term-partial_fit)에서 설정되는 경우 알파벳 문자로 시작하고 밑줄 하나로 끝나야 합니다. 이것이 추정기의 *Attributes* 문서에 설명되는 것입니다. 어트리뷰트에 저장되는 정보는 보통 예측이나 변환에 사용하는 충분 통계량이거나, [labels_](#term-labels_)나 [embedding_](#term-embedding_) 같은 [변환적](#term-transductive) 출력이거나, [feature_importances_](#term-feature_importances_) 같은 진단 데이터입니다. 일반적인 어트리뷰트는 [아래](#glossary-attributes)에 나열되어 있습니다.

  공개 어트리뷰트는 생성자 [매개변수](#term-parameter)와 이름이 같고 뒤에 `_`가 붙을 수 있습니다. 이는 사용자 입력의 검증되거나 추정된 버전을 저장하는 데 사용됩니다. 예를 들어 [`decomposition.PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")는 `n_components` 매개변수로 생성합니다. PCA는 이 매개변수와 다른 매개변수 및 데이터로부터 `n_components_` 어트리뷰트를 추정합니다.

  예측/변환 등에 사용되는 추가 비공개 어트리뷰트도 학습할 때 설정될 수 있습니다. 이들은 밑줄 하나로 시작하며, 공개적으로 접근하기에 안정적임을 보장하지 않습니다.

  밑줄로 끝나지 않는 추정기 인스턴스의 공개 어트리뷰트는 이름이 같은 `__init__` [매개변수](#term-parameter)의 수정되지 않은 저장된 값이어야 합니다. 이 동등성 때문에 이들은 추정기의 *Parameters* 문서에 설명됩니다.

**하위 호환성(backwards compatibility)**
  일반적으로 릴리스 사이에 하위 호환성을 유지하려고 하지만(즉 인터페이스와 동작을 확장할 수는 있지만 변경하거나 제거하지는 않음), 몇 가지 예외가 있습니다.

  **공개 API만 해당**
    비공개 식별자(`_`로 시작하는 것)를 통해 접근하는 객체의 동작은 버전 사이에 임의로 변경될 수 있습니다.

  **문서화된 대로**
    일반적으로 사용자가 문서화된 매개변수 타입과 범위를 지켰다고 가정합니다. 문서에서 리스트를 요구하는데 사용자가 튜플을 제공하면 버전 사이에 일관된 동작을 보장하지 않습니다.

  **사용 중단**
    동작은 [사용 중단](#term-deprecation) 기간(보통 두 릴리스 동안) 이후 변경될 수 있습니다. 경고는 Python의 [`warnings`](../python/library/warnings.md#module-warnings "(in Python v3.15)") 모듈을 사용해 발생합니다.

  **키워드 인수**
    모든 선택적 매개변수([fit](#term-fit)과 비슷한 메서드의 X와 y 제외)가 키워드 인수로만 전달되며 위치 순서가 바뀔 수 있다고 가정하는 경우가 있습니다.

  **버그 수정과 개선**
    버그 수정과 (덜 자주) 개선은 같은 데이터와 [random_state](#term-random_state)로 훈련한 추정기의 예측을 포함해 추정기의 동작을 바꿀 수 있습니다. 이런 일이 발생하면 변경 로그에 명확하게 기록하려고 합니다.

  **직렬화**
    한 버전에서 추정기를 pickle로 저장했을 때 다음 버전에서 동등한 모델로 언피클할 수 있다는 보장은 하지 않습니다. (sklearn 패키지의 추정기에서는 우연히 작동하더라도 이런 언피클을 시도하면 경고가 발생합니다.) [보안 및 유지 관리 제한 사항](model_persistence.md#persistence-limitations)을 참고하세요.

  **[`utils.estimator_checks.check_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.estimator_checks.check_estimator.html#sklearn.utils.estimator_checks.check_estimator "(sklref에서)")**
    추정기 검사에 대해서는 제한적인 하위 호환성을 보장합니다. 이 함수로 테스트하는 추정기에 추가 요구 사항을 더할 수 있으며, 보통 비공식적으로 가정했지만 공식적으로 테스트하지 않았던 경우입니다.

  사용자와의 이런 비공식 계약에도 불구하고, 소프트웨어는 라이선스에 명시된 대로 있는 그대로 제공됩니다. 릴리스에서 하위 호환되지 않는 변경 사항이 의도치 않게 도입되면, 이를 소프트웨어 회귀라고 합니다.

**콜러블(callable)**
  `__call__` 메서드를 구현하는 함수, 클래스 또는 객체입니다. [callable()](https://docs.python.org/3/library/functions.html#callable)의 인수로 전달했을 때 True를 반환하는 모든 것입니다.

**범주형 특성(categorical feature)**
  범주형 또는 명목형 [특성](#term-feature)은 데이터 모집단 전체에서 유한한 이산값 집합을 갖는 특성입니다. 보통 정수나 문자열의 열로 표현됩니다. 대부분의 scikit-learn 추정기는 문자열을 거부하며, 정수는 순서형이나 횟수값으로 취급합니다. 대부분의 추정기에서 사용하려면 범주형 변수를 원-핫 인코딩해야 합니다. 주목할 만한 예외로는 랜덤 포레스트와 그레이디언트 부스팅 모델 같은 트리 기반 모델이 있으며, 이들은 정수로 코딩된 범주형 변수에서 더 잘, 더 빠르게 작동하는 경우가 많습니다. [`OrdinalEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OrdinalEncoder.html#sklearn.preprocessing.OrdinalEncoder "(sklref에서)")는 문자열 값 범주형 특성을 순서형 정수로 인코딩하는 데 도움이 되며, [`OneHotEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder "(sklref에서)")는 범주형 특성을 원-핫 인코딩하는 데 사용할 수 있습니다. 범주형 특성 인코딩과 관련된 도구는 [범주형 특성 인코딩하기](modules/preprocessing.md#preprocessing-categorical-features)와 [categorical-encoding](https://github.com/scikit-learn-contrib/category_encoders) 패키지도 참고하세요.

**복제(clone)**

**복제됨(cloned)**
  [`clone`](https://scikit-learn.org/stable/modules/generated/sklearn.base.clone.html#sklearn.base.clone "(sklref에서)")을 사용해 [추정기 인스턴스](#term-estimator-instance)를 복사하고, 학습된 [어트리뷰트](#term-attributes) 없이 [매개변수](#term-parameters)가 똑같은 새 인스턴스를 만드는 것입니다.

  `fit`을 호출하면 [메타 추정기](#term-meta-estimator)는 보통 감싼 추정기 인스턴스를 복제한 다음 복제된 인스턴스를 학습시킵니다. (레거시 이유로 인한 예외로는 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")과 [`FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")이 있습니다.)

  추정기의 `random_state` 매개변수가 정수이면(또는 추정기에 `random_state` 매개변수가 없으면) *정확한 복제본*이 반환됩니다. 즉 복제본과 원래 추정기는 정확히 같은 결과를 냅니다. 그렇지 않으면 *통계적 복제본*이 반환됩니다. 즉 복제본은 원래 추정기와 다른 결과를 낼 수 있습니다. 자세한 내용은 [무작위성 제어하기](common_pitfalls.md#randomness)에서 찾을 수 있습니다.

**공통 테스트(common tests)**
  기본 API 관례를 준수하는지 확인하기 위해 Scikit-learn의 거의 모든 추정기 클래스에서 실행되는 테스트를 가리킵니다. 외부에서는 [`utils.estimator_checks.check_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.estimator_checks.check_estimator.html#sklearn.utils.estimator_checks.check_estimator "(sklref에서)")나 [`utils.estimator_checks.parametrize_with_checks`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.estimator_checks.parametrize_with_checks.html#sklearn.utils.estimator_checks.parametrize_with_checks "(sklref에서)")를 통해 사용할 수 있으며, 구현의 대부분은 `sklearn/utils/estimator_checks.py`에 있습니다.

  참고: 공통 테스트 체계에 대한 일부 예외는 현재 라이브러리에 하드코딩되어 있지만, 의미론적인 [추정기 태그](#term-estimator-tags)를 사용해 추정기에 예외적인 동작을 표시하는 것으로 대체하고자 합니다.

**교차 적합(cross-fitting)**

**교차 적합(cross fitting)**
  두 단계를 학습시키기 위해 데이터를 상호 배타적인 부분집합으로 반복적으로 나누는 리샘플링 방법입니다. 첫 번째 단계에서 상호 배타적인 부분집합은 훈련 중에 본 적 없는 데이터에 대해 예측이나 변환을 계산할 수 있게 해 줍니다. 계산된 데이터는 두 번째 단계에서 사용합니다. 목표는 첫 번째 단계의 과대적합이 두 번째 단계의 입력 데이터 분포에 편향을 일으키는 것을 피하는 것입니다. 사용 예는 다음을 참고하세요: [`TargetEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder "(sklref에서)"), [`StackingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html#sklearn.ensemble.StackingClassifier "(sklref에서)"), [`StackingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingRegressor.html#sklearn.ensemble.StackingRegressor "(sklref에서)"), [`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)").

**교차 검증(cross-validation)**

**교차 검증(cross validation)**
  본 적 없는 데이터에서 모델 성능을 평가할 수 있도록 데이터를 상호 배타적인 ‘훈련’ 부분집합과 ‘테스트’ 부분집합으로 반복적으로 나누는 리샘플링 방법입니다. ‘검증’ 데이터셋을 떼어 둘 필요가 없으므로 데이터를 절약하며, 일반적으로 교차 검증을 여러 라운드 수행하므로 변동성을 고려합니다. 자세한 내용은 [사용자 안내서](modules/cross_validation.md#cross-validation)를 참고하세요.

**사용 중단(deprecation)**
  사용 중단은 [하위 호환성](#term-backwards-compatibility) 보장을 천천히 깨는 데 사용하며, 보통 다음을 위한 것입니다.

  - 매개변수의 기본값 변경
  - 매개변수, 어트리뷰트, 메서드, 클래스 등의 제거

  사용 중단된 요소를 사용하면 보통 경고가 발생하지만, 여기에는 제한이 있을 수 있습니다. 예를 들어 사용 중단된 매개변수를 설정하면 경고가 발생하지만, 추정기 인스턴스에서 그 매개변수의 어트리뷰트에 접근할 때는 발생하지 않을 수 있습니다.

  [기여자 안내서](https://scikit-learn.org/stable/developers/contributing.html#contributing-deprecation "(sklref에서)")를 참고하세요.

**차원 수(dimensionality)**
  [특성](#term-features)의 수(즉 [n_features](#term-n_features)) 또는 2d 특성 행렬의 열 수를 가리키는 데 사용할 수 있습니다. 하지만 차원은 1d 배열과 2d 행렬을 구별해 NumPy 배열의 형상 길이를 가리키는 데도 사용됩니다.

**독스트링(docstring)**
  모듈, 클래스, 함수 등에 포함된 문서입니다. 보통 코드에서 객체 정의의 시작 부분에 문자열로 있으며, 객체의 `__doc__` 어트리뷰트로 접근할 수 있습니다.

  [PEP257](https://www.python.org/dev/peps/pep-0257/)을 준수하고 [NumpyDoc 관례](https://numpydoc.readthedocs.io/en/latest/format.html)를 따르려고 합니다.

**이중 밑줄(double underscore)**

**이중 밑줄 표기법(double underscore notation)**
  중첩된 추정기의 매개변수 이름을 지정할 때 일부 맥락에서 부모와 자식을 구분하는 데 `__`를 사용할 수 있습니다. 가장 일반적인 용도는 [set_params](#term-set_params)를 사용해 메타 추정기를 통해 매개변수를 설정할 때, 따라서 [매개변수 검색](modules/grid_search.md#grid-search)에서 검색 그리드를 지정할 때입니다. [매개변수](#term-parameter)를 참고하세요. [`pipeline.Pipeline.fit`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline.fit "(sklref에서)")에서 파이프라인에 있는 추정기의 `fit` 메서드에 [샘플 속성](#term-sample-properties)을 전달하는 데도 사용됩니다.

**dtype**

**데이터 타입(data type)**
  NumPy 배열은 전체에 걸쳐 동질적인 데이터 타입을 가정하며, 배열(또는 희소 행렬)의 `.dtype` 어트리뷰트에서 확인할 수 있습니다. 일반적으로 scikit-learn 데이터에는 float이나 정수라는 단순한 데이터 타입을 가정합니다. 인코딩이나 벡터화 전에는 배열에 object 또는 문자열 데이터 타입을 지원할 수 있습니다. 예를 들어 추정기는 구조체 배열에서 작동하지 않습니다.

  문서에서는 때로 `np.int32`, `np.int64` 등과 같이 dtype 정밀도에 관한 정보를 제공할 수 있습니다. 정밀도를 제공하는 경우 NumPy dtype을 가리킵니다. 임의의 정밀도를 사용하는 경우 문서에서는 dtype `integer`나 `floating`으로 표기합니다. 이 경우 정밀도는 플랫폼에 따라 다를 수 있다는 점에 유의하세요. `numeric` dtype은 `integer`와 `floating`을 모두 받는 것을 가리킵니다.

  64비트 dtype(즉 `np.float64`와 `np.int64`)과 32비트 dtype(즉 `np.float32`와 `np.int32`) 중에서 선택하는 것은 결국 효율과 정밀도 사이의 절충입니다. 64비트 타입은 부동소수점 오차가 더 작아 더 정확한 결과를 제공하지만, 더 많은 계산 리소스를 요구하므로 연산이 느려지고 메모리 사용량이 늘어납니다. 반대로 32비트 타입은 연산 속도 향상과 메모리 소비 감소를 약속하지만 부동소수점 오차가 더 큽니다. 효율 향상은 벡터화, 단일 명령 다중 디스패치(SIMD), 캐시 최적화 같은 하위 수준 최적화에 따라 달라지지만, 결정적으로는 사용하는 알고리즘의 호환성에 달려 있습니다.

  구체적으로 정밀도를 선택할 때는 사용하는 알고리즘이 `np.float32`를 효과적으로 활용할 수 있는지 고려해야 합니다. 일부 알고리즘, 특히 특정 최소화 방법은 `np.float64` 전용으로 코딩되어 있습니다. 즉 `np.float32`를 전달하더라도 `np.float64`로 자동 변환이 일어납니다. 이는 의도한 계산 절감 효과를 없앨 뿐 아니라 추가 오버헤드도 발생시키므로, 이 추가 변환 단계 때문에 `np.float32`를 사용한 연산이 예상과 달리 더 느리고 메모리를 더 많이 사용하게 됩니다.

**덕 타이핑(duck typing)**
  일부 입력값을 처리하는 방법을 결정하기 위해 [덕 타이핑](https://en.wikipedia.org/wiki/Duck_typing)을 적용하려고 합니다(예: 주어진 추정기가 분류기인지 확인하는 경우). 즉 가능하면 `isinstance`의 사용을 피하고, 어트리뷰트의 유무로 객체의 동작을 결정합니다. 이 접근 방식을 따를 때는 몇 가지 세심한 주의가 필요합니다.

  - 일부 추정기에서는 [학습된](#term-fitted) 다음에만 어트리뷰트를 사용할 수 있습니다. 예를 들어 파이프라인의 마지막 단계에서 확률적 예측기와 비확률적 예측기를 번갈아 사용하는 것이 그리드에 포함된 그리드 검색에서는 [predict_proba](#term-predict_proba)를 사용할 수 있는지 사전에 결정할 수 없습니다. 다음에서는 어떤 데이터에서 학습시킨 다음에만 `clf`가 확률적인지 결정할 수 있습니다:

    ```python
    >>> from sklearn.model_selection import GridSearchCV
    >>> from sklearn.linear_model import SGDClassifier
    >>> clf = GridSearchCV(SGDClassifier(),
    ...                    param_grid={'loss': ['log_loss', 'hinge']})
    ```

    이는 학습 후에만 덕 타이핑 방식의 어트리뷰트를 확인할 수 있으며, [메타 추정기](#term-meta-estimators)가 학습 후 내부 추정기의 상태에 따라서만 어트리뷰트를 제공하도록 주의해야 한다는 것을 의미합니다.
  - (`hasattr`를 사용해) 어트리뷰트가 있는지 확인하는 것은 일반적으로 어트리뷰트를 가져오는 것(`getattr` 또는 점 표기법)만큼 비용이 큽니다. 경우에 따라 어트리뷰트를 가져오는 것이 실제로 비용이 클 수 있습니다(예: [feature_importances_](#term-feature_importances_)의 일부 구현. 이는 API 설계의 결함을 시사할 수도 있습니다). 따라서 `hasattr`를 수행한 다음 `getattr`를 수행하는 코드는 피해야 하며, try-except 블록 안에서 `getattr`를 사용하는 것이 바람직합니다.
  - 추정기가 기대하는 것이나 일부 기능 지원의 몇 가지 측면을 결정할 때는 덕 타이핑 대신 [추정기 태그](#term-estimator-tags)를 사용합니다.

**조기 종료(early stopping)**
  과대적합을 피하기 위해 훈련 손실이 수렴하기 전에 반복적 최적화 방법을 중단하는 것입니다. 일반적으로 검증 세트에서 일반화 점수를 모니터링해 수행합니다. 사용할 수 있는 경우 `early_stopping` 매개변수를 통해 또는 양수 [n_iter_no_change](#term-n_iter_no_change)를 설정해 활성화합니다.

**추정기 인스턴스(estimator instance)**
  [추정기](#term-estimator) 클래스와 생성된 인스턴스를 구별하기 위해 때로 이 용어를 사용합니다. 예를 들어 다음에서 `cls`는 추정기 클래스이고 `est1`과 `est2`는 인스턴스입니다:

  ```python
  cls = RandomForestClassifier
  est1 = cls()
  est2 = RandomForestClassifier()
  ```

**예제(examples)**
  API의 대부분의 함수와 클래스에 대해 기본적인 사용 예를 제공하려고 합니다.

  - 독스트링의 doctest로(즉 `sklearn/` 라이브러리 코드 자체 안에).
  - `examples/` 디렉터리의 스크립트에서 ([sphinx-gallery](https://sphinx-gallery.readthedocs.io/)를 사용해) 렌더링되는 [예제 갤러리](https://scikit-learn.org/stable/auto_examples/index.html#general-examples)의 예제로, 추정기/함수의 주요 기능이나 매개변수를 보여 줍니다. 이 예제들은 사용자 안내서에서도 참조해야 합니다.
  - 때로는 추정기에 대한 기술적 설명과 함께 (`doc/`에서 빌드되는) [사용자 안내서](user_guide.md#user-guide)에.

**실험적(experimental)**
  실험적 도구는 이미 사용할 수 있지만, 기본 매개변수값이나 학습된 어트리뷰트 같은 공개 API가 일반적인 [사용 중단](#term-deprecation) 경고 정책 없이 향후 버전에서 여전히 변경될 수 있습니다.

**평가 지표(evaluation metric)**

**평가 지표(evaluation metrics)**
  평가 지표는 모델이 얼마나 잘 동작하는지에 대한 척도를 제공합니다. 이 용어는 특히 교차 검증에서 사용하는 [score](#term-score) 메서드 및 [scoring](#term-scoring) API와 구별해, ([`pairwise`](https://scikit-learn.org/stable/api/sklearn.metrics.html "(sklref에서)")를 제외한) [`metrics`](https://scikit-learn.org/stable/api/sklearn.metrics.html#module-sklearn.metrics "(sklref에서)")의 함수를 가리키는 데 사용할 수 있습니다. [지표와 채점: 예측의 품질을 정량화하기](modules/model_evaluation.md#model-evaluation)를 참고하세요.

  이 함수들은 보통 정답(또는 정답 없이 군집화를 평가하는 지표의 경우 원시 데이터)과 예측을 받습니다. 예측은 [predict](#term-predict)의 출력(`y_pred`), [predict_proba](#term-predict_proba)의 출력(`y_proba`) 또는 [decision_function](#term-decision_function)을 포함한 임의의 점수 함수의 출력(`y_score`)일 수 있습니다. 함수의 이름은 보통 점수가 클수록 더 좋은 모델을 나타내면 `_score`로, 점수가 작을수록 더 좋은 모델을 나타내면 `_loss`로 끝납니다. 이런 인터페이스의 다양성이 채점 API가 필요한 이유입니다.

  일부 추정기는 [`metrics`](https://scikit-learn.org/stable/api/sklearn.metrics.html#module-sklearn.metrics "(sklref에서)")에 포함되지 않은 추정기 고유의 지표, 특히 모델 가능도를 계산할 수 있다는 점에 유의하세요.

**추정기 태그(estimator tags)**
  추정기 태그는 추정기의 특정 기능을 설명합니다. 이를 통해 추정기 검사에 기반한 일부 런타임 동작이 가능해지지만, 각 추정기를 적절한 불변성에 대해 테스트하면서 다른 [공통 테스트](#term-common-tests)에서는 제외할 수도 있습니다.

  추정기 태그의 일부 측면은 현재 `predict_proba` 같은 메서드의 [덕 타이핑](#term-duck-typing)과 추정기 객체의 몇 가지 특수 어트리뷰트를 통해 결정됩니다.

  더 자세한 정보는 [Estimator Tags](https://scikit-learn.org/stable/developers/develop.html#estimator-tags "(sklref에서)")를 참고하세요.

**특성(feature)**

**특성(features)**

**특성 벡터(feature vector)**
  추상적으로 특성은 샘플링된 객체를 숫자 또는 범주형 양에 매핑하는 (수학적 의미의) 함수입니다. “특성”은 샘플을 나타내는 벡터의 개별 요소인 이 양들을 가리키는 데도 흔히 사용됩니다. 데이터 행렬에서 특성은 열로 표현됩니다. 각 열에는 샘플 집합에 특성 함수를 적용한 결과가 들어 있습니다.

  다른 곳에서 특성은 속성, 예측 변수, 설명 변수, 독립 변수라고도 합니다.

  scikit-learn의 거의 모든 추정기는 특성이 의미론적으로 서로 다른 정의역과 분포(범주형, 순서형, 횟수값, 실수값, 구간)를 갖더라도 숫자이고 유한하며 누락되지 않았다고 가정합니다. [범주형 특성](#term-categorical-feature)과 [결측값](#term-missing-values)도 참고하세요.

  `n_features`는 데이터셋의 특성 수를 나타냅니다.

**학습(fitting)**
  추정기에 [fit](#term-fit)(또는 [fit_transform](#term-fit_transform), [fit_predict](#term-fit_predict) 등)을 호출하는 것입니다.

**학습된(fitted)**
  [학습](#term-fitting) 다음의 추정기 상태입니다.

  추정기가 학습되었는지 확인하는 관례적인 절차는 없습니다. 하지만 학습되지 않은 추정기는 다음과 같습니다.

  - 예측 메서드([predict](#term-predict), [transform](#term-transform) 등)를 호출하면 [`exceptions.NotFittedError`](https://scikit-learn.org/stable/modules/generated/sklearn.exceptions.NotFittedError.html#sklearn.exceptions.NotFittedError "(sklref에서)")가 발생해야 합니다. ([`utils.validation.check_is_fitted`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.validation.check_is_fitted.html#sklearn.utils.validation.check_is_fitted "(sklref에서)")는 내부적으로 이 목적으로 사용됩니다.)
  - 알파벳 문자로 시작하고 밑줄로 끝나는 [어트리뷰트](#term-attributes)가 없어야 합니다. (어트리뷰트의 디스크립터는 클래스에 여전히 있을 수 있지만 hasattr은 False를 반환해야 한다는 점에 유의하세요.)

**함수(function)**
  많은 알고리즘에 대해 임시 함수 인터페이스를 제공하지만, [추정기](#term-estimator) 클래스는 더 일관된 인터페이스를 제공합니다.

  특히 Scikit-learn은 [`linear_model.enet_path`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.enet_path.html#sklearn.linear_model.enet_path "(sklref에서)")에서처럼 어떤 데이터에 모델을 학습시키고 학습된 모델 매개변수를 반환하는 함수 인터페이스를 제공할 수 있습니다. 변환적 모델의 경우 [`manifold.spectral_embedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.spectral_embedding.html#sklearn.manifold.spectral_embedding "(sklref에서)")이나 [`cluster.dbscan`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.dbscan.html#sklearn.cluster.dbscan "(sklref에서)")에서처럼 임베딩이나 클러스터 레이블도 반환합니다. 많은 전처리 변환기는 [`preprocessing.maxabs_scale`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.maxabs_scale.html#sklearn.preprocessing.maxabs_scale "(sklref에서)")에서처럼 [fit_transform](#term-fit_transform)을 호출하는 것과 비슷한 함수 인터페이스도 제공합니다. 사용자는 이런 `fit_transform` 동등 함수를 사용할 때 [데이터 누출](#term-data-leakage)을 피하도록 주의해야 합니다.

  추정기의 함수 형태를 언제 제공하고 언제 제공하지 않을지에 대한 엄격한 정책은 없지만, 메인테이너는 기존 인터페이스와의 일관성과 함수를 제공하는 것이 사용자를 (데이터 누출 등과 관련해) 모범 관행에서 벗어나게 할지를 고려해야 합니다

**갤러리(gallery)**
  [예제](#term-examples)를 참고하세요.

**하이퍼파라미터(hyperparameter)**

**하이퍼파라미터(hyper-parameter)**
  [매개변수](#term-parameter)를 참고하세요.

**대치하다(impute)**

**대치(imputation)**
  대부분의 머신러닝 알고리즘은 입력에 [결측값](#term-missing-values)이 없어야 하며, 이 요구 사항을 위반하면 작동하지 않습니다. 결측값을 채우려고(또는 대치하려고) 하는 알고리즘을 대치 알고리즘이라고 합니다.

**인덱싱 가능(indexable)**
  [유사 배열](#term-array-like), [희소 행렬](#term-sparse-matrix), pandas DataFrame 또는 시퀀스(보통 리스트)입니다.

**귀납(induction)**

**귀납적(inductive)**
  ([변환적](#term-transductive)과 대비되는) 귀납적 머신러닝은 어떤 데이터의 모델을 만들고 이를 새로운 인스턴스에 적용할 수 있습니다. Scikit-learn의 대부분의 추정기는 귀납적이며 [predict](#term-predict) 메서드나 [transform](#term-transform) 메서드가 있습니다.

**joblib**
  간단한 병렬 처리와 캐싱을 쉽게 하기 위해 Scikit-learn에서 사용하는 Python 라이브러리(<https://joblib.readthedocs.io>)입니다. Joblib은 [메모리 매핑](#term-memory-mapping)을 사용하는 등 numpy 배열을 효율적으로 다루는 데 중점을 둡니다. 자세한 내용은 [병렬 처리](computing/parallelism.md#parallelism)를 참고하세요.

**레이블 지시자 형식(label indicator format)**

**레이블 지시 행렬(label indicator matrix)**

**다중 레이블 지시 행렬(multilabel indicator matrix)**

**다중 레이블 지시 행렬(multilabel indicator matrices)**
  이 형식은 이진 데이터나 다중 레이블 데이터를 나타내는 데 사용할 수 있습니다. 2d 배열이나 희소 행렬의 각 행은 샘플에 해당하고, 각 열은 클래스에 해당하며, 각 요소는 샘플에 그 클래스 레이블이 지정되어 있으면 1이고 그렇지 않으면 0입니다.

  [LabelBinarizer](modules/preprocessing_targets.md#preprocessing-targets)를 사용하면 [다중 클래스](#term-multiclass) 레이블에서 다중 레이블 지시 행렬을 만들 수 있습니다.

**누출(leakage)**

**데이터 누출(data leakage)**
  테스트 데이터에 대한 지식이 의도치 않게 모델 훈련에 포함되어 일반화 성능이 과대추정될 수 있는 교차 검증의 문제입니다. 예를 들어 교차 검증 분할의 각 훈련 부분이 아니라 데이터셋 전체에 [변환기](#term-transformer)를 적용할 때 이런 위험이 있습니다.

  사용자를 데이터 누출에서 보호하는 인터페이스([`pipeline`](https://scikit-learn.org/stable/api/sklearn.pipeline.html#module-sklearn.pipeline "(sklref에서)")과 [`model_selection`](https://scikit-learn.org/stable/api/sklearn.model_selection.html#module-sklearn.model_selection "(sklref에서)") 등)를 제공하는 것을 목표로 합니다.

**메모리 매핑(memmapping)**

**메모리 맵(memory map)**

**메모리 매핑(memory mapping)**
  데이터를 주 메모리로 복사하지 않고 디스크에 유지하는 메모리 효율화 전략입니다. [`numpy.memmap`](https://numpy.org/doc/stable/reference/generated/numpy.memmap.html#numpy.memmap "(numpyref에서)")을 사용해 읽거나 쓰거나 둘 다 할 수 있는 배열에 대한 메모리 맵을 만들 수 있습니다. Scikit-learn에서 [joblib](#term-joblib)을 사용해 연산을 병렬화할 때, 멀티프로세싱에서 메모리 중복 오버헤드를 줄이기 위해 큰 배열을 자동으로 메모리 매핑할 수 있습니다.

**결측값(missing values)**
  대부분의 Scikit-learn 추정기는 결측값에서 작동하지 않습니다. 작동하는 경우(예: [`impute.SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)")) float 배열에서 결측값의 권장 표현은 NaN입니다. 배열의 dtype이 정수이면 NaN을 표현할 수 없습니다. 이런 이유로 [대치](#term-imputation)나 학습을 정수 공간에서 수행할 수 있는 경우 다른 `missing_values` 값을 지정하는 것을 지원합니다. [레이블이 없는 데이터](#term-unlabeled-data)는 [타깃](#term-target)에 결측값이 있는 특수한 경우입니다.

**`n_features`**
  [특성](#term-features)의 수입니다.

**`n_outputs`**
  [타깃](#term-target)에 있는 [출력](#term-outputs)의 수입니다.

**`n_samples`**
  [샘플](#term-samples)의 수입니다.

**`n_targets`**
  [n_outputs](#term-n_outputs)의 동의어입니다.

**서술형 문서(narrative docs)**

**서술형 문서(narrative documentation)**
  [사용자 안내서](user_guide.md#user-guide), 즉 `doc/modules/`에 작성된 문서의 별칭입니다. 독스트링을 통해 제공되는 [API 참조](https://scikit-learn.org/stable/api/index.html#api-ref)와 달리 사용자 안내서는 다음을 목표로 합니다.

  - Scikit-learn이 제공하는 도구를 주제별로 또는 용도별로 묶습니다.
  - 주로 비교를 통해 각 특정 도구를 사용하는 이유를 설명합니다.
  - 도구에 대한 직관적인 설명과 기술적인 설명을 모두 제공합니다.
  - 도구의 주요 기능을 사용하는 [예제](#term-examples)를 제공하거나 링크합니다.

**np**
  관례적인 import 문에 따른 Numpy의 줄임말입니다:

  ```python
  import numpy as np
  ```

**ovo**

**일대일(One-vs-one)**

**일대일(one-vs-one)**
  [다중 클래스](#term-multiclass) 문제를 클래스의 쌍별 조합마다 하나씩, `n_classes * (n_classes - 1) / 2`개의 [이진](#term-binary) 문제로 분해하는 방법입니다. 각 쌍 조합에 대해 지표를 계산하거나 분류기를 학습시킵니다. [`OneVsOneClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multiclass.OneVsOneClassifier.html#sklearn.multiclass.OneVsOneClassifier "(sklref에서)")는 이진 분류기에 대해 이 방법을 구현합니다.

**ovr**

**일대다(One-vs-Rest)**

**일대다(one-vs-rest)**
  [다중 클래스](#term-multiclass) 문제를 `n_classes`개의 [이진](#term-binary) 문제로 분해하는 방법입니다. 각 클래스에 대해 그 클래스를 양성 클래스로, 다른 모든 클래스를 음성으로 취급해 지표를 계산하거나 분류기를 학습시킵니다. [`OneVsRestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multiclass.OneVsRestClassifier.html#sklearn.multiclass.OneVsRestClassifier "(sklref에서)")는 이진 분류기에 대해 이 방법을 구현합니다.

**온라인 학습(online learning)**
  해당하는 데이터 배치에 대해 예측한 직후 각 배치의 정답 [타깃](#term-targets)을 받아 모델을 반복적으로 업데이트하는 것입니다. 본질적으로 각 배치 다음에 모델을 예측에 사용할 수 있어야 합니다. [partial_fit](#term-partial_fit)을 참고하세요.

**코어 외부(out-of-core)**
  모든 데이터를 한 번에 주 메모리에 저장하지 않는 효율화 전략으로, 보통 데이터의 배치에서 학습을 수행합니다. [partial_fit](#term-partial_fit)을 참고하세요.

**출력(outputs)**
  [타깃](#term-target)에 있는 샘플당 개별 스칼라/범주형 변수입니다. 예를 들어 다중 레이블 분류에서 가능한 각 레이블은 이진 출력에 해당합니다. *반응*, *작업*, *타깃*이라고도 합니다. [다중 클래스 다중 출력](#term-multiclass-multioutput)과 [연속 다중 출력](#term-continuous-multioutput)을 참고하세요.

**쌍(pair)**
  길이가 2인 튜플입니다.

**매개변수(parameter)**

**매개변수(parameters)**

**param**

**params**
  *매개변수*는 주로 추정기를 생성할 때 지정할 수 있는 측면을 가리키는 데 사용합니다. 예를 들어 `max_depth`와 `random_state`는 [`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")의 매개변수입니다. 추정기 생성자에 대한 매개변수는 추정기 인스턴스에 어트리뷰트로 수정 없이 저장되며, 관례적으로 알파벳 문자로 시작하고 영숫자 문자로 끝납니다. 각 추정기의 생성자 매개변수는 추정기의 독스트링에 설명되어 있습니다.

  매개변수가 모델을 지정하며 데이터에서 추정할 수 있는 값인 통계적 의미로는 매개변수를 사용하지 않습니다. 여기서 매개변수라고 하는 것은 통계학자가 모델의 하이퍼파라미터라고 하는 것, 즉 데이터에서 직접 학습되지 않는 경우가 많은 모델 구조를 설정하는 측면일 수 있습니다. 하지만 병렬 처리를 제어하는 [n_jobs](#term-n_jobs)처럼 학습된 모델에 영향을 주지 않는 모델링 연산을 지정하는 데도 매개변수를 사용합니다.

  [메타 추정기](#term-meta-estimator)의 매개변수에 대해 이야기할 때는 메타 추정기가 감싼 추정기의 매개변수도 포함할 수 있습니다. 보통 이런 중첩된 매개변수는 매개변수로 쓰인 추정기와 그 매개변수를 구분하는 [이중 밑줄](#term-double-underscore)(`__`)을 사용해 나타냅니다. 따라서 `clf = BaggingClassifier(estimator=DecisionTreeClassifier(max_depth=3))`에는 값이 `3`인 깊은 매개변수 `estimator__max_depth`가 있으며, `clf.estimator.max_depth`나 `clf.get_params()['estimator__max_depth']`로 접근할 수 있습니다.

  매개변수의 목록과 현재 값은 [get_params](#term-get_params) 메서드를 사용해 [추정기 인스턴스](#term-estimator-instance)에서 가져올 수 있습니다.

  생성과 학습 사이에 [set_params](#term-set_params)를 사용해 매개변수를 수정할 수 있습니다. 이를 가능하게 하기 위해 추정기를 생성할 때나 각 매개변수를 설정할 때는 보통 매개변수를 검증하거나 변경하지 않습니다. 매개변수 검증은 [fit](#term-fit)을 호출할 때 수행합니다.

  일반적인 매개변수는 [아래](#glossary-parameters)에 나열되어 있습니다.

**쌍별 거리 척도(pairwise metric)**

**쌍별 거리 척도(pairwise metrics)**
  넓은 의미에서 쌍별 거리 척도는 두 샘플(각각 보통 [특성 벡터](#term-feature-vector)로 표현됨) 사이의 유사도나 비유사도를 측정하는 함수를 정의합니다. 특히 [`metrics.pairwise_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise_distances.html#sklearn.metrics.pairwise_distances "(sklref에서)")를 통해 거리 척도(코사인 거리 같은 부적절한 거리 척도 포함)의 구현을, [`metrics.pairwise.pairwise_kernels`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.pairwise_kernels.html#sklearn.metrics.pairwise.pairwise_kernels "(sklref에서)")를 통해 커널 함수(제약이 있는 유사도 함수의 한 종류)의 구현을 제공합니다. 이들은 대칭이며 따라서 데이터를 중복으로 저장하는 쌍별 거리 행렬을 계산할 수 있습니다.

  [미리 계산됨](#term-precomputed)과 [metric](#term-metric)도 참고하세요.

  대부분의 거리 척도에서는 `scipy.spatial.distance`의 구현에 의존하지만, 우리 맥락에서의 효율을 위해 다시 구현할 수 있다는 점에 유의하세요. [`metrics.DistanceMetric`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.DistanceMetric.html#sklearn.metrics.DistanceMetric "(sklref에서)") 인터페이스는 효율적인 이웃 검색과 통합하기 위한 거리 척도를 구현하는 데 사용됩니다.

**pd**
  관례적인 import 문에 따른 [Pandas](https://pandas.pydata.org)의 줄임말입니다:

  ```python
  import pandas as pd
  ```

**미리 계산됨(precomputed)**
  알고리즘이 [쌍별 거리 척도](#term-pairwise-metrics)에 의존하고 쌍별 거리 척도만으로 계산할 수 있는 경우, 제공된 [X](#term-X)가 특성 공간이 아니라 이미 쌍별 (비)유사도 공간에 있다고 사용자가 지정할 수 있게 하는 경우가 많습니다. 즉 [fit](#term-fit)에 전달할 때는 각 벡터가 모든 샘플과의 (비)유사도를 나타내는 대칭 정사각 행렬이고, 예측/변환 메서드에 전달할 때는 각 행이 테스트 샘플에, 각 열이 훈련 샘플에 해당합니다.

  미리 계산된 X의 사용은 보통 `metric`, `affinity`, `kernel` 매개변수를 문자열 ‘precomputed’로 설정해 나타냅니다. 이 경우 추정기는 `pairwise` 추정기 태그를 True로 설정해야 합니다.

**직사각형(rectangular)**
  첫 번째 축에 [샘플](#term-samples)이 있고 두 번째 축에 고정된 유한한 [특성](#term-features) 집합이 있는 행렬로 표현할 수 있는 데이터를 직사각형이라고 합니다.

  이 용어는 텍스트, 임의 크기의 이미지, 임의 길이의 시계열, 벡터의 집합 등 벡터가 아닌 구조를 가진 샘플을 제외합니다. [벡터화기](#term-vectorizer)의 목적은 이런 데이터의 직사각형 형태를 만드는 것입니다.

**샘플(sample)**

**샘플(samples)**
  이 용어는 보통 단일 특성 벡터를 가리키는 명사로 사용합니다. 다른 곳에서 샘플은 인스턴스, 데이터 포인트, 관측값이라고 합니다. `n_samples`는 데이터셋의 샘플 수를 나타내며, 데이터 배열 [X](#term-X)의 행 수입니다. 이 정의는 머신러닝에서 표준이며, *수집하거나 선택한 개체 또는 객체의 집합*을 의미하는 통계학과는 다르다는 점에 유의하세요.

**샘플 속성(sample property)**

**샘플 속성(sample properties)**
  샘플 속성은 [특성](#term-features)(`X`) 및 [타깃](#term-target)(`y`)과 구별되지만 함께 추정기 메서드나 비슷한 함수에 전달되는 각 샘플의 데이터(예: 길이가 n_samples인 배열)입니다. 가장 두드러진 예는 [sample_weight](#term-sample_weight)입니다. 다른 것은 [데이터와 샘플 속성](#glossary-sample-props)에서 참고하세요.

  버전 0.19 기준으로 [메타 추정기](#term-meta-estimators)에서 샘플 속성과 그 라우팅을 처리하는 일관된 접근 방식은 없지만, `fit_params` 매개변수를 자주 사용합니다.

**scikit-learn-contrib**
  핵심 개발자와 contrib 커뮤니티가 폭넓게 승인했지만 핵심 개발자 팀이 유지 관리하지는 않는 Scikit-learn 호환 라이브러리를 게시하는 곳입니다. <https://scikit-learn-contrib.github.io>를 참고하세요.

**scikit-learn 개선 제안(scikit-learn enhancement proposals)**

**SLEP**

**SLEPs**
  API 원칙의 변경과 의존성 또는 지원 버전의 변경은 [SLEP](governance.md#slep)을 통해 이루어지며 [Scikit-learn 거버넌스와 의사 결정](governance.md#governance)에 설명된 의사 결정 절차를 따릅니다. 모든 투표에서 제안은 투표 전에 공개되고 논의되었어야 합니다. 이런 제안은 이슈에서의 긴 논의가 아니라 “Scikit-Learn Enhancement Proposal”(SLEP) 형식의 통합된 문서여야 합니다. SLEP은 [SLEP 템플릿](https://scikit-learn-enhancement-proposals.readthedocs.io/en/latest/slep_template.html)을 사용해 [개선 제안](https://scikit-learn-enhancement-proposals.readthedocs.io)에 풀 리퀘스트로 제출해야 합니다.

**준지도(semi-supervised)**

**준지도 학습(semi-supervised learning)**

**준지도(semisupervised)**
  모델을 [학습](#term-fitting)시킬 때 훈련 데이터로 제공된 일부 샘플에 대해서만 예상되는 예측(레이블 또는 정답)을 사용할 수 있는 학습입니다. 준지도 분류에서는 관례적으로 [레이블이 없는](#term-unlabeled) 샘플에 `-1` 레이블을 적용합니다.

**희소 행렬(sparse matrix)**

**희소 그래프(sparse graph)**
  거의 모든 요소가 0인 대응하는 밀집 numpy 배열보다 메모리 효율이 더 좋은 2차원 숫자 데이터의 표현입니다. 여러 가지 내부 희소 데이터 표현, 즉 *형식*을 제공하는 `scipy.sparse` 프레임워크를 사용합니다. 특정 작업에서는 일부 형식이 다른 형식보다 더 효율적이며, 특정 형식이 특별한 이점을 제공하면 Scikit-learn 매개변수 설명에 이 사실을 문서화하려고 합니다.

  일부 희소 행렬 형식(특히 CSR, CSC, COO, LIL)은 *암묵적* 0과 *명시적* 0을 구별합니다. 명시적 0은 데이터 구조에 저장되지만(즉 `data` 배열에서 메모리를 소비하지만), 암묵적 0은 명시적 저장소에 달리 정의되지 않은 모든 요소에 해당합니다.

  Scikit-learn에서는 희소 행렬에 대해 두 가지 의미론을 사용합니다.

  **행렬 의미론**
    희소 행렬을 배열로 해석하며, 암묵적 0과 명시적 0을 모두 숫자 0으로 해석합니다. 이는 예를 들어 희소 행렬을 특성 행렬이나 [다중 레이블 지시 행렬](#term-multilabel-indicator-matrices)에 사용할 때처럼 가장 자주 채택하는 해석입니다.

  **그래프 의미론**
    `scipy.sparse.csgraph`에서처럼 명시적 0은 숫자 0으로 해석하지만, 암묵적 0은 마스킹되거나 없는 값을 나타냅니다. 예를 들어 명시적 값이 변의 가중치를 나타내는 그래프에서 두 꼭짓점 사이에 변이 없는 경우입니다. 이 해석은 군집화에서 연결성을 나타낼 때, 최근접 이웃의 표현(예: [`neighbors.kneighbors_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.kneighbors_graph.html#sklearn.neighbors.kneighbors_graph "(sklref에서)")), 각 점의 이웃 안의 거리만 필요한 미리 계산된 거리 표현에 채택합니다.

  희소 행렬을 다룰 때는 희소한 데 타당한 이유가 있다고 가정하고, 사용자가 제공한 희소 행렬을 밀집화하는 코드 작성을 피합니다. 대신 희소성을 유지하거나, 가능하지 않으면(즉 추정기가 희소 행렬을 지원하지 않거나 지원할 수 없으면) 오류가 발생합니다.

**상태가 없는(stateless)**
  추정기가 [fit](#term-fit) 중에 얻은 정보를 전혀 저장하지 않으면 상태가 없습니다. 이 정보는 [fit](#term-fit) 중에 학습한 매개변수이거나 훈련 데이터에서 계산한 통계량일 수 있습니다. `__init__`에서 설정한 것 외에 [어트리뷰트](#term-attributes)가 없으면 추정기는 상태가 없습니다. 이런 추정기에 [fit](#term-fit)을 호출하면 `__init__`에 전달된 공개 [어트리뷰트](#term-attributes)만 검증합니다.

**지도(supervised)**

**지도 학습(supervised learning)**
  모델을 [학습](#term-fitting)시킬 때 각 샘플에 대해 예상되는 예측(레이블 또는 정답)을 사용할 수 있으며 [y](#term-y)로 제공되는 학습입니다. 다른 추정기들 중에서 [분류기](#term-classifier)나 [회귀기](#term-regressor)가 취하는 접근 방식입니다.

**타깃(target)**

**타깃(targets)**
  [지도](#term-supervised)(및 [준지도](#term-semisupervised)) 학습에서 추정기의 [fit](#term-fit) 메서드에 [y](#term-y)로 전달되는 *종속 변수*입니다. *종속 변수*, *결과 변수*, *반응 변수*, *정답*, *레이블*이라고도 합니다. Scikit-learn은 유한 집합의 클래스 하나, 유한한 실수값 숫자 하나, 여러 클래스, 여러 숫자처럼 최소한의 구조를 가진 타깃을 다룹니다. [타깃 유형](#glossary-target-types)을 참고하세요.

**변환(transduction)**

**변환적(transductive)**
  ([귀납적](#term-inductive)과 대비되는) 변환적 머신러닝 방법은 특정 데이터셋을 모델링하도록 설계되었지만, 그 모델을 본 적 없는 데이터에 적용하도록 설계된 것은 아닙니다. 예로 [`manifold.TSNE`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.TSNE.html#sklearn.manifold.TSNE "(sklref에서)"), [`cluster.AgglomerativeClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.AgglomerativeClustering.html#sklearn.cluster.AgglomerativeClustering "(sklref에서)"), [`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)")가 있습니다.

**레이블이 없는(unlabeled)**

**레이블이 없는 데이터(unlabeled data)**
  학습시킬 때 정답을 알 수 없는 샘플입니다. 동등하게는 [타깃](#term-target)의 [결측값](#term-missing-values)입니다. [준지도](#term-semisupervised) 학습과 [비지도](#term-unsupervised) 학습도 참고하세요.

**비지도(unsupervised)**

**비지도 학습(unsupervised learning)**
  [군집화기](#term-clusterers)와 [이상치 탐지기](#term-outlier-detectors)에서처럼 모델을 [학습](#term-fitting)시킬 때 각 샘플에 대해 예상되는 예측(레이블 또는 정답)을 사용할 수 없는 학습입니다. 비지도 추정기는 [fit](#term-fit)에 전달된 모든 [y](#term-y)를 무시합니다.

## 클래스 API와 추정기 유형

**분류기**

**분류기(classifiers)**
  가능한 출력값이 유한한 이산 집합인 [지도](#term-supervised)(또는 [준지도](#term-semi-supervised)) [예측기](#term-predictor)입니다.

  분류기는 [이진](#term-binary), [다중 클래스](#term-multiclass), [다중 레이블](#term-multilabel), [다중 클래스 다중 출력](#term-multiclass-multioutput) 타깃 중 일부의 모델링을 지원합니다. scikit-learn 안에서 모든 분류기는 다중 클래스 분류를 지원하며, 기본적으로 이진 분류 문제에 대한 일대다 전략을 사용합니다.

  분류기는 학습 후 [classes_](#term-classes_) 어트리뷰트를 저장해야 하고, 해당하는 [추정기 태그](#term-estimator-tags)를 올바르게 설정하는 [`base.ClassifierMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.ClassifierMixin.html#sklearn.base.ClassifierMixin "(sklref에서)")을 상속해야 합니다.

  분류기는 [`is_classifier`](https://scikit-learn.org/stable/modules/generated/sklearn.base.is_classifier.html#sklearn.base.is_classifier "(sklref에서)")로 다른 추정기와 구별할 수 있습니다.

  분류기는 다음을 구현해야 합니다.

  - [fit](#term-fit)
  - [predict](#term-predict)
  - [score](#term-score)

  [decision_function](#term-decision_function), [predict_proba](#term-predict_proba), [predict_log_proba](#term-predict_log_proba)를 구현하는 것도 적절할 수 있습니다.

**군집화기(clusterer)**

**군집화기(clusterers)**
  출력값이 유한한 이산 집합인 [비지도](#term-unsupervised) [예측기](#term-predictor)입니다.

  군집화기는 보통 학습 후 [labels_](#term-labels_)를 저장하며, [변환적](#term-transductive)이면 반드시 저장해야 합니다.

  군집화기는 다음을 구현해야 합니다.

  - [fit](#term-fit)
  - [변환적](#term-transductive)이면 [fit_predict](#term-fit_predict)
  - [귀납적](#term-inductive)이면 [predict](#term-predict)

**밀도 추정기(density estimator)**
  입력 확률 밀도 함수의 [비지도](#term-unsupervised) 추정입니다. 흔히 사용하는 기법은 다음과 같습니다.

  - [커널 밀도 추정](modules/density.md#kernel-density) - 대역폭 매개변수로 제어하는 커널 함수를 사용해 밀도를 나타냅니다.
  - [가우스 혼합](modules/mixture.md#mixture) - 가우스 모델의 혼합을 사용해 밀도를 나타냅니다.

**추정기(estimator)**

**추정기(estimators)**
  모델의 추정과 디코딩을 관리하는 객체입니다. 모델은 다음의 결정론적 함수로 추정됩니다.

  - 객체를 생성할 때 제공하거나 [set_params](#term-set_params)로 제공하는 [매개변수](#term-parameters)
  - 추정기의 [random_state](#term-random_state) 매개변수가 None으로 설정된 경우 전역 [`numpy.random`](https://numpy.org/doc/stable/reference/generated/numpy.random.html#numpy.random "(numpyref에서)") 난수 상태
  - 가장 최근의 [fit](#term-fit), [fit_transform](#term-fit_transform), [fit_predict](#term-fit_predict) 호출에 전달된 데이터나 [샘플 속성](#term-sample-properties), 또는 일련의 [partial_fit](#term-partial_fit) 호출에서 비슷하게 전달된 데이터

  추정된 모델은 추정기 인스턴스의 공개 [어트리뷰트](#term-attributes)와 비공개 어트리뷰트에 저장되며, 예측 메서드와 변환 메서드를 통한 디코딩을 쉽게 합니다.

  추정기는 [fit](#term-fit) 메서드를 제공해야 하며, [set_params](#term-set_params)와 [get_params](#term-get_params)도 제공하는 것이 좋습니다. 다만 이들은 보통 [`base.BaseEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.base.BaseEstimator.html#sklearn.base.BaseEstimator "(sklref에서)")를 상속해 제공됩니다.

  일부 추정기의 핵심 기능은 [함수](#term-function)로도 사용할 수 있습니다.

**특성 추출기(feature extractor)**

**특성 추출기(feature extractors)**
  각 샘플이 고정된 길이의 [유사 배열](#term-array-like) 객체로 표현되지 않은 입력을 받아, 각 샘플에 대한 [특성](#term-features)의 [유사 배열](#term-array-like) 객체(따라서 샘플 집합에 대해서는 2차원 유사 배열)를 만드는 [변환기](#term-transformer)입니다. 다시 말해 직사각형이 아닌 데이터 표현을 (손실이 있게) [직사각형](#term-rectangular) 데이터로 매핑합니다.

  특성 추출기는 적어도 다음을 구현해야 합니다.

  - [fit](#term-fit)
  - [transform](#term-transform)
  - [get_feature_names_out](#term-get_feature_names_out)

**메타 추정기(meta-estimator)**

**메타 추정기(meta-estimators)**

**메타 추정기(metaestimator)**

**메타 추정기(metaestimators)**
  다른 추정기를 매개변수로 받는 [추정기](#term-estimator)입니다. 예로 [`pipeline.Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)"), [`model_selection.GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)"), [`feature_selection.SelectFromModel`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFromModel.html#sklearn.feature_selection.SelectFromModel "(sklref에서)"), [`ensemble.BaggingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.BaggingClassifier.html#sklearn.ensemble.BaggingClassifier "(sklref에서)")가 있습니다.

  메타 추정기의 [fit](#term-fit) 메서드에서 포함된 추정기는 학습하기 전에 [복제되어야](#term-cloned) 합니다.

  이에 대한 예외로, 추정기가 미리 학습된 추정기를 받는다고 명시적으로 문서화할 수 있습니다(예: [`feature_selection.SelectFromModel`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFromModel.html#sklearn.feature_selection.SelectFromModel "(sklref에서)")에서 `prefit=True` 사용). 이와 관련해 알려진 문제 하나는 메타 추정기를 복제하면 미리 학습된 추정기가 모델을 잃는다는 것입니다. 포함된 추정기가 모두 미리 학습되어 있더라도 예측하기 전에 메타 추정기의 `fit`을 호출해야 합니다.

  메타 추정기의 주요 동작(예: [predict](#term-predict)나 [transform](#term-transform) 구현)이 제공된 *기반 추정기*(또는 여러 기반 추정기)의 예측/변환 메서드의 함수인 경우, 메타 추정기는 적어도 기반 추정기가 제공하는 표준 메서드를 제공해야 합니다. 메타 추정기가 [학습될](#term-fitted) 때까지는 내부 추정기가 어떤 메서드를 제공하는지 식별할 수 없을 수도 있으며([덕 타이핑](#term-duck-typing)도 참고), 이때 [`utils.metaestimators.available_if`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.metaestimators.available_if.html#sklearn.utils.metaestimators.available_if "(sklref에서)")가 도움이 될 수 있습니다. 또한 기반 추정기가 제공하는 [추정기 태그](#term-estimator-tags)와 [classes_](#term-classes_) 어트리뷰트도 제공(또는 수정)해야 합니다.

  메타 추정기는 데이터를 내부 추정기에 전달하기 전에 가능한 한 최소한으로 검증하도록 주의해야 합니다. 이렇게 하면 계산 시간이 절약되며, 예를 들어 내부 추정기가 [직사각형](#term-rectangular)이 아닌 데이터를 쉽게 다룰 수 있습니다.

**이상치 탐지기(outlier detector)**

**이상치 탐지기(outlier detectors)**
  핵심 샘플과 이상 샘플의 구별을 모델링하는 [비지도](#term-unsupervised) 이진 [예측기](#term-predictor)입니다.

  이상치 탐지기는 다음을 구현해야 합니다.

  - [fit](#term-fit)
  - [변환적](#term-transductive)이면 [fit_predict](#term-fit_predict)
  - [귀납적](#term-inductive)이면 [predict](#term-predict)

  귀납적 이상치 탐지기는 이상치의 점수가 0보다 작은 정규화된 정상치 점수를 제공하는 [decision_function](#term-decision_function)도 구현할 수 있습니다. [score_samples](#term-score_samples)는 샘플마다 정규화되지 않은 점수를 제공할 수 있습니다.

**예측기(predictor)**

**예측기(predictors)**
  [predict](#term-predict)나 [fit_predict](#term-fit_predict)를 지원하는 [추정기](#term-estimator)입니다. [분류기](#term-classifier), [회귀기](#term-regressor), [이상치 탐지기](#term-outlier-detector), [군집화기](#term-clusterer)를 포괄합니다.

  통계학에서 “predictors”는 [특성](#term-features)을 가리킵니다.

**회귀기(regressor)**

**회귀기(regressors)**
  출력값이 [연속](#term-continuous)인 [지도](#term-supervised)(또는 [준지도](#term-semi-supervised)) [예측기](#term-predictor)입니다.

  회귀기는 [추정기 태그](#term-estimator-tags)를 올바르게 설정하는 [`base.RegressorMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.RegressorMixin.html#sklearn.base.RegressorMixin "(sklref에서)")을 상속합니다.

  회귀기는 [`is_regressor`](https://scikit-learn.org/stable/modules/generated/sklearn.base.is_regressor.html#sklearn.base.is_regressor "(sklref에서)")로 다른 추정기와 구별할 수 있습니다.

  회귀기는 다음을 구현해야 합니다.

  - [fit](#term-fit)
  - [predict](#term-predict)
  - [score](#term-score)

**변환기(transformer)**

**변환기(transformers)**
  [transform](#term-transform)이나 [fit_transform](#term-fit_transform)을 지원하는 추정기입니다. [`manifold.TSNE`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.TSNE.html#sklearn.manifold.TSNE "(sklref에서)") 같은 순수하게 [변환적](#term-transductive)인 변환기는 `transform`을 구현하지 않을 수 있습니다.

**벡터화기(vectorizer)**

**벡터화기(vectorizers)**
  [특성 추출기](#term-feature-extractor)를 참고하세요.

다음과 같이 특히 소수의 추정기 계열과 관련된 추가 API가 있습니다.

**교차 검증 분할기(cross-validation splitter)**

**CV 분할기(CV splitter)**

**교차 검증 생성기(cross-validation generator)**
  [split](#term-split) 메서드와 [get_n_splits](#term-get_n_splits) 메서드를 제공해 데이터셋을 훈련 부분과 테스트 부분의 시퀀스로 분할하는 데 사용하는([교차 검증: 추정기 성능 평가하기](modules/cross_validation.md#cross-validation) 참고) 추정기가 아닌 클래스 계열입니다. 추정기와 달리 [fit](#term-fit) 메서드가 없고 [set_params](#term-set_params)나 [get_params](#term-get_params)를 제공하지 않는다는 점에 유의하세요. 매개변수 검증은 `__init__`에서 수행할 수 있습니다.

**교차 검증 추정기(cross-validation estimator)**
  가장 좋은 하이퍼파라미터를 자동으로 선택하는 교차 검증 기능이 내장된 추정기입니다([사용자 안내서](modules/grid_search.md#grid-search) 참고). 교차 검증 추정기의 예로 [`ElasticNetCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNetCV.html#sklearn.linear_model.ElasticNetCV "(sklref에서)")와 [`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")가 있습니다. 교차 검증 추정기의 이름은 `EstimatorCV` 형식이며 `GridSearchCV(Estimator(), ...)`와 대략 동등한 경향이 있습니다. 표준 [추정기](#term-estimator) 클래스를 [그리드 검색](modules/grid_search.md#grid-search)과 함께 사용하는 것에 비해 교차 검증 추정기를 사용하는 장점은, 교차 검증 과정의 이전 단계에서 미리 계산한 결과를 재사용해 웜 스타트를 활용할 수 있다는 것입니다. 이는 일반적으로 속도 향상으로 이어집니다. 예외는 [`RidgeCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeCV.html#sklearn.linear_model.RidgeCV "(sklref에서)") 클래스로, 대신 효율적인 Leave-One-Out(LOO) CV를 수행할 수 있습니다. 기본적으로 LOO-CV를 사용하는 [`RidgeCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeCV.html#sklearn.linear_model.RidgeCV "(sklref에서)")를 제외한 이 모든 추정기는 가장 좋은 하이퍼파라미터 조합을 찾은 다음 전체 훈련 데이터셋에서 다시 학습합니다.

**스코어러(scorer)**
  주어진 테스트 데이터에서 추정기를 평가하고 숫자를 반환하는, 추정기가 아닌 콜러블 객체입니다. [평가 지표](#term-evaluation-metrics)와 달리 반환되는 숫자가 클수록 *더 좋은* 점수에 해당해야 합니다. [scoring 매개변수: 모델 평가 규칙 정의하기](modules/model_evaluation.md#scoring-parameter)를 참고하세요.

추가 예:

- [`metrics.DistanceMetric`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.DistanceMetric.html#sklearn.metrics.DistanceMetric "(sklref에서)")
- [`gaussian_process.kernels.Kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Kernel.html#sklearn.gaussian_process.kernels.Kernel "(sklref에서)")
- `tree.Criterion`

## 메타데이터 라우팅

**소비자(consumer)**
  [메타데이터](#term-metadata)를 소비하는 객체입니다. 이 객체는 보통 [추정기](#term-estimator), [스코어러](#term-scorer) 또는 [CV 분할기](#term-CV-splitter)입니다. 메타데이터를 소비한다는 것은 계산에 사용한다는 의미로, 예를 들어 특정 유형의 점수를 계산하는 데 [sample_weight](#term-sample_weight)를 사용하는 것입니다. 소비자라는 것은 객체가 항상 특정 메타데이터를 받는다는 의미가 아니라, 제공되면 사용할 수 있다는 의미입니다.

**메타데이터(metadata)**
  주어진 [X](#term-X) 데이터 및 [y](#term-y) 데이터와 관련이 있지만 데이터의 직접적인 일부는 아닌 데이터(예: [sample_weight](#term-sample_weight)나 [groups](#term-groups))이며, [스코어러](#term-scorer)나 [CV 분할기](#term-CV-splitter) 등 여러 객체와 메서드에 전달됩니다.

**라우터(router)**
  메타데이터를 [소비자](#term-consumer)에게 라우팅하는 객체입니다. 이 객체는 보통 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")이나 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)") 같은 [메타 추정기](#term-meta-estimator)입니다. 일부 라우터는 소비자이기도 합니다. 예를 들어 메타 추정기가 주어진 [groups](#term-groups)를 사용하면서 [CV 분할기](#term-CV-splitter) 같은 일부 하위 객체에도 전달할 때 이런 경우가 발생합니다.

자세한 내용은 [메타데이터 라우팅 사용자 안내서](metadata_routing.md#metadata-routing)를 참고하세요.

## 콜백

**자동 전파(auto-propagated)**

**자동 전파(autopropagated)**
  [메타 추정기](#term-meta-estimator)에 등록했을 때 그 메타 추정기의 하위 추정기로 전파될 수 있는 [콜백](#term-callback)을 자동 전파 콜백이라고 합니다. 이 전파는 콜백이 하위 추정기에 자동으로 등록되며, 따라서 하위 추정기의 [학습](#term-fitting) 중에도 콜백의 [훅](#term-hooks)이 호출된다는 것을 의미합니다.

**콜백(callback)**

**콜백(callbacks)**
  호환되는 [추정기](#term-estimator)에 등록해 그 추정기의 [학습](#term-fitting) 중에 [훅](#term-hooks)이 호출되도록 할 수 있는 객체입니다. 추정기에 콜백을 등록하면 진행률 표시줄을 표시하거나 학습의 각 단계에서 점수를 기록하는 것 같은 기능을 학습 과정에 추가할 수 있습니다. 콜백은 예를 들어 조기 종료를 수행하기 위해 학습을 중단할 수도 있습니다.

**훅(hook)**

**훅(hooks)**
  콜백이 등록된 추정기의 [학습](#term-fitting) 중에 호출되는 [콜백](#term-callback)의 메서드입니다. 콜백의 여러 훅은 다음과 같습니다.

  - [`setup`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.setup "(sklref에서)")은 [fit](#term-fit)이 시작될 때 한 번 호출됩니다.
  - [`on_fit_task_begin`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.on_fit_task_begin "(sklref에서)")은 각 [학습 작업](#term-fit-task)이 시작될 때 호출됩니다.
  - [`on_fit_task_end`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.on_fit_task_end "(sklref에서)")는 각 [학습 작업](#term-fit-task)이 끝날 때 호출됩니다.
  - [`teardown`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.FitCallback.html#sklearn.callback.FitCallback.teardown "(sklref에서)")은 [fit](#term-fit)이 끝날 때 한 번 호출됩니다.

**학습 작업(fit task)**

**학습 작업(fit tasks)**
  콜백의 맥락에서 학습 작업은 추정기의 [학습](#term-fitting) 중에 수행하는 임의의 작업 단위입니다. 이 작업은 보통 루프의 한 반복이며, 중첩된 루프는 중첩된 작업에 해당합니다. 작업에는 본질적으로 트리 구조가 있으며, 루트 작업은 전체 학습 과정 자체입니다. 작업 트리에 대한 더 자세한 설명은 콜백에 관한 개발자 문서의 [작업 트리 절](https://scikit-learn.org/stable/developers/callback_support.html#callback-task-definition "(sklref에서)")을 참고하세요.

자세한 내용은 [콜백 사용자 안내서](callbacks.md#callbacks-user)를 참고하세요.

## 타깃 유형

**이진(binary)**
  클래스 두 개로 이루어진 분류 문제입니다. 이진 타깃은 [다중 클래스](#term-multiclass) 문제처럼 표현할 수 있지만 레이블이 두 개뿐입니다. 이진 결정 함수는 1d 배열로 표현됩니다.

  의미론적으로 한 클래스를 “양성” 클래스로 간주하는 경우가 많습니다. 달리 지정하지 않으면(예: [평가 지표](#term-evaluation-metrics)에서 [pos_label](#term-pos_label) 사용) (숫자순 또는 사전순으로) 값이 더 큰 클래스 레이블을 양성 클래스로 간주합니다. 레이블 [0, 1]에서는 1이 양성 클래스이고, [1, 2]에서는 2가 양성 클래스이며, [‘no’, ‘yes’]에서는 ‘yes’가 양성 클래스이고, [‘no’, ‘YES’]에서는 ‘no’가 양성 클래스입니다. 이는 예를 들어 [decision_function](#term-decision_function)의 출력에 영향을 줍니다.

  다중 클래스 `y`나 연속 `y`에서 샘플링한 데이터셋이 이진으로 보일 수 있다는 점에 유의하세요.

  [`type_of_target`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.type_of_target.html#sklearn.utils.multiclass.type_of_target "(sklref에서)")은 이진 입력이나 클래스가 하나만 있는 비슷한 배열에 대해 ‘binary’를 반환합니다.

**연속(continuous)**
  각 샘플의 타깃이 유한한 부동소수점 숫자이며 float(때로는 int)의 1차원 배열로 표현되는 회귀 문제입니다.

  [`type_of_target`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.type_of_target.html#sklearn.utils.multiclass.type_of_target "(sklref에서)")은 연속 입력에 대해 ‘continuous’를 반환하지만, 데이터가 모두 정수이면 ‘multiclass’로 식별합니다.

**연속 다중 출력(continuous multioutput)**

**연속 다중 출력(continuous multi-output)**

**연속 다중 출력(multioutput continuous)**

**연속 다중 출력(multi-output continuous)**
  각 샘플의 타깃이 `n_outputs`개의 [출력](#term-outputs)으로 이루어지고 각각이 유한한 부동소수점 숫자인 회귀 문제입니다. 특정 데이터셋에서 `n_outputs > 1`은 고정된 int입니다.

  연속 다중 출력 타깃은 여러 개의 [연속](#term-continuous) 타깃을 형상이 `(n_samples, n_outputs)`인 배열로 가로로 쌓아 표현합니다.

  [`type_of_target`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.type_of_target.html#sklearn.utils.multiclass.type_of_target "(sklref에서)")은 연속 다중 출력 입력에 대해 ‘continuous-multioutput’을 반환하지만, 데이터가 모두 정수이면 ‘multiclass-multioutput’으로 식별합니다.

**다중 클래스(multiclass)**

**다중 클래스**
  클래스가 두 개보다 많은 분류 문제입니다. 다중 클래스 타깃은 문자열이나 정수의 1차원 배열로 표현할 수 있습니다. 정수의 2d 열 벡터(즉 [다중 출력](#term-multioutput) 용어로 단일 출력)도 받습니다.

  추정기가 이런 타입의 분류 타깃에서 우연히 작동하더라도, 순서를 정할 수 있고 해시 가능한 다른 객체를 클래스 레이블로 공식 지원하지는 않습니다.

  준지도 분류의 경우 [레이블이 없는](#term-unlabeled) 샘플은 `y`에서 특수한 레이블 -1을 가져야 합니다.

  scikit-learn 안에서 이진 분류를 지원하는 모든 추정기는 기본적으로 일대다를 사용해 다중 클래스 분류도 지원합니다.

  [`preprocessing.LabelEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.LabelEncoder.html#sklearn.preprocessing.LabelEncoder "(sklref에서)")는 다중 클래스 타깃을 정수로 표준화하는 데 도움이 됩니다.

  [`type_of_target`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.type_of_target.html#sklearn.utils.multiclass.type_of_target "(sklref에서)")은 다중 클래스 입력에 대해 ‘multiclass’를 반환합니다. 사용자는 ‘binary’ 입력도 ‘multiclass’와 똑같이 처리하고 싶을 수 있습니다.

**다중 클래스 다중 출력(multiclass multioutput)**

**다중 클래스 다중 출력(multi-class multi-output)**

**다중 클래스 다중 출력(multioutput multiclass)**

**다중 클래스 다중 출력(multi-output multi-class)**
  각 샘플의 타깃이 `n_outputs`개의 [출력](#term-outputs)으로 이루어지고 각각이 클래스 레이블인 분류 문제입니다. 특정 데이터셋에서 `n_outputs > 1`은 고정된 int입니다. 각 출력에는 사용할 수 있는 클래스의 고정된 집합이 있으며, 각 샘플에는 출력마다 클래스 레이블이 지정됩니다. 출력은 이진이나 다중 클래스일 수 있으며, 모든 출력이 이진이면 타깃은 [다중 레이블](#term-multilabel)입니다.

  다중 클래스 다중 출력 타깃은 여러 개의 [다중 클래스](#term-multiclass) 타깃을 형상이 `(n_samples, n_outputs)`인 배열로 가로로 쌓아 표현합니다.

  참고: 단순함을 위해 다중 클래스 다중 출력에서 문자열 클래스 레이블을 항상 지원하지는 않을 수 있으므로 정수 클래스 레이블을 사용해야 합니다.

  [`multioutput`](https://scikit-learn.org/stable/api/sklearn.multioutput.html#module-sklearn.multioutput "(sklref에서)")은 여러 개의 단일 출력 추정기를 사용해 다중 출력 문제를 추정하는 추정기를 제공합니다. 이 방법은 서로 다른 출력 사이의 의존성을 완전히 고려하지 못할 수 있으며, 다중 출력을 기본적으로 처리하는 방법(예: 결정 트리, 최근접 이웃, 신경망)이 더 나을 수 있습니다.

  [`type_of_target`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.type_of_target.html#sklearn.utils.multiclass.type_of_target "(sklref에서)")은 다중 클래스 다중 출력 입력에 대해 ‘multiclass-multioutput’을 반환합니다.

**다중 레이블(multilabel)**

**다중 레이블(multi-label)**
  각 출력이 [이진](#term-binary)인 [다중 클래스 다중 출력](#term-multiclass-multioutput) 타깃입니다. 정수의 2d (밀집) 배열이나 희소 행렬로 표현할 수 있으며, 각 열은 별도의 이진 타깃이고 양성 레이블은 1로, 음성 레이블은 보통 -1이나 0으로 나타냅니다. 희소 다중 레이블 타깃은 밀집 다중 레이블 타깃을 지원하는 모든 곳에서 지원되는 것은 아닙니다.

  의미론적으로 다중 레이블 타깃은 각 샘플의 레이블 집합으로 생각할 수 있습니다. 내부적으로는 사용하지 않지만, 집합의 리스트 표현을 2d 배열이나 희소 행렬로 변환하는 유틸리티로 [`preprocessing.MultiLabelBinarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MultiLabelBinarizer.html#sklearn.preprocessing.MultiLabelBinarizer "(sklref에서)")를 제공합니다. [`preprocessing.LabelBinarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.LabelBinarizer.html#sklearn.preprocessing.LabelBinarizer "(sklref에서)")로 다중 클래스 타깃을 원-핫 인코딩하면 다중 레이블 문제가 됩니다.

  [`type_of_target`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.type_of_target.html#sklearn.utils.multiclass.type_of_target "(sklref에서)")은 희소이든 밀집이든 다중 레이블 입력에 대해 ‘multilabel-indicator’를 반환합니다.

**다중 출력(multioutput)**

**다중 출력(multi-output)**
  각 샘플에 분류/회귀 레이블이 여러 개 있는 타깃입니다. [다중 클래스 다중 출력](#term-multiclass-multioutput)과 [연속 다중 출력](#term-continuous-multioutput)을 참고하세요. 현재 분류 타깃과 회귀 타깃이 혼합된 모델링은 지원하지 않습니다.

## 메서드

**`decision_function`**
  학습된 [분류기](#term-classifier)나 [이상치 탐지기](#term-outlier-detector)에서 [predict](#term-predict)가 만드는 “하드” 범주형 예측이 아니라 각 클래스와 관련해 각 샘플의 “소프트” 점수를 예측합니다. 입력은 보통 관측된 데이터 [X](#term-X)뿐입니다.

  추정기가 아직 [학습되지](#term-fitted) 않았으면, 이 메서드를 호출할 때 [`exceptions.NotFittedError`](https://scikit-learn.org/stable/modules/generated/sklearn.exceptions.NotFittedError.html#sklearn.exceptions.NotFittedError "(sklref에서)")가 발생해야 합니다.

  출력 관례:

  **이진 분류**
    0보다 큰 값이 양성 클래스(즉 [classes_](#term-classes_)의 마지막 클래스)를 나타내는 1차원 배열입니다.

  **다중 클래스 분류**
    행별 최댓값의 인덱스가 예측된 클래스인 2차원 배열입니다. 열의 순서는 [classes_](#term-classes_)를 따릅니다.

  **다중 레이블 분류**
    Scikit-learn은 [다중 레이블](#term-multilabel) 결정 함수의 표현에서 일관적이지 않습니다. 다음 두 가지 방법 중 하나로 표현될 수 있습니다.

    - 다중 클래스 다중 출력에서처럼 각 배열의 형상이 (`n_samples`, 2)인 2d 배열의 리스트. 리스트의 길이는 `n_labels`입니다.
    - 형상이 (`n_samples`, `n_labels`)인 단일 2d 배열. 배열의 각 ‘열’은 개별 이진 분류 결정에 해당합니다. 이는 다중 클래스 분류 형식과 같지만 의미는 다릅니다. 이진의 경우처럼 임곗값을 0으로 적용해 해석해야 합니다.

  **다중 출력 분류**
    각 다중 클래스 결정 함수에 해당하는 2d 배열의 리스트입니다.

  **이상치 탐지**
    0보다 크거나 같은 값이 정상치를 나타내는 1차원 배열입니다.

**`fit`**
  `fit` 메서드는 모든 추정기에서 제공됩니다. 보통 몇 개의 [샘플](#term-samples) `X`, 모델이 지도 방식이면 [타깃](#term-targets) `y`, 그리고 잠재적으로 [sample_weight](#term-sample_weight) 같은 다른 [샘플 속성](#term-sample-properties)을 받습니다. 다음을 수행해야 합니다.

  - [warm_start](#term-warm_start)를 사용하지 않으면 추정기에 저장된 이전의 [어트리뷰트](#term-attributes)를 모두 지웁니다.
  - 모든 [매개변수](#term-parameters)를 검증하고 해석하며, 유효하지 않으면 오류가 발생하는 것이 이상적입니다.
  - 입력 데이터를 검증합니다.
  - 추정된 매개변수와 제공된 데이터에서 모델 어트리뷰트를 추정하고 저장합니다.
  - 메서드 연결을 쉽게 하기 위해 이제 [학습된](#term-fitted) 추정기를 반환합니다.

  [타깃 유형](#glossary-target-types)에서는 `y`에 가능한 형식을 설명합니다.

**`fit_predict`**
  특히 [비지도](#term-unsupervised), [변환적](#term-transductive) 추정기에 사용되며, 모델을 학습시키고 훈련 데이터에 대한 예측을 ([predict](#term-predict)와 비슷하게) 반환합니다. 군집화기에서는 이 예측이 [labels_](#term-labels_) 어트리뷰트에도 저장되며, `.fit_predict(X)`의 출력은 보통 `.fit(X).predict(X)`와 동등합니다. `fit_predict`의 매개변수는 `fit`의 매개변수와 같습니다.

**`fit_transform`**
  추정기를 학습시키고 변환된 훈련 데이터를 반환하는 [변환기](#term-transformers)의 메서드입니다. [fit](#term-fit)에서와 같은 매개변수를 받으며, 출력의 형상은 `.fit(X, ...).transform(X)`를 호출한 것과 같아야 합니다. 그렇지만 `.fit_transform(X, ...)`와 `.fit(X, ...).transform(X)`가 같은 값을 반환하지 않는 드문 경우가 있으며, 이때는 훈련 데이터를 다르게 처리해야 합니다(예를 들어 스태킹 앙상블의 모델 블렌딩 때문이며, 이런 경우는 명확하게 문서화해야 합니다). [변환적](#term-transductive) 변환기는 `fit_transform`을 제공하지만 [transform](#term-transform)은 제공하지 않을 수도 있습니다.

  `fit_transform`을 구현하는 한 가지 이유는 `fit`과 `transform`을 따로 수행하는 것이 함께 수행하는 것보다 덜 효율적이기 때문입니다. [`base.TransformerMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.TransformerMixin.html#sklearn.base.TransformerMixin "(sklref에서)")은 기본 구현을 제공해, `fit_transform`이 특수화되었는지 여부와 관계없이 변환기 전반에 일관된 인터페이스를 제공합니다.

  새로운 데이터에 적용할 수 있는 일반화된 모델을 학습하는 것이 목표인 [귀납적](#term-inductive) 학습에서, 사용자는 추가 모델링 전에 데이터셋 전체(즉 훈련 데이터와 테스트 데이터를 함께)에 `fit_transform`을 적용하지 않도록 주의해야 합니다. 이는 [데이터 누출](#term-data-leakage)로 이어지기 때문입니다.

**`get_feature_names_out`**
  주로 [특성 추출기](#term-feature-extractors)를 위한 것이지만, 다른 변환기에서도 추정기의 [transform](#term-transform) 메서드 출력에 있는 각 열의 문자열 이름을 제공하는 데 사용됩니다. 문자열의 배열을 출력하며, 출력 열 이름을 생성할 수 있는 입력 열의 이름에 해당하는 문자열의 유사 배열을 입력으로 받을 수 있습니다. `input_features`를 전달하지 않으면 `feature_names_in_` 어트리뷰트를 사용합니다. `feature_names_in_` 어트리뷰트가 정의되어 있지 않으면 입력 이름은 `[x0, x1, ..., x(n_features_in_ - 1)]`이 됩니다.

**`get_n_splits`**
  (추정기가 아닌) [CV 분할기](#term-CV-splitter)에서, 같은 매개변수가 주어졌을 때 [split](#term-split)의 반환값을 순회하면 얻게 될 요소의 수를 반환합니다. split과 같은 매개변수를 받습니다.

**`get_params`**
  [set_params](#term-set_params)를 사용해 설정할 수 있는 모든 [매개변수](#term-parameters)와 그 값을 가져옵니다. `deep` 매개변수를 사용할 수 있으며, False로 설정하면 `__`를 포함하지 않는, 즉 포함된 추정기를 통한 간접 참조로 인한 것이 아닌 매개변수만 반환합니다.

  대부분의 추정기는 `__init__`에 정의된 매개변수를 그대로 채택하는 [`base.BaseEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.base.BaseEstimator.html#sklearn.base.BaseEstimator "(sklref에서)")의 정의를 사용합니다. [`pipeline.Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)") 등은 `steps` 매개변수에 이름이 지정된 추정기를 그 자체로 매개변수로 선언하기 위해 `get_params`를 다시 구현합니다.

**`partial_fit`**
  온라인 방식으로 추정기를 학습시키는 것을 쉽게 합니다. `fit`과 달리 `partial_fit`을 반복해서 호출하면 모델을 지우지 않고 제공된 데이터로 업데이트합니다. `partial_fit`에 제공되는 데이터의 일부를 미니배치라고 할 수 있습니다. 각 미니배치는 형상 등이 일관되어야 합니다. 반복적 추정기에서 `partial_fit`은 반복을 한 번만 수행하는 경우가 많습니다.

  `partial_fit`은 [코어 외부](#term-out-of-core) 학습에도 사용할 수 있지만, 보통 학습을 온라인으로 수행할 수 있는 경우, 즉 각 `partial_fit` 다음에 모델을 사용할 수 있고 모델을 마무리하는 데 별도의 처리가 필요하지 않은 경우로 제한됩니다. [`cluster.Birch`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.Birch.html#sklearn.cluster.Birch "(sklref에서)")는 `partial_fit(X)`를 호출하면 마무리되지 않은 모델이 만들어지지만, `partial_fit()`을 호출해, 즉 추가 미니배치를 전달하지 않고 호출해 모델을 마무리할 수 있다는 관례를 도입합니다.

  일반적으로 `partial_fit` 호출 사이에 추정기 매개변수를 수정해서는 안 되지만, `partial_fit`은 새로운 데이터 미니배치와 함께 매개변수도 검증해야 합니다. 반대로 `warm_start`는 같은 데이터와 달라지는 매개변수로 같은 추정기를 반복해서 학습시키는 데 사용합니다.

  `fit`과 마찬가지로 `partial_fit`은 추정기 객체를 반환해야 합니다.

  모델을 지우려면 예를 들어 [`base.clone`](https://scikit-learn.org/stable/modules/generated/sklearn.base.clone.html#sklearn.base.clone "(sklref에서)")으로 새 추정기를 생성해야 합니다.

  참고: `fit` 다음에 `partial_fit`을 사용하면 동작이 정의되지 않습니다.

**`predict`**
  보통 [X](#term-X)만 입력으로 받아 각 샘플에 대해 예측합니다(단, 아래의 회귀기 출력 관례 참고). [분류기](#term-classifier)나 [회귀기](#term-regressor)에서 이 예측은 학습에 사용한 것과 같은 타깃 공간에 있습니다(예: 학습에 사용한 `y`가 {‘red’, ‘amber’, ‘green’} 문자열로 이루어졌다면 그중 하나). 그렇지만 [fit](#term-fit)에 전달한 `y`가 리스트나 다른 유사 배열이더라도 `predict`의 출력은 항상 배열이나 희소 행렬이어야 합니다. [군집화기](#term-clusterer)나 [이상치 탐지기](#term-outlier-detector)에서 예측은 정수입니다.

  추정기가 아직 [학습되지](#term-fitted) 않았으면, 이 메서드를 호출할 때 [`exceptions.NotFittedError`](https://scikit-learn.org/stable/modules/generated/sklearn.exceptions.NotFittedError.html#sklearn.exceptions.NotFittedError "(sklref에서)")가 발생해야 합니다.

  출력 관례:

  **분류기**
    형상이 `(n_samples,)` 또는 `(n_samples, n_outputs)`인 배열입니다. 학습에 희소 행렬을 사용했으면 [다중 레이블](#term-multilabel) 데이터를 희소 행렬로 표현할 수 있습니다. 각 요소는 분류기의 [classes_](#term-classes_) 어트리뷰트에 있는 값 중 하나여야 합니다.

  **군집화기(clusterer)**
    형상이 `(n_samples,)`인 배열입니다. 각 값은 [`cluster.dbscan`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.dbscan.html#sklearn.cluster.dbscan "(sklref에서)")에서처럼 해당 샘플이 군집화되었으면 0부터 `n_clusters - 1`까지이고, 군집화되지 않았으면 -1입니다.

  **이상치 탐지기(outlier detector)**
    형상이 `(n_samples,)`인 배열이며, 각 값은 이상치이면 -1이고 그렇지 않으면 1입니다.

  **회귀기(regressor)**
    형상이 `(n_samples,)`이고 보통 float64인 숫자 배열입니다. 일부 회귀기는 `predict` 메서드에 추가 옵션이 있어 예측값에 대한 표준 편차(`return_std=True`)나 공분산(`return_cov=True`)을 반환할 수 있습니다. 이 경우 반환값은 필요에 따라 (예측 평균, 표준 편차, 공분산)에 해당하는 배열의 튜플입니다.

**`predict_log_proba`**
  수치적 안정성을 쉽게 하기 위해 제공되는, [predict_proba](#term-predict_proba) 출력의 자연로그입니다.

**`predict_proba`**
  각 클래스/클러스터의 확률 추정값을 반환할 수 있는 [분류기](#term-classifiers)와 [군집화기](#term-clusterers)의 메서드입니다. 입력은 보통 관측된 데이터 [X](#term-X)뿐입니다.

  추정기가 아직 [학습되지](#term-fitted) 않았으면, 이 메서드를 호출할 때 [`exceptions.NotFittedError`](https://scikit-learn.org/stable/modules/generated/sklearn.exceptions.NotFittedError.html#sklearn.exceptions.NotFittedError "(sklref에서)")가 발생해야 합니다.

  출력 관례는 [이진](#term-binary) 분류의 경우를 제외하면 [decision_function](#term-decision_function)의 관례와 같습니다. 이진 분류의 경우 클래스마다 열 하나를 출력합니다(반면 `decision_function`은 1d 배열을 출력합니다). 이진 예측과 다중 클래스 예측에서 각 행의 합은 1이어야 합니다.

  다른 메서드와 마찬가지로 `predict_proba`는 추정기가 확률적 예측을 할 수 있을 때만 있어야 합니다([덕 타이핑](#term-duck-typing) 참고). 이는 메서드의 존재 여부가 추정기 매개변수(예: [`linear_model.SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)"))나 훈련 데이터(예: [`model_selection.GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)"))에 따라 달라질 수 있고 학습 후에만 나타날 수 있다는 것을 의미합니다.

**`score`**
  주어진 데이터셋에서 예측을 평가하고 단일 숫자 점수를 반환하는 추정기, 보통 [예측기](#term-predictor)의 메서드입니다. 반환값이 클수록 더 좋은 예측을 나타내야 합니다. 기본적으로 분류기에는 정확도를, 회귀기에는 R^2을 사용합니다.

  추정기가 아직 [학습되지](#term-fitted) 않았으면, 이 메서드를 호출할 때 [`exceptions.NotFittedError`](https://scikit-learn.org/stable/modules/generated/sklearn.exceptions.NotFittedError.html#sklearn.exceptions.NotFittedError "(sklref에서)")가 발생해야 합니다.

  일부 추정기는 추정기에 특화된 사용자 정의 점수 함수를 구현하며, 모델에서 데이터의 가능도인 경우가 많습니다.

**`score_samples`**
  주어진 각 샘플의 점수를 반환하는 메서드입니다. *점수*의 정확한 정의는 클래스마다 다릅니다. 밀도 추정의 경우 데이터에 대한 로그 밀도 모델일 수 있고, 이상치 탐지의 경우 데이터의 이상치 인자의 반대일 수 있습니다.

  추정기가 아직 [학습되지](#term-fitted) 않았으면, 이 메서드를 호출할 때 [`exceptions.NotFittedError`](https://scikit-learn.org/stable/modules/generated/sklearn.exceptions.NotFittedError.html#sklearn.exceptions.NotFittedError "(sklref에서)")가 발생해야 합니다.

**`set_params`**
  모든 추정기에서 사용할 수 있으며, [get_params](#term-get_params)의 키에 해당하는 키워드 인수를 받습니다. 각각에 할당할 새 값을 제공하며, `set_params` 다음에 `get_params`를 호출하면 변경된 [매개변수](#term-parameters)가 반영됩니다. 대부분의 추정기는 중첩된 매개변수를 처리하고 그 외에는 매개변수를 추정기의 어트리뷰트로 설정하는 [`base.BaseEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.base.BaseEstimator.html#sklearn.base.BaseEstimator "(sklref에서)")의 구현을 사용합니다. 이 메서드는 [`pipeline.Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")과 관련 추정기에서 재정의됩니다.

**`split`**
  (추정기가 아닌) [CV 분할기](#term-CV-splitter)에서 이 메서드는 모두 선택적일 수 있는 매개변수([X](#term-X), [y](#term-y), [groups](#term-groups))를 받고 `(train_idx, test_idx)` 쌍에 대한 이터레이터를 반환합니다. {train,test}_idx 각각은 0부터 `X.shape[0] - 1`까지의 값을 갖는 임의 길이의 1d 정수 배열이며, 어떤 `train_idx`와 그에 해당하는 `test_idx`에 모두 나타나는 값은 없습니다.

**`transform`**
  [변환기](#term-transformer)에서 보통 [X](#term-X)뿐인 입력을 어떤 변환된 공간(관례적으로 [Xt](#term-Xt)로 표기)으로 변환합니다. 출력은 길이가 [n_samples](#term-n_samples)이고 [학습](#term-fitting) 후 열의 수가 고정된 배열이나 희소 행렬입니다.

  추정기가 아직 [학습되지](#term-fitted) 않았으면, 이 메서드를 호출할 때 [`exceptions.NotFittedError`](https://scikit-learn.org/stable/modules/generated/sklearn.exceptions.NotFittedError.html#sklearn.exceptions.NotFittedError "(sklref에서)")가 발생해야 합니다.

## 매개변수

특히 추정기 생성에 사용되는 이 일반적인 매개변수 이름은(개념 [매개변수](#term-parameter) 참고) 함수나 추정기가 아닌 생성자의 매개변수로도 나타나는 경우가 있습니다.

**`class_weight`**
  분류기를 학습시킬 때 [타깃](#term-target) 클래스의 함수로 샘플 가중치를 지정하는 데 사용합니다. [sample_weight](#term-sample_weight)도 지원하고 주어진 경우 `class_weight`의 기여분을 곱합니다. 마찬가지로 `class_weight`를 [다중 출력](#term-multioutput)([다중 레이블](#term-multilabel) 포함) 작업에 사용하면 가중치를 출력(즉 `y`의 열) 전체에 걸쳐 곱합니다.

  기본적으로 모든 샘플의 가중치가 같으므로, 클래스는 사실상 훈련 데이터에서의 비율로 가중됩니다. 이는 모든 클래스 레이블에 대해 `class_weight={label1: 1, label2: 1, ...}`로 명시적으로 달성할 수 있습니다.

  더 일반적으로 `class_weight`는 클래스 레이블을 가중치에 매핑하는 딕셔너리(`{class_label: weight}`)로 지정하며, 이름이 지정된 클래스의 각 샘플에 그 가중치가 부여됩니다.

  `class_weight='balanced'`를 사용하면 각 샘플에 훈련 데이터에서 그 클래스의 비율에 반비례하는 가중치를 부여해 모든 클래스에 같은 가중치를 줄 수 있습니다: `n_samples / (n_classes * np.bincount(y))`. 클래스 가중치는 알고리즘에 따라 다르게 사용됩니다. 선형 모델(선형 SVM이나 로지스틱 회귀 등)에서 클래스 가중치는 각 샘플의 손실을 그 클래스 가중치로 가중해 손실 함수를 바꿉니다. 트리 기반 알고리즘에서는 클래스 가중치를 사용해 분할 기준의 가중치를 다시 부여합니다. 하지만 이 재균형은 각 클래스에 있는 샘플의 가중치를 고려하지 않는다는 점에 **유의**하세요.

  다중 출력 분류의 경우 딕셔너리의 리스트를 사용해 각 출력의 가중치를 지정합니다. 예를 들어 클래스가 네 개인 다중 레이블 분류의 가중치는 `[{1:1}, {2:5}, {3:1}, {4:1}]`이 아니라 `[{0: 1, 1: 1}, {0: 1, 1: 5}, {0: 1, 1: 1}, {0: 1, 1: 1}]`이어야 합니다.

  `class_weight` 매개변수는 [`utils.class_weight.compute_class_weight`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.class_weight.compute_class_weight.html#sklearn.utils.class_weight.compute_class_weight "(sklref에서)")로 검증하고 해석합니다.

**`cv`**
  교차 검증 기반 루틴에서 사용하는 교차 검증 분할 전략을 결정합니다. `cv`는 한 추정기의 예측을 다른 추정기의 훈련 데이터로 사용하는 [`multioutput.ClassifierChain`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.ClassifierChain.html#sklearn.multioutput.ClassifierChain "(sklref에서)")이나 [`calibration.CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)") 같은 추정기에서도 훈련 지도에 과대적합되지 않도록 사용할 수 있습니다.

  `cv`에 가능한 입력은 보통 다음과 같습니다.

  - K겹 교차 검증의 폴드 수를 지정하는 정수. 추정기가 분류기이고([`base.is_classifier`](https://scikit-learn.org/stable/modules/generated/sklearn.base.is_classifier.html#sklearn.base.is_classifier "(sklref에서)")로 결정) [타깃](#term-targets)이 이진 또는 다중 클래스(다중 출력은 아님) 분류 문제를 나타낼 수 있으면([`utils.multiclass.type_of_target`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.type_of_target.html#sklearn.utils.multiclass.type_of_target "(sklref에서)")으로 결정) K겹은 클래스에 대해 계층화됩니다.
  - [교차 검증 분할기](#term-cross-validation-splitter) 인스턴스. Scikit-learn에서 사용할 수 있는 분할기는 [사용자 안내서](modules/cross_validation.md#cross-validation)를 참고하세요.
  - 훈련/테스트 분할을 내보내는 이터러블.

  몇 가지 예외(특히 교차 검증을 전혀 사용하지 않는 것이 선택지인 경우)를 제외하면 기본값은 5겹입니다.

  `cv` 값은 [`model_selection.check_cv`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.check_cv.html#sklearn.model_selection.check_cv "(sklref에서)")로 검증하고 해석합니다.

**`kernel`**
  커널 방법 알고리즘에서 사용할 커널 함수를 지정합니다. 예를 들어 추정기 [`svm.SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")와 [`gaussian_process.GaussianProcessClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessClassifier.html#sklearn.gaussian_process.GaussianProcessClassifier "(sklref에서)")에는 모두, 사용할 커널의 이름을 문자열로 받거나 커널 행렬을 계산하는 데 사용하는 콜러블 커널 함수를 받는 `kernel` 매개변수가 있습니다. 자세한 내용은 [커널 근사](modules/kernel_approximation.md#kernel-approximation) 사용자 안내서와 [가우스 과정](modules/gaussian_process.md#gaussian-process) 사용자 안내서를 참고하세요.

**`max_iter`**
  반복적 최적화를 포함하는 추정기에서 [fit](#term-fit) 중에 수행할 최대 반복 횟수를 결정합니다. `max_iter`번의 반복을 수렴 없이 실행하면 [`exceptions.ConvergenceWarning`](https://scikit-learn.org/stable/modules/generated/sklearn.exceptions.ConvergenceWarning.html#sklearn.exceptions.ConvergenceWarning "(sklref에서)")이 발생해야 합니다. “단일 반복”의 해석은 추정기마다 일관적이지 않다는 점에 유의하세요. 일부는 단일 에포크(즉 데이터의 모든 샘플을 한 번 훑는 것)를 의미하는 데 사용하지만 모두 그런 것은 아닙니다.

**`memory`**
  일부 추정기는 `joblib.Memory`를 사용해 학습 중에 부분 해를 저장합니다. 따라서 `fit`을 다시 호출하면 이 부분 해가 메모이제이션되어 있어 재사용할 수 있습니다.

  `memory` 매개변수는 디렉터리 경로를 나타내는 문자열로 지정하거나 `joblib.Memory` 인스턴스(또는 비슷한 인터페이스, 즉 `cache` 메서드가 있는 객체)를 사용할 수 있습니다.

  `memory` 값은 [`utils.validation.check_memory`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.validation.check_memory.html#sklearn.utils.validation.check_memory "(sklref에서)")로 검증하고 해석합니다.

**`metric`**
  매개변수로서 이는 두 데이터 포인트 사이의 거리를 결정하는 방식입니다. [`metrics.pairwise_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise_distances.html#sklearn.metrics.pairwise_distances "(sklref에서)")를 참고하세요. 실제로 일부 알고리즘에서는 부적절한 거리 척도(코사인 거리처럼 삼각 부등식을 따르지 않는 것)를 사용할 수 있습니다.

  참고: 계층적 군집화는 이런 의미로 `affinity`를 사용합니다.

  *metric*은 [평가 지표](#term-evaluation-metrics)를 가리키는 데도 사용하지만, 매개변수 이름으로는 이 의미의 사용을 피합니다.

**`n_components`**
  [변환기](#term-transformer)가 입력을 변환해야 하는 특성의 수입니다. 아핀 투영의 특수한 경우는 [components_](#term-components_)를 참고하세요.

**`n_iter_no_change`**
  반복 절차를 중단하기 전에 개선 없이 기다릴 반복 횟수입니다. *patience* 매개변수라고도 합니다. 보통 너무 일찍 중단하는 것을 피하기 위해 [조기 종료](#term-early-stopping)와 함께 사용합니다.

**`n_jobs`**
  이 매개변수는 [joblib](#term-joblib)으로 병렬화된 루틴에 사용할 동시 프로세스나 스레드의 수를 지정하는 데 사용합니다.

  `n_jobs`는 동시에 실행되는 워커의 최대 수를 지정하는 정수입니다. 1이 주어지면 joblib 병렬 처리를 전혀 사용하지 않으며, 이는 디버깅에 유용합니다. -1로 설정하면 모든 CPU를 사용합니다. `n_jobs`가 -1보다 작으면 (n_cpus + 1 + n_jobs)개를 사용합니다. 예를 들어 `n_jobs=-2`이면 하나를 제외한 모든 CPU를 사용합니다.

  `n_jobs`는 기본적으로 `None`이며, 이는 *설정되지 않음*을 의미합니다. 현재 `joblib.Parallel` 백엔드 컨텍스트에서 달리 지정하지 않으면 일반적으로 `n_jobs=1`로 해석합니다.

  `n_jobs=1`이더라도 일부 설정에서는 (Numpy와 OpenMP를 통한) 하위 수준 병렬 처리가 사용될 수 있다는 점에 유의하세요.

  `joblib`의 사용과 scikit-learn과의 상호작용에 관한 자세한 내용은 [병렬 처리 참고 사항](computing/parallelism.md#parallelism)을 참고하세요.

**`pos_label`**
  양성 클래스를 가정하지 않는 이진 분류 문제에서 양성 레이블을 인코딩해야 하는 값입니다. 이 값은 보통 정밀도와 재현율 같은 비대칭 평가 지표를 계산하는 데 필요합니다.

**`random_state`**
  무작위화가 Scikit-learn 알고리즘의 일부일 때마다, 사용하는 난수 생성기를 제어하기 위한 `random_state` 매개변수가 제공될 수 있습니다. `random_state`가 있다고 해서 항상 무작위화를 사용한다는 의미는 아니며, 예를 들어 `shuffle` 같은 다른 매개변수의 설정에 따라 달라질 수 있다는 점에 유의하세요.

  전달된 값은 함수([fit](#term-fit), [split](#term-split) 또는 [`k_means`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.k_means.html#sklearn.cluster.k_means "(sklref에서)") 같은 다른 함수)가 반환하는 결과의 재현성에 영향을 줍니다. `random_state`의 값은 다음 중 하나일 수 있습니다.

  **None(기본값)**
    [`numpy.random`](https://numpy.org/doc/stable/reference/generated/numpy.random.html#numpy.random "(numpyref에서)")의 전역 난수 상태 인스턴스를 사용합니다. 함수를 여러 번 호출하면 같은 인스턴스를 재사용하며 서로 다른 결과를 냅니다.

  **정수**
    주어진 정수를 시드로 하는 새로운 난수 생성기를 사용합니다. int를 사용하면 서로 다른 호출에서 같은 결과를 냅니다. 하지만 서로 다른 여러 난수 시드에서 결과가 안정적인지 확인하는 것이 좋을 수 있습니다. 널리 쓰이는 정수 난수 시드는 0과 [42](https://en.wikipedia.org/wiki/Answer_to_the_Ultimate_Question_of_Life%2C_the_Universe%2C_and_Everything)입니다. 정수값은 `[0, 2**32 - 1]` 범위에 있어야 합니다.

  **[`numpy.random.RandomState`](https://numpy.org/doc/stable/reference/random/legacy.html#numpy.random.RandomState "(numpyref에서)") 인스턴스**
    제공된 난수 상태를 사용하며, 같은 난수 상태 인스턴스를 사용하는 다른 사용자에게만 영향을 줍니다. 함수를 여러 번 호출하면 같은 인스턴스를 재사용하며 서로 다른 결과를 냅니다.

  [`utils.check_random_state`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.check_random_state.html#sklearn.utils.check_random_state "(sklref에서)")는 내부적으로 입력 `random_state`를 검증하고 [`RandomState`](https://numpy.org/doc/stable/reference/random/legacy.html#numpy.random.RandomState "(numpyref에서)") 인스턴스를 반환하는 데 사용됩니다.

  scikit-learn 객체의 무작위성을 제어하고 흔한 함정을 피하는 방법에 관한 자세한 내용은 [무작위성 제어하기](common_pitfalls.md#randomness)를 참고하세요.

**`scoring`**
  객체에 따라 다음을 지정할 수 있습니다.

  - (보통 [교차 검증](modules/cross_validation.md#cross-validation)으로) 최대화할 점수 함수
  - 보고할 여러 점수 함수
  - 조기 종료를 확인하는 데 사용할 점수 함수
  - 시각화 관련 객체의 경우 출력하거나 그래프로 그릴 점수 함수

  점수 함수는 [`metrics.get_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.get_scorer.html#sklearn.metrics.get_scorer "(sklref에서)")가 받는 문자열이나 콜러블 [스코어러](#term-scorer)일 수 있습니다. API가 더 다양한 [평가 지표](#term-evaluation-metric)와 혼동하지 마세요. `scoring`은 None으로 설정할 수도 있으며, 이 경우 추정기의 [score](#term-score) 메서드를 사용합니다. 사용자 안내서의 [scoring 매개변수: 모델 평가 규칙 정의하기](modules/model_evaluation.md#scoring-parameter)를 참고하세요.

  여러 지표를 평가할 수 있는 경우 `scoring`은 고유한 문자열의 리스트, 이름을 키로 하고 콜러블을 값으로 하는 딕셔너리, 또는 딕셔너리를 반환하는 콜러블로 지정할 수 있습니다. 이는 어떤 점수 함수를 최대화할지 지정하지 *않으며*, 이 목적에는 `refit` 같은 다른 매개변수를 사용할 수 있다는 점에 유의하세요.

  `scoring` 매개변수는 [`metrics.check_scoring`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.check_scoring.html#sklearn.metrics.check_scoring "(sklref에서)")을 사용해 검증하고 해석합니다.

**`verbose`**
  현재 Scikit-learn에서 로깅은 그다지 일관되게 처리되지 않지만, 옵션으로 제공되는 경우 보통 `verbose` 매개변수를 사용해 로깅하지 않도록 선택할 수 있습니다(False로 설정). True로 평가되는 값은 모두 일부 로깅을 활성화해야 하지만, 전체 상세 출력에는 더 큰 정수(예: 10 초과)가 필요할 수 있습니다. 상세 로그는 보통 표준 출력에 출력됩니다. 기본 `verbose` 설정에서 추정기는 표준 출력에 아무것도 출력하지 않아야 합니다.

**`warm_start`**
  같은 데이터셋에서 추정기를 반복해서 학습시키지만 여러 매개변수값에 대해 수행할 때(예: [그리드 검색](modules/grid_search.md#grid-search)에서처럼 성능을 최대화하는 값을 찾기 위해), 이전 매개변수값에서 학습한 모델의 측면을 재사용해 시간을 절약할 수 있습니다. `warm_start`가 true이면 이후의 [fit](#term-fit) 호출에서 기존의 [학습된](#term-fitted) 모델 [어트리뷰트](#term-attributes)를 사용해 새 모델을 초기화합니다.

  이는 일부 모델과 일부 매개변수, 심지어 매개변수값의 일부 순서에만 적용할 수 있다는 점에 유의하세요. 일반적으로 `warm_start`와 추정기의 반복 횟수를 제어하는 매개변수 사이에는 상호작용이 있습니다.

  [`ensemble`](https://scikit-learn.org/stable/api/sklearn.ensemble.html#module-sklearn.ensemble "(sklref에서)")에서 임포트한 추정기의 경우 `warm_start`는 `n_estimators`나 `max_iter`와 상호작용합니다. 이 모델들에서 `len(estimators_)`나 `n_iter_`로 보고되는 반복 횟수는 모델이 초기화된 이후 학습한 추정기/반복의 총수에 해당합니다. 따라서 모델이 이미 추정기 `N`개로 초기화되었고 `n_estimators`나 `max_iter`를 `M`으로 설정해 `fit`을 호출하면, 모델은 새로운 추정기 `M - N`개를 훈련합니다.

  보통 그레이디언트 기반 솔버를 사용하는 다른 모델은 동작이 다릅니다. 모두 `max_iter` 매개변수를 제공합니다. 보고되는 `n_iter_`는 마지막 `fit` 호출 중에 수행한 반복 횟수에 해당하며 최대 `max_iter`입니다. 따라서 초기화 이후의 추정기 상태는 고려하지 않습니다.

  [partial_fit](#term-partial_fit)도 호출 사이에 모델을 유지하지만 다릅니다. `warm_start`에서는 매개변수가 바뀌고 데이터는 `fit` 호출 전체에서 (대체로) 일정합니다. `partial_fit`에서는 데이터의 미니배치가 바뀌고 모델 매개변수는 고정됩니다.

  서로 다르지만 밀접하게 관련된 데이터에서 학습시키는 데 `warm_start`를 사용하고 싶은 경우가 있습니다. 예를 들어 처음에는 데이터의 부분집합에서 학습시킨 다음 전체 데이터셋에서 매개변수 검색을 미세 조정할 수 있습니다. 분류의 경우 일련의 `warm_start` `fit` 호출에 있는 모든 데이터에는 각 클래스의 샘플이 포함되어야 합니다.

## 어트리뷰트

개념 [어트리뷰트](#term-attribute)를 참고하세요.

**`classes_`**
  각 레이블을 모델 표현이나 출력에서 사용하는 숫자 인덱스에 매핑하는, [분류기](#term-classifier)가 아는 클래스 레이블의 리스트입니다. 예를 들어 [predict_proba](#term-predict_proba)의 배열 출력은 열이 `classes_`에 맞춰 정렬되어 있습니다. [다중 출력](#term-multi-output) 분류기의 경우 `classes_`는 출력마다 클래스 목록이 하나씩 있는 리스트의 리스트여야 합니다. 각 출력에서 클래스는 정렬되어 있어야 합니다(숫자순, 문자열이면 사전순).

  `classes_`와 인덱스로의 매핑은 [`preprocessing.LabelEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.LabelEncoder.html#sklearn.preprocessing.LabelEncoder "(sklref에서)")로 관리하는 경우가 많습니다.

**`components_`**
  많은 선형 [변환기](#term-transformers)에서 사용하는 형상이 `(n_components, n_features)`인 아핀 변환 행렬입니다. 여기서 [n_components](#term-n_components)는 출력 특성의 수이고 [n_features](#term-n_features)는 입력 특성의 수입니다.

  선형 예측기의 비슷한 어트리뷰트인 [coef_](#term-coef_)도 참고하세요.

**`coef_`**
  일반화 선형 모델 [예측기](#term-predictor)의 가중치/계수 행렬입니다. 형상은 이진 분류와 단일 출력 회귀에서 `(n_features,)`, 다중 클래스 분류에서 `(n_classes, n_features)`, 다중 출력 회귀에서 `(n_targets, n_features)`입니다. 여기에는 `intercept_`에 저장되는 절편(또는 편향) 항이 포함되지 않는다는 점에 유의하세요.

  이 어트리뷰트를 사용할 수 있으면 보통 `feature_importances_`를 함께 제공하지는 않지만, `coef_`에 있는 각 특성 항목의 노름으로 계산할 수 있습니다.

  선형 변환기의 비슷한 어트리뷰트인 [components_](#term-components_)도 참고하세요.

**`embedding_`**
  [매니폴드 학습](modules/manifold.md#manifold) 추정기에서 훈련 데이터의 임베딩으로, 형상은 `(n_samples, n_components)`이며 [fit_transform](#term-fit_transform)의 출력과 같습니다. [labels_](#term-labels_)도 참고하세요.

**`n_iter_`**
  수렴하면 중단할 수 있는 반복적 추정기를 학습시킬 때 실제로 수행한 반복 횟수입니다. [max_iter](#term-max_iter)도 참고하세요.

**`feature_importances_`**
  모델의 예측에서 각 특성의 중요도에 대한 상대적인 척도를 제공하기 위해 일부 [예측기](#term-predictors)에서 사용할 수 있는, 형상이 `(n_features,)`인 벡터입니다.

**`labels_`**
  [군집화기](#term-clusterers)에서 훈련 데이터의 각 샘플에 대한 클러스터 레이블이 들어 있는 벡터이며, [fit_predict](#term-fit_predict)의 출력과 같습니다. [embedding_](#term-embedding_)도 참고하세요.

## 데이터와 샘플 속성

개념 [샘플 속성](#term-sample-property)을 참고하세요.

**`groups`**
  교차 검증 루틴에서 상관관계가 있는 샘플을 식별하는 데 사용합니다. 각 값은 식별자이며, 이를 지원하는 [CV 분할기](#term-CV-splitter)에서 어떤 `groups` 값의 샘플은 훈련 세트와 그에 해당하는 테스트 세트에 모두 나타날 수 없습니다. [그룹화된 데이터를 위한 교차 검증 반복자](modules/cross_validation.md#group-cv)를 참고하세요.

**`sample_weight`**
  각 데이터 포인트의 가중치입니다. 직관적으로 모든 가중치가 정수이면, 추정기나 [스코어러](#term-scorer)에서 가중치를 사용하는 것은 각 데이터 포인트를 가중치 값만큼 복제하는 것과 같습니다. 가중치는 float으로도 지정할 수 있으며, 많은 추정기와 스코어러가 스케일 불변이므로 위와 같은 효과를 낼 수 있습니다. 예를 들어 가중치 `[1, 2, 3]`은 가중치 `[0.1, 0.2, 0.3]`과 상수 배수 10만큼만 다르므로 동등합니다. 하지만 여러 추정기는 가중치의 스케일에 대해 불변이 아니라는 점에 유의하세요.

  `sample_weight`는 모델 훈련을 위한 추정기 [fit](#term-fit) 메서드의 인수일 수도 있고 모델 평가를 위한 [스코어러](#term-scorer)의 매개변수일 수도 있습니다. 이런 콜러블은 샘플 가중치를 *소비*한다고 하며, scikit-learn의 다른 구성 요소는 가중치를 내부 추정기나 스코어러에 *라우팅*할 수 있습니다([메타데이터 라우팅](#glossary-metadata-routing) 참고). [메타데이터 라우팅](metadata_routing.md#metadata-routing)을 활성화하면 추정기, 가중치를 소비하기도 하는 메타 추정기, `sample_weight`를 받는 스코어러가 이를 **자동 요청**합니다. 그러면 `set_fit_request(sample_weight=True)`나 `set_score_request(sample_weight=True)`가 필요하지 않습니다. [자동 요청 메타데이터](metadata_routing.md#metadata-routing-auto-request-user)를 참고하세요.

  샘플에 가중치를 부여하는 것은 여러 맥락에서 유용할 수 있습니다. 예를 들어 훈련 데이터가 대상 모집단에서 균등하게 샘플링되지 않았다면, 훈련에 선택될 [역확률](https://en.wikipedia.org/wiki/Inverse_probability_weighting)에 기반해 훈련 데이터 포인트에 가중치를 부여함으로써 보정할 수 있습니다(예: 역성향 가중).

  일부 모델 하이퍼파라미터는 특성 공간의 한 영역에 있는 이산적인 데이터 포인트 수로 표현됩니다. 샘플 가중치로 학습시키면 데이터 포인트의 수가 자동으로 가중치의 합으로 변환되는 경우가 많지만 항상 그런 것은 아닙니다. 자세한 내용은 모델 독스트링을 참고하세요.

  분류에서는 [class_weight](#term-class_weight) 추정기 [매개변수](#term-parameter)를 사용해 주어진 타깃 클래스에 속하는 모든 샘플의 가중치를 지정할 수도 있습니다. `sample_weight`와 `class_weight`를 모두 제공하면 샘플에 할당되는 최종 가중치는 둘의 곱입니다.

  작성 시점(버전 1.8) 기준으로 모든 scikit-learn 추정기가 가중치-반복 동등성을 올바르게 구현하는 것은 아닙니다. [#16298 메타 이슈](https://github.com/scikit-learn/scikit-learn/issues/16298)에서 남아 있는 불일치를 찾아 수정하는 진행 중인 작업을 추적합니다.

  또한 일부 추정기에는 확률적 fit 메서드가 있습니다. 예를 들어 [`cluster.KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")는 무작위 초기화에 의존하고, 배깅 모델은 훈련 데이터에서 무작위로 리샘플링하는 등입니다. 이 경우 위에서 설명한 샘플 가중치-반복 동등성은 정확히 성립하지 않습니다. 하지만 적어도 학습 절차의 무작위성에 대한 기댓값에서는 성립해야 합니다.

**`X`**
  훈련 시점과 예측 시점에 관측되며 학습에서 독립 변수로 사용하는 데이터를 나타냅니다. 표기는 보통 행렬임을 나타내기 위해 대문자를 사용합니다([직사각형](#term-rectangular) 참고). 행렬인 경우 각 샘플은 [특성](#term-feature) 벡터로 표현하거나, 각 훈련 샘플과의 [미리 계산된](#term-precomputed) (비)유사도의 벡터로 표현할 수 있습니다. `X`는 행렬이 아닐 수도 있으며, 모델을 학습하기 전에 행렬로 바꾸기 위해 [특성 추출기](#term-feature-extractor)나 [쌍별 거리 척도](#term-pairwise-metric)가 필요할 수 있습니다.

**`Xt`**
  “변환된 [X](#term-X)”의 줄임말입니다.

**`y`**

**`Y`**
  훈련 시점에는 학습의 종속 변수로 관측될 수 있지만 예측 시점에는 사용할 수 없는 데이터를 나타내며, 보통 예측의 [타깃](#term-target)입니다. 예를 들어 [다중 출력](#term-multi-output) 타깃을 나타내는 행렬임을 표시하기 위해 대문자로 표기할 수 있습니다. 하지만 보통 `y`를 사용하며, 여러 출력을 가정하는 경우에도 그렇게 할 때가 있습니다.
