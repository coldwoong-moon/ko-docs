<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.to_scipy_sparse_array.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# to_scipy_sparse_array

**to_scipy_sparse_array(*G*, *nodelist=None*, *dtype=None*, *weight='weight'*, *format='csr'*)**
  그래프의 인접 행렬을 SciPy 희소 배열로 반환합니다.

  **매개변수:**
    **G : graph**
      희소 배열을 만드는 데 사용할 NetworkX 그래프입니다.

    **nodelist : list, optional**
      행과 열은 `nodelist`의 노드 순서를 따릅니다. `nodelist`가 None이면 `G.nodes()`가 만들어 내는 순서를 따릅니다.

    **dtype : NumPy 데이터 타입, optional**
      배열을 초기화하는 데 사용할 유효한 NumPy dtype입니다. None이면 NumPy 기본값을 사용합니다.

    **weight : string or None, optional (default=’weight’)**
      간선 가중치로 사용할 숫자 값을 담은 간선 속성입니다. None이면 모든 간선의 가중치가 1입니다.

    **format : str in {‘bsr’, ‘csr’, ‘csc’, ‘coo’, ‘lil’, ‘dia’, ‘dok’}**
      반환할 희소 배열의 형식입니다(기본값 ‘csr’). 알고리즘에 따라 희소 배열의 다른 구현이 더 나은 성능을 낼 수 있습니다. 자세한 내용은 [[1]](#rb0697013b229-1)을 참고하세요.

  **반환값:**
    **A : SciPy 희소 배열**
      그래프의 인접 행렬입니다.

  참고 사항

  유향 그래프의 경우 행렬의 `i, j` 항목은 `i`에서 `j`로 가는 간선에 해당합니다.

  인접 행렬의 값은 `weight` 매개변수에 지정된 간선 속성을 사용해 채웁니다. 간선에 이 속성이 없으면 항목의 값은 1입니다.

  다중 간선의 경우 행렬 값은 간선 가중치의 합입니다.

  `nodelist`에 `G`의 모든 노드가 들어 있지 않으면, 인접 행렬은 `nodelist`의 노드로 유도되는 `G`의 부분 그래프에서 만들어집니다.

  그래프의 자기 루프 간선에 사용하는 관례는 대각선 행렬 항목의 값으로 간선의 가중치 속성(간선에 가중치 속성이 없으면 숫자 1)를 할당하는 것입니다. 간선 가중치를 두 배로 하는 다른 관례를 원한다면 결과 배열을 다음과 같이 수정할 수 있습니다:

  ```python
  >>> G = nx.Graph([(1, 1)])
  >>> A = nx.to_scipy_sparse_array(G)
  >>> A.toarray()
  array([[1]])
  >>> A.setdiag(A.diagonal() * 2)
  >>> A.toarray()
  array([[2]])
  ```

  참고 문헌

  [[1](#id1)]

  Scipy Dev. References, “Sparse Arrays”,
  <https://docs.scipy.org/doc/scipy/reference/sparse.html>

  예제

  기본 사용법은 다음과 같습니다.

  ```python
  >>> G = nx.path_graph(4)
  >>> A = nx.to_scipy_sparse_array(G)
  >>> A
  <Compressed Sparse Row sparse array of dtype 'int64'
      with 6 stored elements and shape (4, 4)>
  ```

  ```python
  >>> A.toarray()
  array([[0, 1, 0, 0],
         [1, 0, 1, 0],
         [0, 1, 0, 1],
         [0, 0, 1, 0]])
  ```

  참고

  이 예제에서는 인접 행렬을 더 보기 쉽게 나타내기 위해 `toarray` 메서드를 사용합니다. 인접 행렬의 밀집 표현이 필요하면 대신 [`to_numpy_array`](networkx.convert_matrix.to_numpy_array.md#networkx.convert_matrix.to_numpy_array "networkx.convert_matrix.to_numpy_array")를 사용하세요.

  유향 그래프의 예입니다.

  ```python
  >>> G = nx.DiGraph([(0, 1), (1, 2), (2, 3)])
  >>> nx.to_scipy_sparse_array(G).toarray()
  array([[0, 1, 0, 0],
         [0, 0, 1, 0],
         [0, 0, 0, 1],
         [0, 0, 0, 0]])
  ```

  ```python
  >>> H = G.reverse()
  >>> H.edges
  OutEdgeView([(1, 0), (2, 1), (3, 2)])
  >>> nx.to_scipy_sparse_array(H).toarray()
  array([[0, 0, 0, 0],
         [1, 0, 0, 0],
         [0, 1, 0, 0],
         [0, 0, 1, 0]])
  ```

  기본적으로 인접 행렬의 행과 열 순서는 `G`의 노드 순서로 결정됩니다.

  ```python
  >>> G = nx.Graph()
  >>> G.add_nodes_from([3, 5, 0, 1])
  >>> G.add_edges_from([(1, 3), (1, 5)])
  >>> nx.to_scipy_sparse_array(G).toarray()
  array([[0, 0, 0, 1],
         [0, 0, 0, 1],
         [0, 0, 0, 0],
         [1, 1, 0, 0]])
  ```

  행의 순서는 `nodelist`로 바꿀 수 있습니다.

  ```python
  >>> ordered = [0, 1, 3, 5]
  >>> nx.to_scipy_sparse_array(G, nodelist=ordered).toarray()
  array([[0, 0, 0, 0],
         [0, 0, 1, 1],
         [0, 1, 0, 0],
         [0, 1, 0, 0]])
  ```

  `nodelist`에 `G`의 노드 중 일부만 들어 있으면 그 노드로 유도되는 부분 그래프의 인접 행렬이 만들어집니다.

  ```python
  >>> nx.to_scipy_sparse_array(G, nodelist=[1, 3, 5]).toarray()
  array([[0, 1, 1],
         [1, 0, 0],
         [1, 0, 0]])
  ```

  인접 행렬의 값은 `weight` 매개변수로 지정한 간선 속성에서 가져옵니다.

  ```python
  >>> G = nx.path_graph(4)
  >>> nx.set_edge_attributes(
  ...     G, values={(0, 1): 1, (1, 2): 10, (2, 3): 2}, name="weight"
  ... )
  >>> nx.set_edge_attributes(
  ...     G, values={(0, 1): 50, (1, 2): 35, (2, 3): 10}, name="capacity"
  ... )
  >>> nx.to_scipy_sparse_array(G).toarray()  # Default weight="weight"
  array([[ 0,  1,  0,  0],
         [ 1,  0, 10,  0],
         [ 0, 10,  0,  2],
         [ 0,  0,  2,  0]])
  >>> nx.to_scipy_sparse_array(G, weight="capacity").toarray()
  array([[ 0, 50,  0,  0],
         [50,  0, 35,  0],
         [ 0, 35,  0, 10],
         [ 0,  0, 10,  0]])
  ```

  `weight` 속성이 없는 간선의 값은 기본적으로 1입니다.

  ```python
  >>> G[1][2].pop("capacity")
  35
  >>> nx.to_scipy_sparse_array(G, weight="capacity").toarray()
  array([[ 0, 50,  0,  0],
         [50,  0,  1,  0],
         [ 0,  1,  0, 10],
         [ 0,  0, 10,  0]])
  ```

  `G`가 다중 그래프이면 인접 행렬의 값은 각 간선 키에 대한 `weight` 간선 속성의 합으로 주어집니다.

  ```python
  >>> G = nx.MultiDiGraph([(0, 1), (0, 1), (0, 1), (2, 0)])
  >>> nx.to_scipy_sparse_array(G).toarray()
  array([[0, 3, 0],
         [0, 0, 0],
         [1, 0, 0]])
  ```
