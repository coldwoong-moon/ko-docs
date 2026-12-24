<!-- 원문: https://numpy.org/doc/stable/reference/arrays.dtypes.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 데이터 타입 객체([`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)"))

데이터 타입 객체([`numpy.dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 클래스의 인스턴스)는 배열 항목에 대응하는 고정 크기 메모리 블록의 바이트를 어떻게 해석해야 하는지 설명합니다. 데이터의 다음과 같은 측면을 설명합니다.

1. 데이터의 타입(정수, 부동소수점, Python 객체 등)
2. 데이터의 크기(*예를 들어* 정수가 몇 바이트인지)
3. 데이터의 바이트 순서([리틀 엔디언](../glossary.md#term-little-endian) 또는 [빅 엔디언](../glossary.md#term-big-endian))
4. 데이터 타입이 다른 데이터 타입들의 집합체인 [구조화된 데이터 타입](../glossary.md#term-structured-data-type)이라면(*예를 들어* 정수 하나와 부동소수점 하나로 이루어진 배열 항목을 설명하는 경우),

   1. 구조의 “[필드](../glossary.md#term-field)” 이름은 무엇인지. 이 이름으로 필드에 [접근](../user/basics.indexing.md#arrays-indexing-fields)할 수 있습니다.
   2. 각 [필드](../glossary.md#term-field)의 데이터 타입은 무엇인지
   3. 각 필드가 메모리 블록의 어느 부분을 차지하는지
5. 데이터 타입이 부분 배열이라면 그 형상과 데이터 타입은 무엇인지

스칼라 데이터의 타입을 설명하기 위해 NumPy에는 다양한 정밀도의 정수, 부동소수점 수 *등*에 대한 여러 [내장 스칼라 타입](arrays.scalars.md#arrays-scalars-built-in)이 있습니다. *예를 들어* 인덱싱으로 배열에서 추출한 항목은, 타입이 배열의 데이터 타입과 연관된 스칼라 타입인 Python 객체가 됩니다.

스칼라 타입은 [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 객체가 아닙니다. 다만 NumPy에서 데이터 타입 지정이 필요한 곳이면 어디서든 dtype 대신 사용할 수 있습니다.

구조화된 데이터 타입은 [필드](../glossary.md#term-field)에 다른 데이터 타입이 들어 있는 데이터 타입을 만들어 구성합니다. 각 필드에는 필드에 [접근](../user/basics.indexing.md#arrays-indexing-fields)할 수 있는 이름이 있습니다. 부모 데이터 타입은 모든 필드를 담을 수 있을 만큼 충분히 커야 합니다. 부모는 거의 항상 임의의 항목 크기를 허용하는 [`void`](arrays.scalars.md#numpy.void "numpy.void") 타입을 기반으로 합니다. 구조화된 데이터 타입은 필드에 중첩된 구조화된 부분 배열 데이터 타입을 포함할 수도 있습니다.

마지막으로 데이터 타입은 그 자체가 다른 데이터 타입 항목들의 배열인 항목을 설명할 수 있습니다. 그러나 이러한 부분 배열은 크기가 고정되어 있어야 합니다.

부분 배열을 설명하는 데이터 타입을 사용하여 배열을 만들면, 배열이 만들어질 때 부분 배열의 차원이 배열의 형상에 덧붙여집니다. 구조화된 타입의 필드에 있는 부분 배열은 다르게 동작합니다. [필드 접근](../user/basics.indexing.md#arrays-indexing-fields)를 참고하세요.

부분 배열은 항상 C 연속 메모리 레이아웃을 가집니다.

예

32비트 빅 엔디언 정수가 들어 있는 간단한 데이터 타입입니다. (구성 방법에 대한 자세한 내용은 [데이터 타입 지정과 구성](#arrays-dtypes-constructing)을 참고하세요.)

```python
>>> import numpy as np
```

```python
>>> dt = np.dtype('>i4')
>>> dt.byteorder
'>'
>>> dt.itemsize
4
>>> dt.name
'int32'
>>> dt.type is np.int32
True
```

대응하는 배열 스칼라 타입은 [`int32`](arrays.scalars.md#numpy.int32 "numpy.int32")입니다.

예

16자 문자열(필드 ‘name’)과 두 개의 64비트 부동소수점 수로 이루어진 부분 배열(필드 ‘grades’)이 들어 있는 구조화된 데이터 타입입니다.

```python
>>> import numpy as np
```

```python
>>> dt = np.dtype([('name', np.str_, 16), ('grades', np.float64, (2,))])
>>> dt['name']
dtype('<U16')
>>> dt['grades']
dtype(('<f8', (2,)))
```

이 데이터 타입의 배열 항목은 마찬가지로 두 개의 필드가 있는 [배열 스칼라](arrays.scalars.md#arrays-scalars) 타입으로 감싸집니다.

```python
>>> import numpy as np
```

```python
>>> x = np.array([('Sarah', (8.0, 7.0)), ('John', (6.0, 7.0))], dtype=dt)
>>> x[1]
('John', [6., 7.])
>>> x[1]['grades']
array([6.,  7.])
>>> type(x[1])
<class 'numpy.void'>
>>> type(x[1]['grades'])
<class 'numpy.ndarray'>
```

## 데이터 타입 지정과 구성

NumPy 함수나 메서드에서 데이터 타입이 필요할 때마다 [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 객체나 그것으로 변환할 수 있는 것을 제공할 수 있습니다. 이러한 변환은 [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 생성자가 수행합니다.

|  |  |
| --- | --- |
| [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)")(dtype[, align, copy]) |  |

데이터 타입 객체로 변환할 수 있는 것은 다음과 같습니다.

**[`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 객체**
  그대로 사용됩니다.

**None**
  기본 데이터 타입인 [`float64`](arrays.scalars.md#numpy.float64 "numpy.float64")입니다.

**배열 스칼라 타입**
  24개의 내장 [배열 스칼라 타입 객체](arrays.scalars.md#arrays-scalars-built-in)는 모두 연관된 데이터 타입 객체로 변환됩니다. 이들의 서브클래스도 마찬가지입니다.

  타입 객체로 모든 데이터 타입 정보를 제공할 수 있는 것은 아닙니다. 예를 들어 [`flexible`](arrays.scalars.md#numpy.flexible "numpy.flexible") 데이터 타입은 기본 *itemsize*가 0이며, 유용하게 사용하려면 크기를 명시적으로 지정해야 합니다.

  예

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype(np.int32)      # 32-bit integer
  >>> dt = np.dtype(np.complex128) # 128-bit complex floating-point number
  ```

**제네릭 타입**
  제네릭 계층 타입 객체는 다음 연관에 따라 대응하는 타입 객체로 변환됩니다.

  |  |  |
  | --- | --- |
  | [`number`](arrays.scalars.md#numpy.number "numpy.number"), [`inexact`](arrays.scalars.md#numpy.inexact "numpy.inexact"), [`floating`](arrays.scalars.md#numpy.floating "numpy.floating") | [`float64`](arrays.scalars.md#numpy.float64 "numpy.float64") |
  | [`complexfloating`](arrays.scalars.md#numpy.complexfloating "numpy.complexfloating") | [`complex128`](arrays.scalars.md#numpy.complex128 "numpy.complex128") |
  | [`integer`](arrays.scalars.md#numpy.integer "numpy.integer"), [`signedinteger`](arrays.scalars.md#numpy.signedinteger "numpy.signedinteger") | [`int_`](arrays.scalars.md#numpy.int_ "numpy.int_") |
  | [`unsignedinteger`](arrays.scalars.md#numpy.unsignedinteger "numpy.unsignedinteger") | [`uint`](arrays.scalars.md#numpy.uint "numpy.uint") |
  | [`generic`](arrays.scalars.md#numpy.generic "numpy.generic"), [`flexible`](arrays.scalars.md#numpy.flexible "numpy.flexible") | [`void`](arrays.scalars.md#numpy.void "numpy.void") |

  버전 1.19부터 폐지됨: 제네릭 스칼라 타입의 이러한 변환은 사용 중단되었습니다. `float32`가 `np.floating`의 서브 dtype인데도 `float32` 배열을 `float64` 배열로 캐스팅하는 `arr.astype(dtype=np.floating)` 같은 맥락에서 예상 밖의 동작이 될 수 있기 때문입니다.

**내장 Python 타입**
  [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 객체를 생성하는 데 사용할 때 여러 Python 타입은 대응하는 배열 스칼라와 동등합니다.

  | Python 타입 | NumPy 타입 |
  | --- | --- |
  | [`int`](../../python/builtins/functions.md#int "(in Python v3.15)") | [`int_`](arrays.scalars.md#numpy.int_ "numpy.int_") |
  | [`bool`](arrays.scalars.md#numpy.bool "numpy.bool") | [`bool_`](arrays.scalars.md#numpy.bool_ "numpy.bool_") |
  | [`float`](../../python/builtins/functions.md#float "(in Python v3.15)") | [`float64`](arrays.scalars.md#numpy.float64 "numpy.float64") |
  | [`complex`](../../python/builtins/functions.md#complex "(in Python v3.15)") | [`complex128`](arrays.scalars.md#numpy.complex128 "numpy.complex128") |
  | [`bytes`](../../python/builtins/stdtypes.md#bytes "(in Python v3.15)") | [`bytes_`](arrays.scalars.md#numpy.bytes_ "numpy.bytes_") |
  | [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)") | [`str_`](arrays.scalars.md#numpy.str_ "numpy.str_") |
  | [`memoryview`](../../python/builtins/stdtypes.md#memoryview "(in Python v3.15)") | [`void`](arrays.scalars.md#numpy.void "numpy.void") |
  | (그 밖의 모든 것) | [`object_`](arrays.scalars.md#numpy.object_ "numpy.object_") |

  `str_`은 UCS4로 인코딩된 유니코드 문자열에 해당합니다.

  예

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype(float)   # Python-compatible floating-point number
  >>> dt = np.dtype(int)     # Python-compatible integer
  >>> dt = np.dtype(object)  # Python object
  ```

  참고

  그 밖의 모든 타입은 편의상 `object_`에 매핑됩니다. 코드는 향후 이러한 타입이 특정한 (새) dtype에 매핑될 수 있음을 예상해야 합니다.

**`.dtype`이 있는 타입**
  `dtype` 어트리뷰트가 있는 모든 타입 객체입니다. 이 어트리뷰트에 접근하여 그대로 사용합니다. 어트리뷰트는 dtype 객체로 변환할 수 있는 것을 반환해야 합니다.

여러 종류의 문자열을 변환할 수 있습니다. 인식되는 문자열 앞에 `'>'`([빅 엔디언](../glossary.md#term-big-endian)), `'<'`([리틀 엔디언](../glossary.md#term-little-endian)) 또는 `'='`(하드웨어 네이티브, 기본값)을 붙여 바이트 순서를 지정할 수 있습니다.

**한 글자 문자열**
  각 내장 데이터 타입에는 이를 고유하게 식별하는 문자 코드(갱신된 Numeric 타입 코드)가 있습니다.

  예

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype('b')  # byte, native byte order
  >>> dt = np.dtype('>H') # big-endian unsigned short
  >>> dt = np.dtype('<f') # little-endian single-precision float
  >>> dt = np.dtype('d')  # double-precision floating-point number
  ```

**배열 프로토콜 타입 문자열([배열 인터페이스 프로토콜](arrays.interface.md#arrays-interface) 참고)**
  첫 번째 문자는 데이터의 종류를 지정하고 나머지 문자는 항목당 바이트 수를 지정합니다. 단, 유니코드의 경우에는 문자 수로 해석되며, 불리언을 나타내는 `b1`도 예외입니다. 항목 크기는 기존 타입에 대응해야 하며, 그렇지 않으면 오류가 발생합니다. 지원되는 종류는 다음과 같습니다.

  |  |  |
  | --- | --- |
  | `'?'` | 불리언 |
  | `'b'` | (부호 있는) byte |
  | `'B'` | 부호 없는 byte |
  | `'h'` | (부호 있는) short |
  | `'H'` | unsigned short |
  | `'i'` | (부호 있는) 정수 |
  | `'I'` | 부호 없는 정수 |
  | `'l'` | (부호 있는) long 정수 |
  | `'L'` | 부호 없는 long 정수 |
  | `'q'` | (부호 있는) long long 정수 |
  | `'Q'` | 부호 없는 long long 정수 |
  | `'f'` | 단정밀도 |
  | `'F'` | 복소수 단정밀도 |
  | `'d'` | 배정밀도 |
  | `'D'` | 복소수 배정밀도 |
  | `'g'` | long 정밀도 |
  | `'G'` | 복소수 long double 정밀도 |
  | `'O'` | (Python) 객체 |
  | `'S'` | 0으로 종료되는 바이트(권장하지 않음) |
  | `'U'` | 유니코드 문자열 |
  | `'V'` | 원시 데이터([`void`](arrays.scalars.md#numpy.void "numpy.void")) |

  예

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype('i4')   # 32-bit signed integer
  >>> dt = np.dtype('f8')   # 64-bit floating-point number
  >>> dt = np.dtype('c16')  # 128-bit complex floating-point number
  >>> dt = np.dtype('S25')  # 25-length zero-terminated bytes
  >>> dt = np.dtype('U25')  # 25-character string
  ```

**쉼표로 구분된 필드가 있는 문자열**
  구조화된 데이터 타입의 형식을 지정하는 약식 표기로, 기본 형식들을 쉼표로 구분한 문자열입니다.

  이 맥락에서 기본 형식은 선택적인 형상 지정자 뒤에 배열 프로토콜 타입 문자열이 오는 것입니다. 형상의 차원이 둘 이상이면 괄호가 필요합니다. NumPy는 타입을 고유하게 식별할 수 있는 모든 문자열을 필드의 데이터 타입을 지정하는 데 사용할 수 있도록 형식의 변형을 허용합니다. 생성된 데이터 타입 필드의 이름은 `'f0'`, `'f1'`, …, `'f<N-1>'`이며, 여기서 N(>1)은 문자열에서 쉼표로 구분된 기본 형식의 수입니다. 선택적인 형상 지정자가 제공되면 대응하는 필드의 데이터 타입은 부분 배열을 설명합니다.

  예

  - 32비트 정수가 들어 있는 `f0`이라는 필드
  - 64비트 부동소수점 수의 2 x 3 부분 배열이 들어 있는 `f1`이라는 필드
  - 32비트 부동소수점 수가 들어 있는 `f2`라는 필드

    ```python
    >>> import numpy as np
    >>> dt = np.dtype("i4, (2,3)f8, f4")
    ```
  - 3자 문자열이 들어 있는 `f0`이라는 필드
  - 64비트 부호 없는 정수가 들어 있는 형상 (3,)의 부분 배열을 담은 `f1`이라는 필드
  - 10자 문자열이 들어 있는 3 x 4 부분 배열을 담은 `f2`라는 필드

    ```python
    >>> import numpy as np
    >>> dt = np.dtype("S3, 3u8, (3,4)S10")
    ```

**타입 문자열**
  NumPy dtype의 모든 문자열 이름입니다. 예를 들면 다음과 같습니다.

  예

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype('uint32')   # 32-bit unsigned integer
  >>> dt = np.dtype('float64')  # 64-bit floating-point number
  ```

**`(flexible_dtype, itemsize)`**
  첫 번째 인수는 크기가 0인 유연한 데이터 타입 객체로 변환되는 객체여야 하고, 두 번째 인수는 원하는 itemsize를 제공하는 정수입니다.

  예

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype((np.void, 10))  # 10-byte wide data block
  >>> dt = np.dtype(('U', 10))   # 10-character unicode string
  ```

**`(fixed_dtype, shape)`**
  첫 번째 인수는 고정 크기 데이터 타입 객체로 변환할 수 있는 모든 객체입니다. 두 번째 인수는 이 타입의 원하는 형상입니다. 형상 매개변수가 1이면 데이터 타입 객체는 예전에는 고정 dtype과 동등했습니다. 이 동작은 NumPy 1.17부터 사용 중단되었으며 향후 오류를 발생시킬 것입니다. *shape*가 튜플이면 새 dtype은 주어진 형상의 부분 배열을 정의합니다.

  예

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype((np.int32, (2,2)))          # 2 x 2 integer sub-array
  >>> dt = np.dtype(('i4, (2,3)f8, f4', (2,3))) # 2 x 3 structured sub-array
  ```

**`[(field_name, field_dtype, field_shape), ...]`**
  *obj*는 각 필드를 길이 2 또는 3의 튜플로 설명하는 필드의 리스트여야 합니다. ([`__array_interface__`](arrays.interface.md#object.__array_interface__ "object.__array_interface__") 어트리뷰트의 `descr` 항목과 동등합니다.)

  첫 번째 요소인 *field_name*은 필드 이름입니다(`''`이면 표준 필드 이름 `'f#'`이 할당됩니다). 필드 이름은 문자열의 2-튜플일 수도 있습니다. 이때 첫 번째 문자열은 “제목”(임의의 문자열이나 유니코드 문자열일 수 있음) 또는 임의의 객체일 수 있는 필드의 메타데이터이고, 두 번째 문자열은 유효한 Python 식별자여야 하는 “이름”입니다.

  두 번째 요소인 *field_dtype*은 데이터 타입으로 해석할 수 있는 것이면 무엇이든 될 수 있습니다.

  선택적인 세 번째 요소 *field_shape*에는 이 필드가 두 번째 요소의 데이터 타입으로 이루어진 배열을 나타내는 경우의 형상이 들어 있습니다. 세 번째 인수가 1인 3-튜플은 2-튜플과 동등합니다.

  이 방식은 [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 생성자에서 *align*을 받지 않습니다. 배열 인터페이스 설명이 모든 메모리를 설명한다고 가정하기 때문입니다.

  예

  필드 `big`(빅 엔디언 32비트 정수)과 `little`(리틀 엔디언 32비트 정수)을 가진 데이터 타입:

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype([('big', '>i4'), ('little', '<i4')])
  ```

  각각 부호 없는 8비트 정수인 필드 `R`, `G`, `B`, `A`를 가진 데이터 타입:

  ```python
  >>> dt = np.dtype([('R','u1'), ('G','u1'), ('B','u1'), ('A','u1')])
  ```

**`{'names': ..., 'formats': ..., 'offsets': ..., 'titles': ..., 'itemsize': ...}`**
  이 방식에는 필수 키 두 개와 선택적 키 세 개가 있습니다. *names*와 *formats* 키는 필수입니다. 각각의 값은 필드 이름과 필드 형식이 들어 있는, 길이가 같은 리스트입니다. 필드 이름은 문자열이어야 하고 필드 형식은 [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 생성자가 받는 모든 객체일 수 있습니다.

  선택적 키 *offsets*와 *titles*를 제공하는 경우 각각의 값은 *names* 및 *formats* 리스트와 길이가 같은 리스트여야 합니다. *offsets* 값은 각 필드의 바이트 오프셋([`ctypes.c_int`](../../python/library/ctypes.md#ctypes.c_int "(in Python v3.15)")로 제한됨) 리스트이고, *titles* 값은 각 필드의 제목 리스트입니다(해당 필드에 제목이 필요 없으면 `None`을 사용할 수 있습니다). *titles*는 어떤 객체든 될 수 있지만, [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)") 객체이면 제목을 키로 하는 또 다른 항목이 필드 딕셔너리에 추가됩니다. 이 항목은 같은 필드 튜플을 참조하며, 그 튜플에는 제목이 추가적인 튜플 멤버로 들어 있습니다.

  *itemsize* 키를 사용하면 dtype의 전체 크기를 설정할 수 있으며, 모든 필드가 dtype 안에 들어갈 만큼 충분히 큰 정수여야 합니다. 구성되는 dtype이 정렬된 것이면 *itemsize*는 구조체 정렬로 나누어떨어져야 하기도 합니다. dtype의 전체 *itemsize*는 [`ctypes.c_int`](../../python/library/ctypes.md#ctypes.c_int "(in Python v3.15)")로 제한됩니다.

  예

  각각 8비트 부호 없는 정수인 필드 `r`, `g`, `b`, `a`를 가진 데이터 타입:

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype({'names': ['r','g','b','a'],
  ...                'formats': [np.uint8, np.uint8, np.uint8, np.uint8]})
  ```

  (주어진 제목이 붙은) 필드 `r`과 `b`를 가진 데이터 타입. 둘 다 8비트 부호 없는 정수이며, 첫 번째는 필드 시작에서 바이트 위치 0에, 두 번째는 위치 2에 있습니다:

  ```python
  >>> dt = np.dtype({'names': ['r','b'], 'formats': ['u1', 'u1'],
  ...                'offsets': [0, 2],
  ...                'titles': ['Red pixel', 'Blue pixel']})
  ```

**`{'field1': ..., 'field2': ..., ...}`**
  이 사용법은 다른 딕셔너리 기반 구성 방법과 혼동될 수 있으므로 권장하지 않습니다. ‘names’라는 필드와 ‘formats’라는 필드가 있으면 충돌이 발생합니다.

  이 방식을 사용하면 데이터 타입 객체의 [`fields`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.fields.html#numpy.dtype.fields "(numpyref에서)") 어트리뷰트를 전달할 수 있습니다.

  *obj*에는 `(data-type, offset)` 또는 `(data-type, offset, title)` 튜플을 가리키는 문자열 또는 유니코드 키가 들어 있어야 합니다.

  예

  필드 `col1`(바이트 위치 0의 10자 문자열), `col2`(바이트 위치 10의 32비트 부동소수점), `col3`(바이트 위치 14의 정수)을 담은 데이터 타입:

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype({'col1': ('U10', 0), 'col2': (np.float32, 10),
  ...                'col3': (int, 14)})
  ```

**`(base_dtype, new_dtype)`**
  NumPy 1.7 이상에서는 이 형태를 사용하여 *base_dtype*을 구조화된 dtype으로 해석할 수 있습니다. 이 dtype으로 만든 배열의 기저 dtype은 *base_dtype*이지만, 필드와 플래그는 *new_dtype*에서 가져옵니다. 이는 [레코드 배열](arrays.classes.md#arrays-classes-rec)에서 하는 것처럼 사용자 정의 구조화된 dtype을 만드는 데 유용합니다.

  이 형태를 사용하면 C의 ‘union’ 타입처럼 기능하는, 필드가 겹치는 구조체 dtype을 지정할 수도 있습니다. 그러나 이 사용법은 권장하지 않으며 union 메커니즘을 사용하는 것이 좋습니다.

  두 인수 모두 전체 크기가 같은 데이터 타입 객체로 변환할 수 있어야 합니다.

  예

  32비트 정수. 처음 두 바이트는 필드 `real`을 통해, 다음 두 바이트는 필드 `imag`를 통해 정수로 해석됩니다.

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> dt = np.dtype((np.int32,{'real':(np.int16, 0),'imag':(np.int16, 2)}))
  ```

  8비트 정수를 담은 형상 `(4,)`의 하위 배열로 구성된 것으로 해석되는 32비트 정수:

  ```python
  >>> dt = np.dtype((np.int32, (np.int8, 4)))
  ```

  정수의 4바이트를 네 개의 부호 없는 정수로 해석하는 필드 `r`, `g`, `b`, `a`를 담은 32비트 정수:

  ```python
  >>> dt = np.dtype(('i4', [('r','u1'),('g','u1'),('b','u1'),('a','u1')]))
  ```

## 데이터 타입 검사하기

특정 데이터 타입인지 검사할 때는 `==` 비교를 사용합니다.

예

```python
>>> import numpy as np
```

```python
>>> a = np.array([1, 2], dtype=np.float32)
>>> a.dtype == np.float32
True
```

Python 타입과 달리 `is`를 사용한 비교는 사용해서는 안 됩니다.

첫째, NumPy는 데이터 타입 지정([`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 생성자에 전달할 수 있는 모든 것)을 데이터 타입 객체 자체와 동등한 것으로 취급합니다. 이 동등성은 `is`가 아니라 `==`를 통해서만 처리할 수 있습니다.

예

[`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 객체는 자신과 동등한 모든 데이터 타입 지정과 같습니다.

```python
>>> import numpy as np
```

```python
>>> a = np.array([1, 2], dtype=np.float64)
>>> a.dtype == np.dtype(np.float64)
True
>>> a.dtype == np.float64
True
>>> a.dtype == float
True
>>> a.dtype == "float64"
True
>>> a.dtype == "d"
True
```

둘째, 데이터 타입 객체가 싱글턴이라는 보장이 없습니다.

예

데이터 타입 객체는 싱글턴일 수도 있고 아닐 수도 있으므로 `is`를 사용하지 마십시오.

```python
>>> import numpy as np
```

```python
>>> np.dtype(float) is np.dtype(float)
True
>>> np.dtype([('a', float)]) is np.dtype([('a', float)])
False
```

## [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)")

NumPy 데이터 타입 설명은 [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 클래스의 인스턴스입니다.

### 어트리뷰트

데이터의 타입은 다음 [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 어트리뷰트로 설명됩니다.

|  |  |
| --- | --- |
| [`dtype.type`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.type.html#numpy.dtype.type "(numpyref에서)") |  |
| [`dtype.kind`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.kind.html#numpy.dtype.kind "(numpyref에서)") | 데이터의 일반적인 종류를 식별하는 문자 코드('biufcmMOSTUV' 중 하나)입니다. |
| [`dtype.char`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.char.html#numpy.dtype.char "(numpyref에서)") | 21개의 서로 다른 내장 타입 각각에 대한 고유한 문자 코드입니다. |
| [`dtype.num`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.num.html#numpy.dtype.num "(numpyref에서)") | 21개의 서로 다른 내장 타입 각각에 대한 고유한 번호입니다. |
| [`dtype.str`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.str.html#numpy.dtype.str "(numpyref에서)") | 이 데이터 타입 객체의 배열 프로토콜 typestring입니다. |

데이터의 크기는 다음 어트리뷰트로 설명됩니다.

|  |  |
| --- | --- |
| [`dtype.name`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.name.html#numpy.dtype.name "(numpyref에서)") | 이 데이터 타입의 비트 폭 이름입니다. |
| [`dtype.itemsize`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.itemsize.html#numpy.dtype.itemsize "(numpyref에서)") | 이 데이터 타입 객체의 요소 크기입니다. |

이 데이터의 엔디언은 다음과 같습니다.

|  |  |
| --- | --- |
| [`dtype.byteorder`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.byteorder.html#numpy.dtype.byteorder "(numpyref에서)") | 이 데이터 타입 객체의 바이트 순서를 나타내는 문자입니다. |

[구조화된 데이터 타입](../glossary.md#term-structured-data-type)의 하위 데이터 타입에 대한 정보는 다음과 같습니다.

|  |  |
| --- | --- |
| [`dtype.fields`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.fields.html#numpy.dtype.fields "(numpyref에서)") | 이 데이터 타입에 정의된 이름 있는 필드의 딕셔너리 또는 `None`입니다. |
| [`dtype.names`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.names.html#numpy.dtype.names "(numpyref에서)") | 필드 이름의 순서 있는 리스트이며, 필드가 없으면 `None`입니다. |

부분 배열을 설명하는 데이터 타입의 경우 다음과 같습니다.

|  |  |
| --- | --- |
| [`dtype.subdtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.subdtype.html#numpy.dtype.subdtype "(numpyref에서)") | 이 [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)")이 부분 배열을 설명하면 튜플 `(item_dtype, shape)`이고, 그렇지 않으면 None입니다. |
| [`dtype.shape`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.shape.html#numpy.dtype.shape "(numpyref에서)") | 이 데이터 타입이 부분 배열을 설명하면 부분 배열의 형상 튜플이고, 그렇지 않으면 `()`입니다. |

추가 정보를 제공하는 어트리뷰트는 다음과 같습니다.

|  |  |
| --- | --- |
| [`dtype.hasobject`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.hasobject.html#numpy.dtype.hasobject "(numpyref에서)") | 이 dtype의 필드나 하위 dtype에 참조 카운트되는 객체가 있는지를 나타내는 불리언입니다. |
| [`dtype.flags`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.flags.html#numpy.dtype.flags "(numpyref에서)") | 이 데이터 타입을 어떻게 해석해야 하는지 설명하는 비트 플래그입니다. |
| [`dtype.isbuiltin`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.isbuiltin.html#numpy.dtype.isbuiltin "(numpyref에서)") | 이 dtype이 내장 dtype과 어떤 관계인지 나타내는 정수입니다. |
| [`dtype.isnative`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.isnative.html#numpy.dtype.isnative "(numpyref에서)") | 이 dtype의 바이트 순서가 플랫폼의 네이티브 순서인지를 나타내는 불리언입니다. |
| [`dtype.descr`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.descr.html#numpy.dtype.descr "(numpyref에서)") | 데이터 타입의 *__array_interface__* 설명입니다. |
| [`dtype.alignment`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.alignment.html#numpy.dtype.alignment "(numpyref에서)") | 컴파일러에 따라 이 데이터 타입에 필요한 정렬(바이트)입니다. |
| [`dtype.base`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.base.html#numpy.dtype.base "(numpyref에서)") | 차원이나 형상과 관계없이 부분 배열의 기본 요소에 대한 dtype을 반환합니다. |

사용자가 첨부한 메타데이터는 다음과 같습니다.

|  |  |
| --- | --- |
| [`dtype.metadata`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.metadata.html#numpy.dtype.metadata "(numpyref에서)") | `None` 또는 메타데이터의 읽기 전용 딕셔너리(mappingproxy)입니다. |

### 메서드

데이터 타입에는 바이트 순서를 변경하기 위한 다음 메서드가 있습니다.

|  |  |
| --- | --- |
| [`dtype.newbyteorder`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.newbyteorder.html#numpy.dtype.newbyteorder "(numpyref에서)")([new_order]) | 바이트 순서가 다른 새 dtype을 반환합니다. |

다음 메서드는 pickle 프로토콜을 구현합니다.

|  |  |
| --- | --- |
| [`dtype.__reduce__`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.__reduce__.html#numpy.dtype.__reduce__ "(numpyref에서)") | pickle을 위한 헬퍼입니다. |
| [`dtype.__setstate__`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.__setstate__.html#numpy.dtype.__setstate__ "(numpyref에서)") |  |

타입 지정을 위한 유틸리티 메서드:

|  |  |
| --- | --- |
| [`dtype.__class_getitem__`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.__class_getitem__.html#numpy.dtype.__class_getitem__ "(numpyref에서)")(item, /) | [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)") 타입에 대한 매개변수화된 래퍼를 반환합니다. |

비교 연산은 다음과 같습니다.

|  |  |
| --- | --- |
| [`dtype.__ge__`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.__ge__.html#numpy.dtype.__ge__ "(numpyref에서)")(value, /) | self>=value를 반환합니다. |
| [`dtype.__gt__`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.__gt__.html#numpy.dtype.__gt__ "(numpyref에서)")(value, /) | self>value를 반환합니다. |
| [`dtype.__le__`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.__le__.html#numpy.dtype.__le__ "(numpyref에서)")(value, /) | self<=value를 반환합니다. |
| [`dtype.__lt__`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.__lt__.html#numpy.dtype.__lt__ "(numpyref에서)")(value, /) | self<value를 반환합니다. |
