<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_analysis.pagerank_alg.pagerank.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pagerank

**pagerank(*G*, *alpha=0.85*, *personalization=None*, *max_iter=100*, *tol=1e-06*, *nstart=None*, *weight='weight'*, *dangling=None*)**
  그래프에 있는 노드의 PageRank를 반환합니다.

  PageRank는 들어오는 링크의 구조를 바탕으로 그래프 G의 노드 순위를 계산합니다. 원래는 웹 페이지의 순위를 매기는 알고리즘으로 설계되었습니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프입니다. 무향 그래프는 무향 간선마다 두 개의 유향 간선이 있는 유향 그래프로 변환됩니다.

    **alpha : float, optional**
      PageRank의 감쇠 매개변수입니다. 기본값은 0.85입니다.

    **personalization: dict, optional**
      “개인화 벡터”로, 그래프 노드의 일부를 키로 하고 각 노드의 개인화 값을 값으로 하는 딕셔너리입니다. 개인화 값 중 적어도 하나는 0이 아니어야 합니다. 지정하지 않은 노드의 개인화 값은 0입니다. 기본적으로 균등 분포를 사용합니다.

    **max_iter : integer, optional**
      거듭제곱법 고윳값 솔버의 최대 반복 횟수입니다.

    **tol : float, optional**
      거듭제곱법 솔버의 수렴 여부를 확인하는 데 사용하는 오차 허용값입니다. 허용 오차 `len(G) * tol`에 도달하면 반복을 멈춥니다.

      참고

      큰 그래프에서는 허용 오차를 신중하게 선택하세요. `len(G) * tol >= 2`이면 실제 정확도와 관계없이 거듭제곱 반복이 한 단계 만에 수렴한 것처럼 보일 수 있습니다.

    **nstart : dictionary, optional**
      각 노드의 PageRank 반복 시작 값입니다.

    **weight : key, optional**
      가중치로 사용할 간선 데이터 키입니다. None이면 가중치를 1로 설정합니다.

    **dangling: dict, optional**
      모든 “댕글링(dangling)” 노드, 즉 나가는 간선이 없는 노드에 할당할 나가는 간선입니다. 딕셔너리의 키는 나가는 간선이 가리키는 노드이고, 값은 그 나가는 간선의 가중치입니다. 기본적으로 댕글링 노드에는 개인화 벡터(지정하지 않으면 균등)에 따라 나가는 간선을 부여합니다. 이 값은 기약 전이 행렬이 되도록 선택해야 합니다(google_matrix의 참고 사항을 보세요). dangling 딕셔너리를 personalization 딕셔너리와 같게 하는 경우가 흔합니다.

  **반환값:**
    **pagerank : 딕셔너리**
      노드를 키로 하고 PageRank를 값으로 하는 딕셔너리입니다.

  **예외:**
    **PowerIterationFailedConvergence**
      알고리즘이 거듭제곱 반복법의 지정된 반복 횟수 안에 지정된 허용 오차로 수렴하지 못한 경우.

  더 보기

  **[`google_matrix`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_analysis.pagerank_alg.google_matrix.html)**

  **[`birank()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.link_analysis.birank.html)**

  참고 사항

  고유벡터 계산은 거듭제곱 반복법으로 수행하며 수렴이 보장되지 않습니다. 허용 오차 `len(G) * tol`에 도달하면 반복을 멈춥니다. 반복 횟수가 `max_iter`를 초과하면 [`PowerIterationFailedConvergence`](../../exceptions.md#networkx.PowerIterationFailedConvergence "networkx.exception.PowerIterationFailedConvergence") 예외가 발생합니다.

  PageRank 알고리즘은 유향 그래프용으로 설계되었지만, 이 알고리즘은 입력 그래프가 유향 그래프인지 확인하지 않으며 유향 그래프의 각 간선을 두 개의 간선으로 변환하여 무향 그래프에서도 실행됩니다.

  참고 문헌

  [1]

  A. Langville and C. Meyer,
  “A survey of eigenvector methods of web information retrieval.”
  <http://citeseer.ist.psu.edu/713792.html>

  [2]

  Page, Lawrence; Brin, Sergey; Motwani, Rajeev and Winograd, Terry,
  The PageRank citation ranking: Bringing order to the Web. 1999
  <http://dbpubs.stanford.edu:8090/pub/showDoc.Fulltext?lang=en&doc=1999-66&format=pdf>

  예제

  ```python
  >>> G = nx.DiGraph(nx.path_graph(4))
  >>> pr = nx.pagerank(G, alpha=0.9)
  ```
