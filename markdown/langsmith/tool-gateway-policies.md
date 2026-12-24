<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-policies | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Tool Gateway 정책 설정하기

Tool Gateway 도구 호출을 차단하거나 실행 전에 승인을 요구하고, 정책이 적용될 때 호출자가 무엇을 받는지 확인합니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

정책은 [Tool Gateway](tool-gateway.md)가 모든 도구 호출에서 확인하는 규칙입니다. 누가 어떤 도구를 호출하는지를 기준으로 호출을 일치시켜, 호출을 차단하거나 호출자가 실행 전에 하나하나 승인하도록 요구합니다. 에이전트가 데이터를 쓰거나 삭제하거나 전송하는 도구를 호출하지 못하게 막거나, 그 전에 확인 단계를 추가하려면 정책을 사용하세요.

정책은 호출자가 무엇을 호출할 수 있는지 제어합니다. [도구 키트](tool-gateway-tool-kits.md)는 에이전트에 어떤 도구가 보이는지만 제어합니다. 따라서 접근을 제한하는 데 키트에 의존하지 마세요. [도구 키트는 선별하고 정책은 강제합니다](tool-gateway-how-it-works.md#tool-kits-curate-policies-enforce)를 참고하세요.

정책을 보려면 `organization:read` 권한이 필요합니다. 정책을 만들거나 변경하거나 삭제하려면 서비스 키가 아니라 개인 액세스 토큰이나 LangSmith 세션이 필요하고, 다음 역할 중 하나가 있어야 합니다.

- **Organization Admin**: 모든 워크스페이스에 적용되는 정책을 포함해 조직의 모든 정책을 관리합니다.
- **Workspace Admin**: 로그인한 워크스페이스 또는 `X-Tenant-Id` 헤더가 지정하는 워크스페이스로 제한된 정책만 관리합니다. Workspace Admin은 정책을 모든 워크스페이스에 적용하거나 다른 워크스페이스로 옮길 수 없습니다.

역할은 [역할 기반 접근 제어](rbac.md)를 참고하세요.

## 정책의 작동 방식

각 정책은 두 가지 효과 중 하나를 갖습니다.

| 효과(UI) | `effect`(API) | 일치하는 호출에 일어나는 일 |
|-------------|----------------|---------------------------------|
| **Block** | `FORBID` | 호출이 실행되지 않습니다. |
| **Ask for approval** | `REQUIRE_APPROVAL` | 호출자가 MCP 클라이언트에서 승인한 뒤에만 호출이 실행됩니다. |

Tool Gateway는 호출마다 다음 규칙을 적용합니다.

- **기본적으로 허용**: 일치하는 정책이 없는 호출은 실행됩니다.
- **차단이 우선**: 호출이 차단 정책과 승인 정책에 모두 일치하면 호출이 차단됩니다.
- **모든 엔드포인트**: 정책은 도구 키트, me 키트, 단일 서버의 엔드포인트를 통한 호출에 적용됩니다. [검색 모드](tool-gateway-clients.md)에서는 `call_tool`이 실행하는 도구에 적용됩니다.
- **조직 또는 워크스페이스**: 정책은 조직의 모든 워크스페이스에 적용되거나, 선택한 워크스페이스 하나에 적용됩니다.
- **즉시 적용**: 정책을 만들거나 변경하거나 끄거나 삭제하면 다음 호출부터 효력이 발생합니다.

정책은 도구 목록이 아니라 호출을 확인합니다. 차단된 도구도 키트가 나열하는 도구에는 여전히 나타납니다.

에이전트는 자신의 [에이전트 환경](agent-environments.md)에 바인딩된 API 키로 호출할 수 있습니다. 이때 Tool Gateway는 키에 대한 정책과 에이전트에 대한 정책을 모두 확인합니다. 둘 중 하나라도 차단하면 호출이 차단됩니다. 정책은 호출을 제한할 수만 있으므로, 에이전트에 대한 정책이 키에 대한 차단을 해제하는 일은 없습니다.

## 정책 만들기

이 예제는 누군가 [빠른 시작](tool-gateway-quickstart.md)의 `save_issue` 도구로 Linear 이슈를 만들기 전에 승인을 요구합니다.

=== "UI"

    1. **Tools** > **Policies**로 이동해 **Create policy**를 클릭합니다.
    1. `approve-linear-issues` 같은 **Name**을 입력하고, 원하면 **Description**도 입력합니다. 설명을 비워 두면 LangSmith가 정책 요약을 사용합니다.
    1. **When a call matches**에서 **Ask for approval**을 선택합니다. 일치하는 호출을 중지하려면 대신 **Block**을 선택합니다.
    1. **Workspaces**에서 **All workspaces**를 유지하거나 워크스페이스 하나를 선택합니다. Workspace Admin은 현재 워크스페이스만 선택할 수 있습니다.
    1. **Applies to**에서 **Everyone**을 선택하거나, 호출자 종류를 선택하고 호출자를 고릅니다. [정책이 적용될 대상 선택하기](#choose-who-a-policy-applies-to)를 참고하세요.
    1. (선택 사항) **Except**에서 정책을 적용하지 않을 호출자를 고릅니다.
    1. **Tools**에서 Linear의 `save_issue`를 검색해 선택합니다. 서버의 모든 도구나 **All tools**를 선택할 수도 있습니다.
    1. **Create policy**를 클릭합니다.

    도구 선택기에는 현재 워크스페이스의 서버가 나열됩니다. 다른 워크스페이스의 서버를 고르려면 먼저 그 워크스페이스로 전환하세요.

    새 정책은 켜진 상태입니다. **Policies** 탭에는 각 정책이 **On** 또는 **Off** 스위치와 함께 나열됩니다.

=== "API"

    `POST /v1/agent-policies`를 보내세요. 정책 API는 `/v1/managed-tools/` 아래에 있지 않습니다. 이 페이지의 API 예제는 [빠른 시작](tool-gateway-quickstart.md)의 환경 변수를 사용합니다.

    ```bash
    curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/agent-policies" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{
        "name": "approve-linear-issues",
        "description": "Approve each Linear issue before it is created",
        "effect": "REQUIRE_APPROVAL",
        "workspace_id": "<workspace-id>",
        "scope": {
          "principals": [{"type": "*", "id": "*"}],
          "actions": ["<linear-server-id>_save_issue"]
        }
      }'
    ```

    요청은 `id`를 포함한 정책과 함께 `201`을 반환합니다.

    - **`name`**: 필수입니다. [정책 이름과 제한](#policy-names-and-limits)을 참고하세요.
    - **`description`**: API에서는 필수이며 최대 1,024자입니다.
    - **`effect`**: `FORBID` 또는 `REQUIRE_APPROVAL`.
    - **`workspace_id`**: 정책이 적용되는 워크스페이스. 생략하면 조직의 모든 워크스페이스에 정책이 적용됩니다.
    - **`scope.principals`**: 정책이 적용되는 호출자. [정책이 적용될 대상 선택하기](#choose-who-a-policy-applies-to)를 참고하세요.
    - **`scope.except_principals`**: (선택 사항) 정책이 적용되지 않는 호출자.
    - **`scope.actions`**: 정책이 적용되는 도구. [정책이 적용될 도구 선택하기](#choose-which-tools-a-policy-applies-to)를 참고하세요.
    - **`is_enabled`**: (선택 사항) `false`로 설정하면 정책을 꺼진 상태로 만듭니다. 기본값은 `true`입니다.

### 정책이 적용될 대상 선택하기

`scope.principals`와 `scope.except_principals`의 각 항목은 `type`과 `id`를 가진 객체입니다. 해당 유형의 모든 호출자와 일치시키려면 `id`에 `"*"`를 사용하세요.

| 적용 대상(UI) | API 항목 | 일치하는 호출 |
|-----------------|-----------|---------------|
| **Everyone** | `{"type": "*", "id": "*"}` | 모든 호출자의 호출. `principals`의 유일한 항목이어야 합니다. |
| **Users** | `{"type": "User", "id": "<user-id>"}` | 사용자가 자신의 개인 액세스 토큰이나 LangSmith 세션으로 수행하는 호출. |
| **User groups** | `{"type": "Team", "id": "<user-group-id>"}` | [사용자 그룹](user-groups.md) 구성원의 호출. |
| **Service keys** | `{"type": "ServiceKey", "id": "<api-key-id>"}` | 서비스 키가 수행하는 호출. |
| **Agents** | `{"type": "AgentIdentity", "id": "<agent-environment-id>"}` | 에이전트가 해당 [에이전트 환경](agent-environments.md)에 바인딩된 API 키로 수행하는 호출. |
| API 전용 | `{"type": "Role", "id": "<role-id>"}` | 직접 또는 사용자 그룹을 통해 워크스페이스 역할이 해당 역할인 사용자의 호출. |
| API 전용 | `{"type": "FleetAgent", "id": "<assistant-id>"}` | [Fleet](fleet/index.md) 에이전트가 수행하는 호출. |

**Users**, **Service keys**, **Agents**의 `id`에 `"*"`를 사용하면 해당 유형의 모든 호출자와 일치합니다. UI에서는 이를 **All users**, **All service keys**, **All agents**로 표시합니다. 사용자 그룹과 역할은 ID 하나를 지정해야 합니다.

**User groups**는 조직에서 사용자 그룹을 사용할 때 UI에 나타납니다. **Except**에는 **Everyone**을 제외한 같은 호출자를 지정할 수 있습니다.

### 정책이 적용될 도구 선택하기

`scope.actions`의 각 항목은 서버와 해당 서버에서의 이름으로 도구를 지정합니다.

| 도구 | API 항목 |
|-------|-----------|
| 직접 추가한 서버의 도구 하나 | `<server-id>_<tool-name>`. 예: `<linear-server-id>_save_issue` |
| 직접 추가한 서버의 모든 도구 | `<server-id>_*` |
| 내장 서버의 도구 하나 | `langsmith_<key>_<tool-name>`. 예: `langsmith_parallel_parallel_web_search` |
| 내장 서버의 모든 도구 | `langsmith_<key>_*` |
| 모든 서버의 모든 도구 | `*`. 유일한 항목이어야 함 |

!!! note

    정책은 직접 추가한 서버를 키트에서 도구 앞에 붙는 서버 이름이 아니라 ID로 지정합니다. 예를 들어 키트에는 `linear_save_issue`로 나열되지만 정책 항목은 `<linear-server-id>_save_issue`입니다. 서버의 ID를 찾으려면 `GET /v1/managed-tools/servers`로 서버를 나열하세요.

정책은 아직 어떤 키트에도 포함되지 않은 서버를 포함해 모든 서버의 도구를 지정할 수 있습니다. 호출자가 그 도구에 접근할 수 있게 되는 즉시 정책이 적용됩니다.

### 정책 이름과 제한

- **이름**: 1~63자의 소문자, 숫자, 하이픈. 문자로 시작하고 문자나 숫자로 끝나야 하며 조직에서 고유해야 합니다. 이름이 중복되면 `409`가 반환됩니다.
- **호출자와 도구**: `principals`, `except_principals`, `actions`에 각각 최대 100개 항목.
- **정책**: 모든 워크스페이스에 적용되는 정책 최대 1,000개, 그리고 각 워크스페이스로 제한된 정책 최대 100개. 둘 중 한 제한을 넘겨 정책을 만들면 `422`가 반환됩니다.

## 호출자에게 보이는 것

- **차단**: 호출이 `"code": "tool_call_blocked"`와 함께 `403`을 반환합니다.
- **승인 요청**: 폼 유도(form elicitation)를 지원하는 MCP 클라이언트는 호출자에게 승인 폼을 보여 줍니다. 폼에는 도구, 서버, 승인을 요구하는 정책, 호출의 인수가 표시됩니다. 호출자가 수락하면 호출이 실행됩니다. 호출자가 거절하면 호출이 도구 오류를 반환하고 실행되지 않습니다. 폼을 표시할 수 없는 클라이언트는 `403`을 받습니다.

호출을 승인하는 사람은 별도의 검토자가 아니라 호출자입니다. 승인은 각 호출을 실행 전에 확인하는 것이며 호출을 관리자에게 보내지는 않습니다. 사람 없이 실행되는 에이전트는 호출을 승인할 수 없습니다. 그런 에이전트가 도구를 호출하지 못하게 하려면 차단 정책을 사용하세요.

응답과 호출자의 처리 방법은 [도구 호출 승인하기](tool-gateway-call-tools.md#approve-a-tool-call)를 참고하세요.

## 정책 끄기, 편집, 삭제하기

### 정책 끄기 또는 켜기

꺼진 정책은 저장된 채로 남지만 어떤 호출에도 적용되지 않습니다.

- **UI**: **Tools** > **Policies**에서 정책의 **On** 스위치를 사용합니다.
- **API**: `PATCH /v1/agent-policies/<policy-id>`를 보냅니다. `PATCH`가 받는 필드는 `is_enabled`뿐입니다.

    ```bash
    curl -sS -X PATCH "$LANGSMITH_ENDPOINT/v1/agent-policies/<policy-id>" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{"is_enabled": false}'
    ```

### 정책 편집하기

- **UI**: **Tools** > **Policies**에서 정책의 편집 작업을 클릭하고 변경한 다음 **Save**를 클릭합니다.
- **API**: 만들 때와 같은 형식으로 정책 전체를 담아 `PUT /v1/agent-policies/<policy-id>`를 보냅니다. `PUT`은 모든 필드를 대체하고 정책의 ID를 유지합니다. `is_enabled`를 생략하면 정책이 켜집니다.

### 정책 삭제하기

- **UI**: **Tools** > **Policies**에서 정책의 삭제 작업을 클릭한 다음 확인합니다.
- **API**:

    ```bash
    curl -sS -X DELETE "$LANGSMITH_ENDPOINT/v1/agent-policies/<policy-id>" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
    ```

    요청은 정책이 이미 삭제된 경우를 포함해 `204`를 반환합니다.

정책의 ID를 찾으려면 `GET /v1/agent-policies`로 정책을 나열하세요. 응답은 `items`에 최대 20개의 정책을 담습니다. 최대 100개까지 반환하려면 `page_size`를 설정하고, 다음 페이지를 가져오려면 응답의 `next_cursor`를 `cursor`로 전달하세요.

정책의 생성, 변경, 삭제는 조직의 감사 로그에 기록됩니다. [트레이스와 감사 로그](tool-gateway-traces.md)를 참고하세요.

## 함께 보기

- [도구 호출 승인하기](tool-gateway-call-tools.md#approve-a-tool-call)
- [Tool Gateway의 작동 방식](tool-gateway-how-it-works.md)
- [사용자와 에이전트로 동작하기](tool-gateway-identity.md)
- [트레이스와 감사 로그](tool-gateway-traces.md)
- [역할 기반 접근 제어](rbac.md)
