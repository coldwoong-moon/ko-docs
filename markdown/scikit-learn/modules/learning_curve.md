<!-- 원문: https://scikit-learn.org/stable/modules/learning_curve.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 3.5. 검증 곡선: 점수를 그래프로 그려 모델 평가하기

모든 추정기에는 장단점이 있습니다. 추정기의 일반화 오차는 편향, 분산, 잡음으로 분해할 수 있습니다. 추정기의 **편향**은 서로 다른 훈련 세트에 대한 평균 오차입니다. 추정기의 **분산**은 달라지는 훈련 세트에 얼마나 민감한지를 나타냅니다. 잡음은 데이터의 성질입니다.

다음 그래프에는 함수 \(f(x) = \cos (\frac{3}{2} \pi x)\)와 그 함수에서 나온 잡음 섞인 샘플이 있습니다. 함수를 학습하기 위해 차수가 1, 4, 15인 다항 특성을 사용하는 선형 회귀라는 세 가지 추정기를 사용합니다. 첫 번째 추정기는 너무 단순하므로(편향이 큼) 잘해야 샘플과 참 함수에 나쁘게 적합될 뿐이고, 두 번째 추정기는 거의 완벽하게 근사하며, 마지막 추정기는 훈련 데이터를 완벽하게 근사하지만 참 함수에는 잘 적합되지 않는다는 것, 즉 달라지는 훈련 데이터에 매우 민감하다는 것(분산이 큼)을 볼 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_underfitting_overfitting_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_underfitting_overfitting_001.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_underfitting_overfitting.html)

편향과 분산은 추정기에 내재된 성질이며, 보통 편향과 분산이 모두 가능한 한 작도록 학습 알고리즘과 하이퍼파라미터를 선택해야 합니다([편향-분산 딜레마](https://en.wikipedia.org/wiki/Bias-variance_dilemma) 참고). 모델의 분산을 줄이는 또 다른 방법은 훈련 데이터를 더 많이 사용하는 것입니다. 하지만 참 함수가 너무 복잡해서 분산이 더 작은 추정기로 근사할 수 없을 때만 훈련 데이터를 더 수집해야 합니다.

예에서 본 간단한 1차원 문제에서는 추정기가 편향이나 분산의 문제를 겪는지 쉽게 알 수 있습니다. 하지만 고차원 공간에서는 모델을 시각화하기가 매우 어려워질 수 있습니다. 그래서 아래에 설명된 도구를 사용하는 것이 도움이 되는 경우가 많습니다.

예제

- [Underfitting vs. Overfitting](https://scikit-learn.org/stable/auto_examples/model_selection/plot_underfitting_overfitting.html#sphx-glr-auto-examples-model-selection-plot-underfitting-overfitting-py "(sklref에서)")
- [Effect of model regularization on training and test error](https://scikit-learn.org/stable/auto_examples/model_selection/plot_train_error_vs_test_error.html#sphx-glr-auto-examples-model-selection-plot-train-error-vs-test-error-py "(sklref에서)")
- [Plotting Learning Curves and Checking Models' Scalability](https://scikit-learn.org/stable/auto_examples/model_selection/plot_learning_curve.html#sphx-glr-auto-examples-model-selection-plot-learning-curve-py "(sklref에서)")

## 3.5.1. 검증 곡선

모델을 검증하려면 분류기의 정확도 같은 채점 함수([지표와 채점: 예측의 품질을 정량화하기](model_evaluation.md#model-evaluation) 참고)가 필요합니다. 추정기의 하이퍼파라미터를 여러 개 선택하는 올바른 방법은 물론 검증 세트 하나 또는 여러 개에서 점수가 최대인 하이퍼파라미터를 선택하는 그리드 검색이나 비슷한 방법([추정기의 하이퍼파라미터 튜닝하기](grid_search.md#grid-search) 참고)입니다. 검증 점수에 기반해 하이퍼파라미터를 최적화하면 검증 점수는 편향되어 더 이상 일반화의 좋은 추정값이 아니라는 점에 유의하세요. 일반화의 올바른 추정값을 얻으려면 다른 테스트 세트에서 점수를 계산해야 합니다.

하지만 단일 하이퍼파라미터가 훈련 점수와 검증 점수에 미치는 영향을 그래프로 그려, 어떤 하이퍼파라미터값에서 추정기가 과대적합되는지 과소적합되는지 알아보는 것이 도움이 될 때도 있습니다.

이 경우 [`validation_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.validation_curve.html#sklearn.model_selection.validation_curve "(sklref에서)") 함수가 도움이 됩니다:

```python
>>> import numpy as np
>>> from sklearn.model_selection import validation_curve
>>> from sklearn.datasets import load_iris
>>> from sklearn.svm import SVC

>>> np.random.seed(0)
>>> X, y = load_iris(return_X_y=True)
>>> indices = np.arange(y.shape[0])
>>> np.random.shuffle(indices)
>>> X, y = X[indices], y[indices]

>>> train_scores, valid_scores = validation_curve(
...     SVC(kernel="linear"), X, y, param_name="C", param_range=np.logspace(-7, 3, 3),
... )
>>> train_scores
array([[0.90, 0.94, 0.91, 0.89, 0.92],
       [0.9 , 0.92, 0.93, 0.92, 0.93],
       [0.97, 1   , 0.98, 0.97, 0.99]])
>>> valid_scores
array([[0.9, 0.9 , 0.9 , 0.96, 0.9 ],
       [0.9, 0.83, 0.96, 0.96, 0.93],
       [1. , 0.93, 1   , 1   , 0.9 ]])
```

검증 곡선만 그리려는 경우에는 [`validation_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.validation_curve.html#sklearn.model_selection.validation_curve "(sklref에서)")를 호출한 결과에 matplotlib을 직접 사용하는 것보다 [`ValidationCurveDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ValidationCurveDisplay.html#sklearn.model_selection.ValidationCurveDisplay "(sklref에서)") 클래스가 더 간단합니다. [`validation_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.validation_curve.html#sklearn.model_selection.validation_curve "(sklref에서)")와 비슷하게 [`from_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ValidationCurveDisplay.html#sklearn.model_selection.ValidationCurveDisplay.from_estimator "(sklref에서)") 메서드를 사용해 검증 곡선을 생성하고 그릴 수 있습니다.

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import ValidationCurveDisplay
from sklearn.svm import SVC
from sklearn.utils import shuffle
X, y = load_iris(return_X_y=True)
X, y = shuffle(X, y, random_state=0)
ValidationCurveDisplay.from_estimator(
   SVC(kernel="linear"), X, y, param_name="C", param_range=np.logspace(-7, 3, 10)
)
```

![../../../../scikit-learn/_images/learning_curve-1.png.webp](../../../scikit-learn/_images/learning_curve-1.png.webp)

훈련 점수와 검증 점수가 모두 낮으면 추정기가 과소적합된 것입니다. 훈련 점수가 높고 검증 점수가 낮으면 추정기가 과대적합된 것이고, 그렇지 않으면 매우 잘 작동하는 것입니다. 훈련 점수가 낮고 검증 점수가 높은 것은 보통 불가능합니다.

## 3.5.2. 학습 곡선

학습 곡선은 훈련 샘플의 수를 변화시키면서 추정기의 검증 점수와 훈련 점수를 보여 줍니다. 훈련 데이터를 더 추가하면 얼마나 이득이 있는지, 추정기가 분산 오차와 편향 오차 중 어느 쪽의 문제를 더 겪는지 알아보는 도구입니다. 나이브 베이즈 분류기와 SVM의 학습 곡선을 그리는 다음 예를 생각해 봅시다.

나이브 베이즈의 경우 훈련 세트의 크기가 커짐에 따라 검증 점수와 훈련 점수가 모두 상당히 낮은 값으로 수렴합니다. 따라서 훈련 데이터를 더 많이 사용해도 큰 이득은 없을 것입니다.

반대로 데이터의 양이 적을 때 SVM의 훈련 점수는 검증 점수보다 훨씬 높습니다. 훈련 샘플을 더 추가하면 일반화가 향상될 가능성이 매우 높습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_learning_curve_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_learning_curve_001.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_learning_curve.html)

[`learning_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.learning_curve.html#sklearn.model_selection.learning_curve "(sklref에서)") 함수를 사용하면 이런 학습 곡선을 그리는 데 필요한 값(사용한 샘플의 수, 훈련 세트의 평균 점수, 검증 세트의 평균 점수)을 생성할 수 있습니다:

```python
>>> from sklearn.model_selection import learning_curve
>>> from sklearn.svm import SVC

>>> train_sizes, train_scores, valid_scores = learning_curve(
...     SVC(kernel='linear'), X, y, train_sizes=[50, 80, 110], cv=5)
>>> train_sizes
array([ 50, 80, 110])
>>> train_scores
array([[0.98, 0.98 , 0.98, 0.98, 0.98],
       [0.98, 1.   , 0.98, 0.98, 0.98],
       [0.98, 1.   , 0.98, 0.98, 0.99]])
>>> valid_scores
array([[1. ,  0.93,  1. ,  1. ,  0.96],
       [1. ,  0.96,  1. ,  1. ,  0.96],
       [1. ,  0.96,  1. ,  1. ,  0.96]])
```

학습 곡선만 그리려는 경우에는 [`LearningCurveDisplay`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LearningCurveDisplay.html#sklearn.model_selection.LearningCurveDisplay "(sklref에서)") 클래스를 사용하는 것이 더 쉽습니다. [`learning_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.learning_curve.html#sklearn.model_selection.learning_curve "(sklref에서)")와 비슷하게 [`from_estimator`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.LearningCurveDisplay.html#sklearn.model_selection.LearningCurveDisplay.from_estimator "(sklref에서)") 메서드를 사용해 학습 곡선을 생성하고 그릴 수 있습니다.

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import LearningCurveDisplay
from sklearn.svm import SVC
from sklearn.utils import shuffle
X, y = load_iris(return_X_y=True)
X, y = shuffle(X, y, random_state=0)
LearningCurveDisplay.from_estimator(
   SVC(kernel="linear"), X, y, train_sizes=[50, 80, 110], cv=5)
```

![../../../../scikit-learn/_images/learning_curve-2.png.webp](../../../scikit-learn/_images/learning_curve-2.png.webp)

예제

- 학습 곡선을 사용해 예측 모델의 확장성을 확인하는 예는 [Plotting Learning Curves and Checking Models' Scalability](https://scikit-learn.org/stable/auto_examples/model_selection/plot_learning_curve.html#sphx-glr-auto-examples-model-selection-plot-learning-curve-py "(sklref에서)")를 참고하세요.
