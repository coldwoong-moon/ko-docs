<!-- 원문: https://numpy.org/doc/stable/user/basics.types.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 데이터 타입

더 보기

[데이터 타입 객체](https://numpy.org/doc/2.5/reference/arrays.dtypes.html#arrays-dtypes "(numpyref에서)")

## 배열 타입과 타입 간 변환

NumPy는 Python보다 훨씬 다양한 수치 타입을 지원합니다. 이 절에서는 어떤 타입을 사용할 수 있는지, 배열의 데이터 타입을 어떻게 수정하는지 보여 줍니다.

NumPy 수치 타입은 [`numpy.dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)")(데이터 타입) 객체의 인스턴스이며, 각각 고유한 특성이 있습니다. `import numpy as np`로 NumPy를 임포트한 다음에는 [`numpy.bool`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.bool "(numpyref에서)"), [`numpy.float32`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.float32 "(numpyref에서)") 등 numpy 최상위 API의 스칼라 타입을 사용해 지정한 dtype으로 배열을 만들 수 있습니다.

이러한 스칼라 타입은 많은 numpy 함수나 메서드가 받는 dtype 키워드의 인수로 사용합니다. 예를 들면 다음과 같습니다:

```python
>>> z = np.arange(3, dtype=np.uint8)
>>> z
array([0, 1, 2], dtype=uint8)
```

배열 타입은 문자 코드로도 가리킬 수 있습니다. 예를 들면 다음과 같습니다:

```python
>>> np.array([1, 2, 3], dtype='f')
array([1.,  2.,  3.], dtype=float32)
>>> np.array([1, 2, 3], dtype='d')
array([1.,  2.,  3.], dtype=float64)
```

바이트 순서와 같은 매개변수를 지정하는 방법을 포함하여 데이터 타입 객체를 지정하고 구성하는 방법에 대한 자세한 내용은 [Specifying and constructing data types](https://numpy.org/doc/2.5/reference/arrays.dtypes.html#arrays-dtypes-constructing "(numpyref에서)")을 참고하세요.

배열의 타입을 알아내려면 dtype 어트리뷰트를 살펴보세요:

```python
>>> z.dtype
dtype('uint8')
```

dtype 객체에는 비트 폭과 바이트 순서 같은 타입에 대한 정보도 들어 있습니다. 데이터 타입을 간접적으로 사용해 정수인지 여부와 같은 타입의 속성을 조회할 수도 있습니다:

```python
>>> d = np.dtype(np.int64)
>>> d
dtype('int64')

>>> np.issubdtype(d, np.integer)
True

>>> np.issubdtype(d, np.floating)
False
```

배열의 타입을 변환하려면 .astype() 메서드를 사용하세요. 예를 들면 다음과 같습니다:

```python
>>> z.astype(np.float64)
array([0.,  1.,  2.])
```

위에서 dtype으로 [`numpy.float64`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.float64 "(numpyref에서)") 대신 *Python*의 float 객체를 사용할 수도 있었다는 점에 유의하세요. NumPy는 [`int`](../../python/builtins/functions.md#int "(in Python v3.15)")가 [`numpy.int_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.int_ "(numpyref에서)")를, [`bool`](../../python/builtins/functions.md#bool "(in Python v3.15)")이 [`numpy.bool`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.bool "(numpyref에서)")을, [`float`](../../python/builtins/functions.md#float "(in Python v3.15)")가 [`numpy.float64`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.float64 "(numpyref에서)")를, [`complex`](../../python/builtins/functions.md#complex "(in Python v3.15)")가 [`numpy.complex128`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.complex128 "(numpyref에서)")을 가리킨다는 것을 알고 있습니다. 다른 데이터 타입에는 대응하는 Python 타입이 없습니다.

변환할 때 오버플로가 발생할 수 있습니다. 예를 들어 [`numpy.int64`](https://numpy.org/doc/2.5/reference/generated/numpy.int64.html#numpy.int64 "(numpyref에서)") 값 300을 [`numpy.int8`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.int8 "(numpyref에서)")로 변환하는 경우입니다. NumPy는 C 캐스팅 규칙을 따르므로 이 값은 오버플로되어 44 `(300 - 256)`가 됩니다. 이러한 오버플로를 피하고 싶다면 `casting` 인수에 `same_value`를 사용하여 오버플로 동작이 실패하도록 지정할 수 있습니다([오버플로 오류](#overflow-errors)도 참고하세요):

```python
>>> z.astype(np.float64, casting="same_value")
array([0.,  1.,  2.])
```

### 수치 데이터 타입

불리언(`bool`), 정수(`int`), 부호 없는 정수(`uint`), 부동소수점(`float`), `complex`를 나타내는 5가지 기본 수치 타입이 있습니다. 기본 수치 타입 이름에 숫자로 된 비트 크기를 결합하면 구체적인 타입이 정의됩니다. 비트 크기는 메모리에서 하나의 값을 나타내는 데 필요한 비트 수입니다. 예를 들어 [`numpy.float64`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.float64 "(numpyref에서)")는 64비트 부동소수점 데이터 타입입니다. [`numpy.int_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.int_ "(numpyref에서)")와 [`numpy.intp`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.intp "(numpyref에서)") 같은 일부 타입은 플랫폼(예: 32비트 CPU 아키텍처와 64비트 CPU 아키텍처)에 따라 비트 크기가 다릅니다. 원시 메모리의 주소를 직접 다루는 저수준 코드(C나 Fortran 등)와 인터페이스할 때는 이를 고려해야 합니다.

### 문자열과 바이트의 데이터 타입

NumPy는 수치 타입 외에도 [`numpy.str_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.str_ "(numpyref에서)") dtype(`U` 문자 코드)을 통한 유니코드 문자열, [`numpy.bytes_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.bytes_ "(numpyref에서)")(`S` 문자 코드)를 통한 널로 끝나는 바이트 시퀀스, [`numpy.void`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.void "(numpyref에서)")(`V` 문자 코드)를 통한 임의의 바이트 시퀀스의 저장을 지원합니다.

위의 모든 타입은 *고정 폭* 데이터 타입입니다. 바이트 또는 유니코드 포인트 단위의 폭을 매개변수로 가지며, 배열의 각 데이터 요소는 그 안에 들어가야 합니다. 따라서 이 dtype을 사용해 바이트 시퀀스나 문자열의 배열을 저장하려면 가장 긴 텍스트나 바이트 시퀀스의 크기를 미리 알거나 계산해야 합니다.

예를 들어 `"hello"`와 `"world!"`라는 단어를 저장하는 배열을 만들 수 있습니다:

```python
>>> np.array(["hello", "world!"])
array(['hello', 'world!'], dtype='<U6')
```

여기서 데이터 타입은 최대 6개 코드 포인트 길이의 유니코드 문자열로 감지되며, 이는 두 항목을 잘라 내지 않고 저장하기에 충분합니다. 더 짧거나 긴 데이터 타입을 지정하면 문자열은 지정한 폭에 맞도록 잘리거나 0으로 채워집니다:

```python
>>> np.array(["hello", "world!"], dtype="U5")
array(['hello', 'world'], dtype='<U5')
>>> np.array(["hello", "world!"], dtype="U7")
array(['hello', 'world!'], dtype='<U7')
```

bytes 데이터 타입을 사용하고 NumPy에 배열 버퍼의 바이트를 출력하도록 요청하면 0으로 채워진 것을 좀 더 분명하게 볼 수 있습니다:

```python
>>> np.array(["hello", "world"], dtype="S7").tobytes()
b'hello\x00\x00world\x00\x00'
```

각 항목은 두 개의 추가 널 바이트로 채워져 있습니다. 그러나 NumPy는 의도적으로 저장한 뒤쪽 널과 채우기용 널을 구별할 수 없다는 점에 유의하세요:

```python
>>> x = [b"hello\0\0", b"world"]
>>> a = np.array(x, dtype="S7")
>>> print(a[0])
b"hello"
>>> a[0] == x[0]
False
```

뒤쪽의 널 바이트를 저장하고 그대로 다시 읽어야 한다면 비구조화 void 데이터 타입을 사용해야 합니다:

```python
>>> a = np.array(x, dtype="V7")
>>> a
array([b'\x68\x65\x6C\x6C\x6F\x00\x00', b'\x77\x6F\x72\x6C\x64\x00\x00'],
      dtype='|V7')
>>> a[0] == np.void(x[0])
True
```

위에 나열하지 않은 고급 타입은 [구조화된 배열](basics.rec.md#structured-arrays) 절에서 살펴봅니다.

## NumPy 데이터 타입과 C 데이터 타입의 관계

NumPy는 비트 크기가 명시된 타입 이름과 C 타입의 이름을 기반으로 한 이름을 모두 제공합니다. C 타입의 정의는 플랫폼에 따라 다르므로, NumPy를 사용하는 프로그램에서 플랫폼에 따라 달라지는 동작을 피하려면 비트 크기가 명시된 이름을 사용하는 것이 좋습니다.

플랫폼에 따라 달라지는 C 타입을 가리키는 것이 더 자연스러운 C 코드와 쉽게 통합할 수 있도록, NumPy는 해당 플랫폼의 C 타입에 대응하는 타입 별칭도 제공합니다. 일부 dtype에는 [`numpy.bool_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.bool_ "(numpyref에서)")처럼 Python 내장 타입 이름과의 혼동을 피하기 위해 끝에 밑줄이 붙어 있습니다.

| 정식 Python API 이름 | Python API “C 스타일” 이름 | 실제 C 타입 | 설명 |
| --- | --- | --- | --- |
| [`numpy.bool`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.bool "(numpyref에서)") 또는 [`numpy.bool_`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.bool_ "(numpyref에서)") | N/A | `bool`(`stdbool.h`에 정의됨) | 바이트로 저장되는 불리언(True 또는 False). |
| [`numpy.int8`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.int8 "(numpyref에서)") | [`numpy.byte`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.byte "(numpyref에서)") | `signed char` | 플랫폼에서 정의한 8비트 정수 타입. |
| [`numpy.uint8`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.uint8 "(numpyref에서)") | [`numpy.ubyte`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.ubyte "(numpyref에서)") | `unsigned char` | 플랫폼에서 정의한 부호 없는 8비트 정수 타입. |
| [`numpy.int16`](https://numpy.org/doc/2.5/reference/generated/numpy.int16.html#numpy.int16 "(numpyref에서)") | [`numpy.short`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.short "(numpyref에서)") | `short` | 플랫폼에서 정의한 16비트 정수 타입. |
| [`numpy.uint16`](https://numpy.org/doc/2.5/reference/generated/numpy.uint16.html#numpy.uint16 "(numpyref에서)") | [`numpy.ushort`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.ushort "(numpyref에서)") | `unsigned short` | 플랫폼에서 정의한 부호 없는 16비트 정수 타입. |
| [`numpy.int32`](https://numpy.org/doc/2.5/reference/generated/numpy.int32.html#numpy.int32 "(numpyref에서)") | [`numpy.intc`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.intc "(numpyref에서)") | `int` | 플랫폼에서 정의한 32비트 정수 타입. |
| [`numpy.uint32`](https://numpy.org/doc/2.5/reference/generated/numpy.uint32.html#numpy.uint32 "(numpyref에서)") | [`numpy.uintc`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.uintc "(numpyref에서)") | `unsigned int` | 플랫폼에서 정의한 부호 없는 32비트 정수 타입. |
| [`numpy.intp`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.intp "(numpyref에서)") | N/A | `ssize_t`/`Py_ssize_t` | 플랫폼에서 정의한 `size_t` 크기의 정수. 크기 등에 사용됩니다. |
| [`numpy.uintp`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.uintp "(numpyref에서)") | N/A | `size_t` | 최대 할당 크기를 저장할 수 있는, 플랫폼에서 정의한 정수 타입. |
| N/A | `'p'` | `intptr_t` | 포인터를 담을 수 있음이 보장됩니다. 문자 코드 전용(Python과 C). |
| N/A | `'P'` | `uintptr_t` | 부호 없이 포인터를 담을 수 있음이 보장됩니다. 문자 코드 전용(Python과 C). |
| [`numpy.int32`](https://numpy.org/doc/2.5/reference/generated/numpy.int32.html#numpy.int32 "(numpyref에서)") 또는 [`numpy.int64`](https://numpy.org/doc/2.5/reference/generated/numpy.int64.html#numpy.int64 "(numpyref에서)") | [`numpy.long`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.long "(numpyref에서)") | `long` | 플랫폼에서 정의한 최소 32비트의 정수 타입. |
| [`numpy.uint32`](https://numpy.org/doc/2.5/reference/generated/numpy.uint32.html#numpy.uint32 "(numpyref에서)") 또는 [`numpy.uint64`](https://numpy.org/doc/2.5/reference/generated/numpy.uint64.html#numpy.uint64 "(numpyref에서)") | [`numpy.ulong`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.ulong "(numpyref에서)") | `unsigned long` | 플랫폼에서 정의한 최소 32비트의 부호 없는 정수 타입. |
| N/A | [`numpy.longlong`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.longlong "(numpyref에서)") | `long long` | 플랫폼에서 정의한 최소 64비트의 정수 타입. |
| N/A | [`numpy.ulonglong`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.ulonglong "(numpyref에서)") | `unsigned long long` | 플랫폼에서 정의한 최소 64비트의 부호 없는 정수 타입. |
| [`numpy.float16`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.float16 "(numpyref에서)") | [`numpy.half`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.half "(numpyref에서)") | N/A | 반정밀도 float: 부호 비트, 지수 5비트, 가수 10비트. |
| [`numpy.float32`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.float32 "(numpyref에서)") | [`numpy.single`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.single "(numpyref에서)") | `float` | 플랫폼에서 정의한 단정밀도 float: 보통 부호 비트, 지수 8비트, 가수 23비트. |
| [`numpy.float64`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.float64 "(numpyref에서)") | [`numpy.double`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.double "(numpyref에서)") | `double` | 플랫폼에서 정의한 배정밀도 float: 보통 부호 비트, 지수 11비트, 가수 52비트. |
| `numpy.float96` 또는 [`numpy.float128`](https://numpy.org/doc/2.5/reference/generated/numpy.float128.html#numpy.float128 "(numpyref에서)") | [`numpy.longdouble`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.longdouble "(numpyref에서)") | `long double` | 플랫폼에서 정의한 확장 정밀도 float. |
| [`numpy.complex64`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.complex64 "(numpyref에서)") | [`numpy.csingle`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.csingle "(numpyref에서)") | `float complex` | 두 개의 단정밀도 float(실수부와 허수부)로 표현되는 복소수. |
| [`numpy.complex128`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.complex128 "(numpyref에서)") | [`numpy.cdouble`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.cdouble "(numpyref에서)") | `double complex` | 두 개의 배정밀도 float(실수부와 허수부)로 표현되는 복소수. |
| `numpy.complex192` 또는 [`numpy.complex256`](https://numpy.org/doc/2.5/reference/generated/numpy.complex256.html#numpy.complex256 "(numpyref에서)") | [`numpy.clongdouble`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.clongdouble "(numpyref에서)") | `long double complex` | 두 개의 확장 정밀도 float(실수부와 허수부)로 표현되는 복소수. |

이들 중 다수는 플랫폼에 따라 정의가 달라지므로, 고정 크기 별칭의 집합이 제공됩니다([Sized aliases](https://numpy.org/doc/2.5/reference/arrays.scalars.html#sized-aliases "(numpyref에서)") 참고).

## 배열 스칼라

NumPy는 일반적으로 배열의 요소를 배열 스칼라(dtype이 연결된 스칼라)로 반환합니다. 배열 스칼라는 Python 스칼라와 다르지만 대부분의 경우 서로 바꿔 사용할 수 있습니다(주요 예외는 v2.x보다 오래된 Python 버전으로, 정수 배열 스칼라를 리스트와 튜플의 인덱스로 사용할 수 없습니다). 코드가 스칼라의 매우 구체적인 어트리뷰트를 요구하거나 값이 Python 스칼라인지를 구체적으로 확인하는 경우와 같은 예외도 있습니다. 일반적으로 이러한 문제는 대응하는 Python 타입 함수(예: [`int`](../../python/builtins/functions.md#int "(in Python v3.15)"), [`float`](../../python/builtins/functions.md#float "(in Python v3.15)"), [`complex`](../../python/builtins/functions.md#complex "(in Python v3.15)"), [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)"))를 사용해 배열 스칼라를 Python 스칼라로 명시적으로 변환하면 쉽게 해결됩니다.

배열 스칼라를 사용하는 주된 장점은 배열의 타입을 보존한다는 것입니다(Python에는 `int16`처럼 일치하는 스칼라 타입이 없을 수 있습니다). 따라서 배열 스칼라를 사용하면 값이 배열 안에 있는지 여부와 관계없이 배열과 스칼라의 동작이 동일하도록 보장됩니다. NumPy 스칼라에는 배열과 같은 메서드도 많이 있습니다.

## 오버플로 오류

NumPy 수치 타입은 크기가 고정되어 있으므로, 값이 데이터 타입에서 사용할 수 있는 것보다 많은 메모리를 필요로 하면 오버플로 오류가 발생할 수 있습니다. 예를 들어 [`numpy.power`](https://numpy.org/doc/2.5/reference/generated/numpy.power.html#numpy.power "(numpyref에서)")는 64비트 정수에서는 `100 ** 9`를 올바르게 계산하지만, 32비트 정수에서는 -1486618624(잘못된 값)를 반환합니다.

```python
>>> np.power(100, 9, dtype=np.int64)
1000000000000000000
>>> np.power(100, 9, dtype=np.int32)
np.int32(-1486618624)
```

정수 오버플로에 대한 NumPy와 Python 정수 타입의 동작은 크게 다르며, NumPy 정수가 Python의 [`int`](../../python/builtins/functions.md#int "(in Python v3.15)")와 비슷하게 동작할 것으로 기대하는 사용자를 혼란스럽게 할 수 있습니다. NumPy와 달리 Python의 [`int`](../../python/builtins/functions.md#int "(in Python v3.15)")는 크기가 유연합니다. 즉 Python 정수는 어떤 정수든 수용하도록 확장될 수 있으며 오버플로되지 않습니다.

NumPy는 NumPy 정수와 부동소수점 값의 최솟값이나 최댓값을 확인할 수 있도록 각각 [`numpy.iinfo`](https://numpy.org/doc/2.5/reference/generated/numpy.iinfo.html#numpy.iinfo "(numpyref에서)")와 [`numpy.finfo`](https://numpy.org/doc/2.5/reference/generated/numpy.finfo.html#numpy.finfo "(numpyref에서)")를 제공합니다

```python
>>> np.iinfo(int) # Bounds of the default integer on this system.
iinfo(min=-9223372036854775808, max=9223372036854775807, dtype=int64)
>>> np.iinfo(np.int32) # Bounds of a 32-bit integer
iinfo(min=-2147483648, max=2147483647, dtype=int32)
>>> np.iinfo(np.int64) # Bounds of a 64-bit integer
iinfo(min=-9223372036854775808, max=9223372036854775807, dtype=int64)
```

64비트 정수로도 여전히 너무 작다면 결과를 부동소수점 숫자로 캐스팅할 수 있습니다. 부동소수점 숫자는 더 넓지만 정확하지 않은 범위의 값을 제공합니다.

```python
>>> np.power(100, 100, dtype=np.int64) # Incorrect even with 64-bit int
0
>>> np.power(100, 100, dtype=np.float64)
1e+200
```

## 부동소수점 정밀도

NumPy의 많은 함수, 특히 [`numpy.linalg`](https://numpy.org/doc/2.5/reference/routines.linalg.html#module-numpy.linalg "(numpyref에서)")에 있는 함수는 부동소수점 산술을 포함하며, 이는 컴퓨터가 십진수를 표현하는 방식 때문에 작은 오차를 일으킬 수 있습니다. 예를 들어 부동소수점 숫자가 포함된 기본 산술 연산을 수행하는 경우를 보겠습니다.

```python
>>> 0.3 - 0.2 - 0.1  # This does not equal 0 due to floating-point precision
-2.7755575615628914e-17
```

이런 경우를 다루려면 정확히 같은지를 확인하는 대신 *np.isclose* 같은 함수로 값을 비교하는 것이 좋습니다.

```python
>>> np.isclose(0.3 - 0.2 - 0.1, 0, rtol=1e-05)  # Check for closeness to 0
True
```

이 예제에서 *np.isclose*는 상대 허용 오차를 적용하여 부동소수점 계산에서 발생하는 작은 오차를 고려하며, 작은 임계값 안에 있는 결과는 가까운 것으로 간주되도록 합니다.

계산의 정밀도에 대한 정보는 [부동소수점 산술](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html)을 참고하세요.

## 확장 정밀도

Python의 부동소수점 숫자는 보통 64비트 부동소수점 숫자로, [`numpy.float64`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.float64 "(numpyref에서)")와 거의 동등합니다. 특수한 상황에서는 더 높은 정밀도의 부동소수점 숫자를 사용하는 것이 유용할 수 있습니다. numpy에서 이것이 가능한지는 하드웨어와 개발 환경에 따라 다릅니다. 구체적으로 x86 기기는 80비트 정밀도의 하드웨어 부동소수점을 제공하고 대부분의 C 컴파일러는 이를 `long double` 타입으로 제공하지만, (Windows 빌드의 표준인) MSVC는 `long double`을 `double`(64비트)과 동일하게 만듭니다. NumPy는 컴파일러의 `long double`을 [`numpy.longdouble`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.longdouble "(numpyref에서)")로(복소수의 경우 `np.clongdouble`로) 제공합니다. 사용 중인 numpy가 무엇을 제공하는지는 `np.finfo(np.longdouble)`로 알아볼 수 있습니다.

NumPy는 C의 `long double`보다 정밀도가 높은 dtype을 제공하지 않습니다. 특히 128비트 IEEE 4배정밀도 데이터 타입(FORTRAN의 `REAL*16`)은 사용할 수 없습니다.

효율적인 메모리 정렬을 위해 [`numpy.longdouble`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.longdouble "(numpyref에서)")은 보통 0 비트로 채워 96비트 또는 128비트로 저장됩니다. 어느 쪽이 더 효율적인지는 하드웨어와 개발 환경에 따라 다릅니다. 보통 32비트 시스템에서는 96비트로, 64비트 시스템에서는 128비트로 채워집니다. `np.longdouble`은 시스템 기본값에 맞게 채워지며, `np.float96`과 `np.float128`은 특정한 채우기를 원하는 사용자를 위해 제공됩니다. 이름과 달리 `np.float96`과 `np.float128`은 `np.longdouble`만큼의 정밀도, 즉 대부분의 x86 기기에서는 80비트, 표준 Windows 빌드에서는 64비트만 제공합니다.

[`numpy.longdouble`](https://numpy.org/doc/2.5/reference/arrays.scalars.html#numpy.longdouble "(numpyref에서)")이 python [`float`](../../python/builtins/functions.md#float "(in Python v3.15)")보다 높은 정밀도를 제공하더라도, python은 값이 `float`를 거치도록 강제하는 경우가 많으므로 그 추가 정밀도를 잃기 쉽다는 점에 주의하세요. 예를 들어 `%` 포매팅 연산자는 인수를 표준 python 타입으로 변환하도록 요구하므로, 소수 자릿수를 많이 요청하더라도 확장 정밀도를 보존하는 것이 불가능합니다. `1 + np.finfo(np.longdouble).eps` 값으로 코드를 테스트해 보는 것이 유용할 수 있습니다.
