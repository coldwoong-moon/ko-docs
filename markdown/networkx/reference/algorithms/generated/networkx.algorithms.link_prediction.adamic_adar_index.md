<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_prediction.adamic_adar_index.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# adamic_adar_index

**adamic_adar_index(*G*, *ebunch=None*)**
  ebunch에 있는 모든 노드 쌍의 Adamic-Adar 지수를 계산합니다.

  `u`와 `v`의 Adamic-Adar 지수는 다음과 같이 정의합니다.

  \[\sum_{w \in \Gamma(u) \cap \Gamma(v)} \frac{1}{\log |\Gamma(w)|}\]

  여기서 \(\Gamma(u)\)는 \(u\)의 이웃 집합을 나타냅니다. 이 지수는 자기 루프로만 연결된 노드에서 0으로 나누기를 일으킵니다. 자기 루프가 없을 때 사용하도록 만들어졌습니다.

  **매개변수:**
    **G : graph**
      NetworkX 무향 그래프입니다.

    **ebunch : 노드 쌍의 이터러블, optional (default = None)**
      이터러블로 주어진 각 노드 쌍에 대해 Adamic-Adar 지수를 계산합니다. 쌍은 2-튜플 (u, v)로 주어야 하며, u와 v는 그래프의 노드입니다. ebunch가 None이면 그래프에 존재하지 않는 모든 간선을 사용합니다. 기본값: None.

  **반환값:**
    **piter : iterator**
      (u, v, p) 형식의 3-튜플을 내놓는 이터레이터입니다. (u, v)는 노드 쌍이고 p는 그 쌍의 Adamic-Adar 지수입니다.

  **예외:**
    **NetworkXNotImplemented**
      `G`가 `DiGraph`, `Multigraph` 또는 `MultiDiGraph`인 경우.

    **NodeNotFound**
      `ebunch`에 `G`에 없는 노드가 있는 경우.

  참고 문헌

  [1]

  D. Liben-Nowell, J. Kleinberg.
  The Link Prediction Problem for Social Networks (2004).
  <http://www.cs.cornell.edu/home/kleinber/link-pred.pdf>

  예제

  ```python
  >>> G = nx.complete_graph(5)
  >>> preds = nx.adamic_adar_index(G, [(0, 1), (2, 3)])
  >>> for u, v, p in preds:
  ...     print(f"({u}, {v}) -> {p:.8f}")
  (0, 1) -> 2.16404256
  (2, 3) -> 2.16404256
  ```
