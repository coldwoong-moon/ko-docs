<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.subgraph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.subgraph

**Graph.subgraph(*nodes*)**
  [`nodes`](networkx.Graph.nodes.md#networkx.Graph.nodes "networkx.Graph.nodes")에서 유도된 부분 그래프의 SubGraph 뷰를 반환합니다.

  그래프의 유도 부분 그래프에는 [`nodes`](networkx.Graph.nodes.md#networkx.Graph.nodes "networkx.Graph.nodes")의 노드와 그 노드들 사이의 간선이 포함됩니다.

  **매개변수:**
    **nodes : list, iterable**
      한 번 반복할 노드의 컨테이너입니다.

  **반환값:**
    **G : SubGraph 뷰**
      그래프의 부분 그래프 뷰입니다. 그래프 구조는 변경할 수 없지만 노드/간선 속성은 변경할 수 있으며 원본 그래프와 공유됩니다.

  참고 사항

  그래프, 간선, 노드 속성은 원본 그래프와 공유됩니다. 뷰에서는 그래프 구조를 변경할 수 없지만, 속성을 변경하면 원본 그래프에 반영됩니다.

  간선/노드 속성의 자체 사본을 가진 부분 그래프를 만들려면 다음을 사용하세요: G.subgraph(nodes).copy()

  그래프를 제자리에서 부분 그래프로 축소하려면 노드를 제거할 수 있습니다: G.remove_nodes_from([n for n in G if n not in set(nodes)])

  부분 그래프 뷰가 원하는 것이 아닐 때도 있습니다. 유도된 간선을 단순히 살펴보는 것 이상의 작업을 하려는 경우에는 대부분 다음과 같은 코드로 부분 그래프를 독립된 그래프로 만드는 편이 더 합리적입니다.

  ```python
  # Create a subgraph SG based on a (possibly multigraph) G
  SG = G.__class__()
  SG.add_nodes_from((n, G.nodes[n]) for n in largest_wcc)
  if SG.is_multigraph():
      SG.add_edges_from(
          (n, nbr, key, d)
          for n, nbrs in G.adj.items()
          if n in largest_wcc
          for nbr, keydict in nbrs.items()
          if nbr in largest_wcc
          for key, d in keydict.items()
      )
  else:
      SG.add_edges_from(
          (n, nbr, d)
          for n, nbrs in G.adj.items()
          if n in largest_wcc
          for nbr, d in nbrs.items()
          if nbr in largest_wcc
      )
  SG.graph.update(G.graph)
  ```

  부분 그래프는 노드나 간선이 원본 그래프에 나타나는 순서를 보존한다고 보장하지 않습니다. 예를 들면 다음과 같습니다.

  ```python
  >>> G = nx.Graph()
  >>> G.add_nodes_from(reversed(range(10)))
  >>> list(G)
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
  >>> list(G.subgraph([1, 3, 2]))
  [1, 2, 3]
  ```

  예제

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> H = G.subgraph([0, 1, 2])
  >>> list(H.edges)
  [(0, 1), (1, 2)]
  ```
