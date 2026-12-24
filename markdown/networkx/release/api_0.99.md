<!-- 원문: https://networkx.org/documentation/stable/release/api_0.99.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 0.99

릴리스 날짜: 2008년 11월 18일

<https://networkx.lanl.gov/trac/timeline> 을 참고하세요

## 새 기능

이 릴리스에는 그래프 API 일부에 중요한 변경이 있습니다. <http://networkx.lanl.gov/reference/api_changes.html> 을 참고하세요

> - Graph 및 DiGraph 클래스가 기본적으로 가중 그래프를 사용하도록 업데이트했습니다. 성능과 코드의 단순성을 위해 API를 변경했습니다.
> - 새 MultiGraph 및 MultiDiGraph 클래스(XGraph와 XDiGraph를 대체)
> - Sphinx 문서 시스템을 사용하도록 업데이트했습니다 <http://networkx.lanl.gov/>
> - 개발자 사이트는 <https://networkx.lanl.gov/trac/> 입니다
> - 실험적인 LabeledGraph와 LabeledDiGraph
> - 패키지와 파일 배치를 하위 디렉터리로 옮겼습니다.

## 버그 수정

> - draw_graphviz의 root= 옵션을 올바르게 처리합니다

## 예제

> - networkx-0.99 API에서 동작하도록 업데이트했습니다
> - 그리기 예제가 이제 matplotlib.pyplot 인터페이스를 사용합니다
> - 많은 예제의 그림을 개선했습니다
> - 새 예제 - <http://networkx.lanl.gov/examples/> 를 참고하세요

networkx-0.99 버전은 networkx-1.0 바로 앞의 릴리스입니다. 이것이 NetworkX의 큰 변경임을 (우리의 특이한 버전 번호 체계로) 나타내기 위해 버전을 0.37에서 0.99로 올렸습니다.

성능, 기능, 명확성을 개선하기 위해 아래에 자세히 설명한 몇 가지 중요한 변경을 NetworkX에 적용했습니다.

버전 0.99에는 Python 2.4 이상이 필요합니다.

의견과 질문은 networkx-discuss 메일링 리스트로 보내 주세요. <http://groups.google.com/group/networkx-discuss>

## 기본 클래스의 변경 사항

가장 중요한 변경은 그래프 클래스에 있습니다. Graph()와 DiGraph() 클래스가 선택적으로 간선 데이터를 허용하도록 다시 설계했습니다. 이 변경으로 Graph와 DiGraph는 가중 그래프를 자연스럽게 표현하고 간선에 임의의 정보를 담을 수 있습니다.

> - Graph와 DiGraph는 모두 선택적 인수 weighted=True|False를 받습니다. weighted=True이면 그래프에 숫자 간선 데이터(기본값 1)가 있다고 가정합니다. 이전 버전의 Graph와 DiGraph 클래스는 데이터로 Python None을 사용했습니다(None은 지금도 간선 데이터로 허용됩니다).
> - Graph와 DiGraph 클래스는 이제 자기 루프를 허용합니다.
> - XGraph와 XDiGraph 클래스는 제거되고 MultiGraph와 MultiDiGraph로 대체되었습니다. MultiGraph와 MultiDiGraph는 선택적으로 두 노드 사이의 평행(다중) 간선을 허용합니다.

이전 클래스와 새 클래스의 대응은 다음과 같습니다:

```python
- Graph -> Graph (self loops allowed now, default edge data is 1)
- DiGraph -> DiGraph (self loops allowed now, default edge data is 1)
- XGraph(multiedges=False) -> Graph
- XGraph(multiedges=True) -> MultiGraph
- XDiGraph(multiedges=False) -> DiGraph
- XDiGraph(multiedges=True) -> MultiDiGraph
```

## 변경된 메서드

### edges()

> 새 키워드 data=True|False는 2-튜플 (u,v)를 반환할지(False) 3-튜플 (u,v,d)를 반환할지(True) 결정합니다.

### delete_node()

> 이제 권장되는 이름은 remove_node()입니다.

### delete_nodes_from()

> 그래프에 없는 노드를 삭제하려고 해도 더 이상 예외가 발생하지 않습니다. 이제 권장되는 이름은 remove_nodes_from()입니다.

### delete_edge()

> 이제 그래프에 없는 간선을 삭제하려고 하면 예외가 발생합니다. 이제 권장되는 이름은 remove_edge()입니다.

### delete_edges_from()

> 이제 권장되는 이름은 remove_edges_from()입니다.

### add_edge()

> add_edge() 메서드는 더 이상 간선 튜플 (u,v)를 직접 받지 않습니다. 튜플을 개별 노드로 언패킹해야 합니다.
>
> ```python
> >>> import networkx as nx
> >>> u='a'
> >>> v='b'
> >>> e=(u,v)
> >>> G=nx.Graph()
> ```
>
> 이전
>
> ```python
> >>> # G.add_edge((u,v))  # or G.add_edge(e)
> ```
>
> 새 코드
>
> ```python
> >>> G.add_edge(*e) # or G.add_edge(*(u,v))
> ```
>
> * 연산자는 인수 목록에서 간선 튜플을 언패킹합니다.
>
> 이제 add_edge에는 기본(data=1) 간선 데이터를 설정하는 data 키워드 매개변수가 있습니다.
>
> ```python
> >>> # G.add_edge('a','b','foo')  # add edge with string "foo" as data
> >>> # G.add_edge(1,2,5.0)  # add edge with float 5 as data
> ```

### add_edges_from()

> 이제 2-튜플 (u,v)나 3-튜플 (u,v,data), 또는 둘을 섞은 리스트나 이터레이터를 받을 수 있습니다.
>
> 이제 간선 리스트에서 2-튜플인 간선의 간선 데이터를 설정하는 data 키워드 매개변수(기본값 1)가 있습니다.

### has_edge()

> has_edge() 메서드는 더 이상 간선 튜플 (u,v)를 직접 받지 않습니다. 튜플을 개별 노드로 언패킹해야 합니다.
>
> 이전:
>
> ```python
> >>> # G.has_edge((u,v))  # or has_edge(e)
> ```
>
> 새 코드:
>
> ```python
> >>> G.has_edge(*e) # or has_edge(*(u,v))
> True
> ```
>
> * 연산자는 인수 목록에서 간선 튜플을 언패킹합니다.

### get_edge()

> 이제 간선을 찾지 못했을 때 반환할 값을 지정하는 키워드 인수 “default”가 있습니다. 지정하지 않으면 간선을 찾지 못했을 때 예외가 발생합니다.
>
> 간선 (u,v)의 간선 데이터를 얻는 가장 빠른 방법은 G.get_edge(u,v) 대신 G[u][v]를 사용하는 것입니다.

### degree_iter()

> degree_iter 메서드는 이제 (노드, 차수) 쌍에 대한 이터레이터를 반환합니다. 이는 이전의 degree_iter(with_labels=true)의 동작입니다. 또한 가중 차수를 위한 새 키워드 weighted=False|True가 있습니다.

### subgraph()

> 인수 inplace=False|True가 copy=True|False로 대체되었습니다.
>
> subgraph는 더 이상 create_using 키워드를 받지 않습니다. 그래프 유형을 바꾸려면 먼저 그래프의 사본을 만든 다음 유형을 바꾸거나, 유형을 바꾼 다음 부분 그래프를 만드세요. 예를 들면 다음과 같습니다.
>
> ```python
> >>> G=nx.path_graph(5)
> >>> H=nx.DiGraph(G.subgraph([0,1])) # digraph of copy of induced subgraph
> ```

### __getitem__()

> 이제 G[v]로 그래프에서 노드의 이웃을 얻으면 딕셔너리를 반환합니다.
>
> ```python
> >>> G=nx.path_graph(5)
> >>> # G[0]
> #  {1: 1}
> ```
>
> 이웃의 리스트를 얻으려면 그 딕셔너리의 키를 사용하거나 다음을 사용하면 됩니다.
>
> ```python
> >>> G.neighbors(0)
> [1]
> ```
>
> 이 변경으로 알고리즘은 G[v]를 통해 내부의 딕셔너리의 딕셔너리 표현을 사용할 수 있어 성능이 크게 향상됩니다. 경고: 반환된 딕셔너리를 수정하면 그래프 자료 구조가 손상될 수 있으므로 수정해서는 안 됩니다. 딕셔너리를 수정하려면 G[v].copy()로 사본을 만드세요.

## 제거된 메서드

### info()

> 이제 함수입니다.
>
> ```python
> >>> G=nx.Graph(name='test me')
> >>> nx.info(G)
> Name:                  test me
> Type:                  Graph
> Number of nodes:       0
> Number of edges:       0
> ```

### node_boundary()

> 이제 함수입니다.

### edge_boundary()

> 이제 함수입니다.

### is_directed()

> directed 어트리뷰트를 사용하세요.
>
> ```python
> >>> G=nx.DiGraph()
> >>> # G.directed
> #  True
> ```

### G.out_edges()

> G.edges()를 사용하세요.

### G.in_edges()

> 다음을 사용하거나
>
> ```python
> >>> G = nx.DiGraph()
> >>> R = G.reverse()
> >>> R.edges()
> []
> ```
>
> 또는
>
> ```python
> >>> [(v,u) for (u,v) in G.edges()]
> []
> ```

## 추가된 메서드

### adjacency_list()

그래프의 리스트의 리스트 형태 인접 리스트 표현을 반환합니다.

### adjacency_iter()

그래프의 모든 노드에 대한 (node, adjacency_dict[node])의 이터레이터를 반환합니다. 내부 알고리즘에서 사용할 수 있도록 내부 자료 구조에 빠르게 접근하기 위한 것입니다.

# 기존 코드와 호환되지 않을 수 있는 그 밖의 사항

## 임포트

일부 코드 모듈을 하위 디렉터리로 옮겼습니다.

다음과 같은 임포트 문은:

```python
import networkx.centrality
from networkx.centrality import *
```

더 이상 동작하지 않을 수 있습니다(이 예도 포함됩니다).

다음 중 하나를 사용하세요.

```python
>>> import networkx # e.g. centrality functions available as networkx.fcn()
```

또는

```python
>>> from networkx import * # e.g. centrality functions available as fcn()
```

## 자기 루프

이제 Graph와 DiGraph에서 자기 루프가 허용됩니다. 무시될 것으로 의도하고 자기 루프를 추가하던 코드나 알고리즘에 영향을 줄 수 있습니다.

다음 메서드를 사용해

> - nodes_with_selfloops()
> - selfloop_edges()
> - number_of_selfloops()

자기 루프를 찾으세요.

## 복사

copy() 메서드를 사용한 것을 포함해 NetworkX 그래프의 사본은 이제 그래프의 완전한 사본을 반환합니다. 즉 모든 연결 정보가 복사되므로 이후 사본을 변경해도 이전 그래프는 바뀌지 않습니다. 하지만 원본과 사본 그래프의 노드 키와 간선 데이터는 같은 데이터를 가리키는 포인터입니다.

## prepare_nbunch

내부에서 사용합니다. 이제 이름이 nbunch_iter이고 이터레이터를 반환합니다.

## 이전 코드를 버전 0.99로 변환하기

대부분의 경우 코드를 그냥 실행하면 변경된 기능에 대해 python이 예외를 발생시킵니다. 흔히 변경이 필요한 곳은 다음과 같습니다.

> - XGraph()를 Graph 또는 MultiGraph로 변환
> - XGraph.edges()를 Graph.edges(data=True)로 변환
> - 잘 사용하지 않는 일부 메서드를 어트리뷰트(예: directed)나 함수(예: node_boundary)로 전환
> - 이전의 기본 간선 데이터가 None인 것에 의존했다면 이제는 1이라는 점을 고려해야 합니다.

속도나 가독성을 개선할 수 있는 곳이 있는지 코드를 살펴보는 것도 좋습니다. 이터레이터는 큰 그래프에서 유용하고, G[u][v]로 간선 데이터를 얻는 것은 상당히 빠릅니다. G.neighbors(n)을 G[n]으로 바꾸는 것도 좋습니다. G[n]은 이웃 노드를 키로, 간선 데이터를 값으로 하는 딕셔너리를 반환합니다. 여러 용도에서 더 빠르지만 그래프를 변경하는 중에는 잘 동작하지 않습니다.
