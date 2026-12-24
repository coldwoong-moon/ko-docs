<!-- 원문: https://numpy.org/doc/stable/user/byteswapping.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 바이트 스와핑

## 바이트 순서와 ndarray 소개

`ndarray`는 메모리에 있는 데이터에 대한 Python 배열 인터페이스를 제공하는 객체입니다.

배열로 보려는 메모리의 바이트 순서가 Python을 실행 중인 컴퓨터의 바이트 순서와 같지 않은 경우가 자주 있습니다.

예를 들어 Intel Pentium 같은 리틀 엔디언(little-endian) CPU를 사용하는 컴퓨터에서 작업하면서, 빅 엔디언(big-endian) 컴퓨터가 기록한 파일에서 데이터를 불러왔다고 합시다. Sun(빅 엔디언) 컴퓨터가 기록한 파일에서 4바이트를 불러왔다고 가정합니다. 이 4바이트가 두 개의 16비트 정수를 나타낸다는 것을 알고 있습니다. 빅 엔디언 머신에서 2바이트 정수는 최상위 바이트(Most Significant Byte, MSB)가 먼저 저장되고 그다음에 최하위 바이트(Least Significant Byte, LSB)가 저장됩니다. 따라서 바이트는 메모리 순서대로 다음과 같습니다.

1. 정수 1의 MSB
2. 정수 1의 LSB
3. 정수 2의 MSB
4. 정수 2의 LSB

두 정수가 실제로 1과 770이었다고 합시다. 770 = 256 * 3 + 2이므로 메모리의 4바이트는 각각 0, 1, 3, 2를 담고 있을 것입니다. 파일에서 불러온 바이트의 내용은 다음과 같습니다.

```python
>>> big_end_buffer = bytearray([0,1,3,2])
>>> big_end_buffer
bytearray(b'\x00\x01\x03\x02')
```

이 정수들에 접근하기 위해 `ndarray`를 사용하려 할 수 있습니다. 그 경우 이 메모리를 둘러싼 배열을 만들고, 정수가 두 개 있으며 16비트이고 빅 엔디언이라고 numpy에 알려 줄 수 있습니다.

```python
>>> import numpy as np
>>> big_end_arr = np.ndarray(shape=(2,),dtype='>i2', buffer=big_end_buffer)
>>> big_end_arr[0]
np.int16(1)
>>> big_end_arr[1]
np.int16(770)
```

위의 배열 `dtype`이 `>i2`인 점에 유의하세요. `>`는 ‘빅 엔디언’을 의미하고(`<`는 리틀 엔디언), `i2`는 ‘부호 있는 2바이트 정수’를 의미합니다. 예를 들어 데이터가 부호 없는 4바이트 리틀 엔디언 정수 하나를 나타낸다면 dtype 문자열은 `<u4`가 됩니다.

실제로 한번 시도해 볼까요?

```python
>>> little_end_u4 = np.ndarray(shape=(1,),dtype='<u4', buffer=big_end_buffer)
>>> little_end_u4[0] == 1 * 256**1 + 3 * 256**2 + 2 * 256**3
True
```

`big_end_arr`로 돌아가면, 이 경우 기반 데이터는 빅 엔디언(데이터 엔디언)이고 이에 맞게 dtype을 설정했습니다(dtype도 빅 엔디언). 그러나 때로는 이를 뒤집어야 합니다.

경고

스칼라는 바이트 순서 정보를 포함하지 않으므로, 배열에서 스칼라를 추출하면 네이티브 바이트 순서의 정수가 반환됩니다. 따라서 다음과 같습니다.

```python
>>> big_end_arr[0].dtype.byteorder == little_end_u4[0].dtype.byteorder
True
```

NumPy는 의도적으로 바이트 순서를 항상 보존하려고 하지 않으며, 예를 들어 [`numpy.concatenate`](https://numpy.org/doc/2.5/reference/generated/numpy.concatenate.html#numpy.concatenate "(numpyref에서)")에서는 네이티브 바이트 순서로 변환합니다.

## 바이트 순서 변경하기

소개에서 짐작할 수 있듯이, 배열의 바이트 순서와 배열이 보고 있는 기반 메모리 사이의 관계에 영향을 주는 방법은 두 가지입니다.

- 기반 데이터를 다른 바이트 순서로 해석하도록 배열 dtype의 바이트 순서 정보를 변경합니다. 이것이 `arr.view(arr.dtype.newbyteorder())`의 역할입니다
- dtype의 해석은 그대로 두고 기반 데이터의 바이트 순서를 변경합니다. 이것이 `arr.byteswap()`이 하는 일입니다.

바이트 순서를 변경해야 하는 일반적인 상황은 다음과 같습니다.

1. 데이터와 dtype의 엔디언이 일치하지 않으며, 데이터와 일치하도록 dtype을 변경하려는 경우.
2. 데이터와 dtype의 엔디언이 일치하지 않으며, dtype과 일치하도록 데이터를 스왑하려는 경우
3. 데이터와 dtype의 엔디언이 일치하지만, 데이터를 스왑하고 dtype이 이를 반영하게 하려는 경우

### 데이터와 dtype의 엔디언이 일치하지 않을 때 데이터에 맞게 dtype 변경하기

일치하지 않는 것을 만들어 봅니다.

```python
>>> wrong_end_dtype_arr = np.ndarray(shape=(2,),dtype='<i2', buffer=big_end_buffer)
>>> wrong_end_dtype_arr[0]
np.int16(256)
```

이 상황에 대한 분명한 해결책은 올바른 엔디언이 되도록 dtype을 변경하는 것입니다.

```python
>>> fixed_end_dtype_arr = wrong_end_dtype_arr.view(np.dtype('<i2').newbyteorder())
>>> fixed_end_dtype_arr[0]
np.int16(1)
```

배열이 메모리에서는 바뀌지 않았다는 점에 유의하세요.

```python
>>> fixed_end_dtype_arr.tobytes() == big_end_buffer
True
```

### 데이터와 타입의 엔디언이 일치하지 않을 때 dtype에 맞게 데이터 변경하기

메모리의 데이터가 특정 순서여야 한다면 이렇게 할 수 있습니다. 예를 들어 특정 바이트 순서가 필요한 파일에 메모리를 기록하는 경우입니다.

```python
>>> fixed_end_mem_arr = wrong_end_dtype_arr.byteswap()
>>> fixed_end_mem_arr[0]
np.int16(1)
```

이제 배열이 메모리에서 *바뀌었습니다*.

```python
>>> fixed_end_mem_arr.tobytes() == big_end_buffer
False
```

### 데이터와 dtype의 엔디언이 일치할 때 데이터와 dtype 스왑하기

배열의 dtype은 올바르게 지정되어 있지만, 배열이 메모리에서 반대 바이트 순서를 가져야 하고 배열 값의 의미가 통하도록 dtype도 일치시키고 싶을 수 있습니다. 이 경우 앞의 두 연산을 모두 하면 됩니다.

```python
>>> swapped_end_arr = big_end_arr.byteswap()
>>> swapped_end_arr = swapped_end_arr.view(swapped_end_arr.dtype.newbyteorder())
>>> swapped_end_arr[0]
np.int16(1)
>>> swapped_end_arr.tobytes() == big_end_buffer
False
```

ndarray의 astype 메서드를 사용하면 데이터를 특정 dtype과 바이트 순서로 더 쉽게 캐스팅할 수 있습니다.

```python
>>> swapped_end_arr = big_end_arr.astype('<i2')
>>> swapped_end_arr[0]
np.int16(1)
>>> swapped_end_arr.tobytes() == big_end_buffer
False
```
