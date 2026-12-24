<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_maximum_independent_set.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 최대 독립 집합

독립 집합은 그래프에서 집합 안의 어떤 두 정점도 인접하지 않은 정점의 집합입니다. 최대 독립 집합은 주어진 그래프에서 가능한 가장 큰 크기의 독립 집합입니다.

![plot maximum independent set](../../../../networkx/_images/sphx_glr_plot_maximum_independent_set_001.png.webp)

```text
Maximum independent set of G: {8, 1, 10, 3}
```

```Python
import numpy as np
import matplotlib.pyplot as plt
import networkx as nx
from networkx.algorithms import approximation as approx

G = nx.Graph(
    [
        (1, 2),
        (7, 2),
        (3, 9),
        (3, 2),
        (7, 6),
        (5, 2),
        (1, 5),
        (2, 8),
        (10, 2),
        (1, 7),
        (6, 1),
        (6, 9),
        (8, 4),
        (9, 4),
    ]
)

I = approx.maximum_independent_set(G)
print(f"Maximum independent set of G: {I}")

pos = nx.spring_layout(G, iterations=100, seed=42)
nx.draw(
    G,
    pos=pos,
    with_labels=True,
    node_color=["tab:red" if n in I else "tab:blue" for n in G],
)
```
