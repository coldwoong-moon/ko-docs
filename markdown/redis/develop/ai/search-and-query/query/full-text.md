<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/query/full-text/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 전문 검색

전문 검색 수행하기

전문 검색은 큰 텍스트 안에서 단어나 구문을 찾습니다. 특정 텍스트 필드 안에서 검색하거나 모든 텍스트 필드에 걸쳐 검색할 수 있습니다.

이 문서에서는 가장 관련성이 높은 전문 검색 기능을 개괄합니다. 모든 전문 검색 기능에 대한 자세한 내용은 [레퍼런스 문서](../advanced-concepts/index.md)를 참고하세요.

이 문서의 예제에서는 다음 필드가 있는 스키마를 사용합니다.

| 필드 이름 | 필드 타입 |
| ---------- | ---------- |
| `brand`      | `TEXT`       |
| `model`      | `TEXT`       |
| `description`| `TEXT`       |

## 단일 단어

모든 텍스트 필드에서 단어(또는 단어 어간)를 검색하려면 다음과 같은 간단한 쿼리를 구성할 수 있습니다.

```
FT.SEARCH index "word"
```

모든 텍스트 필드에서 검색하는 대신 특정 텍스트 필드로 검색을 제한할 수도 있습니다.

```
FT.SEARCH index "@field: word"
```

영어의 `the`나 `a`처럼 자연어에서 매우 자주 나타나는 단어는 인덱싱되지 않으며 검색 결과를 반환하지 않습니다. 자세한 내용은 [불용어 문서](../advanced-concepts/stopwords.md)에서 볼 수 있습니다.

다음 예제는 설명에 'kids'라는 단어가 있는 모든 자전거를 검색합니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "@description: kids"
    ```

=== "Python"

    ```python
    res = index.search(Query("@description: kids"))
    print(res.total)
    # >>> 2
    ```

기초: 특정 용어가 포함된 문서를 찾아야 할 때 간단한 단어 쿼리로 텍스트 필드에서 단일 단어 검색하기

## 구문

구문(phrase)은 문장, 문장의 일부 또는 작은 단어 묶음입니다. 정확한 구문을 찾는 방법에 대한 자세한 내용은 [정확한 일치 문서](exact-match.md)에서 볼 수 있습니다.

## 단어 접두사

주어진 접두사와 일치하는 단어를 검색할 수도 있습니다.

```
FT.SEARCH index "prefix*"
```

```
FT.SEARCH index "@field: prefix*"
```

!!! note "중요"

    접두사는 두 글자 이상이어야 합니다.

다음은 브랜드가 'ka'로 시작하는 자전거를 검색하는 방법을 보여 주는 예제입니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "@model: ka*"
    ```

=== "Python"

    ```python
    res = index.search(Query("@model: ka*"))
    print(res.total)
    # >>> 1
    ```

접두사 일치: 특정 문자로 시작하는 단어가 있는 문서를 찾아야 할 때 와일드카드 구문으로 특정 접두사를 가진 단어 검색하기

## 단어 접미사

접두사와 마찬가지로 같은 접미사를 공유하는 단어를 검색할 수도 있습니다.

```
FT.SEARCH index "*suffix"
```

하나의 쿼리 표현식 안에서 접두사 기반 검색과 접미사 기반 검색을 결합할 수도 있습니다.

```
FT.SEARCH index "*infix*"
```

다음은 'bikes'로 끝나는 모든 브랜드를 찾는 예제입니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "@brand:*bikes"
    ```

=== "Python"

    ```python
    res = index.search(Query("@brand: *bikes"))
    print(res.total)
    # >>> 2
    ```

접미사/중위 일치: 특정 문자로 끝나거나 특정 문자를 포함하는 단어가 있는 문서를 찾아야 할 때 와일드카드 구문으로 특정 접미사나 중위 문자열을 가진 단어 검색하기

## 퍼지 검색

퍼지 검색을 사용하면 검색어와 대략 일치하는 단어가 있는 문서를 찾을 수 있습니다. 퍼지 검색을 수행하려면 검색어를 `%` 문자 쌍으로 감쌉니다. 한 쌍은 (레벤슈타인) 거리 1을, 두 쌍은 거리 2를, 최대 거리인 세 쌍은 거리 3을 나타냅니다.

다음은 모든 텍스트 필드에서 거리 1로 검색하는 명령입니다.

```
FT.SEARCH index "%word%"
```

다음 예제는 철자가 틀린 단어 'optamized'와의 거리가 1인 단어가 포함된 모든 문서를 찾습니다. 'optimized'라는 단어와 일치하는 것을 볼 수 있습니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "%optamized%"
    ```

=== "Python"

    ```python
    res = index.search(Query("%optamized%"))
    print(res)
    # >>> Result{1 total, docs: [Document {'id': 'bicycle:3', 'payload': None, 'json': '{"pickup_zone":"POLYGON((-80.2433 25.8067, -80.1333 25.8067, -80.1333 25.6967, -80.2433 25.6967, -80.2433 25.8067))","store_location":"-80.1918,25.7617","brand":"Eva","model":"Eva 291","price":3400,"description":"The sister company to Nord, Eva launched in 2005 as the first and only women-dedicated bicycle brand. Designed by women for women, allEva bikes are optimized for the feminine physique using analytics from a body metrics database. If you like 29ers, try the Eva 291. It’s a brand new bike for 2022.. This full-suspension, cross-country ride has been designed for velocity. The 291 has 100mm of front and rear travel, a superlight aluminum frame and fast-rolling 29-inch wheels. Yippee!","condition":"used"}'}]}
    ```

퍼지 검색: 철자 차이나 오타가 있더라도 문서를 찾아야 할 때 단일 % 구분자를 사용한 퍼지 검색으로 대략 일치하는 단어 검색하기

최대 단어 거리를 2로 늘리려면 다음 쿼리를 사용할 수 있습니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "%%optamised%%"
    ```

=== "Python"

    ```python
    res = index.search(Query("%%optamised%%"))
    print(res)
    # >>> Result{1 total, docs: [Document {'id': 'bicycle:3', 'payload': None, 'json': '{"pickup_zone":"POLYGON((-80.2433 25.8067, -80.1333 25.8067, -80.1333 25.6967, -80.2433 25.6967, -80.2433 25.8067))","store_location":"-80.1918,25.7617","brand":"Eva","model":"Eva 291","price":3400,"description":"The sister company to Nord, Eva launched in 2005 as the first and only women-dedicated bicycle brand. Designed by women for women, allEva bikes are optimized for the feminine physique using analytics from a body metrics database. If you like 29ers, try the Eva 291. It’s a brand new bike for 2022.. This full-suspension, cross-country ride has been designed for velocity. The 291 has 100mm of front and rear travel, a superlight aluminum frame and fast-rolling 29-inch wheels. Yippee!","condition":"used"}'}]}
    ```

퍼지 검색: 더 큰 철자 차이를 허용해야 할 때 이중 %% 구분자를 사용한 퍼지 검색으로 더 넓게 대략 일치하는 단어 검색하기

### 특정 속성에 대한 퍼지 검색

특정 텍스트 필드에 퍼지 검색을 수행하려면 괄호 안에 퍼지 용어를 넣은 `@field:(...)` 구문을 사용하세요.

```
FT.SEARCH index "@field:(%word%)"
```

!!! note "중요"

    특정 필드를 대상으로 할 때는 퍼지 용어를 따옴표로 묶지 마세요. 용어를 따옴표로 감싸면(예: `@field:("%word%")`) 쿼리가 정확한 일치 검색으로 바뀌고, `%` 문자는 퍼지 연산자가 아니라 리터럴 문자로 취급됩니다.

다음 예제는 `description` 필드에 거리 1의 퍼지 검색을 올바르게 수행하는 방법을 보여 줍니다.

```
FT.SEARCH idx:bicycle "@description:(%optamized%)"
```

특정 필드에 거리 2의 퍼지 검색을 하는 방법은 다음과 같습니다.

```
FT.SEARCH idx:bicycle "@description:(%%optamised%%)"
```

불리언 연산자를 사용하여 여러 필드에 대한 퍼지 검색을 결합할 수도 있습니다.

```
FT.SEARCH idx:bicycle "@description:(%optamized%) | @model:(%jigar%)"
```

## 유니코드 고려 사항

Redis Search는 [기본 다국어 평면](https://en.wikipedia.org/wiki/Plane_(Unicode)#Basic_Multilingual_Plane)(U+0000에서 U+FFFF)의 유니코드 문자만 지원합니다. 이모지처럼 U+FFFF를 넘는 유니코드 문자는 지원되지 않으며, 다음과 같은 사용 사례에서 이러한 문자를 포함하는 쿼리로는 조회되지 않습니다.

- 접두사/접미사/중위(Prefix/Suffix/Infix)를 사용한 TEXT 필드 쿼리
- 퍼지를 사용한 TEXT 필드 쿼리

예제는 다음과 같습니다.

```
redis> FT.CREATE idx SCHEMA tag TAG text TEXT
OK
redis> HSET doc:1 tag '😀😁🙂' text '😀😁🙂'
(integer) 2
redis> HSET doc:2 tag '😀😁🙂abc' text '😀😁🙂abc'
(integer) 2
redis> FT.SEARCH idx '@text:(*😀😁🙂)' NOCONTENT
1) (integer) 0
redis> FT.SEARCH idx '@text:(*😀😁🙂*)' NOCONTENT
1) (integer) 0
redis> FT.SEARCH idx '@text:(😀😁🙂*)' NOCONTENT
1) (integer) 0

redis> FT.SEARCH idx '@text:(%😀😁🙃%)' NOCONTENT
1) (integer) 0
```
