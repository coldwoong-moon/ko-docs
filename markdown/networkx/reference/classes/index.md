<!-- 원문: https://networkx.org/documentation/stable/reference/classes/index.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 그래프 타입

NetworkX는 그래프를 저장하기 위한 자료 구조와 메서드를 제공합니다.

모든 NetworkX 그래프 클래스는 (해시 가능한) Python 객체를 노드로 허용하며, 모든 Python 객체를 간선 속성으로 할당할 수 있습니다.

그래프 클래스의 선택은 나타내려는 그래프의 구조에 따라 달라집니다.

## 어떤 그래프 클래스를 사용해야 하나요?

| Networkx 클래스 | 타입 | 자기 루프 허용 | 평행 간선 허용 |
| --- | --- | --- | --- |
| Graph | 무향 | 예 | 아니요 |
| DiGraph | 유향 | 예 | 아니요 |
| MultiGraph | 무향 | 예 | 예 |
| MultiDiGraph | 유향 | 예 | 예 |

## 기본 그래프 타입

- [Graph: 자기 루프가 있는 무향 그래프](graph.md)
  - [개요](graph.md#overview)
  - [메서드](graph.md#methods)
- [DiGraph: 자기 루프가 있는 유향 그래프](digraph.md)
  - [개요](digraph.md#overview)
  - [메서드](digraph.md#methods)
- [MultiGraph: 자기 루프와 평행 간선이 있는 무향 그래프](multigraph.md)
  - [개요](multigraph.md#overview)
  - [메서드](multigraph.md#methods)
- [MultiDiGraph: 자기 루프와 평행 간선이 있는 유향 그래프](multidigraph.md)
  - [개요](multidigraph.md#overview)
  - [메서드](multidigraph.md#methods)

참고

NetworkX는 `dicts`를 사용해 그래프의 노드와 이웃을 저장합니다. 따라서 기반 그래프 클래스에서 노드와 간선을 보고하는 방식은 버전과 플랫폼에 따라 반드시 일관되지는 않을 수 있습니다. 하지만 CPython에서는 3.6 이후 버전에서 플랫폼과 버전에 관계없이 일관됩니다.

## 그래프 뷰

부분 그래프, 역방향, 유향, 무향으로서의 그래프 뷰입니다.

일부 알고리즘에서는 노드나 간선 일부를 제외하도록 그래프를 일시적으로 변형하는 것이 편리합니다. 제거했다가 다시 추가하는 것보다 뷰를 통해 하는 편이 낫습니다. 다른 알고리즘에서는 유향 간선을 뒤집거나 유향 그래프를 무향 그래프로 취급하는 등 그래프를 일시적으로 변형하는 것이 편리합니다. 이 모듈은 그런 그래프 뷰를 제공합니다.

결과 뷰는 본질적으로 원래 그래프 객체의 데이터를 보고하는 읽기 전용 그래프입니다. 바탕이 되는 그래프 객체를 가리키는 G._graph 어트리뷰트를 제공합니다.

참고: 그래프 뷰는 그래프처럼 보이므로 뷰의 뷰의 뷰 같은 사슬이 만들어질 수 있습니다. 뷰가 약 15개 중첩되면 매우 느려지므로 사슬에 주의하세요. 그래프 클래스에서 만든 노드 유도 부분 그래프라는 흔하고 간단한 경우에는, 부분 그래프의 부분 그래프가 아니라 원래 그래프의 부분 그래프를 직접 반환하여 사슬을 단축합니다. 중간 부분 그래프의 간선 필터를 방해하지 않도록 주의합니다. 일반적으로 사슬을 단축하는 방법을 정하는 것은 까다로우며, 유도 부분 그래프보다 restricted_views에서 훨씬 어렵습니다. 사슬을 피하려면 .copy()를 사용하는 것이 가장 쉬운 경우가 많습니다.

|  |  |
| --- | --- |
| [`generic_graph_view`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.graphviews.generic_graph_view.html)(G[, create_using]) | `G`의 읽기 전용 뷰를 반환합니다. |
| [`subgraph_view`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.graphviews.subgraph_view.html)(G, *[, filter_node, filter_edge]) | 노드와 간선에 필터를 적용한 `G`의 뷰입니다. |
| [`reverse_view`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.graphviews.reverse_view.html)(G) | 간선 방향을 뒤집은 `G`의 뷰입니다. |

## 코어 뷰

중첩된 매핑(예: 딕셔너리의 딕셔너리) 같은 핵심 자료 구조의 뷰입니다. 이 `Views`는 뷰 전체 또는 중첩된 매핑의 일부 층을 읽기 전용으로 만들어 요소 접근을 제한하는 경우가 많습니다.

|  |  |
| --- | --- |
| [`AtlasView`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.AtlasView.html)(d) | AtlasView는 매핑의 읽기 전용 매핑입니다. |
| [`AdjacencyView`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.AdjacencyView.html)(d) | AdjacencyView는 맵의 맵의 읽기 전용 맵입니다. |
| [`MultiAdjacencyView`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.MultiAdjacencyView.html)(d) | MultiAdjacencyView는 맵의 맵의 맵의 읽기 전용 맵입니다. |
| [`UnionAtlas`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.UnionAtlas.html)(succ, pred) | 두 아틀라스(딕셔너리의 딕셔너리)의 읽기 전용 합집합입니다. |
| [`UnionAdjacency`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.UnionAdjacency.html)(succ, pred) | 딕셔너리 인접의 읽기 전용 합집합으로, 맵의 맵의 맵입니다. |
| [`UnionMultiInner`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.UnionMultiInner.html)(succ, pred) | MultiAdjacency의 두 안쪽 딕셔너리의 읽기 전용 합집합입니다. |
| [`UnionMultiAdjacency`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.UnionMultiAdjacency.html)(succ, pred) | 두 딕셔너리 MultiAdjacency의 읽기 전용 합집합입니다. |
| [`FilterAtlas`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.FilterAtlas.html)(d, NODE_OK) | 노드에 대한 필터링 기준이 있는, 매핑의 읽기 전용 매핑입니다. |
| [`FilterAdjacency`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.FilterAdjacency.html)(d, NODE_OK, EDGE_OK) | 노드와 간선에 대한 필터링 기준이 있는, 매핑의 읽기 전용 매핑입니다. |
| [`FilterMultiInner`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.FilterMultiInner.html)(d, NODE_OK, EDGE_OK) | 노드와 간선에 대한 필터링 기준이 있는, 매핑의 읽기 전용 매핑입니다. |
| [`FilterMultiAdjacency`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.coreviews.FilterMultiAdjacency.html)(d, NODE_OK, EDGE_OK) | 노드와 간선에 대한 필터링 기준이 있는, 매핑의 읽기 전용 매핑입니다. |

## 보고 뷰

뷰 클래스는 그래프의 노드, 간선, 차수에 대한 “뷰”를 제공합니다.

딕셔너리와 마찬가지로, 뷰를 반복하는 동안에는 그래프를 업데이트하지 않아야 합니다. 뷰는 여러 번 반복할 수 있습니다.

뷰는 빠르게 만들 수 있는 읽기 전용 이터러블 컨테이너이고, 실시간이며(그래프의 변경을 반영함), 모든 기본 그래프 클래스에 대해 파이썬다운 접근 패턴을 제공합니다.

- 노드와 간선에 대한 집합과 같은 멤버십 검사와 집합 연산(`n in G.nodes`, `G.nodes & H.nodes`, `(u, v) in G.edges`)
- 반복(`for n in G.nodes`, `for u, v in G.edges`)
- 매핑 방식의 조회(`G.nodes[n]`은 노드 속성 딕셔너리를, `G.edges[u, v]`는 간선 속성 딕셔너리를 반환)
- `.data(...)`를 통한 데이터 필터링 반복과 `list(...)` 또는 `dict(...)`를 통한 구체적인 컨테이너로의 변환

결과로 얻은 속성 딕셔너리는 `G.edges[3, 4]['color'] = 'red'`처럼 쓸 수 있습니다. 차수 뷰에서는 단일 노드의 차수 값을 조회할 수 있습니다. `weight` 인수로 가중 차수를 지원합니다.

### NodeView

`V = G.nodes`(또는 `V = G.nodes()`)를 사용하면 `len(V)`, `n in V`, `G.nodes & H.nodes` 같은 집합 연산, 그리고 `dd`가 노드 데이터 딕셔너리인 `dd = G.nodes[n]`을 사용할 수 있습니다. 기본적으로 노드를 반복합니다.

### NodeDataView

`(node, data)` 쌍을 반복하려면 `G.nodes()`의 인수를 사용해 DataView를 만드세요. 예: `DV = G.nodes(data='color', default='red')`. DataView는 `for n, color in DV`처럼 반복하며 `(n, 'red') in DV`도 사용할 수 있습니다. `DV = G.nodes(data=True)`를 사용하면 DataView가 전체 데이터 딕셔너리를 쓰기 가능한 형태로 사용하며, `(n, {'color': 'red'}) in VD`처럼 포함 여부도 검사할 수 있습니다. DataView는 데이터 속성이 해시 가능할 때 집합 연산을 허용합니다.

### DegreeView

`V = G.degree`를 사용하면 `(node, degree)` 쌍을 반복할 수 있고 `deg = V[n]`처럼 조회할 수도 있습니다. DegreeView에는 진입/진출/유향/다중을 위한 여러 종류가 있습니다. 유향 그래프에서 `G.degree`는 들어오는 간선과 나가는 간선을 모두 셉니다. `G.out_degree`와 `G.in_degree`는 특정 방향만 셉니다. 간선 데이터 속성을 사용한 가중 차수는 `V = G.degree(weight='attr_name')`으로 제공되며, 속성 이름이 담긴 어떤 문자열이든 사용할 수 있습니다. 기본값은 `weight=None`입니다. 차수에는 집합 연산이 구현되어 있지 않으므로 NodeView를 사용하세요.

`nbunch` 인수는 반복을 nbunch에 있는 노드로 제한합니다. nbunch를 지정하더라도 DegreeView에서는 여전히 모든 노드를 조회할 수 있습니다.

### EdgeView

`V = G.edges` 또는 `V = G.edges()`를 사용하면 간선을 반복하는 것은 물론 `e in V`, 집합 연산, 간선 데이터 조회 `dd = G.edges[2, 3]`도 사용할 수 있습니다. Graph/DiGraph에서는 2-튜플 `(u, v)`를 반복합니다. 다중 그래프에서는 간선의 3-튜플 `(u, v, key)`가 기본이지만 `V = G.edges(keys=False)`로 2-튜플을 얻을 수 있습니다.

유향 그래프의 집합 연산은 간선을 2-튜플의 집합으로 취급합니다. 무향 그래프에서 2-튜플은 간선의 고유한 표현이 아닙니다. 비교하는 집합에 간선의 표현이 고유하게 들어 있는 한 집합 연산은 예상대로 동작합니다. 하지만 다른 집합에 `(0, 1)`과 `(1, 0)`이 모두 있으면 집합 연산의 결과에 같은 간선의 두 표현이 모두 포함될 수 있습니다.

### EdgeDataView

간선 데이터는 보통 EdgeView를 호출해 만드는 EdgeDataView를 사용해 보고할 수 있습니다: `DV = G.edges(data='weight', default=1)`. EdgeDataView는 간선 튜플에 대한 반복과 멤버십 확인을 허용하지만 집합 연산은 허용하지 않습니다.

반복은 `data`와 `default`, 그리고 다중 그래프의 경우 `keys`에 따라 달라집니다. `data is False`(기본값)이면 2-튜플 `(u, v)`를 반복합니다. `data is True`이면 3-튜플 `(u, v, datadict)`를 반복합니다. 그 밖의 경우에는 `(u, v, datadict.get(data, default))`를 반복합니다. 다중 그래프에서 `keys is True`이면 `u, v`를 `u, v, key`로 바꾸어 3-튜플과 4-튜플을 만듭니다.

`nbunch` 인수는 간선을 nbunch에 있는 노드에 접하는 간선으로 제한합니다.

### 흔한 사용 패턴

#### NodeView / NodeDataView

- 멤버십 검사나 집합과 같은 연산이 필요할 때, 또는 `G.nodes[n]`으로 노드의 속성 딕셔너리를 조회할 때 `G.nodes`를 사용하세요.
- 노드/데이터 쌍을 반복하거나 모든 노드에서 단일 속성을 추출하려면 `G.nodes(data=...)` 또는 `G.nodes.data(attr_name, default=...)`를 사용하세요.
- 노드를 반복하려면 `list(G)` 또는 `for node in G:`를 사용하세요.

예제:

```python
>>> G = nx.path_graph(3)
>>> list(G.nodes)
[0, 1, 2]
>>> G.add_node(3, color="red")
>>> list(G.nodes.data("color", default=None))
[(0, None), (1, None), (2, None), (3, 'red')]
```

#### EdgeView / EdgeDataView

- 간선을 반복하거나 멤버십을 검사하려면 `G.edges`를 사용하세요.
- 데이터와 함께 간선을 반복하거나, 노드 집합에 접하는 간선으로 제한하거나, 다중 그래프의 키를 포함하려면 `G.edges(data=...)` 또는 `G.edges(nbunch=..., data=..., keys=...)`를 호출하세요.

참고

`G.edges()`를 반복하면 다중 그래프에서도 노드 쌍을 2-튜플로 산출합니다. `G.edges`를 반복하면 다중 그래프에서는 3-튜플을, 그 밖에는 2-튜플을 산출합니다. `G.edges(keys=True, data=True)`를 사용해 다중 그래프에서 4-튜플 `(u, v, key, data)`를 받을 수도 있습니다.

예제:

```python
>>> G = nx.Graph()
>>> G.add_edge(0, 1, weight=3)
>>> list(G.edges(data="weight", default=1))
[(0, 1, 3)]
```

#### DegreeView

- `(node, degree)` 쌍을 반복하거나 `G.degree[n]`으로 단일 노드를 조회하려면 `G.degree`를 사용하세요.
- 함수 인터페이스 `G.degree(nbunch=..., weight=...)`에서는 다음을 사용할 수 있습니다. * `weight="attr"`: 지정한 간선 속성을 사용해 가중 차수를 계산, * `nbunch`: 직접 조회는 여전히 허용하면서 반복을 노드의 부분 집합으로 제한.

예제:

```python
>>> G = nx.cycle_graph(4)
>>> dict(G.degree())
{0: 2, 1: 2, 2: 2, 3: 2}
>>> G.degree[0]
2
>>> # Add an edge with a weight attribute and compute weighted degrees:
>>> G.add_edge(0, 1, weight=5)
>>> dict(G.degree(weight="weight"))
{0: 6, 1: 6, 2: 2, 3: 2}
```

### 차수 계산

NetworkX는 각 노드의 차수 값을 영구적으로 저장하지 않습니다. 대신 요청을 받으면 노드의 이웃 딕셔너리를 조사하고 필요에 따라 간선 속성을 세거나 합산하여 차수를 계산합니다. 다중 그래프에서는 각 이웃의 키 딕셔너리를 훑고, 가중 차수에서는 요청한 간선 속성 값을 합산합니다.

차수를 계산하려면 인접 구조에 접근해야 하므로, 일부 응용에서는 반복적인 재계산을 피하기 위해 차수 값을 별도의 딕셔너리에 캐시합니다.

```python
>>> G_degree = dict(G.degree)   # make a cached snapshot of degrees
```

차수를 캐시했다면 간선을 수정할 때 캐시한 딕셔너리도 업데이트하세요.

### 성능과 함정

- 뷰는 **읽기 전용** 래퍼이며 그래프 데이터를 복사하지 않습니다. 안정적인 스냅샷이 필요하면(예: 반복하면서 그래프를 수정하려는 경우) `list(view)` 또는 `dict(view)`를 사용해 뷰를 구체화하세요.
- 뷰를 반복하는 동안에는 그래프를 수정하지 마세요(딕셔너리를 반복할 때와 같은 규칙).
- 전체 속성 딕셔너리를 반환하는 DataView는 쓰기 가능한 딕셔너리를 노출합니다(이 딕셔너리를 수정하면 바탕 그래프의 속성이 수정됩니다). 의도적으로만 사용하세요.
- 무향 그래프의 간선 집합 연산은 2-튜플 표현을 사용합니다. `(u, v)`와 `(v, u)`가 모두 있을 수 있는 집합을 비교할 때는 주의하세요.
- `weight`를 사용한 DegreeView는 간선 속성을 합산하므로 비가중 차수 계산보다 비용이 더 클 수 있습니다.
- `G`가 바뀌지 않고 차수를 여러 번 조회해야 한다면 `degrees = dict(G.degree)`를 사용해 미리 계산한 차수를 저장하세요.

|  |  |
| --- | --- |
| [`NodeView`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.reportviews.NodeView.html)(graph) | NetworkX Graph의 G.nodes 역할을 하는 NodeView 클래스입니다. |
| [`NodeDataView`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.reportviews.NodeDataView.html)(nodedict[, data, default]) | NetworkX Graph의 노드를 위한 DataView 클래스입니다. |
| [`EdgeView`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.reportviews.EdgeView.html)(G) | Graph의 간선을 위한 EdgeView 클래스입니다. |
| [`EdgeDataView`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.reportviews.EdgeDataView.html)(viewer[, nbunch, data, default]) | Graph의 간선을 위한 EdgeDataView 클래스입니다. |
| [`DegreeView`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.reportviews.DegreeView.html)(G[, nbunch, weight]) | NetworkX Graph의 G.degree 역할을 하는 DegreeView 클래스입니다. |

## 필터

참고

필터를 뷰와 함께 사용해 뷰를 제한(또는 확장)할 수 있습니다. 노드를 필터링할 수도 있고 간선을 필터링할 수도 있습니다. 이 예제는 새 필터를 만드는 데 도움을 주기 위한 것입니다. 어쩌면 필요한 모든 필터가 이미 들어 있을 수도 있습니다.

노드와 간선의 집합을 숨기거나 보여 주는 필터 팩토리입니다.

이 필터는 `SubGraph`를 만들 때 사용하는 함수를 반환합니다.

|  |  |
| --- | --- |
| [`no_filter`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.no_filter.html)(*items) | 항상 True로 평가되는 필터 함수를 반환합니다. |
| [`hide_nodes`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.hide_nodes.html)(nodes) | 특정 노드를 숨기는 필터 함수를 반환합니다. |
| [`hide_edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.hide_edges.html)(edges) | 특정 무향 간선을 숨기는 필터 함수를 반환합니다. |
| [`hide_diedges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.hide_diedges.html)(edges) | 특정 유향 간선을 숨기는 필터 함수를 반환합니다. |
| [`hide_multidiedges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.hide_multidiedges.html)(edges) | 특정 다중 유향 간선을 숨기는 필터 함수를 반환합니다. |
| [`hide_multiedges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.hide_multiedges.html)(edges) | 특정 다중 무향 간선을 숨기는 필터 함수를 반환합니다. |
| [`show_nodes`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.show_nodes.html)(nodes) | 특정 노드를 보여 주는 필터 클래스입니다. |
| [`show_edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.show_edges.html)(edges) | 특정 무향 간선을 보여 주는 필터 함수를 반환합니다. |
| [`show_diedges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.show_diedges.html)(edges) | 특정 유향 간선을 보여 주는 필터 함수를 반환합니다. |
| [`show_multidiedges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.show_multidiedges.html)(edges) | 특정 다중 유향 간선을 보여 주는 필터 함수를 반환합니다. |
| [`show_multiedges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.filters.show_multiedges.html)(edges) | 특정 다중 무향 간선을 보여 주는 필터 함수를 반환합니다. |
