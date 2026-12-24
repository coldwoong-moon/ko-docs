<!-- 원문: https://scikit-learn.org/stable/modules/outlier_detection.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 2.7. 새로운 것(novelty) 탐지와 이상치 탐지

많은 애플리케이션에서는 새로운 관측값이 기존 관측값과 같은 분포에 속하는지(*정상치*인지), 아니면 다른 것으로 간주해야 하는지(*이상치*인지) 판단할 수 있어야 합니다. 이 능력은 실제 데이터셋을 정제하는 데 자주 사용됩니다. 두 가지를 중요하게 구분해야 합니다.

**이상치 탐지:**
  훈련 데이터에 다른 관측값에서 멀리 떨어진 관측값으로 정의되는 이상치가 들어 있습니다. 따라서 이상치 탐지 추정기는 벗어난 관측값을 무시하고 훈련 데이터가 가장 집중된 영역을 적합시키려고 합니다.

**새로운 것(novelty) 탐지:**
  훈련 데이터가 이상치로 오염되어 있지 않으며, **새로운** 관측값이 이상치인지 탐지하는 데 관심이 있습니다. 이 맥락에서는 이상치를 새로운 것(novelty)이라고도 합니다.

이상치 탐지와 새로운 것 탐지는 모두 비정상적이거나 특이한 관측값을 탐지하는 데 관심이 있는 이상 탐지(anomaly detection)에 사용됩니다. 이때 이상치 탐지는 비지도 이상 탐지라고도 하고, 새로운 것 탐지는 준지도 이상 탐지라고도 합니다. 이상치 탐지의 맥락에서는 이상치/이상이 밀집된 클러스터를 이룰 수 없습니다. 사용할 수 있는 추정기가 이상치/이상이 저밀도 영역에 있다고 가정하기 때문입니다. 반대로 새로운 것 탐지의 맥락에서는, 새로운 것/이상이 이 맥락에서 정상으로 간주되는 훈련 데이터의 저밀도 영역에 있기만 하면 밀집된 클러스터를 이룰 수 있습니다.

scikit-learn 프로젝트는 새로운 것 탐지와 이상치 탐지에 모두 사용할 수 있는 머신러닝 도구 모음을 제공합니다. 이 전략은 데이터에서 비지도 방식으로 학습하는 객체로 구현되어 있습니다:

```python
estimator.fit(X_train)
```

그런 다음 `predict` 메서드로 새로운 관측값을 정상치나 이상치로 분류할 수 있습니다:

```python
estimator.predict(X_test)
```

정상치에는 레이블 1이, 이상치에는 레이블 -1이 붙습니다. predict 메서드는 추정기가 계산한 원시 채점 함수에 대한 임곗값을 사용합니다. 이 채점 함수는 `score_samples` 메서드로 접근할 수 있으며, 임곗값은 `contamination` 매개변수로 제어할 수 있습니다.

`decision_function` 메서드도 채점 함수로부터 정의되며, 음숫값은 이상치이고 음수가 아닌 값은 정상치입니다:

```python
estimator.decision_function(X_test)
```

[`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)")는 기본적으로 `predict`, `decision_function`, `score_samples` 메서드를 지원하지 않고 `fit_predict` 메서드만 지원합니다. 이 추정기는 원래 이상치 탐지에 적용하기 위한 것이기 때문입니다. 훈련 샘플의 비정상 점수는 `negative_outlier_factor_` 어트리뷰트로 접근할 수 있습니다.

새로운 것 탐지에 [`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)")를 꼭 사용하려면, 즉 처음 보는 새로운 데이터의 레이블을 예측하거나 비정상 점수를 계산하려면, 추정기를 학습시키기 전에 `novelty` 매개변수를 `True`로 설정해 추정기를 인스턴스화하면 됩니다. 이 경우 `fit_predict`는 사용할 수 없습니다.

경고

**국소 이상치 요인을 사용한 새로운 것(novelty) 탐지**

`novelty`를 `True`로 설정하면 `predict`, `decision_function`, `score_samples`를 훈련 샘플이 아니라 처음 보는 새로운 데이터에만 사용해야 한다는 점에 유의하세요. 훈련 샘플에 사용하면 잘못된 결과가 나옵니다. 즉 `predict`의 결과가 `fit_predict`와 같지 않습니다. 훈련 샘플의 비정상 점수는 항상 `negative_outlier_factor_` 어트리뷰트로 접근할 수 있습니다.

[`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)")의 동작은 다음 표에 정리되어 있습니다.

| 메서드 | 이상치 탐지 | 새로운 것(novelty) 탐지 |
| --- | --- | --- |
| `fit_predict` | 가능 | 사용할 수 없음 |
| `predict` | 사용할 수 없음 | 새로운 데이터에만 사용 |
| `decision_function` | 사용할 수 없음 | 새로운 데이터에만 사용 |
| `score_samples` | `negative_outlier_factor_` 사용 | 새로운 데이터에만 사용 |
| `negative_outlier_factor_` | 가능 | 가능 |

## 2.7.1. 이상치 탐지 방법 개요

scikit-learn의 이상치 탐지 알고리즘 비교. 국소 이상치 요인(LOF)은 이상치 탐지에 사용할 때 새로운 데이터에 적용할 predict 메서드가 없으므로 검은색 결정 경계를 표시하지 않습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_anomaly_comparison_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_anomaly_comparison_001.png.webp)](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_anomaly_comparison.html)

여기서 고려한 데이터셋에서 [`ensemble.IsolationForest`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html#sklearn.ensemble.IsolationForest "(sklref에서)")와 [`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)")는 상당히 좋은 성능을 냅니다. [`svm.OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)")은 이상치에 민감하다고 알려져 있으므로 이상치 탐지에서는 성능이 그다지 좋지 않습니다. 하지만 고차원에서 이상치를 탐지하거나 정상 데이터의 분포에 대해 아무런 가정 없이 이상치를 탐지하는 것은 매우 어려운 일입니다. [`svm.OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)")도 이상치 탐지에 사용할 수 있지만, 이상치를 처리하고 과대적합을 막으려면 하이퍼파라미터 `nu`를 미세 조정해야 합니다. [`linear_model.SGDOneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDOneClassSVM.html#sklearn.linear_model.SGDOneClassSVM "(sklref에서)")은 샘플 수에 대해 선형 복잡도를 갖는 선형 One-Class SVM의 구현을 제공합니다. 여기서는 이 구현을 커널 근사 기법과 함께 사용해, 기본적으로 가우스 커널을 사용하는 [`svm.OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)")과 비슷한 결과를 얻습니다. 마지막으로 [`covariance.EllipticEnvelope`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.EllipticEnvelope.html#sklearn.covariance.EllipticEnvelope "(sklref에서)")는 데이터가 가우스 분포를 따른다고 가정하고 타원을 학습합니다. 여러 추정기에 관한 자세한 내용은 [Comparing anomaly detection algorithms for outlier detection on toy datasets](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_anomaly_comparison.html#sphx-glr-auto-examples-miscellaneous-plot-anomaly-comparison-py "(sklref에서)") 예제와 아래 절들을 참고하세요.

예제

- [`svm.OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)"), [`ensemble.IsolationForest`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html#sklearn.ensemble.IsolationForest "(sklref에서)"), [`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)"), [`covariance.EllipticEnvelope`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.EllipticEnvelope.html#sklearn.covariance.EllipticEnvelope "(sklref에서)")의 비교는 [Comparing anomaly detection algorithms for outlier detection on toy datasets](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_anomaly_comparison.html#sphx-glr-auto-examples-miscellaneous-plot-anomaly-comparison-py "(sklref에서)")를 참고하세요.
- [`metrics.RocCurveDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.RocCurveDisplay.html#sklearn.metrics.RocCurveDisplay "(sklref에서)")의 ROC 곡선을 사용해 이상치 탐지 추정기인 [`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)")와 [`ensemble.IsolationForest`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html#sklearn.ensemble.IsolationForest "(sklref에서)")를 평가하는 방법을 보여 주는 예는 [Evaluation of outlier detection estimators](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_outlier_detection_bench.html#sphx-glr-auto-examples-miscellaneous-plot-outlier-detection-bench-py "(sklref에서)")를 참고하세요.

## 2.7.2. 새로운 것(novelty) 탐지

\(p\)개의 특성으로 기술되는, 같은 분포에서 나온 관측값 \(n\)개의 데이터셋을 생각해 봅시다. 이제 그 데이터셋에 관측값을 하나 더 추가한다고 합시다. 새로운 관측값이 다른 것들과 너무 달라서 정상인지 의심할 만한가요(즉 같은 분포에서 나왔을까요)? 아니면 반대로 다른 것들과 너무 비슷해서 원래 관측값과 구별할 수 없나요? 이것이 새로운 것 탐지 도구와 방법이 다루는 질문입니다.

일반적으로는 \(p\)차원 임베딩 공간에 그린 초기 관측값 분포의 윤곽을 구분 짓는 대략적이고 밀착된 경계를 학습합니다. 이후의 관측값이 경계로 구분된 부분 공간 안에 있으면 초기 관측값과 같은 모집단에서 온 것으로 간주합니다. 그렇지 않고 경계 밖에 있으면, 평가에 대한 주어진 신뢰도로 비정상이라고 말할 수 있습니다.

One-Class SVM은 이런 목적으로 Schölkopf et al.이 도입했으며, [서포트 벡터 머신](svm.md#svm) 모듈의 [`svm.OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)") 객체에 구현되어 있습니다. 경계를 정의하려면 커널과 스칼라 매개변수를 선택해야 합니다. 대역폭 매개변수를 설정하는 정확한 공식이나 알고리즘은 없지만 보통 RBF 커널을 선택합니다. scikit-learn 구현의 기본값도 이것입니다. One-Class SVM의 마진이라고도 하는 `nu` 매개변수는 새롭지만 정상적인 관측값이 경계 밖에서 발견될 확률에 해당합니다.

참고 문헌

- [Estimating the support of a high-dimensional distribution](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/tr-99-87.pdf)
  Schölkopf, Bernhard, et al. Neural computation 13.7 (2001): 1443-1471.

예제

- 어떤 데이터 주위에서 [`svm.OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)") 객체가 학습한 경계를 시각화하려면 [One-class SVM with non-linear kernel (RBF)](https://scikit-learn.org/stable/auto_examples/svm/plot_oneclass.html#sphx-glr-auto-examples-svm-plot-oneclass-py "(sklref에서)")를 참고하세요.
- [Species distribution modeling](https://scikit-learn.org/stable/auto_examples/applications/plot_species_distribution_modeling.html#sphx-glr-auto-examples-applications-plot-species-distribution-modeling-py "(sklref에서)")

[![../../../../scikit-learn/_images/sphx_glr_plot_oneclass_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_oneclass_001.png.webp)](https://scikit-learn.org/stable/auto_examples/svm/plot_oneclass.html)

### 2.7.2.1. One-Class SVM 확장하기

One-Class SVM의 온라인 선형 버전은 [`linear_model.SGDOneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDOneClassSVM.html#sklearn.linear_model.SGDOneClassSVM "(sklref에서)")에 구현되어 있습니다. 이 구현은 샘플 수에 대해 선형으로 확장되며, 커널 근사와 함께 사용하면 복잡도가 샘플 수에 대해 최선의 경우에도 이차인 커널화된 [`svm.OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)")의 해를 근사할 수 있습니다. 자세한 내용은 [온라인 One-Class SVM](sgd.md#sgd-online-one-class-svm) 절을 참고하세요.

예제

- 커널 근사와 결합한 `linear_model.SGDOneClassSVM`으로 커널화된 One-Class SVM을 근사하는 예시는 [One-Class SVM versus One-Class SVM using Stochastic Gradient Descent](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sgdocsvm_vs_ocsvm.html#sphx-glr-auto-examples-linear-model-plot-sgdocsvm-vs-ocsvm-py "(sklref에서)")를 참고하세요.

## 2.7.3. 이상치 탐지

이상치 탐지는 정상적인 관측값의 핵심을 *이상치*라고 하는 일부 오염된 관측값에서 분리하는 것이 목표라는 점에서 새로운 것 탐지와 비슷합니다. 하지만 이상치 탐지의 경우 도구를 훈련하는 데 사용할 수 있는, 정상적인 관측값의 모집단을 나타내는 깨끗한 데이터셋이 없습니다.

### 2.7.3.1. 타원형 덮개 적합시키기

이상치 탐지를 수행하는 일반적인 방법 하나는 정상적인 데이터가 알려진 분포에서 나온다고 가정하는 것입니다(예: 데이터가 가우스 분포를 따름). 일반적으로 이 가정에서 데이터의 “모양”을 정의하려고 하며, 적합된 모양에서 충분히 멀리 떨어진 관측값을 벗어난 관측값으로 정의할 수 있습니다.

scikit-learn은 강건한 공분산 추정을 데이터에 적합시키는 [`covariance.EllipticEnvelope`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.EllipticEnvelope.html#sklearn.covariance.EllipticEnvelope "(sklref에서)") 객체를 제공합니다. 이 객체는 중심 모드 밖의 점을 무시하고 중심 데이터 포인트에 타원을 적합시킵니다.

예를 들어 정상 데이터가 가우스 분포를 따른다고 가정하면, 이 객체는 정상치의 위치와 공분산을 강건한 방식으로(즉 이상치의 영향을 받지 않고) 추정합니다. 이 추정에서 얻은 마할라노비스 거리를 사용해 벗어난 정도의 척도를 도출합니다. 이 전략은 아래에 나와 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_mahalanobis_distances_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_mahalanobis_distances_001.png.webp)](https://scikit-learn.org/stable/auto_examples/covariance/plot_mahalanobis_distances.html)

예제

- 관측값이 벗어난 정도를 평가할 때 위치와 공분산의 표준 추정([`covariance.EmpiricalCovariance`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.EmpiricalCovariance.html#sklearn.covariance.EmpiricalCovariance "(sklref에서)"))과 강건한 추정([`covariance.MinCovDet`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.MinCovDet.html#sklearn.covariance.MinCovDet "(sklref에서)"))을 사용하는 것의 차이를 보여 주는 예시는 [Robust covariance estimation and Mahalanobis distances relevance](https://scikit-learn.org/stable/auto_examples/covariance/plot_mahalanobis_distances.html#sphx-glr-auto-examples-covariance-plot-mahalanobis-distances-py "(sklref에서)")를 참고하세요.
- 실제 데이터셋에서의 강건한 공분산 추정 예는 [Outlier detection on a real data set](https://scikit-learn.org/stable/auto_examples/applications/plot_outlier_detection_wine.html#sphx-glr-auto-examples-applications-plot-outlier-detection-wine-py "(sklref에서)")를 참고하세요.

참고 문헌

- Rousseeuw, P.J., Van Driessen, K. “A fast algorithm for the minimum
  covariance determinant estimator” Technometrics 41(3), 212 (1999)

### 2.7.3.2. 아이솔레이션 포레스트

고차원 데이터셋에서 이상치 탐지를 수행하는 효율적인 방법 하나는 랜덤 포레스트를 사용하는 것입니다. [`ensemble.IsolationForest`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html#sklearn.ensemble.IsolationForest "(sklref에서)")는 특성을 무작위로 선택한 다음, 선택한 특성의 최댓값과 최솟값 사이에서 분할값을 무작위로 선택해 관측값을 ‘고립시킵니다’.

재귀적 분할은 트리 구조로 표현할 수 있으므로, 샘플을 고립시키는 데 필요한 분할의 수는 루트 노드에서 말단 노드까지의 경로 길이와 같습니다.

이런 무작위 트리의 포레스트에 걸쳐 평균한 이 경로 길이가 정상성의 척도이자 결정 함수입니다.

무작위 분할은 이상에 대해 눈에 띄게 더 짧은 경로를 만듭니다. 따라서 무작위 트리의 포레스트가 특정 샘플에 대해 전체적으로 더 짧은 경로 길이를 만들면, 그 샘플은 이상일 가능성이 매우 높습니다.

[`ensemble.IsolationForest`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html#sklearn.ensemble.IsolationForest "(sklref에서)")의 구현은 [`tree.ExtraTreeRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeRegressor.html#sklearn.tree.ExtraTreeRegressor "(sklref에서)")의 앙상블에 기반합니다. Isolation Forest 원 논문에 따라 각 트리의 최대 깊이는 \(\lceil \log_2(n) \rceil\)로 설정되며, 여기서 \(n\)은 트리를 만드는 데 사용한 샘플의 수입니다(자세한 내용은 [[1]](#id4) 참고).

이 알고리즘은 아래에 나와 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_isolation_forest_003.png.webp](../../../scikit-learn/_images/sphx_glr_plot_isolation_forest_003.png.webp)](https://scikit-learn.org/stable/auto_examples/ensemble/plot_isolation_forest.html)

[`ensemble.IsolationForest`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html#sklearn.ensemble.IsolationForest "(sklref에서)")는 이미 학습된 모델에 트리를 더 추가할 수 있게 해 주는 `warm_start=True`를 지원합니다:

```python
>>> from sklearn.ensemble import IsolationForest
>>> import numpy as np
>>> X = np.array([[-1, -1], [-2, -1], [-3, -2], [0, 0], [-20, 50], [3, 5]])
>>> clf = IsolationForest(n_estimators=10, warm_start=True)
>>> clf.fit(X)  # fit 10 trees
>>> clf.set_params(n_estimators=20)  # add 10 more trees
>>> clf.fit(X)  # fit the added trees
```

예제

- IsolationForest의 사용 예시는 [IsolationForest example](https://scikit-learn.org/stable/auto_examples/ensemble/plot_isolation_forest.html#sphx-glr-auto-examples-ensemble-plot-isolation-forest-py "(sklref에서)")를 참고하세요.
- [`ensemble.IsolationForest`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html#sklearn.ensemble.IsolationForest "(sklref에서)")와 [`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)"), (이상치 탐지 방법처럼 작동하도록 조정한) [`svm.OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)"), [`linear_model.SGDOneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDOneClassSVM.html#sklearn.linear_model.SGDOneClassSVM "(sklref에서)"), [`covariance.EllipticEnvelope`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.EllipticEnvelope.html#sklearn.covariance.EllipticEnvelope "(sklref에서)")를 사용한 공분산 기반 이상치 탐지의 비교는 [Comparing anomaly detection algorithms for outlier detection on toy datasets](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_anomaly_comparison.html#sphx-glr-auto-examples-miscellaneous-plot-anomaly-comparison-py "(sklref에서)")를 참고하세요.

참고 문헌

[[1](#id3)]

F. T. Liu, K. M. Ting and Z. -H. Zhou.
[“Isolation forest.”](https://doi.org/10.1109/ICDM.2008.17)
2008 Eighth IEEE International Conference on Data Mining (ICDM),
2008, pp. 413-422.

### 2.7.3.3. 국소 이상치 요인

중간 정도로 차원이 높은 데이터셋에서 이상치 탐지를 수행하는 또 다른 효율적인 방법은 국소 이상치 요인(Local Outlier Factor, LOF) 알고리즘을 사용하는 것입니다.

[`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)")(LOF) 알고리즘은 관측값의 비정상 정도를 반영하는 점수(국소 이상치 요인이라고 함)를 계산합니다. 이는 이웃에 대한 주어진 데이터 포인트의 국소 밀도 편차를 측정합니다. 이웃보다 밀도가 상당히 낮은 샘플을 탐지하는 것이 기본 발상입니다.

실제로 국소 밀도는 k-최근접 이웃에서 얻습니다. 관측값의 LOF 점수는 k-최근접 이웃의 평균 국소 밀도와 자신의 국소 밀도의 비율과 같습니다. 정상 인스턴스의 국소 밀도는 이웃의 국소 밀도와 비슷할 것으로 예상되지만, 비정상 데이터의 국소 밀도는 훨씬 작을 것으로 예상됩니다.

고려하는 이웃의 수 k(매개변수 `n_neighbors`의 별칭)는 보통 1) 다른 객체가 이 클러스터에 대해 국소 이상치가 될 수 있도록 클러스터가 포함해야 하는 최소 객체 수보다 크고, 2) 잠재적으로 국소 이상치가 될 수 있는 가까운 객체의 최대 수보다 작게 선택합니다. 실제로는 이런 정보를 일반적으로 얻을 수 없으며, `n_neighbors=20`으로 설정하면 대체로 잘 작동하는 것으로 보입니다. 이상치의 비율이 높으면(아래 예에서처럼 10 %보다 크면) `n_neighbors`가 더 커야 합니다(아래 예에서는 `n_neighbors=35`).

LOF 알고리즘의 강점은 데이터셋의 국소 성질과 전역 성질을 모두 고려한다는 것입니다. 비정상 샘플의 기저 밀도가 서로 다른 데이터셋에서도 좋은 성능을 낼 수 있습니다. 문제는 샘플이 얼마나 고립되어 있는지가 아니라 주변 이웃에 비해 얼마나 고립되어 있는지입니다.

이상치 탐지에 LOF를 적용할 때는 `predict`, `decision_function`, `score_samples` 메서드가 없고 `fit_predict` 메서드만 있습니다. 훈련 샘플의 비정상 점수는 `negative_outlier_factor_` 어트리뷰트로 접근할 수 있습니다. 새로운 것 탐지에 LOF를 적용할 때, 즉 `novelty` 매개변수를 `True`로 설정할 때는 `predict`, `decision_function`, `score_samples`를 처음 보는 새로운 데이터에 사용할 수 있지만, `predict`의 결과가 `fit_predict`의 결과와 다를 수 있습니다. [국소 이상치 요인을 사용한 새로운 것(novelty) 탐지](#novelty-with-lof)를 참고하세요.

`contamination` 매개변수를 설정하면 임곗값(`offset_`이라고 함)은 훈련 데이터에 대한 `negative_outlier_factor_` 점수의 해당 백분위수로 결정됩니다. 점수가 이 임곗값보다 작은 샘플은 이상치로 분류됩니다.

이 전략은 아래에 나와 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_lof_outlier_detection_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lof_outlier_detection_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_lof_outlier_detection.html)

예제

- [`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)")의 사용 예시는 [Outlier detection with Local Outlier Factor (LOF)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_lof_outlier_detection.html#sphx-glr-auto-examples-neighbors-plot-lof-outlier-detection-py "(sklref에서)")를 참고하세요.
- 다른 이상 탐지 방법과의 비교는 [Comparing anomaly detection algorithms for outlier detection on toy datasets](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_anomaly_comparison.html#sphx-glr-auto-examples-miscellaneous-plot-anomaly-comparison-py "(sklref에서)")를 참고하세요.

참고 문헌

- Breunig, Kriegel, Ng, and Sander (2000)
  [LOF: identifying density-based local outliers.](https://www.dbs.ifi.lmu.de/Publikationen/Papers/LOF.pdf)
  Proc. ACM SIGMOD

## 2.7.4. 국소 이상치 요인을 사용한 새로운 것(novelty) 탐지

새로운 것 탐지에 [`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)")를 사용하려면, 즉 처음 보는 새로운 데이터의 레이블을 예측하거나 비정상 점수를 계산하려면, 추정기를 학습시키기 전에 `novelty` 매개변수를 `True`로 설정해 추정기를 인스턴스화해야 합니다:

```python
lof = LocalOutlierFactor(novelty=True)
lof.fit(X_train)
```

이 경우 불일치를 피하기 위해 `fit_predict`는 사용할 수 없습니다.

경고

**국소 이상치 요인을 사용한 새로운 것(novelty) 탐지**

`novelty`를 `True`로 설정하면 `predict`, `decision_function`, `score_samples`를 훈련 샘플이 아니라 처음 보는 새로운 데이터에만 사용해야 한다는 점에 유의하세요. 훈련 샘플에 사용하면 잘못된 결과가 나옵니다. 즉 `predict`의 결과가 `fit_predict`와 같지 않습니다. 훈련 샘플의 비정상 점수는 항상 `negative_outlier_factor_` 어트리뷰트로 접근할 수 있습니다.

[`neighbors.LocalOutlierFactor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.LocalOutlierFactor.html#sklearn.neighbors.LocalOutlierFactor "(sklref에서)")를 사용한 새로운 것 탐지는 아래에 나와 있습니다([Novelty detection with Local Outlier Factor (LOF)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_lof_novelty_detection.html#sphx-glr-auto-examples-neighbors-plot-lof-novelty-detection-py "(sklref에서)") 참고).

[![../../../../scikit-learn/_images/sphx_glr_plot_lof_novelty_detection_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lof_novelty_detection_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_lof_novelty_detection.html)
