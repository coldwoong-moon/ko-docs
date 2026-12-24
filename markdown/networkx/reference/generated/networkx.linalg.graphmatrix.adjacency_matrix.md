<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.linalg.graphmatrix.adjacency_matrix.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# adjacency_matrix

**adjacency_matrix(*G*, *nodelist=None*, *dtype=None*, *weight='weight'*, *, *format='csr'*)**
  `G`의 인접 행렬을 반환합니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프

    **nodelist : list, optional**
      행과 열은 `nodelist`의 노드 순서를 따릅니다. `nodelist=None`(기본값)이면 `G.nodes()`가 만들어 내는 순서를 따릅니다.

    **dtype : NumPy 데이터 타입, optional**
      배열에 사용할 데이터 타입입니다. [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이면 NumPy 기본값을 사용합니다.

    **weight : string or None, optional (default=’weight’)**
      행렬의 각 값을 제공하는 데 사용할 간선 데이터 키입니다. None이면 각 간선의 가중치는 1입니다.

    **format : str in {‘bsr’, ‘csr’, ‘csc’, ‘coo’, ‘lil’, ‘dia’, ‘dok’, ‘dense’}**
      반환할 배열의 유형입니다(기본값 ‘csr’). ‘dense’이면 SciPy 희소 배열 대신 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html)를 반환합니다.

  **반환값:**
    **A : SciPy 희소 배열 또는 numpy ndarray**
      G의 인접 행렬 표현입니다.

  더 보기

  **[`to_numpy_array`](https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.to_numpy_array.html)**

  **[`to_scipy_sparse_array`](https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.to_scipy_sparse_array.html)**

  **[`to_dict_of_dicts`](https://networkx.org/documentation/stable/reference/generated/networkx.convert.to_dict_of_dicts.html)**

  **[`adjacency_spectrum`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.spectrum.adjacency_spectrum.html)**

  참고 사항

  유향 그래프의 경우 `i, j` 항목은 `i`에서 `j`로 가는 간선에 해당합니다.

  순수 Python 인접 행렬 표현을 원한다면 [`to_dict_of_dicts()`](https://networkx.org/documentation/stable/reference/generated/networkx.convert.to_dict_of_dicts.html)를 사용해 보세요. 희소 행렬처럼 접근할 수 있는 딕셔너리의 딕셔너리 형식을 반환합니다.

  평행 간선이 있는 다중 그래프의 경우 가중치를 합합니다. 다른 옵션은 [`networkx.convert_matrix.to_numpy_array()`](networkx.convert_matrix.to_numpy_array.md#networkx.convert_matrix.to_numpy_array "networkx.convert_matrix.to_numpy_array")를 참고하세요.

  그래프의 자기 루프 간선에 사용하는 관례는 대각선 행렬 항목의 값으로 간선 가중치 속성(간선에 가중치 속성이 없으면 숫자 1)를 할당하는 것입니다. 간선 가중치를 두 배로 하는 다른 관례를 원한다면 결과 SciPy 희소 배열을 다음과 같이 수정할 수 있습니다:

  ```python
  >>> G = nx.Graph([(1, 1)])
  >>> A = nx.adjacency_matrix(G)
  >>> A.toarray()
  array([[1]])
  >>> A.setdiag(A.diagonal() * 2)
  >>> A.toarray()
  array([[2]])
  ```
