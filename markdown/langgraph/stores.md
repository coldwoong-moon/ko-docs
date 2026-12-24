<!-- 원문: https://docs.langchain.com/oss/python/langgraph/stores | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 스토어

LangGraph 스토어는 스레드별 체크포인터 지속성을 보완해, 스레드를 넘나드는 장기 메모리를 제공합니다.

스토어(store)를 사용하면 에이전트가 사용자 선호, 축적된 지식, 한 번의 대화를 넘어 남아야 하는 사실 등을 여러 스레드에 걸쳐 저장할 수 있습니다. 전체 그래프 상태를 한 스레드 범위로 저장하는 [체크포인터](checkpointers.md)와 달리, 스토어는 어느 스레드에서나 접근할 수 있는 임의의 키-값 데이터를 보관합니다.

![공유 상태 모델](../../langgraph/img/shared_state.png.webp)

!!! info

    **Agent Server는 스토어를 자동으로 처리합니다**
    [Agent Server](https://docs.langchain.com/langsmith/agent-server)를 사용할 때는 스토어를 직접 구현하거나 설정할 필요가 없습니다. API가 모든 저장 인프라를 내부에서 처리합니다.

!!! note

    [InMemoryStore](https://reference.langchain.com/python/langchain-core/stores/InMemoryStore)는 개발과 테스트에 적합합니다. 프로덕션에서는 `PostgresStore`, `MongoDBStore`, `RedisStore`, `UpstashStore` 같은 영속 스토어를 사용하세요. 모든 구현은 [BaseStore](https://reference.langchain.com/python/langchain-core/stores/BaseStore)를 확장하며, 노드 함수 시그니처에는 이 타입을 타입 어노테이션으로 사용합니다.

!!! note

    사용할 수 있는 제공자 전체 목록은 [스토어 통합](https://docs.langchain.com/oss/python/integrations/long-term-memory/index)을 참고하세요.

## 기본 사용법

다음 코드는 LangGraph 없이 [InMemoryStore](https://reference.langchain.com/python/langchain-core/stores/InMemoryStore)만 단독으로 사용하는 예입니다.

```python
from langgraph.store.memory import InMemoryStore
store = InMemoryStore()
```

메모리는 `tuple`로 네임스페이스가 지정되며, 다음 예제에서는 `(<user_id>, "memories")`입니다. 네임스페이스는 길이에 제한이 없고 무엇이든 나타낼 수 있으며, 꼭 사용자별일 필요는 없습니다.

```python
user_id = "1"
namespace_for_memory = (user_id, "memories")
```

`store.put` 메서드로 스토어의 네임스페이스에 메모리를 저장합니다. 위에서 정의한 네임스페이스와 메모리의 키-값 쌍을 지정합니다. 키는 메모리의 고유 식별자(`memory_id`)이고 값(딕셔너리)은 메모리 자체입니다.

```python
memory_id = str(uuid7())
memory = {"food_preference" : "I like pizza"}
store.put(namespace_for_memory, memory_id, memory)
```

`store.search` 메서드로 네임스페이스에서 메모리를 읽습니다. 이 메서드는 특정 사용자의 메모리를 `limit` 인수(기본값 `10`)까지 리스트로 반환합니다. `InMemoryStore`에서는 항목이 삽입 순서대로 반환되므로 가장 최근 메모리가 리스트의 마지막에 있습니다. 다른 백엔드는 메모리 순서가 다를 수 있습니다([네임스페이스의 항목 나열하기](#listing-items-in-a-namespace) 참고).

```python
memories = store.search(namespace_for_memory)
memories[-1].dict()
{'value': {'food_preference': 'I like pizza'},
 'key': '07e0caf4-1631-47b7-b15f-65515d4c1843',
 'namespace': ['1', 'memories'],
 'created_at': '2024-10-02T17:22:31.590602+00:00',
 'updated_at': '2024-10-02T17:22:31.590605+00:00'}
```

각 메모리는 특정 어트리뷰트를 가진 Python 클래스([`Item`](https://reference.langchain.com/python/langgraph.store/base/Item))입니다. `.dict`로 변환해 딕셔너리로 접근할 수 있습니다.

어트리뷰트는 다음과 같습니다.

* `value`: 이 메모리의 값(그 자체로 딕셔너리)
* `key`: 이 네임스페이스에서 이 메모리의 고유 키
* `namespace`: 이 메모리의 네임스페이스를 나타내는 문자열 튜플

    !!! note

        타입은 `tuple[str, ...]`이지만 JSON으로 변환할 때 리스트로 직렬화될 수 있습니다(예: `['1', 'memories']`).

* `created_at`: 이 메모리가 만들어진 시각의 타임스탬프
* `updated_at`: 이 메모리가 업데이트된 시각의 타임스탬프

## 네임스페이스의 항목 나열하기

`query`와 `filter` 없이 [`store.search`](https://reference.langchain.com/python/langgraph/store)(또는 비동기 [`store.asearch`](https://reference.langchain.com/python/langgraph/store))를 호출하면 `namespace_prefix` 아래에 저장된 항목을 `limit`까지 반환합니다. 의미 기반 순위가 필요 없고 네임스페이스의 모든 것을 열거할 때 사용하세요.

```python
# Return up to 100 items stored under ("alice", "memories").
items = store.search(("alice", "memories"), limit=100)
```

유의할 동작이 세 가지 있습니다.

- **`namespace_prefix`는 정확히가 아니라 접두사로 일치합니다.** `("alice",)`는 `("alice", "memories")`, `("alice", "preferences")` 등의 아래에 있는 항목도 반환합니다. 한 수준으로 제한하려면 전체 네임스페이스를 전달하거나, 반환된 항목을 클라이언트 측에서 `item.namespace`로 필터링하세요.
- **`limit`를 넘는 결과는 조용히 잘립니다.** 초과를 알리는 신호가 없으므로 `limit`를 예상 최댓값보다 크게 설정하거나 `offset`으로 페이지를 나누세요.
- **기본 정렬 순서는 스토어 백엔드에 따라 다릅니다.** `PostgresStore`와 `AsyncPostgresStore`는 `updated_at` 내림차순(가장 최근에 업데이트된 것부터)으로 결과를 반환합니다. `InMemoryStore`는 삽입 순서(가장 최근에 삽입된 것이 마지막)로 결과를 반환합니다. 구현마다 특정 순서에 의존하지 마세요. 순서가 중요하면 클라이언트 측에서 `item.updated_at`으로 정렬하세요.

큰 네임스페이스를 페이지로 나누어 읽으려면 다음과 같이 합니다.

```python
page_size = 50
offset = 0
while True:
    page = store.search(("alice", "memories"), limit=page_size, offset=offset)
    if not page:
        break
    for item in page:
        pass
    offset += page_size
```

어떤 네임스페이스가 있는지 알아내려면(예: 모든 사용자를 순회하며 메모리를 나열하기 전에) [`store.list_namespaces`](https://reference.langchain.com/python/langgraph/store)나 [`store.alist_namespaces`](https://reference.langchain.com/python/langgraph/store)를 사용합니다.

```python
# All namespaces that start with ("alice",), truncated to two levels deep.
namespaces = store.list_namespaces(prefix=("alice",), max_depth=2)
```

## 시맨틱 검색

단순 조회를 넘어, 스토어는 정확한 일치가 아니라 의미를 기준으로 메모리를 찾을 수 있는 시맨틱 검색(semantic search)도 지원합니다. 활성화하려면 임베딩 모델로 스토어를 설정합니다.

```python
from langchain.embeddings import init_embeddings

store = InMemoryStore(
    index={
        "embed": init_embeddings("openai:text-embedding-3-small"),  # Embedding provider
        "dims": 1536,                              # Embedding dimensions
        "fields": ["food_preference", "$"]              # Fields to embed
    }
)
```

이제 검색할 때 자연어 쿼리로 관련 메모리를 찾을 수 있습니다.

```python
# Find memories about food preferences
# (This can be done after putting memories into the store)
memories = store.search(
    namespace_for_memory,
    query="What does the user like to eat?",
    limit=3  # Return top 3 matches
)
```

`fields` 매개변수를 설정하거나 메모리를 저장할 때 `index` 매개변수를 지정해 메모리의 어느 부분을 임베딩할지 제어할 수 있습니다.

```python
# Store with specific fields to embed
store.put(
    namespace_for_memory,
    str(uuid7()),
    {
        "food_preference": "I love Italian cuisine",
        "context": "Discussing dinner plans"
    },
    index=["food_preference"]  # Only embed "food_preferences" field
)

# Store without embedding (still retrievable, but not searchable)
store.put(
    namespace_for_memory,
    str(uuid7()),
    {"system_info": "Last updated: 2024-01-01"},
    index=False
)
```

## LangGraph에서 사용하기

스토어는 체크포인터와 함께 작동합니다. 체크포인터는 앞서 설명한 대로 상태를 스레드에 저장하고, 스토어는 스레드를 *넘나들며* 접근할 임의의 정보를 저장합니다. 다음과 같이 체크포인터와 스토어를 모두 지정해 그래프를 컴파일합니다.

```python
from dataclasses import dataclass
from langgraph.checkpoint.memory import InMemorySaver

@dataclass
class Context:
    user_id: str

# We need this because we want to enable threads (conversations)
checkpointer = InMemorySaver()

# ... Define the graph ...

# Compile the graph with the checkpointer and store
builder = StateGraph(MessagesState, context_schema=Context)
# ... add nodes and edges ...
graph = builder.compile(checkpointer=checkpointer, store=store)
```

그런 다음 이전처럼 `thread_id`와, 이 사용자의 메모리 네임스페이스로 쓰일 `user_id`를 함께 지정해 그래프를 호출합니다.

```python
# Invoke the graph
config = {"configurable": {"thread_id": "1"}}

# First let's just say hi to the AI
for update in graph.stream(
    {"messages": [{"role": "user", "content": "hi"}]},
    config,
    stream_mode="updates",
    context=Context(user_id="1"),
):
    print(update)
```

`Runtime` 객체를 사용하면 *어느 노드에서나* 스토어와 `user_id`에 접근할 수 있습니다. 노드 함수에 매개변수로 추가하면 LangGraph가 `Runtime`을 자동으로 주입합니다. 이를 사용해 메모리를 저장할 수 있습니다.

```python
from langgraph.runtime import Runtime
from dataclasses import dataclass

@dataclass
class Context:
    user_id: str

async def update_memory(state: MessagesState, runtime: Runtime[Context]):

    # Get the user id from the runtime context
    user_id = runtime.context.user_id

    # Namespace the memory
    namespace = (user_id, "memories")

    # ... Analyze conversation and create a new memory

    # Create a new memory ID
    memory_id = str(uuid7())

    # We create a new memory
    await runtime.store.aput(namespace, memory_id, {"memory": memory})

```

어느 노드에서나 스토어에 접근해 `store.search` 메서드로 메모리를 가져올 수도 있습니다. 메모리는 딕셔너리로 변환할 수 있는 객체의 리스트로 반환됩니다.

```python
memories[-1].dict()
{'value': {'food_preference': 'I like pizza'},
 'key': '07e0caf4-1631-47b7-b15f-65515d4c1843',
 'namespace': ['1', 'memories'],
 'created_at': '2024-10-02T17:22:31.590602+00:00',
 'updated_at': '2024-10-02T17:22:31.590605+00:00'}
```

메모리에 접근해 모델 호출에 사용합니다.

```python
from dataclasses import dataclass
from langgraph.runtime import Runtime

@dataclass
class Context:
    user_id: str

async def call_model(state: MessagesState, runtime: Runtime[Context]):
    # Get the user id from the runtime context
    user_id = runtime.context.user_id

    # Namespace the memory
    namespace = (user_id, "memories")

    # Search based on the most recent message
    memories = await runtime.store.asearch(
        namespace,
        query=state["messages"][-1].content,
        limit=3
    )
    info = "\n".join([d.value["memory"] for d in memories])

    # ... Use memories in the model call
```

새 스레드를 만들어도 `user_id`가 같으면 같은 메모리에 계속 접근할 수 있습니다.

```python
# Invoke the graph on a new thread
config = {"configurable": {"thread_id": "2"}}

# Let's say hi again
for update in graph.stream(
    {"messages": [{"role": "user", "content": "hi, tell me about my memories"}]},
    config,
    stream_mode="updates",
    context=Context(user_id="1"),
):
    print(update)
```

LangSmith를 로컬(예: [Studio](https://docs.langchain.com/langsmith/studio))이나 [호스팅](https://docs.langchain.com/langsmith/platform-setup) 환경에서 사용할 때는 기본 스토어를 바로 사용할 수 있으며 그래프를 컴파일할 때 지정할 필요가 없습니다. 하지만 시맨틱 검색을 활성화하려면 `langgraph.json` 파일에서 인덱싱 설정을 **반드시** 구성해야 합니다. 예를 들면 다음과 같습니다.

```json
{
    ...
    "store": {
        "index": {
            "embed": "openai:text-embeddings-3-small",
            "dims": 1536,
            "fields": ["$"]
        }
    }
}
```

자세한 내용과 설정 옵션은 [배포 안내서](https://docs.langchain.com/langsmith/semantic-search)를 참고하세요.

## 사용자 지정 스토어 만들기

내장 구현이 아닌 다른 저장소 백엔드를 사용하려면 [BaseStore](https://reference.langchain.com/python/langchain-core/stores/BaseStore)의 서브클래스를 만들고 필수 메서드를 구현합니다. 내장 [InMemoryStore](https://reference.langchain.com/python/langchain-core/stores/InMemoryStore)가 가장 단순한 참조 구현입니다.

### 기본 계약

다섯 가지 비동기 메서드는 모두 필수입니다. 동기 버전(`put`, `get`, `delete`, `search`, `list_namespaces`)은 선택 사항이지만 동기 그래프 실행과의 호환을 위해 권장합니다.

| 메서드 | 설명 |
|--------|-------------|
| `aput(namespace, key, value, index=None)` | 항목 하나를 저장하거나 덮어씁니다 |
| `aget(namespace, key)` | 키로 항목 하나를 조회합니다. 없으면 `None`을 반환합니다 |
| `adelete(namespace, key)` | 항목 하나를 삭제합니다 |
| `asearch(namespace_prefix, *, query=None, filter=None, limit=10, offset=0)` | 네임스페이스 접두사 아래의 항목을 검색합니다. 선택적으로 의미 기반 쿼리를 사용합니다 |
| `alist_namespaces(*, prefix=None, suffix=None, max_depth=None, limit=100, offset=0)` | 접두사/접미사 패턴에 맞는 네임스페이스를 나열합니다 |

구현하기 전에 정확한 시그니처를 확인하세요.

```python
import inspect
from langgraph.store.base import BaseStore
print(inspect.getsource(BaseStore))
```

### 네임스페이스 설계

네임스페이스는 `("user_id", "memories")` 같은 문자열 튜플입니다. 스토어 구현은 다음을 지원해야 합니다.

- **접두사 일치**: `asearch(("alice",))`는 `("alice",)`, `("alice", "memories")`와 다른 모든 하위 네임스페이스의 항목을 반환합니다.
- **정확한 키 조회**: `aget(("alice", "memories"), "some-key")`는 O(1)이거나 그에 가까워야 합니다.

SQL 백엔드에서 흔히 쓰는 스키마는 다음과 같습니다.

```sql
CREATE TABLE store_items (
    namespace   TEXT[] NOT NULL,
    key         TEXT NOT NULL,
    value       JSONB NOT NULL,
    created_at  TIMESTAMPTZ DEFAULT now(),
    updated_at  TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (namespace, key)
);

CREATE INDEX ON store_items USING gin(namespace);
```

### 직렬화

스토어 값은 일반 Python 딕셔너리이므로 특별한 직렬화기가 필요 없습니다. `json.dumps` / `json.loads`로 직렬화하거나 JSONB 열에 직접 저장하세요. JSON으로 직렬화할 수 없는 Python 객체를 그대로 저장하지 마세요.

### 시맨틱 검색 지원

백엔드가 벡터 검색을 지원하면 `asearch`의 `query` 매개변수를 구현합니다.

- `query: str | None` 인수를 받습니다.
- `query`가 `None`이 아니면 임베딩하고 코사인 유사도로 결과의 순위를 매깁니다.
- `query`가 제공되면 결과의 각 `Item`에 `score` 필드가 있어야 합니다.

백엔드가 벡터 검색을 지원하지 않으면 `query`가 전달될 때 `NotImplementedError`를 발생시킵니다.

### 테스트

현재 사용자 지정 스토어를 위한 적합성 테스트 모음은 없습니다. [InMemoryStore](https://reference.langchain.com/python/langchain-core/stores/InMemoryStore)를 기준으로 삼아 테스트하세요.

```python
import pytest
from langgraph.store.memory import InMemoryStore
from your_module import YourStore

@pytest.fixture
async def store():
    async with YourStore.create() as s:
        yield s

@pytest.fixture
def reference():
    return InMemoryStore()

async def test_put_and_get(store, reference):
    ns = ("test", "ns")
    for s in [store, reference]:
        await s.aput(ns, "k1", {"val": 1})
        item = await s.aget(ns, "k1")
        assert item is not None
        assert item.value == {"val": 1}

async def test_delete(store, reference):
    ns = ("test", "ns")
    for s in [store, reference]:
        await s.aput(ns, "k1", {"val": 1})
        await s.adelete(ns, "k1")
        assert await s.aget(ns, "k1") is None

async def test_search_prefix(store, reference):
    for s in [store, reference]:
        await s.aput(("user", "memories"), "m1", {"text": "likes pizza"})
        results = await s.asearch(("user",))
        assert any(r.key == "m1" for r in results)
```

### 다음 단계

- [Agent Server에 사용자 지정 스토어 추가하기](https://docs.langchain.com/langsmith/custom-store): 구현 배포하기
- [체크포인터](checkpointers.md): 스레드 범위의 상태 지속성
