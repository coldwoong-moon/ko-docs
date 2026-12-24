<!-- 원문: https://docs.python.org/3.15/howto/free-threading-extensions.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 자유 스레딩을 위한 C API 확장 지원

3.13 릴리스부터 CPython은 [자유 스레딩](../glossary.md#term-free-threading)이라는 구성에서 [전역 인터프리터 록](../glossary.md#term-global-interpreter-lock) (GIL)을 비활성화한 상태로 실행하는 것을 지원합니다. 이 문서는 자유 스레딩을 지원하도록 C API 확장을 조정하는 방법을 설명합니다.

## C에서 자유 스레드 빌드 식별하기

CPython C API는 `Py_GIL_DISABLED` 매크로를 노출합니다: 자유 스레드 빌드에서는 `1`로 정의되고, 일반 빌드에서는 정의되지 않습니다. 이를 사용하여 자유 스레드 빌드에서만 실행되는 코드를 활성화할 수 있습니다:

```c
#ifdef Py_GIL_DISABLED
/* code that only runs in the free-threaded build */
#endif
```

참고

윈도우에서 이 매크로는 자동으로 정의되지 않으며, 빌드할 때 컴파일러에 지정해야 합니다. [`sysconfig.get_config_var()`](../library/sysconfig.md#sysconfig.get_config_var "sysconfig.get_config_var") 함수를 사용하여 현재 실행 중인 인터프리터에 매크로가 정의되었는지 확인할 수 있습니다.

## 모듈 초기화

확장 모듈은 GIL이 비활성화된 상태로 실행하는 것을 지원한다고 명시적으로 표시해야 합니다; 그렇지 않으면 확장을 임포트할 때 경고가 발생하고 런타임에 GIL이 활성화됩니다.

확장 모듈이 GIL이 비활성화된 상태로 실행하는 것을 지원함을 표시하는 방법은 확장이 다단계 초기화를 사용하는지 단단계 초기화를 사용하는지에 따라 두 가지가 있습니다.

### 다단계 초기화

[다단계 초기화](https://docs.python.org/3.15/c-api/extension-modules.html#multi-phase-initialization)를 사용하는 확장([`PyModuleDef_Init()`](https://docs.python.org/3.15/c-api/extension-modules.html#c.PyModuleDef_Init "PyModuleDef_Init"), [`PyModExport_*`](https://docs.python.org/3.15/c-api/extension-modules.html#c.PyModExport_modulename "PyModExport_modulename") 내보내기 훅, [`PyModule_FromSlotsAndSpec()`](https://docs.python.org/3.15/c-api/module.html#c.PyModule_FromSlotsAndSpec "PyModule_FromSlotsAndSpec") 같은 함수)은 모듈 정의에 [`Py_mod_gil`](https://docs.python.org/3.15/c-api/module.html#c.Py_mod_gil "Py_mod_gil") 슬롯을 추가해야 합니다. 확장이 이전 버전의 CPython을 지원한다면, [`PY_VERSION_HEX`](https://docs.python.org/3.15/c-api/apiabiversion.html#c.PY_VERSION_HEX "PY_VERSION_HEX") 검사로 슬롯을 보호해야 합니다.

```c
static struct PyModuleDef_Slot module_slots[] = {
    ...
#if PY_VERSION_HEX >= 0x030D0000
    {Py_mod_gil, Py_MOD_GIL_NOT_USED},
#endif
    {0, NULL}
};
```

### 단단계 초기화

레거시 [단단계 초기화](https://docs.python.org/3.15/c-api/extension-modules.html#single-phase-initialization)(즉, [`PyModule_Create()`](https://docs.python.org/3.15/c-api/module.html#c.PyModule_Create "PyModule_Create"))를 사용하는 확장은 GIL이 비활성화된 상태로 실행하는 것을 지원함을 표시하기 위해 [`PyUnstable_Module_SetGIL()`](https://docs.python.org/3.15/c-api/module.html#c.PyUnstable_Module_SetGIL "PyUnstable_Module_SetGIL")을 호출해야 합니다. 이 함수는 자유 스레드 빌드에서만 정의되므로, 일반 빌드에서 컴파일 에러를 피하려면 `#ifdef Py_GIL_DISABLED`로 호출을 보호해야 합니다.

```c
static struct PyModuleDef moduledef = {
    PyModuleDef_HEAD_INIT,
    ...
};

PyMODINIT_FUNC
PyInit_mymodule(void)
{
    PyObject *m = PyModule_Create(&moduledef);
    if (m == NULL) {
        return NULL;
    }
#ifdef Py_GIL_DISABLED
    PyUnstable_Module_SetGIL(m, Py_MOD_GIL_NOT_USED);
#endif
    return m;
}
```

## 일반적인 API 지침

대부분의 C API는 스레드 안전하지만, 몇 가지 예외가 있습니다.

- **구조체 필드**: 필드가 동시에 수정될 수 있으면, 파이썬 C API 객체나 구조체의 필드에 직접 액세스하는 것은 스레드 안전하지 않습니다.
- **매크로**: [`PyList_GET_ITEM`](https://docs.python.org/3.15/c-api/list.html#c.PyList_GET_ITEM "PyList_GET_ITEM"), [`PyList_SET_ITEM`](https://docs.python.org/3.15/c-api/list.html#c.PyList_SET_ITEM "PyList_SET_ITEM") 같은 접근자 매크로와 [`PySequence_Fast()`](https://docs.python.org/3.15/c-api/sequence.html#c.PySequence_Fast "PySequence_Fast")가 반환한 객체를 사용하는 [`PySequence_Fast_GET_SIZE`](https://docs.python.org/3.15/c-api/sequence.html#c.PySequence_Fast_GET_SIZE "PySequence_Fast_GET_SIZE") 같은 매크로는 에러 검사나 록을 수행하지 않습니다. 컨테이너 객체가 동시에 수정될 수 있으면 이러한 매크로는 스레드 안전하지 않습니다.
- **빌린 참조**: [빌린 참조](../glossary.md#term-borrowed-reference)를 반환하는 C API 함수는 포함하는 객체가 동시에 수정되면 스레드 안전하지 않을 수 있습니다. 자세한 정보는 [빌린 참조](#id2) 절을 참조하세요.

### 컨테이너 스레드 안전성

[`PyListObject`](https://docs.python.org/3.15/c-api/list.html#c.PyListObject "PyListObject"), [`PyDictObject`](https://docs.python.org/3.15/c-api/dict.html#c.PyDictObject "PyDictObject") 및 [`PySetObject`](https://docs.python.org/3.15/c-api/set.html#c.PySetObject "PySetObject") 같은 컨테이너는 자유 스레드 빌드에서 내부 록을 수행합니다. 예를 들어 [`PyList_Append()`](https://docs.python.org/3.15/c-api/list.html#c.PyList_Append "PyList_Append")는 항목을 추가하기 전에 리스트를 잠급니다.

#### `PyDict_Next`

주목할 만한 예외는 딕셔너리를 잠그지 않는 [`PyDict_Next()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_Next "PyDict_Next")입니다. 딕셔너리가 동시에 수정될 수 있으면, 딕셔너리를 이터레이트하는 동안 [`Py_BEGIN_CRITICAL_SECTION`](https://docs.python.org/3.15/c-api/synchronization.html#c.Py_BEGIN_CRITICAL_SECTION "Py_BEGIN_CRITICAL_SECTION")을 사용하여 보호해야 합니다:

```c
Py_BEGIN_CRITICAL_SECTION(dict);
PyObject *key, *value;
Py_ssize_t pos = 0;
while (PyDict_Next(dict, &pos, &key, &value)) {
    ...
}
Py_END_CRITICAL_SECTION();
```

## 빌린 참조

일부 C API 함수는 [빌린 참조](../glossary.md#term-borrowed-reference)를 반환합니다. 포함하는 객체가 동시에 수정되면 이러한 API는 스레드 안전하지 않습니다. 예를 들어 리스트가 동시에 수정될 수 있으면 [`PyList_GetItem()`](https://docs.python.org/3.15/c-api/list.html#c.PyList_GetItem "PyList_GetItem")을 사용하는 것은 안전하지 않습니다.

다음 표는 일부 빌린 참조 API와 [강한 참조](../glossary.md#term-strong-reference)를 반환하는 대체 API를 나열합니다.

| 빌린 참조 API | 강한 참조 API |
| --- | --- |
| [`PyList_GetItem()`](https://docs.python.org/3.15/c-api/list.html#c.PyList_GetItem "PyList_GetItem") | [`PyList_GetItemRef()`](https://docs.python.org/3.15/c-api/list.html#c.PyList_GetItemRef "PyList_GetItemRef") |
| [`PyList_GET_ITEM()`](https://docs.python.org/3.15/c-api/list.html#c.PyList_GET_ITEM "PyList_GET_ITEM") | [`PyList_GetItemRef()`](https://docs.python.org/3.15/c-api/list.html#c.PyList_GetItemRef "PyList_GetItemRef") |
| [`PyDict_GetItem()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_GetItem "PyDict_GetItem") | [`PyDict_GetItemRef()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_GetItemRef "PyDict_GetItemRef") |
| [`PyDict_GetItemWithError()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_GetItemWithError "PyDict_GetItemWithError") | [`PyDict_GetItemRef()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_GetItemRef "PyDict_GetItemRef") |
| [`PyDict_GetItemString()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_GetItemString "PyDict_GetItemString") | [`PyDict_GetItemStringRef()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_GetItemStringRef "PyDict_GetItemStringRef") |
| [`PyDict_SetDefault()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_SetDefault "PyDict_SetDefault") | [`PyDict_SetDefaultRef()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_SetDefaultRef "PyDict_SetDefaultRef") |
| [`PyDict_Next()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_Next "PyDict_Next") | 없음 ([PyDict_Next](#pydict-next)를 참조하세요) |
| `PyWeakref_GetObject()` | [`PyWeakref_GetRef()`](https://docs.python.org/3.15/c-api/weakref.html#c.PyWeakref_GetRef "PyWeakref_GetRef") |
| `PyWeakref_GET_OBJECT()` | [`PyWeakref_GetRef()`](https://docs.python.org/3.15/c-api/weakref.html#c.PyWeakref_GetRef "PyWeakref_GetRef") |
| [`PyImport_AddModule()`](https://docs.python.org/3.15/c-api/import.html#c.PyImport_AddModule "PyImport_AddModule") | [`PyImport_AddModuleRef()`](https://docs.python.org/3.15/c-api/import.html#c.PyImport_AddModuleRef "PyImport_AddModuleRef") |
| [`PyCell_GET()`](https://docs.python.org/3.15/c-api/cell.html#c.PyCell_GET "PyCell_GET") | [`PyCell_Get()`](https://docs.python.org/3.15/c-api/cell.html#c.PyCell_Get "PyCell_Get") |

빌린 참조를 반환하는 모든 API가 문제가 되는 것은 아닙니다. 예를 들어 튜플은 불변이므로 [`PyTuple_GetItem()`](https://docs.python.org/3.15/c-api/tuple.html#c.PyTuple_GetItem "PyTuple_GetItem")은 안전합니다. 마찬가지로 위 API의 모든 사용이 문제가 되는 것도 아닙니다. 예를 들어 [`PyDict_GetItem()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_GetItem "PyDict_GetItem")은 함수 호출에서 키워드 인자 딕셔너리를 구문 분석하는 데 자주 사용됩니다; 이러한 키워드 인자 딕셔너리는 사실상 비공개(다른 스레드가 액세스할 수 없음)이므로, 해당 컨텍스트에서 빌린 참조를 사용하는 것은 안전합니다.

이러한 함수 중 일부는 파이썬 3.13에서 추가되었습니다. [pythoncapi-compat](https://github.com/python/pythoncapi-compat) 패키지를 사용하여 이전 파이썬 버전에 이러한 함수의 구현을 제공할 수 있습니다.

## 메모리 할당 API

파이썬의 메모리 관리 C API는 “raw”, “mem” 및 “object”의 세 가지 서로 다른 [할당 도메인](https://docs.python.org/3.15/c-api/memory.html#id1)에서 함수를 제공합니다. 스레드 안전을 위해, 자유 스레드 빌드는 파이썬 객체만 object 도메인을 사용하여 할당하고, 모든 파이썬 객체를 해당 도메인을 사용하여 할당할 것을 요구합니다. 이는 단지 모범 사례일 뿐 엄격한 요구 사항이 아니었던 이전 파이썬 버전과 다릅니다.

참고

확장에서 [`PyObject_Malloc()`](https://docs.python.org/3.15/c-api/memory.html#c.PyObject_Malloc "PyObject_Malloc")이 사용된 곳을 찾아 할당된 메모리가 파이썬 객체에 사용되는지 확인하세요. 버퍼를 할당하려면 `PyObject_Malloc()` 대신 [`PyMem_Malloc()`](https://docs.python.org/3.15/c-api/memory.html#c.PyMem_Malloc "PyMem_Malloc")을 사용하세요.

## 스레드 상태와 GIL API

파이썬은 스레드 상태와 GIL을 관리하기 위한 함수와 매크로 집합을 제공합니다. 예를 들면 다음과 같습니다:

- [`PyThreadState_Ensure()`](https://docs.python.org/3.15/c-api/threads.html#c.PyThreadState_Ensure "PyThreadState_Ensure"), [`PyThreadState_EnsureFromView()`](https://docs.python.org/3.15/c-api/threads.html#c.PyThreadState_EnsureFromView "PyThreadState_EnsureFromView") 및 [`PyThreadState_Release()`](https://docs.python.org/3.15/c-api/threads.html#c.PyThreadState_Release "PyThreadState_Release")
- [`PyGILState_Ensure()`](https://docs.python.org/3.15/c-api/threads.html#c.PyGILState_Ensure "PyGILState_Ensure")와 [`PyGILState_Release()`](https://docs.python.org/3.15/c-api/threads.html#c.PyGILState_Release "PyGILState_Release")
- [`PyEval_SaveThread()`](https://docs.python.org/3.15/c-api/threads.html#c.PyEval_SaveThread "PyEval_SaveThread")와 [`PyEval_RestoreThread()`](https://docs.python.org/3.15/c-api/threads.html#c.PyEval_RestoreThread "PyEval_RestoreThread")
- [`Py_BEGIN_ALLOW_THREADS`](https://docs.python.org/3.15/c-api/threads.html#c.Py_BEGIN_ALLOW_THREADS "Py_BEGIN_ALLOW_THREADS")와 [`Py_END_ALLOW_THREADS`](https://docs.python.org/3.15/c-api/threads.html#c.Py_END_ALLOW_THREADS "Py_END_ALLOW_THREADS")

[GIL](../glossary.md#term-GIL)이 비활성화된 경우에도, 자유 스레드 빌드에서 스레드 상태를 관리하려면 이러한 함수를 여전히 사용해야 합니다. 예를 들어 파이썬 외부에서 스레드를 만들면, 파이썬 API를 호출하기 전에 [`PyThreadState_Ensure()`](https://docs.python.org/3.15/c-api/threads.html#c.PyThreadState_Ensure "PyThreadState_Ensure")를 호출하여 스레드에 유효한 파이썬 스레드 상태가 있도록 해야 합니다.

다른 스레드가 [순환 가비지 수거기](../glossary.md#term-garbage-collection)를 실행할 수 있도록, I/O나 록 획득과 같은 블로킹 연산 전후에 계속 [`PyEval_SaveThread()`](https://docs.python.org/3.15/c-api/threads.html#c.PyEval_SaveThread "PyEval_SaveThread")나 [`Py_BEGIN_ALLOW_THREADS`](https://docs.python.org/3.15/c-api/threads.html#c.Py_BEGIN_ALLOW_THREADS "Py_BEGIN_ALLOW_THREADS")를 호출해야 합니다.

## 내부 확장 상태 보호하기

확장에는 이전에 GIL로 보호되던 내부 상태가 있을 수 있습니다. 이 상태를 보호하기 위해 록을 추가해야 할 수 있습니다. 접근 방식은 확장에 따라 다르지만, 몇 가지 일반적인 패턴은 다음과 같습니다:

- **캐시**: 전역 캐시는 공유 상태의 흔한 원인입니다. 캐시를 보호하기 위해 록을 사용하거나, 캐시가 성능에 중요하지 않다면 자유 스레드 빌드에서 캐시를 비활성화하는 것을 고려하세요.
- **전역 상태**: 전역 상태는 록으로 보호하거나 스레드 로컬 저장소로 옮겨야 할 수 있습니다. C11과 C++11은 [스레드 로컬 저장소](https://en.cppreference.com/w/c/language/storage_duration)를 위해 `thread_local`이나 `_Thread_local`을 제공합니다.

## 임계 구역

자유 스레드 빌드에서 CPython은 그렇지 않았으면 GIL로 보호되었을 데이터를 보호하기 위해 “임계 구역(critical section)”이라는 메커니즘을 제공합니다. 확장 작성자가 내부 임계 구역 구현과 직접 상호 작용하지 않을 수도 있지만, 자유 스레드 빌드에서 특정 C API 함수를 사용하거나 공유 상태를 관리할 때는 그 동작을 이해하는 것이 매우 중요합니다.

### 임계 구역이란 무엇인가?

개념적으로 임계 구역은 단순한 뮤텍스 위에 구축된 교착 상태 회피 계층으로 작동합니다. 각 스레드는 활성 임계 구역의 스택을 유지합니다. 스레드가 임계 구역과 연관된 록을 획득해야 할 때(예를 들어 [`PyDict_SetItem()`](https://docs.python.org/3.15/c-api/dict.html#c.PyDict_SetItem "PyDict_SetItem") 같은 스레드 안전한 C API 함수를 호출할 때 묵시적으로, 또는 매크로를 사용하여 명시적으로), 하부 뮤텍스를 획득하려고 시도합니다.

### 임계 구역 사용하기

임계 구역을 사용하기 위한 주요 API는 다음과 같습니다:

- [`Py_BEGIN_CRITICAL_SECTION`](https://docs.python.org/3.15/c-api/synchronization.html#c.Py_BEGIN_CRITICAL_SECTION "Py_BEGIN_CRITICAL_SECTION")과 [`Py_END_CRITICAL_SECTION`](https://docs.python.org/3.15/c-api/synchronization.html#c.Py_END_CRITICAL_SECTION "Py_END_CRITICAL_SECTION") - 단일 객체를 잠그는 데 사용합니다
- [`Py_BEGIN_CRITICAL_SECTION2`](https://docs.python.org/3.15/c-api/synchronization.html#c.Py_BEGIN_CRITICAL_SECTION2 "Py_BEGIN_CRITICAL_SECTION2")와 [`Py_END_CRITICAL_SECTION2`](https://docs.python.org/3.15/c-api/synchronization.html#c.Py_END_CRITICAL_SECTION2 "Py_END_CRITICAL_SECTION2") - 두 객체를 동시에 잠그는 데 사용합니다

이러한 매크로는 새로운 지역 스코프를 만들기 때문에, 짝을 맞춰 사용해야 하며 같은 C 스코프에 나타나야 합니다. 자유 스레드가 아닌 빌드에서 이러한 매크로는 아무 작업도 하지 않으므로, 두 빌드 유형을 모두 지원해야 하는 코드에 안전하게 추가할 수 있습니다.

임계 구역의 흔한 용도는 객체의 내부 어트리뷰트에 액세스하는 동안 객체를 잠그는 것입니다. 예를 들어 확장형에 내부 count 필드가 있으면, 해당 필드를 읽거나 쓰는 동안 임계 구역을 사용할 수 있습니다:

```c
// read the count, returns new reference to internal count value
PyObject *result;
Py_BEGIN_CRITICAL_SECTION(obj);
result = Py_NewRef(obj->count);
Py_END_CRITICAL_SECTION();
return result;

// write the count, consumes reference from new_count
Py_BEGIN_CRITICAL_SECTION(obj);
obj->count = new_count;
Py_END_CRITICAL_SECTION();
```

### 임계 구역의 작동 방식

전통적인 록과 달리, 임계 구역은 전체 기간 동안 배타적 액세스를 보장하지 않습니다. 스레드가 임계 구역을 보유하는 동안 블록하게 되면(예를 들어 다른 록을 획득하거나 I/O를 수행하여), 임계 구역은 일시적으로 중단되고(모든 록이 해제됩니다), 블로킹 연산이 완료되면 재개됩니다.

이 동작은 스레드가 블로킹 호출을 할 때 GIL에 일어나는 일과 유사합니다. 주요 차이점은 다음과 같습니다:

- 임계 구역은 전역적이 아니라 객체별로 작동합니다
- 임계 구역은 각 스레드 내에서 스택 규율을 따릅니다 (“begin”과 “end” 매크로는 짝을 이루고 같은 스코프 내에 있어야 하므로 이를 강제합니다)
- 임계 구역은 잠재적인 블로킹 연산 전후에 자동으로 록을 해제하고 다시 획득합니다

### 교착 상태 회피

임계 구역은 두 가지 방식으로 교착 상태를 피하는 데 도움이 됩니다:

1. 스레드가 다른 스레드가 이미 보유하고 있는 록을 획득하려고 하면, 먼저 모든 활성 임계 구역을 중단하여 해당 록을 일시적으로 해제합니다
2. 블로킹 연산이 완료되면, 가장 위에 있는 임계 구역만 먼저 다시 획득합니다

이는 내부 임계 구역이 외부 임계 구역을 중단할 수 있으므로, 여러 객체를 한꺼번에 잠그기 위해 중첩된 임계 구역에 의존할 수 없음을 의미합니다. 대신 두 객체를 동시에 잠그려면 [`Py_BEGIN_CRITICAL_SECTION2`](https://docs.python.org/3.15/c-api/synchronization.html#c.Py_BEGIN_CRITICAL_SECTION2 "Py_BEGIN_CRITICAL_SECTION2")를 사용하세요.

위에서 설명한 록은 [`PyMutex`](https://docs.python.org/3.15/c-api/synchronization.html#c.PyMutex "PyMutex") 기반 록만을 말한다는 점에 유의하세요. 임계 구역 구현은 POSIX 뮤텍스처럼 사용 중일 수 있는 다른 록 메커니즘에 대해 알지 못하며 영향을 주지도 않습니다. 또한 어떤 `PyMutex`에서든 블록하면 임계 구역이 중단되지만, 임계 구역의 일부인 뮤텍스만 해제된다는 점에 유의하세요. `PyMutex`를 임계 구역 없이 사용하면 해제되지 않으므로 같은 교착 상태 회피를 얻지 못합니다.

### 중요한 고려 사항

- 임계 구역은 록을 일시적으로 해제하여 다른 스레드가 보호된 데이터를 수정하도록 허용할 수 있습니다. 블록할 수 있는 연산 이후의 데이터 상태에 대해 가정할 때는 주의하세요.
- 록이 일시적으로 해제(중단)될 수 있으므로, 임계 구역에 진입한다고 해서 구역의 전체 기간 동안 보호된 자원에 대한 배타적 액세스가 보장되는 것은 아닙니다. 임계 구역 내의 코드가 블록하는 다른 함수를 호출하면(예를 들어 다른 록을 획득하거나 블로킹 I/O를 수행하면), 스레드가 임계 구역을 통해 보유한 모든 록이 해제됩니다. 이는 블로킹 호출 중에 GIL이 해제될 수 있는 것과 유사합니다.
- 어느 시점에서든 가장 최근에 진입한(가장 위에 있는) 임계 구역과 연관된 록만 보유하고 있음이 보장됩니다. 외부의 중첩된 임계 구역에 대한 록은 중단되었을 수 있습니다.
- 이러한 API로는 최대 두 개의 객체를 동시에 잠글 수 있습니다. 더 많은 객체를 잠가야 한다면 코드를 재구성해야 합니다.
- 같은 객체를 두 번 잠그려고 해도 임계 구역은 교착 상태에 빠지지 않지만, 이러한 사용 사례에서는 전용으로 만들어진 재진입 록보다 효율성이 떨어집니다.
- [`Py_BEGIN_CRITICAL_SECTION2`](https://docs.python.org/3.15/c-api/synchronization.html#c.Py_BEGIN_CRITICAL_SECTION2 "Py_BEGIN_CRITICAL_SECTION2")를 사용할 때 객체의 순서는 정확성에 영향을 주지 않지만(구현이 교착 상태 회피를 처리합니다), 항상 일관된 순서로 객체를 잠그는 것이 좋은 관행입니다.
- 임계 구역 매크로는 주로 위에서 설명한 교착 상태 시나리오에 취약한 내부 CPython 연산에 관련될 수 있는 *파이썬 객체*에 대한 액세스를 보호하기 위한 것임을 기억하세요. 순수하게 내부적인 확장 상태를 보호하는 데는 표준 뮤텍스나 다른 동기화 기본 요소가 더 적절할 수 있습니다.

### 객체별 록 (`ob_mutex`)

자유 스레드 빌드에서 각 파이썬 객체에는 [`PyMutex`](https://docs.python.org/3.15/c-api/synchronization.html#c.PyMutex "PyMutex") 형의 [`ob_mutex`](https://docs.python.org/3.15/c-api/structures.html#c.PyObject.ob_mutex "PyObject.ob_mutex") 필드가 있습니다. 이 뮤텍스는 **임계 구역 API에서 사용하도록 예약되어 있습니다** ([`Py_BEGIN_CRITICAL_SECTION`](https://docs.python.org/3.15/c-api/synchronization.html#c.Py_BEGIN_CRITICAL_SECTION "Py_BEGIN_CRITICAL_SECTION") / [`Py_END_CRITICAL_SECTION`](https://docs.python.org/3.15/c-api/synchronization.html#c.Py_END_CRITICAL_SECTION "Py_END_CRITICAL_SECTION")).

경고

`PyMutex_Lock(&obj->ob_mutex)`로 `ob_mutex`를 직접 잠그지 **마세요**. 같은 뮤텍스에서 직접적인 `PyMutex_Lock` 호출과 임계 구역 API를 섞으면 교착 상태가 발생할 수 있습니다.

자신의 코드가 특정 객체 형에 임계 구역을 전혀 사용하지 않더라도, **CPython 내부에서는 모든 파이썬 객체에 임계 구역 API를 사용할 수 있습니다**.

확장형에 자체 록이 필요하면, 객체 구조체에 별도의 [`PyMutex`](https://docs.python.org/3.15/c-api/synchronization.html#c.PyMutex "PyMutex") 필드(또는 다른 동기화 기본 요소)를 추가하세요. `PyMutex`는 매우 가벼우므로, 하나를 추가로 두는 비용은 무시할 만합니다.

## 자유 스레드 빌드를 위한 확장 빌드하기

C API 확장은 자유 스레드 빌드를 위해 별도로 빌드해야 합니다. 휠, 공유 라이브러리 및 바이너리는 `t` 접미사로 표시됩니다.

- [pypa/manylinux](https://github.com/pypa/manylinux)는 `python3.14t`와 같이 `t` 접미사가 붙은 자유 스레드 빌드를 지원합니다.
- [pypa/cibuildwheel](https://github.com/pypa/cibuildwheel)은 파이썬 3.14 이상의 자유 스레드 빌드를 위한 휠 빌드를 지원합니다.

### 제한된 C API와 안정 ABI

자유 스레드 빌드는 현재 [제한된 C API](https://docs.python.org/3.15/c-api/stable.html#limited-c-api)나 안정 ABI를 지원하지 않습니다. [setuptools](https://setuptools.pypa.io/en/latest/setuptools.html)를 사용하여 확장을 빌드하고 현재 `py_limited_api=True`를 설정하고 있다면, `py_limited_api=not sysconfig.get_config_var("Py_GIL_DISABLED")`를 사용하여 자유 스레드 빌드로 빌드할 때 제한된 API를 사용하지 않도록 할 수 있습니다.

참고

자유 스레드 빌드를 위해 별도의 휠을 빌드해야 합니다. 현재 안정 ABI를 사용한다면, 자유 스레드가 아닌 여러 파이썬 버전에 대해 단일 휠을 계속 빌드할 수 있습니다.

### Windows

공식 윈도우 설치 프로그램의 제한으로 인해, 소스에서 확장을 빌드할 때 `Py_GIL_DISABLED=1`을 수동으로 정의해야 합니다.

더 보기

[자유 스레딩의 사용을 지원하기 위한 확장 모듈 이식](https://py-free-threading.github.io/porting/): 커뮤니티에 의해 지원되는 자유 스레딩 사용 지원에 대한 이식 가이드로, 확장 모듈 작성자를 위한 가이드입니다.
