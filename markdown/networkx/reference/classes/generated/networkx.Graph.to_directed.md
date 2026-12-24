<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.to_directed.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.to_directed

**Graph.to_directed(*as_view=False*)**
  그래프의 유향 표현을 반환합니다.

  **반환값:**
    **G : DiGraph**
      이름과 노드가 같고, 각 간선 (u, v, data)가 두 유향 간선 (u, v, data)와 (v, u, data)로 대체된 유향 그래프입니다.

  참고 사항

  간선, 노드, 그래프 속성의 “깊은 사본(deepcopy)”을 반환하며, 모든 데이터와 참조를 완전히 복사하려고 시도합니다.

  이는 데이터의 얕은 사본을 반환하는 비슷한 D=DiGraph(G)와 대조됩니다.

  얕은 복사와 깊은 복사에 관한 자세한 내용은 Python copy 모듈을 참고하세요. <https://docs.python.org/3/library/copy.html>.

  경고: 데이터 구조에 딕셔너리와 비슷한 객체를 사용하도록 Graph를 서브클래싱한 경우, 그 변경 사항은 이 메서드가 만드는 DiGraph로 전달되지 않습니다.

  예제

  ```python
  >>> G = nx.Graph()  # or MultiGraph, etc
  >>> G.add_edge(0, 1)
  >>> H = G.to_directed()
  >>> list(H.edges)
  [(0, 1), (1, 0)]
  ```

  이미 유향 그래프이면 (깊은) 사본을 반환합니다.

  ```python
  >>> G = nx.DiGraph()  # or MultiDiGraph, etc
  >>> G.add_edge(0, 1)
  >>> H = G.to_directed()
  >>> list(H.edges)
  [(0, 1)]
  ```
