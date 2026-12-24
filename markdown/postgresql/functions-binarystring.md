<!-- 원문: https://www.postgresql.org/docs/19/functions-binarystring.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.5. 이진 문자열 함수와 연산자 {#FUNCTIONS-BINARYSTRING}

이 절에서는 바이너리 문자열, 즉 `bytea` 타입의 값을 검사하고 조작하는 함수와 연산자를 설명합니다. 이 가운데 다수는 목적과 구문 면에서 앞 절에서 설명한 텍스트 문자열 함수와 동등합니다.

SQL은 인수를 구분하는 데 쉼표 대신 키워드를 사용하는 몇 가지 문자열 함수를 정의합니다. 자세한 내용은 [표 9.11](#FUNCTIONS-BINARYSTRING-SQL)에 있습니다. PostgreSQL은 일반적인 함수 호출 구문을 사용하는 버전의 함수도 제공합니다([표 9.12](#FUNCTIONS-BINARYSTRING-OTHER) 참고).

<a id="FUNCTIONS-BINARYSTRING-SQL"></a>**표 9.11. SQL 바이너리 문자열 함수와 연산자**

| 함수/연산자<br>설명<br>예 |
| --- |
| `bytea || bytea` → `bytea`<br>두 바이너리 문자열을 연결합니다.<br>`'\x123456'::bytea || '\x789a00bcde'::bytea` → `\x123456789a00bcde` |
| `bit_length ( bytea )` → `integer`<br>바이너리 문자열의 비트 수를 반환합니다(`octet_length`의 8배).<br>`bit_length('\x123456'::bytea)` → `24` |
| `btrim ( bytes bytea, bytesremoved bytea )` → `bytea`<br>`bytes`의 시작과 끝에서 `bytesremoved`에 나타나는 바이트만으로 이루어진 가장 긴 문자열을 제거합니다.<br>`btrim('\x1234567890'::bytea, '\x9012'::bytea)` → `\x345678` |
| `ltrim ( bytes bytea, bytesremoved bytea )` → `bytea`<br>`bytes`의 시작에서 `bytesremoved`에 나타나는 바이트만으로 이루어진 가장 긴 문자열을 제거합니다.<br>`ltrim('\x1234567890'::bytea, '\x9012'::bytea)` → `\x34567890` |
| `octet_length ( bytea )` → `integer`<br>바이너리 문자열의 바이트 수를 반환합니다.<br>`octet_length('\x123456'::bytea)` → `3` |
| `overlay ( bytes bytea PLACING newsubstring bytea FROM start integer [ FOR count integer ] )` → `bytea`<br>`bytes`에서 `start`번째 바이트부터 `count`개의 바이트에 해당하는 부분 문자열을 `newsubstring`으로 바꿉니다. `count`를 생략하면 기본값은 `newsubstring`의 길이입니다.<br>`overlay('\x1234567890'::bytea PLACING '\002\003'::bytea FROM 2 FOR 3)` → `\x12020390` |
| `position ( substring bytea IN bytes bytea )` → `integer`<br>지정한 `substring`이 `bytes` 안에서 처음 시작하는 인덱스를 반환하고, 없으면 0을 반환합니다.<br>`position('\x5678'::bytea IN '\x1234567890'::bytea)` → `3` |
| `rtrim ( bytes bytea, bytesremoved bytea )` → `bytea`<br>`bytes`의 끝에서 `bytesremoved`에 나타나는 바이트만으로 이루어진 가장 긴 문자열을 제거합니다.<br>`rtrim('\x1234567890'::bytea, '\x9012'::bytea)` → `\x12345678` |
| `substring ( bytes bytea [ FROM start integer ] [ FOR count integer ] )` → `bytea`<br>`bytes`의 부분 문자열을 추출합니다. `start`를 지정하면 그 번째 바이트부터 시작하고, `count`를 지정하면 그 개수의 바이트 뒤에서 멈춥니다. `start`와 `count` 가운데 하나 이상을 제공해야 합니다.<br>`substring('\x1234567890'::bytea FROM 3 FOR 2)` → `\x5678` |
| `trim ( [ LEADING | TRAILING | BOTH ] bytesremoved bytea FROM bytes bytea )` → `bytea`<br>`bytes`의 시작, 끝 또는 양쪽 끝(`BOTH`가 기본값)에서 `bytesremoved`에 나타나는 바이트만으로 이루어진 가장 긴 문자열을 제거합니다.<br>`trim('\x9012'::bytea from '\x1234567890'::bytea)` → `\x345678` |
| `trim ( [ LEADING | TRAILING | BOTH ] [ FROM ] bytes bytea, bytesremoved bytea )` → `bytea`<br>이는 `trim()`의 비표준 구문입니다.<br>`trim(both from '\x1234567890'::bytea, '\x9012'::bytea)` → `\x345678` |

추가 바이너리 문자열 조작 함수를 사용할 수 있으며 [표 9.12](#FUNCTIONS-BINARYSTRING-OTHER)에 나열되어 있습니다. 이 가운데 일부는 [표 9.11](#FUNCTIONS-BINARYSTRING-SQL)에 나열된 SQL 표준 문자열 함수를 구현하기 위해 내부적으로 사용됩니다.

<a id="FUNCTIONS-BINARYSTRING-OTHER"></a>**표 9.12. 기타 바이너리 문자열 함수**

| 함수<br>설명<br>예 |
| --- |
| `bit_count ( bytes bytea )` → `bigint`<br>바이너리 문자열에서 설정된 비트의 수를 반환합니다("popcount"라고도 함).<br>`bit_count('\x1234567890'::bytea)` → `15` |
| `crc32 ( bytea )` → `bigint`<br>바이너리 문자열의 CRC-32 값을 계산합니다.<br>`crc32('abc'::bytea)` → `891568578` |
| `crc32c ( bytea )` → `bigint`<br>바이너리 문자열의 CRC-32C 값을 계산합니다.<br>`crc32c('abc'::bytea)` → `910901175` |
| `get_bit ( bytes bytea, n bigint )` → `integer`<br>바이너리 문자열에서 [n번째](#FUNCTIONS-ZEROBASED-NOTE) 비트를 추출합니다.<br>`get_bit('\x1234567890'::bytea, 30)` → `1` |
| `get_byte ( bytes bytea, n integer )` → `integer`<br>바이너리 문자열에서 [n번째](#FUNCTIONS-ZEROBASED-NOTE) 바이트를 추출합니다.<br>`get_byte('\x1234567890'::bytea, 4)` → `144` |
| `length ( bytea )` → `integer`<br>바이너리 문자열의 바이트 수를 반환합니다.<br>`length('\x1234567890'::bytea)` → `5` |
| `length ( bytes bytea, encoding name )` → `integer`<br>바이너리 문자열이 주어진 `encoding`으로 된 텍스트라고 가정하고 문자 수를 반환합니다.<br>`length('jose'::bytea, 'UTF8')` → `4` |
| `md5 ( bytea )` → `text`<br>바이너리 문자열의 MD5 [해시](#FUNCTIONS-HASH-NOTE)를 계산하고 결과를 16진수로 씁니다.<br>`md5('Th\000omas'::bytea)` → `8ab2d3c9689aaf18​b4958c334c82d8b1` |
| `reverse ( bytea )` → `bytea`<br>바이너리 문자열에서 바이트의 순서를 뒤집습니다.<br>`reverse('\xabcd'::bytea)` → `\xcdab` |
| `set_bit ( bytes bytea, n bigint, newvalue integer )` → `bytea`<br>바이너리 문자열의 [n번째](#FUNCTIONS-ZEROBASED-NOTE) 비트를 `newvalue`로 설정합니다.<br>`set_bit('\x1234567890'::bytea, 30, 0)` → `\x1234563890` |
| `set_byte ( bytes bytea, n integer, newvalue integer )` → `bytea`<br>바이너리 문자열의 [n번째](#FUNCTIONS-ZEROBASED-NOTE) 바이트를 `newvalue`로 설정합니다.<br>`set_byte('\x1234567890'::bytea, 4, 64)` → `\x1234567840` |
| `sha224 ( bytea )` → `bytea`<br>바이너리 문자열의 SHA-224 [해시](#FUNCTIONS-HASH-NOTE)를 계산합니다.<br>`sha224('abc'::bytea)` → `\x23097d223405d8228642a477bda2​55b32aadbce4bda0b3f7e36c9da7` |
| `sha256 ( bytea )` → `bytea`<br>바이너리 문자열의 SHA-256 [해시](#FUNCTIONS-HASH-NOTE)를 계산합니다.<br>`sha256('abc'::bytea)` → `\xba7816bf8f01cfea414140de5dae2223​b00361a396177a9cb410ff61f20015ad` |
| `sha384 ( bytea )` → `bytea`<br>바이너리 문자열의 SHA-384 [해시](#FUNCTIONS-HASH-NOTE)를 계산합니다.<br>`sha384('abc'::bytea)` → `\xcb00753f45a35e8bb5a03d699ac65007​272c32ab0eded1631a8b605a43ff5bed​8086072ba1e7cc2358baeca134c825a7` |
| `sha512 ( bytea )` → `bytea`<br>바이너리 문자열의 SHA-512 [해시](#FUNCTIONS-HASH-NOTE)를 계산합니다.<br>`sha512('abc'::bytea)` → `\xddaf35a193617abacc417349ae204131​12e6fa4e89a97ea20a9eeee64b55d39a​2192992a274fc1a836ba3c23a3feebbd​454d4423643ce80e2a9ac94fa54ca49f` |
| `substr ( bytes bytea, start integer [, count integer ] )` → `bytea`<br>`bytes`의 `start`번째 바이트부터 시작하고, `count`를 지정하면 그 개수의 바이트만큼 이어지는 부분 문자열을 추출합니다. (`substring(bytes from start for count)`와 같습니다.)<br>`substr('\x1234567890'::bytea, 3, 2)` → `\x5678` |

<a id="FUNCTIONS-ZEROBASED-NOTE"></a>`get_byte`와 `set_byte` 함수는 바이너리 문자열의 첫 번째 바이트를 바이트 0으로 번호를 매깁니다. `get_bit`와 `set_bit` 함수는 각 바이트 안에서 오른쪽부터 비트의 번호를 매깁니다. 예를 들어 비트 0은 첫 번째 바이트의 최하위 비트이고, 비트 15는 두 번째 바이트의 최상위 비트입니다.

<a id="FUNCTIONS-HASH-NOTE"></a>역사적인 이유로 `md5` 함수는 16진수로 인코딩된 `text` 타입의 값을 반환하지만, SHA-2 함수는 `bytea` 타입을 반환합니다. 둘 사이를 변환하려면 [`encode`](#FUNCTION-ENCODE)와 [`decode`](#FUNCTION-DECODE) 함수를 사용하세요. 예를 들어 16진수로 인코딩된 텍스트 표현을 얻으려면 `encode(sha256('abc'), 'hex')`를, `bytea` 값을 얻으려면 `decode(md5('abc'), 'hex')`를 씁니다.

서로 다른 문자 집합(인코딩) 사이에서 문자열을 변환하고 임의의 바이너리 데이터를 텍스트 형식으로 표현하는 함수가 [표 9.13](#FUNCTIONS-BINARYSTRING-CONVERSIONS)에 나와 있습니다. 이 함수들에서 `text` 타입의 인수나 결과는 데이터베이스의 기본 인코딩으로 표현되고, `bytea` 타입의 인수나 결과는 다른 인수로 이름을 지정한 인코딩으로 되어 있습니다.

<a id="FUNCTIONS-BINARYSTRING-CONVERSIONS"></a>**표 9.13. 텍스트/바이너리 문자열 변환 함수**

| 함수<br>설명<br>예 |
| --- |
| `convert ( bytes bytea, src_encoding name, dest_encoding name )` → `bytea`<br>인코딩 `src_encoding`의 텍스트를 나타내는 바이너리 문자열을 인코딩 `dest_encoding`의 바이너리 문자열로 변환합니다(사용 가능한 변환은 [23.3.4절](multibyte.md#MULTIBYTE-CONVERSIONS-SUPPORTED) 참고).<br>`convert('text_in_utf8', 'UTF8', 'LATIN1')` → `\x746578745f696e5f75746638` |
| `convert_from ( bytes bytea, src_encoding name )` → `text`<br>인코딩 `src_encoding`의 텍스트를 나타내는 바이너리 문자열을 데이터베이스 인코딩의 `text`로 변환합니다(사용 가능한 변환은 [23.3.4절](multibyte.md#MULTIBYTE-CONVERSIONS-SUPPORTED) 참고).<br>`convert_from('text_in_utf8', 'UTF8')` → `text_in_utf8` |
| `convert_to ( string text, dest_encoding name )` → `bytea`<br>(데이터베이스 인코딩의) `text` 문자열을 인코딩 `dest_encoding`으로 인코딩된 바이너리 문자열로 변환합니다(사용 가능한 변환은 [23.3.4절](multibyte.md#MULTIBYTE-CONVERSIONS-SUPPORTED) 참고).<br>`convert_to('some_text', 'UTF8')` → `\x736f6d655f74657874` |
| <a id="FUNCTION-ENCODE"></a>`encode ( bytes bytea, format text )` → `text`<br>바이너리 데이터를 텍스트 표현으로 인코딩합니다. 지원하는 `format` 값은 [`base32hex`](#ENCODE-FORMAT-BASE32HEX), [`base64`](#ENCODE-FORMAT-BASE64), [`base64url`](#ENCODE-FORMAT-BASE64URL), [`escape`](#ENCODE-FORMAT-ESCAPE), [`hex`](#ENCODE-FORMAT-HEX)입니다.<br>`encode('123\000\001', 'base64')` → `MTIzAAE=` |
| <a id="FUNCTION-DECODE"></a>`decode ( string text, format text )` → `bytea`<br>텍스트 표현에서 바이너리 데이터를 디코딩합니다. 지원하는 `format` 값은 `encode`와 같습니다.<br>`decode('MTIzAAE=', 'base64')` → `\x3132330001` |

`encode`와 `decode` 함수는 다음 텍스트 형식을 지원합니다.

<a id="ENCODE-FORMAT-BASE32HEX"></a>base32hex
:   `base32hex` 형식은 [RFC 4648 7절](https://datatracker.ietf.org/doc/html/rfc4648#section-7)의 형식입니다. 확장 16진수 알파벳(`0`-`9`와 `A`-`V`)을 사용하며, 바이트 단위로 비교할 때 인코딩된 데이터의 정렬 순서를 보존합니다. `encode` 함수는 `'='`로 채운 출력을 생성하고, `decode`는 채움이 있는 입력과 없는 입력을 모두 받아들입니다. 디코딩은 대소문자를 구분하지 않으며 공백 문자를 무시합니다.

    이 형식은 UUID를 간결하고 바이트 단위로 정렬할 수 있는 형식으로 인코딩하는 데 유용합니다. 표준 UUID 표현이 36자인 데 비해 `rtrim(encode(uuid_value::bytea, 'base32hex'), '=')`는 26자 문자열을 생성합니다.

    !!! note "Note"

        인코딩된 데이터의 사전식 정렬 순서를 유지하려면 텍스트를 C 콜레이션으로 정렬해야 합니다(예: `COLLATE "C"` 사용). 자연어 콜레이션은 문자를 다르게 정렬하여 순서를 깨뜨릴 수 있습니다.

<a id="ENCODE-FORMAT-BASE64"></a>base64
:   `base64` 형식은 [RFC 2045 6.8절](https://datatracker.ietf.org/doc/html/rfc2045#section-6.8)의 형식입니다. RFC에 따라 인코딩된 줄은 76자에서 나뉩니다. 하지만 MIME CRLF 줄 끝 표시 대신 줄 바꿈만 줄 끝에 사용합니다. `decode` 함수는 캐리지 리턴, 줄 바꿈, 공백, 탭 문자를 무시합니다. 그 밖에 뒤쪽 채움이 잘못된 경우를 포함하여 유효하지 않은 base64 데이터를 `decode`에 제공하면 오류가 발생합니다.

<a id="ENCODE-FORMAT-BASE64URL"></a>base64url
:   `base64url` 형식은 [RFC 4648 5절](https://datatracker.ietf.org/doc/html/rfc4648#section-5)의 형식이며, 파일 이름과 URL에 안전하게 사용할 수 있는 `base64`의 변형입니다. `base64url` 알파벳은 `'+'` 대신 `'-'`를, `'/'` 대신 `'_'`를 사용하며 `'='` 채움 문자도 생략합니다.

<a id="ENCODE-FORMAT-ESCAPE"></a>escape
:   `escape` 형식은 0 바이트와 최상위 비트가 설정된 바이트를 8진수 이스케이프 시퀀스(`\nnn`)로 변환하고 백슬래시를 두 번 표시합니다. 다른 바이트 값은 그대로 표현됩니다. `decode` 함수는 백슬래시 뒤에 두 번째 백슬래시나 8진수 세 자리가 오지 않으면 오류를 발생시키며, 다른 바이트 값은 그대로 받아들입니다.

<a id="ENCODE-FORMAT-HEX"></a>hex
:   `hex` 형식은 데이터의 각 4비트를 `0`부터 `f`까지의 16진수 한 자리로 나타내며, 각 바이트의 상위 자리를 먼저 씁니다. `encode` 함수는 `a`-`f` 16진수 숫자를 소문자로 출력합니다. 데이터의 최소 단위가 8비트이므로 `encode`가 반환하는 문자 수는 항상 짝수입니다. `decode` 함수는 `a`-`f` 문자를 대문자나 소문자로 받아들입니다. 문자 수가 홀수인 경우를 포함하여 유효하지 않은 16진수 데이터를 `decode`에 제공하면 오류가 발생합니다.

또한 정수 값을 `bytea` 타입으로, 또는 그 반대로 캐스트할 수 있습니다. 정수를 `bytea`로 캐스트하면 정수 타입의 너비에 따라 2, 4 또는 8바이트가 생성됩니다. 결과는 최상위 바이트가 먼저 오는 정수의 2의 보수 표현입니다. 몇 가지 예는 다음과 같습니다.

```text
1234::smallint::bytea          \x04d2
cast(1234 AS bytea)            \x000004d2
cast(-1234 AS bytea)           \xfffffb2e
'\x8000'::bytea::smallint      -32768
'\x8000'::bytea::integer       32768
```

`bytea`의 길이가 정수 타입의 너비를 초과하면 `bytea`를 정수로 캐스트할 때 오류가 발생합니다.

[9.22절](functions-aggregate.md)의 집계 함수 `string_agg`와 [33.4절](https://www.postgresql.org/docs/19/lo-funcs.html)의 대형 객체 함수도 참고하세요.
