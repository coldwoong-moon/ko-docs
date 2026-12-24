<!-- 원문: https://numpy.org/doc/stable/reference/routines.ma.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 마스크드 배열 연산

## 상수

|  |  |
| --- | --- |
| [`ma.MaskType`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskType.html#numpy.ma.MaskType "(numpyref에서)") |  |

## 생성

### 기존 데이터에서 생성

|  |  |
| --- | --- |
| [`ma.masked_array`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_array.html#numpy.ma.masked_array "(numpyref에서)") |  |
| [`ma.array`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.array.html#numpy.ma.array "(numpyref에서)")(data[, dtype, copy, order, mask, ...]) | 마스킹된 값이 있을 수 있는 배열 클래스입니다. |
| [`ma.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.copy.html#numpy.ma.copy "(numpyref에서)")(a.copy) | 배열의 사본을 반환합니다. |
| [`ma.frombuffer`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.frombuffer.html#numpy.ma.frombuffer "(numpyref에서)")(buffer[, dtype, count, ...]) | 버퍼를 1차원 배열로 해석합니다. |
| [`ma.fromfunction`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.fromfunction.html#numpy.ma.fromfunction "(numpyref에서)")(function, shape, *[, dtype, ...]) | 각 좌표에 대해 함수를 실행하여 배열을 구성합니다. |
| [`ma.MaskedArray.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.copy.html#numpy.ma.MaskedArray.copy "(numpyref에서)")([order]) | 배열의 사본을 반환합니다. |
| [`ma.diagflat`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.diagflat.html#numpy.ma.diagflat "(numpyref에서)")(v[, k]) | 평탄화한 입력을 대각선으로 하는 2차원 배열을 생성합니다. |

### 1과 0

|  |  |
| --- | --- |
| [`ma.empty`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.empty.html#numpy.ma.empty "(numpyref에서)")(shape[, dtype, order, device, like]) | 주어진 형상과 타입의 새 배열을 항목을 초기화하지 않고 반환합니다. |
| [`ma.empty_like`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.empty_like.html#numpy.ma.empty_like "(numpyref에서)")(prototype, /[, dtype, order, ...]) | 주어진 배열과 형상 및 타입이 같은 새 배열을 반환합니다. |
| [`ma.masked_all`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_all.html#numpy.ma.masked_all "(numpyref에서)")(shape[, dtype]) | 모든 요소가 마스킹된 빈 마스크드 배열입니다. |
| [`ma.masked_all_like`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_all_like.html#numpy.ma.masked_all_like "(numpyref에서)")(arr) | 기존 배열의 속성을 갖는 빈 마스크드 배열입니다. |
| [`ma.ones`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.ones.html#numpy.ma.ones "(numpyref에서)")(shape[, dtype, order, device, like, ...]) | 주어진 형상과 타입의 새 배열을 1로 채워 반환합니다. |
| [`ma.ones_like`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.ones_like.html#numpy.ma.ones_like "(numpyref에서)")(a[, dtype, order, subok, ...]) | 주어진 배열과 형상 및 타입이 같고 1로 채워진 배열을 반환합니다. |
| [`ma.zeros`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.zeros.html#numpy.ma.zeros "(numpyref에서)")(shape[, dtype, order, device, like]) | 주어진 형상과 타입의 새 배열을 0으로 채워 반환합니다. |
| [`ma.zeros_like`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.zeros_like.html#numpy.ma.zeros_like "(numpyref에서)")(a[, dtype, order, subok, ...]) | 주어진 배열과 형상 및 타입이 같고 0으로 채워진 배열을 반환합니다. |

---

## 배열 검사하기

|  |  |
| --- | --- |
| [`ma.all`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.all.html#numpy.ma.all "(numpyref에서)")(self[, axis, out, keepdims]) | 모든 요소가 True로 평가되면 True를 반환합니다. |
| [`ma.any`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.any.html#numpy.ma.any "(numpyref에서)")(self[, axis, out, keepdims]) | *a*의 요소 중 하나라도 True로 평가되면 True를 반환합니다. |
| [`ma.count`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.count.html#numpy.ma.count "(numpyref에서)")(self[, axis, keepdims]) | 주어진 축을 따라 배열의 마스킹되지 않은 요소의 수를 셉니다. |
| [`ma.count_masked`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.count_masked.html#numpy.ma.count_masked "(numpyref에서)")(arr[, axis]) | 주어진 축을 따라 마스킹된 요소의 수를 셉니다. |
| [`ma.getmask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.getmask.html#numpy.ma.getmask "(numpyref에서)")(a) | 마스크드 배열의 마스크 또는 nomask를 반환합니다. |
| [`ma.getmaskarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.getmaskarray.html#numpy.ma.getmaskarray "(numpyref에서)")(arr) | 마스크드 배열의 마스크 또는 False로 채운 전체 불리언 배열을 반환합니다. |
| [`ma.getdata`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.getdata.html#numpy.ma.getdata "(numpyref에서)")(a[, subok]) | 마스크드 배열의 데이터를 ndarray로 반환합니다. |
| [`ma.nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.nonzero.html#numpy.ma.nonzero "(numpyref에서)")(self) | 0이 아닌, 마스킹되지 않은 요소의 인덱스를 반환합니다. |
| [`ma.shape`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.shape.html#numpy.ma.shape "(numpyref에서)")(obj) | 배열의 형상을 반환합니다. |
| [`ma.size`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.size.html#numpy.ma.size "(numpyref에서)")(obj[, axis]) | 주어진 축을 따라 있는 요소의 수를 반환합니다. |
| [`ma.is_masked`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.is_masked.html#numpy.ma.is_masked "(numpyref에서)")(x) | 입력에 마스킹된 값이 있는지 판별합니다. |
| [`ma.is_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.is_mask.html#numpy.ma.is_mask "(numpyref에서)")(m) | m이 유효한 표준 마스크이면 True를 반환합니다. |
| [`ma.isMaskedArray`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.isMaskedArray.html#numpy.ma.isMaskedArray "(numpyref에서)")(x) | 입력이 MaskedArray의 인스턴스인지 검사합니다. |
| [`ma.isMA`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.isMA.html#numpy.ma.isMA "(numpyref에서)")(x) | 입력이 MaskedArray의 인스턴스인지 검사합니다. |
| [`ma.isarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.isarray.html#numpy.ma.isarray "(numpyref에서)")(x) | 입력이 MaskedArray의 인스턴스인지 검사합니다. |
| [`ma.isin`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.isin.html#numpy.ma.isin "(numpyref에서)")(element, test_elements[, ...]) | *element*에 대해서만 브로드캐스팅하면서 *element in test_elements*를 계산합니다. |
| [`ma.in1d`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.in1d.html#numpy.ma.in1d "(numpyref에서)")(ar1, ar2[, assume_unique, invert]) | 배열의 각 요소가 두 번째 배열에도 있는지 검사합니다. |
| [`ma.unique`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.unique.html#numpy.ma.unique "(numpyref에서)")(ar1[, return_index, return_inverse]) | 배열의 고유한 요소를 찾습니다. |
| [`ma.MaskedArray.all`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.all.html#numpy.ma.MaskedArray.all "(numpyref에서)")([axis, out, keepdims]) | 모든 요소가 True로 평가되면 True를 반환합니다. |
| [`ma.MaskedArray.any`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.any.html#numpy.ma.MaskedArray.any "(numpyref에서)")([axis, out, keepdims]) | *a*의 요소 중 하나라도 True로 평가되면 True를 반환합니다. |
| [`ma.MaskedArray.count`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.count.html#numpy.ma.MaskedArray.count "(numpyref에서)")([axis, keepdims]) | 주어진 축을 따라 배열의 마스킹되지 않은 요소의 수를 셉니다. |
| [`ma.MaskedArray.nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.nonzero.html#numpy.ma.MaskedArray.nonzero "(numpyref에서)")() | 0이 아닌, 마스킹되지 않은 요소의 인덱스를 반환합니다. |
| [`ma.shape`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.shape.html#numpy.ma.shape "(numpyref에서)")(obj) | 배열의 형상을 반환합니다. |
| [`ma.size`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.size.html#numpy.ma.size "(numpyref에서)")(obj[, axis]) | 주어진 축을 따라 있는 요소의 수를 반환합니다. |

|  |  |
| --- | --- |
| [`ma.MaskedArray.data`](maskedarray.baseclass.md#numpy.ma.MaskedArray.data "numpy.ma.MaskedArray.data") | 내부 데이터를 마스크드 배열의 뷰로 반환합니다. |
| [`ma.MaskedArray.mask`](maskedarray.baseclass.md#numpy.ma.MaskedArray.mask "numpy.ma.MaskedArray.mask") | 현재 마스크입니다. |
| [`ma.MaskedArray.recordmask`](maskedarray.baseclass.md#numpy.ma.MaskedArray.recordmask "numpy.ma.MaskedArray.recordmask") | 이름 있는 필드가 없는 배열의 마스크를 가져오거나 설정합니다. |

---

## MaskedArray 조작하기

### 형상 변경

|  |  |
| --- | --- |
| [`ma.ravel`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.ravel.html#numpy.ma.ravel "(numpyref에서)")(self[, order]) | self의 1차원 버전을 뷰로 반환합니다. |
| [`ma.reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.reshape.html#numpy.ma.reshape "(numpyref에서)")(a, new_shape[, order]) | 같은 데이터를 새 형상으로 담은 배열을 반환합니다. |
| [`ma.resize`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.resize.html#numpy.ma.resize "(numpyref에서)")(x, new_shape) | 지정한 크기와 형상의 새 마스크드 배열을 반환합니다. |
| [`ma.MaskedArray.flatten`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.flatten.html#numpy.ma.MaskedArray.flatten "(numpyref에서)")([order]) | 한 차원으로 축소한 배열의 사본을 반환합니다. |
| [`ma.MaskedArray.ravel`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.ravel.html#numpy.ma.MaskedArray.ravel "(numpyref에서)")([order]) | self의 1차원 버전을 뷰로 반환합니다. |
| [`ma.MaskedArray.reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.reshape.html#numpy.ma.MaskedArray.reshape "(numpyref에서)")(*s, **kwargs) | 데이터를 변경하지 않고 형상을 바꾼 마스크드 배열을 반환합니다. |
| [`ma.MaskedArray.resize`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.resize.html#numpy.ma.MaskedArray.resize "(numpyref에서)")(newshape[, refcheck, ...]) |  |

### 축 수정하기

|  |  |
| --- | --- |
| [`ma.swapaxes`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.swapaxes.html#numpy.ma.swapaxes "(numpyref에서)")(a.swapaxes) | *axis1*과 *axis2*를 서로 바꾼 배열의 뷰를 반환합니다. |
| [`ma.transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.transpose.html#numpy.ma.transpose "(numpyref에서)")(a[, axes]) | 배열의 차원을 재배열합니다. |
| [`ma.MaskedArray.swapaxes`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.swapaxes.html#numpy.ma.MaskedArray.swapaxes "(numpyref에서)")(axis1, axis2, /) | *axis1*과 *axis2*를 서로 바꾼 배열의 뷰를 반환합니다. |
| [`ma.MaskedArray.transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.transpose.html#numpy.ma.MaskedArray.transpose "(numpyref에서)")(*axes) | 축을 전치한 배열의 뷰를 반환합니다. |

### 차원 수 변경

|  |  |
| --- | --- |
| [`ma.atleast_1d`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.atleast_1d.html#numpy.ma.atleast_1d "(numpyref에서)")(*arys) | 입력을 차원이 하나 이상인 배열로 변환합니다. |
| [`ma.atleast_2d`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.atleast_2d.html#numpy.ma.atleast_2d "(numpyref에서)")(*arys) | 입력을 차원이 둘 이상인 배열로 봅니다. |
| [`ma.atleast_3d`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.atleast_3d.html#numpy.ma.atleast_3d "(numpyref에서)")(*arys) | 입력을 차원이 셋 이상인 배열로 봅니다. |
| [`ma.expand_dims`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.expand_dims.html#numpy.ma.expand_dims "(numpyref에서)")(a, axis) | 배열의 형상을 확장합니다. |
| [`ma.squeeze`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.squeeze.html#numpy.ma.squeeze "(numpyref에서)")(a[, axis, fill_value, hardmask]) | *a*에서 길이가 1인 축을 제거합니다. |
| [`ma.MaskedArray.squeeze`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.squeeze.html#numpy.ma.MaskedArray.squeeze "(numpyref에서)")([axis]) | *a*에서 길이가 1인 축을 제거합니다. |
| [`ma.stack`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.stack.html#numpy.ma.stack "(numpyref에서)")(arrays[, axis, out, dtype, casting]) | 배열의 시퀀스를 새 축을 따라 결합합니다. |
| [`ma.column_stack`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.column_stack.html#numpy.ma.column_stack "(numpyref에서)")(tup) | 1차원 배열을 열로 삼아 2차원 배열로 쌓습니다. |
| [`ma.concatenate`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.concatenate.html#numpy.ma.concatenate "(numpyref에서)")(arrays[, axis]) | 주어진 축을 따라 배열의 시퀀스를 연결합니다. |
| [`ma.dstack`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.dstack.html#numpy.ma.dstack "(numpyref에서)")(tup) | 배열을 순서대로 깊이 방향으로(세 번째 축을 따라) 쌓습니다. |
| [`ma.hstack`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.hstack.html#numpy.ma.hstack "(numpyref에서)")(tup, *[, dtype, casting]) | 배열을 순서대로 수평으로(열 방향으로) 쌓습니다. |
| [`ma.hsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.hsplit.html#numpy.ma.hsplit "(numpyref에서)")(ary, indices_or_sections) | 배열을 수평으로(열 방향으로) 여러 하위 배열로 분할합니다. |
| [`ma.mr_`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.mr_.html#numpy.ma.mr_ "(numpyref에서)") | 슬라이스 객체를 첫 번째 축을 따른 연결로 변환합니다. |
| [`ma.vstack`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.vstack.html#numpy.ma.vstack "(numpyref에서)")(tup, *[, dtype, casting]) | 배열을 순서대로 수직으로(행 방향으로) 쌓습니다. |

### 배열 결합

|  |  |
| --- | --- |
| [`ma.concatenate`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.concatenate.html#numpy.ma.concatenate "(numpyref에서)")(arrays[, axis]) | 주어진 축을 따라 배열의 시퀀스를 연결합니다. |
| [`ma.stack`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.stack.html#numpy.ma.stack "(numpyref에서)")(arrays[, axis, out, dtype, casting]) | 배열의 시퀀스를 새 축을 따라 결합합니다. |
| [`ma.vstack`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.vstack.html#numpy.ma.vstack "(numpyref에서)")(tup, *[, dtype, casting]) | 배열을 순서대로 수직으로(행 방향으로) 쌓습니다. |
| [`ma.hstack`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.hstack.html#numpy.ma.hstack "(numpyref에서)")(tup, *[, dtype, casting]) | 배열을 순서대로 수평으로(열 방향으로) 쌓습니다. |
| [`ma.dstack`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.dstack.html#numpy.ma.dstack "(numpyref에서)")(tup) | 배열을 순서대로 깊이 방향으로(세 번째 축을 따라) 쌓습니다. |
| [`ma.column_stack`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.column_stack.html#numpy.ma.column_stack "(numpyref에서)")(tup) | 1차원 배열을 열로 삼아 2차원 배열로 쌓습니다. |
| [`ma.append`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.append.html#numpy.ma.append "(numpyref에서)")(a, b[, axis]) | 배열 끝에 값을 덧붙입니다. |

---

## 마스크에 대한 연산

### 마스크 생성하기

|  |  |
| --- | --- |
| [`ma.make_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.make_mask.html#numpy.ma.make_mask "(numpyref에서)")(m[, copy, shrink, dtype]) | 배열에서 불리언 마스크를 생성합니다. |
| [`ma.make_mask_none`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.make_mask_none.html#numpy.ma.make_mask_none "(numpyref에서)")(newshape[, dtype]) | 주어진 형상의 불리언 마스크를 False로 채워 반환합니다. |
| [`ma.mask_or`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.mask_or.html#numpy.ma.mask_or "(numpyref에서)")(m1, m2[, copy, shrink]) | `logical_or` 연산자로 두 마스크를 결합합니다. |
| [`ma.make_mask_descr`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.make_mask_descr.html#numpy.ma.make_mask_descr "(numpyref에서)")(ndtype) | 주어진 dtype에서 dtype 기술 리스트를 구성합니다. |

### 마스크에 접근하기

|  |  |
| --- | --- |
| [`ma.getmask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.getmask.html#numpy.ma.getmask "(numpyref에서)")(a) | 마스크드 배열의 마스크 또는 nomask를 반환합니다. |
| [`ma.getmaskarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.getmaskarray.html#numpy.ma.getmaskarray "(numpyref에서)")(arr) | 마스크드 배열의 마스크 또는 False로 채운 전체 불리언 배열을 반환합니다. |
| [`ma.masked_array.mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_array.mask.html#numpy.ma.masked_array.mask "(numpyref에서)") | 현재 마스크입니다. |

### 마스킹된 데이터 찾기

|  |  |
| --- | --- |
| [`ma.ndenumerate`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.ndenumerate.html#numpy.ma.ndenumerate "(numpyref에서)")(a[, compressed]) | 다차원 인덱스 이터레이터입니다. |
| [`ma.flatnotmasked_contiguous`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.flatnotmasked_contiguous.html#numpy.ma.flatnotmasked_contiguous "(numpyref에서)")(a) | 마스크드 배열에서 마스킹되지 않은 연속 데이터를 찾습니다. |
| [`ma.flatnotmasked_edges`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.flatnotmasked_edges.html#numpy.ma.flatnotmasked_edges "(numpyref에서)")(a) | 마스킹되지 않은 첫 번째 값과 마지막 값의 인덱스를 찾습니다. |
| [`ma.notmasked_contiguous`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.notmasked_contiguous.html#numpy.ma.notmasked_contiguous "(numpyref에서)")(a[, axis]) | 주어진 축을 따라 마스크드 배열에서 마스킹되지 않은 연속 데이터를 찾습니다. |
| [`ma.notmasked_edges`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.notmasked_edges.html#numpy.ma.notmasked_edges "(numpyref에서)")(a[, axis]) | 축을 따라 마스킹되지 않은 첫 번째 값과 마지막 값의 인덱스를 찾습니다. |
| [`ma.clump_masked`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.clump_masked.html#numpy.ma.clump_masked "(numpyref에서)")(a) | 1차원 배열의 마스킹된 덩어리에 해당하는 슬라이스의 리스트를 반환합니다. |
| [`ma.clump_unmasked`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.clump_unmasked.html#numpy.ma.clump_unmasked "(numpyref에서)")(a) | 1차원 배열의 마스킹되지 않은 덩어리에 해당하는 슬라이스의 리스트를 반환합니다. |

### 마스크 수정하기

|  |  |
| --- | --- |
| [`ma.mask_cols`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.mask_cols.html#numpy.ma.mask_cols "(numpyref에서)")(a[, axis]) | 2차원 배열에서 마스킹된 값이 있는 열을 마스킹합니다. |
| [`ma.mask_or`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.mask_or.html#numpy.ma.mask_or "(numpyref에서)")(m1, m2[, copy, shrink]) | `logical_or` 연산자로 두 마스크를 결합합니다. |
| [`ma.mask_rowcols`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.mask_rowcols.html#numpy.ma.mask_rowcols "(numpyref에서)")(a[, axis]) | 2차원 배열에서 마스킹된 값이 있는 행과 열 또는 그중 하나를 마스킹합니다. |
| [`ma.mask_rows`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.mask_rows.html#numpy.ma.mask_rows "(numpyref에서)")(a[, axis]) | 2차원 배열에서 마스킹된 값이 있는 행을 마스킹합니다. |
| [`ma.harden_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.harden_mask.html#numpy.ma.harden_mask "(numpyref에서)")(self) | 마스크를 강제로 하드(hard)로 만들어 할당으로 마스킹이 해제되지 않게 합니다. |
| [`ma.soften_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.soften_mask.html#numpy.ma.soften_mask "(numpyref에서)")(self) | 마스크를 강제로 소프트(soft, 기본값)로 만들어 할당으로 마스킹을 해제할 수 있게 합니다. |
| [`ma.MaskedArray.harden_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.harden_mask.html#numpy.ma.MaskedArray.harden_mask "(numpyref에서)")() | 마스크를 강제로 하드(hard)로 만들어 할당으로 마스킹이 해제되지 않게 합니다. |
| [`ma.MaskedArray.soften_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.soften_mask.html#numpy.ma.MaskedArray.soften_mask "(numpyref에서)")() | 마스크를 강제로 소프트(soft, 기본값)로 만들어 할당으로 마스킹을 해제할 수 있게 합니다. |
| [`ma.MaskedArray.shrink_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.shrink_mask.html#numpy.ma.MaskedArray.shrink_mask "(numpyref에서)")() | 가능하면 마스크를 nomask로 축소합니다. |
| [`ma.MaskedArray.unshare_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.unshare_mask.html#numpy.ma.MaskedArray.unshare_mask "(numpyref에서)")() | 마스크를 복사하고 *sharedmask* 플래그를 `False`로 설정합니다. |

---

## 변환 연산

### > 마스크드 배열로 변환

|  |  |
| --- | --- |
| [`ma.asarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.asarray.html#numpy.ma.asarray "(numpyref에서)")(a[, dtype, order]) | 입력을 주어진 데이터 타입의 마스크드 배열로 변환합니다. |
| [`ma.asanyarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.asanyarray.html#numpy.ma.asanyarray "(numpyref에서)")(a[, dtype, order]) | 서브클래스를 보존하면서 입력을 마스크드 배열로 변환합니다. |
| [`ma.fix_invalid`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.fix_invalid.html#numpy.ma.fix_invalid "(numpyref에서)")(a[, mask, copy, fill_value]) | 유효하지 않은 데이터를 마스킹하고 채움 값으로 바꾼 입력을 반환합니다. |
| [`ma.masked_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_equal.html#numpy.ma.masked_equal "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값과 같은 곳을 마스킹합니다. |
| [`ma.masked_greater`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_greater.html#numpy.ma.masked_greater "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값보다 큰 곳을 마스킹합니다. |
| [`ma.masked_greater_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_greater_equal.html#numpy.ma.masked_greater_equal "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값보다 크거나 같은 곳을 마스킹합니다. |
| [`ma.masked_inside`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_inside.html#numpy.ma.masked_inside "(numpyref에서)")(x, v1, v2[, copy]) | 배열에서 주어진 구간 안의 값을 마스킹합니다. |
| [`ma.masked_invalid`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_invalid.html#numpy.ma.masked_invalid "(numpyref에서)")(a[, copy]) | 배열에서 유효하지 않은 값(NaN 또는 inf)이 있는 곳을 마스킹합니다. |
| [`ma.masked_less`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_less.html#numpy.ma.masked_less "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값보다 작은 곳을 마스킹합니다. |
| [`ma.masked_less_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_less_equal.html#numpy.ma.masked_less_equal "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값보다 작거나 같은 곳을 마스킹합니다. |
| [`ma.masked_not_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_not_equal.html#numpy.ma.masked_not_equal "(numpyref에서)")(x, value[, copy]) | 배열에서 주어진 값과 같지 *않은* 곳을 마스킹합니다. |
| [`ma.masked_object`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_object.html#numpy.ma.masked_object "(numpyref에서)")(x, value[, copy, shrink]) | 배열 *x*에서 데이터가 value와 정확히 같은 곳을 마스킹합니다. |
| [`ma.masked_outside`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_outside.html#numpy.ma.masked_outside "(numpyref에서)")(x, v1, v2[, copy]) | 배열에서 주어진 구간 밖의 값을 마스킹합니다. |
| [`ma.masked_values`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_values.html#numpy.ma.masked_values "(numpyref에서)")(x, value[, rtol, atol, ...]) | 부동소수점 동등 비교를 사용하여 마스킹합니다. |
| [`ma.masked_where`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.masked_where.html#numpy.ma.masked_where "(numpyref에서)")(condition, a[, copy]) | 배열에서 조건이 충족되는 곳을 마스킹합니다. |

### > ndarray로 변환

|  |  |
| --- | --- |
| [`ma.compress_cols`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.compress_cols.html#numpy.ma.compress_cols "(numpyref에서)")(a) | 2차원 배열에서 마스킹된 값이 있는 열 전체를 제거합니다. |
| [`ma.compress_rowcols`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.compress_rowcols.html#numpy.ma.compress_rowcols "(numpyref에서)")(x[, axis]) | 2차원 배열에서 마스킹된 값이 있는 행과 열 또는 그중 하나를 제거합니다. |
| [`ma.compress_rows`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.compress_rows.html#numpy.ma.compress_rows "(numpyref에서)")(a) | 2차원 배열에서 마스킹된 값이 있는 행 전체를 제거합니다. |
| [`ma.compressed`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.compressed.html#numpy.ma.compressed "(numpyref에서)")(x) | 마스킹되지 않은 모든 데이터를 1차원 배열로 반환합니다. |
| [`ma.filled`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.filled.html#numpy.ma.filled "(numpyref에서)")(a[, fill_value]) | 마스킹된 값을 *fill_value*로 바꾼 입력을 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")로 반환합니다. |
| [`ma.MaskedArray.compressed`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.compressed.html#numpy.ma.MaskedArray.compressed "(numpyref에서)")() | 마스킹되지 않은 모든 데이터를 1차원 배열로 반환합니다. |
| [`ma.MaskedArray.filled`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.filled.html#numpy.ma.MaskedArray.filled "(numpyref에서)")([fill_value]) | 마스킹된 값을 주어진 값으로 채운 self의 사본을 반환합니다. |

### > 다른 객체로 변환

|  |  |
| --- | --- |
| [`ma.MaskedArray.tofile`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.tofile.html#numpy.ma.MaskedArray.tofile "(numpyref에서)")(fid[, sep, format]) | 마스크드 배열을 바이너리 형식으로 파일에 저장합니다. |
| [`ma.MaskedArray.tolist`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.tolist.html#numpy.ma.MaskedArray.tolist "(numpyref에서)")([fill_value]) | 마스크드 배열의 데이터 부분을 계층적 Python 리스트로 반환합니다. |
| [`ma.MaskedArray.torecords`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.torecords.html#numpy.ma.MaskedArray.torecords "(numpyref에서)")() | 마스크드 배열을 유연한 타입(flexible-type) 배열로 변환합니다. |
| [`ma.MaskedArray.tobytes`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.tobytes.html#numpy.ma.MaskedArray.tobytes "(numpyref에서)")([fill_value, order]) | 배열 데이터를 배열의 원시 바이트를 담은 문자열로 반환합니다. |

### 마스크드 배열 채우기

|  |  |
| --- | --- |
| [`ma.common_fill_value`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.common_fill_value.html#numpy.ma.common_fill_value "(numpyref에서)")(a, b) | 두 마스크드 배열의 공통 채움 값이 있으면 이를 반환합니다. |
| [`ma.default_fill_value`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.default_fill_value.html#numpy.ma.default_fill_value "(numpyref에서)")(obj) | 인수 객체의 기본 채움 값을 반환합니다. |
| [`ma.maximum_fill_value`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.maximum_fill_value.html#numpy.ma.maximum_fill_value "(numpyref에서)")(obj) | 객체의 dtype으로 표현할 수 있는 최솟값을 반환합니다. |
| [`ma.minimum_fill_value`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.minimum_fill_value.html#numpy.ma.minimum_fill_value "(numpyref에서)")(obj) | 객체의 dtype으로 표현할 수 있는 최댓값을 반환합니다. |
| [`ma.set_fill_value`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.set_fill_value.html#numpy.ma.set_fill_value "(numpyref에서)")(a, fill_value) | a가 마스크드 배열이면 a의 채움 값을 설정합니다. |
| [`ma.MaskedArray.get_fill_value`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.get_fill_value.html#numpy.ma.MaskedArray.get_fill_value "(numpyref에서)")() | 마스크드 배열의 채움 값으로, 스칼라입니다. |
| [`ma.MaskedArray.set_fill_value`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.set_fill_value.html#numpy.ma.MaskedArray.set_fill_value "(numpyref에서)")([value]) |  |

|  |  |
| --- | --- |
| [`ma.MaskedArray.fill_value`](maskedarray.baseclass.md#numpy.ma.MaskedArray.fill_value "numpy.ma.MaskedArray.fill_value") | 마스크드 배열의 채움 값으로, 스칼라입니다. |

---

## 마스크드 배열 산술

### 산술

|  |  |
| --- | --- |
| [`ma.anom`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.anom.html#numpy.ma.anom "(numpyref에서)")(self[, axis, dtype]) | 주어진 축을 따라 편차(산술 평균과의 차이)를 계산합니다. |
| [`ma.anomalies`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.anomalies.html#numpy.ma.anomalies "(numpyref에서)")(self[, axis, dtype]) | 주어진 축을 따라 편차(산술 평균과의 차이)를 계산합니다. |
| [`ma.average`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.average.html#numpy.ma.average "(numpyref에서)")(a[, axis, weights, returned, ...]) | 주어진 축에 대한 배열의 가중 평균을 반환합니다. |
| [`ma.conjugate`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.conjugate.html#numpy.ma.conjugate "(numpyref에서)") |  |
| [`ma.corrcoef`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.corrcoef.html#numpy.ma.corrcoef "(numpyref에서)")(x[, y, rowvar, allow_masked]) | 피어슨 적률 상관 계수를 반환합니다. |
| [`ma.cov`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.cov.html#numpy.ma.cov "(numpyref에서)")(x[, y, rowvar, bias, allow_masked, ddof]) | 공분산 행렬을 추정합니다. |
| [`ma.cumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.cumsum.html#numpy.ma.cumsum "(numpyref에서)")(self[, axis, dtype, out]) | 주어진 축에 대한 배열 요소의 누적 합을 반환합니다. |
| [`ma.cumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.cumprod.html#numpy.ma.cumprod "(numpyref에서)")(self[, axis, dtype, out]) | 주어진 축에 대한 배열 요소의 누적 곱을 반환합니다. |
| [`ma.mean`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.mean.html#numpy.ma.mean "(numpyref에서)")(self[, axis, dtype, out, keepdims]) | 주어진 축을 따라 배열 요소의 평균을 반환합니다. |
| [`ma.median`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.median.html#numpy.ma.median "(numpyref에서)")(a[, axis, out, overwrite_input, ...]) | 지정한 축을 따라 중앙값을 계산합니다. |
| [`ma.power`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.power.html#numpy.ma.power "(numpyref에서)")(a, b[, third]) | 밑이 되는 배열을 두 번째 배열의 값만큼 요소별로 거듭제곱하여 반환합니다. |
| [`ma.prod`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.prod.html#numpy.ma.prod "(numpyref에서)")(self[, axis, dtype, out, keepdims]) | 주어진 축에 대한 배열 요소의 곱을 반환합니다. |
| [`ma.std`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.std.html#numpy.ma.std "(numpyref에서)")(self[, axis, dtype, out, ddof, ...]) | 주어진 축을 따라 배열 요소의 표준 편차를 반환합니다. |
| [`ma.sum`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.sum.html#numpy.ma.sum "(numpyref에서)")(self[, axis, dtype, out, keepdims]) | 주어진 축에 대한 배열 요소의 합을 반환합니다. |
| [`ma.var`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.var.html#numpy.ma.var "(numpyref에서)")(self[, axis, dtype, out, ddof, ...]) | 지정한 축을 따라 분산을 계산합니다. |
| [`ma.MaskedArray.anom`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.anom.html#numpy.ma.MaskedArray.anom "(numpyref에서)")([axis, dtype]) | 주어진 축을 따라 편차(산술 평균과의 차이)를 계산합니다. |
| [`ma.MaskedArray.cumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.cumprod.html#numpy.ma.MaskedArray.cumprod "(numpyref에서)")([axis, dtype, out]) | 주어진 축에 대한 배열 요소의 누적 곱을 반환합니다. |
| [`ma.MaskedArray.cumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.cumsum.html#numpy.ma.MaskedArray.cumsum "(numpyref에서)")([axis, dtype, out]) | 주어진 축에 대한 배열 요소의 누적 합을 반환합니다. |
| [`ma.MaskedArray.mean`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.mean.html#numpy.ma.MaskedArray.mean "(numpyref에서)")([axis, dtype, out, keepdims]) | 주어진 축을 따라 배열 요소의 평균을 반환합니다. |
| [`ma.MaskedArray.prod`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.prod.html#numpy.ma.MaskedArray.prod "(numpyref에서)")([axis, dtype, out, keepdims]) | 주어진 축에 대한 배열 요소의 곱을 반환합니다. |
| [`ma.MaskedArray.std`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.std.html#numpy.ma.MaskedArray.std "(numpyref에서)")([axis, dtype, out, ddof, ...]) | 주어진 축을 따라 배열 요소의 표준 편차를 반환합니다. |
| [`ma.MaskedArray.sum`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.sum.html#numpy.ma.MaskedArray.sum "(numpyref에서)")([axis, dtype, out, keepdims]) | 주어진 축에 대한 배열 요소의 합을 반환합니다. |
| [`ma.MaskedArray.var`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.var.html#numpy.ma.MaskedArray.var "(numpyref에서)")([axis, dtype, out, ddof, ...]) | 지정한 축을 따라 분산을 계산합니다. |

### 최솟값/최댓값

|  |  |
| --- | --- |
| [`ma.argmax`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.argmax.html#numpy.ma.argmax "(numpyref에서)")(self[, axis, fill_value, out, ...]) | 주어진 축을 따라 최댓값의 인덱스 배열을 반환합니다. |
| [`ma.argmin`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.argmin.html#numpy.ma.argmin "(numpyref에서)")(self[, axis, fill_value, out, ...]) | 주어진 축을 따라 최솟값의 인덱스 배열을 반환합니다. |
| [`ma.max`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.max.html#numpy.ma.max "(numpyref에서)")(obj[, axis, out, fill_value, keepdims]) | 주어진 축을 따라 최댓값을 반환합니다. |
| [`ma.min`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.min.html#numpy.ma.min "(numpyref에서)")(obj[, axis, out, fill_value, keepdims]) | 주어진 축을 따라 최솟값을 반환합니다. |
| [`ma.ptp`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.ptp.html#numpy.ma.ptp "(numpyref에서)")(obj[, axis, out, fill_value, keepdims]) | 주어진 차원을 따라 (최댓값 - 최솟값), 즉 피크 간(peak-to-peak) 값을 반환합니다. |
| [`ma.diff`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.diff.html#numpy.ma.diff "(numpyref에서)")(a, /[, n, axis, prepend, append]) | 주어진 축을 따라 n차 이산 차분을 계산합니다. |
| [`ma.MaskedArray.argmax`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.argmax.html#numpy.ma.MaskedArray.argmax "(numpyref에서)")([axis, fill_value, ...]) | 주어진 축을 따라 최댓값의 인덱스 배열을 반환합니다. |
| [`ma.MaskedArray.argmin`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.argmin.html#numpy.ma.MaskedArray.argmin "(numpyref에서)")([axis, fill_value, ...]) | 주어진 축을 따라 최솟값의 인덱스 배열을 반환합니다. |
| [`ma.MaskedArray.max`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.max.html#numpy.ma.MaskedArray.max "(numpyref에서)")([axis, out, fill_value, ...]) | 주어진 축을 따라 최댓값을 반환합니다. |
| [`ma.MaskedArray.min`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.min.html#numpy.ma.MaskedArray.min "(numpyref에서)")([axis, out, fill_value, ...]) | 주어진 축을 따라 최솟값을 반환합니다. |
| [`ma.MaskedArray.ptp`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.ptp.html#numpy.ma.MaskedArray.ptp "(numpyref에서)")([axis, out, fill_value, ...]) | 주어진 차원을 따라 (최댓값 - 최솟값), 즉 피크 간(peak-to-peak) 값을 반환합니다. |

### 정렬

|  |  |
| --- | --- |
| [`ma.argsort`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.argsort.html#numpy.ma.argsort "(numpyref에서)")(a[, axis, kind, order, endwith, ...]) | 지정한 축을 따라 배열을 정렬하는 인덱스의 ndarray를 반환합니다. |
| [`ma.sort`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.sort.html#numpy.ma.sort "(numpyref에서)")(a[, axis, kind, order, endwith, ...]) | 마스크드 배열의 정렬된 사본을 반환합니다. |
| [`ma.MaskedArray.argsort`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.argsort.html#numpy.ma.MaskedArray.argsort "(numpyref에서)")([axis, kind, order, ...]) | 지정한 축을 따라 배열을 정렬하는 인덱스의 ndarray를 반환합니다. |
| [`ma.MaskedArray.sort`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.sort.html#numpy.ma.MaskedArray.sort "(numpyref에서)")([axis, kind, order, ...]) | 배열을 제자리에서 정렬합니다 |

### 대수

|  |  |
| --- | --- |
| [`ma.diag`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.diag.html#numpy.ma.diag "(numpyref에서)")(v[, k]) | 대각선을 추출하거나 대각 배열을 구성합니다. |
| [`ma.dot`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.dot.html#numpy.ma.dot "(numpyref에서)")(a, b[, strict, out]) | 두 배열의 점곱을 반환합니다. |
| [`ma.identity`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.identity.html#numpy.ma.identity "(numpyref에서)")(n[, dtype, like, fill_value, ...]) | 항등 배열을 반환합니다. |
| [`ma.inner`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.inner.html#numpy.ma.inner "(numpyref에서)")(a, b, /) | 두 배열의 내적입니다. |
| [`ma.innerproduct`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.innerproduct.html#numpy.ma.innerproduct "(numpyref에서)")(a, b, /) | 두 배열의 내적입니다. |
| [`ma.outer`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.outer.html#numpy.ma.outer "(numpyref에서)")(a, b) | 두 벡터의 외적(outer product)을 계산합니다. |
| [`ma.outerproduct`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.outerproduct.html#numpy.ma.outerproduct "(numpyref에서)")(a, b) | 두 벡터의 외적(outer product)을 계산합니다. |
| [`ma.trace`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.trace.html#numpy.ma.trace "(numpyref에서)")(a.trace) | 배열의 대각선 요소의 합을 반환합니다. |
| [`ma.transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.transpose.html#numpy.ma.transpose "(numpyref에서)")(a[, axes]) | 배열의 차원을 재배열합니다. |
| [`ma.MaskedArray.trace`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.trace.html#numpy.ma.MaskedArray.trace "(numpyref에서)")([offset, axis1, axis2, ...]) | 배열의 대각선 요소의 합을 반환합니다. |
| [`ma.MaskedArray.transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.transpose.html#numpy.ma.MaskedArray.transpose "(numpyref에서)")(*axes) | 축을 전치한 배열의 뷰를 반환합니다. |

### 다항식 적합

|  |  |
| --- | --- |
| [`ma.vander`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.vander.html#numpy.ma.vander "(numpyref에서)")(x[, n]) | 방데르몽드(Vandermonde) 행렬을 생성합니다. |
| [`ma.polyfit`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.polyfit.html#numpy.ma.polyfit "(numpyref에서)")(x, y, deg[, rcond, full, w, cov]) | 최소제곱 다항식 적합입니다. |

### 클리핑과 반올림

|  |  |
| --- | --- |
| [`ma.around`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.around.html#numpy.ma.around "(numpyref에서)") | 배열을 주어진 소수 자릿수로 반올림합니다. |
| [`ma.clip`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.clip.html#numpy.ma.clip "(numpyref에서)")(a[, a_min, a_max, out, min, max, ...]) | 배열의 값을 클리핑(제한)합니다. |
| [`ma.round`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.round.html#numpy.ma.round "(numpyref에서)")(a[, decimals, out]) | a를 'decimals' 자리로 반올림한 사본을 반환합니다. |
| [`ma.MaskedArray.clip`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.clip.html#numpy.ma.MaskedArray.clip "(numpyref에서)")([min, max, out]) | 값이 `[min, max]`로 제한된 배열을 반환합니다. |
| [`ma.MaskedArray.round`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.round.html#numpy.ma.MaskedArray.round "(numpyref에서)")([decimals, out]) | 각 요소를 주어진 소수 자릿수로 반올림하여 반환합니다. |

### 집합 연산

|  |  |
| --- | --- |
| [`ma.intersect1d`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.intersect1d.html#numpy.ma.intersect1d "(numpyref에서)")(ar1, ar2[, assume_unique]) | 두 배열에 공통인 고유한 요소를 반환합니다. |
| [`ma.setdiff1d`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.setdiff1d.html#numpy.ma.setdiff1d "(numpyref에서)")(ar1, ar2[, assume_unique]) | 고유한 요소를 갖는 1차원 배열의 차집합입니다. |
| [`ma.setxor1d`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.setxor1d.html#numpy.ma.setxor1d "(numpyref에서)")(ar1, ar2[, assume_unique]) | 고유한 요소를 갖는 1차원 배열의 대칭 차집합(배타적 논리합)입니다. |
| [`ma.union1d`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.union1d.html#numpy.ma.union1d "(numpyref에서)")(ar1, ar2) | 두 배열의 합집합입니다. |

### 기타

|  |  |
| --- | --- |
| [`ma.allequal`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.allequal.html#numpy.ma.allequal "(numpyref에서)")(a, b[, fill_value]) | 둘 중 하나 또는 둘 다 마스킹된 곳에서는 fill_value를 참값으로 사용하여, a와 b의 모든 항목이 같으면 True를 반환합니다. |
| [`ma.allclose`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.allclose.html#numpy.ma.allclose "(numpyref에서)")(a, b[, masked_equal, rtol, atol]) | 두 배열이 허용 오차 안에서 요소별로 같으면 True를 반환합니다. |
| [`ma.amax`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.amax.html#numpy.ma.amax "(numpyref에서)")(a[, axis, out, keepdims, initial, where]) | 배열의 최댓값 또는 축을 따른 최댓값을 반환합니다. |
| [`ma.amin`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.amin.html#numpy.ma.amin "(numpyref에서)")(a[, axis, out, keepdims, initial, where]) | 배열의 최솟값 또는 축을 따른 최솟값을 반환합니다. |
| [`ma.apply_along_axis`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.apply_along_axis.html#numpy.ma.apply_along_axis "(numpyref에서)")(func1d, axis, arr, ...) | 주어진 축을 따라 1차원 슬라이스에 함수를 적용합니다. |
| [`ma.apply_over_axes`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.apply_over_axes.html#numpy.ma.apply_over_axes "(numpyref에서)")(func, a, axes) | 여러 축에 걸쳐 함수를 반복해서 적용합니다. |
| [`ma.arange`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.arange.html#numpy.ma.arange "(numpyref에서)")([start,] stop[, step,][, dtype, ...]) | 주어진 구간 안에서 간격이 균등한 값을 반환합니다. |
| [`ma.choose`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.choose.html#numpy.ma.choose "(numpyref에서)")(indices, choices[, out, mode]) | 인덱스 배열을 사용하여 선택 목록에서 새 배열을 구성합니다. |
| [`ma.compress_nd`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.compress_nd.html#numpy.ma.compress_nd "(numpyref에서)")(x[, axis]) | 마스킹된 값이 있는 슬라이스를 여러 차원에서 제거합니다. |
| [`ma.convolve`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.convolve.html#numpy.ma.convolve "(numpyref에서)")(a, v[, mode, propagate_mask]) | 두 1차원 시퀀스의 이산 선형 합성곱을 반환합니다. |
| [`ma.correlate`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.correlate.html#numpy.ma.correlate "(numpyref에서)")(a, v[, mode, propagate_mask]) | 두 1차원 시퀀스의 교차 상관입니다. |
| [`ma.ediff1d`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.ediff1d.html#numpy.ma.ediff1d "(numpyref에서)")(arr[, to_end, to_begin]) | 배열의 연속한 요소 간 차이를 계산합니다. |
| [`ma.flatten_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.flatten_mask.html#numpy.ma.flatten_mask "(numpyref에서)")(mask) | 중첩 필드를 하나로 합쳐 완전히 평탄화한 버전의 마스크를 반환합니다. |
| [`ma.flatten_structured_array`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.flatten_structured_array.html#numpy.ma.flatten_structured_array "(numpyref에서)")(a) | 구조화된 배열을 평탄화합니다. |
| [`ma.fromflex`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.fromflex.html#numpy.ma.fromflex "(numpyref에서)")(fxarray) | 적절한 유연한 타입(flexible-type) 배열에서 마스크드 배열을 만듭니다. |
| [`ma.indices`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.indices.html#numpy.ma.indices "(numpyref에서)")(dimensions[, dtype, sparse, ...]) | 격자의 인덱스를 나타내는 배열을 반환합니다. |
| [`ma.left_shift`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.left_shift.html#numpy.ma.left_shift "(numpyref에서)")(a, n) | 정수의 비트를 왼쪽으로 시프트합니다. |
| [`ma.ndim`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.ndim.html#numpy.ma.ndim "(numpyref에서)")(obj) | 배열의 차원 수를 반환합니다. |
| [`ma.put`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.put.html#numpy.ma.put "(numpyref에서)")(a, indices, values[, mode]) | 저장 순서로 인덱싱한 위치를 대응하는 값으로 설정합니다. |
| [`ma.putmask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.putmask.html#numpy.ma.putmask "(numpyref에서)")(a, mask, values) | 조건과 입력 값을 기준으로 배열의 요소를 변경합니다. |
| [`ma.right_shift`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.right_shift.html#numpy.ma.right_shift "(numpyref에서)")(a, n) | 정수의 비트를 오른쪽으로 시프트합니다. |
| [`ma.round_`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.round_.html#numpy.ma.round_ "(numpyref에서)")(a[, decimals, out]) | a를 'decimals' 자리로 반올림한 사본을 반환합니다. |
| [`ma.take`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.take.html#numpy.ma.take "(numpyref에서)")(a, indices[, axis, out, mode]) |  |
| [`ma.where`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.where.html#numpy.ma.where "(numpyref에서)")(condition[, x, y]) | condition에 따라 *x* 또는 *y*의 요소를 갖는 마스크드 배열을 반환합니다. |
