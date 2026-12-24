<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-tool-kits | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 도구 키트 만들기

Tool Gateway 도구 키트를 만들고, 업데이트하고, 삭제합니다. 도구 키트는 원하는 수의 MCP 서버에서 선택한 도구 집합을 하나의 MCP URL에서 제공합니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

도구 키트는 [Tool Gateway](tool-gateway.md)가 하나의 MCP URL에서 제공하는 선택된 도구 집합입니다. 도구는 원하는 수의 MCP 서버와 내장 서버에서 가져올 수 있습니다. 각 에이전트에 필요한 도구만 담은 키트를 제공하면 도구 목록이 짧게 유지되고 도구 선택이 정확해집니다.

키트는 엔드포인트가 노출할 도구를 선별합니다. 호출자가 어떤 도구를 호출할 수 있는지는 제어하지 않습니다. 같은 호출자가 [me 키트](#use-the-me-kit)를 통해 자신이 사용할 수 있는 모든 도구에 접근할 수 있기 때문입니다. 호출자가 할 수 있는 일을 제한하려면 권한과 [정책](tool-gateway-policies.md)을 사용하세요. [도구 키트는 선별하고 정책은 강제합니다](tool-gateway-how-it-works.md#tool-kits-curate-policies-enforce)를 참고하세요.

## 도구 키트 만들기

키트는 이미 [추가된](tool-gateway-servers.md) 서버에서 도구를 선택합니다. 키트를 관리하려면 개인 액세스 토큰 같은 사용자 자격 증명이 필요합니다. 서비스 키는 키트의 도구를 호출할 수 있지만 키트를 만들거나 변경하거나 삭제할 수 없습니다.

### 범위 선택하기

각 키트에는 범위가 있습니다. 범위는 키트를 만들 때 선택하며 나중에 바꿀 수 없습니다.

- **워크스페이스**: 워크스페이스의 모든 사람이 키트를 보고 사용할 수 있습니다. 워크스페이스 서버와 내장 서버를 포함할 수 있지만 개인 서버는 포함할 수 없습니다. 워크스페이스 관리자가 워크스페이스 키트를 만들 수 있습니다.
- **개인**: 본인만 키트를 보고, 사용하고, 변경하고, 삭제할 수 있습니다. 자신의 개인 서버도 포함할 수 있습니다. 워크스페이스 관리자와 워크스페이스 편집자가 개인 키트를 만들 수 있습니다.

개인 서버의 도구를 포함하는 워크스페이스 키트는 `400`을 반환합니다. 개인 도구와 워크스페이스 도구를 함께 쓰려면 개인 키트를 만드세요.

### 도구 선택하기

=== "UI"

    1. **Tools** > **Tool kits**로 이동해 **Create tool kit**을 클릭합니다.
    1. **Tool kit name**을 입력하고, 원하면 설명도 입력합니다.
    1. 키트를 사용할 수 있는 사람으로 **Workspace** 또는 **Personal**을 선택합니다.
    1. 도구 선택기에서 포함할 도구를 선택합니다. 서버로 필터링하면 도구를 더 빨리 찾을 수 있습니다.
    1. **Review tool selection**을 클릭합니다. (선택 사항) 도구에 **Custom label**을 입력하거나 잘못 선택한 도구를 제거합니다.
    1. **Create tool kit**을 클릭합니다.

    키트의 패널에는 에이전트가 호출하는 이름으로 도구가 나열되고 키트의 MCP URL이 표시됩니다.

=== "API"

    `name`과 `tools` 배열을 담아 `POST /v1/managed-tools/kits`를 보내세요. 각 항목은 서버 하나의 도구 하나를 지정합니다. 직접 추가한 서버에는 `server_id`를, 내장 서버에는 `builtin_server_key`를 설정하세요. `tool_name`은 해당 서버에서의 도구 이름으로 설정하세요. 이 페이지의 API 예제는 [빠른 시작](tool-gateway-quickstart.md)의 환경 변수를 사용합니다.

    ```bash
    curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/kits" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{
        "name": "Support agent tools",
        "description": "Tools for the support agent",
        "scope": "workspace",
        "tools": [
          {"server_id": "<server-id>", "tool_name": "<tool-name>"},
          {"builtin_server_key": "<built-in-key>", "tool_name": "<tool-name>"}
        ]
      }'
    ```

    응답에는 키트의 `id`, `mcp_path`, 그리고 에이전트가 호출하는 이름인 각 도구의 `mcp_name`이 담깁니다. `scope`의 기본값은 `workspace`입니다. 도구에 표시 레이블을 지정하려면 항목에 `exposed_name`을 추가하세요.

    LangSmith는 각 서버가 존재하는지는 확인하지만, 각 도구 이름이 서버에 존재하는지는 확인하지 않습니다. 서버가 나열하는 그대로 도구 이름을 복사하세요.

키트 이름은 워크스페이스에서 고유해야 합니다. 키트를 만들 때는 1~10,000개의 도구가 필요합니다. 업데이트로 키트를 비울 수도 있습니다.

에이전트나 MCP 클라이언트를 키트의 URL에 연결하려면 [MCP 클라이언트 연결하기](tool-gateway-clients.md)를 참고하세요.

## 키트 도구의 이름이 정해지는 방식

Tool Gateway는 서로 다른 서버의 도구가 충돌하지 않도록 키트의 각 도구 이름에 접두사를 붙입니다.

- **직접 추가한 서버**: `<server>_<tool>`. 여기서 `<server>`는 서버 이름을 소문자로 바꾸고, 문자와 숫자가 아닌 문자가 이어진 부분을 각각 밑줄 하나로 바꾼 것입니다. 예를 들어 이름이 `Linear`인 서버의 `list_issues`는 `linear_list_issues`가 됩니다.
- **내장 서버**: `langsmith_<key>_<tool>`. 여기서 `<key>`는 내장 서버의 키입니다.

Tool Gateway는 도구를 키트에 처음 추가할 때 이름을 정합니다. 나중에 서버 이름을 바꿔도 도구 이름은 바뀌지 않으므로, 이미 그 도구를 호출하는 에이전트는 계속 작동합니다.

구두점만 다른 이름을 가진 서버가 두 개 있는 경우처럼, 한 키트의 두 도구가 같은 이름을 갖게 될 수 있습니다. 이런 키트를 만들거나 저장하면 `400`이 반환됩니다. 서버 중 하나의 이름을 바꾼 다음 다시 시도하세요.

사용자 지정 레이블(API의 `exposed_name`)은 클라이언트가 도구에 표시하는 제목을 바꿉니다. 에이전트가 호출하는 이름은 바꾸지 않습니다.

## 연결하기 전에 호출자에게 보이는 것

키트는 호출자가 아직 연결하지 않은 서버의 도구를 포함해 모든 도구를 모든 호출자에게 나열합니다. 그런 도구를 호출하면 호출자에게 서버를 연결하도록 요청하고, 호출자는 연결한 다음 호출을 다시 시도합니다. 에이전트 ID나 프로필을 사용하는 호출자는 연결할 수 없으므로 관리자가 자격 증명을 연결할 때까지 호출이 실패합니다. [도구 호출하기](tool-gateway-call-tools.md)를 참고하세요.

Tool Gateway는 서버를 연결하지 않은 호출자에게도 서버의 도구를 나열할 수 있습니다. 누군가 키트를 저장하거나 새로 고치면 Tool Gateway가 그 사람의 연결을 통해 얻은 도구 목록을 저장하기 때문입니다. 키트를 저장하거나 새로 고친 사람 중 아무도 서버에 연결되어 있지 않았다면, 키트는 그 서버에 대해 `connect_<server>`라는 자리 표시자 도구 하나를 대신 나열합니다. 자리 표시자를 호출하면 호출자에게 연결하도록 요청합니다.

## 키트의 도구 새로 고치기

Tool Gateway는 각 서버의 도구 목록을 두 시간 동안 캐시합니다. 서버가 도구를 추가, 제거, 변경했을 때 변경 사항을 더 빨리 반영하려면 키트를 새로 고치세요. 새로 고치면 연결하지 않은 호출자에게 보이는 저장된 도구 목록도 업데이트됩니다.

새로 고치려면 키트를 업데이트할 권한이 필요합니다.

- **UI**: **Tools** > **Tool kits**에서 키트를 연 다음 **Refresh tools**를 클릭합니다.
- **API**:

    ```bash
    curl -sS -X POST "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/<kit-id>/tool-refresh" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
    ```

    응답의 `missing_credentials`에는 연결하지 않은 서버가 나열됩니다. 이 서버들의 도구 목록은 새로 고쳐지지 않습니다. 해당 서버를 연결한 다음 다시 새로 고치세요.

서버가 더 이상 나열하지 않는 도구는 키트의 선택 항목에는 남지만 호출자에게는 더 이상 나열되지 않습니다. 제거하려면 [키트를 업데이트](#update-a-tool-kit)하세요.

## me 키트 사용하기

`/v1/managed-tools/kits/me/mcp`에 있는 me 키트는 호출자가 사용할 수 있는 모든 도구를 제공합니다. 호출자가 호출할 수 있는 워크스페이스 서버, 호출자의 개인 서버, 활성화된 모든 내장 서버가 포함됩니다. 직접 만드는 키트가 아닙니다. Tool Gateway가 요청마다 구성하며 저장하지 않습니다.

키트를 선별하지 않고 자신의 MCP 클라이언트에 사용할 수 있는 모든 도구를 제공하려면 me 키트를 사용하세요. 에이전트에는 필요한 도구만 담은 저장된 키트를 사용하는 것이 좋습니다.

me 키트는 저장된 키트와 다음과 같은 점이 다릅니다.

- 호출자가 연결하지 않은 서버는 항상 개별 도구가 아니라 하나의 `connect_<server>` 도구로 나열됩니다.
- 호출자의 서버 두 개가 같은 이름을 가지면 도구 이름은 `<server>_<id>_<tool>`이 되며, 여기서 `<id>`는 서버 ID의 끝부분입니다.
- 많은 도구를 제공할 수 있으므로, 나머지 도구를 검색하고 호출하는 세 가지 도구만 나열하는 검색 모드를 고려하세요. [MCP 클라이언트 연결하기](tool-gateway-clients.md)를 참고하세요.

## 도구 키트 업데이트하기

키트의 이름, 설명, 도구를 변경할 수 있습니다. 범위는 변경할 수 없습니다.

- **UI**: **Tools** > **Tool kits**에서 키트를 연 다음 **Edit**을 클릭합니다. 세부 정보나 도구 선택을 변경한 다음 **Save changes**를 클릭합니다.
- **API**: 변경할 필드만 담아 `PATCH /v1/managed-tools/kits/<kit-id>`를 보냅니다.

    ```bash
    curl -sS -X PATCH "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/<kit-id>" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{
        "tools": [
          {"server_id": "<server-id>", "tool_name": "<tool-name>"}
        ]
      }'
    ```

    `tools`는 키트의 선택 항목 전체를 대체합니다. 키트에 남겨야 할 모든 도구를 포함하세요. 빈 배열을 보내면 모든 도구가 제거됩니다.

키트의 ID를 찾으려면 UI에서 키트의 MCP URL에서 복사하거나 `GET /v1/managed-tools/kits`로 키트를 나열하세요. 한 범위만 나열하려면 `?scope=workspace` 또는 `?scope=personal`을 추가하세요.

## 도구 키트 삭제하기

키트를 삭제하면 MCP URL이 제거됩니다. 키트가 사용하던 서버와 연결된 모든 계정은 그대로 남습니다. 키트의 URL을 사용하는 에이전트와 클라이언트는 작동을 멈춥니다.

- **UI**: **Tools** > **Tool kits**에서 키트를 열고 **Delete**를 클릭한 다음 확인합니다.
- **API**:

    ```bash
    curl -sS -X DELETE "$LANGSMITH_ENDPOINT/v1/managed-tools/kits/<kit-id>" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID"
    ```

    요청은 키트가 이미 삭제된 경우를 포함해 `204`를 반환합니다.

워크스페이스 키트를 삭제하려면 MCP 서버를 삭제할 권한이 필요합니다. 개인 키트는 소유자만 삭제할 수 있습니다.

## 함께 보기

- [Tool Gateway의 작동 방식](tool-gateway-how-it-works.md)
- [MCP 서버 추가하기](tool-gateway-servers.md)
- [MCP 클라이언트 연결하기](tool-gateway-clients.md)
- [도구 호출하기](tool-gateway-call-tools.md)
- [정책 설정하기](tool-gateway-policies.md)
