<!-- 원문: https://networkx.org/documentation/stable/release/api_1.10.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 1.10

릴리스 날짜: 2015년 8월 2일

이 릴리스에서 Python 2.6 지원을 중단했습니다.

## 주요 내용

- 연결 요소 함수가 이제 제너레이터를 반환합니다
- 다음을 포함하는 새 함수

  - enumerate_all_cliques, greedy_coloring, edge_dfs, find_cycle
    immediate_dominators, harmonic_centrality
  - 최대 매칭을 위한 Hopcraft–Karp 알고리즘
  - 최적 브랜칭과 아보레센스(arborescence).
  - all_simple_paths
- GML 리더/파서에서 pyparsing 의존성을 제거했습니다
- 흐름 알고리즘을 개선했습니다
- 확장 그래프(expander graph)와 관련된 새 생성기.
- 다분 그래프, 비동형 트리, 순환(circulant) 그래프를 위한 새 생성기
- 그래프 서브클래스에서 딕셔너리 대신 딕셔너리와 유사한 객체를 사용할 수 있습니다
- 순서가 있는 그래프 서브클래스를 추가했습니다
- pandas 데이터프레임 읽기/쓰기를 추가했습니다.
- G.edges()의 data 키워드로 간선 속성을 직접 요청할 수 있습니다
- 노드 부분집합에 대한 레이아웃의 유연성을 확장했습니다
- 컷 집합과 k_components를 위한 Kanesky의 알고리즘
- 그래프의 거듭제곱 함수
- 노드 연결도의 근사
- 추이 폐쇄, 트라이어드 센서스(triadic census), 반사슬(antichain)
- 몫 그래프와 마이너
- DAG를 위한 longest_path
- 모듈성 행렬 루틴

### API 변경 사항

- [[#1501](https://github.com/networkx/networkx/pull/1501)] `connected_components`, `weakly_connected_components`, `strongly_connected_components`가 이제 노드 집합의 제너레이터를 반환합니다. 이전에는 노드 리스트의 제너레이터였습니다. 이 PR은 `connected_components`와 `weakly_connected_components` 구현도 리팩터링하여, 특히 큰 그래프에서 더 빨라지게 했습니다.
- [[#1547](https://github.com/networkx/networkx/pull/1547)] Di/Multi/Graphs 클래스의 `func_iter` 함수들은 NetworkX 2.0 릴리스에서 제거될 예정입니다. `func`는 `func_iter`처럼 동작하여 리스트 대신 이터레이터를 반환하게 됩니다. 이 함수들은 NetworkX 1.10 릴리스에서 사용 중단되었습니다.

### 새 기능

- [[#823](https://github.com/networkx/networkx/pull/823)] 무향 그래프의 모든 클리크(극대가 아닌 것 포함)를 열거하는 `enumerate_all_cliques` 함수를 클리크 패키지(`networkx.algorithms.clique`)에 추가했습니다.
- [[#1105](https://github.com/networkx/networkx/pull/1105)] 그래프 색칠 알고리즘을 위한 색칠 패키지(`networkx.algorithms.coloring`)를 만들었습니다. 우선 다양한 탐욕적 휴리스틱으로 그래프를 색칠하는 `greedy_color` 함수를 제공합니다.
- [[#1193](https://github.com/networkx/networkx/pull/1193)] `networkx.algorithms.traversal`에 추가된 새 제너레이터 `edge_dfs`는 그래프의 간선에 대한 깊이 우선 순회를 구현합니다. 이는 그래프의 노드에 대한 깊이 우선 순회가 제공하는 기능을 보완합니다. 다중 그래프에서는 순회할 때 정확히 어떤 간선을 따라갔는지 알 수 있습니다. 모든 NetworkX 그래프 유형을 지원합니다. 순회할 때 간선 방향을 뒤집거나 무시할 수도 있습니다.
- [[#1194](https://github.com/networkx/networkx/pull/1194)] 그래프에서 사이클을 찾는 `find_cycle` 함수를 `networkx.algorithms.cycles` 패키지에 추가했습니다. 선택적으로 간선 방향을 뒤집거나 무시할 수 있습니다.
- [[#1210](https://github.com/networkx/networkx/pull/1210)] 복제-분기(duplication-divergence) 모델을 위한 무작위 생성기를 추가합니다.
- [[#1241](https://github.com/networkx/networkx/pull/1241)] 유향 그래프의 지배/지배자 알고리즘을 위한 새 `networkx.algorithms.dominance` 패키지를 추가했습니다. 직접 지배자/지배자 트리를 계산하는 `immediate_dominators` 함수와 지배 경계를 계산하는 `dominance_frontiers` 함수가 들어 있습니다.
- [[#1269](https://github.com/networkx/networkx/pull/1269)] pyparsing 의존성을 없애고 임의의 그래프 데이터를 처리할 수 있도록 GML 리더/파서와 라이터/생성기를 다시 작성했습니다.
- [[#1280](https://github.com/networkx/networkx/pull/1280)] 성능을 개선하고 다중 네트워크와 연결되지 않은 네트워크를 지원하도록 `networkx.algorithms.flow` 패키지의 네트워크 심플렉스 방법을 다시 작성했습니다. 어떤 경우에는 새 구현이 이전 구현보다 100배에서 1000배 빠릅니다.
- [[#1286](https://github.com/networkx/networkx/pull/1286)] `networkx.generators`에 Margulis-Gabber-Galil 그래프를 추가했습니다.
- [[#1306](https://github.com/networkx/networkx/pull/1306)] 3-정칙 확장 그래프족의 어느 정도 명시적인 대수적 구성인 현 p-사이클 그래프(chordal p-cycle graph)를 추가했습니다. 또한 기존 확장 그래프 생성기 함수(Margulis-Gabber-Galil 확장 그래프용)와 새 현 사이클 그래프 함수를 모두 새 모듈 `networkx.generators.expanders`로 옮겼습니다.
- [[#1314](https://github.com/networkx/networkx/pull/1314)] 기본 클래스의 딕셔너리를 딕셔너리와 비슷한 객체로 덮어쓸 수 있게 합니다: OrderedGraph, ThinGraph, PrintGraph 등.
- [[#1321](https://github.com/networkx/networkx/pull/1321)] `to_pandas_dataframe`과 `from_pandas_dataframe`을 추가했습니다.
- [[#1322](https://github.com/networkx/networkx/pull/1322)] 이분 그래프에서 최대 크기 매칭을 찾는 Hopcroft-Karp 알고리즘을 추가했습니다.
- [[#1336](https://github.com/networkx/networkx/pull/1336)] G.edges의 data 키워드를 확장하고 default 키워드를 추가했습니다.
- [[#1338](https://github.com/networkx/networkx/pull/1338)] 최적 브랜칭과 아보레센스를 찾는 기능을 추가했습니다.
- [[#1340](https://github.com/networkx/networkx/pull/1340)] Pandas DataFrame을 받아 새 그래프 객체를 반환하는 `from_pandas_dataframe` 함수를 추가했습니다. DataFrame에는 최소한 간선을 이루는 노드를 정의하는 두 개의 열이 있어야 합니다. 이 함수는 ‘weight’와 같은 임의 개수의 추가 열을 간선 속성으로 처리할 수도 있습니다.
- [[#1354](https://github.com/networkx/networkx/pull/1354)] 노드 부분집합을 서로 다른 레이아웃으로 그리고 각 레이아웃을 주어진 좌표를 중심으로 배치할 수 있는 유연성을 더하도록 레이아웃 함수를 확장했습니다.
- [[#1356](https://github.com/networkx/networkx/pull/1356)] 기본 그래프 클래스의 순서 있는 변형을 추가했습니다.
- [[#1360](https://github.com/networkx/networkx/pull/1360)] `network.algorithms.centrality`에 조화 중심성을 추가했습니다.
- [[#1390](https://github.com/networkx/networkx/pull/1390)] `generators.bipartite`를 `algorithms.bipartite.generators`로 옮겼습니다. 이 함수들은 메인 네임스페이스에 임포트되지 않으므로, 사용하려면 bipartite 패키지를 임포트해야 합니다.
- [[#1391](https://github.com/networkx/networkx/pull/1391)] 무향 그래프에서 최소 크기의 분리 노드 집합을 모두 찾는 Kanevsky 알고리즘을 추가했습니다. 노드 컷셋의 제너레이터로 구현되어 있습니다.
- [[#1399](https://github.com/networkx/networkx/pull/1399)] 단순 그래프를 위한 거듭제곱 함수를 추가했습니다.
- [[#1405](https://github.com/networkx/networkx/pull/1405)] 두 노드 사이의 노드 독립 경로를 찾는 White와 Newman의 근사 알고리즘에 기반한 노드 연결도의 빠른 근사를 추가했습니다.
- [[#1413](https://github.com/networkx/networkx/pull/1413)] 유향 비순환 그래프를 위한 추이적 폐포와 반사슬 함수를 `algorithms.dag`에 추가했습니다. antichains 함수는 Peter Jipsen과 Franco Saliola가 기여했으며, 원래 SAGE 프로젝트를 위해 개발된 것입니다.
- [[#1425](https://github.com/networkx/networkx/pull/1425)] 완전 다분 그래프를 위한 생성기 함수를 추가했습니다.
- [[#1427](https://github.com/networkx/networkx/pull/1427)] 비동형 트리 생성기를 추가했습니다.
- [[#1436](https://github.com/networkx/networkx/pull/1436)] `networkx.generators.classic` 모듈에 순환행렬 그래프를 위한 생성기 함수를 추가했습니다.
- [[#1437](https://github.com/networkx/networkx/pull/1437)] 몫 그래프를 계산하는 함수를 추가했으며, 새 모듈 `networkx.algorithms.minors`도 만들었습니다.
- [[#1438](https://github.com/networkx/networkx/pull/1438)] DAG를 위한 longest_path와 longest_path_length를 추가했습니다.
- [[#1439](https://github.com/networkx/networkx/pull/1439)] `networkx.algorithms.minors`에 노드와 간선 축약 함수를 추가했습니다.
- [[#1445](https://github.com/networkx/networkx/pull/1448)] `networkx.linalg`에 새 모듈성 행렬 모듈을 추가하고, 관련 스펙트럼 함수를 `networkx.linalg.spectrum` 모듈에 추가했습니다.
- [[#1447](https://github.com/networkx/networkx/pull/1447)] k개의 최단 경로를 찾는 Yen의 알고리즘에 기반해 가장 짧은 것부터 모든 단순 경로를 생성하는 함수를 `algorithms.simple_paths`에 추가했습니다.
- [[#1455](https://github.com/networkx/networkx/pull/1455)] `networkx.linalg.modularity_matrix` 모듈에 유향 모듈성 행렬을 추가했습니다.
- [[#1474](https://github.com/networkx/networkx/pull/1474)] `triadic_census` 함수를 추가하고, 새 모듈 `networkx.algorithms.triads`도 만듭니다.
- [[#1476](https://github.com/networkx/networkx/pull/1476)] 그래프에 가중 간선이나 음의 가중치를 가진 간선이 있는지 검사하는 함수를 추가합니다. 그래프가 비어 있는지 검사하는 함수도 추가합니다. 이 함수들은 `is_weighted`, `is_negatively_weighted`, `is_empty`입니다.
- [[#1481](https://github.com/networkx/networkx/pull/1481)] 최단 경로를 위한 또 하나의 알고리즘인 Johnson 알고리즘을 추가했습니다. 모든 쌍 최단 경로 문제를 풉니다. `algorithms.shortest_paths`의 `johnson`입니다.
- [[#1414](https://github.com/networkx/networkx/pull/1414)] 그래프에서 `k_components`를 식별하는 Moody와 White의 알고리즘을 추가했습니다. 이 알고리즘은 최소 크기의 노드 컷셋을 모두 찾는 Kanevsky 알고리즘(`all_node_cuts`에 구현됨, #1391)에 기반합니다.
- [[#1415](https://github.com/networkx/networkx/pull/1415)] `networkx.approximation` 패키지에 `k_components`의 빠른 근사를 추가했습니다. 두 노드 사이의 노드 독립 경로를 찾는 White와 Newman의 근사 알고리즘에 기반합니다(#1405 참고).

### 제거된 기능

- [[#1236](https://github.com/networkx/networkx/pull/1236)] 오래된 `ford_fulkerson` 최대 유량 함수를 제거했습니다. 대신 `edmonds_karp`를 사용하세요.

### 기타 변경 사항

- [[#1192](https://github.com/networkx/networkx/pull/1192)] Python 2.6 지원을 중단했습니다.
