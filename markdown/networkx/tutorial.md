<!-- 원문: https://networkx.org/documentation/stable/tutorial.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 튜토리얼

이 가이드는 NetworkX로 작업을 시작하는 데 도움을 줍니다.

## 그래프 만들기

노드와 간선이 없는 빈 그래프를 만듭니다.

```ipython3
import networkx as nx
G = nx.Graph()
```

정의에 따르면 [`Graph`](reference/classes/graph.md#networkx.Graph "networkx.Graph")는 노드(정점)의 모음과 식별된 노드 쌍(간선, 링크 등으로 부름)의 모음입니다. NetworkX에서 노드는 텍스트 문자열, 이미지, XML 객체, 다른 Graph, 사용자 정의 노드 객체 등 [해시 가능](../python/glossary.md#term-hashable "(in Python v3.15)")한 객체라면 무엇이든 될 수 있습니다.

참고

Python의 `None` 객체는 노드로 사용할 수 없습니다. 많은 함수에서 선택적 함수 인수가 할당되었는지를 이 객체로 판단하기 때문입니다.

## 노드

그래프 `G`는 여러 가지 방법으로 키울 수 있습니다. NetworkX에는 많은 [그래프 생성기 함수](reference/generators.md)와 [여러 형식으로 그래프를 읽고 쓰는 기능](reference/readwrite/index.md)이 있습니다. 하지만 시작 단계에서는 간단한 조작을 살펴보겠습니다. 한 번에 노드 하나를 추가하거나,

```ipython3
G.add_node(1)
```

리스트 같은 [이터러블](../python/glossary.md#term-iterable "(in Python v3.15)") 컨테이너에서 노드를 추가할 수 있습니다.

```ipython3
G.add_nodes_from([2, 3])
```

컨테이너가 `(node, node_attribute_dict)` 형식의 2-튜플을 산출하면 노드 속성과 함께 노드를 추가할 수도 있습니다.

```ipython3
G.add_nodes_from([(4, {"color": "red"}), (5, {"color": "green"})])
```

노드 속성은 [아래](#attributes)에서 더 자세히 설명합니다.

한 그래프의 노드를 다른 그래프에 포함할 수 있습니다.

```ipython3
H = nx.path_graph(10)
G.add_nodes_from(H)
```

이제 `G`는 `H`의 노드를 `G`의 노드로 포함합니다. 이와 달리 그래프 `H`를 `G`의 노드로 사용할 수도 있습니다.

```ipython3
G.add_node(H)
```

이제 그래프 `G`는 `H`를 노드로 포함합니다. 이러한 유연성은 그래프의 그래프, 파일의 그래프, 함수의 그래프 등 많은 것을 가능하게 하므로 매우 강력합니다. 노드가 유용한 개체가 되도록 애플리케이션을 어떻게 구성할지 생각해 볼 만합니다. 물론 원한다면 언제든지 `G`에서 고유 식별자를 사용하고, 식별자를 키로 하여 노드 정보를 담는 별도의 딕셔너리를 둘 수 있습니다.

참고

해시가 노드 객체의 내용에 의존한다면 노드 객체를 변경해서는 안 됩니다.

## 간선

`G`는 한 번에 간선 하나를 추가하거나,

```ipython3
G.add_edge(1, 2)
e = (2, 3)
G.add_edge(*e)  # unpack edge tuple*
```

간선의 리스트를 추가하거나,

```ipython3
G.add_edges_from([(1, 2), (1, 3)])
```

간선의 [ebunch](reference/glossary.md#term-ebunch)를 추가해 키울 수도 있습니다. *ebunch* 는 간선 튜플의 이터러블 컨테이너입니다. 간선 튜플은 노드의 2-튜플이거나, 노드 2개 뒤에 간선 속성 딕셔너리가 오는 3-튜플(예: `(2, 3, {'weight': 3.1415})`)일 수 있습니다. 간선 속성은 [아래](#attributes)에서 더 자세히 설명합니다.

```ipython3
G.add_edges_from(H.edges)
```

이미 있는 노드나 간선을 추가해도 문제가 되지 않습니다. 예를 들어 모든 노드와 간선을 제거한 다음,

```ipython3
G.clear()
```

새 노드/간선을 추가하면 NetworkX는 이미 있는 것을 조용히 무시합니다.

```ipython3
G.add_edges_from([(1, 2), (1, 3)])
G.add_node(1)
G.add_edge(1, 2)
G.add_node("spam")        # adds node "spam"
G.add_nodes_from("spam")  # adds 4 nodes: 's', 'p', 'a', 'm'
G.add_edge(3, 'm')
```

이 단계에서 그래프 `G`는 노드 8개와 간선 3개로 구성되며, 다음과 같이 확인할 수 있습니다.

```ipython3
G.number_of_nodes()
```

```myst-ansi
8
```

```ipython3
G.number_of_edges()
```

```myst-ansi
3
```

참고

인접 보고(예: [`G.adj`](reference/classes/generated/networkx.Graph.adj.md#networkx.Graph.adj "networkx.Graph.adj"), [`G.successors`](reference/classes/generated/networkx.DiGraph.successors.md#networkx.DiGraph.successors "networkx.DiGraph.successors"), [`G.predecessors`](reference/classes/generated/networkx.DiGraph.predecessors.md#networkx.DiGraph.predecessors "networkx.DiGraph.predecessors"))의 순서는 간선을 추가한 순서입니다. 하지만 G.edges의 순서는 인접의 순서이며, 여기에는 노드의 순서와 각 노드의 인접 순서가 모두 포함됩니다. 아래 예제를 참고하세요.

```ipython3
DG = nx.DiGraph()
DG.add_edge(2, 1)   # adds the nodes in order 2, 1
DG.add_edge(1, 3)
DG.add_edge(2, 4)
DG.add_edge(1, 2)
assert list(DG.successors(2)) == [1, 4]
assert list(DG.edges) == [(2, 1), (2, 4), (1, 3), (1, 2)]
```

## 그래프의 요소 살펴보기

노드와 간선을 살펴볼 수 있습니다. 네 가지 기본 그래프 프로퍼티 `G.nodes`, `G.edges`, `G.adj`, `G.degree`가 보고를 도와줍니다. 이들은 그래프의 노드, 간선, 이웃(인접), 노드의 차수에 대한 집합형 뷰입니다. 그래프 구조를 계속 갱신되는 읽기 전용 뷰로 제공합니다. 또한 뷰를 통해 노드와 간선의 데이터 속성을 조회하고 `.items()`, `.data()` 메서드를 사용해 데이터 속성과 함께 반복할 수 있다는 점에서 딕셔너리형이기도 합니다. 뷰 대신 특정 컨테이너 타입을 원하면 지정할 수 있습니다. 여기서는 리스트를 사용하지만, 다른 상황에서는 집합, 딕셔너리, 튜플이나 다른 컨테이너가 더 나을 수 있습니다.

```ipython3
list(G.nodes)
```

```myst-ansi
[1, 2, 3, 'spam', 's', 'p', 'a', 'm']
```

```ipython3
list(G.edges)
```

```myst-ansi
[(1, 2), (1, 3), (3, 'm')]
```

```ipython3
list(G.adj[1])  # or list(G.neighbors(1))
```

```myst-ansi
[2, 3]
```

```ipython3
G.degree[1]  # the number of edges incident to 1
```

```myst-ansi
2
```

[nbunch](reference/glossary.md#term-nbunch)를 사용해 전체 노드의 부분집합에서 간선과 차수를 보고하도록 지정할 수 있습니다. *nbunch* 는 `None`(모든 노드를 의미), 노드 하나, 또는 그 자체가 그래프의 노드가 아닌 노드의 이터러블 컨테이너 중 하나입니다.

```ipython3
G.edges([2, 'm'])
```

```myst-ansi
EdgeDataView([(2, 1), ('m', 3)])
```

```ipython3
G.degree([2, 3])
```

```myst-ansi
DegreeView({2: 1, 3: 2})
```

### 접근 패턴

노드와 간선은 모두 `G.nodes`나 `G.edges`처럼 어트리뷰트로 접근할 수도 있고, `G.nodes()`나 `G.edges()`처럼 콜러블로 접근할 수도 있습니다. 어트리뷰트 방식의 접근 패턴은 노드나 간선 데이터를 설정하거나 수정할 때 가장 편리합니다.

```ipython3
G.nodes["spam"]["color"] = "blue"
G.edges[(1, 2)]["weight"] = 10
```

콜러블 패턴은 노드나 간선 속성(그리고 다중 그래프의 간선 키)을 살펴볼 때 유용합니다.

```ipython3
G.edges(data=True)
```

```myst-ansi
EdgeDataView([(1, 2, {'weight': 10}), (1, 3, {}), (3, 'm', {})])
```

```ipython3
G.nodes(data="color")
```

```myst-ansi
NodeDataView({1: None, 2: None, 3: None, 'spam': 'blue', 's': None, 'p': None, 'a': None, 'm': None}, data='color')
```

자세한 내용은 [속성에 관한 절](#attributes)을 참고하세요.

## 그래프에서 요소 제거하기

노드와 간선은 추가할 때와 비슷한 방식으로 그래프에서 제거할 수 있습니다. [`Graph.remove_node()`](reference/classes/generated/networkx.Graph.remove_node.md#networkx.Graph.remove_node "networkx.Graph.remove_node"), [`Graph.remove_nodes_from()`](reference/classes/generated/networkx.Graph.remove_nodes_from.md#networkx.Graph.remove_nodes_from "networkx.Graph.remove_nodes_from"), [`Graph.remove_edge()`](reference/classes/generated/networkx.Graph.remove_edge.md#networkx.Graph.remove_edge "networkx.Graph.remove_edge"), [`Graph.remove_edges_from()`](reference/classes/generated/networkx.Graph.remove_edges_from.md#networkx.Graph.remove_edges_from "networkx.Graph.remove_edges_from") 메서드를 사용하세요.

노드를 제거하면 그 노드에 접속한 간선도 제거됩니다.

```ipython3
G.remove_node(2)
G.remove_nodes_from("spam")
```

```ipython3
list(G.nodes)
```

```myst-ansi
[1, 3, 'spam']
```

```ipython3
list(G.edges)
```

```myst-ansi
[(1, 3)]
```

특정 간선을 제거하면 그 간선에만 영향을 줍니다.

```ipython3
G.remove_edge(1, 3)
```

```ipython3
list(G.nodes)
```

```myst-ansi
[1, 3, 'spam']
```

```ipython3
list(G.edges)
```

```myst-ansi
[]
```

## 그래프 생성자 사용하기

그래프 객체를 반드시 점진적으로 만들어야 하는 것은 아닙니다. 그래프 구조를 지정하는 데이터를 여러 그래프 클래스의 생성자에 직접 전달할 수 있습니다. 그래프 클래스 중 하나를 인스턴스화해 그래프 구조를 만들 때 여러 형식으로 데이터를 지정할 수 있습니다.

```ipython3
G.add_edge(1, 2)
H = nx.DiGraph(G)  # create a DiGraph using the connections from G
list(H.edges())
```

```myst-ansi
[(1, 2), (2, 1)]
```

```ipython3
edgelist = [(0, 1), (1, 2), (2, 3)]
H = nx.Graph(edgelist)  # create a graph from an edge list
list(H.edges())
```

```myst-ansi
[(0, 1), (1, 2), (2, 3)]
```

```ipython3
adjacency_dict = {0: (1, 2), 1: (0, 2), 2: (0, 1)}
H = nx.Graph(adjacency_dict)  # create a Graph dict mapping nodes to nbrs
list(H.edges())
```

```myst-ansi
[(0, 1), (0, 2), (1, 2)]
```

## 노드와 간선으로 사용할 것

노드와 간선이 NetworkX 객체로 지정되지 않는다는 점을 알아차렸을 수 있습니다. 덕분에 의미 있는 항목을 노드와 간선으로 자유롭게 사용할 수 있습니다. 가장 흔한 선택은 수나 문자열이지만, 노드는 (`None`을 제외한) 해시 가능한 객체라면 무엇이든 될 수 있고, 간선은 `G.add_edge(n1, n2, object=x)`를 사용해 어떤 객체 `x`와도 연관시킬 수 있습니다.

예를 들어 `n1`과 `n2`는 RCSB Protein Data Bank의 단백질 객체일 수 있고, `x`는 두 단백질의 상호 작용에 대한 실험적 관찰을 상세히 기술한 출판물의 XML 레코드를 가리킬 수 있습니다.

이 능력은 매우 유용하지만, Python에 익숙하지 않으면 남용했을 때 뜻밖의 동작으로 이어질 수 있습니다. 확신이 없다면 [`convert_node_labels_to_integers()`](https://networkx.org/documentation/stable/reference/generated/networkx.relabel.convert_node_labels_to_integers.html)를 사용해 정수 레이블이 있는 더 전통적인 그래프를 얻는 것을 고려하세요.

## 간선과 이웃에 접근하기

[`Graph.edges`](reference/classes/generated/networkx.Graph.edges.md#networkx.Graph.edges "networkx.Graph.edges") 뷰와 [`Graph.adj`](reference/classes/generated/networkx.Graph.adj.md#networkx.Graph.adj "networkx.Graph.adj") 뷰 외에도 첨자 표기를 사용해 간선과 이웃에 접근할 수 있습니다.

```ipython3
G = nx.Graph([(1, 2, {"color": "yellow"})])
G[1]  # same as G.adj[1]
```

```myst-ansi
AtlasView({2: {'color': 'yellow'}})
```

```ipython3
G[1][2]
```

```myst-ansi
{'color': 'yellow'}
```

```ipython3
G.edges[1, 2]
```

```myst-ansi
{'color': 'yellow'}
```

간선이 이미 있으면 첨자 표기를 사용해 간선의 속성을 가져오거나 설정할 수 있습니다.

```ipython3
G.add_edge(1, 3)
G[1][3]['color'] = "blue"
G.edges[1, 2]['color'] = "red"
G.edges[1, 2]
```

```myst-ansi
{'color': 'red'}
```

모든 (노드, 인접) 쌍은 `G.adjacency()` 또는 `G.adj.items()`를 사용해 빠르게 살펴볼 수 있습니다. 무향 그래프에서는 인접 반복이 각 간선을 두 번 본다는 점에 유의하세요.

```ipython3
FG = nx.Graph()
FG.add_weighted_edges_from([(1, 2, 0.125), (1, 3, 0.75), (2, 4, 1.2), (3, 4, 0.375)])
for n, nbrs in FG.adj.items():
   for nbr, eattr in nbrs.items():
       wt = eattr['weight']
       if wt < 0.5: print(f"({n}, {nbr}, {wt:.3})")
```

```myst-ansi
(1, 2, 0.125)
(2, 1, 0.125)
(3, 4, 0.375)
(4, 3, 0.375)
```

모든 간선에는 edges 프로퍼티로 편리하게 접근할 수 있습니다.

```ipython3
for (u, v, wt) in FG.edges.data('weight'):
    if wt < 0.5:
        print(f"({u}, {v}, {wt:.3})")
```

```myst-ansi
(1, 2, 0.125)
(3, 4, 0.375)
```

## 그래프, 노드, 간선에 속성 추가하기

가중치, 레이블, 색상 같은 속성이나 원하는 어떤 Python 객체든 그래프, 노드, 간선에 붙일 수 있습니다.

각 그래프, 노드, 간선은 연관된 속성 딕셔너리에 키/값 속성 쌍을 담을 수 있습니다(키는 해시 가능해야 합니다). 기본적으로 이 딕셔너리는 비어 있지만, `add_edge`, `add_node`를 사용하거나 그래프 `G`의 속성 딕셔너리 `G.graph`, `G.nodes`, `G.edges`를 직접 조작해 속성을 추가하거나 변경할 수 있습니다.

### 그래프 속성

새 그래프를 만들 때 그래프 속성을 할당합니다.

```ipython3
G = nx.Graph(day="Friday")
G.graph
```

```myst-ansi
{'day': 'Friday'}
```

또는 나중에 속성을 수정할 수 있습니다.

```ipython3
G.graph['day'] = "Monday"
G.graph
```

```myst-ansi
{'day': 'Monday'}
```

### 노드 속성

`add_node()`, `add_nodes_from()` 또는 `G.nodes`를 사용해 노드 속성을 추가합니다.

```ipython3
G.add_node(1, time='5pm')
G.add_nodes_from([3], time='2pm')
G.nodes[1]
```

```myst-ansi
{'time': '5pm'}
```

```ipython3
G.nodes[1]['room'] = 714
G.nodes.data()
```

```myst-ansi
NodeDataView({1: {'time': '5pm', 'room': 714}, 3: {'time': '2pm'}})
```

`G.nodes`에 노드를 추가해도 그래프에 추가되지는 않습니다. 새 노드를 추가하려면 `G.add_node()`를 사용하세요. 간선도 마찬가지입니다.

### 간선 속성

`add_edge()`, `add_edges_from()` 또는 첨자 표기를 사용해 간선 속성을 추가하거나 변경합니다.

```ipython3
G.add_edge(1, 2, weight=4.7 )
G.add_edges_from([(3, 4), (4, 5)], color='red')
G.add_edges_from([(1, 2, {'color': 'blue'}), (2, 3, {'weight': 8})])
G[1][2]['weight'] = 4.7
G.edges[3, 4]['weight'] = 4.2
```

특별한 속성 `weight`는 가중 간선이 필요한 알고리즘에서 사용하므로 수치여야 합니다.

## 유향 그래프

[`DiGraph`](reference/classes/digraph.md#networkx.DiGraph "networkx.DiGraph") 클래스는 [`DiGraph.out_edges`](reference/classes/generated/networkx.DiGraph.out_edges.md#networkx.DiGraph.out_edges "networkx.DiGraph.out_edges"), [`DiGraph.in_degree`](reference/classes/generated/networkx.DiGraph.in_degree.md#networkx.DiGraph.in_degree "networkx.DiGraph.in_degree"), [`DiGraph.predecessors()`](reference/classes/generated/networkx.DiGraph.predecessors.md#networkx.DiGraph.predecessors "networkx.DiGraph.predecessors"), [`DiGraph.successors()`](reference/classes/generated/networkx.DiGraph.successors.md#networkx.DiGraph.successors "networkx.DiGraph.successors") 등 유향 간선에 특화된 추가 메서드와 프로퍼티를 제공합니다. 알고리즘이 두 클래스 모두에서 쉽게 동작하도록, 유향 버전의 [`neighbors`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.neighbors.html)는 [`successors`](reference/classes/generated/networkx.DiGraph.successors.md#networkx.DiGraph.successors "networkx.DiGraph.successors")와 동등하고 [`DiGraph.degree`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.degree.html)는 [`DiGraph.in_degree`](reference/classes/generated/networkx.DiGraph.in_degree.md#networkx.DiGraph.in_degree "networkx.DiGraph.in_degree")와 [`DiGraph.out_degree`](reference/classes/generated/networkx.DiGraph.out_degree.md#networkx.DiGraph.out_degree "networkx.DiGraph.out_degree")의 합을 보고합니다. 이는 때로 일관성이 없게 느껴질 수 있습니다.

```ipython3
DG = nx.DiGraph()
DG.add_weighted_edges_from([(1, 2, 0.5), (3, 1, 0.75)])
DG.out_degree(1, weight='weight')
```

```myst-ansi
0.5
```

```ipython3
DG.degree(1, weight='weight')
```

```myst-ansi
1.25
```

```ipython3
list(DG.successors(1))
```

```myst-ansi
[2]
```

```ipython3
list(DG.neighbors(1))
```

```myst-ansi
[2]
```

일부 알고리즘은 유향 그래프에서만 동작하고, 다른 일부는 유향 그래프에 대해 잘 정의되지 않습니다. 실제로 유향 그래프와 무향 그래프를 한데 묶어 다루는 경향은 위험합니다. 어떤 측정을 위해 유향 그래프를 무향 그래프로 취급하려면 [`Graph.to_undirected()`](reference/classes/generated/networkx.Graph.to_undirected.md#networkx.Graph.to_undirected "networkx.Graph.to_undirected")를 사용하거나 다음과 같이 변환하는 것이 좋습니다.

```ipython3
H = nx.Graph(G)  # create an undirected graph H from a directed graph G
```

## 다중 그래프

NetworkX는 노드 쌍 사이에 여러 간선을 허용하는 그래프 클래스를 제공합니다. [`MultiGraph`](reference/classes/multigraph.md#networkx.MultiGraph "networkx.MultiGraph") 클래스와 [`MultiDiGraph`](reference/classes/multidigraph.md#networkx.MultiDiGraph "networkx.MultiDiGraph") 클래스를 사용하면 같은 간선을 두 번 추가할 수 있으며, 이때 간선 데이터가 서로 달라도 됩니다. 이는 일부 응용에서 강력할 수 있지만, 많은 알고리즘은 이러한 그래프에 대해 잘 정의되지 않습니다. [`MultiGraph.degree()`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiGraph.degree.html)처럼 결과가 잘 정의되는 경우에는 함수를 제공합니다. 그렇지 않은 경우에는 측정이 잘 정의되도록 표준 그래프로 변환해야 합니다.

```ipython3
MG = nx.MultiGraph()
MG.add_weighted_edges_from([(1, 2, 0.5), (1, 2, 0.75), (2, 3, 0.5)])
dict(MG.degree(weight='weight'))
```

```myst-ansi
{1: 1.25, 2: 1.75, 3: 0.5}
```

```ipython3
GG = nx.Graph()
for n, nbrs in MG.adjacency():
   for nbr, edict in nbrs.items():
       minvalue = min([d['weight'] for d in edict.values()])
       GG.add_edge(n, nbr, weight = minvalue)

nx.shortest_path(GG, 1, 3)
```

```myst-ansi
[1, 2, 3]
```

## 그래프 생성기와 그래프 연산

노드별 또는 간선별로 그래프를 구성하는 것 외에, 다음 방법으로도 그래프를 생성할 수 있습니다.

### 1. 다음과 같은 고전적인 그래프 연산을 적용합니다.

|  |  |
| --- | --- |
| [`subgraph`](reference/generated/networkx.classes.function.subgraph.md#networkx.classes.function.subgraph "networkx.classes.function.subgraph")(G, nbunch) | nbunch의 노드에서 유도된 부분 그래프를 반환합니다. |
| [`union`](reference/algorithms/generated/networkx.algorithms.operators.binary.union.md#networkx.algorithms.operators.binary.union "networkx.algorithms.operators.binary.union")(G, H[, rename]) | 그래프 G와 H를 결합합니다. |
| [`disjoint_union`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.disjoint_union.html)(G, H) | 그래프 G와 H를 결합합니다. |
| [`cartesian_product`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.product.cartesian_product.html)(G, H) | G와 H의 데카르트 곱을 반환합니다. |
| [`compose`](reference/algorithms/generated/networkx.algorithms.operators.binary.compose.md#networkx.algorithms.operators.binary.compose "networkx.algorithms.operators.binary.compose")(G, H) | 노드와 간선을 단일 그래프로 결합하여 그래프 G와 H를 합성합니다. |
| [`complement`](reference/algorithms/generated/networkx.algorithms.operators.unary.complement.md#networkx.algorithms.operators.unary.complement "networkx.algorithms.operators.unary.complement")(G) | G의 여그래프를 반환합니다. |
| [`create_empty_copy`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.create_empty_copy.html)(G[, with_data]) | 모든 간선을 제거한, 그래프 G의 사본을 반환합니다. |
| [`to_undirected`](reference/generated/networkx.classes.function.to_undirected.md#networkx.classes.function.to_undirected "networkx.classes.function.to_undirected")(graph) | 그래프 `graph`의 무향 뷰를 반환합니다. |
| [`to_directed`](reference/generated/networkx.classes.function.to_directed.md#networkx.classes.function.to_directed "networkx.classes.function.to_directed")(graph) | 그래프 `graph`의 유향 뷰를 반환합니다. |

### 2. 고전적인 작은 그래프 중 하나를 호출합니다. 예를 들면 다음과 같습니다.

|  |  |
| --- | --- |
| [`petersen_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.petersen_graph.html)([create_using]) | Petersen 그래프를 반환합니다. |
| [`tutte_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.tutte_graph.html)([create_using]) | Tutte 그래프를 반환합니다. |
| [`sedgewick_maze_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.sedgewick_maze_graph.html)([create_using]) | 사이클이 있는 작은 미로를 반환합니다. |
| [`tetrahedral_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.small.tetrahedral_graph.html)([create_using]) | 3-정칙 플라톤 정사면체 그래프를 반환합니다. |

### 3. 고전적인 그래프를 위한 (구성적) 생성기를 사용합니다. 예를 들면 다음과 같습니다.

|  |  |
| --- | --- |
| [`complete_graph`](reference/generated/networkx.generators.classic.complete_graph.md#networkx.generators.classic.complete_graph "networkx.generators.classic.complete_graph")(n[, create_using]) | 노드가 n개인 완전 그래프 `K_n`을 반환합니다. |
| [`complete_bipartite_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.generators.complete_bipartite_graph.html)(n1, n2[, create_using]) | 완전 이분 그래프 `K_{n_1,n_2}`를 반환합니다. |
| [`barbell_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.barbell_graph.html)(m1, m2[, create_using]) | 바벨 그래프(Barbell Graph), 즉 경로로 연결된 완전 그래프 두 개를 반환합니다. |
| [`lollipop_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.classic.lollipop_graph.html)(m, n[, create_using]) | 롤리팝 그래프(Lollipop Graph; `K_m` - `P_n` 연결)를 반환합니다. |

사용 방법은 다음과 같습니다.

```ipython3
K_5 = nx.complete_graph(5)
K_3_5 = nx.complete_bipartite_graph(3, 5)
barbell = nx.barbell_graph(10, 10)
lollipop = nx.lollipop_graph(10, 20)
```

### 4. 확률적 그래프 생성기를 사용합니다. 예를 들면 다음과 같습니다.

|  |  |
| --- | --- |
| [`erdos_renyi_graph`](reference/generated/networkx.generators.random_graphs.erdos_renyi_graph.md#networkx.generators.random_graphs.erdos_renyi_graph "networkx.generators.random_graphs.erdos_renyi_graph")(n, p[, seed, directed, ...]) | Erdős-Rényi 그래프 또는 이항 그래프라고도 하는 :math:`G_{n,p}` 무작위 그래프를 반환합니다. |
| [`watts_strogatz_graph`](reference/generated/networkx.generators.random_graphs.watts_strogatz_graph.md#networkx.generators.random_graphs.watts_strogatz_graph "networkx.generators.random_graphs.watts_strogatz_graph")(n, k, p[, seed, ...]) | Watts–Strogatz 작은 세상 그래프를 반환합니다. |
| [`barabasi_albert_graph`](reference/generated/networkx.generators.random_graphs.barabasi_albert_graph.md#networkx.generators.random_graphs.barabasi_albert_graph "networkx.generators.random_graphs.barabasi_albert_graph")(n, m[, seed, ...]) | Barabási–Albert 선호적 연결을 사용한 무작위 그래프를 반환합니다. |
| [`random_lobster_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.random_lobster_graph.html)(n, p1, p2[, seed, ...]) | 무작위 로브스터 그래프를 반환합니다. |

사용 방법은 다음과 같습니다.

```ipython3
er = nx.erdos_renyi_graph(100, 0.15)
ws = nx.watts_strogatz_graph(30, 3, 0.1)
ba = nx.barabasi_albert_graph(100, 5)
red = nx.random_lobster_graph(100, 0.9, 0.9)
```

### 5. 일반적인 그래프 형식을 사용해 파일에 저장된 그래프를 읽습니다.

NetworkX는 간선 리스트, 인접 리스트, GML, GraphML, LEDA 등 널리 쓰이는 많은 형식을 지원합니다.

```ipython3
nx.write_gml(red, "path.to.file")
mygraph = nx.read_gml("path.to.file")
```

그래프 형식에 대한 자세한 내용은 [그래프 읽기와 쓰기](reference/readwrite/index.md)를, 그래프 생성기 함수는 [그래프 생성기](reference/generators.md)를 참고하세요.

## 그래프 분석하기

`G`의 구조는 다음과 같은 여러 그래프 이론 함수를 사용해 분석할 수 있습니다.

```ipython3
G = nx.Graph()
G.add_edges_from([(1, 2), (1, 3)])
G.add_node("spam")       # adds node "spam"
list(nx.connected_components(G))
```

```myst-ansi
[{1, 2, 3}, {'spam'}]
```

```ipython3
sorted(d for n, d in G.degree())
```

```myst-ansi
[0, 1, 1, 2]
```

```ipython3
nx.clustering(G)
```

```myst-ansi
{1: 0, 2: 0, 3: 0, 'spam': 0}
```

출력이 큰 일부 함수는 (노드, 값) 2-튜플을 반복합니다. 원한다면 이를 `dict` 구조에 쉽게 저장할 수 있습니다.

```ipython3
sp = dict(nx.all_pairs_shortest_path(G))
sp[3]
```

```myst-ansi
{3: [3], 1: [3, 1], 2: [3, 1, 2]}
```

지원하는 그래프 알고리즘에 대한 자세한 내용은 [알고리즘](reference/algorithms/index.md)을 참고하세요.

## 부동소수점 고려 사항

많은 NetworkX 알고리즘은 간선 가중치 같은 수치 값을 다룹니다. 입력에 부동소수점 수가 포함되면 부동소수점 산술의 제한된 정밀도 때문에 **모든 결과는 본질적으로 근사값입니다**. 이는 최단 경로, 흐름, 컷, 최소 신장 트리 같은 알고리즘에서 특히 그렇습니다. 기본적으로 최솟값이나 최댓값을 계산할 때는 언제나 해당됩니다.

예를 들면 다음과 같습니다.

```ipython3
import networkx as nx

tiny = 5e-17

G = nx.DiGraph()
G.add_edge('A', 'B', weight=0.1)
G.add_edge('B', 'C', weight=0.1)
G.add_edge('C', 'D', weight=0.1)
G.add_edge('A', 'D', weight=0.3 + tiny)

path = nx.shortest_path(G, source='A', target='D', weight='weight')
print(path)
```

```myst-ansi
['A', 'D']
```

`A -> B -> C -> D`의 총 가중치가 `0.3`인데도 `0.3 + 1e-17`인 직접 간선 `A -> D`가 선택됩니다. 이는 알고리즘이 부동소수점 수를 정확한 값으로 취급하므로 아주 작은 차이가 결과를 바꿀 수 있음을 보여 줍니다.

`0.3` 같은 일부 값은 이진수로 정확히 표현할 수 없으므로 부동소수점 산술은 직관에 어긋나는 결과를 낼 수 있습니다. 예를 들면 다음과 같습니다.

```ipython3
0.1 + 0.1 + 0.1 > 0.3
```

```myst-ansi
True
```

일반적으로 NetworkX에서 부동소수점 수를 사용할 때는 결과가 정확하지 않고 근사값이라고 예상해야 합니다. 가중치에 큰 수를 곱해 정수로 변환하면 일부 미묘한 비교 문제를 줄이는 데 도움이 될 수 있지만 완전히 없애지는 못합니다. NetworkX는 수치 비교에 허용 오차를 자동으로 적용하지 않습니다.

아래는 권장 기법을 서로 다른 정밀도 허용 오차로 사용한, 앞선 예제의 다른 버전입니다.

```ipython3
for precision in [16, 17]:
    path = nx.shortest_path(
        G,
        source='A',
        target='D',
        weight=lambda u, v, d: int(d['weight'] * 10 ** precision)
    )
    print(f"With {precision} precision digits, path is {path}")
```

```myst-ansi
With 16 precision digits, path is ['A', 'D']
With 17 precision digits, path is ['A', 'B', 'C', 'D']
```

## NetworkX 백엔드 사용하기

성능을 개선하고 기능을 추가하기 위해 별도의 서드파티 백엔드를 사용하도록 NetworkX를 구성할 수 있습니다. 백엔드는 선택 사항이고 별도로 설치하며, 사용자 코드에서 직접 또는 환경 변수를 통해 활성화할 수 있습니다.

GPU, 병렬 처리와 그 밖의 최적화를 사용해 NetworkX를 (흔히 크게) 가속하는 여러 백엔드가 있으며, 그래프 데이터베이스 통합 같은 추가 기능을 더하는 백엔드도 있습니다. 여러 백엔드를 함께 사용해 특정 시스템이나 사용 사례에 최적화된 NetworkX 런타임 환경을 구성할 수 있습니다.

참고

현재 NetworkX 안정 릴리스에서 동작하는 것으로 알려진 백엔드 목록은 [백엔드](backends.md) 절을 참고하세요.

NetworkX는 런타임에 함수 호출을 백엔드가 제공하는 해당 함수로 ***디스패치*** 하는 방식으로 백엔드를 사용합니다. 디스패치는 구성 변수를 통해 **자동으로** 이루어지거나, 함수에 하드 코딩한 인수로 **명시적으로** 이루어집니다.

### 자동 디스패치

자동 디스패치는 아마도 사용자가 NetworkX 코드에서 백엔드를 사용하는 가장 쉽고 코드에 영향을 가장 적게 주는 방법입니다. 이 기법은 특정 백엔드가 없는 시스템에서도 실행되는 이식 가능한 코드를 작성하려는 사용자나, 단순히 기존 코드를 수정하지 않고 백엔드를 사용하려는 사용자에게 유용합니다.

아래 예제는 `fast_backend`가 지원하는 모든 NetworkX 함수를 `fast_backend`라는 백엔드로 자동 디스패치하도록 NetworkX를 구성합니다.

- 애플리케이션이 사용하는 NetworkX 함수를 `fast_backend`가 지원하지 않으면 그 함수의 기본 NetworkX 구현을 사용합니다.
- 이 코드를 실행하는 시스템에 `fast_backend`가 설치되어 있지 않으면 예외가 발생합니다.

```python
bash$> NETWORKX_BACKEND_PRIORITY=fast_backend python my_script.py
```

my_script.py

```python
import networkx as nx
G = nx.karate_club_graph()
pr = nx.pagerank(G)  # runs using backend from NETWORKX_BACKEND_PRIORITY, if set
```

이에 상응하는 구성을 NetworkX `config` 전역 매개변수를 통해 코드에서 NetworkX에 직접 적용할 수 있으며, 환경 변수가 적합하지 않을 때 유용할 수 있습니다. 이는 해당 환경 변수를 재정의하므로 Python 코드에서 프로그래밍 방식으로 백엔드를 활성화할 수 있습니다. 하지만 백엔드 지정을 업데이트할 때 단순히 환경 변수를 업데이트하는 대신 코드를 조금 변경해야 할 수 있으므로, 그 대가로 이식성이 약간 떨어집니다.

```ipython3
nx.config.backend_priority = ["fast_backend"]
pr = nx.pagerank(G)
```

`NETWORKX_BACKEND_PRIORITY` 환경 변수나 `nx.config.backend_priority` 전역 구성을 사용한 자동 디스패치에서는 NetworkX가 디스패치를 시도할 우선순위대로 정렬한 여러 백엔드를 지정할 수도 있습니다.

다음 예제는 둘 다, 함수를 먼저 `fast_backend`가 지원하면 그 백엔드로 디스패치하고, `fast_backend`가 지원하지 않으면 `other_backend`로, 마지막으로 지정한 백엔드 중 어느 것도 호출을 처리할 수 없으면 기본 NetworkX 구현으로 디스패치하도록 NetworkX를 구성합니다.

```python
bash$> NETWORKX_BACKEND_PRIORITY="fast_backend,other_backend" python my_script.py
```

```ipython3
nx.config.backend_priority = ["fast_backend", "other_backend"]
```

팁

NetworkX에는 Python의 표준 로깅 메커니즘을 사용하는 디버그 로깅 호출이 포함되어 있습니다. 이를 활성화하면 사용자가 백엔드가 언제 어떻게 사용되는지 이해하는 데 도움이 됩니다.

NetworkX 모듈에서만 디버그 로깅을 활성화하려면 다음과 같이 합니다.

```python
import logging
_l = logging.getLogger("networkx")
_l.addHandler(_h:=logging.StreamHandler())
_h.setFormatter(logging.Formatter("%(levelname)s:NetworkX:%(message)s"))
_l.setLevel(logging.DEBUG)
```

전역으로 활성화하려면 다음과 같이 합니다.

```python
logging.basicConfig(level=logging.DEBUG)
```

### 명시적 디스패치

`backend=` 키워드 인수로 백엔드를 지정해 함수 호출마다 명시적으로 백엔드를 사용할 수도 있습니다. `backend=`로 백엔드를 지정하면 NetworkX가 기본 NetworkX 구현으로 폴백하지 않으므로, 이 기법을 사용하려면 백엔드가 설치되어 있어야 할 뿐 아니라 백엔드가 그 함수를 구현하고 있어야 *하기도* 합니다.

이 방법은 아마도 이식성이 가장 낮은 선택지이지만, `fast_backend`를 사용할 수 없으면 NetworkX가 예외를 발생시킨다는 장점이 있으며 이는 특정 구현이 필요한 사용자에게 유용합니다. 명시적 디스패치는 더 대화형인 경험을 제공할 수도 있으며, 시연, 실험, 디버깅에 특히 유용합니다.

```ipython3
pr = nx.pagerank(G, backend="fast_backend")
```

### 고급 디스패치 옵션

NetworkX 디스패처를 사용하면 이 튜토리얼에서 다루지 않는 매우 구체적인 방식으로 NetworkX 코드에 백엔드를 사용할 수 있습니다. 다음과 같은 주제에 대한 자세한 내용은 [백엔드](reference/backends.md) 레퍼런스 절을 참고하세요.

- 특정 함수 유형(알고리즘과 생성기)을 특정 백엔드로 디스패치하는 방식의 제어
- 디스패치와 폴백을 위한 백엔드 그래프와 NetworkX 그래프 사이의 자동 변환에 대한 세부 사항
- 그래프 변환 캐싱
- 명시적인 백엔드 그래프 인스턴스화와 백엔드 그래프 타입에 기반한 디스패치
- 그 밖의 여러 가지…

## 그래프 그리기

NetworkX는 그래프 그리기를 주목적으로 하는 패키지는 아니지만, Matplotlib을 사용한 기본 그리기와 오픈 소스 Graphviz 소프트웨어 패키지를 사용하기 위한 인터페이스가 포함되어 있습니다. 이들은 [networkx.drawing](reference/drawing.md) 모듈의 일부이며 가능하면 임포트됩니다.

먼저 Matplotlib의 plot 인터페이스를 임포트합니다(pylab도 동작합니다).

```ipython3
import matplotlib.pyplot as plt
```

`~networkx.drawing.nx_pylab` 임포트가 성공했는지 확인하려면, 대화형 디스플레이에 그릴 때 다음 중 하나를 사용해 `G`를 그립니다.

```ipython3
G = nx.petersen_graph()
subax1 = plt.subplot(121)
nx.draw(G, with_labels=True, font_weight='bold')
subax2 = plt.subplot(122)
nx.draw_shell(G, nlist=[range(5, 10), range(5)], with_labels=True, font_weight='bold')
```

![../../../networkx/_images/6dc799a44009f6e2ad339252f3075705cb520c2c9d3a1b911474b22a9fac2b61.png.webp](../../networkx/_images/6dc799a44009f6e2ad339252f3075705cb520c2c9d3a1b911474b22a9fac2b61.png.webp)

matplotlib을 대화형 모드로 사용하고 있지 않다면 다음 Matplotlib

```python
plt.show()
```

명령을 실행해야 할 수 있습니다.

```ipython3
options = {
    'node_color': 'black',
    'node_size': 100,
    'width': 3,
}
subax1 = plt.subplot(221)
nx.draw_random(G, **options)
subax2 = plt.subplot(222)
nx.draw_circular(G, **options)
subax3 = plt.subplot(223)
nx.draw_spectral(G, **options)
subax4 = plt.subplot(224)
nx.draw_shell(G, nlist=[range(5,10), range(5)], **options)
```

![../../../networkx/_images/f305b23aa928f5efc6f2efcba5555907cf98415d97310ed37e50c0cba8a25655.png.webp](../../networkx/_images/f305b23aa928f5efc6f2efcba5555907cf98415d97310ed37e50c0cba8a25655.png.webp)

추가 옵션은 [`draw_networkx()`](reference/generated/networkx.drawing.nx_pylab.draw_networkx.md#networkx.drawing.nx_pylab.draw_networkx "networkx.drawing.nx_pylab.draw_networkx")에서, 레이아웃은 [`레이아웃 모듈`](reference/drawing.md#module-networkx.drawing.layout "networkx.drawing.layout")에서 찾을 수 있습니다. [`draw_shell()`](https://networkx.org/documentation/stable/reference/generated/networkx.drawing.nx_pylab.draw_shell.html)로 여러 셸을 사용할 수 있습니다.

```ipython3
G = nx.dodecahedral_graph()
shells = [[2, 3, 4, 5, 6], [8, 1, 0, 19, 18, 17, 16, 15, 14, 7], [9, 10, 11, 12, 13]]
nx.draw_shell(G, nlist=shells, **options)
```

![../../../networkx/_images/3a91b0a9f5b733e6d0f10b0712f8f2d059010b8225056f4ecfdc852a62744bab.png.webp](../../networkx/_images/3a91b0a9f5b733e6d0f10b0712f8f2d059010b8225056f4ecfdc852a62744bab.png.webp)

그림을 파일에 저장하려면 예를 들어 다음을 사용합니다.

```pycon
>>> nx.draw(G)
>>> plt.savefig("path.png")
```

이 함수는 로컬 디렉터리의 `path.png` 파일에 씁니다. 시스템에서 Graphviz와 PyGraphviz 또는 pydot을 사용할 수 있으면 `networkx.drawing.nx_agraph.graphviz_layout`이나 `networkx.drawing.nx_pydot.graphviz_layout`을 사용해 노드 위치를 얻거나, 추가 처리를 위해 그래프를 dot 형식으로 쓸 수도 있습니다.

```pycon
>>> from networkx.drawing.nx_pydot import write_dot
>>> pos = nx.nx_agraph.graphviz_layout(G)
>>> nx.draw(G, pos=pos)
>>> write_dot(G, 'file.dot')
```

자세한 내용은 [그리기](reference/drawing.md)를 참고하세요.

## NX-Guides

NetworkX, 그래프 이론, 네트워크 분석을 더 배우는 데 관심이 있다면 [nx-guides](https://networkx.org/nx-guides/)를 살펴보세요. 여기에서 튜토리얼, 실제 응용 사례, 그래프와 네트워크 알고리즘에 대한 심층적인 탐구를 찾을 수 있습니다. 모든 자료는 공식 자료이며 NetworkX 커뮤니티가 개발하고 관리합니다.
