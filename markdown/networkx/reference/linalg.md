<!-- 원문: https://networkx.org/documentation/stable/reference/linalg.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 선형 대수

## 그래프 행렬

그래프의 인접 행렬과 접속 행렬입니다.

|  |  |
| --- | --- |
| [`adjacency_matrix`](generated/networkx.linalg.graphmatrix.adjacency_matrix.md#networkx.linalg.graphmatrix.adjacency_matrix "networkx.linalg.graphmatrix.adjacency_matrix")(G[, nodelist, dtype, ...]) | `G`의 인접 행렬을 반환합니다. |
| [`incidence_matrix`](generated/networkx.linalg.graphmatrix.incidence_matrix.md#networkx.linalg.graphmatrix.incidence_matrix "networkx.linalg.graphmatrix.incidence_matrix")(G[, nodelist, edgelist, ...]) | G의 접속 행렬을 반환합니다. |

## 라플라시안 행렬

그래프의 라플라시안 행렬입니다.

여기의 모든 계산은 진출 차수를 사용합니다. 진입 차수를 사용한 라플라시안을 구하려면 `G` 대신 `G.reverse(copy=False)`를 사용하고 전치하세요.

[`laplacian_matrix`](generated/networkx.linalg.laplacianmatrix.laplacian_matrix.md#networkx.linalg.laplacianmatrix.laplacian_matrix "networkx.linalg.laplacianmatrix.laplacian_matrix") 함수는 정규화되지 않은 행렬을 제공하고, [`normalized_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.normalized_laplacian_matrix.html), [`directed_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.directed_laplacian_matrix.html), [`directed_combinatorial_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.directed_combinatorial_laplacian_matrix.html)는 모두 정규화된 행렬을 제공합니다.

|  |  |
| --- | --- |
| [`laplacian_matrix`](generated/networkx.linalg.laplacianmatrix.laplacian_matrix.md#networkx.linalg.laplacianmatrix.laplacian_matrix "networkx.linalg.laplacianmatrix.laplacian_matrix")(G[, nodelist, weight]) | G의 라플라시안 행렬을 반환합니다. |
| [`normalized_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.normalized_laplacian_matrix.html)(G[, nodelist, ...]) | G의 정규화된 라플라시안 행렬을 반환합니다. |
| [`directed_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.directed_laplacian_matrix.html)(G[, nodelist, ...]) | G의 유향 라플라시안 행렬을 반환합니다. |
| [`directed_combinatorial_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.directed_combinatorial_laplacian_matrix.html)(G[, ...]) | G의 유향 조합론적 라플라시안 행렬을 반환합니다. |
| [`magnetic_laplacian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.laplacianmatrix.magnetic_laplacian_matrix.html)(G, *[, nodelist, ...]) | DiGraph G의 자기 라플라시안 행렬(magnetic Laplacian matrix)을 반환합니다. |

## 베테 헤세 행렬

그래프의 베테 헤세 행렬(Bethe Hessian), 즉 변형된 라플라시안 행렬입니다.

|  |  |
| --- | --- |
| [`bethe_hessian_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.bethehessianmatrix.bethe_hessian_matrix.html)(G[, r, nodelist]) | G의 베테 헤세 행렬을 반환합니다. |

## 대수적 연결도

무향 그래프의 대수적 연결도와 Fiedler 벡터입니다.

|  |  |
| --- | --- |
| [`algebraic_connectivity`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.algebraicconnectivity.algebraic_connectivity.html)(G[, weight, ...]) | 무향 그래프의 대수적 연결도를 반환합니다. |
| [`fiedler_vector`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.algebraicconnectivity.fiedler_vector.html)(G[, weight, normalized, tol, ...]) | 연결된 무향 그래프의 Fiedler 벡터를 반환합니다. |
| [`spectral_ordering`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.algebraicconnectivity.spectral_ordering.html)(G[, weight, normalized, ...]) | 그래프의 spectral_ordering을 계산합니다. |
| [`spectral_bisection`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.algebraicconnectivity.spectral_bisection.html)(G[, weight, normalized, ...]) | Fiedler 벡터를 사용해 그래프를 이등분합니다. |

## 속성 행렬

그래프 속성에서 행렬형 객체를 구성하는 함수입니다.

|  |  |
| --- | --- |
| [`attr_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.attrmatrix.attr_matrix.html)(G[, edge_attr, node_attr, ...]) | `G`의 속성을 사용한 속성 행렬을 numpy 배열로 반환합니다. |
| [`attr_sparse_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.attrmatrix.attr_sparse_matrix.html)(G[, edge_attr, ...]) | G의 속성을 사용한 SciPy 희소 배열을 반환합니다. |

## 모듈성 행렬

그래프의 모듈성 행렬입니다.

|  |  |
| --- | --- |
| [`modularity_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.modularitymatrix.modularity_matrix.html)(G[, nodelist, weight]) | G의 모듈성 행렬을 반환합니다. |
| [`directed_modularity_matrix`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.modularitymatrix.directed_modularity_matrix.html)(G[, nodelist, weight]) | G의 유향 모듈성 행렬을 반환합니다. |

## 스펙트럼

그래프의 고윳값 스펙트럼입니다.

|  |  |
| --- | --- |
| [`adjacency_spectrum`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.spectrum.adjacency_spectrum.html)(G[, weight]) | G의 인접 행렬의 고윳값을 반환합니다. |
| [`laplacian_spectrum`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.spectrum.laplacian_spectrum.html)(G[, weight]) | G의 라플라시안의 고윳값을 반환합니다. |
| [`bethe_hessian_spectrum`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.spectrum.bethe_hessian_spectrum.html)(G[, r]) | G의 베테 헤세 행렬의 고윳값을 반환합니다. |
| [`normalized_laplacian_spectrum`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.spectrum.normalized_laplacian_spectrum.html)(G[, weight]) | G의 정규화된 라플라시안의 고윳값을 반환합니다. |
| [`modularity_spectrum`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.spectrum.modularity_spectrum.html)(G) | G의 모듈성 행렬의 고윳값을 반환합니다. |
| [`magnetic_spectrum`](https://networkx.org/documentation/stable/reference/generated/networkx.linalg.spectrum.magnetic_spectrum.html)(G, *[, q, weight, normalized]) | 위상이 `q`인 자기 라플라시안 행렬의 고윳값을 반환합니다. |
