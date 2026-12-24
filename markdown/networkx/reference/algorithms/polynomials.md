<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/polynomials.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 그래프 다항식

그래프 다항식의 계산을 지원하는 알고리즘을 제공합니다.

그래프 다항식은 다양한 구조적 정보를 인코딩하는, 값이 다항식인 그래프 불변량입니다. 예로는 Tutte 다항식, 채색 다항식, 특성 다항식, 매칭 다항식이 있습니다. 폭넓은 설명은 [[1]](#r7556db9a3b5a-1)에 있습니다.

간단한 예로, `charpoly` 메서드를 사용해 그래프의 인접 행렬에서 특성 다항식을 계산할 수 있습니다. 완전 그래프 `K_4`를 생각해 봅시다.

```python
>>> import sympy
>>> x = sympy.Symbol("x")
>>> G = nx.complete_graph(4)
>>> A = nx.to_numpy_array(G, dtype=int)
>>> M = sympy.SparseMatrix(A)
>>> M.charpoly(x).as_expr()
x**4 - 6*x**2 - 8*x - 3
```

[[1](#id1)]

Y. Shi, M. Dehmer, X. Li, I. Gutman,
“Graph Polynomials”

|  |  |
| --- | --- |
| [`tutte_polynomial`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.polynomials.tutte_polynomial.html)(G) | `G`의 Tutte 다항식을 반환합니다. |
| [`chromatic_polynomial`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.polynomials.chromatic_polynomial.html)(G) | `G`의 채색 다항식을 반환합니다. |
