<!-- 원문: https://numpy.org/doc/stable/reference/c-api/types-and-structures.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Python 타입과 C 구조체

C 코드에는 몇 가지 새로운 타입이 정의되어 있습니다. 대부분은 Python에서 접근할 수 있지만, 일부는 용도가 제한적이어서 노출되지 않습니다. 모든 새 Python 타입에는 연결된 PyObject*가 있으며, 그 내부 구조에는 새 객체가 Python에서 어떻게 동작하는지 정의하는 “메서드 테이블”에 대한 포인터가 들어 있습니다. C 코드에서 Python 객체를 받으면 항상 `PyObject` 구조체에 대한 포인터를 얻습니다. `PyObject` 구조체는 매우 일반적이고 `PyObject_HEAD`만 정의하므로 그 자체로는 그다지 흥미롭지 않습니다. 그러나 객체마다 `PyObject_HEAD` 뒤에 더 많은 세부 정보가 들어 있습니다(다만 이에 접근하려면 올바른 타입으로 캐스팅하거나 접근자 함수 또는 매크로를 사용해야 합니다).

## 정의된 새 Python 타입

Python 타입은 C에서 Python의 클래스에 해당하는 기능을 합니다. 새 Python 타입을 만들면 Python에서 새로운 객체를 사용할 수 있게 됩니다. ndarray 객체는 C로 정의된 새 타입의 한 예입니다. C에서 새 타입은 기본적으로 다음 두 단계로 정의합니다.

1. `PyObject` 구조체 자체와 바이너리 호환되면서 해당 객체에 필요한 추가 정보를 담는 C 구조체(보통 이름은 `Py{Name}Object`)를 만듭니다.
2. (`PyObject` 구조체의 ob_type 멤버가 가리키는) `PyTypeObject` 테이블을 그 타입에 원하는 동작을 구현하는 함수의 포인터로 채웁니다.

Python 클래스의 동작을 정의하는 특수 메서드 이름 대신, 원하는 결과를 구현하는 함수를 가리키는 “함수 테이블”이 있습니다. PyTypeObject 자체는 동적이므로, C에서는 다른 C 타입으로부터 “하위 타입”을 만들 수 있고 Python에서는 서브클래스를 만들 수 있는 C 타입을 정의할 수 있습니다. 자식 타입은 부모의 어트리뷰트와 메서드를 상속합니다.

주요한 새 타입은 ndarray( [`PyArray_Type`](#c.PyArray_Type "PyArray_Type") )와 ufunc( [`PyUFunc_Type`](#c.PyUFunc_Type "PyUFunc_Type") ) 두 가지입니다. 보조 역할을 하는 타입으로 [`PyArrayIter_Type`](#c.PyArrayIter_Type "PyArrayIter_Type"), [`PyArrayMultiIter_Type`](#c.PyArrayMultiIter_Type "PyArrayMultiIter_Type"), [`PyArrayDescr_Type`](#c.PyArrayDescr_Type "PyArrayDescr_Type")이 더 있습니다. [`PyArrayIter_Type`](#c.PyArrayIter_Type "PyArrayIter_Type")은 ndarray의 평탄한 이터레이터(flat 어트리뷰트를 가져올 때 반환되는 객체)의 타입입니다. [`PyArrayMultiIter_Type`](#c.PyArrayMultiIter_Type "PyArrayMultiIter_Type")은 `broadcast`를 호출할 때 반환되는 객체의 타입입니다. 중첩된 시퀀스 모음에 대한 순회와 브로드캐스팅을 처리합니다. 또한 [`PyArrayDescr_Type`](#c.PyArrayDescr_Type "PyArrayDescr_Type")은 인스턴스가 데이터를 설명하는 데이터 타입 디스크립터 타입이며, [`PyArray_DTypeMeta`](#c.PyArray_DTypeMeta "PyArray_DTypeMeta")는 데이터 타입 디스크립터의 메타클래스입니다. 배열에 사용할 수 있는 각 기본 데이터 타입에 대응하는 새로운 Python 스칼라인 새 스칼라 배열 타입도 있습니다. 그 밖의 타입은 배열 스칼라가 실제 Python 타입의 계층 구조에 들어맞도록 하는 자리 표시자입니다. 마지막으로, NumPy 내장 데이터 타입에 대응하는 [`PyArray_DTypeMeta`](#c.PyArray_DTypeMeta "PyArray_DTypeMeta") 인스턴스도 공개되어 있습니다.

### PyArray_Type과 PyArrayObject

**PyTypeObject PyArray_Type**
  ndarray의 Python 타입은 [`PyArray_Type`](#c.PyArray_Type "PyArray_Type")입니다. C에서 모든 ndarray는 [`PyArrayObject`](#c.PyArrayObject "PyArrayObject") 구조체에 대한 포인터입니다. 이 구조체의 ob_type 멤버에는 [`PyArray_Type`](#c.PyArray_Type "PyArray_Type") 타입 객체에 대한 포인터가 들어 있습니다.

**type PyArrayObject**

**type NPY_AO**
  [`PyArrayObject`](#c.PyArrayObject "PyArrayObject") C 구조체에는 배열에 필요한 모든 정보가 들어 있습니다. ndarray(및 그 서브클래스)의 모든 인스턴스는 이 구조체를 가집니다. 향후 호환성을 위해 이 구조체의 멤버는 보통 제공되는 매크로로 접근해야 합니다. 더 짧은 이름이 필요하면 [`PyArrayObject`](#c.PyArrayObject "PyArrayObject")와 동등하게 정의된 [`NPY_AO`](#c.NPY_AO "NPY_AO")(사용 중단됨)를 쓸 수 있습니다. 구조체 필드에 직접 접근하는 것은 사용 중단되었습니다. 대신 `PyArray_*(arr)` 형태를 사용하세요. NumPy 1.20부터 이 구조체의 크기는 NumPy ABI의 일부로 간주되지 않습니다(멤버 목록 끝의 참고를 보세요).

  ```c
  typedef struct PyArrayObject {
      PyObject_HEAD
      char *data;
      int nd;
      npy_intp *dimensions;
      npy_intp *strides;
      PyObject *base;
      PyArray_Descr *descr;
      int flags;
      PyObject *weakreflist;
      /* version dependent private members */
  } PyArrayObject;
  ```

  **`PyObject_HEAD`**
    모든 Python 객체에 필요합니다. (적어도) 참조 횟수 멤버( `ob_refcnt` )와 타입 객체에 대한 포인터( `ob_type` )로 이루어집니다. (Python이 특별한 옵션으로 컴파일되었다면 다른 요소도 있을 수 있습니다. 자세한 내용은 Python 소스 트리의 Include/object.h를 참고하세요.) ob_type 멤버는 Python 타입 객체를 가리킵니다.

  **char *data**
    [`PyArray_DATA`](array.md#c.PyArray_DATA "PyArray_DATA")로 접근할 수 있는 이 데이터 멤버는 배열의 첫 번째 요소에 대한 포인터입니다. 이 포인터는 배열의 데이터 타입으로 다시 캐스팅할 수 있으며, 보통은 그렇게 해야 합니다.

  **int nd**
    이 배열의 차원 수를 나타내는 정수입니다. nd가 0이면 그 배열을 랭크 0 배열이라고 부르기도 합니다. 그런 배열은 차원과 스트라이드가 정의되지 않으며 접근할 수 없습니다. `ndarraytypes.h`에 정의된 매크로 [`PyArray_NDIM`](array.md#c.PyArray_NDIM "PyArray_NDIM")이 이 데이터 멤버를 가리킵니다. `NPY_MAXDIMS`는 차원 수를 제한하는 컴파일 시점 상수로 정의되어 있습니다. 이 값은 NumPy 2부터 64이며 그 전에는 32였습니다. 그러나 앞으로 이 제한을 없애고 싶을 수 있으므로, 이러한 상한에 의존하는 코드에서는 차원 수를 명시적으로 확인하는 것이 가장 좋습니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *dimensions**
    nd \(\geq\) 1인 경우 각 차원의 형상을 제공하는 정수 배열입니다. 정수는 항상 해당 플랫폼에서 포인터를 담을 만큼 크므로 차원 크기는 메모리에 의해서만 제한됩니다. [`PyArray_DIMS`](array.md#c.PyArray_DIMS "PyArray_DIMS")가 이 데이터 멤버와 연결된 매크로입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *strides**
    각 차원에서 다음 요소로 가기 위해 건너뛰어야 하는 바이트 수를 제공하는 정수 배열입니다. 매크로 [`PyArray_STRIDES`](array.md#c.PyArray_STRIDES "PyArray_STRIDES")와 연결되어 있습니다.

  **PyObject *base**
    [`PyArray_BASE`](array.md#c.PyArray_BASE "PyArray_BASE")가 가리키는 이 멤버는 이 배열과 관련된 다른 Python 객체에 대한 포인터를 담는 데 사용합니다. 다음 두 가지 사용 사례가 있습니다.

    - 이 배열이 자신의 메모리를 소유하지 않으면 base는 그 메모리를 소유한 Python 객체(다른 배열 객체일 수도 있음)를 가리킵니다.
    - 이 배열에 [`NPY_ARRAY_WRITEBACKIFCOPY`](array.md#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY") 플래그가 설정되어 있으면 이 배열은 “비정상(misbehaved)” 배열의 작업용 사본입니다.

    `PyArray_ResolveWritebackIfCopy`가 호출되면 base가 가리키는 배열이 이 배열의 내용으로 갱신됩니다.

  **[PyArray_Descr](#c.PyArray_Descr "PyArray_Descr") *descr**
    데이터 타입 디스크립터 객체에 대한 포인터입니다(아래 참고). 데이터 타입 디스크립터 객체는 메모리를 일반적으로 설명할 수 있게 하는 새 내장 타입의 인스턴스입니다. 지원하는 데이터 타입마다 디스크립터 구조체가 있습니다. 이 디스크립터 구조체에는 타입에 대한 유용한 정보와 특정 기능을 구현하는 함수 포인터 테이블에 대한 포인터가 들어 있습니다. 이름에서 알 수 있듯이 매크로 [`PyArray_DESCR`](array.md#c.PyArray_DESCR "PyArray_DESCR")과 연결되어 있습니다.

  **int flags**
    매크로 [`PyArray_FLAGS`](array.md#c.PyArray_FLAGS "PyArray_FLAGS")가 가리키는 이 데이터 멤버는 data가 가리키는 메모리를 어떻게 해석해야 하는지 나타내는 플래그를 표현합니다. 가능한 플래그는 [`NPY_ARRAY_C_CONTIGUOUS`](array.md#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS"), [`NPY_ARRAY_F_CONTIGUOUS`](array.md#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS"), [`NPY_ARRAY_OWNDATA`](array.md#c.NPY_ARRAY_OWNDATA "NPY_ARRAY_OWNDATA"), [`NPY_ARRAY_ALIGNED`](array.md#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED"), [`NPY_ARRAY_WRITEABLE`](array.md#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE"), [`NPY_ARRAY_WRITEBACKIFCOPY`](array.md#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY")입니다.

  **PyObject *weakreflist**
    이 멤버를 통해 배열 객체는 (weakref 모듈을 사용하는) 약한 참조를 가질 수 있습니다.

  참고

  그 밖의 멤버는 비공개이며 버전에 따라 다른 것으로 간주합니다. 구조체의 크기가 코드에서 중요하다면 특별히 주의해야 합니다. 이것이 문제가 될 수 있는 사용 사례로는 C에서 서브클래스를 만드는 경우가 있습니다. 코드가 `sizeof(PyArrayObject)`가 상수라는 점에 의존한다면 임포트 시점에 다음 검사를 추가해야 합니다.

  ```c
  if (sizeof(PyArrayObject) < PyArray_Type.tp_basicsize) {
      PyErr_SetString(PyExc_ImportError,
         "Binary incompatibility with NumPy, must recompile/update X.");
      return NULL;
  }
  ```

  코드를 특정 NumPy 버전에 맞춰 컴파일하지 않아도 되게 하려면, NumPy가 변경될 여지를 남기도록 상수를 더할 수 있습니다. 향후의 모든 NumPy 버전과 호환이 보장되는 해결책을 쓰려면 런타임에 계산한 오프셋과 할당 크기를 사용해야 합니다.

[`PyArray_Type`](#c.PyArray_Type "PyArray_Type") 타입 객체는 `tp_as_number`, `tp_as_sequence`, `tp_as_mapping`, `tp_as_buffer` 인터페이스를 포함해 `Python 객체`의 많은 기능을 구현합니다. `풍부한 비교(rich comparison)`도 멤버(`tp_members`)와 프로퍼티(`tp_getset`)에 대한 새로운 방식의 어트리뷰트 조회와 함께 사용됩니다. [`PyArray_Type`](#c.PyArray_Type "PyArray_Type")의 하위 타입을 만들 수도 있습니다.

팁

`tp_as_number` 메서드는 연산을 처리하도록 등록된 함수가 무엇이든 그것을 호출하는 일반적인 방식을 사용합니다. `_multiarray_umath` 모듈이 임포트되면 모든 배열의 수치 연산이 대응하는 ufunc으로 설정됩니다. 이 선택은 [`PyUFunc_ReplaceLoopBySignature`](ufunc.md#c.PyUFunc_ReplaceLoopBySignature "PyUFunc_ReplaceLoopBySignature")로 변경할 수 있습니다.

### PyGenericArrType_Type

**PyTypeObject PyGenericArrType_Type**
  [`PyGenericArrType_Type`](#c.PyGenericArrType_Type "PyGenericArrType_Type")은 [`numpy.generic`](../arrays.scalars.md#numpy.generic "numpy.generic") Python 타입을 만드는 PyTypeObject 정의입니다.

### PyArrayDescr_Type과 PyArray_Descr

**PyTypeObject PyArrayDescr_Type**
  [`PyArrayDescr_Type`](#c.PyArrayDescr_Type "PyArrayDescr_Type")은 배열을 이루는 바이트를 어떻게 해석해야 하는지 설명하는 데 사용하는 데이터 타입 디스크립터 객체의 내장 타입입니다. 내장 데이터 타입에 대해 정적으로 정의된 [`PyArray_Descr`](#c.PyArray_Descr "PyArray_Descr") 객체가 21개 있습니다. 이 객체들도 참조 횟수 계산에 참여하지만 참조 횟수가 0이 되어서는 안 됩니다. 사용자 정의 [`PyArray_Descr`](#c.PyArray_Descr "PyArray_Descr") 객체의 동적 테이블도 유지됩니다. 데이터 타입 디스크립터 객체가 일단 “등록”되면 이 역시 할당이 해제되어서는 안 됩니다. 함수 [`PyArray_DescrFromType`](array.md#c.PyArray_DescrFromType "PyArray_DescrFromType") (…)을 사용하면 열거된 타입 번호(내장 또는 사용자 정의)로부터 [`PyArray_Descr`](#c.PyArray_Descr "PyArray_Descr") 객체를 가져올 수 있습니다.

**type PyArray_DescrProto**
  [`PyArray_Descr`](#c.PyArray_Descr "PyArray_Descr")과 동일한 구조체입니다. 이 구조체는 [`PyArray_RegisterDataType`](array.md#c.PyArray_RegisterDataType "PyArray_RegisterDataType")으로 새 레거시 DType을 등록하기 위한 프로토타입을 정적으로 정의하는 데 사용합니다.

  자세한 내용은 [`PyArray_RegisterDataType`](array.md#c.PyArray_RegisterDataType "PyArray_RegisterDataType")의 참고를 보세요.

**type PyArray_Descr**
  [`PyArray_Descr`](#c.PyArray_Descr "PyArray_Descr") 구조체는 [`PyArrayDescr_Type`](#c.PyArrayDescr_Type "PyArrayDescr_Type")의 핵심입니다. 완전성을 위해 여기에서 설명하지만, NumPy 내부용으로 간주해야 하며 `PyArrayDescr_*` 또는 `PyDataType*` 함수와 매크로를 통해 다루어야 합니다. 이 구조체의 크기는 NumPy 버전에 따라 바뀔 수 있습니다. 호환성을 보장하려면 다음을 지키세요.

  - 구조체의 포인터가 아닌 인스턴스를 절대 선언하지 않습니다.
  - 포인터 연산을 절대 수행하지 않습니다.
  - `sizeof(PyArray_Descr)`을 절대 사용하지 않습니다.

  구조는 다음과 같습니다.

  ```c
  typedef struct {
      PyObject_HEAD
      PyTypeObject *typeobj;
      char kind;
      char type;
      char byteorder;
      char _former_flags;  // unused field
      int type_num;
      /*
       * Definitions after this one must be accessed through accessor
       * functions (see below) when compiling with NumPy 1.x support.
       */
      npy_uint64 flags;
      npy_intp elsize;
      npy_intp alignment;
      NpyAuxData *c_metadata;
      npy_hash_t hash;
      void *reserved_null[2];  // unused field, must be NULLed.
  } PyArray_Descr;
  ```

  일부 dtype에는 *PyDataType_NAMES*, *PyDataType_FIELDS*, *PyDataType_SUBARRAY*, 그리고 어떤 경우(시간)에는 *PyDataType_C_METADATA*로 접근할 수 있는 추가 멤버가 있습니다.

  **PyTypeObject *typeobj**
    이 배열의 요소에 대응하는 Python 타입인 타입 객체에 대한 포인터입니다. 내장 타입의 경우 대응하는 배열 스칼라를 가리킵니다. 사용자 정의 타입의 경우 사용자 정의 타입 객체를 가리켜야 합니다. 이 타입 객체는 배열 스칼라를 상속할 수도 있고 상속하지 않을 수도 있습니다. 배열 스칼라를 상속하지 않는다면 `flags` 멤버에 [`NPY_USE_GETITEM`](#c.NPY_USE_GETITEM "NPY_USE_GETITEM")과 [`NPY_USE_SETITEM`](#c.NPY_USE_SETITEM "NPY_USE_SETITEM") 플래그를 설정해야 합니다.

  **char kind**
    (배열 인터페이스 typestring 표기법을 사용하여) 배열의 종류를 나타내는 문자 코드입니다. ‘b’는 불리언, ‘i’는 부호 있는 정수, ‘u’는 부호 없는 정수, ‘f’는 부동 소수점, ‘c’는 복소 부동 소수점, ‘S’는 0으로 끝나는 8비트 바이트열, ‘U’는 문자당 32비트인 유니코드 문자열, ‘V’는 임의의 데이터를 나타냅니다.

  **char type**
    데이터 타입을 나타내는 전통적인 문자 코드입니다.

  **char byteorder**
    바이트 순서를 나타내는 문자입니다. ‘>’(빅 엔디언), ‘<’(리틀 엔디언), ‘=’(네이티브), ‘|’(해당 없음, 무시)입니다. 모든 내장 데이터 타입의 byteorder는 ‘=’입니다.

  **[npy_uint64](dtype.md#c.npy_uint64 "npy_uint64") flags**
    데이터 타입이 객체 배열과 비슷한 동작을 보이는지 결정하는 데이터 타입 비트 플래그입니다. 이 멤버의 각 비트는 플래그이며 이름은 다음과 같습니다.

    - [`NPY_ITEM_REFCOUNT`](#c.NPY_ITEM_REFCOUNT "NPY_ITEM_REFCOUNT")
    - [`NPY_ITEM_HASOBJECT`](#c.NPY_ITEM_HASOBJECT "NPY_ITEM_HASOBJECT")
    - [`NPY_LIST_PICKLE`](#c.NPY_LIST_PICKLE "NPY_LIST_PICKLE")
    - [`NPY_ITEM_IS_POINTER`](#c.NPY_ITEM_IS_POINTER "NPY_ITEM_IS_POINTER")
    - [`NPY_NEEDS_INIT`](#c.NPY_NEEDS_INIT "NPY_NEEDS_INIT")
    - [`NPY_NEEDS_PYAPI`](#c.NPY_NEEDS_PYAPI "NPY_NEEDS_PYAPI")
    - [`NPY_USE_GETITEM`](#c.NPY_USE_GETITEM "NPY_USE_GETITEM")
    - [`NPY_USE_SETITEM`](#c.NPY_USE_SETITEM "NPY_USE_SETITEM")
    - [`NPY_FROM_FIELDS`](#c.NPY_FROM_FIELDS "NPY_FROM_FIELDS")
    - [`NPY_OBJECT_DTYPE_FLAGS`](#c.NPY_OBJECT_DTYPE_FLAGS "NPY_OBJECT_DTYPE_FLAGS")

  **int type_num**
    데이터 타입을 고유하게 식별하는 번호입니다. 새 데이터 타입의 경우 이 번호는 데이터 타입이 등록될 때 할당됩니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") elsize**
    크기가 항상 같은 데이터 타입(long 등)의 경우 데이터 타입의 크기를 담습니다. 배열마다 요소 크기가 다를 수 있는 유연한 데이터 타입의 경우 0이어야 합니다.

    NumPy 1.x와 호환되는 방식으로 이 필드에 접근하는 방법은 *PyDataType_ELSIZE*와 *PyDataType_SET_ELSIZE*를 참고하세요.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") alignment**
    이 데이터 타입의 정렬 정보를 제공하는 숫자입니다. 구체적으로는 (첫 번째 요소가 `char`인) 요소 2개짜리 구조체의 시작에서 얼마나 떨어진 곳에 컴파일러가 이 타입의 항목을 배치하는지 나타냅니다. `offsetof(struct {char c; type v;}, v)`

    NumPy 1.x와 호환되는 방식으로 이 필드에 접근하는 방법은 [`PyDataType_ALIGNMENT`](array.md#c.PyDataType_ALIGNMENT "PyDataType_ALIGNMENT")를 참고하세요.

  **PyObject *metadata**
    이 dtype에 대한 메타데이터입니다.

  **[NpyAuxData](array.md#c.NpyAuxData "NpyAuxData") *c_metadata**
    해당 dtype의 C 구현에 고유한 메타데이터입니다. NumPy 1.7.0에서 추가되었습니다.

  **type npy_hash_t**

  **[npy_hash_t](#c.PyArray_Descr.npy_hash_t "npy_hash_t") *hash**
    해시 값을 캐싱하는 데 사용합니다.

**NPY_ITEM_REFCOUNT**
  이 데이터 타입의 항목은 (`Py_INCREF`와 `Py_DECREF`를 사용하여) 참조 횟수를 세어야 함을 나타냅니다.

**NPY_ITEM_HASOBJECT**
  [`NPY_ITEM_REFCOUNT`](#c.NPY_ITEM_REFCOUNT "NPY_ITEM_REFCOUNT")와 같습니다.

**NPY_LIST_PICKLE**
  이 데이터 타입의 배열은 피클링하기 전에 리스트로 변환해야 함을 나타냅니다.

**NPY_ITEM_IS_POINTER**
  항목이 다른 데이터 타입에 대한 포인터임을 나타냅니다.

**NPY_NEEDS_INIT**
  이 데이터 타입의 메모리는 생성 시 초기화(0으로 설정)해야 함을 나타냅니다.

**NPY_NEEDS_PYAPI**
  이 데이터 타입에 접근하는 동안 Python C-API가 필요함을 나타냅니다(따라서 배열 접근이 필요할 예정이면 GIL을 놓지 마세요).

**NPY_USE_GETITEM**
  배열에 접근할 때 배열 스칼라로의 표준 변환 대신 `f->getitem` 함수 포인터를 사용합니다. 데이터 타입과 함께 쓸 배열 스칼라를 정의하지 않으면 반드시 사용해야 합니다.

**NPY_USE_SETITEM**
  배열 스칼라로부터 0차원 배열을 만들 때 배열 스칼라에서의 표준 복사 대신 `f->setitem`을 사용합니다. 데이터 타입과 함께 쓸 배열 스칼라를 정의하지 않으면 반드시 사용해야 합니다.

**NPY_FROM_FIELDS**
  데이터 타입의 필드 중 하나에라도 이 비트가 설정되어 있으면 부모 데이터 타입이 상속하는 비트입니다. 현재는 ( [`NPY_NEEDS_INIT`](#c.NPY_NEEDS_INIT "NPY_NEEDS_INIT") | [`NPY_LIST_PICKLE`](#c.NPY_LIST_PICKLE "NPY_LIST_PICKLE") | [`NPY_ITEM_REFCOUNT`](#c.NPY_ITEM_REFCOUNT "NPY_ITEM_REFCOUNT") | [`NPY_NEEDS_PYAPI`](#c.NPY_NEEDS_PYAPI "NPY_NEEDS_PYAPI") )입니다.

**NPY_OBJECT_DTYPE_FLAGS**
  객체 데이터 타입에 설정되는 비트입니다. ( [`NPY_LIST_PICKLE`](#c.NPY_LIST_PICKLE "NPY_LIST_PICKLE") | [`NPY_USE_GETITEM`](#c.NPY_USE_GETITEM "NPY_USE_GETITEM") | [`NPY_ITEM_IS_POINTER`](#c.NPY_ITEM_IS_POINTER "NPY_ITEM_IS_POINTER") | [`NPY_ITEM_REFCOUNT`](#c.NPY_ITEM_REFCOUNT "NPY_ITEM_REFCOUNT") | [`NPY_NEEDS_INIT`](#c.NPY_NEEDS_INIT "NPY_NEEDS_INIT") | [`NPY_NEEDS_PYAPI`](#c.NPY_NEEDS_PYAPI "NPY_NEEDS_PYAPI"))

**int PyDataType_FLAGCHK([PyArray_Descr](#c.PyArray_Descr "PyArray_Descr") *dtype, int flags)**
  주어진 모든 플래그가 데이터 타입 객체에 설정되어 있으면 참을 반환합니다.

**int PyDataType_REFCHK([PyArray_Descr](#c.PyArray_Descr "PyArray_Descr") *dtype)**
  [`PyDataType_FLAGCHK`](#c.PyDataType_FLAGCHK "PyDataType_FLAGCHK") (*dtype*, [`NPY_ITEM_REFCOUNT`](#c.NPY_ITEM_REFCOUNT "NPY_ITEM_REFCOUNT"))과 동등합니다.

### PyArray_ArrFuncs

**[PyArray_ArrFuncs](#c.PyArray_ArrFuncs "PyArray_ArrFuncs") *PyDataType_GetArrFuncs([PyArray_Descr](#c.PyArray_Descr "PyArray_Descr") *dtype)**
  데이터 타입의 레거시 *PyArray_ArrFuncs*를 가져옵니다(실패할 수 없습니다).

  버전 NumPy에 추가: 2.0 이 함수는 NumPy 2.0에서 하위 호환되고 백포트할 수 있는 방식으로 추가되었습니다(`npy_2_compat.h` 참고). 이전에 `PyArray_Descr`의 `->f` 슬롯에 접근하던 코드는 이제 이 함수를 사용해야 하며, 1.x로 컴파일하려면 이 함수를 백포트해야 합니다. (이 용도로 `npy_2_compat.h` 헤더를 자신의 소스에 포함(vendor)할 수 있습니다.)

**type PyArray_ArrFuncs**
  내부 기능을 구현하는 함수들입니다. 주어진 타입에 대해 이 함수 포인터를 모두 정의할 필요는 없습니다. 필수 멤버는 `nonzero`, `copyswap`, `copyswapn`, `setitem`, `getitem`, `cast`입니다. 이들은 `NULL`이 아니라고 가정하며, `NULL` 항목이 있으면 프로그램이 비정상 종료됩니다. 다른 함수는 `NULL`일 수 있으며, 이 경우 그 데이터 타입의 기능이 줄어들 뿐입니다. (또한 사용자 정의 데이터 타입을 등록할 때 nonzero 함수가 `NULL`이면 기본 함수로 채워집니다.)

  ```c
  typedef struct {
      PyArray_VectorUnaryFunc *cast[NPY_NTYPES_LEGACY];
      PyArray_GetItemFunc *getitem;
      PyArray_SetItemFunc *setitem;
      PyArray_CopySwapNFunc *copyswapn;
      PyArray_CopySwapFunc *copyswap;
      PyArray_CompareFunc *compare;
      PyArray_ArgFunc *argmax;
      PyArray_DotFunc *dotfunc;
      PyArray_ScanFunc *scanfunc;
      PyArray_FromStrFunc *fromstr;
      PyArray_NonzeroFunc *nonzero;
      PyArray_FillFunc *fill;
      PyArray_FillWithScalarFunc *fillwithscalar;
      PyArray_SortFunc *sort[NPY_NSORTS];
      PyArray_ArgSortFunc *argsort[NPY_NSORTS];
      PyObject *castdict;
      PyArray_ScalarKindFunc *scalarkind;
      int **cancastscalarkindto;
      int *cancastto;
      void *_unused1;
      void *_unused2;
      void *_unused3;
      PyArray_ArgFunc *argmin;
  } PyArray_ArrFuncs;
  ```

  함수 포인터를 설명할 때 정상(behaved) 세그먼트라는 개념을 사용합니다. 정상 세그먼트란 정렬되어 있고 데이터 타입에 대해 컴퓨터 고유의 바이트 순서로 된 세그먼트입니다. `nonzero`, `copyswap`, `copyswapn`, `getitem`, `setitem` 함수는 비정상(misbehaved) 배열을 처리할 수 있으며, 반드시 처리해야 합니다. 다른 함수에는 정상 메모리 세그먼트가 필요합니다.

  참고

  이 함수들은 대체로 레거시 API이지만 일부는 여전히 사용됩니다. NumPy 2.x부터는 *PyDataType_GetArrFuncs*를 통해서만 사용할 수 있습니다(자세한 내용은 해당 함수를 참고하세요). 구조체에 정의된 함수를 사용하기 전에 `NULL`인지 확인해야 합니다. 일반적으로 `getitem`, `setitem`, `copyswap`, `copyswapn` 함수는 정의되어 있다고 기대할 수 있지만, 모든 함수는 더 새로운 API로 대체될 예정입니다. 예를 들어 `PyArray_Pack`은 `setitem`의 더 강력한 버전으로, 이를테면 캐스팅을 올바르게 처리합니다.

  **void cast(void *from, void *to, [npy_intp](dtype.md#c.npy_intp "npy_intp") n, void *fromarr, void *toarr)**
    현재 타입에서 다른 모든 내장 타입으로 캐스팅하는 함수 포인터의 배열입니다. 각 함수는 *from*이 가리키는, 연속적이고 정렬되어 있으며 바이트 순서가 바뀌지 않은 버퍼를 *to*가 가리키는, 연속적이고 정렬되어 있으며 바이트 순서가 바뀌지 않은 버퍼로 캐스팅합니다. 캐스팅할 항목 수는 *n*으로 주어지며, 인수 *fromarr*과 *toarr*은 유연한 배열에서 itemsize 정보를 얻기 위해 PyArrayObject로 해석됩니다.

  **PyObject *getitem(void *data, void *arr)**
    *data*가 가리키는 배열 객체 *arr*의 단일 요소로부터 표준 Python 객체를 반환하는 함수에 대한 포인터입니다. 이 함수는 “비정상”(정렬되지 않았거나 바이트 순서가 바뀐) 배열을 올바르게 처리할 수 있어야 합니다.

  **int setitem(PyObject *item, void *data, void *arr)**
    Python 객체 *item*을 배열 *arr*에서 *data*가 가리키는 위치에 설정하는 함수에 대한 포인터입니다. 이 함수는 “비정상” 배열을 처리합니다. 성공하면 0을 반환하고, 그렇지 않으면 음수 1을 반환합니다(그리고 Python 오류를 설정합니다).

  **void copyswapn(void *dest, [npy_intp](dtype.md#c.npy_intp "npy_intp") dstride, void *src, [npy_intp](dtype.md#c.npy_intp "npy_intp") sstride, [npy_intp](dtype.md#c.npy_intp "npy_intp") n, int swap, void *arr)**

  **void copyswap(void *dest, void *src, int swap, void *arr)**
    이 멤버들은 모두 *src*에서 *dest*로 데이터를 복사하고, 지정된 경우 *swap*하는 함수에 대한 포인터입니다. arr의 값은 유연한 ( [`NPY_STRING`](dtype.md#c.NPY_TYPES.NPY_STRING "NPY_TYPES.NPY_STRING"), [`NPY_UNICODE`](dtype.md#c.NPY_TYPES.NPY_UNICODE "NPY_TYPES.NPY_UNICODE"), [`NPY_VOID`](dtype.md#c.NPY_TYPES.NPY_VOID "NPY_TYPES.NPY_VOID") ) 배열에만 사용됩니다(그리고 `arr->descr->elsize`에서 얻습니다). 두 번째 함수는 단일 값을 복사하고, 첫 번째 함수는 제공된 스트라이드로 n개의 값을 반복합니다. 이 함수들은 비정상 *src* 데이터를 처리할 수 있습니다. *src*가 NULL이면 복사하지 않습니다. *swap*이 0이면 바이트 순서를 바꾸지 않습니다. *dest*와 *src*는 겹치지 않는다고 가정합니다. 겹치면 먼저 `memmove` (…)를 사용한 다음 `src`를 NULL로 하여 `copyswap(n)`을 사용하세요.

  **int compare(const void *d1, const void *d2, void *arr)**
    `d1`과 `d2`가 가리키는 배열 `arr`의 두 요소를 비교하는 함수에 대한 포인터입니다. 이 함수에는 정상(정렬되어 있고 바이트 순서가 바뀌지 않은) 배열이 필요합니다. 반환 값은 * `d1` > * `d2`이면 1, * `d1` == * `d2`이면 0, * `d1` < * `d2`이면 -1입니다. 배열 객체 `arr`은 유연한 배열의 itemsize와 필드 정보를 가져오는 데 사용됩니다.

  **int argmax(void *data, [npy_intp](dtype.md#c.npy_intp "npy_intp") n, [npy_intp](dtype.md#c.npy_intp "npy_intp") *max_ind, void *arr)**
    `data`가 가리키는 요소에서 시작하는 `arr`의 `n`개 요소 중 가장 큰 요소의 인덱스를 가져오는 함수에 대한 포인터입니다. 이 함수에는 연속적이고 정상인 메모리 세그먼트가 필요합니다. 반환 값은 항상 0입니다. 가장 큰 요소의 인덱스는 `max_ind`에 반환됩니다.

  **void dotfunc(void *ip1, [npy_intp](dtype.md#c.npy_intp "npy_intp") is1, void *ip2, [npy_intp](dtype.md#c.npy_intp "npy_intp") is2, void *op, [npy_intp](dtype.md#c.npy_intp "npy_intp") n, void *arr)**
    길이가 `n`인 두 시퀀스를 서로 곱하고 더한 다음 그 결과를 `arr`의 `op`가 가리키는 요소에 저장하는 함수에 대한 포인터입니다. 두 시퀀스의 시작은 `ip1`과 `ip2`가 가리킵니다. 각 시퀀스에서 다음 요소로 가려면 각각 `is1`과 `is2` *바이트*만큼 건너뛰어야 합니다. 이 함수에는 정상 메모리가 필요합니다(연속적일 필요는 없습니다).

  **int scanfunc(FILE *fd, void *ip, void *arr)**
    파일 디스크립터 `fd`에서 대응하는 타입의 요소 하나를 (scanf 방식으로) 읽어 `ip`가 가리키는 배열 메모리에 넣는 함수에 대한 포인터입니다. 배열은 정상이라고 가정합니다. 마지막 인수 `arr`은 읽어 들일 대상 배열입니다. 성공적으로 할당된 수신 인수의 수(첫 번째 수신 인수가 할당되기 전에 일치 실패가 발생하면 0일 수 있음)를 반환하고, 첫 번째 수신 인수가 할당되기 전에 입력 실패가 발생하면 EOF를 반환합니다. 이 함수는 Python GIL을 보유하지 않은 상태로 호출해야 하며, 오류를 보고할 때는 GIL을 획득해야 합니다.

  **int fromstr(char *str, void *ip, char endptr, void *arr)**
    `str`이 가리키는 문자열을 대응하는 타입의 요소 하나로 변환하여 `ip`가 가리키는 메모리 위치에 넣는 함수에 대한 포인터입니다. 변환이 완료되면 `*endptr`은 문자열의 나머지 부분을 가리킵니다. 마지막 인수 `arr`은 ip가 가리키는 배열입니다(가변 크기 데이터 타입에 필요함). 성공하면 0을, 실패하면 -1을 반환합니다. 정상 배열이 필요합니다. 이 함수는 Python GIL을 보유하지 않은 상태로 호출해야 하며, 오류를 보고할 때는 GIL을 획득해야 합니다.

  **[npy_bool](dtype.md#c.npy_bool "npy_bool") nonzero(void *data, void *arr)**
    `data`가 가리키는 `arr`의 항목이 0이 아니면 TRUE를 반환하는 함수에 대한 포인터입니다. 이 함수는 비정상 배열을 처리할 수 있습니다.

  **void fill(void *data, [npy_intp](dtype.md#c.npy_intp "npy_intp") length, void *arr)**
    주어진 길이의 연속적인 배열을 데이터로 채우는 함수에 대한 포인터입니다. 배열의 처음 두 요소는 이미 채워져 있어야 합니다. 이 두 값으로 델타를 계산하고, 계산한 델타를 반복해서 더하여 3번째 항목부터 끝까지의 값을 계산합니다. 데이터 버퍼는 정상이어야 합니다.

  **void fillwithscalar(void *buffer, [npy_intp](dtype.md#c.npy_intp "npy_intp") length, void *value, void *arr)**
    주어진 `length`의 연속적인 `buffer`를 주소가 주어진 단일 스칼라 `value`로 채우는 함수에 대한 포인터입니다. 마지막 인수는 가변 길이 배열의 itemsize를 얻는 데 필요한 배열입니다.

  **int sort(void *start, [npy_intp](dtype.md#c.npy_intp "npy_intp") length, void *arr)**
    특정 정렬 알고리즘에 대한 함수 포인터의 배열입니다. 특정 정렬 알고리즘은 키를 사용하여 얻습니다(지금까지 [`NPY_QUICKSORT`](array.md#c.NPY_SORTKIND.NPY_QUICKSORT "NPY_SORTKIND.NPY_QUICKSORT"), [`NPY_HEAPSORT`](array.md#c.NPY_SORTKIND.NPY_HEAPSORT "NPY_SORTKIND.NPY_HEAPSORT"), [`NPY_MERGESORT`](array.md#c.NPY_SORTKIND.NPY_MERGESORT "NPY_SORTKIND.NPY_MERGESORT")가 정의되어 있습니다). 이 정렬은 연속적이고 정렬된(aligned) 데이터를 가정하고 제자리에서 수행됩니다.

  **int argsort(void *start, [npy_intp](dtype.md#c.npy_intp "npy_intp") *result, [npy_intp](dtype.md#c.npy_intp "npy_intp") length, void *arr)**
    이 데이터 타입의 정렬 알고리즘에 대한 함수 포인터의 배열입니다. sort와 같은 정렬 알고리즘을 사용할 수 있습니다. 정렬을 만들어 내는 인덱스는 `result`에 반환됩니다(이는 0부터 `length-1`까지의 인덱스로 초기화되어 있어야 합니다).

  **PyObject *castdict**
    `NULL`이거나, 사용자 정의 데이터 타입의 저수준 캐스팅 함수를 담은 딕셔너리입니다. 각 함수는 PyCapsule*로 감싸며 데이터 타입 번호를 키로 합니다.

  **[NPY_SCALARKIND](array.md#c.NPY_SCALARKIND "NPY_SCALARKIND") scalarkind([PyArrayObject](#c.PyArrayObject "PyArrayObject") *arr)**
    이 타입의 스칼라를 어떻게 해석해야 하는지 결정하는 함수입니다. 인수는 `NULL`이거나, (스칼라의 종류를 결정하는 데 필요한 경우) 데이터를 담은 0차원 배열입니다. 반환 값은 [`NPY_SCALARKIND`](array.md#c.NPY_SCALARKIND "NPY_SCALARKIND") 타입이어야 합니다.

  **int cancastscalarkindto**
    `NULL`이거나, [`NPY_NSCALARKINDS`](array.md#c.NPY_SCALARKIND.NPY_NSCALARKINDS "NPY_SCALARKIND.NPY_NSCALARKINDS")개의 포인터로 이루어진 배열입니다. 이 포인터는 각각 `NULL`이거나, 지정된 종류에 속하는 이 데이터 타입의 스칼라를 안전하게(보통 정밀도 손실 없이) 캐스팅할 수 있는 데이터 타입을 나타내는 ([`NPY_NOTYPE`](dtype.md#c.NPY_NOTYPE "NPY_NOTYPE")으로 끝나는) 정수 배열에 대한 포인터여야 합니다.

  **int *cancastto**
    `NULL`이거나, 이 데이터 타입을 안전하게(보통 정밀도 손실 없이) 캐스팅할 수 있는 데이터 타입을 나타내는 ( [`NPY_NOTYPE`](dtype.md#c.NPY_NOTYPE "NPY_NOTYPE")으로 끝나는) 정수 배열입니다.

  **int argmin(void *data, [npy_intp](dtype.md#c.npy_intp "npy_intp") n, [npy_intp](dtype.md#c.npy_intp "npy_intp") *min_ind, void *arr)**
    `data`가 가리키는 요소에서 시작하는 `arr`의 `n`개 요소 중 가장 작은 요소의 인덱스를 가져오는 함수에 대한 포인터입니다. 이 함수에는 연속적이고 정상인 메모리 세그먼트가 필요합니다. 반환 값은 항상 0입니다. 가장 작은 요소의 인덱스는 `min_ind`에 반환됩니다.

### PyArrayMethod_Context와 PyArrayMethod_Spec

**type PyArrayMethodObject_tag**
  ArrayMethod 루프에서 메서드의 “self”를 나타내는 데 사용하는 불투명 구조체입니다.

**type PyArrayMethod_Context**
  루프를 런타임에 사용하기 위한 컨텍스트를 제공하도록 ArrayMethod 루프에 전달되는 구조체입니다.

  ```c
  typedef struct {
      PyObject *caller;
      struct PyArrayMethodObject_tag *method;
      PyArray_Descr *const *descriptors;
      void *parameters;
  } PyArrayMethod_Context
  ```

  **PyObject *caller**
    호출자입니다. 보통은 루프를 호출한 ufunc입니다. 호출이 ufunc에서 이루어지지 않은 경우(예: 캐스팅) `NULL`일 수 있습니다.

  **struct [PyArrayMethodObject_tag](#c.PyArrayMethodObject_tag "PyArrayMethodObject_tag") *method**
    메서드의 “self”입니다. 현재 이 객체는 불투명 포인터입니다.

  **[PyArray_Descr](#c.PyArray_Descr "PyArray_Descr") descriptors**
    `resolve_descriptors`가 채우는, ufunc 루프의 디스크립터 배열입니다. 배열의 길이는 `nin` + `nout`입니다.

  **void *parameters**
    > 루프에 필요한 런타임 매개변수를 담은 구조체에 대한 포인터입니다. 매개변수가 필요하지 않으면 `NULL`입니다. 구조체의 타입은 등록된 함수에 따라 다릅니다.

    버전 NumPy에서 변경: 2.4 *parameters* 멤버가 NumPy 2.4에서 추가되었습니다.

**type PyArrayMethod_Spec**
  NumPy에 ArrayMethod를 등록하는 데 사용하는 구조체입니다. Python 제한된 API(limited API)에서 사용하는 슬롯 메커니즘을 사용합니다. 슬롯 정의는 아래를 참고하세요.

  ```c
  typedef struct {
     const char *name;
     int nin, nout;
     NPY_CASTING casting;
     NPY_ARRAYMETHOD_FLAGS flags;
     PyArray_DTypeMeta **dtypes;
     PyType_Slot *slots;
  } PyArrayMethod_Spec;
  ```

  **const char *name**
    루프의 이름입니다.

  **int nin**
    입력 피연산자의 수입니다.

  **int nout**
    출력 피연산자의 수입니다.

  **[NPY_CASTING](array.md#c.NPY_CASTING "NPY_CASTING") casting**
    캐스팅 연산이 최소한 얼마나 허용적이어야 하는지 나타내는 데 사용합니다. 예를 들어 캐스팅 연산이 어떤 상황에서는 안전하지만 다른 상황에서는 안전하지 않을 수 있다면 `NPY_UNSAFE_CASTING`을 설정해야 합니다. ufunc 루프에는 사용되지 않지만 그래도 설정해야 합니다.

  **[NPY_ARRAYMETHOD_FLAGS](array.md#c.NPY_ARRAYMETHOD_FLAGS "NPY_ARRAYMETHOD_FLAGS") flags**
    메서드에 설정된 플래그입니다.

  **[PyArray_DTypeMeta](#c.PyArray_DTypeMeta "PyArray_DTypeMeta") dtypes**
    루프의 DType입니다. 길이는 `nin` + `nout`이어야 합니다.

  **PyType_Slot *slots**
    메서드의 슬롯 배열입니다. 슬롯 ID는 아래 값 중 하나여야 합니다.

### PyArray_DTypeMeta와 PyArrayDTypeMeta_Spec

**PyTypeObject PyArrayDTypeMeta_Type**
  [`PyArray_DTypeMeta`](#c.PyArray_DTypeMeta "PyArray_DTypeMeta")에 대응하는 Python 타입 객체입니다.

**type PyArray_DTypeMeta**
  DType 클래스를 나타내는, 대체로 불투명한 구조체입니다. 각 인스턴스는 단일 NumPy 데이터 타입의 메타클래스를 정의합니다. 데이터 타입은 비매개변수형이거나 매개변수형일 수 있습니다. 비매개변수형 타입의 경우 DType 클래스는 그 DType 클래스에서 만든 디스크립터 인스턴스와 일대일로 대응합니다. 매개변수형 타입은 선택한 매개변수에 따라 여러 dtype 인스턴스에 대응할 수 있습니다. 이 타입은 공개 헤더 `numpy/dtype_api.h`에서 사용할 수 있습니다. 현재 제한된 CPython API에서는 이 구조체의 사용을 지원하지 않으므로, `Py_LIMITED_API`가 설정되어 있으면 이 타입은 `PyTypeObject`의 typedef입니다.

  ```c
  typedef struct {
       PyHeapTypeObject super;
       PyArray_Descr *singleton;
       int type_num;
       PyTypeObject *scalar_type;
       npy_uint64 flags;
       void *dt_slots;
       void *reserved[3];
  } PyArray_DTypeMeta
  ```

  **PyHeapTypeObject super**
    Python 객체 API에 대한 훅을 제공하는 슈퍼클래스입니다. 이 구조체의 멤버를 설정하여 `PyTypeObject` API를 구현하는 함수(예: `tp_new`)를 채웁니다.

  **[PyArray_Descr](#c.PyArray_Descr "PyArray_Descr") *singleton**
    데이터 타입의 싱글턴 디스크립터로 사용하기에 적합한 디스크립터 인스턴스입니다. 해당 타입의 모든 데이터에 대해 논리적 디스크립터 인스턴스가 하나뿐인 단순한 POD(plain old data) 데이터 타입을 나타내는 비매개변수형 타입에 유용합니다. 싱글턴 인스턴스가 적절하지 않으면 NULL일 수 있습니다.

  **int type_num**
    레거시 데이터 타입의 타입 번호에 해당합니다. NumPy 외부에서 정의된 데이터 타입과, 어쩌면 앞으로 NumPy에 포함될 데이터 타입에서도 `type_num`이 -1로 설정되므로, 데이터 타입을 구별하는 데 이 값에 의존해서는 안 됩니다.

  **PyTypeObject *scalar_type**
    이 데이터 타입의 스칼라 인스턴스의 타입입니다.

  **[npy_uint64](dtype.md#c.npy_uint64 "npy_uint64") flags**
    이 데이터 타입에 선택적 동작이 있음을 NumPy에 알리기 위해 플래그를 설정할 수 있습니다. 허용되는 플래그 값의 목록은 [플래그](array.md#dtype-flags)를 참고하세요.

  **void *dt_slots**
    DType API의 함수 구현을 담은 비공개 구조체에 대한 불투명 포인터입니다. DType을 초기화하는 데 사용한 `PyArrayDTypeMeta_Spec` 인스턴스의 `slots` 멤버로부터 채워집니다.

**type PyArrayDTypeMeta_Spec**
  `PyArrayInitDTypeMeta_FromSpec` 함수로 새 DType을 초기화하는 데 사용하는 구조체입니다.

  ```c
  typedef struct {
      PyTypeObject *typeobj;
      int flags;
      PyArrayMethod_Spec **casts;
      PyType_Slot *slots;
      PyTypeObject *baseclass;
  }
  ```

  **PyTypeObject *typeobj**
    `NULL`이거나, DType과 연결된 Python 스칼라의 타입입니다. 배열에 스칼라 인덱싱을 하면 이 타입의 항목이 반환됩니다.

  **int flags**
    DType이 매개변수형인지, 추상인지, 수치 데이터를 나타내는지 표시하는 DType 클래스의 정적 플래그입니다. 마지막 것은 선택 사항이지만, DType이 숫자인 데이터(정수, 부동 소수점 수 또는 기타 수치 데이터 타입)를 나타내는지 아니면 다른 것(예: 문자열, 단위, 날짜)을 나타내는지 다운스트림 코드에 알리기 위해 설정하면 유용합니다.

  **[PyArrayMethod_Spec](#c.PyArrayMethod_Spec "PyArrayMethod_Spec") casts;**
    DType이 정의하는 캐스팅에 대한 ArrayMethod 명세의, `NULL`로 끝나는 배열입니다.

  **PyType_Slot *slots;**
    DType API의 함수 구현에 대한 슬롯 명세의, `NULL`로 끝나는 배열입니다. 슬롯 ID는 [슬롯 ID와 API 함수 typedef](array.md#dtype-slots)에 열거된 DType 슬롯 ID 중 하나여야 합니다.

### 노출된 DType 클래스(`PyArray_DTypeMeta` 객체)

프로모터(promoter)와 함께 사용하도록 NumPy는 *np.dtypes*에 있는 것에 대응하며 `PyArray_<Name>DType` 패턴을 따르는 여러 DType을 노출합니다.

또한 세 가지 DType인 `PyArray_PyLongDType`, `PyArray_PyFloatDType`, `PyArray_PyComplexDType`은 Python 스칼라 값에 해당합니다. 모든 곳에서 사용할 수는 없지만, 예를 들어 공통 dtype 연산은 허용하며 이들과 함께 승격을 구현해야 할 수도 있습니다.

나아가 NumPy 내장 DType과 Python DType을 모두 포괄하는 다음 추상 DType이 정의되어 있으며, 사용자는 원칙적으로 이들로부터 서브클래스를 만들 수 있습니다(이렇게 해도 DType 고유의 기능은 상속되지 않습니다). * `PyArray_IntAbstractDType` * `PyArray_FloatAbstractDType` * `PyArray_ComplexAbstractDType`

경고

NumPy 2.0 기준으로 이 DType의 *유일하게* 유효한 용도는 예를 들어 “임의의 정수”와 일치하는 프로모터를 편리하게 등록하는 것(그리고 서브클래스 검사)입니다. 이 때문에 Python에는 노출되지 않습니다.

### PyUFunc_Type과 PyUFuncObject

**PyTypeObject PyUFunc_Type**
  ufunc 객체는 [`PyUFunc_Type`](#c.PyUFunc_Type "PyUFunc_Type")을 만들어 구현합니다. 이는 기본적인 getattribute 동작과 출력 동작만 구현하고, 이 객체가 함수처럼 작동할 수 있게 하는 호출 동작을 가진 매우 단순한 타입입니다. ufunc의 기본 개념은 연산을 지원하는 각 데이터 타입에 대한 빠른 1차원(벡터) 루프의 참조를 보유하는 것입니다. 이 1차원 루프는 모두 같은 시그니처를 가지며 새 ufunc을 만드는 핵심입니다. N차원 함수를 구현하기 위해 일반 루프 코드가 이들을 적절히 호출합니다. 부동 소수점 및 복소 부동 소수점 배열용으로 정의된 일반 1차원 루프도 몇 가지 있어, 단일 스칼라 함수(*예를 들어* atanh)로 ufunc을 정의할 수 있습니다.

**type PyUFuncObject**
  ufunc의 핵심은 실제 작업을 수행하는 하위 C 코드 루프를 호출하는 데 필요한 모든 정보를 담은 [`PyUFuncObject`](#c.PyUFuncObject "PyUFuncObject")입니다. 완전성을 위해 여기에서 설명하지만, NumPy 내부용으로 간주해야 하며 `PyUFunc_*` 함수를 통해 다루어야 합니다. 이 구조체의 크기는 NumPy 버전에 따라 바뀔 수 있습니다. 호환성을 보장하려면 다음을 지키세요.

  - 구조체의 포인터가 아닌 인스턴스를 절대 선언하지 않습니다.
  - 포인터 연산을 절대 수행하지 않습니다.
  - `sizeof(PyUFuncObject)`를 절대 사용하지 않습니다.

  구조는 다음과 같습니다.

  ```c
  typedef struct {
      PyObject_HEAD
      int nin;
      int nout;
      int nargs;
      int identity;
      PyUFuncGenericFunction *functions;
      void **data;
      int ntypes;
      int _ufunc_flags;
      const char *name;
      char *types;
      const char *doc;
      void *ptr;
      PyObject *obj;
      PyObject *userloops;
      int core_enabled;
      int core_num_dim_ix;
      int *core_num_dims;
      int *core_dim_ixs;
      int *core_offsets;
      char *core_signature;
      PyUFunc_TypeResolutionFunc *type_resolver;
      void *reserved2;
      void *reserved3;
      npy_uint32 *op_flags;
      npy_uint32 *iter_flags;
      /* new in API version 0x0000000D */
      npy_intp *core_dim_sizes;
      npy_uint32 *core_dim_flags;
      PyObject *identity_value;
      /* Further private slots (size depends on the NumPy version) */
  } PyUFuncObject;
  ```

  **int nin**
    입력 인수의 수입니다.

  **int nout**
    출력 인수의 수입니다.

  **int nargs**
    인수의 총수(*nin* + *nout*)입니다. [`NPY_MAXARGS`](array.md#c.NPY_MAXARGS "NPY_MAXARGS")보다 작아야 합니다.

  **int identity**
    이 연산의 항등원을 나타내는 [`PyUFunc_One`](ufunc.md#c.PyUFunc_One "PyUFunc_One"), [`PyUFunc_Zero`](ufunc.md#c.PyUFunc_Zero "PyUFunc_Zero"), [`PyUFunc_MinusOne`](ufunc.md#c.PyUFunc_MinusOne "PyUFunc_MinusOne"), [`PyUFunc_None`](ufunc.md#c.PyUFunc_None "PyUFunc_None"), [`PyUFunc_ReorderableNone`](ufunc.md#c.PyUFunc_ReorderableNone "PyUFunc_ReorderableNone"), [`PyUFunc_IdentityValue`](ufunc.md#c.PyUFunc_IdentityValue "PyUFunc_IdentityValue") 중 하나입니다. 빈 배열에 대한 축소(reduce)류 호출에만 사용됩니다.

  **void functions(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") *dims, [npy_intp](dtype.md#c.npy_intp "npy_intp") *steps, void *extradata)**
    함수 포인터의 배열로, ufunc이 지원하는 데이터 타입마다 하나씩 있습니다. 이는 하위 함수를 *dims* [0]번 구현하기 위해 호출되는 벡터 루프입니다. 첫 번째 인수 *args*는 정상(behaved) 메모리에 대한 포인터 *nargs*개의 배열입니다. 입력 인수의 데이터에 대한 포인터가 먼저 오고, 출력 인수의 데이터에 대한 포인터가 뒤따릅니다. 시퀀스의 다음 요소로 가기 위해 건너뛰어야 하는 바이트 수는 *steps* 배열의 대응하는 항목으로 지정됩니다. 마지막 인수로 루프가 추가 정보를 받을 수 있습니다. 이는 흔히 하나의 일반 벡터 루프를 여러 함수에 사용하기 위해 쓰입니다. 이 경우 실제로 호출할 스칼라 함수가 *extradata*로 전달됩니다. 이 함수 포인터 배열의 크기는 ntypes입니다.

  **void data**
    1차원 벡터 루프에 전달할 추가 데이터이며, 추가 데이터가 필요 없으면 `NULL`입니다. 이 C 배열은 functions 배열과 크기가 같아야( *즉* ntypes여야) 합니다. extra_data가 필요 없으면 `NULL`을 사용합니다. UFunc에 대한 여러 C-API 호출은 실제로 호출할 함수에 대한 포인터를 이 추가 데이터로 받는 1차원 벡터 루프일 뿐입니다.

  **int ntypes**
    ufunc이 지원하는 데이터 타입의 수입니다. 이 숫자는 (내장 데이터 타입의) 서로 다른 1차원 루프가 몇 개 있는지 지정합니다.

  **char *name**
    ufunc의 문자열 이름입니다. ufunc의 __doc__ 어트리뷰트를 동적으로 만드는 데 사용됩니다.

  **char *types**
    지원하는 각 (내장) 데이터 타입에 대한 함수의 타입 시그니처를 담은, 8비트 type_number \(nargs \times ntypes\)개의 배열입니다. *ntypes*개의 함수 각각에 대해 이 배열의 대응하는 타입 번호 집합은 1차원 벡터 루프에서 *args* 인수를 어떻게 해석해야 하는지 보여 줍니다. 이 타입 번호는 같은 타입일 필요가 없으며, 여러 타입이 섞인 ufunc도 지원됩니다.

  **char *doc**
    ufunc의 문서입니다. 함수 시그니처는 __doc__을 가져올 때 동적으로 생성되므로 포함해서는 안 됩니다.

  **void *ptr**
    동적으로 할당된 메모리입니다. 현재는 Python 함수로 만든 동적 ufunc에서 types, data, name 멤버를 저장할 공간을 마련하는 데 사용됩니다.

  **PyObject *obj**
    Python 함수로부터 동적으로 만든 ufunc의 경우 이 멤버는 하위 Python 함수에 대한 참조를 보유합니다.

  **PyObject *userloops**
    사용자 정의 타입에 대한 사용자 정의 1차원 벡터 루프(CObject 포인터로 저장됨)의 딕셔너리입니다. 사용자는 어떤 사용자 정의 타입에 대해서든 루프를 등록할 수 있습니다. 루프는 타입 번호로 가져옵니다. 사용자 정의 타입 번호는 항상 [`NPY_USERDEF`](dtype.md#c.NPY_USERDEF "NPY_USERDEF")보다 큽니다.

  **int core_enabled**
    스칼라 ufunc이면 0, 일반화된 ufunc이면 1입니다.

  **int core_num_dim_ix**
    시그니처에 있는 서로 다른 핵심 차원 이름의 수입니다.

  **int *core_num_dims**
    각 인수의 핵심 차원 수입니다.

  **int *core_dim_ixs**
    평탄화된 형태의 차원 인덱스입니다. 인수 `k`의 인덱스는 `core_dim_ixs[core_offsets[k] : core_offsets[k] + core_numdims[k]]`에 저장됩니다.

  **int *core_offsets**
    `core_dim_ixs`에서 각 인수의 첫 번째 핵심 차원의 위치이며, cumsum(`core_num_dims`)과 동등합니다.

  **char *core_signature**
    핵심 시그니처 문자열입니다.

  **[PyUFunc_TypeResolutionFunc](#c.PyUFuncObject.type_resolver.PyUFunc_TypeResolutionFunc "PyUFunc_TypeResolutionFunc") *type_resolver**
    타입을 결정하고 입력과 출력의 dtype으로 배열을 채우는 함수입니다.

    **type PyUFunc_TypeResolutionFunc**
      [`type_resolver`](#c.PyUFuncObject.type_resolver "type_resolver")의 함수 포인터 타입입니다.

  **[npy_uint32](dtype.md#c.npy_uint32 "npy_uint32") op_flags**
    각 ufunc 피연산자의 기본 피연산자 플래그를 재정의합니다.

  **[npy_uint32](dtype.md#c.npy_uint32 "npy_uint32") iter_flags**
    ufunc의 기본 nditer 플래그를 재정의합니다.

  API 버전 0x0000000D에서 추가되었습니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *core_dim_sizes**
    서로 다른 각 핵심 차원에 대해, [`UFUNC_CORE_DIM_SIZE_INFERRED`](#c.UFUNC_CORE_DIM_SIZE_INFERRED "UFUNC_CORE_DIM_SIZE_INFERRED")가 `0`이면 가능한 [고정된](generalized-ufuncs.md#frozen) 크기입니다.

  **[npy_uint32](dtype.md#c.npy_uint32 "npy_uint32") *core_dim_flags**
    서로 다른 각 핵심 차원에 대한 플래그 집합입니다( [`UFUNC_CORE_DIM_CAN_IGNORE`](#c.UFUNC_CORE_DIM_CAN_IGNORE "UFUNC_CORE_DIM_CAN_IGNORE")와 [`UFUNC_CORE_DIM_SIZE_INFERRED`](#c.UFUNC_CORE_DIM_SIZE_INFERRED "UFUNC_CORE_DIM_SIZE_INFERRED")).

  **PyObject *identity_value**
    [`PyUFuncObject.identity`](#c.PyUFuncObject.identity "PyUFuncObject.identity")가 [`PyUFunc_IdentityValue`](ufunc.md#c.PyUFunc_IdentityValue "PyUFunc_IdentityValue")와 같을 때의 축소 항등원입니다.

**UFUNC_CORE_DIM_CAN_IGNORE**
  차원 이름이 `?`로 끝나는 경우입니다.

**UFUNC_CORE_DIM_SIZE_INFERRED**
  차원 크기가 [고정된](generalized-ufuncs.md#frozen) 시그니처가 아니라 피연산자로부터 결정되는 경우입니다.

### PyArrayIter_Type과 PyArrayIterObject

**PyTypeObject PyArrayIter_Type**
  N차원 배열을 쉽게 순회할 수 있게 하는 이터레이터 객체입니다. ndarray의 flat 어트리뷰트에서 반환되는 객체입니다. 구현 내부 전반에서 N차원 배열을 순회하는 데에도 널리 사용됩니다. 이터레이터 객체를 (1차원 인덱싱으로) 인덱싱할 수 있도록 tp_as_mapping 인터페이스가 구현되어 있으며, tp_methods 테이블을 통해 몇 가지 메서드가 구현되어 있습니다. 이 객체는 next 메서드를 구현하며, Python에서 이터레이터를 쓸 수 있는 곳이라면 어디서든 사용할 수 있습니다.

**type PyArrayIterObject**
  [`PyArrayIter_Type`](#c.PyArrayIter_Type "PyArrayIter_Type")의 객체에 해당하는 C 구조체는 [`PyArrayIterObject`](#c.PyArrayIterObject "PyArrayIterObject")입니다. [`PyArrayIterObject`](#c.PyArrayIterObject "PyArrayIterObject")는 N차원 배열 안을 가리키는 포인터를 추적하는 데 사용합니다. 여기에는 배열을 빠르게 훑어 나가는 데 사용하는 관련 정보가 들어 있습니다. 포인터는 기본적으로 다음 세 가지 방법으로 조정할 수 있습니다. 1) C 방식으로 연속되게 배열의 “다음” 위치로 전진, 2) 배열의 임의의 N차원 좌표로 전진, 3) 배열의 임의의 1차원 인덱스로 전진. 이 계산에는 [`PyArrayIterObject`](#c.PyArrayIterObject "PyArrayIterObject") 구조체의 멤버가 사용됩니다. 이터레이터 객체는 배열에 대한 자체적인 차원 및 스트라이드 정보를 유지합니다. 이 정보는 “브로드캐스팅”을 위해, 또는 특정 차원만 순회하기 위해 필요에 따라 조정할 수 있습니다.

  ```c
  typedef struct {
      PyObject_HEAD
      int   nd_m1;
      npy_intp  index;
      npy_intp  size;
      npy_intp  coordinates[NPY_MAXDIMS_LEGACY_ITERS];
      npy_intp  dims_m1[NPY_MAXDIMS_LEGACY_ITERS];
      npy_intp  strides[NPY_MAXDIMS_LEGACY_ITERS];
      npy_intp  backstrides[NPY_MAXDIMS_LEGACY_ITERS];
      npy_intp  factors[NPY_MAXDIMS_LEGACY_ITERS];
      PyArrayObject *ao;
      char  *dataptr;
      npy_bool  contiguous;
  } PyArrayIterObject;
  ```

  **int nd_m1**
    \(N-1\)입니다. 여기서 \(N\)은 하위 배열의 차원 수입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") index**
    배열에 대한 현재 1차원 인덱스입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") size**
    하위 배열의 총 크기입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *coordinates**
    배열에 대한 \(N\)차원 인덱스입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *dims_m1**
    각 차원에서 배열의 크기에서 1을 뺀 값입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *strides**
    배열의 스트라이드입니다. 각 차원에서 다음 요소로 건너뛰는 데 필요한 바이트 수입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *backstrides**
    차원의 끝에서 다시 처음으로 건너뛰는 데 필요한 바이트 수입니다. `backstrides[k] == strides[k] * dims_m1[k]`이지만 최적화를 위해 여기에 저장합니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *factors**
    이 배열은 1차원 인덱스로부터 N차원 인덱스를 계산하는 데 사용됩니다. 필요한 차원들의 곱이 들어 있습니다.

  **[PyArrayObject](#c.PyArrayObject "PyArrayObject") *ao**
    이 이터레이터가 나타내도록 만들어진 하위 ndarray에 대한 포인터입니다.

  **char *dataptr**
    이 멤버는 인덱스가 나타내는 ndarray의 요소를 가리킵니다.

  **[npy_bool](dtype.md#c.npy_bool "npy_bool") contiguous**
    하위 배열이 [`NPY_ARRAY_C_CONTIGUOUS`](array.md#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS")이면 이 플래그는 참입니다. 가능한 경우 계산을 단순화하는 데 사용됩니다.

C 수준에서 배열 이터레이터를 사용하는 방법은 뒤의 절에서 더 자세히 설명합니다. 보통은 이터레이터 객체의 내부 구조를 신경 쓸 필요 없이 매크로 [`PyArray_ITER_NEXT`](array.md#c.PyArray_ITER_NEXT "PyArray_ITER_NEXT") (it), [`PyArray_ITER_GOTO`](array.md#c.PyArray_ITER_GOTO "PyArray_ITER_GOTO") (it, dest), [`PyArray_ITER_GOTO1D`](array.md#c.PyArray_ITER_GOTO1D "PyArray_ITER_GOTO1D") (it, index)를 통해 상호작용하면 됩니다. 이 매크로들은 모두 인수 *it*이 [PyArrayIterObject](#c.PyArrayIterObject "PyArrayIterObject")*여야 합니다.

### PyArrayMultiIter_Type과 PyArrayMultiIterObject

**PyTypeObject PyArrayMultiIter_Type**
  이 타입은 브로드캐스팅 개념을 캡슐화한 이터레이터를 제공합니다. \(N\)개의 배열을 함께 브로드캐스팅하여, 브로드캐스팅된 배열 위에서 루프가 C 방식으로 연속되게 진행하도록 합니다. 대응하는 C 구조체는 [`PyArrayMultiIterObject`](#c.PyArrayMultiIterObject "PyArrayMultiIterObject")이며, [`PyArray_Broadcast`](array.md#c.PyArray_Broadcast "PyArray_Broadcast") (obj) 함수에 전달되는 모든 객체 *obj*는 이 구조체의 메모리 레이아웃으로 시작해야 합니다. 브로드캐스팅은 배열 이터레이터를 조정하여 수행합니다. 각 이터레이터는 브로드캐스팅된 형상과 크기를 나타내되, 반복할 때마다 배열의 올바른 요소가 사용되도록 스트라이드가 조정됩니다.

**type PyArrayMultiIterObject**
  ```c
  typedef struct {
      PyObject_HEAD
      int numiter;
      npy_intp size;
      npy_intp index;
      int nd;
      npy_intp dimensions[NPY_MAXDIMS_LEGACY_ITERS];
      PyArrayIterObject *iters[];
  } PyArrayMultiIterObject;
  ```

  **int numiter**
    같은 형상으로 브로드캐스팅해야 하는 배열의 수입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") size**
    브로드캐스팅된 총 크기입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") index**
    브로드캐스팅된 결과에 대한 현재 (1차원) 인덱스입니다.

  **int nd**
    브로드캐스팅된 결과의 차원 수입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *dimensions**
    브로드캐스팅된 결과의 형상입니다(`nd`개의 슬롯만 사용됩니다).

  **[PyArrayIterObject](#c.PyArrayIterObject "PyArrayIterObject") iters**
    함께 브로드캐스팅할 배열의 이터레이터를 담은 이터레이터 객체 배열입니다. 반환 시 이터레이터는 브로드캐스팅에 맞게 조정되어 있습니다.

### PyArrayNeighborhoodIter_Type과 PyArrayNeighborhoodIterObject

**PyTypeObject PyArrayNeighborhoodIter_Type**
  N차원 이웃(neighborhood)을 쉽게 순회할 수 있게 하는 이터레이터 객체입니다.

**type PyArrayNeighborhoodIterObject**
  [`PyArrayNeighborhoodIter_Type`](#c.PyArrayNeighborhoodIter_Type "PyArrayNeighborhoodIter_Type")의 객체에 해당하는 C 구조체는 [`PyArrayNeighborhoodIterObject`](#c.PyArrayNeighborhoodIterObject "PyArrayNeighborhoodIterObject")입니다.

  ```c
  typedef struct {
      PyObject_HEAD
      int nd_m1;
      npy_intp index, size;
      npy_intp coordinates[NPY_MAXDIMS_LEGACY_ITERS]
      npy_intp dims_m1[NPY_MAXDIMS_LEGACY_ITERS];
      npy_intp strides[NPY_MAXDIMS_LEGACY_ITERS];
      npy_intp backstrides[NPY_MAXDIMS_LEGACY_ITERS];
      npy_intp factors[NPY_MAXDIMS_LEGACY_ITERS];
      PyArrayObject *ao;
      char *dataptr;
      npy_bool contiguous;
      npy_intp bounds[NPY_MAXDIMS_LEGACY_ITERS][2];
      npy_intp limits[NPY_MAXDIMS_LEGACY_ITERS][2];
      npy_intp limits_sizes[NPY_MAXDIMS_LEGACY_ITERS];
      npy_iter_get_dataptr_t translate;
      npy_intp nd;
      npy_intp dimensions[NPY_MAXDIMS_LEGACY_ITERS];
      PyArrayIterObject* _internal_iter;
      char* constant;
      int mode;
  } PyArrayNeighborhoodIterObject;
  ```

### ScalarArrayTypes

배열에 들어갈 수 있는 서로 다른 내장 데이터 타입마다 Python 타입이 있습니다. 대부분은 대응하는 C 데이터 타입을 감싼 단순한 래퍼입니다. 이 타입들의 C 이름은 `Py{TYPE}ArrType_Type`이며, `{TYPE}`은 다음 중 하나입니다.

> **Bool**, **Byte**, **Short**, **Int**, **Long**, **LongLong**, **UByte**, **UShort**, **UInt**, **ULong**, **ULongLong**, **Half**, **Float**, **Double**, **LongDouble**, **CFloat**, **CDouble**, **CLongDouble**, **String**, **Unicode**, **Void**, **Datetime**, **Timedelta**, **Object**

이 타입 이름들은 C-API의 일부이므로 확장 C 코드에서 만들 수 있습니다. 해당 플랫폼에서 포인터를 담을 수 있는 정수 타입 중 하나를 단순히 대신하는 `PyIntpArrType_Type`과 `PyUIntpArrType_Type`도 있습니다. 이 스칼라 객체의 구조는 C 코드에 노출되지 않습니다. 함수 [`PyArray_ScalarAsCtype`](array.md#c.PyArray_ScalarAsCtype "PyArray_ScalarAsCtype") (..)을 사용하여 배열 스칼라에서 C 타입 값을 추출할 수 있고, 함수 [`PyArray_Scalar`](array.md#c.PyArray_Scalar "PyArray_Scalar") (…)를 사용하여 C 값으로 배열 스칼라를 만들 수 있습니다.

## 그 밖의 C 구조체

NumPy를 개발하면서 몇 가지 새로운 C 구조체가 유용하다는 것을 알게 되었습니다. 이 C 구조체들은 적어도 하나의 C-API 호출에서 사용되므로 여기에 문서화합니다. 이 구조체들을 정의한 주된 이유는 Python ParseTuple C-API를 사용해 Python 객체를 유용한 C 객체로 쉽게 변환하기 위해서입니다.

### PyArray_Dims

**type PyArray_Dims**
  이 구조체는 형상 및/또는 스트라이드 정보를 해석해야 할 때 매우 유용합니다. 구조는 다음과 같습니다.

  ```c
  typedef struct {
      npy_intp *ptr;
      int len;
  } PyArray_Dims;
  ```

  이 구조체의 멤버는 다음과 같습니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *ptr**
    보통 배열의 형상이나 배열의 스트라이드를 나타내는 ([`npy_intp`](dtype.md#c.npy_intp "npy_intp")) 정수 목록에 대한 포인터입니다.

  **int len**
    정수 목록의 길이입니다. *ptr* [0]부터 *ptr* [len-1]까지 접근해도 안전하다고 가정합니다.

### PyArray_Chunk

**type PyArray_Chunk**
  이 구조체는 ptr 멤버까지 Python의 버퍼 객체 구조체와 동등합니다. 32비트 플랫폼에서는( *즉* [`NPY_SIZEOF_INT`](config.md#c.NPY_SIZEOF_INT "NPY_SIZEOF_INT") == [`NPY_SIZEOF_INTP`](config.md#c.NPY_SIZEOF_INTP "NPY_SIZEOF_INTP")이면) len 멤버도 버퍼 객체의 동등한 멤버와 일치합니다. 일반적인 단일 세그먼트 메모리 덩어리를 나타내는 데 유용합니다.

  ```c
  typedef struct {
      PyObject_HEAD
      PyObject *base;
      void *ptr;
      npy_intp len;
      int flags;
  } PyArray_Chunk;
  ```

  멤버는 다음과 같습니다.

  **PyObject *base**
    이 메모리 덩어리의 출처인 Python 객체입니다. 메모리를 올바르게 관리하는 데 필요합니다.

  **void *ptr**
    단일 세그먼트 메모리 덩어리의 시작에 대한 포인터입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") len**
    세그먼트의 길이(바이트)입니다.

  **int flags**
    메모리를 해석하는 데 사용해야 하는 데이터 플래그(*예를 들어* [`NPY_ARRAY_WRITEABLE`](array.md#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") )입니다.

### PyArrayInterface

더 보기

[배열 인터페이스 프로토콜](../arrays.interface.md#arrays-interface)

**type PyArrayInterface**
  [`PyArrayInterface`](#c.PyArrayInterface "PyArrayInterface") 구조체는 NumPy와 다른 확장 모듈이 빠른 배열 인터페이스 프로토콜을 사용할 수 있도록 정의되어 있습니다. 빠른 배열 인터페이스 프로토콜을 지원하는 객체의 [`__array_struct__`](../arrays.interface.md#object.__array_struct__ "object.__array_struct__") 메서드는 배열의 관련 세부 정보가 담긴 [`PyArrayInterface`](#c.PyArrayInterface "PyArrayInterface") 구조체에 대한 포인터를 포함하는 `PyCapsule`을 반환해야 합니다. 새 배열을 만든 뒤에는 어트리뷰트를 `DECREF`해야 하며, 그러면 [`PyArrayInterface`](#c.PyArrayInterface "PyArrayInterface") 구조체가 해제됩니다. ([`__array_struct__`](../arrays.interface.md#object.__array_struct__ "object.__array_struct__") 어트리뷰트를 가져온) 객체를 `INCREF`하고 새 [`PyArrayObject`](#c.PyArrayObject "PyArrayObject")의 base 멤버가 바로 그 객체를 가리키게 하는 것을 잊지 마세요. 이렇게 하면 배열의 메모리가 올바르게 관리됩니다.

  ```c
  typedef struct {
      int two;
      int nd;
      char typekind;
      int itemsize;
      int flags;
      npy_intp *shape;
      npy_intp *strides;
      void *data;
      PyObject *descr;
  } PyArrayInterface;
  ```

  **int two**
    온전성 검사(sanity check)를 위한 정수 2입니다.

  **int nd**
    배열의 차원 수입니다.

  **char typekind**
    typestring 규칙에 따라 어떤 종류의 배열인지 나타내는 문자입니다. ‘t’ -> 비트 필드, ‘b’ -> 불리언, ‘i’ -> 부호 있는 정수, ‘u’ -> 부호 없는 정수, ‘f’ -> 부동 소수점, ‘c’ -> 복소 부동 소수점, ‘O’ -> 객체, ‘S’ -> (바이트) 문자열, ‘U’ -> 유니코드, ‘V’ -> void입니다.

  **int itemsize**
    배열의 각 항목에 필요한 바이트 수입니다.

  **int flags**
    데이터에 관한 정보를 나타내는 [`NPY_ARRAY_C_CONTIGUOUS`](array.md#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS") (1), [`NPY_ARRAY_F_CONTIGUOUS`](array.md#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS") (2), [`NPY_ARRAY_ALIGNED`](array.md#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED") (0x100), [`NPY_ARRAY_NOTSWAPPED`](array.md#c.NPY_ARRAY_NOTSWAPPED "NPY_ARRAY_NOTSWAPPED") (0x200), [`NPY_ARRAY_WRITEABLE`](array.md#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") (0x400) 비트 중 임의의 것입니다. [`NPY_ARRAY_ALIGNED`](array.md#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED"), [`NPY_ARRAY_C_CONTIGUOUS`](array.md#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS"), [`NPY_ARRAY_F_CONTIGUOUS`](array.md#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS") 플래그는 사실 다른 매개변수로부터 결정할 수 있습니다. 플래그 [`NPY_ARR_HAS_DESCR`](../arrays.interface.md#c.NPY_ARR_HAS_DESCR "NPY_ARR_HAS_DESCR") (0x800)를 설정하여, 버전 3 배열 인터페이스를 사용하는 객체에 구조체의 descr 멤버가 있음을 알릴 수도 있습니다(버전 2 배열 인터페이스를 사용하는 객체는 이를 무시합니다).

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *shape**
    각 차원에서의 배열 크기를 담은 배열입니다.

  **[npy_intp](dtype.md#c.npy_intp "npy_intp") *strides**
    각 차원에서 다음 요소로 가기 위해 건너뛰어야 하는 바이트 수를 담은 배열입니다.

  **void *data**
    배열의 첫 번째 요소를 *가리키는* 포인터입니다.

  **PyObject *descr**
    데이터 타입을 더 자세히 설명하는 Python 객체입니다([`__array_interface__`](../arrays.interface.md#object.__array_interface__ "object.__array_interface__")의 *descr* 키와 같습니다). *typekind*와 *itemsize*가 충분한 정보를 제공하면 `NULL`일 수 있습니다. *flags*에 [`NPY_ARR_HAS_DESCR`](../arrays.interface.md#c.NPY_ARR_HAS_DESCR "NPY_ARR_HAS_DESCR") 플래그가 켜져 있지 않으면 이 필드도 무시됩니다.

### 내부적으로 사용하는 구조체

코드는 내부적으로 주로 메모리 관리를 위해 몇 가지 추가 Python 객체를 사용합니다. 이 타입들은 Python에서 직접 접근할 수 없으며 C-API에도 노출되지 않습니다. 완전성을 위해, 그리고 코드 이해를 돕기 위해서만 여기에 포함했습니다.

**type PyUFunc_Loop1d**
  사용자 정의 데이터 타입의 정의된 시그니처마다 ufunc의 1차원 루프를 정의하는 데 필요한 정보를 담은 C 구조체의 단순 연결 리스트입니다.

**PyTypeObject PyArrayMapIter_Type**
  고급 인덱싱은 이 Python 타입으로 처리됩니다. 고급 배열 인덱싱에 필요한 변수를 담은 C 구조체를 느슨하게 감싼 래퍼일 뿐입니다.

**type PyArrayMapIterObject**
  [`PyArrayMapIter_Type`](#c.PyArrayMapIter_Type "PyArrayMapIter_Type")과 연결된 C 구조체입니다. 이 구조체는 고급 인덱스 매핑 코드를 이해하려고 할 때 유용합니다. `multiarray/mapping.h` 헤더에 정의되어 있습니다. 이 타입은 Python에 노출되지 않으며 C 구조체로 대체할 수도 있습니다. Python 타입이므로 참조 횟수 기반 메모리 관리를 활용합니다.

## NumPy C-API와 C 복소수

NumPy C-API를 사용하면 `complex.h`의 C 표준 타입으로 선언된 복소수 선언 `npy_cdouble`과 `npy_cfloat`에 접근할 수 있습니다. 안타깝게도 `complex.h`에는 `#define I ...`(실제 정의는 컴파일러에 따라 다름)가 들어 있습니다. 따라서 `#include <numpy/arrayobject.h>`를 하는 다운스트림 사용자에게는 `I`가 정의될 수 있으며, 코드에서 `double I;`와 같이 선언하면 다음과 같은 알기 어려운 컴파일러 오류가 발생합니다.

이 오류를 피하려면 다음을:

```python
#undef I
```

코드에 추가하면 됩니다.

버전 2.0에서 변경: `complex.h`의 포함은 NumPy 2에서 새로 도입되었으므로, 다른 `I`를 정의하는 코드라도 이전 버전에서는 `#undef I`가 필요하지 않았을 수 있습니다. NumPy 2.0.1에는 잠시 `#under I`가 포함되어 있었습니다.
