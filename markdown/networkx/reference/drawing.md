<!-- 원문: https://networkx.org/documentation/stable/reference/drawing.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 그리기

NetworkX는 그래프를 시각화하는 기본 기능을 제공하지만, 주된 목표는 그래프 시각화가 아니라 그래프 분석입니다. 향후 그래프 시각화 기능은 NetworkX에서 제거되거나 추가 패키지로만 제공될 수 있습니다.

제대로 된 그래프 시각화는 어려운 일이므로, 그 작업을 전담하는 도구로 그래프를 시각화하기를 적극 권장합니다. 전용이면서 완전한 기능을 갖춘 그래프 시각화 도구의 대표적인 예로는 [Cytoscape](http://www.cytoscape.org/), [Gephi](https://gephi.org/), [Graphviz](http://www.graphviz.org/), [Hiveplotlib](https://hiveplotlib.readthedocs.io/), [iplotx](https://iplotx.readthedocs.io/), 그리고 [LaTeX](http://www.latex-project.org/) 조판을 위한 [PGF/TikZ](https://github.com/pgf-tikz/pgf/)가 있습니다. 이런 도구를 사용하려면 NetworkX 그래프를 해당 도구가 읽을 수 있는 형식으로 내보내야 합니다. 예를 들어 Cytoscape는 GraphML 형식을 읽을 수 있으므로 `networkx.write_graphml(G, path)`가 적절한 선택일 수 있습니다.

팁

`iplotx`와 `hiveplotlib`는 파일로 내보내지 않아도 NetworkX의 기본 자료 구조를 받습니다. 각각의 예제는 아래에 있습니다.

**여기서 제공하는 기능에 대한 자세한 정보는 다음에서 확인할 수 있습니다.**
  - matplotlib: <http://matplotlib.org/>
  - pygraphviz: <http://pygraphviz.github.io/>
  - iplotx: <https://iplotx.readthedocs.io/>
  - hiveplotlib: <https://hiveplotlib.readthedocs.io/>

## Matplotlib

matplotlib로 네트워크를 그립니다.

### 예제

```python
>>> G = nx.complete_graph(5)
>>> nx.draw(G)
```

### 함께 보기

> - [matplotlib](https://matplotlib.org/stable/)
> - [`matplotlib.pyplot.scatter()`](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.scatter.html)
> - [`matplotlib.patches.FancyArrowPatch`](https://matplotlib.org/stable/api/_as_gen/matplotlib.patches.FancyArrowPatch.html)

|  |  |
| --- | --- |
| [`display`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.display.html)(G[, canvas]) | 그래프 G를 그립니다. |
| [`apply_matplotlib_colors`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.apply_matplotlib_colors.html)(G, src_attr, ...[, ...]) | matplotlib 컬러맵의 색을 그래프에 적용합니다. |
| [`draw`](generated/networkx.drawing.nx_pylab.draw.md#networkx.drawing.nx_pylab.draw "networkx.drawing.nx_pylab.draw")(G[, pos, ax]) | Matplotlib로 그래프 G를 그립니다. |
| [`draw_networkx`](generated/networkx.drawing.nx_pylab.draw_networkx.md#networkx.drawing.nx_pylab.draw_networkx "networkx.drawing.nx_pylab.draw_networkx")(G[, pos, arrows, with_labels]) | Matplotlib를 사용해 그래프 G를 그립니다. |
| [`draw_networkx_nodes`](generated/networkx.drawing.nx_pylab.draw_networkx_nodes.md#networkx.drawing.nx_pylab.draw_networkx_nodes "networkx.drawing.nx_pylab.draw_networkx_nodes")(G, pos[, nodelist, ...]) | 그래프 G의 노드를 그립니다. |
| [`draw_networkx_edges`](generated/networkx.drawing.nx_pylab.draw_networkx_edges.md#networkx.drawing.nx_pylab.draw_networkx_edges "networkx.drawing.nx_pylab.draw_networkx_edges")(G, pos[, edgelist, ...]) | 그래프 G의 간선을 그립니다. |
| [`draw_networkx_labels`](generated/networkx.drawing.nx_pylab.draw_networkx_labels.md#networkx.drawing.nx_pylab.draw_networkx_labels "networkx.drawing.nx_pylab.draw_networkx_labels")(G, pos[, labels, ...]) | 그래프 G에 노드 레이블을 그립니다. |
| [`draw_networkx_edge_labels`](generated/networkx.drawing.nx_pylab.draw_networkx_edge_labels.md#networkx.drawing.nx_pylab.draw_networkx_edge_labels "networkx.drawing.nx_pylab.draw_networkx_edge_labels")(G, pos[, ...]) | 간선 레이블을 그립니다. |
| [`draw_bipartite`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_bipartite.html)(G, **kwargs) | 이분 레이아웃으로 그래프 `G`를 그립니다. |
| [`draw_circular`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_circular.html)(G, **kwargs) | 원형 레이아웃으로 그래프 `G`를 그립니다. |
| [`draw_kamada_kawai`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_kamada_kawai.html)(G, **kwargs) | Kamada-Kawai 힘 기반 레이아웃으로 그래프 `G`를 그립니다. |
| [`draw_planar`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_planar.html)(G, **kwargs) | 평면 레이아웃으로 평면 networkx 그래프 `G`를 그립니다. |
| [`draw_random`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_random.html)(G, **kwargs) | 무작위 레이아웃으로 그래프 `G`를 그립니다. |
| [`draw_spectral`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_spectral.html)(G, **kwargs) | 스펙트럼 2차원 레이아웃으로 그래프 `G`를 그립니다. |
| [`draw_spring`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_spring.html)(G, **kwargs) | 스프링 레이아웃으로 그래프 `G`를 그립니다. |
| [`draw_shell`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_shell.html)(G[, nlist]) | 셸 레이아웃으로 networkx 그래프 `G`를 그립니다. |

## iplotx와 함께 사용하는 Matplotlib

확장된 스타일 옵션을 위해 `iplotx`를 사용해 matplotlib로 네트워크를 그립니다.

### 예제

```python
>>> import iplotx as ipx
>>> G = nx.cycle_graph(5, create_using=nx.DiGraph)
>>> layout = nx.circular_layout(G)
>>> ipx.network(G, layout=layout, vertex_facecolor=["tomato", "gold"])
```

### 함께 보기

- [iplotx](https://iplotx.readthedocs.io/)
- [iplotx.network](https://iplotx.readthedocs.io/en/latest/api/plotting.html#plotting-api)

## Hiveplotlib로 그리는 하이브 플롯

`hiveplotlib`는 하이브 플롯을 그립니다. 하이브 플롯은 분할 변수에 따라 노드를 몇 개의 방사형 축에 배치하고, 선택한 정렬 변수에 따라 각 축에서 순서를 정하는 레이아웃입니다. 위치가 레이아웃 알고리즘이 아니라 데이터로 결정되므로 결과를 재현할 수 있고, 그래프의 구조적 특성을 바로 읽을 수 있습니다. NetworkX 그래프를 직접 전달할 수 있으며, (노드 `pagerank` 같은) Networkx 노드 지표와 간선 지표를 즉석에서 계산해 레이아웃에 사용할 수 있습니다.

### 예제

```python
>>> from hiveplotlib import HivePlot
>>> p = [[0.3, 0.005, 0.0],
...      [0.005, 0.3, 0.03],
...      [0.0, 0.03, 0.3]]
>>> G = nx.stochastic_block_model(sizes=[15, 15, 15], p=p, seed=0)
>>> hp = HivePlot(
...     graph=G,
...     partition_variable="block",
...     sorting_variables="pagerank",
...     node_graph_metrics="pagerank",
...     repeat_axes=True,
... )
>>> hp.plot()
```

기본적으로 `hiveplotlib`는 렌더링에 Matplotlib를 사용하지만, Bokeh, Plotly, HoloViews로도 하이브 플롯을 쉽게 렌더링할 수 있습니다. 더 큰 네트워크에서는 Datashader로 래스터화할 수도 있습니다.

### 함께 보기

- [Hiveplotlib](https://hiveplotlib.readthedocs.io/)
- [NetworkX에서 하이브 플롯 만들기](https://hiveplotlib.readthedocs.io/stable/notebooks/creating_hive_plots_from_networkx.html)
- [그래프 지표 계산하기](https://hiveplotlib.readthedocs.io/stable/notebooks/computing_graph_metrics.html)
- [다른 백엔드로 시각화하기](https://hiveplotlib.readthedocs.io/stable/notebooks/hive_plot_viz_outside_matplotlib.html)
- [큰 네트워크를 위한 하이브 플롯](https://hiveplotlib.readthedocs.io/stable/notebooks/hive_plots_for_large_networks.html)

## Graphviz AGraph (dot)

pygraphviz AGraph 클래스에 대한 인터페이스입니다.

### 예제

```python
>>> G = nx.complete_graph(5)
>>> A = nx.nx_agraph.to_agraph(G)
>>> H = nx.nx_agraph.from_agraph(A)
```

### 함께 보기

> - Pygraphviz: <http://pygraphviz.github.io/>
> - Graphviz: <https://www.graphviz.org>
> - DOT 언어: <http://www.graphviz.org/doc/info/lang.html>

|  |  |
| --- | --- |
| [`from_agraph`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_agraph.from_agraph.html)(A[, create_using]) | PyGraphviz 그래프에서 NetworkX Graph 또는 DiGraph를 만들어 반환합니다. |
| [`to_agraph`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_agraph.to_agraph.html)(N) | NetworkX 그래프 N에서 pygraphviz 그래프를 만들어 반환합니다. |
| [`write_dot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_agraph.write_dot.html)(G, path) | NetworkX 그래프 G를 Graphviz dot 형식으로 path에 씁니다. |
| [`read_dot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_agraph.read_dot.html)(path) | path의 dot 파일에서 NetworkX 그래프를 만들어 반환합니다. |
| [`graphviz_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_agraph.graphviz_layout.html)(G[, prog, root, args]) | Graphviz를 사용해 G의 노드 위치를 만듭니다. |
| [`pygraphviz_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_agraph.pygraphviz_layout.html)(G[, prog, root, args]) | Graphviz를 사용해 G의 노드 위치를 만듭니다. |

## pydot을 사용하는 Graphviz

pydot을 사용해 Graphviz dot 형식으로 NetworkX 그래프를 가져오고 내보냅니다.

graphviz와 연동하는 데 이 모듈이나 nx_agraph 중 하나를 사용할 수 있습니다.

### 예제

```python
>>> G = nx.complete_graph(5)
>>> PG = nx.nx_pydot.to_pydot(G)
>>> H = nx.nx_pydot.from_pydot(PG)
```

### 함께 보기

> - pydot: <https://github.com/erocarrera/pydot>
> - Graphviz: <https://www.graphviz.org>
> - DOT 언어: <http://www.graphviz.org/doc/info/lang.html>

|  |  |
| --- | --- |
| [`from_pydot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pydot.from_pydot.html)(P) | Pydot 그래프에서 NetworkX 그래프를 만들어 반환합니다. |
| [`to_pydot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pydot.to_pydot.html)(N) | NetworkX 그래프 N에서 pydot 그래프를 만들어 반환합니다. |
| [`write_dot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pydot.write_dot.html)(G, path) | NetworkX 그래프 G를 Graphviz dot 형식으로 path에 씁니다. |
| [`read_dot`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pydot.read_dot.html)(path) | 전달한 경로의 dot 파일에서 NetworkX `MultiGraph` 또는 `MultiDiGraph`를 만들어 반환합니다. |
| [`graphviz_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pydot.graphviz_layout.html)(G[, prog, root]) | Pydot과 Graphviz를 사용해 노드 위치를 만듭니다. |
| [`pydot_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pydot.pydot_layout.html)(G[, prog, root]) | `pydot`과 Graphviz를 사용해 노드 위치를 만듭니다. |

## 그래프 레이아웃

그래프 그리기를 위한 노드 배치 알고리즘입니다.

`random_layout()`에서 나올 수 있는 결과의 모양은 한 변이 [0, scale](기본값: [0, 1])인 정사각형입니다. [`center`](algorithms/generated/networkx.algorithms.distance_measures.center.md)를 바꾸면 레이아웃이 그만큼 이동합니다.

다른 레이아웃 루틴에서 범위는 [center - scale, center + scale](기본값: [-1, 1])입니다.

경고: 대부분의 레이아웃 루틴은 2차원에서만 테스트되었습니다.

|  |  |
| --- | --- |
| [`arf_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.arf_layout.html)(G[, pos, scaling, a, etol, dt, ...]) | networkx를 위한 Arf 레이아웃입니다. |
| [`bipartite_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.bipartite_layout.html)(G[, nodes, align, scale, ...]) | 노드를 두 직선에 배치합니다. |
| [`bfs_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.bfs_layout.html)(G, start, *[, align, scale, ...]) | 너비 우선 탐색 알고리즘에 따라 노드를 배치합니다. |
| [`circular_layout`](generated/networkx.drawing.layout.circular_layout.md#networkx.drawing.layout.circular_layout "networkx.drawing.layout.circular_layout")(G[, scale, center, dim, ...]) | 노드를 원 위에 배치합니다. |
| [`forceatlas2_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.forceatlas2_layout.html)(G[, pos, max_iter, ...]) | ForceAtlas2 힘 기반 레이아웃 알고리즘을 사용해 노드를 배치합니다. |
| [`kamada_kawai_layout`](generated/networkx.drawing.layout.kamada_kawai_layout.md#networkx.drawing.layout.kamada_kawai_layout "networkx.drawing.layout.kamada_kawai_layout")(G[, dist, pos, weight, ...]) | Kamada-Kawai 경로 길이 비용 함수를 사용해 노드를 배치합니다. |
| [`planar_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.planar_layout.html)(G[, scale, center, dim, ...]) | 간선이 교차하지 않도록 노드를 배치합니다. |
| [`random_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.random_layout.html)(G[, center, dim, seed, ...]) | 단위 정사각형에 노드를 균일 무작위로 배치합니다. |
| [`rescale_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.rescale_layout.html)(pos[, scale]) | 모든 축에서 (-scale, scale)로 스케일링한 위치 배열을 반환합니다. |
| [`rescale_layout_dict`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.rescale_layout_dict.html)(pos[, scale]) | 노드를 키로 하는, 스케일링한 위치의 딕셔너리를 반환합니다. |
| [`shell_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.shell_layout.html)(G[, nlist, rotate, scale, ...]) | 노드를 동심원에 배치합니다. |
| [`spring_layout`](generated/networkx.drawing.layout.spring_layout.md#networkx.drawing.layout.spring_layout "networkx.drawing.layout.spring_layout")(G[, k, pos, fixed, ...]) | Fruchterman-Reingold 힘 기반 알고리즘을 사용해 노드를 배치합니다. |
| [`spectral_layout`](generated/networkx.drawing.layout.spectral_layout.md#networkx.drawing.layout.spectral_layout "networkx.drawing.layout.spectral_layout")(G[, weight, scale, center, ...]) | 그래프 라플라시안의 고유벡터를 사용해 노드를 배치합니다. |
| [`spiral_layout`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.spiral_layout.html)(G[, scale, center, dim, ...]) | 노드를 나선형 레이아웃으로 배치합니다. |
| [`multipartite_layout`](generated/networkx.drawing.layout.multipartite_layout.md#networkx.drawing.layout.multipartite_layout "networkx.drawing.layout.multipartite_layout")(G[, subset_key, align, ...]) | 노드를 직선의 층으로 배치합니다. |

## LaTeX 코드

TeX/LaTeX 안의 TikZ 라이브러리를 사용해 NetworkX 그래프를 LaTeX 형식으로 내보냅니다. 보통은 그림이 figure 환경에 나타나기를 원하므로 `to_latex(G, caption="A caption")`을 사용합니다. figure 환경 없이 원시 그리기 명령을 원하면 [`to_latex_raw()`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_latex.to_latex_raw.html)를 사용하세요. 그리고 latex 코드를 문자열로 반환하는 대신 파일에 쓰려면 `write_latex(G, "filename.tex", caption="A caption")`을 사용하세요.

표시할 각 그래프의 하위 그림이 있는 그림을 구성하려면, 그래프의 리스트, 하위 캡션의 리스트, 그림 안의 하위 그림 행 수를 `to_latex` 또는 `write_latex`에 제공하세요.

latex에서 `\\ref`를 사용해 그림이나 하위 그림을 참조할 수 있도록, 그림에는 `latex_label` 키워드를, 하위 그림마다 하나씩인 레이블의 리스트에는 `sub_labels`를 사용할 수 있습니다.

레이아웃 알고리즘 등이 포함된 TikZ Graph 기능에 대한 인터페이스를 언젠가 제공할 계획입니다.

어떤 기능을 원하는지 github를 통해 알려 주거나, 그 기능을 구현하는 코드를 제공해 주거나, 더 좋게는 기능을 추가하는 github 풀 리퀘스트를 만들어 주세요.

### TikZ 방식

그리기 옵션은 노드/간선 속성으로 그래프에 저장할 수도 있고, 노드/간선을 키로 하고 그 노드/간선의 옵션 문자열을 값으로 하는 딕셔너리로 제공할 수도 있습니다. 마찬가지로 레이블을 그래프 노드/간선 속성으로 지정하거나, 노드/간선을 키로 하고 그 노드/간선에 쓸 텍스트를 값으로 하는 딕셔너리를 제공하여 각 노드/간선에 레이블을 표시할 수 있습니다.

tikzpicture 환경의 옵션(예: “[scale=2]”)은 키워드 인수로 제공할 수 있습니다. 마찬가지로 기본 노드 옵션과 기본 간선 옵션도 키워드 인수로 제공할 수 있습니다. 기본 노드 옵션은 모든 노드를 그리는(간선은 그리지 않는) 단일 TikZ “path”에 적용됩니다. 기본 간선 옵션은 간선마다 path가 하나씩 있는 TikZ “scope”에 적용됩니다.

### 예제

```python
>>> from pathlib import Path
>>> import tempfile
>>> tmp_path = Path(tempfile.gettempdir())
```

```python
>>> G = nx.path_graph(3)
```

TeX 형식의 그래프를 독립 실행형 문서로 파일에 쓸 수 있습니다.

```python
>>> fpath = tmp_path / "just_my_figure.tex"
>>> nx.write_latex(G, fpath, as_document=True)
```

```python
>>> with open(fpath) as fh:
...     print(fh.read())
\documentclass{report}
\usepackage{tikz}
\usepackage{subcaption}

\begin{document}
\begin{figure}
  \begin{tikzpicture}
      \draw
        (0.0:2) node (0){0}
        (120.0:2) node (1){1}
        (240.0:2) node (2){2};
      \begin{scope}[-]
        \draw (0) to (1);
        \draw (1) to (2);
      \end{scope}
    \end{tikzpicture}
\end{figure}
\end{document}
```

또는 다른 TeX 문서에 포함할 그림으로 쓸 수 있습니다.

```python
>>> fpath = tmp_path / "my_figure.tex"
>>> nx.write_latex(G, fpath, as_document=False, caption="P3", latex_label="fig1")
```

```python
>>> with open(fpath) as fh:
...     print(fh.read())
\begin{figure}
  \begin{tikzpicture}
      \draw
        (0.0:2) node (0){0}
        (120.0:2) node (1){1}
        (240.0:2) node (2){2};
      \begin{scope}[-]
        \draw (0) to (1);
        \draw (1) to (2);
      \end{scope}
    \end{tikzpicture}
  \caption{P3}\label{fig1}
\end{figure}
```

[`to_latex`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_latex.to_latex.html)를 사용하면 디스크에 쓰지 않고 프로그래밍 방식으로 TeX 코드를 생성할 수 있습니다.

```python
>>> latex_code = nx.to_latex(G, as_document=False)
>>> print(latex_code)
\begin{figure}
  \begin{tikzpicture}
      \draw
        (0.0:2) node (0){0}
        (120.0:2) node (1){1}
        (240.0:2) node (2){2};
      \begin{scope}[-]
        \draw (0) to (1);
        \draw (1) to (2);
      \end{scope}
    \end{tikzpicture}
\end{figure}
```

색, 선 너비 등의 시각화 속성은 노드/간선 속성으로 저장된 값을 이름으로 조회해 바꿀 수 있습니다.

```python
>>> G = nx.path_graph(4, create_using=nx.DiGraph)
>>> pos = {n: (n, n) for n in G}  # nodes set on a line
```

```python
>>> G.nodes[0]["style"] = "blue"
>>> G.nodes[2]["style"] = "line width=3,draw"
>>> G.nodes[3]["label"] = "Stop"
>>> G.edges[(0, 1)]["label"] = "1st Step"
>>> G.edges[(0, 1)]["label_opts"] = "near start"
>>> G.edges[(1, 2)]["style"] = "line width=3"
>>> G.edges[(1, 2)]["label"] = "2nd Step"
>>> G.edges[(2, 3)]["style"] = "green"
>>> G.edges[(2, 3)]["label"] = "3rd Step"
>>> G.edges[(2, 3)]["label_opts"] = "near end"
```

```python
>>> fpath = tmp_path / "latex_graph.tex"
>>> opts = {  # Name of node/edge attributes that hold visualization options
...     "node_label": "label",
...     "edge_label": "label",
...     "node_options": "style",
...     "edge_options": "style",
...     "edge_label_options": "label_opts",
... }
>>> nx.write_latex(G, fpath, pos=pos, as_document=False, **opts)
```

```python
>>> with open(fpath) as fh:
...     print(fh.read())
\begin{figure}
  \begin{tikzpicture}
      \draw
        (0, 0) node[blue] (0){0}
        (1, 1) node (1){1}
        (2, 2) node[line width=3,draw] (2){2}
        (3, 3) node (3){Stop};
      \begin{scope}[->]
        \draw (0) to node[near start] {1st Step} (1);
        \draw[line width=3] (1) to node[] {2nd Step} (2);
        \draw[green] (2) to node[near end] {3rd Step} (3);
      \end{scope}
    \end{tikzpicture}
\end{figure}
```

또는 직접 지정해 바꿀 수 있습니다.

```python
>>> node_color = {0: "red", 1: "orange", 2: "blue", 3: "gray!90"}
>>> edge_width = {e: "line width=1.5" for e in G.edges}
>>> pos = nx.circular_layout(G)
>>> nx.write_latex(G, fpath, pos=pos, node_options=node_color, edge_options=edge_width)
>>> with open(fpath) as fh:
...     print(fh.read())
\documentclass{report}
\usepackage{tikz}
\usepackage{subcaption}

\begin{document}
\begin{figure}
  \begin{tikzpicture}
      \draw
        (1.0, 0.0) node[red] (0){0}
        (-0.0, 1.0) node[orange] (1){1}
        (-1.0, -0.0) node[blue] (2){2}
        (0.0, -1.0) node[gray!90] (3){3};
      \begin{scope}[->]
        \draw[line width=1.5] (0) to (1);
        \draw[line width=1.5] (1) to (2);
        \draw[line width=1.5] (2) to (3);
      \end{scope}
    \end{tikzpicture}
\end{figure}
\end{document}
```

그런 다음 `pdflatex latex_graph.tex` 같은 명령으로 LaTeX를 컴파일하고, 생성된 pdf 파일 `latex_graph.pdf`를 확인하세요.

각각 그래프 하나를 담은 **하위 그림**을 원하면 그래프의 리스트를 입력할 수 있습니다.

```python
>>> H1 = nx.path_graph(4)
>>> H2 = nx.complete_graph(4)
>>> H3 = nx.path_graph(8)
>>> H4 = nx.complete_graph(8)
>>> graphs = [H1, H2, H3, H4]
>>> caps = ["Path 4", "Complete graph 4", "Path 8", "Complete graph 8"]
>>> lbls = ["fig2a", "fig2b", "fig2c", "fig2d"]
```

```python
>>> fpath = tmp_path / "subfigs.tex"
>>> nx.write_latex(
...     graphs, fpath, n_rows=2, sub_captions=caps, sub_labels=lbls, as_document=False
... )
```

처음 두 하위 그림에 해당하는 출력 파일의 줄은 다음과 같습니다.

```python
>>> with open(fpath) as fh:
...     lines_from_file = fh.readlines()
>>> print("".join(lines_from_file[1:34]))
  \begin{subfigure}{0.5\textwidth}
  \begin{tikzpicture}
      \draw
        (0.0:2) node (0){0}
        (90.0:2) node (1){1}
        (180.0:2) node (2){2}
        (270.0:2) node (3){3};
      \begin{scope}[-]
        \draw (0) to (1);
        \draw (1) to (2);
        \draw (2) to (3);
      \end{scope}
    \end{tikzpicture}
    \caption{Path 4}\label{fig2a}
  \end{subfigure}
  \begin{subfigure}{0.5\textwidth}
  \begin{tikzpicture}
      \draw
        (0.0:2) node (0){0}
        (90.0:2) node (1){1}
        (180.0:2) node (2){2}
        (270.0:2) node (3){3};
      \begin{scope}[-]
        \draw (0) to (1);
        \draw (0) to (2);
        \draw (0) to (3);
        \draw (1) to (2);
        \draw (1) to (3);
        \draw (2) to (3);
      \end{scope}
    \end{tikzpicture}
    \caption{Complete graph 4}\label{fig2b}
  \end{subfigure}
```

#### 참고 사항

그림/문서/하위 그림 환경의 앞부분/뒷부분을 바꾸려면 키워드 인수 `figure_wrapper`, `document_wrapper`, `subfigure_wrapper`를 사용하세요. 기본값은 비공개 변수에 저장되어 있습니다. 예: `nx.nx_layout._DOCUMENT_WRAPPER`

#### 참고 문헌

TikZ: <https://tikz.dev/>

TikZ 옵션 세부 정보: <https://tikz.dev/tikz-actions>

|  |  |
| --- | --- |
| [`to_latex_raw`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_latex.to_latex_raw.html)(G[, pos, tikz_options, ...]) | `G`를 그리는 LaTeX/TikZ 코드를 문자열로 반환합니다. |
| [`to_latex`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_latex.to_latex.html)(Gbunch[, pos, tikz_options, ...]) | `Gbunch`의 그래프를 그리는 latex 코드를 반환합니다. |
| [`write_latex`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_latex.write_latex.html)(Gbunch, path, **options) | 그래프를 그리는 latex 코드를 `path`에 씁니다. |
