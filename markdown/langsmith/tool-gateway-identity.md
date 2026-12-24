<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-identity | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자와 에이전트로 동작하기

Tool Gateway 호출마다 누구의 자격 증명을 사용할지 선택해, 에이전트가 각 최종 사용자로, 자기 자신으로, 또는 공유 프로필 자격 증명으로 도구를 호출하게 합니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

호출자가 [Tool Gateway](tool-gateway.md)에 보내는 자격 증명은 각 도구 호출이 누구의 연결된 계정을 사용할지 결정합니다. 많은 최종 사용자에게 서비스를 제공하는 제품은 각 사용자의 계정을 사용해 그 사용자로서 도구를 호출할 수 있습니다. 로그인한 사람 없이 실행되는 에이전트는 자체 자격 증명이나 공유 프로필로 도구를 호출할 수 있습니다. 이 계층이 다른 두 인증 계층과 어떻게 맞물리는지는 [Tool Gateway의 작동 방식](tool-gateway-how-it-works.md#three-layers-of-authentication)을 참고하세요.

이 페이지는 호출자 쪽, 즉 요청마다 무엇을 보내야 하는지를 다룹니다. 사용자, 에이전트, 프로필이 호출에 사용하는 계정을 연결하려면 [계정 연결하기](tool-gateway-connect-accounts.md)를 참고하세요.

## 자격 증명 선택하기

| 자격 증명 | 사용하는 경우 | 호출이 사용하는 계정 | 접근할 수 있는 것 |
|------------|-------------|------------------------------|-------------------|
| [개인 액세스 토큰](#call-as-yourself) | Claude Code, Cursor, 스크립트에서 도구를 호출할 때 | 본인 | 관리 API와 MCP 호출 |
| LangSmith 세션 | LangSmith UI에서 Tool Gateway를 사용할 때 | 본인 | 관리 API와 MCP 호출 |
| [서비스 키와 사용자의 ID 제공자 토큰](#send-a-user-token-with-a-service-key) | 다중 사용자 백엔드가 로그인한 사용자를 대신해 동작할 때 | 최종 사용자 | 서버 나열과 MCP 호출 |
| [서비스 키와 `X-LangSmith-Identity`](#name-the-user-from-your-backend) | 백엔드가 직접 사용자를 지정할 때 | 지정된 사용자 | 서버 나열과 MCP 호출 |
| [ID 제공자 토큰만](#send-only-a-user-token) | 사용자나 앱이 LangSmith 키 없이 회사의 ID로 호출할 때 | 최종 사용자 | MCP 호출만 |
| [에이전트 환경에 바인딩된 API 키](#call-as-an-agent) | 배포된 에이전트가 자기 자신으로 도구를 호출할 때 | 에이전트 | 서버 나열과 MCP 호출 |
| [서비스 키와 `X-LangSmith-Profile`](#call-with-a-profile) | 에이전트, 작업, 배포가 로그인한 사람 없이 실행될 때 | 프로필 | 서버 나열과 MCP 호출 |

서비스 키는 서버를 나열하고 도구를 호출할 수 있지만, 서버나 도구 키트를 만들거나 다른 소유자의 자격 증명을 연결할 수는 없습니다. 그런 작업에는 개인 액세스 토큰을 사용하세요. 키 유형 간의 차이는 [API 키](administration-overview.md#api-keys)를 참고하세요.

각 호출은 하나의 ID로 동작합니다. `X-LangSmith-Profile`을 `X-LangSmith-Identity`나 최종 사용자의 토큰과 함께 보내는 것처럼 둘 이상의 ID를 지정한 요청은 `400`으로 거부됩니다.

## 본인으로 호출하기

자신의 연결된 계정으로 도구를 호출하려면 `X-Api-Key`에 개인 액세스 토큰을 보내세요. 다른 헤더는 필요하지 않습니다. [빠른 시작](tool-gateway-quickstart.md)과 [MCP 클라이언트](tool-gateway-clients.md)가 Tool Gateway를 호출하는 방식입니다.

```http
X-Api-Key: <personal-access-token>
X-Tenant-Id: <workspace-id>
```

개인 액세스 토큰은 `X-LangSmith-Profile`을 보내지 않는 한 그 소유자로 동작합니다. Tool Gateway는 사용자로 인증된 요청에서 `X-LangSmith-Identity`를 무시합니다.

## 최종 사용자로 호출하기

제품이 많은 최종 사용자를 위해 도구를 호출한다면, 각 호출은 사용자가 연결한 계정을 사용해 그 사용자로 실행될 수 있습니다. 세 가지 방식 중 하나를 고르세요. 그중 두 가지는 Okta나 Microsoft Entra ID 같은 회사 ID 제공자의 액세스 토큰을 사용합니다. 이 두 방식은 먼저 워크스페이스 관리자가 [ID 제공자를 연결](#link-your-identity-provider)해야 합니다.

최종 사용자를 대신해 동작하는 서비스 키에는 `workspaces:credentials:use` 또는 `agent-auth-credentials:use` 권한이 필요합니다. Workspace Admin 역할과 [배포 런타임 키](agent-environments.md)에는 그중 하나가 있습니다. 두 권한이 모두 없는 키는 `403`을 받습니다.

사용자가 연결하지 않은 서버를 처음 호출하면 호출이 실행되지 않고 로그인 링크가 반환됩니다. 사용자에게 링크를 전달하고, 사용자가 연결한 다음 호출을 다시 시도하세요. [호출자가 사용자일 때](tool-gateway-call-tools.md#when-the-caller-is-a-user)를 참고하세요.

해당 사용자만 OAuth 링크를 완료할 수 있게 하려면 [확인 페이지를 만드세요](agent-auth-verify-page.md).

### ID 제공자 연결하기

ID 제공자를 연결하면 Tool Gateway가 해당 제공자가 발급한 액세스 토큰을 받아들이고, 각 토큰을 토큰이 가리키는 사용자와 일치시킬 수 있습니다. 워크스페이스는 하나의 ID 제공자를 연결합니다.

ID 제공자를 연결하려면 `workspaces:integrations:manage` 권한과, 서비스 키가 아닌 개인 액세스 토큰이나 LangSmith 세션이 필요합니다.

ID 제공자를 연결하려면 다음과 같이 합니다.

1. **Tools**로 이동해 **Configure OIDC**를 클릭합니다.
1. **Identity provider** 대화 상자에서 기존 제공자를 선택하고 **Link**를 클릭하거나, 새 제공자를 추가합니다.

    - **Display name**: `Okta` 같은 제공자의 이름.
    - **Slug**: `okta` 같은 짧은 식별자.
    - **Issuer**: 제공자의 발급자 URL. Tool Gateway가 각 토큰의 `iss` 클레임과 대조합니다.
    - **Audience**: 제공자가 토큰을 발급하는 대상(audience).

1. **Add and link**를 클릭합니다.

연결을 제거하려면 같은 대화 상자를 열어 제공자의 연결을 해제하세요.

### 서비스 키와 함께 사용자 토큰 보내기

많은 사용자에게 서비스를 제공하는 백엔드에 이 방식을 사용하세요. 서비스 키 하나를 백엔드에 보관하고 브라우저에는 절대 두지 말며, 각 최종 사용자의 액세스 토큰을 함께 보내세요. Tool Gateway는 연결된 ID 제공자를 기준으로 토큰을 검증하고, 호출은 토큰이 가리키는 사용자로 실행됩니다.

```bash
curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/<kit-id>/mcp" \
  -H "X-Api-Key: <service-key>" \
  -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
  -H "Authorization: Bearer <user-access-token>" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: tools/list" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {}
      }
    }
  }'
```

`Authorization` 헤더는 정확히 하나만 보내세요. 연결된 제공자가 발급하지 않았거나 만료된 토큰은 `401`을 반환합니다. 같은 요청에 `X-LangSmith-Identity`를 보내지 마세요.

### 백엔드에서 사용자 지정하기

백엔드가 사용자가 누구인지 이미 안다면 서비스 키를 보내고 `X-LangSmith-Identity` 헤더로 사용자를 지정하세요. 사용자가 연결할 수 있는 ID 제공자를 통해 로그인하지 않는 경우에 이 방식을 사용하세요.

```http
X-Api-Key: <service-key>
X-Tenant-Id: <workspace-id>
X-LangSmith-Identity: <provider>:<user-id>
```

값은 `gtm:user-123` 같은 `provider:user-id` 형식이거나 Agent Auth의 사용자 주체 ID입니다. 서로 다른 값은 각각 별개의 사용자이며 연결된 계정도 따로 갖습니다.

!!! warning

    Tool Gateway는 전송된 `X-LangSmith-Identity` 값을 그대로 신뢰합니다. 서비스 키를 가진 호출자는 누구나 어떤 사용자로든 동작할 수 있습니다. 직접 제어하는 백엔드에서만 이 헤더를 보내고, 서비스 키를 브라우저나 최종 사용자에게 절대 노출하지 마세요.

### 사용자 토큰만 보내기

사용자나 앱은 LangSmith 키 없이 사용자의 액세스 토큰만으로 도구 키트나 서버를 호출할 수 있습니다. 토큰을 요청의 유일한 자격 증명으로 보내세요.

```http
Authorization: Bearer <user-access-token>
```

이 방식에는 다음과 같은 제한이 있습니다.

- 도구 키트나 서버의 엔드포인트에 대한 MCP 호출에서만 작동하며 관리 API에서는 작동하지 않습니다.
- me 키트는 특정 워크스페이스 하나에 속하지 않으므로 [me 키트](tool-gateway-tool-kits.md#use-the-me-kit)에서는 작동하지 않습니다.
- 내장 서버의 엔드포인트를 호출할 때는 `X-Tenant-Id`도 보내야 Tool Gateway가 어느 워크스페이스의 ID 제공자를 확인할지 알 수 있습니다.

!!! warning

    ID 제공자 토큰으로만 인증된 호출자는 워크스페이스의 모든 서버나 도구 키트에 접근할 수 있습니다. 키트를 통해서는 해당 키트에 포함된 도구에만 접근합니다. ID 제공자가 어떤 사용자와 앱에 토큰을 발급하는지로 접근을 제어하고, [정책](tool-gateway-policies.md)을 사용해 이러한 호출자가 호출할 수 있는 것을 제한하세요.

## 에이전트로 호출하기

배포된 에이전트는 관리자가 [에이전트 환경](agent-environments.md)에 연결한 자격 증명으로 자기 자신으로서 도구를 호출할 수 있습니다. 해당 에이전트 환경에 바인딩된 API 키를 보내세요. Tool Gateway가 키를 인식해 추가 헤더 없이 에이전트의 자격 증명을 사용합니다.

```http
X-Api-Key: <agent-environment-api-key>
X-Tenant-Id: <workspace-id>
```

키에는 `workspaces:credentials:use` 또는 `agent-auth-credentials:use` 권한도 필요합니다.

키를 에이전트 환경에 바인딩하려면 다음과 같이 합니다.

1. 에이전트의 개요 페이지에서 설정 아이콘을 클릭한 다음 **API keys**를 선택합니다.
1. 환경 아래의 **Add a service key…**에서 기존 서비스 키를 선택하거나, **Create key**를 클릭해 서비스 키를 만들고 바인딩합니다. 키를 만들려면 `organization:pats:create` 권한도 필요합니다.

키를 바인딩하려면 `workspaces:manage-keys` 권한과, 에이전트 환경의 추적 프로젝트에 대한 `projects:update` 권한이 필요합니다. 키는 한 번에 하나의 에이전트 환경에만 속할 수 있습니다. **API keys** 옵션은 [LangSmith 외부에서 추적된 에이전트](create-an-agent.md#name-an-agent-traced-from-outside-langsmith)에만 나타납니다. LangSmith가 배포하는 에이전트에는 바인딩이 필요하지 않습니다. 배포가 실행에 사용하는 API 키가 이미 에이전트 환경에 속하기 때문입니다.

각 에이전트 환경은 자체 자격 증명을 보관하므로 에이전트의 개발 환경과 프로덕션 환경은 같은 서버를 서로 다른 계정으로 호출할 수 있습니다. 에이전트의 자격 증명을 연결하려면 [에이전트용 계정 연결하기](tool-gateway-connect-accounts.md#connect-an-account-for-an-agent)를 참고하세요.

로그인할 사람이 없으므로 에이전트는 자신의 계정을 연결할 수 없습니다. 에이전트가 연결하지 않은 서버를 호출하면 `409`가 반환되며 워크스페이스 관리자가 연결해야 합니다.

에이전트 키를 사용한 요청이 `X-LangSmith-Profile`도 보내거나 최종 사용자를 지정하면 에이전트의 ID 대신 그 ID가 사용됩니다.

## 프로필로 호출하기

[프로필](tool-gateway-connect-accounts.md#connect-an-account-for-a-profile)은 워크스페이스 관리자가 한 번 연결하는, 이름이 있는 자격 증명 집합입니다. 로그인한 사람 없이 실행되는 에이전트, 예약 작업, 배포에 프로필을 사용하세요. 야간 보고 에이전트나 공유 GitHub 계정으로 작업하는 코딩 에이전트가 그 예입니다.

`X-LangSmith-Profile` 헤더에 프로필의 ID를 추가하세요.

```http
X-Api-Key: <service-key>
X-Tenant-Id: <workspace-id>
X-LangSmith-Profile: <profile-id>
```

UI에서 헤더를 복사하려면 **Tools** > **MCP servers**에서 **Connected as**를 **Profile**로 설정하고 프로필을 선택한 다음 **Copy profile header**를 클릭하세요. API로 프로필 ID를 나열하려면 개인 액세스 토큰으로 `GET /v1/managed-tools/profiles`를 보내세요.

프로필을 사용하려면 `workspaces:credentials:use` 또는 `agent-auth-credentials:use` 권한이 필요합니다. 워크스페이스 관리자, Workspace Admin 역할을 가진 서비스 키, 배포 런타임 키는 모두 이 조건을 충족합니다. 다른 키는 `403`을 받습니다.

프로필은 워크스페이스 도구 키트와 워크스페이스 서버에서만 작동하며 개인용에서는 작동하지 않습니다. 프로필이 연결하지 않은 서버를 호출하면 `409`가 반환되며 워크스페이스 관리자가 연결해야 합니다.

## ID 오류 해결하기

이 표의 오류는 요청이 ID를 지정하는 방식에서 비롯됩니다. 다른 오류는 [오류](tool-gateway-call-tools.md#errors)를 참고하세요.

| 상태 | 원인 | 해야 할 일 |
|--------|-------|------------|
| `400` | 요청이 프로필과 사용자, 또는 사용자의 토큰과 `X-LangSmith-Identity`처럼 둘 이상의 ID를 지정합니다. | `X-LangSmith-Profile`, `X-LangSmith-Identity`, 사용자의 토큰 중 하나만 보내세요. |
| `400` | `X-LangSmith-Identity`가 `provider:user-id`나 주체 ID가 아니거나, `X-LangSmith-Profile`이 프로필 ID가 아닙니다. | 헤더 값을 수정하세요. |
| `401` | 사용자의 액세스 토큰이 만료되었거나, 형식이 잘못되었거나, 연결된 ID 제공자의 것이 아닙니다. | [워크스페이스에 연결된](#link-your-identity-provider) 제공자의 유효한 토큰 하나를 보내세요. |
| `403` | 서비스 키가 사용자 ID를 보내지 않았거나, 키에 `workspaces:credentials:use` 또는 `agent-auth-credentials:use` 권한이 없습니다. | 사용자를 지정하거나 해당 권한 중 하나가 있는 키를 사용하세요. |
| `404` | 프로필이 이 워크스페이스에 존재하지 않습니다. | `GET /v1/managed-tools/profiles`로 ID를 확인하세요. |
| `409` | 호출에 필요한 서버에 대해 에이전트나 프로필의 자격 증명이 없습니다. | 워크스페이스 관리자에게 [연결](tool-gateway-connect-accounts.md)을 요청하세요. |

## 함께 보기

- [계정 연결하기](tool-gateway-connect-accounts.md)
- [Tool Gateway를 통해 도구 호출하기](tool-gateway-call-tools.md)
- [Tool Gateway의 작동 방식](tool-gateway-how-it-works.md)
- [정책 설정하기](tool-gateway-policies.md)
- [에이전트 환경](agent-environments.md)
