<!-- 원문: https://docs.python.org/3.15/howto/isolating-extensions.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 확장 모듈 격리하기

요약

전통적으로 파이썬 확장 모듈에 속한 상태는 프로세스 전체 스코프를 갖는 C `static` 변수에 유지되었습니다. 이 문서는 그러한 프로세스별 상태의 문제점을 설명하고 더 안전한 방법인 모듈별 상태를 보여줍니다.

이 문서는 가능한 경우 모듈별 상태로 전환하는 방법도 설명합니다. 이 전환에는 해당 상태를 위한 공간을 할당하고, 필요에 따라 정적 형에서 힙 형으로 전환하고, 아마도 가장 중요하게는 코드에서 모듈별 상태에 액세스하는 작업이 포함됩니다.

## 이 글을 읽어야 하는 사람

이 지침서는 파이썬 자체가 라이브러리로 사용되는 응용 프로그램에서 확장을 더 안전하게 사용할 수 있게 하려는 [C-API](https://docs.python.org/3.15/c-api/index.html#c-api-index) 확장 유지 관리자를 위해 작성되었습니다.

## 배경

*인터프리터*는 파이썬 코드가 실행되는 컨텍스트입니다. 여기에는 구성(예를 들어 임포트 경로)과 런타임 상태(예를 들어 임포트된 모듈 집합)가 포함됩니다.

파이썬은 한 프로세스에서 여러 인터프리터를 실행하는 것을 지원합니다. 생각해야 할 두 가지 경우가 있습니다. 사용자는 다음과 같이 인터프리터를 실행할 수 있습니다:

- 여러 번의 [`Py_InitializeEx()`](https://docs.python.org/3.15/c-api/interp-lifecycle.html#c.Py_InitializeEx "Py_InitializeEx")/[`Py_FinalizeEx()`](https://docs.python.org/3.15/c-api/interp-lifecycle.html#c.Py_FinalizeEx "Py_FinalizeEx") 주기로, 순차적으로 실행
- [`Py_NewInterpreter()`](https://docs.python.org/3.15/c-api/subinterpreters.html#c.Py_NewInterpreter "Py_NewInterpreter")/[`Py_EndInterpreter()`](https://docs.python.org/3.15/c-api/subinterpreters.html#c.Py_EndInterpreter "Py_EndInterpreter")를 사용하여 “서브 인터프리터”를 관리하면서, 병렬로 실행.

두 경우(와 이들의 조합)는 라이브러리 내에 파이썬을 내장할 때 가장 유용합니다. 라이브러리는 일반적으로 자신을 사용하는 응용 프로그램에 대해 가정해서는 안 되며, 여기에는 프로세스 전체의 “메인 파이썬 인터프리터”를 가정하는 것도 포함됩니다.

역사적으로 파이썬 확장 모듈은 이러한 사용 사례를 잘 처리하지 못했습니다. C `static` 변수는 매우 사용하기 쉬우므로, 많은 확장 모듈(심지어 일부 표준 라이브러리 모듈도)은 *프로세스별* 전역 상태를 사용합니다. 따라서 인터프리터에 국한되어야 하는 데이터가 결국 인터프리터 간에 공유됩니다. 확장 개발자가 주의하지 않으면, 같은 프로세스의 둘 이상의 인터프리터에 모듈이 로드될 때 충돌로 이어지는 에지 케이스가 생기기 매우 쉽습니다.

불행히도 *인터프리터별* 상태는 달성하기 쉽지 않습니다. 확장 작성자는 개발할 때 여러 인터프리터를 염두에 두지 않는 경향이 있으며, 현재는 그 동작을 테스트하기가 번거롭습니다.

### 모듈별 상태의 등장

파이썬의 C API는 인터프리터별 상태에 초점을 맞추는 대신, 더 세분된 *모듈별* 상태를 더 잘 지원하도록 발전하고 있습니다. 이는 C 수준 데이터가 *모듈 객체*에 연결되어야 한다는 뜻입니다. 각 인터프리터는 자체 모듈 객체를 만들어 데이터를 분리합니다. 격리를 테스트하기 위해, 단일 확장에 해당하는 여러 모듈 객체를 단일 인터프리터에 로드할 수도 있습니다.

모듈별 상태는 수명과 자원 소유권에 대해 쉽게 생각할 수 있는 방법을 제공합니다: 확장 모듈은 모듈 객체가 만들어질 때 초기화되고, 해제될 때 정리됩니다. 이런 점에서 모듈은 다른 [PyObject](https://docs.python.org/3.15/c-api/structures.html#c.PyObject "PyObject")*와 다를 바 없습니다; 생각해야 할, 또는 잊어버릴 “인터프리터 종료 시” 훅이 없습니다.

다양한 종류의 “전역”, 즉 프로세스별, 인터프리터별, 스레드별 또는 태스크별 상태에 대한 사용 사례가 있음에 유의하세요. 모듈별 상태를 기본으로 하더라도 이들은 여전히 가능하지만, 예외적인 경우로 취급해야 합니다: 필요하다면 추가적인 주의를 기울이고 테스트해야 합니다. (이 지침서에서는 이를 다루지 않습니다.)

### 격리된 모듈 객체

확장 모듈을 개발할 때 염두에 두어야 할 핵심은 단일 공유 라이브러리에서 여러 모듈 객체를 만들 수 있다는 것입니다. 예를 들어:

```pycon
>>> import sys
>>> import binascii
>>> old_binascii = binascii
>>> del sys.modules['binascii']
>>> import binascii  # create a new module object
>>> old_binascii == binascii
False
```

경험칙상 두 모듈은 완전히 독립적이어야 합니다. 모듈에 국한된 모든 객체와 상태는 모듈 객체 내에 캡슐화되고, 다른 모듈 객체와 공유되지 않으며, 모듈 객체가 할당 해제될 때 정리되어야 합니다. 이는 단지 경험칙이므로 예외가 가능하지만([전역 상태 관리하기](#managing-global-state)를 참조하세요), 에지 케이스에 대해 더 많은 생각과 주의가 필요합니다.

일부 모듈은 덜 엄격한 제한으로도 충분할 수 있지만, 격리된 모듈은 다양한 사용 사례에서 통하는 명확한 기대치와 지침을 설정하기 쉽게 해줍니다.

### 의외의 에지 케이스

격리된 모듈은 몇 가지 의외의 에지 케이스를 만든다는 점에 유의하세요. 가장 두드러지게, 각 모듈 객체는 일반적으로 클래스와 예외를 다른 유사한 모듈과 공유하지 않습니다. [위의 예](#isolated-module-objects)에 이어서, `old_binascii.Error`와 `binascii.Error`는 별개의 객체라는 점에 유의하세요. 다음 코드에서 예외는 잡히지 *않습니다*:

```pycon
>>> old_binascii.Error == binascii.Error
False
>>> try:
...     old_binascii.unhexlify(b'qwertyuiop')
... except binascii.Error:
...     print('boo')
...
Traceback (most recent call last):
  File "<stdin>", line 2, in <module>
binascii.Error: Non-hexadecimal digit found
```

이는 예상된 것입니다. 순수 파이썬 모듈도 같은 방식으로 동작한다는 점에 주목하세요: 이는 파이썬이 작동하는 방식의 일부입니다.

목표는 확장 모듈을 C 수준에서 안전하게 만드는 것이지, 핵(hack)이 직관적으로 동작하게 만드는 것이 아닙니다. `sys.modules`를 “수동으로” 변경하는 것은 핵으로 간주합니다.

## 여러 인터프리터에서 안전한 모듈 만들기

### 전역 상태 관리하기

때로는 파이썬 모듈과 연관된 상태가 해당 모듈이 아니라 전체 프로세스(또는 모듈보다 “더 전역적인” 다른 무언가)에 국한됩니다. 예를 들어:

- `readline` 모듈은 *유일한* 터미널을 관리합니다.
- 회로 기판에서 실행되는 모듈이 *유일한* 온보드 LED를 제어하고자 합니다.

이러한 경우 파이썬 모듈은 전역 상태를 *소유*하는 것이 아니라 전역 상태에 대한 *액세스*를 제공해야 합니다. 가능하면 모듈의 여러 복사본이 (파이썬용이든 다른 언어용이든 다른 라이브러리와 함께) 독립적으로 상태에 액세스할 수 있도록 모듈을 작성하세요. 그것이 가능하지 않으면 명시적인 록을 고려하세요.

프로세스 전역 상태를 사용해야 한다면, 여러 인터프리터와 관련된 문제를 피하는 가장 간단한 방법은 모듈이 프로세스당 두 번 이상 로드되는 것을 명시적으로 방지하는 것입니다. [옵트아웃: 프로세스당 하나의 모듈 객체로 제한하기](#isolating-extensions-optout)을 참조하세요.

### 모듈별 상태 관리하기

모듈별 상태를 사용하려면 [다단계 확장 모듈 초기화](https://docs.python.org/3.15/c-api/extension-modules.html#multi-phase-initialization)를 사용하세요. 이는 모듈이 여러 인터프리터를 올바르게 지원한다는 신호입니다.

`PyModuleDef.m_size`를 양수로 설정하여 모듈에 로컬인 저장 공간을 그 바이트 수만큼 요청하세요. 일반적으로 이는 모듈의 모든 C 수준 상태를 저장할 수 있는 모듈별 `struct`의 크기로 설정됩니다. 특히 C 코드가 작동하는 데 필요한 클래스(예외를 포함하지만 정적 형은 제외)에 대한 포인터와 설정(예를 들어 `csv`의 [`field_size_limit`](../library/csv.md#csv.field_size_limit "csv.field_size_limit"))을 넣어야 하는 곳입니다.

참고

또 다른 옵션은 모듈의 `__dict__`에 상태를 저장하는 것이지만, 사용자가 파이썬 코드에서 `__dict__`를 수정할 때 충돌하지 않도록 해야 합니다. 이는 일반적으로 C 수준에서의 에러 및 형 검사를 의미하는데, 잘못하기 쉽고 충분히 테스트하기 어렵습니다.

그러나 C 코드에서 모듈 상태가 필요하지 않다면, `__dict__`에만 저장하는 것이 좋습니다.

모듈 상태에 `PyObject` 포인터가 포함된 경우, 모듈 객체는 해당 객체에 대한 참조를 보유하고 모듈 수준 훅 `m_traverse`, `m_clear` 및 `m_free`를 구현해야 합니다. 이들은 클래스의 `tp_traverse`, `tp_clear` 및 `tp_free`처럼 작동합니다. 이를 추가하려면 약간의 작업이 필요하고 코드가 길어집니다; 이는 깔끔하게 언로드할 수 있는 모듈을 위한 대가입니다.

모듈별 상태가 있는 모듈의 예는 현재 [xxlimited](https://github.com/python/cpython/blob/master/Modules/xxlimited.c)로 제공됩니다; 파일 맨 아래에 예제 모듈 초기화가 나와 있습니다.

### 옵트아웃: 프로세스당 하나의 모듈 객체로 제한하기

음이 아닌 `PyModuleDef.m_size`는 모듈이 여러 인터프리터를 올바르게 지원한다는 신호입니다. 모듈이 아직 그렇지 않다면, 모듈을 프로세스당 한 번만 로드할 수 있도록 명시적으로 만들 수 있습니다. 예를 들어:

```c
// A process-wide flag
static int loaded = 0;

// Mutex to provide thread safety (only needed for free-threaded Python)
static PyMutex modinit_mutex = {0};

static int
exec_module(PyObject* module)
{
    PyMutex_Lock(&modinit_mutex);
    if (loaded) {
        PyMutex_Unlock(&modinit_mutex);
        PyErr_SetString(PyExc_ImportError,
                        "cannot load module more than once per process");
        return -1;
    }
    loaded = 1;
    PyMutex_Unlock(&modinit_mutex);
    // ... rest of initialization
}
```

모듈의 [`PyModuleDef.m_clear`](https://docs.python.org/3.15/c-api/module.html#c.PyModuleDef.m_clear "PyModuleDef.m_clear") 함수가 향후의 재초기화를 준비할 수 있다면, `loaded` 플래그를 지워야 합니다. 이 경우 모듈은 여러 인스턴스가 *동시에* 존재하는 것을 지원하지 않지만, 예를 들어 파이썬 런타임 종료([`Py_FinalizeEx()`](https://docs.python.org/3.15/c-api/interp-lifecycle.html#c.Py_FinalizeEx "Py_FinalizeEx"))와 재초기화([`Py_Initialize()`](https://docs.python.org/3.15/c-api/interp-lifecycle.html#c.Py_Initialize "Py_Initialize")) 후에 로드되는 것은 지원합니다.

### 함수에서의 모듈 상태 액세스

모듈 수준 함수에서 상태에 액세스하는 것은 간단합니다. 함수는 첫 번째 인자로 모듈 객체를 받습니다; 상태를 추출하려면 `PyModule_GetState`를 사용할 수 있습니다:

```c
static PyObject *
func(PyObject *module, PyObject *args)
{
    my_struct *state = (my_struct*)PyModule_GetState(module);
    if (state == NULL) {
        return NULL;
    }
    // ... rest of logic
}
```

참고

모듈 상태가 없으면, 즉 `PyModuleDef.m_size`가 0이었으면, `PyModule_GetState`는 예외를 설정하지 않고 `NULL`을 반환할 수 있습니다. 자신의 모듈에서는 `m_size`를 제어할 수 있으므로 이를 쉽게 방지할 수 있습니다.

## 힙 형

전통적으로 C 코드에서 정의된 형은 *정적(static)*입니다; 즉, 코드에 직접 정의되고 `PyType_Ready()`를 사용하여 초기화되는 `static PyTypeObject` 구조체입니다.

이러한 형은 필연적으로 프로세스 전체에서 공유됩니다. 모듈 객체 간에 이를 공유하려면 이들이 소유하거나 액세스하는 모든 상태에 주의를 기울여야 합니다. 발생할 수 있는 문제를 제한하기 위해, 정적 형은 파이썬 수준에서 불변입니다: 예를 들어 `str.myattribute = 123`을 설정할 수 없습니다.

진정으로 불변인 객체를 인터프리터 간에 공유하는 것은, 가변 객체에 대한 액세스를 제공하지 않는 한 괜찮습니다. 그러나 CPython에서 모든 파이썬 객체에는 가변인 구현 세부 사항이 있습니다: 참조 횟수입니다. 참조 횟수의 변경은 GIL로 보호됩니다. 따라서 인터프리터 간에 파이썬 객체를 공유하는 코드는 CPython의 현재 프로세스 전체 GIL에 묵시적으로 의존합니다.

정적 형은 불변이고 프로세스 전역이므로 “자신의” 모듈 상태에 액세스할 수 없습니다. 그러한 형의 메서드가 모듈 상태에 액세스해야 한다면, 그 형을 *힙 할당 형(heap-allocated type)*, 줄여서 *힙 형(heap type)*으로 변환해야 합니다. 이들은 파이썬의 `class` 문으로 만든 클래스에 더 가깝습니다.

새 모듈의 경우 기본적으로 힙 형을 사용하는 것이 좋은 경험칙입니다.

### 정적 형을 힙 형으로 변경하기

정적 형은 힙 형으로 변환할 수 있지만, 힙 형 API는 정적 형으로부터의 “무손실” 변환, 즉 주어진 정적 형과 똑같이 작동하는 형을 만드는 것을 위해 설계되지 않았다는 점에 유의하세요. 따라서 새 API로 클래스 정의를 다시 작성할 때, 의도치 않게 몇 가지 세부 사항(예를 들어 피클 가능성이나 상속된 슬롯)을 변경할 가능성이 있습니다. 중요한 세부 사항은 항상 테스트하세요.

특히 다음 두 가지 사항에 주의하세요 (하지만 이것이 전체 목록은 아니라는 점에 유의하세요):

- 정적 형과 달리 힙 형 객체는 기본적으로 가변입니다. 가변성을 방지하려면 [`Py_TPFLAGS_IMMUTABLETYPE`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_TPFLAGS_IMMUTABLETYPE "Py_TPFLAGS_IMMUTABLETYPE") 플래그를 사용하세요.
- 힙 형은 기본적으로 [`tp_new`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_new "PyTypeObject.tp_new")를 상속하므로, 파이썬 코드에서 인스턴스화하는 것이 가능해질 수 있습니다. [`Py_TPFLAGS_DISALLOW_INSTANTIATION`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_TPFLAGS_DISALLOW_INSTANTIATION "Py_TPFLAGS_DISALLOW_INSTANTIATION") 플래그로 이를 방지할 수 있습니다.

### 힙 형 정의하기

힙 형은 클래스에 대한 설명, 즉 “청사진”인 [`PyType_Spec`](https://docs.python.org/3.15/c-api/type.html#c.PyType_Spec "PyType_Spec") 구조체를 채우고 [`PyType_FromModuleAndSpec()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_FromModuleAndSpec "PyType_FromModuleAndSpec")을 호출하여 새 클래스 객체를 구성함으로써 만들 수 있습니다.

참고

[`PyType_FromSpec()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_FromSpec "PyType_FromSpec") 같은 다른 함수도 힙 형을 만들 수 있지만, [`PyType_FromModuleAndSpec()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_FromModuleAndSpec "PyType_FromModuleAndSpec")은 모듈을 클래스와 연관시켜 메서드에서 모듈 상태에 액세스할 수 있게 합니다.

클래스는 일반적으로 (C에서의 안전한 액세스를 위해) 모듈 상태와 (파이썬 코드에서의 액세스를 위해) 모듈의 `__dict__` *모두*에 저장해야 합니다.

### 가비지 수거 프로토콜

힙 형의 인스턴스는 자신의 형에 대한 참조를 보유합니다. 이렇게 하면 모든 인스턴스가 파괴되기 전에 형이 파괴되지 않도록 보장하지만, 가비지 수거기가 끊어야 하는 참조 순환이 발생할 수 있습니다.

메모리 누수를 방지하려면 힙 형의 인스턴스가 가비지 수거 프로토콜을 구현해야 합니다. 즉, 힙 형은 다음과 같아야 합니다:

- [`Py_TPFLAGS_HAVE_GC`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_TPFLAGS_HAVE_GC "Py_TPFLAGS_HAVE_GC") 플래그가 있어야 합니다.
- [`Py_tp_traverse`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_tp_traverse "Py_tp_traverse")를 사용하여, 형을 방문하는(예를 들어 `Py_VISIT(Py_TYPE(self))`를 사용하여) 탐색 함수를 정의해야 합니다.

추가 고려 사항은 [`Py_TPFLAGS_HAVE_GC`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_TPFLAGS_HAVE_GC "Py_TPFLAGS_HAVE_GC")와 [`tp_traverse`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_traverse "PyTypeObject.tp_traverse") 설명서를 참조하세요.

힙 형을 정의하는 API는 점진적으로 성장해 왔기 때문에, 현재 상태로는 사용하기가 다소 어색합니다. 다음 절에서는 흔한 문제들을 안내합니다.

#### 파이썬 3.8 이하에서의 `tp_traverse`

`tp_traverse`에서 형을 방문해야 한다는 요구 사항은 파이썬 3.9에서 추가되었습니다. 파이썬 3.8 이하를 지원한다면 탐색 함수가 형을 방문해서는 *안 되므로*, 더 복잡해야 합니다:

```c
static int my_traverse(PyObject *self, visitproc visit, void *arg)
{
    if (Py_Version >= 0x03090000) {
        Py_VISIT(Py_TYPE(self));
    }
    return 0;
}
```

불행히도 [`Py_Version`](https://docs.python.org/3.15/c-api/apiabiversion.html#c.Py_Version "Py_Version")은 파이썬 3.11에서야 추가되었습니다. 대체 수단으로 다음을 사용하세요:

- 안정 ABI를 사용하지 않는다면 [`PY_VERSION_HEX`](https://docs.python.org/3.15/c-api/apiabiversion.html#c.PY_VERSION_HEX "PY_VERSION_HEX"), 또는
- ([`PySys_GetObject()`](https://docs.python.org/3.15/c-api/sys.html#c.PySys_GetObject "PySys_GetObject")와 [`PyArg_ParseTuple()`](https://docs.python.org/3.15/c-api/arg.html#c.PyArg_ParseTuple "PyArg_ParseTuple")을 통해) [`sys.version_info`](../library/sys.md#sys.version_info "sys.version_info").

#### `tp_traverse` 위임하기

탐색 함수가 베이스 클래스(또는 다른 형)의 [`tp_traverse`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_traverse "PyTypeObject.tp_traverse")에 위임하는 경우, `Py_TYPE(self)`를 한 번만 방문하도록 하세요. 힙 형만 `tp_traverse`에서 형을 방문할 것으로 기대된다는 점에 유의하세요.

예를 들어 탐색 함수에 다음이 포함되어 있고:

```c
base->tp_traverse(self, visit, arg)
```

… 그리고 `base`가 정적 형일 수 있으면, 다음도 포함해야 합니다:

```c
if (base->tp_flags & Py_TPFLAGS_HEAPTYPE) {
    // a heap type's tp_traverse already visited Py_TYPE(self)
} else {
    if (Py_Version >= 0x03090000) {
        Py_VISIT(Py_TYPE(self));
    }
}
```

[`tp_new`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_new "PyTypeObject.tp_new")와 [`tp_clear`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_clear "PyTypeObject.tp_clear")에서 형의 참조 횟수를 처리할 필요는 없습니다.

#### `tp_dealloc` 정의하기

형에 사용자 정의 [`tp_dealloc`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_dealloc "PyTypeObject.tp_dealloc") 함수가 있으면, 이 함수는 다음을 수행해야 합니다:

- 필드가 무효화되기 전에 [`PyObject_GC_UnTrack()`](https://docs.python.org/3.15/c-api/gcsupport.html#c.PyObject_GC_UnTrack "PyObject_GC_UnTrack")을 호출하고,
- 형의 참조 횟수를 감소시킵니다.

`tp_free`가 호출되는 동안 형을 유효하게 유지하려면, 인스턴스가 할당 해제된 *후에* 형의 참조 횟수를 감소시켜야 합니다. 예를 들어:

```c
static void my_dealloc(PyObject *self)
{
    PyObject_GC_UnTrack(self);
    ...
    PyTypeObject *type = Py_TYPE(self);
    type->tp_free(self);
    Py_DECREF(type);
}
```

기본 `tp_dealloc` 함수가 이 작업을 수행하므로, 형이 `tp_dealloc`을 재정의하지 *않으면* 추가할 필요가 없습니다.

#### `tp_free` 재정의하지 않기

힙 형의 [`tp_free`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_free "PyTypeObject.tp_free") 슬롯은 [`PyObject_GC_Del()`](https://docs.python.org/3.15/c-api/gcsupport.html#c.PyObject_GC_Del "PyObject_GC_Del")로 설정되어야 합니다. 이것이 기본값입니다; 재정의하지 마세요.

#### `PyObject_New` 피하기

GC가 추적하는 객체는 GC를 인식하는 함수를 사용하여 할당해야 합니다.

[`PyObject_New()`](https://docs.python.org/3.15/c-api/allocation.html#c.PyObject_New "PyObject_New")나 [`PyObject_NewVar()`](https://docs.python.org/3.15/c-api/allocation.html#c.PyObject_NewVar "PyObject_NewVar")를 사용한다면:

- 가능하면 형의 [`tp_alloc`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_alloc "PyTypeObject.tp_alloc") 슬롯을 가져와서 호출하세요. 즉, `TYPE *o = PyObject_New(TYPE, typeobj)`를 다음으로 바꿉니다:

  ```c
  TYPE *o = typeobj->tp_alloc(typeobj, 0);
  ```

  `o = PyObject_NewVar(TYPE, typeobj, size)`도 똑같이 바꾸되, 0 대신 size를 사용하세요.
- 위의 방법이 가능하지 않으면(예를 들어 사용자 정의 `tp_alloc` 내부), [`PyObject_GC_New()`](https://docs.python.org/3.15/c-api/gcsupport.html#c.PyObject_GC_New "PyObject_GC_New")나 [`PyObject_GC_NewVar()`](https://docs.python.org/3.15/c-api/gcsupport.html#c.PyObject_GC_NewVar "PyObject_GC_NewVar")를 호출하세요:

  ```c
  TYPE *o = PyObject_GC_New(TYPE, typeobj);

  TYPE *o = PyObject_GC_NewVar(TYPE, typeobj, size);
  ```

### 클래스에서의 모듈 상태 액세스

[`PyType_FromModuleAndSpec()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_FromModuleAndSpec "PyType_FromModuleAndSpec")으로 정의된 형 객체가 있으면, [`PyType_GetModule()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_GetModule "PyType_GetModule")을 호출하여 연관된 모듈을 얻은 다음, [`PyModule_GetState()`](https://docs.python.org/3.15/c-api/module.html#c.PyModule_GetState "PyModule_GetState")를 호출하여 모듈의 상태를 얻을 수 있습니다.

지루한 에러 처리 상용구 코드를 줄이기 위해, [`PyType_GetModuleState()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_GetModuleState "PyType_GetModuleState")로 이 두 단계를 결합할 수 있으며, 그 결과는 다음과 같습니다:

```c
my_struct *state = (my_struct*)PyType_GetModuleState(type);
if (state == NULL) {
    return NULL;
}
```

### 일반 메서드에서의 모듈 상태 액세스

클래스의 메서드에서 모듈 수준 상태에 액세스하는 것은 다소 더 복잡하지만, 파이썬 3.9에서 도입된 API 덕분에 가능합니다. 상태를 얻으려면 먼저 *정의하는 클래스(defining class)*를 얻은 다음, 거기서 모듈 상태를 얻어야 합니다.

가장 큰 장애물은 *메서드가 정의된 클래스*, 줄여서 해당 메서드의 “정의하는 클래스”를 얻는 것입니다. 정의하는 클래스는 자신이 속한 모듈에 대한 참조를 가질 수 있습니다.

정의하는 클래스를 `Py_TYPE(self)`와 혼동하지 마세요. 형의 *서브 클래스*에서 메서드가 호출되면, `Py_TYPE(self)`는 해당 서브 클래스를 가리키며, 이는 자신의 모듈과 다른 모듈에 정의되어 있을 수 있습니다.

참고

다음 파이썬 코드는 이 개념을 설명합니다. `Base.get_defining_class`는 `type(self) == Sub`인 경우에도 `Base`를 반환합니다:

```python
class Base:
    def get_type_of_self(self):
        return type(self)

    def get_defining_class(self):
        return __class__

class Sub(Base):
    pass
```

메서드가 “정의하는 클래스”를 얻으려면, [METH_METHOD | METH_FASTCALL | METH_KEYWORDS](https://docs.python.org/3.15/c-api/structures.html#meth-method-meth-fastcall-meth-keywords) [`호출 규칙`](https://docs.python.org/3.15/c-api/structures.html#c.PyMethodDef "PyMethodDef")과 이에 상응하는 [`PyCMethod`](https://docs.python.org/3.15/c-api/structures.html#c.PyCMethod "PyCMethod") 서명을 사용해야 합니다:

```c
PyObject *PyCMethod(
    PyObject *self,               // object the method was called on
    PyTypeObject *defining_class, // defining class
    PyObject *const *args,        // C array of arguments
    Py_ssize_t nargs,             // length of "args"
    PyObject *kwnames)            // NULL, or tuple of keyword argument names
```

정의하는 클래스를 얻으면, [`PyType_GetModuleState()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_GetModuleState "PyType_GetModuleState")를 호출하여 연관된 모듈의 상태를 얻으세요.

예를 들면:

```c
static PyObject *
example_method(PyObject *self,
        PyTypeObject *defining_class,
        PyObject *const *args,
        Py_ssize_t nargs,
        PyObject *kwnames)
{
    my_struct *state = (my_struct*)PyType_GetModuleState(defining_class);
    if (state == NULL) {
        return NULL;
    }
    ... // rest of logic
}

PyDoc_STRVAR(example_method_doc, "...");

static PyMethodDef my_methods[] = {
    {"example_method",
      (PyCFunction)(void(*)(void))example_method,
      METH_METHOD|METH_FASTCALL|METH_KEYWORDS,
      example_method_doc},
    {NULL},
};
```

### 슬롯 메서드, 게터 및 세터에서의 모듈 상태 액세스

참고

이것은 파이썬 3.11의 새로운 기능입니다.

슬롯 메서드, 즉 [`__add__`](../reference/datamodel.md#object.__add__ "object.__add__")에 대한 [`nb_add`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyNumberMethods.nb_add "PyNumberMethods.nb_add")나 초기화를 위한 [`tp_new`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_new "PyTypeObject.tp_new")와 같은 특수 메서드의 빠른 C 등가물은 매우 단순한 API를 가지며, [`PyCMethod`](https://docs.python.org/3.15/c-api/structures.html#c.PyCMethod "PyCMethod")와 달리 정의하는 클래스를 전달할 수 없습니다. [`PyGetSetDef`](https://docs.python.org/3.15/c-api/structures.html#c.PyGetSetDef "PyGetSetDef")로 정의된 게터와 세터도 마찬가지입니다.

이러한 경우 모듈 상태에 액세스하려면 [`PyType_GetModuleByDef()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_GetModuleByDef "PyType_GetModuleByDef") 함수를 사용하고 모듈 정의를 전달하세요. 모듈을 얻으면 [`PyModule_GetState()`](https://docs.python.org/3.15/c-api/module.html#c.PyModule_GetState "PyModule_GetState")를 호출하여 상태를 얻으세요:

```c
PyObject *module = PyType_GetModuleByDef(Py_TYPE(self), &module_def);
my_struct *state = (my_struct*)PyModule_GetState(module);
if (state == NULL) {
    return NULL;
}
```

`PyType_GetModuleByDef()`는 [메서드 결정 순서](../glossary.md#term-method-resolution-order)(즉, 모든 슈퍼 클래스)를 검색하여 해당 모듈이 있는 첫 번째 슈퍼 클래스를 찾는 방식으로 작동합니다.

참고

매우 특이한 경우(같은 정의에서 만들어진 여러 모듈에 걸친 상속 체인), `PyType_GetModuleByDef()`는 진짜 정의하는 클래스의 모듈을 반환하지 않을 수 있습니다. 그러나 항상 같은 정의를 가진 모듈을 반환하여 호환되는 C 메모리 레이아웃을 보장합니다.

### 모듈 상태의 수명

모듈 객체가 가비지 수거되면 모듈 상태가 해제됩니다. 모듈 상태(의 일부)에 대한 각 포인터마다 모듈 객체에 대한 참조를 보유해야 합니다.

[`PyType_FromModuleAndSpec()`](https://docs.python.org/3.15/c-api/type.html#c.PyType_FromModuleAndSpec "PyType_FromModuleAndSpec")으로 만든 형과 그 인스턴스는 모듈에 대한 참조를 보유하므로, 일반적으로 이는 문제가 되지 않습니다. 그러나 외부 라이브러리의 콜백과 같은 다른 곳에서 모듈 상태를 참조할 때는 참조 횟수 관리에 주의해야 합니다.

## 미해결 문제

모듈별 상태와 힙 형에 관한 몇 가지 문제가 아직 해결되지 않았습니다.

상황을 개선하기 위한 토론은 [c-api 태그가 있는 토론 포럼](https://discuss.python.org/c/core-dev/c-api/30)에서 하는 것이 가장 좋습니다.

### 클래스별 스코프

현재 (파이썬 3.11 기준) CPython 구현 세부 사항에 의존하지 않고는 개별 *형*에 상태를 연결할 수 없습니다 (이 구현 세부 사항은 향후 변경될 수 있는데, 역설적으로 클래스별 스코프에 대한 적절한 해결책을 허용하기 위해 변경될지도 모릅니다).

### 힙 형으로의 무손실 변환

힙 형 API는 정적 형으로부터의 “무손실” 변환, 즉 주어진 정적 형과 똑같이 작동하는 형을 만드는 것을 위해 설계되지 않았습니다.
