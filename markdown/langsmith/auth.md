<!-- 원문: https://docs.langchain.com/langsmith/auth | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 인증과 접근 제어

LangSmith는 대부분의 인증 방식과 통합할 수 있는 유연한 인증 및 인가 시스템을 제공합니다.

## 핵심 개념

### 인증과 인가의 차이

두 용어는 자주 혼용되지만 서로 다른 보안 개념을 나타냅니다.

* [**인증(Authentication)**](#authentication)("AuthN")은 *누구인지* 확인합니다. 모든 요청에 대해 미들웨어로 실행됩니다.
* [**인가(Authorization)**](#authorization)("AuthZ")는 *무엇을 할 수 있는지* 결정합니다. 리소스별로 사용자의 권한과 역할을 검증합니다.

LangSmith에서 인증은 [`@auth.authenticate`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth/authenticate) 핸들러가, 인가는 [`@auth.on`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth/on) 핸들러가 처리합니다.

## 기본 보안 모델

LangSmith는 서로 다른 보안 기본값을 제공합니다.

### LangSmith

* 기본적으로 LangSmith API 키를 사용합니다.
* `x-api-key` 헤더에 유효한 API 키가 필요합니다.
* 인증 핸들러로 사용자 지정할 수 있습니다.
* [`langgraph.json`](cli.md#configuration-file)에서 `auth.allow_langsmith_api_keys`가 `true`이면 사용자 지정 인증과 함께 LangSmith API 키도 받을 수 있습니다(Agent Server v0.14.0rc2+).

!!! note

    **사용자 지정 인증**
    사용자 지정 인증은 LangSmith의 모든 요금제에서 **지원됩니다**.

### 셀프 호스팅

* 기본 인증이 없습니다.
* 보안 모델을 자유롭게 구현할 수 있습니다.
* 인증과 인가의 모든 측면을 직접 제어합니다.

## 시스템 아키텍처

일반적인 인증 구성에는 세 가지 주요 구성 요소가 있습니다.

1. **인증 제공자**(ID 제공자/IdP)

    * 사용자 ID와 자격 증명을 관리하는 전용 서비스입니다.
    * 사용자 등록, 로그인, 비밀번호 재설정 등을 처리합니다.
    * 인증에 성공하면 토큰(JWT, 세션 토큰 등)을 발급합니다.
    * 예: Auth0, Supabase Auth, Okta 또는 자체 인증 서버

2. **Agent Server**(리소스 서버)

    * 비즈니스 로직과 보호된 리소스가 있는 에이전트 또는 LangGraph 애플리케이션입니다.
    * 인증 제공자를 통해 토큰을 검증합니다.
    * 사용자 ID와 권한에 따라 접근 제어를 적용합니다.
    * 사용자 자격 증명을 직접 저장하지 않습니다.

3. **클라이언트 애플리케이션**(프런트엔드)

    * 웹 앱, 모바일 앱 또는 API 클라이언트입니다.
    * 시간에 민감한 사용자 자격 증명을 수집해 인증 제공자로 보냅니다.
    * 인증 제공자에게서 토큰을 받습니다.
    * Agent Server로 보내는 요청에 이 토큰을 포함합니다.

이 구성 요소들은 일반적으로 다음과 같이 상호작용합니다.

```mermaid
sequenceDiagram
    participant Client as Client App
    participant Auth as Auth Provider
    participant LG as Agent Server

    Client->>Auth: 1. Login (username/password)
    Auth-->>Client: 2. Return token
    Client->>LG: 3. Request with token
    Note over LG: 4. Validate token (@auth.authenticate)
    LG-->>Auth:  5. Fetch user info
    Auth-->>LG: 6. Confirm validity
    Note over LG: 7. Apply access control (@auth.on.*)
    LG-->>Client: 8. Return resources
```

LangGraph의 [`@auth.authenticate`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth/authenticate) 핸들러는 4~6단계를 처리하고, [`@auth.on`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth/on) 핸들러는 7단계를 구현합니다.

## 인증

LangGraph의 인증은 모든 요청에서 미들웨어로 실행됩니다. [`@auth.authenticate`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth/authenticate) 핸들러는 요청 정보를 받아 다음을 수행해야 합니다.

1. 자격 증명을 검증합니다.
2. 유효하면 사용자의 ID와 사용자 정보가 담긴 [사용자 정보](https://reference.langchain.com/python/langgraph-sdk/auth/types/MinimalUserDict)를 반환합니다.
3. 유효하지 않으면 [HTTP 예외](https://reference.langchain.com/python/langgraph-sdk/auth/exceptions/HTTPException)나 AssertionError를 발생시킵니다.

```python
from langgraph_sdk import Auth

auth = Auth()

@auth.authenticate
async def authenticate(headers: dict) -> Auth.types.MinimalUserDict:
    # Validate credentials (e.g., API key, JWT token)
    api_key = headers.get(b"x-api-key")
    if not api_key or not is_valid_key(api_key):
        raise Auth.exceptions.HTTPException(
            status_code=401,
            detail="Invalid API key"
        )

    # Return user info - only identity and is_authenticated are required
    # Add any additional fields you need for authorization
    return {
        "identity": "user-123",        # Required: unique user identifier
        "is_authenticated": True,      # Optional: assumed True by default
        "permissions": ["read", "write"], # Optional: for permission-based auth
        # You can add more custom fields if you want to implement other auth patterns
        "role": "admin",
        "org_id": "org-456"

    }
```

반환된 사용자 정보는 다음에서 사용할 수 있습니다.

* 인가 핸들러에서는 [`ctx.user`](https://reference.langchain.com/python/langgraph-sdk/auth/types/AuthContext)로 사용합니다.
* 애플리케이션에서는 `config["configuration"]["langgraph_auth_user"]`로 사용합니다.

??? note "지원되는 매개변수"

    [`@auth.authenticate`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth/authenticate) 핸들러는 다음 매개변수 중 어느 것이든 이름으로 받을 수 있습니다.

    * request (Request): 원시 ASGI 요청 객체
    * path (str): 요청 경로. 예: `"/threads/abcd-1234-abcd-1234/runs/abcd-1234-abcd-1234/stream"`
    * method (str): HTTP 메서드. 예: `"GET"`
    * path_params (dict[str, str]): URL 경로 매개변수. 예: `{"thread_id": "abcd-1234-abcd-1234", "run_id": "abcd-1234-abcd-1234"}`
    * query_params (dict[str, str]): URL 쿼리 매개변수. 예: `{"stream": "true"}`
    * headers (dict[bytes, bytes]): 요청 헤더
    * authorization (str | None): Authorization 헤더 값(예: `"Bearer <token>"`)

    많은 튜토리얼에서는 간결함을 위해 "authorization" 매개변수만 보여 주지만, 사용자 지정 인증 방식을 구현하는 데 필요하면 더 많은 정보를 받을 수 있습니다.

### 에이전트 인증

사용자 지정 인증은 위임된 접근을 허용합니다. `@auth.authenticate`에서 반환한 값은 실행 컨텍스트에 추가되어, 에이전트가 사용자를 대신해 리소스에 접근할 수 있는 사용자 범위의 자격 증명을 갖게 됩니다.

```mermaid
sequenceDiagram
  %% Actors
  participant ClientApp as Client
  participant AuthProv  as Auth Provider
  participant LangGraph as Agent Server
  participant SecretStore as Secret Store
  participant ExternalService as External Service

  %% Platform login / AuthN
  ClientApp  ->> AuthProv: 1. Login (username / password)
  AuthProv   -->> ClientApp: 2. Return token
  ClientApp  ->> LangGraph: 3. Request with token

  Note over LangGraph: 4. Validate token (@auth.authenticate)
  LangGraph  -->> AuthProv: 5. Fetch user info
  AuthProv   -->> LangGraph: 6. Confirm validity

  %% Fetch user tokens from secret store
  LangGraph  ->> SecretStore: 6a. Fetch user tokens
  SecretStore -->> LangGraph: 6b. Return tokens

  Note over LangGraph: 7. Apply access control (@auth.on.*)

  %% External Service round-trip
  LangGraph  ->> ExternalService: 8. Call external service (with header)
  Note over ExternalService: 9. External service validates header and executes action
  ExternalService  -->> LangGraph: 10. Service response

  %% Return to caller
  LangGraph  -->> ClientApp: 11. Return resources
```

인증이 끝나면 플랫폼은 특별한 설정 객체를 만들어 configurable 컨텍스트를 통해 그래프와 모든 노드에 전달합니다.
이 객체에는 [`@auth.authenticate`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth/authenticate) 핸들러에서 반환한 사용자 지정 필드를 포함해 현재 사용자에 대한 정보가 들어 있습니다.

에이전트가 사용자를 대신해 동작하게 하려면 [사용자 지정 인증 미들웨어](custom-auth.md)를 사용하세요. 그러면 에이전트가 사용자를 대신해 MCP 서버, 외부 데이터베이스, 다른 에이전트와 같은 외부 시스템과 상호작용할 수 있습니다.

자세한 내용은 [사용자 지정 인증 사용하기](custom-auth.md#enable-agent-authentication) 안내를 참고하세요.

### MCP를 사용한 에이전트 인증

MCP 서버에 에이전트를 인증하는 방법은 [MCP 개념 안내](https://docs.langchain.com/oss/python/langchain/mcp)를 참고하세요.

## 인가

인증 후 LangGraph는 [`@auth.on`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth) 핸들러를 호출해 특정 리소스(예: 스레드, 어시스턴트, 크론)에 대한 접근을 제어합니다. 이 핸들러는 다음을 할 수 있습니다.

1. `value["metadata"]` 딕셔너리를 직접 변경해 리소스를 만들 때 저장할 메타데이터를 추가합니다. 각 작업에서 값이 가질 수 있는 타입 목록은 [지원되는 작업 표](#supported-actions)를 참고하세요.
2. [필터 딕셔너리](#filter-operations)를 반환해 검색/나열 또는 읽기 작업 중에 메타데이터로 리소스를 필터링합니다.
3. 접근이 거부되면 HTTP 예외를 발생시킵니다.

간단한 사용자 범위 접근 제어만 구현하려면 모든 리소스와 작업에 하나의 [`@auth.on`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth) 핸들러를 사용할 수 있습니다. 리소스와 작업에 따라 다르게 제어하려면 [리소스별 핸들러](#resource-specific-handlers)를 사용할 수 있습니다. 접근 제어를 지원하는 리소스의 전체 목록은 [지원되는 리소스](#supported-resources) 절을 참고하세요.

```python
@auth.on
async def add_owner(
    ctx: Auth.types.AuthContext,
    value: dict  # The payload being sent to this access method
) -> dict:  # Returns a filter dict that restricts access to resources
    """Authorize all access to threads, runs, crons, and assistants.

    This handler does two things:
        - Adds a value to resource metadata (to persist with the resource so it can be filtered later)
        - Returns a filter (to restrict access to existing resources)

    Args:
        ctx: Authentication context containing user info, permissions, the path, and
        value: The request payload sent to the endpoint. For creation
              operations, this contains the resource parameters. For read
              operations, this contains the resource being accessed.

    Returns:
        A filter dictionary that LangGraph uses to restrict access to resources.
        See [Filter Operations](#filter-operations) for supported operators.
    """
    # Create filter to restrict access to just this user's resources
    filters = {"owner": ctx.user.identity}

    # Get or create the metadata dictionary in the payload
    # This is where we store persistent info about the resource
    metadata = value.setdefault("metadata", {})

    # Add owner to metadata - if this is a create or update operation,
    # this information will be saved with the resource
    # So we can filter by it later in read operations
    metadata.update(filters)

    # Return filters to restrict access
    # These filters are applied to ALL operations (create, read, update, search, etc.)
    # to ensure users can only access their own resources
    return filters
```

<a id="resource-specific-handlers"></a>

### 리소스별 핸들러

[`@auth.on`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth) 데코레이터에 리소스 이름과 작업 이름을 이어 붙여 특정 리소스와 작업의 핸들러를 등록할 수 있습니다.
요청이 들어오면 해당 리소스 및 작업과 일치하는 가장 구체적인 핸들러가 호출됩니다. 아래는 특정 리소스와 작업의 핸들러를 등록하는 예제입니다. 구성은 다음과 같습니다.

1. 인증된 사용자는 스레드를 만들고, 스레드를 읽고, 스레드에서 실행을 만들 수 있습니다.
2. "assistants:create" 권한이 있는 사용자만 새 어시스턴트를 만들 수 있습니다.
3. 그 밖의 모든 엔드포인트(예: 어시스턴트 삭제, 크론, 스토어)는 모든 사용자에게 비활성화됩니다.

!!! tip

    **지원되는 핸들러**
    지원되는 리소스와 작업의 전체 목록은 아래 [지원되는 리소스](#supported-resources) 절을 참고하세요.

```python
# Generic / global handler catches calls that aren't handled by more specific handlers
@auth.on
async def reject_unhandled_requests(ctx: Auth.types.AuthContext, value: Any) -> False:
    print(f"Request to {ctx.path} by {ctx.user.identity}")
    raise Auth.exceptions.HTTPException(
        status_code=403,
        detail="Forbidden"
    )

# Matches the "thread" resource and all actions - create, read, update, delete, search
# Since this is **more specific** than the generic @auth.on handler, it will take precedence
# over the generic handler for all actions on the "threads" resource
@auth.on.threads
async def on_thread(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.value
):
    # Setting metadata on the thread being created
    # will ensure that the resource contains an "owner" field
    # Then any time a user tries to access this thread or runs within the thread,
    # we can filter by owner
    metadata = value.setdefault("metadata", {})
    metadata["owner"] = ctx.user.identity
    return {"owner": ctx.user.identity}

# Thread creation. This will match only on thread create actions
# Since this is **more specific** than both the generic @auth.on handler and the @auth.on.threads handler,
# it will take precedence for any "create" actions on the "threads" resources
@auth.on.threads.create
async def on_thread_create(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.create.value
):
    # Reject if the user does not have write access
    if "write" not in ctx.permissions:
        raise Auth.exceptions.HTTPException(
            status_code=403,
            detail="User lacks the required permissions."
        )
    # Setting metadata on the thread being created
    # will ensure that the resource contains an "owner" field
    # Then any time a user tries to access this thread or runs within the thread,
    # we can filter by owner
    metadata = value.setdefault("metadata", {})
    metadata["owner"] = ctx.user.identity
    return {"owner": ctx.user.identity}

# Reading a thread. Since this is also more specific than the generic @auth.on handler, and the @auth.on.threads handler,
# it will take precedence for any "read" actions on the "threads" resource
@auth.on.threads.read
async def on_thread_read(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.read.value
):
    # Since we are reading (and not creating) a thread,
    # we don't need to set metadata. We just need to
    # return a filter to ensure users can only see their own threads
    return {"owner": ctx.user.identity}

# Run creation, streaming, updates, etc.
# This takes precedenceover the generic @auth.on handler and the @auth.on.threads handler
@auth.on.threads.create_run
async def on_run_create(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.create_run.value
):
    metadata = value.setdefault("metadata", {})
    metadata["owner"] = ctx.user.identity
    # Inherit thread's access control
    return {"owner": ctx.user.identity}

# Assistant creation
@auth.on.assistants.create
async def on_assistant_create(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.assistants.create.value
):
    if "assistants:create" not in ctx.permissions:
        raise Auth.exceptions.HTTPException(
            status_code=403,
            detail="User lacks the required permissions."
        )
```

위 예제에서는 전역 핸들러와 리소스별 핸들러를 섞어 사용합니다. 각 요청은 가장 구체적인 핸들러가 처리하므로, `thread`를 만드는 요청은 `on_thread_create` 핸들러와 일치하지만 `reject_unhandled_requests` 핸들러와는 일치하지 않습니다. 반면 스레드를 `update`하는 요청은 해당 리소스와 작업에 대한 더 구체적인 핸들러가 없으므로 전역 핸들러가 처리합니다.

<a id="filter-operations"></a>

### 필터 작업

인가 핸들러는 `None`, 불리언 또는 필터 딕셔너리를 반환할 수 있습니다.

* `None`과 `True`는 "모든 하위 리소스에 대한 접근 허용"을 의미합니다.
* `False`는 "모든 하위 리소스에 대한 접근 거부(403 예외 발생)"를 의미합니다.
* 메타데이터 필터 딕셔너리는 리소스에 대한 접근을 제한합니다.

필터 딕셔너리는 리소스 메타데이터와 일치하는 키가 있는 딕셔너리입니다. 세 가지 연산자를 지원합니다.

* 기본값은 정확한 일치, 즉 아래 "$eq"의 줄임 표현입니다. 예를 들어 `{"owner": user_id}`는 메타데이터에 `{"owner": user_id}`가 있는 리소스만 포함합니다.
* `$eq`: 정확한 일치(예: `{"owner": {"$eq": user_id}}`). 위의 줄임 표현인 `{"owner": user_id}`와 같습니다.
* `$contains`: 리스트의 원소인지 여부(예: `{"allowed_users": {"$contains": user_id}}`) 또는 리스트 포함 여부(예: `{"allowed_users": {"$contains": [user_id_1, user_id_2]}}`). 여기의 값은 각각 리스트의 요소이거나 리스트 요소의 부분집합이어야 합니다. 저장된 리소스의 메타데이터는 리스트/컨테이너 타입이어야 합니다.

키가 여러 개인 딕셔너리는 논리 `AND` 필터로 취급됩니다. 예를 들어 `{"owner": org_id, "allowed_users": {"$contains": user_id}}`는 메타데이터의 "owner"가 `org_id`이고 "allowed_users" 리스트에 `user_id`가 있는 리소스와만 일치합니다.
자세한 내용은 [`Auth`](https://reference.langchain.com/python/langgraph-sdk/auth/Auth)(Auth) 레퍼런스를 참고하세요.

## 일반적인 접근 패턴

다음은 일반적인 인가 패턴입니다.

### 단일 소유자 리소스

이 일반적인 패턴을 사용하면 모든 스레드, 어시스턴트, 크론, 실행의 범위를 한 사용자로 지정할 수 있습니다. 일반적인 챗봇 스타일 앱처럼 흔한 단일 사용자 사용 사례에 유용합니다.

```python
@auth.on
async def owner_only(ctx: Auth.types.AuthContext, value: dict):
    metadata = value.setdefault("metadata", {})
    metadata["owner"] = ctx.user.identity
    return {"owner": ctx.user.identity}
```

### 권한 기반 접근

이 패턴을 사용하면 **권한**에 따라 접근을 제어할 수 있습니다. 특정 역할에 리소스에 대한 더 넓거나 더 제한된 접근 권한을 주려는 경우에 유용합니다.

```python
# In your auth handler:
@auth.authenticate
async def authenticate(headers: dict) -> Auth.types.MinimalUserDict:
    ...
    return {
        "identity": "user-123",
        "is_authenticated": True,
        "permissions": ["threads:write", "threads:read"]  # Define permissions in auth
    }

def _default(ctx: Auth.types.AuthContext, value: dict):
    metadata = value.setdefault("metadata", {})
    metadata["owner"] = ctx.user.identity
    return {"owner": ctx.user.identity}

@auth.on.threads.create
async def create_thread(ctx: Auth.types.AuthContext, value: dict):
    if "threads:write" not in ctx.permissions:
        raise Auth.exceptions.HTTPException(
            status_code=403,
            detail="Unauthorized"
        )
    return _default(ctx, value)

@auth.on.threads.read
async def rbac_create(ctx: Auth.types.AuthContext, value: dict):
    if "threads:read" not in ctx.permissions and "threads:write" not in ctx.permissions:
        raise Auth.exceptions.HTTPException(
            status_code=403,
            detail="Unauthorized"
        )
    return _default(ctx, value)
```

## 지원되는 리소스

LangGraph는 가장 일반적인 것부터 가장 구체적인 것까지 세 가지 수준의 인가 핸들러를 제공합니다.

1. **전역 핸들러**(`@auth.on`): 모든 리소스와 작업과 일치합니다.
2. **리소스 핸들러**(예: `@auth.on.threads`, `@auth.on.assistants`, `@auth.on.crons`): 특정 리소스의 모든 작업과 일치합니다.
3. **작업 핸들러**(예: `@auth.on.threads.create`, `@auth.on.threads.read`): 특정 리소스의 특정 작업과 일치합니다.

일치하는 가장 구체적인 핸들러가 사용됩니다. 예를 들어 스레드 생성에서는 `@auth.on.threads.create`가 `@auth.on.threads`보다 우선합니다.
더 구체적인 핸들러가 등록되어 있으면 해당 리소스와 작업에 대해 더 일반적인 핸들러는 호출되지 않습니다.

!!! tip

    "타입 안전성"
    각 핸들러에는 `value` 매개변수의 타입 힌트가 `Auth.types.on.<resource>.<action>.value`에 있습니다. 예를 들면 다음과 같습니다.

    ```python
    @auth.on.threads.create
    async def on_thread_create(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.create.value  # Specific type for thread creation
    ):
    ...

    @auth.on.threads
    async def on_threads(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.value  # Union type of all thread actions
    ):
    ...

    @auth.on
    async def on_all(
    ctx: Auth.types.AuthContext,
    value: dict  # Union type of all possible actions
    ):
    ...
    ```

    더 구체적인 핸들러는 처리하는 작업 타입이 적으므로 더 나은 타입 힌트를 제공합니다.

<a id="supported-actions"></a>

#### 지원되는 작업과 타입

지원되는 모든 작업 핸들러는 다음과 같습니다.

| 리소스 | 핸들러 | 설명 | 값 타입 |
|----------|---------|-------------|------------|
| **스레드** | `@auth.on.threads.create` | 스레드 생성 | [`ThreadsCreate`](https://reference.langchain.com/python/langgraph-sdk/auth/types/ThreadsCreate) |
| | `@auth.on.threads.read` | 스레드 조회 | [`ThreadsRead`](https://reference.langchain.com/python/langgraph-sdk/auth/types/ThreadsRead) |
| | `@auth.on.threads.update` | 스레드 업데이트 | [`ThreadsUpdate`](https://reference.langchain.com/python/langgraph-sdk/auth/types/ThreadsUpdate) |
| | `@auth.on.threads.delete` | 스레드 삭제 | [`ThreadsDelete`](https://reference.langchain.com/python/langgraph-sdk/auth/types/ThreadsDelete) |
| | `@auth.on.threads.search` | 스레드 나열 | [`ThreadsSearch`](https://reference.langchain.com/python/langgraph-sdk/auth/types/ThreadsSearch) |
| | `@auth.on.threads.create_run` | 실행 생성 또는 업데이트 | [`RunsCreate`](https://reference.langchain.com/python/langgraph-sdk/auth/types/RunsCreate) |
| **어시스턴트** | `@auth.on.assistants.create` | 어시스턴트 생성 | [`AssistantsCreate`](https://reference.langchain.com/python/langgraph-sdk/auth/types/AssistantsCreate) |
| | `@auth.on.assistants.read` | 어시스턴트 조회 | [`AssistantsRead`](https://reference.langchain.com/python/langgraph-sdk/auth/types/AssistantsRead) |
| | `@auth.on.assistants.update` | 어시스턴트 업데이트 | [`AssistantsUpdate`](https://reference.langchain.com/python/langgraph-sdk/auth/types/AssistantsUpdate) |
| | `@auth.on.assistants.delete` | 어시스턴트 삭제 | [`AssistantsDelete`](https://reference.langchain.com/python/langgraph-sdk/auth/types/AssistantsDelete) |
| | `@auth.on.assistants.search` | 어시스턴트 나열 | [`AssistantsSearch`](https://reference.langchain.com/python/langgraph-sdk/auth/types/AssistantsSearch) |
| **크론** | `@auth.on.crons.create` | 크론 작업 생성 | [`CronsCreate`](https://reference.langchain.com/python/langgraph-sdk/auth/types/CronsCreate) |
| | `@auth.on.crons.read` | 크론 작업 조회 | [`CronsRead`](https://reference.langchain.com/python/langgraph-sdk/auth/types/CronsRead) |
| | `@auth.on.crons.update` | 크론 작업 업데이트 | [`CronsUpdate`](https://reference.langchain.com/python/langgraph-sdk/auth/types/CronsUpdate) |
| | `@auth.on.crons.delete` | 크론 작업 삭제 | [`CronsDelete`](https://reference.langchain.com/python/langgraph-sdk/auth/types/CronsDelete) |
| | `@auth.on.crons.search` | 크론 작업 나열 | [`CronsSearch`](https://reference.langchain.com/python/langgraph-sdk/auth/types/CronsSearch) |
| **스토어** | `@auth.on.store` | 모든 스토어 작업 | `Auth.types.on.store.value` |
| | `@auth.on.store.put` | 항목 저장 | `Auth.types.on.store.put.value` |
| | `@auth.on.store.get` | 항목 조회 | `Auth.types.on.store.get.value` |
| | `@auth.on.store.search` | 항목 검색 | `Auth.types.on.store.search.value` |
| | `@auth.on.store.delete` | 항목 삭제 | `Auth.types.on.store.delete.value` |
| | `@auth.on.store.list_namespaces` | 네임스페이스 나열 | `Auth.types.on.store.list_namespaces.value` |

스토어 인가는 스레드 및 어시스턴트와 다릅니다. 핸들러는 메타데이터 필터를 반환하는 대신 `value`의 변경 가능한 `namespace` 필드를 다시 작성해 사용자별로 데이터의 범위를 지정해야 합니다. 단계별 설명은 [사용자별로 스토어 격리하기](https://docs.langchain.com/langsmith/store-auth)를 참고하세요.

!!! note

    "실행에 대하여"

    접근 제어를 위해 실행의 범위는 부모 스레드로 지정됩니다. 즉 권한은 일반적으로 스레드에서 상속되며, 이는 데이터 모델의 대화적 특성을 반영합니다. 생성을 제외한 모든 실행 작업(읽기, 나열)은 스레드의 핸들러가 제어합니다.
    새 실행을 만드는 작업에는 핸들러에서 볼 수 있는 인수가 더 많기 때문에 별도의 `create_run` 핸들러가 있습니다.

## 다음 단계

구현 세부 사항은 다음을 참고하세요.

* [인증 설정하기](set-up-custom-auth.md) 입문 튜토리얼
* [사용자 지정 인증 핸들러](custom-auth.md)를 구현하는 방법 안내
