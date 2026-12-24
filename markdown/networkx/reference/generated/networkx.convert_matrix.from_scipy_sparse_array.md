<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.from_scipy_sparse_array.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# from_scipy_sparse_array

**from_scipy_sparse_array(*A*, *parallel_edges=False*, *create_using=None*, *edge_attribute='weight'*)**
  SciPy 희소 배열로 주어진 인접 행렬에서 새 그래프를 만듭니다.

  **매개변수:**
    **A: scipy.sparse array**
      그래프의 인접 행렬 표현입니다.

    **parallel_edges : Boolean**
      이 값이 True이고 `create_using`이 다중 그래프이며 `A`가 정수 행렬이면, 행렬의 *(i, j)* 항목을 그래프에서 정점 *i*와 *j*를 잇는 평행 간선의 개수로 해석합니다. False이면 행렬의 항목을 두 정점을 잇는 단일 간선의 가중치로 해석합니다.

    **create_using : NetworkX 그래프 생성자, optional (default=nx.Graph)**
      만들 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다.

    **edge_attribute: string**
      행렬의 숫자 값을 저장할 간선 속성의 이름입니다. 데이터의 형은 행렬 항목의 형(int, float, (real,imag))과 같습니다.

  참고 사항

  간선은 희소 배열에 명시적으로 저장된 항목에서 생성되며, 명시적으로 저장된 0 항목도 포함됩니다. 희소 배열에 간선으로 취급해서는 안 되는 명시적인 0이 들어 있다면, 배열을 이 함수에 전달하기 전에 `A.eliminate_zeros()`를 호출하세요.

  유향 그래프의 경우 create_using=nx.DiGraph를 명시적으로 지정하세요. 그러면 A의 i,j 항목은 i에서 j로 가는 간선에 해당합니다.

  `create_using`이 [`networkx.MultiGraph`](../classes/multigraph.md#networkx.MultiGraph "networkx.MultiGraph") 또는 [`networkx.MultiDiGraph`](../classes/multidigraph.md#networkx.MultiDiGraph "networkx.MultiDiGraph")이고 `parallel_edges`가 True이며 `A`의 항목이 [`int`](../../../python/builtins/functions.md#int "(in Python v3.15)") 형이면, 이 함수는 평행 간선이 있는 (`create_using`으로 생성한) 다중 그래프를 반환합니다. 이 경우 `edge_attribute`는 무시됩니다.

  `create_using`이 무향 다중 그래프를 나타내면 행렬 `A`의 상삼각 부분이 나타내는 간선만 그래프에 추가됩니다.

  예제

  ```python
  >>> import scipy as sp
  >>> A = sp.sparse.eye_array(2, 2, k=1)
  >>> G = nx.from_scipy_sparse_array(A)
  ```

  `create_using`이 다중 그래프를 나타내고 행렬에 정수 항목만 있으며 `parallel_edges`가 False이면, 항목은 (평행 간선을 만들지 않고) 노드를 잇는 간선의 가중치로 취급됩니다.

  ```python
  >>> A = sp.sparse.csr_array([[1, 1], [1, 2]])
  >>> G = nx.from_scipy_sparse_array(A, create_using=nx.MultiGraph)
  >>> G[1][1]
  AtlasView({0: {'weight': 2}})
  ```

  `create_using`이 다중 그래프를 나타내고 행렬에 정수 항목만 있으며 `parallel_edges`가 True이면, 항목은 두 정점을 잇는 평행 간선의 개수로 취급됩니다.

  ```python
  >>> A = sp.sparse.csr_array([[1, 1], [1, 2]])
  >>> G = nx.from_scipy_sparse_array(
  ...     A, parallel_edges=True, create_using=nx.MultiGraph
  ... )
  >>> G[1][1]
  AtlasView({0: {'weight': 1}, 1: {'weight': 1}})
  ```
