<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_spring_layout.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 스프링 레이아웃

세 가지 스프링 레이아웃 알고리즘을 사용해 그래프를 그립니다.

스프링 레이아웃은 보통 Fruchterman-Reingold 힘 기반 알고리즘으로 생성됩니다. 이 알고리즘은 간선을 노드를 가깝게 붙잡는 스프링으로, 노드를 서로 밀어내는 물체로 다루며 평형에 도달할 때까지 계를 시뮬레이션합니다. 최대 반복 횟수에 도달해도 알고리즘이 끝납니다.

NetworkX는 같은 이론적 토대에 기반한 세 가지 주요 방법을 제공합니다.

- `nx.spring_layout(G, method="force")`

  - `nx.spring_layout`에서 노드가 500개 미만인 그래프의 기본값입니다.
  - Fruchterman-Reingold 힘 기반 알고리즘을 직접 구현한 것입니다.
  - 음의 간선 가중치를 그대로 처리할 수 있습니다.
- `nx.spring_layout(G, method="energy")`

  - `nx.spring_layout`에서 노드가 500개 이상인 그래프의 기본값입니다.
  - 음의 간선 가중치에 절댓값을 취해 에너지 기반 최적화 문제를 풉니다.
  - 발산을 막기 위해 각 연결 요소에 작용하는 중력을 사용합니다.
- `nx.nx_agraph.graphviz_layout(G, prog="sfdp")`

  - GraphViz의 `sfdp`를 사용해 레이아웃을 계산합니다.
  - 더 빠른 힘 기반 그래프 그리기를 위해 다단계 접근 방식을 사용합니다.
  - GraphViz를 별도로 설치해야 합니다. 자세한 내용은 [`networkx.drawing.nx_agraph`](../../reference/drawing.md#module-networkx.drawing.nx_agraph "networkx.drawing.nx_agraph")를 참고하세요.

![grid_2d 0.17s, negative_weight 0.00s, gnp_random 0.04s, 0.69s, 0.02s, 0.07s, 0.53s, 0.00s, 0.17s](../../../../networkx/_images/sphx_glr_plot_spring_layout_001.png.webp)

```Python
import time
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import networkx as nx

negative_weight_graph = nx.complete_graph(4)
negative_weight_graph[0][2]["weight"] = -1

graphs = [
    (nx.grid_2d_graph(15, 15), "grid_2d"),
    (negative_weight_graph, "negative_weight"),
    (nx.gnp_random_graph(100, 0.005, seed=0), "gnp_random"),
]

fig, axes = plt.subplots(3, 3, figsize=(9, 9))
colors = {"force": "tab:blue", "energy": "tab:orange", "sfdp": "tab:green"}

for i, (G, name) in enumerate(graphs):
    results = []

    t0 = time.perf_counter()
    pos = nx.spring_layout(G, method="force", seed=0)
    dt = time.perf_counter() - t0
    results.append(("force", pos, dt))

    t0 = time.perf_counter()
    pos = nx.spring_layout(G, method="energy", seed=0)
    dt = time.perf_counter() - t0
    results.append(("energy", pos, dt))

    t0 = time.perf_counter()
    pos = nx.nx_agraph.graphviz_layout(G, prog="sfdp")
    dt = time.perf_counter() - t0
    results.append(("sfdp", pos, dt))

    for j, (mname, pos, dt) in enumerate(results):
        nx.draw(G, pos=pos, ax=axes[j, i], node_color=colors[mname], node_size=20)
        title = (f"{name}\n" if j == 0 else "") + f"{dt:.2f}s"
        axes[j, i].set_title(title, fontsize=20)

handles = [mpatches.Patch(color=color, label=key) for key, color in colors.items()]
fig.legend(handles=handles, loc="upper center", ncol=3, fontsize=25)

plt.tight_layout(rect=(0, 0, 1, 0.9))
plt.show()
```
