<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.remove_edges_from.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.remove_edges_from

**Graph.remove_edges_from(*ebunch*)**
  ebunch에 지정된 모든 간선을 제거합니다.

  **매개변수:**
    **ebunch: 간선 튜플의 리스트 또는 컨테이너**
      리스트나 컨테이너에 주어진 각 간선이 그래프에서 제거됩니다. 간선은 다음과 같을 수 있습니다.

      > - 2-튜플 (u, v): u와 v 사이의 간선입니다.
      > - 3-튜플 (u, v, k): k는 무시됩니다.

  더 보기

  **[`remove_edge`](networkx.Graph.remove_edge.md#networkx.Graph.remove_edge "networkx.Graph.remove_edge")**
    단일 간선을 제거합니다.

  참고 사항

  ebunch의 간선이 그래프에 없으면 조용히 실패합니다.

  예제

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> ebunch = [(1, 2), (2, 3)]
  >>> G.remove_edges_from(ebunch)
  ```
