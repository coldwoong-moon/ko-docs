<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.successors.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# DiGraph.successors

**DiGraph.successors(*n*)**
  n의 후속 노드에 대한 이터레이터를 반환합니다.

  n의 후속 노드는 n에서 m으로 가는 유향 간선이 존재하는 노드 m입니다.

  **매개변수:**
    **n : 노드**
      그래프의 노드

  **예외:**
    **NetworkXError**
      n이 그래프에 없는 경우.

  더 보기

  **[`predecessors`](networkx.DiGraph.predecessors.md#networkx.DiGraph.predecessors "networkx.DiGraph.predecessors")**

  참고 사항

  neighbors()와 successors()는 같습니다.
