<!-- 원문: https://docs.python.org/3.15/howto/abi3t-migration.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 자유 스레딩용 안정 ABI(`abi3t`)로 마이그레이션하기

3.15 릴리스부터, CPython은 [자유 스레드](../glossary.md#term-free-threading) 파이썬을 지원하는 안정 ABI의 변형인 자유 스레드 빌드용 안정 ABI(Stable ABI for Free-Threaded Builds), 줄여서 `abi3t`를 지원합니다. 이 문서는 자유 스레딩을 지원하도록 C API 확장을 수정하는 방법을 설명합니다.

## 왜 이렇게 하나요

안정 ABI를 사용하는 일반적인 이유는 라이브러리의 각 버전에 대해 빌드하고 배포해야 하는 산출물의 수를 줄이기 위해서입니다.

안정 ABI가 없으면, 지원하려는 CPython의 각 기능 버전마다 별도의 공유 라이브러리와 보통 *휠(wheel)* 배포판을 빌드해야 합니다. 예를 들어, 다음 표의 각 태그는 별도의 라이브러리/휠을 나타냅니다:

| CPython 버전 | 비 자유 스레드 | 자유 스레드 |
| --- | --- | --- |
| 3.12 | `cpython-312` | — |
| 3.13 | `cpython-313` | `cpython-313t` |
| 3.14 | `cpython-314` | `cpython-314t` |
| 3.15 | `cpython-315` | `cpython-315t` |
| 3.16 | `cpython-316` | `cpython-316t` |
| 이후 버전 | `cpython-3XX` | `cpython-3XXt` |

빌드가 매우 많으며, 지원하는 플랫폼의 수를 곱하면 특히 그렇습니다.

안정 ABI(CPython 3.2에서 도입된 `abi3`)를 사용하면, (플랫폼마다) 하나의 확장으로 CPython의 모든 *비 자유 스레드* 빌드를 지원할 수 있습니다:

| CPython 버전 | 비 자유 스레드 | 자유 스레드 |
| --- | --- | --- |
| 3.12 | `abi3` | — |
| 3.13 | `cpython-313t` |
| 3.14 | `cpython-314t` |
| 3.15 | `cpython-315t` |
| 3.16 | `cpython-316t` |
| 이후 버전 | `cpython-3XXt` |

CPython 3.15에서 도입된 자유 스레드 빌드용 안정 ABI(`abi3t`)는 자유 스레드 빌드에 대해 같은 일을 합니다. 그리고 비 자유 스레드 빌드와도 호환됩니다:

| CPython 버전 | 비 자유 스레드 | 자유 스레드 |
| --- | --- | --- |
| 3.12 | `abi3` * | — |
| 3.13 | `cpython-313t` |
| 3.14 | `cpython-314t` |
| 3.15 | `abi3t` | |
| 3.16 |
| 이후 버전 |

* (위와 마찬가지로, `abi3` 확장은 모든 비 자유 스레드 빌드와 호환됩니다. 이 표에서 `abi3t`에 “귀속”시킨 3.15 이상의 빌드도 그렇습니다.)

### 왜 이렇게 하지 *않나요*

안정 ABI에는 두 가지 주요 단점이 있습니다.

첫째, 안정 ABI는 성능보다 호환성을 우선시하므로 확장이 느려질 수 있습니다. 차이는 보통 눈에 띄지 않으며, 같은 소스를 사용하여 안정 ABI 빌드와 “1 티어” CPython 버전을 위한 몇 가지 버전별 빌드를 함께 빌드하여 완화할 수 있는 경우가 많습니다.

둘째, C API 전체를 사용할 수 있는 것은 아닙니다. 안정 ABI로 빌드하려면 확장을 이식해야 하는데, 이는 어렵거나 드물게는 불가능할 수 있습니다.

구체적으로, `abi3t`에는 CPython 3.15에서 추가된 API가 필요합니다. 같은 소스에서 더 오래된 버전의 CPython용으로 확장을 빌드하려면, 두 가지 주요 선택지가 있습니다:

- 전처리기 조건문을 사용합니다.

  이 안내서를 따를 때, 여러분에게 중요한 CPython 버전에서 빌드를 깨뜨리는 변경을 하라는 말이 나오면 언제나 `#ifdef Py_TARGET_ABI3T` 블록을 사용하세요. 기존 코드는 `#else` 블록에 유지하세요.

  손으로 작성한 C 확장의 경우, [**PEP 697**](https://peps.python.org/pep-0697/)에서 도입된 추가 사항 덕분에 이 접근 방식은 CPython 3.12까지는 합리적입니다. 3.11 이하와의 호환성을 유지하는 것은 코드 생성기(예를 들어 Cython)에는 가치가 있을 수 있습니다.
- `abi3t`로 이식하지 않고, 이전 버전에 대한 지원을 중단할 수 있을 때까지 CPython의 각 버전에 대해 별도의 확장을 계속 빌드합니다.

  이것은 유효한 접근 방식입니다. 모든 확장이 지금 당장 `abi3t`로 전환해야 하는 것은 아닙니다.

## 전제 조건

이 안내서는 C(또는 C++)로 직접 작성한 확장이 있고, 이를 `abi3t`로 이식하려 한다고 가정합니다.

확장이 (Cython 같은) 코드 생성기나 (PyO3 같은) 언어 바인딩을 사용한다면, 그 도구가 `abi3t`를 지원할 때까지 기다리는 것이 가장 좋습니다. 그런 도구를 유지 관리한다면, 여기에 있는 지침을 도구에 맞게 조정할 수 있을 것입니다.

### 비 자유 스레드 안정 ABI

확장은 비 자유 스레드 안정 ABI(`abi3`)를 지원해야 합니다. 그렇지 않다면, 먼저 이식하거나, 이 안내서를 따르되 안내서에서 언급하지 않는 문제를 해결할 준비를 하세요.

### 자유 스레딩 지원

기술적으로 엄격한 전제 조건은 아니지만, `abi3t`로 이식하기 전에 확장을 자유 스레딩에 맞게 준비하는 것이 좋을 것입니다. 지침은 [자유 스레딩을 위한 C API 확장 지원](free-threading-extensions.md#freethreading-extensions-howto)를 참조하세요.

더 보기

[자유 스레딩을 지원하도록 확장 모듈 이식하기](https://py-free-threading.github.io/porting/): 커뮤니티가 유지 관리하는 확장 작성자를 위한 이식 안내서.

### 확장 모듈 격리하기

모듈은 [다단계 초기화](https://docs.python.org/3.15/c-api/extension-modules.html#multi-phase-initialization)를 사용해야 하며, 격리되어 있거나 프로세스당 최대 한 번만 로드되도록 스스로를 제한해야 합니다. 그렇지 않다면, 먼저 [확장 모듈 격리하기](isolating-extensions.md#isolating-extensions-howto)를 따르세요. (지름길은 [옵트아웃 절](isolating-extensions.md#isolating-extensions-optout)을 참조하세요.)

### 가변 크기 형 피하기

확장이 ([`Py_tp_itemsize`](https://docs.python.org/3.15/c-api/type.html#c.Py_tp_itemsize "Py_tp_itemsize")나 [`PyTypeObject.tp_itemsize`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_itemsize "PyTypeObject.tp_itemsize")를 사용하는) 가변 크기 형을 정의한다면, `abi3t` 3.15로 이식할 수 없습니다.

## 빌드 설정하기

빌드 도구를 사용한다면, 해당 문서에서 “`abi3t`”를 검색하고, ABI를 선택하는 지침을 따르세요. 참고로, 다음은 몇 가지 인기 있는 빌드 도구에 대한 직접 링크입니다:

- [meson-python](https://mesonbuild.com/meson-python/how-to-guides/limited-api.html#the-abi3t-stable-abi)
- [scikit-build-core](https://scikit-build-core.readthedocs.io/en/stable/configuration/#customizing-the-output-wheel)
- [Maturin](https://www.maturin.rs/bindings#py_limited_apiabi3)

`#include <Python.h>` 바로 다음에 아래 내용을 임시로 추가하여 도구가 올바른 플래그를 설정했는지 확인할 수 있습니다:

```c
#if Py_TARGET_ABI3T+0 < 0x30f0000
#error "abi3t define is not set!"
#endif
```

이렇게 하면 “`abi3t` define is not set”과는 다른 에러가 발생해야 합니다. (에러가 전혀 발생하지 않는다면, 모듈이 이미 이식되었거나 변경한 코드를 컴파일하고 있지 않은 것입니다.)

더 보기

[abi3t 확장을 빌드하고 배포하기](https://py-free-threading.github.io/abi3t/): 커뮤니티가 유지 관리하는 파이썬 자유 스레딩 안내서의 빌드 구성 및 휠 테스트 예제.

참고

빌드 도구가 아직 `abi3t`를 지원하지 않는다면, `Python.h`를 포함하기 전에 다음 매크로를 설정하세요:

```c
#define Py_TARGET_ABI3T 0x30f0000
```

또는 컴파일러 플래그로 지정하세요, 예를 들어:

```c
-DPy_TARGET_ABI3T=0x30f0000
```

이 설정으로 확장이 빌드되면, CPython 3.15 이상과 호환됩니다.

이 매크로를 수동으로 설정하면, 나중에 결과 확장의 이름과 태그도 수동으로 지정해야 합니다. 이 내용은 아래 [태그 지정과 배포](#abi3t-migration-tagging)에서 다룹니다.

이 안내서는 일련의 변경을 하도록 요청할 것입니다. 각 변경 후에, 확장이 원래(비 `abi3t`) 구성에서 여전히 빌드되는지 확인하고, 가능하면 지원하는 모든 파이썬 버전에서 테스트를 실행하세요. 이렇게 하면 이식하는 동안 아무것도 망가지지 않도록 할 수 있습니다.

## 모듈 내보내기 훅

이 단계를 이미 수행하지 않았다면, 확장 모듈은 `PyInit_<modname>`(여기서 `modname`은 모듈의 이름)이라는 [모듈 초기화 함수](https://docs.python.org/3.15/c-api/extension-modules.html#extension-pyinit)를 정의합니다. 이것을 [**PEP 793**](https://peps.python.org/pep-0793/)에 의해 CPython 3.15에 추가된 기능인 [모듈 내보내기 훅](https://docs.python.org/3.15/c-api/extension-modules.html#extension-export-hook) `PyModExport_<modname>`으로 이식해야 합니다.

기존 초기화 함수는 다음과 같은 모습일 것입니다(`<modname>`과 `<moddef>`에는 자신의 이름이 들어갑니다):

```c
PyMODINIT_FUNC
PyInit_<modname>(void)
{
    return PyModuleDef_Init(&<moddef>);
}
```

`return` 앞에 코드가 있다면, [`Py_mod_create`](https://docs.python.org/3.15/c-api/module.html#c.Py_mod_create "Py_mod_create")나 [`Py_mod_exec`](https://docs.python.org/3.15/c-api/module.html#c.Py_mod_exec "Py_mod_exec") 슬롯 함수로 옮기세요. 관련 정보는 [PyInit 설명서](https://docs.python.org/3.15/c-api/extension-modules.html#extension-pyinit)를 참조하세요.

이 함수는 `PyModuleDef` 객체(위 코드의 `<moddef>`)를 참조합니다. 그 정의는 다음과 비슷할 것이며, 값이 다르거나 일부 필드에 이름이 없거나 빠져 있을 수 있습니다:

```c
static PyModuleDef <moddef> = {
    PyModuleDef_HEAD_INIT,
    .m_name = "my_module",
    .m_doc = "my docstring",
    .m_size = sizeof(my_state_struct),
    .m_methods = my_methods,
    .m_slots = my_slots,
    .m_traverse = my_traverse,
    .m_clear = my_clear,
    .m_free = my_free,
};
```

이 정의와 `PyInit` 함수를 제거하고(또는 이전 버전과의 호환성을 유지하기 위해 `#ifndef Py_TARGET_ABI3T` 블록에 넣고), 다음으로 대체하세요:

```c
PyABIInfo_VAR(abi_info);

static PySlot my_slot_array[] = {
    PySlot_STATIC_DATA(Py_mod_abi, &abi_info),
    PySlot_STATIC_DATA(Py_mod_name, "my_module"),
    PySlot_STATIC_DATA(Py_mod_doc, "my docstring"),
    PySlot_SIZE(Py_mod_state_size, sizeof(my_state_struct)),
    PySlot_STATIC_DATA(Py_mod_methods, my_methods),
    PySlot_STATIC_DATA(Py_mod_slots, my_slots),
    PySlot_FUNC(Py_mod_state_traverse, my_traverse),
    PySlot_FUNC(Py_mod_state_clear, my_clear),
    PySlot_FUNC(Py_mod_state_free, my_free),
    PySlot_END
};

PyMODEXPORT_FUNC
PyModExport_<modname>(void)
{
    return my_slot_array;
}
```

(새로운 [`Py_mod_abi`](https://docs.python.org/3.15/c-api/module.html#c.Py_mod_abi "Py_mod_abi")를 제외하고) 빠져 있던 필드는 생략하고, 자신의 값으로 바꾸세요.

이 API에 대한 자세한 내용은 [`PySlot`](https://docs.python.org/3.15/c-api/slots.html#c.PySlot "PySlot")과 [내보내기 훅](https://docs.python.org/3.15/c-api/extension-modules.html#extension-export-hook) 설명서를 참조하세요.

예제에서처럼, `PyModExport_` 함수는 *오직* 정적 데이터에 대한 포인터를 반환하기만 해야 합니다. 추가 코드를 피할 수 없다면, [PyModExport 설명서의 주의 사항](https://docs.python.org/3.15/c-api/extension-modules.html#pymodexport-api-caveats)을 참조하세요.

참고

[Setuptools](https://setuptools.pypa.io/) 빌드 도구를 사용하여 윈도우용으로 빌드할 때, `PyInit_<modname>` 함수를 제거하면 링커 에러 `LINK : error LNK2001: unresolved external symbol PyInit_<modname>`이 발생할 수 있습니다. 이것은 Setuptools가 파이썬 3.15부터 불필요해진 `/EXPORT` 링커 플래그를 전달하기 때문입니다([gh-141671](https://github.com/python/cpython/issues/141671) 참조). 해결 방법은 코드에 더미 `PyInit_<modname>` 함수를 추가하는 것입니다. 파이썬 3.15 이상은 `PyModExport_<modname>`이 있으면 이 함수를 절대 호출하지 않으므로, 항상 실패해도 됩니다:

```c
// Workaround for https://github.com/pypa/distutils/issues/387
PyMODINIT_FUNC
PyInit_<modname>(void)
{
    PyErr_SetString(PyExc_SystemError,
                    "PyInit_* called for module with PyModExport_*");
    return NULL;
}
```

(이 문제는 Setuptools 84.0.0에 존재합니다. 최신 버전에서는 수정되었을 수 있습니다.)

### 기존 슬롯

`Py_mod_slots` 슬롯이 있다면, 그것이 참조하는 배열을 확인하세요. 다음과 같은 [`PyModuleDef_Slot`](https://docs.python.org/3.15/c-api/module.html#c.PyModuleDef_Slot "PyModuleDef_Slot") 배열이어야 합니다:

```c
static PyObject *create_module(PyObject *spec, PyModuleDef *def) { ... }
static int my_first_module_exec(PyObject *module) { ... }
static int my_second_module_exec(PyObject *module) { ... }

static PyModuleDef_Slot my_slots[] = {
   {Py_mod_gil, Py_MOD_GIL_NOT_USED},
   {Py_mod_multiple_interpreters, Py_MOD_PER_INTERPRETER_GIL_SUPPORTED},
   {Py_mod_create, create_module},
   {Py_mod_exec, my_first_module_exec},
   {Py_mod_exec, my_second_module_exec},
   {0, NULL}
};
```

#### `Py_mod_create`

[`Py_mod_create`](https://docs.python.org/3.15/c-api/module.html#c.Py_mod_create "Py_mod_create") 항목이 있다면, 함수를 (제거하려는 [`PyModuleDef`](https://docs.python.org/3.15/c-api/module.html#c.PyModuleDef "PyModuleDef") 대신) `NULL`을 두 번째 인자로 하여 호출할 수 있는지 확인하세요. 이 인자가 전혀 사용되지 않는 경우가 많은데, 이름을 바꿔서 확인할 수 있습니다:

```c
static PyObject *create_module(PyObject *\spec, PyModuleDef *_unused) { ... }
```

인자가 사용된다면, 데이터를 전달할 다른 방법을 찾으세요. 흔히, 정보는 정적이며 직접 참조할 수 있습니다. (여러 다른 모듈에 하나의 함수를 재사용하고 있다면, 대신 여러 함수를 정의하는 것을 고려하세요.)

#### 여러 개의 `Py_mod_exec`

*둘 이상의* [`Py_mod_exec`](https://docs.python.org/3.15/c-api/module.html#c.Py_mod_exec "Py_mod_exec") 항목이 있다면, 통합하세요. 다른 함수들을 호출하는 새 함수를 만들고, 기존 슬롯을 그것으로 대체하세요.

```c
static int my_module_exec(PyObject *module) {
   if (my_first_module_exec(module) < 0) return -1;
   if (my_second_module_exec(module) < 0) return -1;
   return 0;
}

static PyModuleDef_Slot my_slots[] = {
   ...
   /* (remove other Py_mod_exec slots) */
   ...
   {Py_mod_exec, my_module_exec},
   {0, NULL}
};
```

함수들이 다른 곳에서 사용되지 않는다면, 대신 바디를 결합할 수 있습니다.

#### 슬롯 배열 병합하기

선택적으로, 파이썬 3.14와의 호환성을 깨뜨릴 때, 슬롯을 [`PySlot`](https://docs.python.org/3.15/c-api/slots.html#c.PySlot "PySlot") 배열로 옮기고 정의를 [`PySlot_DATA`](https://docs.python.org/3.15/c-api/slots.html#c.PySlot_DATA "PySlot_DATA")와 [`PySlot_FUNC`](https://docs.python.org/3.15/c-api/slots.html#c.PySlot_FUNC "PySlot_FUNC")로 변환하여 코드를 정리할 수 있습니다:

```c
static PySlot my_slot_array[] = {
    ...
    PySlot_DATA(Py_mod_gil, Py_MOD_GIL_NOT_USED),
    PySlot_DATA(Py_mod_multiple_interpreters,
         Py_MOD_PER_INTERPRETER_GIL_SUPPORTED),
    PySlot_FUNC(Py_mod_create, create_module),
    PySlot_FUNC(Py_mod_exec, my_module_exec),
    PySlot_END
};
```

이렇게 하면, 원래의 [`PyModuleDef_Slot`](https://docs.python.org/3.15/c-api/module.html#c.PyModuleDef_Slot "PyModuleDef_Slot") 배열과 그 `Py_mod_slots` 항목을 삭제하세요.

### 연관된 `PyModuleDef`

새 API는 `PyModuleDef` 구조체를 사용하지 않으므로, 결과 모듈에는 정의가 연관되지 않습니다. 이는 다음 함수들의 동작을 바꿉니다:

- [`PyModule_GetDef()`](https://docs.python.org/3.15/c-api/module.html#c.PyModule_GetDef "PyModule_GetDef")
- [`PyType_GetModuleByDef()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_GetModuleByDef "PyType_GetModuleByDef")

코드에 이 함수들이 있는지 확인하세요. 사용하지 않는다면, 이 절을 건너뛰어도 됩니다.

이 함수들은 보통 두 가지 목적으로 사용됩니다:

1. 모듈을 만들 때 사용한 정의를 얻기 위해서입니다. 새 API를 사용하면 더 이상 가능하지 않습니다. 모듈은 더 이상 정의에 대한 참조를 유지하지 않으므로, 관련 데이터를 전달할 다른 방법을 찾아야 합니다.

2. 주어진 모듈 객체가 “자신의 것”인지 확인하기 위해서입니다. 이 용도는 이제 모듈을 식별하는 불투명한 포인터인 [모듈 토큰](https://docs.python.org/3.15/c-api/module.html#ext-module-token)이 담당합니다. 토큰을 사용하려면, 고유한 정적 변수를 선언(또는 재사용)하세요, 예를 들어:

   ```c
   static char my_token;
   ```

   그리고 모듈의 `PySlot` 배열에 있는 새 항목에 그것을 가리키는 포인터를 추가하세요:

   ```c
   static PySlot my_slot_array[] = {
      ...
      PySlot_STATIC_DATA(Py_mod_token, &my_token),
      PySlot_END
   };
   ```

   그런 다음, 다음과 같은 [`PyModule_GetDef()`](https://docs.python.org/3.15/c-api/module.html#c.PyModule_GetDef "PyModule_GetDef") 호출을:

   ```c
   PyModuleDef *def = PyModule_GetDef(module);
   ```

   (출력 인자를 사용하며 예외와 함께 실패할 수 있는) [`PyModule_GetToken()`](https://docs.python.org/3.15/c-api/module.html#c.PyModule_GetToken "PyModule_GetToken")으로 바꾸고:

   ```c
   void *token;
   if (PyModule_GetToken(module, &token) < 0) {
       /* handle error */
   }
   ```

   다음과 같은 [`PyType_GetModuleByDef()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_GetModuleByDef "PyType_GetModuleByDef") 호출을:

   ```c
   PyObject *module = PyType_GetModuleByDef(type, my_def);
   /* handle error; use module */
   ```

   (강한 참조를 반환하는) [`PyType_GetModuleByToken()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_GetModuleByToken "PyType_GetModuleByToken")으로 바꾸세요:

   ```c
   PyObject *module = PyType_GetModuleByToken(type, &my_token);
   /* handle error; use module */
   Py_XDECREF(module);
   ```

## `PyObject`의 불투명성

[`PyObject`](https://docs.python.org/3.15/c-api/structures.html#c.PyObject "PyObject")와 [`PyVarObject`](https://docs.python.org/3.15/c-api/structures.html#c.PyVarObject "PyVarObject") 구조체는 `abi3t`에서 불투명합니다.

이들의 멤버에 액세스하는 것은 금지됩니다. 멤버에 액세스하고 있다면, 해당 설명서에 언급된 getter/setter 함수로 전환하세요:

- [`PyObject.ob_type`](https://docs.python.org/3.15/c-api/structures.html#c.PyObject.ob_type "PyObject.ob_type")
- [`PyObject.ob_refcnt`](https://docs.python.org/3.15/c-api/structures.html#c.PyObject.ob_refcnt "PyObject.ob_refcnt")
- [`PyVarObject.ob_size`](https://docs.python.org/3.15/c-api/structures.html#c.PyVarObject.ob_size "PyVarObject.ob_size")

또한, [`PyObject`](https://docs.python.org/3.15/c-api/structures.html#c.PyObject "PyObject") 구조체의 *크기*는 컴파일러가 알 수 없습니다. 크기는 CPython 빌드마다 달라질 수 있으며, *실제로 달라집니다*.

참고

크기는 실행 시간에 알 수 있지만(예를 들어 파이썬 코드에서 `sys.getsizeof(object())`), 이를 이용해 포인터 오프셋을 계산하려는 유혹을 이겨내야 합니다. 객체 메모리 배치는 향후 `abi3t` 구현에서 변경될 수 있습니다.

### 사용자 정의 형 정의

`PyObject`가 불투명하므로, 사용자 정의 형을 정의하는 전통적인 방법은 더 이상 동작하지 않습니다:

```c
typedef struct {
   PyObject_HEAD  // expands to `PyObject ob_base;` which has unknown size

   int my_data;
} CustomObject;

static PyType_Spec CustomType_spec = {
   ...
   .basicsize = sizeof(CustomObject),
   ...
};
```

모든 클래스 정의, *그리고* 클래스의 데이터에 액세스하는 모든 코드를 다시 작성해야 할 가능성이 큽니다. 이것이 아마도 `abi3t`를 지원하는 데 필요한 가장 큰 변경일 것입니다.

이러한 각 형에 대해, 전체 인스턴스를 위한 `struct`를 정의하는 대신, “추가” 필드만 있는 것을 정의하세요. 추가 필드란 슈퍼 클래스가 아니라 여러분의 클래스에만 있는 필드입니다:

```c
typedef struct {
   int my_data;
} CustomObjectData;
```

이름을 변경하세요. 구조체를 사용하는 거의 모든 코드를 변경해야 하며(특히, 새 구조체에 대한 포인터는 `PyObject*`와 서로 캐스트할 수 없습니다), 이름을 변경하면 사용하는 곳이 컴파일러 에러로 드러납니다. (`typeof`, C++ `auto` 또는 형 이름을 입력하지 않는 비슷한 방법을 사용한다면, 이 방법은 통하지 않습니다. 특히 주의하고, 정의되지 않은 동작을 감지하는 도구를 실행하는 것을 고려하세요.)

그런 다음, 클래스를 만들려면, *전체* 인스턴스 크기가 아니라 “추가” 저장 공간을 나타내는 *음수* `basicsize`를 사용하세요:

```c
static PyType_Spec CustomType_spec = {
   ...
   .basicsize = -sizeof(CustomObjectData), /* note the minus sign */
   ...
};
```

[`Py_tp_members`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_tp_members "Py_tp_members")를 사용한다면, 각 멤버에 [`Py_RELATIVE_OFFSET`](https://docs.python.org/3.15/c-api/structures.html#c.Py_RELATIVE_OFFSET "Py_RELATIVE_OFFSET") 플래그를 설정하고 [`offset`](https://docs.python.org/3.15/c-api/structures.html#c.PyMemberDef.offset "PyMemberDef.offset")을 새 구조체에 상대적으로 지정하세요.

### 사용자 정의 형 데이터 액세스

이제 어려운 부분입니다. 이 구조체에 액세스해야 하는 모든 코드에서, `PyObject *`로부터 `CustomObjectData *` 포인터를 가져오기 위해 추가적인 [`PyObject_GetTypeData()`](https://docs.python.org/3.15/c-api/object.html#c.PyObject_GetTypeData "PyObject_GetTypeData") 호출이 필요합니다:

```c
PyObject *obj = ...;
CustomObjectData *data = PyObject_GetTypeData(obj, cls);
```

이 호출에는 클래스의 *형 객체*(`cls`)가 필요함에 유의하세요.

클래스를 서브 클래싱할 수 없다면(즉, [`Py_TPFLAGS_BASETYPE`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_TPFLAGS_BASETYPE "Py_TPFLAGS_BASETYPE") 플래그를 사용하지 않는다면), `cls`는 `Py_TYPE(obj)`가 됩니다. 그렇지 않다면, `PyObject_GetTypeData()`에 `Py_TYPE`을 **사용하지 마세요**. 관련 없는 서브 클래스에 예약된 메모리를 반환할 수 있습니다! 예를 들어, 사용자가 다음과 같은 서브 클래스를 만들면:

```python
class Sub(YourCustomClass):
   __slots__ = ('a', 'b')
```

`Py_TYPE(obj)`는 `Sub`이고, 하부 메모리는 다음과 같은 모습일 수 있습니다:

```text
╭─ PyObject *obj
│              ╭─ the pointer you want
│              │                    ╭─ PyObject_GetTypeData(obj, Py_TYPE(obj))
▼              ▼                    ▼
┌──────────┬───┬────────────────┬───┬─────────────┬───┬─────────────┐
│ PyObject │...│ CustomTypeData │...│ PyObject *a │...│ PyObject *b │
└──────────┴───┴────────────────┴───┴─────────────┴───┴─────────────┘
```

(줄임표는 있을 수 있는 채움을 나타냅니다. 이 메모리 배치는 보장되지 않음에 유의하세요. 향후 버전의 파이썬은 다른 채움을 추가하거나 심지어 구조체의 순서를 바꿀 수도 있습니다.)

올바른 클래스를 얻는 두 가지 주요 방법이 있습니다:

- 인스턴스 메서드에서는, 구현이 [`PyCMethod`](https://docs.python.org/3.15/c-api/structures.html#c.PyCMethod "PyCMethod") 서명(과 [`PyMethodDef.ml_flags`](https://docs.python.org/3.15/c-api/structures.html#c.PyMethodDef.ml_flags "PyMethodDef.ml_flags")의 [`METH_METHOD`](https://docs.python.org/3.15/c-api/structures.html#c.METH_METHOD "METH_METHOD") 비트)을 사용하고, 클래스를 `defining_class` 인자로 받을 수 있습니다.
- 그렇지 않으면, [`Py_tp_token`](https://docs.python.org/3.15/c-api/type.html#c.Py_tp_token "Py_tp_token") 슬롯을 사용하여 클래스에 고유한 정적 토큰을 부여하고, 다음을 사용하세요:

  ```c
  PyTypeObject *cls;
  if (PyType_GetBaseByToken(Py_TYPE(obj), my_tp_token, &cls) < 0) {
      /* handle error */
  }
  CustomObjectData *data = PyObject_GetTypeData(obj, cls);
  Py_DECREF(cls);
  ```

  형 토큰은 [이 안내서의 앞부분](#abi3t-migration-module-token)에서 다룬 모듈 토큰과 비슷하게 동작합니다.

## 빌드 시점 조건문 피하기

확장을 *빌드하는* 데 사용한 파이썬 버전을 식별하는 API가 코드에 있는지 확인하세요. 이것은 더 이상 확장이 실행되는 파이썬에 대응하지 않으므로, 이 정보를 사용하는 코드는 변경해야 하는 경우가 많습니다. 확인할 매크로는 다음과 같습니다:

- [`PY_VERSION_HEX`](https://docs.python.org/3.15/c-api/apiabiversion.html#c.PY_VERSION_HEX "PY_VERSION_HEX"), [`PY_MAJOR_VERSION`](https://docs.python.org/3.15/c-api/apiabiversion.html#c.PY_MAJOR_VERSION "PY_MAJOR_VERSION"),
  [`PY_MINOR_VERSION`](https://docs.python.org/3.15/c-api/apiabiversion.html#c.PY_MINOR_VERSION "PY_MINOR_VERSION"):

  - 실행 시간 버전을 얻으려면, [`Py_Version`](https://docs.python.org/3.15/c-api/apiabiversion.html#c.Py_Version "Py_Version")을 사용하세요.
  - 어떤 C API를 사용할 수 있는지 판단하려면, [`Py_TARGET_ABI3T`](https://docs.python.org/3.15/c-api/stable.html#c.Py_TARGET_ABI3T "Py_TARGET_ABI3T")를 사용하세요. 이 매크로는 지원하는 최소 버전으로 설정됩니다.
- [`Py_GIL_DISABLED`](../using/configure.md#c.Py_GIL_DISABLED "Py_GIL_DISABLED"): `abi3t`에서, 이 매크로는 항상 정의됩니다. (GIL은 실행 시간에 활성화될 수 있으므로) 자유 스레드 파이썬에서 동작하는 코드는 GIL이 활성화된 상태에서도 *동작해야 하며*, (어떤 이유로 한 번에 둘 이상의 [연결된 스레드 상태](../glossary.md#term-attached-thread-state)가 필요하지 않는 한) 보통 *동작합니다*.

## 추가 코드 변경

여전히 컴파일러 에러나 경고가 남아 있다면, 수정할 방법을 찾으세요. 아쉽게도, 이 안내서는 제한적이며, 확장에 필요할 수 있는 모든 코드 변경을 다룰 수는 없습니다.

다른 확장 작성자도 겪을 수 있는 문제를 발견하면, 이 안내서에 대해 [이슈를 보고하는 것](../bugs.md#reporting-documentation-bugs)(또는 풀 리퀘스트를 보내는 것)을 고려하세요.

`abi3t`의 현재 버전에서는 문제를 해결할 수 없을 수도 있습니다. 그런 경우, 문제를 보고하면 CPython의 다음 버전에서 우선순위를 부여하는 데 도움이 될 수 있습니다.

## 태그 지정과 배포

`abi3t`를 지원하는 빌드 도구를 사용하고 있다면, 확장은 준비되었지만, 올바르게 빌드되었는지 확인해 보는 것이 좋습니다.

`abi3t`로 빌드된 확장은 다음과 같은 확장자를 가져야 합니다:

- 윈도우: `.pyd` (다른 확장과 마찬가지입니다).
- 리눅스, macOS 및 `.so` 접미사를 사용하는 다른 시스템: `.abi3t.so` (`.cpython-315t.so`나 `.abi3.so`가 **아닙니다**). 자유 스레드 빌드와 비 자유 스레드 빌드 모두 `.abi3t.so` 확장을 로드함에 유의하세요.
- 다른 시스템: 배포자에게 문의하고, 가능하다면 이 안내서를 갱신해 주세요.

확장을 *휠*로 배포한다면, 다음 태그를 사용하세요:

- 파이썬 태그: `cp3XX`, 여기서 *XX*는 확장이 빌드된 최소 파이썬 버전입니다. (예를 들어, `Py_TARGET_ABI3T`를 `0x30f0000`으로 설정했다면 `cp315`. 더 많은 값은 [Compiling for Stable ABI](https://docs.python.org/3.15/c-api/stable.html#abi3-compiling)을 참조하세요.)
- ABI 태그: `abi3.abi3t`. 이것은 비 자유 스레드 빌드와 자유 스레드 빌드를 모두 지원함을 나타내는 *압축된 태그 집합(compressed tag set)*입니다.

예를 들어, 휠 파일명은 다음과 같은 모습일 수 있습니다:

```text
myproject-1.0-cp315-abi3.abi3t-macosx_11_0_arm64.whl
```

더 보기

PyPA 패키지 배포 메타데이터의 [플랫폼 호환성 태그](https://packaging.python.org/en/latest/specifications/platform-compatibility-tags/).

파일명이나 태그가 올바르지 않으면, 수정하세요.

## 테스트

CPython의 여러 버전과 호환되는 확장을 빌드할 때는, 지원하는 각 버전(예를 들어 3.15, 3.16 등)으로 항상 *테스트*해야 함에 유의하세요. 안정 ABI는 *ABI* 호환성만 보장합니다. 동작 변경도 있을 수 있는데, ([**PEP 387**](https://peps.python.org/pep-0387/)에서 다루는) 의도적인 것과 버그가 모두 있을 수 있습니다.

CPython의 자유 스레드 빌드와 비 자유 스레드 빌드 모두에서 테스트를 실행하세요.

테스트를 통과했다면, 축하합니다! `abi3t` 확장을 갖게 되었습니다.
