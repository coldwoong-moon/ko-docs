<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/isomorphism.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 동형 사상

|  |  |
| --- | --- |
| [`is_isomorphic`](generated/networkx.algorithms.isomorphism.is_isomorphic.md#networkx.algorithms.isomorphism.is_isomorphic "networkx.algorithms.isomorphism.is_isomorphic")(G1, G2[, node_match, edge_match]) | 그래프 G1과 G2가 동형이면 True, 아니면 False를 반환합니다. |
| [`could_be_isomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.could_be_isomorphic.html)(G1, G2, *[, properties]) | 그래프가 확실히 동형이 아니면 False를 반환합니다. |
| [`fast_could_be_isomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.fast_could_be_isomorphic.html)(G1, G2) | 그래프가 확실히 동형이 아니면 False를 반환합니다. |
| [`faster_could_be_isomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.faster_could_be_isomorphic.html)(G1, G2) | 그래프가 확실히 동형이 아니면 False를 반환합니다. |

## VF2++

### VF2++ 알고리즘

그래프 동형 검사를 위한 VF2++ 알고리즘 [[1]](#r5cfb786f69d9-1)의 구현입니다.

이 모듈을 사용하는 가장 간단한 인터페이스는 다음을 호출하는 것입니다.

[`vf2pp_is_isomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.vf2pp.vf2pp_is_isomorphic.html): 두 그래프가 동형인지 확인합니다. [`vf2pp_isomorphism`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.vf2pp.vf2pp_isomorphism.html): 두 그래프가 동형이면 두 그래프 사이의 노드 동형 매핑을 얻습니다. [`vf2pp_all_isomorphisms`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.vf2pp.vf2pp_all_isomorphisms.html): 동형이면 두 그래프 사이의 가능한 모든 동형 매핑을 생성합니다.

`vf2pp_subgraph_is_isomorphic`: 지정한 그래프가 다른 그래프의 유도 부분 그래프와 동형인지 확인합니다. `vf2pp_subgraph_isomorphism`: 가능하면 지정한 그래프와 다른 그래프의 임의의 유도 부분 그래프 사이의 노드 동형 매핑을 얻습니다. `vf2pp_all_subgraph_isomorphisms`: 전체 그래프와 지정한 유도 부분 그래프 사이의 가능한 모든 동형 매핑을 생성합니다.

`vf2pp_is_monomorphic`: 두 그래프가 단사 동형인지 확인합니다. 즉, 부분 그래프의 노드 집합과 간선 집합이 전체 그래프의 노드 집합과 간선 집합의 부분 집합인지 확인합니다. `vf2pp_monomorphism`: 가능하면 전체 그래프에서 지정한 부분 그래프로의 노드 단사 동형 매핑을 얻습니다. `vf2pp_all_monomorphisms`: 그래프와 지정한 부분 그래프 사이의 가능한 모든 단사 동형 매핑을 생성합니다.

#### 소개

VF2++ 알고리즘은 VF2와 비슷한 논리를 따르면서, 확인하기 쉬운 새로운 가지치기 규칙을 도입하고 노드의 최적 접근 순서를 결정합니다. 또한 비재귀 방식으로 구현되어 이전 알고리즘에 비해 시간과 공간을 모두 절약합니다.

각 노드의 차수와 레이블 희소성을 모두 고려하여 개선된 노드 정렬을 얻습니다. 이렇게 하면 가능한 매핑의 탐색 트리에서 가지를 가장 많이 제거하는 노드를 고려하게 되므로, 성과가 없는 가지를 과정 초기에 잘라낼 수 있습니다.

경고: VF2++ 논문은 VF2 논문과 마찬가지로 관심 대상인 두 그래프에 기호 `G1`과 `G2`를 사용합니다. 하지만 부분 그래프 함수의 경우 VF2++에서는 첫 번째 그래프가 더 작고, VF2와 ISMAGS에서는 두 번째 그래프가 더 작습니다. 이 구현인 VF2pp는 두 번째 입력이 첫 번째보다 크지 않은 VF2와 ISMAGS의 표기법을 따릅니다. 논문과의 혼동을 피하기 위해 전체 그래프와 더 작은 그래프를 각각 `FG`와 `SG`라고 부릅니다. VF2pp에서 `SG`는 논문의 `G1`에, `FG`는 `G2`에 해당합니다. (그래프의 크기가 같은) 동형 사상 함수에서는 이 점이 중요하지 않습니다.

#### 예제

SG와 FG가 동형 그래프라고 가정합시다. 확인 방법은 다음과 같습니다.

노드 레이블이 없는 경우:

```python
>>> import networkx as nx
>>> SG = nx.path_graph(4)
>>> FG = nx.path_graph(4)
>>> nx.vf2pp_is_isomorphic(FG, SG, node_label=None)
True
>>> map = nx.vf2pp_isomorphism(FG, SG, node_label=None)
>>> map == {1: 1, 2: 2, 0: 0, 3: 3}
True
```

노드 레이블이 있는 경우:

```python
>>> nx.set_node_attributes(SG, dict(zip(SG, ["blue", "red", "cyan", "pink"])), "label")
>>> nx.set_node_attributes(FG, dict(zip(FG, ["blue", "red", "cyan", "pink"])), "label")
>>> nx.vf2pp_is_isomorphic(FG, SG, node_label="label")
True
>>> map = nx.vf2pp_isomorphism(FG, SG, node_label="label")
>>> map == {1: 1, 2: 2, 0: 0, 3: 3}
True
```

부분 그래프 동형 사상에서는 FG의 유도 부분 그래프 중 SG와 동형인 것을 찾습니다. 과정은 그래프 동형 사상과 비슷하며 함수만 다릅니다.

```python
>>> SG = nx.path_graph(3)
>>> FG = nx.path_graph(4)
>>> nx.vf2pp_subgraph_is_isomorphic(FG, SG, node_label=None)
True
>>> map = nx.vf2pp_subgraph_isomorphism(FG, SG, node_label=None)
>>> map == {1: 1, 2: 2, 0: 0}
True
```

노드 레이블이 있는 경우:

```python
>>> nx.set_node_attributes(SG, dict(zip(SG, ["blue", "red", "cyan"])), "label")
>>> nx.set_node_attributes(FG, dict(zip(FG, ["blue", "red", "cyan", "pink"])), "label")
>>> nx.vf2pp_subgraph_is_isomorphic(FG, SG, node_label="label")
True
>>> map = nx.vf2pp_subgraph_isomorphism(FG, SG, node_label="label")
>>> map == {1: 1, 2: 2, 0: 0}
True
```

부분 그래프 단사 동형에서는 FG의 부분 그래프 중 SG와 동형인 것을, 유도 부분 그래프가 아닌 것도 포함해 찾습니다. 즉, 첫 번째 그래프에서 두 번째 그래프의 노드와 간선으로 매핑되는 노드와 간선의 부분 집합만 있으면 됩니다. 두 번째 그래프의 모든 간선에 매핑될 필요는 없으며, 매핑된 두 노드가 관련된 간선이라도 마찬가지입니다.

고전적인 예는 노드 수가 같은 사이클 그래프의 부분 그래프로 매핑되는 경로 그래프입니다. 경로 그래프에 없는 간선 때문에 부분 그래프 동형 사상은 존재하지 않습니다. 하지만 유도된 모든 간선에 매핑될 필요는 없으므로 단사 동형은 존재합니다.

```python
>>> SG = nx.path_graph(4)
>>> FG = nx.cycle_graph(4)
>>> nx.vf2pp_is_monomorphic(FG, SG, node_label=None)
True
>>> map = nx.vf2pp_monomorphism(FG, SG, node_label=None)
>>> map == {1: 2, 2: 3, 0: 1, 3: 0}
True
```

노드 레이블이 있는 경우:

```python
>>> nx.set_node_attributes(SG, dict(zip(SG, ["blue", "red", "cyan", "pink"])), "label")
>>> nx.set_node_attributes(FG, dict(zip(FG, ["blue", "red", "cyan", "pink"])), "label")
>>> nx.vf2pp_is_monomorphic(FG, SG, node_label="label")
True
>>> map = nx.vf2pp_monomorphism(FG, SG, node_label="label")
>>> map == {1: 1, 2: 2, 0: 0, 3: 3}
True
```

#### 참고 문헌

[[1](#id2)]

Jüttner, Alpár & Madarasi, Péter. (2018). “VF2++—An improved subgraph
isomorphism algorithm”. Discrete Applied Mathematics. 242.
<https://doi.org/10.1016/j.dam.2018.02.018>

|  |  |
| --- | --- |
| [`vf2pp_is_isomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.vf2pp.vf2pp_is_isomorphic.html)(FG, SG[, node_label, ...]) | SG와 FG가 동형인지 조사합니다. |
| [`vf2pp_all_isomorphisms`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.vf2pp.vf2pp_all_isomorphisms.html)(FG, SG[, node_label, ...]) | FG와 SG 사이의 가능한 모든 매핑을 산출합니다. |
| [`vf2pp_isomorphism`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.vf2pp.vf2pp_isomorphism.html)(FG, SG[, node_label, ...]) | `FG`와 `SG` 사이의 동형 매핑이 존재하면 반환합니다. |

## 트리 동형 사상

두 무향 트리가 동형인지 찾고, 동형이면 두 노드 집합 사이의 동형 사상을 반환하는 알고리즘입니다.

이 알고리즘은 두 루트 트리(루트 노드가 지정된 트리)가 동형인지 알려 주는 루틴을 사용하며, 이 루틴은 그 자체로도 유용할 수 있습니다.

이 구현은 다음 문헌의 알고리즘을 구현한 것입니다. The Design and Analysis of Computer Algorithms by Aho, Hopcroft, and Ullman Addison-Wesley Publishing 1974 Example 3.2 pp. 84-86.

이 알고리즘의 더 이해하기 쉬운 버전은 다음 문헌에 설명되어 있습니다. Homework Assignment 5 McGill University SOCS 308-250B, Winter 2002 by Matthew Suderman <http://crypto.cs.mcgill.ca/~crepeau/CS250/2004/HW5+.pdf>

|  |  |
| --- | --- |
| [`rooted_tree_isomorphism`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.tree_isomorphism.rooted_tree_isomorphism.html)(t1, root1, t2, root2) | 루트가 각각 `root1`과 `root2`인 루트 트리 `t1`과 `t2` 사이의 동형 매핑을 반환합니다. |
| [`tree_isomorphism`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.tree_isomorphism.tree_isomorphism.html)(t1, t2) | 두 트리 `t1`과 `t2` 사이의 동형 매핑을 반환합니다. |

## 고급 인터페이스

- [VF2 알고리즘](isomorphism.vf2.md)
  - [소개](isomorphism.vf2.md#introduction)
  - [예제](isomorphism.vf2.md#examples)
  - [부분 그래프 동형 사상](isomorphism.vf2.md#subgraph-isomorphism)
  - [참고 문헌](isomorphism.vf2.md#references)
  - [함께 보기](isomorphism.vf2.md#see-also)
  - [참고 사항](isomorphism.vf2.md#notes)
  - [그래프 매처](isomorphism.vf2.md#graph-matcher)
  - [유향 그래프 매처](isomorphism.vf2.md#digraph-matcher)
  - [다중 그래프 매처](isomorphism.vf2.md#multigraph-matchers)
  - [매칭 도우미](isomorphism.vf2.md#match-helpers)
- [ISMAGS 알고리즘](isomorphism.ismags.md)
  - [참고 사항](isomorphism.ismags.md#notes)
  - [참고 문헌](isomorphism.ismags.md#references)
- [ISMAGS 객체](isomorphism.ismags.md#ismags-object)
