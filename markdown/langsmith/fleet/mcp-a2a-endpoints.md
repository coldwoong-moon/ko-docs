<!-- 원문: https://docs.langchain.com/langsmith/fleet/mcp-a2a-endpoints | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# MCP와 A2A로 Fleet 에이전트 호출하기

Claude Code와 Cursor 같은 MCP 클라이언트나 A2A 클라이언트 및 다른 에이전트를 MCP 및 A2A 엔드포인트를 통해 Fleet 에이전트에 연결합니다.

모든 Fleet 에이전트는 자체 [Model Context Protocol](https://modelcontextprotocol.io/introduction)(MCP) 엔드포인트와 [Agent2Agent](https://a2a-protocol.org/latest/)(A2A) 엔드포인트를 제공합니다. Claude Code와 Cursor 같은 MCP 클라이언트와 다른 에이전트 같은 A2A 클라이언트는 [Fleet API](https://docs.langchain.com/langsmith/fleet/code)를 직접 호출하지 않고도 에이전트에 작업을 넘기고, 대화를 이어 가고, 승인 및 로그인 요청에 응답할 수 있습니다.

이 엔드포인트를 사용하면 다른 클라이언트가 에이전트를 호출합니다. [원격 MCP 서버](remote-mcp-servers.md)는 반대 방향으로, MCP 서버의 도구를 에이전트에 추가합니다. 에이전트는 둘 다 사용할 수 있습니다.

## 시작하기 전에

두 엔드포인트는 같은 방식으로 인증합니다.

- **에이전트 ID**: 에이전트를 열고, 사이드바에서 **Advanced settings**를 펼친 다음 **Developer**에서 **View code snippets**를 클릭합니다. 자세한 내용은 [에이전트 ID와 URL 가져오기](https://docs.langchain.com/langsmith/fleet/code#1-get-the-agent-id-and-url)를 참고하세요.
- **자격 증명**: [개인 액세스 토큰(PAT)](../create-account-api-key.md)을 만들고 `X-Api-Key` 헤더로 보냅니다. Fleet 외부 OIDC가 구성된 셀프 호스팅 인스턴스에서는 대신 ID 제공자의 액세스 토큰을 `Authorization: Bearer <token>`으로 보낼 수 있습니다.
- **워크스페이스 ID**: 에이전트를 소유한 워크스페이스의 ID를 복사하여 `X-Tenant-Id` 헤더로 보냅니다. API 키로는 워크스페이스 ID를 조회할 수 없으므로 LangSmith UI에서 복사하세요.
- **권한**: 작업을 보내려면 `fleet-agents:invoke` [권한](access-and-oversight.md)과 에이전트에 대한 실행 접근 권한이 필요합니다. 실행할 수 없는 에이전트는 `404`를 반환합니다.

실행은 Fleet UI에서 시작한 실행과 마찬가지로 호출자 자신의 연결된 계정을 사용합니다. MCP나 A2A로 시작한 스레드는 다른 스레드와 똑같이 Fleet UI에 나타납니다.

이 페이지의 예시는 미국 API URL인 `https://api.smith.langchain.com`을 사용합니다. 다른 리전에서는 [리전 URL](../cloud-regions.md#region-urls)에서 해당 리전의 API URL을 사용하세요. 셀프 호스팅 인스턴스에서는 `https://<your-langsmith-domain>/api`를 사용하므로 MCP 엔드포인트는 `https://<your-langsmith-domain>/api/v1/fleet/agents/<AGENT_ID>/mcp`입니다.

!!! note

    셀프 호스팅 LangSmith에서 MCP 및 A2A 엔드포인트를 사용하려면 Helm 차트 버전 0.18.0 이상(LangSmith `0.18.2026112100`)이 필요하며 [Fleet이 활성화](../enable-self-hosted-fleet.md)되어 있어야 합니다.

!!! warning

    MCP 또는 A2A 클라이언트는 자체 구성에 PAT를 저장합니다. 해당 구성을 읽을 수 있는 사람은 누구나 사용자의 자격으로 에이전트를 실행할 수 있습니다. 클라이언트가 지원하면 키를 환경 변수에 보관하세요.

## MCP로 연결하기

MCP 엔드포인트는 에이전트의 Fleet API URL에 있는 `POST` 라우트입니다.

```text
https://api.smith.langchain.com/v1/fleet/agents/<AGENT_ID>/mcp
```

### Claude Code에 에이전트 추가하기

엔드포인트를 HTTP MCP 서버로 등록합니다.

```bash
claude mcp add --transport http inbox-triage \
  https://api.smith.langchain.com/v1/fleet/agents/<AGENT_ID>/mcp \
  --header "X-Api-Key: $LANGSMITH_API_KEY" \
  --header "X-Tenant-Id: <WORKSPACE_ID>"
```

서버가 연결되면 Claude Code가 에이전트의 도구를 나열합니다.

### 다른 MCP 클라이언트에 에이전트 추가하기

Cursor의 `mcp.json`처럼 `mcpServers` 구성을 읽는 클라이언트는 엔드포인트와 헤더를 직접 받습니다.

```json
{
  "mcpServers": {
    "inbox-triage": {
      "url": "https://api.smith.langchain.com/v1/fleet/agents/<AGENT_ID>/mcp",
      "headers": {
        "X-Api-Key": "<LANGSMITH_API_KEY>",
        "X-Tenant-Id": "<WORKSPACE_ID>"
      }
    }
  }
}
```

엔드포인트는 API 키 헤더만 받습니다. OAuth로 로그인하는 MCP 클라이언트는 지원되지 않습니다.

### MCP 도구 이해하기

서버는 에이전트의 이름과 설명으로 자신을 소개하므로 클라이언트의 모델은 언제 작업을 위임할지 알 수 있습니다. 서버는 네 가지 도구를 노출합니다.

| 도구 | 기능 |
| --- | --- |
| `send_message` | 작업이나 메시지를 보내고 응답을 기다립니다. 대화를 시작하려면 `thread_id`를 생략하고, 이어 가려면 이전 결과의 `thread_id`를 전달하세요. |
| `respond_to_interrupt` | 대기 중인 인터럽트에 사용자의 결정으로 응답합니다. |
| `get_thread` | 실행을 시작하지 않고 스레드를 읽습니다. 최신 응답, `running` 상태 또는 대기 중인 인터럽트를 가져옵니다. |
| `cancel_run` | 스레드의 활성 실행을 중지합니다. |

각 도구는 응답을 텍스트로 반환하고, `thread_id`, `run_id`, `status`, `reply`, `interrupts`가 있는 구조화된 결과로도 반환합니다. `status`는 `completed`, `running`, `interrupted`, `error` 중 하나입니다.

### 긴 실행 처리하기

도구 호출은 최대 5분 동안 기다리며 에이전트가 작업하는 동안 진행 알림을 보냅니다. 그 후에도 실행이 계속되면 결과는 `status: running`이 되고 실행은 계속됩니다. 실행이 끝나면 `get_thread`를 호출하여 응답을 읽으세요.

클라이언트 연결을 끊어도 실행은 중지되지 않습니다. 중지하려면 `cancel_run`을 호출하세요.

### 인터럽트에 응답하기

에이전트가 결정을 위해 일시 중지하면 결과는 `status: interrupted`가 되고 `interrupts`에 대기 중인 요청이 나열됩니다. 결정은 호출하는 모델이 아니라 사용자가 내려야 합니다.

- **도구 승인과 질문**: 각 인터럽트는 `requests`를 나열하며, 각 요청에는 `index`와 자체 `allowed_decisions`가 있습니다. 도구 호출은 `approve` 또는 `reject`하고, 질문에는 `respond`합니다. `respond_to_interrupt`에 인덱스마다 항목이 하나씩 있는 `decisions`를 전달하세요. 예를 들면 `[{"index": 0, "decision": "respond", "message": "Urgent"}, {"index": 1, "decision": "approve"}]`입니다. 하나의 결정이 인터럽트의 `allowed_decisions`에 있으면 대신 단일 `decision`을 전달할 수 있습니다.
- **로그인**: 인터럽트에는 각각 `auth_url`이 있는 `sign_ins`가 담깁니다. 사용자를 해당 URL로 보낸 다음 `decision: "continue"`로 `respond_to_interrupt`를 호출하거나, 로그인하지 않고 계속하려면 `skip`을 사용하세요.

MCP로는 도구 호출의 인수를 편집할 수 없습니다. 편집하려면 Fleet UI에서 스레드를 여세요.

### MCP 제한

- **메시지 크기**: 메시지는 32 KiB로 제한됩니다.
- **스레드당 실행 하나**: 스레드는 한 번에 요청 하나를 실행합니다. `running` 상태인 스레드에 대한 두 번째 `send_message`는 실행이 끝나거나 취소될 때까지 실패합니다.
- **전송 방식**: 서버는 상태 비저장 Streamable HTTP를 사용합니다. `POST`만 받고, 세션을 유지하지 않으며, 클라이언트에 요청을 보내지 않습니다.

## A2A로 연결하기

A2A 엔드포인트는 JSON-RPC를 통해 A2A v1.0을 사용합니다. 에이전트 카드는 에이전트 URL 아래의 관례적인 경로에 있으므로 A2A 클라이언트는 에이전트 URL을 기본 URL로 사용할 수 있습니다.

```text
GET  https://api.smith.langchain.com/v1/fleet/agents/<AGENT_ID>/.well-known/agent-card.json
POST https://api.smith.langchain.com/v1/fleet/agents/<AGENT_ID>/a2a
```

에이전트 카드를 읽으려면 `fleet-agents:read` 또는 `fleet-agents:invoke` 권한과 에이전트에 대한 읽기 접근 권한이 필요합니다.

### 메시지 보내기

v1.0 응답 형태를 받으려면 각 요청과 함께 `A2A-Version: 1.0`을 보내세요. 헤더가 없으면 엔드포인트는 v0.3 응답 형식을 반환하며, 이는 이 페이지의 작업 형태와 다릅니다. 또한 `Accept: application/json`을 보내거나, `SendStreamingMessage`의 경우 `Accept: text/event-stream`을 보내세요.

```bash
curl https://api.smith.langchain.com/v1/fleet/agents/<AGENT_ID>/a2a \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: <WORKSPACE_ID>" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "A2A-Version: 1.0" \
  -d '{"jsonrpc": "2.0", "id": 1, "method": "SendMessage",
       "params": {"message": {"messageId": "<UUID>", "role": "ROLE_USER",
                              "parts": [{"text": "Triage my inbox"}]}}}'
```

### 지원되는 A2A 메서드

| 메서드 | 기능 |
| --- | --- |
| `SendMessage` | 메시지를 보내고 실행이 끝날 때까지 기다립니다. `status`, `artifacts`(응답), `history`가 있는 작업을 반환합니다. |
| `SendStreamingMessage` | 메시지를 보내고 서버 전송 이벤트를 스트리밍합니다. 먼저 작업을, 이어서 작성되는 응답이 담긴 상태 업데이트를, 마지막으로 최종 상태를 보냅니다. |
| `GetTask` | `id`로 작업을 읽습니다. |
| `ListTasks` | 에이전트의 작업을 나열합니다. `contextId`, `status` 또는 `statusTimestampAfter`로 필터링하고 `pageSize`와 `pageToken`을 사용합니다. |
| `CancelTask` | 작업의 실행을 중지합니다. |
| `GetExtendedAgentCard` | 에이전트 카드를 반환합니다. |

엔드포인트는 A2A v0.3 메서드 이름인 `message/send`, `message/stream`, `tasks/get`, `tasks/cancel`도 받습니다.

### 대화 이어 가기

메시지의 `contextId`는 Fleet 스레드 ID입니다. 새 스레드를 시작하려면 생략하고, 해당 대화를 이어 가려면 이전 작업의 `contextId`를 전달하세요.

새 UUID를 `contextId`로 전달하면 해당 ID로 스레드가 만들어집니다. 다른 에이전트에 속하거나 볼 수 없는 스레드는 오류 `-32001`을 반환합니다.

### 긴 실행 처리하기

`SendMessage`는 실행이 끝날 때까지 요청을 열어 둡니다. 한동안 실행되는 에이전트에는 `SendStreamingMessage`를 사용하세요. 첫 번째 이벤트에 작업 `id`와 `contextId`가 담깁니다.

연결을 끊어도 실행은 중지되지 않습니다. 나중에 `GetTask`를 호출하여 결과를 가져오거나 `CancelTask`를 호출하여 중지하세요.

### 인터럽트에 응답하기

에이전트에 결정이 필요하면 작업이 `TASK_STATE_INPUT_REQUIRED` 상태로 돌아오며, 대기 중인 인터럽트를 담은 `Interrupt` 아티팩트가 포함됩니다. 응답하려면 작업의 `taskId`와 `contextId`, 그리고 재개 값을 담은 데이터 파트와 함께 메시지를 보내세요.

```json
{"data": {"resume": {"decisions": [{"type": "approve"}]}}}
```

결정은 호출하는 에이전트가 아니라 사용자가 내려야 합니다.

### A2A 제한

- **요청 크기**: 요청 본문은 10 MiB로 제한됩니다.
- **스레드당 실행 하나**: 스레드는 한 번에 요청 하나를 실행합니다.
- **푸시 알림 없음**: `GetTask`로 폴링하거나 `SendStreamingMessage`를 사용하세요.
- **카드에 보안 스킴 없음**: 에이전트 카드는 아직 보안 스킴을 나열하지 않습니다. A2A 클라이언트에서 `X-Api-Key`와 `X-Tenant-Id` 헤더를 직접 구성하세요.

## 함께 보기

- [코드에서 Fleet 에이전트 사용하기](https://docs.langchain.com/langsmith/fleet/code)
- [원격 MCP 서버](remote-mcp-servers.md)
- [접근 및 감독](access-and-oversight.md)
- [Agent Server의 A2A 엔드포인트](../server-a2a.md)
