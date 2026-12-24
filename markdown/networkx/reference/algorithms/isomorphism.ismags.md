<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/isomorphism.ismags.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# ISMAGS 알고리즘

ISMAGS 알고리즘의 Python 구현을 제공합니다. [[1]](#re111c1f21506-1)

ISMAGS는 부분 그래프의 대칭에 의해서만 다른 동형 사상을 산출하지 않도록, 대칭 분석을 수행해 동형 사상에 대한 제약 조건을 찾습니다. 예를 들어 부분 그래프에 4-사이클이 있으면, 모든 동형 사상에는 원래 동형 사상에 대해 노드가 회전된 대칭 버전이 있습니다. 이러한 대칭을 제약 조건으로 인코딩하면 동형 사상의 탐색 공간이 줄고, 결과로 얻은 동형 사상을 처리하는 일도 간단해집니다.

ISMAGS는 부분 그래프의 대칭을 고려하면서 두 그래프 사이의 (부분 그래프) 동형 사상을 찾습니다. 대부분의 경우 (적어도 작은 그래프에서는) VF2 알고리즘이 이 구현보다 빠르지만, 대칭적으로 동등한 동형 사상이 지수적으로 많은 경우도 있습니다. 그런 경우 ISMAGS 알고리즘은 대칭 그룹마다 동형 사상을 하나만 제공하여, 동형 사상을 더 빨리 찾게 하고 사실상 동일한 많은 동형 사상을 후처리하는 작업을 피하게 해 줍니다.

```python
>>> petersen = nx.petersen_graph()
>>> ismags = nx.isomorphism.ISMAGS(petersen, petersen)
>>> isomorphisms = list(ismags.isomorphisms_iter(symmetry=False))
>>> len(isomorphisms)
120
>>> isomorphisms = list(ismags.isomorphisms_iter(symmetry=True))
>>> answer = [{0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9}]
>>> answer == isomorphisms
True
```

또한 이 구현은 임의의 두 그래프 사이에서, 역시 대칭을 고려해 최대 공통 유도 부분 그래프 [[2]](#re111c1f21506-2)를 찾는 인터페이스도 제공합니다. `graph`와 `subgraph`가 주어지면 알고리즘은 `subgraph`가 `graph`의 부분 그래프와 동형이 될 때까지 `subgraph`에서 노드를 제거합니다. `subgraph`의 대칭만 고려하므로 그래프를 어떤 순서로 제공할지 생각해 볼 가치가 있습니다.

```python
>>> graph1 = nx.path_graph(4)
>>> graph2 = nx.star_graph(3)
>>> ismags = nx.isomorphism.ISMAGS(graph1, graph2)
>>> ismags.is_isomorphic()
False
>>> largest_common_subgraph = list(ismags.largest_common_subgraph())
>>> answer = [{1: 0, 0: 1, 2: 2}, {2: 0, 1: 1, 3: 2}]
>>> answer == largest_common_subgraph
True
>>> ismags2 = nx.isomorphism.ISMAGS(graph2, graph1)
>>> largest_common_subgraph = list(ismags2.largest_common_subgraph())
>>> answer = [
...     {1: 0, 0: 1, 2: 2},
...     {1: 0, 0: 1, 3: 2},
...     {2: 0, 0: 1, 1: 2},
...     {2: 0, 0: 1, 3: 2},
...     {3: 0, 0: 1, 1: 2},
...     {3: 0, 0: 1, 2: 2},
... ]
>>> answer == largest_common_subgraph
True
```

하지만 대칭을 고려하지 않을 때에는 상관이 없습니다.

```python
>>> largest_common_subgraph = list(ismags.largest_common_subgraph(symmetry=False))
>>> answer = [
...     {1: 0, 0: 1, 2: 2},
...     {1: 0, 2: 1, 0: 2},
...     {2: 0, 1: 1, 3: 2},
...     {2: 0, 3: 1, 1: 2},
...     {1: 0, 0: 1, 2: 3},
...     {1: 0, 2: 1, 0: 3},
...     {2: 0, 1: 1, 3: 3},
...     {2: 0, 3: 1, 1: 3},
...     {1: 0, 0: 2, 2: 3},
...     {1: 0, 2: 2, 0: 3},
...     {2: 0, 1: 2, 3: 3},
...     {2: 0, 3: 2, 1: 3},
... ]
>>> answer == largest_common_subgraph
True
>>> largest_common_subgraph = list(ismags2.largest_common_subgraph(symmetry=False))
>>> answer = [
...     {1: 0, 0: 1, 2: 2},
...     {1: 0, 0: 1, 3: 2},
...     {2: 0, 0: 1, 1: 2},
...     {2: 0, 0: 1, 3: 2},
...     {3: 0, 0: 1, 1: 2},
...     {3: 0, 0: 1, 2: 2},
...     {1: 1, 0: 2, 2: 3},
...     {1: 1, 0: 2, 3: 3},
...     {2: 1, 0: 2, 1: 3},
...     {2: 1, 0: 2, 3: 3},
...     {3: 1, 0: 2, 1: 3},
...     {3: 1, 0: 2, 2: 3},
... ]
>>> answer == largest_common_subgraph
True
```

## 참고 사항

- 노드와 간선의 동등성은 추이적이라고 가정합니다. A가 B와 같고 B가 C와 같으면 A는 C와 같습니다.
- 부분 그래프 동형 사상을 산출하는 메서드가 있으면, 산출되는 매핑이 하나라도 있는지 확인하여 `is_subgraph_isomorphic` 같은 함수를 만들 수 있습니다. 그리고 `is_isomorphic` 같은 함수는 부분 그래프의 노드 수가 그래프와 같고 부분 그래프 동형이기도 한지 확인하여 만들 수 있습니다. 이 하위 패키지는 `symmetry` 불리언 키워드 인수도 허용하므로, 대칭 제약 조건을 사용하거나 사용하지 않고 동형 사상을 찾을 수 있습니다.
- 자세한 정보는 [[2]](#re111c1f21506-2)와, 알고리즘에 대한 설명이 포함된 [`ISMAGS`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.ISMAGS.html) 문서를 참고하세요.

## 참고 문헌

[[1](#id1)]

M. Houbraken, S. Demeyer, T. Michoel, P. Audenaert, D. Colle,
M. Pickavet, “The Index-Based Subgraph Matching Algorithm with General
Symmetries (ISMAGS): Exploiting Symmetry for Faster Subgraph
Enumeration”, PLoS One 9(5): e97896, 2014.
<https://doi.org/10.1371/journal.pone.0097896>

[2]
([1](#id2),[2](#id3))

<https://en.wikipedia.org/wiki/Maximum_common_induced_subgraph>

# ISMAGS 객체

|  |  |
| --- | --- |
| [`ISMAGS`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.ISMAGS.html)(graph, subgraph[, node_match, ...]) | ISMAGS 부분 그래프 매칭 알고리즘을 구현합니다. |
