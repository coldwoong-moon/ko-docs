<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.remove_nodes_from.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.remove_nodes_from

**Graph.remove_nodes_from(*nodes*)**
  여러 노드를 제거합니다.

  **매개변수:**
    **nodes : 이터러블 컨테이너**
      노드의 컨테이너(리스트, 딕셔너리, 집합 등)입니다. 컨테이너의 노드가 그래프에 없으면 조용히 무시됩니다.

  더 보기

  **[`remove_node`](networkx.Graph.remove_node.md#networkx.Graph.remove_node "networkx.Graph.remove_node")**

  참고 사항

  변경 중인 그래프에 대한 이터레이터에서 노드를 제거하면 `RuntimeError: dictionary changed size during iteration` 메시지와 함께 [`RuntimeError`](../../../../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")가 발생합니다. 이 오류는 반복 중에 그래프의 내부 딕셔너리가 수정될 때 발생합니다. 이 오류를 피하려면 예를 들어 `list(iterator_of_nodes)`를 사용해 이터레이터를 별도의 객체로 평가한 다음 이 객체를 `G.remove_nodes_from`에 전달하세요.

  예제

  ```python
  >>> G = nx.path_graph(3)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> e = list(G.nodes)
  >>> e
  [0, 1, 2]
  >>> G.remove_nodes_from(e)
  >>> list(G.nodes)
  []
  ```

  같은 그래프를 수정하는 데 사용한다면 그래프에 대한 이터레이터를 먼저 평가하세요

  ```python
  >>> G = nx.Graph([(0, 1), (1, 2), (3, 4)])
  >>> # this command will fail, as the graph's dict is modified during iteration
  >>> # G.remove_nodes_from(n for n in G.nodes if n < 2)
  >>> # this command will work, since the dictionary underlying graph is not modified
  >>> G.remove_nodes_from(list(n for n in G.nodes if n < 2))
  ```
