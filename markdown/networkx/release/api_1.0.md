<!-- 원문: https://networkx.org/documentation/stable/release/api_1.0.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NetworkX 1.0

릴리스 날짜: 2010년 1월 8일

버전 1.0에는 Python 2.4 이상이 필요합니다.

## 새 기능

이 릴리스에서는 그래프, 노드, 간선 속성을 허용하기 위해 그래프 API의 일부가 크게 변경되었습니다. <http://networkx.lanl.gov/reference/api_changes.html> 을 참고하세요

> - 속성을 허용하도록 Graph, DiGraph, MultiGraph 클래스를 업데이트했습니다.
> - 기본 간선 데이터가 이제 빈 딕셔너리입니다(이전에는 정수 1이었습니다)
> - 차집합과 교집합 연산자
> - 평균 최단 경로
> - A*(A-Star) 알고리즘
> - PageRank, HITS, 고유벡터 중심성
> - Pajek 파일 읽기
> - 선 그래프(line graph)
> - 최소 신장 트리(Kruskal 알고리즘)
> - 밀집 및 희소 Fruchterman-Reingold 레이아웃
> - 무작위 군집 그래프 생성기
> - 유향 척도 없는(scale-free) 그래프 생성기
> - 더 빠른 무작위 정규 그래프 생성기
> - Matplotlib을 사용한 간선 색상 및 레이블 그리기 개선
> - 그 밖에도 많은 기능이 있습니다. <https://networkx.lanl.gov/trac/query?status=closed&group=milestone&milestone=networkx-1.0> 을 참고하세요

## 예제

> - networkx-1.0 API에서 동작하도록 업데이트
> - 그래프 서브클래스 예제

## 버전 번호 매기기

앞으로는 major.minor[build] 레이블을 사용하는 더 표준적인 릴리스 번호 체계를 사용할 것입니다. 여기서 major와 minor는 숫자이고, [build]는 개발 버전을 나타내는 “dev1379”나 릴리스 후보를 나타내는 “rc1” 같은 레이블입니다.

대략 분기마다 더 작은 점진적 변경을 릴리스하는 시간 기반 릴리스 일정을 더 충실히 따를 계획입니다. 기존 클래스에 심각한 버그나 다른 결함이 있다고 판단하지 않는 한, 그래프 클래스 API는 미래의 어느 시점에 networkx-2.0이 릴리스될 때까지 고정된 상태로 유지됩니다.

## 기본 클래스의 변경 사항

가장 중요한 변경 사항은 그래프 클래스에 있습니다. 이제 모든 그래프 클래스에서 선택적으로 그래프, 노드, 간선 속성을 사용할 수 있습니다. 이러한 속성은 그래프 클래스 내부에 딕셔너리로 저장되며, 대부분의 경우 Python 딕셔너리처럼 간단히 접근할 수 있습니다.

### 그래프 속성

각 그래프는 멤버 G.graph에 key=value 속성의 딕셔너리를 유지합니다. 이 속성은 G.graph를 사용해 직접 접근하거나 인스턴스를 생성할 때 키워드 인수를 사용해 추가할 수 있습니다.

```python
>>> G=nx.Graph(region='Africa')
>>> G.graph['color']='green'
>>> G.graph
{'region': 'Africa', 'color': 'green'}
```

### 노드 속성

각 노드에는 대응하는 속성 딕셔너리가 있습니다. 노드에 속성을 추가하는 것은 선택 사항입니다.

add_node(), add_nodes_from() 또는 G.node를 사용해 노드 속성을 추가합니다

```python
>>> G.add_node(1, time='5pm')
>>> G.add_nodes_from([3], time='2pm')
>>> G.node[1]
{'time': '5pm'}
>>> G.node[1]['room'] = 714
>>> G.nodes(data=True)
[(1, {'room': 714, 'time': '5pm'}), (3, {'time': '2pm'})]
```

### 간선 속성

각 간선에는 대응하는 속성 딕셔너리가 있습니다. 기본 간선 데이터는 이제 빈 속성 딕셔너리이며, 간선에 속성을 추가하는 것은 선택 사항입니다.

흔한 사용 사례는 간선에 가중치 속성을 추가하는 것입니다.

```python
>>> G.add_edge(1,2,weight=3.14159)
```

add_edge(), add_edges_from(), 첨자 표기법 또는 G.edge를 사용해 간선 속성을 추가합니다.

```python
>>> G.add_edge(1, 2, weight=4.7 )
>>> G.add_edges_from([(3,4),(4,5)], color='red')
>>> G.add_edges_from([(1,2,{'color':'blue'}), (2,3,{'weight':8})])
>>> G[1][2]['weight'] = 4.7
>>> G.edge[1][2]['weight'] = 4
```

## 변경된 메서드

### Graph(), DiGraph(), MultiGraph(), MultiDiGraph()

> 이제 초기화할 때 선택적으로 keyword=value 속성을 받습니다.
>
> ```python
> >>> G=nx.Graph(year='2009',city='New York')
> ```

### add_node()

> 이제 선택적으로 keyword=value 속성이나 속성 딕셔너리를 받습니다.
>
> ```python
> >>> G.add_node(1,room=714)
> ```

### add_nodes_from()

> 이제 선택적으로 keyword=value 속성이나 속성 딕셔너리를 받으며, 이는 영향을 받는 모든 노드에 적용됩니다.
>
> ```python
> >>> G.add_nodes_from([1,2],time='2pm')  # all nodes have same attribute
> ```

### add_edge()

> 이제 선택적으로 keyword=value 속성이나 속성 딕셔너리를 받습니다.
>
> ```python
> >>> G.add_edge(1, 2, weight=4.7 )
> ```

### add_edges_from()

> 이제 선택적으로 keyword=value 속성이나 속성 딕셔너리를 받으며, 이는 영향을 받는 모든 간선에 적용됩니다.
>
> ```python
> >>> G.add_edges_from([(3,4),(4,5)], color='red')
> >>> G.add_edges_from([(1,2,{'color':'blue'}), (2,3,{'weight':8})])
> ```

### nodes()와 nodes_iter()

> 새 키워드 data=True|False는 노드 속성 딕셔너리가 있는 2-튜플 (n,dict)를 반환할지(True) 결정합니다
>
> ```python
> >>> G=nx.Graph([(1,2),(3,4)])
> >>> G.nodes(data=True)
> [(1, {}), (2, {}), (3, {}), (4, {})]
> ```

### copy()

> 이제 그래프의 깊은 사본을 반환합니다(노드와 간선의 모든 기반 데이터와 속성을 복사합니다). 얕은 사본을 만들려면 클래스 초기화 메서드를 사용하세요.
>
> ```python
> >>> G=nx.Graph()
> >>> G_shallow=nx.Graph(G) # shallow copy
> >>> G_deep=G.copy() # deep copy
> ```

### to_directed(), to_undirected()

> 이제 그래프의 깊은 사본을 반환합니다(노드와 간선의 모든 기반 데이터와 속성을 복사합니다). 얕은 사본을 만들려면 클래스 초기화 메서드를 사용하세요.
>
> ```python
> >>> G = nx.Graph()
> >>> D_shallow = nx.DiGraph(G) # shallow copy
> >>> D_deep = G.to_directed() # deep copy
> ```

### subgraph()

> copy=True이면 이제 그래프의 깊은 사본을 반환합니다(노드와 간선의 모든 기반 데이터와 속성을 복사합니다).
>
> ```python
> >>> G = nx.Graph()
> >>> # note: copy keyword deprecated in networkx>1.0
> >>> # H = G.subgraph([],copy=True)  # deep copy of all data
> ```

### add_cycle(), add_path(), add_star()

> 이제 선택적으로 keyword=value 속성이나 속성 딕셔너리를 받으며, 이는 메서드의 영향을 받는 모든 간선에 적용됩니다.
>
> ```python
> >>> G = nx.Graph()
> >>> G.add_path([0, 1, 2, 3], width=3.2)
> ```

## 제거된 메서드

### delete_node()

> 이제 권장되는 이름은 remove_node()입니다.

### delete_nodes_from()

> 그래프에 없는 노드를 삭제하려고 해도 더 이상 예외가 발생하지 않습니다. 이제 권장되는 이름은 remove_nodes_from()입니다.

### delete_edge()

> 이제 그래프에 없는 간선을 삭제하려고 하면 예외가 발생합니다. 이제 권장되는 이름은 remove_edge()입니다.

### delete_edges_from()

> 이제 권장되는 이름은 remove_edges_from()입니다.

has_neighbor():

> has_edge()를 사용하세요

### get_edge()

> get_edge_data()로 이름이 변경되었습니다. 간선 속성 딕셔너리를 반환합니다.
>
> 간선 (u,v)의 간선 데이터를 가져오는 가장 빠른 방법은 G.get_edge_data(u,v) 대신 G[u][v]를 사용하는 것입니다

## 제거된 멤버

### directed, multigraph, weighted

> G.is_directed() 및 G.is_multigraph() 메서드를 사용하세요. 이제 ‘weight’ 간선 속성에 숫자 값이 있으면 모든 그래프가 가중 그래프입니다.

## 추가된 메서드

### add_weighted edges_from()

> 3-튜플 (u,v,weight)의 리스트를 사용해 그래프에 가중 간선을 추가하는 편의 메서드입니다.

### get_edge_data()

> get_edge()에서 이름이 변경되었습니다.
>
> 간선 (u,v)의 간선 데이터를 가져오는 가장 빠른 방법은 G.get_edge_data(u,v) 대신 G[u][v]를 사용하는 것입니다

### is_directed()

> 멤버 G.directed를 대체합니다

### is_multigraph()

> 멤버 G.multigraph를 대체합니다

## 제거된 클래스

### LabeledGraph, LabeledDiGraph

> 이 클래스들은 일반 클래스에 통합되었습니다.

### UbiGraph

> ubigraph 플랫폼이 더 이상 지원되지 않으므로 제거되었습니다.

## 추가 함수/생성기

ego_graph, stochastic_graph, PageRank 알고리즘, HITS 알고리즘, GraphML 작성기, freeze, is_frozen, A* 알고리즘, 유향 척도 없는 그래프 생성기, 무작위 군집 그래프.

## 기존 코드를 networkx-1.0으로 변환하기

### 가중 간선

이제 간선 정보는 속성 딕셔너리에 저장되므로 모든 간선 데이터에 이를 식별할 키를 지정해야 합니다.

현재 표준/예약 키는 ‘weight’ 하나뿐이며, 가중 간선을 사용하는 알고리즘과 함수에서 사용합니다. 연결된 값은 숫자여야 합니다. 다른 모든 키는 사용자가 필요에 따라 할당할 수 있습니다.

```python
>>> G=nx.Graph()
>>> G.add_edge(1,2,weight=3.1415) # add the edge 1-2 with a weight
>>> G[1][2]['weight']=2.3 # set the weight to 2.3
```

마찬가지로 간선 데이터에 직접 접근하려면 간선 데이터의 키를 사용해 가져옵니다.

```python
>>> w = G[1][2]['weight']
```

가중 간선이 필요하거나 이를 사용하는 모든 NetworkX 알고리즘은 이제 ‘weight’ 간선 속성을 사용합니다. 간선 데이터가 숫자라고 가정한 기존 알고리즘이 있다면 G[u][v]와 G.get_edge(u,v)를 G[u][v][‘weight’]로 바꿔야 합니다.

가중치 키가 할당되었거나 할당되지 않은 그래프에서 가중치를 가져오는 관용적 방법은 다음과 같습니다

```python
>>> w= G[1][2].get('weight',1)  # set w to 1 if there is no 'weight' key
```
