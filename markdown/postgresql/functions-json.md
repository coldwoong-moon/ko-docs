<!-- 원문: https://www.postgresql.org/docs/19/functions-json.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.17. JSON 함수와 연산자 {#FUNCTIONS-JSON}

이 절에서는 다음을 설명합니다.

-   JSON 데이터를 처리하고 생성하는 함수와 연산자

-   SQL/JSON 경로 언어

-   SQL/JSON 쿼리 함수

SQL 환경에서 JSON 데이터 타입을 네이티브로 지원하기 위해 PostgreSQL은 *SQL/JSON 데이터 모델*을 구현합니다. 이 모델은 항목의 시퀀스로 이루어집니다. 각 항목은 추가적인 SQL/JSON null 값이 있는 SQL 스칼라 값과, JSON 배열과 객체를 사용하는 복합 데이터 구조를 담을 수 있습니다. 이 모델은 JSON 명세 [RFC 7159](https://datatracker.ietf.org/doc/html/rfc7159)에 암시된 데이터 모델을 형식화한 것입니다.

SQL/JSON을 사용하면 트랜잭션 지원과 함께 일반 SQL 데이터와 나란히 JSON 데이터를 처리할 수 있으며, 여기에는 다음이 포함됩니다.

-   JSON 데이터를 데이터베이스에 업로드하고 일반 SQL 열에 문자열이나 바이너리 문자열로 저장하기.

-   관계형 데이터에서 JSON 객체와 배열을 생성하기.

-   SQL/JSON 쿼리 함수와 SQL/JSON 경로 언어 표현식을 사용하여 JSON 데이터 쿼리하기.

SQL/JSON 표준에 관해 더 알아보려면 [[sqltr-19075-6]](https://www.postgresql.org/docs/19/biblio.html#SQLTR-19075-6)을 참고하세요. PostgreSQL이 지원하는 JSON 타입에 관한 자세한 내용은 [8.14절](datatype-json.md)을 참고하세요.

## 9.17.1. JSON 데이터 처리 및 생성 {#FUNCTIONS-JSON-PROCESSING}

[표 9.48](#FUNCTIONS-JSON-OP-TABLE)에 JSON 데이터 타입([8.14절](datatype-json.md) 참고)에 사용할 수 있는 연산자가 나와 있습니다. 또한 [표 9.1](functions-comparison.md#FUNCTIONS-COMPARISON-OP-TABLE)에 나온 일반적인 비교 연산자를 `jsonb`에 사용할 수 있지만 `json`에는 사용할 수 없습니다. 비교 연산자는 [8.14.4절](datatype-json.md#JSON-INDEXING)에 설명된 B-tree 연산의 순서 규칙을 따릅니다. 레코드 값을 JSON으로 집계하는 집계 함수 `json_agg`, 값의 쌍을 JSON 객체로 집계하는 집계 함수 `json_object_agg`, 그리고 이들에 해당하는 `jsonb` 함수인 `jsonb_agg`와 `jsonb_object_agg`에 관해서는 [9.22절](functions-aggregate.md)도 참고하세요.

<a id="FUNCTIONS-JSON-OP-TABLE"></a>**표 9.48. `json`과 `jsonb` 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `json -> integer` → `json`<br>`jsonb -> integer` → `jsonb`<br>JSON 배열의 `n`번째 요소를 추출합니다(배열 요소의 인덱스는 0부터 시작하지만 음의 정수는 끝에서부터 셉니다).<br>`'[{"a":"foo"},{"b":"bar"},{"c":"baz"}]'::json -> 2` → `{"c":"baz"}`<br>`'[{"a":"foo"},{"b":"bar"},{"c":"baz"}]'::json -> -3` → `{"a":"foo"}` |
| `json -> text` → `json`<br>`jsonb -> text` → `jsonb`<br>주어진 키를 가진 JSON 객체 필드를 추출합니다.<br>`'{"a": {"b":"foo"}}'::json -> 'a'` → `{"b":"foo"}` |
| `json ->> integer` → `text`<br>`jsonb ->> integer` → `text`<br>JSON 배열의 `n`번째 요소를 `text`로 추출합니다.<br>`'[1,2,3]'::json ->> 2` → `3` |
| `json ->> text` → `text`<br>`jsonb ->> text` → `text`<br>주어진 키를 가진 JSON 객체 필드를 `text`로 추출합니다.<br>`'{"a":1,"b":2}'::json ->> 'b'` → `2` |
| `json #> text[]` → `json`<br>`jsonb #> text[]` → `jsonb`<br>지정한 경로의 JSON 하위 객체를 추출합니다. 경로 요소는 필드 키나 배열 인덱스일 수 있습니다.<br>`'{"a": {"b": ["foo","bar"]}}'::json #> '{a,b,1}'` → `"bar"` |
| `json #>> text[]` → `text`<br>`jsonb #>> text[]` → `text`<br>지정한 경로의 JSON 하위 객체를 `text`로 추출합니다.<br>`'{"a": {"b": ["foo","bar"]}}'::json #>> '{a,b,1}'` → `bar` |

!!! note "Note"

    필드/요소/경로 추출 연산자는 JSON 입력의 구조가 요청과 맞지 않으면(예를 들어 그런 키나 배열 요소가 없으면) 실패하지 않고 NULL을 반환합니다.

[표 9.49](#FUNCTIONS-JSONB-OP-TABLE)에 나온 것처럼 `jsonb`에만 있는 연산자도 몇 가지 더 있습니다. 이 연산자를 사용하여 인덱스가 있는 `jsonb` 데이터를 효과적으로 검색하는 방법은 [8.14.4절](datatype-json.md#JSON-INDEXING)에서 설명합니다.

<a id="FUNCTIONS-JSONB-OP-TABLE"></a>**표 9.49. 추가 `jsonb` 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `jsonb @> jsonb` → `boolean`<br>첫 번째 JSON 값이 두 번째 값을 포함하는가? (포함에 관한 자세한 내용은 [8.14.3절](datatype-json.md#JSON-CONTAINMENT)을 참고하세요.)<br>`'{"a":1, "b":2}'::jsonb @> '{"b":2}'::jsonb` → `t` |
| `jsonb <@ jsonb` → `boolean`<br>첫 번째 JSON 값이 두 번째 값에 포함되는가?<br>`'{"b":2}'::jsonb <@ '{"a":1, "b":2}'::jsonb` → `t` |
| `jsonb ? text` → `boolean`<br>텍스트 문자열이 JSON 값 안에 최상위 키나 배열 요소로 존재하는가?<br>`'{"a":1, "b":2}'::jsonb ? 'b'` → `t`<br>`'["a", "b", "c"]'::jsonb ? 'b'` → `t` |
| `jsonb ?| text[]` → `boolean`<br>텍스트 배열의 문자열 가운데 하나라도 최상위 키나 배열 요소로 존재하는가?<br>`'{"a":1, "b":2, "c":3}'::jsonb ?| array['b', 'd']` → `t` |
| `jsonb ?& text[]` → `boolean`<br>텍스트 배열의 모든 문자열이 최상위 키나 배열 요소로 존재하는가?<br>`'["a", "b", "c"]'::jsonb ?& array['a', 'b']` → `t` |
| `jsonb || jsonb` → `jsonb`<br>두 `jsonb` 값을 연결합니다. 두 배열을 연결하면 각 입력의 모든 요소가 들어 있는 배열이 생성됩니다. 두 객체를 연결하면 키의 합집합이 들어 있는 객체가 생성되며, 중복 키가 있으면 두 번째 객체의 값을 취합니다. 다른 모든 경우는 배열이 아닌 입력을 단일 요소 배열로 변환한 다음 두 배열의 경우처럼 진행합니다. 재귀적으로 작동하지 않으며, 최상위 배열이나 객체 구조만 병합됩니다.<br>`'["a", "b"]'::jsonb || '["a", "d"]'::jsonb` → `["a", "b", "a", "d"]`<br>`'{"a": "b"}'::jsonb || '{"c": "d"}'::jsonb` → `{"a": "b", "c": "d"}`<br>`'[1, 2]'::jsonb || '3'::jsonb` → `[1, 2, 3]`<br>`'{"a": "b"}'::jsonb || '42'::jsonb` → `[{"a": "b"}, 42]`<br>배열을 다른 배열에 단일 항목으로 추가하려면 배열을 한 겹 더 감쌉니다. 예를 들면 다음과 같습니다.<br>`'[1, 2]'::jsonb || jsonb_build_array('[3, 4]'::jsonb)` → `[1, 2, [3, 4]]` |
| `jsonb - text` → `jsonb`<br>JSON 객체에서 키(와 그 값)를 삭제하거나 JSON 배열에서 일치하는 문자열 값을 삭제합니다.<br>`'{"a": "b", "c": "d"}'::jsonb - 'a'` → `{"c": "d"}`<br>`'["a", "b", "c", "b"]'::jsonb - 'b'` → `["a", "c"]` |
| `jsonb - text[]` → `jsonb`<br>왼쪽 피연산자에서 일치하는 모든 키나 배열 요소를 삭제합니다.<br>`'{"a": "b", "c": "d"}'::jsonb - '{a,c}'::text[]` → `{}` |
| `jsonb - integer` → `jsonb`<br>지정한 인덱스의 배열 요소를 삭제합니다(음의 정수는 끝에서부터 셉니다). JSON 값이 배열이 아니면 오류를 발생시킵니다.<br>`'["a", "b"]'::jsonb - 1` → `["a"]` |
| `jsonb #- text[]` → `jsonb`<br>지정한 경로의 필드나 배열 요소를 삭제합니다. 경로 요소는 필드 키나 배열 인덱스일 수 있습니다.<br>`'["a", {"b":1}]'::jsonb #- '{1,b}'` → `["a", {}]` |
| `jsonb @? jsonpath` → `boolean`<br>지정한 JSON 값에 대해 JSON 경로가 항목을 하나라도 반환하는가? (이는 SQL 표준 JSON 경로 표현식에만 유용하며 [술어 검사 표현식](#FUNCTIONS-SQLJSON-CHECK-EXPRESSIONS)에는 유용하지 않습니다. 후자는 항상 값을 반환하기 때문입니다.)<br>`'{"a":[1,2,3,4,5]}'::jsonb @? '$.a[*] ? (@ > 2)'` → `t` |
| `jsonb @@ jsonpath` → `boolean`<br>지정한 JSON 값에 대한 JSON 경로 술어 검사의 결과를 반환합니다. (이는 [술어 검사 표현식](#FUNCTIONS-SQLJSON-CHECK-EXPRESSIONS)에만 유용하며 SQL 표준 JSON 경로 표현식에는 유용하지 않습니다. 경로 결과가 단일 불리언 값이 아니면 `NULL`을 반환하기 때문입니다.)<br>`'{"a":[1,2,3,4,5]}'::jsonb @@ '$.a[*] > 2'` → `t` |

!!! note "Note"

    `jsonpath` 연산자 `@?`와 `@@`는 다음 오류를 억제합니다. 없는 객체 필드나 배열 요소, 예상하지 못한 JSON 항목 타입, 날짜/시간 및 숫자 오류입니다. 아래에서 설명하는 `jsonpath` 관련 함수도 이런 유형의 오류를 억제하도록 지시할 수 있습니다. 이 동작은 구조가 다양한 JSON 문서 컬렉션을 검색할 때 도움이 될 수 있습니다.

[표 9.50](#FUNCTIONS-JSON-CREATION-TABLE)에 `json`과 `jsonb` 값을 구성하는 데 사용할 수 있는 함수가 나와 있습니다. 이 표의 일부 함수에는 반환되는 데이터 타입을 지정하는 `RETURNING` 절이 있습니다. `json`, `jsonb`, `bytea`, 문자열 타입(`text`, `char` 또는 `varchar`), `json`으로 캐스트할 수 있는 타입 가운데 하나여야 합니다. 기본적으로 `json` 타입이 반환됩니다.

<a id="FUNCTIONS-JSON-CREATION-TABLE"></a>**표 9.50. JSON 생성 함수**

| 함수<br>설명<br>예 |
| --- |
| `to_json ( anyelement )` → `json`<br>`to_jsonb ( anyelement )` → `jsonb`<br>임의의 SQL 값을 `json`이나 `jsonb`로 변환합니다. 배열과 복합 값은 재귀적으로 배열과 객체로 변환됩니다(다차원 배열은 JSON에서 배열의 배열이 됩니다). 그 밖에 SQL 데이터 타입에서 `json`으로의 캐스트가 있으면 그 캐스트 함수를 사용하여 변환하고,[^1] 그러지 않으면 스칼라 JSON 값이 생성됩니다. 숫자, 불리언, null 값이 아닌 스칼라의 경우 텍스트 표현을 사용하며, 유효한 JSON 문자열 값이 되도록 필요에 따라 이스케이프합니다.<br>`to_json('Fred said "Hi."'::text)` → `"Fred said \"Hi.\""`<br>`to_jsonb(row(42, 'Fred said "Hi."'::text))` → `{"f1": 42, "f2": "Fred said \"Hi.\""}` |
| `array_to_json ( anyarray [, boolean ] )` → `json`<br>SQL 배열을 JSON 배열로 변환합니다. 선택적인 불리언 매개변수가 참이면 최상위 배열 요소 사이에 줄 바꿈이 추가된다는 점을 제외하면 `to_json`과 동작이 같습니다.<br>`array_to_json('{{1,5},{99,100}}'::int[])` → `[[1,5],[99,100]]` |
| `json_array ( [ { value_expression [ FORMAT JSON ] } [, ...] ] [ { NULL | ABSENT } ON NULL ] [ RETURNING data_type [ FORMAT JSON [ ENCODING UTF8 ] ] ])`<br>`json_array ( [ query_expression ] [ RETURNING data_type [ FORMAT JSON [ ENCODING UTF8 ] ] ])`<br>일련의 `value_expression` 매개변수나 `query_expression`의 결과로 JSON 배열을 구성합니다. 후자는 단일 열을 반환하는 SELECT 쿼리여야 합니다. `ABSENT ON NULL`을 지정하면 NULL 값은 무시됩니다. `query_expression`을 사용하면 항상 그렇습니다. 쿼리가 행을 반환하지 않으면 빈 JSON 배열이 반환됩니다.<br>`json_array(1,true,json '{"a":null}')` → `[1, true, {"a":null}]`<br>`json_array(SELECT * FROM (VALUES(1),(2)) t)` → `[1, 2]` |
| `row_to_json ( record [, boolean ] )` → `json`<br>SQL 복합 값을 JSON 객체로 변환합니다. 선택적인 불리언 매개변수가 참이면 최상위 요소 사이에 줄 바꿈이 추가된다는 점을 제외하면 `to_json`과 동작이 같습니다.<br>`row_to_json(row(1,'foo'))` → `{"f1":1,"f2":"foo"}` |
| `json_build_array ( VARIADIC "any" )` → `json`<br>`jsonb_build_array ( VARIADIC "any" )` → `jsonb`<br>가변 인수 목록으로 요소의 타입이 서로 다를 수 있는 JSON 배열을 만듭니다. 각 인수는 `to_json`이나 `to_jsonb`에 따라 변환됩니다.<br>`json_build_array(1, 2, 'foo', 4, 5)` → `[1, 2, "foo", 4, 5]` |
| `json_build_object ( VARIADIC "any" )` → `json`<br>`jsonb_build_object ( VARIADIC "any" )` → `jsonb`<br>가변 인수 목록으로 JSON 객체를 만듭니다. 관례에 따라 인수 목록은 번갈아 나오는 키와 값으로 이루어집니다. 키 인수는 텍스트로 강제 변환되고, 값 인수는 `to_json`이나 `to_jsonb`에 따라 변환됩니다.<br>`json_build_object('foo', 1, 2, row(3,'bar'))` → `{"foo" : 1, "2" : {"f1":3,"f2":"bar"}}` |
| `json_object ( [ { key_expression { VALUE | ':' } value_expression [ FORMAT JSON [ ENCODING UTF8 ] ] }[, ...] ] [ { NULL | ABSENT } ON NULL ] [ { WITH | WITHOUT } UNIQUE [ KEYS ] ] [ RETURNING data_type [ FORMAT JSON [ ENCODING UTF8 ] ] ])`<br>주어진 모든 키/값 쌍으로 JSON 객체를 구성하고, 아무것도 주지 않으면 빈 객체를 구성합니다. `key_expression`은 JSON 키를 정의하는 스칼라 표현식이며 `text` 타입으로 변환됩니다. `NULL`일 수 없고 `json` 타입으로의 캐스트가 있는 타입에 속할 수도 없습니다. `WITH UNIQUE KEYS`를 지정하면 중복된 `key_expression`이 없어야 합니다. `ABSENT ON NULL`을 지정하면 `value_expression`이 `NULL`로 평가되는 쌍은 출력에서 생략됩니다. `NULL ON NULL`을 지정하거나 절을 생략하면 키가 `NULL` 값과 함께 포함됩니다.<br>`json_object('code' VALUE 'P123', 'title': 'Jaws')` → `{"code" : "P123", "title" : "Jaws"}` |
| `json_object ( text[] )` → `json`<br>`jsonb_object ( text[] )` → `jsonb`<br>텍스트 배열로 JSON 객체를 만듭니다. 배열은 구성원의 수가 짝수인 정확히 1차원이거나(이 경우 번갈아 나오는 키/값 쌍으로 받아들임), 각 내부 배열에 정확히 두 요소가 있는 2차원이어야 합니다(이 경우 키/값 쌍으로 받아들임). 모든 값은 JSON 문자열로 변환됩니다.<br>`json_object('{a, 1, b, "def", c, 3.5}')` → `{"a" : "1", "b" : "def", "c" : "3.5"}`<br>`json_object('{{a, 1}, {b, "def"}, {c, 3.5}}')` → `{"a" : "1", "b" : "def", "c" : "3.5"}` |
| `json_object ( keys text[], values text[] )` → `json`<br>`jsonb_object ( keys text[], values text[] )` → `jsonb`<br>이 형식의 `json_object`는 별도의 텍스트 배열에서 키와 값을 쌍으로 가져옵니다. 그 밖에는 인수가 하나인 형식과 동일합니다.<br>`json_object('{a,b}', '{1,2}')` → `{"a": "1", "b": "2"}` |
| `json ( expression [ FORMAT JSON [ ENCODING UTF8 ]] [ { WITH | WITHOUT } UNIQUE [ KEYS ]] )` → `json`<br>`text`나 (UTF8 인코딩의) `bytea` 문자열로 지정한 주어진 표현식을 JSON 값으로 변환합니다. `expression`이 NULL이면 SQL null 값이 반환됩니다. `WITH UNIQUE`를 지정하면 `expression`에 중복된 객체 키가 없어야 합니다.<br>`json('{"a":123, "b":[true,"foo"], "a":"bar"}')` → `{"a":123, "b":[true,"foo"], "a":"bar"}` |
| `json_scalar ( expression )`<br>주어진 SQL 스칼라 값을 JSON 스칼라 값으로 변환합니다. 입력이 NULL이면 SQL null이 반환됩니다. 입력이 숫자나 불리언 값이면 대응하는 JSON 숫자나 불리언 값이 반환됩니다. 다른 값의 경우 JSON 문자열이 반환됩니다.<br>`json_scalar(123.45)` → `123.45`<br>`json_scalar(CURRENT_TIMESTAMP)` → `"2022-05-10T10:51:04.62128-04:00"` |
| `json_serialize ( expression [ FORMAT JSON [ ENCODING UTF8 ] ] [ RETURNING data_type [ FORMAT JSON [ ENCODING UTF8 ] ] ] )`<br>SQL/JSON 표현식을 문자열이나 바이너리 문자열로 변환합니다. `expression`은 임의의 JSON 타입, 임의의 문자열 타입, UTF8 인코딩의 `bytea`일 수 있습니다. `RETURNING`에 사용하는 반환 타입은 임의의 문자열 타입이나 `bytea`일 수 있습니다. 기본값은 `text`입니다.<br>`json_serialize('{ "a" : 1 } ' RETURNING bytea)` → `\x7b20226122203a2031207d20` |

[표 9.51](#FUNCTIONS-SQLJSON-MISC)에 JSON을 검사하는 SQL/JSON 기능이 자세히 나와 있습니다.

<a id="FUNCTIONS-SQLJSON-MISC"></a>**표 9.51. SQL/JSON 검사 함수**

| 함수 시그니처<br>설명<br>예 |
| --- |
| `expression IS [ NOT ] JSON [ { VALUE | SCALAR | ARRAY | OBJECT } ] [ { WITH | WITHOUT } UNIQUE [ KEYS ] ]`<br>이 술어는 `expression`을 (지정한 타입의) JSON으로 구문 분석할 수 있는지 검사합니다. `SCALAR`, `ARRAY` 또는 `OBJECT`를 지정하면 JSON이 그 특정 타입인지 검사합니다. `WITH UNIQUE KEYS`를 지정하면 `expression` 안의 모든 객체에 중복 키가 있는지도 검사합니다.<br>`SELECT js,`<br>`  js IS JSON "json?",`<br>`  js IS JSON SCALAR "scalar?",`<br>`  js IS JSON OBJECT "object?",`<br>`  js IS JSON ARRAY "array?"`<br>`FROM (VALUES`<br>`      ('123'), ('"abc"'), ('{"a": "b"}'), ('[1,2]'),('abc')) foo(js);`<br>`     js     | json? | scalar? | object? | array?`<br>`------------+-------+---------+---------+--------`<br>` 123        | t     | t       | f       | f`<br>` "abc"      | t     | t       | f       | f`<br>` {"a": "b"} | t     | f       | t       | f`<br>` [1,2]      | t     | f       | f       | t`<br>` abc        | f     | f       | f       | f`<br>`SELECT js,`<br>`  js IS JSON OBJECT "object?",`<br>`  js IS JSON ARRAY "array?",`<br>`  js IS JSON ARRAY WITH UNIQUE KEYS "array w. UK?",`<br>`  js IS JSON ARRAY WITHOUT UNIQUE KEYS "array w/o UK?"`<br>`FROM (VALUES ('[{"a":"1"},`<br>` {"b":"2","b":"3"}]')) foo(js);`<br>`-[ RECORD 1 ]-+--------------------`<br>`js            | [{"a":"1"},        +`<br>`              |  {"b":"2","b":"3"}]`<br>`object?       | f`<br>`array?        | t`<br>`array w. UK?  | f`<br>`array w/o UK? | t` |

[표 9.52](#FUNCTIONS-JSON-PROCESSING-TABLE)에 `json`과 `jsonb` 값을 처리하는 데 사용할 수 있는 함수가 나와 있습니다.

<a id="FUNCTIONS-JSON-PROCESSING-TABLE"></a>**표 9.52. JSON 처리 함수**

| 함수<br>설명<br>예 |
| --- |
| `json_array_elements ( json )` → `setof json`<br>`jsonb_array_elements ( jsonb )` → `setof jsonb`<br>최상위 JSON 배열을 JSON 값의 집합으로 펼칩니다.<br>`SELECT * FROM json_array_elements('[1,true, [2,false]]')` →<br>`   value`<br>`-----------`<br>` 1`<br>` true`<br>` [2,false]` |
| `json_array_elements_text ( json )` → `setof text`<br>`jsonb_array_elements_text ( jsonb )` → `setof text`<br>최상위 JSON 배열을 `text` 값의 집합으로 펼칩니다.<br>`SELECT * FROM json_array_elements_text('["foo", "bar"]')` →<br>`   value`<br>`-----------`<br>` foo`<br>` bar` |
| `json_array_length ( json )` → `integer`<br>`jsonb_array_length ( jsonb )` → `integer`<br>최상위 JSON 배열의 요소 개수를 반환합니다.<br>`json_array_length('[1,2,3,{"f1":1,"f2":[5,6]},4]')` → `5`<br>`jsonb_array_length('[]')` → `0` |
| `json_each ( json )` → `setof record ( key text, value json )`<br>`jsonb_each ( jsonb )` → `setof record ( key text, value jsonb )`<br>최상위 JSON 객체를 키/값 쌍의 집합으로 펼칩니다.<br>`SELECT * FROM json_each('{"a":"foo", "b":"bar"}')` →<br>` key | value`<br>`-----+-------`<br>` a   | "foo"`<br>` b   | "bar"` |
| `json_each_text ( json )` → `setof record ( key text, value text )`<br>`jsonb_each_text ( jsonb )` → `setof record ( key text, value text )`<br>최상위 JSON 객체를 키/값 쌍의 집합으로 펼칩니다. 반환되는 `value`는 `text` 타입입니다.<br>`SELECT * FROM json_each_text('{"a":"foo", "b":"bar"}')` →<br>` key | value`<br>`-----+-------`<br>` a   | foo`<br>` b   | bar` |
| `json_extract_path ( from_json json, VARIADIC path_elems text[] )` → `json`<br>`jsonb_extract_path ( from_json jsonb, VARIADIC path_elems text[] )` → `jsonb`<br>지정한 경로의 JSON 하위 객체를 추출합니다. (`#>` 연산자와 기능상 동등하지만, 경로를 가변 인수 목록으로 쓰는 것이 더 편리한 경우가 있습니다.)<br>`json_extract_path('{"f2":{"f3":1},"f4":{"f5":99,"f6":"foo"}}', 'f4', 'f6')` → `"foo"` |
| `json_extract_path_text ( from_json json, VARIADIC path_elems text[] )` → `text`<br>`jsonb_extract_path_text ( from_json jsonb, VARIADIC path_elems text[] )` → `text`<br>지정한 경로의 JSON 하위 객체를 `text`로 추출합니다. (`#>>` 연산자와 기능상 동등합니다.)<br>`json_extract_path_text('{"f2":{"f3":1},"f4":{"f5":99,"f6":"foo"}}', 'f4', 'f6')` → `foo` |
| `json_object_keys ( json )` → `setof text`<br>`jsonb_object_keys ( jsonb )` → `setof text`<br>최상위 JSON 객체에 있는 키의 집합을 반환합니다.<br>`SELECT * FROM json_object_keys('{"f1":"abc","f2":{"f3":"a", "f4":"b"}}')` →<br>` json_object_keys`<br>`------------------`<br>` f1`<br>` f2` |
| `json_populate_record ( base anyelement, from_json json )` → `anyelement`<br>`jsonb_populate_record ( base anyelement, from_json jsonb )` → `anyelement`<br>최상위 JSON 객체를 `base` 인수의 복합 타입을 가진 행으로 펼칩니다. JSON 객체에서 이름이 출력 행 타입의 열 이름과 일치하는 필드를 검색하여 그 값을 출력의 해당 열에 삽입합니다. (어떤 출력 열 이름에도 대응하지 않는 필드는 무시됩니다.) 일반적으로 `base`의 값은 단지 `NULL`이며, 이는 어떤 객체 필드와도 일치하지 않는 출력 열이 null로 채워진다는 의미입니다. 하지만 `base`가 `NULL`이 아니면 일치하지 않는 열에 그 안에 들어 있는 값을 사용합니다.<br>JSON 값을 출력 열의 SQL 타입으로 변환하기 위해 다음 규칙을 순서대로 적용합니다.<br>• JSON null 값은 모든 경우에 SQL null로 변환됩니다.<br>• 출력 열이 `json`이나 `jsonb` 타입이면 JSON 값이 그대로 재현됩니다.<br>• 출력 열이 복합(행) 타입이고 JSON 값이 JSON 객체이면, 이 규칙을 재귀적으로 적용하여 객체의 필드를 출력 행 타입의 열로 변환합니다.<br>• 마찬가지로 출력 열이 배열 타입이고 JSON 값이 JSON 배열이면, 이 규칙을 재귀적으로 적용하여 JSON 배열의 요소를 출력 배열의 요소로 변환합니다.<br>• 그 밖에 JSON 값이 문자열이면 문자열의 내용을 열 데이터 타입의 입력 변환 함수에 전달합니다.<br>• 그 밖의 경우에는 JSON 값의 일반적인 텍스트 표현을 열 데이터 타입의 입력 변환 함수에 전달합니다.<br>아래 예제에서는 상수 JSON 값을 사용하지만, 일반적으로는 쿼리의 `FROM` 절에 있는 다른 테이블의 `json`이나 `jsonb` 열을 래터럴로 참조합니다. `json_populate_record`를 `FROM` 절에 쓰는 것이 좋은 방법입니다. 추출된 모든 열을 중복된 함수 호출 없이 사용할 수 있기 때문입니다.<br>`CREATE TYPE subrowtype AS (d int, e text); CREATE TYPE myrowtype AS (a int, b text[], c subrowtype);`<br>`SELECT * FROM json_populate_record(NULL::myrowtype, '{"a": 1, "b": ["2", "a b"], "c": {"d": 4, "e": "a b c"}, "x": "foo"}')` →<br>` a |   b       |      c`<br>`---+-----------+-------------`<br>` 1 | {2,"a b"} | (4,"a b c")` |
| `jsonb_populate_record_valid ( base anyelement, from_json json )` → `boolean`<br>`jsonb_populate_record`를 검사하는 함수입니다. 주어진 입력 JSON 객체에 대해 입력 `jsonb_populate_record`가 오류 없이 끝나면, 즉 유효한 입력이면 `true`를, 그러지 않으면 `false`를 반환합니다.<br>`CREATE TYPE jsb_char2 AS (a char(2));`<br>`SELECT jsonb_populate_record_valid(NULL::jsb_char2, '{"a": "aaa"}');` →<br>` jsonb_populate_record_valid`<br>`-----------------------------`<br>` f`<br>`(1 row)`<br>`SELECT * FROM jsonb_populate_record(NULL::jsb_char2, '{"a": "aaa"}') q;` →<br>`ERROR:  value too long for type character(2)`<br>`SELECT jsonb_populate_record_valid(NULL::jsb_char2, '{"a": "aa"}');` →<br>` jsonb_populate_record_valid`<br>`-----------------------------`<br>` t`<br>`(1 row)`<br>`SELECT * FROM jsonb_populate_record(NULL::jsb_char2, '{"a": "aa"}') q;` →<br>` a`<br>`----`<br>` aa`<br>`(1 row)` |
| `json_populate_recordset ( base anyelement, from_json json )` → `setof anyelement`<br>`jsonb_populate_recordset ( base anyelement, from_json jsonb )` → `setof anyelement`<br>객체로 이루어진 최상위 JSON 배열을 `base` 인수의 복합 타입을 가진 행의 집합으로 펼칩니다. JSON 배열의 각 요소는 위에서 `json[b]_populate_record`에 대해 설명한 것처럼 처리됩니다.<br>`CREATE TYPE twoints AS (a int, b int);`<br>`SELECT * FROM json_populate_recordset(NULL::twoints, '[{"a":1,"b":2}, {"a":3,"b":4}]')` →<br>` a | b`<br>`---+---`<br>` 1 | 2`<br>` 3 | 4` |
| `json_to_record ( json )` → `record`<br>`jsonb_to_record ( jsonb )` → `record`<br>최상위 JSON 객체를 `AS` 절로 정의한 복합 타입을 가진 행으로 펼칩니다. (`record`를 반환하는 모든 함수와 마찬가지로, 호출하는 쿼리는 `AS` 절로 레코드의 구조를 명시적으로 정의해야 합니다.) 출력 레코드는 위에서 `json[b]_populate_record`에 대해 설명한 것과 같은 방식으로 JSON 객체의 필드에서 채워집니다. 입력 레코드 값이 없으므로 일치하지 않는 열은 항상 null로 채워집니다.<br>`CREATE TYPE myrowtype AS (a int, b text);`<br>`SELECT * FROM json_to_record('{"a":1,"b":[1,2,3],"c":[1,2,3],"e":"bar","r": {"a": 123, "b": "a b c"}}') AS x(a int, b text, c int[], d text, r myrowtype)` →<br>` a |    b    |    c    | d |       r`<br>`---+---------+---------+---+---------------`<br>` 1 | [1,2,3] | {1,2,3} |   | (123,"a b c")` |
| `json_to_recordset ( json )` → `setof record`<br>`jsonb_to_recordset ( jsonb )` → `setof record`<br>객체로 이루어진 최상위 JSON 배열을 `AS` 절로 정의한 복합 타입을 가진 행의 집합으로 펼칩니다. (`record`를 반환하는 모든 함수와 마찬가지로, 호출하는 쿼리는 `AS` 절로 레코드의 구조를 명시적으로 정의해야 합니다.) JSON 배열의 각 요소는 위에서 `json[b]_populate_record`에 대해 설명한 것처럼 처리됩니다.<br>`SELECT * FROM json_to_recordset('[{"a":1,"b":"foo"}, {"a":"2","c":"bar"}]') AS x(a int, b text)` →<br>` a |  b`<br>`---+-----`<br>` 1 | foo`<br>` 2 |` |
| `jsonb_set ( jsonb_in jsonb, path text[], replacement jsonb [, create_if_missing boolean ] )` → `jsonb`<br>`path`가 지정하는 항목을 `replacement`로 바꾼 `jsonb_in`을 반환합니다. 또는 `create_if_missing`이 참이고(기본값) `path`가 지정하는 항목이 존재하지 않으면 `replacement`를 추가하여 반환합니다. 경로의 앞선 모든 단계가 존재해야 하며, 그러지 않으면 `jsonb_in`이 그대로 반환됩니다. 경로 지향 연산자와 마찬가지로 `path`에 나타나는 음의 정수는 JSON 배열의 끝에서부터 셉니다. 마지막 경로 단계가 범위를 벗어난 배열 인덱스이고 `create_if_missing`이 참이면, 새 값은 인덱스가 음수이면 배열의 시작에, 양수이면 배열의 끝에 추가됩니다.<br>`jsonb_set('[{"f1":1,"f2":null},2,null,3]', '{0,f1}', '[2,3,4]', false)` → `[{"f1": [2, 3, 4], "f2": null}, 2, null, 3]`<br>`jsonb_set('[{"f1":1,"f2":null},2]', '{0,f3}', '[2,3,4]')` → `[{"f1": 1, "f2": null, "f3": [2, 3, 4]}, 2]` |
| `jsonb_set_lax ( jsonb_in jsonb, path text[], replacement jsonb [, create_if_missing boolean [, null_value_treatment text ]] )` → `jsonb`<br>`replacement`가 `NULL`이 아니면 `jsonb_set`과 동일하게 동작합니다. 그러지 않으면 `null_value_treatment`의 값에 따라 동작하며, 그 값은 `'raise_exception'`, `'use_json_null'`, `'delete_key'`, `'return_target'` 가운데 하나여야 합니다. 기본값은 `'use_json_null'`입니다.<br>`jsonb_set_lax('[{"f1":1,"f2":null},2,null,3]', '{0,f1}', null)` → `[{"f1": null, "f2": null}, 2, null, 3]`<br>`jsonb_set_lax('[{"f1":99,"f2":null},2]', '{0,f3}', null, true, 'return_target')` → `[{"f1": 99, "f2": null}, 2]` |
| `jsonb_insert ( jsonb_in jsonb, path text[], replacement jsonb [, insert_after boolean ] )` → `jsonb`<br>`replacement`를 삽입한 `jsonb_in`을 반환합니다. `path`가 지정하는 항목이 배열 요소이면, `insert_after`가 거짓이면(기본값) 그 항목 앞에, `insert_after`가 참이면 그 뒤에 `replacement`가 삽입됩니다. `path`가 지정하는 항목이 객체 필드이면, 객체에 이미 그 키가 없는 경우에만 `replacement`가 삽입됩니다. 경로의 앞선 모든 단계가 존재해야 하며, 그러지 않으면 `jsonb_in`이 그대로 반환됩니다. 경로 지향 연산자와 마찬가지로 `path`에 나타나는 음의 정수는 JSON 배열의 끝에서부터 셉니다. 마지막 경로 단계가 범위를 벗어난 배열 인덱스이면, 새 값은 인덱스가 음수이면 배열의 시작에, 양수이면 배열의 끝에 추가됩니다.<br>`jsonb_insert('{"a": [0,1,2]}', '{a, 1}', '"new_value"')` → `{"a": [0, "new_value", 1, 2]}`<br>`jsonb_insert('{"a": [0,1,2]}', '{a, 1}', '"new_value"', true)` → `{"a": [0, 1, "new_value", 2]}` |
| `json_strip_nulls ( target json [,strip_in_arrays boolean ] )` → `json`<br>`jsonb_strip_nulls ( target jsonb [,strip_in_arrays boolean ] )` → `jsonb`<br>주어진 JSON 값에서 null 값을 가진 모든 객체 필드를 재귀적으로 삭제합니다. `strip_in_arrays`가 참이면(기본값은 거짓) null 배열 요소도 제거됩니다. 그러지 않으면 제거되지 않습니다. 단독 null 값은 절대 제거되지 않습니다.<br>`json_strip_nulls('[{"f1":1, "f2":null}, 2, null, 3]')` → `[{"f1":1},2,null,3]`<br>`jsonb_strip_nulls('[1,2,null,3,4]', true)` → `[1,2,3,4]` |
| `jsonb_path_exists ( target jsonb, path jsonpath [, vars jsonb [, silent boolean ]] )` → `boolean`<br>지정한 JSON 값에 대해 JSON 경로가 항목을 하나라도 반환하는지 확인합니다. (이는 SQL 표준 JSON 경로 표현식에만 유용하며 [술어 검사 표현식](#FUNCTIONS-SQLJSON-CHECK-EXPRESSIONS)에는 유용하지 않습니다. 후자는 항상 값을 반환하기 때문입니다.) `vars` 인수를 지정하면 JSON 객체여야 하며, 그 필드는 `jsonpath` 표현식에 대입할 이름 있는 값을 제공합니다. `silent` 인수를 지정했고 `true`이면, 함수는 `@?`와 `@@` 연산자와 같은 오류를 억제합니다.<br>`jsonb_path_exists('{"a":[1,2,3,4,5]}', '$.a[*] ? (@ >= $min && @ <= $max)', '{"min":2, "max":4}')` → `t` |
| `jsonb_path_match ( target jsonb, path jsonpath [, vars jsonb [, silent boolean ]] )` → `boolean`<br>지정한 JSON 값에 대한 JSON 경로 술어 검사의 SQL 불리언 결과를 반환합니다. (이는 [술어 검사 표현식](#FUNCTIONS-SQLJSON-CHECK-EXPRESSIONS)에만 유용하며 SQL 표준 JSON 경로 표현식에는 유용하지 않습니다. 경로 결과가 단일 불리언 값이 아니면 실패하거나 `NULL`을 반환하기 때문입니다.) 선택적인 `vars`와 `silent` 인수는 `jsonb_path_exists`와 똑같이 작용합니다.<br>`jsonb_path_match('{"a":[1,2,3,4,5]}', 'exists($.a[*] ? (@ >= $min && @ <= $max))', '{"min":2, "max":4}')` → `t` |
| `jsonb_path_query ( target jsonb, path jsonpath [, vars jsonb [, silent boolean ]] )` → `setof jsonb`<br>지정한 JSON 값에 대해 JSON 경로가 반환하는 모든 JSON 항목을 반환합니다. SQL 표준 JSON 경로 표현식의 경우 `target`에서 선택한 JSON 값을 반환합니다. [술어 검사 표현식](#FUNCTIONS-SQLJSON-CHECK-EXPRESSIONS)의 경우 술어 검사의 결과인 `true`, `false` 또는 `null`을 반환합니다. 선택적인 `vars`와 `silent` 인수는 `jsonb_path_exists`와 똑같이 작용합니다.<br>`SELECT * FROM jsonb_path_query('{"a":[1,2,3,4,5]}', '$.a[*] ? (@ >= $min && @ <= $max)', '{"min":2, "max":4}')` →<br>` jsonb_path_query`<br>`------------------`<br>` 2`<br>` 3`<br>` 4` |
| `jsonb_path_query_array ( target jsonb, path jsonpath [, vars jsonb [, silent boolean ]] )` → `jsonb`<br>지정한 JSON 값에 대해 JSON 경로가 반환하는 모든 JSON 항목을 JSON 배열로 반환합니다. 매개변수는 `jsonb_path_query`와 같습니다.<br>`jsonb_path_query_array('{"a":[1,2,3,4,5]}', '$.a[*] ? (@ >= $min && @ <= $max)', '{"min":2, "max":4}')` → `[2, 3, 4]` |
| `jsonb_path_query_first ( target jsonb, path jsonpath [, vars jsonb [, silent boolean ]] )` → `jsonb`<br>지정한 JSON 값에 대해 JSON 경로가 반환하는 첫 번째 JSON 항목을 반환하고, 결과가 없으면 `NULL`을 반환합니다. 매개변수는 `jsonb_path_query`와 같습니다.<br>`jsonb_path_query_first('{"a":[1,2,3,4,5]}', '$.a[*] ? (@ >= $min && @ <= $max)', '{"min":2, "max":4}')` → `2` |
| `jsonb_path_exists_tz ( target jsonb, path jsonpath [, vars jsonb [, silent boolean ]] )` → `boolean`<br>`jsonb_path_match_tz ( target jsonb, path jsonpath [, vars jsonb [, silent boolean ]] )` → `boolean`<br>`jsonb_path_query_tz ( target jsonb, path jsonpath [, vars jsonb [, silent boolean ]] )` → `setof jsonb`<br>`jsonb_path_query_array_tz ( target jsonb, path jsonpath [, vars jsonb [, silent boolean ]] )` → `jsonb`<br>`jsonb_path_query_first_tz ( target jsonb, path jsonpath [, vars jsonb [, silent boolean ]] )` → `jsonb`<br>이 함수들은 시간대를 인식하는 변환이 필요한 날짜/시간 값의 비교를 지원한다는 점을 제외하면, 위에서 설명한 `_tz` 접미사가 없는 대응 함수와 똑같이 작용합니다. 아래 예제에서는 날짜만 있는 값 `2015-08-02`를 시간대 있는 타임스탬프로 해석해야 하므로 결과가 현재 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 설정에 따라 달라집니다. 이러한 의존성 때문에 이 함수들은 stable로 표시되어 있으며, 이는 인덱스에 사용할 수 없다는 의미입니다. 대응 함수는 immutable이므로 인덱스에 사용할 수 있지만, 그런 비교를 요청하면 오류를 발생시킵니다.<br>`jsonb_path_exists_tz('["2015-08-01 12:00:00-05"]', '$[*] ? (@.datetime() < "2015-08-02".datetime())')` → `t` |
| `jsonb_pretty ( jsonb )` → `text`<br>주어진 JSON 값을 보기 좋게 들여쓴 텍스트로 변환합니다.<br>`jsonb_pretty('[{"f1":1,"f2":null}, 2]')` →<br>`[`<br>`    {`<br>`        "f1": 1,`<br>`        "f2": null`<br>`    },`<br>`    2`<br>`]` |
| `json_typeof ( json )` → `text`<br>`jsonb_typeof ( jsonb )` → `text`<br>최상위 JSON 값의 타입을 텍스트 문자열로 반환합니다. 가능한 타입은 `object`, `array`, `string`, `number`, `boolean`, `null`입니다. (`null` 결과를 SQL NULL과 혼동하지 않아야 합니다. 예제를 참고하세요.)<br>`json_typeof('-123.4')` → `number`<br>`json_typeof('null'::json)` → `null`<br>`json_typeof(NULL::json) IS NULL` → `t` |

## 9.17.2. SQL/JSON 경로 언어 {#FUNCTIONS-SQLJSON-PATH}

SQL/JSON 경로 표현식은 XML 내용에 접근하는 데 사용하는 XPath 표현식과 비슷하게 JSON 값에서 가져올 항목을 지정합니다. PostgreSQL에서 경로 표현식은 `jsonpath` 데이터 타입으로 구현되며, [8.14.7절](datatype-json.md#DATATYPE-JSONPATH)에서 설명하는 모든 요소를 사용할 수 있습니다.

JSON 쿼리 함수와 연산자는 제공된 경로 표현식을 *경로 엔진*에 전달하여 평가합니다. 표현식이 쿼리 대상 JSON 데이터와 일치하면 대응하는 JSON 항목이나 항목의 집합이 반환됩니다. 일치하는 것이 없으면 함수에 따라 결과는 `NULL`, `false` 또는 오류가 됩니다. 경로 표현식은 SQL/JSON 경로 언어로 작성하며 산술 표현식과 함수를 포함할 수 있습니다.

경로 표현식은 `jsonpath` 데이터 타입이 허용하는 요소의 시퀀스로 이루어집니다. 경로 표현식은 보통 왼쪽에서 오른쪽으로 평가되지만 괄호를 사용하여 연산 순서를 바꿀 수 있습니다. 평가에 성공하면 JSON 항목의 시퀀스가 생성되고, 평가 결과는 지정한 계산을 완료하는 JSON 쿼리 함수로 반환됩니다.

쿼리 대상 JSON 값(*컨텍스트 항목*)을 참조하려면 경로 표현식에서 `$` 변수를 사용합니다. 경로의 첫 번째 요소는 항상 `$`여야 합니다. 그 뒤에 하나 이상의 [접근자 연산자](datatype-json.md#TYPE-JSONPATH-ACCESSORS)가 올 수 있으며, 이들은 JSON 구조를 한 수준씩 내려가면서 컨텍스트 항목의 하위 항목을 가져옵니다. 각 접근자 연산자는 이전 평가 단계의 결과에 작용하여, 각 입력 항목에서 0개, 1개 또는 그 이상의 출력 항목을 생성합니다.

예를 들어 다음과 같이 구문 분석하려는 GPS 추적기의 JSON 데이터가 있다고 가정해 보겠습니다.

```sql
SELECT '{
  "track": {
    "segments": [
      {
        "location":   [ 47.763, 13.4034 ],
        "start time": "2018-10-14 10:05:14",
        "HR": 73
      },
      {
        "location":   [ 47.706, 13.2635 ],
        "start time": "2018-10-14 10:39:21",
        "HR": 135
      }
    ]
  }
}' AS json \gset
```

(위의 예제를 psql에 복사해 붙여 넣으면 다음 예제들을 위한 준비를 할 수 있습니다. 그러면 psql은 `:'json'`을 JSON 값이 들어 있는 적절히 따옴표로 묶인 문자열 상수로 확장합니다.)

사용 가능한 트랙 세그먼트를 가져오려면 `.key` 접근자 연산자를 사용하여 바깥쪽 JSON 객체를 따라 내려가야 합니다. 예를 들면 다음과 같습니다.

```text
=> SELECT jsonb_path_query(:'json', '$.track.segments');
                                                                         jsonb_path_query
-----------------------------------------------------------​-----------------------------------------------------------​---------------------------------------------
 [{"HR": 73, "location": [47.763, 13.4034], "start time": "2018-10-14 10:05:14"}, {"HR": 135, "location": [47.706, 13.2635], "start time": "2018-10-14 10:39:21"}]
```

배열의 내용을 가져오려면 보통 `[*]` 연산자를 사용합니다. 다음 예제는 사용 가능한 모든 트랙 세그먼트의 위치 좌표를 반환합니다.

```text
=> SELECT jsonb_path_query(:'json', '$.track.segments[*].location');
 jsonb_path_query
-------------------
 [47.763, 13.4034]
 [47.706, 13.2635]
```

여기에서는 전체 JSON 입력 값(`$`)에서 시작한 다음, `.track` 접근자가 `"track"` 객체 키와 연결된 JSON 객체를 선택하고, `.segments` 접근자가 그 객체 안의 `"segments"` 키와 연결된 JSON 배열을 선택하고, `[*]` 접근자가 그 배열의 각 요소를 선택하고(일련의 항목을 생성), `.location` 접근자가 그 각 객체 안의 `"location"` 키와 연결된 JSON 배열을 선택했습니다. 이 예제에서는 각 객체에 `"location"` 키가 있었습니다. 하지만 그 키가 없는 객체가 있었다면 `.location` 접근자는 그 입력 항목에 대해 단순히 아무 출력도 생성하지 않았을 것입니다.

첫 번째 세그먼트의 좌표만 반환하려면 `[]` 접근자 연산자에 해당하는 첨자를 지정하면 됩니다. JSON 배열 인덱스는 0부터 시작한다는 점을 기억하세요.

```text
=> SELECT jsonb_path_query(:'json', '$.track.segments[0].location');
 jsonb_path_query
-------------------
 [47.763, 13.4034]
```

각 경로 평가 단계의 결과는 [9.17.2.3절](#FUNCTIONS-SQLJSON-PATH-OPERATORS)에 나열된 하나 이상의 `jsonpath` 연산자와 메서드로 처리할 수 있습니다. 각 메서드 이름 앞에는 점이 있어야 합니다. 예를 들어 다음과 같이 배열의 크기를 얻을 수 있습니다.

```text
=> SELECT jsonb_path_query(:'json', '$.track.segments.size()');
 jsonb_path_query
------------------
 2
```

경로 표현식 안에서 `jsonpath` 연산자와 메서드를 사용하는 더 많은 예제는 아래의 [9.17.2.3절](#FUNCTIONS-SQLJSON-PATH-OPERATORS)에 있습니다.

경로에는 SQL의 `WHERE` 절과 비슷하게 작동하는 *필터 표현식*도 포함할 수 있습니다. 필터 표현식은 물음표로 시작하고 괄호 안에 조건을 제공합니다.

```text
? (condition)
```

필터 표현식은 적용할 경로 평가 단계 바로 뒤에 써야 합니다. 그 단계의 결과는 제공된 조건을 만족하는 항목만 포함하도록 필터링됩니다. SQL/JSON은 3값 논리를 정의하므로 조건은 `true`, `false` 또는 `unknown`을 생성할 수 있습니다. `unknown` 값은 SQL `NULL`과 같은 역할을 하며 `IS UNKNOWN` 술어로 검사할 수 있습니다. 이후의 경로 평가 단계는 필터 표현식이 `true`를 반환한 항목만 사용합니다.

필터 표현식에 사용할 수 있는 함수와 연산자는 [표 9.54](#FUNCTIONS-SQLJSON-FILTER-EX-TABLE)에 나열되어 있습니다. 필터 표현식 안에서 `@` 변수는 고려 중인 값(즉, 앞선 경로 단계의 결과 하나)을 나타냅니다. `@` 뒤에 접근자 연산자를 써서 구성 항목을 가져올 수 있습니다.

예를 들어 130보다 높은 심박수 값을 모두 가져오려고 한다고 가정해 보겠습니다. 다음과 같이 할 수 있습니다.

```text
=> SELECT jsonb_path_query(:'json', '$.track.segments[*].HR ? (@ > 130)');
 jsonb_path_query
------------------
 135
```

그런 값이 있는 세그먼트의 시작 시간을 얻으려면, 시작 시간을 선택하기 전에 관련 없는 세그먼트를 걸러내야 합니다. 따라서 필터 표현식은 이전 단계에 적용되고 조건에 사용하는 경로도 달라집니다.

```text
=> SELECT jsonb_path_query(:'json', '$.track.segments[*] ? (@.HR > 130)."start time"');
   jsonb_path_query
-----------------------
 "2018-10-14 10:39:21"
```

필요하면 여러 필터 표현식을 차례로 사용할 수 있습니다. 다음 예제는 관련 좌표의 위치와 높은 심박수 값이 들어 있는 모든 세그먼트의 시작 시간을 선택합니다.

```text
=> SELECT jsonb_path_query(:'json', '$.track.segments[*] ? (@.location[1] < 13.4) ? (@.HR > 130)."start time"');
   jsonb_path_query
-----------------------
 "2018-10-14 10:39:21"
```

서로 다른 중첩 수준에서 필터 표현식을 사용하는 것도 허용됩니다. 다음 예제는 먼저 위치를 기준으로 모든 세그먼트를 필터링한 다음, 이 세그먼트들에 높은 심박수 값이 있으면 반환합니다.

```text
=> SELECT jsonb_path_query(:'json', '$.track.segments[*] ? (@.location[1] < 13.4).HR ? (@ > 130)');
 jsonb_path_query
------------------
 135
```

필터 표현식을 서로 중첩할 수도 있습니다. 이 예제는 트랙에 심박수 값이 높은 세그먼트가 하나라도 있으면 트랙의 크기를, 그러지 않으면 빈 시퀀스를 반환합니다.

```text
=> SELECT jsonb_path_query(:'json', '$.track ? (exists(@.segments[*] ? (@.HR > 130))).segments.size()');
 jsonb_path_query
------------------
 2
```

### 9.17.2.1. SQL 표준과의 차이점 {#FUNCTIONS-SQLJSON-DEVIATIONS}

PostgreSQL의 SQL/JSON 경로 언어 구현에는 SQL/JSON 표준과 다음과 같은 차이점이 있습니다.

#### 9.17.2.1.1. 불리언 술어 검사 표현식 {#FUNCTIONS-SQLJSON-CHECK-EXPRESSIONS}

SQL 표준에 대한 확장으로 PostgreSQL 경로 표현식은 불리언 술어일 수 있지만, SQL 표준은 필터 안에서만 술어를 허용합니다. SQL 표준 경로 표현식은 쿼리 대상 JSON 값의 관련 요소를 반환하지만, 술어 검사 표현식은 술어의 단일 3값 `jsonb` 결과인 `true`, `false` 또는 `null`을 반환합니다. 예를 들어 다음과 같은 SQL 표준 필터 표현식을 작성할 수 있습니다.

```text
=> SELECT jsonb_path_query(:'json', '$.track.segments ?(@[*].HR > 130)');
                                jsonb_path_query
-----------------------------------------------------------​----------------------
 {"HR": 135, "location": [47.706, 13.2635], "start time": "2018-10-14 10:39:21"}
```

비슷한 술어 검사 표현식은 단순히 일치하는 것이 있음을 나타내는 `true`를 반환합니다.

```text
=> SELECT jsonb_path_query(:'json', '$.track.segments[*].HR > 130');
 jsonb_path_query
------------------
 true
```

!!! note "Note"

    술어 검사 표현식은 `@@` 연산자(와 `jsonb_path_match` 함수)에 필요하며, `@?` 연산자(나 `jsonb_path_exists` 함수)와 함께 사용하지 않아야 합니다.

#### 9.17.2.1.2. 정규 표현식 해석 {#FUNCTIONS-SQLJSON-REGULAR-EXPRESSION-DEVIATION}

[9.17.2.4절](#JSONPATH-REGULAR-EXPRESSIONS)에서 설명하는 것처럼 `like_regex` 필터에 사용하는 정규 표현식 패턴의 해석에는 사소한 차이가 있습니다.

### 9.17.2.2. strict 모드와 lax 모드 {#FUNCTIONS-SQLJSON-STRICT-AND-LAX-MODES}

JSON 데이터를 쿼리할 때 경로 표현식이 실제 JSON 데이터 구조와 일치하지 않을 수 있습니다. 객체의 존재하지 않는 멤버나 배열의 존재하지 않는 요소에 접근하려는 시도는 구조적 오류로 정의됩니다. SQL/JSON 경로 표현식에는 구조적 오류를 처리하는 두 가지 모드가 있습니다.

-   lax(기본값): 경로 엔진이 쿼리 대상 데이터를 지정한 경로에 암시적으로 맞춥니다. 아래에서 설명하는 방법으로 고칠 수 없는 구조적 오류는 억제되어 일치하는 것이 없게 됩니다.

-   strict: 구조적 오류가 발생하면 오류가 발생합니다.

lax 모드는 JSON 데이터가 예상한 스키마를 따르지 않을 때 JSON 문서와 경로 표현식을 쉽게 매칭할 수 있게 합니다. 피연산자가 특정 연산의 요구 사항에 맞지 않으면, 연산을 수행하기 전에 자동으로 SQL/JSON 배열로 감싸거나 그 요소를 SQL/JSON 시퀀스로 변환하여 풀 수 있습니다. 또한 비교 연산자는 lax 모드에서 피연산자를 자동으로 풀므로 SQL/JSON 배열을 바로 비교할 수 있습니다. 크기가 1인 배열은 그 유일한 요소와 같은 것으로 간주됩니다. 다음과 같은 경우에는 자동 풀기를 수행하지 않습니다.

-   경로 표현식에 각각 배열의 타입과 요소 개수를 반환하는 `type()`이나 `size()` 메서드가 있는 경우.

-   쿼리 대상 JSON 데이터에 중첩 배열이 있는 경우. 이 경우 가장 바깥쪽 배열만 풀리고 모든 내부 배열은 그대로 유지됩니다. 따라서 암시적 풀기는 각 경로 평가 단계 안에서 한 수준만 내려갈 수 있습니다.

예를 들어 위에 나온 GPS 데이터를 쿼리할 때 lax 모드를 사용하면 데이터가 세그먼트의 배열을 저장한다는 사실을 신경 쓰지 않아도 됩니다.

```text
=> SELECT jsonb_path_query(:'json', 'lax $.track.segments.location');
 jsonb_path_query
-------------------
 [47.763, 13.4034]
 [47.706, 13.2635]
```

strict 모드에서는 지정한 경로가 쿼리 대상 JSON 문서의 구조와 정확히 일치해야 하므로, 이 경로 표현식을 사용하면 오류가 발생합니다.

```text
=> SELECT jsonb_path_query(:'json', 'strict $.track.segments.location');
ERROR:  jsonpath member accessor can only be applied to an object
```

lax 모드와 같은 결과를 얻으려면 `segments` 배열을 명시적으로 풀어야 합니다.

```text
=> SELECT jsonb_path_query(:'json', 'strict $.track.segments[*].location');
 jsonb_path_query
-------------------
 [47.763, 13.4034]
 [47.706, 13.2635]
```

lax 모드의 풀기 동작은 예상하지 못한 결과로 이어질 수 있습니다. 예를 들어 `.**` 접근자를 사용하는 다음 쿼리는 모든 `HR` 값을 두 번 선택합니다.

```text
=> SELECT jsonb_path_query(:'json', 'lax $.**.HR');
 jsonb_path_query
------------------
 73
 135
 73
 135
```

이는 `.**` 접근자가 `segments` 배열과 그 각 요소를 모두 선택하고, `.HR` 접근자는 lax 모드를 사용할 때 배열을 자동으로 풀기 때문에 발생합니다. 예상하지 못한 결과를 피하려면 `.**` 접근자를 strict 모드에서만 사용하는 것이 좋습니다. 다음 쿼리는 각 `HR` 값을 한 번만 선택합니다.

```text
=> SELECT jsonb_path_query(:'json', 'strict $.**.HR');
 jsonb_path_query
------------------
 73
 135
```

배열 풀기도 예상하지 못한 결과로 이어질 수 있습니다. 모든 `location` 배열을 선택하는 다음 예제를 생각해 보세요.

```text
=> SELECT jsonb_path_query(:'json', 'lax $.track.segments[*].location');
 jsonb_path_query
-------------------
 [47.763, 13.4034]
 [47.706, 13.2635]
(2 rows)
```

예상대로 전체 배열을 반환합니다. 하지만 필터 표현식을 적용하면 각 항목을 평가하기 위해 배열이 풀리므로 표현식과 일치하는 항목만 반환됩니다.

```text
=> SELECT jsonb_path_query(:'json', 'lax $.track.segments[*].location ?(@[*] > 15)');
 jsonb_path_query
------------------
 47.763
 47.706
(2 rows)
```

경로 표현식이 전체 배열을 선택하는데도 이렇게 됩니다. 배열을 선택하는 동작으로 되돌리려면 strict 모드를 사용하세요.

```text
=> SELECT jsonb_path_query(:'json', 'strict $.track.segments[*].location ?(@[*] > 15)');
 jsonb_path_query
-------------------
 [47.763, 13.4034]
 [47.706, 13.2635]
(2 rows)
```

### 9.17.2.3. SQL/JSON 경로 연산자와 메서드 {#FUNCTIONS-SQLJSON-PATH-OPERATORS}

[표 9.53](#FUNCTIONS-SQLJSON-OP-TABLE)에 `jsonpath`에서 사용할 수 있는 연산자와 메서드가 나와 있습니다. 단항 연산자와 메서드는 앞선 경로 단계에서 나온 여러 값에 적용할 수 있지만, 이항 연산자(덧셈 등)는 단일 값에만 적용할 수 있다는 점에 유의하세요. lax 모드에서 배열에 적용한 메서드는 배열의 각 값에 대해 실행됩니다. 예외는 배열 자체에 적용되는 `.type()`과 `.size()`입니다.

<a id="FUNCTIONS-SQLJSON-OP-TABLE"></a>**표 9.53. `jsonpath` 연산자와 메서드**

| 연산자/메서드<br>설명<br>예 |
| --- |
| `number + number` → `number`<br>덧셈<br>`jsonb_path_query('[2]', '$[0] + 3')` → `5` |
| `+ number` → `number`<br>단항 플러스(아무 연산도 하지 않음). 덧셈과 달리 여러 값을 순회할 수 있습니다<br>`jsonb_path_query_array('{"x": [2,3,4]}', '+ $.x')` → `[2, 3, 4]` |
| `number - number` → `number`<br>뺄셈<br>`jsonb_path_query('[2]', '7 - $[0]')` → `5` |
| `- number` → `number`<br>부호 반전. 뺄셈과 달리 여러 값을 순회할 수 있습니다<br>`jsonb_path_query_array('{"x": [2,3,4]}', '- $.x')` → `[-2, -3, -4]` |
| `number * number` → `number`<br>곱셈<br>`jsonb_path_query('[4]', '2 * $[0]')` → `8` |
| `number / number` → `number`<br>나눗셈<br>`jsonb_path_query('[8.5]', '$[0] / 2')` → `4.2500000000000000` |
| `number % number` → `number`<br>모듈로(나머지)<br>`jsonb_path_query('[32]', '$[0] % 10')` → `2` |
| `value . type()` → `string`<br>JSON 항목의 타입(`json_typeof` 참고)<br>`jsonb_path_query_array('[1, "2", {}]', '$[*].type()')` → `["number", "string", "object"]` |
| `value . size()` → `number`<br>JSON 항목의 크기(배열 요소의 개수, 배열이 아니면 1)<br>`jsonb_path_query('{"m": [11, 15]}', '$.m.size()')` → `2` |
| `value . boolean()` → `boolean`<br>JSON 불리언, 숫자 또는 문자열에서 변환한 불리언 값<br>`jsonb_path_query_array('[1, "yes", false]', '$[*].boolean()')` → `[true, true, false]` |
| `value . string()` → `string`<br>JSON 불리언, 숫자, 문자열 또는 날짜/시간에서 변환한 문자열 값<br>`jsonb_path_query_array('[1.23, "xyz", false]', '$[*].string()')` → `["1.23", "xyz", "false"]`<br>`jsonb_path_query('"2023-08-15 12:34:56"', '$.timestamp().string()')` → `"2023-08-15T12:34:56"` |
| `value . double()` → `number`<br>JSON 숫자나 문자열에서 변환한 근사 부동 소수점 숫자<br>`jsonb_path_query('{"len": "1.9"}', '$.len.double() * 2')` → `3.8` |
| `number . ceiling()` → `number`<br>주어진 숫자보다 크거나 같은 가장 가까운 정수<br>`jsonb_path_query('{"h": 1.3}', '$.h.ceiling()')` → `2` |
| `number . floor()` → `number`<br>주어진 숫자보다 작거나 같은 가장 가까운 정수<br>`jsonb_path_query('{"h": 1.7}', '$.h.floor()')` → `1` |
| `number . abs()` → `number`<br>주어진 숫자의 절댓값<br>`jsonb_path_query('{"z": -0.3}', '$.z.abs()')` → `0.3` |
| `value . bigint()` → `bigint`<br>JSON 숫자나 문자열에서 변환한 큰 정수 값<br>`jsonb_path_query('{"len": "9876543219"}', '$.len.bigint()')` → `9876543219` |
| `value . decimal( [ precision [ , scale ] ] )` → `decimal`<br>JSON 숫자나 문자열에서 변환한 반올림된 10진수 값(`precision`과 `scale`은 정수 값이어야 함)<br>`jsonb_path_query('1234.5678', '$.decimal(6, 2)')` → `1234.57` |
| `value . integer()` → `integer`<br>JSON 숫자나 문자열에서 변환한 정수 값<br>`jsonb_path_query('{"len": "12345"}', '$.len.integer()')` → `12345` |
| `value . number()` → `numeric`<br>JSON 숫자나 문자열에서 변환한 numeric 값<br>`jsonb_path_query('{"len": "123.45"}', '$.len.number()')` → `123.45` |
| `string . datetime()` → `datetime_type`(참고 사항 참고)<br>문자열에서 변환한 날짜/시간 값<br>`jsonb_path_query('["2015-8-1", "2015-08-12"]', '$[*] ? (@.datetime() < "2015-08-2".datetime())')` → `"2015-8-1"` |
| `string . datetime(template)` → `datetime_type`(참고 사항 참고)<br>지정한 `to_timestamp` 템플릿을 사용하여 문자열에서 변환한 날짜/시간 값<br>`jsonb_path_query_array('["12:30", "18:40"]', '$[*].datetime("HH24:MI")')` → `["12:30:00", "18:40:00"]` |
| `string . date()` → `date`<br>문자열에서 변환한 날짜 값<br>`jsonb_path_query('"2023-08-15"', '$.date()')` → `"2023-08-15"` |
| `string . time()` → `time without time zone`<br>문자열에서 변환한 시간대 없는 시간 값<br>`jsonb_path_query('"12:34:56"', '$.time()')` → `"12:34:56"` |
| `string . time(precision)` → `time without time zone`<br>문자열에서 변환하고 소수 초를 주어진 정밀도로 조정한 시간대 없는 시간 값<br>`jsonb_path_query('"12:34:56.789"', '$.time(2)')` → `"12:34:56.79"` |
| `string . time_tz()` → `time with time zone`<br>문자열에서 변환한 시간대 있는 시간 값<br>`jsonb_path_query('"12:34:56 +05:30"', '$.time_tz()')` → `"12:34:56+05:30"` |
| `string . time_tz(precision)` → `time with time zone`<br>문자열에서 변환하고 소수 초를 주어진 정밀도로 조정한 시간대 있는 시간 값<br>`jsonb_path_query('"12:34:56.789 +05:30"', '$.time_tz(2)')` → `"12:34:56.79+05:30"` |
| `string . timestamp()` → `timestamp without time zone`<br>문자열에서 변환한 시간대 없는 타임스탬프 값<br>`jsonb_path_query('"2023-08-15 12:34:56"', '$.timestamp()')` → `"2023-08-15T12:34:56"` |
| `string . timestamp(precision)` → `timestamp without time zone`<br>문자열에서 변환하고 소수 초를 주어진 정밀도로 조정한 시간대 없는 타임스탬프 값<br>`jsonb_path_query('"2023-08-15 12:34:56.789"', '$.timestamp(2)')` → `"2023-08-15T12:34:56.79"` |
| `string . timestamp_tz()` → `timestamp with time zone`<br>문자열에서 변환한 시간대 있는 타임스탬프 값<br>`jsonb_path_query('"2023-08-15 12:34:56 +05:30"', '$.timestamp_tz()')` → `"2023-08-15T12:34:56+05:30"` |
| `string . timestamp_tz(precision)` → `timestamp with time zone`<br>문자열에서 변환하고 소수 초를 주어진 정밀도로 조정한 시간대 있는 타임스탬프 값<br>`jsonb_path_query('"2023-08-15 12:34:56.789 +05:30"', '$.timestamp_tz(2)')` → `"2023-08-15T12:34:56.79+05:30"` |
| `object . keyvalue()` → `array`<br>객체의 키-값 쌍. `"key"`, `"value"`, `"id"`의 세 필드가 들어 있는 객체의 배열로 표현되며, `"id"`는 키-값 쌍이 속하는 객체의 고유 식별자입니다<br>`jsonb_path_query_array('{"x": "20", "y": 32}', '$.keyvalue()')` → `[{"id": 0, "key": "x", "value": "20"}, {"id": 0, "key": "y", "value": 32}]` |
| `string . lower()` → `string`<br>데이터베이스 로캘의 규칙에 따라 모두 소문자로 변환한 문자열.<br>`jsonb_path_query('"TOM"', '$.lower()')` → `"tom"` |
| `string . upper()` → `string`<br>데이터베이스 로캘의 규칙에 따라 모두 대문자로 변환한 문자열.<br>`jsonb_path_query('"tom"', '$.upper()')` → `"TOM"` |
| `string . initcap()` → `string`<br>데이터베이스 로캘의 규칙에 따라 각 단어의 첫 글자를 대문자로 변환한 문자열. 단어는 영숫자가 아닌 문자로 구분된 영숫자 문자의 시퀀스입니다.<br>`jsonb_path_query('"hi THOMAS"', '$.initcap()')` → `"Hi Thomas"` |
| `string . replace(from, to)` → `string`<br>부분 문자열 from이 나타나는 모든 곳을 부분 문자열 to로 바꾼 문자열.<br>`jsonb_path_query('"abcdefabcdef"', '$.replace("cd", "XX")')` → `"abXXefabXXef"` |
| `string . split_part(delimiter, n)` → `string`<br>`delimiter`가 나타나는 곳에서 문자열을 나누고 (1부터 세어) `n`번째 필드를 반환하고, `n`이 음수이면 끝에서 &#124;`n`&#124;번째 필드를 반환합니다.<br>`jsonb_path_query('"abc~@~def~@~ghi"', '$.split_part("~@~", 2)')` → `"def"`<br>`jsonb_path_query('"abc,def,ghi,jkl"', '$.split_part(",", 3)')` → `"ghi"` |
| `string . ltrim([ characters ])` → `string`<br>`string`의 시작에서 공백이나 `characters`의 문자만으로 이루어진 가장 긴 문자열을 제거한 문자열<br>`jsonb_path_query('" hello"', '$.ltrim()')` → `"hello"`<br>`jsonb_path_query('"zzzytest"', '$.ltrim("xyz")')` → `"test"` |
| `string . rtrim([ characters ])` → `string`<br>`string`의 끝에서 공백이나 `characters`의 문자만으로 이루어진 가장 긴 문자열을 제거한 문자열<br>`jsonb_path_query('"hello "', '$.rtrim()')` → `"hello"`<br>`jsonb_path_query('"testxxzx"', '$.rtrim("xyz")')` → `"test"` |
| `string . btrim([ characters ])` → `string`<br>`string`의 시작과 끝에서 공백이나 `characters`의 문자만으로 이루어진 가장 긴 문자열을 제거한 문자열<br>`jsonb_path_query('" hello "', '$.btrim()')` → `"hello"`<br>`jsonb_path_query('"xyxtrimyyx"', '$.btrim("xyz")')` → `"trim"` |

!!! note "Note"

    `datetime()`과 `datetime(template)` 메서드의 결과 타입은 `date`, `timetz`, `time`, `timestamptz` 또는 `timestamp`일 수 있습니다. 두 메서드 모두 결과 타입을 동적으로 결정합니다.

    `datetime()` 메서드는 입력 문자열을 `date`, `timetz`, `time`, `timestamptz`, `timestamp`의 ISO 형식에 차례로 매칭해 봅니다. 처음 일치하는 형식에서 멈추고 대응하는 데이터 타입을 내보냅니다.

    `datetime(template)` 메서드는 제공된 템플릿 문자열에 사용된 필드에 따라 결과 타입을 결정합니다.

    `datetime()`과 `datetime(template)` 메서드는 세 가지 예외를 제외하고 `to_timestamp` SQL 함수와 같은 구문 분석 규칙을 사용합니다([9.8절](functions-formatting.md) 참고). 첫째, 이 메서드들은 일치하지 않는 템플릿 패턴을 허용하지 않습니다. 둘째, 템플릿 문자열에는 빼기 기호, 마침표, 슬래시, 쉼표, 아포스트로피, 세미콜론, 콜론, 공백의 구분자만 허용됩니다. 셋째, 템플릿 문자열의 구분자는 입력 문자열과 정확히 일치해야 합니다.

    서로 다른 날짜/시간 타입을 비교해야 하면 암시적 캐스트가 적용됩니다. `date` 값은 `timestamp`나 `timestamptz`로, `timestamp`는 `timestamptz`로, `time`은 `timetz`로 캐스트할 수 있습니다. 하지만 첫 번째를 제외한 모든 변환은 현재 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 설정에 의존하므로 시간대를 인식하는 `jsonpath` 함수 안에서만 수행할 수 있습니다. 마찬가지로 문자열을 날짜/시간 타입으로 변환하는 다른 날짜/시간 관련 메서드도 이 캐스트를 수행하며, 여기에 현재 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 설정이 관여할 수 있습니다. 따라서 이러한 변환도 시간대를 인식하는 `jsonpath` 함수 안에서만 수행할 수 있습니다.

[표 9.54](#FUNCTIONS-SQLJSON-FILTER-EX-TABLE)에 사용 가능한 필터 표현식 요소가 나와 있습니다.

<a id="FUNCTIONS-SQLJSON-FILTER-EX-TABLE"></a>**표 9.54. `jsonpath` 필터 표현식 요소**

| 술어/값<br>설명<br>예 |
| --- |
| `value == value` → `boolean`<br>같음 비교(이 연산자와 다른 비교 연산자는 모든 JSON 스칼라 값에서 작동)<br>`jsonb_path_query_array('[1, "a", 1, 3]', '$[*] ? (@ == 1)')` → `[1, 1]`<br>`jsonb_path_query_array('[1, "a", 1, 3]', '$[*] ? (@ == "a")')` → `["a"]` |
| `value != value` → `boolean`<br>`value <> value` → `boolean`<br>같지 않음 비교<br>`jsonb_path_query_array('[1, 2, 1, 3]', '$[*] ? (@ != 1)')` → `[2, 3]`<br>`jsonb_path_query_array('["a", "b", "c"]', '$[*] ? (@ <> "b")')` → `["a", "c"]` |
| `value < value` → `boolean`<br>작음 비교<br>`jsonb_path_query_array('[1, 2, 3]', '$[*] ? (@ < 2)')` → `[1]` |
| `value <= value` → `boolean`<br>작거나 같음 비교<br>`jsonb_path_query_array('["a", "b", "c"]', '$[*] ? (@ <= "b")')` → `["a", "b"]` |
| `value > value` → `boolean`<br>큼 비교<br>`jsonb_path_query_array('[1, 2, 3]', '$[*] ? (@ > 2)')` → `[3]` |
| `value >= value` → `boolean`<br>크거나 같음 비교<br>`jsonb_path_query_array('[1, 2, 3]', '$[*] ? (@ >= 2)')` → `[2, 3]` |
| `true` → `boolean`<br>JSON 상수 `true`<br>`jsonb_path_query('[{"name": "John", "parent": false}, {"name": "Chris", "parent": true}]', '$[*] ? (@.parent == true)')` → `{"name": "Chris", "parent": true}` |
| `false` → `boolean`<br>JSON 상수 `false`<br>`jsonb_path_query('[{"name": "John", "parent": false}, {"name": "Chris", "parent": true}]', '$[*] ? (@.parent == false)')` → `{"name": "John", "parent": false}` |
| `null` → `value`<br>JSON 상수 `null`(SQL과 달리 `null`과의 비교는 정상적으로 작동함에 유의)<br>`jsonb_path_query('[{"name": "Mary", "job": null}, {"name": "Michael", "job": "driver"}]', '$[*] ? (@.job == null) .name')` → `"Mary"` |
| `boolean && boolean` → `boolean`<br>불리언 AND<br>`jsonb_path_query('[1, 3, 7]', '$[*] ? (@ > 1 && @ < 5)')` → `3` |
| `boolean || boolean` → `boolean`<br>불리언 OR<br>`jsonb_path_query('[1, 3, 7]', '$[*] ? (@ < 1 || @ > 5)')` → `7` |
| `! boolean` → `boolean`<br>불리언 NOT<br>`jsonb_path_query('[1, 3, 7]', '$[*] ? (!(@ < 5))')` → `7` |
| `boolean is unknown` → `boolean`<br>불리언 조건이 `unknown`인지 검사합니다.<br>`jsonb_path_query('[-1, 2, 7, "foo"]', '$[*] ? ((@ > 0) is unknown)')` → `"foo"` |
| `string like_regex string [ flag string ]` → `boolean`<br>첫 번째 피연산자가 두 번째 피연산자로 주어진 정규 표현식과 일치하는지 검사하며, 선택적으로 `flag` 문자로 된 문자열이 기술하는 수정을 적용합니다([9.17.2.4절](#JSONPATH-REGULAR-EXPRESSIONS) 참고).<br>`jsonb_path_query_array('["abc", "abd", "aBdC", "abdacb", "babc"]', '$[*] ? (@ like_regex "^ab.*c")')` → `["abc", "abdacb"]`<br>`jsonb_path_query_array('["abc", "abd", "aBdC", "abdacb", "babc"]', '$[*] ? (@ like_regex "^ab.*c" flag "i")')` → `["abc", "aBdC", "abdacb"]` |
| `string starts with string` → `boolean`<br>두 번째 피연산자가 첫 번째 피연산자의 시작 부분 문자열인지 검사합니다.<br>`jsonb_path_query('["John Smith", "Mary Stone", "Bob Johnson"]', '$[*] ? (@ starts with "John")')` → `"John Smith"` |
| `exists ( path_expression )` → `boolean`<br>경로 표현식이 하나 이상의 SQL/JSON 항목과 일치하는지 검사합니다. 경로 표현식에서 오류가 발생하면 `unknown`을 반환합니다. 두 번째 예제는 이를 사용하여 strict 모드에서 해당 키가 없다는 오류를 피합니다.<br>`jsonb_path_query('{"x": [1, 2], "y": [2, 4]}', 'strict $.* ? (exists (@ ? (@[*] > 2)))')` → `[2, 4]`<br>`jsonb_path_query_array('{"value": 41}', 'strict $ ? (exists (@.name)) .name')` → `[]` |

### 9.17.2.4. SQL/JSON 정규 표현식 {#JSONPATH-REGULAR-EXPRESSIONS}

SQL/JSON 경로 표현식에서는 `like_regex` 필터로 텍스트를 정규 표현식과 매칭할 수 있습니다. 예를 들어 다음 SQL/JSON 경로 쿼리는 배열에서 영어 모음으로 시작하는 모든 문자열과 대소문자를 구분하지 않고 일치합니다.

```text
$[*] ? (@ like_regex "^[aeiou]" flag "i")
```

선택적인 `flag` 문자열에는 다음 문자가 하나 이상 포함될 수 있습니다. `i`는 대소문자를 구분하지 않는 매칭, `m`은 `^`와 `$`가 줄 바꿈에서 일치하도록 허용, `s`는 `.`가 줄 바꿈과 일치하도록 허용, `q`는 전체 패턴을 인용합니다(동작이 단순한 부분 문자열 매칭으로 축소됨).

SQL/JSON 표준은 정규 표현식의 정의를 `LIKE_REGEX` 연산자에서 빌려오며, 이 연산자는 다시 XQuery 표준을 사용합니다. PostgreSQL은 현재 `LIKE_REGEX` 연산자를 지원하지 않습니다. 따라서 `like_regex` 필터는 [9.7.3.2절](functions-matching.md#POSIX-SYNTAX-DETAILS)에서 설명하는 POSIX 정규 표현식 엔진을 사용하여 구현됩니다. 이 때문에 표준 SQL/JSON 동작과 여러 가지 사소한 차이가 생기며, 이는 [9.7.3.9절](functions-matching.md#POSIX-VS-XQUERY)에 정리되어 있습니다. 하지만 그곳에서 설명하는 플래그 문자의 비호환성은 SQL/JSON에 적용되지 않는다는 점에 유의하세요. SQL/JSON은 XQuery 플래그 문자를 POSIX 엔진이 기대하는 것에 맞게 변환하기 때문입니다.

`like_regex`의 패턴 인수는 [8.14.7절](datatype-json.md#DATATYPE-JSONPATH)에 나온 규칙에 따라 작성한 JSON 경로 문자열 리터럴이라는 점을 명심하세요. 이는 특히 정규 표현식에 사용하려는 모든 백슬래시를 두 번 써야 한다는 의미입니다. 예를 들어 숫자만 들어 있는 루트 문서의 문자열 값과 일치시키려면 다음과 같이 합니다.

```text
$.* ? (@ like_regex "^\\d+$")
```

## 9.17.3. SQL/JSON 쿼리 함수 {#SQLJSON-QUERY-FUNCTIONS}

[표 9.55](#FUNCTIONS-SQLJSON-QUERYING)에서 설명하는 SQL/JSON 함수 `JSON_EXISTS()`, `JSON_QUERY()`, `JSON_VALUE()`를 사용하여 JSON 문서를 쿼리할 수 있습니다. 이 함수들은 각각 `path_expression`(SQL/JSON 경로 쿼리)을 `context_item`(문서)에 적용합니다. `path_expression`에 무엇을 넣을 수 있는지에 관한 자세한 내용은 [9.17.2절](#FUNCTIONS-SQLJSON-PATH)을 참고하세요. `path_expression`은 변수도 참조할 수 있으며, 변수의 값은 각 함수가 지원하는 `PASSING` 절에서 해당 이름과 함께 지정합니다. `context_item`은 `jsonb` 값이나 `jsonb`로 성공적으로 캐스트할 수 있는 문자열일 수 있습니다.

<a id="FUNCTIONS-SQLJSON-QUERYING"></a>**표 9.55. SQL/JSON 쿼리 함수**

| 함수 시그니처<br>설명<br>예 |
| --- |
| `JSON_EXISTS (`<br>`context_item, path_expression`<br>`[ PASSING { value AS varname } [, ...]]`<br>`[{ TRUE | FALSE | UNKNOWN | ERROR } ON ERROR ]) → boolean`<br>• `context_item`에 적용한 SQL/JSON `path_expression`이 항목을 하나라도 내면 참을, 그러지 않으면 거짓을 반환합니다.<br>• `ON ERROR` 절은 `path_expression` 평가 중에 오류가 발생했을 때의 동작을 지정합니다. `ERROR`를 지정하면 적절한 메시지와 함께 오류가 발생합니다. 다른 옵션으로는 `boolean` 값 `FALSE`나 `TRUE`, 또는 실제로는 SQL NULL인 값 `UNKNOWN`을 반환하는 것이 있습니다. `ON ERROR` 절을 지정하지 않았을 때의 기본값은 `boolean` 값 `FALSE`를 반환하는 것입니다.<br>예를 들면 다음과 같습니다.<br>`JSON_EXISTS(jsonb '{"key1": [1,2,3]}', 'strict $.key1[*] ? (@ > $x)' PASSING 2 AS x)` → `t`<br>`JSON_EXISTS(jsonb '{"a": [1,2,3]}', 'lax $.a[5]' ERROR ON ERROR)` → `f`<br>`JSON_EXISTS(jsonb '{"a": [1,2,3]}', 'strict $.a[5]' ERROR ON ERROR)` →<br>`ERROR:  jsonpath array subscript is out of bounds` |
| `JSON_QUERY (`<br>`context_item, path_expression`<br>`[ PASSING { value AS varname } [, ...]]`<br>`[ RETURNING data_type [ FORMAT JSON [ ENCODING UTF8 ] ] ]`<br>`[ { WITHOUT | WITH { CONDITIONAL | [UNCONDITIONAL] } } [ ARRAY ] WRAPPER ]`<br>`[ { KEEP | OMIT } QUOTES [ ON SCALAR STRING ] ]`<br>`[ { ERROR | NULL | EMPTY { [ ARRAY ] | OBJECT } | DEFAULT expression } ON EMPTY ]`<br>`[ { ERROR | NULL | EMPTY { [ ARRAY ] | OBJECT } | DEFAULT expression } ON ERROR ]) → jsonb`<br>• SQL/JSON `path_expression`을 `context_item`에 적용한 결과를 반환합니다.<br>• 기본적으로 결과는 `jsonb` 타입의 값으로 반환되지만, `RETURNING` 절을 사용하여 성공적으로 강제 변환할 수 있는 다른 타입으로 반환할 수 있습니다.<br>• 경로 표현식이 여러 값을 반환할 수 있으면, 유효한 JSON 문자열이 되도록 `WITH WRAPPER` 절을 사용하여 그 값들을 감싸야 할 수 있습니다. 기본 동작은 `WITHOUT WRAPPER`를 지정한 것처럼 감싸지 않는 것이기 때문입니다. `WITH WRAPPER` 절은 기본적으로 `WITH UNCONDITIONAL WRAPPER`를 의미하는 것으로 간주되며, 이는 단일 결과 값도 감싼다는 뜻입니다. 여러 값이 있을 때만 래퍼를 적용하려면 `WITH CONDITIONAL WRAPPER`를 지정하세요. `WITHOUT WRAPPER`를 지정했을 때 결과에 여러 값이 나오면 오류로 취급됩니다.<br>• 결과가 스칼라 문자열이면 기본적으로 반환 값이 따옴표로 둘러싸여 유효한 JSON 값이 됩니다. `KEEP QUOTES`를 지정하여 이를 명시할 수 있습니다. 반대로 `OMIT QUOTES`를 지정하면 따옴표를 생략할 수 있습니다. 결과가 유효한 JSON 값이 되도록 보장하기 위해, `WITH WRAPPER`도 지정한 경우에는 `OMIT QUOTES`를 지정할 수 없습니다.<br>• `ON EMPTY` 절은 `path_expression`을 평가한 결과가 빈 집합일 때의 동작을 지정합니다. `ON ERROR` 절은 `path_expression`을 평가할 때, 결과 값을 `RETURNING` 타입으로 강제 변환할 때, 또는 `path_expression` 평가가 빈 집합을 반환하여 `ON EMPTY` 표현식을 평가할 때 오류가 발생한 경우의 동작을 지정합니다.<br>• `ON EMPTY`와 `ON ERROR` 모두 `ERROR`를 지정하면 적절한 메시지와 함께 오류가 발생합니다. 다른 옵션으로는 SQL NULL, 빈 배열(`EMPTY [ARRAY]`), 빈 객체(`EMPTY OBJECT`), 또는 jsonb나 `RETURNING`에 지정한 타입으로 강제 변환할 수 있는 사용자 지정 표현식(`DEFAULT expression`)을 반환하는 것이 있습니다. `ON EMPTY`나 `ON ERROR`를 지정하지 않았을 때의 기본값은 SQL NULL 값을 반환하는 것입니다.<br>예를 들면 다음과 같습니다.<br>`JSON_QUERY(jsonb '[1,[2,3],null]', 'lax $[*][$off]' PASSING 1 AS off WITH CONDITIONAL WRAPPER)` → `3`<br>`JSON_QUERY(jsonb '{"a": "[1, 2]"}', 'lax $.a' OMIT QUOTES)` → `[1, 2]`<br>`JSON_QUERY(jsonb '{"a": "[1, 2]"}', 'lax $.a' RETURNING int[] OMIT QUOTES ERROR ON ERROR)` →<br>`ERROR:  malformed array literal: "[1, 2]"`<br>`DETAIL:  Missing "]" after array dimensions.` |
| `JSON_VALUE (`<br>`context_item, path_expression`<br>`[ PASSING { value AS varname } [, ...]]`<br>`[ RETURNING data_type ]`<br>`[ { ERROR | NULL | DEFAULT expression } ON EMPTY ]`<br>`[ { ERROR | NULL | DEFAULT expression } ON ERROR ]) → text`<br>• SQL/JSON `path_expression`을 `context_item`에 적용한 결과를 반환합니다.<br>• 추출한 값이 단일 SQL/JSON 스칼라 항목일 것으로 예상되는 경우에만 `JSON_VALUE()`를 사용하세요. 여러 값이 나오면 오류로 취급됩니다. 추출한 값이 객체나 배열일 수 있다고 예상되면 대신 `JSON_QUERY` 함수를 사용하세요.<br>• 기본적으로 결과는 단일 스칼라 값이어야 하며 `text` 타입의 값으로 반환되지만, `RETURNING` 절을 사용하여 성공적으로 강제 변환할 수 있는 다른 타입으로 반환할 수 있습니다.<br>• `ON ERROR`와 `ON EMPTY` 절은 `JSON_QUERY` 설명에서 언급한 것과 의미가 비슷하지만, 오류를 발생시키는 대신 반환하는 값의 집합이 다릅니다.<br>• `JSON_VALUE`가 반환하는 스칼라 문자열은 항상 따옴표가 제거된다는 점에 유의하세요. 이는 `JSON_QUERY`에서 `OMIT QUOTES`를 지정하는 것과 동등합니다.<br>예를 들면 다음과 같습니다.<br>`JSON_VALUE(jsonb '"123.45"', '$' RETURNING float)` → `123.45`<br>`JSON_VALUE(jsonb '"03:04 2015-02-01"', '$.datetime("HH24:MI YYYY-MM-DD")' RETURNING date)` → `2015-02-01`<br>`JSON_VALUE(jsonb '[1,2]', 'strict $[$off]' PASSING 1 AS off)` → `2`<br>`JSON_VALUE(jsonb '[1,2]', 'strict $[*]' DEFAULT 9 ON ERROR)` → `9` |

!!! note "Note"

    `context_item` 표현식이 아직 `jsonb` 타입이 아니면 암시적 캐스트를 통해 `jsonb`로 변환됩니다. 하지만 그 변환 중에 발생하는 모든 구문 분석 오류는 무조건 발생하며, 즉 (지정되거나 암시된) `ON ERROR` 절에 따라 처리되지 않는다는 점에 유의하세요.

!!! note "Note"

    `path_expression`이 JSON `null`을 반환하면 `JSON_VALUE()`는 SQL NULL을 반환하지만, `JSON_QUERY()`는 JSON `null`을 그대로 반환합니다.

## 9.17.4. JSON_TABLE {#FUNCTIONS-SQLJSON-TABLE}

`JSON_TABLE`은 JSON 데이터를 쿼리하고 결과를 일반 SQL 테이블처럼 접근할 수 있는 관계형 뷰로 제공하는 SQL/JSON 함수입니다. `JSON_TABLE`은 `SELECT`, `UPDATE` 또는 `DELETE`의 `FROM` 절 안에서, 그리고 `MERGE` 문의 데이터 소스로 사용할 수 있습니다.

`JSON_TABLE`은 JSON 데이터를 입력으로 받아, JSON 경로 표현식을 사용하여 제공된 데이터의 일부를 추출하고 이를 구성된 뷰의 *행 패턴*으로 사용합니다. 행 패턴이 제공하는 각 SQL/JSON 값은 구성된 뷰에서 별도 행의 소스가 됩니다.

행 패턴을 열로 나누기 위해 `JSON_TABLE`은 생성된 뷰의 스키마를 정의하는 `COLUMNS` 절을 제공합니다. 각 열에 대해 별도의 JSON 경로 표현식을 지정할 수 있으며, 이를 행 패턴에 대해 평가하여 주어진 출력 행에서 지정한 열의 값이 될 SQL/JSON 값을 얻습니다.

행 패턴의 중첩된 수준에 저장된 JSON 데이터는 `NESTED PATH` 절을 사용하여 추출할 수 있습니다. 각 `NESTED PATH` 절은 행 패턴의 중첩된 수준에 있는 데이터를 사용하여 하나 이상의 열을 생성하는 데 사용할 수 있습니다. 이러한 열은 최상위 COLUMNS 절과 비슷한 `COLUMNS` 절을 사용하여 지정할 수 있습니다. NESTED COLUMNS로 구성된 행은 *자식 행*이라고 하며, 부모 `COLUMNS` 절에 지정된 열로 구성된 행과 조인되어 최종 뷰의 행이 됩니다. 자식 열 자체에도 `NESTED PATH` 지정이 들어갈 수 있으므로 임의의 중첩 수준에 있는 데이터를 추출할 수 있습니다. 같은 수준의 여러 `NESTED PATH`가 생성한 열은 서로 *형제*로 간주되며, 부모 행과 조인한 뒤의 행들은 UNION을 사용하여 결합됩니다.

`JSON_TABLE`이 생성한 행은 그 행을 생성한 행과 래터럴로 조인되므로, 구성된 뷰를 JSON 데이터가 있는 원본 테이블과 명시적으로 조인할 필요가 없습니다.

구문은 다음과 같습니다.

```text
JSON_TABLE (
    context_item, path_expression [ AS json_path_name ] [ PASSING { value AS varname } [, ...] ]
    COLUMNS ( json_table_column [, ...] )
    [ { ERROR | EMPTY [ARRAY]} ON ERROR ]
)


where json_table_column is:

  name FOR ORDINALITY
  | name type
        [ FORMAT JSON [ENCODING UTF8]]
        [ PATH path_expression ]
        [ { WITHOUT | WITH { CONDITIONAL | [UNCONDITIONAL] } } [ ARRAY ] WRAPPER ]
        [ { KEEP | OMIT } QUOTES [ ON SCALAR STRING ] ]
        [ { ERROR | NULL | EMPTY { [ARRAY] | OBJECT } | DEFAULT expression } ON EMPTY ]
        [ { ERROR | NULL | EMPTY { [ARRAY] | OBJECT } | DEFAULT expression } ON ERROR ]
  | name type EXISTS [ PATH path_expression ]
        [ { ERROR | TRUE | FALSE | UNKNOWN } ON ERROR ]
  | NESTED [ PATH ] path_expression [ AS json_path_name ] COLUMNS ( json_table_column [, ...] )
```

각 구문 요소는 아래에서 더 자세히 설명합니다.

`context_item, path_expression [ AS json_path_name ] [ PASSING { value AS varname } [, ...]]`
:   `context_item`은 쿼리할 입력 문서를 지정하고, `path_expression`은 쿼리를 정의하는 SQL/JSON 경로 표현식이며, `json_path_name`은 `path_expression`의 선택적인 이름입니다. 선택적인 `PASSING` 절은 `path_expression`에 언급된 변수의 데이터 값을 제공합니다. 앞서 말한 요소들을 사용하여 입력 데이터를 평가한 결과를 *행 패턴*이라고 하며, 구성된 뷰에서 행 값의 소스로 사용합니다.

`COLUMNS` ( `json_table_column` [, ...] )
:   구성된 뷰의 스키마를 정의하는 `COLUMNS` 절입니다. 이 절에서 행 패턴에 JSON 경로 표현식을 적용하여 얻은 SQL/JSON 값으로 채울 각 열을 지정할 수 있습니다. `json_table_column`에는 다음과 같은 변형이 있습니다.

    `name FOR ORDINALITY`
    :   1부터 시작하는 순차적인 행 번호를 제공하는 순서 열을 추가합니다. 각 `NESTED PATH`(아래 참고)는 중첩된 순서 열에 대해 자체 카운터를 갖습니다.

    `name type [FORMAT JSON [ENCODING UTF8]] [ PATH path_expression ]`
    :   행 패턴에 `path_expression`을 적용하여 얻은 SQL/JSON 값을 지정한 `type`으로 강제 변환한 뒤 뷰의 출력 행에 삽입합니다.

        `FORMAT JSON`을 지정하면 값이 유효한 `json` 객체일 것으로 기대한다는 점을 명시하게 됩니다. `type`이 `bpchar`, `bytea`, `character varying`, `name`, `json`, `jsonb`, `text`, 또는 이 타입들에 대한 도메인 가운데 하나일 때만 `FORMAT JSON`을 지정하는 것이 의미가 있습니다.

        선택적으로 `WRAPPER`와 `QUOTES` 절을 지정하여 출력의 형식을 지정할 수 있습니다. 따옴표가 없는 리터럴은 유효한 `json` 값이 아니므로, `OMIT QUOTES`를 지정하면 함께 지정한 `FORMAT JSON`을 재정의한다는 점에 유의하세요.

        선택적으로 `ON EMPTY`와 `ON ERROR` 절을 사용하여, 각각 JSON 경로 평가의 결과가 비어 있을 때와, JSON 경로 평가 중에 또는 SQL/JSON 값을 지정한 타입으로 강제 변환할 때 오류가 발생한 경우에 오류를 발생시킬지 지정한 값을 반환할지 지정할 수 있습니다. 둘 다 기본값은 `NULL` 값을 반환하는 것입니다.

        !!! note "Note"

            이 절은 내부적으로 `JSON_VALUE`나 `JSON_QUERY`로 바뀌며 의미도 같습니다. 지정한 타입이 스칼라 타입이 아니거나 `FORMAT JSON`, `WRAPPER`, `QUOTES` 절 가운데 하나가 있으면 후자로 바뀝니다.

    `name type EXISTS` [ `PATH path_expression` ]
    :   행 패턴에 `path_expression`을 적용하여 얻은 불리언 값을 지정한 `type`으로 강제 변환한 뒤 뷰의 출력 행에 삽입합니다.

        이 값은 행 패턴에 `PATH` 표현식을 적용했을 때 값이 나오는지를 나타냅니다.

        지정한 `type`에는 `boolean` 타입으로부터의 캐스트가 있어야 합니다.

        선택적으로 `ON ERROR`를 사용하여, JSON 경로 평가 중에 또는 SQL/JSON 값을 지정한 타입으로 강제 변환할 때 오류가 발생하면 오류를 발생시킬지 지정한 값을 반환할지 지정할 수 있습니다. 기본값은 불리언 값 `FALSE`를 반환하는 것입니다.

        !!! note "Note"

            이 절은 내부적으로 `JSON_EXISTS`로 바뀌며 의미도 같습니다.

    `NESTED [ PATH ] path_expression` [ `AS json_path_name` ] `COLUMNS` ( `json_table_column` [, ...] )
    :   행 패턴의 중첩된 수준에서 SQL/JSON 값을 추출하고, `COLUMNS` 하위 절이 정의하는 하나 이상의 열을 생성하며, 추출한 SQL/JSON 값을 그 열에 삽입합니다. `COLUMNS` 하위 절의 `json_table_column` 표현식은 부모 `COLUMNS` 절과 같은 구문을 사용합니다.

        `NESTED PATH` 구문은 재귀적이므로, 여러 `NESTED PATH` 하위 절을 서로 안에 지정하여 여러 중첩 수준을 내려갈 수 있습니다. 이를 통해 SQL 문에서 여러 `JSON_TABLE` 표현식을 연결하는 대신 단일 함수 호출로 JSON 객체와 배열의 계층 구조를 풀 수 있습니다.

    !!! note "Note"

        위에서 설명한 `json_table_column`의 각 변형에서 `PATH` 절을 생략하면 경로 표현식 `$.name`이 사용됩니다. 여기에서 `name`은 제공된 열 이름입니다.

`AS json_path_name`
:   선택적인 `json_path_name`은 제공된 `path_expression`의 식별자 역할을 합니다. 이름은 고유해야 하며 열 이름과 달라야 합니다.

{ `ERROR` | `EMPTY` } `ON ERROR`
:   선택적인 `ON ERROR`를 사용하여 최상위 `path_expression`을 평가할 때 오류를 처리하는 방법을 지정할 수 있습니다. 오류를 발생시키려면 `ERROR`를, 빈 테이블, 즉 행이 0개인 테이블을 반환하려면 `EMPTY`를 사용하세요. 이 절은 열을 평가할 때 발생하는 오류에는 영향을 주지 않는다는 점에 유의하세요. 그 동작은 해당 열에 `ON ERROR` 절을 지정했는지에 따라 달라집니다.

예제

다음 예제들에서는 JSON 데이터가 들어 있는 다음 테이블을 사용합니다.

```sql
CREATE TABLE my_films ( js jsonb );

INSERT INTO my_films VALUES (
'{ "favorites" : [
   { "kind" : "comedy", "films" : [
     { "title" : "Bananas",
       "director" : "Woody Allen"},
     { "title" : "The Dinner Game",
       "director" : "Francis Veber" } ] },
   { "kind" : "horror", "films" : [
     { "title" : "Psycho",
       "director" : "Alfred Hitchcock" } ] },
   { "kind" : "thriller", "films" : [
     { "title" : "Vertigo",
       "director" : "Alfred Hitchcock" } ] },
   { "kind" : "drama", "films" : [
     { "title" : "Yojimbo",
       "director" : "Akira Kurosawa" } ] }
  ] }');
```

다음 쿼리는 `JSON_TABLE`을 사용하여 `my_films` 테이블의 JSON 객체를, 원본 JSON에 들어 있는 키 `kind`, `title`, `director`에 대한 열과 순서 열이 있는 뷰로 바꾸는 방법을 보여 줍니다.

```sql
SELECT jt.* FROM
 my_films,
 JSON_TABLE (js, '$.favorites[*]' COLUMNS (
   id FOR ORDINALITY,
   kind text PATH '$.kind',
   title text PATH '$.films[*].title' WITH WRAPPER,
   director text PATH '$.films[*].director' WITH WRAPPER)) AS jt;
```

```text
 id |   kind   |             title              |             director
----+----------+--------------------------------+----------------------------------
  1 | comedy   | ["Bananas", "The Dinner Game"] | ["Woody Allen", "Francis Veber"]
  2 | horror   | ["Psycho"]                     | ["Alfred Hitchcock"]
  3 | thriller | ["Vertigo"]                    | ["Alfred Hitchcock"]
  4 | drama    | ["Yojimbo"]                    | ["Akira Kurosawa"]
(4 rows)
```

다음은 최상위 JSON 경로 표현식에 지정한 필터에서 `PASSING` 인수를 사용하는 방법과 개별 열의 여러 옵션을 보여 주기 위해 위 쿼리를 수정한 것입니다.

```sql
SELECT jt.* FROM
 my_films,
 JSON_TABLE (js, '$.favorites[*] ? (@.films[*].director == $filter)'
   PASSING 'Alfred Hitchcock' AS filter
     COLUMNS (
     id FOR ORDINALITY,
     kind text PATH '$.kind',
     title text FORMAT JSON PATH '$.films[*].title' OMIT QUOTES,
     director text PATH '$.films[*].director' KEEP QUOTES)) AS jt;
```

```text
 id |   kind   |  title  |      director
----+----------+---------+--------------------
  1 | horror   | Psycho  | "Alfred Hitchcock"
  2 | thriller | Vertigo | "Alfred Hitchcock"
(2 rows)
```

다음은 title과 director 열을 채우기 위해 `NESTED PATH`를 사용하는 방법을 보여 주도록 위 쿼리를 수정한 것이며, 이 열들이 부모 열 id 및 kind와 어떻게 조인되는지 보여 줍니다.

```sql
SELECT jt.* FROM
 my_films,
 JSON_TABLE ( js, '$.favorites[*] ? (@.films[*].director == $filter)'
   PASSING 'Alfred Hitchcock' AS filter
   COLUMNS (
    id FOR ORDINALITY,
    kind text PATH '$.kind',
    NESTED PATH '$.films[*]' COLUMNS (
      title text FORMAT JSON PATH '$.title' OMIT QUOTES,
      director text PATH '$.director' KEEP QUOTES))) AS jt;
```

```text
 id |   kind   |  title  |      director
----+----------+---------+--------------------
  1 | horror   | Psycho  | "Alfred Hitchcock"
  2 | thriller | Vertigo | "Alfred Hitchcock"
(2 rows)
```

다음은 루트 경로에 필터가 없는 같은 쿼리입니다.

```sql
SELECT jt.* FROM
 my_films,
 JSON_TABLE ( js, '$.favorites[*]'
   COLUMNS (
    id FOR ORDINALITY,
    kind text PATH '$.kind',
    NESTED PATH '$.films[*]' COLUMNS (
      title text FORMAT JSON PATH '$.title' OMIT QUOTES,
      director text PATH '$.director' KEEP QUOTES))) AS jt;
```

```text
 id |   kind   |      title      |      director
----+----------+-----------------+--------------------
  1 | comedy   | Bananas         | "Woody Allen"
  1 | comedy   | The Dinner Game | "Francis Veber"
  2 | horror   | Psycho          | "Alfred Hitchcock"
  3 | thriller | Vertigo         | "Alfred Hitchcock"
  4 | drama    | Yojimbo         | "Akira Kurosawa"
(5 rows)
```

다음은 다른 `JSON` 객체를 입력으로 사용하는 또 다른 쿼리입니다. `NESTED` 경로 `$.movies[*]`와 `$.books[*]` 사이의 UNION "형제 조인"과, `NESTED` 수준에서 `FOR ORDINALITY` 열(열 `movie_id`, `book_id`, `author_id`)을 사용하는 방법을 보여 줍니다.

```sql
SELECT * FROM JSON_TABLE (
'{"favorites":
    [{"movies":
      [{"name": "One", "director": "John Doe"},
       {"name": "Two", "director": "Don Joe"}],
     "books":
      [{"name": "Mystery", "authors": [{"name": "Brown Dan"}]},
       {"name": "Wonder", "authors": [{"name": "Jun Murakami"}, {"name":"Craig Doe"}]}]
}]}'::json, '$.favorites[*]'
COLUMNS (
  user_id FOR ORDINALITY,
  NESTED '$.movies[*]'
    COLUMNS (
    movie_id FOR ORDINALITY,
    mname text PATH '$.name',
    director text),
  NESTED '$.books[*]'
    COLUMNS (
      book_id FOR ORDINALITY,
      bname text PATH '$.name',
      NESTED '$.authors[*]'
        COLUMNS (
          author_id FOR ORDINALITY,
          author_name text PATH '$.name'))));
```

```text
 user_id | movie_id | mname | director | book_id |  bname  | author_id | author_name
---------+----------+-------+----------+---------+---------+-----------+--------------
       1 |        1 | One   | John Doe |         |         |           |
       1 |        2 | Two   | Don Joe  |         |         |           |
       1 |          |       |          |       1 | Mystery |         1 | Brown Dan
       1 |          |       |          |       2 | Wonder  |         1 | Jun Murakami
       1 |          |       |          |       2 | Wonder  |         2 | Craig Doe
(5 rows)
```

[^1]: 예를 들어 [hstore](hstore.md) 확장에는 `hstore`에서 `json`으로의 캐스트가 있으므로, JSON 생성 함수로 변환한 `hstore` 값은 원시 문자열 값이 아니라 JSON 객체로 표현됩니다.
