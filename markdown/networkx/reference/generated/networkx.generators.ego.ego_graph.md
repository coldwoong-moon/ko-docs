<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.ego.ego_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# ego_graph

**ego_graph(*G*, *n*, *radius=1*, *center=True*, *undirected=False*, *distance=None*)**
  노드 n을 중심으로 주어진 반지름 안에 있는 이웃의 유도 부분 그래프를 반환합니다.

  **매개변수:**
    **G : graph**
      NetworkX Graph 또는 DiGraph입니다.

    **n : 노드**
      단일 노드입니다.

    **radius : number, optional**
      n에서 거리<=radius인 모든 이웃을 포함합니다.

    **center : bool, optional**
      False이면 그래프에 중심 노드를 포함하지 않습니다.

    **undirected : bool, optional**
      True이면 유향 그래프의 진입 이웃과 진출 이웃을 모두 사용합니다.

    **distance : key, optional**
      지정한 간선 데이터 키를 거리로 사용합니다. 예를 들어 distance=’weight’로 설정하면 간선 가중치를 사용해 노드 n으로부터의 거리를 측정합니다.

  참고 사항

  유향 그래프 D의 경우 이 함수는 “진출” 이웃, 즉 후속 노드들을 만들어 냅니다. 선행 노드들의 이웃을 원하면 먼저 D.reverse()로 그래프를 뒤집으세요. 양쪽 방향을 모두 원하면 키워드 인수 undirected=True를 사용하세요.

  노드, 간선, 그래프 속성은 반환되는 부분 그래프에 복사됩니다.
