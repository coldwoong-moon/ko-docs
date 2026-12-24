<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.add_weighted_edges_from.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.add_weighted_edges_from

**Graph.add_weighted_edges_from(*ebunch_to_add*, *weight='weight'*, *attr*)**
  지정한 가중치 속성으로 `ebunch_to_add`의 가중 간선을 추가합니다.

  **매개변수:**
    **ebunch_to_add : 간선의 컨테이너**
      리스트나 컨테이너에 주어진 각 간선이 그래프에 추가됩니다. 간선은 3-튜플 (u, v, w)로 주어야 하며, 여기서 w는 숫자입니다.

    **weight : string, optional (default= ‘weight’)**
      추가할 간선 가중치의 속성 이름입니다.

    **attr : 키워드 인수, 선택 사항(기본값= 속성 없음)**
      모든 간선에 추가하거나 업데이트할 간선 속성입니다.

  더 보기

  **[`add_edge`](networkx.Graph.add_edge.md#networkx.Graph.add_edge "networkx.Graph.add_edge")**
    단일 간선을 추가합니다.

  **[`add_edges_from`](networkx.Graph.add_edges_from.md#networkx.Graph.add_edges_from "networkx.Graph.add_edges_from")**
    여러 간선을 추가합니다.

  참고 사항

  Graph/DiGraph에 같은 간선을 두 번 추가하면 간선 데이터만 업데이트됩니다. MultiGraph/MultiDiGraph에서는 중복된 간선이 저장됩니다.

  변경 중인 그래프에 대한 이터레이터에서 간선을 추가하면 `RuntimeError: dictionary changed size during iteration` 메시지와 함께 [`RuntimeError`](../../../../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")가 발생할 수 있습니다. 이 오류는 반복 중에 그래프의 내부 딕셔너리가 수정될 때 발생합니다. 이 오류를 피하려면 예를 들어 `list(iterator_of_edges)`를 사용해 이터레이터를 별도의 객체로 평가한 다음 이 객체를 `G.add_weighted_edges_from`에 전달하세요.

  예제

  ```python
  >>> G = nx.Graph()  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.add_weighted_edges_from([(0, 1, 3.0), (1, 2, 7.5)])
  ```

  간선에 대한 이터레이터를 전달하기 전에 평가합니다.

  ```python
  >>> G = nx.Graph([(1, 2), (2, 3), (3, 4)])
  >>> weight = 0.1
  >>> # Grow graph by one new node, adding edges to all existing nodes.
  >>> # wrong way - will raise RuntimeError
  >>> # G.add_weighted_edges_from(((5, n, weight) for n in G.nodes))
  >>> # correct way - note that there will be no self-edge for node 5
  >>> G.add_weighted_edges_from(list((5, n, weight) for n in G.nodes))
  ```
