<!-- 원문: https://scikit-learn.org/stable/modules/density.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 2.8. 밀도 추정

밀도 추정은 비지도 학습, 특성 공학, 데이터 모델링의 경계에 있습니다. 가장 널리 쓰이고 유용한 밀도 추정 기법으로는 가우스 혼합([`GaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.GaussianMixture.html#sklearn.mixture.GaussianMixture "(sklref에서)")) 같은 혼합 모델과, 커널 밀도 추정([`KernelDensity`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KernelDensity.html#sklearn.neighbors.KernelDensity "(sklref에서)")) 같은 이웃 기반 접근법이 있습니다. 가우스 혼합은 비지도 군집화 방식으로도 유용하므로 [군집화](clustering.md#clustering)의 맥락에서 더 자세히 설명합니다.

밀도 추정은 매우 단순한 개념이며, 대부분의 사람은 이미 널리 쓰이는 밀도 추정 기법 하나인 히스토그램에 익숙합니다.

## 2.8.1. 밀도 추정: 히스토그램

히스토그램은 구간을 정의하고 각 구간 안의 데이터 포인트 수를 집계하는 간단한 데이터 시각화입니다. 히스토그램의 예는 다음 그림의 왼쪽 위 패널에서 볼 수 있습니다.

**[![hist_to_kde](../../../scikit-learn/_images/sphx_glr_plot_kde_1d_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_kde_1d.html)**

하지만 히스토그램의 큰 문제는 구간화의 선택이 결과 시각화에 지나치게 큰 영향을 줄 수 있다는 것입니다. 위 그림의 오른쪽 위 패널을 살펴보세요. 같은 데이터에 대한 히스토그램이지만 구간이 오른쪽으로 이동되어 있습니다. 두 시각화의 결과는 완전히 다르게 보이며, 데이터를 다르게 해석하게 만들 수 있습니다.

직관적으로 히스토그램은 점마다 블록 하나를 쌓은 더미로 생각할 수도 있습니다. 적절한 격자 공간에 블록을 쌓으면 히스토그램이 됩니다. 하지만 블록을 규칙적인 격자에 쌓는 대신 각 블록의 중심을 그 블록이 나타내는 점에 맞추고 각 위치에서 총 높이를 합하면 어떨까요? 이 발상이 왼쪽 아래의 시각화로 이어집니다. 히스토그램만큼 깔끔하지는 않을 수 있지만, 데이터가 블록의 위치를 결정하므로 기저 데이터를 훨씬 더 잘 표현합니다.

이 시각화는 *커널 밀도 추정*의 한 예로, 이 경우 톱햇(top-hat) 커널(즉 각 점에 놓인 사각형 블록)을 사용합니다. 더 매끄러운 커널을 사용하면 더 매끄러운 분포를 얻을 수 있습니다. 오른쪽 아래 그래프는 각 점이 가우스 곡선을 총합에 기여하는 가우스 커널 밀도 추정을 보여 줍니다. 그 결과 데이터에서 도출된 매끄러운 밀도 추정값을 얻으며, 이는 점의 분포에 대한 강력한 비모수적 모델로 기능합니다.

## 2.8.2. 커널 밀도 추정

scikit-learn의 커널 밀도 추정은 효율적인 쿼리를 위해 Ball Tree나 KD Tree(이에 관한 설명은 [최근접 이웃](neighbors.md#neighbors) 참고)를 사용하는 [`KernelDensity`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KernelDensity.html#sklearn.neighbors.KernelDensity "(sklref에서)") 추정기에 구현되어 있습니다. 위 예에서는 간단하게 1차원 데이터셋을 사용하지만, 커널 밀도 추정은 어떤 차원 수에서도 수행할 수 있습니다. 다만 실제로는 차원의 저주 때문에 고차원에서 성능이 저하됩니다.

다음 그림에서는 이봉 분포에서 점 100개를 추출하고, 세 가지 커널에 대한 커널 밀도 추정값을 보여 줍니다.

**[![kde_1d_distribution](../../../scikit-learn/_images/sphx_glr_plot_kde_1d_003.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_kde_1d.html)**

커널 모양이 결과 분포의 매끄러움에 어떤 영향을 주는지 분명하게 알 수 있습니다. scikit-learn의 커널 밀도 추정기는 다음과 같이 사용할 수 있습니다.

```python
>>> from sklearn.neighbors import KernelDensity
>>> import numpy as np
>>> X = np.array([[-1, -1], [-2, -1], [-3, -2], [1, 1], [2, 1], [3, 2]])
>>> kde = KernelDensity(kernel='gaussian', bandwidth=0.2).fit(X)
>>> kde.score_samples(X)
array([-0.41075698, -0.41075698, -0.41076071, -0.41075698, -0.41075698,
       -0.41076071])
```

여기서는 위에서 본 것처럼 `kernel='gaussian'`을 사용했습니다. 수학적으로 커널은 대역폭 매개변수 \(h\)로 제어되는 양의 함수 \(K(x;h)\)입니다. 이 커널 형태가 주어지면, 점의 그룹 \(x_i; i=1, \cdots, N\) 안의 점 \(y\)에서의 밀도 추정값은 다음과 같습니다.

\[\rho_K(y) = \sum_{i=1}^{N} K(y - x_i; h)\]

여기서 대역폭은 결과의 편향과 분산 사이의 절충을 제어하는 평활화 매개변수로 작용합니다. 대역폭이 크면 매우 매끄러운(즉 편향이 큰) 밀도 분포가 됩니다. 대역폭이 작으면 매끄럽지 않은(즉 분산이 큰) 밀도 분포가 됩니다.

`bandwidth` 매개변수는 이 평활화를 제어합니다. 이 매개변수는 직접 설정하거나 Scott의 추정 방법과 Silverman의 추정 방법을 사용할 수 있습니다.

[`KernelDensity`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KernelDensity.html#sklearn.neighbors.KernelDensity "(sklref에서)")는 다음 그림에 나온 일반적인 커널 형태를 여러 개 구현합니다.

**[![kde_kernels](../../../scikit-learn/_images/sphx_glr_plot_kde_1d_002.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_kde_1d.html)**

커널의 수학적 표현

이 커널들의 형태는 다음과 같습니다.

- 가우스 커널(`kernel = 'gaussian'`)

  \(K(x; h) \propto \exp(- \frac{x^2}{2h^2} )\)
- 톱햇 커널(`kernel = 'tophat'`)

  \(x < h\)이면 \(K(x; h) \propto 1\)
- 예파네치니코프 커널(`kernel = 'epanechnikov'`)

  \(K(x; h) \propto 1 - \frac{x^2}{h^2}\)
- 지수 커널(`kernel = 'exponential'`)

  \(K(x; h) \propto \exp(-x/h)\)
- 선형 커널(`kernel = 'linear'`)

  \(x < h\)이면 \(K(x; h) \propto 1 - x/h\)
- 코사인 커널(`kernel = 'cosine'`)

  \(x < h\)이면 \(K(x; h) \propto \cos(\frac{\pi x}{2h})\)

커널 밀도 추정기는 유효한 어떤 거리 척도와도 함께 사용할 수 있지만(사용할 수 있는 거리 척도의 목록은 [`DistanceMetric`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.DistanceMetric.html#sklearn.metrics.DistanceMetric "(sklref에서)") 참고), 결과는 유클리드 거리 척도에 대해서만 올바르게 정규화됩니다. 특히 유용한 거리 척도 하나는 구면 위의 점 사이의 각거리를 측정하는 [하버사인 거리](https://en.wikipedia.org/wiki/Haversine_formula)입니다. 다음은 지리 공간 데이터의 시각화, 이 경우 남아메리카 대륙에서 서로 다른 두 종의 관측 분포를 시각화하는 데 커널 밀도 추정을 사용한 예입니다.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_species_kde_001.png)**

커널 밀도 추정의 또 다른 유용한 응용은 데이터셋의 비모수적 생성 모델을 학습해 이 생성 모델에서 새로운 샘플을 효율적으로 추출하는 것입니다. 다음은 데이터의 PCA 투영에서 학습한 가우스 커널을 사용해, 이 과정으로 새로운 손글씨 숫자 집합을 만드는 예입니다.

**[![digits_kde](../../../scikit-learn/_images/sphx_glr_plot_digits_kde_sampling_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neighbors/plot_digits_kde_sampling.html)**

“새로운” 데이터는 입력 데이터의 선형 결합으로 이루어지며, 가중치는 KDE 모델에 따라 확률적으로 추출됩니다.

예제

- [Simple 1D Kernel Density Estimation](https://scikit-learn.org/stable/auto_examples/neighbors/plot_kde_1d.html#sphx-glr-auto-examples-neighbors-plot-kde-1d-py "(sklref에서)"): 1차원에서 간단한 커널 밀도 추정값 계산하기.
- [Kernel Density Estimation](https://scikit-learn.org/stable/auto_examples/neighbors/plot_digits_kde_sampling.html#sphx-glr-auto-examples-neighbors-plot-digits-kde-sampling-py "(sklref에서)"): 커널 밀도 추정을 사용해 손글씨 숫자 데이터의 생성 모델을 학습하고 이 모델에서 새로운 샘플을 추출하는 예.
- [Kernel Density Estimate of Species Distributions](https://scikit-learn.org/stable/auto_examples/neighbors/plot_species_kde.html#sphx-glr-auto-examples-neighbors-plot-species-kde-py "(sklref에서)"): 하버사인 거리 척도를 사용하는 커널 밀도 추정으로 지리 공간 데이터를 시각화하는 예
