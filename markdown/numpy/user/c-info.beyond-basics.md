<!-- 원문: https://numpy.org/doc/stable/user/c-info.beyond-basics.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 기초를 넘어서

발견의 항해는 새로운 풍경을 찾는 데 있는 것이 아니라

새로운 눈을 갖는 데 있습니다.

— *Marcel Proust*

발견이란 다른 모든 사람이 본 것을 보고

아무도 생각하지 못한 것을 생각하는 것입니다.

— *Albert Szent-Gyorgi*

## 배열의 요소 순회하기

### 기본 순회

흔한 알고리즘 요구 사항 하나는 다차원 배열의 모든 요소를 차례로 방문할 수 있어야 한다는 것입니다. 배열 이터레이터 객체를 사용하면 어떤 차원의 배열에도 동작하는 일반적인 방식으로 이를 쉽게 할 수 있습니다. 물론 사용할 차원 수를 알고 있다면 언제든 중첩된 for 루프를 작성해 순회할 수 있습니다. 그러나 차원 수에 관계없이 동작하는 코드를 작성하고 싶다면 배열 이터레이터를 활용할 수 있습니다. 배열 이터레이터 객체는 배열의 .flat 어트리뷰트에 접근할 때 반환됩니다.

기본 사용법은 [`PyArray_IterNew`](../reference/c-api/array.md#c.PyArray_IterNew "PyArray_IterNew") ( `array` )를 호출하는 것이며, 여기서 array는 ndarray 객체(또는 그 서브클래스 중 하나)입니다. 반환된 객체는 배열 이터레이터 객체입니다(ndarray의 .flat 어트리뷰트가 반환하는 것과 같은 객체). 이 객체는 멤버에 접근할 수 있도록 보통 PyArrayIterObject*로 캐스팅합니다. 필요한 멤버는 배열의 전체 크기를 담은 `iter->size`, 배열의 현재 1차원 인덱스를 담은 `iter->index`, 배열의 현재 요소 데이터에 대한 포인터인 `iter->dataptr`뿐입니다. 때로는 기반이 되는 ndarray 객체에 대한 포인터인 `iter->ao`에 접근하는 것도 유용합니다.

배열의 현재 요소에서 데이터를 처리한 뒤에는 매크로 [`PyArray_ITER_NEXT`](../reference/c-api/array.md#c.PyArray_ITER_NEXT "PyArray_ITER_NEXT") ( `iter` )로 배열의 다음 요소를 얻을 수 있습니다. 순회는 항상 C 방식의 연속적인 순서(마지막 인덱스가 가장 빠르게 변함)로 진행됩니다. [`PyArray_ITER_GOTO`](../reference/c-api/array.md#c.PyArray_ITER_GOTO "PyArray_ITER_GOTO") ( `iter`, `destination` )를 사용해 배열의 특정 지점으로 건너뛸 수 있으며, 여기서 `destination`은 적어도 기반 배열의 차원 수를 처리할 수 있는 공간을 가진 npy_intp 데이터 타입의 배열입니다. 가끔은 `index` 값이 지정하는 1차원 인덱스로 건너뛰는 [`PyArray_ITER_GOTO1D`](../reference/c-api/array.md#c.PyArray_ITER_GOTO1D "PyArray_ITER_GOTO1D") ( `iter`, `index` )를 사용하는 것이 유용합니다. 그러나 가장 흔한 사용법은 다음 예에 나와 있습니다.

```c
PyObject *obj; /* assumed to be some ndarray object */
PyArrayIterObject *iter;
...
iter = (PyArrayIterObject *)PyArray_IterNew(obj);
if (iter == NULL) goto fail;   /* Assume fail has clean-up code */
while (iter->index < iter->size) {
    /* do something with the data at it->dataptr */
    PyArray_ITER_NEXT(it);
}
...
```

또한 [`PyArrayIter_Check`](../reference/c-api/array.md#c.PyArrayIter_Check "PyArrayIter_Check") ( `obj` )를 사용해 이터레이터 객체인지 확인할 수 있고, [`PyArray_ITER_RESET`](../reference/c-api/array.md#c.PyArray_ITER_RESET "PyArray_ITER_RESET") ( `iter` )을 사용해 이터레이터 객체를 배열의 처음으로 되돌릴 수 있습니다.

이 시점에서 강조할 점은 배열이 이미 연속적이라면 배열 이터레이터가 필요하지 않을 수 있다는 것입니다(배열 이터레이터를 사용해도 동작하지만, 작성할 수 있는 가장 빠른 코드보다는 느립니다). 배열 이터레이터의 주된 목적은 임의의 스트라이드를 가진 N차원 배열의 순회를 캡슐화하는 것입니다. 배열 이터레이터는 NumPy 소스 코드 자체의 아주 많은 곳에서 사용됩니다. 배열이 연속적이라는 것(Fortran 또는 C)을 이미 알고 있다면, 이동하는 포인터 변수에 요소 크기를 더하기만 해도 배열을 매우 효율적으로 차례로 지나갈 수 있습니다. 다시 말해 연속적인 경우에는 아마도 다음과 같은 코드가 더 빠를 것입니다(double이라고 가정).

```c
npy_intp size;
double *dptr;  /* could make this any variable type */
size = PyArray_SIZE(obj);
dptr = PyArray_DATA(obj);
while(size--) {
   /* do something with the data at dptr */
   dptr++;
}
```

### 한 축을 제외한 모든 축 순회하기

흔한 알고리즘은 배열의 모든 요소를 루프로 돌면서 함수 호출을 통해 각 요소에 어떤 함수를 수행하는 것입니다. 함수 호출은 시간이 많이 걸릴 수 있으므로, 이런 종류의 알고리즘을 빠르게 하는 한 가지 방법은 함수가 데이터의 벡터를 받도록 작성한 다음, 함수 호출이 한 번에 데이터의 한 차원 전체에 대해 수행되도록 순회를 작성하는 것입니다. 이렇게 하면 함수 호출마다 수행하는 작업량이 늘어나 함수 호출 오버헤드가 전체 시간에서 차지하는 비율이 작아(더 작아)집니다. 루프 내부가 함수 호출 없이 수행되더라도, 파이프라이닝으로 기본 연산을 향상하는 마이크로프로세서에서 얻을 수 있는 속도 향상을 활용하기 위해 요소 수가 가장 많은 차원에 대해 내부 루프를 수행하는 것이 유리할 수 있습니다.

[`PyArray_IterAllButAxis`](../reference/c-api/array.md#c.PyArray_IterAllButAxis "PyArray_IterAllButAxis") ( `array`, `&dim` )는 dim이 가리키는 차원을 순회하지 않도록 수정된 이터레이터 객체를 생성합니다. 이 이터레이터 객체의 유일한 제한은 [`PyArray_ITER_GOTO1D`](../reference/c-api/array.md#c.PyArray_ITER_GOTO1D "PyArray_ITER_GOTO1D") ( `it`, `ind` ) 매크로를 사용할 수 없다는 것입니다(따라서 이 객체를 Python으로 다시 전달하면 평탄 인덱싱도 동작하지 않으므로 그렇게 해서는 안 됩니다). 이 루틴이 반환한 객체도 보통 PyArrayIterObject *로 캐스팅한다는 점에 유의하세요. 수행된 일은 \(\textrm{dim}^{\textrm{th}}\) 차원에 0이 놓인 array[…,0,…]을 순회하는 것처럼 되도록, 반환된 이터레이터의 스트라이드와 차원을 수정한 것뿐입니다. dim이 음수이면 가장 큰 축을 가진 차원을 찾아 사용합니다.

### 여러 배열 순회하기

여러 배열을 동시에 순회하는 것이 바람직한 경우가 매우 많습니다. 유니버설 함수가 이러한 동작의 한 예입니다. 같은 형상의 배열들을 순회하기만 하면 되는 경우에는 단순히 이터레이터 객체를 여러 개 만드는 것이 표준 절차입니다. 예를 들어 다음 코드는 형상과 크기가 같다고 가정한 두 배열을 순회합니다(실제로는 obj1의 전체 요소 수가 obj2의 전체 요소 수 이상이기만 하면 됩니다).

```c
/* It is already assumed that obj1 and obj2
   are ndarrays of the same shape and size.
*/
iter1 = (PyArrayIterObject *)PyArray_IterNew(obj1);
if (iter1 == NULL) goto fail;
iter2 = (PyArrayIterObject *)PyArray_IterNew(obj2);
if (iter2 == NULL) goto fail;  /* assume iter1 is DECREF'd at fail */
while (iter2->index < iter2->size)  {
    /* process with iter1->dataptr and iter2->dataptr */
    PyArray_ITER_NEXT(iter1);
    PyArray_ITER_NEXT(iter2);
}
```

### 여러 배열에 대한 브로드캐스팅

연산에 여러 배열이 관련될 때 수학 연산(*즉* ufunc)이 사용하는 것과 같은 브로드캐스팅 규칙을 사용하고 싶을 수 있습니다. 이는 [`PyArrayMultiIterObject`](../reference/c-api/types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject")를 사용해 쉽게 할 수 있습니다. 이것은 Python 명령 numpy.broadcast가 반환하는 객체이며, C에서도 거의 마찬가지로 쉽게 사용할 수 있습니다. 함수 [`PyArray_MultiIterNew`](../reference/c-api/array.md#c.PyArray_MultiIterNew "PyArray_MultiIterNew") ( `n`, `...` )를 사용합니다(`...` 자리에 `n`개의 입력 객체를 넣습니다). 입력 객체는 배열이거나 배열로 변환할 수 있는 것이면 무엇이든 됩니다. PyArrayMultiIterObject에 대한 포인터가 반환됩니다. 브로드캐스팅은 이미 완료되어 이터레이터들이 조정되어 있으므로, 각 배열의 다음 요소로 진행하려면 각 입력에 대해 PyArray_ITER_NEXT를 호출하기만 하면 됩니다. 이 증가는 [`PyArray_MultiIter_NEXT`](../reference/c-api/array.md#c.PyArray_MultiIter_NEXT "PyArray_MultiIter_NEXT") ( `obj` ) 매크로가 자동으로 수행합니다(이 매크로는 멀티이터레이터 `obj`를 [PyArrayMultiIterObject](../reference/c-api/types-and-structures.md#c.PyArrayMultiIterObject "PyArrayMultiIterObject")*나 PyObject* 중 어느 것으로든 처리할 수 있습니다). 입력 번호 `i`의 데이터는 [`PyArray_MultiIter_DATA`](../reference/c-api/array.md#c.PyArray_MultiIter_DATA "PyArray_MultiIter_DATA") ( `obj`, `i` )로 얻을 수 있습니다. 이 기능을 사용하는 예는 다음과 같습니다.

```c
mobj = PyArray_MultiIterNew(2, obj1, obj2);
size = mobj->size;
while(size--) {
    ptr1 = PyArray_MultiIter_DATA(mobj, 0);
    ptr2 = PyArray_MultiIter_DATA(mobj, 1);
    /* code using contents of ptr1 and ptr2 */
    PyArray_MultiIter_NEXT(mobj);
}
```

함수 [`PyArray_RemoveSmallest`](../reference/c-api/array.md#c.PyArray_RemoveSmallest "PyArray_RemoveSmallest") ( `multi` )를 사용하면 멀티 이터레이터 객체를 받아, 가장 큰 차원에 대해서는 순회가 일어나지 않도록 모든 이터레이터를 조정할 수 있습니다(그 차원의 크기를 1로 만듭니다). 포인터를 활용하며 루프로 실행되는 코드에는 각 이터레이터의 스트라이드 데이터도 필요할 가능성이 매우 높습니다. 이 정보는 multi->iters[i]->strides에 저장되어 있습니다.

멀티 이터레이터를 사용하면 N차원 브로드캐스팅 코드를 매우 간단하게 작성할 수 있으므로, NumPy 소스 코드에는 이를 사용하는 예가 여럿 있습니다. 더 많은 예는 소스를 살펴보세요.

## 사용자 정의 데이터 타입

NumPy에는 24개의 내장 데이터 타입이 있습니다. 이는 가능한 사용 사례의 대다수를 포괄하지만, 사용자에게 추가 데이터 타입이 필요한 경우도 생각해 볼 수 있습니다. NumPy 시스템에 데이터 타입을 추가하는 것이 어느 정도 지원됩니다. 이렇게 추가된 데이터 타입은 일반 데이터 타입과 매우 비슷하게 동작하지만, ufunc이 이를 별도로 처리하려면 1차원 루프가 등록되어 있어야 합니다. 또한 새 데이터 타입을 어떤 타입으로, 그리고 어떤 타입에서 캐스팅할 수 있는지도 등록하지 않으면, 다른 데이터 타입과 이 새 타입 사이를 “안전하게” 캐스팅할 수 있는지 검사했을 때 항상 “캐스팅 가능”이 반환됩니다.

NumPy 소스 코드에는 테스트 모음의 일부로 사용자 정의 데이터 타입의 예가 포함되어 있습니다. 소스 코드 디렉터리 `numpy/_core/src/umath/`에 있는 `_rational_tests.c.src` 파일에는 유리수를 두 32비트 정수의 비로 나타내는 데이터 타입의 구현이 들어 있습니다.

### 새 데이터 타입 추가하기

새 데이터 타입을 사용하려면 먼저 새 데이터 타입의 스칼라를 담을 새 Python 타입을 정의해야 합니다. 새 타입의 레이아웃이 바이너리 호환된다면 배열 스칼라 중 하나를 상속해도 됩니다. 그러면 새 데이터 타입이 배열 스칼라의 메서드와 어트리뷰트를 갖게 됩니다. 새 데이터 타입은 고정된 메모리 크기를 가져야 합니다(가변 정밀도 숫자처럼 유연한 표현이 필요한 데이터 타입을 정의하고 싶다면 객체에 대한 포인터를 데이터 타입으로 사용하세요). 새 Python 타입의 객체 구조체의 메모리 레이아웃은 PyObject_HEAD로 시작하고 그 뒤에 데이터 타입에 필요한 고정 크기 메모리가 와야 합니다. 예를 들어 새 Python 타입에 적합한 구조체는 다음과 같습니다.

```c
typedef struct {
   PyObject_HEAD;
   some_data_type obval;
   /* the name can be whatever you want */
} PySomeDataTypeObject;
```

새 Python 타입 객체를 정의한 다음에는 새 [`PyArray_Descr`](../reference/c-api/types-and-structures.md#c.PyArray_Descr "PyArray_Descr") 구조체를 정의해야 하며, 이 구조체의 typeobject 멤버에는 방금 정의한 데이터 타입에 대한 포인터가 들어갑니다. 또한 “.f” 멤버의 필수 함수인 nonzero, copyswap, copyswapn, setitem, getitem, cast를 정의해야 합니다. 그러나 “.f” 멤버의 함수를 더 많이 정의할수록 새 데이터 타입은 더 유용해집니다. 사용하지 않는 함수를 NULL로 초기화하는 것이 매우 중요합니다. 이는 [`PyArray_InitArrFuncs`](../reference/c-api/array.md#c.PyArray_InitArrFuncs "PyArray_InitArrFuncs") (f)로 할 수 있습니다.

새 [`PyArray_Descr`](../reference/c-api/types-and-structures.md#c.PyArray_Descr "PyArray_Descr") 구조체를 만들고 필요한 정보와 유용한 함수로 채웠으면 [`PyArray_RegisterDataType`](../reference/c-api/array.md#c.PyArray_RegisterDataType "PyArray_RegisterDataType") (new_descr)을 호출합니다. 이 호출의 반환값은 데이터 타입을 지정하는 고유한 type_number를 제공하는 정수입니다. 다른 모듈이 이 타입 번호로 데이터 타입을 인식할 수 있도록 모듈에서 이 번호를 저장하고 사용할 수 있게 해야 합니다.

이 API는 본질적으로 스레드 안전하지 않다는 점에 유의하세요. NumPy의 스레드 안전성에 대한 자세한 내용은 [스레드 안전성](../reference/thread_safety.md#thread-safety)를 참고하세요.

### 캐스팅 함수 등록하기

내장(및 다른 사용자 정의) 데이터 타입이 새 데이터 타입으로 자동으로 캐스팅되게 하고 싶을 수 있습니다. 이를 가능하게 하려면 캐스팅의 출발점이 될 데이터 타입에 캐스팅 함수를 등록해야 합니다. 그러려면 지원하려는 변환마다 저수준 캐스팅 함수를 작성한 다음 이 함수들을 데이터 타입 디스크립터에 등록해야 합니다. 저수준 캐스팅 함수의 시그니처는 다음과 같습니다.

**void castfunc(void *from, void *to, [npy_intp](../reference/c-api/dtype.md#c.npy_intp "npy_intp") n, void *fromarr, void *toarr)**
  `n`개의 요소를 한 타입에서(`from`) 다른 타입으로(`to`) 캐스팅합니다. 캐스팅할 데이터는 from이 가리키는, 연속적이고 바이트 순서가 올바르며 정렬된 메모리 덩어리에 있습니다. 캐스팅 결과를 담을 버퍼도 연속적이고 바이트 순서가 올바르며 정렬되어 있습니다. fromarr과 toarr 인수는 요소 크기가 유연한 배열(string, unicode, void)에만 사용해야 합니다.

castfunc의 예는 다음과 같습니다.

```c
static void
double_to_float(double *from, float* to, npy_intp n,
                void* ignore1, void* ignore2) {
    while (n--) {
          (*to++) = (double) *(from++);
    }
}
```

그런 다음 아래 코드로 이를 등록해 double을 float로 변환할 수 있습니다.

```c
doub = PyArray_DescrFromType(NPY_DOUBLE);
PyArray_RegisterCastFunc(doub, NPY_FLOAT,
     (PyArray_VectorUnaryFunc *)double_to_float);
Py_DECREF(doub);
```

### 강제 변환 규칙 등록하기

기본적으로 모든 사용자 정의 데이터 타입은 어떤 내장 데이터 타입으로도 안전하게 캐스팅할 수 있다고 간주되지 않습니다. 또한 내장 데이터 타입도 사용자 정의 데이터 타입으로 안전하게 캐스팅할 수 있다고 간주되지 않습니다. 이 상황은 ufunc이 사용하는 강제 변환 시스템이나 NumPy에서 자동 강제 변환이 일어나는 다른 경우에 사용자 정의 데이터 타입이 참여하는 능력을 제한합니다. 특정 데이터 타입 객체에서 안전하게 캐스팅할 수 있는 데이터 타입을 등록하면 이를 바꿀 수 있습니다. 데이터 타입 객체 from_descr을 타입 번호가 totype_number인 데이터 타입으로 캐스팅할 수 있음을 지정하려면 함수 [`PyArray_RegisterCanCast`](../reference/c-api/array.md#c.PyArray_RegisterCanCast "PyArray_RegisterCanCast") (from_descr, totype_number, scalarkind)를 사용해야 합니다. 스칼라 강제 변환 규칙을 바꾸려는 것이 아니라면 scalarkind 인수에 [`NPY_NOSCALAR`](../reference/c-api/array.md#c.NPY_SCALARKIND.NPY_NOSCALAR "NPY_NOSCALAR")를 사용하세요.

새 데이터 타입이 스칼라 강제 변환 규칙에도 참여할 수 있게 하려면, 데이터 타입 객체의 “.f” 멤버에 scalarkind 함수를 지정해 새 데이터 타입이 어떤 종류의 스칼라로 보여야 하는지를 반환하게 해야 합니다(이 함수에서 스칼라의 값을 사용할 수 있습니다). 그러면 사용자 정의 데이터 타입에서 반환될 수 있는 스칼라 종류마다 캐스팅할 수 있는 데이터 타입을 따로 등록할 수 있습니다. 스칼라 강제 변환 처리를 등록하지 않으면 모든 사용자 정의 데이터 타입은 [`NPY_NOSCALAR`](../reference/c-api/array.md#c.NPY_SCALARKIND.NPY_NOSCALAR "NPY_NOSCALAR")로 간주됩니다.

### ufunc 루프 등록하기

새 데이터 타입의 ndarray에 수학 연산을 매끄럽게 적용할 수 있도록 해당 데이터 타입을 위한 저수준 ufunc 루프를 등록하고 싶을 수도 있습니다. 정확히 같은 arg_types 시그니처로 새 루프를 등록하면 그 데이터 타입에 이전에 등록된 루프가 아무 알림 없이 대체됩니다.

ufunc에 1차원 루프를 등록하려면 먼저 ufunc이 만들어져 있어야 합니다. 그런 다음 루프에 필요한 정보로 [`PyUFunc_RegisterLoopForType`](../reference/c-api/ufunc.md#c.PyUFunc_RegisterLoopForType "PyUFunc_RegisterLoopForType") (…)을 호출합니다. 이 함수의 반환값은 처리가 성공했으면 `0`이고, 성공하지 못했으면 `-1`이며 오류 상태가 설정됩니다.

## C에서 ndarray의 하위 타입 만들기

Python 2.2부터 숨어 있던 덜 쓰이는 기능 하나는 C에서 타입의 서브클래스를 만들 수 있는 기능입니다. 이 기능은 NumPy가 이미 C로 작성되어 있던 Numeric 코드 베이스를 기반으로 삼은 중요한 이유 중 하나입니다. C의 하위 타입은 메모리 관리 면에서 훨씬 더 많은 유연성을 제공합니다. Python의 새 타입을 만드는 방법을 기초적으로만 이해하고 있더라도 C에서 하위 타입을 만드는 것은 어렵지 않습니다. 하나의 부모 타입에서 하위 타입을 만드는 것이 가장 쉽지만, 여러 부모 타입에서 하위 타입을 만드는 것도 가능합니다. C에서의 다중 상속은 일반적으로 Python에서보다 덜 유용한데, Python 하위 타입에는 바이너리 호환되는 메모리 레이아웃을 가져야 한다는 제한이 있기 때문입니다. 아마도 이 때문에 하나의 부모 타입에서 하위 타입을 만드는 것이 조금 더 쉽습니다.

Python 객체에 해당하는 모든 C 구조체는 `PyObject_HEAD`(또는 `PyObject_VAR_HEAD`)로 시작해야 합니다. 마찬가지로 모든 하위 타입은 부모 타입(다중 상속의 경우 모든 부모 타입)과 정확히 같은 메모리 레이아웃으로 시작하는 C 구조체를 가져야 합니다. 그 이유는 Python이 하위 타입 구조체의 멤버에 마치 부모 구조체인 것처럼 접근하려고 할 수 있기 때문입니다(*즉* 주어진 포인터를 부모 구조체에 대한 포인터로 캐스팅한 다음 그 멤버 중 하나를 역참조합니다). 메모리 레이아웃이 호환되지 않으면 이러한 시도는 예측할 수 없는 동작을 일으킵니다(결국 메모리 위반과 프로그램 충돌로 이어집니다).

`PyObject_HEAD`의 요소 중 하나는 타입 객체 구조체에 대한 포인터입니다. 새 Python 타입은 새 타입 객체 구조체를 만들고 타입의 원하는 동작을 설명하는 함수와 포인터로 채워서 만듭니다. 일반적으로 해당 타입의 각 객체에 필요한 인스턴스별 정보를 담기 위해 새 C 구조체도 만듭니다. 예를 들어 [`&PyArray_Type`](../reference/c-api/types-and-structures.md#c.PyArray_Type "PyArray_Type")은 ndarray의 타입 객체 테이블에 대한 포인터이고, [PyArrayObject](../reference/c-api/types-and-structures.md#c.PyArrayObject "PyArrayObject")* 변수는 ndarray의 특정 인스턴스에 대한 포인터입니다(ndarray 구조체의 멤버 중 하나는 다시 타입 객체 테이블 [`&PyArray_Type`](../reference/c-api/types-and-structures.md#c.PyArray_Type "PyArray_Type")에 대한 포인터입니다). 마지막으로 모든 새 Python 타입에 대해 `PyType_Ready` (<pointer_to_type_object>)를 호출해야 합니다.

### 하위 타입 만들기

하위 타입을 만들려면 비슷한 절차를 따라야 하지만, 동작이 다른 부분에만 타입 객체 구조체의 새 항목이 필요합니다. 다른 모든 항목은 NULL이어도 되며, `PyType_Ready`가 부모 타입의 적절한 함수로 채웁니다. 구체적으로 C에서 하위 타입을 만들려면 다음 단계를 따르세요.

1. 필요하면 타입의 각 인스턴스를 처리할 새 C 구조체를 만듭니다. 일반적인 C 구조체는 다음과 같습니다.

   ```c
   typedef _new_struct {
       PyArrayObject base;
       /* new things here */
   } NewArrayObject;
   ```

   새 타입 인스턴스의 바이너리 레이아웃이 PyArrayObject와 동일하도록 전체 PyArrayObject가 첫 번째 항목으로 사용된다는 점에 주목하세요.
2. 새 Python 타입 객체 구조체를 기본 동작을 재정의할 새 함수에 대한 포인터로 채우고, 그대로 유지해야 하는 함수는 채우지 않은 채(또는 NULL로) 둡니다. tp_name 요소는 달라야 합니다.
3. 새 타입 객체 구조체의 tp_base 멤버를 (주) 부모 타입 객체에 대한 포인터로 채웁니다. 다중 상속의 경우 tp_bases 멤버도 모든 부모 객체를 상속을 정의하는 데 사용해야 할 순서대로 담은 튜플로 채웁니다. 다중 상속이 올바르게 동작하려면 모든 부모 타입이 같은 C 구조체를 가져야 한다는 점을 기억하세요.
4. `PyType_Ready` (<pointer_to_new_type>)를 호출합니다. 이 함수가 음수를 반환하면 실패가 발생한 것이며 타입은 초기화되지 않습니다. 그렇지 않으면 타입을 사용할 준비가 된 것입니다. 일반적으로 Python에서 접근할 수 있도록 새 타입에 대한 참조를 모듈 딕셔너리에 넣는 것이 중요합니다.

C에서 하위 타입을 만드는 방법에 대한 자세한 정보는 PEP 253(<https://www.python.org/dev/peps/pep-0253> 에서 볼 수 있습니다)을 읽어 알 수 있습니다.

### ndarray 하위 타입의 고유 기능

배열은 하위 타입과 기본 ndarray 타입의 상호 운용을 돕기 위해 몇 가지 특수 메서드와 어트리뷰트를 사용합니다.

#### __array_finalize__ 메서드

**ndarray.__array_finalize__**
  ndarray의 여러 배열 생성 함수에서는 생성할 특정 하위 타입을 지정할 수 있습니다. 이를 통해 많은 루틴에서 하위 타입을 매끄럽게 처리할 수 있습니다. 그러나 하위 타입이 이런 방식으로 생성될 때는 __new__ 메서드도 __init__ 메서드도 호출되지 않습니다. 대신 하위 타입이 할당되고 적절한 인스턴스 구조체 멤버가 채워집니다. 마지막으로 객체 딕셔너리에서 [`__array_finalize__`](../reference/arrays.classes.md#numpy.class.__array_finalize__ "numpy.class.__array_finalize__") 어트리뷰트를 찾습니다. 이 어트리뷰트가 있고 None이 아니면, [`PyArray_FinalizeFunc`](../reference/c-api/array.md#c.PyArray_FinalizeFunc "PyArray_FinalizeFunc")에 대한 포인터를 담은 `PyCapsule`이거나 단일 인수(None일 수 있음)를 받는 메서드일 수 있습니다.

  [`__array_finalize__`](../reference/arrays.classes.md#numpy.class.__array_finalize__ "numpy.class.__array_finalize__") 어트리뷰트가 `PyCapsule`이면 포인터는 다음 시그니처를 가진 함수에 대한 포인터여야 합니다.

  ```c
  (int) (PyArrayObject *, PyObject *)
  ```

  첫 번째 인수는 새로 생성된 하위 타입입니다. 두 번째 인수는 (NULL이 아니면) “부모” 배열입니다(슬라이싱이나 부모를 명확히 구별할 수 있는 다른 연산으로 배열이 생성된 경우). 이 루틴은 원하는 것은 무엇이든 할 수 있습니다. 오류 시에는 -1을, 그렇지 않으면 0을 반환해야 합니다.

  [`__array_finalize__`](../reference/arrays.classes.md#numpy.class.__array_finalize__ "numpy.class.__array_finalize__") 어트리뷰트가 None도 아니고 `PyCapsule`도 아니면, 부모 배열을 인수로 받고(부모가 없으면 None일 수 있음) 아무것도 반환하지 않는 Python 메서드여야 합니다. 이 메서드에서 발생한 오류는 포착되어 처리됩니다.

#### __array_priority__ 어트리뷰트

**ndarray.__array_priority__**
  이 어트리뷰트를 사용하면 둘 이상의 하위 타입이 관련된 연산에서 어떤 하위 타입을 “기본”으로 간주할지를 간단하면서도 유연하게 결정할 수 있습니다. 서로 다른 하위 타입이 사용되는 연산에서는 [`__array_priority__`](../reference/arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__") 어트리뷰트가 가장 큰 하위 타입이 출력의 하위 타입을 결정합니다. 두 하위 타입의 [`__array_priority__`](../reference/arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__")가 같으면 첫 번째 인수의 하위 타입이 출력을 결정합니다. 기본 [`__array_priority__`](../reference/arrays.classes.md#numpy.class.__array_priority__ "numpy.class.__array_priority__") 어트리뷰트는 기본 ndarray 타입에 대해서는 0.0을, 하위 타입에 대해서는 1.0을 반환합니다. 이 어트리뷰트는 ndarray의 하위 타입이 아닌 객체도 정의할 수 있으며, 반환 출력에 대해 어떤 [`__array_wrap__`](../reference/arrays.classes.md#numpy.class.__array_wrap__ "numpy.class.__array_wrap__") 메서드를 호출할지 결정하는 데 사용할 수 있습니다.

#### __array_wrap__ 메서드

**ndarray.__array_wrap__**
  모든 클래스나 타입은 이 메서드를 정의할 수 있으며, 이 메서드는 ndarray 인수를 받아 해당 타입의 인스턴스를 반환해야 합니다. 이는 [`__array__`](../reference/arrays.classes.md#numpy.class.__array__ "numpy.class.__array__") 메서드의 반대라고 볼 수 있습니다. ufunc(및 다른 NumPy 함수)은 다른 객체가 통과할 수 있도록 이 메서드를 사용합니다. Python >2.4에서는 ndarray에만 동작하는 함수를 [`__array__`](../reference/arrays.classes.md#numpy.class.__array__ "numpy.class.__array__")와 [`__array_wrap__`](../reference/arrays.classes.md#numpy.class.__array_wrap__ "numpy.class.__array_wrap__") 메서드를 가진 모든 타입에 동작하는 함수로 변환하는 데코레이터를 작성하는 데에도 사용할 수 있습니다.
