<!-- 원문: https://docs.python.org/3.15/library/marshal.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `marshal` — 내부 파이썬 객체 직렬화

---

이 모듈은 바이너리 형식으로 파이썬 값을 읽고 쓸 수 있는 함수를 포함합니다. 형식은 파이썬에만 국한되지만, 기계 아키텍처 문제에는 독립적입니다 (예를 들어, 파이썬 값을 PC의 파일에 기록하고 파일을 맥으로 보낸 다음, 그곳에서 다시 읽을 수 있습니다). 형식의 세부 사항은 의도적으로 설명하지 않습니다; 파이썬 버전 간에 변경될 수 있습니다 (드물긴 하지만). [[1]](#id2)

이것은 범용 “지속성” 모듈이 아닙니다. 범용 지속성과 RPC 호출을 통한 파이썬 객체의 전송에 대해서는, [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")과 [`shelve`](shelve.md#module-shelve "shelve: Python object persistence.") 모듈을 참조하세요. `marshal` 모듈은 주로 `.pyc` 파일의 파이썬 모듈에 대한 “의사 컴파일된” 코드를 읽고 쓰는 것을 지원하기 위해 존재합니다. 따라서, 파이썬 관리자는 필요할 때 이전 버전과 호환되지 않는 방식으로 마샬 형식을 수정할 수 있는 권리를 갖습니다. 코드 객체의 형식은 형식의 버전이 같더라도 파이썬 버전 간에 호환되지 않습니다. 잘못된 파이썬 버전에서 코드 객체를 역 직렬화하는 것은 정의되지 않은 동작입니다. 파이썬 객체를 직렬화와 역 직렬화 한다면, 대신 `pickle` 모듈을 사용하십시오. 성능은 비슷하고, 버전 독립성이 보장되며, 피클은 마샬보다 훨씬 더 광범위한 객체를 지원합니다.

경고

`marshal` 모듈은 잘못되었거나 악의적으로 구성된 데이터로부터 안전하도록 만들어지지 않았습니다. 신뢰할 수 없거나 인증되지 않은 소스에서 받은 데이터를 역 마샬하지 마십시오.

파일을 읽고 쓰는 함수는 물론 바이트열류 객체에서 작동하는 함수도 있습니다.

모든 파이썬 객체 형이 지원되는 것은 아닙니다. 일반적으로, 이 모듈은 특정 파이썬 실행과 무관한 값을 갖는 객체만 쓰고 읽을 수 있습니다. 다음 형들이 지원됩니다:

- 숫자 형: [`int`](../builtins/functions.md#int "int"), [`bool`](../builtins/functions.md#bool "bool"), [`float`](../builtins/functions.md#float "float"), [`complex`](../builtins/functions.md#complex "complex").
- 문자열([`str`](../builtins/stdtypes.md#str "str"))과 [`bytes`](../builtins/stdtypes.md#bytes "bytes"). [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray")와 같은 [바이트열류 객체](../glossary.md#term-bytes-like-object)는 `bytes`로 마샬됩니다.
- 컨테이너: [`tuple`](../builtins/stdtypes.md#tuple "tuple"), [`list`](../builtins/stdtypes.md#list "list"), [`dict`](../builtins/stdtypes.md#dict "dict"), [`frozendict`](../builtins/stdtypes.md#frozendict "frozendict")([`version`](#marshal.version "marshal.version") 6부터), [`set`](../builtins/stdtypes.md#set "set"), [`frozenset`](../builtins/stdtypes.md#frozenset "frozenset"), [`slice`](../builtins/functions.md#slice "slice")(`version` 5부터). 이들은 그 안에 포함된 값들 자체가 지원되는 경우에만 지원됨을 이해해야 합니다. 재귀적 컨테이너는 `version` 3부터 지원됩니다.
- 싱글톤 [`None`](../builtins/constants.md#None "None"), [`Ellipsis`](../builtins/constants.md#Ellipsis "Ellipsis"), [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration").
- *allow_code*가 참이면, [`코드`](types.md#types.CodeType "types.CodeType") 객체. 버전 의존성에 대한 위의 참고 사항을 참조하세요.

버전 3.4에서 변경:

- 재귀적 리스트, 집합, 딕셔너리의 마샬링을 지원하는 형식 버전 3이 추가되었습니다.
- 짧은 문자열의 효율적인 표현을 지원하는 형식 버전 4가 추가되었습니다.

버전 3.14에서 변경: 슬라이스를 마샬링할 수 있는 형식 버전 5가 추가되었습니다.

버전 3.15에서 변경: [`frozendict`](../builtins/stdtypes.md#frozendict "frozendict")를 마샬링할 수 있는 형식 버전 6이 추가되었습니다.

모듈은 다음 함수를 정의합니다:

**marshal.dump(*value*, *file*, *version=version*, */*, *, *allow_code=True*)**
  열린 파일에 값을 기록합니다. value는 지원되는 형이어야 합니다. 파일은 쓰기 가능한 [바이너리 파일](../glossary.md#term-binary-file) 이어야 합니다.

  value가 지원되지 않는 형이면 (또는 지원되지 않는 형의 객체를 담고 있다면) [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 예외가 발생합니다 — 하지만, 찌꺼기 데이터도 파일에 기록됩니다. [`load()`](#marshal.load "marshal.load")로 객체를 제대로 읽을 수 없습니다. [코드 객체](../reference/datamodel.md#code-objects)는 *allow_code*가 참일 때만 지원됩니다.

  *version* 인자는 `dump`가 사용해야 하는 데이터 형식을 나타냅니다 (아래를 참조하십시오).

  인자 `value`, `version`으로 [감사 이벤트](sys.md#auditing) `marshal.dumps`를 발생시킵니다.

  버전 3.13에서 변경: *allow_code* 매개변수가 추가되었습니다.

**marshal.load(*file*, */*, *, *allow_code=True*)**
  열린 파일에서 하나의 값을 읽고 그것을 반환합니다. 유효한 값을 읽히지 않으면 (예를 들어, 데이터가 다른 파이썬 버전의 호환되지 않는 마샬 형식이라서) [`EOFError`](../builtins/exceptions.md#EOFError "EOFError"), [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 또는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다. [코드 객체](../reference/datamodel.md#code-objects)는 *allow_code*가 참일 때만 지원됩니다. 파일은 읽을 수 있는 [바이너리 파일](../glossary.md#term-binary-file) 이어야 합니다.

  인자 없이 [감사 이벤트](sys.md#auditing) `marshal.load`를 발생시킵니다.

  참고

  지원하지 않는 형을 포함하는 객체가 [`dump()`](#marshal.dump "marshal.dump")로 마샬 되었으면, [`load()`](#marshal.load "marshal.load")는 역 마샬이 불가능한 형을 `None`으로 치환합니다.

  버전 3.10에서 변경: 이 호출은 각 코드 객체에 대해 `code.__new__` 감사 이벤트를 발생시켰습니다. 이제 전체 로드 연산에 대해 하나의 `marshal.load` 이벤트를 발생시킵니다.

  버전 3.13에서 변경: *allow_code* 매개변수가 추가되었습니다.

**marshal.dumps(*value*, *version=version*, */*, *, *allow_code=True*)**
  `dump(value, file)`에 의해 파일에 기록될 바이트열 객체를 반환합니다. value는 지원되는 형이어야 합니다. value가 지원되지 않는 형이면 (또는 지원되지 않는 형의 객체를 담고 있다면) [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 예외를 발생시킵니다. [코드 객체](../reference/datamodel.md#code-objects)는 *allow_code*가 참일 때만 지원됩니다.

  *version* 인자는 `dumps`가 사용해야 하는 데이터 형식을 나타냅니다 (아래를 참조하십시오).

  인자 `value`, `version`으로 [감사 이벤트](sys.md#auditing) `marshal.dumps`를 발생시킵니다.

  버전 3.13에서 변경: *allow_code* 매개변수가 추가되었습니다.

**marshal.loads(*bytes*, */*, *, *allow_code=True*)**
  [바이트열류 객체](../glossary.md#term-bytes-like-object)를 값으로 변환합니다. 유효한 값이 없으면 [`EOFError`](../builtins/exceptions.md#EOFError "EOFError"), [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 또는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다. [코드 객체](../reference/datamodel.md#code-objects)는 *allow_code*가 참일 때만 지원됩니다. 입력의 여분의 바이트는 무시됩니다.

  인자 `bytes`로 [감사 이벤트](sys.md#auditing) `marshal.loads`를 발생시킵니다.

  버전 3.10에서 변경: 이 호출은 각 코드 객체에 대해 `code.__new__` 감사 이벤트를 발생시켰습니다. 이제 전체 로드 연산에 대해 하나의 `marshal.loads` 이벤트를 발생시킵니다.

  버전 3.13에서 변경: *allow_code* 매개변수가 추가되었습니다.

또한, 다음 상수가 정의됩니다:

**marshal.version**
  모듈이 사용하는 형식을 나타냅니다. 버전 0은 역사적인 첫 번째 버전이며, 이후 버전은 새로운 기능을 추가합니다. 일반적으로, 새 버전은 도입될 때 기본값이 됩니다.

  | 버전 | 사용 가능 시점 | 새로운 기능들 |
  | --- | --- | --- |
  | 1 | 파이썬 2.4 | 인턴 된 문자열 공유 |
  | 2 | 파이썬 2.5 | float의 이진 표현 |
  | 3 | 파이썬 3.4 | 객체 인스턴싱과 재귀 지원 |
  | 4 | 파이썬 3.4 | 짧은 문자열의 효율적인 표현 |
  | 5 | 파이썬 3.14 | [`slice`](../builtins/functions.md#slice "slice") 객체 지원 |
  | 6 | 파이썬 3.15 | [`frozendict`](../builtins/stdtypes.md#frozendict "frozendict") 객체 지원 |

각주

[[1](#id1)]

이 모듈의 이름은 (다른 것 중에서도) Modula-3의 설계자가 사용하는 약간의 용어에서 유래합니다. 이들은 자급적(self-contained) 형식으로 데이터를 전달하는 데 “마샬링(marshalling)”이라는 용어를 사용합니다. 엄밀히 말하면, “마샬”은 내부의 어떤 데이터를 외부 형식(예를 들어 RPC 버퍼에)으로 변환하는 것을, “역 마샬”은 그 반대 절차를 뜻합니다.
