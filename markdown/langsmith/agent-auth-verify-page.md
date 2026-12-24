<!-- 원문: https://docs.langchain.com/langsmith/agent-auth-verify-page | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 연결 링크용 확인 페이지 만들기

사용자가 Tool Gateway를 통해 OAuth 계정을 연결하기 전에 의도한 사용자가 앱에 로그인되어 있는지 확인합니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

OAuth 연결 링크를 사용하면 사용자가 제공자에 로그인해 계정을 연결할 수 있습니다. 확인 페이지는 사용자를 제공자로 보내기 전에 앱에 로그인한 사람이 의도한 사용자인지 확인합니다. 다른 사람이 전달되거나 유출된 링크를 열더라도 그 사용자를 대신해 계정을 연결할 수 없습니다.

[Agent Auth](tool-gateway-connect-accounts.md)는 [Tool Gateway](tool-gateway.md) 호출을 위해 사용자가 연결한 Google이나 GitHub 계정 같은 제공자 계정을 저장합니다.

## 확인 페이지가 필요한 경우

다음 사용자의 OAuth 연결 링크만 확인 페이지를 사용할 수 있습니다.

- **백엔드가 식별하는 사용자**: 백엔드가 서비스 키로 호출하고 [`X-LangSmith-Identity`](tool-gateway-identity.md#name-the-user-from-your-backend)로 사용자를 식별합니다.
- **ID 제공자의 사용자**: 호출에 [워크스페이스에 연결된 ID 제공자](tool-gateway-identity.md#link-your-identity-provider)의 사용자 액세스 토큰이 포함됩니다.

이러한 사용자 중 한 명이 아직 연결하지 않은 OAuth 서버를 호출하면 호출이 연결 링크를 반환합니다. [호출자가 사용자인 경우](tool-gateway-call-tools.md#when-the-caller-is-a-user)를 참고하세요.

API 키를 입력하라고 요청하는 링크는 확인 페이지를 건너뜁니다. LangSmith 로그인이 있는 사용자는 확인 페이지를 방문하는 대신 LangSmith에 로그인합니다.

## 연결 링크의 동작 방식

자격을 갖춘 OAuth 연결 링크는 제공자와 의도한 사용자를 보여 주는 LangSmith 페이지를 엽니다. 페이지를 여는 것만으로는 링크가 사용되지 않으므로 채팅 미리보기가 링크를 소모하지 않습니다. **Continue**를 처음 클릭한 브라우저만 로그인을 완료할 수 있습니다.

다음에 일어나는 일은 워크스페이스에 확인 페이지가 있는지에 따라 달라집니다.

- **확인 페이지가 없는 경우**: 브라우저가 바로 제공자로 이동합니다. 다른 사람이 링크를 사용해 로그인하면 LangSmith가 그 사람의 제공자 계정을 의도한 사용자에게 연결합니다. 그러면 그 사용자의 도구 호출이 잘못된 계정을 사용합니다.
- **확인 페이지가 있는 경우**: 브라우저가 확인 페이지로 이동합니다. 앱이 로그인한 사용자를 식별하고, 의도한 사용자가 맞는지 LangSmith에 확인을 요청합니다. 확인된 뒤에만 브라우저가 제공자로 계속 이동합니다.

연결 링크 뒤의 권한 부여 세션은 LangSmith가 만든 지 10분 뒤에 만료됩니다.

## 확인 페이지 설정하기

각 워크스페이스에는 확인 페이지 URL이 하나 있습니다. UI에서 설정을 보려면 `workspaces:read`와 `workspaces:credentials:read-metadata` 권한이 필요합니다. URL을 변경하거나 제거하려면 `workspaces:credentials:manage` 권한도 필요합니다.

URL은 최대 2048바이트의 절대 `https` URL이어야 합니다. 사용자 정보, 프래그먼트, `session_id` 쿼리 매개변수를 포함할 수 없습니다. LangSmith는 페이지로 리디렉션할 때 다른 쿼리 매개변수를 유지합니다.

=== "UI"

    LangSmith에서 확인 페이지를 구성하려면 다음과 같이 하세요.

    1. **Settings** > **Workspace**로 이동해 **Integrations** 아래의 **Agent Connections**를 선택합니다.
    1. **Connect Links** 탭을 엽니다.
    1. **Verify Page** 행에서 **Set up**을 클릭합니다.
    1. **Set Up Verify Page** 대화 상자에 **Verify Page URL**을 입력한 다음 **Save verify page**를 클릭합니다.

    그러면 행에 URL이 표시됩니다. 변경하려면 **Edit**를 클릭하세요. 제거하려면 **Edit**를 클릭하고 **Remove**를 클릭한 다음 확인하세요.

=== "API"

    `workspaces:credentials:manage` 권한이 있는 API 키로 URL을 `PUT /v1/agent-auth/settings`에 보내세요.

    ```bash
    curl -sS -X PUT "$LANGSMITH_ENDPOINT/v1/agent-auth/settings" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{"connect_link_verify_url": "https://app.example.com/agent-auth/verify"}'
    ```

    URL이 이러한 요구 사항을 충족하지 않으면 API가 `400`을 반환합니다. 확인 페이지를 제거하려면 `connect_link_verify_url`을 `null`이나 빈 문자열로 설정하세요.

    설정을 읽으려면 `workspaces:credentials:read-metadata` 권한이 필요한 `GET /v1/agent-auth/settings`를 보내세요. 확인 페이지가 설정되어 있으면 응답은 다음과 같습니다.

    ```json
    {
      "connect_link_verify_url": "https://app.example.com/agent-auth/verify"
    }
    ```

    확인 페이지가 설정되어 있지 않으면 응답에서 `connect_link_verify_url`이 생략됩니다.

## 확인 페이지 만들기

사용자가 **Continue**를 클릭하면 LangSmith는 쿼리 문자열에 `session_id=<uuid>`를 담아 확인 페이지로 `303` 리디렉션을 보냅니다. 확인 페이지 핸들러에서 다음과 같이 하세요.

1. `session_id`를 읽고 UUID가 아니면 거부합니다.
1. 앱에 로그인한 사용자를 식별합니다. 로그인한 사람이 없으면 사용자에게 로그인하라고 요청한 다음 원래 쿼리 문자열과 함께 확인 페이지로 돌려보냅니다.
1. 백엔드에서 LangSmith에 [사용자를 확인](#confirm-the-signed-in-user)합니다.
1. [응답에 따라 처리](#act-on-the-response)합니다. 브라우저를 LangSmith 재개 URL로 리디렉션하거나 오류를 표시합니다.

페이지가 확인하기 전에 세션이 만료되면 확인 요청이 `409`를 반환하며 사용자에게 새 링크가 필요합니다.

### 로그인한 사용자 확인하기

본문 없이 다음 헤더와 함께 `POST /v1/agent-auth/oauth-authorization-sessions/<session-id>/confirmation`을 보내세요.

- **`X-Api-Key`**: `workspaces:credentials:use`나 `agent-auth-credentials:use` 권한이 있는 서비스 키.
- **`X-Tenant-Id`**: 워크스페이스 ID.
- **로그인한 사용자**: 다음 예제와 같이 `X-LangSmith-Identity`나 `X-Agent-Auth-Principal-Authorization`.

!!! warning

    확인 요청은 백엔드에서 보내세요. 이 요청에는 직접 제어하는 서버에만 있어야 하는 서비스 키가 포함됩니다.

백엔드에서 사용자를 식별하려면 백엔드가 그 사용자의 Tool Gateway 호출에 보내는 것과 같은 값이나 사용자의 보안 주체 ID를 `X-LangSmith-Identity`로 보내세요.

```http
POST /v1/agent-auth/oauth-authorization-sessions/<session-id>/confirmation
X-Api-Key: <service-key>
X-Tenant-Id: <workspace-id>
X-LangSmith-Identity: <provider>:<user-id>
```

연결된 ID 제공자의 사용자라면 대신 `X-Agent-Auth-Principal-Authorization`에 사용자의 액세스 토큰을 보내세요.

```http
POST /v1/agent-auth/oauth-authorization-sessions/<session-id>/confirmation
X-Api-Key: <service-key>
X-Tenant-Id: <workspace-id>
X-Agent-Auth-Principal-Authorization: Bearer <user-access-token>
```

이 헤더 이름은 Tool Gateway 호출에서 같은 토큰을 담는 `Authorization` 헤더와 다릅니다.

### 응답에 따라 처리하기

확인 상태에 따라 페이지가 다음에 할 일이 결정됩니다.

| 상태 | 의미 | 페이지가 할 일 |
| ------ | ------- | ------------------- |
| `200` | 로그인한 사용자가 의도한 사용자와 일치합니다. 본문은 `{"url": "<url>"}`입니다. | `303`으로 브라우저를 `url`로 리디렉션합니다. |
| `403` | 다른 사람이 앱에 로그인했거나, Agent Auth가 지정한 사용자를 모르거나, 키에 권한이 없습니다. | `detail`이 `the user is not the session's owner`이면 사용자에게 링크가 다른 사람의 것이라고 알리세요. [사용자 불일치 처리하기](#handle-a-user-mismatch)를 참고하세요. 그 밖의 경우에는 일반 오류를 표시하세요. |
| 그 밖의 상태 | 요청의 형식이 잘못되었거나 세션을 확인할 수 없습니다. | 일반 오류를 표시하세요. [문제 해결](#troubleshoot)을 참고하세요. |

반환된 `url`은 제공자 로그인 URL이 아니라 한 번만 사용할 수 있는 LangSmith 재개 URL입니다. 이 URL은 **Continue**를 클릭한 브라우저에서만 제공자 로그인을 시작합니다. 오류 응답은 problem details JSON을 사용합니다. `detail` 필드가 오류를 설명합니다.

### 예제

Python에서는 [Starlette](https://starlette.dev/), TypeScript에서는 [Hono](https://hono.dev/)를 사용해 앱 서버에 확인 라우트를 추가하세요. 두 예제 모두 다음 환경 변수를 읽습니다.

- **`LANGSMITH_ENDPOINT`**: `https://api.smith.langchain.com` 같은 해당 리전의 LangSmith API URL. [기본 URL](tool-gateway-api-ref.md#base-url)을 참고하세요.
- **`LANGSMITH_API_KEY`**: 확인 요청용 서비스 키.
- **`LANGSMITH_WORKSPACE_ID`**: 워크스페이스 ID.

이 예제는 사용자를 `myapp:<user-id>`로 식별합니다. `myapp`을 백엔드가 Tool Gateway 호출에 보내는 접두사로 바꾸세요. ID 제공자의 사용자라면 `X-LangSmith-Identity` 대신 사용자의 액세스 토큰과 함께 `X-Agent-Auth-Principal-Authorization`을 보내세요.

!!! warning

    앱에서 이 라우트를 사용하기 전에 `get_signed_in_user`(TypeScript에서는 `getSignedInUser`)를 앱의 인증된 세션을 확인하는 조회로 바꾸세요. 이 데모는 검증되지 않은 쿠키를 읽습니다. 그 쿠키를 신원 증명으로 사용하지 마세요.

=== "Python"

    ```python
    import os
    from urllib.parse import urlencode
    from uuid import UUID

    import httpx
    from starlette.applications import Starlette
    from starlette.requests import Request
    from starlette.responses import HTMLResponse, RedirectResponse, Response
    from starlette.routing import Route

    LANGSMITH_ENDPOINT = os.environ["LANGSMITH_ENDPOINT"]
    LANGSMITH_API_KEY = os.environ["LANGSMITH_API_KEY"]
    LANGSMITH_WORKSPACE_ID = os.environ["LANGSMITH_WORKSPACE_ID"]

    def get_signed_in_user(request: Request) -> str | None:
        # Stand-in for your app's session lookup. Never trust a raw cookie like this.
        return request.cookies.get("demo_user")

    async def verify(request: Request) -> Response:
        try:
            session_id = UUID(request.query_params.get("session_id", ""))
        except ValueError:
            return HTMLResponse("This link is not valid.", status_code=400)

        user_id = get_signed_in_user(request)
        if user_id is None:
            next_url = f"{request.url.path}?{request.url.query}"
            return RedirectResponse(
                f"/sign-in?{urlencode({'next': next_url})}", status_code=303
            )

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{LANGSMITH_ENDPOINT}/v1/agent-auth/oauth-authorization-sessions/"
                f"{session_id}/confirmation",
                headers={
                    "X-Api-Key": LANGSMITH_API_KEY,
                    "X-Tenant-Id": LANGSMITH_WORKSPACE_ID,
                    "X-LangSmith-Identity": f"myapp:{user_id}",
                },
            )

        if response.status_code == 200:
            return RedirectResponse(response.json()["url"], status_code=303)
        if (
            response.status_code == 403
            and response.json().get("detail") == "the user is not the session's owner"
        ):
            return HTMLResponse(
                "This link belongs to someone else. Ask for your own link to connect "
                "your account.",
                status_code=403,
            )
        return HTMLResponse(
            "Something went wrong. Ask for a new link and try again.", status_code=502
        )

    app = Starlette(routes=[Route("/agent-auth/verify", verify)])
    ```

## 사용자 불일치 처리하기

로그인한 사용자가 의도한 사용자와 일치하지 않거나 Agent Auth가 보낸 신원을 인식하지 못하면 확인 요청이 `403`을 반환합니다. `detail`은 `the user is not the session's owner`입니다. LangSmith는 제공자 로그인 전에 흐름을 중지하고 `error_code`를 `user_mismatch`로 설정해 세션을 실패로 표시합니다.

사용자에게 링크가 다른 사람의 것이라고 알리세요. 실패한 세션을 다시 시도하도록 제안하지 마세요. 앱이 첫 링크를 받은 것과 같은 방법으로 의도한 사용자의 새 연결 링크를 받으세요.

백엔드에서 불일치를 확인하려면 확인 페이지에서 받은 `session_id`를 사용해 `GET /v1/agent-auth/oauth-authorization-sessions/<session-id>`를 보내세요. 사용자가 소유한 세션을 읽으려면 `workspaces:read`나 `workspaces:credentials:read-metadata`가 필요합니다. ID 제공자 토큰을 보낸다면 세션 소유자와 일치해야 합니다. `error_code`가 `user_mismatch`인지 확인하세요.

## 문제 해결

확인 요청은 다음 오류를 반환합니다.

| 상태 | 원인 | 해결 방법 |
| ------ | ----- | ---------- |
| `400` | 요청이 사용자를 식별하지 않습니다. `detail`은 `the signed-in user is required`입니다. | `X-LangSmith-Identity`나 `X-Agent-Auth-Principal-Authorization`을 보내세요. |
| `400` | `X-LangSmith-Identity`가 `provider:user-id`나 보안 주체 ID가 아닙니다. | 헤더 값을 수정하세요. |
| `403` | 키에 `workspaces:credentials:use`도 `agent-auth-credentials:use`도 없습니다. `detail`은 `confirming a connect link requires`로 시작합니다. | 이 권한 중 하나가 있는 서비스 키를 사용하세요. |
| `403` | 로그인한 사용자가 링크의 사용자가 아니거나 Agent Auth가 신원을 모릅니다. `detail`은 `the user is not the session's owner`입니다. | [사용자 불일치 처리하기](#handle-a-user-mismatch)를 참고하세요. 올바른 사용자가 로그인했다면 신원이 백엔드가 Tool Gateway 호출에 보내는 값과 일치하는지 확인한 다음 새 링크를 받으세요. |
| `404` | 세션이 이 워크스페이스에 존재하지 않습니다. | `X-Tenant-Id`가 링크를 발급한 워크스페이스를 가리키는지, 페이지가 `session_id`를 변경 없이 전달하는지 확인하세요. |
| `409` | 세션이 확인을 기다리는 상태가 아닙니다. 예를 들어 사용자가 **Continue**를 클릭하지 않았거나 세션이 실패 또는 만료되었습니다. `detail`은 `OAuth authorization session is not waiting for confirmation`입니다. | 사용자에게 새 링크가 필요합니다. |

LangSmith는 자체 페이지에도 오류를 표시합니다.

- **링크가 동작하지 않는 경우(`404`)**: 사용자가 전체 링크를 열었는지 확인하세요. 그래도 동작하지 않으면 새 링크를 요청하세요.
- **링크가 만료되었거나 이미 사용된 경우(`410`)**: 사용자에게 새 링크가 필요합니다.
- **다른 브라우저에서 링크를 계속 진행한 경우(`409`)**: **Continue**를 클릭한 브라우저에서 완료하거나 새 링크를 요청하세요.

## 함께 보기

- [사용자 및 에이전트로 동작하기](tool-gateway-identity.md)
- [Tool Gateway로 도구 호출하기](tool-gateway-call-tools.md)
- [계정 연결하기](tool-gateway-connect-accounts.md)
- [Tool Gateway의 동작 방식](tool-gateway-how-it-works.md)
