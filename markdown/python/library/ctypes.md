<!-- 원문: https://docs.python.org/3.15/library/ctypes.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `ctypes` — 파이썬용 외부 함수 라이브러리

**소스 코드:** [Lib/ctypes](https://github.com/python/cpython/tree/3.15/Lib/ctypes)

---

`ctypes`는 파이썬용 외부 함수(foreign function) 라이브러리입니다. C 호환 데이터형을 제공하며, DLL 또는 공유 라이브러리에 있는 함수를 호출할 수 있습니다. 이 라이브러리들을 순수 파이썬으로 감싸는 데 사용할 수 있습니다.

이것은 [선택적 모듈](../glossary.md#term-optional-module)입니다. CPython 사본에 이 모듈이 없으면, 배포자(즉, 여러분에게 파이썬을 제공한 주체)의 설명서를 찾아보세요. 여러분이 배포자라면, [선택적 모듈의 요구 사항](../using/configure.md#optional-module-requirements)를 참조하세요.

경고

`ctypes`는 네이티브 라이브러리와 프로세스의 메모리에 대한 저수준 접근을 제공하며, 파이썬의 안전장치를 우회하고 임의의 네이티브 코드를 실행할 수 있게 합니다. 잘못 사용하면 데이터와 객체가 손상되거나, 민감한 정보가 노출되거나, 충돌이 발생하거나, 그 밖의 방식으로 실행 중인 프로세스의 보안이 훼손될 수 있습니다.

## ctypes 자습서

참고: 일부 코드 예제는 ctypes [`c_int`](#ctypes.c_int "ctypes.c_int") 형을 참조합니다. `sizeof(long) == sizeof(int)`인 플랫폼에서, 이는 [`c_long`](#ctypes.c_long "ctypes.c_long")의 별칭입니다. 따라서 `c_int`를 기대할 때 `c_long`가 인쇄되더라도 혼란스러워하지 않아도 됩니다 — 이것들은 실제로 같은 형입니다.

### 동적 링크 라이브러리 로드하기

`ctypes`는 동적 링크 라이브러리를 로드하기 위해 [`cdll`](#ctypes.cdll "ctypes.cdll") 객체를 내보내고, 윈도우에서는 [`windll`](#ctypes.windll "ctypes.windll")과 [`oledll`](#ctypes.oledll "ctypes.oledll") 객체도 내보냅니다.

이 객체들의 어트리뷰트로 액세스하여 라이브러리를 로드합니다. `cdll`은 표준 `cdecl` 호출 규칙을 사용하는 함수를 내보내는 라이브러리를 로드하는 반면, `windll` 라이브러리는 `stdcall` 호출 규칙을 사용하여 함수를 호출합니다. [`oledll`](#ctypes.oledll "ctypes.oledll")도 `stdcall` 호출 규칙을 사용하며, 함수가 윈도우 `HRESULT` 에러 코드를 반환한다고 가정합니다. 이 에러 코드는 함수 호출이 실패할 때 자동으로 [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외를 발생시키는 데 사용됩니다.

버전 3.3에서 변경: 윈도우 에러는 [`WindowsError`](../builtins/exceptions.md#WindowsError "WindowsError")를 일으켜왔습니다. 이제는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 별칭입니다.

다음은 윈도우용 예제입니다. `msvcrt`는 대부분의 표준 C 함수가 포함된 MS 표준 C 라이브러리이며, `cdecl` 호출 규칙을 사용합니다:

```python
>>> from ctypes import *
>>> print(windll.kernel32)
<WinDLL 'kernel32', handle ... at ...>
>>> print(cdll.msvcrt)
<CDLL 'msvcrt', handle ... at ...>
>>> libc = cdll.msvcrt
>>>
```

윈도우는 일반적인 `.dll` 파일 접미사를 자동으로 추가합니다.

참고

`cdll.msvcrt`를 통해 표준 C 라이브러리에 액세스하면 파이썬에서 사용되는 라이브러리와 호환되지 않는 오래된 라이브러리 버전이 사용됩니다. 가능하면 파이썬 자체의 기능을 사용하거나, `msvcrt` 모듈을 임포트 해서 사용하십시오.

다른 시스템에서는 라이브러리를 로드하려면 확장자를 *포함한* 파일명이 필요하므로, 어트리뷰트 액세스를 사용하여 라이브러리를 로드할 수 없습니다. dll 로더의 [`LoadLibrary()`](#ctypes.LibraryLoader.LoadLibrary "ctypes.LibraryLoader.LoadLibrary") 메서드를 사용하거나, 생성자를 호출하여 [`CDLL`](#ctypes.CDLL "ctypes.CDLL")의 인스턴스를 만들어 라이브러리를 로드해야 합니다.

예를 들어, 리눅스에서는:

```python
>>> cdll.LoadLibrary("libc.so.6")
<CDLL 'libc.so.6', handle ... at ...>
>>> libc = CDLL("libc.so.6")
>>> libc
<CDLL 'libc.so.6', handle ... at ...>
>>>
```

macOS에서는:

```python
>>> cdll.LoadLibrary("libc.dylib")
<CDLL 'libc.dylib', handle ... at ...>
>>> libc = CDLL("libc.dylib")
>>> libc
<CDLL 'libc.dylib', handle ... at ...>
```

### 로드된 dll에서 함수에 액세스하기

함수는 dll 객체의 어트리뷰트로 액세스 됩니다:

```python
>>> libc.printf
<_FuncPtr object at 0x...>
>>> print(windll.kernel32.GetModuleHandleA)
<_FuncPtr object at 0x...>
>>> print(windll.kernel32.MyOwnFunction)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  File "ctypes.py", line 239, in __getattr__
    func = _StdcallFuncPtr(name, self)
AttributeError: function 'MyOwnFunction' not found
>>>
```

`kernel32`와 `user32` 같은 win32 시스템 dll은 종종 함수의 ANSI 버전뿐만 아니라 UNICODE 버전도 내보냅니다. UNICODE 버전은 이름에 `W`가 추가된 상태로 내보내지고, ANSI 버전은 이름에 `A`가 추가된 상태로 내보내집니다. 지정된 모듈 이름의 *모듈 핸들*을 반환하는 win32 `GetModuleHandle` 함수는 다음과 같은 C 프로토타입을 가지며, UNICODE가 정의되었는지에 따라 그중 하나를 `GetModuleHandle`로 노출하는 데 매크로가 사용됩니다:

```python
/* ANSI version */
HMODULE GetModuleHandleA(LPCSTR lpModuleName);
/* UNICODE version */
HMODULE GetModuleHandleW(LPCWSTR lpModuleName);
```

*windll*는 마술적으로 이 중 하나를 선택하려고 하지 않으므로, `GetModuleHandleA` 나 `GetModuleHandleW`를 명시적으로 지정하여 필요한 버전에 액세스해야 하고, 그런 다음 각각 바이트열이나 문자열 객체로 호출해야 합니다.

때때로, dll은 `"??2@YAPAXI@Z"`와 같은 유효한 파이썬 식별자가 아닌 이름으로 함수를 내보냅니다. 이때는 [`getattr()`](../builtins/functions.md#getattr "getattr")를 사용하여 함수를 조회해야 합니다:

```python
>>> getattr(cdll.msvcrt, "??2@YAPAXI@Z")
<_FuncPtr object at 0x...>
>>>
```

윈도우에서, 일부 dll은 이름이 아니라 서수(ordinal)로 함수를 내보냅니다. 이 함수는 서수로 dll 객체를 인덱싱하여 액세스할 수 있습니다:

```python
>>> cdll.kernel32[1]
<_FuncPtr object at 0x...>
>>> cdll.kernel32[0]
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  File "ctypes.py", line 310, in __getitem__
    func = _StdcallFuncPtr(name, self)
AttributeError: function ordinal 0 not found
>>>
```

### 함수 호출하기

이 함수들은 다른 파이썬 콜러블처럼 호출할 수 있습니다. 이 예제에서는 인자를 취하지 않고 의사 난수 정수를 반환하는 `rand()` 함수를 사용합니다:

```python
>>> print(libc.rand())
1804289383
```

윈도우에서는 win32 모듈 핸들을 반환하는 `GetModuleHandleA()` 함수를 호출할 수 있습니다 (`NULL` 포인터로 호출하기 위해 단일 인자로 `None`을 전달합니다):

```python
>>> print(hex(windll.kernel32.GetModuleHandleA(None)))
0x1d000000
>>>
```

`ctypes`는 함수의 호출 규칙이나 서명을 알아낼 수 없습니다. 함수의 C 헤더 파일이나 설명서를 참고하여 올바른 호출 규칙을 선택하고, [필수 인자 형 (함수 프로토타입) 지정하기](#ctypes-specifying-required-argument-types)에 설명된 대로 [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes") 어트리뷰트를 설정하세요. `argtypes`가 없으면 인자의 개수를 검사하지 않습니다. 잘못된 호출 규칙이나 잘못된 인자로 함수를 호출하면 메모리가 손상되거나 파이썬이 충돌할 수 있습니다.

윈도우에서, `ctypes`는 함수가 유효하지 않은 인자 값으로 호출될 때 일반 보호 오류로 인한 충돌을 방지하기 위해 win32 구조적 예외 처리를 사용합니다:

```python
>>> windll.kernel32.GetModuleHandleA(32)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
OSError: exception: access violation reading 0x00000020
>>>
```

[`faulthandler`](faulthandler.md#module-faulthandler "faulthandler: Dump the Python traceback.") 모듈은 잘못된 C 라이브러리 호출로 인한 세그먼트 오류와 같은 충돌을 디버깅하는 데 도움이 될 수 있습니다.

`None`, 정수, 바이트열 객체 및 (유니코드) 문자열은 이러한 함수 호출에서 매개변수로 직접 사용할 수 있는 유일한 네이티브 파이썬 객체입니다. `None`은 C `NULL` 포인터로 전달되고, 바이트열 객체와 문자열은 데이터가 들어있는 메모리 블록을 가리키는 포인터(char* 또는 wchar_t*)로 전달됩니다. 파이썬 정수는 플랫폼의 기본 C int 형으로 전달되고, 그 값은 C 형에 맞도록 마스크 됩니다.

다른 매개변수 형으로 함수를 호출하는 것으로 넘어가기 전에, `ctypes` 데이터형에 대해 더 알아야 합니다.

### 기본 데이터형

`ctypes`는 많은 기본적인 C 호환 데이터형을 정의합니다:

| ctypes 형 | C 형 | 파이썬 형 | [`_type_`](#ctypes._SimpleCData._type_ "ctypes._SimpleCData._type_") |
| --- | --- | --- | --- |
| [`c_bool`](#ctypes.c_bool "ctypes.c_bool") | _Bool | [`bool`](../builtins/functions.md#bool "bool") | `'?'` |
| [`c_char`](#ctypes.c_char "ctypes.c_char") | char | 한 문자 [`bytes`](../builtins/stdtypes.md#bytes "bytes") | `'c'` |
| [`c_wchar`](#ctypes.c_wchar "ctypes.c_wchar") | `wchar_t` | 한 문자 [`str`](../builtins/stdtypes.md#str "str") | `'u'` |
| [`c_byte`](#ctypes.c_byte "ctypes.c_byte") | char | [`int`](../builtins/functions.md#int "int") | `'b'` |
| [`c_ubyte`](#ctypes.c_ubyte "ctypes.c_ubyte") | unsigned char | [`int`](../builtins/functions.md#int "int") | `'B'` |
| [`c_short`](#ctypes.c_short "ctypes.c_short") | short | [`int`](../builtins/functions.md#int "int") | `'h'` |
| [`c_ushort`](#ctypes.c_ushort "ctypes.c_ushort") | unsigned short | [`int`](../builtins/functions.md#int "int") | `'H'` |
| [`c_int`](#ctypes.c_int "ctypes.c_int") | int | [`int`](../builtins/functions.md#int "int") | `'i'` * |
| [`c_int8`](#ctypes.c_int8 "ctypes.c_int8") | `int8_t` | [`int`](../builtins/functions.md#int "int") | * |
| [`c_int16`](#ctypes.c_int16 "ctypes.c_int16") | `int16_t` | [`int`](../builtins/functions.md#int "int") | * |
| [`c_int32`](#ctypes.c_int32 "ctypes.c_int32") | `int32_t` | [`int`](../builtins/functions.md#int "int") | * |
| [`c_int64`](#ctypes.c_int64 "ctypes.c_int64") | `int64_t` | [`int`](../builtins/functions.md#int "int") | * |
| [`c_uint`](#ctypes.c_uint "ctypes.c_uint") | unsigned int | [`int`](../builtins/functions.md#int "int") | `'I'` * |
| [`c_uint8`](#ctypes.c_uint8 "ctypes.c_uint8") | `uint8_t` | [`int`](../builtins/functions.md#int "int") | * |
| [`c_uint16`](#ctypes.c_uint16 "ctypes.c_uint16") | `uint16_t` | [`int`](../builtins/functions.md#int "int") | * |
| [`c_uint32`](#ctypes.c_uint32 "ctypes.c_uint32") | `uint32_t` | [`int`](../builtins/functions.md#int "int") | * |
| [`c_uint64`](#ctypes.c_uint64 "ctypes.c_uint64") | `uint64_t` | [`int`](../builtins/functions.md#int "int") | * |
| [`c_long`](#ctypes.c_long "ctypes.c_long") | long | [`int`](../builtins/functions.md#int "int") | `'l'` |
| [`c_ulong`](#ctypes.c_ulong "ctypes.c_ulong") | unsigned long | [`int`](../builtins/functions.md#int "int") | `'L'` |
| [`c_longlong`](#ctypes.c_longlong "ctypes.c_longlong") | long long | [`int`](../builtins/functions.md#int "int") | `'q'` * |
| [`c_ulonglong`](#ctypes.c_ulonglong "ctypes.c_ulonglong") | unsigned long long | [`int`](../builtins/functions.md#int "int") | `'Q'` * |
| [`c_size_t`](#ctypes.c_size_t "ctypes.c_size_t") | `size_t` | [`int`](../builtins/functions.md#int "int") | * |
| [`c_ssize_t`](#ctypes.c_ssize_t "ctypes.c_ssize_t") | [`Py_ssize_t`](https://docs.python.org/3.15/c-api/intro.html#c.Py_ssize_t "Py_ssize_t") | [`int`](../builtins/functions.md#int "int") | * |
| [`c_time_t`](#ctypes.c_time_t "ctypes.c_time_t") | `time_t` | [`int`](../builtins/functions.md#int "int") | * |
| [`c_float`](#ctypes.c_float "ctypes.c_float") | float | [`float`](../builtins/functions.md#float "float") | `'f'` |
| [`c_double`](#ctypes.c_double "ctypes.c_double") | double | [`float`](../builtins/functions.md#float "float") | `'d'` |
| [`c_longdouble`](#ctypes.c_longdouble "ctypes.c_longdouble") | long double | [`float`](../builtins/functions.md#float "float") | `'g'` * |
| [`c_char_p`](#ctypes.c_char_p "ctypes.c_char_p") | char* (NUL 종료됨) | [`bytes`](../builtins/stdtypes.md#bytes "bytes") 또는 `None` | `'z'` |
| [`c_wchar_p`](#ctypes.c_wchar_p "ctypes.c_wchar_p") | wchar_t* (NUL 종료됨) | [`str`](../builtins/stdtypes.md#str "str") 또는 `None` | `'Z'` |
| [`c_void_p`](#ctypes.c_void_p "ctypes.c_void_p") | void* | [`int`](../builtins/functions.md#int "int") 또는 `None` | `'P'` |
| [`py_object`](#ctypes.py_object "ctypes.py_object") | [PyObject](https://docs.python.org/3.15/c-api/structures.html#c.PyObject "PyObject")* | [`object`](../builtins/functions.md#object "object") | `'O'` |
| [VARIANT_BOOL](#ctypes-wintypes) | short int | [`bool`](../builtins/functions.md#bool "bool") | `'v'` |

또한, C와 `libffi` 모두에서 IEC 60559 호환 복소수 산술(Annex G)이 지원되면, 다음 복소수 형을 사용할 수 있습니다:

| ctypes 형 | C 형 | 파이썬 형 | [`_type_`](#ctypes._SimpleCData._type_ "ctypes._SimpleCData._type_") |
| --- | --- | --- | --- |
| [`c_float_complex`](#ctypes.c_float_complex "ctypes.c_float_complex") | float complex | [`complex`](../builtins/functions.md#complex "complex") | `'Zf'` |
| [`c_double_complex`](#ctypes.c_double_complex "ctypes.c_double_complex") | double complex | [`complex`](../builtins/functions.md#complex "complex") | `'Zd'` |
| [`c_longdouble_complex`](#ctypes.c_longdouble_complex "ctypes.c_longdouble_complex") | long double complex | [`complex`](../builtins/functions.md#complex "complex") | `'Zg'` |

버전 3.15에서 변경: [`_type_`](#ctypes._SimpleCData._type_ "ctypes._SimpleCData._type_") 형 `F`, `D`, `G`가 `Zf`, `Zd`, `Zg`로 대체되었습니다.

이 모든 형은 올바른 형과 값의 선택적 초기화자로 호출해서 만들어질 수 있습니다:

```python
>>> c_int()
c_long(0)
>>> c_wchar_p("Hello, World")
c_wchar_p(140018365411392)
>>> c_ushort(-3)
c_ushort(65533)
>>>
```

숫자 형의 생성자는 [`__bool__()`](../reference/datamodel.md#object.__bool__ "object.__bool__"), [`__index__()`](../reference/datamodel.md#object.__index__ "object.__index__")(`int`의 경우), [`__float__()`](../reference/datamodel.md#object.__float__ "object.__float__") 또는 [`__complex__()`](../reference/datamodel.md#object.__complex__ "object.__complex__")를 사용하여 입력을 변환합니다. 이는 [`c_bool`](#ctypes.c_bool "ctypes.c_bool")이 논릿값을 가진 모든 객체를 받아들인다는 뜻입니다:

```python
>>> empty_list = []
>>> c_bool(empty_list)
c_bool(False)
```

이러한 형은 가변이므로, 값을 나중에 변경할 수도 있습니다:

```python
>>> i = c_int(42)
>>> print(i)
c_long(42)
>>> print(i.value)
42
>>> i.value = -99
>>> print(i.value)
-99
>>>
```

포인터형 [`c_char_p`](#ctypes.c_char_p "ctypes.c_char_p"), [`c_wchar_p`](#ctypes.c_wchar_p "ctypes.c_wchar_p") 및 [`c_void_p`](#ctypes.c_void_p "ctypes.c_void_p")의 인스턴스에 새로운 값을 대입하면, 메모리 블록의 *내용*이 아니라 그것들이 가리키는 *메모리 위치*가 변경됩니다 (당연히 그렇습니다, 파이썬 문자열 객체는 불변이기 때문입니다):

```python
>>> s = "Hello, World"
>>> c_s = c_wchar_p(s)
>>> print(c_s)
c_wchar_p(139966785747344)
>>> print(c_s.value)
Hello, World
>>> c_s.value = "Hi, there"
>>> print(c_s)              # the memory location has changed
c_wchar_p(139966783348904)
>>> print(c_s.value)
Hi, there
>>> print(s)                # first object is unchanged
Hello, World
>>>
```

그러나, 이것들을 가변 메모리에 대한 포인터를 예상하는 함수에 전달하지 않도록 주의해야 합니다. 가변 메모리 블록이 필요하다면, ctypes에는 다양한 방법으로 이를 만드는 [`create_string_buffer()`](#ctypes.create_string_buffer "ctypes.create_string_buffer") 함수가 있습니다. 현재 메모리 블록 내용은 `raw` 프로퍼티를 사용하여 액세스(또는 변경)할 수 있습니다; NUL 종료 문자열로 액세스하려면 `value` 프로퍼티를 사용하십시오:

```python
>>> from ctypes import *
>>> p = create_string_buffer(3)            # create a 3 byte buffer, initialized to NUL bytes
>>> print(sizeof(p), repr(p.raw))
3 b'\x00\x00\x00'
>>> p = create_string_buffer(b"Hello")     # create a buffer containing a NUL terminated string
>>> print(sizeof(p), repr(p.raw))
6 b'Hello\x00'
>>> print(repr(p.value))
b'Hello'
>>> p = create_string_buffer(b"Hello", 10) # create a 10 byte buffer
>>> print(sizeof(p), repr(p.raw))
10 b'Hello\x00\x00\x00\x00\x00'
>>> p.value = b"Hi"
>>> print(sizeof(p), repr(p.raw))
10 b'Hi\x00lo\x00\x00\x00\x00\x00'
>>>
```

[`create_string_buffer()`](#ctypes.create_string_buffer "ctypes.create_string_buffer") 함수는 예전의 `c_buffer()` 함수를 대체합니다 (이 함수는 여전히 별칭으로 사용할 수 있습니다). C 형 `wchar_t`의 유니코드 문자를 포함하는 가변 메모리 블록을 만들려면, [`create_unicode_buffer()`](#ctypes.create_unicode_buffer "ctypes.create_unicode_buffer") 함수를 사용하세요.

### 함수 호출하기, 계속

printf는 [`sys.stdout`](sys.md#sys.stdout "sys.stdout")이 *아니라* 실제 표준 출력으로 인쇄하므로, 이 예제는 콘솔 프롬프트에서만 작동하고 *IDLE* 이나 *PythonWin*에서는 작동하지 않음에 유의하십시오:

```python
>>> printf = libc.printf
>>> printf(b"Hello, %s\n", b"World!")
Hello, World!
14
>>> printf(b"Hello, %S\n", "World!")
Hello, World!
14
>>> printf(b"%d bottles of beer\n", 42)
42 bottles of beer
19
>>> printf(b"%f bottles of beer\n", 42.5)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
ctypes.ArgumentError: argument 2: TypeError: Don't know how to convert parameter 2
>>>
```

앞에서 언급했듯이, 정수, 문자열 및 바이트열 객체를 제외한 모든 파이썬 형은 필요한 C 데이터형으로 변환될 수 있도록 해당하는 `ctypes` 형으로 래핑 되어야 합니다:

```python
>>> printf(b"An int %d, a double %f\n", 1234, c_double(3.14))
An int 1234, a double 3.140000
31
>>>
```

### 가변 인자 함수 호출하기

많은 플랫폼에서 ctypes를 통해 가변 인자 함수를 호출하는 것은 고정된 수의 매개변수를 가진 함수를 호출하는 것과 정확히 같습니다. 일부 플랫폼, 특히 Apple 플랫폼용 ARM64에서는 가변 인자 함수의 호출 규칙이 일반 함수의 호출 규칙과 다릅니다.

그러한 플랫폼에서는 가변 인자가 아닌 일반 함수 인자에 대해 [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes") 어트리뷰트를 지정해야 합니다:

```python
libc.printf.argtypes = [ctypes.c_char_p]
```

이 어트리뷰트를 지정해도 이식성을 해치지 않으므로, 모든 가변 인자 함수에 대해 항상 [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes")를 지정하는 것이 좋습니다.

### 사용자 정의 데이터형을 사용하여 함수 호출하기

여러분 자신의 클래스 인스턴스를 함수 인자로 사용할 수 있도록 `ctypes` 인자 변환을 사용자 정의할 수도 있습니다. `ctypes`는 `_as_parameter_` 어트리뷰트를 찾아서 이를 함수 인자로 사용합니다. 이 어트리뷰트는 정수, 문자열, 바이트열, `ctypes` 인스턴스 또는 `_as_parameter_` 어트리뷰트를 가진 객체여야 합니다:

```python
>>> class Bottles:
...     def __init__(self, number):
...         self._as_parameter_ = number
...
>>> bottles = Bottles(42)
>>> printf(b"%d bottles of beer\n", bottles)
42 bottles of beer
19
>>>
```

인스턴스의 데이터를 `_as_parameter_` 인스턴스 변수에 저장하지 않으려면, 요청 시 어트리뷰트를 제공하는 [`@property`](../builtins/functions.md#property "property")를 정의할 수 있습니다.

### 필수 인자 형 (함수 프로토타입) 지정하기

[`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes") 어트리뷰트를 설정하여 DLL에서 내보낸 함수의 필수 인자 형을 지정할 수 있습니다.

[`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes")는 C 데이터형의 시퀀스여야 합니다 (`printf()` 함수는 포맷 문자열에 따라 매개변수의 수와 형이 달라지기 때문에 아마도 여기서 좋은 예가 아닐 것입니다만, 다른 한편으로는 이 기능을 실험하기에 매우 편리합니다):

```python
>>> printf.argtypes = [c_char_p, c_char_p, c_int, c_double]
>>> printf(b"String '%s', Int %d, Double %f\n", b"Hi", 10, 2.2)
String 'Hi', Int 10, Double 2.200000
37
>>>
```

포맷을 지정하면 호환되지 않는 인자 형으로부터 보호하고(C 함수의 프로토타입처럼), 유효한 형으로 인자를 변환하려고 시도합니다:

```python
>>> printf(b"%d %d %d", 1, 2, 3)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
ctypes.ArgumentError: argument 2: TypeError: 'int' object cannot be interpreted as ctypes.c_char_p
>>> printf(b"%s %d %f\n", b"X", 2, 3)
X 2 3.000000
13
>>>
```

[`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes")를 설정하면 너무 적은 인자가 전달될 때 `ctypes`가 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키기도 합니다:

```python
>>> printf(b"%s %d %f\n", b"X", 2)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: this function takes at least 4 arguments (3 given)
```

`stdcall` 호출 규칙을 사용하는 함수는 [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes")에 있는 항목의 수와 정확히 같은 수의 인자를 요구합니다. `cdecl` 호출 규칙을 사용하는 함수는 가변 인자 함수를 지원하기 위해 추가 인자를 받아들입니다. 선언은 함수의 실제 서명과 일치해야 합니다. ctypes는 이를 확인할 수 없습니다.

함수 호출에 전달할 여러분 자신의 클래스를 정의했다면, [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes") 시퀀스에서 사용할 수 있도록 [`from_param()`](#ctypes._CData.from_param "ctypes._CData.from_param") 클래스 메서드를 구현해야 합니다. `from_param()` 클래스 메서드는 함수 호출에 전달된 파이썬 객체를 받아서, 형 검사나 이 객체를 받아들일 수 있는지 확인하는 데 필요한 모든 작업을 수행한 다음, 객체 자체나 객체의 `_as_parameter_` 어트리뷰트 또는 이 경우에 C 함수 인자로 전달하려는 것을 반환해야 합니다. 다시 말하지만, 결과는 정수, 문자열, 바이트열, `ctypes` 인스턴스 또는 `_as_parameter_` 어트리뷰트를 가진 객체여야 합니다.

### 반환형

기본적으로 함수는 C int 형을 반환한다고 가정합니다. 함수 객체의 [`restype`](#ctypes._CFuncPtr.restype "ctypes._CFuncPtr.restype") 어트리뷰트를 설정하여 다른 반환형을 지정할 수 있습니다.

`time()`의 C 프로토타입은 `time_t time(time_t *)`입니다. `time_t`는 기본 반환형 int와 다른 형일 수 있으므로, `restype` 어트리뷰트를 지정해야 합니다:

```python
>>> libc.time.restype = c_time_t
```

인자 형은 [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes")를 사용하여 지정할 수 있습니다:

```python
>>> libc.time.argtypes = (POINTER(c_time_t),)
```

첫 번째 인자로 `NULL` 포인터를 전달하여 함수를 호출하려면, `None`을 사용하세요:

```python
>>> print(libc.time(None))
1150640792
```

다음은 더 고급 예제로, 문자열 포인터와 문자를 기대하고 문자열에 대한 포인터를 반환하는 `strchr()` 함수를 사용합니다:

```python
>>> strchr = libc.strchr
>>> strchr(b"abcdef", ord("d"))
8059983
>>> strchr.restype = c_char_p    # c_char_p is a pointer to a string
>>> strchr(b"abcdef", ord("d"))
b'def'
>>> print(strchr(b"abcdef", ord("x")))
None
>>>
```

위의 [`ord("x")`](../builtins/functions.md#ord "ord") 호출을 피하고 싶으면, [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes") 어트리뷰트를 설정할 수 있습니다. 그러면 두 번째 인자가 한 문자 파이썬 바이트열 객체에서 C char로 변환됩니다:

```pycon
>>> strchr.restype = c_char_p
>>> strchr.argtypes = [c_char_p, c_char]
>>> strchr(b"abcdef", b"d")
b'def'
>>> strchr(b"abcdef", b"def")
Traceback (most recent call last):
ctypes.ArgumentError: argument 2: TypeError: one character bytes, bytearray or integer expected
>>> print(strchr(b"abcdef", b"x"))
None
>>> strchr(b"abcdef", b"d")
b'def'
>>>
```

외부 함수가 정수를 반환한다면, 콜러블 파이썬 객체(예를 들어 함수나 클래스)를 [`restype`](#ctypes._CFuncPtr.restype "ctypes._CFuncPtr.restype") 어트리뷰트로 사용할 수도 있습니다. 이 콜러블은 C 함수가 반환하는 *정수*로 호출되며, 이 호출의 결과가 함수 호출의 결과로 사용됩니다. 이는 에러 반환 값을 검사하고 자동으로 예외를 발생시키는 데 유용합니다:

```python
>>> GetModuleHandle = windll.kernel32.GetModuleHandleA
>>> def ValidHandle(value):
...     if value == 0:
...         raise WinError()
...     return value
...
>>>
>>> GetModuleHandle.restype = ValidHandle
>>> GetModuleHandle(None)
486539264
>>> GetModuleHandle("something silly")
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  File "<stdin>", line 3, in ValidHandle
OSError: [Errno 126] The specified module could not be found.
>>>
```

`WinError`는 윈도우 `FormatMessage()` api를 호출하여 에러 코드의 문자열 표현을 가져오고, 예외를 *반환하는* 함수입니다. `WinError`는 선택적 에러 코드 매개 변수를 취합니다, 제공하지 않으면 [`GetLastError()`](#ctypes.GetLastError "ctypes.GetLastError")를 호출하여 에러 코드를 가져옵니다.

[`errcheck`](#ctypes._CFuncPtr.errcheck "ctypes._CFuncPtr.errcheck") 어트리뷰트를 통해 훨씬 더 강력한 에러 검사 메커니즘을 사용할 수 있음에 유의하세요. 자세한 내용은 레퍼런스 매뉴얼을 참조하세요.

### 포인터 전달하기 (또는: 참조로 매개 변수 전달하기)

때때로 C api 함수는 매개 변수로 데이터형을 가리키는 *포인터*를 기대합니다, 아마도 해당 위치에 쓰기 위해서, 또는 데이터가 너무 커서 값으로 전달할 수 없어서. 이것은 *참조로 매개 변수 전달하기*로 알려져 있기도 합니다.

`ctypes`는 매개변수를 참조로 전달하는 데 사용되는 [`byref()`](#ctypes.byref "ctypes.byref") 함수를 내보냅니다. [`pointer()`](#ctypes.pointer "ctypes.pointer") 함수로도 같은 효과를 얻을 수 있지만, `pointer()`는 실제 포인터 객체를 만들기 때문에 훨씬 더 많은 일을 합니다. 따라서 파이썬 자체에서 포인터 객체가 필요하지 않다면 `byref()`를 사용하는 것이 더 빠릅니다:

```python
>>> i = c_int()
>>> f = c_float()
>>> s = create_string_buffer(b'\000' * 32)
>>> print(i.value, f.value, repr(s.value))
0 0.0 b''
>>> libc.sscanf(b"1 3.14 Hello", b"%d %f %s",
...             byref(i), byref(f), s)
3
>>> print(i.value, f.value, repr(s.value))
1 3.1400001049 b'Hello'
>>>
```

### 구조체와 공용체

구조체와 공용체는 `ctypes` 모듈에 정의된 [`Structure`](#ctypes.Structure "ctypes.Structure")와 [`Union`](#ctypes.Union "ctypes.Union") 베이스 클래스에서 파생되어야 합니다. 각 서브 클래스는 [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_") 어트리뷰트를 정의해야 합니다. `_fields_`는 *필드 이름*과 *필드 형*을 포함하는 *2-튜플*의 리스트여야 합니다.

필드 형은 [`c_int`](#ctypes.c_int "ctypes.c_int")와 같은 `ctypes` 형이거나 다른 파생된 `ctypes` 형(구조체, 공용체, 배열, 포인터)이어야 합니다.

다음은 *x* 및 *y*라는 두 개의 정수가 포함된 POINT 구조체의 간단한 예제이며, 생성자에서 구조체를 초기화하는 방법도 보여줍니다:

```python
>>> from ctypes import *
>>> class POINT(Structure):
...     _fields_ = [("x", c_int),
...                 ("y", c_int)]
...
>>> point = POINT(10, 20)
>>> print(point.x, point.y)
10 20
>>> point = POINT(y=5)
>>> print(point.x, point.y)
0 5
>>> POINT(1, 2, 3)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: too many initializers
>>>
```

그러나, 훨씬 복잡한 구조를 만들 수 있습니다. 구조체는 필드형으로 구조체를 사용하여 다른 구조체를 포함할 수 있습니다.

다음은 *upperleft* 및 *lowerright*라는 두 개의 POINT를 포함하는 RECT 구조체입니다:

```python
>>> class RECT(Structure):
...     _fields_ = [("upperleft", POINT),
...                 ("lowerright", POINT)]
...
>>> rc = RECT(point)
>>> print(rc.upperleft.x, rc.upperleft.y)
0 5
>>> print(rc.lowerright.x, rc.lowerright.y)
0 0
>>>
```

중첩된 구조체는 여러 가지 방법으로 생성자에서 초기화할 수 있습니다:

```python
>>> r = RECT(POINT(1, 2), POINT(3, 4))
>>> r = RECT((1, 2), (3, 4))
```

필드 [디스크립터](../glossary.md#term-descriptor)는 *클래스*에서 가져올 수 있으며, 유용한 정보를 제공할 수 있으므로 디버깅에 유용합니다. [`CField`](#ctypes.CField "ctypes.CField")를 참조하세요:

```python
>>> POINT.x
<ctypes.CField 'x' type=c_int, ofs=0, size=4>
>>> POINT.y
<ctypes.CField 'y' type=c_int, ofs=4, size=4>
>>>
```

경고

`ctypes`는 비트 필드가 있는 공용체나 구조체를 함수에 값으로 전달하는 것을 지원하지 않습니다. 32비트 x86에서는 작동할 수도 있지만, 일반적인 경우에 작동하리라고 라이브러리가 보장하지는 않습니다. 비트 필드가 있는 공용체와 구조체는 항상 포인터로 함수에 전달되어야 합니다.

### 구조체/공용체 배치, 정렬 및 바이트 순서

기본적으로 Structure와 Union 필드는 C 컴파일러와 같은 방식으로 배치됩니다. 서브 클래스 정의에서 [`_layout_`](#ctypes.Structure._layout_ "ctypes.Structure._layout_") 클래스 어트리뷰트를 지정하여 이 동작을 완전히 재정의할 수 있습니다. 자세한 내용은 이 어트리뷰트의 설명서를 참조하세요.

[`_align_`](#ctypes.Structure._align_ "ctypes.Structure._align_") 클래스 어트리뷰트는 구조체 자체의 최소 정렬을 지정합니다. 자세한 내용은 이 어트리뷰트의 설명서를 참조하세요.

`ctypes`는 구조체와 공용체에 네이티브 바이트 순서를 사용합니다. 네이티브가 아닌 바이트 순서로 구조체를 만들려면, [`BigEndianStructure`](#ctypes.BigEndianStructure "ctypes.BigEndianStructure"), [`LittleEndianStructure`](#ctypes.LittleEndianStructure "ctypes.LittleEndianStructure"), [`BigEndianUnion`](#ctypes.BigEndianUnion "ctypes.BigEndianUnion") 및 [`LittleEndianUnion`](#ctypes.LittleEndianUnion "ctypes.LittleEndianUnion") 베이스 클래스 중 하나를 사용할 수 있습니다. 이 클래스들은 포인터 필드를 포함할 수 없습니다.

### 구조체와 공용체의 비트 필드

비트 필드를 포함하는 구조체와 공용체를 만드는 것이 가능합니다. 비트 필드는 정수 필드에만 가능하며, 비트 폭은 [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_") 튜플의 세 번째 항목으로 지정됩니다:

```python
>>> class Int(Structure):
...     _fields_ = [("first_16", c_int, 16),
...                 ("second_16", c_int, 16)]
...
>>> print(Int.first_16)
<ctypes.CField 'first_16' type=c_int, ofs=0, bit_size=16, bit_offset=0>
>>> print(Int.second_16)
<ctypes.CField 'second_16' type=c_int, ofs=0, bit_size=16, bit_offset=16>
```

메모리에서 비트 필드의 할당과 배치는 C 표준으로 정의되어 있지 않으며, 그 구현은 컴파일러마다 다르다는 점에 유의하는 것이 중요합니다. 기본적으로 파이썬은 현재 플랫폼의 “네이티브” 컴파일러 동작과 일치시키려고 시도합니다. 기본 동작과 이를 변경하는 방법에 대한 자세한 내용은 [`_layout_`](#ctypes.Structure._layout_ "ctypes.Structure._layout_") 어트리뷰트를 참조하세요.

### 배열

배열은 같은 형의 고정 된 수의 인스턴스를 포함하는 시퀀스입니다.

배열형을 만드는 데 권장되는 방법은 데이터형에 양의 정수를 곱하는 것입니다:

```python
TenPointsArrayType = POINT * 10
```

다음은 다소 인공적인 데이터형의 예입니다. 다른 항목들과 함께 4개의 POINT를 포함하는 구조체입니다:

```python
>>> from ctypes import *
>>> class POINT(Structure):
...     _fields_ = ("x", c_int), ("y", c_int)
...
>>> class MyStruct(Structure):
...     _fields_ = [("a", c_int),
...                 ("b", c_float),
...                 ("point_array", POINT * 4)]
>>>
>>> print(len(MyStruct().point_array))
4
>>>
```

인스턴스는 클래스를 호출하는 일반적인 방법으로 만들어집니다:

```python
arr = TenPointsArrayType()
for pt in arr:
    print(pt.x, pt.y)
```

위 코드는 배열 내용이 0으로 초기화되기 때문에, 일련의 `0 0` 줄을 인쇄합니다.

올바른 형의 초기화자를 지정할 수도 있습니다:

```python
>>> from ctypes import *
>>> TenIntegers = c_int * 10
>>> ii = TenIntegers(1, 2, 3, 4, 5, 6, 7, 8, 9, 10)
>>> print(ii)
<c_long_Array_10 object at 0x...>
>>> for i in ii: print(i, end=" ")
...
1 2 3 4 5 6 7 8 9 10
>>>
```

### 포인터

포인터 인스턴스는 `ctypes` 형에 [`pointer()`](#ctypes.pointer "ctypes.pointer") 함수를 호출하여 만듭니다:

```python
>>> from ctypes import *
>>> i = c_int(42)
>>> pi = pointer(i)
>>>
```

포인터 인스턴스는 포인터가 가리키는 객체(위에서는 `i` 객체)를 반환하는 [`contents`](#ctypes._Pointer.contents "ctypes._Pointer.contents") 어트리뷰트를 가집니다:

```python
>>> pi.contents
c_long(42)
>>>
```

`ctypes`에는 OOR(original object return, 원래 객체 반환)이 없다는 것에 유의하세요. 어트리뷰트를 가져올 때마다 새롭고 동등한 객체를 만듭니다:

```python
>>> pi.contents is i
False
>>> pi.contents is pi.contents
False
>>>
```

다른 [`c_int`](#ctypes.c_int "ctypes.c_int") 인스턴스를 포인터의 contents 어트리뷰트에 대입하면 포인터는 이 인스턴스가 저장되어있는 메모리 위치를 가리키게 됩니다:

```python
>>> i = c_int(99)
>>> pi.contents = i
>>> pi.contents
c_long(99)
>>>
```

포인터 인스턴스는 정수로도 인덱싱할 수 있습니다.:

```python
>>> pi[0]
99
>>>
```

정수 인덱스에 대입하면 가리키고 있는 값이 바뀝니다:

```python
>>> print(i)
c_long(99)
>>> pi[0] = 22
>>> print(i)
c_long(22)
>>>
```

0이 아닌 인덱스를 사용할 수도 있지만, C에서와 마찬가지로 자신이 하는 일을 알아야 합니다: 임의의 메모리 위치를 액세스하거나 변경할 수 있습니다. 일반적으로 C 함수에서 포인터를 받고, 포인터가 실제로 단일 항목 대신 배열을 가리키는 것을 *알* 때만 이 기능을 사용합니다.

경고

포인터 객체는 서브스크립션을 지원하기 때문에, 암묵적으로 [이터레이션](../glossary.md#term-iterator)을 지원합니다. [`pointer()`](#ctypes.pointer "ctypes.pointer") 이터레이터에 [`next()`](../builtins/functions.md#next "next")를 수동으로 호출하는 것처럼 통제된 방식으로 하지 않는 한, 일반적으로 무한 루프나 충돌로 이어집니다. ctypes는 이터레이션을 언제 멈춰야 하는지 알 방법이 없기 때문입니다. 다시 말해, `pointer` 이터레이터는 임의의 메모리를 무한히 산출합니다.

무대 뒤에서, [`pointer()`](#ctypes.pointer "ctypes.pointer") 함수는 단순히 포인터 인스턴스를 만드는 것 이상을 합니다. 먼저 포인터 *형*을 만들어야 합니다. 이는 [`POINTER()`](#ctypes.POINTER "ctypes.POINTER") 함수로 수행되는데, 임의의 `ctypes` 형을 받아들이고 새로운 형을 반환합니다:

```python
>>> PI = POINTER(c_int)
>>> PI
<class 'ctypes.LP_c_long'>
>>> PI(42)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: expected c_long instead of int
>>> PI(c_int(42))
<ctypes.LP_c_long object at 0x...>
>>>
```

인자 없이 포인터형을 호출하면 `NULL` 포인터가 만들어집니다. `NULL` 포인터는 `False` 논릿값을 갖습니다:

```python
>>> null_ptr = POINTER(c_int)()
>>> print(bool(null_ptr))
False
>>>
```

`ctypes`는 포인터를 역참조할 때 `NULL`을 검사합니다 (하지만 `NULL`이 아닌 잘못된 포인터를 역참조하면 파이썬이 충돌합니다):

```python
>>> null_ptr[0]
Traceback (most recent call last):
    ....
ValueError: NULL pointer access
>>>

>>> null_ptr[0] = 1234
Traceback (most recent call last):
    ....
ValueError: NULL pointer access
>>>
```

### GIL이 없을 때의 스레드 안전성

파이썬 3.13부터 [자유 스레드 빌드](../glossary.md#term-free-threaded-build)에서 [GIL](../glossary.md#term-GIL)을 비활성화할 수 있습니다. ctypes에서 단일 객체를 동시에 읽고 쓰는 것은 안전하지만, 여러 객체에 걸쳐서는 안전하지 않습니다:

> ```pycon
> >>> number = c_int(42)
> >>> pointer_a = pointer(number)
> >>> pointer_b = pointer(number)
> ```

위의 예에서, GIL이 비활성화되어 있으면 한 번에 한 객체만 그 주소를 읽고 쓰는 것이 안전합니다. 따라서 `pointer_a`는 여러 스레드에서 공유하고 쓸 수 있지만, `pointer_b`도 같은 일을 하려고 하지 않을 때만 그렇습니다. 이것이 문제가 된다면, [`threading.Lock`](threading.md#threading.Lock "threading.Lock")을 사용하여 메모리 액세스를 동기화하는 것을 고려하세요:

> ```pycon
> >>> import threading
> >>> lock = threading.Lock()
> >>> # Thread 1
> >>> with lock:
> ...    pointer_a[0] = 24
> >>> # Thread 2
> >>> with lock:
> ...    pointer_b[0] = 42
> ```

### 형 변환

보통, ctypes는 엄격한 형 검사를 수행합니다. 이는 함수의 [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes") 리스트나 구조체 정의의 멤버 필드 형으로 `POINTER(c_int)`가 있으면, 정확히 같은 형의 인스턴스만 받아들인다는 뜻입니다. 이 규칙에는 몇 가지 예외가 있어서, ctypes가 다른 객체를 받아들이기도 합니다. 예를 들어, 포인터형 대신 호환되는 배열 인스턴스를 전달할 수 있습니다. 그래서 `POINTER(c_int)`에 대해, ctypes는 c_int 배열을 받아들입니다:

```python
>>> class Bar(Structure):
...     _fields_ = [("count", c_int), ("values", POINTER(c_int))]
...
>>> bar = Bar()
>>> bar.values = (c_int * 3)(1, 2, 3)
>>> bar.count = 3
>>> for i in range(bar.count):
...     print(bar.values[i])
...
1
2
3
>>>
```

또한, 함수 인자가 [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes")에서 포인터형(가령 `POINTER(c_int)`)으로 명시적으로 선언된 경우, 포인터가 가리키는 형(이 경우 `c_int`)의 객체를 함수에 전달할 수 있습니다. 이 경우 ctypes는 필요한 [`byref()`](#ctypes.byref "ctypes.byref") 변환을 자동으로 적용합니다.

POINTER 형 필드를 `NULL`로 설정하려면, `None`을 대입할 수 있습니다:

```python
>>> bar.values = None
>>>
```

때로 호환되지 않는 형의 인스턴스를 가지고 있을 수 있습니다. C에서는 한 형을 다른 형으로 캐스트 할 수 있습니다. `ctypes`는 같은 방식으로 사용할 수 있는 [`cast()`](#ctypes.cast "ctypes.cast") 함수를 제공합니다. 위에서 정의한 `Bar` 구조체는 `values` 필드로 `POINTER(c_int)` 포인터나 [`c_int`](#ctypes.c_int "ctypes.c_int") 배열을 받아들이지만, 다른 형의 인스턴스는 받아들이지 않습니다:

```python
>>> bar.values = (c_byte * 4)()
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: incompatible types, c_byte_Array_4 instance instead of LP_c_long instance
>>>
```

이럴 때, [`cast()`](#ctypes.cast "ctypes.cast") 함수가 편리합니다.

[`cast()`](#ctypes.cast "ctypes.cast") 함수는 ctypes 인스턴스를 다른 ctypes 데이터형에 대한 포인터로 변환하는 데 사용할 수 있습니다. `cast()`는 두 개의 매개 변수, 어떤 종류의 포인터로 변환될 수 있는 ctypes 객체와 ctypes 포인터형을 받아들입니다. 첫 번째 인자와 같은 메모리 블록을 참조하는 두 번째 인자의 인스턴스를 반환합니다:

```python
>>> a = (c_byte * 4)()
>>> cast(a, POINTER(c_int))
<ctypes.LP_c_long object at ...>
>>>
```

따라서, [`cast()`](#ctypes.cast "ctypes.cast")는 `Bar` 구조체의 `values` 필드에 대입하는 데 사용할 수 있습니다:

```python
>>> bar = Bar()
>>> bar.values = cast((c_byte * 4)(), POINTER(c_int))
>>> print(bar.values[0])
0
>>>
```

### 불완전한 형

*불완전한 형*은 멤버가 아직 지정되지 않은 구조체, 공용체 또는 배열입니다. C에서, 이것들은 나중에 정의되는 전방 선언(forward declaration)으로 지정됩니다:

```python
struct cell; /* forward declaration */

struct cell {
    char *name;
    struct cell *next;
};
```

ctypes 코드로 그대로 옮기면 이렇게 되지만, 작동하지는 않습니다:

```python
>>> class cell(Structure):
...     _fields_ = [("name", c_char_p),
...                 ("next", POINTER(cell))]
...
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  File "<stdin>", line 2, in cell
NameError: name 'cell' is not defined
>>>
```

이는 클래스 문 자체에서 새 `class cell`을 사용할 수 없기 때문입니다. `ctypes`에서는 `cell` 클래스를 정의하고 나중에, 클래스 문 다음에 [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_") 어트리뷰트를 설정할 수 있습니다:

```python
>>> from ctypes import *
>>> class cell(Structure):
...     pass
...
>>> cell._fields_ = [("name", c_char_p),
...                  ("next", POINTER(cell))]
>>>
```

해 봅시다. 우리는 두 개의 `cell` 인스턴스를 만들고, 서로를 가리키도록 한 다음, 마지막으로 포인터 체인을 몇 번 따라갑니다:

```python
>>> c1 = cell()
>>> c1.name = b"foo"
>>> c2 = cell()
>>> c2.name = b"bar"
>>> c1.next = pointer(c2)
>>> c2.next = pointer(c1)
>>> p = c1
>>> for i in range(8):
...     print(p.name, end=" ")
...     p = p.next[0]
...
b'foo' b'bar' b'foo' b'bar' b'foo' b'bar' b'foo' b'bar'
>>>
```

### 콜백 함수

`ctypes`는 파이썬 콜러블로부터 C 콜러블 함수 포인터를 만들 수 있도록 합니다. 때로 이것을 *콜백 함수*라고 부릅니다.

먼저, 콜백 함수를 위한 클래스를 만들어야 합니다. 클래스는 호출 규칙, 반환형 및 이 함수가 받는 인자의 수와 형을 알고 있습니다.

[`CFUNCTYPE()`](#ctypes.CFUNCTYPE "ctypes.CFUNCTYPE") 팩토리 함수는 `cdecl` 호출 규칙을 사용하여 콜백 함수의 형을 만듭니다. 윈도우에서, [`WINFUNCTYPE()`](#ctypes.WINFUNCTYPE "ctypes.WINFUNCTYPE") 팩토리 함수는 `stdcall` 호출 규칙을 사용하여 콜백 함수 형을 만듭니다.

이러한 팩토리 함수는 모두 첫 번째 인자로 결과 형을, 나머지 인자로 콜백 함수가 기대하는 인자 형들로 호출됩니다.

여기서는 표준 C 라이브러리의 `qsort()` 함수를 사용하는 예제를 제시하겠습니다. 이 함수는 콜백 함수의 도움으로 항목을 정렬하는 데 사용됩니다. `qsort()`는 정수 배열을 정렬하는 데 사용될 것입니다:

```python
>>> IntArray5 = c_int * 5
>>> ia = IntArray5(5, 1, 7, 33, 99)
>>> qsort = libc.qsort
>>> qsort.restype = None
>>>
```

`qsort()`는 정렬할 데이터에 대한 포인터, 데이터 배열의 항목 수, 한 항목의 크기 및 비교 함수(콜백)에 대한 포인터를 인자로 호출되어야 합니다. 그러면 콜백은 항목에 대한 두 포인터로 호출되며, 첫 번째 항목이 두 번째 항목보다 작으면 음의 정수를, 같으면 0을, 그렇지 않으면 양의 정수를 반환해야 합니다.

따라서 콜백 함수는 정수에 대한 포인터들을 받고 정수를 반환해야 합니다. 먼저 콜백 함수를 위한 `형`을 만듭니다:

```python
>>> CMPFUNC = CFUNCTYPE(c_int, POINTER(c_int), POINTER(c_int))
>>>
```

시작하기 위해, 전달된 값을 보여주는 간단한 콜백이 있습니다:

```python
>>> def py_cmp_func(a, b):
...     print("py_cmp_func", a[0], b[0])
...     return 0
...
>>> cmp_func = CMPFUNC(py_cmp_func)
>>>
```

결과:

```python
>>> qsort(ia, len(ia), sizeof(c_int), cmp_func)
py_cmp_func 5 1
py_cmp_func 33 99
py_cmp_func 7 33
py_cmp_func 5 7
py_cmp_func 1 7
>>>
```

이제 실제로 두 항목을 비교하여 유용한 결과를 반환할 수 있습니다:

```python
>>> def py_cmp_func(a, b):
...     print("py_cmp_func", a[0], b[0])
...     return a[0] - b[0]
...
>>>
>>> qsort(ia, len(ia), sizeof(c_int), CMPFUNC(py_cmp_func))
py_cmp_func 5 1
py_cmp_func 33 99
py_cmp_func 7 33
py_cmp_func 1 7
py_cmp_func 5 7
>>>
```

쉽게 확인할 수 있듯이, 배열은 이제 정렬되었습니다:

```python
>>> for i in ia: print(i, end=" ")
...
1 5 7 33 99
>>>
```

함수 팩토리는 데코레이터 팩토리로 사용할 수 있으므로, 다음과 같이 작성할 수도 있습니다:

```python
>>> @CFUNCTYPE(c_int, POINTER(c_int), POINTER(c_int))
... def py_cmp_func(a, b):
...     print("py_cmp_func", a[0], b[0])
...     return a[0] - b[0]
...
>>> qsort(ia, len(ia), sizeof(c_int), py_cmp_func)
py_cmp_func 5 1
py_cmp_func 33 99
py_cmp_func 7 33
py_cmp_func 1 7
py_cmp_func 5 7
>>>
```

참고

C 코드에서 사용되는 동안에는 [`CFUNCTYPE()`](#ctypes.CFUNCTYPE "ctypes.CFUNCTYPE") 객체에 대한 참조를 유지해야 합니다. `ctypes`는 그렇게 하지 않으며, 여러분도 그렇게 하지 않으면 객체가 가비지 수거되어 콜백이 호출될 때 프로그램이 충돌할 수 있습니다.

또한, 콜백 함수가 파이썬 제어 바깥에서 만들어진 스레드(예를 들어, 콜백을 호출하는 외부 코드)에서 호출되면, ctypes는 모든 호출에 대해 새로운 더미 파이썬 스레드를 만듭니다. 이 동작은 대부분 적합하지만, [`threading.local`](threading.md#threading.local "threading.local")에 저장된 값은, 같은 C 스레드에서 호출되는 여러 콜백에서 살아남을 수 *없음*을 뜻합니다.

### dll에서 내 보낸 값을 액세스하기

일부 공유 라이브러리는 함수뿐만 아니라 변수도 내보냅니다. 파이썬 라이브러리 자체의 예로는 단일 상수 정수로 인코딩된 파이썬 런타임 버전 번호인 [`Py_Version`](https://docs.python.org/3.15/c-api/apiabiversion.html#c.Py_Version "Py_Version")이 있습니다.

`ctypes`는 형의 [`in_dll()`](#ctypes._CData.in_dll "ctypes._CData.in_dll") 클래스 메서드를 사용하여 이와 같은 값에 액세스할 수 있습니다. *pythonapi*는 파이썬 C API에 대한 액세스를 제공하는 사전 정의된 심볼입니다:

```python
>>> version = ctypes.c_int.in_dll(ctypes.pythonapi, "Py_Version")
>>> print(hex(version.value))
0x30c00a0
```

포인터의 사용도 보여주는 확장된 예제에서는 파이썬이 내보내는 `_PyImport_FrozenBootstrap` 포인터에 액세스합니다. 이 포인터는 시작 중에 사용되는 프로즌 모듈을 기술하는 [`_frozen`](https://docs.python.org/3.15/c-api/import.html#c._frozen "_frozen") 레코드의 배열을 가리키며, 이 배열은 멤버가 모두 `NULL`이거나 0인 레코드로 끝납니다. 이는 제삼자 코드가 추가 프로즌 모듈을 제공하는 데 사용할 수 있는 [`PyImport_FrozenModules`](https://docs.python.org/3.15/c-api/import.html#c.PyImport_FrozenModules "PyImport_FrozenModules") 테이블과 비슷합니다.

`ctypes`로 이 테이블을 읽을 수 있습니다:

```python
>>> from ctypes import *
>>>
>>> class struct_frozen(Structure):
...     _fields_ = [("name", c_char_p),
...                 ("code", POINTER(c_ubyte)),
...                 ("size", c_int),
...                 ("is_package", c_int),
...                ]
...
>>>
```

[`_frozen`](https://docs.python.org/3.15/c-api/import.html#c._frozen "_frozen") 데이터형을 정의했으므로, 테이블에 대한 포인터를 얻을 수 있습니다:

```python
>>> FrozenTable = POINTER(struct_frozen)
>>> table = FrozenTable.in_dll(pythonapi, "_PyImport_FrozenBootstrap")
>>>
```

`table`이 `struct_frozen` 레코드의 배열에 대한 `포인터`이므로, 이터레이션할 수 있습니다. 하지만 포인터는 크기가 없으므로 루프를 종료하는 방법이 필요합니다. 조만간 액세스 위반 등으로 인해 충돌이 발생할 수 있으므로, `NULL` 엔트리가 발견되자마자 루프에서 벗어나는 것이 좋습니다:

```python
>>> for item in table:
...     if item.name is None:
...         break
...     print(item.name.decode("ascii"), item.size)
...
_frozen_importlib 31764
_frozen_importlib_external 41499
zipimport 12345
>>>
```

프로즌 패키지는 0이 아닌 `is_package` 멤버로 표시됩니다. 파이썬은 `__hello__`와 `__phello__`처럼 테스트에 사용되는 프로즌 모듈과 패키지도 별도의 테이블인 `_PyImport_FrozenTest`에 포함하고 있습니다.

### 의외의 것들

`ctypes`에는 실제로 일어나는 것과 다른 것을 기대할 수 있는 몇 가지 경계 사례가 있습니다.

다음 예제를 고려해보십시오:

```python
>>> from ctypes import *
>>> class POINT(Structure):
...     _fields_ = ("x", c_int), ("y", c_int)
...
>>> class RECT(Structure):
...     _fields_ = ("a", POINT), ("b", POINT)
...
>>> p1 = POINT(1, 2)
>>> p2 = POINT(3, 4)
>>> rc = RECT(p1, p2)
>>> print(rc.a.x, rc.a.y, rc.b.x, rc.b.y)
1 2 3 4
>>> # now swap the two points
>>> rc.a, rc.b = rc.b, rc.a
>>> print(rc.a.x, rc.a.y, rc.b.x, rc.b.y)
3 4 3 4
>>>
```

흠. 아마도 마지막 문장이 `3 4 1 2`를 인쇄할 것으로 기대했을 겁니다. 어떻게 된 걸까요? 위의 `rc.a, rc.b = rc.b, rc.a` 줄의 단계는 다음과 같습니다:

```python
>>> temp0, temp1 = rc.b, rc.a
>>> rc.a = temp0
>>> rc.b = temp1
>>>
```

`temp0` 과 `temp1`은 여전히 위의 `rc` 객체의 내부 버퍼를 사용하는 객체입니다. 따라서 `rc.a = temp0`를 실행하면 `temp0`의 버퍼 내용이 `rc`의 버퍼로 복사됩니다. 이것은, 결과적으로 `temp1`의 내용을 변경합니다. 따라서 마지막 대입인 `rc.b = temp1`은 기대하는 효과를 주지 못합니다.

Structure, Union 및 Array에서 서브 객체를 가져오는 것은 서브 객체를 *복사*하지 않고, 대신 루트 객체의 하부 버퍼에 액세스하는 래퍼 객체를 가져온다는 점에 유의하십시오.

예상과 다른 행동을 하는 또 다른 예는 다음과 같습니다:

```python
>>> s = c_char_p()
>>> s.value = b"abc def ghi"
>>> s.value
b'abc def ghi'
>>> s.value is s.value
False
>>>
```

참고

[`c_char_p`](#ctypes.c_char_p "ctypes.c_char_p")로 인스턴스를 만든 객체는 바이트열이나 정수로 설정된 value만 가질 수 있습니다.

`False`를 인쇄하는 이유는 무엇일까요? ctypes 인스턴스는 메모리 블록과 메모리 내용에 액세스하는 어떤 [디스크립터](../glossary.md#term-descriptor)를 포함하는 객체입니다. 메모리 블록에 파이썬 객체를 저장하면 객체 자체를 저장하지 않고, 대신 객체의 `내용`을 저장합니다. 내용에 다시 액세스하면 매번 새로운 파이썬 객체가 생성됩니다!

### 가변 크기 데이터형

`ctypes`는 가변 크기 배열과 구조체에 대한 몇 가지 지원을 제공합니다.

[`resize()`](#ctypes.resize "ctypes.resize") 함수는 기존 ctypes 객체의 메모리 버퍼 크기를 바꾸는 데 사용할 수 있습니다. 이 함수는 객체를 첫 번째 인자로 가져오고, 바이트 단위의 요청 된 크기를 두 번째 인자로 가져옵니다. 메모리 블록을 객체 형이 지정하는 원래 메모리 블록보다 작게 만들 수 없습니다. 시도하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다:

```python
>>> short_array = (c_short * 4)()
>>> print(sizeof(short_array))
8
>>> resize(short_array, 4)
Traceback (most recent call last):
    ...
ValueError: minimum size is 8
>>> resize(short_array, 32)
>>> sizeof(short_array)
32
>>> sizeof(type(short_array))
8
>>>
```

훌륭합니다, 하지만 이 배열에 포함된 추가 요소에 어떻게 액세스할 수 있습니까? 형은 여전히 4개의 요소만 알고 있으므로, 다른 요소에 액세스하면 에러가 발생합니다:

```python
>>> short_array[:]
[0, 0, 0, 0]
>>> short_array[7]
Traceback (most recent call last):
    ...
IndexError: invalid index
>>>
```

`ctypes`로 가변 크기 데이터형을 사용하는 또 다른 방법은, 파이썬의 동적인 특성을 활용하여 필요한 크기를 알고 난 후에 데이터형을 경우별로 (재)정의하는 것입니다.

## ctypes 레퍼런스

### 공유 라이브러리 로드하기

공유 라이브러리를 파이썬 프로세스에 로드하는 방법은 여러 가지입니다. 한 가지 방법은 [`CDLL`](#ctypes.CDLL "ctypes.CDLL")이나 그 서브 클래스 중 하나를 인스턴스화하는 것입니다:

**class ctypes.CDLL(*name*, *mode=DEFAULT_MODE*, *handle=None*, *use_errno=False*, *use_last_error=False*, *winmode=None*)**
  로드된 공유 라이브러리를 나타냅니다.

  이 라이브러리의 함수는 표준 C 호출 규칙을 사용하고, int를 반환한다고 가정합니다. 파이썬 [전역 인터프리터 록](../glossary.md#term-global-interpreter-lock)은 이 라이브러리가 내보낸 함수를 호출하기 전에 해제되고, 호출이 끝난 후 다시 획득됩니다. 함수 동작을 다르게 하려면 서브 클래스 [`OleDLL`](#ctypes.OleDLL "ctypes.OleDLL"), [`WinDLL`](#ctypes.WinDLL "ctypes.WinDLL") 또는 [`PyDLL`](#ctypes.PyDLL "ctypes.PyDLL")을 사용하세요.

  이미 로드된 공유 라이브러리에 대한 기존 [`핸들`](#ctypes.CDLL._handle "ctypes.CDLL._handle")이 있으면, 이를 *handle* 인자로 전달하여 열린 라이브러리를 새 `CDLL` 객체로 감쌀 수 있습니다. 이 경우 *name*은 [`_name`](#ctypes.CDLL._name "ctypes.CDLL._name") 어트리뷰트를 설정하는 데에만 사용되지만, 조정되거나 유효성이 검사될 수 있습니다.

  *handle*이 `None`이면, 하부 플랫폼의 *[dlopen(3)](https://manpages.debian.org/dlopen(3))*이나 [LoadLibraryExW](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-loadlibraryexw) 함수를 사용하여 라이브러리를 프로세스에 로드하고 그에 대한 핸들을 얻습니다.

  *name*은 열려는 공유 라이브러리의 경로명입니다. *name*에 경로 구분자가 포함되어 있지 않으면, 플랫폼별 방식으로 라이브러리를 찾습니다.

  윈도우에서는 `.DLL` 접미사가 없어도 됩니다. (자세한 내용은 [LoadLibraryExW](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-loadlibraryexw) 설명서를 참조하세요.) 다른 플랫폼별 접두사와 접미사(예를 들어 `lib`, `.so`, `.dylib` 또는 버전 번호)는 *name*에 있어야 합니다. 이들은 자동으로 추가되지 않습니다. 자세한 정보는 [공유 라이브러리 찾기](#ctypes-finding-shared-libraries)를 참조하세요.

  윈도우가 아닌 시스템에서 *name*은 `None`일 수 있습니다. 이 경우 `dlopen()`이 `NULL`로 호출되어, 메인 프로그램을 “라이브러리”로 엽니다. (일부 시스템은 *name*이 비어 있을 때도 같은 일을 합니다. `None`/`NULL`이 더 이식성이 좋습니다.)

  CPython 구현 세부 사항

  CPython은 `libc`에 링크되어 있으므로, `None` *name*은 C 표준 라이브러리에 액세스하는 데 자주 사용됩니다:

  ```python
  >>> printf = ctypes.CDLL(None).printf
  >>> printf.argtypes = [ctypes.c_char_p]
  >>> printf(b"hello\n")
  hello
  6
  ```

  파이썬 C API에 액세스하려면, 여러 플랫폼에서 작동하는 [`ctypes.pythonapi`](#ctypes.pythonapi "ctypes.pythonapi")를 사용하는 것이 좋습니다.

  *mode* 매개 변수는 라이브러리가 로드되는 방법을 지정하는 데 사용될 수 있습니다. 자세한 내용은, *[dlopen(3)](https://manpages.debian.org/dlopen(3))* 매뉴얼 페이지를 참조하십시오. 윈도우에서는, *mode*가 무시됩니다. posix 시스템에서는 RTLD_NOW가 항상 추가되며 구성할 수 없습니다.

  *use_errno* 매개변수를 참으로 설정하면, 안전한 방법으로 시스템 [`errno`](errno.md#module-errno "errno: Standard errno system symbols.") 에러 번호에 액세스할 수 있는 ctypes 메커니즘이 활성화됩니다. `ctypes`는 시스템 `errno` 변수의 스레드 로컬 복사본을 유지합니다. `use_errno=True`로 만들어진 외부 함수를 호출하면 함수 호출 전의 `errno` 값이 ctypes 비공개 복사본과 교환되고, 함수 호출 직후에도 같은 일이 일어납니다. 이 메커니즘은 인터프리터 자체와 같은 C 런타임 라이브러리를 사용하는 라이브러리에서만 작동합니다. 다른 C 런타임(예를 들어, 윈도우의 다른 CRT)에 링크된 라이브러리는 자체 `errno`를 가지며, `ctypes`는 이를 관찰할 수 없습니다.

  [`ctypes.get_errno()`](#ctypes.get_errno "ctypes.get_errno") 함수는 ctypes 내부 사본의 값을 반환하고, [`ctypes.set_errno()`](#ctypes.set_errno "ctypes.set_errno") 함수는 ctypes 내부 사본을 새 값으로 변경하고 이전 값을 반환합니다.

  *use_last_error* 매개변수를 참으로 설정하면, [`GetLastError()`](#ctypes.GetLastError "ctypes.GetLastError")와 `SetLastError()` 윈도우 API 함수가 관리하는 윈도우 에러 코드에 대해 같은 메커니즘이 활성화됩니다. [`ctypes.get_last_error()`](#ctypes.get_last_error "ctypes.get_last_error")와 [`ctypes.set_last_error()`](#ctypes.set_last_error "ctypes.set_last_error")는 윈도우 에러 코드의 ctypes 비공개 복사본을 요청하고 변경하는 데 사용됩니다.

  *winmode* 매개변수는 윈도우에서 라이브러리가 로드되는 방식을 지정하는 데 사용됩니다 (*mode*가 무시되기 때문입니다). Win32 API [LoadLibraryExW](https://learn.microsoft.com/en-us/windows/win32/api/libloaderapi/nf-libloaderapi-loadlibraryexw) 플래그 매개변수에 유효한 모든 값을 취합니다. 생략하면, DLL 하이재킹과 같은 문제를 피하는 가장 안전한 DLL 로드가 되는 플래그를 사용하는 것이 기본값입니다. DLL의 전체 경로를 전달하는 것이 올바른 라이브러리와 종속성이 로드되도록 하는 가장 안전한 방법입니다.

  윈도우에서는 DLL 이름이 존재하더라도 [`CDLL`](#ctypes.CDLL "ctypes.CDLL") 인스턴스 생성이 실패할 수 있습니다. 로드된 DLL의 종속 DLL을 찾을 수 없을 때, *“[WinError 126] The specified module could not be found”* 메시지로 [`OSError`](../builtins/exceptions.md#OSError "OSError") 에러가 발생합니다. 윈도우 API가 정보를 반환하지 않아서 이 에러 메시지에는 누락된 DLL의 이름이 포함되어 있지 않고, 이 에러를 진단하기 어렵게 만듭니다. 이 에러를 해결하고 찾을 수 없는 DLL을 확인하려면, 윈도우 디버깅과 추적 도구를 사용하여 종속 DLL 목록을 찾고 찾을 수 없는 DLL을 확인해야 합니다.

  더 보기

  [마이크로소프트 DUMPBIN 도구](https://learn.microsoft.com/en-us/cpp/build/reference/dumpbin-reference?view=msvc-170): DLL 종속 항목을 찾는 도구.

  버전 3.8에서 변경: *winmode* 매개 변수가 추가되었습니다.

  버전 3.12에서 변경: 이제 *name* 매개변수로 [경로류 객체](../glossary.md#term-path-like-object)를 사용할 수 있습니다.

  이 클래스의 인스턴스에는 공개 메서드가 없습니다. 공유 라이브러리가 내보내는 함수는 어트리뷰트나 인덱스로 액세스할 수 있습니다. 어트리뷰트를 통해 함수에 액세스하면 결과가 캐시되므로, 반복해서 액세스하면 매번 같은 객체가 반환됨에 유의하세요. 반면에, 인덱스를 통해 액세스하면 매번 새로운 객체가 반환됩니다:

  ```python
  >>> from ctypes import CDLL
  >>> libc = CDLL("libc.so.6")  # On Linux
  >>> libc.time == libc.time
  True
  >>> libc['time'] == libc['time']
  False
  ```

  다음 공개 어트리뷰트를 사용할 수 있습니다. 내보낸 함수 이름과 충돌하지 않도록 이름이 밑줄로 시작합니다:

  **_handle**
    라이브러리에 액세스하는 데 사용되는 시스템 핸들.

  **_name**
    생성자에서 전달된 라이브러리의 이름.

**class ctypes.OleDLL**
  공통 정보는 슈퍼 클래스인 [`CDLL`](#ctypes.CDLL "ctypes.CDLL")을 참조하세요.

  이 라이브러리의 함수는 `stdcall` 호출 규칙을 사용하고, 윈도우 전용 [`HRESULT`](#ctypes.HRESULT "ctypes.HRESULT") 코드를 반환한다고 가정합니다. `HRESULT` 값에는 함수 호출이 실패했는지 성공했는지를 나타내는 정보와 함께 추가 에러 코드가 들어 있습니다. 반환 값이 실패를 알리면, 자동으로 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  [가용성](intro.md#availability): Windows

  버전 3.3에서 변경: 예전에는 [`WindowsError`](../builtins/exceptions.md#WindowsError "WindowsError")가 발생했는데, 이제는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 별칭입니다.

**class ctypes.WinDLL**
  공통 정보는 슈퍼 클래스인 [`CDLL`](#ctypes.CDLL "ctypes.CDLL")을 참조하세요.

  이 라이브러리의 함수는 `stdcall` 호출 규칙을 사용하고, 기본적으로 int를 반환한다고 가정합니다.

  [가용성](intro.md#availability): Windows

**class ctypes.PyDLL**
  공통 정보는 슈퍼 클래스인 [`CDLL`](#ctypes.CDLL "ctypes.CDLL")을 참조하세요.

  이 라이브러리의 함수가 호출될 때, 파이썬 GIL은 함수 호출 중에 해제되지 *않으며*, 함수 실행 후에 파이썬 에러 플래그가 검사됩니다. 에러 플래그가 설정되어 있으면, 파이썬 예외가 발생합니다.

  따라서, 이는 파이썬 C API 함수를 직접 호출하는 데에만 유용합니다.

**ctypes.RTLD_GLOBAL**
  *mode* 매개 변수에 사용하는 플래그. 이 플래그를 사용할 수 없는 플랫폼에서는, 정수 0으로 정의됩니다.

**ctypes.RTLD_LOCAL**
  *mode* 매개 변수에 사용하는 플래그. 이 플래그를 사용할 수 없는 플랫폼에서는, *RTLD_GLOBAL*과 같습니다.

**ctypes.DEFAULT_MODE**
  공유 라이브러리를 로드하는 데 사용되는 기본 모드. OSX 10.3에서는 *RTLD_GLOBAL*이고, 그렇지 않으면 *RTLD_LOCAL*과 같습니다.

공유 라이브러리는 [`LibraryLoader`](#ctypes.LibraryLoader "ctypes.LibraryLoader") 클래스의 인스턴스인 미리 만들어진 객체 중 하나를 사용하여 로드할 수도 있습니다. [`LoadLibrary()`](#ctypes.LibraryLoader.LoadLibrary "ctypes.LibraryLoader.LoadLibrary") 메서드를 호출하거나, 로더 인스턴스의 어트리뷰트로 라이브러리를 가져오면 됩니다.

**class ctypes.LibraryLoader(*dlltype*)**
  공유 라이브러리를 로드하는 클래스. *dlltype*은 [`CDLL`](#ctypes.CDLL "ctypes.CDLL"), [`PyDLL`](#ctypes.PyDLL "ctypes.PyDLL"), [`WinDLL`](#ctypes.WinDLL "ctypes.WinDLL") 또는 [`OleDLL`](#ctypes.OleDLL "ctypes.OleDLL") 형 중 하나여야 합니다.

  `__getattr__()`에는 특별한 동작이 있습니다. 라이브러리 로더 인스턴스의 어트리뷰트로 액세스하여 공유 라이브러리를 로드할 수 있도록 합니다. 결과는 캐시되므로, 반복되는 어트리뷰트 액세스는 매번 같은 라이브러리를 반환합니다.

  **LoadLibrary(*name*)**
    공유 라이브러리를 프로세스에 로드하고 반환합니다. 이 메서드는 항상 라이브러리의 새 인스턴스를 반환합니다.

다음과 같은 사전 작성된 로더를 사용할 수 있습니다:

> **ctypes.cdll**
>   [`CDLL`](#ctypes.CDLL "ctypes.CDLL") 인스턴스를 만듭니다.
>
> **ctypes.windll**
>   [`WinDLL`](#ctypes.WinDLL "ctypes.WinDLL") 인스턴스를 만듭니다.
>
>   [가용성](intro.md#availability): Windows
>
> **ctypes.oledll**
>   [`OleDLL`](#ctypes.OleDLL "ctypes.OleDLL") 인스턴스를 만듭니다.
>
>   [가용성](intro.md#availability): Windows
>
> **ctypes.pydll**
>   [`PyDLL`](#ctypes.PyDLL "ctypes.PyDLL") 인스턴스를 만듭니다.
>
> **ctypes.pythonapi**
>   파이썬 C API 함수를 어트리뷰트로 노출하는 [`PyDLL`](#ctypes.PyDLL "ctypes.PyDLL")의 인스턴스입니다. 이 함수들은 모두 C int를 반환한다고 가정하는데, 물론 이것이 항상 사실은 아니므로, 이 함수들을 사용하려면 올바른 `restype` 어트리뷰트를 대입해야 합니다.
>
>   참고
>
>   파이썬 인터프리터가 정적으로 링크되어 있으면, 이는 `None`일 수 있습니다.

이러한 객체를 통해 라이브러리를 로드하면 라이브러리를 로드하는 데 사용된 이름인 `name` 문자열 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `ctypes.dlopen`을 발생시킵니다.

로드된 라이브러리에서 함수에 액세스하면 인자 `library`(라이브러리 객체)와 `name`(문자열이나 정수로 심볼의 이름)으로 감사 이벤트 `ctypes.dlsym`을 발생시킵니다.

객체 대신 라이브러리 핸들만 사용 가능한 경우, 함수에 액세스하면 인자 `handle`(원시 라이브러리 핸들)과 `name`으로 감사 이벤트 `ctypes.dlsym/handle`을 발생시킵니다.

### 공유 라이브러리 찾기

컴파일되는 언어로 프로그래밍할 때, 공유 라이브러리는 프로그램을 컴파일/링크할 때와 프로그램을 실행할 때 액세스됩니다. 프로그래머가 짧은 이름을 지정하면, C 컴파일러, 링커 및 런타임 동적 라이브러리 로더가 시스템별 방식으로 상호 작용하여 로드할 라이브러리의 파일명을 찾습니다.

짧은 이름에서 파일명으로의 매핑은 플랫폼마다 일관되게 노출되지 않지만, `ctypes.util` 모듈은 이를 맞추려고 시도하는 함수 `find_library()`를 제공합니다. 그러나 이전 버전과의 호환성 문제로 인해 새로운 플랫폼과 구성에 맞게 동작을 조정하기 어려우므로, 이 함수는 [부드럽게 폐지](../glossary.md#term-soft-deprecated)되었습니다.

`ctypes`로 공유 라이브러리를 래핑한다면, 런타임에 `find_library()`를 사용하여 라이브러리를 찾는 대신, 개발 시점에 공유 라이브러리 이름을 결정하여 래퍼 모듈에 하드 코딩하는 것을 고려하세요. 또한 사용자가 사용할 라이브러리를 선택할 수 있도록 구성 옵션이나 환경 변수를 추가하고, `find_library()`는 기본값이나 대체 수단으로 사용하는 것을 고려하세요.

**ctypes.util.find_library(*name*)**
  라이브러리를 찾아서 경로명을 반환하려고 시도합니다.

  *name*은 `lib`와 같은 접두사나, `.so`, `.dylib`와 같은 접미사, 또는 버전 번호가 없는 “짧은” 라이브러리 이름입니다. (이는 posix 링커 옵션 `-l`에 사용되는 형식입니다.) 결과는 [`CDLL`](#ctypes.CDLL "ctypes.CDLL")에 전달하기에 적합한 형식입니다.

  라이브러리를 찾을 수 없으면, `None`을 반환합니다.

  정확한 기능은 시스템에 따라 다르며, 파이썬에 (또는 파이썬이) 사용하는 컴파일러, 링커 및 로더의 동작과 일치한다고 *보장되지 않습니다*. 이 함수는 기본값이나 대체 수단으로만 사용하는 것이 좋습니다.

  [Soft deprecated](../glossary.md#term-soft-deprecated) since version 3.15: 이 함수는 제대로 작동하는 경우에 사용하도록 유지되지만, 추가 플랫폼과 구성에 맞게 갱신될 것으로 기대되지는 않습니다.

리눅스에서, `find_library()`는 외부 프로그램(`/sbin/ldconfig`, `gcc`, `objdump` 및 `ld`)을 실행하여 라이브러리 파일을 찾으려고 시도합니다. 이 프로그램들의 출력이 파이썬이 사용하는 동적 링커와 일치하지 않으면, 이 함수의 결과가 잘못되었을 수 있습니다.

버전 3.6에서 변경: 리눅스에서, 다른 수단으로 라이브러리를 찾을 수 없으면, 라이브러리 검색 시 환경 변수 `LD_LIBRARY_PATH`의 값이 사용됩니다.

여기 예제가 있습니다:

```python
>>> from ctypes.util import find_library
>>> find_library("m")
'libm.so.6'
>>> find_library("c")
'libc.so.6'
>>> find_library("bz2")
'libbz2.so.1.0'
>>>
```

macOS와 안드로이드에서, `find_library()`는 시스템의 표준 명명 체계와 경로를 사용하여 라이브러리를 찾고, 성공하면 전체 경로명을 반환합니다:

```python
>>> from ctypes.util import find_library
>>> find_library("c")
'/usr/lib/libc.dylib'
>>> find_library("m")
'/usr/lib/libm.dylib'
>>> find_library("bz2")
'/usr/lib/libbz2.dylib'
>>> find_library("AGL")
'/System/Library/Frameworks/AGL.framework/AGL'
>>>
```

윈도우에서, `find_library()`는 시스템 검색 경로를 따라 검색하고 전체 경로명을 반환하지만, 사전 정의된 명명 체계가 없으므로 `find_library("c")`와 같은 호출은 실패하고 `None`을 반환합니다.

**ctypes.util.find_msvcrt()**
  파이썬과 확장 모듈이 사용하는 VC 런타임 라이브러리의 파일명을 반환합니다.

  라이브러리의 이름을 확인할 수 없으면 `None`이 반환됩니다. 특히, 직접 로드할 수 없는 최근 버전의 VC 런타임 라이브러리에서 이런 일이 발생합니다.

  예를 들어, `free(void *)`에 대한 호출로 확장 모듈에 의해 할당된 메모리를 해제해야 하면, 메모리를 할당한 것과 같은 라이브러리에 있는 함수를 사용하는 것이 중요합니다.

  [가용성](intro.md#availability): Windows

### 로드된 공유 라이브러리 나열하기

공유 라이브러리에서 로드된 코드에 의존하는 코드를 작성할 때, 어떤 공유 라이브러리가 이미 현재 프로세스에 로드되었는지 아는 것이 유용할 수 있습니다.

`ctypes.util` 모듈은 [`dllist()`](#ctypes.util.dllist "ctypes.util.dllist") 함수를 제공합니다. 이 함수는 다양한 플랫폼이 제공하는 서로 다른 API를 호출하여, 어떤 공유 라이브러리가 이미 현재 프로세스에 로드되었는지 확인하는 것을 돕습니다.

이 함수의 정확한 출력은 시스템에 따라 다릅니다. 대부분의 플랫폼에서 이 리스트의 첫 번째 항목은 현재 프로세스 자체를 나타내며, 빈 문자열일 수 있습니다. 예를 들어, glibc 기반 리눅스에서 반환 값은 다음과 같을 수 있습니다:

```python
>>> from ctypes.util import dllist
>>> dllist()
['', 'linux-vdso.so.1', '/lib/x86_64-linux-gnu/libm.so.6', '/lib/x86_64-linux-gnu/libc.so.6', ... ]
```

### 외부 함수

이전 섹션에서 설명한 것처럼, 외부 함수는 로드된 공유 라이브러리의 어트리뷰트로 액세스할 수 있습니다. 이 방법으로 만들어진 함수 객체는 기본적으로 임의의 수의 인자를 받아들이고, 임의의 ctypes 데이터 인스턴스를 인자로 받아들이며, 라이브러리 로더가 지정한 기본 결과형을 반환합니다.

이들은 비공개 [`_CFuncPtr`](#ctypes._CFuncPtr "ctypes._CFuncPtr") 클래스를 상속하는 비공개 지역 클래스 `_FuncPtr`(`ctypes`에 노출되지 않습니다)의 인스턴스입니다:

```pycon
>>> import ctypes
>>> lib = ctypes.CDLL(None)
>>> issubclass(lib._FuncPtr, ctypes._CFuncPtr)
True
>>> lib._FuncPtr is ctypes._CFuncPtr
False
```

**class ctypes._CFuncPtr**
  C 호출 가능한 외부 함수의 베이스 클래스.

  외부 함수의 인스턴스는 C 호환 데이터형이기도 합니다; C 함수 포인터를 나타냅니다.

  이 동작은 외부 함수 객체의 특수 어트리뷰트에 대입하여 사용자 정의할 수 있습니다.

  **restype**
    외부 함수의 결과형을 지정하려면 ctypes 형을 대입합니다. 아무것도 반환하지 않는 함수를 나타내는 void에는 `None`을 사용하세요.

    ctypes 형이 아닌 콜러블 파이썬 객체를 대입할 수 있습니다. 이 경우 함수는 C int를 반환한다고 가정하고, 콜러블이 이 정수로 호출되어 추가 처리나 에러 검사를 할 수 있습니다. 이를 사용하는 것은 폐지되었습니다. 더 유연한 후처리나 에러 검사를 하려면 ctypes 데이터형을 `restype`으로 사용하고 [`errcheck`](#ctypes._CFuncPtr.errcheck "ctypes._CFuncPtr.errcheck") 어트리뷰트에 콜러블을 대입하세요.

  **argtypes**
    함수가 받아들이는 인자 형을 지정하려면 ctypes 형의 튜플을 대입합니다. 이 튜플의 길이보다 적은 인자로 함수를 호출하면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다. `stdcall` 호출 규칙을 사용하는 함수는 더 많은 인자로 호출할 때도 `TypeError`를 발생시킵니다. `cdecl` 호출 규칙을 사용하는 함수는 지정되지 않은 추가 인자도 받아들입니다.

    외부 함수가 호출될 때, 각 실제 인자는 [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes") 튜플에 있는 항목의 [`from_param()`](#ctypes._CData.from_param "ctypes._CData.from_param") 클래스 메서드로 전달됩니다. 이 메서드는 실제 인자를 외부 함수가 받아들이는 객체로 맞출 수 있도록 합니다. 예를 들어, `argtypes` 튜플의 [`c_char_p`](#ctypes.c_char_p "ctypes.c_char_p") 항목은 인자로 전달된 바이트열 객체를 그 내용을 가리키는 C 포인터로 맞춥니다. [`str`](../builtins/stdtypes.md#str "str") 객체는 받아들이지 않습니다.

    새로운 기능: 이제 ctypes 형이 아닌 항목을 argtypes에 넣을 수 있지만, 각 항목에는 인자로 사용할 수 있는 값(정수, 문자열, ctypes 인스턴스)을 반환하는 [`from_param()`](#ctypes._CData.from_param "ctypes._CData.from_param") 메서드가 있어야 합니다. 이를 통해 사용자 정의 객체를 함수 매개변수로 맞출 수 있는 어댑터를 정의할 수 있습니다.

  **errcheck**
    이 어트리뷰트에 파이썬 함수나 다른 콜러블을 대입합니다. 콜러블은 3개 이상의 인자로 호출됩니다:

    **callable(*result*, *func*, *arguments*)**
      *result*는 `restype` 어트리뷰트로 지정된, 외부 함수가 반환하는 것입니다.

      *func*는 외부 함수 객체 자체이며, 같은 콜러블 객체를 재사용하여 여러 함수의 결과를 확인하거나 사후 처리할 수 있도록 합니다.

      *arguments*는 함수 호출에 전달된 매개변수를 포함하는 튜플로, `ctypes`가 호출을 위해 만든 출력 매개변수도 포함됩니다. 이를 통해 사용된 인자에 따라 동작을 특수화할 수 있습니다.

    콜러블이 받은 *arguments* 튜플을 변경하지 않고 반환하면, `ctypes`는 출력 매개변수 반환을 포함하는 일반적인 결과 처리를 계속합니다 ([함수 프로토타입](#ctypes-function-prototypes)를 참조하세요). 콜러블이 다른 객체를 반환하면 그 객체가 외부 함수 호출에서 대신 반환됩니다. 콜러블은 결과값을 검사하고 외부 함수 호출이 실패했으면 예외를 발생시킬 수도 있습니다.

    예를 들어, 다음 콜러블은 외부 함수가 음의 반환 값으로 실패를 알리면 예외를 발생시키고, 그렇지 않으면 결과를 `ctypes`에 맡깁니다:

    ```python
    def errcheck(result, func, arguments):
        if result < 0:
            raise RuntimeError(f"call failed with error {result}")
        return arguments
    ```

    다음은 대신 결과를 바꾸어, 불리언으로 사용된 C `int`를 [`bool`](../builtins/functions.md#bool "bool")로 변환합니다:

    ```python
    def errcheck(result, func, arguments):
        return result != 0
    ```

윈도우에서, 외부 함수 호출이 시스템 예외를 발생시키면 (예를 들어, 액세스 위반으로 인해) 이를 포착하여 적절한 파이썬 예외로 바꿉니다. 또한, 인자 `code`로 감사 이벤트 `ctypes.set_exception`이 발생하여, 감사 훅이 예외를 자체 예외로 바꿀 수 있도록 합니다.

외부 함수 호출을 일으키는 몇 가지 방법과 이 모듈의 일부 함수는 인자 `function pointer`와 `arguments`로 감사 이벤트 `ctypes.call_function`을 발생시킬 수 있습니다.

### 함수 프로토타입

함수 프로토타입의 인스턴스를 만들어서 외부 함수를 만들 수도 있습니다. 함수 프로토타입은 C의 함수 프로토타입과 비슷합니다; 구현을 정의하지 않고 함수(반환형, 인자형, 호출 규칙)를 설명합니다. 팩토리 함수는 원하는 결과형과 함수의 인자형들로 호출되어야 하며, 데코레이터 팩토리로 사용되어 `@wrapper` 문법을 통해 함수에 적용될 수 있습니다. 예제는 [콜백 함수](#ctypes-callback-functions)를 참조하십시오.

**ctypes.CFUNCTYPE(*restype*, argtypes*, *use_errno=False*, *use_last_error=False*)**
  반환된 함수 프로토타입은 표준 C 호출 규칙을 사용하는 함수를 만듭니다. 이 함수는 호출 중에 GIL을 해제합니다. *use_errno*를 참으로 설정하면, 시스템 [`errno`](errno.md#module-errno "errno: Standard errno system symbols.") 변수의 ctypes 내부 복사본이 호출 전후에 실제 `errno` 값과 교환됩니다; *use_last_error*는 윈도우 에러 코드에 대해 같은 일을 합니다.

**ctypes.WINFUNCTYPE(*restype*, argtypes*, *use_errno=False*, *use_last_error=False*)**
  반환된 함수 프로토타입은 `stdcall` 호출 규칙을 사용하는 함수를 만듭니다. 이 함수는 호출 중에 GIL을 해제합니다. *use_errno*와 *use_last_error*는 위와 같은 의미입니다.

  [가용성](intro.md#availability): Windows

**ctypes.PYFUNCTYPE(*restype*, argtypes*)**
  반환된 함수 프로토타입은 파이썬 호출 규칙을 사용하는 함수를 만듭니다. [`CFUNCTYPE()`](#ctypes.CFUNCTYPE "ctypes.CFUNCTYPE")이나 [`WINFUNCTYPE()`](#ctypes.WINFUNCTYPE "ctypes.WINFUNCTYPE")과 달리, ctypes는 외부 함수를 호출하기 전에 GIL을 해제하지 *않으므로*, 함수가 파이썬 C API를 안전하게 사용할 수 있습니다. 이것이 호출 *중에* GIL이 해제되는 것을 막지는 않는다는 점에 유의하세요.

이러한 팩토리 함수로 만들어진 함수 프로토타입은 호출의 매개 변수 형과 수에 따라 다른 방법으로 인스턴스를 만들 수 있습니다:

**prototype(*address*)**
  지정된 정수 주소에 있는 외부 함수를 반환합니다.

**prototype(*callable*)**
  파이썬 *callable*로 C 호출 가능 함수(콜백 함수)를 만듭니다.

**prototype(*func_spec*[, *paramflags*])**
  공유 라이브러리가 내보낸 외부 함수를 반환합니다. *func_spec*은 2-튜플 `(name_or_ordinal, library)` 여야 합니다. 첫 번째 항목은 내보낸 함수의 문자열 이름이거나, 작은 정수로 표현된 내보낸 함수의 서수(ordinal)입니다. 두 번째 항목은 공유 라이브러리 인스턴스입니다.

**prototype(*vtbl_index*, *name*[, *paramflags*[, *iid*]])**
  COM 메서드를 호출할 외부 함수를 반환합니다. *vtbl_index*는 가상 함수 테이블에 대한 인덱스이며, 작은 음이 아닌 정수입니다. *name*은 COM 메서드의 이름입니다. *iid*는 확장 에러 보고에 사용되는 인터페이스 식별자를 가리키는 선택적 포인터입니다.

  *iid*를 지정하지 않으면, COM 메서드 호출이 실패할 때 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. *iid*를 지정하면, 대신 [`COMError`](#ctypes.COMError "ctypes.COMError")가 발생합니다.

  COM 메서드는 특별한 호출 규칙을 사용합니다. `argtypes` 튜플에 지정된 매개변수 외에, COM 인터페이스에 대한 포인터를 첫 번째 인자로 요구합니다.

  [가용성](intro.md#availability): Windows

선택적 *paramflags* 매개 변수는 위에 설명된 기능보다 훨씬 많은 기능을 갖는 외부 함수 래퍼를 만듭니다.

*paramflags*는 [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes")와 같은 길이의 튜플이어야 합니다.

이 튜플의 각 항목에는 매개 변수에 대한 추가 정보가 들어 있으며, 한 개, 두 개 또는 세 개의 항목이 들어있는 튜플이어야 합니다.

첫 번째 항목은 매개 변수의 방향 플래그 조합을 포함하는 정수입니다:

> **1**
>   함수에 대한 입력 매개 변수를 지정합니다.
>
> **2**
>   출력 매개 변수. 외부 함수가 값을 채웁니다.
>
> **4**
>   기본값이 정수 0인 입력 매개 변수.

선택적인 두 번째 항목은 문자열 매개 변수 이름입니다. 이것이 지정되면, 이름있는 매개 변수로 외부 함수를 호출할 수 있습니다.

선택적 세 번째 항목은 이 매개 변수의 기본값입니다.

다음 예제는 윈도우 `MessageBoxW` 함수를 기본 매개변수와 이름 있는 인자를 지원하도록 래핑하는 방법을 보여줍니다. 윈도우 헤더 파일의 C 선언은 다음과 같습니다:

```python
WINUSERAPI int WINAPI
MessageBoxW(
    HWND hWnd,
    LPCWSTR lpText,
    LPCWSTR lpCaption,
    UINT uType);
```

다음은 `ctypes`로 래핑한 것입니다:

```python
>>> from ctypes import c_int, WINFUNCTYPE, windll
>>> from ctypes.wintypes import HWND, LPCWSTR, UINT
>>> prototype = WINFUNCTYPE(c_int, HWND, LPCWSTR, LPCWSTR, UINT)
>>> paramflags = (1, "hwnd", 0), (1, "text", "Hi"), (1, "caption", "Hello from ctypes"), (1, "flags", 0)
>>> MessageBox = prototype(("MessageBoxW", windll.user32), paramflags)
```

이제 `MessageBox` 외부 함수를 다음과 같이 호출할 수 있습니다.:

```python
>>> MessageBox()
>>> MessageBox(text="Spam, spam, spam")
>>> MessageBox(flags=2, text="foo bar")
```

두 번째 예제는 출력 매개 변수를 보여줍니다. win32 `GetWindowRect` 함수는 지정된 창의 크기를 조회하는데, 호출자가 제공해야 하는 `RECT` 구조체로 복사합니다. 다음은 C 선언입니다:

```python
WINUSERAPI BOOL WINAPI
GetWindowRect(
     HWND hWnd,
     LPRECT lpRect);
```

다음은 `ctypes`로 래핑한 것입니다:

```python
>>> from ctypes import POINTER, WINFUNCTYPE, windll, WinError
>>> from ctypes.wintypes import BOOL, HWND, RECT
>>> prototype = WINFUNCTYPE(BOOL, HWND, POINTER(RECT))
>>> paramflags = (1, "hwnd"), (2, "lprect")
>>> GetWindowRect = prototype(("GetWindowRect", windll.user32), paramflags)
>>>
```

출력 매개 변수가 있는 함수는, 하나뿐이면 자동으로 출력 매개 변숫값을 반환하고, 여러 개면 출력 매개 변숫값을 포함하는 튜플을 반환하므로, GetWindowRect 함수는 이제 호출되면 RECT 인스턴스를 반환합니다.

출력 매개변수는 [`errcheck`](#ctypes._CFuncPtr.errcheck "ctypes._CFuncPtr.errcheck") 프로토콜과 결합하여 추가 출력 처리와 에러 검사를 할 수 있습니다. win32 `GetWindowRect` api 함수는 성공이나 실패를 알리기 위해 `BOOL`을 반환하므로, 이 함수가 에러 검사를 수행하고 api 호출이 실패했을 때 예외를 발생시킬 수 있습니다:

```python
>>> def errcheck(result, func, args):
...     if not result:
...         raise WinError()
...     return args
...
>>> GetWindowRect.errcheck = errcheck
>>>
```

[`errcheck`](#ctypes._CFuncPtr.errcheck "ctypes._CFuncPtr.errcheck") 함수가 받은 인자 튜플을 변경하지 않고 반환하면, `ctypes`는 출력 매개변수에 수행하는 일반적인 처리를 계속합니다. `RECT` 인스턴스 대신 창 좌표의 튜플을 반환하고 싶으면, 함수에서 필드를 가져와서 대신 반환할 수 있습니다. 그러면 일반적인 처리는 더는 일어나지 않습니다:

```python
>>> def errcheck(result, func, args):
...     if not result:
...         raise WinError()
...     rc = args[1]
...     return rc.left, rc.top, rc.bottom, rc.right
...
>>> GetWindowRect.errcheck = errcheck
>>>
```

### 유틸리티 함수

**ctypes.addressof(*obj*)**
  메모리 버퍼의 주소를 정수로 반환합니다. *obj*는 ctypes 형의 인스턴스여야 합니다.

  인자 `obj`로 [감사 이벤트](sys.md#auditing) `ctypes.addressof`를 발생시킵니다.

**ctypes.alignment(*obj_or_type*)**
  ctypes 형의 정렬 요구 사항을 반환합니다. *obj_or_type*는 ctypes 형이나 인스턴스여야 합니다.

**ctypes.byref(*obj*[, *offset*])**
  *obj*에 대한 경량 포인터를 반환합니다. *obj*는 ctypes 형의 인스턴스여야 합니다. *offset*의 기본값은 0이며, 내부 포인터 값에 더해질 정수여야 합니다.

  `byref(obj, offset)`는 이 C 코드에 해당합니다:

  ```python
  (((char *)&obj) + offset)
  ```

  반환된 객체는 외부 함수 호출 매개 변수로만 사용할 수 있습니다. `pointer(obj)`와 비슷하게 동작하지만, 훨씬 빨리 만들어집니다.

**ctypes.CopyComPointer(*src*, *dst*)**
  *src*에서 *dst*로 COM 포인터를 복사하고 윈도우 전용 `HRESULT` 값을 반환합니다.

  *src*가 `NULL`이 아니면, `AddRef` 메서드가 호출되어 참조 횟수가 증가합니다.

  반면에, *dst*의 참조 횟수는 새 값을 대입하기 전에 감소하지 않습니다. *dst*가 `NULL`이 아닌 한, 필요할 때 `Release` 메서드를 호출하여 참조 횟수를 감소시키는 것은 호출자의 책임입니다.

  [가용성](intro.md#availability): Windows

  버전 3.14에 추가.

**ctypes.cast(*obj*, *type*)**
  이 함수는 C의 형 변환 연산자와 유사합니다. *obj*와 같은 메모리 블록을 가리키는 *type* 형의 새 인스턴스를 반환합니다. *type*은 포인터형이어야 하며, *obj*는 포인터로 해석될 수 있는 객체여야 합니다.

**ctypes.create_string_buffer(*init*, *size=None*)**

**ctypes.create_string_buffer(*size*)**
  이 함수는 가변 문자 버퍼를 만듭니다. 반환된 객체는 [`c_char`](#ctypes.c_char "ctypes.c_char")의 ctypes 배열입니다.

  *size*가 주어지면 (그리고 `None`이 아니면) [`int`](../builtins/functions.md#int "int")여야 합니다. 반환되는 배열의 크기를 지정합니다.

  *init* 인자가 주어지면, [`bytes`](../builtins/stdtypes.md#bytes "bytes")여야 합니다. 배열 항목을 초기화하는 데 사용됩니다. 이 방식으로 초기화되지 않은 바이트는 0(NUL)으로 설정됩니다.

  *size*가 주어지지 않으면 (또는 `None`이면), 버퍼는 *init*보다 한 요소 더 크게 만들어져, 사실상 NUL 종료 문자가 추가됩니다.

  두 인자가 모두 주어지면, *size*는 `len(init)`보다 작아서는 안 됩니다.

  경고

  *size*가 `len(init)`과 같으면, NUL 종료 문자가 추가되지 않습니다. 그러한 버퍼를 C 문자열로 취급하지 마세요.

  예를 들면:

  ```python
  >>> bytes(create_string_buffer(2))
  b'\x00\x00'
  >>> bytes(create_string_buffer(b'ab'))
  b'ab\x00'
  >>> bytes(create_string_buffer(b'ab', 2))
  b'ab'
  >>> bytes(create_string_buffer(b'ab', 4))
  b'ab\x00\x00'
  >>> bytes(create_string_buffer(b'abcdef', 2))
  Traceback (most recent call last):
     ...
  ValueError: byte string too long
  ```

  `init`, `size` 인자로 [감사 이벤트](sys.md#auditing) `ctypes.create_string_buffer`를 발생시킵니다.

**ctypes.create_unicode_buffer(*init*, *size=None*)**

**ctypes.create_unicode_buffer(*size*)**
  이 함수는 가변 유니코드 문자 버퍼를 만듭니다. 반환된 객체는 [`c_wchar`](#ctypes.c_wchar "ctypes.c_wchar")의 ctypes 배열입니다.

  이 함수는 [`create_string_buffer()`](#ctypes.create_string_buffer "ctypes.create_string_buffer")와 같은 인자를 받지만, *init*은 문자열이어야 하고 *size*는 [`c_wchar`](#ctypes.c_wchar "ctypes.c_wchar")의 개수를 셉니다.

  `init`, `size` 인자로 [감사 이벤트](sys.md#auditing) `ctypes.create_unicode_buffer`를 발생시킵니다.

**ctypes.DllCanUnloadNow()**
  이 함수는 ctypes로 인-프로세스(in-process) COM 서버를 구현할 수 있도록 하는 훅입니다. _ctypes 확장 dll이 내보내는 DllCanUnloadNow 함수에서 호출됩니다.

  [가용성](intro.md#availability): Windows

**ctypes.DllGetClassObject()**
  이 함수는 ctypes로 인-프로세스(in-process) COM 서버를 구현할 수 있도록 하는 훅입니다. `_ctypes` 확장 dll이 내보내는 DllGetClassObject 함수에서 호출됩니다.

  [가용성](intro.md#availability): Windows

**ctypes.util.dllist()**
  현재 프로세스에 로드된 공유 라이브러리의 경로 리스트를 제공하려고 시도합니다. 이 경로들은 어떤 식으로도 정규화되거나 처리되지 않습니다. 하부 플랫폼 API가 실패하면 함수가 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킬 수 있습니다. 정확한 기능은 시스템에 따라 다릅니다.

  대부분의 플랫폼에서, 리스트의 첫 번째 요소는 현재 실행 파일을 나타냅니다. 빈 문자열일 수 있습니다.

  [가용성](intro.md#availability): Windows, macOS, iOS, glibc, BSD libc, musl

  버전 3.14에 추가.

**ctypes.FormatError([*code*])**
  에러 코드 *code*의 텍스트 설명을 반환합니다. 에러 코드를 지정하지 않으면, 윈도우 API 함수 [`GetLastError()`](#ctypes.GetLastError "ctypes.GetLastError")를 호출하여 마지막 에러 코드를 사용합니다.

  [가용성](intro.md#availability): Windows

**ctypes.GetLastError()**
  호출하는 스레드에서 윈도우가 설정한 마지막 에러 코드를 반환합니다. 이 함수는 윈도우 `GetLastError()` 함수를 직접 호출하며, 에러 코드의 ctypes 비공개 복사본을 반환하지 않습니다.

  [가용성](intro.md#availability): Windows

**ctypes.get_errno()**
  호출하는 스레드에서 시스템 [`errno`](errno.md#module-errno "errno: Standard errno system symbols.") 변수의 ctypes 내부 복사본의 현재 값을 반환합니다.

  인자 없이 [감사 이벤트](sys.md#auditing) `ctypes.get_errno`를 발생시킵니다.

**ctypes.get_last_error()**
  호출하는 스레드에서 시스템 `LastError` 변수의 ctypes 비공개 복사본의 현재 값을 반환합니다.

  [가용성](intro.md#availability): Windows

  인자 없이 [감사 이벤트](sys.md#auditing) `ctypes.get_last_error`를 발생시킵니다.

**ctypes.memmove(*dst*, *src*, *count*)**
  표준 C memmove 라이브러리 함수와 같습니다: *count* 바이트를 *src*에서 *dst*로 복사합니다. *dst* 와 *src*는 정수이거나 포인터로 변환할 수 있는 ctypes 인스턴스여야 합니다.

**ctypes.memset(*dst*, *c*, *count*)**
  표준 C memset 라이브러리 함수와 같습니다: 주소 *dst*의 메모리 블록을 값 *c*의 *count* 바이트로 채웁니다. *dst*는 주소를 지정하는 정수거나 ctypes 인스턴스여야 합니다.

**ctypes.POINTER(*type*, */*)**
  ctypes 포인터형을 만들거나 반환합니다. 포인터형은 내부적으로 캐시되고 재사용되므로, 이 함수를 반복적으로 호출해도 비용이 적게 듭니다. *type*은 ctypes 형이어야 합니다.

  결과 포인터형은 *type*의 `__pointer_type__` 어트리뷰트에 캐시됩니다. 사용자 정의 포인터형을 설정하기 위해 `POINTER`를 처음 호출하기 전에 이 어트리뷰트를 설정하는 것이 가능합니다. 그러나 이렇게 하는 것은 권장하지 않습니다. 향후 파이썬 버전에서 변경될 수 있는 구현 세부 사항에 의존하지 않고 적합한 포인터형을 수동으로 만드는 것은 어렵습니다.

**ctypes.pointer(*obj*, */*)**
  *obj*를 가리키는 새로운 포인터 인스턴스를 만듭니다. 반환되는 객체는 `POINTER(type(obj))` 형입니다.

  참고 사항: 객체에 대한 포인터를 단지 외부 함수 호출로 전달하려면 훨씬 빠른 `byref(obj)`를 사용해야 합니다.

**ctypes.resize(*obj*, *size*)**
  이 함수는 *obj*의 내부 메모리 버퍼의 크기를 조정합니다. *obj*는 ctypes 형의 인스턴스여야 합니다. `sizeof(type(obj))`로 주어지는 객체 형의 원래 크기보다 버퍼를 작게 만들 수는 없지만, 버퍼를 확대할 수 있습니다.

**ctypes.set_errno(*value*)**
  호출 중인 스레드의 시스템 [`errno`](errno.md#module-errno "errno: Standard errno system symbols.") 변수의 ctypes 내부 복사본의 현재 값을 *value*로 설정하고 이전 값을 반환합니다.

  인자 `errno`로 [감사 이벤트](sys.md#auditing) `ctypes.set_errno`를 발생시킵니다.

**ctypes.set_last_error(*value*)**
  호출하는 스레드에서 시스템 `LastError` 변수의 ctypes 비공개 복사본의 현재 값을 *value*로 설정하고 이전 값을 반환합니다.

  [가용성](intro.md#availability): Windows

  인자 `error`로 [감사 이벤트](sys.md#auditing) `ctypes.set_last_error`를 발생시킵니다.

**ctypes.sizeof(*obj_or_type*)**
  ctypes 형이나 인스턴스 메모리 버퍼의 크기를 바이트 단위로 반환합니다. C `sizeof` 연산자와 같은 일을 합니다.

**ctypes.string_at(*ptr*, *size=-1*)**
  *void *ptr*에 있는 바이트 문자열을 반환합니다. *size*를 지정하면 크기로 사용되고, 그렇지 않으면 문자열이 0으로 종료된다고 가정합니다.

  인자 `ptr`, `size`로 [감사 이벤트](sys.md#auditing) `ctypes.string_at`을 발생시킵니다.

**ctypes.WinError(*code=None*, *descr=None*)**
  [`OSError`](../builtins/exceptions.md#OSError "OSError")의 인스턴스를 만듭니다. *code*를 지정하지 않으면, [`GetLastError()`](#ctypes.GetLastError "ctypes.GetLastError")를 호출하여 에러 코드를 결정합니다. *descr*을 지정하지 않으면, [`FormatError()`](#ctypes.FormatError "ctypes.FormatError")를 호출하여 에러의 텍스트 설명을 얻습니다.

  [가용성](intro.md#availability): Windows

  버전 3.3에서 변경: 예전에는 [`WindowsError`](../builtins/exceptions.md#WindowsError "WindowsError")의 인스턴스가 만들어졌는데, 이제는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 별칭입니다.

**ctypes.wstring_at(*ptr*, *size=-1*)**
  *void *ptr*에 있는 와이드 문자 문자열을 반환합니다. *size*를 지정하면 문자열의 문자 수로 사용되고, 그렇지 않으면 문자열이 0으로 종료된다고 가정합니다.

  인자 `ptr`, `size`로 [감사 이벤트](sys.md#auditing) `ctypes.wstring_at`을 발생시킵니다.

**ctypes.memoryview_at(*ptr*, *size*, *readonly=False*)**
  *void *ptr*에서 시작하는 메모리를 참조하는 길이 *size*의 [`memoryview`](../builtins/stdtypes.md#memoryview "memoryview") 객체를 반환합니다.

  *readonly*가 참이면, 반환된 `memoryview` 객체를 사용하여 하부 메모리를 수정할 수 없습니다. (다른 방법으로 변경한 내용은 반환된 객체에 여전히 반영됩니다.)

  이 함수는 [`string_at()`](#ctypes.string_at "ctypes.string_at")과 비슷하지만, 지정된 메모리의 복사본을 만들지 않는다는 핵심적인 차이가 있습니다. `memoryview((c_byte * size).from_address(ptr))`와 의미상 동등한 (하지만 더 효율적인) 대안입니다. ([`from_address()`](#ctypes._CData.from_address "ctypes._CData.from_address")는 정수만 받지만, *ptr*은 [`ctypes.POINTER`](#ctypes.POINTER "ctypes.POINTER")나 [`byref()`](#ctypes.byref "ctypes.byref") 객체로도 지정할 수 있습니다.)

  인자 `address`, `size`, `readonly`로 [감사 이벤트](sys.md#auditing) `ctypes.memoryview_at`을 발생시킵니다.

  버전 3.14에 추가.

### 데이터형

**class ctypes._CData**
  이 비공개 클래스는 모든 ctypes 데이터형의 공통 베이스 클래스입니다. 무엇보다도, 모든 ctypes 형 인스턴스에는 C 호환 데이터를 보관하는 메모리 블록이 포함됩니다; 메모리 블록의 주소는 [`addressof()`](#ctypes.addressof "ctypes.addressof") 도우미 함수에 의해 반환됩니다. 다른 인스턴스 변수는 [`_objects`](#ctypes._CData._objects "ctypes._CData._objects")로 노출됩니다; 여기에는 메모리 블록에 포인터가 포함되어있을 때, 살려둘 필요가 있는 다른 파이썬 객체가 포함되어 있습니다.

  ctypes 데이터형의 공통 메서드, 이것들은 모두 클래스 메서드입니다 (정확히 말하면, [메타 클래스](../glossary.md#term-metaclass)의 메서드입니다):

  **from_buffer(*source*[, *offset*])**
    이 메서드는 *source* 객체의 버퍼를 공유하는 ctypes 인스턴스를 반환합니다. *source* 객체는 쓰기 가능한 버퍼 인터페이스를 지원해야 합니다. 선택적 *offset* 매개 변수는 source 버퍼의 오프셋을 바이트 단위로 지정합니다; 기본값은 0입니다. source 버퍼가 충분히 크지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

    인자 `pointer`, `size`, `offset`으로 [감사 이벤트](sys.md#auditing) `ctypes.cdata/buffer`를 발생시킵니다.

  **from_buffer_copy(*source*[, *offset*])**
    이 메서드는 읽을 수 있어야 하는 *source* 객체 버퍼에서 버퍼를 복사하여 ctypes 인스턴스를 만듭니다. 선택적 *offset* 매개 변수는 원본 버퍼의 오프셋을 바이트 단위로 지정합니다. 기본값은 0입니다. 소스 버퍼가 충분히 크지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

    인자 `pointer`, `size`, `offset`으로 [감사 이벤트](sys.md#auditing) `ctypes.cdata/buffer`를 발생시킵니다.

  **from_address(*address*)**
    이 메서드는 정수 *address*로 지정된 메모리를 사용하여 ctypes 형 인스턴스를 반환합니다.

    이 메서드와 이 메서드를 간접적으로 호출하는 다른 것들은 인자 `address`로 [감사 이벤트](sys.md#auditing) `ctypes.cdata`를 발생시킵니다.

  **from_param(*obj*)**
    이 메서드는 *obj*를 ctypes 형으로 맞춥니다. 외부 함수의 [`argtypes`](#ctypes._CFuncPtr.argtypes "ctypes._CFuncPtr.argtypes") 튜플에 이 형이 있을 때, 외부 함수 호출에 사용된 실제 객체로 호출됩니다. 함수 호출 매개변수로 사용할 수 있는 객체를 반환해야 합니다.

    모든 ctypes 데이터형은 이 클래스 메서드의 기본 구현을 갖는데, *obj* 가 이 형의 인스턴스면 *obj* 를 반환합니다. 일부 형은 다른 객체도 허용합니다.

  **in_dll(*library*, *name*)**
    이 메서드는 공유 라이브러리가 내보낸 ctypes 형 인스턴스를 반환합니다. *name*은 데이터를 내보내는 심볼의 이름이고, *library*는 로드된 공유 라이브러리입니다.

  ctypes 데이터형의 공통 클래스 변수:

  **__pointer_type__**
    해당하는 ctypes 데이터형에 대해 [`POINTER()`](#ctypes.POINTER "ctypes.POINTER")를 호출하여 만들어진 포인터형. 포인터형이 아직 만들어지지 않았으면, 이 어트리뷰트가 없습니다.

    버전 3.14에 추가.

  ctypes 데이터형의 공통 인스턴스 변수:

  **_b_base_**
    때로 ctypes 데이터 인스턴스는 포함하는 메모리 블록을 소유하지 않고, 베이스 객체의 메모리 블록의 일부를 공유합니다. [`_b_base_`](#ctypes._CData._b_base_ "ctypes._CData._b_base_") 읽기 전용 멤버는 메모리 블록을 소유한 루트 ctypes 객체입니다.

  **_b_needsfree_**
    이 읽기 전용 변수는 ctypes 데이터 인스턴스가 메모리 블록을 스스로 할당했을 때 참이고, 그렇지 않으면 거짓입니다.

  **_objects**
    이 멤버는 `None` 이거나 메모리 블록 내용이 계속 유효하도록 유지되어야 하는 파이썬 객체를 포함하는 딕셔너리입니다. 이 객체는 디버깅을 위해서만 노출됩니다; 이 딕셔너리의 내용을 수정하지 마십시오.

### 기본 데이터형

**class ctypes._SimpleCData**
  이 비공개 클래스는 모든 기본 ctypes 데이터형의 베이스 클래스입니다. 여기에는 기본 ctypes 데이터형의 공통 어트리뷰트가 들어 있으므로 여기에서 언급합니다. [`_SimpleCData`](#ctypes._SimpleCData "ctypes._SimpleCData")는 [`_CData`](#ctypes._CData "ctypes._CData")의 서브 클래스이므로, 메서드와 어트리뷰트를 상속받습니다. 포인터가 아니고 포인터를 포함하지 않는 ctypes 데이터형을 이제 피클 할 수 있습니다.

  인스턴스에는 어트리뷰트가 하나 있습니다:

  **value**
    이 어트리뷰트는 인스턴스의 실제 값을 포함합니다. 정수형과 포인터형에서는 정수고, 문자형에서는 단일 문자 바이트열 객체나 문자열이고, 문자 포인터형에서는 파이썬 바이트열 객체나 문자열입니다.

    ctypes 인스턴스에서 `value` 어트리뷰트를 가져올 때, 보통 매번 새로운 객체가 반환됩니다. `ctypes`는 원래 객체 반환을 구현하지 *않으며*, 항상 새로운 객체가 만들어집니다. 다른 모든 ctypes 객체 인스턴스에서도 마찬가지입니다.

  각 서브 클래스에는 클래스 어트리뷰트가 있습니다:

  **_type_**
    내부 형 코드를 문자열로 담고 있는 클래스 어트리뷰트. 요약은 [기본 데이터형](#ctypes-fundamental-data-types)를 참조하세요.

    요약에서 *로 표시된 형은 다른 [`_SimpleCData`](#ctypes._SimpleCData "ctypes._SimpleCData") 서브 클래스의 별칭일 수 있으며 (또는 항상 별칭이며), 나열된 형 코드를 반드시 사용하지는 않습니다. 예를 들어, 플랫폼의 long, long long 및 time_t C 형이 같으면, [`c_long`](#ctypes.c_long "ctypes.c_long"), [`c_longlong`](#ctypes.c_longlong "ctypes.c_longlong") 및 [`c_time_t`](#ctypes.c_time_t "ctypes.c_time_t")는 모두 [`_type_`](#ctypes._SimpleCData._type_ "ctypes._SimpleCData._type_") 코드가 `'l'`인 단일 클래스 `c_long`을 가리킵니다. `'q'` 코드는 사용되지 않습니다.

    더 보기

    [`array`](array.md#module-array "array: Space efficient arrays of uniformly typed numeric values.") 및 [struct](struct.md#type-codes) 모듈뿐만 아니라 [numpy](https://numpy.org/doc/stable/reference/arrays.interface.html#object.__array_interface__) 같은 제삼자 모듈도 비슷하지만 약간 다른 형 코드를 사용합니다.

기본 데이터형은 외부 함수 호출 결과로 반환될 때나, 예를 들어 구조체 필드 멤버나 배열 항목을 가져올 때, 네이티브 파이썬 형으로 투명하게 변환됩니다. 다시 말해, 외부 함수의 [`restype`](#ctypes._CFuncPtr.restype "ctypes._CFuncPtr.restype")이 [`c_char_p`](#ctypes.c_char_p "ctypes.c_char_p")이면, `c_char_p` 인스턴스가 *아니라* 파이썬 바이트열 객체를 받거나, `NULL` 포인터의 경우 `None`을 받습니다.

기본 데이터형의 서브 클래스는 이 동작을 상속하지 *않습니다*. 그래서, 외부 함수의 `restype`이 [`c_void_p`](#ctypes.c_void_p "ctypes.c_void_p")의 서브 클래스이면, 함수 호출에서 이 서브 클래스의 인스턴스를 받게 됩니다. 물론, `value` 어트리뷰트에 액세스하여 포인터의 값을 얻을 수 있습니다.

다음은 기본 ctypes 데이터형입니다:

**class ctypes.c_byte**
  C signed char 데이터형을 나타내고, 값을 작은 정수로 해석합니다. 생성자는 선택적 정수 초기화자를 받아들입니다. 오버플로 검사는 수행되지 않습니다.

**class ctypes.c_char**
  C char 데이터형을 나타내고, 값을 단일 문자로 해석합니다. 생성자는 선택적 문자열 초기화자를 받아들이고, 문자열의 길이는 정확히 한 문자여야 합니다.

**class ctypes.c_char_p**
  0으로 종료되는 문자열을 가리킬 때의 C char* 데이터형을 나타냅니다. 바이너리 데이터를 가리킬 수도 있는 일반 문자 포인터에는, `POINTER(c_char)`를 사용해야 합니다. 생성자는 정수 주소나 바이트열 객체를 받아들입니다.

**class ctypes.c_double**
  C double 데이터형을 나타냅니다. 생성자는 선택적 부동 소수점 초기화자를 받아들입니다.

**class ctypes.c_longdouble**
  C long double 데이터형을 나타냅니다. 생성자는 선택적 부동 소수점 초기화자를 받아들입니다. `sizeof(long double) == sizeof(double)`인 플랫폼에서는 [`c_double`](#ctypes.c_double "ctypes.c_double")의 별칭입니다.

**class ctypes.c_float**
  C float 데이터형을 나타냅니다. 생성자는 선택적 부동 소수점 초기화자를 받아들입니다.

**class ctypes.c_double_complex**
  사용할 수 있는 경우 C double complex 데이터형을 나타냅니다. 생성자는 선택적 [`complex`](../builtins/functions.md#complex "complex") 초기화자를 받아들입니다.

  버전 3.14에 추가.

**class ctypes.c_float_complex**
  사용할 수 있는 경우 C float complex 데이터형을 나타냅니다. 생성자는 선택적 [`complex`](../builtins/functions.md#complex "complex") 초기화자를 받아들입니다.

  버전 3.14에 추가.

**class ctypes.c_longdouble_complex**
  사용할 수 있는 경우 C long double complex 데이터형을 나타냅니다. 생성자는 선택적 [`complex`](../builtins/functions.md#complex "complex") 초기화자를 받아들입니다.

  버전 3.14에 추가.

**class ctypes.c_int**
  C signed int 데이터형을 나타냅니다. 생성자는 선택적 정수 초기화자를 받아들입니다. 오버플로 검사는 수행되지 않습니다. `sizeof(int) == sizeof(long)`인 플랫폼에서는 [`c_long`](#ctypes.c_long "ctypes.c_long")의 별칭입니다.

**class ctypes.c_int8**
  C 8비트 signed int 데이터형을 나타냅니다. [`c_byte`](#ctypes.c_byte "ctypes.c_byte")의 별칭입니다.

**class ctypes.c_int16**
  C 16비트 signed int 데이터형을 나타냅니다. 보통 [`c_short`](#ctypes.c_short "ctypes.c_short")의 별칭입니다.

**class ctypes.c_int32**
  C 32비트 signed int 데이터형을 나타냅니다. 보통 [`c_int`](#ctypes.c_int "ctypes.c_int")의 별칭입니다.

**class ctypes.c_int64**
  C 64비트 signed int 데이터형을 나타냅니다. 보통 [`c_longlong`](#ctypes.c_longlong "ctypes.c_longlong")의 별칭입니다.

**class ctypes.c_long**
  C signed long 데이터형을 나타냅니다. 생성자는 선택적 정수 초기화자를 받아들입니다. 오버플로 검사는 수행되지 않습니다.

**class ctypes.c_longlong**
  C signed long long 데이터형을 나타냅니다. 생성자는 선택적 정수 초기화자를 받아들입니다. 오버플로 검사는 수행되지 않습니다. `sizeof(long long) == sizeof(long)`인 플랫폼에서는 [`c_long`](#ctypes.c_long "ctypes.c_long")의 별칭입니다.

**class ctypes.c_short**
  C signed short 데이터형을 나타냅니다. 생성자는 선택적 정수 초기화자를 받아들입니다. 오버플로 검사는 수행되지 않습니다.

**class ctypes.c_size_t**
  C `size_t` 데이터형을 나타냅니다. 보통 다른 부호 없는 정수형의 별칭입니다.

**class ctypes.c_ssize_t**
  [`Py_ssize_t`](https://docs.python.org/3.15/c-api/intro.html#c.Py_ssize_t "Py_ssize_t") 데이터형을 나타냅니다. 이는 `size_t`의 부호 있는 버전, 즉 POSIX `ssize_t` 형입니다. 보통 다른 정수형의 별칭입니다.

  버전 3.2에 추가.

**class ctypes.c_time_t**
  C `time_t` 데이터형을 나타냅니다. 보통 다른 정수형의 별칭입니다.

  버전 3.12에 추가.

**class ctypes.c_ubyte**
  C unsigned char 데이터형을 나타내고, 값을 작은 정수로 해석합니다. 생성자는 선택적 정수 초기화자를 받아들입니다. 오버플로 검사는 수행되지 않습니다.

**class ctypes.c_uint**
  C unsigned int 데이터형을 나타냅니다. 생성자는 선택적 정수 초기화자를 받아들입니다. 오버플로 검사는 수행되지 않습니다. `sizeof(int) == sizeof(long)`인 플랫폼에서는 [`c_ulong`](#ctypes.c_ulong "ctypes.c_ulong")의 별칭입니다.

**class ctypes.c_uint8**
  C 8비트 unsigned int 데이터형을 나타냅니다. [`c_ubyte`](#ctypes.c_ubyte "ctypes.c_ubyte")의 별칭입니다.

**class ctypes.c_uint16**
  C 16비트 unsigned int 데이터형을 나타냅니다. 보통 [`c_ushort`](#ctypes.c_ushort "ctypes.c_ushort")의 별칭입니다.

**class ctypes.c_uint32**
  C 32비트 unsigned int 데이터형을 나타냅니다. 보통 [`c_uint`](#ctypes.c_uint "ctypes.c_uint")의 별칭입니다.

**class ctypes.c_uint64**
  C 64비트 unsigned int 데이터형을 나타냅니다. 보통 [`c_ulonglong`](#ctypes.c_ulonglong "ctypes.c_ulonglong")의 별칭입니다.

**class ctypes.c_ulong**
  C unsigned long 데이터형을 나타냅니다. 생성자는 선택적 정수 초기화자를 받아들입니다. 오버플로 검사는 수행되지 않습니다.

**class ctypes.c_ulonglong**
  C unsigned long long 데이터형을 나타냅니다. 생성자는 선택적 정수 초기화자를 받아들입니다. 오버플로 검사는 수행되지 않습니다. `sizeof(long long) == sizeof(long)`인 플랫폼에서는 [`c_ulong`](#ctypes.c_ulong "ctypes.c_ulong")의 별칭입니다.

**class ctypes.c_ushort**
  C unsigned short 데이터형을 나타냅니다. 생성자는 선택적 정수 초기화자를 받아들입니다. 오버플로 검사는 수행되지 않습니다.

**class ctypes.c_void_p**
  C void* 형을 나타냅니다. 값은 정수로 표현됩니다. 생성자는 선택적 정수 초기화자를 받아들입니다.

**class ctypes.c_wchar**
  C `wchar_t` 데이터형을 나타내고, 값을 단일 문자 유니코드 문자열로 해석합니다. 생성자는 선택적 문자열 초기화자를 받아들입니다, 문자열의 길이는 정확히 한 문자여야 합니다.

**class ctypes.c_wchar_p**
  0으로 종료되는 와이드 문자 문자열에 대한 포인터여야 하는 C wchar_t* 데이터형을 나타냅니다. 생성자는 정수 주소나 문자열을 받아들입니다.

**class ctypes.c_bool**
  C bool 데이터형(더 정확하게는, C99의 _Bool)을 나타냅니다. 그 값은 `True`나 `False`가 될 수 있으며, 생성자는 논릿값을 가진 모든 객체를 받아들입니다.

**class ctypes.HRESULT**
  함수나 메서드 호출의 성공 또는 에러 정보를 담고 있는 `HRESULT` 값을 나타냅니다.

  [가용성](intro.md#availability): Windows

**class ctypes.py_object**
  C [PyObject](https://docs.python.org/3.15/c-api/structures.html#c.PyObject "PyObject")* 데이터형을 나타냅니다. 인자 없이 이것을 호출하면 `NULL` PyObject* 포인터를 만듭니다.

  버전 3.14에서 변경: `py_object`는 이제 [제네릭 형](../glossary.md#term-generic-type)입니다.

### 윈도우 데이터형

**소스 코드:** [Lib/ctypes/wintypes.py](https://github.com/python/cpython/tree/3.15/Lib/ctypes/wintypes.py)

`ctypes.wintypes` 모듈은 윈도우 API와 함께 사용할 형을 제공합니다. 대부분은 `ctypes`에 정의된 형의 별칭입니다. 해당하는 C 정의는 마이크로소프트의 [윈도우 데이터형](https://learn.microsoft.com/en-us/windows/win32/winprog/windows-data-types) 설명서를 참조하세요. 윈도우가 아닌 플랫폼에서는, 이러한 형의 크기와 배치가 윈도우의 해당 형과 다를 수 있습니다.

버전 3.14에서 변경: [`HCONV`](#ctypes.wintypes.HCONV "ctypes.wintypes.HCONV"), [`HCONVLIST`](#ctypes.wintypes.HCONVLIST "ctypes.wintypes.HCONVLIST"), [`HCURSOR`](#ctypes.wintypes.HCURSOR "ctypes.wintypes.HCURSOR"), [`HDDEDATA`](#ctypes.wintypes.HDDEDATA "ctypes.wintypes.HDDEDATA"), [`HDROP`](#ctypes.wintypes.HDROP "ctypes.wintypes.HDROP"), [`HFILE`](#ctypes.wintypes.HFILE "ctypes.wintypes.HFILE"), [`HRESULT`](#ctypes.wintypes.HRESULT "ctypes.wintypes.HRESULT"), [`HSZ`](#ctypes.wintypes.HSZ "ctypes.wintypes.HSZ")가 추가되었습니다.

예를 들면:

```python
>>> from ctypes import POINTER
>>> from ctypes.wintypes import LPRECT, RECT, SHORT
>>> SHORT(-1).value
-1
>>> rect = RECT(0, 0, 100, 50)
>>> rect.right, rect.bottom
(100, 50)
>>> LPRECT is POINTER(RECT)
True
```

#### 단순 형

다음 이름은 기본 `ctypes` 형의 별칭입니다:

| 윈도우 형 | `ctypes` 형 |
| --- | --- |
| **class ctypes.wintypes.BYTE**  **class ctypes.wintypes.BOOLEAN** | [`c_ubyte`](#ctypes.c_ubyte "ctypes.c_ubyte") |
| **class ctypes.wintypes.CHAR** | [`c_char`](#ctypes.c_char "ctypes.c_char") |
| **class ctypes.wintypes.WCHAR** | [`c_wchar`](#ctypes.c_wchar "ctypes.c_wchar") |
| **class ctypes.wintypes.WORD**  **class ctypes.wintypes.USHORT**  **class ctypes.wintypes.ATOM**  **class ctypes.wintypes.LANGID** | [`c_ushort`](#ctypes.c_ushort "ctypes.c_ushort") |
| **class ctypes.wintypes.DWORD**  **class ctypes.wintypes.ULONG**  **class ctypes.wintypes.COLORREF**  **class ctypes.wintypes.LCID**  **class ctypes.wintypes.LCTYPE**  **class ctypes.wintypes.LGRPID** | [`c_ulong`](#ctypes.c_ulong "ctypes.c_ulong") |
| **class ctypes.wintypes.BOOL**  **class ctypes.wintypes.LONG**  **class ctypes.wintypes.HRESULT** | [`c_long`](#ctypes.c_long "ctypes.c_long") |
| **class ctypes.wintypes.INT**  **class ctypes.wintypes.HFILE** | [`c_int`](#ctypes.c_int "ctypes.c_int") |
| **class ctypes.wintypes.UINT** | [`c_uint`](#ctypes.c_uint "ctypes.c_uint") |
| **class ctypes.wintypes.SHORT** | [`c_short`](#ctypes.c_short "ctypes.c_short") |
| **class ctypes.wintypes.DOUBLE** | [`c_double`](#ctypes.c_double "ctypes.c_double") |
| **class ctypes.wintypes.FLOAT** | [`c_float`](#ctypes.c_float "ctypes.c_float") |
| **class ctypes.wintypes.LARGE_INTEGER** | [`c_longlong`](#ctypes.c_longlong "ctypes.c_longlong") |
| **class ctypes.wintypes.ULARGE_INTEGER** | [`c_ulonglong`](#ctypes.c_ulonglong "ctypes.c_ulonglong") |
| **class ctypes.wintypes.LPCSTR**  **class ctypes.wintypes.LPSTR** | [`c_char_p`](#ctypes.c_char_p "ctypes.c_char_p") |
| **class ctypes.wintypes.LPCOLESTR**  **class ctypes.wintypes.LPOLESTR**  **class ctypes.wintypes.OLESTR**  **class ctypes.wintypes.LPCWSTR**  **class ctypes.wintypes.LPWSTR** | [`c_wchar_p`](#ctypes.c_wchar_p "ctypes.c_wchar_p") |
| **class ctypes.wintypes.LPCVOID**  **class ctypes.wintypes.LPVOID** | [`c_void_p`](#ctypes.c_void_p "ctypes.c_void_p") |

[`LARGE_INTEGER`](#ctypes.wintypes.LARGE_INTEGER "ctypes.wintypes.LARGE_INTEGER")와 [`ULARGE_INTEGER`](#ctypes.wintypes.ULARGE_INTEGER "ctypes.wintypes.ULARGE_INTEGER")는 정수 `value` 어트리뷰트를 노출하며, `LowPart`, `HighPart`, `QuadPart` 필드는 없습니다.

**class ctypes.wintypes.WPARAM**
  [`c_void_p`](#ctypes.c_void_p "ctypes.c_void_p")와 크기가 같은 부호 없는 정수형.

**class ctypes.wintypes.LPARAM**
  [`c_void_p`](#ctypes.c_void_p "ctypes.c_void_p")와 크기가 같은 부호 있는 정수형.

**class ctypes.wintypes.VARIANT_BOOL**
  `value` 어트리뷰트가 파이썬 [`bool`](../builtins/functions.md#bool "bool")인 16비트 불리언 형. `value`에 대입하면 참 값은 `-1`로, 거짓 값은 `0`으로 저장합니다.

#### 핸들 형

**class ctypes.wintypes.HANDLE**
  윈도우 핸들을 나타내는 데 사용되는 [`c_void_p`](#ctypes.c_void_p "ctypes.c_void_p")의 별칭.

**class ctypes.wintypes.HACCEL**

**class ctypes.wintypes.HBITMAP**

**class ctypes.wintypes.HBRUSH**

**class ctypes.wintypes.HCOLORSPACE**

**class ctypes.wintypes.HCONV**

**class ctypes.wintypes.HCONVLIST**

**class ctypes.wintypes.HCURSOR**

**class ctypes.wintypes.HDC**

**class ctypes.wintypes.HDDEDATA**

**class ctypes.wintypes.HDESK**

**class ctypes.wintypes.HDROP**

**class ctypes.wintypes.HDWP**

**class ctypes.wintypes.HENHMETAFILE**

**class ctypes.wintypes.HFONT**

**class ctypes.wintypes.HGDIOBJ**

**class ctypes.wintypes.HGLOBAL**

**class ctypes.wintypes.HHOOK**

**class ctypes.wintypes.HICON**

**class ctypes.wintypes.HINSTANCE**

**class ctypes.wintypes.HKEY**

**class ctypes.wintypes.HKL**

**class ctypes.wintypes.HLOCAL**

**class ctypes.wintypes.HMENU**

**class ctypes.wintypes.HMETAFILE**

**class ctypes.wintypes.HMODULE**

**class ctypes.wintypes.HMONITOR**

**class ctypes.wintypes.HPALETTE**

**class ctypes.wintypes.HPEN**

**class ctypes.wintypes.HRGN**

**class ctypes.wintypes.HRSRC**

**class ctypes.wintypes.HSTR**

**class ctypes.wintypes.HSZ**

**class ctypes.wintypes.HTASK**

**class ctypes.wintypes.HWINSTA**

**class ctypes.wintypes.HWND**

**class ctypes.wintypes.SC_HANDLE**

**class ctypes.wintypes.SERVICE_STATUS_HANDLE**
  특정 윈도우 API와 함께 사용하기 위한 [`HANDLE`](#ctypes.wintypes.HANDLE "ctypes.wintypes.HANDLE")의 별칭. [`HFILE`](#ctypes.wintypes.HFILE "ctypes.wintypes.HFILE")은 [`INT`](#ctypes.wintypes.INT "ctypes.wintypes.INT")의 별칭이며 위의 단순 형에 나열되어 있습니다.

#### 구조체

다음 형은 [`ctypes.Structure`](#ctypes.Structure "ctypes.Structure")의 서브 클래스입니다.

**class ctypes.wintypes.RECT**

**class ctypes.wintypes.RECTL**

**class ctypes.wintypes.tagRECT**
  모두 [`LONG`](#ctypes.wintypes.LONG "ctypes.wintypes.LONG") 형인 `left`, `top`, `right`, `bottom` 필드를 가진 사각형.

**class ctypes.wintypes.SMALL_RECT**
  모두 [`SHORT`](#ctypes.wintypes.SHORT "ctypes.wintypes.SHORT") 형인 `Left`, `Top`, `Right`, `Bottom` 필드를 가진 사각형.

**class ctypes.wintypes.POINT**

**class ctypes.wintypes.POINTL**

**class ctypes.wintypes.tagPOINT**
  둘 다 [`LONG`](#ctypes.wintypes.LONG "ctypes.wintypes.LONG") 형인 `x`와 `y` 필드를 가진 점.

**class ctypes.wintypes.SIZE**

**class ctypes.wintypes.SIZEL**

**class ctypes.wintypes.tagSIZE**
  둘 다 [`LONG`](#ctypes.wintypes.LONG "ctypes.wintypes.LONG") 형인 `cx`와 `cy` 필드를 가진 치수.

**class ctypes.wintypes.FILETIME**
  둘 다 [`DWORD`](#ctypes.wintypes.DWORD "ctypes.wintypes.DWORD") 형인 `dwLowDateTime`과 `dwHighDateTime` 필드를 가진 파일 시간.

**class ctypes.wintypes.MSG**

**class ctypes.wintypes.tagMSG**
  다음 필드를 가진 윈도우 메시지:

  | 필드 | 형 |
  | --- | --- |
  | `hWnd` | [`HWND`](#ctypes.wintypes.HWND "ctypes.wintypes.HWND") |
  | `message` | [`UINT`](#ctypes.wintypes.UINT "ctypes.wintypes.UINT") |
  | `wParam` | [`WPARAM`](#ctypes.wintypes.WPARAM "ctypes.wintypes.WPARAM") |
  | `lParam` | [`LPARAM`](#ctypes.wintypes.LPARAM "ctypes.wintypes.LPARAM") |
  | `time` | [`DWORD`](#ctypes.wintypes.DWORD "ctypes.wintypes.DWORD") |
  | `pt` | [`POINT`](#ctypes.wintypes.POINT "ctypes.wintypes.POINT") |

**class ctypes.wintypes.WIN32_FIND_DATAA**

**class ctypes.wintypes.WIN32_FIND_DATAW**
  윈도우 파일 검색 함수에서 사용되는 구조체로, 다음 필드를 가집니다. 파일 이름에 [`WIN32_FIND_DATAA`](#ctypes.wintypes.WIN32_FIND_DATAA "ctypes.wintypes.WIN32_FIND_DATAA")는 [`CHAR`](#ctypes.wintypes.CHAR "ctypes.wintypes.CHAR")를 사용하고, [`WIN32_FIND_DATAW`](#ctypes.wintypes.WIN32_FIND_DATAW "ctypes.wintypes.WIN32_FIND_DATAW")는 [`WCHAR`](#ctypes.wintypes.WCHAR "ctypes.wintypes.WCHAR")를 사용합니다.

  | 필드 | 형 |
  | --- | --- |
  | `dwFileAttributes` | [`DWORD`](#ctypes.wintypes.DWORD "ctypes.wintypes.DWORD") |
  | `ftCreationTime`, `ftLastAccessTime`, `ftLastWriteTime` | [`FILETIME`](#ctypes.wintypes.FILETIME "ctypes.wintypes.FILETIME") |
  | `nFileSizeHigh`, `nFileSizeLow` | [`DWORD`](#ctypes.wintypes.DWORD "ctypes.wintypes.DWORD") |
  | `dwReserved0`, `dwReserved1` | [`DWORD`](#ctypes.wintypes.DWORD "ctypes.wintypes.DWORD") |
  | `cFileName` | [`MAX_PATH`](#ctypes.wintypes.MAX_PATH "ctypes.wintypes.MAX_PATH")개 문자의 배열 |
  | `cAlternateFileName` | 14개 문자의 배열 |

#### 포인터형

다음 이름은 `ctypes.POINTER(T)`의 별칭이며, 여기서 *T*는 두 번째 열에 있는 형입니다:

| 포인터형 | 참조되는 형 |
| --- | --- |
| **class ctypes.wintypes.LPBOOL**  **class ctypes.wintypes.PBOOL** | [`BOOL`](#ctypes.wintypes.BOOL "ctypes.wintypes.BOOL") |
| **class ctypes.wintypes.PBOOLEAN** | [`BOOLEAN`](#ctypes.wintypes.BOOLEAN "ctypes.wintypes.BOOLEAN") |
| **class ctypes.wintypes.LPBYTE**  **class ctypes.wintypes.PBYTE** | [`BYTE`](#ctypes.wintypes.BYTE "ctypes.wintypes.BYTE") |
| **class ctypes.wintypes.PCHAR** | [`CHAR`](#ctypes.wintypes.CHAR "ctypes.wintypes.CHAR") |
| **class ctypes.wintypes.LPCOLORREF** | [`COLORREF`](#ctypes.wintypes.COLORREF "ctypes.wintypes.COLORREF") |
| **class ctypes.wintypes.LPDWORD**  **class ctypes.wintypes.PDWORD** | [`DWORD`](#ctypes.wintypes.DWORD "ctypes.wintypes.DWORD") |
| **class ctypes.wintypes.LPFILETIME**  **class ctypes.wintypes.PFILETIME** | [`FILETIME`](#ctypes.wintypes.FILETIME "ctypes.wintypes.FILETIME") |
| **class ctypes.wintypes.PFLOAT** | [`FLOAT`](#ctypes.wintypes.FLOAT "ctypes.wintypes.FLOAT") |
| **class ctypes.wintypes.LPHANDLE**  **class ctypes.wintypes.PHANDLE** | [`HANDLE`](#ctypes.wintypes.HANDLE "ctypes.wintypes.HANDLE") |
| **class ctypes.wintypes.PHKEY** | [`HKEY`](#ctypes.wintypes.HKEY "ctypes.wintypes.HKEY") |
| **class ctypes.wintypes.LPHKL** | [`HKL`](#ctypes.wintypes.HKL "ctypes.wintypes.HKL") |
| **class ctypes.wintypes.LPINT**  **class ctypes.wintypes.PINT** | [`INT`](#ctypes.wintypes.INT "ctypes.wintypes.INT") |
| **class ctypes.wintypes.PLARGE_INTEGER** | [`LARGE_INTEGER`](#ctypes.wintypes.LARGE_INTEGER "ctypes.wintypes.LARGE_INTEGER") |
| **class ctypes.wintypes.PLCID** | [`LCID`](#ctypes.wintypes.LCID "ctypes.wintypes.LCID") |
| **class ctypes.wintypes.LPLONG**  **class ctypes.wintypes.PLONG** | [`LONG`](#ctypes.wintypes.LONG "ctypes.wintypes.LONG") |
| **class ctypes.wintypes.LPMSG**  **class ctypes.wintypes.PMSG** | [`MSG`](#ctypes.wintypes.MSG "ctypes.wintypes.MSG") |
| **class ctypes.wintypes.LPPOINT**  **class ctypes.wintypes.PPOINT** | [`POINT`](#ctypes.wintypes.POINT "ctypes.wintypes.POINT") |
| **class ctypes.wintypes.PPOINTL** | [`POINTL`](#ctypes.wintypes.POINTL "ctypes.wintypes.POINTL") |
| **class ctypes.wintypes.LPRECT**  **class ctypes.wintypes.PRECT** | [`RECT`](#ctypes.wintypes.RECT "ctypes.wintypes.RECT") |
| **class ctypes.wintypes.LPRECTL**  **class ctypes.wintypes.PRECTL** | [`RECTL`](#ctypes.wintypes.RECTL "ctypes.wintypes.RECTL") |
| **class ctypes.wintypes.LPSC_HANDLE** | [`SC_HANDLE`](#ctypes.wintypes.SC_HANDLE "ctypes.wintypes.SC_HANDLE") |
| **class ctypes.wintypes.PSHORT** | [`SHORT`](#ctypes.wintypes.SHORT "ctypes.wintypes.SHORT") |
| **class ctypes.wintypes.LPSIZE**  **class ctypes.wintypes.PSIZE** | [`SIZE`](#ctypes.wintypes.SIZE "ctypes.wintypes.SIZE") |
| **class ctypes.wintypes.LPSIZEL**  **class ctypes.wintypes.PSIZEL** | [`SIZEL`](#ctypes.wintypes.SIZEL "ctypes.wintypes.SIZEL") |
| **class ctypes.wintypes.PSMALL_RECT** | [`SMALL_RECT`](#ctypes.wintypes.SMALL_RECT "ctypes.wintypes.SMALL_RECT") |
| **class ctypes.wintypes.LPUINT**  **class ctypes.wintypes.PUINT** | [`UINT`](#ctypes.wintypes.UINT "ctypes.wintypes.UINT") |
| **class ctypes.wintypes.PULARGE_INTEGER** | [`ULARGE_INTEGER`](#ctypes.wintypes.ULARGE_INTEGER "ctypes.wintypes.ULARGE_INTEGER") |
| **class ctypes.wintypes.PULONG** | [`ULONG`](#ctypes.wintypes.ULONG "ctypes.wintypes.ULONG") |
| **class ctypes.wintypes.PUSHORT** | [`USHORT`](#ctypes.wintypes.USHORT "ctypes.wintypes.USHORT") |
| **class ctypes.wintypes.PWCHAR** | [`WCHAR`](#ctypes.wintypes.WCHAR "ctypes.wintypes.WCHAR") |
| **class ctypes.wintypes.LPWIN32_FIND_DATAA**  **class ctypes.wintypes.PWIN32_FIND_DATAA** | [`WIN32_FIND_DATAA`](#ctypes.wintypes.WIN32_FIND_DATAA "ctypes.wintypes.WIN32_FIND_DATAA") |
| **class ctypes.wintypes.LPWIN32_FIND_DATAW**  **class ctypes.wintypes.PWIN32_FIND_DATAW** | [`WIN32_FIND_DATAW`](#ctypes.wintypes.WIN32_FIND_DATAW "ctypes.wintypes.WIN32_FIND_DATAW") |
| **class ctypes.wintypes.LPWORD**  **class ctypes.wintypes.PWORD** | [`WORD`](#ctypes.wintypes.WORD "ctypes.wintypes.WORD") |

#### 상수와 함수

**ctypes.wintypes.MAX_PATH**
  값 `260`으로, [`WIN32_FIND_DATAA`](#ctypes.wintypes.WIN32_FIND_DATAA "ctypes.wintypes.WIN32_FIND_DATAA")와 [`WIN32_FIND_DATAW`](#ctypes.wintypes.WIN32_FIND_DATAW "ctypes.wintypes.WIN32_FIND_DATAW")에서 파일 이름 배열의 크기로 사용됩니다.

**ctypes.wintypes.RGB(*red*, *green*, *blue*)**
  [`COLORREF`](#ctypes.wintypes.COLORREF "ctypes.wintypes.COLORREF") 값을 파이썬 정수로 반환합니다. *red*, *green*, *blue* 인자는 각 색상 성분의 강도를 지정하는 `0`에서 `255` 사이의 정수입니다:

  ```python
  >>> from ctypes.wintypes import RGB
  >>> hex(RGB(255, 128, 0))
  '0x80ff'
  ```

### 구조화된 데이터형

**class ctypes.Union(args*, *kw*)**
  네이티브 바이트 순서의 공용체를 위한 추상 베이스 클래스.

  공용체는 구조체와 공통 어트리뷰트와 동작을 공유합니다. 자세한 내용은 [`Structure`](#ctypes.Structure "ctypes.Structure") 설명서를 참조하세요.

**class ctypes.BigEndianUnion(args*, *kw*)**
  *빅 엔디안* 바이트 순서의 공용체를 위한 추상 베이스 클래스.

  버전 3.11에 추가.

**class ctypes.LittleEndianUnion(args*, *kw*)**
  *리틀 엔디안* 바이트 순서의 공용체를 위한 추상 베이스 클래스.

  버전 3.11에 추가.

**class ctypes.BigEndianStructure(args*, *kw*)**
  *빅엔디안(big endian)* 바이트 순서의 구조체를 위한 추상 베이스 클래스.

**class ctypes.LittleEndianStructure(args*, *kw*)**
  *리틀엔디안(little endian)* 바이트 순서로의 구조체를 위한 추상 베이스 클래스.

네이티브가 아닌 바이트 순서를 갖는 구조체와 공용체는 포인터형 필드나 포인터형 필드를 포함하는 다른 데이터형을 포함할 수 없습니다.

**class ctypes.Structure(args*, *kw*)**
  *네이티브* 바이트 순서의 구조체를 위한 추상 베이스 클래스.

  구상 구조체와 공용체 형은 이러한 형 중 하나를 서브 클래싱하여 만들어야 하며, 최소한 [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_") 클래스 변수를 정의해야 합니다. `ctypes`는 직접적인 어트리뷰트 액세스로 필드를 읽고 쓸 수 있도록 하는 [디스크립터](../glossary.md#term-descriptor)를 만듭니다.

  **_fields_**
    구조체 필드를 정의하는 시퀀스. 항목은 2-튜플이나 3-튜플이어야 합니다. 첫 번째 항목은 필드의 이름이고, 두 번째 항목은 필드의 형을 지정합니다; 모든 ctypes 데이터형이 될 수 있습니다.

    [`c_int`](#ctypes.c_int "ctypes.c_int")와 같은 정수형 필드에서는, 세 번째 선택적 항목을 지정할 수 있습니다. 필드의 비트 폭을 정의하는 작은 양의 정수여야 합니다.

    필드 이름은 하나의 구조체나 공용체 내에서 고유해야 합니다. 이것은 검사되지 않습니다, 이름이 중복되면 하나의 필드만 액세스할 수 있습니다.

    [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_") 클래스 변수를, Structure 서브 클래스를 정의하는 클래스 문 *뒤에서* 정의할 수 있습니다. 직접 또는 간접적으로 자신을 참조하는 데이터형을 만들 수 있게 합니다:

    ```python
    class List(Structure):
        pass
    List._fields_ = [("pnext", POINTER(List)),
                     ...
                    ]
    ```

    `_fields_` 클래스 변수는 한 번만 설정할 수 있습니다. 나중에 대입하면 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")가 발생합니다.

    또한, `_fields_` 클래스 변수는 구조체나 공용체 형이 처음 사용되기 전에, 예를 들어 인스턴스나 서브 클래스가 만들어지기 전에 정의되어야 합니다. 나중에 `_fields_`에 대입하면 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")가 발생합니다. 그렇게 사용하기 전에 `_fields_`가 설정되지 않았으면, `_fields_`가 비어 있는 것처럼 구조체나 공용체는 자체 필드를 갖지 않습니다.

    구조체 형의 서브-서브 클래스는 베이스 클래스의 필드와 서브-서브 클래스에 정의된 [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_")(있다면)를 상속합니다.

  **_pack_**
    인스턴스에서 구조체 필드의 정렬을 재정의할 수 있도록 하는 선택적 작은 정수.

    이는 MSVC 호환 메모리 배치에서만 구현됩니다 ([`_layout_`](#ctypes.Structure._layout_ "ctypes.Structure._layout_")을 참조하세요).

    `_pack_`을 0으로 설정하는 것은 전혀 설정하지 않는 것과 같습니다. 그렇지 않으면, 값은 양의 2의 거듭제곱이어야 합니다. 효과는 C의 `#pragma pack(N)`과 동등하지만, `ctypes`는 컴파일러가 받아들이는 것보다 더 큰 *n*을 허용할 수 있습니다.

    [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_")가 대입될 때 `_pack_`이 이미 정의되어 있어야 합니다. 그렇지 않으면 아무 효과가 없습니다.

    Deprecated since version 3.14, will be removed in version 3.19: 역사적인 이유로, `_pack_`이 0이 아니면 기본적으로 MSVC 호환 배치가 사용됩니다. 윈도우가 아닌 플랫폼에서 이 기본값은 폐지되었으며 파이썬 3.19에서 에러가 될 예정입니다. 의도한 것이라면, [`_layout_`](#ctypes.Structure._layout_ "ctypes.Structure._layout_")을 `'ms'`로 명시적으로 설정하세요.

  **_align_**
    메모리에 패킹하거나 메모리에서 언패킹할 때 구조체의 정렬을 늘릴 수 있도록 하는 선택적 작은 정수.

    값은 음수가 아니어야 합니다. 효과는 GCC의 `__attribute__((aligned(N)))`이나 MSVC의 `#pragma align(N)`과 동등하지만, `ctypes`는 컴파일러가 거부할 값을 허용할 수 있습니다.

    `_align_`은 구조체의 정렬 요구 사항을 *늘리는* 것만 가능합니다. 0이나 1로 설정하면 아무 효과가 없습니다.

    2의 거듭제곱이 아닌 값을 사용하는 것은 권장하지 않으며 예상치 못한 동작으로 이어질 수 있습니다.

    [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_")가 대입될 때 `_align_`이 이미 정의되어 있어야 합니다. 그렇지 않으면 아무 효과가 없습니다.

    버전 3.13에 추가.

  **_layout_**
    구조체/공용체 배치의 이름을 지정하는 선택적 문자열. 현재 다음으로 설정할 수 있습니다:

    - `"ms"`: 마이크로소프트 컴파일러(MSVC)가 사용하는 배치. GCC와 Clang에서는 `__attribute__((ms_struct))`로 이 배치를 선택할 수 있습니다.
    - `"gcc-sysv"`: 리눅스와 macOS에서 사용되는, System V 또는 “SysV류” 데이터 모델에서 GCC가 사용하는 배치. 이 배치에서는 [`_pack_`](#ctypes.Structure._pack_ "ctypes.Structure._pack_")이 설정되지 않았거나 0이어야 합니다.

    명시적으로 설정하지 않으면, `ctypes`는 플랫폼 관례와 일치하는 기본값을 사용합니다. 이 기본값은 향후 파이썬 릴리스에서 변경될 수 있습니다 (예를 들어, 새로운 플랫폼이 공식적으로 지원되거나, 비슷한 플랫폼 간의 차이가 발견된 경우). 현재 기본값은 다음과 같습니다:

    - 윈도우에서: `"ms"`
    - [`_pack_`](#ctypes.Structure._pack_ "ctypes.Structure._pack_")이 지정된 경우: `"ms"`. (이는 폐지되었습니다. `_pack_` 설명서를 참조하세요.)
    - 그렇지 않으면: `"gcc-sysv"`

    [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_")가 대입될 때 `_layout_`이 이미 정의되어 있어야 합니다. 그렇지 않으면 아무 효과가 없습니다.

    버전 3.14에 추가.

  **_anonymous_**
    이름 없는(익명) 필드의 이름을 나열하는 선택적 시퀀스. [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_")가 대입될 때 [`_anonymous_`](#ctypes.Structure._anonymous_ "ctypes.Structure._anonymous_")는 이미 정의되어 있어야 합니다. 그렇지 않으면 아무 효과가 없습니다.

    이 변수에 나열된 필드는 구조체나 공용체 형 필드여야 합니다. `ctypes`는 구조체나 공용체 필드를 만들 필요 없이, 중첩된 필드에 직접 액세스할 수 있도록 하는 디스크립터를 구조체 형에 만듭니다.

    다음은 예제 형입니다 (윈도우):

    ```python
    class TYPEDESC(Structure):
        pass

    class _U(Union):
        _fields_ = [("lptdesc", POINTER(TYPEDESC)),
                    ("lpadesc", POINTER(ARRAYDESC)),
                    ("hreftype", HREFTYPE)]

    TYPEDESC._anonymous_ = ("u",)
    TYPEDESC._fields_ = [("u", _U),
                        ("vt", VARTYPE)]
    ```

    `TYPEDESC` 구조체는 COM 데이터형을 설명합니다. `vt` 필드는 공용체 필드 중 어느 것이 유효한지 지정합니다. `u` 필드가 익명 필드로 정의되었으므로, 이제 TYPEDESC 인스턴스에서 멤버에 직접 액세스할 수 있습니다. `td.lptdesc`와 `td.u.lptdesc`는 동등하지만, 앞에 있는 것이 임시 공용체 인스턴스를 만들 필요가 없으므로 더 빠릅니다:

    ```python
    some_type = TYPEDESC()
    td = TYPEDESC()
    td.vt = VT_PTR
    td.lptdesc = pointer(some_type)
    td.u.lptdesc = pointer(some_type)
    ```

  구조체 형의 서브-서브 클래스를 정의할 수 있으며, 베이스 클래스의 필드를 상속합니다. 서브 클래스 정의에 별도의 [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_") 변수가 있으면, 여기에 지정된 필드가 베이스 클래스의 필드에 추가됩니다.

  구조체와 공용체 생성자는 위치와 키워드 인자를 모두 받아들입니다. 위치 인자는 [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_")에 나타나는 순서대로 멤버 필드를 초기화하는 데 사용됩니다. 생성자의 키워드 인자는 어트리뷰트 대입으로 해석되므로, `_fields_`를 같은 이름으로 초기화하거나, `_fields_`에 없는 이름에 대한 새 어트리뷰트를 만듭니다.

**class ctypes.CField(args*, *kw*)**
  [`Structure`](#ctypes.Structure "ctypes.Structure")와 [`Union`](#ctypes.Union "ctypes.Union")의 필드를 위한 디스크립터. 예를 들면:

  ```python
  >>> class Color(Structure):
  ...     _fields_ = (
  ...         ('red', c_uint8),
  ...         ('green', c_uint8),
  ...         ('blue', c_uint8),
  ...         ('intense', c_bool, 1),
  ...         ('blinking', c_bool, 1),
  ...    )
  ...
  >>> Color.red
  <ctypes.CField 'red' type=c_ubyte, ofs=0, size=1>
  >>> Color.green.type
  <class 'ctypes.c_ubyte'>
  >>> Color.blue.byte_offset
  2
  >>> Color.intense
  <ctypes.CField 'intense' type=c_bool, ofs=3, bit_size=1, bit_offset=0>
  >>> Color.blinking.bit_offset
  1
  ```

  모든 어트리뷰트는 읽기 전용입니다.

  `CField` 객체는 [`_fields_`](#ctypes.Structure._fields_ "ctypes.Structure._fields_")를 통해 만들어집니다. 이 클래스를 직접 인스턴스화하지 마세요.

  버전 3.14에 추가: 이전에는, 디스크립터에 `offset`과 `size` 어트리뷰트 및 읽을 수 있는 문자열 표현만 있었으며, `CField` 클래스를 직접 사용할 수 없었습니다.

  **name**
    필드의 이름, 문자열입니다.

  **type**
    필드의 형, [ctypes 클래스](#ctypes-data-types)입니다.

  **offset**

  **byte_offset**
    필드의 오프셋, 바이트 단위입니다.

    비트 필드의 경우, 이는 바이트로 정렬된 하부 *저장 단위*의 오프셋입니다. [`bit_offset`](#ctypes.CField.bit_offset "ctypes.CField.bit_offset")을 참조하세요.

  **byte_size**
    필드의 크기, 바이트 단위입니다.

    비트 필드의 경우, 이는 하부 *저장 단위*의 크기입니다. 일반적으로, 비트 필드의 형과 크기가 같습니다.

  **size**
    비트 필드가 아니면, [`byte_size`](#ctypes.CField.byte_size "ctypes.CField.byte_size")와 동등합니다.

    비트 필드의 경우, 여기에는 [`bit_size`](#ctypes.CField.bit_size "ctypes.CField.bit_size")와 [`bit_offset`](#ctypes.CField.bit_offset "ctypes.CField.bit_offset")을 결합한 이전 버전과 호환되는 비트 패킹된 값이 들어 있습니다. 대신 명시적인 어트리뷰트를 사용하는 것이 좋습니다.

  **is_bitfield**
    비트 필드이면 참입니다.

  **bit_offset**

  **bit_size**
    *저장 단위* 내에서, 즉 [`byte_offset`](#ctypes.CField.byte_offset "ctypes.CField.byte_offset")에서 시작하는 [`byte_size`](#ctypes.CField.byte_size "ctypes.CField.byte_size") 바이트의 메모리 내에서 비트 필드의 위치입니다.

    필드의 값을 얻으려면, 저장 단위를 정수로 읽고, `bit_offset`만큼 [오른쪽으로 시프트](../reference/expressions.md#shifting)한 다음, 최하위 `bit_size` 비트를 취하세요.

    비트 필드가 아니면, `bit_offset`은 0이고 `bit_size`는 `byte_size * 8`과 같습니다.

  **is_anonymous**
    이 필드가 익명이면, 즉 이를 포함하는 구조체나 공용체로 병합되어야 하는 중첩된 하위 필드를 포함하면 참입니다.

### 배열과 포인터

**class ctypes.Array(args*)**
  배열의 추상 베이스 클래스.

  구상 배열형을 만드는 권장 방법은 임의의 `ctypes` 데이터형에 음이 아닌 정수를 곱하는 것입니다. 또는, 이 형을 서브 클래싱하고 [`_length_`](#ctypes.Array._length_ "ctypes.Array._length_")와 [`_type_`](#ctypes.Array._type_ "ctypes.Array._type_") 클래스 변수를 정의할 수 있습니다. 표준 서브스크립트와 슬라이스 액세스를 사용하여 배열 요소를 읽고 쓸 수 있습니다. 슬라이스 읽기의 경우, 결과 객체 자체는 [`Array`](#ctypes.Array "ctypes.Array")가 *아닙니다*.

  배열은 요소의 형에 대해 [제네릭](typing.md#generics)입니다.

  **_length_**
    배열의 요소 수를 지정하는 양의 정수. 범위를 벗어나는 서브 스크립트는 [`IndexError`](../builtins/exceptions.md#IndexError "IndexError")를 일으킵니다. [`len()`](../builtins/functions.md#len "len")에 의해 반환됩니다.

  **_type_**
    배열의 각 요소 형을 지정합니다.

  Array 서브 클래스 생성자는 요소를 순서대로 초기화하는 데 사용되는 위치 인자를 받아들입니다.

**ctypes.ARRAY(*type*, *length*)**
  배열을 만듭니다. `type * length`와 동등한데, 여기서 *type*은 `ctypes` 데이터형이고 *length*는 정수입니다.

  [Soft deprecated](../glossary.md#term-soft-deprecated) since version 3.14: 곱셈을 사용하세요.

**class ctypes._Pointer**
  포인터를 위한 내부 추상 베이스 클래스.

  구상 포인터형은 가리킬 형으로 [`POINTER()`](#ctypes.POINTER "ctypes.POINTER")를 호출해서 만들어집니다; 이것은 [`pointer()`](#ctypes.pointer "ctypes.pointer")에 의해 자동으로 수행됩니다.

  포인터가 배열을 가리키면, 그것의 요소는 표준 서브 스크립트 및 슬라이스 액세스를 사용하여 읽고 쓸 수 있습니다. 포인터 객체는 크기가 없으므로, [`len()`](../builtins/functions.md#len "len")는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다. 음수 서브 스크립트는 (C처럼) 포인터 *앞의* 메모리를 읽을 것이고, 범위를 벗어나는 서브 스크립트는 (운이 좋다면) 액세스 위반으로 인해 충돌을 일으킬 것입니다.

  **_type_**
    가리키는 형을 지정합니다.

  **contents**
    포인터가 가리키는 객체를 반환합니다. 이 어트리뷰트에 대입하면 대입된 객체를 가리키도록 포인터가 변경됩니다.

### 예외

**exception ctypes.ArgumentError**
  외부 함수 호출이 전달된 인자 중 하나를 변환할 수 없을 때 발생하는 예외.

**exception ctypes.COMError(*hresult*, *text*, *details*)**
  이 예외는 COM 메서드 호출이 실패했을 때 발생합니다.

  **hresult**
    에러 코드를 나타내는 정숫값.

  **text**
    에러 메시지.

  **details**
    5-튜플 `(descr, source, helpfile, helpcontext, progid)`.

    *descr*은 텍스트 설명입니다. *source*는 에러를 발생시킨 클래스나 응용 프로그램의 언어 종속적인 `ProgID`입니다. *helpfile*은 도움말 파일의 경로입니다. *helpcontext*는 도움말 컨텍스트 식별자입니다. *progid*는 에러를 정의한 인터페이스의 `ProgID`입니다.

  [가용성](intro.md#availability): Windows

  버전 3.14에 추가.
