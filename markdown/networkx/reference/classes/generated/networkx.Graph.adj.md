<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.adj.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# adj

**Graph.adj**
  각 노드의 이웃을 담은 그래프 인접 객체입니다.

  이 객체는 노드를 키로, 이웃 딕셔너리를 값으로 가지는 읽기 전용의 딕셔너리와 비슷한 구조입니다. 이웃 딕셔너리는 이웃을 키로 하고 간선 데이터 딕셔너리를 값으로 가집니다. 따라서 `G.adj[3][2]['color'] = 'blue'`는 간선 `(3, 2)`의 색을 `"blue"`로 설정합니다.

  G.adj를 반복하면 딕셔너리처럼 동작합니다. 유용한 관용구로는 `for nbr, datadict in G.adj[n].items():`가 있습니다.

  그래프에 첨자를 사용해도 이웃 정보를 얻을 수 있습니다. 따라서 `for nbr, foovalue in G[node].data('foo', default=1):`도 동작합니다.

  유향 그래프에서 `G.adj`는 나가는 쪽(후속 노드) 정보를 담습니다.
