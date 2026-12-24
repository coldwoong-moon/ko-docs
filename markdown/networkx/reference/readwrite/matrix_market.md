<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/matrix_market.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Matrix Market

[Matrix Market](https://math.nist.gov/MatrixMarket/formats.html) 교환 형식은 NIST가 기술한 텍스트 기반 파일 형식입니다. Matrix Market은 희소 행렬을 위한 **좌표 형식**(coordinate format)과 밀집 행렬을 위한 **배열 형식**(array format)을 모두 지원합니다. [`scipy.io`](https://docs.scipy.org/doc/scipy/reference/io.html) 모듈은 Matrix Market 형식의 데이터를 각각 읽고 쓰는 [`scipy.io.mmread`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.io.mmread.html) 함수와 [`scipy.io.mmwrite`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.io.mmwrite.html) 함수를 제공합니다. 이 함수는 데이터가 **배열** 형식인지 **좌표** 형식인지에 따라 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html) 객체 또는 [`scipy.sparse.coo_matrix`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.sparse.coo_matrix.html) 객체로 동작합니다. 이 함수를 NetworkX의 [`convert_matrix`](../convert.md#module-networkx.convert_matrix "networkx.convert_matrix") 모듈에 있는 함수와 결합해 Matrix Market 형식의 그래프를 읽고 쓸 수 있습니다.

## 예제

밀집 행렬을 위한 Matrix Market의 **배열 형식**을 사용해 그래프 읽고 쓰기:

```python
>>> import scipy as sp
>>> import io  # Use BytesIO as a stand-in for a Python file object
>>> fh = io.BytesIO()

>>> G = nx.complete_graph(5)
>>> a = nx.to_numpy_array(G)
>>> print(a)
[[0. 1. 1. 1. 1.]
 [1. 0. 1. 1. 1.]
 [1. 1. 0. 1. 1.]
 [1. 1. 1. 0. 1.]
 [1. 1. 1. 1. 0.]]

>>> # Write to file in Matrix Market array format
>>> sp.io.mmwrite(fh, a)
>>> print(fh.getvalue().decode('utf-8'))  # file contents
%%MatrixMarket matrix array real symmetric
%
5 5
0.0000000000000000e+00
1.0000000000000000e+00
1.0000000000000000e+00
1.0000000000000000e+00
1.0000000000000000e+00
0.0000000000000000e+00
1.0000000000000000e+00
1.0000000000000000e+00
1.0000000000000000e+00
0.0000000000000000e+00
1.0000000000000000e+00
1.0000000000000000e+00
0.0000000000000000e+00
1.0000000000000000e+00
0.0000000000000000e+00

>>> # Read from file
>>> fh.seek(0)
>>> H = nx.from_numpy_array(sp.io.mmread(fh))
>>> H.edges() == G.edges()
True
```

희소 행렬을 위한 Matrix Market의 **좌표 형식**을 사용해 그래프 읽고 쓰기:

```python
>>> import scipy as sp
>>> import io  # Use BytesIO as a stand-in for a Python file object
>>> fh = io.BytesIO()

>>> G = nx.path_graph(5)
>>> m = nx.to_scipy_sparse_array(G)
>>> print(m)
  (0, 1)        1
  (1, 0)        1
  (1, 2)        1
  (2, 1)        1
  (2, 3)        1
  (3, 2)        1
  (3, 4)        1
  (4, 3)        1

>>> sp.io.mmwrite(fh, m)
>>> print(fh.getvalue().decode('utf-8'))  # file contents
%%MatrixMarket matrix coordinate integer symmetric
%
5 5 4
2 1 1
3 2 1
4 3 1
5 4 1

>>> # Read from file
>>> fh.seek(0)
>>> H = nx.from_scipy_sparse_array(sp.io.mmread(fh))
>>> H.edges() == G.edges()
True
```
