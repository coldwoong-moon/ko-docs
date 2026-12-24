<!-- 원문: https://numpy.org/doc/stable/user/c-info.how-to-extend.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy를 확장하는 방법

정적이고 반복적인 것은 지루합니다. 동적이고

무작위적인 것은 혼란스럽습니다. 그 사이에 예술이 있습니다.

— *John A. Locke*

과학은 미분 방정식입니다. 종교는 경계 조건입니다.

— *Alan Turing*

## 확장 모듈 작성하기

ndarray 객체는 Python에서 빠른 계산을 할 수 있도록 설계되었지만, 범용으로 매우 다양한 계산 요구를 충족하도록 설계되기도 했습니다. 따라서 절대적인 속도가 필수적이라면, 애플리케이션과 하드웨어에 맞춰 잘 만든 컴파일된 루프를 대신할 것은 없습니다. 이것이 numpy에 f2py가 포함된 이유 중 하나로, (간단한) C/C++ 코드와 (임의의) Fortran 코드를 Python에 직접 연결하는 사용하기 쉬운 메커니즘을 제공하기 위한 것입니다. 이 메커니즘을 사용하고 개선하기를 권합니다. 이 절의 목적은 이 도구를 문서화하는 것이 아니라, 이 도구가 의존하는 확장 모듈 작성의 더 기본적인 단계를 문서화하는 것입니다.

확장 모듈을 작성하고 컴파일해 Python 경로(sys.path)의 어딘가에 설치하면, 표준 Python 파일인 것처럼 코드를 Python으로 임포트할 수 있습니다. 여기에는 C 코드로 정의되고 컴파일된 객체와 메서드가 들어 있습니다. Python에서 이를 수행하는 기본 단계는 잘 문서화되어 있으며, 자세한 정보는 온라인 [www.python.org](https://www.python.org) 에서 볼 수 있는 Python 자체 문서에서 찾을 수 있습니다.

Python C-API 외에도 C 수준에서 정교한 조작을 할 수 있게 해 주는 완전하고 풍부한 NumPy용 C-API가 있습니다. 그러나 대부분의 애플리케이션에서는 보통 몇 가지 API 호출만 사용합니다. 예를 들어 다른 계산 루틴에 전달하기 위해 메모리에 대한 포인터와 형상 정보만 추출하면 되는 경우에는, 배열과 비슷한 새 타입을 만들거나 ndarray에 새 데이터 타입을 추가하려는 경우와는 매우 다른 호출을 사용하게 됩니다. 이 장에서는 가장 흔히 사용되는 API 호출과 매크로를 문서화합니다.

## 필수 서브루틴

Python이 C 코드를 확장 모듈로 사용하려면 C 코드에 반드시 정의해야 하는 함수가 정확히 하나 있습니다. 이 함수의 이름은 init{name}이어야 하며, 여기서 {name}은 Python에서의 모듈 이름입니다. 이 함수는 루틴 외부의 코드에서 볼 수 있도록 선언해야 합니다. 이 서브루틴에는 원하는 메서드와 상수를 추가하는 것 외에도, 필요한 C-API에 따라 `import_array()` 및/또는 `import_ufunc()` 같은 호출이 있어야 합니다. 이 명령을 넣는 것을 잊으면 C-API 서브루틴이 실제로 호출되는 즉시 보기 싫은 세그멘테이션 오류(충돌)로 나타납니다. 실제로 하나의 파일에 여러 init{name} 함수를 둘 수 있으며, 이 경우 그 파일은 여러 모듈을 정의합니다. 그러나 이것이 올바르게 동작하게 하려면 몇 가지 요령이 필요하며 여기서는 다루지 않습니다.

최소한의 `init{name}` 메서드는 다음과 같습니다.

```c
PyMODINIT_FUNC
init{name}(void)
{
   (void)Py_InitModule({name}, mymethods);
   import_array();
}
```

mymethods는 메서드 이름, 실제 C 함수, 메서드가 키워드 인수를 사용하는지 여부를 나타내는 변수, 독스트링을 담은 PyMethodDef 구조체의 배열(보통 정적으로 선언)이어야 합니다. 이들은 다음 절에서 설명합니다. 모듈에 상수를 추가하려면 Py_InitModule의 반환값인 모듈 객체를 저장합니다. 모듈에 항목을 추가하는 가장 일반적인 방법은 PyModule_GetDict(module)로 모듈 딕셔너리를 얻는 것입니다. 모듈 딕셔너리가 있으면 원하는 무엇이든 모듈에 수동으로 추가할 수 있습니다. 모듈에 객체를 추가하는 더 쉬운 방법은 모듈 딕셔너리를 따로 추출할 필요가 없는 세 가지 추가 Python C-API 호출 중 하나를 사용하는 것입니다. 이들은 Python 문서에 설명되어 있지만 편의를 위해 여기에 다시 적습니다.

**int PyModule_AddObject(PyObject *module, char *name, PyObject *value)**

**int PyModule_AddIntConstant(PyObject *module, char *name, long value)**

**int PyModule_AddStringConstant(PyObject *module, char *name, char *value)**
  이 세 함수는 모두 *module* 객체(Py_InitModule의 반환값)를 필요로 합니다. *name*은 모듈에서 값에 이름을 붙이는 문자열입니다. 어떤 함수를 호출하느냐에 따라 *value* 인수는 일반 객체([`PyModule_AddObject`](#c.PyModule_AddObject "PyModule_AddObject")는 이에 대한 참조를 가로챕니다), 정수 상수 또는 문자열 상수입니다.

## 함수 정의하기

Py_InitModule 함수에 전달되는 두 번째 인수는 모듈에서 함수를 쉽게 정의할 수 있게 해 주는 구조체입니다. 위의 예에서 mymethods 구조체는 파일의 앞부분(보통 init{name} 서브루틴 바로 앞)에 다음과 같이 정의되었을 것입니다.

```c
static PyMethodDef mymethods[] = {
    { nokeywordfunc,nokeyword_cfunc,
      METH_VARARGS,
      Doc string},
    { keywordfunc, keyword_cfunc,
      METH_VARARGS|METH_KEYWORDS,
      Doc string},
    {NULL, NULL, 0, NULL} /* Sentinel */
}
```

mymethods 배열의 각 항목은 1) Python 이름, 2) 함수를 구현하는 C 함수, 3) 이 함수가 키워드를 받는지 여부를 나타내는 플래그, 4) 함수의 독스트링을 담은 `PyMethodDef` 구조체입니다. 이 테이블에 항목을 더 추가하여 하나의 모듈에 함수를 몇 개든 정의할 수 있습니다. 마지막 항목은 표시와 같이 모두 NULL이어서 센티널 역할을 해야 합니다. Python은 이 항목을 찾아 모듈의 모든 함수가 정의되었음을 알게 됩니다.

확장 모듈을 완성하기 위해 마지막으로 해야 할 일은 원하는 기능을 수행하는 코드를 실제로 작성하는 것입니다. 함수에는 키워드 인수를 받지 않는 것과 받는 것, 두 종류가 있습니다.

### 키워드 인수가 없는 함수

키워드 인수를 받지 않는 함수는 다음과 같이 작성해야 합니다.

```c
static PyObject*
nokeyword_cfunc (PyObject *dummy, PyObject *args)
{
    /* convert Python arguments */
    /* do function */
    /* return something */
}
```

dummy 인수는 이 맥락에서 사용되지 않으며 무시해도 안전합니다. *args* 인수에는 함수에 전달된 모든 인수가 튜플로 들어 있습니다. 이 시점에서 무엇이든 할 수 있지만, 입력 인수를 관리하는 가장 쉬운 방법은 보통 `PyArg_ParseTuple` (args, format_string, addresses_to_C_variables…) 또는 `PyArg_UnpackTuple` (tuple, “name”, min, max, …)을 호출하는 것입니다. 첫 번째 함수의 사용법은 Python C-API 레퍼런스 매뉴얼의 5.5절(인수 구문 분석과 값 만들기)에 잘 설명되어 있습니다. 특히 변환 함수를 사용해 Python 객체와 C 객체 사이를 오가는 “O&” 형식에 주의를 기울여야 합니다. 다른 모든 형식 함수는 (대부분) 이 일반 규칙의 특수한 경우로 생각할 수 있습니다. NumPy C-API에는 유용할 수 있는 변환 함수가 여럿 정의되어 있습니다. 특히 [`PyArray_DescrConverter`](../reference/c-api/array.md#c.PyArray_DescrConverter "PyArray_DescrConverter") 함수는 임의의 데이터 타입 지정을 지원하는 데 매우 유용합니다. 이 함수는 유효한 모든 데이터 타입 Python 객체를 [PyArray_Descr](../reference/c-api/types-and-structures.md#c.PyArray_Descr "PyArray_Descr")* 객체로 변환합니다. 채워야 할 C 변수의 주소를 전달하는 것을 잊지 마세요.

NumPy 소스 코드 곳곳에 `PyArg_ParseTuple` 사용법의 예가 많이 있습니다. 표준 사용법은 다음과 같습니다.

```c
PyObject *input;
PyArray_Descr *dtype;
if (!PyArg_ParseTuple(args, "OO&", &input,
                      PyArray_DescrConverter,
                      &dtype)) return NULL;
```

“O” 형식 문자열을 사용하면 객체에 대한 *빌린* 참조를 얻는다는 점을 명심해야 합니다. 그러나 변환 함수는 보통 어떤 형태로든 메모리 처리가 필요합니다. 이 예에서 변환이 성공하면 *dtype*은 [PyArray_Descr](../reference/c-api/types-and-structures.md#c.PyArray_Descr "PyArray_Descr")* 객체에 대한 새 참조를 갖고, *input*은 빌린 참조를 갖습니다. 따라서 이 변환이 다른 변환(예를 들어 정수로의 변환)과 함께 쓰였고 데이터 타입 변환은 성공했지만 정수 변환이 실패했다면, 반환하기 전에 데이터 타입 객체에 대한 참조 카운트를 해제해야 합니다. 이를 위한 일반적인 방법은 `PyArg_ParseTuple`을 호출하기 전에 *dtype*을 `NULL`로 설정한 다음, 반환하기 전에 *dtype*에 `Py_XDECREF`를 사용하는 것입니다.

입력 인수를 처리한 다음에는 실제로 작업을 수행하는 코드를 작성합니다(필요에 따라 다른 함수를 호출할 가능성이 큽니다). C 함수의 마지막 단계는 무언가를 반환하는 것입니다. 오류가 발생하면 `NULL`을 반환해야 합니다(오류가 실제로 설정되었는지 확인하세요). 아무것도 반환하지 않아야 한다면 `Py_None`을 증가시키고 그것을 반환합니다. 단일 객체를 반환해야 한다면 그 객체를 반환합니다(먼저 그 객체에 대한 참조를 소유하고 있는지 확인합니다). 여러 객체를 반환해야 한다면 튜플을 반환해야 합니다. `Py_BuildValue` (format_string, c_variables…) 함수를 사용하면 C 변수에서 Python 객체의 튜플을 쉽게 만들 수 있습니다. 형식 문자열에서 ‘N’과 ‘O’의 차이에 특히 주의하세요. 그렇지 않으면 메모리 누수를 만들기 쉽습니다. ‘O’ 형식 문자열은 대응하는 PyObject* C 변수의 참조 카운트를 증가시키는 반면, ‘N’ 형식 문자열은 대응하는 PyObject* C 변수에 대한 참조를 가로챕니다. 객체에 대한 참조를 이미 만들었고 그 참조를 튜플에 넘기기만 하면 되는 경우에는 ‘N’을 사용해야 합니다. 객체에 대한 빌린 참조만 있고 튜플에 제공할 참조를 만들어야 하는 경우에는 ‘O’를 사용해야 합니다.

### 키워드 인수가 있는 함수

이 함수는 키워드 인수가 없는 함수와 매우 비슷합니다. 유일한 차이는 함수 시그니처가 다음과 같다는 것입니다.

```c
static PyObject*
keyword_cfunc (PyObject *dummy, PyObject *args, PyObject *kwds)
{
...
}
```

kwds 인수는 키가 키워드 인수의 이름이고 값이 해당 키워드 인수의 값인 Python 딕셔너리를 담습니다. 이 딕셔너리는 적절하다고 생각하는 대로 처리할 수 있습니다. 그러나 이를 처리하는 가장 쉬운 방법은 `PyArg_ParseTuple` (args, format_string, addresses…) 함수를 `PyArg_ParseTupleAndKeywords` (args, kwds, format_string, char *kwlist[], addresses…) 호출로 바꾸는 것입니다. 이 함수의 kwlist 매개변수는 예상되는 키워드 인수를 제공하는, `NULL`로 끝나는 문자열 배열입니다. format_string의 각 항목마다 문자열이 하나씩 있어야 합니다. 이 함수를 사용하면 유효하지 않은 키워드 인수가 전달될 때 TypeError가 발생합니다.

이 함수에 대한 더 많은 도움말은 Python 문서의 확장과 임베딩(Extending and Embedding) 튜토리얼 1.8절(확장 함수의 키워드 매개변수)을 참고하세요.

### 참조 카운팅

확장 모듈을 작성할 때 가장 큰 어려움은 참조 카운팅입니다. 이는 f2py, weave, Cython, ctypes 등이 인기 있는 중요한 이유입니다. 참조 카운트를 잘못 처리하면 메모리 누수부터 세그멘테이션 오류까지 여러 문제가 생길 수 있습니다. 참조 카운트를 올바르게 처리하기 위해 제가 아는 유일한 전략은 피와 땀과 눈물입니다. 먼저 모든 Python 변수에는 참조 카운트가 있다는 사실을 머릿속에 새겨 넣습니다. 그런 다음 필요할 때 DECREF와 INCREF를 올바르게 사용할 수 있도록 각 함수가 객체의 참조 카운트에 정확히 무엇을 하는지 이해합니다. 참조 카운팅은 프로그래밍 기술에 대한 인내심과 성실함을 진정으로 시험할 수 있습니다. 이렇게 암울하게 묘사했지만 대부분의 참조 카운팅은 상당히 단순하며, 가장 흔한 어려움은 어떤 오류 때문에 루틴에서 일찍 빠져나가기 전에 객체에 DECREF를 사용하지 않는 것입니다. 두 번째로 흔한 오류는 참조를 가로채는 함수나 매크로에 전달되는 객체에 대한 참조를 소유하지 않는 것입니다(*예:* `PyTuple_SET_ITEM`, 그리고 [`PyArray_Descr`](../reference/c-api/types-and-structures.md#c.PyArray_Descr "PyArray_Descr") 객체를 받는 대부분의 함수).

일반적으로 변수가 생성되거나 어떤 함수의 반환값일 때 그 변수에 대한 새 참조를 얻습니다(그러나 튜플이나 딕셔너리에서 항목을 가져오는 것처럼 눈에 띄는 예외가 몇 가지 있습니다). 참조를 소유하고 있을 때는 변수가 더 이상 필요하지 않게 되면(그리고 다른 함수가 그 참조를 “가로채지” 않았다면) `Py_DECREF` (var)가 호출되도록 할 책임이 있습니다. 또한 참조를 “가로채는” 함수에 Python 객체를 전달하는 경우에는 그 참조를 소유하고 있는지 확인해야 합니다(또는 `Py_INCREF`를 사용해 자신의 참조를 얻으세요). 참조를 빌린다는 개념도 접하게 됩니다. 참조를 빌리는 함수는 객체의 참조 카운트를 변경하지 않으며, 참조를 “붙잡아” 두려고 하지 않습니다. 그저 객체를 일시적으로 사용할 뿐입니다. `PyArg_ParseTuple`이나 `PyArg_UnpackTuple`을 사용하면 튜플 안의 객체에 대한 빌린 참조를 받으며, 함수 안에서 그 참조 카운트를 변경해서는 안 됩니다. 연습하면 참조 카운팅을 올바르게 하는 법을 배울 수 있지만, 처음에는 답답할 수 있습니다.

참조 카운트 오류의 흔한 원인 하나는 `Py_BuildValue` 함수입니다. ‘N’ 형식 문자와 ‘O’ 형식 문자의 차이에 세심한 주의를 기울이세요. 서브루틴에서 새 객체(예: 출력 배열)를 만들어 반환값 튜플에 담아 돌려주는 경우에는 대개 `Py_BuildValue`에서 ‘N’ 형식 문자를 사용해야 합니다. ‘O’ 문자는 참조 카운트를 1 증가시킵니다. 그러면 호출자는 갓 만든 배열에 대해 참조 카운트를 두 개 갖게 됩니다. 변수가 삭제되어 참조 카운트가 1 감소해도 그 여분의 참조 카운트가 여전히 남아 있어 배열은 결코 할당 해제되지 않습니다. 참조 카운팅으로 인한 메모리 누수가 생기는 것입니다. ‘N’ 문자를 사용하면 (튜플 안의) 객체를 참조 카운트가 하나인 상태로 호출자에게 반환하므로 이러한 상황을 피할 수 있습니다.

## 배열 객체 다루기

NumPy용 확장 모듈 대부분은 ndarray 객체(또는 그 서브클래스 중 하나)의 메모리에 접근해야 합니다. 이를 수행하는 가장 쉬운 방법은 NumPy의 내부 구조를 많이 알 필요가 없습니다. 그 방법은 다음과 같습니다.

1. 올바른 타입과 차원 수를 가진, 제대로 동작하는(정렬되어 있고, 컴퓨터 고유의 바이트 순서이며, 단일 세그먼트인) 배열을 다루고 있는지 확인합니다.

   1. [`PyArray_FromAny`](../reference/c-api/array.md#c.PyArray_FromAny "PyArray_FromAny")나 이를 기반으로 만든 매크로를 사용해 어떤 Python 객체에서 변환합니다.
   2. [`PyArray_NewFromDescr`](../reference/c-api/array.md#c.PyArray_NewFromDescr "PyArray_NewFromDescr")이나 이를 기반으로 한 더 단순한 매크로 또는 함수를 사용해 원하는 형상과 타입의 새 ndarray를 생성합니다.
2. 배열의 형상과 실제 데이터에 대한 포인터를 얻습니다.
3. 데이터와 형상 정보를 실제로 계산을 수행하는 서브루틴이나 다른 코드 부분에 전달합니다.
4. 알고리즘을 직접 작성한다면, 배열에 들어 있는 스트라이드 정보를 사용해 배열의 요소에 접근하기를 권합니다([`PyArray_GetPtr`](../reference/c-api/array.md#c.PyArray_GetPtr "PyArray_GetPtr") 매크로를 사용하면 어렵지 않습니다). 그러면 요구 사항을 완화하여 단일 세그먼트 배열을 강제하지 않고 그로 인해 생길 수 있는 데이터 복사도 피할 수 있습니다.

이 하위 주제들은 각각 다음 하위 절에서 다룹니다.

### 임의의 시퀀스 객체 변환하기

배열로 변환할 수 있는 모든 Python 객체에서 배열을 얻는 주된 루틴은 [`PyArray_FromAny`](../reference/c-api/array.md#c.PyArray_FromAny "PyArray_FromAny")입니다. 이 함수는 입력 인수가 많아 매우 유연합니다. 여러 매크로를 사용하면 이 기본 함수를 더 쉽게 사용할 수 있습니다. [`PyArray_FROM_OTF`](../reference/c-api/array.md#c.PyArray_FROM_OTF "PyArray_FROM_OTF")는 가장 흔한 용도에서 아마도 이 매크로들 중 가장 유용할 것입니다. 이 매크로를 사용하면 특정한 요구 사항 집합(*예:* 연속적임, 정렬됨, 쓰기 가능함)을 지정하면서 임의의 Python 객체를 특정 내장 데이터 타입(*예:* float)의 배열로 변환할 수 있습니다. 구문은 다음과 같습니다.

**[`PyArray_FROM_OTF`](../reference/c-api/array.md#c.PyArray_FROM_OTF "PyArray_FROM_OTF")**
  배열로 변환할 수 있는 모든 Python 객체 *obj*에서 ndarray를 반환합니다. 반환되는 배열의 차원 수는 객체에 의해 결정됩니다. 반환되는 배열의 원하는 데이터 타입은 *typenum*으로 제공하며, 이는 열거된 타입 중 하나여야 합니다. 반환되는 배열에 대한 *requirements*는 표준 배열 플래그의 어떤 조합이든 될 수 있습니다. 이 인수들은 각각 아래에서 더 자세히 설명합니다. 성공하면 배열에 대한 새 참조를 받습니다. 실패하면 `NULL`이 반환되고 예외가 설정됩니다.

  ***obj***
    객체는 ndarray로 변환할 수 있는 모든 Python 객체일 수 있습니다. 객체가 이미 요구 사항을 만족하는 ndarray(의 서브클래스)이면 새 참조가 반환됩니다. 그렇지 않으면 새 배열이 생성됩니다. 배열 인터페이스를 사용해 데이터를 복사할 필요가 없는 경우가 아니라면 *obj*의 내용이 새 배열로 복사됩니다. 배열로 변환할 수 있는 객체에는 1) 모든 중첩된 시퀀스 객체, 2) 배열 인터페이스를 노출하는 모든 객체, 3) (ndarray를 반환해야 하는) [`__array__`](../reference/arrays.classes.md#numpy.class.__array__ "numpy.class.__array__") 메서드를 가진 모든 객체, 4) 모든 스칼라 객체(0차원 배열이 됨)가 있습니다. 그 밖의 요구 사항에 맞는 ndarray의 서브클래스는 그대로 통과합니다. 기본 클래스 ndarray를 보장하려면 요구 사항 플래그에 [`NPY_ARRAY_ENSUREARRAY`](../reference/c-api/array.md#c.NPY_ARRAY_ENSUREARRAY "NPY_ARRAY_ENSUREARRAY")를 사용하세요. 사본은 필요한 경우에만 만들어집니다. 사본을 보장하려면 요구 사항 플래그에 [`NPY_ARRAY_ENSURECOPY`](../reference/c-api/array.md#c.NPY_ARRAY_ENSURECOPY "NPY_ARRAY_ENSURECOPY")를 전달하세요.

  ***typenum***
    열거된 타입 중 하나이거나, 데이터 타입을 객체 자체에서 결정해야 하는 경우에는 [`NPY_NOTYPE`](../reference/c-api/dtype.md#c.NPY_NOTYPE "NPY_NOTYPE")입니다. C 기반 이름을 사용할 수 있습니다.

    > [`NPY_BOOL`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_BOOL "NPY_BOOL"), [`NPY_BYTE`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_BYTE "NPY_BYTE"), [`NPY_UBYTE`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_UBYTE "NPY_UBYTE"),
    > [`NPY_SHORT`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_SHORT "NPY_SHORT"), [`NPY_USHORT`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_USHORT "NPY_USHORT"), [`NPY_INT`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_INT "NPY_INT"),
    > [`NPY_UINT`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_UINT "NPY_UINT"), [`NPY_LONG`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_LONG "NPY_LONG"), [`NPY_ULONG`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_ULONG "NPY_ULONG"),
    > [`NPY_LONGLONG`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_LONGLONG "NPY_LONGLONG"), [`NPY_ULONGLONG`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_ULONGLONG "NPY_ULONGLONG"), [`NPY_DOUBLE`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_DOUBLE "NPY_DOUBLE"),
    > [`NPY_LONGDOUBLE`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_LONGDOUBLE "NPY_LONGDOUBLE"), [`NPY_CFLOAT`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_CFLOAT "NPY_CFLOAT"), [`NPY_CDOUBLE`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_CDOUBLE "NPY_CDOUBLE"),
    > [`NPY_CLONGDOUBLE`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_CLONGDOUBLE "NPY_CLONGDOUBLE"), [`NPY_OBJECT`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_OBJECT "NPY_OBJECT").

    또는 플랫폼에서 지원되는 비트 폭 이름을 사용할 수도 있습니다. 예를 들면 다음과 같습니다.

    > [`NPY_INT8`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_INT8 "NPY_INT8"), [`NPY_INT16`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_INT16 "NPY_INT16"), [`NPY_INT32`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_INT32 "NPY_INT32"),
    > [`NPY_INT64`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_INT64 "NPY_INT64"), [`NPY_UINT8`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_UINT8 "NPY_UINT8"),
    > [`NPY_UINT16`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_UINT16 "NPY_UINT16"), [`NPY_UINT32`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_UINT32 "NPY_UINT32"),
    > [`NPY_UINT64`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_UINT64 "NPY_UINT64"), [`NPY_FLOAT32`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_FLOAT32 "NPY_FLOAT32"),
    > [`NPY_FLOAT64`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_FLOAT64 "NPY_FLOAT64"), [`NPY_COMPLEX64`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_COMPLEX64 "NPY_COMPLEX64"),
    > [`NPY_COMPLEX128`](../reference/c-api/dtype.md#c.NPY_TYPES.NPY_COMPLEX128 "NPY_COMPLEX128").

    객체는 정밀도를 잃지 않고 변환할 수 있는 경우에만 원하는 타입으로 변환됩니다. 그렇지 않으면 `NULL`이 반환되고 오류가 발생합니다. 이 동작을 재정의하려면 요구 사항 플래그에 [`NPY_ARRAY_FORCECAST`](../reference/c-api/array.md#c.NPY_ARRAY_FORCECAST "NPY_ARRAY_FORCECAST")를 사용하세요.

  ***requirements***
    ndarray의 메모리 모델에서는 배열의 다음 요소로 진행하기 위한 스트라이드를 각 차원에서 임의로 둘 수 있습니다. 그러나 C 연속이나 Fortran 연속 메모리 레이아웃을 기대하는 코드와 연결해야 하는 경우가 많습니다. 또한 ndarray는 정렬되지 않은 상태일 수 있으며(요소의 주소가 요소 크기의 정수배가 아님), 이 경우 배열 데이터에 대한 포인터를 역참조하려고 하면 프로그램이 충돌할 수 있습니다(또는 적어도 더 느리게 동작할 수 있습니다). 이 두 문제는 모두 Python 객체를 특정 용도에 더 “제대로 동작하는” 배열로 변환하여 해결할 수 있습니다.

    요구 사항 플래그를 사용하면 어떤 종류의 배열이 허용되는지 지정할 수 있습니다. 전달된 객체가 이 요구 사항을 만족하지 않으면, 반환되는 객체가 요구 사항을 만족하도록 사본이 만들어집니다. 이러한 ndarray는 메모리에 대한 매우 일반적인 포인터를 사용할 수 있습니다. 이 플래그로 반환되는 배열 객체의 원하는 특성을 지정할 수 있습니다. 모든 플래그는 상세 API 장에서 설명합니다. 가장 흔히 필요한 플래그는 [`NPY_ARRAY_IN_ARRAY`](../reference/c-api/array.md#c.NPY_ARRAY_IN_ARRAY "NPY_ARRAY_IN_ARRAY"), [`NPY_ARRAY_OUT_ARRAY`](../reference/c-api/array.md#c.NPY_ARRAY_OUT_ARRAY "NPY_ARRAY_OUT_ARRAY"), [`NPY_ARRAY_INOUT_ARRAY`](../reference/c-api/array.md#c.NPY_ARRAY_INOUT_ARRAY "NPY_ARRAY_INOUT_ARRAY")입니다.

    **[`NPY_ARRAY_IN_ARRAY`](../reference/c-api/array.md#c.NPY_ARRAY_IN_ARRAY "NPY_ARRAY_IN_ARRAY")**
      이 플래그는 C 연속 순서이고 정렬되어 있어야 하는 배열에 유용합니다. 이런 종류의 배열은 보통 어떤 알고리즘의 입력 배열입니다.

    **[`NPY_ARRAY_OUT_ARRAY`](../reference/c-api/array.md#c.NPY_ARRAY_OUT_ARRAY "NPY_ARRAY_OUT_ARRAY")**
      이 플래그는 C 연속 순서이고 정렬되어 있으며 쓰기도 가능한 배열을 지정하는 데 유용합니다. 이러한 배열은 보통 출력으로 반환됩니다(다만 일반적으로 이러한 출력 배열은 처음부터 새로 만듭니다).

    **[`NPY_ARRAY_INOUT_ARRAY`](../reference/c-api/array.md#c.NPY_ARRAY_INOUT_ARRAY "NPY_ARRAY_INOUT_ARRAY")**
      이 플래그는 입력과 출력 모두에 사용할 배열을 지정하는 데 유용합니다. 임시 데이터를 전달받은 원본 배열에 다시 쓰려면 인터페이스 루틴의 끝에서 `Py_DECREF` 전에 [`PyArray_ResolveWritebackIfCopy`](../reference/c-api/array.md#c.PyArray_ResolveWritebackIfCopy "PyArray_ResolveWritebackIfCopy")를 호출해야 합니다. [`NPY_ARRAY_WRITEBACKIFCOPY`](../reference/c-api/array.md#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY") 플래그를 사용하려면 입력 객체가 이미 배열이어야 합니다(다른 객체는 이런 방식으로 자동 갱신할 수 없기 때문입니다). 오류가 발생하면 이 플래그가 설정된 배열에 [`PyArray_DiscardWritebackIfCopy`](../reference/c-api/array.md#c.PyArray_DiscardWritebackIfCopy "PyArray_DiscardWritebackIfCopy") (obj)를 사용하세요. 그러면 내용을 원본 배열에 다시 복사하지 않고 기반이 되는 기본 배열을 쓰기 가능하게 설정합니다.

    추가 요구 사항으로 OR 연산할 수 있는 다른 유용한 플래그는 다음과 같습니다.

    **[`NPY_ARRAY_FORCECAST`](../reference/c-api/array.md#c.NPY_ARRAY_FORCECAST "NPY_ARRAY_FORCECAST")**
      정보를 잃지 않고는 할 수 없더라도 원하는 타입으로 캐스팅합니다.

    **[`NPY_ARRAY_ENSURECOPY`](../reference/c-api/array.md#c.NPY_ARRAY_ENSURECOPY "NPY_ARRAY_ENSURECOPY")**
      결과 배열이 원본의 사본이 되도록 합니다.

    **[`NPY_ARRAY_ENSUREARRAY`](../reference/c-api/array.md#c.NPY_ARRAY_ENSUREARRAY "NPY_ARRAY_ENSUREARRAY")**
      결과 객체가 서브클래스가 아니라 실제 ndarray가 되도록 합니다.

참고

배열이 바이트 스왑되었는지 여부는 배열의 데이터 타입에 의해 결정됩니다. [`PyArray_FROM_OTF`](../reference/c-api/array.md#c.PyArray_FROM_OTF "PyArray_FROM_OTF")는 항상 네이티브 바이트 순서 배열을 요청하므로 requirements 인수에 [`NPY_ARRAY_NOTSWAPPED`](../reference/c-api/array.md#c.NPY_ARRAY_NOTSWAPPED "NPY_ARRAY_NOTSWAPPED") 플래그가 필요 없습니다. 이 루틴에서 바이트 스왑된 배열을 얻는 방법도 없습니다.

### 완전히 새로운 ndarray 만들기

확장 모듈 코드 안에서 새 배열을 만들어야 하는 경우가 꽤 많습니다. 출력 배열이 필요한데 호출자가 제공하게 하고 싶지 않을 수도 있습니다. 중간 계산을 담을 임시 배열만 필요할 수도 있습니다. 어떤 필요가 있든, 필요한 데이터 타입의 ndarray 객체를 얻는 간단한 방법이 있습니다. 이를 위한 가장 일반적인 함수는 [`PyArray_NewFromDescr`](../reference/c-api/array.md#c.PyArray_NewFromDescr "PyArray_NewFromDescr")입니다. 모든 배열 생성 함수는 이 많이 재사용되는 코드를 거칩니다. 이 함수는 유연성 때문에 사용하기가 다소 혼란스러울 수 있습니다. 그래서 사용하기 더 쉬운 단순한 형태가 있습니다. 이 형태들은 [`PyArray_SimpleNew`](../reference/c-api/array.md#c.PyArray_SimpleNew "PyArray_SimpleNew") 계열 함수에 속하며, 흔한 사용 사례에 대한 기본값을 제공하여 인터페이스를 단순화합니다.

### ndarray 메모리와 ndarray 요소에 접근하기

obj가 ndarray([PyArrayObject](../reference/c-api/types-and-structures.md#c.PyArrayObject "PyArrayObject")*)이면, void* 포인터 [`PyArray_DATA`](../reference/c-api/array.md#c.PyArray_DATA "PyArray_DATA") (obj) 또는 char* 포인터 [`PyArray_BYTES`](../reference/c-api/array.md#c.PyArray_BYTES "PyArray_BYTES") (obj)가 ndarray의 데이터 영역을 가리킵니다. (일반적으로) 이 데이터 영역은 데이터 타입에 맞게 정렬되어 있지 않을 수 있고, 바이트 스왑된 데이터를 나타낼 수 있으며, 쓰기 가능하지 않을 수도 있다는 점을 기억하세요. 데이터 영역이 정렬되어 있고 네이티브 바이트 순서라면, 배열의 특정 요소에 접근하는 방법은 npy_intp 변수의 배열인 [`PyArray_STRIDES`](../reference/c-api/array.md#c.PyArray_STRIDES "PyArray_STRIDES") (obj)에 의해서만 결정됩니다. 구체적으로 이 정수의 C 배열은 각 차원에서 다음 요소에 도달하기 위해 현재 요소 포인터에 몇 **바이트**를 더해야 하는지 나타냅니다. 4차원 이하의 배열에는 배열 스트라이드를 더 쉽게 사용할 수 있게 해 주는 `PyArray_GETPTR{k}` (obj, …) 매크로가 있으며, 여기서 {k}는 정수 1, 2, 3, 4입니다. 인수 ….은 배열에 대한 {k}개의 음이 아닌 정수 인덱스를 나타냅니다. 예를 들어 `E`가 3차원 ndarray라고 합시다. 요소 `E[i,j,k]`에 대한 (void*) 포인터는 [`PyArray_GETPTR3`](../reference/c-api/array.md#c.PyArray_GETPTR3 "PyArray_GETPTR3") (E, i, j, k)로 얻습니다.

앞에서 설명했듯이 C 방식 연속 배열과 Fortran 방식 연속 배열은 특정한 스트라이드 패턴을 가집니다. 두 배열 플래그([`NPY_ARRAY_C_CONTIGUOUS`](../reference/c-api/array.md#c.NPY_ARRAY_C_CONTIGUOUS "NPY_ARRAY_C_CONTIGUOUS")와 [`NPY_ARRAY_F_CONTIGUOUS`](../reference/c-api/array.md#c.NPY_ARRAY_F_CONTIGUOUS "NPY_ARRAY_F_CONTIGUOUS"))는 특정 배열의 스트라이드 패턴이 C 방식 연속과 일치하는지, Fortran 방식 연속과 일치하는지, 또는 어느 쪽도 아닌지를 나타냅니다. 스트라이드 패턴이 표준 C 또는 Fortran 패턴과 일치하는지는 각각 [`PyArray_IS_C_CONTIGUOUS`](../reference/c-api/array.md#c.PyArray_IS_C_CONTIGUOUS "PyArray_IS_C_CONTIGUOUS") (obj)와 [`PyArray_ISFORTRAN`](../reference/c-api/array.md#c.PyArray_ISFORTRAN "PyArray_ISFORTRAN") (obj)로 검사할 수 있습니다. 대부분의 서드파티 라이브러리는 연속적인 배열을 기대합니다. 그러나 범용 스트라이드를 지원하는 것이 어렵지 않은 경우가 많습니다. 가능하면 자신의 코드에서 스트라이드 정보를 사용하고, 단일 세그먼트 요구 사항은 서드파티 코드를 래핑할 때만 사용하기를 권합니다. 연속적인 스트라이드를 요구하는 대신 ndarray가 제공하는 스트라이드 정보를 사용하면, 그러지 않을 경우 해야 하는 복사가 줄어듭니다.

## 예

다음 예는 (배열로 변환될) 두 입력 인수와 (배열이어야 하는) 출력 인수를 받는 래퍼를 작성하는 방법을 보여 줍니다. 이 함수는 None을 반환하고 출력 배열을 갱신합니다. NumPy v1.14 이상을 위한 갱신된 WRITEBACKIFCOPY 의미 체계 사용에 유의하세요.

```c
static PyObject *
example_wrapper(PyObject *dummy, PyObject *args)
{
    PyObject *arg1=NULL, *arg2=NULL, *out=NULL;
    PyObject *arr1=NULL, *arr2=NULL, *oarr=NULL;

    if (!PyArg_ParseTuple(args, "OOO!", &arg1, &arg2,
        &PyArray_Type, &out)) return NULL;

    arr1 = PyArray_FROM_OTF(arg1, NPY_DOUBLE, NPY_ARRAY_IN_ARRAY);
    if (arr1 == NULL) return NULL;
    arr2 = PyArray_FROM_OTF(arg2, NPY_DOUBLE, NPY_ARRAY_IN_ARRAY);
    if (arr2 == NULL) goto fail;
#if NPY_API_VERSION >= 0x0000000c
    oarr = PyArray_FROM_OTF(out, NPY_DOUBLE, NPY_ARRAY_INOUT_ARRAY2);
#else
    oarr = PyArray_FROM_OTF(out, NPY_DOUBLE, NPY_ARRAY_INOUT_ARRAY);
#endif
    if (oarr == NULL) goto fail;

    /* code that makes use of arguments */
    /* You will probably need at least
       nd = PyArray_NDIM(<..>)    -- number of dimensions
       dims = PyArray_DIMS(<..>)  -- npy_intp array of length nd
                                     showing length in each dim.
       dptr = (double *)PyArray_DATA(<..>) -- pointer to data.

       If an error occurs goto fail.
     */

    Py_DECREF(arr1);
    Py_DECREF(arr2);
#if NPY_API_VERSION >= 0x0000000c
    PyArray_ResolveWritebackIfCopy(oarr);
#endif
    Py_DECREF(oarr);
    Py_INCREF(Py_None);
    return Py_None;

 fail:
    Py_XDECREF(arr1);
    Py_XDECREF(arr2);
#if NPY_API_VERSION >= 0x0000000c
    PyArray_DiscardWritebackIfCopy(oarr);
#endif
    Py_XDECREF(oarr);
    return NULL;
}
```
