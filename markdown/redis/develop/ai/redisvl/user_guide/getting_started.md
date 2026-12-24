<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/getting_started/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 시작하기

RedisVL은 Redis로 AI 애플리케이션을 만들기 위한, CLI가 통합된 Python 라이브러리입니다. 이 안내서에서는 다음과 같은 핵심 워크플로를 다룹니다.

1. `IndexSchema` 정의하기
2. 샘플 데이터 집합 준비하기
3. `SearchIndex` 만들기
4. `rvl` CLI 사용하기
5. Redis에 데이터 로드하기
6. 레코드 가져오고 관리하기
7. 벡터 검색 실행하기
8. 인덱스 업데이트하기

## 필수 조건

시작하기 전에 다음을 갖추었는지 확인하세요.

- RedisVL 설치: `pip install redisvl`
- 실행 중인 Redis 인스턴스([Redis 8+](https://redis.io/downloads/) 또는 [Redis Cloud](https://redis.io/cloud))

## 배울 내용

이 안내서를 마치면 다음을 할 수 있습니다.

- Python 딕셔너리나 YAML 파일을 사용하여 인덱스 스키마 만들기
- `SearchIndex` 객체를 만들고 관리하기
- 인덱스 관리에 `rvl` CLI 사용하기
- 데이터를 로드하고 벡터 유사도 검색 실행하기
- 개별 레코드를 가져오고 인덱스의 모든 키 나열하기
- 키 또는 문서 ID로 특정 레코드 삭제하기
- 애플리케이션이 발전함에 따라 인덱스 스키마 업데이트하기

## `IndexSchema` 정의하기

`IndexSchema`는 Redis로 검색할 수 있게 하는 중요한 **인덱스 구성**과
**필드 정의**를 유지합니다. 사용하기 쉽도록 스키마를 python 딕셔너리나
yaml 파일로 구성할 수 있습니다.

### 스키마 생성 예제

`job`, `age`, `credit_score`와 3차원 `user_embedding` 벡터를 포함한
사용자 정보가 있는 데이터 집합을 생각해 보세요.

이 데이터 집합에 사용할 Redis 인덱스 이름과 키 접두사도 정해야
합니다. 다음은 YAML과 Dict 형식의 스키마 정의 예제입니다.

**YAML 정의:**

```yaml
version: '0.1.0'

index:
  name: user_simple
  prefix: user_simple_docs

fields:
    - name: user
      type: tag
    - name: credit_score
      type: tag
    - name: job
      type: text
    - name: age
      type: numeric
    - name: user_embedding
      type: vector
      attrs:
        algorithm: flat
        dims: 3
        distance_metric: cosine
        datatype: float32
```

RedisVL에서 사용할 수 있도록 이를 `schema.yaml` 같은 로컬 파일에 저장합니다.

**Python 딕셔너리:**

```python
schema = {
    "index": {
        "name": "user_simple",
        "prefix": "user_simple_docs",
    },
    "fields": [
        {"name": "user", "type": "tag"},
        {"name": "credit_score", "type": "tag"},
        {"name": "job", "type": "text"},
        {"name": "age", "type": "numeric"},
        {
            "name": "user_embedding",
            "type": "vector",
            "attrs": {
                "dims": 3,
                "distance_metric": "cosine",
                "algorithm": "flat",
                "datatype": "float32"
            }
        }
    ]
}
```

## 샘플 데이터 집합 준비하기

아래에서 `user`, `job`, `age`, `credit_score`, `user_embedding` 필드가 있는
모의 데이터 집합을 만듭니다. `user_embedding` 벡터는 설명을 위한
합성 예제입니다.

실제 임베딩을 만드는 방법에 대한 자세한 내용은 이
[글](https://mlops.community/vector-similarity-search-from-basics-to-production/)을 참고하세요.

```python
import numpy as np

data = [
    {
        'user': 'john',
        'age': 1,
        'job': 'engineer',
        'credit_score': 'high',
        'user_embedding': np.array([0.1, 0.1, 0.5], dtype=np.float32).tobytes()
    },
    {
        'user': 'mary',
        'age': 2,
        'job': 'doctor',
        'credit_score': 'low',
        'user_embedding': np.array([0.1, 0.1, 0.5], dtype=np.float32).tobytes()
    },
    {
        'user': 'joe',
        'age': 3,
        'job': 'dentist',
        'credit_score': 'medium',
        'user_embedding': np.array([0.9, 0.9, 0.1], dtype=np.float32).tobytes()
    }
]
```

`user_embedding` 벡터는 NumPy의 `.tobytes()` 메서드를 사용하여 바이트로 변환합니다.

## `SearchIndex` 만들기

스키마와 샘플 데이터 집합이 준비되면 `SearchIndex`를 만듭니다.

### 자체 Redis 연결 인스턴스 사용하기

이는 연결 인스턴스에 사용자 정의 설정이 있거나 애플리케이션이 연결 풀을 공유하는 시나리오에 이상적입니다.

```python
from redisvl.index import SearchIndex
from redis import Redis

client = Redis.from_url("redis://localhost:6379")
index = SearchIndex.from_dict(schema, redis_client=client, validate_on_load=True)
```

### 인덱스가 연결 인스턴스를 관리하게 하기

이는 간단한 경우에 이상적입니다.

```python
index = SearchIndex.from_dict(schema, redis_url="redis://localhost:6379", validate_on_load=True)

# If you don't specify a client or Redis URL, the index will attempt to
# connect to Redis at the default address "redis://localhost:6379".
```

### 인덱스 만들기

이제 Redis에 연결되었으므로 create 명령을 실행해야 합니다.

```python
index.create(overwrite=True)
```

이 시점에는 인덱스에 항목이 없다는 점에 유의하세요. 데이터 로드는 다음에 이어집니다.

## `rvl` CLI로 살펴보기

`rvl` CLI를 사용하여 만든 인덱스와 필드를 살펴봅니다.

```python
!rvl index info -i user_simple
```

```
Index Information:
╭──────────────────────┬──────────────────────┬──────────────────────┬──────────────────────┬──────────────────────╮
│ Index Name           │ Storage Type         │ Prefixes             │ Index Options        │ Indexing             │
├──────────────────────┼──────────────────────┼──────────────────────┼──────────────────────┼──────────────────────┤
| user_simple          | HASH                 | ['user_simple_docs'] | []                   | 0                    |
╰──────────────────────┴──────────────────────┴──────────────────────┴──────────────────────┴──────────────────────╯
Index Fields:
╭─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────╮
│ Name            │ Attribute       │ Type            │ Field Option    │ Option Value    │ Field Option    │ Option Value    │ Field Option    │ Option Value    │ Field Option    │ Option Value    │
├─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┤
│ user            │ user            │ TAG             │ SEPARATOR       │ ,               │                 │                 │                 │                 │                 │                 │
│ credit_score    │ credit_score    │ TAG             │ SEPARATOR       │ ,               │                 │                 │                 │                 │                 │                 │
│ job             │ job             │ TEXT            │ WEIGHT          │ 1               │                 │                 │                 │                 │                 │                 │
│ age             │ age             │ NUMERIC         │                 │                 │                 │                 │                 │                 │                 │                 │
│ user_embedding  │ user_embedding  │ VECTOR          │ algorithm       │ FLAT            │ data_type       │ FLOAT32         │ dim             │ 3               │ distance_metric │ COSINE          │
╰─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────╯
```

## `SearchIndex`에 데이터 로드하기

샘플 데이터 집합을 Redis에 로드합니다.

### 로드할 때 데이터 항목 검증하기

RedisVL은 내부적으로 pydantic 검증을 사용하여 로드된 데이터가 유효하고 스키마에 맞는지 확인합니다. 이 설정은 선택 사항이며 `SearchIndex` 클래스에서 구성할 수 있습니다.

```python
keys = index.load(data)

print(keys)
```

```
['user_simple_docs:01KHKHQYX95EDQN18FG8FRMRQ5', 'user_simple_docs:01KHKHQYXC97WY4ACG1V01GEPC', 'user_simple_docs:01KHKHQYXC97WY4ACG1V01GEPD']
```

기본적으로 `load`는 인덱스 키 `prefix`와 임의의 ULID를 조합하여 고유한 Redis 키를 만듭니다. 키를 직접 제공하거나 로드할 때 지정된 `id_field`를 가리켜 키를 사용자 정의할 수도 있습니다.

### 잘못된 데이터 로드하기

`SearchIndex` 클래스에서 `validate_on_load`가 true로 설정되어 있으면 `SchemaValidationError`가 발생합니다.

```python
# NBVAL_SKIP

try:
    keys = index.load([{"user_embedding": True}])
except Exception as e:
    print(str(e))
```

```
Schema validation failed for object at index 0. Field 'user_embedding' expects bytes (vector data), but got boolean value 'True'. If this should be a vector field, provide a list of numbers or bytes. If this should be a different field type, check your schema definition.
Object data: {
  "user_embedding": true
}
Hint: Check that your data types match the schema field definitions. Use index.schema.fields to view expected field types.
```

### 새 데이터로 인덱스 업서트하기

`load` 메서드를 다시 사용하여 데이터를 업서트합니다.

```python
# Add more data
new_data = [{
    'user': 'tyler',
    'age': 9,
    'job': 'engineer',
    'credit_score': 'high',
    'user_embedding': np.array([0.1, 0.3, 0.5], dtype=np.float32).tobytes()
}]
keys = index.load(new_data)

print(keys)
```

```
['user_simple_docs:01KHKHR37CD6143DNQ41G3ADNA']
```

## 레코드 가져오고 관리하기

RedisVL은 인덱스의 개별 레코드를 가져오고 관리하는 여러 메서드를 제공합니다.

### ID로 레코드 가져오기

ID를 알고 있을 때 `fetch()`를 사용하여 단일 레코드를 가져옵니다. ID는 로드 중에 (`id_field`를 통해) 제공한 고유 식별자이거나 자동 생성된 ULID입니다.

```python
# Fetch a record by its ID (e.g., the user field value if used as id_field)
# First, let's reload data with a specific id_field
index.load(data, id_field="user")

# Now fetch by the user ID
record = index.fetch("john")
print(record)
```

`key()` 메서드를 사용하여 ID로 전체 Redis 키를 구성할 수도 있습니다.

```python
# Get the full Redis key for a given ID
full_key = index.key("john")
print(f"Full Redis key: {full_key}")
```

<table><tr><th>vector_distance</th><th>user</th><th>age</th><th>job</th><th>credit_score</th></tr><tr><td>0</td><td>john</td><td>1</td><td>engineer</td><td>high</td></tr><tr><td>0</td><td>mary</td><td>2</td><td>doctor</td><td>low</td></tr><tr><td>0.0566298961639</td><td>tyler</td><td>9</td><td>engineer</td><td>high</td></tr></table>

### 인덱스의 모든 키 나열하기

인덱스의 모든 키를 열거하려면 `FilterQuery`와 함께 `paginate()`를 사용합니다. 이는 배치 처리나 데이터 감사에 유용합니다.

```python
from redisvl.query import FilterQuery
from redisvl.query.filter import FilterExpression

# Create a query that matches all documents
query = FilterQuery(
    filter_expression=FilterExpression("*"),
    return_fields=["user", "age", "job"]
)

# Paginate through all results
for batch in index.paginate(query, page_size=10):
    for doc in batch:
        print(f"Key: {doc['id']}, User: {doc['user']}")
```

### 특정 레코드 삭제하기

전체 Redis 키로 특정 레코드를 제거하려면 `drop_keys()`를, 문서 ID로 제거하려면 `drop_documents()`를 사용합니다.

```python
# Delete by full Redis key
full_key = index.key("john")
deleted_count = index.drop_keys(full_key)
print(f"Deleted {deleted_count} record(s) by key")

# Delete multiple keys at once
# index.drop_keys(["key1", "key2", "key3"])
```

```python
# Delete by document ID (without the prefix)
deleted_count = index.drop_documents("mary")
print(f"Deleted {deleted_count} record(s) by document ID")

# Delete multiple documents at once
# index.drop_documents(["id1", "id2", "id3"])
```

**참고:** `drop_keys()`는 (접두사를 포함한) 전체 Redis 키를 기대하고, `drop_documents()`는 문서 ID만 기대합니다.

## `VectorQuery` 객체 만들기

다음으로 새로 채운 인덱스에 대한 벡터 쿼리 객체를 만듭니다. 이 예제에서는 벡터 유사도의 동작 방식을 보여 주기 위해 간단한 벡터를 사용합니다. 프로덕션의 벡터는 3개의 float보다 훨씬 클 가능성이 높으며, 머신러닝 모델(예: Huggingface sentence transformers)이나 임베딩 API(Cohere, OpenAI)가 필요한 경우가 많습니다. `redisvl`은 벡터를 만드는 데 도움이 되는 [벡터라이저](how_to_guides/vectorizers.md#openai) 집합을 제공합니다.

```python
from redisvl.query import VectorQuery
from jupyterutils import result_print

query = VectorQuery(
    vector=[0.1, 0.1, 0.5],
    vector_field_name="user_embedding",
    return_fields=["user", "age", "job", "credit_score", "vector_distance"],
    num_results=3
)
```

<table><tr><th>vector_distance</th><th>user</th><th>age</th><th>job</th><th>credit_score</th></tr><tr><td>0</td><td>john</td><td>1</td><td>engineer</td><td>high</td></tr><tr><td>0</td><td>mary</td><td>2</td><td>doctor</td><td>low</td></tr><tr><td>0.0566298961639</td><td>tyler</td><td>9</td><td>engineer</td><td>high</td></tr></table>

**참고:** HNSW 및 SVS-VAMANA 인덱스의 경우 런타임 매개변수를 사용하여 검색 성능을 튜닝할 수 있습니다.

```python
# Example with HNSW runtime parameters
query = VectorQuery(
    vector=[0.1, 0.1, 0.5],
    vector_field_name="user_embedding",
    return_fields=["user", "age", "job"],
    num_results=3,
    ef_runtime=50  # Higher for better recall (HNSW only)
)
```

런타임 매개변수에 대한 자세한 내용은 [SVS-VAMANA 안내서](how_to_guides/svs_vamana.md)와 [고급 쿼리 안내서](how_to_guides/advanced_queries.md)를 참고하세요.

### 쿼리 실행하기

위에서 정의한 `VectorQuery` 객체로 `query` 메서드를 사용하여 `SearchIndex`에 대해 쿼리를 실행할 수 있습니다.

```python
results = index.query(query)
result_print(results)
```

## 비동기 Redis 클라이언트 사용하기

`AsyncSearchIndex` 클래스와 비동기 Redis python 클라이언트를 함께 사용하면 쿼리, 인덱스 생성, 데이터 로드를 비동기적으로 수행할 수 있습니다. 이는
프로덕션과 비슷한 환경에서 `redisvl`로 작업할 때 권장하는 방법입니다.

```python
from redisvl.index import AsyncSearchIndex
from redis.asyncio import Redis

client = Redis.from_url("redis://localhost:6379")
index = AsyncSearchIndex.from_dict(schema, redis_client=client)
```

```
4
```

```python
# execute the vector query async
results = await index.query(query)
result_print(results)
```

```
True
```

## 스키마 업데이트하기

일부 시나리오에서는 인덱스 스키마를 업데이트하는 것이 합리적입니다. Redis와 `redisvl`에서는 인덱스 구성을 변경하거나 업데이트하는 동안 Redis가 기반 데이터를 제자리에 유지할 수 있으므로 쉽게 할 수 있습니다.

이 시나리오에서는 이 데이터를 2가지 방식으로 다시 인덱싱하고 싶다고 가정해 보겠습니다.

- `job` 필드에 `Text` 대신 `Tag` 타입 사용하기
- `user_embedding` 필드에 `flat` 벡터 인덱스 대신 `hnsw` 벡터 인덱스 사용하기

```python
# Modify this schema to have what we want
index.schema.remove_field("job")
index.schema.remove_field("user_embedding")
index.schema.add_fields([
    {"name": "job", "type": "tag"},
    {
        "name": "user_embedding",
        "type": "vector",
        "attrs": {
            "dims": 3,
            "distance_metric": "cosine",
            "algorithm": "hnsw",
            "datatype": "float32"
        }
    }
])
```

```python
# Run the index update but keep underlying data in place
await index.create(overwrite=True, drop=False)
```

```python
# Execute the vector query async
results = await index.query(query)
result_print(results)
```

## 인덱스 통계 확인하기

`rvl` CLI를 사용하여 인덱스의 통계를 확인합니다.

```python
!rvl stats -i user_simple
```

## 다음 단계

이제 RedisVL의 기초를 이해했으므로 다음 관련 안내서를 살펴보세요.

- [데이터 쿼리하고 필터링하기](how_to_guides/complex_filtering.md) - 태그, 숫자, 텍스트, 지리 필터를 사용한 고급 필터링 알아보기
- [벡터라이저로 임베딩 만들기](how_to_guides/vectorizers.md) - OpenAI, HuggingFace, Cohere 등을 사용하여 임베딩 생성하기
- [저장소 타입 선택하기](how_to_guides/hash_vs_json.md) - Hash와 JSON 저장소를 각각 언제 사용할지 이해하기

## 정리

`.clear()`를 사용하면 향후 삽입을 위해 인덱스를 그대로 두면서 인덱스와 연결된 모든 데이터를 Redis에서 비웁니다.

`.delete()`를 사용하면 인덱스와 기반 데이터를 모두 제거합니다.

```python
# Clear all data from Redis associated with the index
await index.clear()
```

```python
# But the index is still in place
await index.exists()
```

```python
# Remove / delete the index in its entirety
await index.delete()
```
