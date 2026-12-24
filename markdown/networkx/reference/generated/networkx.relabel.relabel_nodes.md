<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.relabel.relabel_nodes.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# relabel_nodes

**relabel_nodes(*G*, *mapping*, *copy=True*)**
  주어진 매핑에 따라 그래프 G의 노드에 레이블을 다시 붙입니다.

  [`copy`](../../../python/library/copy.md#module-copy "(in Python v3.15)")가 [`False`](../../../python/builtins/constants.md#False "(in Python v3.15)")이고 매핑에서 이전 레이블과 새 레이블이 겹치면 원래의 노드 순서가 유지되지 않을 수 있습니다.

  여러 노드가 같은 대상 노드에 매핑될 때 속성 처리는 [`copy`](../../../python/library/copy.md#module-copy "(in Python v3.15)") 키워드 인수에 따라 달라집니다. 노드를 합칠 때 속성이 예측 가능하게 처리되기를 원한다면 [`contracted_nodes`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.minors.contracted_nodes.html)를 사용하는 것을 고려하세요.

  **매개변수:**
    **G : graph**
      NetworkX 그래프

    **mapping : 딕셔너리**
      이전 레이블을 키로 하고 새 레이블을 값으로 하는 딕셔너리입니다. 일부만 매핑해도 됩니다. 노드 2개를 하나의 노드에 매핑해도 됩니다. 매핑에서 노드가 아닌 키는 무시됩니다.

    **copy : bool (optional, default=True)**
      True이면 사본을 반환하고, False이면 노드의 레이블을 제자리에서 바꿉니다.

  더 보기

  **[`convert_node_labels_to_integers`](https://networkx.org/documentation/stable/reference/generated/networkx.relabel.convert_node_labels_to_integers.html)**

  **[`contracted_nodes`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.minors.contracted_nodes.html)**

  참고 사항

  매핑에 지정된 노드만 레이블이 바뀝니다. 매핑에서 노드가 아닌 키는 무시됩니다.

  키워드를 copy=False로 설정하면 그래프를 제자리에서 수정합니다. relabel_nodes는 `mapping`에서 레이블 변경 순서를 지정하는 유향 그래프를 만들어 이름 충돌을 피합니다. a->b, b->c 같은 이름 충돌은 “a”의 이름을 “b”로 바꾸기 전에 “b”의 이름을 “c”로 바꾸도록 순서를 정합니다. 순환 매핑(예: a->b, b->a)의 경우 그래프를 제자리에서 수정할 수 없으므로 예외가 발생합니다. 그런 경우에는 copy=True를 사용하세요.

  다중 그래프의 레이블 변경 연산으로 둘 이상의 간선이 같은 출발 노드, 도착 노드, 키를 갖게 되면, 모든 간선을 유지하기 위해 두 번째 간선에 새 키를 할당해야 합니다. 새 키는 이 두 노드 사이의 간선에 키로 아직 사용되지 않은 가장 작은 음이 아닌 정수로 설정됩니다. 따라서 숫자가 아닌 키가 숫자 키로 바뀔 수 있다는 점에 유의하세요.

  예제

  주어진 딕셔너리에 따라 노드의 레이블을 바꾼 새 그래프를 만들려면 다음과 같이 합니다.

  ```python
  >>> G = nx.path_graph(3)
  >>> sorted(G)
  [0, 1, 2]
  >>> mapping = {0: "a", 1: "b", 2: "c"}
  >>> H = nx.relabel_nodes(G, mapping)
  >>> sorted(H)
  ['a', 'b', 'c']
  ```

  노드의 레이블은 숫자와 문자열을 포함해 해시 가능한 어떤 객체로도 바꿀 수 있습니다.

  ```python
  >>> import string
  >>> G = nx.path_graph(26)  # nodes are integers 0 through 25
  >>> sorted(G)[:3]
  [0, 1, 2]
  >>> mapping = dict(zip(G, string.ascii_lowercase))
  >>> G = nx.relabel_nodes(G, mapping)  # nodes are characters a through z
  >>> sorted(G)[:3]
  ['a', 'b', 'c']
  >>> mapping = dict(zip(G, range(1, 27)))
  >>> G = nx.relabel_nodes(G, mapping)  # nodes are integers 1 through 26
  >>> sorted(G)[:3]
  [1, 2, 3]
  ```

  일부 노드의 레이블만 제자리에서 바꾸려면 노드의 부분 집합만 매핑하는 딕셔너리를 제공하고 [`copy`](../../../python/library/copy.md#module-copy "(in Python v3.15)") 키워드 인수를 False로 설정하세요.

  ```python
  >>> G = nx.path_graph(3)  # nodes 0-1-2
  >>> mapping = {0: "a", 1: "b"}  # 0->'a' and 1->'b'
  >>> G = nx.relabel_nodes(G, mapping, copy=False)
  >>> sorted(G, key=str)
  [2, 'a', 'b']
  ```

  매핑을 함수로 줄 수도 있습니다.

  ```python
  >>> G = nx.path_graph(3)
  >>> H = nx.relabel_nodes(G, lambda x: x**2)
  >>> list(H)
  [0, 1, 4]
  ```

  다중 그래프에서 둘 이상의 노드의 레이블을 같은 새 노드로 바꾸면 모든 간선이 유지되지만, 그 과정에서 간선 키가 바뀔 수 있습니다.

  ```python
  >>> G = nx.MultiGraph()
  >>> G.add_edge(0, 1, value="a")  # returns the key for this edge
  0
  >>> G.add_edge(0, 2, value="b")
  0
  >>> G.add_edge(0, 3, value="c")
  0
  >>> mapping = {1: 4, 2: 4, 3: 4}
  >>> H = nx.relabel_nodes(G, mapping, copy=True)
  >>> print(H[0])
  {4: {0: {'value': 'a'}, 1: {'value': 'b'}, 2: {'value': 'c'}}}
  ```

  제자리에서 레이블을 바꿀 때도 마찬가지입니다.

  ```python
  >>> G = nx.relabel_nodes(G, mapping, copy=False)
  >>> print(G[0])
  {4: {0: {'value': 'a'}, 1: {'value': 'b'}, 2: {'value': 'c'}}}
  ```
