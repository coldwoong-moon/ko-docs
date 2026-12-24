<!-- 원문: https://scikit-learn.org/stable/modules/neural_networks_unsupervised.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 2.9. 신경망 모델(비지도)

## 2.9.1. 제한된 볼츠만 머신

제한된 볼츠만 머신(RBM)은 확률적 모델에 기반한 비지도 비선형 특성 학습기입니다. RBM이나 RBM의 계층이 추출한 특성을 선형 SVM이나 퍼셉트론 같은 선형 분류기에 입력하면 좋은 결과를 내는 경우가 많습니다.

이 모델은 입력의 분포에 대해 가정합니다. 현재 scikit-learn은 [`BernoulliRBM`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.BernoulliRBM.html#sklearn.neural_network.BernoulliRBM "(sklref에서)")만 제공하며, 이는 입력이 이진값이거나 각각 특정 특성이 켜질 확률을 인코딩하는 0과 1 사이의 값이라고 가정합니다.

RBM은 특정한 그래프 모델을 사용해 데이터의 가능도를 최대화하려고 합니다. 사용하는 매개변수 학습 알고리즘([확률적 최대 가능도](#sml))은 표현이 입력 데이터에서 멀리 벗어나는 것을 막아 흥미로운 규칙성을 포착하게 하지만, 작은 데이터셋에는 덜 유용하고 밀도 추정에는 보통 유용하지 않게 만듭니다.

이 방법은 독립적인 RBM의 가중치로 심층 신경망을 초기화하는 데 널리 쓰이게 되었습니다. 이 방법을 비지도 사전 훈련이라고 합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_rbm_logistic_classification_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_rbm_logistic_classification_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neural_networks/plot_rbm_logistic_classification.html)

예제

- [Restricted Boltzmann Machine features for digit classification](https://scikit-learn.org/stable/auto_examples/neural_networks/plot_rbm_logistic_classification.html#sphx-glr-auto-examples-neural-networks-plot-rbm-logistic-classification-py "(sklref에서)")

### 2.9.1.1. 그래프 모델과 매개변수화

RBM의 그래프 모델은 완전 연결된 이분 그래프입니다.

![../../../../scikit-learn/_images/rbm_graph.png](../../../scikit-learn/_images/rbm_graph.png)

노드는 확률 변수로, 그 상태는 연결된 다른 노드의 상태에 따라 달라집니다. 따라서 모델은 연결의 가중치와, 각 가시 유닛과 은닉 유닛에 하나씩 있는 절편(편향) 항으로 매개변수화됩니다. 절편 항은 그림을 단순하게 하기 위해 생략했습니다.

에너지 함수는 결합 할당의 품질을 측정합니다.

\[E(\mathbf{v}, \mathbf{h}) = -\sum_i \sum_j w_{ij}v_ih_j - \sum_i b_iv_i
- \sum_j c_jh_j\]

위 공식에서 \(\mathbf{b}\)와 \(\mathbf{c}\)는 각각 가시층과 은닉층의 절편 벡터입니다. 모델의 결합 확률은 에너지로 정의됩니다.

\[P(\mathbf{v}, \mathbf{h}) = \frac{e^{-E(\mathbf{v}, \mathbf{h})}}{Z}\]

*제한된*이라는 말은 은닉 유닛 사이 또는 가시 유닛 사이의 직접적인 상호작용을 금지하는 모델의 이분 구조를 가리킵니다. 즉 다음과 같은 조건부 독립을 가정합니다.

\[\begin{split}h_i \bot h_j | \mathbf{v} \\
v_i \bot v_j | \mathbf{h}\end{split}\]

이분 구조 덕분에 추론에 효율적인 블록 깁스 샘플링을 사용할 수 있습니다.

### 2.9.1.2. 베르누이 제한된 볼츠만 머신

[`BernoulliRBM`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.BernoulliRBM.html#sklearn.neural_network.BernoulliRBM "(sklref에서)")에서 모든 유닛은 이진 확률적 유닛입니다. 즉 입력 데이터는 이진이거나, 가시 유닛이 켜지거나 꺼질 확률을 나타내는 0과 1 사이의 실숫값이어야 합니다. 이는 어떤 픽셀이 활성화되어 있고 어떤 픽셀이 그렇지 않은지가 관심사인 문자 인식에 좋은 모델입니다. 자연 장면의 이미지에는 배경, 깊이, 그리고 이웃한 픽셀이 같은 값을 갖는 경향 때문에 더 이상 적합하지 않습니다.

각 유닛의 조건부 확률 분포는 유닛이 받는 입력에 대한 로지스틱 시그모이드 활성화 함수로 주어집니다.

\[\begin{split}P(v_i=1|\mathbf{h}) = \sigma(\sum_j w_{ij}h_j + b_i) \\
P(h_i=1|\mathbf{v}) = \sigma(\sum_i w_{ij}v_i + c_j)\end{split}\]

여기서 \(\sigma\)는 로지스틱 시그모이드 함수입니다.

\[\sigma(x) = \frac{1}{1 + e^{-x}}\]

### 2.9.1.3. 확률적 최대 가능도 학습

[`BernoulliRBM`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.BernoulliRBM.html#sklearn.neural_network.BernoulliRBM "(sklref에서)")에 구현된 훈련 알고리즘은 확률적 최대 가능도(Stochastic Maximum Likelihood, SML) 또는 지속적 대조 발산(Persistent Contrastive Divergence, PCD)이라고 합니다. 데이터 가능도의 형태 때문에 최대 가능도를 직접 최적화하는 것은 실행 불가능합니다.

\[\log P(v) = \log \sum_h e^{-E(v, h)} - \log \sum_{x, y} e^{-E(x, y)}\]

위 식은 단순하게 훈련 예제 하나에 대해 쓴 것입니다. 가중치에 대한 그레이디언트는 위 항들에 대응하는 두 항으로 이루어집니다. 이들은 각각의 부호 때문에 보통 양의 그레이디언트와 음의 그레이디언트라고 합니다. 이 구현에서는 샘플의 미니배치에 걸쳐 그레이디언트를 추정합니다.

로그 가능도를 최대화할 때 양의 그레이디언트는 모델이 관측된 훈련 데이터와 양립하는 은닉 상태를 선호하게 합니다. RBM의 이분 구조 덕분에 이는 효율적으로 계산할 수 있습니다. 하지만 음의 그레이디언트는 계산하기 어렵습니다. 그 목표는 모델이 선호하는 결합 상태의 에너지를 낮추어 모델이 데이터에 충실하게 하는 것입니다. 이는 블록 깁스 샘플링을 사용하는 마르코프 연쇄 몬테카를로로 근사할 수 있으며, 연쇄가 섞일 때까지 \(v\)와 \(h\) 중 하나가 주어졌을 때 나머지를 반복적으로 추출합니다. 이렇게 생성된 샘플을 환상 입자(fantasy particle)라고도 합니다. 이 방법은 비효율적이며 마르코프 연쇄가 섞였는지 판단하기도 어렵습니다.

대조 발산 방법은 보통 1까지도 되는 적은 반복 횟수 \(k\)다음에 연쇄를 멈추도록 제안합니다. 이 방법은 빠르고 분산이 작지만, 샘플이 모델 분포에서 멀리 떨어져 있습니다.

지속적 대조 발산은 이 문제를 해결합니다. 그레이디언트가 필요할 때마다 새로운 연쇄를 시작해 깁스 샘플링을 한 단계만 수행하는 대신, PCD에서는 가중치를 갱신할 때마다 깁스 단계를 \(k\)번 갱신하는 여러 연쇄(환상 입자)를 유지합니다. 이렇게 하면 입자가 공간을 더 철저하게 탐색할 수 있습니다.

참고 문헌

- [“A fast learning algorithm for deep belief nets”](https://www.cs.toronto.edu/~hinton/absps/fastnc.pdf),
  G. Hinton, S. Osindero, Y.-W. Teh, 2006
- [“Training Restricted Boltzmann Machines using Approximations to
  the Likelihood Gradient”](https://www.cs.toronto.edu/~tijmen/pcd/pcd.pdf),
  T. Tieleman, 2008
