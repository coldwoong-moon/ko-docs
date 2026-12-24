<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.grid_2d_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# grid_2d_graph

**grid_2d_graph(*m*, *n*, *periodic=False*, *create_using=None*)**
  2차원 격자 그래프를 반환합니다.

  격자 그래프에서는 각 노드가 가장 가까운 네 이웃과 연결됩니다.

  **매개변수:**
    **m, n : int 또는 노드의 이터러블 컨테이너**
      정수이면 노드는 `range(n)`에서 가져옵니다. 컨테이너이면 그 요소가 노드의 좌표가 됩니다.

    **periodic : bool or iterable**
      `periodic`이 True이면 두 차원 모두 주기적입니다. False이면 어느 차원도 주기적이지 않습니다. `periodic`이 이터러블이면 첫 번째 축과 두 번째 축이 각각 주기적인지를 나타내는 bool 값 2개를 내놓아야 합니다.

    **create_using : NetworkX 그래프 생성자, optional (default=nx.Graph)**
      만들 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다.

  **반환값:**
    **NetworkX graph**
      지정한 차원의 (주기적일 수 있는) 격자 그래프입니다.

  더 보기

  **[`triangular_lattice_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.triangular_lattice_graph.html), [`hexagonal_lattice_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.hexagonal_lattice_graph.html)**
    그 밖의 2차원 격자 그래프

  **[`grid_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.grid_graph.html), [`hypercube_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.lattice.hypercube_graph.html)**
    N차원 격자 그래프
