<!-- 원문: https://numpy.org/doc/stable/reference/c-api/ufunc.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# ufunc API

## 상수

`UFUNC_{THING}_{ERR}`

> 사용 중단되었습니다. 대신 `NPY_{THING}_{ERR}`를 사용하세요.
>
> **UFUNC_FPE_DIVIDEBYZERO**
>
> **UFUNC_FPE_OVERFLOW**
>
> **UFUNC_FPE_UNDERFLOW**
>
> **UFUNC_FPE_INVALID**

**`PyUFunc_{VALUE}`**
  **PyUFunc_One**

  **PyUFunc_Zero**

  **PyUFunc_MinusOne**

  **PyUFunc_ReorderableNone**

  **PyUFunc_None**

  **PyUFunc_IdentityValue**

## 매크로

**NPY_LOOP_BEGIN_THREADS**
  유니버설 함수 코드에서 loop->obj가 참이 아닐 때만(*즉* OBJECT 배열 루프가 아닐 때만) Python GIL을 해제하는 데 사용합니다. 변수 선언 영역에서 [`NPY_BEGIN_THREADS_DEF`](array.md#c.NPY_BEGIN_THREADS_DEF "NPY_BEGIN_THREADS_DEF")를 사용해야 합니다.

**NPY_LOOP_END_THREADS**
  유니버설 함수 코드에서 (loop->obj가 참이 아니어서) Python GIL이 해제된 경우 이를 다시 획득하는 데 사용합니다.

## 타입

**type PyUFuncGenericFunction**
  하위 (요소별) 함수를 \(N\)번 실제로 구현하는, 다음 시그니처를 가진 함수에 대한 포인터입니다.

  **void loopfunc(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *data)**
    **매개변수:**
      - **args** – 입력 및 출력 배열의 실제 데이터에 대한 포인터의 배열입니다. 입력 인수가 먼저 주어지고 출력 인수가 뒤따릅니다.
      - **dimensions** – 이 함수가 순회하는 차원의 크기에 대한 포인터입니다.
      - **steps** – 각 입력 및 출력 인수에 대해, 이 차원의 다음 요소로 가기 위해 건너뛰어야 하는 바이트 수에 대한 포인터입니다.
      - **data** –

        ufunc과 함께 저장할 수 있고 호출될 때 전달되는 임의의 데이터(추가 인수, 함수 이름 *등*)입니다. `NULL`일 수 있습니다.

        버전 1.23.0에서 변경: `NULL` 값의 배열뿐 아니라 `NULL` *data*도 받아들입니다.

    다음은 double을 더해 double을 반환하도록 특수화된 func의 예입니다.

    ```c
    static void
    double_add(char **args,
               npy_intp const *dimensions,
               npy_intp const *steps,
               void *extra)
    {
        npy_intp i;
        npy_intp is1 = steps[0], is2 = steps[1];
        npy_intp os = steps[2], n = dimensions[0];
        char *i1 = args[0], *i2 = args[1], *op = args[2];
        for (i = 0; i < n; i++) {
            *((double *)op) = *((double *)i1) +
                              *((double *)i2);
            i1 += is1;
            i2 += is2;
            op += os;
         }
    }
    ```

## 함수

**PyObject *PyUFunc_FromFuncAndData([PyUFuncGenericFunction](#c.PyUFuncGenericFunction "PyUFuncGenericFunction") *func, void *const *data, const char *types, int ntypes, int nin, int nout, int identity, const char *name, const char *doc, int unused)**
  필요한 변수들로 새로운 브로드캐스팅 유니버설 함수를 만듭니다. 각 ufunc은 요소별 연산이라는 개념을 중심으로 만들어집니다. 각 ufunc 객체에는 지원하는 각 타입의 기본 기능을 구현하는 1차원 루프에 대한 포인터가 들어 있습니다.

  참고

  [`PyUFunc_FromFuncAndData`](#c.PyUFunc_FromFuncAndData "PyUFunc_FromFuncAndData")는 *func*, *data*, *types*, *name*, *doc* 인수를 복사하지 않습니다. 호출자는 ufunc 객체가 살아 있는 동안 이 배열들이 사용하는 메모리가 해제되지 않도록 해야 합니다.

  **매개변수:**
    - **func** – *ntypes*개의 [`PyUFuncGenericFunction`](#c.PyUFuncGenericFunction "PyUFuncGenericFunction") 요소를 담은 배열을 가리켜야 합니다.
    - **data** – `NULL`이거나 크기가 *ntypes*인 배열에 대한 포인터여야 합니다. 이 배열에는 func 배열의 대응하는 루프 함수에 전달할 임의의 추가 데이터를 `NULL`을 포함해 담을 수 있습니다.
    - **types** –

      `func` 배열의 대응하는 함수가 받아들이는 [`numpy.dtype.num`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.num.html#numpy.dtype.num "(numpyref에서)")(내장 타입만)을 인코딩한, 길이가 `(nin + nout) * ntypes`인 `char` 배열입니다. 예를 들어 `ntypes`가 3이고 `nin`이 2, `nout`이 1인 비교 ufunc에서 첫 번째 함수가 [`numpy.int32`](../arrays.scalars.md#numpy.int32 "numpy.int32")를, 두 번째 함수가 [`numpy.int64`](../arrays.scalars.md#numpy.int64 "numpy.int64")를 받아들이고 둘 다 [`numpy.bool_`](../arrays.scalars.md#numpy.bool_ "numpy.bool_")을 반환한다면, `NPY_INT32`는 5, `NPY_INT64`는 7, `NPY_BOOL`은 0이므로 `types`는 `(char[]) {5, 5, 0, 7, 7, 0}`입니다.

      원하면 비트 폭 이름(예: [`NPY_INT32`](dtype.md#c.NPY_TYPES.NPY_INT32 "NPY_INT32"), [`NPY_COMPLEX128`](dtype.md#c.NPY_TYPES.NPY_COMPLEX128 "NPY_COMPLEX128") )도 사용할 수 있습니다.

      런타임에 [타입 캐스팅 규칙](../../user/basics.ufuncs.md#ufuncs-casting)을 사용하여, 제공된 입력/출력으로 호출할 수 있는 첫 번째 `func`를 찾습니다.
    - **ntypes** – ufunc이 구현한, 데이터 타입별 함수의 개수입니다.
    - **nin** – 이 연산의 입력 수입니다.
    - **nout** – 출력의 수입니다.
    - **identity** – [`PyUFunc_One`](#c.PyUFunc_One "PyUFunc_One"), [`PyUFunc_Zero`](#c.PyUFunc_Zero "PyUFunc_Zero"), [`PyUFunc_MinusOne`](#c.PyUFunc_MinusOne "PyUFunc_MinusOne"), [`PyUFunc_None`](#c.PyUFunc_None "PyUFunc_None") 중 하나입니다. ufunc의 reduce 메서드에 빈 배열이 전달되었을 때 무엇을 반환해야 하는지 지정합니다. 특수 값 [`PyUFunc_IdentityValue`](#c.PyUFunc_IdentityValue "PyUFunc_IdentityValue")는 임의의 Python 객체를 항등원으로 사용할 수 있도록 [`PyUFunc_FromFuncAndDataAndSignatureAndIdentity`](#c.PyUFunc_FromFuncAndDataAndSignatureAndIdentity "PyUFunc_FromFuncAndDataAndSignatureAndIdentity") 메서드에서만 사용할 수 있습니다.
    - **name** – `NULL`로 끝나는 문자열로 된 ufunc의 이름입니다. 이름을 ‘add’ 또는 ‘multiply’로 지정하면, dtype이 주어지지 않은 정수 타입 축소에 대해 특별한 동작이 활성화됩니다. 입력 타입이 [`numpy.int_`](../arrays.scalars.md#numpy.int_ "numpy.int_") 데이터 타입의 크기보다 작은 정수(또는 불리언) 데이터 타입이면 내부적으로 [`numpy.int_`](../arrays.scalars.md#numpy.int_ "numpy.int_")(또는 [`numpy.uint`](../arrays.scalars.md#numpy.uint "numpy.uint")) 데이터 타입으로 업캐스팅됩니다.
    - **doc** – ufunc과 함께 저장할 문서 문자열을 전달할 수 있게 합니다. 문서 문자열에는 함수 이름이나 호출 시그니처를 포함해서는 안 됩니다. 이는 객체로부터 동적으로 결정되며 ufunc의 **__doc__** 어트리뷰트에 접근할 때 사용할 수 있기 때문입니다.
    - **unused** – 사용되지 않으며, C-API의 하위 호환성을 위해 존재합니다.

**PyObject *PyUFunc_FromFuncAndDataAndSignature([PyUFuncGenericFunction](#c.PyUFuncGenericFunction "PyUFuncGenericFunction") *func, void *const *data, const char *types, int ntypes, int nin, int nout, int identity, const char *name, const char *doc, int unused, const char *signature)**
  이 함수는 위의 PyUFunc_FromFuncAndData와 매우 비슷하지만, [일반화된 유니버설 함수](generalized-ufuncs.md#c-api-generalized-ufuncs)를 정의하기 위한 *signature* 인수가 추가로 있습니다. ufunc이 요소별 연산을 중심으로 만들어지는 것과 비슷하게, gufunc은 부분 배열별 연산을 중심으로 만들어지며 [시그니처](generalized-ufuncs.md#details-of-signature)가 연산할 부분 배열을 정의합니다.

  **매개변수:**
    - **signature** – 새 gufunc의 시그니처입니다. 이를 NULL로 설정하면 PyUFunc_FromFuncAndData를 호출하는 것과 동등합니다. 문자열의 사본이 만들어지므로 전달한 버퍼는 해제해도 됩니다.

**PyObject *PyUFunc_FromFuncAndDataAndSignatureAndIdentity([PyUFuncGenericFunction](#c.PyUFuncGenericFunction "PyUFuncGenericFunction") *func, void data, char *types, int ntypes, int nin, int nout, int identity, char *name, char *doc, int unused, char *signature, PyObject *identity_value)**
  이 함수는 위의 [`PyUFunc_FromFuncAndDataAndSignature`](#c.PyUFunc_FromFuncAndDataAndSignature "PyUFunc_FromFuncAndDataAndSignature")와 매우 비슷하지만, `identity`로 `PyUFunc_IdentityValue`가 전달될 때 ufunc의 임의의 항등원을 정의하기 위한 *identity_value* 인수가 추가로 있습니다.

  **매개변수:**
    - **identity_value** – 새 gufunc의 항등원입니다. `identity` 인수가 `PyUFunc_IdentityValue`가 아니면 `NULL`로 전달해야 합니다. 이를 NULL로 설정하면 PyUFunc_FromFuncAndDataAndSignature를 호출하는 것과 동등합니다.

**int PyUFunc_RegisterLoopForType([PyUFuncObject](types-and-structures.md#c.PyUFuncObject "PyUFuncObject") *ufunc, int usertype, [PyUFuncGenericFunction](#c.PyUFuncGenericFunction "PyUFuncGenericFunction") function, int *arg_types, void *data)**
  이 함수를 사용하면 이미 만들어진 ufunc에 1차원 루프를 등록하여, 입력 인수 중 하나라도 사용자 정의 데이터 타입인 상태로 ufunc이 호출될 때마다 그 루프가 사용되게 할 수 있습니다. 이는 ufunc이 내장 데이터 타입에서 동작하게 하는 데 필요합니다. 데이터 타입은 미리 numpy 시스템에 등록되어 있어야 합니다. 루프는 *function*으로 전달합니다. 이 루프는 임의의 데이터를 받을 수 있으며, 이 데이터는 *data*로 전달해야 합니다. 루프에 필요한 데이터 타입은 *arg_types*로 전달하며, 이는 크기가 적어도 ufunc->nargs인 메모리에 대한 포인터여야 합니다.

**int PyUFunc_RegisterLoopForDescr([PyUFuncObject](types-and-structures.md#c.PyUFuncObject "PyUFuncObject") *ufunc, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") *userdtype, [PyUFuncGenericFunction](#c.PyUFuncGenericFunction "PyUFuncGenericFunction") function, [PyArray_Descr](types-and-structures.md#c.PyArray_Descr "PyArray_Descr") arg_dtypes, void *data)**
  이 함수는 위의 PyUFunc_RegisterLoopForType처럼 동작하지만, dtype 타입 번호 값 대신 PyArray_Descr 객체를 사용하여 1차원 루프를 등록할 수 있습니다. 따라서 스칼라 데이터 타입 대신 구조화된 배열 데이터 dtype과 사용자 정의 데이터 타입에 대해 1차원 루프를 등록할 수 있습니다.

**int PyUFunc_ReplaceLoopBySignature([PyUFuncObject](types-and-structures.md#c.PyUFuncObject "PyUFuncObject") *ufunc, [PyUFuncGenericFunction](#c.PyUFuncGenericFunction "PyUFuncGenericFunction") newfunc, int *signature, [PyUFuncGenericFunction](#c.PyUFuncGenericFunction "PyUFuncGenericFunction") *oldfunc)**
  이미 만들어진 *ufunc*에서 주어진 *signature*와 일치하는 1차원 루프를 새 1차원 루프 newfunc으로 바꿉니다. 이전 1차원 루프 함수는 *oldfunc*에 반환합니다. 성공하면 0을, 실패하면 -1을 반환합니다. 이 함수는 내장 타입에서만 동작합니다(사용자 정의 타입에는 [`PyUFunc_RegisterLoopForType`](#c.PyUFunc_RegisterLoopForType "PyUFunc_RegisterLoopForType")을 사용하세요). 시그니처는 1차원 루프가 가정하는 입력과 그 뒤의 출력을 나타내는 데이터 타입 번호의 배열입니다.

**void PyUFunc_clearfperr()**
  IEEE 오류 플래그를 지웁니다.

## 일반 함수

모든 ufunc의 핵심에는 지원하는 각 타입의 기본 기능을 정의하는 타입별 함수 모음이 있습니다. 이 함수들은 하위 함수를 \(N\geq1\)번 평가해야 합니다. 계산 중에 사용할 수 있는 추가 데이터를 전달할 수 있습니다. 이 기능 덕분에 몇 가지 일반 함수를 이러한 기본 루프 함수로 사용할 수 있습니다. 일반 함수에는 변수가 올바른 위치를 가리키게 하고 함수 호출을 준비하는 데 필요한 모든 코드가 들어 있습니다. 일반 함수는 실제로 호출할 함수가 추가 데이터로 전달된다고 가정하고 올바른 값으로 그 함수를 호출합니다. 이 함수들은 모두 PyUFuncObject 구조체의 functions 멤버에 저장되는 함수 배열에 직접 넣기에 적합합니다.

**void PyUFunc_f_f_As_d_d(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_d_d(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_f_f(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_g_g(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_F_F_As_D_D(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_F_F(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_D_D(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_G_G(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_e_e(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_e_e_As_f_f(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_e_e_As_d_d(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**
  입력 인수 하나를 받아 출력 하나를 반환하는 함수를 호출하여 각 계산을 수행하는 ufunc용의 타입별 핵심 1차원 함수입니다. 이 함수는 `func`로 전달됩니다. 문자는 지원하는 데이터 타입의 dtypechar에 해당합니다( `e` - half, `f` - float, `d` - double, `g` - long double, `F` - cfloat, `D` - cdouble, `G` - clongdouble). 인수 *func*는 같은 시그니처를 지원해야 합니다. _As_X_X 변형은 한 데이터 타입의 ndarray를 가정하지만, 다른 데이터 타입을 받는 하위 함수를 사용하기 위해 값을 캐스팅합니다. 따라서 [`PyUFunc_f_f_As_d_d`](#c.PyUFunc_f_f_As_d_d "PyUFunc_f_f_As_d_d")는 데이터 타입이 [`NPY_FLOAT`](dtype.md#c.NPY_TYPES.NPY_FLOAT "NPY_FLOAT")인 ndarray를 사용하지만, double을 받아 double을 반환하는 C 함수를 호출합니다.

**void PyUFunc_ff_f_As_dd_d(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_ff_f(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_dd_d(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_gg_g(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_FF_F_As_DD_D(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_DD_D(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_FF_F(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_GG_G(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_ee_e(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_ee_e_As_ff_f(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_ee_e_As_dd_d(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**
  입력 인수 두 개를 받아 출력 하나를 반환하는 함수를 호출하여 각 계산을 수행하는 ufunc용의 타입별 핵심 1차원 함수입니다. 호출할 하위 함수는 *func*로 전달됩니다. 문자는 범용 함수가 지원하는 특정 데이터 타입의 dtypechar에 해당합니다. 인수 `func`는 대응하는 시그니처를 지원해야 합니다. `_As_XX_X` 변형은 한 데이터 타입의 ndarray를 가정하지만, 다른 데이터 타입을 받는 하위 함수를 사용하기 위해 루프를 반복할 때마다 값을 캐스팅합니다.

**void PyUFunc_O_O(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**

**void PyUFunc_OO_O(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**
  [`NPY_OBJECT`](dtype.md#c.NPY_TYPES.NPY_OBJECT "NPY_OBJECT") 데이터 타입용의, 입력 하나와 출력 하나 및 입력 두 개와 출력 하나인 핵심 1차원 함수입니다. 이 함수들은 참조 횟수 문제를 처리하고 오류가 발생하면 일찍 반환합니다. 실제로 호출할 함수는 *func*이며, [`PyUFunc_O_O`](#c.PyUFunc_O_O "PyUFunc_O_O")의 경우 시그니처가 `(PyObject*) (PyObject*)`인 호출을, [`PyUFunc_OO_O`](#c.PyUFunc_OO_O "PyUFunc_OO_O")의 경우 `(PyObject*)(PyObject *, PyObject *)`인 호출을 받아들여야 합니다.

**void PyUFunc_O_O_method(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**
  이 범용 1차원 핵심 함수는 *func*가 입력 객체의 메서드를 나타내는 문자열이라고 가정합니다. 루프를 반복할 때마다 배열에서 Python 객체를 추출하고 그 *func* 메서드를 호출하여 결과를 출력 배열에 반환합니다.

**void PyUFunc_OO_O_method(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**
  이 범용 1차원 핵심 함수는 *func*가 인수 하나를 받는 입력 객체의 메서드를 나타내는 문자열이라고 가정합니다. *args*의 첫 번째 인수는 함수가 호출되는 메서드이고, *args*의 두 번째 인수는 함수에 전달되는 인수입니다. 함수의 출력은 *args*의 세 번째 항목에 저장됩니다.

**void PyUFunc_On_Om(char args, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *dimensions, [npy_intp](dtype.md#c.npy_intp "npy_intp") const *steps, void *func)**
  umath.frompyfunc(function, nin, nout)으로 만든 동적 ufunc에서 사용하는 1차원 핵심 함수입니다. 이 경우 *func*는 다음과 같이 정의된 [`PyUFunc_PyFuncData`](#c.PyUFunc_On_Om.PyUFunc_PyFuncData "PyUFunc_PyFuncData") 구조체에 대한 포인터입니다.

  **type PyUFunc_PyFuncData**
    ```c
    typedef struct {
        int nin;
        int nout;
        PyObject *callable;
    } PyUFunc_PyFuncData;
    ```

  루프를 반복할 때마다 *nin*개의 입력 객체를 해당 객체 배열에서 추출하여 인수 튜플에 넣고, 입력 인수로 Python *callable*을 호출한 다음, nout개의 출력을 해당 객체 배열에 넣습니다.

## API 임포트하기

**PY_UFUNC_UNIQUE_SYMBOL**

**NO_IMPORT_UFUNC**

**int PyUFunc_ImportUFuncAPI(void)**
  UFunc C-API가 임포트되어 사용할 수 있는 상태임을 보장합니다. 성공하면 `0`을 반환하고, NumPy를 임포트할 수 없으면 오류를 설정하고 `-1`을 반환합니다. 모듈 초기화 시 한 번 호출하는 것이 바람직하지만, 여러 번 호출하더라도 이 함수는 매우 가볍습니다.

  버전 2.0에 추가: 이 함수는 주로 `PyUFunc_API == NULL`인지 확인하므로, 원한다면 직접 백포트할 수 있습니다.

**import_ufunc(void)**
  이는 배열 C-API에 접근하는 것과 정확히 같은 방식으로 확장 모듈에서 ufunc C-API에 접근하기 위한 상수와 함수입니다. `import_ufunc` () 함수는 (확장 모듈의 초기화 서브루틴에서) 항상 호출해야 합니다. 확장 모듈이 한 파일로 되어 있다면 그것만으로 충분합니다. 나머지 두 상수는 확장 모듈이 여러 파일을 사용하는 경우에 유용합니다. 그 경우 [`PY_UFUNC_UNIQUE_SYMBOL`](#c.PY_UFUNC_UNIQUE_SYMBOL "PY_UFUNC_UNIQUE_SYMBOL")을 코드에서 고유한 이름으로 정의한 다음, 모듈 초기화 함수가 들어 있지 않지만 UFUNC API에 접근해야 하는 소스 파일에서 [`PY_UFUNC_UNIQUE_SYMBOL`](#c.PY_UFUNC_UNIQUE_SYMBOL "PY_UFUNC_UNIQUE_SYMBOL")을 앞에서 사용한 것과 같은 이름으로 정의하고 [`NO_IMPORT_UFUNC`](#c.NO_IMPORT_UFUNC "NO_IMPORT_UFUNC")도 정의하세요.

  C-API는 실제로 함수 포인터의 배열입니다. 이 배열은 import_ufunc이 만들며, 전역 변수가 이 배열을 가리킵니다. 전역 변수는 [`PY_UFUNC_UNIQUE_SYMBOL`](#c.PY_UFUNC_UNIQUE_SYMBOL "PY_UFUNC_UNIQUE_SYMBOL")과 [`NO_IMPORT_UFUNC`](#c.NO_IMPORT_UFUNC "NO_IMPORT_UFUNC")의 상태에 따라 정적으로 정의되거나 다른 파일에서 볼 수 있게 됩니다.
