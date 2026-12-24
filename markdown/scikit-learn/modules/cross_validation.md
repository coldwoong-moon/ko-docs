<!-- 원문: https://scikit-learn.org/stable/modules/cross_validation.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 3.1. 교차 검증: 추정기 성능 평가하기

예측 함수의 매개변수를 학습하고 같은 데이터에서 테스트하는 것은 방법론적인 실수입니다. 방금 본 샘플의 레이블을 그대로 되풀이하기만 하는 모델은 만점을 받겠지만, 아직 보지 않은 데이터에서는 유용한 것을 전혀 예측하지 못합니다. 이런 상황을 **과대적합**이라고 합니다. 이를 피하기 위해 (지도) 머신러닝 실험을 수행할 때는 사용할 수 있는 데이터의 일부를 **테스트 세트** `X_test, y_test`로 떼어 두는 것이 일반적입니다. “실험”이라는 단어가 학술적인 용도만을 가리키는 것은 아닙니다. 상업적인 환경에서도 머신러닝은 보통 실험으로 시작하기 때문입니다. 다음은 모델 훈련의 일반적인 교차 검증 작업 흐름도입니다. 최적의 매개변수는 [그리드 검색](grid_search.md#grid-search) 기법으로 결정할 수 있습니다.

[![그리드 검색 작업 흐름](../../../scikit-learn/_images/grid_search_workflow.png.webp)](../../../scikit-learn/_images/grid_search_workflow.png.webp)

scikit-learn에서는 [`train_test_split`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html#sklearn.model_selection.train_test_split "(sklref에서)") 도우미 함수로 훈련 세트와 테스트 세트의 무작위 분할을 빠르게 계산할 수 있습니다. iris 데이터셋을 불러와 선형 서포트 벡터 머신을 학습시켜 봅시다:

```python
>>> import numpy as np
>>> from sklearn.model_selection import train_test_split
>>> from sklearn import datasets
>>> from sklearn import svm

>>> X, y = datasets.load_iris(return_X_y=True)
>>> X.shape, y.shape
((150, 4), (150,))
```

이제 분류기를 테스트(평가)하기 위해 데이터의 40%를 떼어 두고 훈련 세트를 빠르게 추출할 수 있습니다:

```python
>>> X_train, X_test, y_train, y_test = train_test_split(
...     X, y, test_size=0.4, random_state=0)

>>> X_train.shape, y_train.shape
((90, 4), (90,))
>>> X_test.shape, y_test.shape
((60, 4), (60,))

>>> clf = svm.SVC(kernel='linear', C=1).fit(X_train, y_train)
>>> clf.score(X_test, y_test)
0.96
```

SVM에서 직접 설정해야 하는 `C` 설정처럼 추정기의 여러 설정(“하이퍼파라미터”)을 평가할 때는, 추정기가 최적의 성능을 낼 때까지 매개변수를 조정할 수 있으므로 여전히 *테스트 세트에* 과대적합될 위험이 있습니다. 이렇게 하면 테스트 세트에 관한 지식이 모델로 “누출”될 수 있고, 평가 지표는 더 이상 일반화 성능을 보고하지 않게 됩니다. 이 문제를 해결하기 위해 데이터셋의 또 다른 부분을 이른바 “검증 세트”로 떼어 둘 수 있습니다. 훈련 세트에서 훈련을 진행한 다음 검증 세트에서 평가하고, 실험이 성공한 것으로 보이면 테스트 세트에서 최종 평가를 할 수 있습니다.

하지만 사용할 수 있는 데이터를 세 세트로 나누면 모델 학습에 사용할 수 있는 샘플 수가 크게 줄어들고, (훈련, 검증) 세트 쌍의 특정한 무작위 선택에 따라 결과가 달라질 수 있습니다.

이 문제의 해결책은 [교차 검증](https://en.wikipedia.org/wiki/Cross-validation_(statistics))(줄여서 CV)이라는 절차입니다. 최종 평가를 위해 테스트 세트는 여전히 떼어 두어야 하지만, CV를 할 때 검증 세트는 더 이상 필요하지 않습니다. *k*겹 CV라고 하는 기본 접근법에서는 훈련 세트를 *k*개의 더 작은 세트로 분할합니다(다른 접근법은 아래에서 설명하지만 일반적으로 같은 원칙을 따릅니다). *k*개의 “폴드” 각각에 대해 다음 절차를 따릅니다.

- 폴드 중 \(k-1\)개를 훈련 데이터로 사용해 모델을 훈련합니다.
- 결과 모델을 데이터의 나머지 부분에서 검증합니다(즉 정확도 같은 성능 척도를 계산하는 테스트 세트로 사용합니다).

그런 다음 *k*겹 교차 검증이 보고하는 성능 척도는 반복문에서 계산한 값의 평균입니다. 이 접근법은 계산 비용이 클 수 있지만 (임의의 검증 세트를 고정할 때와 달리) 데이터를 너무 많이 낭비하지 않으며, 이는 샘플 수가 매우 적은 역추론 같은 문제에서 큰 장점입니다.

[![테스트 세트를 떼어 두고 훈련 세트에서 수행하는 5겹 교차 검증의 그림.](../../../scikit-learn/_images/grid_search_cross_validation.png.webp)](../../../scikit-learn/_images/grid_search_cross_validation.png.webp)

## 3.1.1. 교차 검증된 지표 계산하기

교차 검증을 사용하는 가장 간단한 방법은 추정기와 데이터셋에 대해 [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)") 도우미 함수를 호출하는 것입니다.

다음 예는 데이터를 분할하고, 모델을 학습시키고, 점수를 계산하는 것을 (매번 다른 분할로) 연속해서 5번 수행해 iris 데이터셋에서 선형 커널 서포트 벡터 머신의 정확도를 추정하는 방법을 보여 줍니다:

```python
>>> from sklearn.model_selection import cross_val_score
>>> clf = svm.SVC(kernel='linear', C=1, random_state=42)
>>> scores = cross_val_score(clf, X, y, cv=5)
>>> scores
array([0.96, 1. , 0.96, 0.96, 1. ])
```

따라서 평균 점수와 표준 편차는 다음과 같습니다:

```python
>>> print("%0.2f accuracy with a standard deviation of %0.2f" % (scores.mean(), scores.std()))
0.98 accuracy with a standard deviation of 0.02
```

기본적으로 각 CV 반복에서 계산하는 점수는 추정기의 `score` 메서드입니다. scoring 매개변수를 사용해 바꿀 수 있습니다:

```python
>>> from sklearn import metrics
>>> scores = cross_val_score(
...     clf, X, y, cv=5, scoring='f1_macro')
>>> scores
array([0.96, 1., 0.96, 0.96, 1.])
```

자세한 내용은 [scoring 매개변수: 모델 평가 규칙 정의하기](model_evaluation.md#scoring-parameter)를 참고하세요. Iris 데이터셋의 경우 샘플이 타깃 클래스에 걸쳐 균형을 이루므로 정확도와 F1 점수가 거의 같습니다.

`cv` 인수가 정수이면 [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)")는 기본적으로 [`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)") 전략이나 [`StratifiedKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedKFold.html#sklearn.model_selection.StratifiedKFold "(sklref에서)") 전략을 사용합니다. 추정기가 [`ClassifierMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.ClassifierMixin.html#sklearn.base.ClassifierMixin "(sklref에서)")에서 파생되었으면 후자를 사용합니다.

교차 검증 반복자를 대신 전달해 다른 교차 검증 전략을 사용할 수도 있습니다. 예를 들면 다음과 같습니다:

```python
>>> from sklearn.model_selection import ShuffleSplit
>>> n_samples = X.shape[0]
>>> cv = ShuffleSplit(n_splits=5, test_size=0.3, random_state=0)
>>> cross_val_score(clf, X, y, cv=cv)
array([0.977, 0.977, 1., 0.955, 1.])
```

또 다른 방법은 (train, test) 분할을 인덱스 배열로 내놓는 이터러블을 사용하는 것입니다. 예를 들면 다음과 같습니다:

```python
>>> def custom_cv_2folds(X):
...     n = X.shape[0]
...     i = 1
...     while i <= 2:
...         idx = np.arange(n * (i - 1) / 2, n * i / 2, dtype=int)
...         yield idx, idx
...         i += 1
...
>>> custom_cv = custom_cv_2folds(X)
>>> cross_val_score(clf, X, y, cv=custom_cv)
array([1.        , 0.973])
```

떼어 둔 데이터를 사용한 데이터 변환

훈련에서 떼어 둔 데이터로 예측기를 테스트하는 것이 중요한 것과 마찬가지로, 전처리(표준화, 특성 선택 등)와 비슷한 [데이터 변환](../data_transforms.md#data-transforms)도 훈련 세트에서 학습하고, 떼어 둔 데이터에 적용해 예측해야 합니다:

```python
>>> from sklearn import preprocessing
>>> X_train, X_test, y_train, y_test = train_test_split(
...     X, y, test_size=0.4, random_state=0)
>>> scaler = preprocessing.StandardScaler().fit(X_train)
>>> X_train_transformed = scaler.transform(X_train)
>>> clf = svm.SVC(C=1).fit(X_train_transformed, y_train)
>>> X_test_transformed = scaler.transform(X_test)
>>> clf.score(X_test_transformed, y_test)
0.9333
```

[`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")을 사용하면 교차 검증에서 이런 동작을 제공하면서 추정기를 더 쉽게 조합할 수 있습니다:

```python
>>> from sklearn.pipeline import make_pipeline
>>> clf = make_pipeline(preprocessing.StandardScaler(), svm.SVC(C=1))
>>> cross_val_score(clf, X, y, cv=cv)
array([0.977, 0.933, 0.955, 0.933, 0.977])
```

[파이프라인과 복합 추정기](compose.md#combining-estimators)를 참고하세요.

### 3.1.1.1. cross_validate 함수와 여러 지표 평가

[`cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)") 함수는 다음 두 가지 점에서 [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)")와 다릅니다.

- 평가할 지표를 여러 개 지정할 수 있습니다.
- 테스트 점수 외에 학습 시간, 채점 시간(선택적으로 훈련 점수, 학습된 추정기, 훈련-테스트 분할 인덱스)이 들어 있는 딕셔너리를 반환합니다.

scoring 매개변수가 문자열, 콜러블 또는 None인 단일 지표 평가에서 키는 다음과 같습니다. `['test_score', 'fit_time', 'score_time']`

여러 지표 평가에서 반환값은 다음 키가 있는 딕셔너리입니다. `['test_<scorer1_name>', 'test_<scorer2_name>', 'test_<scorer...>', 'fit_time', 'score_time']`

계산 시간을 절약하기 위해 `return_train_score`는 기본적으로 `False`로 설정됩니다. 훈련 세트의 점수도 평가하려면 `True`로 설정해야 합니다. `return_estimator=True`로 설정해 각 훈련 세트에서 학습된 추정기를 유지할 수도 있습니다. 마찬가지로 `return_indices=True`로 설정하면 각 cv 분할에서 데이터셋을 훈련 세트와 테스트 세트로 분할하는 데 사용한 훈련 인덱스와 테스트 인덱스를 유지할 수 있습니다.

여러 지표는 미리 정의된 스코어러 이름의 리스트, 튜플 또는 집합으로 지정할 수 있습니다:

```python
>>> from sklearn.model_selection import cross_validate
>>> from sklearn.metrics import recall_score
>>> scoring = ['precision_macro', 'recall_macro']
>>> clf = svm.SVC(kernel='linear', C=1, random_state=0)
>>> scores = cross_validate(clf, X, y, scoring=scoring)
>>> sorted(scores.keys())
['fit_time', 'score_time', 'test_precision_macro', 'test_recall_macro']
>>> scores['test_recall_macro']
array([0.96, 1., 0.96, 0.96, 1.])
```

또는 스코어러 이름을 미리 정의된 채점 함수나 사용자 정의 채점 함수에 매핑하는 딕셔너리로 지정할 수 있습니다:

```python
>>> from sklearn.metrics import make_scorer
>>> scoring = {'prec_macro': 'precision_macro',
...            'rec_macro': make_scorer(recall_score, average='macro')}
>>> scores = cross_validate(clf, X, y, scoring=scoring,
...                         cv=5, return_train_score=True)
>>> sorted(scores.keys())
['fit_time', 'score_time', 'test_prec_macro', 'test_rec_macro',
 'train_prec_macro', 'train_rec_macro']
>>> scores['train_rec_macro']
array([0.97, 0.97, 0.99, 0.98, 0.98])
```

다음은 단일 지표를 사용하는 `cross_validate`의 예입니다:

```python
>>> scores = cross_validate(clf, X, y,
...                         scoring='precision_macro', cv=5,
...                         return_estimator=True)
>>> sorted(scores.keys())
['estimator', 'fit_time', 'score_time', 'test_score']
```

### 3.1.1.2. 교차 검증으로 예측 얻기

[`cross_val_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html#sklearn.model_selection.cross_val_predict "(sklref에서)") 함수의 인터페이스는 [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)")와 비슷하지만, 입력의 각 요소에 대해 그 요소가 테스트 세트에 있었을 때 얻은 예측을 반환합니다. 모든 요소를 테스트 세트에 정확히 한 번씩 할당하는 교차 검증 전략만 사용할 수 있습니다(그렇지 않으면 예외가 발생합니다).

경고

cross_val_predict의 부적절한 사용에 관한 참고 사항

요소가 다른 방식으로 묶이므로 [`cross_val_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html#sklearn.model_selection.cross_val_predict "(sklref에서)")의 결과는 [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)")로 얻은 결과와 다를 수 있습니다. [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)") 함수는 교차 검증 폴드에 걸쳐 평균을 내는 반면, [`cross_val_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html#sklearn.model_selection.cross_val_predict "(sklref에서)")는 서로 다른 여러 모델의 레이블(또는 확률)을 구별하지 않고 단순히 반환합니다. 따라서 [`cross_val_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html#sklearn.model_selection.cross_val_predict "(sklref에서)")는 일반화 오차의 적절한 척도가 아닙니다.

**[`cross_val_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html#sklearn.model_selection.cross_val_predict "(sklref에서)") 함수는 다음에 적합합니다.**
  - 서로 다른 모델에서 얻은 예측의 시각화.
  - 모델 블렌딩: 앙상블 방법에서 한 지도 추정기의 예측을 다른 추정기를 훈련하는 데 사용하는 경우.

사용할 수 있는 교차 검증 반복자는 다음 절에서 소개합니다.

예제

- [Receiver Operating Characteristic (ROC) with cross validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_roc_crossval.html#sphx-glr-auto-examples-model-selection-plot-roc-crossval-py "(sklref에서)"),
- [Recursive feature elimination with cross-validation](https://scikit-learn.org/stable/auto_examples/feature_selection/plot_rfe_with_cross_validation.html#sphx-glr-auto-examples-feature-selection-plot-rfe-with-cross-validation-py "(sklref에서)"),
- [Custom refit strategy of a grid search with cross-validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_digits.html#sphx-glr-auto-examples-model-selection-plot-grid-search-digits-py "(sklref에서)"),
- [Sample pipeline for text feature extraction and evaluation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_text_feature_extraction.html#sphx-glr-auto-examples-model-selection-plot-grid-search-text-feature-extraction-py "(sklref에서)"),
- [Plotting Cross-Validated Predictions](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_predict.html#sphx-glr-auto-examples-model-selection-plot-cv-predict-py "(sklref에서)"),
- [Nested versus non-nested cross-validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html#sphx-glr-auto-examples-model-selection-plot-nested-cross-validation-iris-py "(sklref에서)").

## 3.1.2. 교차 검증 반복자

다음 절들은 여러 교차 검증 전략에 따라 데이터셋 분할을 만드는 데 사용할 수 있는 인덱스를 생성하는 유틸리티를 나열합니다.

### 3.1.2.1. i.i.d. 데이터를 위한 교차 검증 반복자

어떤 데이터가 독립 항등 분포(i.i.d.)라고 가정하는 것은 모든 샘플이 같은 생성 과정에서 나오며, 그 생성 과정에는 과거에 생성된 샘플에 대한 기억이 없다고 가정하는 것입니다.

이런 경우 다음 교차 검증기를 사용할 수 있습니다.

참고

i.i.d. 데이터는 머신러닝 이론에서 흔한 가정이지만 실제로는 거의 성립하지 않습니다. 샘플이 시간에 의존하는 과정으로 생성되었다는 것을 알고 있다면 [시계열을 고려하는 교차 검증 방식](#timeseries-cv)을 사용하는 것이 더 안전합니다. 마찬가지로 생성 과정에 그룹 구조가 있다는 것(서로 다른 대상, 실험, 측정 장치에서 수집한 샘플)을 알고 있다면 [그룹별 교차 검증](#group-cv)을 사용하는 것이 더 안전합니다.

#### 3.1.2.1.1. K겹

[`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)")는 모든 샘플을 (가능하면) 크기가 같은 \(k\)개의 샘플 그룹으로 나누며, 이를 폴드라고 합니다(\(k = n\)이면 *Leave One Out* 전략과 같습니다). 예측 함수는 폴드 \(k - 1\)개를 사용해 학습하고, 제외한 폴드는 테스트에 사용합니다.

샘플이 4개인 데이터셋에서 2겹 교차 검증을 수행하는 예는 다음과 같습니다:

```python
>>> import numpy as np
>>> from sklearn.model_selection import KFold

>>> X = ["a", "b", "c", "d"]
>>> kf = KFold(n_splits=2)
>>> for train, test in kf.split(X):
...     print("%s %s" % (train, test))
[2 3] [0 1]
[0 1] [2 3]
```

다음은 교차 검증 동작을 시각화한 것입니다. [`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)")는 클래스나 그룹의 영향을 받지 않는다는 점에 유의하세요.

[![../../../../scikit-learn/_images/sphx_glr_plot_cv_indices_006.png.webp](../../../scikit-learn/_images/sphx_glr_plot_cv_indices_006.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_indices.html)

각 폴드는 두 배열로 이루어집니다. 첫 번째는 *훈련 세트*, 두 번째는 *테스트 세트*와 관련됩니다. 따라서 numpy 인덱싱을 사용해 훈련/테스트 세트를 만들 수 있습니다:

```python
>>> X = np.array([[0., 0.], [1., 1.], [-1., -1.], [2., 2.]])
>>> y = np.array([0, 1, 0, 1])
>>> X_train, X_test, y_train, y_test = X[train], X[test], y[train], y[test]
```

#### 3.1.2.1.2. 반복 K겹

[`RepeatedKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RepeatedKFold.html#sklearn.model_selection.RepeatedKFold "(sklref에서)")는 [`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)")를 \(n\)번 반복하며, 반복마다 다른 분할을 만듭니다.

2겹 K-Fold를 2번 반복하는 예는 다음과 같습니다:

```python
>>> import numpy as np
>>> from sklearn.model_selection import RepeatedKFold
>>> X = np.array([[1, 2], [3, 4], [1, 2], [3, 4]])
>>> random_state = 12883823
>>> rkf = RepeatedKFold(n_splits=2, n_repeats=2, random_state=random_state)
>>> for train, test in rkf.split(X):
...     print("%s %s" % (train, test))
...
[2 3] [0 1]
[0 1] [2 3]
[0 2] [1 3]
[1 3] [0 2]
```

마찬가지로 [`RepeatedStratifiedKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RepeatedStratifiedKFold.html#sklearn.model_selection.RepeatedStratifiedKFold "(sklref에서)")는 [`StratifiedKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedKFold.html#sklearn.model_selection.StratifiedKFold "(sklref에서)")를 반복마다 다른 무작위화로 \(n\)번 반복합니다.

#### 3.1.2.1.3. Leave One Out(LOO)

[`LeaveOneOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeaveOneOut.html#sklearn.model_selection.LeaveOneOut "(sklref에서)")(또는 LOO)은 간단한 교차 검증입니다. 각 학습 세트는 하나를 제외한 모든 샘플로 만들고, 제외한 샘플이 테스트 세트가 됩니다. 따라서 샘플이 \(n\)개이면 서로 다른 훈련 세트가 \(n\)개, 서로 다른 테스트 세트가 \(n\)개 있습니다. 이 교차 검증 절차는 훈련 세트에서 샘플 하나만 제거하므로 데이터를 많이 낭비하지 않습니다:

```python
>>> from sklearn.model_selection import LeaveOneOut

>>> X = [1, 2, 3, 4]
>>> loo = LeaveOneOut()
>>> for train, test in loo.split(X):
...     print("%s %s" % (train, test))
[1 2 3] [0]
[0 2 3] [1]
[0 1 3] [2]
[0 1 2] [3]
```

모델 선택에 LOO를 사용하려면 알려진 주의 사항 몇 가지를 따져 보아야 합니다. \(k\)겹 교차 검증과 비교하면, \(n > k\)일 때 모델을 \(k\)개 만드는 대신 샘플 \(n\)개에서 모델을 \(n\)개 만듭니다. 게다가 각 모델은 \((k-1) n / k\)개가 아니라 \(n - 1\)개의 샘플에서 훈련됩니다. \(k\)가 너무 크지 않고 \(k < n\)이라고 가정하면, 두 가지 면에서 모두 LOO가 \(k\)겹 교차 검증보다 계산 비용이 더 큽니다.

정확도 측면에서 LOO는 테스트 오차의 추정량으로서 분산이 큰 경우가 많습니다. 직관적으로, 각 모델을 만드는 데 샘플 \(n\)개 중 \(n - 1\)개를 사용하므로 폴드에서 만든 모델은 서로, 그리고 전체 훈련 세트에서 만든 모델과 사실상 같습니다.

하지만 해당 훈련 크기에서 학습 곡선이 가파르면 5겹이나 10겹 교차 검증은 일반화 오차를 과대 추정할 수 있습니다.

일반적으로 대부분의 저자와 경험적 증거는 LOO보다 5겹이나 10겹 교차 검증을 선호해야 한다고 제안합니다.

참고 문헌

- <http://www.faqs.org/faqs/ai-faq/neural-nets/part3/section-12.html>;
- T. Hastie, R. Tibshirani, J. Friedman, [The Elements of Statistical Learning](https://web.stanford.edu/~hastie/ElemStatLearn/), Springer 2009
- L. Breiman, P. Spector [Submodel selection and evaluation in regression: The X-random case](https://digitalassets.lib.berkeley.edu/sdtr/ucb/text/197.pdf), International Statistical Review 1992;
- R. Kohavi, [A Study of Cross-Validation and Bootstrap for Accuracy Estimation and Model Selection](https://www.ijcai.org/Proceedings/95-2/Papers/016.pdf), Intl. Jnt. Conf. AI
- R. Bharat Rao, G. Fung, R. Rosales, [On the Dangers of Cross-Validation. An Experimental Evaluation](https://people.csail.mit.edu/romer/papers/CrossVal_SDM08.pdf), SIAM 2008;
- G. James, D. Witten, T. Hastie, R. Tibshirani, [An Introduction to
  Statistical Learning](https://www.statlearning.com), Springer 2013.

#### 3.1.2.1.4. Leave P Out(LPO)

[`LeavePOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeavePOut.html#sklearn.model_selection.LeavePOut "(sklref에서)")은 전체 세트에서 샘플 \(p\)개를 제거해 가능한 모든 훈련/테스트 세트를 만든다는 점에서 [`LeaveOneOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeaveOneOut.html#sklearn.model_selection.LeaveOneOut "(sklref에서)")과 매우 비슷합니다. 샘플이 \(n\)개이면 훈련-테스트 쌍이 \({n \choose p}\)개 만들어집니다. [`LeaveOneOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeaveOneOut.html#sklearn.model_selection.LeaveOneOut "(sklref에서)")이나 [`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)")와 달리 \(p > 1\)이면 테스트 세트가 겹칩니다.

샘플이 4개인 데이터셋에서 Leave-2-Out을 수행하는 예는 다음과 같습니다:

```python
>>> from sklearn.model_selection import LeavePOut

>>> X = np.ones(4)
>>> lpo = LeavePOut(p=2)
>>> for train, test in lpo.split(X):
...     print("%s %s" % (train, test))
[2 3] [0 1]
[1 3] [0 2]
[1 2] [0 3]
[0 3] [1 2]
[0 2] [1 3]
[0 1] [2 3]
```

#### 3.1.2.1.5. 무작위 순열 교차 검증(Shuffle & Split)

[`ShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ShuffleSplit.html#sklearn.model_selection.ShuffleSplit "(sklref에서)") 반복자는 사용자가 정의한 수만큼 독립적인 훈련/테스트 데이터셋 분할을 생성합니다. 먼저 샘플을 섞은 다음 훈련 세트와 테스트 세트 쌍으로 분할합니다.

`random_state` 의사 난수 생성기의 시드를 명시적으로 지정해 결과의 재현성을 위한 무작위성을 제어할 수 있습니다.

사용 예는 다음과 같습니다:

```python
>>> from sklearn.model_selection import ShuffleSplit
>>> X = np.arange(10)
>>> ss = ShuffleSplit(n_splits=5, test_size=0.25, random_state=0)
>>> for train_index, test_index in ss.split(X):
...     print("%s %s" % (train_index, test_index))
[9 1 6 7 3 0 5] [2 8 4]
[2 9 8 0 6 7 4] [3 5 1]
[4 5 1 0 6 9 7] [2 3 8]
[2 7 5 8 0 3 4] [6 1 9]
[4 1 0 6 8 9 3] [5 2 7]
```

다음은 교차 검증 동작을 시각화한 것입니다. [`ShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ShuffleSplit.html#sklearn.model_selection.ShuffleSplit "(sklref에서)")은 클래스나 그룹의 영향을 받지 않는다는 점에 유의하세요.

[![../../../../scikit-learn/_images/sphx_glr_plot_cv_indices_008.png.webp](../../../scikit-learn/_images/sphx_glr_plot_cv_indices_008.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_indices.html)

따라서 [`ShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ShuffleSplit.html#sklearn.model_selection.ShuffleSplit "(sklref에서)")은 반복 횟수와 훈련/테스트 분할 양쪽의 샘플 비율을 더 세밀하게 제어할 수 있게 해 주는, [`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)") 교차 검증의 좋은 대안입니다.

### 3.1.2.2. 클래스 레이블에 기반한 계층화를 사용하는 교차 검증 반복자

어떤 분류 작업에서는 자연스럽게 드문 클래스가 나타날 수 있습니다. 예를 들어 음성 관측값이 양성 관측값보다 몇 자릿수나 더 많을 수 있습니다(예: 의료 검진, 사기 탐지 등). 그 결과 교차 검증 분할에서 특정 클래스가 전혀 나타나지 않는 훈련 폴드나 검증 폴드가 생성될 수 있습니다. 이 때문에 보통 분류 지표(예: ROC AUC)가 정의되지 않거나, [fit](../glossary.md#term-fit)을 호출하려고 할 때 예외가 발생하거나, 서로 다른 폴드에서 훈련한 다중 클래스 분류기의 `predict_proba` 또는 `decision_function` 메서드 출력에서 열이 누락됩니다.

이런 문제를 완화하기 위해 [`StratifiedKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedKFold.html#sklearn.model_selection.StratifiedKFold "(sklref에서)")와 [`StratifiedShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedShuffleSplit.html#sklearn.model_selection.StratifiedShuffleSplit "(sklref에서)") 같은 분할기는 계층화 샘플링을 구현해 각 폴드에서 상대적인 클래스 빈도가 근사적으로 보존되게 합니다.

참고

scikit-learn에 계층화 샘플링을 도입한 것은 통계적 문제를 해결하기 위해서라기보다 앞에서 말한 공학적 문제를 우회하기 위해서입니다.

계층화는 교차 검증 폴드를 더 균질하게 만들며, 그 결과 제한된 수의 관측값으로 모델을 학습시키는 데 내재된 변동성의 일부를 감춥니다.

그 결과 계층화는 교차 검증 반복에 걸쳐 측정한 지표의 퍼짐을 인위적으로 축소할 수 있습니다. 즉 드문 클래스가 있을 때 폴드 간 변동성은 더 이상 분류기 성능의 불확실성을 반영하지 않습니다.

#### 3.1.2.2.1. 계층화 K겹

[`StratifiedKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedKFold.html#sklearn.model_selection.StratifiedKFold "(sklref에서)")는 *계층화된* 폴드를 반환하는 *K-fold*의 변형입니다. 각 세트에는 전체 세트와 거의 같은 비율로 각 타깃 클래스의 샘플이 들어 있습니다.

다음은 불균형한 두 클래스의 샘플 50개로 이루어진 데이터셋에서 계층화 3겹 교차 검증을 수행하는 예입니다. 각 클래스의 샘플 수를 표시하고 [`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)")와 비교합니다.

```python
>>> from sklearn.model_selection import StratifiedKFold, KFold
>>> import numpy as np
>>> X, y = np.ones((50, 1)), np.hstack(([0] * 45, [1] * 5))
>>> skf = StratifiedKFold(n_splits=3)
>>> for train, test in skf.split(X, y):
...     print('train -  {}   |   test -  {}'.format(
...         np.bincount(y[train]), np.bincount(y[test])))
train -  [30  3]   |   test -  [15  2]
train -  [30  3]   |   test -  [15  2]
train -  [30  4]   |   test -  [15  1]
>>> kf = KFold(n_splits=3)
>>> for train, test in kf.split(X, y):
...     print('train -  {}   |   test -  {}'.format(
...         np.bincount(y[train]), np.bincount(y[test])))
train -  [28  5]   |   test -  [17]
train -  [28  5]   |   test -  [17]
train -  [34]   |   test -  [11  5]
```

[`StratifiedKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedKFold.html#sklearn.model_selection.StratifiedKFold "(sklref에서)")가 훈련 데이터셋과 테스트 데이터셋 모두에서 클래스 비율(약 1 / 10)을 보존하는 것을 볼 수 있습니다.

다음은 교차 검증 동작을 시각화한 것입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_cv_indices_009.png.webp](../../../scikit-learn/_images/sphx_glr_plot_cv_indices_009.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_indices.html)

[`RepeatedStratifiedKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RepeatedStratifiedKFold.html#sklearn.model_selection.RepeatedStratifiedKFold "(sklref에서)")를 사용하면 계층화 K겹을 반복마다 다른 무작위화로 n번 반복할 수 있습니다.

#### 3.1.2.2.2. 계층화 셔플 분할

[`StratifiedShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedShuffleSplit.html#sklearn.model_selection.StratifiedShuffleSplit "(sklref에서)")은 계층화된 분할을 반환하는 *ShuffleSplit*의 변형입니다. *즉* 각 타깃 클래스의 비율을 전체 세트와 같게 보존하면서 분할을 만듭니다.

다음은 교차 검증 동작을 시각화한 것입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_cv_indices_012.png.webp](../../../scikit-learn/_images/sphx_glr_plot_cv_indices_012.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_indices.html)

### 3.1.2.3. 미리 정의된 폴드 분할/검증 세트

어떤 데이터셋에는 데이터를 훈련 폴드와 검증 폴드로 나누거나 여러 교차 검증 폴드로 나누는 미리 정의된 분할이 이미 있습니다. [`PredefinedSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.PredefinedSplit.html#sklearn.model_selection.PredefinedSplit "(sklref에서)")을 사용하면 예를 들어 하이퍼파라미터를 검색할 때 이 폴드들을 사용할 수 있습니다.

예를 들어 검증 세트를 사용할 때는 검증 세트에 속하는 모든 샘플의 `test_fold`를 0으로, 나머지 모든 샘플은 -1로 설정하세요.

### 3.1.2.4. 그룹화된 데이터를 위한 교차 검증 반복자

기저의 생성 과정이 서로 의존하는 샘플의 그룹을 만들면 i.i.d. 가정이 깨집니다.

이런 데이터의 그룹화는 분야에 따라 다릅니다. 한 예는 여러 환자에게서 의료 데이터를 수집하고 환자마다 샘플을 여러 개 채취한 경우입니다. 이런 데이터는 개별 그룹에 의존할 가능성이 큽니다. 이 예에서는 각 샘플의 환자 id가 그룹 식별자가 됩니다.

이 경우 특정 그룹 집합에서 훈련한 모델이 처음 보는 그룹에 잘 일반화되는지 알고 싶습니다. 이를 측정하려면 검증 폴드의 모든 샘플이, 짝이 되는 훈련 폴드에 전혀 나타나지 않는 그룹에서 오도록 해야 합니다.

이를 위해 다음 교차 검증 분할기를 사용할 수 있습니다. 샘플의 그룹 식별자는 `groups` 매개변수로 지정합니다.

#### 3.1.2.4.1. 그룹 K겹

[`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html#sklearn.model_selection.GroupKFold "(sklref에서)")는 같은 그룹이 테스트 세트와 훈련 세트 양쪽에 나타나지 않게 하는 K겹의 변형입니다. 예를 들어 대상마다 샘플이 여러 개 있는 서로 다른 대상에서 데이터를 얻었고 모델이 개인에 매우 특화된 특성에서 학습할 만큼 유연하면, 새로운 대상에 일반화하지 못할 수 있습니다. [`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html#sklearn.model_selection.GroupKFold "(sklref에서)")를 사용하면 이런 종류의 과대적합 상황을 탐지할 수 있습니다.

대상이 세 명 있고 각각에 1부터 3까지의 숫자가 연결되어 있다고 합시다:

```python
>>> from sklearn.model_selection import GroupKFold

>>> X = [0.1, 0.2, 2.2, 2.4, 2.3, 4.55, 5.8, 8.8, 9, 10]
>>> y = ["a", "b", "b", "b", "c", "c", "c", "d", "d", "d"]
>>> groups = [1, 1, 1, 2, 2, 2, 3, 3, 3, 3]

>>> gkf = GroupKFold(n_splits=3)
>>> for train, test in gkf.split(X, y, groups=groups):
...     print("%s %s" % (train, test))
[0 1 2 3 4 5] [6 7 8 9]
[0 1 2 6 7 8 9] [3 4 5]
[3 4 5 6 7 8 9] [0 1 2]
```

각 대상은 서로 다른 테스트 폴드에 있으며, 같은 대상이 테스트와 훈련 양쪽에 있는 경우는 없습니다. 데이터가 불균형하므로 폴드의 크기가 정확히 같지는 않다는 점에 유의하세요. 폴드에 걸쳐 클래스 비율이 균형을 이루어야 한다면 [`StratifiedGroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedGroupKFold.html#sklearn.model_selection.StratifiedGroupKFold "(sklref에서)")가 더 좋은 선택입니다.

다음은 교차 검증 동작을 시각화한 것입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_cv_indices_007.png.webp](../../../scikit-learn/_images/sphx_glr_plot_cv_indices_007.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_indices.html)

[`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)")와 마찬가지로 [`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html#sklearn.model_selection.GroupKFold "(sklref에서)")의 테스트 세트는 모든 데이터의 완전한 분할을 이룹니다.

`shuffle=False`이면 [`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html#sklearn.model_selection.GroupKFold "(sklref에서)")는 각 폴드에 같은 수의 샘플을 넣으려고 하는 반면, `shuffle=True`이면 각 폴드에 같은 수의 서로 다른 그룹을 넣으려고 합니다(하지만 그룹의 크기는 고려하지 않습니다).

#### 3.1.2.4.2. StratifiedGroupKFold

[`StratifiedGroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedGroupKFold.html#sklearn.model_selection.StratifiedGroupKFold "(sklref에서)")는 [`StratifiedKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedKFold.html#sklearn.model_selection.StratifiedKFold "(sklref에서)")와 [`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html#sklearn.model_selection.GroupKFold "(sklref에서)")를 결합한 교차 검증 방식입니다. 각 그룹을 단일 분할 안에 유지하면서 각 분할에서 클래스의 분포를 보존하려는 것이 기본 발상입니다. 이는 데이터셋이 불균형해서 [`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html#sklearn.model_selection.GroupKFold "(sklref에서)")만 사용하면 치우친 분할이 만들어질 수 있을 때 유용합니다.

예는 다음과 같습니다:

```python
>>> from sklearn.model_selection import StratifiedGroupKFold
>>> X = list(range(18))
>>> y = [1] * 6 + [0] * 12
>>> groups = [1, 2, 3, 3, 4, 4, 1, 1, 2, 2, 3, 4, 5, 5, 5, 6, 6, 6]
>>> sgkf = StratifiedGroupKFold(n_splits=3)
>>> for train, test in sgkf.split(X, y, groups=groups):
...     print("%s %s" % (train, test))
[ 0  2  3  4  5  6  7 10 11 15 16 17] [ 1  8  9 12 13 14]
[ 0  1  4  5  6  7  8  9 11 12 13 14] [ 2  3 10 15 16 17]
[ 1  2  3  8  9 10 12 13 14 15 16 17] [ 0  4  5  6  7 11]
```

구현 참고 사항

- 현재 구현에서는 대부분의 시나리오에서 완전한 섞기가 불가능합니다. shuffle=True이면 다음과 같이 됩니다.

  1. 모든 그룹을 섞습니다.
  2. 안정 정렬을 사용해 클래스의 표준 편차에 따라 그룹을 정렬합니다.
  3. 정렬된 그룹을 순회하며 폴드에 할당합니다.

  이는 클래스 분포의 표준 편차가 같은 그룹만 섞인다는 뜻이며, 각 그룹에 클래스가 하나만 있을 때 유용할 수 있습니다.
- 알고리즘은 각 그룹을 n_splits개의 테스트 세트 중 하나에 탐욕적으로 할당하며, 테스트 세트 전체에서 클래스 분포의 분산을 최소화하는 테스트 세트를 선택합니다. 그룹 할당은 클래스 빈도의 분산이 가장 큰 그룹부터 가장 작은 그룹까지 진행됩니다. 즉 하나 또는 소수의 클래스에 집중된 큰 그룹이 먼저 할당됩니다.
- 이 분할은 완벽한 계층화가 가능하더라도 불균형한 분할을 만들 수 있다는 의미에서 최적이 아닙니다. 각 그룹에서 클래스의 분포가 비교적 비슷하면 [`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html#sklearn.model_selection.GroupKFold "(sklref에서)")를 사용하는 것이 더 좋습니다.

다음은 크기가 고르지 않은 그룹에 대한 교차 검증 동작을 시각화한 것입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_cv_indices_005.png.webp](../../../scikit-learn/_images/sphx_glr_plot_cv_indices_005.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_indices.html)

#### 3.1.2.4.3. Leave One Group Out

[`LeaveOneGroupOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeaveOneGroupOut.html#sklearn.model_selection.LeaveOneGroupOut "(sklref에서)")은 각 분할에서 특정 그룹 하나에 속하는 샘플을 떼어 두는 교차 검증 방식입니다. 그룹 정보는 각 샘플의 그룹을 인코딩하는 배열로 제공합니다.

따라서 각 훈련 세트는 특정 그룹과 관련된 샘플을 제외한 모든 샘플로 이루어집니다. 이는 `n_groups=1`인 [`LeavePGroupsOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeavePGroupsOut.html#sklearn.model_selection.LeavePGroupsOut "(sklref에서)")과 같으며, `n_splits`가 `groups` 매개변수에 전달한 고유 레이블의 수와 같은 [`GroupKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html#sklearn.model_selection.GroupKFold "(sklref에서)")와도 같습니다.

예를 들어 실험이 여러 개인 경우 [`LeaveOneGroupOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeaveOneGroupOut.html#sklearn.model_selection.LeaveOneGroupOut "(sklref에서)")을 사용해 서로 다른 실험에 기반한 교차 검증을 만들 수 있습니다. 하나를 제외한 모든 실험의 샘플을 사용해 훈련 세트를 만듭니다:

```python
>>> from sklearn.model_selection import LeaveOneGroupOut

>>> X = [1, 5, 10, 50, 60, 70, 80]
>>> y = [0, 1, 1, 2, 2, 2, 2]
>>> groups = [1, 1, 2, 2, 3, 3, 3]
>>> logo = LeaveOneGroupOut()
>>> for train, test in logo.split(X, y, groups=groups):
...     print("%s %s" % (train, test))
[2 3 4 5 6] [0 1]
[0 1 4 5 6] [2 3]
[0 1 2 3] [4 5 6]
```

또 다른 일반적인 응용은 시간 정보를 사용하는 것입니다. 예를 들어 그룹을 샘플의 수집 연도로 하면 시간 기반 분할에 대해 교차 검증할 수 있습니다.

#### 3.1.2.4.4. Leave P Groups Out

[`LeavePGroupsOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeavePGroupsOut.html#sklearn.model_selection.LeavePGroupsOut "(sklref에서)")은 [`LeaveOneGroupOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeaveOneGroupOut.html#sklearn.model_selection.LeaveOneGroupOut "(sklref에서)")과 비슷하지만 각 훈련/테스트 세트에서 그룹 \(P\)개와 관련된 샘플을 제거합니다. 그룹 \(P\)개의 가능한 모든 조합이 제외되므로 \(P>1\)이면 테스트 세트가 겹칩니다.

Leave-2-Group Out의 예는 다음과 같습니다:

```python
>>> from sklearn.model_selection import LeavePGroupsOut

>>> X = np.arange(6)
>>> y = [1, 1, 1, 2, 2, 2]
>>> groups = [1, 1, 2, 2, 3, 3]
>>> lpgo = LeavePGroupsOut(n_groups=2)
>>> for train, test in lpgo.split(X, y, groups=groups):
...     print("%s %s" % (train, test))
[4 5] [0 1 2 3]
[2 3] [0 1 4 5]
[0 1] [2 3 4 5]
```

#### 3.1.2.4.5. 그룹 셔플 분할

[`GroupShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupShuffleSplit.html#sklearn.model_selection.GroupShuffleSplit "(sklref에서)") 반복자는 [`ShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ShuffleSplit.html#sklearn.model_selection.ShuffleSplit "(sklref에서)")과 [`LeavePGroupsOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeavePGroupsOut.html#sklearn.model_selection.LeavePGroupsOut "(sklref에서)")의 조합처럼 동작하며, 분할마다 그룹의 부분집합을 떼어 두는 무작위 분할의 시퀀스를 생성합니다. 각 훈련/테스트 분할은 독립적으로 수행되므로 연속된 테스트 세트 사이에 보장된 관계는 없습니다.

사용 예는 다음과 같습니다:

```python
>>> from sklearn.model_selection import GroupShuffleSplit

>>> X = [0.1, 0.2, 2.2, 2.4, 2.3, 4.55, 5.8, 0.001]
>>> y = ["a", "b", "b", "b", "c", "c", "c", "a"]
>>> groups = [1, 1, 2, 2, 3, 3, 4, 4]
>>> gss = GroupShuffleSplit(n_splits=4, test_size=0.5, random_state=0)
>>> for train, test in gss.split(X, y, groups=groups):
...     print("%s %s" % (train, test))
...
[0 1 2 3] [4 5 6 7]
[2 3 6 7] [0 1 4 5]
[2 3 4 5] [0 1 6 7]
[4 5 6 7] [0 1 2 3]
```

다음은 교차 검증 동작을 시각화한 것입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_cv_indices_011.png.webp](../../../scikit-learn/_images/sphx_glr_plot_cv_indices_011.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_indices.html)

이 클래스는 [`LeavePGroupsOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeavePGroupsOut.html#sklearn.model_selection.LeavePGroupsOut "(sklref에서)")의 동작이 필요하지만 그룹의 수가 충분히 커서 그룹 \(P\)개를 떼어 두는 가능한 모든 분할을 생성하는 비용이 지나치게 클 때 유용합니다. 이런 시나리오에서 [`GroupShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupShuffleSplit.html#sklearn.model_selection.GroupShuffleSplit "(sklref에서)")은 [`LeavePGroupsOut`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LeavePGroupsOut.html#sklearn.model_selection.LeavePGroupsOut "(sklref에서)")이 생성하는 훈련/테스트 분할의 (복원 추출) 무작위 표본을 제공합니다.

### 3.1.2.5. 교차 검증 반복자를 사용해 훈련 세트와 테스트 세트 분할하기

위의 그룹 교차 검증 함수는 데이터셋을 훈련 부분집합과 테스트 부분집합으로 분할하는 데도 유용할 수 있습니다. 편의 함수 [`train_test_split`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html#sklearn.model_selection.train_test_split "(sklref에서)")은 [`ShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ShuffleSplit.html#sklearn.model_selection.ShuffleSplit "(sklref에서)")을 감싼 래퍼이므로 (클래스 레이블을 사용한) 계층화 분할만 가능하고 그룹은 고려할 수 없다는 점에 유의하세요.

훈련/테스트 분할을 수행하려면, 교차 검증 분할기의 `split()` 메서드가 출력하는 제너레이터가 내놓는 훈련 부분집합과 테스트 부분집합의 인덱스를 사용하세요. 예를 들면 다음과 같습니다:

```python
>>> import numpy as np
>>> from sklearn.model_selection import GroupShuffleSplit

>>> X = np.array([0.1, 0.2, 2.2, 2.4, 2.3, 4.55, 5.8, 0.001])
>>> y = np.array(["a", "b", "b", "b", "c", "c", "c", "a"])
>>> groups = np.array([1, 1, 2, 2, 3, 3, 4, 4])
>>> train_indx, test_indx = next(
...     GroupShuffleSplit(random_state=7).split(X, y, groups)
... )
>>> X_train, X_test, y_train, y_test = \
...     X[train_indx], X[test_indx], y[train_indx], y[test_indx]
>>> X_train.shape, X_test.shape
((6,), (2,))
>>> np.unique(groups[train_indx]), np.unique(groups[test_indx])
(array([1, 2, 4]), array([3]))
```

### 3.1.2.6. 시계열 데이터의 교차 검증

시계열 데이터는 시간상 가까운 관측값 사이의 상관(*자기상관*)이 특징입니다. 하지만 [`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)")와 [`ShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ShuffleSplit.html#sklearn.model_selection.ShuffleSplit "(sklref에서)") 같은 고전적인 교차 검증 기법은 샘플이 독립 항등 분포라고 가정하므로, 시계열 데이터에서는 훈련 인스턴스와 테스트 인스턴스 사이에 불합리한 상관이 생깁니다(일반화 오차의 추정값이 나빠집니다). 따라서 시계열 데이터에서는 모델을 훈련하는 데 사용한 관측값과 가장 덜 비슷한 “미래” 관측값에서 모델을 평가하는 것이 매우 중요합니다. 이를 달성하는 해결책 하나를 [`TimeSeriesSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html#sklearn.model_selection.TimeSeriesSplit "(sklref에서)")이 제공합니다.

#### 3.1.2.6.1. 시계열 분할

[`TimeSeriesSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html#sklearn.model_selection.TimeSeriesSplit "(sklref에서)")은 처음 폴드 \(k\)개를 훈련 세트로, \((k+1)\)번째 폴드를 테스트 세트로 반환하는 *k-fold*의 변형입니다. 표준 교차 검증 방법과 달리 연속된 훈련 세트는 그 앞의 훈련 세트를 모두 포함하는 상위 집합이라는 점에 유의하세요. 또한 남는 데이터는 모두 첫 번째 훈련 분할에 추가되며, 이 분할은 항상 모델을 훈련하는 데 사용됩니다.

이 클래스는 고정된 시간 간격으로 관측된 시계열 데이터 샘플을 교차 검증하는 데 사용할 수 있습니다. 폴드에 걸쳐 비교할 수 있는 지표를 얻으려면 폴드가 같은 기간을 나타내야 하기 때문입니다.

샘플이 6개인 데이터셋에서 3분할 시계열 교차 검증을 수행하는 예는 다음과 같습니다:

```python
>>> from sklearn.model_selection import TimeSeriesSplit

>>> X = np.array([[1, 2], [3, 4], [1, 2], [3, 4], [1, 2], [3, 4]])
>>> y = np.array([1, 2, 3, 4, 5, 6])
>>> tscv = TimeSeriesSplit(n_splits=3)
>>> print(tscv)
TimeSeriesSplit(gap=0, max_train_size=None, n_splits=3, test_size=None)
>>> for train, test in tscv.split(X):
...     print("%s %s" % (train, test))
[0 1 2] [3]
[0 1 2 3] [4]
[0 1 2 3 4] [5]
```

다음은 교차 검증 동작을 시각화한 것입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_cv_indices_013.png.webp](../../../scikit-learn/_images/sphx_glr_plot_cv_indices_013.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_indices.html)

## 3.1.3. 섞기에 관한 참고 사항

데이터의 순서가 임의적이지 않으면(예: 클래스 레이블이 같은 샘플이 연속됨) 의미 있는 교차 검증 결과를 얻기 위해 먼저 섞는 것이 필수적일 수 있습니다. 하지만 샘플이 독립 항등 분포가 아니면 그 반대일 수 있습니다. 예를 들어 샘플이 뉴스 기사에 해당하고 발행 시간순으로 정렬되어 있다면, 데이터를 섞으면 모델이 과대적합되고 검증 점수가 부풀려질 가능성이 큽니다. 훈련 샘플과 인위적으로 비슷한(시간상 가까운) 샘플에서 테스트하게 되기 때문입니다.

[`KFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.KFold.html#sklearn.model_selection.KFold "(sklref에서)") 같은 일부 교차 검증 반복자에는 분할하기 전에 데이터 인덱스를 섞는 내장 옵션이 있습니다. 다음에 유의하세요.

- 이 방법은 데이터를 직접 섞는 것보다 메모리를 덜 사용합니다.
- 기본적으로는 섞지 않습니다. [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)"), 그리드 검색 등에 `cv=some_integer`를 지정해 수행하는 (계층화) K겹 교차 검증에서도 마찬가지입니다. [`train_test_split`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html#sklearn.model_selection.train_test_split "(sklref에서)")은 여전히 무작위 분할을 반환한다는 점을 기억하세요.
- `random_state` 매개변수의 기본값은 `None`이며, 이는 `KFold(..., shuffle=True)`를 순회할 때마다 섞는 방식이 다르다는 뜻입니다. 하지만 `GridSearchCV`는 `fit` 메서드를 한 번 호출해 검증하는 각 매개변수 집합에 같은 섞기를 사용합니다.
- 각 분할에서 같은 결과를 얻으려면 `random_state`를 정수로 설정하세요.

cv 분할기의 무작위성을 제어하고 흔한 함정을 피하는 방법에 관한 자세한 내용은 [무작위성 제어하기](../common_pitfalls.md#randomness)를 참고하세요.

## 3.1.4. 교차 검증과 모델 선택

교차 검증 반복자는 모델의 최적 하이퍼파라미터를 찾기 위해 그리드 검색을 사용해 모델 선택을 직접 수행하는 데도 사용할 수 있습니다. 이는 다음 절의 주제입니다: [추정기의 하이퍼파라미터 튜닝하기](grid_search.md#grid-search).

## 3.1.5. 순열 검정 점수

[`permutation_test_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.permutation_test_score.html#sklearn.model_selection.permutation_test_score "(sklref에서)")는 [예측기](../glossary.md#term-predictor)의 성능을 평가하는 또 다른 방법을 제공합니다. 이 함수는 순열 기반 p-값을 제공하며, 이 값은 관측된 추정기의 성능을 우연히 얻을 가능성이 얼마나 되는지를 나타냅니다. 이 검정의 귀무가설은 추정기가 떼어 둔 데이터에서 올바른 예측을 하기 위해 특성과 타깃 사이의 통계적 의존성을 전혀 활용하지 못한다는 것입니다. [`permutation_test_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.permutation_test_score.html#sklearn.model_selection.permutation_test_score "(sklref에서)")는 데이터의 서로 다른 순열을 `n_permutations`개 계산해 귀무 분포를 생성합니다. 각 순열에서는 타깃값을 무작위로 섞어 특성과 타깃 사이의 모든 의존성을 제거합니다. 출력되는 p-값은 교차 검증 점수가 타깃을 치환하지 않은 실제 점수보다 좋거나 같은 순열의 비율입니다. 신뢰할 수 있는 결과를 얻으려면 보통 `n_permutations`는 100보다 크고 `cv`는 3~10폴드여야 합니다.

p-값이 낮으면 데이터셋에 특성과 타깃 사이의 실제 의존성이 어느 정도 있고, **그리고** 추정기가 이 의존성을 활용해 좋은 결과를 얻을 수 있었다는 증거가 됩니다. 반대로 p-값이 높으면 다음 중 하나 때문일 수 있습니다.

- 특성과 타깃 사이에 의존성이 없음(즉 체계적인 관계가 없으며 관측된 패턴은 무작위 우연 때문일 가능성이 큼)
- **또는** 추정기가 데이터의 의존성을 활용하지 못했음(예를 들어 과소적합되었기 때문).

후자의 경우 데이터의 구조를 활용할 수 있는 더 적절한 추정기를 사용하면 p-값이 낮아집니다.

교차 검증은 예상 점수의 범위를 추정해 추정기가 얼마나 잘 일반화되는지에 관한 정보를 제공합니다. 하지만 구조가 없는 고차원 데이터셋에서 훈련한 추정기도 순전히 우연으로 교차 검증에서 예상보다 좋은 성능을 낼 수 있습니다. 이는 보통 샘플이 수백 개 미만인 작은 데이터셋에서 일어날 수 있습니다. [`permutation_test_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.permutation_test_score.html#sklearn.model_selection.permutation_test_score "(sklref에서)")는 추정기가 특성과 타깃 사이의 실제 의존성을 찾았는지에 관한 정보를 제공하며, 추정기의 성능을 평가하는 데 도움이 될 수 있습니다.

이 검정은 데이터에 약한 구조만 있어도 낮은 p-값을 만드는 것으로 나타났다는 점에 유의하는 것이 중요합니다. 대응하는 치환된 데이터셋에는 구조가 전혀 없기 때문입니다. 따라서 이 검정은 모델이 무작위 추측을 안정적으로 능가하는지만 보여 줄 수 있습니다.

마지막으로 [`permutation_test_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.permutation_test_score.html#sklearn.model_selection.permutation_test_score "(sklref에서)")는 무차별 대입으로 계산되며 내부적으로 모델을 `(n_permutations + 1) * n_cv`개 학습시킵니다. 따라서 개별 모델의 학습이 매우 빠른 작은 데이터셋에서만 실행할 수 있습니다. `n_jobs` 매개변수를 사용하면 계산이 병렬화되어 속도가 빨라집니다.

예제

- [Test with permutations the significance of a classification score](https://scikit-learn.org/stable/auto_examples/model_selection/plot_permutation_tests_for_classification.html#sphx-glr-auto-examples-model-selection-plot-permutation-tests-for-classification-py "(sklref에서)")

참고 문헌

- Ojala and Garriga. [Permutation Tests for Studying Classifier Performance](https://www.jmlr.org/papers/volume11/ojala10a/ojala10a.pdf).
  J. Mach. Learn. Res. 2010.
