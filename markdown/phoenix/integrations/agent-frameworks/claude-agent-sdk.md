<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/claude-agent-sdk | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Claude Agent SDK

Python이나 TypeScript에서 Anthropic의 Claude Agent SDK로 만든 앱의 에이전트 실행과 도구 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript | 에이전트 및 도구 스팬 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-claude-agent-sdk)과 [TypeScript](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-claude-agent-sdk)용 OpenInference |

=== "Python"

    1. **설치**

        [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview)는 Bash와 파일 검색 같은 도구를 사용할 수 있는 에이전트로 Claude를 실행합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-claude-agent-sdk claude-agent-sdk
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Claude Agent SDK입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "claude-agent-sdk"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 쿼리를 실행하세요. SDK는 환경에서 `ANTHROPIC_API_KEY`를 읽습니다.

        ```python title="app.py"
        import asyncio

        from claude_agent_sdk import AssistantMessage, ClaudeAgentOptions, TextBlock, query

        async def main() -> None:
            async for message in query(
                prompt="What files are in the current directory?",
                options=ClaudeAgentOptions(allowed_tools=["Bash", "Glob"]),
            ):
                if isinstance(message, AssistantMessage):
                    for block in message.content:
                        if isinstance(block, TextBlock):
                            print(block.text)

        asyncio.run(main())
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `query()` 호출은 트레이스 하나이며, 프롬프트와 최종 응답이 있는 AGENT 스팬과 Bash 명령이나 파일 읽기처럼 에이전트가 수행하는 각 도구 호출에 대한 TOOL 스팬이 있습니다.

    ### 입력과 출력 숨기기

    민감한 데이터를 스팬에 넣지 않으려면 `auto_instrument` 대신 직접 계측기를 켜고 `TraceConfig`를 전달하세요.

    ```python
    import os

    from openinference.instrumentation import TraceConfig
    from openinference.instrumentation.claude_agent_sdk import ClaudeAgentSDKInstrumentor
    from phoenix.otel import register

    tracer_provider = register(
        project_name=os.environ.get("PHOENIX_PROJECT_NAME", "claude-agent-sdk"),
    )

    ClaudeAgentSDKInstrumentor().instrument(
        tracer_provider=tracer_provider,
        config=TraceConfig(hide_inputs=True, hide_outputs=True),
    )
    ```

## 관련 문서

- **[Anthropic](../llm-providers/anthropic.md)**

- **[Claude Code](https://arize.com/docs/phoenix/integrations/coding-agents/claude-code)**
