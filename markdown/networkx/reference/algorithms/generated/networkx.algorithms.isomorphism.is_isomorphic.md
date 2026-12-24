<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.is_isomorphic.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# is_isomorphic

**is_isomorphic(*G1*, *G2*, *node_match=None*, *edge_match=None*)**
  그래프 G1과 G2가 동형이면 True, 아니면 False를 반환합니다.

  **매개변수:**
    **G1, G2: 그래프**
      두 그래프 G1과 G2는 같은 유형이어야 합니다.

    **node_match : callable**
      동형 검사에서 G1의 노드 n1과 G2의 노드 n2를 같은 것으로 간주해야 하면 True를 반환하는 함수입니다. node_match를 지정하지 않으면 노드 속성을 고려하지 않습니다.

      이 함수는 다음과 같이 호출됩니다.

      > node_match(G1.nodes[n1], G2.nodes[n2]).

      즉, 이 함수는 n1과 n2의 노드 속성 딕셔너리를 입력으로 받습니다.

    **edge_match : callable**
      동형 검사에서 G1의 노드 쌍 (u1, v1)과 G2의 노드 쌍 (u2, v2)의 간선 속성 딕셔너리를 같은 것으로 간주해야 하면 True를 반환하는 함수입니다. edge_match를 지정하지 않으면 간선 속성을 고려하지 않습니다.

      이 함수는 다음과 같이 호출됩니다.

      > edge_match(G1[u1][v1], G2[u2][v2]).

      즉, 이 함수는 고려 대상인 간선의 간선 속성 딕셔너리를 받습니다.

  더 보기

  **[`numerical_node_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.numerical_node_match.html), [`numerical_edge_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.numerical_edge_match.html), [`numerical_multiedge_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.numerical_multiedge_match.html)**

  **[`categorical_node_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.categorical_node_match.html), [`categorical_edge_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.categorical_edge_match.html), [`categorical_multiedge_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.categorical_multiedge_match.html)**

  참고 사항

  vf2 알고리즘 [[1]](#r09ac410bc650-1)을 사용합니다.

  참고 문헌

  [[1](#id1)]

  L. P. Cordella, P. Foggia, C. Sansone, M. Vento,
  “An Improved Algorithm for Matching Large Graphs”,
  3rd IAPR-TC15 Workshop on Graph-based Representations in
  Pattern Recognition, Cuen, pp. 149-159, 2001.
  <https://www.researchgate.net/publication/200034365_An_Improved_Algorithm_for_Matching_Large_Graphs>

  예제

  ```python
  >>> import networkx.algorithms.isomorphism as iso
  ```

  유향 그래프 G1과 G2에서 ‘weight’ 간선 속성을 사용하는 경우(기본값: 1)

  ```python
  >>> G1 = nx.DiGraph()
  >>> G2 = nx.DiGraph()
  >>> nx.add_path(G1, [1, 2, 3, 4], weight=1)
  >>> nx.add_path(G2, [10, 20, 30, 40], weight=2)
  >>> em = iso.numerical_edge_match("weight", 1)
  >>> nx.is_isomorphic(G1, G2)  # no weights considered
  True
  >>> nx.is_isomorphic(G1, G2, edge_match=em)  # match weights
  False
  ```

  유향 다중 그래프 G1과 G2에서 ‘fill’ 노드 속성을 사용하는 경우(기본값: ‘’)

  ```python
  >>> G1 = nx.MultiDiGraph()
  >>> G2 = nx.MultiDiGraph()
  >>> G1.add_nodes_from([1, 2, 3], fill="red")
  >>> G2.add_nodes_from([10, 20, 30, 40], fill="red")
  >>> nx.add_path(G1, [1, 2, 3, 4], weight=3, linewidth=2.5)
  >>> nx.add_path(G2, [10, 20, 30, 40], weight=3)
  >>> nm = iso.categorical_node_match("fill", "red")
  >>> nx.is_isomorphic(G1, G2, node_match=nm)
  True
  ```

  유향 다중 그래프 G1과 G2에서 ‘weight’ 간선 속성을 사용하는 경우(기본값: 7)

  ```python
  >>> G1.add_edge(1, 2, weight=7)
  1
  >>> G2.add_edge(10, 20)
  1
  >>> em = iso.numerical_multiedge_match("weight", 7, rtol=1e-6)
  >>> nx.is_isomorphic(G1, G2, edge_match=em)
  True
  ```

  다중 그래프 G1과 G2에서 ‘weight’와 ‘linewidth’ 간선 속성을 기본값 7과 2.5로 사용하는 경우입니다. ‘fill’ 노드 속성도 기본값 ‘red’로 사용합니다.

  ```python
  >>> em = iso.numerical_multiedge_match(["weight", "linewidth"], [7, 2.5])
  >>> nm = iso.categorical_node_match("fill", "red")
  >>> nx.is_isomorphic(G1, G2, edge_match=em, node_match=nm)
  True
  ```
