<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/coloring.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 채색

|  |  |
| --- | --- |
| [`greedy_color`](generated/networkx.algorithms.coloring.greedy_color.md#networkx.algorithms.coloring.greedy_color "networkx.algorithms.coloring.greedy_color")(G[, strategy, interchange]) | 여러 탐욕적 그래프 채색 전략을 사용해 그래프를 채색합니다. |
| [`equitable_color`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.equitable_color.html)(G, num_colors) | `G`의 노드에 대한 균등 채색을 제공합니다. |

[`greedy_color()`](generated/networkx.algorithms.coloring.greedy_color.md#networkx.algorithms.coloring.greedy_color "networkx.algorithms.coloring.greedy_color")와 함께 사용할 수 있는 몇 가지 노드 정렬 전략이 제공됩니다.

|  |  |
| --- | --- |
| [`strategy_connected_sequential`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.strategy_connected_sequential.html)(G, colors[, ...]) | 너비 우선 또는 깊이 우선 순회로 주어지는 순서로 `G`의 노드에 대한 이터러블을 반환합니다. |
| [`strategy_connected_sequential_dfs`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.strategy_connected_sequential_dfs.html)(G, colors) | 깊이 우선 순회로 주어지는 순서로 `G`의 노드에 대한 이터러블을 반환합니다. |
| [`strategy_connected_sequential_bfs`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.strategy_connected_sequential_bfs.html)(G, colors) | 너비 우선 순회로 주어지는 순서로 `G`의 노드에 대한 이터러블을 반환합니다. |
| [`strategy_independent_set`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.strategy_independent_set.html)(G, colors) | 탐욕적 독립 집합 제거 전략을 사용해 색을 결정합니다. |
| [`strategy_largest_first`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.strategy_largest_first.html)(G, colors) | `G`의 노드를 차수가 감소하는 순서로 담은 리스트를 반환합니다. |
| [`strategy_random_sequential`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.strategy_random_sequential.html)(G, colors[, seed]) | `G` 노드의 무작위 순열을 리스트로 반환합니다. |
| [`strategy_saturation_largest_first`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.strategy_saturation_largest_first.html)(G, colors) | `G`의 모든 노드를 "포화 순서"("DSATUR"라고도 함)로 순회합니다. |
| [`strategy_smallest_last`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.strategy_smallest_last.html)(G, colors) | `G`의 노드를 "가장 작은" 것이 마지막에 오도록 담은 데크를 반환합니다. |
