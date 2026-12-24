<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.add_edges_from.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.add_edges_from

**Graph.add_edges_from(*ebunch_to_add*, *attr*)**
  ebunch_to_add의 모든 간선을 추가합니다.

  **매개변수:**
    **ebunch_to_add : 간선의 컨테이너**
      컨테이너에 주어진 각 간선이 그래프에 추가됩니다. 간선은 2-튜플 (u, v) 또는 3-튜플 (u, v, d)로 주어야 하며, 여기서 d는 간선 데이터를 담은 딕셔너리입니다.

    **attr : 키워드 인수, optional**
      간선 데이터(또는 레이블이나 객체)는 키워드 인수를 사용해 할당할 수 있습니다.

  더 보기

  **[`add_edge`](networkx.Graph.add_edge.md#networkx.Graph.add_edge "networkx.Graph.add_edge")**
    단일 간선을 추가합니다.

  **[`add_weighted_edges_from`](networkx.Graph.add_weighted_edges_from.md#networkx.Graph.add_weighted_edges_from "networkx.Graph.add_weighted_edges_from")**
    가중 간선을 추가하는 편리한 방법입니다.

  참고 사항

  같은 간선을 두 번 추가해도 아무 효과가 없지만, 중복된 간선을 추가할 때마다 간선 데이터는 업데이트됩니다.

  ebunch에 지정한 간선 속성은 키워드 인수로 지정한 속성보다 우선합니다.

  변경 중인 그래프에 대한 이터레이터에서 간선을 추가하면 `RuntimeError: dictionary changed size during iteration` 메시지와 함께 [`RuntimeError`](../../../../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")가 발생할 수 있습니다. 이 오류는 반복 중에 그래프의 내부 딕셔너리가 수정될 때 발생합니다. 이 오류를 피하려면 예를 들어 `list(iterator_of_edges)`를 사용해 이터레이터를 별도의 객체로 평가한 다음 이 객체를 `G.add_edges_from`에 전달하세요.

  예제

  ```python
  >>> G = nx.Graph()  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.add_edges_from([(0, 1), (1, 2)])  # using a list of edge tuples
  >>> e = zip(range(0, 3), range(1, 4))
  >>> G.add_edges_from(e)  # Add the path graph 0-1-2-3
  ```

  간선에 데이터를 연결합니다.

  ```python
  >>> G.add_edges_from([(1, 2), (2, 3)], weight=3)
  >>> G.add_edges_from([(3, 4), (1, 4)], label="WN2898")
  ```

  같은 그래프를 수정하는 데 사용한다면 그래프에 대한 이터레이터를 먼저 평가하세요

  ```python
  >>> G = nx.Graph([(1, 2), (2, 3), (3, 4)])
  >>> # Grow graph by one new node, adding edges to all existing nodes.
  >>> # wrong way - will raise RuntimeError
  >>> # G.add_edges_from(((5, n) for n in G.nodes))
  >>> # correct way - note that there will be no self-edge for node 5
  >>> G.add_edges_from(list((5, n) for n in G.nodes))
  ```
