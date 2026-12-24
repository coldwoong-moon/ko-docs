<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/bipartite.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 이분 그래프

이 모듈은 이분 그래프(bipartite graph)를 위한 함수와 연산을 제공합니다. 이분 그래프 `B = (U, V, E)`에는 두 노드 집합 `U,V`가 있고, `E`의 간선은 서로 다른 집합의 노드만 연결합니다. 문헌에서는 공간에 비유해 두 노드 집합을 위쪽 노드와 아래쪽 노드라고 부르는 경우가 많습니다.

이분 그래프 알고리즘은 최상위 networkx 네임스페이스로 임포트되지 않으므로, 가장 쉬운 사용 방법은 다음과 같습니다.

```python
>>> from networkx.algorithms import bipartite
```

NetworkX에는 이분 그래프 전용 클래스가 없지만, Graph() 클래스나 DiGraph() 클래스로 이분 그래프를 나타낼 수 있습니다. 다만 각 노드가 어느 집합에 속하는지 직접 추적하고, 같은 집합의 노드 사이에 간선이 없도록 해야 합니다. NetworkX에서는 관례적으로 값이 0 또는 1인 `bipartite`라는 노드 속성을 사용해 각 노드가 속하는 집합을 식별합니다. 이 관례는 이분 그래프 함수의 소스 코드에서 강제되지 않으며 권장 사항일 뿐입니다.

예를 들면 다음과 같습니다.

```python
>>> B = nx.Graph()
>>> # Add nodes with the node attribute "bipartite"
>>> B.add_nodes_from([1, 2, 3, 4], bipartite=0)
>>> B.add_nodes_from(["a", "b", "c"], bipartite=1)
>>> # Add edges only between nodes of opposite node sets
>>> B.add_edges_from([(1, "a"), (1, "b"), (2, "b"), (2, "c"), (3, "c"), (4, "a")])
```

NetworkX의 bipartite 모듈에 있는 많은 알고리즘은 이분 그래프 `B` 외에 한 집합에 속하는 모든 노드가 담긴 컨테이너를 인수로 요구합니다. bipartite 패키지의 함수는 노드 집합이 실제로 올바른지, 입력 그래프가 실제로 이분 그래프인지 확인하지 않습니다. `B`가 연결되어 있으면 2-채색 알고리즘을 사용해 두 노드 집합을 찾을 수 있습니다.

```python
>>> nx.is_connected(B)
True
>>> bottom_nodes, top_nodes = bipartite.sets(B)
```

하지만 입력 그래프가 연결되어 있지 않으면 가능한 채색이 둘 이상입니다. 이것이 대부분의 이분 그래프 함수에서 한쪽 노드 집합의 모든 노드가 담긴 컨테이너를 인수로 전달하도록 요구하는 이유입니다. 모호할 때는 추측하려는 유혹을 뿌리치고, [`bipartite.sets`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.basic.sets.html)의 입력 그래프가 연결되어 있지 않으면 [`AmbiguousSolution`](../exceptions.md#networkx.AmbiguousSolution "networkx.AmbiguousSolution") 예외를 발생시킵니다.

`bipartite` 노드 속성을 사용하면 두 노드 집합을 쉽게 얻을 수 있습니다.

```python
>>> top_nodes = {n for n, d in B.nodes(data=True) if d["bipartite"] == 0}
>>> bottom_nodes = set(B) - top_nodes
```

따라서 한 노드 집합에 속하는 모든 노드가 담긴 컨테이너를 인수로 요구하는 이분 그래프 알고리즘을 쉽게 사용할 수 있습니다.

```python
>>> print(round(bipartite.density(B, bottom_nodes), 2))
0.5
>>> G = bipartite.projected_graph(B, top_nodes)
```

NetworkX의 모든 이분 그래프 생성기는 `bipartite` 노드 속성이 있는 이분 그래프를 만듭니다. 따라서 같은 방식을 사용할 수 있습니다.

```python
>>> RB = bipartite.random_graph(5, 7, 0.2)
>>> RB_top = {n for n, d in RB.nodes(data=True) if d["bipartite"] == 0}
>>> RB_bottom = set(RB) - RB_top
>>> list(RB_top)
[0, 1, 2, 3, 4]
>>> list(RB_bottom)
[5, 6, 7, 8, 9, 10, 11]
```

다른 이분 그래프 생성기는 [`생성기`](#module-networkx.algorithms.bipartite.generators "networkx.algorithms.bipartite.generators")를 참고하세요.

## 기본 함수

|  |  |
| --- | --- |
| [`is_bipartite`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.basic.is_bipartite.html)(G) | 그래프 G가 이분 그래프이면 True, 아니면 False를 반환합니다. |
| [`is_bipartite_node_set`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.basic.is_bipartite_node_set.html)(G, nodes) | nodes와 G/nodes가 G의 이분할이면 True를 반환합니다. |
| [`sets`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.basic.sets.html)(G[, top_nodes]) | 그래프 G의 이분 노드 집합을 반환합니다. |
| [`color`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.basic.color.html)(G) | 그래프의 2-채색을 반환합니다. |
| [`density`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.basic.density.html)(B, nodes) | 이분 그래프 B의 밀도를 반환합니다. |
| [`degrees`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.basic.degrees.html)(B, nodes[, weight]) | 이분 그래프 B의 두 노드 집합의 차수를 반환합니다. |

## 간선 리스트

NetworkX 그래프를 이분 그래프 간선 리스트로 읽고 씁니다.

### 형식

이 함수로 세 가지 형식의 간선 리스트를 읽거나 쓸 수 있습니다.

데이터가 없는 노드 쌍:

```python
1 2
```

데이터로 쓰인 Python 딕셔너리:

```python
1 2 {'weight':7, 'color':'green'}
```

임의의 데이터:

```python
1 2 7 green
```

각 간선 (u, v)에서 노드 u는 파트 0에, 노드 v는 파트 1에 할당됩니다.

|  |  |
| --- | --- |
| [`generate_edgelist`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.edgelist.generate_edgelist.html)(G[, delimiter, data]) | 이분 그래프 G를 간선 리스트 형식으로 한 줄씩 생성합니다. |
| [`write_edgelist`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.edgelist.write_edgelist.html)(G, path[, comments, ...]) | 이분 그래프를 간선의 리스트로 씁니다. |
| [`parse_edgelist`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.edgelist.parse_edgelist.html)(lines[, comments, delimiter, ...]) | 이분 그래프의 간선 리스트 표현의 줄을 파싱합니다. |
| [`read_edgelist`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.edgelist.read_edgelist.html)(path[, comments, delimiter, ...]) | 간선의 리스트에서 이분 그래프를 읽습니다. |

## 매칭

이분 그래프에서 최대 크기 매칭과 최소 가중 완전 매칭을 계산하는 함수를 제공합니다.

최대 매칭 알고리즘의 구체적인 구현에 신경 쓰지 않는다면 [`maximum_matching()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matching.maximum_matching.html)을 그대로 사용하세요. 신경 쓴다면 이름이 있는 최대 매칭 알고리즘 중 하나를 직접 임포트할 수 있습니다.

예를 들어 왼쪽에 정점이 두 개, 오른쪽에 정점이 세 개 있는 완전 이분 그래프에서 최대 매칭을 찾으려면 다음과 같이 합니다.

```python
>>> G = nx.complete_bipartite_graph(2, 3)
>>> left, right = nx.bipartite.sets(G)
>>> list(left)
[0, 1]
>>> list(right)
[2, 3, 4]
>>> nx.bipartite.maximum_matching(G)
{0: 2, 1: 3, 2: 0, 3: 1}
```

[`maximum_matching()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matching.maximum_matching.html)이 반환하는 딕셔너리에는 왼쪽 정점 집합과 오른쪽 정점 집합 모두의 정점에 대한 매핑이 포함됩니다.

마찬가지로 [`minimum_weight_full_matching()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matching.minimum_weight_full_matching.html)은 완전 가중 이분 그래프에 대해, 크기가 두 파티션 중 작은 쪽의 크기와 같고 매칭에 포함된 간선의 가중치 합이 최소인 매칭을 만듭니다.

|  |  |
| --- | --- |
| [`eppstein_matching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matching.eppstein_matching.html)(G[, top_nodes]) | 이분 그래프 `G`의 최대 크기 매칭을 반환합니다. |
| [`hopcroft_karp_matching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matching.hopcroft_karp_matching.html)(G[, top_nodes]) | 이분 그래프 `G`의 최대 크기 매칭을 반환합니다. |
| [`to_vertex_cover`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matching.to_vertex_cover.html)(G, matching[, top_nodes]) | 이분 그래프 `G`의 주어진 최대 매칭에 대응하는 최소 정점 덮개를 반환합니다. |
| [`maximum_matching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matching.maximum_matching.html)(G[, top_nodes]) | 주어진 이분 그래프의 최대 크기 매칭을 반환합니다. |
| [`minimum_weight_full_matching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matching.minimum_weight_full_matching.html)(G[, top_nodes, ...]) | 이분 그래프 `G`의 최소 가중 완전 매칭을 반환합니다. |

## 행렬

|  |  |
| --- | --- |
| [`biadjacency_matrix`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matrix.biadjacency_matrix.html)(G, row_order[, ...]) | 이분 그래프 G의 이분 인접 행렬을 반환합니다. |
| [`from_biadjacency_matrix`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matrix.from_biadjacency_matrix.html)(A[, create_using, ...]) | SciPy 희소 배열로 주어진 이분 인접 행렬에서 새 이분 그래프를 만듭니다. |

## 투영

이분 그래프의 한 모드(단일 부분) 투영입니다.

|  |  |
| --- | --- |
| [`projected_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.projection.projected_graph.html)(B, nodes[, multigraph]) | B를 노드 집합 중 하나로 투영한 결과를 반환합니다. |
| [`weighted_projected_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.projection.weighted_projected_graph.html)(B, nodes[, ratio]) | B를 노드 집합 중 하나로 가중 투영한 결과를 반환합니다. |
| [`collaboration_weighted_projected_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.projection.collaboration_weighted_projected_graph.html)(B, nodes) | B를 노드 집합 중 하나로 투영하는 Newman의 가중 투영입니다. |
| [`overlap_weighted_projected_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.projection.overlap_weighted_projected_graph.html)(B, nodes[, ...]) | B를 노드 집합 중 하나로 투영하는 겹침 가중 투영입니다. |
| [`generic_weighted_projected_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.projection.generic_weighted_projected_graph.html)(B, nodes[, ...]) | 사용자가 지정한 가중치 함수를 사용한 B의 가중 투영입니다. |

## 스펙트럼

스펙트럼 이분성 측도입니다.

|  |  |
| --- | --- |
| [`spectral_bipartivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.spectral.spectral_bipartivity.html)(G[, nodes, weight]) | 스펙트럼 이분성을 반환합니다. |

## 군집화

쌍의 군집화를 계산하는 함수입니다.

|  |  |
| --- | --- |
| [`clustering`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.cluster.clustering.html)(G[, nodes, mode]) | 노드의 이분 군집 계수를 계산합니다. |
| [`average_clustering`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.cluster.average_clustering.html)(G[, nodes, mode]) | 평균 이분 군집 계수를 계산합니다. |
| [`butterflies`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.cluster.butterflies.html)(G[, nodes]) | 이분 그래프에서 각 노드의 나비(butterfly) 수를 셉니다. |
| [`latapy_clustering`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.cluster.latapy_clustering.html)(G[, nodes, mode]) | 노드의 이분 군집 계수를 계산합니다. |
| [`robins_alexander_clustering`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.cluster.robins_alexander_clustering.html)(G) | G의 이분 군집화를 계산합니다. |

## 중복성

이분 그래프의 노드 중복성입니다.

|  |  |
| --- | --- |
| [`node_redundancy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.redundancy.node_redundancy.html)(G[, nodes]) | 이분 그래프 `G`에 있는 노드의 노드 중복성 계수를 계산합니다. |

## 중심성

|  |  |
| --- | --- |
| [`closeness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.centrality.closeness_centrality.html)(G, nodes[, normalized]) | 이분 네트워크에 있는 노드의 근접 중심성을 계산합니다. |
| [`degree_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.centrality.degree_centrality.html)(G, nodes) | 이분 네트워크에 있는 노드의 차수 중심성을 계산합니다. |
| [`betweenness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.centrality.betweenness_centrality.html)(G, nodes) | 이분 네트워크에 있는 노드의 매개 중심성을 계산합니다. |

## 생성기

이분 그래프를 위한 생성기와 함수입니다.

|  |  |
| --- | --- |
| [`complete_bipartite_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.generators.complete_bipartite_graph.html)(n1, n2[, create_using]) | 완전 이분 그래프 `K_{n_1,n_2}`를 반환합니다. |
| [`configuration_model`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.generators.configuration_model.html)(aseq, bseq[, ...]) | 주어진 두 차수열에서 만든 무작위 이분 그래프를 반환합니다. |
| [`havel_hakimi_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.generators.havel_hakimi_graph.html)(aseq, bseq[, create_using]) | 주어진 두 차수열에서 Havel-Hakimi 방식의 구성으로 만든 이분 그래프를 반환합니다. |
| [`reverse_havel_hakimi_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.generators.reverse_havel_hakimi_graph.html)(aseq, bseq[, ...]) | 주어진 두 차수열에서 Havel-Hakimi 방식의 구성으로 만든 이분 그래프를 반환합니다. |
| [`alternating_havel_hakimi_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.generators.alternating_havel_hakimi_graph.html)(aseq, bseq[, ...]) | 주어진 두 차수열에서 교대 Havel-Hakimi 방식의 구성으로 만든 이분 그래프를 반환합니다. |
| [`preferential_attachment_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.generators.preferential_attachment_graph.html)(aseq, p[, ...]) | 주어진 단일 차수열에서 선호적 연결 모델로 이분 그래프를 만듭니다. |
| [`random_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.generators.random_graph.html)(n, m, p[, seed, directed]) | 이분 무작위 그래프를 반환합니다. |
| [`gnmk_random_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.generators.gnmk_random_graph.html)(n, m, k[, seed, directed]) | 무작위 이분 그래프 G_{n,m,k}를 반환합니다. |

## 덮개

그래프 덮개와 관련된 함수입니다.

|  |  |
| --- | --- |
| [`min_edge_cover`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.covering.min_edge_cover.html)(G[, matching_algorithm]) | 그래프의 최소 간선 덮개를 이루는 간선의 집합을 반환합니다. |

## 확장 가능성

무향이고 단순하고 연결되어 있으며 완벽 매칭을 하나 이상 포함하는 이분 그래프의 확장 가능성을 계산하는 함수를 제공합니다.

|  |  |
| --- | --- |
| [`maximal_extendability`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.extendability.maximal_extendability.html)(G) | 그래프의 확장 가능성을 계산합니다. |

## 링크 분석

|  |  |
| --- | --- |
| [`birank`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.link_analysis.birank.html)(G, nodes, *[, alpha, beta, ...]) | 이분 네트워크에 있는 노드의 BiRank 점수를 계산합니다. |

## 커뮤니티

이분 그래프를 위한 커뮤니티 탐지 함수와 품질 함수입니다.

|  |  |
| --- | --- |
| [`modularity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.community.modularity.html)(G, communities, nodes, *[, ...]) | 주어진 분할의 Barber 이분 모듈성을 반환합니다. |
