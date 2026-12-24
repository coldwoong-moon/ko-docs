<!-- 원문: https://scikit-learn.org/stable/visualizations.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 6. 시각화

Scikit-learn은 머신러닝을 위한 시각화를 만드는 간단한 API를 정의합니다. 이 API의 핵심 기능은 다시 계산하지 않고 빠르게 그래프를 그리고 시각적으로 조정할 수 있게 하는 것입니다. 그래프를 만드는 두 메서드 `from_estimator`와 `from_predictions`를 제공하는 `Display` 클래스를 제공합니다.

`from_estimator` 메서드는 학습된 추정기와 입력 데이터(`X`, `y`)에서 `Display` 객체와 그래프를 생성합니다. `from_predictions` 메서드는 참값과 예측값(`y_test`, `y_pred`)에서 `Display` 객체와 그래프를 만듭니다.

`from_predictions`를 사용하면 예측을 다시 계산하지 않아도 되지만, 전달하는 예측값이 `pos_label`에 해당하는지 사용자가 주의해야 합니다. [predict_proba](glossary.md#term-predict_proba)의 경우 `pos_label` 클래스에 해당하는 열을 선택하고, [decision_function](glossary.md#term-decision_function)의 경우 `pos_label`이 추정기의 `classes_` 어트리뷰트에서 마지막 클래스가 아니면 점수를 반전하세요(즉 -1을 곱하세요).

`Display` 객체는 Matplotlib으로 그래프를 그리는 데 필요한 계산된 값(예: 지푯값이나 특성 중요도)을 저장합니다. 이 값은 `from_predictions`에 전달한 원시 예측이나, `from_estimator`에 전달한 추정기와 `X`에서 도출한 결과입니다.

Display 객체에는 객체가 초기화된 다음 matplotlib 그래프를 만드는 plot 메서드가 있습니다(Display 객체는 직접 초기화하지 말고 `from_estimator`나 `from_predictions`로 만드는 것을 권장합니다). plot 메서드에서는 기존 그래프의 `matplotlib.axes.Axes`를 `ax` 매개변수에 전달해 기존 그래프에 추가할 수 있습니다.

다음 예에서는 `from_estimator`를 사용해 학습된 로지스틱 회귀 모델의 ROC 곡선을 그립니다.

```python
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import RocCurveDisplay
from sklearn.datasets import load_iris

X, y = load_iris(return_X_y=True)
y = y == 2  # make binary
X_train, X_test, y_train, y_test = train_test_split(
   X, y, test_size=.8, random_state=42
)
clf = LogisticRegression(alpha=10)
clf.fit(X_train, y_train)

clf_disp = RocCurveDisplay.from_estimator(clf, X_test, y_test)
```

![../../../scikit-learn/_images/visualizations-1.png.webp](../../scikit-learn/_images/visualizations-1.png.webp)

이미 예측값이 있으면 대신 `from_predictions`를 사용해 같은 작업을 할 수 있습니다(계산도 절약됩니다).

```python
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import RocCurveDisplay
from sklearn.datasets import load_iris

X, y = load_iris(return_X_y=True)
y = y == 2  # make binary
X_train, X_test, y_train, y_test = train_test_split(
   X, y, test_size=.8, random_state=42
)
clf = LogisticRegression(alpha=10)
clf.fit(X_train, y_train)

# select the probability of the class that we considered to be the positive label
y_pred = clf.predict_proba(X_test)[:, 1]

clf_disp = RocCurveDisplay.from_predictions(y_test, y_pred)
```

![../../../scikit-learn/_images/visualizations-2.png.webp](../../scikit-learn/_images/visualizations-2.png.webp)

반환된 `clf_disp` 객체를 사용하면 이미 계산된 ROC 곡선에 다른 곡선을 추가할 수 있습니다. 이 경우 `clf_disp`는 계산된 값을 `roc_auc`, `fpr`, `tpr`이라는 어트리뷰트로 저장하는 [`RocCurveDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.RocCurveDisplay.html#sklearn.metrics.RocCurveDisplay "(sklref에서)")입니다.

다음으로 랜덤 포레스트 분류기를 훈련하고, `Display` 객체의 `plot` 메서드를 사용해 앞서 계산한 ROC 곡선을 다시 그립니다.

```python
import matplotlib.pyplot as plt
from sklearn.ensemble import RandomForestClassifier

rfc = RandomForestClassifier(n_estimators=10, random_state=42)
rfc.fit(X_train, y_train)

ax = plt.gca()
rfc_disp = RocCurveDisplay.from_estimator(
  rfc, X_test, y_test, ax=ax, curve_kwargs={"alpha": 0.8}
)
clf_disp.plot(ax=ax, curve_kwargs={"alpha": 0.8})
```

![../../../scikit-learn/_images/visualizations-3.png.webp](../../scikit-learn/_images/visualizations-3.png.webp)

곡선의 알파 값을 조정하기 위해 plot 함수에 `alpha=0.8`을 전달하는 점에 주목하세요.

예제

- [Advanced Plotting With Partial Dependence](https://scikit-learn.org/stable/auto_examples/inspection/plot_partial_dependence_visualization_api.html#sphx-glr-auto-examples-inspection-plot-partial-dependence-visualization-api-py "(sklref에서)")
- [ROC Curve with Visualization API](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_roc_curve_visualization_api.html#sphx-glr-auto-examples-miscellaneous-plot-roc-curve-visualization-api-py "(sklref에서)")
- [Visualizations with Display Objects](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_display_object_visualization.html#sphx-glr-auto-examples-miscellaneous-plot-display-object-visualization-py "(sklref에서)")
- [Comparison of Calibration of Classifiers](https://scikit-learn.org/stable/auto_examples/calibration/plot_compare_calibration.html#sphx-glr-auto-examples-calibration-plot-compare-calibration-py "(sklref에서)")

## 6.1. 사용할 수 있는 그래프 유틸리티

### 6.1.1. Display 객체

|  |  |
| --- | --- |
| [`calibration.CalibrationDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibrationDisplay.html#sklearn.calibration.CalibrationDisplay "(sklref에서)")(prob_true, ...) | 보정 곡선(신뢰도 다이어그램이라고도 함) 시각화. |
| [`inspection.PartialDependenceDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.PartialDependenceDisplay.html#sklearn.inspection.PartialDependenceDisplay "(sklref에서)")(...[, ...]) | 부분 의존도 그래프(PDP)와 개별 조건부 기댓값(ICE). |
| [`inspection.DecisionBoundaryDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.DecisionBoundaryDisplay.html#sklearn.inspection.DecisionBoundaryDisplay "(sklref에서)")(*, xx0, ...) | 결정 경계 시각화. |
| [`metrics.ConfusionMatrixDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ConfusionMatrixDisplay.html#sklearn.metrics.ConfusionMatrixDisplay "(sklref에서)")(...[, ...]) | 혼동 행렬 시각화. |
| [`metrics.DetCurveDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.DetCurveDisplay.html#sklearn.metrics.DetCurveDisplay "(sklref에서)")(*, fpr, fnr[, name, ...]) | 검출 오류 절충(DET) 곡선 시각화. |
| [`metrics.PrecisionRecallDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.PrecisionRecallDisplay.html#sklearn.metrics.PrecisionRecallDisplay "(sklref에서)")(precision, ...) | 정밀도 재현율 시각화. |
| [`metrics.PredictionErrorDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.PredictionErrorDisplay.html#sklearn.metrics.PredictionErrorDisplay "(sklref에서)")(*, y_true, y_pred) | 회귀 모델의 예측 오차 시각화. |
| [`metrics.RocCurveDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.RocCurveDisplay.html#sklearn.metrics.RocCurveDisplay "(sklref에서)")(*, fpr, tpr[, ...]) | ROC 곡선 시각화. |
| [`model_selection.LearningCurveDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LearningCurveDisplay.html#sklearn.model_selection.LearningCurveDisplay "(sklref에서)")(*, ...) | 학습 곡선 시각화. |
| [`model_selection.ValidationCurveDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ValidationCurveDisplay.html#sklearn.model_selection.ValidationCurveDisplay "(sklref에서)")(*, ...) | 검증 곡선 시각화. |
