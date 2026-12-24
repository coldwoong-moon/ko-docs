<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.linalg.graphmatrix.incidence_matrix.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# incidence_matrix

**incidence_matrix(*G*, *nodelist=None*, *edgelist=None*, *oriented=False*, *weight=None*, *, *dtype=None*)**
  G의 접속 행렬을 반환합니다.

  접속 행렬(incidence matrix)은 각 행을 노드에, 각 열을 간선에 할당합니다. 표준 접속 행렬에서는 행의 노드가 열의 간선에 접해 있는 곳마다 1이 나타납니다. 방향이 있는 접속 행렬에서는 각 간선에 방향이 할당됩니다(무향 그래프에서는 임의로, 유향 그래프에서는 간선의 방향에 맞추어). 간선의 출발(꼬리) 노드에는 -1이, 도착(머리) 노드에는 1이 나타납니다. 그 밖의 요소는 0입니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프

    **nodelist : list, optional (default= all nodes in G)**
      행은 nodelist의 노드 순서를 따릅니다. nodelist가 None이면 G.nodes()가 만들어 내는 순서를 따릅니다.

    **edgelist : list, optional (default= all edges in G)**
      열은 edgelist의 간선 순서를 따릅니다. edgelist가 None이면 G.edges()가 만들어 내는 순서를 따릅니다.

    **oriented: bool, optional (default=False)**
      True이면 행렬 요소는 각 간선의 머리 노드와 꼬리 노드에 대해 각각 +1과 -1입니다. False이면 두 노드 모두에 +1이 나타납니다.

    **weight : string or None, optional (default=None)**
      행렬의 각 값을 제공하는 데 사용할 간선 데이터 키입니다. None이면 각 간선의 가중치는 1입니다. 간선 가중치를 사용한다면 방향이 부호를 정할 수 있도록 가중치는 양수여야 합니다.

    **dtype : NumPy dtype 또는 None (default=None)**
      출력 희소 배열의 dtype입니다. 이 형은 weight 인수와 호환되는 형이어야 합니다. 예를 들어 weight가 float를 반환한다면 이 인수도 float여야 합니다. None이면 SciPy의 기본값을 사용합니다.

  **반환값:**
    **A : SciPy 희소 배열**
      G의 접속 행렬입니다.

  참고 사항

  MultiGraph/MultiDiGraph의 경우 edgelist의 간선은 (u,v,key) 3-튜플이어야 합니다.

  “네트워크는 응용 수학의 아주 많은 문제에 대한 최고의 이산 모델입니다” [[1]](#rc00baef831a0-1).

  참고 문헌

  [[1](#id1)]

  Gil Strang, Network applications: A = incidence matrix,
  <http://videolectures.net/mit18085f07_strang_lec03/>
