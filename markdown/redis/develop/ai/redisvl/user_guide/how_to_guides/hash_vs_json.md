<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/hash_vs_json/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 저장소 타입 선택하기

Redis는 도메인별 애플리케이션에 맞출 수 있는 [다양한 데이터 구조](https://redis.com/redis-enterprise/data-structures/)를 제공합니다. 이 안내서에서는 [Hash](https://redis.io/docs/latest/develop/data-types/#hashes)와 [JSON](https://redis.io/docs/latest/develop/data-types/json/) 저장소 타입 모두에서 RedisVL을 사용하는 방법을 보여 주어 사용 사례에 맞는 방식을 선택하는 데 도움을 줍니다.

## 필수 조건

시작하기 전에 다음을 갖추었는지 확인하세요.

- RedisVL 설치: `pip install redisvl`
- 실행 중인 Redis 인스턴스([Redis 8+](https://redis.io/downloads/) 또는 [Redis Cloud](https://redis.io/cloud))

## 배울 내용

이 안내서를 마치면 다음을 할 수 있습니다.

- Hash와 JSON 저장소 타입의 차이점 이해하기
- Hash와 JSON 저장소 모두에 대한 스키마 정의하기
- 각 저장소 타입을 사용하여 데이터 로드하고 쿼리하기
- JSONPath 표현식을 사용하여 중첩된 JSON 필드에 접근하기
- 애플리케이션에 맞는 저장소 타입 선택하기

```python
# import necessary modules
import pickle

from redisvl.redis.utils import buffer_to_array
from redisvl.index import SearchIndex

# load in the example data and printing utils
data = pickle.load(open("hybrid_example_data.pkl", "rb"))
```

```python
from jupyterutils import result_print, table_print

table_print(data)
```

<table><tr><th>user</th><th>age</th><th>job</th><th>credit_score</th><th>office_location</th><th>user_embedding</th><th>last_updated</th></tr><tr><td>john</td><td>18</td><td>engineer</td><td>high</td><td>-122.4194,37.7749</td><td>b'\xcd\xcc\xcc=\xcd\xcc\xcc=\x00\x00\x00?'</td><td>1741627789</td></tr><tr><td>derrick</td><td>14</td><td>doctor</td><td>low</td><td>-122.4194,37.7749</td><td>b'\xcd\xcc\xcc=\xcd\xcc\xcc=\x00\x00\x00?'</td><td>1741627789</td></tr><tr><td>nancy</td><td>94</td><td>doctor</td><td>high</td><td>-122.4194,37.7749</td><td>b'333?\xcd\xcc\xcc=\x00\x00\x00?'</td><td>1710696589</td></tr><tr><td>tyler</td><td>100</td><td>engineer</td><td>high</td><td>-122.0839,37.3861</td><td>b'\xcd\xcc\xcc=\xcd\xcc\xcc>\x00\x00\x00?'</td><td>1742232589</td></tr><tr><td>tim</td><td>12</td><td>dermatologist</td><td>high</td><td>-122.0839,37.3861</td><td>b'\xcd\xcc\xcc>\xcd\xcc\xcc>\x00\x00\x00?'</td><td>1739644189</td></tr><tr><td>taimur</td><td>15</td><td>CEO</td><td>low</td><td>-122.0839,37.3861</td><td>b'\x9a\x99\x19?\xcd\xcc\xcc=\x00\x00\x00?'</td><td>1742232589</td></tr><tr><td>joe</td><td>35</td><td>dentist</td><td>medium</td><td>-122.0839,37.3861</td><td>b'fff?fff?\xcd\xcc\xcc='</td><td>1742232589</td></tr></table>

## Hash와 JSON: 선택하는 방법

두 저장소 옵션은 서로 다른 기능과 절충점을 제공합니다. 이 절에서는 샘플 데이터 집합을 살펴보며 각 옵션을 언제 어떻게 사용하는지 설명합니다.

### Hash로 작업하기

Redis의 Hash는 필드-값 쌍의 단순한 모음입니다. 여러 "행"이 들어 있는 변경 가능한 단일 수준 딕셔너리라고 생각하면 됩니다.

```python
{
    "model": "Deimos",
    "brand": "Ergonom",
    "type": "Enduro bikes",
    "price": 4972,
}
```

Hash는 다음과 같은 특징이 있는 사용 사례에 가장 적합합니다.

- 성능(속도)과 저장 공간(메모리 소비)이 가장 중요한 관심사인 경우
- 데이터를 쉽게 정규화하고 단일 수준 딕셔너리로 모델링할 수 있는 경우

일반적으로 Hash를 기본으로 권장합니다.

```python
# define the hash index schema
hash_schema = {
    "index": {
        "name": "user-hash",
        "prefix": "user-hash-docs",
        "storage_type": "hash", # default setting -- HASH
    },
    "fields": [
        {"name": "user", "type": "tag"},
        {"name": "credit_score", "type": "tag"},
        {"name": "job", "type": "text"},
        {"name": "age", "type": "numeric"},
        {"name": "office_location", "type": "geo"},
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
    ],
}
```

```python
# construct a search index from the hash schema
hindex = SearchIndex.from_dict(hash_schema, redis_url="redis://localhost:6379")

# create the index (no data yet)
hindex.create(overwrite=True)
```

```python
# show the underlying storage type
hindex.storage_type
```

```
<StorageType.HASH: 'hash'>
```

#### 바이트 문자열로 된 벡터

Redis에서 Hash로 작업할 때 한 가지 주의할 점은 (효율적인 저장, 인덱싱, 처리를 위해) 모든 벡터화된 데이터를 바이트 문자열로 전달해야 한다는 것입니다. 아래에서 그 예를 볼 수 있습니다.

```python
# show a single entry from the data that will be loaded
data[0]
```

```
{'user': 'john',
 'age': 18,
 'job': 'engineer',
 'credit_score': 'high',
 'office_location': '-122.4194,37.7749',
 'user_embedding': b'\xcd\xcc\xcc=\xcd\xcc\xcc=\x00\x00\x00?',
 'last_updated': 1741627789}
```

```python
# load hash data
keys = hindex.load(data)
```

```python
!rvl stats -i user-hash
```

```
Statistics:
╭─────────────────────────────┬────────────╮
│ Stat Key                    │ Value      │
├─────────────────────────────┼────────────┤
│ num_docs                    │ 7          │
│ num_terms                   │ 6          │
│ max_doc_id                  │ 7          │
│ num_records                 │ 44         │
│ percent_indexed             │ 1          │
│ hash_indexing_failures      │ 0          │
│ number_of_uses              │ 1          │
│ bytes_per_record_avg        │ 39.0681800 │
│ doc_table_size_mb           │ 0.00837230 │
│ inverted_sz_mb              │ 0.00163936 │
│ key_table_size_mb           │ 3.50952148 │
│ offset_bits_per_record_avg  │ 8          │
│ offset_vectors_sz_mb        │ 8.58306884 │
│ offsets_per_term_avg        │ 0.20454545 │
│ records_per_doc_avg         │ 6.28571414 │
│ sortable_values_size_mb     │ 0          │
│ total_indexing_time         │ 0.55204    │
│ total_inverted_index_blocks │ 18         │
│ vector_index_sz_mb          │ 0.02820587 │
╰─────────────────────────────┴────────────╯
```

#### 쿼리 수행하기

인덱스를 만들고 데이터를 올바른 형식으로 로드하면 RedisVL로 인덱스에 대해 쿼리를 실행할 수 있습니다.

```python
from redisvl.query import VectorQuery
from redisvl.query.filter import Tag, Text, Num

t = (Tag("credit_score") == "high") & (Text("job") % "enginee*") & (Num("age") > 17)  # codespell:ignore enginee

v = VectorQuery(
    vector=[0.1, 0.1, 0.5],
    vector_field_name="user_embedding",
    return_fields=["user", "credit_score", "age", "job", "office_location"],
    filter_expression=t
)

results = hindex.query(v)
result_print(results)

```

<table><tr><th>vector_distance</th><th>user</th><th>credit_score</th><th>age</th><th>job</th><th>office_location</th></tr><tr><td>0</td><td>john</td><td>high</td><td>18</td><td>engineer</td><td>-122.4194,37.7749</td></tr><tr><td>0.109129190445</td><td>tyler</td><td>high</td><td>100</td><td>engineer</td><td>-122.0839,37.3861</td></tr></table>

```python
# clean up
hindex.delete()

```

### JSON으로 작업하기

JSON은 다음과 같은 특징이 있는 사용 사례에 가장 적합합니다.

- 사용 편의성과 데이터 모델의 유연성이 가장 중요한 관심사인 경우
- 애플리케이션 데이터가 이미 네이티브 JSON인 경우
- 다른 문서 저장소/db 솔루션을 대체하는 경우

```python
# define the json index schema
json_schema = {
    "index": {
        "name": "user-json",
        "prefix": "user-json-docs",
        "storage_type": "json", # JSON storage type
    },
    "fields": [
        {"name": "user", "type": "tag"},
        {"name": "credit_score", "type": "tag"},
        {"name": "job", "type": "text"},
        {"name": "age", "type": "numeric"},
        {"name": "office_location", "type": "geo"},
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
    ],
}
```

```python
# construct a search index from the json schema
jindex = SearchIndex.from_dict(json_schema, redis_url="redis://localhost:6379")

# create the index (no data yet)
jindex.create(overwrite=True)
```

#### float 배열로 된 벡터

JSON에 저장하는 벡터화된 데이터는 float로 된 순수한 배열(Python 목록)이어야 합니다. 다음 코드는 이 형식을 사용하도록 샘플 데이터를 수정합니다.

```python
json_data = data.copy()

for d in json_data:
    d['user_embedding'] = buffer_to_array(d['user_embedding'], dtype='float32')
```

```python
# inspect a single JSON record
json_data[0]
```

```
{'user': 'john',
 'age': 18,
 'job': 'engineer',
 'credit_score': 'high',
 'office_location': '-122.4194,37.7749',
 'user_embedding': [0.10000000149011612, 0.10000000149011612, 0.5],
 'last_updated': 1741627789}
```

```python
keys = jindex.load(json_data)
```

```python
# we can now run the exact same query as above
result_print(jindex.query(v))
```

<table><tr><th>vector_distance</th><th>user</th><th>credit_score</th><th>age</th><th>job</th><th>office_location</th></tr><tr><td>0</td><td>john</td><td>high</td><td>18</td><td>engineer</td><td>-122.4194,37.7749</td></tr><tr><td>0.109129190445</td><td>tyler</td><td>high</td><td>100</td><td>engineer</td><td>-122.0839,37.3861</td></tr></table>

## 정리

```python
jindex.delete()
```

## JSON의 중첩 데이터로 작업하기

Redis는 네이티브 **JSON** 객체도 지원합니다. 이는 여러 수준의 (중첩된) 객체일 수 있으며, 하위 요소를 업데이트하고 가져오기 위한 JSONPath를 완전히 지원합니다.

```json
{
    "name": "Specialized Stump jumper",
    "metadata": {
        "model": "Stumpjumper",
        "brand": "Specialized",
        "type": "Enduro bikes",
        "price": 3000
    },
}
```

### 완전한 JSON Path 지원

Redis는 JSON path를 완전히 지원하므로, 인덱스 스키마를 만들 때 객체 안에서 데이터가 있는 위치를 가리키는 `path`와 원하는 `name`을 함께 사용하여 요소를 경로로 인덱싱하고 선택해야 합니다.

기본적으로 JSON 필드 스키마에 경로가 제공되지 않으면 RedisVL은 경로를 `$.{name}`으로 가정합니다. 중첩되어 있으면 경로를 `$.object.attribute`로 제공하세요

### 예를 들면 다음과 같습니다.

```python
from redisvl.utils.vectorize import HFTextVectorizer

emb_model = HFTextVectorizer()

bike_data = [
    {
        "name": "Specialized Stump jumper",
        "metadata": {
            "model": "Stumpjumper",
            "brand": "Specialized",
            "type": "Enduro bikes",
            "price": 3000
        },
        "description": "The Specialized Stumpjumper is a versatile enduro bike that dominates both climbs and descents. Features a FACT 11m carbon fiber frame, FOX FLOAT suspension with 160mm travel, and SRAM X01 Eagle drivetrain. The asymmetric frame design and internal storage compartment make it a practical choice for all-day adventures."
    },
    {
        "name": "bike_2",
        "metadata": {
            "model": "Slash",
            "brand": "Trek",
            "type": "Enduro bikes",
            "price": 5000
        },
        "description": "Trek's Slash is built for aggressive enduro riding and racing. Featuring Trek's Alpha Aluminum frame with RE:aktiv suspension technology, 160mm travel, and Knock Block frame protection. Equipped with Bontrager components and a Shimano XT drivetrain, this bike excels on technical trails and enduro race courses."
    }
]

bike_data = [{**d, "bike_embedding": emb_model.embed(d["description"])} for d in bike_data]

bike_schema = {
    "index": {
        "name": "bike-json",
        "prefix": "bike-json",
        "storage_type": "json", # JSON storage type
    },
    "fields": [
        {
            "name": "model",
            "type": "tag",
            "path": "$.metadata.model" # note the '$'
        },
        {
            "name": "brand",
            "type": "tag",
            "path": "$.metadata.brand"
        },
        {
            "name": "price",
            "type": "numeric",
            "path": "$.metadata.price"
        },
        {
            "name": "bike_embedding",
            "type": "vector",
            "attrs": {
                "dims": len(bike_data[0]["bike_embedding"]),
                "distance_metric": "cosine",
                "algorithm": "flat",
                "datatype": "float32"
            }

        }
    ],
}
```

```python
# construct a search index from the json schema
bike_index = SearchIndex.from_dict(bike_schema, redis_url="redis://localhost:6379")

# create the index (no data yet)
bike_index.create(overwrite=True)
```

```python
bike_index.load(bike_data)
```

```
['bike-json:01KHKJ5WW3DJE0X6E85GG27V0X',
 'bike-json:01KHKJ5WW3DJE0X6E85GG27V0Y']
```

```python
from redisvl.query import VectorQuery

vec = emb_model.embed("I'd like a bike for aggressive riding")

v = VectorQuery(
    vector=vec,
    vector_field_name="bike_embedding",
    return_fields=[
        "brand",
        "name",
        "$.metadata.type"
    ]
)

results = bike_index.query(v)
```

**참고:** 예제에서 볼 수 있듯이 인덱싱되지 않은 필드를 json 객체에서 가져오려면 `$.metadata.type`처럼 전체 경로도 제공해야 합니다.

```python
results
```

```
[{'id': 'bike-json:01KHKJ5WW3DJE0X6E85GG27V0Y',
  'vector_distance': '0.519988954067',
  'brand': 'Trek',
  '$.metadata.type': 'Enduro bikes'},
 {'id': 'bike-json:01KHKJ5WW3DJE0X6E85GG27V0X',
  'vector_distance': '0.65762424469',
  'brand': 'Specialized',
  '$.metadata.type': 'Enduro bikes'}]
```

## 다음 단계

이제 Hash와 JSON 저장소의 차이를 이해했으므로 다음 관련 안내서를 살펴보세요.

- [시작하기](../getting_started.md) - RedisVL 인덱스와 쿼리의 기초 알아보기
- [데이터 쿼리하고 필터링하기](complex_filtering.md) - 필터를 적용하여 검색 결과 좁히기
- [고급 쿼리 타입 사용하기](advanced_queries.md) - TextQuery, HybridQuery 등 살펴보기

```python
# Cleanup
bike_index.delete()
```
