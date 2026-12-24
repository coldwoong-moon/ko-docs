<!-- 원문: https://networkx.org/documentation/stable/auto_examples/basic/plot_properties.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 특성

막대 사탕 그래프의 몇 가지 네트워크 특성을 계산합니다.

```Python
from collections import Counter
import itertools
import matplotlib.pyplot as plt
import networkx as nx
from pprint import pprint

G = nx.lollipop_graph(4, 6)
```

기본 특성의 간단한 요약은 `nx.describe`로 볼 수 있습니다.

```Python
nx.describe(G)
print(f"density: {nx.density(G)}")

print("\nShortest path length between all node pairs:")
print("  {source node: {target node: path length}")
path_lengths = dict(nx.all_pairs_shortest_path_length(G))
pprint(path_lengths)

print(f"\naverage shortest path length {nx.average_shortest_path_length(G)}")
```

```text
Number of nodes                : 10
Number of edges                : 12
Directed                       : False
Multigraph                     : False
Tree                           : False
Bipartite                      : False
Average degree (min, max)      : 2.40 (1, 4)
Number of connected components : 1
Density                        : 0.26666666666666666
density: 0.26666666666666666

Shortest path length between all node pairs:
  {source node: {target node: path length}
{0: {0: 0, 1: 1, 2: 1, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6, 9: 7},
 1: {0: 1, 1: 0, 2: 1, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6, 9: 7},
 2: {0: 1, 1: 1, 2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6, 9: 7},
 3: {0: 1, 1: 1, 2: 1, 3: 0, 4: 1, 5: 2, 6: 3, 7: 4, 8: 5, 9: 6},
 4: {0: 2, 1: 2, 2: 2, 3: 1, 4: 0, 5: 1, 6: 2, 7: 3, 8: 4, 9: 5},
 5: {0: 3, 1: 3, 2: 3, 3: 2, 4: 1, 5: 0, 6: 1, 7: 2, 8: 3, 9: 4},
 6: {0: 4, 1: 4, 2: 4, 3: 3, 4: 2, 5: 1, 6: 0, 7: 1, 8: 2, 9: 3},
 7: {0: 5, 1: 5, 2: 5, 3: 4, 4: 3, 5: 2, 6: 1, 7: 0, 8: 1, 9: 2},
 8: {0: 6, 1: 6, 2: 6, 3: 5, 4: 4, 5: 3, 6: 2, 7: 1, 8: 0, 9: 1},
 9: {0: 7, 1: 7, 2: 7, 3: 6, 4: 5, 5: 4, 6: 3, 7: 2, 8: 1, 9: 0}}

average shortest path length 3.1777777777777776
```

경로 길이의 히스토그램입니다. 각 경로를 src -> tgt와 tgt -> src로 두 번 센다는 점에 유의하세요.

```Python
print("\nDistribution of shortest path lengths")
path_length_distribution = Counter(
    itertools.chain.from_iterable(t.values() for t in path_lengths.values())
)
pprint({pl: num // 2 for pl, num in path_length_distribution.items()})
```

```text
Distribution of shortest path lengths
{0: 5, 1: 12, 2: 8, 3: 7, 4: 6, 5: 5, 6: 4, 7: 3}
```

기본 거리 측도입니다. 경우에 따라 미리 계산한 이심률 값을 전달해 이후의 계산 속도를 높일 수 있습니다. 계산한 값을 재사용하면 큰 그래프에서 계산 시간이 크게 개선될 수 있습니다.

```Python
eccentricity = nx.eccentricity(G)
print(f"\neccentricity: {eccentricity}")
print(f"radius: {nx.radius(G, e=eccentricity)}")
print(f"diameter: {nx.diameter(G, e=eccentricity)}")
print(f"center: {nx.center(G, e=eccentricity)}")
print(f"periphery: {nx.periphery(G, e=eccentricity)}")

pos = nx.spring_layout(G, seed=3068)  # Seed layout for reproducibility
nx.draw(G, pos=pos, with_labels=True)
plt.show()
```

![plot properties](../../../../networkx/_images/sphx_glr_plot_properties_001.png.webp)

```text
eccentricity: {0: 7, 1: 7, 2: 7, 3: 6, 4: 5, 5: 4, 6: 4, 7: 5, 8: 6, 9: 7}
radius: 4
diameter: 7
center: [5, 6]
periphery: [0, 1, 2, 9]
```
