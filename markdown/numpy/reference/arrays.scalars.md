<!-- 원문: https://numpy.org/doc/stable/reference/arrays.scalars.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 스칼라

Python은 특정 데이터 부류의 타입을 하나만 정의합니다(정수 타입 하나, 부동소수점 타입 하나 등). 이는 컴퓨터에서 데이터를 표현할 수 있는 모든 방법에 신경 쓸 필요가 없는 응용에서는 편리할 수 있습니다. 그러나 과학 계산에서는 더 많은 제어가 필요한 경우가 많습니다.

NumPy에는 다양한 타입의 스칼라를 설명하는 24개의 새로운 기본 Python 타입이 있습니다. 이 타입 서술자는 대부분 CPython이 작성된 언어인 C에서 사용할 수 있는 타입을 기반으로 하며, Python의 타입과 호환되는 추가 타입이 몇 가지 있습니다.

배열 스칼라에는 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")와 같은 어트리뷰트와 메서드가 있습니다. [[1]](#id2) 덕분에 배열의 항목을 부분적으로 배열과 대등하게 취급할 수 있어, 스칼라 연산과 배열 연산을 섞을 때 생기는 거친 부분이 매끄러워집니다.

배열 스칼라는 데이터 타입의 계층(아래 그림 참고) 안에 있습니다. 이 계층을 사용하여 배열 스칼라를 감지할 수 있습니다. 예를 들어 *val*이 배열 스칼라 객체이면 `isinstance(val, np.generic)`은 [`True`](../../python/builtins/constants.md#True "(in Python v3.15)")를 반환합니다. 또는 데이터 타입 계층의 다른 멤버를 사용하여 어떤 종류의 배열 스칼라인지 알아낼 수 있습니다. 예를 들어 *val*이 복소수 값 타입이면 `isinstance(val, np.complexfloating)`은 [`True`](../../python/builtins/constants.md#True "(in Python v3.15)")를 반환하고, *val*이 유연한 항목 크기의 배열 타입([`str_`](#numpy.str_ "numpy.str_"), [`bytes_`](#numpy.bytes_ "numpy.bytes_"), [`void`](#numpy.void "numpy.void")) 중 하나이면 `isinstance(val, np.flexible)`은 참을 반환합니다.

![../../../../numpy/_images/dtype-hierarchy.png.webp](../../../numpy/_images/dtype-hierarchy.png.webp)

**그림:** 배열 데이터 타입을 나타내는 타입 객체의 계층입니다. 인덱싱에 사용되는 두 정수 타입 [`intp`](#numpy.intp "numpy.intp")와 [`uintp`](#numpy.uintp "numpy.uintp")(NumPy 2부터 기본 정수와 같음)는 표시되어 있지 않습니다.

[[1](#id1)]

그러나 배열 스칼라는 불변이므로 배열 스칼라의 어트리뷰트는 어느 것도 설정할 수 없습니다.

## 내장 스칼라 타입

내장 스칼라 타입은 다음과 같습니다. C와 유사한 이름은 문자 코드와 연관되어 있으며, 문자 코드는 각 설명에 나와 있습니다. 그러나 문자 코드의 사용은 권장하지 않습니다.

일부 스칼라 타입은 기본 Python 타입과 본질적으로 동등하므로 제네릭 배열 스칼라 타입뿐만 아니라 그 Python 타입도 상속합니다.

| 배열 스칼라 타입 | 관련 Python 타입 | 상속 여부 |
| --- | --- | --- |
| [`int_`](#numpy.int_ "numpy.int_") | [`int`](../../python/builtins/functions.md#int "(in Python v3.15)") | 아니요 |
| [`double`](#numpy.double "numpy.double") | [`float`](../../python/builtins/functions.md#float "(in Python v3.15)") | 예 |
| [`cdouble`](#numpy.cdouble "numpy.cdouble") | [`complex`](../../python/builtins/functions.md#complex "(in Python v3.15)") | 예 |
| [`bytes_`](#numpy.bytes_ "numpy.bytes_") | [`bytes`](../../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | 예 |
| [`str_`](#numpy.str_ "numpy.str_") | [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)") | 예 |
| [`bool_`](#numpy.bool_ "numpy.bool_") | [`bool`](#numpy.bool "numpy.bool") | 아니요 |
| [`datetime64`](#numpy.datetime64 "numpy.datetime64") | [`datetime.datetime`](../../python/library/datetime.md#datetime.datetime "(in Python v3.15)") | 아니요 |
| [`timedelta64`](#numpy.timedelta64 "numpy.timedelta64") | [`datetime.timedelta`](../../python/library/datetime.md#datetime.timedelta "(in Python v3.15)") | 아니요 |

[`bool_`](#numpy.bool_ "numpy.bool_") 데이터 타입은 Python [`bool`](#numpy.bool "numpy.bool")과 매우 비슷하지만 이를 상속하지는 않습니다. Python의 [`bool`](#numpy.bool "numpy.bool")은 상속을 허용하지 않으며, C 수준에서 실제 bool 데이터의 크기가 Python 불리언 스칼라와 같지 않기 때문입니다.

경고

[`int`](../../python/builtins/functions.md#int "(in Python v3.15)") 타입은 고정 폭 정수 타입이 아니므로 [`int_`](#numpy.int_ "numpy.int_") 타입은 내장 [`int`](../../python/builtins/functions.md#int "(in Python v3.15)")를 상속하지 **않습니다**.

팁

NumPy의 기본 데이터 타입은 [`double`](#numpy.double "numpy.double")입니다.

**class numpy.generic[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  numpy 스칼라 타입의 기반 클래스입니다.

  대부분(전부?)의 numpy 스칼라 타입이 파생되는 클래스입니다. 일관성을 위해 `ndarray`와 같은 API를 노출하지만, 그 결과로 생기는 많은 어트리뷰트가 “가져오기 전용”이거나 전혀 관련이 없습니다. 사용자는 이 클래스에서 사용자 정의 스칼라 타입을 파생시킬 것을 강력히 권장합니다.

**class numpy.number[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  모든 수치 스칼라 타입의 추상 기반 클래스입니다.

### 정수 타입

**class numpy.integer[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  모든 정수 스칼라 타입의 추상 기반 클래스입니다.

참고

numpy 정수 타입은 C 정수의 동작을 그대로 따르므로 [오버플로 오류](../user/basics.types.md#overflow-errors)가 발생할 수 있습니다.

#### 부호 있는 정수 타입

**class numpy.signedinteger[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  모든 부호 있는 정수 스칼라 타입의 추상 기반 클래스입니다.

**class numpy.byte[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  int8(value=0, /)
  –

  C `char`와 호환되는 부호 있는 정수 타입입니다.

  **문자 코드:**
    `'b'`

  **정식 이름:**
    [`numpy.byte`](#numpy.byte "numpy.byte")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.int8`](#numpy.int8 "numpy.int8"): 8비트 부호 있는 정수(`-128`부터 `127`까지)입니다.

**class numpy.short[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  int16(value=0, /)
  –

  C `short`와 호환되는 부호 있는 정수 타입입니다.

  **문자 코드:**
    `'h'`

  **정식 이름:**
    [`numpy.short`](#numpy.short "numpy.short")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.int16`](#numpy.int16 "numpy.int16"): 16비트 부호 있는 정수(`-32_768`부터 `32_767`까지)입니다.

**class numpy.intc[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  int32(value=0, /)
  –

  C `int`와 호환되는 부호 있는 정수 타입입니다.

  **문자 코드:**
    `'i'`

  **정식 이름:**
    [`numpy.intc`](#numpy.intc "numpy.intc")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.int32`](#numpy.int32 "numpy.int32"): 32비트 부호 있는 정수(`-2_147_483_648`부터 `2_147_483_647`까지)입니다.

**class numpy.int_[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  int64(value=0, /)
  –

  C `long`과 호환되는 부호 있는 정수 타입입니다.

  **문자 코드:**
    `'l'`

  **정식 이름:**
    [`numpy.long`](#numpy.long "numpy.long")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.int64`](#numpy.int64 "numpy.int64"): 64비트 부호 있는 정수(`-9_223_372_036_854_775_808`부터 `9_223_372_036_854_775_807`까지)입니다.

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.intp`](#numpy.intp "numpy.intp"): 포인터를 담을 만큼 충분히 큰 부호 있는 정수로, C `intptr_t`와 호환됩니다.

**numpy.long[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  [`int_`](#numpy.int_ "numpy.int_")의 별칭

**class numpy.longlong(*value=0*, */*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  C `long long`과 호환되는 부호 있는 정수 타입입니다.

  **문자 코드:**
    `'q'`

#### 부호 없는 정수 타입

**class numpy.unsignedinteger[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  모든 부호 없는 정수 스칼라 타입의 추상 기반 클래스입니다.

**class numpy.ubyte[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  uint8(value=0, /)
  –

  C `unsigned char`와 호환되는 부호 없는 정수 타입입니다.

  **문자 코드:**
    `'B'`

  **정식 이름:**
    [`numpy.ubyte`](#numpy.ubyte "numpy.ubyte")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.uint8`](#numpy.uint8 "numpy.uint8"): 8비트 부호 없는 정수(`0`부터 `255`까지)입니다.

**class numpy.ushort[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  uint16(value=0, /)
  –

  C `unsigned short`와 호환되는 부호 없는 정수 타입입니다.

  **문자 코드:**
    `'H'`

  **정식 이름:**
    [`numpy.ushort`](#numpy.ushort "numpy.ushort")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.uint16`](#numpy.uint16 "numpy.uint16"): 16비트 부호 없는 정수(`0`부터 `65_535`까지)입니다.

**class numpy.uintc[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  uint32(value=0, /)
  –

  C `unsigned int`와 호환되는 부호 없는 정수 타입입니다.

  **문자 코드:**
    `'I'`

  **정식 이름:**
    [`numpy.uintc`](#numpy.uintc "numpy.uintc")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.uint32`](#numpy.uint32 "numpy.uint32"): 32비트 부호 없는 정수(`0`부터 `4_294_967_295`까지)입니다.

**class numpy.uint[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  uint64(value=0, /)
  –

  부호 없는 정수 타입으로, 64비트 시스템에서는 64비트이고 32비트 시스템에서는 32비트입니다.

  **문자 코드:**
    `'L'`

  **정식 이름:**
    [`numpy.uint`](#numpy.uint "numpy.uint")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.uint64`](#numpy.uint64 "numpy.uint64"): 64비트 부호 없는 정수(`0`부터 `18_446_744_073_709_551_615`까지)입니다.

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.uintp`](#numpy.uintp "numpy.uintp"): 포인터를 담을 만큼 충분히 큰 부호 없는 정수로, C `uintptr_t`와 호환됩니다.

**numpy.ulong[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  [`uint`](#numpy.uint "numpy.uint")의 별칭

**class numpy.ulonglong(*value=0*, */*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  C `unsigned long long`과 호환되는 부호 없는 정수 타입입니다.

  **문자 코드:**
    `'Q'`

### 부정확한 타입

**class numpy.inexact[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  부동소수점 수처럼 범위 안의 값을 (잠재적으로) 부정확하게 표현하는 모든 수치 스칼라 타입의 추상 기반 클래스입니다.

참고

부정확한 스칼라는 신중한 반올림을 통해, 같은 데이터 타입의 다른 값과 구별하는 데 필요한 가장 적은 십진 자릿수로 출력됩니다. [`format_float_positional`](https://numpy.org/doc/2.5/reference/generated/numpy.format_float_positional.html#numpy.format_float_positional "(numpyref에서)")과 [`format_float_scientific`](https://numpy.org/doc/2.5/reference/generated/numpy.format_float_scientific.html#numpy.format_float_scientific "(numpyref에서)")의 `unique` 매개변수를 참고하세요.

이는 이진 값이 같더라도 데이터 타입의 정밀도가 다른 변수는 다르게 표시될 수 있다는 뜻입니다.

```python
>>> import numpy as np
```

```python
>>> f16 = np.float16("0.1")
>>> f32 = np.float32(f16)
>>> f64 = np.float64(f32)
>>> f16 == f32 == f64
True
>>> f16, f32, f64
(0.1, 0.099975586, 0.0999755859375)
```

이 부동소수점 중 어느 것도 정확한 값 \(\frac{1}{10}\)을 담고 있지 않습니다. `f16`은 그 값에 가능한 한 가깝기 때문에 `0.1`로 출력되지만, 다른 타입은 정밀도가 더 높아 더 가까운 값을 가지므로 그렇게 출력되지 않습니다.

반대로, 같은 십진수 값을 근사하는 서로 다른 정밀도의 부동소수점 스칼라는 똑같이 출력되더라도 비교하면 같지 않을 수 있습니다:

```python
>>> f16 = np.float16("0.1")
>>> f32 = np.float32("0.1")
>>> f64 = np.float64("0.1")
>>> f16 == f32 == f64
False
>>> f16, f32, f64
(0.1, 0.1, 0.1)
```

#### 부동소수점 타입

**class numpy.floating[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  모든 부동소수점 스칼라 타입의 추상 기반 클래스입니다.

**class numpy.half[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  float16(value=0, /)
  –

  반정밀도 부동소수점 수 타입입니다.

  **문자 코드:**
    `'e'`

  **정식 이름:**
    [`numpy.half`](#numpy.half "numpy.half")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.float16`](#numpy.float16 "numpy.float16"): 16비트 정밀도 부동소수점 수 타입으로, 부호 비트, 지수 5비트, 가수 10비트로 이루어집니다.

**class numpy.single[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  float32(value=0, /)
  –

  C `float`와 호환되는 단정밀도 부동소수점 수 타입입니다.

  **문자 코드:**
    `'f'`

  **정식 이름:**
    [`numpy.single`](#numpy.single "numpy.single")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.float32`](#numpy.float32 "numpy.float32"): 32비트 정밀도 부동소수점 수 타입으로, 부호 비트, 지수 8비트, 가수 23비트로 이루어집니다.

**class numpy.double(*x=0*, */*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  float64(value=0, /)
  –

  Python [`float`](../../python/builtins/functions.md#float "(in Python v3.15)") 및 C `double`과 호환되는 배정밀도 부동소수점 수 타입입니다.

  **문자 코드:**
    `'d'`

  **정식 이름:**
    [`numpy.double`](#numpy.double "numpy.double")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.float64`](#numpy.float64 "numpy.float64"): 64비트 정밀도 부동소수점 수 타입으로, 부호 비트, 지수 11비트, 가수 52비트로 이루어집니다.

**class numpy.longdouble(*value=0*, */*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  C `long double`과 호환되지만 IEEE 754 4배 정밀도와 반드시 호환되는 것은 아닌 확장 정밀도 부동소수점 수 타입입니다.

  **문자 코드:**
    `'g'`

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.float128`](#numpy.float128 "numpy.float128"): 128비트 확장 정밀도 부동소수점 수 타입입니다.

#### 복소 부동소수점 타입

**class numpy.complexfloating[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  부동소수점 수로 이루어진 모든 복소수 스칼라 타입의 추상 기반 클래스입니다.

**class numpy.csingle[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  complex64(real=0, imag=0, /)
  –

  두 개의 단정밀도 부동소수점 수로 구성된 복소수 타입입니다.

  **문자 코드:**
    `'F'`

  **정식 이름:**
    [`numpy.csingle`](#numpy.csingle "numpy.csingle")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.complex64`](#numpy.complex64 "numpy.complex64"): 2개의 32비트 정밀도 부동소수점 수로 구성된 복소수 타입입니다.

**class numpy.cdouble(*real=0*, *imag=0*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  complex128(real=0, imag=0, /)
  –

  두 개의 배정밀도 부동소수점 수로 구성되며 Python [`complex`](../../python/builtins/functions.md#complex "(in Python v3.15)")와 호환되는 복소수 타입입니다.

  **문자 코드:**
    `'D'`

  **정식 이름:**
    [`numpy.cdouble`](#numpy.cdouble "numpy.cdouble")

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.complex128`](#numpy.complex128 "numpy.complex128"): 2개의 64비트 정밀도 부동소수점 수로 구성된 복소수 타입입니다.

**class numpy.clongdouble(*real=0*, *imag=0*, */*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  두 개의 확장 정밀도 부동소수점 수로 구성된 복소수 타입입니다.

  **문자 코드:**
    `'G'`

  **이 플랫폼에서의 별칭(Linux x86_64):**
    [`numpy.complex256`](#numpy.complex256 "numpy.complex256"): 2개의 128비트 확장 정밀도 부동소수점 수로 구성된 복소수 타입입니다.

### 기타 타입

**numpy.bool_[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  [`bool`](#numpy.bool "numpy.bool")의 별칭

**class numpy.bool(*value=False*, */*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  1바이트로 저장되는 불리언 타입(True 또는 False)입니다.

  경고

  [`bool`](#numpy.bool "numpy.bool") 타입은 [`int_`](#numpy.int_ "numpy.int_") 타입의 서브클래스가 아닙니다([`bool`](#numpy.bool "numpy.bool")은 수 타입조차 아닙니다). 이는 [`bool`](#numpy.bool "numpy.bool")을 [`int`](../../python/builtins/functions.md#int "(in Python v3.15)")의 서브클래스로 구현한 Python의 기본 구현과 다릅니다.

  **문자 코드:**
    `'?'`

**class numpy.datetime64(*value=None*, args*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  64비트 정수로 만들면 `1970-01-01T00:00:00`으로부터의 오프셋을 나타냅니다. 문자열로 만드는 경우 문자열은 ISO 8601 날짜 또는 날짜/시간 형식일 수 있습니다.

  문자열을 파싱하여 datetime 객체를 만들 때 문자열 끝에 시간대(‘Z’ 또는 시간대 오프셋)가 있으면 시간대가 제거되고 User Warning이 발생합니다.

  Datetime64 객체는 UTC로 간주해야 하며, 따라서 오프셋은 +0000입니다.

  ```python
  >>> np.datetime64(10, 'Y')
  np.datetime64('1980')
  >>> np.datetime64('1980', 'Y')
  np.datetime64('1980')
  >>> np.datetime64(10, 'D')
  np.datetime64('1970-01-11')
  ```

  자세한 내용은 [날짜/시간과 시간 간격](arrays.datetime.md#arrays-datetime)을 참고하세요.

  **문자 코드:**
    `'M'`

**class numpy.timedelta64(*value=0*, args*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  64비트 정수로 저장되는 시간 간격입니다.

  자세한 내용은 [날짜/시간과 시간 간격](arrays.datetime.md#arrays-datetime)을 참고하세요.

  **문자 코드:**
    `'m'`

**class numpy.object_(*value=None*, */*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  임의의 Python 객체입니다.

  **문자 코드:**
    `'O'`

참고

객체 배열(*즉*, dtype이 [`object_`](#numpy.object_ "numpy.object_")인 배열)에 실제로 저장되는 데이터는 객체 자체가 아니라 Python 객체에 대한 참조입니다. 따라서 객체 배열은 내용이 모두 같은 Python 타입일 필요가 없다는 점에서 일반적인 Python [`리스트`](../../python/builtins/stdtypes.md#list "(in Python v3.15)")와 더 비슷하게 동작합니다.

객체 타입은 [`object_`](#numpy.object_ "numpy.object_") 항목이 들어 있는 배열이 항목 접근 시 [`object_`](#numpy.object_ "numpy.object_") 객체를 반환하지 않고, 대신 배열 항목이 참조하는 실제 객체를 반환한다는 점에서도 특별합니다.

다음 데이터 타입은 **유연**합니다. 미리 정의된 크기가 없으며, 설명하는 데이터의 길이가 배열마다 다를 수 있습니다. (문자 코드에서 `#`은 데이터 타입이 몇 개의 요소로 이루어지는지를 나타내는 정수입니다.)

**class numpy.flexible[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  미리 정의된 길이가 없는 모든 스칼라 타입의 추상 기반 클래스입니다. 이 타입들의 실제 크기는 구체적인 [`numpy.dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 인스턴스화에 따라 달라집니다.

**class numpy.character[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  모든 문자열 스칼라 타입의 추상 기반 클래스입니다.

**class numpy.bytes_(*value=''*, args*, *kwargs*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  바이트 문자열입니다.

  배열에서 사용하면 이 타입은 끝에 있는 null 바이트를 제거합니다.

  **문자 코드:**
    `'S'`

**class numpy.str_(*value=''*, args*, *kwargs*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  유니코드 문자열입니다.

  이 타입은 끝에 있는 null 코드 포인트를 제거합니다.

  ```python
  >>> s = np.str_("abc\x00")
  >>> s
  'abc'
  ```

  내장 [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)")과 달리 이 타입은 [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects "(in Python v3.15)")를 지원하여 내용을 UCS4로 노출합니다.

  ```python
  >>> m = memoryview(np.str_("abc"))
  >>> m.format
  '3w'
  >>> m.tobytes()
  b'a\x00\x00\x00b\x00\x00\x00c\x00\x00\x00'
  ```

  **문자 코드:**
    `'U'`

**class numpy.void(*length_or_data*, */*, *dtype=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  새로운 구조화된 또는 구조화되지 않은 void 스칼라를 만듭니다.

  **매개변수:**
    **length_or_dataint, array-like, bytes-like, object**
      여러 의미 중 하나를 가집니다(참고 사항 참고). 구조화되지 않은 void의 길이 또는 바이트 데이터입니다. 또는 `dtype`이 제공되면 새 스칼라에 저장할 데이터입니다. 이는 배열과 유사한 객체일 수 있으며, 이 경우 배열이 반환될 수 있습니다.

    **dtypedtype, 선택 사항**
      제공되면 새 스칼라의 dtype입니다. 이 dtype은 “void” dtype이어야 합니다(즉, 구조화된 또는 구조화되지 않은 void입니다. [구조화된 데이터 타입](../user/basics.rec.md#defining-structured-types)도 참고하세요).

      버전 1.24에 추가.

  참고 사항

  역사적인 이유와 void 스칼라가 임의의 바이트 데이터와 구조화된 dtype을 모두 나타낼 수 있다는 점 때문에 void 생성자에는 세 가지 호출 규약이 있습니다.

  1. **`np.void(5)`는 5개의 다음 바이트로 채워진 `dtype="V5"` 스칼라를 만듭니다:**
       `\0` 바이트. 5는 Python 정수 또는 NumPy 정수일 수 있습니다.
  2. **`np.void(b"bytes-like")`는 바이트 문자열로부터 void 스칼라를 만듭니다.**
       dtype의 항목 크기는 바이트 문자열의 길이와 일치하며, 여기서는 `"V10"`입니다.
  3. **`dtype=`을 전달하면 이 호출은 대략 다음과 같습니다:**
       배열 생성과 같습니다. 그러나 배열이 아니라 void 스칼라가 반환됩니다.

  세 가지 규약을 모두 보여 주는 예를 참고하세요.

  예제

  ```python
  >>> np.void(5)
  np.void(b'\x00\x00\x00\x00\x00')
  >>> np.void(b'abcd')
  np.void(b'\x61\x62\x63\x64')
  >>> np.void((3.2, b'eggs'), dtype="d,S5")
  np.void((3.2, b'eggs'), dtype=[('f0', '<f8'), ('f1', 'S5')])
  >>> np.void(3, dtype=[('x', np.int8), ('y', np.int8)])
  np.void((3, 3), dtype=[('x', 'i1'), ('y', 'i1')])
  ```

  **문자 코드:**
    `'V'`

경고

Numeric 호환성: Numeric 코드에서 예전 타입 코드 문자를 사용했다면(이는 권장된 적이 없습니다) 그중 일부를 새 문자로 변경해야 합니다. 구체적으로 필요한 변경은 `c -> S1`, `b -> B`, `1 -> b`, `s -> h`, `w -> H`, `u -> I`입니다. 이러한 변경으로 타입 문자 관례가 [`struct`](../../python/library/struct.md#module-struct "(in Python v3.15)") 모듈 같은 다른 Python 모듈과 더 일관되게 됩니다.

### 크기가 지정된 별칭

(대부분) C에서 유래한 이름과 함께, 정수, 부동소수점, 복소수 데이터 타입은 비트 폭 관례를 사용한 이름으로도 사용할 수 있어 항상 올바른 크기의 배열을 보장할 수 있습니다. C 포인터를 담을 만큼 충분히 큰 정수 타입을 가리키는 두 개의 별칭([`numpy.intp`](#numpy.intp "numpy.intp")와 [`numpy.uintp`](#numpy.uintp "numpy.uintp"))도 제공됩니다.

**numpy.int8[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**

**numpy.int16**

**numpy.int32**

**numpy.int64**
  지정된 비트 수를 가진 부호 있는 정수 타입([`numpy.byte`](#numpy.byte "numpy.byte"), [`numpy.short`](#numpy.short "numpy.short"), [`numpy.intc`](#numpy.intc "numpy.intc"), [`numpy.int_`](#numpy.int_ "numpy.int_"), [`numpy.long`](#numpy.long "numpy.long"), [`numpy.longlong`](#numpy.longlong "numpy.longlong") 중 하나)의 별칭입니다.

  각각 C99 `int8_t`, `int16_t`, `int32_t`, `int64_t`와 호환됩니다.

**numpy.uint8[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**

**numpy.uint16**

**numpy.uint32**

**numpy.uint64**
  지정된 비트 수를 가진 부호 없는 정수 타입([`numpy.ubyte`](#numpy.ubyte "numpy.ubyte"), [`numpy.ushort`](#numpy.ushort "numpy.ushort"), [`numpy.uintc`](#numpy.uintc "numpy.uintc"), [`numpy.uint`](#numpy.uint "numpy.uint"), [`numpy.ulong`](#numpy.ulong "numpy.ulong"), [`numpy.ulonglong`](#numpy.ulonglong "numpy.ulonglong") 중 하나)의 별칭입니다.

  각각 C99 `uint8_t`, `uint16_t`, `uint32_t`, `uint64_t`와 호환됩니다.

**numpy.intp[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  기본 정수와 인덱싱에 사용되는 부호 있는 정수 타입([`numpy.byte`](#numpy.byte "numpy.byte"), [`numpy.short`](#numpy.short "numpy.short"), [`numpy.intc`](#numpy.intc "numpy.intc"), [`numpy.int_`](#numpy.int_ "numpy.int_"), [`numpy.long`](#numpy.long "numpy.long"), [`numpy.longlong`](#numpy.longlong "numpy.longlong") 중 하나)의 별칭입니다.

  C `Py_ssize_t`와 호환됩니다.

  **문자 코드:**
    `'n'`

  버전 2.0에서 변경: NumPy 2 이전에는 포인터와 크기가 같았습니다. 실제로는 거의 항상 동일하지만, 문자 코드 `'p'`는 C `intptr_t`에 매핑됩니다. 문자 코드 `'n'`은 NumPy 2.0에서 추가되었습니다.

**numpy.uintp[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  `intp`와 크기가 같은 부호 없는 정수 타입의 별칭입니다.

  C `size_t`와 호환됩니다.

  **문자 코드:**
    `'N'`

  버전 2.0에서 변경: NumPy 2 이전에는 포인터와 크기가 같았습니다. 실제로는 거의 항상 동일하지만, 문자 코드 `'P'`는 C `uintptr_t`에 매핑됩니다. 문자 코드 `'N'`은 NumPy 2.0에서 추가되었습니다.

**numpy.float16[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  [`half`](#numpy.half "numpy.half")의 별칭

**numpy.float32[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  [`single`](#numpy.single "numpy.single")의 별칭

**numpy.float64[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  [`double`](#numpy.double "numpy.double")의 별칭

**numpy.float96**

**numpy.float128[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  비트 단위 크기를 따서 이름 붙인 [`numpy.longdouble`](#numpy.longdouble "numpy.longdouble")의 별칭입니다. 이 별칭의 존재 여부는 플랫폼에 따라 다릅니다.

**numpy.complex64[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  [`csingle`](#numpy.csingle "numpy.csingle")의 별칭

**numpy.complex128[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  [`cdouble`](#numpy.cdouble "numpy.cdouble")의 별칭

**numpy.complex192**

**numpy.complex256[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/scalartypes.c.src)**
  비트 단위 크기를 따서 이름 붙인 [`numpy.clongdouble`](#numpy.clongdouble "numpy.clongdouble")의 별칭입니다. 이 별칭의 존재 여부는 플랫폼에 따라 다릅니다.

## 어트리뷰트

배열 스칼라 객체의 [`배열 우선순위`](arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__")는 [`NPY_SCALAR_PRIORITY`](c-api/array.md#c.NPY_SCALAR_PRIORITY "NPY_SCALAR_PRIORITY")(-1,000,000.0)입니다. 또한 (아직) [`ctypes`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.ctypes.html#numpy.ndarray.ctypes "(numpyref에서)") 어트리뷰트가 없습니다. 그 밖에는 배열과 같은 어트리뷰트를 공유합니다.

|  |  |
| --- | --- |
| [`generic.flags`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.flags.html#numpy.generic.flags "(numpyref에서)") | 플래그의 정수 값입니다. |
| [`generic.shape`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.shape.html#numpy.generic.shape "(numpyref에서)") | 배열 차원의 튜플입니다. |
| [`generic.strides`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.strides.html#numpy.generic.strides "(numpyref에서)") | 각 차원의 바이트 스텝 튜플입니다. |
| [`generic.ndim`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.ndim.html#numpy.generic.ndim "(numpyref에서)") | 배열 차원의 수입니다. |
| [`generic.data`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.data.html#numpy.generic.data "(numpyref에서)") | 데이터의 시작을 가리키는 포인터입니다. |
| [`generic.size`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.size.html#numpy.generic.size "(numpyref에서)") | gentype의 요소 수입니다. |
| [`generic.itemsize`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.itemsize.html#numpy.generic.itemsize "(numpyref에서)") | 요소 하나의 바이트 단위 길이입니다. |
| [`generic.base`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.base.html#numpy.generic.base "(numpyref에서)") | [`ndarray.base`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.base.html#numpy.ndarray.base "(numpyref에서)")와 동일한 스칼라 어트리뷰트입니다. |
| [`generic.dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.dtype.html#numpy.generic.dtype "(numpyref에서)") | 배열 데이터 서술자를 가져옵니다. |
| [`generic.real`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.real.html#numpy.generic.real "(numpyref에서)") | 스칼라의 실수부입니다. |
| [`generic.imag`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.imag.html#numpy.generic.imag "(numpyref에서)") | 스칼라의 허수부입니다. |
| [`generic.flat`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.flat.html#numpy.generic.flat "(numpyref에서)") | 스칼라의 1차원 뷰입니다. |
| [`generic.T`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.T.html#numpy.generic.T "(numpyref에서)") | [`ndarray.T`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.T.html#numpy.ndarray.T "(numpyref에서)")와 동일한 스칼라 어트리뷰트입니다. |
| [`generic.__array_interface__`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.__array_interface__.html#numpy.generic.__array_interface__ "(numpyref에서)") | 배열 프로토콜: Python 측 |
| [`generic.__array_struct__`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.__array_struct__.html#numpy.generic.__array_struct__ "(numpyref에서)") | 배열 프로토콜: 구조체 |
| [`generic.__array_priority__`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.__array_priority__.html#numpy.generic.__array_priority__ "(numpyref에서)") | 배열 우선순위입니다. |
| [`generic.__array_wrap__`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.__array_wrap__.html#numpy.generic.__array_wrap__ "(numpyref에서)") | 스칼라 타입을 위한 __array_wrap__ 구현입니다. |

## 인덱싱

더 보기

[인덱싱 루틴](routines.indexing.md#arrays-indexing), [데이터 타입 객체(dtype)](arrays.dtypes.md#arrays-dtypes)

배열 스칼라는 0차원 배열처럼 인덱싱할 수 있습니다. *x*가 배열 스칼라라면 다음과 같습니다.

- `x[()]`는 배열 스칼라의 사본을 반환합니다.
- `x[...]`는 0차원 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")를 반환합니다.
- `x['field-name']`은 필드 *field-name*의 배열 스칼라를 반환합니다. (예를 들어 *x*가 구조화된 데이터 타입에 대응하면 필드를 가질 수 있습니다.)

## 메서드

배열 스칼라에는 배열과 정확히 같은 메서드가 있습니다. 이 메서드들의 기본 동작은 스칼라를 내부적으로 동등한 0차원 배열로 변환하고 대응하는 배열 메서드를 호출하는 것입니다. 또한 배열 스칼라에 대한 수학 연산은 [ufunc](ufuncs.md#ufuncs)와 같은 하드웨어 플래그를 설정하고 결과를 해석하는 데 사용하도록 정의되어 있으므로, ufunc에 사용되는 오류 상태가 배열 스칼라의 수학 연산에도 이어집니다.

위 규칙의 예외는 다음과 같습니다.

|  |  |
| --- | --- |
| [`generic.__array__`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.__array__.html#numpy.generic.__array__ "(numpyref에서)") | sc.__array__(dtype)은 스칼라로부터 지정된 dtype의 0차원 배열을 반환합니다. |
| [`generic.__array_wrap__`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.__array_wrap__.html#numpy.generic.__array_wrap__ "(numpyref에서)") | 스칼라 타입을 위한 __array_wrap__ 구현입니다. |
| [`generic.squeeze`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.squeeze.html#numpy.generic.squeeze "(numpyref에서)")(/[, axis]) | [`ndarray.squeeze`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.squeeze.html#numpy.ndarray.squeeze "(numpyref에서)")와 동일한 스칼라 메서드입니다. |
| [`generic.byteswap`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.byteswap.html#numpy.generic.byteswap "(numpyref에서)")(/[, inplace]) | [`ndarray.byteswap`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.byteswap.html#numpy.ndarray.byteswap "(numpyref에서)")과 동일한 스칼라 메서드입니다. |
| [`generic.__reduce__`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.__reduce__.html#numpy.generic.__reduce__ "(numpyref에서)") | pickle을 위한 헬퍼입니다. |
| [`generic.__setstate__`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.__setstate__.html#numpy.generic.__setstate__ "(numpyref에서)") |  |
| [`generic.setflags`](https://numpy.org/doc/2.5/reference/generated/numpy.generic.setflags.html#numpy.generic.setflags "(numpyref에서)")(*[, write, align, uic]) | [`ndarray.setflags`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.setflags.html#numpy.ndarray.setflags "(numpyref에서)")와 동일한 스칼라 메서드입니다. |

타입 지정을 위한 유틸리티 메서드:

|  |  |
| --- | --- |
| [`number.__class_getitem__`](https://numpy.org/doc/2.5/reference/generated/numpy.number.__class_getitem__.html#numpy.number.__class_getitem__ "(numpyref에서)")(item, /) | [`number`](#numpy.number "numpy.number") 타입에 대한 매개변수화된 래퍼를 반환합니다. |

## 새 타입 정의하기

(내장 스칼라 타입으로 구조화된 타입 [dtype](arrays.dtypes.md#arrays-dtypes)을 구성하는 것 외에) 새 배열 스칼라 타입을 효과적으로 정의하는 방법은 두 가지입니다. 한 가지 방법은 단순히 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")를 서브클래싱하고 관심 있는 메서드를 덮어쓰는 것입니다. 이 방법은 어느 정도 통하지만, 내부적으로 특정 동작은 배열의 데이터 타입에 의해 고정됩니다. 배열의 데이터 타입을 완전히 사용자 정의하려면 새 데이터 타입을 정의하고 NumPy에 등록해야 합니다. 이러한 새 타입은 [NumPy C-API](c-api/index.md#c-api)를 사용하여 C에서만 정의할 수 있습니다.
