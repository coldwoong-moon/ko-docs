<!-- 원문: https://numpy.org/doc/stable/reference/routines.array-manipulation.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 배열 조작 루틴

## 기본 연산

|  |  |
| --- | --- |
| [`copyto`](https://numpy.org/doc/2.5/reference/generated/numpy.copyto.html#numpy.copyto "(numpyref에서)")(dst, src[, casting, where]) | 한 배열의 값을 다른 배열로 복사하며, 필요하면 브로드캐스팅합니다. |
| [`ndim`](https://numpy.org/doc/2.5/reference/generated/numpy.ndim.html#numpy.ndim "(numpyref에서)")(a) | 배열의 차원 수를 반환합니다. |
| [`shape`](https://numpy.org/doc/2.5/reference/generated/numpy.shape.html#numpy.shape "(numpyref에서)")(a) | 배열의 형상을 반환합니다. |
| [`size`](https://numpy.org/doc/2.5/reference/generated/numpy.size.html#numpy.size "(numpyref에서)")(a[, axis]) | 주어진 축을 따라 있는 요소의 수를 반환합니다. |

## 배열 형상 변경

|  |  |
| --- | --- |
| [`reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.reshape.html#numpy.reshape "(numpyref에서)")(a, /, shape[, order, copy]) | 데이터를 변경하지 않고 형상을 바꾼 ndarray를 반환합니다. |
| [`ravel`](https://numpy.org/doc/2.5/reference/generated/numpy.ravel.html#numpy.ravel "(numpyref에서)")(a[, order]) | 연속된 평탄화 배열을 반환합니다. |
| [`ndarray.flat`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flat.html#numpy.ndarray.flat "(numpyref에서)") | 배열에 대한 1차원 이터레이터입니다. |
| [`ndarray.flatten`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flatten.html#numpy.ndarray.flatten "(numpyref에서)")([order]) | 한 차원으로 축소한 배열의 사본을 반환합니다. |

## 전치와 유사한 연산

|  |  |
| --- | --- |
| [`moveaxis`](https://numpy.org/doc/2.5/reference/generated/numpy.moveaxis.html#numpy.moveaxis "(numpyref에서)")(a, source, destination) | 배열의 축을 새 위치로 옮깁니다. |
| [`rollaxis`](https://numpy.org/doc/2.5/reference/generated/numpy.rollaxis.html#numpy.rollaxis "(numpyref에서)")(a, axis[, start]) | 지정한 축을 주어진 위치에 놓일 때까지 뒤로 굴립니다. |
| [`swapaxes`](https://numpy.org/doc/2.5/reference/generated/numpy.swapaxes.html#numpy.swapaxes "(numpyref에서)")(a, axis1, axis2) | 배열의 두 축을 서로 바꿉니다. |
| [`ndarray.T`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.T.html#numpy.ndarray.T "(numpyref에서)") | 전치된 배열의 뷰입니다. |
| [`transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.transpose.html#numpy.transpose "(numpyref에서)")(a[, axes]) | 축을 전치한 배열을 반환합니다. |
| [`permute_dims`](https://numpy.org/doc/2.5/reference/generated/numpy.permute_dims.html#numpy.permute_dims "(numpyref에서)")(a[, axes]) | 축을 전치한 배열을 반환합니다. |
| [`matrix_transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.matrix_transpose.html#numpy.matrix_transpose "(numpyref에서)")(x, /) | 행렬(또는 행렬 스택) `x`를 전치합니다. |

## 차원 수 변경

|  |  |
| --- | --- |
| [`atleast_1d`](https://numpy.org/doc/2.5/reference/generated/numpy.atleast_1d.html#numpy.atleast_1d "(numpyref에서)")(*arys) | 입력을 차원이 하나 이상인 배열로 변환합니다. |
| [`atleast_2d`](https://numpy.org/doc/2.5/reference/generated/numpy.atleast_2d.html#numpy.atleast_2d "(numpyref에서)")(*arys) | 입력을 차원이 둘 이상인 배열로 봅니다. |
| [`atleast_3d`](https://numpy.org/doc/2.5/reference/generated/numpy.atleast_3d.html#numpy.atleast_3d "(numpyref에서)")(*arys) | 입력을 차원이 셋 이상인 배열로 봅니다. |
| [`broadcast`](https://numpy.org/doc/2.5/reference/generated/numpy.broadcast.html#numpy.broadcast "(numpyref에서)")(*arrays) | 브로드캐스팅을 흉내 내는 객체를 만듭니다. |
| [`broadcast_to`](https://numpy.org/doc/2.5/reference/generated/numpy.broadcast_to.html#numpy.broadcast_to "(numpyref에서)")(array, shape[, subok]) | 배열을 새 형상으로 브로드캐스팅합니다. |
| [`broadcast_arrays`](https://numpy.org/doc/2.5/reference/generated/numpy.broadcast_arrays.html#numpy.broadcast_arrays "(numpyref에서)")(*args[, subok]) | 임의 개수의 배열을 서로에 대해 브로드캐스팅합니다. |
| [`expand_dims`](https://numpy.org/doc/2.5/reference/generated/numpy.expand_dims.html#numpy.expand_dims "(numpyref에서)")(a, axis) | 배열의 형상을 확장합니다. |
| [`squeeze`](https://numpy.org/doc/2.5/reference/generated/numpy.squeeze.html#numpy.squeeze "(numpyref에서)")(a[, axis]) | *a*에서 길이가 1인 축을 제거합니다. |

## 배열 종류 변경

|  |  |
| --- | --- |
| [`asarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asarray.html#numpy.asarray "(numpyref에서)")(a[, dtype, order, device, copy, like]) | 입력을 배열로 변환합니다. |
| [`asanyarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asanyarray.html#numpy.asanyarray "(numpyref에서)")(a[, dtype, order, device, copy, like]) | 입력을 ndarray로 변환하되, ndarray 서브클래스는 그대로 통과시킵니다. |
| [`asmatrix`](https://numpy.org/doc/2.5/reference/generated/numpy.asmatrix.html#numpy.asmatrix "(numpyref에서)")(data[, dtype]) | 입력을 행렬로 해석합니다. |
| [`asfortranarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asfortranarray.html#numpy.asfortranarray "(numpyref에서)")(a[, dtype, like]) | 메모리에서 Fortran 순서로 배치된 배열(ndim >= 1)을 반환합니다. |
| [`ascontiguousarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ascontiguousarray.html#numpy.ascontiguousarray "(numpyref에서)")(a[, dtype, like]) | 메모리에서 연속된 배열(ndim >= 1)을 반환합니다(C 순서). |
| [`asarray_chkfinite`](https://numpy.org/doc/2.5/reference/generated/numpy.asarray_chkfinite.html#numpy.asarray_chkfinite "(numpyref에서)")(a[, dtype, order]) | NaN이나 Inf가 있는지 검사하면서 입력을 배열로 변환합니다. |
| [`require`](https://numpy.org/doc/2.5/reference/generated/numpy.require.html#numpy.require "(numpyref에서)")(a[, dtype, requirements, like]) | 요구 사항을 충족하는, 지정한 타입의 ndarray를 반환합니다. |

## 배열 결합

|  |  |
| --- | --- |
| [`concatenate`](https://numpy.org/doc/2.5/reference/generated/numpy.concatenate.html#numpy.concatenate "(numpyref에서)")(arrays, /[, axis, out, dtype, ...]) | 배열의 시퀀스를 기존 축을 따라 결합합니다. |
| [`concat`](https://numpy.org/doc/2.5/reference/generated/numpy.concat.html#numpy.concat "(numpyref에서)")(arrays, /[, axis, out, dtype, casting]) | 배열의 시퀀스를 기존 축을 따라 결합합니다. |
| [`stack`](https://numpy.org/doc/2.5/reference/generated/numpy.stack.html#numpy.stack "(numpyref에서)")(arrays[, axis, out, dtype, casting]) | 배열의 시퀀스를 새 축을 따라 결합합니다. |
| [`block`](https://numpy.org/doc/2.5/reference/generated/numpy.block.html#numpy.block "(numpyref에서)")(arrays) | 블록의 중첩 리스트에서 n차원 배열을 조립합니다. |
| [`vstack`](https://numpy.org/doc/2.5/reference/generated/numpy.vstack.html#numpy.vstack "(numpyref에서)")(tup, *[, dtype, casting]) | 배열을 순서대로 수직으로(행 방향으로) 쌓습니다. |
| [`hstack`](https://numpy.org/doc/2.5/reference/generated/numpy.hstack.html#numpy.hstack "(numpyref에서)")(tup, *[, dtype, casting]) | 배열을 순서대로 수평으로(열 방향으로) 쌓습니다. |
| [`dstack`](https://numpy.org/doc/2.5/reference/generated/numpy.dstack.html#numpy.dstack "(numpyref에서)")(tup) | 배열을 순서대로 깊이 방향으로(세 번째 축을 따라) 쌓습니다. |
| [`column_stack`](https://numpy.org/doc/2.5/reference/generated/numpy.column_stack.html#numpy.column_stack "(numpyref에서)")(tup) | 1차원 배열을 열로 삼아 2차원 배열로 쌓습니다. |

## 배열 분할

|  |  |
| --- | --- |
| [`split`](https://numpy.org/doc/2.5/reference/generated/numpy.split.html#numpy.split "(numpyref에서)")(ary, indices_or_sections[, axis]) | 배열을 *ary*에 대한 뷰인 여러 하위 배열로 분할합니다. |
| [`array_split`](https://numpy.org/doc/2.5/reference/generated/numpy.array_split.html#numpy.array_split "(numpyref에서)")(ary, indices_or_sections[, axis]) | 배열을 여러 하위 배열로 분할합니다. |
| [`dsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.dsplit.html#numpy.dsplit "(numpyref에서)")(ary, indices_or_sections) | 배열을 세 번째 축(깊이)을 따라 여러 하위 배열로 분할합니다. |
| [`hsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.hsplit.html#numpy.hsplit "(numpyref에서)")(ary, indices_or_sections) | 배열을 수평으로(열 방향으로) 여러 하위 배열로 분할합니다. |
| [`vsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.vsplit.html#numpy.vsplit "(numpyref에서)")(ary, indices_or_sections) | 배열을 수직으로(행 방향으로) 여러 하위 배열로 분할합니다. |
| [`unstack`](https://numpy.org/doc/2.5/reference/generated/numpy.unstack.html#numpy.unstack "(numpyref에서)")(x, /, *[, axis]) | 배열을 주어진 축을 따라 배열의 시퀀스로 분할합니다. |

## 배열 타일링

|  |  |
| --- | --- |
| [`tile`](https://numpy.org/doc/2.5/reference/generated/numpy.tile.html#numpy.tile "(numpyref에서)")(A, reps) | A를 reps가 지정하는 횟수만큼 반복하여 배열을 구성합니다. |
| [`repeat`](https://numpy.org/doc/2.5/reference/generated/numpy.repeat.html#numpy.repeat "(numpyref에서)")(a, repeats[, axis]) | 배열의 각 요소를 자기 자신 뒤에 반복합니다 |

## 요소 추가와 제거

|  |  |
| --- | --- |
| [`delete`](https://numpy.org/doc/2.5/reference/generated/numpy.delete.html#numpy.delete "(numpyref에서)")(arr, obj[, axis]) | 축을 따라 하위 배열이 삭제된 새 배열을 반환합니다. |
| [`insert`](https://numpy.org/doc/2.5/reference/generated/numpy.insert.html#numpy.insert "(numpyref에서)")(arr, obj, values[, axis]) | 주어진 축을 따라 주어진 인덱스 앞에 값을 삽입합니다. |
| [`append`](https://numpy.org/doc/2.5/reference/generated/numpy.append.html#numpy.append "(numpyref에서)")(arr, values[, axis]) | 배열 끝에 값을 덧붙입니다. |
| [`resize`](https://numpy.org/doc/2.5/reference/generated/numpy.resize.html#numpy.resize "(numpyref에서)")(a, new_shape) | 지정한 형상의 새 배열을 반환합니다. |
| [`trim_zeros`](https://numpy.org/doc/2.5/reference/generated/numpy.trim_zeros.html#numpy.trim_zeros "(numpyref에서)")(filt[, trim, axis]) | 다른 모든 차원에서 0인 값을 한 차원을 따라 제거합니다. |
| [`unique`](https://numpy.org/doc/2.5/reference/generated/numpy.unique.html#numpy.unique "(numpyref에서)")(ar[, return_index, return_inverse, ...]) | 배열의 고유한 요소를 찾습니다. |
| [`pad`](https://numpy.org/doc/2.5/reference/generated/numpy.pad.html#numpy.pad "(numpyref에서)")(array, pad_width[, mode]) | 배열에 패딩을 추가합니다. |

## 요소 재배열

|  |  |
| --- | --- |
| [`flip`](https://numpy.org/doc/2.5/reference/generated/numpy.flip.html#numpy.flip "(numpyref에서)")(m[, axis]) | 주어진 축을 따라 배열 요소의 순서를 뒤집습니다. |
| [`fliplr`](https://numpy.org/doc/2.5/reference/generated/numpy.fliplr.html#numpy.fliplr "(numpyref에서)")(m) | 축 1을 따라 요소의 순서를 뒤집습니다(왼쪽/오른쪽). |
| [`flipud`](https://numpy.org/doc/2.5/reference/generated/numpy.flipud.html#numpy.flipud "(numpyref에서)")(m) | 축 0을 따라 요소의 순서를 뒤집습니다(위/아래). |
| [`roll`](https://numpy.org/doc/2.5/reference/generated/numpy.roll.html#numpy.roll "(numpyref에서)")(a, shift[, axis]) | 주어진 축을 따라 배열 요소를 굴립니다. |
| [`rot90`](https://numpy.org/doc/2.5/reference/generated/numpy.rot90.html#numpy.rot90 "(numpyref에서)")(m[, k, axes]) | axes로 지정한 평면에서 배열을 90도 회전합니다. |
