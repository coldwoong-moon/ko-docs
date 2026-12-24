<!-- 원문: https://scikit-learn.org/stable/modules/clustering.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 2.3. 군집화

레이블이 없는 데이터의 [군집화](https://en.wikipedia.org/wiki/Cluster_analysis)는 [`sklearn.cluster`](https://scikit-learn.org/stable/api/sklearn.cluster.html#module-sklearn.cluster "(sklref에서)") 모듈로 수행할 수 있습니다.

각 군집화 알고리즘에는 두 가지 형태가 있습니다. 하나는 훈련 데이터에서 클러스터를 학습하는 `fit` 메서드를 구현하는 클래스이고, 다른 하나는 훈련 데이터가 주어지면 여러 클러스터에 해당하는 정수 레이블 배열을 반환하는 함수입니다. 클래스의 경우 훈련 데이터에 대한 레이블은 `labels_` 어트리뷰트에서 찾을 수 있습니다.

입력 데이터

한 가지 중요한 점은 이 모듈에 구현된 알고리즘이 여러 종류의 행렬을 입력으로 받을 수 있다는 것입니다. 모든 방법은 형상이 `(n_samples, n_features)`인 표준 데이터 행렬을 받습니다. 이런 행렬은 [`sklearn.feature_extraction`](https://scikit-learn.org/stable/api/sklearn.feature_extraction.html#module-sklearn.feature_extraction "(sklref에서)") 모듈의 클래스에서 얻을 수 있습니다. [`AffinityPropagation`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.AffinityPropagation.html#sklearn.cluster.AffinityPropagation "(sklref에서)"), [`SpectralClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.SpectralClustering.html#sklearn.cluster.SpectralClustering "(sklref에서)"), [`DBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.DBSCAN.html#sklearn.cluster.DBSCAN "(sklref에서)")의 경우 형상이 `(n_samples, n_samples)`인 유사도 행렬을 입력할 수도 있습니다. 이런 행렬은 [`sklearn.metrics.pairwise`](https://scikit-learn.org/stable/api/sklearn.metrics.html "(sklref에서)") 모듈의 함수에서 얻을 수 있습니다.

## 2.3.1. 군집화 방법 개요

[![../../../../scikit-learn/_images/sphx_glr_plot_cluster_comparison_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_cluster_comparison_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_cluster_comparison.html)

scikit-learn의 군집화 알고리즘 비교

| 방법 이름 | 매개변수 | 확장성 | 사용 사례 | 기하 구조(사용하는 거리 척도) |
| --- | --- | --- | --- | --- |
| [K-평균](#k-means) | 클러스터의 수 | 매우 큰 `n_samples`, [MiniBatch 코드](#mini-batch-kmeans)를 사용하면 중간 정도의 `n_clusters` | 범용, 고른 클러스터 크기, 평평한 기하 구조, 너무 많지 않은 클러스터, 귀납적 | 점 사이의 거리 |
| [친화도 전파](#affinity-propagation) | 감쇠, 샘플 선호도 | n_samples에 따라 확장되지 않음 | 많은 클러스터, 고르지 않은 클러스터 크기, 평평하지 않은 기하 구조, 귀납적 | 그래프 거리(예: 최근접 이웃 그래프) |
| [평균 이동](#mean-shift) | 대역폭 | `n_samples`에 따라 확장되지 않음 | 많은 클러스터, 고르지 않은 클러스터 크기, 평평하지 않은 기하 구조, 귀납적 | 점 사이의 거리 |
| [스펙트럼 군집화](#spectral-clustering) | 클러스터의 수 | 중간 정도의 `n_samples`, 작은 `n_clusters` | 적은 클러스터, 고른 클러스터 크기, 평평하지 않은 기하 구조, 변환적 | 그래프 거리(예: 최근접 이웃 그래프) |
| [Ward 계층적 군집화](#hierarchical-clustering) | 클러스터의 수 또는 거리 임곗값 | 큰 `n_samples`와 `n_clusters` | 많은 클러스터, 연결성 제약 가능, 변환적 | 점 사이의 거리 |
| [병합 군집화](#hierarchical-clustering) | 클러스터의 수 또는 거리 임곗값, 연결 유형, 거리 | 큰 `n_samples`와 `n_clusters` | 많은 클러스터, 연결성 제약 가능, 유클리드가 아닌 거리, 변환적 | 임의의 쌍별 거리 |
| [DBSCAN](#dbscan) | 이웃 크기 | 매우 큰 `n_samples`, 중간 정도의 `n_clusters` | 평평하지 않은 기하 구조, 고르지 않은 클러스터 크기, 이상치 제거, 변환적 | 가장 가까운 점 사이의 거리 |
| [HDBSCAN](#hdbscan) | 최소 클러스터 구성원 수, 최소 점 이웃 수 | 큰 `n_samples`, 중간 정도의 `n_clusters` | 평평하지 않은 기하 구조, 고르지 않은 클러스터 크기, 이상치 제거, 변환적, 계층적, 가변 클러스터 밀도 | 가장 가까운 점 사이의 거리 |
| [OPTICS](#optics) | 최소 클러스터 구성원 수 | 매우 큰 `n_samples`, 큰 `n_clusters` | 평평하지 않은 기하 구조, 고르지 않은 클러스터 크기, 가변 클러스터 밀도, 이상치 제거, 변환적 | 점 사이의 거리 |
| [가우스 혼합](mixture.md#mixture) | 많음 | 확장되지 않음 | 평평한 기하 구조, 밀도 추정에 적합, 귀납적 | 중심까지의 마할라노비스 거리 |
| [BIRCH](#birch) | 분기 계수, 임곗값, 선택적 전역 군집화기 | 큰 `n_clusters`와 `n_samples` | 큰 데이터셋, 이상치 제거, 데이터 축소, 귀납적 | 점 사이의 유클리드 거리 |
| [이분 K-평균](#bisect-k-means) | 클러스터의 수 | 매우 큰 `n_samples`, 중간 정도의 `n_clusters` | 범용, 고른 클러스터 크기, 평평한 기하 구조, 빈 클러스터 없음, 귀납적, 계층적 | 점 사이의 거리 |

평평하지 않은 기하 구조의 군집화는 클러스터가 특정한 모양, 즉 평평하지 않은 매니폴드를 이루고 표준 유클리드 거리가 올바른 거리 척도가 아닐 때 유용합니다. 위 그림의 맨 위 두 행이 이런 경우입니다.

군집화에 유용한 가우스 혼합 모델은 혼합 모델을 다루는 [문서의 다른 장](mixture.md#mixture)에서 설명합니다. KMeans는 성분별 공분산이 같은 가우스 혼합 모델의 특수한 경우로 볼 수 있습니다.

([귀납적](../glossary.md#term-inductive) 군집화 방법과 달리) [변환적](../glossary.md#term-transductive) 군집화 방법은 처음 보는 새로운 데이터에 적용하도록 설계되지 않았습니다.

예제

- [Inductive Clustering](https://scikit-learn.org/stable/auto_examples/cluster/plot_inductive_clustering.html#sphx-glr-auto-examples-cluster-plot-inductive-clustering-py "(sklref에서)"): 새로운 데이터를 처리하기 위한 귀납적 군집화 모델의 예.

## 2.3.2. K-평균

[`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)") 알고리즘은 *관성(inertia)* 또는 클러스터 내 제곱합이라고 하는 기준(아래 참고)을 최소화하면서 샘플을 분산이 같은 n개의 그룹으로 분리하려고 함으로써 데이터를 군집화합니다. 이 알고리즘에는 클러스터의 수를 지정해야 합니다. 많은 수의 샘플에 잘 확장되며, 여러 분야의 폭넓은 응용 영역에서 사용되어 왔습니다.

k-평균 알고리즘은 샘플 \(N\)개의 집합 \(X\)를 서로소인 클러스터 \(K\)개 \(C\)로 나누며, 각 클러스터는 클러스터에 속한 샘플의 평균 \(\mu_j\)로 기술됩니다. 이 평균을 흔히 클러스터 “중심점(centroid)”이라고 합니다. 중심점은 같은 공간에 있지만 일반적으로 \(X\)의 점은 아닙니다.

K-평균 알고리즘은 **관성**, 즉 **클러스터 내 제곱합 기준**을 최소화하는 중심점을 선택하는 것을 목표로 합니다.

\[\sum_{i=0}^{N-1}\min_{\mu_j \in C}(||x_i - \mu_j||^2)\]

관성은 클러스터가 내부적으로 얼마나 응집되어 있는지를 나타내는 척도로 볼 수 있습니다. 여기에는 여러 단점이 있습니다.

- 관성은 클러스터가 볼록하고 등방적이라고 가정하는데, 항상 그렇지는 않습니다. 길쭉한 클러스터나 모양이 불규칙한 매니폴드에는 잘 맞지 않습니다.
- 관성은 정규화된 지표가 아닙니다. 값이 낮을수록 좋고 0이 최적이라는 것만 알 수 있습니다. 하지만 매우 고차원인 공간에서는 유클리드 거리가 부풀려지는 경향이 있습니다(이는 이른바 “차원의 저주”의 한 예입니다). k-평균 군집화 전에 [주성분 분석(PCA)](decomposition.md#pca) 같은 차원 축소 알고리즘을 실행하면 이 문제를 완화하고 계산 속도를 높일 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_kmeans_assumptions_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_kmeans_assumptions_002.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_assumptions.html)

위에서 보인 문제와 이를 해결하는 방법에 관한 더 자세한 설명은 [Demonstration of k-means assumptions](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_assumptions.html#sphx-glr-auto-examples-cluster-plot-kmeans-assumptions-py "(sklref에서)") 예제와 [Selecting the number of clusters with silhouette analysis on KMeans clustering](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_silhouette_analysis.html#sphx-glr-auto-examples-cluster-plot-kmeans-silhouette-analysis-py "(sklref에서)") 예제를 참고하세요.

K-평균은 흔히 로이드 알고리즘이라고 합니다. 기본적으로 이 알고리즘은 세 단계로 이루어집니다. 첫 번째 단계에서는 초기 중심점을 선택하며, 가장 기본적인 방법은 데이터셋 \(X\)에서 샘플 \(k\)개를 선택하는 것입니다. 초기화한 다음 K-평균은 나머지 두 단계를 반복합니다. 그중 첫 단계는 각 샘플을 가장 가까운 중심점에 할당합니다. 두 번째 단계는 이전의 각 중심점에 할당된 모든 샘플의 평균값을 취해 새로운 중심점을 만듭니다. 이전 중심점과 새로운 중심점의 차이를 계산하고, 알고리즘은 이 값이 임곗값보다 작아질 때까지 마지막 두 단계를 반복합니다. 다시 말해 중심점이 크게 움직이지 않을 때까지 반복합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_kmeans_digits_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_kmeans_digits_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_digits.html)

K-평균은 모두 같은 작은 대각 공분산 행렬을 사용하는 기댓값 최대화 알고리즘과 같습니다.

이 알고리즘은 [보로노이 다이어그램](https://en.wikipedia.org/wiki/Voronoi_diagram) 개념으로도 이해할 수 있습니다. 먼저 현재 중심점을 사용해 점의 보로노이 다이어그램을 계산합니다. 보로노이 다이어그램의 각 구획은 별도의 클러스터가 됩니다. 다음으로 중심점을 각 구획의 평균으로 갱신합니다. 그런 다음 알고리즘은 중단 기준이 충족될 때까지 이를 반복합니다. 보통 알고리즘은 반복 사이에 목적 함수의 상대적 감소량이 주어진 허용 오차 값보다 작아지면 멈춥니다. 이 구현에서는 그렇지 않으며, 중심점의 이동이 허용 오차보다 작아지면 반복을 멈춥니다.

시간이 충분하면 K-평균은 항상 수렴하지만, 국소 최솟값에 수렴할 수도 있습니다. 이는 중심점의 초기화에 크게 의존합니다. 그래서 중심점을 다르게 초기화해 계산을 여러 번 수행하는 경우가 많습니다. 이 문제를 해결하는 데 도움이 되는 한 가지 방법은 scikit-learn에 구현되어 있는 k-means++ 초기화 방식입니다(`init='k-means++'` 매개변수를 사용하세요). 이 방식은 중심점들이 (일반적으로) 서로 멀리 떨어지도록 초기화하므로, 참고 문헌에서 보여 주듯이 무작위 초기화보다 더 나은 결과를 얻을 가능성이 높습니다. 여러 초기화 방식을 비교하는 자세한 예는 [A demo of K-Means clustering on the handwritten digits data](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_digits.html#sphx-glr-auto-examples-cluster-plot-kmeans-digits-py "(sklref에서)")와 [Empirical evaluation of the impact of k-means initialization](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_stability_low_dim_dense.html#sphx-glr-auto-examples-cluster-plot-kmeans-stability-low-dim-dense-py "(sklref에서)")를 참고하세요.

K-means++를 독립적으로 호출해 다른 군집화 알고리즘의 시드를 선택할 수도 있습니다. 자세한 내용과 사용 예는 [`sklearn.cluster.kmeans_plusplus`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.kmeans_plusplus.html#sklearn.cluster.kmeans_plusplus "(sklref에서)")를 참고하세요.

이 알고리즘은 `sample_weight` 매개변수로 지정할 수 있는 샘플 가중치를 지원합니다. 이를 사용하면 클러스터 중심과 관성 값을 계산할 때 일부 샘플에 더 많은 가중치를 할당할 수 있습니다. 예를 들어 샘플에 가중치 2를 할당하는 것은 데이터셋 \(X\)에 그 샘플의 복제본을 추가하는 것과 같습니다.

예제

- [Clustering text documents using k-means](https://scikit-learn.org/stable/auto_examples/text/plot_document_clustering.html#sphx-glr-auto-examples-text-plot-document-clustering-py "(sklref에서)"): 희소 데이터에 기반해 [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")와 [`MiniBatchKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.MiniBatchKMeans.html#sklearn.cluster.MiniBatchKMeans "(sklref에서)")를 사용하는 문서 군집화
- [An example of K-Means++ initialization](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_plusplus.html#sphx-glr-auto-examples-cluster-plot-kmeans-plusplus-py "(sklref에서)"): K-means++를 사용해 다른 군집화 알고리즘의 시드를 선택하기.

### 2.3.2.1. 저수준 병렬 처리

[`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")는 Cython을 통한 OpenMP 기반 병렬 처리의 이점을 얻습니다. 작은 데이터 청크(샘플 256개)를 병렬로 처리하며, 이 덕분에 메모리 사용량도 적습니다. 스레드 수를 제어하는 방법에 관한 자세한 내용은 [병렬 처리](../computing/parallelism.md#parallelism) 문서를 참고하세요.

예제

- [Demonstration of k-means assumptions](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_assumptions.html#sphx-glr-auto-examples-cluster-plot-kmeans-assumptions-py "(sklref에서)"): k-평균이 직관적으로 작동하는 경우와 그렇지 않은 경우를 보여 줍니다
- [A demo of K-Means clustering on the handwritten digits data](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_digits.html#sphx-glr-auto-examples-cluster-plot-kmeans-digits-py "(sklref에서)"): 손글씨 숫자 군집화

참고 문헌

- [“k-means++: The advantages of careful seeding”](http://ilpubs.stanford.edu:8090/778/1/2006-13.pdf)
  Arthur, David, and Sergei Vassilvitskii,
  *Proceedings of the eighteenth annual ACM-SIAM symposium on Discrete
  algorithms*, Society for Industrial and Applied Mathematics (2007)

### 2.3.2.2. 미니배치 K-평균

[`MiniBatchKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.MiniBatchKMeans.html#sklearn.cluster.MiniBatchKMeans "(sklref에서)")는 같은 목적 함수를 최적화하려고 하면서도 미니배치를 사용해 계산 시간을 줄이는 [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)") 알고리즘의 변형입니다. 미니배치는 훈련 반복마다 무작위로 추출한 입력 데이터의 부분 집합입니다. 미니배치를 사용하면 국소해로 수렴하는 데 필요한 계산량이 크게 줄어듭니다. k-평균의 수렴 시간을 줄이는 다른 알고리즘과 달리, 미니배치 k-평균의 결과는 일반적으로 표준 알고리즘보다 약간만 나쁩니다.

이 알고리즘은 일반 k-평균과 비슷하게 두 가지 주요 단계를 반복합니다. 첫 번째 단계에서는 데이터셋에서 \(b\)개의 샘플을 무작위로 뽑아 미니배치를 만듭니다. 그런 다음 이 샘플들을 가장 가까운 중심점에 할당합니다. 두 번째 단계에서는 중심점을 갱신합니다. k-평균과 달리 이 작업은 샘플별로 수행합니다. 미니배치의 각 샘플에 대해, 그 샘플과 이전에 그 중심점에 할당된 모든 샘플의 스트리밍 평균을 취해 할당된 중심점을 갱신합니다. 이렇게 하면 시간이 지남에 따라 중심점의 변화율이 줄어드는 효과가 있습니다. 이 단계들은 수렴하거나 미리 정한 반복 횟수에 도달할 때까지 수행됩니다.

[`MiniBatchKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.MiniBatchKMeans.html#sklearn.cluster.MiniBatchKMeans "(sklref에서)")는 [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")보다 빠르게 수렴하지만 결과의 품질은 떨어집니다. 예제와 인용된 참고 문헌에서 보여 주듯이 실제로는 이 품질 차이가 매우 작을 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_mini_batch_kmeans_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_mini_batch_kmeans_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_mini_batch_kmeans.html)

예제

- [Comparison of the K-Means and MiniBatchKMeans clustering algorithms](https://scikit-learn.org/stable/auto_examples/cluster/plot_mini_batch_kmeans.html#sphx-glr-auto-examples-cluster-plot-mini-batch-kmeans-py "(sklref에서)"): [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")와 [`MiniBatchKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.MiniBatchKMeans.html#sklearn.cluster.MiniBatchKMeans "(sklref에서)")의 비교
- [Clustering text documents using k-means](https://scikit-learn.org/stable/auto_examples/text/plot_document_clustering.html#sphx-glr-auto-examples-text-plot-document-clustering-py "(sklref에서)"): 희소 데이터에 기반해 [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")와 [`MiniBatchKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.MiniBatchKMeans.html#sklearn.cluster.MiniBatchKMeans "(sklref에서)")를 사용하는 문서 군집화
- [Online learning of a dictionary of parts of faces](https://scikit-learn.org/stable/auto_examples/cluster/plot_dict_face_patches.html#sphx-glr-auto-examples-cluster-plot-dict-face-patches-py "(sklref에서)")

참고 문헌

- [“Web Scale K-Means clustering”](https://www.ccs.neu.edu/home/vip/teach/DMcourse/2_cluster_EM_mixt/notes_slides/sculey_webscale_kmeans_approx.pdf)
  D. Sculley, *Proceedings of the 19th international conference on World
  wide web* (2010).

## 2.3.3. 친화도 전파

[`AffinityPropagation`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.AffinityPropagation.html#sklearn.cluster.AffinityPropagation "(sklref에서)")은 수렴할 때까지 샘플 쌍 사이에 메시지를 보내 클러스터를 만듭니다. 그러면 데이터셋은 다른 샘플을 가장 잘 대표하는 것으로 식별된 소수의 본보기(exemplar)로 기술됩니다. 쌍 사이에 보내는 메시지는 한 샘플이 다른 샘플의 본보기가 되기에 적합한 정도를 나타내며, 다른 쌍의 값에 따라 갱신됩니다. 이 갱신은 수렴할 때까지 반복적으로 이루어지고, 수렴한 시점에 최종 본보기가 선택되어 최종 군집화가 결정됩니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_affinity_propagation_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_affinity_propagation_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_affinity_propagation.html)

친화도 전파는 제공된 데이터에 기반해 클러스터의 수를 선택한다는 점에서 흥미로울 수 있습니다. 이를 위한 중요한 매개변수 두 가지는 사용할 본보기의 수를 제어하는 *선호도(preference)*와, 책임도 메시지와 가용도 메시지를 갱신할 때 수치적 진동을 피하기 위해 이 메시지들을 감쇠시키는 *감쇠 인자*입니다.

친화도 전파의 주된 단점은 복잡도입니다. 이 알고리즘의 시간 복잡도는 \(O(N^2 T)\)이며, 여기서 \(N\)은 샘플의 수이고 \(T\)는 수렴할 때까지의 반복 횟수입니다. 또한 메모리 복잡도는 밀집 유사도 행렬을 사용하면 \(O(N^2)\)이지만, 희소 유사도 행렬을 사용하면 줄일 수 있습니다. 따라서 친화도 전파는 작거나 중간 크기인 데이터셋에 가장 적합합니다.

알고리즘 설명

점 사이에 보내는 메시지는 두 범주 중 하나에 속합니다. 첫 번째는 책임도(responsibility) \(r(i, k)\)로, 샘플 \(k\)가 샘플 \(i\)의 본보기가 되어야 한다는 누적된 증거입니다. 두 번째는 가용도(availability) \(a(i, k)\)로, 샘플 \(i\)가 샘플 \(k\)를 본보기로 선택해야 한다는 누적된 증거이며, \(k\)가 본보기가 되어야 한다는 다른 모든 샘플의 값을 고려합니다. 이런 방식으로 본보기는 (1) 많은 샘플과 충분히 비슷하고 (2) 많은 샘플이 자신을 대표하도록 선택하는 경우에 샘플들에 의해 선택됩니다.

더 형식적으로, 샘플 \(k\)가 샘플 \(i\)의 본보기가 되는 책임도는 다음과 같습니다.

\[r(i, k) \leftarrow s(i, k) - max [ a(i, k') + s(i, k') \forall k' \neq k ]\]

여기서 \(s(i, k)\)는 샘플 \(i\)와 \(k\) 사이의 유사도입니다. 샘플 \(k\)가 샘플 \(i\)의 본보기가 되는 가용도는 다음과 같습니다.

\[a(i, k) \leftarrow min [0, r(k, k) + \sum_{i'~s.t.~i' \notin \{i, k\}}{r(i',
k)}]\]

처음에는 \(r\)과 \(a\)의 모든 값을 0으로 설정하고, 수렴할 때까지 각각의 계산을 반복합니다. 위에서 설명한 것처럼 메시지를 갱신할 때 수치적 진동을 피하기 위해 반복 과정에 감쇠 인자 \(\lambda\)를 도입합니다.

\[r_{t+1}(i, k) = \lambda\cdot r_{t}(i, k) + (1-\lambda)\cdot r_{t+1}(i, k)\]

\[a_{t+1}(i, k) = \lambda\cdot a_{t}(i, k) + (1-\lambda)\cdot a_{t+1}(i, k)\]

여기서 \(t\)는 반복 횟수를 나타냅니다.

예제

- [Demo of affinity propagation clustering algorithm](https://scikit-learn.org/stable/auto_examples/cluster/plot_affinity_propagation.html#sphx-glr-auto-examples-cluster-plot-affinity-propagation-py "(sklref에서)"): 클래스가 3개인 합성 2차원 데이터셋에서의 친화도 전파
- [Visualizing the stock market structure](https://scikit-learn.org/stable/auto_examples/applications/plot_stock_market.html#sphx-glr-auto-examples-applications-plot-stock-market-py "(sklref에서)"): 금융 시계열에서 친화도 전파를 사용해 기업 그룹 찾기

## 2.3.4. 평균 이동

[`MeanShift`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.MeanShift.html#sklearn.cluster.MeanShift "(sklref에서)") 군집화는 샘플의 매끄러운 밀도에서 *덩어리(blob)*를 발견하는 것을 목표로 합니다. 중심점 기반 알고리즘으로, 중심점 후보를 주어진 영역 안에 있는 점들의 평균으로 갱신하는 방식으로 작동합니다. 그런 다음 후처리 단계에서 이 후보들을 걸러 거의 중복된 것을 제거하고 최종 중심점 집합을 만듭니다.

수학적 세부 사항

중심점 후보의 위치는 추정된 확률 밀도의 국소 최댓값을 찾는 언덕 오르기(hill climbing)라는 기법을 사용해 반복적으로 조정됩니다. 반복 \(t\)의 후보 중심점 \(x\)가 주어지면 후보는 다음 식에 따라 갱신됩니다.

\[x^{t+1} = x^t + m(x^t)\]

여기서 \(m\)은 각 중심점에 대해 계산되는 *평균 이동* 벡터로, 점의 밀도가 가장 크게 증가하는 영역을 가리킵니다. \(m\)을 계산하기 위해 \(x\) 주위의 주어진 거리 안에 있는 샘플의 이웃을 \(N(x)\)로 정의합니다. 그런 다음 다음 식으로 \(m\)을 계산하며, 이는 사실상 중심점을 그 이웃에 있는 샘플의 평균으로 갱신하는 것입니다.

\[m(x) = \frac{1}{|N(x)|} \sum_{x_j \in N(x)}x_j - x\]

일반적으로 \(m\)의 식은 밀도 추정에 사용하는 커널에 따라 달라집니다. 일반적인 공식은 다음과 같습니다.

\[m(x) = \frac{\sum_{x_j \in N(x)}K(x_j - x)x_j}{\sum_{x_j \in N(x)}K(x_j -
x)} - x\]

이 구현에서 \(K(x)\)는 \(x\)가 충분히 작으면 1이고 그렇지 않으면 0입니다. 사실상 \(K(y - x)\)는 \(y\)가 \(x\)의 이웃에 있는지를 나타냅니다.

이 알고리즘은 클러스터의 수를 자동으로 설정하며, 대신 탐색할 영역의 크기를 결정하는 `bandwidth` 매개변수에 의존합니다. 이 매개변수는 직접 설정할 수도 있지만, 제공되는 `estimate_bandwidth` 함수로 추정할 수 있습니다. 대역폭을 설정하지 않으면 이 함수가 호출됩니다.

이 알고리즘은 실행 중에 최근접 이웃 탐색을 여러 번 해야 하므로 확장성이 그다지 좋지 않습니다. 알고리즘은 수렴이 보장되지만, 중심점의 변화가 작아지면 반복을 멈춥니다.

새로운 샘플에 레이블을 붙일 때는 주어진 샘플에 가장 가까운 중심점을 찾습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_mean_shift_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_mean_shift_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_mean_shift.html)

예제

- [A demo of the mean-shift clustering algorithm](https://scikit-learn.org/stable/auto_examples/cluster/plot_mean_shift.html#sphx-glr-auto-examples-cluster-plot-mean-shift-py "(sklref에서)"): 클래스가 3개인 합성 2차원 데이터셋에서의 평균 이동 군집화.

참고 문헌

- [“Mean shift: A robust approach toward feature space analysis”](https://doi.org/10.1109/34.1000236) D. Comaniciu and P. Meer, *IEEE Transactions on Pattern
  Analysis and Machine Intelligence* (2002)

## 2.3.5. 스펙트럼 군집화

[`SpectralClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.SpectralClustering.html#sklearn.cluster.SpectralClustering "(sklref에서)")은 샘플 사이의 친화도 행렬을 저차원에 임베딩한 다음, 저차원 공간에서 고유벡터의 성분을 (예를 들어 KMeans로) 군집화합니다. 친화도 행렬이 희소하고 고윳값 문제에 `amg` 솔버를 사용하면 계산 효율이 특히 좋습니다(`amg` 솔버를 사용하려면 [pyamg](https://github.com/pyamg/pyamg) 모듈이 설치되어 있어야 합니다).

현재 버전의 SpectralClustering에는 클러스터의 수를 미리 지정해야 합니다. 클러스터 수가 적을 때는 잘 작동하지만 클러스터가 많을 때는 권장하지 않습니다.

클러스터가 두 개일 때 SpectralClustering은 유사도 그래프에서 [정규화 절단](https://people.eecs.berkeley.edu/~malik/papers/SM-ncut.pdf) 문제의 볼록 완화를 풉니다. 즉 절단된 간선의 가중치가 각 클러스터 안에 있는 간선의 가중치에 비해 작도록 그래프를 둘로 자릅니다. 이 기준은 이미지를 다룰 때 특히 흥미롭습니다. 이미지에서는 그래프 정점이 픽셀이고, 유사도 그래프의 간선 가중치는 이미지 그레이디언트의 함수를 사용해 계산합니다.

**[![noisy_img](../../../scikit-learn/_images/sphx_glr_plot_segmentation_toy_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_segmentation_toy.html) [![segmented_img](../../../scikit-learn/_images/sphx_glr_plot_segmentation_toy_002.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_segmentation_toy.html)**

경고

거리를 잘 작동하는 유사도로 변환하기

음숫값이 있거나 유사도가 아니라 거리 행렬인 경우처럼 유사도 행렬의 값이 잘 분포되어 있지 않으면, 스펙트럼 문제가 특이해져 풀 수 없게 됩니다. 이 경우 행렬의 항목에 변환을 적용하는 것이 좋습니다. 예를 들어 부호 있는 거리 행렬의 경우 열 커널을 적용하는 것이 일반적입니다:

```python
similarity = np.exp(-beta * distance / distance.std())
```

이런 적용 사례는 예제를 참고하세요.

예제

- [Spectral clustering for image segmentation](https://scikit-learn.org/stable/auto_examples/cluster/plot_segmentation_toy.html#sphx-glr-auto-examples-cluster-plot-segmentation-toy-py "(sklref에서)"): 스펙트럼 군집화를 사용해 잡음이 있는 배경에서 객체 분할하기.
- [Segmenting the picture of greek coins in regions](https://scikit-learn.org/stable/auto_examples/cluster/plot_coin_segmentation.html#sphx-glr-auto-examples-cluster-plot-coin-segmentation-py "(sklref에서)"): 동전 이미지를 영역으로 나누는 스펙트럼 군집화.

### 2.3.5.1. 여러 가지 레이블 할당 전략

[`SpectralClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.SpectralClustering.html#sklearn.cluster.SpectralClustering "(sklref에서)")의 `assign_labels` 매개변수에 해당하는 여러 레이블 할당 전략을 사용할 수 있습니다. `"kmeans"` 전략은 더 세밀한 부분까지 맞출 수 있지만 불안정할 수 있습니다. 특히 무작위 초기화에 의존하므로 `random_state`를 제어하지 않으면 실행할 때마다 재현되지 않을 수 있습니다. 대안인 `"discretize"` 전략은 100% 재현 가능하지만, 상당히 고르고 기하학적인 모양의 구획을 만드는 경향이 있습니다. 최근에 추가된 `"cluster_qr"` 옵션은 결정론적인 대안으로, 아래 예시 응용에서 시각적으로 가장 좋은 분할을 만드는 경향이 있습니다.

| `assign_labels="kmeans"` | `assign_labels="discretize"` | `assign_labels="cluster_qr"` |
| --- | --- | --- |
| [coin_kmeans](https://scikit-learn.org/stable/auto_examples/cluster/plot_coin_segmentation.html) | [coin_discretize](https://scikit-learn.org/stable/auto_examples/cluster/plot_coin_segmentation.html) | [coin_cluster_qr](https://scikit-learn.org/stable/auto_examples/cluster/plot_coin_segmentation.html) |

참고 문헌

- [“Multiclass spectral clustering”](https://people.eecs.berkeley.edu/~jordan/courses/281B-spring04/readings/yu-shi.pdf)
  Stella X. Yu, Jianbo Shi, 2003
- [“Simple, direct, and efficient multi-way spectral clustering”](https://doi.org/10.1093/imaiai/iay008)
  Anil Damle, Victor Minden, Lexing Ying, 2019

### 2.3.5.2. 스펙트럼 군집화 그래프

스펙트럼 군집화는 스펙트럼 임베딩을 통해 그래프를 분할하는 데도 사용할 수 있습니다. 이 경우 친화도 행렬은 그래프의 인접 행렬이며, SpectralClustering을 `affinity='precomputed'`로 초기화합니다:

```python
>>> from sklearn.cluster import SpectralClustering
>>> sc = SpectralClustering(3, affinity='precomputed', n_init=100,
...                         assign_labels='discretize')
>>> sc.fit_predict(adjacency_matrix)
```

참고 문헌

- [“A Tutorial on Spectral Clustering”](https://doi.org/10.1007/s11222-007-9033-z) Ulrike
  von Luxburg, 2007
- [“Normalized cuts and image segmentation”](https://doi.org/10.1109/34.868688) Jianbo
  Shi, Jitendra Malik, 2000
- [“A Random Walks View of Spectral Segmentation”](https://citeseerx.ist.psu.edu/doc_view/pid/84a86a69315e994cfd1e0c7debb86d62d7bd1f44)
  Marina Meila, Jianbo Shi, 2001
- [“On Spectral Clustering: Analysis and an algorithm”](https://citeseerx.ist.psu.edu/doc_view/pid/796c5d6336fc52aa84db575fb821c78918b65f58)
  Andrew Y. Ng, Michael I. Jordan, Yair Weiss, 2001
- [“Preconditioned Spectral Clustering for Stochastic Block Partition
  Streaming Graph Challenge”](https://arxiv.org/abs/1708.07481) David Zhuzhunashvili, Andrew Knyazev

## 2.3.6. 계층적 군집화

계층적 군집화는 클러스터를 연속적으로 병합하거나 분할해 중첩된 클러스터를 만드는 군집화 알고리즘의 일반적인 부류입니다. 이 클러스터의 계층 구조는 트리(또는 덴드로그램)로 표현됩니다. 트리의 루트는 모든 샘플을 모은 단 하나의 클러스터이고, 리프는 샘플이 하나뿐인 클러스터입니다. 자세한 내용은 [위키백과 페이지](https://en.wikipedia.org/wiki/Hierarchical_clustering)를 참고하세요.

[`AgglomerativeClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.AgglomerativeClustering.html#sklearn.cluster.AgglomerativeClustering "(sklref에서)") 객체는 상향식 접근법을 사용해 계층적 군집화를 수행합니다. 각 관측값은 자신만의 클러스터에서 시작하고, 클러스터들이 연속적으로 병합됩니다. 연결 기준은 병합 전략에 사용하는 척도를 결정합니다.

- **Ward**는 모든 클러스터 안의 제곱 차이의 합을 최소화합니다. 분산을 최소화하는 접근법이며, 이런 의미에서 k-평균 목적 함수와 비슷하지만 병합적 계층 접근법으로 다룹니다.
- **최대** 또는 **완전 연결**은 클러스터 쌍의 관측값 사이의 최대 거리를 최소화합니다.
- **평균 연결**은 클러스터 쌍의 모든 관측값 사이 거리의 평균을 최소화합니다.
- **단일 연결**은 클러스터 쌍에서 가장 가까운 관측값 사이의 거리를 최소화합니다.

[`AgglomerativeClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.AgglomerativeClustering.html#sklearn.cluster.AgglomerativeClustering "(sklref에서)")은 연결성 행렬과 함께 사용하면 많은 수의 샘플로도 확장할 수 있지만, 샘플 사이에 연결성 제약을 추가하지 않으면 각 단계에서 가능한 모든 병합을 고려하므로 계산 비용이 많이 듭니다.

[`FeatureAgglomeration`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.FeatureAgglomeration.html#sklearn.cluster.FeatureAgglomeration "(sklref에서)")

[`FeatureAgglomeration`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.FeatureAgglomeration.html#sklearn.cluster.FeatureAgglomeration "(sklref에서)")은 병합 군집화를 사용해 매우 비슷해 보이는 특성을 함께 묶어 특성의 수를 줄입니다. 이는 차원 축소 도구입니다. [비지도 차원 축소](unsupervised_reduction.md#data-reduction)를 참고하세요.

### 2.3.6.1. 여러 가지 연결 유형: Ward, 완전, 평균, 단일 연결

[`AgglomerativeClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.AgglomerativeClustering.html#sklearn.cluster.AgglomerativeClustering "(sklref에서)")은 Ward, 단일, 평균, 완전 연결 전략을 지원합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_linkage_comparison_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_linkage_comparison_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_linkage_comparison.html)

병합 군집화에는 클러스터 크기를 고르지 않게 만드는 “부익부” 현상이 있습니다. 이 점에서 단일 연결은 가장 나쁜 전략이고, Ward는 가장 고른 크기를 만듭니다. 하지만 Ward에서는 친화도(또는 군집화에 사용하는 거리)를 바꿀 수 없으므로, 유클리드가 아닌 거리 척도에는 평균 연결이 좋은 대안입니다. 단일 연결은 잡음이 있는 데이터에 강건하지 않지만 매우 효율적으로 계산할 수 있으므로, 더 큰 데이터셋의 계층적 군집화를 제공하는 데 유용할 수 있습니다. 단일 연결은 구형이 아닌 데이터에서도 좋은 성능을 낼 수 있습니다.

예제

- [Various Agglomerative Clustering on a 2D embedding of digits](https://scikit-learn.org/stable/auto_examples/cluster/plot_digits_linkage.html#sphx-glr-auto-examples-cluster-plot-digits-linkage-py "(sklref에서)"): 실제 데이터셋에서 여러 연결 전략 살펴보기.

  - [Comparing different hierarchical linkage methods on toy datasets](https://scikit-learn.org/stable/auto_examples/cluster/plot_linkage_comparison.html#sphx-glr-auto-examples-cluster-plot-linkage-comparison-py "(sklref에서)"): 토이 데이터셋에서 여러 연결 전략 살펴보기.

### 2.3.6.2. 클러스터 계층 구조 시각화

클러스터의 계층적 병합을 나타내는 트리를 덴드로그램으로 시각화할 수 있습니다. 눈으로 살펴보는 것은 데이터의 구조를 이해하는 데 유용한 경우가 많으며, 샘플 크기가 작을 때 더욱 그렇습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_agglomerative_dendrogram_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_agglomerative_dendrogram_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_agglomerative_dendrogram.html)

예제

- [Plot Hierarchical Clustering Dendrogram](https://scikit-learn.org/stable/auto_examples/cluster/plot_agglomerative_dendrogram.html#sphx-glr-auto-examples-cluster-plot-agglomerative-dendrogram-py "(sklref에서)")

### 2.3.6.3. 연결성 제약 추가하기

[`AgglomerativeClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.AgglomerativeClustering.html#sklearn.cluster.AgglomerativeClustering "(sklref에서)")의 흥미로운 점은, 데이터의 주어진 구조에 따라 각 샘플의 이웃 샘플을 정의하는 연결성 행렬을 통해 이 알고리즘에 연결성 제약을 추가할 수 있다는 것입니다(인접한 클러스터만 병합할 수 있음). 예를 들어 아래 스위스 롤 예제에서 연결성 제약은 스위스 롤에서 인접하지 않은 점의 병합을 금지하므로, 롤의 겹치는 접힌 부분을 가로질러 뻗은 클러스터가 만들어지는 것을 피합니다.

**[![unstructured](../../../scikit-learn/_images/sphx_glr_plot_ward_structured_vs_unstructured_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_ward_structured_vs_unstructured.html) [![structured](../../../scikit-learn/_images/sphx_glr_plot_ward_structured_vs_unstructured_002.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_ward_structured_vs_unstructured.html)**

이 제약은 특정한 국소 구조를 부과하는 데 유용할 뿐만 아니라, 특히 샘플 수가 많을 때 알고리즘을 더 빠르게 만듭니다.

연결성 제약은 연결성 행렬을 통해 부과됩니다. 이는 연결해야 할 데이터셋 인덱스에 해당하는 행과 열의 교차점에만 요소가 있는 scipy 희소 행렬입니다. 이 행렬은 사전 정보로 구성할 수 있습니다. 예를 들어 한 웹 페이지에서 다른 페이지를 가리키는 링크가 있는 페이지만 병합해 웹 페이지를 군집화하고 싶을 수 있습니다. 데이터에서 학습할 수도 있습니다. 예를 들어 [이 예제](https://scikit-learn.org/stable/auto_examples/cluster/plot_ward_structured_vs_unstructured.html#sphx-glr-auto-examples-cluster-plot-ward-structured-vs-unstructured-py "(sklref에서)")에서처럼 [`sklearn.neighbors.kneighbors_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.kneighbors_graph.html#sklearn.neighbors.kneighbors_graph "(sklref에서)")를 사용해 병합을 최근접 이웃으로 제한하거나, [동전](https://scikit-learn.org/stable/auto_examples/cluster/plot_coin_ward_segmentation.html#sphx-glr-auto-examples-cluster-plot-coin-ward-segmentation-py "(sklref에서)") 예제에서처럼 [`sklearn.feature_extraction.image.grid_to_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.image.grid_to_graph.html#sklearn.feature_extraction.image.grid_to_graph "(sklref에서)")를 사용해 이미지에서 이웃한 픽셀의 병합만 허용할 수 있습니다.

경고

**단일, 평균, 완전 연결을 사용하는 연결성 제약**

연결성 제약과 단일, 완전, 평균 연결은 병합 군집화의 ‘부익부’ 현상을 강화할 수 있으며, [`sklearn.neighbors.kneighbors_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.kneighbors_graph.html#sklearn.neighbors.kneighbors_graph "(sklref에서)")로 만든 경우 특히 그렇습니다. 클러스터 수가 적은 극한에서는, 대다수 샘플을 차지하는 클러스터 몇 개와 거의 비어 있는 클러스터를 만드는 경향이 있습니다([Hierarchical clustering with and without structure](https://scikit-learn.org/stable/auto_examples/cluster/plot_ward_structured_vs_unstructured.html#sphx-glr-auto-examples-cluster-plot-ward-structured-vs-unstructured-py "(sklref에서)")의 논의 참고). 이 문제와 관련해서는 단일 연결이 가장 취약한 연결 옵션입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_ward_structured_vs_unstructured_003.png.webp](../../../scikit-learn/_images/sphx_glr_plot_ward_structured_vs_unstructured_003.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_ward_structured_vs_unstructured.html)

예제

- [A demo of structured Ward hierarchical clustering on an image of coins](https://scikit-learn.org/stable/auto_examples/cluster/plot_coin_ward_segmentation.html#sphx-glr-auto-examples-cluster-plot-coin-ward-segmentation-py "(sklref에서)"): 동전 이미지를 영역으로 나누는 Ward 군집화.
- [Hierarchical clustering with and without structure](https://scikit-learn.org/stable/auto_examples/cluster/plot_ward_structured_vs_unstructured.html#sphx-glr-auto-examples-cluster-plot-ward-structured-vs-unstructured-py "(sklref에서)"): 스위스 롤에서의 Ward 알고리즘 예. 구조화된 접근법과 구조화되지 않은 접근법의 비교.
- [Feature agglomeration vs. univariate selection](https://scikit-learn.org/stable/auto_examples/cluster/plot_feature_agglomeration_vs_univariate_selection.html#sphx-glr-auto-examples-cluster-plot-feature-agglomeration-vs-univariate-selection-py "(sklref에서)"): Ward 계층적 군집화에 기반한 특성 병합으로 차원을 축소하는 예.

### 2.3.6.4. 거리 척도 바꾸기

단일, 평균, 완전 연결은 다양한 거리(또는 친화도), 특히 유클리드 거리(*l2*), 맨해튼 거리(또는 시가지 거리, *l1*), 코사인 거리, 또는 미리 계산한 임의의 친화도 행렬과 함께 사용할 수 있습니다.

- *l1* 거리는 희소 특성이나 희소 잡음에 좋은 경우가 많습니다. 즉 희귀 단어의 출현을 사용하는 텍스트 마이닝에서처럼 많은 특성이 0인 경우입니다.
- *코사인* 거리는 신호의 전역 스케일링에 불변이라는 점에서 흥미롭습니다.

거리 척도를 선택하는 지침은 서로 다른 클래스의 샘플 사이의 거리를 최대화하고 각 클래스 안의 거리를 최소화하는 것을 사용하는 것입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_agglomerative_clustering_metrics_005.png.webp](../../../scikit-learn/_images/sphx_glr_plot_agglomerative_clustering_metrics_005.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_agglomerative_clustering_metrics.html)
[![../../../../scikit-learn/_images/sphx_glr_plot_agglomerative_clustering_metrics_006.png.webp](../../../scikit-learn/_images/sphx_glr_plot_agglomerative_clustering_metrics_006.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_agglomerative_clustering_metrics.html)
[![../../../../scikit-learn/_images/sphx_glr_plot_agglomerative_clustering_metrics_007.png.webp](../../../scikit-learn/_images/sphx_glr_plot_agglomerative_clustering_metrics_007.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_agglomerative_clustering_metrics.html)

예제

- [Agglomerative clustering with different metrics](https://scikit-learn.org/stable/auto_examples/cluster/plot_agglomerative_clustering_metrics.html#sphx-glr-auto-examples-cluster-plot-agglomerative-clustering-metrics-py "(sklref에서)")

### 2.3.6.5. 이분 K-평균

[`BisectingKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.BisectingKMeans.html#sklearn.cluster.BisectingKMeans "(sklref에서)")는 분할적 계층적 군집화를 사용하는 [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")의 반복적 변형입니다. 모든 중심점을 한 번에 만드는 대신, 이전 군집화에 기반해 중심점을 점진적으로 고릅니다. 즉 목표 클러스터 수에 도달할 때까지 클러스터 하나를 새로운 클러스터 두 개로 나누는 일을 반복합니다.

클러스터 수가 많으면 [`BisectingKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.BisectingKMeans.html#sklearn.cluster.BisectingKMeans "(sklref에서)")가 [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")보다 효율적입니다. [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")는 항상 전체 데이터셋에서 작업하지만 [`BisectingKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.BisectingKMeans.html#sklearn.cluster.BisectingKMeans "(sklref에서)")는 이분할 때마다 데이터의 부분 집합에서만 작업하기 때문입니다.

[`BisectingKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.BisectingKMeans.html#sklearn.cluster.BisectingKMeans "(sklref에서)")는 설계상 `"k-means++"` 초기화의 장점을 누릴 수 없지만, 그래도 관성 측면에서 `KMeans(init="k-means++")`와 비슷한 결과를 더 적은 계산 비용으로 만들어 내며, 무작위 초기화를 사용하는 `KMeans`보다는 더 좋은 결과를 낼 가능성이 높습니다.

클러스터의 수가 데이터 포인트의 수에 비해 적으면 이 변형이 병합 군집화보다 효율적입니다.

또한 이 변형은 빈 클러스터를 만들지 않습니다.

**분할할 클러스터를 선택하는 전략은 두 가지입니다.**
  - `bisecting_strategy="largest_cluster"`는 점이 가장 많은 클러스터를 선택합니다
  - `bisecting_strategy="biggest_inertia"`는 관성이 가장 큰 클러스터(내부 오차 제곱합이 가장 큰 클러스터)를 선택합니다

데이터 포인트 수가 가장 많은 것을 고르면 대부분의 경우 관성으로 고르는 것만큼 정확한 결과를 내며 더 빠릅니다(특히 데이터 포인트가 많아 오차를 계산하는 비용이 클 수 있을 때 그렇습니다).

데이터 포인트 수가 가장 많은 것을 고르면 비슷한 크기의 클러스터가 만들어질 가능성도 높습니다. 반면 `KMeans`는 서로 다른 크기의 클러스터를 만드는 것으로 알려져 있습니다.

이분 K-평균과 일반 K-평균의 차이는 [Bisecting K-Means and Regular K-Means Performance Comparison](https://scikit-learn.org/stable/auto_examples/cluster/plot_bisect_kmeans.html#sphx-glr-auto-examples-cluster-plot-bisect-kmeans-py "(sklref에서)") 예제에서 볼 수 있습니다. 일반 K-평균 알고리즘은 서로 관련 없는 클러스터를 만드는 경향이 있지만, 이분 K-평균의 클러스터는 순서가 잘 잡혀 있고 꽤 뚜렷한 계층 구조를 만듭니다.

참고 문헌

- [“A Comparison of Document Clustering Techniques”](https://www.philippe-fournier-viger.com/spmf/bisectingkmeans.pdf) Michael
  Steinbach, George Karypis and Vipin Kumar, Department of Computer Science and
  Engineering, University of Minnesota (June 2000)
- [“Performance Analysis of K-Means and Bisecting K-Means Algorithms in Weblog
  Data”](https://ijeter.everscience.org/Manuscripts/Volume-4/Issue-8/Vol-4-issue-8-M-23.pdf)
  K.Abirami and Dr.P.Mayilvahanan, International Journal of Emerging
  Technologies in Engineering Research (IJETER) Volume 4, Issue 8, (August 2016)
- [“Bisecting K-means Algorithm Based on K-valued Self-determining and
  Clustering Center Optimization”](http://www.jcomputers.us/vol13/jcp1306-01.pdf) Jian Di, Xinyue Gou School
  of Control and Computer Engineering,North China Electric Power University,
  Baoding, Hebei, China (August 2017)

## 2.3.7. DBSCAN

[`DBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.DBSCAN.html#sklearn.cluster.DBSCAN "(sklref에서)") 알고리즘은 클러스터를 밀도가 낮은 영역으로 분리된, 밀도가 높은 영역으로 봅니다. 이런 다소 일반적인 관점 덕분에, 클러스터가 볼록한 모양이라고 가정하는 k-평균과 달리 DBSCAN이 찾은 클러스터는 어떤 모양이든 될 수 있습니다. DBSCAN의 핵심 요소는 밀도가 높은 영역에 있는 샘플인 *코어 샘플*이라는 개념입니다. 따라서 클러스터는 (어떤 거리 척도로 측정했을 때) 서로 가까운 코어 샘플의 집합과, 코어 샘플에 가깝지만 그 자체는 코어 샘플이 아닌 비코어 샘플의 집합입니다. 이 알고리즘에는 *밀집*이라는 말의 의미를 형식적으로 정의하는 두 매개변수 `min_samples`와 `eps`가 있습니다. `min_samples`가 크거나 `eps`가 작을수록 클러스터를 이루는 데 필요한 밀도가 높아집니다.

더 형식적으로, 코어 샘플은 거리 `eps` 안에 다른 샘플이 `min_samples`개 존재하는 데이터셋의 샘플로 정의하며, 이 샘플들을 코어 샘플의 *이웃*으로 정의합니다. 이는 코어 샘플이 벡터 공간의 밀집 영역에 있다는 것을 알려 줍니다. 클러스터는 코어 샘플을 하나 골라 그 이웃 중 코어 샘플을 모두 찾고, 다시 *그들의* 이웃 중 코어 샘플을 모두 찾는 일을 재귀적으로 계속해 만들 수 있는 코어 샘플의 집합입니다. 클러스터에는 비코어 샘플의 집합도 있는데, 이는 클러스터에 있는 코어 샘플의 이웃이지만 그 자체는 코어 샘플이 아닌 샘플입니다. 직관적으로 이 샘플들은 클러스터의 가장자리에 있습니다.

정의에 따라 모든 코어 샘플은 클러스터의 일부입니다. 코어 샘플이 아니면서 모든 코어 샘플과의 거리가 `eps` 이상인 샘플은 알고리즘이 이상치로 간주합니다.

`min_samples` 매개변수는 주로 알고리즘이 잡음에 얼마나 관대한지를 제어하지만(잡음이 많은 큰 데이터셋에서는 이 매개변수를 늘리는 것이 바람직할 수 있습니다), `eps` 매개변수는 데이터셋과 거리 함수에 맞게 *적절하게 선택하는 것이 매우 중요하며* 보통 기본값으로 둘 수 없습니다. 이 매개변수는 점의 국소 이웃을 제어합니다. 너무 작게 선택하면 대부분의 데이터가 전혀 군집화되지 않습니다(“잡음”을 뜻하는 `-1`로 레이블이 붙습니다). 너무 크게 선택하면 가까운 클러스터들이 하나로 병합되고, 결국 전체 데이터셋이 단일 클러스터로 반환됩니다. 이 매개변수를 선택하는 몇 가지 휴리스틱이 문헌에서 논의되었으며, 예를 들어 (아래 참고 문헌에서 다루는 것처럼) 최근접 이웃 거리 그래프의 꺾이는 지점에 기반한 방법이 있습니다.

아래 그림에서 색은 클러스터 소속을 나타내고, 큰 원은 알고리즘이 찾은 코어 샘플을 나타냅니다. 작은 원은 여전히 클러스터의 일부인 비코어 샘플입니다. 또한 이상치는 검은 점으로 표시됩니다.

**[![dbscan_results](../../../scikit-learn/_images/sphx_glr_plot_dbscan_002.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_dbscan.html)**

예제

- [Demo of DBSCAN clustering algorithm](https://scikit-learn.org/stable/auto_examples/cluster/plot_dbscan.html#sphx-glr-auto-examples-cluster-plot-dbscan-py "(sklref에서)")

구현

DBSCAN 알고리즘은 결정론적이어서, 같은 데이터가 같은 순서로 주어지면 항상 같은 클러스터를 생성합니다. 하지만 데이터가 다른 순서로 제공되면 결과가 달라질 수 있습니다. 첫째, 코어 샘플은 항상 같은 클러스터에 할당되지만, 그 클러스터의 레이블은 데이터에서 그 샘플을 만나는 순서에 따라 달라집니다. 둘째, 더 중요한 점은 비코어 샘플이 할당되는 클러스터가 데이터 순서에 따라 다를 수 있다는 것입니다. 이는 비코어 샘플이 서로 다른 클러스터에 있는 두 코어 샘플과의 거리가 모두 `eps`보다 작을 때 일어납니다. 삼각 부등식에 따라 이 두 코어 샘플 사이의 거리는 `eps`보다 커야 하며, 그렇지 않으면 같은 클러스터에 있을 것입니다. 비코어 샘플은 데이터를 훑는 과정에서 먼저 생성되는 클러스터에 할당되므로, 결과는 데이터의 순서에 따라 달라집니다.

현재 구현은 ball tree와 kd-tree를 사용해 점의 이웃을 결정하므로 (0.14 이전의 scikit-learn 버전에서처럼) 전체 거리 행렬을 계산하지 않아도 됩니다. 사용자 정의 거리 척도를 사용할 수 있는 기능은 유지됩니다. 자세한 내용은 `NearestNeighbors`를 참고하세요.

샘플 크기가 클 때의 메모리 소비

이 구현은 (예를 들어 희소 행렬에서) kd-tree나 ball-tree를 사용할 수 없는 경우 전체 쌍별 유사도 행렬을 구성하므로 기본적으로 메모리 효율적이지 않습니다. 이 행렬은 부동 소수점 수 \(n^2\)개를 소비합니다. 이를 우회하는 몇 가지 방법은 다음과 같습니다.

- [OPTICS](#optics) 군집화를 `extract_dbscan` 메서드와 함께 사용합니다. OPTICS 군집화도 전체 쌍별 행렬을 계산하지만, 한 번에 한 행만 메모리에 유지합니다(메모리 복잡도 \(\mathcal{O}(n)\)).
- 희소 반경 이웃 그래프(빠진 항목은 eps 밖에 있는 것으로 간주)를 메모리 효율적인 방식으로 미리 계산하고, `metric='precomputed'`로 이 그래프에 dbscan을 실행할 수 있습니다. [`sklearn.neighbors.NearestNeighbors.radius_neighbors_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NearestNeighbors.html#sklearn.neighbors.NearestNeighbors.radius_neighbors_graph "(sklref에서)")를 참고하세요.
- 데이터에 정확한 중복이 있다면 이를 제거하거나 BIRCH를 사용해 데이터셋을 압축할 수 있습니다. 그러면 많은 수의 점에 대해 비교적 적은 수의 대표만 남습니다. 그런 다음 DBSCAN을 학습시킬 때 `sample_weight`를 제공할 수 있습니다.

참고 문헌

- [A Density-Based Algorithm for Discovering Clusters in Large Spatial
  Databases with Noise](https://www.aaai.org/Papers/KDD/1996/KDD96-037.pdf)
  Ester, M., H. P. Kriegel, J. Sander, and X. Xu, In Proceedings of the 2nd
  International Conference on Knowledge Discovery and Data Mining, Portland, OR,
  AAAI Press, pp. 226-231. 1996.
- [DBSCAN revisited, revisited: why and how you should (still) use DBSCAN.](https://doi.org/10.1145/3068335) Schubert, E., Sander, J., Ester, M., Kriegel, H. P., & Xu,
  X. (2017). In ACM Transactions on Database Systems (TODS), 42(3), 19.

## 2.3.8. HDBSCAN

[`HDBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.HDBSCAN.html#sklearn.cluster.HDBSCAN "(sklref에서)") 알고리즘은 [`DBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.DBSCAN.html#sklearn.cluster.DBSCAN "(sklref에서)")과 [`OPTICS`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.OPTICS.html#sklearn.cluster.OPTICS "(sklref에서)")의 확장으로 볼 수 있습니다. 구체적으로 [`DBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.DBSCAN.html#sklearn.cluster.DBSCAN "(sklref에서)")은 군집화 기준(즉 밀도 요구 사항)이 *전역적으로 균질하다*고 가정합니다. 다시 말해 [`DBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.DBSCAN.html#sklearn.cluster.DBSCAN "(sklref에서)")은 밀도가 서로 다른 클러스터를 제대로 포착하는 데 어려움을 겪을 수 있습니다. [`HDBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.HDBSCAN.html#sklearn.cluster.HDBSCAN "(sklref에서)")은 이 가정을 완화하고, 군집화 문제의 다른 표현을 만들어 가능한 모든 밀도 스케일을 탐색합니다.

참고

이 구현은 [[LJ2017]](#lj2017)에 기반한 HDBSCAN의 원래 구현 [scikit-learn-contrib/hdbscan](https://github.com/scikit-learn-contrib/hdbscan)을 변형한 것입니다.

예제

- [Demo of HDBSCAN clustering algorithm](https://scikit-learn.org/stable/auto_examples/cluster/plot_hdbscan.html#sphx-glr-auto-examples-cluster-plot-hdbscan-py "(sklref에서)")

### 2.3.8.1. 상호 도달 가능성 그래프

HDBSCAN은 먼저 샘플 \(x_p\)의 *코어 거리* \(d_c(x_p)\)를, 자기 자신을 포함해 셌을 때 `min_samples`번째 최근접 이웃까지의 거리로 정의합니다. 예를 들어 `min_samples=5`이고 \(x_*\)가 \(x_p\)의 5번째 최근접 이웃이면 코어 거리는 다음과 같습니다.

\[d_c(x_p)=d(x_p, x_*).\]

다음으로 두 점 \(x_p, x_q\)의 *상호 도달 거리* \(d_m(x_p, x_q)\)를 다음과 같이 정의합니다.

\[d_m(x_p, x_q) = \max\{d_c(x_p), d_c(x_q), d(x_p, x_q)\}\]

이 두 개념을 사용하면, 고정된 `min_samples`에 대해 정의되는 *상호 도달 가능성 그래프* \(G_{ms}\)를 구성할 수 있습니다. 각 샘플 \(x_p\)를 그래프의 정점에 대응시키면, 점 \(x_p, x_q\) 사이의 간선은 두 점 사이의 상호 도달 거리 \(d_m(x_p, x_q)\)가 됩니다. 원래 그래프에서 값이 \(\varepsilon\)보다 큰 간선을 제거해 이 그래프의 부분 집합 \(G_{ms,\varepsilon}\)을 만들 수 있습니다. 코어 거리가 \(\varepsilon\)보다 작은 점은 이 단계에서 잡음으로 표시됩니다. 그런 다음 잘라 낸 그래프의 연결 요소를 찾아 나머지 점을 군집화합니다.

참고

잘라 낸 그래프 \(G_{ms,\varepsilon}\)의 연결 요소를 취하는 것은 `min_samples`와 \(\varepsilon\)으로 DBSCAN*을 실행하는 것과 같습니다. DBSCAN*은 [[CM2013]](#cm2013)에서 언급된, DBSCAN을 약간 수정한 버전입니다.

### 2.3.8.2. 계층적 군집화

HDBSCAN은 모든 \(\varepsilon\) 값에 걸쳐 DBSCAN* 군집화를 수행하는 알고리즘으로 볼 수 있습니다. 앞에서 말했듯이 이는 모든 \(\varepsilon\) 값에 대해 상호 도달 가능성 그래프의 연결 요소를 찾는 것과 같습니다. 이를 효율적으로 하기 위해 HDBSCAN은 먼저 완전 연결된 상호 도달 가능성 그래프에서 최소 신장 트리(MST)를 추출한 다음, 가중치가 가장 큰 간선을 탐욕적으로 자릅니다. HDBSCAN 알고리즘의 개요는 다음과 같습니다.

1. \(G_{ms}\)의 MST를 추출합니다.
2. 각 정점에 “자기 간선”을 추가해 MST를 확장합니다. 이 간선의 가중치는 해당 샘플의 코어 거리와 같습니다.
3. MST에 대해 단일 클러스터와 레이블을 초기화합니다.
4. MST에서 가중치가 가장 큰 간선을 제거합니다(동점은 동시에 제거합니다).
5. 방금 제거한 간선의 끝점을 포함하는 연결 요소에 클러스터 레이블을 할당합니다. 요소에 간선이 하나도 없으면 대신 잡음임을 표시하는 “null” 레이블을 할당합니다.
6. 연결 요소가 더 이상 없을 때까지 4-5를 반복합니다.

따라서 HDBSCAN은 고정된 `min_samples`에 대해 DBSCAN*이 얻을 수 있는 가능한 모든 분할을 계층적인 방식으로 얻을 수 있습니다. 실제로 이 덕분에 HDBSCAN은 여러 밀도에 걸쳐 군집화를 수행할 수 있으므로 더 이상 \(\varepsilon\)을 하이퍼파라미터로 지정하지 않아도 됩니다. 대신 더 강건한 하이퍼파라미터인 경향이 있는 `min_samples`의 선택에만 의존합니다.

**[![hdbscan_ground_truth](../../../scikit-learn/_images/sphx_glr_plot_hdbscan_005.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_hdbscan.html)**

**[![hdbscan_results](../../../scikit-learn/_images/sphx_glr_plot_hdbscan_007.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_hdbscan.html)**

HDBSCAN은 추가 하이퍼파라미터 `min_cluster_size`로 평활화할 수 있습니다. 이 매개변수는 계층적 군집화 중에 샘플이 `min_cluster_size`개보다 적은 요소를 잡음으로 간주하도록 지정합니다. 기본적으로(`min_samples=None`) `min_samples`는 `min_cluster_size`로 설정되며, 이는 두 매개변수를 결합해 하이퍼파라미터 공간을 단순하게 만듭니다.

참고 문헌

[[CM2013](#id10)]

Campello, R.J.G.B., Moulavi, D., Sander, J. (2013). Density-Based
Clustering Based on Hierarchical Density Estimates. In: Pei, J., Tseng, V.S.,
Cao, L., Motoda, H., Xu, G. (eds) Advances in Knowledge Discovery and Data
Mining. PAKDD 2013. Lecture Notes in Computer Science(), vol 7819. Springer,
Berlin, Heidelberg. [Density-Based Clustering Based on Hierarchical
Density Estimates](https://doi.org/10.1007/978-3-642-37456-2_14)

[[LJ2017](#id9)]

L. McInnes and J. Healy, (2017). Accelerated Hierarchical Density
Based Clustering. In: IEEE International Conference on Data Mining Workshops
(ICDMW), 2017, pp. 33-42. [Accelerated Hierarchical Density Based
Clustering](https://doi.org/10.1109/ICDMW.2017.12)

## 2.3.9. OPTICS

[`OPTICS`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.OPTICS.html#sklearn.cluster.OPTICS "(sklref에서)") 알고리즘은 [`DBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.DBSCAN.html#sklearn.cluster.DBSCAN "(sklref에서)") 알고리즘과 유사점이 많으며, `eps` 요구 사항을 단일 값에서 값의 범위로 완화한 DBSCAN의 일반화로 볼 수 있습니다. DBSCAN과 OPTICS의 핵심적인 차이는 OPTICS 알고리즘이 *도달 가능성* 그래프를 만든다는 것입니다. 이 그래프는 각 샘플에 `reachability_` 거리와 클러스터 `ordering_` 어트리뷰트 안의 위치를 모두 할당합니다. 이 두 어트리뷰트는 모델을 학습시킬 때 할당되며 클러스터 소속을 결정하는 데 사용됩니다. `max_eps`를 기본값 *inf*로 두고 OPTICS를 실행하면, `cluster_optics_dbscan` 메서드를 사용해 임의의 `eps` 값에 대해 DBSCAN 방식의 클러스터 추출을 선형 시간에 반복적으로 수행할 수 있습니다. `max_eps`를 더 작은 값으로 설정하면 실행 시간이 짧아지며, 이 값은 잠재적으로 도달 가능한 다른 점을 찾기 위한 각 점의 최대 이웃 반경으로 생각할 수 있습니다.

**[![optics_results](../../../scikit-learn/_images/sphx_glr_plot_optics_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_optics.html)**

OPTICS가 생성한 *도달 가능성* 거리를 사용하면 하나의 데이터셋 안에서 밀도가 가변적인 클러스터를 추출할 수 있습니다. 위 그래프에서 보듯이 *도달 가능성* 거리와 데이터셋의 `ordering_`을 결합하면 *도달 가능성 그래프*가 만들어지며, 여기서 점의 밀도는 Y축에 표시되고 점은 가까운 점이 인접하도록 정렬됩니다. 도달 가능성 그래프를 하나의 값에서 ‘자르면’ DBSCAN과 비슷한 결과가 나옵니다. ‘자른 선’ 위의 모든 점은 잡음으로 분류되며, 왼쪽에서 오른쪽으로 읽을 때 끊기는 곳마다 새로운 클러스터를 나타냅니다. OPTICS의 기본 클러스터 추출은 그래프 안의 가파른 경사를 살펴 클러스터를 찾으며, 사용자는 `xi` 매개변수로 무엇을 가파른 경사로 볼지 정의할 수 있습니다. 도달 가능성 그래프 덴드로그램으로 데이터의 계층적 표현을 생성하는 등 그래프 자체를 분석하는 다른 방법도 있으며, 알고리즘이 감지한 클러스터의 계층 구조는 `cluster_hierarchy_` 매개변수로 접근할 수 있습니다. 위 그래프는 평면 공간의 클러스터 색이 도달 가능성 그래프의 선형 구간 클러스터와 일치하도록 색을 입혔습니다. 파란색 클러스터와 빨간색 클러스터는 도달 가능성 그래프에서 인접해 있으며, 더 큰 부모 클러스터의 자식으로 계층적으로 표현할 수 있습니다.

예제

- [Demo of OPTICS clustering algorithm](https://scikit-learn.org/stable/auto_examples/cluster/plot_optics.html#sphx-glr-auto-examples-cluster-plot-optics-py "(sklref에서)")

DBSCAN과의 비교

OPTICS `cluster_optics_dbscan` 메서드의 결과와 DBSCAN의 결과는 매우 비슷하지만 항상 동일하지는 않으며, 구체적으로는 주변부 점과 잡음 점의 레이블이 다를 수 있습니다. 이는 부분적으로 OPTICS가 처리하는 각 밀집 영역의 첫 샘플들이 영역 안의 다른 점에 가까우면서도 도달 가능성 값이 커서, 때로 주변부가 아니라 잡음으로 표시되기 때문입니다. 이는 인접한 점을 주변부나 잡음으로 표시할 후보로 고려할 때 영향을 줍니다.

임의의 단일 `eps` 값에 대해서는 DBSCAN의 실행 시간이 OPTICS보다 짧은 경향이 있습니다. 하지만 `eps` 값을 바꾸면서 반복 실행하는 경우에는 OPTICS를 한 번 실행하는 것이 DBSCAN보다 누적 실행 시간이 짧을 수 있습니다. 또한 `eps`와 `max_eps`가 가까울 때만 OPTICS의 출력이 DBSCAN의 출력과 비슷하다는 점도 중요합니다.

계산 복잡도

공간 인덱싱 트리를 사용해 전체 거리 행렬의 계산을 피하고, 큰 샘플 집합에서 메모리를 효율적으로 사용할 수 있게 합니다. `metric` 키워드로 여러 거리 척도를 제공할 수 있습니다.

큰 데이터셋에서는 [`HDBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.HDBSCAN.html#sklearn.cluster.HDBSCAN "(sklref에서)")으로 비슷한(하지만 동일하지는 않은) 결과를 얻을 수 있습니다. HDBSCAN 구현은 멀티스레드이며 OPTICS보다 알고리즘의 실행 시간 복잡도가 더 좋지만, 메모리 확장성은 더 나쁩니다. HDBSCAN을 사용하면 시스템 메모리가 고갈될 만큼 매우 큰 데이터셋에서도 OPTICS는 (\(n^2\)이 아니라) \(n\)의 메모리 확장성을 유지합니다. 하지만 적절한 실제 경과 시간 안에 해를 얻으려면 `max_eps` 매개변수를 조정해야 할 가능성이 높습니다.

참고 문헌

- “OPTICS: ordering points to identify the clustering structure.” Ankerst,
  Mihael, Markus M. Breunig, Hans-Peter Kriegel, and Jörg Sander. In ACM Sigmod
  Record, vol. 28, no. 2, pp. 49-60. ACM, 1999.

## 2.3.10. BIRCH

[`Birch`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.Birch.html#sklearn.cluster.Birch "(sklref에서)")는 주어진 데이터에 대해 군집화 특성 트리(Clustering Feature Tree, CFT)라는 트리를 만듭니다. 데이터는 본질적으로 군집화 특성 노드(CF 노드)의 집합으로 손실 압축됩니다. CF 노드에는 군집화 특성 하위 클러스터(CF 하위 클러스터)라는 여러 하위 클러스터가 있으며, 비말단 CF 노드에 있는 이 CF 하위 클러스터는 CF 노드를 자식으로 가질 수 있습니다.

CF 하위 클러스터는 군집화에 필요한 정보를 담고 있어 전체 입력 데이터를 메모리에 담아 둘 필요가 없습니다. 이 정보에는 다음이 포함됩니다.

- 하위 클러스터의 샘플 수.
- 선형 합 - 모든 샘플의 합을 담은 n차원 벡터
- 제곱 합 - 모든 샘플의 L2 노름 제곱의 합.
- 중심점 - 선형 합 / n_samples를 다시 계산하지 않기 위함.
- 중심점의 제곱 노름.

BIRCH 알고리즘에는 임곗값과 분기 계수라는 두 매개변수가 있습니다. 분기 계수는 노드의 하위 클러스터 수를 제한하고, 임곗값은 들어오는 샘플과 기존 하위 클러스터 사이의 거리를 제한합니다.

이 알고리즘은 입력 데이터를 CFT의 리프에서 직접 얻는 하위 클러스터의 집합으로 축소하므로 데이터 축소 방법의 한 예로 볼 수 있습니다. 이 축소된 데이터는 전역 군집화기에 넣어 추가로 처리할 수 있습니다. 이 전역 군집화기는 `n_clusters`로 설정할 수 있습니다. `n_clusters`를 None으로 설정하면 리프의 하위 클러스터를 직접 읽어 내고, 그렇지 않으면 전역 군집화 단계가 이 하위 클러스터에 전역 클러스터의 레이블을 붙이고 샘플은 가장 가까운 하위 클러스터의 전역 레이블로 매핑됩니다.

알고리즘 설명

- 새로운 샘플은 CF 노드인 CF 트리의 루트에 삽입됩니다. 그런 다음 임곗값과 분기 계수 조건의 제약 아래에서, 병합한 뒤의 반경이 가장 작은 루트의 하위 클러스터와 병합됩니다. 하위 클러스터에 자식 노드가 있으면 리프에 도달할 때까지 이를 반복합니다. 리프에서 가장 가까운 하위 클러스터를 찾은 다음, 이 하위 클러스터와 부모 하위 클러스터들의 속성을 재귀적으로 갱신합니다.
- 새로운 샘플과 가장 가까운 하위 클러스터를 병합해 얻은 하위 클러스터의 반경이 임곗값의 제곱보다 크고 하위 클러스터의 수가 분기 계수보다 크면, 이 새로운 샘플에 임시로 공간을 할당합니다. 가장 멀리 떨어진 두 하위 클러스터를 취하고, 이 하위 클러스터들과의 거리에 기반해 하위 클러스터들을 두 그룹으로 나눕니다.
- 분할된 이 노드에 부모 하위 클러스터가 있고 새로운 하위 클러스터를 위한 자리가 있으면 부모를 둘로 나눕니다. 자리가 없으면 이 노드를 다시 둘로 나누고, 루트에 도달할 때까지 이 과정을 재귀적으로 계속합니다.

BIRCH와 MiniBatchKMeans 중 무엇을 사용할까요?

- BIRCH는 고차원 데이터로 잘 확장되지 않습니다. 경험적으로 `n_features`가 20보다 크면 일반적으로 MiniBatchKMeans를 사용하는 것이 더 좋습니다.
- 데이터 인스턴스의 수를 줄여야 하거나, 전처리 단계 등으로 많은 수의 하위 클러스터가 필요하다면 BIRCH가 MiniBatchKMeans보다 유용합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_birch_vs_minibatchkmeans_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_birch_vs_minibatchkmeans_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_birch_vs_minibatchkmeans.html)

partial_fit은 어떻게 사용할까요?

`partial_fit`을 호출할 때마다 전역 군집화를 계산하는 것을 피하려면 다음과 같이 하는 것이 좋습니다.

1. 처음에 `n_clusters=None`으로 설정합니다.
2. partial_fit을 여러 번 호출해 모든 데이터를 훈련합니다.
3. `brc.set_params(n_clusters=n_clusters)`를 사용해 `n_clusters`를 필요한 값으로 설정합니다.
4. 마지막으로 인수 없이 `partial_fit`을, 즉 `brc.partial_fit()`을 호출해 전역 군집화를 수행합니다.

참고 문헌

- Tian Zhang, Raghu Ramakrishnan, Maron Livny BIRCH: An efficient data
  clustering method for large databases.
  <https://www.cs.sfu.ca/CourseCentral/459/han/papers/zhang96.pdf>
- Roberto Perdisci JBirch - Java implementation of BIRCH clustering algorithm
  <https://code.google.com/archive/p/jbirch>

## 2.3.11. 군집화 성능 평가

군집화 알고리즘의 성능을 평가하는 것은 지도 분류 알고리즘의 오류 수나 정밀도와 재현율을 세는 것만큼 간단하지 않습니다. 특히 평가 지표는 클러스터 레이블의 절댓값을 고려해서는 안 되며, 이 군집화가 어떤 정답 클래스 집합과 비슷하게 데이터를 분리하는지, 또는 어떤 유사도 척도에 따라 같은 클래스에 속하는 구성원이 다른 클래스의 구성원보다 서로 더 비슷하다는 식의 가정을 만족하는지를 고려해야 합니다.

### 2.3.11.1. 랜드 지수

정답 클래스 할당 `labels_true`와 같은 샘플에 대한 군집화 알고리즘의 할당 `labels_pred`를 알고 있을 때, **(조정된 또는 조정되지 않은) 랜드 지수**는 순열을 무시하고 두 할당의 **유사도**를 측정하는 함수입니다:

```python
>>> from sklearn import metrics
>>> labels_true = [0, 0, 0, 1, 1, 1]
>>> labels_pred = [0, 0, 1, 1, 2, 2]
>>> metrics.rand_score(labels_true, labels_pred)
0.66
```

랜드 지수는 무작위 레이블에서 0.0에 가까운 값을 얻는다고 보장하지 않습니다. 조정 랜드 지수는 **우연에 대해 보정하므로** 이런 기준선을 제공합니다.

```python
>>> metrics.adjusted_rand_score(labels_true, labels_pred)
0.24
```

모든 군집화 지표에서와 마찬가지로, 예측 레이블에서 0과 1을 서로 바꾸고 2를 3으로 바꿔도 같은 점수를 얻습니다:

```python
>>> labels_pred = [1, 1, 0, 0, 3, 3]
>>> metrics.rand_score(labels_true, labels_pred)
0.66
>>> metrics.adjusted_rand_score(labels_true, labels_pred)
0.24
```

또한 [`rand_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.rand_score.html#sklearn.metrics.rand_score "(sklref에서)")와 [`adjusted_rand_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_rand_score.html#sklearn.metrics.adjusted_rand_score "(sklref에서)")는 모두 **대칭적입니다**. 즉 인수를 서로 바꿔도 점수가 바뀌지 않습니다. 따라서 **합의 척도**로 사용할 수 있습니다:

```python
>>> metrics.rand_score(labels_pred, labels_true)
0.66
>>> metrics.adjusted_rand_score(labels_pred, labels_true)
0.24
```

완벽한 레이블링의 점수는 1.0입니다:

```python
>>> labels_pred = labels_true[:]
>>> metrics.rand_score(labels_true, labels_pred)
1.0
>>> metrics.adjusted_rand_score(labels_true, labels_pred)
1.0
```

일치도가 낮은 레이블(예: 독립적인 레이블링)은 점수가 더 낮으며, 조정 랜드 지수의 경우 점수가 음수이거나 0에 가깝습니다. 하지만 조정되지 않은 랜드 지수의 경우 점수가 더 낮기는 해도 반드시 0에 가깝지는 않습니다:

```python
>>> labels_true = [0, 0, 0, 0, 0, 0, 1, 1]
>>> labels_pred = [0, 1, 2, 3, 4, 5, 5, 6]
>>> metrics.rand_score(labels_true, labels_pred)
0.39
>>> metrics.adjusted_rand_score(labels_true, labels_pred)
-0.072
```

장점:

- **해석 가능성**: 조정되지 않은 랜드 지수는 `labels_pred`와 `labels_true` 양쪽 모두에서 레이블이 같거나 양쪽 모두에서 다른 샘플 쌍의 수에 비례합니다.
- 임의의 `n_clusters` 값과 `n_samples` 값에 대해 **무작위(균일) 레이블 할당의 조정 랜드 지수 점수는 0.0에 가깝습니다**(예를 들어 조정되지 않은 랜드 지수나 V-척도에서는 그렇지 않습니다).
- **유계 범위**: 값이 낮을수록 레이블링이 다르다는 것을 나타내고, 비슷한 군집화는 (조정된 또는 조정되지 않은) 랜드 지수가 높으며, 1.0은 완벽하게 일치하는 점수입니다. 점수 범위는 조정되지 않은 랜드 지수가 [0, 1], 조정 랜드 지수가 [-0.5, 1]입니다.
- **클러스터 구조에 대해 아무런 가정도 하지 않음**: (조정된 또는 조정되지 않은) 랜드 지수는 모든 종류의 군집화 알고리즘을 비교하는 데 사용할 수 있습니다. 등방적인 덩어리 모양을 가정하는 k-평균 같은 군집화 알고리즘을, “접힌” 모양의 클러스터를 찾을 수 있는 스펙트럼 군집화 알고리즘의 결과와 비교하는 데도 사용할 수 있습니다.

단점:

- 관성과 달리 **(조정된 또는 조정되지 않은) 랜드 지수에는 정답 클래스에 대한 지식이 필요합니다**. 이는 실제로 거의 얻을 수 없거나 (지도 학습 설정에서처럼) 사람이 직접 레이블을 붙여야 합니다.

  하지만 (조정된 또는 조정되지 않은) 랜드 지수는 정답 없이 두 군집화를 비교할 수도 있습니다. 예를 들어 두 알고리즘이 얼마나 일치하는지, 또는 한 알고리즘이 무작위 초기화나 데이터의 무작위 부분 표본에 걸쳐 얼마나 안정적인지 측정할 수 있습니다.
- **조정되지 않은 랜드 지수는** 군집화 자체가 크게 다르더라도 **1.0에 가까운 경우가 많습니다**. 이는 랜드 지수를 군집화에서 나온 요소 쌍 레이블링의 정확도로 해석하면 이해할 수 있습니다. 실제로는 예측 군집화와 정답 군집화 양쪽 모두에서 `different` 쌍 레이블이 할당된 요소 쌍이 대다수인 경우가 많아, 일치하는 쌍 레이블의 비율이 높고 그 결과 점수도 높아집니다.

예제

- [Adjustment for chance in clustering performance evaluation](https://scikit-learn.org/stable/auto_examples/cluster/plot_adjusted_for_chance_measures.html#sphx-glr-auto-examples-cluster-plot-adjusted-for-chance-measures-py "(sklref에서)"): 무작위 할당에서 데이터셋 크기가 군집화 척도의 값에 미치는 영향 분석.

수학적 정식화

C가 정답 클래스 할당이고 K가 군집화이면, \(a\)와 \(b\)를 다음과 같이 정의합니다.

- \(a\), C에서 같은 집합에 있고 K에서도 같은 집합에 있는 요소 쌍의 수
- \(b\), C에서 다른 집합에 있고 K에서도 다른 집합에 있는 요소 쌍의 수

그러면 조정되지 않은 랜드 지수는 다음과 같습니다.

\[\text{RI} = \frac{a + b}{C_2^{n_{samples}}}\]

여기서 \(C_2^{n_{samples}}\)는 데이터셋에서 가능한 쌍의 총수입니다. 계산을 일관되게 수행하기만 하면 순서쌍으로 계산하든 순서 없는 쌍으로 계산하든 상관없습니다.

하지만 랜드 지수는 무작위 레이블 할당이 0에 가까운 값을 얻는다고 보장하지 않습니다(특히 클러스터의 수가 샘플의 수와 같은 자릿수일 때).

이 효과를 상쇄하기 위해, 다음과 같이 조정 랜드 지수를 정의해 무작위 레이블링의 기대 RI \(E[\text{RI}]\)를 뺄 수 있습니다.

\[\text{ARI} = \frac{\text{RI} - E[\text{RI}]}{\max(\text{RI}) - E[\text{RI}]}\]

참고 문헌

- [Comparing Partitions](https://link.springer.com/article/10.1007%2FBF01908075) L. Hubert and P.
  Arabie, Journal of Classification 1985
- [Properties of the Hubert-Arabie adjusted Rand index](https://psycnet.apa.org/record/2004-17801-007) D. Steinley, Psychological
  Methods 2004
- [Wikipedia의 Rand index 항목](https://en.wikipedia.org/wiki/Rand_index#Adjusted_Rand_index)
- [Minimum adjusted Rand index for two clusterings of a given size, 2022, J. E. Chacón and A. I. Rastrojo](https://doi.org/10.1007/s11634-022-00491-w)

### 2.3.11.2. 상호 정보량 기반 점수

정답 클래스 할당 `labels_true`와 같은 샘플에 대한 군집화 알고리즘의 할당 `labels_pred`를 알고 있을 때, **상호 정보량**은 순열을 무시하고 두 할당의 **일치도**를 측정하는 함수입니다. 이 척도에는 서로 다른 두 가지 정규화된 버전인 **정규화 상호 정보량(NMI)**과 **조정 상호 정보량(AMI)**이 있습니다. NMI는 문헌에서 자주 사용되고, AMI는 더 최근에 제안되었으며 **우연에 대해 정규화되어 있습니다**:

```python
>>> from sklearn import metrics
>>> labels_true = [0, 0, 0, 1, 1, 1]
>>> labels_pred = [0, 0, 1, 1, 2, 2]

>>> metrics.adjusted_mutual_info_score(labels_true, labels_pred)
0.22504
```

예측 레이블에서 0과 1을 서로 바꾸고 2를 3으로 바꿔도 같은 점수를 얻습니다:

```python
>>> labels_pred = [1, 1, 0, 0, 3, 3]
>>> metrics.adjusted_mutual_info_score(labels_true, labels_pred)
0.22504
```

[`mutual_info_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mutual_info_score.html#sklearn.metrics.mutual_info_score "(sklref에서)"), [`adjusted_mutual_info_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_mutual_info_score.html#sklearn.metrics.adjusted_mutual_info_score "(sklref에서)"), [`normalized_mutual_info_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.normalized_mutual_info_score.html#sklearn.metrics.normalized_mutual_info_score "(sklref에서)")는 모두 대칭적입니다. 즉 인수를 서로 바꿔도 점수가 바뀌지 않습니다. 따라서 **합의 척도**로 사용할 수 있습니다:

```python
>>> metrics.adjusted_mutual_info_score(labels_pred, labels_true)
0.22504
```

완벽한 레이블링의 점수는 1.0입니다:

```python
>>> labels_pred = labels_true[:]
>>> metrics.adjusted_mutual_info_score(labels_true, labels_pred)
1.0

>>> metrics.normalized_mutual_info_score(labels_true, labels_pred)
1.0
```

`mutual_info_score`의 경우에는 그렇지 않으므로 판단하기가 더 어렵습니다:

```python
>>> metrics.mutual_info_score(labels_true, labels_pred)
0.69
```

나쁜 레이블링(예: 독립적인 레이블링)의 점수는 양수가 아닙니다:

```python
>>> labels_true = [0, 1, 2, 0, 3, 4, 5, 1]
>>> labels_pred = [1, 1, 0, 0, 2, 2, 2, 2]
>>> metrics.adjusted_mutual_info_score(labels_true, labels_pred)
-0.10526
```

장점:

- 임의의 `n_clusters` 값과 `n_samples` 값에 대해 **무작위(균일) 레이블 할당의 AMI 점수는 0.0에 가깝습니다**(예를 들어 원시 상호 정보량이나 V-척도에서는 그렇지 않습니다).
- **상한이 1**: 0에 가까운 값은 두 레이블 할당이 대체로 독립적임을 나타내고, 1에 가까운 값은 상당히 일치함을 나타냅니다. 또한 AMI가 정확히 1이면 두 레이블 할당이 (순열을 적용하든 하지 않든) 같다는 것을 나타냅니다.

단점:

- 관성과 달리 **MI 기반 척도에는 정답 클래스에 대한 지식이 필요합니다**. 이는 실제로 거의 얻을 수 없거나 (지도 학습 설정에서처럼) 사람이 직접 레이블을 붙여야 합니다.

  하지만 MI 기반 척도는 정답 없이 두 군집화를 비교할 수도 있습니다. 예를 들어 두 알고리즘이 얼마나 일치하는지, 또는 한 알고리즘이 무작위 초기화나 데이터의 무작위 부분 표본에 걸쳐 얼마나 안정적인지 측정할 수 있습니다.
- NMI와 MI는 우연에 대해 조정되지 않습니다.

예제

- [Adjustment for chance in clustering performance evaluation](https://scikit-learn.org/stable/auto_examples/cluster/plot_adjusted_for_chance_measures.html#sphx-glr-auto-examples-cluster-plot-adjusted-for-chance-measures-py "(sklref에서)"): 무작위 할당에서 데이터셋 크기가 군집화 척도의 값에 미치는 영향 분석. 이 예제에는 조정 랜드 지수도 포함되어 있습니다.

수학적 정식화

(같은 객체 N개에 대한) 두 레이블 할당 \(U\)와 \(V\)가 있다고 가정합니다. 이들의 엔트로피는 분할 집합의 불확실성의 양이며 다음과 같이 정의됩니다.

\[H(U) = - \sum_{i=1}^{|U|}P(i)\log(P(i))\]

여기서 \(P(i) = |U_i| / N\)은 \(U\)에서 무작위로 고른 객체가 클래스 \(U_i\)에 속할 확률입니다. \(V\)도 마찬가지입니다.

\[H(V) = - \sum_{j=1}^{|V|}P'(j)\log(P'(j))\]

여기서 \(P'(j) = |V_j| / N\)입니다. \(U\)와 \(V\) 사이의 상호 정보량(MI)은 다음과 같이 계산합니다.

\[\text{MI}(U, V) = \sum_{i=1}^{|U|}\sum_{j=1}^{|V|}P(i, j)\log\left(\frac{P(i,j)}{P(i)P'(j)}\right)\]

여기서 \(P(i, j) = |U_i \cap V_j| / N\)은 무작위로 고른 객체가 클래스 \(U_i\)와 \(V_j\) 양쪽 모두에 속할 확률입니다.

집합의 카디널리티를 사용한 정식화로도 표현할 수 있습니다.

\[\text{MI}(U, V) = \sum_{i=1}^{|U|} \sum_{j=1}^{|V|} \frac{|U_i \cap V_j|}{N}\log\left(\frac{N|U_i \cap V_j|}{|U_i||V_j|}\right)\]

정규화 상호 정보량은 다음과 같이 정의됩니다.

\[\text{NMI}(U, V) = \frac{\text{MI}(U, V)}{\text{mean}(H(U), H(V))}\]

상호 정보량의 이 값과 정규화된 변형은 우연에 대해 조정되지 않으며, 레이블 할당 사이의 실제 “상호 정보량”과 관계없이 서로 다른 레이블(클러스터)의 수가 늘어날수록 증가하는 경향이 있습니다.

상호 정보량의 기댓값은 다음 식을 사용해 계산할 수 있습니다 [[VEB2009]](#veb2009). 이 식에서 \(a_i = |U_i|\)(\(U_i\)의 요소 수)이고 \(b_j = |V_j|\)(\(V_j\)의 요소 수)입니다.

\[E[\text{MI}(U,V)]=\sum_{i=1}^{|U|} \sum_{j=1}^{|V|} \sum_{n_{ij}=(a_i+b_j-N)^+
}^{\min(a_i, b_j)} \frac{n_{ij}}{N}\log \left( \frac{ N.n_{ij}}{a_i b_j}\right)
\frac{a_i!b_j!(N-a_i)!(N-b_j)!}{N!n_{ij}!(a_i-n_{ij})!(b_j-n_{ij})!
(N-a_i-b_j+n_{ij})!}\]

이 기댓값을 사용하면 조정 랜드 지수와 비슷한 형태로 조정 상호 정보량을 계산할 수 있습니다.

\[\text{AMI} = \frac{\text{MI} - E[\text{MI}]}{\text{mean}(H(U), H(V)) - E[\text{MI}]}\]

정규화 상호 정보량과 조정 상호 정보량에서 정규화하는 값은 보통 각 군집화의 엔트로피에 대한 어떤 *일반화된* 평균입니다. 여러 가지 일반화된 평균이 있으며, 그중 하나를 선호해야 하는 확고한 규칙은 없습니다. 이 결정은 대체로 분야별로 이루어집니다. 예를 들어 커뮤니티 탐지에서는 산술 평균이 가장 흔합니다. 각 정규화 방법은 “질적으로 비슷한 동작”을 제공합니다 [[YAT2016]](#yat2016). 이 구현에서는 `average_method` 매개변수로 이를 제어합니다.

Vinh et al. (2010)은 NMI와 AMI의 변형에 평균화 방법에 따른 이름을 붙였습니다 [[VEB2010]](#veb2010). 이들의 ‘sqrt’ 평균과 ‘sum’ 평균은 기하 평균과 산술 평균이며, 여기서는 더 널리 쓰이는 이 이름을 사용합니다.

참고 문헌

- Strehl, Alexander, and Joydeep Ghosh (2002). “Cluster ensembles - a
  knowledge reuse framework for combining multiple partitions”. Journal of
  Machine Learning Research 3: 583-617. [doi:10.1162/153244303321897735](https://strehl.com/download/strehl-jmlr02.pdf).
- [Wikipedia의 (정규화된) Mutual Information 항목](https://en.wikipedia.org/wiki/Mutual_Information)
- [Wikipedia의 Adjusted Mutual Information 항목](https://en.wikipedia.org/wiki/Adjusted_Mutual_Information)

[[VEB2009](#id14)]

Vinh, Epps, and Bailey, (2009). “Information theoretic measures
for clusterings comparison”. Proceedings of the 26th Annual International
Conference on Machine Learning - ICML ‘09. [doi:10.1145/1553374.1553511](https://dl.acm.org/citation.cfm?doid=1553374.1553511). ISBN
9781605585161.

[[VEB2010](#id16)]

Vinh, Epps, and Bailey, (2010). “Information Theoretic Measures
for Clusterings Comparison: Variants, Properties, Normalization and
Correction for Chance”. JMLR
<<https://jmlr.csail.mit.edu/papers/volume11/vinh10a/vinh10a.pdf>>

[[YAT2016](#id15)]

Yang, Algesheimer, and Tessone, (2016). “A comparative analysis
of community detection algorithms on artificial networks”. Scientific
Reports 6: 30750. [doi:10.1038/srep30750](https://www.nature.com/articles/srep30750).

### 2.3.11.3. 동질성, 완전성, V-척도

샘플의 정답 클래스 할당을 알고 있으면 조건부 엔트로피 분석을 사용해 직관적인 지표를 정의할 수 있습니다.

특히 Rosenberg와 Hirschberg (2007)는 모든 클러스터 할당에 대해 다음 두 가지 바람직한 목표를 정의합니다.

- **동질성(homogeneity)**: 각 클러스터에는 단일 클래스의 구성원만 있습니다.
- **완전성(completeness)**: 주어진 클래스의 모든 구성원이 같은 클러스터에 할당됩니다.

이 개념은 [`homogeneity_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.homogeneity_score.html#sklearn.metrics.homogeneity_score "(sklref에서)")와 [`completeness_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.completeness_score.html#sklearn.metrics.completeness_score "(sklref에서)")라는 점수로 바꿀 수 있습니다. 둘 다 하한이 0.0이고 상한이 1.0입니다(높을수록 좋습니다):

```python
>>> from sklearn import metrics
>>> labels_true = [0, 0, 0, 1, 1, 1]
>>> labels_pred = [0, 0, 1, 1, 2, 2]

>>> metrics.homogeneity_score(labels_true, labels_pred)
0.66

>>> metrics.completeness_score(labels_true, labels_pred)
0.42
```

이들의 조화 평균인 **V-척도**는 [`v_measure_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.v_measure_score.html#sklearn.metrics.v_measure_score "(sklref에서)")로 계산합니다:

```python
>>> metrics.v_measure_score(labels_true, labels_pred)
0.516
```

이 함수의 공식은 다음과 같습니다.

\[v = \frac{(1 + \beta) \times \text{homogeneity} \times \text{completeness}}{(\beta \times \text{homogeneity} + \text{completeness})}\]

`beta`의 기본값은 1.0이지만, beta에 1보다 작은 값을 사용하면:

```python
>>> metrics.v_measure_score(labels_true, labels_pred, beta=0.6)
0.547
```

동질성에 더 많은 가중치가 부여되고, 1보다 큰 값을 사용하면:

```python
>>> metrics.v_measure_score(labels_true, labels_pred, beta=1.8)
0.48
```

완전성에 더 많은 가중치가 부여됩니다.

V-척도는 실제로 집계 함수가 산술 평균인, 위에서 설명한 상호 정보량(NMI)과 같습니다 [[B2011]](#b2011).

동질성, 완전성, V-척도는 다음과 같이 [`homogeneity_completeness_v_measure`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.homogeneity_completeness_v_measure.html#sklearn.metrics.homogeneity_completeness_v_measure "(sklref에서)")를 사용해 한 번에 계산할 수 있습니다:

```python
>>> metrics.homogeneity_completeness_v_measure(labels_true, labels_pred)
(0.67, 0.42, 0.52)
```

다음 군집화 할당은 동질적이지만 완전하지는 않으므로 약간 더 낫습니다:

```python
>>> labels_pred = [0, 0, 0, 1, 2, 2]
>>> metrics.homogeneity_completeness_v_measure(labels_true, labels_pred)
(1.0, 0.68, 0.81)
```

참고

[`v_measure_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.v_measure_score.html#sklearn.metrics.v_measure_score "(sklref에서)")는 **대칭적입니다**. 같은 데이터셋에 대한 독립적인 두 할당의 **일치도**를 평가하는 데 사용할 수 있습니다.

[`completeness_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.completeness_score.html#sklearn.metrics.completeness_score "(sklref에서)")와 [`homogeneity_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.homogeneity_score.html#sklearn.metrics.homogeneity_score "(sklref에서)")의 경우에는 그렇지 않으며, 둘은 다음 관계로 묶여 있습니다:

```python
homogeneity_score(a, b) == completeness_score(b, a)
```

장점:

- **유계 점수**: 0.0은 가장 나쁜 점수이고 1.0은 완벽한 점수입니다.
- 직관적 해석: V-척도가 나쁜 군집화는 **동질성과 완전성 측면에서 질적으로 분석할 수 있어**, 할당이 어떤 ‘종류’의 실수를 하는지 더 잘 파악할 수 있습니다.
- **클러스터 구조에 대해 아무런 가정도 하지 않음**: 등방적인 덩어리 모양을 가정하는 k-평균 같은 군집화 알고리즘을, “접힌” 모양의 클러스터를 찾을 수 있는 스펙트럼 군집화 알고리즘의 결과와 비교하는 데 사용할 수 있습니다.

단점:

- 앞에서 소개한 지표는 **무작위 레이블링에 대해 정규화되어 있지 않습니다**. 즉 샘플, 클러스터, 정답 클래스의 수에 따라, 완전히 무작위인 레이블링이 동질성, 완전성, 따라서 v-척도에서 항상 같은 값을 내지는 않습니다. 특히 **클러스터의 수가 많으면 무작위 레이블링의 점수가 0이 되지 않습니다**.

  샘플 수가 천 개보다 많고 클러스터 수가 10개보다 적으면 이 문제를 무시해도 안전합니다. **샘플 크기가 더 작거나 클러스터 수가 더 많으면 조정 랜드 지수(ARI) 같은 조정된 지수를 사용하는 것이 더 안전합니다**.

[![../../../../scikit-learn/_images/sphx_glr_plot_adjusted_for_chance_measures_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_adjusted_for_chance_measures_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_adjusted_for_chance_measures.html)

- 이 지표에는 **정답 클래스에 대한 지식이 필요합니다**. 이는 실제로 거의 얻을 수 없거나 (지도 학습 설정에서처럼) 사람이 직접 레이블을 붙여야 합니다.

예제

- [Adjustment for chance in clustering performance evaluation](https://scikit-learn.org/stable/auto_examples/cluster/plot_adjusted_for_chance_measures.html#sphx-glr-auto-examples-cluster-plot-adjusted-for-chance-measures-py "(sklref에서)"): 무작위 할당에서 데이터셋 크기가 군집화 척도의 값에 미치는 영향 분석.

수학적 정식화

동질성 점수와 완전성 점수는 형식적으로 다음과 같습니다.

\[h = 1 - \frac{H(C|K)}{H(C)}\]

\[c = 1 - \frac{H(K|C)}{H(K)}\]

여기서 \(H(C|K)\)는 **클러스터 할당이 주어졌을 때 클래스의 조건부 엔트로피**이며 다음과 같습니다.

\[H(C|K) = - \sum_{c=1}^{|C|} \sum_{k=1}^{|K|} \frac{n_{c,k}}{n}
\cdot \log\left(\frac{n_{c,k}}{n_k}\right)\]

그리고 \(H(C)\)는 **클래스의 엔트로피**이며 다음과 같습니다.

\[H(C) = - \sum_{c=1}^{|C|} \frac{n_c}{n} \cdot \log\left(\frac{n_c}{n}\right)\]

여기서 \(n\)은 샘플의 총수이고, \(n_c\)와 \(n_k\)는 각각 클래스 \(c\)와 클러스터 \(k\)에 속하는 샘플의 수이며, \(n_{c,k}\)는 클러스터 \(k\)에 할당된 클래스 \(c\) 샘플의 수입니다.

**클래스가 주어졌을 때 클러스터의 조건부 엔트로피** \(H(K|C)\)와 **클러스터의 엔트로피** \(H(K)\)는 대칭적인 방식으로 정의됩니다.

Rosenberg와 Hirschberg는 더 나아가 **V-척도**를 **동질성과 완전성의 조화 평균**으로 정의합니다.

\[v = 2 \cdot \frac{h \cdot c}{h + c}\]

참고 문헌

- [V-Measure: A conditional entropy-based external cluster evaluation measure](https://aclweb.org/anthology/D/D07/D07-1043.pdf) Andrew Rosenberg and Julia
  Hirschberg, 2007

[[B2011](#id17)]

[Identification and Characterization of Events in Social Media](https://www.cs.columbia.edu/~hila/hila-thesis-distributed.pdf), Hila
Becker, PhD Thesis.

### 2.3.11.4. Fowlkes-Mallows 점수

원래의 Fowlkes-Mallows 지수(FMI)는 두 군집화 결과 사이의 유사도를 측정하기 위한 것으로, 본질적으로 비지도 비교입니다. ([`sklearn.metrics.fowlkes_mallows_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.fowlkes_mallows_score.html#sklearn.metrics.fowlkes_mallows_score "(sklref에서)")에 구현된) Fowlkes-Mallows 지수의 지도 방식 변형은 샘플의 정답 클래스 할당을 알고 있을 때 사용할 수 있습니다. FMI는 쌍별 정밀도와 재현율의 기하 평균으로 정의됩니다.

\[\text{FMI} = \frac{\text{TP}}{\sqrt{(\text{TP} + \text{FP}) (\text{TP} + \text{FN})}}\]

위 공식에서 각 항은 다음과 같습니다.

- `TP`(**참 양성**): 참 레이블과 예측 레이블 양쪽 모두에서 함께 군집화된 점 쌍의 수.
- `FP`(**거짓 양성**): 예측 레이블에서는 함께 군집화되었지만 참 레이블에서는 그렇지 않은 점 쌍의 수.
- `FN`(**거짓 음성**): 참 레이블에서는 함께 군집화되었지만 예측 레이블에서는 그렇지 않은 점 쌍의 수.

점수 범위는 0에서 1까지입니다. 값이 높으면 두 클러스터의 유사도가 높다는 것을 나타냅니다.

```python
>>> from sklearn import metrics
>>> labels_true = [0, 0, 0, 1, 1, 1]
>>> labels_pred = [0, 0, 1, 1, 2, 2]
```

```python
>>> metrics.fowlkes_mallows_score(labels_true, labels_pred)
0.47140
```

예측 레이블에서 0과 1을 서로 바꾸고 2를 3으로 바꿔도 같은 점수를 얻습니다:

```python
>>> labels_pred = [1, 1, 0, 0, 3, 3]

>>> metrics.fowlkes_mallows_score(labels_true, labels_pred)
0.47140
```

완벽한 레이블링의 점수는 1.0입니다:

```python
>>> labels_pred = labels_true[:]
>>> metrics.fowlkes_mallows_score(labels_true, labels_pred)
1.0
```

나쁜 레이블링(예: 독립적인 레이블링)의 점수는 0입니다:

```python
>>> labels_true = [0, 1, 2, 0, 3, 4, 5, 1]
>>> labels_pred = [1, 1, 0, 0, 2, 2, 2, 2]
>>> metrics.fowlkes_mallows_score(labels_true, labels_pred)
0.0
```

장점:

- 임의의 `n_clusters` 값과 `n_samples` 값에 대해 **무작위(균일) 레이블 할당의 FMI 점수는 0.0에 가깝습니다**(예를 들어 원시 상호 정보량이나 V-척도에서는 그렇지 않습니다).
- **상한이 1**: 0에 가까운 값은 두 레이블 할당이 대체로 독립적임을 나타내고, 1에 가까운 값은 상당히 일치함을 나타냅니다. 또한 값이 정확히 0이면 **완전히** 독립적인 레이블 할당임을 나타내고, FMI가 정확히 1이면 두 레이블 할당이 (순열을 적용하든 하지 않든) 같다는 것을 나타냅니다.
- **클러스터 구조에 대해 아무런 가정도 하지 않음**: 등방적인 덩어리 모양을 가정하는 k-평균 같은 군집화 알고리즘을, “접힌” 모양의 클러스터를 찾을 수 있는 스펙트럼 군집화 알고리즘의 결과와 비교하는 데 사용할 수 있습니다.

단점:

- 관성과 달리 **FMI 기반 척도에는 정답 클래스에 대한 지식이 필요합니다**. 이는 실제로 거의 얻을 수 없거나 (지도 학습 설정에서처럼) 사람이 직접 레이블을 붙여야 합니다.

참고 문헌

- E. B. Fowkles and C. L. Mallows, 1983. “A method for comparing two
  hierarchical clusterings”. Journal of the American Statistical Association.
  <https://www.tandfonline.com/doi/abs/10.1080/01621459.1983.10478008>
- [Wikipedia의 Fowlkes-Mallows Index 항목](https://en.wikipedia.org/wiki/Fowlkes-Mallows_index)

### 2.3.11.5. 실루엣 계수

정답 레이블을 모르면 모델 자체를 사용해 평가를 수행해야 합니다. 실루엣 계수([`sklearn.metrics.silhouette_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.silhouette_score.html#sklearn.metrics.silhouette_score "(sklref에서)"))는 이런 평가의 한 예로, 실루엣 계수 점수가 높을수록 클러스터가 더 잘 정의된 모델입니다. 실루엣 계수는 각 샘플에 대해 정의되며 두 가지 점수로 구성됩니다.

- **a**: 샘플과 같은 클래스에 있는 다른 모든 점 사이의 평균 거리.
- **b**: 샘플과 *다음으로 가까운 클러스터*에 있는 다른 모든 점 사이의 평균 거리.

단일 샘플의 실루엣 계수 *s*는 다음과 같습니다.

\[s = \frac{b - a}{max(a, b)}\]

샘플 집합의 실루엣 계수는 각 샘플의 실루엣 계수의 평균입니다.

```python
>>> from sklearn import metrics
>>> from sklearn.metrics import pairwise_distances
>>> from sklearn import datasets
>>> X, y = datasets.load_iris(return_X_y=True)
```

일반적인 사용에서는 실루엣 계수를 군집 분석의 결과에 적용합니다.

```python
>>> import numpy as np
>>> from sklearn.cluster import KMeans
>>> kmeans_model = KMeans(n_clusters=3, random_state=1).fit(X)
>>> labels = kmeans_model.labels_
>>> metrics.silhouette_score(X, labels, metric='euclidean')
0.55
```

장점:

- 점수는 잘못된 군집화를 나타내는 -1과 밀도가 매우 높은 군집화를 나타내는 +1 사이에 있습니다. 0에 가까운 점수는 클러스터가 겹친다는 것을 나타냅니다.
- 클러스터가 밀집되어 있고 잘 분리되어 있을 때 점수가 더 높으며, 이는 클러스터의 표준적인 개념과 부합합니다.

단점:

- 실루엣 계수는 일반적으로 DBSCAN으로 얻은 것과 같은 밀도 기반 클러스터 등 다른 개념의 클러스터보다 볼록한 클러스터에서 더 높습니다.

예제

- [Selecting the number of clusters with silhouette analysis on KMeans clustering](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_silhouette_analysis.html#sphx-glr-auto-examples-cluster-plot-kmeans-silhouette-analysis-py "(sklref에서)") : 이 예제에서는 실루엣 분석을 사용해 n_clusters의 최적값을 선택합니다.

참고 문헌

- Peter J. Rousseeuw (1987). [“Silhouettes: a Graphical Aid to the
  Interpretation and Validation of Cluster Analysis”](https://doi.org/10.1016/0377-0427(87)90125-7).
  Computational and Applied Mathematics 20: 53-65.

### 2.3.11.6. Calinski-Harabasz 지수

정답 레이블을 모르는 경우, 분산비 기준(Variance Ratio Criterion)이라고도 하는 Calinski-Harabasz 지수([`sklearn.metrics.calinski_harabasz_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.calinski_harabasz_score.html#sklearn.metrics.calinski_harabasz_score "(sklref에서)"))를 사용해 모델을 평가할 수 있습니다. Calinski-Harabasz 점수가 높을수록 클러스터가 더 잘 정의된 모델입니다.

이 지수는 모든 클러스터에 대한 클러스터 간 산포의 합과 클러스터 내 산포의 합의 비율입니다(여기서 산포는 거리 제곱의 합으로 정의합니다).

```python
>>> from sklearn import metrics
>>> from sklearn.metrics import pairwise_distances
>>> from sklearn import datasets
>>> X, y = datasets.load_iris(return_X_y=True)
```

일반적인 사용에서는 Calinski-Harabasz 지수를 군집 분석의 결과에 적용합니다.

```python
>>> import numpy as np
>>> from sklearn.cluster import KMeans
>>> kmeans_model = KMeans(n_clusters=3, random_state=1).fit(X)
>>> labels = kmeans_model.labels_
>>> metrics.calinski_harabasz_score(X, labels)
561.59
```

장점:

- 클러스터가 밀집되어 있고 잘 분리되어 있을 때 점수가 더 높으며, 이는 클러스터의 표준적인 개념과 부합합니다.
- 점수를 빠르게 계산할 수 있습니다.

단점:

- Calinski-Harabasz 지수는 일반적으로 DBSCAN으로 얻은 것과 같은 밀도 기반 클러스터 등 다른 개념의 클러스터보다 볼록한 클러스터에서 더 높습니다.

수학적 정식화

클러스터 \(k\)개로 군집화된 크기 \(n_E\)의 데이터 집합 \(E\)에 대해 Calinski-Harabasz 점수 \(s\)는 클러스터 간 산포 평균과 클러스터 내 산포의 비율로 정의됩니다.

\[s = \frac{\mathrm{tr}(B_k)}{\mathrm{tr}(W_k)} \times \frac{n_E - k}{k - 1}\]

여기서 \(\mathrm{tr}(B_k)\)는 그룹 간 산포 행렬의 대각합이고 \(\mathrm{tr}(W_k)\)는 클러스터 내 산포 행렬의 대각합이며, 두 행렬은 다음과 같이 정의됩니다.

\[W_k = \sum_{q=1}^k \sum_{x \in C_q} (x - c_q) (x - c_q)^T\]

\[B_k = \sum_{q=1}^k n_q (c_q - c_E) (c_q - c_E)^T\]

여기서 \(C_q\)는 클러스터 \(q\)에 있는 점의 집합, \(c_q\)는 클러스터 \(q\)의 중심, \(c_E\)는 \(E\)의 중심, \(n_q\)는 클러스터 \(q\)에 있는 점의 수입니다.

참고 문헌

- Caliński, T., & Harabasz, J. (1974). [“A Dendrite Method for Cluster Analysis”](https://www.researchgate.net/publication/233096619_A_Dendrite_Method_for_Cluster_Analysis).
  [Communications in Statistics-theory and Methods 3: 1-27](https://doi.org/10.1080/03610927408827101).

### 2.3.11.7. Davies-Bouldin 지수

정답 레이블을 모르는 경우 Davies-Bouldin 지수([`sklearn.metrics.davies_bouldin_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.davies_bouldin_score.html#sklearn.metrics.davies_bouldin_score "(sklref에서)"))를 사용해 모델을 평가할 수 있습니다. Davies-Bouldin 지수가 낮을수록 클러스터가 더 잘 분리된 모델입니다.

이 지수는 클러스터 사이의 평균 ‘유사도’를 나타내며, 여기서 유사도는 클러스터 사이의 거리를 클러스터 자체의 크기와 비교하는 척도입니다.

가능한 가장 낮은 점수는 0입니다. 0에 가까울수록 더 좋은 분할임을 나타냅니다.

일반적인 사용에서는 다음과 같이 Davies-Bouldin 지수를 군집 분석의 결과에 적용합니다.

```python
>>> from sklearn import datasets
>>> iris = datasets.load_iris()
>>> X = iris.data
>>> from sklearn.cluster import KMeans
>>> from sklearn.metrics import davies_bouldin_score
>>> kmeans = KMeans(n_clusters=3, random_state=1).fit(X)
>>> labels = kmeans.labels_
>>> davies_bouldin_score(X, labels)
0.666
```

장점:

- Davies-Bouldin의 계산은 실루엣 점수의 계산보다 단순합니다.
- 이 지수는 계산에 점별 거리만 사용하므로 전적으로 데이터셋에 내재된 양과 특성에만 기반합니다.

단점:

- Davies-Bouldin 지수는 일반적으로 DBSCAN으로 얻은 것과 같은 밀도 기반 클러스터 등 다른 개념의 클러스터보다 볼록한 클러스터에서 더 높습니다.
- 중심점 거리를 사용하므로 거리 척도가 유클리드 공간으로 제한됩니다.

수학적 정식화

이 지수는 \(i=1, ..., k\)에 대해 각 클러스터 \(C_i\)와 그와 가장 비슷한 클러스터 \(C_j\) 사이의 평균 유사도로 정의됩니다. 이 지수의 맥락에서 유사도는 다음 둘을 절충하는 척도 \(R_{ij}\)로 정의됩니다.

- \(s_i\), 클러스터 \(i\)의 각 점과 그 클러스터의 중심점 사이의 평균 거리(클러스터 지름이라고도 합니다).
- \(d_{ij}\), 클러스터 중심점 \(i\)와 \(j\) 사이의 거리.

음이 아니고 대칭적이 되도록 \(R_{ij}\)를 구성하는 간단한 선택은 다음과 같습니다.

\[R_{ij} = \frac{s_i + s_j}{d_{ij}}\]

그러면 Davies-Bouldin 지수는 다음과 같이 정의됩니다.

\[DB = \frac{1}{k} \sum_{i=1}^k \max_{i \neq j} R_{ij}\]

참고 문헌

- Davies, David L.; Bouldin, Donald W. (1979). [“A Cluster Separation
  Measure”](https://doi.org/10.1109/TPAMI.1979.4766909) IEEE Transactions on Pattern Analysis
  and Machine Intelligence. PAMI-1 (2): 224-227.
- Halkidi, Maria; Batistakis, Yannis; Vazirgiannis, Michalis (2001). [“On
  Clustering Validation Techniques”](https://doi.org/10.1023/A:1012801612483) Journal of
  Intelligent Information Systems, 17(2-3), 107-145.
- [Wikipedia의 Davies-Bouldin index 항목](https://en.wikipedia.org/wiki/Davies-Bouldin_index).

### 2.3.11.8. 분할표 행렬

분할표 행렬([`sklearn.metrics.cluster.contingency_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cluster.contingency_matrix.html#sklearn.metrics.cluster.contingency_matrix "(sklref에서)"))은 모든 참/예측 클러스터 쌍의 교집합 카디널리티를 보고합니다. 분할표 행렬은 샘플이 독립 항등 분포를 따르고 군집화되지 않은 인스턴스를 고려할 필요가 없는 모든 군집화 지표에 대한 충분 통계량을 제공합니다.

다음은 예입니다:

```python
>>> from sklearn.metrics.cluster import contingency_matrix
>>> x = ["a", "a", "a", "b", "b", "b"]
>>> y = [0, 0, 1, 1, 2, 2]
>>> contingency_matrix(x, y)
array([[2, 1, 0],
       [0, 1, 2]])
```

출력 배열의 첫 번째 행은 참 클러스터가 “a”인 샘플이 세 개 있음을 나타냅니다. 이 중 두 개는 예측 클러스터 0에, 한 개는 1에 있고, 2에는 없습니다. 두 번째 행은 참 클러스터가 “b”인 샘플이 세 개 있음을 나타냅니다. 이 중 예측 클러스터 0에는 없고, 한 개는 1에, 두 개는 2에 있습니다.

분류의 [혼동 행렬](model_evaluation.md#confusion-matrix)은 행과 열의 순서가 클래스 목록에 대응하는 정사각 분할표 행렬입니다.

장점:

- 각 참 클러스터가 예측 클러스터에 걸쳐 어떻게 퍼져 있는지, 그리고 그 반대는 어떤지 살펴볼 수 있습니다.
- 계산된 분할표는 보통 두 군집화 사이의 (이 문서에 나열된 다른 것들과 같은) 유사도 통계량을 계산하는 데 활용됩니다.

단점:

- 분할표 행렬은 클러스터 수가 적으면 해석하기 쉽지만, 클러스터 수가 많으면 해석하기가 매우 어려워집니다.
- 군집화 최적화의 목적 함수로 사용할 단일 지표를 제공하지 않습니다.

참고 문헌

- [Wikipedia의 contingency matrix 항목](https://en.wikipedia.org/wiki/Contingency_table)

### 2.3.11.9. 쌍 혼동 행렬

쌍 혼동 행렬([`sklearn.metrics.cluster.pair_confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cluster.pair_confusion_matrix.html#sklearn.metrics.cluster.pair_confusion_matrix "(sklref에서)"))은 2x2 유사도 행렬로,

\[\begin{split}C = \left[\begin{matrix}
C_{00} & C_{01} \\
C_{10} & C_{11}
\end{matrix}\right]\end{split}\]

모든 샘플 쌍을 고려하고 참 군집화와 예측 군집화에서 같은 클러스터에 할당된 쌍과 다른 클러스터에 할당된 쌍을 세어 계산한, 두 군집화 사이의 행렬입니다.

이 행렬의 항목은 다음과 같습니다.

\(C_{00}\) : 두 군집화 모두에서 샘플이 함께 군집화되지 않은 쌍의 수

\(C_{10}\) : 참 레이블 군집화에서는 샘플이 함께 군집화되었지만 다른 군집화에서는 함께 군집화되지 않은 쌍의 수

\(C_{01}\) : 참 레이블 군집화에서는 샘플이 함께 군집화되지 않았지만 다른 군집화에서는 함께 군집화된 쌍의 수

\(C_{11}\) : 두 군집화 모두에서 샘플이 함께 군집화된 쌍의 수

함께 군집화된 샘플 쌍을 양성 쌍으로 보면, 이진 분류에서와 같이 참 음성의 수는 \(C_{00}\), 거짓 음성의 수는 \(C_{10}\), 참 양성의 수는 \(C_{11}\), 거짓 양성의 수는 \(C_{01}\)입니다.

완벽하게 일치하는 레이블링은 실제 레이블 값과 관계없이 0이 아닌 항목이 모두 대각선에 있습니다:

```python
>>> from sklearn.metrics.cluster import pair_confusion_matrix
>>> pair_confusion_matrix([0, 0, 1, 1], [0, 0, 1, 1])
array([[8, 0],
       [0, 4]])
```

```python
>>> pair_confusion_matrix([0, 0, 1, 1], [1, 1, 0, 0])
array([[8, 0],
       [0, 4]])
```

모든 클래스 구성원을 같은 클러스터에 할당하는 레이블링은 완전하지만 항상 순수하지는 않을 수 있으므로 페널티를 받으며, 대각선 밖에 0이 아닌 항목이 있습니다:

```python
>>> pair_confusion_matrix([0, 0, 1, 2], [0, 0, 1, 1])
array([[8, 2],
       [0, 2]])
```

이 행렬은 대칭이 아닙니다:

```python
>>> pair_confusion_matrix([0, 0, 1, 1], [0, 0, 1, 2])
array([[8, 0],
       [2, 2]])
```

클래스 구성원이 서로 다른 클러스터에 완전히 흩어져 있으면 할당이 전혀 완전하지 않으므로, 행렬의 대각 항목이 모두 0입니다:

```python
>>> pair_confusion_matrix([0, 0, 0, 0], [0, 1, 2, 3])
array([[ 0,  0],
       [12,  0]])
```

참고 문헌

- [“Comparing Partitions”](https://doi.org/10.1007/BF01908075) L. Hubert and P. Arabie,
  Journal of Classification 1985
