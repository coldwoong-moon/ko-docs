<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_subgraphs.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 부분 그래프

지원되는(supported) 노드와 지원되지 않는(unsupported) 노드로 레이블이 붙은 유향 그래프를, 전부 지원되는 노드만 또는 전부 지원되지 않는 노드만 포함하는 부분 그래프의 리스트로 분할하는 예제입니다. 다음에서 가져와 수정했습니다. <https://github.com/lobpcg/python_examples/blob/master/networkx_example.py>

```Python
import networkx as nx
import matplotlib.pyplot as plt

def graph_partitioning(G, plotting=True):
    """Partition a directed graph into a list of subgraphs that contain
    only entirely supported or entirely unsupported nodes.
    """
    # Categorize nodes by their node_type attribute
    supported_nodes = {n for n, d in G.nodes(data="node_type") if d == "supported"}
    unsupported_nodes = {n for n, d in G.nodes(data="node_type") if d == "unsupported"}

    # Make a copy of the graph.
    H = G.copy()
    # Remove all edges connecting supported and unsupported nodes.
    H.remove_edges_from(
        (n, nbr, d)
        for n, nbrs in G.adj.items()
        if n in supported_nodes
        for nbr, d in nbrs.items()
        if nbr in unsupported_nodes
    )
    H.remove_edges_from(
        (n, nbr, d)
        for n, nbrs in G.adj.items()
        if n in unsupported_nodes
        for nbr, d in nbrs.items()
        if nbr in supported_nodes
    )

    # Collect all removed edges for reconstruction.
    G_minus_H = nx.DiGraph()
    G_minus_H.add_edges_from(set(G.edges) - set(H.edges))

    if plotting:
        # Plot the stripped graph with the edges removed.
        _node_colors = [c for _, c in H.nodes(data="node_color")]
        _pos = nx.spring_layout(H)
        plt.figure(figsize=(8, 8))
        nx.draw_networkx_edges(H, _pos, alpha=0.3, edge_color="k")
        nx.draw_networkx_nodes(H, _pos, node_color=_node_colors)
        nx.draw_networkx_labels(H, _pos, font_size=14)
        plt.axis("off")
        plt.title("The stripped graph with the edges removed.")
        plt.show()
        # Plot the edges removed.
        _pos = nx.spring_layout(G_minus_H)
        plt.figure(figsize=(8, 8))
        ncl = [G.nodes[n]["node_color"] for n in G_minus_H.nodes]
        nx.draw_networkx_edges(G_minus_H, _pos, alpha=0.3, edge_color="k")
        nx.draw_networkx_nodes(G_minus_H, _pos, node_color=ncl)
        nx.draw_networkx_labels(G_minus_H, _pos, font_size=14)
        plt.axis("off")
        plt.title("The removed edges.")
        plt.show()

    # Find the connected components in the stripped undirected graph.
    # And use the sets, specifying the components, to partition
    # the original directed graph into a list of directed subgraphs
    # that contain only entirely supported or entirely unsupported nodes.
    subgraphs = [
        H.subgraph(c).copy() for c in nx.connected_components(H.to_undirected())
    ]

    return subgraphs, G_minus_H
```

## 예제 유향 그래프를 만듭니다.

이 유향 그래프에는 파란색으로 그린 `in` 레이블의 입력 노드 하나와 자홍색으로 그린 `out` 레이블의 출력 노드 하나가 있습니다. 나머지 여섯 노드는 초록색으로 그린 `supported` 네 개와 빨간색으로 그린 `unsupported` 두 개로 분류됩니다. 목표는 전부 `supported` 노드만 또는 전부 `unsupported` 노드만 포함하는 부분 그래프의 리스트를 계산하는 것입니다.

```Python
G_ex = nx.DiGraph()
G_ex.add_nodes_from(["In"], node_type="input", node_color="b")
G_ex.add_nodes_from(["A", "C", "E", "F"], node_type="supported", node_color="g")
G_ex.add_nodes_from(["B", "D"], node_type="unsupported", node_color="r")
G_ex.add_nodes_from(["Out"], node_type="output", node_color="m")
G_ex.add_edges_from(
    [
        ("In", "A"),
        ("A", "B"),
        ("B", "C"),
        ("B", "D"),
        ("D", "E"),
        ("C", "F"),
        ("E", "F"),
        ("F", "Out"),
    ]
)
```

## 원래 그래프를 플롯합니다.

```Python
node_color_list = [nc for _, nc in G_ex.nodes(data="node_color")]
pos = nx.spectral_layout(G_ex)
plt.figure(figsize=(8, 8))
nx.draw_networkx_edges(G_ex, pos, alpha=0.3, edge_color="k")
nx.draw_networkx_nodes(G_ex, pos, alpha=0.8, node_color=node_color_list)
nx.draw_networkx_labels(G_ex, pos, font_size=14)
plt.axis("off")
plt.title("The original graph.")
plt.show()
```

![The original graph.](../../../../networkx/_images/sphx_glr_plot_subgraphs_001.png.webp)

## 중간 단계의 모든 결과를 플롯하면서 부분 그래프를 계산합니다.

```Python
 subgraphs_of_G_ex, removed_edges = graph_partitioning(G_ex, plotting=True)

 *

   .. image:: /auto_examples/algorithms/images/sphx_glr_plot_subgraphs_002.png
:alt: The stripped graph with the edges removed.

 *

   .. image:: /auto_examples/algorithms/images/sphx_glr_plot_subgraphs_003.png
:alt: The removed edges.
```

## 결과를 플롯합니다: 리스트의 모든 부분 그래프.

```Python
 for subgraph in subgraphs_of_G_ex:
     _pos = nx.spring_layout(subgraph)
     plt.figure(figsize=(8, 8))
     nx.draw_networkx_edges(subgraph, _pos, alpha=0.3, edge_color="k")
     node_color_list_c = [nc for _, nc in subgraph.nodes(data="node_color")]
     nx.draw_networkx_nodes(subgraph, _pos, node_color=node_color_list_c)
     nx.draw_networkx_labels(subgraph, _pos, font_size=14)
     plt.axis("off")
     plt.title("One of the subgraphs.")
     plt.show()

 *

   .. image:: /auto_examples/algorithms/images/sphx_glr_plot_subgraphs_004.png
:alt: One of the subgraphs.

 *

   .. image:: /auto_examples/algorithms/images/sphx_glr_plot_subgraphs_005.png
:alt: One of the subgraphs.

 *

   .. image:: /auto_examples/algorithms/images/sphx_glr_plot_subgraphs_006.png
:alt: One of the subgraphs.
```

## 부분 그래프의 리스트에서 그래프를 다시 합칩니다.

```Python
G_ex_r = nx.DiGraph()
# Composing all subgraphs.
for subgraph in subgraphs_of_G_ex:
    G_ex_r = nx.compose(G_ex_r, subgraph)
# Adding the previously stored edges.
G_ex_r.add_edges_from(removed_edges.edges())
```

## 원래 그래프와 재구성한 그래프가 동형인지 확인합니다.

```Python
assert nx.is_isomorphic(G_ex, G_ex_r)
```

## 재구성한 그래프를 플롯합니다.

```Python
node_color_list = [nc for _, nc in G_ex_r.nodes(data="node_color")]
pos = nx.spectral_layout(G_ex_r)
plt.figure(figsize=(8, 8))
nx.draw_networkx_edges(G_ex_r, pos, alpha=0.3, edge_color="k")
nx.draw_networkx_nodes(G_ex_r, pos, alpha=0.8, node_color=node_color_list)
nx.draw_networkx_labels(G_ex_r, pos, font_size=14)
plt.axis("off")
plt.title("The reconstructed graph.")
plt.show()
```

![The reconstructed graph.](../../../../networkx/_images/sphx_glr_plot_subgraphs_007.png.webp)
