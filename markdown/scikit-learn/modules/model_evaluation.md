<!-- 원문: https://scikit-learn.org/stable/modules/model_evaluation.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 3.4. 지표와 채점: 예측의 품질을 정량화하기

## 3.4.1. 어떤 채점 함수를 사용해야 할까요?

많은 점수와 [평가 지표](../glossary.md#term-evaluation-metrics)의 세부 사항을 자세히 살펴보기 전에, 통계적 결정 이론에서 영감을 받아 **지도 학습**을 위한 **채점 함수**를 선택하는 지침을 제시합니다. [[Gneiting2009]](#gneiting2009)를 참고하세요.

- *어떤 채점 함수를 사용해야 할까요?*
- *내 작업에 좋은 채점 함수는 무엇일까요?*

간단히 말해 kaggle 대회나 업무 상황에서처럼 채점 함수가 주어져 있으면 그것을 사용하세요. 자유롭게 선택할 수 있다면 예측의 궁극적인 목표와 용도를 고려하는 것에서 시작합니다. 다음 두 단계를 구별하는 것이 유용합니다.

- 예측하기
- 의사 결정

**예측하기:** 보통 반응 변수 \(Y\)는 확률 변수입니다. 즉 특성 \(X\)의 *결정론적* 함수 \(Y = g(X)\)가 *없습니다*. 대신 \(Y\)의 확률 분포 \(F\)가 있습니다. *확률적 예측*이라고 하는 전체 분포의 예측을 목표로 할 수도 있고, 그 분포 \(F\)의 성질이나 범함수를 선택해 *점 예측*을 내는 것을 목표로 할 수도 있습니다. scikit-learn은 후자에 더 초점을 맞춥니다. 일반적인 예로는 (\(X\)를 조건으로 하는) 반응 변수 \(Y\)의 평균(기댓값), 중앙값 또는 분위수가 있습니다.

이것이 정해지면 그 (타깃) 범함수에 대해 **엄격하게 일치하는(strictly consistent)** 채점 함수를 사용하세요. [[Gneiting2009]](#gneiting2009)를 참고하세요. 이는 *예측* `y_pred`*와 참 타깃 범함수 사이의 거리를* \(Y\)*의 관측값*, 즉 `y_true`*를 사용해 측정하는 것*에 부합하는 채점 함수를 사용한다는 뜻입니다. 분류의 경우 **엄격하게 적정한 채점 규칙(strictly proper scoring rules)**은 엄격하게 일치하는 채점 함수와 같습니다. [채점 규칙에 관한 위키백과 항목](https://en.wikipedia.org/wiki/Scoring_rule)과 [[Gneiting2007]](#gneiting2007)을 참고하세요. 아래의 표에 예가 있습니다. 일치하는 채점 함수는 *“진실을 말하는 것이 […] 기댓값 면에서 최적의 전략이라는 것”*을 보장한다는 점에서 *자백제* 역할을 한다고 말할 수 있습니다 [[Gneiting2014]](#gneiting2014).

엄격하게 일치하는 채점 함수를 선택하고 나면, 모델 훈련의 손실 함수와 모델 평가 및 모델 비교의 지표/점수 양쪽에 모두 사용하는 것이 가장 좋습니다.

회귀기의 예측은 [predict](../glossary.md#term-predict)로 수행하지만 분류기의 예측은 보통 [predict_proba](../glossary.md#term-predict_proba)로 수행한다는 점에 유의하세요.

**의사 결정:** 가장 일반적인 결정은 이진 분류 작업에서 이루어지며, 이때 [predict_proba](../glossary.md#term-predict_proba)의 결과가 단일 결과로 바뀝니다. 예를 들어 예측된 강수 확률에서 어떻게 행동할지(우산 같은 완화 조치를 취할지 여부)를 결정합니다. 분류기에서 이는 [predict](../glossary.md#term-predict)가 반환하는 것입니다. [클래스 예측을 위한 결정 임곗값 튜닝하기](classification_threshold.md#threshold-tuning)도 참고하세요. 이런 결정의 여러 측면을 측정하는 채점 함수가 많이 있으며, 대부분은 [`metrics.confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html#sklearn.metrics.confusion_matrix "(sklref에서)")로 다루거나 여기에서 도출할 수 있습니다.

**엄격하게 일치하는 채점 함수의 목록:** 다음은 실제 작업에서 가장 관련 있는 통계적 범함수 몇 가지와 이에 대응하는 엄격하게 일치하는 채점 함수의 목록입니다. 이 목록은 완전하지 않으며 더 많은 것이 있다는 점에 유의하세요. 특정한 것을 선택하는 방법에 관한 추가 기준은 [[Fissler2022]](#fissler2022)를 참고하세요.

| 범함수 | 채점 함수 또는 손실 함수 | 반응 `y` | 예측 |
| --- | --- | --- | --- |
| **분류** |  |  |  |
| 평균 | [Brier score](#brier-score-loss) 1 | 다중 클래스 | `predict_proba` |
| 평균 | [로그 손실](#log-loss) | 다중 클래스 | `predict_proba` |
| 최빈값 | [zero-one loss](#zero-one-loss) 2 | 다중 클래스 | `predict`, 범주형 |
| **회귀** |  |  |  |
| 평균 | [squared error](#mean-squared-error) 3 | 모든 실수 | `predict`, 모든 실수 |
| 평균 | [푸아송 이탈도](#mean-tweedie-deviance) | 음수가 아님 | `predict`, 엄격한 양수 |
| 평균 | [감마 이탈도](#mean-tweedie-deviance) | 엄격한 양수 | `predict`, 엄격한 양수 |
| 평균 | [Tweedie 이탈도](#mean-tweedie-deviance) | `power`에 따라 다름 | `predict`, `power`에 따라 다름 |
| 중앙값 | [절대 오차](#mean-absolute-error) | 모든 실수 | `predict`, 모든 실수 |
| 분위수 | [핀볼 손실](#pinball-loss) | 모든 실수 | `predict`, 모든 실수 |
| 최빈값 | 일치하는 것이 존재하지 않음 | 실수 |  |

1 브라이어 점수는 원-핫 인코딩된 타깃을 사용하는 분류에서 제곱 오차의 다른 이름일 뿐입니다.

2 0-1 손실은 최빈값에 대해 일치할 뿐 엄격하게 일치하지는 않습니다. 0-1 손실은 1에서 정확도 점수를 뺀 것과 같습니다. 즉 점숫값은 다르지만 순위는 같습니다.

3 R²는 제곱 오차와 같은 순위를 제공합니다.

**가상의 예:** 위의 논의를 더 구체적으로 만들어 보겠습니다. 안정적인 인터넷이나 Wi-Fi 연결을 유지하는 것과 같은 네트워크 신뢰성 공학의 상황을 생각해 봅시다. 네트워크 제공자로서 여러분은 시간에 따른 네트워크 부하와 많은 흥미로운 특성이 들어 있는, 네트워크 연결 로그 항목의 데이터셋에 접근할 수 있습니다. 목표는 연결의 신뢰성을 높이는 것입니다. 실제로 여러분은 고객에게 전체 날짜의 99% 이상에서 1분보다 긴 연결 중단이 없다고 약속합니다. 따라서 언제 대역폭을 추가해야 하는지 미리 알아 고객을 만족시키기 위해, (하루 중 가장 긴 연결 중단 시간의) 99% 분위수 예측에 관심이 있습니다. 그러므로 *타깃 범함수*는 99% 분위수입니다. 위의 표에서 핀볼 손실을 채점 함수로 선택해(선택의 여지가 많지 않으니 당연합니다) 모델 훈련(예: `HistGradientBoostingRegressor(loss="quantile", quantile=0.99)`)과 모델 평가(`mean_pinball_loss(..., alpha=0.99)`, 인수 이름이 `quantile`과 `alpha`로 서로 다른 점은 양해 바랍니다)에 모두 사용합니다. 하이퍼파라미터를 찾는 그리드 검색이든, `QuantileRegressor(quantile=0.99)` 같은 다른 모델과의 비교이든 마찬가지입니다.

참고 문헌

[[Gneiting2007](#id3)]

T. Gneiting and A. E. Raftery. [Strictly Proper
Scoring Rules, Prediction, and Estimation](https://doi.org/10.1198/016214506000001437)
In: Journal of the American Statistical Association 102 (2007),
pp. 359– 378.
[link to pdf](https://sites.stat.washington.edu/raftery/Research/PDF/Gneiting2007jasa.pdf)

[Gneiting2009]
([1](#id1),[2](#id2))

T. Gneiting. [Making and Evaluating Point Forecasts](https://arxiv.org/abs/0912.0902)
Journal of the American Statistical Association 106 (2009): 746 - 762.

[[Gneiting2014](#id4)]

T. Gneiting and M. Katzfuss. [Probabilistic Forecasting](https://doi.org/10.1146/annurev-statistics-062713-085831). In: Annual Review of Statistics and Its Application 1.1 (2014), pp. 125–151.

[[Fissler2022](#id5)]

T. Fissler, C. Lorentzen and M. Mayer. [Model
Comparison and Calibration Assessment: User Guide for Consistent Scoring
Functions in Machine Learning and Actuarial Practice.](https://arxiv.org/abs/2202.12780)

## 3.4.2. 채점 API 개요

모델 예측의 품질을 평가하는 API는 3가지입니다.

- **추정기 score 메서드**: 추정기에는 풀도록 설계된 문제에 대한 기본 평가 기준을 제공하는 `score` 메서드가 있습니다. 가장 일반적으로 분류기에서는 [정확도](#accuracy-score), 회귀기에서는 [결정 계수](#r2-score)(\(R^2\))입니다. 각 추정기의 세부 사항은 해당 문서에서 찾을 수 있습니다.
- **Scoring 매개변수**: [교차 검증](cross_validation.md#cross-validation)을 사용하는 모델 평가 도구([`model_selection.GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)"), [`model_selection.validation_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.validation_curve.html#sklearn.model_selection.validation_curve "(sklref에서)"), [`linear_model.LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)") 등)는 내부 *채점* 전략에 의존합니다. 이는 해당 도구의 `scoring` 매개변수로 지정할 수 있으며, [scoring 매개변수: 모델 평가 규칙 정의하기](#scoring-parameter) 절에서 다룹니다.
- **지표 함수**: [`sklearn.metrics`](https://scikit-learn.org/stable/api/sklearn.metrics.html#module-sklearn.metrics "(sklref에서)") 모듈은 특정 목적을 위해 예측 오차를 평가하는 함수를 구현합니다. 이 지표들은 [분류 지표](#classification-metrics), [다중 레이블 순위 지표](#multilabel-ranking-metrics), [회귀 지표](#regression-metrics), [군집화 지표](#clustering-metrics) 절에서 자세히 설명합니다.

마지막으로 [더미 추정기](#dummy-estimators)는 무작위 예측에 대한 이 지표들의 기준값을 얻는 데 유용합니다.

더 보기

추정기나 예측이 아니라 *샘플* 사이의 “쌍별” 지표는 [쌍별 거리 척도, 유사도, 커널](metrics.md#metrics) 절을 참고하세요.

## 3.4.3. `scoring` 매개변수: 모델 평가 규칙 정의하기

내부적으로 [교차 검증](cross_validation.md#cross-validation)을 사용하는 모델 선택 및 평가 도구([`model_selection.GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)"), [`model_selection.validation_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.validation_curve.html#sklearn.model_selection.validation_curve "(sklref에서)"), [`linear_model.LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)") 등)는 평가하는 추정기에 어떤 지표를 적용할지 제어하는 `scoring` 매개변수를 받습니다.

다음과 같은 여러 방법으로 지정할 수 있습니다.

- `None`: 추정기의 기본 평가 기준(즉 추정기의 `score` 메서드에서 사용하는 지표)을 사용합니다.
- [문자열 이름](#scoring-string-names): 일반적인 지표는 문자열 이름으로 전달할 수 있습니다.
- [콜러블](#scoring-callable): 더 복잡한 지표는 사용자 정의 지표 콜러블(예: 함수)로 전달할 수 있습니다.

어떤 도구는 여러 지표 평가도 허용합니다. 자세한 내용은 [여러 지표 평가 사용하기](#multimetric-scoring)를 참고하세요.

### 3.4.3.1. 문자열 이름 스코어러

가장 일반적인 사용 사례에서는 `scoring` 매개변수에 문자열 이름을 사용해 스코어러 객체를 지정할 수 있습니다. 아래 표는 가능한 모든 값을 보여 줍니다. 모든 스코어러 객체는 **높은 반환값이 낮은 반환값보다 더 좋다**는 규칙을 따릅니다. 따라서 [`metrics.mean_squared_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_error.html#sklearn.metrics.mean_squared_error "(sklref에서)")처럼 모델과 데이터 사이의 거리를 측정하는 지표는 지표의 부호를 바꾼 값을 반환하는 ‘neg_mean_squared_error’로 사용할 수 있습니다.

| 채점 문자열 이름 | 함수 | 설명 |
| --- | --- | --- |
| **분류** |  |  |
| ‘accuracy’ | [`metrics.accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.accuracy_score.html#sklearn.metrics.accuracy_score "(sklref에서)") |  |
| ‘balanced_accuracy’ | [`metrics.balanced_accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.balanced_accuracy_score.html#sklearn.metrics.balanced_accuracy_score "(sklref에서)") |  |
| ‘top_k_accuracy’ | [`metrics.top_k_accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.top_k_accuracy_score.html#sklearn.metrics.top_k_accuracy_score "(sklref에서)") |  |
| ‘average_precision’ | [`metrics.average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html#sklearn.metrics.average_precision_score "(sklref에서)") |  |
| ‘neg_brier_score’ | [`metrics.brier_score_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html#sklearn.metrics.brier_score_loss "(sklref에서)") | `predict_proba` 지원 필요 |
| ‘f1’ | [`metrics.f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)") | 이진 타깃용 |
| ‘f1_micro’ | [`metrics.f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)") | 마이크로 평균 |
| ‘f1_macro’ | [`metrics.f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)") | 매크로 평균 |
| ‘f1_weighted’ | [`metrics.f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)") | 가중 평균 |
| ‘f1_samples’ | [`metrics.f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)") | 다중 레이블 샘플별 |
| ‘neg_log_loss’ | [`metrics.log_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.log_loss.html#sklearn.metrics.log_loss "(sklref에서)") | `predict_proba` 지원 필요 |
| ‘precision’ 등 | [`metrics.precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_score.html#sklearn.metrics.precision_score "(sklref에서)") | 접미사는 ‘f1’과 같이 적용됨 |
| ‘recall’ 등 | [`metrics.recall_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.recall_score.html#sklearn.metrics.recall_score "(sklref에서)") | 접미사는 ‘f1’과 같이 적용됨 |
| ‘jaccard’ 등 | [`metrics.jaccard_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.jaccard_score.html#sklearn.metrics.jaccard_score "(sklref에서)") | 접미사는 ‘f1’과 같이 적용됨 |
| ‘roc_auc’ | [`metrics.roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)") |  |
| ‘roc_auc_ovr’ | [`metrics.roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)") |  |
| ‘roc_auc_ovo’ | [`metrics.roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)") |  |
| ‘roc_auc_ovr_weighted’ | [`metrics.roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)") |  |
| ‘roc_auc_ovo_weighted’ | [`metrics.roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)") |  |
| ‘d2_log_loss_score’ | [`metrics.d2_log_loss_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_log_loss_score.html#sklearn.metrics.d2_log_loss_score "(sklref에서)") | `predict_proba` 지원 필요 |
| ‘d2_brier_score’ | [`metrics.d2_brier_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_brier_score.html#sklearn.metrics.d2_brier_score "(sklref에서)") | `predict_proba` 지원 필요 |
| **군집화** |  |  |
| ‘adjusted_mutual_info_score’ | [`metrics.adjusted_mutual_info_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_mutual_info_score.html#sklearn.metrics.adjusted_mutual_info_score "(sklref에서)") |  |
| ‘adjusted_rand_score’ | [`metrics.adjusted_rand_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_rand_score.html#sklearn.metrics.adjusted_rand_score "(sklref에서)") |  |
| ‘completeness_score’ | [`metrics.completeness_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.completeness_score.html#sklearn.metrics.completeness_score "(sklref에서)") |  |
| ‘fowlkes_mallows_score’ | [`metrics.fowlkes_mallows_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.fowlkes_mallows_score.html#sklearn.metrics.fowlkes_mallows_score "(sklref에서)") |  |
| ‘homogeneity_score’ | [`metrics.homogeneity_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.homogeneity_score.html#sklearn.metrics.homogeneity_score "(sklref에서)") |  |
| ‘mutual_info_score’ | [`metrics.mutual_info_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mutual_info_score.html#sklearn.metrics.mutual_info_score "(sklref에서)") |  |
| ‘normalized_mutual_info_score’ | [`metrics.normalized_mutual_info_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.normalized_mutual_info_score.html#sklearn.metrics.normalized_mutual_info_score "(sklref에서)") |  |
| ‘rand_score’ | [`metrics.rand_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.rand_score.html#sklearn.metrics.rand_score "(sklref에서)") |  |
| ‘v_measure_score’ | [`metrics.v_measure_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.v_measure_score.html#sklearn.metrics.v_measure_score "(sklref에서)") |  |
| **회귀** |  |  |
| ‘explained_variance’ | [`metrics.explained_variance_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.explained_variance_score.html#sklearn.metrics.explained_variance_score "(sklref에서)") |  |
| ‘neg_max_error’ | [`metrics.max_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.max_error.html#sklearn.metrics.max_error "(sklref에서)") |  |
| ‘neg_mean_absolute_error’ | [`metrics.mean_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_error.html#sklearn.metrics.mean_absolute_error "(sklref에서)") |  |
| ‘neg_mean_squared_error’ | [`metrics.mean_squared_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_error.html#sklearn.metrics.mean_squared_error "(sklref에서)") |  |
| ‘neg_root_mean_squared_error’ | [`metrics.root_mean_squared_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.root_mean_squared_error.html#sklearn.metrics.root_mean_squared_error "(sklref에서)") |  |
| ‘neg_mean_squared_log_error’ | [`metrics.mean_squared_log_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_log_error.html#sklearn.metrics.mean_squared_log_error "(sklref에서)") |  |
| ‘neg_root_mean_squared_log_error’ | [`metrics.root_mean_squared_log_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.root_mean_squared_log_error.html#sklearn.metrics.root_mean_squared_log_error "(sklref에서)") |  |
| ‘neg_median_absolute_error’ | [`metrics.median_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.median_absolute_error.html#sklearn.metrics.median_absolute_error "(sklref에서)") |  |
| ‘r2’ | [`metrics.r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)") |  |
| ‘neg_mean_poisson_deviance’ | [`metrics.mean_poisson_deviance`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_poisson_deviance.html#sklearn.metrics.mean_poisson_deviance "(sklref에서)") |  |
| ‘neg_mean_gamma_deviance’ | [`metrics.mean_gamma_deviance`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_gamma_deviance.html#sklearn.metrics.mean_gamma_deviance "(sklref에서)") |  |
| ‘neg_mean_absolute_percentage_error’ | [`metrics.mean_absolute_percentage_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_percentage_error.html#sklearn.metrics.mean_absolute_percentage_error "(sklref에서)") |  |
| ‘d2_absolute_error_score’ | [`metrics.d2_absolute_error_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_absolute_error_score.html#sklearn.metrics.d2_absolute_error_score "(sklref에서)") |  |

사용 예:

```python
>>> from sklearn import svm, datasets
>>> from sklearn.model_selection import cross_val_score
>>> X, y = datasets.load_iris(return_X_y=True)
>>> clf = svm.SVC(random_state=0)
>>> cross_val_score(clf, X, y, cv=5, scoring='recall_macro')
array([0.96, 0.96, 0.96, 0.93, 1.        ])
```

참고

잘못된 채점 이름을 전달하면 `InvalidParameterError`가 발생합니다. [`get_scorer_names`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.get_scorer_names.html#sklearn.metrics.get_scorer_names "(sklref에서)")를 호출해 사용할 수 있는 모든 스코어러의 이름을 가져올 수 있습니다.

### 3.4.3.2. 콜러블 스코어러

더 복잡한 사용 사례와 더 큰 유연성을 위해 `scoring` 매개변수에 콜러블을 전달할 수 있습니다. 방법은 다음과 같습니다.

- [make_scorer로 미리 정의된 지표 조정하기](#scoring-adapt-metric)
- [사용자 정의 스코어러 객체 만들기](#scoring-custom)(가장 유연함)

#### 3.4.3.2.1. `make_scorer`로 미리 정의된 지표 조정하기

다음 지표 함수는 이름이 있는 스코어러로 구현되어 있지 않습니다. [`fbeta_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.fbeta_score.html#sklearn.metrics.fbeta_score "(sklref에서)")처럼 추가 매개변수가 필요한 것도 그 이유 중 하나입니다. 이들은 `scoring` 매개변수에 전달할 수 없습니다. 대신 해당 콜러블을 사용자가 설정할 수 있는 매개변수의 값과 함께 [`make_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.make_scorer.html#sklearn.metrics.make_scorer "(sklref에서)")에 전달해야 합니다.

| 함수 | 매개변수 | 사용 예 |
| --- | --- | --- |
| **분류** |  |  |
| `metrics.fbeta_score` | `beta` | `make_scorer(fbeta_score, beta=2)` |
| **회귀** |  |  |
| `metrics.mean_tweedie_deviance` | `power` | `make_scorer(mean_tweedie_deviance, power=1.5)` |
| `metrics.mean_pinball_loss` | `alpha` | `make_scorer(mean_pinball_loss, alpha=0.95)` |
| `metrics.d2_tweedie_score` | `power` | `make_scorer(d2_tweedie_score, power=1.5)` |
| `metrics.d2_pinball_score` | `alpha` | `make_scorer(d2_pinball_score, alpha=0.95)` |

일반적인 사용 사례 하나는 [`fbeta_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.fbeta_score.html#sklearn.metrics.fbeta_score "(sklref에서)") 함수의 `beta` 매개변수처럼, 매개변수에 기본값이 아닌 값을 사용해 라이브러리의 기존 지표 함수를 감싸는 것입니다:

```python
>>> from sklearn.metrics import fbeta_score, make_scorer
>>> ftwo_scorer = make_scorer(fbeta_score, beta=2)
>>> from sklearn.model_selection import GridSearchCV
>>> from sklearn.svm import LinearSVC
>>> grid = GridSearchCV(LinearSVC(), param_grid={'C': [1, 10]},
...                     scoring=ftwo_scorer, cv=5)
```

[`sklearn.metrics`](https://scikit-learn.org/stable/api/sklearn.metrics.html#module-sklearn.metrics "(sklref에서)") 모듈은 정답과 예측이 주어졌을 때 예측 오차를 측정하는 간단한 함수 모음도 제공합니다.

- `_score`로 끝나는 함수는 최대화할 값을 반환하며, 높을수록 좋습니다.
- `_error`, `_loss` 또는 `_deviance`로 끝나는 함수는 최소화할 값을 반환하며, 낮을수록 좋습니다. [`make_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.make_scorer.html#sklearn.metrics.make_scorer "(sklref에서)")를 사용해 스코어러 객체로 변환할 때는 `greater_is_better` 매개변수를 `False`로 설정하세요(기본값은 `True`이며, 아래의 매개변수 설명을 참고하세요).

#### 3.4.3.2.2. 사용자 정의 스코어러 객체 만들기

[`make_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.make_scorer.html#sklearn.metrics.make_scorer "(sklref에서)")를 사용해 자신만의 사용자 정의 스코어러 객체를 만들 수 있습니다.

`make_scorer`를 사용한 사용자 정의 스코어러 객체

[`make_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.make_scorer.html#sklearn.metrics.make_scorer "(sklref에서)")를 사용해 간단한 python 함수에서 완전한 사용자 정의 스코어러 객체를 만들 수 있습니다. 이 함수는 다음과 같은 여러 매개변수를 받습니다.

- 사용하려는 python 함수(아래 예의 `my_custom_loss_func`)
- python 함수가 점수를 반환하는지(`greater_is_better=True`, 기본값) 손실을 반환하는지(`greater_is_better=False`) 여부. 손실이면 스코어러가 더 좋은 모델에 더 높은 값을 반환한다는 교차 검증 규칙에 맞도록 스코어러 객체가 python 함수의 출력 부호를 바꿉니다.
- 분류 지표에만 해당: 제공한 python 함수에 연속적인 결정 확신도가 필요한지 여부. 채점 함수가 확률 추정값만 받으면(예: `metrics.log_loss`) `response_method="predict_proba"` 매개변수를 설정해야 합니다. 어떤 채점 함수에는 확률 추정값이 꼭 필요하지는 않고 임곗값을 적용하지 않은 결정값이 필요합니다(예: `metrics.roc_auc_score`). 이 경우 리스트(예: `response_method=["decision_function", "predict_proba"]`)를 제공할 수 있으며, 스코어러는 리스트에 주어진 순서에서 사용할 수 있는 첫 번째 메서드를 사용해 점수를 계산합니다.
- `beta`나 `labels` 같은 채점 함수의 추가 매개변수.

다음은 사용자 정의 스코어러를 만들고 `greater_is_better` 매개변수를 사용하는 예입니다:

```python
>>> import numpy as np
>>> def my_custom_loss_func(y_true, y_pred):
...     diff = np.abs(y_true - y_pred).max()
...     return float(np.log1p(diff))
...
>>> # score will negate the return value of my_custom_loss_func,
>>> # which will be np.log(2), 0.693, given the values for X
>>> # and y defined below.
>>> score = make_scorer(my_custom_loss_func, greater_is_better=False)
>>> X = [[1], [1]]
>>> y = [0, 1]
>>> from sklearn.dummy import DummyClassifier
>>> clf = DummyClassifier(strategy='most_frequent', random_state=0)
>>> clf = clf.fit(X, y)
>>> my_custom_loss_func(y, clf.predict(X))
0.69
>>> score(clf, X, y)
-0.69
```

n_jobs > 1인 함수에서 사용자 정의 스코어러 사용하기

기본 joblib 백엔드(loky)에서는 호출하는 함수와 함께 사용자 정의 채점 함수를 정의해도 별도 설정 없이 작동하지만, 다른 모듈에서 임포트하는 것이 더 견고한 방법이며 joblib 백엔드와 무관하게 작동합니다.

예를 들어 아래 예에서 `n_jobs`를 1보다 크게 사용하기 위해, `custom_scoring_function` 함수를 사용자가 만든 모듈(`custom_scorer_module.py`)에 저장하고 임포트합니다:

```python
>>> from custom_scorer_module import custom_scoring_function
>>> cross_val_score(model,
...  X_train,
...  y_train,
...  scoring=make_scorer(custom_scoring_function, greater_is_better=False),
...  cv=5,
...  n_jobs=-1)
```

### 3.4.3.3. 여러 지표 평가 사용하기

Scikit-learn에서는 `GridSearchCV`, `RandomizedSearchCV`, `cross_validate`에서 여러 지표를 평가할 수도 있습니다.

`scoring` 매개변수에 여러 채점 지표를 지정하는 방법은 세 가지입니다.

- 문자열 지표의 이터러블로 지정하기:

  ```python
  >>> scoring = ['accuracy', 'precision']
  ```
- 스코어러 이름을 채점 함수에 매핑하는 `dict`로 지정하기:

  ```python
  >>> from sklearn.metrics import accuracy_score
  >>> from sklearn.metrics import make_scorer
  >>> scoring = {'accuracy': make_scorer(accuracy_score),
  ...            'prec': 'precision'}
  ```

  딕셔너리의 값은 스코어러 함수이거나 미리 정의된 지표 문자열 중 하나일 수 있다는 점에 유의하세요.
- 점수의 딕셔너리를 반환하는 콜러블로 지정하기:

  ```python
  >>> from sklearn.model_selection import cross_validate
  >>> from sklearn.metrics import confusion_matrix
  >>> # A sample toy binary classification dataset
  >>> X, y = datasets.make_classification(n_classes=2, random_state=0)
  >>> svm = LinearSVC(random_state=0)
  >>> def confusion_matrix_scorer(clf, X, y):
  ...      y_pred = clf.predict(X)
  ...      cm = confusion_matrix(y, y_pred)
  ...      return {'tn': cm[0, 0], 'fp': cm[0, 1],
  ...              'fn': cm[1, 0], 'tp': cm[1, 1]}
  >>> cv_results = cross_validate(svm, X, y, cv=5,
  ...                             scoring=confusion_matrix_scorer)
  >>> # Getting the test set true positive scores
  >>> print(cv_results['test_tp'])
  [10  9  8  7  8]
  >>> # Getting the test set false negative scores
  >>> print(cv_results['test_fn'])
  [0 1 2 3 2]
  ```

## 3.4.4. 분류 지표

[`sklearn.metrics`](https://scikit-learn.org/stable/api/sklearn.metrics.html#module-sklearn.metrics "(sklref에서)") 모듈은 분류 성능을 측정하는 여러 손실, 점수, 유틸리티 함수를 구현합니다. 어떤 지표에는 양성 클래스의 확률 추정값이나 (일부 분류기에서 [decision_function](../glossary.md#term-decision_function)이 반환하는) 임곗값을 적용하지 않은 결정값이 필요할 수 있습니다. 대부분의 구현에서는 `sample_weight` 매개변수로 각 샘플이 전체 점수에 가중된 기여를 하게 할 수 있습니다.

이 중 일부는 이진 분류 경우로 제한됩니다.

|  |  |
| --- | --- |
| [`precision_recall_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html#sklearn.metrics.precision_recall_curve "(sklref에서)")(y_true, y_score, *[, ...]) | 여러 확률 임곗값에 대한 정밀도-재현율 쌍을 계산합니다. |
| [`roc_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_curve.html#sklearn.metrics.roc_curve "(sklref에서)")(y_true, y_score, *[, pos_label, ...]) | 수신자 조작 특성(ROC)을 계산합니다. |
| [`class_likelihood_ratios`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.class_likelihood_ratios.html#sklearn.metrics.class_likelihood_ratios "(sklref에서)")(y_true, y_pred, *[, ...]) | 이진 분류의 양성 가능도비와 음성 가능도비를 계산합니다. |
| [`det_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.det_curve.html#sklearn.metrics.det_curve "(sklref에서)")(y_true, y_score[, pos_label, ...]) | 여러 확률 임곗값에 대한 검출 오류 절충(DET)을 계산합니다. |
| [`confusion_matrix_at_thresholds`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix_at_thresholds.html#sklearn.metrics.confusion_matrix_at_thresholds "(sklref에서)")(y_true, ...) | 분류 임곗값별로 [이진](../glossary.md#term-binary) 혼동 행렬 항을 계산합니다. |

다른 것들은 다중 클래스 경우에도 작동합니다.

|  |  |
| --- | --- |
| [`balanced_accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.balanced_accuracy_score.html#sklearn.metrics.balanced_accuracy_score "(sklref에서)")(y_true, y_pred, *[, ...]) | 균형 정확도를 계산합니다. |
| [`cohen_kappa_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html#sklearn.metrics.cohen_kappa_score "(sklref에서)")(y1, y2, *[, labels, ...]) | 코헨의 카파, 즉 주석자 간 일치도를 측정하는 통계량을 계산합니다. |
| [`confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html#sklearn.metrics.confusion_matrix "(sklref에서)")(y_true, y_pred, *[, ...]) | 분류의 정확도를 평가하기 위한 혼동 행렬을 계산합니다. |
| [`hinge_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.hinge_loss.html#sklearn.metrics.hinge_loss "(sklref에서)")(y_true, pred_decision, *[, ...]) | 평균 힌지 손실(규제 없음). |
| [`matthews_corrcoef`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.matthews_corrcoef.html#sklearn.metrics.matthews_corrcoef "(sklref에서)")(y_true, y_pred, *[, ...]) | 매튜스 상관 계수(MCC)를 계산합니다. |
| [`roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)")(y_true, y_score, *[, average, ...]) | 예측 점수에서 수신자 조작 특성 곡선 아래 면적(ROC AUC)을 계산합니다. |
| [`top_k_accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.top_k_accuracy_score.html#sklearn.metrics.top_k_accuracy_score "(sklref에서)")(y_true, y_score, *[, ...]) | Top-k 정확도 분류 점수. |

일부는 다중 레이블 경우에도 작동합니다.

|  |  |
| --- | --- |
| [`accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.accuracy_score.html#sklearn.metrics.accuracy_score "(sklref에서)")(y_true, y_pred, *[, ...]) | 정확도 분류 점수. |
| [`classification_report`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.classification_report.html#sklearn.metrics.classification_report "(sklref에서)")(y_true, y_pred, *[, ...]) | 주요 분류 지표를 보여 주는 텍스트 보고서를 만듭니다. |
| [`f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)")(y_true, y_pred, *[, labels, ...]) | 균형 F 점수 또는 F 척도라고도 하는 F1 점수를 계산합니다. |
| [`fbeta_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.fbeta_score.html#sklearn.metrics.fbeta_score "(sklref에서)")(y_true, y_pred, *, beta[, ...]) | F-베타 점수를 계산합니다. |
| [`hamming_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.hamming_loss.html#sklearn.metrics.hamming_loss "(sklref에서)")(y_true, y_pred, *[, sample_weight]) | 평균 해밍 손실을 계산합니다. |
| [`jaccard_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.jaccard_score.html#sklearn.metrics.jaccard_score "(sklref에서)")(y_true, y_pred, *[, labels, ...]) | 자카드 유사도 계수 점수. |
| [`log_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.log_loss.html#sklearn.metrics.log_loss "(sklref에서)")(y_true[, y_proba, normalize, ...]) | 로지스틱 손실 또는 교차 엔트로피 손실이라고도 하는 로그 손실. |
| [`multilabel_confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.multilabel_confusion_matrix.html#sklearn.metrics.multilabel_confusion_matrix "(sklref에서)")(y_true, y_pred, *) | 각 클래스나 샘플의 혼동 행렬을 계산합니다. |
| [`precision_recall_fscore_support`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_fscore_support.html#sklearn.metrics.precision_recall_fscore_support "(sklref에서)")(y_true, ...) | 각 클래스의 정밀도, 재현율, F 척도, 서포트를 계산합니다. |
| [`precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_score.html#sklearn.metrics.precision_score "(sklref에서)")(y_true, y_pred, *[, labels, ...]) | 정밀도를 계산합니다. |
| [`recall_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.recall_score.html#sklearn.metrics.recall_score "(sklref에서)")(y_true, y_pred, *[, labels, ...]) | 재현율을 계산합니다. |
| [`roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)")(y_true, y_score, *[, average, ...]) | 예측 점수에서 수신자 조작 특성 곡선 아래 면적(ROC AUC)을 계산합니다. |
| [`zero_one_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.zero_one_loss.html#sklearn.metrics.zero_one_loss "(sklref에서)")(y_true, y_pred, *[, ...]) | 0-1 분류 손실. |
| [`d2_log_loss_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_log_loss_score.html#sklearn.metrics.d2_log_loss_score "(sklref에서)")(y_true[, y_proba, ...]) | \(D^2\) 점수 함수, 설명된 로그 손실의 비율. |

그리고 일부는 이진 문제와 다중 레이블 문제에서 작동합니다(다중 클래스에서는 작동하지 않습니다).

|  |  |
| --- | --- |
| [`average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html#sklearn.metrics.average_precision_score "(sklref에서)")(y_true, y_score, *) | 예측 점수에서 평균 정밀도(AP)를 계산합니다. |

다음 하위 절들에서는 이 함수들을 각각 설명하며, 그에 앞서 공통 API와 지표 정의에 관한 몇 가지 참고 사항을 다룹니다.

### 3.4.4.1. 이진에서 다중 클래스와 다중 레이블로

어떤 지표는 본질적으로 이진 분류 작업에 대해 정의됩니다(예: [`f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)"), [`roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)")). 이런 경우 기본적으로 양성 레이블만 평가하며, 기본적으로 양성 클래스의 레이블이 `1`이라고 가정합니다(`pos_label` 매개변수로 구성할 수 있습니다).

이진 지표를 다중 클래스 문제나 다중 레이블 문제로 확장할 때는 데이터를 클래스마다 하나씩 있는 이진 문제의 모음으로 다룹니다. 그러면 클래스 집합에 걸쳐 이진 지표 계산을 평균하는 방법이 여러 가지 있으며, 각각 어떤 시나리오에서 유용할 수 있습니다. 가능한 경우 `average` 매개변수를 사용해 이 중에서 선택해야 합니다.

- `"macro"`는 각 클래스에 같은 가중치를 부여해 단순히 이진 지표의 평균을 계산합니다. 드문 클래스라도 중요한 문제에서는 매크로 평균이 그 성능을 강조하는 수단이 될 수 있습니다. 반면 모든 클래스가 똑같이 중요하다는 가정은 사실이 아닌 경우가 많으므로, 매크로 평균은 드문 클래스의 보통 낮은 성능을 지나치게 강조하게 됩니다.
- `"weighted"`는 각 클래스의 점수에 참 데이터 샘플에서의 존재 비율로 가중치를 부여한 이진 지표의 평균을 계산해 클래스 불균형을 고려합니다.
- `"micro"`는 (샘플 가중치의 결과를 제외하면) 각 샘플-클래스 쌍이 전체 지표에 똑같이 기여하게 합니다. 클래스별 지표를 합하는 대신, 클래스별 지표를 이루는 피제수와 제수를 합해 전체 몫을 계산합니다. 다중 레이블 설정에서는 마이크로 평균이 선호될 수 있으며, 다수 클래스를 무시해야 하는 다중 클래스 분류도 여기에 포함됩니다.
- `"samples"`는 다중 레이블 문제에만 적용됩니다. 클래스별 척도를 계산하지 않고, 평가 데이터의 각 샘플에 대해 참 클래스와 예측된 클래스에 걸쳐 지표를 계산한 다음 (`sample_weight`로 가중된) 평균을 반환합니다.
- `average=None`을 선택하면 각 클래스의 점수가 들어 있는 배열을 반환합니다.

다중 클래스 데이터는 이진 타깃처럼 클래스 레이블의 배열로 지표에 제공하지만, 다중 레이블 데이터는 지시 행렬로 지정합니다. 이 행렬에서 셀 `[i, j]`의 값은 샘플 `i`에 레이블 `j`가 있으면 1이고 그렇지 않으면 0입니다.

### 3.4.4.2. 정확도 점수

[`accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.accuracy_score.html#sklearn.metrics.accuracy_score "(sklref에서)") 함수는 올바른 예측의 비율(기본값) 또는 개수(normalize=False)인 [정확도](https://en.wikipedia.org/wiki/Accuracy_and_precision)를 계산합니다.

다중 레이블 분류에서 이 함수는 부분집합 정확도를 반환합니다. 샘플에 대해 예측된 레이블 집합 전체가 참 레이블 집합과 엄격하게 일치하면 부분집합 정확도는 1.0이고, 그렇지 않으면 0.0입니다.

\(\hat{y}_i\)가 \(i\)번째 샘플의 예측값이고 \(y_i\)가 대응하는 참값이면, \(n_\text{samples}\)에 대한 올바른 예측의 비율은 다음과 같이 정의됩니다.

\[\texttt{accuracy}(y, \hat{y}) = \frac{1}{n_\text{samples}} \sum_{i=0}^{n_\text{samples}-1} 1(\hat{y}_i = y_i)\]

여기서 \(1(x)\)는 [지시 함수](https://en.wikipedia.org/wiki/Indicator_function)입니다.

```python
>>> import numpy as np
>>> from sklearn.metrics import accuracy_score
>>> y_pred = [0, 2, 1, 3]
>>> y_true = [0, 1, 2, 3]
>>> accuracy_score(y_true, y_pred)
0.5
>>> accuracy_score(y_true, y_pred, normalize=False)
2.0
```

이진 레이블 지시자를 사용하는 다중 레이블 경우는 다음과 같습니다:

```python
>>> accuracy_score(np.array([[0, 1], [1, 1]]), np.ones((2, 2)))
0.5
```

예제

- 데이터셋의 순열을 사용하는 정확도 점수의 사용 예는 [Test with permutations the significance of a classification score](https://scikit-learn.org/stable/auto_examples/model_selection/plot_permutation_tests_for_classification.html#sphx-glr-auto-examples-model-selection-plot-permutation-tests-for-classification-py "(sklref에서)")를 참고하세요.

### 3.4.4.3. Top-k 정확도 점수

[`top_k_accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.top_k_accuracy_score.html#sklearn.metrics.top_k_accuracy_score "(sklref에서)") 함수는 [`accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.accuracy_score.html#sklearn.metrics.accuracy_score "(sklref에서)")의 일반화입니다. 차이점은 참 레이블이 예측 점수가 가장 높은 `k`개 중 하나와 연결되어 있기만 하면 예측을 올바른 것으로 간주한다는 것입니다. [`accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.accuracy_score.html#sklearn.metrics.accuracy_score "(sklref에서)")는 `k = 1`인 특수한 경우입니다.

이 함수는 이진 분류와 다중 클래스 분류 경우를 다루지만 다중 레이블 경우는 다루지 않습니다.

\(\hat{f}_{i,j}\)가 \(i\)번째 샘플에 대해 \(j\)번째로 큰 예측 점수에 대응하는 예측 클래스이고 \(y_i\)가 대응하는 참값이면, \(n_\text{samples}\)에 대한 올바른 예측의 비율은 다음과 같이 정의됩니다.

\[\texttt{top-k accuracy}(y, \hat{f}) = \frac{1}{n_\text{samples}} \sum_{i=0}^{n_\text{samples}-1} \sum_{j=1}^{k} 1(\hat{f}_{i,j} = y_i)\]

여기서 \(k\)는 허용되는 추측의 수이고 \(1(x)\)는 [지시 함수](https://en.wikipedia.org/wiki/Indicator_function)입니다.

```python
>>> import numpy as np
>>> from sklearn.metrics import top_k_accuracy_score
>>> y_true = np.array([0, 1, 2, 2])
>>> y_score = np.array([[0.5, 0.2, 0.2],
...                     [0.3, 0.4, 0.2],
...                     [0.2, 0.4, 0.3],
...                     [0.7, 0.2, 0.1]])
>>> top_k_accuracy_score(y_true, y_score, k=2)
0.75
>>> # Not normalizing gives the number of "correctly" classified samples
>>> top_k_accuracy_score(y_true, y_score, k=2, normalize=False)
3.0
```

### 3.4.4.4. 균형 정확도 점수

[`balanced_accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.balanced_accuracy_score.html#sklearn.metrics.balanced_accuracy_score "(sklref에서)") 함수는 불균형한 데이터셋에서 성능 추정값이 부풀려지는 것을 피하는 [균형 정확도](https://en.wikipedia.org/wiki/Accuracy_and_precision)를 계산합니다. 이는 클래스별 재현율 점수의 매크로 평균이며, 각 샘플에 참 클래스의 역 유병률에 따라 가중치를 부여한 원시 정확도와 같습니다. 따라서 균형 잡힌 데이터셋에서는 점수가 정확도와 같습니다.

이진 경우 균형 정확도는 [민감도](https://en.wikipedia.org/wiki/Sensitivity_and_specificity)(참 양성 비율)와 [특이도](https://en.wikipedia.org/wiki/Sensitivity_and_specificity)(참 음성 비율)의 산술 평균과 같으며, 점수가 아니라 이진 예측을 사용한 ROC 곡선 아래 면적과도 같습니다.

\[\texttt{balanced-accuracy} = \frac{1}{2}\left( \frac{TP}{TP + FN} + \frac{TN}{TN + FP}\right )\]

분류기가 두 클래스에서 똑같이 잘 작동하면 이 항은 일반적인 정확도(즉 올바른 예측의 수를 전체 예측의 수로 나눈 값)로 축소됩니다.

반대로 분류기가 불균형한 테스트 세트를 이용하기 때문에만 일반적인 정확도가 우연 수준보다 높다면, 균형 정확도는 적절하게 \(\frac{1}{n\_classes}\)로 떨어집니다.

점수의 범위는 0부터 1까지이며, `adjusted=True`를 사용하면 무작위 성능의 점수가 0이 되도록 \(\frac{1}{1 - n\_classes}\)부터 1까지(양 끝 포함)의 범위로 다시 스케일링됩니다.

\(y_i\)가 \(i\)번째 샘플의 참값이고 \(w_i\)가 대응하는 샘플 가중치이면, 샘플 가중치를 다음과 같이 조정합니다.

\[\hat{w}_i = \frac{w_i}{\sum_j{1(y_j = y_i) w_j}}\]

여기서 \(1(x)\)는 [지시 함수](https://en.wikipedia.org/wiki/Indicator_function)입니다. 샘플 \(i\)의 예측 \(\hat{y}_i\)가 주어지면 균형 정확도는 다음과 같이 정의됩니다.

\[\texttt{balanced-accuracy}(y, \hat{y}, w) = \frac{1}{\sum{\hat{w}_i}} \sum_i 1(\hat{y}_i = y_i) \hat{w}_i\]

`adjusted=True`를 사용하면 균형 정확도는 \(\texttt{balanced-accuracy}(y, \mathbf{0}, w) = \frac{1}{n\_classes}\)로부터의 상대적인 증가를 보고합니다. 이진 경우 이는 [Youden의 J 통계량](https://en.wikipedia.org/wiki/Youden%27s_J_statistic) 또는 *informedness*라고도 합니다.

참고

여기의 다중 클래스 정의는 이진 분류에서 사용하는 지표의 가장 합리적인 확장으로 보이지만, 문헌에 확실한 합의는 없습니다.

- 이 프로젝트의 정의: [[Mosley2013]](#mosley2013), [[Kelleher2015]](#kelleher2015), [[Guyon2015]](#guyon2015). 이 중 [[Guyon2015]](#guyon2015)는 무작위 예측의 점수가 \(0\)이고 완벽한 예측의 점수가 \(1\)이 되도록 조정된 버전을 채택합니다.
- [[Mosley2013]](#mosley2013)에 설명된 클래스 균형 정확도: 각 클래스에 대해 정밀도와 재현율 중 최솟값을 계산합니다. 그런 다음 이 값들을 전체 클래스 수에 걸쳐 평균해 균형 정확도를 얻습니다.
- [[Urbanowicz2015]](#urbanowicz2015)에 설명된 균형 정확도: 각 클래스에 대해 민감도와 특이도의 평균을 계산한 다음 전체 클래스 수에 걸쳐 평균합니다.

참고 문헌

[Guyon2015]
([1](#id15),[2](#id16))

I. Guyon, K. Bennett, G. Cawley, H.J. Escalante, S. Escalera, T.K. Ho, N. Macià,
B. Ray, M. Saeed, A.R. Statnikov, E. Viegas, [Design of the 2015 ChaLearn AutoML Challenge](https://ieeexplore.ieee.org/document/7280767), IJCNN 2015.

[Mosley2013]
([1](#id13),[2](#id17))

L. Mosley, [A balanced approach to the multi-class imbalance problem](https://doi.org/10.31274/etd-180810-3375), PhD thesis, Iowa State University, 2013.

[[Kelleher2015](#id14)]

John. D. Kelleher, Brian Mac Namee, Aoife D’Arcy, [Fundamentals of
Machine Learning for Predictive Data Analytics: Algorithms, Worked Examples,
and Case Studies](https://mitpress.mit.edu/books/fundamentals-machine-learning-predictive-data-analytics),
2015.

[[Urbanowicz2015](#id18)]

Urbanowicz R.J., Moore, J.H. [ExSTraCS 2.0: description and evaluation of a scalable learning classifier system](https://doi.org/10.1007/s12065-015-0128-8), Evol. Intel. (2015) 8: 89.

### 3.4.4.5. 코헨의 카파

[`cohen_kappa_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html#sklearn.metrics.cohen_kappa_score "(sklref에서)") 함수는 [코헨의 카파](https://en.wikipedia.org/wiki/Cohen%27s_kappa) 통계량을 계산합니다. 이 척도는 분류기와 정답을 비교하는 것이 아니라 서로 다른 사람 주석자의 레이블링을 비교하기 위한 것입니다.

카파 점수는 -1과 1 사이의 숫자입니다. .8보다 높은 점수는 일반적으로 좋은 일치로 간주되며, 0 이하는 일치하지 않음(사실상 무작위 레이블)을 의미합니다.

카파 점수는 이진 문제나 다중 클래스 문제에서 계산할 수 있지만, (레이블별 점수를 직접 계산하는 것을 제외하면) 다중 레이블 문제나 주석자가 세 명 이상인 경우에는 계산할 수 없습니다.

```python
>>> from sklearn.metrics import cohen_kappa_score
>>> labeling1 = [2, 0, 2, 2, 0, 1]
>>> labeling2 = [0, 0, 2, 2, 0, 2]
>>> cohen_kappa_score(labeling1, labeling2)
0.4285714285714286
```

### 3.4.4.6. 혼동 행렬

[`confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html#sklearn.metrics.confusion_matrix "(sklref에서)") 함수는 각 행이 참 클래스에 해당하는 [혼동 행렬](https://en.wikipedia.org/wiki/Confusion_matrix)을 계산해 분류 정확도를 평가합니다(위키백과와 다른 참고 문헌은 축에 다른 규칙을 사용할 수 있습니다).

정의에 따라 혼동 행렬의 항목 \(i, j\)는 실제로는 그룹 \(i\)에 속하지만 그룹 \(j\)에 속한다고 예측된 관측값의 수입니다. 예는 다음과 같습니다:

```python
>>> from sklearn.metrics import confusion_matrix
>>> y_true = [2, 0, 2, 2, 0, 1]
>>> y_pred = [0, 0, 2, 2, 0, 2]
>>> confusion_matrix(y_true, y_pred)
array([[2, 0, 0],
       [0, 0, 1],
       [1, 0, 2]])
```

[`ConfusionMatrixDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ConfusionMatrixDisplay.html#sklearn.metrics.ConfusionMatrixDisplay "(sklref에서)")는 다음 그림을 만드는 [Evaluate the performance of a classifier with Confusion Matrix](https://scikit-learn.org/stable/auto_examples/model_selection/plot_confusion_matrix.html#sphx-glr-auto-examples-model-selection-plot-confusion-matrix-py "(sklref에서)") 예제에 나와 있는 것처럼 혼동 행렬을 시각적으로 표현하는 데 사용할 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_confusion_matrix_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_confusion_matrix_001.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_confusion_matrix.html)

`normalize` 매개변수를 사용하면 개수 대신 비율을 보고할 수 있습니다. 혼동 행렬은 `'pred'`, `'true'`, `'all'`이라는 3가지 방법으로 정규화할 수 있으며, 각각 개수를 각 열의 합, 각 행의 합, 전체 행렬의 합으로 나눕니다.

```python
>>> y_true = [0, 0, 0, 1, 1, 1, 1, 1]
>>> y_pred = [0, 1, 0, 1, 0, 1, 0, 1]
>>> confusion_matrix(y_true, y_pred, normalize='all')
array([[0.25 , 0.125],
       [0.25 , 0.375]])
```

이진 문제에서는 다음과 같이 참 음성, 거짓 양성, 거짓 음성, 참 양성의 개수를 얻을 수 있습니다:

```python
>>> y_true = [0, 0, 0, 1, 1, 1, 1, 1]
>>> y_pred = [0, 1, 0, 1, 0, 1, 0, 1]
>>> tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel().tolist()
>>> tn, fp, fn, tp
(2, 1, 2, 3)
```

[`confusion_matrix_at_thresholds`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix_at_thresholds.html#sklearn.metrics.confusion_matrix_at_thresholds "(sklref에서)")를 사용하면 여러 임곗값에 대해 참 음성, 거짓 양성, 거짓 음성, 참 양성을 얻을 수 있습니다:

```python
>>> from sklearn.metrics import confusion_matrix_at_thresholds
>>> y_true = np.array([0., 0., 1., 1.])
>>> y_score = np.array([0.1, 0.4, 0.35, 0.8])
>>> tns, fps, fns, tps, thresholds = confusion_matrix_at_thresholds(y_true, y_score)
>>> tns
array([2., 1., 1., 0.])
>>> fps
array([0., 1., 1., 2.])
>>> fns
array([1., 1., 0., 0.])
>>> tps
array([1., 1., 2., 2.])
>>> thresholds
array([0.8, 0.4, 0.35, 0.1])
```

임곗값은 내림차순으로 정렬된 서로 다른 `y_score` 값으로 이루어진다는 점에 유의하세요.

예제

- 혼동 행렬을 사용해 분류기 출력의 품질을 평가하는 예는 [Evaluate the performance of a classifier with Confusion Matrix](https://scikit-learn.org/stable/auto_examples/model_selection/plot_confusion_matrix.html#sphx-glr-auto-examples-model-selection-plot-confusion-matrix-py "(sklref에서)")를 참고하세요.
- 혼동 행렬을 사용해 손글씨 숫자를 분류하는 예는 [Recognizing hand-written digits](https://scikit-learn.org/stable/auto_examples/classification/plot_digits_classification.html#sphx-glr-auto-examples-classification-plot-digits-classification-py "(sklref에서)")를 참고하세요.
- 혼동 행렬을 사용해 텍스트 문서를 분류하는 예는 [Classification of text documents using sparse features](https://scikit-learn.org/stable/auto_examples/text/plot_document_classification_20newsgroups.html#sphx-glr-auto-examples-text-plot-document-classification-20newsgroups-py "(sklref에서)")를 참고하세요.

### 3.4.4.7. 분류 보고서

[`classification_report`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.classification_report.html#sklearn.metrics.classification_report "(sklref에서)") 함수는 주요 분류 지표를 보여 주는 텍스트 보고서를 만듭니다. 다음은 사용자 정의 `target_names`와 추론된 레이블을 사용하는 간단한 예입니다:

```python
>>> from sklearn.metrics import classification_report
>>> y_true = [0, 1, 2, 2, 0]
>>> y_pred = [0, 0, 2, 1, 0]
>>> target_names = ['class 0', 'class 1', 'class 2']
>>> print(classification_report(y_true, y_pred, target_names=target_names))
              precision    recall  f1-score   support

     class 0       0.67      1.00      0.80         2
     class 1       0.00      0.00      0.00         1
     class 2       1.00      0.50      0.67         2

    accuracy                           0.60         5
   macro avg       0.56      0.50      0.49         5
weighted avg       0.67      0.60      0.59         5
```

예제

- 손글씨 숫자에 대한 분류 보고서의 사용 예는 [Recognizing hand-written digits](https://scikit-learn.org/stable/auto_examples/classification/plot_digits_classification.html#sphx-glr-auto-examples-classification-plot-digits-classification-py "(sklref에서)")를 참고하세요.
- 중첩 교차 검증을 사용하는 그리드 검색에 대한 분류 보고서의 사용 예는 [Custom refit strategy of a grid search with cross-validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_digits.html#sphx-glr-auto-examples-model-selection-plot-grid-search-digits-py "(sklref에서)")를 참고하세요.

### 3.4.4.8. 해밍 손실

[`hamming_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.hamming_loss.html#sklearn.metrics.hamming_loss "(sklref에서)")는 두 샘플 집합 사이의 평균 해밍 손실 또는 [해밍 거리](https://en.wikipedia.org/wiki/Hamming_distance)를 계산합니다.

\(\hat{y}_{i,j}\)가 주어진 샘플 \(i\)의 \(j\)번째 레이블에 대한 예측값이고, \(y_{i,j}\)가 대응하는 참값, \(n_\text{samples}\)가 샘플 수, \(n_\text{labels}\)가 레이블 수이면, 해밍 손실 \(L_{Hamming}\)은 다음과 같이 정의됩니다.

\[L_{Hamming}(y, \hat{y}) = \frac{1}{n_\text{samples} * n_\text{labels}} \sum_{i=0}^{n_\text{samples}-1} \sum_{j=0}^{n_\text{labels} - 1} 1(\hat{y}_{i,j} \not= y_{i,j})\]

여기서 \(1(x)\)는 [지시 함수](https://en.wikipedia.org/wiki/Indicator_function)입니다.

위 식은 다중 클래스 분류의 경우에는 성립하지 않습니다. 자세한 내용은 아래의 참고 사항을 확인하세요.

```python
>>> from sklearn.metrics import hamming_loss
>>> y_pred = [1, 2, 3, 4]
>>> y_true = [2, 2, 3, 4]
>>> hamming_loss(y_true, y_pred)
0.25
```

이진 레이블 지시자를 사용하는 다중 레이블 경우는 다음과 같습니다:

```python
>>> hamming_loss(np.array([[0, 1], [1, 1]]), np.zeros((2, 2)))
0.75
```

참고

다중 클래스 분류에서 해밍 손실은 `y_true`와 `y_pred` 사이의 해밍 거리에 해당하며, 이는 [0-1 손실](#zero-one-loss) 함수와 비슷합니다. 하지만 0-1 손실은 참 집합과 엄격하게 일치하지 않는 예측 집합에 페널티를 주는 반면, 해밍 손실은 개별 레이블에 페널티를 줍니다. 따라서 0-1 손실이 상한인 해밍 손실은 항상 0과 1 사이(양 끝 포함)입니다. 참 레이블의 진부분집합이나 진상위집합을 예측하면 해밍 손실은 0과 1 사이(양 끝 제외)가 됩니다.

### 3.4.4.9. 정밀도, 재현율, F 척도

직관적으로 [정밀도](https://en.wikipedia.org/wiki/Precision_and_recall#Precision)는 음성인 샘플에 양성 레이블을 붙이지 않는 분류기의 능력이고, [재현율](https://en.wikipedia.org/wiki/Precision_and_recall#Recall)은 양성 샘플을 모두 찾는 분류기의 능력입니다.

[F 척도](https://en.wikipedia.org/wiki/F1_score)(\(F_\beta\) 척도와 \(F_1\) 척도)는 정밀도와 재현율의 가중 조화 평균으로 해석할 수 있습니다. \(F_\beta\) 척도의 가장 좋은 값은 1이고 가장 나쁜 점수는 0입니다. \(\beta = 1\)이면 \(F_\beta\)와 \(F_1\)은 같으며, 재현율과 정밀도가 똑같이 중요합니다.

[`precision_recall_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html#sklearn.metrics.precision_recall_curve "(sklref에서)")는 정답 레이블과 분류기가 제공한 점수에서 결정 임곗값을 변화시켜 정밀도-재현율 곡선을 계산합니다.

[`average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html#sklearn.metrics.average_precision_score "(sklref에서)") 함수는 예측 점수에서 [평균 정밀도](https://en.wikipedia.org/w/index.php?title=Information_retrieval&oldid=793358396#Average_precision)(AP)를 계산합니다. 값은 0과 1 사이이며 높을수록 좋습니다. AP는 다음과 같이 정의됩니다.

\[\text{AP} = \sum_n (R_n - R_{n-1}) P_n\]

여기서 \(P_n\)과 \(R_n\)은 n번째 임곗값에서의 정밀도와 재현율입니다. 무작위 예측을 사용하면 AP는 양성 샘플의 비율입니다.

참고 문헌 [[Manning2008]](#manning2008)과 [[Everingham2010]](#everingham2010)은 정밀도-재현율 곡선을 보간하는 AP의 다른 변형을 제시합니다. 현재 [`average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html#sklearn.metrics.average_precision_score "(sklref에서)")는 보간된 변형을 구현하지 않습니다. 참고 문헌 [[Davis2006]](#davis2006)과 [[Flach2015]](#flach2015)는 정밀도-재현율 곡선 위의 점을 선형 보간하면 분류기 성능에 대한 지나치게 낙관적인 척도가 되는 이유를 설명합니다. 이 선형 보간은 [`auc`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.auc.html#sklearn.metrics.auc "(sklref에서)")에서 사다리꼴 공식으로 곡선 아래 면적을 계산할 때 사용됩니다. [[Chen2024]](#chen2024)는 여러 보간 전략을 벤치마크해 그 영향을 보여 줍니다.

정밀도, 재현율, F 척도 점수를 분석할 수 있는 함수가 여러 개 있습니다.

|  |  |
| --- | --- |
| [`average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html#sklearn.metrics.average_precision_score "(sklref에서)")(y_true, y_score, *) | 예측 점수에서 평균 정밀도(AP)를 계산합니다. |
| [`f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)")(y_true, y_pred, *[, labels, ...]) | 균형 F 점수 또는 F 척도라고도 하는 F1 점수를 계산합니다. |
| [`fbeta_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.fbeta_score.html#sklearn.metrics.fbeta_score "(sklref에서)")(y_true, y_pred, *, beta[, ...]) | F-베타 점수를 계산합니다. |
| [`precision_recall_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html#sklearn.metrics.precision_recall_curve "(sklref에서)")(y_true, y_score, *[, ...]) | 여러 확률 임곗값에 대한 정밀도-재현율 쌍을 계산합니다. |
| [`precision_recall_fscore_support`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_fscore_support.html#sklearn.metrics.precision_recall_fscore_support "(sklref에서)")(y_true, ...) | 각 클래스의 정밀도, 재현율, F 척도, 서포트를 계산합니다. |
| [`precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_score.html#sklearn.metrics.precision_score "(sklref에서)")(y_true, y_pred, *[, labels, ...]) | 정밀도를 계산합니다. |
| [`recall_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.recall_score.html#sklearn.metrics.recall_score "(sklref에서)")(y_true, y_pred, *[, labels, ...]) | 재현율을 계산합니다. |

[`precision_recall_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html#sklearn.metrics.precision_recall_curve "(sklref에서)") 함수는 이진 경우로 제한된다는 점에 유의하세요. [`average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html#sklearn.metrics.average_precision_score "(sklref에서)") 함수는 각 클래스의 점수를 일대다(OvR) 방식으로 계산하고 `average` 인수의 값에 따라 평균하거나 평균하지 않아 다중 클래스 형식과 다중 레이블 형식을 지원합니다.

[`PrecisionRecallDisplay.from_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.PrecisionRecallDisplay.html#sklearn.metrics.PrecisionRecallDisplay.from_estimator "(sklref에서)") 함수와 [`PrecisionRecallDisplay.from_predictions`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.PrecisionRecallDisplay.html#sklearn.metrics.PrecisionRecallDisplay.from_predictions "(sklref에서)") 함수는 다음과 같이 정밀도-재현율 곡선을 그립니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_precision_recall_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_precision_recall_001.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_precision_recall.html#plot-the-precision-recall-curve)

예제

- 중첩 교차 검증을 사용하는 그리드 검색으로 매개변수를 추정하는 데 [`precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_score.html#sklearn.metrics.precision_score "(sklref에서)")와 [`recall_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.recall_score.html#sklearn.metrics.recall_score "(sklref에서)")를 사용하는 예는 [Custom refit strategy of a grid search with cross-validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_digits.html#sphx-glr-auto-examples-model-selection-plot-grid-search-digits-py "(sklref에서)")를 참고하세요.
- 분류기 출력의 품질을 평가하는 데 [`precision_recall_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html#sklearn.metrics.precision_recall_curve "(sklref에서)")를 사용하는 예는 [Precision-Recall](https://scikit-learn.org/stable/auto_examples/model_selection/plot_precision_recall.html#sphx-glr-auto-examples-model-selection-plot-precision-recall-py "(sklref에서)")를 참고하세요.

참고 문헌

[[Manning2008](#id25)]

C.D. Manning, P. Raghavan, H. Schütze, [Introduction to Information Retrieval](https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-of-ranked-retrieval-results-1.html),
2008.

[[Everingham2010](#id26)]

M. Everingham, L. Van Gool, C.K.I. Williams, J. Winn, A. Zisserman,
[The Pascal Visual Object Classes (VOC) Challenge](https://citeseerx.ist.psu.edu/doc_view/pid/b6bebfd529b233f00cb854b7d8070319600cf59d),
IJCV 2010.

[[Davis2006](#id27)]

J. Davis, M. Goadrich, [The Relationship Between Precision-Recall and ROC Curves](https://www.biostat.wisc.edu/~page/rocpr.pdf),
ICML 2006.

[[Flach2015](#id28)]

P.A. Flach, M. Kull, [Precision-Recall-Gain Curves: PR Analysis Done Right](https://papers.nips.cc/paper/5867-precision-recall-gain-curves-pr-analysis-done-right.pdf),
NIPS 2015.

[[Chen2024](#id29)]

W. Chen, C. Miao, Z. Zhang, C.S. Fung, R. Wang, Y. Chen, Y. Qian, L. Cheng, K.Y. Yip, S.K
Tsui, Q. Cao, [Commonly used software tools produce conflicting and overly-optimistic AUPRC values](https://doi.org/10.1186/s13059-024-03266-y), Genome Biology 2024.

#### 3.4.4.9.1. 이진 분류

이진 분류 작업에서 ‘’양성’’과 ‘’음성’’이라는 용어는 분류기의 예측을 가리키고, ‘’참’’과 ‘’거짓’’이라는 용어는 그 예측이 외부의 판단(때로는 ‘’관측’’이라고 함)과 일치하는지를 가리킵니다. 이 정의에 따라 다음 표를 만들 수 있습니다.

|  |  |  |
| --- | --- | --- |
|  | 실제 클래스(관측) | |
| 예측된 클래스(기대) | tp(참 양성) 올바른 결과 | fp(거짓 양성) 예상하지 못한 결과 |
| fn(거짓 음성) 누락된 결과 | tn(참 음성) 결과가 없는 것이 올바름 |

이런 맥락에서 정밀도와 재현율의 개념을 정의할 수 있습니다.

\[\text{precision} = \frac{\text{tp}}{\text{tp} + \text{fp}},\]

\[\text{recall} = \frac{\text{tp}}{\text{tp} + \text{fn}},\]

(재현율을 ‘’민감도’’라고도 합니다)

F 척도는 정밀도와 재현율의 가중 조화 평균이며, 평균에 대한 정밀도의 기여는 어떤 매개변수 \(\beta\)로 가중됩니다.

\[F_\beta = (1 + \beta^2) \frac{\text{precision} \times \text{recall}}{\beta^2 \text{precision} + \text{recall}}\]

정밀도와 재현율이 0일 때 0으로 나누는 것을 피하기 위해 Scikit-Learn은 그 외에는 동등한 다음 공식으로 F 척도를 계산합니다.

\[F_\beta = \frac{(1 + \beta^2) \text{tp}}{(1 + \beta^2) \text{tp} + \text{fp} + \beta^2 \text{fn}}\]

참 양성, 거짓 양성, 거짓 음성이 모두 없으면 이 공식도 여전히 정의되지 않는다는 점에 유의하세요. 기본적으로 참 음성만 있는 집합의 F-1은 0으로 계산되지만, `zero_division` 매개변수를 사용해 이 동작을 바꿀 수 있습니다. 다음은 이진 분류의 간단한 예입니다:

```python
>>> from sklearn import metrics
>>> y_pred = [0, 1, 0, 0]
>>> y_true = [0, 1, 0, 1]
>>> metrics.precision_score(y_true, y_pred)
1.0
>>> metrics.recall_score(y_true, y_pred)
0.5
>>> metrics.f1_score(y_true, y_pred)
0.66
>>> metrics.fbeta_score(y_true, y_pred, beta=0.5)
0.83
>>> metrics.fbeta_score(y_true, y_pred, beta=1)
0.66
>>> metrics.fbeta_score(y_true, y_pred, beta=2)
0.55
>>> metrics.precision_recall_fscore_support(y_true, y_pred, beta=0.5)
(array([0.66, 1.        ]), array([1. , 0.5]), array([0.71, 0.83]), array([2, 2]))

>>> import numpy as np
>>> from sklearn.metrics import precision_recall_curve
>>> from sklearn.metrics import average_precision_score
>>> y_true = np.array([0, 0, 1, 1])
>>> y_scores = np.array([0.1, 0.4, 0.35, 0.8])
>>> precision, recall, threshold = precision_recall_curve(y_true, y_scores)
>>> precision
array([0.5       , 0.66, 0.5       , 1.        , 1.        ])
>>> recall
array([1. , 1. , 0.5, 0.5, 0. ])
>>> threshold
array([0.1 , 0.35, 0.4 , 0.8 ])
>>> average_precision_score(y_true, y_scores)
0.83
```

#### 3.4.4.9.2. 다중 클래스 분류와 다중 레이블 분류

다중 클래스 및 다중 레이블 분류 작업에서 정밀도, 재현율, F 척도의 개념은 각 레이블에 독립적으로 적용할 수 있습니다. 레이블에 걸친 결과를 결합하는 방법은 몇 가지가 있으며, [위](#average)에서 설명한 것처럼 [`average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html#sklearn.metrics.average_precision_score "(sklref에서)"), [`f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)"), [`fbeta_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.fbeta_score.html#sklearn.metrics.fbeta_score "(sklref에서)"), [`precision_recall_fscore_support`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_fscore_support.html#sklearn.metrics.precision_recall_fscore_support "(sklref에서)"), [`precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_score.html#sklearn.metrics.precision_score "(sklref에서)"), [`recall_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.recall_score.html#sklearn.metrics.recall_score "(sklref에서)") 함수의 `average` 인수로 지정합니다.

평균할 때는 다음 동작에 유의하세요.

- 모든 레이블이 포함되면 다중 클래스 설정에서 “micro” 평균은 정밀도, 재현율, \(F\)가 모두 정확도와 같아집니다.
- “weighted” 평균은 정밀도와 재현율 사이에 있지 않은 F 점수를 만들 수 있습니다.
- F 척도의 “macro” 평균은 정밀도와 재현율의 산술 평균에 대한 조화 평균이 아니라, 레이블별/클래스별 F 척도의 산술 평균으로 계산됩니다. 두 계산 모두 문헌에서 볼 수 있지만 동등하지 않습니다. 자세한 내용은 [[OB2019]](#ob2019)를 참고하세요.

더 명확하게 하기 위해 다음 표기법을 생각해 봅시다.

- \(y\)는 *참* \((sample, label)\) 쌍의 집합
- \(\hat{y}\)는 *예측된* \((sample, label)\) 쌍의 집합
- \(L\)은 레이블의 집합
- \(S\)는 샘플의 집합
- \(y_s\)는 샘플이 \(s\)인 \(y\)의 부분집합, 즉 \(y_s := \left\{(s', l) \in y | s' = s\right\}\)
- \(y_l\)은 레이블이 \(l\)인 \(y\)의 부분집합
- 마찬가지로 \(\hat{y}_s\)와 \(\hat{y}_l\)은 \(\hat{y}\)의 부분집합
- 어떤 집합 \(A\)와 \(B\)에 대해 \(P(A, B) := \frac{\left| A \cap B \right|}{\left|B\right|}\)
- \(R(A, B) := \frac{\left| A \cap B \right|}{\left|A\right|}\)(\(A = \emptyset\)을 처리하는 규칙은 다양합니다. 이 구현은 \(R(A, B):=0\)을 사용하며 \(P\)도 비슷합니다.)
- \(F_\beta(A, B) := \left(1 + \beta^2\right) \frac{P(A, B) \times R(A, B)}{\beta^2 P(A, B) + R(A, B)}\)

그러면 지표는 다음과 같이 정의됩니다.

| `average` | 정밀도 | 재현율 | F_beta |
| --- | --- | --- | --- |
| `"micro"` | \(P(y, \hat{y})\) | \(R(y, \hat{y})\) | \(F_\beta(y, \hat{y})\) |
| `"samples"` | \(\frac{1}{\left|S\right|} \sum_{s \in S} P(y_s, \hat{y}_s)\) | \(\frac{1}{\left|S\right|} \sum_{s \in S} R(y_s, \hat{y}_s)\) | \(\frac{1}{\left|S\right|} \sum_{s \in S} F_\beta(y_s, \hat{y}_s)\) |
| `"macro"` | \(\frac{1}{\left|L\right|} \sum_{l \in L} P(y_l, \hat{y}_l)\) | \(\frac{1}{\left|L\right|} \sum_{l \in L} R(y_l, \hat{y}_l)\) | \(\frac{1}{\left|L\right|} \sum_{l \in L} F_\beta(y_l, \hat{y}_l)\) |
| `"weighted"` | \(\frac{1}{\sum_{l \in L} \left|y_l\right|} \sum_{l \in L} \left|y_l\right| P(y_l, \hat{y}_l)\) | \(\frac{1}{\sum_{l \in L} \left|y_l\right|} \sum_{l \in L} \left|y_l\right| R(y_l, \hat{y}_l)\) | \(\frac{1}{\sum_{l \in L} \left|y_l\right|} \sum_{l \in L} \left|y_l\right| F_\beta(y_l, \hat{y}_l)\) |
| `None` | \(\langle P(y_l, \hat{y}_l) | l \in L \rangle\) | \(\langle R(y_l, \hat{y}_l) | l \in L \rangle\) | \(\langle F_\beta(y_l, \hat{y}_l) | l \in L \rangle\) |

```python
>>> from sklearn import metrics
>>> y_true = [0, 1, 2, 0, 1, 2]
>>> y_pred = [0, 2, 1, 0, 0, 1]
>>> metrics.precision_score(y_true, y_pred, average='macro')
0.22
>>> metrics.recall_score(y_true, y_pred, average='micro')
0.33
>>> metrics.f1_score(y_true, y_pred, average='weighted')
0.267
>>> metrics.fbeta_score(y_true, y_pred, average='macro', beta=0.5)
0.238
>>> metrics.precision_recall_fscore_support(y_true, y_pred, beta=0.5, average=None)
(array([0.667, 0., 0.]), array([1., 0., 0.]), array([0.714, 0., 0.]), array([2, 2, 2]))
```

“음성 클래스”가 있는 다중 클래스 분류에서는 일부 레이블을 제외할 수 있습니다.

```python
>>> metrics.recall_score(y_true, y_pred, labels=[1, 2], average='micro')
... # excluding 0, no labels were correctly recalled
0.0
```

마찬가지로 데이터 샘플에 없는 레이블도 매크로 평균에서 고려할 수 있습니다.

```python
>>> metrics.precision_score(y_true, y_pred, labels=[0, 1, 2, 3], average='macro')
0.166
```

참고 문헌

[[OB2019](#id30)]

[Opitz, J., & Burst, S. (2019). “Macro f1 and macro f1.”](https://arxiv.org/abs/1911.03347)

### 3.4.4.10. 자카드 유사도 계수 점수

[`jaccard_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.jaccard_score.html#sklearn.metrics.jaccard_score "(sklref에서)") 함수는 레이블 집합 쌍 사이의, 자카드 지수라고도 하는 [자카드 유사도 계수](https://en.wikipedia.org/wiki/Jaccard_index)의 평균을 계산합니다.

정답 레이블 집합 \(y\)와 예측된 레이블 집합 \(\hat{y}\)의 자카드 유사도 계수는 다음과 같이 정의됩니다.

\[J(y, \hat{y}) = \frac{|y \cap \hat{y}|}{|y \cup \hat{y}|}.\]

[`jaccard_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.jaccard_score.html#sklearn.metrics.jaccard_score "(sklref에서)")는 ([`precision_recall_fscore_support`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_fscore_support.html#sklearn.metrics.precision_recall_fscore_support "(sklref에서)")처럼) 기본적으로 이진 타깃에 적용됩니다. 집합별로 계산하면 `average`를 사용해 다중 레이블과 다중 클래스에 적용하도록 확장할 수 있습니다([위](#average) 참고).

이진 경우는 다음과 같습니다:

```python
>>> import numpy as np
>>> from sklearn.metrics import jaccard_score
>>> y_true = np.array([[0, 1, 1],
...                    [1, 1, 0]])
>>> y_pred = np.array([[1, 1, 1],
...                    [1, 0, 0]])
>>> jaccard_score(y_true[0], y_pred[0])
0.6666
```

2D 비교 경우(예: 이미지 유사도)는 다음과 같습니다.

```python
>>> jaccard_score(y_true, y_pred, average="micro")
0.6
```

이진 레이블 지시자를 사용하는 다중 레이블 경우는 다음과 같습니다:

```python
>>> jaccard_score(y_true, y_pred, average='samples')
0.5833
>>> jaccard_score(y_true, y_pred, average='macro')
0.6666
>>> jaccard_score(y_true, y_pred, average=None)
array([0.5, 0.5, 1. ])
```

다중 클래스 문제는 이진화되어 대응하는 다중 레이블 문제처럼 처리됩니다:

```python
>>> y_pred = [0, 2, 1, 2]
>>> y_true = [0, 1, 2, 2]
>>> jaccard_score(y_true, y_pred, average=None)
array([1. , 0. , 0.33])
>>> jaccard_score(y_true, y_pred, average='macro')
0.44
>>> jaccard_score(y_true, y_pred, average='micro')
0.33
```

### 3.4.4.11. 힌지 손실

[`hinge_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.hinge_loss.html#sklearn.metrics.hinge_loss "(sklref에서)") 함수는 예측 오차만 고려하는 단측 지표인 [힌지 손실](https://en.wikipedia.org/wiki/Hinge_loss)을 사용해 모델과 데이터 사이의 평균 거리를 계산합니다. (힌지 손실은 서포트 벡터 머신 같은 최대 마진 분류기에서 사용됩니다.)

이진 분류 작업의 참 레이블 \(y_i\)가 모든 샘플 \(i\)에 대해 \(y_i=\left\{-1, +1\right\}\)로 인코딩되고 \(w_i\)가 대응하는 예측된 결정(`decision_function` 메서드가 출력하는 형상 (`n_samples`,)의 배열)이면, 힌지 손실은 다음과 같이 정의됩니다.

\[L_\text{Hinge}(y, w) = \frac{1}{n_\text{samples}} \sum_{i=0}^{n_\text{samples}-1} \max\left\{1 - w_i y_i, 0\right\}\]

레이블이 세 개 이상이면 [`hinge_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.hinge_loss.html#sklearn.metrics.hinge_loss "(sklref에서)")는 Crammer와 Singer가 제안한 다중 클래스 변형을 사용합니다. 이를 설명하는 논문은 [여기](https://jmlr.csail.mit.edu/papers/volume2/crammer01a/crammer01a.pdf)에 있습니다.

이 경우 예측된 결정은 형상이 (`n_samples`, `n_labels`)인 배열입니다. \(w_{i, y_i}\)가 \(i\)번째 샘플의 참 레이블 \(y_i\)에 대한 예측된 결정이고, \(\hat{w}_{i, y_i} = \max\left\{w_{i, y_j}~|~y_j \ne y_i \right\}\)가 다른 모든 레이블에 대한 예측된 결정의 최댓값이면, 다중 클래스 힌지 손실은 다음과 같이 정의됩니다.

\[L_\text{Hinge}(y, w) = \frac{1}{n_\text{samples}}
\sum_{i=0}^{n_\text{samples}-1} \max\left\{1 + \hat{w}_{i, y_i}
- w_{i, y_i}, 0\right\}\]

다음은 이진 클래스 문제에서 svm 분류기와 함께 [`hinge_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.hinge_loss.html#sklearn.metrics.hinge_loss "(sklref에서)") 함수를 사용하는 방법을 보여 주는 간단한 예입니다:

```python
>>> from sklearn import svm
>>> from sklearn.metrics import hinge_loss
>>> X = [[0], [1]]
>>> y = [-1, 1]
>>> est = svm.LinearSVC(random_state=0)
>>> est.fit(X, y)
LinearSVC(random_state=0)
>>> pred_decision = est.decision_function([[-2], [3], [0.5]])
>>> pred_decision
array([-2.18,  2.36,  0.09])
>>> hinge_loss([-1, 1, 1], pred_decision)
0.3
```

다음은 다중 클래스 문제에서 svm 분류기와 함께 [`hinge_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.hinge_loss.html#sklearn.metrics.hinge_loss "(sklref에서)") 함수를 사용하는 방법을 보여 주는 예입니다:

```python
>>> X = np.array([[0], [1], [2], [3]])
>>> Y = np.array([0, 1, 2, 3])
>>> labels = np.array([0, 1, 2, 3])
>>> est = svm.LinearSVC()
>>> est.fit(X, Y)
LinearSVC()
>>> pred_decision = est.decision_function([[-1], [2], [3]])
>>> y_true = [0, 2, 3]
>>> hinge_loss(y_true, pred_decision, labels=labels)
0.56
```

### 3.4.4.12. 로그 손실

로지스틱 회귀 손실 또는 교차 엔트로피 손실이라고도 하는 로그 손실은 확률 추정값에 대해 정의됩니다. (다항) 로지스틱 회귀와 신경망, 그리고 기댓값 최대화의 일부 변형에서 흔히 사용되며, 분류기의 이산 예측 대신 확률 출력(`predict_proba`)을 평가하는 데 사용할 수 있습니다.

참 레이블이 \(y \in \{0,1\}\)이고 확률 추정값이 \(\hat{p} \approx \operatorname{Pr}(y = 1)\)인 이진 분류에서 샘플별 로그 손실은 참 레이블이 주어졌을 때 분류기의 음의 로그 가능도입니다.

\[L_{\log}(y, \hat{p}) = -\log \operatorname{Pr}(y|\hat{p}) = -(y \log (\hat{p}) + (1 - y) \log (1 - \hat{p}))\]

이는 다음과 같이 다중 클래스 경우로 확장됩니다. 샘플 집합의 참 레이블이 K개 중 1개 방식의 이진 지시 행렬 \(Y\)로 인코딩되었다고 합시다. 즉 레이블 \(K\)개의 집합에서 가져온 레이블 \(k\)가 샘플 \(i\)에 있으면 \(y_{i,k} = 1\)입니다. \(\hat{P}\)를 요소가 \(\hat{p}_{i,k} \approx \operatorname{Pr}(y_{i,k} = 1)\)인 확률 추정값의 행렬이라고 합시다. 그러면 전체 집합의 로그 손실은 다음과 같습니다.

\[L_{\log}(Y, \hat{P}) = -\log \operatorname{Pr}(Y|\hat{P}) = - \frac{1}{N} \sum_{i=0}^{N-1} \sum_{k=0}^{K-1} y_{i,k} \log \hat{p}_{i,k}\]

이것이 위에 주어진 이진 로그 손실을 어떻게 일반화하는지 보려면, 이진 경우 \(\hat{p}_{i,0} = 1 - \hat{p}_{i,1}\)이고 \(y_{i,0} = 1 - y_{i,1}\)이므로 \(y_{i,k} \in \{0,1\}\)에 대한 안쪽 합을 전개하면 이진 로그 손실이 된다는 점에 주목하세요.

[`log_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.log_loss.html#sklearn.metrics.log_loss "(sklref에서)") 함수는 정답 레이블의 리스트와, 추정기의 `predict_proba` 메서드가 반환하는 것과 같은 확률 행렬이 주어지면 로그 손실을 계산합니다.

```python
>>> from sklearn.metrics import log_loss
>>> y_true = [0, 0, 1, 1]
>>> y_proba = [[.9, .1], [.8, .2], [.3, .7], [.01, .99]]
>>> log_loss(y_true, y_proba)
0.1738
```

`y_proba`의 첫 번째 `[.9, .1]`은 첫 번째 샘플의 레이블이 0일 확률이 90%임을 나타냅니다. 로그 손실은 음수가 아닙니다.

### 3.4.4.13. 매튜스 상관 계수

[`matthews_corrcoef`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.matthews_corrcoef.html#sklearn.metrics.matthews_corrcoef "(sklref에서)") 함수는 이진 클래스의 [매튜스 상관 계수(MCC)](https://en.wikipedia.org/wiki/Matthews_correlation_coefficient)를 계산합니다. 위키백과를 인용하면 다음과 같습니다.

> “매튜스 상관 계수는 머신러닝에서 이진(두 클래스) 분류의 품질을 측정하는 데 사용된다. 참 양성, 거짓 양성, 참 음성, 거짓 음성을 모두 고려하며, 클래스의 크기가 매우 다르더라도 사용할 수 있는 균형 잡힌 척도로 일반적으로 간주된다. MCC는 본질적으로 -1과 +1 사이의 상관 계숫값이다. 계수 +1은 완벽한 예측을, 0은 평균적인 무작위 예측을, -1은 반대 예측을 나타낸다. 이 통계량은 파이 계수라고도 한다.”

이진(두 클래스) 경우 \(tp\), \(tn\), \(fp\), \(fn\)은 각각 참 양성, 참 음성, 거짓 양성, 거짓 음성의 수이며, MCC는 다음과 같이 정의됩니다.

\[MCC = \frac{tp \times tn - fp \times fn}{\sqrt{(tp + fp)(tp + fn)(tn + fp)(tn + fn)}}.\]

다중 클래스 경우 매튜스 상관 계수는 클래스 \(K\)개에 대한 [`confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html#sklearn.metrics.confusion_matrix "(sklref에서)") \(C\)를 사용해 [정의](http://rk.kvl.dk/introduction/index.html)할 수 있습니다. 정의를 단순하게 하기 위해 다음 중간 변수를 생각해 봅시다.

- \(t_k=\sum_{i}^{K} C_{ik}\)는 클래스 \(k\)가 실제로 나타난 횟수
- \(p_k=\sum_{i}^{K} C_{ki}\)는 클래스 \(k\)가 예측된 횟수
- \(c=\sum_{k}^{K} C_{kk}\)는 올바르게 예측된 전체 샘플 수
- \(s=\sum_{i}^{K} \sum_{j}^{K} C_{ij}\)는 전체 샘플 수

그러면 다중 클래스 MCC는 다음과 같이 정의됩니다.

\[MCC = \frac{
c \times s - \sum_{k}^{K} p_k \times t_k
}{\sqrt{
(s^2 - \sum_{k}^{K} p_k^2) \times
(s^2 - \sum_{k}^{K} t_k^2)
}}\]

레이블이 세 개 이상이면 MCC 값의 범위는 더 이상 -1과 +1 사이가 아닙니다. 대신 최솟값은 정답 레이블의 수와 분포에 따라 -1과 0 사이의 어딘가가 됩니다. 최댓값은 항상 +1입니다. 추가 정보는 [[WikipediaMCC2021]](#wikipediamcc2021)을 참고하세요.

다음은 [`matthews_corrcoef`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.matthews_corrcoef.html#sklearn.metrics.matthews_corrcoef "(sklref에서)") 함수의 사용법을 보여 주는 간단한 예입니다.

```python
>>> from sklearn.metrics import matthews_corrcoef
>>> y_true = [+1, +1, +1, -1]
>>> y_pred = [+1, -1, +1, +1]
>>> matthews_corrcoef(y_true, y_pred)
-0.33
```

참고 문헌

[[WikipediaMCC2021](#id34)]

Wikipedia contributors. Phi coefficient.
Wikipedia, The Free Encyclopedia. April 21, 2021, 12:21 CEST.
Available at: <https://en.wikipedia.org/wiki/Phi_coefficient>
Accessed April 21, 2021.

### 3.4.4.14. 다중 레이블 혼동 행렬

[`multilabel_confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.multilabel_confusion_matrix.html#sklearn.metrics.multilabel_confusion_matrix "(sklref에서)") 함수는 분류의 정확도를 평가하기 위해 클래스별(기본값) 또는 샘플별(samplewise=True) 다중 레이블 혼동 행렬을 계산합니다. multilabel_confusion_matrix는 다중 클래스 데이터도 다중 레이블인 것처럼 처리합니다. 이는 이진 분류 지표(정밀도, 재현율 등)로 다중 클래스 문제를 평가하는 데 흔히 적용하는 변환이기 때문입니다.

클래스별 다중 레이블 혼동 행렬 \(C\)를 계산할 때 클래스 \(i\)의 참 음성 개수는 \(C_{i,0,0}\), 거짓 음성은 \(C_{i,1,0}\), 참 양성은 \(C_{i,1,1}\), 거짓 양성은 \(C_{i,0,1}\)입니다.

다음은 [다중 레이블 지시 행렬](../glossary.md#term-multilabel-indicator-matrix) 입력에 [`multilabel_confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.multilabel_confusion_matrix.html#sklearn.metrics.multilabel_confusion_matrix "(sklref에서)") 함수를 사용하는 방법을 보여 주는 예입니다:

```python
>>> import numpy as np
>>> from sklearn.metrics import multilabel_confusion_matrix
>>> y_true = np.array([[1, 0, 1],
...                    [0, 1, 0]])
>>> y_pred = np.array([[1, 0, 0],
...                    [0, 1, 1]])
>>> multilabel_confusion_matrix(y_true, y_pred)
array([[[1, 0],
        [0, 1]],

       [[1, 0],
        [0, 1]],

       [[0, 1],
        [1, 0]]])
```

또는 각 샘플의 레이블에 대한 혼동 행렬을 만들 수 있습니다.

```python
>>> multilabel_confusion_matrix(y_true, y_pred, samplewise=True)
array([[[1, 0],
        [1, 1]],

       [[1, 1],
        [0, 1]]])
```

다음은 [다중 클래스](../glossary.md#term-multiclass) 입력에 [`multilabel_confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.multilabel_confusion_matrix.html#sklearn.metrics.multilabel_confusion_matrix "(sklref에서)") 함수를 사용하는 방법을 보여 주는 예입니다:

```python
>>> y_true = ["cat", "ant", "cat", "cat", "ant", "bird"]
>>> y_pred = ["ant", "ant", "cat", "cat", "ant", "cat"]
>>> multilabel_confusion_matrix(y_true, y_pred,
...                             labels=["ant", "bird", "cat"])
array([[[3, 1],
        [0, 2]],

       [[5, 0],
        [1, 0]],

       [[2, 1],
        [1, 2]]])
```

다음은 다중 레이블 지시 행렬 입력을 사용하는 문제에서 각 클래스의 재현율(또는 민감도), 특이도, 폴아웃, 미검출률을 계산하는 데 [`multilabel_confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.multilabel_confusion_matrix.html#sklearn.metrics.multilabel_confusion_matrix "(sklref에서)") 함수를 사용하는 방법을 보여 주는 예입니다.

각 클래스의 [재현율](https://en.wikipedia.org/wiki/Sensitivity_and_specificity)(참 양성 비율 또는 민감도라고도 함) 계산하기:

```python
>>> y_true = np.array([[0, 0, 1],
...                    [0, 1, 0],
...                    [1, 1, 0]])
>>> y_pred = np.array([[0, 1, 0],
...                    [0, 0, 1],
...                    [1, 1, 0]])
>>> mcm = multilabel_confusion_matrix(y_true, y_pred)
>>> tn = mcm[:, 0, 0]
>>> tp = mcm[:, 1, 1]
>>> fn = mcm[:, 1, 0]
>>> fp = mcm[:, 0, 1]
>>> tp / (tp + fn)
array([1. , 0.5, 0. ])
```

각 클래스의 [특이도](https://en.wikipedia.org/wiki/Sensitivity_and_specificity)(참 음성 비율이라고도 함) 계산하기:

```python
>>> tn / (tn + fp)
array([1. , 0. , 0.5])
```

각 클래스의 [폴아웃](https://en.wikipedia.org/wiki/False_positive_rate)(거짓 양성 비율이라고도 함) 계산하기:

```python
>>> fp / (fp + tn)
array([0. , 1. , 0.5])
```

각 클래스의 [미검출률](https://en.wikipedia.org/wiki/False_positives_and_false_negatives)(거짓 음성 비율이라고도 함) 계산하기:

```python
>>> fn / (fn + tp)
array([0. , 0.5, 1. ])
```

### 3.4.4.15. 수신자 조작 특성(ROC)

[`roc_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_curve.html#sklearn.metrics.roc_curve "(sklref에서)") 함수는 [수신자 조작 특성 곡선(ROC 곡선)](https://en.wikipedia.org/wiki/Receiver_operating_characteristic)을 계산합니다. 위키백과를 인용하면 다음과 같습니다.

> “수신자 조작 특성(ROC), 또는 간단히 ROC 곡선은 판별 임곗값을 변화시킬 때 이진 분류기 시스템의 성능을 보여 주는 그래프이다. 여러 임곗값 설정에서 양성 중 참 양성의 비율(TPR = 참 양성 비율)을 음성 중 거짓 양성의 비율(FPR = 거짓 양성 비율)에 대해 그려 만든다. TPR은 민감도라고도 하며, FPR은 1에서 특이도 또는 참 음성 비율을 뺀 것이다.”

이 함수에는 참 이진값과 타깃 점수가 필요합니다. 타깃 점수는 양성 클래스의 확률 추정값이거나 (일부 분류기에서 [decision_function](../glossary.md#term-decision_function)이 반환하는) 임곗값을 적용하지 않은 결정값일 수 있습니다. 다음은 [`roc_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_curve.html#sklearn.metrics.roc_curve "(sklref에서)") 함수를 사용하는 방법의 간단한 예입니다:

```python
>>> import numpy as np
>>> from sklearn.metrics import roc_curve
>>> y = np.array([1, 1, 2, 2])
>>> scores = np.array([0.1, 0.4, 0.35, 0.8])
>>> fpr, tpr, thresholds = roc_curve(y, scores, pos_label=2)
>>> fpr
array([0. , 0. , 0.5, 0.5, 1. ])
>>> tpr
array([0. , 0.5, 0.5, 1. , 1. ])
>>> thresholds
array([ inf, 0.8 , 0.4 , 0.35, 0.1 ])
```

부분집합 정확도, 해밍 손실, F1 점수 같은 지표와 달리 ROC에서는 각 레이블의 임곗값을 최적화할 필요가 없습니다.

ROC-AUC 또는 AUROC로 표기하는 [`roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)") 함수는 ROC 곡선 아래 면적을 계산합니다. 이렇게 하면 곡선 정보가 숫자 하나로 요약됩니다.

다음 그림은 [붓꽃 데이터셋](../datasets/toy_dataset.md#iris-dataset)에서 virginica 꽃을 나머지 종과 구별하기 위한 분류기의 ROC 곡선과 ROC-AUC 점수를 보여 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_roc_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_roc_001.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_roc.html)

자세한 내용은 [AUC에 관한 위키백과 문서](https://en.wikipedia.org/wiki/Receiver_operating_characteristic#Area_under_the_curve)를 참고하세요.

#### 3.4.4.15.1. 이진 경우

**이진 경우**에는 `classifier.predict_proba()` 메서드를 사용한 확률 추정값이나 `classifier.decision_function()` 메서드가 제공하는 임곗값을 적용하지 않은 결정값을 제공할 수 있습니다. 확률 추정값을 제공하는 경우에는 “더 큰 레이블”을 가진 클래스의 확률을 제공해야 합니다. “더 큰 레이블”은 `classifier.classes_[1]`, 즉 `classifier.predict_proba(X)[:, 1]`에 해당합니다. 따라서 `y_score` 매개변수의 크기는 (n_samples,)입니다.

```python
>>> from sklearn.datasets import load_breast_cancer
>>> from sklearn.linear_model import LogisticRegression
>>> from sklearn.metrics import roc_auc_score
>>> X, y = load_breast_cancer(return_X_y=True)
>>> clf = LogisticRegression().fit(X, y)
>>> clf.classes_
array([0, 1])
```

`clf.classes_[1]`에 해당하는 확률 추정값을 사용할 수 있습니다.

```python
>>> y_score = clf.predict_proba(X)[:, 1]
>>> roc_auc_score(y, y_score)
0.99
```

그렇지 않으면 임곗값을 적용하지 않은 결정값을 사용할 수 있습니다

```python
>>> roc_auc_score(y, clf.decision_function(X))
0.99
```

#### 3.4.4.15.2. 다중 클래스 경우

[`roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)") 함수는 **다중 클래스 분류**에서도 사용할 수 있습니다. 현재 두 가지 평균 전략을 지원합니다. 일대일 알고리즘은 쌍별 ROC AUC 점수의 평균을 계산하고, 일대다 알고리즘은 다른 모든 클래스에 대한 각 클래스의 ROC AUC 점수의 평균을 계산합니다. 두 경우 모두 예측된 레이블은 0부터 `n_classes`까지의 값이 들어 있는 배열로 제공되며, 점수는 샘플이 특정 클래스에 속할 확률 추정값에 해당합니다. OvO 알고리즘과 OvR 알고리즘은 균등한 가중치(`average='macro'`)와 유병률에 따른 가중치(`average='weighted'`)를 지원합니다.

일대일 알고리즘

클래스의 가능한 모든 쌍별 조합의 평균 AUC를 계산합니다. [[HT2001]](#ht2001)은 균등하게 가중된 다중 클래스 AUC 지표를 정의합니다.

\[\frac{1}{c(c-1)}\sum_{j=1}^{c}\sum_{k > j}^c (\text{AUC}(j | k) +
\text{AUC}(k | j))\]

여기서 \(c\)는 클래스의 수이고 \(\text{AUC}(j | k)\)는 클래스 \(j\)를 양성 클래스로, 클래스 \(k\)를 음성 클래스로 하는 AUC입니다. 일반적으로 다중 클래스 경우 \(\text{AUC}(j | k) \neq \text{AUC}(k | j)\)입니다. 이 알고리즘은 키워드 인수 `multiclass`를 `'ovo'`로, `average`를 `'macro'`로 설정해 사용합니다.

[[HT2001]](#ht2001) 다중 클래스 AUC 지표는 유병률로 가중하도록 확장할 수 있습니다.

\[\frac{1}{c(c-1)}\sum_{j=1}^{c}\sum_{k > j}^c p(j \cup k)(
\text{AUC}(j | k) + \text{AUC}(k | j))\]

여기서 \(c\)는 클래스의 수입니다. 이 알고리즘은 키워드 인수 `multiclass`를 `'ovo'`로, `average`를 `'weighted'`로 설정해 사용합니다. `'weighted'` 옵션은 [[FC2009]](#fc2009)에 설명된 것처럼 유병률로 가중된 평균을 반환합니다.

일대다 알고리즘

나머지에 대한 각 클래스의 AUC를 계산합니다 [[PD2000]](#pd2000). 이 알고리즘은 기능적으로 다중 레이블 경우와 같습니다. 이 알고리즘을 활성화하려면 키워드 인수 `multiclass`를 `'ovr'`로 설정하세요. OvR은 `'macro'` [[F2006]](#f2006) 평균과 `'weighted'` [[F2001]](#f2001) 평균 외에 `'micro'` 평균도 지원합니다.

높은 거짓 양성 비율을 용인할 수 없는 애플리케이션에서는 [`roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)")의 `max_fpr` 매개변수를 사용해 주어진 한도까지의 ROC 곡선을 요약할 수 있습니다.

다음 그림은 [붓꽃 데이터셋](../datasets/toy_dataset.md#iris-dataset)에서 서로 다른 종을 구별하기 위한 분류기의 마이크로 평균 ROC 곡선과 그에 해당하는 ROC-AUC 점수를 보여 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_roc_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_roc_002.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_roc.html)

#### 3.4.4.15.3. 다중 레이블 경우

**다중 레이블 분류**에서 [`roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)") 함수는 [위](#average)에서처럼 레이블에 걸쳐 평균해 확장됩니다. 이 경우 형상이 `(n_samples, n_classes)`인 `y_score`를 제공해야 합니다. 따라서 확률 추정값을 사용할 때는 각 출력에 대해 더 큰 레이블을 가진 클래스의 확률을 선택해야 합니다.

```python
>>> from sklearn.datasets import make_multilabel_classification
>>> from sklearn.multioutput import MultiOutputClassifier
>>> X, y = make_multilabel_classification(random_state=0)
>>> inner_clf = LogisticRegression()
>>> clf = MultiOutputClassifier(inner_clf).fit(X, y)
>>> y_score = np.transpose([y_pred[:, 1] for y_pred in clf.predict_proba(X)])
>>> roc_auc_score(y, y_score, average=None)
array([0.828, 0.851, 0.94, 0.87, 0.95])
```

결정값에는 이런 처리가 필요하지 않습니다.

```python
>>> from sklearn.linear_model import RidgeClassifierCV
>>> clf = RidgeClassifierCV().fit(X, y)
>>> y_score = clf.decision_function(X)
>>> roc_auc_score(y, y_score, average=None)
array([0.82, 0.85, 0.93, 0.87, 0.94])
```

예제

- ROC를 사용해 분류기 출력의 품질을 평가하는 예는 [Multiclass Receiver Operating Characteristic (ROC)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_roc.html#sphx-glr-auto-examples-model-selection-plot-roc-py "(sklref에서)")를 참고하세요.
- 교차 검증을 사용하면서 ROC로 분류기 출력의 품질을 평가하는 예는 [Receiver Operating Characteristic (ROC) with cross validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_roc_crossval.html#sphx-glr-auto-examples-model-selection-plot-roc-crossval-py "(sklref에서)")를 참고하세요.
- ROC를 사용해 종 분포를 모델링하는 예는 [Species distribution modeling](https://scikit-learn.org/stable/auto_examples/applications/plot_species_distribution_modeling.html#sphx-glr-auto-examples-applications-plot-species-distribution-modeling-py "(sklref에서)")를 참고하세요.

참고 문헌

[HT2001]
([1](#id35),[2](#id36))

Hand, D.J. and Till, R.J., (2001). [A simple generalisation
of the area under the ROC curve for multiple class classification problems.](http://link.springer.com/article/10.1023/A:1010920819831)
Machine learning, 45(2), pp. 171-186.

[[FC2009](#id37)]

Ferri, Cèsar & Hernandez-Orallo, Jose & Modroiu, R. (2009).
[An Experimental Comparison of Performance Measures for Classification.](https://www.math.ucdavis.edu/~saito/data/roc/ferri-class-perf-metrics.pdf)
Pattern Recognition Letters. 30. 27-38.

[[PD2000](#id38)]

Provost, F., Domingos, P. (2000). [Well-trained PETs: Improving
probability estimation trees](https://fosterprovost.com/publication/well-trained-pets-improving-probability-estimation-trees/)
(Section 6.2), CeDER Working Paper #IS-00-04, Stern School of Business,
New York University.

[[F2006](#id39)]

Fawcett, T., 2006. [An introduction to ROC analysis.](http://www.sciencedirect.com/science/article/pii/S016786550500303X)
Pattern Recognition Letters, 27(8), pp. 861-874.

[[F2001](#id40)]

Fawcett, T., 2001. [Using rule sets to maximize
ROC performance](https://ieeexplore.ieee.org/document/989510/)
In Data Mining, 2001.
Proceedings IEEE International Conference, pp. 131-138.

### 3.4.4.16. 검출 오류 절충(DET)

[`det_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.det_curve.html#sklearn.metrics.det_curve "(sklref에서)") 함수는 검출 오류 절충 곡선(DET)을 계산합니다 [[WikipediaDET2017]](#wikipediadet2017). 위키백과를 인용하면 다음과 같습니다.

> “검출 오류 절충(DET) 그래프는 이진 분류 시스템의 오류율을 나타내는 그래프로, 거짓 거부율을 거짓 수락률에 대해 그린다. x축과 y축은 표준 정규 편차에 따라(또는 단순히 로그 변환으로) 비선형적으로 스케일링되며, 그 결과 ROC 곡선보다 더 선형적인 절충 곡선이 만들어지고 이미지 영역의 대부분을 사용해 중요한 작동 영역에서의 의미 있는 차이를 강조한다.”

DET 곡선은 y축에 참 양성 비율 대신 거짓 음성 비율을 그리는 수신자 조작 특성(ROC) 곡선의 변형입니다. DET 곡선은 보통 \(\phi^{-1}\)(\(\phi\)는 누적 분포 함수)로 변환해 정규 편차 스케일로 그립니다. 결과 성능 곡선은 주어진 분류 알고리즘의 오류 유형 사이의 절충을 명시적으로 시각화합니다. 예와 추가 동기는 [[Martin1997]](#martin1997)을 참고하세요.

다음 그림은 같은 분류 작업에서 두 예시 분류기의 ROC 곡선과 DET 곡선을 비교합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_det_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_det_001.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_det.html)

성질

- 검출 점수가 정규 분포(또는 이에 가까운 분포)를 따르면 DET 곡선은 정규 편차 스케일에서 선형 곡선을 이룹니다. [[Navratil2007]](#navratil2007)은 그 역이 반드시 참은 아니며, 더 일반적인 분포도 선형 DET 곡선을 만들 수 있음을 보였습니다.
- 정규 편차 스케일 변환은 점들을 펼쳐 그래프에서 비교적 더 넓은 공간을 차지하게 합니다. 따라서 분류 성능이 비슷한 곡선은 DET 그래프에서 구별하기가 더 쉬울 수 있습니다.
- 거짓 음성 비율은 참 양성 비율의 “반대”이므로 DET 곡선에서 완벽한 점은 원점입니다(ROC 곡선에서는 왼쪽 위 모서리입니다).

응용과 한계

DET 곡선은 직관적으로 읽을 수 있으므로 분류기의 성능을 시각적으로 빠르게 평가할 수 있습니다. 또한 임곗값 분석과 작동점 선택에 DET 곡선을 참고할 수 있습니다. 오류 유형을 비교해야 하는 경우 특히 도움이 됩니다.

반면 DET 곡선은 지표를 단일 숫자로 제공하지 않습니다. 따라서 자동 평가나 다른 분류 작업과의 비교에는 ROC 곡선에서 도출한 곡선 아래 면적 같은 지표가 더 적합할 수 있습니다.

예제

- 수신자 조작 특성(ROC) 곡선과 검출 오류 절충(DET) 곡선을 비교하는 예는 [Detection error tradeoff (DET) curve](https://scikit-learn.org/stable/auto_examples/model_selection/plot_det.html#sphx-glr-auto-examples-model-selection-plot-det-py "(sklref에서)")를 참고하세요.

참고 문헌

[[WikipediaDET2017](#id41)]

Wikipedia contributors. Detection error tradeoff.
Wikipedia, The Free Encyclopedia. September 4, 2017, 23:33 UTC.
Available at: <https://en.wikipedia.org/w/index.php?title=Detection_error_tradeoff&oldid=798982054>.
Accessed February 19, 2018.

[[Martin1997](#id42)]

A. Martin, G. Doddington, T. Kamm, M. Ordowski, and M. Przybocki,
[The DET Curve in Assessment of Detection Task Performance](https://ccc.inaoep.mx/~villasen/bib/martin97det.pdf), NIST 1997.

[[Navratil2007](#id43)]

J. Navratil and D. Klusacek,
[“On Linear DETs”](https://ieeexplore.ieee.org/document/4218079),
2007 IEEE International Conference on Acoustics,
Speech and Signal Processing - ICASSP ‘07, Honolulu,
HI, 2007, pp. IV-229-IV-232.

### 3.4.4.17. 0-1 손실

[`zero_one_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.zero_one_loss.html#sklearn.metrics.zero_one_loss "(sklref에서)") 함수는 \(n_{\text{samples}}\)에 대한 0-1 분류 손실(\(L_{0-1}\))의 합이나 평균을 계산합니다. 기본적으로 이 함수는 샘플에 대해 정규화합니다. \(L_{0-1}\)의 합을 얻으려면 `normalize`를 `False`로 설정하세요.

다중 레이블 분류에서 [`zero_one_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.zero_one_loss.html#sklearn.metrics.zero_one_loss "(sklref에서)")는 부분집합의 레이블이 예측과 엄격하게 일치하면 1로, 오류가 하나라도 있으면 0으로 채점합니다. 기본적으로 이 함수는 불완전하게 예측된 부분집합의 비율을 반환합니다. 대신 이런 부분집합의 개수를 얻으려면 `normalize`를 `False`로 설정하세요.

\(\hat{y}_i\)가 \(i\)번째 샘플의 예측값이고 \(y_i\)가 대응하는 참값이면, 0-1 손실 \(L_{0-1}\)은 다음과 같이 정의됩니다.

\[L_{0-1}(y, \hat{y}) = \frac{1}{n_\text{samples}} \sum_{i=0}^{n_\text{samples}-1} 1(\hat{y}_i \not= y_i)\]

여기서 \(1(x)\)는 [지시 함수](https://en.wikipedia.org/wiki/Indicator_function)입니다. 0-1 손실은 \(\text{zero-one loss} = 1 - \text{accuracy}\)로도 계산할 수 있습니다.

```python
>>> from sklearn.metrics import zero_one_loss
>>> y_pred = [1, 2, 3, 4]
>>> y_true = [2, 2, 3, 4]
>>> zero_one_loss(y_true, y_pred)
0.25
>>> zero_one_loss(y_true, y_pred, normalize=False)
1.0
```

첫 번째 레이블 집합 [0,1]에 오류가 있는, 이진 레이블 지시자를 사용하는 다중 레이블 경우는 다음과 같습니다:

```python
>>> zero_one_loss(np.array([[0, 1], [1, 1]]), np.ones((2, 2)))
0.5

>>> zero_one_loss(np.array([[0, 1], [1, 1]]), np.ones((2, 2)),  normalize=False)
1.0
```

예제

- 교차 검증을 사용하는 재귀적 특성 제거를 수행하기 위한 0-1 손실의 사용 예는 [Recursive feature elimination with cross-validation](https://scikit-learn.org/stable/auto_examples/feature_selection/plot_rfe_with_cross_validation.html#sphx-glr-auto-examples-feature-selection-plot-rfe-with-cross-validation-py "(sklref에서)")를 참고하세요.

### 3.4.4.18. 브라이어 점수 손실

[`brier_score_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html#sklearn.metrics.brier_score_loss "(sklref에서)") 함수는 이진 및 다중 클래스 확률적 예측에 대한 [브라이어 점수](https://en.wikipedia.org/wiki/Brier_score)를 계산하며, 이는 평균 제곱 오차와 같습니다. 위키백과를 인용하면 다음과 같습니다.

> “브라이어 점수는 확률적 예측의 정확도를 측정하는 엄격하게 적정한 채점 규칙이다. […] 예측이 상호 배타적인 이산 결과나 클래스의 집합에 확률을 할당해야 하는 작업에 적용할 수 있다.”

데이터 포인트 \(N\)개의 집합에 대한 참 레이블이 K개 중 1개 방식의 이진 지시 행렬 \(Y\)로 인코딩되었다고 합시다. 즉 레이블 \(K\)개의 집합에서 가져온 레이블 \(k\)가 샘플 \(i\)에 있으면 \(y_{i,k} = 1\)입니다. \(\hat{P}\)를 요소가 \(\hat{p}_{i,k} \approx \operatorname{Pr}(y_{i,k} = 1)\)인 확률 추정값의 행렬이라고 합시다. [[Brier1950]](#brier1950)의 원래 정의에 따라 브라이어 점수는 다음과 같습니다.

\[BS(Y, \hat{P}) = \frac{1}{N}\sum_{i=0}^{N-1}\sum_{k=0}^{K-1}(y_{i,k} - \hat{p}_{i,k})^{2}\]

브라이어 점수는 구간 \([0, 2]\)에 있으며, 값이 낮을수록 확률 추정값이 더 좋습니다(평균 제곱 차이가 더 작습니다). 실제로 브라이어 점수는 엄격하게 적정한 채점 규칙입니다. 즉 추정된 확률이 참 확률과 같을 때만 가장 좋은 점수를 달성합니다.

이진 경우 브라이어 점수는 보통 2로 나누며 범위가 \([0,1]\) 사이라는 점에 유의하세요. 이진 타깃 \(y_i \in \{0, 1\}\)과 양성 클래스의 확률 추정값 \(\hat{p}_i \approx \operatorname{Pr}(y_i = 1)\)에 대해 브라이어 점수는 다음과 같습니다.

\[BS(y, \hat{p}) = \frac{1}{N} \sum_{i=0}^{N - 1}(y_i - \hat{p}_i)^2\]

[`brier_score_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html#sklearn.metrics.brier_score_loss "(sklref에서)") 함수는 정답 레이블과, 추정기의 `predict_proba` 메서드가 반환하는 것과 같은 예측된 확률이 주어지면 브라이어 점수를 계산합니다. `scale_by_half` 매개변수는 위의 두 정의 중 어느 것을 따를지 제어합니다.

```python
>>> import numpy as np
>>> from sklearn.metrics import brier_score_loss
>>> y_true = np.array([0, 1, 1, 0])
>>> y_true_categorical = np.array(["spam", "ham", "ham", "spam"])
>>> y_prob = np.array([0.1, 0.9, 0.8, 0.4])
>>> brier_score_loss(y_true, y_prob)
0.055
>>> brier_score_loss(y_true, 1 - y_prob, pos_label=0)
0.055
>>> brier_score_loss(y_true_categorical, y_prob, pos_label="ham")
0.055
>>> brier_score_loss(
...    ["eggs", "ham", "spam"],
...    [[0.8, 0.1, 0.1], [0.2, 0.7, 0.1], [0.2, 0.2, 0.6]],
...    labels=["eggs", "ham", "spam"],
... )
0.146
```

참고

확률적 예측에 대한 엄격하게 적정한 채점 규칙으로서 브라이어 점수는 모델의 보정(신뢰도)과 판별력(분해능), 그리고 데이터의 무작위성(불확실성)을 동시에 평가합니다. 이는 잘 알려진 Murphy의 브라이어 점수 분해에서 비롯됩니다 [[Murphy1973]](#murphy1973). 어떤 항이 지배적인지 분명하지 않으므로 (분해의 각 항을 계산하지 않는 한) 이 점수를 보정만 평가하는 데 사용하는 것은 제한적입니다. 예를 들어 브라이어 손실이 더 낮다고 해서 반드시 더 잘 보정된 모델인 것은 아니며, 훨씬 더 많은 특성을 사용하는 등의 이유로 판별력은 훨씬 더 크지만 보정은 더 나쁜 모델일 수도 있습니다.

예제

- 분류기의 확률 보정을 수행하기 위한 브라이어 점수 손실의 사용 예는 [Probability calibration of classifiers](https://scikit-learn.org/stable/auto_examples/calibration/plot_calibration.html#sphx-glr-auto-examples-calibration-plot-calibration-py "(sklref에서)")를 참고하세요.

참고 문헌

[[Brier1950](#id47)]

G. Brier (1950).
[“Verification of forecasts expressed in terms of probability”](https://doi.org/10.1175/1520-0493(1950)078%3C0001:VOFEIT%3E2.0.CO;2).
Monthly Weather Review 78(1), 1-3

[[Murphy1973](#id48)]

Allan H. Murphy (1973).
[“A New Vector Partition of the Probability Score”](https://doi.org/10.1175/1520-0450(1973)012%3C0595:ANVPOT%3E2.0.CO;2)
Journal of Applied Meteorology and Climatology, 12(4), 595-600

### 3.4.4.19. 클래스 가능도비

[`class_likelihood_ratios`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.class_likelihood_ratios.html#sklearn.metrics.class_likelihood_ratios "(sklref에서)") 함수는 이진 클래스의 [양성 가능도비와 음성 가능도비](https://en.wikipedia.org/wiki/Likelihood_ratios_in_diagnostic_testing) \(LR_\pm\)을 계산합니다. 이는 아래에서 설명하는 것처럼 검사 후 오즈와 검사 전 오즈의 비율로 해석할 수 있습니다. 그 결과 이 지표는 클래스 유병률(양성 클래스의 샘플 수를 전체 샘플 수로 나눈 값)에 대해 불변이며, **클래스 불균형이 있을 수 있더라도 모집단 사이에서 외삽할 수 있습니다.**

따라서 \(LR_\pm\) 지표는 분류기를 학습하고 평가하는 데 사용할 수 있는 데이터가 환자-대조군 연구처럼 클래스가 거의 균형 잡힌 연구 모집단이고, 목표 적용 대상인 일반 모집단의 유병률은 매우 낮은 상황에서 매우 유용합니다.

양성 가능도비 \(LR_+\)는 분류기가 샘플이 양성 클래스에 속한다고 올바르게 예측할 확률을, 음성 클래스에 속하는 샘플에 대해 양성 클래스를 예측할 확률로 나눈 것입니다.

\[LR_+ = \frac{\text{PR}(P+|T+)}{\text{PR}(P+|T-)}.\]

여기서 표기법은 예측된(\(P\)) 레이블이나 참(\(T\)) 레이블을 가리키며, 부호 \(+\)와 \(-\)는 각각 양성 클래스와 음성 클래스를 가리킵니다. 예를 들어 \(P+\)는 “양성으로 예측됨”을 나타냅니다.

마찬가지로 음성 가능도비 \(LR_-\)는 양성 클래스의 샘플이 음성 클래스에 속하는 것으로 분류될 확률을 음성 클래스의 샘플이 올바르게 분류될 확률로 나눈 것입니다.

\[LR_- = \frac{\text{PR}(P-|T+)}{\text{PR}(P-|T-)}.\]

우연 수준보다 좋은 분류기에서 \(LR_+\)는 1보다 크며 **높을수록 좋고**, \(LR_-\)의 범위는 0부터 1까지이며 **낮을수록 좋습니다**. \(LR_\pm\approx 1\)인 값은 우연 수준에 해당합니다.

확률은 개수와 다르다는 점에 주목하세요. 예를 들어 \(\operatorname{PR}(P+|T+)\)는 참 양성 개수 `tp`와 같지 않습니다(실제 공식은 [위키백과 페이지](https://en.wikipedia.org/wiki/Likelihood_ratios_in_diagnostic_testing) 참고).

예제

- [Class Likelihood Ratios to measure classification performance](https://scikit-learn.org/stable/auto_examples/model_selection/plot_likelihood_ratios.html#sphx-glr-auto-examples-model-selection-plot-likelihood-ratios-py "(sklref에서)")

달라지는 유병률에 따른 해석

두 클래스 가능도비는 모두 (검사 전과 검사 후의) 오즈비로 해석할 수 있습니다.

\[\text{post-test odds} = \text{Likelihood ratio} \times \text{pre-test odds}.\]

오즈는 일반적으로 다음과 같이 확률과 관련됩니다.

\[\text{odds} = \frac{\text{probability}}{1 - \text{probability}},\]

또는 동등하게 다음과 같습니다.

\[\text{probability} = \frac{\text{odds}}{1 + \text{odds}}.\]

주어진 모집단에서 검사 전 확률은 유병률로 주어집니다. 오즈를 확률로 변환하면 가능도비를 분류기의 예측 전과 후에 실제로 각 클래스에 속할 확률로 바꿀 수 있습니다.

\[\text{post-test odds} = \text{Likelihood ratio} \times
\frac{\text{pre-test probability}}{1 - \text{pre-test probability}},\]

\[\text{post-test probability} = \frac{\text{post-test odds}}{1 + \text{post-test odds}}.\]

수학적 발산

양성 가능도비(`LR+`)는 \(fp=0\)이면 정의되지 않습니다. 이는 분류기가 음성 레이블을 하나도 양성으로 잘못 분류하지 않는다는 뜻입니다. 이 조건은 모든 음성 사례를 완벽하게 식별했음을 나타내거나, 참 양성 예측도 없으면(\(tp=0\)) 분류기가 양성 클래스를 전혀 예측하지 않음을 나타낼 수 있습니다. 첫 번째 경우 `LR+`는 `np.inf`로, 두 번째 경우(예를 들어 매우 불균형한 데이터) `np.nan`으로 해석할 수 있습니다.

음성 가능도비(`LR-`)는 \(tn=0\)이면 정의되지 않습니다. 이런 발산은 유효하지 않습니다. \(LR_- > 1.0\)은 샘플이 음성으로 분류된 다음 양성 클래스에 속할 오즈가 증가함을 나타내며, 이는 마치 분류 행위가 양성 상태를 일으킨 것과 같기 때문입니다. 여기에는 항상 양성 클래스를 예측하는 [`DummyClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyClassifier.html#sklearn.dummy.DummyClassifier "(sklref에서)")의 경우(즉 \(tn=fn=0\)인 경우)도 포함됩니다.

두 클래스 가능도비(`LR+ and LR-`)는 \(tp=fn=0\)이면 모두 정의되지 않습니다. 이는 테스트 세트에 양성 클래스의 샘플이 없었다는 뜻입니다. 매우 불균형한 데이터에서 교차 검증할 때 일어날 수 있으며, 이 경우에도 0으로 나누게 됩니다.

0으로 나누기가 발생하고 `raise_warning`이 `True`(기본값)로 설정되어 있으면, [`class_likelihood_ratios`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.class_likelihood_ratios.html#sklearn.metrics.class_likelihood_ratios "(sklref에서)")는 교차 검증 폴드에 걸쳐 평균할 때 결과가 오염되는 것을 피하기 위해 기본적으로 `UndefinedMetricWarning`을 발생시키고 `np.nan`을 반환합니다. 사용자는 `replace_undefined_by` 매개변수로 0으로 나누기가 발생한 경우의 반환값을 설정할 수 있습니다.

[`class_likelihood_ratios`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.class_likelihood_ratios.html#sklearn.metrics.class_likelihood_ratios "(sklref에서)") 함수를 자세히 풀어 보는 시연은 아래 예제를 참고하세요.

참고 문헌

- [Wikipedia의 Likelihood ratios in diagnostic testing 항목](https://en.wikipedia.org/wiki/Likelihood_ratios_in_diagnostic_testing)
- Brenner, H., & Gefeller, O. (1997).
  Variation of sensitivity, specificity, likelihood ratios and predictive
  values with disease prevalence. Statistics in medicine, 16(9), 981-991.

### 3.4.4.20. 분류를 위한 D² 점수

D² 점수는 설명된 이탈도의 비율을 계산합니다. 이는 R²의 일반화로, 제곱 오차를 일반화해 선택한 분류 이탈도 \(\text{dev}(y, \hat{y})\)(예: 로그 손실, 브라이어 점수)로 바꾼 것입니다. D²는 *기량 점수(skill score)*의 한 형태입니다. 다음과 같이 계산합니다.

\[D^2(y, \hat{y}) = 1 - \frac{\text{dev}(y, \hat{y})}{\text{dev}(y, y_{\text{null}})} \,.\]

여기서 \(y_{\text{null}}\)은 절편만 있는 모델의 최적 예측입니다(예: 로그 손실과 브라이어 점수의 경우 `y_true`의 클래스별 비율).

R²처럼 가능한 가장 좋은 점수는 1.0이며 음수일 수 있습니다(모델이 얼마든지 더 나쁠 수 있기 때문입니다). 입력 특성을 무시하고 항상 \(y_{\text{null}}\)을 예측하는 상수 모델의 D² 점수는 0.0입니다.

D2 로그 손실 점수

[`d2_log_loss_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_log_loss_score.html#sklearn.metrics.d2_log_loss_score "(sklref에서)") 함수는 로그 손실을 사용하는 D²의 특수한 경우를 구현합니다. [로그 손실](#log-loss)을 참고하세요. 즉 다음과 같습니다.

\[\text{dev}(y, \hat{y}) = \text{log\_loss}(y, \hat{y}).\]

다음은 [`d2_log_loss_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_log_loss_score.html#sklearn.metrics.d2_log_loss_score "(sklref에서)") 함수의 사용 예입니다:

```python
>>> from sklearn.metrics import d2_log_loss_score
>>> y_true = [1, 1, 2, 3]
>>> y_proba = [
...    [0.5, 0.25, 0.25],
...    [0.5, 0.25, 0.25],
...    [0.5, 0.25, 0.25],
...    [0.5, 0.25, 0.25],
... ]
>>> d2_log_loss_score(y_true, y_proba)
0.0
>>> y_true = [1, 2, 3]
>>> y_proba = [
...     [0.98, 0.01, 0.01],
...     [0.01, 0.98, 0.01],
...     [0.01, 0.01, 0.98],
... ]
>>> d2_log_loss_score(y_true, y_proba)
0.981
>>> y_true = [1, 2, 3]
>>> y_proba = [
...     [0.1, 0.6, 0.3],
...     [0.1, 0.6, 0.3],
...     [0.4, 0.5, 0.1],
... ]
>>> d2_log_loss_score(y_true, y_proba)
-0.552
```

D2 브라이어 점수

[`d2_brier_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_brier_score.html#sklearn.metrics.d2_brier_score "(sklref에서)") 함수는 브라이어 점수를 사용하는 D²의 특수한 경우를 구현합니다. [브라이어 점수 손실](#brier-score-loss)을 참고하세요. 즉 다음과 같습니다.

\[\text{dev}(y, \hat{y}) = \text{brier\_score\_loss}(y, \hat{y}).\]

이는 브라이어 기량 점수(Brier Skill Score, BSS) 또는 스케일링된 브라이어 점수라고도 합니다.

다음은 [`d2_brier_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_brier_score.html#sklearn.metrics.d2_brier_score "(sklref에서)") 함수의 사용 예입니다:

```python
>>> from sklearn.metrics import d2_brier_score
>>> y_true = [1, 1, 2, 3]
>>> y_pred = [
...    [0.5, 0.25, 0.25],
...    [0.5, 0.25, 0.25],
...    [0.5, 0.25, 0.25],
...    [0.5, 0.25, 0.25],
... ]
>>> d2_brier_score(y_true, y_pred)
0.0
>>> y_true = [1, 2, 3]
>>> y_pred = [
...    [0.98, 0.01, 0.01],
...    [0.01, 0.98, 0.01],
...    [0.01, 0.01, 0.98],
... ]
>>> d2_brier_score(y_true, y_pred)
0.9991
>>> y_true = [1, 2, 3]
>>> y_pred = [
...    [0.1, 0.6, 0.3],
...    [0.1, 0.6, 0.3],
...    [0.4, 0.5, 0.1],
... ]
>>> d2_brier_score(y_true, y_pred)
-0.370...
```

## 3.4.5. 다중 레이블 순위 지표

다중 레이블 학습에서 각 샘플에는 정답 레이블이 몇 개든 연결될 수 있습니다. 목표는 정답 레이블에 높은 점수와 더 좋은 순위를 부여하는 것입니다.

### 3.4.5.1. 커버리지 오차

[`coverage_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.coverage_error.html#sklearn.metrics.coverage_error "(sklref에서)") 함수는 참 레이블을 모두 예측하기 위해 최종 예측에 포함해야 하는 레이블의 평균 개수를 계산합니다. 이는 참 레이블을 하나도 놓치지 않고 점수가 가장 높은 레이블을 평균적으로 몇 개 예측해야 하는지 알고 싶을 때 유용합니다. 따라서 이 지표의 가장 좋은 값은 참 레이블의 평균 개수입니다.

참고

이 구현의 점수는 Tsoumakas et al., 2010에 주어진 것보다 1만큼 큽니다. 이는 인스턴스에 참 레이블이 0개인 퇴화한 경우를 처리하도록 확장한 것입니다.

형식적으로, 정답 레이블의 이진 지시 행렬 \(y \in \left\{0, 1\right\}^{n_\text{samples} \times n_\text{labels}}\)와 각 레이블에 연결된 점수 \(\hat{f} \in \mathbb{R}^{n_\text{samples} \times n_\text{labels}}\)가 주어지면 커버리지는 다음과 같이 정의됩니다.

\[coverage(y, \hat{f}) = \frac{1}{n_{\text{samples}}}
\sum_{i=0}^{n_{\text{samples}} - 1} \max_{j:y_{ij} = 1} \text{rank}_{ij}\]

여기서 \(\text{rank}_{ij} = \left|\left\{k: \hat{f}_{ik} \geq \hat{f}_{ij} \right\}\right|\)입니다. 이 순위 정의에 따라 `y_scores`의 동점은 동점인 모든 값에 할당되었을 최대 순위를 부여해 처리합니다.

다음은 이 함수의 간단한 사용 예입니다:

```python
>>> import numpy as np
>>> from sklearn.metrics import coverage_error
>>> y_true = np.array([[1, 0, 0], [0, 0, 1]])
>>> y_score = np.array([[0.75, 0.5, 1], [1, 0.2, 0.1]])
>>> coverage_error(y_true, y_score)
2.5
```

### 3.4.5.2. 레이블 순위 평균 정밀도

[`label_ranking_average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.label_ranking_average_precision_score.html#sklearn.metrics.label_ranking_average_precision_score "(sklref에서)") 함수는 레이블 순위 평균 정밀도(LRAP)를 구현합니다. 이 지표는 [`average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html#sklearn.metrics.average_precision_score "(sklref에서)") 함수와 연결되어 있지만, 정밀도와 재현율 대신 레이블 순위라는 개념에 기반합니다.

레이블 순위 평균 정밀도(LRAP)는 다음 질문의 답을 샘플에 걸쳐 평균합니다. 각 정답 레이블에 대해 순위가 더 높은 레이블 중 참 레이블의 비율은 얼마인가? 각 샘플에 연결된 레이블에 더 좋은 순위를 부여할 수 있으면 이 성능 척도가 높아집니다. 얻은 점수는 항상 0보다 엄격하게 크며 가장 좋은 값은 1입니다. 샘플마다 관련 레이블이 정확히 하나씩 있으면 레이블 순위 평균 정밀도는 [평균 역순위](https://en.wikipedia.org/wiki/Mean_reciprocal_rank)와 같습니다.

형식적으로, 정답 레이블의 이진 지시 행렬 \(y \in \left\{0, 1\right\}^{n_\text{samples} \times n_\text{labels}}\)와 각 레이블에 연결된 점수 \(\hat{f} \in \mathbb{R}^{n_\text{samples} \times n_\text{labels}}\)가 주어지면 평균 정밀도는 다음과 같이 정의됩니다.

\[LRAP(y, \hat{f}) = \frac{1}{n_{\text{samples}}}
\sum_{i=0}^{n_{\text{samples}} - 1} \frac{1}{||y_i||_0}
\sum_{j:y_{ij} = 1} \frac{|\mathcal{L}_{ij}|}{\text{rank}_{ij}}\]

여기서 \(\mathcal{L}_{ij} = \left\{k: y_{ik} = 1, \hat{f}_{ik} \geq \hat{f}_{ij} \right\}\)이고 \(\text{rank}_{ij} = \left|\left\{k: \hat{f}_{ik} \geq \hat{f}_{ij} \right\}\right|\)이며, \(|\cdot|\)는 집합의 기수(즉 집합의 요소 수)를 계산하고, \(||\cdot||_0\)은 (벡터에서 0이 아닌 요소의 수를 계산하는) \(\ell_0\) “노름”입니다.

다음은 이 함수의 간단한 사용 예입니다:

```python
>>> import numpy as np
>>> from sklearn.metrics import label_ranking_average_precision_score
>>> y_true = np.array([[1, 0, 0], [0, 0, 1]])
>>> y_score = np.array([[0.75, 0.5, 1], [1, 0.2, 0.1]])
>>> label_ranking_average_precision_score(y_true, y_score)
0.416
```

### 3.4.5.3. 순위 손실

[`label_ranking_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.label_ranking_loss.html#sklearn.metrics.label_ranking_loss "(sklref에서)") 함수는 잘못 정렬된 레이블 쌍의 수, 즉 참 레이블의 점수가 거짓 레이블보다 낮은 쌍의 수를 거짓 레이블과 참 레이블의 정렬된 쌍 수의 역수로 가중해 샘플에 걸쳐 평균한 순위 손실을 계산합니다. 달성할 수 있는 가장 낮은 순위 손실은 0입니다.

형식적으로, 정답 레이블의 이진 지시 행렬 \(y \in \left\{0, 1\right\}^{n_\text{samples} \times n_\text{labels}}\)와 각 레이블에 연결된 점수 \(\hat{f} \in \mathbb{R}^{n_\text{samples} \times n_\text{labels}}\)가 주어지면 순위 손실은 다음과 같이 정의됩니다.

\[ranking\_loss(y, \hat{f}) = \frac{1}{n_{\text{samples}}}
\sum_{i=0}^{n_{\text{samples}} - 1} \frac{1}{||y_i||_0(n_\text{labels} - ||y_i||_0)}
\left|\left\{(k, l): \hat{f}_{ik} \leq \hat{f}_{il}, y_{ik} = 1, y_{il} = 0 \right\}\right|\]

여기서 \(|\cdot|\)는 집합의 기수(즉 집합의 요소 수)를 계산하고 \(||\cdot||_0\)은 (벡터에서 0이 아닌 요소의 수를 계산하는) \(\ell_0\) “노름”입니다.

다음은 이 함수의 간단한 사용 예입니다:

```python
>>> import numpy as np
>>> from sklearn.metrics import label_ranking_loss
>>> y_true = np.array([[1, 0, 0], [0, 0, 1]])
>>> y_score = np.array([[0.75, 0.5, 1], [1, 0.2, 0.1]])
>>> label_ranking_loss(y_true, y_score)
0.75
>>> # With the following prediction, we have perfect and minimal loss
>>> y_score = np.array([[1.0, 0.1, 0.2], [0.1, 0.2, 0.9]])
>>> label_ranking_loss(y_true, y_score)
0.0
```

참고 문헌

- Tsoumakas, G., Katakis, I., & Vlahavas, I. (2010). Mining multi-label data. In
  Data mining and knowledge discovery handbook (pp. 667-685). Springer US.

### 3.4.5.4. 정규화 할인 누적 이득

할인 누적 이득(DCG)과 정규화 할인 누적 이득(NDCG)은 [`dcg_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.dcg_score.html#sklearn.metrics.dcg_score "(sklref에서)")와 [`ndcg_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html#sklearn.metrics.ndcg_score "(sklref에서)")에 구현된 순위 지표입니다. 이들은 예측된 순서를 쿼리에 대한 답변의 관련도 같은 정답 점수와 비교합니다.

입력 데이터의 형상은 (n_samples, n_items)이며, 각 샘플은 단일 쿼리나 순위 문제를 나타내고, 항목은 정답 관련도에 대해 예측된 점수로 순위를 매길 후보(예: 답변)입니다.

할인 누적 이득에 관한 위키백과 페이지에서 인용하면 다음과 같습니다.

“할인 누적 이득(DCG)은 순위 품질의 척도이다. 정보 검색에서 웹 검색 엔진 알고리즘이나 관련 애플리케이션의 효과를 측정하는 데 자주 사용된다. 검색 엔진 결과 집합에 있는 문서의 등급화된 관련도 척도를 사용해, DCG는 결과 목록에서의 위치에 따라 문서의 유용성, 즉 이득을 측정한다. 이득은 결과 목록의 맨 위에서 맨 아래까지 누적되며, 각 결과의 이득은 순위가 낮을수록 할인된다.”

DCG는 참 타깃(예: 쿼리 답변의 관련도)을 예측된 순서로 정렬한 다음 로그 감쇠를 곱하고 결과를 합합니다. 이 합은 처음 \(K\)개의 결과 다음에서 자를 수 있으며, 이 경우 DCG@K라고 합니다. NDCG 또는 NDCG@K는 DCG를 완벽한 예측으로 얻은 DCG로 나눈 것이므로 항상 0과 1 사이입니다. 보통 DCG보다 NDCG를 선호합니다.

순위 손실과 비교하면 NDCG는 정답 순위가 아니라 관련도 점수를 고려할 수 있습니다. 따라서 정답이 순서로만 이루어져 있으면 순위 손실을 선호해야 하고, 정답이 실제 유용성 점수(예: 관련 없음은 0, 관련 있음은 1, 매우 관련 있음은 2)로 이루어져 있으면 NDCG를 사용할 수 있습니다.

쿼리 하나에 대해 \(y \in \mathbb{R}^{M}\)은 항목(예: 답변) \(M\)개의 정답값을, \(\hat{y}\)는 각 항목의 예측된 점수를 나타낸다고 합시다. 순위 함수 \(f\)는 항목(예: 답변)을 \(\hat{y}\)의 내림차순으로 정렬합니다. 그러면 DCG 점수는 다음과 같습니다.

\[\sum_{r=1}^{\min(K, M)}\frac{y_{f(r)}}{\log(1 + r)}\]

여기서 \(y_{f(r)}\)은 예측된 순서에서 순위 위치 \(r\)에 있는 요소의 참 타깃값입니다.

NDCG 점수는 예측 \(\hat{y}\)의 DCG 점수를 이상적인 순위 \(y\)의 DCG 점수로 나눈 것입니다.

참고 문헌

- [Wikipedia의 Discounted Cumulative Gain 항목](https://en.wikipedia.org/wiki/Discounted_cumulative_gain)
- Jarvelin, K., & Kekalainen, J. (2002).
  Cumulated gain-based evaluation of IR techniques. ACM Transactions on
  Information Systems (TOIS), 20(4), 422-446.
- Wang, Y., Wang, L., Li, Y., He, D., Chen, W., & Liu, T. Y. (2013, May).
  A theoretical analysis of NDCG ranking measures. In Proceedings of the 26th
  Annual Conference on Learning Theory (COLT 2013)
- McSherry, F., & Najork, M. (2008, March). Computing information retrieval
  performance measures efficiently in the presence of tied scores. In
  European conference on information retrieval (pp. 414-421). Springer,
  Berlin, Heidelberg.

## 3.4.6. 회귀 지표

[`sklearn.metrics`](https://scikit-learn.org/stable/api/sklearn.metrics.html#module-sklearn.metrics "(sklref에서)") 모듈은 회귀 성능을 측정하는 여러 손실, 점수, 유틸리티 함수를 구현합니다. 이 중 일부는 다중 출력 경우를 처리하도록 확장되었습니다: [`mean_squared_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_error.html#sklearn.metrics.mean_squared_error "(sklref에서)"), [`mean_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_error.html#sklearn.metrics.mean_absolute_error "(sklref에서)"), [`r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)"), [`explained_variance_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.explained_variance_score.html#sklearn.metrics.explained_variance_score "(sklref에서)"), [`mean_pinball_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_pinball_loss.html#sklearn.metrics.mean_pinball_loss "(sklref에서)"), [`d2_pinball_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_pinball_score.html#sklearn.metrics.d2_pinball_score "(sklref에서)"), [`d2_absolute_error_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_absolute_error_score.html#sklearn.metrics.d2_absolute_error_score "(sklref에서)").

이 함수들에는 개별 타깃 각각의 점수나 손실을 평균하는 방법을 지정하는 `multioutput` 키워드 인수가 있습니다. 기본값은 출력에 대한 균등 가중 평균을 지정하는 `'uniform_average'`입니다. 형상이 `(n_outputs,)`인 `ndarray`를 전달하면 그 항목을 가중치로 해석해 해당하는 가중 평균을 반환합니다. `multioutput`이 `'raw_values'`이면 변경하지 않은 모든 개별 점수나 손실을 형상이 `(n_outputs,)`인 배열로 반환합니다.

[`r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)")와 [`explained_variance_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.explained_variance_score.html#sklearn.metrics.explained_variance_score "(sklref에서)")는 `multioutput` 매개변수에 추가 값 `'variance_weighted'`를 받습니다. 이 옵션을 사용하면 대응하는 타깃 변수의 분산으로 개별 점수에 가중치가 부여됩니다. 이 설정은 전역적으로 포착된 스케일링되지 않은 분산을 정량화합니다. 타깃 변수의 스케일이 서로 다르면 이 점수는 분산이 더 큰 변수를 설명하는 것을 더 중요하게 다룹니다.

### 3.4.6.1. R² 점수, 결정 계수

[`r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)") 함수는 보통 \(R^2\)로 표기하는 [결정 계수](https://en.wikipedia.org/wiki/Coefficient_of_determination)를 계산합니다.

이는 모델의 독립 변수가 설명한 (y의) 분산의 비율을 나타냅니다. 적합도를 나타내므로, 설명된 분산의 비율을 통해 모델이 처음 보는 샘플을 얼마나 잘 예측할 가능성이 있는지 측정하는 척도가 됩니다.

이런 분산은 데이터셋에 의존하므로 \(R^2\)는 서로 다른 데이터셋 사이에서 의미 있게 비교할 수 없을 수 있습니다. 가능한 가장 좋은 점수는 1.0이며 음수일 수 있습니다(모델이 얼마든지 더 나쁠 수 있기 때문입니다). 입력 특성을 무시하고 항상 y의 기댓값(평균)을 예측하는 상수 모델의 \(R^2\) 점수는 0.0입니다.

참고: 예측 잔차의 평균이 0이면 \(R^2\) 점수와 [설명된 분산 점수](#explained-variance-score)는 같습니다.

\(\hat{y}_i\)가 \(i\)번째 샘플의 예측값이고 \(y_i\)가 전체 샘플 \(n\)개에 대해 대응하는 참값이면, 추정된 \(R^2\)는 다음과 같이 정의됩니다.

\[R^2(y, \hat{y}) = 1 - \frac{\sum_{i=1}^{n} (y_i - \hat{y}_i)^2}{\sum_{i=1}^{n} (y_i - \bar{y})^2}\]

여기서 \(\bar{y} = \frac{1}{n} \sum_{i=1}^{n} y_i\)이고 \(\sum_{i=1}^{n} (y_i - \hat{y}_i)^2 = \sum_{i=1}^{n} \epsilon_i^2\)입니다.

[`r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)")는 y의 표본 분산의 편향을 수정하지 않고 조정되지 않은 \(R^2\)를 계산한다는 점에 유의하세요.

참 타깃이 상수인 특수한 경우 \(R^2\) 점수는 유한하지 않습니다. `NaN`(완벽한 예측)이거나 `-Inf`(불완전한 예측)입니다. 이런 유한하지 않은 점수는 그리드 검색 교차 검증 같은 모델 최적화가 올바르게 수행되지 못하게 할 수 있습니다. 이런 이유로 [`r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)")의 기본 동작은 이를 1.0(완벽한 예측)이나 0.0(불완전한 예측)으로 바꾸는 것입니다. `force_finite`를 `False`로 설정하면 이 점수는 원래의 \(R^2\) 정의로 되돌아갑니다.

다음은 [`r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)") 함수의 간단한 사용 예입니다:

```python
>>> from sklearn.metrics import r2_score
>>> y_true = [3, -0.5, 2, 7]
>>> y_pred = [2.5, 0.0, 2, 8]
>>> r2_score(y_true, y_pred)
0.948
>>> y_true = [[0.5, 1], [-1, 1], [7, -6]]
>>> y_pred = [[0, 2], [-1, 2], [8, -5]]
>>> r2_score(y_true, y_pred, multioutput='variance_weighted')
0.938
>>> y_true = [[0.5, 1], [-1, 1], [7, -6]]
>>> y_pred = [[0, 2], [-1, 2], [8, -5]]
>>> r2_score(y_true, y_pred, multioutput='uniform_average')
0.936
>>> r2_score(y_true, y_pred, multioutput='raw_values')
array([0.965, 0.908])
>>> r2_score(y_true, y_pred, multioutput=[0.3, 0.7])
0.925
>>> y_true = [-2, -2, -2]
>>> y_pred = [-2, -2, -2]
>>> r2_score(y_true, y_pred)
1.0
>>> r2_score(y_true, y_pred, force_finite=False)
nan
>>> y_true = [-2, -2, -2]
>>> y_pred = [-2, -2, -2 + 1e-8]
>>> r2_score(y_true, y_pred)
0.0
>>> r2_score(y_true, y_pred, force_finite=False)
-inf
```

예제

- 희소 신호에서 라쏘와 엘라스틱넷을 평가하기 위한 R² 점수의 사용 예는 [L1-based models for Sparse Signals](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_and_elasticnet.html#sphx-glr-auto-examples-linear-model-plot-lasso-and-elasticnet-py "(sklref에서)")를 참고하세요.

### 3.4.6.2. 평균 절대 오차

[`mean_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_error.html#sklearn.metrics.mean_absolute_error "(sklref에서)") 함수는 절대 오차 손실 또는 \(l1\) 노름 손실의 기댓값에 해당하는 위험 지표인 [평균 절대 오차](https://en.wikipedia.org/wiki/Mean_absolute_error)를 계산합니다.

\(\hat{y}_i\)가 \(i\)번째 샘플의 예측값이고 \(y_i\)가 대응하는 참값이면, \(n_{\text{samples}}\)에 대해 추정한 평균 절대 오차(MAE)는 다음과 같이 정의됩니다.

\[\text{MAE}(y, \hat{y}) = \frac{1}{n_{\text{samples}}} \sum_{i=0}^{n_{\text{samples}}-1} \left| y_i - \hat{y}_i \right|.\]

다음은 [`mean_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_error.html#sklearn.metrics.mean_absolute_error "(sklref에서)") 함수의 간단한 사용 예입니다:

```python
>>> from sklearn.metrics import mean_absolute_error
>>> y_true = [3, -0.5, 2, 7]
>>> y_pred = [2.5, 0.0, 2, 8]
>>> mean_absolute_error(y_true, y_pred)
0.5
>>> y_true = [[0.5, 1], [-1, 1], [7, -6]]
>>> y_pred = [[0, 2], [-1, 2], [8, -5]]
>>> mean_absolute_error(y_true, y_pred)
0.75
>>> mean_absolute_error(y_true, y_pred, multioutput='raw_values')
array([0.5, 1. ])
>>> mean_absolute_error(y_true, y_pred, multioutput=[0.3, 0.7])
0.85
```

### 3.4.6.3. 평균 제곱 오차

[`mean_squared_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_error.html#sklearn.metrics.mean_squared_error "(sklref에서)") 함수는 제곱(이차) 오차 또는 손실의 기댓값에 해당하는 위험 지표인 [평균 제곱 오차](https://en.wikipedia.org/wiki/Mean_squared_error)를 계산합니다.

\(\hat{y}_i\)가 \(i\)번째 샘플의 예측값이고 \(y_i\)가 대응하는 참값이면, \(n_{\text{samples}}\)에 대해 추정한 평균 제곱 오차(MSE)는 다음과 같이 정의됩니다.

\[\text{MSE}(y, \hat{y}) = \frac{1}{n_\text{samples}} \sum_{i=0}^{n_\text{samples} - 1} (y_i - \hat{y}_i)^2.\]

다음은 [`mean_squared_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_error.html#sklearn.metrics.mean_squared_error "(sklref에서)") 함수의 간단한 사용 예입니다:

```python
>>> from sklearn.metrics import mean_squared_error
>>> y_true = [3, -0.5, 2, 7]
>>> y_pred = [2.5, 0.0, 2, 8]
>>> mean_squared_error(y_true, y_pred)
0.375
>>> y_true = [[0.5, 1], [-1, 1], [7, -6]]
>>> y_pred = [[0, 2], [-1, 2], [8, -5]]
>>> mean_squared_error(y_true, y_pred)
0.7083
```

예제

- 그레이디언트 부스팅 회귀를 평가하기 위한 평균 제곱 오차의 사용 예는 [Gradient Boosting regression](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_regression.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-regression-py "(sklref에서)")를 참고하세요.

MSE의 제곱근을 구한 것을 평균 제곱근 오차(RMSE)라고 하며, 이는 타깃 변수와 같은 단위의 척도를 제공하는 또 다른 일반적인 지표입니다. RMSE는 [`root_mean_squared_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.root_mean_squared_error.html#sklearn.metrics.root_mean_squared_error "(sklref에서)") 함수로 사용할 수 있습니다.

### 3.4.6.4. 평균 제곱 로그 오차

[`mean_squared_log_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_log_error.html#sklearn.metrics.mean_squared_log_error "(sklref에서)") 함수는 제곱 로그(이차) 오차 또는 손실의 기댓값에 해당하는 위험 지표를 계산합니다.

\(\hat{y}_i\)가 \(i\)번째 샘플의 예측값이고 \(y_i\)가 대응하는 참값이면, \(n_{\text{samples}}\)에 대해 추정한 평균 제곱 로그 오차(MSLE)는 다음과 같이 정의됩니다.

\[\text{MSLE}(y, \hat{y}) = \frac{1}{n_\text{samples}} \sum_{i=0}^{n_\text{samples} - 1} (\log_e (1 + y_i) - \log_e (1 + \hat{y}_i) )^2.\]

여기서 \(\log_e (x)\)는 \(x\)의 자연로그를 의미합니다. 이 지표는 인구수, 여러 해에 걸친 상품의 평균 판매량 등 타깃이 지수적으로 증가할 때 사용하는 것이 가장 좋습니다. 이 지표는 과대 예측된 추정값보다 과소 예측된 추정값에 더 큰 페널티를 준다는 점에 유의하세요.

다음은 [`mean_squared_log_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_log_error.html#sklearn.metrics.mean_squared_log_error "(sklref에서)") 함수의 간단한 사용 예입니다:

```python
>>> from sklearn.metrics import mean_squared_log_error
>>> y_true = [3, 5, 2.5, 7]
>>> y_pred = [2.5, 5, 4, 8]
>>> mean_squared_log_error(y_true, y_pred)
0.0397
>>> y_true = [[0.5, 1], [1, 2], [7, 6]]
>>> y_pred = [[0.5, 2], [1, 2.5], [8, 8]]
>>> mean_squared_log_error(y_true, y_pred)
0.044
```

평균 제곱근 로그 오차(RMSLE)는 [`root_mean_squared_log_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.root_mean_squared_log_error.html#sklearn.metrics.root_mean_squared_log_error "(sklref에서)") 함수로 사용할 수 있습니다.

### 3.4.6.5. 평균 절대 백분율 오차

평균 절대 백분율 편차(MAPD)라고도 하는 [`mean_absolute_percentage_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_percentage_error.html#sklearn.metrics.mean_absolute_percentage_error "(sklref에서)")(MAPE)는 회귀 문제의 평가 지표입니다. 이 지표의 기본 발상은 상대 오차에 민감하게 하는 것입니다. 예를 들어 타깃 변수의 전역 스케일링으로는 바뀌지 않습니다.

\(\hat{y}_i\)가 \(i\)번째 샘플의 예측값이고 \(y_i\)가 대응하는 참값이면, \(n_{\text{samples}}\)에 대해 추정한 평균 절대 백분율 오차(MAPE)는 다음과 같이 정의됩니다.

\[\text{MAPE}(y, \hat{y}) = \frac{1}{n_{\text{samples}}} \sum_{i=0}^{n_{\text{samples}}-1} \frac{{}\left| y_i - \hat{y}_i \right|}{\max(\epsilon, \left| y_i \right|)}\]

여기서 \(\epsilon\)은 y가 0일 때 결과가 정의되지 않는 것을 피하기 위한, 임의로 작지만 엄격하게 양수인 숫자입니다.

[`mean_absolute_percentage_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_percentage_error.html#sklearn.metrics.mean_absolute_percentage_error "(sklref에서)") 함수는 다중 출력을 지원합니다.

다음은 [`mean_absolute_percentage_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_percentage_error.html#sklearn.metrics.mean_absolute_percentage_error "(sklref에서)") 함수의 간단한 사용 예입니다:

```python
>>> from sklearn.metrics import mean_absolute_percentage_error
>>> y_true = [1, 10, 1e6]
>>> y_pred = [0.9, 15, 1.2e6]
>>> mean_absolute_percentage_error(y_true, y_pred)
0.2666
```

위 예에서 `mean_absolute_error`를 사용했다면 크기가 작은 값은 무시되고 크기가 가장 큰 값의 예측 오차만 반영되었을 것입니다. MAPE는 실제 출력에 대한 상대 백분율 오차를 계산하므로 이 문제가 해결됩니다.

참고

여기의 MAPE 공식은 일반적인 “백분율” 정의를 나타내지 않습니다. [0, 100] 범위의 백분율을 100으로 나누어 [0, 1] 범위의 상댓값으로 변환합니다. 따라서 200%의 오차는 상대 오차 2에 해당합니다. 이는 값의 범위를 `accuracy_score` 같은 scikit-learn의 다른 오차 지표와 더 일관되게 하기 위해서입니다.

위키백과 공식에 따른 평균 절대 백분율 오차를 얻으려면 여기서 계산한 `mean_absolute_percentage_error`에 100을 곱하세요.

참고 문헌

- [Wikipedia의 Mean Absolute Percentage Error 항목](https://en.wikipedia.org/wiki/Mean_absolute_percentage_error)

### 3.4.6.6. 중앙값 절대 오차

[`median_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.median_absolute_error.html#sklearn.metrics.median_absolute_error "(sklref에서)")는 이상치에 강건하므로 특히 흥미롭습니다. 손실은 타깃과 예측 사이의 모든 절대 차이의 중앙값을 구해 계산합니다.

\(\hat{y}_i\)가 \(i\)번째 샘플의 예측값이고 \(y_i\)가 대응하는 참값이면, \(n_{\text{samples}}\)에 대해 추정한 중앙값 절대 오차(MedAE)는 다음과 같이 정의됩니다.

\[\text{MedAE}(y, \hat{y}) = \text{median}(\mid y_1 - \hat{y}_1 \mid, \ldots, \mid y_n - \hat{y}_n \mid).\]

[`median_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.median_absolute_error.html#sklearn.metrics.median_absolute_error "(sklref에서)")는 다중 출력을 지원하지 않습니다.

다음은 [`median_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.median_absolute_error.html#sklearn.metrics.median_absolute_error "(sklref에서)") 함수의 간단한 사용 예입니다:

```python
>>> from sklearn.metrics import median_absolute_error
>>> y_true = [3, -0.5, 2, 7]
>>> y_pred = [2.5, 0.0, 2, 8]
>>> median_absolute_error(y_true, y_pred)
0.5
```

### 3.4.6.7. 최대 오차

[`max_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.max_error.html#sklearn.metrics.max_error "(sklref에서)") 함수는 예측값과 참값 사이의 최악의 오차를 포착하는 지표인 최대 [잔차](https://en.wikipedia.org/wiki/Errors_and_residuals)를 계산합니다. 완벽하게 적합된 단일 출력 회귀 모델에서는 훈련 세트의 `max_error`가 `0`이 됩니다. 실제 세계에서 이런 일이 일어날 가능성은 매우 낮지만, 이 지표는 모델이 적합되었을 때의 오차 정도를 보여 줍니다.

\(\hat{y}_i\)가 \(i\)번째 샘플의 예측값이고 \(y_i\)가 대응하는 참값이면, 최대 오차는 다음과 같이 정의됩니다.

\[\text{Max Error}(y, \hat{y}) = \max(| y_i - \hat{y}_i |)\]

다음은 [`max_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.max_error.html#sklearn.metrics.max_error "(sklref에서)") 함수의 간단한 사용 예입니다:

```python
>>> from sklearn.metrics import max_error
>>> y_true = [3, 2, 7, 1]
>>> y_pred = [9, 2, 7, 1]
>>> max_error(y_true, y_pred)
6.0
```

[`max_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.max_error.html#sklearn.metrics.max_error "(sklref에서)")는 다중 출력을 지원하지 않습니다.

### 3.4.6.8. 설명된 분산 점수

[`explained_variance_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.explained_variance_score.html#sklearn.metrics.explained_variance_score "(sklref에서)")는 [설명된 분산 회귀 점수](https://en.wikipedia.org/wiki/Explained_variation)를 계산합니다.

\(\hat{y}\)가 추정된 타깃 출력, \(y\)가 대응하는 (올바른) 타깃 출력, \(Var\)가 표준 편차의 제곱인 [분산](https://en.wikipedia.org/wiki/Variance)이면, 설명된 분산은 다음과 같이 추정됩니다.

\[explained\_{}variance(y, \hat{y}) = 1 - \frac{Var\{ y - \hat{y}\}}{Var\{y\}}\]

가능한 가장 좋은 점수는 1.0이며 값이 낮을수록 나쁩니다.

[R² 점수, 결정 계수](#r2-score) 링크

설명된 분산 점수와 [R² 점수, 결정 계수](#r2-score)의 차이는 설명된 분산 점수가 예측의 체계적인 오프셋을 고려하지 않는다는 것입니다. 이런 이유로 일반적으로 [R² 점수, 결정 계수](#r2-score)를 선호해야 합니다.

참 타깃이 상수인 특수한 경우 설명된 분산 점수는 유한하지 않습니다. `NaN`(완벽한 예측)이거나 `-Inf`(불완전한 예측)입니다. 이런 유한하지 않은 점수는 그리드 검색 교차 검증 같은 모델 최적화가 올바르게 수행되지 못하게 할 수 있습니다. 이런 이유로 [`explained_variance_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.explained_variance_score.html#sklearn.metrics.explained_variance_score "(sklref에서)")의 기본 동작은 이를 1.0(완벽한 예측)이나 0.0(불완전한 예측)으로 바꾸는 것입니다. `force_finite` 매개변수를 `False`로 설정하면 이런 수정을 막고 원래의 설명된 분산 점수로 되돌릴 수 있습니다.

다음은 [`explained_variance_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.explained_variance_score.html#sklearn.metrics.explained_variance_score "(sklref에서)") 함수의 간단한 사용 예입니다:

```python
>>> from sklearn.metrics import explained_variance_score
>>> y_true = [3, -0.5, 2, 7]
>>> y_pred = [2.5, 0.0, 2, 8]
>>> explained_variance_score(y_true, y_pred)
0.957
>>> y_true = [[0.5, 1], [-1, 1], [7, -6]]
>>> y_pred = [[0, 2], [-1, 2], [8, -5]]
>>> explained_variance_score(y_true, y_pred, multioutput='raw_values')
array([0.967, 1.        ])
>>> explained_variance_score(y_true, y_pred, multioutput=[0.3, 0.7])
0.990
>>> y_true = [-2, -2, -2]
>>> y_pred = [-2, -2, -2]
>>> explained_variance_score(y_true, y_pred)
1.0
>>> explained_variance_score(y_true, y_pred, force_finite=False)
nan
>>> y_true = [-2, -2, -2]
>>> y_pred = [-2, -2, -2 + 1e-8]
>>> explained_variance_score(y_true, y_pred)
0.0
>>> explained_variance_score(y_true, y_pred, force_finite=False)
-inf
```

### 3.4.6.9. 평균 푸아송, 감마, Tweedie 이탈도

[`mean_tweedie_deviance`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_tweedie_deviance.html#sklearn.metrics.mean_tweedie_deviance "(sklref에서)") 함수는 `power` 매개변수(\(p\))를 사용해 [평균 Tweedie 이탈도 오차](https://en.wikipedia.org/wiki/Tweedie_distribution#The_Tweedie_deviance)를 계산합니다. 이는 회귀 타깃의 예측된 기댓값을 이끌어 내는 지표입니다.

다음과 같은 특수한 경우가 있습니다.

- `power=0`이면 [`mean_squared_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_error.html#sklearn.metrics.mean_squared_error "(sklref에서)")와 같습니다.
- `power=1`이면 [`mean_poisson_deviance`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_poisson_deviance.html#sklearn.metrics.mean_poisson_deviance "(sklref에서)")와 같습니다.
- `power=2`이면 [`mean_gamma_deviance`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_gamma_deviance.html#sklearn.metrics.mean_gamma_deviance "(sklref에서)")와 같습니다.

\(\hat{y}_i\)가 \(i\)번째 샘플의 예측값이고 \(y_i\)가 대응하는 참값이면, \(n_{\text{samples}}\)에 대해 추정한 거듭제곱 \(p\)의 평균 Tweedie 이탈도 오차(D)는 다음과 같이 정의됩니다.

\[\begin{split}\text{D}(y, \hat{y}) = \frac{1}{n_\text{samples}}
\sum_{i=0}^{n_\text{samples} - 1}
\begin{cases}
(y_i-\hat{y}_i)^2, & \text{for }p=0\text{ (Normal)}\\
2(y_i \log(y_i/\hat{y}_i) + \hat{y}_i - y_i), & \text{for }p=1\text{ (Poisson)}\\
2(\log(\hat{y}_i/y_i) + y_i/\hat{y}_i - 1), & \text{for }p=2\text{ (Gamma)}\\
2\left(\frac{\max(y_i,0)^{2-p}}{(1-p)(2-p)}-
\frac{y_i\,\hat{y}_i^{1-p}}{1-p}+\frac{\hat{y}_i^{2-p}}{2-p}\right),
& \text{otherwise}
\end{cases}\end{split}\]

Tweedie 이탈도는 차수가 `2-power`인 동차 함수입니다. 따라서 `power=2`인 감마 분포에서는 `y_true`와 `y_pred`를 동시에 스케일링해도 이탈도에 영향이 없습니다. 푸아송 분포(`power=1`)에서 이탈도는 선형으로 스케일링되고, 정규 분포(`power=0`)에서는 이차로 스케일링됩니다. 일반적으로 `power`가 높을수록 참 타깃과 예측된 타깃 사이의 극단적인 편차에 부여되는 가중치가 작아집니다.

예를 들어 대응하는 참값보다 둘 다 50% 더 큰 두 예측 1.5와 150을 비교해 봅시다.

평균 제곱 오차(`power=0`)는 두 번째 점의 예측 차이에 매우 민감합니다.

```python
>>> from sklearn.metrics import mean_tweedie_deviance
>>> mean_tweedie_deviance([1.0], [1.5], power=0)
0.25
>>> mean_tweedie_deviance([100.], [150.], power=0)
2500.0
```

`power`를 1로 늘리면,

```python
>>> mean_tweedie_deviance([1.0], [1.5], power=1)
0.189
>>> mean_tweedie_deviance([100.], [150.], power=1)
18.9
```

오차의 차이가 줄어듭니다. 마지막으로 `power=2`로 설정하면:

```python
>>> mean_tweedie_deviance([1.0], [1.5], power=2)
0.144
>>> mean_tweedie_deviance([100.], [150.], power=2)
0.144
```

같은 오차를 얻습니다. 따라서 `power=2`일 때 이탈도는 상대 오차에만 민감합니다.

### 3.4.6.10. 핀볼 손실

[`mean_pinball_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_pinball_loss.html#sklearn.metrics.mean_pinball_loss "(sklref에서)") 함수는 [분위수 회귀](https://en.wikipedia.org/wiki/Quantile_regression) 모델의 예측 성능을 평가하는 데 사용됩니다.

\[\text{pinball}(y, \hat{y}) = \frac{1}{n_{\text{samples}}} \sum_{i=0}^{n_{\text{samples}}-1} \alpha \max(y_i - \hat{y}_i, 0) + (1 - \alpha) \max(\hat{y}_i - y_i, 0)\]

분위수 매개변수 `alpha`가 0.5로 설정되면 핀볼 손실의 값은 [`mean_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_error.html#sklearn.metrics.mean_absolute_error "(sklref에서)")의 절반과 같습니다.

다음은 [`mean_pinball_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_pinball_loss.html#sklearn.metrics.mean_pinball_loss "(sklref에서)") 함수의 간단한 사용 예입니다:

```python
>>> from sklearn.metrics import mean_pinball_loss
>>> y_true = [1, 2, 3]
>>> mean_pinball_loss(y_true, [0, 2, 3], alpha=0.1)
0.033
>>> mean_pinball_loss(y_true, [1, 2, 4], alpha=0.1)
0.3
>>> mean_pinball_loss(y_true, [0, 2, 3], alpha=0.9)
0.3
>>> mean_pinball_loss(y_true, [1, 2, 4], alpha=0.9)
0.033
>>> mean_pinball_loss(y_true, y_true, alpha=0.1)
0.0
>>> mean_pinball_loss(y_true, y_true, alpha=0.9)
0.0
```

특정한 `alpha`를 선택해 스코어러 객체를 만들 수 있습니다:

```python
>>> from sklearn.metrics import make_scorer
>>> mean_pinball_loss_95p = make_scorer(mean_pinball_loss, alpha=0.95)
```

이런 스코어러는 교차 검증으로 분위수 회귀기의 일반화 성능을 평가하는 데 사용할 수 있습니다.

```python
>>> from sklearn.datasets import make_regression
>>> from sklearn.model_selection import cross_val_score
>>> from sklearn.ensemble import GradientBoostingRegressor
>>>
>>> X, y = make_regression(n_samples=100, random_state=0)
>>> estimator = GradientBoostingRegressor(
...     loss="quantile",
...     alpha=0.95,
...     random_state=0,
... )
>>> cross_val_score(estimator, X, y, cv=5, scoring=mean_pinball_loss_95p)
array([14.3,  9.8, 23.9,  9.4, 10.8])
```

하이퍼파라미터 튜닝을 위한 스코어러 객체도 만들 수 있습니다. 아래에 링크된 예제에서 설명하는 것처럼, 클수록 더 좋다는 의미가 되도록 손실의 부호를 바꿔야 합니다.

예제

- 비대칭 잡음과 이상치가 있는 데이터에서 분위수 회귀 모델의 하이퍼파라미터를 평가하고 튜닝하는 데 핀볼 손실을 사용하는 예는 [Prediction Intervals for Gradient Boosting Regression](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_quantile.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-quantile-py "(sklref에서)")를 참고하세요.

### 3.4.6.11. D² 점수

D² 점수는 설명된 이탈도의 비율을 계산합니다. 이는 R²의 일반화로, 제곱 오차를 일반화해 선택한 이탈도 \(\text{dev}(y, \hat{y})\)(예: Tweedie, 핀볼 또는 평균 절대 오차)로 바꾼 것입니다. D²는 *기량 점수(skill score)*의 한 형태입니다. 다음과 같이 계산합니다.

\[D^2(y, \hat{y}) = 1 - \frac{\text{dev}(y, \hat{y})}{\text{dev}(y, y_{\text{null}})} \,.\]

여기서 \(y_{\text{null}}\)은 절편만 있는 모델의 최적 예측입니다(예: Tweedie 경우 `y_true`의 평균, 절대 오차의 경우 중앙값, 핀볼 손실의 경우 alpha 분위수).

R²처럼 가능한 가장 좋은 점수는 1.0이며 음수일 수 있습니다(모델이 얼마든지 더 나쁠 수 있기 때문입니다). 입력 특성을 무시하고 항상 \(y_{\text{null}}\)을 예측하는 상수 모델의 D² 점수는 0.0입니다.

D² Tweedie 점수

[`d2_tweedie_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_tweedie_score.html#sklearn.metrics.d2_tweedie_score "(sklref에서)") 함수는 \(\text{dev}(y, \hat{y})\)가 Tweedie 이탈도인 D²의 특수한 경우를 구현합니다. [평균 푸아송, 감마, Tweedie 이탈도](#mean-tweedie-deviance)를 참고하세요. 이는 D² Tweedie라고도 하며 McFadden의 가능도비 지수와 관련이 있습니다.

`power` 인수는 [`mean_tweedie_deviance`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_tweedie_deviance.html#sklearn.metrics.mean_tweedie_deviance "(sklref에서)")에서와 같이 Tweedie 거듭제곱을 정의합니다. `power=0`이면 [`d2_tweedie_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_tweedie_score.html#sklearn.metrics.d2_tweedie_score "(sklref에서)")는 (단일 타깃에 대해) [`r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)")와 같다는 점에 유의하세요.

특정한 `power`를 선택한 스코어러 객체는 다음과 같이 만들 수 있습니다:

```python
>>> from sklearn.metrics import d2_tweedie_score, make_scorer
>>> d2_tweedie_score_15 = make_scorer(d2_tweedie_score, power=1.5)
```

D² 핀볼 점수

[`d2_pinball_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_pinball_score.html#sklearn.metrics.d2_pinball_score "(sklref에서)") 함수는 핀볼 손실을 사용하는 D²의 특수한 경우를 구현합니다. [핀볼 손실](#pinball-loss)을 참고하세요. 즉 다음과 같습니다.

\[\text{dev}(y, \hat{y}) = \text{pinball}(y, \hat{y}).\]

`alpha` 인수는 [`mean_pinball_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_pinball_loss.html#sklearn.metrics.mean_pinball_loss "(sklref에서)")([핀볼 손실](#pinball-loss))에서와 같이 핀볼 손실의 기울기를 정의합니다. 핀볼 손실과 D²가 최적이 되는 분위수 수준 `alpha`를 결정합니다. `alpha=0.5`(기본값)이면 [`d2_pinball_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_pinball_score.html#sklearn.metrics.d2_pinball_score "(sklref에서)")는 [`d2_absolute_error_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_absolute_error_score.html#sklearn.metrics.d2_absolute_error_score "(sklref에서)")와 같다는 점에 유의하세요.

특정한 `alpha`를 선택한 스코어러 객체는 다음과 같이 만들 수 있습니다:

```python
>>> from sklearn.metrics import d2_pinball_score, make_scorer
>>> d2_pinball_score_08 = make_scorer(d2_pinball_score, alpha=0.8)
```

D² 절대 오차 점수

[`d2_absolute_error_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_absolute_error_score.html#sklearn.metrics.d2_absolute_error_score "(sklref에서)") 함수는 [평균 절대 오차](#mean-absolute-error)의 특수한 경우를 구현합니다.

\[\text{dev}(y, \hat{y}) = \text{MAE}(y, \hat{y}).\]

다음은 [`d2_absolute_error_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_absolute_error_score.html#sklearn.metrics.d2_absolute_error_score "(sklref에서)") 함수의 사용 예입니다:

```python
>>> from sklearn.metrics import d2_absolute_error_score
>>> y_true = [3, -0.5, 2, 7]
>>> y_pred = [2.5, 0.0, 2, 8]
>>> d2_absolute_error_score(y_true, y_pred)
0.764
>>> y_true = [1, 2, 3]
>>> y_pred = [1, 2, 3]
>>> d2_absolute_error_score(y_true, y_pred)
1.0
>>> y_true = [1, 2, 3]
>>> y_pred = [2, 2, 2]
>>> d2_absolute_error_score(y_true, y_pred)
0.0
```

### 3.4.6.12. 회귀 모델의 시각적 평가

회귀 모델의 품질을 평가하는 방법 중 하나로 scikit-learn은 [`PredictionErrorDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.PredictionErrorDisplay.html#sklearn.metrics.PredictionErrorDisplay "(sklref에서)") 클래스를 제공합니다. 이 클래스를 사용하면 모델의 예측 오차를 두 가지 방식으로 시각적으로 검사할 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_cv_predict_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_cv_predict_001.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cv_predict.html)

왼쪽 그래프는 실젯값과 예측값의 관계를 보여 줍니다. `y`의 (조건부) 기댓값을 예측하려는 잡음 없는 회귀 작업에서, 완벽한 회귀 모델은 예측값이 실젯값과 같은 대각선 위에 데이터 포인트를 표시합니다. 이 최적의 선에서 멀어질수록 모델의 오차가 커집니다. 줄일 수 없는 잡음이 있는 더 현실적인 설정, 즉 `y`의 모든 변동을 `X`의 특성으로 설명할 수 없는 경우 가장 좋은 모델은 대각선 주위에 조밀하게 배열된 점의 구름을 만듭니다.

위 내용은 예측값이 `X`가 주어졌을 때 `y`의 기댓값인 경우에만 성립한다는 점에 유의하세요. 이는 보통 평균 제곱 오차 목적 함수를 최소화하는 회귀 모델, 더 일반적으로는 “power” 매개변수의 어떤 값에 대해서든 [평균 Tweedie 이탈도](#mean-tweedie-deviance)를 최소화하는 회귀 모델에 해당합니다.

[`QuantileRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.QuantileRegressor.html#sklearn.linear_model.QuantileRegressor "(sklref에서)")나 [핀볼 손실](#pinball-loss)을 최소화하는 다른 모델처럼 `X`가 주어졌을 때 `y`의 분위수를 예측하는 추정기의 예측을 그래프로 그리면, 추정된 분위수 수준에 따라 점의 일부가 대각선 위나 아래에 있을 것으로 예상됩니다.

전체적으로 이 그래프는 직관적으로 읽을 수 있지만, 더 좋은 모델을 얻기 위해 무엇을 해야 하는지는 별로 알려 주지 않습니다.

오른쪽 그래프는 예측값에 대한 잔차(즉 실젯값과 예측값의 차이)를 보여 줍니다.

이 그래프를 사용하면 잔차가 [등분산 분포를 따르는지 이분산 분포를 따르는지](https://en.wikipedia.org/wiki/Homoscedasticity_and_heteroscedasticity) 더 쉽게 시각화할 수 있습니다.

특히 `y|X`의 참 분포가 푸아송 분포나 감마 분포이면, 최적 모델의 잔차 분산은 `E[y|X]`의 예측값에 따라 증가할 것으로 예상됩니다(푸아송이면 선형으로, 감마이면 이차로).

선형 최소 제곱 회귀 모델을 학습시킬 때([`LinearRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html#sklearn.linear_model.LinearRegression "(sklref에서)")과 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)") 참고) 이 그래프를 사용해 일부 [모델 가정](https://en.wikipedia.org/wiki/Ordinary_least_squares#Assumptions)이 충족되는지 확인할 수 있습니다. 특히 잔차는 상관이 없어야 하고, 기댓값은 0이어야 하며, 분산은 일정해야(등분산성) 합니다.

그렇지 않으면, 특히 잔차 그래프에 바나나 모양의 구조가 나타나면 모델이 잘못 지정되었을 가능성이 크며, 비선형 특성 공학이나 비선형 회귀 모델로 바꾸는 것이 유용할 수 있다는 힌트입니다.

이 표시 도구를 활용하는 모델 평가는 아래 예제를 참고하세요.

예제

- 학습하기 전에 타깃을 변환해 얻은 회귀 모델의 예측 품질 향상을 시각화하는 데 [`PredictionErrorDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.PredictionErrorDisplay.html#sklearn.metrics.PredictionErrorDisplay "(sklref에서)")를 사용하는 방법의 예는 [Effect of transforming the targets in regression model](https://scikit-learn.org/stable/auto_examples/compose/plot_transformed_target.html#sphx-glr-auto-examples-compose-plot-transformed-target-py "(sklref에서)")를 참고하세요.

## 3.4.7. 군집화 지표

[`sklearn.metrics`](https://scikit-learn.org/stable/api/sklearn.metrics.html#module-sklearn.metrics "(sklref에서)") 모듈은 군집화 성능을 측정하는 여러 손실, 점수, 유틸리티 함수를 구현합니다. 자세한 내용은 인스턴스 군집화의 경우 [군집화 성능 평가](clustering.md#clustering-evaluation) 절을, 이중 군집화의 경우 [이중 군집화 평가](biclustering.md#biclustering-evaluation)를 참고하세요.

## 3.4.8. 더미 추정기

지도 학습을 할 때 간단한 타당성 검사는 추정기를 간단한 경험 규칙과 비교하는 것입니다. [`DummyClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyClassifier.html#sklearn.dummy.DummyClassifier "(sklref에서)")는 분류를 위한 이런 간단한 전략을 여러 개 구현합니다.

- `stratified`는 훈련 세트의 클래스 분포를 따르는 무작위 예측을 생성합니다.
- `most_frequent`는 항상 훈련 세트에서 가장 빈번한 레이블을 예측합니다.
- `prior`는 (`most_frequent`처럼) 항상 클래스 사전 확률을 최대화하는 클래스를 예측하며, `predict_proba`는 클래스 사전 확률을 반환합니다.
- `uniform`은 균등 무작위로 예측을 생성합니다.
- **`constant`는 항상 사용자가 제공한 상수 레이블을 예측합니다.**
    이 방법의 주요 동기는 양성 클래스가 소수일 때의 F1 채점입니다.

이 모든 전략에서 `predict` 메서드는 입력 데이터를 완전히 무시한다는 점에 유의하세요!

[`DummyClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyClassifier.html#sklearn.dummy.DummyClassifier "(sklref에서)")를 설명하기 위해 먼저 불균형한 데이터셋을 만들어 봅시다:

```python
>>> from sklearn.datasets import load_iris
>>> from sklearn.model_selection import train_test_split
>>> X, y = load_iris(return_X_y=True)
>>> y[y != 1] = -1
>>> X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)
```

다음으로 `SVC`와 `most_frequent`의 정확도를 비교해 봅시다:

```python
>>> from sklearn.dummy import DummyClassifier
>>> from sklearn.svm import SVC
>>> clf = SVC(kernel='linear', C=1).fit(X_train, y_train)
>>> clf.score(X_test, y_test)
0.63
>>> clf = DummyClassifier(strategy='most_frequent', random_state=0)
>>> clf.fit(X_train, y_train)
DummyClassifier(random_state=0, strategy='most_frequent')
>>> clf.score(X_test, y_test)
0.579
```

`SVC`가 더미 분류기보다 별로 낫지 않다는 것을 알 수 있습니다. 이제 커널을 바꿔 봅시다:

```python
>>> clf = SVC(kernel='rbf', C=1).fit(X_train, y_train)
>>> clf.score(X_test, y_test)
0.94
```

정확도가 거의 100%까지 높아진 것을 볼 수 있습니다. CPU 비용이 너무 크지 않다면 정확도를 더 잘 추정하기 위해 교차 검증 전략을 권장합니다. 자세한 내용은 [교차 검증: 추정기 성능 평가하기](cross_validation.md#cross-validation) 절을 참고하세요. 또한 매개변수 공간에서 최적화하려면 적절한 방법론을 사용하는 것이 매우 좋습니다. 자세한 내용은 [추정기의 하이퍼파라미터 튜닝하기](grid_search.md#grid-search) 절을 참고하세요.

더 일반적으로, 분류기의 정확도가 무작위에 너무 가까우면 무언가 잘못되었을 가능성이 큽니다. 특성이 도움이 되지 않거나, 하이퍼파라미터가 올바르게 튜닝되지 않았거나, 분류기가 클래스 불균형의 영향을 받는 것 등이 그 예입니다.

[`DummyRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyRegressor.html#sklearn.dummy.DummyRegressor "(sklref에서)")도 회귀를 위한 간단한 경험 규칙 네 가지를 구현합니다.

- `mean`은 항상 훈련 타깃의 평균을 예측합니다.
- `median`은 항상 훈련 타깃의 중앙값을 예측합니다.
- `quantile`은 항상 사용자가 제공한 훈련 타깃의 분위수를 예측합니다.
- `constant`는 항상 사용자가 제공한 상숫값을 예측합니다.

이 모든 전략에서 `predict` 메서드는 입력 데이터를 완전히 무시합니다.
