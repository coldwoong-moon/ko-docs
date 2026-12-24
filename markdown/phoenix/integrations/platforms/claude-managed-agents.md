<!-- 원문: https://arize.com/docs/phoenix/integrations/platforms/claude-managed-agents | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Claude Managed Agents

Claude Console과 Claude SDK에서 Claude Managed Agents 세션의 OpenTelemetry 트레이스를 에이전트 턴, 모델 요청, 도구 사용과 함께 Phoenix로 보냅니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript · Go · Java | 에이전트, LLM, 도구, 체인 스팬 | Claude Platform의 [OpenTelemetry 내보내기](https://platform.claude.com/docs/en/manage-claude/opentelemetry)와 Claude SDK, [OpenTelemetry GenAI 시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/gen-ai/) 사용 |

[Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview)는 Anthropic의 서버에서 에이전트 루프를 실행하고, Anthropic이 호스팅하는 샌드박스에서 도구를 실행합니다. Claude Platform은 각 세션의 [OpenTelemetry 트레이스를 내보낼](https://platform.claude.com/docs/en/manage-claude/opentelemetry) 수 있습니다. Phoenix는 이 스팬이 도착하면 OpenInference로 변환합니다. 그러면 세션의 모든 에이전트 턴, 모델 요청, 도구 사용을 프롬프트, 응답, 토큰 사용량과 함께 살펴볼 수 있습니다.

Claude API의 OpenTelemetry 내보내기는 공개 베타입니다. 베타 기간에 스팬 이름과 어트리뷰트가 변경될 수 있습니다.

!!! note

    Claude Managed Agents는 Anthropic의 호스팅 에이전트 제품입니다. Claude Agent SDK에 대해서는 [Claude Agent SDK](../agent-frameworks/claude-agent-sdk.md)를 참고하세요.

스팬을 Phoenix로 보내는 상호 보완적인 방법이 두 가지 있으며, 대부분의 애플리케이션은 둘 다 사용합니다.

- **Claude Console에서.** Claude API는 Anthropic의 서버에서 만든 스팬을 내보냅니다. Sessions API 요청, 에이전트 턴, 모델 요청, 샌드박스 안의 도구 사용이 여기에 해당합니다. 코드 변경 없이 조직에 대해 한 번만 구성합니다. [Claude Console에서 스팬 내보내기](#export-spans-from-the-claude-console)를 참고하세요.
- **애플리케이션에서.** Claude SDK는 보내는 각 요청에 대해 스팬을 내보내고, W3C 트레이스 컨텍스트로 API의 스팬에 연결합니다. 그러면 세션이 애플리케이션 자체의 트레이스 안에 나타납니다.

애플리케이션에서 세션을 추적하려면 Phoenix로 내보내는 OpenTelemetry 트레이서 제공자를 등록한 다음, 자체 스팬 안에서 세션을 실행하세요. Claude SDK는 각 요청과 함께 그 스팬의 트레이스 컨텍스트를 보냅니다. 그러면 API의 스팬이 그 아래에 중첩되고 전체 세션이 트레이스 하나로 나타납니다.

=== "Python"

    1. **설치**

        Python 3.10 이상과, Phoenix로 스팬을 보내는 워크스페이스에서 [Claude Console](https://platform.claude.com/)로 만든 `ANTHROPIC_API_KEY`가 필요합니다.

        스팬을 내보내는 버전인 `anthropic` 1.14.0 이상으로 [Claude SDK를 설치하거나 업그레이드](https://platform.claude.com/docs/en/manage-claude/opentelemetry/sdk#install-the-sdk)하세요. SDK는 각 요청에 대해 스팬을 내보내고, API의 스팬을 사용자의 스팬에 연결하는 트레이스 컨텍스트를 보냅니다. 더 오래된 SDK를 사용해도 API의 스팬은 Console 대상에서 Phoenix로 도착하지만 별도의 트레이스에 있습니다.

        !!! warning

            같은 클라이언트에서 [OpenInference Anthropic 계측기](../llm-providers/anthropic.md)를 함께 실행하지 마세요. 둘 다 각 요청을 추적하므로 모든 요청이 두 번 나타납니다.

        ```bash
        pip install arize-phoenix-otel anthropic
        ```

    2. **Phoenix에 연결**

        Phoenix와 Anthropic 자격 증명을 설정하세요.

        ```bash
        export PHOENIX_COLLECTOR_ENDPOINT="https://phoenix.example.com"
        export PHOENIX_API_KEY="<your-phoenix-api-key>"
        export PHOENIX_PROJECT_NAME="claude-managed-agents-example"
        export ANTHROPIC_API_KEY="<your-anthropic-api-key>"
        export ANTHROPIC_OPEN_TELEMETRY_TRACES_CONTENT_MODE="content"
        ```

        SDK의 스팬과 API의 스팬이 같은 프로젝트에 들어가도록 대상의 **Project name**과 같은 프로젝트 이름을 사용하세요. `ANTHROPIC_OPEN_TELEMETRY_TRACES_CONTENT_MODE=content`는 SDK의 스팬이 프롬프트와 응답을 담게 합니다. 이 설정이 없으면 메타데이터와 토큰 수만 담습니다.

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보내며, Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 함께 사용합니다. Claude SDK가 첫 요청을 보내기 전에 트레이서 제공자를 등록하세요.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "claude-managed-agents-example"),
        )
        ```

    3. **앱 실행**

        예제는 환경과 에이전트를 만들고, `fibonacci-agent` 스팬 안에서 세션을 시작하고, 에이전트에 bash로 피보나치 수를 계산하도록 요청합니다. OpenInference의 `@tracer.chain` 데코레이터는 `fibonacci-agent`를 `CHAIN` 스팬으로 만듭니다. 요청을 스팬의 입력으로, 에이전트의 답변을 출력으로 기록하고 스팬의 상태를 설정합니다.

        !!! note

            에이전트와 환경은 영구적으로 유지되며 버전이 관리됩니다. 예제는 독립적으로 동작하도록 실행할 때마다 이를 만듭니다. 애플리케이션에서는 한 번만 만들고 ID를 저장한 다음, 각 `sessions.create` 호출에 ID를 전달하세요.

        ```python title="app.py"
        import anthropic

        # The client reads ANTHROPIC_API_KEY from the environment.
        client = anthropic.Anthropic()
        tracer = tracer_provider.get_tracer("claude-managed-agents-example")

        REQUEST = (
            "Use bash to compute the first 10 Fibonacci numbers. "
            "Reply with only the numbers, comma-separated."
        )

        environment = client.beta.environments.create(
            name="phoenix-tracing-example",
            config={"type": "cloud", "networking": {"type": "limited"}},
        )

        agent = client.beta.agents.create(
            name="Fibonacci Agent",
            model="claude-opus-5-5",
            system="You are a concise assistant. Use bash to compute answers.",
            tools=[
                {
                    "type": "agent_toolset_20260401",
                    "default_config": {
                        "permission_policy": {"type": "always_allow"},
                    },
                    "configs": [
                        {"name": "web_fetch", "enabled": False},
                        {"name": "web_search", "enabled": False},
                    ],
                },
            ],
        )

        @tracer.chain(name="fibonacci-agent")
        def run_agent(request: str) -> str:
            session = client.beta.sessions.create(
                agent={"type": "agent", "id": agent.id, "version": agent.version},
                environment_id=environment.id,
            )
            replies: list[str] = []

            # Open the stream before sending the message so no events are missed.
            with client.beta.sessions.events.stream(session_id=session.id) as stream:
                client.beta.sessions.events.send(
                    session_id=session.id,
                    events=[
                        {
                            "type": "user.message",
                            "content": [{"type": "text", "text": request}],
                        },
                    ],
                )

                for event in stream:
                    if event.type == "agent.message":
                        for block in event.content:
                            if block.type == "text":
                                replies.append(block.text)
                    elif event.type == "session.status_idle":
                        if event.stop_reason.type != "requires_action":
                            break
                    elif event.type == "session.status_terminated":
                        break

            return "\n".join(replies)

        print(run_agent(REQUEST))
        ```

        `python app.py`로 실행하세요. 에이전트의 답변인 `0, 1, 1, 2, 3, 5, 8, 13, 21, 34`를 출력합니다.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 약 1분 안에 새 트레이스가 나타나며, API의 스팬은 사용자의 스팬보다 늦게 도착할 수 있습니다. 트레이스에는 `fibonacci-agent` 루트 스팬, 각 Sessions API 요청에 대한 SDK의 클라이언트 스팬, 그리고 그 아래에 API의 스팬이 있습니다. API의 스팬은 `anthropic.session.turn` 스팬과 그 안의 `anthropic.model_request` 및 도구 스팬입니다. [Phoenix가 캡처하는 내용](#what-phoenix-captures)에 모든 스팬이 나열되어 있습니다. 트레이스가 나타나지 않으면 [문제 해결](#troubleshooting)을 참고하세요.

## Claude Console에서 스팬 내보내기

*대상(destination)*은 Claude API가 만든 스팬을 어디로 보낼지 알려 줍니다. Claude Platform 스팬을 Phoenix 프로젝트로 보내려면 **Arize Phoenix** 대상을 사용하세요. 대상을 추가하려면 Claude Console 조직의 **admin** 역할이 필요합니다. developer 역할로는 대상을 볼 수 있습니다.

!!! note

    Claude Platform은 Anthropic의 인프라에서 스팬을 보내므로, 접근할 수 있는 OTLP/HTTP 엔드포인트가 있는 Phoenix가 필요합니다. 공개 HTTPS 터널로 노출하지 않으면 로컬 Phoenix에 접근할 수 없습니다. `localhost` Phoenix는 애플리케이션의 SDK 스팬만 받습니다. 배포된 Phoenix라면 공개 기본 URL을 사용하세요.

![Arize Phoenix를 선택하고 Phoenix URL, API 키, 프로젝트 이름, Full content 모드, Workspaces 설정, Advanced settings 크기 제한이 표시된 Claude Console의 Add destination 모달](../../../../phoenix/img/s_claude-managed-agents_phoenix-claude-managed-agents-add-destination-modal-workspaces.png.webp)

*Claude Platform 스팬을 Phoenix로 내보내도록 구성한 Claude Console 대상*

1. Claude Console에서 조직의 [OpenTelemetry 설정 페이지](https://platform.claude.com/settings/telemetry-destinations)를 열고 **Add destination**을 클릭하세요.
1. **Provider**를 **Arize**로 설정하세요.
1. **Product**를 **Arize Phoenix**로 설정하세요.
1. **Phoenix URL**을 Phoenix 기본 URL로 설정하세요(예: `https://phoenix.example.com`). `/v1/traces`는 포함하지 마세요. Claude Platform이 신호별 경로를 덧붙입니다.
1. Phoenix에 인증이 켜져 있다면 **API key**를 Phoenix API 키로 설정하세요.
1. **Project name**을 Phoenix 프로젝트 이름으로 설정하세요(예: `claude-managed-agents-example`). Console은 이를 대상의 `x-project-name` 헤더로 보냅니다.
1. 스팬이 토큰 수뿐 아니라 시스템 프롬프트, 메시지, 도구 인수도 담도록 **Content mode**를 **Full content**로 설정하세요. 기본값인 **Metadata only**는 식별자, 시간 정보, 상태, 토큰 수, 그리고 에이전트, 도구, MCP 서버의 이름과 설명만 보냅니다.
1. **Workspaces**를 Phoenix에서 스팬을 보려는 워크스페이스로 설정하세요. 기본값인 **All**은 조직의 모든 워크스페이스에서 내보냅니다. **Selected**는 선택한 워크스페이스에서만 내보내고, **All except**는 선택한 워크스페이스를 제외한 모든 워크스페이스에서 내보냅니다. 그런 다음 **Add destination**을 클릭하세요.
1. 대상의 **More actions** 메뉴에서 **Test**를 클릭하세요. Console에 테스트 스팬이 전달되었는지 표시됩니다. Phoenix에서 `anthropic.test` 스팬이 프로젝트에 도착했는지 확인하세요.

![엔드포인트, Full content 모드, Healthy 전달 상태, 워크스페이스 하나, Test가 강조된 More actions 메뉴를 보여 주는 Phoenix용 Claude Console 대상 상세 패널](../../../../phoenix/img/ssets_images_claude-managed-agents_phoenix-claude-managed-agents-test-destination-menu.png.webp)

*Test가 강조된 Claude Console 대상의 More actions 메뉴*

!!! warning

    대상은 Managed Agents 세션뿐 아니라 해당 워크스페이스의 API 키로 보낸 모든 요청을 내보냅니다. 여기에는 그 키를 사용하는 다른 모든 애플리케이션이나 도구의 Messages API 요청이 포함되며, **Full content** 모드에서는 프롬프트와 응답도 포함됩니다. 에이전트의 트래픽만 보내려면 에이전트에 자체 워크스페이스와 API 키를 부여하세요. **Workspaces**의 기본값은 **All**이므로, 조직의 모든 워크스페이스에서 온 스팬을 Phoenix에 넣으려는 것이 아니라면 **Selected**를 선택하세요.

각 대상은 하나의 Phoenix 프로젝트로 보냅니다. 예를 들어 프로덕션과 스테이징처럼 워크스페이스를 분리하려면 프로젝트마다 대상을 하나씩 추가하고 각 대상의 워크스페이스를 선택하세요. 조직은 비활성화된 대상을 포함하여 최대 10개의 대상을 가질 수 있습니다. API가 Phoenix에 첫 스팬을 전달하면 Console에서 대상의 **Delivery** 열에 **Healthy**가 표시됩니다.

관리자는 Anthropic의 [Admin API 또는 CLI](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api#admin-api-and-cli)로도 대상을 추가할 수 있습니다. Admin API에는 Arize Phoenix 제공자가 없으므로 엔드포인트와 헤더를 직접 입력하세요. 엔드포인트는 `https://phoenix.example.com` 같은 Phoenix 기본 URL이고, 헤더는 `Authorization: Bearer <your-phoenix-api-key>`와 `x-project-name: <your-project-name>`입니다.

## Phoenix가 캡처하는 내용

![상태가 OK인 fibonacci-agent 트레이스의 Phoenix 트레이스 뷰. 트레이스 트리에 fibonacci-agent 루트 스팬, Sessions API 요청 스팬, anthropic.session.turn 스팬, anthropic.model_request 스팬, anthropic.tool_use bash 스팬이 표시됨](../../../../phoenix/img/assets_images_claude-managed-agents_phoenix-claude-managed-agents-fibonacci-trace.png.webp)

*트레이스 트리를 펼친 Phoenix의 Claude Managed Agents 세션*

SDK와 API는 스팬에 `gen_ai.*` 어트리뷰트를 표시하고, Phoenix는 수집할 때 이를 OpenInference 어트리뷰트로 변환합니다.

| 스팬 | 출처 | Phoenix에 표시되는 내용 |
|---|---|---|
| `anthropic.sessions.*`, `anthropic.agents.*`, `anthropic.environments.*` | SDK(`CLIENT`) | SDK가 보내는 각 요청과 그 ID, 상태, 시간 정보. 세션 전에 에이전트를 만드는 것처럼 자체 스팬 밖에서 보낸 요청은 별도의 트레이스에 있습니다 |
| `anthropic.sessions.*` | API(`SERVER`) | API가 처리한 각 Sessions API 요청이며, 이름이 같은 SDK 스팬 아래에 중첩됩니다. 요청이 시작한 턴은 그 자식입니다 |
| `anthropic.session.turn` | API | 에이전트 턴 하나에 대한 `AGENT` 스팬. 시스템 프롬프트, 턴의 입력 및 출력 메시지, 중지 이유, 자식 스팬이 있습니다 |
| `anthropic.model_request` | API | 모델 요청 하나에 대한 `LLM` 스팬이며 모델과 토큰 사용량이 있습니다. 메시지는 턴 스팬에 있습니다 |
| `anthropic.tool_use <tool>`, `anthropic.mcp_tool_use <tool>` | API 또는 SDK | `anthropic.tool_use bash`처럼 내장 도구나 MCP 도구에 대한 `TOOL` 스팬이며 인수가 입력입니다. API는 자체 샌드박스의 도구에 대해 내보내고, SDK는 셀프 호스팅 샌드박스의 도구와 도구 러너가 실행하는 MCP 도구에 대해 내보냅니다 |
| `anthropic.custom_tool_use <tool>` | SDK | SDK의 세션 도구 러너를 사용할 때 애플리케이션이 실행한 사용자 지정 도구에 대한 `TOOL` 스팬이며, 도구의 이름, 설명, 인수가 입력입니다 |
| `anthropic.session.outcome_evaluation` | API | [결과(outcome)](https://platform.claude.com/docs/en/managed-agents/outcomes)에 대한 채점자 평가 |
| `anthropic.environment.work` | SDK | [셀프 호스팅 샌드박스](https://platform.claude.com/docs/en/manage-claude/opentelemetry/sdk#trace-a-self-hosted-sandbox)의 워커가 실행한 작업 항목 하나이며, 워커의 도구 스팬과 요청이 안에 있습니다 |

도구 러너 없이 애플리케이션이 실행하는 사용자 지정 도구, 다중 에이전트 또는 어드바이저 도구, 권한 정책이나 애플리케이션이 거부한 도구 사용은 어떤 스팬에도 표시되지 않습니다. 사용자 지정 도구에는 [수동 계측](../../tracing/how-to-tracing/setup-tracing/instrument.md)으로 자체 `TOOL` 스팬을 추가하세요.

Phoenix는 세션 스레드 ID를 담은 `gen_ai.conversation.id`로 세션의 스팬을 [세션](../../tracing/how-to-tracing/setup-tracing/setup-sessions.md)으로 묶으므로, 각 Managed Agents 스레드는 **Sessions** 탭에서 세션 하나입니다. 선택하면 스레드를 대화로 읽을 수 있습니다. SDK의 `conversation_id` 옵션을 설정하면 SDK의 스팬이 `gen_ai.conversation.id`에 사용자의 ID를 담으므로, API의 스팬과 분리된 별도의 세션을 이룹니다. 다중 에이전트 세션의 모든 스레드에서 모든 스팬을 찾으려면 `anthropic.session.id`로 필터링하세요. 다른 스레드의 에이전트가 답하거나 완료하여 시작된 턴에는 부모가 없으므로 별도 트레이스의 루트가 됩니다.

### 알려진 제한 사항

- **일부 Sessions API 스팬은 알 수 없는 종류로 표시될 수 있습니다.** `anthropic.agents.create`, `anthropic.environments.create`, `anthropic.sessions.events.send`, `anthropic.sessions.events.stream` 스팬은 어떤 종류의 작업인지 나타내지 않으므로 Phoenix가 종류를 알 수 없음으로 표시합니다. 자체 스팬은 스팬 종류를 설정하는 한 이 문제가 없습니다.
- **세션 요청이 LLM 스팬으로 나타납니다.** `anthropic.sessions.create` 스팬은 에이전트의 모델을 담고 있으므로 Phoenix가 토큰이 0인 `LLM` 스팬으로 분류합니다. 이는 모델 호출이 아닙니다. 모델 호출은 `anthropic.model_request` 스팬입니다.
- **Messages API 요청은 토큰을 두 번 이상 셉니다.** Managed Agents 세션에서는 `anthropic.model_request`와 `anthropic.session.outcome_evaluation` 스팬만 토큰 사용량을 담으므로 트레이스 합계가 정확합니다. Messages API 요청에서는 사용량이 SDK의 `anthropic.messages.create` 스팬, 이름이 같은 API의 스팬, API의 `anthropic.model_request` 자식에 모두 있으므로 트레이스 합계가 요청이 실제로 사용한 양보다 큽니다. [토큰 세기](https://platform.claude.com/docs/en/manage-claude/opentelemetry#count-tokens)에 대한 Anthropic의 안내를 참고하세요.
- **Sessions 목록은 이 세션을 요약하지 않습니다.** 세션 ID는 각 트레이스의 루트 스팬이 아니라 SDK와 API의 스팬에 있으므로, Sessions 목록에 첫 메시지, 마지막 메시지, 소요 시간, 토큰이 표시되지 않고 세션의 트레이스 수가 0으로 표시됩니다. 대화를 읽으려면 세션을 선택하세요.
- **도구 스팬에 출력이 표시되지 않습니다.** 도구 결과는 `anthropic.tool_result.content` 어트리뷰트에 있으며, Phoenix는 아직 이를 스팬 출력에 매핑하지 않습니다. 스팬의 어트리뷰트에서 읽으세요. SDK의 `anthropic.custom_tool_use` 스팬에서는 `tool.parameters`도 도구의 JSON 스키마가 아니라 호출의 인수를 담습니다.
- **이미지와 문서는 포함되지 않습니다.** 스팬은 프롬프트나 응답에 있는 이미지 또는 문서의 데이터가 아니라 타입만 기록합니다.
- **긴 내용은 줄어듭니다.** 각 스팬이 담는 내용의 양은 제한되어 있으며 기본값은 0.75MB입니다. 내용이 한도를 넘으면 SDK나 API가 내용을 줄이고 `anthropic.content.truncated`를 `true`로 설정합니다. 대상의 한도는 **Advanced settings**에서, SDK의 한도는 `ANTHROPIC_OPEN_TELEMETRY_TRACES_MAX_CONTENT_BYTES`로 변경하세요. Anthropic의 [내용 한도](https://platform.claude.com/docs/en/manage-claude/opentelemetry#content-limits)를 참고하세요.

## 문제 해결

- **트레이스가 전혀 없음.** 예제를 실행하는 셸에 `PHOENIX_COLLECTOR_ENDPOINT`, `PHOENIX_API_KEY`, `PHOENIX_PROJECT_NAME`이 설정되어 있는지 확인하세요. 첫 Claude SDK 호출 전에 트레이서 제공자를 등록하고, `ANTHROPIC_OPEN_TELEMETRY`가 `false`가 아닌지 확인하세요. 내보내기 오류를 보려면 `OTEL_LOG_LEVEL=debug`를 설정하세요.
- **대상에 Failing이 표시됨.** 오류를 보려면 **Failing** 위에 포인터를 올려놓으세요. `401`이나 `403`은 대개 API 키가 없거나 잘못되었다는 뜻입니다. `404`는 대개 대상이 `/v1/traces`를 가리킨다는 뜻입니다. Claude Platform이 OTLP 신호 경로를 스스로 덧붙이므로 Phoenix 기본 URL을 사용하세요. 프로젝트 라우팅을 언급하는 거부는 대상에 프로젝트 이름이 없다는 뜻입니다. 대상의 Phoenix URL이나 인증을 변경했다면 **API key**를 다시 입력하세요.
- **대상에 Disabled가 표시됨.** 이유를 보려면 **Disabled** 위에 포인터를 올려놓으세요. API는 전달 실패가 24시간 동안 이어지거나, 엔드포인트가 리디렉션하거나 공개되지 않은 IP 주소로 확인되면 대상을 비활성화합니다. 원인을 고친 다음, **Workspace** 필터를 **All**로 설정한 상태에서 대상의 **More actions** 메뉴에 있는 **Enable**을 클릭하세요.
- **자체 스팬만 나타나고 API 스팬이 없음.** 대상의 **Workspaces**에 `ANTHROPIC_API_KEY`의 워크스페이스가 포함되어 있는지, 대상의 **Project name**이 `PHOENIX_PROJECT_NAME`과 일치하는지 확인하세요. API의 스팬이 도착하는 데 약 1분이 걸릴 수 있습니다.
- **API의 스팬이 별도의 트레이스에 있음.** SDK가 트레이스 컨텍스트를 보내지 않았습니다. 스팬을 내보내는 버전으로 [Claude SDK를 설치하거나 업그레이드](https://platform.claude.com/docs/en/manage-claude/opentelemetry/sdk#install-the-sdk)했는지 확인하세요. TypeScript에서는 Claude 클라이언트를 만들기 전에 `instrumentation.ts`를 임포트하고, `register()`에 `global: false`를 전달하지 마세요. `@opentelemetry/auto-instrumentations-node`에 포함된 `@opentelemetry/instrumentation-undici`도 사용한다면 `openTelemetry: { propagation: false }`로 클라이언트를 만드세요. 이 패키지는 두 번째 `traceparent` 헤더를 추가하여 트레이스 컨텍스트를 무효로 만듭니다. Go와 Java에서는 예제처럼 W3C 트레이스 컨텍스트 전파기를 등록하세요. 애플리케이션이 B3 같은 다른 전파기를 사용한다면 W3C 트레이스 컨텍스트 전파기도 추가하세요. Java에서는 `buildAndRegisterGlobal()`로 OpenTelemetry SDK를 빌드하고, 다른 의존성이 `opentelemetry-api`를 1.57.0 미만으로 고정하지 않는지도 확인하세요. AWS의 Claude Platform에 대한 요청은 항상 별도의 트레이스를 시작합니다.
- **프로그램이 종료될 때 Java 스팬이 누락됨.** `BatchSpanProcessor`는 백그라운드에서 내보냅니다. `main`의 끝에 `forceFlush`와 `shutdown` 호출을 유지하세요. 그렇지 않으면 스팬을 전달하기 전에 JVM이 종료될 수 있습니다.
- **각 요청이 두 번 나타남.** [Phoenix가 캡처하는 내용](#what-phoenix-captures)에 나열된 것처럼, 각 요청에는 SDK 스팬이 있고 그 안에 이름이 같은 API 스팬이 있습니다. 이는 예상된 동작입니다. 한 요청에 그 이름의 스팬이 세 개 있다면 다른 라이브러리(예: OpenInference Anthropic 계측기)도 Claude SDK를 추적하는 것입니다. 둘 중 하나를 제거하거나 `ANTHROPIC_OPEN_TELEMETRY=false`로 SDK의 스팬을 끄세요.
- **스팬에 프롬프트나 응답이 없음.** 대상의 내용 모드를 **Full content**로 설정하고, SDK에는 `ANTHROPIC_OPEN_TELEMETRY_TRACES_CONTENT_MODE=content`를 설정하세요. 조직에 Anthropic과의 HIPAA, FERPA 또는 K-12 데이터 처리 제한이 있다면, 대상은 내용 모드에 관계없이 메타데이터만 내보냅니다. SDK의 스팬은 여전히 내용을 담습니다.

## 관련 문서

- **[Anthropic](../llm-providers/anthropic.md)**

- **[Claude Agent SDK](../agent-frameworks/claude-agent-sdk.md)**

- **[Claude Code](../coding-agents/claude-code.md)**
