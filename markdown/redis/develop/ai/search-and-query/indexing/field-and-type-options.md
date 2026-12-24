<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/indexing/field-and-type-options/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 필드와 타입 옵션

사용할 수 있는 필드 타입과 옵션입니다.

Redis Open Source는 인덱스에 다양한 종류의 데이터를 저장하고 검색할 수 있는 여러 필드 타입을 제공합니다. 이 페이지에서는 사용할 수 있는 필드 타입과 그 특성, 효과적인 사용 방법을 설명합니다.

## 숫자 필드

숫자 필드는 텍스트가 아닌 셀 수 있는 값을 저장하는 데 사용합니다. 정수 값이나 부동 소수점 값을 담을 수 있습니다. 숫자 필드는 정렬할 수 있으므로 범위 기반 쿼리를 수행하고 특정 숫자 조건에 따라 문서를 가져올 수 있습니다. 예를 들어 가격이 특정 범위에 있는 문서를 검색하거나 특정 평점 값을 가진 문서를 가져올 수 있습니다.

다음 구문을 사용하여 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)에서 스키마에 숫자 필드를 추가할 수 있습니다.

```
FT.CREATE ... SCHEMA ... {field_name} NUMERIC [SORTABLE] [NOINDEX]
```

각 항목의 의미는 다음과 같습니다.

- `SORTABLE`은 필드를 정렬할 수 있음을 나타냅니다. 범위 쿼리를 수행하고 숫자 값을 기준으로 검색 결과를 정렬할 때 유용합니다.
- `NOINDEX`는 필드를 인덱싱하지 않음을 나타냅니다. 검색하고 싶지는 않지만 검색 결과에서 가져오고 싶은 숫자 값을 저장할 때 유용합니다.

`@<field_name>:[<min> <max>]` 쿼리 구문을 사용하여 특정 숫자 값을 가진 문서를 검색할 수 있습니다. 예를 들어 다음 쿼리는 가격이 200에서 300 사이인 문서를 찾습니다.

```
FT.SEARCH products "@price:[200 300]"
```

다음 쿼리 구문을 사용하여 더 복잡한 숫자 쿼리를 수행할 수도 있습니다.

| **비교 연산자** | **쿼리 문자열**              | **설명**              |
|-------------------------|-------------------------------|--------------------------|
| min &lt;= x &lt;= max   | @field:[min max]              | 양 끝을 포함하는 범위    |
|                         | "@field>=min @field<=max"     | 양 끝을 포함하는 범위 \* |
| min &lt; x &lt; max     | @field:[(min (max]            | 양 끝을 제외하는 범위    |
|                         | "@field>min @field<max"       | 양 끝을 제외하는 범위 \* |
|                         |                               |   공백으로 묶으면 AND 관계를 나타냄 |
| x >= min                | @field:[min +inf]             | 위쪽이 열린 범위         |
|                         | @field>=min                   | 위쪽이 열린 범위 \*      |
| x &lt;= max             | @field:[-inf max]             | 아래쪽이 열린 범위         |
|                         | @field<=max                   | 아래쪽이 열린 범위 \*      |
| x == val                | @field:[val val]              | 같음                    |
|                         | @field:[val]                  | 같음 \*                 |
|                         | @field==val                   | 같음 \*                 |
| x != val                | -@field:[val val]             | 같지 않음                |
|                         | @field!=val                   | 같지 않음 \*             |
| x == val1 or x == val2  | "@field==val1 \| @field==val2" | 막대로 묶으면 OR 관계를 나타냄 \* |

\* RediSearch v2.10에서 추가된 새 구문입니다. [`DIALECT 2`](../advanced-concepts/dialects.md#dialect-2)가 필요합니다.

## 지리 필드

지리 필드는 경도와 위도 같은 지리 좌표를 저장하는 데 사용합니다. 지리 공간 반경 쿼리를 사용할 수 있게 하므로 근처의 식당, 매장 또는 그 밖의 관심 지점을 찾는 것과 같은 위치 기반 검색 기능을 애플리케이션에 구현할 수 있습니다.

Redis Search는 더 고급 지리 공간 쿼리를 위해 [지리 도형 필드](#geoshape-fields)도 지원합니다. 두 스키마 타입의 형식과 사용법에 대한 소개는 [지리 공간](../advanced-concepts/geo.md) 레퍼런스 페이지를 참고하세요.

다음 구문을 사용하여 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)에서 스키마에 지리 필드를 추가할 수 있습니다.

```
FT.CREATE ... SCHEMA ... {field_name} GEO [SORTABLE] [NOINDEX]
```

각 항목의 의미는 다음과 같습니다.

- `SORTABLE`은 필드를 정렬할 수 있음을 나타냅니다. 범위 쿼리를 수행하고 좌표를 기준으로 검색 결과를 정렬할 때 유용합니다.
- `NOINDEX`는 필드를 인덱싱하지 않음을 나타냅니다. 검색하고 싶지는 않지만 검색 결과에서 가져오고 싶은 좌표를 저장할 때 유용합니다.

`@<field_name>:[<lon> <lat> <radius> <unit>]` 쿼리 구문을 사용하여 지리 필드를 쿼리할 수 있습니다. 예를 들어 다음 쿼리는 `2.34, 48.86` 지점에서 1000킬로미터 이내에 있는 문서를 찾습니다.

```
FT.SEARCH cities "@coords:[2.34 48.86 1000 km]"
```

자세한 내용과 코드 예제는 [지리 공간 쿼리](../query/geo-spatial.md)를 참고하세요.

## 지리 도형 필드

지리 도형(geoshape) 필드는 [지리](#geo-fields) 필드보다 더 고급 기능을 제공합니다.
위치를 점으로 나타낼 뿐 아니라 도형을 정의하고 점과 도형 사이의 상호 작용을 쿼리할 수도 있습니다(예: 둘러싸는 도형 안에 포함된 모든 점 찾기). 또한 (구면 위의) 지리 좌표와 표준 데카르트 좌표 중에서 선택할 수 있습니다. 지정한 지역의 모든 사무실 위치를 찾거나 와이파이 공유기 범위 안에 있는 건물의 모든 방을 찾는 것과 같은 공간 쿼리에 지리 도형 필드를 사용하세요.

지리 도형 스키마 타입과 지리 스키마 타입의 형식과 사용법에 대한 소개는 [지리 공간](../advanced-concepts/geo.md) 레퍼런스 페이지를 참고하세요.

다음 구문을 사용하여 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)에서 스키마에 지리 도형 필드를 추가합니다.

```
FT.CREATE ... SCHEMA ... {field_name} GEOSHAPE [FLAT|SPHERICAL] [NOINDEX]
```

각 항목의 의미는 다음과 같습니다.

- `FLAT`은 데카르트(평면) 좌표를 나타냅니다.
- `SPHERICAL`은 구면(지리) 좌표를 나타냅니다. 명시적으로 지정하지 않으면 이 옵션이 기본값입니다.
- `NOINDEX`는 필드를 인덱싱하지 않음을 나타냅니다. 검색하고 싶지는 않지만 검색 결과에서 가져오고 싶은 좌표를 저장할 때 유용합니다.

지리 필드와 달리 지리 도형 필드는 `SORTABLE` 옵션을 지원하지 않습니다.

지리 도형 필드는 `@<field_name>:[<OPERATION> <shape>]` 구문으로 쿼리합니다. 여기서 `<operation>`은 `WITHIN`, `CONTAINS`, `INTERSECTS`, `DISJOINT` 중 하나이고, `<shape>`는 [Well-known text](https://en.wikipedia.org/wiki/Well-known_text_representation_of_geometry) 형식으로 지정한 관심 도형입니다. 예를 들어 아래 쿼리는 점 (2, 2)를 포함하는 도형을 찾습니다.

```
FT.SEARCH idx "(@geom:[CONTAINS $qshape])" PARAMS 2 qshape "POINT (2 2)" RETURN 1 name DIALECT 2
```

자세한 내용과 코드 예제는 [지리 공간 쿼리](../query/geo-spatial.md)를 참고하세요.

## 벡터 필드

벡터 필드는 일반적으로 외부 머신 러닝 모델이 생성한 부동 소수점 벡터입니다. 이 벡터는 텍스트, 이미지 또는 그 밖의 복잡한 특징 같은 비정형 데이터를 나타냅니다. Redis에서는 코사인 유사도, 유클리드 거리, 내적 같은 벡터 검색 알고리즘을 사용하여 비슷한 벡터를 검색할 수 있습니다. 이를 통해 고급 검색 애플리케이션, 추천 시스템, 콘텐츠 유사도 분석을 구축할 수 있습니다.

다음 구문을 사용하여 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)에서 스키마에 벡터 필드를 추가할 수 있습니다.

```
FT.CREATE ... SCHEMA ... {field_name} VECTOR {algorithm} {count} [{attribute_name} {attribute_value} ...]
```

각 항목의 의미는 다음과 같습니다.

- `{algorithm}`은 반드시 지정해야 하며 지원되는 벡터 유사도 인덱스 알고리즘이어야 합니다. 지원되는 알고리즘은 다음과 같습니다.

    - `FLAT`: 무차별 대입(brute force) 알고리즘입니다.
    - `HNSW`: 계층적이고 탐색 가능한 작은 세상(hierarchical, navigable, small world) 알고리즘입니다.
    - `SVS-VAMANA`: 그래프 기반 최근접 이웃 검색 알고리즘으로, 압축 방법과 함께 사용하여 메모리 사용량을 줄이도록 최적화되어 있습니다.

    `{algorithm}` 속성은 인덱스에서 가장 비슷한 벡터 `k`개를 검색하거나 범위로 벡터를 필터링할 때 사용할 알고리즘을 지정합니다.

- `{count}`는 인덱스의 속성 개수를 지정하며 반드시 있어야 합니다.
    `{count}`는 명령에 전달한 속성 쌍의 총 개수를 나타낸다는 점에 유의하세요. 알고리즘 매개변수는 이름 있는 인수로 제출해야 합니다.

    예를 들면 다음과 같습니다.

    ```
    FT.CREATE my_idx SCHEMA vec_field VECTOR FLAT 6 TYPE FLOAT32 DIM 128 DISTANCE_METRIC L2
    ```

    여기서는 인덱스에 세 개의 매개변수([`TYPE`](https://redis.io/docs/latest/commands/type/), `DIM`, `DISTANCE_METRIC`)를 전달하며, `count`는 속성의 총 개수(6)입니다.

- `{attribute_name} {attribute_value}`는 벡터 인덱스를 만들기 위한 알고리즘 속성입니다. 알고리즘마다 고유한 필수 속성과 선택 속성이 있습니다.

벡터 필드에 대한 자세한 내용은 [벡터 필드](../vectors/index.md)를 참고하세요.

## 태그 필드

태그 필드는 데이터 태그나 레이블의 모음을 나타내는 텍스트 데이터를 저장하는 데 사용합니다. 태그 필드는 카디널리티가 낮은 것이 특징으로, 일반적으로 고유한 값의 수가 제한되어 있습니다. 텍스트 필드와 달리 태그 필드는 토큰화나 어간 추출 없이 있는 그대로 저장됩니다. 데이터를 정리하고 분류하는 데 유용하며, 특정 태그를 기준으로 문서를 필터링하고 가져오기 쉽게 해 줍니다.

다음 구문으로 스키마에 태그 필드를 추가할 수 있습니다.

```
FT.CREATE ... SCHEMA ... {field_name} TAG [SEPARATOR {sep}] [CASESENSITIVE]
```

각 항목의 의미는 다음과 같습니다.

- `SEPARATOR`의 기본값은 쉼표(`,`)이며, 출력 가능한 모든 ASCII 문자를 사용할 수 있습니다. 필드 값에서 태그를 구분하는 데 사용합니다. 예를 들어 필드 값이 `hello,world`이면 태그는 `hello`와 `world`입니다.

- `CASESENSITIVE`는 필드가 대소문자를 구분함을 나타냅니다. 기본적으로 태그 필드는 대소문자를 구분하지 않습니다.

`@<field_name>:{<tag>}` 쿼리 구문을 사용하여 특정 태그를 가진 문서를 검색할 수 있습니다. 예를 들어 다음 쿼리는 `blue` 태그를 가진 문서를 찾습니다.

```
FT.SEARCH idx "@tags:{blue}"
```

태그 필드에 대한 자세한 내용은 [태그 필드](../advanced-concepts/tags.md)를 참고하세요.

## 텍스트 필드

텍스트 필드는 사람의 언어로 된 텍스트를 저장하기 위해 특별히 설계되었습니다. 텍스트 필드를 인덱싱할 때 Redis는 검색 기능을 최적화하기 위해 여러 변환을 수행합니다. 텍스트를 소문자로 변환하여 대소문자를 구분하지 않는 검색을 할 수 있게 합니다. 데이터를 토큰화하여, 즉 개별 단어나 토큰으로 나누어 효율적인 전문 검색 기능을 가능하게 합니다. 텍스트 필드에 가중치를 주어 검색 작업에서 특정 필드에 서로 다른 중요도를 할당할 수 있습니다. 또한 텍스트 필드를 값에 따라 정렬할 수 있으므로 관련성이나 다른 기준으로 검색 결과를 정렬할 수 있습니다.

다음 구문으로 스키마에 텍스트 필드를 추가할 수 있습니다.

```
FT.CREATE ... SCHEMA ... {field_name} TEXT [WEIGHT] [NOSTEM] [PHONETIC {matcher}] [SORTABLE] [NOINDEX] [WITHSUFFIXTRIE]
```

각 항목의 의미는 다음과 같습니다.

- `WEIGHT`는 필드에 가중치가 있음을 나타냅니다. 검색 작업에서 특정 필드에 서로 다른 중요도를 할당할 때 유용합니다.
- `NOSTEM`은 필드의 어간을 추출하지 않음을 나타냅니다. URL이나 이메일 주소처럼 토큰화하고 싶지 않은 텍스트를 저장할 때 유용합니다.
- `PHONETIC {matcher}` 텍스트 속성을 `PHONETIC`으로 선언하면 검색할 때 기본적으로 해당 속성에 음성학적 일치를 수행합니다. 필수인 matcher 인수는 사용할 음성학 알고리즘과 언어를 지정합니다. 다음 매처를 지원합니다.

    - `dm:en` - 영어용 double metaphone
    - `dm:fr` - 프랑스어용 double metaphone
    - `dm:pt` - 포르투갈어용 double metaphone
    - `dm:es` - 스페인어용 double metaphone

        자세한 내용은 [음성학적 일치](../advanced-concepts/phonetic_matching.md)를 참고하세요.

- `SORTABLE`은 필드를 정렬할 수 있음을 나타냅니다. 범위 쿼리를 수행하고 텍스트 값을 기준으로 검색 결과를 정렬할 때 유용합니다.
- `NOINDEX`는 필드를 인덱싱하지 않음을 나타냅니다. 검색하고 싶지는 않지만 검색 결과에서 가져오고 싶은 텍스트를 저장할 때 유용합니다.
- `WITHSUFFIXTRIE`는 필드를 접미사 트라이로 인덱싱함을 나타냅니다. 인덱스는 접미사와 일치하는 모든 용어를 담은 접미사 트라이를 유지합니다. 이는 `contains (*foo*)`와 `suffix (*foo)` 쿼리를 최적화하는 데 사용됩니다. 그렇지 않으면 트라이에서 무차별 대입 검색을 수행합니다. 일부 필드에 접미사 트라이가 있으면 다른 필드에서는 이러한 쿼리가 비활성화됩니다.

`<term>` 또는 `@<field_name>:{<term>}` 쿼리 구문을 사용하여 특정 텍스트 값을 가진 문서를 검색할 수 있습니다. 몇 가지 예는 다음과 같습니다.

- 모든 텍스트 속성에서 용어를 검색합니다.

    ```
    FT.SEARCH books-idx "wizard"
    ```

- `title` 속성에서만 용어를 검색합니다.

    ```
    FT.SEARCH books-idx "@title:dogs"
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
