<!-- 원문: https://networkx.org/documentation/stable/auto_examples/graphviz_drawing/plot_attributes.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 속성

`AGraph`와 서로 변환할 때 노드, 간선, 그래프의 속성이 어떻게 처리되는지 보여 주는 예제입니다.

![plot attributes](../../../../networkx/_images/sphx_glr_plot_attributes_001.png)

```text
edges
[('1', '2', {'color': 'red'}), ('2', '3', {'color': 'red'})]
default graph attributes
{'bb': '0 0 184 192', 'graph': {'bb': '0 0 184 192'}, 'edge': {'color': ''}}
node node attributes
[('1', {}), ('2', {}), ('3', {}), ('4', {})]
```

```Python
import networkx as nx

G = nx.Graph()
G.add_edge(1, 2, color="red")
G.add_edge(2, 3, color="red")
G.add_node(3)
G.add_node(4)

A = nx.nx_agraph.to_agraph(G)  # convert to a graphviz graph
A.draw("attributes.png", prog="neato")  # Draw with pygraphviz

# convert back to networkx Graph with attributes on edges and
# default attributes as dictionary data
X = nx.nx_agraph.from_agraph(A)
print("edges")
print(list(X.edges(data=True)))
print("default graph attributes")
print(X.graph)
print("node node attributes")
print(X.nodes.data(True))
```
