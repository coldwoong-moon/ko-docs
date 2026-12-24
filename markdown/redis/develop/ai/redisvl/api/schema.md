<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/schema/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 스키마

RedisVL의 스키마는 다음 세 가지 구성 요소를 사용하여 인덱스 설정과 필드 구성을 정의하는 구조화된 형식을 제공합니다.

| 구성 요소 | 설명 |
|---|---|
| version | 스키마 사양의 버전입니다. 현재 지원되는 버전은 0.1.0입니다. |
| index | 이름, 키 접두사, 키 구분자, 저장소 타입과 같은 인덱스별 설정입니다. |
| fields | 데이터에서 인덱스에 포함할 필드의 부분 집합과 사용자 정의 설정입니다. |

## IndexSchema

<a id="indexschema-api"></a>

### `class IndexSchema(*, index, fields=<factory>, version='0.1.0')`

Redis 검색 인덱스의 스키마 정의로, RedisVL에서 인덱스 설정을 구성하고 벡터 필드와 메타데이터 필드를 정리하는 데 사용됩니다.

이 클래스는 YAML 파일이나 Python 딕셔너리로 인덱스 스키마를 만드는 메서드를 제공하여, 유연한 스키마 정의와 다양한 워크플로로의 손쉬운 통합을 지원합니다.

schema.yaml 파일의 예는 다음과 같습니다.

```yaml
version: '0.1.0'

index:
    name: user-index
    prefix: user
    key_separator: ":"
    storage_type: json

fields:
    - name: user
      type: tag
    - name: credit_score
      type: tag
    - name: embedding
      type: vector
      attrs:
        algorithm: flat
        dims: 3
        distance_metric: cosine
        datatype: float32
```

yaml에서 RedisVL의 스키마를 로드하는 방법은 다음과 같이 간단합니다.

```python
from redisvl.schema import IndexSchema

schema = IndexSchema.from_yaml("schema.yaml")
```

dict에서 RedisVL의 스키마를 로드하는 방법은 다음과 같이 간단합니다.

```python
from redisvl.schema import IndexSchema

schema = IndexSchema.from_dict({
    "index": {
        "name": "user-index",
        "prefix": "user",
        "key_separator": ":",
        "storage_type": "json",
    },
    "fields": [
        {"name": "user", "type": "tag"},
        {"name": "credit_score", "type": "tag"},
        {
            "name": "embedding",
            "type": "vector",
            "attrs": {
                "algorithm": "flat",
                "dims": 3,
                "distance_metric": "cosine",
                "datatype": "float32"
            }
        }
    ]
})
```

!!! note "참고"

    올바르고 모호하지 않은 필드 참조를 보장하려면 스키마의 fields 어트리뷰트에 고유한 필드 이름이 들어 있어야 합니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **index** (*IndexInfo*)
    - **fields** (*dict* *[* *str* *,* *BaseField* *]*)
    - **version** (*Literal* *[* *'0.1.0'* *]*)

#### `add_field(field_inputs)`

지정된 필드 타입과 어트리뷰트에 따라 인덱스 스키마에 단일 필드를 추가합니다.

이 메서드를 사용하면 스키마에 개별 필드를 추가할 수 있어 인덱스 구조를 유연하게 정의할 수 있습니다.

- **매개변수:**
    **field_inputs** (*Dict* *[* *str* *,* *Any* *]*): 추가할 필드입니다.
- **예외:**
    **ValueError**: 필드 이름이나 타입이 제공되지 않았거나 이름이 스키마에 이미 존재하는 경우

```python
# Add a tag field
schema.add_field({"name": "user", "type": "tag"})

# Add a vector field
schema.add_field({
    "name": "user-embedding",
    "type": "vector",
    "attrs": {
        "dims": 1024,
        "algorithm": "flat",
        "datatype": "float32"
    }
})
```

#### `add_fields(fields)`

스키마를 추가 필드로 확장합니다.

이 메서드를 사용하면 인덱스 스키마에 새 필드를 동적으로 추가할 수 있습니다. 필드 정의의 목록을 처리합니다.

- **매개변수:**
    **fields** (*List* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 추가할 필드의 목록입니다.
- **예외:**
    **ValueError**: 같은 이름의 필드가 스키마에 이미 존재하는 경우

```python
schema.add_fields([
    {"name": "user", "type": "tag"},
    {"name": "bio", "type": "text"},
    {
        "name": "user-embedding",
        "type": "vector",
        "attrs": {
            "dims": 1024,
            "algorithm": "flat",
            "datatype": "float32"
        }
    }
])
```

#### `classmethod from_dict(data)`

딕셔너리로 IndexSchema를 만듭니다.

- **매개변수:**
    **data** (*Dict* *[* *str* *,* *Any* *]*): 인덱스 스키마 데이터입니다.
- **반환값:**
    인덱스 스키마입니다.
- **반환 타입:**
    [IndexSchema](#indexschema)

```python
from redisvl.schema import IndexSchema

schema = IndexSchema.from_dict({
    "index": {
        "name": "docs-index",
        "prefix": "docs",
        "storage_type": "hash",
    },
    "fields": [
        {
            "name": "doc-id",
            "type": "tag"
        },
        {
            "name": "doc-embedding",
            "type": "vector",
            "attrs": {
                "algorithm": "flat",
                "dims": 1536
            }
        }
    ]
})
```

#### `classmethod from_yaml(file_path)`

YAML 파일로 IndexSchema를 만듭니다.

- **매개변수:**
    **file_path** (*str*): YAML 파일의 경로입니다.
- **반환값:**
    인덱스 스키마입니다.
- **반환 타입:**
    [IndexSchema](#indexschema)

```python
from redisvl.schema import IndexSchema
schema = IndexSchema.from_yaml("schema.yaml")
```

#### `remove_field(field_name)`

지정된 이름에 따라 스키마에서 필드를 제거합니다.

이 메서드는 기존 필드를 제거하여 스키마를 동적으로 변경할 때 유용합니다.

- **매개변수:**
    **field_name** (*str*): 제거할 필드의 이름입니다.

#### `to_dict()`

Enum과 그 밖의 특수한 경우를 적절히 처리하면서 인덱스 스키마 모델을 딕셔너리로 직렬화합니다.

- **반환값:**
    딕셔너리 형태의 인덱스 스키마입니다.
- **반환 타입:**
    Dict[str, Any]

#### `to_yaml(file_path, overwrite=True)`

인덱스 스키마를 YAML 파일에 씁니다.

- **매개변수:**

    - **file_path** (*str*): YAML 파일의 경로입니다.
    - **overwrite** (*bool*): 파일이 이미 존재하는 경우 덮어쓸지 여부입니다.

- **예외:**
    **FileExistsError**: 파일이 이미 존재하고 overwrite가 False인 경우
- **반환 타입:**
    None

#### `property field_names: list[str]`

인덱스 스키마와 연결된 필드 이름의 목록입니다.

- **반환값:**
    스키마의 필드 이름 목록입니다.
- **반환 타입:**
    List[str]

#### `fields: dict[str, BaseField]`

검색 인덱스와 연결된 필드와 그 프로퍼티입니다.

참고: dict/YAML로 만들 때는 fields를 필드 정의의 목록으로 제공하세요. 검증기가 내부적으로 이를 Dict[str, BaseField]로 변환합니다.

#### `index: IndexInfo`

기본 인덱스 구성의 세부 정보입니다.

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `version: Literal['0.1.0']`

기반 인덱스 스키마의 버전입니다.

## 인덱스 수준 불용어 구성

`IndexInfo` 클래스는 `stopwords` 필드를 통해 인덱스 수준의 불용어 구성을 지원합니다. 이는 쿼리 시점 필터링(클라이언트 측)과 달리 인덱싱 중(서버 측)에 어떤 단어를 걸러낼지 제어합니다.

**구성 옵션:**

- `None`(기본값): Redis 기본 불용어 사용(흔한 단어 약 300개)
- `[]`(빈 리스트): 불용어를 완전히 비활성화(`STOPWORDS 0`)
- 사용자 정의 리스트: 자체 불용어 지정(예: `["the", "a", "an"]`)

**예제:**

```python
from redisvl.schema import IndexSchema

# Disable stopwords to search for phrases like "Bank of Glasberliner"
schema = IndexSchema.from_dict({
    "index": {
        "name": "company-idx",
        "prefix": "company",
        "stopwords": []  # STOPWORDS 0
    },
    "fields": [
        {"name": "name", "type": "text"}
    ]
})
```

**중요 참고 사항:**

- 인덱스 수준 불용어는 무엇이 인덱싱되는지에 영향을 줍니다(서버 측)
- 쿼리 시점 불용어(`TextQuery`와 `AggregateHybridQuery`)는 무엇이 검색되는지에 영향을 줍니다(클라이언트 측)
- 인덱스 수준 `STOPWORDS 0`과 함께 쿼리 시점 불용어를 사용하면 역효과가 납니다

불용어 구성과 모범 사례에 대한 자세한 내용은 고급 쿼리 사용자 안내서(`docs/user_guide/11_advanced_queries.ipynb`)를 참고하세요.

## 필드 정의하기

스키마의 필드는 YAML 형식이나 Python 딕셔너리로 정의할 수 있으며, 이름, 타입, 선택적 경로, 사용자 정의를 위한 어트리뷰트를 지정합니다.

**YAML 예제**:

```yaml
- name: title
  type: text
  path: $.document.title
  attrs:
    weight: 1.0
    no_stem: false
    withsuffixtrie: true
```

**Python 딕셔너리 예제**:

```python
{
    "name": "location",
    "type": "geo",
    "attrs": {
        "sortable": true
    }
}
```

## 기본 필드 타입

RedisVL은 다양한 종류의 데이터를 인덱싱하기 위한 여러 기본 필드 타입을 지원합니다. 각 필드 타입에는 인덱싱과 검색 동작을 사용자 정의하는 고유한 어트리뷰트가 있습니다.

### `Text Fields`

텍스트 필드는 어간 추출, 음성 일치, 그 밖의 텍스트 분석 기능을 사용한 전문 검색을 지원합니다.

### `class TextField(*, name, type=FieldTypes.TEXT, path=None, attrs=<factory>)`

기반 클래스: `BaseField`

전문 검색 인덱스를 지원하는 텍스트 필드

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **name** (*str*)
    - **type** (*Literal* *[* *FieldTypes.TEXT* *]*)
    - **path** (*str* *|* *None*)
    - **attrs** ([TextFieldAttributes](#schema))

#### `as_redis_field()`

스키마 필드를 Redis Field 객체로 변환합니다.

- **반환 타입:**
    *Field*

#### `attrs: `[TextFieldAttributes](#schema)

지정된 필드 어트리뷰트

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `type: Literal[FieldTypes.TEXT]`

필드 타입

### `class TextFieldAttributes(*, sortable=False, index_missing=False, no_index=False, weight=1, no_stem=False, withsuffixtrie=False, phonetic_matcher=None, index_empty=False, unf=False)`

전문 텍스트 필드 어트리뷰트

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **sortable** (*bool*)
    - **index_missing** (*bool*)
    - **no_index** (*bool*)
    - **weight** (*float*)
    - **no_stem** (*bool*)
    - **withsuffixtrie** (*bool*)
    - **phonetic_matcher** (*str* *|* *None*)
    - **index_empty** (*bool*)
    - **unf** (*bool*)

#### `index_empty: bool`

빈 문자열의 인덱싱과 검색을 허용합니다.

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `no_stem: bool`

인덱싱 중 텍스트 필드의 어간 추출을 비활성화합니다.

#### `phonetic_matcher: str | None`

검색 중 음성 일치를 수행하는 데 사용됩니다.

#### `unf: bool`

정규화되지 않은 형태. 정렬 가능한 필드의 정규화를 비활성화합니다(sortable=True일 때만 적용됨).

#### `weight: float`

결과를 계산할 때 이 필드의 중요도를 선언합니다.

#### `withsuffixtrie: bool`

특정 쿼리를 최적화하기 위해 접미사와 일치하는 모든 용어의 접미사 트라이를 유지합니다.

### `Tag Fields`

태그 필드는 범주형 데이터에 대한 정확 일치 필터링과 패싯 검색에 최적화되어 있습니다.

### `class TagField(*, name, type=FieldTypes.TAG, path=None, attrs=<factory>)`

기반 클래스: `BaseField`

간단한 불리언 방식 필터링을 위한 태그 필드

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **name** (*str*)
    - **type** (*Literal* *[* *FieldTypes.TAG* *]*)
    - **path** (*str* *|* *None*)
    - **attrs** ([TagFieldAttributes](#schema))

#### `as_redis_field()`

스키마 필드를 Redis Field 객체로 변환합니다.

- **반환 타입:**
    *Field*

#### `attrs: `[TagFieldAttributes](#schema)

지정된 필드 어트리뷰트

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `type: Literal[FieldTypes.TAG]`

필드 타입

### `class TagFieldAttributes(*, sortable=False, index_missing=False, no_index=False, separator=',', case_sensitive=False, withsuffixtrie=False, index_empty=False)`

태그 필드 어트리뷰트

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **sortable** (*bool*)
    - **index_missing** (*bool*)
    - **no_index** (*bool*)
    - **separator** (*str*)
    - **case_sensitive** (*bool*)
    - **withsuffixtrie** (*bool*)
    - **index_empty** (*bool*)

#### `case_sensitive: bool`

텍스트의 대소문자를 구분할지 여부입니다. 기본적으로 태그 문자는 소문자로 변환됩니다.

#### `index_empty: bool`

빈 문자열의 인덱싱과 검색을 허용합니다.

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `separator: str`

원래 어트리뷰트의 텍스트를 개별 태그로 나누는 방법을 나타냅니다.

#### `withsuffixtrie: bool`

특정 쿼리를 최적화하기 위해 접미사와 일치하는 모든 용어의 접미사 트라이를 유지합니다.

### `Numeric Fields`

숫자 필드는 숫자 데이터에 대한 범위 쿼리와 정렬을 지원합니다.

### `class NumericField(*, name, type=FieldTypes.NUMERIC, path=None, attrs=<factory>)`

기반 클래스: `BaseField`

숫자 범위 필터링을 위한 숫자 필드

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **name** (*str*)
    - **type** (*Literal* *[* *FieldTypes.NUMERIC* *]*)
    - **path** (*str* *|* *None*)
    - **attrs** ([NumericFieldAttributes](#schema))

#### `as_redis_field()`

스키마 필드를 Redis Field 객체로 변환합니다.

- **반환 타입:**
    *Field*

#### `attrs: `[NumericFieldAttributes](#schema)

지정된 필드 어트리뷰트

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `type: Literal[FieldTypes.NUMERIC]`

필드 타입

### `class NumericFieldAttributes(*, sortable=False, index_missing=False, no_index=False, unf=False)`

숫자 필드 어트리뷰트

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **sortable** (*bool*)
    - **index_missing** (*bool*)
    - **no_index** (*bool*)
    - **unf** (*bool*)

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `unf: bool`

정규화되지 않은 형태. 정렬 가능한 필드의 정규화를 비활성화합니다(sortable=True일 때만 적용됨).

### `Geo Fields`

지리 필드는 지리 좌표를 사용한 위치 기반 검색을 가능하게 합니다.

### `class GeoField(*, name, type=FieldTypes.GEO, path=None, attrs=<factory>)`

기반 클래스: `BaseField`

위치 기반 검색을 위한 지리 공간 인덱스가 있는 지리 필드

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **name** (*str*)
    - **type** (*Literal* *[* *FieldTypes.GEO* *]*)
    - **path** (*str* *|* *None*)
    - **attrs** ([GeoFieldAttributes](#schema))

#### `as_redis_field()`

스키마 필드를 Redis Field 객체로 변환합니다.

- **반환 타입:**
    *Field*

#### `attrs: `[GeoFieldAttributes](#schema)

지정된 필드 어트리뷰트

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `type: Literal[FieldTypes.GEO]`

필드 타입

### `class GeoFieldAttributes(*, sortable=False, index_missing=False, no_index=False)`

숫자 필드 어트리뷰트

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **sortable** (*bool*)
    - **index_missing** (*bool*)
    - **no_index** (*bool*)

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

## 벡터 필드 타입

벡터 필드는 다양한 알고리즘을 사용한 의미 유사도 검색을 가능하게 합니다. 모든 벡터 필드는 공통 어트리뷰트를 공유하지만 알고리즘별 구성이 있습니다.

### `Common Vector Attributes`

모든 벡터 필드 타입은 다음 기본 어트리뷰트를 공유합니다.

### `class BaseVectorFieldAttributes(*, dims, algorithm, datatype=VectorDataType.FLOAT32, distance_metric=VectorDistanceMetric.COSINE, initial_cap=None, index_missing=False)`

FLAT, HNSW, SVS-VAMANA 필드가 공유하는 기본 벡터 필드 어트리뷰트

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **dims** (*int*)
    - **algorithm** (*VectorIndexAlgorithm*)
    - **datatype** (*VectorDataType*)
    - **distance_metric** (*VectorDistanceMetric*)
    - **initial_cap** (*int* *|* *None*)
    - **index_missing** (*bool*)

#### `classmethod uppercase_strings(v)`

제공된 값이 대문자로 변환되는지 검증합니다.

#### `algorithm: VectorIndexAlgorithm`

FLAT, HNSW 또는 SVS-VAMANA

- **타입:** 필드의 인덱싱 알고리즘

#### `datatype: VectorDataType`

벡터 임베딩의 float 데이터 타입

#### `dims: int`

벡터 임베딩 필드의 차원 수

#### `distance_metric: VectorDistanceMetric`

쿼리 관련성을 측정하는 데 사용하는 거리 지표

#### `property field_data: dict[str, Any]`

Redis API에 필요한 어트리뷰트를 선택합니다.

#### `index_missing: bool`

누락된 값(필드가 없는 문서)의 인덱싱과 검색을 허용합니다.

#### `initial_cap: int | None`

인덱스의 메모리 할당 크기에 영향을 주는 인덱스의 초기 벡터 용량

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

**주요 어트리뷰트:**

- dims: 벡터의 차원 수(예: 768, 1536).
- algorithm: 벡터 검색의 인덱싱 알고리즘:

    - flat: 무차별 대입 정확 검색. 재현율 100%, 대규모 데이터 집합에서는 느립니다. 10K 미만의 벡터에 가장 적합합니다.
    - hnsw: 그래프 기반 근사 검색. 빠르고 재현율이 높습니다(95-99%). 일반적인 용도에 가장 적합합니다.
    - svs-vamana: SVS-VAMANA(VAMANA 그래프 알고리즘을 사용한 Scalable Vector Search)는 선택적 압축을 지원하는 빠른 근사 최근접 이웃 검색을 제공합니다. 이 알고리즘은 Intel 하드웨어에 최적화되어 있으며 벡터 압축을 통해 메모리 사용량을 줄입니다.

    !!! note "참고"

        자세한 알고리즘 비교와 선택 지침은 [벡터 알고리즘 비교](#vector-algorithm-comparison)를 참고하세요.

- datatype: 부동 소수점 정밀도(bfloat16, float16, float32, float64). 참고: SVS-VAMANA는 float16과 float32만 지원합니다.
- distance_metric: 유사도 지표(COSINE, L2, IP).
- initial_cap: 메모리 할당을 위한 초기 용량 힌트(선택 사항).
- index_missing: True이면 이 필드가 없는 문서를 검색할 수 있습니다(선택 사항).

### `HNSW Vector Fields`

HNSW(Hierarchical Navigable Small World)는 재현율이 뛰어난 그래프 기반 근사 검색입니다. **범용 벡터 검색(10K-1M+ 벡터)에 가장 적합합니다.**

### `When to use HNSW & Performance Details`

**다음과 같은 경우 HNSW를 사용하세요.**

- 높은 재현율이 필요한 중대형 데이터 집합(100K-1M+ 벡터)
- 메모리 사용량보다 검색 정확도가 더 중요한 경우
- 성능이 균형 잡힌 범용 벡터 검색이 필요한 경우
- 하드웨어별 최적화를 사용할 수 없는 크로스 플랫폼 배포

**성능 특성:**

- **검색 속도**: 정확도를 조정할 수 있는(쿼리 시점에 `ef_runtime` 사용) 매우 빠른 근사 검색
- **메모리 사용량**: 압축된 SVS-VAMANA보다 많지만 대부분의 애플리케이션에 합리적인 수준
- **재현율 품질**: `ef_runtime` 매개변수로 조정할 수 있는 뛰어난 재현율(95-99%)
- **빌드 시간**: 보통 수준의 구성 시간, 작은 데이터 집합에서는 SVS-VAMANA보다 빠름

**런타임 매개변수**(인덱스를 다시 빌드하지 않고 쿼리 시점에 조정 가능):

- `ef_runtime`: 검색 정확도를 제어합니다(높을수록 재현율이 좋아지고 검색이 느려짐). 기본값: 10
- `epsilon`: VectorRangeQuery의 범위 검색 근사 계수입니다. 기본값: 0.01

Flex 데이터베이스의 디스크 HNSW 인덱스에서는 각 벡터 필드에 `rerank`를 명시적으로 설정하세요. 예를 들어 다음 YAML 필드 정의를 사용합니다. RedisVL은 `m`, `ef_construction`, `ef_runtime`에 HNSW 기본값을 제공합니다. `rerank`를 생략하면 Redis 명령에서 이 옵션이 빠집니다.

```yaml
- name: embedding
  type: vector
  attrs:
    algorithm: hnsw
    dims: 768
    rerank: true
```

[Flex 데이터베이스에서 데이터 인덱싱 및 검색하기](https://redis.io/docs/latest/operate/rs/flex/search/)를 참고하세요.

### `class HNSWVectorField(*, name, type='vector', path=None, attrs)`

기반 클래스: `BaseField`

근사 최근접 이웃 검색을 위한 HNSW(Hierarchical Navigable Small World) 인덱싱을 사용하는 벡터 필드입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **name** (*str*)
    - **type** (*Literal* *[* *'vector'* *]*)
    - **path** (*str* *|* *None*)
    - **attrs** ([HNSWVectorFieldAttributes](#schema))

#### `as_redis_field()`

스키마 필드를 Redis Field 객체로 변환합니다.

- **반환 타입:**
    *Field*

#### `attrs: `[HNSWVectorFieldAttributes](#schema)

지정된 필드 어트리뷰트

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `type: Literal['vector']`

필드 타입

### `class HNSWVectorFieldAttributes(*, dims, algorithm=VectorIndexAlgorithm.HNSW, datatype=VectorDataType.FLOAT32, distance_metric=VectorDistanceMetric.COSINE, initial_cap=None, index_missing=False, m=16, ef_construction=200, ef_runtime=10, rerank=None, epsilon=0.01)`

근사 최근접 이웃 검색을 위한 HNSW 벡터 필드 어트리뷰트입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **dims** (*int*)
    - **algorithm** (*Literal* *[* *VectorIndexAlgorithm.HNSW* *]*)
    - **datatype** (*VectorDataType*)
    - **distance_metric** (*VectorDistanceMetric*)
    - **initial_cap** (*int* *|* *None*)
    - **index_missing** (*bool*)
    - **m** (*int*)
    - **ef_construction** (*int*)
    - **ef_runtime** (*int*)
    - **rerank** (*bool* *|* *None*)
    - **epsilon** (*float*)

#### `algorithm: Literal[VectorIndexAlgorithm.HNSW]`

인덱싱 알고리즘(‘hnsw’로 고정됨)

#### `ef_construction: int`

100-800)

- **타입:** 빌드 시점의 최대 간선 후보 수(기본값
- **타입:** 200, 범위

#### `ef_runtime: int`

1. - 주요 튜닝 매개변수

- **타입:** 검색 중 최대 상위 후보 수(기본값

#### `epsilon: float`

0.01)

- **타입:** 범위 검색 경계 계수(기본값

#### `m: int`

8-64)

- **타입:** 각 계층의 노드당 최대 나가는 간선 수(기본값
- **타입:** 16, 범위

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `rerank: bool | None`

Flex 데이터베이스에서 디스크 HNSW 순위 재지정을 활성화하거나 비활성화합니다. 생략하면 RERANK가 설정되지 않은 상태로 남습니다.

**HNSW 예제:**

**균형 잡힌 구성(시작점으로 권장):**

```yaml
- name: embedding
  type: vector
  attrs:
    algorithm: hnsw
    dims: 768
    distance_metric: cosine
    datatype: float32
    # Index-time parameters (set during index creation)
    m: 16                    # Graph connectivity
    ef_construction: 200     # Build-time accuracy
    # Note: ef_runtime can be set at query time via VectorQuery
```

**높은 재현율 구성:**

```yaml
- name: embedding
  type: vector
  attrs:
    algorithm: hnsw
    dims: 768
    distance_metric: cosine
    datatype: float32
    # Index-time parameters tuned for maximum accuracy
    m: 32
    ef_construction: 400
    # Note: ef_runtime=50 can be set at query time for higher recall
```

### `SVS-VAMANA Vector Fields`

SVS-VAMANA(VAMANA 그래프 알고리즘을 사용한 Scalable Vector Search)는 선택적 압축을 지원하는 빠른 근사 최근접 이웃 검색을 제공합니다. 이 알고리즘은 Intel 하드웨어에 최적화되어 있으며 벡터 압축을 통해 메모리 사용량을 줄입니다. **메모리 제약이 있는 Intel 하드웨어의 대규모 데이터 집합(>100K 벡터)에 가장 적합합니다.**

### `When to use SVS-VAMANA & Detailed Guide`

**요구 사항:**
: - Redis >= 8.2.0과 Redis Search >= 2.8.10

- datatype은 ‘float16’ 또는 ‘float32’여야 합니다(float64/bfloat16은 지원되지 않음)

**다음과 같은 경우 SVS-VAMANA를 사용하세요.**
: - 메모리 비용이 큰 대규모 데이터 집합

- 메모리 기반 요금제를 사용하는 클라우드 배포
- 90-95%의 재현율을 받아들일 수 있는 경우
- LeanVec 압축을 사용하는 고차원 벡터(>1024차원)

**다른 알고리즘과의 성능 비교:**
: - **FLAT과 비교**: 검색이 훨씬 빠르고 압축을 사용하면 메모리 사용량이 크게 줄지만 결과는 근사치

- **HNSW와 비교**: 압축을 통한 더 나은 메모리 효율, 비슷하거나 더 나은 재현율, Intel에 최적화됨

**런타임 매개변수**(인덱스를 다시 빌드하지 않고 쿼리 시점에 조정 가능):

- `epsilon`: 범위 검색 근사 계수입니다. 기본값: 0.01
- `search_window_size`: KNN 검색의 검색 창 크기입니다. 높을수록 재현율이 좋아지고 검색이 느려집니다
- `use_search_history`: 검색 버퍼를 사용할지 여부입니다(OFF/ON/AUTO). 기본값: AUTO
- `search_buffer_capacity`: 2단계 압축의 튜닝 매개변수입니다. 기본값: search_window_size

**압축 선택 안내:**

- **압축 없음**: 최고의 성능, 표준 메모리 사용량
- **LVQ4/LVQ8**: 압축(2배-4배)과 성능의 좋은 균형
- **LeanVec4x8/LeanVec8x8**: 차원 축소를 사용한 최대 압축(최대 8배)

**메모리 절감 예(1M 벡터, 768차원):**
: - 압축 없음(float32): 3.1 GB

- LVQ4x4 압축: 1.6 GB(약 48% 절감)
- LeanVec4x8 + 384로 축소: 580 MB(약 81% 절감)

### `class SVSVectorField(*, name, type=FieldTypes.VECTOR, path=None, attrs)`

기반 클래스: `BaseField`

메모리 효율적인 근사 최근접 이웃 검색을 위한 SVS-VAMANA 인덱싱과 압축을 사용하는 벡터 필드입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **name** (*str*)
    - **type** (*Literal* *[* *FieldTypes.VECTOR* *]*)
    - **path** (*str* *|* *None*)
    - **attrs** ([SVSVectorFieldAttributes](#schema))

#### `as_redis_field()`

스키마 필드를 Redis Field 객체로 변환합니다.

- **반환 타입:**
    *Field*

#### `attrs: `[SVSVectorFieldAttributes](#schema)

지정된 필드 어트리뷰트

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `type: Literal[FieldTypes.VECTOR]`

필드 타입

### `class SVSVectorFieldAttributes(*, dims, algorithm=VectorIndexAlgorithm.SVS_VAMANA, datatype=VectorDataType.FLOAT32, distance_metric=VectorDistanceMetric.COSINE, initial_cap=None, index_missing=False, graph_max_degree=40, construction_window_size=250, search_window_size=20, epsilon=0.01, compression=None, reduce=None, training_threshold=None)`

압축을 지원하는 SVS-VAMANA 벡터 필드 어트리뷰트입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **dims** (*int*)
    - **algorithm** (*Literal* *[* *VectorIndexAlgorithm.SVS_VAMANA* *]*)
    - **datatype** (*VectorDataType*)
    - **distance_metric** (*VectorDistanceMetric*)
    - **initial_cap** (*int* *|* *None*)
    - **index_missing** (*bool*)
    - **graph_max_degree** (*int*)
    - **construction_window_size** (*int*)
    - **search_window_size** (*int*)
    - **epsilon** (*float*)
    - **compression** (*CompressionType* *|* *None*)
    - **reduce** (*int* *|* *None*)
    - **training_threshold** (*int* *|* *None*)

#### `validate_svs_params()`

SVS-VAMANA 고유의 제약 조건을 검증합니다.

#### `algorithm: Literal[VectorIndexAlgorithm.SVS_VAMANA]`

벡터 필드의 인덱싱 알고리즘

#### `compression: CompressionType | None`

LVQ4, LVQ8, LeanVec4x8, LeanVec8x8

- **타입:** 벡터 압축

#### `construction_window_size: int`

1. - 품질과 빌드 시간의 균형에 영향을 줌

- **타입:** 빌드 시점 후보 수(기본값

#### `epsilon: float`

0.01)

- **타입:** 범위 쿼리 경계 계수(기본값

#### `graph_max_degree: int`

1. - 재현율과 메모리의 균형에 영향을 줌

- **타입:** 노드당 최대 간선 수(기본값

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `reduce: int | None`

LeanVec 타입의 차원 축소(dims보다 작아야 함)

#### `search_window_size: int`

1. - 주요 튜닝 매개변수

- **타입:** 검색 후보 수(기본값

#### `training_threshold: int | None`

10,240)

- **타입:** 압축 학습 전 최소 벡터 수(기본값

**SVS-VAMANA 예제:**

**기본 구성(압축 없음):**

```yaml
- name: embedding
  type: vector
  attrs:
    algorithm: svs-vamana
    dims: 768
    distance_metric: cosine
    datatype: float32
    # Index-time parameters (set during index creation)
    graph_max_degree: 40
    construction_window_size: 250
    # Note: search_window_size and other runtime params can be set at query time
```

**압축을 사용하는 고성능 구성:**

```yaml
- name: embedding
  type: vector
  attrs:
    algorithm: svs-vamana
    dims: 768
    distance_metric: cosine
    datatype: float32
    # Index-time parameters tuned for better recall
    graph_max_degree: 64
    construction_window_size: 500
    # Maximum compression with dimensionality reduction
    compression: LeanVec4x8
    reduce: 384  # 50% dimensionality reduction
    training_threshold: 1000
    # Note: search_window_size=40 can be set at query time for higher recall
```

**중요 참고 사항:**

- **요구 사항**: SVS-VAMANA에는 Redis >= 8.2와 Redis Search >= 2.8.10이 필요합니다.
- **데이터 타입 제한**: SVS-VAMANA는 float16과 float32 데이터 타입만 지원합니다(bfloat16이나 float64는 지원하지 않음).
- **압축 호환성**: reduce 매개변수는 LeanVec 압축 타입(LeanVec4x8 또는 LeanVec8x8)에서만 유효합니다.
- **플랫폼 고려 사항**: Intel의 독점 LVQ 및 LeanVec 최적화는 Redis Open Source에서 사용할 수 없습니다. Intel이 아닌 플랫폼과 Redis Open Source에서는 압축을 사용하는 SVS-VAMANA가 기본 8비트 스칼라 양자화로 대체됩니다.
- **성능 팁**: `search_window_size`, `epsilon`, `use_search_history` 같은 런타임 매개변수는 인덱스를 다시 빌드하지 않고 쿼리 시점에 조정할 수 있습니다. 기본값으로 시작하고, 속도와 정확도의 요구 사항에 맞게 `search_window_size`를 먼저 튜닝하세요.

### `FLAT Vector Fields`

FLAT은 무차별 대입 정확 검색입니다. **100% 정확도가 필요한 소규모 데이터 집합(<10K 벡터)에 가장 적합합니다.**

### `When to use FLAT & Performance Details`

**다음과 같은 경우 FLAT을 사용하세요.**
: - 정확한 결과가 필요한 소규모 데이터 집합(<100K 벡터)

- 검색 정확도가 매우 중요하며 근사 결과를 받아들일 수 없는 경우
- 근사 알고리즘을 평가할 때의 기준 비교
- 성능보다 설정의 단순함이 더 중요한 간단한 사용 사례

**성능 특성:**
: - **검색 정확도**: 100% 정확한 결과(근사 없음)

- **검색 속도**: 선형 시간 O(n). 데이터 집합이 커질수록 느려짐
- **메모리 사용량**: 최소한의 오버헤드, 벡터를 그대로 저장
- **빌드 시간**: 가장 빠른 인덱스 구성(전처리 없음)

**다른 알고리즘과의 장단점 비교:**
: - **HNSW와 비교**: 검색은 훨씬 느리지만 결과가 정확하고 인덱스 빌드가 더 빠름

- **SVS-VAMANA와 비교**: 검색이 더 느리고 메모리 사용량이 더 많지만 결과가 정확함

### `class FlatVectorField(*, name, type=FieldTypes.VECTOR, path=None, attrs)`

기반 클래스: `BaseField`

정확한 최근접 이웃 검색을 위한 FLAT(정확 검색) 인덱싱을 사용하는 벡터 필드입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **name** (*str*)
    - **type** (*Literal* *[* *FieldTypes.VECTOR* *]*)
    - **path** (*str* *|* *None*)
    - **attrs** ([FlatVectorFieldAttributes](#schema))

#### `as_redis_field()`

스키마 필드를 Redis Field 객체로 변환합니다.

- **반환 타입:**
    *Field*

#### `attrs: `[FlatVectorFieldAttributes](#schema)

지정된 필드 어트리뷰트

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `type: Literal[FieldTypes.VECTOR]`

필드 타입

### `class FlatVectorFieldAttributes(*, dims, algorithm=VectorIndexAlgorithm.FLAT, datatype=VectorDataType.FLOAT32, distance_metric=VectorDistanceMetric.COSINE, initial_cap=None, index_missing=False, block_size=None)`

정확한 최근접 이웃 검색을 위한 FLAT 벡터 필드 어트리뷰트입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **dims** (*int*)
    - **algorithm** (*Literal* *[* *VectorIndexAlgorithm.FLAT* *]*)
    - **datatype** (*VectorDataType*)
    - **distance_metric** (*VectorDistanceMetric*)
    - **initial_cap** (*int* *|* *None*)
    - **index_missing** (*bool*)
    - **block_size** (*int* *|* *None*)

#### `algorithm: Literal[VectorIndexAlgorithm.FLAT]`

인덱싱 알고리즘(‘flat’으로 고정됨)

#### `block_size: int | None`

처리에 사용할 블록 크기(선택 사항). 배치 작업 처리량을 개선합니다.

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

**FLAT 예제:**

```yaml
- name: embedding
  type: vector
  attrs:
    algorithm: flat
    dims: 768
    distance_metric: cosine
    datatype: float32
    # Optional: tune for batch processing
    block_size: 1024
```

**참고**: FLAT은 소규모 데이터 집합이나 정확한 결과가 필수인 경우에 권장됩니다. 더 큰 데이터 집합에서는 더 나은 성능을 위해 HNSW나 SVS-VAMANA를 고려하세요.

## SVS-VAMANA 구성 유틸리티

SVS-VAMANA 인덱스를 위해 RedisVL은 압축 설정을 구성하고 메모리 절감량을 추정하는 데 도움이 되는 유틸리티를 제공합니다.

### `CompressionAdvisor`

### `class CompressionAdvisor`

기반 클래스: `object`

벡터 특성에 따라 압축 설정을 추천하는 도우미입니다.

이 클래스는 다음을 위한 유틸리티를 제공합니다.

- 벡터 차원과 우선순위에 따라 최적의 SVS-VAMANA 구성 추천
- 압축과 차원 축소로 얻는 메모리 절감량 추정

### `Examples`

```pycon
>> # Get recommendations for high-dimensional vectors
>> config = CompressionAdvisor.recommend(dims=1536, priority="balanced")
>> config.compression
'LeanVec4x8'
>> config.reduce
768
```

```pycon
>> # Estimate memory savings
>> savings = CompressionAdvisor.estimate_memory_savings(
...     compression="LeanVec4x8",
...     dims=1536,
...     reduce=768
... )
>> savings
81.2
```

#### `static estimate_memory_savings(compression, dims, reduce=None)`

압축으로 얻는 메모리 절감 비율을 추정합니다.

압축되지 않은 float32 벡터와 비교하여 절감되는 메모리의 비율을 계산합니다.

- **매개변수:**

    - **compression** (*str*): 압축 타입입니다(예: "LVQ4", "LeanVec4x8").
    - **dims** (*int*): 원래 벡터 차원 수입니다.
    - **reduce** (*int* *|* *None*): 축소된 차원 수입니다(LeanVec 압축용).

- **반환값:**
    메모리 절감 비율(0-100)
- **반환 타입:**
    float

### `Examples`

```pycon
>> # LeanVec with dimensionality reduction
>> CompressionAdvisor.estimate_memory_savings(
...     compression="LeanVec4x8",
...     dims=1536,
...     reduce=768
... )
81.2
```

```pycon
>> # LVQ without dimensionality reduction
>> CompressionAdvisor.estimate_memory_savings(
...     compression="LVQ4",
...     dims=384
... )
87.5
```

#### `static recommend(dims, priority='balanced', datatype=None)`

차원과 우선순위에 따라 압축 설정을 추천합니다.

- **매개변수:**

    - **dims** (*int*): 벡터 차원 수입니다(0보다 커야 함).
    - **priority** (*Literal* *[* *'speed'* *,* *'memory'* *,* *'balanced'* *]*): 최적화 우선순위입니다.

        - "memory": 메모리 절감 최대화
        - "speed": 쿼리 속도에 맞게 최적화
        - "balanced": 메모리와 속도의 균형

    - **datatype** (*str* *|* *None*): 데이터 타입을 재정의합니다(기본값: 고차원은 float16, 저차원은 float32).

- **반환값:**
    다음을 포함하는 완전한 SVS-VAMANA 구성:
    : - algorithm: "svs-vamana"

    - datatype: 추천 데이터 타입
    - compression: 압축 타입
    - reduce: 차원 축소(LeanVec 전용)
    - graph_max_degree: 그래프 연결도
    - construction_window_size: 빌드 시점 후보 수
    - search_window_size: 쿼리 시점 후보 수

- **반환 타입:**
    dict
- **예외:**
    **ValueError**: dims <= 0인 경우

### `Examples`

```pycon
>> # High-dimensional embeddings (e.g., OpenAI ada-002)
>> config = CompressionAdvisor.recommend(dims=1536, priority="memory")
>> config.compression
'LeanVec4x8'
>> config.reduce
768
```

```pycon
>> # Lower-dimensional embeddings
>> config = CompressionAdvisor.recommend(dims=384, priority="speed")
>> config.compression
'LVQ4x8'
```

### `SVSConfig`

### `class SVSConfig(*, algorithm='svs-vamana', datatype=None, compression=None, reduce=None, graph_max_degree=None, construction_window_size=None, search_window_size=None)`

기반 클래스: `BaseModel`

SVS-VAMANA 구성 모델입니다.

- **매개변수:**

    - **algorithm** (*Literal* *[* *'svs-vamana'* *]*)
    - **datatype** (*str* *|* *None*)
    - **compression** (*str* *|* *None*)
    - **reduce** (*int* *|* *None*)
    - **graph_max_degree** (*int* *|* *None*)
    - **construction_window_size** (*int* *|* *None*)
    - **search_window_size** (*int* *|* *None*)

#### `algorithm`

항상 "svs-vamana"

- **타입:** Literal[‘svs-vamana’]

#### `datatype`

벡터 데이터 타입(float16, float32)

- **타입:** str | None

#### `compression`

압축 타입(LVQ4, LeanVec4x8 등)

- **타입:** str | None

#### `reduce`

축소된 차원 수(LeanVec 전용)

- **타입:** int | None

#### `graph_max_degree`

노드당 최대 간선 수

- **타입:** int | None

#### `construction_window_size`

빌드 시점 후보 수

- **타입:** int | None

#### `search_window_size`

쿼리 시점 후보 수

- **타입:** int | None

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

<a id="vector-algorithm-comparison"></a>

## 벡터 알고리즘 비교

이 섹션에서는 벡터 검색 알고리즘을 선택하기 위한 자세한 지침을 제공합니다.

### `Algorithm Selection Guide`

#### `Vector Algorithm Comparison`

| 알고리즘 | 가장 적합한 용도 | 성능 | 메모리 사용량 | 장단점 |
|---|---|---|---|---|
| **FLAT** | 소규모 데이터 집합(<100K 벡터) | 재현율 100%, O(n) 검색 | 최소한의 오버헤드 | 정확하지만 대규모 데이터에서는 느림 |
| **HNSW** | 범용(100K-1M+ 벡터) | 재현율 95-99%, O(log n) 검색 | 보통(그래프 오버헤드) | 빠른 근사 검색 |
| **SVS-VAMANA** | 메모리 제약이 있는 대규모 데이터 집합 | 재현율 90-95%, O(log n) 검색 | 낮음(압축 사용 시) | Intel에 최적화됨, 최신 Redis 필요 |

### `When to Use Each Algorithm`

**다음과 같은 경우 FLAT을 선택하세요.**
: - 데이터 집합 크기 < 100,000 벡터

- 정확한 결과가 필수인 경우
- 간단한 설정을 선호하는 경우
- 쿼리 지연 시간이 중요하지 않은 경우

**다음과 같은 경우 HNSW를 선택하세요.**
: - 데이터 집합 크기 100K - 1M+ 벡터

- 속도와 정확도의 균형이 필요한 경우
- 크로스 플랫폼 호환성이 필요한 경우
- 프로덕션에서 가장 일반적인 선택

**다음과 같은 경우 SVS-VAMANA를 선택하세요.**
: - 데이터 집합 크기 > 100K 벡터

- 메모리 사용량이 주요 관심사인 경우
- Intel 하드웨어에서 실행하는 경우
- 메모리 절감을 위해 90-95%의 재현율을 받아들일 수 있는 경우

### `Performance Characteristics`

**검색 속도:**
: - FLAT: 선형 시간 O(n). 데이터가 늘어날수록 느려짐

- HNSW: 로그 시간 O(log n). 확장성이 좋음
- SVS-VAMANA: 로그 시간 O(log n). 확장성이 좋음

**메모리 사용량(1M 벡터, 768차원, float32):**
: - FLAT: 약 3.1 GB(기준)

- HNSW: 약 3.7 GB(그래프 오버헤드 20%)
- SVS-VAMANA: 1.6-3.1 GB(압축에 따라 다름)

**재현율 품질:**
: - FLAT: 100%(정확 검색)

- HNSW: 95-99%(쿼리 시점에 `ef_runtime`으로 조정 가능)
- SVS-VAMANA: 90-95%(쿼리 시점에 `search_window_size`로 조정 가능하며 압축에 따라서도 다름)

### `Migration Considerations`

**FLAT에서 HNSW로:**
: - 간단한 마이그레이션

- 재현율이 약간 낮아지지만 속도가 크게 향상됨
- 속도와 정확도의 균형을 맞추기 위해 쿼리 시점에 `ef_runtime` 튜닝(인덱스를 다시 빌드할 필요 없음)

**HNSW에서 SVS-VAMANA로:**
: - Redis >= 8.2와 Redis Search >= 2.8.10 필요

- 다른 데이터 타입을 사용하는 경우 float16 또는 float32로 변경
- 메모리 절감을 위한 압축 옵션 고려

**SVS-VAMANA에서 다른 알고리즘으로:**
: - float64/bfloat16을 사용하려면 데이터 타입을 다시 변경해야 할 수 있음

- HNSW는 더 넓은 호환성과 함께 비슷한 성능을 제공

Redis 필드에 대한 전체 문서는 다음을 참고하세요. [https://redis.io/commands/ft.create/](https://redis.io/commands/ft.create/)
