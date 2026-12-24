<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.star_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# star_graph

**star_graph(*n*, *create_using=None*)**
  별 그래프를 반환합니다.

  별 그래프는 중심 노드 하나와 거기에 연결된 바깥쪽 노드 `n`개로 이루어집니다.

  ([`Source code`](../../../../networkx/_downloads/009a9abb5fdf405a744dd671641aadd4/networkx-generators-classic-star_graph-1.py), [`png`](../../../../networkx/_downloads/6bfcd9d71cabf82c6311a7df6573b838/networkx-generators-classic-star_graph-1.png.webp))

  ![../../../../../networkx/_images/networkx-generators-classic-star_graph-1.png.webp](../../../../networkx/_images/networkx-generators-classic-star_graph-1.png.webp)

  **매개변수:**
    **n : int or iterable**
      정수이면 노드 레이블은 `0`부터 `n`까지이고 중심은 `0`입니다. 노드의 이터러블이면 첫 번째 노드가 중심입니다. 경고: `n`에 중복이 있는지 검사하지 않으며, 중복이 있으면 결과 그래프가 원하는 것과 다를 수 있습니다. 중복이 없는지 확인하세요.

    **create_using : NetworkX 그래프 생성자, optional (default=nx.Graph)**
      만들 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다.

  참고 사항

  정수 `n`에 대해 그래프의 노드는 `n + 1`개입니다. 따라서 `star_graph(3)`은 `star_graph(range(4))`와 같습니다.

  예제

  바큇살이 3개인 별 그래프는 다음과 같이 생성할 수 있습니다.

  ```python
  >>> G = nx.star_graph(3)
  >>> sorted(G.edges)
  [(0, 1), (0, 2), (0, 3)]
  ```

  유향 그래프의 경우 간선이 허브에서 바큇살 쪽을 향하는 것이 관례입니다.

  ```python
  >>> DG1 = nx.star_graph(3, create_using=nx.DiGraph)
  >>> sorted(DG1.edges)
  [(0, 1), (0, 2), (0, 3)]
  ```

  간선이 바큇살에서 허브 쪽을 향하도록 정의할 수도 있습니다.

  ```python
  >>> DG2 = nx.star_graph(3, create_using=nx.DiGraph).reverse()
  >>> sorted(DG2.edges)
  [(1, 0), (2, 0), (3, 0)]
  ```

  또는 양방향 간선을 갖도록 할 수도 있습니다.

  ```python
  >>> DG3 = nx.star_graph(3).to_directed()
  >>> sorted(DG3.edges)
  [(0, 1), (0, 2), (0, 3), (1, 0), (2, 0), (3, 0)]
  ```
