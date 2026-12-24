<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.add_node.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.add_node

**Graph.add_node(*node_for_adding*, *attr*)**
  단일 노드 `node_for_adding`을 추가하고 노드 속성을 업데이트합니다.

  **매개변수:**
    **node_for_adding : 노드**
      노드는 None을 제외한 해시 가능한 모든 Python 객체일 수 있습니다.

    **attr : 키워드 인수, optional**
      key=value를 사용해 노드 속성을 설정하거나 변경합니다.

  더 보기

  **[`add_nodes_from`](networkx.Graph.add_nodes_from.md#networkx.Graph.add_nodes_from "networkx.Graph.add_nodes_from")**

  참고 사항

  해시 가능한 객체는 Python 딕셔너리의 키로 사용할 수 있는 객체입니다. 문자열, 숫자, 문자열과 숫자의 튜플 등이 포함됩니다.

  많은 플랫폼에서 해시 가능한 항목에는 NetworkX Graph 같은 가변 객체도 포함되지만, 가변 객체의 해시가 바뀌지 않도록 주의해야 합니다.

  예제

  ```python
  >>> G = nx.Graph()  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.add_node(1)
  >>> G.add_node("Hello")
  >>> K3 = nx.Graph([(0, 1), (1, 2), (2, 0)])
  >>> G.add_node(K3)
  >>> G.number_of_nodes()
  3
  ```

  키워드를 사용해 노드 속성을 설정하거나 변경합니다.

  ```python
  >>> G.add_node(1, size=10)
  >>> G.add_node(3, weight=0.4, UTM=("13S", 382871, 3972649))
  ```
