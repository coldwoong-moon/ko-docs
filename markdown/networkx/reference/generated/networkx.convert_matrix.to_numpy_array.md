<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.to_numpy_array.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# to_numpy_array

**to_numpy_array(*G*, *nodelist=None*, *dtype=None*, *order=None*, *multigraph_weight=<built-in function sum>*, *weight='weight'*, *nonedge=0.0*)**
  그래프의 인접 행렬을 NumPy 배열로 반환합니다.

  **매개변수:**
    **G : graph**
      NumPy 배열을 만드는 데 사용할 NetworkX 그래프입니다.

    **nodelist : list, optional**
      행과 열은 `nodelist`의 노드 순서를 따릅니다. `nodelist`가 `None`이면 `G.nodes()`가 만들어 내는 순서를 따릅니다.

    **dtype : NumPy 데이터 타입, optional**
      배열을 초기화하는 데 사용할 NumPy 데이터 타입입니다. None이면 NumPy 기본값을 사용합니다. `weight=None`이면 구조화된 dtype을 사용할 수 있으며, 이때 dtype의 필드 이름으로 간선 속성을 조회합니다. 결과는 구조화된 배열이며, dtype의 이름 있는 각 필드는 해당 간선 속성의 인접 관계에 대응합니다. 자세한 내용은 예제를 참고하세요.

    **order : {‘C’, ‘F’}, optional**
      다차원 데이터를 메모리에 C 연속 순서(행 우선)로 저장할지 Fortran 연속 순서(열 우선)로 저장할지를 나타냅니다. None이면 NumPy 기본값을 사용합니다.

    **multigraph_weight : callable, optional**
      다중 그래프에서 가중치를 처리하는 방법을 결정하는 함수입니다. 이 함수는 가중치의 시퀀스를 받아 하나의 값을 반환해야 합니다. 기본값은 다중 간선의 가중치를 합하는 것입니다.

    **weight : string or None optional (default = ‘weight’)**
      간선 가중치로 사용할 숫자 값을 담은 간선 속성입니다. 간선에 이 속성이 없으면 대신 값 1을 사용합니다. 구조화된 dtype을 사용할 때는 `weight`가 반드시 `None`이어야 합니다.

    **nonedge : array_like (default = 0.0)**
      인접 행렬에서 간선이 없음을 나타내는 데 사용할 값입니다. 간선이 없는 곳에 해당하는 배열 값은 보통 0으로 설정합니다. 그러나 실제 간선에 해당하는 배열 값 중에도 0인 것이 있다면 이는 바람직하지 않을 수 있습니다. 그런 경우에는 간선이 없는 곳에 `nan` 같은 다른 값을 쓰는 편이 나을 수 있습니다.

  **반환값:**
    **A : NumPy ndarray**
      그래프의 인접 행렬입니다.

  **예외:**
    **NetworkXError**
      `dtype`이 구조화된 dtype이고 `G`가 다중 그래프인 경우.

    **ValueError**
      `dtype`이 구조화된 dtype이고 `weight`가 [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이 아닌 경우.

  더 보기

  **[`from_numpy_array`](networkx.convert_matrix.from_numpy_array.md#networkx.convert_matrix.from_numpy_array "networkx.convert_matrix.from_numpy_array")**

  참고 사항

  유향 그래프의 경우 `i, j` 항목은 `i`에서 `j`로 가는 간선에 해당합니다.

  인접 행렬의 항목은 `weight` 간선 속성으로 주어집니다. 간선에 가중치 속성이 없으면 항목의 값은 숫자 1로 설정됩니다. 다중(평행) 간선의 경우 항목의 값은 `multigraph_weight` 매개변수로 결정됩니다. 기본값은 각 평행 간선의 가중치 속성을 합하는 것입니다.

  `nodelist`에 `G`의 모든 노드가 들어 있지 않으면, 인접 행렬은 `nodelist`의 노드로 유도되는 `G`의 부분 그래프에서 만들어집니다.

  그래프의 자기 루프 간선에 사용하는 관례는 대각선 배열 항목의 값으로 간선의 가중치 속성(간선에 가중치 속성이 없으면 숫자 1)를 할당하는 것입니다. 간선 가중치를 두 배로 하는 다른 관례를 원한다면 결과 NumPy 배열을 다음과 같이 수정할 수 있습니다.

  ```python
  >>> import numpy as np
  >>> G = nx.Graph([(1, 1)])
  >>> A = nx.to_numpy_array(G)
  >>> A
  array([[1.]])
  >>> A[np.diag_indices_from(A)] *= 2
  >>> A
  array([[2.]])
  ```

  예제

  ```python
  >>> G = nx.MultiDiGraph()
  >>> G.add_edge(0, 1, weight=2)
  0
  >>> G.add_edge(1, 0)
  0
  >>> G.add_edge(2, 2, weight=3)
  0
  >>> G.add_edge(2, 2)
  1
  >>> nx.to_numpy_array(G, nodelist=[0, 1, 2])
  array([[0., 2., 0.],
         [1., 0., 0.],
         [0., 0., 4.]])
  ```

  `nodelist` 인수를 사용하면 `G`의 노드 중 `nodelist`에 없는 노드와 그 간선은 인접 행렬에 포함되지 않습니다. 다음은 그 예입니다.

  ```python
  >>> G = nx.Graph()
  >>> G.add_edge(3, 1)
  >>> G.add_edge(2, 0)
  >>> G.add_edge(2, 1)
  >>> G.add_edge(3, 0)
  >>> nx.to_numpy_array(G, nodelist=[1, 2, 3])
  array([[0., 1., 1.],
         [1., 0., 0.],
         [1., 0., 0.]])
  ```

  이 함수는 구조화된 dtype을 사용해 여러 간선 속성에 대한 인접 행렬을 만드는 데도 사용할 수 있습니다.

  ```python
  >>> G = nx.Graph()
  >>> G.add_edge(0, 1, weight=10)
  >>> G.add_edge(1, 2, cost=5)
  >>> G.add_edge(2, 3, weight=3, cost=-4.0)
  >>> dtype = np.dtype([("weight", int), ("cost", float)])
  >>> A = nx.to_numpy_array(G, dtype=dtype, weight=None)
  >>> A["weight"]
  array([[ 0, 10,  0,  0],
         [10,  0,  1,  0],
         [ 0,  1,  0,  3],
         [ 0,  0,  3,  0]])
  >>> A["cost"]
  array([[ 0.,  1.,  0.,  0.],
         [ 1.,  0.,  5.,  0.],
         [ 0.,  5.,  0., -4.],
         [ 0.,  0., -4.,  0.]])
  ```

  위에서 설명했듯이 “nonedge” 인수는 그래프에 실제로 가중치가 0인 간선이 있을 때 특히 유용합니다. nonedge 값을 0이 아닌 값으로 설정하면 가중치가 0인 간선과 실제로 간선이 없음을 나타내는 값을 훨씬 분명하게 구별할 수 있습니다.

  ```python
  >>> G = nx.Graph()
  >>> G.add_edge(3, 1, weight=2)
  >>> G.add_edge(2, 0, weight=0)
  >>> G.add_edge(2, 1, weight=0)
  >>> G.add_edge(3, 0, weight=1)
  >>> nx.to_numpy_array(G, nonedge=-1.0)
  array([[-1.,  2., -1.,  1.],
         [ 2., -1.,  0., -1.],
         [-1.,  0., -1.,  0.],
         [ 1., -1.,  0., -1.]])
  ```
