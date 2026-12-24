<!-- 원문: https://networkx.org/documentation/stable/reference/glossary.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 용어집

**딕셔너리**
  Python 딕셔너리는 키를 값에 매핑합니다. 다른 프로그래밍 언어에서는 “해시” 또는 “연관 배열”이라고도 합니다. [딕셔너리에 대한 Python 튜토리얼](../../python/tutorial/datastructures.md#tut-dictionaries "(in Python v3.15)")을 참고하세요.

**간선**
  간선은 노드의 2-튜플 `(u, v)`이거나, 간선 속성 딕셔너리가 있는 노드의 3-튜플 `(u, v, dict)`입니다.

**ebunch**
  리스트, 이터레이터, 파일 같은 간선 튜플의 이터러블 컨테이너입니다.

**간선 속성**
  간선을 추가할 때 키워드/값 쌍을 사용하거나 지정한 간선 *u*-*v*의 속성 딕셔너리 `G.edges[u][v]`에 할당하여 임의의 Python 객체를 간선의 속성으로 할당할 수 있습니다.

**nbunch**
  nbunch는 단일 노드, 노드의 컨테이너, 또는 (모든 노드를 나타내는) [`None`](../../python/builtins/constants.md#None "(in Python v3.15)")입니다. 리스트, 집합, 그래프 등이 될 수 있습니다. `G`에 실제로 있는 노드만 나타나도록 nbunch를 필터링하려면 `G.nbunch_iter(nbunch)`를 사용하세요.

  nbunch가 그 자체로는 그래프의 노드가 아닌 컨테이너나 이터러블이면 노드의 이터러블로 취급합니다. 예를 들어 nbunch가 문자열이나 튜플일 때 그렇습니다:

  ```python
  >>> import networkx as nx
  >>> G = nx.DiGraph()
  >>> G.add_edges_from([("b", "c"), ("a", "ab"), ("ab", "c")])
  >>> G.edges("ab")
  OutEdgeDataView([('ab', 'c')])
  ```

  “ab”는 G의 노드이므로 단일 노드로 취급합니다:

  ```python
  >>> G.edges("bc")
  OutEdgeDataView([('b', 'c')])
  ```

  “bc”는 G의 노드가 아니므로 이터레이터로 취급합니다:

  ```python
  >>> G.edges(["bc"])
  OutEdgeDataView([])
  ```

  “bc”를 리스트로 감싸면 리스트가 이터러블이 되고 “bc”는 단일 노드로 취급됩니다. 즉, nbunch가 이터러블의 이터러블이면 안쪽 이터러블은 항상 노드로 취급합니다:

  ```python
  >>> G.edges("de")
  OutEdgeDataView([])
  ```

  nbunch가 그 자체로 노드가 아닌 이터레이터이고 그 요소 중 노드가 하나도 없으면, 간선 뷰 메서드 모음은 빈 간선 뷰를 반환합니다.

**노드**
  노드는 None을 제외한 해시 가능한 모든 Python 객체일 수 있습니다.

**노드 속성**
  노드를 추가할 때 키워드/값 쌍을 사용하거나 지정한 노드 `n`의 속성 딕셔너리 `G.nodes[n]`에 할당하여 임의의 Python 객체를 노드의 속성으로 할당할 수 있습니다.
