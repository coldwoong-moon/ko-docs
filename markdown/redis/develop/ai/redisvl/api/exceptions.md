<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/exceptions/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 예외

RedisVL은 사용자 정의 예외를 `redisvl.exceptions`에 정의합니다. 이 예외는 모두 [RedisVLError](#redisvlerror)를 상속하므로, 핵심 인덱스 API와 쿼리 API가 스스로 발생시키는 모든 오류를 처리하려면 이 하나의 기본 클래스만 잡으면 됩니다. 예를 들어 스키마 유효성 검사 실패에 Redis 연결 문제와 다르게 대응하고 싶을 때는 더 구체적인 서브클래스를 잡으세요. (MCP 통합은 자체 `redisvl.mcp.errors.RedisVLMCPError`를 정의하며, 이는 이 계층 구조에 속하지 않습니다.)

```text
Exception
└── RedisVLError
    ├── RedisSearchError
    ├── SchemaValidationError
    ├── QueryValidationError
    ├── PartialDeletionError
    └── RedisModuleVersionError
```

!!! note "참고"

    `redis.exceptions.ConnectionError`처럼 기반 `redis-py` 클라이언트가 발생시키는 예외는 이 계층 구조에 속하지 않습니다. RedisVL이 사용자를 대신해 인덱스나 검색 작업을 수행하는 곳에서는 이러한 오류를 [RedisSearchError](#redissearcherror)로 감싸고 원래 예외를 연결하므로, 근본 원인을 `__cause__`에서 계속 확인할 수 있습니다. 생성자와 인수의 유효성 검사는 대신 표준 Python 예외를 발생시킵니다. 예를 들어 `VectorQuery(..., ef_runtime=-1)`은 쿼리 실행을 감싼 `try` 블록에 들어가기 전인 생성 시점에 `ValueError`를 발생시킵니다.

!!! note "참고"

    일부 실패는 예외를 발생시키지 않고 로그로 기록됩니다. Redis Cluster에서 `drop_keys()`, `drop_by_filter()`, `clear()`는 키를 하나씩 제거하며, 연결할 수 없는 슬롯 하나가 배치를 중단시키지 않도록 키별 실패를 로그로 기록합니다. 이 경우 잡을 예외가 없으므로 반환된 개수를 확인하거나, 대량 작업에서는 `BulkResult.completed`를 확인하세요. 라우트 구성을 저장하는 `SemanticRouter`처럼 키 공간의 자체 사본을 유지하는 호출자는 예외입니다. 이러한 호출자는 그 사본을 조정한 다음 [PartialDeletionError](#partialdeletionerror)를 발생시켜 부분 삭제가 눈에 띄지 않고 지나가지 않도록 합니다.

## 각 오류가 발생하는 경우

| 예외 | 발생하는 경우 | 일반적인 진입점 |
|---|---|---|
| [SchemaValidationError](#schemavalidationerror) | 객체가 인덱스 스키마와 일치하지 않습니다. 인덱스를<br/>`validate_on_load=True`로 만든 경우에만 발생합니다. | `load()` |
| [QueryValidationError](#queryvalidationerror) | 쿼리가 대상 인덱스에 유효하지 않습니다. 예를 들어 `flat` 알고리즘을 사용하는<br/>벡터 필드에 `ef_runtime`을 설정한 경우입니다. | `query()` |
| [RedisSearchError](#redissearcherror) | Redis 자체가 반환한 오류를 포함하여 인덱스나 검색 작업이<br/>실패합니다. | `create()`, `exists()`, `delete()`, `search()`, `aggregate()` |
| [PartialDeletionError](#partialdeletionerror) | 일부 키를 Redis에서 제거하지 못했으며, 호출자가 키에 대한 자체<br/>기록을 유지합니다. RedisVL은 먼저 그 기록을 조정하고 저장하므로,<br/>재시도는 정확히 남은 것을 대상으로 합니다. 사실상 클러스터에서만 발생합니다. | `SemanticRouter.remove_route()`,<br/>`SemanticRouter.delete_route_references()` |
| [RedisModuleVersionError](#redismoduleversionerror) | 연결된 Redis 또는 Redis Search 버전이 `svs-vamana` 벡터 필드처럼<br/>요청한 기능을 지원하지 않습니다. | `create()` |
| [RedisVLError](#redisvlerror) | 더 구체적인 오류에 해당하지 않는 이유로 로드 작업이 실패합니다.<br/>위에 있는 모든 것의 기본 클래스이기도 합니다. | `load()` |

위의 모든 내용은 [`SearchIndex`](https://redis.io/docs/latest/develop/ai/redisvl/api/searchindex/#searchindex)와 [`AsyncSearchIndex`](https://redis.io/docs/latest/develop/ai/redisvl/api/searchindex/#asyncsearchindex)에 똑같이 적용됩니다.

## 오류 처리하기

### `Validating data on load`

스키마 유효성 검사는 기본적으로 꺼져 있습니다. `validate_on_load=True`를 전달하면 RedisVL이 객체를 쓰기 전에 각 객체를 인덱스 스키마와 비교하여 확인하고, 일치하지 않는 첫 번째 객체에서 [SchemaValidationError](#schemavalidationerror)를 발생시킵니다.

```python
from redisvl.index import SearchIndex
from redisvl.exceptions import SchemaValidationError

index = SearchIndex.from_yaml(
    "schema.yaml",
    redis_url="redis://localhost:6379",
    validate_on_load=True,
)

try:
    index.load(data)
except SchemaValidationError as e:
    # The message identifies the offending object by its position in the
    # input and describes which field failed and why.
    print(f"Invalid record: {e}")
```

오류 메시지는 전달한 배치 안에서 객체의 인덱스를 보고하므로, 대규모 로드 도중에 실패하더라도 특정 레코드를 가리킵니다.

### `Handling query failures`

[QueryValidationError](#queryvalidationerror)는 이 인덱스에서 실행할 수 없는 쿼리를 나타냅니다. 일시적인 오류가 아니라 프로그래밍 오류이므로, 보통 재시도하는 대신 분명하게 실패시키는 것이 좋습니다.

```python
from redisvl.query import VectorQuery
from redisvl.exceptions import QueryValidationError

query = VectorQuery(
    vector=[0.1, 0.2, 0.3],
    vector_field_name="embedding",
    return_fields=["title"],
    ef_runtime=50,  # only supported by the 'hnsw' algorithm
)

try:
    results = index.query(query)
except QueryValidationError as e:
    print(f"Query rejected: {e}")
```

### `Separating configuration problems from Redis problems`

[RedisModuleVersionError](#redismoduleversionerror)는 [RedisSearchError](#redissearcherror)가 아니라 [RedisVLError](#redisvlerror)의 서브클래스이므로, `except` 절의 순서를 정하면 지원되지 않는 기능을 실제 Redis 실패와 구분할 수 있습니다.

```python
from redisvl.exceptions import RedisModuleVersionError, RedisSearchError

try:
    index.create(overwrite=True)
except RedisModuleVersionError as e:
    # The deployment does not support the requested feature, for example an
    # 'svs-vamana' field on a Redis version without a new enough Redis Search.
    print(f"Unsupported by this Redis deployment: {e}")
except RedisSearchError as e:
    # Something went wrong talking to Redis, or the index definition was
    # rejected. The original redis-py exception is available as e.__cause__.
    print(f"Index creation failed: {e}")
```

권한 부족도 보통 [RedisSearchError](#redissearcherror)로 나타납니다. `create()`는 어떤 작업을 하기 전에 인덱스가 이미 존재하는지 확인하므로, `FT.INFO`를 실행할 수 없는 자격 증명은 `FT.CREATE`가 아니라 그 확인에서 실패하며, `e.__cause__`에 연결된 `redis.exceptions.NoPermissionError`가 거부된 명령의 이름을 알려 줍니다. 키 접두사가 자격 증명의 키 패턴을 벗어난 기존 인덱스에도 같은 내용이 적용됩니다. 아직 존재하지 않는 인덱스의 경우 확인은 단순히 없다고 보고하고 `create()`가 계속 진행됩니다.

`listall()`은 예외입니다. 이 메서드는 `FT._LIST`를 직접 실행하므로, 그곳에서 권한 실패가 발생하면 감싼 [RedisSearchError](#redissearcherror)가 아니라 `redis.exceptions.NoPermissionError` 자체가 발생합니다. RedisVL에 필요한 ACL 범주는 [RedisVL 설치하기](../user_guide/installation.md)를 참고하세요.

자격 증명이 실제로 `FT.INFO`를 실행할 수 없다면 이 오류는 처리할 대상이 아닙니다. 대신 `create_index=False`로 확장을 생성하여 존재 확인을 완전히 건너뛰세요. [RedisVL 설치하기](../user_guide/installation.md)를 참고하세요.

### `Telling "the index is missing" apart from other failures`

Redis Search는 없는 인덱스를 별개의 타입이 아니라 일반 오류 응답으로 보고하며, 문구는 버전마다 바뀌었습니다. 이전 릴리스는 `Unknown index name`, Redis 8.6 이하는 `<name>: no such index`라고 하고, Redis 8.8은 `SEARCH_INDEX_NOT_FOUND Index not found: <name>`을 도입했습니다. 메시지를 비교하면 코드가 이러한 문구 중 하나에 묶이게 됩니다.

[`exists()`](https://redis.io/docs/latest/develop/ai/redisvl/api/searchindex/#exists)는 메시지를 읽지 않고 이를 구분하며, 이것이 [`info()`](https://redis.io/docs/latest/develop/ai/redisvl/api/searchindex/)의 오류를 잡는 것보다 이 메서드를 선호하는 이유입니다. redis-py는 일반 오류 응답에 대해 단순한 `ResponseError`를 발생시키고, `NoPermissionError`, `BusyLoadingError`, `ClusterDownError`처럼 확인 자체가 실패했음을 의미하는 응답에 대해서는 더 구체적인 예외를 발생시킵니다. 연결 실패는 `ResponseError`가 아예 아닙니다. 예외는 스크립트나 함수가 실행되는 동안 보내는 `BUSY`와, 토폴로지가 아직 초기화되지 않은 클러스터에서 Redis Search가 보내는 `ERRCLUSTER`입니다. redis-py는 둘 다 코드가 메시지 앞에 오는 단순한 `ResponseError`로 남겨 둡니다. Redis Search가 전혀 로드되지 않은 서버는 대신 `unknown command`로 응답하며, 이 문구는 앞에 오는 코드가 아니므로 별도로 확인합니다. `exists()`는 이 중 어느 것도 아닌 단순한 `ResponseError`에 대해서만 `False`를 반환하고 그 밖의 모든 것을 다시 발생시키므로, 권한, 연결, 바쁜 서버, 클러스터 시작, 모듈 누락 실패가 없는 인덱스로 보고되는 일은 없습니다.

```python
# Prefer this
if not index.exists():
    index.create()

# over inspecting the error yourself, which couples your code to the
# wording of a particular Redis version
try:
    index.info()
except RedisSearchError as e:
    if "no such index" in str(e):  # breaks on Redis 8.8
        index.create()
```

다른 곳에서 이 구분이 필요하면 원래 redis-py 예외인 `e.__cause__`에 같은 규칙을 적용하세요. `BUSY`나 `ERRCLUSTER`로 시작하지 않고 `unknown command`가 들어 있지 않은 단순한 `ResponseError`는 인덱스가 없음을 의미하며, 그 밖의 것은 확인이 실패했음을 의미합니다.

### `Catching everything`

호출하는 코드가 작업이 실패했다는 것만 알면 되는 경우에는 기본 클래스를 잡으세요.

```python
from redisvl.exceptions import RedisVLError

try:
    index.load(data)
    results = index.query(query)
except RedisVLError as e:
    logger.error("RedisVL operation failed: %s", e)
    raise
```

RedisVL은 기반 예외를 감쌀 때 연결하므로, 원래 `redis-py` 오류가 있었다면 `e.__cause__`에 계속 들어 있습니다.

## 예외 클래스

### `RedisVLError`

### `class RedisVLError`

기반 클래스: `Exception`

모든 RedisVL 오류의 기본 예외입니다.

### `RedisSearchError`

### `class RedisSearchError`

기반 클래스: [RedisVLError](#redisvlerror)

Redis Search 전용 작업에서 발생하는 오류입니다.

### `SchemaValidationError`

### `class SchemaValidationError(message, index=None)`

기반 클래스: [RedisVLError](#redisvlerror)

스키마에 대해 데이터를 검증할 때의 오류입니다.

### `QueryValidationError`

### `class QueryValidationError`

기반 클래스: [RedisVLError](#redisvlerror)

쿼리를 검증할 때의 오류입니다.

### `PartialDeletionError`

### `class PartialDeletionError(message, failed_keys, deleted=0)`

기반 클래스: [RedisVLError](#redisvlerror)

일부 키를 Redis에서 제거하지 못했을 때 발생합니다.

Redis Cluster에서는 키를 하나씩 제거하며, 연결할 수 없는 슬롯 하나가 전체 배치를 중단시키지 않도록 키별 실패는 예외를 발생시키지 않고 로그로 기록합니다. 최선 노력 방식의 개수만 원하는 호출자에게는 괜찮지만, 키 공간을 자체 상태로 복제하는 호출자에게는 그렇지 않습니다. 예를 들어 `SemanticRouter`는 보유한 참조 목록을 저장합니다. 이러한 호출자는 실제로 사라진 키에 맞춰 상태를 조정하고, 저장하고, *그런 다음* 이 예외를 발생시킵니다. 따라서 부분 삭제가 눈에 띄지 않고 지나갈 수 없으며, 재시도는 정확히 남은 것을 대상으로 합니다.

- **매개변수:**

    - **message** (*str*)
    - **failed_keys** (*list* *[* *str* *]*)
    - **deleted** (*int*)

#### `failed_keys`

Redis에 아직 남아 있는 키입니다.

- **타입:**
    List[str]

#### `deleted`

제거된 키의 수입니다.

- **타입:**
    int

### `RedisModuleVersionError`

### `class RedisModuleVersionError`

기반 클래스: [RedisVLError](#redisvlerror)

Redis 또는 모듈 버전이 요청한 기능과 호환되지 않을 때의 오류입니다.

#### `classmethod for_svs_vamana(min_redis_version)`

지원되지 않는 SVS-VAMANA에 대한 오류를 만듭니다.

- **매개변수:**
    **min_redis_version** (*str*): 필요한 최소 Redis 버전
- **반환값:**
    형식이 지정된 메시지가 있는 RedisModuleVersionError
