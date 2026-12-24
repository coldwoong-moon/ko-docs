<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.copy.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.copy

**Graph.copy(*as_view=False*)**
  그래프의 사본을 반환합니다.

  copy 메서드는 기본적으로 그래프와 속성의 독립적인 얕은 사본을 반환합니다. 즉, 속성이 컨테이너이면 원본과 사본이 그 컨테이너를 공유합니다. 새 컨테이너가 필요하면 Python의 [`copy.deepcopy`](../../../../python/library/copy.md#copy.deepcopy "(in Python v3.15)")를 사용하세요.

  `as_view`가 True이면 사본 대신 뷰를 반환합니다.

  **매개변수:**
    **as_view : bool, optional (default=False)**
      True이면 반환된 그래프 뷰는 실제로 데이터를 복사하지 않고 원본 그래프의 읽기 전용 뷰를 제공합니다.

  **반환값:**
    **G : Graph**
      그래프의 사본입니다.

  더 보기

  **[`to_directed`](networkx.Graph.to_directed.md#networkx.Graph.to_directed "networkx.Graph.to_directed")**
    그래프의 유향 그래프 사본을 반환합니다.

  참고 사항

  모든 사본은 그래프 구조를 재현하지만 데이터 속성은 서로 다른 방식으로 처리할 수 있습니다. 사람들이 원할 만한 그래프 사본에는 네 가지 유형이 있습니다.

  깊은 사본(Deepcopy) – “깊은 사본”은 그래프 구조뿐 아니라 모든 데이터 속성과 거기에 담길 수 있는 모든 객체를 복사합니다. 전체 그래프 객체가 새로 만들어지므로 사본을 변경해도 원본 객체에 영향을 주지 않습니다. (Python의 copy.deepcopy를 참고하세요)

  데이터 참조(얕은 사본) – 얕은 사본에서는 그래프 구조는 복사되지만 간선, 노드, 그래프 속성 딕셔너리는 원본 그래프에 있는 것을 참조합니다. 시간과 메모리가 절약되지만, 한 그래프에서 속성을 변경하면 다른 그래프의 속성도 변경되므로 혼란을 일으킬 수 있습니다. NetworkX는 이 수준의 얕은 사본을 제공하지 않습니다.

  독립적인 얕은 사본 – 이 사본은 새로운 독립적인 속성 딕셔너리를 만든 다음 속성을 얕게 복사합니다. 즉, 컨테이너인 속성은 새 그래프와 원본이 공유합니다. 이는 `dict.copy()`가 제공하는 것과 정확히 같습니다. 다음을 사용해 이 방식의 사본을 얻을 수 있습니다.

  ```python
  >>> G = nx.path_graph(5)
  >>> H = G.copy()
  >>> H = G.copy(as_view=False)
  >>> H = nx.Graph(G)
  >>> H = G.__class__(G)
  ```

  새 데이터 – 새 데이터의 경우 그래프 구조는 복사되고 비어 있는 새 데이터 속성 딕셔너리가 만들어집니다. 결과 그래프는 원본과 독립적이며 간선, 노드, 그래프 속성이 없습니다. 새 데이터 사본은 지원되지 않습니다. 대신 다음을 사용하세요.

  ```python
  >>> H = G.__class__()
  >>> H.add_nodes_from(G)
  >>> H.add_edges_from(G.edges)
  ```

  뷰 – 딕셔너리 뷰에서 영감을 받은 그래프 뷰는 원본 그래프의 읽기 전용 버전처럼 동작하며, 정보를 복사하는 데 메모리를 전혀 쓰지 않고 원본 구조의 사본을 제공합니다.

  얕은 복사와 깊은 복사에 관한 자세한 내용은 Python copy 모듈을 참고하세요. <https://docs.python.org/3/library/copy.html>.

  예제

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> H = G.copy()
  ```
