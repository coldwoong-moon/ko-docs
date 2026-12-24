<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.add_path.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# add_path

**add_path(*G_to_add_to*, *nodes_for_path*, *attr*)**
  그래프 G_to_add_to에 경로를 추가합니다.

  **매개변수:**
    **G_to_add_to : graph**
      NetworkX 그래프

    **nodes_for_path : 이터러블 컨테이너**
      노드의 컨테이너입니다. 노드로부터 (순서대로) 경로를 구성하여 그래프에 추가합니다.

    **attr : 키워드 인수, 선택 사항(기본값= 속성 없음)**
      경로의 모든 간선에 추가할 속성입니다.

  더 보기

  **[`add_star`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.add_star.html), [`add_cycle`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.add_cycle.html)**

  예제

  ```python
  >>> G = nx.Graph()
  >>> nx.add_path(G, [0, 1, 2, 3])
  >>> nx.add_path(G, [10, 11, 12], weight=7)
  ```
