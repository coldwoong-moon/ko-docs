<!-- 원문: https://docs.langchain.com/langsmith/store-auth | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자별로 스토어 데이터 격리하기

인증 핸들러를 사용해 LangSmith Agent Server에서 장기 스토어 데이터의 범위를 인증된 사용자별로 제한합니다.

모든 [Agent Server](agent-server.md#persistence)에는 장기 메모리와 스레드 간 데이터를 위한 Postgres 기반 [스토어](https://docs.langchain.com/oss/python/langgraph/stores)가 포함되어 있습니다. 기본적으로 스토어 네임스페이스는 모든 호출자가 공유합니다. 각 사용자에게 격리된 자체 스토어를 제공하려면 [사용자 지정 인증](custom-auth.md)을 구성하고, 네임스페이스에 인증된 사용자의 ID가 포함되도록 다시 쓰는 스토어 [인가 핸들러](auth.md#authorization)를 추가하세요.

이 가이드는 LangSmith Agent Server에서 이 격리를 구성하는 방법을 보여 줍니다. 사용자 지정 인증을 활성화한 [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) 배포에서도 같은 패턴을 사용할 수 있습니다.

## 작동 방식

스토어 항목은 **네임스페이스**(namespace) 튜플(예: `("memories", "preferences")`)과 **키**(key)로 구성됩니다. 스레드나 어시스턴트와 달리 스토어 네임스페이스는 애플리케이션이 정의하므로 인가가 다르게 동작합니다.

1. `@auth.authenticate` 핸들러가 호출자를 검증하고 사용자마다 고유한 `identity`를 반환합니다.
2. `@auth.on.store` 핸들러가 네임스페이스가 해당 ID로 시작하는지 **검증**하거나, 네임스페이스 앞에 ID를 붙이도록 **다시 씁니다**.
3. 서버는 검증되거나 다시 쓰인 네임스페이스를 실제 읽기나 쓰기에 사용합니다.

자동 접두사 다시 쓰기를 사용할 때 논리적 네임스페이스 `("memories",)`에 쓰는 사용자는 실제로 `("user-123", "memories")`에 데이터를 저장합니다. 다른 사용자의 요청은 `("user-456", ...)`로 범위가 제한되므로 그 데이터를 읽거나 덮어쓸 수 없습니다.

!!! note

    스토어 인가 핸들러는 **변경 가능한** `value` 딕셔너리를 받습니다. `value["namespace"]`를 변경하면 해당 작업에 적용됩니다. 스레드에서처럼 메타데이터 필터를 반환하지 않습니다.

## 사전 준비

- [사용자 지정 인증](set-up-custom-auth.md)이 구성된 Agent Server
- 최종 사용자마다 안정적이고 고유한 `identity`를 반환하는 `@auth.authenticate` 핸들러

## LangSmith Agent Server에서 인증 구성하기 {#configure-auth-in-langsmith-deployment}

[`langgraph.json`](application-structure.md#configuration-file-concepts)에서 배포가 인증 모듈을 가리키게 합니다.

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./src/agent/graph.py:graph"
  },
  "auth": {
    "path": "./src/security/auth.py:auth"
  }
}
```

`auth` 객체는 `langgraph_sdk.Auth`의 인스턴스(일반적으로 이름은 `auth`)를 노출해야 합니다.

## 스토어 인가 패턴 선택하기

스토어를 격리하려면 `@auth.on.store` 핸들러가 필요합니다. 흔히 쓰는 두 가지 패턴이 잘 맞으며, 사용자 범위 지정을 어디에 둘지에 따라 하나를 선택하세요.

| 패턴 | 사용자 범위를 설정하는 곳 | 적합한 경우 |
| --- | --- | --- |
| **명시적 네임스페이스 + 거부** | 애플리케이션 코드가 모든 네임스페이스의 맨 앞에 `user_id`를 넣음 | 이미 그래프 코드에 사용자 ID를 전달하고 있거나, 네임스페이스에 전체 저장 경로가 드러나기를 원할 때 |
| **자동 접두사 다시 쓰기** | 인증 핸들러가 논리적 네임스페이스 앞에 `ctx.user.identity`를 붙임 | 더 단순한 에이전트 코드와 API 계층에서의 투명한 격리를 원할 때 |

두 패턴 모두 모든 스토어 작업(`put`, `get`, `search`, `delete`, `list_namespaces`)을 처리하는 단일 `@auth.on.store` 핸들러를 사용합니다. `@auth.on.store.put` 같은 작업별 핸들러는 작업마다 다른 규칙을 적용하려는 경우에만 필요합니다.

!!! tip

    처리되지 않은 요청을 거부하는 전역 `@auth.on` 핸들러를 사용한다면, 스토어 작업이 허용되도록 `@auth.on.store`를 명시적으로 등록하세요. 작업별 핸들러 이름은 [Auth 레퍼런스](https://reference.langchain.com/python/langgraph-sdk/auth/Auth)를 참고하세요.

### 명시적 네임스페이스 + 거부

애플리케이션 코드가 모든 네임스페이스의 첫 번째 세그먼트로 사용자의 ID를 포함합니다(예: `("user-123", "memories")`). 인증 핸들러는 호출자가 그 접두사와 일치하는지 검증하고 일치하지 않으면 거부합니다.

```python
from langgraph_sdk import Auth

auth = Auth()

# ... your @auth.authenticate handler ...

@auth.on.store
async def authorize_store(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.store.value,
):
    """Require the user identity as the first namespace segment."""
    namespace = tuple(value["namespace"])
    if not namespace or namespace[0] != ctx.user.identity:
        raise Auth.exceptions.HTTPException(
            status_code=403,
            detail="Not authorized to access this namespace.",
        )
```

이 패턴은 그래프 코드에 저장 구조를 명시적으로 드러냅니다. 인증된 사용자가 `user-123`이면 네임스페이스 `("user-456", "memories")`에 대한 요청은 즉시 실패합니다. 대신 에이전트의 모든 스토어 호출에 사용자 접두사를 포함해야 하며, 이 값은 보통 `config["configurable"]["langgraph_auth_user_id"]` 같은 런타임 컨텍스트에서 가져옵니다.

### 자동 접두사 다시 쓰기

애플리케이션 코드는 사용자 접두사가 없는 논리적 네임스페이스를 사용합니다(예: `("memories", "preferences")`). 인증 핸들러가 모든 스토어 작업에서 인증된 사용자의 ID를 앞에 붙입니다.

```python
from langgraph_sdk import Auth

auth = Auth()

# ... your @auth.authenticate handler ...

@auth.on.store
async def scope_store(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.store.value,
):
    """Isolate store data per user by rewriting namespaces."""
    namespace = tuple(value["namespace"]) if value.get("namespace") else ()
    if not namespace or namespace[0] != ctx.user.identity:
        namespace = (ctx.user.identity, *namespace)
    value["namespace"] = namespace
```

클라이언트가 접두사 없이 `list_namespaces`를 호출하면 `value["namespace"]`는 비어 있습니다. 위 핸들러는 빈 네임스페이스를 `(ctx.user.identity,)`로 처리하므로 사용자는 자신의 네임스페이스만 볼 수 있습니다.

이 패턴에서는 인증 계층이 사용자 격리를 투명하게 처리하므로 에이전트 코드가 더 단순합니다. 대신 애플리케이션 코드에서도 네임스페이스에 접두사를 붙이면 안 됩니다. 그러면 데이터 범위가 이중으로 지정되어 읽기가 깨집니다. 인증 다시 쓰기 **또는** 애플리케이션 수준 네임스페이스 중 하나의 범위 지정 계층만 선택하고, 둘 다 사용하지 마세요.

## 에이전트 코드에서 네임스페이스 사용하기

자동 접두사 다시 쓰기를 사용하면 그래프 코드는 사용자 접두사가 없는 논리적 네임스페이스를 사용합니다. 인증 계층이 요청 시점에 사용자 범위를 자동으로 추가합니다. 그래프 노드나 도구(예: `graph.py`)에 다음을 넣으세요.

```python
from langgraph.store.base import BaseStore

async def save_preference(state: State, *, store: BaseStore):
    await store.aput(
        ("memories", "preferences"),  # logical namespace
        "settings",
        {"theme": "dark"},
    )

async def load_preference(state: State, *, store: BaseStore):
    item = await store.aget(
        ("memories", "preferences"),
        "settings",
    )
    return item.value if item else {}
```

사용자 A가 스토어 API를 호출하면 서버는 `("user-a", "memories", "preferences")`에 데이터를 저장합니다. 사용자 B의 요청은 그 네임스페이스에 절대 도달하지 않습니다.

**명시적 네임스페이스 + 거부**를 사용한다면 대신 그래프 코드의 모든 네임스페이스에 사용자 ID를 포함하세요.

```python
from langchain_core.runnables import RunnableConfig
from langgraph.store.base import BaseStore

async def save_preference(state: State, *, store: BaseStore, config: RunnableConfig):
    user_id = config["configurable"]["langgraph_auth_user_id"]
    await store.aput(
        (user_id, "memories", "preferences"),
        "settings",
        {"theme": "dark"},
    )
```

### Deep Agents와 StoreBackend

[Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)를 [`StoreBackend`](https://reference.langchain.com/python/deepagents/backends/store/StoreBackend)와 함께 사용한다면 네임스페이스 팩토리를 인증 범위가 지정된 구조에 맞추세요. 인증이 `ctx.user.identity`를 앞에 붙이는 경우에는 백엔드에서 논리적 네임스페이스를 사용하고 사용자 격리는 인증에 맡기세요.

```python
from deepagents.backends import StoreBackend

StoreBackend(
    namespace=lambda rt: ("memories",),  # auth adds user identity
)
```

또는 그래프 안에서 사용자별로 범위를 지정한다면(예: `rt.server_info.user.identity` 사용) 인증 핸들러가 네임스페이스에 접두사를 이중으로 붙이지 않는지 확인하세요. 인증 다시 쓰기 **또는** 애플리케이션 수준 네임스페이스 중 하나의 범위 지정 계층만 선택하고, 둘 다 사용하지 마세요.

네임스페이스 설계에 대한 자세한 내용은 [Deep Agents 백엔드](https://docs.langchain.com/oss/python/deepagents/backends#namespace-factories)와 [사용자 범위 메모리](https://docs.langchain.com/oss/python/deepagents/memory#user-scoped-memory)를 참고하세요.

## 스토어 격리 테스트하기

`langgraph dev`를 실행하고 인증 핸들러에 테스트 사용자 두 명을 구성한 상태에서 스토어 데이터가 사용자 간에 새지 않는지 확인합니다.

```python
import asyncio

from langgraph_sdk import get_client

async def main():
    alice = get_client(
        url="http://localhost:60058",
        headers={"Authorization": "Bearer user1-token"},
    )
    bob = get_client(
        url="http://localhost:60058",
        headers={"Authorization": "Bearer user2-token"},
    )

    # Alice writes a store item
    await alice.store.put_item(
        ["memories"],
        key="note",
        value={"text": "Alice private note"},
    )

    # Bob cannot read Alice's item
    bob_item = await bob.store.get_item(["memories"], key="note")
    if bob_item is None or bob_item["value"]["text"] != "Alice private note":
        print("✅ Bob correctly denied access to Alice's item")
    else:
        print("❌ Bob should not see Alice's store item")

    # Bob writes his own item at the same logical namespace
    await bob.store.put_item(
        ["memories"],
        key="note",
        value={"text": "Bob private note"},
    )

    alice_item = await alice.store.get_item(["memories"], key="note")
    bob_item = await bob.store.get_item(["memories"], key="note")
    assert alice_item["value"]["text"] == "Alice private note"
    assert bob_item["value"]["text"] == "Bob private note"
    print("✅ Each user sees only their own store data")

if __name__ == "__main__":
    asyncio.run(main())
```

## 스레드 격리와 결합하기

스토어 격리와 [스레드 격리](resource-auth.md)는 서로 다른 문제를 해결합니다.

| 관심사 | 메커니즘 | 범위 |
| --- | --- | --- |
| 대화 기록 | 스레드 메타데이터 필터(`owner`) | 스레드별 체크포인트와 메시지 |
| 장기 메모리 | 스토어 네임스페이스 다시 쓰기 | 스레드 간 메모리, 선호 설정, 문서 |

다중 사용자 에이전트에서는 둘 다 구성하세요. 스레드와 실행의 범위 지정은 [대화를 비공개로 만들기](resource-auth.md)를 참고하세요.

## 함께 보기

- [인증과 접근 제어](auth.md)
- [사용자 지정 인증 설정하기](set-up-custom-auth.md)
- [대화를 비공개로 만들기](resource-auth.md)
- [배포에서의 시맨틱 검색](semantic-search.md)
- [LangGraph 스토어](https://docs.langchain.com/oss/python/langgraph/stores)
