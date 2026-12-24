<!-- 원문: https://docs.python.org/3.15/faq/extending.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 확장/내장 FAQ

- [C로 나만의 함수를 만들 수 있습니까?](#can-i-create-my-own-functions-in-c)
- [C++로 나만의 함수를 만들 수 있습니까?](#id2)
- [C를 쓰는 것은 어렵습니다; 대안이 있습니까?](#writing-c-is-hard-are-there-any-alternatives)
- [C에서 임의의 파이썬 문장을 어떻게 실행할 수 있습니까?](#how-can-i-execute-arbitrary-python-statements-from-c)
- [C에서 임의의 파이썬 표현식을 어떻게 평가할 수 있습니까?](#how-can-i-evaluate-an-arbitrary-python-expression-from-c)
- [파이썬 객체에서 C값을 어떻게 추출합니까?](#how-do-i-extract-c-values-from-a-python-object)
- [Py_BuildValue()를 사용하여 임의 길이의 튜플을 만드는 방법은 무엇입니까?](#how-do-i-use-py-buildvalue-to-create-a-tuple-of-arbitrary-length)
- [C에서 객체의 메서드를 어떻게 호출합니까?](#how-do-i-call-an-object-s-method-from-c)
- [PyErr_Print()의 출력(또는 stdout/stderr로 인쇄되는 모든 것)을 어떻게 잡습니까?](#how-do-i-catch-the-output-from-pyerr-print-or-anything-that-prints-to-stdout-stderr)
- [C에서 파이썬으로 작성된 모듈에 어떻게 액세스합니까?](#how-do-i-access-a-module-written-in-python-from-c)
- [파이썬에서 C++ 객체에 어떻게 인터페이스 합니까?](#how-do-i-interface-to-c-objects-from-python)
- [Setup 파일을 사용하여 모듈을 추가했는데 make가 실패합니다; 왜 그렇습니까?](#i-added-a-module-using-the-setup-file-and-the-make-fails-why)
- [확장을 어떻게 디버깅합니까?](#how-do-i-debug-an-extension)
- [리눅스 시스템에서 파이썬 모듈을 컴파일하고 싶지만, 일부 파일이 없습니다. 왜 그렇습니까?](#i-want-to-compile-a-python-module-on-my-linux-system-but-some-files-are-missing-why)
- [“잘못된 입력”과 “불완전한 입력”을 어떻게 구별할 수 있습니까?](#how-do-i-tell-incomplete-input-from-invalid-input)
- [정의되지 않은 g++ 기호 __builtin_new나 __pure_virtual을 어떻게 찾을 수 있습니까?](#how-do-i-find-undefined-g-symbols-builtin-new-or-pure-virtual)
- [일부 메서드는 C로 구현되고 그 밖의 것은 파이썬으로 구현된 (예를 들어 상속을 통해) 객체 클래스를 만들 수 있습니까?](#can-i-create-an-object-class-with-some-methods-implemented-in-c-and-others-in-python-e-g-through-inheritance)

## [C로 나만의 함수를 만들 수 있습니까?](#id3)

그렇습니다. 함수, 변수, 예외 및 심지어 새로운 형을 포함하는 내장 모듈을 C로 만들 수 있습니다. [파이썬 인터프리터 확장 및 내장](https://docs.python.org/3.15/extending/index.html#extending-index) 문서에 설명되어 있습니다.

대부분의 중급이나 고급 파이썬 서적에서도 이 주제를 다룰 것입니다.

## [C++로 나만의 함수를 만들 수 있습니까?](#id4)

그렇습니다, C++에 있는 C 호환성 기능을 사용합니다. 파이썬 인클루드(include) 파일 주위에 `extern "C" { ... }`를 배치하고 파이썬 인터프리터가 호출할 각 함수 앞에 `extern "C"`를 배치하십시오. 생성자를 가진 전역이나 정적(static) C++ 객체는 대개 좋은 생각이 아닙니다.

## [C를 쓰는 것은 어렵습니다; 대안이 있습니까?](#id5)

여러분이 하려는 일에 따라, 직접 C 확장을 작성하는 것에 대한 여러 대안이 있습니다. [권장하는 제삼자 도구](https://docs.python.org/3.15/c-api/intro.html#c-api-tools)는 파이썬용 C와 C++ 확장을 만드는 더 단순한 접근 방식과 더 정교한 접근 방식을 모두 제공합니다.

## [C에서 임의의 파이썬 문장을 어떻게 실행할 수 있습니까?](#id6)

이를 수행하는 최상위 수준 함수는 [`PyRun_SimpleString()`](https://docs.python.org/3.15/c-api/veryhigh.html#c.PyRun_SimpleString "PyRun_SimpleString")이며, 이는 모듈 `__main__`의 컨텍스트에서 실행될 단일 문자열 인자를 취하고 성공하면 `0`을 반환하고 ([`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError")를 포함하는) 예외가 발생하면 `-1`을 반환합니다. 더 많은 제어를 원하면, [`PyRun_String()`](https://docs.python.org/3.15/c-api/veryhigh.html#c.PyRun_String "PyRun_String")을 사용하십시오; `Python/pythonrun.c`에 있는 `PyRun_SimpleString()` 소스를 참조하십시오.

## [C에서 임의의 파이썬 표현식을 어떻게 평가할 수 있습니까?](#id7)

이전 질문에서 나온 [`PyRun_String()`](https://docs.python.org/3.15/c-api/veryhigh.html#c.PyRun_String "PyRun_String") 함수를 start 기호 [`Py_eval_input`](https://docs.python.org/3.15/c-api/veryhigh.html#c.Py_eval_input "Py_eval_input")을 사용하여 호출하십시오; 표현식을 구문 분석하고, 평가하고 값을 반환합니다.

## [파이썬 객체에서 C값을 어떻게 추출합니까?](#id8)

이는 객체의 형에 따라 다릅니다. 튜플이면, [`PyTuple_Size()`](https://docs.python.org/3.15/c-api/tuple.html#c.PyTuple_Size "PyTuple_Size")는 길이를 반환하고 [`PyTuple_GetItem()`](https://docs.python.org/3.15/c-api/tuple.html#c.PyTuple_GetItem "PyTuple_GetItem")은 지정된 인덱스의 항목을 반환합니다. 리스트는 비슷한 함수를 가지고 있습니다, [`PyList_Size()`](https://docs.python.org/3.15/c-api/list.html#c.PyList_Size "PyList_Size")와 [`PyList_GetItem()`](https://docs.python.org/3.15/c-api/list.html#c.PyList_GetItem "PyList_GetItem").

바이트열에서는, [`PyBytes_Size()`](https://docs.python.org/3.15/c-api/bytes.html#c.PyBytes_Size "PyBytes_Size")는 길이를 반환하고 [`PyBytes_AsStringAndSize()`](https://docs.python.org/3.15/c-api/bytes.html#c.PyBytes_AsStringAndSize "PyBytes_AsStringAndSize")는 값과 길이에 대한 포인터를 제공합니다. 파이썬 바이트열 객체는 널(null) 바이트를 포함할 수 있어서 C의 `strlen()`을 사용할 수 없음에 유의하십시오.

객체의 형을 검사하려면, 먼저 `NULL`이 아닌지 확인한 다음 [`PyBytes_Check()`](https://docs.python.org/3.15/c-api/bytes.html#c.PyBytes_Check "PyBytes_Check"), [`PyTuple_Check()`](https://docs.python.org/3.15/c-api/tuple.html#c.PyTuple_Check "PyTuple_Check"), [`PyList_Check()`](https://docs.python.org/3.15/c-api/list.html#c.PyList_Check "PyList_Check") 등을 사용하십시오.

소위 ‘추상’ 인터페이스가 제공하는 파이썬 객체에 대한 고수준 API도 있습니다 – 자세한 내용은 `Include/abstract.h`를 읽으십시오. [`PySequence_Length()`](https://docs.python.org/3.15/c-api/sequence.html#c.PySequence_Length "PySequence_Length"), [`PySequence_GetItem()`](https://docs.python.org/3.15/c-api/sequence.html#c.PySequence_GetItem "PySequence_GetItem") 등과 같은 호출로 모든 종류의 파이썬 시퀀스와 인터페이스 할 수 있을 뿐만 아니라 숫자([`PyNumber_Index()`](https://docs.python.org/3.15/c-api/number.html#c.PyNumber_Index "PyNumber_Index") 등)와 PyMapping API의 매핑과 같은 다른 많은 유용한 프로토콜을 지원합니다.

## [Py_BuildValue()를 사용하여 임의 길이의 튜플을 만드는 방법은 무엇입니까?](#id9)

그럴 수 없습니다. 대신 [`PyTuple_Pack()`](https://docs.python.org/3.15/c-api/tuple.html#c.PyTuple_Pack "PyTuple_Pack")을 사용하십시오.

## [C에서 객체의 메서드를 어떻게 호출합니까?](#id10)

[`PyObject_CallMethod()`](https://docs.python.org/3.15/c-api/call.html#c.PyObject_CallMethod "PyObject_CallMethod") 함수는 객체의 임의의 메서드를 호출하는 데 사용할 수 있습니다. 매개 변수는 객체, 호출할 메서드의 이름, [`Py_BuildValue()`](https://docs.python.org/3.15/c-api/arg.html#c.Py_BuildValue "Py_BuildValue")에 사용되는 것과 같은 포맷 문자열 및 인자 값입니다:

```c
PyObject *
PyObject_CallMethod(PyObject *object, const char *method_name,
                    const char *arg_format, ...);
```

메서드가 있는 모든 객체에서 작동합니다 – 내장이나 사용자 정의 모두 작동합니다. 반환 값을 [`Py_DECREF()`](https://docs.python.org/3.15/c-api/refcounting.html#c.Py_DECREF "Py_DECREF")할 책임은 여러분에게 있습니다.

예를 들어, 인자 10, 0으로 파일 객체의 “seek” 메서드를 호출하려면 (파일 객체 포인터가 “f”라고 가정합니다):

```c
res = PyObject_CallMethod(f, "seek", "(ii)", 10, 0);
if (res == NULL) {
        ... an exception occurred ...
}
else {
        Py_DECREF(res);
}
```

[`PyObject_CallObject()`](https://docs.python.org/3.15/c-api/call.html#c.PyObject_CallObject "PyObject_CallObject")는 *항상* 인자 목록에 대한 튜플을 원하므로, 인자 없이 함수를 호출하려면, format으로 “()”를 전달하고, 하나의 인자로 함수를 호출하려면, 인자를 괄호로 묶습니다, 예를 들어 “(i)”.

## [PyErr_Print()의 출력(또는 stdout/stderr로 인쇄되는 모든 것)을 어떻게 잡습니까?](#id11)

파이썬 코드에서, `write()` 메서드를 지원하는 객체를 정의하십시오. 이 객체를 [`sys.stdout`](../library/sys.md#sys.stdout "sys.stdout")과 [`sys.stderr`](../library/sys.md#sys.stderr "sys.stderr")에 대입하십시오. print_error를 호출하거나 표준 트레이스백 메커니즘이 작동하도록 두십시오. 그러면 출력은 여러분의 `write()` 메서드가 보내는 곳으로 갑니다.

이렇게 하는 가장 쉬운 방법은 [`io.StringIO`](../library/io.md#io.StringIO "io.StringIO") 클래스를 사용하는 것입니다:

```pycon
>>> import io, sys
>>> sys.stdout = io.StringIO()
>>> print('foo')
>>> print('hello world!')
>>> sys.stderr.write(sys.stdout.getvalue())
foo
hello world!
```

같은 작업을 수행하는 사용자 정의 객체는 다음과 같습니다:

```pycon
>>> import io, sys
>>> class StdoutCatcher(io.TextIOBase):
...     def __init__(self):
...         self.data = []
...     def write(self, stuff):
...         self.data.append(stuff)
...
>>> import sys
>>> sys.stdout = StdoutCatcher()
>>> print('foo')
>>> print('hello world!')
>>> sys.stderr.write(''.join(sys.stdout.data))
foo
hello world!
```

## [C에서 파이썬으로 작성된 모듈에 어떻게 액세스합니까?](#id12)

다음과 같이 모듈 객체에 대한 포인터를 얻을 수 있습니다:

```c
module = PyImport_ImportModule("<modulename>");
```

모듈을 아직 임포트 하지 않았으면 (즉, [`sys.modules`](../library/sys.md#sys.modules "sys.modules")에 아직 없으면), 이것은 모듈을 초기화합니다; 그렇지 않으면 단순히 `sys.modules["<modulename>"]`의 값을 반환합니다. 이것은 모듈을 어떤 이름 공간에도 넣지 않음에 유의하십시오 – 단지 초기화되도록 하고 `sys.modules`에 저장되도록 합니다.

그런 다음, 다음과 같이 모듈의 어트리뷰트(즉 모듈에 정의된 모든 이름)에 액세스할 수 있습니다:

```c
attr = PyObject_GetAttrString(module, "<attrname>");
```

모듈에 있는 변수에 대입하기 위해 [`PyObject_SetAttrString()`](https://docs.python.org/3.15/c-api/object.html#c.PyObject_SetAttrString "PyObject_SetAttrString")을 호출하는 것도 작동합니다.

## [파이썬에서 C++ 객체에 어떻게 인터페이스 합니까?](#id13)

요구 사항에 따라 여러 가지 접근 방식이 있습니다. 이 작업을 수동으로 수행하려면, [“확장 및 내장” 문서](https://docs.python.org/3.15/extending/index.html#extending-index)를 읽는 것으로 시작하십시오. 파이썬 런타임 시스템의 경우 C와 C++ 사이에는 큰 차이가 없다는 것을 상기하십시오 – 따라서 C 구조체 (포인터) 형을 중심으로 새로운 파이썬 형을 작성하는 전략이 C++ 객체에도 적용됩니다.

C++ 라이브러리의 경우, [C를 쓰는 것은 어렵습니다; 대안이 있습니까?](#c-wrapper-software)를 참조하십시오.

## [Setup 파일을 사용하여 모듈을 추가했는데 make가 실패합니다; 왜 그렇습니까?](#id14)

Setup은 개행으로 끝나야 하며, 개행이 없으면 빌드 프로세스가 실패합니다. (이 문제를 해결하려면 지저분한 셸 스크립트 해킹이 필요하며, 이 버그는 너무 사소해서 그런 노력을 들일만 한 가치가 없는 것 같습니다.)

## [확장을 어떻게 디버깅합니까?](#id15)

동적으로 로드되는 확장에 GDB를 사용할 때는, 보류 중인 중단점(pending breakpoint)을 활성화하여 확장이 로드되기 전에 중단점을 설정하세요. 예를 들어, `myfunction`이라는 함수에서 멈추려면:

```shell-session
$ gdb /local/bin/python
(gdb) set breakpoint pending on
(gdb) break myfunction
(gdb) run myscript.py
```

GDB는 확장이 로드될 때 중단점을 해석하고 함수가 호출될 때 멈춥니다. 확장의 소스 코드에 직접 보류 중인 중단점을 설정할 수도 있습니다, 예를 들어 `break myfunction.c:50`을 사용합니다.

## [리눅스 시스템에서 파이썬 모듈을 컴파일하고 싶지만, 일부 파일이 없습니다. 왜 그렇습니까?](#id16)

대부분의 포장된 버전의 파이썬은 파이썬 확장을 컴파일하는 데 필요한 일부 파일을 생략하고 있습니다.

레드햇의 경우, 필요한 파일을 얻으려면 python3-devel RPM을 설치하십시오.

데비안의 경우, `apt-get install python3-dev`를 실행하십시오.

## [“잘못된 입력”과 “불완전한 입력”을 어떻게 구별할 수 있습니까?](#id17)

때로 파이썬 대화식 인터프리터의 동작을 흉내 내고 싶을 때가 있습니다. 이것은 입력이 불완전할 때 (예를 들어, “if” 문의 시작을 입력했거나 괄호나 삼중 문자열 따옴표를 닫지 않았을 때) 계속 프롬프트를 표시하지만, 입력이 유효하지 않으면 즉시 문법 에러 메시지를 표시합니다.

파이썬에서는 [`codeop`](../library/codeop.md#module-codeop "codeop: Compile (possibly incomplete) Python code.") 모듈을 사용할 수 있습니다. 이 모듈은 구문 분석기의 동작을 충분히 근사합니다. 예를 들어, IDLE은 이것을 사용합니다.

C에서 이렇게 하는 가장 쉬운 방법은 [`PyRun_InteractiveLoop()`](https://docs.python.org/3.15/c-api/veryhigh.html#c.PyRun_InteractiveLoop "PyRun_InteractiveLoop")를 호출하고 (아마 별도의 스레드에서), 파이썬 인터프리터가 입력을 처리하도록 하는 것입니다. [`PyOS_ReadlineFunctionPointer()`](https://docs.python.org/3.15/c-api/veryhigh.html#c.PyOS_ReadlineFunctionPointer "PyOS_ReadlineFunctionPointer") 가 여러분의 사용자 정의 입력 함수를 가리 키도록 설정할 수도 있습니다. 자세한 힌트는 `Modules/readline.c`와 `Parser/myreadline.c`를 참조하십시오.

## [정의되지 않은 g++ 기호 __builtin_new나 __pure_virtual을 어떻게 찾을 수 있습니까?](#id18)

g++ 확장 모듈을 동적으로 로드하려면, 파이썬을 다시 컴파일하고, g++를 사용하여 다시 링크하고 (파이썬 Modules Makefile에서 LINKCC를 변경하십시오), g++를 사용하여 여러분의 확장 모듈을 링크해야 합니다 (예를 들어, `g++ -shared -o mymodule.so mymodule.o`).

## [일부 메서드는 C로 구현되고 그 밖의 것은 파이썬으로 구현된 (예를 들어 상속을 통해) 객체 클래스를 만들 수 있습니까?](#id19)

그렇습니다, [`int`](../builtins/functions.md#int "int"), [`list`](../builtins/stdtypes.md#list "list"), [`dict`](../builtins/stdtypes.md#dict "dict") 등과 같은 내장 클래스를 상속할 수 있습니다.

Boost 파이썬 라이브러리(BPL, <https://www.boost.org/libs/python/doc/index.html>)는 C++에서 이를 수행하는 방법을 제공합니다 (즉, BPL을 사용하여 C++로 작성된 확장 클래스를 상속할 수 있습니다).
