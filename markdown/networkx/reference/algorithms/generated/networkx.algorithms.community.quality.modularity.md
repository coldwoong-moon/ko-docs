<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.quality.modularity.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# modularity

**modularity(*G*, *communities*, *weight='weight'*, *resolution=1*)**
  그래프의 주어진 분할의 모듈성을 반환합니다.

  모듈성은 [[1]](#r6937dc4d2017-1)에서 다음과 같이 정의합니다.

  \[Q = \frac{1}{2m} \sum_{ij} \left( A_{ij} - \gamma\frac{k_ik_j}{2m}\right) \delta(c_i,c_j)\]

  여기서 \(m\)은 간선의 수(또는 [[5]](#r6937dc4d2017-5)에서처럼 모든 간선 가중치의 합)이고, \(A\)는 `G`의 인접 행렬이며, \(k_i\)는 \(i\)의 (가중) 차수이고, \(\gamma\)는 해상도 매개변수이며, \(\delta(c_i, c_j)\)는 \(i\)와 \(j\)가 같은 커뮤니티에 있으면 1이고 그렇지 않으면 0입니다.

  [[2]](#r6937dc4d2017-2)에 따르면(그리고 약간의 대수 계산으로 확인하면) 이 식은 다음과 같이 정리할 수 있습니다.

  \[Q = \sum_{c=1}^{n} \left[ \frac{L_c}{m} - \gamma\left( \frac{k_c}{2m} \right) ^2 \right]\]

  여기서 합은 모든 커뮤니티 \(c\)에 대해 구하고, \(m\)은 간선의 수이며, \(L_c\)는 커뮤니티 \(c\)의 커뮤니티 내부 링크 수이고, \(k_c\)는 커뮤니티 \(c\)에 있는 노드의 차수의 합이며, \(\gamma\)는 해상도 매개변수입니다.

  해상도 매개변수는 그룹 내부 간선과 그룹 사이 간선 사이의 임의의 절충을 설정합니다. 여러 gamma 값으로 같은 네트워크를 분석한 다음 결과를 결합하면 더 복잡한 그룹화 패턴을 발견할 수 있습니다 [[3]](#r6937dc4d2017-3). 그렇지만 단순히 gamma=1을 사용하는 경우가 매우 흔합니다. gamma의 선택에 관한 자세한 내용은 [[4]](#r6937dc4d2017-4)에 있습니다.

  두 번째 공식이 모듈성 계산에 실제로 사용되는 공식입니다. 유향 그래프의 경우 두 번째 공식에서 \(k_c^2\)을 \(k^{in}_c k^{out}_c\)로 바꿉니다.

  **매개변수:**
    **G : NetworkX Graph**

    **communities : list or iterable of set of nodes**
      이 노드 집합들은 G의 노드의 분할을 나타내야 합니다.

    **weight : string or None, optional (default=”weight”)**
      가중치로 사용할 수치 값을 담은 간선 속성입니다. None이거나 간선에 그 속성이 없으면 그 간선의 가중치는 1입니다.

    **resolution : float (default=1)**
      해상도가 1보다 작으면 모듈성은 더 큰 커뮤니티를 선호합니다. 1보다 크면 더 작은 커뮤니티를 선호합니다.

  **반환값:**
    **Q : float**
      분할의 모듈성입니다.

  **예외:**
    **NotAPartition**
      `communities`가 `G`의 노드의 분할이 아닌 경우.

  참고 문헌

  [[1](#id1)]

  M. E. J. Newman “Networks: An Introduction”, page 224.
  Oxford University Press, 2011.

  [[2](#id3)]

  Clauset, Aaron, Mark EJ Newman, and Cristopher Moore.
  “Finding community structure in very large networks.”
  Phys. Rev. E 70.6 (2004). <<https://arxiv.org/abs/cond-mat/0408187>>

  [[3](#id4)]

  Reichardt and Bornholdt “Statistical Mechanics of Community Detection”
  Phys. Rev. E 74, 016110, 2006. <https://doi.org/10.1103/PhysRevE.74.016110>

  [[4](#id5)]

  M. E. J. Newman, “Equivalence between modularity optimization and
  maximum likelihood methods for community detection”
  Phys. Rev. E 94, 052315, 2016. <https://doi.org/10.1103/PhysRevE.94.052315>

  [[5](#id2)]

  Blondel, V.D. et al. “Fast unfolding of communities in large
  networks” J. Stat. Mech 10008, 1-12 (2008).
  <https://doi.org/10.1088/1742-5468/2008/10/P10008>

  예제

  ```python
  >>> G = nx.barbell_graph(3, 0)
  >>> nx.community.modularity(G, [{0, 1, 2}, {3, 4, 5}])
  0.35714285714285715
  >>> nx.community.modularity(G, nx.community.label_propagation_communities(G))
  0.35714285714285715
  ```
