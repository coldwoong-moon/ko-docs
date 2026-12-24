<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/concepts/field-attributes/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 필드 속성

필드 속성은 Redis가 데이터를 인덱싱하고 검색하는 방식을 사용자 정의합니다. 각 필드 타입에는 인덱싱 동작, 검색 기능, 저장 옵션을 제어하는 특정 속성이 있습니다.

## 공통 속성

이러한 속성은 벡터가 아닌 대부분의 필드 타입(text, tag, numeric, geo)에서 사용할 수 있습니다.

### sortable

이 필드로 결과를 정렬할 수 있게 합니다. `sortable`이 없으면 `ORDER BY` 절에서 필드를 사용할 수 없습니다.

**절충점**: 정렬 가능한 필드는 정렬된 인덱스를 유지하기 위해 추가 메모리를 소비합니다.

```yaml
# YAML
- name: created_at
  type: numeric
  attrs:
    sortable: true
```

```python
# Python
{"name": "created_at", "type": "numeric", "attrs": {"sortable": True}}
```

**사용 시점**: 이 필드로 검색 결과를 정렬해야 하는 경우(예: "최신순", "높은 가격순").

### no_index

필드를 인덱싱하지 않고 저장합니다. 필드 값은 검색 결과에서 사용할 수 있지만 쿼리나 필터에서는 사용할 수 없습니다.

**중요**: `no_index`는 `sortable: true`와 결합할 때만 의미가 있습니다. 인덱싱되지도 않고 정렬할 수도 없는 필드는 스키마에서 아무 역할도 하지 않습니다.

```yaml
# YAML - Store for sorting but don't index for search
- name: internal_score
  type: numeric
  attrs:
    sortable: true
    no_index: true
```

**사용 시점**: 필드로 정렬하고 싶지만 필터링은 하지 않아 인덱스 공간을 절약하려는 경우.

### index_missing

이 필드가 없는 문서를 검색할 수 있게 합니다. 활성화하면 `ISMISSING` 쿼리를 사용하여 필드가 없거나 null인 문서를 찾을 수 있습니다.

```yaml
# YAML
- name: optional_category
  type: tag
  attrs:
    index_missing: true
```

```python
# Python
{"name": "optional_category", "type": "tag", "attrs": {"index_missing": True}}
```

**사용 시점**: 데이터에 선택적 필드가 있고 해당 필드가 없는 문서를 쿼리해야 하는 경우.

**쿼리 예제**:

```python
from redisvl.query.filter import Tag

# Find documents where category is missing
filter_expr = Tag("optional_category").ismissing()
```

## 텍스트 필드 속성

텍스트 필드는 다음과 같은 추가 속성으로 전문 검색을 지원합니다.

### weight

관련성 점수 계산에서 이 필드의 중요도를 제어합니다. 가중치가 높을수록 이 필드의 일치 항목이 더 높은 순위를 차지합니다.

```yaml
- name: title
  type: text
  attrs:
    weight: 2.0  # Title matches count double

- name: description
  type: text
  attrs:
    weight: 1.0  # Default weight
```

**사용 시점**: 검색 관련성 면에서 일부 텍스트 필드가 다른 필드보다 더 중요한 경우.

### no_stem

이 필드의 어간 추출을 비활성화합니다. 기본적으로 Redis는 어간 추출을 적용하므로 "running"이 "run"과 일치합니다. 정확한 단어 형태가 중요한 경우 비활성화하세요.

```yaml
- name: product_code
  type: text
  attrs:
    no_stem: true
```

**사용 시점**: 필드에 어간 추출로 인해 잘못된 일치가 발생할 수 있는 코드, 식별자 또는 기술 용어가 있는 경우.

### withsuffixtrie

접미사 쿼리와 포함 쿼리를 최적화하기 위해 접미사 트라이를 유지합니다. 효율적인 `*suffix` 및 `*contains*` 검색을 가능하게 합니다.

```yaml
- name: email
  type: text
  attrs:
    withsuffixtrie: true
```

**사용 시점**: `*@gmail.com`이나 `*smith*` 같은 패턴을 검색해야 하는 경우.

**절충점**: 메모리 사용량과 인덱스 구축 시간이 늘어납니다.

### phonetic_matcher

지정한 알고리즘을 사용하여 음성 일치를 활성화합니다. 비슷하게 들리는 단어를 일치시킵니다.

```yaml
- name: name
  type: text
  attrs:
    phonetic_matcher: "dm:en"  # Double Metaphone, English
```

**지원하는 값**: `dm:en`(Double Metaphone 영어), `dm:fr`(프랑스어), `dm:pt`(포르투갈어), `dm:es`(스페인어)

**사용 시점**: 철자 변형이 일치해야 하는 이름이나 단어를 검색하는 경우(예: "Smith"가 "Smyth"와 일치).

### index_empty

빈 문자열을 인덱싱하고 검색할 수 있게 합니다. 기본적으로 빈 문자열은 인덱싱되지 않습니다.

```yaml
- name: middle_name
  type: text
  attrs:
    index_empty: true
```

**사용 시점**: 빈 문자열이 쿼리해야 하는 의미 있는 값인 경우.

### unf(정규화하지 않은 형식)

정렬 가능한 필드의 원래 값을 정규화하지 않고 보존합니다. 기본적으로 정렬 가능한 텍스트 필드는 일관된 정렬을 위해 소문자로 변환됩니다.

**필요 조건**: `sortable: true`

```yaml
- name: title
  type: text
  attrs:
    sortable: true
    unf: true  # Keep original case for sorting
```

**사용 시점**: 대소문자를 구분하는 정렬이 필요하거나 정확한 원래 값을 보존해야 하는 경우.

## 태그 필드 속성

태그 필드는 범주형 데이터에 대한 정확한 일치 필터링에 사용합니다.

### separator

단일 필드 값에서 여러 태그를 구분하는 문자를 지정합니다. 기본값은 쉼표(`,`)입니다.

```yaml
- name: categories
  type: tag
  attrs:
    separator: "|"  # Use pipe instead of comma
```

**사용 시점**: 태그 값에 쉼표가 포함되어 있거나 데이터에서 다른 구분자를 사용하는 경우.

### case_sensitive

태그 일치에서 대소문자를 구분하게 합니다. 기본적으로 태그는 일치를 위해 소문자로 변환됩니다.

```yaml
- name: product_sku
  type: tag
  attrs:
    case_sensitive: true
```

**사용 시점**: 태그 값이 대소문자를 구분하는 식별자(SKU, 코드 등)인 경우.

### withsuffixtrie

텍스트 필드와 같습니다. 태그에 대한 효율적인 접미사 및 포함 쿼리를 가능하게 합니다.

```yaml
- name: email_domain
  type: tag
  attrs:
    withsuffixtrie: true
```

### index_empty

빈 태그 값을 인덱싱할 수 있게 합니다.

```yaml
- name: optional_tags
  type: tag
  attrs:
    index_empty: true
```

## 숫자 필드 속성

숫자 필드는 범위 쿼리와 정렬을 지원합니다.

### unf(정규화하지 않은 형식)

정렬 가능한 숫자 필드의 경우 정규화하지 않고 정확한 숫자 표현을 보존합니다.

**필요 조건**: `sortable: true`

```yaml
- name: price
  type: numeric
  attrs:
    sortable: true
    unf: true
```

**참고**: 숫자 필드는 `index_empty`를 지원하지 않습니다(빈 숫자 값은 의미가 없습니다).

## 지리 필드 속성

지리 필드는 위치 기반 쿼리를 위한 지리적 좌표를 저장합니다.

지리 필드는 공통 속성(`sortable`, `no_index`, `index_missing`)을 지원하지만 지리 전용 속성은 없습니다. 필드 값은 `"longitude,latitude"` 형식의 문자열이어야 합니다.

```yaml
- name: location
  type: geo
  attrs:
    sortable: true
```

**참고**: 지리 필드는 `index_empty`를 지원하지 않습니다(빈 좌표는 의미가 없습니다).

## 벡터 필드 속성

벡터 필드는 속성 구조가 다릅니다. 벡터 필드에 대한 전체 문서는 [스키마](https://redis.io/docs/latest/develop/ai/redisvl/concepts/../api/schema/)를 참고하세요.

주요 벡터 속성은 다음과 같습니다.

- `dims`: 벡터 차원 수(필수)
- `algorithm`: `flat`, `hnsw` 또는 `svs-vamana`
- `distance_metric`: `COSINE`, `L2` 또는 `IP`
- `datatype`: 벡터 정밀도(아래 표 참고)
- `index_missing`: 벡터가 없는 문서를 검색할 수 있게 함

```yaml
- name: embedding
  type: vector
  attrs:
    algorithm: hnsw
    dims: 768
    distance_metric: cosine
    datatype: float32
    index_missing: true  # Handle documents without embeddings
```

### 벡터 데이터 타입

`datatype` 속성은 벡터 구성 요소가 저장되는 방식을 제어합니다. 데이터 타입이 작을수록 메모리 사용량이 줄지만 정밀도에 영향을 줄 수 있습니다.

| 데이터 타입 | 비트 | 메모리(768차원) | 사용 사례 |
|------------|--------|---------------------|------------------------------------------------------------------------------------|
| `float32`  |     32 | 3 KB                | 기본값입니다. 대부분의 애플리케이션에서 정밀도가 가장 좋습니다. |
| `float16`  |     16 | 1.5 KB              | 메모리와 정밀도의 균형이 좋습니다. 대규모 배포에 권장합니다. |
| `bfloat16` |     16 | 1.5 KB              | float16보다 동적 범위가 넓습니다. 임베딩의 값 범위가 클 때 유용합니다. |
| `float64`  |     64 | 6 KB                | 최대 정밀도입니다. 거의 필요하지 않습니다. |
| `int8`     |      8 | 768 B               | 정수 양자화입니다. 정밀도가 약간 손실되지만 메모리를 크게 절약합니다. |
| `uint8`    |      8 | 768 B               | 부호 없는 정수 양자화입니다. 값이 음수가 아닌 임베딩에 사용합니다. |

**알고리즘 호환성:**

| 데이터 타입   | FLAT   | HNSW   | SVS-VAMANA   |
|------------|--------|--------|--------------|
| `float32`  | 예    | 예    | 예          |
| `float16`  | 예    | 예    | 예          |
| `bfloat16` | 예    | 예    | 아니요           |
| `float64`  | 예    | 예    | 아니요           |
| `int8`     | 예    | 예    | 아니요           |
| `uint8`    | 예    | 예    | 아니요           |

**데이터 타입 선택하기:**

- 메모리 제약이 없다면 **`float32`로 시작하세요**
- 벡터가 수백만 개인 프로덕션 시스템에는 **`float16`을 사용하세요**(메모리 50% 절약, 최소한의 정밀도 손실)
- 특정 데이터 집합에서 재현율을 벤치마크한 후에만 **`int8`/`uint8`을 사용하세요**
- **SVS-VAMANA 사용자**: `float16` 또는 `float32`를 사용해야 합니다

**마이그레이터를 사용한 양자화:**

마이그레이션 마법사를 사용하여 기존 인덱스의 벡터 데이터 타입을 변경할 수 있습니다.

```bash
rvl migrate wizard --index my_index --url redis://localhost:6379
# Select "Update field" > choose vector field > change datatype
```

마이그레이터는 저장된 벡터를 새 정밀도로 자동으로 다시 인코딩합니다. 자세한 내용은 [인덱스 마이그레이션하기](../user_guide/how_to_guides/migrate-indexes.md)를 참고하세요.
생성된 마이그레이션 계획을 적용할 때는 `--backup-dir`을 전달하세요. 백업 디렉터리는 마이그레이션을 시작하기 전에 필요하며, 재개와 롤백을 위해 원본 벡터 바이트를 저장합니다.

## Redis 고유의 세부 사항

### 수정자 순서

Redis Search에는 필드 수정자의 순서에 대한 특정 요구 사항이 있습니다. RedisVL이 이를 자동으로 처리하지만, 알아 두면 유용합니다.

**표준 순서**: `INDEXEMPTY` → `INDEXMISSING` → `SORTABLE` → `UNF` → `NOINDEX`

원시 Redis 명령을 디버깅한다면 수정자가 이 순서로 나타나는지 확인하세요.

### 필드 타입 제한 사항

모든 속성이 모든 필드 타입에서 동작하는 것은 아닙니다.

| 속성        | 텍스트   | 태그   | 숫자   | 지리   | 벡터   |
|------------------|--------|-------|-----------|-------|----------|
| `sortable`       | ✓      | ✓     | ✓         | ✓     | ✗        |
| `no_index`       | ✓      | ✓     | ✓         | ✓     | ✗        |
| `index_missing`  | ✓      | ✓     | ✓         | ✓     | ✓        |
| `index_empty`    | ✓      | ✓     | ✗         | ✗     | ✗        |
| `unf`            | ✓      | ✗     | ✓         | ✗     | ✗        |
| `withsuffixtrie` | ✓      | ✓     | ✗         | ✗     | ✗        |

### 마이그레이션 지원

마이그레이션 마법사(`rvl migrate wizard`)는 기존 인덱스의 필드 속성 업데이트를 지원합니다. 아래 표는 어떤 속성을 마법사로 업데이트할 수 있고 어떤 속성은 스키마 패치를 수동으로 편집해야 하는지 보여 줍니다.

**마법사 프롬프트:**

| 속성              | 텍스트     | 태그    | 숫자   | 지리    | 벡터   |
|------------------------|----------|--------|-----------|--------|----------|
| `sortable`             | 마법사   | 마법사 | 마법사    | 마법사 | 해당 없음      |
| `index_missing`        | 마법사   | 마법사 | 마법사    | 마법사 | 해당 없음      |
| `index_empty`          | 마법사   | 마법사 | 해당 없음       | 해당 없음    | 해당 없음      |
| `no_index`             | 마법사   | 마법사 | 마법사    | 마법사 | 해당 없음      |
| `unf`                  | 마법사\* | 해당 없음    | 마법사\*  | 해당 없음    | 해당 없음      |
| `separator`            | 해당 없음      | 마법사 | 해당 없음       | 해당 없음    | 해당 없음      |
| `case_sensitive`       | 해당 없음      | 마법사 | 해당 없음       | 해당 없음    | 해당 없음      |
| `no_stem`              | 마법사   | 해당 없음    | 해당 없음       | 해당 없음    | 해당 없음      |
| `weight`               | 마법사   | 해당 없음    | 해당 없음       | 해당 없음    | 해당 없음      |
| `algorithm`            | 해당 없음      | 해당 없음    | 해당 없음       | 해당 없음    | 마법사   |
| `datatype`             | 해당 없음      | 해당 없음    | 해당 없음       | 해당 없음    | 마법사   |
| `distance_metric`      | 해당 없음      | 해당 없음    | 해당 없음       | 해당 없음    | 마법사   |
| `m`, `ef_construction` | 해당 없음      | 해당 없음    | 해당 없음       | 해당 없음    | 마법사   |

*\* `unf`는 `sortable`이 활성화된 경우에만 묻습니다.*

**수동 스키마 패치 필요:**

| 속성 | 참고 |
|------------------|-----------------------------------------------------------------|
| `withsuffixtrie` | 접미사/포함 검색 최적화 |
| `rerank`         | Flex 데이터베이스의 디스크 HNSW 필드에 대해 `true` 또는 `false`로 설정 |

*참고: 텍스트 필드의 경우 `phonetic_matcher`는 마법사에서 지원됩니다.*

필드에 `index_missing`을 추가하는 **수동 패치 예제**:

```yaml
# schema_patch.yaml
version: 1
changes:
  update_fields:
    - name: category
      attrs:
        index_missing: true
```

```bash
rvl migrate plan --index my_index --schema-patch schema_patch.yaml
```

### 중첩 필드의 JSON 경로

JSON 저장소를 사용할 때는 `path` 속성을 사용하여 중첩 필드를 인덱싱합니다.

```yaml
- name: author_name
  type: text
  path: $.metadata.author.name
  attrs:
    sortable: true
```

`name`은 쿼리에서 필드의 별칭이 되고, `path`는 데이터를 찾을 위치를 지정합니다.

## 전체 예제

```yaml
version: "0.1.0"
index:
  name: products
  prefix: product
  storage_type: json

fields:
  # Full-text searchable with high relevance
  - name: title
    type: text
    path: $.title
    attrs:
      weight: 2.0
      sortable: true

  # Exact-match categories
  - name: category
    type: tag
    path: $.category
    attrs:
      separator: "|"
      index_missing: true

  # Sortable price with range queries
  - name: price
    type: numeric
    path: $.price
    attrs:
      sortable: true

  # Store-only field for sorting
  - name: internal_rank
    type: numeric
    path: $.internal_rank
    attrs:
      sortable: true
      no_index: true

  # Vector embeddings
  - name: embedding
    type: vector
    path: $.embedding
    attrs:
      algorithm: hnsw
      dims: 768
      distance_metric: cosine

  # Location search
  - name: store_location
    type: geo
    path: $.location
```

**자세히 알아보기:** [스키마](https://redis.io/docs/latest/develop/ai/redisvl/concepts/../api/schema/)에서 모든 필드 타입과 속성에 대한 전체 API 레퍼런스를 제공합니다.
