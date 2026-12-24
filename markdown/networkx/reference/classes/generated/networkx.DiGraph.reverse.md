<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.reverse.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# DiGraph.reverse

**DiGraph.reverse(*copy=True*)**
  그래프의 역방향 그래프를 반환합니다.

  역방향 그래프는 노드와 간선은 같지만 간선의 방향이 반대인 그래프입니다.

  **매개변수:**
    **copy : bool optional (default=True)**
      True이면 방향을 뒤집은 간선을 담은 새 DiGraph를 반환합니다. False이면 원본 그래프의 뷰를 사용해 역방향 그래프를 만듭니다.
