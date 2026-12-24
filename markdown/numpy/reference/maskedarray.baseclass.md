<!-- 원문: https://numpy.org/doc/stable/reference/maskedarray.baseclass.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# [`numpy.ma`](maskedarray.generic.md#module-numpy.ma "numpy.ma") 모듈의 상수

[`numpy.ma`](maskedarray.generic.md#module-numpy.ma "numpy.ma") 모듈은 [`MaskedArray`](#numpy.ma.MaskedArray "numpy.ma.MaskedArray") 클래스 외에도 여러 상수를 정의합니다.

**numpy.ma.masked**
  [`masked`](#numpy.ma.masked "numpy.ma.masked") 상수는 [`MaskedArray`](#numpy.ma.MaskedArray "numpy.ma.MaskedArray")의 특수한 경우로, float 데이터 타입과 빈(null) 형상을 가집니다. 마스크드 배열의 특정 항목이 마스킹되었는지 검사하거나, 마스크드 배열의 항목을 하나 이상 마스킹하는 데 사용됩니다:

  ```python
  .. try_examples::
  ```

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> x = np.ma.array([1, 2, 3], mask=[0, 1, 0])
  >>> x[1] is np.ma.masked
  True
  >>> x[-1] = np.ma.masked
  >>> x
  masked_array(data=[1, --, --],
               mask=[False,  True,  True],
         fill_value=999999)
  ```

**numpy.ma.nomask**
  마스크드 배열에 유효하지 않은 항목이 없음을 나타내는 값입니다. [`nomask`](#numpy.ma.nomask "numpy.ma.nomask")는 마스크가 필요 없을 때 계산 속도를 높이기 위해 내부적으로 사용됩니다. 내부적으로는 `np.False_`로 표현됩니다.

**numpy.ma.masked_print_option**
  마스크드 배열을 출력할 때 누락된 데이터 대신 사용하는 문자열입니다. 기본적으로 이 문자열은 `'--'`입니다.

  기본 문자열을 바꾸려면 `set_display()`를 사용합니다. 사용 예: `numpy.ma.masked_print_option.set_display('X')`는 누락된 데이터를 `'X'`로 바꿉니다.

# [`MaskedArray`](#numpy.ma.MaskedArray "numpy.ma.MaskedArray") 클래스

**class numpy.ma.MaskedArray[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/ma/core.py)**

누락된 데이터가 있는 숫자 배열을 다루도록 설계된 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")의 서브클래스입니다.

[`MaskedArray`](#numpy.ma.MaskedArray "numpy.ma.MaskedArray")의 인스턴스는 다음과 같은 여러 요소의 조합으로 생각할 수 있습니다.

- [`data`](#numpy.ma.MaskedArray.data "numpy.ma.MaskedArray.data"): 임의의 형상이나 데이터 타입을 가진 일반 [`numpy.ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")입니다(데이터).
- 불리언 [`mask`](#numpy.ma.MaskedArray.mask "numpy.ma.MaskedArray.mask"): 데이터와 형상이 같으며, `True` 값은 데이터의 해당 요소가 유효하지 않음을 나타냅니다. 이름 있는 필드가 없는 배열에는 특수 값 [`nomask`](#numpy.ma.nomask "numpy.ma.nomask")도 사용할 수 있으며, 이는 유효하지 않은 데이터가 없음을 나타냅니다.
- [`fill_value`](#numpy.ma.MaskedArray.fill_value "numpy.ma.MaskedArray.fill_value"): 표준 [`numpy.ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")를 반환하기 위해 유효하지 않은 항목을 대체하는 데 사용할 수 있는 값입니다.

## 마스크드 배열의 어트리뷰트와 프로퍼티

더 보기

[배열 어트리뷰트](arrays.ndarray.md#arrays-ndarray-attributes)

**ma.MaskedArray.data**
  내부 데이터를 마스크드 배열의 뷰로 반환합니다.

  기반 데이터가 [`numpy.ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")의 서브클래스이면 그 서브클래스 그대로 반환됩니다.

  ```python
  >>> x = np.ma.array(np.matrix([[1, 2], [3, 4]]), mask=[[0, 1], [1, 0]])
  >>> x.data
  matrix([[1, 2],
          [3, 4]])
  ```

  데이터의 타입은 [`baseclass`](#numpy.ma.MaskedArray.baseclass "numpy.ma.MaskedArray.baseclass") 어트리뷰트로 접근할 수 있습니다.

**ma.MaskedArray.mask**
  현재 마스크입니다.

**ma.MaskedArray.recordmask**
  이름 있는 필드가 없는 배열이면 배열의 마스크를 가져오거나 설정합니다. 구조화된 배열이면 불리언 ndarray를 반환하며, **모든** 필드가 마스킹된 항목은 `True`, 그렇지 않은 항목은 `False`입니다.

  ```python
  >>> x = np.ma.array([(1, 1), (2, 2), (3, 3), (4, 4), (5, 5)],
  ...         mask=[(0, 0), (1, 0), (1, 1), (0, 1), (0, 0)],
  ...        dtype=[('a', int), ('b', int)])
  >>> x.recordmask
  array([False, False,  True, False, False])
  ```

**ma.MaskedArray.fill_value**
  마스크드 배열의 채움 값은 스칼라입니다. 설정할 때 None을 지정하면 데이터 타입에 따른 기본값으로 설정됩니다.

  예제

  ```python
  >>> import numpy as np
  >>> for dt in [np.int32, np.int64, np.float64, np.complex128]:
  ...     np.ma.array([0, 1], dtype=dt).get_fill_value()
  ...
  np.int64(999999)
  np.int64(999999)
  np.float64(1e+20)
  np.complex128(1e+20+0j)
  ```

  ```python
  >>> x = np.ma.array([0, 1.], fill_value=-np.inf)
  >>> x.fill_value
  np.float64(-inf)
  >>> x.fill_value = np.pi
  >>> x.fill_value
  np.float64(3.1415926535897931)
  ```

  기본값으로 재설정합니다.

  ```python
  >>> x.fill_value = None
  >>> x.fill_value
  np.float64(1e+20)
  ```

**ma.MaskedArray.baseclass**
  기반 데이터의 클래스입니다(읽기 전용).

**ma.MaskedArray.sharedmask**
  마스크의 공유 상태입니다(읽기 전용).

**ma.MaskedArray.hardmask**
  대입을 통해 값의 마스킹을 해제할 수 있는지 지정합니다.

  기본적으로 마스크드 배열의 항목에 확정된 값을 대입하면 마스킹이 해제됩니다. *hardmask*가 `True`이면 대입을 해도 마스크가 바뀌지 않습니다.

  더 보기

  **`ma.MaskedArray.harden_mask`**

  **`ma.MaskedArray.soften_mask`**

  예제

  ```python
  >>> import numpy as np
  >>> x = np.arange(10)
  >>> m = np.ma.masked_array(x, x>5)
  >>> assert not m.hardmask
  ```

  *m*은 소프트 마스크를 가지므로 요소에 값을 대입하면 그 요소의 마스킹이 해제됩니다.

  ```python
  >>> m[8] = 42
  >>> m
  masked_array(data=[0, 1, 2, 3, 4, 5, --, --, 42, --],
               mask=[False, False, False, False, False, False,
                     True, True, False, True],
         fill_value=999999)
  ```

  하드 마스크로 바꾼 뒤에는 마스크가 대입의 영향을 받지 않습니다.

  ```python
  >>> hardened = np.ma.harden_mask(m)
  >>> assert m.hardmask and hardened is m
  >>> m[:] = 23
  >>> m
  masked_array(data=[23, 23, 23, 23, 23, 23, --, --, 23, --],
               mask=[False, False, False, False, False, False,
                     True, True, False, True],
         fill_value=999999)
  ```

[`MaskedArray`](#numpy.ma.MaskedArray "numpy.ma.MaskedArray")는 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")의 서브클래스이므로, 마스크드 배열은 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 인스턴스의 모든 어트리뷰트와 프로퍼티도 상속합니다.

|  |  |
| --- | --- |
| [`MaskedArray.base`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.base.html#numpy.ma.MaskedArray.base "(numpyref에서)") | 메모리가 다른 객체에서 온 경우의 기반 객체입니다. |
| [`MaskedArray.ctypes`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.ctypes.html#numpy.ma.MaskedArray.ctypes "(numpyref에서)") | 배열과 ctypes 모듈의 상호 작용을 단순하게 해 주는 객체입니다. |
| [`MaskedArray.dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.dtype.html#numpy.ma.MaskedArray.dtype "(numpyref에서)") | 배열 요소의 데이터 타입입니다. |
| [`MaskedArray.flags`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.flags.html#numpy.ma.MaskedArray.flags "(numpyref에서)") | 배열의 메모리 레이아웃에 관한 정보입니다. |
| [`MaskedArray.itemsize`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.itemsize.html#numpy.ma.MaskedArray.itemsize "(numpyref에서)") | 배열 요소 하나의 바이트 단위 길이입니다. |
| [`MaskedArray.nbytes`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.nbytes.html#numpy.ma.MaskedArray.nbytes "(numpyref에서)") | 배열의 요소가 차지하는 총 바이트 수입니다. |
| [`MaskedArray.ndim`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.ndim.html#numpy.ma.MaskedArray.ndim "(numpyref에서)") | 배열의 차원 수입니다. |
| [`MaskedArray.shape`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.shape.html#numpy.ma.MaskedArray.shape "(numpyref에서)") | 배열 차원의 튜플입니다. |
| [`MaskedArray.size`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.size.html#numpy.ma.MaskedArray.size "(numpyref에서)") | 배열의 요소 수입니다. |
| [`MaskedArray.strides`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.strides.html#numpy.ma.MaskedArray.strides "(numpyref에서)") | 배열을 순회할 때 각 차원에서 이동하는 바이트 수의 튜플입니다. |
| [`MaskedArray.imag`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.imag.html#numpy.ma.MaskedArray.imag "(numpyref에서)") | 마스크드 배열의 허수부입니다. |
| [`MaskedArray.real`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.real.html#numpy.ma.MaskedArray.real "(numpyref에서)") | 마스크드 배열의 실수부입니다. |
| [`MaskedArray.flat`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.flat.html#numpy.ma.MaskedArray.flat "(numpyref에서)") | 평탄한 이터레이터를 반환하거나, self의 평탄화된 버전을 value로 설정합니다. |
| [`MaskedArray.__array_priority__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__array_priority__.html#numpy.ma.MaskedArray.__array_priority__ "(numpyref에서)") |  |

# [`MaskedArray`](#numpy.ma.MaskedArray "numpy.ma.MaskedArray") 메서드

더 보기

[배열 메서드](arrays.ndarray.md#array-ndarray-methods)

## 변환

|  |  |
| --- | --- |
| [`MaskedArray.__float__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__float__.html#numpy.ma.MaskedArray.__float__ "(numpyref에서)")() | float로 변환합니다. |
| [`MaskedArray.__int__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__int__.html#numpy.ma.MaskedArray.__int__ "(numpyref에서)")() | int로 변환합니다. |
| [`MaskedArray.view`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.view.html#numpy.ma.MaskedArray.view "(numpyref에서)")([dtype, type, fill_value]) | MaskedArray 데이터의 뷰를 반환합니다. |
| [`MaskedArray.astype`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.astype.html#numpy.ma.MaskedArray.astype "(numpyref에서)")(dtype[, order, casting, ...]) | 지정한 타입으로 캐스팅한 배열의 사본입니다. |
| [`MaskedArray.byteswap`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.byteswap.html#numpy.ma.MaskedArray.byteswap "(numpyref에서)")([inplace]) | 배열 요소의 바이트를 맞바꿉니다 |
| [`MaskedArray.compressed`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.compressed.html#numpy.ma.MaskedArray.compressed "(numpyref에서)")() | 마스킹되지 않은 모든 데이터를 1차원 배열로 반환합니다. |
| [`MaskedArray.filled`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.filled.html#numpy.ma.MaskedArray.filled "(numpyref에서)")([fill_value]) | 마스킹된 값을 주어진 값으로 채운 self의 사본을 반환합니다. |
| [`MaskedArray.tofile`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.tofile.html#numpy.ma.MaskedArray.tofile "(numpyref에서)")(fid[, sep, format]) | 마스크드 배열을 바이너리 형식으로 파일에 저장합니다. |
| [`MaskedArray.toflex`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.toflex.html#numpy.ma.MaskedArray.toflex "(numpyref에서)")() | 마스크드 배열을 유연한 타입(flexible-type) 배열로 변환합니다. |
| [`MaskedArray.tolist`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.tolist.html#numpy.ma.MaskedArray.tolist "(numpyref에서)")([fill_value]) | 마스크드 배열의 데이터 부분을 계층적 Python 리스트로 반환합니다. |
| [`MaskedArray.torecords`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.torecords.html#numpy.ma.MaskedArray.torecords "(numpyref에서)")() | 마스크드 배열을 유연한 타입(flexible-type) 배열로 변환합니다. |
| [`MaskedArray.tobytes`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.tobytes.html#numpy.ma.MaskedArray.tobytes "(numpyref에서)")([fill_value, order]) | 배열 데이터를 배열의 원시 바이트를 담은 문자열로 반환합니다. |

## 형상 조작

reshape, resize, transpose에서는 단일 튜플 인수를 n-튜플로 해석되는 `n`개의 정수로 대체할 수 있습니다.

|  |  |
| --- | --- |
| [`MaskedArray.flatten`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.flatten.html#numpy.ma.MaskedArray.flatten "(numpyref에서)")([order]) | 한 차원으로 축소한 배열의 사본을 반환합니다. |
| [`MaskedArray.ravel`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.ravel.html#numpy.ma.MaskedArray.ravel "(numpyref에서)")([order]) | self의 1차원 버전을 뷰로 반환합니다. |
| [`MaskedArray.reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.reshape.html#numpy.ma.MaskedArray.reshape "(numpyref에서)")(*s, **kwargs) | 데이터를 변경하지 않고 형상을 바꾼 마스크드 배열을 반환합니다. |
| [`MaskedArray.resize`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.resize.html#numpy.ma.MaskedArray.resize "(numpyref에서)")(newshape[, refcheck, order]) |  |
| [`MaskedArray.squeeze`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.squeeze.html#numpy.ma.MaskedArray.squeeze "(numpyref에서)")([axis]) | *a*에서 길이가 1인 축을 제거합니다. |
| [`MaskedArray.swapaxes`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.swapaxes.html#numpy.ma.MaskedArray.swapaxes "(numpyref에서)")(axis1, axis2, /) | *axis1*과 *axis2*를 서로 바꾼 배열의 뷰를 반환합니다. |
| [`MaskedArray.transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.transpose.html#numpy.ma.MaskedArray.transpose "(numpyref에서)")(*axes) | 축을 전치한 배열의 뷰를 반환합니다. |
| [`MaskedArray.T`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.T.html#numpy.ma.MaskedArray.T "(numpyref에서)") | 전치된 배열의 뷰입니다. |

## 항목 선택과 조작

`axis` 키워드를 받는 배열 메서드에서 이 키워드의 기본값은 None입니다. axis가 None이면 배열을 1차원 배열로 취급합니다. `axis`의 다른 값은 연산을 진행할 차원을 나타냅니다.

|  |  |
| --- | --- |
| [`MaskedArray.argmax`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.argmax.html#numpy.ma.MaskedArray.argmax "(numpyref에서)")([axis, fill_value, out, ...]) | 주어진 축을 따라 최댓값의 인덱스 배열을 반환합니다. |
| [`MaskedArray.argmin`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.argmin.html#numpy.ma.MaskedArray.argmin "(numpyref에서)")([axis, fill_value, out, ...]) | 주어진 축을 따라 최솟값의 인덱스 배열을 반환합니다. |
| [`MaskedArray.argsort`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.argsort.html#numpy.ma.MaskedArray.argsort "(numpyref에서)")([axis, kind, order, ...]) | 지정한 축을 따라 배열을 정렬하는 인덱스의 ndarray를 반환합니다. |
| [`MaskedArray.choose`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.choose.html#numpy.ma.MaskedArray.choose "(numpyref에서)")(choices[, out, mode]) | 인덱스 배열을 사용해 선택지 집합에서 새 배열을 구성합니다. |
| [`MaskedArray.compress`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.compress.html#numpy.ma.MaskedArray.compress "(numpyref에서)")(condition[, axis, out]) | condition이 `True`인 곳의 *a*를 반환합니다. |
| [`MaskedArray.diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.diagonal.html#numpy.ma.MaskedArray.diagonal "(numpyref에서)")([offset, axis1, axis2]) | 지정한 대각선을 반환합니다. |
| [`MaskedArray.fill`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.fill.html#numpy.ma.MaskedArray.fill "(numpyref에서)")(value) | 배열을 스칼라 값으로 채웁니다. |
| [`MaskedArray.item`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.item.html#numpy.ma.MaskedArray.item "(numpyref에서)")(*args) | 배열의 요소를 표준 Python 스칼라로 복사해 반환합니다. |
| [`MaskedArray.nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.nonzero.html#numpy.ma.MaskedArray.nonzero "(numpyref에서)")() | 0이 아닌, 마스킹되지 않은 요소의 인덱스를 반환합니다. |
| [`MaskedArray.put`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.put.html#numpy.ma.MaskedArray.put "(numpyref에서)")(indices, values[, mode]) | 저장 순서로 인덱싱한 위치를 대응하는 값으로 설정합니다. |
| [`MaskedArray.repeat`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.repeat.html#numpy.ma.MaskedArray.repeat "(numpyref에서)")(repeats[, axis]) | 배열의 요소를 반복합니다. |
| [`MaskedArray.searchsorted`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.searchsorted.html#numpy.ma.MaskedArray.searchsorted "(numpyref에서)")(v[, side, sorter]) | 순서를 유지하려면 *v*의 요소를 *a*의 어디에 삽입해야 하는지 그 인덱스를 찾습니다. |
| [`MaskedArray.sort`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.sort.html#numpy.ma.MaskedArray.sort "(numpyref에서)")([axis, kind, order, ...]) | 배열을 제자리에서 정렬합니다 |
| [`MaskedArray.take`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.take.html#numpy.ma.MaskedArray.take "(numpyref에서)")(indices[, axis, out, mode]) | 마스크드 배열에서 축을 따라 요소를 가져옵니다. |

## 피클링과 복사

|  |  |
| --- | --- |
| [`MaskedArray.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.copy.html#numpy.ma.MaskedArray.copy "(numpyref에서)")([order]) | 배열의 사본을 반환합니다. |
| [`MaskedArray.dump`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.dump.html#numpy.ma.MaskedArray.dump "(numpyref에서)")(file) | 배열의 피클을 지정한 파일로 덤프합니다. |
| [`MaskedArray.dumps`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.dumps.html#numpy.ma.MaskedArray.dumps "(numpyref에서)")() | 배열의 피클을 문자열로 반환합니다. |

## 계산

|  |  |
| --- | --- |
| [`MaskedArray.all`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.all.html#numpy.ma.MaskedArray.all "(numpyref에서)")([axis, out, keepdims]) | 모든 요소가 True로 평가되면 True를 반환합니다. |
| [`MaskedArray.anom`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.anom.html#numpy.ma.MaskedArray.anom "(numpyref에서)")([axis, dtype]) | 주어진 축을 따라 편차(산술 평균과의 차이)를 계산합니다. |
| [`MaskedArray.any`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.any.html#numpy.ma.MaskedArray.any "(numpyref에서)")([axis, out, keepdims]) | *a*의 요소 중 하나라도 True로 평가되면 True를 반환합니다. |
| [`MaskedArray.clip`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.clip.html#numpy.ma.MaskedArray.clip "(numpyref에서)")([min, max, out]) | 값이 `[min, max]`로 제한된 배열을 반환합니다. |
| [`MaskedArray.conj`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.conj.html#numpy.ma.MaskedArray.conj "(numpyref에서)")() | 모든 요소를 켤레 복소수로 바꿉니다. |
| [`MaskedArray.conjugate`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.conjugate.html#numpy.ma.MaskedArray.conjugate "(numpyref에서)")() | 요소별로 켤레 복소수를 반환합니다. |
| [`MaskedArray.cumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.cumprod.html#numpy.ma.MaskedArray.cumprod "(numpyref에서)")([axis, dtype, out]) | 주어진 축에 대한 배열 요소의 누적 곱을 반환합니다. |
| [`MaskedArray.cumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.cumsum.html#numpy.ma.MaskedArray.cumsum "(numpyref에서)")([axis, dtype, out]) | 주어진 축에 대한 배열 요소의 누적 합을 반환합니다. |
| [`MaskedArray.max`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.max.html#numpy.ma.MaskedArray.max "(numpyref에서)")([axis, out, fill_value, ...]) | 주어진 축을 따라 최댓값을 반환합니다. |
| [`MaskedArray.mean`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.mean.html#numpy.ma.MaskedArray.mean "(numpyref에서)")([axis, dtype, out, keepdims]) | 주어진 축을 따라 배열 요소의 평균을 반환합니다. |
| [`MaskedArray.min`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.min.html#numpy.ma.MaskedArray.min "(numpyref에서)")([axis, out, fill_value, ...]) | 주어진 축을 따라 최솟값을 반환합니다. |
| [`MaskedArray.prod`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.prod.html#numpy.ma.MaskedArray.prod "(numpyref에서)")([axis, dtype, out, keepdims]) | 주어진 축에 대한 배열 요소의 곱을 반환합니다. |
| [`MaskedArray.product`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.product.html#numpy.ma.MaskedArray.product "(numpyref에서)")([axis, dtype, out, keepdims]) | 주어진 축에 대한 배열 요소의 곱을 반환합니다. |
| [`MaskedArray.ptp`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.ptp.html#numpy.ma.MaskedArray.ptp "(numpyref에서)")([axis, out, fill_value, ...]) | 주어진 차원을 따라 (최댓값 - 최솟값), 즉 피크 간(peak-to-peak) 값을 반환합니다. |
| [`MaskedArray.round`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.round.html#numpy.ma.MaskedArray.round "(numpyref에서)")([decimals, out]) | 각 요소를 주어진 소수 자릿수로 반올림하여 반환합니다. |
| [`MaskedArray.std`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.std.html#numpy.ma.MaskedArray.std "(numpyref에서)")([axis, dtype, out, ddof, ...]) | 주어진 축을 따라 배열 요소의 표준 편차를 반환합니다. |
| [`MaskedArray.sum`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.sum.html#numpy.ma.MaskedArray.sum "(numpyref에서)")([axis, dtype, out, keepdims]) | 주어진 축에 대한 배열 요소의 합을 반환합니다. |
| [`MaskedArray.trace`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.trace.html#numpy.ma.MaskedArray.trace "(numpyref에서)")([offset, axis1, axis2, ...]) | 배열의 대각선 요소의 합을 반환합니다. |
| [`MaskedArray.var`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.var.html#numpy.ma.MaskedArray.var "(numpyref에서)")([axis, dtype, out, ddof, ...]) | 지정한 축을 따라 분산을 계산합니다. |

## 산술 연산과 비교 연산

### 비교 연산자:

|  |  |
| --- | --- |
| [`MaskedArray.__lt__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__lt__.html#numpy.ma.MaskedArray.__lt__ "(numpyref에서)")(other) | self<value를 반환합니다. |
| [`MaskedArray.__le__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__le__.html#numpy.ma.MaskedArray.__le__ "(numpyref에서)")(other) | self<=value를 반환합니다. |
| [`MaskedArray.__gt__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__gt__.html#numpy.ma.MaskedArray.__gt__ "(numpyref에서)")(other) | self>value를 반환합니다. |
| [`MaskedArray.__ge__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__ge__.html#numpy.ma.MaskedArray.__ge__ "(numpyref에서)")(other) | self>=value를 반환합니다. |
| [`MaskedArray.__eq__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__eq__.html#numpy.ma.MaskedArray.__eq__ "(numpyref에서)")(other) | other가 self와 같은지 요소별로 확인합니다. |
| [`MaskedArray.__ne__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__ne__.html#numpy.ma.MaskedArray.__ne__ "(numpyref에서)")(other) | other가 self와 다른지 요소별로 확인합니다. |

### 배열의 진릿값([`bool()`](../../python/builtins/functions.md#bool "(in Python v3.15)")):

|  |  |
| --- | --- |
| [`MaskedArray.__bool__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__bool__.html#numpy.ma.MaskedArray.__bool__ "(numpyref에서)")(/) | self가 참이면 True, 아니면 False입니다 |

### 산술 연산:

|  |  |
| --- | --- |
| [`MaskedArray.__abs__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__abs__.html#numpy.ma.MaskedArray.__abs__ "(numpyref에서)")(self) |  |
| [`MaskedArray.__add__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__add__.html#numpy.ma.MaskedArray.__add__ "(numpyref에서)")(other) | self에 other를 더해 새 마스크드 배열을 반환합니다. |
| [`MaskedArray.__radd__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__radd__.html#numpy.ma.MaskedArray.__radd__ "(numpyref에서)")(other) | other에 self를 더해 새 마스크드 배열을 반환합니다. |
| [`MaskedArray.__sub__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__sub__.html#numpy.ma.MaskedArray.__sub__ "(numpyref에서)")(other) | self에서 other를 빼서 새 마스크드 배열을 반환합니다. |
| [`MaskedArray.__rsub__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rsub__.html#numpy.ma.MaskedArray.__rsub__ "(numpyref에서)")(other) | other에서 self를 빼서 새 마스크드 배열을 반환합니다. |
| [`MaskedArray.__mul__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__mul__.html#numpy.ma.MaskedArray.__mul__ "(numpyref에서)")(other) | self에 other를 곱해 새 마스크드 배열을 반환합니다. |
| [`MaskedArray.__rmul__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rmul__.html#numpy.ma.MaskedArray.__rmul__ "(numpyref에서)")(other) | other에 self를 곱해 새 마스크드 배열을 반환합니다. |
| [`MaskedArray.__truediv__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__truediv__.html#numpy.ma.MaskedArray.__truediv__ "(numpyref에서)")(other) | self를 other로 나누어 새 마스크드 배열을 반환합니다. |
| [`MaskedArray.__rtruediv__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rtruediv__.html#numpy.ma.MaskedArray.__rtruediv__ "(numpyref에서)")(other) | other를 self로 나누어 새 마스크드 배열을 반환합니다. |
| [`MaskedArray.__floordiv__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__floordiv__.html#numpy.ma.MaskedArray.__floordiv__ "(numpyref에서)")(other) | self를 other로 나누어 새 마스크드 배열을 반환합니다. |
| [`MaskedArray.__rfloordiv__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rfloordiv__.html#numpy.ma.MaskedArray.__rfloordiv__ "(numpyref에서)")(other) | other를 self로 나누어 새 마스크드 배열을 반환합니다. |
| [`MaskedArray.__mod__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__mod__.html#numpy.ma.MaskedArray.__mod__ "(numpyref에서)")(value, /) | self%value를 반환합니다. |
| [`MaskedArray.__rmod__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rmod__.html#numpy.ma.MaskedArray.__rmod__ "(numpyref에서)")(value, /) | value%self를 반환합니다. |
| [`MaskedArray.__divmod__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__divmod__.html#numpy.ma.MaskedArray.__divmod__ "(numpyref에서)")(value, /) | divmod(self, value)를 반환합니다. |
| [`MaskedArray.__rdivmod__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rdivmod__.html#numpy.ma.MaskedArray.__rdivmod__ "(numpyref에서)")(value, /) | divmod(value, self)를 반환합니다. |
| [`MaskedArray.__pow__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__pow__.html#numpy.ma.MaskedArray.__pow__ "(numpyref에서)")(other) | self를 other 거듭제곱하고, 생길 수 있는 NaN/Inf를 마스킹합니다 |
| [`MaskedArray.__rpow__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rpow__.html#numpy.ma.MaskedArray.__rpow__ "(numpyref에서)")(other) | other를 self 거듭제곱하고, 생길 수 있는 NaN/Inf를 마스킹합니다 |
| [`MaskedArray.__lshift__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__lshift__.html#numpy.ma.MaskedArray.__lshift__ "(numpyref에서)")(value, /) | self<<value를 반환합니다. |
| [`MaskedArray.__rlshift__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rlshift__.html#numpy.ma.MaskedArray.__rlshift__ "(numpyref에서)")(value, /) | value<<self를 반환합니다. |
| [`MaskedArray.__rshift__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rshift__.html#numpy.ma.MaskedArray.__rshift__ "(numpyref에서)")(value, /) | self>>value를 반환합니다. |
| [`MaskedArray.__rrshift__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rrshift__.html#numpy.ma.MaskedArray.__rrshift__ "(numpyref에서)")(value, /) | value>>self를 반환합니다. |
| [`MaskedArray.__and__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__and__.html#numpy.ma.MaskedArray.__and__ "(numpyref에서)")(value, /) | self&value를 반환합니다. |
| [`MaskedArray.__rand__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rand__.html#numpy.ma.MaskedArray.__rand__ "(numpyref에서)")(value, /) | value&self를 반환합니다. |
| [`MaskedArray.__or__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__or__.html#numpy.ma.MaskedArray.__or__ "(numpyref에서)")(value, /) | self|value를 반환합니다. |
| [`MaskedArray.__ror__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__ror__.html#numpy.ma.MaskedArray.__ror__ "(numpyref에서)")(value, /) | value|self를 반환합니다. |
| [`MaskedArray.__xor__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__xor__.html#numpy.ma.MaskedArray.__xor__ "(numpyref에서)")(value, /) | self^value를 반환합니다. |
| [`MaskedArray.__rxor__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__rxor__.html#numpy.ma.MaskedArray.__rxor__ "(numpyref에서)")(value, /) | value^self를 반환합니다. |

### 제자리 산술 연산:

|  |  |
| --- | --- |
| [`MaskedArray.__iadd__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__iadd__.html#numpy.ma.MaskedArray.__iadd__ "(numpyref에서)")(other) | self에 other를 제자리에서 더합니다. |
| [`MaskedArray.__isub__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__isub__.html#numpy.ma.MaskedArray.__isub__ "(numpyref에서)")(other) | self에서 other를 제자리에서 뺍니다. |
| [`MaskedArray.__imul__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__imul__.html#numpy.ma.MaskedArray.__imul__ "(numpyref에서)")(other) | self에 other를 제자리에서 곱합니다. |
| [`MaskedArray.__itruediv__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__itruediv__.html#numpy.ma.MaskedArray.__itruediv__ "(numpyref에서)")(other) | self를 other로 제자리에서 실수 나눗셈합니다. |
| [`MaskedArray.__ifloordiv__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__ifloordiv__.html#numpy.ma.MaskedArray.__ifloordiv__ "(numpyref에서)")(other) | self를 other로 제자리에서 내림 나눗셈합니다. |
| [`MaskedArray.__imod__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__imod__.html#numpy.ma.MaskedArray.__imod__ "(numpyref에서)")(value, /) | self%=value를 반환합니다. |
| [`MaskedArray.__ipow__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__ipow__.html#numpy.ma.MaskedArray.__ipow__ "(numpyref에서)")(other) | self를 제자리에서 other 거듭제곱합니다. |
| [`MaskedArray.__ilshift__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__ilshift__.html#numpy.ma.MaskedArray.__ilshift__ "(numpyref에서)")(value, /) | self<<=value를 반환합니다. |
| [`MaskedArray.__irshift__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__irshift__.html#numpy.ma.MaskedArray.__irshift__ "(numpyref에서)")(value, /) | self>>=value를 반환합니다. |
| [`MaskedArray.__iand__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__iand__.html#numpy.ma.MaskedArray.__iand__ "(numpyref에서)")(value, /) | self&=value를 반환합니다. |
| [`MaskedArray.__ior__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__ior__.html#numpy.ma.MaskedArray.__ior__ "(numpyref에서)")(value, /) | self|=value를 반환합니다. |
| [`MaskedArray.__ixor__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__ixor__.html#numpy.ma.MaskedArray.__ixor__ "(numpyref에서)")(value, /) | self^=value를 반환합니다. |

## 표현

|  |  |
| --- | --- |
| [`MaskedArray.__repr__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__repr__.html#numpy.ma.MaskedArray.__repr__ "(numpyref에서)")() | 리터럴 문자열 표현입니다. |
| [`MaskedArray.__str__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__str__.html#numpy.ma.MaskedArray.__str__ "(numpyref에서)")() | str(self)를 반환합니다. |
| [`MaskedArray.ids`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.ids.html#numpy.ma.MaskedArray.ids "(numpyref에서)")() | 데이터 영역과 마스크 영역의 주소를 반환합니다. |
| [`MaskedArray.iscontiguous`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.iscontiguous.html#numpy.ma.MaskedArray.iscontiguous "(numpyref에서)")() | 데이터가 연속적인지 나타내는 불리언을 반환합니다. |

## 특수 메서드

표준 라이브러리 함수용:

|  |  |
| --- | --- |
| [`MaskedArray.__copy__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__copy__.html#numpy.ma.MaskedArray.__copy__ "(numpyref에서)")() | 배열에 [`copy.copy`](../../python/library/copy.md#copy.copy "(in Python v3.15)")를 호출할 때 사용됩니다. |
| [`MaskedArray.__deepcopy__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__deepcopy__.html#numpy.ma.MaskedArray.__deepcopy__ "(numpyref에서)")(memo, /) | 배열에 [`copy.deepcopy`](../../python/library/copy.md#copy.deepcopy "(in Python v3.15)")를 호출할 때 사용됩니다. |
| [`MaskedArray.__getstate__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__getstate__.html#numpy.ma.MaskedArray.__getstate__ "(numpyref에서)")() | 피클링을 위해 마스크드 배열의 내부 상태를 반환합니다. |
| [`MaskedArray.__reduce__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__reduce__.html#numpy.ma.MaskedArray.__reduce__ "(numpyref에서)")() | MaskedArray를 피클링하기 위한 3-튜플을 반환합니다. |
| [`MaskedArray.__setstate__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__setstate__.html#numpy.ma.MaskedArray.__setstate__ "(numpyref에서)")(state) | 피클링을 위해 마스크드 배열의 내부 상태를 복원합니다. |

기본 사용자 정의:

|  |  |
| --- | --- |
| [`MaskedArray.__new__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__new__.html#numpy.ma.MaskedArray.__new__ "(numpyref에서)")(cls[, data, mask, ...]) | 새 마스크드 배열을 처음부터 생성합니다. |
| [`MaskedArray.__array__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__array__.html#numpy.ma.MaskedArray.__array__ "(numpyref에서)")([dtype], *[, copy]) | `dtype` 매개변수의 경우, `dtype`이 주어지지 않았거나 배열의 데이터 타입과 일치하면 self에 대한 새 참조를 반환합니다. |
| [`MaskedArray.__array_wrap__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__array_wrap__.html#numpy.ma.MaskedArray.__array_wrap__ "(numpyref에서)")(obj[, context, ...]) | ufunc를 위한 특수 훅입니다. |

컨테이너 사용자 정의: ([인덱싱](routines.indexing.md#arrays-indexing) 참고)

|  |  |
| --- | --- |
| [`MaskedArray.__len__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__len__.html#numpy.ma.MaskedArray.__len__ "(numpyref에서)")(/) | len(self)를 반환합니다. |
| [`MaskedArray.__getitem__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__getitem__.html#numpy.ma.MaskedArray.__getitem__ "(numpyref에서)")(indx) | x.__getitem__(y) <==> x[y] |
| [`MaskedArray.__setitem__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__setitem__.html#numpy.ma.MaskedArray.__setitem__ "(numpyref에서)")(indx, value) | x.__setitem__(i, y) <==> x[i]=y |
| [`MaskedArray.__delitem__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__delitem__.html#numpy.ma.MaskedArray.__delitem__ "(numpyref에서)")(key, /) | self[key]를 삭제합니다. |
| [`MaskedArray.__contains__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__contains__.html#numpy.ma.MaskedArray.__contains__ "(numpyref에서)")(key, /) | bool(key in self)를 반환합니다. |

## 고유 메서드

### 마스크 다루기

다음 메서드를 사용해 마스크에 관한 정보에 접근하거나 마스크를 조작할 수 있습니다.

|  |  |
| --- | --- |
| [`MaskedArray.__setmask__`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.__setmask__.html#numpy.ma.MaskedArray.__setmask__ "(numpyref에서)")(mask[, copy]) | 마스크를 설정합니다. |
| [`MaskedArray.harden_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.harden_mask.html#numpy.ma.MaskedArray.harden_mask "(numpyref에서)")() | 마스크를 강제로 하드(hard)로 만들어 할당으로 마스킹이 해제되지 않게 합니다. |
| [`MaskedArray.soften_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.soften_mask.html#numpy.ma.MaskedArray.soften_mask "(numpyref에서)")() | 마스크를 강제로 소프트(soft, 기본값)로 만들어 할당으로 마스킹을 해제할 수 있게 합니다. |
| [`MaskedArray.unshare_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.unshare_mask.html#numpy.ma.MaskedArray.unshare_mask "(numpyref에서)")() | 마스크를 복사하고 *sharedmask* 플래그를 `False`로 설정합니다. |
| [`MaskedArray.shrink_mask`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.shrink_mask.html#numpy.ma.MaskedArray.shrink_mask "(numpyref에서)")() | 가능하면 마스크를 nomask로 축소합니다. |

### *fill_value* 다루기

|  |  |
| --- | --- |
| [`MaskedArray.get_fill_value`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.get_fill_value.html#numpy.ma.MaskedArray.get_fill_value "(numpyref에서)")() | 마스크드 배열의 채움 값으로, 스칼라입니다. |
| [`MaskedArray.set_fill_value`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.set_fill_value.html#numpy.ma.MaskedArray.set_fill_value "(numpyref에서)")([value]) |  |

### 누락된 요소 세기

|  |  |
| --- | --- |
| [`MaskedArray.count`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.MaskedArray.count.html#numpy.ma.MaskedArray.count "(numpyref에서)")([axis, keepdims]) | 주어진 축을 따라 배열의 마스킹되지 않은 요소의 수를 셉니다. |
