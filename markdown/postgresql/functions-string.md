<!-- 원문: https://www.postgresql.org/docs/19/functions-string.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.4. 문자열 함수와 연산자 {#FUNCTIONS-STRING}

이 절에서는 문자열 값을 검사하고 조작하는 함수와 연산자를 설명합니다. 여기에서 문자열은 `character`, `character varying`, `text` 타입의 값을 포함합니다. 언급한 경우를 제외하고 이 함수와 연산자는 `text` 타입을 받고 반환하도록 선언되어 있습니다. `character varying` 인수도 똑같이 받아들입니다. `character` 타입의 값은 함수나 연산자를 적용하기 전에 `text`로 변환되므로 `character` 값의 뒤쪽 공백이 모두 제거됩니다.

SQL은 인수를 구분하는 데 쉼표 대신 키워드를 사용하는 몇 가지 문자열 함수를 정의합니다. 자세한 내용은 [표 9.9](#FUNCTIONS-STRING-SQL)에 있습니다. PostgreSQL은 일반적인 함수 호출 구문을 사용하는 버전의 함수도 제공합니다([표 9.10](#FUNCTIONS-STRING-OTHER) 참고).

!!! note "Note"

    [표 9.9](#FUNCTIONS-STRING-SQL)에 나온 것처럼 문자열 연결 연산자(`||`)는 하나 이상의 입력이 문자열 타입이면 문자열이 아닌 입력을 받아들입니다. 그 밖의 경우에는 `text`로의 명시적 강제 변환을 넣어 문자열이 아닌 입력을 받아들이게 할 수 있습니다.

<a id="FUNCTIONS-STRING-SQL"></a>**표 9.9. SQL 문자열 함수와 연산자**

| 함수/연산자<br>설명<br>예 |
| --- |
| `text || text` → `text`<br>두 문자열을 연결합니다.<br>`'Post' || 'greSQL'` → `PostgreSQL` |
| `text || anynonarray` → `text`<br>`anynonarray || text` → `text`<br>문자열이 아닌 입력을 텍스트로 변환한 다음 두 문자열을 연결합니다. (문자열이 아닌 입력은 배열 타입일 수 없습니다. 배열 `||` 연산자와 모호해지기 때문입니다. 배열에 해당하는 텍스트를 연결하려면 명시적으로 `text`로 캐스트하세요.)<br>`'Value: ' || 42` → `Value: 42` |
| `btrim ( string text [, characters text ] )` → `text`<br>`string`의 시작과 끝에서 `characters`(기본값은 공백)에 있는 문자만으로 이루어진 가장 긴 문자열을 제거합니다.<br>`btrim('xyxtrimyyx', 'xyz')` → `trim` |
| `text IS [NOT] [form] NORMALIZED` → `boolean`<br>문자열이 지정한 유니코드 정규화 형식인지 검사합니다. 선택적인 `form` 키워드는 형식 `NFC`(기본값), `NFD`, `NFKC`, `NFKD`를 지정합니다. 이 표현식은 서버 인코딩이 `UTF8`일 때만 사용할 수 있습니다. 이미 정규화되어 있을 수 있는 문자열을 정규화하는 것보다 이 표현식으로 정규화 여부를 검사하는 것이 더 빠른 경우가 많다는 점에 유의하세요.<br>`U&'\0061\0308bc' IS NFD NORMALIZED` → `t` |
| `bit_length ( text )` → `integer`<br>문자열의 비트 수를 반환합니다(`octet_length`의 8배).<br>`bit_length('jose')` → `32` |
| `char_length ( text )` → `integer`<br>`character_length ( text )` → `integer`<br>문자열의 문자 수를 반환합니다.<br>`char_length('josé')` → `4` |
| <a id="FUNCTION-LOWER"></a>`lower ( text )` → `text`<br>데이터베이스 로캘의 규칙에 따라 문자열을 모두 소문자로 변환합니다.<br>`lower('TOM')` → `tom` |
| `lpad ( string text, length integer [, fill text ] )` → `text`<br>앞에 `fill` 문자(기본값은 공백)를 덧붙여 `string`을 길이 `length`로 늘립니다. `string`이 이미 `length`보다 길면 (오른쪽이) 잘립니다.<br>`lpad('hi', 5, 'xy')` → `xyxhi` |
| `ltrim ( string text [, characters text ] )` → `text`<br>`string`의 시작에서 `characters`(기본값은 공백)에 있는 문자만으로 이루어진 가장 긴 문자열을 제거합니다.<br>`ltrim('zzzytest', 'xyz')` → `test` |
| <a id="FUNCTION-NORMALIZE"></a>`normalize ( text [, form ] )` → `text`<br>문자열을 지정한 유니코드 정규화 형식으로 변환합니다. 선택적인 `form` 키워드는 형식 `NFC`(기본값), `NFD`, `NFKC`, `NFKD`를 지정합니다. 이 함수는 서버 인코딩이 `UTF8`일 때만 사용할 수 있습니다.<br>`normalize(U&'\0061\0308bc', NFC)` → `U&'\00E4bc'` |
| `octet_length ( text )` → `integer`<br>문자열의 바이트 수를 반환합니다.<br>`octet_length('josé')` → `5`(서버 인코딩이 UTF8인 경우) |
| `octet_length ( character )` → `integer`<br>문자열의 바이트 수를 반환합니다. 이 버전의 함수는 `character` 타입을 직접 받으므로 뒤쪽 공백을 제거하지 않습니다.<br>`octet_length('abc '::character(4))` → `4` |
| `overlay ( string text PLACING newsubstring text FROM start integer [ FOR count integer ] )` → `text`<br>`string`에서 `start`번째 문자부터 `count`개의 문자에 해당하는 부분 문자열을 `newsubstring`으로 바꿉니다. `count`를 생략하면 기본값은 `newsubstring`의 길이입니다.<br>`overlay('Txxxxas' PLACING 'hom' FROM 2 FOR 4)` → `Thomas` |
| `position ( substring text IN string text )` → `integer`<br>지정한 `substring`이 `string` 안에서 처음 시작하는 인덱스를 반환하고, 없으면 0을 반환합니다.<br>`position('om' IN 'Thomas')` → `3` |
| `rpad ( string text, length integer [, fill text ] )` → `text`<br>뒤에 `fill` 문자(기본값은 공백)를 덧붙여 `string`을 길이 `length`로 늘립니다. `string`이 이미 `length`보다 길면 잘립니다.<br>`rpad('hi', 5, 'xy')` → `hixyx` |
| `rtrim ( string text [, characters text ] )` → `text`<br>`string`의 끝에서 `characters`(기본값은 공백)에 있는 문자만으로 이루어진 가장 긴 문자열을 제거합니다.<br>`rtrim('testxxzx', 'xyz')` → `test` |
| `substring ( string text [ FROM start integer ] [ FOR count integer ] )` → `text`<br>`string`의 부분 문자열을 추출합니다. `start`를 지정하면 그 번째 문자부터 시작하고, `count`를 지정하면 그 개수의 문자 뒤에서 멈춥니다. `start`와 `count` 가운데 하나 이상을 제공해야 합니다.<br>`substring('Thomas' FROM 2 FOR 3)` → `hom`<br>`substring('Thomas' FROM 3)` → `omas`<br>`substring('Thomas' FOR 2)` → `Th` |
| `substring ( string text FROM pattern text )` → `text`<br>POSIX 정규 표현식과 일치하는 첫 번째 부분 문자열을 추출합니다. [9.7.3.1.1절](functions-matching.md#FUNCTIONS-POSIX-SUBSTRING)을 참고하세요.<br>`substring('Thomas' FROM '...$')` → `mas` |
| `substring ( string text SIMILAR pattern text ESCAPE escape text )` → `text`<br>`substring ( string text FROM pattern text FOR escape text )` → `text`<br>SQL 정규 표현식과 일치하는 첫 번째 부분 문자열을 추출합니다. [9.7.2절](functions-matching.md#FUNCTIONS-SIMILARTO-REGEXP)을 참고하세요. 첫 번째 형식은 SQL:2003부터 지정되었습니다. 두 번째 형식은 SQL:1999에만 있었으며 더 이상 쓰이지 않는 것으로 간주해야 합니다.<br>`substring('Thomas' SIMILAR '%#"o_a#"_' ESCAPE '#')` → `oma` |
| `trim ( [ LEADING | TRAILING | BOTH ] [ characters text ] FROM string text )` → `text`<br>`string`의 시작, 끝 또는 양쪽 끝(`BOTH`가 기본값)에서 `characters`(기본값은 공백)에 있는 문자만으로 이루어진 가장 긴 문자열을 제거합니다.<br>`trim(both 'xyz' from 'yxTomxx')` → `Tom` |
| `trim ( [ LEADING | TRAILING | BOTH ] [ FROM ] string text [, characters text ] )` → `text`<br>이는 `trim()`의 비표준 구문입니다.<br>`trim(both from 'yxTomxx', 'xyz')` → `Tom` |
| `unicode_assigned ( text )` → `boolean`<br>문자열의 모든 문자가 할당된 유니코드 코드 포인트이면 `true`를, 그러지 않으면 `false`를 반환합니다. 이 함수는 서버 인코딩이 `UTF8`일 때만 사용할 수 있습니다. |
| `upper ( text )` → `text`<br>데이터베이스 로캘의 규칙에 따라 문자열을 모두 대문자로 변환합니다.<br>`upper('tom')` → `TOM` |

추가 문자열 조작 함수와 연산자를 사용할 수 있으며 [표 9.10](#FUNCTIONS-STRING-OTHER)에 나열되어 있습니다. (이 가운데 일부는 [표 9.9](#FUNCTIONS-STRING-SQL)에 나열된 SQL 표준 문자열 함수를 구현하기 위해 내부적으로 사용됩니다.) [9.7절](functions-matching.md)에서 설명하는 패턴 매칭 연산자와 [12장](textsearch.md)에서 설명하는 전문 검색 연산자도 있습니다.

<a id="FUNCTIONS-STRING-OTHER"></a>**표 9.10. 기타 문자열 함수와 연산자**

| 함수/연산자<br>설명<br>예 |
| --- |
| `text ^@ text` → `boolean`<br>첫 번째 문자열이 두 번째 문자열로 시작하면 참을 반환합니다(`starts_with()` 함수와 동등).<br>`'alphabet' ^@ 'alph'` → `t` |
| `ascii ( text )` → `integer`<br>인수의 첫 번째 문자의 숫자 코드를 반환합니다. UTF8 인코딩에서는 문자의 유니코드 코드 포인트를 반환합니다. 다른 멀티바이트 인코딩에서는 인수가 ASCII 문자여야 합니다.<br>`ascii('x')` → `120` |
| `chr ( integer )` → `text`<br>주어진 코드의 문자를 반환합니다. UTF8 인코딩에서는 인수를 유니코드 코드 포인트로 취급합니다. 다른 멀티바이트 인코딩에서는 인수가 ASCII 문자를 지정해야 합니다. `chr(0)`은 텍스트 데이터 타입이 그 문자를 저장할 수 없으므로 허용되지 않습니다.<br>`chr(65)` → `A` |
| `concat ( val1 "any" [, val2 "any" [, ...] ] )` → `text`<br>모든 인수의 텍스트 표현을 연결합니다. NULL 인수는 무시됩니다.<br>`concat('abcde', 2, NULL, 22)` → `abcde222` |
| `concat_ws ( sep text, val1 "any" [, val2 "any" [, ...] ] )` → `text`<br>첫 번째 인수를 제외한 모든 인수를 구분자를 넣어 연결합니다. 첫 번째 인수는 구분자 문자열로 사용되며 NULL이 아니어야 합니다. 다른 NULL 인수는 무시됩니다.<br>`concat_ws(',', 'abcde', 2, NULL, 22)` → `abcde,2,22` |
| `format ( formatstr text [, formatarg "any" [, ...] ] )` → `text`<br>형식 문자열에 따라 인수의 형식을 지정합니다. [9.4.1절](#FUNCTIONS-STRING-FORMAT)을 참고하세요. 이 함수는 C 함수 `sprintf`와 비슷합니다.<br>`format('Hello %s, %1$s', 'World')` → `Hello World, World` |
| `initcap ( text )` → `text`<br>각 단어의 첫 글자를 대문자로(또는 글자가 이중자이고 로캘이 `ICU`나 `builtin PG_UNICODE_FAST`이면 타이틀 케이스로) 변환하고 나머지는 소문자로 변환합니다. `libc`나 `builtin` 로캘 공급자를 사용할 때 단어는 영숫자가 아닌 문자로 구분된 영숫자 문자의 시퀀스입니다. ICU 로캘 공급자를 사용할 때 단어는 [u_strToTitle ICU 함수](https://unicode-org.github.io/icu-docs/apidoc/dev/icu4c/ustring_8h.html#a47602e2c2012d77ee91908b9bbfdc063)에 따라 구분됩니다.<br>이 함수는 주로 편리한 표시를 위해 사용하며, 로캘 공급자 사이와 서로 다른 ICU 버전 사이에 차이가 있으므로 구체적인 결과에 의존해서는 안 됩니다. 특정 단어 경계 규칙을 원한다면 사용자 정의 함수를 작성하는 것이 좋습니다.<br>`initcap('hi THOMAS')` → `Hi Thomas` |
| `casefold ( text )` → `text`<br>콜레이션에 따라 입력 문자열의 케이스 폴딩을 수행합니다. 케이스 폴딩은 대소문자 변환과 비슷하지만, 케이스 폴딩의 목적은 대소문자를 구분하지 않는 문자열 매칭을 돕는 것이고 대소문자 변환의 목적은 특정 대소문자 형식으로 변환하는 것입니다. 이 함수는 서버 인코딩이 `UTF8`일 때만 사용할 수 있습니다.<br>보통 케이스 폴딩은 단순히 소문자로 변환하지만, 콜레이션에 따라 예외가 있을 수 있습니다. 예를 들어 일부 문자는 소문자 변형이 둘보다 많거나 대문자로 폴딩됩니다.<br>케이스 폴딩은 문자열의 길이를 바꿀 수 있습니다. 예를 들어 `PG_UNICODE_FAST` 콜레이션에서 `ß`(U+00DF)는 `ss`로 폴딩됩니다.<br>`casefold`는 유니코드 기본 대소문자 무시 매칭(Default Caseless Matching)에 사용할 수 있습니다. 항상 입력 문자열의 정규화된 형식을 보존하지는 않습니다([](#FUNCTION-NORMALIZE) 참고).<br>`libc` 공급자는 케이스 폴딩을 지원하지 않으므로 `casefold`는 [](#FUNCTION-LOWER)와 동일합니다. |
| `left ( string text, n integer )` → `text`<br>문자열의 처음 `n`개 문자를 반환하고, `n`이 음수이면 마지막 &#124;`n`&#124;개 문자를 제외한 모든 문자를 반환합니다.<br>`left('abcde', 2)` → `ab` |
| `length ( text )` → `integer`<br>문자열의 문자 수를 반환합니다.<br>`length('jose')` → `4` |
| `md5 ( text )` → `text`<br>인수의 MD5 [해시](functions-binarystring.md#FUNCTIONS-HASH-NOTE)를 계산하고 결과를 16진수로 씁니다.<br>`md5('abc')` → `900150983cd24fb0​d6963f7d28e17f72` |
| `parse_ident ( str text [, strict boolean DEFAULT true ] )` → `text[]`<br>한정된 식별자 `str`을 식별자의 배열로 나누고 개별 식별자의 따옴표를 제거합니다. 기본적으로 마지막 식별자 뒤의 추가 문자는 오류로 간주되지만, 두 번째 매개변수가 `false`이면 그런 추가 문자는 무시됩니다. (이 동작은 함수 같은 객체의 이름을 구문 분석할 때 유용합니다.) 이 함수는 길이를 초과한 식별자를 자르지 않는다는 점에 유의하세요. 자르고 싶다면 결과를 `name[]`으로 캐스트할 수 있습니다.<br>`parse_ident('"SomeSchema".someTable')` → `{SomeSchema,sometable}` |
| `pg_client_encoding ( )` → `name`<br>현재 클라이언트 인코딩 이름을 반환합니다.<br>`pg_client_encoding()` → `UTF8` |
| `quote_ident ( text )` → `text`<br>SQL 문 문자열에서 식별자로 사용할 수 있도록 주어진 문자열을 적절히 따옴표로 묶어 반환합니다. 따옴표는 필요한 경우(즉, 문자열에 식별자가 아닌 문자가 있거나 대소문자가 변환되는 경우)에만 추가됩니다. 포함된 따옴표는 적절히 두 번 표시됩니다. [예제 41.1](plpgsql-statements.md#PLPGSQL-QUOTE-LITERAL-EXAMPLE)도 참고하세요.<br>`quote_ident('Foo bar')` → `"Foo bar"` |
| `quote_literal ( text )` → `text`<br>SQL 문 문자열에서 문자열 리터럴로 사용할 수 있도록 주어진 문자열을 적절히 따옴표로 묶어 반환합니다. 포함된 작은따옴표와 백슬래시는 적절히 두 번 표시됩니다. `quote_literal`은 null 입력에 대해 null을 반환한다는 점에 유의하세요. 인수가 null일 수 있다면 `quote_nullable`이 더 적합한 경우가 많습니다. [예제 41.1](plpgsql-statements.md#PLPGSQL-QUOTE-LITERAL-EXAMPLE)도 참고하세요.<br>`quote_literal(E'O\'Reilly')` → `'O''Reilly'` |
| `quote_literal ( anyelement )` → `text`<br>주어진 값을 텍스트로 변환한 다음 리터럴로 따옴표로 묶습니다. 포함된 작은따옴표와 백슬래시는 적절히 두 번 표시됩니다.<br>`quote_literal(42.5)` → `'42.5'` |
| `quote_nullable ( text )` → `text`<br>SQL 문 문자열에서 문자열 리터럴로 사용할 수 있도록 주어진 문자열을 적절히 따옴표로 묶어 반환합니다. 인수가 null이면 `NULL`을 반환합니다. 포함된 작은따옴표와 백슬래시는 적절히 두 번 표시됩니다. [예제 41.1](plpgsql-statements.md#PLPGSQL-QUOTE-LITERAL-EXAMPLE)도 참고하세요.<br>`quote_nullable(NULL)` → `NULL` |
| `quote_nullable ( anyelement )` → `text`<br>주어진 값을 텍스트로 변환한 다음 리터럴로 따옴표로 묶습니다. 인수가 null이면 `NULL`을 반환합니다. 포함된 작은따옴표와 백슬래시는 적절히 두 번 표시됩니다.<br>`quote_nullable(42.5)` → `'42.5'` |
| `regexp_count ( string text, pattern text [, start integer [, flags text ] ] )` → `integer`<br>POSIX 정규 표현식 `pattern`이 `string`에서 일치하는 횟수를 반환합니다. [9.7.3.1.2절](functions-matching.md#FUNCTIONS-POSIX-REGEXP-COUNT)을 참고하세요.<br>`regexp_count('123456789012', '\d\d\d', 2)` → `3` |
| `regexp_instr ( string text, pattern text [, start integer [, N integer [, endoption integer [, flags text [, subexpr integer ] ] ] ] ] )` → `integer`<br>`string` 안에서 POSIX 정규 표현식 `pattern`의 `N`번째 일치가 나타나는 위치를 반환하고, 그런 일치가 없으면 0을 반환합니다. [9.7.3.1.3절](functions-matching.md#FUNCTIONS-POSIX-REGEXP-INSTR)을 참고하세요.<br>`regexp_instr('ABCDEF', 'c(.)(..)', 1, 1, 0, 'i')` → `3`<br>`regexp_instr('ABCDEF', 'c(.)(..)', 1, 1, 0, 'i', 2)` → `5` |
| `regexp_like ( string text, pattern text [, flags text ] )` → `boolean`<br>POSIX 정규 표현식 `pattern`의 일치가 `string` 안에 나타나는지 검사합니다. [9.7.3.1.4절](functions-matching.md#FUNCTIONS-POSIX-REGEXP-LIKE)을 참고하세요.<br>`regexp_like('Hello World', 'world$', 'i')` → `t` |
| `regexp_match ( string text, pattern text [, flags text ] )` → `text[]`<br>`string`에 대한 POSIX 정규 표현식 `pattern`의 첫 번째 일치 안의 부분 문자열을 반환합니다. [9.7.3.1.5절](functions-matching.md#FUNCTIONS-POSIX-REGEXP-MATCH)을 참고하세요.<br>`regexp_match('foobarbequebaz', '(bar)(beque)')` → `{bar,beque}` |
| `regexp_matches ( string text, pattern text [, flags text ] )` → `setof text[]`<br>`string`에 대한 POSIX 정규 표현식 `pattern`의 첫 번째 일치 안의 부분 문자열을 반환하거나, `g` 플래그를 사용하면 그런 모든 일치 안의 부분 문자열을 반환합니다. [9.7.3.1.6절](functions-matching.md#FUNCTIONS-POSIX-REGEXP-MATCHES)을 참고하세요.<br>`regexp_matches('foobarbequebaz', 'ba.', 'g')` →<br>` {bar}`<br>` {baz}` |
| `regexp_replace ( string text, pattern text, replacement text [, flags text ] )` → `text`<br>POSIX 정규 표현식 `pattern`의 첫 번째 일치인 부분 문자열을 바꾸거나, `g` 플래그를 사용하면 그런 모든 일치를 바꿉니다. [9.7.3.1.7절](functions-matching.md#FUNCTIONS-POSIX-REGEXP-REPLACE)을 참고하세요.<br>`regexp_replace('Thomas', '.[mN]a.', 'M')` → `ThM` |
| `regexp_replace ( string text, pattern text, replacement text, start integer [, N integer [, flags text ] ] )` → `text`<br>`string`의 `start`번째 문자부터 검색을 시작하여, POSIX 정규 표현식 `pattern`의 `N`번째 일치인 부분 문자열을 바꾸거나, `N`이 0이면 그런 모든 일치를 바꿉니다. `N`을 생략하면 기본값은 1입니다. [9.7.3.1.7절](functions-matching.md#FUNCTIONS-POSIX-REGEXP-REPLACE)을 참고하세요.<br>`regexp_replace('Thomas', '.', 'X', 3, 2)` → `ThoXas`<br>`regexp_replace(string=>'hello world', pattern=>'l', replacement=>'XX', start=>1, "N"=>2)` → `helXXo world` |
| `regexp_split_to_array ( string text, pattern text [, flags text ] )` → `text[]`<br>POSIX 정규 표현식을 구분자로 사용하여 `string`을 나누고 결과의 배열을 생성합니다. [9.7.3.1.9절](functions-matching.md#FUNCTIONS-POSIX-REGEXP-SPLIT-TO-ARRAY)을 참고하세요.<br>`regexp_split_to_array('hello world', '\s+')` → `{hello,world}` |
| `regexp_split_to_table ( string text, pattern text [, flags text ] )` → `setof text`<br>POSIX 정규 표현식을 구분자로 사용하여 `string`을 나누고 결과의 집합을 생성합니다. [9.7.3.1.8절](functions-matching.md#FUNCTIONS-POSIX-REGEXP-SPLIT-TO-TABLE)을 참고하세요.<br>`regexp_split_to_table('hello world', '\s+')` →<br>` hello`<br>` world` |
| `regexp_substr ( string text, pattern text [, start integer [, N integer [, flags text [, subexpr integer ] ] ] ] )` → `text`<br>`string` 안에서 POSIX 정규 표현식 `pattern`이 `N`번째로 나타나는 것과 일치하는 부분 문자열을 반환하고, 그런 일치가 없으면 `NULL`을 반환합니다. [9.7.3.1.10절](functions-matching.md#FUNCTIONS-POSIX-REGEXP-SUBSTR)을 참고하세요.<br>`regexp_substr('ABCDEF', 'c(.)(..)', 1, 1, 'i')` → `CDEF`<br>`regexp_substr('ABCDEF', 'c(.)(..)', 1, 1, 'i', 2)` → `EF` |
| `repeat ( string text, number integer )` → `text`<br>`string`을 지정한 `number`번 반복합니다.<br>`repeat('Pg', 4)` → `PgPgPgPg` |
| `replace ( string text, from text, to text )` → `text`<br>`string`에 나타나는 모든 부분 문자열 `from`을 부분 문자열 `to`로 바꿉니다.<br>`replace('abcdefabcdef', 'cd', 'XX')` → `abXXefabXXef` |
| `reverse ( text )` → `text`<br>문자열에서 문자의 순서를 뒤집습니다.<br>`reverse('abcde')` → `edcba` |
| `right ( string text, n integer )` → `text`<br>문자열의 마지막 `n`개 문자를 반환하고, `n`이 음수이면 처음 &#124;`n`&#124;개 문자를 제외한 모든 문자를 반환합니다.<br>`right('abcde', 2)` → `de` |
| `split_part ( string text, delimiter text, n integer )` → `text`<br>`delimiter`가 나타나는 곳에서 `string`을 나누고 (1부터 세어) `n`번째 필드를 반환하고, `n`이 음수이면 끝에서 &#124;`n`&#124;번째 필드를 반환합니다.<br>`split_part('abc~@~def~@~ghi', '~@~', 2)` → `def`<br>`split_part('abc,def,ghi,jkl', ',', -2)` → `ghi` |
| `starts_with ( string text, prefix text )` → `boolean`<br>`string`이 `prefix`로 시작하면 참을 반환합니다.<br>`starts_with('alphabet', 'alph')` → `t` |
| <a id="FUNCTION-STRING-TO-ARRAY"></a>`string_to_array ( string text, delimiter text [, null_string text ] )` → `text[]`<br>`delimiter`가 나타나는 곳에서 `string`을 나누고 결과 필드로 `text` 배열을 만듭니다. `delimiter`가 `NULL`이면 `string`의 각 문자가 배열의 별도 요소가 됩니다. `delimiter`가 빈 문자열이면 `string`을 단일 필드로 취급합니다. `null_string`을 제공했고 `NULL`이 아니면, 그 문자열과 일치하는 필드는 `NULL`로 바뀝니다. [`array_to_string`](functions-array.md#FUNCTION-ARRAY-TO-STRING)도 참고하세요.<br>`string_to_array('xx~~yy~~zz', '~~', 'yy')` → `{xx,NULL,zz}` |
| `string_to_table ( string text, delimiter text [, null_string text ] )` → `setof text`<br>`delimiter`가 나타나는 곳에서 `string`을 나누고 결과 필드를 `text` 행의 집합으로 반환합니다. `delimiter`가 `NULL`이면 `string`의 각 문자가 결과의 별도 행이 됩니다. `delimiter`가 빈 문자열이면 `string`을 단일 필드로 취급합니다. `null_string`을 제공했고 `NULL`이 아니면, 그 문자열과 일치하는 필드는 `NULL`로 바뀝니다.<br>`string_to_table('xx~^~yy~^~zz', '~^~', 'yy')` →<br>` xx`<br>` NULL`<br>` zz` |
| `strpos ( string text, substring text )` → `integer`<br>지정한 `substring`이 `string` 안에서 처음 시작하는 인덱스를 반환하고, 없으면 0을 반환합니다. (`position(substring in string)`과 같지만 인수 순서가 반대라는 점에 유의하세요.)<br>`strpos('high', 'ig')` → `2` |
| `substr ( string text, start integer [, count integer ] )` → `text`<br>`string`의 `start`번째 문자부터 시작하고, `count`를 지정하면 그 개수의 문자만큼 이어지는 부분 문자열을 추출합니다. (`substring(string from start for count)`와 같습니다.)<br>`substr('alphabet', 3)` → `phabet`<br>`substr('alphabet', 3, 2)` → `ph` |
| `to_ascii ( string text )` → `text`<br>`to_ascii ( string text, encoding name )` → `text`<br>`to_ascii ( string text, encoding integer )` → `text`<br>`string`을 다른 인코딩에서 ASCII로 변환합니다. 인코딩은 이름이나 번호로 식별할 수 있습니다. `encoding`을 생략하면 데이터베이스 인코딩으로 간주합니다(실제로 이것이 유일하게 유용한 경우입니다). 변환은 주로 악센트를 없애는 것입니다. `LATIN1`, `LATIN2`, `LATIN9`, `WIN1250` 인코딩에서의 변환만 지원합니다. (더 유연한 다른 해결책은 [unaccent](unaccent.md) 모듈을 참고하세요.)<br>`to_ascii('Karél')` → `Karel` |
| `to_bin ( integer )` → `text`<br>`to_bin ( bigint )` → `text`<br>숫자를 그에 해당하는 2의 보수 2진수 표현으로 변환합니다.<br>`to_bin(2147483647)` → `1111111111111111111111111111111`<br>`to_bin(-1234)` → `11111111111111111111101100101110` |
| `to_hex ( integer )` → `text`<br>`to_hex ( bigint )` → `text`<br>숫자를 그에 해당하는 2의 보수 16진수 표현으로 변환합니다.<br>`to_hex(2147483647)` → `7fffffff`<br>`to_hex(-1234)` → `fffffb2e` |
| `to_oct ( integer )` → `text`<br>`to_oct ( bigint )` → `text`<br>숫자를 그에 해당하는 2의 보수 8진수 표현으로 변환합니다.<br>`to_oct(2147483647)` → `17777777777`<br>`to_oct(-1234)` → `37777775456` |
| `translate ( string text, from text, to text )` → `text`<br>`from` 집합의 문자와 일치하는 `string`의 각 문자를 `to` 집합의 대응하는 문자로 바꿉니다. `from`이 `to`보다 길면 `from`의 남는 문자가 나타나는 곳은 삭제됩니다.<br>`translate('12345', '143', 'ax')` → `a2x5` |
| `unistr ( text )` → `text`<br>인수의 이스케이프된 유니코드 문자를 평가합니다. 유니코드 문자는 `\XXXX`(16진수 4자리), `\+XXXXXX`(16진수 6자리), `\uXXXX`(16진수 4자리), `\UXXXXXXXX`(16진수 8자리)로 지정할 수 있습니다. 백슬래시를 지정하려면 백슬래시를 두 개 씁니다. 다른 모든 문자는 그대로 받아들입니다.<br>서버 인코딩이 UTF-8이 아니면 이러한 이스케이프 시퀀스가 식별하는 유니코드 코드 포인트는 실제 서버 인코딩으로 변환됩니다. 변환할 수 없으면 오류가 보고됩니다.<br>이 함수는 유니코드 이스케이프가 있는 문자열 상수에 대한 (비표준) 대안을 제공합니다([4.1.2.3절](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS-UESCAPE) 참고).<br>`unistr('d\0061t\+000061')` → `data`<br>`unistr('d\u0061t\U00000061')` → `data` |

`concat`, `concat_ws`, `format` 함수는 가변 인수를 받으므로, 연결하거나 형식을 지정할 값을 `VARIADIC` 키워드로 표시한 배열로 전달할 수 있습니다([36.5.6절](xfunc-sql.md#XFUNC-SQL-VARIADIC-FUNCTIONS) 참고). 배열의 요소는 함수에 대한 별도의 일반 인수인 것처럼 취급됩니다. 가변 배열 인수가 NULL이면 `concat`과 `concat_ws`는 NULL을 반환하지만, `format`은 NULL을 요소가 없는 배열로 취급합니다.

[9.22절](functions-aggregate.md)의 집계 함수 `string_agg`와 [표 9.13](functions-binarystring.md#FUNCTIONS-BINARYSTRING-CONVERSIONS)의 문자열과 `bytea` 타입 사이를 변환하는 함수도 참고하세요.

## 9.4.1. `format` {#FUNCTIONS-STRING-FORMAT}

함수 `format`은 C 함수 `sprintf`와 비슷한 스타일로 형식 문자열에 따라 형식을 지정한 출력을 생성합니다.

```text
format(formatstr text [, formatarg "any" [, ...] ])
```

`formatstr`은 결과의 형식을 어떻게 지정할지 나타내는 형식 문자열입니다. *형식 지정자*를 사용하는 곳을 제외하고 형식 문자열의 텍스트는 결과에 그대로 복사됩니다. 형식 지정자는 문자열에서 자리 표시자 역할을 하며, 뒤에 오는 함수 인수의 형식을 어떻게 지정하고 결과에 삽입할지 정의합니다. 각 `formatarg` 인수는 데이터 타입의 일반적인 출력 규칙에 따라 텍스트로 변환된 다음, 형식 지정자에 따라 형식이 지정되어 결과 문자열에 삽입됩니다.

형식 지정자는 `%` 문자로 시작하며 다음과 같은 형식입니다.

```text
%[position][flags][width]type
```

여기에서 구성 요소 필드는 다음과 같습니다.

`position`(선택)
:   `n$` 형식의 문자열이며, 여기에서 `n`은 출력할 인수의 인덱스입니다. 인덱스 1은 `formatstr` 뒤의 첫 번째 인수를 의미합니다. `position`을 생략하면 기본적으로 순서상 다음 인수를 사용합니다.

`flags`(선택)
:   형식 지정자의 출력 형식을 제어하는 추가 옵션입니다. 현재 지원하는 유일한 플래그는 빼기 기호(`-`)이며, 형식 지정자의 출력을 왼쪽으로 정렬합니다. `width` 필드도 지정하지 않으면 효과가 없습니다.

`width`(선택)
:   형식 지정자의 출력을 표시하는 데 사용할 *최소* 문자 수를 지정합니다. 너비를 채우기 위해 필요하면 출력의 왼쪽이나 오른쪽(`-` 플래그에 따라 다름)을 공백으로 채웁니다. 너비가 너무 작아도 출력이 잘리지 않고 단순히 무시됩니다. 너비는 다음 가운데 하나를 사용하여 지정할 수 있습니다. 양의 정수, 다음 함수 인수를 너비로 사용하는 별표(`*`), `n`번째 함수 인수를 너비로 사용하는 `*n$` 형식의 문자열입니다.

    너비를 함수 인수에서 가져오면 그 인수는 형식 지정자의 값에 사용되는 인수보다 먼저 소비됩니다. 너비 인수가 음수이면 결과는 길이가 `abs`(`width`)인 필드 안에서 (`-` 플래그를 지정한 것처럼) 왼쪽으로 정렬됩니다.

`type`(필수)
:   형식 지정자의 출력을 생성하는 데 사용할 형식 변환의 유형입니다. 다음 유형을 지원합니다.

    -   `s`는 인수 값을 단순한 문자열로 형식화합니다. null 값은 빈 문자열로 취급합니다.

    -   `I`는 인수 값을 SQL 식별자로 취급하여 필요하면 큰따옴표로 묶습니다. 값이 null이면 오류입니다(`quote_ident`와 동등).

    -   `L`은 인수 값을 SQL 리터럴로 따옴표로 묶습니다. null 값은 따옴표 없이 문자열 `NULL`로 표시됩니다(`quote_nullable`과 동등).

위에서 설명한 형식 지정자 외에도, 특수 시퀀스 `%%`를 사용하여 리터럴 `%` 문자를 출력할 수 있습니다.

기본적인 형식 변환의 예는 다음과 같습니다.

```text
SELECT format('Hello %s', 'World');
Result: Hello World

SELECT format('Testing %s, %s, %s, %%', 'one', 'two', 'three');
Result: Testing one, two, three, %

SELECT format('INSERT INTO %I VALUES(%L)', 'Foo bar', E'O\'Reilly');
Result: INSERT INTO "Foo bar" VALUES('O''Reilly')

SELECT format('INSERT INTO %I VALUES(%L)', 'locations', 'C:\Program Files');
Result: INSERT INTO locations VALUES(E'C:\\Program Files')
```

`width` 필드와 `-` 플래그를 사용하는 예는 다음과 같습니다.

```text
SELECT format('|%10s|', 'foo');
Result: |       foo|

SELECT format('|%-10s|', 'foo');
Result: |foo       |

SELECT format('|%*s|', 10, 'foo');
Result: |       foo|

SELECT format('|%*s|', -10, 'foo');
Result: |foo       |

SELECT format('|%-*s|', 10, 'foo');
Result: |foo       |

SELECT format('|%-*s|', -10, 'foo');
Result: |foo       |
```

다음 예제는 `position` 필드의 사용을 보여 줍니다.

```text
SELECT format('Testing %3$s, %2$s, %1$s', 'one', 'two', 'three');
Result: Testing three, two, one

SELECT format('|%*2$s|', 'foo', 10, 'bar');
Result: |       bar|

SELECT format('|%1$*2$s|', 'foo', 10, 'bar');
Result: |       foo|
```

표준 C 함수 `sprintf`와 달리 PostgreSQL의 `format` 함수는 같은 형식 문자열에서 `position` 필드가 있는 형식 지정자와 없는 형식 지정자를 섞어 쓸 수 있게 합니다. `position` 필드가 없는 형식 지정자는 항상 마지막으로 소비한 인수의 다음 인수를 사용합니다. 또한 `format` 함수는 모든 함수 인수가 형식 문자열에서 사용될 것을 요구하지 않습니다. 예를 들면 다음과 같습니다.

```text
SELECT format('Testing %3$s, %2$s, %s', 'one', 'two', 'three');
Result: Testing three, two, three
```

`%I`와 `%L` 형식 지정자는 동적 SQL 문을 안전하게 구성하는 데 특히 유용합니다. [예제 41.1](plpgsql-statements.md#PLPGSQL-QUOTE-LITERAL-EXAMPLE)을 참고하세요.
