<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.add_edge.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.add_edge

**Graph.add_edge(*u_of_edge*, *v_of_edge*, *attr*)**
  u와 v 사이에 간선을 추가합니다.

  노드 u와 v가 그래프에 아직 없으면 자동으로 추가됩니다.

  간선 속성은 키워드로 지정하거나 간선의 속성 딕셔너리에 직접 접근하여 지정할 수 있습니다. 아래 예제를 참고하세요.

  **매개변수:**
    **u_of_edge, v_of_edge : nodes**
      노드는 예를 들어 문자열이나 숫자일 수 있습니다. 노드는 해시 가능한 (그리고 None이 아닌) Python 객체여야 합니다.

    **attr : 키워드 인수, optional**
      간선 데이터(또는 레이블이나 객체)는 키워드 인수를 사용해 할당할 수 있습니다.

  더 보기

  **[`add_edges_from`](networkx.Graph.add_edges_from.md#networkx.Graph.add_edges_from "networkx.Graph.add_edges_from")**
    간선 컬렉션을 추가합니다.

  참고 사항

  이미 존재하는 간선을 추가하면 간선 데이터가 업데이트됩니다.

  가중 그래프용으로 설계된 많은 NetworkX 알고리즘은 간선 속성(기본값은 `weight`)에 숫자 값을 저장합니다.

  예제

  다음은 모두 간선 e=(1, 2)를 그래프 G에 추가합니다.

  ```python
  >>> G = nx.Graph()  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> e = (1, 2)
  >>> G.add_edge(1, 2)  # explicit two-node form
  >>> G.add_edge(*e)  # single edge as tuple of two nodes
  >>> G.add_edges_from([(1, 2)])  # add edges from iterable container
  ```

  키워드를 사용해 간선에 데이터를 연결합니다.

  ```python
  >>> G.add_edge(1, 2, weight=3)
  >>> G.add_edge(1, 3, weight=7, capacity=15, length=342.7)
  ```

  문자열이 아닌 속성 키에는 첨자 표기법을 사용합니다.

  ```python
  >>> G.add_edge(1, 2)
  >>> G[1][2].update({0: 5})
  >>> G.edges[1, 2].update({0: 5})
  ```
