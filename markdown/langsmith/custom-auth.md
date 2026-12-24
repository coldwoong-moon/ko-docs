<!-- 원문: https://docs.langchain.com/langsmith/custom-auth | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 인증 추가하기

이 안내에서는 LangSmith 애플리케이션에 사용자 지정 인증을 추가하는 방법을 보여 줍니다. 이 페이지의 단계는 [클라우드](https://docs.langchain.com/langsmith/cloud)와 [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) 배포 모두에 적용됩니다. 자체 사용자 지정 서버에서 [LangGraph 오픈 소스 라이브러리](https://docs.langchain.com/oss/python/langgraph/overview)만 따로 사용하는 경우에는 적용되지 않습니다.

## 배포에 사용자 지정 인증 추가하기

배포에서 사용자 지정 인증을 활용하고 사용자 수준 메타데이터에 접근하려면, 사용자 지정 인증 핸들러를 통해 `config["configurable"]["langgraph_auth_user"]` 객체가 자동으로 채워지도록 사용자 지정 인증을 설정하세요. 그런 다음 그래프에서 `langgraph_auth_user` 키로 이 객체에 접근해 [에이전트가 사용자를 대신해 인증된 작업을 수행하도록 허용](#enable-agent-authentication)할 수 있습니다.

1. 인증을 구현합니다.

    !!! note

        사용자 지정 `@auth.authenticate` 핸들러가 없으면 LangGraph는 API 키 소유자(보통 개발자)만 볼 수 있으므로 요청의 범위가 개별 최종 사용자로 지정되지 않습니다. 사용자 지정 토큰을 전파하려면 자체 핸들러를 구현해야 합니다.

    ```python
    from langgraph_sdk import Auth
    import requests

    auth = Auth()

    def is_valid_key(api_key: str) -> bool:
        is_valid = # your API key validation logic
        return is_valid

    @auth.authenticate # (1)!
    async def authenticate(headers: dict) -> Auth.types.MinimalUserDict:
        api_key = headers.get(b"x-api-key")
        if not api_key or not is_valid_key(api_key):
            raise Auth.exceptions.HTTPException(status_code=401, detail="Invalid API key")

        # Fetch user-specific tokens from your secret store
        user_tokens = await fetch_user_tokens(api_key)

        return { # (2)!
            "identity": api_key,  #  fetch user ID from LangSmith
            "github_token" : user_tokens.github_token
            "jira_token" : user_tokens.jira_token
            # ... custom fields/secrets here
        }
    ```

    - 이 핸들러는 요청(헤더 등)을 받아 사용자를 검증하고 최소한 identity 필드가 있는 딕셔너리를 반환합니다.
    - 원하는 사용자 지정 필드를 추가할 수 있습니다(예: OAuth 토큰, 역할, 조직 ID 등).

2. [`langgraph.json`](application-structure.md#configuration-file)에 인증 파일의 경로를 추가합니다.

    ```json hl_lines="7 8 9"
    {
        "dependencies": ["."],
        "graphs": {
        "agent": "./agent.py:graph"
        },
        "env": ".env",
        "auth": {
            "path": "./auth.py:my_auth"
        }
    }
    ```

3. 서버에 인증을 설정한 뒤에는 요청에 선택한 방식에 따라 필요한 인증 정보를 포함해야 합니다. JWT 토큰 인증을 사용한다고 가정하면 다음 방법 중 하나로 배포에 접근할 수 있습니다.

    === "Python Client"

        ```python
        from langgraph_sdk import get_client

        my_token = "your-token" # In practice, you would generate a signed token with your auth provider
        client = get_client(
            url="http://localhost:2024",
            headers={"Authorization": f"Bearer {my_token}"}
        )
        threads = await client.threads.search()
        ```

    === "Python RemoteGraph"

        ```python
        from langgraph.pregel.remote import RemoteGraph

        my_token = "your-token" # In practice, you would generate a signed token with your auth provider
        remote_graph = RemoteGraph(
            "agent",
            url="http://localhost:2024",
            headers={"Authorization": f"Bearer {my_token}"}
        )
        threads = await remote_graph.ainvoke(...)
        ```

    === "cURL"

        ```bash
        curl -H "Authorization: Bearer ${your-token}" http://localhost:2024/threads
        ```

    RemoteGraph에 대한 자세한 내용은 [RemoteGraph 사용하기](use-remote-graph.md) 안내를 참고하세요.

## 에이전트 인증 활성화하기

[인증](#add-custom-authentication-to-your-deployment) 뒤에 플랫폼은 LangSmith 배포로 전달되는 특별한 설정 객체(`config`)를 만듭니다. 이 객체에는 `@auth.authenticate` 핸들러에서 반환한 사용자 지정 필드를 포함해 현재 사용자에 대한 정보가 들어 있습니다.

에이전트가 사용자를 대신해 인증된 작업을 수행하도록 허용하려면 그래프에서 `langgraph_auth_user` 키로 이 객체에 접근하세요.

```python
def my_node(state, config):
    user_config = config["configurable"].get("langgraph_auth_user")
    # token was resolved during the @auth.authenticate function
    token = user_config.get("github_token","")
    ...
```

!!! note

    사용자 자격 증명은 안전한 비밀 저장소에서 가져오세요. 그래프 상태에 비밀을 저장하는 것은 권장하지 않습니다.

### Studio 사용자 권한 부여하기

기본적으로 리소스에 사용자 지정 권한 부여를 추가하면 [Studio](studio.md)에서 이루어지는 상호작용에도 적용됩니다. 원한다면 [is_studio_user()](https://reference.langchain.com/python/langgraph-sdk/auth/types/StudioUser)를 확인해 로그인한 Studio 사용자를 다르게 처리할 수 있습니다.

!!! note

    `is_studio_user`는 langgraph-sdk 버전 0.1.73에서 추가되었습니다. 이전 버전을 사용한다면 `isinstance(ctx.user, StudioUser)`인지 확인할 수 있습니다.

```python
from langgraph_sdk.auth import is_studio_user, Auth
auth = Auth()

# ... Setup authenticate, etc.

@auth.on
async def add_owner(
    ctx: Auth.types.AuthContext,
    value: dict  # The payload being sent to this access method
) -> dict:  # Returns a filter dict that restricts access to resources
    if is_studio_user(ctx.user):
        return {}

    filters = {"owner": ctx.user.identity}
    metadata = value.setdefault("metadata", {})
    metadata.update(filters)
    return filters
```

관리형 LangSmith SaaS에 배포된 그래프에 대한 개발자 접근을 허용하려는 경우에만 사용하세요.

## 더 알아보기

* [인증과 접근 제어](auth.md)
* [사용자 지정 인증 설정 튜토리얼](set-up-custom-auth.md)
