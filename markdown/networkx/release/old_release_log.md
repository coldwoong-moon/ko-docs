<!-- 원문: https://networkx.org/documentation/stable/release/old_release_log.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 이전 릴리스 로그

## NetworkX 2.5

릴리스 날짜: 2020년 8월 22일

Python 3.6, 3.7, 3.8을 지원합니다.

### 릴리스 노트

[NetworkX 2.5](release_2.5.md)를 참고하세요.

## NetworkX 2.4

릴리스 날짜: 2019년 10월 16일

Python 3.5, 3.6, 3.7, 3.8을 지원합니다. Python 3.5를 지원하는 마지막 릴리스입니다.

### 릴리스 노트

[NetworkX 2.4](release_2.4.md)를 참고하세요.

## NetworkX 2.3

릴리스 날짜: 2019년 4월 11일

Python 3.5, 3.6, 3.7을 지원합니다. Python 3만 지원하는 첫 릴리스입니다.

### 릴리스 노트

[NetworkX 2.3](release_2.3.md)을 참고하세요.

## NetworkX 2.2

릴리스 날짜: 2018년 9월 19일

Python 2.7, 3.5, 3.6, 3.7을 지원합니다. Python 2를 지원하는 마지막 릴리스입니다.

### 릴리스 노트

[NetworkX 2.2](release_2.2.md)를 참고하세요.

## NetworkX 2.1

릴리스 날짜: 2018년 1월 22일

Python 2.7, 3.4, 3.5, 3.6을 지원합니다.

### 릴리스 노트

[NetworkX 2.1](release_2.1.md)을 참고하세요.

## NetworkX 2.0

릴리스 날짜: 2017년 9월 20일

Python 3.6 지원을 추가하고 Python 3.3 지원을 중단했습니다.

[1.X에서 2.0으로의 마이그레이션 안내](https://networkx.org/documentation/stable/release/migration_guide_from_1.x_to_2.0.html)을 참고하세요.

### 릴리스 노트

[NetworkX 2.0](release_2.0.md)을 참고하세요.

## NetworkX 1.11

릴리스 날짜: 2016년 1월 30일

Python 3.5 지원을 추가하고 Python 3.2 지원을 중단했습니다.

### 주요 내용

Pydot 기능이 이제 pydotplus를 사용합니다. 일부 시스템에서의 설치를 수정하고 appveyor로 테스트합니다. 레이아웃 루틴의 기본 center와 scale을 복원합니다. 예제에서 심볼릭 링크를 없애는 것을 포함해 다양한 문서를 수정합니다. 이제 readthedocs.org에서 autosummary를 사용해 문서를 빌드할 수 있습니다.

## NetworkX 1.10

릴리스 날짜: 2015년 8월 2일

이 릴리스에서 Python 2.6 지원을 중단했습니다.

### 주요 내용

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

[NetworkX 1.10](api_1.10.md)을 참고하세요.

## NetworkX 1.9.1

릴리스 날짜: 2014년 9월 13일

사소한 설치 및 문서 문제를 해결하는 버그 수정 릴리스입니다.

## NetworkX 1.9

릴리스 날짜: 2014년 6월 21일

이 릴리스에서 Python 3.1 지원을 중단했습니다.

### 주요 내용

- 최대 흐름 및 흐름 기반 연결도 알고리즘을 완전히 다시 작성했으며, 인터페이스가 이전 버전과 호환되지 않습니다
- 커뮤니티 그래프 생성기
- Stoer–Wagner 최소 컷 알고리즘
- 선형 시간 오일러 회로 알고리즘
- 선형대수 패키지가 SciPy 희소 행렬을 사용하도록 변경했습니다
- 대수적 연결도, Fiedler 벡터, 스펙트럼 순서화 알고리즘
- 링크 예측 알고리즘
- Goldberg–Radzik 최단 경로 알고리즘
- 반연결(semiconnected) 그래프 및 트리 인식 알고리즘

### API 변경 사항

[NetworkX 1.9](api_1.9.md)를 참고하세요.

## NetworkX 1.8.1

릴리스 날짜: 2013년 8월 4일

소스 패키지에서 누락된 파일을 위한 버그 수정 릴리스입니다.

## NetworkX 1.8

릴리스 날짜: 2013년 7월 28일

### 주요 내용

- 더 빠른(선형 시간) 그래프 실현 가능성(graphicality) 검사와 Havel-Hakimi 그래프 생성기
- 유향 라플라시안 행렬 생성기
- Katz 중심성 알고리즘
- 모든 단순 경로를 생성하는 함수
- 셰이프파일 리더 개선
- 이분 그래프의 더 유연한 가중 투영
- DAG의 더 빠른 위상 정렬, 자손과 조상
- 힘 기반 레이아웃의 스케일링 매개변수

### 버그 수정

- 유향 그래프의 평균 가중 연결도 오류, 자기 루프가 있는 정규화 라플라시안의 올바른 처리, 단일 노드 그래프의 부하 매개 중심성, dfs/bfs 트리에서 누락된 고립 노드, l1을 사용한 HITS 정규화, 자기 루프가 있는 그래프의 밀도 처리
- Matplotlib에서 현재 figure 상태를 더 깔끔하게 처리, Pajek 파일에 더 이상 문제를 일으키는 헤더 줄을 쓰지 않음, GEXF 파일의 기본 alpha 값, yEd GraphML의 곡선 간선 읽기

이 릴리스에서 종료된 이슈(추가된 기능과 버그 수정)의 전체 세부 사항은 <https://github.com/networkx/networkx/issues?milestone=1&page=1&state=closed> 를 참고하세요

### API 변경 사항

[NetworkX 1.8](api_1.8.md)을 참고하세요

## NetworkX 1.7

릴리스 날짜: 2012년 7월 4일

### 주요 내용

- k-클릭 커뮤니티 찾기, 흐름 계층, 그래프 리스트에서 동작하는 합집합, 서로소 합집합, 합성, 교집합 연산자, 이분 그래프의 이중 인접 행렬 생성을 위한 새 함수.
- 지배 집합, 간선 지배 집합, 독립 집합, 최대 클릭, 최소 가중 정점 덮개를 위한 새 근사 알고리즘.
- 많은 버그 수정과 그 밖의 개선 사항.

이 릴리스에서 종료된 티켓(추가된 기능과 버그 수정)의 전체 세부 사항은 <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.7> 을 참고하세요

### API 변경 사항

[NetworkX 1.7](api_1.7.md)을 참고하세요

## NetworkX 1.6

릴리스 날짜: 2011년 11월 20일

### 주요 내용

단절점 찾기, 무작위 이분 그래프 생성, 인접 행렬 표현 구성, 그래프 곱 형성, 동류성 계수 계산, 부분 그래프 중심성과 커뮤니커빌리티(communicability) 측정, k-클릭 커뮤니티 찾기, JSON 형식 출력 작성을 위한 새 함수.

D3 JavaScript 라이브러리로 그리기와 Cuthill-McKee 알고리즘으로 행렬 순서 정하기에 대한 새 예제.

메모리 효율이 더 좋은 전류 흐름 매개 중심성 구현과 전류 흐름 매개 중심성 및 최단 경로 매개 중심성을 위한 새 근사 알고리즘.

가중치/비용/값을 사용하는 알고리즘에서 “weight” 속성의 처리를 단순화했습니다. [NetworkX 1.6](api_1.6.md)을 참고하세요.

많은 알고리즘에서 더 빠른 성능을 내는 PyPy Python 구현 <http://pypy.org> 에서 동작하도록 모든 코드를 업데이트했습니다.

이 릴리스에서 종료된 티켓(추가된 기능과 버그 수정)의 전체 세부 사항은 <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.6> 을 참고하세요

### API 변경 사항

[NetworkX 1.6](api_1.6.md)을 참고하세요

## NetworkX 1.5

릴리스 날짜: 2011년 6월 4일

이 릴리스에서 종료된 티켓의 전체 세부 사항은 <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.5> 를 참고하세요

### 주요 내용

### 새 기능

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

### API 변경 사항

[NetworkX 1.5](api_1.5.md)를 참고하세요

### 버그 수정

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

## NetworkX 1.4

릴리스 날짜: 2011년 1월 23일

### 새 기능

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

### API 변경 사항

> - [`gnp_random_graph()`](../reference/generators.md#module-networkx.generators.random_graphs "networkx.generators.random_graphs")는 이제 create_using 대신 directed=True|False 키워드를 받습니다
> - [`gnm_random_graph()`](../reference/generators.md#module-networkx.generators.random_graphs "networkx.generators.random_graphs")는 이제 create_using 대신 directed=True|False 키워드를 받습니다

### 버그 수정

> - <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.4> 를 참고하세요

## NetworkX 1.3

릴리스 날짜: 2010년 8월 28일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - Python 버전 2.6, 2.7, 3.1, 3.2에서 동작합니다(2.4와 2.5에서는 동작하지 않습니다).
> - [`최소 비용 흐름 알고리즘`](../reference/algorithms/flow.md#module-networkx.algorithms.flow "networkx.algorithms.flow")
> - [`Bellman-Ford 최단 경로`](../reference/algorithms/shortest_paths.md#module-networkx.algorithms.shortest_paths.weighted "networkx.algorithms.shortest_paths.weighted")
> - [`GraphML 리더 및 작성기`](../reference/readwrite/graphml.md#module-networkx.readwrite.graphml "networkx.readwrite.graphml")
> - [`더 많은 예외/오류 유형`](../reference/exceptions.md#module-networkx.exception "networkx.exception")
> - 많은 테스트를 unittest 스타일로 업데이트했습니다. “import networkx; networkx.test()”로 실행합니다(nose 테스트 패키지 필요)
> - 그 밖에도 더 있습니다. <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.3> 을 참고하세요

### API 변경 사항

> - `minimum_spanning_tree()는 이제 NetworkX Graph(트리 또는 포레스트)를 반환합니다`

### 버그 수정

> - <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.3> 을 참고하세요

## NetworkX 1.2

릴리스 날짜: 2010년 7월 28일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - [`Ford-Fulkerson 최대 흐름과 최소 컷`](../reference/algorithms/flow.md#module-networkx.algorithms.flow "networkx.algorithms.flow")
> - [`근접 활력도(closeness vitality)`](../reference/algorithms/vitality.md#module-networkx.algorithms.vitality "networkx.algorithms.vitality")
> - [`오일러 회로`](../reference/algorithms/euler.md#module-networkx.algorithms.euler "networkx.algorithms.euler")
> - `고립 노드 함수`
> - [`더 단순한 s_max 생성기`](../reference/generators.md#module-networkx.generators.degree_seq "networkx.generators.degree_seq")
> - IronPython-2.6과 호환됩니다
> - 테스트 기능 개선: import networkx; networkx.test()는 전체 패키지를 테스트하고, 선택적 패키지가 없는 테스트는 건너뜁니다
> - 모든 테스트가 Python-2.4에서 동작합니다
> - 그 밖에도 더 있습니다. <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.2> 를 참고하세요

## NetworkX 1.1

릴리스 날짜: 2010년 4월 21일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - [`그래프 사이클의 기저를 찾는 알고리즘`](../reference/algorithms/cycles.md#module-networkx.algorithms.cycles "networkx.algorithms.cycles")
> - `블록 모델링`
> - `동류성 및 혼합 행렬`
> - `진입 차수 및 진출 차수 중심성`
> - `끌개 요소(attracting component)`와 `응축(condensation)`.
> - `약한 연결 요소`
> - [`최단 경로 알고리즘에 대한 더 단순한 인터페이스`](../reference/algorithms/shortest_paths.md#module-networkx.algorithms.shortest_paths.generic "networkx.algorithms.shortest_paths.generic")
> - [`속성이 있는 데이터를 읽고 쓰는 간선 리스트 형식`](../reference/readwrite/edgelist.md#module-networkx.readwrite.edgelist "networkx.readwrite.edgelist")
> - [`속성 행렬`](../reference/linalg.md#module-networkx.linalg.spectrum "networkx.linalg.spectrum")
> - [`중첩 속성을 위한 GML 리더`](../reference/readwrite/gml.md#module-networkx.readwrite.gml "networkx.readwrite.gml")
> - 전류 흐름(랜덤 워크) `매개 중심성` 및 `근접 중심성`.
> - [`유향 구성 모델`](../reference/generators.md#module-networkx.generators.degree_seq "networkx.generators.degree_seq")과 [`유향 무작위 그래프 모델`](../reference/generators.md#module-networkx.generators.random_graphs "networkx.generators.random_graphs").
> - 그리기, 최단 경로 및 기타 알고리즘의 문서 개선
> - 더 많은 테스트가 추가되었으며 “import networkx; networkx.test()”로 실행할 수 있습니다
> - 그 밖에도 훨씬 더 많습니다. <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.1> 을 참고하세요

### API 변경 사항

#### 딕셔너리 반환

여러 알고리즘과 degree() 메서드가 이제 리스트 대신 노드를 키로 하는 딕셔너리를 반환합니다. 일부 경우에 있었던 with_labels 키워드는 더 이상 필요하지 않습니다. 예를 들면 다음과 같습니다.

```python
>>> G=nx.Graph()
>>> G.add_edge('a','b')
>>> G.degree()
{'a': 1, 'b': 1}
```

단일 노드의 차수를 요청하면 여전히 하나의 숫자를 반환합니다

```python
>>> G.degree('a')
1
```

다음은 이제 기본적으로 (리스트 대신) 딕셔너리를 반환하며 with_labels 키워드가 제거되었습니다.

> - [`Graph.degree()`](../reference/classes/generated/networkx.Graph.degree.md#networkx.Graph.degree "networkx.Graph.degree"),
>   [`MultiGraph.degree()`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiGraph.degree.html),
>   [`DiGraph.degree()`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.degree.html),
>   [`DiGraph.in_degree()`](../reference/classes/generated/networkx.DiGraph.in_degree.md#networkx.DiGraph.in_degree "networkx.DiGraph.in_degree"),
>   [`DiGraph.out_degree()`](../reference/classes/generated/networkx.DiGraph.out_degree.md#networkx.DiGraph.out_degree "networkx.DiGraph.out_degree"),
>   [`MultiDiGraph.degree()`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.degree.html),
>   [`MultiDiGraph.in_degree()`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.in_degree.html),
>   [`MultiDiGraph.out_degree()`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.out_degree.html).
> - [`clustering()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.cluster.clustering.html),
>   [`triangles()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.cluster.triangles.html)
> - [`node_clique_number()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.node_clique_number.html),
>   [`number_of_cliques()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.number_of_cliques.html),
>   `cliques_containing_node()`
> - [`eccentricity()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.eccentricity.html)

다음은 이제 기본적으로 (리스트 대신) 딕셔너리를 반환합니다

> - [`pagerank()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_analysis.pagerank_alg.pagerank.html)
> - [`hits()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_analysis.hits_alg.hits.html)

#### 노드 추가

`add_nodes_from`은 이제 `(node, attrdict)` 2-튜플을 받습니다

```python
>>> G = nx.Graph()
>>> G.add_nodes_from([(1, {'color': 'red'})])
```

### 예제

> - [Mayvi2 그리기](https://networkx.org/documentation/latest/auto_examples/3d_drawing/mayavi2_spring.html)
> - [블록 모델](https://networkx.org/documentation/latest/auto_examples/algorithms/plot_blockmodel.html)
> - [Sampson의 수도원](https://networkx.org/documentation/latest/auto_examples/drawing/plot_sampson.html)
> - [에고 그래프](https://networkx.org/documentation/latest/auto_examples/drawing/plot_ego_graph.html)

### 버그 수정

> - 합집합, 교집합 및 기타 그래프 연산에서 그래프 속성을 지원합니다
> - 부분 그래프 속도(및 connected_components_subgraphs() 같은 관련 알고리즘)를 개선했습니다
> - 더 많은 연산자(예: union)에서 다중 그래프를 처리합니다
> - pydot에서 큰따옴표로 묶인 레이블을 처리합니다
> - 무향 그래프의 betweenness_centrality를 올바르게 정규화합니다
> - eigenvector_centrality를 l2 노름으로 정규화합니다
> - [`read_gml()`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.gml.read_gml.html)은 이제 다중 그래프를 반환합니다

## NetworkX 1.0.1

릴리스 날짜: 2010년 1월 11일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

매니페스트에서 누락된 setup.py를 위한 버그 수정 릴리스입니다.

## NetworkX 1.0

릴리스 날짜: 2010년 1월 8일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

이 릴리스에서는 그래프, 노드, 간선 속성을 허용하기 위해 그래프 API의 일부가 크게 변경되었습니다. <http://networkx.lanl.gov/reference/api_changes.html> 을 참고하세요

> - 속성을 허용하도록 Graph, DiGraph, MultiGraph 클래스를 업데이트했습니다.
> - 기본 간선 데이터가 이제 빈 딕셔너리입니다(이전에는 정수 1이었습니다)
> - 차집합과 교집합 연산자
> - 평균 최단 경로
> - A*(A-Star) 알고리즘
> - PageRank, HITS, 고유벡터 중심성
> - Pajek 파일 읽기
> - 선 그래프(line graph)
> - 최소 신장 트리(Kruskal 알고리즘)
> - 밀집 및 희소 Fruchterman-Reingold 레이아웃
> - 무작위 군집 그래프 생성기
> - 유향 척도 없는(scale-free) 그래프 생성기
> - 더 빠른 무작위 정규 그래프 생성기
> - Matplotlib을 사용한 간선 색상 및 레이블 그리기 개선
> - 그 밖에도 많은 기능이 있습니다. <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.0> 을 참고하세요

### 예제

> - networkx-1.0 API에서 동작하도록 업데이트
> - 그래프 서브클래스 예제

## NetworkX 0.99

릴리스 날짜: 2008년 11월 18일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

이 릴리스에는 그래프 API 일부에 중요한 변경이 있습니다. <http://networkx.lanl.gov/reference/api_changes.html> 을 참고하세요

> - Graph 및 DiGraph 클래스가 기본적으로 가중 그래프를 사용하도록 업데이트했습니다. 성능과 코드의 단순성을 위해 API를 변경했습니다.
> - 새 MultiGraph 및 MultiDiGraph 클래스(XGraph와 XDiGraph를 대체)
> - Sphinx 문서 시스템을 사용하도록 업데이트했습니다 <http://networkx.lanl.gov/>
> - 개발자 사이트는 <https://networkx.lanl.gov/trac/> 입니다
> - 실험적인 LabeledGraph와 LabeledDiGraph
> - 패키지와 파일 배치를 하위 디렉터리로 옮겼습니다.

### 버그 수정

> - draw_graphviz의 root= 옵션을 올바르게 처리합니다

### 예제

> - networkx-0.99 API에서 동작하도록 업데이트했습니다
> - 그리기 예제가 이제 matplotlib.pyplot 인터페이스를 사용합니다
> - 많은 예제의 그림을 개선했습니다
> - 새 예제 - <http://networkx.lanl.gov/examples/> 를 참고하세요

## NetworkX 0.37

릴리스 날짜: 2008년 8월 17일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

이제 NetworkX의 전체 기능을 사용하려면 Python 2.4 이상이 필요합니다.

### 새 기능

> - Matplotlib 그리기의 간선 색칠과 노드 선 너비
> - pydot-1.0.2에서 동작하도록 pydot 함수를 업데이트했습니다
> - 최대 가중 매칭 알고리즘
> - 3D OpenGL 레이아웃과 그리기를 위한 Ubigraph 인터페이스
> - Pajek 그래프 파일 형식 리더와 작성기
> - p2g 그래프 파일 형식 리더와 작성기
> - 위상 정렬의 보조 정렬

### 버그 수정

> - GML 작성기의 간선 데이터 처리 개선
> - 기본 데이터가 None인 XGraph의 간선 매개성을 수정했습니다
> - Matplotlib 버전 문자열을 처리합니다(“pre” 허용)
> - PyGraphviz 인터페이스(to_agraph())가 이제 평행 간선을 처리합니다
> - 다중 간선이 있는 XGraph에서 XGraph로 복사할 때의 버그를 수정했습니다
> - coo 형식 대신 SciPy 희소 lil 행렬 형식을 사용합니다
> - Barabasi-Albert 모델의 모호한 경우를 명확히 했습니다
> - Matplotlib으로 색이 있는 노드와 간선을 그릴 때 컬러맵을 더 잘 처리합니다
> - layout.py의 오류 처리를 수정했습니다

### 예제

> - 3D 그리기를 보여 주는 Ubigraph 예제

## NetworkX 0.36

릴리스 날짜: 2008년 1월 13일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - GML 형식 그래프 리더, 테스트, 예제(football.py)
> - edge_betweenness()와 load_betweenness()

### 버그 수정

> - pygraphviz 인터페이스의 쓸모없어진 부분을 제거했습니다
> - Matplotlib 버전 문자열의 처리를 개선했습니다
> - write_dot()이 이제 평행 간선과 자기 루프를 씁니다
> - is_bipartite()와 bipartite_color()를 수정했습니다
> - random.shuffle()을 사용해 구성 모델의 속도를 높였습니다
> - 노드 리스트를 지정한 변환이 이제 올바르게 동작합니다
> - vf2 동형 검사기를 업데이트했습니다

## NetworkX 0.35.1

릴리스 날짜: 2007년 7월 27일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

readwrite 임포트 문제를 수정하고 Python2.3 호환성을 유지하기 위한 작은 업데이트입니다.

## NetworkX 0.35

릴리스 날짜: 2007년 7월 22일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - 강한 연결 요소를 위한 알고리즘.
> - Brandes 매개 중심성 알고리즘(가중 및 비가중 버전)
> - 가중 그래프의 근접 중심성
> - dfs_preorder, dfs_postorder, dfs_tree, dfs_successor, dfs_predecessor
> - GraphML, LEDA, sparse6, graph6 형식의 리더.
> - graphviz_layout의 인수를 graphviz에 직접 전달할 수 있습니다

### 버그 수정

> - 더 자세한 설치 안내
> - dfs_preorder,dfs_postorder를 대체했습니다(search.py 참고)
> - spectral_layout에서 초기 노드 위치를 허용합니다
> - 빈 그래프를 그리려고 할 때 오류를 보고하지 않습니다
> - 튜플을 노드로 사용할 때 오류를 올바르게 보고합니다 #114
> - 불완전한 딕셔너리의 딕셔너리 데이터로부터의 변환을 처리합니다

## NetworkX 0.34

릴리스 날짜: 2007년 4월 12일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - 그래프 클래스의 벤치마크
> - Brandes 매개 중심성 알고리즘
> - 데이크스트라 선행 노드 및 거리 알고리즘
> - DIA 그래프를 NetworkX로 변환하는 xslt
> - number_of_edges(u,v)는 노드 u와 v 사이의 간선 수를 셉니다
> - 테스트는 python setup_egg.py test로 실행합니다(setuptools 필요). 그렇지 않으면 python -c “import networkx; networkx.test()”를 사용합니다
> - vf2 알고리즘을 사용하는 is_isomorphic()

### 버그 수정

> - neighbors()의 속도를 높였습니다
> - 데이크스트라 알고리즘 코드를 단순화했습니다
> - 최단 경로의 예외 처리 개선
> - 간선 u-v가 없으면 get_edge(u,v)가 (예외 대신) None을 반환합니다
> - 음의 가중치에 대한 floyd_warshall_array 수정
> - 그래프 아틀라스의 잘못된 G467, 문서, unittest를 수정했습니다
> - numpy 또는 scipy 희소 인접 행렬에 nan을 넣지 않습니다
> - get_edge() 예외를 처리합니다(간선이 없으면 None 반환)
> - 여러 곳에서 불필요한 kwds 인수를 제거했습니다
> - 다중 그래프를 리스트의 딕셔너리로 변환할 때 간선을 여러 번 세지 않습니다
> - get_edge()에 튜플을 전달할 수 있습니다
> - 노드/간선 매개성의 잘못된 매개변수 순서
> - 간선 매개성이 XGraph에서 실패하지 않습니다
> - edges_*와 degree_*에서 그래프에 없는 노드에 대해 예외를 발생시키지 않고 조용히 무시합니다

## NetworkX 0.33

릴리스 날짜: 2006년 11월 27일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - 지정한 컬러맵으로 간선을 그립니다
> - 모든 쌍 최단 경로를 위한 Floyd 알고리즘의 더 효율적인 버전
> - numpy만 사용합니다. Numeric은 사용 중단되었습니다
> - 소스 패키지에 테스트를 포함합니다(networkx/tests)
> - 소스 패키지에 문서를 포함합니다(doc)
> - **이제 다음과 같이 테스트를 실행할 수 있습니다**
>     ```python
>     >>> import networkx
>     >>> networkx.test()
>     ```

### 버그 수정

> - read_gpickle이 이제 Windows에서 올바르게 동작합니다
> - 큰 모듈을 더 작은 코드 파일로 리팩터링했습니다
> - degree(nbunch)가 이제 nbunch와 같은 순서로 차수를 반환합니다
> - degree()가 이제 multiedges=True일 때 동작합니다
> - 효율을 위해 node_boundary와 edge_boundary를 업데이트했습니다
> - 그래프 클래스의 문서를 편집했으며, 이제 대부분 info.py에 있습니다

### 예제

> - 컬러맵으로 간선 그리기

## NetworkX 0.32

릴리스 날짜: 2006년 9월 29일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - numpy-1.0x에서 동작하도록 업데이트했습니다
> - egg 사용을 선택 사항으로 만들었습니다. egg를 빌드하려면 python setup_egg.py bdist_egg를 사용합니다
> - 이분 그래프를 위한 생성기와 함수
> - 트리와 포레스트를 위한 실험적 클래스
> - 새 pygraphviz 업데이트를 지원합니다(nx_agraph.py). pygraphviz에 대한 자세한 내용은 <http://networkx.lanl.gov/pygraphviz/> 를 참고하세요

### 버그 수정

> - triangles 함수에서 특수한 경우를 올바르게 처리합니다
> - 문서의 오타
> - shortest_path와 shortest_path_length에서 특수한 경우를 처리하고, 탐색할 최대 깊이를 나타내는 cutoff 매개변수를 허용합니다
> - 예제 업데이트: erdos_renyi.py, miles.py, roget,py, eigenvalues.py

### 예제

> - 기대 차수열
> - 새 pygraphviz 인터페이스

## NetworkX 0.31

릴리스 날짜: 2006년 7월 20일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - 임의의 노드 레이블 재지정(relabel_nodes 사용)
> - NetworkX 그래프와 Python dict/list 타입, numpy 행렬 또는 배열 타입, scipy_sparse_matrix 타입 사이의 양방향 변환
> - 주어진 기대 차수열을 갖는 무작위 그래프 생성기

### 버그 수정

> - 간선이 없는 그래프를 pylab으로 그릴 수 있습니다
> - 데이크스트라 알고리즘에서 더 빠른 heapq를 사용합니다
> - X windows를 사용할 수 없어도 문제 삼지 않습니다

### 예제

> - 그리기 예제를 업데이트했습니다

## NetworkX 0.30

릴리스 날짜: 2006년 6월 23일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - Python 2.5에서 동작하도록 업데이트했습니다
> - shortest_path와 데이크스트라 알고리즘의 양방향 버전
> - single_source_shortest_path와 all_pairs_shortest_path
> - s-지표(s-metric)와 최대 s-지표 그래프를 생성하는 실험적 코드
> - double_edge_swap과 connected_double_edge_swap
> - 모든 쌍 최단 경로를 위한 Floyd 알고리즘
> - 유니코드 그래프 데이터를 텍스트 파일로 읽고 쓰기
> - YAML 형식 텍스트 파일 읽고 쓰기, <http://yaml.org>

### 버그 수정

> - 속도 개선(subgraph, is_connected의 더 빠른 버전)
> - 누적 분포 유틸리티를 추가하고 이산 분포 유틸리티를 수정했습니다
> - DiGraph를 connected_components 루틴에 전달하면 오류를 보고합니다
> - 혼란을 일으키던 여러 함수의 with_labels 키워드를 제거했습니다
> - shortest_path 루틴의 함수 이름을 변경했습니다
> - nbunch(노드 묶음)를 내부에서 더 합리적으로 처리하며, nbunch가 노드나 이터러블이 아니면 예외를 발생시킵니다
> - io.py의 키워드 처리를 개선해 여러 그래프를 읽을 수 있습니다
> - 그래프 레이아웃과 그리기에서 Numeric 배열과 numpy 배열을 섞지 않습니다
> - 그래프 레이아웃을 다시 그릴 때 matplotlib 축의 크기를 자동으로 조정하지 않습니다

### 예제

> - 유니코드 노드 레이블

## NetworkX 0.29

릴리스 날짜: 2006년 4월 28일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - 임계값 그래프의 매개성, 고윳값, 고유벡터, 스펙트럼 투영을 위한 알고리즘
> - 사용할 수 있으면 numpy를 사용합니다
> - dense_gnm_random_graph 생성기
> - 몇 가지 유향 그래프를 위한 생성기: Krapivsky와 Redner의 GN, GNR, GNC
> - 격자 그래프 생성기가 이제 인덱스 튜플로 레이블을 붙입니다. 레이블을 조작하는 보조 함수가 있습니다.
> - relabel_nodes_with_function

### 버그 수정

> - 매개 중심성이 이제 Brandes 정의를 올바르게 사용하며, 정규화 옵션이 주 루프 밖에 있습니다
> - 빈 그래프의 레이블이 이제 empty_graph(n)입니다
> - shortest_path_length가 python2.4의 제너레이터 기능을 사용했습니다
> - degree_sequence_tree의 1 차이 오류(off by one) 때문에 레이블이 연속되지 않았습니다
> - periodic_grid_2d_graph를 제거하고 periodic=True인 grid_2d_graph로 대체했습니다

## NetworkX 0.28

릴리스 날짜: 2006년 3월 13일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - 행과 열을 지정한 순서로 배치해 라플라시안을 구성하는 옵션
> - convert_node_labels_to_integers에서 정렬된 순서를 사용하는 옵션
> - 노드 n에서 시작하는 G의 너비 우선 탐색에서 얻은 선행 노드와 함께 노드의 딕셔너리를 반환하는 predecessor(G,n) 함수. <https://networkx.lanl.gov/trac/ticket/26>

### 예제

> - binomial_graph에서 거대 요소의 형성:
> - 체스 마스터 대국:
> - 갤러리 <https://networkx.org/documentation/latest/auto_examples/index.html>

### 버그 수정

> - **무작위 그래프의 이름을 조정했습니다.**
>     - erdos_renyi_graph=binomial_graph=gnp_graph: 간선 확률이 p인 노드 n개
>     - gnm_graph: 노드 n개와 간선 m개
>     - fast_gnp_random_graph: 희소 그래프를 위한 gnp(작은 p)
> - 문서에 Barabási, Bollobás, Erdős, Rényi의 올바른 철자가 UTF-8 인코딩으로 들어 있습니다
> - networkx.paths의 더 빠른 BFS 알고리즘을 사용해 connected_components와 관련 함수의 속도를 높였습니다 <https://networkx.lanl.gov/trac/ticket/27>
> - multiedges=True인 XGraph와 XDiGraph가 delete_edge에서 오류를 일으켰습니다
> - docstring 오류를 정리했습니다
> - 일부 그래프의 이름을 정규화해 호출 순서를 나타내는 문자열을 생성합니다

## NetworkX 0.27

릴리스 날짜: 2006년 2월 5일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

### 새 기능

> - sparse_binomial_graph: 희소 무작위 그래프를 위한 더 빠른 그래프 생성기
> - io.py의 읽기/쓰기 루틴이 이제 XGraph() 타입과 gzip 및 bzip2 파일을 처리합니다
> - 읽을 때 노드와 간선의 데이터 타입을 즉석에서 변환할 수 있도록 읽기/쓰기 루틴에 선택적 타입 매핑을 추가했습니다
> - 유향 그래프와 neighbors() 및 edges()의 정의와 관련해 상당히 변경했습니다. 유향 그래프에서는 edges=out_edges입니다. neighbors는 이제 이웃 노드의 리스트를 반환하며, 평행 간선이 있는 그래프에서는 중복이 있을 수 있습니다. <https://networkx.lanl.gov/trac/ticket/24> 를 참고하세요
> - 유향 그래프에 out_edges, in_edges와 이에 대응하는 out_neighbors, in_neighbors를 추가했습니다. 유향 그래프에서는 edges=out_edges입니다.

### 예제

> - 나폴레옹의 러시아 원정에 대한 Minard의 데이터

### 버그 수정

> - XGraph(multiedges=True)는 get_edge()에서 간선 리스트의 사본을 반환합니다

## NetworkX 0.26

릴리스 날짜: 2006년 1월 6일

### 새 기능

> - pylab으로 그리기 위한 더 단순한 인터페이스
> - G.info(node=None) 함수는 그래프나 노드에 대한 짧은 정보를 반환합니다
> - adj_matrix가 이제 행렬에서 행/열의 순서를 강제하는 선택적 nodelist를 받습니다
> - graphviz에 대한 선택적 pygraphviz 및 pydot 인터페이스를 이제 “graphviz”로 호출할 수 있으며 pygraphviz를 우선합니다. draw_graphviz(G)를 사용하세요.

### 예제

> - 노드, 간선, 레이블의 다양한 특성을 사용해 그래프를 그리는 방법을 보여 주는 여러 새 예제

### 버그 수정

> - 모든 그래프의 기본 데이터 타입이 이제 None입니다(이전에는 정수 1이었습니다)
> - add_nodes_from이 이제 추가하는 노드가 이미 있어도 간선을 삭제하지 않습니다
> - 생성된 그래프에 누락된 이름을 추가했습니다
> - 그래프에서 노드의 인덱스가 기본적으로 0에서 시작합니다(이전에는 1이었습니다)

## NetworkX 0.25

릴리스 날짜: 2005년 12월 5일

### 새 기능

> - 설치에 setuptools를 사용합니다 <http://peak.telecommunity.com/DevCenter/setuptools>
> - 테스트 인프라를 개선해 이제 python setup.py test를 실행할 수 있습니다
> - pygraphviz로 그래프를 그리는 인터페이스를 추가했습니다 <https://networkx.lanl.gov/pygraphviz/>
> - is_directed() 함수 호출

### 예제

> - 이메일 예제는 Python 객체를 간선 데이터로 하여 XDiGraph를 사용하는 방법을 보여 줍니다

### 문서

> - 메뉴 형식을 바꾸고 Readme를 조금 변경했으며 스타일시트를 개선했습니다

### 버그 수정

> - 모든 경우에 그래프 타입에 result= 대신 create_using= 키워드를 사용합니다
> - 군집화에서 차수가 0과 1인 노드의 가중치가 누락됨
> - 구성 모델이 이제 XGraph를 사용하며, 입력 차수열과 동일한 차수열을 가진 그래프를 반환합니다
> - 데이크스트라 우선순위 큐를 수정했습니다
> - 비재귀 toposort와 is_directed_acyclic graph를 수정했습니다

## NetworkX 0.24

릴리스 날짜: 2005년 8월 20일

### 버그 수정

> - 데이크스트라 알고리즘 코드 업데이트
> - dfs_successor가 이제 올바른 탐색 메서드를 호출합니다
> - python2.3 호환성을 위해 DiGraph.reverse()를 리스트 컴프리헨션으로 변경했습니다
> - Barabasi-Albert 그래프 생성기를 수정했습니다
> - 평행 간선이 허용되지 않더라도 자기 루프를 추가하려고 하면 노드를 추가해야 합니다

## NetworkX 0.23

릴리스 날짜: 2005년 7월 14일

NetworkX의 웹 위치가 변경되었습니다.

<http://networkx.lanl.gov/> - 주 문서 사이트 <http://networkx.lanl.gov/svn/> - subversion 소스 코드 저장소 <https://networkx.lanl.gov/trac/> - 버그 추적 및 정보

### 중요한 변경 사항

NetworkX의 명명 규칙이 변경되었습니다. 패키지 이름 “NX”가 이제 “networkx”입니다.

NetworkX 패키지를 임포트하는 권장 방법은 다음과 같습니다

> - import networkx
> - import networkx as NX
> - from networkx import *

### 새 기능

> - DiGraph 뒤집기(reverse)
> - **그래프 생성기**
>     - watts_strogatz_graph가 이제 재연결(rewiring) 방법을 사용합니다
>     - 이전 watts_strogatz_graph->newman_watts_strogatz_graph

### 예제

### 문서

> - NX에서 networkx로의 변경을 반영했습니다
> - 이제 주 사이트는 <https://networkx.lanl.gov/> 입니다

### 버그 수정

> - DiGraph를 읽는 io.py의 로직을 수정했습니다.
> - 경로 기반 중심성 측도(매개성, 근접성)를 수정해 연결되지 않은 그래프에서도 동작하며, 각 연결 요소를 따로 고려했을 때와 같은 결과를 내도록 했습니다.

## NetworkX 0.22

릴리스 날짜: 2005년 6월 17일

### 새 기능

> - 위상 정렬, 유향 비순환 그래프(DAG) 검사
> - 가중 그래프의 최단 경로를 위한 데이크스트라 알고리즘
> - 그리기를 위한 dim=n인 다차원 레이아웃
> - vtk를 사용한 3d 렌더링 데모
> - **그래프 생성기**
>     - random_powerlaw_tree
>     - dorogovtsev_goltsev_mendes_graph

### 예제

> - Kevin Bacon 영화배우 그래프: Examples/kevin_bacon.py
> - 그래프 라플라시안의 고윳값 계산: Examples/eigenvalues.py
> - 작은 그래프의 아틀라스: Examples/atlas.py

### 문서

> - 지정한 문서 디렉터리에 문서와 테스트를 설치하도록 설정 스크립트를 다시 작성했습니다

### 버그 수정

> - 노드도 이터러블도 아닌 항목으로 edges()를 호출하는 경우를 처리합니다.
> - truncated_tetrahedral_graph가 완전히 잘못되어 있었습니다
> - betweenness_centrality 코드의 속도를 높였습니다
> - bfs_path_length가 이제 올바른 길이를 반환합니다
> - 탐색 대상이 소스의 연결 요소에 없으면 오류를 잡습니다
> - 내부 함수의 이름을 _name으로 붙이도록 코드를 정리했습니다
> - 네임스페이스를 보호하기 위해 임포트 문이 항상 “import NX”를 사용하도록 변경했습니다
> - 기타 사소한 버그를 수정하고 테스트를 추가했습니다
