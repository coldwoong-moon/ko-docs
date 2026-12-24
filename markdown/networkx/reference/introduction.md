<!-- 원문: https://networkx.org/documentation/stable/reference/introduction.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 소개

NetworkX의 구조는 소스 코드의 구성에서 볼 수 있습니다. 이 패키지는 그래프 객체를 위한 클래스, 표준 그래프를 만드는 생성기, 기존 데이터세트를 읽는 입출력 루틴, 결과 네트워크를 분석하는 알고리즘, 몇 가지 기본적인 그리기 도구를 제공합니다.

NetworkX API의 대부분은 그래프 객체를 인수로 받는 함수로 제공됩니다. 그래프 객체의 메서드는 기본적인 조작과 보고로 제한됩니다. 이는 코드와 문서의 모듈성을 제공합니다. 또한 처음 접하는 사람이 패키지를 단계적으로 배우기 쉽게 합니다. 각 모듈의 소스 코드는 읽기 쉽게 작성되었으며 이 Python 코드를 읽는 것이 네트워크 알고리즘을 더 배우는 좋은 방법이지만, 문서를 충분하고 친절하게 만드는 데에도 많은 노력을 기울였습니다. 제안이나 질문이 있으면 [NetworkX Google 그룹](http://groups.google.com/group/networkx-discuss)에 가입해 연락해 주세요.

클래스의 이름은 `CamelCase`(각 단어의 시작을 대문자로)로 짓습니다. 함수, 메서드, 변수 이름은 `lower_case_underscore`(소문자를 사용하고 단어 사이의 공백을 밑줄로 표시)로 짓습니다.

## NetworkX 기초

Python을 시작한 다음 (권장하는 방법으로) networkx 모듈을 임포트합니다.

```ipython3
import networkx as nx
```

반복을 줄이기 위해 이 문서에서는 NetworkX를 이 방법으로 임포트했다고 가정합니다.

networkx를 임포트하는 데 실패하면 Python이 설치된 모듈을 찾을 수 없다는 뜻입니다. 설치 상태와 `PYTHONPATH`를 확인하세요.

다음 기본 그래프 타입을 Python 클래스로 제공합니다.

[`Graph`](classes/graph.md#networkx.Graph "networkx.Graph")

- 이 클래스는 무향 그래프를 구현합니다. 두 노드 사이의 여러 간선은 무시합니다. 노드와 자기 자신 사이의 자기 루프 간선은 허용합니다.

[`DiGraph`](classes/digraph.md#networkx.DiGraph "networkx.DiGraph")

- 유향 그래프, 즉 간선에 방향이 있는 그래프입니다. 유향 그래프에 공통된 연산을 제공합니다(Graph의 서브클래스).

[`MultiGraph`](classes/multigraph.md#networkx.MultiGraph "networkx.MultiGraph")

- 노드 쌍 사이에 여러 무향 간선을 허용하는 유연한 그래프 클래스입니다. 유연성이 추가된 만큼 성능이 어느 정도 떨어지지만 보통은 크지 않습니다.

[`MultiDiGraph`](classes/multidigraph.md#networkx.MultiDiGraph "networkx.MultiDiGraph")

- MultiGraph의 유향 버전입니다.

빈 그래프형 객체는 다음과 같이 만듭니다.

```ipython3
G = nx.Graph()
G = nx.DiGraph()
G = nx.MultiGraph()
G = nx.MultiDiGraph()
```

모든 그래프 클래스는 [해시 가능](../../python/glossary.md#term-hashable "(in Python v3.15)") 객체를 노드로 허용합니다. 해시 가능한 객체에는 문자열, 튜플, 정수 등이 있습니다. 가중치와 레이블 같은 임의의 간선 속성을 간선에 연관시킬 수 있습니다.

그래프의 내부 자료 구조는 인접 리스트 표현에 기반하며 Python [딕셔너리](glossary.md#term-dictionary) 자료 구조로 구현됩니다. 그래프 인접 구조는 Python 딕셔너리의 딕셔너리로 구현됩니다. 바깥쪽 딕셔너리는 노드를 키로 하고, 그 값은 이웃 노드를 키로 하고 그 간선에 연관된 간선 속성을 값으로 하는 딕셔너리입니다. 이 “딕셔너리의 딕셔너리” 구조 덕분에 큰 그래프에서 노드와 이웃을 빠르게 추가, 삭제, 조회할 수 있습니다. 바탕 자료 구조에는 클래스 정의의 메서드(프로그래밍 인터페이스 “API”)가 직접 접근합니다. 반면에 모든 함수는 자료 구조에 직접 작용하지 않고 오직 그 API 메서드를 통해서만 그래프형 객체를 조작합니다. 이 설계 덕분에 ‘딕셔너리의 딕셔너리’ 기반 자료 구조를 같은 메서드를 구현하는 다른 자료 구조로 대체할 수 있습니다.

## 그래프

NetworkX를 사용할 때 가장 먼저 선택할 것은 어떤 타입의 그래프 객체를 사용할지입니다. 그래프(네트워크)는 노드의 모음과, 노드의 쌍인 간선의 모음입니다. 노드나 간선에는 속성이 연관되는 경우가 많습니다. NetworkX 그래프 객체는 네트워크의 두 가지 주요 특성에 따라 여러 종류로 제공됩니다.

> - 유향: 간선에 **방향**이 있나요? 간선 쌍 \((u, v)\)의 순서가 중요한가요? 유향 그래프는 [`DiGraph`](classes/digraph.md#networkx.DiGraph "networkx.DiGraph")처럼 클래스 이름에 접두사 “Di”를 붙여 지정합니다. 많은 고전적 그래프 특성이 유향 그래프에서 다르게 정의되므로 이렇게 구분합니다.
> - 다중 간선: 각 노드 쌍 사이에 여러 간선이 허용되나요? 짐작할 수 있듯이 여러 간선에는 다른 자료 구조가 필요하지만, 재치 있는 사용자라면 이 기능을 지원하도록 간선 데이터 속성을 설계할 수도 있습니다. NetworkX는 [`MultiGraph`](classes/multigraph.md#networkx.MultiGraph "networkx.MultiGraph")처럼 접두사 “Multi”를 사용해 이런 유형의 그래프를 위한 표준 자료 구조와 인터페이스를 제공합니다.

기본 그래프 클래스의 이름은 [Graph](classes/graph.md), [DiGraph](classes/digraph.md), [MultiGraph](classes/multigraph.md), [MultiDiGraph](classes/multidigraph.md)입니다.

### 노드와 간선

그래프를 지정할 때 다음으로 선택할 것은 어떤 종류의 노드와 간선을 사용할지입니다.

네트워크의 위상에만 관심이 있다면 정수나 문자열을 노드로 사용하는 것이 합리적이며 간선 데이터는 걱정할 필요가 없습니다. 노드를 기술하는 자료 구조가 이미 있다면, 그것이 [해시 가능](../../python/glossary.md#term-hashable "(in Python v3.15)")한 경우 그 구조를 그대로 노드로 사용할 수 있습니다. 해시 가능하지 않다면 고유한 식별자로 노드를 나타내고 데이터를 [노드 속성](glossary.md#term-node-attribute)으로 할당할 수 있습니다.

간선에는 데이터가 연관되는 경우가 많습니다. 임의의 데이터를 [간선 속성](glossary.md#term-edge-attribute)으로 간선에 연관시킬 수 있습니다. 데이터가 수치이고 *가중* 그래프를 나타내려는 의도라면 속성에 ‘weight’ 키워드를 사용하세요. 데이크스트라 최단 경로 알고리즘 같은 일부 그래프 알고리즘은 기본적으로 이 속성 이름을 사용해 각 간선의 가중치를 얻습니다.

간선을 추가할 때 키워드/값 쌍을 사용해 간선에 속성을 할당할 수 있습니다. 속성의 이름에는 어떤 키워드든 사용할 수 있으며, 이후 그 속성 키워드로 간선 데이터를 조회할 수 있습니다.

노드와 간선을 인코딩하는 방법, 그리고 무향 그래프인지 유향 그래프인지와 다중 간선이 있는지를 정했다면 네트워크를 만들 준비가 된 것입니다.

## 그래프 만들기

NetworkX 그래프 객체는 세 가지 방법 중 하나로 만들 수 있습니다.

- 그래프 생성기: 네트워크 위상을 만드는 표준 알고리즘.
- 기존 소스(보통 파일)에서 데이터 가져오기.
- 간선과 노드를 명시적으로 추가하기.

노드/간선의 명시적인 추가와 제거가 가장 설명하기 쉽습니다. 각 그래프 객체는 그래프를 조작하는 메서드를 제공합니다. 예를 들면 다음과 같습니다.

```ipython3
G = nx.Graph()
G.add_edge(1, 2)  # default edge data=1
G.add_edge(2, 3, weight=0.9)  # specify edge data
```

간선 속성은 무엇이든 될 수 있습니다.

```ipython3
import math
G.add_edge('y', 'x', function=math.cos)
G.add_node(math.cos)  # any hashable can be a node
```

한 번에 많은 간선을 추가할 수 있습니다.

```ipython3
elist = [(1, 2), (2, 3), (1, 4), (4, 2)]
G.add_edges_from(elist)
elist = [('a', 'b', 5.0), ('b', 'c', 3.0), ('a', 'c', 1.0), ('c', 'd', 7.3)]
G.add_weighted_edges_from(elist)
```

더 많은 예제는 [튜토리얼](../tutorial.md)을 참고하세요.

합집합과 교집합 같은 몇 가지 기본적인 그래프 연산은 [연산자 모듈](algorithms/operators.md#operators) 문서에 설명되어 있습니다.

[`binomial_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.binomial_graph.html)와 [`erdos_renyi_graph()`](generated/networkx.generators.random_graphs.erdos_renyi_graph.md#networkx.generators.random_graphs.erdos_renyi_graph "networkx.generators.random_graphs.erdos_renyi_graph") 같은 그래프 생성기는 [그래프 생성기](generators.md#generators) 하위 패키지에서 제공합니다.

GML, GraphML, 간선 리스트 텍스트 파일 같은 형식에서 네트워크 데이터를 가져오는 방법은 [그래프 읽기와 쓰기](readwrite/index.md#readwrite) 하위 패키지를 참고하세요.

## 그래프 보고

클래스 뷰는 노드, 이웃, 간선, 차수에 대한 기본적인 보고를 제공합니다. 이 뷰는 멤버십 조회와 데이터 속성 조회뿐 아니라 이들에 대한 반복도 제공합니다. 뷰는 그래프 자료 구조를 참조하므로 그래프의 변경이 뷰에 반영됩니다. 이는 Python 3의 딕셔너리 뷰와 비슷합니다. 반복하는 동안 그래프를 변경하려면 `for e in list(G.edges):`처럼 해야 합니다. 뷰는 합집합과 교집합 같은 집합형 연산은 물론, `G.edges[u, v]['color']`와 `for e, datadict in G.edges.items():`를 사용한 데이터 속성의 딕셔너리형 조회와 반복도 제공합니다. `G.edges.items()` 메서드와 `G.edges.values()` 메서드는 python 딕셔너리에서 익숙한 것입니다. 또한 `G.edges.data()`는 특정 속성에 대한 반복을 제공합니다. 예: `for e, e_color in G.edges.data('color'):`.

간선이라는 기본적인 그래프 관계는 두 가지 방법으로 얻을 수 있습니다. 노드의 이웃을 찾을 수도 있고 간선을 찾을 수도 있습니다. 농담 삼아 노드/이웃에 집중하는 사람을 노드 중심적, 간선에 집중하는 사람을 간선 중심적이라고 부릅니다. NetworkX의 설계자는 노드 중심적인 경향이 있으며 간선을 노드 사이의 관계로 봅니다. 이는 `G[u]`가 이웃(인접)을 제공하고 간선 조회는 `G.edges[u, v]`로 하는 조회 표기의 선택에서 볼 수 있습니다. 희소 그래프를 위한 대부분의 자료 구조는 본질적으로 인접 리스트이므로 이 관점에 맞습니다. 물론 결국에는 그래프를 어떤 방식으로 살펴보든 별로 중요하지 않습니다. `G.edges`는 무향 간선의 중복 표현을 제거하지만, 모든 노드에 대한 이웃 보고는 자연스럽게 두 방향을 모두 보고합니다.

간선, 이웃, 차수보다 복잡한 특성은 함수로 제공합니다. 예를 들어 `nx.triangles(G, n)`는 노드 n을 정점으로 포함하는 삼각형의 수를 제공합니다. 이 함수는 코드와 문서에서 [알고리즘](algorithms/index.md#algorithms)이라는 용어 아래에 모여 있습니다.

## 알고리즘

NetworkX는 많은 그래프 알고리즘을 제공합니다. 여기에는 최단 경로, 너비 우선 탐색([순회](algorithms/traversal.md#traversal) 참고), 군집화 알고리즘과 동형 사상 알고리즘 등이 있습니다. 아직 개발하지 않은 알고리즘도 많습니다. 다른 사람에게 유용할 수 있는 그래프 알고리즘을 구현했다면 [NetworkX Google 그룹](http://groups.google.com/group/networkx-discuss)이나 GitHub [개발자 영역](https://github.com/networkx/networkx)을 통해 알려 주세요.

예를 들어 다음은 데이크스트라 알고리즘을 사용해 가중 최단 경로를 찾는 코드입니다.

```ipython3
G = nx.Graph()
e = [('a', 'b', 0.3), ('b', 'c', 0.9), ('a', 'c', 0.5), ('c', 'd', 1.2)]
G.add_weighted_edges_from(e)
print(nx.dijkstra_path(G, 'a', 'd'))
```

```myst-ansi
['a', 'c', 'd']
```

## 그리기

NetworkX는 네트워크 그리기 도구로 설계되지는 않았지만, 그리기 패키지에 대한 간단한 인터페이스와 몇 가지 간단한 레이아웃 알고리즘을 제공합니다. (권장하는) pygraphviz 패키지나 pydot 인터페이스를 통해 dot과 neato 같은 훌륭한 Graphviz 레이아웃 도구와 연동합니다. 그리기는 외부 프로그램이나 Matplotlib Python 패키지를 사용해 할 수 있습니다. 대화형 GUI 인터페이스도 가능하지만 제공하지는 않습니다. 그리기 도구는 [그리기](drawing.md#drawing) 모듈에서 제공합니다.

기본 그리기 함수는 본질적으로 딕셔너리로 제공한 위치나 레이아웃 함수로 계산한 위치를 사용해 노드를 산점도에 배치합니다. 간선은 그 점 사이의 선입니다.

```ipython3
import matplotlib.pyplot as plt
G = nx.cubical_graph()
subax1 = plt.subplot(121)
nx.draw(G)   # default spring_layout
subax2 = plt.subplot(122)
nx.draw(G, pos=nx.circular_layout(G), node_color='r', edge_color='b')
```

![../../../../networkx/_images/886f099805707a51a8198cfdc4851f56339a3c1ca18d53a9e4dff390dfb0322b.png.webp](../../../networkx/_images/886f099805707a51a8198cfdc4851f56339a3c1ca18d53a9e4dff390dfb0322b.png.webp)

더 많은 아이디어는 [예제](../auto_examples/index.md)를 참고하세요.

## 자료 구조

NetworkX는 “딕셔너리의 딕셔너리의 딕셔너리”를 기본 네트워크 자료 구조로 사용합니다. 이 구조는 큰 희소 네트워크에 대해 합리적인 저장 공간으로 빠른 조회를 가능하게 합니다. 키는 노드이므로 `G[u]`는 이웃을 키로 하고 간선 속성 딕셔너리를 값으로 하는 인접 딕셔너리를 반환합니다. 인접 자료 구조의 뷰는 `for node, nbrsdict in G.adj.items():`처럼 딕셔너리형 객체 `G.adj`로 제공됩니다. 표현식 `G[u][v]`는 간선 속성 딕셔너리 자체를 반환합니다. 리스트의 딕셔너리도 가능했겠지만, 간선을 빠르게 찾거나 간선 데이터를 편리하게 저장할 수는 없습니다.

딕셔너리의 딕셔너리의 딕셔너리 자료 구조의 장점은 다음과 같습니다.

- 딕셔너리 조회 두 번으로 간선을 찾고 제거할 수 있습니다.
- 희소 저장 방식에서 조회가 빠르므로 “리스트”보다 낫습니다.
- 간선에 데이터를 붙일 수 있으므로 “집합”보다 낫습니다.
- `G[u][v]`는 간선 속성 딕셔너리를 반환합니다.
- `n in G`는 노드 `n`이 그래프 `G`에 있는지 검사합니다.
- `for n in G:`는 그래프를 반복합니다.
- `for nbr in G[n]:`은 이웃을 반복합니다.

예를 들어 다음은 간선 \((A, B)\)와 \((B, C)\)가 있는 무향 그래프의 표현입니다.

```ipython3
G = nx.Graph()
G.add_edge('A', 'B')
G.add_edge('B', 'C')
print(G.adj)
```

```myst-ansi
{'A': {'B': {}}, 'B': {'A': {}, 'C': {}}, 'C': {'B': {}}}
```

자료 구조는 기본 그래프 클래스마다 조금씩 달라집니다. DiGraph에는 딕셔너리의 딕셔너리의 딕셔너리 구조가 두 개 제공되며, 하나는 후속 노드(`G.succ`)를 위한 것이고 다른 하나는 선행 노드(`G.pred`)를 위한 것입니다. MultiGraph/MultiDiGraph에는 딕셔너리의 딕셔너리의 딕셔너리의 딕셔너리 [[1]](#turtles)를 사용하며, 여기서 세 번째 딕셔너리는 간선 키 식별자를 키로 하고 두 노드 사이의 그 간선에 대한 간선 속성을 담은 네 번째 딕셔너리를 값으로 합니다.

그래프는 간선 데이터 속성에 대해 인접과 간선이라는 두 가지 인터페이스를 제공합니다. 따라서 `G[u][v]['width']`는 `G.edges[u, v]['width']`와 같습니다.

```ipython3
G = nx.Graph()
G.add_edge(1, 2, color='red', weight=0.84, size=300)
print(G[1][2]['size'])
print(G.edges[1, 2]['color'])
```

```myst-ansi
300
red
```

각주

---

[[1](#id1)]

“끝까지 내려가도 딕셔너리뿐입니다.”
