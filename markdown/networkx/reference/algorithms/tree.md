<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/tree.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 트리

## 판별

### 판별 검사

*포레스트*(forest)는 비순환 무향 그래프이고, *트리*(tree)는 연결된 포레스트입니다. 하위 분야에 따라 이 정의를 유향 그래프로 일반화하는 여러 관례가 있습니다.

한 관례에서는 간선의 방향을 무시한다는 점을 제외하면 포레스트와 트리의 유향 변형을 똑같이 정의합니다. 사실상 각 유향 간선을 단일 무향 간선으로 취급합니다. 그런 다음 추가 제한을 두어 *브랜칭*(branching)과 *아보레센스*(arborescence)를 정의합니다.

다른 관례에서는 포레스트와 트리의 유향 변형이 각각 앞 관례의 브랜칭과 아보레센스에 해당합니다. 그리고 앞 관례의 포레스트와 트리에 해당하는 두 가지 새 용어 *폴리포레스트*(polyforest)와 *폴리트리*(polytree)를 정의합니다.

요약하면 다음과 같습니다:

```python
+-----------------------------+
| Convention A | Convention B |
+=============================+
| forest       | polyforest   |
| tree         | polytree     |
| branching    | forest       |
| arborescence | tree         |
+-----------------------------+
```

각 관례에는 나름의 이유가 있습니다. 첫 번째 관례는 무향 포레스트와 트리가 그렇듯이 유향 포레스트와 트리도 비순환성만 다루고 진입 차수 제약이 없다는 점에서 정의상의 유사성을 강조합니다. 두 번째 관례는 신장 트리의 유향 대응물이 신장 아보레센스라는 의미에서 기능상의 유사성을 강조합니다. 즉, 임의의 신장 트리를 택하고 노드 하나를 루트로 선택합니다. 그런 다음 루트에서 다른 모든 노드로 가는 유향 경로가 있도록 모든 간선에 방향을 할당합니다. 그 결과가 신장 아보레센스입니다.

NetworkX는 관례 “A”를 따릅니다. 명시적으로는 다음과 같습니다.

**무향 포레스트**
  무향 사이클이 없는 무향 그래프입니다.

**무향 트리**
  연결된 무향 포레스트입니다.

**유향 포레스트**
  무향 사이클이 없는 유향 그래프입니다. 이는 (간선 방향을 무시한) 바탕 그래프 구조가 무향 포레스트라는 것과 같습니다. 관례 B에서는 이를 폴리포레스트라고 합니다.

**유향 트리**
  약하게 연결된 유향 포레스트입니다. 이는 (간선 방향을 무시한) 바탕 그래프 구조가 무향 트리라는 것과 같습니다. 관례 B에서는 이를 폴리트리라고 합니다.

**브랜칭**
  각 노드의 부모가 최대 하나인 유향 포레스트입니다. 따라서 최대 진입 차수는 1입니다. 관례 B에서는 이를 포레스트라고 합니다.

**아보레센스**
  각 노드의 부모가 최대 하나인 유향 트리입니다. 따라서 최대 진입 차수는 1입니다. 관례 B에서는 이를 트리라고 합니다.

트리와 아보레센스에는 “신장(spanning)”이라는 수식어를 붙일 수 있습니다. 이는 그래프를 포레스트/브랜칭으로 볼 때, 그래프의 모든 노드를 포함하는 단일 트리/아보레센스로 이루어져 있음을 나타냅니다. 정의상 모든 트리/아보레센스는 그 트리/아보레센스를 정의하는 노드에 대해 신장이므로, “신장”이라는 개념을 도입하는 것이 불필요해 보일 수 있습니다. 하지만 노드는 더 큰 그래프의 노드의 부분 집합을 나타낼 수 있으며, 이런 맥락에서 “신장”이라는 용어가 유용한 개념이 됩니다.

|  |  |
| --- | --- |
| [`is_tree`](generated/networkx.algorithms.tree.recognition.is_tree.md#networkx.algorithms.tree.recognition.is_tree "networkx.algorithms.tree.recognition.is_tree")(G) | `G`가 트리이면 True를 반환합니다. |
| [`is_forest`](generated/networkx.algorithms.tree.recognition.is_forest.md#networkx.algorithms.tree.recognition.is_forest "networkx.algorithms.tree.recognition.is_forest")(G) | `G`가 포레스트이면 True를 반환합니다. |
| [`is_arborescence`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.recognition.is_arborescence.html)(G) | `G`가 아보레센스이면 True를 반환합니다. |
| [`is_branching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.recognition.is_branching.html)(G) | `G`가 브랜칭이면 True를 반환합니다. |

## 브랜칭과 신장 아보레센스

최적 브랜칭과 신장 아보레센스를 찾는 알고리즘입니다.

이 구현은 다음 문헌에 기반합니다.

> J. Edmonds, Optimum branchings, J. Res. Natl. Bur. Standards 71B (1967),
> 233–240. URL: <http://archive.org/details/jresv71Bn4p233>

|  |  |
| --- | --- |
| [`branching_weight`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.branchings.branching_weight.html)(G[, attr, default]) | 브랜칭의 총가중치를 반환합니다. |
| [`greedy_branching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.branchings.greedy_branching.html)(G[, attr, default, kind, seed]) | 탐욕 알고리즘으로 얻은 브랜칭을 반환합니다. |
| [`maximum_branching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.branchings.maximum_branching.html)(G[, attr, default, ...]) | G의 최대 브랜칭을 반환합니다. |
| [`minimum_branching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.branchings.minimum_branching.html)(G[, attr, default, ...]) | G의 최소 브랜칭을 반환합니다. |
| [`maximum_spanning_arborescence`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.branchings.maximum_spanning_arborescence.html)(G[, attr, ...]) | G의 최대 신장 아보레센스를 반환합니다. |
| [`minimum_spanning_arborescence`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.branchings.minimum_spanning_arborescence.html)(G[, attr, ...]) | G의 최소 신장 아보레센스를 반환합니다. |
| [`ArborescenceIterator`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.branchings.ArborescenceIterator.html)(G[, weight, minimum, ...]) | 그래프의 모든 신장 아보레센스를 비용이 증가하거나 감소하는 순서로 순회합니다. |

## 거리 측도

트리의 거리 측도를 계산하는 알고리즘입니다.

|  |  |
| --- | --- |
| [`center`](generated/networkx.algorithms.tree.distance_measures.center.md#networkx.algorithms.tree.distance_measures.center "networkx.algorithms.tree.distance_measures.center")(G) | 무향 트리 그래프의 중심을 반환합니다. |
| [`centroid`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.distance_measures.centroid.html)(G) | 비가중 트리의 무게중심을 반환합니다. |

## 인코딩과 디코딩

트리를 인코딩하고 디코딩하는 함수입니다.

트리는 매우 제한된 형태의 그래프이므로 여러 가지 방법으로 간결하게 표현할 수 있습니다. 이 모듈에는 트리를 중첩 튜플과 Prüfer 수열 형태로 인코딩하고 디코딩하는 함수가 있습니다. 전자는 루트 트리가 필요하지만 후자는 루트가 없는 트리에도 적용할 수 있습니다. 또한 Prüfer 수열에서 레이블이 있는 트리로의 전단사가 존재합니다.

|  |  |
| --- | --- |
| [`from_nested_tuple`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.coding.from_nested_tuple.html)(sequence[, ...]) | 주어진 중첩 튜플에 대응하는 루트 트리를 반환합니다. |
| [`to_nested_tuple`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.coding.to_nested_tuple.html)(T, root[, canonical_form]) | 주어진 트리의 중첩 튜플 표현을 반환합니다. |
| [`from_prufer_sequence`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.coding.from_prufer_sequence.html)(sequence) | 주어진 Prüfer 수열에 대응하는 트리를 반환합니다. |
| [`to_prufer_sequence`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.coding.to_prufer_sequence.html)(T) | 주어진 트리의 Prüfer 수열을 반환합니다. |

## 연산

트리에 대한 연산입니다.

|  |  |
| --- | --- |
| [`join_trees`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.operations.join_trees.html)(rooted_trees, *[, ...]) | `rooted_trees`를 이어 만든 새 루트 트리를 반환합니다. |

## 신장 트리

최소/최대 신장 트리/포레스트를 계산하는 알고리즘입니다.

|  |  |
| --- | --- |
| [`minimum_spanning_tree`](generated/networkx.algorithms.tree.mst.minimum_spanning_tree.md#networkx.algorithms.tree.mst.minimum_spanning_tree "networkx.algorithms.tree.mst.minimum_spanning_tree")(G[, weight, ...]) | 무향 그래프 `G`의 최소 신장 트리 또는 포레스트를 반환합니다. |
| [`maximum_spanning_tree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.mst.maximum_spanning_tree.html)(G[, weight, ...]) | 무향 그래프 `G`의 최대 신장 트리 또는 포레스트를 반환합니다. |
| [`random_spanning_tree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.mst.random_spanning_tree.html)(G[, weight, ...]) | `G`의 간선 가중치를 사용해 무작위 신장 트리를 표집합니다. |
| [`minimum_spanning_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.mst.minimum_spanning_edges.html)(G[, algorithm, ...]) | 무향 가중 그래프의 최소 신장 포레스트에 있는 간선을 생성합니다. |
| [`maximum_spanning_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.mst.maximum_spanning_edges.html)(G[, algorithm, ...]) | 무향 가중 그래프의 최대 신장 포레스트에 있는 간선을 생성합니다. |
| [`SpanningTreeIterator`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.mst.SpanningTreeIterator.html)(G[, weight, minimum, ...]) | 그래프의 모든 신장 트리를 비용이 증가하거나 감소하는 순서로 순회합니다. |
| [`number_of_spanning_trees`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.mst.number_of_spanning_trees.html)(G, *[, root, weight]) | `G`의 신장 트리 수를 반환합니다. |

## 분해

그래프의 접합 트리를 계산하는 함수입니다.

|  |  |
| --- | --- |
| [`junction_tree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.decomposition.junction_tree.html)(G) | 주어진 그래프의 접합 트리를 반환합니다. |

## 예외

트리를 인코딩하고 디코딩하는 함수입니다.

트리는 매우 제한된 형태의 그래프이므로 여러 가지 방법으로 간결하게 표현할 수 있습니다. 이 모듈에는 트리를 중첩 튜플과 Prüfer 수열 형태로 인코딩하고 디코딩하는 함수가 있습니다. 전자는 루트 트리가 필요하지만 후자는 루트가 없는 트리에도 적용할 수 있습니다. 또한 Prüfer 수열에서 레이블이 있는 트리로의 전단사가 존재합니다.

|  |  |
| --- | --- |
| [`NotATree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.coding.NotATree.html) | 함수가 트리(즉, 사이클이 없는 연결된 무향 그래프)를 기대했지만 트리가 아닌 그래프를 입력으로 받았을 때 발생합니다. |
