<!-- 원문: https://docs.python.org/3.15/library/json.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `json` — JSON 인코더와 디코더

**소스 코드:** [Lib/json/__init__.py](https://github.com/python/cpython/tree/3.15/Lib/json/__init__.py)

---

[**RFC 7159**](https://datatracker.ietf.org/doc/html/rfc7159.html)([**RFC 4627**](https://datatracker.ietf.org/doc/html/rfc4627.html)을 대체합니다)와 [ECMA-404](https://ecma-international.org/publications-and-standards/standards/ecma-404/)로 규정되는 [JSON (JavaScript Object Notation)](https://json.org)은 [JavaScript](https://en.wikipedia.org/wiki/JavaScript) 객체 리터럴 문법에서 영감을 얻은 경량 데이터 교환 형식입니다 (JavaScript [[1]](#rfc-errata)의 엄격한 부분집합은 아닙니다).

참고

파이썬에서 JSON 처리의 맥락에서 “객체(object)”라는 용어는 모호할 수 있습니다. 파이썬의 모든 값은 객체입니다. JSON에서 객체는 파이썬 딕셔너리와 비슷하게 중괄호로 감싼 데이터를 가리킵니다.

경고

신뢰할 수 없는 출처의 JSON 데이터를 구문 분석할 때는 주의하십시오. 악의적인 JSON 문자열은 디코더가 상당한 CPU와 메모리 자원을 소비하게 할 수 있습니다. 구문 분석할 데이터의 크기를 제한하는 것이 좋습니다.

이 모듈은 표준 라이브러리 [`marshal`](marshal.md#module-marshal "marshal: Convert Python objects to streams of bytes and back (with different constraints).")과 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.") 모듈 사용자에게 익숙한 API를 제공합니다.

기본 파이썬 객체 계층 구조 인코딩:

```python
>>> import json
>>> json.dumps(['foo', {'bar': ('baz', None, 1.0, 2)}])
'["foo", {"bar": ["baz", null, 1.0, 2]}]'
>>> print(json.dumps("\"foo\bar"))
"\"foo\bar"
>>> print(json.dumps('\u1234'))
"\u1234"
>>> print(json.dumps('\\'))
"\\"
>>> print(json.dumps({"c": 0, "b": 0, "a": 0}, sort_keys=True))
{"a": 0, "b": 0, "c": 0}
>>> from io import StringIO
>>> io = StringIO()
>>> json.dump(['streaming API'], io)
>>> io.getvalue()
'["streaming API"]'
```

간결한 인코딩:

```python
>>> import json
>>> json.dumps([1, 2, 3, {'4': 5, '6': 7}], separators=(',', ':'))
'[1,2,3,{"4":5,"6":7}]'
```

예쁜 인쇄:

```python
>>> import json
>>> print(json.dumps({'6': 7, '4': 5}, sort_keys=True, indent=4))
{
    "4": 5,
    "6": 7
}
```

JSON 객체 인코딩을 사용자 정의하기:

```python
>>> import json
>>> def custom_json(obj):
...     if isinstance(obj, complex):
...         return {'__complex__': True, 'real': obj.real, 'imag': obj.imag}
...     raise TypeError(f'Cannot serialize object of {type(obj)}')
...
>>> json.dumps(1 + 2j, default=custom_json)
'{"__complex__": true, "real": 1.0, "imag": 2.0}'
```

JSON 디코딩:

```python
>>> import json
>>> json.loads('["foo", {"bar":["baz", null, 1.0, 2]}]')
['foo', {'bar': ['baz', None, 1.0, 2]}]
>>> json.loads('"\\"foo\\bar"')
'"foo\x08ar'
>>> from io import StringIO
>>> io = StringIO('["streaming API"]')
>>> json.load(io)
['streaming API']
```

JSON 객체 디코딩을 사용자 정의하기:

```python
>>> import json
>>> def as_complex(dct):
...     if '__complex__' in dct:
...         return complex(dct['real'], dct['imag'])
...     return dct
...
>>> json.loads('{"__complex__": true, "real": 1, "imag": 2}',
...     object_hook=as_complex)
(1+2j)
>>> import decimal
>>> json.loads('1.1', parse_float=decimal.Decimal)
Decimal('1.1')
>>> json.loads('{"name": "point", "coords": [[1, 2], [3, 4]]}',
...     array_hook=tuple)
{'name': 'point', 'coords': ((1, 2), (3, 4))}
>>> json.loads('{"name": "point", "coords": [1, 2]}',
...     object_pairs_hook=frozendict, array_hook=tuple)
frozendict({'name': 'point', 'coords': (1, 2)})
```

[`JSONEncoder`](#json.JSONEncoder "json.JSONEncoder") 확장하기:

```python
>>> import json
>>> class ComplexEncoder(json.JSONEncoder):
...     def default(self, obj):
...         if isinstance(obj, complex):
...             return [obj.real, obj.imag]
...         # 베이스 클래스의 default 메서드가 TypeError를 발생 시키도록 합니다
...         return super().default(obj)
...
>>> json.dumps(2 + 1j, cls=ComplexEncoder)
'[2.0, 1.0]'
>>> ComplexEncoder().encode(2 + 1j)
'[2.0, 1.0]'
>>> list(ComplexEncoder().iterencode(2 + 1j))
['[2.0', ', 1.0', ']']
```

셸에서 `json`을 사용하여 유효성을 검사하고 예쁘게 인쇄하기:

```shell-session
$ echo '{"json":"obj"}' | python -m json
{
    "json": "obj"
}
$ echo '{1.2:3.4}' | python -m json
Expecting property name enclosed in double quotes: line 1 column 2 (char 1)
```

자세한 설명은 [명령 줄 인터페이스](#json-commandline)를 참조하십시오.

참고

JSON은 [YAML](https://yaml.org/) 1.2의 부분 집합입니다. 이 모듈의 기본 설정(특히 기본 *separators* 값)으로 생성된 JSON은 YAML 1.0과 1.1의 부분 집합이기도 합니다. 따라서 이 모듈을 YAML 직렬화기로 사용할 수도 있습니다.

참고

이 모듈의 인코더와 디코더는 기본적으로 입력과 출력 순서를 유지합니다. 하부 컨테이너에 순서가 없을 때만 순서가 손실됩니다.

## 기본 사용법

**json.dump(*obj*, *fp*, *, *skipkeys=False*, *ensure_ascii=True*, *check_circular=True*, *allow_nan=True*, *cls=None*, *indent=None*, *separators=None*, *default=None*, *sort_keys=False*, *kw*)**
  이 [파이썬-to-JSON 변환표](#py-to-json-table)를 사용하여 *obj*를 JSON 형식 스트림으로 *fp*(`.write()`를 지원하는 [파일류 객체](../glossary.md#term-file-like-object))로 직렬화합니다.

  참고

  [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")과 [`marshal`](marshal.md#module-marshal "marshal: Convert Python objects to streams of bytes and back (with different constraints).")과 달리, JSON은 프레임 프로토콜이 아니므로 같은 *fp*를 사용하여 [`dump()`](#json.dump "json.dump")를 반복 호출하여 여러 객체를 직렬화하려고 하면 잘못된 JSON 파일이 생성됩니다.

  **매개변수:**
    - **obj** ([*object*](../builtins/functions.md#object "object")) – 직렬화될 파이썬 객체.
    - **fp** ([file-like object](../glossary.md#term-file-like-object)) – *obj*가 직렬화될 파일류 객체. `json` 모듈은 항상 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체가 아니라 [`str`](../builtins/stdtypes.md#str "str") 객체를 생성합니다, 따라서 `fp.write()`는 `str` 입력을 지원해야 합니다.
    - **skipkeys** ([*bool*](../builtins/functions.md#bool "bool")) – `True`면, 기본형([`str`](../builtins/stdtypes.md#str "str"), [`int`](../builtins/functions.md#int "int"), [`float`](../builtins/functions.md#float "float"), `bool`, `None`)이 아닌 키는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키는 대신 건너뜁니다. 기본값 `False`.
    - **ensure_ascii** ([*bool*](../builtins/functions.md#bool "bool")) – `True`(기본값)이면, 출력에서 모든 비 ASCII 문자와 인쇄할 수 없는 문자가 이스케이프 됨이 보장됩니다. `False`이면, 이스케이프 해야 하는 문자(따옴표, 역슬래시, 제어 문자 U+0000부터 U+001F까지)를 제외한 모든 문자가 있는 그대로 출력됩니다.
    - **check_circular** ([*bool*](../builtins/functions.md#bool "bool")) – `False`면, 컨테이너형에 대한 순환 참조 검사를 건너뛰고 순환 참조는 [`RecursionError`](../builtins/exceptions.md#RecursionError "RecursionError")를 일으키게 됩니다 (또는 더 나빠질 수 있습니다). 기본값 `True`.
    - **allow_nan** ([*bool*](../builtins/functions.md#bool "bool")) – `False`면, JSON 사양을 엄격히 준수하여, 범위를 벗어난 [`float`](../builtins/functions.md#float "float") 값(`nan`, `inf`, `-inf`)을 직렬화하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 일으킵니다. *allow_nan*이 `True`(기본값)면, JavaScript의 대응 물(`NaN`, `Infinity`, `-Infinity`)이 사용됩니다.
    - **cls** (a [`JSONEncoder`](#json.JSONEncoder "json.JSONEncoder") subclass) – 설정되면, 사용자 정의 데이터형으로 직렬화하기 위해 [`default()`](#json.JSONEncoder.default "json.JSONEncoder.default") 메서드를 재정의한 사용자 정의 JSON 인코더. `None`(기본값)이면, `JSONEncoder`가 사용됩니다.
    - **indent** ([*int*](../builtins/functions.md#int "int") *|* [*str*](../builtins/stdtypes.md#str "str") *|* [*None*](../builtins/constants.md#None "None")) – 양의 정수나 문자열이면, JSON 배열 요소와 객체 멤버가 해당 들여쓰기 수준으로 예쁘게 인쇄됩니다. 양의 정수는 수준마다 그만큼의 스페이스를 들여쓰기합니다; 문자열(가령 `"\t"`)은 각 수준을 들여쓰는 데 사용됩니다. 0, 음수 또는 `""`(빈 문자열)이면, 줄 넘김만 삽입됩니다. `None`(기본값)이면, 줄 넘김이 삽입되지 않습니다.
    - **separators** ([*tuple*](../builtins/stdtypes.md#tuple "tuple") *|* [*None*](../builtins/constants.md#None "None")) – 2-튜플: `(item_separator, key_separator)`. `None` (기본값) 이면, *separators*의 기본값은 *indent*가 `None`이면 `\ (', ', ': ')`이고, 그렇지 않으면 `\ (',', ': ')`입니다. 가장 간결한 JSON 을 얻으려면, `\ (',', ':')`를 지정하여 공백을 제거해야 합니다.
    - **default** ([callable](../glossary.md#term-callable) | None) – 달리 직렬화할 수 없는 객체에 대해 호출되는 함수. 객체의 JSON 인코딩 가능한 버전을 반환하거나 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시켜야 합니다. `None`(기본값)이면, `TypeError`가 발생합니다.
    - **sort_keys** ([*bool*](../builtins/functions.md#bool "bool")) – `True`이면, 딕셔너리가 키로 정렬되어 출력됩니다. 기본값은 `False`.

  참고

  JSON의 키/값 쌍의 키는 항상 [`str`](../builtins/stdtypes.md#str "str") 형입니다. 딕셔너리를 JSON으로 변환하면, 딕셔너리의 모든 키가 문자열로 변환됩니다. 이 결과로, 딕셔너리를 JSON으로 변환한 다음 다시 딕셔너리로 변환하면, 딕셔너리가 원래의 것과 같지 않을 수 있습니다. 즉, x에 문자열이 아닌 키가 있으면 `loads(dumps(x)) != x`입니다. *sort_keys*는 키가 문자열로 변환되기 전에 정렬하므로, 숫자 키는 문자열 표현이 아니라 값으로 정렬됩니다.

  버전 3.2에서 변경: *indent*에 정수뿐만 아니라 문자열을 허용합니다.

  버전 3.4에서 변경: *indent*가 `None`이 아니면, `\ (',', ': ')`를 기본값으로 사용합니다.

  버전 3.6에서 변경: 모든 선택적 매개 변수는 이제 [키워드-전용](../glossary.md#keyword-only-parameter)입니다.

**json.dumps(*obj*, *, *skipkeys=False*, *ensure_ascii=True*, *check_circular=True*, *allow_nan=True*, *cls=None*, *indent=None*, *separators=None*, *default=None*, *sort_keys=False*, *kw*)**
  이 [변환표](#py-to-json-table)를 사용하여 *obj*를 JSON 형식의 [`str`](../builtins/stdtypes.md#str "str")로 직렬화합니다. 인자는 [`dump()`](#json.dump "json.dump")에서와 같은 의미입니다.

**json.load(*fp*, *, *cls=None*, *object_hook=None*, *parse_float=None*, *parse_int=None*, *parse_constant=None*, *object_pairs_hook=None*, *array_hook=None*, *kw*)**
  [JSON-to-파이썬 변환표](#json-to-py-table)를 사용하여 *fp*를 파이썬 객체로 역 직렬화합니다.

  **매개변수:**
    - **fp** ([file-like object](../glossary.md#term-file-like-object)) – 역 직렬화될 JSON 문서를 포함하는 `.read()`를 지원하는 [텍스트 파일](../glossary.md#term-text-file)이나 [바이너리 파일](../glossary.md#term-binary-file).
    - **cls** (a [`JSONDecoder`](#json.JSONDecoder "json.JSONDecoder") subclass) – 설정되면, 사용자 정의 JSON 디코더. `load()`에 대한 추가 키워드 인자는 *cls*의 생성자에 전달됩니다. `None`(기본값)이면, `JSONDecoder`가 사용됩니다.
    - **object_hook** ([callable](../glossary.md#term-callable) | None) – 설정되면, 디코딩된 모든 JSON 객체 리터럴의 결과([`dict`](../builtins/stdtypes.md#dict "dict"))로 호출되는 함수. 이 함수의 반환 값이 `dict` 대신 사용됩니다. 이 기능은 사용자 정의 디코더를 구현하는 데 사용할 수 있습니다, 예를 들어 [JSON-RPC](https://www.jsonrpc.org) 클래스 힌트. 기본값은 `None`.
    - **object_pairs_hook** ([callable](../glossary.md#term-callable) | None) – 설정되면, 쌍의 순서 있는 리스트로 디코딩된 모든 JSON 객체 리터럴의 결과로 호출되는 함수. 이 함수의 반환 값이 [`dict`](../builtins/stdtypes.md#dict "dict") 대신 사용됩니다. 이 기능은 사용자 정의 디코더를 구현하는 데 사용할 수 있습니다. *object_hook*도 설정되면, *object_pairs_hook*이 우선순위를 갖습니다. 기본값은 `None`.
    - **array_hook** ([callable](../glossary.md#term-callable) | None) – 설정되면, 파이썬 리스트로 디코딩된 모든 JSON 배열 리터럴의 결과로 호출되는 함수. 이 함수의 반환 값이 [`list`](../builtins/stdtypes.md#list "list") 대신 사용됩니다. 이 기능은 사용자 정의 디코더를 구현하는 데 사용할 수 있습니다. 기본값은 `None`.
    - **parse_float** ([callable](../glossary.md#term-callable) | None) – 설정되면, 디코딩될 모든 JSON float의 문자열로 호출되는 함수. `None`(기본값)이면, 이것은 `float(num_str)`와 동등합니다. JSON float를 사용자 정의 데이터형으로 구문 분석하는 데 사용될 수 있습니다, 예를 들어 [`decimal.Decimal`](decimal.md#decimal.Decimal "decimal.Decimal").
    - **parse_int** ([callable](../glossary.md#term-callable) | None) – 설정되면, 디코딩될 모든 JSON int의 문자열로 호출되는 함수. `None`(기본값)이면, 이것은 `int(num_str)`와 동등합니다. JSON 정수를 사용자 정의 데이터형으로 구문 분석하는 데 사용될 수 있습니다, 예를 들어 [`float`](../builtins/functions.md#float "float").
    - **parse_constant** ([callable](../glossary.md#term-callable) | None) – 설정되면, 다음과 같은 문자열 중 하나로 호출되는 함수: `'-Infinity'`, `'Infinity'` 또는 `'NaN'`. 잘못된 JSON 숫자를 만날 때 예외를 발생시키는 데 사용할 수 있습니다. 기본값 `None`.

  **예외 발생:**
    - [**JSONDecodeError**](#json.JSONDecodeError "json.JSONDecodeError") – 역 직렬화되는 데이터가 유효한 JSON 문서가 아닐 때.
    - [**UnicodeDecodeError**](../builtins/exceptions.md#UnicodeDecodeError "UnicodeDecodeError") – 역 직렬화되는 데이터에 UTF-8, UTF-16 또는 UTF-32로 인코딩된 데이터가 없을 때.

  버전 3.1에서 변경:

  - 선택적 *object_pairs_hook* 매개 변수가 추가되었습니다.
  - *parse_constant*는 더는 ‘null’, ‘true’, ‘false’에 대해 호출되지 않습니다.

  버전 3.6에서 변경:

  - 모든 선택적 매개 변수는 이제 [키워드-전용](../glossary.md#keyword-only-parameter)입니다.
  - *fp*는 이제 [바이너리 파일](../glossary.md#term-binary-file)이 될 수 있습니다. 입력 인코딩은 UTF-8, UTF-16 또는 UTF-32 여야 합니다.

  버전 3.11에서 변경: [`int()`](../builtins/functions.md#int "int")의 기본 *parse_int*는 이제 서비스 거부 공격을 피하는 데 도움이 되도록 인터프리터의 [정수 문자열 변환 길이 제한](../builtins/stdtypes.md#int-max-str-digits)을 통해 정수 문자열의 최대 길이를 제한합니다.

  버전 3.15에서 변경: 선택적 *array_hook* 매개 변수가 추가되었습니다.

**json.loads(*s*, *, *cls=None*, *object_hook=None*, *parse_float=None*, *parse_int=None*, *parse_constant=None*, *object_pairs_hook=None*, *array_hook=None*, *kw*)**
  [`load()`](#json.load "json.load")와 동일하지만, 파일류 객체를 역 질렬화하는 대신, 이 [변환표](#json-to-py-table)를 사용하여 *s*(JSON 문서를 포함하는 [`str`](../builtins/stdtypes.md#str "str"), [`bytes`](../builtins/stdtypes.md#bytes "bytes") 또는 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 인스턴스)를 파이썬 객체로 역 직렬화합니다.

  버전 3.6에서 변경: *s*는 이제 [`bytes`](../builtins/stdtypes.md#bytes "bytes")나 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 형일 수 있습니다. 입력 인코딩은 UTF-8, UTF-16 또는 UTF-32 여야 합니다.

  버전 3.9에서 변경: 키워드 인자 *encoding*이 제거되었습니다.

## 인코더와 디코더

**class json.JSONDecoder(*, *object_hook=None*, *parse_float=None*, *parse_int=None*, *parse_constant=None*, *strict=True*, *object_pairs_hook=None*, *array_hook=None*)**
  간단한 JSON 디코더.

  기본적으로 디코딩할 때 다음과 같은 변환을 수행합니다:

  | JSON | 파이썬 |
  | --- | --- |
  | 오브젝트(object) | dict |
  | 배열(array) | list |
  | 문자열(string) | str |
  | 숫자 (정수) | int |
  | 숫자 (실수) | float |
  | true | True |
  | false | False |
  | null | None |

  또한, `NaN`, `Infinity` 및 `-Infinity`를 해당 `float` 값으로 이해합니다. 이 값은 JSON 명세에 속하지 않습니다.

  *object_hook*은 지정되면, 모든 JSON 오브젝트의 디코딩된 결과로 호출될 선택적 함수이고, 반환 값을 주어진 [`dict`](../builtins/stdtypes.md#dict "dict") 대신 사용합니다. 사용자 정의 역 직렬화를 제공하는 데 사용할 수 있습니다 (예를 들어, [JSON-RPC](https://www.jsonrpc.org) 클래스 힌팅을 지원하기 위해).

  *object_pairs_hook*은 모든 JSON 오브젝트가 쌍의 순서 있는 목록으로 디코딩된 결과로 호출될 선택적 함수입니다. [`dict`](../builtins/stdtypes.md#dict "dict") 대신 *object_pairs_hook*의 반환 값이 사용됩니다. 이 기능은 사용자 정의 디코더를 구현하는 데 사용할 수 있습니다. *object_hook*도 정의되어 있으면, *object_pairs_hook*이 우선순위를 갖습니다.

  버전 3.1에서 변경: *object_pairs_hook*에 대한 지원이 추가되었습니다.

  *array_hook*은 리스트로 디코딩된 모든 JSON 배열의 결과로 호출되는 선택적 함수입니다. *array_hook*의 반환 값이 [`list`](../builtins/stdtypes.md#list "list") 대신 사용됩니다. 이 기능은 사용자 정의 디코더를 구현하는 데 사용할 수 있습니다.

  버전 3.15에서 변경: *array_hook*에 대한 지원이 추가되었습니다.

  *parse_float*는 디코딩될 모든 JSON float의 문자열로 호출될 선택적 함수입니다. 기본적으로, 이것은 `float(num_str)`와 동등합니다. JSON float에 대해 다른 데이터형이나 구문 분석기를 사용하고자 할 때 사용될 수 있습니다 (예를 들어, [`decimal.Decimal`](decimal.md#decimal.Decimal "decimal.Decimal")).

  *parse_int*는 디코딩될 모든 JSON int의 문자열로 호출될 선택적 함수입니다. 기본적으로 이것은 `int(num_str)`와 동등합니다. JSON 정수에 대해 다른 데이터형이나 구문 분석기를 사용하고자 할 때 사용될 수 있습니다 (예를 들어 [`float`](../builtins/functions.md#float "float")).

  *parse_constant*는 다음과 같은 문자열 중 하나로 호출될 선택적 함수입니다: `'-Infinity'`, `'Infinity'`, `'NaN'`. 잘못된 JSON 숫자를 만날 때 예외를 발생시키는 데 사용할 수 있습니다.

  *strict*가 거짓이면 (`True`가 기본값입니다), 문자열 안에 제어 문자가 허용됩니다. 이 문맥에서 제어 문자는 0–31 범위의 문자 코드를 가진 것들인데, `'\t'` (탭), `'\n'`, `'\r'` 및 `'\0'`을 포함합니다.

  역 직렬화되는 데이터가 유효한 JSON 문서가 아니면, [`JSONDecodeError`](#json.JSONDecodeError "json.JSONDecodeError")가 발생합니다.

  버전 3.6에서 변경: 모든 매개 변수가 이제 [키워드-전용](../glossary.md#keyword-only-parameter)입니다.

  **decode(*s*)**
    *s*(JSON 문서가 포함된 [`str`](../builtins/stdtypes.md#str "str") 인스턴스)의 파이썬 표현을 반환합니다.

    주어진 JSON 문서가 유효하지 않으면 [`JSONDecodeError`](#json.JSONDecodeError "json.JSONDecodeError")가 발생합니다.

  **raw_decode(*s*)**
    *s*(JSON 문서로 시작하는 [`str`](../builtins/stdtypes.md#str "str"))에서 JSON 문서를 디코딩하고, 파이썬 표현과 문서가 끝난 *s*에서의 인덱스로 구성된 2-튜플을 반환합니다.

    끝에 여분의 데이터가 있을 수 있는 문자열에서 JSON 문서를 디코딩하는 데 사용할 수 있습니다.

**class json.JSONEncoder(*, *skipkeys=False*, *ensure_ascii=True*, *check_circular=True*, *allow_nan=True*, *sort_keys=False*, *indent=None*, *separators=None*, *default=None*)**
  파이썬 데이터 구조를 위한 확장 가능한 JSON 인코더

  기본적으로 다음 객체와 형을 지원합니다.:

  | 파이썬 | JSON |
  | --- | --- |
  | dict, frozendict | 오브젝트(object) |
  | list, tuple | 배열(array) |
  | str | 문자열(string) |
  | int, float, int와 float에서 파생된 열거형 | 숫자(number) |
  | True | true |
  | False | false |
  | None | null |

  버전 3.4에서 변경: int와 float 파생 Enum 클래스에 대한 지원이 추가되었습니다.

  버전 3.15에서 변경: [`frozendict`](../builtins/stdtypes.md#frozendict "frozendict")에 대한 지원이 추가되었습니다.

  다른 객체를 인식하도록 확장하려면, 서브 클래스를 만들고, 가능하면 `o`에 대한 직렬화 가능 객체를 반환하고, 그렇지 않으면 ([`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키기 위해) 슈퍼 클래스 구현을 호출하는 다른 메서드로 [`default()`](#json.JSONEncoder.default "json.JSONEncoder.default") 메서드를 구현합니다.

  *skipkeys*가 거짓(기본값)이면, [`str`](../builtins/stdtypes.md#str "str"), [`int`](../builtins/functions.md#int "int"), [`float`](../builtins/functions.md#float "float"), [`bool`](../builtins/functions.md#bool "bool") 또는 `None`이 아닌 키를 인코딩하려고 시도할 때 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다. *skipkeys*가 참이면 이러한 항목은 단순히 건너뜁니다.

  *ensure_ascii*가 참(기본값)이면, 출력에서 모든 비 ASCII 문자와 인쇄할 수 없는 문자가 이스케이프 됨이 보장됩니다. *ensure_ascii*가 거짓이면, 이스케이프 해야 하는 문자(따옴표, 역슬래시, 제어 문자 U+0000부터 U+001F까지)를 제외한 모든 문자가 있는 그대로 출력됩니다.

  *check_circular*가 참(기본값)이면, 리스트, 딕셔너리 및 사용자 정의 객체는 무한 재귀 ([`RecursionError`](../builtins/exceptions.md#RecursionError "RecursionError")를 유발할 수 있습니다)를 방지하기 위해 인코딩 중에 순환 참조를 검사합니다. 그렇지 않으면, 그러한 검사가 수행되지 않습니다.

  *allow_nan*이 참(기본값)이면, `NaN`, `Infinity` 및 `-Infinity`는 그 자체로 인코딩됩니다. 이 동작은 JSON 사양을 따르지 않지만, 대부분의 JavaScript 기반 인코더 및 디코더와 일치합니다. 그렇지 않으면, 그러한 float를 인코딩하는 것은 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 됩니다.

  *sort_keys*가 참(기본값: `False`)이면, 딕셔너리의 출력이 키로 정렬됩니다; JSON 직렬화를 이전과 비교할 수 있도록 해서 회귀 테스트에 유용합니다.

  *indent*가 음이 아닌 정수나 문자열이면, JSON 배열 요소와 오브젝트 멤버가 해당 들여쓰기 수준으로 예쁘게 인쇄됩니다. 0, 음수 또는 `""`의 들여쓰기 수준은 줄 넘김만 삽입합니다. `None`(기본값)은 가장 간결한(compact) 표현을 선택합니다. 양의 정수 indent를 사용하면, 수준 당 그만큼의 스페이스로 들여쓰기합니다. *indent*가 문자열이면 (가령 `"\t"`), 각 수준을 들려 쓰는 데 그 문자열을 사용합니다.

  버전 3.2에서 변경: *indent*에 정수뿐만 아니라 문자열을 허용합니다.

  지정되면, *separators*는 `(item_separator, key_separator)` 튜플이어야 합니다. 기본값은 *indent*가 `None`이면 `\ (', ', ': ')`이고, 그렇지 않으면 `\ (',', ': ')`입니다. 가장 간결한 JSON 표현을 얻으려면, `\ (',', ':')`를 지정하여 공백을 제거해야 합니다.

  버전 3.4에서 변경: *indent*가 `None`이 아니면, `\ (',', ': ')`를 기본값으로 사용합니다.

  지정되면, *default*는 달리 직렬화할 수 없는 객체에 대해 호출되는 함수여야 합니다. 객체의 JSON 인코딩 가능한 버전을 반환하거나 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시켜야 합니다. 지정하지 않으면, `TypeError`가 발생합니다.

  버전 3.6에서 변경: 모든 매개 변수가 이제 [키워드-전용](../glossary.md#keyword-only-parameter)입니다.

  **default(*o*)**
    *o*의 직렬화 가능 객체를 반환하거나 ([`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키기 위해서) 베이스 구현을 호출하도록 서브 클래스에 이 메서드를 구현하십시오.

    예를 들어, 임의의 이터레이터를 지원하려면, 다음과 같이 [`default()`](#json.JSONEncoder.default "json.JSONEncoder.default")를 구현할 수 있습니다:

    ```python
    def default(self, o):
       try:
           iterable = iter(o)
       except TypeError:
           pass
       else:
           return list(iterable)
       # 베이스 클래스의 default 메서드가 TypeError를 발생시키도록 합시다
       return super().default(o)
    ```

  **encode(*o*)**
    파이썬 데이터 구조 *o*의 JSON 문자열 표현을 반환합니다. 예를 들면:

    ```python
    >>> json.JSONEncoder().encode({"foo": ["bar", "baz"]})
    '{"foo": ["bar", "baz"]}'
    ```

  **iterencode(*o*)**
    주어진 객체 *o*를 인코딩하고, 준비될 때마다 각 문자열 표현을 산출(yield)합니다. 예를 들면:

    ```python
    for chunk in json.JSONEncoder().iterencode(bigobject):
        mysocket.write(chunk)
    ```

## 예외

**exception json.JSONDecodeError(*msg*, *doc*, *pos*)**
  다음 추가 어트리뷰트가 있는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")의 서브 클래스:

  **msg**
    형식 없는 에러 메시지.

  **doc**
    구문 분석 중인 JSON 문서.

  **pos**
    구문 분석에 실패한 위치의 시작 부분을 나타내는 *doc*의 인덱스.

  **lineno**
    *pos*에 해당하는 줄.

  **colno**
    *pos*에 해당하는 열.

  버전 3.5에 추가.

## 표준 준수와 상호 운용성

JSON 형식은 [**RFC 7159**](https://datatracker.ietf.org/doc/html/rfc7159.html)와 [ECMA-404](https://ecma-international.org/publications-and-standards/standards/ecma-404/)에 의해 지정됩니다. 이 절에서는 이 모듈의 RFC 준수 수준에 대해 자세히 설명합니다. 단순화를 위해, [`JSONEncoder`](#json.JSONEncoder "json.JSONEncoder") 및 [`JSONDecoder`](#json.JSONDecoder "json.JSONDecoder") 서브 클래스와 명시적으로 언급되지 않은 매개 변수는 고려되지 않습니다.

유효한 JavaScript이지만 유효한 JSON이 아닌 확장을 구현함으로써, 이 모듈은 엄격한 방식으로 RFC를 준수하지는 않습니다. 특히:

- 무한대와 NaN 숫자 값이 받아들여지고 출력됩니다;
- 오브젝트 내에서 반복되는 이름이 허용되고, 마지막 이름-값 쌍의 값만 사용됩니다.

RFC가 RFC를 준수하는 구문 분석기가 RFC를 준수하지 않는 입력 텍스트를 받아들이도록 허용하기 때문에, 이 모듈의 역 직렬화기는 기본 설정에서 기술적으로 RFC를 준수합니다.

### 문자 인코딩

RFC는 UTF-8, UTF-16 또는 UTF-32를 사용하여 JSON을 표현할 것을 요구하고, 최대 상호 운용성을 위해 권장되는 기본값은 UTF-8입니다.

RFC에서 요구하지는 않지만 허용하는 대로, 이 모듈의 직렬화기는 기본적으로 *ensure_ascii=True*를 설정하므로, 결과 문자열이 인쇄할 수 있는 ASCII 문자만 포함하도록 출력을 이스케이프 합니다.

*ensure_ascii* 매개 변수 외에도, 이 모듈은 파이썬 객체와 [`유니코드 문자열`](../builtins/stdtypes.md#str "str") 사이의 변환으로 엄격하게 정의되어 있으므로, 문자 인코딩 문제를 직접 다루지 않습니다.

RFC는 JSON 텍스트의 시작 부분에 바이트 순서 표시(BOM)를 추가하는 것을 금지하고 있으며, 이 모듈의 직렬화기는 BOM을 출력에 추가하지 않습니다. RFC는 JSON 역 직렬화기가 입력에서 초기 BOM을 무시하는 것을 허용하지만 요구하지는 않습니다. 이 모듈의 역 직렬화기는 초기 BOM이 있을 때 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

RFC는 유효한 유니코드 문자에 해당하지 않는 바이트 시퀀스(예를 들어, 쌍을 이루지 않은 UTF-16 대리 코드(unpaired UTF-16 surrogates))가 포함된 JSON 문자열을 명시적으로 금지하지 않지만, 상호 운용성 문제를 일으킬 수 있다고 지적하고 있습니다. 기본적으로, 이 모듈은 이러한 시퀀스의 코드 포인트를 받아들이고 (원래 [`str`](../builtins/stdtypes.md#str "str")에 있을 때) 출력합니다.

### 무한대와 NaN 숫자 값

RFC는 무한대나 NaN 숫자 값의 표현을 허용하지 않습니다. 그런데도, 기본적으로, 이 모듈은 유효한 JSON 숫자 리터럴 값인 것처럼 `Infinity`, `-Infinity` 및 `NaN`을 받아들이고 출력합니다:

```python
>>> # 이 호출 중 어느 것도 예외를 발생시키지 않지만, 결과는 유효한 JSON이 아닙니다
>>> json.dumps(float('-inf'))
'-Infinity'
>>> json.dumps(float('nan'))
'NaN'
>>> # 역 직렬화 때도 마찬가지입니다
>>> json.loads('-Infinity')
-inf
>>> json.loads('NaN')
nan
```

직렬화기에서, *allow_nan* 매개 변수를 사용하여 이 동작을 변경할 수 있습니다. 역 직렬화기에서, *parse_constant* 매개 변수를 사용하여 이 동작을 변경할 수 있습니다.

### 오브젝트 내에서 반복된 이름

RFC는 JSON 오브젝트 내에서 이름이 고유해야 한다고 지정하지만, JSON 오브젝트 내에서 반복되는 이름을 처리하는 방법을 지정하지는 않습니다. 기본적으로, 이 모듈은 예외를 발생시키지 않습니다; 대신, 주어진 이름에 대한 마지막 이름-값 쌍을 제외한 모든 것을 무시합니다:

```python
>>> weird_json = '{"x": 1, "x": 2, "x": 3}'
>>> json.loads(weird_json)
{'x': 3}
```

*object_pairs_hook* 매개 변수는 이 동작을 변경하는 데 사용할 수 있습니다.

### 오브젝트나 배열이 아닌 최상윗값

폐지된 [**RFC 4627**](https://datatracker.ietf.org/doc/html/rfc4627.html)에 의해 지정된 이전 버전의 JSON은 JSON 텍스트의 최상윗값이 JSON 오브젝트나 배열(파이썬 [`dict`](../builtins/stdtypes.md#dict "dict")나 [`list`](../builtins/stdtypes.md#list "list"))이어야 하고, JSON null, 불리언, 숫자 또는 문자열 값이 될 수 없다고 요구합니다. [**RFC 7159**](https://datatracker.ietf.org/doc/html/rfc7159.html)는 그 제한을 제거했으며, 이 모듈은 직렬화기와 역 직렬화기에서 이러한 제한을 구현하지 않으며, 그런 적도 없습니다.

이와 관계없이, 최대한의 상호 운용성을 위해, 여러분은 자발적으로 제한을 준수하기를 원할 수 있습니다.

### 구현 제약 사항

일부 JSON 역 직렬화기 구현은 다음과 같은 것들에 대한 제한을 설정할 수 있습니다:

- 받아들인 JSON 텍스트의 크기
- JSON 오브젝트와 배열의 최대 중첩 수준
- JSON 숫자의 범위와 정밀도
- JSON 문자열의 내용과 최대 길이

이 모듈은 관련 파이썬 데이터형 자체나 파이썬 인터프리터 자체의 한계 외에는 어떤 제한도 가하지 않습니다.

JSON으로 직렬화할 때, 여러분의 JSON을 사용할 응용 프로그램에 있는 이러한 제한 사항에 주의하십시오. 특히, JSON 숫자가 IEEE 754 배정도 숫자로 역 직렬화되는 것이 일반적이고, 그래서 그 표현의 범위와 정밀도 제한이 적용됩니다. 이것은 매우 큰 규모의 파이썬 [`int`](../builtins/functions.md#int "int") 값을 직렬화하거나, [`decimal.Decimal`](decimal.md#decimal.Decimal "decimal.Decimal")과 같은 “색다른” 숫자 형의 인스턴스를 직렬화할 때 특히 중요합니다.

## 명령 줄 인터페이스

**소스 코드:** [Lib/json/tool.py](https://github.com/python/cpython/tree/3.15/Lib/json/tool.py)

---

`json` 모듈은 `python -m json`을 통해 스크립트로 호출하여 JSON 객체의 유효성을 검사하고 예쁘게 인쇄할 수 있습니다. `json.tool` 서브 모듈이 이 인터페이스를 구현합니다.

선택적 `infile`과 `outfile` 인자가 지정되지 않으면, 각각 [`sys.stdin`](sys.md#sys.stdin "sys.stdin")과 [`sys.stdout`](sys.md#sys.stdout "sys.stdout")이 사용됩니다:

```shell-session
$ echo '{"json": "obj"}' | python -m json
{
    "json": "obj"
}
$ echo '{1.2:3.4}' | python -m json
Expecting property name enclosed in double quotes: line 1 column 2 (char 1)
```

버전 3.5에서 변경: 출력은 이제 입력과 같은 순서입니다. 딕셔너리의 출력을 키에 대해 알파벳 순으로 정렬하려면 [`--sort-keys`](#cmdoption-json-sort-keys) 옵션을 사용하십시오.

버전 3.14에서 변경: 이제 `json` 모듈을 `python -m json`으로 직접 실행할 수 있습니다. 과거 호환성을 위해, CLI를 `python -m json.tool`로 호출하는 것도 계속 지원됩니다.

### 명령 줄 옵션

**infile**
  유효성을 검사하거나 예쁘게 인쇄할 JSON 파일:

  ```shell-session
  $ python -m json mp_films.json
  [
      {
          "title": "And Now for Something Completely Different",
          "year": 1971
      },
      {
          "title": "Monty Python and the Holy Grail",
          "year": 1975
      }
  ]
  ```

  *infile*이 지정되지 않으면, [`sys.stdin`](sys.md#sys.stdin "sys.stdin")에서 읽습니다.

**outfile**
  *infile*의 출력을 지정된 *outfile*에 씁니다. 그렇지 않으면, [`sys.stdout`](sys.md#sys.stdout "sys.stdout")에 씁니다.

**--sort-keys**
  딕셔너리의 출력을 키에 대해 알파벳 순으로 정렬합니다.

  버전 3.5에 추가.

**--no-ensure-ascii**
  비 ASCII 문자의 이스케이프를 비활성화합니다. 자세한 내용은 [`json.dumps()`](#json.dumps "json.dumps")를 참조하십시오.

  버전 3.9에 추가.

**--json-lines**
  모든 입력 행을 별도의 JSON 객체로 구문 분석합니다.

  버전 3.8에 추가.

**--indent, --tab, --no-indent, --compact**
  공백 제어를 위한 상호 배타적 옵션.

  버전 3.9에 추가.

**-h, --help**
  도움말 메시지를 표시합니다.

각주

[[1](#id1)]

[the errata for RFC 7159](https://www.rfc-editor.org/errata_search.php?rfc=7159)에서 언급했듯이, JSON은 문자열에 U+2028(LINE SEPARATOR)과 U+2029(PARAGRAPH SEPARATOR) 문자를 허용하지만, JavaScript(ECMAScript Edition 5.1 기준)는 허용하지 않습니다.
