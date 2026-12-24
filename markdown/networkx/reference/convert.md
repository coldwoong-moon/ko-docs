<!-- 원문: https://networkx.org/documentation/stable/reference/convert.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 다른 데이터 형식과의 변환

## NetworkX 그래프로

NetworkX 그래프와 다른 형식을 서로 변환하는 함수입니다.

데이터를 NetworkX 그래프로 변환하는 권장 방법은 그래프 생성자를 통하는 것입니다. 생성자는 입력 타입을 추측해 자동으로 변환하려고 하는 to_networkx_graph() 함수를 호출합니다.

### 예제

딕셔너리의 딕셔너리에서 간선이 하나인 그래프를 만듭니다.

```python
>>> d = {0: {1: 1}}  # dict-of-dicts single edge (0,1)
>>> G = nx.Graph(d)
```

### 함께 보기

nx_agraph, nx_pydot

|  |  |
| --- | --- |
| [`to_networkx_graph`](generated/networkx.convert.to_networkx_graph.md#networkx.convert.to_networkx_graph "networkx.convert.to_networkx_graph")(data[, create_using, ...]) | 알려진 자료 구조에서 NetworkX 그래프를 만듭니다. |

## 딕셔너리

|  |  |
| --- | --- |
| [`to_dict_of_dicts`](https://networkx.org/documentation/stable/reference/generated/networkx.convert.to_dict_of_dicts.html)(G[, nodelist, edge_data]) | 그래프의 인접 표현을 딕셔너리의 딕셔너리로 반환합니다. |
| [`from_dict_of_dicts`](https://networkx.org/documentation/stable/reference/generated/networkx.convert.from_dict_of_dicts.html)(d[, create_using, ...]) | 딕셔너리의 딕셔너리에서 그래프를 만들어 반환합니다. |

## 리스트

|  |  |
| --- | --- |
| [`to_dict_of_lists`](https://networkx.org/documentation/stable/reference/generated/networkx.convert.to_dict_of_lists.html)(G[, nodelist]) | 그래프의 인접 표현을 리스트의 딕셔너리로 반환합니다. |
| [`from_dict_of_lists`](https://networkx.org/documentation/stable/reference/generated/networkx.convert.from_dict_of_lists.html)(d[, create_using]) | 리스트의 딕셔너리에서 그래프를 만들어 반환합니다. |
| [`to_edgelist`](https://networkx.org/documentation/stable/reference/generated/networkx.convert.to_edgelist.html)(G[, nodelist]) | 그래프의 간선 리스트를 반환합니다. |
| [`from_edgelist`](https://networkx.org/documentation/stable/reference/generated/networkx.convert.from_edgelist.html)(edgelist[, create_using]) | 간선 리스트에서 그래프를 만들어 반환합니다. |

## Numpy

NetworkX 그래프와 numpy 배열, scipy 희소 배열, pandas DataFrame 같은 일반적인 데이터 컨테이너를 서로 변환하는 함수입니다.

데이터를 NetworkX 그래프로 변환하는 권장 방법은 그래프 생성자를 통하는 것입니다. 생성자는 입력 타입을 추측해 자동으로 변환하려고 하는 [`to_networkx_graph`](generated/networkx.convert.to_networkx_graph.md#networkx.convert.to_networkx_graph "networkx.convert.to_networkx_graph") 함수를 호출합니다.

### 예제

numpy 배열에서 노드가 10개인 무작위 그래프를 만듭니다.

```python
>>> import numpy as np
>>> rng = np.random.default_rng()
>>> a = rng.integers(low=0, high=2, size=(10, 10))
>>> DG = nx.from_numpy_array(a, create_using=nx.DiGraph)
```

또는 동등하게 다음과 같이 합니다.

```python
>>> DG = nx.DiGraph(a)
```

이는 `a`의 타입에 따라 내부적으로 [`from_numpy_array`](generated/networkx.convert_matrix.from_numpy_array.md#networkx.convert_matrix.from_numpy_array "networkx.convert_matrix.from_numpy_array")를 호출합니다.

### 함께 보기

nx_agraph, nx_pydot

|  |  |
| --- | --- |
| [`to_numpy_array`](generated/networkx.convert_matrix.to_numpy_array.md#networkx.convert_matrix.to_numpy_array "networkx.convert_matrix.to_numpy_array")(G[, nodelist, dtype, order, ...]) | 그래프의 인접 행렬을 NumPy 배열로 반환합니다. |
| [`from_numpy_array`](generated/networkx.convert_matrix.from_numpy_array.md#networkx.convert_matrix.from_numpy_array "networkx.convert_matrix.from_numpy_array")(A[, parallel_edges, ...]) | 2차원 NumPy 배열에서 그래프를 만들어 반환합니다. |

## Scipy

|  |  |
| --- | --- |
| [`to_scipy_sparse_array`](generated/networkx.convert_matrix.to_scipy_sparse_array.md#networkx.convert_matrix.to_scipy_sparse_array "networkx.convert_matrix.to_scipy_sparse_array")(G[, nodelist, dtype, ...]) | 그래프의 인접 행렬을 SciPy 희소 배열로 반환합니다. |
| [`from_scipy_sparse_array`](generated/networkx.convert_matrix.from_scipy_sparse_array.md#networkx.convert_matrix.from_scipy_sparse_array "networkx.convert_matrix.from_scipy_sparse_array")(A[, parallel_edges, ...]) | SciPy 희소 배열로 주어진 인접 행렬에서 새 그래프를 만듭니다. |

## Pandas

|  |  |
| --- | --- |
| [`to_pandas_adjacency`](https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.to_pandas_adjacency.html)(G[, nodelist, dtype, ...]) | 그래프의 인접 행렬을 Pandas DataFrame으로 반환합니다. |
| [`from_pandas_adjacency`](https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.from_pandas_adjacency.html)(df[, create_using, ...]) | Pandas DataFrame에서 그래프를 만들어 반환합니다. |
| [`to_pandas_edgelist`](generated/networkx.convert_matrix.to_pandas_edgelist.md#networkx.convert_matrix.to_pandas_edgelist "networkx.convert_matrix.to_pandas_edgelist")(G[, source, target, ...]) | 그래프의 간선 리스트를 Pandas DataFrame으로 반환합니다. |
| [`from_pandas_edgelist`](generated/networkx.convert_matrix.from_pandas_edgelist.md#networkx.convert_matrix.from_pandas_edgelist "networkx.convert_matrix.from_pandas_edgelist")(df[, source, target, ...]) | 간선 리스트가 담긴 Pandas DataFrame에서 그래프를 만들어 반환합니다. |
