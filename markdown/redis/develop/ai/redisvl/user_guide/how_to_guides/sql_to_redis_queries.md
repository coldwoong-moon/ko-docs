<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/sql_to_redis_queries/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis용 SQL 쿼리 작성하기

Redis는 SQL을 네이티브로 지원하지 않지만, RedisVL은 SQL과 비슷한 쿼리를 Redis 쿼리로 변환하는 `SQLQuery` 클래스를 제공합니다.

`SQLQuery` 클래스는 [`sql-redis`](https://pypi.org/project/sql-redis/) 패키지를 감쌉니다. 이 패키지는 기본으로 설치되지 않으므로 다음과 같이 설치합니다.

```bash
pip install redisvl[sql-redis]
```

## 필수 조건

시작하기 전에 다음을 갖추었는지 확인하세요.

- SQL 지원을 포함한 RedisVL 설치: `pip install redisvl[sql-redis]`
- 실행 중인 Redis 인스턴스([Redis 8+](https://redis.io/downloads/) 또는 [Redis Cloud](https://redis.io/cloud))

## 배울 내용

이 안내서를 마치면 다음을 할 수 있습니다.

- `SQLQuery`를 사용하여 Redis용 SQL 유사 쿼리 작성하기
- SELECT, WHERE, ORDER BY 절을 Redis 쿼리로 변환하기
- SQL 쿼리와 벡터 검색 결합하기
- 집계 함수와 그룹화 사용하기
- `geo_distance()`로 지리 데이터 쿼리하기
- `YEAR()`, `MONTH()`, `DATE_FORMAT()`으로 날짜/시간 데이터 필터링하고 추출하기

## 목차

1. [스키마 정의하기](#define-the-schema)
2. [샘플 데이터 집합 만들기](#create-sample-dataset)
3. [SearchIndex 만들기](#create-a-searchindex)
4. [데이터 로드하기](#load-data)
5. [SQL 쿼리 작성하기](#write-sql-queries)
6. [쿼리 타입](#query-types)

    - [텍스트 검색](#text-searches)
    - [집계](#aggregations)
    - [벡터 검색](#vector-search)
    - [지리 쿼리](#geographic-queries)
    - [날짜 및 날짜/시간 쿼리](#date-and-datetime-queries)

7. [비동기 지원](#async-support)
8. [추가 쿼리 예제](#additional-query-examples)
9. [정리](#cleanup)

## 스키마 정의하기

```python
from redisvl.utils.vectorize import HFTextVectorizer

hf = HFTextVectorizer()

schema = {
    "index": {
        "name": "user_simple",
        "prefix": "user_simple_docs",
        "storage_type": "json",
    },
    "fields": [
        {"name": "user", "type": "tag"},
        {"name": "region", "type": "tag"},
        {"name": "job", "type": "tag"},
        {"name": "job_description", "type": "text"},
        {"name": "age", "type": "numeric"},
        {"name": "office_location", "type": "geo"},
        {
            "name": "job_embedding",
            "type": "vector",
            "attrs": {
                "dims": len(hf.embed("get embed length")),
                "distance_metric": "cosine",
                "algorithm": "flat",
                "datatype": "float32"
            }
        }
    ]
}
```

```
/Users/robert.shelton/Documents/redis-vl-python/.venv/lib/python3.11/site-packages/tqdm/auto.py:21: TqdmWarning: IProgress not found. Please update jupyter and ipywidgets. See https://ipywidgets.readthedocs.io/en/stable/user_install.html
  from .autonotebook import tqdm as notebook_tqdm
```

## 샘플 데이터 집합 만들기

```python
# Office locations use "longitude,latitude" format (lon,lat - Redis convention)
# San Francisco: -122.4194, 37.7749
# Chicago: -87.6298, 41.8781
# New York: -73.9857, 40.7580
data = [
    {
        'user': 'john',
        'age': 34,
        'job': 'software engineer',
        'region': 'us-west',
        'job_description': 'Designs, develops, and maintains software applications and systems.',
        'office_location': '-122.4194,37.7749'  # San Francisco
    },
    {
        'user': 'bill',
        'age': 54,
        'job': 'engineer',
        'region': 'us-central',
        'job_description': 'Applies scientific and mathematical principles to solve technical problems.',
        'office_location': '-87.6298,41.8781'  # Chicago
    },
    {
        'user': 'mary',
        'age': 24,
        'job': 'doctor',
        'region': 'us-central',
        'job_description': 'Diagnoses and treats illnesses, injuries, and other medical conditions in the healthcare field.',
        'office_location': '-87.6298,41.8781'  # Chicago
    },
    {
        'user': 'joe',
        'age': 27,
        'job': 'dentist',
        'region': 'us-east',
        'job_description': 'Provides oral healthcare including diagnosing and treating teeth and gum issues.',
        'office_location': '-73.9857,40.7580'  # New York
    },
    {
        'user': 'stacy',
        'age': 61,
        'job': 'project manager',
        'region': 'us-west',
        'job_description': 'Plans, organizes, and oversees projects from inception to completion.',
        'office_location': '-122.4194,37.7749'  # San Francisco
    }
]

data = [
    {  
        **d,
        "job_embedding": hf.embed(f"{d['job_description']=} {d['job']=}"),
    } 
    for d in data
]
```

## SearchIndex 만들기

스키마와 샘플 데이터 집합이 준비되면 `SearchIndex`를 만듭니다.

### 자체 Redis 연결 인스턴스 사용하기

이는 연결 인스턴스에 사용자 정의 설정이 있거나 애플리케이션이 연결 풀을 공유하는 시나리오에 이상적입니다.

```python
from redisvl.index import SearchIndex
from redis import Redis

client = Redis.from_url("redis://localhost:6379")
index = SearchIndex.from_dict(schema, redis_client=client)
```

### 인덱스가 연결 인스턴스를 관리하게 하기

이는 간단한 경우에 이상적입니다.

```python
index = SearchIndex.from_dict(schema, redis_url="redis://localhost:6379", validate_on_load=True)
```

### 인덱스 만들기

이제 Redis에 연결되었으므로 create 명령을 실행해야 합니다.

```python
index.create(overwrite=True, drop=True)
```

## 데이터 로드하기

샘플 데이터 집합을 Redis에 로드합니다.

### 로드할 때 데이터 항목 검증하기

RedisVL은 내부적으로 pydantic 검증을 사용하여 로드된 데이터가 유효하고 스키마에 맞는지 확인합니다. 이 설정은 선택 사항이며 `SearchIndex` 클래스에서 `validate_on_load=True`로 구성할 수 있습니다.

```python
keys = index.load(data)

print(keys)
```

```
['user_simple_docs:01KN7Y4J630537VY4Y5D9EZMYX', 'user_simple_docs:01KN7Y4J630537VY4Y5D9EZMYY', 'user_simple_docs:01KN7Y4J630537VY4Y5D9EZMYZ', 'user_simple_docs:01KN7Y4J630537VY4Y5D9EZMZ0', 'user_simple_docs:01KN7Y4J630537VY4Y5D9EZMZ1']
```

## SQL 쿼리 작성하기

먼저 아래와 같은 간단한 select 문을 테스트해 보겠습니다.

```python
from redisvl.query import SQLQuery

sql_str = """
    SELECT user, region, job, age
    FROM user_simple
    WHERE age > 17
    """

# Optional sql_redis_options are passed through to sql-redis.
# schema_cache_strategy balances startup cost vs repeated-query speed:
# use "lazy" (default) to load schemas on demand, or "load_all"
# to preload schemas up front for broader repeated-query workloads.
sql_query = SQLQuery(
    sql_str, sql_redis_options={"schema_cache_strategy": "lazy"}
)

```

## 생성된 쿼리 문자열 확인하기

```python
sql_query.redis_query_string(redis_url="redis://localhost:6379")
```

```
'FT.SEARCH user_simple "@age:[(17 +inf]" RETURN 4 user region job age DIALECT 2'
```

### 쿼리 실행하기

```python
results = index.query(sql_query)
results
```

```
[{'user': 'john',
  'region': 'us-west',
  'job': 'software engineer',
  'age': '34'},
 {'user': 'bill', 'region': 'us-central', 'job': 'engineer', 'age': '54'},
 {'user': 'mary', 'region': 'us-central', 'job': 'doctor', 'age': '24'},
 {'user': 'joe', 'region': 'us-east', 'job': 'dentist', 'age': '27'},
 {'user': 'stacy', 'region': 'us-west', 'job': 'project manager', 'age': '61'}]
```

## 쿼리 타입

### 조건 연산자

```python
sql_str = """
    SELECT user, region, job, age
    FROM user_simple
    WHERE age > 17 and region = 'us-west'
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@age:[(17 +inf] @region:{us\-west}" RETURN 4 user region job age DIALECT 2

[{'user': 'john',
  'region': 'us-west',
  'job': 'software engineer',
  'age': '34'},
 {'user': 'stacy', 'region': 'us-west', 'job': 'project manager', 'age': '61'}]
```

```python
sql_str = """
    SELECT user, region, job, age
    FROM user_simple
    WHERE region = 'us-west' or region = 'us-central'
    """

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "((@region:{us\-west})|(@region:{us\-central}))" RETURN 4 user region job age

[{'user': 'mary', 'region': 'us-central', 'job': 'doctor', 'age': '24'},
 {'user': 'bill', 'region': 'us-central', 'job': 'engineer', 'age': '54'},
 {'user': 'stacy', 'region': 'us-west', 'job': 'project manager', 'age': '61'},
 {'user': 'john',
  'region': 'us-west',
  'job': 'software engineer',
  'age': '34'}]
```

```python
# job is a tag field therefore this syntax works
sql_str = """
    SELECT user, region, job, age
    FROM user_simple
    WHERE job IN ('software engineer', 'engineer', 'pancake tester')
    """

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@job:{software engineer|engineer|pancake tester}" RETURN 4 user region job age

[{'user': 'bill', 'region': 'us-central', 'job': 'engineer', 'age': '54'},
 {'user': 'john',
  'region': 'us-west',
  'job': 'software engineer',
  'age': '34'}]
```

### 텍스트 검색

Redis에서 사용할 수 있는 텍스트 쿼리는 [문서](https://redis.io/docs/latest/develop/ai/search-and-query/query/full-text/)를 참고하세요.

정확한 일치에 대한 자세한 내용은 [여기](https://redis.io/docs/latest/develop/ai/search-and-query/query/exact-match/)를 참고하세요.

`sql-redis >= 0.4.0`에서는 TEXT 검색 연산자가 명시적입니다.

- 정확한 구문 일치에는 `WHERE job_description = 'healthcare including'`
- 와일드카드 일치에는 `WHERE job_description LIKE 'sci%'`, `LIKE '%care'` 또는 `LIKE '%diagnose%'`
- 오타를 허용하는 일치에는 `WHERE fuzzy(job_description, 'diagnose')`
- 토큰화된 검색에는 `WHERE fulltext(job_description, 'healthcare OR diagnosing')`

```python
# Prefix (LIKE)
sql_str = """
    SELECT user, region, job, job_description, age
    FROM user_simple
    WHERE job_description LIKE 'sci%'
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@job_description:sci*" RETURN 5 user region job job_description age

[{'user': 'bill',
  'region': 'us-central',
  'job': 'engineer',
  'job_description': 'Applies scientific and mathematical principles to solve technical problems.',
  'age': '54'}]
```

```python
# Suffix (LIKE)
sql_str = """
    SELECT user, region, job, job_description, age
    FROM user_simple
    WHERE job_description LIKE '%care'
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@job_description:*care" RETURN 5 user region job job_description age

[{'user': 'mary',
  'region': 'us-central',
  'job': 'doctor',
  'job_description': 'Diagnoses and treats illnesses, injuries, and other medical conditions in the healthcare field.',
  'age': '24'},
 {'user': 'joe',
  'region': 'us-east',
  'job': 'dentist',
  'job_description': 'Provides oral healthcare including diagnosing and treating teeth and gum issues.',
  'age': '27'}]
```

```python
# Contains (LIKE)
sql_str = """
    SELECT user, region, job, job_description, age
    FROM user_simple
    WHERE job_description LIKE '%diagnose%'
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@job_description:*diagnose*" RETURN 5 user region job job_description age

[{'user': 'mary',
  'region': 'us-central',
  'job': 'doctor',
  'job_description': 'Diagnoses and treats illnesses, injuries, and other medical conditions in the healthcare field.',
  'age': '24'}]
```

```python
# Phrase no stop words
sql_str = """
    SELECT user, region, job, job_description, age
    FROM user_simple
    WHERE job_description = 'healthcare including'
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@job_description:"healthcare including"" RETURN 5 user region job job_description age

[{'user': 'joe',
  'region': 'us-east',
  'job': 'dentist',
  'job_description': 'Provides oral healthcare including diagnosing and treating teeth and gum issues.',
  'age': '27'}]
```

```python
# Phrase with stop words (sql-redis strips default stopwords and warns)
sql_str = """
    SELECT user, region, job, job_description, age
    FROM user_simple
    WHERE job_description = 'diagnosing and treating'
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@job_description:"diagnosing treating"" RETURN 5 user region job job_description age

[{'user': 'joe',
  'region': 'us-east',
  'job': 'dentist',
  'job_description': 'Provides oral healthcare including diagnosing and treating teeth and gum issues.',
  'age': '27'}]
```

```python
sql_str = """
    SELECT user, region, job, age
    FROM user_simple
    WHERE age BETWEEN 40 and 60
    """

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@age:[40 60]" RETURN 4 user region job age

[{'user': 'bill', 'region': 'us-central', 'job': 'engineer', 'age': '54'}]
```

### 집계

redis가 지원하는 리듀서 함수는 [문서](https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/aggregations/#supported-groupby-reducers)를 참고하세요.

```python
sql_str = """
    SELECT
        user,
        COUNT(age) as count_age,
        COUNT_DISTINCT(age) as count_distinct_age,
        MIN(age) as min_age,
        MAX(age) as max_age,
        AVG(age) as avg_age,
        STDEV(age) as std_age,
        FIRST_VALUE(age) as fist_value_age,
        ARRAY_AGG(age) as to_list_age,
        QUANTILE(age, 0.99) as quantile_age
    FROM user_simple
    GROUP BY region
    """

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.AGGREGATE user_simple "*" LOAD 3 @age @region @user GROUPBY 1 @region REDUCE COUNT 0 AS count_age REDUCE COUNT_DISTINCT 1 @age AS count_distinct_age REDUCE MIN 1 @age AS min_age REDUCE MAX 1 @age AS max_age REDUCE AVG 1 @age AS avg_age REDUCE STDDEV 1 @age AS std_age REDUCE FIRST_VALUE 1 @age AS fist_value_age REDUCE TOLIST 1 @age AS to_list_age REDUCE QUANTILE 2 @age 0.99 AS quantile_age

[{'region': 'us-west',
  'count_age': '2',
  'count_distinct_age': '2',
  'min_age': '34',
  'max_age': '61',
  'avg_age': '47.5',
  'std_age': '19.091883092',
  'fist_value_age': '61',
  'to_list_age': ['34', '61'],
  'quantile_age': '61'},
 {'region': 'us-central',
  'count_age': '2',
  'count_distinct_age': '2',
  'min_age': '24',
  'max_age': '54',
  'avg_age': '39',
  'std_age': '21.2132034356',
  'fist_value_age': '24',
  'to_list_age': ['24', '54'],
  'quantile_age': '54'},
 {'region': 'us-east',
  'count_age': '1',
  'count_distinct_age': '1',
  'min_age': '27',
  'max_age': '27',
  'avg_age': '27',
  'std_age': '0',
  'fist_value_age': '27',
  'to_list_age': ['27'],
  'quantile_age': '27'}]
```

### 벡터 검색

```python
sql_str = """
    SELECT user, job, job_description, cosine_distance(job_embedding, :vec) AS vector_distance
    FROM user_simple
    ORDER BY vector_distance ASC
    """

vec = hf.embed("looking for someone to use base principles to solve problems", as_buffer=True)
sql_query = SQLQuery(sql_str, params={"vec": vec})

redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)

results
```

```
Resulting redis query:  FT.SEARCH user_simple "*=>[KNN 10 @job_embedding $vector AS vector_distance]" PARAMS 2 vector $vector DIALECT 2 RETURN 4 user job job_description vector_distance SORTBY vector_distance ASC

[{'vector_distance': '0.823510587215',
  'user': 'bill',
  'job': 'engineer',
  'job_description': 'Applies scientific and mathematical principles to solve technical problems.'},
 {'vector_distance': '0.965160369873',
  'user': 'john',
  'job': 'software engineer',
  'job_description': 'Designs, develops, and maintains software applications and systems.'},
 {'vector_distance': '1.00401353836',
  'user': 'mary',
  'job': 'doctor',
  'job_description': 'Diagnoses and treats illnesses, injuries, and other medical conditions in the healthcare field.'},
 {'vector_distance': '1.0062687397',
  'user': 'stacy',
  'job': 'project manager',
  'job_description': 'Plans, organizes, and oversees projects from inception to completion.'},
 {'vector_distance': '1.01110625267',
  'user': 'joe',
  'job': 'dentist',
  'job_description': 'Provides oral healthcare including diagnosing and treating teeth and gum issues.'}]
```

```python
sql_str = """
    SELECT user, region, cosine_distance(job_embedding, :vec) AS vector_distance
    FROM user_simple
    WHERE region = 'us-central'
    ORDER BY vector_distance ASC
    """

vec = hf.embed("looking for someone to use base principles to solve problems", as_buffer=True)
sql_query = SQLQuery(sql_str, params={"vec": vec})

redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)

results
```

```
Resulting redis query:  FT.SEARCH user_simple "(@region:{us\-central})=>[KNN 10 @job_embedding $vector AS vector_distance]" PARAMS 2 vector $vector DIALECT 2 RETURN 3 user region vector_distance SORTBY vector_distance ASC

[{'vector_distance': '0.823510587215', 'user': 'bill', 'region': 'us-central'},
 {'vector_distance': '1.00401353836', 'user': 'mary', 'region': 'us-central'}]
```

### 하이브리드 검색(FT.HYBRID)

`hybrid_vector_search()`를 사용하면 Redis의 네이티브 `FT.HYBRID`로 전문 쿼리와 벡터 쿼리를 **서버 측에서** 단일 순위로 융합할 수 있습니다. 이 함수는 `cosine_distance()`(벡터 부분)와 `fulltext()`(텍스트 부분) 함수를 구성하며, `rrf()` 또는 `linear()`가 융합 방법(상호 순위 융합 또는 선형 가중치)을 선택합니다.

이는 위의 *사전 필터* 하이브리드 검색(`WHERE` 절이 KNN 검색을 좁히는 방식)과 다릅니다. 여기에서는 텍스트가 필터로만 동작하는 것이 아니라 두 부분이 독립적으로 순위가 매겨지고 융합됩니다.

Redis 8.4 이상과 `redis-py >= 7.1.0`이 필요합니다.

```python
sql_str = """
    SELECT user, job, job_description,
           hybrid_vector_search(
               cosine_distance(job_embedding, :vec),
               fulltext(job_description, 'principles solve problems'),
               rrf()
           ) AS hybrid_score
    FROM user_simple
    ORDER BY hybrid_score DESC
    LIMIT 5
    """

vec = hf.embed("looking for someone to use base principles to solve problems", as_buffer=True)
sql_query = SQLQuery(sql_str, params={"vec": vec})

redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)

results
```

### 지리 쿼리

`geo_distance()`를 사용하여 위치로 필터링하거나 점 사이의 거리를 계산합니다.

**구문:**

- 필터: `WHERE geo_distance(field, POINT(lon, lat), 'unit') < radius`
- 거리: `SELECT geo_distance(field, POINT(lon, lat)) AS distance`

**단위:** `'km'`(킬로미터), `'mi'`(마일), `'m'`(미터), `'ft'`(피트)

**참고:** `POINT()`는 Redis 규칙에 맞게 경도를 먼저, 그다음 위도를 사용합니다.

```python
# Find users within 500km of San Francisco
sql_str = """
    SELECT user, job, region, office_location
    FROM user_simple
    WHERE geo_distance(office_location, POINT(-122.4194, 37.7749), 'km') < 500
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "*" GEOFILTER office_location -122.4194 37.7749 500.0 km RETURN 4 user job region office_location

[{'user': 'stacy',
  'job': 'project manager',
  'region': 'us-west',
  'office_location': '-122.4194,37.7749'},
 {'user': 'john',
  'job': 'software engineer',
  'region': 'us-west',
  'office_location': '-122.4194,37.7749'}]
```

```python
# Find users within 50 miles of Chicago (using miles)
sql_str = """
    SELECT user, job, region
    FROM user_simple
    WHERE geo_distance(office_location, POINT(-87.6298, 41.8781), 'mi') < 50
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "*" GEOFILTER office_location -87.6298 41.8781 50.0 mi RETURN 3 user job region

[{'user': 'mary', 'job': 'doctor', 'region': 'us-central'},
 {'user': 'bill', 'job': 'engineer', 'region': 'us-central'}]
```

```python
# Combine GEO filter with TAG filter - find engineers near Chicago
sql_str = """
    SELECT user, job, region
    FROM user_simple
    WHERE job = 'engineer' AND geo_distance(office_location, POINT(-87.6298, 41.8781), 'mi') < 50
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@job:{engineer}" GEOFILTER office_location -87.6298 41.8781 50.0 mi RETURN 3 user job region

[{'user': 'bill', 'job': 'engineer', 'region': 'us-central'}]
```

```python
# Combine GEO with NUMERIC filter - find users over 30 near San Francisco
sql_str = """
    SELECT user, job, age
    FROM user_simple
    WHERE age > 30 AND geo_distance(office_location, POINT(-122.4194, 37.7749), 'km') < 100
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@age:[(30 +inf]" GEOFILTER office_location -122.4194 37.7749 100.0 km RETURN 3 user job age

[{'user': 'stacy', 'job': 'project manager', 'age': '61'},
 {'user': 'john', 'job': 'software engineer', 'age': '34'}]
```

```python
# Combine GEO with TEXT search - find users with "technical" in job description near Chicago
sql_str = """
    SELECT user, job, job_description
    FROM user_simple
    WHERE job_description LIKE 'technical%' AND geo_distance(office_location, POINT(-87.6298, 41.8781), 'km') < 100
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)
results
```

```
Resulting redis query:  FT.SEARCH user_simple "@job_description:technical*" GEOFILTER office_location -87.6298 41.8781 100.0 km RETURN 3 user job job_description

[{'user': 'bill',
  'job': 'engineer',
  'job_description': 'Applies scientific and mathematical principles to solve technical problems.'}]
```

```python
# Calculate distances from New York to all users
# Note: geo_distance() in SELECT uses FT.AGGREGATE and returns distance in meters
sql_str = """
    SELECT user, region, geo_distance(office_location, POINT(-73.9857, 40.7580)) AS distance_meters
    FROM user_simple
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = index.query(sql_query)

# Convert meters to km for readability and sort by distance
print("\nDistances from NYC:")
for r in sorted(results, key=lambda x: float(x.get('distance_meters', 0))):
    dist_km = float(r.get('distance_meters', 0)) / 1000
    print(f"  {r['user']:10} | {r['region']:12} | {dist_km:,.0f} km")
```

```
Resulting redis query:  FT.AGGREGATE user_simple "*" LOAD 3 @office_location @region @user APPLY geodistance(@office_location, -73.9857, 40.758) AS distance_meters

Distances from NYC:
  joe        | us-east      | 0 km
  mary       | us-central   | 1,145 km
  bill       | us-central   | 1,145 km
  stacy      | us-west      | 4,131 km
  john       | us-west      | 4,131 km
```

### GEO 쿼리 요약

| 방법 | 패턴 | 예제 |
|--------|---------|---------|
| **SQL - 기본 반경** | `WHERE geo_distance(field, POINT(lon, lat), 'unit') < radius` | `WHERE geo_distance(location, POINT(-122.4, 37.8), 'km') < 50` |
| **SQL - 마일 사용** | 같은 구문에 `'mi'` 단위 사용 | `WHERE geo_distance(location, POINT(-73.9, 40.7), 'mi') < 10` |
| **SQL - TAG 사용** | `AND`로 결합 | `WHERE category = 'retail' AND geo_distance(...) < 100` |
| **SQL - NUMERIC 사용** | `AND`로 결합 | `WHERE age > 30 AND geo_distance(...) < 100` |
| **SQL - 거리 계산** | `SELECT geo_distance(...)` | `SELECT geo_distance(location, POINT(lon, lat)) AS dist` |
| **네이티브 - 안쪽** | `Geo(field) == GeoRadius(...)` | `Geo("location") == GeoRadius(-122.4, 37.8, 100, "km")` |
| **네이티브 - 바깥쪽** | `Geo(field) != GeoRadius(...)` | `Geo("location") != GeoRadius(-87.6, 41.9, 1000, "km")` |
| **네이티브 - 결합** | `&` 및 `\|` 연산자 사용 | `geo_filter & tag_filter & num_filter` |

**핵심 사항:**

1. **좌표 형식**: `"longitude,latitude"` - 경도가 먼저입니다!
2. **POINT() 구문**: `POINT(lon, lat)` - 경도가 먼저입니다(Redis와 일치)
3. **단위**: `'km'`, `'mi'`, `'m'`, `'ft'`
4. **geo_distance()**: 미터를 반환하며, km로 바꾸려면 1000으로 나눕니다

### 날짜 및 날짜/시간 쿼리

날짜 리터럴과 함수를 사용하여 타임스탬프 데이터를 쿼리합니다. Redis는 날짜를 NUMERIC 필드에 Unix 타임스탬프로 저장합니다.

**핵심 개념:**

- `'2024-01-01'` 같은 날짜 리터럴은 Unix 타임스탬프로 자동 변환됩니다
- 날짜 함수(`YEAR()`, `MONTH()`, `DAY()`)는 날짜 부분을 추출합니다
- `DATE_FORMAT()`은 타임스탬프를 읽을 수 있는 문자열로 형식화합니다

```python
# Create a separate index for date examples
from datetime import datetime, timezone

def to_timestamp(date_str):
    """Convert ISO date string to Unix timestamp (UTC)."""
    dt = datetime.strptime(date_str, "%Y-%m-%d")
    dt = dt.replace(tzinfo=timezone.utc)
    return int(dt.timestamp())

# Define schema with NUMERIC fields for timestamps
events_schema = {
    "index": {
        "name": "events",
        "prefix": "event:",
        "storage_type": "hash",
    },
    "fields": [
        {"name": "name", "type": "text", "attrs": {"sortable": True}},
        {"name": "category", "type": "tag", "attrs": {"sortable": True}},
        {"name": "created_at", "type": "numeric", "attrs": {"sortable": True}},
    ],
}

events_index = SearchIndex.from_dict(events_schema, redis_url="redis://localhost:6379")
events_index.create(overwrite=True)

# Sample events spanning 2023-2024
events = [
    {"name": "New Year Kickoff", "category": "meeting", "created_at": to_timestamp("2024-01-01")},
    {"name": "Q1 Planning", "category": "meeting", "created_at": to_timestamp("2024-01-15")},
    {"name": "Product Launch", "category": "release", "created_at": to_timestamp("2024-02-20")},
    {"name": "Team Offsite", "category": "meeting", "created_at": to_timestamp("2024-03-10")},
    {"name": "Summer Summit", "category": "conference", "created_at": to_timestamp("2024-07-15")},
    {"name": "Holiday Party 2023", "category": "conference", "created_at": to_timestamp("2023-12-15")},
    {"name": "Year End Review 2023", "category": "meeting", "created_at": to_timestamp("2023-12-20")},
]

events_index.load(events)

print(f"Loaded {len(events)} events:")
for e in events:
    date = datetime.fromtimestamp(e["created_at"], tz=timezone.utc).strftime("%Y-%m-%d")
    print(f"  - {e['name']:25} | {date} | {e['category']}")
```

```
Loaded 7 events:
  - New Year Kickoff          | 2024-01-01 | meeting
  - Q1 Planning               | 2024-01-15 | meeting
  - Product Launch            | 2024-02-20 | release
  - Team Offsite              | 2024-03-10 | meeting
  - Summer Summit             | 2024-07-15 | conference
  - Holiday Party 2023        | 2023-12-15 | conference
  - Year End Review 2023      | 2023-12-20 | meeting
```

```python
# Find events after January 1st, 2024 using date literal
sql_str = """
    SELECT name, category
    FROM events
    WHERE created_at > '2024-01-01'
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = events_index.query(sql_query)

print(f"\nEvents after 2024-01-01 ({len(results)} found):")
for r in results:
    print(f"  - {r['name']}")
```

```
Resulting redis query:  FT.SEARCH events "@created_at:[(1704067200 +inf]" RETURN 2 name category

Events after 2024-01-01 (4 found):
  - Summer Summit
  - Q1 Planning
  - Team Offsite
  - Product Launch
```

```python
# Find events in Q1 2024 using BETWEEN
sql_str = """
    SELECT name, category
    FROM events
    WHERE created_at BETWEEN '2024-01-01' AND '2024-03-31'
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = events_index.query(sql_query)

print(f"\nEvents in Q1 2024 ({len(results)} found):")
for r in results:
    print(f"  - {r['name']} ({r['category']})")
```

```
Resulting redis query:  FT.SEARCH events "@created_at:[1704067200 1711843200]" RETURN 2 name category

Events in Q1 2024 (4 found):
  - Q1 Planning (meeting)
  - New Year Kickoff (meeting)
  - Team Offsite (meeting)
  - Product Launch (release)
```

```python
# Combine date filter with TAG filter - find meetings in H1 2024
sql_str = """
    SELECT name
    FROM events
    WHERE category = 'meeting' AND created_at BETWEEN '2024-01-01' AND '2024-06-30'
"""

sql_query = SQLQuery(sql_str)
results = events_index.query(sql_query)

print(f"Meetings in H1 2024 ({len(results)} found):")
for r in results:
    print(f"  - {r['name']}")
```

```
Meetings in H1 2024 (3 found):
  - Q1 Planning
  - New Year Kickoff
  - Team Offsite
```

### 날짜 쿼리 요약

| 패턴 | 예제 |
|---------|---------|
| **날짜 이후** | `WHERE created_at > '2024-01-01'` |
| **날짜 이전** | `WHERE created_at < '2024-12-31'` |
| **날짜 범위** | `WHERE created_at BETWEEN '2024-01-01' AND '2024-03-31'` |
| **연도 추출** | `SELECT YEAR(created_at) AS year` |
| **월 추출** | `SELECT MONTH(created_at) AS month`(0-11 반환) |
| **연도로 필터링** | `WHERE YEAR(created_at) = 2024` |
| **날짜로 그룹화** | `GROUP BY YEAR(created_at)` |
| **날짜 형식화** | `DATE_FORMAT(created_at, '%Y-%m-%d')` |

**핵심 사항:**

1. **저장소**: 날짜는 NUMERIC 필드에 Unix 타임스탬프로 저장됩니다
2. **날짜 리터럴**: ISO 8601 문자열은 타임스탬프로 자동 변환됩니다
3. **시간대**: 시간대가 없는 날짜는 UTC로 취급합니다
4. **월 인덱스**: Redis `MONTH()`는 1-12가 아니라 0-11을 반환합니다

## 비동기 지원

SQL 쿼리는 비동기 애플리케이션을 위한 `AsyncSearchIndex`에서도 동작합니다.

```python
from redisvl.index import AsyncSearchIndex
from redisvl.query import SQLQuery

# Create async index
async_index = AsyncSearchIndex.from_dict(schema, redis_url="redis://localhost:6379")

# Execute SQL query asynchronously
sql_query = SQLQuery(f"SELECT user, age FROM {async_index.name} WHERE age > 30")
results = await async_index.query(sql_query)

# Cleanup
await async_index.disconnect()
```

## 추가 쿼리 예제

다음 절에서는 지리 쿼리와 날짜 쿼리에 대한 더 자세한 예제를 제공합니다.

### 네이티브 GEO 필터

SQL 구문의 대안으로 RedisVL은 네이티브 `Geo` 및 `GeoRadius` 필터 클래스를 제공합니다.
`&`(AND)와 `|`(OR) 연산자를 사용하여 이를 다른 필터와 결합할 수 있습니다.

```python
from redisvl.query import FilterQuery
from redisvl.query.filter import Geo, GeoRadius, Tag, Num

# Find users within 100km of Chicago using native filters
geo_filter = Geo("office_location") == GeoRadius(-87.6298, 41.8781, 100, "km")

print(f"Filter expression: {geo_filter}\n")

query = FilterQuery(
    filter_expression=geo_filter,
    return_fields=["user", "job", "region"]
)

results = index.query(query)
print(f"Users within 100km of Chicago ({len(results)} found):")
for r in results:
    print(f"  - {r['user']} ({r['job']}) - {r['region']}")
```

```
Filter expression: @office_location:[-87.6298 41.8781 100 km]

Users within 100km of Chicago (2 found):
  - mary (doctor) - us-central
  - bill (engineer) - us-central
```

```python
# Find users OUTSIDE 1000km of Chicago (using !=)
geo_filter_outside = Geo("office_location") != GeoRadius(-87.6298, 41.8781, 1000, "km")

print(f"Filter expression: {geo_filter_outside}\n")

query = FilterQuery(
    filter_expression=geo_filter_outside,
    return_fields=["user", "region"]
)

results = index.query(query)
print(f"Users OUTSIDE 1000km of Chicago ({len(results)} found):")
for r in results:
    print(f"  - {r['user']} ({r['region']})")
```

```
Filter expression: (-@office_location:[-87.6298 41.8781 1000 km])

Users OUTSIDE 1000km of Chicago (3 found):
  - joe (us-east)
  - stacy (us-west)
  - john (us-west)
```

```python
# Combine GEO + TAG + NUMERIC filters
# Find engineers over 40 within 500km of Chicago
geo_filter = Geo("office_location") == GeoRadius(-87.6298, 41.8781, 500, "km")
job_filter = Tag("job") == "engineer"
age_filter = Num("age") > 40

combined_filter = geo_filter & job_filter & age_filter

print(f"Combined filter: {combined_filter}\n")

query = FilterQuery(
    filter_expression=combined_filter,
    return_fields=["user", "job", "age", "region"]
)

results = index.query(query)
print(f"Engineers over 40 within 500km of Chicago ({len(results)} found):")
for r in results:
    print(f"  - {r['user']} (age: {r['age']}) - {r['region']}")
```

```
Combined filter: ((@office_location:[-87.6298 41.8781 500 km] @job:{engineer}) @age:[(40 +inf])

Engineers over 40 within 500km of Chicago (1 found):
  - bill (age: 54) - us-central
```

### 추가 날짜 예제

날짜 함수 추출과 형식화를 포함한 더 고급 날짜 쿼리 패턴입니다.

```python
# Extract YEAR and MONTH using date functions in SELECT
sql_str = """
    SELECT name, YEAR(created_at) AS year, MONTH(created_at) AS month
    FROM events
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = events_index.query(sql_query)

print(f"\nEvents with year/month:")
for r in results:
    # Note: MONTH returns 0-11 in Redis (0=January)
    month_num = int(r.get('month', 0)) + 1
    print(f"  - {r['name']:25} | {r.get('year')}-{month_num:02d}")
```

```
Resulting redis query:  FT.AGGREGATE events "*" LOAD 2 @created_at @name APPLY year(@created_at) AS year APPLY monthofyear(@created_at) AS month

Events with year/month:
  - Summer Summit             | 2024-07
  - Q1 Planning               | 2024-01
  - Year End Review 2023      | 2023-12
  - New Year Kickoff          | 2024-01
  - Holiday Party 2023        | 2023-12
  - Team Offsite              | 2024-03
  - Product Launch            | 2024-02
```

```python
# Filter by YEAR using date function in WHERE
sql_str = """
    SELECT name
    FROM events
    WHERE YEAR(created_at) = 2024
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = events_index.query(sql_query)

print(f"\nEvents in 2024 ({len(results)} found):")
for r in results:
    print(f"  - {r['name']}")
```

```
Resulting redis query:  FT.AGGREGATE events "*" LOAD 2 @created_at @name APPLY year(@created_at) AS year_created_at FILTER @year_created_at == 2024

Events in 2024 (5 found):
  - Summer Summit
  - Q1 Planning
  - New Year Kickoff
  - Team Offsite
  - Product Launch
```

```python
# Count events per year using GROUP BY
sql_str = """
    SELECT YEAR(created_at) AS year, COUNT(*) AS event_count
    FROM events
    GROUP BY year
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = events_index.query(sql_query)

print("\nEvents per year:")
for r in sorted(results, key=lambda x: x.get('year', 0)):
    print(f"  {r['year']}: {r['event_count']} events")
```

```
Resulting redis query:  FT.AGGREGATE events "*" LOAD 2 @created_at @year APPLY year(@created_at) AS year GROUPBY 1 @year REDUCE COUNT 0 AS event_count

Events per year:
  2023: 2 events
  2024: 5 events
```

```python
# Format dates using DATE_FORMAT
sql_str = """
    SELECT name, DATE_FORMAT(created_at, '%Y-%m-%d') AS event_date
    FROM events
"""

sql_query = SQLQuery(sql_str)
redis_query = sql_query.redis_query_string(redis_url="redis://localhost:6379")
print("Resulting redis query: ", redis_query)
results = events_index.query(sql_query)

print("\nEvents with formatted dates:")
for r in results:
    print(f"  - {r['name']:25} | {r.get('event_date', 'N/A')}")
```

```
Resulting redis query:  FT.AGGREGATE events "*" LOAD 2 @created_at @name APPLY timefmt(@created_at, "%Y-%m-%d") AS event_date

Events with formatted dates:
  - Summer Summit             | 2024-07-15
  - Q1 Planning               | 2024-01-15
  - Year End Review 2023      | 2023-12-20
  - New Year Kickoff          | 2024-01-01
  - Holiday Party 2023        | 2023-12-15
  - Team Offsite              | 2024-03-10
  - Product Launch            | 2024-02-20
```

## 다음 단계

이제 Redis용 SQL 쿼리를 이해했으므로 다음 관련 안내서를 살펴보세요.

- [고급 쿼리 타입 사용하기](advanced_queries.md) - TextQuery, HybridQuery, MultiVectorQuery 알아보기
- [데이터 쿼리하고 필터링하기](complex_filtering.md) - 네이티브 RedisVL 쿼리 구문을 사용하여 필터 적용하기
- [시작하기](../getting_started.md) - RedisVL 인덱스의 기초 복습하기

## 정리

인덱스와 연결된 모든 데이터를 Redis에서 제거하려면 `.clear()` 메서드를 사용합니다. 이렇게 하면 향후 삽입이나 업데이트를 위해 인덱스가 그대로 유지됩니다.

인덱스를 포함하여 모든 것을 제거하려면 인덱스와 기반 데이터를 모두 제거하는 `.delete()`를 사용합니다.

```python
# Delete both indexes and all associated data
events_index.delete(drop=True)
index.delete(drop=True)
```
