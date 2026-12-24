<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.eigenvector_centrality.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# eigenvector_centrality

**eigenvector_centrality(*G*, *max_iter=100*, *tol=1e-06*, *nstart=None*, *weight=None*)**
  그래프 G의 고유벡터 중심성을 계산합니다.

  고유벡터 중심성은 선행 노드의 중심성을 더해 노드의 중심성을 계산합니다. 노드 \(i\)의 중심성은 절댓값이 최대이며 양수인 고윳값 \(\lambda\)에 연관된 왼쪽 고유벡터의 \(i\)번째 요소입니다. 이러한 고유벡터 \(x\)는 다음 식에 의해 곱셈 상수를 제외하고 정의됩니다.

  \[\lambda x^T = x^T A,\]

  여기서 \(A\)는 그래프 G의 인접 행렬입니다. 행과 열의 곱의 정의에 따라 위 식은 다음과 동등합니다.

  \[\lambda x_i = \sum_{j\to i}x_j.\]

  즉 \(i\)의 선행 노드의 고유벡터 중심성을 더하면 \(i\)의 고유벡터 중심성에 \(\lambda\)를 곱한 값을 얻습니다. 무향 그래프의 경우 \(x\)는 익숙한 오른쪽 고유벡터 방정식 \(Ax = \lambda x\)의 해이기도 합니다.

  Perron–Frobenius 정리 [[1]](#rc5278aad1436-1)에 의해 G가 강하게 연결되어 있으면 고유벡터 \(x\)가 유일하게 존재하며 그 모든 항목은 순양수입니다.

  G가 강하게 연결되어 있지 않으면 \(\lambda\)에 연관된 왼쪽 고유벡터가 여러 개 있을 수 있으며, 일부 요소가 0일 수 있습니다.

  **매개변수:**
    **G : graph**
      networkx 그래프입니다.

    **max_iter : integer, optional (default=100)**
      거듭제곱 반복의 최대 횟수입니다.

    **tol : float, optional (default=1.0e-6)**
      거듭제곱 반복에서 수렴을 확인하는 데 사용하는 오차 허용값(유클리드 노름 기준)입니다.

    **nstart : dictionary, optional (default=None)**
      각 노드에 대한 거듭제곱 반복의 시작 값입니다. 거듭제곱법이 수렴하려면 원하는 고유벡터에 대한 사영이 0이 아니어야 합니다. None이면 이 구현은 안전한 선택인, 모든 값이 1인 벡터를 사용합니다.

    **weight : None or string, optional (default=None)**
      None이면 모든 간선 가중치를 같은 것으로 봅니다. 그렇지 않으면 가중치로 사용할 간선 속성의 이름입니다. 이 척도에서 가중치는 연결 강도로 해석됩니다.

  **반환값:**
    **nodes : 딕셔너리**
      노드를 키로, 고유벡터 중심성을 값으로 하는 딕셔너리입니다. 연관된 벡터의 유클리드 노름은 1이고 값은 음수가 아닙니다.

  **예외:**
    **NetworkXPointlessConcept**
      그래프 G가 널 그래프인 경우.

    **NetworkXError**
      `nstart`의 모든 값이 0인 경우.

    **PowerIterationFailedConvergence**
      알고리즘이 거듭제곱 반복법의 지정된 반복 횟수 안에 지정된 허용 오차로 수렴하지 못한 경우.

  더 보기

  **[`eigenvector_centrality_numpy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.eigenvector_centrality_numpy.html)**

  **[`pagerank()`](networkx.algorithms.link_analysis.pagerank_alg.pagerank.md#networkx.algorithms.link_analysis.pagerank_alg.pagerank "networkx.algorithms.link_analysis.pagerank_alg.pagerank")**

  **[`hits()`](networkx.algorithms.link_analysis.hits_alg.hits.md#networkx.algorithms.link_analysis.hits_alg.hits "networkx.algorithms.link_analysis.hits_alg.hits")**

  참고 사항

  고유벡터 중심성은 Landau [[2]](#rc5278aad1436-2)가 체스 토너먼트를 위해 도입했습니다. 이후 Wei [[3]](#rc5278aad1436-3)가 재발견했고, Kendall [[4]](#rc5278aad1436-4)이 스포츠 순위의 맥락에서 널리 알렸습니다. Berge는 사회적 연결에 기반한 그래프에 대한 일반적인 정의를 도입했습니다 [[5]](#rc5278aad1436-5). Bonacich [[6]](#rc5278aad1436-6)는 고유벡터 중심성을 다시 도입해 링크 분석에서 널리 쓰이게 했습니다.

  이 함수는 선행 노드의 중심성을 더하는 것에 해당하는 왼쪽 우세 고유벡터를 계산합니다. 이것이 일반적인 접근 방식입니다. 후속 노드의 중심성을 더하려면 먼저 `G.reverse()`로 그래프를 뒤집으세요.

  이 구현은 거듭제곱 반복 [[7]](#rc5278aad1436-7)을 사용해 주어진 벡터 `nstart`에서 시작하는 우세 고유벡터를 계산합니다. `nstart`의 우세 고유벡터에 대한 사영이 0이 아니면 수렴이 보장되며, 기본값을 사용하면 확실히 그렇게 됩니다.

  이 방법은 두 반복 사이에 계산된 벡터의 변화가 오차 허용값 `G.number_of_nodes() * tol`보다 작아지거나 `max_iter`번 반복한 뒤에 멈추지만, 두 번째 경우에는 예외가 발생합니다.

  이 구현은 인접 행렬 \(A\) 대신 \((A + I)\)를 사용합니다. 이렇게 바꾸면 고유벡터는 보존되면서 스펙트럼이 이동하므로, 절댓값이 최대인 음의 고윳값이 있는 네트워크에서도 수렴이 보장되기 때문입니다.

  참고 문헌

  [[1](#id1)]

  Abraham Berman and Robert J. Plemmons.
  “Nonnegative Matrices in the Mathematical Sciences.”
  Classics in Applied Mathematics. SIAM, 1994.

  [[2](#id2)]

  Edmund Landau.
  “Zur relativen Wertbemessung der Turnierresultate.”
  Deutsches Wochenschach, 11:366–369, 1895.

  [[3](#id3)]

  Teh-Hsing Wei.
  “The Algebraic Foundations of Ranking Theory.”
  PhD thesis, University of Cambridge, 1952.

  [[4](#id4)]

  Maurice G. Kendall.
  “Further contributions to the theory of paired comparisons.”
  Biometrics, 11(1):43–62, 1955.
  <https://www.jstor.org/stable/3001479>

  [[5](#id5)]

  Claude Berge
  “Théorie des graphes et ses applications.”
  Dunod, Paris, France, 1958.

  [[6](#id6)]

  Phillip Bonacich.
  “Technique for analyzing overlapping memberships.”
  Sociological Methodology, 4:176–185, 1972.
  <https://www.jstor.org/stable/270732>

  [[7](#id7)]

  Power iteration:: <https://en.wikipedia.org/wiki/Power_iteration>

  예제

  ```python
  >>> G = nx.path_graph(4)
  >>> centrality = nx.eigenvector_centrality(G)
  >>> sorted((v, f"{c:0.2f}") for v, c in centrality.items())
  [(0, '0.37'), (1, '0.60'), (2, '0.60'), (3, '0.37')]
  ```
