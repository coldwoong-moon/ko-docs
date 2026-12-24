<!-- 원문: https://networkx.org/documentation/stable/release/api_1.4.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 1.4

릴리스 날짜: 2011년 1월 23일

## 새 기능

> - [`k-shell,k-crust,k-corona`](../reference/algorithms/core.md#module-networkx.algorithms.core "networkx.algorithms.core")
> - [`yEd의 GraphML 파일 읽기`](../reference/readwrite/graphml.md#module-networkx.readwrite.graphml "networkx.readwrite.graphml")
> - [`GEXF 형식 파일 읽기/쓰기`](../reference/readwrite/gexf.md#module-networkx.readwrite.gexf "networkx.readwrite.gexf")
> - [`유향 그래프에서 사이클 찾기`](../reference/algorithms/cycles.md#module-networkx.algorithms.cycles "networkx.algorithms.cycles")
> - [`DFS`](../reference/algorithms/traversal.md#module-networkx.algorithms.traversal.depth_first_search "networkx.algorithms.traversal.depth_first_search") 및 [`BFS`](../reference/algorithms/traversal.md#module-networkx.algorithms.traversal.breadth_first_search "networkx.algorithms.traversal.breadth_first_search") 알고리즘
> - `코달 그래프(chordal graph) 함수`
> - `최소 신장 트리를 위한 Prim 알고리즘`
> - [`r진 트리 생성기`](../reference/generators.md#module-networkx.generators.classic "networkx.generators.classic")
> - [`리치 클럽 계수`](../reference/algorithms/rich_club.md#module-networkx.algorithms.richclub "networkx.algorithms.richclub")
> - [`모든 쌍 최단 경로를 위한 Floyd 알고리즘`](../reference/algorithms/shortest_paths.md#module-networkx.algorithms.shortest_paths.dense "networkx.algorithms.shortest_paths.dense")의 NumPy 행렬 버전
> - `GIS 셰이프파일 읽기`
> - [`노드 및 간선 속성을 가져오고 설정하는 함수`](../reference/functions.md#module-networkx.classes.function "networkx.classes.function")
> - 그 밖에도 더 있습니다. <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.4> 를 참고하세요

## API 변경 사항

> - [`gnp_random_graph()`](../reference/generators.md#module-networkx.generators.random_graphs "networkx.generators.random_graphs")는 이제 create_using 대신 directed=True|False 키워드를 받습니다
> - [`gnm_random_graph()`](../reference/generators.md#module-networkx.generators.random_graphs "networkx.generators.random_graphs")는 이제 create_using 대신 directed=True|False 키워드를 받습니다

# 변경된 알고리즘

## 최단 경로

### astar_path(), astar_path_length(), shortest_path(), shortest_path_length(),

### bidirectional_shortest_path(), dijkstra_path(), dijkstra_path_length(),

### bidirectional_dijkstra()

> 이 알고리즘들은 이제 소스와 타깃을 지정했는데 두 노드 사이에 경로가 없으면 예외를 발생시킵니다. 이 예외는 NetworkXNoPath 예외입니다.
