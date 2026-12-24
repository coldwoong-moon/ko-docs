<!-- 원문: https://docs.langchain.com/langsmith/resource-auth | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 대화를 비공개로 만들기

이 튜토리얼에서는 [지난 튜토리얼에서 만든 챗봇](set-up-custom-auth.md)을 확장해 각 사용자에게 자신만의 비공개 대화를 제공합니다. 사용자가 자신의 스레드만 볼 수 있도록 [리소스 수준 접근 제어](auth.md#single-owner-resources)를 추가합니다.

![권한 부여 흐름: 인증 후 권한 부여 핸들러가 각 리소스에 owner=사용자 ID 태그를 붙이고, 사용자가 자신의 스레드만 볼 수 있도록 필터를 반환합니다.](../../langsmith/img/authorization.png.webp)

## 사전 준비 사항

이 튜토리얼을 시작하기 전에 [첫 번째 튜토리얼의 봇](set-up-custom-auth.md)이 오류 없이 실행되는지 확인하세요.

## 1. 리소스 권한 부여 추가하기

지난 튜토리얼에서 [`Auth`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth) 객체로 [인증 함수](auth.md#authentication)를 등록했고, LangSmith가 이 함수로 들어오는 요청의 bearer 토큰을 검증했다는 점을 떠올려 보세요. 이제 이 객체로 **권한 부여** 핸들러를 등록합니다.

권한 부여 핸들러는 인증이 성공한 **뒤에** 실행되는 함수입니다. 이 핸들러는 리소스에 [메타데이터](auth.md#filter-operations)(예: 소유자)를 추가하고 각 사용자가 볼 수 있는 것을 필터링할 수 있습니다.

`src/security/auth.py`를 업데이트해 모든 요청에서 실행되는 권한 부여 핸들러를 하나 추가합니다.

```python title="src/security/auth.py" hl_lines="29 30 31 32 33 34 35 36 37 38 39"
from langgraph_sdk import Auth

# Keep our test users from the previous tutorial
VALID_TOKENS = {
    "user1-token": {"id": "user1", "name": "Alice"},
    "user2-token": {"id": "user2", "name": "Bob"},
}

auth = Auth()

@auth.authenticate
async def get_current_user(authorization: str | None) -> Auth.types.MinimalUserDict:
    """Our authentication handler from the previous tutorial."""
    assert authorization
    scheme, token = authorization.split()
    assert scheme.lower() == "bearer"

    if token not in VALID_TOKENS:
        raise Auth.exceptions.HTTPException(status_code=401, detail="Invalid token")

    user_data = VALID_TOKENS[token]
    return {
        "identity": user_data["id"],
    }

@auth.on
async def add_owner(
    ctx: Auth.types.AuthContext,  # Contains info about the current user
    value: dict,  # The resource being created/accessed
):
    """Make resources private to their creator."""
    # Examples:
    # ctx: AuthContext(
    #     permissions=[],
    #     user=ProxyUser(
    #         identity='user1',
    #         is_authenticated=True,
    #         display_name='user1'
    #     ),
    #     resource='threads',
    #     action='create_run'
    # )
    # value:
    # {
    #     'thread_id': UUID('1e1b2733-303f-4dcd-9620-02d370287d72'),
    #     'assistant_id': UUID('fe096781-5601-53d2-b2f6-0d3403f7e9ca'),
    #     'run_id': UUID('1efbe268-1627-66d4-aa8d-b956b0f02a41'),
    #     'status': 'pending',
    #     'metadata': {},
    #     'prevent_insert_if_inflight': True,
    #     'multitask_strategy': 'reject',
    #     'if_not_exists': 'reject',
    #     'after_seconds': 0,
    #     'kwargs': {
    #         'input': {'messages': [{'role': 'user', 'content': 'Hello!'}]},
    #         'command': None,
    #         'config': {
    #             'configurable': {
    #                 'langgraph_auth_user': ... Your user object...
    #                 'langgraph_auth_user_id': 'user1'
    #             }
    #         },
    #         'stream_mode': ['values'],
    #         'interrupt_before': None,
    #         'interrupt_after': None,
    #         'webhook': None,
    #         'feedback_keys': None,
    #         'temporary': False,
    #         'subgraphs': False
    #     }
    # }

    # Does 2 things:
    # 1. Add the user's ID to the resource's metadata. Each LangGraph resource has a `metadata` dict that persists with the resource.
    # this metadata is useful for filtering in read and update operations
    # 2. Return a filter that lets users only see their own resources
    filters = {"owner": ctx.user.identity}
    metadata = value.setdefault("metadata", {})
    metadata.update(filters)

    # Only let users see their own resources
    return filters
```

핸들러는 두 개의 매개변수를 받습니다.

1. `ctx`([AuthContext](https://reference.langchain.com/python/langgraph-sdk/auth/types/AuthContext)): 현재 `user`, 사용자의 `permissions`, `resource`("threads", "crons", "assistants"), 수행 중인 `action`("create", "read", "update", "delete", "search", "create_run")에 관한 정보를 담습니다
2. `value`(`dict`): 만들거나 접근하는 데이터입니다. 이 dict의 내용은 접근하는 리소스와 작업에 따라 달라집니다. 범위를 더 좁힌 접근 제어를 얻는 방법은 아래의 [범위가 지정된 권한 부여 핸들러 추가하기](#scoped-authorization)를 참고하세요.

이 간단한 핸들러가 두 가지 일을 한다는 점에 주목하세요.

1. 사용자의 ID를 리소스의 메타데이터에 추가합니다.
2. 사용자가 자신이 소유한 리소스만 볼 수 있도록 메타데이터 필터를 반환합니다.

## 2. 비공개 대화 테스트하기

권한 부여를 테스트합니다. 올바르게 설정했다면 모든 메시지에 ✅가 표시됩니다. 개발 서버가 실행 중이어야 합니다(`langgraph dev`를 실행하세요).

```python
from langgraph_sdk import get_client

# Create clients for both users
alice = get_client(
    url="http://localhost:2024",
    headers={"Authorization": "Bearer user1-token"}
)

bob = get_client(
    url="http://localhost:2024",
    headers={"Authorization": "Bearer user2-token"}
)

# Alice creates an assistant
alice_assistant = await alice.assistants.create()
print(f"✅ Alice created assistant: {alice_assistant['assistant_id']}")

# Alice creates a thread and chats
alice_thread = await alice.threads.create()
print(f"✅ Alice created thread: {alice_thread['thread_id']}")

await alice.runs.create(
    thread_id=alice_thread["thread_id"],
    assistant_id="agent",
    input={"messages": [{"role": "user", "content": "Hi, this is Alice's private chat"}]}
)

# Bob tries to access Alice's thread
try:
    await bob.threads.get(alice_thread["thread_id"])
    print("❌ Bob shouldn't see Alice's thread!")
except Exception as e:
    print("✅ Bob correctly denied access:", e)

# Bob creates his own thread
bob_thread = await bob.threads.create()
await bob.runs.create(
    thread_id=bob_thread["thread_id"],
    assistant_id="agent",
    input={"messages": [{"role": "user", "content": "Hi, this is Bob's private chat"}]}
)
print(f"✅ Bob created his own thread: {bob_thread['thread_id']}")

# List threads - each user only sees their own
alice_threads = await alice.threads.search()
bob_threads = await bob.threads.search()
print(f"✅ Alice sees {len(alice_threads)} thread")
print(f"✅ Bob sees {len(bob_threads)} thread")
```

출력은 다음과 같습니다.

```bash
✅ Alice created assistant: fc50fb08-78da-45a9-93cc-1d3928a3fc37
✅ Alice created thread: 533179b7-05bc-4d48-b47a-a83cbdb5781d
✅ Bob correctly denied access: Client error '404 Not Found' for url 'http://localhost:2024/threads/533179b7-05bc-4d48-b47a-a83cbdb5781d'
For more information check: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/404
✅ Bob created his own thread: 437c36ed-dd45-4a1e-b484-28ba6eca8819
✅ Alice sees 1 thread
✅ Bob sees 1 thread
```

이 결과는 다음을 의미합니다.

1. 각 사용자는 자신의 스레드를 만들고 그 안에서 대화할 수 있습니다
2. 사용자는 서로의 스레드를 볼 수 없습니다
3. 스레드 목록에는 자신의 스레드만 표시됩니다

<a id="scoped-authorization"></a>

## 3. 범위가 지정된 권한 부여 핸들러 추가하기

광범위한 `@auth.on` 핸들러는 모든 [권한 부여 이벤트](auth.md#supported-resources)와 일치합니다. 간결하지만 `value` dict의 내용 범위가 명확하지 않고 모든 리소스에 같은 사용자 수준 접근 제어가 적용됩니다. 더 세밀하게 제어하려면 리소스에 대한 특정 작업을 따로 제어할 수도 있습니다.

`src/security/auth.py`를 업데이트해 특정 리소스 타입용 핸들러를 추가합니다.

```python
# Keep our previous handlers...

from langgraph_sdk import Auth

@auth.on.threads.create
async def on_thread_create(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.create.value,
):
    """Add owner when creating threads.

    This handler runs when creating new threads and does two things:
    1. Sets metadata on the thread being created to track ownership
    2. Returns a filter that ensures only the creator can access it
    """
    # Example value:
    #  {'thread_id': UUID('99b045bc-b90b-41a8-b882-dabc541cf740'), 'metadata': {}, 'if_exists': 'raise'}

    # Add owner metadata to the thread being created
    # This metadata is stored with the thread and persists
    metadata = value.setdefault("metadata", {})
    metadata["owner"] = ctx.user.identity

    # Return filter to restrict access to just the creator
    return {"owner": ctx.user.identity}

@auth.on.threads.read
async def on_thread_read(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.read.value,
):
    """Only let users read their own threads.

    This handler runs on read operations. We don't need to set
    metadata since the thread already exists - we just need to
    return a filter to ensure users can only see their own threads.
    """
    return {"owner": ctx.user.identity}

@auth.on.assistants
async def on_assistants(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.assistants.value,
):
    # For illustration purposes, we will deny all requests
    # that touch the assistants resource
    # Example value:
    # {
    #     'assistant_id': UUID('63ba56c3-b074-4212-96e2-cc333bbc4eb4'),
    #     'graph_id': 'agent',
    #     'config': {},
    #     'metadata': {},
    #     'name': 'Untitled'
    # }
    raise Auth.exceptions.HTTPException(
        status_code=403,
        detail="User lacks the required permissions.",
    )

# Assumes you organize information in store like (user_id, resource_type, resource_id)
@auth.on.store()
async def authorize_store(ctx: Auth.types.AuthContext, value: dict):
    # The "namespace" field for each store item is a tuple you can think of as the directory of an item.
    namespace: tuple = value["namespace"]
    assert namespace[0] == ctx.user.identity, "Not authorized"
```

이제 하나의 전역 핸들러 대신 다음 각각을 위한 핸들러가 있다는 점에 주목하세요.

1. 스레드 만들기
2. 스레드 읽기
3. 어시스턴트에 접근하기
4. 저장소에 접근하기

앞의 두 개는 각 리소스에 대한 특정 **작업**과 일치하고([리소스 작업](auth.md#resource-specific-handlers) 참고), 뒤의 두 개(`@auth.on.assistants`와 `@auth.on.store`)는 `assistants`와 `store` 리소스에 대한 *모든* 작업과 일치합니다. 각 요청에 대해 LangGraph는 접근하는 리소스와 작업에 일치하는 가장 구체적인 핸들러를 실행합니다. 즉, 범위가 넓은 "`@auth.on`" 핸들러 대신 위의 네 핸들러가 실행됩니다.

저장소 권한 부여는 스레드나 어시스턴트와 다르게 작동합니다. 저장소 격리 패턴과 장단점은 [사용자별로 저장소 격리하기](https://docs.langchain.com/langsmith/store-auth)를 참고하세요.

테스트 파일에 다음 테스트 코드를 추가해 보세요.

```python
# ... Same as before
# Try creating an assistant. This should fail
try:
    await alice.assistants.create("agent")
    print("❌ Alice shouldn't be able to create assistants!")
except Exception as e:
    print("✅ Alice correctly denied access:", e)

# Try searching for assistants. This also should fail
try:
    await alice.assistants.search()
    print("❌ Alice shouldn't be able to search assistants!")
except Exception as e:
    print("✅ Alice correctly denied access to searching assistants:", e)

# Alice can still create threads
alice_thread = await alice.threads.create()
print(f"✅ Alice created thread: {alice_thread['thread_id']}")
```

출력은 다음과 같습니다.

```bash
✅ Alice created thread: dcea5cd8-eb70-4a01-a4b6-643b14e8f754
✅ Bob correctly denied access: Client error '404 Not Found' for url 'http://localhost:2024/threads/dcea5cd8-eb70-4a01-a4b6-643b14e8f754'
For more information check: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/404
✅ Bob created his own thread: 400f8d41-e946-429f-8f93-4fe395bc3eed
✅ Alice sees 1 thread
✅ Bob sees 1 thread
✅ Alice correctly denied access:
For more information check: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/500
✅ Alice correctly denied access to searching assistants:
```

축하합니다! 각 사용자가 자신만의 비공개 대화를 갖는 챗봇을 만들었습니다. 이 시스템은 간단한 토큰 기반 인증을 사용하지만, 이 권한 부여 패턴은 실제 인증 시스템을 구현할 때도 작동합니다. 다음 튜토리얼에서는 OAuth2를 사용해 테스트 사용자를 실제 사용자 계정으로 바꿉니다.

## 다음 단계

이제 리소스에 대한 접근을 제어할 수 있으니 다음을 진행해 볼 수 있습니다.

1. [인증 제공자 연결하기](https://docs.langchain.com/langsmith/add-auth-server)로 넘어가 실제 사용자 계정을 추가합니다.
2. [권한 부여 패턴](auth.md#authorization)을 더 읽어 봅니다.
3. 이 튜토리얼에서 사용한 인터페이스와 메서드의 자세한 내용은 [API 레퍼런스](https://reference.langchain.com/python/langgraph-sdk/auth/Auth)를 확인합니다.
