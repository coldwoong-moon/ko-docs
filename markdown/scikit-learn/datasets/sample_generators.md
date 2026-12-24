<!-- 원문: https://scikit-learn.org/stable/datasets/sample_generators.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 9.3. 생성된 데이터셋

또한 scikit-learn에는 크기와 복잡도를 제어한 인공 데이터셋을 만드는 데 사용할 수 있는 다양한 무작위 샘플 생성기가 있습니다.

## 9.3.1. 분류와 군집화를 위한 생성기

이 생성기들은 특성의 행렬과 그에 해당하는 이산 타깃을 만듭니다.

### 9.3.1.1. 단일 레이블

[`make_blobs`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_blobs.html#sklearn.datasets.make_blobs "(sklref에서)")는 각 클래스를 정규 분포를 따르는 점의 클러스터 하나에 할당해 다중 클래스 데이터셋을 만듭니다. 각 클러스터의 중심과 표준 편차를 제어할 수 있습니다. 이 데이터셋은 군집화를 보여 주는 데 사용됩니다.

```python
import matplotlib.pyplot as plt
from sklearn.datasets import make_blobs

X, y = make_blobs(centers=3, cluster_std=0.5, random_state=0)

plt.scatter(X[:, 0], X[:, 1], c=y)
plt.title("Three normally-distributed clusters")
plt.show()
```

[![../../../../scikit-learn/_images/sample_generators-1.png.webp](../../../scikit-learn/_images/sample_generators-1.png.webp)](../../../scikit-learn/_images/sample_generators-1.png.webp)

[`make_classification`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_classification.html#sklearn.datasets.make_classification "(sklref에서)")도 다중 클래스 데이터셋을 만들지만, 상관되거나 중복되거나 유용한 정보가 없는 특성, 클래스당 여러 개의 가우스 클러스터, 특성 공간의 선형 변환으로 잡음을 도입하는 데 특화되어 있습니다.

```python
import matplotlib.pyplot as plt
from sklearn.datasets import make_classification

fig, axs = plt.subplots(1, 3, figsize=(12, 4), sharey=True, sharex=True)
titles = ["Two classes,\none informative feature,\none cluster per class",
          "Two classes,\ntwo informative features,\ntwo clusters per class",
          "Three classes,\ntwo informative features,\none cluster per class"]
params = [
    {"n_informative": 1, "n_clusters_per_class": 1, "n_classes": 2},
    {"n_informative": 2, "n_clusters_per_class": 2, "n_classes": 2},
    {"n_informative": 2, "n_clusters_per_class": 1, "n_classes": 3}
]

for i, param in enumerate(params):
    X, Y = make_classification(n_features=2, n_redundant=0, random_state=1, **param)
    axs[i].scatter(X[:, 0], X[:, 1], c=Y)
    axs[i].set_title(titles[i])

plt.tight_layout()
plt.show()
```

[![../../../../scikit-learn/_images/sample_generators-2.png.webp](../../../scikit-learn/_images/sample_generators-2.png.webp)](../../../scikit-learn/_images/sample_generators-2.png.webp)

[`make_gaussian_quantiles`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_gaussian_quantiles.html#sklearn.datasets.make_gaussian_quantiles "(sklref에서)")는 단일 가우스 클러스터를 동심 초구로 구분되는 거의 같은 크기의 클래스로 나눕니다.

```python
import matplotlib.pyplot as plt
from sklearn.datasets import make_gaussian_quantiles

X, Y = make_gaussian_quantiles(n_features=2, n_classes=3, random_state=0)
plt.scatter(X[:, 0], X[:, 1], c=Y)
plt.title("Gaussian divided into three quantiles")
plt.show()
```

[![../../../../scikit-learn/_images/sample_generators-3.png.webp](../../../scikit-learn/_images/sample_generators-3.png.webp)](../../../scikit-learn/_images/sample_generators-3.png.webp)

[`make_hastie_10_2`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_hastie_10_2.html#sklearn.datasets.make_hastie_10_2 "(sklref에서)")는 비슷한 이진 10차원 문제를 생성합니다.

[`make_circles`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_circles.html#sklearn.datasets.make_circles "(sklref에서)")와 [`make_moons`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_moons.html#sklearn.datasets.make_moons "(sklref에서)")는 선택적인 가우스 잡음을 포함해, 특정 알고리즘(예: 중심점 기반 군집화나 선형 분류)에 어려운 2D 이진 분류 데이터셋을 생성합니다. 시각화에 유용합니다. [`make_circles`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_circles.html#sklearn.datasets.make_circles "(sklref에서)")는 이진 분류를 위한 구형 결정 경계가 있는 가우스 데이터를 만들고, [`make_moons`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_moons.html#sklearn.datasets.make_moons "(sklref에서)")는 서로 맞물린 반원 두 개를 만듭니다.

```python
import matplotlib.pyplot as plt
from sklearn.datasets import make_circles, make_moons

fig, (ax1, ax2) = plt.subplots(nrows=1, ncols=2, figsize=(8, 4))

X, Y = make_circles(noise=0.1, factor=0.3, random_state=0)
ax1.scatter(X[:, 0], X[:, 1], c=Y)
ax1.set_title("make_circles")

X, Y = make_moons(noise=0.1, random_state=0)
ax2.scatter(X[:, 0], X[:, 1], c=Y)
ax2.set_title("make_moons")

plt.tight_layout()
plt.show()
```

[![../../../../scikit-learn/_images/sample_generators-4.png.webp](../../../scikit-learn/_images/sample_generators-4.png.webp)](../../../scikit-learn/_images/sample_generators-4.png.webp)

### 9.3.1.2. 다중 레이블

[`make_multilabel_classification`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_multilabel_classification.html#sklearn.datasets.make_multilabel_classification "(sklref에서)")은 토픽의 혼합에서 추출한 단어 가방을 반영해 레이블이 여러 개인 무작위 샘플을 생성합니다. 각 문서의 토픽 수는 푸아송 분포에서 추출하고, 토픽 자체는 고정된 무작위 분포에서 추출합니다. 마찬가지로 단어의 수는 푸아송 분포에서 추출하고, 단어는 다항 분포에서 추출하며, 각 토픽은 단어에 대한 확률 분포를 정의합니다. 실제 단어 가방 혼합에 비해 단순화된 점은 다음과 같습니다.

- 토픽별 단어 분포를 독립적으로 추출합니다. 실제로는 모두 희소한 기본 분포의 영향을 받으며 상관관계가 있을 것입니다.
- 여러 토픽에서 생성된 문서의 경우 단어 가방을 생성할 때 모든 토픽에 같은 가중치를 부여합니다.
- 레이블이 없는 문서는 기본 분포가 아니라 무작위로 단어를 추출합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_random_multilabel_dataset_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_random_multilabel_dataset_001.png.webp)](https://scikit-learn.org/stable/auto_examples/datasets/plot_random_multilabel_dataset.html)

### 9.3.1.3. 이중 군집화

|  |  |
| --- | --- |
| [`make_biclusters`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_biclusters.html#sklearn.datasets.make_biclusters "(sklref에서)")(shape, n_clusters, *[, ...]) | 이중 군집화를 위한 상수 블록 대각 구조의 배열을 생성합니다. |
| [`make_checkerboard`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_checkerboard.html#sklearn.datasets.make_checkerboard "(sklref에서)")(shape, n_clusters, *[, ...]) | 이중 군집화를 위한 블록 체커보드 구조의 배열을 생성합니다. |

## 9.3.2. 회귀를 위한 생성기

[`make_regression`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_regression.html#sklearn.datasets.make_regression "(sklref에서)")은 잡음이 있는, 무작위 특성의 (선택적으로 희소한) 무작위 선형 결합으로 회귀 타깃을 만듭니다. 유용한 정보를 주는 특성은 상관관계가 없을 수도 있고 저랭크일 수도 있습니다(소수의 특성이 분산의 대부분을 설명함).

다른 회귀 생성기는 무작위화된 특성에서 결정론적으로 함수를 생성합니다. [`make_sparse_uncorrelated`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_sparse_uncorrelated.html#sklearn.datasets.make_sparse_uncorrelated "(sklref에서)")는 고정된 계수를 사용하는 특성 네 개의 선형 결합으로 타깃을 만듭니다. 다른 것들은 명시적으로 비선형 관계를 인코딩합니다. [`make_friedman1`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_friedman1.html#sklearn.datasets.make_friedman1 "(sklref에서)")은 다항 변환과 사인 변환으로 관련되고, [`make_friedman2`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_friedman2.html#sklearn.datasets.make_friedman2 "(sklref에서)")는 특성의 곱셈과 역수를 포함하며, [`make_friedman3`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_friedman3.html#sklearn.datasets.make_friedman3 "(sklref에서)")은 타깃에 아크탄젠트 변환을 적용한 비슷한 것입니다.

## 9.3.3. 매니폴드 학습을 위한 생성기

|  |  |
| --- | --- |
| [`make_s_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_s_curve.html#sklearn.datasets.make_s_curve "(sklref에서)")([n_samples, noise, random_state]) | S 곡선 데이터셋을 생성합니다. |
| [`make_swiss_roll`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_swiss_roll.html#sklearn.datasets.make_swiss_roll "(sklref에서)")([n_samples, noise, ...]) | 스위스 롤 데이터셋을 생성합니다. |

## 9.3.4. 분해를 위한 생성기

|  |  |
| --- | --- |
| [`make_low_rank_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_low_rank_matrix.html#sklearn.datasets.make_low_rank_matrix "(sklref에서)")([n_samples, ...]) | 종 모양의 특잇값을 가진 대체로 저랭크인 행렬을 생성합니다. |
| [`make_sparse_coded_signal`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_sparse_coded_signal.html#sklearn.datasets.make_sparse_coded_signal "(sklref에서)")(n_samples, *, ...) | 사전 요소의 희소 결합으로 신호를 생성합니다. |
| [`make_spd_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_spd_matrix.html#sklearn.datasets.make_spd_matrix "(sklref에서)")(n_dim, *[, random_state]) | 무작위 대칭 양의 정부호 행렬을 생성합니다. |
| [`make_sparse_spd_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.make_sparse_spd_matrix.html#sklearn.datasets.make_sparse_spd_matrix "(sklref에서)")([n_dim, alpha, ...]) | 희소 대칭 양의 정부호 행렬을 생성합니다. |
