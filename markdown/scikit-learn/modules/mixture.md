<!-- 원문: https://scikit-learn.org/stable/modules/mixture.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 2.1. 가우스 혼합 모델

`sklearn.mixture`는 (대각, 구형, 공유, 전체 공분산 행렬을 지원하는) 가우스 혼합 모델을 학습하고, 모델에서 샘플을 추출하고, 데이터에서 모델을 추정할 수 있게 해 주는 패키지입니다. 적절한 성분 수를 결정하는 데 도움을 주는 기능도 제공됩니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gmm_pdf_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gmm_pdf_001.png.webp)](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm_pdf.html)

**성분이 두 개인 가우스 혼합 모델:** *데이터 포인트와 모델의 등확률면.*

가우스 혼합 모델은 모든 데이터 포인트가 매개변수를 모르는 유한한 수의 가우스 분포의 혼합에서 생성되었다고 가정하는 확률적 모델입니다. 혼합 모델은 데이터의 공분산 구조와 잠재 가우스 분포의 중심에 관한 정보를 포함하도록 k-평균 군집화를 일반화한 것으로 생각할 수 있습니다.

scikit-learn은 가우스 혼합 모델을 추정하는 여러 클래스를 구현하며, 이들은 아래에 자세히 설명하는 서로 다른 추정 전략에 해당합니다.

## 2.1.1. 가우스 혼합

[`GaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.GaussianMixture.html#sklearn.mixture.GaussianMixture "(sklref에서)") 객체는 가우스 혼합 모델을 학습시키기 위한 [기댓값 최대화](#expectation-maximization)(EM) 알고리즘을 구현합니다. 다변량 모델의 신뢰 타원체를 그리고, 베이즈 정보 기준을 계산해 데이터의 클러스터 수를 평가할 수도 있습니다. 훈련 데이터에서 가우스 혼합 모델을 학습하는 [`GaussianMixture.fit`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.GaussianMixture.html#sklearn.mixture.GaussianMixture.fit "(sklref에서)") 메서드가 제공됩니다. 테스트 데이터가 주어지면 [`GaussianMixture.predict`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.GaussianMixture.html#sklearn.mixture.GaussianMixture.predict "(sklref에서)") 메서드를 사용해 각 샘플에 그 샘플이 속할 확률이 가장 높은 가우스 분포를 할당할 수 있습니다.

[`GaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.GaussianMixture.html#sklearn.mixture.GaussianMixture "(sklref에서)")에는 추정된 여러 클래스의 공분산을 제약하는 여러 옵션, 즉 구형, 대각, 공유, 전체 공분산이 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gmm_covariances_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gmm_covariances_001.png.webp)](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm_covariances.html)

예제

- iris 데이터셋에서 가우스 혼합을 군집화로 사용하는 예는 [GMM covariances](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm_covariances.html#sphx-glr-auto-examples-mixture-plot-gmm-covariances-py "(sklref에서)")를 참고하세요.
- 밀도 추정을 그래프로 그리는 예는 [Density Estimation for a Gaussian mixture](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm_pdf.html#sphx-glr-auto-examples-mixture-plot-gmm-pdf-py "(sklref에서)")를 참고하세요.

GaussianMixture 클래스의 장단점

장점

**속도:**
  혼합 모델을 학습하는 가장 빠른 알고리즘입니다

**중립성:**
  이 알고리즘은 가능도만 최대화하므로 평균을 0 쪽으로 편향시키지 않고, 클러스터 크기가 (적용될 수도 있고 아닐 수도 있는) 특정한 구조를 갖도록 편향시키지도 않습니다.

단점

**특이성:**
  혼합 성분별 점의 수가 충분하지 않으면 공분산 행렬을 추정하기가 어려워지며, 공분산을 인위적으로 규제하지 않는 한 알고리즘이 발산해 가능도가 무한대인 해를 찾는 것으로 알려져 있습니다.

**성분의 수:**
  이 알고리즘은 항상 사용할 수 있는 모든 성분을 사용하므로, 외부 단서가 없을 때 사용할 성분 수를 결정하려면 따로 떼어 둔 데이터나 정보 이론 기준이 필요합니다.

고전적인 가우스 혼합 모델에서 성분 수 선택하기

BIC 기준을 사용하면 가우스 혼합의 성분 수를 효율적으로 선택할 수 있습니다. 이론적으로는 점근적 상황에서만(즉 데이터가 많이 있고 데이터가 실제로 가우스 분포의 혼합에서 i.i.d.로 생성되었다고 가정할 때만) 참 성분 수를 복원합니다. [변분 베이즈 가우스 혼합](#bgmm)을 사용하면 가우스 혼합 모델의 성분 수를 지정하지 않아도 됩니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gmm_selection_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gmm_selection_002.png.webp)](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm_selection.html)

예제

- 고전적인 가우스 혼합으로 수행하는 모델 선택의 예는 [Gaussian Mixture Model Selection](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm_selection.html#sphx-glr-auto-examples-mixture-plot-gmm-selection-py "(sklref에서)")를 참고하세요.

추정 알고리즘 기댓값 최대화

레이블이 없는 데이터에서 가우스 혼합 모델을 학습할 때의 주된 어려움은 보통 어떤 점이 어떤 잠재 성분에서 왔는지 모른다는 것입니다(이 정보가 있다면 각 점 집합에 별도의 가우스 분포를 적합시키기가 매우 쉬워집니다). [기댓값 최대화](https://en.wikipedia.org/wiki/Expectation%E2%80%93maximization_algorithm)는 반복 과정으로 이 문제를 우회하는, 이론적 기반이 탄탄한 통계 알고리즘입니다. 먼저 무작위 성분(데이터 포인트를 중심으로 무작위로 정하거나, k-평균으로 학습하거나, 단순히 원점 주위에 정규 분포시킨 것)을 가정하고 각 점에 대해 모델의 각 성분에서 생성되었을 확률을 계산합니다. 그런 다음 그 할당이 주어졌을 때 데이터의 가능도를 최대화하도록 매개변수를 조정합니다. 이 과정을 반복하면 항상 국소 최적점으로 수렴하는 것이 보장됩니다.

초기화 방법 선택하기

모델 성분의 초기 중심을 생성하기 위해 (사용자가 정의한 초기 평균을 입력하는 것 외에도) 네 가지 초기화 방법 중에서 선택할 수 있습니다.

**k-means(기본값)**
  전통적인 k-평균 군집화 알고리즘을 적용합니다. 다른 초기화 방법에 비해 계산 비용이 많이 들 수 있습니다.

**k-means++**
  k-평균 군집화의 초기화 방법인 k-means++를 사용합니다. 첫 번째 중심은 데이터에서 무작위로 고릅니다. 이후의 중심은 기존 중심에서 더 멀리 떨어진 점을 선호하는, 데이터의 가중 분포에서 선택합니다. k-means++는 k-평균의 기본 초기화이므로 전체 k-평균을 실행하는 것보다 빠르지만, 성분이 많은 큰 데이터셋에서는 여전히 상당한 시간이 걸릴 수 있습니다.

**random_from_data**
  입력 데이터에서 무작위 데이터 포인트를 초기 중심으로 고릅니다. 매우 빠른 초기화 방법이지만, 선택된 점들이 서로 너무 가까우면 수렴하지 않는 결과가 나올 수 있습니다.

**random**
  모든 데이터의 평균에서 조금 떨어진 작은 섭동으로 중심을 선택합니다. 이 방법은 간단하지만 모델이 수렴하는 데 더 오래 걸릴 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gmm_init_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gmm_init_001.png.webp)](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm_init.html)

예제

- 가우스 혼합에서 여러 초기화를 사용하는 예는 [GMM Initialization Methods](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm_init.html#sphx-glr-auto-examples-mixture-plot-gmm-init-py "(sklref에서)")를 참고하세요.

## 2.1.2. 변분 베이즈 가우스 혼합

[`BayesianGaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.BayesianGaussianMixture.html#sklearn.mixture.BayesianGaussianMixture "(sklref에서)") 객체는 변분 추론 알고리즘을 사용하는 가우스 혼합 모델의 변형을 구현합니다. API는 [`GaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.GaussianMixture.html#sklearn.mixture.GaussianMixture "(sklref에서)")가 정의하는 것과 비슷합니다.

**추정 알고리즘: 변분 추론**

변분 추론은 데이터 가능도 대신 (사전 분포를 포함한) 모델 증거의 하한을 최대화하는, 기댓값 최대화의 확장입니다. 변분 방법의 원리는 기댓값 최대화와 같습니다(즉 둘 다 각 점이 각 혼합에서 생성되었을 확률을 찾는 것과 이렇게 할당된 점에 혼합을 적합시키는 것을 번갈아 하는 반복 알고리즘입니다). 하지만 변분 방법은 사전 분포의 정보를 통합해 규제를 추가합니다. 이렇게 하면 기댓값 최대화 해에서 흔히 나타나는 특이성을 피할 수 있지만, 모델에 미묘한 편향이 생깁니다. 추론은 눈에 띄게 느린 경우가 많지만, 보통 사용이 비현실적일 정도는 아닙니다.

베이즈 방식이라는 특성 때문에 변분 알고리즘에는 기댓값 최대화보다 더 많은 하이퍼파라미터가 필요하며, 그중 가장 중요한 것은 집중도 매개변수 `weight_concentration_prior`입니다. 집중도 사전값을 작게 지정하면 모델은 대부분의 가중치를 소수의 성분에 두고 나머지 성분의 가중치를 0에 매우 가깝게 설정합니다. 집중도 사전값이 크면 혼합에서 더 많은 수의 성분이 활성화될 수 있습니다.

[`BayesianGaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.BayesianGaussianMixture.html#sklearn.mixture.BayesianGaussianMixture "(sklref에서)") 클래스의 매개변수 구현은 가중치 분포에 대해 두 가지 유형의 사전 분포, 즉 디리클레 분포를 사용하는 유한 혼합 모델과 디리클레 과정을 사용하는 무한 혼합 모델을 제공합니다. 실제로 디리클레 과정 추론 알고리즘은 근사되며, 최대 성분 수가 고정된 절단 분포(막대 자르기(stick-breaking) 표현이라고 함)를 사용합니다. 실제로 사용되는 성분의 수는 거의 항상 데이터에 따라 달라집니다.

다음 그림은 여러 `weight_concentration_prior` 값에 대해 가중치 집중도 사전 분포의 유형(매개변수 `weight_concentration_prior_type`)에 따라 얻은 결과를 비교합니다. 여기서 `weight_concentration_prior` 매개변수의 값이 활성 성분의 유효 개수에 큰 영향을 준다는 것을 볼 수 있습니다. 또한 사전 분포의 유형이 ‘dirichlet_distribution’일 때는 가중치 집중도 사전값이 클수록 가중치가 더 균일해지지만, (기본값인) ‘dirichlet_process’ 유형에서는 반드시 그렇지는 않다는 것도 알 수 있습니다.

**[![plot_bgmm](../../../scikit-learn/_images/sphx_glr_plot_concentration_prior_001.png.webp)](https://scikit-learn.org/stable/auto_examples/mixture/plot_concentration_prior.html) [![plot_dpgmm](../../../scikit-learn/_images/sphx_glr_plot_concentration_prior_002.png.webp)](https://scikit-learn.org/stable/auto_examples/mixture/plot_concentration_prior.html)**

아래 예는 성분 수가 고정된 가우스 혼합 모델과 디리클레 과정 사전 분포를 사용하는 변분 가우스 혼합 모델을 비교합니다. 여기서는 클러스터 2개로 이루어진 데이터셋에 성분 5개인 고전적인 가우스 혼합을 학습시킵니다. 디리클레 과정 사전 분포를 사용하는 변분 가우스 혼합은 스스로 성분을 2개로 제한할 수 있는 반면, 가우스 혼합은 사용자가 미리 설정해야 하는 고정된 성분 수로 데이터를 적합시킨다는 것을 볼 수 있습니다. 이 경우 사용자는 이 토이 데이터셋의 실제 생성 분포와 맞지 않는 `n_components=5`를 선택했습니다. 관측값이 매우 적으면 디리클레 과정 사전 분포를 사용하는 변분 가우스 혼합 모델이 보수적인 태도를 취해 성분 하나만 적합시킬 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gmm_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gmm_001.png.webp)](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm.html)

다음 그림에서는 가우스 혼합으로 잘 묘사되지 않는 데이터셋을 적합시킵니다. [`BayesianGaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.BayesianGaussianMixture.html#sklearn.mixture.BayesianGaussianMixture "(sklref에서)")의 매개변수인 `weight_concentration_prior`를 조정하면 이 데이터를 적합시키는 데 사용하는 성분의 수를 제어할 수 있습니다. 마지막 두 그래프에는 결과로 얻은 두 혼합에서 생성한 무작위 표본도 제시합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gmm_sin_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gmm_sin_001.png.webp)](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm_sin.html)

예제

- [`GaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.GaussianMixture.html#sklearn.mixture.GaussianMixture "(sklref에서)")와 [`BayesianGaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.BayesianGaussianMixture.html#sklearn.mixture.BayesianGaussianMixture "(sklref에서)") 모두의 신뢰 타원체를 그리는 예는 [Gaussian Mixture Model Ellipsoids](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm.html#sphx-glr-auto-examples-mixture-plot-gmm-py "(sklref에서)")를 참고하세요.
- [Gaussian Mixture Model Sine Curve](https://scikit-learn.org/stable/auto_examples/mixture/plot_gmm_sin.html#sphx-glr-auto-examples-mixture-plot-gmm-sin-py "(sklref에서)")는 [`GaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.GaussianMixture.html#sklearn.mixture.GaussianMixture "(sklref에서)")와 [`BayesianGaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.BayesianGaussianMixture.html#sklearn.mixture.BayesianGaussianMixture "(sklref에서)")를 사용해 사인파를 적합시키는 것을 보여 줍니다.
- 여러 `weight_concentration_prior` 매개변수 값에 대해 서로 다른 `weight_concentration_prior_type`을 사용하는 [`BayesianGaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.BayesianGaussianMixture.html#sklearn.mixture.BayesianGaussianMixture "(sklref에서)")의 신뢰 타원체를 그리는 예는 [Concentration Prior Type Analysis of Variation Bayesian Gaussian Mixture](https://scikit-learn.org/stable/auto_examples/mixture/plot_concentration_prior.html#sphx-glr-auto-examples-mixture-plot-concentration-prior-py "(sklref에서)")를 참고하세요.

BayesianGaussianMixture를 사용한 변분 추론의 장단점

장점

**자동 선택:**
  `weight_concentration_prior`가 충분히 작고 `n_components`가 모델에 필요한 것보다 크면, 변분 베이즈 혼합 모델은 일부 혼합 가중치 값을 0에 가깝게 설정하는 자연스러운 경향이 있습니다. 이 덕분에 모델이 적절한 유효 성분 수를 자동으로 선택하게 할 수 있습니다. 이 수의 상한만 제공하면 됩니다. 하지만 “이상적인” 활성 성분 수는 애플리케이션에 크게 좌우되며, 데이터 탐색 상황에서는 보통 명확하게 정의되지 않습니다.

**매개변수의 수에 덜 민감함:**
  유한 모델은 거의 항상 모든 성분을 최대한 사용하므로 성분 수에 따라 크게 다른 해를 만듭니다. 반면 디리클레 과정 사전 분포를 사용하는 변분 추론(`weight_concentration_prior_type='dirichlet_process'`)은 매개변수를 바꾸어도 크게 달라지지 않으므로 더 안정적이고 조정이 덜 필요합니다.

**규제:**
  사전 정보를 포함하므로 변분 해에는 기댓값 최대화 해보다 병리적인 특수 사례가 적습니다.

단점

**속도:**
  변분 추론에 필요한 추가 매개변수화 때문에 추론이 느려지지만, 크게 느려지지는 않습니다.

**하이퍼파라미터:**
  이 알고리즘에는 교차 검증을 통한 실험적 조정이 필요할 수 있는 추가 하이퍼파라미터가 필요합니다.

**편향:**
  추론 알고리즘에는 (그리고 디리클레 과정을 사용한다면 그 과정에도) 암묵적인 편향이 많으며, 이 편향과 데이터가 맞지 않을 때는 유한 혼합을 사용해 더 나은 모델을 적합시킬 수 있을지도 모릅니다.

### 2.1.2.1. 디리클레 과정

여기서는 디리클레 과정 혼합에 대한 변분 추론 알고리즘을 설명합니다. 디리클레 과정은 *분할의 수가 무한하고 한계가 없는 군집화*에 대한 사전 확률 분포입니다. 변분 기법을 사용하면 유한 가우스 혼합 모델에 비해 추론 시간에서 거의 손해를 보지 않고 이 사전 구조를 가우스 혼합 모델에 포함할 수 있습니다.

중요한 질문은 디리클레 과정이 어떻게 무한하고 한계가 없는 수의 클러스터를 사용하면서도 일관성을 유지할 수 있는가입니다. 완전한 설명은 이 안내서의 범위를 벗어나지만, [막대 자르기 과정](https://en.wikipedia.org/wiki/Dirichlet_process#The_stick-breaking_process)이라는 비유를 떠올리면 이해하는 데 도움이 됩니다. 막대 자르기 과정은 디리클레 과정의 생성 과정을 설명하는 이야기입니다. 단위 길이의 막대로 시작해 각 단계에서 남은 막대의 일부를 잘라 냅니다. 매번 막대 조각의 길이를 혼합의 한 그룹에 속하는 점의 비율에 대응시킵니다. 마지막에는 무한 혼합을 나타내기 위해, 마지막으로 남은 막대 조각을 다른 모든 그룹에 속하지 않는 점의 비율에 대응시킵니다. 각 조각의 길이는 집중도 매개변수에 비례하는 확률을 갖는 확률 변수입니다. 집중도 값이 작으면 단위 길이를 더 큰 막대 조각으로 나눕니다(더 집중된 분포를 정의함). 집중도 값이 크면 더 작은 막대 조각을 만듭니다(가중치가 0이 아닌 성분의 수가 늘어남).

디리클레 과정에 대한 변분 추론 기법은 여전히 이 무한 혼합 모델의 유한 근사로 작업하지만, 사용할 성분의 수를 미리 지정하는 대신 집중도 매개변수와 혼합 성분 수의 상한만 지정하면 됩니다(이 상한이 “참” 성분 수보다 크다고 가정하면, 상한은 실제로 사용되는 성분의 수가 아니라 알고리즘 복잡도에만 영향을 줍니다).
