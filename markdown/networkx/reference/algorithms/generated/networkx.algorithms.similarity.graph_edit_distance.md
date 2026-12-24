<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.graph_edit_distance.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# graph_edit_distance

**graph_edit_distance(*G1*, *G2*, *node_match=None*, *edge_match=None*, *node_subst_cost=None*, *node_del_cost=None*, *node_ins_cost=None*, *edge_subst_cost=None*, *edge_del_cost=None*, *edge_ins_cost=None*, *roots=None*, *upper_bound=None*, *timeout=None*)**
  그래프 G1과 G2 사이의 GED(그래프 편집 거리)를 반환합니다.

  그래프 편집 거리는 문자열의 레벤슈타인 거리에 해당하는 그래프 유사도 척도입니다. 그래프 G1을 G2와 동형인 그래프로 변환하는 편집 경로(노드 및 간선 편집 연산의 시퀀스)의 최소 비용으로 정의됩니다.

  **매개변수:**
    **G1, G2: 그래프**
      두 그래프 G1과 G2는 같은 유형이어야 합니다.

    **node_match : callable**
      매칭 중에 G1의 노드 n1과 G2의 노드 n2를 같은 것으로 간주해야 하면 True를 반환하는 함수입니다.

      이 함수는 다음과 같이 호출됩니다.

      > node_match(G1.nodes[n1], G2.nodes[n2]).

      즉, 이 함수는 n1과 n2의 노드 속성 딕셔너리를 입력으로 받습니다.

      node_subst_cost를 지정하면 무시됩니다. node_match와 node_subst_cost를 모두 지정하지 않으면 노드 속성은 고려하지 않습니다.

    **edge_match : callable**
      매칭 중에 G1의 노드 쌍 (u1, v1)과 G2의 노드 쌍 (u2, v2)의 간선 속성 딕셔너리를 같은 것으로 간주해야 하면 True를 반환하는 함수입니다.

      이 함수는 다음과 같이 호출됩니다.

      > edge_match(G1[u1][v1], G2[u2][v2]).

      즉, 이 함수는 고려 대상인 간선의 간선 속성 딕셔너리를 받습니다.

      edge_subst_cost를 지정하면 무시됩니다. edge_match와 edge_subst_cost를 모두 지정하지 않으면 간선 속성은 고려하지 않습니다.

    **node_subst_cost, node_del_cost, node_ins_cost : callable**
      각각 노드 치환, 노드 삭제, 노드 삽입의 비용을 반환하는 함수입니다.

      이 함수들은 다음과 같이 호출됩니다.

      > node_subst_cost(G1.nodes[n1], G2.nodes[n2]),
      > node_del_cost(G1.nodes[n1]),
      > node_ins_cost(G2.nodes[n2]).

      즉, 이 함수들은 노드 속성 딕셔너리를 입력으로 받습니다. 함수는 양의 숫자 값을 반환해야 합니다.

      node_subst_cost 함수를 지정하면 node_match보다 우선합니다. node_match와 node_subst_cost를 모두 지정하지 않으면 기본 노드 치환 비용 0을 사용합니다(매칭 중에 노드 속성을 고려하지 않습니다).

      node_del_cost를 지정하지 않으면 기본 노드 삭제 비용 1을 사용합니다. node_ins_cost를 지정하지 않으면 기본 노드 삽입 비용 1을 사용합니다.

    **edge_subst_cost, edge_del_cost, edge_ins_cost : callable**
      각각 간선 치환, 간선 삭제, 간선 삽입의 비용을 반환하는 함수입니다.

      이 함수들은 다음과 같이 호출됩니다.

      > edge_subst_cost(G1[u1][v1], G2[u2][v2]),
      > edge_del_cost(G1[u1][v1]),
      > edge_ins_cost(G2[u2][v2]).

      즉, 이 함수들은 간선 속성 딕셔너리를 입력으로 받습니다. 함수는 양의 숫자 값을 반환해야 합니다.

      edge_subst_cost 함수를 지정하면 edge_match보다 우선합니다. edge_match와 edge_subst_cost를 모두 지정하지 않으면 기본 간선 치환 비용 0을 사용합니다(매칭 중에 간선 속성을 고려하지 않습니다).

      edge_del_cost를 지정하지 않으면 기본 간선 삭제 비용 1을 사용합니다. edge_ins_cost를 지정하지 않으면 기본 간선 삽입 비용 1을 사용합니다.

    **roots : 2-튜플**
      첫 번째 요소가 G1의 노드이고 두 번째 요소가 G2의 노드인 튜플입니다. 루트가 있는 그래프끼리 비교할 수 있도록 비교할 때 이 노드들을 강제로 매칭합니다.

    **upper_bound : 숫자**
      고려할 최대 편집 거리입니다. upper_bound 이하인 편집 거리가 없으면 None을 반환합니다.

    **timeout : 숫자**
      실행할 최대 시간(초)입니다. 타임아웃에 도달하면 그때까지의 최선의 GED를 반환합니다.

  더 보기

  **[`optimal_edit_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.optimal_edit_paths.html), [`optimize_graph_edit_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.optimize_graph_edit_distance.html)**

  **[`is_isomorphic`](networkx.algorithms.isomorphism.is_isomorphic.md)**
    그래프 편집 거리가 0인지 검사합니다.

  참고 문헌

  [1]

  Zeina Abu-Aisheh, Romain Raveaux, Jean-Yves Ramel, Patrick
  Martineau. An Exact Graph Edit Distance Algorithm for Solving
  Pattern Recognition Problems. 4th International Conference on
  Pattern Recognition Applications and Methods 2015, Jan 2015,
  Lisbon, Portugal. 2015,
  <10.5220/0005209202710278>. <hal-01168816>
  <https://hal.archives-ouvertes.fr/hal-01168816>

  예제

  ```python
  >>> G1 = nx.cycle_graph(6)
  >>> G2 = nx.wheel_graph(7)
  >>> nx.graph_edit_distance(G1, G2)
  7.0
  ```

  ```python
  >>> G1 = nx.star_graph(5)
  >>> G2 = nx.star_graph(5)
  >>> nx.graph_edit_distance(G1, G2, roots=(0, 0))
  0.0
  >>> nx.graph_edit_distance(G1, G2, roots=(1, 0))
  8.0
  ```
