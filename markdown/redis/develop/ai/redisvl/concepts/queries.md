<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/concepts/queries/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 쿼리 타입

RedisVL은 각각 서로 다른 검색 패턴에 최적화된 여러 쿼리 타입을 제공합니다. 각각을 언제 사용할지 이해하면 효율적인 검색 애플리케이션을 만드는 데 도움이 됩니다.

## 벡터 쿼리

벡터 쿼리는 의미 유사도로 문서를 찾습니다. 벡터(보통 텍스트나 이미지의 임베딩)를 제공하면 Redis가 벡터가 가장 가까운 문서를 반환합니다.

### VectorQuery

가장 일반적인 쿼리 타입입니다. KNN(K-최근접 이웃) 검색을 사용하여 가장 유사한 상위 K개 문서를 반환합니다.

```python
from redisvl.query import VectorQuery

query = VectorQuery(
    vector=embedding,           # Your query embedding
    vector_field_name="embedding",
    num_results=10
)
results = index.query(query)
```

실제로 얼마나 유사한지와 관계없이 가장 유사한 N개의 항목을 찾고 싶을 때 사용합니다. "이것과 비슷한 것을 찾아 줘" 같은 검색에 적합합니다.

### VectorRangeQuery

지정한 거리 임곗값 안에 있는 모든 문서를 반환합니다. VectorQuery와 달리 결과를 고정된 K개로 제한하지 않고 반경 안의 모든 것을 반환합니다.

```python
from redisvl.query import VectorRangeQuery

query = VectorRangeQuery(
    vector=embedding,
    vector_field_name="embedding",
    distance_threshold=0.3      # Return all within this distance
)
results = index.query(query)
```

결과 수보다 유사도 임곗값이 더 중요할 때 사용합니다. 중복 제거나 클러스터링처럼 "충분히 비슷한 모든 것을 찾아 줘" 같은 검색에 적합합니다.

## 필터 쿼리

필터 쿼리는 벡터 유사도 없이 정확한 필드 일치로 문서를 찾습니다.

### FilterQuery

인덱싱된 필드에 대한 필터 표현식을 사용하여 검색합니다. 태그 일치, 숫자 범위, 텍스트 검색, 지리 필터를 지원합니다.

```python
from redisvl.query import FilterQuery
from redisvl.query.filter import Tag, Num

query = FilterQuery(
    filter_expression=(Tag("category") == "electronics") & (Num("price") < 100),
    return_fields=["title", "price"],
    num_results=20
)
results = index.query(query)
```

특정 카테고리의 모든 제품, 특정 지역의 모든 사용자, 특정 날짜 범위의 모든 레코드를 찾는 것처럼 의미 유사도 없이 정밀한 필터링이 필요할 때 사용합니다.

### CountQuery

문서 자체가 아니라 일치하는 문서의 수만 반환합니다. 수만 필요할 때는 FilterQuery보다 효율적입니다.

```python
from redisvl.query import CountQuery
from redisvl.query.filter import Tag

query = CountQuery(filter_expression=Tag("status") == "active")
count = index.query(query)
```

분석, 페이지네이션 총계, 전체 쿼리를 실행하기 전에 일치 항목이 있는지 확인하는 데 사용합니다.

## 텍스트 쿼리

텍스트 쿼리는 관련성 점수 계산과 함께 전문 검색을 수행합니다.

### TextQuery

Redis의 전문 검색 기능을 사용하여 텍스트 필드를 검색합니다. 여러 점수 계산 알고리즘(BM25, TF-IDF), 불용어 처리, 필드 가중치를 지원합니다.

```python
from redisvl.query import TextQuery

query = TextQuery(
    text="machine learning",
    text_field_name="content",
    text_scorer="BM25STD",
    num_results=10
)
results = index.query(query)
```

관련성 순위가 있는 키워드 기반 검색, 즉 정확한 단어 일치가 중요한 전통적인 검색 엔진 동작이 필요할 때 사용합니다.

## 하이브리드 쿼리

하이브리드 쿼리는 여러 검색 전략을 결합하여 어느 하나만 사용할 때보다 더 나은 결과를 제공합니다.

### HybridQuery

Redis의 네이티브 하이브리드 검색을 사용하여 텍스트 검색과 벡터 검색을 단일 쿼리로 결합합니다. 다음과 같은 여러 융합 방법을 지원합니다.

- **RRF(Reciprocal Rank Fusion)**: 두 검색의 순위를 결합합니다. 두 신호를 똑같이 신뢰할 때 적합합니다.
- **Linear**: 점수의 가중 결합입니다. 텍스트 관련성과 의미 관련성 사이의 균형을 조정하고 싶을 때 적합합니다.

```python
from redisvl.query import HybridQuery

query = HybridQuery(
    text="machine learning frameworks",
    text_field_name="content",
    vector=embedding,
    vector_field_name="embedding",
    combination_method="RRF",
    num_results=10
)
results = index.query(query)
```

순수한 키워드 검색이나 순수한 시맨틱 검색 어느 쪽도 충분히 좋은 결과를 주지 않을 때 사용합니다. 정확한 일치와 의미 이해가 모두 필요한 RAG 애플리케이션에서 흔히 사용합니다.

!!! note "참고"

    HybridQuery에는 Redis >= 8.4.0 및 redis-py >= 7.1.0이 필요합니다.

명시적인 `vector_search_method="KNN"` 또는 `"RANGE"`의 경우 선택적 튜닝
매개변수의 기본값은 `None`입니다. RedisVL은 이러한 매개변수를 생략하므로 Redis는
인덱스에 구성된 값을 사용합니다. `knn_ef_runtime`은 HNSW에만 설정하고,
`range_epsilon`은 HNSW 또는 SVS-VAMANA에만 설정하세요. FLAT은 두 옵션을 모두 지원하지 않습니다.
0을 포함한 명시적 값은 검증을 위해 Redis로 전송됩니다.

`"RANGE"`에는 `range_radius`가 필요합니다. 반경 `0`은 유효합니다. 반경을 생략하면
`ValueError`가 발생합니다.

### AggregateHybridQuery

HybridQuery와 비슷하지만 Redis 집계 파이프라인을 사용합니다. 점수 결합과 결과 처리를 더 세밀하게 제어할 수 있습니다.

HybridQuery가 지원하지 않는 사용자 정의 점수 정규화나 복잡한 결과 변환이 필요할 때 사용합니다.

## 다중 벡터 쿼리

### MultiVectorQuery

필드별로 구성 가능한 가중치를 사용하여 여러 벡터 필드를 동시에 검색합니다.

```python
from redisvl.query import MultiVectorQuery, Vector

query = MultiVectorQuery(
    vectors=[
        Vector(vector=text_embedding, field_name="text_vector", weight=0.7),
        Vector(vector=image_embedding, field_name="image_vector", weight=0.3),
    ],
    num_results=10
)
results = index.query(query)
```

텍스트 임베딩, 이미지 임베딩, 그 밖의 벡터 표현 전반에서 일치하는 문서를 찾는 멀티모달 검색에 사용합니다. 각 벡터 필드에 서로 다른 중요도 가중치를 지정할 수 있습니다.

## SQL 쿼리

### SQLQuery

SQL SELECT 문을 Redis 쿼리로 변환합니다. 관계형 데이터베이스에 익숙한 개발자에게 친숙한 인터페이스를 제공합니다.

```python
from redisvl.query import SQLQuery

query = SQLQuery("""
    SELECT title, price, category
    FROM products
    WHERE category = 'electronics' AND price < 100
""")
results = index.query(query)
```

`SQLQuery`는 기반 `sql-redis` 실행기로 전달되는
`sql_redis_options`도 받습니다. 이는 주로 스키마 캐싱 동작을 튜닝하는 데
유용합니다.

```python
query = SQLQuery(
    """
    SELECT title, price, category
    FROM products
    WHERE category = 'electronics' AND price < 100
    """,
    sql_redis_options={"schema_cache_strategy": "lazy"},
)
```

- `"lazy"`(기본값)는 쿼리가 인덱스에 접근할 때만 스키마를 로드하므로
    시작과 일회성 쿼리의 비용이 더 적습니다.
- `"load_all"`은 모든 스키마를 미리 로드하므로 많은 인덱스에 걸친
    반복적인 쿼리 워크로드에 도움이 될 수 있습니다.

`sql-redis >= 0.4.0`에서 TEXT 필드의 경우 다음과 같습니다.

- `=`는 정확한 구문 또는 정확한 용어 일치를 수행합니다
- `LIKE`는 SQL `%` 와일드카드를 사용하여 접두사/접미사/포함 일치를 수행합니다
- `fuzzy(field, 'term')`은 오타를 허용하는 일치를 수행합니다
- `fulltext(field, 'query')`는 토큰화된 검색을 수행합니다

```python
query = SQLQuery("SELECT * FROM products WHERE title = 'gaming laptop'")
query = SQLQuery("SELECT * FROM products WHERE title LIKE 'lap%'")
query = SQLQuery("SELECT * FROM products WHERE fuzzy(title, 'laptap')")
query = SQLQuery("SELECT * FROM products WHERE fulltext(title, 'laptop OR tablet')")
```

정확한 구문을 원하면 `=`를, 접두사/접미사/포함 패턴에는 `LIKE`를,
오타를 허용하는 조회에는 `fuzzy()`를, `OR`, 선택적 용어, 근접도 같은
토큰화된 검색 연산자에는 `fulltext()`를 사용합니다.

**집계와 그룹화:**

```python
query = SQLQuery("""
    SELECT category, COUNT(*) as count, AVG(price) as avg_price
    FROM products
    GROUP BY category
    ORDER BY count DESC
""")
```

`geo_distance()`를 사용한 **지리 쿼리**:

```python
# Find stores within 50km of San Francisco
query = SQLQuery("""
    SELECT name, category
    FROM stores
    WHERE geo_distance(location, POINT(-122.4194, 37.7749), 'km') < 50
""")

# Calculate distances
query = SQLQuery("""
    SELECT name, geo_distance(location, POINT(-122.4194, 37.7749)) AS distance
    FROM stores
""")
```

ISO 날짜 리터럴과 날짜 함수를 사용한 **날짜 쿼리**:

```python
# Filter by date range
query = SQLQuery("""
    SELECT name FROM events
    WHERE created_at BETWEEN '2024-01-01' AND '2024-03-31'
""")

# Extract date parts
query = SQLQuery("""
    SELECT YEAR(created_at) AS year, COUNT(*) AS count
    FROM events
    GROUP BY year
""")
```

매개변수를 사용한 **벡터 유사도 검색**:

```python
query = SQLQuery("""
    SELECT title, vector_distance(embedding, :vec) AS score
    FROM products
    LIMIT 5
""", params={"vec": embedding_bytes})
```

**하이브리드 검색(FT.HYBRID)**은 `hybrid_vector_search()`를 사용하여
텍스트 쿼리와 벡터 쿼리를 서버 측에서 융합하며, `cosine_distance()`(벡터 부분)와
`fulltext()`(텍스트 부분)를 `rrf()` 또는 `linear()` 융합으로 구성합니다. 이는
(위의) 네이티브 `HybridQuery`에 대한 SQL 프런트엔드입니다.

```python
query = SQLQuery("""
    SELECT title,
           hybrid_vector_search(
               cosine_distance(embedding, :vec),
               fulltext(description, 'gaming laptop'),
               rrf()
           ) AS hybrid_score
    FROM products
    ORDER BY hybrid_score DESC
    LIMIT 5
""", params={"vec": embedding_bytes})
```

Redis 8.4 이상과 `redis-py >= 7.1.0`이 필요합니다.

팀이 SQL 구문에 더 익숙하거나 SQL을 생성하는 도구와 통합할 때 사용합니다.

!!! note "참고"

    SQLQuery에는 선택적 `sql-redis` 패키지가 필요합니다. `pip install redisvl[sql-redis]`로 설치합니다.

지리 필터링, 날짜 함수, 벡터 검색을 포함한 포괄적인 예제는 [SQL을 Redis 쿼리로 변환하기 안내서](../user_guide/how_to_guides/sql_to_redis_queries.md)를 참고하세요.

## 올바른 쿼리 선택하기

| 사용 사례                                   | 쿼리 타입       |
|--------------------------------------------|------------------|
| 의미 유사도 검색                 | VectorQuery      |
| 유사도 임곗값 안의 모든 항목 찾기 | VectorRangeQuery |
| 정확한 필드 일치                       | FilterQuery      |
| 일치하는 레코드 수 세기                     | CountQuery       |
| 관련성이 있는 키워드 검색              | TextQuery        |
| 키워드 + 시맨틱 결합                | HybridQuery      |
| 멀티모달 검색                          | MultiVectorQuery |
| SQL에 친숙한 인터페이스                     | SQLQuery         |

## 일반적인 패턴

### 필터가 있는 벡터 검색

모든 벡터 쿼리는 필터 표현식을 지원합니다. 시맨틱 검색과 메타데이터 필터링을 결합합니다.

```python
from redisvl.query import VectorQuery
from redisvl.query.filter import Tag, Num

query = VectorQuery(
    vector=embedding,
    vector_field_name="embedding",
    filter_expression=(Tag("category") == "electronics") & (Num("price") < 100),
    num_results=10
)
```

### RAG를 위한 하이브리드 검색

검색 증강 생성에서는 하이브리드 검색이 순수한 벡터 검색보다 성능이 좋은 경우가 많습니다.

```python
from redisvl.query import HybridQuery

query = HybridQuery(
    text="machine learning frameworks",
    text_field_name="content",
    vector=embedding,
    vector_field_name="embedding",
    combination_method="RRF",
    num_results=5
)
```

## 결과 id

`VectorQuery`, `RangeQuery`, `FilterQuery`, `TextQuery` 같은 검색 쿼리에서 모든 결과의 `id`는 저장소 타입이나 `return_fields`와 관계없이 `users:t1` 같은 레코드의 전체 Redis 키입니다. 문서 자체에 이름이 `id`인 필드가 있어도 이를 대체하지 않습니다. 집계, 하이브리드, SQL 결과는 문서가 아니라 로드된 필드의 행입니다. 이 결과는 `id`를 키로 설정하지 않으며, `id`라는 이름으로 로드한 필드는 문서의 값을 유지합니다. redis-py는 이미 검색 결과에서 `id`라는 해시 필드를 제거하며, 전체 문서를 반환하는 `return_fields` 없는 JSON `FilterQuery`도 같은 방식으로 문서 자체의 `id`를 제거합니다.

그 필드를 다시 읽으려면 다른 이름으로 요청하세요. JSON에서는 `return_fields=["status", "$.id"]`처럼 경로를 `return_fields`에 추가하여 `$.id` 키로 반환받거나, `{"name": "doc_id", "type": "tag", "path": "$.id"}` 같은 별칭으로 인덱싱하고 `doc_id`를 반환받습니다. `index.fetch()`는 `id` 필드를 포함하여 저장된 문서를 변경 없이 반환합니다.

## 결과와 만료되는 문서

RedisVL은 쿼리 결과를 일치하는 문서마다 하나씩 있는 딕셔너리의 목록으로 반환합니다. Redis 8.8 이상에서는 문서가 가끔 필드 페이로드 없이 반환될 수 있습니다. 이제 RediSearch 워커 풀의 백그라운드 워커 스레드 수 기본값이 0이 아니므로, 백그라운드 검색이 문서를 읽는 바로 그 순간에 문서 또는 인덱싱된 필드 중 하나가 (TTL 또는 `HPEXPIRE`로) 만료되면, 서버는 결과 집합에서 해당 문서를 제거하는 대신 일치한 id를 빈 필드 페이로드와 함께 반환합니다. 이는 시맨틱 캐시나 채팅 기록처럼 검색과 짧은 TTL을 결합하는 워크로드에서 가장 발생하기 쉽습니다.

RedisVL은 정상적인 일치 항목이라면 필드가 있어야 한다는 것을 쿼리 타입이 보장할 때마다 이러한 문서를 감지하고 **건너뜁니다**(`WARNING` 수준으로 로깅).

- `return_score=True`(기본값)인 **`VectorQuery` / `VectorRangeQuery`**: 정상적인 일치 항목에는 항상 `vector_distance`가 있습니다.
- 전체 객체를 반환하는 **JSON 저장소의 `FilterQuery`**: 정상적인 일치 항목에는 항상 JSON 페이로드가 있습니다.

**해시 저장소의 일반 `FilterQuery` / `TextQuery`**에서는 경합의 영향을 받은 문서를 정당하게 희소한 결과(예: `INDEXMISSING` 필드로 일치한 문서나 `id`만 요청한 쿼리)와 구별할 수 없습니다. RedisVL은 이를 안전하게 구분할 수 없으므로, 유효한 결과를 제거할 위험을 감수하는 대신 문서를 id만 있는 `{"id": ...}` 딕셔너리로 반환합니다. 이 방식으로 해시 저장소를 직접 쿼리한다면 모든 필드가 있다고 가정하지 말고 선택적 필드에 `.get()`을 사용하세요.

### 불완전한 결과 감지하기

`SearchIndex.query()`는 `SearchResults` 객체를 반환합니다. 이는 두 개의 추가 속성이 있는 일반적인 결과 딕셔너리 목록으로, 경합 때문에 짧아진 결과 집합과 실제로 일치 항목이 더 적은 결과 집합을 구별할 수 있게 합니다.

- `results.dropped_count`: 필드 페이로드가 없어 건너뛴 일치 문서의 수입니다(정상적인 경우 `0`).
- `results.complete`: 제거된 문서가 하나라도 있으면 `False`입니다.

```python
results = index.query(query)

if not results.complete:
    # e.g. retry, reconcile against a CountQuery, or annotate the answer
    logger.warning("Result set is incomplete: %d dropped", results.dropped_count)
```

`SearchResults`는 그 밖의 모든 곳에서 `list`와 똑같이 동작하므로 기존 코드를 변경할 필요가 없습니다. (슬라이싱, `sorted()`, 연결처럼 새 목록을 만드는 작업은 이러한 속성이 없는 일반 `list`를 반환합니다.)

실질적인 결과는 다음과 같습니다.

- 일치하는 문서 중 일부가 만료되고 있으면 쿼리가 **`num_results`보다 적은 결과**(또는 페이지네이션할 때 `page_size`보다 적은 결과)를 반환할 수 있습니다. 이러한 제한을 보장이 아니라 상한으로 취급하고, `results.complete`를 사용하여 이런 일이 발생했는지 감지하세요.
- `CountQuery`는 만료되고 있는 문서를 여전히 포함하는 서버의 일치 수를 보고하므로, 그 수는 같은 순간에 문서를 실제로 가져오는 쿼리가 반환하는 문서 수를 정당하게 초과할 수 있습니다.
- **`paginate()`는 가져올 수 없었던 페이지를 지나서도 계속 진행합니다.** 한 페이지의 모든 일치 항목이 만료되고 있었다면 그 페이지를 건너뛰고, 일찍 멈추는 대신 오프셋 범위의 끝까지 반복을 계속합니다. 빈 배치는 절대 산출하지 않으며, 건너뛴 페이지의 `dropped_count`는 다음에 받는 배치에 더해지므로 `results.complete`는 전체 스트림에서 의미를 유지합니다. 두 가지 주의 사항이 있습니다. *마지막* 페이지들이 완전히 제거된 결과 집합에는 보고할 이후 배치가 없으므로 이러한 제거는 로깅된 경고에만 나타납니다. 그리고 페이징은 쿼리가 고유한 필드로 정렬하는 경우에만 안정적입니다. Redis 문서에 따르면 정렬 없는 `LIMIT`는 비결정적이므로, 만료와 관계없이 문서가 중복되거나 누락될 수 있습니다.
- 상위 수준 확장은 이를 기반으로 합니다. **시맨틱 캐시**는 만료되는 적중을 제거하고(무해한 캐시 미스), **메시지 기록**은 만료되는 메시지를 형식화된 출력에서 제거하고, **시맨틱 라우터**는 만료되는 라우트 후보를 제거합니다(드물게 가장 좋은 일치 항목이 만료되는 항목이면 선택되는 라우트가 바뀔 수 있습니다). 메시지 기록의 `raw=True` 모드는 처리되지 않은 해시 항목을 반환하므로 여전히 id만 있는 레코드가 나타날 수 있습니다.

**자세히 알아보기:** [고급 쿼리 타입 사용하기](../user_guide/how_to_guides/advanced_queries.md)에서 이러한 쿼리 타입을 자세히 보여 줍니다.
