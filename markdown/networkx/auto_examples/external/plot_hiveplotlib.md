<!-- 원문: https://networkx.org/documentation/stable/auto_examples/external/plot_hiveplotlib.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Hiveplotlib

[Hiveplotlib](https://hiveplotlib.readthedocs.io/)은 하이브 플롯을 위한 네트워크 시각화 라이브러리입니다. 하이브 플롯은 노드를 소수의 방사형 축으로 나누고 각 축을 따라 정렬 변수에 따라 배치하는 레이아웃입니다. 위치가 레이아웃 알고리즘이 아니라 데이터에 의해 결정되므로, 하이브 플롯은 재현할 수 있으며 그래프의 구조적 특성을 바로 읽을 수 있게 합니다.

아래에서는 Zachary의 가라테 클럽을 일반적인 레이아웃과 하이브 플롯으로 모두 시각화합니다.

```Python
import matplotlib.pyplot as plt
import networkx as nx
from hiveplotlib import HivePlot

# sphinx_gallery_thumbnail_number = 2

G = nx.karate_club_graph()
```

## 일반적인 보기: 원형 레이아웃

Zachary의 가라테 클럽은 보통 원형 레이아웃으로 그립니다. 이 보기는 모든 연결을 보여 주지만, 그 결과로 나타나는 간선의 배열에서 두 파벌 사이의 관계를 읽어 내기는 어렵습니다.

```Python
# color nodes by faction
faction_color = [
    "royalblue" if data["club"] == "Mr. Hi" else "darkorange"
    for _, data in G.nodes(data=True)
]

fig, ax = plt.subplots(figsize=(8, 8))
nx.draw_circular(
    G, with_labels=True, node_color=faction_color, font_color="white", ax=ax
)
plt.show()
```

![plot hiveplotlib](../../../../networkx/_images/sphx_glr_plot_hiveplotlib_001.png.webp)

## 하이브 플롯 보기

NetworkX 그래프를 `HivePlot` 클래스에 직접 전달하고, `club` 소속에 따라 노드를 축으로 나누며, 각 축을 노드의 `degree`에 따라 정렬합니다(생성할 때 계산할 지표로 `degree`를 요청합니다).

축을 반복해서 사용하면 파벌 내부의 간선을 볼 수 있고, 색을 입히면 파벌 내부의 연결(파랑/주황)과 파벌 사이의 연결(회색)이 구별됩니다.

```Python
hp = HivePlot(
    graph=G,
    partition_variable="club",
    sorting_variables="degree",
    node_graph_metrics="degree",
    repeat_axes=True,
    non_repeat_edge_kwargs={"color": "darkgray"},
)
hp.update_edges("Mr. Hi", "Mr. Hi", color="royalblue")
hp.update_edges("Officer", "Officer", color="darkorange")

# only two partition groups, so drop one of the two redundant sets of
# between-faction edges
hp.reset_edges(axis_id_1="Mr. Hi_repeat", axis_id_2="Officer")

fig, ax = hp.plot()
plt.show()
```

![plot hiveplotlib](../../../../networkx/_images/sphx_glr_plot_hiveplotlib_002.png.webp)
