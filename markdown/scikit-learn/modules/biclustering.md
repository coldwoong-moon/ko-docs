<!-- 원문: https://scikit-learn.org/stable/modules/biclustering.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 2.4. 이중 군집화

이중 군집화 알고리즘은 데이터 행렬의 행과 열을 동시에 군집화합니다. 이렇게 행과 열로 이루어진 클러스터를 이중 클러스터(bicluster)라고 합니다. 각 이중 클러스터는 원하는 성질을 지닌, 원래 데이터 행렬의 부분 행렬을 결정합니다.

예를 들어 형상 `(10, 10)`의 행렬이 주어졌을 때, 행 세 개와 열 두 개로 이루어진 가능한 이중 클러스터 하나는 형상 `(3, 2)`의 부분 행렬을 유도합니다:

```python
>>> import numpy as np
>>> data = np.arange(100).reshape(10, 10)
>>> rows = np.array([0, 2, 3])[:, np.newaxis]
>>> columns = np.array([1, 2])
>>> data[rows, columns]
array([[ 1,  2],
       [21, 22],
       [31, 32]])
```

시각화를 위해, 이중 클러스터가 주어지면 그 이중 클러스터가 연속되도록 데이터 행렬의 행과 열을 재배열할 수 있습니다.

이중 클러스터를 정의하는 방식은 알고리즘마다 다릅니다. 흔한 유형은 다음과 같습니다.

- 상숫값, 상수 행 또는 상수 열
- 유난히 높거나 낮은 값
- 분산이 작은 부분 행렬
- 상관된 행 또는 열

행과 열을 이중 클러스터에 할당하는 방식도 알고리즘마다 달라서 이중 클러스터 구조가 달라집니다. 행과 열이 분할로 나뉘면 블록 대각 구조나 체커보드 구조가 생깁니다.

각 행과 각 열이 정확히 하나의 이중 클러스터에 속하면, 데이터 행렬의 행과 열을 재배열했을 때 이중 클러스터가 대각선에 드러납니다. 다음은 이중 클러스터의 평균값이 다른 행과 열보다 높은 구조의 예입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_spectral_coclustering_003.png.webp](../../../scikit-learn/_images/sphx_glr_plot_spectral_coclustering_003.png.webp)](https://scikit-learn.org/stable/auto_examples/bicluster/images/sphx_glr_plot_spectral_coclustering_003.png)

행과 열을 분할해 만든 이중 클러스터의 예.

체커보드의 경우 각 행은 모든 열 클러스터에 속하고 각 열은 모든 행 클러스터에 속합니다. 다음은 각 이중 클러스터 안에서 값의 분산이 작은 구조의 예입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_spectral_biclustering_003.png.webp](../../../scikit-learn/_images/sphx_glr_plot_spectral_biclustering_003.png.webp)](https://scikit-learn.org/stable/auto_examples/bicluster/images/sphx_glr_plot_spectral_biclustering_003.png)

체커보드 이중 클러스터의 예.

모델을 학습시킨 다음 행과 열의 클러스터 소속은 `rows_` 어트리뷰트와 `columns_` 어트리뷰트에서 찾을 수 있습니다. `rows_[i]`는 이중 클러스터 `i`에 속하는 행에 해당하는 항목이 0이 아닌 이진 벡터입니다. 마찬가지로 `columns_[i]`는 이중 클러스터 `i`에 속하는 열을 나타냅니다.

일부 모델에는 `row_labels_` 어트리뷰트와 `column_labels_` 어트리뷰트도 있습니다. 이 모델들은 블록 대각 및 체커보드 이중 클러스터 구조에서처럼 행과 열을 분할합니다.

참고

이중 군집화는 여러 분야에서 co-clustering, two-mode clustering, two-way clustering, block clustering, coupled two-way clustering 등 다른 이름으로도 많이 불립니다. Spectral Co-Clustering 알고리즘 같은 일부 알고리즘의 이름에는 이런 다른 이름이 반영되어 있습니다.

## 2.4.1. 스펙트럼 공동 군집화

[`SpectralCoclustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.SpectralCoclustering.html#sklearn.cluster.SpectralCoclustering "(sklref에서)") 알고리즘은 대응하는 다른 행과 열의 값보다 값이 더 높은 이중 클러스터를 찾습니다. 각 행과 각 열은 정확히 하나의 이중 클러스터에 속하므로, 분할이 연속되도록 행과 열을 재배열하면 이런 높은 값이 대각선을 따라 드러납니다.

참고

이 알고리즘은 입력 데이터 행렬을 이분 그래프로 취급합니다. 행렬의 행과 열은 두 정점 집합에 해당하고, 각 항목은 행과 열 사이의 간선에 해당합니다. 알고리즘은 이 그래프의 정규화 절단을 근사해 무거운 부분 그래프를 찾습니다.

### 2.4.1.1. 수학적 정식화

최적의 정규화 절단에 대한 근사해는 그래프 라플라시안의 일반화된 고윳값 분해로 찾을 수 있습니다. 보통 이는 라플라시안 행렬을 직접 다룬다는 뜻입니다. 원래 데이터 행렬 \(A\)의 형상이 \(m \times n\)이면, 대응하는 이분 그래프의 라플라시안 행렬의 형상은 \((m + n) \times (m + n)\)입니다. 하지만 이 경우에는 더 작고 효율적인 \(A\)를 직접 다룰 수 있습니다.

입력 행렬 \(A\)는 다음과 같이 전처리됩니다.

\[A_n = R^{-1/2} A C^{-1/2}\]

여기서 \(R\)은 항목 \(i\)가 \(\sum_{j} A_{ij}\)인 대각 행렬이고, \(C\)는 항목 \(j\)가 \(\sum_{i} A_{ij}\)인 대각 행렬입니다.

특잇값 분해 \(A_n = U \Sigma V^\top\)은 \(A\)의 행과 열의 분할을 제공합니다. 왼쪽 특이 벡터의 부분 집합은 행 분할을, 오른쪽 특이 벡터의 부분 집합은 열 분할을 제공합니다.

두 번째부터 시작하는 \(\ell = \lceil \log_2 k \rceil\)개의 특이 벡터가 원하는 분할 정보를 제공합니다. 이들을 사용해 행렬 \(Z\)를 만듭니다.

\[\begin{split}Z = \begin{bmatrix} R^{-1/2} U \\\\
C^{-1/2} V
\end{bmatrix}\end{split}\]

여기서 \(U\)의 열은 \(u_2, \dots, u_{\ell + 1}\)이고, \(V\)도 마찬가지입니다.

그런 다음 [k-평균](clustering.md#k-means)을 사용해 \(Z\)의 행을 군집화합니다. 처음 `n_rows`개의 레이블은 행 분할을, 나머지 `n_columns`개의 레이블은 열 분할을 제공합니다.

예제

- [A demo of the Spectral Co-Clustering algorithm](https://scikit-learn.org/stable/auto_examples/bicluster/plot_spectral_coclustering.html#sphx-glr-auto-examples-bicluster-plot-spectral-coclustering-py "(sklref에서)"): 이중 클러스터가 있는 데이터 행렬을 생성하고 이 방법을 적용하는 방법을 보여 주는 간단한 예.
- [Biclustering documents with the Spectral Co-clustering algorithm](https://scikit-learn.org/stable/auto_examples/bicluster/plot_bicluster_newsgroups.html#sphx-glr-auto-examples-bicluster-plot-bicluster-newsgroups-py "(sklref에서)"): twenty newsgroup 데이터셋에서 이중 클러스터를 찾는 예.

참고 문헌

- Dhillon, Inderjit S, 2001. [Co-clustering documents and words using
  bipartite spectral graph partitioning](https://doi.org/10.1145/502512.502550)

## 2.4.2. 스펙트럼 이중 군집화

[`SpectralBiclustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.SpectralBiclustering.html#sklearn.cluster.SpectralBiclustering "(sklref에서)") 알고리즘은 입력 데이터 행렬에 숨겨진 체커보드 구조가 있다고 가정합니다. 이런 구조가 있는 행렬의 행과 열은, 행 클러스터와 열 클러스터의 데카르트 곱에 있는 모든 이중 클러스터의 항목이 근사적으로 상수가 되도록 분할할 수 있습니다. 예를 들어 행 분할이 두 개이고 열 분할이 세 개이면, 각 행은 세 개의 이중 클러스터에 속하고 각 열은 두 개의 이중 클러스터에 속합니다.

이 알고리즘은 대응하는 블록별 상수 체커보드 행렬이 원래 행렬을 잘 근사하도록 행렬의 행과 열을 분할합니다.

### 2.4.2.1. 수학적 정식화

먼저 입력 행렬 \(A\)를 정규화해 체커보드 패턴을 더 뚜렷하게 만듭니다. 가능한 방법은 세 가지입니다.

1. *독립적인 행과 열 정규화*: 스펙트럼 공동 군집화에서와 같습니다. 이 방법은 행의 합을 상수로, 열의 합을 다른 상수로 만듭니다.
2. **이중 확률화(bistochastization)**: 수렴할 때까지 행과 열의 정규화를 반복합니다. 이 방법은 행과 열의 합을 모두 같은 상수로 만듭니다.
3. **로그 정규화**: 데이터 행렬의 로그 \(L = \log A\)를 계산합니다. 그런 다음 \(L\)의 열 평균 \(\overline{L_{i \cdot}}\), 행 평균 \(\overline{L_{\cdot j}}\), 전체 평균 \(\overline{L_{\cdot \cdot}}\)을 계산합니다. 최종 행렬은 다음 식에 따라 계산합니다.

\[K_{ij} = L_{ij} - \overline{L_{i \cdot}} - \overline{L_{\cdot
j}} + \overline{L_{\cdot \cdot}}\]

정규화한 다음에는 스펙트럼 공동 군집화 알고리즘에서와 마찬가지로 처음 몇 개의 특이 벡터를 계산합니다.

로그 정규화를 사용했다면 모든 특이 벡터가 의미가 있습니다. 하지만 독립 정규화나 이중 확률화를 사용했다면 첫 번째 특이 벡터 \(u_1\)과 \(v_1\)은 버립니다. 이제부터 “첫 번째” 특이 벡터는 로그 정규화의 경우를 제외하면 \(u_2 \dots u_{p+1}\)과 \(v_2 \dots v_{p+1}\)을 가리킵니다.

이 특이 벡터들이 주어지면, 조각별 상수 벡터로 얼마나 잘 근사할 수 있는지에 따라 순위를 매깁니다. 각 벡터의 근사는 1차원 k-평균을 사용해 찾고 유클리드 거리를 사용해 점수를 매깁니다. 가장 좋은 왼쪽 특이 벡터와 오른쪽 특이 벡터의 부분 집합을 선택합니다. 그런 다음 데이터를 이 가장 좋은 특이 벡터 부분 집합에 투영하고 군집화합니다.

예를 들어 특이 벡터 \(p\)개를 계산했다면, 앞에서 설명한 대로 가장 좋은 \(q\)개를 찾습니다. 여기서 \(q<p\)입니다. \(U\)를 가장 좋은 왼쪽 특이 벡터 \(q\)개를 열로 하는 행렬이라 하고, 오른쪽에 대해서도 마찬가지로 \(V\)를 정의합니다. 행을 분할하려면 \(A\)의 행을 \(q\)차원 공간에 투영합니다: \(A * V\). 이 \(m \times q\) 행렬의 행 \(m\)개를 샘플로 취급하고 k-평균으로 군집화하면 행 레이블을 얻습니다. 마찬가지로 열을 \(A^{\top} * U\)에 투영하고 이 \(n \times q\) 행렬을 군집화하면 열 레이블을 얻습니다.

예제

- [A demo of the Spectral Biclustering algorithm](https://scikit-learn.org/stable/auto_examples/bicluster/plot_spectral_biclustering.html#sphx-glr-auto-examples-bicluster-plot-spectral-biclustering-py "(sklref에서)"): 체커보드 행렬을 생성하고 이중 군집화하는 방법을 보여 주는 간단한 예.

참고 문헌

- Kluger, Yuval, et. al., 2003. [Spectral biclustering of microarray
  data: coclustering genes and conditions](https://doi.org/10.1101/gr.648603)

## 2.4.3. 이중 군집화 평가

이중 군집화 결과를 평가하는 방법에는 내부 평가와 외부 평가 두 가지가 있습니다. 클러스터 안정성 같은 내부 척도는 데이터와 결과 자체에만 의존합니다. 현재 scikit-learn에는 내부 이중 클러스터 척도가 없습니다. 외부 척도는 참 해답 같은 외부 정보원을 참조합니다. 실제 데이터를 다룰 때는 보통 참 해답을 알 수 없지만, 인공 데이터의 이중 군집화는 참 해답을 알고 있다는 바로 그 이유로 알고리즘을 평가하는 데 유용할 수 있습니다.

찾은 이중 클러스터 집합을 참 이중 클러스터 집합과 비교하려면 두 가지 유사도 척도가 필요합니다. 개별 이중 클러스터에 대한 유사도 척도와, 이 개별 유사도를 전체 점수로 결합하는 방법입니다.

개별 이중 클러스터를 비교하는 데 여러 척도가 사용되어 왔습니다. 현재는 자카드 지수만 구현되어 있습니다.

\[J(A, B) = \frac{|A \cap B|}{|A| + |B| - |A \cap B|}\]

여기서 \(A\)와 \(B\)는 이중 클러스터이고, \(|A \cap B|\)는 교집합의 요소 수입니다. 자카드 지수는 이중 클러스터가 전혀 겹치지 않을 때 최솟값 0이 되고, 동일할 때 최댓값 1이 됩니다.

두 이중 클러스터 집합을 비교하는 여러 방법이 개발되었습니다. 현재는 [`consensus_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.consensus_score.html#sklearn.metrics.consensus_score "(sklref에서)")(Hochreiter et. al., 2010)만 사용할 수 있습니다.

1. 자카드 지수나 비슷한 척도를 사용해 각 집합에서 하나씩 고른 이중 클러스터 쌍의 유사도를 계산합니다.
2. 유사도의 합이 최대가 되도록 한 집합의 이중 클러스터를 다른 집합의 이중 클러스터에 일대일로 할당합니다. 이 단계는 수정된 Jonker-Volgenant 알고리즘을 사용하는 `scipy.optimize.linear_sum_assignment`로 수행합니다.
3. 최종 유사도 합을 더 큰 집합의 크기로 나눕니다.

최소 합의 점수 0은 모든 이중 클러스터 쌍이 완전히 다를 때 나옵니다. 최대 점수 1은 두 집합이 동일할 때 나옵니다.

참고 문헌

- Hochreiter, Bodenhofer, et. al., 2010. [FABIA: factor analysis
  for bicluster acquisition](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2881408/).
