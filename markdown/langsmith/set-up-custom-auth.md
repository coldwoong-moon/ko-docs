<!-- 원문: https://docs.langchain.com/langsmith/set-up-custom-auth | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 인증 설정하기

이 튜토리얼에서는 특정 사용자만 접근할 수 있는 챗봇을 만듭니다. LangGraph 템플릿에서 시작해 토큰 기반 보안을 단계별로 추가합니다. 끝나면 접근을 허용하기 전에 유효한 토큰을 확인하는, 작동하는 챗봇이 완성됩니다.

이 문서는 인증 시리즈의 1부입니다.

1. 사용자 지정 인증 설정하기(현재 문서) - 봇에 접근할 수 있는 사람을 제어합니다
2. [대화를 비공개로 만들기](resource-auth.md) - 사용자가 비공개 대화를 할 수 있게 합니다
3. [인증 제공자 연결하기](https://docs.langchain.com/langsmith/add-auth-server) - 실제 사용자 계정을 추가하고 프로덕션용으로 OAuth2를 사용해 검증합니다

이 안내는 다음 개념에 대한 기본 지식이 있다고 가정합니다.

* [**인증과 접근 제어**](auth.md)
* [**LangSmith**](observability.md)

!!! note

    사용자 지정 인증은 LangSmith SaaS 배포나 Enterprise 셀프 호스팅 배포에서만 사용할 수 있습니다.

## 1. 앱 만들기

LangGraph 스타터 템플릿으로 새 챗봇을 만듭니다.

=== "pip"

    ```bash
    pip install -U "langgraph-cli[inmem]"
    langgraph new --template=new-langgraph-project-python custom-auth
    cd custom-auth
    ```

=== "uv"

    ```bash
    uv add "langgraph-cli[inmem]"
    langgraph new --template=new-langgraph-project-python custom-auth
    cd custom-auth
    ```

이 템플릿은 자리표시자 역할을 하는 LangGraph 앱을 제공합니다. 로컬 의존성을 설치하고 개발 서버를 실행해 사용해 보세요.

=== "pip"

    ```bash
    pip install -e .
    langgraph dev
    ```

=== "uv"

    ```bash
    uv add .
    langgraph dev
    ```

서버가 시작되고 브라우저에서 [Studio](studio.md)가 열립니다.

```
> - 🚀 API: http://127.0.0.1:2024
> - 🎨 Studio UI: https://smith.langchain.com/studio/?baseUrl=http://127.0.0.1:2024
> - 📚 API Docs: http://127.0.0.1:2024/docs
>
> This in-memory server is designed for development and testing.
> For production use, please use LangSmith.
```

이것을 공개 인터넷에 직접 호스팅한다면 누구나 접근할 수 있습니다.

![인증 없음: 개발 서버에 공개적으로 접근할 수 있어, 인터넷에 노출되면 누구나 봇에 접근할 수 있습니다.](../../langsmith/img/no-auth.png.webp)

## 2. 인증 추가하기

이제 기본 LangGraph 앱이 있으니 여기에 인증을 추가합니다.

!!! note

    이 튜토리얼에서는 예시를 위해 하드코딩한 토큰으로 시작합니다. "프로덕션 준비가 된" 인증 체계는 세 번째 튜토리얼에서 다룹니다.

[Auth](https://reference.langchain.com/python/langgraph-sdk/auth/Auth) 객체를 사용하면 LangSmith 배포가 모든 요청에서 실행할 인증 함수를 등록할 수 있습니다. 이 함수는 각 요청을 받아 수락할지 거부할지 결정합니다.

새 파일 `src/security/auth.py`를 만듭니다. 사용자가 봇에 접근할 수 있는지 확인하는 코드가 이 파일에 들어갑니다.

```python title="src/security/auth.py" hl_lines="10 15 16"
from langgraph_sdk import Auth

# This is our toy user database. Do not do this in production
VALID_TOKENS = {
    "user1-token": {"id": "user1", "name": "Alice"},
    "user2-token": {"id": "user2", "name": "Bob"},
}

# The "Auth" object is a container that LangGraph will use to mark our authentication function
auth = Auth()

# The `authenticate` decorator tells LangGraph to call this function as middleware
# for every request. This will determine whether the request is allowed or not
@auth.authenticate
async def get_current_user(authorization: str | None) -> Auth.types.MinimalUserDict:
    """Check if the user's token is valid."""
    assert authorization
    scheme, token = authorization.split()
    assert scheme.lower() == "bearer"
    # Check if token is valid
    if token not in VALID_TOKENS:
        raise Auth.exceptions.HTTPException(status_code=401, detail="Invalid token")

    # Return user info if valid
    user_data = VALID_TOKENS[token]
    return {
        "identity": user_data["id"],
    }
```

[Auth.authenticate](https://reference.langchain.com/python/langgraph-sdk/auth/Auth/authenticate) 핸들러가 두 가지 중요한 일을 한다는 점에 주목하세요.

1. 요청의 [Authorization 헤더](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Authorization)에 유효한 토큰이 있는지 확인합니다
2. 사용자의 [MinimalUserDict](https://reference.langchain.com/python/langgraph-sdk/auth/types/MinimalUserDict)를 반환합니다

이제 [langgraph.json](https://reference.langchain.com/python/cloud/reference/cli/#configuration-file) 구성에 다음을 추가해 LangGraph가 인증을 사용하도록 합니다.

```json title="langgraph.json" hl_lines="7 8 9"
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./src/agent/graph.py:graph"
  },
  "env": ".env",
  "auth": {
    "path": "src/security/auth.py:auth"
  }
}
```

## 3. 봇 테스트하기

서버를 다시 시작해 모든 것을 테스트합니다.

```bash
langgraph dev --no-browser
```

`--no-browser`를 추가하지 않았다면 브라우저에서 Studio UI가 열립니다. 기본적으로 사용자 지정 인증을 사용하더라도 Studio에서의 접근은 허용됩니다. 그래서 Studio에서 봇을 더 쉽게 개발하고 테스트할 수 있습니다. 인증 구성에서 `disable_studio_auth: true`를 설정하면 이 대체 인증 옵션을 제거할 수 있습니다.

```json
{
    "auth": {
        "path": "src/security/auth.py:auth",
        "disable_studio_auth": true
    }
}
```

Studio 밖에서 사용자 지정 핸들러와 함께 LangSmith API 키(`x-api-key`)도 받으려면 `allow_langsmith_api_keys: true`를 설정합니다. `Authorization` 헤더가 있는 요청은 여전히 사용자 지정 인증을 사용합니다. 그 밖의 모든 요청은 LangSmith 인증을 사용합니다. `Authorization`이 있더라도 LangSmith 인증을 강제하려면 `x-auth-scheme: langsmith` 헤더를 설정합니다. LangSmith로 인증된 호출자는 `ctx.user.identity`를 LangSmith 사용자 ID(또는 없음)로, `ctx.permissions`를 `["authenticated"]`로 노출합니다. 사용자 지정 `@auth.on` 핸들러는 계속 실행되므로, 두 경로가 같은 리소스 규칙을 공유해야 한다면 핸들러가 이 형태를 받아들이도록 설계하세요. 이 옵션을 사용하려면 `disable_studio_auth`가 설정되지 않았거나 `false`여야 합니다.

!!! note

    `allow_langsmith_api_keys`에는 Agent Server `0.14.0rc2` 이상이 필요합니다.

## 4. 봇과 대화하기

이제 요청 헤더에 유효한 토큰을 제공해야만 봇에 접근할 수 있습니다. 하지만 튜토리얼의 다음 절에서 [리소스 권한 부여 핸들러](auth.md#resource-specific-handlers)를 추가하기 전까지는 사용자가 여전히 서로의 리소스에 접근할 수 있습니다.

![인증 게이트는 유효한 토큰이 있는 요청을 통과시키지만 아직 리소스별 필터가 적용되지 않았으므로, 다음 단계에서 권한 부여 핸들러를 추가할 때까지 사용자들이 서로의 리소스를 볼 수 있습니다.](../../langsmith/img/authentication.png.webp)

파일이나 노트북에서 다음 코드를 실행합니다.

```python
import asyncio

from langgraph_sdk import get_client

async def main():
    # Try without a token (should fail)
    client = get_client(url="http://localhost:2024")
    try:
        thread = await client.threads.create()
        print("❌ Should have failed without token!")
    except Exception as e:
        print("✅ Correctly blocked access:", e)

    # Try with a valid token
    client = get_client(
        url="http://localhost:2024", headers={"Authorization": "Bearer user1-token"}
    )

    # Create a thread and chat
    thread = await client.threads.create()
    print(f"✅ Created thread as Alice: {thread['thread_id']}")

    response = await client.runs.create(
        thread_id=thread["thread_id"],
        assistant_id="agent",
        input={"messages": [{"role": "user", "content": "Hello!"}]},
    )
    print("✅ Bot responded:")
    print(response)

if __name__ == "__main__":
    asyncio.run(main())
```

다음 사항을 확인할 수 있습니다.

1. 유효한 토큰이 없으면 봇에 접근할 수 없습니다
2. 유효한 토큰이 있으면 스레드를 만들고 대화할 수 있습니다

축하합니다! "인증된" 사용자만 접근할 수 있는 챗봇을 만들었습니다. 이 시스템은 (아직) 프로덕션에 바로 쓸 수 있는 보안 체계를 구현하지는 않지만, 봇에 대한 접근을 제어하는 기본 원리를 배웠습니다. 다음 튜토리얼에서는 각 사용자에게 자신만의 비공개 대화를 제공하는 방법을 배웁니다.

## 다음 단계

이제 봇에 접근하는 사람을 제어할 수 있으니 다음을 진행해 볼 수 있습니다.

1. [대화를 비공개로 만들기](resource-auth.md)로 넘어가 리소스 권한 부여를 배우며 튜토리얼을 이어 갑니다.
2. [인증 개념](auth.md)을 더 읽어 봅니다.
3. 인증에 관한 자세한 내용은 [Auth](https://reference.langchain.com/python/langgraph-sdk/auth/Auth), [Auth.authenticate](https://reference.langchain.com/python/langgraph-sdk/auth/Auth/authenticate), [MinimalUserDict](https://reference.langchain.com/python/langgraph-sdk/auth/types/MinimalUserDict)의 API 레퍼런스를 확인합니다.
