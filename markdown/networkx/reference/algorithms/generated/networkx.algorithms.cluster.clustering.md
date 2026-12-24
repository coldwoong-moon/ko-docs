<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.cluster.clustering.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# clustering

**clustering(*G*, *nodes=None*, *weight=None*)**
  노드의 군집 계수를 계산합니다.

  비가중 그래프에서 노드 \(u\)의 군집 계수는 그 노드를 지나는 가능한 삼각형 중 실제로 존재하는 것의 비율입니다.

  \[c_u = \frac{2 T(u)}{deg(u)(deg(u)-1)},\]

  여기서 \(T(u)\)는 노드 \(u\)를 지나는 삼각형의 수이고 \(deg(u)\)는 \(u\)의 차수입니다.

  가중 그래프에서는 군집 계수를 정의하는 방법이 여러 가지입니다 [[1]](#r880ab2ccc448-1). 여기서 사용하는 것은 부분 그래프 간선 가중치의 기하 평균으로 정의됩니다 [[2]](#r880ab2ccc448-2).

  \[c_u = \frac{1}{deg(u)(deg(u)-1))} \sum_{vw} (\hat{w}_{uv} \hat{w}_{uw} \hat{w}_{vw})^{1/3}.\]

  간선 가중치 \(\hat{w}_{uv}\)는 네트워크의 최대 가중치로 정규화됩니다. 즉 \(\hat{w}_{uv} = w_{uv}/\max(w)\)입니다.

  \(deg(u) < 2\)이면 \(c_u\)의 값으로 0을 할당합니다.

  또한 이 가중 정의는 음의 간선 가중치를 지원하도록 일반화되었습니다 [[3]](#r880ab2ccc448-3).

  유향 그래프에서도 군집 계수를 비슷하게 정의합니다. 비가중 유향 그래프에서는 가능한 모든 유향 삼각형 중의 비율로, 가중 유향 그래프에서는 부분 그래프 간선 가중치의 기하 평균으로 정의합니다 [[4]](#r880ab2ccc448-4).

  \[c_u = \frac{T(u)}{2(deg^{tot}(u)(deg^{tot}(u)-1) - 2deg^{\leftrightarrow}(u))},\]

  여기서 \(T(u)\)는 노드 \(u\)를 지나는 유향 삼각형의 수이고, \(deg^{tot}(u)\)는 \(u\)의 진입 차수와 진출 차수의 합이며, \(deg^{\leftrightarrow}(u)\)는 \(u\)의 상호 차수입니다.

  **매개변수:**
    **G : graph**

    **nodes : node, iterable of nodes, or None (default=None)**
      단일 노드이면 그 노드의 삼각형 수를 반환합니다. 이터러블이면 그 각 노드의 삼각형 수를 계산합니다. [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")(기본값)이면 `G`의 모든 노드의 삼각형 수를 계산합니다.

    **weight : string or None, optional (default=None)**
      가중치로 사용할 숫자 값을 담은 간선 속성입니다. None이면 각 간선의 가중치는 1입니다.

  **반환값:**
    **out : float, or dictionary**
      지정한 노드의 군집 계수입니다

  참고 사항

  자기 루프는 무시합니다.

  참고 문헌

  [[1](#id1)]

  Generalizations of the clustering coefficient to weighted
  complex networks by J. Saramäki, M. Kivelä, J.-P. Onnela,
  K. Kaski, and J. Kertész, Physical Review E, 75 027105 (2007).
  <http://jponnela.com/web_documents/a9.pdf>

  [[2](#id2)]

  Intensity and coherence of motifs in weighted complex
  networks by J. P. Onnela, J. Saramäki, J. Kertész, and K. Kaski,
  Physical Review E, 71(6), 065103 (2005).

  [[3](#id3)]

  Generalization of Clustering Coefficients to Signed Correlation Networks
  by G. Costantini and M. Perugini, PloS one, 9(2), e88669 (2014).

  [[4](#id4)]

  Clustering in complex directed networks by G. Fagiolo,
  Physical Review E, 76(2), 026107 (2007).

  예제

  ```python
  >>> G = nx.complete_graph(5)
  >>> print(nx.clustering(G, 0))
  1.0
  >>> print(nx.clustering(G))
  {0: 1.0, 1: 1.0, 2: 1.0, 3: 1.0, 4: 1.0}
  ```
