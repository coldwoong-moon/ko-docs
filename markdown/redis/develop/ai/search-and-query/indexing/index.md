<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/indexing/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 인덱싱

JSON 문서를 인덱싱하고 검색하는 방법

Redis Open Source는 Redis 해시뿐 아니라 JSON 문서도 인덱싱할 수 있습니다.

## JSON 스키마로 인덱스 만들기

[`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/) 명령으로 인덱스를 만들 때 `ON JSON` 키워드를 포함하면 데이터베이스에 저장된 기존 JSON 문서와 앞으로 저장될 JSON 문서를 모두 인덱싱합니다.

`SCHEMA`를 정의할 때 [JSONPath](../../../data-types/json/path.md) 표현식을 제공할 수 있습니다.
각 JSONPath 표현식의 결과는 인덱싱되어 `attribute`(이전 이름은 `field`)라는 논리적 이름과 연결됩니다.
이 속성을 쿼리에서 사용할 수 있습니다.

!!! note "참고"

    `attribute`는 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)에서 선택 사항입니다.

JSON 인덱스를 만들려면 다음 구문을 사용하세요.

```sql
FT.CREATE {index_name} ON JSON SCHEMA {json_path} AS {attribute} {type}
```

예를 들어 다음 명령은 재고 품목을 나타내는 각 JSON 문서의 이름, 설명, 가격, 이미지 벡터 임베딩을 인덱싱하는 인덱스를 만듭니다.

```sql
127.0.0.1:6379> FT.CREATE itemIdx ON JSON PREFIX 1 item: SCHEMA $.name AS name TEXT $.description as description TEXT $.price AS price NUMERIC $.embedding AS embedding VECTOR FLAT 6 DIM 4 DISTANCE_METRIC L2 TYPE FLOAT32
```

JSON 인덱스 `SCHEMA` 제한에 대한 자세한 내용은 [인덱스 제한 사항](#index-limitations)을 참고하세요.

## JSON 문서 추가하기

인덱스를 만들고 나면 Redis는 데이터베이스에 저장된 기존 JSON 문서, 수정된 JSON 문서, 새로 만든 JSON 문서를 자동으로 인덱싱합니다. 기존 문서의 인덱싱은 백그라운드에서 비동기로 실행되므로 문서를 사용할 수 있을 때까지 시간이 걸릴 수 있습니다. 수정된 문서와 새로 만든 문서는 동기로 인덱싱되므로 추가 또는 수정 명령이 끝날 때면 문서를 사용할 수 있습니다.

[`JSON.SET`](https://redis.io/docs/latest/commands/json.set), [`JSON.ARRAPPEND`](https://redis.io/docs/latest/commands/json.arrappend/) 등 어떤 JSON 쓰기 명령이든 사용하여 JSON 문서를 만들거나 수정할 수 있습니다.

다음 예제에서는 아래 JSON 문서로 개별 재고 품목을 나타냅니다.

품목 1 JSON 문서는 다음과 같습니다.

```json
{
  "name": "Noise-cancelling Bluetooth headphones",
  "description": "Wireless Bluetooth headphones with noise-cancelling technology",
  "connection": {
    "wireless": true,
    "type": "Bluetooth"
  },
  "price": 99.98,
  "stock": 25,
  "colors": [
    "black",
    "silver"
  ],
  "embedding": [0.87, -0.15, 0.55, 0.03]
}
```

품목 2 JSON 문서는 다음과 같습니다.

```json
{
  "name": "Wireless earbuds",
  "description": "Wireless Bluetooth in-ear headphones",
  "connection": {
    "wireless": true,
    "type": "Bluetooth"
  },
  "price": 64.99,
  "stock": 17,
  "colors": [
    "black",
    "white"
  ],
  "embedding": [-0.7, -0.51, 0.88, 0.14]
}
```

[`JSON.SET`](https://redis.io/docs/latest/commands/json.set)으로 이 문서를 데이터베이스에 저장하세요.

```sql
127.0.0.1:6379> JSON.SET item:1 $ '{"name":"Noise-cancelling Bluetooth headphones","description":"Wireless Bluetooth headphones with noise-cancelling technology","connection":{"wireless":true,"type":"Bluetooth"},"price":99.98,"stock":25,"colors":["black","silver"],"embedding":[0.87,-0.15,0.55,0.03]}'
"OK"
127.0.0.1:6379> JSON.SET item:2 $ '{"name":"Wireless earbuds","description":"Wireless Bluetooth in-ear headphones","connection":{"wireless":true,"type":"Bluetooth"},"price":64.99,"stock":17,"colors":["black","white"],"embedding":[-0.7,-0.51,0.88,0.14]}'
"OK"
```

이 경우 인덱싱이 동기로 이루어지므로 [`JSON.SET`](https://redis.io/docs/latest/commands/json.set) 명령이 반환되자마자 인덱스에서 문서를 사용할 수 있습니다.
이후 인덱싱된 내용과 일치하는 모든 쿼리는 해당 문서를 반환합니다.

## 인덱스 검색하기

인덱스에서 JSON 문서를 검색하려면 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/) 명령을 사용하세요.
`SCHEMA`에 정의된 모든 속성을 검색할 수 있습니다.

예를 들어 이름에 "earbuds"라는 단어가 있는 품목을 검색하려면 다음 쿼리를 사용합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx '@name:(earbuds)'
1) "1"
2) "item:2"
3) 1) "$"
   2) "{\"name\":\"Wireless earbuds\",\"description\":\"Wireless Bluetooth in-ear headphones\",\"connection\":{\"wireless\":true,\"connection\":\"Bluetooth\"},\"price\":64.99,\"stock\":17,\"colors\":[\"black\",\"white\"],\"embedding\":[-0.7,-0.51,0.88,0.14]}"
```

다음 쿼리는 설명에 "bluetooth"와 "headphones"가 포함된 모든 품목을 검색합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx '@description:(bluetooth headphones)'
1) "2"
2) "item:1"
3) 1) "$"
   2) "{\"name\":\"Noise-cancelling Bluetooth headphones\",\"description\":\"Wireless Bluetooth headphones with noise-cancelling technology\",\"connection\":{\"wireless\":true,\"type\":\"Bluetooth\"},\"price\":99.98,\"stock\":25,\"colors\":[\"black\",\"silver\"], \"embedding\":[0.87,-0.15,0.55,0.03]}"
4) "item:2"
5) 1) "$"
   2) "{\"name\":\"Wireless earbuds\",\"description\":\"Wireless Bluetooth in-ear headphones\",\"connection\":{\"wireless\":true,\"connection\":\"Bluetooth\"},\"price\":64.99,\"stock\":17,\"colors\":[\"black\",\"white\"],\"embedding\":[-0.7,-0.51,0.88,0.14]}"
```

이제 가격이 70 미만인 블루투스 헤드폰을 검색합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx '@description:(bluetooth headphones) @price:[0 70]'
1) "1"
2) "item:2"
3) 1) "$"
   2) "{\"name\":\"Wireless earbuds\",\"description\":\"Wireless Bluetooth in-ear headphones\",\"connection\":{\"wireless\":true,\"connection\":\"Bluetooth\"},\"price\":64.99,\"stock\":17,\"colors\":[\"black\",\"white\"],\"embedding\":[-0.7,-0.51,0.88,0.14]}"
```

마지막으로 임베딩이 [1.0, 1.0, 1.0, 1.0]인 이미지와 가장 비슷한 블루투스 헤드폰을 검색합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx '@description:(bluetooth headphones)=>[KNN 2 @embedding $blob]' PARAMS 2 blob \x01\x01\x01\x01 DIALECT 2
1) "2"
2) "item:1"
3) 1) "__embedding_score"
   2) "1.08280003071"
   1) "$"
   2) "{\"name\":\"Noise-cancelling Bluetooth headphones\",\"description\":\"Wireless Bluetooth headphones with noise-cancelling technology\",\"connection\":{\"wireless\":true,\"type\":\"Bluetooth\"},\"price\":99.98,\"stock\":25,\"colors\":[\"black\",\"silver\"],\"embedding\":[0.87,-0.15,0.55,0.03]}"
2) "item:2"
3) 1) "__embedding_score"
   2) "1.54409992695"
   3) "$"
   4) "{\"name\":\"Wireless earbuds\",\"description\":\"Wireless Bluetooth in-ear headphones\",\"connection\":{\"wireless\":true,\"connection\":\"Bluetooth\"},\"price\":64.99,\"stock\":17,\"colors\":[\"black\",\"white\"],\"embedding\":[-0.7,-0.51,0.88,0.14]}"
```

검색 쿼리에 대한 자세한 내용은 [검색 쿼리 구문](../advanced-concepts/query_syntax.md)을 참고하세요.

!!! note "참고"

    [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/) 쿼리에는 `attribute` 수정자가 필요합니다. 쿼리 파서가 JSONPath 표현식을 완전히 지원하지 않으므로 쿼리에 JSONPath 표현식을 사용하지 마세요.

## TAG 필드 동작 이해하기: 해시와 JSON 비교

TAG 필드는 해시 문서를 인덱싱하는지 JSON 문서를 인덱싱하는지에 따라 다르게 동작합니다. 이 차이는 흔히 혼란을 일으킵니다.

### 해시 문서

```sql
# HASH: Comma is the default separator
HSET product:1 category "Electronics,Gaming,PC"
FT.CREATE products ON HASH PREFIX 1 product: SCHEMA category TAG

# Result: Creates 3 separate tags: "Electronics", "Gaming", "PC"
FT.SEARCH products '@category:{Gaming}'  # ✅ Finds the document
```

### JSON 문서

```sql
# JSON: No default separator - the entire string becomes one tag
JSON.SET product:1 $ '{"category": "Electronics,Gaming,PC"}'
FT.CREATE products ON JSON PREFIX 1 product: SCHEMA $.category AS category TAG

# Result: Creates 1 tag: "Electronics,Gaming,PC"
FT.SEARCH products '@category:{Gaming}'           # ❌ Does NOT find the document
FT.SEARCH products '@category:{Electronics,Gaming,PC}'  # ✅ Finds the document
```

### JSON 문서를 해시 문서처럼 동작하게 만들기

JSON에서 해시와 같은 동작을 얻으려면 `SEPARATOR ","`를 명시적으로 추가하세요.

```sql
JSON.SET product:1 $ '{"category": "Electronics,Gaming,PC"}'
FT.CREATE products ON JSON PREFIX 1 product: SCHEMA $.category AS category TAG SEPARATOR ","

# Result: Creates 3 separate tags: "Electronics", "Gaming", "PC"
FT.SEARCH products '@category:{Gaming}'  # ✅ Now finds the document
```

### JSON에 권장하는 방식

쉼표로 구분한 문자열 대신 JSON 배열을 사용하세요.

```sql
JSON.SET product:1 $ '{"category": ["Electronics", "Gaming", "PC"]}'
FT.CREATE products ON JSON PREFIX 1 product: SCHEMA $.category[*] AS category TAG

# Result: Creates 3 separate tags: "Electronics", "Gaming", "PC"
FT.SEARCH products '@category:{Gaming}'  # ✅ Finds the document
```

## JSON 배열을 TAG로 인덱싱하기

JSON 문서에서 여러 값을 가진 TAG 필드를 만드는 방식은 두 가지입니다.

### 방식 1: JSON 배열(권장)

여러 태그 값을 인덱싱할 때 권장하는 방법은 JSON 배열을 사용하는 것입니다. 각 배열 요소가 별도의 태그 값이 됩니다. 배열 요소를 인덱싱하려면 [JSONPath](../../../data-types/json/path.md) 와일드카드 연산자 `[*]`를 사용하세요.

```sql
# Create index with array indexing
127.0.0.1:6379> FT.CREATE itemIdx2 ON JSON PREFIX 1 item: SCHEMA $.colors[*] AS colors TAG $.name AS name TEXT $.description as description TEXT

# The JSON data uses arrays
# Each array element ("black", "silver") becomes a separate tag
```

이제 은색 헤드폰을 검색할 수 있습니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx2 "@colors:{silver} (@name:(headphones)|@description:(headphones))"
1) "1"
2) "item:1"
3) 1) "$"
   2) "{\"name\":\"Noise-cancelling Bluetooth headphones\",\"description\":\"Wireless Bluetooth headphones with noise-cancelling technology\",\"connection\":{\"wireless\":true,\"type\":\"Bluetooth\"},\"price\":99.98,\"stock\":25,\"colors\":[\"black\",\"silver\"]}"
```

### 방식 2: 구분자를 명시한 문자열

쉼표로 구분한 문자열도 사용할 수 있지만 `SEPARATOR`를 명시적으로 지정해야 합니다.

```sql
# JSON with comma-separated string
JSON.SET item:1 $ '{"colors": "black,silver,gold"}'

# Index with explicit separator
FT.CREATE itemIdx3 ON JSON PREFIX 1 item: SCHEMA $.colors AS colors TAG SEPARATOR ","

# Now you can search individual colors
FT.SEARCH itemIdx3 "@colors:{silver}"
```

!!! note "중요: JSON과 HASH의 동작 비교"

    - **SEPARATOR가 없는 JSON**: `"black,silver"`는 하나의 태그 `"black,silver"`가 됩니다.
    - **SEPARATOR ","가 있는 JSON**: `"black,silver"`는 두 개의 태그 `"black"`과 `"silver"`가 됩니다.
    - **해시(기본값)**: `"black,silver"`는 두 개의 태그 `"black"`과 `"silver"`가 됩니다.

    JSON에서 쉼표로 구분한 문자열을 나누려면 항상 `SEPARATOR ","`를 지정하거나, 대신 배열을 사용하세요.

### 어떤 방식을 선택할까요?

다음과 같은 경우 JSON 배열을 사용하세요.

- 데이터 구조를 직접 제어하는 경우
- 깔끔하고 구조화된 데이터를 원하는 경우
- 복잡한 값(공백, 구두점이 있는 문자열)을 저장해야 하는 경우

다음과 같은 경우 구분자가 있는 문자열을 사용하세요.

- 해시에서 JSON으로 마이그레이션하는 경우
- 구분자로 나뉜 문자열로 데이터를 받는 경우
- 기존 시스템과 호환되어야 하는 경우

## JSON 배열을 TEXT로 인덱싱하기

RediSearch v2.6.0부터 문자열 배열이나 여러 문자열을 가리키는 JSONPath에 대해 전문 검색을 수행할 수 있습니다.

여러 문자열 값을 TEXT로 인덱싱하려면 단일 문자열 배열을 가리키는 JSONPath를 사용하거나, 와일드카드, 필터, 합집합, 배열 슬라이스, 재귀 하강 같은 JSONPath 연산자를 사용하여 여러 문자열 값을 가리키는 JSONPath를 사용하세요.

품목의 사용 가능한 색상 목록을 인덱싱하려면 인덱스를 만들 때 `SCHEMA` 정의에 JSONPath `$.colors`를 지정하세요.

```sql
127.0.0.1:6379> FT.CREATE itemIdx3 ON JSON PREFIX 1 item: SCHEMA $.colors AS colors TEXT $.name AS name TEXT $.description as description TEXT
```

```sql
127.0.0.1:6379> JSON.SET item:3 $ '{"name":"True Wireless earbuds","description":"True Wireless Bluetooth in-ear headphones","connection":{"wireless":true,"type":"Bluetooth"},"price":74.99,"stock":20,"colors":["red","light blue"]}'
"OK"
```

이제 밝은 색 헤드폰에 대해 전문 검색을 할 수 있습니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx3 '@colors:(white|light) (@name|description:(headphones))' RETURN 1 $.colors
1) (integer) 2
2) "item:2"
3) 1) "$.colors"
   2) "[\"black\",\"white\"]"
4) "item:3"
5) 1) "$.colors"
   2) "[\"red\",\"light blue\"]"
```

### 제한 사항

- JSONPath가 단일 배열만이 아니라 여러 값을 가리킬 수 있는 경우(예: JSONPath에 와일드카드 등이 포함된 경우) [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)에 `SLOP`이나 `INORDER`를 지정하면 오류가 반환됩니다. JSONPath와 일치하는 값의 순서가 명확히 정의되어 있지 않아 일관되지 않은 결과가 나올 수 있기 때문입니다.

    예를 들어 다음과 같은 JSON 값에 `$..b[*]` 같은 JSONPath를 사용하면

    ```json
    {
       "a": [
          {"b": ["first first", "first second"]},
          {"c":
             {"b": ["second first", "second second"]}},
          {"b": ["third first", "third second"]}
       ]
    }
    ```

    사용하는 JSONPath 라이브러리의 구체적인 구현에 따라 다양한 순서로 값이 일치할 수 있습니다.

    `SLOP`과 `INORDER`는 인덱싱된 값 사이의 상대적 순서를 고려하고 결과가 향후 릴리스에서 바뀔 수 있으므로 오류가 반환됩니다.

- JSONPath가 여러 값을 가리키는 경우:

    - 문자열 값은 인덱싱됩니다.
    - `null` 값은 건너뜁니다.
    - 그 밖의 값 타입은 인덱싱 실패를 일으킵니다.

### 서로 다른 배열 슬롯에 있는 구문 처리하기

인덱싱할 때 여러 텍스트 값의 배열 슬롯 사이에서 위치 오프셋을 늘리기 위해 미리 정의된 델타를 사용합니다. 이 델타는 서로 다른 배열 슬롯에 있는 구문 사이의 분리 정도를 제어합니다([`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)의 `SLOP` 매개변수와 관련).
이 미리 정의된 값은 설정 매개변수 `MULTI_TEXT_SLOP`으로 설정합니다(모듈 로드 시점). 기본값은 100입니다.

## JSON 배열을 NUMERIC으로 인덱싱하기

RediSearch v2.6.1부터 숫자 값 배열이나 여러 숫자 값을 가리키는 JSONPath에 대해 검색할 수 있습니다.

여러 숫자 값을 NUMERIC으로 인덱싱하려면 단일 숫자 배열을 가리키는 JSONPath를 사용하거나, 와일드카드, 필터, 합집합, 배열 슬라이스, 재귀 하강 같은 JSONPath 연산자를 사용하여 여러 숫자를 가리키는 JSONPath를 사용하세요.

예를 들어 품목 목록에 사용 가능한 음량의 `max_level`(데시벨 단위)을 추가합니다.

```sql
127.0.0.1:6379> JSON.SET item:1 $ '{"name":"Noise-cancelling Bluetooth headphones","description":"Wireless Bluetooth headphones with noise-cancelling technology","connection":{"wireless":true,"type":"Bluetooth"},"price":99.98,"stock":25,"colors":["black","silver"], "max_level":[60, 70, 80, 90, 100]}'
OK

127.0.0.1:6379> JSON.SET item:2 $ '{"name":"Wireless earbuds","description":"Wireless Bluetooth in-ear headphones","connection":{"wireless":true,"type":"Bluetooth"},"price":64.99,"stock":17,"colors":["black","white"], "max_level":[80, 100, 120]}'
OK

127.0.0.1:6379> JSON.SET item:3 $ '{"name":"True Wireless earbuds","description":"True Wireless Bluetooth in-ear headphones","connection":{"wireless":true,"type":"Bluetooth"},"price":74.99,"stock":20,"colors":["red","light blue"], "max_level":[90, 100, 110, 120]}'
OK
```

`max_level` 배열을 인덱싱하려면 인덱스를 만들 때 `SCHEMA` 정의에 JSONPath `$.max_level`을 지정하세요.

```sql
127.0.0.1:6379> FT.CREATE itemIdx4 ON JSON PREFIX 1 item: SCHEMA $.max_level AS dB NUMERIC
OK
```

이제 특정 최대 음량 수준의 헤드폰을 검색할 수 있습니다. 예를 들어 70 이상 80 이하를 지정하면 `max_level` 배열에 요청한 범위에 속하는 값이 하나 이상 있는 품목이 반환됩니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx4 '@dB:[70 80]'
1) (integer) 2
2) "item:1"
3) 1) "$"
   2) "{\"name\":\"Noise-cancelling Bluetooth headphones\",\"description\":\"Wireless Bluetooth headphones with noise-cancelling technology\",\"connection\":{\"wireless\":true,\"type\":\"Bluetooth\"},\"price\":99.98,\"stock\":25,\"colors\":[\"black\",\"silver\"],\"max_level\":[60,70,80,90,100]}"
4) "item:2"
5) 1) "$"
   2) "{\"name\":\"Wireless earbuds\",\"description\":\"Wireless Bluetooth in-ear headphones\",\"connection\":{\"wireless\":true,\"type\":\"Bluetooth\"},\"price\":64.99,\"stock\":17,\"colors\":[\"black\",\"white\"],\"max_level\":[80,100,120]}"
```

모든 값이 특정 범위에 있는 품목도 검색할 수 있습니다. 예를 들어 모든 값이 [90, 120] 범위(양 끝 포함)에 있는 품목은 다음과 같이 검색합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx4 '-@dB:[-inf (90] -@dB:[(120 +inf]'
1) (integer) 1
2) "item:3"
3) 1) "$"
   2) "{\"name\":\"True Wireless earbuds\",\"description\":\"True Wireless Bluetooth in-ear headphones\",\"connection\":{\"wireless\":true,\"type\":\"Bluetooth\"},\"price\":74.99,\"stock\":20,\"colors\":[\"red\",\"light blue\"],\"max_level\":[90,100,110,120]}"
```

### 제한 사항

JSONPath가 여러 숫자 값을 가리키는 경우는 다음과 같습니다.

- 숫자 값은 인덱싱됩니다.
- `null` 값은 건너뜁니다.
- 그 밖의 값 타입은 인덱싱 실패를 일으킵니다.

## JSON 배열을 GEO와 GEOSHAPE로 인덱싱하기

`GEO`와 `GEOSHAPE` 필드를 사용하여 지리적 위치나 기하 도형 같은 지리 공간 데이터를 저장할 수 있습니다. 이 스키마 타입을 사용하는 방법은 [지리 공간 인덱싱](geoindex.md)을 참고하고, 형식과 사용법에 대한 소개는 [지리 공간](../advanced-concepts/geo.md) 레퍼런스 페이지를 참고하세요.

## JSON 배열을 VECTOR로 인덱싱하기

RediSearch 2.6.0부터 숫자 값 배열을 가리키는 JSONPath를 인덱스 스키마에서 VECTOR 타입으로 인덱싱할 수 있습니다.

예를 들어 JSON 품목에 벡터 임베딩 배열이 있고, 각 벡터가 제품의 이미지를 나타낸다고 가정합니다. 이 벡터를 인덱싱하려면 인덱스를 만들 때 스키마 정의에 JSONPath `$.embedding`을 지정하세요.

```sql
127.0.0.1:6379> FT.CREATE itemIdx5 ON JSON PREFIX 1 item: SCHEMA $.embedding AS embedding VECTOR FLAT 6 DIM 4 DISTANCE_METRIC L2 TYPE FLOAT32
OK
127.0.0.1:6379> JSON.SET item:1 $ '{"name":"Noise-cancelling Bluetooth headphones","description":"Wireless Bluetooth headphones with noise-cancelling technology","price":99.98,"stock":25,"colors":["black","silver"],"embedding":[0.87,-0.15,0.55,0.03]}'
OK
127.0.0.1:6379> JSON.SET item:2 $ '{"name":"Wireless earbuds","description":"Wireless Bluetooth in-ear headphones","price":64.99,"stock":17,"colors":["black","white"],"embedding":[-0.7,-0.51,0.88,0.14]}'
OK
```

이제 벡터 검색 KNN 쿼리를 사용하여 이미지 임베딩과 가장 비슷한 헤드폰 두 개를 검색할 수 있습니다. (벡터 쿼리는 방언 2부터 지원됩니다.) 예를 들면 다음과 같습니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx5 '*=>[KNN 2 @embedding $blob AS dist]' SORTBY dist PARAMS 2 blob \x01\x01\x01\x01 DIALECT 2
1) (integer) 2
2) "item:1"
3) 1) "dist"
   2) "1.08280003071"
   3) "$"
   4) "{\"name\":\"Noise-cancelling Bluetooth headphones\",\"description\":\"Wireless Bluetooth headphones with noise-cancelling technology\",\"price\":99.98,\"stock\":25,\"colors\":[\"black\",\"silver\"],\"embedding\":[0.87,-0.15,0.55,0.03]}"
4) "item:2"
5) 1) "dist"
   2) "1.54409992695"
   3) "$"
   4) "{\"name\":\"Wireless earbuds\",\"description\":\"Wireless Bluetooth in-ear headphones\",\"price\":64.99,\"stock\":17,\"colors\":[\"black\",\"white\"],\"embedding\":[-0.7,-0.51,0.88,0.14]}"
```

여러 숫자 배열을 VECTOR로 인덱싱하려면 와일드카드, 필터, 합집합, 배열 슬라이스, 재귀 하강 같은 JSONPath 연산자를 사용하여 여러 숫자 배열을 가리키는 [JSONPath](../../../data-types/json/path.md)를 사용하세요.

예를 들어 JSON 품목에 벡터 임베딩 배열이 있고, 각 벡터가 같은 제품의 서로 다른 이미지를 나타낸다고 가정합니다. 이 벡터를 인덱싱하려면 인덱스를 만들 때 스키마 정의에 JSONPath `$.embeddings[*]`를 지정하세요.

```sql
127.0.0.1:6379> FT.CREATE itemIdx5 ON JSON PREFIX 1 item: SCHEMA $.embeddings[*] AS embeddings VECTOR FLAT 6 DIM 4 DISTANCE_METRIC L2 TYPE FLOAT32
OK
127.0.0.1:6379> JSON.SET item:1 $ '{"name":"Noise-cancelling Bluetooth headphones","description":"Wireless Bluetooth headphones with noise-cancelling technology","price":99.98,"stock":25,"colors":["black","silver"],"embeddings":[[0.87,-0.15,0.55,0.03]]}'
OK
127.0.0.1:6379> JSON.SET item:2 $ '{"name":"Wireless earbuds","description":"Wireless Bluetooth in-ear headphones","price":64.99,"stock":17,"colors":["black","white"],"embeddings":[[-0.7,-0.51,0.88,0.14],[-0.8,-0.15,0.33,-0.01]]}'
OK
```

!!! note "중요한 참고 사항"

    NUMERIC 타입과 달리 VECTOR 타입의 스키마에 `$.embedding` 같은 정적 경로를 설정하면 해당 필드에 저장된 여러 벡터를 인덱싱할 수 없습니다. 따라서 인덱스 스키마의 경로로 `$.embedding`을 설정한 상태에서 JSON의 `embedding` 필드에 벡터 배열을 지정하면 인덱싱이 실패합니다.

이제 벡터 검색 KNN 쿼리를 사용하여 이미지 임베딩과 가장 비슷한 헤드폰 두 개를 검색할 수 있습니다. (벡터 쿼리는 방언 2부터 지원됩니다.) 문서와 쿼리 벡터 사이의 거리는 쿼리 벡터와 스키마에 지정된 JSONPath에 일치하는 벡터 사이의 최소 거리로 정의됩니다. 예를 들면 다음과 같습니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx5 '*=>[KNN 2 @embeddings $blob AS dist]' SORTBY dist PARAMS 2 blob \x01\x01\x01\x01 DIALECT 2
1) (integer) 2
2) "item:2"
3) 1) "dist"
   2) "0.771500051022"
   3) "$"
   4) "{\"name\":\"Wireless earbuds\",\"description\":\"Wireless Bluetooth in-ear headphones\",\"price\":64.99,\"stock\":17,\"colors\":[\"black\",\"white\"],\"embeddings\":[[-0.7,-0.51,0.88,0.14],[-0.8,-0.15,0.33,-0.01]]}"
4) "item:1"
5) 1) "dist"
   2) "1.08280003071"
   3) "$"
   4) "{\"name\":\"Noise-cancelling Bluetooth headphones\",\"description\":\"Wireless Bluetooth headphones with noise-cancelling technology\",\"price\":99.98,\"stock\":25,\"colors\":[\"black\",\"silver\"],\"embeddings\":[[0.87,-0.15,0.55,0.03]]}"
```

`0.771500051022`는 쿼리 벡터와 임베딩 배열의 두 번째 요소인 `[-0.8,-0.15,0.33,-0.01]` 사이의 L2 거리이며, 쿼리 벡터와 임베딩 배열의 첫 번째 요소인 `[-0.7,-0.51,0.88,0.14]` 사이의 L2 거리보다 작습니다.

벡터 유사도 구문에 대한 자세한 내용은 [벡터 필드](../vectors/index.md)를 참고하세요.

## JSON 객체 인덱싱하기

JSON 객체는 인덱싱할 수 없습니다. JSONPath 표현식이 객체를 반환하면 FT.CREATE는 오류를 반환합니다.

JSON 객체의 내용을 인덱싱하려면 객체 안의 개별 요소를 별도의 속성으로 인덱싱해야 합니다.

예를 들어 `connection` JSON 객체를 인덱싱하려면 인덱스를 만들 때 `$.connection.wireless`와 `$.connection.type` 필드를 별도의 속성으로 정의하세요.

```sql
127.0.0.1:6379> FT.CREATE itemIdx3 ON JSON SCHEMA $.connection.wireless AS wireless TAG $.connection.type AS connectionType TEXT
"OK"
```

새 인덱스를 만든 후에는 wireless TAG가 `true`로 설정된 품목을 검색할 수 있습니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx3 '@wireless:{true}'
1) "2"
2) "item:2"
3) 1) "$"
   2) "{\"name\":\"Wireless earbuds\",\"description\":\"Wireless Bluetooth in-ear headphones\",\"connection\":{\"wireless\":true,\"connection\":\"Bluetooth\"},\"price\":64.99,\"stock\":17,\"colors\":[\"black\",\"white\"]}"
4) "item:1"
5) 1) "$"
   2) "{\"name\":\"Noise-cancelling Bluetooth headphones\",\"description\":\"Wireless Bluetooth headphones with noise-cancelling technology\",\"connection\":{\"wireless\":true,\"type\":\"Bluetooth\"},\"price\":99.98,\"stock\":25,\"colors\":[\"black\",\"silver\"]}"
```

연결 타입이 블루투스인 품목도 검색할 수 있습니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx3 '@connectionType:(bluetooth)'
1) "2"
2) "item:1"
3) 1) "$"
   2) "{\"name\":\"Noise-cancelling Bluetooth headphones\",\"description\":\"Wireless Bluetooth headphones with noise-cancelling technology\",\"connection\":{\"wireless\":true,\"type\":\"Bluetooth\"},\"price\":99.98,\"stock\":25,\"colors\":[\"black\",\"silver\"]}"
4) "item:2"
5) 1) "$"
   2) "{\"name\":\"Wireless earbuds\",\"description\":\"Wireless Bluetooth in-ear headphones\",\"connection\":{\"wireless\":true,\"type\":\"Bluetooth\"},\"price\":64.99,\"stock\":17,\"colors\":[\"black\",\"white\"]}"
```

## 필드 프로젝션

[`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)는 기본적으로 전체 JSON 문서를 반환합니다. 반환되는 검색 결과를 특정 속성으로 제한하려면 필드 프로젝션을 사용할 수 있습니다.

### 특정 속성 반환하기

검색 쿼리를 실행할 때 `RETURN` 키워드를 사용하여 검색 결과에 포함할 속성을 지정할 수 있습니다. 반환할 필드의 개수도 지정해야 합니다.

예를 들어 다음 쿼리는 각 헤드폰의 `name`과 `price`만 반환합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx '@description:(headphones)' RETURN 2 name price
1) "2"
2) "item:1"
3) 1) "name"
   2) "Noise-cancelling Bluetooth headphones"
   3) "price"
   4) "99.98"
4) "item:2"
5) 1) "name"
   2) "Wireless earbuds"
   3) "price"
   4) "64.99"
```

### JSONPath로 프로젝션하기

`RETURN` 문에 [JSONPath](../../../data-types/json/path.md) 표현식을 사용하면 인덱스 `SCHEMA`에 정의되지 않은 필드까지 포함하여 JSON 문서의 어떤 부분이든 추출할 수 있습니다.

예를 들어 다음 쿼리는 JSONPath 표현식 `$.stock`을 사용하여 이름과 가격 속성에 더해 각 품목의 재고를 반환합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx '@description:(headphones)' RETURN 3 name price $.stock
1) "2"
2) "item:1"
3) 1) "name"
   2) "Noise-cancelling Bluetooth headphones"
   3) "price"
   4) "99.98"
   5) "$.stock"
   6) "25"
4) "item:2"
5) 1) "name"
   2) "Wireless earbuds"
   3) "price"
   4) "64.99"
   5) "$.stock"
   6) "17"
```

반환된 프로퍼티 이름은 JSONPath 표현식 자체인 `"$.stock"`입니다.

`AS` 옵션을 사용하여 반환되는 프로퍼티의 별칭을 지정할 수 있습니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx '@description:(headphones)' RETURN 5 name price $.stock AS stock
1) "2"
2) "item:1"
3) 1) "name"
   2) "Noise-cancelling Bluetooth headphones"
   3) "price"
   4) "99.98"
   5) "stock"
   6) "25"
4) "item:2"
5) 1) "name"
   2) "Wireless earbuds"
   3) "price"
   4) "64.99"
   5) "stock"
   6) "17"
```

이 쿼리는 필드를 JSONPath 표현식 `"$.stock"` 대신 별칭 `"stock"`으로 반환합니다.

### 검색어 강조 표시하기

인덱싱된 모든 `TEXT` 속성에서 관련 검색어를 [강조 표시](../advanced-concepts/highlight.md)할 수 있습니다.

JSON 문서에서는 `RETURN` 매개변수로 속성을 지정하고, 그 뒤에 `HIGHLIGHT`로 그중 강조 표시할 속성을 나타내야 합니다. `RETURN`이 없거나 `RETURN 0`인 쿼리는 거부됩니다.

선택적인 `TAGS` 키워드를 사용하여 일치하는 검색어를 둘러쌀(강조 표시할) 문자열을 지정하세요.

`HIGHLIGHT`와 `SUMMARIZE`의 JSON 지원에는 Redis Open Source 8.10.2 이상이 필요합니다. 이전 릴리스는 모든 JSON 인덱스에서 두 옵션을 거부합니다.

!!! note "참고"

    JSONPath가 여러 값(예: `TEXT`로 인덱싱된 배열)을 가리키는 경우 `HIGHLIGHT`와 `SUMMARIZE`는 지원되지 않습니다. 배열이나 객체로 해석되는 단일 값 JSONPath는 허용되지만, 값이 강조 표시 없이 반환됩니다. 전체 규칙과 오류 메시지는 [강조 표시](../advanced-concepts/highlight.md#json-indexes)를, 그 밖의 다중 값 동작은 [인덱스 제한 사항](#index-limitations)을 참고하세요.

예를 들어 품목 이름과 설명에서 "bluetooth"라는 단어를 굵은 글씨 HTML 태그로 강조 표시합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx '(@name:(bluetooth))|(@description:(bluetooth))' RETURN 3 name description price HIGHLIGHT FIELDS 2 name description TAGS '<b>' '</b>'
1) "2"
2) "item:1"
3) 1) "name"
   2) "Noise-cancelling <b>Bluetooth</b> headphones"
   3) "description"
   4) "Wireless <b>Bluetooth</b> headphones with noise-cancelling technology"
   5) "price"
   6) "99.98"
4) "item:2"
5) 1) "name"
   2) "Wireless earbuds"
   3) "description"
   4) "Wireless <b>Bluetooth</b> in-ear headphones"
   5) "price"
   6) "64.99"
```

## JSONPath로 집계하기

[집계](../advanced-concepts/aggregations.md)를 사용하여 통계를 생성하거나 패싯 쿼리를 만들 수 있습니다.

`LOAD` 옵션은 [JSONPath](../../../data-types/json/path.md) 표현식을 받습니다. 인덱싱되지 않은 값이라도 파이프라인에서 사용할 수 있습니다.

이 예제는 집계를 사용하여 각 품목의 10% 할인 가격을 계산하고 가장 싼 품목부터 가장 비싼 품목 순으로 정렬합니다.

```sql
127.0.0.1:6379> FT.AGGREGATE itemIdx '*' LOAD 4 name $.price AS originalPrice APPLY '@originalPrice - (@originalPrice * 0.10)' AS salePrice SORTBY 2 @salePrice ASC
1) "2"
2) 1) "name"
   2) "Wireless earbuds"
   3) "originalPrice"
   4) "64.99"
   5) "salePrice"
   6) "58.491"
3) 1) "name"
   2) "Noise-cancelling Bluetooth headphones"
   3) "originalPrice"
   4) "99.98"
   5) "salePrice"
   6) "89.982"
```

!!! note "참고"

    [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/) 쿼리에는 `attribute` 수정자가 필요합니다. 쿼리 파서가 JSONPath 표현식을 완전히 지원하지 않으므로 `LOAD` 옵션을 제외하고는 쿼리에 JSONPath 표현식을 사용하지 마세요.

## 누락된 값이나 빈 값 인덱싱하기

v2.10부터 `FT.CREATE`의 `INDEXMISSING` 옵션과 `FT.SEARCH`의 `ismissing` 쿼리 함수를 함께 사용하여 누락된 프로퍼티, 즉 주어진 문서에 존재하지 않는 프로퍼티를 검색할 수 있습니다. `FT.CREATE`의 `INDEXEMPTY` 옵션을 사용하면 존재하지만 값이 없는(즉 빈) 프로퍼티도 검색할 수 있습니다. 두 쿼리 타입 모두 DIALECT 2가 필요합니다. 예제는 다음과 같습니다.

```
JSON.SET key:1 $ '{"propA": "foo"}'
JSON.SET key:2 $ '{"propA": "bar", "propB":"abc"}'
FT.CREATE idx ON JSON PREFIX 1 key: SCHEMA $.propA AS propA TAG $.propB AS propB TAG INDEXMISSING

> FT.SEARCH idx 'ismissing(@propB)' DIALECT 2
1) "1"
2) "key:1"
3) 1) "$"
   2) "{\"propA\":\"foo\"}"
```

```
JSON.SET key:1 $ '{"propA": "foo", "propB":""}'
JSON.SET key:2 $ '{"propA": "bar", "propB":"abc"}'
FT.CREATE idx ON JSON PREFIX 1 key: SCHEMA $.propA AS propA TAG $.propB AS propB TAG INDEXEMPTY

> FT.SEARCH idx '@propB:{""}' DIALECT 2
1) "1"
2) "key:1"
3) 1) "$"
   2) "{\"propA\":\"foo\",\"propB\":\"\"}"
```

## 인덱스 제한 사항

### 스키마 매핑

인덱스를 만들 때 JSON 요소를 `SCHEMA` 필드에 다음과 같이 매핑해야 합니다.

- 문자열은 `TEXT`, `TAG` 또는 `GEO`로 매핑합니다.
- 숫자는 `NUMERIC`으로 매핑합니다.
- 불리언은 `TAG`로 매핑합니다.
- JSON 배열

    - 문자열 배열은 `TAG` 또는 `TEXT`로 매핑합니다.
    - 숫자 배열은 `NUMERIC` 또는 `VECTOR`로 매핑합니다.
    - 지리 좌표 배열은 `GEO`로 매핑합니다.
    - 이러한 배열의 `null` 값은 무시됩니다.

- JSON 객체는 인덱싱할 수 없습니다. 대신 개별 요소를 별도의 속성으로 인덱싱하세요.
- `null` 값은 무시됩니다.

### 여러 값을 가리키는 JSONPath

JSONPath가 배열이나 여러 값을 가리키는 경우는 다음과 같습니다.

- `HIGHLIGHT`와 `SUMMARIZE`를 지원하지 않습니다. 이러한 쿼리는 `HIGHLIGHT/SUMMARIZE is not supported for JSON fields with multi-value JSONPath` 오류로 실패합니다. [강조 표시](../advanced-concepts/highlight.md#json-indexes)를 참고하세요.
- `SORTBY`는 첫 번째 값으로만 정렬합니다.
- 스키마 속성을 `RETURN`하면 값이 JSON 문자열로 반환됩니다.
- `RETURN`에 스키마 속성 대신 JSONPath를 지정하면 모든 값이 (JSON 문자열로) 반환됩니다.
