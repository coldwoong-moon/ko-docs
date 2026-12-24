<!-- 원문: https://scikit-learn.org/stable/modules/calibration.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.16. 확률 보정

분류를 수행할 때는 클래스 레이블을 예측하는 것뿐 아니라 해당 레이블의 확률도 얻고 싶은 경우가 많습니다. 이 확률은 예측에 대한 일종의 신뢰도를 제공합니다. 어떤 모델은 클래스 확률을 부정확하게 추정하고, 어떤 모델은 확률 예측을 아예 지원하지 않습니다(예: [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")의 일부 인스턴스). calibration 모듈을 사용하면 주어진 모델의 확률을 더 잘 보정하거나 확률 예측 지원을 추가할 수 있습니다.

잘 보정된 분류기는 [predict_proba](../glossary.md#term-predict_proba) 메서드의 출력을 신뢰 수준으로 직접 해석할 수 있는 확률적 분류기입니다. 예를 들어 잘 보정된 (이진) 분류기라면, [predict_proba](../glossary.md#term-predict_proba) 값이 이를테면 0.8에 가까운 샘플 가운데 약 80%가 실제로 양성 클래스에 속하도록 샘플을 분류해야 합니다.

분류기를 다시 보정하는 방법을 보여 주기 전에, 먼저 분류기가 얼마나 잘 보정되어 있는지 알아낼 방법이 필요합니다.

참고

[`sklearn.metrics.brier_score_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html#sklearn.metrics.brier_score_loss "(sklref에서)")와 [`sklearn.metrics.log_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.log_loss.html#sklearn.metrics.log_loss "(sklref에서)") 같은 확률적 예측의 엄격하게 적절한 채점 규칙은 모델의 보정(신뢰성)과 판별력(분해능), 그리고 데이터의 무작위성(불확실성)을 동시에 평가합니다. 이는 잘 알려진 Murphy [[1]](#id15)의 브라이어 점수 분해에서 나옵니다. 어느 항이 지배적인지 분명하지 않으므로, (분해의 각 항을 계산하지 않는 한) 이 점수를 보정만 평가하는 데 쓰기에는 한계가 있습니다. 예를 들어 브라이어 손실이 더 낮다고 해서 반드시 모델이 더 잘 보정되었다는 뜻은 아니며, 훨씬 더 많은 특성을 사용하는 등으로 판별력이 훨씬 높지만 보정은 더 나쁜 모델일 수도 있습니다.

## 1.16.1. 보정 곡선

*신뢰도 다이어그램*이라고도 하는 보정 곡선(Wilks 1995 [[2]](#id16))은 이진 분류기의 확률적 예측이 얼마나 잘 보정되어 있는지 비교합니다. y축에는 양성 레이블의 빈도(더 정확히는 *조건부 사건 확률* \(P(Y=1|\text{predict\_proba})\)의 추정값)를, x축에는 모델의 예측 확률 [predict_proba](../glossary.md#term-predict_proba)를 그립니다. 까다로운 부분은 y축의 값을 얻는 것입니다. scikit-learn에서는 x축이 각 구간의 평균 예측 확률을 나타내도록 예측을 구간화해 이를 해결합니다. 그러면 y축은 그 구간의 예측이 주어졌을 때 *양성의 비율*, 즉 (각 구간에서) 클래스가 양성 클래스인 샘플의 비율입니다.

구간의 수는 `n_bins` 매개변수로 제어하며, 여기에는 통상적인 편향-분산 절충이 적용됩니다. 구간의 수가 많을수록 더 세밀하게 볼 수 있지만(편향이 작음), 양성 비율의 안정적인 추정값을 만들기에 충분한 수의 샘플이 각 구간에 있도록 하려면 더 많은 데이터가 필요합니다(분산). `n_bins="cube_root"`이면 구간의 수가 자동으로 \(\lceil n_{\text{samples}}^{1/3} \rceil\)로 설정됩니다. 이 선택은 이러한 절충의 균형을 맞추는 것을 목표로 합니다. 세제곱근의 지수 1/3은 점근적으로(샘플이 매우 많은 극한에서) 최적입니다. [[10]](#id24)과 [[11]](#id25)의 부록을 참고하세요. 샘플 수가 이를테면 100개로 적으면 구간의 수가 다소 적게 반환될 수 있습니다.

위쪽 보정 곡선 그래프는 [`CalibrationDisplay.from_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibrationDisplay.html#sklearn.calibration.CalibrationDisplay.from_estimator "(sklref에서)")로 만들며, 이 함수는 [`calibration_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.calibration_curve.html#sklearn.calibration.calibration_curve "(sklref에서)")를 사용해 구간별 평균 예측 확률과 양성 비율을 계산합니다. [`CalibrationDisplay.from_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibrationDisplay.html#sklearn.calibration.CalibrationDisplay.from_estimator "(sklref에서)")는 학습된 분류기를 입력으로 받아 예측 확률을 계산하는 데 사용합니다. 따라서 분류기에는 [predict_proba](../glossary.md#term-predict_proba) 메서드가 있어야 합니다. [predict_proba](../glossary.md#term-predict_proba) 메서드가 없는 일부 분류기의 경우 [`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)")를 사용해 분류기 출력을 확률로 보정할 수 있습니다.

아래쪽 히스토그램은 각 예측 확률 구간의 샘플 수를 보여 주어 각 분류기의 동작을 이해하는 데 도움을 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_compare_calibration_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_compare_calibration_001.png.webp)](https://scikit-learn.org/stable/auto_examples/calibration/plot_compare_calibration.html)

[`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")은 손실에 대한 정준 연결 함수, 즉 [로그 손실](model_evaluation.md#log-loss)에 대한 로짓 연결을 사용하므로 그 자체로 잘 보정된 예측을 반환할 가능성이 더 높습니다. 페널티가 없는 경우 이는 이른바 **균형 성질**로 이어집니다. [[8]](#id22)과 [로지스틱 회귀](linear_model.md#logistic-regression)를 참고하세요. 위 그래프의 데이터는 선형 메커니즘에 따라 생성되었으며 이는 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)") 모델과 일치합니다(모델이 ‘올바르게 지정’되었습니다). 또한 규제 매개변수 `alpha`의 값은 적절하도록(너무 강하지도 너무 약하지도 않게) 조정되었습니다. 그 결과 이 모델은 `predict_proba` 메서드에서 정확한 예측을 반환합니다. 반면 나머지 모델은 편향된 확률을 반환하며, 편향은 모델마다 다릅니다.

[`GaussianNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.GaussianNB.html#sklearn.naive_bayes.GaussianNB "(sklref에서)")(나이브 베이즈)는 확률을 0이나 1 쪽으로 밀어내는 경향이 있습니다(히스토그램의 카운트에 주목하세요). 이는 주로 클래스가 주어졌을 때 특성이 조건부 독립이라고 가정하기 때문인데, 중복 특성이 2개 있는 이 데이터셋에서는 그렇지 않습니다.

[`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")는 반대 동작을 보입니다. 히스토그램은 확률 약 0.2와 0.9에서 봉우리를 보이며, 0이나 1에 가까운 확률은 매우 드뭅니다. 이에 대해 Niculescu-Mizil과 Caruana [[3]](#id17)는 다음과 같이 설명합니다. “배깅과 랜덤 포레스트처럼 기본 모델 집합의 예측을 평균하는 방법은 0과 1 근처의 예측을 하기 어려울 수 있다. 0이나 1에 가까워야 할 예측이 내부 기본 모델의 분산 때문에 이 값들에서 멀어지는 쪽으로 편향되기 때문이다. 예측이 구간 [0,1]로 제한되므로 분산으로 인한 오차는 0과 1 근처에서 한쪽으로 치우치는 경향이 있다. 예를 들어 어떤 사례에 대해 모델이 \(p = 0\)을 예측해야 한다면, 배깅이 이를 달성할 수 있는 유일한 방법은 배깅된 모든 트리가 0을 예측하는 것이다. 배깅이 평균하는 트리에 잡음을 추가하면, 이 잡음 때문에 일부 트리가 이 사례에 대해 0보다 큰 값을 예측하게 되어 배깅된 앙상블의 평균 예측이 0에서 멀어진다. 이 효과는 랜덤 포레스트에서 가장 강하게 관찰되는데, 랜덤 포레스트로 훈련된 기본 수준 트리는 특성의 부분 집합을 사용하므로 분산이 비교적 크기 때문이다.” 그 결과 보정 곡선은 특징적인 시그모이드 모양을 보이며, 이는 분류기가 자신의 “직관”을 더 신뢰해 보통 0이나 1에 더 가까운 확률을 반환해도 된다는 것을 나타냅니다.

[`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")(SVC)는 랜덤 포레스트보다 더 시그모이드에 가까운 곡선을 보입니다. 이는 결정 경계에 가까워 분류하기 어려운 샘플(서포트 벡터)에 초점을 맞추는 최대 마진 방법에서 전형적인 현상입니다(Niculescu-Mizil과 Caruana [[3]](#id17) 참고).

## 1.16.2. 분류기 보정하기

분류기를 보정한다는 것은 ([decision_function](../glossary.md#term-decision_function)이나 [predict_proba](../glossary.md#term-predict_proba)가 제공하는) 분류기의 출력을 [0, 1]의 보정된 확률로 매핑하는 회귀기(*보정기*라고 함)를 학습시키는 것입니다. 주어진 샘플에 대한 분류기의 출력을 \(f_i\)로 나타내면, 보정기는 조건부 사건 확률 \(P(y_i = 1 | f_i)\)를 예측하려고 합니다.

이상적으로는 처음에 분류기를 학습시키는 데 사용한 훈련 데이터와 독립적인 데이터셋에 보정기를 학습시킵니다. 분류기의 훈련 데이터에 대한 성능이 새로운 데이터에 대한 성능보다 좋기 때문입니다. 따라서 훈련 데이터에 대한 분류기 출력을 사용해 보정기를 학습시키면, 마땅한 정도보다 0과 1에 더 가까운 확률로 매핑하는 편향된 보정기가 됩니다.

## 1.16.3. 사용법

[`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)") 클래스를 사용해 분류기를 보정합니다.

[`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)")는 교차 검증 접근법을 사용해 항상 편향되지 않은 데이터로 보정기를 학습시킵니다. 데이터는 (`cv`에 따라 결정되는) \(k\)개의 `(train_set, test_set)` 쌍으로 분할됩니다. `ensemble=True`(기본값)이면 각 교차 검증 분할에 대해 다음 절차를 독립적으로 반복합니다.

1. `base_estimator`의 복제본을 훈련 부분 집합으로 훈련합니다.
2. 훈련된 `base_estimator`가 테스트 부분 집합에 대해 예측합니다.
3. 그 예측을 사용해 보정기를 학습시킵니다(데이터가 다중 클래스이면 클래스마다 보정기 하나를 학습시킵니다).

그 결과 `(classifier, calibrator)` 쌍 \(k\)개로 이루어진 앙상블이 만들어지며, 각 보정기는 대응하는 분류기의 출력을 [0, 1]로 매핑합니다. 각 쌍은 `calibrated_classifiers_` 어트리뷰트로 제공되며, 각 항목은 보정된 확률을 출력하는 [predict_proba](../glossary.md#term-predict_proba) 메서드가 있는 보정된 분류기입니다. 주 [`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)") 인스턴스의 [predict_proba](../glossary.md#term-predict_proba) 출력은 `calibrated_classifiers_` 목록에 있는 추정기 \(k\)개의 예측 확률 평균에 해당합니다. [predict](../glossary.md#term-predict)의 출력은 확률이 가장 높은 클래스입니다.

`ensemble=True`를 사용할 때는 `cv`를 신중하게 선택하는 것이 중요합니다. 모든 분할에서 훈련 부분 집합과 테스트 부분 집합 양쪽에 모든 클래스가 있어야 합니다. 훈련 부분 집합에 없는 클래스가 있으면, 그 분할의 `(classifier, calibrator)` 쌍에서 해당 클래스의 예측 확률은 기본적으로 0이 됩니다. 이는 모든 쌍에 대해 평균하는 [predict_proba](../glossary.md#term-predict_proba)를 왜곡합니다. 테스트 부분 집합에 없는 클래스가 있으면 (그 분할의 `(classifier, calibrator)` 쌍 안에서) 해당 클래스의 보정기는 양성 클래스가 없는 데이터에 학습됩니다. 그러면 보정이 효과가 없습니다.

`ensemble=False`이면 교차 검증을 사용해 [`cross_val_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html#sklearn.model_selection.cross_val_predict "(sklref에서)")로 모든 데이터에 대한 ‘편향되지 않은’ 예측을 얻습니다. 그런 다음 이 편향되지 않은 예측을 사용해 보정기를 훈련합니다. `calibrated_classifiers_` 어트리뷰트는 `(classifier, calibrator)` 쌍 하나로만 이루어지며, 여기서 분류기는 모든 데이터로 훈련된 `base_estimator`입니다. 이 경우 [`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)")의 [predict_proba](../glossary.md#term-predict_proba) 출력은 단일 `(classifier, calibrator)` 쌍에서 얻은 예측 확률입니다.

`ensemble=True`의 주요 장점은 ([배깅 메타 추정기](ensemble.md#bagging)와 비슷한) 전통적인 앙상블 효과의 이점을 얻는 것입니다. 결과 앙상블은 잘 보정되면서도 `ensemble=False`일 때보다 약간 더 정확할 것입니다. `ensemble=False`를 사용하는 주요 장점은 계산에 있습니다. 베이스 분류기와 보정기를 한 쌍만 훈련하므로 전체 학습 시간이 줄고, 최종 모델 크기가 작아지며, 예측 속도가 빨라집니다.

또는 `CalibratedClassifierCV(estimator=FrozenEstimator(estimator))`와 같이 [`FrozenEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.frozen.FrozenEstimator.html#sklearn.frozen.FrozenEstimator "(sklref에서)")를 사용해 이미 학습된 분류기를 보정할 수 있습니다. 분류기를 학습시키는 데 사용한 데이터와 보정기를 학습시키는 데 사용하는 데이터가 겹치지 않게 하는 것은 사용자의 책임입니다.

[`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)")는 `method` 매개변수를 통해 보정에 세 가지 회귀 기법 `"sigmoid"`, `"isotonic"`, `"temperature"`를 사용할 수 있도록 지원합니다.

### 1.16.3.1. 시그모이드

시그모이드 회귀기 `method="sigmoid"`는 플랫(Platt)의 로지스틱 모델 [[4]](#id18)에 기반합니다.

\[p(y_i = 1 | f_i) = \frac{1}{1 + \exp(A f_i + B)} \,,\]

여기서 \(y_i\)는 샘플 \(i\)의 참 레이블이고 \(f_i\)는 그 샘플에 대한 보정되지 않은 분류기 출력입니다. 분류기가 [predict_proba](../glossary.md#term-predict_proba)를 구현하면 \(f_i = \text{logit}(\hat{p}_i)\)는 예측 확률의 로짓이고, 그렇지 않으면 \(f_i\)는 [decision_function](../glossary.md#term-decision_function)의 값입니다. \(A\)와 \(B\)는 최대 가능도로 학습할 때 결정되는 실수입니다.

시그모이드 방법은 원시 예측에 시그모이드 함수를 적용해 [보정 곡선](#calibration-curve)을 바로잡을 수 있다고 가정합니다. 이 가정은 Platt 1999 [[4]](#id18)의 2.1절에서 일반적인 커널 함수를 사용하는 [서포트 벡터 머신](svm.md#svm)의 경우 여러 벤치마크 데이터셋에서 경험적으로 정당화되었지만, 일반적으로 반드시 성립하는 것은 아닙니다. 또한 로지스틱 모델은 보정 오차가 대칭적일 때, 즉 각 이진 클래스에 대한 분류기 출력이 분산이 같은 정규 분포를 따를 때 가장 잘 작동합니다 [[7]](#id21). 이는 출력의 분산이 같지 않은 매우 불균형한 분류 문제에서 문제가 될 수 있습니다.

일반적으로 이 방법은 샘플 크기가 작거나, 보정되지 않은 모델이 과소 확신하고 높은 출력과 낮은 출력에서 보정 오차가 비슷할 때 가장 효과적입니다.

### 1.16.3.2. 등위(Isotonic)

`method="isotonic"`은 단계적 비감소 함수를 출력하는 비모수적 등위 회귀기를 학습시킵니다. [`sklearn.isotonic`](https://scikit-learn.org/stable/api/sklearn.isotonic.html#module-sklearn.isotonic "(sklref에서)")을 참고하세요. 다음을 최소화합니다.

\[\sum_{i=1}^{n} (y_i - \hat{f}_i)^2\]

단, \(f_i \geq f_j\)일 때마다 \(\hat{f}_i \geq \hat{f}_j\)라는 조건을 만족해야 합니다. 여기서 \(y_i\)는 샘플 \(i\)의 참 레이블이고, \(f_i\)는 [predict_proba](../glossary.md#term-predict_proba)에서 얻은 보정되지 않은 예측 확률 또는 [decision_function](../glossary.md#term-decision_function)에서 얻은 점수이며, \(\hat{f}_i\)는 다시 보정된 확률입니다.

이 방법은 매핑 함수가 단조 증가해야 한다는 것이 유일한 제한이므로 `'sigmoid'`보다 더 일반적입니다. 따라서 보정되지 않은 모델의 어떤 단조 왜곡도 바로잡을 수 있어 더 강력합니다. 하지만 특히 작은 데이터셋에서 과대적합하기 더 쉽습니다 [[6]](#id20).

전반적으로 과대적합을 피할 만큼 데이터가 충분하면(약 1000개 샘플 이상) `'isotonic'`은 `'sigmoid'`와 비슷하거나 더 나은 성능을 냅니다 [[3]](#id17).

참고

AUC 같은 순위 지표에 미치는 영향

일반적으로 보정은 ROC-AUC 같은 순위 지표에 영향을 주지 않을 것으로 예상됩니다. 하지만 `method="isotonic"`을 사용하면 등위 회귀가 예측 확률에 동점을 만들므로 보정 후에 이 지표가 달라질 수 있습니다. 이는 모델 예측의 불확실성 범위 안에 있는 것으로 볼 수 있습니다. 순위, 따라서 AUC 점수를 엄격하게 유지하고 싶다면 `method="sigmoid"`를 사용하세요. 이는 순단조 변환이므로 순위를 유지합니다.

### 1.16.3.3. 다중 클래스 지원

등위 회귀기와 시그모이드 회귀기는 모두 1차원 데이터(예: 이진 분류 출력)만 지원하지만, `base_estimator`가 다중 클래스 예측을 지원하면 다중 클래스 분류로 확장됩니다. 다중 클래스 예측의 경우 [`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)")는 [OneVsRestClassifier](multiclass.md#ovr-classification) 방식으로 각 클래스를 별도로 보정합니다 [[5]](#id19). 확률을 예측할 때는 각 클래스의 보정된 확률을 따로 예측합니다. 이 확률들의 합이 반드시 1이 되는 것은 아니므로, 후처리를 수행해 정규화합니다.

반면 온도 스케일링은 로짓으로 작업하고 마지막에 소프트맥스 함수를 적용하므로 다중 클래스 예측을 자연스럽게 지원합니다.

### 1.16.3.4. 온도 스케일링

클래스가 \(n\)개인 다중 클래스 분류 문제에서 온도 스케일링 [[9]](#id23)(`method="temperature"`)은 소프트맥스 함수를 온도 매개변수 \(T\)로 수정해 클래스 확률을 만듭니다.

\[\mathrm{softmax}\left(\frac{z}{T}\right) \,,\]

여기서 주어진 샘플에 대해 \(z\)는 보정할 추정기가 예측한 각 클래스의 로짓 벡터입니다. scikit-learn API에서 이는 [decision_function](../glossary.md#term-decision_function)의 출력이나 [predict_proba](../glossary.md#term-predict_proba)의 로그에 해당합니다. 확률을 로짓으로 변환할 때는 0의 로그로 인한 수치 문제를 피하기 위해 먼저 아주 작은 양의 상수를 더한 다음 자연로그를 적용합니다.

매개변수 \(T\)는 따로 떼어 둔 (보정) 세트에서 [`log_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.log_loss.html#sklearn.metrics.log_loss "(sklref에서)"), 즉 교차 엔트로피 손실을 최소화해 학습합니다. \(T\)는 소프트맥스 출력에서 최댓값의 위치에 영향을 주지 않습니다. 따라서 온도 스케일링은 보정하는 추정기의 정확도를 바꾸지 않습니다.

다른 보정 방법에 비해 온도 스케일링의 주요 장점은, 클래스마다 매개변수를 추가하는 “일대다” 방식과 달리 자유 매개변수 하나만으로 (더) 잘 보정된 다중 클래스 확률을 얻는 자연스러운 방법을 제공한다는 것입니다.

예제

- [Probability Calibration curves](https://scikit-learn.org/stable/auto_examples/calibration/plot_calibration_curve.html#sphx-glr-auto-examples-calibration-plot-calibration-curve-py "(sklref에서)")
- [Probability Calibration for 3-class classification](https://scikit-learn.org/stable/auto_examples/calibration/plot_calibration_multiclass.html#sphx-glr-auto-examples-calibration-plot-calibration-multiclass-py "(sklref에서)")
- [Probability calibration of classifiers](https://scikit-learn.org/stable/auto_examples/calibration/plot_calibration.html#sphx-glr-auto-examples-calibration-plot-calibration-py "(sklref에서)")
- [Comparison of Calibration of Classifiers](https://scikit-learn.org/stable/auto_examples/calibration/plot_compare_calibration.html#sphx-glr-auto-examples-calibration-plot-compare-calibration-py "(sklref에서)")

참고 문헌

[[1](#id1)]

Allan H. Murphy (1973).
[“A New Vector Partition of the Probability Score”](https://doi.org/10.1175/1520-0450(1973)012%3C0595:ANVPOT%3E2.0.CO;2)
Journal of Applied Meteorology and Climatology, 12(4), 595-600

[[2](#id2)]

[On the combination of forecast probabilities for
consecutive precipitation periods.](https://doi.org/10.1175/1520-0434(1990)005%3C0640:OTCOFP%3E2.0.CO;2)
Wea. Forecasting, 5, 640–650., Wilks, D. S., 1990a

[3]
([1](#id6),[2](#id7),[3](#id12))

[Predicting Good Probabilities with Supervised Learning](https://www.cs.cornell.edu/~alexn/papers/calibration.icml05.crc.rev3.pdf),
A. Niculescu-Mizil & R. Caruana, ICML 2005

[4]
([1](#id8),[2](#id9))

[Probabilistic Outputs for Support Vector Machines and Comparisons
to Regularized Likelihood Methods.](https://www.cs.colorado.edu/~mozer/Teaching/syllabi/6622/papers/Platt1999.pdf)
J. Platt, (1999)

[[5](#id13)]

[Transforming Classifier Scores into Accurate Multiclass
Probability Estimates.](https://dl.acm.org/doi/pdf/10.1145/775047.775151)
B. Zadrozny & C. Elkan, (KDD 2002)

[[6](#id11)]

[Predicting accurate probabilities with a ranking loss.](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4180410/)
Menon AK, Jiang XJ, Vembu S, Elkan C, Ohno-Machado L.
Proc Int Conf Mach Learn. 2012;2012:703-710

[[7](#id10)]

[Beyond sigmoids: How to obtain well-calibrated probabilities from
binary classifiers with beta calibration](https://projecteuclid.org/euclid.ejs/1513306867)
Kull, M., Silva Filho, T. M., & Flach, P. (2017).

[[8](#id5)]

Mario V. Wüthrich, Michael Merz (2023).
[“Statistical Foundations of Actuarial Learning and its Applications”](https://doi.org/10.1007/978-3-031-12409-9)
Springer Actuarial

[[9](#id14)]

[On Calibration of Modern Neural Networks](https://proceedings.mlr.press/v70/guo17a/guo17a.pdf),
C. Guo, G. Pleiss, Y. Sun, & K. Q. Weinberger, ICML 2017.

[[10](#id3)]

Charles J. Stone. (1982).
[“Optimal Global Rates of Convergence for Nonparametric Regression.”](https://doi.org/10.1214/aos/1176345969)
The annals of statistics, 1040-1053.

[[11](#id4)]

Timo Dimitriadis, Tilmann Gneiting, and Alexander I. Jordan. (2021).
[“Stable reliability diagrams for probabilistic classifiers”](https://doi.org/10.1073/pnas.2016191118)
Proceedings of the National Academy of Sciences, 118(8), e2016191118.
