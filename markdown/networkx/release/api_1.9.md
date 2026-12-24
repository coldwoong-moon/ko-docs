<!-- 원문: https://networkx.org/documentation/stable/release/api_1.9.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 1.9

릴리스 날짜: 2014년 6월 21일

이 릴리스에서 Python 3.1 지원을 중단했습니다.

## 주요 내용

- 최대 흐름 및 흐름 기반 연결도 알고리즘을 완전히 다시 작성했으며, 인터페이스가 이전 버전과 호환되지 않습니다
- 커뮤니티 그래프 생성기
- Stoer–Wagner 최소 컷 알고리즘
- 선형 시간 오일러 회로 알고리즘
- 선형대수 패키지가 SciPy 희소 행렬을 사용하도록 변경했습니다
- 대수적 연결도, Fiedler 벡터, 스펙트럼 순서화 알고리즘
- 링크 예측 알고리즘
- Goldberg–Radzik 최단 경로 알고리즘
- 반연결(semiconnected) 그래프 및 트리 인식 알고리즘

## 흐름 패키지

흐름 패키지(`networkx.algorithms.flow`)를 완전히 다시 작성했으며, 이전 버전과 *호환되지 않는* 변경이 있습니다. 흐름 알고리즘에 대한 새 인터페이스를 도입합니다. 흐름 패키지를 사용하는 기존 코드는 수정하지 않으면 NetworkX 1.9에서 동작하지 않습니다.

# 주요 변경 사항

1. 새 최대 흐름 알고리즘 두 가지(`preflow_push`와 `shortest_augmenting_path`)를 추가하고, `flow_fulkerson`의 Edmonds–Karp 알고리즘을 다시 작성해 이제 `edmonds_karp`에 두었습니다. 모든 새 최대 흐름 알고리즘의 구현은 [@ysitu](https://github.com/ysitu)가 기여했습니다. `ford_fulkerson`에 있는 레거시 Edmonds–Karp 알고리즘 구현은 여전히 사용할 수 있지만 다음 릴리스에서 제거됩니다.
2. 모든 최대 흐름 알고리즘 구현(레거시 `ford_fulkerson` 포함)은 이제 최대 흐름을 계산한 다음 잔여 네트워크(즉, `DiGraph`)를 출력합니다. NetworkX가 잔여 네트워크를 정의하는 데 사용하는 관례에 대한 자세한 내용은 `maximum_flow` 문서를 참고하세요.
3. 이전의 `max_flow`와 `min_cut` 함수를 제거했습니다. 이제 흐름 알고리즘의 주요 진입점은 `maximum_flow`, `maximum_flow_value`, `minimum_cut`, `minimum_cut_value` 함수입니다. 이 함수들에는 최대 흐름 계산을 제어하는 새 매개변수가 있습니다. `flow_func`는 실제 계산을 수행할 알고리즘을 지정하고(최대 흐름 알고리즘을 구현하는 함수를 인수로 받습니다), `cutoff`는 알고리즘이 멈출 최대 흐름 값을 제안하며, `value_only`는 흐름의 값을 얻는 즉시 계산을 멈추게 하고, `residual`은 반복되는 최대 흐름 계산에서 재사용할 잔여 네트워크를 인수로 받습니다.
4. 모든 흐름 알고리즘은 이 매개변수에 대한 인수를 받아야 하지만 해당하지 않는 것은 선택적으로 무시할 수 있습니다. 예를 들어 흐름 값만 필요하다면 `preflow_push` 알고리즘은 최대 흐름을 계산하지 않고 프리플로(preflow) 단계 이후에 멈출 수 있지만, `edmonds_karp`와 `shortest_augmenting_path`는 흐름 값을 얻기 위해 항상 최대 흐름을 계산합니다.
5. 새 함수 `minimum_cut`은 컷 값과 최소 컷을 정의하는 노드 분할을 반환합니다. `minimum_cut_value` 함수는 컷의 값만 반환하며, 이는 제거된 `min_cut` 함수가 1.9 이전에 반환하던 것입니다.
6. 흐름 알고리즘을 구현하는 함수(즉, `preflow_push`, `edmonds_karp`, `shortest_augmenting_path`, `ford_fulkerson`)는 NetworkX 기본 네임스페이스로 임포트되지 않습니다. 흐름 패키지에서 명시적으로 임포트해야 합니다.

```python
>>> from networkx.algorithms.flow import (ford_fulkerson, preflow_push,
...        edmonds_karp, shortest_augmenting_path)
```

7. 용량 스케일링 최소 비용 흐름 알고리즘인 `capacity_scaling`도 추가했습니다. `MultiDiGraph`와 연결되지 않은 네트워크를 지원합니다.

# 예제

다음은 1.9에서 도입된 흐름 알고리즘의 새 인터페이스를 사용해 NetworkX 1.8.1과 같은 출력을 얻는 방법을 보여 주는 작은 예제입니다.

```python
>>> import networkx as nx
>>> G = nx.icosahedral_graph()
>>> nx.set_edge_attributes(G, 'capacity', 1)
```

NetworkX 1.8에서는 다음과 같습니다.

```python
>>> flow_value = nx.max_flow(G, 0, 6)
>>> cut_value = nx.min_cut(G, 0, 6)
>>> flow_value == cut_value
True
>>> flow_value, flow_dict = nx.ford_fulkerson(G, 0, 6)
```

NetworkX 1.9에서는 다음과 같습니다.

```python
>>> from networkx.algorithms.flow import (ford_fulkerson, preflow_push,
...        edmonds_karp, shortest_augmenting_path)
>>> flow_value = nx.maximum_flow_value(G, 0, 6)
>>> cut_value = nx.minimum_cut_value(G, 0, 6)
>>> flow_value == cut_value
True
>>> # Legacy: this returns the exact same output than ford_fulkerson in 1.8.1
>>> flow_value, flow_dict = nx.maximum_flow(G, 0, 6, flow_func=ford_fulkerson)
>>> # We strongly recommend to use the new algorithms:
>>> flow_value, flow_dict = nx.maximum_flow(G, 0, 6)
>>> # If no flow_func is passed as argument, the default flow_func
>>> # (preflow-push) is used. Therefore this is the same than:
>>> flow_value, flow_dict = nx.maximum_flow(G, 0, 6, flow_func=preflow_push)
>>> # You can also use alternative maximum flow algorithms:
>>> flow_value, flow_dict = nx.maximum_flow(G, 0, 6, flow_func=shortest_augmenting_path)
>>> flow_value, flow_dict = nx.maximum_flow(G, 0, 6, flow_func=edmonds_karp)
```

## 연결성 패키지

연결성 패키지(`networkx.algorithms.connectivity`)의 흐름 기반 연결도 및 컷 알고리즘을 흐름 알고리즘의 새 인터페이스를 활용하도록 조정했습니다. 그 결과 차수 분포가 크게 치우친 희소 네트워크 같은 일부 문제에서 흐름 기반 연결도 알고리즘이 NetworkX 1.8보다 최대 10배 빠릅니다. 이전 버전과 *호환되지 않는* 변경이 몇 가지 도입되었습니다.

- 지역 연결도와 컷을 위한 함수는 이제 흐름 인터페이스에 정의된 새 매개변수에 대한 인수를 받습니다. `flow_func`는 바탕이 되는 최대 흐름 계산을 수행할 알고리즘을 정의하고, `residual`은 반복되는 최대 흐름 계산에서 재사용할 잔여 네트워크를 인수로 받으며, `cutoff`는 바탕이 되는 최대 흐름 알고리즘이 멈출 최대 흐름 값을 정의합니다. 1.8에 비해 속도가 크게 향상된 것은 주로 잔여 네트워크의 재사용과 `cutoff`의 사용 덕분입니다.
- 흐름 기반 지역 연결도 및 컷 함수를 기본 네임스페이스에서 제거했습니다. 이제 연결성 패키지에서 명시적으로 임포트해야 합니다. 흐름 기반 연결도 및 컷 함수의 주요 진입점은 `edge_connectivity`, `node_connectivity`, `minimum_edge_cut`, `minimum_node_cut` 함수입니다. 이 함수들은 모두 지역 연결도와 컷을 계산하기 위한 선택적 인수로 노드 두 개를 받습니다.
- 연결도 함수의 보조 네트워크를 개선했습니다. 노드 연결도와 최소 노드 컷에 필요한 노드 매핑 딕셔너리가 이제 보조 네트워크의 그래프 속성입니다. 따라서 연결도 및 컷 함수의 지역 버전에서 `mapping` 매개변수를 제거했습니다. 보조 유향 그래프의 매개변수 이름도 `aux_digraph`에서 `auxiliary`로 변경했습니다.
- `all_pairs_node_connectivity_matrix` 함수의 이름을 `all_pairs_node_connectivity`로 변경했습니다. 이 함수는 이제 NumPy 2차원 배열 대신 딕셔너리를 반환합니다. `nbunch`에 있는 노드 쌍 사이에서만 노드 연결도를 계산하기 위한 새 매개변수 `nbunch`를 추가했습니다.
- Stoer–Wagner 알고리즘을 사용해 무향 그래프의 가중 최소 컷을 계산하는 `stoer_wagner` 함수를 연결성 패키지에 추가했습니다. 이 알고리즘은 최대 흐름에 기반하지 않습니다. 이 함수에서 사용할 여러 힙 구현도 유틸리티 패키지(`networkx.utils`)에 추가했습니다. 어트리뷰트 접근이 최적화되지 않은 Python 구현(예: CPython)에서는 점근적 실행 시간이 더 느리더라도 `PairingHeap`보다 `BinaryHeap`을 권장합니다. 어트리뷰트 접근이 최적화된 Python 구현(예: PyPy)에서는 `PairingHeap`의 성능이 더 좋습니다.

## 기타 새 기능

- 그래프의 산포도(dispersion)를 계산하는 `disperson` 함수를 중심성 패키지(`networkx.algorithms.centrality`)에 추가했습니다.
- 커뮤니티 그래프를 생성하는 커뮤니티 패키지(`networkx.generators.community`)를 추가했습니다.
- 반연결 그래프를 판별하는 `is_semiconnected` 함수를 연결성 패키지(`networkx.algorithms.connectivity`)에 추가했습니다.
- 오일러 패키지(`networkx.algorithm.euler`)의 `eulerian_circuit` 함수가 선형 시간 알고리즘을 사용하도록 변경했습니다.
- 그래프의 기존 노드 사이에 존재하지 않는 간선을 열거하는 `non_edges` 함수를 함수 패키지(`networkx.functions`)에 추가했습니다.
- 선형대수 패키지(`networkx.linalg`)가 SciPy 희소 행렬을 사용하도록 변경했습니다.
- 무향 그래프의 대수적 연결도, Fiedler 벡터, 스펙트럼 순서를 계산하는 `algebraic_connectivity`, `fiedler_vector`, `spectral_ordering` 함수를 선형대수 패키지(`networkx.linalg`)에 추가했습니다.
- 링크 예측 관련 기능을 제공하는 링크 예측 패키지(`networkx.algorithms.link_prediction`)를 추가했습니다.
- 읽기/쓰기 패키지(`networkx.readwrite`)에 graph6 및 sparse6 형식의 쓰기 지원을 추가했습니다.
- Goldberg–Radzik 알고리즘을 사용해 최단 경로를 계산하는 `goldberg_radzik` 함수를 최단 경로 패키지(`networkx.algorithms.shortest_paths`)에 추가했습니다.
- 트리 판별 기능을 제공하는 트리 패키지(`networkx.tree`)를 추가했습니다.
- 그래프를 일시적으로 제자리에서 뒤집는 컨텍스트 관리자 `reversed`를 유틸리티 패키지(`networkx.utils`)에 추가했습니다.

## 기타 변경 사항

- `connected_components`, `connected_components_subgraph` 같은 요소 패키지(`networkx.algorithms.components`)의 함수가 이제 리스트 대신 제너레이터를 반환합니다. 이전 동작을 되살리려면 `list(connected_components(G))`를 사용하세요.
- JSON 그래프 패키지(`networkx.readwrite.json_graph`)의 JSON 도우미를 제거했습니다. 대신 표준 라이브러리의 함수(예: `json.dumps`)를 사용하세요.
- Python 3.1 지원을 중단했습니다. Jython 2.7과 IronPython 2.7에 대한 기본 지원을 추가했지만 여전히 공식적으로는 지원하지 않습니다.
- 보고된 수많은 문제를 수정했습니다.
