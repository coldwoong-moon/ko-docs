<!-- 원문: https://networkx.org/documentation/stable/auto_examples/graphviz_drawing/plot_conversion.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 변환

`pygraphviz.AGraph` 클래스에 대한 인터페이스를 사용해 graphviz와 서로 변환하는 방법을 보여 주는 예제입니다.

![plot conversion](../../../../networkx/_images/sphx_glr_plot_conversion_001.png.webp)

```Python
import networkx as nx

G = nx.complete_graph(5)
A = nx.nx_agraph.to_agraph(G)  # convert to a graphviz graph
X1 = nx.nx_agraph.from_agraph(A)  # convert back to networkx (but as Graph)
X2 = nx.Graph(A)  # fancy way to do conversion
G1 = nx.Graph(X1)  # now make it a Graph

A.write("k5.dot")  # write to dot file
X3 = nx.nx_agraph.read_dot("k5.dot")  # read from dotfile

# You can also create .png directly with the AGraph.draw method
A.draw("k5.png", prog="neato")
```
