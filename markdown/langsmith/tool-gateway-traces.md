<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Tool Gateway 트레이스와 감사 로그

Tool Gateway 도구 호출마다 트레이스를 기록하고, 조직의 감사 로그에서 도구 호출과 정책 변경을 검토합니다.

!!! note

    Tool Gateway는 [베타](release-stages.md)입니다.

[Tool Gateway](tool-gateway.md)는 도구 호출을 두 곳에 기록합니다. 트레이스는 에이전트가 무엇을 했는지, 즉 어떤 도구가 어느 서버에서 누구로서 실행되었고 호출이 어떻게 끝났는지 보여 줍니다. [감사 로그](https://docs.langchain.com/langsmith/audit-logs)는 보안 및 규정 준수 검토를 위해 누가 어떤 도구를 호출했고 누가 정책을 변경했는지 보여 줍니다.

트레이스는 두 가지 방법으로 기록할 수 있으며, 둘 중 하나 또는 둘 다 사용할 수 있습니다.

- **에이전트의 트레이스에 기록**: 각 도구 호출이 이를 수행한 에이전트 실행 아래의 하위 실행으로 나타납니다. 에이전트는 호출마다 LangSmith 추적 헤더를 보냅니다. [에이전트 실행 아래에 도구 호출 중첩하기](#nest-tool-calls-under-your-agent-run)를 참고하세요.
- **워크스페이스에 기록**: 어떤 클라이언트가 수행했든 워크스페이스의 모든 도구 호출이 한 프로젝트 안에서 각각 별도의 트레이스가 됩니다. 워크스페이스 관리자가 이를 켭니다. [워크스페이스의 모든 도구 호출 기록하기](#record-every-tool-call-in-the-workspace)를 참고하세요.

## 트레이스가 기록하는 내용

Tool Gateway 트레이스는 호출의 메타데이터를 기록하며, 도구에 보내거나 도구가 반환한 데이터는 기록하지 않습니다. 도구 인수나 결과는 절대 포함되지 않습니다.

각 트레이스는 다음을 기록합니다.

- **도구**: `save_issue` 같은 서버에서의 도구 이름.
- **서버**: 호출이 도달한 MCP 서버 또는 내장 서버.
- **도구 키트**: 호출이 거쳐 온 키트(있는 경우).
- **동작 주체**: 호출이 누구의 자격 증명을 사용했는지. LangSmith 사용자, 백엔드가 지정한 최종 사용자, 에이전트, 프로필, 워크스페이스 중 하나입니다.
- **결과**: 호출이 어떻게 끝났는지. 다음 표를 참고하세요.
- **정책**: 호출을 차단한 정책(있는 경우). [정책 설정하기](tool-gateway-policies.md)를 참고하세요.
- **시간**: Tool Gateway에서 호출에 걸린 총 시간과 MCP 서버가 응답을 시작하기까지 걸린 시간.

| 결과(UI) | `ls_tool_gateway_outcome` | 의미 |
|--------------|---------------------------|---------|
| **Success** | `success` | 도구가 실행되어 결과를 반환했습니다. |
| **Tool error** | `tool_error` | 도구가 실행되어 오류를 반환했습니다. |
| **Needs credential** | `credential_required` | 호출을 실행하려면 먼저 호출자가 서버를 연결하거나 다시 연결해야 합니다. [계정 연결하기](tool-gateway-connect-accounts.md)를 참고하세요. |
| **Failed** | `failed` | Tool Gateway나 MCP 서버가 호출을 완료하지 못했습니다. 예를 들어 서버가 타임아웃되었거나 서버 오류를 반환한 경우입니다. |
| **Blocked by policy** | `failed`, `ls_tool_gateway_blocked`는 `true`로 설정됨 | [차단 정책](tool-gateway-policies.md)이 호출을 중지했습니다. |

Tool Gateway 실행을 찾으려면 다음 메타데이터 키로 필터링하세요.

- `ls_tool_gateway`: 모든 Tool Gateway 실행에서 `true`.
- `ls_tool_gateway_tool`: 서버에서의 도구 이름.
- `ls_tool_gateway_server_id`: 서버의 ID 또는 `parallel` 같은 내장 서버의 키.
- `ls_tool_gateway_kit_id`: 도구 키트의 ID.
- `ls_tool_gateway_outcome`: 앞의 표에 있는 결과 중 하나. Tool Gateway가 새로운 결과를 추가할 수 있으므로 여기에 없는 값도 처리하세요.
- `ls_tool_gateway_reason`: `upstream_timeout`이나 `tool_call_blocked`처럼 호출이 끝난 이유를 나타내는 짧은 레이블. 성공하면 `none`입니다.
- `ls_tool_gateway_blocked`: 정책이 호출을 차단했으면 `true`.

메타데이터로 실행을 필터링하는 방법은 [트레이스 필터링하기](filter-traces-in-application.md)를 참고하세요.

## 에이전트 실행 아래에 도구 호출 중첩하기

LangSmith에서 [에이전트를 추적](observability-quickstart.md)한다면 도구 호출마다 에이전트의 추적 헤더를 보내세요. 그러면 Tool Gateway가 호출을 수행한 에이전트 실행 아래에 `Tool Gateway: <server name>`이라는 실행을 추가합니다. 이 실행은 `tool_gateway` 태그와 함께 같은 프로젝트에 들어갑니다.

헤더는 표준 LangSmith [분산 추적](distributed-tracing.md) 헤더입니다.

- **`langsmith-trace`**: 부모 실행을 식별합니다.
- **`baggage`**: 부모의 프로젝트, 메타데이터, 태그를 전달합니다. Tool Gateway 실행은 부모의 메타데이터와 태그를 상속합니다.

각 호출이 이를 수행한 실행 아래에 중첩되도록, 클라이언트를 만들 때 한 번이 아니라 도구 호출마다 헤더를 설정하세요.

Tool Gateway는 호출에 사용된 API 키로 실행을 기록합니다. 그 키에는 에이전트의 프로젝트에 트레이스를 쓸 권한이 있어야 합니다. ID 제공자 토큰으로만 인증하는 호출자는 이 방식으로 추적되지 않습니다. 이 추적 방식은 다음 섹션의 워크스페이스 설정과 무관합니다.

### LangChain MCP 어댑터 사용하기

`langchain-mcp-adapters`를 사용하면 도구 인터셉터에서 헤더를 추가하세요. [create_agent](https://reference.langchain.com/python/langchain/agents/factory/create_agent), Deep Agents, LangGraph로 만든 에이전트처럼 LangChain 기반의 모든 에이전트에서 작동합니다.

=== "Python"

    ```python
    import asyncio

    from langchain.agents import create_agent
    from langchain_mcp_adapters.client import MultiServerMCPClient
    from langsmith.run_helpers import get_current_run_tree

    async def trace_headers(request, handler):
        # Nest each Tool Gateway call under the tool run that made it.
        run = get_current_run_tree()
        if run:
            request = request.override(
                headers={**(request.headers or {}), **run.to_headers()}
            )
        return await handler(request)

    client = MultiServerMCPClient(
        {
            "support-agent": {
                "transport": "streamable_http",
                "url": "https://api.smith.langchain.com/v1/managed-tools/kits/<kit-id>/mcp",
                "headers": {
                    "X-Api-Key": "<langsmith-api-key>",
                    "X-Tenant-Id": "<workspace-id>",
                },
            }
        },
        tool_interceptors=[trace_headers],
    )

    async def main():
        agent = create_agent("anthropic:claude-sonnet-5-5", tools=await client.get_tools())
        result = await agent.ainvoke({"messages": [{"role": "user", "content": "List my open issues."}]})
        print(result["messages"][-1].content)

    asyncio.run(main())
    ```

### 다른 클라이언트 사용하기

`tools/call` 요청마다 현재 실행의 `langsmith-trace`와 `baggage` 헤더를 보내세요. LangSmith SDK에서는 `run_tree.to_headers()`(Python)와 `runTree.toHeaders()`(TypeScript)가 이를 반환합니다. 자세한 내용은 [분산 추적](distributed-tracing.md)을 참고하세요.

## 워크스페이스의 모든 도구 호출 기록하기

워크스페이스 트레이스는 어떤 클라이언트가 호출했든 호출자가 누구든 워크스페이스의 모든 도구 호출을 각각 별도의 트레이스로 기록합니다. 트레이스는 `tool-gateway`라는 추적 프로젝트로 들어가며, Tool Gateway가 첫 호출을 기록할 때 이 프로젝트를 만듭니다.

워크스페이스 트레이스는 무료이며 트레이스 한도에 포함되지 않습니다.

워크스페이스 트레이스를 켜거나 끄려면 Workspace Admin 역할(`workspaces:settings:manage`)이 필요합니다. 트레이스를 보려면 `tool-gateway` 프로젝트의 실행을 읽을 권한이 필요합니다. 역할은 [역할 기반 접근 제어](rbac.md)를 참고하세요.

=== "UI"

    1. **Tools** > **Usage**로 이동합니다.
    1. **Record tool call traces**를 켭니다.

    **Usage** 탭에는 최근 7일 동안의 가장 최근 도구 호출 100개가 각 호출의 도구, 서버, 결과, 지연 시간, 시작 시각과 함께 나열됩니다. 호출을 클릭하면 트레이스가 열립니다. 페이지 이동과 필터를 사용해 모든 호출을 보려면 **View all in tracing**을 클릭하세요.

=== "API"

    `PATCH /v1/platform/workspaces/current/info`를 보내세요. 이 페이지의 API 예제는 [빠른 시작](tool-gateway-quickstart.md)의 환경 변수를 사용합니다.

    ```bash
    curl -sS -X PATCH "$LANGSMITH_ENDPOINT/v1/platform/workspaces/current/info" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{"tool_gateway_traces_enabled": true}'
    ```

    워크스페이스 트레이스를 끄려면 `tool_gateway_traces_enabled`를 `false`로 설정하세요. 현재 설정을 확인하려면 같은 경로로 `GET`을 보내고 응답에서 `config.tool_gateway_traces_enabled`를 읽으세요.

변경 사항이 도구 호출에 적용되기까지 몇 분이 걸릴 수 있습니다.

## 감사 로그에서 도구 호출 검토하기

!!! note

    감사 로그는 [Enterprise 요금제](https://docs.langchain.com/langsmith/pricing-plans)에서 사용할 수 있습니다.

Tool Gateway는 도구 호출과 서버, 도구 키트, 프로필, 정책의 변경을 조직의 감사 로그에 기록합니다. 각 이벤트는 누가 언제 어떤 작업을 했고 성공했는지를 기록합니다. 도구 호출 이벤트에는 도구 키트, 서버, 도구의 이름도 담깁니다.

감사 로그는 도구 호출만 기록합니다. 도구를 나열하는 요청은 기록하지 않습니다.

감사 로그를 보려면 **Organization Settings** > **Audit logs**로 이동하세요. 보려면 Organization Admin 또는 Organization Operator 역할이 필요합니다. API, 필터, 보존 기간은 [감사 로그](https://docs.langchain.com/langsmith/audit-logs)를 참고하세요.

Tool Gateway는 다음 작업을 기록합니다.

| 작업(`api.operation`) | 기록되는 때 |
|-----------------------------|---------------|
| `invoke_mcp_gateway` | 도구 키트나 me 키트를 통해 도구가 호출될 때. |
| `invoke_mcp_server` | 단일 서버의 엔드포인트를 통해 도구가 호출될 때. |
| `create_mcp_server`, `update_mcp_server`, `delete_mcp_server`, `register_mcp_server_oauth` | 서버가 추가, 변경, 제거되거나 서버의 OAuth 클라이언트가 등록될 때. |
| `create_mcp_credential_session` | 누군가 서버에 계정 연결을 시작할 때. |
| `create_mcp_gateway`, `update_mcp_gateway`, `delete_mcp_gateway`, `refresh_mcp_gateway_tools` | 도구 키트가 생성, 변경, 삭제되거나 도구가 새로 고쳐질 때. |
| `create_mcp_profile`, `update_mcp_profile`, `delete_mcp_profile` | 프로필이 생성, 변경, 삭제될 때. |
| `update_mcp_oidc_connection`, `delete_mcp_oidc_connection` | ID 제공자가 워크스페이스에 연결되거나 연결 해제될 때. |
| `create_agent_policy`, `update_agent_policy`, `delete_agent_policy` | 정책이 생성, 변경, 켜짐, 꺼짐, 삭제될 때. |

## 함께 보기

- [Tool Gateway의 작동 방식](tool-gateway-how-it-works.md)
- [정책 설정하기](tool-gateway-policies.md)
- [MCP 클라이언트를 도구 키트에 연결하기](tool-gateway-clients.md)
- [분산 추적](distributed-tracing.md)
- [감사 로그](https://docs.langchain.com/langsmith/audit-logs)
