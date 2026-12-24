<!-- 원문: https://scikit-learn.org/stable/modules/permutation_importance.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 5.2. 순열 특성 중요도

순열 특성 중요도는 주어진 표 형식 데이터셋에서 각 특성이 [학습된](../glossary.md#term-fitted) 모델의 통계적 성능에 기여하는 정도를 측정하는 모델 검사 기법입니다. 이 기법은 비선형이거나 불투명한 [추정기](../glossary.md#term-estimators)에 특히 유용하며, 단일 특성의 값을 무작위로 섞고 그 결과로 모델의 점수가 저하되는 것을 관찰합니다 [[1]](#id2). 특성과 타깃 사이의 관계를 깨뜨려 모델이 그 특정 특성에 얼마나 의존하는지 판단합니다.

다음 그림들에서는 특성을 치환하는 것이 특성과 타깃 사이의 상관관계, 그리고 그 결과로 모델의 통계적 성능에 미치는 영향을 관찰할 수 있습니다.

![../../../../scikit-learn/_images/permuted_predictive_feature.png.webp](../../../scikit-learn/_images/permuted_predictive_feature.png.webp)
![../../../../scikit-learn/_images/permuted_non_predictive_feature.png.webp](../../../scikit-learn/_images/permuted_non_predictive_feature.png.webp)

위쪽 그림에서는 예측력이 있는 특성을 치환하면 특성과 타깃 사이의 상관관계가 깨지고 그 결과 모델의 통계적 성능이 감소하는 것을 볼 수 있습니다. 아래쪽 그림에서는 예측력이 없는 특성을 치환해도 모델의 통계적 성능이 크게 저하되지 않는 것을 볼 수 있습니다.

순열 특성 중요도의 핵심 장점 하나는 모델에 구애받지 않는다는 것입니다. 즉 학습된 모든 추정기에 적용할 수 있습니다. 게다가 특성의 서로 다른 순열로 여러 번 계산할 수 있으므로, 훈련된 특정 모델에 대해 추정된 특성 중요도의 분산도 측정할 수 있습니다.

아래 그림은 `random_cat` 특성과 `random_num` 특성, 즉 타깃 변수와 전혀 상관이 없는 범주형 특성과 수치형 특성이 추가된 titanic 데이터셋에서 훈련한 [`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")의 순열 특성 중요도를 보여 줍니다.

[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_permutation_importance_002.png)

경고

**나쁜 모델(교차 검증 점수가 낮은 모델)에서 중요도가 낮다**고 판단된 특성이 **좋은 모델에서는 매우 중요할** 수 있습니다. 따라서 중요도를 계산하기 전에 항상 떼어 둔 세트를 사용해(교차 검증을 사용하면 더 좋습니다) 모델의 예측력을 평가하는 것이 중요합니다. 순열 중요도는 특성 자체의 본질적인 예측값을 반영하는 것이 아니라 **이 특성이 특정 모델에 얼마나 중요한지**를 반영합니다.

[`permutation_importance`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.permutation_importance.html#sklearn.inspection.permutation_importance "(sklref에서)") 함수는 주어진 데이터셋에 대한 [추정기](../glossary.md#term-estimators)의 특성 중요도를 계산합니다. `n_repeats` 매개변수는 특성을 무작위로 섞는 횟수를 설정하며, 함수는 특성 중요도의 표본을 반환합니다.

다음과 같은 훈련된 회귀 모델을 생각해 봅시다:

```python
>>> from sklearn.datasets import load_diabetes
>>> from sklearn.model_selection import train_test_split
>>> from sklearn.linear_model import Ridge
>>> diabetes = load_diabetes()
>>> X_train, X_val, y_train, y_val = train_test_split(
...     diabetes.data, diabetes.target, random_state=0)
...
>>> model = Ridge(alpha=1e-2).fit(X_train, y_train)
>>> model.score(X_val, y_val)
0.356...
```

\(R^2\) 점수로 측정한 이 모델의 검증 성능은 우연 수준보다 상당히 높습니다. 따라서 [`permutation_importance`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.permutation_importance.html#sklearn.inspection.permutation_importance "(sklref에서)") 함수를 사용해 어떤 특성의 예측력이 가장 큰지 조사할 수 있습니다:

```python
>>> from sklearn.inspection import permutation_importance
>>> r = permutation_importance(model, X_val, y_val,
...                            n_repeats=30,
...                            random_state=0)
...
>>> for i in r.importances_mean.argsort()[::-1]:
...     if r.importances_mean[i] - 2 * r.importances_std[i] > 0:
...         print(f"{diabetes.feature_names[i]:<8}"
...               f"{r.importances_mean[i]:.3f}"
...               f" +/- {r.importances_std[i]:.3f}")
...
s5      0.204 +/- 0.050
bmi     0.176 +/- 0.048
bp      0.088 +/- 0.033
sex     0.056 +/- 0.023
```

상위 특성의 중요도 값이 기준 점수 0.356의 큰 비율을 차지한다는 점에 주목하세요.

순열 중요도는 훈련 세트나 떼어 둔 테스트 세트 또는 검증 세트에서 계산할 수 있습니다. 떼어 둔 세트를 사용하면 검사하는 모델의 일반화 능력에 가장 크게 기여하는 특성을 강조할 수 있습니다. 훈련 세트에서는 중요하지만 떼어 둔 세트에서는 중요하지 않은 특성은 모델을 과대적합시킬 수 있습니다.

순열 특성 중요도는 `scoring` 인수로 지정한 점수 함수에 따라 달라집니다. 이 인수는 여러 스코어러를 받으며, 이는 모델 예측을 재사용하므로 서로 다른 스코어러로 [`permutation_importance`](https://scikit-learn.org/stable/modules/generated/sklearn.inspection.permutation_importance.html#sklearn.inspection.permutation_importance "(sklref에서)")를 여러 번 차례로 호출하는 것보다 계산 효율이 좋습니다.

여러 스코어러를 사용하는 순열 특성 중요도의 예

아래 예에서는 지표의 리스트를 사용하지만, [여러 지표 평가 사용하기](model_evaluation.md#multimetric-scoring)에 문서화된 것처럼 더 많은 입력 형식을 사용할 수 있습니다.

```python
>>> scoring = ['r2', 'neg_mean_absolute_percentage_error', 'neg_mean_squared_error']
>>> r_multi = permutation_importance(
...     model, X_val, y_val, n_repeats=30, random_state=0, scoring=scoring)
...
>>> for metric in r_multi:
...     print(f"{metric}")
...     r = r_multi[metric]
...     for i in r.importances_mean.argsort()[::-1]:
...         if r.importances_mean[i] - 2 * r.importances_std[i] > 0:
...             print(f"    {diabetes.feature_names[i]:<8}"
...                   f"{r.importances_mean[i]:.3f}"
...                   f" +/- {r.importances_std[i]:.3f}")
...
r2
    s5      0.204 +/- 0.050
    bmi     0.176 +/- 0.048
    bp      0.088 +/- 0.033
    sex     0.056 +/- 0.023
neg_mean_absolute_percentage_error
    s5      0.081 +/- 0.020
    bmi     0.064 +/- 0.015
    bp      0.029 +/- 0.010
neg_mean_squared_error
    s5      1013.866 +/- 246.445
    bmi     872.726 +/- 240.298
    bp      438.663 +/- 163.022
    sex     277.376 +/- 115.123
```

중요도 값의 스케일이 매우 다르더라도 특성의 순위는 여러 지표에서 거의 같습니다. 하지만 이는 보장되지 않으며, 지표에 따라 특성 중요도가 상당히 달라질 수 있습니다. 특히 불균형 분류 문제에 대해 훈련한 모델에서는 **분류 지표의 선택이 결정적일 수 있습니다**.

## 5.2.1. 순열 중요도 알고리즘 개요

- 입력: 학습된 예측 모델 \(m\), 표 형식 데이터셋(훈련 또는 검증) \(D\).
- 데이터 \(D\)에서 모델 \(m\)의 기준 점수 \(s\)를 계산합니다(예를 들어 분류기의 경우 정확도, 회귀기의 경우 \(R^2\)).
- 각 특성 \(j\)(\(D\)의 열)에 대해 다음을 수행합니다.

  - \({1, ..., K}\)의 각 반복 \(k\)에 대해 다음을 수행합니다.

    - 데이터셋 \(D\)의 열 \(j\)를 무작위로 섞어 \(\tilde{D}_{k,j}\)라는 손상된 버전의 데이터를 생성합니다.
    - 손상된 데이터 \(\tilde{D}_{k,j}\)에서 모델 \(m\)의 점수 \(s_{k,j}\)를 계산합니다.
  - 다음과 같이 정의된 특성 \(f_j\)의 중요도 \(i_j\)를 계산합니다.

    \[i_j = s - \frac{1}{K} \sum_{k=1}^{K} s_{k,j}\]

## 5.2.2. 트리의 불순도 기반 중요도와의 관계

트리 기반 모델은 [불순도의 평균 감소에 기반한 특성 중요도](ensemble.md#random-forest-feature-importance)(MDI)라는 또 다른 척도를 제공합니다. 불순도는 결정 트리의 분할 기준(지니, 로그 손실 또는 평균 제곱 오차)으로 정량화합니다. 하지만 이 방법은 모델이 과대적합되었을 때 처음 보는 데이터에서 예측력이 없을 수 있는 특성에 높은 중요도를 부여할 수 있습니다. 반면 순열 기반 특성 중요도는 처음 보는 데이터에서 계산할 수 있으므로 이 문제를 피합니다.

게다가 트리의 불순도 기반 특성 중요도는 **크게 편향되어** 있으며, 이진 특성이나 가능한 범주의 수가 적은 범주형 변수 같은 카디널리티가 낮은 특성보다 **카디널리티가 높은 특성**(보통 수치형 특성)**을 선호합니다**.

순열 기반 특성 중요도에는 이런 편향이 없습니다. 또한 순열 특성 중요도는 모델 예측에 대한 어떤 성능 지표로든 계산할 수 있으며, (트리 기반 모델뿐 아니라) 어떤 모델 클래스든 분석하는 데 사용할 수 있습니다.

다음 예제는 순열 기반 특성 중요도와 대비해 불순도 기반 특성 중요도의 한계를 강조합니다: [Permutation Importance vs Random Forest Feature Importance (MDI)](https://scikit-learn.org/stable/auto_examples/inspection/plot_permutation_importance.html#sphx-glr-auto-examples-inspection-plot-permutation-importance-py "(sklref에서)").

## 5.2.3. 상관이 큰 특성에서의 오해를 부르는 값

두 특성에 상관관계가 있고 그중 하나를 치환하면, 모델은 상관관계가 있는 특성을 통해 여전히 후자에 접근할 수 있습니다. 그 결과 두 특성이 *실제로는* 중요할 수 있는데도 보고되는 중요도 값이 둘 다 낮아집니다.

아래 그림은 상관이 큰 특성이 들어 있는 [위스콘신 유방암(진단) 데이터셋](../datasets/toy_dataset.md#breast-cancer-dataset)을 사용해 훈련한 [`RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")의 순열 특성 중요도를 보여 줍니다. 단순하게 해석하면 모든 특성이 중요하지 않다고 생각할 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_permutation_importance_multicollinear_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_permutation_importance_multicollinear_002.png.webp)](https://scikit-learn.org/stable/auto_examples/inspection/plot_permutation_importance_multicollinear.html)

이 문제를 처리하는 방법 하나는 상관관계가 있는 특성을 군집화하고 각 클러스터에서 특성 하나만 유지하는 것입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_permutation_importance_multicollinear_004.png.webp](../../../scikit-learn/_images/sphx_glr_plot_permutation_importance_multicollinear_004.png.webp)](https://scikit-learn.org/stable/auto_examples/inspection/plot_permutation_importance_multicollinear.html)

이런 전략에 관한 자세한 내용은 [Permutation Importance with Multicollinear or Correlated Features](https://scikit-learn.org/stable/auto_examples/inspection/plot_permutation_importance_multicollinear.html#sphx-glr-auto-examples-inspection-plot-permutation-importance-multicollinear-py "(sklref에서)") 예제를 참고하세요.

예제

- [Permutation Importance vs Random Forest Feature Importance (MDI)](https://scikit-learn.org/stable/auto_examples/inspection/plot_permutation_importance.html#sphx-glr-auto-examples-inspection-plot-permutation-importance-py "(sklref에서)")
- [Permutation Importance with Multicollinear or Correlated Features](https://scikit-learn.org/stable/auto_examples/inspection/plot_permutation_importance_multicollinear.html#sphx-glr-auto-examples-inspection-plot-permutation-importance-multicollinear-py "(sklref에서)")

참고 문헌

[[1](#id1)]

L. Breiman, [“Random Forests”](https://doi.org/10.1023/A:1010933404324),
Machine Learning, 45(1), 5-32, 2001.
