<!-- 원문: https://networkx.org/documentation/stable/reference/utils.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 유틸리티

## 도우미 함수

NetworkX를 위한 여러 가지 도우미입니다.

이 함수는 기본 networkx 네임스페이스로 임포트되지 않지만, 예를 들어 다음과 같이 접근할 수 있습니다.

```python
>>> import networkx as nx
>>> nx.utils.make_list_of_ints({1, 2, 3})
[1, 2, 3]
>>> nx.utils.arbitrary_element({5, 1, 7})
1
```

|  |  |
| --- | --- |
| [`arbitrary_element`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.arbitrary_element.html)(iterable) | `iterable`의 임의의 요소를 제거하지 않고 반환합니다. |
| [`flatten`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.flatten.html)(obj[, result]) | (중첩될 수 있는) 이터러블 객체를 평탄화한 버전을 반환합니다. |
| [`make_list_of_ints`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.make_list_of_ints.html)(sequence) | 정수 값을 갖는 수의 시퀀스에서 int의 리스트를 만들어 반환합니다. |
| [`dict_to_numpy_array`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.dict_to_numpy_array.html)(d[, mapping]) | 딕셔너리의 딕셔너리를, 선택적 매핑과 함께 numpy 배열로 변환합니다. |
| [`pairwise`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.pairwise.html)(iterable[, cyclic]) | 입력 이터러블에서 취한 연속으로 겹치는 쌍을 반환합니다. |
| [`groups`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.groups.html)(many_to_one) | 다대일 매핑을 일대다 매핑으로 변환합니다. |
| [`create_random_state`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.create_random_state.html)([random_state]) | 입력에 따라 numpy.random.RandomState 또는 numpy.random.Generator 인스턴스를 반환합니다. |
| [`create_py_random_state`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.create_py_random_state.html)([random_state]) | 입력에 따라 random.Random 인스턴스를 반환합니다. |
| [`nodes_equal`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.nodes_equal.html)(nodes1, nodes2) | 노드가 같은지 확인합니다. |
| [`edges_equal`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.edges_equal.html)(edges1, edges2, *[, directed]) | 간선 리스트가 같은지를 반환합니다. |
| [`graphs_equal`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.misc.graphs_equal.html)(graph1, graph2) | 그래프가 같은지 확인합니다. |

## 자료 구조와 알고리즘

유니온 파인드(union-find) 자료 구조입니다.

|  |  |
| --- | --- |
| [`UnionFind.union`](generated/networkx.utils.union_find.UnionFind.union.md#networkx.utils.union_find.UnionFind.union "networkx.utils.union_find.UnionFind.union")(*objects) | 객체가 들어 있는 집합을 찾아 모두 병합합니다. |

## 무작위 시퀀스 생성기

난수, 무작위 시퀀스, 무작위 선택을 생성하는 유틸리티입니다.

|  |  |
| --- | --- |
| [`powerlaw_sequence`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.random_sequence.powerlaw_sequence.html)(n[, exponent, seed]) | 멱법칙 분포에서 길이가 n인 표본 시퀀스를 반환합니다. |
| [`is_valid_tree_degree_sequence`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.random_sequence.is_valid_tree_degree_sequence.html)(degree_sequence) | 차수열이 트리에 유효한지 확인합니다. |
| [`cumulative_distribution`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.random_sequence.cumulative_distribution.html)(distribution) | 이산 분포에서 정규화된 누적 분포를 만들어 반환합니다. |
| [`discrete_sequence`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.random_sequence.discrete_sequence.html)(n[, distribution, ...]) | 주어진 이산 분포 또는 이산 누적 분포에서 길이가 n인 표본 시퀀스를 반환합니다. |
| [`zipf_rv`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.random_sequence.zipf_rv.html)(alpha[, xmin, seed]) | Zipf 분포에서 선택한 무작위 값을 반환합니다. |
| [`random_weighted_sample`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.random_sequence.random_weighted_sample.html)(mapping, k[, seed]) | 가중 표본에서 비복원으로 k개 항목을 반환합니다. |
| [`weighted_choice`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.random_sequence.weighted_choice.html)(mapping[, seed]) | 가중 표본에서 단일 요소를 반환합니다. |

## 데코레이터

|  |  |
| --- | --- |
| [`open_file`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.decorators.open_file.html)(path_arg[, mode]) | 파일을 깔끔하게 열고 닫도록 보장하는 데코레이터입니다. |
| [`not_implemented_for`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.decorators.not_implemented_for.html)(*graph_types) | 알고리즘을 구현되지 않은 것으로 표시하는 데코레이터입니다. |
| [`nodes_or_number`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.decorators.nodes_or_number.html)(which_args) | 노드 수 또는 노드의 컨테이너를 허용하는 데코레이터입니다. |
| [`np_random_state`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.decorators.np_random_state.html)(random_state_argument) | numpy RandomState 또는 Generator 인스턴스를 생성하는 데코레이터입니다. |
| [`py_random_state`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.decorators.py_random_state.html)(random_state_argument) | random.Random 인스턴스(또는 그에 상응하는 것)를 생성하는 데코레이터입니다. |
| [`argmap`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.decorators.argmap.html)(func, *args[, try_finally]) | 함수를 호출하기 전에 인수에 매핑을 적용하는 데코레이터입니다. |

## Cuthill-Mckee 정렬

희소 행렬을 만들기 위한 그래프 노드의 Cuthill-McKee 정렬입니다.

|  |  |
| --- | --- |
| [`cuthill_mckee_ordering`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.rcm.cuthill_mckee_ordering.html)(G[, heuristic]) | 희소 행렬을 만들기 위한 그래프 노드의 정렬(순열)을 생성합니다. |
| [`reverse_cuthill_mckee_ordering`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.rcm.reverse_cuthill_mckee_ordering.html)(G[, heuristic]) | 희소 행렬을 만들기 위한 그래프 노드의 정렬(순열)을 생성합니다. |

## 매핑된 큐

우선순위를 업데이트할 수 있는 우선순위 큐 클래스입니다.

|  |  |
| --- | --- |
| [`MappedQueue`](https://networkx.org/documentation/stable/reference/generated/networkx.utils.mapped_queue.MappedQueue.html)([data]) | MappedQueue 클래스는 제거와 우선순위 업데이트가 가능한 최소 힙을 구현합니다. |
