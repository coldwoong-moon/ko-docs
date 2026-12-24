<!-- 원문: https://scikit-learn.org/stable/developers/plotting.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 플로팅 API로 개발하기

scikit-learn은 머신러닝용 시각화를 만드는 간단한 API를 정의합니다. 이 API의 주요 특징은 계산을 한 번만 실행하고, 이후에 시각화를 유연하게 조정할 수 있다는 것입니다. 이 절은 플로팅 도구를 개발하거나 유지 관리하려는 개발자를 위한 것입니다. 사용 방법은 [사용자 안내서](../visualizations.md#visualizations)를 참고하세요.

## 플로팅 API 개요

이 로직은 디스플레이 객체에 캡슐화되어 있습니다. 계산된 데이터는 이 객체에 저장되고 플로팅은 `plot` 메서드에서 이루어집니다. 디스플레이 객체의 `__init__` 메서드에는 시각화를 만드는 데 필요한 데이터만 들어갑니다. `plot` 메서드는 matplotlib axes처럼 시각화에만 관련된 매개변수를 받습니다. `plot` 메서드는 matplotlib artist를 어트리뷰트로 저장하므로 디스플레이 객체를 통해 스타일을 조정할 수 있습니다. `Display` 클래스는 `from_estimator`와 `from_predictions`라는 클래스 메서드 중 하나 또는 둘 다를 정의해야 합니다. 이 메서드는 추정기와 데이터, 또는 실제 값과 예측값으로부터 `Display` 객체를 만들 수 있게 합니다. 이 클래스 메서드는 계산된 값으로 디스플레이 객체를 만든 다음 디스플레이의 plot 메서드를 호출합니다. `plot` 메서드는 line artist처럼 matplotlib과 관련된 어트리뷰트를 정의합니다. 이를 통해 `plot` 메서드를 호출한 뒤에도 사용자 지정을 할 수 있습니다.

예를 들어 `RocCurveDisplay`는 다음 메서드와 어트리뷰트를 정의합니다:

```python
class RocCurveDisplay:
    def __init__(self, fpr, tpr, roc_auc, name):
        ...
        self.fpr = fpr
        self.tpr = tpr
        self.roc_auc = roc_auc
        self.name = name

    @classmethod
    def from_estimator(cls, estimator, X, y):
        # get the predictions
        y_score = estimator.predict_proba(X)[:, 1]
        return cls.from_predictions(y, y_score, estimator.__class__.__name__)

    @classmethod
    def from_predictions(cls, y, y_score, name):
        # do ROC computation from y and y_score
        fpr, tpr, roc_auc = ...
        viz = RocCurveDisplay(fpr, tpr, roc_auc, name)
        return viz.plot()

    def plot(self, ax=None, *, name=None, curve_kwargs=None):
        ...
        self.line_ = ...
        self.ax_ = ax
        self.figure_ = ax.figure
```

자세한 내용은 [ROC Curve with Visualization API](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_roc_curve_visualization_api.html#sphx-glr-auto-examples-miscellaneous-plot-roc-curve-visualization-api-py "(sklref에서)")와 [사용자 안내서](../visualizations.md#visualizations)를 참고하세요.

## 여러 axes에 플로팅하기

[`from_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.PartialDependenceDisplay.html#sklearn.inspection.PartialDependenceDisplay.from_estimator "(sklref에서)")와 [`PartialDependenceDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.PartialDependenceDisplay.html#sklearn.inspection.PartialDependenceDisplay "(sklref에서)") 같은 일부 플로팅 도구는 여러 axes에 그리는 것을 지원합니다. 다음 두 가지 경우를 지원합니다.

1. axes 리스트가 전달되면 `plot`은 axes의 수가 기대하는 수와 일치하는지 확인한 다음 그 axes에 그립니다. 2. 단일 axes가 전달되면 그 axes는 여러 axes를 배치할 공간을 정의합니다. 이 경우 matplotlib의 `~matplotlib.gridspec.GridSpecFromSubplotSpec`을 사용해 공간을 나누는 것을 권장합니다:

```python
import matplotlib.pyplot as plt
from matplotlib.gridspec import GridSpecFromSubplotSpec

fig, ax = plt.subplots()
gs = GridSpecFromSubplotSpec(2, 2, subplot_spec=ax.get_subplotspec())

ax_top_left = fig.add_subplot(gs[0, 0])
ax_top_right = fig.add_subplot(gs[0, 1])
ax_bottom = fig.add_subplot(gs[1, :])
```

기본적으로 `plot`의 `ax` 키워드는 `None`입니다. 이 경우 단일 axes가 만들어지고 gridspec API를 사용해 그릴 영역을 만듭니다.

예를 들어 이 API를 사용해 여러 선과 등고선을 그리는 [`from_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.PartialDependenceDisplay.html#sklearn.inspection.PartialDependenceDisplay.from_estimator "(sklref에서)")를 참고하세요. 경계 상자를 정의하는 axes는 `bounding_ax_` 어트리뷰트에 저장됩니다. 만들어진 개별 axes는 격자에서의 axes 위치에 대응하는 `axes_` ndarray에 저장됩니다. 사용하지 않는 위치는 `None`으로 설정됩니다. 또한 matplotlib Artist는 `lines_`와 `contours_`에 저장되며, 키는 격자에서의 위치입니다. axes 리스트가 전달되면 `axes_`, `lines_`, `contours_`는 전달된 axes 리스트에 대응하는 1차원 ndarray입니다.

## `matplotlib` 사용하기

`scikit-learn`을 최대한 가볍게 유지하기 위해 `matplotlib`은 패키지를 빌드하고 사용하는 데 필수 의존성이 아닙니다(문서를 빌드할 때만 필요합니다). 따라서 디스플레이 클래스에서도 전역으로 임포트하지 않고, 실제로 필요한 플로팅 함수 안에서만 임포트합니다. 임포트하기 전에 [_optional_dependencies.py](https://github.com/scikit-learn/scikit-learn/blob/main/sklearn/utils/_optional_dependencies.py)의 `check_matplotlib_support`를 사용하세요. 이 함수는 설치 여부를 확인하고, 설치되어 있지 않으면 참고할 수 있도록 요청한 호출자를 포함한 포괄적인 오류 메시지와 함께 예외를 발생시킵니다.

테스트에서는 필요한 모든 테스트의 첫 번째 인수로 [conftest.py](https://github.com/scikit-learn/scikit-learn/blob/main/sklearn/conftest.py)의 `pyplot` 픽스처를 사용하세요. 이 픽스처는 `matplotlib.pyplot`을 임포트하고(설치되어 있지 않으면 테스트를 건너뜁니다), 테스트 실행 전후로 모든 그림을 닫는 일도 처리합니다.
