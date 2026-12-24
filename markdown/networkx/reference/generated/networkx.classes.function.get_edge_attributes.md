<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.get_edge_attributes.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# get_edge_attributes

**get_edge_attributes(*G*, *name*, *default=None*)**
  그래프에서 간선 속성을 가져옵니다.

  **매개변수:**
    **G : NetworkX Graph**

    **name : string**
      속성 이름입니다.

    **default: object (default=None)**
      그래프에서 해당 간선에 설정된 값이 없을 때 사용하는 간선 속성의 기본값입니다. [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이면 이 속성이 없는 간선은 반환되는 딕셔너리에 포함되지 않습니다.

  **반환값:**
    **간선을 키로 하는 속성의 딕셔너리입니다. (방향) 그래프에서 키는 다음과 같습니다.**

    **(u, v) 형태의 2-튜플입니다. 다중 (방향) 그래프에서 키는 다음 형태의 3-튜플입니다.**

    **(u, v, key) 형태입니다.**

  예제

  ```python
  >>> G = nx.Graph()
  >>> nx.add_path(G, [1, 2, 3], color="red")
  >>> color = nx.get_edge_attributes(G, "color")
  >>> color[(1, 2)]
  'red'
  >>> G.add_edge(3, 4)
  >>> color = nx.get_edge_attributes(G, "color", default="yellow")
  >>> color[(3, 4)]
  'yellow'
  ```
