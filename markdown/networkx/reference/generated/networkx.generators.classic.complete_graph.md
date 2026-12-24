<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.complete_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# complete_graph

**complete_graph(*n*, *create_using=None*)**
  노드가 n개인 완전 그래프 `K_n`을 반환합니다.

  노드가 `n`개인 완전 그래프란 서로 다른 모든 노드 쌍이 간선으로 연결되어 있는 그래프입니다.

  ([`Source code`](../../../../networkx/_downloads/0dc8c36fd81e0aa6af531a456b95cf3f/networkx-generators-classic-complete_graph-1.py), [`png`](../../../../networkx/_downloads/7ac08c3be257ba17f8b8c50aeb1cb6d6/networkx-generators-classic-complete_graph-1.png.webp))

  ![../../../../../networkx/_images/networkx-generators-classic-complete_graph-1.png.webp](../../../../networkx/_images/networkx-generators-classic-complete_graph-1.png.webp)

  **매개변수:**
    **n : int 또는 노드의 이터러블 컨테이너**
      n이 정수이면 노드는 range(n)에서 가져옵니다. n이 노드의 컨테이너이면 그 노드들이 그래프에 나타납니다. 경고: n에 중복이 있는지 검사하지 않으며, 중복이 있으면 결과 그래프가 원하는 것과 다를 수 있습니다. 중복이 없는지 확인하세요.

    **create_using : NetworkX 그래프 생성자, optional (default=nx.Graph)**
      만들 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다.

  예제

  ```python
  >>> G = nx.complete_graph(9)
  >>> len(G)
  9
  >>> G.size()
  36
  >>> G = nx.complete_graph(range(11, 14))
  >>> list(G.nodes())
  [11, 12, 13]
  >>> G = nx.complete_graph(4, nx.DiGraph())
  >>> G.is_directed()
  True
  ```
