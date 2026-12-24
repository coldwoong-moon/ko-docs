<!-- 원문: https://numpy.org/doc/stable/reference/routines.indexing.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 인덱싱 루틴

더 보기

[ndarray 인덱싱](../user/basics.indexing.md#basics-indexing)

## 인덱스 배열 생성

|  |  |
| --- | --- |
| [`c_`](https://numpy.org/doc/2.5/reference/generated/numpy.c_.html#numpy.c_ "(numpyref에서)") | 슬라이스 객체를 두 번째 축을 따른 연결로 변환합니다. |
| [`r_`](https://numpy.org/doc/2.5/reference/generated/numpy.r_.html#numpy.r_ "(numpyref에서)") | 슬라이스 객체를 첫 번째 축을 따른 연결로 변환합니다. |
| [`s_`](https://numpy.org/doc/2.5/reference/generated/numpy.s_.html#numpy.s_ "(numpyref에서)") | 배열의 인덱스 튜플을 만드는 더 좋은 방법입니다. |
| [`nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.nonzero.html#numpy.nonzero "(numpyref에서)")(a) | 0이 아닌 요소의 인덱스를 반환합니다. |
| [`where`](https://numpy.org/doc/2.5/reference/generated/numpy.where.html#numpy.where "(numpyref에서)")(condition, [x, y], /) | *condition*에 따라 *x* 또는 *y*에서 선택한 요소를 반환합니다. |
| [`indices`](https://numpy.org/doc/2.5/reference/generated/numpy.indices.html#numpy.indices "(numpyref에서)")(dimensions[, dtype, sparse]) | 격자의 인덱스를 나타내는 배열을 반환합니다. |
| [`ix_`](https://numpy.org/doc/2.5/reference/generated/numpy.ix_.html#numpy.ix_ "(numpyref에서)")(*args) | 여러 시퀀스에서 열린 메시(open mesh)를 구성합니다. |
| [`ogrid`](https://numpy.org/doc/2.5/reference/generated/numpy.ogrid.html#numpy.ogrid "(numpyref에서)") | 열린(open) 다차원 "meshgrid"를 반환하는 인스턴스입니다. |
| [`ravel_multi_index`](https://numpy.org/doc/2.5/reference/generated/numpy.ravel_multi_index.html#numpy.ravel_multi_index "(numpyref에서)")(multi_index, dims[, mode, ...]) | 다중 인덱스에 경계 모드를 적용하여 인덱스 배열의 튜플을 평탄 인덱스의 배열로 변환합니다. |
| [`unravel_index`](https://numpy.org/doc/2.5/reference/generated/numpy.unravel_index.html#numpy.unravel_index "(numpyref에서)")(indices, shape[, order]) | 평탄 인덱스 또는 평탄 인덱스의 배열을 좌표 배열의 튜플로 변환합니다. |
| [`diag_indices`](https://numpy.org/doc/2.5/reference/generated/numpy.diag_indices.html#numpy.diag_indices "(numpyref에서)")(n[, ndim]) | 배열의 주대각선에 접근하기 위한 인덱스를 반환합니다. |
| [`diag_indices_from`](https://numpy.org/doc/2.5/reference/generated/numpy.diag_indices_from.html#numpy.diag_indices_from "(numpyref에서)")(arr) | n차원 배열의 주대각선에 접근하기 위한 인덱스를 반환합니다. |
| [`mask_indices`](https://numpy.org/doc/2.5/reference/generated/numpy.mask_indices.html#numpy.mask_indices "(numpyref에서)")(n, mask_func[, k]) | 주어진 마스킹 함수에 따라 (n, n) 배열에 접근하기 위한 인덱스를 반환합니다. |
| [`tril_indices`](https://numpy.org/doc/2.5/reference/generated/numpy.tril_indices.html#numpy.tril_indices "(numpyref에서)")(n[, k, m]) | (n, m) 배열의 하삼각 부분에 대한 인덱스를 반환합니다. |
| [`tril_indices_from`](https://numpy.org/doc/2.5/reference/generated/numpy.tril_indices_from.html#numpy.tril_indices_from "(numpyref에서)")(arr[, k]) | arr의 하삼각 부분에 대한 인덱스를 반환합니다. |
| [`triu_indices`](https://numpy.org/doc/2.5/reference/generated/numpy.triu_indices.html#numpy.triu_indices "(numpyref에서)")(n[, k, m]) | (n, m) 배열의 상삼각 부분에 대한 인덱스를 반환합니다. |
| [`triu_indices_from`](https://numpy.org/doc/2.5/reference/generated/numpy.triu_indices_from.html#numpy.triu_indices_from "(numpyref에서)")(arr[, k]) | arr의 상삼각 부분에 대한 인덱스를 반환합니다. |

## 인덱싱과 유사한 연산

|  |  |
| --- | --- |
| [`take`](https://numpy.org/doc/2.5/reference/generated/numpy.take.html#numpy.take "(numpyref에서)")(a, indices[, axis, out, mode]) | 축을 따라 배열에서 요소를 가져옵니다. |
| [`take_along_axis`](https://numpy.org/doc/2.5/reference/generated/numpy.take_along_axis.html#numpy.take_along_axis "(numpyref에서)")(arr, indices[, axis]) | 1차원 인덱스와 데이터 슬라이스를 대응시켜 입력 배열에서 값을 가져옵니다. |
| [`choose`](https://numpy.org/doc/2.5/reference/generated/numpy.choose.html#numpy.choose "(numpyref에서)")(a, choices[, out, mode]) | 인덱스 배열과 선택 대상 배열의 리스트에서 배열을 구성합니다. |
| [`compress`](https://numpy.org/doc/2.5/reference/generated/numpy.compress.html#numpy.compress "(numpyref에서)")(condition, a[, axis, out]) | 주어진 축을 따라 배열에서 선택한 슬라이스를 반환합니다. |
| [`diag`](https://numpy.org/doc/2.5/reference/generated/numpy.diag.html#numpy.diag "(numpyref에서)")(v[, k]) | 대각선을 추출하거나 대각 배열을 구성합니다. |
| [`diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.diagonal.html#numpy.diagonal "(numpyref에서)")(a[, offset, axis1, axis2]) | 지정한 대각선을 반환합니다. |
| [`select`](https://numpy.org/doc/2.5/reference/generated/numpy.select.html#numpy.select "(numpyref에서)")(condlist, choicelist[, default]) | 조건에 따라 choicelist의 요소에서 뽑은 배열을 반환합니다. |

## 배열에 데이터 삽입하기

|  |  |
| --- | --- |
| [`place`](https://numpy.org/doc/2.5/reference/generated/numpy.place.html#numpy.place "(numpyref에서)")(arr, mask, vals) | 조건과 입력 값을 기준으로 배열의 요소를 변경합니다. |
| [`put`](https://numpy.org/doc/2.5/reference/generated/numpy.put.html#numpy.put "(numpyref에서)")(a, ind, v[, mode]) | 배열의 지정한 요소를 주어진 값으로 바꿉니다. |
| [`put_along_axis`](https://numpy.org/doc/2.5/reference/generated/numpy.put_along_axis.html#numpy.put_along_axis "(numpyref에서)")(arr, indices, values, axis) | 1차원 인덱스와 데이터 슬라이스를 대응시켜 대상 배열에 값을 넣습니다. |
| [`putmask`](https://numpy.org/doc/2.5/reference/generated/numpy.putmask.html#numpy.putmask "(numpyref에서)")(a, /, mask, values) | 조건과 입력 값을 기준으로 배열의 요소를 변경합니다. |
| [`fill_diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.fill_diagonal.html#numpy.fill_diagonal "(numpyref에서)")(a, val[, wrap]) | 임의 차원의 주어진 배열에서 주대각선을 채웁니다. |

## 배열 순회하기

|  |  |
| --- | --- |
| [`nditer`](https://numpy.org/doc/2.5/reference/generated/numpy.nditer.html#numpy.nditer "(numpyref에서)")(op[, flags, op_flags, op_dtypes, ...]) | 배열을 순회하기 위한 효율적인 다차원 이터레이터 객체입니다. |
| [`ndenumerate`](https://numpy.org/doc/2.5/reference/generated/numpy.ndenumerate.html#numpy.ndenumerate "(numpyref에서)")(arr) | 다차원 인덱스 이터레이터입니다. |
| [`ndindex`](https://numpy.org/doc/2.5/reference/generated/numpy.ndindex.html#numpy.ndindex "(numpyref에서)")(*shape) | 배열을 인덱싱하기 위한 N차원 이터레이터 객체입니다. |
| [`nested_iters`](https://numpy.org/doc/2.5/reference/generated/numpy.nested_iters.html#numpy.nested_iters "(numpyref에서)")(op, axes[, flags, op_flags, ...]) | 중첩 루프에서 사용할 nditer들을 생성합니다 |
| [`flatiter`](https://numpy.org/doc/2.5/reference/generated/numpy.flatiter.html#numpy.flatiter "(numpyref에서)")() | 배열을 순회하기 위한 평탄 이터레이터 객체입니다. |
| [`iterable`](https://numpy.org/doc/2.5/reference/generated/numpy.iterable.html#numpy.iterable "(numpyref에서)")(y) | 객체를 순회할 수 있는지 확인합니다. |
