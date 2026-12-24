<!-- 원문: https://numpy.org/doc/stable/reference/c-api/array.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 배열 API

일급 지성인지를 가리는 시험은 상반되는 두 생각을

마음속에 동시에 품으면서도 여전히

제 기능을 할 수 있는 능력이다.

— *F. Scott Fitzgerald*

기술이 성공하려면 현실이 홍보보다

우선해야 한다. 자연은 속일 수 없기 때문이다.

— *Richard P. Feynman*

## 배열 구조와 데이터 접근

이 매크로들은 [`PyArrayObject`](types-and-structures.md#c.PyArrayObject "PyArrayObject") 구조체 멤버에 접근하며 `ndarraytypes.h`에 정의되어 있습니다. 입력 인수 *arr*은 [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject")*로 직접 해석할 수 있는 모든 PyObject*([`PyArray_Type`](types-and-structures.md#c.PyArray_Type "PyArray_Type")과 그 서브타입의 모든 인스턴스)일 수 있습니다.

**int PyArray_NDIM([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  배열의 차원 수입니다.

**int PyArray_FLAGS([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  [배열 플래그](#array-flags)를 나타내는 정수를 반환합니다.

**int PyArray_TYPE([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  이 배열 요소의 (내장) 타입 번호를 반환합니다.

**int PyArray_Pack(const [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr, void *item, const PyObject *value)**
  버전 2.0에 추가.

  dtype이 `descr`인 메모리 위치 `item`을 `value`로 설정합니다.

  이 함수는 Python 대입으로 배열 요소 하나를 설정하는 것과 같습니다. 성공하면 0을 반환하고, 실패하면 오류를 설정한 채 -1을 반환합니다.

  참고

  `descr`에 [`NPY_NEEDS_INIT`](types-and-structures.md#c.NPY_NEEDS_INIT "NPY_NEEDS_INIT") 플래그가 설정되어 있으면 데이터가 유효하거나 메모리가 0으로 채워져 있어야 합니다.

**int PyArray_SETITEM([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, void *itemptr, PyObject *obj)**
  obj를 변환하여 ndarray *arr*에서 itemptr이 가리키는 위치에 넣습니다. 오류가 발생하면 -1을, 성공하면 0을 반환합니다.

  참고

  일반적으로 임의의 Python 객체를 다룰 때는 [`PyArray_Pack`](#c.PyArray_Pack "PyArray_Pack") 사용을 권장합니다. 예를 들어 Setitem은 서로 다른 dtype 사이의 임의 캐스팅을 처리할 수 없습니다.

**void PyArray_ENABLEFLAGS([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, int flags)**
  지정한 배열 플래그를 켭니다. 이 함수는 유효성 검사를 하지 않으며, 무엇을 하고 있는지 알고 있다고 가정합니다.

**void PyArray_CLEARFLAGS([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, int flags)**
  지정한 배열 플래그를 끕니다. 이 함수는 유효성 검사를 하지 않으며, 무엇을 하고 있는지 알고 있다고 가정합니다.

**void *PyArray_DATA([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**

**char *PyArray_BYTES([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  이 두 매크로는 비슷하며 배열의 데이터 버퍼에 대한 포인터를 얻습니다. 첫 번째 매크로는 특정 포인터에 대입할 수 있고 또 그렇게 해야 하며, 두 번째 매크로는 제네릭 처리를 위한 것입니다. 연속이거나 정렬된 배열임을 보장하지 않았다면, 메모리 문제나 정렬 문제를 피하기 위해 배열의 데이터에 접근하는 방법을 반드시 이해하고 있어야 합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") *PyArray_DIMS([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  배열의 차원/형상에 대한 포인터를 반환합니다. 요소 개수는 배열의 차원 수와 일치합니다. 0차원 배열에서는 `NULL`을 반환할 수 있습니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") *PyArray_SHAPE([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  [`PyArray_DIMS`](#c.PyArray_DIMS "PyArray_DIMS")의 동의어로, Python의 [`shape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.shape.html#numpy.ndarray.shape "(numpyref에서)") 용례와 일관되도록 이름을 붙였습니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") *PyArray_STRIDES([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  배열의 스트라이드에 대한 포인터를 반환합니다. 요소 개수는 배열의 차원 수와 일치합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_DIM([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, int n)**
  *n* \(^{\textrm{th}}\) 차원의 형상을 반환합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_STRIDE([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, int n)**
  *n* \(^{\textrm{th}}\) 차원의 스트라이드를 반환합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_ITEMSIZE([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  이 배열 요소의 itemsize를 반환합니다.

  버전 1.7에서 사용 중단된 이전 API에서는 이 함수의 반환 타입이 `int`였다는 점에 유의하세요.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_SIZE([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  배열의 전체 크기(요소 개수)를 반환합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_Size(PyObject *obj)**
  *obj*가 ndarray의 서브클래스가 아니면 0을 반환합니다. 그렇지 않으면 배열의 전체 요소 개수를 반환합니다. [`PyArray_SIZE`](#c.PyArray_SIZE "PyArray_SIZE") (*obj*)의 더 안전한 버전입니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_NBYTES([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  배열이 사용하는 전체 바이트 수를 반환합니다.

**PyObject *PyArray_BASE([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  배열의 base 객체를 반환합니다. 대부분의 경우 이는 배열이 가리키는 메모리를 소유한 객체를 의미합니다.

  C API로 배열을 만들면서 자체 메모리를 지정하는 경우에는 [`PyArray_SetBaseObject`](#c.PyArray_SetBaseObject "PyArray_SetBaseObject") 함수를 사용하여 base를 해당 메모리를 소유한 객체로 설정해야 합니다.

  [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY") 플래그가 설정되어 있으면 의미가 달라집니다. 즉, base는 복사 해소(copy resolution) 시 현재 배열이 복사될 대상 배열입니다. base 프로퍼티를 이렇게 두 가지 기능에 겹쳐 사용하는 것은 향후 NumPy 버전에서 바뀔 가능성이 있습니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_DESCR([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  배열의 dtype 프로퍼티에 대한 빌린 참조를 반환합니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_DTYPE([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  PyArray_DESCR의 동의어로, Python의 ‘dtype’ 용례와 일관되도록 이름을 붙였습니다.

**PyObject *PyArray_GETITEM([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, void *itemptr)**
  ndarray *arr*에서 itemptr이 가리키는 위치에 있는 내장 타입의 Python 객체를 가져옵니다. 실패하면 `NULL`을 반환합니다.

  [`numpy.ndarray.item`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.item.html#numpy.ndarray.item "(numpyref에서)")은 PyArray_GETITEM과 동일합니다.

**int PyArray_FinalizeFunc([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, PyObject *obj)**
  `PyCapsule` [`__array_finalize__`](../arrays.classes.md#numpy.class.__array_finalize__ "numpy.class.__array_finalize__")가 가리키는 함수입니다. 첫 번째 인수는 새로 생성된 서브타입입니다. 두 번째 인수는 (NULL이 아니라면) “부모” 배열입니다(슬라이싱이나 부모를 명확히 구분할 수 있는 다른 연산으로 배열이 생성된 경우). 이 루틴은 원하는 것은 무엇이든 할 수 있습니다. 오류가 발생하면 -1을, 그렇지 않으면 0을 반환해야 합니다.

### 데이터 접근

이 함수와 매크로는 C에서 ndarray의 요소에 쉽게 접근할 수 있게 해 줍니다. 모든 배열에서 동작합니다. 그러나 배열의 데이터가 머신 바이트 순서가 아니거나, 정렬되지 않았거나, 쓰기 가능하지 않다면 접근할 때 주의해야 할 수 있습니다. 다시 말해, 무엇을 하고 있는지 알고 있거나 미리 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")를 사용하여 쓰기 가능하고 정렬되어 있으며 머신 바이트 순서인 배열임을 보장한 경우가 아니라면 플래그의 상태를 반드시 존중하세요. 모든 종류의 배열을 처리하려는 경우, 제대로 동작하지 않는 배열을 다루는 데 각 타입의 copyswap 함수가 유용합니다. 일부 플랫폼(예: Solaris)은 정렬되지 않은 데이터를 허용하지 않아, 정렬되지 않은 포인터를 역참조하면 비정상 종료됩니다. 다른 플랫폼(예: x86 Linux)은 정렬되지 않은 데이터에서 단지 더 느리게 동작합니다.

**void *PyArray_GetPtr([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *aobj, [npy_intp](dtype.md#c.npy_intp "npy_intp") *ind)**
  c 배열 *ind*로 주어진 N차원 인덱스에 있는 ndarray *aobj*의 데이터에 대한 포인터를 반환합니다(*ind*의 크기는 적어도 *aobj* ->nd여야 합니다). 반환된 포인터를 ndarray의 데이터 타입으로 타입 캐스팅하는 것이 좋을 수 있습니다.

**void *PyArray_GETPTR1([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj, [npy_intp](dtype.md#c.npy_intp "npy_intp") i)**

**void *PyArray_GETPTR2([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj, [npy_intp](dtype.md#c.npy_intp "npy_intp") i, [npy_intp](dtype.md#c.npy_intp "npy_intp") j)**

**void *PyArray_GETPTR3([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj, [npy_intp](dtype.md#c.npy_intp "npy_intp") i, [npy_intp](dtype.md#c.npy_intp "npy_intp") j, [npy_intp](dtype.md#c.npy_intp "npy_intp") k)**

**void *PyArray_GETPTR4([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj, [npy_intp](dtype.md#c.npy_intp "npy_intp") i, [npy_intp](dtype.md#c.npy_intp "npy_intp") j, [npy_intp](dtype.md#c.npy_intp "npy_intp") k, [npy_intp](dtype.md#c.npy_intp "npy_intp") l)**
  ndarray *obj*에서 주어진 좌표의 요소에 빠르게 인라인으로 접근합니다. *obj*는 각각 1, 2, 3, 4차원이어야 합니다(이는 검사하지 않습니다). 해당하는 *i*, *j*, *k*, *l* 좌표는 어떤 정수든 될 수 있지만 `npy_intp`로 해석됩니다. 반환된 포인터를 ndarray의 데이터 타입으로 타입 캐스팅하는 것이 좋을 수 있습니다.

## 배열 생성

### 처음부터 만들기

**PyObject *PyArray_NewFromDescr(PyTypeObject *subtype, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr, int nd, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dims, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *strides, void *data, int flags, PyObject *obj)**
  이 함수는 *descr*에 대한 참조를 가로챕니다. 이를 얻는 가장 쉬운 방법은 [`PyArray_DescrFromType`](#c.PyArray_DescrFromType "PyArray_DescrFromType")을 사용하는 것입니다.

  주된 배열 생성 함수입니다. 대부분의 새 배열은 이 유연한 함수로 생성됩니다.

  반환되는 객체는 Python 타입 *subtype*의 객체이며, 이 타입은 [`PyArray_Type`](types-and-structures.md#c.PyArray_Type "PyArray_Type")의 서브타입이어야 합니다. 배열은 *dims*로 기술되는 *nd*개의 차원을 가집니다. 새 배열의 데이터 타입 디스크립터는 *descr*입니다.

  *subtype*이 기본 [`&PyArray_Type`](types-and-structures.md#c.PyArray_Type "PyArray_Type")이 아니라 배열 서브클래스이면, *obj*는 서브클래스의 [`__array_finalize__`](../arrays.classes.md#numpy.class.__array_finalize__ "numpy.class.__array_finalize__") 메서드에 전달할 객체입니다.

  *data*가 `NULL`이면 초기화되지 않은 새 메모리가 할당되며, *flags*를 0이 아닌 값으로 지정하여 Fortran 방식 연속 배열임을 나타낼 수 있습니다. 메모리를 초기화하려면 [`PyArray_FILLWBYTE`](#c.PyArray_FILLWBYTE "PyArray_FILLWBYTE")를 사용하세요.

  *data*가 `NULL`이 아니면 배열에 사용할 메모리를 가리키는 것으로 가정하고, *flags* 인수를 배열의 새 플래그로 사용합니다(다만 새 배열의 [`NPY_ARRAY_OWNDATA`](#c.NPY_ARRAY_OWNDATA "NPY_ARRAY_OWNDATA"), [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY") 플래그 상태는 재설정됩니다).

  또한 *data*가 NULL이 아니면 *strides*도 제공할 수 있습니다. *strides*가 `NULL`이면 배열 스트라이드는 C 방식 연속(기본값) 또는 Fortran 방식 연속(*data* = `NULL`일 때 *flags*가 0이 아니거나, *data*가 NULL이 아닐 때 *flags* & [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS")가 0이 아닌 경우)으로 계산됩니다. 제공된 *dims*와 *strides*는 모두 새 배열 객체를 위해 새로 할당된 차원 배열과 스트라이드 배열로 복사됩니다.

  [`PyArray_CheckStrides`](#c.PyArray_CheckStrides "PyArray_CheckStrides")는 `NULL`이 아닌 스트라이드 정보를 확인하는 데 도움이 됩니다.

  `data`를 제공하면 배열의 수명 동안 유효하게 유지되어야 합니다. 이를 관리하는 한 가지 방법은 [`PyArray_SetBaseObject`](#c.PyArray_SetBaseObject "PyArray_SetBaseObject")를 사용하는 것입니다.

**PyObject *PyArray_NewLikeArray([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *prototype, [NPY_ORDER](#c.NPY_ORDER "NPY_ORDER") order, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr, int subok)**
  이 함수는 *descr*이 NULL이 아니면 그에 대한 참조를 가로챕니다. 이 배열 생성 루틴을 사용하면 기존 배열의 형상과 메모리 레이아웃에 맞는 새 배열을 편리하게 생성할 수 있으며, 레이아웃이나 데이터 타입을 변경할 수도 있습니다.

  *order*가 [`NPY_ANYORDER`](#c.NPY_ORDER.NPY_ANYORDER "NPY_ANYORDER")일 때 *prototype*이 fortran 배열이면 결과 순서는 [`NPY_FORTRANORDER`](#c.NPY_ORDER.NPY_FORTRANORDER "NPY_FORTRANORDER")이고, 그렇지 않으면 [`NPY_CORDER`](#c.NPY_ORDER.NPY_CORDER "NPY_CORDER")입니다. *order*가 [`NPY_KEEPORDER`](#c.NPY_ORDER.NPY_KEEPORDER "NPY_KEEPORDER")일 때는 *prototype*의 축이 C 순서나 Fortran 순서가 아니더라도 결과 순서가 *prototype*의 순서와 일치합니다.

  *descr*이 NULL이면 *prototype*의 데이터 타입이 사용됩니다.

  *subok*가 1이면 새로 생성되는 배열은 *prototype*의 서브타입을 사용하여 만들어지고, 그렇지 않으면 기본 클래스 배열이 생성됩니다.

**PyObject *PyArray_New(PyTypeObject *subtype, int nd, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dims, int type_num, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *strides, void *data, int itemsize, int flags, PyObject *obj)**
  [`PyArray_NewFromDescr`](#c.PyArray_NewFromDescr "PyArray_NewFromDescr") (…)와 비슷하지만 데이터 타입 디스크립터를 *type_num*과 *itemsize*로 지정합니다. 여기서 *type_num*은 내장(또는 사용자 정의) 타입에 해당합니다. 타입의 바이트 수가 항상 같으면 itemsize는 무시됩니다. 그렇지 않으면 itemsize가 이 배열의 특정 크기를 지정합니다.

경고

데이터를 [`PyArray_NewFromDescr`](#c.PyArray_NewFromDescr "PyArray_NewFromDescr")이나 [`PyArray_New`](#c.PyArray_New "PyArray_New")에 전달한 경우, 새 배열이 삭제될 때까지 이 메모리를 해제하면 안 됩니다. 이 데이터가 다른 Python 객체에서 온 것이라면, 그 객체에 `Py_INCREF`를 사용하고 새 배열의 base 멤버가 그 객체를 가리키도록 설정하면 됩니다. 스트라이드를 전달하는 경우에는 배열의 차원, itemsize, 데이터와 일관되어야 합니다.

**PyObject *PyArray_SimpleNew(int nd, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dims, int typenum)**
  타입이 *typenum*이고 *nd*개 차원 각각의 크기가 정수 배열 *dims*로 주어지는, 초기화되지 않은 새 배열을 생성합니다. 배열의 메모리는 초기화되지 않습니다(다만 typenum이 [`NPY_OBJECT`](dtype.md#c.NPY_TYPES.NPY_OBJECT "NPY_OBJECT")이면 배열의 각 요소가 NULL로 설정됩니다). *typenum* 인수로 [`NPY_FLOAT`](dtype.md#c.NPY_TYPES.NPY_FLOAT "NPY_FLOAT")나 [`NPY_LONG`](dtype.md#c.NPY_TYPES.NPY_LONG "NPY_LONG") 같은 내장 데이터 타입을 무엇이든 지정할 수 있습니다. 원한다면 [`PyArray_FILLWBYTE`](#c.PyArray_FILLWBYTE "PyArray_FILLWBYTE") (return_object, 0)를 사용하여 배열의 메모리를 0으로 설정할 수 있습니다. 이 함수로는 유연한 타입(flexible-type) 배열을 생성할 수 없습니다(itemsize를 지정하지 않으므로).

**PyObject *PyArray_SimpleNewFromData(int nd, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dims, int typenum, void *data)**
  주어진 포인터가 가리키는 *data*를 감싸는 배열 래퍼를 생성합니다. 배열 플래그의 기본값은 데이터 영역이 제대로 동작하며 C 방식 연속임을 나타냅니다. 배열의 형상은 길이가 *nd*인 c 배열 *dims*로 주어집니다. 배열의 데이터 타입은 *typenum*으로 나타냅니다. 데이터가 참조 카운팅되는 다른 Python 객체에서 온 것이라면, 포인터를 전달한 뒤 이 객체의 참조 카운트를 증가시켜야 하고, 반환된 ndarray의 base 멤버는 데이터를 소유한 Python 객체를 가리켜야 합니다. 이렇게 하면 반환된 배열이 존재하는 동안 제공된 메모리가 해제되지 않습니다.

**PyObject *PyArray_SimpleNewFromDescr(int nd, [npy_int](dtype.md#c.npy_int "npy_int") const *dims, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  이 함수는 *descr*에 대한 참조를 가로챕니다.

  제공된 데이터 타입 디스크립터 *descr*을 가지며 *nd*와 *dims*로 정해지는 형상의 새 배열을 생성합니다.

**void PyArray_FILLWBYTE(PyObject *obj, int val)**
  *obj*가 가리키는 배열(ndarray 또는 그 서브클래스여야 합니다)을 *val*(바이트로 평가됨)의 내용으로 채웁니다. 이 매크로는 memset을 호출하므로 obj는 연속이어야 합니다.

**PyObject *PyArray_Zeros(int nd, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dims, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, int fortran)**
  형상이 *dims*로, 데이터 타입이 *dtype*으로 주어지는 새 *nd*차원 배열을 만듭니다. *fortran*이 0이 아니면 Fortran 순서 배열을, 그렇지 않으면 C 순서 배열을 생성합니다. 메모리를 0으로 채웁니다(*dtype*이 [`NPY_OBJECT`](dtype.md#c.NPY_TYPES.NPY_OBJECT "NPY_OBJECT")에 해당하면 0 객체로 채웁니다).

**PyObject *PyArray_ZEROS(int nd, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dims, int type_num, int fortran)**
  [`PyArray_Zeros`](#c.PyArray_Zeros "PyArray_Zeros")의 매크로 형태로, 데이터 타입 객체 대신 타입 번호를 받습니다.

**PyObject *PyArray_Empty(int nd, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dims, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, int fortran)**
  형상이 *dims*로, 데이터 타입이 *dtype*으로 주어지는 새 *nd*차원 배열을 만듭니다. *fortran*이 0이 아니면 Fortran 순서 배열을, 그렇지 않으면 C 순서 배열을 생성합니다. 데이터 타입이 [`NPY_OBJECT`](dtype.md#c.NPY_TYPES.NPY_OBJECT "NPY_OBJECT")에 해당하는 경우에는 배열을 `Py_None`으로 채우고, 그 외에는 배열이 초기화되지 않습니다.

**PyObject *PyArray_EMPTY(int nd, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dims, int typenum, int fortran)**
  [`PyArray_Empty`](#c.PyArray_Empty "PyArray_Empty")의 매크로 형태로, 데이터 타입 객체 대신 타입 번호 *typenum*을 받습니다.

**PyObject *PyArray_Arange(double start, double stop, double step, int typenum)**
  *start*부터 *stop*(미포함)까지 *step*씩 증가하는 데이터 타입 *typenum*의 새 1차원 배열을 만듭니다. **arange** (*start*, *stop*, *step*, dtype)와 같습니다.

**PyObject *PyArray_ArangeObj(PyObject *start, PyObject *stop, PyObject *step, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  `start`부터 `stop`(미포함)까지 `step`씩 증가하며 데이터 타입이 `descr`로 정해지는 새 1차원 배열을 만듭니다. arange( `start`, `stop`, `step`, `typenum` )와 같습니다.

**int PyArray_SetBaseObject([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, PyObject *obj)**
  이 함수는 `obj`에 대한 **참조를 가로채어** `arr`의 base 프로퍼티로 설정합니다.

  자체 메모리 버퍼를 매개변수로 전달하여 배열을 만드는 경우, 메모리 버퍼의 수명이 적절하도록 배열의 *base* 프로퍼티를 설정해야 합니다.

  반환값은 성공하면 0, 실패하면 -1입니다.

  제공된 객체가 배열이면, 이 함수는 *base* 포인터의 체인을 따라가 각 배열이 메모리의 소유자를 직접 가리키게 합니다. base가 한 번 설정되면 다른 값으로 변경할 수 없습니다.

### 다른 객체에서 만들기

**PyObject *PyArray_FromAny(PyObject *op, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, int min_depth, int max_depth, int requirements, PyObject *context)**
  중첩 시퀀스나 배열 인터페이스를 노출하는 객체 *op*에서 배열을 얻는 데 사용하는 주된 함수입니다. 매개변수로 필요한 *dtype*, 허용되는 최소(*min_depth*) 및 최대(*max_depth*) 차원 수, 그 밖의 배열에 대한 *requirements*를 지정할 수 있습니다. 이 함수는 dtype 인수에 대한 **참조를 가로챕니다**. 이 인수는 원하는 데이터 타입(필요한 바이트 순서 포함)을 나타내는 [`PyArray_Descr`](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") 구조체여야 합니다. *dtype* 인수는 `NULL`일 수 있으며, 이는 어떤 데이터 타입(및 바이트 순서)이든 허용됨을 나타냅니다. `flags`에 [`NPY_ARRAY_FORCECAST`](#c.NPY_ARRAY_FORCECAST "NPY_ARRAY_FORCECAST")가 없으면, 객체에서 해당 데이터 타입을 안전하게 얻을 수 없을 때 이 호출은 오류를 생성합니다. *dtype*에 `NULL`을 사용하면서 배열이 바이트 스왑되지 않았음을 보장하려면 [`PyArray_CheckFromAny`](#c.PyArray_CheckFromAny "PyArray_CheckFromAny")를 사용하세요. 깊이 매개변수 중 어느 하나라도 값이 0이면 그 매개변수는 무시됩니다. 다음 배열 플래그를 (*예를 들어* |를 사용하여) 더해 *requirements* 인수를 만들 수 있습니다. 코드가 일반적인 배열(*예를 들어* 스트라이드가 있거나, 바이트 스왑되었거나, 정렬되지 않은 배열)을 처리할 수 있다면 *requirements*는 0일 수 있습니다. 또한 *op*가 이미 배열이 아니면(또는 배열 인터페이스를 노출하지 않으면) 새 배열이 생성되고 시퀀스 프로토콜을 사용하여 *op*의 내용으로 채워집니다. 새 배열의 flags 멤버는 [`NPY_ARRAY_DEFAULT`](#c.NPY_ARRAY_DEFAULT "NPY_ARRAY_DEFAULT")가 됩니다. *context* 인수는 사용되지 않습니다.

  **[`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS")**
    반환되는 배열이 C 방식 연속이 되도록 합니다.

  **[`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS")**
    반환되는 배열이 Fortran 방식 연속이 되도록 합니다.

  **[`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED")**
    반환되는 배열이 데이터 타입에 맞는 올바른 경계에 정렬되도록 합니다. 정렬된 배열은 데이터 포인터와 모든 스트라이드 인자가 데이터 타입 디스크립터의 정렬 인자의 배수입니다.

  **[`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE")**
    반환되는 배열에 쓸 수 있도록 합니다.

  **[`NPY_ARRAY_ENSURECOPY`](#c.NPY_ARRAY_ENSURECOPY "NPY_ARRAY_ENSURECOPY")**
    *op*의 사본이 만들어지도록 합니다. 이 플래그가 없으면 피할 수 있는 한 데이터를 복사하지 않습니다.

  **[`NPY_ARRAY_ENSUREARRAY`](#c.NPY_ARRAY_ENSUREARRAY "NPY_ARRAY_ENSUREARRAY")**
    결과가 기본 클래스 ndarray가 되도록 합니다. 기본적으로 *op*가 ndarray 서브클래스의 인스턴스이면 같은 서브클래스의 인스턴스가 반환됩니다. 이 플래그를 설정하면 대신 ndarray 객체가 반환됩니다.

  **[`NPY_ARRAY_FORCECAST`](#c.NPY_ARRAY_FORCECAST "NPY_ARRAY_FORCECAST")**
    안전하게 할 수 없더라도 출력 타입으로 강제로 캐스팅합니다. 이 플래그가 없으면 안전하게 할 수 있을 때만 데이터 캐스팅이 일어나고, 그렇지 않으면 오류가 발생합니다.

  **[`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY")**
    *op*가 이미 배열이지만 요구 사항을 만족하지 않으면 (요구 사항을 만족하는) 사본이 만들어집니다. 이 플래그가 있고 (이미 배열인 객체의) 사본을 만들어야 하면, 반환되는 사본에 해당 [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY") 플래그가 설정되고 *op*는 읽기 전용이 됩니다. 반드시 [`PyArray_ResolveWritebackIfCopy`](#c.PyArray_ResolveWritebackIfCopy "PyArray_ResolveWritebackIfCopy")를 호출하여 내용을 *op*에 다시 복사해야 하며, 그러면 *op* 배열은 다시 쓰기 가능해집니다. *op*가 처음부터 쓰기 가능하지 않거나 이미 배열이 아니면 오류가 발생합니다.

  [배열 플래그의 조합](#combinations-of-array-flags)도 추가할 수 있습니다.

**PyObject *PyArray_CheckFromAny(PyObject *op, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, int min_depth, int max_depth, int requirements, PyObject *context)**
  [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny") (…)와 거의 동일하지만, *requirements*에 [`NPY_ARRAY_NOTSWAPPED`](#c.NPY_ARRAY_NOTSWAPPED "NPY_ARRAY_NOTSWAPPED")(*dtype*의 지정을 재정의함)와 [`NPY_ARRAY_ELEMENTSTRIDES`](#c.NPY_ARRAY_ELEMENTSTRIDES "NPY_ARRAY_ELEMENTSTRIDES")가 포함될 수 있습니다. 후자는 스트라이드가 요소 크기의 배수라는 의미에서 배열이 정렬되어야 함을 나타냅니다.

**PyObject *PyArray_FromArray([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *op, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *newtype, int requirements)**
  *op*가 이미 배열이지만 특정 *newtype*(바이트 순서 포함)이어야 하거나 특정 *requirements*가 있는 경우를 위한 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")의 특수한 경우입니다.

**PyObject *PyArray_FromStructInterface(PyObject *op)**
  [`__array_struct__`](../arrays.interface.md#object.__array_struct__ "object.__array_struct__") 어트리뷰트를 노출하고 배열 인터페이스 프로토콜을 따르는 Python 객체에서 ndarray 객체를 반환합니다. 객체에 이 어트리뷰트가 없으면 `Py_NotImplemented`에 대한 빌린 참조가 반환됩니다.

**PyObject *PyArray_FromInterface(PyObject *op)**
  배열 인터페이스 프로토콜에 따라 [`__array_interface__`](../arrays.interface.md#object.__array_interface__ "object.__array_interface__") 어트리뷰트를 노출하는 Python 객체에서 ndarray 객체를 반환합니다. 객체에 이 어트리뷰트가 없으면 `Py_NotImplemented`에 대한 빌린 참조가 반환됩니다.

**PyObject *PyArray_FromArrayAttr(PyObject *op, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, PyObject *context)**
  [`__array__`](../arrays.classes.md#numpy.class.__array__ "numpy.class.__array__") 메서드를 노출하는 Python 객체에서 ndarray 객체를 반환합니다. [`__array__`](../arrays.classes.md#numpy.class.__array__ "numpy.class.__array__")의 서드파티 구현은 `dtype`과 `copy` 키워드 인수를 받아야 합니다. `context`는 사용되지 않습니다.

**PyObject *PyArray_ContiguousFromAny(PyObject *op, int typenum, int min_depth, int max_depth)**
  이 함수는 중첩 시퀀스나 배열 인터페이스를 내보내는 객체 *op*에서, 열거된 *typenum*으로 주어지는 (유연하지 않은) 타입의 배열을 반환합니다. 이 배열은 (C 방식) 연속이고 제대로 동작하며, 최소 깊이는 *min_depth*, 최대 깊이는 *max_depth*입니다. requirements를 [`NPY_ARRAY_DEFAULT`](#c.NPY_ARRAY_DEFAULT "NPY_ARRAY_DEFAULT")로, type 인수의 type_num 멤버를 *typenum*으로 설정하여 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")를 호출하는 것과 같습니다.

**PyObject *PyArray_ContiguousFromObject(PyObject *op, int typenum, int min_depth, int max_depth)**
  이 함수는 중첩 시퀀스나 배열 인터페이스를 내보내는 객체에서 제대로 동작하는 C 방식 연속 배열을 반환합니다. 배열이 가질 수 있는 최소 차원 수는 *min_depth*로, 최대 차원 수는 *max_depth*로 주어집니다. requirements를 [`NPY_ARRAY_DEFAULT`](#c.NPY_ARRAY_DEFAULT "NPY_ARRAY_DEFAULT")와 [`NPY_ARRAY_ENSUREARRAY`](#c.NPY_ARRAY_ENSUREARRAY "NPY_ARRAY_ENSUREARRAY")로 하여 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")를 호출하는 것과 같습니다.

**PyObject *PyArray_FromObject(PyObject *op, int typenum, int min_depth, int max_depth)**
  중첩 시퀀스나 배열 인터페이스를 내보내는 객체 op에서, 열거된 typenum으로 주어지는 타입의 정렬된 네이티브 바이트 순서 배열을 반환합니다. 배열이 가질 수 있는 최소 차원 수는 min_depth로, 최대 차원 수는 max_depth로 주어집니다. requirements를 BEHAVED로 설정하여 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")를 호출하는 것과 같습니다.

**PyObject *PyArray_EnsureArray(PyObject *op)**
  이 함수는 `op`에 대한 **참조를 가로채고** `op`가 기본 클래스 ndarray가 되도록 합니다. 배열 스칼라는 특수하게 처리하지만, 그 외에는 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny") ( `op`, NULL, 0, 0, [`NPY_ARRAY_ENSUREARRAY`](#c.NPY_ARRAY_ENSUREARRAY "NPY_ARRAY_ENSUREARRAY"), NULL)를 호출합니다.

**PyObject *PyArray_FromString(char *string, [npy_intp](dtype.md#c.npy_intp "npy_intp") slen, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, [npy_intp](dtype.md#c.npy_intp "npy_intp") num, char *sep)**
  길이가 `slen`인 바이너리 또는 (ASCII) 텍스트 `string`에서 단일 타입의 1차원 ndarray를 만듭니다. 생성할 배열의 데이터 타입은 `dtype`으로 주어집니다. num이 -1이면 문자열 전체를 **복사**하여 적절한 크기의 배열을 반환하고, 그렇지 않으면 `num`은 문자열에서 **복사**할 항목 수입니다. `sep`이 NULL(또는 “”)이면 문자열을 바이너리 데이터의 바이트로 해석하고, 그렇지 않으면 `sep`으로 구분된 부분 문자열을 데이터 타입 `dtype`의 항목으로 변환합니다. 일부 데이터 타입은 텍스트 모드로 읽을 수 없을 수 있으며, 그런 경우 오류가 발생합니다. 모든 오류는 NULL을 반환합니다.

**PyObject *PyArray_FromFile(FILE *fp, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, [npy_intp](dtype.md#c.npy_intp "npy_intp") num, char *sep)**
  바이너리 또는 텍스트 파일에서 단일 타입의 1차원 ndarray를 만듭니다. 열린 파일 포인터는 `fp`이고, 생성할 배열의 데이터 타입은 `dtype`으로 주어집니다. 이는 파일의 데이터와 일치해야 합니다. `num`이 -1이면 파일 끝까지 읽어 적절한 크기의 배열을 반환하고, 그렇지 않으면 `num`은 읽을 항목 수입니다. `sep`이 NULL(또는 “”)이면 파일을 바이너리 모드로 읽고, 그렇지 않으면 `sep`을 항목 구분자로 하여 텍스트 모드로 읽습니다. 일부 배열 타입은 텍스트 모드로 읽을 수 없으며, 이 경우 오류가 발생합니다.

**PyObject *PyArray_FromBuffer(PyObject *buf, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, [npy_intp](dtype.md#c.npy_intp "npy_intp") count, [npy_intp](dtype.md#c.npy_intp "npy_intp") offset)**
  (단일 세그먼트) 버퍼 프로토콜을 내보내는(또는 버퍼 프로토콜을 내보내는 객체를 반환하는 __buffer__ 어트리뷰트가 있는) 객체 `buf`에서 단일 타입의 1차원 ndarray를 만듭니다. 먼저 쓰기 가능한 버퍼를 시도한 다음 읽기 전용 버퍼를 시도합니다. 반환된 배열의 [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") 플래그는 어느 쪽이 성공했는지를 반영합니다. 데이터는 객체의 메모리 위치 시작점에서 `offset` 바이트 떨어진 곳에서 시작하는 것으로 가정합니다. 버퍼에 있는 데이터의 타입은 데이터 타입 디스크립터 `dtype.`에 따라 해석됩니다. `count`가 음수이면 버퍼 크기와 요청한 itemsize로부터 결정되고, 그렇지 않으면 `count`는 버퍼에서 변환할 요소 개수를 나타냅니다.

**int PyArray_CopyInto([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *dest, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *src)**
  필요하면 데이터 타입 변환을 수행하면서 원본 배열 `src`에서 대상 배열 `dest`로 복사합니다. 오류가 발생하면 -1을, 그렇지 않으면 0을 반환합니다. `src`의 형상은 `dest`의 형상으로 브로드캐스팅할 수 있어야 합니다. NumPy는 두 배열을 복사할 때 메모리가 겹치는지 검사합니다.

**int PyArray_CopyObject([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *dest, PyObject *src)**
  배열 강제 변환 규칙에 따라 객체 `src`를 NumPy 배열 `dest`에 대입합니다. 기본적으로 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")와 동일하지만 출력 배열에 직접 대입합니다. 성공하면 0을, 실패하면 -1을 반환합니다.

**[PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *PyArray_GETCONTIGUOUS(PyObject *op)**
  `op`가 이미 (C 방식) 연속이고 제대로 동작하면 참조만 반환하고, 그렇지 않으면 배열의 (연속이며 제대로 동작하는) 사본을 반환합니다. 매개변수 op는 ndarray(또는 그 서브클래스)여야 하며, 이에 대한 검사는 하지 않습니다.

**PyObject *PyArray_FROM_O(PyObject *obj)**
  `obj`를 ndarray로 변환합니다. 인수는 중첩 시퀀스나 배열 인터페이스를 내보내는 객체라면 무엇이든 될 수 있습니다. 다른 인수에 `NULL`, 0, 0, 0을 사용하는 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")의 매크로 형태입니다. 이 매크로를 사용하려면 코드가 모든 데이터 타입 디스크립터와 모든 데이터 플래그 조합을 처리할 수 있어야 합니다.

**PyObject *PyArray_FROM_OF(PyObject *obj, int requirements)**
  [`PyArray_FROM_O`](#c.PyArray_FROM_O "PyArray_FROM_O")와 비슷하지만, 결과 배열이 가져야 하는 속성을 나타내는 *requirements* 인수를 받을 수 있습니다. 강제할 수 있는 요구 사항은 [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS"), [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS"), [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED"), [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE"), [`NPY_ARRAY_NOTSWAPPED`](#c.NPY_ARRAY_NOTSWAPPED "NPY_ARRAY_NOTSWAPPED"), [`NPY_ARRAY_ENSURECOPY`](#c.NPY_ARRAY_ENSURECOPY "NPY_ARRAY_ENSURECOPY"), [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY"), [`NPY_ARRAY_FORCECAST`](#c.NPY_ARRAY_FORCECAST "NPY_ARRAY_FORCECAST"), [`NPY_ARRAY_ENSUREARRAY`](#c.NPY_ARRAY_ENSUREARRAY "NPY_ARRAY_ENSUREARRAY")입니다. 다음과 같은 표준 플래그 조합도 사용할 수 있습니다.

**PyObject *PyArray_FROM_OT(PyObject *obj, int typenum)**
  [`PyArray_FROM_O`](#c.PyArray_FROM_O "PyArray_FROM_O")와 비슷하지만, 반환되는 배열의 타입 번호를 지정하는 *typenum* 인수를 받을 수 있습니다.

**PyObject *PyArray_FROM_OTF(PyObject *obj, int typenum, int requirements)**
  [`PyArray_FROM_OF`](#c.PyArray_FROM_OF "PyArray_FROM_OF")와 [`PyArray_FROM_OT`](#c.PyArray_FROM_OT "PyArray_FROM_OT")를 결합한 것으로, *typenum* 인수와 *flags* 인수를 모두 제공할 수 있습니다.

**PyObject *PyArray_FROMANY(PyObject *obj, int typenum, int min, int max, int requirements)**
  [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")와 비슷하지만 데이터 타입을 타입 번호로 지정합니다. [`PyArray_DescrFromType`](#c.PyArray_DescrFromType "PyArray_DescrFromType") (*typenum*)이 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")에 직접 전달됩니다. 이 매크로는 requirements로 [`NPY_ARRAY_ENSURECOPY`](#c.NPY_ARRAY_ENSURECOPY "NPY_ARRAY_ENSURECOPY")가 전달되면 requirements에 [`NPY_ARRAY_DEFAULT`](#c.NPY_ARRAY_DEFAULT "NPY_ARRAY_DEFAULT")도 추가합니다.

**PyObject *PyArray_CheckAxis(PyObject *obj, int *axis, int requirements)**
  axis= 키워드를 받으며 axis 인수가 None일 때도 올바르게 동작하는 함수와 메서드의 기능을 캡슐화합니다. 입력 배열은 `obj`이고, `*axis`는 변환된 정수이며(따라서 `*axis == NPY_RAVEL_AXIS`이면 None 값입니다), `requirements`는 `obj`에 필요한 속성을 지정합니다. 출력은 요구 사항을 만족하도록 입력을 변환한 버전이며, 필요하면 평탄화가 이루어집니다. 출력 시 `*axis`의 음수 값은 변환되고, 새 값이 `obj`의 형상과 일관되는지 검사합니다.

## 타입 다루기

### Python 타입의 일반 검사

**int PyArray_Check(PyObject *op)**
  *op*가 [`PyArray_Type`](types-and-structures.md#c.PyArray_Type "PyArray_Type")의 서브타입을 타입으로 갖는 Python 객체이면 참으로 평가됩니다.

**int PyArray_CheckExact(PyObject *op)**
  *op*가 타입이 [`PyArray_Type`](types-and-structures.md#c.PyArray_Type "PyArray_Type")인 Python 객체이면 참으로 평가됩니다.

**int PyArray_HasArrayInterface(PyObject *op, PyObject *out)**
  `op`가 배열 인터페이스의 일부라도 구현하면, `out`에는 해당 인터페이스를 사용해 새로 생성된 ndarray에 대한 새 참조가 들어가고, 변환 중 오류가 발생하면 `out`에 `NULL`이 들어갑니다. 그렇지 않으면 out에는 `Py_NotImplemented`에 대한 빌린 참조가 들어가고 오류 조건은 설정되지 않습니다.

**int PyArray_HasArrayInterfaceType(PyObject *op, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, PyObject *context, PyObject *out)**
  `op`가 배열 인터페이스의 일부라도 구현하면, `out`에는 해당 인터페이스를 사용해 새로 생성된 ndarray에 대한 새 참조가 들어가고, 변환 중 오류가 발생하면 `out`에 `NULL`이 들어갑니다. 그렇지 않으면 out에는 Py_NotImplemented에 대한 빌린 참조가 들어가고 오류 조건은 설정되지 않습니다. 이 버전에서는 배열 인터페이스 중 [`__array__`](../arrays.classes.md#numpy.class.__array__ "numpy.class.__array__") 어트리뷰트를 찾는 부분에서 dtype을 설정할 수 있습니다. *context*는 사용되지 않습니다.

**int PyArray_IsZeroDim(PyObject *op)**
  *op*가 [`PyArray_Type`](types-and-structures.md#c.PyArray_Type "PyArray_Type")(또는 그 서브클래스)의 인스턴스이고 0차원이면 참으로 평가됩니다.

**PyArray_IsScalar(op, cls)**
  *op*가 `Py{cls}ArrType_Type`의 인스턴스이면 참으로 평가됩니다.

**int PyArray_CheckScalar(PyObject *op)**
  *op*가 배열 스칼라([`PyGenericArrType_Type`](types-and-structures.md#c.PyGenericArrType_Type "PyGenericArrType_Type") 서브타입의 인스턴스)이거나, 차원 수가 0인 [`PyArray_Type`](types-and-structures.md#c.PyArray_Type "PyArray_Type")(또는 그 서브클래스)의 인스턴스이면 참으로 평가됩니다.

**int PyArray_IsPythonNumber(PyObject *op)**
  *op*가 내장 숫자 타입(int, float, complex, long, bool)의 인스턴스이면 참으로 평가됩니다.

**int PyArray_IsPythonScalar(PyObject *op)**
  *op*가 내장 Python 스칼라 객체(int, float, complex, bytes, str, long, bool)이면 참으로 평가됩니다.

**int PyArray_IsAnyScalar(PyObject *op)**
  *op*가 Python 스칼라 객체([`PyArray_IsPythonScalar`](#c.PyArray_IsPythonScalar "PyArray_IsPythonScalar") 참고)이거나 배열 스칼라([`PyGenericArrType_Type`](types-and-structures.md#c.PyGenericArrType_Type "PyGenericArrType_Type") 서브타입의 인스턴스)이면 참으로 평가됩니다.

**int PyArray_CheckAnyScalar(PyObject *op)**
  *op*가 Python 스칼라 객체([`PyArray_IsPythonScalar`](#c.PyArray_IsPythonScalar "PyArray_IsPythonScalar") 참고)이거나, 배열 스칼라([`PyGenericArrType_Type`](types-and-structures.md#c.PyGenericArrType_Type "PyGenericArrType_Type") 서브타입의 인스턴스)이거나, 차원 수가 0인 [`PyArray_Type`](types-and-structures.md#c.PyArray_Type "PyArray_Type") 서브타입의 인스턴스이면 참으로 평가됩니다.

### 데이터 타입 접근자

일부 디스크립터 어트리뷰트는 항상 정의되어 있지 않을 수 있으며, 직접 접근해서는 안 되거나 접근할 수 없습니다.

버전 2.0에서 변경: NumPy 2.0 이전에는 ABI가 달랐으며 사용자 DType에 불필요하게 컸습니다. 이 접근자들은 모두 2.0에서 추가되었으며 백포트할 수 있습니다([PyArray_Descr 구조체가 변경되었습니다](../../numpy_2_0_migration_guide.md#migration-c-descr) 참고).

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyDataType_ELSIZE([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  데이터 타입의 요소 크기입니다(Python의 `itemsize`).

  참고

  `descr`이 배열에 연결되어 있으면 `PyArray_ITEMSIZE(arr)`를 사용할 수 있으며, 이는 모든 NumPy 버전에서 사용할 수 있습니다.

**void PyDataType_SET_ELSIZE([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr, [npy_intp](dtype.md#c.npy_intp "npy_intp") size)**
  itemsize를 설정할 수 있게 합니다. 현재는 새 크기로 문자열/bytes 데이터 타입을 정의하는 것이 관례이므로 이는 문자열/bytes 데이터 타입에 *대해서만* 의미가 있습니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyDataType_ALIGNMENT([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  데이터 타입의 정렬입니다.

**PyObject *PyDataType_METADATA([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  dtype에 연결된 메타데이터로, `NULL`이거나 딕셔너리입니다.

**PyObject *PyDataType_NAMES([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  `NULL`이거나 dtype에 연결된 구조화된 필드 이름의 튜플입니다.

**PyObject *PyDataType_FIELDS([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  `NULL`, `None` 또는 구조화된 dtype 필드의 딕셔너리입니다. 이 딕셔너리는 변경해서는 안 되며, NumPy가 앞으로 필드 저장 방식을 바꿀 수 있습니다.

  *np.dtype.fields*가 반환하는 것과 같은 딕셔너리입니다.

**[NpyAuxData](#c.NpyAuxData "NpyAuxData") *PyDataType_C_METADATA([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  디스크립터에 연결된 C 메타데이터 객체입니다. 이 접근자는 보통 필요하지 않습니다. C 메타데이터 필드는 datetime/timedelta 시간 단위 정보에 접근할 수 있게 해 줍니다.

**[PyArray_ArrayDescr](#c.PyDataType_SUBARRAY.PyArray_ArrayDescr "PyArray_ArrayDescr") *PyDataType_SUBARRAY([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  Python의 *np.dtype.base* 및 *np.dtype.shape*에 해당하는 하위 배열 dtype에 관한 정보입니다.

  이 값이 `NULL`이 아니면, 이 데이터 타입 디스크립터는 다른 데이터 타입 디스크립터의 C 방식 연속 배열입니다. 다시 말해, 이 디스크립터가 기술하는 각 요소는 실제로 다른 기본 디스크립터의 배열입니다. 이는 다른 데이터 타입 디스크립터의 필드를 위한 데이터 타입 디스크립터로 쓸 때 가장 유용합니다. 이 값이 `NULL`이 아니면 fields 멤버는 `NULL`이어야 합니다(다만 기본 디스크립터의 fields 멤버는 `NULL`이 아닐 수 있습니다).

  **type PyArray_ArrayDescr**
    ```c
    typedef struct {
        PyArray_Descr *base;
        PyObject *shape;
    } PyArray_ArrayDescr;
    ```

    **[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *base**
      기본 타입의 데이터 타입 디스크립터 객체입니다.

    **PyObject *shape**
      Python 튜플로 나타낸 하위 배열의 형상(항상 C 방식 연속)입니다.

**char PyDataType_TYPE([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  버전 2.5에 추가.

  데이터 타입 문자 코드입니다. [`numpy.dtype.char`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.char.html#numpy.dtype.char "(numpyref에서)")를 참고하세요. 내장 DType과 레거시 사용자 DType에만 설정됩니다. 그 외에는 널 문자(`b'\x00'`)입니다.

**char PyDataType_KIND([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  버전 2.5에 추가.

  데이터 타입 종류 문자 코드입니다. [`numpy.dtype.kind`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.kind.html#numpy.dtype.kind "(numpyref에서)")를 참고하세요. 내장 DType과 레거시 사용자 DType에만 설정됩니다. 그 외에는 널 문자(`b'\x00`)입니다.

**char PyDataType_BYTEORDER([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  버전 2.5에 추가.

  데이터 타입 바이트 순서 문자 코드입니다. `'='`(네이티브), `'<'`(리틀 엔디안), `'>'`(빅 엔디안), `'|'`(해당 없음) 중 하나입니다. [`numpy.dtype.byteorder`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.byteorder.html#numpy.dtype.byteorder "(numpyref에서)")를 참고하세요.

**PyTypeObject *PyDataType_TYPEOBJ([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  버전 2.5에 추가.

  스칼라 타입의 타입 객체입니다. `PyArray_Descr` 구조체의 `typeobj` 멤버를 참고하세요. `PyArray_Descr` 구조체 레이아웃에 대한 전체 설명은 [`PyArray_Descr`](types-and-structures.md#c.PyArray_Descr "PyArray_Descr")을 참고하세요.

### 데이터 타입 검사

typenum 매크로의 인수는 열거된 배열 데이터 타입을 나타내는 정수입니다. 배열 타입 검사 매크로의 인수는 [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject")*로 직접 해석할 수 있는 PyObject*여야 합니다.

**int PyTypeNum_ISUNSIGNED(int num)**

**int PyDataType_ISUNSIGNED([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISUNSIGNED([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 부호 없는 정수를 나타냅니다.

**int PyTypeNum_ISSIGNED(int num)**

**int PyDataType_ISSIGNED([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISSIGNED([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 부호 있는 정수를 나타냅니다.

**int PyTypeNum_ISINTEGER(int num)**

**int PyDataType_ISINTEGER([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISINTEGER([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 임의의 정수를 나타냅니다.

**int PyTypeNum_ISFLOAT(int num)**

**int PyDataType_ISFLOAT([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISFLOAT([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 임의의 부동소수점 수를 나타냅니다.

**int PyTypeNum_ISCOMPLEX(int num)**

**int PyDataType_ISCOMPLEX([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISCOMPLEX([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 임의의 복소 부동소수점 수를 나타냅니다.

**int PyTypeNum_ISNUMBER(int num)**

**int PyDataType_ISNUMBER([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISNUMBER([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 임의의 정수, 부동소수점 수 또는 복소 부동소수점 수를 나타냅니다.

**int PyTypeNum_ISSTRING(int num)**

**int PyDataType_ISSTRING([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISSTRING([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 문자열 데이터 타입을 나타냅니다.

**int PyTypeNum_ISFLEXIBLE(int num)**

**int PyDataType_ISFLEXIBLE([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISFLEXIBLE([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 유연한 배열 타입([`NPY_STRING`](dtype.md#c.NPY_TYPES.NPY_STRING "NPY_STRING"), [`NPY_UNICODE`](dtype.md#c.NPY_TYPES.NPY_UNICODE "NPY_UNICODE"), [`NPY_VOID`](dtype.md#c.NPY_TYPES.NPY_VOID "NPY_VOID")) 중 하나를 나타냅니다.

**int PyDataType_ISUNSIZED([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**
  타입에 연결된 크기 정보가 없으며 크기를 조정할 수 있습니다. 유연한 dtype에 대해서만 호출해야 합니다. 배열에 연결된 타입은 항상 크기가 정해져 있으므로 이 매크로의 배열 형태는 존재하지 않습니다.

  필드가 없는 구조화된 데이터 타입에 대해 이제 이 함수는 False를 반환합니다.

**int PyTypeNum_ISUSERDEF(int num)**

**int PyDataType_ISUSERDEF([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISUSERDEF([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 사용자 정의 타입을 나타냅니다.

**int PyTypeNum_ISEXTENDED(int num)**

**int PyDataType_ISEXTENDED([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISEXTENDED([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 유연한 타입이거나 사용자 정의 타입입니다.

**int PyTypeNum_ISOBJECT(int num)**

**int PyDataType_ISOBJECT([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISOBJECT([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 객체 데이터 타입을 나타냅니다.

**int PyTypeNum_ISBOOL(int num)**

**int PyDataType_ISBOOL([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_ISBOOL([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입이 불리언 데이터 타입을 나타냅니다.

**int PyDataType_HASFIELDS([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr)**

**int PyArray_HASFIELDS([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  타입에 연결된 필드가 있습니다.

**int PyArray_ISNOTSWAPPED([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *m)**
  배열의 데이터 타입 디스크립터에 따라 ndarray *m*의 데이터 영역이 머신 바이트 순서이면 참으로 평가됩니다.

**int PyArray_ISBYTESWAPPED([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *m)**
  배열의 데이터 타입 디스크립터에 따라 ndarray *m*의 데이터 영역이 머신 바이트 순서가 **아니면** 참으로 평가됩니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") PyArray_EquivTypes([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *type1, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *type2)**
  *type1*과 *type2*가 이 플랫폼에서 실제로 동등한 타입을 나타내면 [`NPY_TRUE`](#c.NPY_TRUE "NPY_TRUE")를 반환합니다(각 타입의 fortran 멤버는 무시됩니다). 예를 들어 32비트 플랫폼에서는 [`NPY_LONG`](dtype.md#c.NPY_TYPES.NPY_LONG "NPY_LONG")과 [`NPY_INT`](dtype.md#c.NPY_TYPES.NPY_INT "NPY_INT")가 동등합니다. 그렇지 않으면 [`NPY_FALSE`](#c.NPY_FALSE "NPY_FALSE")를 반환합니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") PyArray_EquivArrTypes([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *a1, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *a2)**
  *a1*과 *a2*가 이 플랫폼에서 동등한 타입의 배열이면 [`NPY_TRUE`](#c.NPY_TRUE "NPY_TRUE")를 반환합니다.

**[npy_bool](dtype.md#c.npy_bool "npy_bool") PyArray_EquivTypenums(int typenum1, int typenum2)**
  유연한 데이터 타입은 받지 않지만 호출하기가 더 쉬울 수 있는 [`PyArray_EquivTypes`](#c.PyArray_EquivTypes "PyArray_EquivTypes") (…)의 특수한 경우입니다.

**int PyArray_EquivByteorders(int b1, int b2)**
  바이트 순서 문자 *b1*과 *b2*([`NPY_LITTLE`](#c.NPY_LITTLE "NPY_LITTLE"), [`NPY_BIG`](#c.NPY_BIG "NPY_BIG"), [`NPY_NATIVE`](#c.NPY_NATIVE "NPY_NATIVE"), [`NPY_IGNORE`](#c.NPY_IGNORE "NPY_IGNORE"))가 같거나, 네이티브 바이트 순서 지정이라는 면에서 동등하면 참입니다. 따라서 리틀 엔디안 머신에서는 [`NPY_LITTLE`](#c.NPY_LITTLE "NPY_LITTLE")과 [`NPY_NATIVE`](#c.NPY_NATIVE "NPY_NATIVE")가 동등하지만, 빅 엔디안 머신에서는 동등하지 않습니다.

### 데이터 타입 변환

**PyObject *PyArray_Cast([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, int typenum)**
  주로 Numeric C-API와의 하위 호환성과 유연하지 않은 타입으로의 단순한 캐스팅을 위한 것입니다. *arr*의 요소를 데이터 타입 *typenum*으로 캐스팅한 새 배열 객체를 반환합니다. *typenum*은 열거된 타입 중 하나여야 하며 유연한 타입이어서는 안 됩니다.

**PyObject *PyArray_CastToType([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *type, int fortran)**
  *arr*의 요소를 적절히 캐스팅하여 지정한 *type*의 새 배열을 반환합니다. fortran 인수는 출력 배열의 순서를 지정합니다.

**int PyArray_CastTo([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *in)**
  1.6부터 이 함수는 단순히 캐스팅을 처리하는 [`PyArray_CopyInto`](#c.PyArray_CopyInto "PyArray_CopyInto")를 호출합니다.

  배열 *in*의 요소를 배열 *out*으로 캐스팅합니다. 출력 배열은 쓰기 가능해야 하고, 요소 개수가 입력 배열 요소 개수의 정수배여야 하며(out에 둘 이상의 사본을 넣을 수 있습니다), 데이터 타입이 내장 타입 중 하나여야 합니다. 성공하면 0을, 오류가 발생하면 -1을 반환합니다.

**int PyArray_CanCastSafely(int fromtype, int totype)**
  데이터 타입이 *fromtype*인 배열을 정보 손실 없이 데이터 타입이 *totype*인 배열로 캐스팅할 수 있으면 0이 아닌 값을 반환합니다. 예외로, 64비트 정수를 64비트 부동소수점 값으로 캐스팅하는 것은 큰 정수에서 정밀도가 손실될 수 있더라도 허용됩니다. 명시적인 요청 없이 long double 사용이 확산되지 않게 하기 위해서입니다. 이 함수는 유연한 배열 타입의 길이는 검사하지 않습니다.

**int PyArray_CanCastTo([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *fromtype, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *totype)**
  NumPy 1.6 이상에서는 [`PyArray_CanCastTypeTo`](#c.PyArray_CanCastTypeTo "PyArray_CanCastTypeTo")가 이 함수를 대체합니다.

  PyArray_CanCastTypeTo(fromtype, totype, NPY_SAFE_CASTING)와 같습니다.

**int PyArray_CanCastTypeTo([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *fromtype, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *totype, [NPY_CASTING](#c.NPY_CASTING "NPY_CASTING") casting)**
  캐스팅 규칙 *casting*에 따라 데이터 타입이 *fromtype*(유연한 타입 포함 가능)인 배열을 데이터 타입이 *totype*(유연한 타입 포함 가능)인 배열로 안전하게 캐스팅할 수 있으면 0이 아닌 값을 반환합니다. [`NPY_SAFE_CASTING`](#c.NPY_CASTING.NPY_SAFE_CASTING "NPY_SAFE_CASTING")을 사용하는 단순 타입의 경우 기본적으로 [`PyArray_CanCastSafely`](#c.PyArray_CanCastSafely "PyArray_CanCastSafely")를 감싸는 래퍼이지만, 문자열이나 유니코드 같은 유연한 타입에서는 크기를 고려한 결과를 냅니다. 정수 및 부동소수점 타입은 문자열 또는 유니코드 타입이 캐스팅 원본인 정수/부동소수점 타입의 최댓값을 담을 만큼 충분히 큰 경우에만 [`NPY_SAFE_CASTING`](#c.NPY_CASTING.NPY_SAFE_CASTING "NPY_SAFE_CASTING")으로 문자열 또는 유니코드 타입으로 캐스팅할 수 있습니다.

**int PyArray_CanCastArrayTo([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *totype, [NPY_CASTING](#c.NPY_CASTING "NPY_CASTING") casting)**
  *casting*에 주어진 캐스팅 규칙에 따라 *arr*을 *totype*으로 캐스팅할 수 있으면 0이 아닌 값을 반환합니다. *arr*이 배열 스칼라이면 그 값을 고려하며, 더 작은 타입으로 변환할 때 값이 오버플로되거나 정수로 잘리지 않는 경우에도 0이 아닌 값을 반환합니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_MinScalarType([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  참고

  NumPy 2에서 NEP 50이 채택되면서 이 함수는 내부적으로 사용되지 않습니다. 현재는 하위 호환성을 위해 제공되지만 결국 사용 중단될 것으로 예상됩니다.

  *arr*이 배열이면 그 데이터 타입 디스크립터를 반환합니다. 그러나 *arr*이 배열 스칼라(0차원)이면 오버플로나 정수로의 잘림 없이 값을 변환할 수 있는 가장 작은 크기의 데이터 타입을 찾습니다.

  이 함수는 복소수를 부동소수점으로, 또는 무엇이든 불리언으로 강등하지는 않지만, 스칼라 값이 양수이면 부호 있는 정수를 부호 없는 정수로 강등합니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_PromoteTypes([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *type1, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *type2)**
  *type1*과 *type2*를 안전하게 변환할 수 있는 가장 작은 크기와 종류의 데이터 타입을 찾습니다. 이 함수는 대칭적이고 결합적입니다. 문자열 또는 유니코드 결과는 입력 타입의 최댓값을 문자열 또는 유니코드로 변환해 저장하기에 적절한 크기가 됩니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_ResultType([npy_intp](dtype.md#c.npy_intp "npy_intp") narrs, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") arrs, [npy_intp](dtype.md#c.npy_intp "npy_intp") ndtypes, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") dtypes)**
  스칼라와 배열을 결합하는 NumPy 규칙을 사용하여 모든 입력 배열과 dtype 객체에 타입 승격을 적용해, 주어진 피연산자 집합에 대한 연산의 출력 타입을 결정합니다. 이는 ufunc가 만들어 내는 것과 같은 결과 타입입니다.

  타입 승격 알고리즘에 관한 자세한 내용은 [`numpy.result_type`](https://numpy.org/doc/2.5/reference/generated/numpy.result_type.html#numpy.result_type "(numpyref에서)") 문서를 참고하세요.

**int PyArray_ObjectType(PyObject *op, int mintype)**
  이 함수는 [`PyArray_ResultType`](#c.PyArray_ResultType "PyArray_ResultType")으로 대체되었습니다.

  이 함수는 둘 이상의 배열을 변환할 수 있는 공통 타입을 결정하는 데 유용합니다. itemsize 정보가 전달되지 않으므로 유연하지 않은 배열 타입에서만 동작합니다. *mintype* 인수는 허용되는 최소 타입을 나타내고, *op*는 배열로 변환될 객체를 나타냅니다. 반환값은 *op*가 가져야 하는 데이터 타입을 나타내는 열거된 타입 번호입니다.

**[PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") PyArray_ConvertToCommonType(PyObject *op, int *n)**
  이 함수가 제공하는 기능은 1.6에서 도입된 이터레이터 [`NpyIter`](iterator.md#c.NpyIter "NpyIter")에 [`NPY_ITER_COMMON_DTYPE`](iterator.md#c.NPY_ITER_COMMON_DTYPE "NPY_ITER_COMMON_DTYPE") 플래그를 사용하거나 모든 피연산자에 같은 dtype 매개변수를 사용하는 방식으로 대부분 대체되었습니다.

  *op*에 들어 있는 Python 객체 시퀀스를 각각 같은 데이터 타입을 갖는 ndarray의 배열로 변환합니다. 타입은 [`PyArray_ResultType`](#c.PyArray_ResultType "PyArray_ResultType")과 같은 방식으로 선택됩니다. 시퀀스의 길이는 *n*에 반환되고, 반환값은 길이가 *n*인 [`PyArrayObject`](types-and-structures.md#c.PyArrayObject "PyArrayObject") 포인터 배열입니다(오류가 발생하면 `NULL`). 반환된 배열은 이 루틴의 호출자가 ([`PyDataMem_FREE`](#c.PyDataMem_FREE "PyDataMem_FREE")를 사용하여) 해제해야 하고, 그 안의 모든 배열 객체는 `DECREF`해야 합니다. 그렇지 않으면 메모리 누수가 발생합니다. 아래의 예제 템플릿 코드는 일반적인 사용법을 보여 줍니다.

  ```c
  mps = PyArray_ConvertToCommonType(obj, &n);
  if (mps==NULL) return NULL;
  {code}
  <before return>
  for (i=0; i<n; i++) Py_DECREF(mps[i]);
  PyDataMem_FREE(mps);
  {return}
  ```

**char *PyArray_Zero([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  해당 타입의 0 표현을 담은, 크기가 *arr* ->itemsize인 새로 생성된 메모리에 대한 포인터입니다. 반환된 포인터 *ret*은 더 이상 필요하지 않을 때 [`PyDataMem_FREE`](#c.PyDataMem_FREE "PyDataMem_FREE") (ret)를 사용하여 **반드시 해제해야 합니다**.

**char *PyArray_One([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  해당 타입의 1 표현을 담은, 크기가 *arr* ->itemsize인 새로 생성된 메모리에 대한 포인터입니다. 반환된 포인터 *ret*은 더 이상 필요하지 않을 때 [`PyDataMem_FREE`](#c.PyDataMem_FREE "PyDataMem_FREE") (ret)를 사용하여 **반드시 해제해야 합니다**.

**int PyArray_ValidType(int typenum)**
  *typenum*이 유효한 타입 번호(내장, 사용자 정의 또는 문자 코드)를 나타내면 [`NPY_TRUE`](#c.NPY_TRUE "NPY_TRUE")를 반환합니다. 그렇지 않으면 이 함수는 [`NPY_FALSE`](#c.NPY_FALSE "NPY_FALSE")를 반환합니다.

### 사용자 정의 데이터 타입

**void PyArray_InitArrFuncs([PyArray_ArrFuncs](types-and-structures.md#c.PyArray_ArrFuncs "PyArray_ArrFuncs") *f)**
  모든 함수 포인터와 멤버를 `NULL`로 초기화합니다.

**int PyArray_RegisterDataType([PyArray_DescrProto](types-and-structures.md#c.PyArray_DescrProto "PyArray_DescrProto") *dtype)**
  참고

  NumPy 2.0부터 이 API는 레거시로 간주되며, 새 DType API가 더 강력하고 추가적인 유연성을 제공합니다. 이 API는 결국 사용 중단될 수 있지만 당분간 지원이 계속됩니다.

  **NumPy 1.x와 2.x용으로 컴파일하기**

  NumPy 2.x에서는 `PyArray_Descr` 대신 `PyArray_DescrProto` 타입의 구조체를 전달해야 합니다. 이는 변경을 허용하기 위해 필요합니다. 코드가 1.x와 2.x 모두에서 실행되고 컴파일되게 하려면 구조체의 타입을 `PyArray_DescrProto`로 바꾸고, 1.x 호환성을 위해 다음을 추가해야 합니다:

  ```python
  /* Allow compiling on NumPy 1.x */
  #if NPY_ABI_VERSION < 0x02000000
  #define PyArray_DescrProto PyArray_Descr
  #endif
  ```

  또한 이 구조체는 더 이상 실제 디스크립터가 *아니며*, 타입 번호만 갱신됩니다. 따라서 등록에 성공한 뒤에는 다음과 같이 실제 dtype을 가져와야 합니다:

  ```python
  int type_num = PyArray_RegisterDataType(&my_descr_proto);
  if (type_num < 0) {
      /* error */
  }
  PyArray_Descr *my_descr = PyArray_DescrFromType(type_num);
  ```

  이 두 가지를 변경하면 코드가 1.x와 2.x 이상에서 모두 컴파일되고 동작할 것입니다.

  드문 경우지만 dtype 구조체를 힙에 할당한다면, NumPy 2에서는 사본이 만들어지므로 이를 다시 해제해야 합니다. 이 구조체는 유효한 Python 객체가 아니므로 `Py_DECREF`를 사용하지 마세요.

  **새 DType API로 전환하기**

  현재 이전 DType API를 사용하는 사용자는 회귀를 일으킬 수 있는 NumPy 문제 때문에 쉽게 전환하지 못할 수 있습니다. 새로운 DType은 최신 NumPy 버전으로 한정하는 것이 합리적일 수 있지만, 기존 DType은 그렇게 할 수 없습니다.

  등록할 때 [`NPY_DT_legacy_descriptor_proto`](#c.NPY_DT_legacy_descriptor_proto "NPY_DT_legacy_descriptor_proto") 슬롯을 사용하여 새 DType API로 전환할 수 있습니다. 이 슬롯은 NumPy 2.5로 컴파일할 때 사용할 수 있으며 NumPy 2.0 이상을 지원합니다(이전 버전의 NumPy에서 컴파일하도록 벤더링할 수도 있습니다).

  데이터 타입을 배열을 위한 새 사용자 정의 데이터 타입으로 등록합니다. 타입의 항목 대부분이 채워져 있어야 합니다. 이는 항상 검사되는 것은 아니며, 오류가 있으면 세그멘테이션 오류가 발생할 수 있습니다. 특히 `dtype` 구조체의 typeobj 멤버는 *dtype*의 elsize 멤버에 해당하는 고정 크기의 요소 크기를 갖는 Python 타입으로 채워야 합니다. 또한 `f` 멤버에는 필수 함수인 nonzero, copyswap, copyswapn, getitem, setitem, cast가 있어야 합니다(지원하지 않으려는 일부 캐스팅 함수는 `NULL`일 수 있습니다). 혼란을 피하기 위해 고유한 문자 타입 코드를 선택해야 하지만, 이는 강제되지 않으며 내부적으로 의존하지도 않습니다.

  타입을 고유하게 식별하는 사용자 정의 타입 번호가 반환됩니다. 그런 다음 반환된 타입 번호를 사용하여 [`PyArray_DescrFromType`](#c.PyArray_DescrFromType "PyArray_DescrFromType")에서 새 구조체에 대한 포인터를 얻을 수 있습니다. 오류가 발생하면 -1이 반환됩니다. 이 *dtype*이 이미 등록되어 있으면(포인터의 주소로만 검사합니다) 이전에 할당된 타입 번호를 반환합니다.

  numpy가 알고 있는 사용자 DType의 수는 C API에 공개된 정적 전역 변수 `NPY_NUMUSERTYPES`에 저장됩니다. 이 심볼에 접근하는 것은 본질적으로 스레드 안전하지 *않습니다*. 어떤 이유로든 멀티스레드 환경에서 이 API를 사용해야 한다면 자체 잠금을 추가해야 합니다. NumPy는 새 데이터 타입을 스레드 안전한 방식으로 추가할 수 있음을 보장하지 않습니다.

**int PyArray_RegisterCastFunc([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr, int totype, [PyArray_VectorUnaryFunc](#c.PyArray_RegisterCastFunc.PyArray_VectorUnaryFunc "PyArray_VectorUnaryFunc") *castfunc)**
  데이터 타입 *descr*에서 주어진 데이터 타입 번호 *totype*으로 변환하는 저수준 캐스팅 함수 *castfunc*를 등록합니다. 이전 캐스팅 함수가 있으면 덮어씁니다. 성공하면 `0`, 실패하면 `-1`이 반환됩니다.

  참고

  이 함수는 결국 사용 중단될 것입니다. 캐스팅에는 새 DType API로 마이그레이션하세요. 자세한 내용은 [`NPY_DT_legacy_descriptor_proto`](#c.NPY_DT_legacy_descriptor_proto "NPY_DT_legacy_descriptor_proto")를 참고하세요.

  **type PyArray_VectorUnaryFunc**
    저수준 캐스팅 함수를 위한 함수 포인터 타입입니다.

**int PyArray_RegisterCanCast([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr, int totype, [NPY_SCALARKIND](#c.NPY_SCALARKIND "NPY_SCALARKIND") scalar)**
  데이터 타입 번호 *totype*을, 주어진 *scalar* 종류의 데이터 타입 객체 *descr*에서 캐스팅할 수 있는 것으로 등록합니다. 데이터 타입이 *descr*인 배열을 type_number가 *totype*인 데이터 타입으로 안전하게 캐스팅할 수 있음을 등록하려면 *scalar* = [`NPY_NOSCALAR`](#c.NPY_SCALARKIND.NPY_NOSCALAR "NPY_NOSCALAR")를 사용하세요. 반환값은 성공하면 0, 실패하면 -1입니다.

  참고

  이 함수는 결국 사용 중단될 것입니다. 캐스팅에는 새 DType API로 마이그레이션하세요. 자세한 내용은 [`NPY_DT_legacy_descriptor_proto`](#c.NPY_DT_legacy_descriptor_proto "NPY_DT_legacy_descriptor_proto")를 참고하세요. 새 DType API는 레거시 API와 호환되는 dtype에 대해서도 더 큰 유연성과 속도를 제공합니다.

### NPY_OBJECT를 위한 특수 함수

경고

객체로 채워진 배열이나 버퍼를 다룰 때 NumPy는 데이터를 읽기 전에 이러한 버퍼가 `None`으로 채워져 있도록 하려고 합니다. 그러나 배열이 `NULL`로만 초기화되는 코드 경로가 존재할 수 있습니다. NumPy 자체는 `NULL`을 `None`의 별칭으로 받아들이지만, 디버그 모드로 컴파일된 경우에는 `NULL`이 아님을 `assert`할 수 있습니다.

NumPy는 아직 None 초기화에 일관성이 없으므로, 사용자는 NumPy가 생성한 버퍼를 다룰 때 `NULL` 값이 있을 수 있다고 **반드시** 예상해야 합니다. 또한 NumPy가 앞으로 이를 엄격한 요구 사항으로 만들 수 있으므로, 사용자는 완전히 초기화된 버퍼를 NumPy에 전달하도록 **해야 합니다**.

현재 NumPy가 객체 배열을 읽기 전에 항상 초기화하도록 보장하려는 의도가 있습니다. 그렇게 하지 못하는 경우는 모두 버그로 간주됩니다. 앞으로 사용자는 어떤 배열에서 읽든 NULL이 아닌 값이 있다고 믿을 수 있게 될 수도 있지만, 새로 생성된 배열에 쓰는 경우에 대한 예외는 남을 수 있습니다(예: ufunc 코드의 출력 배열). NumPy 1.23 현재, 적절한 채우기가 이루어지지 않는 것으로 알려진 코드 경로가 존재합니다.

**int PyArray_INCREF([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *op)**
  Python 객체가 들어 있는 배열 *op*에 사용합니다. *op*의 데이터 타입에 따라 배열에 있는 모든 객체의 참조 카운트를 증가시킵니다. 오류가 발생하면 -1을, 그렇지 않으면 0을 반환합니다.

**void PyArray_Item_INCREF(char *ptr, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype)**
  데이터 타입 *dtype*에 따라 *ptr* 위치에 있는 모든 객체를 INCREF하는 함수입니다. *ptr*이 임의의 오프셋에 객체를 가진 구조화된 타입의 시작점이면, 구조화된 타입에 있는 모든 객체류 항목의 참조 카운트를 (재귀적으로) 증가시킵니다.

**int PyArray_XDECREF([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *op)**
  Python 객체가 들어 있는 배열 *op*에 사용합니다. *op*의 데이터 타입에 따라 배열에 있는 모든 객체의 참조 카운트를 감소시킵니다. 정상 반환값은 0입니다. 오류가 발생하면 -1을 반환합니다.

**void PyArray_Item_XDECREF(char *ptr, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype)**
  데이터 타입 *dtype*에 기록된 대로 *ptr* 위치에 있는 모든 객체류 항목을 XDECREF하는 함수입니다. 재귀적으로 동작하므로, `dtype` 자체에 객체류 항목이 들어 있는 데이터 타입의 필드가 있으면 모든 객체류 필드가 XDECREF `'d`됩니다.

**int PyArray_SetWritebackIfCopyBase([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *base)**
  전제 조건: `arr`은 `base`의 사본입니다(다만 스트라이드, 순서 등이 다를 수 있습니다). [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY") 플래그와 `arr->base`를 설정하고, `base`를 READONLY로 설정합니다. 변경 사항을 `base`에 다시 복사하고 READONLY 플래그를 재설정하려면 `Py_DECREF`를 호출하기 전에 [`PyArray_ResolveWritebackIfCopy`](#c.PyArray_ResolveWritebackIfCopy "PyArray_ResolveWritebackIfCopy")를 호출하세요.

  성공하면 0, 실패하면 -1을 반환합니다.

## 배열 플래그

`PyArrayObject` 구조체의 `flags` 어트리뷰트에는 배열이 사용하는 메모리(data 멤버가 가리키는 메모리)에 관한 중요한 정보가 들어 있습니다. 이 플래그 정보는 정확하게 유지해야 하며, 그렇지 않으면 이상한 결과나 심지어 세그멘테이션 오류가 발생할 수 있습니다.

데이터 버퍼가 사용하는 메모리 영역을 기술하는 (이진) 플래그가 6개 있습니다. 이 상수들은 `arrayobject.h`에 정의되어 있으며 플래그의 비트 위치를 결정합니다. Python은 이 플래그를 가져오고(적절한 경우 설정하기) 위한 편리한 어트리뷰트 기반 인터페이스와 딕셔너리류 인터페이스를 노출합니다.

ndarray는 모든 종류의 메모리 영역을 가리킬 수 있으므로 이러한 플래그가 필요합니다. C 코드에서 임의의 `PyArrayObject`를 받으면 설정된 플래그를 알고 있어야 합니다. 특정 종류의 배열(예: [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS") 및 [`NPY_ARRAY_BEHAVED`](#c.NPY_ARRAY_BEHAVED "NPY_ARRAY_BEHAVED"))을 보장해야 한다면 이러한 요구 사항을 PyArray_FromAny 함수에 전달하세요.

NumPy 1.6 및 그 이전 버전에서는 다음 플래그에 _ARRAY_ 매크로 네임스페이스가 없었습니다. 그러한 형태의 상수 이름은 1.7에서 사용 중단되었습니다.

### 기본 배열 플래그

ndarray의 데이터 세그먼트는 조작하기 쉬운, 제대로 동작하는 메모리의 단순한 연속 덩어리가 아닐 수 있습니다. 워드 경계에 정렬되어 있지 않을 수 있습니다(일부 플랫폼에서 매우 중요합니다). 데이터가 머신이 인식하는 것과 다른 바이트 순서일 수 있습니다. 쓰기 가능하지 않을 수도 있습니다. Fortran 연속 순서일 수도 있습니다. 배열 플래그는 배열에 연결된 데이터에 관해 무엇을 말할 수 있는지를 나타내는 데 사용됩니다.

**NPY_ARRAY_C_CONTIGUOUS**
  데이터 영역이 C 방식 연속 순서입니다(마지막 인덱스가 가장 빠르게 변합니다).

**NPY_ARRAY_F_CONTIGUOUS**
  데이터 영역이 Fortran 방식 연속 순서입니다(첫 번째 인덱스가 가장 빠르게 변합니다).

참고

배열은 C 방식 연속이면서 동시에 Fortran 방식 연속일 수 있습니다. 1차원 배열에서는 분명하지만, 더 높은 차원의 배열에서도 그럴 수 있습니다.

연속 배열이라도 `arr.shape[dim] == 1`이거나 배열에 요소가 없으면 주어진 차원의 스트라이드 `arr.strides[dim]`은 *임의의* 값일 수 있습니다. C 방식 연속 배열에서 `self.strides[-1] == self.itemsize`이거나 Fortran 방식 연속 배열에서 `self.strides[0] == self.itemsize`라는 것은 일반적으로 성립하지 *않습니다*. C API에서 배열의 `itemsize`에 접근하는 올바른 방법은 `PyArray_ITEMSIZE(arr)`입니다.

더 보기

[ndarray의 내부 메모리 레이아웃](../arrays.ndarray.md#arrays-ndarray)

**NPY_ARRAY_OWNDATA**
  데이터 영역을 이 배열이 소유합니다. 수동으로 설정해서는 안 되며, 대신 데이터를 감싸는 `PyObject`를 생성하고 배열의 base를 그 객체로 설정하세요. 예제는 `test_mem_policy`의 테스트를 참고하세요.

**NPY_ARRAY_ALIGNED**
  데이터 영역과 모든 배열 요소가 적절히 정렬되어 있습니다.

**NPY_ARRAY_WRITEABLE**
  데이터 영역에 쓸 수 있습니다.

  위의 3개 플래그는 제대로 동작하는 새 배열에서 이 플래그들이 참으로 정의되도록 정의되어 있다는 점에 유의하세요.

**NPY_ARRAY_WRITEBACKIFCOPY**
  데이터 영역이 (제대로 동작하는) 사본을 나타내며, [`PyArray_ResolveWritebackIfCopy`](#c.PyArray_ResolveWritebackIfCopy "PyArray_ResolveWritebackIfCopy")를 호출할 때 그 정보를 원본으로 다시 전송해야 합니다.

  이는 사용자가 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")에서 특정 플래그를 요구하여 다른 배열의 사본을 만들어야 했고(그리고 사용자가 그런 상황에서 이 플래그를 설정하도록 요청했고), 이 배열이 그렇게 만들어진 사본을 나타낼 때 설정되는 특별한 플래그입니다. 이때 base 어트리뷰트는 “제대로 동작하지 않는” 배열(read_only로 설정됨)을 가리킵니다. [`PyArray_ResolveWritebackIfCopy`](#c.PyArray_ResolveWritebackIfCopy "PyArray_ResolveWritebackIfCopy")는 내용을 “제대로 동작하지 않는” 배열로 다시 복사하고(필요하면 캐스팅) “제대로 동작하지 않는” 배열을 [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE")로 재설정합니다. “제대로 동작하지 않는” 배열이 처음부터 [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE")이 아니었다면 [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY")가 가능하지 않으므로 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")가 오류를 반환했을 것입니다.

[`PyArray_UpdateFlags`](#c.PyArray_UpdateFlags "PyArray_UpdateFlags") (obj, flags)는 `flags`에 대해 `obj->flags`를 갱신합니다. 이 값은 [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS"), [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS"), [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED"), [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") 중 어떤 것이든 될 수 있습니다.

### 배열 플래그의 조합

**NPY_ARRAY_BEHAVED**
  [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED") | [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE")

**NPY_ARRAY_CARRAY**
  [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS") | [`NPY_ARRAY_BEHAVED`](#c.NPY_ARRAY_BEHAVED "NPY_ARRAY_BEHAVED")

**NPY_ARRAY_CARRAY_RO**
  [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS") | [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED")

**NPY_ARRAY_FARRAY**
  [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS") | [`NPY_ARRAY_BEHAVED`](#c.NPY_ARRAY_BEHAVED "NPY_ARRAY_BEHAVED")

**NPY_ARRAY_FARRAY_RO**
  [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS") | [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED")

**NPY_ARRAY_DEFAULT**
  [`NPY_ARRAY_CARRAY`](#c.NPY_ARRAY_CARRAY "NPY_ARRAY_CARRAY")

**NPY_ARRAY_IN_ARRAY**
  [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS") | [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED")

**NPY_ARRAY_IN_FARRAY**
  [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS") | [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED")

**NPY_ARRAY_OUT_ARRAY**
  [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS") | [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") |
  [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED")

**NPY_ARRAY_OUT_FARRAY**
  [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS") | [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") |
  [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED")

**NPY_ARRAY_INOUT_ARRAY**
  [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS") | [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") |
  [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED") | [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY")

**NPY_ARRAY_INOUT_FARRAY**
  [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS") | [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") |
  [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED") | [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY")

**NPY_ARRAY_UPDATE_ALL**
  [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS") | [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS") | [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED")

### 플래그와 유사한 상수

이 상수들은 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")(및 그 매크로 형태)에서 새 배열에 원하는 속성을 지정하는 데 사용됩니다.

**NPY_ARRAY_FORCECAST**
  정보를 잃지 않고는 할 수 없더라도 원하는 타입으로 캐스팅합니다.

**NPY_ARRAY_ENSURECOPY**
  결과 배열이 원본의 사본이 되도록 합니다.

**NPY_ARRAY_ENSUREARRAY**
  결과 객체가 서브클래스가 아니라 실제 ndarray가 되도록 합니다.

이 상수들은 [`PyArray_CheckFromAny`](#c.PyArray_CheckFromAny "PyArray_CheckFromAny")(및 그 매크로 형태)에서 새 배열에 원하는 속성을 지정하는 데 사용됩니다.

**NPY_ARRAY_NOTSWAPPED**
  *dtype* 인수의 지정을 재정의하여, 반환되는 배열의 데이터 타입 디스크립터가 머신 바이트 순서가 되도록 합니다. 보통 바이트 순서 요구 사항은 *dtype* 인수에 의해 결정됩니다. 이 플래그가 설정되어 있고 dtype 인수가 머신 바이트 순서 디스크립터를 나타내지 않으면(또는 NULL이고 객체가 이미 머신 바이트 순서가 아닌 데이터 타입 디스크립터를 가진 배열이면), 바이트 순서 필드를 네이티브로 설정한 새 데이터 타입 디스크립터가 생성되어 사용됩니다.

**NPY_ARRAY_BEHAVED_NS**
  [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED") | [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") |
  [`NPY_ARRAY_NOTSWAPPED`](#c.NPY_ARRAY_NOTSWAPPED "NPY_ARRAY_NOTSWAPPED")

**NPY_ARRAY_ELEMENTSTRIDES**
  반환되는 배열의 스트라이드가 요소 크기의 배수가 되도록 합니다.

### 플래그 검사

이 매크로 모두에서 *arr*은 [`PyArray_Type`](types-and-structures.md#c.PyArray_Type "PyArray_Type")(또는 그 서브클래스)의 인스턴스여야 합니다.

**int PyArray_CHKFLAGS(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, int flags)**
  첫 번째 매개변수 arr은 ndarray 또는 그 서브클래스여야 합니다. 매개변수 *flags*는 배열이 가질 수 있는 플래그를 비트 단위로 조합한 정수여야 합니다. 가능한 플래그는 [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS"), [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS"), [`NPY_ARRAY_OWNDATA`](#c.NPY_ARRAY_OWNDATA "NPY_ARRAY_OWNDATA"), [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED"), [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE"), [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY")입니다.

**int PyArray_IS_C_CONTIGUOUS(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*이 C 방식 연속이면 참으로 평가됩니다.

**int PyArray_IS_F_CONTIGUOUS(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*이 Fortran 방식 연속이면 참으로 평가됩니다.

**int PyArray_ISFORTRAN(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*이 Fortran 방식 연속이고 C 방식 연속이 *아니면* 참으로 평가됩니다. Fortran 방식 연속성을 검사하는 올바른 방법은 [`PyArray_IS_F_CONTIGUOUS`](#c.PyArray_IS_F_CONTIGUOUS "PyArray_IS_F_CONTIGUOUS")입니다.

**int PyArray_ISWRITEABLE(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*의 데이터 영역에 쓸 수 있으면 참으로 평가됩니다.

**int PyArray_ISALIGNED(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*의 데이터 영역이 해당 머신에서 적절히 정렬되어 있으면 참으로 평가됩니다.

**int PyArray_ISBEHAVED(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*의 데이터 영역이 정렬되어 있고 쓰기 가능하며 디스크립터에 따라 머신 바이트 순서이면 참으로 평가됩니다.

**int PyArray_ISBEHAVED_RO(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*의 데이터 영역이 정렬되어 있고 머신 바이트 순서이면 참으로 평가됩니다.

**int PyArray_ISCARRAY(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*의 데이터 영역이 C 방식 연속이고 [`PyArray_ISBEHAVED`](#c.PyArray_ISBEHAVED "PyArray_ISBEHAVED") (*arr*)가 참이면 참으로 평가됩니다.

**int PyArray_ISFARRAY(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*의 데이터 영역이 Fortran 방식 연속이고 [`PyArray_ISBEHAVED`](#c.PyArray_ISBEHAVED "PyArray_ISBEHAVED") (*arr*)가 참이면 참으로 평가됩니다.

**int PyArray_ISCARRAY_RO(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*의 데이터 영역이 C 방식 연속이고 정렬되어 있으며 머신 바이트 순서이면 참으로 평가됩니다.

**int PyArray_ISFARRAY_RO(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*의 데이터 영역이 Fortran 방식 연속이고 정렬되어 있으며 머신 바이트 순서이면 참으로 평가됩니다**.**

**int PyArray_ISONESEGMENT(const [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  *arr*의 데이터 영역이 단일 (C 방식 또는 Fortran 방식) 연속 세그먼트로 이루어져 있으면 참으로 평가됩니다.

**void PyArray_UpdateFlags([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, int flagmask)**
  [`NPY_ARRAY_C_CONTIGUOUS`](#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS"), [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED"), [`NPY_ARRAY_F_CONTIGUOUS`](#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS") 배열 플래그는 배열 객체 자체에서 “계산”할 수 있습니다. 이 루틴은 필요한 계산을 수행하여 *flagmask*에 지정된 대로 *arr*의 이 플래그 중 하나 이상을 갱신합니다.

경고

플래그가 바뀔 수 있는 배열 조작을 수행할 때마다 플래그를 최신 상태로 유지하는 것이 중요합니다([`PyArray_UpdateFlags`](#c.PyArray_UpdateFlags "PyArray_UpdateFlags")를 사용하면 도움이 됩니다). 이후 이 플래그의 상태에 의존하는 NumPy의 계산은 플래그를 갱신하기 위한 계산을 반복하지 않습니다.

**int PyArray_FailUnlessWriteable([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj, const char *name)**
  *obj*가 쓰기 가능하면 이 함수는 아무 일도 하지 않고 0을 반환합니다. *obj*가 쓰기 가능하지 않으면 예외를 발생시키고 -1을 반환합니다. 뷰로 전환되는 중인 배열에 대해 경고를 내는 것과 같은 다른 관리 작업도 할 수 있습니다. 배열에 쓰기 전에 어느 시점에서는 항상 이 함수를 호출하세요.

  *name*은 더 나은 오류 메시지를 제공하는 데 사용하는 배열의 이름입니다. “assignment destination”, “output array” 또는 단순히 “array” 같은 것이 될 수 있습니다.

## ArrayMethod API

ArrayMethod 루프는 ufunc 루프와 캐스팅을 포함하여 배열에 대한 루프를 작성하기 위한 범용 메커니즘으로 만들어졌습니다. 공개 API는 `numpy/dtype_api.h` 헤더에 정의되어 있습니다. ArrayMethod API에서 노출하는 C 구조체에 관한 문서는 [PyArrayMethod_Context와 PyArrayMethod_Spec](types-and-structures.md#arraymethod-structs)를 참고하세요.

### 슬롯과 typedef

이들은 ArrayMethod 슬롯이 어떤 종류의 함수를 구현하는지 식별하는 데 사용됩니다. 각 슬롯에 구현해야 하는 함수에 관한 문서는 아래의 [슬롯과 typedef](#arraymethod-typedefs)를 참고하세요.

**NPY_METH_resolve_descriptors**

**typedef [NPY_CASTING](#c.NPY_CASTING "NPY_CASTING") (PyArrayMethod_ResolveDescriptors)(struct [PyArrayMethodObject_tag](types-and-structures.md#c.PyArrayMethodObject_tag "PyArrayMethodObject_tag") *method, [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *const *dtypes, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *const *given_descrs, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") loop_descrs, [npy_intp](dtype.md#c.npy_intp "npy_intp") *view_offset)**
  피연산자의 디스크립터를 바탕으로 연산의 디스크립터를 설정하는 데 사용하는 함수입니다. 예를 들어 입력 피연산자 두 개와 출력 피연산자 한 개를 갖는 ufunc 연산이 python API에서 `out`을 설정하지 않고 호출되면, `resolve_descriptors`는 두 피연산자의 디스크립터를 전달받아 ArrayMethod에 설정된 출력 DType을 바탕으로 출력에 사용할 올바른 디스크립터를 결정합니다. `out`이 설정되어 있으면 출력 디스크립터도 전달되며, 이를 재정의해서는 안 됩니다.

  *method*는 기반이 되는 캐스팅 또는 ufunc 루프에 대한 포인터입니다. 앞으로 이 구조체를 공개할 수도 있지만, 현재는 불투명 포인터이며 메서드를 들여다볼 수 없습니다. *dtypes*는 길이가 `nargs`인 `PyArray_DTypeMeta` 포인터 배열이고, *given_descrs*는 길이가 `nargs`인 입력 디스크립터 인스턴스 배열이며(사용자가 출력을 제공하지 않았으면 출력 디스크립터는 NULL일 수 있습니다), *loop_descrs*는 resolve descriptors 구현이 채워야 하는, 길이가 `nargs`인 디스크립터 배열입니다. *view_offset*은 현재 캐스팅에서만 의미가 있으며 보통 무시할 수 있습니다. 캐스팅에 아무 연산도 필요하지 않으면 `view_offset`을 0으로 설정하여 이를 알릴 수 있습니다. 오류가 발생하면 오류를 설정한 채 `(NPY_CASTING)-1`을 반환해야 합니다.

**NPY_METH_strided_loop**

**NPY_METH_contiguous_loop**

**NPY_METH_unaligned_strided_loop**

**NPY_METH_unaligned_contiguous_loop**
  (ufunc 또는 캐스팅의) 동작을 구현하는 1차원 스트라이드 루프입니다. 대부분의 경우 `NPY_METH_strided_loop`가 구현해야 하는 일반적이고 유일한 버전입니다. `NPY_METH_contiguous_loop`는 더 가볍고 빠른 버전으로 추가 구현할 수 있으며, 모든 입력과 출력이 연속일 때 사용됩니다.

  정렬되지 않았을 수 있는 데이터를 처리하려면 NumPy가 정렬되지 않은 데이터를 정렬된 데이터로 복사할 수 있어야 합니다. 새 DType을 구현할 때는 그 DType의 “캐스팅” 또는 복사가 `NPY_METH_unaligned_strided_loop`를 구현해야 합니다. 일반 버전과 달리 이 루프는 데이터에 정렬된 방식으로 접근할 수 있다고 가정해서는 안 됩니다. 이러한 루프는 접근하거나 저장하기 전에 각 값을 다음과 같이 복사해야 합니다:

  ```python
  type_in in_value;
  type_out out_value
  memcpy(&value, in_data, sizeof(type_in));
  out_value = in_value;
  memcpy(out_data, &out_value, sizeof(type_out)
  ```

  반면 일반 루프는 다음을 사용하면 됩니다:

  ```python
  *(type_out *)out_data = *(type_in)in_data;
  ```

  정렬되지 않은 루프는 현재 캐스팅에서만 사용되며 ufunc에서는 절대 선택되지 않습니다(ufunc는 입력이 정렬되도록 임시 사본을 생성합니다). `NPY_METH_get_loop`가 정의되어 있으면 이 슬롯 ID들은 무시되고, 대신 `get_loop` 함수가 반환하는 루프가 사용됩니다.

**NPY_METH_contiguous_indexed_loop**
  일반적인 `ufunc.at` 계산의 속도를 높이기 위한 특화된 내부 루프 옵션입니다.

**typedef int (PyArrayMethod_StridedLoop)([PyArrayMethod_Context](types-and-structures.md#c.PyArrayMethod_Context "PyArrayMethod_Context") *context, char *const *data, const [npy_intp](dtype.md#c.npy_intp "npy_intp") *dimensions, const [npy_intp](dtype.md#c.npy_intp "npy_intp") *strides, [NpyAuxData](#c.NpyAuxData "NpyAuxData") *auxdata)**
  ArrayMethod 루프의 구현입니다. 위에 나열한 모든 루프 슬롯 ID는 `PyArrayMethod_StridedLoop` 구현을 제공해야 합니다. *context*는 루프 연산의 컨텍스트, 특히 입력 디스크립터를 담은 구조체입니다. *data*는 입력 및 출력 배열 버퍼의 시작점에 대한 포인터 배열입니다. *dimensions*는 연산의 루프 차원입니다. *strides*는 각 입력의 스트라이드를 담은 길이 `nargs`의 배열입니다. *auxdata*는 루프에 전달할 수 있는 선택적인 보조 데이터입니다. 이는 선택적인 동작을 켜고 끄거나, 비슷한 ufunc가 루프 구현을 공유하게 하여 상용구 코드를 줄이거나, 여러 번의 스트라이드 루프 호출에 걸쳐 유지되는 공간을 할당하는 데 도움이 됩니다.

**NPY_METH_get_loop**
  루프 선택을 더 세밀하게 제어할 수 있게 합니다. PyArrayMethod_GetLoop의 구현을 받으며, 이 구현은 다시 스트라이드 루프 구현을 반환합니다. `NPY_METH_get_loop`가 정의되어 있으면 다른 루프 슬롯 ID는 지정되어 있더라도 무시됩니다.

**typedef int (PyArrayMethod_GetLoop)([PyArrayMethod_Context](types-and-structures.md#c.PyArrayMethod_Context "PyArrayMethod_Context") *context, int aligned, int move_references, const [npy_intp](dtype.md#c.npy_intp "npy_intp") *strides, [PyArrayMethod_StridedLoop](#c.PyArrayMethod_StridedLoop "PyArrayMethod_StridedLoop") out_loop, [NpyAuxData](#c.NpyAuxData "NpyAuxData") out_transferdata, [NPY_ARRAYMETHOD_FLAGS](#c.NPY_ARRAYMETHOD_FLAGS "NPY_ARRAYMETHOD_FLAGS") *flags);**
  런타임에 연산에 사용할 루프를 설정합니다. *context*는 연산의 런타임 컨텍스트입니다. *aligned*는 루프의 데이터 접근이 정렬되었는지(1) 정렬되지 않았는지(0)를 나타냅니다. *move_references*는 데이터에 포함된 참조를 복사해야 하는지를 나타냅니다. *strides*는 입력 배열의 스트라이드이고, *out_loop*는 루프 구현에 대한 포인터로 채워야 하는 포인터입니다. *out_transferdata*는 연산에 추가 사용자 정의 컨텍스트를 전달할 수 있도록 선택적으로 채울 수 있습니다. *flags*는 연산과 관련된 ArrayMethod 플래그로 채워야 합니다. 예를 들어 내부 루프가 Python GIL을 보유해야 하는지를 나타내는 데 필요합니다.

**NPY_METH_get_reduction_initial**

**typedef int (PyArrayMethod_GetReductionInitial)([PyArrayMethod_Context](types-and-structures.md#c.PyArrayMethod_Context "PyArrayMethod_Context") *context, [npy_bool](dtype.md#c.npy_bool "npy_bool") reduction_is_empty, char *initial)**
  축소(reduction)에 사용할 초깃값을 ArrayMethod에 조회합니다. *context*는 ArrayMethod 컨텍스트이며, 주로 입력 디스크립터에 접근하기 위한 것입니다. *reduction_is_empty*는 축소가 비어 있는지를 나타냅니다. 비어 있으면 반환되는 값이 다를 수 있습니다. 이 경우 이 값은 보통 사용하는 “항등원” 값과 다를 수 있는 “기본”값입니다. 예를 들면 다음과 같습니다.

  - `0.0`은 `sum([])`의 기본값입니다. 그러나 그 외의 경우에는 `sum([-0.0])`의 부호를 보존하므로 `-0.0`이 올바른 항등원입니다.
  - 객체에는 항등원을 사용하지 않지만, 비어 있는 `sum([], dtype=np.object_)`와 `prod([], dtype=np.object_)`에 대해서는 기본값 `0`과 `1`을 반환합니다. 이렇게 하면 `np.sum(np.array(["a", "b"], dtype=np.object_))`이 동작할 수 있습니다.
  - `-inf`나 `INT_MIN`은 `max`의 항등원이지만, 적어도 `INT_MIN`은 항목이 없을 때 좋은 *기본값*이 아닙니다.

  *initial*은 채워야 하는 초깃값 데이터에 대한 포인터입니다. -1, 0, 1을 반환하며, 각각 오류, 초깃값 없음, 초깃값이 성공적으로 채워졌음을 나타냅니다. NumPy는 꼭 필요하지 않은 경우에도 이 함수를 호출할 수 있으므로, 초깃값이 없는 것이 올바른 경우에 오류를 내서는 안 됩니다.

### 플래그

**enum NPY_ARRAYMETHOD_FLAGS**
  이 플래그들은 ArrayMethod 루프의 사용자 정의 런타임 동작을 켜고 끌 수 있게 합니다. 예를 들어 ufunc가 부동소수점 오류를 일으킬 가능성이 전혀 없다면, ufunc를 등록할 때 `NPY_METH_NO_FLOATINGPOINT_ERRORS` 플래그를 설정해야 합니다.

  **enumerator NPY_METH_REQUIRES_PYAPI**
    메서드가 GIL을 보유해야 함을 나타냅니다. 이 플래그가 설정되어 있지 않으면 루프를 호출하기 전에 GIL을 해제합니다.

  **enumerator NPY_METH_NO_FLOATINGPOINT_ERRORS**
    메서드가 부동소수점 오류를 생성할 수 없음을 나타냅니다. 따라서 루프가 완료된 뒤 부동소수점 오류 검사를 건너뛸 수 있습니다.

  **enumerator NPY_METH_SUPPORTS_UNALIGNED**
    메서드가 정렬되지 않은 접근을 지원함을 나타냅니다.

  **enumerator NPY_METH_IS_REORDERABLE**
    루프를 반복해서 적용한 결과(예: 축소 연산)가 적용 순서에 의존하지 않음을 나타냅니다.

  **enumerator NPY_METH_RUNTIME_FLAGS**
    런타임에 변경할 수 있는 플래그입니다.

### typedef

ArrayMethod API 사용자가 구현할 수 있는 함수의 typedef를 아래에서 설명합니다.

**typedef int (PyArrayMethod_TraverseLoop)(void *traverse_context, const [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr, char *data, [npy_intp](dtype.md#c.npy_intp "npy_intp") size, [npy_intp](dtype.md#c.npy_intp "npy_intp") stride, [NpyAuxData](#c.NpyAuxData "NpyAuxData") *auxdata)**
  단일 배열에서 동작하는 순회 루프입니다. 일반적인 스트라이드 루프 함수와 비슷합니다. 단일 배열의 모든 요소를 방문해야 하는 루프를 위해 설계되었습니다.

  현재 이는 `NPY_DT_get_clear_loop` DType API 훅을 통한 배열 비우기와 `NPY_DT_get_fill_zero_loop` DType API 훅을 통한 0 채우기에 사용됩니다. 이들은 python 객체에 대한 참조나 힙에 할당된 데이터를 내부에 저장하는 배열을 다룰 때 가장 유용합니다.

  *descr*은 배열의 디스크립터, *data*는 배열 버퍼에 대한 포인터, *size*는 배열 버퍼의 1차원 크기, *stride*는 스트라이드이고, *auxdata*는 루프를 위한 선택적인 추가 데이터입니다.

  앞으로 인터프리터 상태나 그와 비슷한 것을 전달해야 할 수도 있으므로 *traverse_context*를 전달하지만, 전체 컨텍스트(순회 함수에는 모두 의미가 없는 dtype, 메서드, 호출자에 대한 포인터가 있는 것)는 전달하지 않으려고 합니다. 지금은 앞으로 이 컨텍스트를 그대로 전달하면 될 것이라고 가정합니다(구조화된 dtype의 경우).

**typedef int (PyArrayMethod_GetTraverseLoop)(void *traverse_context, const [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr, int aligned, [npy_intp](dtype.md#c.npy_intp "npy_intp") fixed_stride, [PyArrayMethod_TraverseLoop](#c.PyArrayMethod_TraverseLoop "PyArrayMethod_TraverseLoop") out_loop, [NpyAuxData](#c.NpyAuxData "NpyAuxData") out_auxdata, [NPY_ARRAYMETHOD_FLAGS](#c.NPY_ARRAYMETHOD_FLAGS "NPY_ARRAYMETHOD_FLAGS") *flags)**
  dtype 순회에 특화된 단순화된 get_loop 함수입니다.

  순회 루프에 필요한 플래그를 설정하고 *out_loop*를 루프 함수로 설정해야 합니다. 이 루프 함수는 유효한 `PyArrayMethod_TraverseLoop` 포인터여야 합니다. 현재 이는 내부에 참조를 저장하는 배열을 0으로 채우고 비우는 데 사용됩니다.

### API 함수와 typedef

이 함수들은 주 numpy 배열 API의 일부이며 ArrayMethod API의 나머지 부분과 함께 추가되었습니다.

**int PyUFunc_AddLoopFromSpec(PyObject *ufunc, [PyArrayMethod_Spec](types-and-structures.md#c.PyArrayMethod_Spec "PyArrayMethod_Spec") *spec)**
  주어진 ArrayMethod 스펙에서 ufunc에 직접 루프를 추가합니다. 주된 ufunc 등록 함수입니다. ufunc에 새 구현/루프를 추가합니다. *PyUFunc_RegisterLoopForType*을 대체합니다.

**type PyUFunc_LoopSlot**
  ArrayMethod 스펙에서 ufunc에 여러 루프를 추가하는 데 사용하는 구조체입니다. *PyUFunc_AddLoopsFromSpecs*에서 사용됩니다.

  > **struct PyUFunc_LoopSlot**
  >   **const char *name**
  >     루프를 추가할 ufunc의 이름으로, 엔트리 포인트와 같은 형식인 `(module ':')? (object '.')* name`을 따르며 기본 모듈은 `numpy`입니다. 예: `sin`, `strings.str_len`, `numpy.strings:str_len`. 지원되지만 ufunc에 직접 대응하지 않는 이름도 있다는 점에 유의하세요: `"sort"`, `"argsort"`, `"real"`, `"imag"`. (이들은 내부적으로 ufunc와 유사한 것이나 심지어 ufunc를 사용합니다.)
  >
  >   **[PyArrayMethod_Spec](types-and-structures.md#c.PyArrayMethod_Spec "PyArrayMethod_Spec") *spec**
  >     루프를 생성하는 데 사용할 ArrayMethod 스펙입니다.

**int PyUFunc_AddLoopsFromSpecs([PyUFunc_LoopSlot](#c.PyUFunc_LoopSlot "PyUFunc_LoopSlot") *slots)**
  버전 2.4에 추가.

  ArrayMethod 스펙에서 ufunc에 여러 루프를 추가합니다. 또한 ufunc와 유사한 함수 `sort`와 `argsort`를 위한 메서드의 등록(자세한 내용은 [정렬과 인덱스 정렬(argsort)](#array-methods-sorting) 참고)과, 사용자 정의 복소수 DType에 필요한 배열 어트리뷰트 `.real`과 `.imag`(이름은 `"real"`과 `"imag"`)를 위한 등록도 처리합니다.

  `slots` 인수는 NULL로 끝나는 *PyUFunc_LoopSlot*(위 참고) 배열이어야 하며, 이는 루프를 생성하는 데 필요한 ufunc의 이름과 스펙을 제공합니다.

**int PyUFunc_AddPromoter(PyObject *ufunc, PyObject *DType_tuple, PyObject *promoter)**
  현재 출력 dtype은 시그니처의 일부이기도 한 경우가 아니면 항상 `NULL`이라는 점에 유의하세요. 이는 구현 세부 사항이며 앞으로 바뀔 수 있습니다. 그러나 일반적으로 프로모터에는 출력 dtype이 필요하지 않습니다. ufunc에 새 프로모터를 등록합니다. 첫 번째 인수는 프로모터를 등록할 ufunc입니다. 두 번째 인수는 ufunc의 입력 및 출력 개수와 일치하는 DType 또는 None을 담은 Python 튜플입니다. 마지막 인수는 프로모터로, PyCapsule에 저장된 함수입니다. 프로모터는 연산과 요청된 DType 시그니처를 전달받으며, 이를 변경하여 일치하는 루프/프로모터를 새로 검색하도록 시도할 수 있습니다.

**typedef int (PyArrayMethod_PromoterFunction)(PyObject *ufunc, [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *const op_dtypes[], [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *const signature[], [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *new_op_dtypes[])**
  프로모터 함수의 타입으로, 이름이 `"numpy._ufunc_promoter"`인 `PyCapsule`로 감싸야 합니다. 프로모터는 연산과 요청된 DType 시그니처를 전달받으며, 입력을 “승격된” DType으로 캐스팅하여 연산을 수행할 수 있는 새 루프나 프로모터를 검색하도록 시그니처를 변경할 수 있습니다.

  > 프로모터는 `signature[]`가 설정되어 있으면 이를 존중해야 합니다. 프로모터는 실패하면 `-1`을 반환해야 합니다. Python 오류를 설정할 수도 있지만 필수는 아닙니다(어느 경로에서든 일반적인 오류가 설정되지만, 원래 오류가 연쇄됩니다). 프로모터는 성공하면 `0` 또는 `1`을 반환해야 합니다. NumPy는 보통 재귀를 방지하기 위해 `new_op_dtypes`가 `op_dtypes`와 다른지 검사합니다. 프로모터가 `1`을 반환하면 이 검사를 건너뛰며, 이로써 프로모터가 새 루프를 추가할 수 있습니다(새 루프를 추가할 때 `new_op_dtypes`는 `op_dtypes`와 동일해야 합니다).
  >
  > 버전 2.5에서 변경: 2.5 이후 `1`을 반환하면 프로모터가 성공했으며 재귀 방지 단계를 건너뜀을 나타냅니다. 이는 주로 프로모터가, 이제 프로모터 자신 대신 일치해야 하는 새 루프를 ufunc에 추가할 수 있게 하기 위한 것입니다. (보통 프로모터는 올바른 루프를 찾는 데 도움이 되도록 DType을 수정해야 합니다.)

**int PyUFunc_GiveFloatingpointErrors(const char *name, int fpe_errors)**
  부동소수점 연산을 수행한 뒤 부동소수점 오류를 검사합니다. 이때 [`numpy.errstate`](https://numpy.org/doc/2.5/reference/generated/numpy.errstate.html#numpy.errstate "(numpyref에서)")로 구성한 오류 알림 방식을 고려합니다. 오류 메시지에 사용할 연산 이름과, 어떤 오류를 검사할지 나타내는 정수 플래그를 받습니다. 플래그는 `NPY_FPE_DIVIDEBYZERO`, `NPY_FPE_OVERFLOW`, `NPY_FPE_UNDERFLOW`, `NPY_FPE_INVALID` 중 하나입니다.

  실패하면(오류가 발생한 경우) -1을, 성공하면 0을 반환합니다.

**int PyUFunc_AddWrappingLoop(PyObject *ufunc_obj, [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *new_dtypes[], [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *wrapped_dtypes[], [PyArrayMethod_TranslateGivenDescriptors](#c.PyArrayMethod_TranslateGivenDescriptors "PyArrayMethod_TranslateGivenDescriptors") *translate_given_descrs, [PyArrayMethod_TranslateLoopDescriptors](#c.PyArrayMethod_TranslateLoopDescriptors "PyArrayMethod_TranslateLoopDescriptors") *translate_loop_descrs)**
  기존 ufunc 루프를 감싸는 상당히 가벼운 래퍼를 생성할 수 있게 합니다. 주로 단위(unit)를 위한 것인데, 현재는 다른 ufunc의 루프를 사용할 수 없도록 강제한다는 점에서 약간 제한적입니다.

**typedef int (PyArrayMethod_TranslateGivenDescriptors)(int nin, int nout, [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *wrapped_dtypes[], [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *given_descrs[], [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *new_descrs[]);**
  (`resolve_descriptors`에 전달된) 주어진 디스크립터를 감싸진 루프에 맞게 변환하는 함수입니다. 새 디스크립터는 이전 디스크립터로 뷰를 만들 수 있어야 합니다(MUST). (출력 인수를 위해) *NULL*을 지원해야 하며, 보통 그대로 전달해야 합니다.

  이 함수의 출력은 인수가 변환된 dtype인 것처럼 인수의 뷰를 만드는 데 사용되며, 캐스팅은 사용하지 않습니다. 이는 이 메커니즘이 주로 다른 DType 구현을 “감싸는” DType에 유용하다는 뜻입니다. 예를 들어 단위 DType은 이를 사용하여, 저수준 ufunc 로직을 다시 구현하지 않고 기존 부동소수점 DType을 감쌀 수 있습니다. 단위 예제에서 `resolve_descriptors`는 입력 단위로부터 출력 단위를 계산하는 일을 처리합니다.

**typedef int (PyArrayMethod_TranslateLoopDescriptors)(int nin, int nout, [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *new_dtypes[], [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *given_descrs[], [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *original_descrs[], [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *loop_descrs[]);**
  (원래의 *resolve_descriptors* 함수가 반환한) 실제 루프 디스크립터를 출력 배열이 사용해야 하는 디스크립터로 변환하는 함수입니다. 이 함수는 “뷰로 볼 수 있는” 타입을 반환해야 하며, 내부 루프 로직을 깨뜨릴 수 있는 어떤 형태로도 이를 변경해서는 안 됩니다. NULL을 지원할 필요는 없습니다.

#### 래핑 루프 예제

`WrappedDoubleDType`을 위해 `float64` 곱셈 구현을 감싸려 한다고 가정해 봅시다. 다음과 같이 래핑 루프를 추가합니다.

```c
PyArray_DTypeMeta *orig_dtypes[3] = {
    &WrappedDoubleDType, &WrappedDoubleDType, &WrappedDoubleDType};
PyArray_DTypeMeta *wrapped_dtypes[3] = {
     &PyArray_Float64DType, &PyArray_Float64DType, &PyArray_Float64DType}

PyObject *mod = PyImport_ImportModule("numpy");
if (mod == NULL) {
    return -1;
}
PyObject *multiply = PyObject_GetAttrString(mod, "multiply");
Py_DECREF(mod);

if (multiply == NULL) {
    return -1;
}

int res = PyUFunc_AddWrappingLoop(
    multiply, orig_dtypes, wrapped_dtypes, &translate_given_descrs
    &translate_loop_descrs);

Py_DECREF(multiply);
```

이를 위해서는 이 코드 위에 두 함수도 정의해야 한다는 점에 유의하세요.

```c
static int
translate_given_descrs(int nin, int nout,
                       PyArray_DTypeMeta *NPY_UNUSED(wrapped_dtypes[]),
                       PyArray_Descr *given_descrs[],
                       PyArray_Descr *new_descrs[])
{
    for (int i = 0; i < nin + nout; i++) {
        if (given_descrs[i] == NULL) {
            new_descrs[i] = NULL;
        }
        else {
            new_descrs[i] = PyArray_DescrFromType(NPY_DOUBLE);
        }
    }
    return 0;
}

static int
translate_loop_descrs(int nin, int NPY_UNUSED(nout),
                      PyArray_DTypeMeta *NPY_UNUSED(new_dtypes[]),
                      PyArray_Descr *given_descrs[],
                      PyArray_Descr *original_descrs[],
                      PyArray_Descr *loop_descrs[])
{
    // more complicated parametric DTypes may need to
    // to do additional checking, but we know the wrapped
    // DTypes *have* to be float64 for this example.
    loop_descrs[0] = PyArray_DescrFromType(NPY_FLOAT64);
    Py_INCREF(loop_descrs[0]);
    loop_descrs[1] = PyArray_DescrFromType(NPY_FLOAT64);
    Py_INCREF(loop_descrs[1]);
    loop_descrs[2] = PyArray_DescrFromType(NPY_FLOAT64);
    Py_INCREF(loop_descrs[2]);
}
```

### 정렬과 인덱스 정렬(argsort)

dtype의 정렬 및 인덱스 정렬 메서드는 ArrayMethod API로 등록할 수 있습니다. 이름이 각각 `"sort"` 또는 `"argsort"`인 ArrayMethod 스펙을 추가하면 됩니다. 스펙은 sort와 argsort 모두 `nin=1`과 `nout=1`이어야 합니다. 정렬은 제자리에서 이루어지므로 `data[0] == data[1]`임을 강제합니다. argsort는 새 인덱스 배열을 반환하므로 출력은 `NPY_INTP` 타입이어야 합니다.

루프에 전달되는 `context`에는 `parameters` 필드가 있으며, 이 연산들에서는 `PyArrayMethod_SortParameters *` 구조체입니다. 이 구조체에는 `flags` 필드가 있으며, 이는 수행할 정렬의 종류(즉, 안정 정렬 또는 내림차순 정렬인지 여부)를 나타내는 `NPY_SORTKIND` 값의 비트 OR입니다. 스트라이드 루프가 플래그에 의존하는 경우 이를 처리하는 좋은 방법은 [`NPY_METH_get_loop`](#c.NPY_METH_get_loop "NPY_METH_get_loop")를 정의하고 다른 루프 슬롯은 설정하지 않는 것입니다.

**struct PyArrayMethod_SortParameters**
  **[NPY_SORTKIND](#c.NPY_SORTKIND "NPY_SORTKIND") flags**
    정렬 연산에 전달되는 플래그입니다. 수행할 정렬의 종류를 나타내는 `NPY_SORTKIND` 값의 비트 OR입니다.

이 스펙들은 [`PyUFunc_AddLoopsFromSpecs`](#c.PyUFunc_AddLoopsFromSpecs "PyUFunc_AddLoopsFromSpecs")를 사용하여 다른 ufunc 루프와 함께 등록할 수 있습니다.

## 배열 메서드 호출을 위한 API

### 변환

**PyObject *PyArray_GetField([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, int offset)**
  [`ndarray.getfield`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.getfield.html#numpy.ndarray.getfield "(numpyref에서)") (*self*, *dtype*, *offset*)와 같습니다. 이 함수는 [`PyArray_Descr`](types-and-structures.md#c.PyArray_Descr "PyArray_Descr")에 대한 [참조를 가로채고](https://docs.python.org/3/c-api/intro.html?reference-count-details), 현재 배열에서 바이트 단위로 지정한 *offset*에 있는 데이터를 사용하여 주어진 *dtype*의 새 배열을 반환합니다. *offset*과 새 배열 타입의 itemsize를 더한 값은 `self->descr->elsize`보다 작아야 하며, 그렇지 않으면 오류가 발생합니다. 원본 배열과 같은 형상과 스트라이드가 사용됩니다. 따라서 이 함수는 구조화된 배열에서 필드를 반환하는 효과가 있습니다. 그러나 모든 배열 타입에서 특정 바이트나 바이트 그룹을 선택하는 데에도 사용할 수 있습니다.

**int PyArray_SetField([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, int offset, PyObject *val)**
  [`ndarray.setfield`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.setfield.html#numpy.ndarray.setfield "(numpyref에서)") (*self*, *val*, *dtype*, *offset* )와 같습니다. 바이트 단위의 *offset*에서 시작하고 주어진 *dtype*을 갖는 필드를 *val*로 설정합니다. *offset*과 *dtype* ->elsize를 더한 값은 *self* ->descr->elsize보다 작아야 하며, 그렇지 않으면 오류가 발생합니다. 그 밖의 경우 *val* 인수는 배열로 변환되어 가리키는 필드로 복사됩니다. 필요하면 대상 배열을 채우기 위해 *val*의 요소가 반복되지만, 대상의 요소 개수는 *val*의 요소 개수의 정수배여야 합니다.

**PyObject *PyArray_Byteswap([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [npy_bool](dtype.md#c.npy_bool "npy_bool") inplace)**
  [`ndarray.byteswap`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.byteswap.html#numpy.ndarray.byteswap "(numpyref에서)") (*self*, *inplace*)와 같습니다. 데이터 영역이 바이트 스왑된 배열을 반환합니다. *inplace*가 0이 아니면 제자리에서 바이트 스왑을 수행하고 self에 대한 참조를 반환합니다. 그렇지 않으면 바이트 스왑된 사본을 생성하고 self는 그대로 둡니다.

**PyObject *PyArray_NewCopy([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *old, [NPY_ORDER](#c.NPY_ORDER "NPY_ORDER") order)**
  [`ndarray.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.copy.html#numpy.ndarray.copy "(numpyref에서)") (*self*, *fortran*)와 같습니다. *old* 배열의 사본을 만듭니다. 반환되는 배열은 항상 정렬되어 있고 쓰기 가능하며, 데이터는 이전 배열과 같은 방식으로 해석됩니다. *order*가 [`NPY_CORDER`](#c.NPY_ORDER.NPY_CORDER "NPY_CORDER")이면 C 방식 연속 배열이 반환됩니다. *order*가 [`NPY_FORTRANORDER`](#c.NPY_ORDER.NPY_FORTRANORDER "NPY_FORTRANORDER")이면 Fortran 방식 연속 배열이 반환됩니다. *order*가 [`NPY_ANYORDER`](#c.NPY_ORDER.NPY_ANYORDER "NPY_ANYORDER")이면 이전 배열이 Fortran 방식 연속인 경우에만 반환되는 배열이 Fortran 방식 연속이고, 그렇지 않으면 C 방식 연속입니다.

**PyObject *PyArray_ToList([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self)**
  [`ndarray.tolist`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.tolist.html#numpy.ndarray.tolist "(numpyref에서)") (*self*)와 같습니다. *self*에서 중첩된 Python 리스트를 반환합니다.

**PyObject *PyArray_ToString([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [NPY_ORDER](#c.NPY_ORDER "NPY_ORDER") order)**
  [`ndarray.tobytes`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.tobytes.html#numpy.ndarray.tobytes "(numpyref에서)") (*self*, *order*)와 같습니다. 이 배열의 바이트를 Python 문자열로 반환합니다.

**PyObject *PyArray_ToFile([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, FILE *fp, char *sep, char *format)**
  *self*의 내용을 C 방식 연속 순서로 파일 포인터 *fp*에 씁니다. *sep*이 문자열 “”이거나 `NULL`이면 데이터를 바이너리 바이트로 씁니다. 그렇지 않으면 *sep* 문자열을 항목 구분자로 사용하여 *self*의 내용을 텍스트로 씁니다. 각 항목이 파일에 출력됩니다. *format* 문자열이 `NULL`이나 “”이 아니면, 항목을 어떻게 쓸지 나타내는 Python print 문 형식 문자열입니다.

**int PyArray_Dump(PyObject *self, PyObject *file, int protocol)**
  *self*의 객체를 주어진 *file*(문자열 또는 Python 파일 객체)에 피클합니다. *file*이 Python 문자열이면 파일 이름으로 간주하여 바이너리 모드로 엽니다. 주어진 *protocol*이 사용됩니다(*protocol*이 음수이면 사용 가능한 가장 높은 프로토콜을 사용합니다). 이는 cPickle.dump(*self*, *file*, *protocol*)를 감싸는 단순한 래퍼입니다.

**PyObject *PyArray_Dumps(PyObject *self, int protocol)**
  *self*의 객체를 Python 문자열로 피클하여 반환합니다. 제공된 Pickle *protocol*을 사용합니다(*protocol*이 음수이면 사용 가능한 가장 높은 프로토콜).

**int PyArray_FillWithScalar([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr, PyObject *obj)**
  배열 *arr*을 주어진 스칼라 객체 *obj*로 채웁니다. 객체는 먼저 *arr*의 데이터 타입으로 변환된 다음 모든 위치에 복사됩니다. 오류가 발생하면 -1을, 그렇지 않으면 0을 반환합니다.

**PyObject *PyArray_View([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, PyTypeObject *ptype)**
  [`ndarray.view`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.view.html#numpy.ndarray.view "(numpyref에서)") (*self*, *dtype*)와 같습니다. 배열 *self*의 새 뷰를 반환하며, 데이터 타입 *dtype*과 배열 서브클래스 *ptype*은 원본과 다를 수 있습니다.

  *dtype*이 `NULL`이면 반환되는 배열의 데이터 타입은 *self*와 같습니다. 새 데이터 타입은 *self*의 크기와 일관되어야 합니다. itemsize가 동일하거나, *self*가 단일 세그먼트이고 전체 바이트 수가 같아야 합니다. 후자의 경우 반환되는 배열의 차원은 마지막 차원(Fortran 방식 연속 배열이면 첫 번째 차원)에서 바뀝니다. 반환되는 배열과 self의 데이터 영역은 정확히 같습니다.

### 형상 조작

**PyObject *PyArray_Newshape([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [PyArray_Dims](types-and-structures.md#c.PyArray_Dims "PyArray_Dims") *newshape, [NPY_ORDER](#c.NPY_ORDER "NPY_ORDER") order)**
  결과는 (가능하면 *self*와 같은 메모리 위치를 가리키는) 새 배열이지만, *newshape*로 주어진 형상을 가집니다. 새 형상이 *self*의 스트라이드와 호환되지 않으면 지정된 새 형상을 갖는 배열의 사본이 반환됩니다.

**PyObject *PyArray_Reshape([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, PyObject *shape)**
  *shape*가 시퀀스인 [`ndarray.reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.reshape.html#numpy.ndarray.reshape "(numpyref에서)") (*self*, *shape*)와 같습니다. *shape*를 [`PyArray_Dims`](types-and-structures.md#c.PyArray_Dims "PyArray_Dims") 구조체로 변환하고 내부적으로 [`PyArray_Newshape`](#c.PyArray_Newshape "PyArray_Newshape")를 호출합니다. 하위 호환성을 위한 것으로, 권장하지 않습니다.

**PyObject *PyArray_Squeeze([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self)**
  [`ndarray.squeeze`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.squeeze.html#numpy.ndarray.squeeze "(numpyref에서)") (*self*)와 같습니다. 형상에서 길이가 1인 차원을 모두 제거한 *self*의 새 뷰를 반환합니다.

경고

matrix 객체는 항상 2차원입니다. 따라서 [`PyArray_Squeeze`](#c.PyArray_Squeeze "PyArray_Squeeze")는 matrix 서브클래스의 배열에 아무 영향이 없습니다.

**PyObject *PyArray_SwapAxes([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int a1, int a2)**
  [`ndarray.swapaxes`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.swapaxes.html#numpy.ndarray.swapaxes "(numpyref에서)") (*self*, *a1*, *a2*)와 같습니다. 반환되는 배열은 주어진 축 *a1*과 *a2*를 맞바꾼, *self*의 데이터에 대한 새 뷰입니다.

**PyObject *PyArray_Resize([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [PyArray_Dims](types-and-structures.md#c.PyArray_Dims "PyArray_Dims") *newshape, int refcheck, [NPY_ORDER](#c.NPY_ORDER "NPY_ORDER") fortran)**
  [`ndarray.resize`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.resize.html#numpy.ndarray.resize "(numpyref에서)") (*self*, *newshape*, *refcheck*)와 같습니다. 이 함수는 단일 세그먼트 배열에서만 동작합니다. *self*의 형상을 제자리에서 변경하며, *newshape*의 전체 요소 개수가 이전 형상과 다르면 *self*의 메모리를 재할당합니다. 재할당이 필요한 경우 *self*는 데이터를 소유해야 하고, *self* - `>base==NULL`이고 *self* - `>weakrefs==NULL`이어야 하며, (refcheck가 0이 아니면) 다른 어떤 배열에서도 참조되지 않아야 합니다. *fortran* 인수는 아무 효과가 없습니다.

  Python 3.13 및 그 이전 버전에서는 이 검사가 고유하게 참조되는 객체와 참조가 정확히 하나인 객체를 제자리에서 재할당하도록 허용합니다. Python 3.14 및 그 이후 버전에서는 배열이 고유하게 참조되어야 합니다. 이러한 동작 차이가 있는 이유에 관한 자세한 내용은 이 주제에 대한 Python 3.14 [새로운 기능 항목](https://docs.python.org/3/whatsnew/3.14.html#whatsnew314-refcount)을 참고하세요.

  배열을 제자리에서 재할당하면 메모리 단편화로 이어지는 경우가 많으므로 피해야 합니다. 목적이 과도하게 할당된 메모리를 회수하는 것이라면, 원하는 데이터만의 뷰나 사본을 생성하거나, 배열을 두 번에 걸쳐 만드는 대안이 있습니다. 즉, 한 번은 적은 비용으로 형상을 결정하고 다른 한 번은 할당하고 채우는 것입니다. 무엇이 최적인지 결정하려면 사용 사례를 벤치마크하세요. `resize`가 실제로는 애플리케이션을 느리게 하거나 비대하게 만든다는 사실에 놀랄 수도 있습니다.

  성공하면 None을, 오류가 발생하면 NULL을 반환합니다.

**PyObject *PyArray_Transpose([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [PyArray_Dims](types-and-structures.md#c.PyArray_Dims "PyArray_Dims") *permute)**
  [`ndarray.transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.transpose.html#numpy.ndarray.transpose "(numpyref에서)") (*self*, *permute*)와 같습니다. 데이터 구조체 *permute*에 따라 ndarray 객체 *self*의 축을 치환하고 그 결과를 반환합니다. *permute*가 `NULL`이면 결과 배열의 축은 반대 순서가 됩니다. 예를 들어 *self*의 형상이 \(10\times20\times30\)이고 *permute* `.ptr`이 (0,2,1)이면 결과의 형상은 \(10\times30\times20.\)입니다. *permute*가 `NULL`이면 결과의 형상은 \(30\times20\times10.\)입니다.

**PyObject *PyArray_Flatten([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [NPY_ORDER](#c.NPY_ORDER "NPY_ORDER") order)**
  [`ndarray.flatten`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flatten.html#numpy.ndarray.flatten "(numpyref에서)") (*self*, *order*)와 같습니다. 배열의 1차원 사본을 반환합니다. *order*가 [`NPY_FORTRANORDER`](#c.NPY_ORDER.NPY_FORTRANORDER "NPY_FORTRANORDER")이면 요소를 Fortran 순서(첫 번째 차원이 가장 빠르게 변함)로 훑습니다. *order*가 [`NPY_CORDER`](#c.NPY_ORDER.NPY_CORDER "NPY_CORDER")이면 `self`의 요소를 C 순서(마지막 차원이 가장 빠르게 변함)로 훑습니다. *order*가 [`NPY_ANYORDER`](#c.NPY_ORDER.NPY_ANYORDER "NPY_ANYORDER")이면 [`PyArray_ISFORTRAN`](#c.PyArray_ISFORTRAN "PyArray_ISFORTRAN") (*self*)의 결과를 사용하여 어떤 순서로 평탄화할지 결정합니다.

**PyObject *PyArray_Ravel([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [NPY_ORDER](#c.NPY_ORDER "NPY_ORDER") order)**
  *self*.ravel(*order*)와 같습니다. 기본 기능은 [`PyArray_Flatten`](#c.PyArray_Flatten "PyArray_Flatten") (*self*, *order*)와 같지만, *order*가 0이고 *self*가 C 방식 연속이면 형상은 바뀌되 복사는 수행하지 않습니다.

### 항목 선택과 조작

**PyObject *PyArray_TakeFrom([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, PyObject *indices, int axis, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *ret, [NPY_CLIPMODE](#c.NPY_CLIPMODE "NPY_CLIPMODE") clipmode)**
  [`ndarray.take`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.take.html#numpy.ndarray.take "(numpyref에서)") (*self*, *indices*, *axis*, *ret*, *clipmode*)와 같지만, Python의 *axis* =None은 C에서 *axis* = [`NPY_MAXDIMS`](#c.NPY_MAXDIMS "NPY_MAXDIMS")로 설정하여 얻습니다. 주어진 *axis*를 따라 정수 값 *indices*가 가리키는 항목을 self에서 추출합니다. clipmode 인수는 범위를 벗어난 인덱스를 어떻게 처리할지 나타내며 [`NPY_RAISE`](#c.NPY_CLIPMODE.NPY_RAISE "NPY_RAISE"), [`NPY_WRAP`](#c.NPY_CLIPMODE.NPY_WRAP "NPY_WRAP"), [`NPY_CLIP`](#c.NPY_CLIPMODE.NPY_CLIP "NPY_CLIP")일 수 있습니다. *ret* 인수로 내부에서 생성되는 배열 대신 사용할 출력 배열을 지정할 수 있습니다.

**PyObject *PyArray_PutTo([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, PyObject *values, PyObject *indices, [NPY_CLIPMODE](#c.NPY_CLIPMODE "NPY_CLIPMODE") clipmode)**
  *self*.put(*values*, *indices*, *clipmode* )와 같습니다. *self*의 해당하는 (평탄화된) *indices* 위치에 *values*를 넣습니다. *values*가 너무 작으면 필요한 만큼 반복됩니다.

**PyObject *PyArray_PutMask([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, PyObject *values, PyObject *mask)**
  *mask*에서 (평탄화된 기준으로) 해당하는 위치가 참인 모든 곳에 *self*에 *values*를 넣습니다. *mask* 배열과 *self* 배열의 전체 요소 개수는 같아야 합니다. *values*가 너무 작으면 필요한 만큼 반복됩니다.

**PyObject *PyArray_Repeat([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, PyObject *op, int axis)**
  [`ndarray.repeat`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.repeat.html#numpy.ndarray.repeat "(numpyref에서)") (*self*, *op*, *axis*)와 같습니다. 주어진 *axis*를 따라 *self*의 요소를 *op*번 복사합니다. *op*는 스칼라 정수이거나, 축을 따라 각 항목을 몇 번 반복할지 나타내는 길이 *self* ->dimensions[ *axis* ]의 시퀀스입니다.

**PyObject *PyArray_Choose([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, PyObject *op, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *ret, [NPY_CLIPMODE](#c.NPY_CLIPMODE "NPY_CLIPMODE") clipmode)**
  [`ndarray.choose`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.choose.html#numpy.ndarray.choose "(numpyref에서)") (*self*, *op*, *ret*, *clipmode*)와 같습니다. *self*의 정수 값을 바탕으로 *op*에 있는 배열 시퀀스에서 요소를 선택하여 새 배열을 생성합니다. 배열은 모두 같은 형상으로 브로드캐스팅할 수 있어야 하고 *self*의 항목은 0과 len(*op*) 사이여야 합니다. *ret*이 `NULL`이 아니면 출력을 *ret*에 넣고, `NULL`이면 새 출력을 생성합니다. *clipmode* 인수는 *self*의 항목이 0과 len(*op*) 사이에 있지 않을 때의 동작을 결정합니다.

  **NPY_RAISE**
    ValueError를 발생시킵니다.

  **NPY_WRAP**
    범위에 들어올 때까지, 0보다 작은 값에는 len(*op*)를 더하고 len(*op*) 이상인 값에서는 len(*op*)를 빼서 순환시킵니다.

  **NPY_CLIP**
    모든 값을 [0, len(*op*) ) 영역으로 자릅니다.

**PyObject *PyArray_Sort([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, [NPY_SORTKIND](#c.NPY_SORTKIND "NPY_SORTKIND") kind)**
  `self`의 항목을 `axis`를 따라 정렬한 배열을 반환합니다. 배열은 사용할 정렬 알고리즘의 요구 사항을 지정하는 정수/열거형인 `kind` 값에 따라 속성이 정해지는 알고리즘으로 정렬됩니다. `self* ->descr`이 필드가 정의된 데이터 타입이면 `self->descr->names`를 사용하여 정렬 순서를 결정합니다. 첫 번째 필드가 같은 비교에서는 두 번째 필드를 사용하고, 이후도 마찬가지입니다. 구조화된 배열의 정렬 순서를 바꾸려면 이름 순서가 다른 새 데이터 타입을 생성하고 그 새 데이터 타입으로 배열의 뷰를 만드세요.

  이는 ndarray 메서드 [`ndarray.sort`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.sort.html#numpy.ndarray.sort "(numpyref에서)")가 호출하는 C 수준 함수이지만, `kind`의 의미가 다릅니다. 아래의 `NPY_SORTKIND`를 참고하세요.

**PyObject *PyArray_ArgSort([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, [NPY_SORTKIND](#c.NPY_SORTKIND "NPY_SORTKIND") kind)**
  주어진 `axis`를 따라 이 인덱스를 선택하면 `self`의 정렬된 버전을 반환하게 되는 인덱스 배열을 반환합니다. 배열은 사용할 정렬 알고리즘의 요구 사항을 지정하는 정수/열거형인 `kind`에 따라 속성이 정해지는 알고리즘으로 정렬됩니다. `self->descr`이 필드가 정의된 데이터 타입이면 `self->descr->names`를 사용하여 정렬 순서를 결정합니다. 첫 번째 필드가 같은 비교에서는 두 번째 필드를 사용하고, 이후도 마찬가지입니다. 구조화된 배열의 정렬 순서를 바꾸려면 이름 순서가 다른 새 데이터 타입을 생성하고 그 새 데이터 타입으로 배열의 뷰를 만드세요.

  이는 ndarray 메서드 [`ndarray.argsort`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.argsort.html#numpy.ndarray.argsort "(numpyref에서)")가 호출하는 C 수준 함수이지만, `kind`의 의미가 다릅니다. 아래의 `NPY_SORTKIND`를 참고하세요.

**PyObject *PyArray_LexSort(PyObject *sort_keys, int axis)**
  형상이 같은 배열의 시퀀스(*sort_keys*)가 주어지면, 배열을 사전순으로 정렬하는 인덱스 배열을 반환합니다([`PyArray_ArgSort`](#c.PyArray_ArgSort "PyArray_ArgSort") (…)와 비슷함). 사전순 정렬에서는 두 키가 같으면 이후 키의 비교에 따라 순서를 정합니다. 해당 타입에 병합 정렬(같은 항목을 움직이지 않는 정렬)이 정의되어 있어야 합니다. 정렬은 먼저 첫 번째 *sort_key*로, 그다음 두 번째 *sort_key*로 인덱스를 정렬하는 식으로 이루어집니다. 이는 lexsort(*sort_keys*, *axis*) Python 명령과 같습니다. 병합 정렬의 동작 방식 때문에 *sort_keys*가 어떤 순서여야 하는지(두 요소를 비교할 때 사용할 순서의 반대) 반드시 이해하고 있어야 합니다.

  이 배열들이 모두 하나의 구조화된 배열에 모여 있다면 [`PyArray_Sort`](#c.PyArray_Sort "PyArray_Sort") (…)를 사용하여 배열을 직접 정렬할 수도 있습니다.

**PyObject *PyArray_SearchSorted([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, PyObject *values, [NPY_SEARCHSIDE](#c.NPY_SEARCHSIDE "NPY_SEARCHSIDE") side, PyObject *perm)**
  [`ndarray.searchsorted`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.searchsorted.html#numpy.ndarray.searchsorted "(numpyref에서)") (*self*, *values*, *side*, *perm*)와 같습니다. *self*가 오름차순의 1차원 배열이라고 가정하면, 출력은 *values*와 형상이 같은 인덱스 배열이며, *values*의 요소를 그 인덱스 앞에 삽입하면 *self*의 순서가 유지됩니다. self가 오름차순인지는 검사하지 않습니다.

  *side* 인수는 반환되는 인덱스가 적합한 첫 번째 위치의 인덱스여야 하는지([`NPY_SEARCHLEFT`](#c.NPY_SEARCHSIDE.NPY_SEARCHLEFT "NPY_SEARCHLEFT")인 경우) 마지막 위치의 인덱스여야 하는지([`NPY_SEARCHRIGHT`](#c.NPY_SEARCHSIDE.NPY_SEARCHRIGHT "NPY_SEARCHRIGHT")인 경우)를 나타냅니다.

  *sorter* 인수는 `NULL`이 아니면 *self*와 길이가 같으며 *self*를 오름차순으로 정렬하는 정수 인덱스의 1차원 배열이어야 합니다. 이는 보통 [`PyArray_ArgSort`](#c.PyArray_ArgSort "PyArray_ArgSort") (…) 호출의 결과입니다. 필요한 삽입 지점을 찾는 데 이진 탐색을 사용합니다.

**int PyArray_Partition([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *ktharray, int axis, [NPY_SELECTKIND](#c.NPY_SELECTKIND "NPY_SELECTKIND") which)**
  [`ndarray.partition`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.partition.html#numpy.ndarray.partition "(numpyref에서)") (*self*, *ktharray*, *axis*, *kind*)와 같습니다. *ktharray*가 인덱싱하는 요소의 값이 배열을 완전히 정렬했을 때의 위치에 오도록 배열을 분할하고, k번째 요소보다 작은 모든 요소를 그 앞에, 크거나 같은 모든 요소를 그 뒤에 놓습니다. 각 분할 안에 있는 요소들의 순서는 정의되지 않습니다. *self*->descr이 필드가 정의된 데이터 타입이면 self->descr->names를 사용하여 정렬 순서를 결정합니다. 첫 번째 필드가 같은 비교에서는 두 번째 필드를 사용하고, 이후도 마찬가지입니다. 구조화된 배열의 정렬 순서를 바꾸려면 이름 순서가 다른 새 데이터 타입을 생성하고 그 새 데이터 타입으로 배열의 뷰를 만드세요. 성공하면 0을, 실패하면 -1을 반환합니다.

**PyObject *PyArray_ArgPartition([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *op, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *ktharray, int axis, [NPY_SELECTKIND](#c.NPY_SELECTKIND "NPY_SELECTKIND") which)**
  [`ndarray.argpartition`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.argpartition.html#numpy.ndarray.argpartition "(numpyref에서)") (*self*, *ktharray*, *axis*, *kind*)와 같습니다. 주어진 `axis`를 따라 이 인덱스를 선택하면 *self*의 분할된 버전을 반환하게 되는 인덱스 배열을 반환합니다.

**PyObject *PyArray_Diagonal([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int offset, int axis1, int axis2)**
  [`ndarray.diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.diagonal.html#numpy.ndarray.diagonal "(numpyref에서)") (*self*, *offset*, *axis1*, *axis2* )와 같습니다. *axis1*과 *axis2*로 정의되는 2차원 배열의 *offset* 대각선을 반환합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_CountNonzero([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self)**
  배열 객체 *self*에서 0이 아닌 요소의 개수를 셉니다.

**PyObject *PyArray_Nonzero([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self)**
  [`ndarray.nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.nonzero.html#numpy.ndarray.nonzero "(numpyref에서)") (*self*)와 같습니다. *self*에서 0이 아닌 요소를 선택하는 인덱스 배열의 튜플을 반환합니다. (nd= [`PyArray_NDIM`](#c.PyArray_NDIM "PyArray_NDIM") ( `self` ))==1이면 단일 인덱스 배열이 반환됩니다. 인덱스 배열의 데이터 타입은 [`NPY_INTP`](dtype.md#c.NPY_TYPES.NPY_INTP "NPY_INTP")입니다. 튜플이 반환되면(nd \(\neq\) 1) 그 길이는 nd입니다.

**PyObject *PyArray_Compress([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, PyObject *condition, int axis, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.compress`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.compress.html#numpy.ndarray.compress "(numpyref에서)") (*self*, *condition*, *axis* )와 같습니다. *condition*에서 참인 요소에 해당하는 요소를 *axis*를 따라 반환합니다.

### 계산

팁

Python에서 `axis=None`을 전달했을 때(배열을 1차원 배열로 취급)와 같은 효과를 얻으려면 axis에 [`NPY_RAVEL_AXIS`](#c.NPY_RAVEL_AXIS "NPY_RAVEL_AXIS")를 전달하세요.

참고

out 인수는 결과를 어디에 놓을지 지정합니다. out이 NULL이면 출력 배열이 생성되고, 그렇지 않으면 출력이 out에 놓이며 out은 크기와 타입이 올바라야 합니다. out이 NULL이 아닌 경우에도 항상 출력 배열에 대한 새 참조가 반환됩니다. out이 NULL이 아니면 루틴의 호출자는 out을 `Py_DECREF`할 책임이 있으며, 그렇지 않으면 메모리 누수가 발생합니다.

**PyObject *PyArray_ArgMax([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.argmax`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.argmax.html#numpy.ndarray.argmax "(numpyref에서)") (*self*, *axis*)와 같습니다. *axis*를 따라 *self*에서 가장 큰 요소의 인덱스를 반환합니다.

**PyObject *PyArray_ArgMin([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.argmin`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.argmin.html#numpy.ndarray.argmin "(numpyref에서)") (*self*, *axis*)와 같습니다. *axis*를 따라 *self*에서 가장 작은 요소의 인덱스를 반환합니다.

**PyObject *PyArray_Max([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.max`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.max.html#numpy.ndarray.max "(numpyref에서)") (*self*, *axis*)와 같습니다. 주어진 *axis*를 따라 *self*에서 가장 큰 요소를 반환합니다. 결과가 단일 요소이면 ndarray 대신 numpy 스칼라를 반환합니다.

**PyObject *PyArray_Min([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.min`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.min.html#numpy.ndarray.min "(numpyref에서)") (*self*, *axis*)와 같습니다. 주어진 *axis*를 따라 *self*에서 가장 작은 요소를 반환합니다. 결과가 단일 요소이면 ndarray 대신 numpy 스칼라를 반환합니다.

**PyObject *PyArray_Ptp([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  *axis*를 따라 *self*에서 가장 큰 요소와 *axis*를 따라 *self*에서 가장 작은 요소의 차이를 반환합니다. 결과가 단일 요소이면 ndarray 대신 numpy 스칼라를 반환합니다.

참고

rtype 인수는 축소를 수행할 데이터 타입을 지정합니다. 이는 배열의 데이터 타입이 출력을 처리할 만큼 “크지” 않은 경우에 중요합니다. 기본적으로 모든 정수 데이터 타입은 “add” 및 “multiply” ufunc(mean, sum, cumsum, prod, cumprod 함수의 기반을 이룸)에서 적어도 [`NPY_LONG`](dtype.md#c.NPY_TYPES.NPY_LONG "NPY_LONG")만큼 크게 만들어집니다.

**PyObject *PyArray_Mean([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, int rtype, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.mean`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.mean.html#numpy.ndarray.mean "(numpyref에서)") (*self*, *axis*, *rtype*)와 같습니다. 열거된 타입 *rtype*을 합산할 데이터 타입으로 사용하여, 주어진 *axis*를 따라 요소의 평균을 반환합니다. 기본 합산 동작은 *rtype*에 [`NPY_NOTYPE`](dtype.md#c.NPY_NOTYPE "NPY_NOTYPE")을 사용하면 얻을 수 있습니다.

**PyObject *PyArray_Trace([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int offset, int axis1, int axis2, int rtype, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.trace`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.trace.html#numpy.ndarray.trace "(numpyref에서)") (*self*, *offset*, *axis1*, *axis2*, *rtype*)와 같습니다. *axis1*과 *axis2* 변수로 정의되는 2차원 배열의 *offset* 대각선 요소의 합을 (*rtype*을 합산의 데이터 타입으로 사용하여) 반환합니다. 양의 오프셋은 주대각선 위의 대각선을 선택합니다. 음의 오프셋은 주대각선 아래의 대각선을 선택합니다.

**PyObject *PyArray_Clip([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, PyObject *min, PyObject *max)**
  [`ndarray.clip`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.clip.html#numpy.ndarray.clip "(numpyref에서)") (*self*, *min*, *max*)와 같습니다. *max*보다 큰 값은 *max*로, *min*보다 작은 값은 *min*으로 고정되도록 배열 *self*를 자릅니다.

**PyObject *PyArray_Conjugate([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.conjugate`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.conjugate.html#numpy.ndarray.conjugate "(numpyref에서)") (*self*)와 같습니다. *self*의 켤레 복소수를 반환합니다. *self*가 복소수 데이터 타입이 아니면 참조와 함께 *self*를 반환합니다.

  **매개변수:**
    - **self** – 입력 배열.
    - **out** – 출력 배열입니다. 제공하면 결과가 이 배열에 놓입니다.

  **반환:**
    *self*의 켤레 복소수입니다.

**PyObject *PyArray_Round([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int decimals, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.round`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.round.html#numpy.ndarray.round "(numpyref에서)") (*self*, *decimals*, *out*)와 같습니다. 요소를 가장 가까운 소수 자리로 반올림한 배열을 반환합니다. 소수 자리는 \(10^{-\textrm{decimals}}\) 자리로 정의되므로, *decimals*가 음수이면 가장 가까운 10의 자리, 100의 자리 등으로 반올림됩니다. out이 `NULL`이면 출력 배열이 생성되고, 그렇지 않으면 출력이 *out*에 놓이며 *out*은 크기와 타입이 올바라야 합니다.

**PyObject *PyArray_Std([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, int rtype, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.std`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.std.html#numpy.ndarray.std "(numpyref에서)") (*self*, *axis*, *rtype*)와 같습니다. *axis*를 따른 데이터를 데이터 타입 *rtype*으로 변환하여 구한 표준 편차를 반환합니다.

**PyObject *PyArray_Sum([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, int rtype, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.sum`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.sum.html#numpy.ndarray.sum "(numpyref에서)") (*self*, *axis*, *rtype*)와 같습니다. *axis*를 따라 *self*에 있는 요소의 1차원 벡터 합을 반환합니다. 데이터를 데이터 타입 *rtype*으로 변환한 뒤 합산을 수행합니다.

**PyObject *PyArray_CumSum([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, int rtype, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.cumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.cumsum.html#numpy.ndarray.cumsum "(numpyref에서)") (*self*, *axis*, *rtype*)와 같습니다. *axis*를 따라 *self*에 있는 요소의 1차원 누적 합을 반환합니다. 데이터를 데이터 타입 *rtype*으로 변환한 뒤 합산을 수행합니다.

**PyObject *PyArray_Prod([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, int rtype, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.prod`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.prod.html#numpy.ndarray.prod "(numpyref에서)") (*self*, *axis*, *rtype*)와 같습니다. *axis*를 따라 *self*에 있는 요소의 1차원 곱을 반환합니다. 데이터를 데이터 타입 *rtype*으로 변환한 뒤 곱셈을 수행합니다.

**PyObject *PyArray_CumProd([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, int rtype, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.cumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.cumprod.html#numpy.ndarray.cumprod "(numpyref에서)") (*self*, *axis*, *rtype*)와 같습니다. `axis`를 따라 `self`에 있는 요소의 1차원 누적 곱을 반환합니다. 데이터를 데이터 타입 `rtype`으로 변환한 뒤 곱셈을 수행합니다.

**PyObject *PyArray_All([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.all`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.all.html#numpy.ndarray.all "(numpyref에서)") (*self*, *axis*)와 같습니다. `axis`로 정의되는 `self`의 1차원 하위 배열 중 모든 요소가 True인 하위 배열마다 True 요소를 갖는 배열을 반환합니다.

**PyObject *PyArray_Any([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *self, int axis, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  [`ndarray.any`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.any.html#numpy.ndarray.any "(numpyref에서)") (*self*, *axis*)와 같습니다. *axis*로 정의되는 *self*의 1차원 하위 배열 중 어느 요소라도 True인 하위 배열마다 True 요소를 갖는 배열을 반환합니다.

## 함수

### 배열 함수

**int PyArray_AsCArray(PyObject op, void *ptr, [npy_intp](dtype.md#c.npy_intp "npy_intp") *dims, int nd, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *typedescr)**
  C의 a[i][j][k] 구문을 사용하여 알고리즘을 구현할 수 있도록 다차원 배열에 C 방식 다차원 배열로 접근하는 것이 유용할 때가 있습니다. 이 루틴은 1, 2, 3차원 ndarray에 대해 이런 종류의 C 방식 배열을 흉내 내는 포인터 *ptr*을 반환합니다.

  **매개변수:**
    - **op** – 임의의 Python 객체에 대한 주소입니다. 이 Python 객체는 마지막 두 인수로 지정한 데이터 타입의, 제대로 동작하는 C 방식 연속인 동등한 ndarray로 대체됩니다. 이런 방식으로 입력 객체에 대한 참조를 가로채는 것이 정당한지 확인하세요.
    - **ptr** – (1차원이면 ctype*, 2차원이면 ctype**, 3차원이면 ctype***) 변수에 대한 주소입니다. 여기서 ctype은 데이터 타입에 해당하는 C 타입입니다. 반환되면 *ptr*을 1차원, 2차원 또는 3차원 배열로 접근할 수 있습니다.
    - **dims** – 배열 객체의 형상을 담는 출력 배열입니다. 이 배열은 수행할 모든 루프의 경계를 제공합니다.
    - **nd** – 배열의 차원 수(1, 2 또는 3)입니다.
    - **typedescr** – 원하는 데이터 타입(필요한 바이트 순서 포함)을 나타내는 [`PyArray_Descr`](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") 구조체입니다. 호출하면 이 매개변수에 대한 참조를 가로챕니다.

참고

2차원과 3차원 배열에서 C 방식 배열의 흉내는 완전하지 않습니다. 예를 들어, 흉내 낸 포인터 배열은 정적으로 정의된 특정 2차원 및 3차원 배열을 기대하는 서브루틴에 전달할 수 없습니다. 그런 종류의 입력을 필요로 하는 함수에 전달하려면 필요한 배열을 정적으로 정의하고 데이터를 복사해야 합니다.

**int PyArray_Free(PyObject *op, void *ptr)**
  [`PyArray_AsCArray`](#c.PyArray_AsCArray "PyArray_AsCArray") (…)에서 반환된 것과 같은 객체와 메모리 위치로 호출해야 합니다. 이 함수는 그러지 않으면 누수될 메모리를 정리합니다.

**PyObject *PyArray_Concatenate(PyObject *obj, int axis)**
  *obj*에 있는 객체의 시퀀스를 *axis*를 따라 하나의 배열로 이어 붙입니다. 차원이나 타입이 호환되지 않으면 오류가 발생합니다.

**PyObject *PyArray_InnerProduct(PyObject *obj1, PyObject *obj2)**
  *obj1*과 *obj2*의 마지막 차원에 대한 곱의 합을 계산합니다. 어느 배열도 켤레를 취하지 않습니다.

**PyObject *PyArray_MatrixProduct(PyObject *obj1, PyObject *obj)**
  *obj1*의 마지막 차원과 *obj2*의 끝에서 두 번째 차원에 대한 곱의 합을 계산합니다. 2차원 배열에서 이는 행렬 곱입니다. 어느 배열도 켤레를 취하지 않습니다.

**PyObject *PyArray_MatrixProduct2(PyObject *obj1, PyObject *obj, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  PyArray_MatrixProduct와 같지만 결과를 *out*에 저장합니다. 출력 배열은 형상과 타입이 올바르고 C 연속이어야 하며, 그렇지 않으면 예외가 발생합니다.

**[PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *PyArray_EinsteinSum(char *subscripts, [npy_intp](dtype.md#c.npy_intp "npy_intp") nop, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") op_in, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, [NPY_ORDER](#c.NPY_ORDER "NPY_ORDER") order, [NPY_CASTING](#c.NPY_CASTING "NPY_CASTING") casting, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *out)**
  제공된 배열 피연산자에 아인슈타인 합 규약을 적용하여 새 배열을 반환하거나 결과를 *out*에 놓습니다. *subscripts* 문자열은 쉼표로 구분된 인덱스 문자 목록입니다. 피연산자의 개수는 *nop*이고, *op_in*은 그 피연산자들을 담은 배열입니다. *dtype*으로 출력의 데이터 타입을 강제할 수 있고, *order*로 출력 순서를 강제할 수 있으며([`NPY_KEEPORDER`](#c.NPY_ORDER.NPY_KEEPORDER "NPY_KEEPORDER")를 권장합니다), *dtype*을 지정한 경우 *casting*은 데이터 변환을 얼마나 허용할지 나타냅니다.

  자세한 내용은 [`einsum`](https://numpy.org/doc/2.5/reference/generated/numpy.einsum.html#numpy.einsum "(numpyref에서)") 함수를 참고하세요.

**PyObject *PyArray_Correlate(PyObject *op1, PyObject *op2, int mode)**
  1차원 배열 *op1*과 *op2*의 1차원 상관을 계산합니다. 상관은 각 출력 지점에서 *op1*에 *op2*를 이동한 버전을 곱하고 그 결과를 합산하여 계산합니다. 이동의 결과로 *op1*과 *op2*의 정의된 범위 밖에서 필요한 값은 0으로 해석됩니다. mode는 반환할 이동의 수를 결정합니다. 0은 0 값을 가정할 필요가 없었던 이동만 반환하고, 1은 *op1*과 크기가 같은 객체를 반환하며, 2는 가능한 모든 이동을 반환합니다(조금이라도 겹치면 허용됩니다).

  참고 사항

  이는 일반적인 상관을 계산하지 않습니다. op2가 op1보다 크면 인수가 서로 바뀌며, 복소수 배열에 대해서도 켤레를 전혀 취하지 않습니다. 일반적인 신호 처리 상관은 PyArray_Correlate2를 참고하세요.

**PyObject *PyArray_Correlate2(PyObject *op1, PyObject *op2, int mode)**
  1차원 배열에 대한 일반적인 상관의 정의를 사용하는, PyArray_Correlate의 갱신된 버전입니다. 상관은 각 출력 지점에서 *op1*에 *op2*를 이동한 버전을 곱하고 그 결과를 합산하여 계산합니다. 이동의 결과로 *op1*과 *op2*의 정의된 범위 밖에서 필요한 값은 0으로 해석됩니다. mode는 반환할 이동의 수를 결정합니다. 0은 0 값을 가정할 필요가 없었던 이동만 반환하고, 1은 *op1*과 크기가 같은 객체를 반환하며, 2는 가능한 모든 이동을 반환합니다(조금이라도 겹치면 허용됩니다).

  참고 사항

  z를 다음과 같이 계산합니다:

  ```python
  z[k] = sum_n op1[n] * conj(op2[n+k])
  ```

**PyObject *PyArray_Where(PyObject *condition, PyObject *x, PyObject *y)**
  `x`와 `y`가 모두 `NULL`이면 [`PyArray_Nonzero`](#c.PyArray_Nonzero "PyArray_Nonzero") (*condition*)를 반환합니다. 그렇지 않으면 *x*와 *y*를 모두 지정해야 하며, 반환되는 객체는 *condition*과 형상이 같고 *condition*이 True인 곳에는 *x*의 요소를, False인 곳에는 *y*의 요소를 가집니다.

### 그 밖의 함수

**[npy_bool](dtype.md#c.npy_bool "npy_bool") PyArray_CheckStrides(int elsize, int nd, [npy_intp](dtype.md#c.npy_intp "npy_intp") numbytes, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dims, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *newstrides)**
  *newstrides*가 형상이 `dims`이고 요소 크기가 *elsize*인 *nd*차원 배열의 메모리와 일관된 스트라이드 배열인지 확인합니다. 각 방향으로 제공된 바이트 수만큼 건너뛸 때, 사용 가능한 메모리 세그먼트의 크기로 가정하는 *numbytes*를 넘어서 건너뛰는 경우가 생기는지 *newstrides* 배열을 검사합니다. *numbytes*가 0이면 *nd*, *dims*, *elsize*가 단일 세그먼트 배열을 가리킨다고 가정하여 동등한 *numbytes*를 계산합니다. *newstrides*가 허용 가능하면 [`NPY_TRUE`](#c.NPY_TRUE "NPY_TRUE")를, 그렇지 않으면 [`NPY_FALSE`](#c.NPY_FALSE "NPY_FALSE")를 반환합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_MultiplyList([npy_intp](dtype.md#c.npy_intp "npy_intp") const *seq, int n)**

**int PyArray_MultiplyIntList(int const *seq, int n)**
  이 두 루틴은 모두 길이가 *n*인 정수 배열 *seq*를 곱하고 그 결과를 반환합니다. 오버플로 검사는 수행하지 않습니다.

**int PyArray_CompareLists([npy_intp](dtype.md#c.npy_intp "npy_intp") const *l1, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *l2, int n)**
  길이가 *n*인 두 정수 배열 *l1*과 *l2*가 주어지면, 두 목록이 동일한 경우 1을 반환하고 그렇지 않으면 0을 반환합니다.

## 객체 의미 체계를 갖는 보조 데이터

**type NpyAuxData**

구조체 dtype처럼 다른 dtype으로 구성된 더 복잡한 dtype을 다룰 때, 그 dtype을 조작하는 내부 루프를 만들려면 추가 데이터를 함께 가지고 다녀야 합니다. NumPy는 [`NpyAuxData`](#c.NpyAuxData "NpyAuxData") 구조체를 통해 이 개념을 지원하며, 이것이 가능하도록 몇 가지 규약을 요구합니다.

[`NpyAuxData`](#c.NpyAuxData "NpyAuxData")를 정의하는 것은 C++에서 클래스를 정의하는 것과 비슷하지만, API가 C로 되어 있으므로 객체 의미 체계를 수동으로 추적해야 합니다. 다음은 요소 복사 함수를 기본 요소로 사용하여 요소를 두 배로 만드는 함수의 예입니다.

```c
typedef struct {
    NpyAuxData base;
    ElementCopier_Func *func;
    NpyAuxData *funcdata;
} eldoubler_aux_data;

void free_element_doubler_aux_data(NpyAuxData *data)
{
    eldoubler_aux_data *d = (eldoubler_aux_data *)data;
    /* Free the memory owned by this auxdata */
    NPY_AUXDATA_FREE(d->funcdata);
    PyArray_free(d);
}

NpyAuxData *clone_element_doubler_aux_data(NpyAuxData *data)
{
    eldoubler_aux_data *ret = PyArray_malloc(sizeof(eldoubler_aux_data));
    if (ret == NULL) {
        return NULL;
    }

    /* Raw copy of all data */
    memcpy(ret, data, sizeof(eldoubler_aux_data));

    /* Fix up the owned auxdata so we have our own copy */
    ret->funcdata = NPY_AUXDATA_CLONE(ret->funcdata);
    if (ret->funcdata == NULL) {
        PyArray_free(ret);
        return NULL;
    }

    return (NpyAuxData *)ret;
}

NpyAuxData *create_element_doubler_aux_data(
                            ElementCopier_Func *func,
                            NpyAuxData *funcdata)
{
    eldoubler_aux_data *ret = PyArray_malloc(sizeof(eldoubler_aux_data));
    if (ret == NULL) {
        PyErr_NoMemory();
        return NULL;
    }
    memset(&ret, 0, sizeof(eldoubler_aux_data));
    ret->base->free = &free_element_doubler_aux_data;
    ret->base->clone = &clone_element_doubler_aux_data;
    ret->func = func;
    ret->funcdata = funcdata;

    return (NpyAuxData *)ret;
}
```

**type NpyAuxData_FreeFunc**
  NpyAuxData 해제 함수의 함수 포인터 타입입니다.

**type NpyAuxData_CloneFunc**
  NpyAuxData 복제 함수의 함수 포인터 타입입니다. 이 함수들은 멀티스레드 환경에서 호출될 수 있으므로 오류가 발생해도 Python 예외를 설정해서는 안 됩니다.

**void NPY_AUXDATA_FREE([NpyAuxData](#c.NpyAuxData "NpyAuxData") *auxdata)**
  auxdata의 해제 함수를 적절히 호출하는 매크로입니다. auxdata가 NULL이면 아무 일도 하지 않습니다.

**[NpyAuxData](#c.NpyAuxData "NpyAuxData") *NPY_AUXDATA_CLONE([NpyAuxData](#c.NpyAuxData "NpyAuxData") *auxdata)**
  auxdata의 복제 함수를 적절히 호출하여 보조 데이터의 깊은 사본을 반환하는 매크로입니다.

## 배열 이터레이터

NumPy 1.6.0부터 이 배열 이터레이터들은 새 배열 이터레이터 [`NpyIter`](iterator.md#c.NpyIter "NpyIter")로 대체되었습니다.

배열 이터레이터는 N차원 배열의 요소에 빠르고 효율적으로 접근하는 간단한 방법입니다. C에서 배열을 순회하는 이 유용한 접근 방식을 더 자세히 설명하는 [예제](iterator.md#iteration-example)에서 볼 수 있습니다.

**PyObject *PyArray_IterNew(PyObject *arr)**
  배열 *arr*에서 배열 이터레이터 객체를 반환합니다. 이는 *arr*. **flat**과 같습니다. 배열 이터레이터 객체를 사용하면 연속이 아닌 N차원 배열을 C 방식 연속 순서로 쉽게 순회할 수 있습니다.

**PyObject *PyArray_IterAllButAxis(PyObject *arr, int *axis)**
  **axis*로 제공된 축을 제외한 모든 축을 순회하는 배열 이터레이터를 반환합니다. 반환된 이터레이터는 [`PyArray_ITER_GOTO1D`](#c.PyArray_ITER_GOTO1D "PyArray_ITER_GOTO1D")와 함께 사용할 수 없습니다. 이 이터레이터를 사용하면, 가장 큰 축에 대한 루프를 별도의 서브루틴에서 수행하는 ufunc의 동작과 비슷한 것을 작성할 수 있습니다. **axis*가 음수이면 **axis*는 스트라이드가 가장 작은 축으로 설정되고 그 축이 사용됩니다.

**PyObject *PyArray_BroadcastToShape(PyObject *arr, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, int nd)**
  *dimensions*와 *nd*로 제공된 형상의 배열로 순회하도록 브로드캐스팅된 배열 이터레이터를 반환합니다.

**int PyArrayIter_Check(PyObject *op)**
  *op*가 배열 이터레이터(또는 배열 이터레이터 타입의 서브클래스의 인스턴스)이면 참으로 평가됩니다.

**void PyArray_ITER_RESET(PyObject *iterator)**
  *iterator*를 배열의 시작으로 재설정합니다.

**void PyArray_ITER_NEXT(PyObject *iterator)**
  배열의 다음 요소를 가리키도록 *iterator*의 index와 dataptr 멤버를 증가시킵니다. 배열이 (C 방식) 연속이 아니면 N차원 coordinates 배열도 증가시킵니다.

**void *PyArray_ITER_DATA(PyObject *iterator)**
  배열의 현재 요소에 대한 포인터입니다.

**void PyArray_ITER_GOTO(PyObject *iterator, [npy_intp](dtype.md#c.npy_intp "npy_intp") *destination)**
  *iterator*의 index, dataptr, coordinates 멤버를 N차원 c 배열 *destination*이 나타내는 배열 내 위치로 설정합니다. *destination*의 크기는 적어도 *iterator* ->nd_m1+1이어야 합니다.

**void PyArray_ITER_GOTO1D(PyObject *iterator, [npy_intp](dtype.md#c.npy_intp "npy_intp") index)**
  *iterator*의 index와 dataptr을 정수 *index*가 나타내는 배열 내 위치로 설정합니다. 이 정수는 C 방식으로 평탄화된 배열의 요소를 가리킵니다.

**int PyArray_ITER_NOTDONE(PyObject *iterator)**
  이터레이터가 모든 요소를 순회하지 않은 동안에는 TRUE로, 그렇지 않으면 FALSE로 평가됩니다.

## 브로드캐스팅(다중 이터레이터)

**PyObject *PyArray_MultiIterNew(int num, ...)**
  브로드캐스팅을 위한 단순화된 인터페이스입니다. 이 함수는 브로드캐스팅할 배열의 개수와 그 뒤에 *num*개의 추가 (`PyObject *`) 인수를 받습니다. 이 인수들은 배열로 변환되고 이터레이터가 생성됩니다. 그런 다음 결과로 만들어진 다중 이터레이터 객체에 대해 [`PyArray_Broadcast`](#c.PyArray_Broadcast "PyArray_Broadcast")를 호출합니다. 이후 브로드캐스팅된 결과 다중 이터레이터 객체가 반환됩니다. 그러면 단일 루프와 [`PyArray_MultiIter_NEXT`](#c.PyArray_MultiIter_NEXT "PyArray_MultiIter_NEXT") (..)를 사용하여 브로드캐스팅된 연산을 수행할 수 있습니다.

**void PyArray_MultiIter_RESET(PyObject *multi)**
  다중 이터레이터 객체 *multi*의 모든 이터레이터를 시작으로 재설정합니다.

**void PyArray_MultiIter_NEXT(PyObject *multi)**
  다중 이터레이터 객체 *multi*의 각 이터레이터를 다음 (브로드캐스팅된) 요소로 전진시킵니다.

**void *PyArray_MultiIter_DATA(PyObject *multi, int i)**
  다중 이터레이터 객체에서 *i* \(^{\textrm{th}}\) 이터레이터의 데이터 포인터를 반환합니다.

**void PyArray_MultiIter_NEXTi(PyObject *multi, int i)**
  *i* \(^{\textrm{th}}\) 이터레이터의 포인터만 전진시킵니다.

**void PyArray_MultiIter_GOTO(PyObject *multi, [npy_intp](dtype.md#c.npy_intp "npy_intp") *destination)**
  다중 이터레이터 객체 *multi*의 각 이터레이터를 주어진 \(N\)차원 *destination*으로 전진시킵니다. 여기서 \(N\)은 브로드캐스팅된 배열의 차원 수입니다.

**void PyArray_MultiIter_GOTO1D(PyObject *multi, [npy_intp](dtype.md#c.npy_intp "npy_intp") index)**
  다중 이터레이터 객체 *multi*의 각 이터레이터를 평탄화된 브로드캐스팅 배열에서 *index*에 해당하는 위치로 전진시킵니다.

**int PyArray_MultiIter_NOTDONE(PyObject *multi)**
  다중 이터레이터가 (브로드캐스팅된 결과의) 모든 요소를 순회하지 않은 동안에는 TRUE로, 그렇지 않으면 FALSE로 평가됩니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_MultiIter_SIZE([PyArrayMultiIterObject](types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject") *multi)**
  버전 1.26.0에 추가.

  다중 이터레이터 객체의 브로드캐스팅된 전체 크기를 반환합니다.

**int PyArray_MultiIter_NDIM([PyArrayMultiIterObject](types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject") *multi)**
  버전 1.26.0에 추가.

  다중 이터레이터 객체의 브로드캐스팅된 결과의 차원 수를 반환합니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_MultiIter_INDEX([PyArrayMultiIterObject](types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject") *multi)**
  버전 1.26.0에 추가.

  다중 이터레이터 객체의 브로드캐스팅된 결과에 대한 현재 (1차원) 인덱스를 반환합니다.

**int PyArray_MultiIter_NUMITER([PyArrayMultiIterObject](types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject") *multi)**
  버전 1.26.0에 추가.

  다중 이터레이터 객체가 나타내는 이터레이터의 개수를 반환합니다.

**void PyArray_MultiIter_ITERS([PyArrayMultiIterObject](types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject") *multi)**
  버전 1.26.0에 추가.

  함께 브로드캐스팅할 배열들의 이터레이터를 담은 이터레이터 객체 배열을 반환합니다. 반환될 때 이터레이터는 브로드캐스팅에 맞게 조정됩니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") *PyArray_MultiIter_DIMS([PyArrayMultiIterObject](types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject") *multi)**
  버전 1.26.0에 추가.

  다중 이터레이터 객체의 브로드캐스팅된 결과의 차원/형상에 대한 포인터를 반환합니다.

**int PyArray_Broadcast([PyArrayMultiIterObject](types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject") *mit)**
  이 함수는 브로드캐스팅 규칙을 캡슐화합니다. *mit* 컨테이너에는 브로드캐스팅해야 하는 모든 배열의 이터레이터가 이미 들어 있어야 합니다. 반환될 때 이 이터레이터들은 각각을 동시에 순회하면 브로드캐스팅이 이루어지도록 조정됩니다. 오류가 발생하면 음수가 반환됩니다.

**int PyArray_RemoveSmallest([PyArrayMultiIterObject](types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject") *mit)**
  이 함수는 이전에 “브로드캐스팅된” 다중 이터레이터 객체를 받아, 브로드캐스팅된 결과에서 “스트라이드의 합”이 가장 작은 차원을 찾고, 그 차원을 순회하지 않도록 (사실상 그 차원의 길이를 1로 만들어) 모든 이터레이터를 조정합니다. *mit* ->nd가 0이 아니면 해당 차원을 반환하고, 0이면 -1을 반환합니다. 이 함수는 입력을 올바르게 브로드캐스팅한 다음 루틴의 스트라이드 1차원 버전을 내부 루프로 호출하는, ufunc와 비슷한 루틴을 만드는 데 유용합니다. 이 1차원 버전은 보통 속도에 최적화되어 있으며, 이런 이유로 큰 스트라이드 건너뛰기가 필요하지 않은 축에 대해 루프를 수행해야 합니다.

## 이웃 이터레이터

이웃 이터레이터(neighborhood iterator)는 이터레이터 객체의 서브클래스이며, 한 점의 이웃을 순회하는 데 사용할 수 있습니다. 예를 들어 3차원 이미지의 모든 복셀을 순회하면서, 그 각각의 복셀에 대해 초입방체를 순회하고 싶을 수 있습니다. 이웃 이터레이터는 경계를 자동으로 처리하므로, 약간의 오버헤드를 대가로 경계를 수동으로 처리하는 것보다 이런 종류의 코드를 훨씬 쉽게 작성할 수 있게 해 줍니다.

**PyObject *PyArray_NeighborhoodIterNew([PyArrayIterObject](types-and-structures.md#c.PyArrayIterObject "PyArrayIterObject") *iter, [npy_intp](dtype.md#c.npy_intp "npy_intp") bounds, int mode, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *fill_value)**
  이 함수는 기존 이터레이터에서 새 이웃 이터레이터를 생성합니다. 이웃은 현재 *iter*가 가리키는 위치를 기준으로 계산되며, bounds는 이웃 이터레이터의 형상을, mode 인수는 경계 처리 모드를 정의합니다.

  *bounds* 인수는 (2 * iter->ao->nd) 크기의 배열이어야 하며, 범위 bound[2*i]->bounds[2*i+1]이 차원 i에서 순회할 범위를 정의합니다(두 경계 모두 순회하는 좌표에 포함됩니다). 경계는 각 차원에 대해 순서대로 되어 있어야 합니다(bounds[2*i] <= bounds[2*i+1]).

  mode는 다음 중 하나여야 합니다.

  **NPY_NEIGHBORHOOD_ITER_ZERO_PADDING**
    0 패딩입니다. 경계 밖의 값은 0이 됩니다.

  **NPY_NEIGHBORHOOD_ITER_ONE_PADDING**
    1 패딩입니다. 경계 밖의 값은 1이 됩니다.

  **NPY_NEIGHBORHOOD_ITER_CONSTANT_PADDING**
    상수 패딩입니다. 경계 밖의 값은 fill_value의 첫 번째 항목과 같습니다.

  **NPY_NEIGHBORHOOD_ITER_MIRROR_PADDING**
    거울 패딩입니다. 경계 밖의 값은 배열 항목이 거울에 비친 것처럼 됩니다. 예를 들어 배열 [1, 2, 3, 4]에서 x[-2]는 2, x[-2]는 1, x[4]는 4, x[5]는 1 등이 됩니다.

  **NPY_NEIGHBORHOOD_ITER_CIRCULAR_PADDING**
    순환 패딩입니다. 경계 밖의 값은 배열이 반복되는 것처럼 됩니다. 예를 들어 배열 [1, 2, 3, 4]에서 x[-2]는 3, x[-2]는 4, x[4]는 1, x[5]는 2 등이 됩니다.

  모드가 상수 채우기([`NPY_NEIGHBORHOOD_ITER_CONSTANT_PADDING`](#c.PyArray_NeighborhoodIterNew.NPY_NEIGHBORHOOD_ITER_CONSTANT_PADDING "NPY_NEIGHBORHOOD_ITER_CONSTANT_PADDING"))이면 fill_value는 채울 값을 담은 배열 객체를 가리켜야 합니다(배열에 항목이 둘 이상이면 첫 번째 항목이 채울 값이 됩니다). 다른 경우에는 fill_value가 NULL일 수 있습니다.

  - 이터레이터는 iter에 대한 참조를 보유합니다.
  - 실패하면 NULL을 반환합니다(이 경우 iter의 참조 카운트는 바뀌지 않습니다).
  - iter 자체가 이웃 이터레이터일 수 있습니다. 이는 예를 들어 자동 경계 처리에 유용할 수 있습니다.
  - 이 함수가 반환하는 객체는 일반 이터레이터로 사용해도 안전해야 합니다.
  - iter의 위치가 바뀌면 이후의 모든 PyArrayNeighborhoodIter_Next 호출은 정의되지 않은 동작이며, PyArrayNeighborhoodIter_Reset을 호출해야 합니다.
  - iter의 위치가 데이터의 시작이 아니고 iter의 기반 데이터가 연속이면, 이터레이터는 iter가 가리키는 위치 대신 데이터의 시작을 가리킵니다. 이 상황을 피하려면 이터레이터를 생성한 뒤에만 iter를 필요한 위치로 옮기고 PyArrayNeighborhoodIter_Reset을 호출해야 합니다.

  ```c
  PyArrayIterObject *iter;
  PyArrayNeighborhoodIterObject *neigh_iter;
  iter = PyArray_IterNew(x);

  /*For a 3x3 kernel */
  bounds = {-1, 1, -1, 1};
  neigh_iter = (PyArrayNeighborhoodIterObject*)PyArray_NeighborhoodIterNew(
       iter, bounds, NPY_NEIGHBORHOOD_ITER_ZERO_PADDING, NULL);

  for(i = 0; i < iter->size; ++i) {
       for (j = 0; j < neigh_iter->size; ++j) {
               /* Walk around the item currently pointed by iter->dataptr */
               PyArrayNeighborhoodIter_Next(neigh_iter);
       }

       /* Move to the next point of iter */
       PyArrayIter_Next(iter);
       PyArrayNeighborhoodIter_Reset(neigh_iter);
  }
  ```

**int PyArrayNeighborhoodIter_Reset([PyArrayNeighborhoodIterObject](types-and-structures.md#c.PyArrayNeighborhoodIterObject "PyArrayNeighborhoodIterObject") *iter)**
  이터레이터 위치를 이웃의 첫 번째 점으로 재설정합니다. PyArray_NeighborhoodIterObject에 지정한 iter 인수가 바뀔 때마다 호출해야 합니다(예제 참고).

**int PyArrayNeighborhoodIter_Next([PyArrayNeighborhoodIterObject](types-and-structures.md#c.PyArrayNeighborhoodIterObject "PyArrayNeighborhoodIterObject") *iter)**
  이 호출 후 iter->dataptr은 이웃의 다음 점을 가리킵니다. 이웃의 모든 점을 방문한 뒤 이 함수를 호출하는 것은 정의되지 않은 동작입니다.

## 배열 스칼라

**PyObject *PyArray_Return([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  이 함수는 *arr*에 대한 참조를 가로챕니다.

  이 함수는 *arr*이 0차원 배열인지 검사하고, 그렇다면 적절한 배열 스칼라를 반환합니다. 0차원 배열이 Python으로 반환될 수 있을 때마다 사용해야 합니다.

**PyObject *PyArray_Scalar(void *data, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype, PyObject *base)**
  *data*가 가리키는 메모리에서 **복사하여** 주어진 *dtype*의 배열 스칼라 객체를 반환합니다. *base*는 데이터를 소유한 배열 객체여야 합니다. *dtype*이 `void` 스칼라이거나, `NPY_USE_GETITEM` 플래그가 설정되어 있고 `getitem` 메서드가 `arr` 인수를 `NULL`인지 검사하지 않고 사용한다는 것이 알려져 있으면 *base*가 필수입니다. 그렇지 않으면 *base*는 `NULL`일 수 있습니다.

  배열 스칼라는 항상 올바른 머신 바이트 순서이므로, 데이터가 (`dtype->byteorder`가 나타내는 대로) 네이티브 바이트 순서가 아니면 이 함수가 데이터를 바이트 스왑합니다.

**PyObject *PyArray_ToScalar(void *data, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *arr)**
  배열 객체 *arr*이 나타내는 타입과 itemsize의 배열 스칼라 객체를 *data*가 가리키는 메모리에서 복사하여 반환하며, *arr*의 데이터가 머신 바이트 순서가 아니면 바이트 스왑합니다.

**PyObject *PyArray_FromScalar(PyObject *scalar, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *outcode)**
  배열 스칼라 객체여야 하는 *scalar*에서, *outcode*로 타입이 결정되는 0차원 배열을 반환합니다. *outcode*가 NULL이면 타입은 *scalar*에서 결정됩니다.

**void PyArray_ScalarAsCtype(PyObject *scalar, void *ctypeptr)**
  배열 스칼라의 실제 값에 대한 포인터를 *ctypeptr*에 반환합니다. 오류 검사가 없으므로 *scalar*는 배열 스칼라 객체여야 하고, ctypeptr에는 올바른 타입을 담을 충분한 공간이 있어야 합니다. 유연한 크기의 타입에서는 데이터에 대한 포인터가 *ctypeptr*의 메모리로 복사되고, 그 밖의 모든 타입에서는 실제 데이터가 *ctypeptr*이 가리키는 주소로 복사됩니다.

**int PyArray_CastScalarToCtype(PyObject *scalar, void *ctypeptr, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *outcode)**
  배열 스칼라 *scalar*의 데이터를 (*outcode*가 나타내는 데이터 타입으로 캐스팅하여) *ctypeptr*이 가리키는 메모리(들어오는 메모리를 처리할 만큼 충분히 커야 함)에 반환합니다.

  실패하면 -1을, 성공하면 0을 반환합니다.

**PyObject *PyArray_TypeObjectFromType(int type)**
  타입 번호 *type*에서 스칼라 타입 객체를 반환합니다. 참조 카운팅과 오류 검사를 제외하면 [`PyArray_DescrFromType`](#c.PyArray_DescrFromType "PyArray_DescrFromType") (*type*)->typeobj와 같습니다. 성공하면 타입 객체에 대한 새 참조를, 실패하면 `NULL`을 반환합니다.

**[NPY_SCALARKIND](#c.NPY_SCALARKIND "NPY_SCALARKIND") PyArray_ScalarKind(int typenum, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") arr)**
  스칼라 값에 대한 특수한 승격을 조회하는 레거시 방법입니다. NumPy 자체에서는 더 이상 사용되지 않으며 결국 사용 중단될 것으로 예상됩니다.

  새 DType은 Python 스칼라에 특화된 승격 규칙을 정의할 수 있습니다.

**int PyArray_CanCoerceScalar(char thistype, char neededtype, [NPY_SCALARKIND](#c.NPY_SCALARKIND "NPY_SCALARKIND") scalar)**
  스칼라 값에 대한 특수한 승격을 조회하는 레거시 방법입니다. NumPy 자체에서는 더 이상 사용되지 않으며 결국 사용 중단될 것으로 예상됩니다.

  비슷한 목적에는 `PyArray_ResultType`을 사용하세요.

## 데이터 타입 디스크립터

경고

데이터 타입 객체는 참조 카운팅해야 하므로, 여러 C-API 호출이 데이터 타입 참조에 어떤 작용을 하는지 알고 있어야 합니다. 표준 규칙은 데이터 타입 객체가 반환되면 그것은 새 참조라는 것입니다. [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr")* 객체를 받아 배열을 반환하는 함수는 달리 명시하지 않는 한 입력으로 받은 데이터 타입에 대한 참조를 가로챕니다. 따라서 그러한 함수의 입력으로 사용하는 모든 데이터 타입 객체에 대한 참조를 소유하고 있어야 합니다.

**int PyArray_DescrCheck(PyObject *obj)**
  *obj*가 데이터 타입 객체([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr")*)이면 참으로 평가됩니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_DescrNew([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *obj)**
  *obj*에서 복사한 새 데이터 타입 객체를 반환합니다(fields 참조는 단순히 갱신되므로, fields 딕셔너리가 있으면 새 객체도 같은 딕셔너리를 가리킵니다).

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_DescrNewFromType(int typenum)**
  *typenum*이 나타내는 내장(또는 사용자가 등록한) 데이터 타입에서 새 데이터 타입 객체를 생성합니다. 어떤 내장 타입의 필드도 변경해서는 안 됩니다. 이 함수는 적절히 채울 수 있도록 [`PyArray_Descr`](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") 구조체의 새 사본을 생성합니다. 이 함수는 배열 생성에서 의미를 가지려면 새 elsize 멤버가 있어야 하는 유연한 데이터 타입에 특히 필요합니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_DescrNewByteorder([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *obj, char newendian)**
  *newendian*에 따라 바이트 순서를 설정한 새 데이터 타입 객체를 생성합니다. (데이터 타입 객체의 subdescr 및 fields 멤버에 있는) 참조되는 모든 데이터 타입 객체도 (재귀적으로) 변경됩니다.

  *newendian*의 값은 다음 매크로 중 하나입니다.

**NPY_IGNORE**

**NPY_SWAP**

**NPY_NATIVE**

**NPY_LITTLE**

**NPY_BIG**
  바이트 순서 [`NPY_IGNORE`](#c.NPY_IGNORE "NPY_IGNORE")를 만나면 그대로 둡니다. newendian이 [`NPY_SWAP`](#c.NPY_SWAP "NPY_SWAP")이면 모든 바이트 순서가 스왑됩니다. 그 밖의 유효한 newendian 값은 [`NPY_NATIVE`](#c.NPY_NATIVE "NPY_NATIVE"), [`NPY_LITTLE`](#c.NPY_LITTLE "NPY_LITTLE"), [`NPY_BIG`](#c.NPY_BIG "NPY_BIG")이며, 이들은 모두 반환되는 데이터 타입 디스크립터(및 그것이 참조하는 모든 데이터 타입 디스크립터)가 해당 바이트 순서를 갖게 합니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_DescrFromObject(PyObject *op, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *mintype)**
  객체 *op*(“중첩” 시퀀스 객체여야 함)와 최소 데이터 타입 디스크립터 mintype(`NULL`일 수 있음)에서 적절한 데이터 타입 객체를 결정합니다. 동작은 array(*op*).dtype과 비슷합니다. 이 함수를 [`PyArray_DescrConverter`](#c.PyArray_DescrConverter "PyArray_DescrConverter")와 혼동하지 마세요. 이 함수는 본질적으로 (중첩) 시퀀스의 모든 객체를 살펴보고 발견한 요소로부터 데이터 타입을 결정합니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_DescrFromScalar(PyObject *scalar)**
  배열 스칼라 객체에서 데이터 타입 객체를 반환합니다. *scalar*가 배열 스칼라인지 확인하는 검사는 하지 않습니다. 적합한 데이터 타입을 결정할 수 없으면 기본적으로 [`NPY_OBJECT`](dtype.md#c.NPY_TYPES.NPY_OBJECT "NPY_OBJECT") 데이터 타입이 반환됩니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_DescrFromType(int typenum)**
  *typenum*에 해당하는 데이터 타입 객체를 반환합니다. *typenum*은 열거된 타입 중 하나, 열거된 타입 중 하나의 문자 코드 또는 사용자 정의 타입일 수 있습니다. 유연한 크기의 배열을 사용하려면 `flexible typenum`을 사용하고 결과의 `elsize` 매개변수를 원하는 크기로 설정해야 합니다. typenum은 [`NPY_TYPES`](dtype.md#c.NPY_TYPES "NPY_TYPES") 중 하나입니다.

**int PyArray_DescrConverter(PyObject *obj, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") dtype)**
  호환되는 모든 Python 객체 *obj*를 *dtype*의 데이터 타입 객체로 변환합니다. 많은 수의 Python 객체를 데이터 타입 객체로 변환할 수 있습니다. 전체 설명은 [데이터 타입 객체(dtype)](../arrays.dtypes.md#arrays-dtypes)를 참고하세요. 이 버전의 변환기는 None 객체를 [`NPY_DEFAULT_TYPE`](dtype.md#c.NPY_TYPES.NPY_DEFAULT_TYPE "NPY_DEFAULT_TYPE") 데이터 타입 객체로 변환합니다. 이 함수는 `PyArg_ParseTuple` 처리에서 “O&” 문자 코드와 함께 사용할 수 있습니다.

**int PyArray_DescrConverter2(PyObject *obj, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") dtype)**
  호환되는 모든 Python 객체 *obj*를 *dtype*의 데이터 타입 객체로 변환합니다. 이 버전의 변환기는 None 객체를 변환할 때 반환되는 데이터 타입이 `NULL`이 되도록 합니다. 이 함수도 PyArg_ParseTuple 처리에서 “O&” 문자와 함께 사용할 수 있습니다.

**int PyArray_DescrAlignConverter(PyObject *obj, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") dtype)**
  [`PyArray_DescrConverter`](#c.PyArray_DescrConverter "PyArray_DescrConverter")와 비슷하지만, 컴파일러가 하듯이 C 구조체와 유사한 객체를 워드 경계에 정렬합니다.

**int PyArray_DescrAlignConverter2(PyObject *obj, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") dtype)**
  [`PyArray_DescrConverter2`](#c.PyArray_DescrConverter2 "PyArray_DescrConverter2")와 비슷하지만, 컴파일러가 하듯이 C 구조체와 유사한 객체를 워드 경계에 정렬합니다.

## 데이터 타입 승격과 검사

**[PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *PyArray_CommonDType(const [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *dtype1, const [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *dtype2)**
  이 함수는 공통 DType 연산자를 정의합니다. (DType 중 하나가 `object`인 경우가 아니면) 공통 DType은 `object`가 되지 않는다는 점에 유의하세요. [`numpy.result_type`](https://numpy.org/doc/2.5/reference/generated/numpy.result_type.html#numpy.result_type "(numpyref에서)")과 비슷하지만 인스턴스가 아니라 클래스에서 동작합니다.

**[PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *PyArray_PromoteDTypeSequence([npy_intp](dtype.md#c.npy_intp "npy_intp") length, [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") dtypes_in)**
  순서를 바꾸더라도 안정적인 결과를 보장하는 방식으로 DType 리스트를 서로 승격합니다. 이 함수는 더 똑똑해서, `common_dtype(common_dtype(dt1, dt2), dt3)`이 연산 순서에 의존하거나 실패할 때에도 성공적이고 모호하지 않은 결과를 반환할 수 있는 경우가 많습니다. 그렇더라도 DType은 공통 dtype 구현이 결합적이고 교환적이도록 하는 것을 목표로 해야 합니다! (주로 부호 없는 정수와 부호 있는 정수가 그렇지 않습니다.)

  일관된 결과를 보장하려면 DType은 공통 DType을 “추이적으로” 구현해야 합니다. A가 B를 승격하고 B가 C를 승격한다면, 일반적으로 A도 C를 승격해야 합니다. 여기서 “승격한다”는 승격을 구현한다는 뜻입니다. (추상 DType에는 몇 가지 예외가 있습니다.)

  일반적으로 이 접근 방식은 가장 일반적인 dtype이 다른 모든 dtype보다 엄격히 크거나 호환되는 한 항상 동작합니다. 예를 들어 `float16`을 다른 부동소수점, 정수 또는 부호 없는 정수와 승격하면 다시 부동소수점 수가 됩니다.

**[PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *PyArray_GetDefaultDescr(const [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *DType)**
  DType 클래스가 주어지면 기본 인스턴스(디스크립터)를 반환합니다. 먼저 `singleton`이 있는지 확인하고, 필요한 경우에만 `default_descr` 함수를 호출합니다.

## 사용자 정의 데이터 타입

버전 2.0에 추가.

이 함수들을 사용하면 NumPy 외부에서 사용자 정의 유연한 데이터 타입을 정의할 수 있습니다. 새 DType 시스템의 근거와 설계에 관한 자세한 내용은 NEP 42를 참고하세요. 여러 예제 DType은 [numpy-user-dtypes 저장소](https://github.com/numpy/numpy-user-dtypes)를 참고하세요. `PyArray_DTypeMeta`와 `PyArrayDTypeMeta_Spec`에 관한 문서는 [PyArray_DTypeMeta와 PyArrayDTypeMeta_Spec](types-and-structures.md#dtypemeta)도 참고하세요.

**int PyArrayInitDTypeMeta_FromSpec([PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *Dtype, [PyArrayDTypeMeta_Spec](types-and-structures.md#c.PyArrayDTypeMeta_Spec "PyArrayDTypeMeta_Spec") *spec)**
  새 DType을 초기화합니다. 현재 이는 `PyTypeObject`가 아니라 [`PyArray_DTypeMeta`](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta")로 선언된 정적 Python C 타입이어야 합니다. 또한 *np.dtype*을 상속해야 하고, (`PyType_Ready`를 호출하기 전에) 타입을 [`PyArrayDTypeMeta_Type`](types-and-structures.md#c.PyArrayDTypeMeta_Type "PyArrayDTypeMeta_Type")으로 설정해야 합니다. 이 타입에는 일반 `PyTypeObject`에 비해 추가 필드가 있습니다. 매개변수화된 데이터 타입과 매개변수화되지 않은 데이터 타입의 사용법은 `numpy-user-dtypes` 저장소의 예제를 참고하세요.

  참고

  사용자 정의 DType 등록은 모듈 임포트 중에 이루어지는 것으로 예상합니다. 등록 API는 전역 상태를 변경하며 스레드 안전하지 않습니다.

### 플래그

DType을 초기화하기 위해 `PyArrayDTypeMeta_Spec`에 설정할 수 있는 플래그입니다.

**NPY_DT_ABSTRACT**
  DType이 DType 계층에서 추상 “기본” DType이며 직접 인스턴스화해서는 안 됨을 나타냅니다.

**NPY_DT_PARAMETRIC**
  DType이 매개변수화되어 있으며 고유한 싱글턴 인스턴스가 없음을 나타냅니다.

**NPY_DT_NUMERIC**
  DType이 숫자 값을 나타냄을 표시합니다.

### 슬롯 ID와 API 함수 typedef

이 ID들은 DType API의 슬롯에 해당하며, `PyArrayDTypeMeta_Spec` 구조체의 `slots` 배열 멤버에 있는 항목에서 각 슬롯의 구현을 식별하는 데 사용됩니다.

**NPY_DT_legacy_descriptor_proto**
  레거시 dtype을 새 DType API로 전환하기 위한 호환성 슬롯입니다. 현재 `PyArray_RegisterDataType`을 사용하는 기존 레거시 dtype은 이를 사용하여 새 DType API로 전환해야 합니다. 이 슬롯의 값은 `PyArray_DescrProto` 구조체입니다.

  이 슬롯을 사용하면 *기존* 레거시 DType이 하위 호환성을 깨뜨리지 않고(또는 아주 작은 변경만으로) 새 DType API를 사용할 수 있습니다. 즉, NumPy는 여전히 이를 “레거시” DType으로 간주하고 해당하는 경우 이전 코드 경로를 사용하지만, 새 기능이 제공되면 이를 사용합니다.

  이 슬롯을 사용하는 경우 반드시 첫 번째 슬롯이어야 합니다. `ArrFuncs` 필드는 복사되지만, 아래의 슬롯을 통해 설정할 수도 있습니다. (이로써 예를 들어 정렬을 백포트할 수 있습니다. 다만 NumPy 2.4 이상은 정렬을 구현하는 새로운 방법을 지원합니다.)

  버전 2.5에 추가: 이 기능은 NumPy 2.5에서 추가되었지만 NumPy 2.0 이상과 호환되도록 백포트되었습니다. 더 이전의 NumPy 버전으로 컴파일하려면 `npy_2_compat.h`에서 이 백포트를 벤더링할 수 있습니다.

  참고

  이 슬롯은 현재 `PyArray_RegisterDataType`을 사용하는 DType을 위해 존재하며, 그렇지 않으면 회귀 때문에 전환이 막힐 상황에서도 전환할 수 있게 해 줍니다. 앞으로 `PyArray_RegisterDataType`, `PyArray_RegisterCastFunc`, `PyArray_RegisterCanCast` 및 추가 슬롯을 사용 중단하기 위한 경로입니다.

**NPY_DT_discover_descr_from_pyobject**

**typedef [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *(PyArrayDTypeMeta_DiscoverDescrFromPyobject)([PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *cls, PyObject *obj)**
  DType 추론 중에 주어진 PyObject에 맞는 올바른 DType을 찾는 데 사용됩니다. 전달된 python 객체의 데이터를 저장하기에 적절한 디스크립터 인스턴스를 반환해야 합니다. *obj*는 검사할 python 객체이고 *cls*는 디스크립터를 생성할 DType 클래스입니다.

**NPY_DT_default_descr**

**typedef [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *(PyArrayDTypeMeta_DefaultDescriptor)([PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *cls)**
  DType의 기본 디스크립터 인스턴스를 반환합니다. 매개변수화된 데이터 타입에는 반드시 정의해야 합니다. 매개변수화되지 않은 데이터 타입은 기본적으로 싱글턴을 반환합니다.

**NPY_DT_common_dtype**

**typedef [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *(PyArrayDTypeMeta_CommonDType)([PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *dtype1, [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *dtype2)**
  두 입력 DType이 주어지면, 두 타입의 값을 모두 저장할 수 있는 적절한 “공통” DType을 결정합니다. 그러한 타입이 없으면 `Py_NotImplemented`를 반환합니다.

**NPY_DT_common_instance**

**typedef [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *(PyArrayDTypeMeta_CommonInstance)([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype1, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype2)**
  두 입력 디스크립터가 주어지면, 두 인스턴스의 값을 모두 저장할 수 있는 적절한 “공통” 디스크립터를 결정합니다. 오류가 발생하면 `NULL`을 반환합니다.

**NPY_DT_ensure_canonical**

**typedef [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *(PyArrayDTypeMeta_EnsureCanonical)([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype)**
  디스크립터 인스턴스의 “정규” 표현을 반환합니다. 정규 디스크립터라는 개념은 정규 디스크립터가 항상 네이티브 바이트 순서를 갖는다는 점에서 바이트 순서의 개념을 일반화한 것입니다. 디스크립터가 이미 정규 디스크립터이면 이 함수는 입력 디스크립터에 대한 새 참조를 반환합니다.

**NPY_DT_setitem**

**typedef int (PyArrayDTypeMeta_SetItem)([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr")*, PyObject*, char*)**
  PyObject가 주어졌을 때 배열 요소에 대한 스칼라 setitem을 구현합니다.

**NPY_DT_getitem**

**typedef PyObject *(PyArrayDTypeMeta_GetItem)([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr")*, char*)**
  배열 요소에 대한 스칼라 getitem을 구현합니다. python 스칼라를 반환해야 합니다.

**NPY_DT_get_clear_loop**
  정의하면 배열의 데이터를 비우는 순회 루프를 설정합니다. 이는 배열이 가비지 컬렉션되기 전에 배열 항목을 정리해야 하는 참조 배열에 가장 유용합니다. `PyArrayMethod_GetTraverseLoop`를 구현합니다.

**NPY_DT_get_fill_zero_loop**
  정의하면 배열을 “0” 값으로 채우는 순회 루프를 설정합니다. 이 값은 DType에 따라 특정한 의미를 가질 수 있습니다. 어떤 이유로 0으로 채워진 배열로는 충분하지 않아 0을 나타내는 사용자 정의 센티널 값을 써야 하는 배열에 대해 [`numpy.zeros`](https://numpy.org/doc/2.5/reference/generated/numpy.zeros.html#numpy.zeros "(numpyref에서)") 내부에서 호출됩니다. `PyArrayMethod_GetTraverseLoop`를 구현합니다.

**NPY_DT_finalize_descr**

**typedef [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *(PyArrayDTypeMeta_FinalizeDescriptor)([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype)**
  정의하면 배열이 생성된 뒤 디스크립터 인스턴스를 “마무리”하기 위해 호출되는 함수입니다. 이 함수의 한 가지 용도는 사용자가 어떤 입력 디스크립터를 제공하든 새로 생성된 배열이 새로 생성된 디스크립터 인스턴스를 갖도록 강제하는 것입니다.

**NPY_DT_get_constant**

**typedef int (PyArrayDTypeMeta_GetConstant)([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *descr, int constant_id, void *out)**
  정의하면 DType이 머신 한계, 특수 값(무한대, NaN), 부동소수점 특성 같은 상수 값을 노출할 수 있습니다. *descr*은 디스크립터 인스턴스이고, *constant_id*는 `NPY_CONSTANT_*` 매크로 중 하나이며, *out*은 상수 값을 써야 하는 초기화되지 않은 메모리에 대한 포인터입니다. *out*이 가리키는 메모리는 정렬되어 있지 않을 수 있으며 초기화되어 있지 않습니다. 성공하면 1을, 상수를 사용할 수 없으면 0을, 오류를 설정한 경우에는 -1을 반환합니다.

  모든 `finfo` 상수를 구현하면 DType을 [`numpy.finfo`](https://numpy.org/doc/2.5/reference/generated/numpy.finfo.html#numpy.finfo "(numpyref에서)")와 함께 사용할 수 있습니다. 복소수 dtype은 해당하는 실수 DType이 이를 구현한 경우 `imag`와 `real` 슬롯([`PyUFunc_AddLoopFromSpec`](#c.PyUFunc_AddLoopFromSpec "PyUFunc_AddLoopFromSpec") 참고)을 구현하여 `finfo`를 지원할 수 있습니다.

  **상수 ID**:

  > dtype별 값을 가져오기 위해 다음 상수 ID가 정의되어 있습니다.
  >
  > **기본 상수**(모든 숫자 타입에서 사용 가능):

  **NPY_CONSTANT_zero**
    dtype의 0 값입니다.

  **NPY_CONSTANT_one**
    dtype의 1 값입니다.

  **NPY_CONSTANT_minimum_finite**
    dtype이 표현할 수 있는 최소 유한 값입니다. 부동소수점 타입에서는 가장 작은 음의 유한 값입니다(예: `-FLT_MAX`).

  **NPY_CONSTANT_maximum_finite**
    dtype이 표현할 수 있는 최대 유한 값입니다.

  **부동소수점 특수 값**:

  **NPY_CONSTANT_inf**
    양의 무한대입니다(부동소수점 타입에만 해당).

  **NPY_CONSTANT_ninf**
    음의 무한대입니다(부동소수점 타입에만 해당).

  **NPY_CONSTANT_nan**
    숫자가 아님(Not-a-Number)입니다(부동소수점 타입에만 해당).

  **부동소수점 특성**(dtype의 네이티브 타입 값):

  **NPY_CONSTANT_finfo_radix**
    부동소수점 표현의 기수(밑)입니다. 모든 부동소수점 타입에서 2입니다.

  **NPY_CONSTANT_finfo_eps**
    머신 엡실론, 즉 1.0과 1.0보다 큰 다음 표현 가능한 값의 차이입니다. `FLT_EPSILON`, `DBL_EPSILON` 같은 C 매크로에 해당합니다.

    참고

    IBM double-double 형식(PowerPC)의 long double에서는 약 106비트의 가수 정밀도를 바탕으로 `0x1p-105L` (2^-105)로 정의됩니다.

  **NPY_CONSTANT_finfo_epsneg**
    1.0과 1.0보다 작은 다음 표현 가능한 값의 차이입니다. 이진 부동소수점 타입에서는 보통 `eps / radix`입니다.

  **NPY_CONSTANT_finfo_smallest_normal**
    가장 작은 양의 정규화된 부동소수점 수입니다. `FLT_MIN`, `DBL_MIN` 같은 C 매크로에 해당합니다. 가수의 선행 비트가 1인 가장 작은 값입니다.

  **NPY_CONSTANT_finfo_smallest_subnormal**
    가장 작은 양의 비정규(denormalized) 부동소수점 수입니다. `FLT_TRUE_MIN`, `DBL_TRUE_MIN` 같은 C 매크로에 해당합니다. 가수의 선행 비트가 0인, 표현 가능한 가장 작은 양수 값입니다.

  **부동소수점 특성**(정수 값, 타입 `npy_intp`):

  이 상수들은 부동소수점 표현에 관한 정수 메타데이터를 반환합니다. dtype의 네이티브 타입이 아니라 `npy_intp` 값을 반환함을 나타내기 위해 `1 << 16` 비트로 표시되어 있습니다.

  **NPY_CONSTANT_finfo_nmant**
    (암시적 선행 비트를 제외한) 가수 비트의 수입니다. 예를 들어 IEEE 754 binary64(double)에는 명시적 가수 비트가 52개 있으므로 52를 반환합니다. C 표준 매크로의 `MANT_DIG - 1`에 해당합니다.

  **NPY_CONSTANT_finfo_min_exp**
    최소 지수 값입니다. 기수를 이 정수보다 1 작은 값으로 거듭제곱한 결과가 정규화된 부동소수점 수가 되는 최소 음의 정수입니다. C 표준 매크로의 `MIN_EXP - 1`에 해당합니다(예: `FLT_MIN_EXP - 1`).

  **NPY_CONSTANT_finfo_max_exp**
    최대 지수 값입니다. 기수를 이 정수보다 1 작은 값으로 거듭제곱한 결과가 표현 가능한 유한 부동소수점 수가 되는 최대 양의 정수입니다. C 표준 매크로의 `MAX_EXP`에 해당합니다(예: `FLT_MAX_EXP`).

  **NPY_CONSTANT_finfo_decimal_digits**
    십진 정밀도 자릿수입니다. C 표준 매크로의 `DIG`에 해당합니다(예: `FLT_DIG`, `DBL_DIG`).

#### PyArray_ArrFuncs 슬롯

위의 슬롯 외에도, 디스크립터 인스턴스에 연결된 [PyArray_ArrFuncs](types-and-structures.md#arrfuncs-type) 구조체를 채울 수 있도록 다음 슬롯이 노출됩니다. 앞으로 이들은 적절한 DType API 슬롯으로 대체되겠지만, 현재는 레거시 `PyArray_ArrFuncs` 슬롯을 노출해 두었다는 점에 유의하세요.

**NPY_DT_PyArray_ArrFuncs_getitem**
  dtype별 getitem을 설정할 수 있게 합니다. `NPY_DT_getitem` ID로 정의한 함수를 호출하는 기본 버전이 적합하지 않은 경우가 아니면 정의할 필요가 없다는 점에 유의하세요. 이 버전은 때때로 NULL 입력 배열을 처리해야 하는 대가로 `NPY_DT_getitem`을 사용하는 것보다 약간 더 빠릅니다.

**NPY_DT_PyArray_ArrFuncs_setitem**
  dtype별 setitem을 설정할 수 있게 합니다. `NPY_DT_setitem` ID로 정의한 함수를 호출하는 기본 버전이 어떤 이유로 적합하지 않은 경우가 아니면 정의할 필요가 없다는 점에 유의하세요.

**NPY_DT_PyArray_ArrFuncs_compare**
  [`numpy.sort`](https://numpy.org/doc/2.5/reference/generated/numpy.sort.html#numpy.sort "(numpyref에서)")를 위한 비교를 계산하며, `PyArray_CompareFunc`를 구현합니다.

**NPY_DT_PyArray_ArrFuncs_argmax**
  [`numpy.argmax`](https://numpy.org/doc/2.5/reference/generated/numpy.argmax.html#numpy.argmax "(numpyref에서)")를 위한 argmax를 계산하며, `PyArray_ArgFunc`를 구현합니다.

**NPY_DT_PyArray_ArrFuncs_argmin**
  [`numpy.argmin`](https://numpy.org/doc/2.5/reference/generated/numpy.argmin.html#numpy.argmin "(numpyref에서)")을 위한 argmin을 계산하며, `PyArray_ArgFunc`를 구현합니다.

**NPY_DT_PyArray_ArrFuncs_dotfunc**
  [`numpy.dot`](https://numpy.org/doc/2.5/reference/generated/numpy.dot.html#numpy.dot "(numpyref에서)")을 위한 점곱을 계산하며, `PyArray_DotFunc`를 구현합니다.

**NPY_DT_PyArray_ArrFuncs_scanfunc**
  [`numpy.fromfile`](https://numpy.org/doc/2.5/reference/generated/numpy.fromfile.html#numpy.fromfile "(numpyref에서)")을 위한 형식화된 입력 함수로, `PyArray_ScanFunc`를 구현합니다.

**NPY_DT_PyArray_ArrFuncs_fromstr**
  [`numpy.fromstring`](https://numpy.org/doc/2.5/reference/generated/numpy.fromstring.html#numpy.fromstring "(numpyref에서)")을 위한 문자열 파싱 함수로, `PyArray_FromStrFunc`를 구현합니다.

**NPY_DT_PyArray_ArrFuncs_nonzero**
  [`numpy.nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.nonzero.html#numpy.nonzero "(numpyref에서)")를 위한 nonzero 함수를 계산하며, `PyArray_NonzeroFunc`를 구현합니다.

**NPY_DT_PyArray_ArrFuncs_fill**
  [`numpy.ndarray.fill`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.fill.html#numpy.ndarray.fill "(numpyref에서)")을 위한 배열 채우기 함수로, `PyArray_FillFunc`를 구현합니다.

**NPY_DT_PyArray_ArrFuncs_fillwithscalar**
  [`numpy.ndarray.fill`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.fill.html#numpy.ndarray.fill "(numpyref에서)")을 위해 배열을 스칼라 값으로 채우는 함수로, `PyArray_FillWithScalarFunc`를 구현합니다.

**NPY_DT_PyArray_ArrFuncs_sort**
  길이가 `NPY_NSORTS`인 PyArray_SortFunc 배열입니다. 설정하면 numpy가 구현하는 각 정렬 알고리즘에 대해 사용자 정의 정렬 구현을 정의할 수 있습니다.

**NPY_DT_PyArray_ArrFuncs_argsort**
  길이가 `NPY_NSORTS`인 PyArray_ArgSortFunc 배열입니다. 설정하면 numpy가 구현하는 각 정렬 알고리즘에 대해 사용자 정의 인덱스 정렬(argsort) 구현을 정의할 수 있습니다.

### 매크로와 정적 인라인 함수

이 매크로와 정적 인라인 함수는 `PyArray_DTypeMeta` 인스턴스를 다룰 때 더 이해하기 쉽고 관용적인 코드를 작성할 수 있도록 제공됩니다.

**NPY_DTYPE(descr)**
  주어진 디스크립터 인스턴스의 DType에 대한 `PyArray_DTypeMeta *` 포인터를 반환합니다.

**static inline [PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *NPY_DT_NewRef([PyArray_DTypeMeta](types-and-structures.md#c.PyArray_DTypeMeta "PyArray_DTypeMeta") *o)**
  DType에 대한 새 참조의 `PyArray_DTypeMeta *` 포인터를 반환합니다.

## 변환 유틸리티

### `PyArg_ParseTuple`과 함께 사용

이 함수들은 모두 `PyArg_ParseTuple` (…)에서 “O&” 형식 지정자와 함께 사용하여 임의의 Python 객체를 필요한 C 객체로 자동 변환할 수 있습니다. 이 함수들은 모두 성공하면 [`NPY_SUCCEED`](#c.NPY_SUCCEED "NPY_SUCCEED")를, 그렇지 않으면 [`NPY_FAIL`](#c.NPY_FAIL "NPY_FAIL")을 반환합니다. 이 모든 함수의 첫 번째 인수는 Python 객체입니다. 두 번째 인수는 Python 객체를 변환할 C 타입의 **주소**입니다.

경고

이 변환 함수들을 사용할 때 메모리를 관리하기 위해 어떤 조치를 취해야 하는지 반드시 이해하고 있어야 합니다. 이 함수들은 사용 방식에 따라 메모리 해제나 특정 객체의 참조 카운트 변경, 또는 둘 다가 필요할 수 있습니다.

**int PyArray_Converter(PyObject *obj, PyObject address)**
  임의의 Python 객체를 [`PyArrayObject`](types-and-structures.md#c.PyArrayObject "PyArrayObject")로 변환합니다. [`PyArray_Check`](#c.PyArray_Check "PyArray_Check") (*obj*)가 TRUE이면 참조 카운트를 증가시키고 참조를 *address*에 넣습니다. *obj*가 배열이 아니면 [`PyArray_FromAny`](#c.PyArray_FromAny "PyArray_FromAny")를 사용하여 배열로 변환합니다. 무엇이 반환되든, 사용이 끝나면 이 루틴이 *address*에 반환한 객체를 DECREF해야 합니다.

**int PyArray_OutputConverter(PyObject *obj, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") address)**
  함수에 전달되는 출력 배열을 위한 기본 변환기입니다. *obj*가 `Py_None`이거나 `NULL`이면 **address*는 `NULL`이 되지만 호출은 성공합니다. [`PyArray_Check`](#c.PyArray_Check "PyArray_Check") ( *obj*)가 TRUE이면 참조 카운트를 증가시키지 않고 **address*에 반환합니다.

**int PyArray_IntpConverter(PyObject *obj, [PyArray_Dims](types-and-structures.md#c.PyArray_Dims "PyArray_Dims") *seq)**
  [`NPY_MAXDIMS`](#c.NPY_MAXDIMS "NPY_MAXDIMS")보다 작은 임의의 Python 시퀀스 *obj*를 [`npy_intp`](dtype.md#c.npy_intp "npy_intp")의 C 배열로 변환합니다. Python 객체는 단일 숫자일 수도 있습니다. *seq* 변수는 ptr과 len 멤버가 있는 구조체에 대한 포인터입니다. 성공적으로 반환되면 *seq* ->ptr에는 메모리에 대한 포인터가 들어 있으며, 메모리 누수를 피하려면 [`PyDimMem_FREE`](#c.PyDimMem_FREE "PyDimMem_FREE")를 호출하여 이 메모리를 해제해야 합니다. 메모리 크기에 제한이 있으므로 이 변환기는 배열 형상으로 해석할 시퀀스에 편리하게 사용할 수 있습니다.

**int PyArray_BufferConverter(PyObject *obj, [PyArray_Chunk](types-and-structures.md#c.PyArray_Chunk "PyArray_Chunk") *buf)**
  (단일 세그먼트) 버퍼 인터페이스를 가진 임의의 Python 객체 *obj*를, 그 객체가 메모리 덩어리를 어떻게 사용하는지 자세히 나타내는 멤버를 가진 변수로 변환합니다. *buf* 변수는 base, ptr, len, flags 멤버가 있는 구조체에 대한 포인터입니다. [`PyArray_Chunk`](types-and-structures.md#c.PyArray_Chunk "PyArray_Chunk") 구조체는 Python의 버퍼 객체와 바이너리 호환됩니다(32비트 플랫폼에서는 len 멤버까지, 64비트 플랫폼에서는 ptr 멤버까지). 반환될 때 base 멤버는 *obj*로 설정됩니다(*obj*가 이미 다른 객체를 가리키는 버퍼 객체이면 그 base로 설정됩니다). 메모리를 계속 보유해야 한다면 반드시 base 멤버를 INCREF하세요. 메모리 덩어리는 *buf* ->ptr 멤버가 가리키며 길이는 *buf* ->len입니다. *buf*의 flags 멤버는 [`NPY_ARRAY_ALIGNED`](#c.NPY_ARRAY_ALIGNED "NPY_ARRAY_ALIGNED")이며, *obj*에 쓰기 가능한 버퍼 인터페이스가 있으면 [`NPY_ARRAY_WRITEABLE`](#c.NPY_ARRAY_WRITEABLE "NPY_ARRAY_WRITEABLE") 플래그가 설정됩니다.

**int PyArray_AxisConverter(PyObject *obj, int *axis)**
  축 인수를 나타내는 Python 객체 *obj*를 정수 축을 받는 함수에 전달하기에 적절한 값으로 변환합니다. 구체적으로 *obj*가 None이면 *axis*는 [`NPY_RAVEL_AXIS`](#c.NPY_RAVEL_AXIS "NPY_RAVEL_AXIS")로 설정되며, 이 값은 축 인수를 받는 C-API 함수가 올바르게 해석합니다.

**int PyArray_BoolConverter(PyObject *obj, [npy_bool](dtype.md#c.npy_bool "npy_bool") *value)**
  임의의 Python 객체 *obj*를 [`NPY_TRUE`](#c.NPY_TRUE "NPY_TRUE") 또는 [`NPY_FALSE`](#c.NPY_FALSE "NPY_FALSE")로 변환하고 결과를 *value*에 넣습니다.

**int PyArray_ByteorderConverter(PyObject *obj, char *endian)**
  Python 문자열을 해당하는 바이트 순서 문자 ‘>’, ‘<’, ‘s’, ‘=’, ‘|’로 변환합니다.

**int PyArray_SortkindConverter(PyObject *obj, [NPY_SORTKIND](#c.NPY_SORTKIND "NPY_SORTKIND") *sort)**
  Python 문자열을 [`NPY_QUICKSORT`](#c.NPY_SORTKIND.NPY_QUICKSORT "NPY_QUICKSORT")(‘q’ 또는 ‘Q’로 시작), [`NPY_HEAPSORT`](#c.NPY_SORTKIND.NPY_HEAPSORT "NPY_HEAPSORT")(‘h’ 또는 ‘H’로 시작), [`NPY_MERGESORT`](#c.NPY_SORTKIND.NPY_MERGESORT "NPY_MERGESORT")(‘m’ 또는 ‘M’으로 시작), [`NPY_STABLESORT`](#c.NPY_SORTKIND.NPY_STABLESORT "NPY_STABLESORT")(‘t’ 또는 ‘T’로 시작) 중 하나로 변환합니다. [`NPY_MERGESORT`](#c.NPY_SORTKIND.NPY_MERGESORT "NPY_MERGESORT")와 [`NPY_STABLESORT`](#c.NPY_SORTKIND.NPY_STABLESORT "NPY_STABLESORT")는 하위 호환성을 위해 서로의 별칭이며, 데이터 타입에 따라 여러 안정 정렬 알고리즘 중 하나를 가리킬 수 있습니다.

**int PyArray_SearchsideConverter(PyObject *obj, [NPY_SEARCHSIDE](#c.NPY_SEARCHSIDE "NPY_SEARCHSIDE") *side)**
  Python 문자열을 [`NPY_SEARCHLEFT`](#c.NPY_SEARCHSIDE.NPY_SEARCHLEFT "NPY_SEARCHLEFT")(‘l’ 또는 ‘L’로 시작)나 [`NPY_SEARCHRIGHT`](#c.NPY_SEARCHSIDE.NPY_SEARCHRIGHT "NPY_SEARCHRIGHT")(‘r’ 또는 ‘R’로 시작) 중 하나로 변환합니다.

**int PyArray_OrderConverter(PyObject *obj, [NPY_ORDER](#c.NPY_ORDER "NPY_ORDER") *order)**
  Python 문자열 ‘C’, ‘F’, ‘A’, ‘K’를 [`NPY_ORDER`](#c.NPY_ORDER "NPY_ORDER") 열거형 [`NPY_CORDER`](#c.NPY_ORDER.NPY_CORDER "NPY_CORDER"), [`NPY_FORTRANORDER`](#c.NPY_ORDER.NPY_FORTRANORDER "NPY_FORTRANORDER"), [`NPY_ANYORDER`](#c.NPY_ORDER.NPY_ANYORDER "NPY_ANYORDER"), [`NPY_KEEPORDER`](#c.NPY_ORDER.NPY_KEEPORDER "NPY_KEEPORDER")로 변환합니다.

**int PyArray_CastingConverter(PyObject *obj, [NPY_CASTING](#c.NPY_CASTING "NPY_CASTING") *casting)**
  Python 문자열 ‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘unsafe’를 [`NPY_CASTING`](#c.NPY_CASTING "NPY_CASTING") 열거형 [`NPY_NO_CASTING`](#c.NPY_CASTING.NPY_NO_CASTING "NPY_NO_CASTING"), [`NPY_EQUIV_CASTING`](#c.NPY_CASTING.NPY_EQUIV_CASTING "NPY_EQUIV_CASTING"), [`NPY_SAFE_CASTING`](#c.NPY_CASTING.NPY_SAFE_CASTING "NPY_SAFE_CASTING"), [`NPY_SAME_KIND_CASTING`](#c.NPY_CASTING.NPY_SAME_KIND_CASTING "NPY_SAME_KIND_CASTING"), [`NPY_UNSAFE_CASTING`](#c.NPY_CASTING.NPY_UNSAFE_CASTING "NPY_UNSAFE_CASTING")으로 변환합니다.

**int PyArray_ClipmodeConverter(PyObject *object, [NPY_CLIPMODE](#c.NPY_CLIPMODE "NPY_CLIPMODE") *val)**
  Python 문자열 ‘clip’, ‘wrap’, ‘raise’를 [`NPY_CLIPMODE`](#c.NPY_CLIPMODE "NPY_CLIPMODE") 열거형 [`NPY_CLIP`](#c.NPY_CLIPMODE.NPY_CLIP "NPY_CLIP"), [`NPY_WRAP`](#c.NPY_CLIPMODE.NPY_WRAP "NPY_WRAP"), [`NPY_RAISE`](#c.NPY_CLIPMODE.NPY_RAISE "NPY_RAISE")로 변환합니다.

**int PyArray_ConvertClipmodeSequence(PyObject *object, [NPY_CLIPMODE](#c.NPY_CLIPMODE "NPY_CLIPMODE") *modes, int n)**
  clipmode의 시퀀스나 단일 clipmode를 [`NPY_CLIPMODE`](#c.NPY_CLIPMODE "NPY_CLIPMODE") 값의 C 배열로 변환합니다. 이 함수를 호출하기 전에 clipmode의 개수 *n*을 알고 있어야 합니다. 이 함수는 함수가 차원마다 다른 clipmode를 허용하도록 돕기 위해 제공됩니다.

### 그 밖의 변환

**int PyArray_PyIntAsInt(PyObject *op)**
  모든 종류의 Python 객체(배열과 배열 스칼라 포함)를 표준 정수로 변환합니다. 오류가 발생하면 -1이 반환되고 예외가 설정됩니다. 다음 매크로가 유용할 수 있습니다.

  ```c
  #define error_converting(x) (((x) == -1) && PyErr_Occurred())
  ```

**[npy_intp](dtype.md#c.npy_intp "npy_intp") PyArray_PyIntAsIntp(PyObject *op)**
  모든 종류의 Python 객체(배열과 배열 스칼라 포함)를 (플랫폼 포인터 크기의) 정수로 변환합니다. 오류가 발생하면 -1이 반환되고 예외가 설정됩니다.

**int PyArray_IntpFromSequence(PyObject *seq, [npy_intp](dtype.md#c.npy_intp "npy_intp") *vals, int maxvals)**
  *seq*로 전달된 임의의 Python 시퀀스(또는 단일 Python 숫자)를 (최대) *maxvals*개의 포인터 크기 정수로 변환하여 *vals* 배열에 넣습니다. 변환된 객체의 개수가 반환되므로 시퀀스는 *maxvals*보다 작을 수 있습니다.

## C API 포함과 임포트

NumPy C-API를 사용하려면 보통 `numpy/ndarrayobject.h` 헤더를, 일부 ufunc 관련 기능에는 `numpy/ufuncobject.h`를 포함해야 합니다(`arrayobject.h`는 `ndarrayobject.h`의 별칭입니다).

이 두 헤더는 관련된 기능 대부분을 내보냅니다. 일반적으로 NumPy API를 사용하는 모든 프로젝트는 `PyArray_ImportNumPyAPI()` 또는 `import_array()` 함수 중 하나를 사용하여 NumPy를 임포트해야 합니다. 일부 위치에서는 타입 정의만 필요하므로 `import_array()`가 있어야 하는 기능이 필요하지 않습니다. 이 경우에는 `numpy/ndarratypes.h`를 포함하는 것으로 충분합니다.

일반적인 Python 프로젝트에서는 여러 C 또는 C++ 파일이 하나의 공유 객체(Python C 모듈)로 컴파일되며, `PyArray_ImportNumPyAPI()`는 그 모듈 초기화 안에서 호출해야 합니다.

C 파일이 하나일 때는 다음과 같이 구성됩니다.

```c
#include "numpy/ndarrayobject.h"

PyMODINIT_FUNC PyInit_my_module(void)
{
    if (PyArray_ImportNumPyAPI() < 0) {
        return NULL;
    }
    /* Other initialization code. */
}
```

그러나 대부분의 프로젝트에는 모두 하나의 Python 모듈로 링크되는 추가 C 파일이 있습니다. 이 경우 보조 C 파일에는 보통 `PyArray_ImportNumPyAPI`를 호출해야 하는 정해진 위치가 없습니다(다만 자주 호출해도 괜찮으며 빠릅니다).

이를 해결하기 위해 NumPy는 주 파일을 수정하여 include 앞에 `PY_ARRAY_UNIQUE_SYMBOL`을 정의하는 다음 패턴을 제공합니다.

```c
/* Main module file */
#define PY_ARRAY_UNIQUE_SYMBOL MyModule
#include "numpy/ndarrayobject.h"

PyMODINIT_FUNC PyInit_my_module(void)
{
    if (PyArray_ImportNumPyAPI() < 0) {
        return NULL;
    }
    /* Other initialization code. */
}
```

반면 다른 파일에서는 다음을 사용합니다.

```C
/* Second file without any import */
#define NO_IMPORT_ARRAY
#define PY_ARRAY_UNIQUE_SYMBOL MyModule
#include "numpy/ndarrayobject.h"
```

물론 이 정의들을 전체에서 사용하는 로컬 헤더에 추가할 수도 있습니다. 주 파일이 `NO_IMPORT_ARRAY`를 정의하지 _않도록_ 하기만 하면 됩니다.

`numpy/ufuncobject.h`에도 같은 논리가 적용되지만, 고유 심볼 메커니즘은 `#define PY_UFUNC_UNIQUE_SYMBOL`입니다(둘이 같아도 됩니다).

또한 이전 API를 사용할 가능성에 대한 경고를 피하기 위해 `#define NPY_NO_DEPRECATED_API NPY_1_7_API_VERSION`을 추가하는 것이 좋을 것입니다.

참고

접근 위반이 발생한다면 NumPy API가 제대로 임포트되었고 `PyArray_API` 심볼이 `NULL`이 아닌지 확인하세요. 디버거에서 이 심볼의 실제 이름은 `PY_ARRAY_UNIQUE_SYMBOL`+`PyArray_API`이므로, 예를 들어 위에서는 `MyModulePyArray_API`입니다. (예: 비정상 종료 직전에 `printf("%p\n", PyArray_API);`만 넣어도 됩니다.)

### 메커니즘 세부 사항과 동적 링크

이 메커니즘의 핵심은 모든 함수를 조회할 수 있도록 NumPy가 `void **PyArray_API` 테이블을 정의해야 한다는 것입니다. 매크로 설정에 따라, 즉 [`NO_IMPORT_ARRAY`](#c.NO_IMPORT_ARRAY "NO_IMPORT_ARRAY")와 [`PY_ARRAY_UNIQUE_SYMBOL`](#c.PY_ARRAY_UNIQUE_SYMBOL "PY_ARRAY_UNIQUE_SYMBOL")이 정의되었는지에 따라 서로 다른 경로를 거칩니다.

- 둘 다 정의되어 있지 않으면 C-API는 `static void **PyArray_API`로 선언되므로 `#include <numpy/arrayobject.h>`를 사용하는 컴파일 단위/파일 안에서만 보입니다.
- `PY_ARRAY_UNIQUE_SYMBOL`만 정의되어 있으면(비어 있을 수 있음) 정적이지 않은 `void **`로 선언되어, 링크되는 다른 파일에서 사용할 수 있습니다.
- `NO_IMPORT_ARRAY`가 정의되어 있으면 테이블은 `extern void **`로 선언됩니다. 이는 `NO_IMPORT_ARRAY`를 사용하지 않는 파일과 링크해야 함을 의미합니다.

`PY_ARRAY_UNIQUE_SYMBOL` 메커니즘은 충돌을 피하기 위해 추가로 이름을 맹글링합니다.

버전 NumPy에서 변경: 2.1에서는 단일 공유 객체/dll 밖에서 테이블을 공유하지 않도록 헤더가 변경되었습니다(Windows에서는 항상 그랬습니다). 자세한 내용은 [`NPY_API_SYMBOL_ATTRIBUTE`](#c.NPY_API_SYMBOL_ATTRIBUTE "NPY_API_SYMBOL_ATTRIBUTE")를 참고하세요.

다른 확장 모듈에서 C-API를 사용하려면 [`import_array`](#c.import_array "import_array") 함수를 호출해야 합니다. 확장 모듈이 단일 .c 파일로 완결되어 있다면 그것만 하면 됩니다. 그러나 확장 모듈에 C-API가 필요한 파일이 여러 개 있다면 몇 가지 추가 단계를 거쳐야 합니다.

**int PyArray_ImportNumPyAPI(void)**
  NumPy C-API가 임포트되어 사용 가능하도록 합니다. 성공하면 `0`을, NumPy를 임포트할 수 없으면 오류를 설정한 채 `-1`을 반환합니다. 모듈 초기화 시 한 번 호출하는 것이 바람직하지만, 이 함수는 여러 번 호출해도 매우 가볍습니다.

  버전 2.0에 추가: 이 함수는 `npy_2_compat.h` 헤더에 백포트되어 있습니다.

**import_array(void)**
  이 함수는 C-API를 사용할 모듈의 초기화 부분에서 호출해야 합니다. 함수 포인터 테이블이 저장된 모듈을 임포트하고 올바른 변수가 그것을 가리키게 합니다. 이 매크로에는 오류 시 실행되는 `return NULL;`이 포함되어 있으므로, 사용자 정의 오류 검사에는 `PyArray_ImportNumPyAPI()`가 더 바람직합니다. `_import_array()`(매크로가 아닌 함수이지만, 실패하면 더 나은 오류를 발생시키는 것이 좋을 수 있습니다)와 반환값을 사용자 정의하는 변형인 `import_array1(ret)`을 사용하는 경우도 볼 수 있습니다.

**PY_ARRAY_UNIQUE_SYMBOL**

**NPY_API_SYMBOL_ATTRIBUTE**
  버전 2.1에 추가.

  예를 들어 공유 객체 경계를 넘어 가시성을 공유하는 데 사용할 수 있는 추가 심볼입니다. 기본적으로 NumPy는 (사용 가능하면) C visibility hidden 어트리뷰트를 추가합니다: `void __attribute__((visibility("hidden"))) **PyArray_API;`. `NPY_API_SYMBOL_ATTRIBUTE`를 정의하여 이를 바꿀 수 있으며, 그러면 `void NPY_API_SYMBOL_ATTRIBUTE **PyArray_API;`가 됩니다(고유 심볼을 통한 추가 이름 맹글링이 적용됩니다).

  빈 `#define NPY_API_SYMBOL_ATTRIBUTE`를 추가하면 NumPy 1.x와 같은 동작을 합니다.

  참고

  Windows에는 공유 가시성이 없었지만, 이 매크로를 사용하여 이를 달성할 수 있습니다. 배열 API 임포트에는 NumPy 버전 검사가 포함되므로, 일반적으로 공유 경계를 넘는 공유는 권장하지 않습니다.

**NO_IMPORT_ARRAY**
  `ndarrayobject.h` include 앞에 `NO_IMPORT_ARRAY`를 정의하면 NumPy C API 임포트가 다른 파일에서 처리되며 include 메커니즘이 여기에는 추가되지 않음을 나타냅니다. `NO_IMPORT_ARRAY`가 정의되지 않은 파일이 하나 있어야 합니다.

  ```c
  #define PY_ARRAY_UNIQUE_SYMBOL cool_ARRAY_API
  #include <numpy/arrayobject.h>
  ```

  한편 coolhelper.c의 맨 위에는 다음이 들어갑니다.

  ```c
  #define NO_IMPORT_ARRAY
  #define PY_ARRAY_UNIQUE_SYMBOL cool_ARRAY_API
  #include <numpy/arrayobject.h>
  ```

  공통된 마지막 두 줄을 확장 로컬 헤더 파일에 넣을 수도 있습니다. 단, 그 파일을 #include하기 전에 NO_IMPORT_ARRAY를 #define해야 합니다.

  내부적으로 이 #define들은 다음과 같이 동작합니다.

  - 둘 다 정의되어 있지 않으면 C-API는 `static void**`로 선언되므로 numpy/arrayobject.h를 #include하는 컴파일 단위 안에서만 보입니다.
  - [`PY_ARRAY_UNIQUE_SYMBOL`](#c.PY_ARRAY_UNIQUE_SYMBOL "PY_ARRAY_UNIQUE_SYMBOL")은 #define되어 있지만 [`NO_IMPORT_ARRAY`](#c.NO_IMPORT_ARRAY "NO_IMPORT_ARRAY")는 그렇지 않으면, C-API는 `void**`로 선언되므로 다른 컴파일 단위에서도 보입니다.
  - [`NO_IMPORT_ARRAY`](#c.NO_IMPORT_ARRAY "NO_IMPORT_ARRAY")가 #define되어 있으면 [`PY_ARRAY_UNIQUE_SYMBOL`](#c.PY_ARRAY_UNIQUE_SYMBOL "PY_ARRAY_UNIQUE_SYMBOL")의 정의 여부와 관계없이 C-API는 `extern void**`로 선언되므로, 다른 컴파일 단위에 정의되어 있어야 합니다.
  - [`PY_ARRAY_UNIQUE_SYMBOL`](#c.PY_ARRAY_UNIQUE_SYMBOL "PY_ARRAY_UNIQUE_SYMBOL")이 #define되어 있으면 C-API를 담는 변수의 이름도 기본값인 `PyArray_API`에서 이 매크로가 #define된 이름으로 바뀝니다.

### API 버전 검사

python 확장은 대부분의 플랫폼에서 일반 라이브러리와 같은 방식으로 사용되지 않기 때문에, 일부 오류는 빌드 시점은 물론 런타임에도 자동으로 감지할 수 없습니다. 예를 들어 numpy >= 1.3.0에서만 사용할 수 있는 함수를 사용하여 확장을 빌드한 다음 나중에 numpy 1.2로 그 확장을 임포트하면, 임포트 오류는 발생하지 않습니다(하지만 그 함수를 호출할 때 거의 확실히 세그멘테이션 오류가 발생합니다). 그래서 numpy 버전을 검사하는 여러 함수가 제공됩니다. 매크로 [`NPY_VERSION`](#c.NPY_VERSION "NPY_VERSION")과 [`NPY_FEATURE_VERSION`](#c.NPY_FEATURE_VERSION "NPY_FEATURE_VERSION")은 확장을 빌드하는 데 사용한 numpy 버전에 해당하고, 함수 [`PyArray_GetNDArrayCVersion`](#c.PyArray_GetNDArrayCVersion "PyArray_GetNDArrayCVersion")과 [`PyArray_GetNDArrayCFeatureVersion`](#c.PyArray_GetNDArrayCFeatureVersion "PyArray_GetNDArrayCFeatureVersion")이 반환하는 버전은 런타임 numpy의 버전에 해당합니다.

ABI 및 API 호환성 규칙은 다음과 같이 요약할 수 있습니다.

- [`NPY_VERSION`](#c.NPY_VERSION "NPY_VERSION") != `PyArray_GetNDArrayCVersion()`이면 확장을 다시 컴파일해야 합니다(ABI 비호환).
- [`NPY_VERSION`](#c.NPY_VERSION "NPY_VERSION") == `PyArray_GetNDArrayCVersion()`이고 [`NPY_FEATURE_VERSION`](#c.NPY_FEATURE_VERSION "NPY_FEATURE_VERSION") <= `PyArray_GetNDArrayCFeatureVersion()`이면 하위 호환되는 변경임을 의미합니다.

ABI 비호환은 모든 numpy 버전에서 자동으로 감지됩니다. API 비호환 감지는 numpy 1.4.0에서 추가되었습니다. 하나의 확장 바이너리로 여러 numpy 버전을 지원하려면 가능한 한 가장 낮은 [`NPY_FEATURE_VERSION`](#c.NPY_FEATURE_VERSION "NPY_FEATURE_VERSION")으로 확장을 빌드해야 합니다.

**NPY_VERSION**
  ndarray 객체의 현재 버전입니다(`numpy/arrayobject.h` 헤더가 사용되고 있음을 보장하려면 이 변수가 정의되어 있는지 확인하세요).

**NPY_FEATURE_VERSION**
  C-API의 현재 버전입니다.

**unsigned int PyArray_GetNDArrayCVersion(void)**
  이는 단순히 [`NPY_VERSION`](#c.NPY_VERSION "NPY_VERSION") 값을 반환합니다. [`NPY_VERSION`](#c.NPY_VERSION "NPY_VERSION")은 ABI 수준에서 하위 호환되지 않는 변경이 있을 때마다 바뀝니다. 그러나 이 함수는 C-API에 있으므로, 그 출력을 현재 헤더에 정의된 값과 비교하면 C-API가 바뀌어 이를 사용하는 확장 모듈을 다시 컴파일해야 하는지 검사할 수 있습니다. 이는 [`import_array`](#c.import_array "import_array") 함수에서 자동으로 검사됩니다.

**unsigned int PyArray_GetNDArrayCFeatureVersion(void)**
  이는 단순히 [`NPY_FEATURE_VERSION`](#c.NPY_FEATURE_VERSION "NPY_FEATURE_VERSION") 값을 반환합니다. [`NPY_FEATURE_VERSION`](#c.NPY_FEATURE_VERSION "NPY_FEATURE_VERSION")은 API가 바뀔 때마다(예: 함수가 추가될 때) 바뀝니다. 값이 바뀌었다고 해서 항상 다시 컴파일해야 하는 것은 아닙니다.

### 메모리 관리

**char *PyDataMem_NEW(size_t nbytes)**

**void PyDataMem_FREE(char *ptr)**

**char *PyDataMem_RENEW(void *ptr, size_t newbytes)**
  메모리를 할당, 해제, 재할당하는 함수입니다. 재정의하지 않는 한 배열 데이터 메모리를 관리하기 위해 내부적으로 사용됩니다.

**[npy_intp](dtype.md#c.npy_intp "npy_intp") *PyDimMem_NEW(int nd)**

**void PyDimMem_FREE(char *ptr)**

**[npy_intp](dtype.md#c.npy_intp "npy_intp") *PyDimMem_RENEW(void *ptr, size_t newnd)**
  차원 및 스트라이드 메모리를 할당, 해제, 재할당하는 매크로입니다.

**void *PyArray_malloc(size_t nbytes)**

**void PyArray_free(void *ptr)**

**void *PyArray_realloc([npy_intp](dtype.md#c.npy_intp "npy_intp") *ptr, size_t nbytes)**
  이 매크로들은 상수 [`NPY_USE_PYMEM`](#c.PyArray_realloc.NPY_USE_PYMEM "NPY_USE_PYMEM")에 따라 서로 다른 메모리 할당자를 사용합니다. [`NPY_USE_PYMEM`](#c.PyArray_realloc.NPY_USE_PYMEM "NPY_USE_PYMEM")이 0이면 시스템 malloc을 사용하고, [`NPY_USE_PYMEM`](#c.PyArray_realloc.NPY_USE_PYMEM "NPY_USE_PYMEM")이 1이면 Python 메모리 할당자를 사용합니다.

  **NPY_USE_PYMEM**

**int PyArray_ResolveWritebackIfCopy([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  `obj->flags`에 [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY")가 있으면, 이 함수는 플래그를 지우고, `obj->base`를 `DECREF`하고 쓰기 가능하게 만들며, `obj->base`를 NULL로 설정합니다. 그런 다음 `obj->data`를 `obj->base->data`로 복사하고 복사 연산의 오류 상태를 반환합니다. 이는 [`PyArray_SetWritebackIfCopyBase`](#c.PyArray_SetWritebackIfCopyBase "PyArray_SetWritebackIfCopyBase")의 반대입니다. 보통 `obj` 사용이 끝났을 때 `Py_DECREF(obj)` 직전에 한 번 호출합니다. 여러 번 호출하거나 `NULL` 입력으로 호출할 수도 있습니다. [`PyArray_DiscardWritebackIfCopy`](#c.PyArray_DiscardWritebackIfCopy "PyArray_DiscardWritebackIfCopy")도 참고하세요.

  아무것도 하지 않았으면 0을, 오류가 발생하면 -1을, 동작을 수행했으면 1을 반환합니다.

### 스레딩 지원

이 매크로들은 확장 모듈을 컴파일하는 동안 [`NPY_ALLOW_THREADS`](#c.NPY_ALLOW_THREADS "NPY_ALLOW_THREADS")가 True로 평가되는 경우에만 의미가 있습니다. 그렇지 않으면 이 매크로들은 공백과 같습니다. Python은 각 Python 프로세스마다 단일 전역 인터프리터 잠금(Global Interpreter Lock, GIL)을 사용하므로, (다중 CPU 머신에서도) 한 번에 하나의 스레드만 실행할 수 있습니다. 계산에 시간이 걸릴 수 있는 (그리고 전역 변수 갱신처럼 다른 스레드에 부작용이 없는) 컴파일된 함수를 호출할 때는, 시간이 오래 걸리는 계산이 수행되는 동안 다른 Python 스레드가 실행될 수 있도록 GIL을 해제해야 합니다. 이는 두 그룹의 매크로를 사용하여 수행할 수 있습니다. 보통 한 그룹의 매크로 하나를 코드 블록에서 사용하면, 그 그룹의 모든 매크로를 같은 코드 블록에서 사용해야 합니다. 빌드 옵션 `-Ddisable-threading`이 `true`로 설정되어 있지 않으면 [`NPY_ALLOW_THREADS`](#c.NPY_ALLOW_THREADS "NPY_ALLOW_THREADS")는 참(`1`로 정의됨)이고, 그렇게 설정되어 있으면 [`NPY_ALLOW_THREADS`](#c.NPY_ALLOW_THREADS "NPY_ALLOW_THREADS")는 거짓(`0`)입니다.

**NPY_ALLOW_THREADS**

#### 그룹 1

이 그룹은 시간이 걸릴 수 있지만 Python C-API 호출을 전혀 사용하지 않는 코드를 호출하는 데 사용됩니다. 따라서 계산하는 동안 GIL을 해제해야 합니다.

**NPY_BEGIN_ALLOW_THREADS**
  [`NPY_ALLOW_THREADS`](#c.NPY_ALLOW_THREADS "NPY_ALLOW_THREADS")를 사용하여 매크로를 공백으로 대체할지 결정한다는 점을 제외하면 `Py_BEGIN_ALLOW_THREADS`와 같습니다.

**NPY_END_ALLOW_THREADS**
  [`NPY_ALLOW_THREADS`](#c.NPY_ALLOW_THREADS "NPY_ALLOW_THREADS")를 사용하여 매크로를 공백으로 대체할지 결정한다는 점을 제외하면 `Py_END_ALLOW_THREADS`와 같습니다.

**NPY_BEGIN_THREADS_DEF**
  변수 선언 영역에 놓습니다. 이 매크로는 Python 상태를 저장하는 데 필요한 변수를 설정합니다.

**NPY_BEGIN_THREADS**
  Python 인터프리터가 필요하지 않은(Python C-API 호출이 없는) 코드 바로 앞에 놓습니다. 이 매크로는 Python 상태를 저장하고 GIL을 해제합니다.

**NPY_END_THREADS**
  Python 인터프리터가 필요하지 않은 코드 바로 뒤에 놓습니다. 이 매크로는 GIL을 획득하고 저장된 변수에서 Python 상태를 복원합니다.

**void NPY_BEGIN_THREADS_DESCR([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype)**
  루프 실행 중에 Python 인터프리터가 필요할 수 있는 임의의 Python 객체가 *dtype*에 들어 있지 않은 경우에만 GIL을 해제하는 데 유용합니다.

**void NPY_END_THREADS_DESCR([PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *dtype)**
  이 매크로의 BEGIN 형태로 GIL을 해제한 상황에서 GIL을 다시 얻는 데 유용합니다.

**void NPY_BEGIN_THREADS_THRESHOLDED(int loop_size)**
  *loop_size*가 현재 500으로 설정된 최소 임곗값을 넘는 경우에만 GIL을 해제하는 데 유용합니다. GIL을 다시 얻으려면 [`NPY_END_THREADS`](#c.NPY_END_THREADS "NPY_END_THREADS")와 짝을 맞춰야 합니다.

#### 그룹 2

이 그룹은 Python GIL을 해제한 뒤 다시 획득하는 데 사용됩니다. 예를 들어 (앞의 호출을 사용하여) GIL을 해제한 다음 코드의 어떤 경로(아마도 다른 서브루틴)에서 Python C-API를 사용해야 한다면, 이 매크로들이 GIL을 획득하는 데 유용합니다. 이 매크로들은 본질적으로 앞의 세 매크로를 반대로 수행하며(기존 상태를 저장하면서 LOCK을 획득), 그런 다음 저장된 상태로 다시 해제합니다.

**NPY_ALLOW_C_API_DEF**
  필요한 변수를 설정하기 위해 변수 선언 영역에 놓습니다.

**NPY_ALLOW_C_API**
  (GIL이 이미 해제된 것을 알고 있을 때) Python C-API를 호출해야 하는 코드 앞에 놓습니다.

**NPY_DISABLE_C_API**
  Python C-API를 호출해야 하는 코드 뒤에 놓습니다(GIL을 다시 해제하기 위해).

팁

스레딩 지원 매크로 뒤에는 절대 세미콜론을 사용하지 마세요.

### 우선순위

**NPY_PRIORITY**
  배열의 기본 우선순위입니다.

**NPY_SUBTYPE_PRIORITY**
  기본 서브타입 우선순위입니다.

**NPY_SCALAR_PRIORITY**
  기본 스칼라 우선순위입니다(매우 작음).

**double PyArray_GetPriority(PyObject *obj, double def)**
  *obj*의 [`__array_priority__`](../arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__") 어트리뷰트를 (double로 변환하여) 반환하거나, 그 이름의 어트리뷰트가 없으면 *def*를 반환합니다. [`PyArray_Type`](types-and-structures.md#c.PyArray_Type "PyArray_Type") 타입의 객체에 대해서는 어트리뷰트 조회를 피하는 빠른 반환이 제공됩니다.

### 기본 버퍼

**NPY_BUFSIZE**
  사용자가 설정할 수 있는 내부 버퍼의 기본 크기입니다.

**NPY_MIN_BUFSIZE**
  사용자가 설정할 수 있는 내부 버퍼의 최소 크기입니다.

**NPY_MAX_BUFSIZE**
  사용자가 설정할 수 있는 버퍼에 허용되는 최대 크기입니다.

### 그 밖의 상수

**NPY_NUM_FLOATTYPE**
  부동소수점 타입의 개수입니다.

**NPY_MAXDIMS**
  NumPy가 사용할 수 있는 최대 차원 수입니다. 이 값은 64로 설정되어 있으며, NumPy 2 이전에는 32였습니다.

  참고

  `NPY_MAXDIMS` 사용을 피하기를 권장합니다. NumPy의 이후 버전에서는 차원 제한을 (따라서 이 상수도) 없애고자 할 수 있습니다. 이 제한은 NumPy가 내부적으로 임시 공간에 스택 할당을 사용할 수 있도록 만들어졌습니다.

  알고리즘에 합리적인 최대 차원 수가 있다면 그 값을 로컬에서 검사하고 사용할 수 있습니다.

**NPY_MAXARGS**
  일부 함수에서 사용할 수 있는 배열 인수의 최대 개수입니다. NumPy 2 이전에는 32였으며 현재는 64입니다. 인수 개수가 ufunc와 호환되는지 검사하는 데 계속 사용할 수 있도록, 이 매크로는 이제 런타임에 따라 달라집니다.

  참고

  알려진 NumPy 제한을 검사하는 것과 명시적으로 관련되지 않은 `NPY_MAXARGS` 사용은 권장하지 않습니다.

**NPY_FALSE**
  Bool과 함께 사용하기 위해 0으로 정의됩니다.

**NPY_TRUE**
  Bool과 함께 사용하기 위해 1로 정의됩니다.

**NPY_FAIL**
  `PyArg_ParseTuple`과 유사한 함수에서 “O&” 구문을 사용하여 호출된 변환 함수가 실패했을 때의 반환값입니다.

**NPY_SUCCEED**
  `PyArg_ParseTuple`과 유사한 함수에서 “O&” 구문을 사용하여 호출된 변환 함수가 성공했을 때의 반환값입니다.

**NPY_RAVEL_AXIS**
  일부 NumPy 함수(주로 Python 함수의 C 진입점)에는 `axis` 인수가 있습니다. `axis=None`에 해당하는 값으로 이 매크로를 전달할 수 있습니다.

  참고

  이 매크로는 런타임에 NumPy 버전에 따라 달라집니다. 현재 값은 최소 정수입니다. 그러나 NumPy 1.x에서는 `NPY_MAXDIMS`(당시 32로 설정됨)가 사용되었습니다.

### 기타 매크로

**int PyArray_SAMESHAPE([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *a1, [PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *a2)**
  배열 *a1*과 *a2*의 형상이 같으면 True로 평가됩니다.

**PyArray_MAX(a, b)**
  *a*와 *b* 중 최댓값을 반환합니다. (*a*)나 (*b*)가 표현식이면 두 번 평가됩니다.

**PyArray_MIN(a, b)**
  *a*와 *b* 중 최솟값을 반환합니다. (*a*)나 (*b*)가 표현식이면 두 번 평가됩니다.

**void PyArray_DiscardWritebackIfCopy([PyArrayObject](types-and-structures.md#c.PyArrayObject "PyArrayObject") *obj)**
  `obj->flags`에 [`NPY_ARRAY_WRITEBACKIFCOPY`](#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY")가 있으면, 이 함수는 플래그를 지우고, `obj->base`를 *DECREF*하고 쓰기 가능하게 만들며, `obj->base`를 NULL로 설정합니다. [`PyArray_ResolveWritebackIfCopy`](#c.PyArray_ResolveWritebackIfCopy "PyArray_ResolveWritebackIfCopy")와 달리 `obj->base`에서 데이터를 복사하려고 시도하지 않습니다. 이는 [`PyArray_SetWritebackIfCopyBase`](#c.PyArray_SetWritebackIfCopyBase "PyArray_SetWritebackIfCopyBase")를 되돌립니다. 보통 오류가 발생한 뒤 `obj` 사용이 끝났을 때 `Py_DECREF(obj)` 직전에 호출합니다. 여러 번 호출하거나 `NULL` 입력으로 호출할 수도 있습니다.

### 열거형 타입

**enum NPY_SORTKIND**
  사용 중인 정렬 알고리즘을 나타내는 여러 값을 가질 수 있는 특수한 변수 타입입니다. 이 알고리즘 타입들은 한동안 엄격하게 취급되지 않았으며, 안정/비안정으로 취급되어 왔습니다. NumPy 2.4에서는 요구 사항으로 대체되었지만(아래 참고), 하위 호환되는 방식으로 이루어졌습니다. 이 값들은 계속 동작하지만, NPY_HEAPSORT는 NPY_QUICKSORT와 같은 일을 합니다.

  **enumerator NPY_QUICKSORT**

  **enumerator NPY_HEAPSORT**

  **enumerator NPY_MERGESORT**

  **enumerator NPY_STABLESORT**
    [`NPY_MERGESORT`](#c.NPY_SORTKIND.NPY_MERGESORT "NPY_MERGESORT")의 별칭으로 사용되며, 그 반대도 마찬가지입니다.

  **enumerator NPY_NSORTS**
    정렬의 개수로 정의됩니다. 하위 호환성이 필요하여 3으로 고정되어 있으며, 그 결과 [`NPY_MERGESORT`](#c.NPY_SORTKIND.NPY_MERGESORT "NPY_MERGESORT")와 [`NPY_STABLESORT`](#c.NPY_SORTKIND.NPY_STABLESORT "NPY_STABLESORT")는 서로의 별칭이고 데이터 타입에 따라 여러 안정 정렬 알고리즘 중 하나를 가리킬 수 있습니다.

  NumPy 2.4에서 알고리즘 이름은 요구 사항으로 대체되었습니다. 이전 값을 계속 사용할 수 있고 다시 컴파일할 필요도 없지만, 다음과 같이 재해석됩니다.

  - NPY_QUICKSORT와 NPY_HEAPSORT -> NPY_SORT_DEFAULT
  - NPY_MERGESORT와 NPY_STABLE -> NPY_SORT_STABLE

  **enumerator NPY_SORT_DEFAULT**
    해당 타입의 기본 정렬입니다. NumPy 내장 타입에서는 안정 정렬일 수도 아닐 수도 있지만, 오름차순이며 NaN 타입을 끝으로 정렬합니다. 보통 속도나 적은 메모리 사용, 또는 둘 다를 위해 선택됩니다.

  **enumerator NPY_SORT_STABLE**
    (요구 사항) 정렬이 안정적이어야 함을 지정합니다.

  **enumerator NPY_SORT_DESCENDING**
    (요구 사항) 정렬이 내림차순이어야 함을 지정합니다. 이 기능은 아직 어떤 NumPy 타입에도 구현되어 있지 않으며 아직 Python 인터페이스에서 설정할 수 없습니다.

**enum NPY_SCALARKIND**
  스칼라 강제 변환 규칙을 결정할 때 구분하는 스칼라 “종류”의 수를 나타내는 특수한 변수 타입입니다. 이 변수는 다음 값을 가질 수 있습니다.

  **enumerator NPY_NOSCALAR**

  **enumerator NPY_BOOL_SCALAR**

  **enumerator NPY_INTPOS_SCALAR**

  **enumerator NPY_INTNEG_SCALAR**

  **enumerator NPY_FLOAT_SCALAR**

  **enumerator NPY_COMPLEX_SCALAR**

  **enumerator NPY_OBJECT_SCALAR**

  **enumerator NPY_NSCALARKINDS**
    스칼라 종류의 개수로 정의됩니다([`NPY_NOSCALAR`](#c.NPY_SCALARKIND.NPY_NOSCALAR "NPY_NOSCALAR")는 포함하지 않음).

**enum NPY_ORDER**
  배열을 해석해야 하는 요소 순서를 나타내는 열거형 타입입니다. 완전히 새로운 배열을 생성할 때는 일반적으로 **NPY_CORDER**와 **NPY_FORTRANORDER**만 사용되지만, 하나 이상의 입력이 제공되면 순서가 그 입력을 바탕으로 정해질 수 있습니다.

  **enumerator NPY_ANYORDER**
    모든 입력이 Fortran이면 Fortran 순서, 그렇지 않으면 C 순서입니다.

  **enumerator NPY_CORDER**
    C 순서입니다.

  **enumerator NPY_FORTRANORDER**
    Fortran 순서입니다.

  **enumerator NPY_KEEPORDER**
    입력이 C 순서도 Fortran 순서도 아니더라도, 입력의 순서와 가능한 한 가까운 순서입니다.

**enum NPY_CLIPMODE**
  특정 함수에서 적용해야 하는 클리핑의 종류를 나타내는 변수 타입입니다.

  **enumerator NPY_RAISE**
    대부분의 연산에서 기본값이며, 인덱스가 범위를 벗어나면 예외를 발생시킵니다.

  **enumerator NPY_CLIP**
    인덱스가 범위를 벗어나면 유효한 범위로 자릅니다.

  **enumerator NPY_WRAP**
    인덱스가 범위를 벗어나면 유효한 범위로 순환시킵니다.

**enum NPY_SEARCHSIDE**
  반환되는 인덱스가 적합한 첫 번째 위치의 인덱스여야 하는지([`NPY_SEARCHLEFT`](#c.NPY_SEARCHSIDE.NPY_SEARCHLEFT "NPY_SEARCHLEFT")인 경우) 마지막 위치의 인덱스여야 하는지([`NPY_SEARCHRIGHT`](#c.NPY_SEARCHSIDE.NPY_SEARCHRIGHT "NPY_SEARCHRIGHT")인 경우)를 나타내는 변수 타입입니다.

  **enumerator NPY_SEARCHLEFT**

  **enumerator NPY_SEARCHRIGHT**

**enum NPY_SELECTKIND**
  사용 중인 선택 알고리즘을 나타내는 변수 타입입니다.

  **enumerator NPY_INTROSELECT**

**enum NPY_CASTING**
  데이터 변환을 얼마나 허용할지 나타내는 열거형 타입입니다. NumPy 1.6에서 추가된 이터레이터가 사용하며, 이후 버전에서 더 폭넓게 사용할 예정입니다.

  **enumerator NPY_NO_CASTING**
    동일한 타입만 허용합니다.

  **enumerator NPY_EQUIV_CASTING**
    동일한 타입과 바이트 스왑을 수반하는 캐스팅을 허용합니다.

  **enumerator NPY_SAFE_CASTING**
    값이 반올림되거나 잘리거나 달리 변경되지 않는 캐스팅만 허용합니다.

  **enumerator NPY_SAME_KIND_CASTING**
    모든 안전한 캐스팅과 같은 종류의 타입 간 캐스팅을 허용합니다. 예를 들어 이 규칙에서는 float64 -> float32가 허용됩니다.

  **enumerator NPY_UNSAFE_CASTING**
    어떤 종류의 데이터 손실이 발생하든 관계없이 모든 캐스팅을 허용합니다.

**NPY_SAME_VALUE_CASTING**
  캐스팅 중에 값이 하나라도 바뀌면 오류가 발생합니다. 현재 `ndarray.astype(... casting='same_value')`에서만 지원됩니다.

  버전 2.4에 추가.
