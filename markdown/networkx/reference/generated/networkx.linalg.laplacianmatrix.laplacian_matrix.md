<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.laplacian_matrix.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# laplacian_matrix

**laplacian_matrix(*G*, *nodelist=None*, *weight='weight'*)**
  G의 라플라시안 행렬을 반환합니다.

  그래프 라플라시안은 행렬 L = D - A입니다. 여기서 A는 인접 행렬이고 D는 노드 차수의 대각 행렬입니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프

    **nodelist : list, optional**
      행과 열은 nodelist의 노드 순서를 따릅니다. nodelist가 None이면 G.nodes()가 만들어 내는 순서를 따릅니다.

    **weight : string or None, optional (default=’weight’)**
      행렬의 각 값을 계산하는 데 사용할 간선 데이터 키입니다. None이면 각 간선의 가중치는 1입니다.

  **반환값:**
    **L : SciPy 희소 배열**
      G의 라플라시안 행렬입니다.

  더 보기

  **[`to_numpy_array()`](networkx.convert_matrix.to_numpy_array.md#networkx.convert_matrix.to_numpy_array "networkx.convert_matrix.to_numpy_array")**

  **[`normalized_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.normalized_laplacian_matrix.html)**

  **[`directed_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.directed_laplacian_matrix.html)**

  **[`directed_combinatorial_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.directed_combinatorial_laplacian_matrix.html)**

  **[`laplacian_spectrum()`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.spectrum.laplacian_spectrum.html)**

  참고 사항

  MultiGraph의 경우 간선 가중치를 합합니다.

  이 함수는 정규화되지 않은 행렬을 반환합니다. 정규화된 출력을 얻으려면 [`normalized_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.normalized_laplacian_matrix.html), [`directed_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.directed_laplacian_matrix.html) 또는 [`directed_combinatorial_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.directed_combinatorial_laplacian_matrix.html)를 사용하세요.

  이 계산은 그래프 `G`의 진출 차수를 사용합니다. 대신 진입 차수를 사용해 계산하려면 `G.reverse(copy=False)`를 사용하고 전치 행렬을 취하세요.

  참고 문헌

  [1]

  Langville, Amy N., and Carl D. Meyer. Google’s PageRank and Beyond:
  The Science of Search Engine Rankings. Princeton University Press, 2006.

  예제

  연결 요소가 여러 개인 그래프의 경우 L은 각 블록이 각 요소의 라플라시안 행렬인 블록 대각 행렬과 순열 닮음(permutation-similar)입니다.

  ```python
  >>> G = nx.Graph([(1, 2), (2, 3), (4, 5)])
  >>> print(nx.laplacian_matrix(G).toarray())
  [[ 1 -1  0  0  0]
   [-1  2 -1  0  0]
   [ 0 -1  1  0  0]
   [ 0  0  0  1 -1]
   [ 0  0  0 -1  1]]
  ```

  ```python
  >>> edges = [
  ...     (1, 2),
  ...     (2, 1),
  ...     (2, 4),
  ...     (4, 3),
  ...     (3, 4),
  ... ]
  >>> DiG = nx.DiGraph(edges)
  >>> print(nx.laplacian_matrix(DiG).toarray())
  [[ 1 -1  0  0]
   [-1  2 -1  0]
   [ 0  0  1 -1]
   [ 0  0 -1  1]]
  ```

  노드 4가 세 번째 열과 행으로 표현된다는 점에 주목하세요. 기본적으로 행/열 순서가 `G.nodes`의 순서, 즉 노드가 추가된 순서이기 때문입니다(간선 목록에서 4는 간선 (4, 3)의 노드 3보다 앞서 (2, 4)에 처음 나타납니다). 행렬의 노드 순서를 제어하려면 `nodelist` 인수를 사용하세요.

  ```python
  >>> print(nx.laplacian_matrix(DiG, nodelist=[1, 2, 3, 4]).toarray())
  [[ 1 -1  0  0]
   [-1  2  0 -1]
   [ 0  0  1 -1]
   [ 0  0 -1  1]]
  ```

  이 계산은 그래프 `G`의 진출 차수를 사용합니다. 대신 진입 차수를 사용해 계산하려면 `G.reverse(copy=False)`를 사용하고 전치 행렬을 취하세요.

  ```python
  >>> print(nx.laplacian_matrix(DiG.reverse(copy=False)).toarray().T)
  [[ 1 -1  0  0]
   [-1  1 -1  0]
   [ 0  0  2 -1]
   [ 0  0 -1  1]]
  ```
