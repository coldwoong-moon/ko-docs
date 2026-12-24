<!-- 원문: https://www.postgresql.org/docs/19/datatype-json.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.14. JSON 타입 {#DATATYPE-JSON}

JSON 데이터 타입은 [RFC 7159](https://datatracker.ietf.org/doc/html/rfc7159)에서 지정하는 JSON(JavaScript Object Notation) 데이터를 저장하기 위한 것입니다. 이런 데이터는 `text`로 저장할 수도 있지만, JSON 데이터 타입에는 저장된 각 값이 JSON 규칙에 따라 유효하도록 강제한다는 장점이 있습니다. 또한 이 데이터 타입에 저장된 데이터에 사용할 수 있는 다양한 JSON 전용 함수와 연산자도 있습니다. [9.17절](functions-json.md)을 참고하세요.

PostgreSQL은 JSON 데이터를 저장하기 위해 `json`과 `jsonb`의 두 가지 타입을 제공합니다. 이 데이터 타입에 대한 효율적인 쿼리 메커니즘을 구현하기 위해 PostgreSQL은 [8.14.7절](#DATATYPE-JSONPATH)에서 설명하는 `jsonpath` 데이터 타입도 제공합니다.

`json`과 `jsonb` 데이터 타입은 *거의* 같은 값 집합을 입력으로 받아들입니다. 실질적으로 주된 차이는 효율입니다. `json` 데이터 타입은 입력 텍스트의 정확한 사본을 저장하므로 처리 함수가 실행할 때마다 다시 구문 분석해야 합니다. 반면 `jsonb` 데이터는 분해된 바이너리 형식으로 저장되므로 추가 변환 오버헤드 때문에 입력은 조금 느리지만, 다시 구문 분석할 필요가 없으므로 처리는 훨씬 빠릅니다. `jsonb`는 인덱싱도 지원하며, 이는 큰 장점이 될 수 있습니다.

`json` 타입은 입력 텍스트의 정확한 사본을 저장하므로 토큰 사이의 의미 없는 공백과 JSON 객체 안의 키 순서를 보존합니다. 또한 값 안의 JSON 객체에 같은 키가 두 번 이상 있으면 모든 키/값 쌍을 유지합니다. (처리 함수는 마지막 값을 유효한 값으로 간주합니다.) 반대로 `jsonb`는 공백을 보존하지 않고, 객체 키의 순서를 보존하지 않으며, 중복된 객체 키를 유지하지 않습니다. 입력에 중복된 키를 지정하면 마지막 값만 유지됩니다.

일반적으로 객체 키의 순서에 관한 오래된 가정처럼 상당히 특수한 요구 사항이 없는 한, 대부분의 애플리케이션은 JSON 데이터를 `jsonb`로 저장하는 것이 좋습니다.

RFC 7159는 JSON 문자열을 UTF8로 인코딩하도록 지정합니다. 따라서 데이터베이스 인코딩이 UTF8이 아니면 JSON 타입이 JSON 규격을 엄격하게 따르는 것은 불가능합니다. 데이터베이스 인코딩으로 표현할 수 없는 문자를 직접 포함하려고 하면 실패합니다. 반대로 데이터베이스 인코딩으로는 표현할 수 있지만 UTF8로는 표현할 수 없는 문자는 허용됩니다.

RFC 7159는 JSON 문자열에 `\uXXXX`로 표시하는 유니코드 이스케이프 시퀀스를 포함하는 것을 허용합니다. `json` 타입의 입력 함수에서는 데이터베이스 인코딩에 관계없이 유니코드 이스케이프가 허용되며, 구문이 올바른지(즉, `\u` 뒤에 16진수 네 자리가 오는지)만 검사합니다. 하지만 `jsonb`의 입력 함수는 더 엄격해서 데이터베이스 인코딩으로 표현할 수 없는 문자에 대한 유니코드 이스케이프를 허용하지 않습니다. 또한 `jsonb` 타입은 (PostgreSQL의 `text` 타입으로 표현할 수 없으므로) `\u0000`을 거부하며, 유니코드 기본 다국어 평면 밖의 문자를 지정하는 데 사용하는 유니코드 서로게이트 쌍이 올바를 것을 요구합니다. 유효한 유니코드 이스케이프는 저장할 때 그에 해당하는 단일 문자로 변환되며, 여기에는 서로게이트 쌍을 하나의 문자로 합치는 것도 포함됩니다.

!!! note "Note"

    [9.17절](functions-json.md)에서 설명하는 많은 JSON 처리 함수는 유니코드 이스케이프를 일반 문자로 변환하므로, 입력이 `jsonb`가 아니라 `json` 타입이더라도 방금 설명한 것과 같은 유형의 오류를 발생시킵니다. `json` 입력 함수가 이러한 검사를 하지 않는다는 사실은 역사적 산물로 볼 수 있습니다. 하지만 덕분에 표현된 문자를 지원하지 않는 데이터베이스 인코딩에서도 JSON 유니코드 이스케이프를 (처리하지 않고) 단순히 저장할 수 있습니다.

텍스트 JSON 입력을 `jsonb`로 변환할 때 RFC 7159에서 설명하는 기본 타입(primitive type)은 [표 8.23](#JSON-TYPE-MAPPING-TABLE)에 나온 것처럼 사실상 PostgreSQL 고유 타입에 매핑됩니다. 따라서 유효한 `jsonb` 데이터를 구성하는 것에는 `json` 타입이나 추상적인 JSON에는 적용되지 않는 몇 가지 사소한 추가 제약이 있으며, 이는 기반 데이터 타입이 표현할 수 있는 것의 한계에 해당합니다. 특히 `jsonb`는 PostgreSQL `numeric` 데이터 타입의 범위를 벗어난 수를 거부하지만 `json`은 거부하지 않습니다. 이런 구현 정의 제한은 RFC 7159가 허용합니다. 하지만 실제로는 JSON의 `number` 기본 타입을 IEEE 754 배정밀도 부동소수점으로 표현하는 것이 흔하므로(RFC 7159는 이를 명시적으로 예상하고 허용합니다) 이런 문제는 다른 구현에서 발생할 가능성이 훨씬 높습니다. 이런 시스템과 JSON을 교환 형식으로 사용할 때는 원래 PostgreSQL이 저장한 데이터에 비해 숫자 정밀도를 잃을 위험을 고려해야 합니다.

반대로 표에 나온 것처럼 JSON 기본 타입의 입력 형식에는 대응하는 PostgreSQL 타입에는 적용되지 않는 몇 가지 사소한 제한이 있습니다.

<a id="JSON-TYPE-MAPPING-TABLE"></a>**표 8.23. JSON 기본 타입과 대응하는 PostgreSQL 타입**

| JSON 기본 타입 | PostgreSQL 타입 | 참고 |
| --- | --- | --- |
| `string` | `text` | `\u0000`은 허용되지 않으며, 데이터베이스 인코딩에서 사용할 수 없는 문자를 나타내는 유니코드 이스케이프도 허용되지 않음 |
| `number` | `numeric` | `NaN`과 `infinity` 값은 허용되지 않음 |
| `boolean` | `boolean` | 소문자 표기 `true`와 `false`만 받아들임 |
| `null` | (없음) | SQL `NULL`은 다른 개념임 |

## 8.14.1. JSON 입력 및 출력 구문 {#JSON-KEYS-ELEMENTS}

JSON 데이터 타입의 입력/출력 구문은 RFC 7159에 지정된 것과 같습니다.

다음은 모두 유효한 `json`(또는 `jsonb`) 표현식입니다.

```sql
-- Simple scalar/primitive value
-- Primitive values can be numbers, quoted strings, true, false, or null
SELECT '5'::json;

-- Array of zero or more elements (elements need not be of same type)
SELECT '[1, 2, "foo", null]'::json;

-- Object containing pairs of keys and values
-- Note that object keys must always be quoted strings
SELECT '{"bar": "baz", "balance": 7.77, "active": false}'::json;

-- Arrays and objects can be nested arbitrarily
SELECT '{"foo": [true, "bar"], "tags": {"a": 1, "b": null}}'::json;
```

앞에서 설명했듯이 JSON 값을 입력한 다음 추가 처리 없이 출력하면, `json`은 입력한 것과 같은 텍스트를 출력하지만 `jsonb`는 공백처럼 의미 없는 세부 사항을 보존하지 않습니다. 예를 들어 다음의 차이에 주목하세요.

```text
SELECT '{"bar": "baz", "balance": 7.77, "active":false}'::json;
                      json
-------------------------------------------------
 {"bar": "baz", "balance": 7.77, "active":false}
(1 row)

SELECT '{"bar": "baz", "balance": 7.77, "active":false}'::jsonb;
                      jsonb
--------------------------------------------------
 {"bar": "baz", "active": false, "balance": 7.77}
(1 row)
```

언급할 만한 의미 없는 세부 사항 하나는 `jsonb`에서 숫자가 기반이 되는 `numeric` 타입의 동작에 따라 출력된다는 것입니다. 실제로 이는 `E` 표기로 입력한 숫자가 그 표기 없이 출력됨을 의미합니다. 예를 들면 다음과 같습니다.

```text
SELECT '{"reading": 1.230e-5}'::json, '{"reading": 1.230e-5}'::jsonb;
         json          |          jsonb
-----------------------+-------------------------
 {"reading": 1.230e-5} | {"reading": 0.00001230}
(1 row)
```

하지만 `jsonb`는 이 예제에서 볼 수 있듯이 소수점 이하 뒤쪽의 0을 보존합니다. 같음 검사 같은 목적에서는 의미가 없는데도 그렇습니다.

JSON 값을 구성하고 처리하는 데 사용할 수 있는 내장 함수와 연산자의 목록은 [9.17절](functions-json.md)을 참고하세요.

## 8.14.2. JSON 문서 설계 {#JSON-DOC-DESIGN}

데이터를 JSON으로 표현하면 전통적인 관계형 데이터 모델보다 훨씬 유연할 수 있으며, 이는 요구 사항이 유동적인 환경에서 매력적입니다. 같은 애플리케이션 안에서 두 방식이 공존하며 서로 보완하는 것도 충분히 가능합니다. 하지만 최대한의 유연성이 필요한 애플리케이션이라도 JSON 문서의 구조를 어느 정도 고정하는 것이 좋습니다. 이 구조는 보통 강제되지 않지만(일부 업무 규칙을 선언적으로 강제하는 것은 가능합니다), 구조를 예측할 수 있으면 테이블에 있는 "문서"(데이텀)의 집합을 유용하게 요약하는 쿼리를 작성하기 쉬워집니다.

JSON 데이터를 테이블에 저장할 때는 다른 데이터 타입과 같은 동시성 제어 고려 사항이 적용됩니다. 큰 문서를 저장하는 것도 가능하지만, 모든 갱신은 전체 행에 대해 행 수준 잠금을 획득한다는 점을 기억하세요. 갱신하는 트랜잭션 사이의 잠금 경합을 줄이려면 JSON 문서를 관리하기 쉬운 크기로 제한하는 것을 고려하세요. 이상적으로 각 JSON 문서는 업무 규칙상 독립적으로 수정할 수 있는 더 작은 데이텀으로 더 이상 합리적으로 나눌 수 없는 원자적 데이텀을 나타내야 합니다.

## 8.14.3. `jsonb` 포함과 존재 {#JSON-CONTAINMENT}

*포함(containment)* 검사는 `jsonb`의 중요한 기능입니다. `json` 타입에는 이에 상응하는 기능이 없습니다. 포함은 한 `jsonb` 문서 안에 다른 문서가 들어 있는지 검사합니다. 다음 예제는 따로 표시한 경우를 제외하고 참을 반환합니다.

```sql
-- Simple scalar/primitive values contain only the identical value:
SELECT '"foo"'::jsonb @> '"foo"'::jsonb;

-- The array on the right side is contained within the one on the left:
SELECT '[1, 2, 3]'::jsonb @> '[1, 3]'::jsonb;

-- Order of array elements is not significant, so this is also true:
SELECT '[1, 2, 3]'::jsonb @> '[3, 1]'::jsonb;

-- Duplicate array elements don't matter either:
SELECT '[1, 2, 3]'::jsonb @> '[1, 2, 2]'::jsonb;

-- The object with a single pair on the right side is contained
-- within the object on the left side:
SELECT '{"product": "PostgreSQL", "version": 9.4, "jsonb": true}'::jsonb @> '{"version": 9.4}'::jsonb;

-- The array on the right side is not considered contained within the
-- array on the left, even though a similar array is nested within it:
SELECT '[1, 2, [1, 3]]'::jsonb @> '[1, 3]'::jsonb;  -- yields false

-- But with a layer of nesting, it is contained:
SELECT '[1, 2, [1, 3]]'::jsonb @> '[[1, 3]]'::jsonb;

-- Similarly, containment is not reported here:
SELECT '{"foo": {"bar": "baz"}}'::jsonb @> '{"bar": "baz"}'::jsonb;  -- yields false

-- A top-level key and an empty object is contained:
SELECT '{"foo": {"bar": "baz"}}'::jsonb @> '{"foo": {}}'::jsonb;
```

일반 원칙은 포함되는 객체가 구조와 데이터 내용 면에서 포함하는 객체와 일치해야 한다는 것이며, 이때 포함하는 객체에서 일치하지 않는 배열 요소나 객체 키/값 쌍은 버릴 수 있습니다. 하지만 포함 매칭을 할 때 배열 요소의 순서는 의미가 없으며, 중복된 배열 요소는 사실상 한 번만 고려된다는 점을 기억하세요.

구조가 일치해야 한다는 일반 원칙의 특별한 예외로, 배열은 기본 값을 포함할 수 있습니다.

```sql
-- This array contains the primitive string value:
SELECT '["foo", "bar"]'::jsonb @> '"bar"'::jsonb;

-- This exception is not reciprocal -- non-containment is reported here:
SELECT '"bar"'::jsonb @> '["bar"]'::jsonb;  -- yields false
```

`jsonb`에는 포함이라는 주제의 변형인 *존재(existence)* 연산자도 있습니다. (`text` 값으로 주어진) 문자열이 `jsonb` 값의 최상위 수준에 객체 키나 배열 요소로 나타나는지 검사합니다. 다음 예제는 따로 표시한 경우를 제외하고 참을 반환합니다.

```sql
-- String exists as array element:
SELECT '["foo", "bar", "baz"]'::jsonb ? 'bar';

-- String exists as object key:
SELECT '{"foo": "bar"}'::jsonb ? 'foo';

-- Object values are not considered:
SELECT '{"foo": "bar"}'::jsonb ? 'bar';  -- yields false

-- As with containment, existence must match at the top level:
SELECT '{"foo": {"bar": "baz"}}'::jsonb ? 'bar'; -- yields false

-- A string is considered to exist if it matches a primitive JSON string:
SELECT '"foo"'::jsonb ? 'foo';
```

많은 키나 요소가 관련될 때 포함이나 존재를 검사하는 데는 JSON 객체가 배열보다 적합합니다. 배열과 달리 객체는 내부적으로 검색에 최적화되어 있어 선형으로 검색할 필요가 없기 때문입니다.

!!! tip "Tip"

    JSON 포함은 중첩되므로 적절한 쿼리를 사용하면 하위 객체를 명시적으로 선택하지 않아도 됩니다. 예를 들어 최상위 수준에 객체가 들어 있는 `doc` 열이 있고, 대부분의 객체에 하위 객체의 배열이 들어 있는 `tags` 필드가 있다고 가정해 보겠습니다. 다음 쿼리는 `"term":"paris"`와 `"term":"food"`가 모두 들어 있는 하위 객체가 나타나는 항목을 찾으며, `tags` 배열 밖에 있는 그런 키는 무시합니다.

    ```sql
    SELECT doc->'site_name' FROM websites
      WHERE doc @> '{"tags":[{"term":"paris"}, {"term":"food"}]}';
    ```

    예를 들어 다음과 같이 해도 같은 결과를 얻을 수 있지만,

    ```sql
    SELECT doc->'site_name' FROM websites
      WHERE doc->'tags' @> '[{"term":"paris"}, {"term":"food"}]';
    ```

    이 방식은 유연성이 떨어지고 효율도 떨어지는 경우가 많습니다.

    반면 JSON 존재 연산자는 중첩되지 않습니다. JSON 값의 최상위 수준에서만 지정한 키나 배열 요소를 찾습니다.

여러 가지 포함 및 존재 연산자와 다른 모든 JSON 연산자 및 함수는 [9.17절](functions-json.md)에 설명되어 있습니다.

## 8.14.4. `jsonb` 인덱싱 {#JSON-INDEXING}

GIN 인덱스를 사용하면 많은 수의 `jsonb` 문서(데이텀) 안에 나타나는 키나 키/값 쌍을 효율적으로 검색할 수 있습니다. 성능과 유연성 사이의 균형이 서로 다른 두 가지 GIN "연산자 클래스"가 제공됩니다.

`jsonb`의 기본 GIN 연산자 클래스는 키 존재 연산자 `?`, `?|`, `?&`와 포함 연산자 `@>`, `jsonpath` 매칭 연산자 `@?`, `@@`를 사용하는 쿼리를 지원합니다. (이 연산자들이 구현하는 의미에 관한 자세한 내용은 [표 9.49](functions-json.md#FUNCTIONS-JSONB-OP-TABLE)를 참고하세요.) 이 연산자 클래스로 인덱스를 생성하는 예는 다음과 같습니다.

```sql
CREATE INDEX idxgin ON api USING GIN (jdoc);
```

기본이 아닌 GIN 연산자 클래스 `jsonb_path_ops`는 키 존재 연산자를 지원하지 않지만 `@>`, `@?`, `@@`는 지원합니다. 이 연산자 클래스로 인덱스를 생성하는 예는 다음과 같습니다.

```sql
CREATE INDEX idxginp ON api USING GIN (jdoc jsonb_path_ops);
```

문서화된 스키마 정의가 있는 서드파티 웹 서비스에서 가져온 JSON 문서를 저장하는 테이블의 예를 생각해 보겠습니다. 전형적인 문서는 다음과 같습니다.

```text
{
    "guid": "9c36adc1-7fb5-4d5b-83b4-90356a46061a",
    "name": "Angela Barton",
    "is_active": true,
    "company": "Magnafone",
    "address": "178 Howard Place, Gulf, Washington, 702",
    "registered": "2009-11-07T08:53:22 +08:00",
    "latitude": 19.793713,
    "longitude": 86.513373,
    "tags": [
        "enim",
        "aliquip",
        "qui"
    ]
}
```

이 문서들을 `api`라는 테이블의 `jdoc`이라는 `jsonb` 열에 저장합니다. 이 열에 GIN 인덱스를 생성하면 다음과 같은 쿼리가 인덱스를 사용할 수 있습니다.

```sql
-- Find documents in which the key "company" has value "Magnafone"
SELECT jdoc->'guid', jdoc->'name' FROM api WHERE jdoc @> '{"company": "Magnafone"}';
```

하지만 다음과 같은 쿼리에는 인덱스를 사용할 수 없습니다. `?` 연산자는 인덱싱할 수 있지만 인덱싱된 `jdoc` 열에 직접 적용되지 않았기 때문입니다.

```sql
-- Find documents in which the key "tags" contains key or array element "qui"
SELECT jdoc->'guid', jdoc->'name' FROM api WHERE jdoc -> 'tags' ? 'qui';
```

그래도 표현식 인덱스를 적절히 사용하면 위의 쿼리가 인덱스를 사용할 수 있습니다. `"tags"` 키 안의 특정 항목을 쿼리하는 일이 흔하다면 다음과 같이 인덱스를 정의하는 것이 가치 있을 수 있습니다.

```sql
CREATE INDEX idxgintags ON api USING GIN ((jdoc -> 'tags'));
```

이제 `WHERE` 절 `jdoc -> 'tags' ? 'qui'`는 인덱싱할 수 있는 연산자 `?`를 인덱싱된 표현식 `jdoc -> 'tags'`에 적용한 것으로 인식됩니다. (표현식 인덱스에 관한 자세한 정보는 [11.7절](indexes-expressional.md)에 있습니다.)

쿼리의 또 다른 방식은 포함을 활용하는 것입니다. 예를 들면 다음과 같습니다.

```sql
-- Find documents in which the key "tags" contains array element "qui"
SELECT jdoc->'guid', jdoc->'name' FROM api WHERE jdoc @> '{"tags": ["qui"]}';
```

`jdoc` 열에 대한 단순한 GIN 인덱스가 이 쿼리를 지원할 수 있습니다. 하지만 이런 인덱스는 `jdoc` 열의 모든 키와 값의 사본을 저장하지만, 앞 예제의 표현식 인덱스는 `tags` 키 아래에 있는 데이터만 저장한다는 점에 유의하세요. 단순 인덱스 방식은 (모든 키에 관한 쿼리를 지원하므로) 훨씬 더 유연하지만, 대상을 좁힌 표현식 인덱스가 단순 인덱스보다 더 작고 검색이 빠를 가능성이 높습니다.

GIN 인덱스는 `jsonpath` 매칭을 수행하는 `@?`와 `@@` 연산자도 지원합니다. 예를 들면 다음과 같습니다.

```sql
SELECT jdoc->'guid', jdoc->'name' FROM api WHERE jdoc @? '$.tags[*] ? (@ == "qui")';
```

```sql
SELECT jdoc->'guid', jdoc->'name' FROM api WHERE jdoc @@ '$.tags[*] == "qui"';
```

이 연산자들에 대해 GIN 인덱스는 `jsonpath` 패턴에서 `accessors_chain == constant` 형식의 절을 추출하고, 이 절에 언급된 키와 값을 기준으로 인덱스 검색을 수행합니다. 접근자 체인에는 `.key`, `[*]`, `[index]` 접근자가 포함될 수 있습니다. `jsonb_ops` 연산자 클래스는 `.*`와 `.**` 접근자도 지원하지만 `jsonb_path_ops` 연산자 클래스는 지원하지 않습니다.

`jsonb_path_ops` 연산자 클래스는 `@>`, `@?`, `@@` 연산자를 사용하는 쿼리만 지원하지만, 기본 연산자 클래스 `jsonb_ops`에 비해 눈에 띄는 성능상 이점이 있습니다. `jsonb_path_ops` 인덱스는 보통 같은 데이터에 대한 `jsonb_ops` 인덱스보다 훨씬 작으며, 특히 쿼리에 데이터에 자주 나타나는 키가 있을 때 검색의 특정성이 더 좋습니다. 따라서 검색 작업은 보통 기본 연산자 클래스를 사용할 때보다 성능이 좋습니다.

`jsonb_ops`와 `jsonb_path_ops` GIN 인덱스의 기술적 차이는, 전자는 데이터의 각 키와 값에 대해 독립적인 인덱스 항목을 생성하지만 후자는 데이터의 각 값에 대해서만 인덱스 항목을 생성한다는 것입니다. [^1] 기본적으로 각 `jsonb_path_ops` 인덱스 항목은 값과 그 값으로 이어지는 키의 해시입니다. 예를 들어 `{"foo": {"bar": "baz"}}`를 인덱싱하면 `foo`, `bar`, `baz` 세 가지를 모두 해시 값에 포함하는 하나의 인덱스 항목이 생성됩니다. 따라서 이 구조를 찾는 포함 쿼리는 매우 특정한 인덱스 검색이 됩니다. 하지만 `foo`가 키로 나타나는지 알아낼 방법은 전혀 없습니다. 반면 `jsonb_ops` 인덱스는 `foo`, `bar`, `baz`를 각각 나타내는 세 개의 인덱스 항목을 생성합니다. 그런 다음 포함 쿼리를 수행할 때 이 세 항목이 모두 들어 있는 행을 찾습니다. GIN 인덱스는 이런 AND 검색을 상당히 효율적으로 수행할 수 있지만, 특히 세 인덱스 항목 가운데 어느 하나가 들어 있는 행이 매우 많다면 동등한 `jsonb_path_ops` 검색보다 여전히 덜 특정하고 느립니다.

`jsonb_path_ops` 방식의 단점은 `{"a": {}}`처럼 값이 들어 있지 않은 JSON 구조에 대해 인덱스 항목을 생성하지 않는다는 것입니다. 이런 구조가 들어 있는 문서의 검색을 요청하면 전체 인덱스 스캔이 필요하며, 이는 상당히 느립니다. 따라서 `jsonb_path_ops`는 이런 검색을 자주 수행하는 애플리케이션에 적합하지 않습니다.

`jsonb`는 `btree`와 `hash` 인덱스도 지원합니다. 이 인덱스는 보통 완전한 JSON 문서가 같은지 검사하는 것이 중요할 때만 유용합니다. `jsonb` 데이텀의 `btree` 순서에 크게 관심을 두는 경우는 드물지만, 완전성을 위해 나타내면 다음과 같습니다.

```text
Object > Array > Boolean > Number > String > null

Object with n pairs > object with n - 1 pairs

Array with n elements > array with n - 1 elements
```

단, (역사적인 이유로) 최상위의 빈 배열은 `null`보다 작게 정렬된다는 예외가 있습니다. 쌍의 수가 같은 객체는 다음 순서로 비교합니다.

```text
key-1, value-1, key-2 ...
```

객체 키는 저장 순서로 비교된다는 점에 유의하세요. 특히 짧은 키가 긴 키보다 먼저 저장되므로 다음과 같이 직관적이지 않은 결과가 나올 수 있습니다.

```text
{ "aa": 1, "c": 1} > {"b": 1, "d": 1}
```

마찬가지로 요소의 수가 같은 배열은 다음 순서로 비교합니다.

```text
element-1, element-2 ...
```

기본 JSON 값은 기반이 되는 PostgreSQL 데이터 타입과 같은 비교 규칙을 사용하여 비교합니다. 문자열은 기본 데이터베이스 콜레이션을 사용하여 비교합니다.

## 8.14.5. `jsonb` 첨자 접근 {#JSONB-SUBSCRIPTING}

`jsonb` 데이터 타입은 요소를 추출하고 수정하기 위한 배열 스타일의 첨자 표현식을 지원합니다. 중첩된 값은 `jsonb_set` 함수의 `path` 인수와 같은 규칙에 따라 첨자 표현식을 연결하여 나타낼 수 있습니다. `jsonb` 값이 배열이면 숫자 첨자는 0부터 시작하고, 음의 정수는 배열의 마지막 요소부터 거꾸로 셉니다. 슬라이스 표현식은 지원하지 않습니다. 첨자 표현식의 결과는 항상 jsonb 데이터 타입입니다.

`UPDATE` 문은 `SET` 절에서 첨자를 사용하여 `jsonb` 값을 수정할 수 있습니다. 첨자 경로는 영향을 받는 모든 값에 대해, 존재하는 범위에서 순회할 수 있어야 합니다. 예를 들어 모든 `val`, `val['a']`, `val['a']['b']`가 객체이면 경로 `val['a']['b']['c']`를 `c`까지 순회할 수 있습니다. `val['a']`나 `val['a']['b']`가 정의되어 있지 않으면 빈 객체로 생성하고 필요한 대로 채웁니다. 하지만 `val` 자체나 중간 값 가운데 하나가 문자열, 숫자, `jsonb null`처럼 객체가 아닌 것으로 정의되어 있으면 순회를 진행할 수 없으므로 오류가 발생하고 트랜잭션이 중단됩니다.

첨자 구문의 예는 다음과 같습니다.

```sql

-- Extract object value by key
SELECT ('{"a": 1}'::jsonb)['a'];

-- Extract nested object value by key path
SELECT ('{"a": {"b": {"c": 1}}}'::jsonb)['a']['b']['c'];

-- Extract array element by index
SELECT ('[1, "2", null]'::jsonb)[1];

-- Update object value by key. Note the quotes around '1': the assigned
-- value must be of the jsonb type as well
UPDATE table_name SET jsonb_field['key'] = '1';

-- This will raise an error if any record's jsonb_field['a']['b'] is something
-- other than an object. For example, the value {"a": 1} has a numeric value
-- of the key 'a'.
UPDATE table_name SET jsonb_field['a']['b']['c'] = '1';

-- Filter records using a WHERE clause with subscripting. Since the result of
-- subscripting is jsonb, the value we compare it against must also be jsonb.
-- The double quotes make "value" also a valid jsonb string.
SELECT * FROM table_name WHERE jsonb_field['key'] = '"value"';
```

첨자를 통한 `jsonb` 할당은 몇 가지 경계 사례를 `jsonb_set`과 다르게 처리합니다. 원본 `jsonb` 값이 `NULL`이면, 첨자를 통한 할당은 첨자 키가 암시하는 타입(객체 또는 배열)의 빈 JSON 값인 것처럼 진행됩니다.

```sql
-- Where jsonb_field was NULL, it is now {"a": 1}
UPDATE table_name SET jsonb_field['a'] = '1';

-- Where jsonb_field was NULL, it is now [1]
UPDATE table_name SET jsonb_field[0] = '1';
```

요소가 너무 적은 배열에 인덱스를 지정하면, 인덱스에 도달하여 값을 설정할 수 있을 때까지 `NULL` 요소가 덧붙습니다.

```sql
-- Where jsonb_field was [], it is now [null, null, 2];
-- where jsonb_field was [0], it is now [0, null, 2]
UPDATE table_name SET jsonb_field[2] = '2';
```

`jsonb` 값은 순회할 마지막 기존 요소가 해당 첨자가 암시하는 대로 객체이거나 배열이면, 존재하지 않는 첨자 경로에 대한 할당을 받아들입니다(경로의 마지막 첨자가 나타내는 요소는 순회하지 않으므로 무엇이든 될 수 있습니다). 할당된 값을 놓을 수 있을 때까지 첨자 경로가 지정하는 대로 중첩된 배열과 객체 구조가 생성되며, 배열의 경우 `null`로 채워집니다.

```sql
-- Where jsonb_field was {}, it is now {"a": [{"b": 1}]}
UPDATE table_name SET jsonb_field['a'][0]['b'] = '1';

-- Where jsonb_field was [], it is now [null, {"a": 1}]
UPDATE table_name SET jsonb_field[1]['a'] = '1';
```

## 8.14.6. 변환 {#DATATYPE-JSON-TRANSFORMS}

여러 절차적 언어를 위해 `jsonb` 타입의 변환을 구현하는 추가 확장을 사용할 수 있습니다.

PL/Perl용 확장은 `jsonb_plperl`과 `jsonb_plperlu`입니다. 이를 사용하면 `jsonb` 값이 적절히 Perl 배열, 해시, 스칼라로 매핑됩니다.

PL/Python용 확장은 `jsonb_plpython3u`입니다. 이를 사용하면 `jsonb` 값이 적절히 Python 딕셔너리, 리스트, 스칼라로 매핑됩니다.

이 확장 가운데 `jsonb_plperl`은 "신뢰할 수 있는(trusted)" 것으로 간주됩니다. 즉 현재 데이터베이스에 `CREATE` 권한이 있는, 슈퍼유저가 아닌 사용자도 설치할 수 있습니다. 나머지를 설치하려면 슈퍼유저 권한이 필요합니다.

## 8.14.7. jsonpath 타입 {#DATATYPE-JSONPATH}

`jsonpath` 타입은 JSON 데이터를 효율적으로 쿼리하기 위해 PostgreSQL에서 SQL/JSON 경로 언어에 대한 지원을 구현합니다. 이 타입은 구문 분석된 SQL/JSON 경로 표현식의 바이너리 표현을 제공하며, 이 표현식은 경로 엔진이 SQL/JSON 쿼리 함수로 추가 처리하기 위해 JSON 데이터에서 가져올 항목을 지정합니다.

SQL/JSON 경로 술어와 연산자의 의미는 일반적으로 SQL을 따릅니다. 동시에 JSON 데이터를 다루는 자연스러운 방법을 제공하기 위해 SQL/JSON 경로 구문은 몇 가지 JavaScript 규칙을 사용합니다.

-   점(`.`)은 멤버 접근에 사용합니다.

-   대괄호(`[]`)는 배열 접근에 사용합니다.

-   1부터 시작하는 일반 SQL 배열과 달리 SQL/JSON 배열은 0부터 시작합니다.

SQL/JSON 경로 표현식의 숫자 리터럴은 JavaScript 규칙을 따르며, 이는 몇 가지 사소한 세부 사항에서 SQL 및 JSON과 모두 다릅니다. 예를 들어 SQL/JSON 경로는 JSON에서 유효하지 않은 `.1`과 `1.`을 허용합니다. 10진수가 아닌 정수 리터럴과 밑줄 구분자도 지원합니다. 예를 들면 `1_000_000`, `0x1EEE_FFFF`, `0o273`, `0b100101`입니다. SQL/JSON 경로에서는 (그리고 JavaScript에서도, 하지만 SQL 자체에서는 아님) 진법 접두사 바로 뒤에 밑줄 구분자가 있어서는 안 됩니다.

SQL/JSON 경로 표현식은 보통 SQL 쿼리에서 SQL 문자열 리터럴로 쓰므로 작은따옴표로 묶어야 하며, 값 안에 원하는 작은따옴표는 두 번 써야 합니다([4.1.2.1절](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS) 참고). 일부 형태의 경로 표현식에는 그 안에 문자열 리터럴이 필요합니다. 이렇게 포함된 문자열 리터럴은 JavaScript/ECMAScript 규칙을 따릅니다. 큰따옴표로 묶어야 하며, 입력하기 어려운 문자를 나타내기 위해 그 안에서 백슬래시 이스케이프를 사용할 수 있습니다. 특히 포함된 문자열 리터럴 안에서 큰따옴표를 쓰는 방법은 `\"`이고, 백슬래시 자체를 쓰려면 `\\`라고 써야 합니다. 그 밖의 특수 백슬래시 시퀀스에는 JavaScript 문자열에서 인식되는 것들이 포함됩니다. 여러 ASCII 제어 문자를 위한 `\b`, `\f`, `\n`, `\r`, `\t`, `\v`, 16진수 두 자리로만 쓴 문자 코드를 위한 `\xNN`, 4자리 16진수 코드 포인트로 식별되는 유니코드 문자를 위한 `\uNNNN`, 1~6자리 16진수로 쓴 유니코드 문자 코드 포인트를 위한 `\u{N...}`입니다.

경로 표현식은 경로 요소의 시퀀스로 이루어지며, 각 요소는 다음 가운데 하나일 수 있습니다.

-   JSON 기본 타입의 경로 리터럴: 유니코드 텍스트, 숫자, 참, 거짓, null.

-   [표 8.24](#TYPE-JSONPATH-VARIABLES)에 나열된 경로 변수.

-   [표 8.25](#TYPE-JSONPATH-ACCESSORS)에 나열된 접근자 연산자.

-   [9.17.2.3절](functions-json.md#FUNCTIONS-SQLJSON-PATH-OPERATORS)에 나열된 `jsonpath` 연산자와 메서드.

-   필터 표현식을 제공하거나 경로 평가 순서를 정의하는 데 사용할 수 있는 괄호.

SQL/JSON 쿼리 함수와 함께 `jsonpath` 표현식을 사용하는 방법에 관한 자세한 내용은 [9.17.2절](functions-json.md#FUNCTIONS-SQLJSON-PATH)을 참고하세요.

<a id="TYPE-JSONPATH-VARIABLES"></a>**표 8.24. `jsonpath` 변수**

| 변수 | 설명 |
| --- | --- |
| `$` | 쿼리하는 JSON 값(*컨텍스트 항목*)을 나타내는 변수입니다. |
| `$varname` | 이름이 있는 변수입니다. 값은 여러 JSON 처리 함수의 `vars` 매개변수([표 9.52](functions-json.md#FUNCTIONS-JSON-PROCESSING-TABLE) 참고)로 설정하거나, [9.17.3절](functions-json.md#SQLJSON-QUERY-FUNCTIONS)에서 설명하는 SQL/JSON `PASSING` 절을 사용하여 설정할 수 있습니다. |
| `@` | 필터 표현식에서 경로 평가의 결과를 나타내는 변수입니다. |

<a id="TYPE-JSONPATH-ACCESSORS"></a>**표 8.25. `jsonpath` 접근자**

| 접근자 연산자 | 설명 |
| --- | --- |
| `.key`<br>`."$varname"` | 지정한 키를 가진 객체 멤버를 반환하는 멤버 접근자입니다. 키 이름이 `$`로 시작하는 이름 있는 변수와 일치하거나 식별자에 대한 JavaScript 규칙을 충족하지 않으면, 큰따옴표로 묶어 문자열 리터럴로 만들어야 합니다. |
| `.*` | 현재 객체의 최상위 수준에 있는 모든 멤버의 값을 반환하는 와일드카드 멤버 접근자입니다. |
| `.**` | 현재 객체의 JSON 계층의 모든 수준을 처리하고, 중첩 수준에 관계없이 모든 멤버 값을 반환하는 재귀 와일드카드 멤버 접근자입니다. 이는 SQL/JSON 표준에 대한 PostgreSQL 확장입니다. |
| `.**{level}`<br>`.**{start_level to end_level}` | `.**`와 비슷하지만 JSON 계층에서 지정한 수준만 선택합니다. 중첩 수준은 정수로 지정합니다. 수준 0은 현재 객체에 해당합니다. 가장 낮은 중첩 수준에 접근하려면 `last` 키워드를 사용할 수 있습니다. 이는 SQL/JSON 표준에 대한 PostgreSQL 확장입니다. |
| `[subscript, ...]` | 배열 요소 접근자입니다. `subscript`는 `index` 또는 `start_index to end_index`의 두 가지 형식으로 지정할 수 있습니다. 첫 번째 형식은 인덱스로 하나의 배열 요소를 반환합니다. 두 번째 형식은 인덱스 범위로 배열 슬라이스를 반환하며, 제공된 `start_index`와 `end_index`에 해당하는 요소를 포함합니다.<br>지정하는 `index`는 정수이거나 하나의 숫자 값을 반환하는 표현식일 수 있으며, 표현식의 값은 자동으로 정수로 캐스트됩니다. 인덱스 0은 첫 번째 배열 요소에 해당합니다. `last` 키워드를 사용하여 마지막 배열 요소를 나타낼 수도 있으며, 이는 길이를 모르는 배열을 처리할 때 유용합니다. |
| `[*]` | 모든 배열 요소를 반환하는 와일드카드 배열 요소 접근자입니다. |

[^1]: JSON 용어에서는 때로 배열 요소를 객체 안의 값과 구별하지만, 여기에서 "값"이라는 용어에는 배열 요소가 포함됩니다.
