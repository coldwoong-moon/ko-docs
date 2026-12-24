<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.from_numpy_array.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# from_numpy_array

**from_numpy_array(*A*, *parallel_edges=False*, *create_using=None*, *edge_attr='weight'*, *, *nodelist=None*, *nonedge=0*)**
  2차원 NumPy 배열에서 그래프를 만들어 반환합니다.

  2D NumPy 배열을 그래프의 인접 행렬로 해석합니다.

  **매개변수:**
    **A : a 2D numpy.ndarray**
      그래프의 인접 행렬 표현입니다.

    **parallel_edges : Boolean**
      이 값이 True이고 `create_using`이 다중 그래프이며 `A`가 정수 배열이면, 배열의 항목 *(i, j)*를 그래프에서 정점 *i*와 *j*를 잇는 평행 간선의 수로 해석합니다. False이면 배열의 항목을 정점을 잇는 단일 간선의 가중치로 해석합니다.

    **create_using : NetworkX 그래프 생성자, optional (default=nx.Graph)**
      만들 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다.

    **edge_attr : String, optional (default=”weight”)**
      각 간선에서 배열 값을 할당할 속성입니다. None이면 간선 속성을 할당하지 않습니다.

    **nodelist : sequence of nodes, optional**
      그래프의 노드로 사용할 객체의 시퀀스입니다. 제공하는 경우 노드 리스트의 길이는 `A`의 차원과 같아야 합니다. 기본값은 [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이며, 이 경우 노드는 `range(n)`에서 가져옵니다.

    **nonedge : array_like (default = 0)**
      인접 행렬에서 간선이 아님을 나타내는 데 사용하는 값입니다. `A`에서 이 값과 같은 항목은 간선으로 추가되지 않습니다. 배열의 dtype이 숫자형이면 간선이 아님을 나타내는 기본값은 `0`이며, 값이 `0`인 항목은 간선으로 취급하지 않는다는 뜻입니다. 가중치가 `0`인 간선을 만들려면 다른 센티널(예: `nan`)을 사용하세요.

  더 보기

  **[`to_numpy_array`](networkx.convert_matrix.to_numpy_array.md#networkx.convert_matrix.to_numpy_array "networkx.convert_matrix.to_numpy_array")**

  참고 사항

  유향 그래프의 경우 create_using=nx.DiGraph를 명시적으로 지정하세요. 그러면 A의 i,j 항목은 i에서 j로 가는 간선에 해당합니다.

  `create_using`이 [`networkx.MultiGraph`](../classes/multigraph.md#networkx.MultiGraph "networkx.MultiGraph") 또는 [`networkx.MultiDiGraph`](../classes/multidigraph.md#networkx.MultiDiGraph "networkx.MultiDiGraph")이고, `parallel_edges`가 True이며, `A`의 항목이 [`int`](../../../python/builtins/functions.md#int "(in Python v3.15)") 유형이면 이 함수는 평행 간선이 있는 (`create_using`과 같은 유형의) 다중 그래프를 반환합니다.

  `create_using`이 무향 다중 그래프를 나타내면 배열 `A`의 위쪽 삼각형이 나타내는 간선만 그래프에 추가됩니다.

  `edge_attr`이 거짓으로 평가되는 값(False 또는 None)이면 간선 속성을 할당하지 않고, 배열 데이터를 간선의 유무를 나타내는 이진 마스크처럼 취급합니다. 그렇지 않으면 속성을 다음과 같이 할당합니다.

  NumPy 배열의 각 항목이 단일 데이터 타입이면 적절한 Python 데이터 타입으로 변환됩니다.

  NumPy 배열에 사용자 지정 복합 데이터 타입이 있으면 데이터 필드의 이름이 결과 NetworkX 그래프에서 속성 키로 사용됩니다.

  예제

  간선에 단순한 정수 가중치를 주는 예입니다.

  ```python
  >>> import numpy as np
  >>> A = np.array([[1, 1], [2, 1]])
  >>> G = nx.from_numpy_array(A)
  >>> G.edges(data=True)
  EdgeDataView([(0, 0, {'weight': 1}), (0, 1, {'weight': 2}), (1, 1, {'weight': 1})])
  ```

  `create_using`이 다중 그래프를 나타내고 배열에 정수 항목만 있으며 `parallel_edges`가 False이면, 항목을 노드를 잇는 간선의 가중치로 취급합니다(평행 간선은 만들지 않습니다).

  ```python
  >>> A = np.array([[1, 1], [1, 2]])
  >>> G = nx.from_numpy_array(A, create_using=nx.MultiGraph)
  >>> G[1][1]
  AtlasView({0: {'weight': 2}})
  ```

  `create_using`이 다중 그래프를 나타내고 배열에 정수 항목만 있으며 `parallel_edges`가 True이면, 항목을 두 정점을 잇는 평행 간선의 수로 취급합니다.

  ```python
  >>> A = np.array([[1, 1], [1, 2]])
  >>> temp = nx.MultiGraph()
  >>> G = nx.from_numpy_array(A, parallel_edges=True, create_using=temp)
  >>> G[1][1]
  AtlasView({0: {'weight': 1}, 1: {'weight': 1}})
  ```

  간선이 아님을 나타내는 센티널로 `nan`을 사용하면 가중치가 0인 간선을 허용할 수 있습니다.

  ```python
  >>> A = np.array([[np.nan, 0.0], [0.0, np.nan]])
  >>> G = nx.from_numpy_array(A, nonedge=np.nan)
  >>> sorted(G.edges(data=True))
  [(0, 1, {'weight': 0.0})]
  ```

  간선의 사용자 정의 복합 데이터 타입:

  ```python
  >>> dt = [("weight", float), ("cost", int)]
  >>> A = np.array([[(1.0, 2)]], dtype=dt)
  >>> G = nx.from_numpy_array(A)
  >>> G.edges()
  EdgeView([(0, 0)])
  >>> G[0][0]["cost"]
  2
  >>> G[0][0]["weight"]
  1.0
  ```
