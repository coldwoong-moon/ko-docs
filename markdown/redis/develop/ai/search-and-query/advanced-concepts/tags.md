<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/tags/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 태그 필드

정확한 일치 검색과 고성능 필터링에 태그 필드를 사용하는 방법

태그 필드는 높은 성능과 메모리 효율로 정확한 일치 검색 기능을 제공합니다. 전문 검색 토큰화의 복잡함 없이 특정 값으로 문서를 필터링해야 할 때 태그 필드를 사용하세요.

태그 필드는 텍스트를 [구분자](#separator-options) 문자로 구분된 단순한 *태그* 목록으로 해석합니다. 이 방식은 더 단순한 [토큰화](escaping.md#tokenization-rules-for-tag-fields)와 인코딩을 가능하게 하여 태그 인덱스를 전문 인덱스보다 훨씬 효율적으로 만듭니다. 참고: 태그 필드와 텍스트 필드는 모두 텍스트를 사용하지만 서로 다른 필드 타입이므로 같은 방식으로 쿼리하지 않습니다.

!!! note "중요: HASH와 JSON의 기본값이 다름"

    - 해시 문서의 기본 구분자는 쉼표(`,`)입니다.
    - JSON 문서에는 기본 구분자가 없습니다. 필요하면 명시적으로 지정해야 합니다.

    텍스트 `"foo,bar"`에서 태그를 지정하면 다음과 같이 다르게 동작합니다.

    - 해시 문서에서는 두 개의 태그 `"foo"`와 `"bar"`가 만들어집니다.
    - JSON 문서에서는 하나의 태그 `"foo,bar"`가 만들어집니다(`SEPARATOR ","`를 추가하지 않는 한).

## 태그 필드와 텍스트 필드 비교

태그 필드는 전문 검색보다 정확한 일치가 필요한 시나리오에 뛰어납니다. 다음과 같은 범주형 데이터를 인덱싱해야 할 때 태그 필드를 선택하세요.

- **제품 카테고리**: Electronics, Clothing, Books
- **사용자 역할**: Admin, Editor, Viewer
- **상태 값**: Active, Pending, Completed
- **지리적 지역**: US, EU, APAC
- **콘텐츠 타입**: Video, Image, Document

### 주요 차이점

| 기능 | 태그 필드 | 텍스트 필드 |
|---------|------------|-------------|
| **검색 유형** | 정확한 일치 | 전문 검색 |
| **토큰화** | 단순한 구분자 분할 | 복잡한 단어 토큰화 |
| **어간 추출** | 없음 | 언어별 어간 추출 |
| **메모리 사용량** | 매우 낮음(항목당 1-2바이트) | 더 높음(빈도, 위치) |
| **성능** | 가장 빠름 | 정확한 일치에서는 더 느림 |
| **여러 값** | 쉼표로 구분한 목록 지원 | 단일 텍스트 내용 |
| **대소문자 제어** | 선택적으로 대소문자를 구분하는 일치 | 일반적으로 대소문자를 구분하지 않음 |
| **사용 사례** | 카테고리, 필터, ID | 콘텐츠 검색, 설명 |

## 기술 세부 정보

### 인덱스 구조

- **압축 저장**: 문서 ID만 델타로 인코딩합니다(항목당 1-2바이트)
- **빈도 없음**: TEXT 필드와 달리 태그 인덱스는 용어 빈도를 저장하지 않습니다
- **위치 없음**: 오프셋 벡터나 필드 플래그를 저장하지 않습니다
- **제한**: 인덱스당 최대 1024개의 태그 필드를 만들 수 있습니다

### 토큰화의 차이

- **단순 분할**: 텍스트는 구분자 문자에서만 나뉩니다
- **어간 추출 없음**: 단어는 쓰인 그대로 인덱싱됩니다
- **대소문자 처리**: 대소문자를 구분하거나 구분하지 않는 일치를 선택할 수 있습니다
- **불용어 없음**: 내용과 관계없이 모든 태그 값이 인덱싱됩니다

## 태그 필드 만들기

다음 구문을 사용하여 스키마에 태그 필드를 추가합니다.

```
FT.CREATE ... SCHEMA ... {field_name} TAG [SEPARATOR {sep}] [CASESENSITIVE]
```

### 구분자 옵션

구분자 동작은 해시 문서와 JSON 문서에서 크게 다릅니다.

**해시 문서**

- 기본 구분자는 쉼표(`,`)입니다.
- 문자열은 쉼표에서 자동으로 나뉩니다. 예를 들어 문자열 `"red,blue,green"`은 세 개의 태그 `"red"`, `"blue"`, `"green"`이 됩니다.
- 출력 가능한 모든 ASCII 문자를 사용자 정의 구분자로 사용할 수 있습니다.

**JSON 문서**

- 기본 구분자가 없으며, 사실상 `null`입니다.
- `SEPARATOR` 옵션으로 구분자를 지정하지 않으면 전체 문자열을 하나의 태그로 취급합니다. 예를 들어 문자열 `"red,blue,green"`은 하나의 태그 `"red,blue,green"`이 됩니다.
- 분할을 허용하려면 스키마에 `SEPARATOR ","`를 추가하세요.
- 쉼표로 구분한 문자열 대신 JSON 배열을 사용해야 합니다

**왜 다른가요?**

JSON은 배열을 기본으로 지원하므로 권장하는 방식은 다음과 같습니다.

```json
{"colors": ["red", "blue", "green"]}  // Use with $.colors[*] AS colors TAG
```

다음 방식은 권장하지 않습니다.

```json
{"colors": "red,blue,green"}  // Requires SEPARATOR ","
```

### 대소문자 구분

- **기본값**: 대소문자를 구분하지 않는 일치(`red`는 `Red`, `RED`와 일치)
- **CASESENSITIVE**: 정확한 일치를 위해 원래의 대소문자를 유지

### 예제

**해시 예제**

1. 기본 해시 태그 필드(쉼표에서 자동 분할):

    ```sql
    HSET product:1 categories "Electronics,Gaming,PC"
    FT.CREATE products ON HASH PREFIX 1 product: SCHEMA categories TAG

    > FT.SEARCH products '@categories:{Gaming}'
    1) "1"
    2) "product:1"
    ```

1. 사용자 정의 구분자가 있는 해시:

    ```sql
    HSET book:1 genres "Fiction;Mystery;Thriller"
    FT.CREATE books ON HASH PREFIX 1 book: SCHEMA genres TAG SEPARATOR ";"
    ```

1. 대소문자를 구분하는 해시 태그:

    ```sql
    HSET product:1 categories "Electronics,Gaming,PC"
    FT.CREATE products ON HASH PREFIX 1 product: SCHEMA categories TAG CASESENSITIVE

    > FT.SEARCH products '@categories:{PC}'  # Case matters
    1) "1"
    2) "product:1"
    ```

**JSON 예제**

1. 문자열과 명시적 구분자를 사용하는 JSON(권장하지 않음):

    ```sql
    JSON.SET key:1 $ '{"colors": "red, orange, yellow"}'
    FT.CREATE idx ON JSON PREFIX 1 key: SCHEMA $.colors AS colors TAG SEPARATOR ","

    > FT.SEARCH idx '@colors:{orange}'
    1) "1"
    2) "key:1"
    3) 1) "$"
       2) "{\"colors\":\"red, orange, yellow\"}"
    ```

1. 문자열 배열을 사용하는 JSON(권장 방식):

    ```sql
    JSON.SET key:1 $ '{"colors": ["red", "orange", "yellow"]}'
    FT.CREATE idx ON JSON PREFIX 1 key: SCHEMA $.colors[*] AS colors TAG

    > FT.SEARCH idx '@colors:{orange}'
    1) "1"
    2) "key:1"
    3) 1) "$"
       2) "{\"colors\":[\"red\",\"orange\",\"yellow\"]}"
    ```

1. 구분자가 없는 JSON(단일 태그):

    ```sql
    JSON.SET key:1 $ '{"category": "Electronics,Gaming"}'
    FT.CREATE idx ON JSON PREFIX 1 key: SCHEMA $.category AS category TAG
    # No SEPARATOR specified - entire string becomes one tag

    > FT.SEARCH idx '@category:{Electronics,Gaming}'  # Must match exactly
    1) "1"
    2) "key:1"
    ```

## 태그 필드 쿼리하기

**중요**: 태그 필드에는 특수 쿼리 구문이 필요합니다. 필드를 지정하지 않는 일반 검색으로는 태그 값을 찾을 수 없습니다.

### 기본 태그 쿼리 구문

중괄호를 사용하여 태그 값을 지정합니다(중괄호는 구문의 일부입니다).

```
@<field_name>:{ <tag> | <tag> | ...}
```

### 단일 태그 일치

특정 태그가 있는 문서를 찾습니다.

```sql
FT.SEARCH idx "@category:{Electronics}"
FT.SEARCH idx "@status:{Active}"
```

### 여러 태그 일치(OR)

지정한 태그 중 하나라도 있는 문서를 찾습니다.

```sql
FT.SEARCH idx "@tags:{ hello world | foo bar }"
FT.SEARCH idx "@category:{ Electronics | Gaming | Software }"
```

### 다른 쿼리와 결합하기

태그 쿼리는 다른 필드 타입과 매끄럽게 함께 동작합니다.

```sql
FT.CREATE idx ON HASH PREFIX 1 product: SCHEMA
    title TEXT
    price NUMERIC
    category TAG SEPARATOR ";"

# Combine text search, numeric range, and tag filter
FT.SEARCH idx "@title:laptop @price:[500 1500] @category:{ Electronics | Gaming }"
```

### 접두사 일치

접두사 일치에는 `*` 와일드카드를 사용합니다.

```sql
FT.SEARCH idx "@tags:{ tech* }"        # Matches: technology, technical, tech
FT.SEARCH idx "@tags:{ hello\\ w* }"   # Matches: "hello world", "hello web"
```

### 부정 일치

특정 태그가 있는 문서를 제외합니다.

```sql
FT.SEARCH idx "-@category:{Discontinued}"
FT.SEARCH idx "@title:phone -@category:{Refurbished}"
```

## 고급 태그 쿼리

### OR 논리와 AND 논리 비교

**단일 절(OR 논리)**: 지정한 태그 중 하나라도(ANY) 있는 문서 찾기

```sql
@cities:{ New York | Los Angeles | Barcelona }
# Returns: Documents with New York OR Los Angeles OR Barcelona
```

**여러 절(AND 논리)**: 지정한 태그가 모두(ALL) 있는 문서 찾기

```sql
@cities:{ New York } @cities:{ Los Angeles } @cities:{ Barcelona }
# Returns: Documents with New York AND Los Angeles AND Barcelona
```

### 실용적인 예제

여행 데이터베이스를 생각해 보세요.

```sql
FT.CREATE travelers ON HASH PREFIX 1 traveler: SCHEMA
    name TEXT
    cities TAG

HSET traveler:1 name "John Doe" cities "New York, Barcelona, San Francisco"
HSET traveler:2 name "Jane Smith" cities "New York, Los Angeles, Tokyo"
```

**다음 도시 중 한 곳이라도 방문한 여행자 찾기:**

```sql
FT.SEARCH travelers "@cities:{ New York | Los Angeles | Barcelona }"
# Returns: Both John and Jane
```

**다음 도시를 모두 방문한 여행자 찾기:**

```sql
FT.SEARCH travelers "@cities:{ New York } @cities:{ Barcelona }"
# Returns: Only John (has both New York and Barcelona)
```

## 특수 문자 처리하기

태그 필드에는 필드 구분자를 제외한 모든 구두점을 넣을 수 있지만, 쿼리에서는 특정 문자를 이스케이프해야 합니다.

### 특수 문자가 있는 태그 정의하기

구두점이 있는 태그를 이스케이프하지 않고 저장할 수 있습니다.

```sql
FT.CREATE products ON HASH PREFIX 1 test: SCHEMA tags TAG

HSET test:1 tags "Andrew's Top 5,Justin's Top 5,5-Star Rating"
HSET test:2 tags "Best Buy,Top-Rated,Editor's Choice"
```

### 특수 문자가 있는 태그 쿼리하기

백슬래시(`\`)를 사용하여 **쿼리의 구두점을 이스케이프**하세요.

```sql
# Query for "Andrew's Top 5"
FT.SEARCH products "@tags:{ Andrew\\'s Top 5 }"

# Query for "5-Star Rating"
FT.SEARCH products "@tags:{ 5\\-Star Rating }"

# Query for "Editor's Choice"
FT.SEARCH products "@tags:{ Editor\\'s Choice }"
```

### 이스케이프해야 하는 문자

태그 쿼리에서는 다음 문자를 이스케이프하세요.

- 작은따옴표: `'` → `\\'`
- 하이픈: `-` → `\\-`
- 괄호: `()` → `\\(\\)`
- 대괄호와 중괄호: `[]{}` → `\\[\\]\\{\\}`
- 파이프: `|` → `\\|`

### 태그의 공백

**최신 Redis**(v2.4 이상): 태그 쿼리에서 공백을 이스케이프할 필요가 없습니다

```sql
FT.SEARCH products "@tags:{ Top Rated Product }"
```

**이전 버전** 또는 **방언 1**: 공백을 이스케이프합니다

```sql
FT.SEARCH products "@tags:{ Top\\ Rated\\ Product }"
```

### 모범 사례

- **단순한 구분자 사용**: 쉼표(`,`)나 세미콜론(`;`)을 사용하세요
- **복잡한 구두점 피하기**: 가능하면 태그 값을 단순하게 유지하세요
- **쿼리 테스트하기**: 사용하는 특정 문자에서 이스케이프가 동작하는지 확인하세요
- **일관된 대소문자 사용**: 설계 초기에 대소문자 구분 여부를 결정하세요

전체 이스케이프 규칙은 [쿼리 구문](query_syntax.md#tag-filters)을 참고하세요.

## 성능과 아키텍처 고려 사항

### 여러 TAG 필드와 단일 TAG 필드 비교

데이터를 두 가지 방식으로 구성할 수 있습니다.

1. 단일 값을 가진 여러 TAG 필드

    ```sql
    FT.CREATE products ON JSON PREFIX 1 product: SCHEMA
        $.color AS color TAG
        $.brand AS brand TAG
        $.type AS type TAG

    JSON.SET product:1 $ '{"color": "blue", "brand": "ASUS", "type": "laptop"}'

    # Query specific fields
    FT.SEARCH products '@color:{blue} @brand:{ASUS}'
    ```

1. 여러 값을 가진 단일 TAG 필드

    ```sql
    FT.CREATE products ON JSON PREFIX 1 product: SCHEMA
        $.tags[*] AS tags TAG

    JSON.SET product:1 $ '{"tags": ["color:blue", "brand:ASUS", "type:laptop"]}'

    # Query with prefixed values
    FT.SEARCH products '@tags:{color:blue} @tags:{brand:ASUS}'
    ```

### 성능 비교

두 방식의 성능 특성은 비슷합니다.

- 메모리 사용량은 비슷합니다. TAG 인덱스는 구조와 관계없이 고도로 압축됩니다.
- 쿼리 속도도 비슷하지만 단일 값 태그가 약간 유리할 수 있습니다. 둘 다 같은 기반 역색인 구조를 사용합니다.
- 인덱스 효율성: TAG 필드는 문서 ID만 저장합니다(항목당 1-2바이트).

### 사용 사례에 따라 TAG 필드 선택하기

다음과 같은 경우 여러 TAG 필드를 사용하세요.

- 필드별 쿼리가 필요한 경우(`@color:{blue}`와 `@brand:{ASUS}`).
- 스키마가 안정적이고 잘 정의된 경우.
- 더 깔끔하고 읽기 쉬운 쿼리를 원하는 경우.
- 필드마다 다른 설정이 필요한 경우(예: 대소문자 구분 여부).

다음과 같은 경우 단일 TAG 필드를 사용하세요.

- 태그 카테고리가 동적이거나 알 수 없는 경우.
- 새 태그 타입을 추가할 때 최대한의 유연성을 원하는 경우.
- 애플리케이션이 태그 접두사/네임스페이스를 관리하는 경우.
- 희소한 범주형 필드가 많은 경우.

## 전자 상거래 사용 사례

```sql
# Product categories and attributes
FT.CREATE products ON HASH PREFIX 1 product: SCHEMA
    name TEXT
    category TAG
    brand TAG
    features TAG SEPARATOR ";"

HSET product:1 name "Gaming Laptop" category "Electronics" brand "ASUS" features "RGB;16GB RAM;SSD"

# Find gaming products with specific features
FT.SEARCH products "@category:{Electronics} @features:{RGB} @features:{SSD}"
```

## 다음 단계

- 태그 필드의 [토큰화 규칙](escaping.md#tokenization-rules-for-tag-fields) 알아보기
- 다른 필드 타입의 [필드와 타입 옵션](../indexing/field-and-type-options.md) 살펴보기
- 고급 쿼리 패턴은 [쿼리 구문](query_syntax.md) 참고하기
