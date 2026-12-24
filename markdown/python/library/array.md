<!-- 원문: https://docs.python.org/3.15/library/array.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `array` — 효율적인 숫자 배열

---

이 모듈은 문자, 정수, 부동 소수점 수, 복소수와 같은 기본값의 배열을 간결하게 나타낼 수 있는 객체 형을 정의합니다. 배열은 가변 [시퀀스](../glossary.md#term-sequence) 형이며 리스트와 매우 비슷하게 동작하지만, 저장되는 객체의 형이 제약된다는 점이 다릅니다. 형은 객체를 만들 때 *형 코드(type code)*를 사용하여 지정합니다. 다음과 같은 형 코드가 정의되어 있습니다:

| 형 코드 | C 형 | 파이썬 형 | 최소 크기(바이트) | 노트 |
| --- | --- | --- | --- | --- |
| `'b'` | signed char | int | 1 |  |
| `'B'` | unsigned char | int | 1 |  |
| `'u'` | wchar_t | 유니코드 문자 | 2 | (1) |
| `'w'` | Py_UCS4 | 유니코드 문자 | 4 | (2) |
| `'h'` | signed short | int | 2 |  |
| `'H'` | unsigned short | int | 2 |  |
| `'i'` | signed int | int | 2 |  |
| `'I'` | unsigned int | int | 2 |  |
| `'l'` | signed long | int | 4 |  |
| `'L'` | unsigned long | int | 4 |  |
| `'q'` | signed long long | int | 8 |  |
| `'Q'` | unsigned long long | int | 8 |  |
| `'e'` | _Float16 | float | 2 | (3) |
| `'f'` | float | float | 4 |  |
| `'d'` | double | float | 8 |  |
| `'Zf'` | float complex | 복소수 | 8 | (4) |
| `'Zd'` | double complex | 복소수 | 16 | (4) |

노트:

1. 플랫폼에 따라 16비트 또는 32비트 일 수 있습니다.

   버전 3.9에서 변경: `array('u')`는 이제 폐지된 `Py_UNICODE` 대신 `wchar_t`를 C형으로 사용합니다. `Py_UNICODE`는 파이썬 3.3부터 `wchar_t`의 별칭이라서 이 변경은 동작에 영향을 미치지 않습니다.

   Deprecated since version 3.3, will be removed in version 3.16: `'w'` 형 코드로 마이그레이션 하십시오.
2. 버전 3.13에 추가.
3. IEEE 754 binary16 “반 정밀도(half precision)” 형은 [IEEE 754 표준](https://en.wikipedia.org/wiki/IEEE_754-2008_revision)의 2008년 개정판에서 도입되었습니다. 이 형은 C 컴파일러에서 널리 지원되지 않습니다. 컴파일러가 C23 표준의 부속서 H를 지원하면 _Float16 형으로 사용할 수 있습니다.

   버전 3.15에 추가.
4. 복소수 형(`Zf`와 `Zd`)은 C 컴파일러의 복소수 형 지원(C11 표준의 부속서 G)과 관계없이 무조건 사용할 수 있습니다. C11 표준에 지정된 대로, 각 복소수 형은 각각 실수부와 허수부를 포함하는 두 요소 C 배열로 표현됩니다.

   버전 3.15에 추가.

더 보기

[ctypes](ctypes.md#ctypes-fundamental-data-types)와 [struct](struct.md#type-codes) 모듈뿐만 아니라 [numpy](https://numpy.org/doc/stable/reference/arrays.interface.html#object.__array_interface__)와 같은 제삼자 모듈도 비슷하지만 약간 다른 형 코드를 사용합니다.

값의 실제 표현은 기계 아키텍처에 의해(엄격히 말하자면 C 구현에 의해) 결정됩니다. 실제 크기는 [`array.itemsize`](#array.array.itemsize "array.array.itemsize") 어트리뷰트를 통해 액세스할 수 있습니다.

모듈은 다음 항목을 정의합니다:

**array.typecodes**
  사용 가능한 모든 형 코드가 담긴 튜플.

  버전 3.15에서 변경: 형이 [`str`](../builtins/stdtypes.md#str "str")에서 [`tuple`](../builtins/stdtypes.md#tuple "tuple")로 변경되었습니다.

모듈은 다음 형을 정의합니다:

**class array.array(*typecode*[, *initializer*])**
  항목이 *typecode*에 의해 제한되는 새 배열, 선택적인 *initializer* 값으로 초기화되는데, [`bytes`](../builtins/stdtypes.md#bytes "bytes") 나 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 객체, 유니코드 문자열 또는 적절한 형의 요소에 대한 이터러블이어야 합니다.

  [`bytes`](../builtins/stdtypes.md#bytes "bytes") 나 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 객체가 주어지면, initializer는 새 배열의 [`frombytes()`](#array.array.frombytes "array.array.frombytes") 메서드로 전달됩니다; 유니코드 문자열이 주어지면, initializer는 [`fromunicode()`](#array.array.fromunicode "array.array.fromunicode") 메서드로 전달됩니다; 그렇지 않으면, initializer의 이터레이터가 [`extend()`](#array.array.extend "array.array.extend") 메서드에 전달되어 배열에 초기 항목들을 추가합니다.

  배열 객체는 인덱싱, 슬라이싱, 이어붙이기 및 곱셈과 같은 일반적인 [가변](../builtins/stdtypes.md#typesseq-mutable) [시퀀스](../glossary.md#term-sequence) 연산을 지원합니다. 슬라이스 대입을 사용할 때, 대입되는 값은 같은 형 코드를 가진 배열 객체여야 합니다; 다른 모든 경우에는, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다. 배열 객체는 버퍼 인터페이스도 구현하며, [바이트열류 객체](../glossary.md#term-bytes-like-object)가 지원되는 모든 곳에서 사용할 수 있습니다.

  배열은 내용의 형에 대해 [제네릭](typing.md#generics)입니다.

  `typecode`, `initializer` 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `array.__new__`를 발생시킵니다.

  **typecode**
    배열을 만드는 데 사용된 typecode 문자.

  **itemsize**
    내부 표현에서 하나의 배열 항목의 길이 (바이트).

  **append(*value*, */*)**
    지정된 값을 가진 새 항목을 배열의 끝에 추가합니다.

  **buffer_info()**
    배열의 내용을 담는 데 사용된 버퍼의 현재 메모리 주소와 요소의 수로 표현한 길이를 제공하는 튜플 `(address, length)`를 반환합니다. 바이트 단위의 메모리 버퍼 크기는 `array.buffer_info()[1] * array.itemsize`로 계산할 수 있습니다. 이것은 특정 `ioctl()` 연산과 같은 메모리 주소가 필요한 저수준(그리고 근본적으로 안전하지 않은) I/O 인터페이스로 작업할 때 간혹 유용합니다. 반환된 숫자는 배열이 존재하고 길이 변경 연산이 적용되지 않는 한 유효합니다.

    참고

    C나 C++로 작성된 코드(이 정보를 효율적으로 사용하는 유일한 방법)에서 배열 객체를 사용할 때, 배열 객체가 지원하는 버퍼 인터페이스를 사용하는 것이 좋습니다. 이 메서드는 이전 버전과의 호환성을 위해 유지되며 새 코드에서는 사용하지 않아야 합니다. 버퍼 인터페이스는 [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects)에 설명되어 있습니다.

  **byteswap()**
    배열의 모든 항목을 “바이트 스와프(byteswap)” 합니다. 이는 크기가 1, 2, 4, 8 또는 16바이트인 값에 대해서만 지원됩니다; 다른 형의 값에 대해서는, [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다. 바이트 순서가 다른 기계에서 작성된 파일에서 데이터를 읽을 때 유용합니다. 복소수 형의 경우 구성 요소의 순서(실수부 다음에 허수부)가 보존됨에 유의하십시오.

  **count(*value*, */*)**
    배열에서 *value*가 나타나는 횟수를 반환합니다.

  **extend(*iterable*, */*)**
    *iterable*의 항목을 배열의 끝에 추가합니다. *iterable*이 다른 배열이면, *정확히* 같은 형 코드를 가져야 합니다; 그렇지 않으면, [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다. *iterable*이 배열이 아니면, 이터러블이어야 하며 요소는 배열에 추가할 올바른 형이어야 합니다.

  **frombytes(*buffer*, */*)**
    [바이트열류 객체](../glossary.md#term-bytes-like-object)에서 항목을 추가합니다. 내용을 기곗값(machine value)의 배열로 해석합니다 (마치 [`fromfile()`](#array.array.fromfile "array.array.fromfile") 메서드를 사용하여 파일에서 읽은 것처럼).

    버전 3.2에 추가: `fromstring()`은 명확하게 하려고 [`frombytes()`](#array.array.frombytes "array.array.frombytes")로 이름을 바꿨습니다.

  **fromfile(*f*, *n*, */*)**
    [파일 객체](../glossary.md#term-file-object) *f*에서 (기곗값으로) *n* 항목을 읽고 배열의 끝에 추가합니다. *n* 미만의 항목만 사용할 수 있으면 [`EOFError`](../builtins/exceptions.md#EOFError "EOFError")가 발생하지만, 사용 가능한 항목은 여전히 배열에 삽입됩니다.

  **fromlist(*list*, */*)**
    리스트에서 항목을 추가합니다. 이것은 형 에러가 있으면 배열이 변경되지 않는다는 점만 제외하면 `for x in list: a.append(x)`와 동등합니다.

  **fromunicode(*ustr*, */*)**
    주어진 유니코드 문자열의 데이터로 이 배열을 확장합니다. 배열은 형 코드가 `'u'` 나 `'w'` 이어야 합니다; 그렇지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 다른 형의 배열에 유니코드 데이터를 추가하려면 `array.frombytes(unicodestring.encode(enc))`를 사용하십시오.

  **index(*value*[, *start*[, *stop*]])**
    *i*가 배열에서 *value*가 처음 나타나는 인덱스가 되는 가장 작은 *i*를 반환합니다. 선택적 인자 *start*와 *stop*을 지정하여 배열의 하위 섹션 안에서 *value*를 검색할 수 있습니다. *value*를 찾을 수 없으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

    버전 3.10에서 변경: 선택적 *start*와 *stop* 매개변수가 추가되었습니다.

  **insert(*index*, *value*, */*)**
    배열의 위치 *index* 앞에 새 항목 *value*를 삽입합니다. 음수 값은 배열의 끝에 상대적인 것으로 취급됩니다.

  **pop(*index=-1*, */*)**
    배열에서 인덱스 *i*에 있는 항목을 제거하고 이를 반환합니다. 선택적 인자의 기본값은 `-1`이므로, 기본적으로 마지막 항목이 제거되고 반환됩니다.

  **remove(*value*, */*)**
    배열에서 *value*가 처음 나타나는 것을 제거합니다.

  **clear()**
    배열에서 모든 항목을 제거합니다.

    버전 3.13에 추가.

  **reverse()**
    배열의 항목 순서를 뒤집습니다.

  **tobytes()**
    배열을 기곗값 배열로 변환하고 바이트열 표현([`tofile()`](#array.array.tofile "array.array.tofile") 메서드로 파일에 기록될 바이트 시퀀스와 같습니다)을 반환합니다.

    버전 3.2에 추가: `tostring()`은 명확하게 하려고 [`tobytes()`](#array.array.tobytes "array.array.tobytes")로 이름을 바꿨습니다.

  **tofile(*f*, */*)**
    모든 항목을 (기곗값으로) [파일 객체](../glossary.md#term-file-object) *f*에 씁니다.

  **tolist()**
    배열을 같은 항목이 있는 일반 리스트로 변환합니다.

  **tounicode()**
    배열을 유니코드 문자열로 변환합니다. 배열은 형 코드가 `'u'` 나 `'w'` 이어야 합니다; 그렇지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 다른 형의 배열로부터 유니코드 문자열을 얻으려면 `array.tobytes().decode(enc)`를 사용하십시오.

배열 객체의 문자열 표현은 `array(typecode, initializer)` 형태를 취합니다. 배열이 비어 있으면 *initializer*가 생략되고, 그렇지 않으면 *typecode*가 `'u'` 나 `'w'` 인 경우 유니코드 문자열이 되고, 그렇지 않으면 숫자 리스트가 됩니다. 문자열 표현은 [`eval()`](../builtins/functions.md#eval "eval")을 사용하여 같은 형과 값을 갖는 배열로 다시 변환될 수 있음이 보장됩니다. 단 `from array import array`를 사용하여 [`array`](#array.array "array.array") 클래스를 임포트 한다고 가정합니다. 변수 `inf` 와 `nan` 도 해당 부동소수점 값을 포함하는 경우 정의해야합니다. 예:

```python
array('l')
array('w', 'hello \u2641')
array('l', [1, 2, 3, 4, 5])
array('d', [1.0, 2.0, 3.14, -inf, nan])
```

더 보기

**모듈 [`struct`](struct.md#module-struct "struct: Interpret bytes as packed binary data.")**
  이질적인(heterogeneous) 바이너리 데이터의 패킹과 언 패킹.

**[NumPy](https://numpy.org/)**
  NumPy 패키지는 다른 배열형을 정의합니다.
