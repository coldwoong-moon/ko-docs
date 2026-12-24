<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.get_node_attributes.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# get_node_attributes

**get_node_attributes(*G*, *name*, *default=None*)**
  그래프에서 노드 속성을 가져옵니다.

  **매개변수:**
    **G : NetworkX Graph**

    **name : string**
      속성 이름입니다.

    **default: object (default=None)**
      그래프에서 해당 노드에 설정된 값이 없을 때 사용하는 노드 속성의 기본값입니다. [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이면 이 속성이 없는 노드는 반환되는 딕셔너리에 포함되지 않습니다.

  **반환값:**
    **노드를 키로 하는 속성의 딕셔너리입니다.**

  예제

  ```python
  >>> G = nx.Graph()
  >>> G.add_nodes_from([1, 2, 3], color="red")
  >>> color = nx.get_node_attributes(G, "color")
  >>> color[1]
  'red'
  >>> G.add_node(4)
  >>> color = nx.get_node_attributes(G, "color", default="yellow")
  >>> color[4]
  'yellow'
  ```
