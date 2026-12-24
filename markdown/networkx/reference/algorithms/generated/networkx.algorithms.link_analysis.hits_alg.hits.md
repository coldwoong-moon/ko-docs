<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_analysis.hits_alg.hits.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# hits

**hits(*G*, *max_iter=100*, *tol=1e-08*, *nstart=None*, *normalized=True*, *, *method='power_iteration'*)**
  노드의 HITS 허브 값과 권위 값을 반환합니다.

  HITS 알고리즘은 노드마다 두 개의 수를 계산합니다. 권위(authority)는 들어오는 링크를 바탕으로 노드의 가치를 추정합니다. 허브(hub)는 나가는 링크를 바탕으로 노드의 가치를 추정합니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프

    **max_iter : integer, optional**
      거듭제곱법의 최대 반복 횟수입니다.

    **tol : float, optional**
      거듭제곱법 반복의 수렴 여부를 확인하는 데 사용하는 오차 허용값입니다.

    **nstart : dictionary, optional**
      거듭제곱법 반복에서 각 노드의 시작 값입니다.

    **normalized : bool (default=True)**
      모든 값의 합으로 결과를 정규화합니다.

    **method : string (default=”power_iteration”)**
      사용할 구현으로, “power_iteration” 또는 “svd”입니다. “svd” 방법은 `scipy.sparse.linalg.svds`를 사용하여 인접 행렬의 가장 큰 특잇값/특이벡터에서 값을 계산합니다.

  **반환값:**
    **(hubs,authorities) : 딕셔너리 두 개로 된 튜플**
      노드를 키로 하며 각각 허브 값과 권위 값을 담은 두 딕셔너리입니다.

  **예외:**
    **PowerIterationFailedConvergence**
      알고리즘이 거듭제곱 반복법의 지정된 반복 횟수 안에 지정된 허용 오차로 수렴하지 못한 경우.

    **ValueError**
      `method`가 “power_iteration”이나 “svd”가 아닌 경우.

  참고 사항

  `method="power_iteration"`이면 고유벡터 계산은 거듭제곱 반복법으로 수행하며 수렴이 보장되지 않습니다. 반복은 `max_iter`번 반복한 후 또는 연속한 두 반복 사이의 허브 값 변화가 `tol`보다 작을 때 멈춥니다. `method="svd"`이면 `max_iter`와 `tol`은 `scipy.sparse.linalg.svds`에 전달됩니다.

  HITS 알고리즘은 유향 그래프용으로 설계되었지만, 이 알고리즘은 입력 그래프가 유향 그래프인지 확인하지 않으며 무향 그래프에서도 실행됩니다.

  참고 문헌

  [1]

  A. Langville and C. Meyer,
  “A survey of eigenvector methods of web information retrieval.”
  <https://epubs.siam.org/doi/epdf/10.1137/S0036144503424786>

  [2]

  Jon Kleinberg,
  Authoritative sources in a hyperlinked environment
  Journal of the ACM 46 (5): 604-32, 1999.
  <https://www.cs.cornell.edu/home/kleinber/auth.pdf>
  doi:10.1145/324133.324140.

  예제

  ```python
  >>> G = nx.path_graph(4)
  >>> h, a = nx.hits(G)
  ```
