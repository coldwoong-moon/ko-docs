<!-- 원문: https://networkx.org/documentation/stable/release/release_2.2.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 2.2

릴리스 날짜: 2018년 9월 19일

Python 2.7, 3.5, 3.6, 3.7을 지원합니다. Python 2를 지원하는 마지막 릴리스입니다.

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 생성하고 조작하고 연구하기 위한 Python 패키지입니다.

자세한 내용은 [웹사이트](https://networkx.org/)와 [예제 갤러리](https://networkx.org/documentation/latest/auto_examples/index.html)를 방문하세요. 의견과 질문은 [networkx-discuss 메일링 리스트](http://groups.google.com/group/networkx-discuss)로 보내 주세요.

## 주요 내용

이 릴리스는 기여자 58명이 8개월 동안 작업한 149개가 넘는 커밋의 결과입니다. 주요 내용은 다음과 같습니다.

- Python 3.7 지원을 추가했습니다. Python 2를 지원하는 마지막 릴리스입니다.
- 난수 생성기(RNG) 처리를 통일했습니다. 기본적으로 전역 RNG를 사용하지만 NX의 모든 난수에 대해 단일 RNG를 지정할 수 있습니다.
- 서브클래스를 더 쉽게 만들고 deepcopy와 pickle에서 문제를 일으키던 순환 참조를 제거하도록 GraphView를 개선했습니다.
- 새 그래프 메서드 `G.update(H)`

## 개선

난수를 사용하는 각 함수가 이제 `seed` 인수를 사용해 난수 생성(RNG)을 제어합니다. 기본적으로 전역 기본 RNG를 사용합니다. 더 정확히는 [`random`](../../python/library/random.md#module-random "(in Python v3.15)") 패키지의 기본 RNG 또는 numpy.random의 기본 RNG입니다. 자신만의 RNG를 만들어 `seed` 인수에 전달할 수도 있습니다. 마지막으로 정수를 사용해 RNG에 설정할 상태를 나타낼 수 있습니다. 이 경우 지역 RNG가 만들어지며 전역 RNG는 그대로 유지됩니다. 어떤 함수는 [`random`](../../python/library/random.md#module-random "(in Python v3.15)")을 사용하고 어떤 함수는 [`numpy.random`](https://numpy.org/doc/stable/reference/random/index.html)을 사용하지만, 모든 함수가 [`numpy.random.RandomState`](https://numpy.org/doc/stable/reference/random/legacy.html#numpy.random.RandomState) 객체를 받을 수 있도록 변환기를 작성했습니다. 따라서 전체 패키지에서 단일 RNG를 사용할 수 있습니다.

메모리 누수 없이 쉽게 서브클래스를 만들 수 있도록 그래프 클래스와 뷰 사이의 순환 참조를 제거했습니다. 그래프는 더 이상 뷰에 대한 참조를 보유하지 않습니다.

G.root_graph를 없애 그래프와 자기 자신 사이의 순환 참조를 제거했습니다. 어차피 피할 수 있는 구조였던 것으로 드러났습니다.

GraphView를 함수로 재구성해 copy/to_directed/subgraph 메서드에서 발생하던 서브클래스 문제를 대부분 없앴습니다. 그래프 뷰의 코드베이스와 API도 단순해졌습니다. 이제 그래프 뷰를 만드는 함수는 generic_graph_view(graph, create_using), reverse_view(digraph), subgraph_view(graph, node_filter, edge_filter) 세 가지입니다.

이제 numpy 수치 타입을 사용하는 속성으로 GraphML을 쓸 수 있습니다. 특히 np.float64와 np.int64를 쓰기 위해 더 이상 Python float와 int로 변환할 필요가 없습니다. 여전히 일반 부동소수점 수로 쓰이므로 다시 읽어도 numpy 값이 되지는 않습니다.

이제 확률적 블록 모델을 따르는 생성기를 사용할 수 있습니다.

가능한 모든 위상 정렬을 생성하는 새 함수 `all_topological_sort`.

트리 너비와 트리 분해를 위한 새 함수.

Clauset-Newman-Moore 모듈성 최대화 커뮤니티 탐지를 위한 함수.

작은 세상 분석, 유향 군집화와 완벽 매칭, 그래프의 오일러화, 깊이 제한 BFS, 침투 중심성(percolation centrality), 평면성 검사를 위한 함수.

shortest_path 일반 함수와 편의 함수에 이제 가중 그래프에서 dijkstra와 bellmon-ford 중 하나를 선택하는 `method` 매개변수가 있습니다. 기본값은 dijkstra입니다(이전에는 유일한 옵션이었습니다).

## API 변경 사항

제거된 nx.convert._prep_create_using의 기능을 empty_graph가 이어받았습니다.

(많은 함수에서 사용하는) `create_using` 인수는 이제 nx.Graph나 nx.DiGraph 같은 그래프 생성자여야 합니다. 여전히 그래프 인스턴스일 수도 있으며 이 경우 사용하기 전에 비워지지만, 생성자를 사용하는 것이 좋습니다.

새 기본 클래스 메서드: update. H.update(G)는 G의 노드, 간선, 그래프 속성을 H에 추가합니다. H.update(edges=e, nodes=n)은 컨테이너 e와 n의 간선과 노드를 추가합니다. H.update(e)와 H.update(nodes=n)도 사용할 수 있습니다. 첫 번째 인수에 [`edges`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.edges.html)와 [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html) 어트리뷰트가 있으면 그래프입니다. 그렇지 않으면 첫 번째 인수를 간선 리스트로 취급합니다.

예전에는 bellman_ford의 선행 노드 딕셔너리에서 소스 노드에 센티널 값 `[None]`이 있었습니다. 이제 소스 노드의 pred 값이 ‘[]’가 되도록 변경했습니다

## 사용 중단

그래프 클래스 메서드 `fresh_copy` - 간단히 `__class__`를 사용하세요. 함수 인터페이스를 우선하기 위해 GraphView 클래스를 사용 중단했습니다. 구체적으로 `ReverseView`와 `ReverseMultiView`는 [`reverse_view`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.graphviews.reverse_view.html)로 대체되었습니다. `SubGraph`, `SubDiGraph`, `SubMultiGraph`, `SubMultiDiGraph`는 [`subgraph_view`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.graphviews.subgraph_view.html)로 대체되었습니다. 그리고 `GraphView`, `DiGraphView`, `MultiGraphView`, `MultiDiGraphView`는 사용 중단되었으며 `generic_graph_view(graph, create_using)`으로 대체되었습니다.

## 기여자

- Luca Baldesi
- William Bernoudy
- Alexander Condello
- Saurav Das
- Dormir30
- Graham Fetterman
- Robert Gmyr
- Thomas Grainger
- Benjamin M. Gyori
- Ramiro Gómez
- Darío Hereñú
- Mads Jensen
- Michael Johnson
- Pranay Kanwar
- Aabir Abubaker Kar
- Jacek Karwowski
- Mohammed Kashif
- David Kraeutmann
- Winni Kretzschmar
- Ivan Laković
- Daniel Leicht
- Katrin Leinweber
- Alexander Lenail
- Lonnen
- Ji Ma
- Erwan Le Merrer
- Jarrod Millman
- Baurzhan Muftakhidinov
- Neil
- Jens P
- Edward L Platt
- Guillaume Plique
- Miguel Sozinho Ramalho
- Lewis Robbins
- Romain
- Federico Rosato
- Tom Russell
- Dan Schult
- Gabe Schwartz
- Aaron Smith
- Leo Torres
- Martin Váňa
- Ruaridh Williamson
- Huon Wilson
- Haochen Wu
- Yuto Yamaguchi
- Felix Yan
- Jean-Gabriel Young
- aparamon
- armando1793
- aweltsch
- chebee7i
- hongshaoyang
- komo-fr
- leamingrad
- luzpaz
- mtrenfield
- regstrtn
