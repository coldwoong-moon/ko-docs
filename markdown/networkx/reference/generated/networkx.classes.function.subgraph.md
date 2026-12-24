<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.subgraph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# subgraph

**subgraph(*G*, *nbunch*)**
  nbunch의 노드에서 유도된 부분 그래프를 반환합니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프

    **nbunch : list, iterable**
      한 번 반복할 노드의 컨테이너입니다(따라서 이터레이터이거나 이터러블이어야 합니다). 컨테이너의 각 요소는 유효한 노드 유형, 즉 None을 제외한 해시 가능한 유형이어야 합니다. nbunch가 None이면 그래프의 모든 간선 데이터를 반환합니다. nbunch의 노드 중 그래프에 없는 노드는 (조용히) 무시됩니다.

  참고 사항

  subgraph(G)는 G.subgraph()를 호출합니다.
