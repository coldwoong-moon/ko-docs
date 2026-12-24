<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/isomorphism.vf2.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# VF2 알고리즘

그래프 동형 검사를 위한 VF2 알고리즘의 구현입니다.

이 모듈을 사용하는 가장 간단한 인터페이스는 [`is_isomorphic`](generated/networkx.algorithms.isomorphism.is_isomorphic.md#networkx.algorithms.isomorphism.is_isomorphic "networkx.algorithms.isomorphism.is_isomorphic") 함수를 호출하는 것입니다.

## 소개

GraphMatcher와 DiGraphMatcher는 그래프 또는 유향 그래프를 미리 정해진 방식으로 매칭하는 역할을 합니다. 보통은 동형 사상을 확인한다는 뜻이지만 다른 확인도 가능합니다. 예를 들어 한 그래프의 부분 그래프가 다른 그래프와 동형인지 확인할 수 있습니다.

매칭은 구문적 실현 가능성을 통해 수행됩니다. 의미적 실현 가능성을 확인할 수도 있습니다. 그러면 실현 가능성은 두 함수의 논리 AND로 정의됩니다.

의미적 확인을 포함하려면 (Di)GraphMatcher 클래스의 서브클래스를 만들고 [`semantic_feasibility`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.semantic_feasibility.html) 함수를 재정의해야 합니다. 기본적으로 의미적 실현 가능성 함수는 항상 `True`를 반환합니다. 그 결과 G1과 G2의 매칭에서 의미는 고려되지 않습니다.

## 예제

G1과 G2가 동형 그래프라고 가정합시다. 확인 방법은 다음과 같습니다.

```python
>>> from networkx.algorithms import isomorphism
>>> G1 = nx.path_graph(4)
>>> G2 = nx.path_graph(4)
>>> GM = isomorphism.GraphMatcher(G1, G2)
>>> GM.is_isomorphic()
True
```

GM.mapping은 G1에서 G2로의 동형 매핑을 저장합니다.

```python
>>> GM.mapping
{0: 0, 1: 1, 2: 2, 3: 3}
```

G1과 G2가 동형 유향 그래프라고 가정합시다. 확인 방법은 다음과 같습니다.

```python
>>> G1 = nx.path_graph(4, create_using=nx.DiGraph)
>>> G2 = nx.path_graph(4, create_using=nx.DiGraph)
>>> DiGM = isomorphism.DiGraphMatcher(G1, G2)
>>> DiGM.is_isomorphic()
True
```

DiGM.mapping은 G1에서 G2로의 동형 매핑을 저장합니다.

```python
>>> DiGM.mapping
{0: 0, 1: 1, 2: 2, 3: 3}
```

## 부분 그래프 동형 사상

그래프 이론 문헌에서는 위 문장의 의미가 모호할 수 있으므로 여기서 명확히 합니다.

VF2 문헌에서는 매핑 `M`이 `G2`와 `G1`의 부분 그래프 사이의 동형 사상이면, 그리고 그때에만 `M`을 그래프-부분 그래프 동형 사상이라고 합니다. 따라서 `G1`과 `G2`가 그래프-부분 그래프 동형이라고 말하는 것은 `G1`의 부분 그래프가 `G2`와 동형이라고 말하는 것입니다.

다른 문헌에서는 ‘`G1`에는 `G2`와 동형인 부분 그래프가 없다’처럼 ‘부분 그래프 동형’이라는 표현을 사용합니다. 또 다른 용법은 동형을 수식하는 부사로 쓰는 것입니다. 따라서 `G1`과 `G2`가 부분 그래프 동형이라고 말하는 것은 `G1`의 부분 그래프가 `G2`와 동형이라고 말하는 것입니다.

마지막으로 ‘부분 그래프’라는 용어에는 여러 의미가 있을 수 있습니다. 이 맥락에서 ‘부분 그래프’는 항상 ‘노드 유도 부분 그래프’를 뜻합니다. 간선 유도 부분 그래프 동형 사상은 직접 지원하지 않지만, [`line_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.line.line_graph.html)를 활용하면 확인할 수 있을 것입니다. 유도되지 않은 부분 그래프에는 ‘동형 사상’보다 ‘단사 동형(monomorphism)’이라는 용어를 선호합니다.

`G = (N, E)`를 노드 집합 `N`과 간선 집합 `E`가 있는 그래프라고 합시다.

**`G' = (N', E')`가 부분 그래프이면 다음이 성립합니다.**
  `N'`은 `N`의 부분 집합이고 `E'`은 `E`의 부분 집합입니다.

**`G' = (N', E')`가 노드 유도 부분 그래프이면 다음이 성립합니다.**
  `N'`은 `N`의 부분 집합이고 `E'`은 `E`에서 `N'`의 노드를 연결하는 간선의 부분 집합입니다.

**`G' = (N', E')`가 간선 유도 부분 그래프이면 다음이 성립합니다.**
  `N'`은 `N`에서 `E'`의 간선으로 연결된 노드의 부분 집합이고 `E'`은 `E`의 부분 집합입니다.

**`G' = (N', E')`가 단사 동형이면 다음이 성립합니다.**
  `N'`은 `N`의 부분 집합이고 `E'`은 `E`에서 `N'`의 노드를 연결하는 간선 집합의 부분 집합입니다.

`G'`이 `G`의 노드 유도 부분 그래프이면 항상 `G`의 부분 그래프 단사 동형이지만, 단사 동형은 간선이 더 적을 수 있으므로 그 역이 항상 참인 것은 아닙니다.

## 참고 문헌

**[1] Luigi P. Cordella, Pasquale Foggia, Carlo Sansone, Mario Vento,**
  “A (Sub)Graph Isomorphism Algorithm for Matching Large Graphs”, IEEE Transactions on Pattern Analysis and Machine Intelligence, vol. 26, no. 10, pp. 1367-1372, Oct., 2004. <http://ieeexplore.ieee.org/iel5/34/29305/01323804.pdf>

**[2] L. P. Cordella, P. Foggia, C. Sansone, M. Vento, “An Improved**
  Algorithm for Matching Large Graphs”, 3rd IAPR-TC15 Workshop
  on Graph-based Representations in Pattern Recognition, Cuen,
  pp. 149-159, 2001.
  <https://www.researchgate.net/publication/200034365_An_Improved_Algorithm_for_Matching_Large_Graphs>

## 함께 보기

[`semantic_feasibility`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.semantic_feasibility.html)
[`syntactic_feasibility`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.syntactic_feasibility.html)

## 참고 사항

이 구현은 유향 그래프와 무향 그래프는 물론 다중 그래프도 처리합니다.

일반적으로 부분 그래프 동형 문제는 NP-완전이지만, 그래프 동형 문제는 NP-완전이 아닐 가능성이 높습니다(다만 다항 시간 알고리즘이 존재한다고 알려져 있지는 않습니다).

## 그래프 매처

**class GraphMatcher(*G1*, *G2*, *node_match=None*, *edge_match=None*)**
  무향 그래프를 위한 VF2 동형 검사기입니다.

|  |  |
| --- | --- |
| [`GraphMatcher.__init__`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.__init__.html)(G1, G2[, node_match, ...]) | 그래프 매처를 초기화합니다. |
| [`GraphMatcher.initialize`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.initialize.html)() | 알고리즘의 상태를 다시 초기화합니다. |
| [`GraphMatcher.is_isomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.is_isomorphic.html)() | G1과 G2가 동형 그래프이면 True를 반환합니다. |
| [`GraphMatcher.subgraph_is_isomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.subgraph_is_isomorphic.html)() | `G1`의 부분 그래프가 `G2`와 동형이면 [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")를 반환합니다. |
| [`GraphMatcher.subgraph_is_monomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.subgraph_is_monomorphic.html)() | `G1`의 부분 그래프가 `G2`와 단사 동형이면 [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")를 반환합니다. |
| [`GraphMatcher.isomorphisms_iter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.isomorphisms_iter.html)() | G1과 G2 사이의 동형 사상에 대한 제너레이터입니다. |
| [`GraphMatcher.subgraph_isomorphisms_iter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.subgraph_isomorphisms_iter.html)() | `G1`의 부분 그래프와 `G2` 사이의 동형 사상에 대한 제너레이터입니다. |
| [`GraphMatcher.subgraph_monomorphisms_iter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.subgraph_monomorphisms_iter.html)() | `G1`의 부분 그래프와 `G2` 사이의 단사 동형에 대한 제너레이터입니다. |
| [`GraphMatcher.candidate_pairs_iter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.candidate_pairs_iter.html)() | G1과 G2의 후보 노드 쌍에 대한 이터레이터입니다. |
| [`GraphMatcher.match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.match.html)() | 동형 매핑을 확장합니다. |
| [`GraphMatcher.semantic_feasibility`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.semantic_feasibility.html)(G1_node, ...) | G1_node에서 G2_node로의 매핑이 의미적으로 실현 가능하면 True를 반환합니다. |
| [`GraphMatcher.syntactic_feasibility`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.GraphMatcher.syntactic_feasibility.html)(G1_node, ...) | (G1_node, G2_node)를 추가하는 것이 구문적으로 실현 가능하면 True를 반환합니다. |

## 유향 그래프 매처

**class DiGraphMatcher(*G1*, *G2*, *node_match=None*, *edge_match=None*)**
  유향 그래프를 위한 VF2 동형 검사기입니다.

|  |  |
| --- | --- |
| [`DiGraphMatcher.__init__`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.__init__.html)(G1, G2[, ...]) | 그래프 매처를 초기화합니다. |
| [`DiGraphMatcher.initialize`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.initialize.html)() | 알고리즘의 상태를 다시 초기화합니다. |
| [`DiGraphMatcher.is_isomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.is_isomorphic.html)() | G1과 G2가 동형 그래프이면 True를 반환합니다. |
| [`DiGraphMatcher.subgraph_is_isomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.subgraph_is_isomorphic.html)() | `G1`의 부분 그래프가 `G2`와 동형이면 [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")를 반환합니다. |
| [`DiGraphMatcher.subgraph_is_monomorphic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.subgraph_is_monomorphic.html)() | `G1`의 부분 그래프가 `G2`와 단사 동형이면 [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")를 반환합니다. |
| [`DiGraphMatcher.isomorphisms_iter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.isomorphisms_iter.html)() | G1과 G2 사이의 동형 사상에 대한 제너레이터입니다. |
| [`DiGraphMatcher.subgraph_isomorphisms_iter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.subgraph_isomorphisms_iter.html)() | `G1`의 부분 그래프와 `G2` 사이의 동형 사상에 대한 제너레이터입니다. |
| [`DiGraphMatcher.subgraph_monomorphisms_iter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.subgraph_monomorphisms_iter.html)() | `G1`의 부분 그래프와 `G2` 사이의 단사 동형에 대한 제너레이터입니다. |
| [`DiGraphMatcher.candidate_pairs_iter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.candidate_pairs_iter.html)() | G1과 G2의 후보 노드 쌍에 대한 이터레이터입니다. |
| [`DiGraphMatcher.match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.match.html)() | 동형 매핑을 확장합니다. |
| [`DiGraphMatcher.semantic_feasibility`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.semantic_feasibility.html)(G1_node, ...) | G1_node에서 G2_node로의 매핑이 의미적으로 실현 가능하면 True를 반환합니다. |
| [`DiGraphMatcher.syntactic_feasibility`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.DiGraphMatcher.syntactic_feasibility.html)(...) | (G1_node, G2_node)를 추가하는 것이 구문적으로 실현 가능하면 True를 반환합니다. |

## 다중 그래프 매처

다중 그래프 매처는 각각 [`GraphMatcher`](#networkx.algorithms.isomorphism.GraphMatcher "networkx.algorithms.isomorphism.GraphMatcher")와 [`DiGraphMatcher`](#networkx.algorithms.isomorphism.DiGraphMatcher "networkx.algorithms.isomorphism.DiGraphMatcher")에서 모든 메서드를 상속합니다.

**class MultiGraphMatcher(*G1*, *G2*, *node_match=None*, *edge_match=None*)**
  무향 다중 그래프를 위한 VF2 동형 검사기입니다.

**class MultiDiGraphMatcher(*G1*, *G2*, *node_match=None*, *edge_match=None*)**
  유향 다중 그래프를 위한 VF2 동형 검사기입니다.

## 매칭 도우미

|  |  |
| --- | --- |
| [`categorical_node_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.categorical_node_match.html)(attr, default) | 범주형 노드 속성을 위한 비교 함수를 반환합니다. |
| [`categorical_edge_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.categorical_edge_match.html)(attr, default) | 범주형 간선 속성을 위한 비교 함수를 반환합니다. |
| [`categorical_multiedge_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.categorical_multiedge_match.html)(attr, default) | 범주형 간선 속성을 위한 비교 함수를 반환합니다. |
| [`numerical_node_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.numerical_node_match.html)(attr, default[, rtol, atol]) | 수치 노드 속성을 위한 비교 함수를 반환합니다. |
| [`numerical_edge_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.numerical_edge_match.html)(attr, default[, rtol, atol]) | 수치 간선 속성을 위한 비교 함수를 반환합니다. |
| [`numerical_multiedge_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.numerical_multiedge_match.html)(attr, default[, ...]) | 수치 간선 속성을 위한 비교 함수를 반환합니다. |
| [`generic_node_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.generic_node_match.html)(attr, default, op) | 일반 속성을 위한 비교 함수를 반환합니다. |
| [`generic_edge_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.generic_edge_match.html)(attr, default, op) | 일반 속성을 위한 비교 함수를 반환합니다. |
| [`generic_multiedge_match`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.isomorphism.generic_multiedge_match.html)(attr, default, op) | 일반 속성을 위한 비교 함수를 반환합니다. |
