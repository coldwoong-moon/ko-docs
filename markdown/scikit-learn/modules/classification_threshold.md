<!-- 원문: https://scikit-learn.org/stable/modules/classification_threshold.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 3.3. 클래스 예측을 위한 결정 임곗값 튜닝하기

분류는 다음 두 부분으로 나누어 생각하는 것이 가장 좋습니다.

- 이상적으로는 클래스 확률을 예측하는 모델을 학습하는 통계적 문제
- 그 확률 예측에 기반해 구체적인 행동을 취하는 결정 문제

일기 예보에 관한 간단한 예를 들어 보겠습니다. 첫 번째는 “내일 비가 올 확률은 얼마인가?”에 답하는 것과 관련이 있고, 두 번째는 “내일 우산을 가져가야 하는가?”에 답하는 것과 관련이 있습니다.

scikit-learn API에서 첫 번째는 [predict_proba](../glossary.md#term-predict_proba)나 [decision_function](../glossary.md#term-decision_function)을 사용해 점수를 제공하는 것으로 다룹니다. 전자는 각 클래스의 조건부 확률 추정값 \(P(y|X)\)를 반환하고, 후자는 각 클래스의 결정 점수를 반환합니다.

레이블에 해당하는 결정은 [predict](../glossary.md#term-predict)로 얻습니다. 이진 분류에서는 점수에 임곗값을 적용해 결정 규칙이나 행동을 정의하며, 그 결과 각 샘플에 대해 단일 클래스 레이블을 예측합니다. scikit-learn의 이진 분류에서 클래스 레이블 예측은 하드코딩된 기준 규칙으로 얻습니다. 즉 ([predict_proba](../glossary.md#term-predict_proba)로 얻은) 조건부 확률 \(P(y|X)\)가 0.5보다 크거나 ([decision_function](../glossary.md#term-decision_function)으로 얻은) 결정 점수가 0보다 크면 양성 클래스를 예측합니다.

다음은 조건부 확률 추정값 \(P(y|X)\)와 클래스 레이블 사이의 관계를 보여 주는 예입니다:

```python
>>> from sklearn.datasets import make_classification
>>> from sklearn.tree import DecisionTreeClassifier
>>> X, y = make_classification(random_state=0)
>>> classifier = DecisionTreeClassifier(max_depth=2, random_state=0).fit(X, y)
>>> classifier.predict_proba(X[:4])
array([[0.94     , 0.06     ],
       [0.94     , 0.06     ],
       [0.0416, 0.9583],
       [0.0416, 0.9583]])
>>> classifier.predict(X[:4])
array([0, 0, 1, 1])
```

이런 하드코딩된 규칙은 언뜻 기본 동작으로 합리적으로 보일 수 있지만, 대부분의 사용 사례에는 결코 이상적이지 않습니다. 예를 들어 설명하겠습니다.

의사가 종양을 탐지하는 것을 돕기 위해 예측 모델을 배포하는 시나리오를 생각해 봅시다. 이 상황에서 의사는 올바른 치료를 제공할 수 있도록 암이 있는 모든 환자를 식별하고 한 명도 놓치지 않는 데 가장 관심이 있을 것입니다. 다시 말해 의사는 높은 재현율을 달성하는 것을 우선시합니다. 물론 재현율을 강조하면 거짓 양성 예측이 늘어날 수 있다는 절충이 따르며, 이는 모델의 정밀도를 낮춥니다. 암을 놓치는 비용이 추가 진단 검사 비용보다 훨씬 크므로 의사는 이 위험을 기꺼이 감수합니다. 따라서 환자가 암에 걸렸는지 분류할 때는 조건부 확률 추정값이 0.5보다 훨씬 낮아도 암 양성으로 분류하는 것이 더 유익할 수 있습니다.

## 3.3.1. 결정 임곗값 사후 튜닝하기

도입부에서 말한 문제를 해결하는 방법 하나는 모델을 훈련한 다음 분류기의 결정 임곗값을 튜닝하는 것입니다. [`TunedThresholdClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TunedThresholdClassifierCV.html#sklearn.model_selection.TunedThresholdClassifierCV "(sklref에서)")는 내부 교차 검증을 사용해 이 임곗값을 튜닝합니다. 최적의 임곗값은 주어진 지표를 최대화하도록 선택됩니다.

다음 이미지는 그레이디언트 부스팅 분류기의 결정 임곗값을 튜닝하는 것을 보여 줍니다. 기본 분류기와 튜닝된 분류기는 같은 [predict_proba](../glossary.md#term-predict_proba) 출력을 제공하므로 수신자 조작 특성(ROC) 곡선과 정밀도-재현율 곡선이 같지만, 튜닝된 결정 임곗값 때문에 클래스 레이블 예측은 다릅니다. 기본 분류기는 조건부 확률이 0.5보다 크면 관심 클래스를 예측하는 반면, 튜닝된 분류기는 매우 낮은 확률(약 0.02)에서 관심 클래스를 예측합니다. 이 결정 임곗값은 업무(이 경우 보험 회사)에서 정의한 효용 지표를 최적화합니다.

[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_cost_sensitive_learning_002.png)

### 3.3.1.1. 결정 임곗값을 튜닝하는 옵션

결정 임곗값은 `scoring` 매개변수로 제어하는 여러 전략으로 튜닝할 수 있습니다.

임곗값을 튜닝하는 방법 하나는 미리 정의된 scikit-learn 지표를 최대화하는 것입니다. 이 지표들은 [`get_scorer_names`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.get_scorer_names.html#sklearn.metrics.get_scorer_names "(sklref에서)") 함수를 호출해 찾을 수 있습니다. 기본적으로 균형 정확도를 지표로 사용하지만, 사용 사례에 의미 있는 지표를 선택해야 한다는 점에 유의하세요.

참고

이 지표에는 기본 매개변수가 있다는 점, 특히 관심 클래스의 레이블(즉 `pos_label`)이 있다는 점을 알아 두는 것이 중요합니다. 따라서 이 레이블이 애플리케이션에 맞지 않으면 [`make_scorer`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.make_scorer.html#sklearn.metrics.make_scorer "(sklref에서)")를 사용해 스코어러를 정의하고 올바른 `pos_label`(과 추가 매개변수)을 전달해야 합니다. 자신만의 채점 함수를 정의하는 정보는 [콜러블 스코어러](model_evaluation.md#scoring-callable)를 참고하세요. 예를 들어 다음은 [`f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)")를 최대화할 때 관심 레이블이 `0`이라는 정보를 스코어러에 전달하는 방법을 보여 줍니다:

```python
>>> from sklearn.linear_model import LogisticRegression
>>> from sklearn.model_selection import TunedThresholdClassifierCV
>>> from sklearn.metrics import make_scorer, f1_score
>>> X, y = make_classification(
...   n_samples=1_000, weights=[0.1, 0.9], random_state=0)
>>> pos_label = 0
>>> scorer = make_scorer(f1_score, pos_label=pos_label)
>>> base_model = LogisticRegression()
>>> model = TunedThresholdClassifierCV(base_model, scoring=scorer)
>>> scorer(model.fit(X, y), X, y)
0.88
>>> # compare it with the internal score found by cross-validation
>>> model.best_score_
np.float64(0.86)
```

### 3.3.1.2. 내부 교차 검증에 관한 중요한 참고 사항

기본적으로 [`TunedThresholdClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TunedThresholdClassifierCV.html#sklearn.model_selection.TunedThresholdClassifierCV "(sklref에서)")는 5겹 계층화 교차 검증을 사용해 결정 임곗값을 튜닝합니다. `cv` 매개변수로 교차 검증 전략을 제어할 수 있습니다. `cv="prefit"`으로 설정하고 학습된 분류기를 제공하면 교차 검증을 건너뛸 수 있습니다. 이 경우 결정 임곗값은 `fit` 메서드에 제공된 데이터로 튜닝됩니다.

하지만 이 옵션을 사용할 때는 매우 주의해야 합니다. 과대적합의 위험이 있으므로 분류기를 훈련하고 결정 임곗값을 튜닝하는 데 같은 데이터를 절대 사용하지 마세요. 자세한 내용은 다음 예제 절을 참고하세요([Consideration regarding model refitting and cross-validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cost_sensitive_learning.html#tunedthresholdclassifiercv-no-cv "(sklref에서)") 참고). 자원이 제한적이면 `cv`에 float 숫자를 사용해 내부의 훈련-테스트 분할을 한 번으로 제한하는 것을 고려하세요.

`cv="prefit"` 옵션은 제공된 분류기가 이미 훈련되었고, 새로운 검증 세트를 사용해 가장 좋은 결정 임곗값만 찾으려고 할 때만 사용해야 합니다.

### 3.3.1.3. 임곗값 시각화하기

결정 임곗값을 튜닝할 때 유용한 시각화는 여러 임곗값에 걸친 지푯값의 그래프입니다. 관심 있는 지표가 둘 이상일 때 특히 유용합니다. [`metric_at_thresholds`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.metric_at_thresholds.html#sklearn.metrics.metric_at_thresholds "(sklref에서)") 함수는 고유한 각 점수 임곗값에서 지푯값을 계산하고, 쉽게 그래프로 그릴 수 있도록 지표 배열과 그에 해당하는 임곗값을 모두 반환합니다.

### 3.3.1.4. 결정 임곗값을 직접 설정하기

앞 절에서는 최적의 결정 임곗값을 찾는 전략을 다루었습니다. [`FixedThresholdClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.FixedThresholdClassifier.html#sklearn.model_selection.FixedThresholdClassifier "(sklref에서)") 클래스를 사용해 결정 임곗값을 직접 설정할 수도 있습니다. `fit`을 호출할 때 모델을 다시 학습시키지 않으려면 하위 추정기를 [`FrozenEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.frozen.FrozenEstimator.html#sklearn.frozen.FrozenEstimator "(sklref에서)")로 감싸고 `FixedThresholdClassifier(FrozenEstimator(estimator), ...)`를 실행하세요.

### 3.3.1.5. 예제

- 결정 임곗값의 사후 튜닝을 이해하려면 [Post-hoc tuning the cut-off point of decision function](https://scikit-learn.org/stable/auto_examples/model_selection/plot_tuned_decision_threshold.html#sphx-glr-auto-examples-model-selection-plot-tuned-decision-threshold-py "(sklref에서)") 예제를 참고하세요.
- 비용 민감 학습과 결정 임곗값 튜닝을 배우려면 [Post-tuning the decision threshold for cost-sensitive learning](https://scikit-learn.org/stable/auto_examples/model_selection/plot_cost_sensitive_learning.html#sphx-glr-auto-examples-model-selection-plot-cost-sensitive-learning-py "(sklref에서)") 예제를 참고하세요.
