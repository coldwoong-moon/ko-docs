<!-- 원문: https://networkx.org/documentation/stable/auto_examples/graph/plot_erdos_renyi.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Erdos Renyi

노드 n개와 간선 m개가 있는 G{n,m} 무작위 그래프를 만들고 몇 가지 특성을 출력합니다.

이 그래프는 때때로 Erdős-Rényi 그래프라고 부르지만, 역시 때때로 Erdős-Rényi 그래프라고 부르는 G{n,p} 또는 binomial_graph와는 다릅니다.

![plot erdos renyi](../../../../networkx/_images/sphx_glr_plot_erdos_renyi_001.png.webp)

```text
node degree clustering
0 4 0.3333333333333333
1 5 0.3
2 4 0.16666666666666666
3 4 0.5
4 4 0.16666666666666666
5 2 0
6 2 0
7 5 0.3
8 5 0.2
9 5 0.3

the adjacency list
0 8 2 9 1
1 2 4 9 3
2 7 6
3 9 8 7
4 7 6 8
5 8 9
6
7 9 8
8
9
```

```Python
import matplotlib.pyplot as plt
import networkx as nx

n = 10  # 10 nodes
m = 20  # 20 edges
seed = 20160  # seed random number generators for reproducibility

# Use seed for reproducibility
G = nx.gnm_random_graph(n, m, seed=seed)

# some properties
print("node degree clustering")
for v in nx.nodes(G):
    print(f"{v} {nx.degree(G, v)} {nx.clustering(G, v)}")

print()
print("the adjacency list")
for line in nx.generate_adjlist(G):
    print(line)

pos = nx.spring_layout(G, seed=seed)  # Seed for reproducible layout
nx.draw(G, pos=pos)
plt.show()
```
