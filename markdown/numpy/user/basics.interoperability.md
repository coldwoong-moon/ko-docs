<!-- 원문: https://numpy.org/doc/stable/user/basics.interoperability.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy와의 상호 운용성

NumPy의 ndarray 객체는 배열 구조의 데이터에 대한 연산을 위한 고수준 API와, [스트라이드 방식의 RAM 내 저장소](https://numpy.org/doc/2.5/reference/arrays.html#arrays "(numpyref에서)")를 기반으로 한 그 API의 구체적인 구현을 모두 제공합니다. 이 API는 강력하고 상당히 일반적이지만, 그 구체적인 구현에는 한계가 있습니다. 데이터세트가 커지고 NumPy가 다양한 새로운 환경과 아키텍처에서 사용되면서 스트라이드 방식의 RAM 내 저장 전략이 적절하지 않은 경우가 생겼고, 이 때문에 여러 라이브러리가 각자의 용도에 맞게 이 API를 다시 구현하게 되었습니다. 여기에는 GPU 배열([CuPy](https://cupy.dev/)), 희소 배열(`scipy.sparse`, [PyData/Sparse](https://sparse.pydata.org/)), 병렬 배열([Dask](https://docs.dask.org/) 배열)뿐 아니라 [TensorFlow](https://www.tensorflow.org/)와 [PyTorch](https://pytorch.org/) 같은 딥러닝 프레임워크의 다양한 NumPy 유사 구현이 포함됩니다. 마찬가지로 레이블과 인덱스가 있는 배열([XArray](https://xarray.dev/)), 자동 미분([JAX](https://jax.readthedocs.io/)), 마스크드 배열([`numpy.ma`](https://numpy.org/doc/2.5/reference/maskedarray.generic.html#module-numpy.ma "(numpyref에서)")), 물리 단위([astropy.units](https://docs.astropy.org/en/stable/units/), [pint](https://pint.readthedocs.io/), [unyt](https://unyt.readthedocs.io/)) 등을 위해 NumPy API 위에 구축되어 추가 기능을 더하는 프로젝트도 많이 있습니다.

그럼에도 사용자는 여전히 익숙한 NumPy API로 이러한 배열을 다루고, 최소한의(이상적으로는 전혀 없는) 이식 부담으로 기존 코드를 재사용하고 싶어 합니다. 이 목표를 염두에 두고, NumPy와 일치하는 고수준 API를 갖춘 다차원 배열 구현을 위해 다양한 프로토콜이 정의되어 있습니다.

크게 보면 NumPy와의 상호 운용에 사용되는 기능은 세 그룹으로 나뉩니다.

1. 외부 객체를 ndarray로 바꾸는 방법
2. NumPy 함수의 실행을 다른 배열 라이브러리로 넘기는 방법
3. NumPy 함수를 사용하고 외부 객체의 인스턴스를 반환하는 방법

아래에서 이 기능들을 설명합니다.

## 1. NumPy에서 임의의 객체 사용하기

NumPy API의 첫 번째 상호 운용성 기능 집합은 가능한 한 외부 객체를 NumPy 배열로 취급할 수 있게 해 줍니다. NumPy 함수는 외부 객체를 만나면 다음을 (순서대로) 시도합니다.

1. [Python C-API 문서](https://docs.python.org/3.15/c-api/buffer.html "(in Python v3.15)")에 설명된 버퍼 프로토콜.
2. [이 페이지](https://numpy.org/doc/2.5/reference/arrays.interface.html#arrays-interface "(numpyref에서)")에 설명된 `__array_interface__` 프로토콜. Python 버퍼 프로토콜의 전신으로, 다른 C 확장에서 NumPy 배열의 내용에 접근하는 방법을 정의합니다.
3. 임의의 객체에 스스로를 배열로 변환하도록 요청하는 `__array__()` 메서드.

버퍼 프로토콜과 `__array_interface__` 프로토콜 모두, 객체가 자신의 메모리 레이아웃을 기술하고 나머지는 모두 NumPy가 처리합니다(가능하면 복사 없이). 그것이 불가능하면 객체 자체가 `__array__()`에서 `ndarray`를 반환할 책임을 집니다.

[DLPack](https://numpy.org/doc/2.5/user/dlpack:index.html)은 언어와 장치에 구애받지 않는 방식으로 외부 객체를 NumPy 배열로 변환하는 또 다른 프로토콜입니다. NumPy는 DLPack을 사용해 객체를 ndarray로 암묵적으로 변환하지 않습니다. 대신 `__dlpack__` 메서드를 구현한 모든 객체를 받아 NumPy ndarray(일반적으로 입력 객체의 데이터 버퍼에 대한 뷰)를 출력하는 [`numpy.from_dlpack`](https://numpy.org/doc/2.5/reference/generated/numpy.from_dlpack.html#numpy.from_dlpack "(numpyref에서)") 함수를 제공합니다. `__dlpack__` 프로토콜은 dlpack:python-spec 페이지에 자세히 설명되어 있습니다.

### `dtype` 상호 운용성

배열 객체의 `__array__()`와 비슷하게, `__numpy_dtype__`을 정의하면 사용자 정의 dtype 객체를 NumPy와 상호 운용할 수 있습니다. `__numpy_dtype__`은 NumPy dtype 인스턴스를 반환해야 합니다(`np.float64`는 dtype 인스턴스가 아니며 `np.dtype(np.float64)`가 dtype 인스턴스라는 점에 유의하세요).

버전 2.4에 추가: NumPy 2.4 이전에는 `.dtype` 어트리뷰트가 비슷하게 취급되었습니다. NumPy 2.4부터는 둘 다 허용되며, `__numpy_dtype__`을 구현하면 `.dtype`은 확인하지 않습니다.

### 배열 인터페이스 프로토콜

[배열 인터페이스 프로토콜](https://numpy.org/doc/2.5/reference/arrays.interface.html#arrays-interface "(numpyref에서)")은 배열 유사 객체가 서로의 데이터 버퍼를 재사용하는 방법을 정의합니다. 이 프로토콜의 구현은 다음 어트리뷰트나 메서드의 존재에 의존합니다.

- `__array_interface__`: 배열 유사 객체의 형상, 요소 타입, 그리고 선택적으로 데이터 버퍼 주소와 스트라이드를 담은 Python 딕셔너리
- `__array__()`: 배열 유사 객체의 NumPy ndarray 사본이나 뷰를 반환하는 메서드

`__array_interface__` 어트리뷰트는 직접 살펴볼 수 있습니다.

```python
>>> import numpy as np
>>> x = np.array([1, 2, 5.0, 8])
>>> x.__array_interface__
{'data': (94708397920832, False), 'strides': None, 'descr': [('', '<f8')], 'typestr': '<f8', 'shape': (4,), 'version': 3}
```

`__array_interface__` 어트리뷰트는 객체 데이터를 제자리에서 조작하는 데에도 사용할 수 있습니다.

```python
>>> class wrapper():
...     pass
...
>>> arr = np.array([1, 2, 3, 4])
>>> buf = arr.__array_interface__
>>> buf
{'data': (140497590272032, False), 'strides': None, 'descr': [('', '<i8')], 'typestr': '<i8', 'shape': (4,), 'version': 3}
>>> buf['shape'] = (2, 2)
>>> w = wrapper()
>>> w.__array_interface__ = buf
>>> new_arr = np.array(w, copy=False)
>>> new_arr
array([[1, 2],
       [3, 4]])
```

`arr`과 `new_arr`이 같은 데이터 버퍼를 공유하는지 확인할 수 있습니다.

```python
>>> new_arr[0, 0] = 1000
>>> new_arr
array([[1000,    2],
       [   3,    4]])
>>> arr
array([1000, 2, 3, 4])
```

### `__array__()` 메서드

[__array__()](https://numpy.org/doc/stable/user/reference/arrays.classes.html.html#numpy.class.__array__) 메서드는 이를 구현한 모든 NumPy 유사 객체(배열, 배열 인터페이스를 노출하는 모든 객체, `__array__()` 메서드가 배열을 반환하는 객체, 또는 모든 중첩 시퀀스)를 NumPy 배열로 사용할 수 있도록 보장합니다. 가능하면 이는 `__array__()`를 사용해 배열 유사 객체에 대한 NumPy ndarray 뷰를 만드는 것을 의미합니다. 그렇지 않으면 데이터를 새 ndarray 객체로 복사합니다. 배열을 ndarray로 강제 변환하면 원래 객체와 그 객체가 가졌을 수 있는 모든 어트리뷰트와 동작이 사라지므로 성능 문제가 생기거나 복사가 필요해지고 메타데이터가 손실될 수 있어, 이는 최적이 아닙니다.

메서드의 시그니처는 `__array__(self, dtype=None, copy=None)`이어야 합니다. 전달된 `dtype`이 `None`이 아니고 객체의 데이터 타입과 다르면 지정된 타입으로 캐스팅이 일어나야 합니다. `copy`가 `None`이면 `dtype` 인수 때문에 필요한 경우에만 사본을 만들어야 합니다. `copy=True`이면 항상 사본을 만들어야 하고, `copy=False`이면 사본이 필요한 경우 예외를 발생시켜야 합니다.

클래스가 예전 시그니처 `__array__(self)`를 구현하면, `np.array(a)`에 대해 `dtype`과 `copy` 인수가 없다는 경고가 발생합니다.

### DLPack 프로토콜

[DLPack](https://numpy.org/doc/2.5/user/dlpack:index.html) 프로토콜은 스트라이드 방식의 n차원 배열 객체의 메모리 레이아웃을 정의합니다. 이 프로토콜은 데이터 교환을 위해 다음 구문을 제공합니다.

1. `__dlpack__` 메서드가 있는 (배열) 객체를 받아 그 메서드를 사용해 `x`의 데이터를 담은 새 배열을 생성하는 [`numpy.from_dlpack`](https://numpy.org/doc/2.5/reference/generated/numpy.from_dlpack.html#numpy.from_dlpack "(numpyref에서)") 함수.
2. 배열 객체의 `__dlpack__(self, stream=None)`과 `__dlpack_device__` 메서드. 이들은 `from_dlpack` 안에서 호출되어 배열이 어떤 장치에 있는지 조회하고(예를 들어 GPU가 여러 개인 경우 올바른 스트림을 전달하는 데 필요할 수 있음) 데이터에 접근합니다.

버퍼 프로토콜과 달리 DLPack은 CPU가 아닌 장치(예: Vulkan 또는 GPU)에 있는 데이터를 담은 배열도 교환할 수 있게 해 줍니다. NumPy는 CPU만 지원하므로 데이터가 CPU에 있는 객체만 변환할 수 있습니다. 그러나 [PyTorch](https://pytorch.org/)와 [CuPy](https://cupy.dev/) 같은 다른 라이브러리는 이 프로토콜을 사용해 GPU에 있는 데이터를 교환할 수 있습니다.

## 2. 변환하지 않고 외부 객체에 연산하기

NumPy API가 정의하는 두 번째 방법들은 NumPy 함수의 실행을 다른 배열 라이브러리로 넘길 수 있게 해 줍니다.

다음 함수를 생각해 보세요.

```python
>>> import numpy as np
>>> def f(x):
...     return np.mean(np.exp(x))
```

[`np.exp`](https://numpy.org/doc/2.5/reference/generated/numpy.exp.html#numpy.exp "(numpyref에서)")는 [ufunc](basics.ufuncs.md#ufuncs-basics)이므로 ndarray에 요소별로 동작한다는 점에 유의하세요. 반면 [`np.mean`](https://numpy.org/doc/2.5/reference/generated/numpy.mean.html#numpy.mean "(numpyref에서)")은 배열의 축 하나를 따라 동작합니다.

`f`를 NumPy ndarray 객체에 직접 적용할 수 있습니다.

```python
>>> x = np.array([1, 2, 3, 4])
>>> f(x)
21.1977562209304
```

이 함수가 모든 NumPy 유사 배열 객체에서도 똑같이 잘 동작하기를 원합니다.

NumPy는 클래스가 다음 인터페이스를 통해 사용자 정의 방식으로 계산을 처리하고 싶다는 뜻을 나타낼 수 있게 해 줍니다.

- `__array_ufunc__`: 서드파티 객체가 [ufunc](basics.ufuncs.md#ufuncs-basics)을 지원하고 재정의할 수 있게 합니다.
- `__array_function__`: 유니버설 함수를 위한 `__array_ufunc__` 프로토콜이 다루지 않는 NumPy 기능을 모두 포괄합니다.

외부 객체가 `__array_ufunc__`나 `__array_function__` 프로토콜을 구현하기만 하면, 명시적으로 변환하지 않고도 그 객체에 연산을 수행할 수 있습니다.

### `__array_ufunc__` 프로토콜

[유니버설 함수(줄여서 ufunc)](basics.ufuncs.md#ufuncs-basics)는 고정된 수의 특정 입력을 받아 고정된 수의 특정 출력을 만드는 함수를 “벡터화”한 래퍼입니다. 입력 인수가 모두 ndarray가 아니라면 ufunc(과 그 메서드)의 출력이 반드시 ndarray인 것은 아닙니다. 실제로 입력 중 하나라도 `__array_ufunc__` 메서드를 정의하면 제어가 완전히 그 함수로 넘어갑니다. 즉 ufunc이 재정의됩니다. 그 (ndarray가 아닌) 객체에 정의된 `__array_ufunc__` 메서드는 NumPy ufunc에 접근할 수 있습니다. ufunc은 잘 정의된 구조를 가지므로, 외부 `__array_ufunc__` 메서드는 `.at()`, `.reduce()` 등의 ufunc 어트리뷰트에 의존할 수 있습니다.

서브클래스는 기본 `ndarray.__array_ufunc__` 메서드를 재정의하여 자신에게 NumPy ufunc을 실행할 때 일어나는 일을 재정의할 수 있습니다. 이 메서드는 ufunc 대신 실행되며, 연산 결과를 반환하거나 요청한 연산이 구현되어 있지 않으면 `NotImplemented`를 반환해야 합니다.

### `__array_function__` 프로토콜

다운스트림 프로젝트를 지원할 만큼 NumPy API를 충분히 포괄하려면, `__array_ufunc__`를 넘어 여러 프로젝트에 걸쳐 안전하고 일관된 방식으로 NumPy 함수의 인수가 제어권을 가져와 실행을 다른 함수(예를 들어 GPU 구현이나 병렬 구현)로 돌릴 수 있게 하는 프로토콜을 구현해야 합니다.

`__array_function__`의 의미 체계는 `__array_ufunc__`와 매우 비슷하지만, 연산이 ufunc 인스턴스와 메서드가 아니라 임의의 콜러블 객체로 지정된다는 점이 다릅니다. 자세한 내용은 [NEP18](https://numpy.org/neps/nep-0018-array-function-protocol.html)을 참고하세요.

## 3. 외부 객체 반환하기

세 번째 유형의 기능 집합은 NumPy 함수 구현을 사용한 다음 반환값을 다시 외부 객체의 인스턴스로 변환하기 위한 것입니다. `__array_finalize__`와 `__array_wrap__` 메서드는 NumPy 함수의 반환 타입을 필요에 따라 지정할 수 있도록 내부에서 동작합니다.

`__array_finalize__` 메서드는 새 인스턴스가 만들어지는 다양한 방식을 서브클래스가 처리할 수 있도록 NumPy가 제공하는 메커니즘입니다. 이 메서드는 시스템이 ndarray의 서브클래스(하위 타입)인 객체로부터 내부적으로 새 배열을 할당할 때마다 호출됩니다. 생성 후에 어트리뷰트를 변경하거나 “부모”로부터 메타 정보를 갱신하는 데 사용할 수 있습니다.

`__array_wrap__` 메서드는 (사용자 정의 함수 같은) 모든 객체가 자신의 반환값 타입을 설정하고 어트리뷰트와 메타데이터를 갱신할 수 있게 한다는 의미에서 “동작을 마무리합니다(wraps up the action)”. 이는 `__array__` 메서드의 반대로 볼 수 있습니다. `__array_wrap__`을 구현하는 모든 객체의 마지막에, 이 메서드는 *배열 우선순위*가 가장 높은 입력 객체에 대해, 또는 출력 객체가 지정된 경우 그 출력 객체에 대해 호출됩니다. `__array_priority__` 어트리뷰트는 반환되는 객체의 Python 타입에 둘 이상의 가능성이 있는 상황에서 어떤 타입의 객체를 반환할지 결정하는 데 사용됩니다. 예를 들어 서브클래스는 이 메서드를 사용해, 배열을 사용자에게 반환하기 전에 출력 배열을 서브클래스의 인스턴스로 변환하고 메타데이터를 갱신할 수 있습니다.

이 메서드들에 대한 자세한 내용은 [ndarray 서브클래싱](basics.subclassing.md#basics-subclassing)과 [ndarray 하위 타입의 고유 기능](c-info.beyond-basics.md#specific-array-subtyping)을 참고하세요.

## 상호 운용성 예제

### 예제: Pandas `Series` 객체

다음을 생각해 보세요.

```python
>>> import pandas as pd
>>> ser = pd.Series([1, 2, 3, 4])
>>> type(ser)
pandas.core.series.Series
```

이제 `ser`은 ndarray가 **아니지만**, [__array_ufunc__ 프로토콜을 구현하므로](https://pandas.pydata.org/docs/user_guide/dsintro.html#dataframe-interoperability-with-numpy-functions) 마치 ndarray인 것처럼 ufunc을 적용할 수 있습니다.

```python
>>> np.exp(ser)
   0     2.718282
   1     7.389056
   2    20.085537
   3    54.598150
   dtype: float64
>>> np.sin(ser)
   0    0.841471
   1    0.909297
   2    0.141120
   3   -0.756802
   dtype: float64
```

다른 ndarray와의 연산도 할 수 있습니다.

```python
>>> np.add(ser, np.array([5, 6, 7, 8]))
   0     6
   1     8
   2    10
   3    12
   dtype: int64
>>> f(ser)
21.1977562209304
>>> result = ser.__array__()
>>> type(result)
numpy.ndarray
```

### 예제: PyTorch 텐서

[PyTorch](https://pytorch.org/)는 GPU와 CPU를 사용하는 딥러닝에 최적화된 텐서 라이브러리입니다. PyTorch 배열은 흔히 *텐서*라고 부릅니다. 텐서는 GPU나 다른 하드웨어 가속기에서 실행될 수 있다는 점을 제외하면 NumPy의 ndarray와 비슷합니다. 실제로 텐서와 NumPy 배열은 같은 기반 메모리를 공유할 수 있는 경우가 많아 데이터를 복사할 필요가 없습니다.

```python
>>> import torch
>>> data = [[1, 2],[3, 4]]
>>> x_np = np.array(data)
>>> x_tensor = torch.tensor(data)
```

`x_np`와 `x_tensor`는 서로 다른 종류의 객체라는 점에 유의하세요.

```python
>>> x_np
array([[1, 2],
       [3, 4]])
>>> x_tensor
tensor([[1, 2],
        [3, 4]])
```

그러나 명시적으로 변환하지 않고도 PyTorch 텐서를 NumPy 배열로 취급할 수 있습니다.

```python
>>> np.exp(x_tensor)
tensor([[ 2.7183,  7.3891],
        [20.0855, 54.5982]], dtype=torch.float64)
```

또한 이 함수의 반환 타입이 처음의 데이터 타입과 호환된다는 점에도 유의하세요.

경고

ndarray와 텐서를 이렇게 섞어 쓰면 편리할 수 있지만 권장하지 않습니다. CPU가 아닌 텐서에서는 동작하지 않으며, 경계 사례에서 예기치 않은 동작을 합니다. 사용자는 ndarray를 텐서로 명시적으로 변환하는 편이 좋습니다.

참고

PyTorch는 `__array_function__`이나 `__array_ufunc__`를 구현하지 않습니다. 내부적으로 `Tensor.__array__()` 메서드는 텐서 데이터 버퍼에 대한 뷰로서 NumPy ndarray를 반환합니다. 자세한 내용은 [이 이슈](https://github.com/pytorch/pytorch/issues/24015)와 [__torch_function__ 구현](https://github.com/pytorch/pytorch/blob/master/torch/overrides.py)을 참고하세요.

`torch.Tensor`가 ndarray의 서브클래스가 아닌데도 여기서 `__array_wrap__`이 동작하는 것을 볼 수 있다는 점에도 유의하세요:

```python
>>> import torch
>>> t = torch.arange(4)
>>> np.abs(t)
tensor([0, 1, 2, 3])
```

PyTorch는 NumPy 함수에서 텐서를 돌려받을 수 있도록 `__array_wrap__`을 구현하며, 이를 직접 수정하여 이러한 함수가 어떤 타입의 객체를 반환할지 제어할 수 있습니다.

### 예제: CuPy 배열

CuPy는 Python에서 GPU 가속 컴퓨팅을 하기 위한 NumPy/SciPy 호환 배열 라이브러리입니다. CuPy는 [NumPy ndarray에 대응하는](https://docs.cupy.dev/en/stable/reference/ndarray.html) `cupy.ndarray`를 구현하여 NumPy 인터페이스의 일부를 구현합니다.

```python
>>> import cupy as cp
>>> x_gpu = cp.array([1, 2, 3, 4])
```

`cupy.ndarray` 객체는 `__array_ufunc__` 인터페이스를 구현합니다. 따라서 NumPy ufunc을 CuPy 배열에 적용할 수 있습니다(이때 연산은 해당 ufunc의 CuPy CUDA/ROCm 구현으로 넘어갑니다).

```python
>>> np.mean(np.exp(x_gpu))
array(21.19775622)
```

이러한 연산의 반환 타입이 여전히 처음의 타입과 일치한다는 점에 유의하세요.

```python
>>> arr = cp.random.randn(1, 2, 3, 4).astype(cp.float32)
>>> result = np.sum(arr)
>>> print(type(result))
<class 'cupy._core.core.ndarray'>
```

자세한 내용은 [CuPy 문서의 이 페이지](https://docs.cupy.dev/en/stable/reference/ufunc.html)를 참고하세요.

`cupy.ndarray`는 `__array_function__` 인터페이스도 구현하므로 다음과 같은 연산을 할 수 있습니다.

```python
>>> a = np.random.randn(100, 100)
>>> a_gpu = cp.asarray(a)
>>> qr_gpu = np.linalg.qr(a_gpu)
```

CuPy는 `cupy.ndarray` 객체에 대해 많은 NumPy 함수를 구현하지만 전부는 아닙니다. 자세한 내용은 [CuPy 문서](https://docs.cupy.dev/en/stable/user_guide/difference.html)를 참고하세요.

### 예제: Dask 배열

Dask는 Python에서 병렬 컴퓨팅을 하기 위한 유연한 라이브러리입니다. Dask Array는 큰 배열을 여러 개의 작은 배열로 잘라 내는 블록 알고리즘을 사용해 NumPy ndarray 인터페이스의 일부를 구현합니다. 이를 통해 여러 코어를 사용해 메모리보다 큰 배열을 계산할 수 있습니다.

Dask는 `__array__()`와 `__array_ufunc__`를 지원합니다.

```python
>>> import dask.array as da
>>> x = da.random.normal(1, 0.1, size=(20, 20), chunks=(10, 10))
>>> np.mean(np.exp(x))
dask.array<mean_agg-aggregate, shape=(), dtype=float64, chunksize=(), chunktype=numpy.ndarray>
>>> np.mean(np.exp(x)).compute()
5.090097550553843
```

참고

Dask는 지연 평가되며, `compute()`를 호출하여 요청하기 전까지는 계산 결과를 구하지 않습니다.

자세한 내용은 [Dask 배열 문서](https://docs.dask.org/en/stable/array.html)와 [Dask 배열과 NumPy 배열의 상호 운용 범위](https://docs.dask.org/en/stable/array.html#scope)를 참고하세요.

### 예제: DLPack

여러 Python 데이터 과학 라이브러리가 `__dlpack__` 프로토콜을 구현합니다. 그중에는 [PyTorch](https://pytorch.org/)와 [CuPy](https://cupy.dev/)가 있습니다. 이 프로토콜을 구현하는 라이브러리의 전체 목록은 [DLPack 문서의 이 페이지](https://numpy.org/doc/2.5/user/dlpack:index.html)에서 확인할 수 있습니다.

PyTorch CPU 텐서를 NumPy 배열로 변환합니다.

```python
>>> import torch
>>> x_torch = torch.arange(5)
>>> x_torch
tensor([0, 1, 2, 3, 4])
>>> x_np = np.from_dlpack(x_torch)
>>> x_np
array([0, 1, 2, 3, 4])
>>> # note that x_np is a view of x_torch
>>> x_torch[1] = 100
>>> x_torch
tensor([  0, 100,   2,   3,   4])
>>> x_np
array([  0, 100,   2,   3,   4])
```

가져온 배열은 읽기 전용이므로 쓰기나 제자리 연산은 실패합니다.

```python
>>> x_np.flags.writeable
False
>>> x_np[1] = 1
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
ValueError: assignment destination is read-only
```

가져온 배열에 제자리 연산을 하려면 사본을 만들어야 하지만, 그러면 메모리가 두 배로 듭니다. 매우 큰 배열에는 이렇게 하지 마세요.

```python
>>> x_np_copy = x_np.copy()
>>> x_np_copy.sort()  # works
```

참고

NumPy는 GPU 장치를 지원하지 않으므로 GPU 텐서를 복사 없이 NumPy 배열로 직접 변환할 수는 없습니다. 그러나 DLPack v1부터는 `device` 매개변수를 통해 장치 간 복사가 지원됩니다.

```python
>>> x_torch = torch.arange(5, device='cuda')
>>> np.from_dlpack(x_torch)  # fails: implicit device=None means same device
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
RuntimeError: Unsupported device in DLTensor.
>>> np.from_dlpack(x_torch, device='cpu')  # works: explicit copy to CPU
array([0, 1, 2, 3, 4])
```

데이터 버퍼가 있는 장치를 두 라이브러리가 모두 지원하면(예: [PyTorch](https://pytorch.org/)와 [CuPy](https://cupy.dev/)) `__dlpack__` 프로토콜을 사용할 수 있습니다.

```python
>>> x_torch = torch.arange(5, device='cuda')
>>> x_cupy = cupy.from_dlpack(x_torch)
```

마찬가지로 NumPy 배열을 PyTorch 텐서로 변환할 수 있습니다.

```python
>>> x_np = np.arange(5)
>>> x_torch = torch.from_dlpack(x_np)
```

읽기 전용 배열은 내보낼 수 없습니다.

```python
>>> x_np = np.arange(5)
>>> x_np.flags.writeable = False
>>> torch.from_dlpack(x_np)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  File ".../site-packages/torch/utils/dlpack.py", line 63, in from_dlpack
    dlpack = ext_tensor.__dlpack__()
TypeError: NumPy currently only supports dlpack for writeable arrays
```

## 더 읽을거리

- [The array interface protocol](https://numpy.org/doc/2.5/reference/arrays.interface.html#arrays-interface "(numpyref에서)")
- [사용자 정의 배열 컨테이너 작성하기](basics.dispatch.md#basics-dispatch)
- [Special attributes and methods](https://numpy.org/doc/2.5/reference/arrays.classes.html#special-attributes-and-methods "(numpyref에서)")(`__array_ufunc__`와 `__array_function__` 프로토콜에 대한 세부 사항)
- [ndarray 서브클래싱](basics.subclassing.md#basics-subclassing)(`__array_wrap__`과 `__array_finalize__` 메서드에 대한 세부 사항)
- [ndarray 하위 타입의 고유 기능](c-info.beyond-basics.md#specific-array-subtyping)(`__array_finalize__`, `__array_wrap__`, `__array_priority__`의 구현에 대한 추가 세부 사항)
- [NumPy 로드맵: 상호 운용성](https://numpy.org/doc/2.5/user/neps:roadmap.html)
- [NumPy와의 연결(Bridge)에 대한 PyTorch 문서](https://pytorch.org/tutorials/beginner/blitz/tensor_tutorial.html#bridge-to-np-label)
