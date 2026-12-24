<!-- 원문: https://networkx.org/documentation/stable/auto_examples/graphviz_drawing/plot_grid.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 2차원 격자

[`write_dot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_agraph.write_dot.html)을 Graphviz 명령줄 인터페이스와 함께 사용해 시각화를 만드는 방법을 보여 줍니다.

```Python
import matplotlib.pyplot as plt
import networkx as nx
```

graphviz로 추가 처리하기 위해 networkx 그래프에서 dot 파일을 씁니다.

```Python
G = nx.grid_2d_graph(5, 5)  # 5x5 grid
# This example needs Graphviz and PyGraphviz
nx.nx_agraph.write_dot(G, "grid.dot")
# Having created the dot file, graphviz can be invoked via the command line
# to generate an image on disk, e.g.
print("Now run: neato -Tps grid.dot >grid.ps")

# Alternatively, the and image can be created directly via AGraph.draw
A = nx.nx_agraph.to_agraph(G)
A.draw("5x5.png", prog="neato")
```

![plot grid](../../../../networkx/_images/sphx_glr_plot_grid_001.png.webp)

```text
Now run: neato -Tps grid.dot >grid.ps
```
