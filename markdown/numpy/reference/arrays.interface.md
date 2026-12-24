<!-- 원문: https://numpy.org/doc/stable/reference/arrays.interface.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 배열 인터페이스 프로토콜

참고

이 페이지에서는 다른 C 확장에서 NumPy 배열의 내용에 접근하기 위한 NumPy 고유의 API를 설명합니다. [**PEP 3118**](https://peps.python.org/pep-3118/)(`개정된 버퍼 프로토콜`)은 모든 확장 모듈이 사용할 수 있는 비슷한 표준화된 API를 도입합니다. [Cython](https://cython.org/)의 버퍼 배열 지원은 [**PEP 3118**](https://peps.python.org/pep-3118/) API를 사용합니다. [Cython NumPy 튜토리얼](https://github.com/cython/cython/wiki/tutorials-numpy)을 참고하세요.

**버전:**
  3

배열 인터페이스(배열 프로토콜이라고도 함)는 배열과 유사한 Python 객체들이 가능할 때마다 서로의 데이터 버퍼를 지능적으로 재사용할 수 있는 수단으로 2005년에 만들어졌습니다. 동질적인 N차원 배열 인터페이스는 객체들이 N차원 배열의 메모리와 정보를 공유하기 위한 기본 메커니즘입니다. 이 인터페이스는 두 개의 어트리뷰트를 사용하는 Python 측과 C 측으로 이루어집니다. 응용 코드에서 N차원 배열로 간주되기를 바라는 객체는 이 어트리뷰트 중 적어도 하나를 지원해야 합니다. 응용 코드에서 N차원 배열을 지원하려는 객체는 이 어트리뷰트 중 적어도 하나를 찾아 제공된 정보를 적절히 사용해야 합니다.

이 인터페이스는 배열의 각 항목이 같은 “타입”을 가진다는 의미에서 동질적인 배열을 설명합니다. 이 타입은 매우 단순할 수도 있고, 상당히 임의적이고 복잡한 C와 유사한 구조체일 수도 있습니다.

이 인터페이스를 사용하는 방법에는 Python 측과 C 측의 두 가지가 있습니다. 둘은 별개의 어트리뷰트입니다.

## Python 측

인터페이스에 대한 이 방식은 객체에 [`__array_interface__`](#object.__array_interface__ "object.__array_interface__") 어트리뷰트가 있는 것으로 이루어집니다.

**object.__array_interface__**
  항목의 딕셔너리입니다(필수 3개, 선택 5개). 딕셔너리의 선택적 키를 제공하지 않으면 암시된 기본값이 사용됩니다.

  키는 다음과 같습니다.

  **shape (필수)**
    요소가 각 차원의 배열 크기인 튜플입니다. 각 항목은 정수(Python [`int`](../../python/builtins/functions.md#int "(in Python v3.15)"))입니다. 이 정수는 플랫폼의 `int`나 `long`이 담을 수 있는 것보다 클 수 있습니다(Python [`int`](../../python/builtins/functions.md#int "(in Python v3.15)")는 C `long`입니다). 이를 적절히 처리하는 것은 이 어트리뷰트를 사용하는 코드의 몫입니다. 오버플로가 가능할 때 오류를 발생시키거나, 형상의 C 타입으로 `long long`을 사용하면 됩니다.

  **typestr (필수)**
    동질적인 배열의 기본 타입을 제공하는 문자열입니다. 기본 문자열 형식은 세 부분으로 이루어집니다. 데이터의 바이트 순서를 설명하는 문자(`<`: 리틀 엔디언, `>`: 빅 엔디언, `|`: 관련 없음), 배열의 기본 타입을 제공하는 문자 코드, 그리고 타입이 사용하는 바이트 수를 제공하는 정수입니다.

    기본 타입 문자 코드는 다음과 같습니다.

    |  |  |
    | --- | --- |
    | `t` | 비트 필드(뒤따르는 정수는 비트 필드의 비트 수를 나타냅니다). |
    | `b` | 불리언(모든 값이 `True` 또는 `False`뿐인 정수 타입) |
    | `i` | 정수 |
    | `u` | 부호 없는 정수 |
    | `f` | 부동소수점 |
    | `c` | 복소 부동소수점 |
    | `m` | 시간 간격 |
    | `M` | 날짜/시간 |
    | `O` | 객체(즉, 메모리에 `PyObject`에 대한 포인터가 들어 있음) |
    | `S` | 문자열(고정 길이 char 시퀀스) |
    | `U` | 유니코드(고정 길이 `Py_UCS4` 시퀀스) |
    | `V` | 기타(void *, 각 항목은 고정 크기의 메모리 조각) |

  **descr (선택)**
    동질적인 배열의 각 항목에 대한 메모리 레이아웃을 더 자세히 설명하는 튜플의 리스트입니다. 리스트의 각 튜플에는 두 개 또는 세 개의 요소가 있습니다. 보통 이 어트리뷰트는 *typestr*이 `V[0-9]+`일 때 사용되지만, 필수 조건은 아닙니다. 유일한 요구 사항은 *typestr* 키에 표현된 바이트 수가 여기에 표현된 총 바이트 수와 같아야 한다는 것입니다. 배열 요소를 이루는, C와 유사한 구조체의 설명을 지원하려는 것이 그 취지입니다. 리스트의 각 튜플의 요소는 다음과 같습니다.

    1. 데이터 타입의 이 부분과 연관된 이름을 제공하는 문자열입니다. `('full name', 'basic_name')` 튜플일 수도 있으며, 여기서 basic name은 필드의 전체 이름을 나타내는 유효한 Python 변수 이름입니다.
    2. *typestr*에서와 같은 기본 타입 설명 문자열 또는 (중첩된 구조화된 타입의 경우) 또 다른 리스트
    3. 구조의 이 부분을 몇 번 반복해야 하는지 제공하는 선택적인 형상 튜플입니다. 이것이 주어지지 않으면 반복이 없는 것으로 가정합니다. 이 범용 인터페이스를 사용하면 매우 복잡한 구조를 설명할 수 있습니다. 그러나 배열의 각 요소는 여전히 같은 데이터 타입이라는 점에 유의하세요. 이 인터페이스를 사용하는 몇 가지 예가 아래에 나와 있습니다.

    **기본값**: `[('', typestr)]`

  **data**
    첫 번째 인수가 배열 내용을 저장하는 데이터 영역을 가리키는 [Python 정수](https://docs.python.org/3.15/c-api/long.html "(in Python v3.15)")인 2-튜플입니다.

    참고

    `PyLong_From*`이나 Cython, pybind11 같은 고수준 바인딩을 통해 C/C++에서 변환할 때는 비트 수가 충분히 큰 정수를 사용해야 합니다.

    이 포인터는 데이터의 첫 번째 요소를 가리켜야 합니다(다시 말해 이 경우 오프셋은 항상 무시됩니다). 튜플의 두 번째 항목은 읽기 전용 플래그입니다(true는 데이터 영역이 읽기 전용이라는 뜻입니다).

    이 어트리뷰트는 데이터를 공유하는 데 사용될 [버퍼 인터페이스](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects "(in Python v3.15)")를 노출하는 객체일 수도 있습니다. 이 키가 `None`이면 메모리 공유는 객체 자체의 버퍼 인터페이스를 통해 이루어집니다. 이 경우 offset 키를 사용하여 버퍼의 시작을 나타낼 수 있습니다. 메모리 영역을 안전하게 유지하려면 새 객체가 배열 인터페이스를 노출하는 객체에 대한 참조를 저장해야 합니다.

    > 참고
    >
    > 이 필드를 지정하지 않으면 “스칼라” 경로를 사용하게 되는데, 알려진 사용자가 없으므로 향후 제거할 수 있습니다. 이 경우 NumPy는 원래 객체를 스칼라로 배열에 할당합니다.
    >
    > 버전 2.4에서 변경: NumPy 2.4 이전에는 `NULL` 포인터가 문서화되지 않은 “스칼라” 경로를 사용했으므로 보통 받아들여지지 않았습니다(그리고 일부 경로에서는 충돌을 일으켰습니다). NumPy 2.4 이후에는 `NULL`이 받아들여지지만, NumPy는 배열을 위해 1바이트 크기의 메모리를 새로 할당합니다.

  **strides (선택)**
    C 스타일의 연속 배열을 나타내는 `None`이거나, 대응하는 차원에서 다음 배열 요소로 건너뛰는 데 필요한 바이트 수를 제공하는 스트라이드의 튜플입니다. 각 항목은 정수(Python [`int`](../../python/builtins/functions.md#int "(in Python v3.15)"))여야 합니다. shape와 마찬가지로 값이 C `int`나 `long`으로 표현할 수 있는 것보다 클 수 있습니다. 호출하는 코드는 오류를 발생시키거나 C에서 `long long`을 사용하여 이를 적절히 처리해야 합니다. 기본값은 C 스타일의 연속 메모리 버퍼를 뜻하는 `None`입니다. 이 모델에서는 배열의 마지막 차원이 가장 빠르게 변합니다. 예를 들어 배열 항목의 길이가 8바이트이고 형상이 `(10, 20, 30)`인 객체의 기본 스트라이드 튜플은 `(4800, 240, 8)`입니다.

    **기본값**: `None`(C 스타일 연속)

  **mask (선택)**
    `None` 또는 배열 인터페이스를 노출하는 객체입니다. 마스크 배열의 모든 요소는 이 배열의 어떤 요소가 유효한지를 나타내는 참 또는 참이 아님으로만 해석해야 합니다. 이 객체의 형상은 원래 배열의 형상으로 *“브로드캐스팅 가능”*해야 합니다.

    **기본값**: `None`(모든 배열 값이 유효함)

  **offset (선택)**
    배열 데이터 영역 안의 정수 오프셋입니다. 데이터가 `None`이거나 [`memoryview`](../../python/builtins/stdtypes.md#memoryview "(in Python v3.15)") 객체를 반환하는 경우에만 사용할 수 있습니다.

    **기본값**: `0`.

  **version (필수)**
    인터페이스의 버전을 나타내는 정수입니다(즉, 이 버전에서는 3). 이것을 사용하여 인터페이스의 향후 버전을 노출하는 객체를 무효화하지 않도록 주의하세요.

## C 구조체 접근

배열 인터페이스에 대한 이 방식을 사용하면 어트리뷰트 조회 한 번과 잘 정의된 C 구조체만으로 배열에 더 빠르게 접근할 수 있습니다.

**object.__array_struct__**
  `pointer` 멤버에 채워진 [`PyArrayInterface`](c-api/types-and-structures.md#c.PyArrayInterface "PyArrayInterface") 구조체에 대한 포인터가 들어 있는 `PyCapsule`입니다. 구조체를 위한 메모리는 동적으로 만들어지며 `PyCapsule`도 적절한 소멸자와 함께 만들어지므로, 이 어트리뷰트를 가져온 쪽은 작업이 끝나면 이 어트리뷰트가 반환한 객체에 `Py_DECREF`를 적용하기만 하면 됩니다. 또한 데이터를 복사해 내거나, 데이터가 해제되지 않도록 이 어트리뷰트를 노출하는 객체에 대한 참조를 유지해야 합니다. [`__array_struct__`](#object.__array_struct__ "object.__array_struct__") 인터페이스를 노출하는 객체는 다른 객체가 자신을 참조하고 있으면 메모리를 재할당해서도 안 됩니다.

[`PyArrayInterface`](c-api/types-and-structures.md#c.PyArrayInterface "PyArrayInterface") 구조체는 `numpy/ndarrayobject.h`에 다음과 같이 정의되어 있습니다:

```python
typedef struct {
  int two;              /* contains the integer 2 -- simple sanity check */
  int nd;               /* number of dimensions */
  char typekind;        /* kind in array --- character code of typestr */
  int itemsize;         /* size of each element */
  int flags;            /* flags indicating how the data should be interpreted */
                        /*   must set ARR_HAS_DESCR bit to validate descr */
  Py_ssize_t *shape;    /* A length-nd array of shape information */
  Py_ssize_t *strides;  /* A length-nd array of stride information */
  void *data;           /* A pointer to the first element of the array */
  PyObject *descr;      /* NULL or data-description (same as descr key
                                of __array_interface__) -- must set ARR_HAS_DESCR
                                flag or this will be ignored. */
} PyArrayInterface;
```

flags 멤버는 데이터를 어떻게 해석해야 하는지 나타내는 5비트와 인터페이스를 어떻게 해석해야 하는지 나타내는 1비트로 구성될 수 있습니다. 데이터 비트는 [`NPY_ARRAY_C_CONTIGUOUS`](c-api/array.md#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS")(0x1), [`NPY_ARRAY_F_CONTIGUOUS`](c-api/array.md#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS")(0x2), [`NPY_ARRAY_ALIGNED`](c-api/array.md#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED")(0x100), [`NPY_ARRAY_NOTSWAPPED`](c-api/array.md#c.NPY_ARRAY_NOTSWAPPED "NPY_ARRAY_NOTSWAPPED")(0x200), [`NPY_ARRAY_WRITEABLE`](c-api/array.md#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE")(0x400)입니다. 마지막 플래그 [`NPY_ARR_HAS_DESCR`](#c.NPY_ARR_HAS_DESCR "NPY_ARR_HAS_DESCR")(0x800)은 이 구조체에 arrdescr 필드가 있는지 여부를 나타냅니다. 이 플래그가 없으면 이 필드에 접근해서는 안 됩니다.

**NPY_ARR_HAS_DESCR**

2006년 6월 16일부터 새로 추가:

과거에는 대부분의 구현이 인터페이스를 노출하는 객체에 대한 포인터를 담는 데 `PyCObject`(현재의 `PyCapsule`) 자체의 `desc` 멤버를 사용했습니다(이를 위에 나온 [`PyArrayInterface`](c-api/types-and-structures.md#c.PyArrayInterface "PyArrayInterface") 구조체의 “descr” 멤버와 혼동하지 마세요. 둘은 별개입니다). 이제 이것은 인터페이스의 명시적인 부분입니다. `PyCapsule`을 반환하기 전에 반드시 객체에 대한 참조를 얻고 `PyCapsule_SetContext`를 호출하며, 이 참조를 decref하도록 소멸자를 설정하세요.

참고

[`__array_struct__`](#object.__array_struct__ "object.__array_struct__")는 레거시로 간주되며 새 코드에 사용해서는 안 됩니다. 대신 [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html "(in Python v3.15)")이나 DLPack 프로토콜 [`numpy.from_dlpack`](https://numpy.org/doc/2.5/reference/generated/numpy.from_dlpack.html#numpy.from_dlpack "(numpyref에서)")을 사용하세요.

## 타입 설명 예

명확하게 하기 위해 타입 설명과 이에 대응하는 [`__array_interface__`](#object.__array_interface__ "object.__array_interface__") ‘descr’ 항목의 몇 가지 예를 제공하는 것이 유용합니다. 이 예들을 제공해 준 Scott Gilbert에게 감사드립니다.

모든 경우에 ‘descr’ 키는 선택 사항이지만, 물론 다양한 응용에서 중요할 수 있는 더 많은 정보를 제공합니다:

```python
* Float data
    typestr == '>f4'
    descr == [('','>f4')]

* Complex double
    typestr == '>c8'
    descr == [('real','>f4'), ('imag','>f4')]

* RGB Pixel data
    typestr == '|V3'
    descr == [('r','|u1'), ('g','|u1'), ('b','|u1')]

* Mixed endian (weird but could happen).
    typestr == '|V8' (or '>u8')
    descr == [('big','>i4'), ('little','<i4')]

* Nested structure
    struct {
        int ival;
        struct {
            unsigned short sval;
            unsigned char bval;
            unsigned char cval;
        } sub;
    }
    typestr == '|V8' (or '<u8' if you want)
    descr == [('ival','<i4'), ('sub', [('sval','<u2'), ('bval','|u1'), ('cval','|u1') ]) ]

* Nested array
    struct {
        int ival;
        double data[16*4];
    }
    typestr == '|V516'
    descr == [('ival','>i4'), ('data','>f8',(16,4))]

* Padded structure
    struct {
        int ival;
        double dval;
    }
    typestr == '|V16'
    descr == [('ival','>i4'),('','|V4'),('dval','>f8')]
```

이 인터페이스를 사용하여 어떤 구조화된 타입이든 설명할 수 있다는 것이 분명할 것입니다.

## 배열 인터페이스(버전 2)와의 차이점

버전 2 인터페이스는 매우 비슷했습니다. 차이점은 대체로 미관상의 것이었습니다. 구체적으로는 다음과 같습니다.

1. PyArrayInterface 구조체의 끝에 descr 멤버가 없었습니다(따라서 ARR_HAS_DESCR 플래그도 없었습니다).
2. `__array_struct__`가 반환하는 `PyCapsule`의 `context` 멤버(이전에는 `PyCObject`의 `desc` 멤버)가 명시되지 않았습니다. 보통은 배열을 노출하는 객체였습니다(그래서 그 객체에 대한 참조를 유지하고 C 객체가 소멸될 때 해제할 수 있었습니다). 이제는 이 필드를 어떤 식으로든 소유 객체에 대한 참조를 담는 데 사용해야 한다는 것이 명시적인 요구 사항입니다.

   참고

   2020년 8월까지 여기에는 다음과 같이 적혀 있었습니다.

   > 이제 이것은 첫 번째 요소가 “PyArrayInterface Version #”이 들어 있는 문자열이고 두 번째 요소가 배열을 노출하는 객체인 튜플이어야 합니다.

   이 설계는 <<https://mail.python.org/pipermail/numpy-discussion/2006-June/020995.html>>에서 제안된 직후 거의 바로 철회되었습니다. 14년 동안 문서에는 반대로 적혀 있었지만, `__array_interface__` 캡슐이 이 튜플 내용을 담고 있다고 가정하는 것이 유효했던 적은 한 번도 없습니다.
3. `__array_interface__['data']`가 반환하는 튜플은 예전에는 16진 문자열이었습니다(지금은 정수 또는 긴 정수입니다).
4. `__array_interface__` 어트리뷰트가 없었고, 대신 `__array_interface__` 딕셔너리의 모든 키(version 제외)가 각각 자체 어트리뷰트였습니다. 따라서 Python 측 정보를 얻으려면 다음 어트리뷰트에 각각 접근해야 했습니다.

   - `__array_data__`
   - `__array_shape__`
   - `__array_strides__`
   - `__array_typestr__`
   - `__array_descr__`
   - `__array_offset__`
   - `__array_mask__`
