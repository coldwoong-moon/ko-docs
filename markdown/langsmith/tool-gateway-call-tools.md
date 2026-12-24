<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-call-tools | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Tool Gateway를 통해 도구 호출하기

HTTP로 Tool Gateway 도구 키트와 서버에 MCP 요청을 보내고, 연결 및 승인 프롬프트를 처리하고, 흔한 오류를 해결합니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

모든 [Tool Gateway](tool-gateway.md) 엔드포인트는 Streamable HTTP를 통한 표준 MCP 서버입니다. 따라서 일반 HTTP 요청으로 도구를 나열하고 호출할 수 있습니다. 자체 MCP 클라이언트를 만들거나 에이전트가 수행한 호출을 디버깅할 때 이 페이지를 사용하세요.

호출자에게 계정을 연결하거나 호출을 승인하도록 요청하는 응답도 다룹니다. Claude Code나 Cursor 같은 기존 클라이언트를 사용하려면 대신 [MCP 클라이언트 연결하기](tool-gateway-clients.md)를 참고하세요. 그 경우 클라이언트가 이러한 요청을 대신 보냅니다.

이 페이지의 예제는 [빠른 시작](tool-gateway-quickstart.md#before-you-begin)의 환경 변수를 사용하며 [도구 키트](tool-gateway-tool-kits.md)로 요청을 보냅니다. 같은 요청이 [me 키트](tool-gateway-tool-kits.md#use-the-me-kit)와 단일 서버의 엔드포인트인 `/v1/managed-tools/servers/<server-id>/mcp`에서도 작동합니다.

## MCP 요청 보내기

각 MCP 메시지를 JSON-RPC `POST` 요청으로 엔드포인트에 보내세요. 도구 키트와 me 키트는 요청 사이에 세션을 유지하지 않으므로 도구를 나열하거나 호출하기 전에 `initialize`를 보낼 필요가 없습니다. 도구 키트는 요청당 메시지 하나를 받으며 JSON-RPC 배치는 거부합니다. 단일 서버의 엔드포인트는 각 요청을 있는 그대로 서버에 전달하며 `text/event-stream`으로 응답할 수 있습니다. 해당 서버가 세션을 사용한다면 `initialize`를 먼저 보내고, 서버가 반환하는 `MCP-Session-Id` 헤더를 요청마다 반복해서 보내세요.

모든 요청은 다음 헤더를 보냅니다.

- **`X-Api-Key`**: LangSmith API 키. 이 키가 호출에 누구의 자격 증명을 사용할지 결정합니다. 다른 사용자나 에이전트로, 또는 프로필로 호출하려면 [사용자와 에이전트로 동작하기](tool-gateway-identity.md)를 참고하세요.
- **`X-Tenant-Id`**: 워크스페이스 ID.
- **`Content-Type`**: `application/json`.
- **`Accept`**: `application/json, text/event-stream`.
- **`MCP-Protocol-Version`**: 요청이 사용하는 MCP 프로토콜 버전.

MCP 프로토콜 버전 `2026-07-28`의 요청은 요청의 `_meta`에 프로토콜 버전과 클라이언트 기능도 보내야 합니다. 또한 메서드와 도구 이름을 헤더에 반복해야 합니다.

- **`Mcp-Method`**: `tools/list` 같은 JSON-RPC `method`.
- **`Mcp-Name`**: `tools/call`의 경우 `params.name`과 일치하는 도구 이름.

두 헤더 중 하나라도 빠진 `2026-07-28` 요청은 JSON-RPC 오류 코드 `-32020`과 함께 `400`을 반환합니다.

MCP 응답 안에서 [연결](#connect-when-a-call-asks) 및 [승인](#approve-a-tool-call) 프롬프트를 받으려면 프로토콜 버전 `2026-07-28`이 필요합니다. `2025-06-18` 같은 이전 버전의 요청은 추가 헤더와 `_meta`를 생략하며, 프롬프트 대신 HTTP 오류를 받습니다.

### 도구 나열하기

```bash
curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/<kit-id>/mcp" \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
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

응답의 `result.tools`에는 각 도구가 `linear_list_issues`처럼 에이전트가 호출하는 이름으로 나열됩니다. Tool Gateway가 도구 이름을 정하는 방식은 [키트 도구의 이름이 정해지는 방식](tool-gateway-tool-kits.md#how-kit-tools-are-named)을 참고하세요.

목록에는 아직 연결하지 않은 서버의 도구도 포함됩니다. [호출이 요청할 때 연결하기](#connect-when-a-call-asks)를 참고하세요.

### 도구 호출하기

```bash
curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/<kit-id>/mcp" \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: tools/call" \
  -H "Mcp-Name: linear_list_issues" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "linear_list_issues",
      "arguments": {},
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {}
      }
    }
  }'
```

응답의 `result.content`에는 서버의 결과가 변경 없이 그대로 담깁니다. 이를 에이전트에 대한 신뢰할 수 없는 입력으로 취급하세요. 도구 자체가 실패하면 `result.isError`는 `true`이지만 HTTP 상태는 여전히 `200`입니다.

Tool Gateway는 모든 호출에서 호출자의 자격 증명과 [정책](tool-gateway-policies.md)을 확인합니다. 실행할 수 없는 호출은 다음 섹션에 나오는 응답 중 하나를 반환합니다.

## 호출이 요청할 때 연결하기

도구 키트는 호출자가 연결하지 않은 서버의 도구를 포함해 모든 도구를 나열합니다. 그런 도구를 호출하면 실행되지 않습니다. 대신 Tool Gateway가 호출자에게 서버를 연결하도록 요청합니다. 요청 방식은 호출자가 누구로 동작하는지와 클라이언트가 무엇을 지원하는지에 따라 달라집니다.

### 호출하기 전에 확인하기

도구를 호출하지 않고 호출자가 아직 연결해야 하는 서버를 확인하려면 `GET /v1/managed-tools/kits/<kit-id>/connections`를 보내세요. 키트가 사용하는 각 서버를 나열하며, 호출자 기준으로 `connected`가 설정됩니다. me 키트에서도 작동합니다. 연결을 시작하려면 [계정 연결하기](tool-gateway-connect-accounts.md#connect-your-own-account)를 참고하세요.

호출자가 연결하지 않았고 Tool Gateway가 아직 도구를 알지 못하는 서버는 `connect_<server>`라는 자리 표시자 도구 하나로 나열됩니다. 자리 표시자를 호출하면 다른 호출과 마찬가지로 호출자에게 연결하도록 요청합니다.

도구 호출은 항상 호출자의 현재 자격 증명을 확인합니다.

### 호출자가 사용자일 때

사용자는 자신의 계정을 연결할 수 있으므로 호출이 로그인 링크를 반환합니다.

- **URL 유도를 지원하는 클라이언트**: 프로토콜 `2026-07-28`에서 `elicitation.url` 기능을 선언한 클라이언트는 연결할 서버마다 링크 하나가 담긴 `input_required` 결과를 받습니다. 클라이언트는 사용자에게 링크를 보여 줍니다. 사용자가 연결하면 클라이언트가 호출을 다시 보냅니다.
- **그 밖의 모든 클라이언트**: 호출이 `428`을 반환합니다. 본문의 각 `verification_url`을 열어 연결한 다음 호출을 다시 보내세요.

`428` 본문은 엔드포인트에 따라 다릅니다. 한 호출에 둘 이상의 서버가 필요할 수 있으므로 도구 키트나 me 키트는 `credentials` 배열을 반환합니다.

```json
{
  "status": 428,
  "detail": "Authorize the linked servers, then retry the MCP request",
  "credentials": [
    {
      "kind": "oauth",
      "slug": "mt-<server-id>",
      "display_name": "Linear",
      "verification_url": "<sign-in-url>",
      "auth_id": "<auth-id>"
    }
  ]
}
```

단일 서버의 엔드포인트는 자격 증명 하나에 대한 같은 필드를 `credentials` 배열 없이 최상위 수준에서 반환합니다.

```json
{
  "status": 428,
  "kind": "oauth",
  "slug": "mt-<server-id>",
  "display_name": "Linear",
  "verification_url": "<sign-in-url>",
  "auth_id": "<auth-id>"
}
```

링크는 호출자만 열어야 합니다. 로그인하거나 키를 입력한 사람의 계정이 호출자에게 연결되기 때문입니다. `kind` 필드는 링크가 사용자에게 무엇을 요청하는지 알려 줍니다.

- **`secret`**: 사용자가 API 키를 입력합니다.
- **`oauth`**: 사용자가 제공자에 로그인합니다. 백엔드나 ID 제공자 토큰으로 식별된 사용자에게는 먼저 **Continue** 버튼이 있는 LangSmith 페이지가 표시됩니다.

이러한 OAuth 링크에서 **Continue** 이후에 일어나는 일은 워크스페이스 설정에 따라 다릅니다.

- **확인 페이지가 없는 경우**: 브라우저가 제공자 로그인으로 바로 이동하며, 누가 로그인하는지 확인하는 것은 없습니다.
- **확인 페이지가 있는 경우**: LangSmith가 브라우저를 앱의 [확인 페이지](agent-auth-verify-page.md)로 보냅니다. 이 페이지는 사용자를 제공자로 보내기 전에 의도한 사용자가 앱에 로그인되어 있는지 확인합니다.

### 호출자가 에이전트 또는 프로필일 때

로그인할 사람이 없으므로 에이전트나 [프로필](tool-gateway-connect-accounts.md#connect-an-account-for-a-profile)은 자신의 자격 증명을 연결할 수 없습니다. 호출은 `409` 문제 세부 정보(problem details)를 반환하며, 그 `remedy`는 워크스페이스 관리자에게 서버를 연결하도록 요청합니다. 응답에는 로그인 링크가 없습니다. 워크스페이스 관리자가 에이전트나 프로필의 자격 증명을 연결해야 하며, 그런 다음 에이전트가 다시 시도할 수 있습니다. [계정 연결하기](tool-gateway-connect-accounts.md)를 참고하세요.

## 도구 호출 승인하기

[승인 정책](tool-gateway-policies.md)은 일치하는 각 호출을 호출자가 승인할 때까지 일시 중지합니다. 승인은 별도의 검토자가 아니라 MCP 클라이언트를 사용하는 사람이 합니다. 호출을 관리자에게 보내는 용도가 아니라 실행 전에 호출을 확인하는 용도로 사용하세요.

프로토콜 `2026-07-28`에서 폼 유도를 지원하는 클라이언트는 승인 폼을 보여 줍니다. 폼에는 도구, 서버, 승인을 요구하는 정책, 호출의 인수가 표시됩니다.

- **수락**: 호출이 실행됩니다.
- **거절 또는 취소**: 호출이 실행되지 않습니다. 결과는 "The user declined this tool call, so it did not run."이라는 텍스트가 담긴 도구 오류입니다.

이전 프로토콜 버전의 모든 요청을 포함해 폼을 표시할 수 없는 클라이언트는 `403`을 받으며 호출은 실행되지 않습니다. 도구를 호출하려면 폼 유도를 지원하는 클라이언트를 사용하거나 조직 관리자에게 정책 변경을 요청하세요.

거부 정책은 `403`과 `"code": "tool_call_blocked"`로 호출을 차단합니다. Tool Gateway는 호출이 안전하지 않다고 판단해 차단할 때도 같은 응답을 반환하므로, 응답만으로는 어느 쪽이 호출을 차단했는지 알 수 없습니다. `detail` 텍스트는 바뀔 수 있으므로 `code`로 판별하세요. 차단된 도구도 도구 목록에는 여전히 나타납니다.

## 오류

대부분의 오류 응답은 JSON 문제 세부 정보입니다. `detail` 필드는 무엇이 잘못되었는지 알려 주고, `remedy`가 있으면 다음에 할 일을 알려 줍니다. 두 가지 오류는 다른 본문을 사용합니다. 인증 실패는 `{"error": "Unauthorized"}`를 반환할 수 있고, `Mcp-Method` 또는 `Mcp-Name` 헤더가 없거나 일치하지 않으면 JSON-RPC 오류가 반환됩니다.

| 상태 | 의미 | 해야 할 일 |
|--------|---------|------------|
| `400` | 요청 형식이 잘못되었습니다. 예를 들어 JSON-RPC 배치이거나, `mode`가 `search`가 아니거나, 프로토콜 `2026-07-28`에서 `Mcp-Method` 또는 `Mcp-Name` 헤더가 없는 경우입니다. | 요청당 JSON-RPC 메시지 하나를 보내고, 쿼리 문자열과 헤더를 확인하세요. |
| `401` | 인증이 없거나 유효하지 않습니다. | API 키와 `X-Tenant-Id`를 확인하세요. |
| `403` | 거부 정책이 호출을 차단했거나, 승인 정책에 폼을 표시할 수 있는 클라이언트가 필요하거나, 워크스페이스 관리자가 서버를 껐거나, 호출자에게 권한이 없습니다. | `detail`을 읽으세요. 정책은 [도구 호출 승인하기](#approve-a-tool-call)를 참고하세요. |
| `404` | 도구 키트, 서버, 프로필이 존재하지 않거나 호출자가 볼 수 없습니다. | URL의 ID나 `X-LangSmith-Profile` 헤더를 확인하세요. |
| `409` | 호출에 필요한 서버에 대해 에이전트나 프로필의 자격 증명이 없습니다. | 워크스페이스 관리자에게 [연결](tool-gateway-connect-accounts.md)을 요청하세요. |
| `413` | 요청 본문이 1 MB보다 큽니다. | 더 작은 요청을 보내세요. |
| `428` | 호출에 필요한 서버를 사용자가 연결하지 않았습니다. | 각 `verification_url`을 열어 연결한 다음 다시 시도하세요. [호출자가 사용자일 때](#when-the-caller-is-a-user)를 참고하세요. |
| `429` | 워크스페이스가 요청 속도 제한에 도달했거나, 사용량이 측정되는 내장 서버가 월간 한도에 도달했습니다. | `Retry-After` 헤더의 초만큼 기다린 다음 다시 시도하세요. |
| `502` | MCP 서버에 연결할 수 없거나 서버가 오류를 반환했습니다. | 서버의 URL이 올바르고 서비스가 실행 중인지 확인하세요. |
| `503` | 도구 호출을 일시적으로 사용할 수 없습니다. | 나중에 다시 시도하세요. |
| `504` | MCP 서버가 60초 안에 응답을 시작하지 않았습니다. | 다시 시도하거나 서비스의 상태를 확인하세요. |

단일 서버의 엔드포인트는 MCP 서버의 다른 상태 코드를 변경 없이 전달합니다. 요청, 응답, 속도 제한은 [제한](tool-gateway-how-it-works.md#limits)을 참고하세요.

## 함께 보기

- [MCP 클라이언트 연결하기](tool-gateway-clients.md)
- [사용자와 에이전트로 동작하기](tool-gateway-identity.md)
- [계정 연결하기](tool-gateway-connect-accounts.md)
- [정책 설정하기](tool-gateway-policies.md)
- [Tool Gateway의 작동 방식](tool-gateway-how-it-works.md)
