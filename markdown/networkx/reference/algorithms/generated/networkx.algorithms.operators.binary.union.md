<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.union.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# union

**union(*G*, *H*, *rename=()*)**
  그래프 G와 H를 결합합니다. 노드 이름은 고유해야 합니다.

  그래프 사이에 이름이 충돌하면 예외가 발생합니다.

  이름 충돌을 피할 수 있도록 이름 변경 기능이 제공됩니다.

  **매개변수:**
    **G, H : graph**
      NetworkX 그래프

    **rename : iterable , optional**
      예를 들어 튜플 rename=(‘G-‘,’H-‘)를 지정하여 G와 H의 노드 이름을 바꿀 수 있습니다. 그러면 G의 노드 “u”는 “G-u”로, H의 “v”는 “H-v”로 이름이 바뀝니다.

  **반환값:**
    **U : G와 같은 유형의 합집합 그래프입니다.**

  더 보기

  **[`compose`](networkx.algorithms.operators.binary.compose.md#networkx.algorithms.operators.binary.compose "networkx.algorithms.operators.binary.compose")**

  **[`update()`](../../classes/generated/networkx.Graph.update.md#networkx.Graph.update "networkx.Graph.update")**

  **[`disjoint_union`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.disjoint_union.html)**

  참고 사항

  공통 노드가 있는 그래프를 결합하려면 compose(G, H)나 Graph.update() 메서드를 고려하세요.

  disjoint_union()은 union()과 비슷하지만, 노드의 레이블을 연속된 정수로 다시 붙여 이름 충돌을 피합니다.

  간선과 노드의 속성은 G와 H에서 합집합 그래프로 전파됩니다. 그래프 속성도 전파되지만, G와 H 양쪽에 있으면 H의 값을 사용합니다.

  예제

  ```python
  >>> from pprint import pprint
  >>> G = nx.Graph([(0, 1), (0, 2), (1, 2)])
  >>> H = nx.Graph([(0, 1), (0, 3), (1, 3), (1, 2)])
  >>> U = nx.union(G, H, rename=("G", "H"))
  >>> U.nodes
  NodeView(('G0', 'G1', 'G2', 'H0', 'H1', 'H3', 'H2'))
  >>> edgelist = list(U.edges)
  >>> pprint(edgelist)
  [('G0', 'G1'),
   ('G0', 'G2'),
   ('G1', 'G2'),
   ('H0', 'H1'),
   ('H0', 'H3'),
   ('H1', 'H3'),
   ('H1', 'H2')]
  ```
