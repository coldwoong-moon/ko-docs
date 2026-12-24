<!-- 원문: https://numpy.org/doc/stable/reference/arrays.ndarray.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# N차원 배열([`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)"))

[`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")는 같은 타입과 크기의 항목을 담는 (보통 고정 크기의) 다차원 컨테이너입니다. 배열의 차원과 항목의 수는 [`shape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.shape.html#numpy.ndarray.shape "(numpyref에서)")로 정의되며, 이는 각 차원의 크기를 지정하는 음이 아닌 정수 *N*개의 [`tuple`](../../python/builtins/stdtypes.md#tuple "(in Python v3.15)")입니다. 배열 항목의 타입은 별도의 [데이터 타입 객체(dtype)](arrays.dtypes.md#arrays-dtypes)로 지정되며, 각 ndarray에는 이러한 객체가 하나씩 연관되어 있습니다.

Python의 다른 컨테이너 객체와 마찬가지로, [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")의 내용은 (예를 들어 *N*개의 정수를 사용하여) 배열을 [인덱싱하거나 슬라이싱](routines.indexing.md#arrays-indexing)하여, 그리고 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")의 메서드와 어트리뷰트를 통해 접근하고 수정할 수 있습니다.

서로 다른 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")가 같은 데이터를 공유할 수 있으므로, 한 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")에서 변경한 내용이 다른 ndarray에서 보일 수 있습니다. 즉, ndarray는 다른 ndarray에 대한 *“뷰”*일 수 있으며, 이때 가리키는 데이터는 *“기반(base)”* ndarray가 관리합니다. ndarray는 Python [`문자열`](../../python/builtins/stdtypes.md#str "(in Python v3.15)")이나, [`memoryview`](../../python/builtins/stdtypes.md#memoryview "(in Python v3.15)") 또는 [배열](arrays.interface.md#arrays-interface) 인터페이스를 구현하는 객체가 소유한 메모리에 대한 뷰일 수도 있습니다.

예

4바이트 정수 요소로 구성된 크기 2 x 3의 2차원 배열:

```python
>>> import numpy as np
```

```python
>>> x = np.array([[1, 2, 3], [4, 5, 6]], np.int32)
>>> type(x)
<class 'numpy.ndarray'>
>>> x.shape
(2, 3)
>>> x.dtype
dtype('int32')
```

배열은 Python 컨테이너와 비슷한 구문으로 인덱싱할 수 있습니다:

```python
>>> # The element of x in the *second* row, *third* column, namely, 6.
>>> x[1, 2]
   6
```

예를 들어 [슬라이싱](routines.indexing.md#arrays-indexing)은 배열의 뷰를 만들 수 있습니다:

```python
>>> y = x[:,1]
>>> y
array([2, 5], dtype=int32)
>>> y[0] = 9 # this also changes the corresponding element in x
>>> y
array([9, 5], dtype=int32)
>>> x
array([[1, 9, 3],
       [4, 5, 6]], dtype=int32)
```

## 배열 구성하기

새 배열은 [배열 생성 루틴](routines.array-creation.md#routines-array-creation)에 자세히 설명된 루틴을 사용하여 구성할 수 있으며, 저수준 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 생성자를 사용하여 구성할 수도 있습니다.

|  |  |
| --- | --- |
| [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")(shape[, dtype, buffer, offset, ...]) | 배열 객체는 고정 크기 항목으로 이루어진 다차원의 동질적인 배열을 나타냅니다. |

## 배열 인덱싱하기

배열은 확장된 Python 슬라이싱 구문인 `array[selection]`을 사용하여 인덱싱할 수 있습니다. [구조화된 데이터 타입](../glossary.md#term-structured-data-type)의 필드에 접근할 때도 비슷한 구문을 사용합니다.

더 보기

[배열 인덱싱](routines.indexing.md#arrays-indexing).

## ndarray의 내부 메모리 레이아웃

[`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 클래스의 인스턴스는 (배열 또는 다른 객체가 소유한) 컴퓨터 메모리의 연속적인 1차원 세그먼트와, *N*개의 정수를 블록 안의 항목 위치로 매핑하는 인덱싱 체계가 결합된 것입니다. 인덱스가 변할 수 있는 범위는 배열의 [`shape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.shape.html#numpy.ndarray.shape "(numpyref에서)")로 지정됩니다. 각 항목이 차지하는 바이트 수와 그 바이트를 해석하는 방법은 배열과 연관된 [데이터 타입 객체](arrays.dtypes.md#arrays-dtypes)로 정의됩니다.

메모리 세그먼트는 본래 1차원이며, *N*차원 배열의 항목을 1차원 블록에 배치하는 체계는 여러 가지가 있습니다. NumPy는 유연하며, [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 객체는 모든 *스트라이드 인덱싱 체계*를 수용할 수 있습니다. 스트라이드 체계에서 N차원 인덱스 \((n_0, n_1, ..., n_{N-1})\)은 배열과 연관된 메모리 블록의 시작부터 다음 오프셋(바이트 단위)에 대응합니다.

\[n_{\mathrm{offset}} = \sum_{k=0}^{N-1} s_k n_k\]

여기서 \(s_k\)는 배열의 [`strides`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.strides.html#numpy.ndarray.strides "(numpyref에서)")를 지정하는 정수입니다. [열 우선](../glossary.md#term-column-major) 순서(예를 들어 Fortran 언어와 *Matlab*에서 사용)와 [행 우선](../glossary.md#term-row-major) 순서(C에서 사용) 체계는 스트라이드 체계의 특정한 종류일 뿐이며, 다음 스트라이드로 *주소를 지정할* 수 있는 메모리에 해당합니다.

\[s_k^{\mathrm{column}} = \mathrm{itemsize} \prod_{j=0}^{k-1} d_j , \quad s_k^{\mathrm{row}} = \mathrm{itemsize} \prod_{j=k+1}^{N-1} d_j .\]

여기서 \(d_j\) *= self.shape[j]*입니다.

C 순서와 Fortran 순서는 모두 [연속적인](../glossary.md#term-contiguous) 메모리 레이아웃, *즉* 단일 세그먼트 메모리 레이아웃이며, 이 레이아웃에서는 인덱스의 어떤 조합으로 메모리 블록의 모든 부분에 접근할 수 있습니다.

참고

*연속 배열*과 *단일 세그먼트 배열*은 동의어이며 이 문서 전체에서 서로 바꾸어 사용됩니다.

해당 플래그가 설정된 C 스타일과 Fortran 스타일의 연속 배열은 위의 스트라이드로 주소를 지정할 수 있지만, 실제 스트라이드는 다를 수 있습니다. 이는 다음 두 가지 경우에 발생할 수 있습니다.

1. `self.shape[k] == 1`이면 모든 유효한 인덱스에 대해 `index[k] == 0`입니다. 이는 오프셋 공식에서 \(n_k = 0\)이고 따라서 \(s_k n_k = 0\)이며, \(s_k\) *= self.strides[k]*의 값은 임의라는 뜻입니다.
2. 배열에 요소가 없으면(`self.size == 0`) 유효한 인덱스가 없으며 스트라이드는 전혀 사용되지 않습니다. 요소가 없는 배열은 모두 C 스타일 연속이면서 Fortran 스타일 연속인 것으로 간주할 수 있습니다.

첫 번째 항목은 `self`와 `self.squeeze()`의 연속성과 `aligned` 플래그 값이 항상 같다는 뜻입니다. 이는 또한 고차원 배열도 C 스타일 연속이면서 동시에 Fortran 스타일 연속일 수 있다는 뜻입니다.

모든 요소의 메모리 오프셋과 기준 오프셋 자체가 [`self.itemsize`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.itemsize.html#numpy.ndarray.itemsize "(numpyref에서)")의 배수이면 배열이 정렬된 것으로 간주합니다. *메모리 정렬*을 이해하면 대부분의 하드웨어에서 더 나은 성능을 얻을 수 있습니다.

경고

C 스타일 연속 배열에서 `self.strides[-1] == self.itemsize`이거나 Fortran 스타일 연속 배열에서 `self.strides[0] == self.itemsize`인 것은 일반적으로 성립하지 *않습니다*.

새 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")의 데이터는 달리 지정하지 않는 한 [행 우선](../glossary.md#term-row-major)(C) 순서이지만, 예를 들어 [기본 배열 슬라이싱](routines.indexing.md#arrays-indexing)은 다른 체계의 [뷰](../glossary.md#term-view)를 만드는 경우가 많습니다.

참고

NumPy의 여러 알고리즘은 임의의 스트라이드를 가진 배열에서 동작합니다. 그러나 일부 알고리즘에는 단일 세그먼트 배열이 필요합니다. 불규칙한 스트라이드를 가진 배열이 이러한 알고리즘에 전달되면 자동으로 사본이 만들어집니다.

## 배열 어트리뷰트

배열 어트리뷰트는 배열 자체에 내재된 정보를 반영합니다. 일반적으로 어트리뷰트를 통해 배열에 접근하면 새 배열을 만들지 않고도 배열의 내재적 프로퍼티를 가져오고 때로는 설정할 수 있습니다. 노출된 어트리뷰트는 배열의 핵심 부분이며, 그중 일부만 새 배열을 만들지 않고 의미 있게 재설정할 수 있습니다. 각 어트리뷰트에 대한 정보는 다음과 같습니다.

### 메모리 레이아웃

다음 어트리뷰트에는 배열의 메모리 레이아웃에 대한 정보가 들어 있습니다.

|  |  |
| --- | --- |
| [`ndarray.flags`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flags.html#numpy.ndarray.flags "(numpyref에서)") | 배열의 메모리 레이아웃에 관한 정보입니다. |
| [`ndarray.shape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.shape.html#numpy.ndarray.shape "(numpyref에서)") | 배열 차원의 튜플입니다. |
| [`ndarray.strides`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.strides.html#numpy.ndarray.strides "(numpyref에서)") | 배열을 순회할 때 각 차원에서 이동하는 바이트 수의 튜플입니다. |
| [`ndarray.ndim`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.ndim.html#numpy.ndarray.ndim "(numpyref에서)") | 배열의 차원 수입니다. |
| [`ndarray.data`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.data.html#numpy.ndarray.data "(numpyref에서)") | 배열 데이터의 시작을 가리키는 Python 버퍼 객체입니다. |
| [`ndarray.size`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.size.html#numpy.ndarray.size "(numpyref에서)") | 배열의 요소 수입니다. |
| [`ndarray.itemsize`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.itemsize.html#numpy.ndarray.itemsize "(numpyref에서)") | 배열 요소 하나의 바이트 단위 길이입니다. |
| [`ndarray.nbytes`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.nbytes.html#numpy.ndarray.nbytes "(numpyref에서)") | 배열의 요소가 차지하는 총 바이트 수입니다. |
| [`ndarray.base`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.base.html#numpy.ndarray.base "(numpyref에서)") | 메모리가 다른 객체에서 온 경우의 기반 객체입니다. |

### 데이터 타입

더 보기

[데이터 타입 객체](arrays.dtypes.md#arrays-dtypes)

배열과 연관된 데이터 타입 객체는 [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.dtype.html#numpy.ndarray.dtype "(numpyref에서)") 어트리뷰트에서 찾을 수 있습니다.

|  |  |
| --- | --- |
| [`ndarray.dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.dtype.html#numpy.ndarray.dtype "(numpyref에서)") | 배열 요소의 데이터 타입입니다. |

### 기타 어트리뷰트

|  |  |
| --- | --- |
| [`ndarray.T`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.T.html#numpy.ndarray.T "(numpyref에서)") | 전치된 배열의 뷰입니다. |
| [`ndarray.real`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.real.html#numpy.ndarray.real "(numpyref에서)") | 배열의 실수부입니다. |
| [`ndarray.imag`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.imag.html#numpy.ndarray.imag "(numpyref에서)") | 배열의 허수부입니다. |
| [`ndarray.flat`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flat.html#numpy.ndarray.flat "(numpyref에서)") | 배열에 대한 1차원 이터레이터입니다. |

### 배열 인터페이스

더 보기

[배열 인터페이스 프로토콜](arrays.interface.md#arrays-interface).

|  |  |
| --- | --- |
| [`__array_interface__`](arrays.interface.md#object.__array_interface__ "object.__array_interface__") | 배열 인터페이스의 Python 측 |
| [`__array_struct__`](arrays.interface.md#object.__array_struct__ "object.__array_struct__") | 배열 인터페이스의 C 측 |

### [`ctypes`](../../python/library/ctypes.md#module-ctypes "(in Python v3.15)") 외부 함수 인터페이스

|  |  |
| --- | --- |
| [`ndarray.ctypes`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.ctypes.html#numpy.ndarray.ctypes "(numpyref에서)") | 배열과 ctypes 모듈의 상호 작용을 단순하게 해 주는 객체입니다. |

## 배열 메서드

[`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 객체에는 어떤 방식으로든 배열에 대해 또는 배열과 함께 동작하는 많은 메서드가 있으며, 대개 배열 결과를 반환합니다. 이 메서드들을 아래에서 간략하게 설명합니다. (각 메서드의 독스트링에 더 완전한 설명이 있습니다.)

다음 메서드에는 [`numpy`](index.md#module-numpy "numpy")에 대응하는 함수도 있습니다: [`all`](../../python/builtins/functions.md#all "(in Python v3.15)"), [`any`](../../python/builtins/functions.md#any "(in Python v3.15)"), [`argmax`](https://numpy.org/doc/2.5/reference/generated/numpy.argmax.html#numpy.argmax "(numpyref에서)"), [`argmin`](https://numpy.org/doc/2.5/reference/generated/numpy.argmin.html#numpy.argmin "(numpyref에서)"), [`argpartition`](https://numpy.org/doc/2.5/reference/generated/numpy.argpartition.html#numpy.argpartition "(numpyref에서)"), [`argsort`](https://numpy.org/doc/2.5/reference/generated/numpy.argsort.html#numpy.argsort "(numpyref에서)"), [`choose`](https://numpy.org/doc/2.5/reference/generated/numpy.choose.html#numpy.choose "(numpyref에서)"), [`clip`](https://numpy.org/doc/2.5/reference/generated/numpy.clip.html#numpy.clip "(numpyref에서)"), [`compress`](https://numpy.org/doc/2.5/reference/generated/numpy.compress.html#numpy.compress "(numpyref에서)"), [`copy`](https://numpy.org/doc/2.5/reference/generated/numpy.copy.html#numpy.copy "(numpyref에서)"), [`cumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.cumprod.html#numpy.cumprod "(numpyref에서)"), [`cumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.cumsum.html#numpy.cumsum "(numpyref에서)"), [`diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.diagonal.html#numpy.diagonal "(numpyref에서)"), [`imag`](https://numpy.org/doc/2.5/reference/generated/numpy.imag.html#numpy.imag "(numpyref에서)"), [`max`](https://numpy.org/doc/2.5/reference/generated/numpy.amax.html#numpy.amax "(numpyref에서)"), [`mean`](https://numpy.org/doc/2.5/reference/generated/numpy.mean.html#numpy.mean "(numpyref에서)"), [`min`](https://numpy.org/doc/2.5/reference/generated/numpy.amin.html#numpy.amin "(numpyref에서)"), [`nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.nonzero.html#numpy.nonzero "(numpyref에서)"), [`partition`](https://numpy.org/doc/2.5/reference/generated/numpy.partition.html#numpy.partition "(numpyref에서)"), [`prod`](https://numpy.org/doc/2.5/reference/generated/numpy.prod.html#numpy.prod "(numpyref에서)"), [`put`](https://numpy.org/doc/2.5/reference/generated/numpy.put.html#numpy.put "(numpyref에서)"), [`ravel`](https://numpy.org/doc/2.5/reference/generated/numpy.ravel.html#numpy.ravel "(numpyref에서)"), [`real`](https://numpy.org/doc/2.5/reference/generated/numpy.real.html#numpy.real "(numpyref에서)"), [`repeat`](https://numpy.org/doc/2.5/reference/generated/numpy.repeat.html#numpy.repeat "(numpyref에서)"), [`reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.reshape.html#numpy.reshape "(numpyref에서)"), [`round`](https://numpy.org/doc/2.5/reference/generated/numpy.around.html#numpy.around "(numpyref에서)"), [`searchsorted`](https://numpy.org/doc/2.5/reference/generated/numpy.searchsorted.html#numpy.searchsorted "(numpyref에서)"), [`sort`](https://numpy.org/doc/2.5/reference/generated/numpy.sort.html#numpy.sort "(numpyref에서)"), [`squeeze`](https://numpy.org/doc/2.5/reference/generated/numpy.squeeze.html#numpy.squeeze "(numpyref에서)"), [`std`](https://numpy.org/doc/2.5/reference/generated/numpy.std.html#numpy.std "(numpyref에서)"), [`sum`](../../python/builtins/functions.md#sum "(in Python v3.15)"), [`swapaxes`](https://numpy.org/doc/2.5/reference/generated/numpy.swapaxes.html#numpy.swapaxes "(numpyref에서)"), [`take`](https://numpy.org/doc/2.5/reference/generated/numpy.take.html#numpy.take "(numpyref에서)"), [`trace`](https://numpy.org/doc/2.5/reference/generated/numpy.trace.html#numpy.trace "(numpyref에서)"), [`transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.transpose.html#numpy.transpose "(numpyref에서)"), [`var`](https://numpy.org/doc/2.5/reference/generated/numpy.var.html#numpy.var "(numpyref에서)").

### 배열 변환

|  |  |
| --- | --- |
| [`ndarray.item`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.item.html#numpy.ndarray.item "(numpyref에서)")(*args) | 배열의 요소를 표준 Python 스칼라로 복사해 반환합니다. |
| [`ndarray.tolist`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.tolist.html#numpy.ndarray.tolist "(numpyref에서)")() | 배열을 Python 스칼라의 `a.ndim`단계 깊이 중첩 리스트로 반환합니다. |
| [`ndarray.tobytes`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.tobytes.html#numpy.ndarray.tobytes "(numpyref에서)")([order]) | 배열의 원시 데이터 바이트가 들어 있는 Python bytes를 구성합니다. |
| [`ndarray.tofile`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.tofile.html#numpy.ndarray.tofile "(numpyref에서)")(fid, /[, sep, format]) | 배열을 텍스트 또는 바이너리(기본값)로 파일에 씁니다. |
| [`ndarray.dump`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.dump.html#numpy.ndarray.dump "(numpyref에서)")(file) | 배열의 피클을 지정한 파일로 덤프합니다. |
| [`ndarray.dumps`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.dumps.html#numpy.ndarray.dumps "(numpyref에서)")() | 배열의 피클을 문자열로 반환합니다. |
| [`ndarray.astype`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.astype.html#numpy.ndarray.astype "(numpyref에서)")(dtype[, order, casting, ...]) | 지정한 타입으로 캐스팅한 배열의 사본입니다. |
| [`ndarray.byteswap`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.byteswap.html#numpy.ndarray.byteswap "(numpyref에서)")([inplace]) | 배열 요소의 바이트를 맞바꿉니다 |
| [`ndarray.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.copy.html#numpy.ndarray.copy "(numpyref에서)")([order]) | 배열의 사본을 반환합니다. |
| [`ndarray.view`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.view.html#numpy.ndarray.view "(numpyref에서)")([dtype][, type]) | 같은 데이터를 가진 배열의 새 뷰입니다. |
| [`ndarray.getfield`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.getfield.html#numpy.ndarray.getfield "(numpyref에서)")(dtype[, offset]) | 주어진 배열의 필드를 특정 타입으로 반환합니다. |
| [`ndarray.setflags`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.setflags.html#numpy.ndarray.setflags "(numpyref에서)")([write, align, uic]) | 배열 플래그 WRITEABLE, ALIGNED, WRITEBACKIFCOPY를 각각 설정합니다. |
| [`ndarray.fill`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.fill.html#numpy.ndarray.fill "(numpyref에서)")(value) | 배열을 스칼라 값으로 채웁니다. |

### 형상 조작

reshape, resize, transpose에서는 단일 튜플 인수를 n-튜플로 해석되는 `n`개의 정수로 대체할 수 있습니다.

|  |  |
| --- | --- |
| [`ndarray.reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.reshape.html#numpy.ndarray.reshape "(numpyref에서)")(a.reshape) | 같은 데이터를 새 형상으로 담은 배열을 반환합니다. |
| [`ndarray.resize`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.resize.html#numpy.ndarray.resize "(numpyref에서)")(a.resize) | 배열의 형상과 크기를 제자리에서 변경합니다. |
| [`ndarray.transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.transpose.html#numpy.ndarray.transpose "(numpyref에서)")(*axes) | 축을 전치한 배열의 뷰를 반환합니다. |
| [`ndarray.swapaxes`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.swapaxes.html#numpy.ndarray.swapaxes "(numpyref에서)")(axis1, axis2, /) | *axis1*과 *axis2*를 서로 바꾼 배열의 뷰를 반환합니다. |
| [`ndarray.flatten`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flatten.html#numpy.ndarray.flatten "(numpyref에서)")([order]) | 한 차원으로 축소한 배열의 사본을 반환합니다. |
| [`ndarray.ravel`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.ravel.html#numpy.ndarray.ravel "(numpyref에서)")([order]) | 평탄화된 배열을 반환합니다. |
| [`ndarray.squeeze`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.squeeze.html#numpy.ndarray.squeeze "(numpyref에서)")([axis]) | *a*에서 길이가 1인 축을 제거합니다. |

### 항목 선택과 조작

*axis* 키워드를 받는 배열 메서드의 경우 기본값은 *None*입니다. axis가 *None*이면 배열을 1차원 배열로 취급합니다. *axis*의 그 밖의 값은 연산을 진행할 차원을 나타냅니다.

|  |  |
| --- | --- |
| [`ndarray.take`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.take.html#numpy.ndarray.take "(numpyref에서)")(indices[, axis, out, mode]) | 주어진 인덱스에 있는 *a*의 요소로 이루어진 배열을 반환합니다. |
| [`ndarray.put`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.put.html#numpy.ndarray.put "(numpyref에서)")(indices, values[, mode]) | 인덱스에 있는 모든 `n`에 대해 `a.flat[n] = values[n]`으로 설정합니다. |
| [`ndarray.repeat`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.repeat.html#numpy.ndarray.repeat "(numpyref에서)")(repeats[, axis]) | 배열의 요소를 반복합니다. |
| [`ndarray.choose`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.choose.html#numpy.ndarray.choose "(numpyref에서)")(choices[, out, mode]) | 인덱스 배열을 사용해 선택지 집합에서 새 배열을 구성합니다. |
| [`ndarray.sort`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.sort.html#numpy.ndarray.sort "(numpyref에서)")([axis, kind, order, stable, ...]) | 배열을 제자리에서 정렬합니다. |
| [`ndarray.argsort`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.argsort.html#numpy.ndarray.argsort "(numpyref에서)")([axis, kind, order, stable, ...]) | 이 배열을 정렬하는 인덱스를 반환합니다. |
| [`ndarray.partition`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.partition.html#numpy.ndarray.partition "(numpyref에서)")(kth[, axis, kind, order]) | k번째 위치에 있는 요소의 값이 정렬된 배열에서 있을 위치에 오도록 배열의 요소를 부분적으로 정렬합니다. |
| [`ndarray.argpartition`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.argpartition.html#numpy.ndarray.argpartition "(numpyref에서)")(kth[, axis, kind, order]) | 이 배열을 분할하는 인덱스를 반환합니다. |
| [`ndarray.searchsorted`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.searchsorted.html#numpy.ndarray.searchsorted "(numpyref에서)")(v[, side, sorter]) | 순서를 유지하려면 *v*의 요소를 *a*의 어디에 삽입해야 하는지 그 인덱스를 찾습니다. |
| [`ndarray.nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.nonzero.html#numpy.ndarray.nonzero "(numpyref에서)")() | 0이 아닌 요소의 인덱스를 반환합니다. |
| [`ndarray.compress`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.compress.html#numpy.ndarray.compress "(numpyref에서)")(condition[, axis, out]) | 주어진 축을 따라 이 배열의 선택된 슬라이스를 반환합니다. |
| [`ndarray.diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.diagonal.html#numpy.ndarray.diagonal "(numpyref에서)")([offset, axis1, axis2]) | 지정한 대각선을 반환합니다. |

### 계산

이 메서드 중 다수는 *axis*라는 인수를 받습니다. 이러한 경우 다음과 같습니다.

- *axis*가 *None*(기본값)이면 배열을 1차원 배열로 취급하고 배열 전체에 대해 연산을 수행합니다. self가 0차원 배열이거나 배열 스칼라인 경우에도 이 동작이 기본입니다. (배열 스칼라는 float32, float64 등의 타입/클래스의 인스턴스이고, 0차원 배열은 정확히 하나의 배열 스칼라가 들어 있는 ndarray 인스턴스입니다.)
- *axis*가 정수이면 주어진 축에 대해(주어진 축을 따라 만들 수 있는 각 1차원 부분 배열에 대해) 연산을 수행합니다.

*axis* 인수의 예

크기 3 x 3 x 3의 3차원 배열을 세 축 각각을 따라 합산:

```python
>>> import numpy as np
```

```python
>>> x = np.arange(27).reshape((3,3,3))
>>> x
array([[[ 0,  1,  2],
      [ 3,  4,  5],
      [ 6,  7,  8]],
      [[ 9, 10, 11],
      [12, 13, 14],
      [15, 16, 17]],
      [[18, 19, 20],
      [21, 22, 23],
      [24, 25, 26]]])
>>> x.sum(axis=0)
array([[27, 30, 33],
      [36, 39, 42],
      [45, 48, 51]])
>>> # for sum, axis is the first keyword, so we may omit it,
>>> # specifying only its value
>>> x.sum(0), x.sum(1), x.sum(2)
(array([[27, 30, 33],
      [36, 39, 42],
      [45, 48, 51]]),
array([[ 9, 12, 15],
      [36, 39, 42],
      [63, 66, 69]]),
array([[ 3, 12, 21],
      [30, 39, 48],
      [57, 66, 75]]))
```

*dtype* 매개변수는 (합계와 같은) 축약 연산을 수행할 데이터 타입을 지정합니다. 기본 축약 데이터 타입은 *self*의 데이터 타입과 같습니다. 오버플로를 피하려면 더 큰 데이터 타입을 사용하여 축약을 수행하는 것이 유용할 수 있습니다.

여러 메서드에서 선택적인 *out* 인수도 제공할 수 있으며, 결과는 주어진 출력 배열에 저장됩니다. *out* 인수는 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")여야 하고 요소 수가 같아야 합니다. 데이터 타입은 다를 수 있으며, 이 경우 캐스팅이 수행됩니다.

|  |  |
| --- | --- |
| [`ndarray.max`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.max.html#numpy.ndarray.max "(numpyref에서)")([axis, out, keepdims, initial, ...]) | 주어진 축을 따라 최댓값을 반환합니다. |
| [`ndarray.argmax`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.argmax.html#numpy.ndarray.argmax "(numpyref에서)")([axis, out, keepdims]) | 주어진 축을 따라 최댓값의 인덱스를 반환합니다. |
| [`ndarray.min`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.min.html#numpy.ndarray.min "(numpyref에서)")([axis, out, keepdims, initial, ...]) | 주어진 축을 따라 최솟값을 반환합니다. |
| [`ndarray.argmin`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.argmin.html#numpy.ndarray.argmin "(numpyref에서)")([axis, out, keepdims]) | 주어진 축을 따라 최솟값의 인덱스를 반환합니다. |
| [`ndarray.clip`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.clip.html#numpy.ndarray.clip "(numpyref에서)")([min, max, out]) | 값이 `[min, max]`로 제한된 배열을 반환합니다. |
| [`ndarray.conj`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.conj.html#numpy.ndarray.conj "(numpyref에서)")() | 모든 요소를 켤레 복소수로 바꿉니다. |
| [`ndarray.round`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.round.html#numpy.ndarray.round "(numpyref에서)")([decimals, out]) | 각 요소를 주어진 소수 자릿수로 반올림한 *a*를 반환합니다. |
| [`ndarray.trace`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.trace.html#numpy.ndarray.trace "(numpyref에서)")([offset, axis1, axis2, dtype, out]) | 배열의 대각선 요소의 합을 반환합니다. |
| [`ndarray.sum`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.sum.html#numpy.ndarray.sum "(numpyref에서)")([axis, dtype, out, keepdims, ...]) | 주어진 축에 대한 배열 요소의 합을 반환합니다. |
| [`ndarray.cumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.cumsum.html#numpy.ndarray.cumsum "(numpyref에서)")([axis, dtype, out]) | 주어진 축을 따라 요소의 누적 합을 반환합니다. |
| [`ndarray.mean`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.mean.html#numpy.ndarray.mean "(numpyref에서)")([axis, dtype, out, keepdims, where]) | 주어진 축을 따라 배열 요소의 평균을 반환합니다. |
| [`ndarray.var`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.var.html#numpy.ndarray.var "(numpyref에서)")([axis, dtype, out, ddof, ...]) | 주어진 축을 따라 배열 요소의 분산을 반환합니다. |
| [`ndarray.std`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.std.html#numpy.ndarray.std "(numpyref에서)")([axis, dtype, out, ddof, ...]) | 주어진 축을 따라 배열 요소의 표준 편차를 반환합니다. |
| [`ndarray.prod`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.prod.html#numpy.ndarray.prod "(numpyref에서)")([axis, dtype, out, keepdims, ...]) | 주어진 축에 대한 배열 요소의 곱을 반환합니다. |
| [`ndarray.cumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.cumprod.html#numpy.ndarray.cumprod "(numpyref에서)")([axis, dtype, out]) | 주어진 축을 따라 요소의 누적 곱을 반환합니다. |
| [`ndarray.all`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.all.html#numpy.ndarray.all "(numpyref에서)")([axis, out, keepdims, where]) | 모든 요소가 True로 평가되면 True를 반환합니다. |
| [`ndarray.any`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.any.html#numpy.ndarray.any "(numpyref에서)")([axis, out, keepdims, where]) | *a*의 요소 중 하나라도 True로 평가되면 True를 반환합니다. |

## 산술, 행렬 곱셈, 비교 연산

[`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")에 대한 산술 및 비교 연산은 요소별 연산으로 정의되며, 일반적으로 결과로 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 객체를 만듭니다.

각 산술 연산(`+`, `-`, `*`, `/`, `//`, `%`, `divmod()`, `**` 또는 `pow()`, `<<`, `>>`, `&`, `^`, `|`, `~`)과 비교(`==`, `<`, `>`, `<=`, `>=`, `!=`)는 NumPy의 대응하는 유니버설 함수(줄여서 [ufunc](../glossary.md#term-ufunc))와 동등합니다. 자세한 내용은 [유니버설 함수](ufuncs.md#ufuncs) 절을 참고하세요.

비교 연산자:

|  |  |
| --- | --- |
| [`ndarray.__lt__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__lt__.html#numpy.ndarray.__lt__ "(numpyref에서)")(value, /) | self<value를 반환합니다. |
| [`ndarray.__le__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__le__.html#numpy.ndarray.__le__ "(numpyref에서)")(value, /) | self<=value를 반환합니다. |
| [`ndarray.__gt__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__gt__.html#numpy.ndarray.__gt__ "(numpyref에서)")(value, /) | self>value를 반환합니다. |
| [`ndarray.__ge__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__ge__.html#numpy.ndarray.__ge__ "(numpyref에서)")(value, /) | self>=value를 반환합니다. |
| [`ndarray.__eq__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__eq__.html#numpy.ndarray.__eq__ "(numpyref에서)")(value, /) | self==value를 반환합니다. |
| [`ndarray.__ne__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__ne__.html#numpy.ndarray.__ne__ "(numpyref에서)")(value, /) | self!=value를 반환합니다. |

배열의 진릿값([`bool()`](arrays.scalars.md#numpy.bool "numpy.bool")):

|  |  |
| --- | --- |
| [`ndarray.__bool__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__bool__.html#numpy.ndarray.__bool__ "(numpyref에서)")(/) | self가 참이면 True, 아니면 False입니다 |

참고

배열의 진릿값 검사는 [`ndarray.__bool__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__bool__.html#numpy.ndarray.__bool__ "(numpyref에서)")을 호출하며, 배열의 요소 수가 1이 아니면 그 배열의 진릿값이 모호하므로 오류가 발생합니다. 이러한 경우 의미하는 바를 명확히 하려면 대신 [`.any()`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.any.html#numpy.ndarray.any "(numpyref에서)")와 [`.all()`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.all.html#numpy.ndarray.all "(numpyref에서)")을 사용하세요. (배열이 비어 있는지 확인하려면 예를 들어 `.size > 0`을 사용하세요.)

단항 연산:

|  |  |
| --- | --- |
| [`ndarray.__neg__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__neg__.html#numpy.ndarray.__neg__ "(numpyref에서)")(/) | -self |
| [`ndarray.__pos__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__pos__.html#numpy.ndarray.__pos__ "(numpyref에서)")(/) | +self |
| [`ndarray.__abs__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__abs__.html#numpy.ndarray.__abs__ "(numpyref에서)")(self) |  |
| [`ndarray.__invert__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__invert__.html#numpy.ndarray.__invert__ "(numpyref에서)")(/) | ~self |

산술 연산:

|  |  |
| --- | --- |
| [`ndarray.__add__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__add__.html#numpy.ndarray.__add__ "(numpyref에서)")(value, /) | self+value를 반환합니다. |
| [`ndarray.__sub__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__sub__.html#numpy.ndarray.__sub__ "(numpyref에서)")(value, /) | self-value를 반환합니다. |
| [`ndarray.__mul__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__mul__.html#numpy.ndarray.__mul__ "(numpyref에서)")(value, /) | self*value를 반환합니다. |
| [`ndarray.__truediv__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__truediv__.html#numpy.ndarray.__truediv__ "(numpyref에서)")(value, /) | self/value를 반환합니다. |
| [`ndarray.__floordiv__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__floordiv__.html#numpy.ndarray.__floordiv__ "(numpyref에서)")(value, /) | self//value를 반환합니다. |
| [`ndarray.__mod__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__mod__.html#numpy.ndarray.__mod__ "(numpyref에서)")(value, /) | self%value를 반환합니다. |
| [`ndarray.__divmod__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__divmod__.html#numpy.ndarray.__divmod__ "(numpyref에서)")(value, /) | divmod(self, value)를 반환합니다. |
| [`ndarray.__pow__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__pow__.html#numpy.ndarray.__pow__ "(numpyref에서)")(value[, mod]) | pow(self, value, mod)를 반환합니다. |
| [`ndarray.__lshift__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__lshift__.html#numpy.ndarray.__lshift__ "(numpyref에서)")(value, /) | self<<value를 반환합니다. |
| [`ndarray.__rshift__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__rshift__.html#numpy.ndarray.__rshift__ "(numpyref에서)")(value, /) | self>>value를 반환합니다. |
| [`ndarray.__and__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__and__.html#numpy.ndarray.__and__ "(numpyref에서)")(value, /) | self&value를 반환합니다. |
| [`ndarray.__or__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__or__.html#numpy.ndarray.__or__ "(numpyref에서)")(value, /) | self|value를 반환합니다. |
| [`ndarray.__xor__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__xor__.html#numpy.ndarray.__xor__ "(numpyref에서)")(value, /) | self^value를 반환합니다. |

참고

- [`pow`](../../python/builtins/functions.md#pow "(in Python v3.15)")의 세 번째 인수는 조용히 무시됩니다. 내부의 [`ufunc`](https://numpy.org/doc/2.5/reference/generated/numpy.power.html#numpy.power "(numpyref에서)")가 인수를 두 개만 받기 때문입니다.
- [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")는 (C로 작성된) 내장 타입이므로 `__r{op}__` 특수 메서드는 직접 정의되어 있지 않습니다.
- 배열의 여러 산술 특수 메서드를 구현하기 위해 호출되는 함수는 [`__array_ufunc__`](arrays.classes.md#numpy.class.__array_ufunc__ "numpy.class.__array_ufunc__")를 사용하여 수정할 수 있습니다.

제자리 산술 연산:

|  |  |
| --- | --- |
| [`ndarray.__iadd__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__iadd__.html#numpy.ndarray.__iadd__ "(numpyref에서)")(value, /) | self+=value를 반환합니다. |
| [`ndarray.__isub__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__isub__.html#numpy.ndarray.__isub__ "(numpyref에서)")(value, /) | self-=value를 반환합니다. |
| [`ndarray.__imul__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__imul__.html#numpy.ndarray.__imul__ "(numpyref에서)")(value, /) | self*=value를 반환합니다. |
| [`ndarray.__itruediv__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__itruediv__.html#numpy.ndarray.__itruediv__ "(numpyref에서)")(value, /) | self/=value를 반환합니다. |
| [`ndarray.__ifloordiv__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__ifloordiv__.html#numpy.ndarray.__ifloordiv__ "(numpyref에서)")(value, /) | self//=value를 반환합니다. |
| [`ndarray.__imod__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__imod__.html#numpy.ndarray.__imod__ "(numpyref에서)")(value, /) | self%=value를 반환합니다. |
| [`ndarray.__ipow__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__ipow__.html#numpy.ndarray.__ipow__ "(numpyref에서)")(value, /) | self**=value를 반환합니다. |
| [`ndarray.__ilshift__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__ilshift__.html#numpy.ndarray.__ilshift__ "(numpyref에서)")(value, /) | self<<=value를 반환합니다. |
| [`ndarray.__irshift__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__irshift__.html#numpy.ndarray.__irshift__ "(numpyref에서)")(value, /) | self>>=value를 반환합니다. |
| [`ndarray.__iand__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__iand__.html#numpy.ndarray.__iand__ "(numpyref에서)")(value, /) | self&=value를 반환합니다. |
| [`ndarray.__ior__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__ior__.html#numpy.ndarray.__ior__ "(numpyref에서)")(value, /) | self|=value를 반환합니다. |
| [`ndarray.__ixor__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__ixor__.html#numpy.ndarray.__ixor__ "(numpyref에서)")(value, /) | self^=value를 반환합니다. |

경고

제자리 연산은 두 피연산자의 데이터 타입에 따라 결정된 정밀도로 계산을 수행하지만, 결과가 배열에 다시 들어갈 수 있도록 (필요하면) 조용히 다운캐스팅합니다. 따라서 혼합 정밀도 계산에서는 `A {op}= B`가 `A = A {op} B`와 다를 수 있습니다. 예를 들어 `a = ones((3,3))`이라고 합시다. 그러면 `a += 3j`는 `a = a + 3j`와 다릅니다. 둘 다 같은 계산을 수행하지만, `a += 3`은 결과를 `a`에 다시 들어가도록 캐스팅하는 반면 `a = a + 3j`는 이름 `a`를 결과에 다시 바인딩합니다.

행렬 곱셈:

|  |  |
| --- | --- |
| [`ndarray.__matmul__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__matmul__.html#numpy.ndarray.__matmul__ "(numpyref에서)")(value, /) | self@value를 반환합니다. |

참고

행렬 연산자 `@`와 `@=`는 [**PEP 465**](https://peps.python.org/pep-0465/)에 따라 Python 3.5에서 도입되었고, `@` 연산자는 NumPy 1.10.0에서 도입되었습니다. 자세한 정보는 [`matmul`](https://numpy.org/doc/2.5/reference/generated/numpy.matmul.html#numpy.matmul "(numpyref에서)") 문서에서 찾을 수 있습니다.

## 특수 메서드

표준 라이브러리 함수용:

|  |  |
| --- | --- |
| [`ndarray.__copy__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__copy__.html#numpy.ndarray.__copy__ "(numpyref에서)")() | 배열에 [`copy.copy`](../../python/library/copy.md#copy.copy "(in Python v3.15)")를 호출할 때 사용됩니다. |
| [`ndarray.__deepcopy__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__deepcopy__.html#numpy.ndarray.__deepcopy__ "(numpyref에서)")(memo, /) | 배열에 [`copy.deepcopy`](../../python/library/copy.md#copy.deepcopy "(in Python v3.15)")를 호출할 때 사용됩니다. |
| [`ndarray.__reduce__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__reduce__.html#numpy.ndarray.__reduce__ "(numpyref에서)")() | 피클링에 사용됩니다. |
| [`ndarray.__setstate__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__setstate__.html#numpy.ndarray.__setstate__ "(numpyref에서)")(state, /) | 언피클링에 사용됩니다. |

기본 사용자 정의:

|  |  |
| --- | --- |
| [`ndarray.__new__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__new__.html#numpy.ndarray.__new__ "(numpyref에서)")(*args, **kwargs) |  |
| [`ndarray.__array__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__array__.html#numpy.ndarray.__array__ "(numpyref에서)")([dtype], *[, copy]) | `dtype` 매개변수의 경우, `dtype`이 주어지지 않았거나 배열의 데이터 타입과 일치하면 self에 대한 새 참조를 반환합니다. |
| [`ndarray.__array_wrap__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__array_wrap__.html#numpy.ndarray.__array_wrap__ "(numpyref에서)")(array[, context[, ...) | self와 같은 타입으로 [`array`](../../python/library/array.md#module-array "(in Python v3.15)")의 뷰를 반환합니다. |

컨테이너 사용자 정의: ([인덱싱](routines.indexing.md#arrays-indexing) 참고)

|  |  |
| --- | --- |
| [`ndarray.__len__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__len__.html#numpy.ndarray.__len__ "(numpyref에서)")(/) | len(self)를 반환합니다. |
| [`ndarray.__getitem__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__getitem__.html#numpy.ndarray.__getitem__ "(numpyref에서)")(key, /) | self[key]를 반환합니다. |
| [`ndarray.__setitem__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__setitem__.html#numpy.ndarray.__setitem__ "(numpyref에서)")(key, value, /) | self[key]를 value로 설정합니다. |
| [`ndarray.__contains__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__contains__.html#numpy.ndarray.__contains__ "(numpyref에서)")(key, /) | bool(key in self)를 반환합니다. |

변환: [`int()`](../../python/builtins/functions.md#int "(in Python v3.15)"), [`float()`](../../python/builtins/functions.md#float "(in Python v3.15)"), [`complex()`](../../python/builtins/functions.md#complex "(in Python v3.15)") 연산입니다. 요소가 하나인 배열에서만 동작하며 적절한 스칼라를 반환합니다.

|  |  |
| --- | --- |
| [`ndarray.__int__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__int__.html#numpy.ndarray.__int__ "(numpyref에서)")(self) |  |
| [`ndarray.__float__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__float__.html#numpy.ndarray.__float__ "(numpyref에서)")(self) |  |
| [`ndarray.__complex__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__complex__.html#numpy.ndarray.__complex__ "(numpyref에서)")(self) |  |

문자열 표현:

|  |  |
| --- | --- |
| [`ndarray.__str__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__str__.html#numpy.ndarray.__str__ "(numpyref에서)")(/) | str(self)를 반환합니다. |
| [`ndarray.__repr__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__repr__.html#numpy.ndarray.__repr__ "(numpyref에서)")(/) | repr(self)를 반환합니다. |

타입 지정을 위한 유틸리티 메서드:

|  |  |
| --- | --- |
| [`ndarray.__class_getitem__`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.__class_getitem__.html#numpy.ndarray.__class_getitem__ "(numpyref에서)")($cls, item, /) | ndarray[shape, dtype] |

## 구조적 패턴 매칭

배열은 [**구조적 패턴 매칭**](https://peps.python.org/pep-0634/)을 지원합니다. 배열은 시퀀스로 매칭되므로 `match`/`case` 문에서 첫 번째 차원을 따라 배열을 언패킹할 수 있습니다:

```python
>>> arr = np.array([[1, 2], [3, 4]])
>>> match arr:
...     case [row1, row2]:
...         print(f"row1={row1}, row2={row2}")
row1=[1 2], row2=[3 4]
```

중첩된 패턴도 동작하며, 안쪽 차원과 매칭됩니다:

```python
>>> match arr:
...     case [[a, b], [c, d]]:
...         print(f"a={a}, b={b}, c={c}, d={d}")
a=1, b=2, c=3, d=4
```

모든 ndarray 서브클래스는 이 동작을 상속합니다.
