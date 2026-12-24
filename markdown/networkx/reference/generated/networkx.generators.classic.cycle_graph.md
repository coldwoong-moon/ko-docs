<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.cycle_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# cycle_graph

**cycle_graph(*n*, *create_using=None*)**
  노드가 순환적으로 연결된 사이클 그래프 \(C_n\)을 반환합니다.

  \(C_n\)은 양 끝 노드가 연결된 경로입니다.

  ([`Source code`](../../../../networkx/_downloads/0058253fa4f9262da3f12805bbd338e1/networkx-generators-classic-cycle_graph-1.py), [`png`](../../../../networkx/_downloads/80733c09acb9d1255c9c5016e304c976/networkx-generators-classic-cycle_graph-1.png.webp))

  ![../../../../../networkx/_images/networkx-generators-classic-cycle_graph-1.png.webp](../../../../networkx/_images/networkx-generators-classic-cycle_graph-1.png.webp)

  **매개변수:**
    **n : int 또는 노드의 이터러블 컨테이너**
      n이 정수이면 노드는 `range(n)`에서 가져옵니다. n이 노드의 컨테이너이면 그 노드들이 그래프에 나타납니다. 경고: n에 중복이 있는지 검사하지 않으며, 중복이 있으면 결과 그래프가 원하는 것과 다를 수 있습니다. 중복이 없는지 확인하세요.

    **create_using : NetworkX 그래프 생성자, optional (default=nx.Graph)**
      만들 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다.

  참고 사항

  create_using이 유향 그래프이면 방향은 오름차순입니다.
