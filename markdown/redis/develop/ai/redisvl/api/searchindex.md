<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/searchindex/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 검색 인덱스 클래스

| 클래스 | 설명 |
|---|---|
| [SearchIndex](#searchindex-api) | Redis의 데이터 구조에 쓰고, 읽고, 검색하기 위한 기본 클래스입니다. |
| [AsyncSearchIndex](#asyncsearchindex-api) | Redis의 데이터 구조에 쓰고, 읽고, 검색하기 위한 SearchIndex의 비동기 버전입니다. |
| [SearchResults](#searchresults-api) | 쿼리가 반환한 결과 문서의 리스트로, 결과의 완전성도 보고합니다. |
| [BulkResult](#bulkresult-api) | 대량 작업의 결과로, 일치한 문서 수, 처리한 문서 수, 실행이 완료되었는지를 나타냅니다. |

<a id="searchindex-api"></a>

## SearchIndex

### `class SearchIndex(schema, redis_client=None, redis_url=None, connection_kwargs=None, validate_on_load=False, owns_client=None, **kwargs)`

Redis를 벡터 데이터베이스로 사용하기 위한 검색 인덱스 클래스입니다.

SearchIndex는 Redis 데이터베이스에 대한 참조와, 여러 설정과 필드 구성을 설명하는 IndexSchema(YAML 경로 또는 딕셔너리 객체)로 인스턴스화합니다.

```python
from redisvl.index import SearchIndex

# initialize the index object with schema from file
index = SearchIndex.from_yaml(
    "schemas/schema.yaml",
    redis_url="redis://localhost:6379",
    validate_on_load=True
)

# create the index
index.create(overwrite=True, drop=False)

# data is an iterable of dictionaries
index.load(data)

# delete index and data
index.delete(drop=True)
```

직접 구성한 클라이언트를 사용하려면 `redis_client`를 전달하세요. 인덱스는 연결이 끊기거나 가비지 컬렉션될 때 이러한 클라이언트를 열린 상태로 둡니다. 그 책임을 넘기려면 `owns_client=True`를 전달하세요.

```python
from redis import Redis
from redisvl.index import SearchIndex

client = Redis.from_url("redis://localhost:6379", socket_timeout=5)
index = SearchIndex.from_yaml("schemas/schema.yaml", redis_client=client)
```

스키마와 함께 Redis 클라이언트 또는 URL 문자열과 그 밖의 연결 kwargs로 RedisVL 검색 인덱스를 초기화합니다.

- **매개변수:**

    - **schema** ([*IndexSchema*](schema.md#indexschema)): 인덱스 스키마 객체입니다.
    - **redis_client** (*Optional* *[* *Redis* *]*): 인스턴스화된 redis 클라이언트입니다.
    - **redis_url** (*Optional* *[* *str* *]*): 연결할 Redis 서버의 URL입니다.
    - **connection_kwargs** (*Dict* *[* *str* *,* *Any* *]* *,* *optional*): Redis 클라이언트 연결 인수입니다.
    - **validate_on_load** (*bool* *,* *optional*): 로드할 때 데이터를 스키마와 비교하여 검증할지 여부입니다. 기본값은 False입니다.
    - **owns_client** (*Optional* *[* *bool* *]* *,* *optional*): 인덱스의 연결이 끊기거나 가비지 컬렉션될 때 인덱스가 Redis 클라이언트를 닫을지 여부입니다. 기본값은 None이며, 이는 인덱스가 클라이언트를 직접 만든 경우에만 소유한다는 의미입니다. 직접 만든 클라이언트를 넘기려면 True를, 그렇지 않으면 인덱스가 닫을 클라이언트를 유지하려면 False를 전달하세요. False인 경우 클라이언트를 닫는 것은 사용자의 책임입니다.

- **예외:**

    - **ValueError**: `schema`가 IndexSchema가 아닌 경우
    - **TypeError**: `redis_client`의 종류가 잘못되었거나 더 이상 존재하지 않는 키워드가 전달된 경우. `connection_args`와 `redis_kwargs`는 이제 모두 `connection_kwargs`입니다.

#### `aggregate(*args, **kwargs)`

인덱스에 대해 집계 작업을 수행합니다.

쿼리에 인덱스 이름을 추가하고 나머지 인수를 redis-py의 ft().aggregate() 메서드에 전달하는 집계 API의 래퍼입니다.

- **반환값:**
    원시 Redis 집계 결과입니다.
- **반환 타입:**
    Result

#### `batch_query(queries, batch_size=10)`

쿼리 배치를 실행하고 결과를 처리합니다.

- **매개변수:**

    - **queries** (*Sequence* *[* *BaseQuery* *]*)
    - **batch_size** (*int*)

- **반환 타입:**
    list[list[dict[str, *Any*]]]

#### `batch_search(queries, batch_size=10)`

여러 쿼리에 대해 인덱스 검색을 수행합니다.

이 메서드는 쿼리 목록과 선택적 쿼리 매개변수를 받아 각 쿼리에 대한 Result 객체의 목록을 반환합니다. 결과는 쿼리와 같은 순서로 반환됩니다.

참고: 클러스터 사용자는 교차 슬롯 작업을 피하기 위해 쿼리에 해시 태그를 넣어야 할 수 있습니다.

- **매개변수:**

    - **queries** (*List* *[* *SearchParams* *]*): 검색할 쿼리입니다.
    - **batch_size** (*int* *,* *optional*): 한 번에 검색할 쿼리의 수입니다. 기본값은 10입니다.

- **반환값:**
    각 쿼리의 검색 결과입니다.
- **반환 타입:**
    List[Result]

#### `clear()`

인덱스와 연결된 Redis의 모든 키를 지우되, 인덱스는 이후의 삽입이나 업데이트에 사용할 수 있도록 그대로 둡니다.

참고: 이 메서드에는 Redis Cluster를 위한 별도의 동작이 필요합니다. 여기서는 지우는 키의 제어권을 사용자에게 쉽게 넘겨 해시 태그에 따라 분리하게 할 수 없기 때문입니다.

!!! note "참고"

    이 정리 작업은 인덱스를 통해 열거하므로 인덱스가 현재 반환하는 것만 제거하며, 인덱스가 아직 백필 중이거나 한 페이지의 키를 삭제할 수 없는 경우에는 일찍 멈출 수 있습니다. 반환된 개수가 유일한 신호이며, `0`은 빈 인덱스와 아무것도 삭제하지 못한 정리 작업을 구분하지 못합니다. 다시 실행해도 안전합니다.

- **반환값:**
    Redis에서 삭제된 레코드의 수입니다.
- **반환 타입:**
    int

#### `create(overwrite=False, drop=False)`

현재 스키마와 프로퍼티로 Redis에 인덱스를 만듭니다.

- **매개변수:**

    - **overwrite** (*bool* *,* *optional*): 인덱스가 이미 존재하는 경우 덮어쓸지 여부입니다. 기본값은 False입니다.
    - **drop** (*bool* *,* *optional*): 덮어쓰는 경우 인덱스와 연결된 모든 키를 삭제할지 여부입니다. 기본값은 False입니다.

- **예외:**

    - **RuntimeError**: 인덱스가 이미 존재하고 ‘overwrite’가 False인 경우
    - **ValueError**: 인덱스에 정의된 필드가 없는 경우

- **반환 타입:**
    None

```python
# create an index in Redis; only if one does not exist with given name
index.create()

# overwrite an index in Redis without dropping associated data
index.create(overwrite=True)

# overwrite an index in Redis; drop associated data (clean slate)
index.create(overwrite=True, drop=True)
```

#### `delete(drop=True)`

검색 인덱스를 삭제하고, 선택적으로 인덱스와 연결된 모든 키를 삭제합니다.

`FT.DROPINDEX`는 인덱스 별칭을 확인하므로, 이 스키마의 이름이 별칭이면 그 별칭이 가리키는 인덱스가 대신 삭제되며, `drop`이 True이면 문서도 함께 삭제됩니다. [exists](#exists)는 [create](#search-index-classes)가 이 경로로 가지 않도록 별칭을 존재하지 않는 것으로 보고합니다.

- **매개변수:**
    **drop** (*bool* *,* *optional*): 인덱스의 키 / 문서 쌍을 삭제합니다. 기본값은 True입니다.
- **예외:**
    [**RedisSearchError**](exceptions.md#redissearcherror): 인덱스가 존재하지 않는 경우처럼 인덱스를 삭제할 수 없는 경우. 원래 `redis-py` 예외는 `__cause__`에서 확인할 수 있습니다.

#### `disconnect()`

이 인덱스가 Redis 클라이언트를 소유하는 경우 클라이언트를 닫습니다.

캐싱된 SQL 스키마를 항상 무효화합니다. 인덱스가 클라이언트를 소유하지 않으면(`owns_client` 참고) 클라이언트는 열린 상태로 남고 인덱스를 계속 사용할 수 있습니다.

#### `drop_by_filter(filter_expression, *, batch_size=500, dry_run=False, allow_all=False, on_progress=None)`

필터 표현식과 일치하는 모든 문서를 삭제합니다.

Redis에는 서버 측 "쿼리로 삭제" 기능이 없으므로, RedisVL은 일치하는 문서 키를 확인하고 비차단 `UNLINK`로 배치 단위로 제거합니다. 일치하는 문서는 삭제되면서 결과 집합에서 빠지므로, 매 라운드마다 오프셋 0부터 다시 쿼리합니다([clear](#clear)와 같은 전략). 또한 (`batch_size` 자체가 초과하지 않는 한) `MAXSEARCHRESULTS` 제한을 받지 않습니다.

- **매개변수:**

    - **filter_expression** (*Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]*): 삭제할 문서를 선택합니다. 원시 필터 문자열보다 이스케이프를 처리하는 빌더(`Tag`, `Num`, `Text`…)를 사용하세요. **신뢰할 수 없는 입력을 문자열 연결로 필터에 넣지 마세요.** 읽기 쿼리와 달리 여기서는 주입된 조건자가 데이터를 삭제합니다.
    - **batch_size** (*int*): 왕복당 확인하고 연결 해제할 문서의 수입니다. 기본값은 500입니다.
    - **dry_run** (*bool*): True이면 아무것도 삭제하지 않고 (개수 쿼리를 통해) *삭제될* 문서의 수를 보고합니다.
    - **allow_all** (*bool*): 모든 문서와 일치하는 필터(빈 값/`"*"`/`None`)로 실행하려면 True여야 합니다. 의도적으로 인덱스를 비우려면 [clear](#clear)를 사용하세요.
    - **on_progress** (*Optional* *[* *Callable* *[* *[* *int* *,* *int* *]* *,* *None* *]* *]*): 각 배치 후에 `(processed, matched)`로 호출됩니다. 이는 누적 삭제 문서 수와 시작 시점에 일치한 총 문서 수입니다. 동기적으로 호출되며(코루틴을 전달하지 마세요), 여기서 예외를 발생시키면 실행이 중단됩니다(이미 삭제된 문서는 삭제된 상태로 남습니다).

- **반환값:**
    `matched`/`processed` 개수와 함께 `completed`(폭주 방지 장치가 작동했거나 제거할 수 없는 배치에서 실행이 멈춘 경우 False), `dry_run`입니다. 필드를 명시적으로 읽으세요(`result.processed`, `result.completed`).
- **반환 타입:**
    [BulkResult](#bulkresult)

!!! note "참고"

    [update_by_filter](#search-index-classes)(대량 부분 업데이트), [drop_documents](#search-index-classes) / [drop_keys](#search-index-classes)(id/키로 삭제), [clear](#clear)(모두 삭제).

!!! note "참고"

    이 작업은 일치하는 집합 전체에 대해 **원자적이지 않습니다**. 각 키는 원자적으로 연결 해제되지만 배치는 롤백 없이 점진적으로 적용되므로, 실행 중에 충돌이나 연결 오류가 발생하면 이미 삭제된 문서는 사라지고 나머지는 그대로 남습니다. 삭제는 멱등적입니다. 실패 후 같은 호출을 다시 실행하면 여전히 일치하는 것만 제거하여 의도한 상태로 수렴합니다.

#### `drop_documents(ids, batch_size=500)`

문서 ID로 인덱스에서 문서를 제거합니다.

이 메서드는 인덱스의 키 접두사와 구분자 구성을 적용하여 문서 ID를 Redis 키로 자동 변환합니다.

참고: 클러스터 사용자는 문서 ID에 해시 태그를 넣어야 하며, 한 번에 단일 해시 태그의 문서로만 이 메서드를 호출해야 합니다.

- **매개변수:**

    - **ids** (*Union* *[* *str* *,* *List* *[* *str* *]* *]*): 인덱스에서 제거할 하나 이상의 문서 ID입니다.
    - **batch_size** (*int*): 왕복당 삭제할 문서의 수입니다(독립 실행형 Redis만 해당하며, 클러스터는 공유 해시 태그 검사 후 단일 호출로 삭제함).

- **반환값:**
    Redis에서 삭제된 문서의 수입니다.
- **반환 타입:**
    int
- **예외:**
    **ValueError**: Redis Cluster에서 확인된 키가 모두 같은 해시 태그를 공유하지 않는 경우(교차 슬롯 `DELETE`는 허용되지 않음)

#### `drop_keys(keys, batch_size=500)`

키 ID로 인덱스에서 하나 이상의 특정 항목을 제거합니다.

메모리 회수가 백그라운드 스레드에서 실행되도록 `DEL` 대신 `UNLINK`를 사용합니다. 이렇게 하면 많은 수의 키를 한 번에 삭제할 때(예: 범위를 지정한 `SemanticCache` 무효화) 메인 스레드가 차단되지 않습니다. 반환되는 개수는 변하지 않습니다.

큰 키 목록은 `batch_size` 단위의 청크로 연결 해제됩니다. Redis Cluster에서는 해시 슬롯에 걸친 청크가 `CROSSSLOT`을 발생시키지 않도록 키를 개별적으로 연결 해제합니다.

- **매개변수:**

    - **keys** (*Union* *[* *str* *,* *List* *[* *str* *]* *]*): 인덱스에서 제거할 하나 이상의 문서 ID입니다.
    - **batch_size** (*int*): 왕복당 연결 해제할 키의 수입니다.

- **반환값:**
    Redis에서 삭제된 레코드의 수입니다.
- **반환 타입:**
    int

!!! note "참고"

    키가 존재하지 않았거나 Redis Cluster에서 해당 `UNLINK`가 실패하면 반환된 개수가 요청한 키의 수보다 적을 수 있습니다. 클러스터의 키별 실패는 잘못된 키 하나가 배치를 중단시키지 않도록 예외를 발생시키지 않고 로그로 기록되며, 개수만으로는 두 경우를 구분할 수 없습니다. `str`로 전달된 단일 키는 배치로 처리되지 않으므로, 그 경우의 실패는 호출자에게 전파됩니다.

#### `exists()`

Redis에 인덱스가 존재하는지 확인합니다.

- **반환값:**
    인덱스가 존재하면 True, 그렇지 않으면 False입니다.
- **반환 타입:**
    bool
- **예외:**
    [**RedisSearchError**](exceptions.md#redissearcherror): 연결 실패나 권한 부족처럼 인덱스가 존재하지 않는 것 외의 이유로 확인이 실패한 경우. 원래 `redis-py` 예외는 `__cause__`에서 확인할 수 있습니다.

#### `expire_keys(keys, ttl)`

Redis에서 하나 이상의 특정 항목의 만료 시간을 설정합니다.

- **매개변수:**

    - **keys** (*Union* *[* *str* *,* *List* *[* *str* *]* *]*): 만료를 설정할 하나 이상의 항목 ID입니다.
    - **ttl** (*int*): 초 단위의 TTL(time-to-live)입니다.

- **반환 타입:**
    int | list[int]

#### `fetch(id)`

id로 Redis에서 객체를 가져옵니다.

id는 보통 고유 식별자이거나, (문서 id나 청크 id 같은) 도메인별 메타데이터 조합에서 파생됩니다.

- **매개변수:**
    **id** (*str*): Redis에 인덱싱된 특정 문서에 지정된 고유 식별자입니다.
- **반환값:**
    가져온 객체, 또는 해당 id로 객체가 존재하지 않으면 None입니다.
- **반환 타입:**
    Optional[Dict[str, Any]]

#### `classmethod from_dict(schema_dict, **kwargs)`

딕셔너리로 SearchIndex를 만듭니다.

- **매개변수:**
    **schema_dict** (*Dict* *[* *str* *,* *Any* *]*): 스키마가 들어 있는 딕셔너리입니다.
- **반환값:**
    RedisVL SearchIndex 객체입니다.
- **반환 타입:**
    [SearchIndex](#searchindex)

```python
from redisvl.index import SearchIndex

index = SearchIndex.from_dict({
    "index": {
        "name": "my-index",
        "prefix": "rvl",
        "storage_type": "hash",
    },
    "fields": [
        {"name": "doc-id", "type": "tag"}
    ]
}, redis_url="redis://localhost:6379")
```

#### `classmethod from_existing(name, redis_client=None, redis_url=None, **kwargs)`

인덱스 이름으로 Redis의 기존 검색 인덱스에서 초기화합니다.

- **매개변수:**

    - **name** (*str*): Redis에 있는 검색 인덱스의 이름입니다.
    - **redis_client** (*Optional* *[* *Redis* *]*): 인스턴스화된 redis 클라이언트입니다.
    - **redis_url** (*Optional* *[* *str* *]*): 연결할 Redis 서버의 URL입니다.
    - **owns_client** (*Optional* *[* *bool* *]* *,* *optional*): 인덱스가 클라이언트를 닫을지 여부입니다. 기본값은 이 메서드가 redis_url로 클라이언트를 만든 경우 True이고, 클라이언트를 직접 제공한 경우 False입니다.
    - **connection_kwargs** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): Redis 클라이언트 연결 인수로, 이 메서드가 `redis_url`로 클라이언트를 만들 때만 사용됩니다. 다른 키워드 인수도 같은 방식으로 처리됩니다.

- **예외:**
    **ValueError**: redis_url 또는 redis_client가 제공되지 않은 경우

#### `classmethod from_yaml(schema_path, **kwargs)`

YAML 스키마 파일로 SearchIndex를 만듭니다.

- **매개변수:**
    **schema_path** (*str*): YAML 스키마 파일의 경로입니다.
- **반환값:**
    RedisVL SearchIndex 객체입니다.
- **반환 타입:**
    [SearchIndex](#searchindex)

```python
from redisvl.index import SearchIndex

index = SearchIndex.from_yaml("schemas/schema.yaml", redis_url="redis://localhost:6379")
```

#### `info(name=None)`

인덱스에 대한 정보를 가져옵니다.

- **매개변수:**
    **name** (*str* *,* *optional*): 정보를 가져올 인덱스 이름입니다. 기본값은 None입니다.
- **반환값:**
    인덱스에 대한 정보가 들어 있는 딕셔너리입니다.
- **반환 타입:**
    dict

#### `invalidate_sql_schema_cache()`

이 인덱스의 캐싱된 sql-redis 실행기와 스키마 상태를 지웁니다.

- **반환 타입:**
    None

#### `key(id)`

인덱스 키 접두사(선택 사항)와 지정된 id를 조합하여 redis 키를 구성합니다.

id는 보통 고유 식별자이거나, (문서 id나 청크 id 같은) 도메인별 메타데이터 조합에서 파생됩니다.

- **매개변수:**
    **id** (*str*): Redis에 인덱싱된 특정 문서에 지정된 고유 식별자입니다.
- **반환값:**
    키 접두사와 값을 포함한 전체 Redis 키 문자열입니다.
- **반환 타입:**
    str

#### `listall()`

Redis 데이터베이스의 모든 검색 인덱스를 나열합니다.

- **반환값:**
    데이터베이스의 인덱스 목록입니다.
- **반환 타입:**
    List[str]

#### `load(data, id_field=None, keys=None, ttl=None, preprocess=None, batch_size=None)`

Redis 데이터베이스에 객체를 로드합니다. Redis에 로드된 키의 목록을 반환합니다.

RedisVL은 객체 키 구성, 배치 처리, 선택적 전처리 단계, 키의 선택적 만료(TTL 정책) 설정을 자동으로 처리합니다.

- **매개변수:**

    - **data** (*Iterable* *[* *Any* *]*): 저장할 객체의 이터러블입니다.
    - **id_field** (*Optional* *[* *str* *]* *,* *optional*): 각 객체에 대해 redis 키의 (접두사 뒤) id 부분으로 사용할 지정된 필드입니다. 기본값은 None입니다.
    - **keys** (*Optional* *[* *Iterable* *[* *str* *]* *]* *,* *optional*): 키의 선택적 이터러블입니다. 제공하는 경우 객체의 길이와 일치해야 합니다. 기본값은 None입니다.
    - **ttl** (*Optional* *[* *int* *]* *,* *optional*): 각 키의 초 단위 TTL입니다. 기본값은 None입니다.
    - **preprocess** (*Optional* *[* *Callable* *]* *,* *optional*): 저장하기 전에 객체를 전처리하는 함수입니다. 기본값은 None입니다.
    - **batch_size** (*Optional* *[* *int* *]* *,* *optional*): 단일 Redis 파이프라인 실행에서 쓸 객체의 수입니다. 기본값은 클래스의 기본 배치 크기입니다.

- **반환값:**
    Redis에 로드된 키의 목록입니다.
- **반환 타입:**
    List[str]
- **예외:**

    - [**SchemaValidationError**](exceptions.md#schemavalidationerror): validate_on_load가 활성화된 상태에서 유효성 검사가 실패한 경우
    - [**RedisVLError**](exceptions.md#redisvlerror): Redis에 데이터를 로드하는 중 오류가 발생한 경우

#### `paginate(query, page_size=30)`

인덱스에 대해 주어진 쿼리를 실행하고 결과를 페이지로 나눈 배치로 반환합니다.

이 메서드는 RedisVL 쿼리 인스턴스를 받아 결과의 페이지 매김을 가능하게 하며, 이후 제너레이터로 각 배치를 처리할 수 있습니다.

- **매개변수:**

    - **query** (*BaseQuery*): 실행할 검색 쿼리입니다.
    - **page_size** (*int* *,* *optional*): 각 배치에서 반환할 결과의 수입니다. 기본값은 30입니다.

- **생성값:**
    비어 있지 않은 `SearchResults` 배치를 생성하는 제너레이터입니다.
- **예외:**

    - **TypeError**: page_size 인수가 int 타입이 아닌 경우
    - **ValueError**: page_size 인수가 0보다 작거나 같은 경우

- **반환 타입:**
    *Generator*

```python
# Iterate over paginated search results in batches of 10
for result_batch in index.paginate(query, page_size=10):
    # Process each batch of results
    pass
```

!!! note "참고"

    page_size 매개변수는 각 결과 배치에 들어가는 항목의 수를 제어합니다. 성능 고려 사항과 예상되는 검색 결과의 양에 따라 이 값을 조정하세요.

!!! note "참고"

    안정적인 페이지 매김을 위해서는 쿼리에 **고유한** 필드에 대한 sort_by 절이 있어야 합니다. Redis는 정렬 없는 `LIMIT`가 비결정적이라고 문서화하고 있으므로, 그렇지 않으면 페이지에서 문서가 반복되거나 누락될 수 있습니다. 매우 깊은 페이지 매김은 서버 측의 `search-max-search-results`(기본값 1,000,000, 일부 관리형 등급에서는 10,000)로도 제한되며, 이를 넘으면 검색이 끝나는 대신 오류가 발생합니다.

!!! note "참고"

    생성된 배치에는 `page_size`보다 적은 문서가 들어 있을 수 있으며, 빈 배치는 생성되지 않습니다. Redis 8 이상에서는 검색이 실행되는 동안 데이터가 만료된 일치 문서를 건너뜁니다. 각 배치는 건너뛴 문서 수를 `dropped_count`(및 `complete`)로 보고하며, 여기에는 전체가 제외된 페이지에서 이어받은 건너뛴 수도 포함됩니다. 이 경우에도 페이지 매김은 결과 집합의 끝까지 실행됩니다.

#### `query(query)`

인덱스에서 쿼리를 실행합니다.

이 메서드는 BaseQuery, AggregationQuery 또는 HybridQuery 객체를 직접 받아 검색의 후처리를 담당합니다.

- **매개변수:**
    **query** (*Union* *[* *BaseQuery* *,* *AggregationQuery* *,* [*HybridQuery*](query.md#hybridquery) *]*): 실행할 쿼리입니다.
- **반환값:**
    검색 결과의 목록입니다.
- **반환 타입:**
    List[Result]

```python
from redisvl.query import VectorQuery

query = VectorQuery(
    vector=[0.16, -0.34, 0.98, 0.23],
    vector_field_name="embedding",
    num_results=3
)

results = index.query(query)
```

#### `search(query, query_params=None)`

인덱스에 대해 검색을 수행합니다.

쿼리에 인덱스 이름을 추가하고 쿼리와 그 매개변수를 redis-py의 `ft().search()`에 전달하는 검색 API의 래퍼입니다.

- **매개변수:**

    - **query** (*str* *|* *Query*): 실행할 쿼리 문자열 또는 redis-py `Query`입니다.
    - **query_params** (*dict* *[* *str* *,* *Any* *]* *|* *None*): 쿼리 벡터처럼 쿼리가 참조하는 매개변수의 값입니다. 기본값은 None입니다.

- **반환값:**
    모든 프로토콜에서 redis-py `Result`로 반환되는 검색 결과입니다.
- **반환 타입:**
    Result

#### `update_by_filter(filter_expression, values, *, batch_size=500, dry_run=False, allow_all=False, on_progress=None)`

필터 표현식과 일치하는 모든 문서에 `values`를 설정합니다.

이는 부분 업데이트이며, `values`에 없는 필드는 그대로 둡니다. 해시 인덱스에서는 필드를 `HSET`으로 씁니다. JSON 인덱스에서는 `JSON.MERGE`(RFC 7396)를 사용하여 문서 루트(`$`)에서 병합하므로, 중첩된 객체는 재귀적으로 병합되고, 배열은 통째로 교체되며, `None` 값은 해당 경로를 삭제합니다.

읽기 단계(`FT.AGGREGATE` 커서)는 쓰기를 시작하기 *전에* 끝까지 소진되며, 그동안 일치하는 모든 키를 메모리에 보관합니다. 둘을 번갈아 수행하면 끝나지 않습니다. RediSearch에는 제자리 업데이트가 없어 각 쓰기가 커서 앞쪽에 더 높은 새 문서 id를 추가하고, 커서가 그 문서를 다시 돌려주어 또 쓰게 되기 때문입니다. 따라서 메모리 사용량은 일치 개수에 비례합니다. 일치 집합이 매우 크면 필터를 좁혀 파티션으로 나누어 실행하세요(검색 및 인덱싱 개념 안내서의 "대량 삭제와 업데이트" 참고).

- **매개변수:**

    - **filter_expression** (*Union* *[* *str* *,* [*FilterExpression*](filter.md#filterexpression) *]*): 업데이트할 문서를 선택합니다. 원시 필터 문자열보다 이스케이프를 처리하는 빌더(`Tag`, `Num`…)를 사용하세요. **신뢰할 수 없는 입력을 문자열 연결로 필터에 넣지 마세요.** 여기서는 주입된 조건자가 데이터를 변경합니다.
    - **values** (*Dict* *[* *str* *,* *Any* *]*): 각 일치 문서에 설정할 필드/값 쌍입니다. ([load](#search-index-classes)와 달리) 값은 **스키마 유효성 검사 없이 그대로** 기록되므로, 호출자가 벡터/바이트를 미리 인코딩하고 숫자를 스키마가 기대하는 형식으로 맞춰야 합니다. JSON 인덱스에서 키는 스키마 필드 이름이 아니라 문서의 JSON **구조**와 일치해야 합니다. 중첩된 경로(예: `$.metadata.status`)에 인덱싱된 필드는 중첩된 형태(`{"metadata": {"status": ...}}`)로 전달해야 하며, 평면 필드 이름을 전달하면 잘못된 경로에 쓰고 인덱싱된 필드는 변경되지 않습니다. 정적 값만 지원됩니다(콜러블/표현식 변환 없음).
    - **batch_size** (*int*): 왕복당 업데이트할 문서의 수입니다.
    - **dry_run** (*bool*): True이면 아무것도 쓰지 않고 *업데이트될* 문서의 수를 보고합니다.
    - **allow_all** (*bool*): 모든 문서와 일치하는 필터로 실행하려면 True여야 합니다.
    - **on_progress** (*Optional* *[* *Callable* *[* *[* *int* *,* *int* *]* *,* *None* *]* *]*): 각 쓰기 배치 후에 `(processed, matched)`로 호출됩니다. 동기적으로 호출되며(코루틴을 전달하지 마세요), 여기서 예외를 발생시키면 실행이 중단됩니다.

- **반환값:**
    `matched`/`processed` 개수와 함께 `completed`(업데이트는 끝까지 실행되거나 예외를 발생시키므로 항상 True), `dry_run`입니다.
- **반환 타입:**
    [BulkResult](#bulkresult)

!!! note "참고"

    [drop_by_filter](#search-index-classes), [load](#search-index-classes)(키로 전체 문서를 검증하여 업서트).

!!! note "참고"

    이 작업은 일치하는 집합 전체에 대해 **원자적이지 않습니다**. 각 문서는 원자적으로 업데이트되지만(하나의 `HSET`/`JSON.MERGE`), 배치는 비트랜잭션 파이프라인을 사용하며 롤백 없이 점진적으로 적용되므로, 실행 중에 충돌이나 연결 오류가 발생하면 일부 문서는 업데이트되고 나머지는 업데이트되지 않을 수 있습니다. 업데이트는 고정된 필드 집합이므로 멱등적입니다. 실패 후 같은 호출을 다시 실행하면 의도한 상태로 수렴합니다.

키는 쓰기 전에 확인되므로 그 사이에 다른 클라이언트가 문서를 삭제할 수 있습니다. 각 쓰기는 키가 여전히 존재하는지를 조건으로 하므로(원자적으로 적용됨), 그러한 문서는 부분 문서로 **다시 만들어지지 않고 건너뛰며**, 단지 `processed`에 집계되지 않습니다. 따라서 `processed`는 실제로 기록된 문서를 반영하며, 동시 삭제가 있으면 `matched`보다 작을 수 있습니다.

`processed`는 **서로 다른** 문서를 셉니다. 확인 커서가 한 문서를 둘 이상의 페이지에 내보낼 수 있더라도 문서는 *최대* 한 번만 기록되지만, *최소* 한 번이라는 보장은 없습니다. 초기 집계 후 일치 집합이 늘어나면 `matched`를 초과할 수 있고, 동시 삭제 때문이거나 커서 자체가 일치한 것보다 적은 행을 반환하여(Redis는 이것이 가능하다고 문서화함) 그보다 적을 수도 있습니다. 따라서 `processed`가 적다는 사실은 특정 원인의 증거가 되지 않습니다.

#### `property client: Redis | RedisCluster | None`

기반 redis-py 클라이언트 객체입니다.

#### `property key_separator: str`

Redis 키를 만들 때 정의된 접두사와 키 값 사이에 넣는 선택적 구분자입니다.

#### `property name: str`

Redis 검색 인덱스의 이름입니다.

#### `property prefix: str`

Redis 키를 만드는 데 사용하는 키 접두사입니다.

접두사가 여러 개인 인덱스에서는 첫 번째 접두사를 반환합니다.

#### `property prefixes: list[str]`

이 인덱스에 구성된 모든 키 접두사입니다.

#### `property storage_type: StorageType`

검색 인덱스의 기반 저장소 타입으로, hash 또는 json입니다.

<a id="asyncsearchindex-api"></a>

## AsyncSearchIndex

### `class AsyncSearchIndex(schema, *, redis_url=None, redis_client=None, connection_kwargs=None, validate_on_load=False, owns_client=None, **kwargs)`

비동기 모드에서 Redis를 벡터 데이터베이스로 사용하기 위한 검색 인덱스 클래스입니다.

AsyncSearchIndex는 Redis 데이터베이스에 대한 참조와, 여러 설정과 필드 구성을 설명하는 IndexSchema(YAML 경로 또는 딕셔너리 객체)로 인스턴스화합니다.

```python
from redisvl.index import AsyncSearchIndex

# initialize the index object with schema from file
index = AsyncSearchIndex.from_yaml(
    "schemas/schema.yaml",
    redis_url="redis://localhost:6379",
    validate_on_load=True
)

# create the index
await index.create(overwrite=True, drop=False)

# data is an iterable of dictionaries
await index.load(data)

# delete index and data
await index.delete(drop=True)
```

직접 구성한 클라이언트를 사용하려면 `redis_client`를 전달하세요. 인덱스는 연결이 끊기거나 가비지 컬렉션될 때 이러한 클라이언트를 열린 상태로 둡니다. 그 책임을 넘기려면 `owns_client=True`를 전달하세요.

```python
from redis.asyncio import Redis
from redisvl.index import AsyncSearchIndex

client = Redis.from_url("redis://localhost:6379", socket_timeout=5)
index = AsyncSearchIndex.from_yaml("schemas/schema.yaml", redis_client=client)
```

스키마로 RedisVL 비동기 검색 인덱스를 초기화합니다.

- **매개변수:**

    - **schema** ([*IndexSchema*](schema.md#indexschema)): 인덱스 스키마 객체입니다.
    - **redis_url** (*Optional* *[* *str* *]* *,* *optional*): 연결할 Redis 서버의 URL입니다.
    - **redis_client** (*Optional* *[* *AsyncRedis* *]*): 인스턴스화된 redis 클라이언트입니다.
    - **connection_kwargs** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): Redis 클라이언트 연결 인수입니다.
    - **validate_on_load** (*bool* *,* *optional*): 로드할 때 데이터를 스키마와 비교하여 검증할지 여부입니다. 기본값은 False입니다.
    - **owns_client** (*Optional* *[* *bool* *]* *,* *optional*): 인덱스의 연결이 끊기거나 가비지 컬렉션될 때 인덱스가 Redis 클라이언트를 닫을지 여부입니다. 기본값은 None이며, 이는 인덱스가 클라이언트를 직접 만든 경우에만 소유한다는 의미입니다. 직접 만든 클라이언트를 넘기려면 True를, 그렇지 않으면 인덱스가 닫을 클라이언트를 유지하려면 False를 전달하세요. False인 경우 클라이언트를 닫는 것은 사용자의 책임입니다.

- **예외:**

    - **ValueError**: `schema`가 IndexSchema가 아닌 경우
    - **TypeError**: `redis_client`의 종류가 잘못되었거나 더 이상 존재하지 않는 키워드가 전달된 경우. `connection_args`와 `redis_kwargs`는 이제 모두 `connection_kwargs`입니다.

#### `async aggregate(*args, **kwargs)`

인덱스에 대해 집계 작업을 수행합니다.

쿼리에 인덱스 이름을 추가하고 나머지 인수를 redis-py의 ft().aggregate() 메서드에 전달하는 집계 API의 래퍼입니다.

- **반환값:**
    원시 Redis 집계 결과입니다.
- **반환 타입:**
    Result

#### `async batch_query(queries, batch_size=10)`

쿼리 배치를 비동기적으로 실행하고 결과를 처리합니다.

- **매개변수:**

    - **queries** (*list* *[* *BaseQuery* *]*)
    - **batch_size** (*int*)

- **반환 타입:**
    list[list[dict[str, *Any*]]]

#### `async batch_search(queries, batch_size=10)`

검색 쿼리 배치를 비동기적으로 실행합니다.

이 메서드는 검색 쿼리 목록을 받아 배치로 실행하여 여러 쿼리를 다룰 때의 성능을 개선합니다.

참고: 클러스터 사용자는 교차 슬롯 작업을 피하기 위해 쿼리에 해시 태그를 넣어야 할 수 있습니다.

- **매개변수:**

    - **queries** (*List* *[* *SearchParams* *]*): 실행할 검색 쿼리의 목록입니다. 각 쿼리는 문자열이거나 (query, params) 튜플일 수 있습니다.
    - **batch_size** (*int* *,* *optional*): 각 배치에서 실행할 쿼리의 수입니다. 기본값은 10입니다.

- **반환값:**
    각 쿼리에 해당하는 검색 결과의 목록입니다.
- **반환 타입:**
    List[Result]

```python
queries = [
    "hello world",
    ("goodbye world", {"num_results": 5}),
]

results = await index.batch_search(queries)
```

#### `async clear()`

인덱스와 연결된 Redis의 모든 키를 지우되, 인덱스는 이후의 삽입이나 업데이트에 사용할 수 있도록 그대로 둡니다.

참고: 이 메서드에는 Redis Cluster를 위한 별도의 동작이 필요합니다. 여기서는 지우는 키의 제어권을 사용자에게 쉽게 넘겨 해시 태그에 따라 분리하게 할 수 없기 때문입니다.

정리 작업의 주의 사항은 [clear](#clear)를 참고하세요. 여기에도 똑같이 적용됩니다.

- **반환값:**
    Redis에서 삭제된 레코드의 수입니다.
- **반환 타입:**
    int

#### `async create(overwrite=False, drop=False)`

현재 스키마와 프로퍼티로 Redis에 인덱스를 비동기적으로 만듭니다.

- **매개변수:**

    - **overwrite** (*bool* *,* *optional*): 인덱스가 이미 존재하는 경우 덮어쓸지 여부입니다. 기본값은 False입니다.
    - **drop** (*bool* *,* *optional*): 덮어쓰는 경우 인덱스와 연결된 모든 키를 삭제할지 여부입니다. 기본값은 False입니다.

- **예외:**

    - **RuntimeError**: 인덱스가 이미 존재하고 ‘overwrite’가 False인 경우
    - **ValueError**: 인덱스에 정의된 필드가 없는 경우

- **반환 타입:**
    None

```python
# create an index in Redis; only if one does not exist with given name
await index.create()

# overwrite an index in Redis without dropping associated data
await index.create(overwrite=True)

# overwrite an index in Redis; drop associated data (clean slate)
await index.create(overwrite=True, drop=True)
```

#### `async delete(drop=True)`

검색 인덱스를 삭제합니다.

`FT.DROPINDEX`는 인덱스 별칭을 확인하므로, 이 스키마의 이름이 별칭이면 그 별칭이 가리키는 인덱스가 대신 삭제되며, `drop`이 True이면 문서도 함께 삭제됩니다. [exists](#exists)는 [create](#search-index-classes)가 이 경로로 가지 않도록 별칭을 존재하지 않는 것으로 보고합니다.

- **매개변수:**
    **drop** (*bool* *,* *optional*): 인덱스의 문서를 삭제합니다. 기본값은 True입니다.
- **예외:**
    [**RedisSearchError**](exceptions.md#redissearcherror): 인덱스가 존재하지 않는 경우처럼 인덱스를 삭제할 수 없는 경우. 원래 `redis-py` 예외는 `__cause__`에서 확인할 수 있습니다.

#### `async disconnect()`

이 인덱스가 Redis 클라이언트를 소유하는 경우 클라이언트를 닫습니다.

캐싱된 SQL 스키마를 항상 무효화합니다. 인덱스가 클라이언트를 소유하지 않으면(`owns_client` 참고) 클라이언트는 열린 상태로 남고 인덱스를 계속 사용할 수 있습니다.

#### `disconnect_sync()`

동기 코드에서 소유한 Redis 클라이언트를 닫습니다.

`__del__`이나 종료 훅처럼 이벤트 루프 밖에 있는 호출자를 위한 것입니다. [disconnect](#disconnect)와 똑같이 `owns_client`를 따릅니다.

루프가 이미 실행 중이면 그 안에서 닫기를 await할 수 없으므로 아무것도 하지 않습니다. 그 경우에는 [disconnect](#disconnect)를 사용하세요.

#### `async drop_by_filter(filter_expression, *, batch_size=500, dry_run=False, allow_all=False, on_progress=None)`

필터 표현식과 일치하는 모든 문서를 삭제합니다(비동기).

전체 동작은 [drop_by_filter](#search-index-classes)를 참고하세요.

- **매개변수:**

    - **filter_expression** (*str* *|* [*FilterExpression*](filter.md#filterexpression))
    - **batch_size** (*int*)
    - **dry_run** (*bool*)
    - **allow_all** (*bool*)
    - **on_progress** (*Callable* *[* *[* *int* *,* *int* *]* *,* *None* *]* *|* *None*)

- **반환 타입:**
    [BulkResult](#bulkresult)

#### `async drop_documents(ids, batch_size=500)`

문서 ID로 인덱스에서 문서를 제거합니다.

이 메서드는 인덱스의 키 접두사와 구분자 구성을 적용하여 문서 ID를 Redis 키로 자동 변환합니다.

참고: 클러스터 사용자는 문서 ID에 해시 태그를 넣어야 하며, 한 번에 단일 해시 태그의 문서로만 이 메서드를 호출해야 합니다.

- **매개변수:**

    - **ids** (*Union* *[* *str* *,* *List* *[* *str* *]* *]*): 인덱스에서 제거할 하나 이상의 문서 ID입니다.
    - **batch_size** (*int*): 왕복당 삭제할 문서의 수입니다(독립 실행형 Redis만 해당하며, 클러스터는 공유 해시 태그 검사 후 단일 호출로 삭제함).

- **반환값:**
    Redis에서 삭제된 문서의 수입니다.
- **반환 타입:**
    int
- **예외:**
    **ValueError**: Redis Cluster에서 확인된 키가 모두 같은 해시 태그를 공유하지 않는 경우(교차 슬롯 `DELETE`는 허용되지 않음)

#### `async drop_keys(keys, batch_size=500)`

키 ID로 인덱스에서 하나 이상의 특정 항목을 제거합니다.

메모리 회수가 백그라운드 스레드에서 실행되도록 `DEL` 대신 `UNLINK`를 사용합니다. 이렇게 하면 많은 수의 키를 한 번에 삭제할 때(예: 범위를 지정한 `SemanticCache` 무효화) 메인 스레드가 차단되지 않습니다. 반환되는 개수는 변하지 않습니다.

큰 키 목록은 `batch_size` 단위의 청크로 연결 해제됩니다. Redis Cluster에서는 해시 슬롯에 걸친 청크가 `CROSSSLOT`을 발생시키지 않도록 키를 개별적으로 연결 해제합니다.

- **매개변수:**

    - **keys** (*Union* *[* *str* *,* *List* *[* *str* *]* *]*): 인덱스에서 제거할 하나 이상의 문서 ID입니다.
    - **batch_size** (*int*): 왕복당 연결 해제할 키의 수입니다.

- **반환값:**
    Redis에서 삭제된 레코드의 수입니다.
- **반환 타입:**
    int

!!! note "참고"

    키가 존재하지 않았거나 Redis Cluster에서 해당 `UNLINK`가 실패하면 반환된 개수가 요청한 키의 수보다 적을 수 있습니다. 클러스터의 키별 실패는 잘못된 키 하나가 배치를 중단시키지 않도록 예외를 발생시키지 않고 로그로 기록되며, 개수만으로는 두 경우를 구분할 수 없습니다. `str`로 전달된 단일 키는 배치로 처리되지 않으므로, 그 경우의 실패는 호출자에게 전파됩니다.

#### `async exists()`

Redis에 인덱스가 존재하는지 확인합니다.

- **반환값:**
    인덱스가 존재하면 True, 그렇지 않으면 False입니다.
- **반환 타입:**
    bool
- **예외:**
    [**RedisSearchError**](exceptions.md#redissearcherror): 연결 실패나 권한 부족처럼 인덱스가 존재하지 않는 것 외의 이유로 확인이 실패한 경우. 원래 `redis-py` 예외는 `__cause__`에서 확인할 수 있습니다.

#### `async expire_keys(keys, ttl)`

Redis에서 하나 이상의 특정 항목의 만료 시간을 설정합니다.

- **매개변수:**

    - **keys** (*Union* *[* *str* *,* *List* *[* *str* *]* *]*): 만료를 설정할 하나 이상의 항목 ID입니다.
    - **ttl** (*int*): 초 단위의 TTL(time-to-live)입니다.

- **반환 타입:**
    int | list[int]

#### `async fetch(id)`

id로 Redis에서 객체를 비동기적으로 가져옵니다. id는 보통 고유 식별자이거나, (문서 id나 청크 id 같은) 도메인별 메타데이터 조합에서 파생됩니다.

- **매개변수:**
    **id** (*str*): Redis에 인덱싱된 특정 문서에 지정된 고유 식별자입니다.
- **반환값:**
    가져온 객체, 또는 해당 id로 객체가 존재하지 않으면 None입니다.
- **반환 타입:**
    Optional[Dict[str, Any]]

#### `classmethod from_dict(schema_dict, **kwargs)`

딕셔너리로 SearchIndex를 만듭니다.

- **매개변수:**
    **schema_dict** (*Dict* *[* *str* *,* *Any* *]*): 스키마가 들어 있는 딕셔너리입니다.
- **반환값:**
    RedisVL SearchIndex 객체입니다.
- **반환 타입:**
    [SearchIndex](#searchindex)

```python
from redisvl.index import SearchIndex

index = SearchIndex.from_dict({
    "index": {
        "name": "my-index",
        "prefix": "rvl",
        "storage_type": "hash",
    },
    "fields": [
        {"name": "doc-id", "type": "tag"}
    ]
}, redis_url="redis://localhost:6379")
```

#### `async classmethod* from_existing(name, redis_client=None, redis_url=None, **kwargs)`

인덱스 이름으로 Redis의 기존 검색 인덱스에서 초기화합니다.

- **매개변수:**

    - **name** (*str*): Redis에 있는 검색 인덱스의 이름입니다.
    - **redis_client** (*Optional* *[* *Redis* *]*): 인스턴스화된 redis 클라이언트입니다.
    - **redis_url** (*Optional* *[* *str* *]*): 연결할 Redis 서버의 URL입니다.
    - **owns_client** (*Optional* *[* *bool* *]* *,* *optional*): 인덱스가 클라이언트를 닫을지 여부입니다. 기본값은 이 메서드가 redis_url로 클라이언트를 만든 경우 True이고, 클라이언트를 직접 제공한 경우 False입니다.
    - **connection_kwargs** (*Optional* *[* *Dict* *[* *str* *,* *Any* *]* *]*): Redis 클라이언트 연결 인수로, 이 메서드가 `redis_url`로 클라이언트를 만들 때만 사용됩니다. 다른 키워드 인수도 같은 방식으로 처리됩니다.

#### `classmethod from_yaml(schema_path, **kwargs)`

YAML 스키마 파일로 SearchIndex를 만듭니다.

- **매개변수:**
    **schema_path** (*str*): YAML 스키마 파일의 경로입니다.
- **반환값:**
    RedisVL SearchIndex 객체입니다.
- **반환 타입:**
    [SearchIndex](#searchindex)

```python
from redisvl.index import SearchIndex

index = SearchIndex.from_yaml("schemas/schema.yaml", redis_url="redis://localhost:6379")
```

#### `async info(name=None)`

인덱스에 대한 정보를 가져옵니다.

- **매개변수:**
    **name** (*str* *,* *optional*): 정보를 가져올 인덱스 이름입니다. 기본값은 None입니다.
- **반환값:**
    인덱스에 대한 정보가 들어 있는 딕셔너리입니다.
- **반환 타입:**
    dict

#### `invalidate_sql_schema_cache()`

이 인덱스의 캐싱된 sql-redis 실행기와 스키마 상태를 지웁니다.

- **반환 타입:**
    None

#### `key(id)`

인덱스 키 접두사(선택 사항)와 지정된 id를 조합하여 redis 키를 구성합니다.

id는 보통 고유 식별자이거나, (문서 id나 청크 id 같은) 도메인별 메타데이터 조합에서 파생됩니다.

- **매개변수:**
    **id** (*str*): Redis에 인덱싱된 특정 문서에 지정된 고유 식별자입니다.
- **반환값:**
    키 접두사와 값을 포함한 전체 Redis 키 문자열입니다.
- **반환 타입:**
    str

#### `async listall()`

Redis 데이터베이스의 모든 검색 인덱스를 나열합니다.

- **반환값:**
    데이터베이스의 인덱스 목록입니다.
- **반환 타입:**
    List[str]

#### `load(data, id_field=None, keys=None, ttl=None, preprocess=None, concurrency=None, batch_size=None)`

Redis에 객체를 비동기적으로 로드합니다. Redis에 로드된 키의 목록을 반환합니다.

RedisVL은 객체 키 구성, 배치 처리, 선택적 전처리 단계, 키의 선택적 만료(TTL 정책) 설정을 자동으로 처리합니다.

- **매개변수:**

    - **data** (*Iterable* *[* *Any* *]*): 저장할 객체의 이터러블입니다.
    - **id_field** (*Optional* *[* *str* *]* *,* *optional*): 각 객체에 대해 redis 키의 (접두사 뒤) id 부분으로 사용할 지정된 필드입니다. 기본값은 None입니다.
    - **keys** (*Optional* *[* *Iterable* *[* *str* *]* *]* *,* *optional*): 키의 선택적 이터러블입니다. 제공하는 경우 객체의 길이와 일치해야 합니다. 기본값은 None입니다.
    - **ttl** (*Optional* *[* *int* *]* *,* *optional*): 각 키의 초 단위 TTL입니다. 기본값은 None입니다.
    - **preprocess** (*Optional* *[* *Callable* *]* *,* *optional*): 저장하기 전에 객체를 전처리하는 함수입니다. 기본값은 None입니다.
    - **batch_size** (*Optional* *[* *int* *]* *,* *optional*): 단일 Redis 파이프라인 실행에서 쓸 객체의 수입니다. 기본값은 클래스의 기본 배치 크기입니다.
    - **concurrency** (*int* *|* *None*)

- **반환값:**
    Redis에 로드된 키의 목록입니다.
- **반환 타입:**
    List[str]
- **예외:**

    - [**SchemaValidationError**](exceptions.md#schemavalidationerror): validate_on_load가 활성화된 상태에서 유효성 검사가 실패한 경우
    - [**RedisVLError**](exceptions.md#redisvlerror): Redis에 데이터를 로드하는 중 오류가 발생한 경우

```python
data = [{"test": "foo"}, {"test": "bar"}]

# simple case
keys = await index.load(data)

# set 360 second ttl policy on data
keys = await index.load(data, ttl=360)

# load data with predefined keys
keys = await index.load(data, keys=["rvl:foo", "rvl:bar"])

# load data with preprocessing step
def add_field(d):
    d["new_field"] = 123
    return d
keys = await index.load(data, preprocess=add_field)
```

#### `async paginate(query, page_size=30)`

인덱스에 대해 주어진 쿼리를 실행하고 결과를 페이지로 나눈 배치로 반환합니다.

이 메서드는 RedisVL 쿼리 인스턴스를 받아 결과의 비동기 페이지 매김을 가능하게 하며, 이후 제너레이터로 각 배치를 처리할 수 있습니다.

- **매개변수:**

    - **query** (*BaseQuery*): 실행할 검색 쿼리입니다.
    - **page_size** (*int* *,* *optional*): 각 배치에서 반환할 결과의 수입니다. 기본값은 30입니다.

- **생성값:**
    비어 있지 않은 `SearchResults` 배치를 생성하는 비동기 제너레이터입니다.
- **예외:**

    - **TypeError**: page_size 인수가 int 타입이 아닌 경우
    - **ValueError**: page_size 인수가 0보다 작거나 같은 경우

- **반환 타입:**
    *AsyncGenerator*

```python
# Iterate over paginated search results in batches of 10
async for result_batch in index.paginate(query, page_size=10):
    # Process each batch of results
    pass
```

!!! note "참고"

    page_size 매개변수는 각 결과 배치에 들어가는 항목의 수를 제어합니다. 성능 고려 사항과 예상되는 검색 결과의 양에 따라 이 값을 조정하세요.

!!! note "참고"

    안정적인 페이지 매김을 위해서는 쿼리에 **고유한** 필드에 대한 sort_by 절이 있어야 합니다. Redis는 정렬 없는 `LIMIT`가 비결정적이라고 문서화하고 있으므로, 그렇지 않으면 페이지에서 문서가 반복되거나 누락될 수 있습니다. 매우 깊은 페이지 매김은 서버 측의 `search-max-search-results`(기본값 1,000,000, 일부 관리형 등급에서는 10,000)로도 제한되며, 이를 넘으면 검색이 끝나는 대신 오류가 발생합니다.

!!! note "참고"

    생성된 배치에는 `page_size`보다 적은 문서가 들어 있을 수 있으며, 빈 배치는 생성되지 않습니다. Redis 8 이상에서는 검색이 실행되는 동안 데이터가 만료된 일치 문서를 건너뜁니다. 각 배치는 건너뛴 문서 수를 `dropped_count`(및 `complete`)로 보고하며, 여기에는 전체가 제외된 페이지에서 이어받은 건너뛴 수도 포함됩니다. 이 경우에도 페이지 매김은 결과 집합의 끝까지 실행됩니다.

#### `async query(query)`

인덱스에서 쿼리를 비동기적으로 실행합니다.

이 메서드는 BaseQuery, AggregationQuery, HybridQuery 또는 SQLQuery 객체를 직접 받아 검색을 실행하고 검색의 후처리를 담당합니다.

- **매개변수:**
    **query** (*Union* *[* *BaseQuery* *,* *AggregationQuery* *,* [*HybridQuery*](query.md#hybridquery) *,* [*SQLQuery*](query.md#sqlquery) *]*): 실행할 쿼리입니다.
- **반환값:**
    검색 결과의 목록입니다.
- **반환 타입:**
    List[Result]

```python
from redisvl.query import VectorQuery

query = VectorQuery(
    vector=[0.16, -0.34, 0.98, 0.23],
    vector_field_name="embedding",
    num_results=3
)

results = await index.query(query)
```

#### `async search(query, query_params=None)`

인덱스에 대해 비동기 검색을 수행합니다.

쿼리에 인덱스 이름을 추가하고 쿼리와 그 매개변수를 redis-py의 `ft().search()`에 전달하는 검색 API의 래퍼입니다.

- **매개변수:**

    - **query** (*str* *|* *Query*): 실행할 쿼리 문자열 또는 redis-py `Query`입니다.
    - **query_params** (*dict* *[* *str* *,* *Any* *]* *|* *None*): 쿼리 벡터처럼 쿼리가 참조하는 매개변수의 값입니다. 기본값은 None입니다.

- **반환값:**
    모든 프로토콜에서 redis-py `Result`로 반환되는 검색 결과입니다.
- **반환 타입:**
    Result

#### `async update_by_filter(filter_expression, values, *, batch_size=500, dry_run=False, allow_all=False, on_progress=None)`

필터 표현식과 일치하는 모든 문서에 `values`를 설정합니다(비동기).

전체 동작은 [update_by_filter](#search-index-classes)를 참고하세요.

- **매개변수:**

    - **filter_expression** (*str* *|* [*FilterExpression*](filter.md#filterexpression))
    - **values** (*dict* *[* *str* *,* *Any* *]*)
    - **batch_size** (*int*)
    - **dry_run** (*bool*)
    - **allow_all** (*bool*)
    - **on_progress** (*Callable* *[* *[* *int* *,* *int* *]* *,* *None* *]* *|* *None*)

- **반환 타입:**
    [BulkResult](#bulkresult)

#### `property client: Redis | RedisCluster | None`

기반 redis-py 클라이언트 객체입니다.

#### `property key_separator: str`

Redis 키를 만들 때 정의된 접두사와 키 값 사이에 넣는 선택적 구분자입니다.

#### `property name: str`

Redis 검색 인덱스의 이름입니다.

#### `property prefix: str`

Redis 키를 만드는 데 사용하는 키 접두사입니다.

접두사가 여러 개인 인덱스에서는 첫 번째 접두사를 반환합니다.

#### `property prefixes: list[str]`

이 인덱스에 구성된 모든 키 접두사입니다.

#### `property storage_type: StorageType`

검색 인덱스의 기반 저장소 타입으로, hash 또는 json입니다.

<a id="searchresults-api"></a>

## SearchResults

### `class SearchResults(iterable=(), dropped_count=0)`

결과의 완전성도 보고하는 결과 문서의 리스트입니다.

이 클래스는 그대로 대체할 수 있는 `list`입니다. 순회, 인덱싱, `len()`, 그 밖의 모든 리스트 연산이 이전과 똑같이 동작하므로 기존 호출자는 변경할 필요가 없습니다. 추가로 다음을 담고 있습니다.

- `dropped_count`: 필드 페이로드가 누락된 채 돌아와(Redis 8.8 이상의 백그라운드 검색 TTL/만료 경합) 건너뛴 일치 문서의 수입니다. 정상적인 경우에는 `0`입니다.
- `complete`: `dropped_count > 0`이면 `False`입니다. 즉, 서버가 보고했지만 실제로 가져올 수 없었던 일치 항목이 결과 집합에서 하나 이상 누락되었을 수 있습니다.

감사/규정 준수 쿼리, 평가 하네스, 제어 흐름을 결정하는 에이전트처럼 완전성 보장이 필요한 호출자는 이 값을 살펴보고 부분 결과를 감지하여 대응할 수 있습니다(예: 재시도, `CountQuery`와 대조, 후속 답변에 불완전하다고 표시). 그 밖의 호출자는 무시해도 됩니다. 새 리스트를 반환하는 연산(슬라이싱, `sorted()`, 연결)은 이 메타데이터가 없는 일반 `list`를 만든다는 점에 유의하세요.

- **매개변수:**

    - **iterable** (*Any*)
    - **dropped_count** (*int*)

#### `property complete: bool`

이 결과 집합에서 제외된 일치 문서가 없으면 True입니다.

<a id="bulkresult-api"></a>

## BulkResult

### `class BulkResult(matched, processed, completed=True, dry_run=False)`

대량 작업([drop_by_filter](#search-index-classes) / [update_by_filter](#search-index-classes))의 결과입니다.

대량 작업은 일치하는 집합 전체에 대해 원자적이지 않으므로, 결과는 일치한 문서 수와 실제로 처리한 문서 수, 그리고 실행이 끝까지 완료되었는지를 구분합니다. 필드를 명시적으로 읽으세요(`result.processed` / `result.matched` / `result.completed`).

- **매개변수:**

    - **matched** (*int*)
    - **processed** (*int*)
    - **completed** (*bool*)
    - **dry_run** (*bool*)

#### `matched`

실행이 시작될 때 필터와 일치한 문서 수입니다.

- **타입:** int

#### `processed`

실제로 삭제/업데이트된 문서 수입니다(`dry_run`에서는 *처리될* 문서 수).

- **타입:** int

#### `completed`

실행이 일찍 멈춘 경우 False입니다. 동시 삽입이 많은 상황에서 삭제가 폭주 방지 장치에 걸렸거나, 삭제 배치가 두 번 연속 아무것도 제거하지 못한 경우입니다(키 삭제에 실패했거나 키가 이미 사라진 문서를 인덱스가 나열하는 경우). 완료하려면 다시 실행하세요. 두 번째 경우는 저절로 해결되지 않으므로 먼저 로그로 기록된 경고를 확인하세요.

- **타입:** bool

#### `dry_run`

미리 보기였고 아무것도 변경되지 않은 경우 True입니다.

- **타입:** bool
