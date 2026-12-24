<!-- 원문: https://networkx.org/documentation/stable/release/api_1.5.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 1.5

릴리스 날짜: 2011년 6월 4일

## 주요 내용

## 새 기능

> - 이분 그래프를 `생성`하고 [`분석`](../reference/algorithms/bipartite.md#module-networkx.algorithms.bipartite "networkx.algorithms.bipartite")하는 알고리즘
> - [`극대 독립 집합`](../reference/algorithms/mis.md#module-networkx.algorithms.mis "networkx.algorithms.mis") 알고리즘
> - [`Erdős-Gallai 그래프 차수열 검사`](../reference/generators.md#module-networkx.generators.degree_seq "networkx.generators.degree_seq")
> - [`음의 간선 사이클 검사`](../reference/algorithms/shortest_paths.md#module-networkx.algorithms.shortest_paths.weighted "networkx.algorithms.shortest_paths.weighted")
> - cutoff 매개변수가 있는, 메모리 효율이 더 좋은 [`데이크스트라 경로 길이`](../reference/algorithms/shortest_paths.md#module-networkx.algorithms.shortest_paths.weighted "networkx.algorithms.shortest_paths.weighted")
> - [`가중 군집 계수`](../reference/algorithms/clustering.md#module-networkx.algorithms.cluster "networkx.algorithms.cluster")
> - [`GEXF 리더`](../reference/readwrite/gexf.md#module-networkx.readwrite.gexf "networkx.readwrite.gexf") 형식 버전 1.2의 읽기와 쓰기
> - 노드의 부분집합을 처리하는 `이웃 차수 상관관계`
> - [`제자리(in-place) 노드 레이블 재지정`](../reference/relabel.md#module-networkx.relabel "networkx.relabel")
> - 많은 ‘가중’ 그래프 알고리즘이 이제 지정된 간선 속성(기본값=’weight’)를 사용하는 선택적 매개변수를 받습니다(티켓 <https://networkx.lanl.gov/trac/ticket/509>)
> - [`거리 정규`](../reference/algorithms/distance_regular.md#module-networkx.algorithms.distance_regular "networkx.algorithms.distance_regular") 그래프 검사
> - 빠른 [`유향 Erdős-Renyi 그래프`](../reference/generators.md#module-networkx.generators.random_graphs "networkx.generators.random_graphs") 생성기
> - 빠른 [`기대 차수 그래프`](../reference/generators.md#module-networkx.generators.degree_seq "networkx.generators.degree_seq") 생성기
> - [`탐색 가능한 작은 세상`](../reference/generators.md#module-networkx.generators.geometric "networkx.generators.geometric") 생성기
> - [`Waxman 모델`](../reference/generators.md#module-networkx.generators.geometric "networkx.generators.geometric") 생성기
> - [`지리적 임계값 그래프`](../reference/generators.md#module-networkx.generators.geometric "networkx.generators.geometric") 생성기
> - [`Karate Club, Florentine Families, Davis' Women's Club`](../reference/generators.md#module-networkx.generators.social "networkx.generators.social") 그래프

### 가중 그래프 알고리즘

많은 ‘가중’ 그래프 알고리즘이 이제 가중치로 사용할 간선 속성을 지정하는 선택적 매개변수(기본값=’weight’)를 받습니다(티켓 <https://networkx.lanl.gov/trac/ticket/509>)

일부 경우 매개변수 이름이 weighted_edges 또는 weighted에서 weight로 변경되었습니다. 알고리즘에서 사용할 간선 속성을 지정하는 방법은 다음과 같습니다.

- 모든 가중치를 같게 간주하려면(가중치가 없는 경우) weight=None을 사용하세요.
- ‘weight’ 간선 속성을 사용하려면 weight=True 또는 weight=’weight’를 사용합니다
- ‘other’ 간선 속성을 사용하려면 weight=’other’를 사용하세요.

영향을 받는 알고리즘은 다음과 같습니다.

betweenness_centrality, closeness_centrality, edge_betweenness_centrality,
betweenness_centrality_subset, edge_betweenness_centrality_subset,
betweenness_centrality_source, load, closeness_vitality,
weiner_index, spectral_bipartivity
current_flow_betweenness_centrality,
edge_current_flow_betweenness_centrality,
current_flow_betweenness_centrality_subset,
edge_current_flow_betweenness_centrality_subset,
laplacian, normalized_laplacian, adj_matrix, adjacency_spectrum,
shortest_path, shortest_path_length, average_shortest_path_length,
single_source_dijkstra_path_basic, astar_path, astar_path_length

### 무작위 기하 그래프

무작위 기하 그래프 생성기를 단순화했습니다. 더 이상 create_using, repel, verbose 매개변수를 지원하지 않습니다. 노드 위치를 지정할 수 있도록 선택적 pos 키워드를 추가했습니다.

## 버그 수정

> - networkx/graphviz 인터페이스에서 다중 그래프의 간선 처리를 수정했습니다(티켓 <https://networkx.lanl.gov/trac/ticket/507>)
> - 새 버전의 pydot에 맞게 networkx/pydot 인터페이스를 업데이트했습니다(티켓 <https://networkx.lanl.gov/trac/ticket/506>) (티켓 <https://networkx.lanl.gov/trac/ticket/535>)
> - Bellman-Ford에서 음의 사이클 처리를 수정했습니다(티켓 <https://networkx.lanl.gov/trac/ticket/502>)
> - GraphML 및 GML 형식으로 더 많은 속성을 씁니다(티켓 <https://networkx.lanl.gov/trac/ticket/480>)
> - read_edgelist에서 공백을 더 잘 처리합니다(티켓 <https://networkx.lanl.gov/trac/ticket/513>)
> - Pajek 형식 파일의 파싱을 개선했습니다(티켓 <https://networkx.lanl.gov/trac/ticket/524>) (티켓 <https://networkx.lanl.gov/trac/ticket/542>)
> - 고립 노드(isolates) 함수가 유향 그래프에서 동작합니다(티켓 <https://networkx.lanl.gov/trac/ticket/526>)
> - numpy 행렬로 더 빠르게 변환합니다(티켓 <https://networkx.lanl.gov/trac/ticket/529>)
> - graph[‘name’]을 추가하고 프로퍼티를 사용해 Graph.name에 접근합니다(티켓 <https://networkx.lanl.gov/trac/ticket/544>)
> - 위상 정렬이 None과 0을 혼동했습니다(티켓 <https://networkx.lanl.gov/trac/ticket/546>)
> - GEXF 작성기가 weight=0을 잘못 처리했습니다(티켓 <https://networkx.lanl.gov/trac/ticket/550>)
> - SciPy 버전 PageRank의 속도를 향상했습니다(티켓 <https://networkx.lanl.gov/trac/ticket/554>)
> - Numpy PageRank의 노드 순서가 잘못된 문제를 수정하고 속도를 향상했습니다(티켓 <https://networkx.lanl.gov/trac/ticket/555>)
