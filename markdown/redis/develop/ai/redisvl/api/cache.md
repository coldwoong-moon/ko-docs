<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/cache/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# LLM 캐시

## SemanticCache

<a id="semantic-cache-api"></a>

### `class SemanticCache(name='llmcache', distance_threshold=0.1, ttl=None, vectorizer=None, filterable_fields=None, redis_client=None, redis_url='redis://localhost:6379', connection_kwargs=None, overwrite=False, create_index=True, refresh_ttl_on_hit=True, **kwargs)`

기반 클래스: `BaseLLMCache`

대규모 언어 모델을 위한 시맨틱 캐시입니다.

대규모 언어 모델을 위한 시맨틱 캐시입니다.

- **매개변수:**

    - **name** (*str* *,* *optional*): 시맨틱 캐시 검색 인덱스의 이름입니다. 기본값은 "llmcache"입니다.
    - **distance_threshold** (*float* *,* *optional*): 캐시의 의미 거리 임계값으로, Redis COSINE 단위 [0-2]이며 값이 낮을수록 더 엄격하게 일치시킵니다. 임계값은 Redis가 보고하는 거리와 비교되며, FLOAT16과 BFLOAT16 벡터에서는 이 거리가 [0-2]를 약간 벗어날 수 있으므로 0과 2는 경계에서 정확하지 않습니다. 기본값은 0.1입니다.
    - **ttl** (*Optional* *[* *int* *]* *,* *optional*): Redis에 캐싱된 레코드의 TTL입니다. 기본값은 None입니다.
    - **vectorizer** (*Optional* *[* *BaseVectorizer* *]* *,* *optional*): 캐시에 사용할 벡터라이저입니다. 명시적으로 전달하세요. 생략하는 방식은 사용 중단되었습니다. 생략하면 `DeprecationWarning`과 함께 `HFTextVectorizer(model="redis/langcache-embed-v1")`로 대체되며, 향후 메이저 릴리스에서는 필수가 됩니다. 대체 벡터라이저로 이미 저장된 데이터는 같은 모델로 임베딩된 쿼리와만 일치합니다.
    - **filterable_fields** (*Optional* *[* *List* *[* *Dict* *[* *str* *,* *Any* *]* *]* *]*): 필터로 캐시 검색을 사용자 정의하는 데 사용할 수 있는 RedisVL 필드의 선택적 목록입니다.
    - **redis_client** (*Optional* *[* *Redis* *]* *,* *optional*): redis 클라이언트 연결 인스턴스입니다. 기본값은 None입니다.
    - **redis_url** (*str* *,* *optional*): redis url입니다. 기본값은 redis://localhost:6379 입니다.
    - **connection_kwargs** (*Dict* *[* *str* *,* *Any* *]*): redis 클라이언트의 연결 인수입니다. 기본값은 빈 {}입니다.
    - **overwrite** (*bool*): 시맨틱 캐시 인덱스의 스키마를 강제로 덮어쓸지 여부입니다. 기본값은 false입니다.
    - **create_index** (*bool*): RedisVL이 인덱스를 만들고 검증할지 여부입니다. True이면 생성자는 `FT.INFO`를 실행하여 인덱스가 존재하는지 확인하고, 라이브 스키마를 이 스키마와 비교하며, 인덱스가 없으면 `FT.CREATE`를 실행합니다. False이면 이 중 어느 것도 하지 않고 인덱스 명령을 전혀 실행하지 않습니다. 임계값이 COSINE 거리이므로 COSINE 벡터 필드를 포함한 호환되는 스키마로 인덱스가 이미 존재해야 합니다. 접두사나 저장소 타입이 이 스키마와 다른 라이브 인덱스는 감지되지 않으며 오류가 아니라 빈 결과가 나옵니다. 인덱스를 외부에서 관리하거나 자격 증명으로 `FT.INFO`를 실행할 수 없는 경우에 사용하세요. ACL 세부 정보는 [RedisVL 설치](../user_guide/installation.md)를 참고하세요. 기본값은 true입니다.
    - **refresh_ttl_on_hit** (*bool*): 캐시 적중 시 일치한 항목의 TTL을 기본적으로 갱신할지 여부입니다. 기본값은 True입니다.

- **예외:**

    - **TypeError**: 유효하지 않은 벡터라이저가 제공된 경우
    - **TypeError**: TTL 값이 int가 아닌 경우
    - **TypeError**: 임계값이 실수가 아니거나 bool인 경우
    - **ValueError**: 임계값이 0과 2 사이(Redis COSINE 거리)가 아니거나 NaN인 경우
    - **ValueError**: 기존 스키마가 새 스키마와 일치하지 않고 overwrite가 False인 경우
    - **ValueError**: create_index가 False이면서 overwrite가 True인 경우

```python
from redisvl.extensions.cache.llm import SemanticCache
from redisvl.utils.vectorize import HFTextVectorizer

vectorizer = HFTextVectorizer(model="redis/langcache-embed-v2")

# RedisVL creates the index if it is missing
cache = SemanticCache(
    name="llmcache",
    vectorizer=vectorizer,
    redis_url="redis://localhost:6379",
)

# the index is managed externally, or this credential cannot run
# FT.INFO -- assume the index exists and issue no index command.
# The vectorizer must be the model that populated the index.
cache = SemanticCache(
    name="llmcache",
    vectorizer=vectorizer,
    redis_url="redis://localhost:6379",
    create_index=False,
)
```

#### `async acheck(prompt=None, vector=None, num_results=1, return_fields=None, filter_expression=None, distance_threshold=None, *, refresh_ttl=None)`

지정된 프롬프트나 벡터와 유사한 결과가 시맨틱 캐시에 있는지 비동기적으로 확인합니다.

이 메서드는 (벡터로 변환되는) 원시 텍스트 프롬프트나 제공된 벡터를 입력으로 하여 벡터 유사도로 캐시를 검색합니다. 의미적으로 유사한 프롬프트를 확인하고 캐싱된 LLM 응답을 가져옵니다.

- **매개변수:**

    - **prompt** (*Optional* *[* *str* *]* *,* *optional*): 캐시에서 검색할 텍스트 프롬프트입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]* *,* *optional*): 캐시에서 검색할 프롬프트의 벡터 표현입니다.
    - **num_results** (*int* *,* *optional*): 반환할 캐싱된 결과의 수입니다. 기본값은 1입니다.
    - **return_fields** (*Optional* *[* *List* *[* *str* *]* *]* *,* *optional*): 반환되는 각 결과에 포함할 필드입니다. None이면 캐싱된 항목의 사용 가능한 모든 필드가 기본값입니다.
    - **filter_expression** (*Optional* *[*[*FilterExpression*](filter.md#filterexpression) *]*): 캐시 결과를 필터링하는 데 사용할 수 있는 선택적 필터 표현식입니다. 기본값은 None이며 이 경우 전체 캐시를 검색합니다.
    - **distance_threshold** (*Optional* *[* *float* *]*): 의미 벡터 거리의 임계값으로, Redis COSINE 단위 [0-2]입니다. 기본값은 None이며 이 경우 캐시의 임계값을 사용합니다.
    - **refresh_ttl** (*Optional* *[* *bool* *]*): 이 캐시 적중이 일치한 항목의 TTL을 갱신할지 여부입니다. None이면 캐시 수준의 refresh_ttl_on_hit 설정을 사용합니다.

- **반환값:**
    유사한 캐싱된 응답 각각에 대해 요청한 반환 필드가 들어 있는 딕셔너리의 목록입니다.
- **반환 타입:**
    List[Dict[str, Any]]
- **예외:**

    - **ValueError**: 프롬프트와 벡터가 모두 지정되지 않은 경우
    - **ValueError**: ‘vector’의 차원이 올바르지 않은 경우
    - **TypeError**: return_fields가 제공되었지만 리스트가 아닌 경우
    - **TypeError**: distance_threshold가 실수가 아니거나 bool인 경우
    - **ValueError**: distance_threshold가 0과 2 사이가 아니거나 NaN인 경우

```python
response = await cache.acheck(
    prompt="What is the capital city of France?"
)
```

#### `async aclear()`

인덱스는 그대로 두고 모든 캐시 항목을 비동기적으로 삭제합니다.

주의 사항은 [clear](#clear)를 참고하세요. 여기에도 똑같이 적용됩니다.

- **반환 타입:**
    None

#### `async adelete()`

캐시와 그 인덱스를 비동기적으로 완전히 삭제합니다.

- **예외:**
    **ValueError**: `create_index=False`인 경우. [delete](#delete)를 참고하세요.
- **반환 타입:**
    None

#### `async adisconnect()`

Redis와 검색 인덱스에서 비동기적으로 연결을 끊습니다.

모든 Redis 연결과 인덱스 연결을 닫습니다.

#### `async adrop(ids=None, keys=None)`

ID 또는 Redis 키로 캐시에서 특정 항목을 비동기적으로 삭제합니다.

- **매개변수:**

    - **ids** (*Optional* *[* *List* *[* *str* *]* *]*): 캐시에서 제거할 항목 ID의 목록입니다. 항목 ID는 캐시 접두사가 없는 고유 식별자입니다.
    - **keys** (*Optional* *[* *List* *[* *str* *]* *]*): 캐시에서 제거할 전체 Redis 키의 목록입니다. 키는 캐시 접두사를 포함한 완전한 Redis 키입니다.

- **반환 타입:**
    None

!!! note "참고"

    ids와 keys 중 적어도 하나를 제공해야 합니다.

- **예외:**
    **ValueError**: ids와 keys가 모두 제공되지 않은 경우
- **매개변수:**

    - **ids** (*list* *[* *str* *]* *|* *None*)
    - **keys** (*list* *[* *str* *]* *|* *None*)

- **반환 타입:**
    None

#### `async aexpire(key, ttl=None)`

캐시에 있는 키의 만료 시간을 비동기적으로 설정하거나 갱신합니다.

- **매개변수:**

    - **key** (*str*): 만료를 설정할 Redis 키입니다.
    - **ttl** (*Optional* *[* *int* *]* *,* *optional*): 초 단위의 TTL입니다. None이면 이 캐시 인스턴스에 구성된 기본 TTL을 사용합니다. 기본값은 None입니다.

- **반환 타입:**
    None

!!! note "참고"

    제공된 TTL과 기본 TTL이 모두 설정되지 않으면(둘 다 None) 이 메서드는 아무 효과가 없습니다.

#### `async astore(prompt, response, vector=None, metadata=None, filters=None, ttl=None)`

지정된 키-값 쌍을 메타데이터와 함께 캐시에 비동기적으로 저장합니다.

- **매개변수:**

    - **prompt** (*str*): 캐싱할 사용자 프롬프트입니다.
    - **response** (*str*): 캐싱할 LLM 응답입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]* *,* *optional*): 캐싱할 프롬프트 벡터입니다. 기본값은 None이며 이 경우 프롬프트 벡터가 필요할 때 생성됩니다.
    - **metadata** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *optional*): 프롬프트 및 응답과 함께 캐싱할 선택적 메타데이터입니다. 기본값은 None입니다.
    - **filters** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 캐시 항목에 지정할 선택적 태그입니다. 기본값은 None입니다.
    - **ttl** (*Optional* *[* *int* *]*): 이 개별 캐시 항목에 사용할 선택적 TTL 재정의입니다. 기본값은 전역 TTL 설정입니다.

- **반환값:**
    시맨틱 캐시에 추가된 항목의 Redis 키입니다.
- **반환 타입:**
    str
- **예외:**

    - **ValueError**: 프롬프트와 벡터가 모두 지정되지 않은 경우
    - **ValueError**: 벡터의 차원이 올바르지 않은 경우
    - **TypeError**: 제공된 메타데이터가 딕셔너리가 아닌 경우

```python
key = await cache.astore(
    prompt="What is the capital city of France?",
    response="Paris",
    metadata={"city": "Paris", "country": "France"}
)
```

#### `async aupdate(key, **kwargs)`

기존 캐시 항목의 특정 필드를 비동기적으로 업데이트합니다. 전달된 필드가 없으면 문서 TTL만 갱신됩니다.

- **매개변수:**
    **key** (*str*): kwargs를 사용하여 업데이트할 문서의 키입니다.
- **예외:**

    - **잘못된 매핑이 kwarg로 제공된 경우 ValueError가 발생합니다.**
    - **메타데이터가 제공되었지만** **dict** **타입이 아닌 경우 TypeError가 발생합니다.**

- **반환 타입:**
    None

```python
key = await cache.astore('this is a prompt', 'this is a response')
await cache.aupdate(
    key,
    metadata={"hit_count": 1, "model_name": "Llama-2-7b"}
)
```

#### `check(prompt=None, vector=None, num_results=1, return_fields=None, filter_expression=None, distance_threshold=None, *, refresh_ttl=None)`

지정된 프롬프트나 벡터와 유사한 결과가 시맨틱 캐시에 있는지 확인합니다.

이 메서드는 (벡터로 변환되는) 원시 텍스트 프롬프트나 제공된 벡터를 입력으로 하여 벡터 유사도로 캐시를 검색합니다. 의미적으로 유사한 프롬프트를 확인하고 캐싱된 LLM 응답을 가져옵니다.

- **매개변수:**

    - **prompt** (*Optional* *[* *str* *]* *,* *optional*): 캐시에서 검색할 텍스트 프롬프트입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]* *,* *optional*): 캐시에서 검색할 프롬프트의 벡터 표현입니다.
    - **num_results** (*int* *,* *optional*): 반환할 캐싱된 결과의 수입니다. 기본값은 1입니다.
    - **return_fields** (*Optional* *[* *List* *[* *str* *]* *]* *,* *optional*): 반환되는 각 결과에 포함할 필드입니다. None이면 캐싱된 항목의 사용 가능한 모든 필드가 기본값입니다.
    - **filter_expression** (*Optional* *[*[*FilterExpression*](filter.md#filterexpression) *]*): 캐시 결과를 필터링하는 데 사용할 수 있는 선택적 필터 표현식입니다. 기본값은 None이며 이 경우 전체 캐시를 검색합니다.
    - **distance_threshold** (*Optional* *[* *float* *]*): 의미 벡터 거리의 임계값으로, Redis COSINE 단위 [0-2]입니다. 기본값은 None이며 이 경우 캐시의 임계값을 사용합니다.
    - **refresh_ttl** (*Optional* *[* *bool* *]*): 이 캐시 적중이 일치한 항목의 TTL을 갱신할지 여부입니다. None이면 캐시 수준의 refresh_ttl_on_hit 설정을 사용합니다.

- **반환값:**
    유사한 캐싱된 응답 각각에 대해 요청한 반환 필드가 들어 있는 딕셔너리의 목록입니다.
- **반환 타입:**
    List[Dict[str, Any]]
- **예외:**

    - **ValueError**: 프롬프트와 벡터가 모두 지정되지 않은 경우
    - **ValueError**: ‘vector’의 차원이 올바르지 않은 경우
    - **TypeError**: return_fields가 제공되었지만 리스트가 아닌 경우
    - **TypeError**: distance_threshold가 실수가 아니거나 bool인 경우
    - **ValueError**: distance_threshold가 0과 2 사이가 아니거나 NaN인 경우

```python
response = cache.check(
    prompt="What is the capital city of France?"
)
```

#### `clear()`

인덱스는 그대로 두고 모든 캐시 항목을 삭제합니다.

인덱스 소속이 아니라 키 접두사를 기준으로 지우므로, `{name}:` 아래의 모든 키를 제거하고 그 밖의 키는 제거하지 않습니다. `create_index=False`에서도 사용할 수 있습니다. 인덱스를 삭제하는 것은 [delete](#delete)입니다.

!!! warning "경고"

    `create_index=False`에서는 접두사가 검증되지 않으므로, 인덱스가 포함한 적이 없는 키를 삭제하고 인덱스에 포함된 항목을 놓칠 수 있습니다. [RedisVL 설치](../user_guide/installation.md)를 참고하세요.

- **반환 타입:**
    None

#### `delete()`

캐시와 그 인덱스를 완전히 삭제합니다.

- **예외:**
    **ValueError**: `create_index=False`인 경우. 캐시를 비우고 인덱스를 그대로 두려면 [clear](#clear)를 사용하세요.
- **반환 타입:**
    None

#### `disconnect()`

Redis와 검색 인덱스에서 연결을 끊습니다.

모든 Redis 연결과 인덱스 연결을 닫습니다.

#### `drop(ids=None, keys=None)`

ID 또는 Redis 키로 캐시에서 특정 항목을 삭제합니다.

- **매개변수:**

    - **ids** (*Optional* *[* *List* *[* *str* *]* *]*): 캐시에서 제거할 항목 ID의 목록입니다. 항목 ID는 캐시 접두사가 없는 고유 식별자입니다.
    - **keys** (*Optional* *[* *List* *[* *str* *]* *]*): 캐시에서 제거할 전체 Redis 키의 목록입니다. 키는 캐시 접두사를 포함한 완전한 Redis 키입니다.

- **반환 타입:**
    None

!!! note "참고"

    ids와 keys 중 적어도 하나를 제공해야 합니다.

- **예외:**
    **ValueError**: ids와 keys가 모두 제공되지 않은 경우
- **매개변수:**

    - **ids** (*list* *[* *str* *]* *|* *None*)
    - **keys** (*list* *[* *str* *]* *|* *None*)

- **반환 타입:**
    None

#### `expire(key, ttl=None)`

캐시에 있는 키의 만료 시간을 설정하거나 갱신합니다.

- **매개변수:**

    - **key** (*str*): 만료를 설정할 Redis 키입니다.
    - **ttl** (*Optional* *[* *int* *]* *,* *optional*): 초 단위의 TTL입니다. None이면 이 캐시 인스턴스에 구성된 기본 TTL을 사용합니다. 기본값은 None입니다.

- **반환 타입:**
    None

!!! note "참고"

    제공된 TTL과 기본 TTL이 모두 설정되지 않으면(둘 다 None) 이 메서드는 아무 효과가 없습니다.

#### `set_threshold(distance_threshold)`

캐시의 의미 거리 임계값을 설정합니다.

- **매개변수:**
    **distance_threshold** (*float*): 캐시의 의미 거리 임계값입니다.
- **예외:**

    - **TypeError**: 임계값이 실수가 아니거나 bool인 경우
    - **ValueError**: 임계값이 0과 2 사이(Redis COSINE 거리)가 아니거나 NaN인 경우

- **반환 타입:**
    None

#### `set_ttl(ttl=None)`

캐시 항목의 기본 TTL을 초 단위로 설정합니다.

- **매개변수:**
    **ttl** (*Optional* *[* *int* *]* *,* *optional*): 캐시의 선택적 TTL 만료 시간으로, 초 단위입니다.
- **예외:**
    **ValueError**: TTL 값이 정수가 아닌 경우
- **반환 타입:**
    None

#### `store(prompt, response, vector=None, metadata=None, filters=None, ttl=None)`

지정된 키-값 쌍을 메타데이터와 함께 캐시에 저장합니다.

- **매개변수:**

    - **prompt** (*str*): 캐싱할 사용자 프롬프트입니다.
    - **response** (*str*): 캐싱할 LLM 응답입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]* *,* *optional*): 캐싱할 프롬프트 벡터입니다. 기본값은 None이며 이 경우 프롬프트 벡터가 필요할 때 생성됩니다.
    - **metadata** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]* *,* *optional*): 프롬프트 및 응답과 함께 캐싱할 선택적 메타데이터입니다. 기본값은 None입니다.
    - **filters** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 캐시 항목에 지정할 선택적 태그입니다. 기본값은 None입니다.
    - **ttl** (*Optional* *[* *int* *]*): 이 개별 캐시 항목에 사용할 선택적 TTL 재정의입니다. 기본값은 전역 TTL 설정입니다.

- **반환값:**
    시맨틱 캐시에 추가된 항목의 Redis 키입니다.
- **반환 타입:**
    str
- **예외:**

    - **ValueError**: 프롬프트와 벡터가 모두 지정되지 않은 경우
    - **ValueError**: 벡터의 차원이 올바르지 않은 경우
    - **TypeError**: 제공된 메타데이터가 딕셔너리가 아닌 경우

```python
key = cache.store(
    prompt="What is the capital city of France?",
    response="Paris",
    metadata={"city": "Paris", "country": "France"}
)
```

#### `update(key, **kwargs)`

기존 캐시 항목의 특정 필드를 업데이트합니다. 전달된 필드가 없으면 문서 TTL만 갱신됩니다.

- **매개변수:**
    **key** (*str*): kwargs를 사용하여 업데이트할 문서의 키입니다.
- **예외:**

    - **잘못된 매핑이 kwarg로 제공된 경우 ValueError가 발생합니다.**
    - **메타데이터가 제공되었지만** **dict** **타입이 아닌 경우 TypeError가 발생합니다.**

- **반환 타입:**
    None

```python
key = cache.store('this is a prompt', 'this is a response')
cache.update(key, metadata={"hit_count": 1, "model_name": "Llama-2-7b"})
```

#### `property aindex: `[`AsyncSearchIndex`](searchindex.md#asyncsearchindex)`  | None`

캐시의 기반 AsyncSearchIndex입니다.

- **반환값:**
    비동기 검색 인덱스입니다.
- **반환 타입:**
    [AsyncSearchIndex](searchindex.md#asyncsearchindex)

#### `property distance_threshold: float`

캐시의 의미 거리 임계값입니다.

- **반환값:**
    의미 거리 임계값입니다.
- **반환 타입:**
    float

#### `property index: `[`SearchIndex`](searchindex.md#searchindex)` `

캐시의 기반 SearchIndex입니다.

- **반환값:**
    검색 인덱스입니다.
- **반환 타입:**
    [SearchIndex](searchindex.md#searchindex)

#### `property ttl: int | None`

캐시 항목의 기본 TTL로, 초 단위입니다.

## LangCacheSemanticCache

<a id="langcache-semantic-cache-api"></a>

### `class LangCacheSemanticCache(name='langcache', server_url='https://aws-us-east-1.langcache.redis.io', cache_id='', api_key='', ttl=None, use_exact_search=True, use_semantic_search=True, distance_scale='normalized', **kwargs)`

기반 클래스: `BaseLLMCache`

LangCache 관리형 서비스를 사용하는 LLM 캐시 구현입니다.

!!! warning "경고"

    `LangCacheSemanticCache`는 사용 중단되었습니다. Redis LangCache 서비스는 수명 종료에 가까워지고 있으며 이 클래스는 향후 릴리스에서 제거됩니다. 관리형 대체 수단으로는 [redis-iris](https://pypi.org/project/redis-iris/) SDK를 통해 [Redis Iris Playbooks](https://redis.io/agent-playbooks/)를 사용하세요. 캐시를 직접 실행하려면 Redis 8 데이터베이스와 함께 [SemanticCache](#semanticcache)를 사용하세요.

이 캐시는 LLM 응답의 시맨틱 캐싱에 LangCache API 서비스를 사용합니다. LangCache 계정과 API 키가 필요합니다.

### `Example`

```python
from redisvl.extensions.cache.llm import LangCacheSemanticCache

cache = LangCacheSemanticCache(
    name="my_cache",
    server_url="https://api.langcache.com",
    cache_id="your-cache-id",
    api_key="your-api-key",
    ttl=3600
)

# Store a response
cache.store(
    prompt="What is the capital of France?",
    response="Paris"
)

# Check for cached responses
results = cache.check(prompt="What is the capital of France?")
```

LangCache 시맨틱 캐시를 초기화합니다.

- **매개변수:**

    - **name** (*str*): 캐시의 이름입니다. 기본값은 "langcache"입니다.
    - **server_url** (*str*): LangCache 서버 URL입니다.
    - **cache_id** (*str*): LangCache 캐시 ID입니다.
    - **api_key** (*str*): LangCache API 키입니다.
    - **ttl** (*Optional* *[* *int* *]*): 초 단위의 캐시 항목 TTL입니다.
    - **use_exact_search** (*bool*): 정확 일치를 사용할지 여부입니다. 기본값은 True입니다.
    - **use_semantic_search** (*bool*): 시맨틱 검색을 사용할지 여부입니다. 기본값은 True입니다.
    - **distance_scale** (*str*): distance_threshold의 임계값 척도입니다.

        - "normalized": 0–1 의미 거리(낮을수록 좋음)
        - "redis": Redis COSINE 거리 0–2(낮을수록 좋음)

- **예외:**

    - **ImportError**: langcache 패키지가 설치되지 않은 경우
    - **ValueError**: cache_id 또는 api_key가 제공되지 않은 경우

#### `async acheck(prompt=None, vector=None, num_results=1, return_fields=None, filter_expression=None, distance_threshold=None, attributes=None, *, refresh_ttl=None)`

의미적으로 유사한 프롬프트가 캐시에 있는지 비동기적으로 확인합니다.

- **매개변수:**

    - **prompt** (*Optional* *[* *str* *]*): 검색할 텍스트 프롬프트입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]*): LangCache API에서 지원되지 않습니다.
    - **num_results** (*int*): 반환할 결과의 수입니다. 기본값은 1입니다.
    - **return_fields** (*Optional* *[* *List* *[* *str* *]* *]*): 사용되지 않습니다(호환성을 위한 것).
    - **filter_expression** (*Optional* *[*[*FilterExpression*](filter.md#filterexpression) *]*): 지원되지 않습니다.
    - **distance_threshold** (*Optional* *[* *float* *]*): 최대 거리 임계값입니다. distance_scale에 따라 similarity_threshold로 변환됩니다. "redis"이면 norm_cosine_distance(distance_threshold)를 사용합니다([0,2] -> [0,1]). "normalized"이면 (1.0 - distance_threshold)를 사용합니다([0,1] -> [0,1]).
    - **attributes** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 필터링에 사용할 LangCache 어트리뷰트입니다. 참고: 어트리뷰트는 LangCache 인스턴스에 미리 구성되어 있어야 합니다.
    - **refresh_ttl** (*Optional* *[* *bool* *]*): LangCache에서 지원되지 않으며, 설정하면 경고와 함께 무시됩니다.

- **반환값:**
    일치하는 캐시 항목의 목록입니다.
- **반환 타입:**
    List[Dict[str, Any]]
- **예외:**

    - **ValueError**: 프롬프트가 제공되지 않은 경우
    - **TypeError**: distance_threshold가 실수가 아니거나 bool인 경우
    - **ValueError**: distance_threshold가 NaN이거나 해당 척도의 범위를 벗어난 경우. "normalized"는 [0, 1], "redis"는 [0, 2]입니다.

#### `async aclear()`

캐시의 모든 항목을 비동기적으로 지웁니다.

BaseCache 인터페이스에 맞추기 위한 adelete()의 별칭입니다.

- **반환 타입:**
    None

#### `async adelete()`

전체 캐시를 비동기적으로 삭제합니다.

flush API를 호출하여 캐시의 모든 항목을 삭제합니다.

- **반환 타입:**
    None

#### `async adelete_by_attributes(attributes)`

주어진 어트리뷰트와 일치하는 캐시 항목을 비동기적으로 삭제합니다.

- **매개변수:**
    **attributes** (*Dict* *[* *str* *,* *Any* *]*): 삭제 대상과 일치시킬 어트리뷰트입니다. 비어 있을 수 없습니다.
- **반환값:**
    삭제 작업의 결과입니다.
- **반환 타입:**
    Dict[str, Any]
- **예외:**
    **ValueError**: attributes가 빈 딕셔너리인 경우

#### `async adelete_by_id(entry_id)`

ID로 단일 캐시 항목을 비동기적으로 삭제합니다.

- **매개변수:**
    **entry_id** (*str*): 삭제할 항목의 ID입니다.
- **반환 타입:**
    None

#### `async adisconnect()`

Redis에서 비동기적으로 연결을 끊습니다.

- **반환 타입:**
    None

#### `async aexpire(key, ttl=None)`

캐시에 있는 키의 만료 시간을 비동기적으로 설정하거나 갱신합니다.

- **매개변수:**

    - **key** (*str*): 만료를 설정할 Redis 키입니다.
    - **ttl** (*Optional* *[* *int* *]* *,* *optional*): 초 단위의 TTL입니다. None이면 이 캐시 인스턴스에 구성된 기본 TTL을 사용합니다. 기본값은 None입니다.

- **반환 타입:**
    None

!!! note "참고"

    제공된 TTL과 기본 TTL이 모두 설정되지 않으면(둘 다 None) 이 메서드는 아무 효과가 없습니다.

#### `async astore(prompt, response, vector=None, metadata=None, filters=None, ttl=None)`

프롬프트-응답 쌍을 캐시에 비동기적으로 저장합니다.

- **매개변수:**

    - **prompt** (*str*): 캐싱할 사용자 프롬프트입니다.
    - **response** (*str*): 캐싱할 LLM 응답입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]*): LangCache API에서 지원되지 않습니다.
    - **metadata** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 선택적 메타데이터입니다(어트리뷰트로 저장됨).
    - **filters** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 지원되지 않습니다.
    - **ttl** (*Optional* *[* *int* *]*): 초 단위의 선택적 TTL 재정의입니다.

- **반환값:**
    캐싱된 항목의 항목 ID입니다.
- **반환 타입:**
    str
- **예외:**
    **ValueError**: 프롬프트 또는 응답이 비어 있는 경우

#### `async aupdate(key, **kwargs)`

기존 캐시 항목의 특정 필드를 비동기적으로 업데이트합니다.

참고: LangCache API는 개별 항목의 업데이트를 지원하지 않습니다. 이 메서드는 NotImplementedError를 발생시킵니다.

- **매개변수:**

    - **key** (*str*): 업데이트할 문서의 키입니다.
    - **\*\*kwargs**: 업데이트할 필드-값 쌍입니다.

- **예외:**
    **NotImplementedError**: LangCache는 항목 업데이트를 지원하지 않습니다.
- **반환 타입:**
    None

#### `check(prompt=None, vector=None, num_results=1, return_fields=None, filter_expression=None, distance_threshold=None, attributes=None, *, refresh_ttl=None)`

의미적으로 유사한 프롬프트가 캐시에 있는지 확인합니다.

- **매개변수:**

    - **prompt** (*Optional* *[* *str* *]*): 검색할 텍스트 프롬프트입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]*): LangCache API에서 지원되지 않습니다.
    - **num_results** (*int*): 반환할 결과의 수입니다. 기본값은 1입니다.
    - **return_fields** (*Optional* *[* *List* *[* *str* *]* *]*): 사용되지 않습니다(호환성을 위한 것).
    - **filter_expression** (*Optional* *[*[*FilterExpression*](filter.md#filterexpression) *]*): 지원되지 않습니다.
    - **distance_threshold** (*Optional* *[* *float* *]*): 최대 거리 임계값입니다. distance_scale에 따라 similarity_threshold로 변환됩니다. "redis"이면 norm_cosine_distance(distance_threshold)를 사용합니다([0,2] -> [0,1]). "normalized"이면 (1.0 - distance_threshold)를 사용합니다([0,1] -> [0,1]).
    - **attributes** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 필터링에 사용할 LangCache 어트리뷰트입니다. 참고: 어트리뷰트는 LangCache 인스턴스에 미리 구성되어 있어야 합니다.
    - **refresh_ttl** (*Optional* *[* *bool* *]*): LangCache에서 지원되지 않으며, 설정하면 경고와 함께 무시됩니다.

- **반환값:**
    일치하는 캐시 항목의 목록입니다.
- **반환 타입:**
    List[Dict[str, Any]]
- **예외:**

    - **ValueError**: 프롬프트가 제공되지 않은 경우
    - **TypeError**: distance_threshold가 실수가 아니거나 bool인 경우
    - **ValueError**: distance_threshold가 NaN이거나 해당 척도의 범위를 벗어난 경우. "normalized"는 [0, 1], "redis"는 [0, 2]입니다.

#### `clear()`

캐시의 모든 항목을 지웁니다.

BaseCache 인터페이스에 맞추기 위한 delete()의 별칭입니다.

- **반환 타입:**
    None

#### `delete()`

전체 캐시를 삭제합니다.

flush API를 호출하여 캐시의 모든 항목을 삭제합니다.

- **반환 타입:**
    None

#### `delete_by_attributes(attributes)`

주어진 어트리뷰트와 일치하는 캐시 항목을 삭제합니다.

- **매개변수:**
    **attributes** (*Dict* *[* *str* *,* *Any* *]*): 삭제 대상과 일치시킬 어트리뷰트입니다. 비어 있을 수 없습니다.
- **반환값:**
    삭제 작업의 결과입니다.
- **반환 타입:**
    Dict[str, Any]
- **예외:**
    **ValueError**: attributes가 빈 딕셔너리인 경우

#### `delete_by_id(entry_id)`

ID로 단일 캐시 항목을 삭제합니다.

- **매개변수:**
    **entry_id** (*str*): 삭제할 항목의 ID입니다.
- **반환 타입:**
    None

#### `disconnect()`

Redis에서 연결을 끊습니다.

- **반환 타입:**
    None

#### `expire(key, ttl=None)`

캐시에 있는 키의 만료 시간을 설정하거나 갱신합니다.

- **매개변수:**

    - **key** (*str*): 만료를 설정할 Redis 키입니다.
    - **ttl** (*Optional* *[* *int* *]* *,* *optional*): 초 단위의 TTL입니다. None이면 이 캐시 인스턴스에 구성된 기본 TTL을 사용합니다. 기본값은 None입니다.

- **반환 타입:**
    None

!!! note "참고"

    제공된 TTL과 기본 TTL이 모두 설정되지 않으면(둘 다 None) 이 메서드는 아무 효과가 없습니다.

#### `set_ttl(ttl=None)`

캐시 항목의 기본 TTL을 초 단위로 설정합니다.

- **매개변수:**
    **ttl** (*Optional* *[* *int* *]* *,* *optional*): 캐시의 선택적 TTL 만료 시간으로, 초 단위입니다.
- **예외:**
    **ValueError**: TTL 값이 정수가 아닌 경우
- **반환 타입:**
    None

#### `store(prompt, response, vector=None, metadata=None, filters=None, ttl=None)`

프롬프트-응답 쌍을 캐시에 저장합니다.

- **매개변수:**

    - **prompt** (*str*): 캐싱할 사용자 프롬프트입니다.
    - **response** (*str*): 캐싱할 LLM 응답입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]*): LangCache API에서 지원되지 않습니다.
    - **metadata** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 선택적 메타데이터입니다(어트리뷰트로 저장됨).
    - **filters** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 지원되지 않습니다.
    - **ttl** (*Optional* *[* *int* *]*): 초 단위의 선택적 TTL 재정의입니다.

- **반환값:**
    캐싱된 항목의 항목 ID입니다.
- **반환 타입:**
    str
- **예외:**
    **ValueError**: 프롬프트 또는 응답이 비어 있는 경우

#### `update(key, **kwargs)`

기존 캐시 항목의 특정 필드를 업데이트합니다.

참고: LangCache API는 개별 항목의 업데이트를 지원하지 않습니다. 이 메서드는 NotImplementedError를 발생시킵니다.

- **매개변수:**

    - **key** (*str*): 업데이트할 문서의 키입니다.
    - **\*\*kwargs**: 업데이트할 필드-값 쌍입니다.

- **예외:**
    **NotImplementedError**: LangCache는 항목 업데이트를 지원하지 않습니다.
- **반환 타입:**
    None

#### `property ttl: int | None`

캐시 항목의 기본 TTL로, 초 단위입니다.

## 캐시 스키마 클래스

### `CacheEntry`

<a id="cache-entry-api"></a>

### `class CacheEntry(*, entry_id=None, prompt, response, prompt_vector, inserted_at=<factory>, updated_at=<factory>, metadata=None, filters=None)`

기반 클래스: `BaseModel`

Redis의 단일 캐시 항목입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **entry_id** (*str* *|* *None*)
    - **prompt** (*str*)
    - **response** (*str*)
    - **prompt_vector** (*list* *[* *float* *]*)
    - **inserted_at** (*float*)
    - **updated_at** (*float*)
    - **metadata** (*dict* *[* *str* *,* *Any* *]* *|* *None*)
    - **filters** (*dict* *[* *str* *,* *Any* *]* *|* *None*)

#### `entry_id: str | None`

캐시 항목 식별자입니다.

#### `filters: dict[str, Any] | None`

검색을 사용자 정의하기 위해 캐시 항목에 저장된 선택적 필터 데이터입니다.

#### `inserted_at: float`

항목이 캐시에 추가된 시점의 타임스탬프입니다.

#### `metadata: dict[str, Any] | None`

캐시 항목에 저장된 선택적 메타데이터입니다.

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `prompt: str`

Redis에 캐싱된 입력 프롬프트 또는 질문입니다.

#### `prompt_vector: list[float]`

프롬프트의 텍스트 임베딩 표현입니다.

#### `response: str`

Redis에 캐싱된 질문에 대한 응답 또는 답변입니다.

#### `updated_at: float`

항목이 캐시에서 업데이트된 시점의 타임스탬프입니다.

### `CacheHit`

<a id="cache-hit-api"></a>

### `class CacheHit(*, entry_id, prompt, response, vector_distance, inserted_at, updated_at, metadata=None, filters=None, **extra_data)`

기반 클래스: `BaseModel`

입력 쿼리에 따른 캐시 적중입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **entry_id** (*str*)
    - **prompt** (*str*)
    - **response** (*str*)
    - **vector_distance** (*float*)
    - **inserted_at** (*float*)
    - **updated_at** (*float*)
    - **metadata** (*dict* *[* *str* *,* *Any* *]* *|* *None*)
    - **filters** (*dict* *[* *str* *,* *Any* *]* *|* *None*)
    - **extra_data** (*Any*)

#### `to_dict()`

이 모델을 딕셔너리로 변환하고 필터를 결과에 병합합니다.

- **반환 타입:**
    dict[str, *Any*]

#### `entry_id: str`

캐시 항목 식별자입니다.

#### `filters: dict[str, Any] | None`

검색을 사용자 정의하기 위해 캐시 항목에 저장된 선택적 필터 데이터입니다.

#### `inserted_at: float`

항목이 캐시에 추가된 시점의 타임스탬프입니다.

#### `metadata: dict[str, Any] | None`

캐시 항목에 저장된 선택적 메타데이터입니다.

#### `model_config: ClassVar[ConfigDict] = {'extra': 'allow'}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `prompt: str`

Redis에 캐싱된 입력 프롬프트 또는 질문입니다.

#### `response: str`

Redis에 캐싱된 질문에 대한 응답 또는 답변입니다.

#### `updated_at: float`

항목이 캐시에서 업데이트된 시점의 타임스탬프입니다.

#### `vector_distance: float`

쿼리 벡터와 저장된 프롬프트 벡터 사이의 의미 거리입니다.

# 임베딩 캐시

## EmbeddingsCache

<a id="embeddings-cache-api"></a>

### `class EmbeddingsCache(name='embedcache', ttl=None, redis_client=None, async_redis_client=None, redis_url='redis://localhost:6379', connection_kwargs=None)`

기반 클래스: `BaseCache`

정확한 키 일치로 임베딩 벡터를 저장하는 임베딩 캐시입니다.

임베딩 캐시를 초기화합니다.

- **매개변수:**

    - **name** (*str*): 캐시의 이름입니다. 기본값은 "embedcache"입니다.
    - **ttl** (*Optional* *[* *int* *]*): 캐싱된 임베딩의 TTL입니다. 기본값은 None입니다.
    - **redis_client** (*Optional* *[* *SyncRedisClient* *]*): Redis 클라이언트 인스턴스입니다. 기본값은 None입니다.
    - **redis_url** (*str*): 연결에 사용할 Redis URL입니다. 기본값은 "redis://localhost:6379"입니다.
    - **connection_kwargs** (*Dict* *[* *str* *,* *Any* *]*): Redis 연결 인수입니다. 기본값은 {}입니다.
    - **async_redis_client** (*Redis* *|* *RedisCluster* *|* *None*)

- **예외:**
    **ValueError**: 벡터 차원이 유효하지 않은 경우

```python
cache = EmbeddingsCache(
    name="my_embeddings_cache",
    ttl=3600,  # 1 hour
    redis_url="redis://localhost:6379"
)
```

#### `async aclear()`

캐시의 모든 키를 비동기적으로 지웁니다.

`SCAN` + `DEL`로 캐시의 접두사(`<name>:`) 아래에 있는 모든 Redis 키를 삭제합니다. 캐시 객체 자체는 이후의 쓰기에 계속 사용할 수 있습니다.

!!! note "참고"

    `SCAN`은 특정 시점의 스냅숏이 아니므로, 이는 원자적인 비우기가 아니라 최선 노력 방식의 정리입니다.

- 정리가 진행되는 동안 다른 클라이언트가 쓴 키는 삭제될 수도 있고 삭제되지 않을 수도 있으므로, 이 메서드가 반환될 때 캐시가 비어 있다고 보장되지 않습니다. 이것이 필요하면 먼저 쓰기를 중지하세요.
- `SCAN`은 같은 키를 둘 이상의 페이지에서 반환할 수 있습니다. 이미 삭제된 키에 대한 `DEL`은 아무 동작도 하지 않으므로 해가 없습니다.
- 삭제는 여러 키에 걸쳐 원자적이지 않습니다. 호출이 도중에 예외를 발생시키면 일부 키는 이미 사라진 상태입니다. 이 작업은 멱등적이므로 재시도해도 안전하며 수렴합니다.

- **반환 타입:**
    None

#### `async adisconnect()`

Redis에서 비동기적으로 연결을 끊습니다.

- **반환 타입:**
    None

#### `async adrop(content, model_name)`

캐시에서 임베딩을 비동기적으로 제거합니다.

캐시에서 임베딩을 비동기적으로 제거합니다.

- **매개변수:**

    - **content** (*bytes* *|* *str*): 임베딩된 콘텐츠입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환 타입:**
    None

```python
await cache.adrop(
    content="What is machine learning?",
    model_name="text-embedding-ada-002"
)
```

#### `async adrop_by_key(key)`

Redis 키로 캐시에서 임베딩을 비동기적으로 제거합니다.

Redis 키로 캐시에서 임베딩을 비동기적으로 제거합니다.

- **매개변수:**
    **key** (*str*): 임베딩의 전체 Redis 키입니다.
- **반환 타입:**
    None

```python
await cache.adrop_by_key("embedcache:1234567890abcdef")
```

#### `async aexists(content, model_name)`

임베딩이 존재하는지 비동기적으로 확인합니다.

주어진 콘텐츠와 모델에 대한 임베딩이 존재하는지 비동기적으로 확인합니다.

- **매개변수:**

    - **content** (*bytes* *|* *str*): 임베딩된 콘텐츠입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환값:**
    임베딩이 캐시에 존재하면 True, 그렇지 않으면 False입니다.
- **반환 타입:**
    bool

```python
if await cache.aexists("What is machine learning?", "text-embedding-ada-002"):
    print("Embedding is in cache")
```

#### `async aexists_by_key(key)`

주어진 Redis 키에 대한 임베딩이 존재하는지 비동기적으로 확인합니다.

주어진 Redis 키에 대한 임베딩이 존재하는지 비동기적으로 확인합니다.

- **매개변수:**
    **key** (*str*): 임베딩의 전체 Redis 키입니다.
- **반환값:**
    임베딩이 캐시에 존재하면 True, 그렇지 않으면 False입니다.
- **반환 타입:**
    bool

```python
if await cache.aexists_by_key("embedcache:1234567890abcdef"):
    print("Embedding is in cache")
```

#### `async aexpire(key, ttl=None)`

캐시에 있는 키의 만료 시간을 비동기적으로 설정하거나 갱신합니다.

- **매개변수:**

    - **key** (*str*): 만료를 설정할 Redis 키입니다.
    - **ttl** (*Optional* *[* *int* *]* *,* *optional*): 초 단위의 TTL입니다. None이면 이 캐시 인스턴스에 구성된 기본 TTL을 사용합니다. 기본값은 None입니다.

- **반환 타입:**
    None

!!! note "참고"

    제공된 TTL과 기본 TTL이 모두 설정되지 않으면(둘 다 None) 이 메서드는 아무 효과가 없습니다.

#### `async aget(content, model_name)`

콘텐츠와 모델 이름으로 임베딩을 비동기적으로 가져옵니다.

주어진 콘텐츠와 모델 이름에 대한 캐싱된 임베딩을 비동기적으로 가져옵니다. 찾으면 항목의 TTL을 갱신합니다.

- **매개변수:**

    - **content** (*bytes* *|* *str*): 임베딩된 콘텐츠입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환값:**
    임베딩 캐시 항목, 또는 찾지 못하면 None입니다.
- **반환 타입:**
    Optional[Dict[str, Any]]

```python
embedding_data = await cache.aget(
    content="What is machine learning?",
    model_name="text-embedding-ada-002"
)
```

#### `async aget_by_key(key)`

전체 Redis 키로 임베딩을 비동기적으로 가져옵니다.

주어진 Redis 키에 대한 캐싱된 임베딩을 비동기적으로 가져옵니다. 찾으면 항목의 TTL을 갱신합니다.

- **매개변수:**
    **key** (*str*): 임베딩의 전체 Redis 키입니다.
- **반환값:**
    임베딩 캐시 항목, 또는 찾지 못하면 None입니다.
- **반환 타입:**
    Optional[Dict[str, Any]]

```python
embedding_data = await cache.aget_by_key("embedcache:1234567890abcdef")
```

#### `async amdrop(contents, model_name)`

콘텐츠와 모델 이름으로 캐시에서 여러 임베딩을 비동기적으로 제거합니다.

단일 작업으로 여러 임베딩을 비동기적으로 제거합니다.

- **매개변수:**

    - **contents** (*Iterable* *[* *bytes* *|* *str* *]*): 임베딩된 콘텐츠의 이터러블입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환 타입:**
    None

```python
# Remove multiple embeddings asynchronously
await cache.amdrop(
    contents=["What is machine learning?", "What is deep learning?"],
    model_name="text-embedding-ada-002"
)
```

#### `async amdrop_by_keys(keys)`

Redis 키로 캐시에서 여러 임베딩을 비동기적으로 제거합니다.

단일 작업으로 여러 임베딩을 비동기적으로 제거합니다.

- **매개변수:**
    **keys** (*List* *[* *str* *]*): 제거할 Redis 키의 목록입니다.
- **반환 타입:**
    None

```python
# Remove multiple embeddings asynchronously
await cache.amdrop_by_keys(["embedcache:key1", "embedcache:key2"])
```

#### `async amexists(contents, model_name)`

콘텐츠와 모델 이름으로 여러 임베딩이 존재하는지 비동기적으로 확인합니다.

단일 작업으로 여러 임베딩의 존재 여부를 비동기적으로 확인합니다.

- **매개변수:**

    - **contents** (*Iterable* *[* *bytes* *|* *str* *]*): 임베딩된 콘텐츠의 이터러블입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환값:**
    각 임베딩이 존재하는지를 나타내는 불리언 값의 목록입니다.
- **반환 타입:**
    List[bool]

```python
# Check if multiple embeddings exist asynchronously
exists_results = await cache.amexists(
    contents=["What is machine learning?", "What is deep learning?"],
    model_name="text-embedding-ada-002"
)
```

#### `async amexists_by_keys(keys)`

Redis 키로 여러 임베딩이 존재하는지 비동기적으로 확인합니다.

단일 작업으로 여러 키의 존재 여부를 비동기적으로 확인합니다.

- **매개변수:**
    **keys** (*List* *[* *str* *]*): 확인할 Redis 키의 목록입니다.
- **반환값:**
    각 키가 존재하는지를 나타내는 불리언 값의 목록입니다. 순서는 입력 키의 순서와 일치합니다.
- **반환 타입:**
    List[bool]

```python
# Check if multiple keys exist asynchronously
exists_results = await cache.amexists_by_keys(["embedcache:key1", "embedcache:key2"])
```

#### `async amget(contents, model_name)`

콘텐츠와 모델 이름으로 여러 임베딩을 비동기적으로 가져옵니다.

단일 작업으로 여러 캐싱된 임베딩을 비동기적으로 가져옵니다. 찾으면 각 항목의 TTL을 갱신합니다.

- **매개변수:**

    - **contents** (*Iterable* *[* *bytes* *|* *str* *]*): 임베딩된 콘텐츠의 이터러블입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환값:**
    임베딩 캐시 항목의 목록이며, 찾지 못한 콘텐츠는 None입니다.
- **반환 타입:**
    List[Optional[Dict[str, Any]]]

```python
# Get multiple embeddings asynchronously
embedding_data = await cache.amget(
    contents=["What is machine learning?", "What is deep learning?"],
    model_name="text-embedding-ada-002"
)
```

#### `async amget_by_keys(keys)`

Redis 키로 여러 임베딩을 비동기적으로 가져옵니다.

단일 네트워크 왕복으로 여러 캐싱된 임베딩을 비동기적으로 가져옵니다. 찾으면 각 항목의 TTL을 갱신합니다.

- **매개변수:**
    **keys** (*List* *[* *str* *]*): 가져올 Redis 키의 목록입니다.
- **반환값:**
    임베딩 캐시 항목의 목록이며, 찾지 못한 키는 None입니다. 순서는 입력 키의 순서와 일치합니다.
- **반환 타입:**
    List[Optional[Dict[str, Any]]]

```python
# Get multiple embeddings asynchronously
embedding_data = await cache.amget_by_keys([
    "embedcache:key1",
    "embedcache:key2"
])
```

#### `async amset(items, ttl=None)`

배치 작업으로 여러 임베딩을 비동기적으로 저장합니다.

입력 목록의 각 항목은 다음 필드가 있는 딕셔너리여야 합니다.

- ‘content’: 임베딩된 콘텐츠
- ‘model_name’: 임베딩 모델의 이름
- ‘embedding’: 임베딩 벡터
- ‘metadata’: 임베딩과 함께 저장할 선택적 메타데이터

- **매개변수:**

    - **items** (*list* *[* *dict* *[* *str* *,* *Any* *]* *]*): 각각 content, model_name, embedding과 선택적 metadata가 들어 있는 딕셔너리의 목록입니다.
    - **ttl** (*int* *|* *None*): 이 항목들에 대한 선택적 TTL 재정의입니다.

- **반환값:**
    임베딩이 저장된 Redis 키의 목록입니다.
- **반환 타입:**
    List[str]

!!! note "참고"

    배치는 트랜잭션이 아니라 파이프라인으로 처리되므로 Redis Cluster에서는 여러 샤드로 분산됩니다. 도중에 실패하면 일부 항목은 이미 기록된 상태입니다. 이 작업은 멱등적이므로 그냥 재시도하면 됩니다.

```python
# Store multiple embeddings asynchronously
keys = await cache.amset([
    {
        "content": "What is ML?",
        "model_name": "text-embedding-ada-002",
        "embedding": [0.1, 0.2, 0.3],
        "metadata": {"source": "user"}
    },
    {
        "content": "What is AI?",
        "model_name": "text-embedding-ada-002",
        "embedding": [0.4, 0.5, 0.6],
        "metadata": {"source": "docs"}
    }
])
```

#### `async aset(content, model_name, embedding, metadata=None, ttl=None)`

콘텐츠 및 모델 이름과 함께 임베딩을 비동기적으로 저장합니다.

콘텐츠 및 모델 이름과 함께 임베딩을 비동기적으로 저장합니다.

- **매개변수:**

    - **content** (*bytes* *|* *str*): 임베딩된 콘텐츠입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.
    - **embedding** (*List* *[* *float* *]*): 저장할 임베딩 벡터입니다.
    - **metadata** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 임베딩과 함께 저장할 선택적 메타데이터입니다.
    - **ttl** (*Optional* *[* *int* *]*): 이 특정 항목에 대한 선택적 TTL 재정의입니다.

- **반환값:**
    임베딩이 저장된 Redis 키입니다.
- **반환 타입:**
    str

```python
key = await cache.aset(
    content="What is machine learning?",
    model_name="text-embedding-ada-002",
    embedding=[0.1, 0.2, 0.3, ...],
    metadata={"source": "user_query"}
)
```

#### `clear()`

캐시의 모든 키를 지웁니다.

`SCAN` + `DEL`로 캐시의 접두사(`<name>:`) 아래에 있는 모든 Redis 키를 삭제합니다. 캐시 객체 자체는 이후의 쓰기에 계속 사용할 수 있습니다.

!!! note "참고"

    `SCAN`은 특정 시점의 스냅숏이 아니므로, 이는 원자적인 비우기가 아니라 최선 노력 방식의 정리입니다.

- 정리가 진행되는 동안 다른 클라이언트가 쓴 키는 삭제될 수도 있고 삭제되지 않을 수도 있으므로, 이 메서드가 반환될 때 캐시가 비어 있다고 보장되지 않습니다. 이것이 필요하면 먼저 쓰기를 중지하세요.
- `SCAN`은 같은 키를 둘 이상의 페이지에서 반환할 수 있습니다. 이미 삭제된 키에 대한 `DEL`은 아무 동작도 하지 않으므로 해가 없습니다.
- 삭제는 여러 키에 걸쳐 원자적이지 않습니다. 호출이 도중에 예외를 발생시키면 일부 키는 이미 사라진 상태입니다. 이 작업은 멱등적이므로 재시도해도 안전하며 수렴합니다.

- **반환 타입:**
    None

#### `disconnect()`

Redis에서 연결을 끊습니다.

- **반환 타입:**
    None

#### `drop(content, model_name)`

캐시에서 임베딩을 제거합니다.

- **매개변수:**

    - **content** (*bytes* *|* *str*): 임베딩된 콘텐츠입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환 타입:**
    None

```python
cache.drop(
    content="What is machine learning?",
    model_name="text-embedding-ada-002"
)
```

#### `drop_by_key(key)`

Redis 키로 캐시에서 임베딩을 제거합니다.

- **매개변수:**
    **key** (*str*): 임베딩의 전체 Redis 키입니다.
- **반환 타입:**
    None

```python
cache.drop_by_key("embedcache:1234567890abcdef")
```

#### `exists(content, model_name)`

주어진 콘텐츠와 모델에 대한 임베딩이 존재하는지 확인합니다.

- **매개변수:**

    - **content** (*bytes* *|* *str*): 임베딩된 콘텐츠입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환값:**
    임베딩이 캐시에 존재하면 True, 그렇지 않으면 False입니다.
- **반환 타입:**
    bool

```python
if cache.exists("What is machine learning?", "text-embedding-ada-002"):
    print("Embedding is in cache")
```

#### `exists_by_key(key)`

주어진 Redis 키에 대한 임베딩이 존재하는지 확인합니다.

- **매개변수:**
    **key** (*str*): 임베딩의 전체 Redis 키입니다.
- **반환값:**
    임베딩이 캐시에 존재하면 True, 그렇지 않으면 False입니다.
- **반환 타입:**
    bool

```python
if cache.exists_by_key("embedcache:1234567890abcdef"):
    print("Embedding is in cache")
```

#### `expire(key, ttl=None)`

캐시에 있는 키의 만료 시간을 설정하거나 갱신합니다.

- **매개변수:**

    - **key** (*str*): 만료를 설정할 Redis 키입니다.
    - **ttl** (*Optional* *[* *int* *]* *,* *optional*): 초 단위의 TTL입니다. None이면 이 캐시 인스턴스에 구성된 기본 TTL을 사용합니다. 기본값은 None입니다.

- **반환 타입:**
    None

!!! note "참고"

    제공된 TTL과 기본 TTL이 모두 설정되지 않으면(둘 다 None) 이 메서드는 아무 효과가 없습니다.

#### `get(content, model_name)`

콘텐츠와 모델 이름으로 임베딩을 가져옵니다.

주어진 콘텐츠와 모델 이름에 대한 캐싱된 임베딩을 가져옵니다. 찾으면 항목의 TTL을 갱신합니다.

- **매개변수:**

    - **content** (*bytes* *|* *str*): 임베딩된 콘텐츠입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환값:**
    임베딩 캐시 항목, 또는 찾지 못하면 None입니다.
- **반환 타입:**
    Optional[Dict[str, Any]]

```python
embedding_data = cache.get(
    content="What is machine learning?",
    model_name="text-embedding-ada-002"
)
```

#### `get_by_key(key)`

전체 Redis 키로 임베딩을 가져옵니다.

주어진 Redis 키에 대한 캐싱된 임베딩을 가져옵니다. 찾으면 항목의 TTL을 갱신합니다.

- **매개변수:**
    **key** (*str*): 임베딩의 전체 Redis 키입니다.
- **반환값:**
    임베딩 캐시 항목, 또는 찾지 못하면 None입니다.
- **반환 타입:**
    Optional[Dict[str, Any]]

```python
embedding_data = cache.get_by_key("embedcache:1234567890abcdef")
```

#### `mdrop(contents, model_name)`

콘텐츠와 모델 이름으로 캐시에서 여러 임베딩을 제거합니다.

단일 작업으로 여러 임베딩을 효율적으로 제거합니다.

- **매개변수:**

    - **contents** (*Iterable* *[* *bytes* *|* *str* *]*): 임베딩된 콘텐츠의 이터러블입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환 타입:**
    None

```python
# Remove multiple embeddings
cache.mdrop(
    contents=["What is machine learning?", "What is deep learning?"],
    model_name="text-embedding-ada-002"
)
```

#### `mdrop_by_keys(keys)`

Redis 키로 캐시에서 여러 임베딩을 제거합니다.

단일 작업으로 여러 임베딩을 효율적으로 제거합니다.

- **매개변수:**
    **keys** (*List* *[* *str* *]*): 제거할 Redis 키의 목록입니다.
- **반환 타입:**
    None

```python
# Remove multiple embeddings
cache.mdrop_by_keys(["embedcache:key1", "embedcache:key2"])
```

#### `mexists(contents, model_name)`

콘텐츠와 모델 이름으로 여러 임베딩이 존재하는지 확인합니다.

단일 작업으로 여러 임베딩의 존재 여부를 효율적으로 확인합니다.

- **매개변수:**

    - **contents** (*Iterable* *[* *bytes* *|* *str* *]*): 임베딩된 콘텐츠의 이터러블입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환값:**
    각 임베딩이 존재하는지를 나타내는 불리언 값의 목록입니다.
- **반환 타입:**
    List[bool]

```python
# Check if multiple embeddings exist
exists_results = cache.mexists(
    contents=["What is machine learning?", "What is deep learning?"],
    model_name="text-embedding-ada-002"
)
```

#### `mexists_by_keys(keys)`

Redis 키로 여러 임베딩이 존재하는지 확인합니다.

단일 작업으로 여러 키의 존재 여부를 효율적으로 확인합니다.

- **매개변수:**
    **keys** (*List* *[* *str* *]*): 확인할 Redis 키의 목록입니다.
- **반환값:**
    각 키가 존재하는지를 나타내는 불리언 값의 목록입니다. 순서는 입력 키의 순서와 일치합니다.
- **반환 타입:**
    List[bool]

```python
# Check if multiple keys exist
exists_results = cache.mexists_by_keys(["embedcache:key1", "embedcache:key2"])
```

#### `mget(contents, model_name)`

콘텐츠와 모델 이름으로 여러 임베딩을 가져옵니다.

단일 작업으로 여러 캐싱된 임베딩을 효율적으로 가져옵니다. 찾으면 각 항목의 TTL을 갱신합니다.

- **매개변수:**

    - **contents** (*Iterable* *[* *bytes* *|* *str* *]*): 임베딩된 콘텐츠의 이터러블입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.

- **반환값:**
    임베딩 캐시 항목의 목록이며, 찾지 못한 콘텐츠는 None입니다.
- **반환 타입:**
    List[Optional[Dict[str, Any]]]

```python
# Get multiple embeddings
embedding_data = cache.mget(
    contents=["What is machine learning?", "What is deep learning?"],
    model_name="text-embedding-ada-002"
)
```

#### `mget_by_keys(keys)`

Redis 키로 여러 임베딩을 가져옵니다.

단일 네트워크 왕복으로 여러 캐싱된 임베딩을 효율적으로 가져옵니다. 찾으면 각 항목의 TTL을 갱신합니다.

- **매개변수:**
    **keys** (*List* *[* *str* *]*): 가져올 Redis 키의 목록입니다.
- **반환값:**
    임베딩 캐시 항목의 목록이며, 찾지 못한 키는 None입니다. 순서는 입력 키의 순서와 일치합니다.
- **반환 타입:**
    List[Optional[Dict[str, Any]]]

```python
# Get multiple embeddings
embedding_data = cache.mget_by_keys([
    "embedcache:key1",
    "embedcache:key2"
])
```

#### `mset(items, ttl=None)`

배치 작업으로 여러 임베딩을 저장합니다.

입력 목록의 각 항목은 다음 필드가 있는 딕셔너리여야 합니다.

- ‘content’: 임베딩된 입력
- ‘model_name’: 임베딩 모델의 이름
- ‘embedding’: 임베딩 벡터
- ‘metadata’: 임베딩과 함께 저장할 선택적 메타데이터

- **매개변수:**

    - **items** (*list* *[* *dict* *[* *str* *,* *Any* *]* *]*): 각각 content, model_name, embedding과 선택적 metadata가 들어 있는 딕셔너리의 목록입니다.
    - **ttl** (*int* *|* *None*): 이 항목들에 대한 선택적 TTL 재정의입니다.

- **반환값:**
    임베딩이 저장된 Redis 키의 목록입니다.
- **반환 타입:**
    List[str]

!!! note "참고"

    배치는 트랜잭션이 아니라 파이프라인으로 처리되므로 Redis Cluster에서는 여러 샤드로 분산됩니다. 도중에 실패하면 일부 항목은 이미 기록된 상태입니다. 이 작업은 멱등적이므로 그냥 재시도하면 됩니다.

```python
# Store multiple embeddings
keys = cache.mset([
    {
        "content": "What is ML?",
        "model_name": "text-embedding-ada-002",
        "embedding": [0.1, 0.2, 0.3],
        "metadata": {"source": "user"}
    },
    {
        "content": "What is AI?",
        "model_name": "text-embedding-ada-002",
        "embedding": [0.4, 0.5, 0.6],
        "metadata": {"source": "docs"}
    }
])
```

#### `set(content, model_name, embedding, metadata=None, ttl=None)`

콘텐츠 및 모델 이름과 함께 임베딩을 저장합니다.

- **매개변수:**

    - **content** (*Union* *[* *bytes* *,* *str* *]*): 임베딩할 콘텐츠입니다.
    - **model_name** (*str*): 임베딩 모델의 이름입니다.
    - **embedding** (*List* *[* *float* *]*): 저장할 임베딩 벡터입니다.
    - **metadata** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): 임베딩과 함께 저장할 선택적 메타데이터입니다.
    - **ttl** (*Optional* *[* *int* *]*): 이 특정 항목에 대한 선택적 TTL 재정의입니다.

- **반환값:**
    임베딩이 저장된 Redis 키입니다.
- **반환 타입:**
    str

```python
key = cache.set(
    content="What is machine learning?",
    model_name="text-embedding-ada-002",
    embedding=[0.1, 0.2, 0.3, ...],
    metadata={"source": "user_query"}
)
```

#### `set_ttl(ttl=None)`

캐시 항목의 기본 TTL을 초 단위로 설정합니다.

- **매개변수:**
    **ttl** (*Optional* *[* *int* *]* *,* *optional*): 캐시의 선택적 TTL 만료 시간으로, 초 단위입니다.
- **예외:**
    **ValueError**: TTL 값이 정수가 아닌 경우
- **반환 타입:**
    None

#### `property ttl: int | None`

캐시 항목의 기본 TTL로, 초 단위입니다.
