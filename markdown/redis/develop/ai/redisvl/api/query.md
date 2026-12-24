<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/query/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 쿼리

RedisVL의 쿼리 클래스는 다양한 사용 사례를 위한 간단하거나 복잡한 쿼리를 정의하는 구조화된 방법을 제공합니다. 각 쿼리 클래스는 사용 편의성을 위한 확장 기능과 함께 `redis-py` Query 모듈 [https://github.com/redis/redis-py/blob/master/redis/commands/search/query.py](https://github.com/redis/redis-py/blob/master/redis/commands/search/query.py)을 감쌉니다.

## VectorQuery

### `class VectorQuery(vector, vector_field_name, return_fields=None, filter_expression=None, dtype='float32', num_results=10, return_score=True, dialect=2, sort_by=None, in_order=False, hybrid_policy=None, batch_size=None, ef_runtime=None, search_window_size=None, use_search_history=None, search_buffer_capacity=None, normalize_vector_distance=False)`

기반 클래스: `BaseVectorQuery`, `BaseQuery`

선택적 필터 표현식과 함께 벡터 검색을 실행하는 쿼리입니다.

- **매개변수:**

    - **vector** (*List* *[* *float* *]*): 벡터 검색을 수행할 벡터입니다.
    - **vector_field_name** (*str*): 데이터베이스에서 검색할 벡터 필드의 이름입니다.
    - **return_fields** (*List* *[* *str* *]*): 검색 결과와 함께 반환할 선언된 필드입니다.
    - **filter_expression** (*Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *,* *optional*): 벡터 검색과 함께 적용할 필터입니다. 기본값은 None입니다.
    - **dtype** (*str* *,* *optional*): 벡터의 dtype입니다. 기본값은 "float32"입니다.
    - **num_results** (*int* *,* *optional*): 벡터 검색에서 반환할 상위 k개 결과입니다. 기본값은 10입니다.
    - **return_score** (*bool* *,* *optional*): 벡터 거리를 반환할지 여부입니다. 기본값은 True입니다.
    - **dialect** (*int* *,* *optional*): Redis Search 쿼리 방언입니다. 기본값은 2입니다.
    - **sort_by** (*Optional* *[* *SortSpec* *]*): 결과를 정렬할 하나 이상의 필드입니다. 다음 중 하나일 수 있습니다.

        - str: 단일 필드 이름
        - Tuple[str, str]: (field_name, "ASC"|"DESC")
        - List: 필드 또는 튜플의 목록. 참고: Redis 정렬에는 첫 번째 필드만 사용됩니다. 기본값은 None입니다. 결과는 벡터 거리순으로 정렬됩니다.

    - **in_order** (*bool*): 필드의 용어가 사이의 오프셋과 관계없이 쿼리 필터의 용어와 같은 순서여야 합니다. 기본값은 False입니다.
    - **hybrid_policy** (*Optional* *[* *str* *]*): 벡터 검색 중 필터를 적용하는 방식을 제어합니다. 옵션은 "BATCHES"(최근접 이웃의 작은 배치를 페이지 단위로 처리) 또는 "ADHOC_BF"(필터를 통과하는 모든 벡터의 점수를 계산)입니다. "BATCHES" 모드는 일반적으로 선택적인 필터가 있는 쿼리에서 더 빠릅니다. "ADHOC_BF" 모드는 필터가 데이터 집합의 많은 부분과 일치할 때 더 좋습니다. 기본값은 None이며 이 경우 Redis가 최적의 정책을 자동으로 선택합니다.
    - **batch_size** (*Optional* *[* *int* *]*): hybrid_policy가 "BATCHES"일 때 각 배치에서 가져올 벡터의 수를 제어합니다. 값이 클수록 메모리 사용량이 늘어나는 대신 성능이 좋아질 수 있습니다. hybrid_policy="BATCHES"일 때만 적용됩니다. 기본값은 None이며 이 경우 Redis가 적절한 배치 크기를 자동으로 선택합니다.
    - **ef_runtime** (*Optional* *[* *int* *]*): 쿼리 시점에 HNSW 알고리즘의 동적 후보 목록 크기를 제어합니다. 값이 높을수록 검색 성능이 느려지는 대신 재현율이 좋아집니다. 기본값은 None이며 이 경우 인덱스에 정의된 값을 사용합니다.
    - **search_window_size** (*Optional* *[* *int* *]*): SVS-VAMANA KNN 검색의 검색 창 크기입니다. 이 값을 늘리면 일반적으로 검색 결과가 더 정확해지지만 느려집니다. 기본값은 None이며 이 경우 인덱스에 정의된 값(보통 10)을 사용합니다.
    - **use_search_history** (*Optional* *[* *str* *]*): SVS-VAMANA 인덱스에서 검색 버퍼를 사용할지 전체 검색 기록을 사용할지 제어합니다. 옵션은 "OFF", "ON" 또는 "AUTO"입니다. "AUTO"는 내부적으로 항상 "ON"으로 평가됩니다. 전체 기록을 사용하면 검색 시간이 늘어나는 대신 약간 더 나은 그래프를 얻을 수 있습니다. 기본값은 None이며 이 경우 인덱스에 정의된 값(보통 "AUTO")을 사용합니다.
    - **search_buffer_capacity** (*Optional* *[* *int* *]*): 2단계 압축(LVQ<X>x<Y> 또는 LeanVec 타입)을 사용하는 SVS-VAMANA 인덱스의 튜닝 매개변수입니다. 순위 재지정 단계 전에 검색의 첫 번째 단계에서 수집할 벡터 후보의 수를 결정합니다. 기본값은 None이며 이 경우 인덱스에 정의된 값(보통 SEARCH_WINDOW_SIZE)을 사용합니다.
    - **normalize_vector_distance** (*bool*): Redis는 L2(유클리드), IP(내적), COSINE의 3가지 거리 지표를 지원합니다. 기본적으로 L2 거리는 제한이 없는 값을 반환합니다. COSINE 거리는 0과 2 사이의 값을 반환합니다. IP는 벡터의 크기에 따라 결정되는 값을 반환합니다. 이 플래그를 true로 설정하면 COSINE과 L2 거리가 0과 1 사이의 유사도 점수로 변환됩니다. 참고: 정의상 COSINE 유사도는 정규화된 IP이므로, IP에 대해 이 플래그를 true로 설정하면 경고가 발생합니다.

- **예외:**
    **TypeError**: filter_expression이 redisvl.query.FilterExpression 타입이 아닌 경우

!!! note "참고"

    Redis의 벡터 쿼리에 대해 자세히 알아보기: [https://redis.io/docs/latest/develop/ai/search-and-query/vectors/#knn-vector-search](https://redis.io/docs/latest/develop/ai/search-and-query/vectors/#knn-vector-search)

#### `dialect(dialect)`

쿼리에 dialect 필드를 추가합니다.

- **dialect** - 쿼리를 실행할 방언 버전

- **매개변수:**
    **dialect** (*int*)
- **반환 타입:**
    *Query*

#### `expander(expander)`

쿼리에 expander 필드를 추가합니다.

- **expander** - 확장기의 이름

- **매개변수:**
    **expander** (*str*)
- **반환 타입:**
    *Query*

#### `in_order()`

쿼리 용어가 문서에서 같은 순서로 나타나는 문서만 일치시킵니다. 즉, "hello world" 쿼리에 대해 "world hello"는 일치하지 않습니다.

- **반환 타입:**
    *Query*

#### `language(language)`

쿼리를 지정된 언어로 작성된 것으로 분석합니다.

- **매개변수:**
    **language** (*str*): 언어입니다(예: chinese 또는 english).
- **반환 타입:**
    *Query*

#### `limit_fields(*fields)`

검색을 특정 TEXT 필드로만 제한합니다.

- **fields**: 각 요소는 문자열이어야 하며, 대소문자를 구분하는 필드 이름으로서

정의된 스키마에 있는 것이어야 합니다.

- **매개변수:**
    **fields** (*str*)
- **반환 타입:**
    *Query*

#### `limit_ids(*ids)`

결과를 미리 알고 있는 임의 길이의 특정 문서 id 집합으로 제한합니다.

- **반환 타입:**
    *Query*

#### `no_content()`

쿼리가 문서 내용이 아니라 id만 반환하도록 설정합니다.

- **반환 타입:**
    *Query*

#### `no_stopwords()`

쿼리에서 불용어가 필터링되지 않도록 합니다. 불용어가 없다고 확신하는 매우 큰 쿼리에서만 유용합니다.

- **반환 타입:**
    *Query*

#### `paging(offset, num)`

쿼리의 페이지 매김을 설정합니다(기본값은 0..10).

- **offset**: 결과의 페이지 매김 오프셋입니다. 기본값은 0입니다
- **num**: 원하는 결과의 수입니다

- **매개변수:**

    - **offset** (*int*)
    - **num** (*int*)

- **반환 타입:**
    *Query*

#### `query_string()`

이 쿼리의 쿼리 문자열만 반환합니다.

- **반환 타입:**
    str

#### `return_fields(*fields, skip_decode=None)`

검색 결과와 함께 반환할 필드를 설정합니다.

- **매개변수:**

    - **\*fields**: 반환할 필드 이름으로, 개수는 가변적입니다.
    - **skip_decode** (*str* *|* *list* *[* *str* *]* *|* *None*): 디코딩하지 않을 선택적 필드 이름 또는 필드 이름 목록입니다. 임베딩 같은 바이너리 데이터에 유용합니다.

- **반환값:**
    메서드 체이닝을 위해 쿼리 객체를 반환합니다.
- **반환 타입:**
    self
- **예외:**
    **TypeError**: skip_decode가 문자열, 리스트 또는 None이 아닌 경우

#### `scorer(scorer)`

문서 관련성을 평가하는 데 다른 점수 매기기 함수를 사용합니다. 기본값은 TFIDF입니다.

Redis 8.0부터 기본값이 BM25STD로 변경되었습니다.

- **매개변수:**
    **scorer** (*str*): 사용할 점수 매기기 함수입니다(예: TFIDF.DOCNORM 또는 BM25).
- **반환 타입:**
    *Query*

#### `set_batch_size(batch_size)`

쿼리의 배치 크기를 설정합니다.

- **매개변수:**
    **batch_size** (*int*): hybrid_policy가 "BATCHES"일 때 사용할 배치 크기입니다.
- **예외:**

    - **TypeError**: batch_size가 정수가 아닌 경우
    - **ValueError**: batch_size가 양수가 아닌 경우

#### `set_ef_runtime(ef_runtime)`

쿼리의 EF_RUNTIME 매개변수를 설정합니다.

- **매개변수:**
    **ef_runtime** (*int*): HNSW 알고리즘에 사용할 EF_RUNTIME 값입니다. 값이 높을수록 검색이 느려지는 대신 재현율이 좋아집니다.
- **예외:**

    - **TypeError**: ef_runtime이 정수가 아닌 경우
    - **ValueError**: ef_runtime이 양수가 아닌 경우

#### `set_filter(filter_expression=None)`

쿼리의 필터 표현식을 설정합니다.

- **매개변수:**
    **filter_expression** (*Optional* *[* *Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *]* *,* *optional*): 쿼리에 사용할 필터 표현식 또는 쿼리 문자열입니다.
- **예외:**
    **TypeError**: filter_expression이 유효한 FilterExpression이나 문자열이 아닌 경우

#### `set_hybrid_policy(hybrid_policy)`

쿼리의 하이브리드 정책을 설정합니다.

- **매개변수:**
    **hybrid_policy** (*str*): 사용할 하이브리드 정책입니다. 옵션은 "BATCHES" 또는 "ADHOC_BF"입니다.
- **예외:**
    **ValueError**: hybrid_policy가 유효한 옵션 중 하나가 아닌 경우

#### `set_search_buffer_capacity(search_buffer_capacity)`

쿼리의 SEARCH_BUFFER_CAPACITY 매개변수를 설정합니다.

- **매개변수:**
    **search_buffer_capacity** (*int*): 2단계 압축을 사용하는 SVS-VAMANA 인덱스의 튜닝 매개변수입니다. 순위 재지정 단계 전에 검색의 첫 번째 단계에서 수집할 벡터 후보의 수를 결정합니다.
- **예외:**

    - **TypeError**: search_buffer_capacity가 정수가 아닌 경우
    - **ValueError**: search_buffer_capacity가 양수가 아닌 경우

#### `set_search_window_size(search_window_size)`

쿼리의 SEARCH_WINDOW_SIZE 매개변수를 설정합니다.

- **매개변수:**
    **search_window_size** (*int*): SVS-VAMANA KNN 검색의 검색 창 크기입니다. 이 값을 늘리면 일반적으로 검색 결과가 더 정확해지지만 느려집니다.
- **예외:**

    - **TypeError**: search_window_size가 정수가 아닌 경우
    - **ValueError**: search_window_size가 양수가 아닌 경우

#### `set_use_search_history(use_search_history)`

쿼리의 USE_SEARCH_HISTORY 매개변수를 설정합니다.

- **매개변수:**
    **use_search_history** (*str*): SVS-VAMANA 인덱스에서 검색 버퍼를 사용할지 전체 검색 기록을 사용할지 제어합니다. 옵션은 "OFF", "ON" 또는 "AUTO"입니다.
- **예외:**

    - **TypeError**: use_search_history가 문자열이 아닌 경우
    - **ValueError**: use_search_history가 "OFF", "ON", "AUTO" 중 하나가 아닌 경우

#### `slop(slop)`

구문 용어 사이에 일치하지 않는 용어를 최대 N개까지 허용합니다(0은 정확한 구문을 의미함).

- **매개변수:**
    **slop** (*int*)
- **반환 타입:**
    *Query*

#### `sort_by(sort_spec=None, asc=True)`

쿼리 결과의 정렬 순서를 설정합니다.

이 메서드는 단일 필드 또는 여러 필드를 기준으로 한 정렬을 지원합니다. Redis Search는 기본적으로 단일 SORTBY 필드만 지원한다는 점에 유의하세요. 여러 필드를 지정하면 첫 번째 필드만 Redis SORTBY 절에 사용됩니다.

- **매개변수:**

    - **sort_spec** (*str* *|* *tuple* *[* *str* *,* *str* *]* *|* *list* *[* *str* *|* *tuple* *[* *str* *,* *str* *]* *]* *|* *None*): 다양한 형식의 정렬 명세입니다.

        - str: 단일 필드 이름
        - Tuple[str, str]: (field_name, "ASC"|"DESC")
        - List: 필드 이름 또는 튜플의 목록

    - **asc** (*bool*): 지정하지 않은 경우의 기본 정렬 방향입니다(sort_spec이 문자열일 때만 사용됨). 기본값은 True(오름차순)입니다.

- **반환값:**
    메서드 체이닝을 위해 쿼리 객체를 반환합니다.
- **반환 타입:**
    self
- **예외:**

    - **TypeError**: sort_spec이 유효한 타입이 아닌 경우
    - **ValueError**: 방향이 "ASC" 또는 "DESC"가 아닌 경우

### `Examples`

```pycon
>> query.sort_by("price")  # Single field, ascending
>> query.sort_by(("price", "DESC"))  # Single field, descending
>> query.sort_by(["price", "rating"])  # Multiple fields (only first used)
>> query.sort_by([("price", "DESC"), ("rating", "ASC")])
```

!!! note "참고"

    여러 필드를 지정하면 Redis에서는 첫 번째 필드만 정렬에 사용됩니다. 향후 버전에서는 Python의 쿼리 후 정렬을 통해 여러 필드 정렬을 지원할 수 있습니다.

#### `timeout(timeout)`

모듈의 타임아웃 매개변수를 재정의합니다.

- **매개변수:**
    **timeout** (*float*)
- **반환 타입:**
    *Query*

#### `verbatim()`

쿼리를 있는 그대로 사용하도록, 즉 쿼리 확장이나 어간 추출을 사용하지 않도록 설정합니다.

- **반환 타입:**
    *Query*

#### `with_payloads()`

엔진에 문서 페이로드를 반환하도록 요청합니다.

- **반환 타입:**
    *Query*

#### `with_scores()`

엔진에 문서 검색 점수를 반환하도록 요청합니다.

- **반환 타입:**
    *Query*

#### `property batch_size: int | None`

쿼리의 배치 크기를 반환합니다.

- **반환값:**
    쿼리의 배치 크기입니다.
- **반환 타입:**
    Optional[int]

#### `property ef_runtime: int | None`

쿼리의 EF_RUNTIME 매개변수를 반환합니다.

- **반환값:**
    쿼리의 EF_RUNTIME 값입니다.
- **반환 타입:**
    Optional[int]

#### `property filter: str | `[`FilterExpression`](filter.md#filterexpression)` `

쿼리의 필터 표현식입니다.

#### `property hybrid_policy: str | None`

쿼리의 하이브리드 정책을 반환합니다.

- **반환값:**
    쿼리의 하이브리드 정책입니다.
- **반환 타입:**
    Optional[str]

#### `property params: dict[str, Any]`

쿼리의 매개변수를 반환합니다.

- **반환값:**
    쿼리의 매개변수입니다.
- **반환 타입:**
    Dict[str, Any]

#### `property query: Self`

자기 자신을 쿼리 객체로 반환합니다.

#### `property search_buffer_capacity: int | None`

쿼리의 SEARCH_BUFFER_CAPACITY 매개변수를 반환합니다.

- **반환값:**
    쿼리의 SEARCH_BUFFER_CAPACITY 값입니다.
- **반환 타입:**
    Optional[int]

#### `property search_window_size: int | None`

쿼리의 SEARCH_WINDOW_SIZE 매개변수를 반환합니다.

- **반환값:**
    쿼리의 SEARCH_WINDOW_SIZE 값입니다.
- **반환 타입:**
    Optional[int]

#### `property use_search_history: str | None`

쿼리의 USE_SEARCH_HISTORY 매개변수를 반환합니다.

- **반환값:**
    쿼리의 USE_SEARCH_HISTORY 값입니다.
- **반환 타입:**
    Optional[str]

!!! note "참고"

    **성능 튜닝을 위한 런타임 매개변수**

    VectorQuery는 인덱스를 다시 빌드하지 않고 쿼리 시점에 조정할 수 있는 HNSW 및 SVS-VAMANA 인덱스의 런타임 매개변수를 지원합니다.

    **HNSW 매개변수:**

    - `ef_runtime`: 검색 정확도를 제어합니다(높을수록 재현율이 좋아지고 검색이 느려짐)

    **SVS-VAMANA 매개변수:**

    - `search_window_size`: KNN 검색의 검색 창 크기
    - `use_search_history`: 검색 버퍼를 사용할지 여부(OFF/ON/AUTO)
    - `search_buffer_capacity`: 2단계 압축의 튜닝 매개변수

    HNSW 런타임 매개변수를 사용하는 예제:

    ```python
    from redisvl.query import VectorQuery

    query = VectorQuery(
        vector=[0.1, 0.2, 0.3],
        vector_field_name="embedding",
        num_results=10,
        ef_runtime=150  # Higher for better recall
    )
    ```

    SVS-VAMANA 런타임 매개변수를 사용하는 예제:

    ```python
    query = VectorQuery(
        vector=[0.1, 0.2, 0.3],
        vector_field_name="embedding",
        num_results=10,
        search_window_size=20,
        use_search_history='ON',
        search_buffer_capacity=30
    )
    ```

## VectorRangeQuery

### `class VectorRangeQuery(vector, vector_field_name, return_fields=None, filter_expression=None, dtype='float32', distance_threshold=0.2, epsilon=None, search_window_size=None, use_search_history=None, search_buffer_capacity=None, num_results=10, return_score=True, dialect=2, sort_by=None, in_order=False, hybrid_policy=None, batch_size=None, normalize_vector_distance=False)`

기반 클래스: `BaseVectorQuery`, `BaseQuery`

의미 거리 임계값에 따라 필터링된 벡터 검색을 실행하는 쿼리입니다.

- **매개변수:**

    - **vector** (*List* *[* *float* *]*): 범위 쿼리를 수행할 벡터입니다.
    - **vector_field_name** (*str*): 데이터베이스에서 검색할 벡터 필드의 이름입니다.
    - **return_fields** (*List* *[* *str* *]*): 검색 결과와 함께 반환할 선언된 필드입니다.
    - **filter_expression** (*Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *,* *optional*): 범위 쿼리와 함께 적용할 필터입니다. 기본값은 None입니다.
    - **dtype** (*str* *,* *optional*): 벡터의 dtype입니다. 기본값은 "float32"입니다.
    - **distance_threshold** (*float*): 벡터 거리의 임계값입니다. 임계값이 작을수록 더 엄격한 시맨틱 검색을 의미합니다. 기본값은 0.2입니다.
    - **epsilon** (*Optional* *[* *float* *]*): 벡터 범위 쿼리의 상대 계수로, 반경 \* (1 + epsilon) 이내의 후보에 대한 경계를 설정합니다. 지정된 반경을 넘어 얼마나 넓게 검색할지 제어합니다. 값이 높을수록 성능이 떨어지는 대신 재현율이 높아집니다. 기본값은 None이며 이 경우 인덱스에 정의된 epsilon(보통 0.01)을 사용합니다.
    - **search_window_size** (*Optional* *[* *int* *]*): SVS-VAMANA 범위 검색의 검색 창 크기입니다. 이 값을 늘리면 일반적으로 검색 결과가 더 정확해지지만 느려집니다. 기본값은 None이며 이 경우 인덱스에 정의된 값(보통 10)을 사용합니다.
    - **use_search_history** (*Optional* *[* *str* *]*): SVS-VAMANA 인덱스에서 검색 버퍼를 사용할지 전체 검색 기록을 사용할지 제어합니다. 옵션은 "OFF", "ON" 또는 "AUTO"입니다. "AUTO"는 내부적으로 항상 "ON"으로 평가됩니다. 전체 기록을 사용하면 검색 시간이 늘어나는 대신 약간 더 나은 그래프를 얻을 수 있습니다. 기본값은 None이며 이 경우 인덱스에 정의된 값(보통 "AUTO")을 사용합니다.
    - **search_buffer_capacity** (*Optional* *[* *int* *]*): 2단계 압축(LVQ<X>x<Y> 또는 LeanVec 타입)을 사용하는 SVS-VAMANA 인덱스의 튜닝 매개변수입니다. 순위 재지정 단계 전에 검색의 첫 번째 단계에서 수집할 벡터 후보의 수를 결정합니다. 기본값은 None이며 이 경우 인덱스에 정의된 값(보통 SEARCH_WINDOW_SIZE)을 사용합니다.
    - **num_results** (*int*): 반환할 최대 결과 수입니다. 기본값은 10입니다.
    - **return_score** (*bool* *,* *optional*): 벡터 거리를 반환할지 여부입니다. 기본값은 True입니다.
    - **dialect** (*int* *,* *optional*): Redis Search 쿼리 방언입니다. 기본값은 2입니다.
    - **sort_by** (*Optional* *[* *SortSpec* *]*): 결과를 정렬할 하나 이상의 필드입니다. 다음 중 하나일 수 있습니다.

        - str: 단일 필드 이름
        - Tuple[str, str]: (field_name, "ASC"|"DESC")
        - List: 필드 또는 튜플의 목록. 참고: Redis 정렬에는 첫 번째 필드만 사용됩니다. 기본값은 None입니다. 결과는 벡터 거리순으로 정렬됩니다.

    - **in_order** (*bool*): 필드의 용어가 사이의 오프셋과 관계없이 쿼리 필터의 용어와 같은 순서여야 합니다. 기본값은 False입니다.
    - **hybrid_policy** (*Optional* *[* *str* *]*): 벡터 검색 중 필터를 적용하는 방식을 제어합니다. 옵션은 "BATCHES"(최근접 이웃의 작은 배치를 페이지 단위로 처리) 또는 "ADHOC_BF"(필터를 통과하는 모든 벡터의 점수를 계산)입니다. "BATCHES" 모드는 일반적으로 선택적인 필터가 있는 쿼리에서 더 빠릅니다. "ADHOC_BF" 모드는 필터가 데이터 집합의 많은 부분과 일치할 때 더 좋습니다. 기본값은 None이며 이 경우 Redis가 최적의 정책을 자동으로 선택합니다.
    - **batch_size** (*Optional* *[* *int* *]*): hybrid_policy가 "BATCHES"일 때 각 배치에서 가져올 벡터의 수를 제어합니다. 값이 클수록 메모리 사용량이 늘어나는 대신 성능이 좋아질 수 있습니다. hybrid_policy="BATCHES"일 때만 적용됩니다. 기본값은 None이며 이 경우 Redis가 적절한 배치 크기를 자동으로 선택합니다.
    - **normalize_vector_distance** (*bool*): Redis는 L2(유클리드), IP(내적), COSINE의 3가지 거리 지표를 지원합니다. 기본적으로 L2 거리는 제한이 없는 값을 반환합니다. COSINE 거리는 0과 2 사이의 값을 반환합니다. IP는 벡터의 크기에 따라 결정되는 값을 반환합니다. 이 플래그를 true로 설정하면 COSINE과 L2 거리가 0과 1 사이의 유사도 점수로 변환되며, `SearchIndex` 또는 `AsyncSearchIndex`(`query`, `batch_query` 또는 `paginate`)를 통해 실행할 때 인덱스의 COSINE 또는 L2 지표를 사용하여 `distance_threshold`가 `[0, 1]` 유사도 점수에서 변환됩니다. `search(q.query, q.params)`를 직접 호출하면 스키마의 지표를 알 수 없으므로 `params`만으로는 COSINE 공식을 사용합니다. 참고: 정의상 COSINE 유사도는 정규화된 IP이므로, IP에 대해 이 플래그를 true로 설정하면 경고가 발생하고 COSINE 대체 임계값이 유지됩니다.

- **예외:**
    **TypeError**: filter_expression이 redisvl.query.FilterExpression 타입이 아닌 경우

!!! note "참고"

    벡터 범위 쿼리에 대해 자세히 알아보기: [https://redis.io/docs/latest/develop/ai/search-and-query/vectors/#range-query](https://redis.io/docs/latest/develop/ai/search-and-query/vectors/#range-query)

#### `dialect(dialect)`

쿼리에 dialect 필드를 추가합니다.

- **dialect** - 쿼리를 실행할 방언 버전

- **매개변수:**
    **dialect** (*int*)
- **반환 타입:**
    *Query*

#### `expander(expander)`

쿼리에 expander 필드를 추가합니다.

- **expander** - 확장기의 이름

- **매개변수:**
    **expander** (*str*)
- **반환 타입:**
    *Query*

#### `in_order()`

쿼리 용어가 문서에서 같은 순서로 나타나는 문서만 일치시킵니다. 즉, "hello world" 쿼리에 대해 "world hello"는 일치하지 않습니다.

- **반환 타입:**
    *Query*

#### `language(language)`

쿼리를 지정된 언어로 작성된 것으로 분석합니다.

- **매개변수:**
    **language** (*str*): 언어입니다(예: chinese 또는 english).
- **반환 타입:**
    *Query*

#### `limit_fields(*fields)`

검색을 특정 TEXT 필드로만 제한합니다.

- **fields**: 각 요소는 문자열이어야 하며, 대소문자를 구분하는 필드 이름으로서

정의된 스키마에 있는 것이어야 합니다.

- **매개변수:**
    **fields** (*str*)
- **반환 타입:**
    *Query*

#### `limit_ids(*ids)`

결과를 미리 알고 있는 임의 길이의 특정 문서 id 집합으로 제한합니다.

- **반환 타입:**
    *Query*

#### `no_content()`

쿼리가 문서 내용이 아니라 id만 반환하도록 설정합니다.

- **반환 타입:**
    *Query*

#### `no_stopwords()`

쿼리에서 불용어가 필터링되지 않도록 합니다. 불용어가 없다고 확신하는 매우 큰 쿼리에서만 유용합니다.

- **반환 타입:**
    *Query*

#### `paging(offset, num)`

쿼리의 페이지 매김을 설정합니다(기본값은 0..10).

- **offset**: 결과의 페이지 매김 오프셋입니다. 기본값은 0입니다
- **num**: 원하는 결과의 수입니다

- **매개변수:**

    - **offset** (*int*)
    - **num** (*int*)

- **반환 타입:**
    *Query*

#### `query_string()`

이 쿼리의 쿼리 문자열만 반환합니다.

- **반환 타입:**
    str

#### `return_fields(*fields, skip_decode=None)`

검색 결과와 함께 반환할 필드를 설정합니다.

- **매개변수:**

    - **\*fields**: 반환할 필드 이름으로, 개수는 가변적입니다.
    - **skip_decode** (*str* *|* *list* *[* *str* *]* *|* *None*): 디코딩하지 않을 선택적 필드 이름 또는 필드 이름 목록입니다. 임베딩 같은 바이너리 데이터에 유용합니다.

- **반환값:**
    메서드 체이닝을 위해 쿼리 객체를 반환합니다.
- **반환 타입:**
    self
- **예외:**
    **TypeError**: skip_decode가 문자열, 리스트 또는 None이 아닌 경우

#### `scorer(scorer)`

문서 관련성을 평가하는 데 다른 점수 매기기 함수를 사용합니다. 기본값은 TFIDF입니다.

Redis 8.0부터 기본값이 BM25STD로 변경되었습니다.

- **매개변수:**
    **scorer** (*str*): 사용할 점수 매기기 함수입니다(예: TFIDF.DOCNORM 또는 BM25).
- **반환 타입:**
    *Query*

#### `set_batch_size(batch_size)`

쿼리의 배치 크기를 설정합니다.

- **매개변수:**
    **batch_size** (*int*): hybrid_policy가 "BATCHES"일 때 사용할 배치 크기입니다.
- **예외:**

    - **TypeError**: batch_size가 정수가 아닌 경우
    - **ValueError**: batch_size가 양수가 아닌 경우

#### `set_distance_threshold(distance_threshold)`

쿼리의 거리 임계값을 설정합니다.

`normalize_vector_distance`가 True이면 `[0, 1]` 범위의 유사도 점수를 전달하세요. `SearchIndex`와 `AsyncSearchIndex`(`query`, `batch_query`, `paginate`)는 인덱스의 COSINE 또는 L2 지표를 사용하여 이를 변환하지만, `params`만으로는 COSINE 공식을 사용합니다.

- **매개변수:**
    **distance_threshold** (*float*): 벡터 거리 임계값입니다.
- **예외:**

    - **TypeError**: distance_threshold가 실수가 아니거나 bool인 경우
    - **ValueError**: distance_threshold가 음수이거나 NaN인 경우, 또는 normalize_vector_distance가 True일 때 1보다 큰 경우

#### `set_epsilon(epsilon)`

범위 쿼리의 epsilon 매개변수를 설정합니다.

- **매개변수:**
    **epsilon** (*float*): 벡터 범위 쿼리의 상대 계수로, 반경 \* (1 + epsilon) 이내의 후보에 대한 경계를 설정합니다.
- **예외:**

    - **TypeError**: epsilon이 float나 int가 아닌 경우
    - **ValueError**: epsilon이 음수인 경우

#### `set_filter(filter_expression=None)`

쿼리의 필터 표현식을 설정합니다.

- **매개변수:**
    **filter_expression** (*Optional* *[* *Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *]* *,* *optional*): 쿼리에 사용할 필터 표현식 또는 쿼리 문자열입니다.
- **예외:**
    **TypeError**: filter_expression이 유효한 FilterExpression이나 문자열이 아닌 경우

#### `set_hybrid_policy(hybrid_policy)`

쿼리의 하이브리드 정책을 설정합니다.

- **매개변수:**
    **hybrid_policy** (*str*): 사용할 하이브리드 정책입니다. 옵션은 "BATCHES" 또는 "ADHOC_BF"입니다.
- **예외:**
    **ValueError**: hybrid_policy가 유효한 옵션 중 하나가 아닌 경우

#### `set_search_buffer_capacity(search_buffer_capacity)`

범위 쿼리의 SEARCH_BUFFER_CAPACITY 매개변수를 설정합니다.

- **매개변수:**
    **search_buffer_capacity** (*int*): 2단계 압축을 사용하는 SVS-VAMANA 인덱스의 튜닝 매개변수입니다.
- **예외:**

    - **TypeError**: search_buffer_capacity가 정수가 아닌 경우
    - **ValueError**: search_buffer_capacity가 양수가 아닌 경우

#### `set_search_window_size(search_window_size)`

범위 쿼리의 SEARCH_WINDOW_SIZE 매개변수를 설정합니다.

- **매개변수:**
    **search_window_size** (*int*): SVS-VAMANA 범위 검색의 검색 창 크기입니다.
- **예외:**

    - **TypeError**: search_window_size가 정수가 아닌 경우
    - **ValueError**: search_window_size가 양수가 아닌 경우

#### `set_use_search_history(use_search_history)`

범위 쿼리의 USE_SEARCH_HISTORY 매개변수를 설정합니다.

- **매개변수:**
    **use_search_history** (*str*): 검색 버퍼를 사용할지 전체 기록을 사용할지 제어합니다. "OFF", "ON", "AUTO" 중 하나여야 합니다.
- **예외:**

    - **TypeError**: use_search_history가 문자열이 아닌 경우
    - **ValueError**: use_search_history가 유효한 옵션 중 하나가 아닌 경우

#### `slop(slop)`

구문 용어 사이에 일치하지 않는 용어를 최대 N개까지 허용합니다(0은 정확한 구문을 의미함).

- **매개변수:**
    **slop** (*int*)
- **반환 타입:**
    *Query*

#### `sort_by(sort_spec=None, asc=True)`

쿼리 결과의 정렬 순서를 설정합니다.

이 메서드는 단일 필드 또는 여러 필드를 기준으로 한 정렬을 지원합니다. Redis Search는 기본적으로 단일 SORTBY 필드만 지원한다는 점에 유의하세요. 여러 필드를 지정하면 첫 번째 필드만 Redis SORTBY 절에 사용됩니다.

- **매개변수:**

    - **sort_spec** (*str* *|* *tuple* *[* *str* *,* *str* *]* *|* *list* *[* *str* *|* *tuple* *[* *str* *,* *str* *]* *]* *|* *None*): 다양한 형식의 정렬 명세입니다.

        - str: 단일 필드 이름
        - Tuple[str, str]: (field_name, "ASC"|"DESC")
        - List: 필드 이름 또는 튜플의 목록

    - **asc** (*bool*): 지정하지 않은 경우의 기본 정렬 방향입니다(sort_spec이 문자열일 때만 사용됨). 기본값은 True(오름차순)입니다.

- **반환값:**
    메서드 체이닝을 위해 쿼리 객체를 반환합니다.
- **반환 타입:**
    self
- **예외:**

    - **TypeError**: sort_spec이 유효한 타입이 아닌 경우
    - **ValueError**: 방향이 "ASC" 또는 "DESC"가 아닌 경우

### `Examples`

```pycon
>> query.sort_by("price")  # Single field, ascending
>> query.sort_by(("price", "DESC"))  # Single field, descending
>> query.sort_by(["price", "rating"])  # Multiple fields (only first used)
>> query.sort_by([("price", "DESC"), ("rating", "ASC")])
```

!!! note "참고"

    여러 필드를 지정하면 Redis에서는 첫 번째 필드만 정렬에 사용됩니다. 향후 버전에서는 Python의 쿼리 후 정렬을 통해 여러 필드 정렬을 지원할 수 있습니다.

#### `timeout(timeout)`

모듈의 타임아웃 매개변수를 재정의합니다.

- **매개변수:**
    **timeout** (*float*)
- **반환 타입:**
    *Query*

#### `verbatim()`

쿼리를 있는 그대로 사용하도록, 즉 쿼리 확장이나 어간 추출을 사용하지 않도록 설정합니다.

- **반환 타입:**
    *Query*

#### `with_payloads()`

엔진에 문서 페이로드를 반환하도록 요청합니다.

- **반환 타입:**
    *Query*

#### `with_scores()`

엔진에 문서 검색 점수를 반환하도록 요청합니다.

- **반환 타입:**
    *Query*

#### `property batch_size: int | None`

쿼리의 배치 크기를 반환합니다.

- **반환값:**
    쿼리의 배치 크기입니다.
- **반환 타입:**
    Optional[int]

#### `property distance_threshold: float`

쿼리의 거리 임계값을 반환합니다.

- **반환값:**
    쿼리의 거리 임계값입니다.
- **반환 타입:**
    float

#### `property epsilon: float | None`

쿼리의 epsilon을 반환합니다.

- **반환값:**
    쿼리의 epsilon, 또는 설정되지 않았으면 None입니다.
- **반환 타입:**
    Optional[float]

#### `property filter: str | `[`FilterExpression`](filter.md#filterexpression)` `

쿼리의 필터 표현식입니다.

#### `property hybrid_policy: str | None`

쿼리의 하이브리드 정책을 반환합니다.

- **반환값:**
    쿼리의 하이브리드 정책입니다.
- **반환 타입:**
    Optional[str]

#### `property params: dict[str, Any]`

쿼리의 매개변수를 반환합니다.

- **반환값:**
    쿼리의 매개변수입니다.
- **반환 타입:**
    Dict[str, Any]

#### `property query: Self`

자기 자신을 쿼리 객체로 반환합니다.

#### `property search_buffer_capacity: int | None`

쿼리의 SEARCH_BUFFER_CAPACITY 매개변수를 반환합니다.

- **반환값:**
    쿼리의 SEARCH_BUFFER_CAPACITY 값입니다.
- **반환 타입:**
    Optional[int]

#### `property search_window_size: int | None`

쿼리의 SEARCH_WINDOW_SIZE 매개변수를 반환합니다.

- **반환값:**
    쿼리의 SEARCH_WINDOW_SIZE 값입니다.
- **반환 타입:**
    Optional[int]

#### `property use_search_history: str | None`

쿼리의 USE_SEARCH_HISTORY 매개변수를 반환합니다.

- **반환값:**
    쿼리의 USE_SEARCH_HISTORY 값입니다.
- **반환 타입:**
    Optional[str]

!!! note "참고"

    **범위 쿼리의 런타임 매개변수**

    VectorRangeQuery는 범위 검색 동작을 제어하는 런타임 매개변수를 지원합니다.

    **HNSW 및 SVS-VAMANA 매개변수:**

    - `epsilon`: 범위 검색 근사 계수(기본값: 0.01)

    **SVS-VAMANA 매개변수:**

    - `search_window_size`: 검색 창 크기
    - `use_search_history`: 검색 버퍼를 사용할지 여부(OFF/ON/AUTO)
    - `search_buffer_capacity`: 2단계 압축의 튜닝 매개변수

    예제:

    ```python
    from redisvl.query import VectorRangeQuery

    query = VectorRangeQuery(
        vector=[0.1, 0.2, 0.3],
        vector_field_name="embedding",
        distance_threshold=0.3,
        epsilon=0.05,              # Approximation factor
        search_window_size=20,     # SVS-VAMANA only
        use_search_history='AUTO'  # SVS-VAMANA only
    )
    ```

## AggregateHybridQuery

### `class AggregateHybridQuery(text, text_field_name, vector, vector_field_name, text_scorer='BM25STD', filter_expression=None, alpha=0.7, dtype='float32', num_results=10, return_fields=None, stopwords='english', dialect=2, text_weights=None)`

기반 클래스: `AggregationQuery`

AggregateHybridQuery는 Redis에서 텍스트 검색과 벡터 검색을 결합합니다. 텍스트와 벡터 유사도를 모두 사용하여 하이브리드 검색을 수행할 수 있습니다. 텍스트와 벡터 유사도의 가중 조합에 따라 문서에 점수를 매깁니다.

```python
from redisvl.query import AggregateHybridQuery
from redisvl.index import SearchIndex

index = SearchIndex.from_yaml("path/to/index.yaml")

query = AggregateHybridQuery(
    text="example text",
    text_field_name="text_field",
    vector=[0.1, 0.2, 0.3],
    vector_field_name="vector_field",
    text_scorer="BM25STD",
    filter_expression=None,
    alpha=0.7,
    dtype="float32",
    num_results=10,
    return_fields=["field1", "field2"],
    stopwords="english",
    dialect=2,
)

results = index.query(query)
```

AggregateHybridQuery 객체를 인스턴스화합니다.

- **매개변수:**

    - **text** (*str*): 검색할 텍스트입니다.
    - **text_field_name** (*str*): 검색할 텍스트 필드 이름입니다.
    - **vector** (*Union* *[* *bytes* *,* *List* *[* *float* *]* *]*): 벡터 유사도 검색을 수행할 벡터입니다.
    - **vector_field_name** (*str*): 검색할 벡터 필드 이름입니다.
    - **text_scorer** (*str* *,* *optional*): 사용할 텍스트 점수 매기기 함수입니다. 옵션은 {TFIDF, TFIDF.DOCNORM, BM25, DISMAX, DOCSCORE, BM25STD}입니다. 기본값은 "BM25STD"입니다.
    - **filter_expression** (*Optional* *[*[*FilterExpression*](filter.md#filterexpression) *]* *,* *optional*): 사용할 필터 표현식입니다. 기본값은 None입니다.
    - **alpha** (*float* *,* *optional*): 벡터 유사도의 가중치입니다. 문서의 점수는 hybrid_score = (alpha) \* vector_score + (1-alpha) \* text_score로 계산됩니다. 기본값은 0.7입니다.
    - **dtype** (*str* *,* *optional*): 벡터의 데이터 타입입니다. 기본값은 "float32"입니다.
    - **num_results** (*int* *,* *optional*): 반환할 결과의 수입니다. 기본값은 10입니다.
    - **return_fields** (*Optional* *[* *List* *[* *str* *]* *]* *,* *optional*): 반환할 필드입니다. 기본값은 None입니다.
    - **stopwords** (*Optional* *[* *Union* *[* *str* *,* *Set* *[* *str* *]* *]* *]* *,* *optional*):

        검색에 사용하기 전에 제공된 텍스트에서 제거할 불용어입니다. "english" "german" 같은 문자열을 제공하면 해당 언어의 기본 불용어 집합을 사용합니다. 문자열의 리스트, 집합 또는 튜플을 제공하면 이를 불용어로 사용합니다. 기본값은 "english"입니다. "None"으로 설정하면 불용어를 제거하지 않습니다.

        참고: 이 매개변수는 쿼리 시점의 불용어 필터링(클라이언트 측)을 제어합니다. 인덱스 수준의 불용어 구성(서버 측)은 IndexInfo.stopwords를 참고하세요. 인덱스 수준 STOPWORDS 0과 함께 쿼리 시점 불용어를 사용하면 역효과가 납니다.

    - **dialect** (*int* *,* *optional*): Redis 방언 버전입니다. 기본값은 2입니다.
    - **text_weights** (*Optional* *[* *Dict* *[* *str* *,* *float* *]* *]*): 쿼리 텍스트에 있는 개별 단어의 중요도 가중치입니다. 기본값은 None이며 이 경우 text_scorer 점수를 수정하지 않습니다.

!!! note "참고"

    AggregateHybridQuery는 런타임 매개변수를 지원하지 않는 FT.AGGREGATE 명령을 사용합니다. 런타임 매개변수(ef_runtime, search_window_size 등)를 지원받으려면 FT.SEARCH 명령을 사용하는 VectorQuery 또는 VectorRangeQuery를 사용하세요.

- **예외:**

    - **ValueError**: 텍스트 문자열이 비어 있거나 불용어를 제거한 후 텍스트 문자열이 비게 되는 경우
    - **TypeError**: 불용어가 문자열의 집합, 리스트 또는 튜플이 아닌 경우

- **매개변수:**

    - **text** (*str*)
    - **text_field_name** (*str*)
    - **vector** (*bytes* *|* *list* *[* *float* *]*)
    - **vector_field_name** (*str*)
    - **text_scorer** (*str*)
    - **filter_expression** (*str* *|* [*FilterExpression*](filter.md#filterexpression) *|* *None*)
    - **alpha** (*float*)
    - **dtype** (*str*)
    - **num_results** (*int*)
    - **return_fields** (*list* *[* *str* *]* *|* *None*)
    - **stopwords** (*str* *|* *set* *[* *str* *]* *|* *None*)
    - **dialect** (*int*)
    - **text_weights** (*dict* *[* *str* *,* *float* *]* *|* *None*)

#### `add_scores()`

설정하면 점수를 행의 일반 필드로 포함합니다.

- **반환 타입:**
    *AggregateRequest*

#### `apply(**kwexpr)`

각 결과에 추가할 하나 이상의 프로젝션 표현식을 지정합니다

### `Parameters`

- **kwexpr**: 프로젝션을 위한 하나 이상의 키-값 쌍입니다. 키는 프로젝션의 별칭이고 값은 프로젝션 표현식 자체입니다. 예를 들면 apply(square_root="sqrt(@foo)")입니다

- **반환 타입:**
    *AggregateRequest*

#### `dialect(dialect)`

집계 명령에 dialect 필드를 추가합니다.

- **dialect** - 쿼리를 실행할 방언 버전

- **매개변수:**
    **dialect** (*int*)
- **반환 타입:**
    *AggregateRequest*

#### `filter(expressions)`

결과 집합의 값과 관련된 조건자를 사용하여 쿼리 후 결과에 대한 필터를 지정합니다.

### `Parameters`

- **fields**: 그룹화할 필드입니다. 단일 문자열이거나 문자열의 목록일 수 있습니다.

- **매개변수:**
    **expressions** (*str* *|* *List* *[* *str* *]*)
- **반환 타입:**
    *AggregateRequest*

#### `group_by(fields, *reducers)`

집계를 그룹화할 필드를 지정합니다.

### `Parameters`

- **fields**: 그룹화할 필드입니다. 단일 문자열이거나 문자열의 목록일 수 있습니다. 두 경우 모두 필드는 @field로 지정해야 합니다.
- **reducers**: 하나 이상의 리듀서입니다. 리듀서는 집계 모듈에서 찾을 수 있습니다.

- **매개변수:**

    - **fields** (*str* *|* *List* *[* *str* *]*)
    - **reducers** (*Reducer*)

- **반환 타입:**
    *AggregateRequest*

#### `limit(offset, num)`

가장 최근의 그룹 또는 쿼리에 대한 제한을 설정합니다.

아직 (group_by()로) 정의된 그룹이 없으면 쿼리 결과의 초기 풀에 대한 제한을 설정합니다. 그렇지 않으면 이전 그룹에서 처리되는 항목의 수를 제한합니다.

초기 검색 결과에 제한을 설정하면 대규모 데이터 집합의 샘플에 집계를 실행하려 할 때 유용할 수 있습니다.

### `Parameters`

- **offset**: 페이지 매김을 시작할 결과 오프셋
- **num**: 반환할 결과의 수

초기 결과를 정렬하는 예제:

``
AggregateRequest("@sale_amount:[10000, inf]")            .limit(0, 10)            .group_by("@state", r.count())
``

@sale_amount:[10000, inf] 쿼리의 처음 10개 결과에서 찾은 주(state)로만 그룹화합니다. 반면에,

``
AggregateRequest("@sale_amount:[10000, inf]")            .limit(0, 1000)            .group_by("@state", r.count()            .limit(0, 10)
``

쿼리와 일치하는 모든 결과를 그룹화하지만 처음 10개 그룹만 반환합니다.

*상위 N개* 방식의 쿼리만 반환하려면 대신 sort_by()를 사용하는 것을 고려하세요.

- **매개변수:**

    - **offset** (*int*)
    - **num** (*int*)

- **반환 타입:**
    *AggregateRequest*

#### `load(*fields)`

응답에서 반환할 필드를 나타냅니다. 이 필드는 암시적으로 지정된 다른 필드에 더해 반환됩니다.

### `Parameters`

- **fields**: 필드를 지정하지 않으면 모든 필드가 로드됩니다.

그렇지 않으면 필드를 @field 형식으로 제공해야 합니다.

- **매개변수:**
    **fields** (*str*)
- **반환 타입:**
    *AggregateRequest*

#### `scorer(scorer)`

문서 관련성을 평가하는 데 다른 점수 매기기 함수를 사용합니다. 기본값은 TFIDF입니다.

- **매개변수:**
    **scorer** (*str*): 사용할 점수 매기기 함수입니다(예: TFIDF.DOCNORM 또는 BM25).
- **반환 타입:**
    *AggregateRequest*

#### `set_text_weights(weights)`

쿼리의 텍스트 가중치를 설정하거나 업데이트합니다.

- **매개변수:**
    **weights** (*dict* *[* *str* *,* *float* *]*): 단어:가중치 매핑의 딕셔너리입니다.

#### `sort_by(*fields, **kwargs)`

결과를 정렬하는 방법을 나타냅니다. *상위 N개* 방식의 쿼리에도 사용할 수 있습니다

### `Parameters`

- **fields**: 정렬 기준이 되는 필드입니다. 단일 필드이거나 필드의 목록일 수 있습니다. 순서를 지정하려면 Asc 또는 Desc 래퍼 클래스를 사용할 수 있습니다.
- **max**: 반환할 최대 결과 수입니다. LIMIT 대신 사용할 수 있으며 더 빠르기도 합니다.

foo를 오름차순으로, bar를 내림차순으로 정렬하는 예제:

``
sort_by(Asc("@foo"), Desc("@bar"))
``

상위 10명의 고객을 반환합니다.

``
AggregateRequest()            .group_by("@customer", r.sum("@paid").alias(FIELDNAME))            .sort_by(Desc("@paid"), max=10)
``

- **매개변수:**
    **fields** (*str*)
- **반환 타입:**
    *AggregateRequest*

#### `with_schema()`

설정하면 결과 객체의 schema 프로퍼티에 [field, type] 항목의 목록이 들어갑니다.

- **반환 타입:**
    *AggregateRequest*

#### `property params: dict[str, Any]`

집계의 매개변수를 반환합니다.

- **반환값:**
    집계의 매개변수입니다.
- **반환 타입:**
    Dict[str, Any]

#### `property stopwords: set[str]`

쿼리에서 사용된 불용어를 반환합니다. :returns: 쿼리에서 사용된 불용어입니다. :rtype: Set[str]

#### `property text_weights: dict[str, float]`

텍스트 가중치를 가져옵니다.

- **반환값:**
    가중치 매핑입니다.
- **반환 타입:**
    Dictionary of word

!!! note "참고"

    [AggregateHybridQuery](#aggregatehybridquery)(및 `HybridQuery`)의 `stopwords` 매개변수는 쿼리 시점의 불용어 필터링(클라이언트 측)을 제어합니다. 인덱스 수준의 불용어 구성(서버 측)은 `redisvl.schema.IndexInfo.stopwords`를 참고하세요. 인덱스 수준 `STOPWORDS 0`과 함께 쿼리 시점 불용어를 사용하면 역효과가 납니다.

!!! note "참고"

    `HybridQuery`와 [AggregateHybridQuery](#aggregatehybridquery)는 선형 결합을 일관되지 않게 적용합니다. `HybridQuery`는 `linear_alpha`로 텍스트 점수에 가중치를 주는 반면, [AggregateHybridQuery](#aggregatehybridquery)는 `alpha`로 벡터 점수에 가중치를 줍니다. 두 클래스 사이를 전환할 때는 `alpha` 설정을 주의해서 수정하세요.

!!! note "참고"

    **하이브리드 쿼리의 런타임 매개변수**

    **중요:** AggregateHybridQuery는 런타임 매개변수를 지원하지 않는 FT.AGGREGATE 명령을 사용합니다. 런타임 매개변수(`ef_runtime`, `search_window_size`, `use_search_history`, `search_buffer_capacity`)는 FT.SEARCH 명령에서만 지원됩니다.

    런타임 매개변수를 지원받으려면 AggregateHybridQuery 대신 `HybridQuery`, [VectorQuery](#vectorquery) 또는 [VectorRangeQuery](#vectorrangequery)를 사용하세요.

    HybridQuery를 사용하는 예제(런타임 매개변수 지원):

    ```python
    from redisvl.query import HybridQuery

    query = HybridQuery(
        text="query string",
        text_field_name="description",
        vector=[0.1, 0.2, 0.3],
        vector_field_name="embedding",
        vector_search_method="KNN",
        knn_ef_runtime=150,  # Runtime parameters work with HybridQuery
        return_fields=["description"],
        num_results=10,
    )
    ```

## HybridQuery

### `class HybridQuery(text, text_field_name, vector, vector_field_name, vector_param_name='vector', text_scorer='BM25STD', yield_text_score_as=None, vector_search_method=None, knn_ef_runtime=None, range_radius=None, range_epsilon=None, yield_vsim_score_as=None, filter_expression=None, combination_method=None, rrf_window=20, rrf_constant=60, linear_alpha=0.3, yield_combined_score_as=None, dtype='float32', num_results=10, return_fields=None, stopwords='english', text_weights=None)`

기반 클래스: `object`

구성 가능한 융합 방법으로 텍스트 검색과 벡터 유사도를 결합하는 하이브리드 검색 쿼리입니다.

```python
from redisvl.query import HybridQuery
from redisvl.index import SearchIndex

index = SearchIndex.from_yaml("path/to/index.yaml")

query = HybridQuery(
    text="example text",
    text_field_name="text_field",
    vector=[0.1, 0.2, 0.3],
    vector_field_name="vector_field",
    text_scorer="BM25STD",
    yield_text_score_as="text_score",
    yield_vsim_score_as="vector_similarity",
    combination_method="LINEAR",
    linear_alpha=0.3,
    yield_combined_score_as="hybrid_score",
    num_results=10,
    return_fields=["field1", "field2"],
    stopwords="english",
)

results = index.query(query)
```

!!! note "참고"

    - [FT.HYBRID command documentation](https://redis.io/docs/latest/commands/ft.hybrid)

- [redis-py hybrid_search documentation](https://redis.readthedocs.io/en/stable/redismodules.html#redis.commands.search.commands.SearchCommands.hybrid_search)

HybridQuery 객체를 인스턴스화합니다.

- **매개변수:**

    - **text** (*str*): 검색할 텍스트입니다.
    - **text_field_name** (*str*): 검색할 텍스트 필드 이름입니다.
    - **vector** (*bytes* *|* *list* *[* *float* *]*): 벡터 유사도 검색을 수행할 벡터입니다.
    - **vector_field_name** (*str*): 검색할 벡터 필드 이름입니다.
    - **vector_param_name** (*str*): 벡터 blob이 들어 있는 매개변수 치환의 이름입니다.
    - **text_scorer** (*str*): 사용할 텍스트 점수 매기기 함수입니다. 옵션은 {TFIDF, TFIDF.DOCNORM, BM25STD, BM25STD.NORM, BM25STD.TANH, DISMAX, DOCSCORE, HAMMING}입니다. 기본값은 "BM25STD"입니다. 지원되는 점수 매기기 알고리즘에 대한 자세한 내용은 [https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/scoring/](https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/scoring/)을 참고하세요.
    - **yield_text_score_as** (*str* *|* *None*): 텍스트 점수를 담을 필드의 이름입니다.
    - **vector_search_method** (*Literal* *[* *'KNN'* *,* *'RANGE'* *]* *|* *None*): 사용할 벡터 검색 방법입니다. 옵션은 {KNN, RANGE}입니다. 기본값은 None입니다.
    - **knn_ef_runtime** (*int* *|* *None*): vector_search_method가 "KNN"일 때 HNSW의 탐색 계수입니다. 기본값은 None이며 이 경우 EF_RUNTIME을 생략하고 인덱스에 구성된 값을 사용합니다.
    - **range_radius** (*float* *|* *None*): 검색 반경으로, vector_search_method가 "RANGE"이면 필수입니다. 0도 유효합니다.
    - **range_epsilon** (*float* *|* *None*): vector_search_method가 "RANGE"일 때 HNSW와 SVS-VAMANA의 검색 정확도 매개변수입니다. 기본값은 None이며 이 경우 EPSILON을 생략하고 인덱스에 구성된 값을 사용합니다.
    - **yield_vsim_score_as** (*str* *|* *None*): 벡터 유사도 점수를 담을 필드의 이름입니다.
    - **filter_expression** (*str* *|* [*FilterExpression*](filter.md#filterexpression) *|* *None*): 텍스트 검색과 벡터 검색 모두에 사용할 필터 표현식입니다. 기본값은 None입니다.
    - **combination_method** (*Literal* *[* *'RRF'* *,* *'LINEAR'* *]* *|* *None*): 사용할 결합 방법입니다. 옵션은 {RRF, LINEAR}입니다. 지정하지 않으면 서버의 기본값은 RRF입니다. yield_combined_score_as만 설정하면 별칭이 서버에 전달되도록 RRF가 명시적으로 전송됩니다. "RRF"를 지정하면 rrf_window와 rrf_constant 중 적어도 하나를 제공해야 합니다. "LINEAR"를 지정하면 linear_alpha와 linear_beta 중 적어도 하나를 제공해야 합니다.
    - **rrf_window** (*int*): 상호 순위 융합(reciprocal rank fusion, RRF) 결합 방법에 사용할 창 크기입니다. 융합 범위를 제한합니다.
    - **rrf_constant** (*int*): 상호 순위 융합(reciprocal rank fusion, RRF) 결합 방법에 사용할 상수입니다. 순위 영향력의 감쇠를 제어합니다.
    - **linear_alpha** (*float*): 선형 결합 방법(LINEAR)에서 텍스트 쿼리의 가중치입니다. 0과 1에서도 텍스트 검색과 벡터 검색이 모두 실행되므로, 하나만 필요하면 VectorQuery 또는 TextQuery를 사용하세요.
    - **yield_combined_score_as** (*str* *|* *None*): 결합된 점수를 담을 필드의 이름입니다.
    - **dtype** (*str*): 벡터의 데이터 타입입니다. 기본값은 "float32"입니다.
    - **num_results** (*int* *|* *None*): 반환할 결과의 수입니다.
    - **return_fields** (*list* *[* *str* *]* *|* *None*): 반환할 필드입니다. 기본값은 None입니다.
    - **stopwords** (*Optional* *[* *Union* *[* *str* *,* *Set* *[* *str* *]* *]* *]* *,* *optional*):

        검색에 사용하기 전에 제공된 텍스트에서 제거할 불용어입니다. "english" "german" 같은 문자열을 제공하면 해당 언어의 기본 불용어 집합을 사용합니다. 문자열의 리스트, 집합 또는 튜플을 제공하면 이를 불용어로 사용합니다. 기본값은 "english"입니다. "None"으로 설정하면 불용어를 제거하지 않습니다.

        참고: 이 매개변수는 쿼리 시점의 불용어 필터링(클라이언트 측)을 제어합니다. 인덱스 수준의 불용어 구성(서버 측)은 IndexInfo.stopwords를 참고하세요. 인덱스 수준 STOPWORDS 0과 함께 쿼리 시점 불용어를 사용하면 역효과가 납니다.

    - **text_weights** (*Optional* *[* *Dict* *[* *str* *,* *float* *]* *]*): 쿼리 텍스트에 있는 개별 단어의 중요도 가중치입니다. 기본값은 None이며 이 경우 text_scorer 점수를 수정하지 않습니다.

- **예외:**

    - **TypeError**: 불용어가 문자열의 집합, 리스트 또는 튜플이 아닌 경우
    - **ValueError**: 텍스트 문자열이 비어 있거나 불용어를 제거한 후 텍스트 문자열이 비게 되는 경우
    - **ValueError**: vector_search_method가 정의되었지만 {KNN, RANGE} 중 하나가 아닌 경우
    - **ValueError**: vector_search_method가 "KNN"이고 knn_k가 제공되지 않은 경우
    - **ValueError**: vector_search_method가 "RANGE"이고 range_radius가 제공되지 않은 경우

!!! note "참고"

    [HybridQuery](#hybridquery)(및 `AggregateHybridQuery`)의 `stopwords` 매개변수는 쿼리 시점의 불용어 필터링(클라이언트 측)을 제어합니다. 인덱스 수준의 불용어 구성(서버 측)은 `redisvl.schema.IndexInfo.stopwords`를 참고하세요. 인덱스 수준 `STOPWORDS 0`과 함께 쿼리 시점 불용어를 사용하면 역효과가 납니다.

!!! note "참고"

    [HybridQuery](#hybridquery)와 `AggregateHybridQuery`는 선형 결합을 일관되지 않게 적용합니다. [HybridQuery](#hybridquery)는 `linear_alpha`로 텍스트 점수에 가중치를 주는 반면, `AggregateHybridQuery`는 `alpha`로 벡터 점수에 가중치를 줍니다. 두 클래스 사이를 전환할 때는 `alpha` 설정을 주의해서 수정하세요.

## TextQuery

### `class TextQuery(text, text_field_name, text_scorer='BM25STD', filter_expression=None, return_fields=None, num_results=10, return_score=True, dialect=2, sort_by=None, in_order=False, params=None, stopwords='english', text_weights=None)`

기반 클래스: `BaseQuery`

TextQuery는 선택적 필터 표현식과 함께 전문 검색을 실행하는 쿼리입니다.

```python
from redisvl.query import TextQuery
from redisvl.index import SearchIndex

index = SearchIndex.from_yaml("index.yaml")

query = TextQuery(
    text="example text",
    text_field_name="text_field",
    text_scorer="BM25STD",
    filter_expression=None,
    num_results=10,
    return_fields=["field1", "field2"],
    stopwords="english",
    dialect=2,
)

results = index.query(query)
```

선택적 필터 표현식과 함께 전문 검색을 실행하는 쿼리입니다.

- **매개변수:**

    - **text** (*str*): 텍스트 검색을 수행할 텍스트 문자열입니다.
    - **text_field_name** (*Union* *[* *str* *,* *Dict* *[* *str* *,* *float* *]* *]*): 텍스트 검색을 수행할 문서 필드의 이름, 또는 필드 이름을 가중치에 매핑하는 딕셔너리입니다.
    - **text_scorer** (*str* *,* *optional*): 사용할 텍스트 점수 매기기 알고리즘입니다. 기본값은 BM25STD입니다. 옵션은 {TFIDF, BM25STD, BM25, TFIDF.DOCNORM, DISMAX, DOCSCORE}입니다. [https://redis.io/docs/latest/develop/interact/search-and-query/advanced-concepts/scoring/](https://redis.io/docs/latest/develop/interact/search-and-query/advanced-concepts/scoring/)을 참고하세요.
    - **filter_expression** (*Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *,* *optional*): 텍스트 검색과 함께 적용할 필터입니다. 기본값은 None입니다.
    - **return_fields** (*List* *[* *str* *]*): 검색 결과와 함께 반환할 선언된 필드입니다.
    - **num_results** (*int* *,* *optional*): 검색에서 반환할 상위 k개 결과입니다. 기본값은 10입니다.
    - **return_score** (*bool* *,* *optional*): 텍스트 점수를 반환할지 여부입니다. 기본값은 True입니다.
    - **dialect** (*int* *,* *optional*): Redis Search 쿼리 방언입니다. 기본값은 2입니다.
    - **sort_by** (*Optional* *[* *SortSpec* *]*): 결과를 정렬할 하나 이상의 필드입니다. 다음 중 하나일 수 있습니다.

        - str: 단일 필드 이름
        - Tuple[str, str]: (field_name, "ASC"|"DESC")
        - List: 필드 또는 튜플의 목록. 참고: Redis 정렬에는 첫 번째 필드만 사용됩니다. 기본값은 None입니다. 결과는 텍스트 점수순으로 정렬됩니다.

    - **in_order** (*bool*): 필드의 용어가 사이의 오프셋과 관계없이 쿼리 필터의 용어와 같은 순서여야 합니다. 기본값은 False입니다.
    - **params** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *optional*): 쿼리의 매개변수입니다. 기본값은 None입니다.
    - **stopwords** (*Optional* *[* *Union* *[* *str* *,* *Set* *[* *str* *]* *]*):

        쿼리 텍스트에서 제거할 불용어 집합입니다(클라이언트 측 필터링). ‘english’나 ‘spanish’ 같은 언어를 제공하면 해당 언어의 기본 불용어 집합을 사용합니다. 사용자는 단어의 List나 Set을 제공하여 자체 불용어를 지정할 수 있습니다. None으로 설정하면 단어를 제거하지 않습니다. 기본값은 ‘english’입니다.

        참고: 이 매개변수는 쿼리 시점의 불용어 필터링(클라이언트 측)을 제어합니다. 인덱스 수준의 불용어 구성(서버 측)은 IndexInfo.stopwords를 참고하세요. 인덱스 수준 STOPWORDS 0과 함께 쿼리 시점 불용어를 사용하면 역효과가 납니다.

    - **text_weights** (*Optional* *[* *Dict* *[* *str* *,* *float* *]* *]*): 쿼리 텍스트에 있는 개별 단어의 중요도 가중치입니다. 기본값은 None이며 이 경우 text_scorer 점수를 수정하지 않습니다.

- **예외:**

    - **ValueError**: 불용어 필터링 후 텍스트가 비어 있거나 불용어 언어 문자열을 로드할 수 없는 경우
    - **TypeError**: 불용어가 문자열의 유효한 이터러블 집합이 아닌 경우

#### `dialect(dialect)`

쿼리에 dialect 필드를 추가합니다.

- **dialect** - 쿼리를 실행할 방언 버전

- **매개변수:**
    **dialect** (*int*)
- **반환 타입:**
    *Query*

#### `expander(expander)`

쿼리에 expander 필드를 추가합니다.

- **expander** - 확장기의 이름

- **매개변수:**
    **expander** (*str*)
- **반환 타입:**
    *Query*

#### `in_order()`

쿼리 용어가 문서에서 같은 순서로 나타나는 문서만 일치시킵니다. 즉, "hello world" 쿼리에 대해 "world hello"는 일치하지 않습니다.

- **반환 타입:**
    *Query*

#### `language(language)`

쿼리를 지정된 언어로 작성된 것으로 분석합니다.

- **매개변수:**
    **language** (*str*): 언어입니다(예: chinese 또는 english).
- **반환 타입:**
    *Query*

#### `limit_fields(*fields)`

검색을 특정 TEXT 필드로만 제한합니다.

- **fields**: 각 요소는 문자열이어야 하며, 대소문자를 구분하는 필드 이름으로서

정의된 스키마에 있는 것이어야 합니다.

- **매개변수:**
    **fields** (*str*)
- **반환 타입:**
    *Query*

#### `limit_ids(*ids)`

결과를 미리 알고 있는 임의 길이의 특정 문서 id 집합으로 제한합니다.

- **반환 타입:**
    *Query*

#### `no_content()`

쿼리가 문서 내용이 아니라 id만 반환하도록 설정합니다.

- **반환 타입:**
    *Query*

#### `no_stopwords()`

쿼리에서 불용어가 필터링되지 않도록 합니다. 불용어가 없다고 확신하는 매우 큰 쿼리에서만 유용합니다.

- **반환 타입:**
    *Query*

#### `paging(offset, num)`

쿼리의 페이지 매김을 설정합니다(기본값은 0..10).

- **offset**: 결과의 페이지 매김 오프셋입니다. 기본값은 0입니다
- **num**: 원하는 결과의 수입니다

- **매개변수:**

    - **offset** (*int*)
    - **num** (*int*)

- **반환 타입:**
    *Query*

#### `query_string()`

이 쿼리의 쿼리 문자열만 반환합니다.

- **반환 타입:**
    str

#### `return_fields(*fields, skip_decode=None)`

검색 결과와 함께 반환할 필드를 설정합니다.

- **매개변수:**

    - **\*fields**: 반환할 필드 이름으로, 개수는 가변적입니다.
    - **skip_decode** (*str* *|* *list* *[* *str* *]* *|* *None*): 디코딩하지 않을 선택적 필드 이름 또는 필드 이름 목록입니다. 임베딩 같은 바이너리 데이터에 유용합니다.

- **반환값:**
    메서드 체이닝을 위해 쿼리 객체를 반환합니다.
- **반환 타입:**
    self
- **예외:**
    **TypeError**: skip_decode가 문자열, 리스트 또는 None이 아닌 경우

#### `scorer(scorer)`

문서 관련성을 평가하는 데 다른 점수 매기기 함수를 사용합니다. 기본값은 TFIDF입니다.

Redis 8.0부터 기본값이 BM25STD로 변경되었습니다.

- **매개변수:**
    **scorer** (*str*): 사용할 점수 매기기 함수입니다(예: TFIDF.DOCNORM 또는 BM25).
- **반환 타입:**
    *Query*

#### `set_field_weights(field_weights)`

쿼리의 필드 가중치를 설정하거나 업데이트합니다.

- **매개변수:**
    **field_weights** (*str* *|* *dict* *[* *str* *,* *float* *]*): 단일 필드 이름 또는 필드:가중치 매핑의 딕셔너리입니다.

#### `set_filter(filter_expression=None)`

쿼리의 필터 표현식을 설정합니다.

- **매개변수:**
    **filter_expression** (*Optional* *[* *Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *]* *,* *optional*): 쿼리에 사용할 필터 표현식 또는 쿼리 문자열입니다.
- **예외:**
    **TypeError**: filter_expression이 유효한 FilterExpression이나 문자열이 아닌 경우

#### `set_text_weights(weights)`

쿼리의 텍스트 가중치를 설정하거나 업데이트합니다.

- **매개변수:**

    - **text_weights**: 단어:가중치 매핑의 딕셔너리입니다.
    - **weights** (*dict* *[* *str* *,* *float* *]*)

#### `slop(slop)`

구문 용어 사이에 일치하지 않는 용어를 최대 N개까지 허용합니다(0은 정확한 구문을 의미함).

- **매개변수:**
    **slop** (*int*)
- **반환 타입:**
    *Query*

#### `sort_by(sort_spec=None, asc=True)`

쿼리 결과의 정렬 순서를 설정합니다.

이 메서드는 단일 필드 또는 여러 필드를 기준으로 한 정렬을 지원합니다. Redis Search는 기본적으로 단일 SORTBY 필드만 지원한다는 점에 유의하세요. 여러 필드를 지정하면 첫 번째 필드만 Redis SORTBY 절에 사용됩니다.

- **매개변수:**

    - **sort_spec** (*str* *|* *tuple* *[* *str* *,* *str* *]* *|* *list* *[* *str* *|* *tuple* *[* *str* *,* *str* *]* *]* *|* *None*): 다양한 형식의 정렬 명세입니다.

        - str: 단일 필드 이름
        - Tuple[str, str]: (field_name, "ASC"|"DESC")
        - List: 필드 이름 또는 튜플의 목록

    - **asc** (*bool*): 지정하지 않은 경우의 기본 정렬 방향입니다(sort_spec이 문자열일 때만 사용됨). 기본값은 True(오름차순)입니다.

- **반환값:**
    메서드 체이닝을 위해 쿼리 객체를 반환합니다.
- **반환 타입:**
    self
- **예외:**

    - **TypeError**: sort_spec이 유효한 타입이 아닌 경우
    - **ValueError**: 방향이 "ASC" 또는 "DESC"가 아닌 경우

### `Examples`

```pycon
>> query.sort_by("price")  # Single field, ascending
>> query.sort_by(("price", "DESC"))  # Single field, descending
>> query.sort_by(["price", "rating"])  # Multiple fields (only first used)
>> query.sort_by([("price", "DESC"), ("rating", "ASC")])
```

!!! note "참고"

    여러 필드를 지정하면 Redis에서는 첫 번째 필드만 정렬에 사용됩니다. 향후 버전에서는 Python의 쿼리 후 정렬을 통해 여러 필드 정렬을 지원할 수 있습니다.

#### `timeout(timeout)`

모듈의 타임아웃 매개변수를 재정의합니다.

- **매개변수:**
    **timeout** (*float*)
- **반환 타입:**
    *Query*

#### `verbatim()`

쿼리를 있는 그대로 사용하도록, 즉 쿼리 확장이나 어간 추출을 사용하지 않도록 설정합니다.

- **반환 타입:**
    *Query*

#### `with_payloads()`

엔진에 문서 페이로드를 반환하도록 요청합니다.

- **반환 타입:**
    *Query*

#### `with_scores()`

엔진에 문서 검색 점수를 반환하도록 요청합니다.

- **반환 타입:**
    *Query*

#### `property field_weights: dict[str, float]`

쿼리의 필드 가중치를 가져옵니다.

- **반환값:**
    필드 이름을 가중치에 매핑하는 딕셔너리

#### `property filter: str | `[`FilterExpression`](filter.md#filterexpression)` `

쿼리의 필터 표현식입니다.

#### `property params: dict[str, Any]`

쿼리 매개변수를 반환합니다.

#### `property query: Self`

자기 자신을 쿼리 객체로 반환합니다.

#### `property text_field_name: str | dict[str, float]`

텍스트 필드 이름을 가져옵니다(이전 버전과의 호환성을 위한 것).

- **반환값:**
    단일 필드 이름 문자열(가중치가 1.0인 필드가 하나뿐인 경우) 또는 필드:가중치 매핑의 딕셔너리입니다.

#### `property text_weights: dict[str, float]`

텍스트 가중치를 가져옵니다.

- **반환값:**
    가중치 매핑입니다.
- **반환 타입:**
    Dictionary of word

!!! note "참고"

    [TextQuery](#textquery)의 `stopwords` 매개변수는 쿼리 시점의 불용어 필터링(클라이언트 측)을 제어합니다. 인덱스 수준의 불용어 구성(서버 측)은 `redisvl.schema.IndexInfo.stopwords`를 참고하세요. 인덱스 수준 `STOPWORDS 0`과 함께 쿼리 시점 불용어를 사용하면 역효과가 납니다.

## FilterQuery

### `class FilterQuery(filter_expression=None, return_fields=None, num_results=10, dialect=2, sort_by=None, in_order=False, params=None)`

기반 클래스: `BaseQuery`

필터 표현식으로 필터링된 검색을 실행하는 쿼리입니다.

- **매개변수:**

    - **filter_expression** (*Optional* *[* *Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *]*): 쿼리에 사용할 선택적 필터 표현식입니다. 기본값은 ‘\*’입니다.
    - **return_fields** (*Optional* *[* *List* *[* *str* *]* *]* *,* *optional*): 반환할 필드입니다.
    - **num_results** (*Optional* *[* *int* *]* *,* *optional*): 반환할 결과의 수입니다. 기본값은 10입니다.
    - **dialect** (*int* *,* *optional*): 쿼리 방언입니다. 기본값은 2입니다.
    - **sort_by** (*Optional* *[* *SortSpec* *]* *,* *optional*): 결과를 정렬할 하나 이상의 필드입니다. 다음 중 하나일 수 있습니다.

        - str: 단일 필드 이름(예: "price")
        - Tuple[str, str]: (field_name, "ASC"|"DESC")(예: ("price", "DESC"))
        - List: 필드 또는 튜플의 목록(예: ["price", ("rating", "DESC")]). 참고: Redis Search는 단일 필드 정렬만 지원하므로 첫 번째 필드만 사용됩니다. 기본값은 None입니다.

    - **in_order** (*bool* *,* *optional*): 필드의 용어가 쿼리 필터의 용어와 같은 순서여야 합니다. 기본값은 False입니다.
    - **params** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *optional*): 쿼리의 매개변수입니다. 기본값은 None입니다.

- **예외:**
    **TypeError**: filter_expression이 redisvl.query.FilterExpression 타입이 아닌 경우

#### `dialect(dialect)`

쿼리에 dialect 필드를 추가합니다.

- **dialect** - 쿼리를 실행할 방언 버전

- **매개변수:**
    **dialect** (*int*)
- **반환 타입:**
    *Query*

#### `expander(expander)`

쿼리에 expander 필드를 추가합니다.

- **expander** - 확장기의 이름

- **매개변수:**
    **expander** (*str*)
- **반환 타입:**
    *Query*

#### `in_order()`

쿼리 용어가 문서에서 같은 순서로 나타나는 문서만 일치시킵니다. 즉, "hello world" 쿼리에 대해 "world hello"는 일치하지 않습니다.

- **반환 타입:**
    *Query*

#### `language(language)`

쿼리를 지정된 언어로 작성된 것으로 분석합니다.

- **매개변수:**
    **language** (*str*): 언어입니다(예: chinese 또는 english).
- **반환 타입:**
    *Query*

#### `limit_fields(*fields)`

검색을 특정 TEXT 필드로만 제한합니다.

- **fields**: 각 요소는 문자열이어야 하며, 대소문자를 구분하는 필드 이름으로서

정의된 스키마에 있는 것이어야 합니다.

- **매개변수:**
    **fields** (*str*)
- **반환 타입:**
    *Query*

#### `limit_ids(*ids)`

결과를 미리 알고 있는 임의 길이의 특정 문서 id 집합으로 제한합니다.

- **반환 타입:**
    *Query*

#### `no_content()`

쿼리가 문서 내용이 아니라 id만 반환하도록 설정합니다.

- **반환 타입:**
    *Query*

#### `no_stopwords()`

쿼리에서 불용어가 필터링되지 않도록 합니다. 불용어가 없다고 확신하는 매우 큰 쿼리에서만 유용합니다.

- **반환 타입:**
    *Query*

#### `paging(offset, num)`

쿼리의 페이지 매김을 설정합니다(기본값은 0..10).

- **offset**: 결과의 페이지 매김 오프셋입니다. 기본값은 0입니다
- **num**: 원하는 결과의 수입니다

- **매개변수:**

    - **offset** (*int*)
    - **num** (*int*)

- **반환 타입:**
    *Query*

#### `query_string()`

이 쿼리의 쿼리 문자열만 반환합니다.

- **반환 타입:**
    str

#### `return_fields(*fields, skip_decode=None)`

검색 결과와 함께 반환할 필드를 설정합니다.

- **매개변수:**

    - **\*fields**: 반환할 필드 이름으로, 개수는 가변적입니다.
    - **skip_decode** (*str* *|* *list* *[* *str* *]* *|* *None*): 디코딩하지 않을 선택적 필드 이름 또는 필드 이름 목록입니다. 임베딩 같은 바이너리 데이터에 유용합니다.

- **반환값:**
    메서드 체이닝을 위해 쿼리 객체를 반환합니다.
- **반환 타입:**
    self
- **예외:**
    **TypeError**: skip_decode가 문자열, 리스트 또는 None이 아닌 경우

#### `scorer(scorer)`

문서 관련성을 평가하는 데 다른 점수 매기기 함수를 사용합니다. 기본값은 TFIDF입니다.

Redis 8.0부터 기본값이 BM25STD로 변경되었습니다.

- **매개변수:**
    **scorer** (*str*): 사용할 점수 매기기 함수입니다(예: TFIDF.DOCNORM 또는 BM25).
- **반환 타입:**
    *Query*

#### `set_filter(filter_expression=None)`

쿼리의 필터 표현식을 설정합니다.

- **매개변수:**
    **filter_expression** (*Optional* *[* *Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *]* *,* *optional*): 쿼리에 사용할 필터 표현식 또는 쿼리 문자열입니다.
- **예외:**
    **TypeError**: filter_expression이 유효한 FilterExpression이나 문자열이 아닌 경우

#### `slop(slop)`

구문 용어 사이에 일치하지 않는 용어를 최대 N개까지 허용합니다(0은 정확한 구문을 의미함).

- **매개변수:**
    **slop** (*int*)
- **반환 타입:**
    *Query*

#### `sort_by(sort_spec=None, asc=True)`

쿼리 결과의 정렬 순서를 설정합니다.

이 메서드는 단일 필드 또는 여러 필드를 기준으로 한 정렬을 지원합니다. Redis Search는 기본적으로 단일 SORTBY 필드만 지원한다는 점에 유의하세요. 여러 필드를 지정하면 첫 번째 필드만 Redis SORTBY 절에 사용됩니다.

- **매개변수:**

    - **sort_spec** (*str* *|* *tuple* *[* *str* *,* *str* *]* *|* *list* *[* *str* *|* *tuple* *[* *str* *,* *str* *]* *]* *|* *None*): 다양한 형식의 정렬 명세입니다.

        - str: 단일 필드 이름
        - Tuple[str, str]: (field_name, "ASC"|"DESC")
        - List: 필드 이름 또는 튜플의 목록

    - **asc** (*bool*): 지정하지 않은 경우의 기본 정렬 방향입니다(sort_spec이 문자열일 때만 사용됨). 기본값은 True(오름차순)입니다.

- **반환값:**
    메서드 체이닝을 위해 쿼리 객체를 반환합니다.
- **반환 타입:**
    self
- **예외:**

    - **TypeError**: sort_spec이 유효한 타입이 아닌 경우
    - **ValueError**: 방향이 "ASC" 또는 "DESC"가 아닌 경우

### `Examples`

```pycon
>> query.sort_by("price")  # Single field, ascending
>> query.sort_by(("price", "DESC"))  # Single field, descending
>> query.sort_by(["price", "rating"])  # Multiple fields (only first used)
>> query.sort_by([("price", "DESC"), ("rating", "ASC")])
```

!!! note "참고"

    여러 필드를 지정하면 Redis에서는 첫 번째 필드만 정렬에 사용됩니다. 향후 버전에서는 Python의 쿼리 후 정렬을 통해 여러 필드 정렬을 지원할 수 있습니다.

#### `timeout(timeout)`

모듈의 타임아웃 매개변수를 재정의합니다.

- **매개변수:**
    **timeout** (*float*)
- **반환 타입:**
    *Query*

#### `verbatim()`

쿼리를 있는 그대로 사용하도록, 즉 쿼리 확장이나 어간 추출을 사용하지 않도록 설정합니다.

- **반환 타입:**
    *Query*

#### `with_payloads()`

엔진에 문서 페이로드를 반환하도록 요청합니다.

- **반환 타입:**
    *Query*

#### `with_scores()`

엔진에 문서 검색 점수를 반환하도록 요청합니다.

- **반환 타입:**
    *Query*

#### `property filter: str | `[`FilterExpression`](filter.md#filterexpression)` `

쿼리의 필터 표현식입니다.

#### `property params: dict[str, Any]`

쿼리 매개변수를 반환합니다.

#### `property query: Self`

자기 자신을 쿼리 객체로 반환합니다.

## CountQuery

### `class CountQuery(filter_expression=None, dialect=2, params=None)`

기반 클래스: `BaseQuery`

주어진 필터 표현식에 대한 간단한 개수 세기 작업을 위한 쿼리입니다.

- **매개변수:**

    - **filter_expression** (*Optional* *[* *Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *]*): 쿼리에 사용할 필터 표현식입니다. 기본값은 None입니다.
    - **params** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *optional*): 쿼리의 매개변수입니다. 기본값은 None입니다.
    - **dialect** (*int*)

- **예외:**
    **TypeError**: filter_expression이 redisvl.query.FilterExpression 타입이 아닌 경우

```python
from redisvl.query import CountQuery
from redisvl.query.filter import Tag

t = Tag("brand") == "Nike"
query = CountQuery(filter_expression=t)

count = index.query(query)
```

#### `dialect(dialect)`

쿼리에 dialect 필드를 추가합니다.

- **dialect** - 쿼리를 실행할 방언 버전

- **매개변수:**
    **dialect** (*int*)
- **반환 타입:**
    *Query*

#### `expander(expander)`

쿼리에 expander 필드를 추가합니다.

- **expander** - 확장기의 이름

- **매개변수:**
    **expander** (*str*)
- **반환 타입:**
    *Query*

#### `in_order()`

쿼리 용어가 문서에서 같은 순서로 나타나는 문서만 일치시킵니다. 즉, "hello world" 쿼리에 대해 "world hello"는 일치하지 않습니다.

- **반환 타입:**
    *Query*

#### `language(language)`

쿼리를 지정된 언어로 작성된 것으로 분석합니다.

- **매개변수:**
    **language** (*str*): 언어입니다(예: chinese 또는 english).
- **반환 타입:**
    *Query*

#### `limit_fields(*fields)`

검색을 특정 TEXT 필드로만 제한합니다.

- **fields**: 각 요소는 문자열이어야 하며, 대소문자를 구분하는 필드 이름으로서

정의된 스키마에 있는 것이어야 합니다.

- **매개변수:**
    **fields** (*str*)
- **반환 타입:**
    *Query*

#### `limit_ids(*ids)`

결과를 미리 알고 있는 임의 길이의 특정 문서 id 집합으로 제한합니다.

- **반환 타입:**
    *Query*

#### `no_content()`

쿼리가 문서 내용이 아니라 id만 반환하도록 설정합니다.

- **반환 타입:**
    *Query*

#### `no_stopwords()`

쿼리에서 불용어가 필터링되지 않도록 합니다. 불용어가 없다고 확신하는 매우 큰 쿼리에서만 유용합니다.

- **반환 타입:**
    *Query*

#### `paging(offset, num)`

쿼리의 페이지 매김을 설정합니다(기본값은 0..10).

- **offset**: 결과의 페이지 매김 오프셋입니다. 기본값은 0입니다
- **num**: 원하는 결과의 수입니다

- **매개변수:**

    - **offset** (*int*)
    - **num** (*int*)

- **반환 타입:**
    *Query*

#### `query_string()`

이 쿼리의 쿼리 문자열만 반환합니다.

- **반환 타입:**
    str

#### `return_fields(*fields, skip_decode=None)`

검색 결과와 함께 반환할 필드를 설정합니다.

- **매개변수:**

    - **\*fields**: 반환할 필드 이름으로, 개수는 가변적입니다.
    - **skip_decode** (*str* *|* *list* *[* *str* *]* *|* *None*): 디코딩하지 않을 선택적 필드 이름 또는 필드 이름 목록입니다. 임베딩 같은 바이너리 데이터에 유용합니다.

- **반환값:**
    메서드 체이닝을 위해 쿼리 객체를 반환합니다.
- **반환 타입:**
    self
- **예외:**
    **TypeError**: skip_decode가 문자열, 리스트 또는 None이 아닌 경우

#### `scorer(scorer)`

문서 관련성을 평가하는 데 다른 점수 매기기 함수를 사용합니다. 기본값은 TFIDF입니다.

Redis 8.0부터 기본값이 BM25STD로 변경되었습니다.

- **매개변수:**
    **scorer** (*str*): 사용할 점수 매기기 함수입니다(예: TFIDF.DOCNORM 또는 BM25).
- **반환 타입:**
    *Query*

#### `set_filter(filter_expression=None)`

쿼리의 필터 표현식을 설정합니다.

- **매개변수:**
    **filter_expression** (*Optional* *[* *Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *]* *,* *optional*): 쿼리에 사용할 필터 표현식 또는 쿼리 문자열입니다.
- **예외:**
    **TypeError**: filter_expression이 유효한 FilterExpression이나 문자열이 아닌 경우

#### `slop(slop)`

구문 용어 사이에 일치하지 않는 용어를 최대 N개까지 허용합니다(0은 정확한 구문을 의미함).

- **매개변수:**
    **slop** (*int*)
- **반환 타입:**
    *Query*

#### `sort_by(sort_spec=None, asc=True)`

쿼리 결과의 정렬 순서를 설정합니다.

이 메서드는 단일 필드 또는 여러 필드를 기준으로 한 정렬을 지원합니다. Redis Search는 기본적으로 단일 SORTBY 필드만 지원한다는 점에 유의하세요. 여러 필드를 지정하면 첫 번째 필드만 Redis SORTBY 절에 사용됩니다.

- **매개변수:**

    - **sort_spec** (*str* *|* *tuple* *[* *str* *,* *str* *]* *|* *list* *[* *str* *|* *tuple* *[* *str* *,* *str* *]* *]* *|* *None*): 다양한 형식의 정렬 명세입니다.

        - str: 단일 필드 이름
        - Tuple[str, str]: (field_name, "ASC"|"DESC")
        - List: 필드 이름 또는 튜플의 목록

    - **asc** (*bool*): 지정하지 않은 경우의 기본 정렬 방향입니다(sort_spec이 문자열일 때만 사용됨). 기본값은 True(오름차순)입니다.

- **반환값:**
    메서드 체이닝을 위해 쿼리 객체를 반환합니다.
- **반환 타입:**
    self
- **예외:**

    - **TypeError**: sort_spec이 유효한 타입이 아닌 경우
    - **ValueError**: 방향이 "ASC" 또는 "DESC"가 아닌 경우

### `Examples`

```pycon
>> query.sort_by("price")  # Single field, ascending
>> query.sort_by(("price", "DESC"))  # Single field, descending
>> query.sort_by(["price", "rating"])  # Multiple fields (only first used)
>> query.sort_by([("price", "DESC"), ("rating", "ASC")])
```

!!! note "참고"

    여러 필드를 지정하면 Redis에서는 첫 번째 필드만 정렬에 사용됩니다. 향후 버전에서는 Python의 쿼리 후 정렬을 통해 여러 필드 정렬을 지원할 수 있습니다.

#### `timeout(timeout)`

모듈의 타임아웃 매개변수를 재정의합니다.

- **매개변수:**
    **timeout** (*float*)
- **반환 타입:**
    *Query*

#### `verbatim()`

쿼리를 있는 그대로 사용하도록, 즉 쿼리 확장이나 어간 추출을 사용하지 않도록 설정합니다.

- **반환 타입:**
    *Query*

#### `with_payloads()`

엔진에 문서 페이로드를 반환하도록 요청합니다.

- **반환 타입:**
    *Query*

#### `with_scores()`

엔진에 문서 검색 점수를 반환하도록 요청합니다.

- **반환 타입:**
    *Query*

#### `property filter: str | `[`FilterExpression`](filter.md#filterexpression)` `

쿼리의 필터 표현식입니다.

#### `property params: dict[str, Any]`

쿼리 매개변수를 반환합니다.

#### `property query: Self`

자기 자신을 쿼리 객체로 반환합니다.

## MultiVectorQuery

### `class MultiVectorQuery(vectors, return_fields=None, filter_expression=None, num_results=10, dialect=2)`

기반 클래스: `AggregationQuery`

MultiVectorQuery를 사용하면 문서의 여러 벡터 필드를 동시에 검색할 수 있습니다. 최종 점수는 다음 공식에 따른 개별 벡터 유사도 점수의 가중 조합입니다.

score = (w_1 \* score_1 + w_2 \* score_2 + w_3 \* score_3 + … )

벡터는 크기와 데이터 타입이 서로 다를 수 있지만 ‘cosine’ distance_metric으로 인덱싱되어야 합니다.

```python
from redisvl.query import MultiVectorQuery, Vector
from redisvl.index import SearchIndex

index = SearchIndex.from_yaml("path/to/index.yaml")

vector_1 = Vector(
    vector=[0.1, 0.2, 0.3],
    field_name="text_vector",
    dtype="float32",
    weight=0.7,
)
vector_2 = Vector(
    vector=[0.5, 0.5],
    field_name="image_vector",
    dtype="bfloat16",
    weight=0.2,
)
vector_3 = Vector(
    vector=[0.1, 0.2, 0.3],
    field_name="text_vector",
    dtype="float64",
    weight=0.5,
)

query = MultiVectorQuery(
    vectors=[vector_1, vector_2, vector_3],
    filter_expression=None,
    num_results=10,
    return_fields=["field1", "field2"],
    dialect=2,
)

results = index.query(query)
```

MultiVectorQuery 객체를 인스턴스화합니다.

- **매개변수:**

    - **vectors** (*Union* *[*[*Vector*](vector.md#vector) *,* *List* *[*[*Vector*](vector.md#vector) *]* *]*): 벡터 유사도 검색을 수행할 Vector입니다.
    - **return_fields** (*Optional* *[* *List* *[* *str* *]* *]* *,* *optional*): 반환할 필드입니다. 기본값은 None입니다.
    - **filter_expression** (*Optional* *[* *Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]* *]*): 사용할 필터 표현식입니다. 기본값은 None입니다.
    - **num_results** (*int* *,* *optional*): 반환할 결과의 수입니다. 기본값은 10입니다.
    - **dialect** (*int* *,* *optional*): Redis 방언 버전입니다. 기본값은 2입니다.

#### `add_scores()`

설정하면 점수를 행의 일반 필드로 포함합니다.

- **반환 타입:**
    *AggregateRequest*

#### `apply(**kwexpr)`

각 결과에 추가할 하나 이상의 프로젝션 표현식을 지정합니다

### `Parameters`

- **kwexpr**: 프로젝션을 위한 하나 이상의 키-값 쌍입니다. 키는 프로젝션의 별칭이고 값은 프로젝션 표현식 자체입니다. 예를 들면 apply(square_root="sqrt(@foo)")입니다

- **반환 타입:**
    *AggregateRequest*

#### `dialect(dialect)`

집계 명령에 dialect 필드를 추가합니다.

- **dialect** - 쿼리를 실행할 방언 버전

- **매개변수:**
    **dialect** (*int*)
- **반환 타입:**
    *AggregateRequest*

#### `filter(expressions)`

결과 집합의 값과 관련된 조건자를 사용하여 쿼리 후 결과에 대한 필터를 지정합니다.

### `Parameters`

- **fields**: 그룹화할 필드입니다. 단일 문자열이거나 문자열의 목록일 수 있습니다.

- **매개변수:**
    **expressions** (*str* *|* *List* *[* *str* *]*)
- **반환 타입:**
    *AggregateRequest*

#### `group_by(fields, *reducers)`

집계를 그룹화할 필드를 지정합니다.

### `Parameters`

- **fields**: 그룹화할 필드입니다. 단일 문자열이거나 문자열의 목록일 수 있습니다. 두 경우 모두 필드는 @field로 지정해야 합니다.
- **reducers**: 하나 이상의 리듀서입니다. 리듀서는 집계 모듈에서 찾을 수 있습니다.

- **매개변수:**

    - **fields** (*str* *|* *List* *[* *str* *]*)
    - **reducers** (*Reducer*)

- **반환 타입:**
    *AggregateRequest*

#### `limit(offset, num)`

가장 최근의 그룹 또는 쿼리에 대한 제한을 설정합니다.

아직 (group_by()로) 정의된 그룹이 없으면 쿼리 결과의 초기 풀에 대한 제한을 설정합니다. 그렇지 않으면 이전 그룹에서 처리되는 항목의 수를 제한합니다.

초기 검색 결과에 제한을 설정하면 대규모 데이터 집합의 샘플에 집계를 실행하려 할 때 유용할 수 있습니다.

### `Parameters`

- **offset**: 페이지 매김을 시작할 결과 오프셋
- **num**: 반환할 결과의 수

초기 결과를 정렬하는 예제:

``
AggregateRequest("@sale_amount:[10000, inf]")            .limit(0, 10)            .group_by("@state", r.count())
``

@sale_amount:[10000, inf] 쿼리의 처음 10개 결과에서 찾은 주(state)로만 그룹화합니다. 반면에,

``
AggregateRequest("@sale_amount:[10000, inf]")            .limit(0, 1000)            .group_by("@state", r.count()            .limit(0, 10)
``

쿼리와 일치하는 모든 결과를 그룹화하지만 처음 10개 그룹만 반환합니다.

*상위 N개* 방식의 쿼리만 반환하려면 대신 sort_by()를 사용하는 것을 고려하세요.

- **매개변수:**

    - **offset** (*int*)
    - **num** (*int*)

- **반환 타입:**
    *AggregateRequest*

#### `load(*fields)`

응답에서 반환할 필드를 나타냅니다. 이 필드는 암시적으로 지정된 다른 필드에 더해 반환됩니다.

### `Parameters`

- **fields**: 필드를 지정하지 않으면 모든 필드가 로드됩니다.

그렇지 않으면 필드를 @field 형식으로 제공해야 합니다.

- **매개변수:**
    **fields** (*str*)
- **반환 타입:**
    *AggregateRequest*

#### `scorer(scorer)`

문서 관련성을 평가하는 데 다른 점수 매기기 함수를 사용합니다. 기본값은 TFIDF입니다.

- **매개변수:**
    **scorer** (*str*): 사용할 점수 매기기 함수입니다(예: TFIDF.DOCNORM 또는 BM25).
- **반환 타입:**
    *AggregateRequest*

#### `sort_by(*fields, **kwargs)`

결과를 정렬하는 방법을 나타냅니다. *상위 N개* 방식의 쿼리에도 사용할 수 있습니다

### `Parameters`

- **fields**: 정렬 기준이 되는 필드입니다. 단일 필드이거나 필드의 목록일 수 있습니다. 순서를 지정하려면 Asc 또는 Desc 래퍼 클래스를 사용할 수 있습니다.
- **max**: 반환할 최대 결과 수입니다. LIMIT 대신 사용할 수 있으며 더 빠르기도 합니다.

foo를 오름차순으로, bar를 내림차순으로 정렬하는 예제:

``
sort_by(Asc("@foo"), Desc("@bar"))
``

상위 10명의 고객을 반환합니다.

``
AggregateRequest()            .group_by("@customer", r.sum("@paid").alias(FIELDNAME))            .sort_by(Desc("@paid"), max=10)
``

- **매개변수:**
    **fields** (*str*)
- **반환 타입:**
    *AggregateRequest*

#### `with_schema()`

설정하면 결과 객체의 schema 프로퍼티에 [field, type] 항목의 목록이 들어갑니다.

- **반환 타입:**
    *AggregateRequest*

#### `property params: dict[str, Any]`

집계의 매개변수를 반환합니다.

- **반환값:**
    집계의 매개변수입니다.
- **반환 타입:**
    Dict[str, Any]

## SQLQuery

### `class SQLQuery(sql, params=None, *, sql_redis_options=None)`

기반 클래스: `object`

SQL과 유사한 구문을 Redis 쿼리로 변환하는 쿼리 클래스입니다.

이 클래스를 사용하면 Redis FT.SEARCH 또는 FT.AGGREGATE 명령으로 자동 변환되는 SQL SELECT 문을 작성할 수 있습니다.

`sql-redis >= 0.4.0`의 TEXT 필드에서는 다음과 같습니다.

- `=`는 정확한 구문 또는 정확한 용어 일치를 수행합니다
- `LIKE`는 SQL `%` 와일드카드를 사용하여 와일드카드/패턴 일치를 수행합니다
- `fuzzy(field, 'term')`은 오타를 허용하는 일치를 수행합니다
- `fulltext(field, 'query')`는 토큰화된 텍스트 검색을 수행합니다

벡터 검색과 하이브리드 검색:

- `vector_distance(field, :vec)` / `cosine_distance(field, :vec)`는 KNN 벡터 유사도 검색을 수행합니다(쿼리 벡터는 `params`로 전달)
- `hybrid_vector_search(cosine_distance(field, :vec), fulltext(field, 'query'), rrf())`는 Redis `FT.HYBRID`를 통해 서버 측에서 텍스트 쿼리와 벡터 쿼리를 융합합니다(`sql-redis >= 0.7.0`, Redis 8.4 이상, redis-py >= 7.1.0 필요). 융합 방법은 `rrf()` 또는 `linear()`로 선택하세요

```python
from redisvl.query import SQLQuery
from redisvl.index import SearchIndex

index = SearchIndex.from_existing("products", redis_url="redis://localhost:6379")

sql_query = SQLQuery('''
    SELECT title, price, category
    FROM products
    WHERE category = 'electronics' AND price < 100
''')

results = index.query(sql_query)
```

!!! note "참고"

    선택적 sql-redis 패키지가 필요합니다. 다음으로 설치하세요: `pip install redisvl[sql-redis]`

SQLQuery를 초기화합니다.

- **매개변수:**

    - **sql** (*str*): 실행할 SQL SELECT 문입니다.
    - **params** (*dict* *[* *str* *,* *Any* *]* *|* *None*): 매개변수화된 쿼리를 위한 선택적 매개변수 딕셔너리입니다. 유사도 검색을 위한 벡터 데이터를 전달할 때 유용합니다.
    - **sql_redis_options** (*dict* *[* *str* *,* *Any* *]* *|* *None*): `sql-redis` 실행기 생성에 전달되는 선택적 옵션입니다. SQL 쿼리 변환이 인덱스 스키마 메타데이터를 로드하고 캐싱하는 방식을 튜닝하는 데 사용하세요. 예를 들어 `{"schema_cache_strategy": "lazy"}`는 스키마를 필요할 때 로드하고(RedisVL 기본값), `{"schema_cache_strategy": "load_all"}`은 모든 스키마를 처음에 즉시 로드합니다. 이러한 옵션은 여러 인덱스에 걸친 시작 비용과 반복 쿼리 성능의 균형을 맞추기 위해 존재합니다.

!!! note "참고"

    `sql-redis >= 0.4.0`은 명시적인 TEXT 검색 연산자를 사용합니다. 정확한 구문 일치에는 `=`, 와일드카드 일치에는 `LIKE`, 오타를 허용하는 일치에는 `fuzzy()`, 토큰화된 검색에는 `fulltext()`를 사용하세요.

#### `redis_query_string(redis_client=None, redis_url='redis://localhost:6379')`

SQL 쿼리를 Redis 명령 문자열로 변환합니다.

이 메서드는 sql-redis 변환기를 사용하여 SQL 문을 동등한 Redis FT.SEARCH 또는 FT.AGGREGATE 명령으로 변환합니다.

- **매개변수:**

    - **redis_client** (*Any* *|* *None*): 인덱스 스키마를 로드하는 데 사용하는 Redis 클라이언트 연결입니다. 제공하지 않으면 redis_url을 사용하여 연결을 만듭니다.
    - **redis_url** (*str*): redis_client가 제공되지 않은 경우 연결할 Redis URL입니다. 기본값은 "redis://localhost:6379"입니다.

- **반환값:**
    {electronics}"’).
- **반환 타입:**
    The Redis command string (e.g., ‘FT.SEARCH products "@category
- **예외:**
    **ImportError**: sql-redis 패키지가 설치되지 않은 경우

### `Example`

```python
from redisvl.query import SQLQuery

sql_query = SQLQuery("SELECT * FROM products WHERE category = 'electronics'")

# Using redis_url
redis_cmd = sql_query.redis_query_string(redis_url="redis://localhost:6379")

# Or using an existing client
from redis import Redis
client = Redis()
redis_cmd = sql_query.redis_query_string(redis_client=client)

print(redis_cmd)
# Output: FT.SEARCH products "@category:{electronics}"
```

!!! note "참고"

    SQLQuery에는 선택적 `sql-redis` 패키지가 필요합니다. 다음으로 설치하세요: `pip install redisvl[sql-redis]`

!!! note "참고"

    SQLQuery는 SQL SELECT 문을 Redis FT.SEARCH 또는 FT.AGGREGATE 명령으로 변환합니다. SQL 구문은 WHERE 절, 필드 선택, 정렬, 벡터 유사도 검색을 위한 매개변수화된 쿼리를 지원합니다.

!!! note "참고"

    SQLQuery는 `sql-redis` 실행기 생성에 그대로 전달되는 `sql_redis_options` 딕셔너리를 받습니다. 가장 일반적인 옵션은 `schema_cache_strategy`입니다.

    - `"lazy"`(기본값)는 스키마를 필요할 때 로드하므로 일회성 쿼리나 범위가 좁은 쿼리의 비용이 더 낮게 유지됩니다.
    - `"load_all"`은 모든 스키마를 처음에 즉시 로드하므로 많은 인덱스에 걸쳐 많은 SQL 쿼리를 실행할 때 도움이 될 수 있습니다.

!!! note "참고"

    SQLQuery는 `hybrid_vector_search(cosine_distance(...), fulltext(...), rrf())`를 통해 하이브리드 검색을 지원합니다. 이는 서버 측에서 텍스트 쿼리와 벡터 쿼리를 융합하는 네이티브 Redis `FT.HYBRID` 명령으로 변환됩니다. 이는 `HybridQuery`의 SQL 프런트엔드이며 `sql-redis >= 0.7.0`, Redis 8.4 이상, redis-py >= 7.1.0이 필요합니다.
