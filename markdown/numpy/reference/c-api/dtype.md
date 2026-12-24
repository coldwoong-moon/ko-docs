<!-- 원문: https://numpy.org/doc/stable/reference/c-api/dtype.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 데이터 타입 API

표준 배열은 25가지 데이터 타입을 가질 수 있습니다(그리고 자신만의 타입을 추가하는 기능도 어느 정도 지원합니다). 이 데이터 타입에는 모두 열거된 타입, 열거된 타입 문자, 그리고 (계층 구조에 배치된) 대응하는 배열 스칼라 Python 타입 객체가 있습니다. 주어진 데이터 타입의 요소를 더 쉽게 다룰 수 있게 해 주는 표준 C typedef도 있습니다. 수치 타입의 경우 원하는 정밀도를 더 쉽게 선택할 수 있도록 비트 폭에 해당하는 C typedef와 이름이 붙은 타입 번호도 있습니다.

경고

C 코드에서 타입의 이름은 C 명명 규칙을 더 충실히 따릅니다. 이 타입들의 Python 이름은 Python 규칙을 따릅니다. 따라서 C에서 [`NPY_FLOAT`](#c.NPY_TYPES.NPY_FLOAT "NPY_FLOAT")은 32비트 float를 가리키지만, Python의 [`numpy.float64`](../arrays.scalars.md#numpy.float64 "numpy.float64")는 64비트 double에 해당합니다. 명확하게 하기 위해 Python과 C 모두에서 비트 폭 이름을 사용할 수 있습니다.

## 열거된 타입

**enum NPY_TYPES**
  기본 25가지 데이터 타입과 몇 가지 유용한 일반 이름을 제공하는 열거된 타입의 목록이 정의되어 있습니다. 코드에 타입 번호가 필요할 때마다 이 열거된 타입 중 하나가 요청됩니다. 타입의 이름은 모두 `NPY_{NAME}` 형태입니다.

  **enumerator NPY_BOOL**
    1바이트로 저장되는 불리언 타입의 열거 값입니다. 값 0과 1로만 설정할 수 있습니다.

  **enumerator NPY_BYTE**

  **enumerator NPY_INT8**
    8비트/1바이트 부호 있는 정수의 열거 값입니다.

  **enumerator NPY_SHORT**

  **enumerator NPY_INT16**
    16비트/2바이트 부호 있는 정수의 열거 값입니다.

  **enumerator NPY_INT**

  **enumerator NPY_INT32**
    32비트/4바이트 부호 있는 정수의 열거 값입니다.

  **enumerator NPY_LONG**
    플랫폼에 따라 NPY_INT 또는 NPY_LONGLONG과 동등합니다.

  **enumerator NPY_LONGLONG**

  **enumerator NPY_INT64**
    64비트/8바이트 부호 있는 정수의 열거 값입니다.

  **enumerator NPY_UBYTE**

  **enumerator NPY_UINT8**
    8비트/1바이트 부호 없는 정수의 열거 값입니다.

  **enumerator NPY_USHORT**

  **enumerator NPY_UINT16**
    16비트/2바이트 부호 없는 정수의 열거 값입니다.

  **enumerator NPY_UINT**

  **enumerator NPY_UINT32**
    32비트/4바이트 부호 없는 정수의 열거 값입니다.

  **enumerator NPY_ULONG**
    플랫폼에 따라 NPY_UINT 또는 NPY_ULONGLONG과 동등합니다.

  **enumerator NPY_ULONGLONG**

  **enumerator NPY_UINT64**
    64비트/8바이트 부호 없는 정수의 열거 값입니다.

  **enumerator NPY_HALF**

  **enumerator NPY_FLOAT16**
    IEEE 754-2008과 호환되는 16비트/2바이트 부동 소수점 타입의 열거 값입니다.

  **enumerator NPY_FLOAT**

  **enumerator NPY_FLOAT32**
    IEEE 754와 호환되는 32비트/4바이트 부동 소수점 타입의 열거 값입니다.

  **enumerator NPY_DOUBLE**

  **enumerator NPY_FLOAT64**
    IEEE 754와 호환되는 64비트/8바이트 부동 소수점 타입의 열거 값입니다.

  **enumerator NPY_LONGDOUBLE**
    크기가 적어도 NPY_DOUBLE만큼은 되지만 많은 플랫폼에서 더 큰, 플랫폼별 부동 소수점 타입의 열거 값입니다.

  **enumerator NPY_CFLOAT**

  **enumerator NPY_COMPLEX64**
    두 개의 NPY_FLOAT 값으로 이루어진 64비트/8바이트 복소수 타입의 열거 값입니다.

  **enumerator NPY_CDOUBLE**

  **enumerator NPY_COMPLEX128**
    두 개의 NPY_DOUBLE 값으로 이루어진 128비트/16바이트 복소수 타입의 열거 값입니다.

  **enumerator NPY_CLONGDOUBLE**
    두 개의 NPY_LONGDOUBLE 값으로 이루어진 플랫폼별 복소 부동 소수점 타입의 열거 값입니다.

  **enumerator NPY_DATETIME**
    선택 가능한 날짜 또는 시간 단위에 기반한 정밀도로 날짜나 날짜 시간을 담는 데이터 타입의 열거 값입니다.

  **enumerator NPY_TIMEDELTA**
    선택 가능한 날짜 또는 시간 단위의 정수로 시간의 길이를 담는 데이터 타입의 열거 값입니다.

  **enumerator NPY_STRING**
    크기를 선택할 수 있는, null로 채워지는 바이트 문자열의 열거 값입니다. 한 배열 안에서 문자열의 최대 크기는 고정됩니다.

  **enumerator NPY_UNICODE**
    크기를 선택할 수 있는 UCS4 문자열의 열거 값입니다. 한 배열 안에서 문자열의 최대 크기는 고정됩니다.

  **enumerator NPY_VSTRING**
    UTF-8 가변 폭 문자열의 열거 값입니다. 이 dtype은 참조의 배열을 담으며 문자열 데이터는 배열 버퍼 외부에 저장된다는 점에 유의하세요. 각 배열 항목의 문자열 데이터에 접근하려면 numpy 가변 폭 정적 문자열을 다루는 C API를 사용하세요.

    참고

    이 DType은 새로운 방식이며 `NPY_NTYPES_LEGACY`에 포함되지 않습니다.

  **enumerator NPY_OBJECT**
    임의의 Python 객체에 대한 참조의 열거 값입니다.

  **enumerator NPY_VOID**
    주로 구조체 dtype을 담는 데 사용하지만, 임의의 바이너리 데이터를 담을 수 있습니다.

  위 타입의 유용한 별칭은 다음과 같습니다.

  **enumerator NPY_INTP**
    `Py_ssize_t` 타입(정의되어 있으면 `ssize_t`와 같음)의 부호 있는 정수에 대한 열거 값입니다. 이는 모든 인덱스 배열에서 사용하는 타입입니다.

    버전 2.0에서 변경: 이전에는 `intptr_t`(포인터와 같은 크기)와 같았습니다. 실제로는 매우 드문 플랫폼을 제외하면 동일합니다. 포인터의 의미로는 `'p'` 문자 코드를 사용할 수 있습니다.

  **enumerator NPY_UINTP**
    `size_t`와 동일한 부호 없는 정수 타입의 열거 값입니다.

    버전 2.0에서 변경: 이전에는 `uintptr_t`(포인터와 같은 크기)와 같았습니다. 실제로는 매우 드문 플랫폼을 제외하면 동일합니다. 포인터의 의미로는 `'P'` 문자 코드를 사용할 수 있습니다.

  **enumerator NPY_MASK**
    [`NPY_ITER_ARRAYMASK`](iterator.md#c.NPY_ITER_ARRAYMASK "NPY_ITER_ARRAYMASK") 이터레이터 플래그 등에서 마스크에 사용하는 타입의 열거 값입니다. [`NPY_UINT8`](#c.NPY_TYPES.NPY_UINT8 "NPY_UINT8")과 동등합니다.

  **enumerator NPY_DEFAULT_TYPE**
    dtype을 명시적으로 지정하지 않았을 때, 예를 들어 np.zero(shape)를 호출할 때 사용할 기본 타입입니다. [`NPY_DOUBLE`](#c.NPY_TYPES.NPY_DOUBLE "NPY_DOUBLE")과 동등합니다.

그 밖의 유용한 관련 상수는 다음과 같습니다.

**NPY_NTYPES_LEGACY**
  레거시 DType 시스템으로 작성된 내장 NumPy 타입의 수입니다. 새 NumPy dtype은 새 DType API로 작성되며 레거시 DType과 같은 방식으로 동작하지 않을 수 있습니다. 레거시 DType을 다른 코드 경로로 처리하고 싶거나, `NPY_NTYPES_LEGACY`를 사용하면서 새 DType에서는 올바르게 동작하지 않는 코드를 갱신하고 싶지 않다면 이 매크로를 사용하세요.

  참고

  `NPY_VSTRING`처럼 새로 추가된 DType은 `NPY_NTYPES_LEGACY`에 포함되지 않습니다.

**NPY_NOTYPE**
  유효한 타입 열거 번호가 아님이 보장되는 신호 값입니다.

**NPY_USERDEF**
  레거시 사용자 정의 데이터 타입에 사용하는 타입 번호의 시작입니다. 새로운 방식의 사용자 DType에는 현재 타입 번호가 할당되지 *않습니다*.

  참고

  사용자 dtype의 총수는 `NPY_VSTRING` 미만으로 제한됩니다. 더 큰 번호는 향후 새로운 방식의 DType에 사용하기 위해 예약되어 있습니다.

특정 타입을 나타내는 다양한 문자 코드도 열거 목록의 일부입니다. 타입 문자를 참조해야 할 필요가 있다면 항상 이 열거형을 사용해야 합니다. 그 형태는 `NPY_{NAME}LTR`이며, `{NAME}`은 다음 중 하나입니다.

> **BOOL**, **BYTE**, **UBYTE**, **SHORT**, **USHORT**, **INT**,
> **UINT**, **LONG**, **ULONG**, **LONGLONG**, **ULONGLONG**,
> **HALF**, **FLOAT**, **DOUBLE**, **LONGDOUBLE**, **CFLOAT**,
> **CDOUBLE**, **CLONGDOUBLE**, **DATETIME**, **TIMEDELTA**,
> **OBJECT**, **STRING**, **UNICODE**, **VSTRING**, **VOID**
>
> **INTP**, **UINTP**
>
> **GENBOOL**, **SIGNED**, **UNSIGNED**, **FLOATING**, **COMPLEX**

뒤쪽 그룹의 `{NAME}s`는 배열 인터페이스 typestring 명세에서 사용하는 문자에 해당합니다.

## 정의(define)

### 정수의 최댓값과 최솟값

**`NPY_MAX_INT{bits}`, `NPY_MAX_UINT{bits}`, `NPY_MIN_INT{bits}`**
  `{bits}` = 8, 16, 32, 64, 128, 256에 대해 정의되어 있으며, 대응하는 (부호 없는) 정수 타입의 최댓값(최솟값)을 제공합니다. 참고: 실제 정수 타입이 모든 플랫폼에서 사용 가능하지는 않을 수 있습니다(즉 128비트 및 256비트 정수는 드뭅니다).

**`NPY_MIN_{type}`**
  `{type}` = **BYTE**, **SHORT**, **INT**, **LONG**, **LONGLONG**, **INTP**에 대해 정의되어 있습니다.

**`NPY_MAX_{type}`**
  `{type}` = **BYTE**, **UBYTE**, **SHORT**, **USHORT**, **INT**, **UINT**, **LONG**, **ULONG**, **LONGLONG**, **ULONGLONG**, **INTP**, **UINTP** 모두에 대해 정의되어 있습니다.

### 데이터 타입의 비트 수

모든 `NPY_SIZEOF_{CTYPE}` 상수에는 대응하는 `NPY_BITSOF_{CTYPE}` 상수가 정의되어 있습니다. `NPY_BITSOF_{CTYPE}` 상수는 데이터 타입의 비트 수를 제공합니다. 구체적으로 사용할 수 있는 `{CTYPE}s`는 다음과 같습니다.

> **BOOL**, **CHAR**, **SHORT**, **INT**, **LONG**,
> **LONGLONG**, **FLOAT**, **DOUBLE**, **LONGDOUBLE**

### 열거된 typenum에 대한 비트 폭 참조

모든 수치 데이터 타입(정수, 부동 소수점, 복소수)에는 특정한 열거된 타입 번호로 정의된 상수가 있습니다. 비트 폭 타입이 정확히 어떤 열거된 타입을 가리키는지는 플랫폼에 따라 다릅니다. 구체적으로 사용할 수 있는 상수는 `PyArray_{NAME}{BITS}`이며, `{NAME}`은 **INT**, **UINT**, **FLOAT**, **COMPLEX**이고 `{BITS}`는 8, 16, 32, 64, 80, 96, 128, 160, 192, 256, 512일 수 있습니다. 당연히 모든 종류의 수치 타입에 대해 모든 비트 폭을 모든 플랫폼에서 사용할 수 있는 것은 아닙니다. 일반적으로 8, 16, 32, 64비트 정수, 32, 64비트 부동 소수점, 64, 128비트 복소수 타입을 사용할 수 있습니다.

### 추가 정수 별칭

상수 **NPY_INTP**와 **NPY_UINTP**는 `Py_ssize_t`와 `size_t`를 가리킵니다. 실제로는 보통 그렇더라도 엄밀히 말해 이 타입들은 포인터 크기가 아니며, 포인터 크기의 정수에는 문자 코드 `'p'`와 `'P'`를 사용할 수 있습니다. (NumPy 2 이전에는 `intp`가 포인터 크기였지만, 이는 실제 용도와 거의 일치하지 않았으며 이것이 이 이름이 붙은 이유입니다.)

NumPy 2부터는 **NPY_DEFAULT_INT**가 추가로 정의됩니다. 이 매크로의 값은 런타임에 따라 달라집니다. NumPy 2부터는 `NPY_INTP`에 대응하고, 그 이전 버전에서는 `NPY_LONG`에 대응합니다.

## C 타입 이름

각 수치 데이터 타입과 bool 데이터 타입에 대한 표준 변수 타입이 있습니다. 이 중 일부는 이미 C 명세에서 사용할 수 있습니다. 확장 코드에서 이 타입들로 변수를 만들 수 있습니다.

### 불리언

**type npy_bool**
  unsigned char입니다. 상수 [`NPY_FALSE`](array.md#c.NPY_FALSE "NPY_FALSE")와 [`NPY_TRUE`](array.md#c.NPY_TRUE "NPY_TRUE")도 정의되어 있습니다.

### 부호 있는/없는 정수

부호 없는 버전의 정수는 정수 이름 앞에 ‘u’를 붙여 정의할 수 있습니다.

**type npy_byte**
  char

**type npy_ubyte**
  unsigned char

**type npy_short**
  short

**type npy_ushort**
  unsigned short

**type npy_int**
  int

**type npy_uint**
  unsigned int

**type npy_int16**
  16비트 정수

**type npy_uint16**
  16비트 부호 없는 정수

**type npy_int32**
  32비트 정수

**type npy_uint32**
  32비트 부호 없는 정수

**type npy_int64**
  64비트 정수

**type npy_uint64**
  64비트 부호 없는 정수

**type npy_long**
  long int

**type npy_ulong**
  unsigned long int

**type npy_longlong**
  long long int

**type npy_ulonglong**
  unsigned long long int

**type npy_intp**
  `Py_ssize_t`(C `size_t`와 크기가 같은 부호 있는 정수)입니다. 길이나 인덱싱에 올바른 정수입니다. 실제로는 보통 포인터의 크기와 같지만 보장되지는 않습니다.

  참고

  NumPy 2.0 이전에는 `Py_intptr_t`와 같았습니다. 더 잘 들어맞기는 하지만, 이는 실제 사용과 일치하지 않았습니다. Python 쪽에서는 포인터 저장과 호환되는 dtype을 가져오는 `np.dtype('p')`를 여전히 지원하며, `ssize_t`에 올바른 문자는 `n`입니다.

**type npy_uintp**
  C의 `size_t`/`Py_size_t`입니다.

### (복소) 부동 소수점

**type npy_half**
  16비트 float

**type npy_float**
  32비트 float

**type npy_cfloat**
  32비트 복소 float

**type npy_double**
  64비트 double

**type npy_cdouble**
  64비트 복소 double

**type npy_longdouble**
  long double

**type npy_clongdouble**
  long complex double

복소수 타입은 **.real**과 **.imag** 멤버가 (이 순서대로) 있는 구조체입니다.

### 비트 폭 이름

특정 비트 폭의 부호 있는 정수, 부호 없는 정수, 부동 소수점, 복소 부동 소수점 타입에 대한 typedef도 있습니다. 사용할 수 있는 타입 이름은 다음과 같습니다.

> `npy_int{bits}`, `npy_uint{bits}`, `npy_float{bits}`, `npy_complex{bits}`

여기서 `{bits}`는 타입의 비트 수이며, 정수 타입의 경우 **8**, **16**, **32**, **64**, 128, 256, 부동 소수점 타입의 경우 16, **32**, **64**, 80, 96, 128, 256, 복소수 값 타입의 경우 32, **64**, **128**, 160, 192, 512일 수 있습니다. 어떤 비트 폭을 사용할 수 있는지는 플랫폼에 따라 다릅니다. 굵게 표시한 비트 폭은 보통 모든 플랫폼에서 사용할 수 있습니다.

### 시간과 timedelta

**type npy_datetime**
  날짜 또는 날짜 시간([`npy_int64`](#c.npy_int64 "npy_int64")의 별칭)

**type npy_timedelta**
  시간의 길이([`npy_int64`](#c.npy_int64 "npy_int64")의 별칭)

## Printf 서식 지정

출력에 도움이 되도록, printf와 관련 명령에서 올바른 형식 지정자로 다음 문자열이 정의되어 있습니다.

**NPY_LONGLONG_FMT**

**NPY_ULONGLONG_FMT**

**NPY_INTP_FMT**

**NPY_UINTP_FMT**

**NPY_LONGDOUBLE_FMT**
