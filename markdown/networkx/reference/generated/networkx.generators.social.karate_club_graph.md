<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.social.karate_club_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# karate_club_graph

**karate_club_graph()**
  Zachary의 가라테 클럽 그래프를 반환합니다.

  반환되는 그래프의 각 노드에는 그 노드가 나타내는 회원이 속한 클럽의 이름을 ‘Mr. Hi’ 또는 ‘Officer’로 표시하는 노드 속성 ‘club’이 있습니다. 각 간선에는 그 간선에 접한 노드의 회원들이 상호 작용한 맥락의 수에 따른 가중치가 있습니다.

  이 데이터셋은 [[1]](#rcd4db21df742-1)의 표 3에 있는 ‘Club After Split From Data’ 열에서 가져온 것입니다. 이 열은 다시 같은 논문의 표 1에 있는 ‘Club After Fission’ 열에서 가져온 것입니다. 노드 인덱스가 NetworkX에서는 0부터 시작하지만 논문에서는 1부터 시작한다는 점에 유의하세요(표 3의 ‘Individual Number in Matrix C’ 열은 1부터 시작합니다). 예를 들어 `G.nodes[9]["club"]`은 ‘Officer’를 반환하며, 이는 논문의 표 3에서 10행에 해당합니다.

  참고 문헌

  [[1](#id1)]

  Zachary, Wayne W.
  “An Information Flow Model for Conflict and Fission in Small Groups.”
  *Journal of Anthropological Research*, 33, 452–473, (1977).

  예제

  노드가 속한 클럽의 이름을 얻으려면 다음과 같이 합니다.

  ```python
  >>> G = nx.karate_club_graph()
  >>> G.nodes[5]["club"]
  'Mr. Hi'
  >>> G.nodes[9]["club"]
  'Officer'
  ```
