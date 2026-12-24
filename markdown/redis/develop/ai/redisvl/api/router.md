<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/router/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 시맨틱 라우터

<a id="semantic-router-api"></a>

## 시맨틱 라우터

### `class SemanticRouter(name, routes, vectorizer=None, routing_config=None, redis_client=None, redis_url='redis://localhost:6379', overwrite=False, connection_kwargs=None, create_index=True)`

라우트 벡터를 관리하고 쿼리하기 위한 시맨틱 라우터입니다.

SemanticRouter를 초기화합니다.

- **매개변수:**

    - **name** (*str*): 시맨틱 라우터의 이름입니다.
    - **routes** (*List* *[*[Route](#route) *]*): Route 객체의 목록입니다.
    - **vectorizer** (*BaseVectorizer* *,* *optional*): 라우트 참조를 임베딩하는 데 사용하는 벡터라이저입니다. 명시적으로 전달하세요. 생략하는 방식은 사용 중단되었습니다. 생략하면 `DeprecationWarning`과 함께 `HFTextVectorizer(model="sentence-transformers/all-mpnet-base-v2")`로 대체되며, 향후 메이저 릴리스에서는 필수가 됩니다. 대체 벡터라이저로 이미 저장된 데이터는 같은 모델로 임베딩된 쿼리와만 일치합니다.
    - **routing_config** ([RoutingConfig](#routing-config) *,* *optional*): 라우팅 동작의 구성입니다. 기본값은 기본 RoutingConfig입니다.
    - **redis_client** (*Optional* *[* *SyncRedisClient* *]* *,* *optional*): 연결에 사용할 Redis 클라이언트입니다. 기본값은 None입니다.
    - **redis_url** (*str* *,* *optional*): redis url입니다. 기본값은 redis://localhost:6379 입니다.
    - **overwrite** (*bool* *,* *optional*): 기존 인덱스를 덮어쓸지 여부입니다. 기본값은 False입니다.
    - **connection_kwargs** (*Dict* *[* *str* *,* *Any* *]*): redis 클라이언트의 연결 인수입니다. 기본값은 빈 {}입니다.
    - **create_index** (*bool* *,* *optional*): RedisVL이 인덱스를 만들고 검증할지 여부입니다. False이면 생성자는 인덱스 명령을 전혀 실행하지 않고 아무것도 쓰지 않습니다. 라우트 임계값이 COSINE 거리이므로 인덱스는 COSINE 벡터 필드를 가지고 이미 존재해야 하고, `routes`의 참조 벡터를 이미 담고 있어야 하며, 저장된 구성도 이미 있어야 합니다. 이 중 어느 것도 쓰거나 검증하지 않기 때문입니다. 각 라우트의 거리 임계값은 이 로컬 목록에서 적용되므로 `routes`는 인덱싱된 것과 일치해야 합니다. 또한 [add_route](#semantic-router)는 같은 목록으로 저장된 구성을 다시 쓰므로, 일부 라우트만으로 연결한 다음 라우트를 추가하면 다른 모든 클라이언트가 읽는 구성이 잘립니다. [remove_route](#semantic-router)도 마찬가지입니다. [update_route_thresholds](#semantic-router)와 [update_routing_config](#semantic-router)는 저장된 구성에서 자신의 필드만 변경합니다. 이 플래그의 실제 예제는 [`SemanticCache`](cache.md#semanticcache)를, ACL 세부 정보는 [RedisVL 설치](../user_guide/installation.md)를 참고하세요. 기본값은 True입니다.

- **예외:**
    **ValueError**: create_index가 False이면서 overwrite가 True인 경우

#### `add_route(route)`

SemanticRouter에 새 라우트를 추가합니다.

이 메서드는 라우터의 저장된 구성을 이 인스턴스의 라우트 목록으로 교체하므로, 인덱싱된 라우트의 일부만으로 생성한 라우터는 [from_existing](#semantic-router)이 읽는 구성에서 나머지를 제거한다는 점에 유의하세요.

라우트의 참조를 임베딩하여 Redis 인덱스에 쓰고, `self.routes`에 라우트를 추가하고, 라우트가 [from_existing](#semantic-router) 이후에도 유지되도록 업데이트된 라우터 구성을 저장합니다.

- **매개변수:**
    **route** ([Route](#route)): 완전히 구성된 Route(이름, 참조, distance_threshold, 선택적 메타데이터)입니다.
- **반환값:**
    추가된 라우트의 이름입니다.
- **반환 타입:**
    str
- **예외:**
    **ValueError**: 이 이름의 라우트가 라우터에 이미 있는 경우. 기존 라우트를 확장하려면 [add_route_references](#semantic-router)를 사용하세요.

#### `add_route_references(route_name, references)`

기존 라우트에 참조를 추가합니다.

- **매개변수:**

    - **router_name** (*str*): 라우터의 이름입니다.
    - **references** (*Union* *[* *str* *,* *List* *[* *str* *]* *]*): 추가할 참조 또는 참조 목록입니다.
    - **route_name** (*str*)

- **반환값:**
    추가된 참조 키의 목록입니다.
- **반환 타입:**
    List[str]

#### `async adisconnect()`

비동기 라우팅 메서드가 연 비동기 Redis 연결을 닫습니다.

- **반환 타입:**
    None

#### `async aroute(statement=None, vector=None, *, aggregation_method=None)`

라우터 호출의 비동기 버전으로, 이벤트 루프를 차단하지 않고 문장이나 벡터를 가장 적합한 라우트와 일치시킵니다.

임베딩은 벡터라이저의 `aembed`를 사용하고 조회는 같은 Redis 인덱스에 대한 [`AsyncSearchIndex`](searchindex.md#asyncsearchindex)에서 실행되므로, `router(statement)`와 같은 일치 결과를 반환합니다.

Sentinel이나 Redis Cluster에서 비동기 라우팅이 필요하면 라우터에 클라이언트 대신 `redis_url`을 전달하세요. 이러한 클라이언트는 비동기 형태로 변환할 수 없습니다. 기본값인 `HFTextVectorizer`처럼 네이티브 `aembed`가 없는 벡터라이저를 사용하면 임베딩이 여전히 루프를 차단하며, Redis 호출만 비차단입니다. 비동기 클라이언트는 첫 번째 호출을 한 이벤트 루프에 묶이므로, 루프를 전환하기 전에 [adisconnect](#semantic-router)를 호출하세요.

- **매개변수:**

    - **statement** (*Optional* *[* *str* *]*): 쿼리할 입력 문장입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]*): 쿼리할 입력 벡터입니다.
    - **aggregation_method** (*Optional* *[*[DistanceAggregationMethod](#distance-aggregation-method) *]*): 벡터 거리에 사용할 집계 방법입니다.

- **반환값:**
    일치하는 라우트입니다.
- **반환 타입:**
    [RouteMatch](#route-match)

```python
match = await router.aroute("hi there")
```

#### `async aroute_many(statement=None, vector=None, *, max_k=None, aggregation_method=None)`

[route_many](#semantic-router)의 비동기 버전으로, 이벤트 루프를 차단하지 않고 일치하는 라우트를 최대 `max_k`개 반환합니다. 연결과 벡터라이저 관련 주의 사항은 [aroute](#semantic-router)를 참고하세요.

- **매개변수:**

    - **statement** (*Optional* *[* *str* *]*): 쿼리할 입력 문장입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]*): 쿼리할 입력 벡터입니다.
    - **max_k** (*Optional* *[* *int* *]*): 반환할 상위 일치 항목의 최대 개수입니다.
    - **aggregation_method** (*Optional* *[*[DistanceAggregationMethod](#distance-aggregation-method) *]*): 벡터 거리에 사용할 집계 방법입니다.

- **반환값:**
    일치하는 라우트와 그 세부 정보입니다.
- **반환 타입:**
    List[[RouteMatch](#route-match)]

```python
matches = await router.aroute_many("hi there", max_k=2)
```

#### `clear()`

인덱스는 그대로 두고 모든 라우트 참조를 삭제합니다.

인덱스 소속을 기준으로 지웁니다. `create_index=False`에서도 사용할 수 있습니다. 인덱스를 삭제하는 것은 [delete](#delete)입니다.

!!! warning "경고"

    저장된 `route_config`는 여기에서도 기본 경로에서도 그대로 남습니다. 이후 [from_existing](#semantic-router)을 호출하는 별도의 프로세스는 참조 벡터가 사라진 라우트를 보고하게 됩니다. [remove_route](#semantic-router)는 둘을 일치하게 유지합니다.

- **반환 타입:**
    None

#### `delete()`

시맨틱 라우터 인덱스와 저장된 라우트 구성을 삭제합니다.

- **예외:**
    **ValueError**: `create_index=False`인 경우. 라우트 참조를 제거하고 인덱스를 그대로 두려면 [clear](#clear)를 사용하세요.
- **반환 타입:**
    None

#### `delete_route_references(route_name='', reference_ids=None, keys=None)`

기존 시맨틱 라우터 라우트의 참조를 가져옵니다.

- **매개변수:**

    - **Optional** (*keys*): 라우터의 이름입니다.
    - **Optional**: 삭제할 참조 또는 참조 목록입니다.
    - **Optional**: 삭제할 정규화된 전체 키(prefix:router:reference_id)의 목록입니다.
    - **route_name** (*str*)
    - **reference_ids** (*list* *[* *str* *]* *|* *None*)
    - **keys** (*list* *[* *str* *]* *|* *None*)

- **반환값:**
    삭제된 객체의 수
- **반환 타입:**
    int
- **예외:**

    - **ValueError**: 주어진 라우트/id/키와 일치하는 참조가 없는 경우
    - [**PartialDeletionError**](exceptions.md#partialdeletionerror): 일부 키를 연결 해제하지 못한 경우. 남은 참조를 조정하고 저장한 후에만 발생하므로, 재시도는 정확히 남은 것을 대상으로 합니다.

!!! note "참고"

    라우트의 모든 참조를 삭제하면 [remove_route](#semantic-router)와 마찬가지로 라우트 자체가 제거됩니다. 참조가 없는 라우트는 아무것도 일치시킬 수 없고 [Route](#route)는 빈 참조 목록을 거부하므로, 이를 저장하면 [from_existing](#semantic-router)이 더 이상 로드할 수 없는 구성이 만들어집니다.

!!! note "참고"

    Redis Cluster에서는 키를 하나씩 연결 해제하며, 키별 실패는 예외를 발생시키지 않고 로그로 기록합니다. 키를 연결 해제하지 못한 참조는 저장된 라우트 구성에 의도적으로 *유지*됩니다. 해시가 여전히 인덱스에 있어 라우터가 계속 일치시키므로, 구성에서 제거하면 라우터가 참조가 사라졌다고 하면서도 계속 그 참조로 라우팅하게 되기 때문입니다.

#### `classmethod from_dict(data, **kwargs)`

딕셔너리로 SemanticRouter를 만듭니다.

- **매개변수:**
    **data** (*Dict* *[* *str* *,* *Any* *]*): 시맨틱 라우터 데이터가 들어 있는 딕셔너리입니다.
- **반환값:**
    시맨틱 라우터 인스턴스입니다.
- **반환 타입:**
    [SemanticRouter](#semantic-router)
- **예외:**
    **ValueError**: 필수 데이터가 없거나 유효하지 않은 경우

```python
from redisvl.extensions.router import SemanticRouter
router_data = {
    "name": "example_router",
    "routes": [{"name": "route1", "references": ["ref1"], "distance_threshold": 0.5}],
    "vectorizer": {"type": "openai", "model": "text-embedding-ada-002"},
}
router = SemanticRouter.from_dict(router_data)
```

#### `classmethod from_existing(name, redis_client=None, redis_url='redis://localhost:6379', **kwargs)`

기존 인덱스에서 SemanticRouter 인스턴스를 반환합니다.

저장된 라우트 구성을 `JSON.GET`으로 읽으므로, `SearchIndex.from_existing()`과 달리 `FT.INFO`가 필요하지 않습니다. 생성 과정에서도 이 상태를 유지하려면 `create_index=False`를 전달하세요. 따라서 이 메서드는 인덱스 메타데이터 명령을 실행할 수 없는 자격 증명으로 라우터에 연결하는 방법입니다.

- **매개변수:**

    - **name** (*str*)
    - **redis_client** (*Redis* *|* *RedisCluster* *|* *None*)
    - **redis_url** (*str*)

- **반환 타입:**
    *Self*

#### `classmethod from_yaml(file_path, **kwargs)`

YAML 파일로 SemanticRouter를 만듭니다.

- **매개변수:**
    **file_path** (*str*): YAML 파일의 경로입니다.
- **반환값:**
    시맨틱 라우터 인스턴스입니다.
- **반환 타입:**
    [SemanticRouter](#semantic-router)
- **예외:**

    - **ValueError**: 파일 경로가 유효하지 않은 경우
    - **FileNotFoundError**: 파일이 존재하지 않는 경우

```python
from redisvl.extensions.router import SemanticRouter
router = SemanticRouter.from_yaml("router.yaml", redis_url="redis://localhost:6379")
```

#### `get(route_name)`

이름으로 라우트를 가져옵니다.

- **매개변수:**
    **route_name** (*str*): 라우트의 이름입니다.
- **반환값:**
    선택된 Route 객체, 또는 찾지 못하면 None입니다.
- **반환 타입:**
    Optional[[Route](#route)]

#### `get_route_references(route_name='', reference_ids=None, keys=None)`

기존 라우트의 참조를 가져옵니다.

- **매개변수:**

    - **router_name** (*str*): 라우터의 이름입니다.
    - **references** (*Union* *[* *str* *,* *List* *[* *str* *]* *]*): 추가할 참조 또는 참조 목록입니다.
    - **route_name** (*str*)
    - **reference_ids** (*list* *[* *str* *]* *|* *None*)
    - **keys** (*list* *[* *str* *]* *|* *None*)

- **반환값:**
    저장된 참조 객체
- **반환 타입:**
    List[Dict[str, Any]]]

#### `model_post_init(context, /)`

이 함수는 비공개 어트리뷰트를 초기화하는 BaseModel 메서드처럼 동작하도록 만들어졌습니다.

pydantic-core가 호출할 때 context를 전달하므로 이 함수는 context를 인수로 받습니다.

- **매개변수:**

    - **self** (*BaseModel*): BaseModel 인스턴스입니다.
    - **context** (*Any*): 컨텍스트입니다.

- **반환 타입:**
    None

#### `remove_route(route_name)`

시맨틱 라우터에서 라우트와 모든 참조를 제거합니다.

[add_route](#semantic-router)와 마찬가지로 라우터의 저장된 구성을 이 인스턴스의 라우트 목록으로 교체하므로, 일부 라우트만 가진 라우터에서 라우트 하나를 제거하면 [from_existing](#semantic-router)이 읽는 구성에서 나머지가 제거됩니다.

- **매개변수:**
    **route_name** (*str*): 제거할 라우트의 이름입니다.
- **예외:**
    [**PartialDeletionError**](exceptions.md#partialdeletionerror): 라우트의 참조 키 중 일부를 연결 해제하지 못한 경우. 이때 라우트는 정확히 그 참조들과 함께 유지되고 예외가 발생하기 전에 구성이 저장되므로, 라우터는 인덱스가 여전히 일치시킬 수 있는 것을 계속 나타내며 재시도하면 나머지가 제거됩니다.
- **반환 타입:**
    None

#### `route_many(statement=None, vector=None, max_k=None, distance_threshold=None, aggregation_method=None)`

주어진 문장이나 벡터로 시맨틱 라우터를 쿼리하여 여러 일치 항목을 찾습니다.

- **매개변수:**

    - **statement** (*Optional* *[* *str* *]*): 쿼리할 입력 문장입니다.
    - **vector** (*Optional* *[* *List* *[* *float* *]* *]*): 쿼리할 입력 벡터입니다.
    - **max_k** (*Optional* *[* *int* *]*): 반환할 상위 일치 항목의 최대 개수입니다.
    - **distance_threshold** (*Optional* *[* *float* *]*): 의미 거리의 임계값입니다.
    - **aggregation_method** (*Optional* *[*[DistanceAggregationMethod](#distance-aggregation-method) *]*): 벡터 거리에 사용할 집계 방법입니다.

- **반환값:**
    일치하는 라우트와 그 세부 정보입니다.
- **반환 타입:**
    List[[RouteMatch](#route-match)]

#### `to_dict()`

SemanticRouter 인스턴스를 딕셔너리로 변환합니다.

- **반환값:**
    SemanticRouter의 딕셔너리 표현입니다.
- **반환 타입:**
    Dict[str, Any]

```python
from redisvl.extensions.router import SemanticRouter
from redisvl.utils.vectorize import HFTextVectorizer

router = SemanticRouter(
    name="example_router",
    routes=[],
    vectorizer=HFTextVectorizer(
        model="sentence-transformers/all-mpnet-base-v2"
    ),
    redis_url="redis://localhost:6379",
)
router_dict = router.to_dict()
```

#### `to_yaml(file_path, overwrite=True)`

시맨틱 라우터를 YAML 파일에 씁니다.

- **매개변수:**

    - **file_path** (*str*): YAML 파일의 경로입니다.
    - **overwrite** (*bool*): 파일이 이미 존재하는 경우 덮어쓸지 여부입니다.

- **예외:**
    **FileExistsError**: 파일이 이미 존재하고 overwrite가 False인 경우
- **반환 타입:**
    None

```python
from redisvl.extensions.router import SemanticRouter
from redisvl.utils.vectorize import HFTextVectorizer

router = SemanticRouter(
    name="example_router",
    routes=[],
    vectorizer=HFTextVectorizer(
        model="sentence-transformers/all-mpnet-base-v2"
    ),
    redis_url="redis://localhost:6379",
)
router.to_yaml("router.yaml")
```

#### `update_route_thresholds(route_thresholds)`

각 라우트의 거리 임계값을 업데이트합니다.

임계값은 [Route](#route)와 같은 규칙을 따르며, (0, 2] 범위의 실수여야 합니다. 어떤 값이든 적용하기 전에 모든 값을 확인하므로, 유효하지 않은 값이 하나라도 있으면 모든 임계값이 변경되지 않습니다. 어떤 라우트와도 일치하지 않는 이름은 로그로 기록되고 건너뜁니다. 이는 다른 클라이언트가 그 이름으로 라우트를 저장했더라도 이 라우터뿐 아니라 Redis에서도 마찬가지입니다. 그러한 라우트를 업데이트하려면 [from_existing](#semantic-router)으로 라우터를 다시 로드하세요.

저장된 구성에서 이름을 지정한 임계값만 교체되며, 다른 클라이언트가 저장한 라우트와 설정은 유지됩니다. 저장된 구성은 임계값이 적용되기 전에 기록됩니다. 자격 증명에 권한이 없거나(`NoPermissionError`) 읽기 전용 복제본에 연결되어 있어(`ReadOnlyError`) Redis가 쓰기를 거부하면, 경고가 로그로 기록되고 임계값은 이 라우터 객체에만 적용됩니다. 그 밖의 Redis 오류는 예외로 발생하며 이 라우터는 변경되지 않습니다. 기존 라우트를 하나도 지정하지 않은 호출은 아무것도 쓰지 않습니다.

- **매개변수:**
    **route_thresholds** (*Dict* *[* *str* *,* *float* *]*): 라우트 이름과 해당 거리 임계값의 딕셔너리입니다.
- **예외:**

    - **pydantic.ValidationError**: 임계값 중 하나라도 (0, 2] 범위의 실수가 아닌 경우
    - **redis.exceptions.RedisError**: 위에서 설명한 이유 외의 이유로 구성 저장에 실패한 경우

#### `update_routing_config(routing_config)`

라우팅 구성을 업데이트하고 Redis에 저장합니다.

구성은 다시 검증되므로, 생성 후 변경된 인스턴스가 유효하지 않은 값을 저장할 수 없습니다. 저장된 구성에서 라우팅 구성만 교체되며, 다른 클라이언트가 저장한 라우트와 설정은 유지됩니다. 저장된 구성은 변경이 적용되기 전에 기록됩니다. 자격 증명에 권한이 없거나(`NoPermissionError`) 읽기 전용 복제본에 연결되어 있어(`ReadOnlyError`) Redis가 쓰기를 거부하면, 경고가 로그로 기록되고 변경은 이 라우터 객체에만 적용됩니다. 그 밖의 Redis 오류는 예외로 발생하며 이 라우터는 변경되지 않습니다.

- **매개변수:**
    **routing_config** ([RoutingConfig](#routing-config) *|* *dict*): 새 라우팅 구성으로, [RoutingConfig](#routing-config) 또는 그 필드의 딕셔너리입니다. 딕셔너리는 전체 구성을 교체하므로, `RoutingConfig(**d)`에서처럼 생략한 필드는 기본값을 가집니다.
- **예외:**

    - **ValueError**: 딕셔너리에 [RoutingConfig](#routing-config)의 필드가 아닌 키가 있는 경우
    - **pydantic.ValidationError**: 구성이 유효하지 않은 경우
    - **redis.exceptions.RedisError**: 그 밖의 이유로 구성 저장에 실패한 경우

- **반환 타입:**
    None

#### `property aindex: `[`AsyncSearchIndex`](searchindex.md#asyncsearchindex)`  | None`

비동기 라우팅 메서드가 사용하는 AsyncSearchIndex로, 생성된 이후에 사용할 수 있습니다.

- **반환값:**
    비동기 검색 인덱스, 또는 첫 번째 비동기 호출 전에는 None입니다.
- **반환 타입:**
    [AsyncSearchIndex](searchindex.md#asyncsearchindex)

#### `model_config: ClassVar[ConfigDict] = {'arbitrary_types_allowed': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `name: str`

시맨틱 라우터의 이름입니다.

#### `property route_names: list[str]`

라우트 이름의 목록을 가져옵니다.

- **반환값:**
    라우트 이름의 목록입니다.
- **반환 타입:**
    List[str]

#### `property route_thresholds: dict[str, float]`

각 라우트의 거리 임계값을 가져옵니다.

- **반환값:**
    라우트 이름과 해당 거리 임계값의 딕셔너리입니다.
- **반환 타입:**
    Dict[str, float]

#### `routes: `list[[Route](#route)]

Route 객체의 목록입니다.

#### `routing_config: `[RoutingConfig](#routing-config)

라우팅 동작의 구성입니다.

#### `vectorizer: BaseVectorizer`

라우트 참조를 임베딩하는 데 사용하는 벡터라이저입니다.

## 라우팅 구성

### `class RoutingConfig(*, max_k=1, aggregation_method=DistanceAggregationMethod.avg)`

라우팅 동작의 구성입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **max_k** (*Annotated* *[* *int* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *]* *)* *]*)
    - **aggregation_method** ([DistanceAggregationMethod](#distance-aggregation-method))

#### `max_k: Annotated[int, FieldInfo(annotation=NoneType, required=True, metadata=[Strict(strict=True), Gt(gt=0)])]`

쿼리를 분류하는 데 사용할 집계 방법입니다.

#### `model_config: ClassVar[ConfigDict] = {'extra': 'ignore'}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

## 라우트

### `class Route(*, name, references, metadata={}, distance_threshold=0.5)`

연결된 메타데이터와 임계값이 있는 라우팅 경로를 나타내는 모델입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **name** (*str*)
    - **references** (*list* *[* *str* *]*)
    - **metadata** (*dict* *[* *str* *,* *Any* *]*)
    - **distance_threshold** (*Annotated* *[* *float* *,* *FieldInfo* *(* *annotation=NoneType* *,* *required=True* *,* *metadata=* *[* *Strict* *(* *strict=True* *)* *,* *Gt* *(* *gt=0* *)* *,* *Le* *(* *le=2* *)* *]* *)* *]*)

#### `distance_threshold: Annotated[float, FieldInfo(annotation=NoneType, required=True, metadata=[Strict(strict=True), Gt(gt=0), Le(le=2)])]`

라우트 일치에 사용할 최대 COSINE 거리로, 경계를 포함합니다. Redis가 보고하는 거리와 비교되며, FLOAT16과 BFLOAT16 벡터에서는 이 거리가 [0, 2]를 약간 벗어날 수 있으므로 2는 경계에서 정확하지 않습니다.

#### `metadata: dict[str, Any]`

라우트에 연결된 메타데이터입니다.

#### `model_config: ClassVar[ConfigDict] = {'validate_assignment': True}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `name: str`

라우트의 이름입니다.

#### `references: list[str]`

라우트의 참조 구문 목록입니다.

## 라우트 일치

### `class RouteMatch(*, name=None, distance=None)`

거리 정보가 있는 일치한 라우트를 나타내는 모델입니다.

키워드 인수로 받은 입력 데이터를 파싱하고 검증하여 새 모델을 만듭니다.

입력 데이터를 검증하여 유효한 모델을 구성할 수 없으면 [ValidationError](../../../../../pydantic/api/pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

self를 필드 이름으로 사용할 수 있도록 self는 명시적으로 위치 전용입니다.

- **매개변수:**

    - **name** (*str* *|* *None*)
    - **distance** (*float* *|* *None*)

#### `distance: float | None`

문장과 일치한 라우트 사이의 벡터 거리입니다.

#### `model_config: ClassVar[ConfigDict] = {}`

모델의 구성으로, [ConfigDict](../../../../../pydantic/api/config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

#### `name: str | None`

일치한 라우트의 이름입니다.

## 거리 집계 방법

### `class DistanceAggregationMethod(value, names=None, *, module=None, qualname=None, type=None, start=1, boundary=None)`

거리 집계 방법의 열거형입니다.

#### `avg = 'avg'`

벡터 거리의 평균을 계산합니다.

#### `min = 'min'`

벡터 거리의 최솟값을 계산합니다.

#### `sum = 'sum'`

벡터 거리의 합을 계산합니다.
