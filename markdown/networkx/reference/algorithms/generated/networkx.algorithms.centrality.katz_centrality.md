<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.katz_centrality.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# katz_centrality

**katz_centrality(*G*, *alpha=0.1*, *beta=1.0*, *max_iter=1000*, *tol=1e-06*, *nstart=None*, *normalized=True*, *weight=None*)**
  그래프 G에 있는 노드의 Katz 중심성을 계산합니다.

  Katz 중심성은 이웃의 중심성을 바탕으로 노드의 중심성을 계산합니다. 이는 고유벡터 중심성을 일반화한 것입니다. 노드 \(i\)의 Katz 중심성은 다음과 같습니다.

  \[x_i = \alpha \sum_{j} A_{ij} x_j + \beta,\]

  여기서 \(A\)는 고윳값이 \(\lambda\)인 그래프 G의 인접 행렬입니다.

  매개변수 \(\beta\)는 초기 중심성을 제어하며, 다음이 성립합니다.

  \[\alpha < \frac{1}{\lambda_{\max}}.\]

  Katz 중심성은 직접 이웃(1차 노드)의 수와, 이 직접 이웃을 통해 해당 노드에 연결되는 네트워크의 다른 모든 노드의 수를 측정해 네트워크 안에서 노드의 상대적 영향력을 계산합니다.

  매개변수 \(\beta\)를 통해 직접 이웃에 추가 가중치를 줄 수 있습니다. 반면 먼 이웃과의 연결에는 감쇠 인자 \(\alpha\)로 불이익을 줍니다. Katz 중심성을 올바르게 계산하려면 이 인자가 인접 행렬의 가장 큰 고윳값의 역수보다 엄격히 작아야 합니다. 자세한 내용은 [[1]](#r7b5f5f66f830-1)에 있습니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프입니다.

    **alpha : float, optional (default=0.1)**
      감쇠 인자입니다

    **beta : scalar or dictionary, optional (default=1.0)**
      직접 이웃에 부여하는 가중치입니다. 스칼라가 아니면 딕셔너리에 모든 노드의 값이 있어야 합니다.

    **max_iter : integer, optional (default=1000)**
      거듭제곱법의 최대 반복 횟수입니다.

    **tol : float, optional (default=1.0e-6)**
      거듭제곱법 반복의 수렴 여부를 확인하는 데 사용하는 오차 허용값입니다.

    **nstart : dictionary, optional**
      각 노드에 대한 Katz 반복의 시작 값입니다.

    **normalized : bool, optional (default=True)**
      True이면 결과 값을 정규화합니다.

    **weight : None or string, optional (default=None)**
      None이면 모든 간선 가중치를 같은 것으로 봅니다. 그렇지 않으면 가중치로 사용할 간선 속성의 이름입니다. 이 척도에서 가중치는 연결 강도로 해석됩니다.

  **반환값:**
    **nodes : 딕셔너리**
      노드를 키로, Katz 중심성을 값으로 하는 딕셔너리입니다.

  **예외:**
    **NetworkXError**
      매개변수 `beta`가 스칼라가 아니면서 적어도 한 노드의 값이 없는 경우

    **PowerIterationFailedConvergence**
      알고리즘이 거듭제곱 반복법의 지정된 반복 횟수 안에 지정된 허용 오차로 수렴하지 못한 경우.

  더 보기

  **[`katz_centrality_numpy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.katz_centrality_numpy.html)**

  **[`eigenvector_centrality`](networkx.algorithms.centrality.eigenvector_centrality.md#networkx.algorithms.centrality.eigenvector_centrality "networkx.algorithms.centrality.eigenvector_centrality")**

  **[`eigenvector_centrality_numpy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.eigenvector_centrality_numpy.html)**

  **[`pagerank()`](networkx.algorithms.link_analysis.pagerank_alg.pagerank.md#networkx.algorithms.link_analysis.pagerank_alg.pagerank "networkx.algorithms.link_analysis.pagerank_alg.pagerank")**

  **[`hits()`](networkx.algorithms.link_analysis.hits_alg.hits.md#networkx.algorithms.link_analysis.hits_alg.hits "networkx.algorithms.link_analysis.hits_alg.hits")**

  참고 사항

  Katz 중심성은 [[2]](#r7b5f5f66f830-2)에서 도입되었습니다.

  이 알고리즘은 거듭제곱법을 사용해 `G`의 인접 행렬의 가장 큰 고윳값에 해당하는 고유벡터를 찾습니다. 알고리즘이 수렴하려면 매개변수 `alpha`가 인접 행렬의 가장 큰 고윳값의 역수보다 엄격히 작아야 합니다. `max(nx.adjacency_spectrum(G))`를 사용해 인접 행렬의 가장 큰 고윳값 \(\lambda_{\max}\)를 구할 수 있습니다. 반복은 `max_iter`번 반복하거나 오차 허용값 `number_of_nodes(G) * tol`에 도달하면 멈춥니다.

  강하게 연결된 그래프에서는 \(\alpha \to 1/\lambda_{\max}\)이고 \(\beta > 0\)일 때 Katz 중심성이 고유벡터 중심성의 결과에 가까워집니다.

  유향 그래프에서는 그래프의 들어오는 간선에 해당하는 “왼쪽” 고유벡터를 찾습니다. 나가는 간선에 대한 Katz 중심성을 구하려면 먼저 `G.reverse()`로 그래프를 뒤집으세요.

  참고 문헌

  [[1](#id1)]

  Mark E. J. Newman:
  Networks: An Introduction.
  Oxford University Press, USA, 2010, p. 720.

  [[2](#id2)]

  Leo Katz:
  A New Status Index Derived from Sociometric Index.
  Psychometrika 18(1):39–43, 1953
  <https://link.springer.com/content/pdf/10.1007/BF02289026.pdf>

  예제

  ```python
  >>> import math
  >>> G = nx.path_graph(4)
  >>> phi = (1 + math.sqrt(5)) / 2.0  # largest eigenvalue of adj matrix
  >>> centrality = nx.katz_centrality(G, 1 / phi - 0.01)
  >>> for n, c in sorted(centrality.items()):
  ...     print(f"{n} {c:.2f}")
  0 0.37
  1 0.60
  2 0.60
  3 0.37
  ```
