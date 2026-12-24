<!-- 원문: https://scikit-learn.org/stable/modules/semi_supervised.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.14. 준지도 학습

[준지도 학습](https://en.wikipedia.org/wiki/Semi-supervised_learning)은 훈련 데이터의 일부 샘플에 레이블이 없는 상황입니다. [`sklearn.semi_supervised`](https://scikit-learn.org/stable/api/sklearn.semi_supervised.html#module-sklearn.semi_supervised "(sklref에서)")의 준지도 추정기는 레이블이 없는 추가 데이터를 활용해 기저 데이터 분포의 모양을 더 잘 포착하고 새로운 샘플에 더 잘 일반화할 수 있습니다. 이 알고리즘들은 레이블이 있는 점이 매우 적고 레이블이 없는 점이 많을 때 좋은 성능을 낼 수 있습니다.

`y`에서 레이블이 없는 항목

`fit` 메서드로 모델을 훈련할 때 레이블이 있는 데이터와 함께 레이블이 없는 점에 식별자를 할당하는 것이 중요합니다. 이 구현이 사용하는 식별자는 정숫값 \(-1\)입니다. 문자열 레이블의 경우 문자열과 정수를 모두 담을 수 있도록 `y`의 dtype이 object여야 합니다.

참고

준지도 알고리즘이 성능을 높이려면 데이터셋의 분포에 대한 가정이 필요합니다. 자세한 내용은 [여기](https://en.wikipedia.org/wiki/Semi-supervised_learning#Assumptions)를 참고하세요.

예제

- [Semi-supervised Classification on a Text Dataset](https://scikit-learn.org/stable/auto_examples/semi_supervised/plot_semi_supervised_newsgroups.html#sphx-glr-auto-examples-semi-supervised-plot-semi-supervised-newsgroups-py "(sklref에서)")

## 1.14.1. 자가 훈련

이 자가 훈련 구현은 Yarowsky의 [[1]](#id4) 알고리즘에 기반합니다. 이 알고리즘을 사용하면 주어진 지도 분류기가 준지도 분류기로 기능해 레이블이 없는 데이터에서도 학습할 수 있습니다.

[`SelfTrainingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.SelfTrainingClassifier.html#sklearn.semi_supervised.SelfTrainingClassifier "(sklref에서)")는 `predict_proba`를 구현하는 어떤 분류기든 `estimator` 매개변수로 전달해 호출할 수 있습니다. 반복마다 `estimator`는 레이블이 없는 샘플의 레이블을 예측하고, 그 레이블의 부분 집합을 레이블이 있는 데이터셋에 추가합니다.

이 부분 집합의 선택은 선택 기준에 따라 결정됩니다. 예측 확률에 대한 `threshold`를 사용하거나, 예측 확률에 따라 `k_best`개 샘플을 골라 선택할 수 있습니다.

최종 학습에 사용된 레이블과 각 샘플에 레이블이 붙은 반복은 어트리뷰트로 제공됩니다. 선택적 매개변수 `max_iter`는 루프가 최대 몇 번 실행되는지 지정합니다.

`max_iter` 매개변수를 `None`으로 설정하면, 모든 샘플에 레이블이 붙거나 해당 반복에서 새로운 샘플이 선택되지 않을 때까지 알고리즘이 반복됩니다.

참고

자가 훈련 분류기를 사용할 때는 분류기의 [보정](calibration.md#calibration)이 중요합니다.

예제

- [Effect of varying threshold for self-training](https://scikit-learn.org/stable/auto_examples/semi_supervised/plot_self_training_varying_threshold.html#sphx-glr-auto-examples-semi-supervised-plot-self-training-varying-threshold-py "(sklref에서)")
- [Decision boundary of semi-supervised classifiers versus SVM on the Iris dataset](https://scikit-learn.org/stable/auto_examples/semi_supervised/plot_semi_supervised_versus_svm_iris.html#sphx-glr-auto-examples-semi-supervised-plot-semi-supervised-versus-svm-iris-py "(sklref에서)")

참고 문헌

[[1](#id3)]

[“Unsupervised word sense disambiguation rivaling supervised methods”](https://doi.org/10.3115/981658.981684)
David Yarowsky, Proceedings of the 33rd annual meeting on Association for
Computational Linguistics (ACL ‘95). Association for Computational Linguistics,
Stroudsburg, PA, USA, 189-196.

## 1.14.2. 레이블 전파

레이블 전파는 준지도 그래프 추론 알고리즘의 몇 가지 변형을 가리킵니다.

**이 모델에서 사용할 수 있는 몇 가지 기능은 다음과 같습니다.**
  - 분류 작업에 사용
  - 데이터를 다른 차원의 공간에 투영하는 커널 방법

`scikit-learn`은 두 가지 레이블 전파 모델 [`LabelPropagation`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.LabelPropagation.html#sklearn.semi_supervised.LabelPropagation "(sklref에서)")과 [`LabelSpreading`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.LabelSpreading.html#sklearn.semi_supervised.LabelSpreading "(sklref에서)")을 제공합니다. 둘 다 입력 데이터셋의 모든 항목에 대한 유사도 그래프를 구성하는 방식으로 작동합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_label_propagation_structure_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_label_propagation_structure_001.png.webp)](https://scikit-learn.org/stable/auto_examples/semi_supervised/plot_label_propagation_structure.html)

**레이블 전파의 예시:** *레이블이 없는 관측값의 구조가 클래스 구조와 일치하므로, 훈련 세트의 레이블이 없는 관측값으로 클래스 레이블을 전파할 수 있습니다.*

[`LabelPropagation`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.LabelPropagation.html#sklearn.semi_supervised.LabelPropagation "(sklref에서)")과 [`LabelSpreading`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.LabelSpreading.html#sklearn.semi_supervised.LabelSpreading "(sklref에서)")은 그래프의 유사도 행렬을 수정하는 방식과 레이블 분포에 대한 고정(clamping) 효과가 다릅니다. 고정을 사용하면 알고리즘이 레이블이 있는 실제 정답 데이터의 가중치를 어느 정도 바꿀 수 있습니다. [`LabelPropagation`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.LabelPropagation.html#sklearn.semi_supervised.LabelPropagation "(sklref에서)") 알고리즘은 입력 레이블을 완전히 고정(hard clamping)하며, 이는 \(\alpha=0\)을 뜻합니다. 이 고정 인자를 이를테면 \(\alpha=0.2\)로 완화할 수 있습니다. 이는 원래 레이블 분포의 80퍼센트는 항상 유지하되, 알고리즘이 분포에 대한 신뢰도를 20퍼센트 안에서 바꿀 수 있다는 뜻입니다.

[`LabelPropagation`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.LabelPropagation.html#sklearn.semi_supervised.LabelPropagation "(sklref에서)")은 데이터에서 구성한 원시 유사도 행렬을 수정 없이 사용합니다. 반면 [`LabelSpreading`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.LabelSpreading.html#sklearn.semi_supervised.LabelSpreading "(sklref에서)")은 규제 성질이 있는 손실 함수를 최소화하므로 잡음에 더 강건한 경우가 많습니다. 이 알고리즘은 원래 그래프의 수정된 버전에서 반복하며, 정규화된 그래프 라플라시안 행렬을 계산해 간선 가중치를 정규화합니다. 이 절차는 [스펙트럼 군집화](clustering.md#spectral-clustering)에서도 사용됩니다.

레이블 전파 모델에는 두 가지 내장 커널 방법이 있습니다. 커널의 선택은 알고리즘의 확장성과 성능 모두에 영향을 줍니다. 다음 커널을 사용할 수 있습니다.

- rbf (\(\exp(-\gamma |x-y|^2), \gamma > 0\)). \(\gamma\)는 키워드 gamma로 지정합니다.
- knn (\(1[x' \in kNN(x)]\)). \(k\)는 키워드 n_neighbors로 지정합니다.

RBF 커널은 메모리에서 밀집 행렬로 표현되는 완전 연결 그래프를 만듭니다. 이 행렬은 매우 클 수 있으며, 알고리즘의 반복마다 전체 행렬 곱셈 계산을 수행하는 비용과 합쳐져 실행 시간이 감당할 수 없을 만큼 길어질 수 있습니다. 반면 KNN 커널은 메모리를 훨씬 적게 사용하는 희소 행렬을 만들어 실행 시간을 크게 줄일 수 있습니다.

예제

- [Decision boundary of semi-supervised classifiers versus SVM on the Iris dataset](https://scikit-learn.org/stable/auto_examples/semi_supervised/plot_semi_supervised_versus_svm_iris.html#sphx-glr-auto-examples-semi-supervised-plot-semi-supervised-versus-svm-iris-py "(sklref에서)")
- [Label Propagation circles: Learning a complex structure](https://scikit-learn.org/stable/auto_examples/semi_supervised/plot_label_propagation_structure.html#sphx-glr-auto-examples-semi-supervised-plot-label-propagation-structure-py "(sklref에서)")
- [Label Propagation digits: Demonstrating performance](https://scikit-learn.org/stable/auto_examples/semi_supervised/plot_label_propagation_digits.html#sphx-glr-auto-examples-semi-supervised-plot-label-propagation-digits-py "(sklref에서)")
- [Label Propagation digits: Active learning](https://scikit-learn.org/stable/auto_examples/semi_supervised/plot_label_propagation_digits_active_learning.html#sphx-glr-auto-examples-semi-supervised-plot-label-propagation-digits-active-learning-py "(sklref에서)")

참고 문헌

[2] Yoshua Bengio, Olivier Delalleau, Nicolas Le Roux. In Semi-Supervised
Learning (2006), pp. 193-216

[3] Olivier Delalleau, Yoshua Bengio, Nicolas Le Roux. Efficient
Non-Parametric Function Induction in Semi-Supervised Learning. AISTAT 2005
<https://www.gatsby.ucl.ac.uk/aistats/fullpapers/204.pdf>
