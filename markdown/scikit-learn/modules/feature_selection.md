<!-- 원문: https://scikit-learn.org/stable/modules/feature_selection.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.13. 특성 선택

[`sklearn.feature_selection`](https://scikit-learn.org/stable/api/sklearn.feature_selection.html#module-sklearn.feature_selection "(sklref에서)") 모듈의 클래스는 추정기의 정확도 점수를 개선하거나 매우 고차원인 데이터셋에서 성능을 높이기 위해, 샘플 집합의 특성 선택/차원 축소에 사용할 수 있습니다.

## 1.13.1. 분산이 낮은 특성 제거하기

[`VarianceThreshold`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.VarianceThreshold.html#sklearn.feature_selection.VarianceThreshold "(sklref에서)")는 특성 선택의 간단한 기준선 접근법입니다. 분산이 어떤 임곗값을 충족하지 않는 특성을 모두 제거합니다. 기본적으로 분산이 0인 특성, 즉 모든 샘플에서 값이 같은 특성을 모두 제거합니다.

예를 들어 불리언 특성이 있는 데이터셋이 있고, 샘플의 80%를 넘게 1이거나 0인(켜져 있거나 꺼져 있는) 특성을 모두 제거하고 싶다고 가정해 보겠습니다. 불리언 특성은 베르누이 확률 변수이며, 이런 변수의 분산은 다음과 같습니다.

\[\mathrm{Var}[X] = p(1 - p)\]

따라서 임곗값 `.8 * (1 - .8)`을 사용해 선택할 수 있습니다:

```python
>>> from sklearn.feature_selection import VarianceThreshold
>>> X = [[0, 0, 1], [0, 1, 0], [1, 0, 0], [0, 1, 1], [0, 1, 0], [0, 1, 1]]
>>> sel = VarianceThreshold(threshold=(.8 * (1 - .8)))
>>> sel.fit_transform(X)
array([[0, 1],
       [1, 0],
       [0, 0],
       [1, 1],
       [1, 0],
       [1, 1]])
```

예상대로 `VarianceThreshold`는 0을 포함할 확률이 \(p = 5/6 > .8\)인 첫 번째 열을 제거했습니다.

## 1.13.2. 단변량 특성 선택

단변량 특성 선택은 단변량 통계 검정에 기반해 가장 좋은 특성을 선택하는 방식으로 작동합니다. 추정기의 전처리 단계로 볼 수 있습니다. scikit-learn은 특성 선택 루틴을 `transform` 메서드를 구현하는 객체로 제공합니다.

- [`SelectKBest`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectKBest.html#sklearn.feature_selection.SelectKBest "(sklref에서)")는 점수가 가장 높은 특성 \(k\)개를 제외하고 모두 제거합니다
- [`SelectPercentile`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectPercentile.html#sklearn.feature_selection.SelectPercentile "(sklref에서)")은 사용자가 지정한 백분율만큼 점수가 가장 높은 특성을 제외하고 모두 제거합니다
- 각 특성에 일반적인 단변량 통계 검정을 사용합니다: 위양성률 [`SelectFpr`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFpr.html#sklearn.feature_selection.SelectFpr "(sklref에서)"), 위발견율 [`SelectFdr`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFdr.html#sklearn.feature_selection.SelectFdr "(sklref에서)"), 족별 오차 [`SelectFwe`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFwe.html#sklearn.feature_selection.SelectFwe "(sklref에서)").
- [`GenericUnivariateSelect`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.GenericUnivariateSelect.html#sklearn.feature_selection.GenericUnivariateSelect "(sklref에서)")를 사용하면 전략을 설정할 수 있는 단변량 특성 선택을 수행할 수 있습니다. 이렇게 하면 하이퍼파라미터 탐색 추정기로 가장 좋은 단변량 선택 전략을 선택할 수 있습니다.

예를 들어 F-검정을 사용해 데이터셋에서 가장 좋은 특성 두 개를 다음과 같이 가져올 수 있습니다.

```python
>>> from sklearn.datasets import load_iris
>>> from sklearn.feature_selection import SelectKBest
>>> from sklearn.feature_selection import f_classif
>>> X, y = load_iris(return_X_y=True)
>>> X.shape
(150, 4)
>>> X_new = SelectKBest(f_classif, k=2).fit_transform(X, y)
>>> X_new.shape
(150, 2)
```

이 객체들은 단변량 점수와 p-값([`SelectKBest`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectKBest.html#sklearn.feature_selection.SelectKBest "(sklref에서)")와 [`SelectPercentile`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectPercentile.html#sklearn.feature_selection.SelectPercentile "(sklref에서)")의 경우 점수만)을 반환하는 채점 함수를 입력으로 받습니다.

- 회귀용: [`r_regression`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.r_regression.html#sklearn.feature_selection.r_regression "(sklref에서)"), [`f_regression`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.f_regression.html#sklearn.feature_selection.f_regression "(sklref에서)"), [`mutual_info_regression`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.mutual_info_regression.html#sklearn.feature_selection.mutual_info_regression "(sklref에서)")
- 분류용: [`chi2`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.chi2.html#sklearn.feature_selection.chi2 "(sklref에서)"), [`f_classif`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.f_classif.html#sklearn.feature_selection.f_classif "(sklref에서)"), [`mutual_info_classif`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.mutual_info_classif.html#sklearn.feature_selection.mutual_info_classif "(sklref에서)")

F-검정에 기반한 방법은 두 확률 변수 사이의 선형 의존 정도를 추정합니다. 반면 상호 정보량 방법은 어떤 종류의 통계적 의존성이든 포착할 수 있지만, 비모수적이므로 정확하게 추정하려면 더 많은 샘플이 필요합니다. \(\chi^2\)-검정은 빈도처럼 음수가 아닌 특성에만 적용해야 합니다.

희소 데이터에서의 특성 선택

희소 데이터(즉 희소 행렬로 표현된 데이터)를 사용하면 [`chi2`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.chi2.html#sklearn.feature_selection.chi2 "(sklref에서)"), [`mutual_info_regression`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.mutual_info_regression.html#sklearn.feature_selection.mutual_info_regression "(sklref에서)"), [`mutual_info_classif`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.mutual_info_classif.html#sklearn.feature_selection.mutual_info_classif "(sklref에서)")는 데이터를 밀집으로 만들지 않고 처리합니다.

경고

분류 문제에 회귀 채점 함수를 사용하지 않도록 주의하세요. 쓸모없는 결과를 얻게 됩니다.

참고

[`SelectPercentile`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectPercentile.html#sklearn.feature_selection.SelectPercentile "(sklref에서)")과 [`SelectKBest`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectKBest.html#sklearn.feature_selection.SelectKBest "(sklref에서)")는 비지도 특성 선택도 지원합니다. `y=None`인 `score_func`를 제공해야 합니다. `score_func`는 내부에서 `X`를 사용해 점수를 계산해야 합니다.

예제

- [Univariate Feature Selection](https://scikit-learn.org/stable/auto_examples/feature_selection/plot_feature_selection.html#sphx-glr-auto-examples-feature-selection-plot-feature-selection-py "(sklref에서)")
- [Comparison of F-test and mutual information](https://scikit-learn.org/stable/auto_examples/feature_selection/plot_f_test_vs_mi.html#sphx-glr-auto-examples-feature-selection-plot-f-test-vs-mi-py "(sklref에서)")

## 1.13.3. 재귀적 특성 제거

특성에 가중치를 할당하는 외부 추정기(예: 선형 모델의 계수)가 주어졌을 때, 재귀적 특성 제거([`RFE`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.RFE.html#sklearn.feature_selection.RFE "(sklref에서)"))의 목표는 점점 더 작은 특성 집합을 재귀적으로 고려해 특성을 선택하는 것입니다. 먼저 초기 특성 집합으로 추정기를 훈련하고, (`coef_`, `feature_importances_` 같은) 특정 어트리뷰트나 콜러블을 통해 각 특성의 중요도를 얻습니다. 그런 다음 현재 특성 집합에서 가장 덜 중요한 특성을 잘라 냅니다. 선택하려는 특성 수에 도달할 때까지, 잘라 낸 집합에 이 절차를 재귀적으로 반복합니다.

[`RFECV`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.RFECV.html#sklearn.feature_selection.RFECV "(sklref에서)")는 교차 검증 루프에서 RFE를 수행해 최적의 특성 수를 찾습니다. 더 자세히 말하면, (`cv` 매개변수로 제공되는) 서로 다른 교차 검증 분할에 [`RFE`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.RFE.html#sklearn.feature_selection.RFE "(sklref에서)") 선택기를 학습시켜 선택할 특성 수를 자동으로 조정합니다. 선택된 특성 수마다 `scorer`를 사용해 [`RFE`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.RFE.html#sklearn.feature_selection.RFE "(sklref에서)") 선택기의 성능을 평가하고 함께 집계합니다. 마지막으로 점수를 폴드에 걸쳐 평균하고, 선택할 특성 수를 교차 검증 점수를 최대화하는 특성 수로 설정합니다.

예제

- [Recursive feature elimination](https://scikit-learn.org/stable/auto_examples/feature_selection/plot_rfe_digits.html#sphx-glr-auto-examples-feature-selection-plot-rfe-digits-py "(sklref에서)"): 숫자 분류 작업에서 픽셀의 관련성을 보여 주는 재귀적 특성 제거 예.
- [Recursive feature elimination with cross-validation](https://scikit-learn.org/stable/auto_examples/feature_selection/plot_rfe_with_cross_validation.html#sphx-glr-auto-examples-feature-selection-plot-rfe-with-cross-validation-py "(sklref에서)"): 교차 검증으로 선택할 특성 수를 자동으로 조정하는 재귀적 특성 제거 예.

## 1.13.4. SelectFromModel을 사용한 특성 선택

[`SelectFromModel`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFromModel.html#sklearn.feature_selection.SelectFromModel "(sklref에서)")은 학습 후에 특정 어트리뷰트(`coef_`, `feature_importances_` 등)나 `importance_getter` 콜러블을 통해 각 특성에 중요도를 할당하는 어떤 추정기와도 함께 사용할 수 있는 메타 변환기입니다. 특성값의 해당 중요도가 제공된 `threshold` 매개변수보다 낮으면 그 특성은 중요하지 않은 것으로 간주되어 제거됩니다. 임곗값을 수치로 지정하는 것 외에도, 문자열 인수를 사용해 임곗값을 찾는 내장 휴리스틱이 있습니다. 사용할 수 있는 휴리스틱은 “mean”, “median”, 그리고 “0.1*mean”처럼 이들의 부동 소수점 배수입니다. `threshold` 기준과 함께 `max_features` 매개변수를 사용해 선택할 특성 수의 상한을 설정할 수 있습니다.

사용 방법에 관한 예는 아래 절을 참고하세요.

예제

- [Model-based and sequential feature selection](https://scikit-learn.org/stable/auto_examples/feature_selection/plot_select_from_model_diabetes.html#sphx-glr-auto-examples-feature-selection-plot-select-from-model-diabetes-py "(sklref에서)")

### 1.13.4.1. L1 기반 특성 선택

L1 노름으로 페널티를 준 [선형 모델](linear_model.md#linear-model)은 희소한 해를 갖습니다. 즉 추정된 계수 중 많은 것이 0입니다. 다른 분류기와 함께 사용하기 위해 데이터의 차원을 줄이는 것이 목표라면, [`SelectFromModel`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFromModel.html#sklearn.feature_selection.SelectFromModel "(sklref에서)")과 함께 사용해 0이 아닌 계수를 선택할 수 있습니다. 특히 이런 목적에 유용한 희소 추정기로는 회귀용 [`Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)"), 분류용 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")과 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")가 있습니다:

```python
>>> from sklearn.svm import LinearSVC
>>> from sklearn.datasets import load_iris
>>> from sklearn.feature_selection import SelectFromModel
>>> X, y = load_iris(return_X_y=True)
>>> X.shape
(150, 4)
>>> lsvc = LinearSVC(C=0.01, penalty="l1", dual=False).fit(X, y)
>>> model = SelectFromModel(lsvc, prefit=True)
>>> X_new = model.transform(X)
>>> X_new.shape
(150, 3)
```

SVM에서는 매개변수 C가 희소성을 제어합니다. C가 작을수록 선택되는 특성이 적습니다. 로지스틱 회귀와 라쏘에서는 alpha 매개변수가 클수록 선택되는 특성이 적습니다.

예제

- [Lasso on dense and sparse data](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_dense_vs_sparse_data.html#sphx-glr-auto-examples-linear-model-plot-lasso-dense-vs-sparse-data-py "(sklref에서)").

L1 복원과 압축 센싱

alpha를 잘 선택하면 [라쏘](linear_model.md#lasso)는 특정 조건이 충족된다는 전제하에 적은 수의 관측값만으로 0이 아닌 변수의 정확한 집합을 완전히 복원할 수 있습니다. 특히 샘플의 수가 “충분히 커야” 하며, 그렇지 않으면 L1 모델은 무작위 수준의 성능을 냅니다. “충분히 큰” 정도는 0이 아닌 계수의 수, 특성 수의 로그, 잡음의 양, 0이 아닌 계수의 절댓값 중 최솟값, 설계 행렬 X의 구조에 따라 달라집니다. 또한 설계 행렬은 상관이 너무 크지 않아야 하는 등 특정한 성질을 갖추어야 합니다. 희소 신호 복원에 라쏘를 사용하는 방법은 압축 센싱에 관한 예제 [Compressive sensing: tomography reconstruction with L1 prior (Lasso)](https://scikit-learn.org/stable/auto_examples/applications/plot_tomography_l1_reconstruction.html#sphx-glr-auto-examples-applications-plot-tomography-l1-reconstruction-py "(sklref에서)")를 참고하세요.

0이 아닌 계수를 복원하기 위해 alpha 매개변수를 선택하는 일반적인 규칙은 없습니다. 교차 검증([`LassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoCV.html#sklearn.linear_model.LassoCV "(sklref에서)") 또는 [`LassoLarsCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsCV.html#sklearn.linear_model.LassoLarsCV "(sklref에서)"))으로 설정할 수 있지만, 이렇게 하면 페널티가 부족한 모델이 될 수 있습니다. 관련 없는 변수를 소수 포함하더라도 예측 점수에는 해롭지 않기 때문입니다. 반대로 BIC([`LassoLarsIC`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsIC.html#sklearn.linear_model.LassoLarsIC "(sklref에서)"))는 alpha를 큰 값으로 설정하는 경향이 있습니다.

참고 문헌

Richard G. Baraniuk [“Compressive Sensing”](https://doi.org/10.1109/MSP.2007.4286571),
IEEE Signal Processing Magazine [120] July 2007

### 1.13.4.2. 트리 기반 특성 선택

트리 기반 추정기([`sklearn.tree`](https://scikit-learn.org/stable/api/sklearn.tree.html#module-sklearn.tree "(sklref에서)") 모듈과 [`sklearn.ensemble`](https://scikit-learn.org/stable/api/sklearn.ensemble.html#module-sklearn.ensemble "(sklref에서)") 모듈의 트리 포레스트 참고)는 불순도 기반 특성 중요도를 계산하는 데 사용할 수 있으며, 이 중요도는 다시 ([`SelectFromModel`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFromModel.html#sklearn.feature_selection.SelectFromModel "(sklref에서)") 메타 변환기와 결합해) 관련 없는 특성을 버리는 데 사용할 수 있습니다:

```python
>>> from sklearn.ensemble import ExtraTreesClassifier
>>> from sklearn.datasets import load_iris
>>> from sklearn.feature_selection import SelectFromModel
>>> X, y = load_iris(return_X_y=True)
>>> X.shape
(150, 4)
>>> clf = ExtraTreesClassifier(n_estimators=50)
>>> clf = clf.fit(X, y)
>>> clf.feature_importances_
array([ 0.04,  0.05,  0.4,  0.4])
>>> model = SelectFromModel(clf, prefit=True)
>>> X_new = model.transform(X)
>>> X_new.shape
(150, 2)
```

예제

- [Feature importances with a forest of trees](https://scikit-learn.org/stable/auto_examples/ensemble/plot_forest_importances.html#sphx-glr-auto-examples-ensemble-plot-forest-importances-py "(sklref에서)"): 합성 데이터에서 실제로 의미 있는 특성을 복원하는 것을 보여 주는 예.
- [Permutation Importance vs Random Forest Feature Importance (MDI)](https://scikit-learn.org/stable/auto_examples/inspection/plot_permutation_importance.html#sphx-glr-auto-examples-inspection-plot-permutation-importance-py "(sklref에서)"): 불순도 기반 특성 중요도를 특성 관련성의 대용으로 사용할 때의 주의 사항을 다루는 예.

## 1.13.5. 순차적 특성 선택

순차적 특성 선택 [[sfs]](#sfs)(SFS)은 [`SequentialFeatureSelector`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SequentialFeatureSelector.html#sklearn.feature_selection.SequentialFeatureSelector "(sklref에서)") 변환기로 사용할 수 있습니다. SFS는 전진 방식이거나 후진 방식일 수 있습니다.

전진 SFS는 선택된 특성 집합에 추가할 가장 좋은 새로운 특성을 반복적으로 찾는 탐욕적 절차입니다. 구체적으로, 처음에는 특성 없이 시작해, 단일 특성으로 추정기를 훈련했을 때 교차 검증 점수를 최대화하는 특성 하나를 찾습니다. 첫 번째 특성을 선택한 다음에는 선택된 특성 집합에 새로운 특성을 추가하면서 이 절차를 반복합니다. 이 절차는 `n_features_to_select` 매개변수로 결정되는, 원하는 선택 특성 수에 도달하면 멈춥니다.

후진 SFS는 발상은 같지만 반대 방향으로 작동합니다. 특성 없이 시작해 탐욕적으로 특성을 추가하는 대신, *모든* 특성으로 시작해 집합에서 탐욕적으로 특성을 *제거*합니다. `direction` 매개변수는 전진 SFS와 후진 SFS 중 어느 것을 사용할지 제어합니다.

순차적 특성 선택에 관한 세부 사항

일반적으로 전진 선택과 후진 선택은 같은 결과를 내지 않습니다. 또한 요청한 선택 특성 수에 따라 한쪽이 다른 쪽보다 훨씬 빠를 수 있습니다. 특성이 10개 있고 7개를 선택하도록 요청하면, 전진 선택은 7번 반복해야 하지만 후진 선택은 3번만 반복하면 됩니다.

SFS는 내부 모델이 `coef_` 어트리뷰트나 `feature_importances_` 어트리뷰트를 제공하지 않아도 된다는 점에서 [`RFE`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.RFE.html#sklearn.feature_selection.RFE "(sklref에서)") 및 [`SelectFromModel`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFromModel.html#sklearn.feature_selection.SelectFromModel "(sklref에서)")과 다릅니다. 하지만 다른 접근법에 비해 더 많은 모델을 평가해야 하므로 더 느릴 수 있습니다. 예를 들어 후진 선택에서 k겹 교차 검증을 사용해 특성 `m`개에서 `m - 1`개로 가는 반복에는 모델 `m * k`개를 학습시켜야 합니다. 반면 [`RFE`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.RFE.html#sklearn.feature_selection.RFE "(sklref에서)")는 한 번만 학습하면 되고, [`SelectFromModel`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFromModel.html#sklearn.feature_selection.SelectFromModel "(sklref에서)")은 항상 한 번만 학습하며 반복이 필요 없습니다.

참고 문헌

[[sfs](#id4)]

Ferri et al, [Comparative study of techniques for
large-scale feature selection](https://doi.org/10.1016/B978-0-444-81892-8.50040-7).

예제

- [Model-based and sequential feature selection](https://scikit-learn.org/stable/auto_examples/feature_selection/plot_select_from_model_diabetes.html#sphx-glr-auto-examples-feature-selection-plot-select-from-model-diabetes-py "(sklref에서)")

## 1.13.6. 파이프라인의 일부로 특성 선택하기

특성 선택은 보통 실제 학습을 하기 전의 전처리 단계로 사용됩니다. scikit-learn에서 이를 수행하는 권장 방법은 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")을 사용하는 것입니다:

```python
clf = Pipeline([
  ('feature_selection', SelectFromModel(LinearSVC(penalty="l1"))),
  ('classification', RandomForestClassifier())
])
clf.fit(X, y)
```

이 코드에서는 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")를 [`SelectFromModel`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.SelectFromModel.html#sklearn.feature_selection.SelectFromModel "(sklref에서)")과 결합해 특성 중요도를 평가하고 가장 관련성 높은 특성을 선택합니다. 그런 다음 변환된 출력, 즉 관련 있는 특성만 사용해 [`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")를 훈련합니다. 다른 특성 선택 방법이나 특성 중요도를 평가하는 방법을 제공하는 분류기로도 비슷한 작업을 수행할 수 있습니다. 자세한 내용은 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)") 예제를 참고하세요.
