<!-- 원문: https://numpy.org/doc/stable/reference/routines.matlib.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 행렬 라이브러리([`numpy.matlib`](#module-numpy.matlib "numpy.matlib"))

이 모듈에는 [`numpy`](index.md#module-numpy "numpy") 네임스페이스의 모든 함수가 들어 있으며, 다음 함수들은 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 대신 [`행렬`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.html#numpy.matrix "(numpyref에서)")을 반환하는 대체 함수입니다.

numpy 네임스페이스에도 있으며 행렬을 반환하는 함수

|  |  |
| --- | --- |
| [`matrix`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.html#numpy.matrix "(numpyref에서)")(data[, dtype, copy]) | 배열류 객체 또는 데이터 문자열에서 행렬을 반환합니다. |
| [`asmatrix`](https://numpy.org/doc/2.5/reference/generated/numpy.asmatrix.html#numpy.asmatrix "(numpyref에서)")(data[, dtype]) | 입력을 행렬로 해석합니다. |
| [`bmat`](https://numpy.org/doc/2.5/reference/generated/numpy.bmat.html#numpy.bmat "(numpyref에서)")(obj[, ldict, gdict]) | 문자열, 중첩 시퀀스 또는 배열에서 행렬 객체를 만듭니다. |

*matlib*의 대체 함수

|  |  |
| --- | --- |
| [`empty`](https://numpy.org/doc/2.5/reference/generated/numpy.matlib.empty.html#numpy.matlib.empty "(numpyref에서)")(shape[, dtype, order]) | 주어진 형상과 타입의 새 행렬을 항목을 초기화하지 않고 반환합니다. |
| [`zeros`](https://numpy.org/doc/2.5/reference/generated/numpy.matlib.zeros.html#numpy.matlib.zeros "(numpyref에서)")(shape[, dtype, order]) | 주어진 형상과 타입의 행렬을 0으로 채워 반환합니다. |
| [`ones`](https://numpy.org/doc/2.5/reference/generated/numpy.matlib.ones.html#numpy.matlib.ones "(numpyref에서)")(shape[, dtype, order]) | 1로 이루어진 행렬입니다. |
| [`eye`](https://numpy.org/doc/2.5/reference/generated/numpy.matlib.eye.html#numpy.matlib.eye "(numpyref에서)")(n[, M, k, dtype, order]) | 대각선에는 1이, 나머지에는 0이 있는 행렬을 반환합니다. |
| [`identity`](https://numpy.org/doc/2.5/reference/generated/numpy.matlib.identity.html#numpy.matlib.identity "(numpyref에서)")(n[, dtype]) | 주어진 크기의 정사각 항등 행렬을 반환합니다. |
| [`repmat`](https://numpy.org/doc/2.5/reference/generated/numpy.matlib.repmat.html#numpy.matlib.repmat "(numpyref에서)")(a, m, n) | 0차원에서 2차원까지의 배열 또는 행렬을 MxN번 반복합니다. |
| [`rand`](https://numpy.org/doc/2.5/reference/generated/numpy.matlib.rand.html#numpy.matlib.rand "(numpyref에서)")(*args) | 주어진 형상의 난수 값 행렬을 반환합니다. |
| [`randn`](https://numpy.org/doc/2.5/reference/generated/numpy.matlib.randn.html#numpy.matlib.randn "(numpyref에서)")(*args) | "표준 정규" 분포의 데이터를 담은 난수 행렬을 반환합니다. |
