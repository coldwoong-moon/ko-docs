<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/dot.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# DOT

[DOT 그래프 기술 언어](https://graphviz.org/doc/info/lang.html)는 [Graphviz](https://graphviz.org)를 사용한 그래프 시각화에서 가장 흔히 쓰이는 파일 형식을 정의합니다. NetworkX는 [`nx_agraph`](../drawing.md#module-networkx.drawing.nx_agraph "networkx.drawing.nx_agraph")에 구현된, [pygraphviz](https://pygraphviz.github.io/documentation/stable/)를 통한 Graphviz 인터페이스를 제공합니다. `pygraphviz`가 설치되어 있으면 [`nx_agraph`](../drawing.md#module-networkx.drawing.nx_agraph "networkx.drawing.nx_agraph")를 사용해 DOT 형식의 파일을 읽고 쓸 수 있습니다.

NetworkX는 [`nx_pydot`](../drawing.md#module-networkx.drawing.nx_pydot "networkx.drawing.nx_pydot")에 구현된, [pydot](https://github.com/pydot/pydot)을 통한 Graphviz 인터페이스도 제공합니다. `pydot`이 설치되어 있으면 [`nx_pydot`](../drawing.md#module-networkx.drawing.nx_pydot "networkx.drawing.nx_pydot")을 사용해 DOT 형식의 파일을 읽고 쓸 수 있습니다.

## pygraphviz

|  |  |
| --- | --- |
| [`read_dot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_agraph.read_dot.html)(path) | path의 dot 파일에서 NetworkX 그래프를 만들어 반환합니다. |
| [`write_dot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_agraph.write_dot.html)(G, path) | NetworkX 그래프 G를 Graphviz dot 형식으로 path에 씁니다. |

## nx_pydot

|  |  |
| --- | --- |
| [`read_dot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pydot.read_dot.html)(path) | 전달한 경로의 dot 파일에서 NetworkX `MultiGraph` 또는 `MultiDiGraph`를 만들어 반환합니다. |
| [`write_dot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pydot.write_dot.html)(G, path) | NetworkX 그래프 G를 Graphviz dot 형식으로 path에 씁니다. |
