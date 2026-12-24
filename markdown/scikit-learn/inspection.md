<!-- 원문: https://scikit-learn.org/stable/inspection.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 5. 검사

예측 성능은 머신러닝 모델을 개발하는 주요 목표인 경우가 많습니다. 하지만 평가 지표 하나로 성능을 요약하는 것은 충분하지 않은 경우가 많습니다. 이는 평가 지표와 테스트 데이터셋이 목표 영역을 완벽하게 반영한다고 가정하지만, 실제로는 거의 그렇지 않습니다. 어떤 분야에서는 모델을 배포하기 전에 일정 수준의 해석 가능성이 필요합니다. 성능 문제가 있는 모델은 그 근본적인 문제를 이해하기 위해 디버깅해야 합니다. [`sklearn.inspection`](https://scikit-learn.org/stable/api/sklearn.inspection.html#module-sklearn.inspection "(sklref에서)") 모듈은 모델의 예측과 그 예측에 영향을 주는 것을 이해하는 데 도움이 되는 도구를 제공합니다. 이는 모델의 가정과 편향을 평가하거나, 더 좋은 모델을 설계하거나, 모델 성능 문제를 진단하는 데 사용할 수 있습니다.

예제

- [Common pitfalls in the interpretation of coefficients of linear models](https://scikit-learn.org/stable/auto_examples/inspection/plot_linear_model_coefficient_interpretation.html#sphx-glr-auto-examples-inspection-plot-linear-model-coefficient-interpretation-py "(sklref에서)")

- [5.1. 부분 의존도 그래프와 개별 조건부 기댓값 그래프](modules/partial_dependence.md)
  - [5.1.1. 부분 의존도 그래프](modules/partial_dependence.md#partial-dependence-plots)
  - [5.1.2. 개별 조건부 기댓값(ICE) 그래프](modules/partial_dependence.md#individual-conditional-expectation-ice-plot)
  - [5.1.3. 수학적 정의](modules/partial_dependence.md#mathematical-definition)
  - [5.1.4. 계산 방법](modules/partial_dependence.md#computation-methods)
- [5.2. 순열 특성 중요도](modules/permutation_importance.md)
  - [5.2.1. 순열 중요도 알고리즘 개요](modules/permutation_importance.md#outline-of-the-permutation-importance-algorithm)
  - [5.2.2. 트리의 불순도 기반 중요도와의 관계](modules/permutation_importance.md#relation-to-impurity-based-importance-in-trees)
  - [5.2.3. 상관이 큰 특성에서의 오해를 부르는 값](modules/permutation_importance.md#misleading-values-on-strongly-correlated-features)
