<!-- 원문: https://numpy.org/doc/stable/reference/routines.linalg.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 선형대수

NumPy 선형대수 함수는 표준 선형대수 알고리즘의 효율적인 저수준 구현을 제공하기 위해 BLAS와 LAPACK에 의존합니다. 이러한 라이브러리는 NumPy가 참조 구현 일부의 C 버전을 사용하여 직접 제공할 수도 있지만, 가능하면 전문화된 프로세서 기능을 활용하는 고도로 최적화된 라이브러리를 쓰는 것이 좋습니다. 그러한 라이브러리의 예로는 [OpenBLAS](https://www.openblas.net/), MKL (TM), ATLAS가 있습니다. 이러한 라이브러리는 다중 스레드로 동작하고 프로세서에 의존하므로, 스레드 수를 제어하거나 프로세서 아키텍처를 지정하려면 환경 변수와 [threadpoolctl](https://github.com/joblib/threadpoolctl) 같은 외부 패키지가 필요할 수 있습니다.

SciPy 라이브러리에도 `linalg` 하위 모듈이 있으며, SciPy와 NumPy의 하위 모듈이 제공하는 기능은 일부 겹칩니다. SciPy에는 LU 분해 및 슈어(Schur) 분해와 관련된 함수, 유사역행렬을 계산하는 여러 방법, 행렬 로그 같은 행렬 초월함수 등 [`numpy.linalg`](#module-numpy.linalg "numpy.linalg")에 없는 함수가 있습니다. 양쪽 모두에 있는 일부 함수는 `scipy.linalg`에서 기능이 확장되어 있습니다. 예를 들어 `scipy.linalg.eig`는 일반화된 고윳값 문제를 풀기 위해 두 번째 행렬 인수를 받을 수 있습니다. 반면 NumPy의 일부 함수는 더 유연한 브로드캐스팅 옵션을 제공합니다. 예를 들어 [`numpy.linalg.solve`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.solve.html#numpy.linalg.solve "(numpyref에서)")는 “스택된” 배열을 처리할 수 있지만, `scipy.linalg.solve`는 첫 번째 인수로 단일 정사각 배열만 받습니다.

참고

이 페이지에서 사용하는 *행렬*(matrix)이라는 용어는 2차원 [`numpy.array`](https://numpy.org/doc/2.5/reference/generated/numpy.array.html#numpy.array "(numpyref에서)") 객체를 가리키며, [`numpy.matrix`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.html#numpy.matrix "(numpyref에서)") 객체를 가리키는 것이 *아닙니다*. 후자는 선형대수에서도 더 이상 권장되지 않습니다. 자세한 내용은 [행렬 객체 문서](arrays.classes.md#matrix-objects)를 참고하세요.

## `@` 연산자

NumPy 1.10.0에 도입된 `@` 연산자는 2차원 배열 간의 행렬 곱을 계산할 때 다른 방법보다 권장됩니다. [`numpy.matmul`](https://numpy.org/doc/2.5/reference/generated/numpy.matmul.html#numpy.matmul "(numpyref에서)") 함수가 `@` 연산자를 구현합니다.

## 행렬 곱과 벡터 곱

|  |  |
| --- | --- |
| [`dot`](https://numpy.org/doc/2.5/reference/generated/numpy.dot.html#numpy.dot "(numpyref에서)")(a, b[, out]) | 두 배열의 점곱입니다. |
| [`linalg.multi_dot`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.multi_dot.html#numpy.linalg.multi_dot "(numpyref에서)")(arrays, *[, out]) | 가장 빠른 평가 순서를 자동으로 선택하면서, 한 번의 함수 호출로 둘 이상의 배열의 점곱을 계산합니다. |
| [`vdot`](https://numpy.org/doc/2.5/reference/generated/numpy.vdot.html#numpy.vdot "(numpyref에서)")(a, b, /) | 두 벡터의 점곱을 반환합니다. |
| [`vecdot`](https://numpy.org/doc/2.5/reference/generated/numpy.vecdot.html#numpy.vecdot "(numpyref에서)") |  |
| [`linalg.vecdot`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.vecdot.html#numpy.linalg.vecdot "(numpyref에서)")(x1, x2, /, *[, axis]) | 벡터 점곱을 계산합니다. |
| [`inner`](https://numpy.org/doc/2.5/reference/generated/numpy.inner.html#numpy.inner "(numpyref에서)")(a, b, /) | 두 배열의 내적입니다. |
| [`outer`](https://numpy.org/doc/2.5/reference/generated/numpy.outer.html#numpy.outer "(numpyref에서)")(a, b[, out]) | 두 벡터의 외적(outer product)을 계산합니다. |
| [`linalg.outer`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.outer.html#numpy.linalg.outer "(numpyref에서)")(x1, x2, /) | 두 벡터의 외적(outer product)을 계산합니다. |
| [`matmul`](https://numpy.org/doc/2.5/reference/generated/numpy.matmul.html#numpy.matmul "(numpyref에서)") |  |
| [`linalg.matmul`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.matmul.html#numpy.linalg.matmul "(numpyref에서)")(x1, x2, /) | 행렬 곱을 계산합니다. |
| [`matvec`](https://numpy.org/doc/2.5/reference/generated/numpy.matvec.html#numpy.matvec "(numpyref에서)") |  |
| [`vecmat`](https://numpy.org/doc/2.5/reference/generated/numpy.vecmat.html#numpy.vecmat "(numpyref에서)") |  |
| [`tensordot`](https://numpy.org/doc/2.5/reference/generated/numpy.tensordot.html#numpy.tensordot "(numpyref에서)")(a, b[, axes]) | 지정한 축을 따라 텐서 점곱을 계산합니다. |
| [`linalg.tensordot`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.tensordot.html#numpy.linalg.tensordot "(numpyref에서)")(x1, x2, /, *[, axes]) | 지정한 축을 따라 텐서 점곱을 계산합니다. |
| [`einsum`](https://numpy.org/doc/2.5/reference/generated/numpy.einsum.html#numpy.einsum "(numpyref에서)")(subscripts, *operands[, out, dtype, ...]) | 피연산자에 대해 아인슈타인 합 규약을 평가합니다. |
| [`einsum_path`](https://numpy.org/doc/2.5/reference/generated/numpy.einsum_path.html#numpy.einsum_path "(numpyref에서)")(subscripts, *operands[, optimize]) | 중간 배열의 생성을 고려하여 einsum 표현식에 대해 비용이 가장 낮은 축약 순서를 평가합니다. |
| [`linalg.matrix_power`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.matrix_power.html#numpy.linalg.matrix_power "(numpyref에서)")(a, n) | 정사각 행렬을 (정수) *n*제곱합니다. |
| [`kron`](https://numpy.org/doc/2.5/reference/generated/numpy.kron.html#numpy.kron "(numpyref에서)")(a, b) | 두 배열의 크로네커 곱입니다. |
| [`linalg.cross`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.cross.html#numpy.linalg.cross "(numpyref에서)")(x1, x2, /, *[, axis]) | 요소가 3개인 벡터들의 벡터곱(cross product)을 반환합니다. |

## 분해

|  |  |
| --- | --- |
| [`linalg.cholesky`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.cholesky.html#numpy.linalg.cholesky "(numpyref에서)")(a, /, *[, upper]) | 촐레스키 분해입니다. |
| [`linalg.qr`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.qr.html#numpy.linalg.qr "(numpyref에서)")(a[, mode]) | 행렬의 qr 분해를 계산합니다. |
| [`linalg.svd`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.svd.html#numpy.linalg.svd "(numpyref에서)")(a[, full_matrices, compute_uv, ...]) | 특잇값 분해입니다. |
| [`linalg.svdvals`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.svdvals.html#numpy.linalg.svdvals "(numpyref에서)")(x, /) | 행렬(또는 행렬 스택) `x`의 특잇값을 반환합니다. |

## 행렬의 고윳값

|  |  |
| --- | --- |
| [`linalg.eig`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.eig.html#numpy.linalg.eig "(numpyref에서)")(a) | 정사각 배열의 고윳값과 우고유벡터를 계산합니다. |
| [`linalg.eigh`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.eigh.html#numpy.linalg.eigh "(numpyref에서)")(a[, UPLO]) | 복소 에르미트(켤레 대칭) 행렬 또는 실수 대칭 행렬의 고윳값과 고유벡터를 반환합니다. |
| [`linalg.eigvals`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.eigvals.html#numpy.linalg.eigvals "(numpyref에서)")(a) | 일반 행렬의 고윳값을 계산합니다. |
| [`linalg.eigvalsh`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.eigvalsh.html#numpy.linalg.eigvalsh "(numpyref에서)")(a[, UPLO]) | 복소 에르미트 행렬 또는 실수 대칭 행렬의 고윳값을 계산합니다. |

## 노름과 기타 수치

|  |  |
| --- | --- |
| [`linalg.norm`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.norm.html#numpy.linalg.norm "(numpyref에서)")(x[, ord, axis, keepdims]) | 행렬 또는 벡터의 노름입니다. |
| [`linalg.matrix_norm`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.matrix_norm.html#numpy.linalg.matrix_norm "(numpyref에서)")(x, /, *[, keepdims, ord]) | 행렬(또는 행렬 스택) `x`의 행렬 노름을 계산합니다. |
| [`linalg.vector_norm`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.vector_norm.html#numpy.linalg.vector_norm "(numpyref에서)")(x, /, *[, axis, ...]) | 벡터(또는 벡터 배치) `x`의 벡터 노름을 계산합니다. |
| [`linalg.cond`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.cond.html#numpy.linalg.cond "(numpyref에서)")(x[, p]) | 행렬의 조건수를 계산합니다. |
| [`linalg.det`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.det.html#numpy.linalg.det "(numpyref에서)")(a) | 배열의 행렬식을 계산합니다. |
| [`linalg.matrix_rank`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.matrix_rank.html#numpy.linalg.matrix_rank "(numpyref에서)")(A[, tol, hermitian, rtol]) | SVD 방법을 사용하여 배열의 행렬 랭크를 반환합니다 |
| [`linalg.slogdet`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.slogdet.html#numpy.linalg.slogdet "(numpyref에서)")(a) | 배열의 행렬식의 부호와 (자연)로그를 계산합니다. |
| [`trace`](https://numpy.org/doc/2.5/reference/generated/numpy.trace.html#numpy.trace "(numpyref에서)")(a[, offset, axis1, axis2, dtype, out]) | 배열의 대각선 요소의 합을 반환합니다. |
| [`linalg.trace`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.trace.html#numpy.linalg.trace "(numpyref에서)")(x, /, *[, offset, dtype]) | 행렬(또는 행렬 스택) `x`의 지정한 대각선 요소의 합을 반환합니다. |

## 방정식 풀이와 역행렬 계산

|  |  |
| --- | --- |
| [`linalg.solve`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.solve.html#numpy.linalg.solve "(numpyref에서)")(a, b) | 선형 행렬 방정식 또는 선형 스칼라 방정식의 연립계를 풉니다. |
| [`linalg.tensorsolve`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.tensorsolve.html#numpy.linalg.tensorsolve "(numpyref에서)")(a, b[, axes]) | 텐서 방정식 `a x = b`를 x에 대해 풉니다. |
| [`linalg.lstsq`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.lstsq.html#numpy.linalg.lstsq "(numpyref에서)")(a, b[, rcond]) | 선형 행렬 방정식의 최소제곱 해를 반환합니다. |
| [`linalg.inv`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.inv.html#numpy.linalg.inv "(numpyref에서)")(a) | 행렬의 역행렬을 계산합니다. |
| [`linalg.pinv`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.pinv.html#numpy.linalg.pinv "(numpyref에서)")(a[, rcond, hermitian, rtol]) | 행렬의 (무어-펜로즈) 유사역행렬을 계산합니다. |
| [`linalg.tensorinv`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.tensorinv.html#numpy.linalg.tensorinv "(numpyref에서)")(a[, ind]) | N차원 배열의 '역'을 계산합니다. |

## 기타 행렬 연산

|  |  |
| --- | --- |
| [`diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.diagonal.html#numpy.diagonal "(numpyref에서)")(a[, offset, axis1, axis2]) | 지정한 대각선을 반환합니다. |
| [`linalg.diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.diagonal.html#numpy.linalg.diagonal "(numpyref에서)")(x, /, *[, offset]) | 행렬(또는 행렬 스택) `x`의 지정한 대각선을 반환합니다. |
| [`linalg.matrix_transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.matrix_transpose.html#numpy.linalg.matrix_transpose "(numpyref에서)")(x, /) | 행렬(또는 행렬 스택) `x`를 전치합니다. |

## 예외

|  |  |
| --- | --- |
| [`linalg.LinAlgError`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.LinAlgError.html#numpy.linalg.LinAlgError "(numpyref에서)") | linalg 함수가 발생시키는, Python 예외에서 파생된 일반 객체입니다. |

## 여러 행렬에 대한 동시 선형대수

위에 나열된 선형대수 루틴 중 일부는 여러 행렬이 같은 배열에 스택되어 있으면 그 행렬들에 대한 결과를 한꺼번에 계산할 수 있습니다.

이는 문서에서 `a : (..., M, M) array_like`와 같은 입력 매개변수 명세로 표시됩니다. 예를 들어 입력 배열이 `a.shape == (N, M, M)`이면, 이는 각각의 크기가 M×M인 행렬 N개의 “스택”으로 해석된다는 뜻입니다. 반환값에도 비슷한 명세가 적용됩니다. 예를 들어 행렬식은 `det : (...)`이며, 이 경우 형상이 `det(a).shape == (N,)`인 배열을 반환합니다. 이는 더 높은 차원의 배열에 대한 선형대수 연산으로 일반화됩니다. 다차원 배열의 마지막 1개 또는 2개 차원은 각 연산에 맞게 벡터 또는 행렬로 해석됩니다.
