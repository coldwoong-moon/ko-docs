<!-- 원문: https://networkx.org/documentation/stable/auto_examples/graph/plot_dag_layout.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# DAG - 위상 레이아웃

이 예제는 [`topological_generations`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.topological_generations.html) 생성기와 [`multipartite_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.multipartite_layout.html)을 결합해 DAG를 위상 정렬된 순서로 시각화하는 방법을 보여 줍니다.

![DAG layout in topological order](../../../../networkx/_images/sphx_glr_plot_dag_layout_001.png.webp)

```Python
import networkx as nx
import matplotlib.pyplot as plt

G = nx.DiGraph(
    [
        ("f", "a"),
        ("a", "b"),
        ("a", "e"),
        ("b", "c"),
        ("b", "d"),
        ("d", "e"),
        ("f", "c"),
        ("f", "g"),
        ("h", "f"),
    ]
)

# Layout the nodes according to their topological generation
layers = dict(enumerate(nx.topological_generations(G)))
pos = nx.multipartite_layout(G, subset_key=layers)

fig, ax = plt.subplots()
nx.draw(G, pos=pos, ax=ax, with_labels=True)
ax.set_title("DAG layout in topological order")
fig.tight_layout()
plt.show()
```
