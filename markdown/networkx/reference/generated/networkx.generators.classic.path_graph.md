<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.path_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# path_graph

**path_graph(*n*, *create_using=None*)**
  노드가 선형으로 연결된 경로 그래프 `P_n`을 반환합니다.

  ([`Source code`](../../../../networkx/_downloads/8466d23e44a6be9e1c53d21bd43b29bc/networkx-generators-classic-path_graph-1.py), [`png`](../../../../networkx/_downloads/1b0e8a4bde13c140808eb2e20f69fac1/networkx-generators-classic-path_graph-1.png.webp))

  ![../../../../../networkx/_images/networkx-generators-classic-path_graph-1.png.webp](../../../../networkx/_images/networkx-generators-classic-path_graph-1.png.webp)

  **매개변수:**
    **n : int or iterable**
      정수이면 노드는 0부터 n - 1까지입니다. 노드의 이터러블이면 노드가 경로에 나타나는 순서대로입니다. 경고: n에 중복이 있는지 검사하지 않으며, 중복이 있으면 결과 그래프가 원하는 것과 다를 수 있습니다. 중복이 없는지 확인하세요.

    **create_using : NetworkX 그래프 생성자, optional (default=nx.Graph)**
      만들 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다.
