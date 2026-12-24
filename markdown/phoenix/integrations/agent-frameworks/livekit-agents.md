<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/livekit-agents | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# LiveKit Agents

LiveKit Agents의 내장 OpenTelemetry 스팬을 Phoenix로 보내 음성 및 멀티모달 에이전트의 세션, 턴, 모델 호출을 확인합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 에이전트 세션, 턴, 발화, 모델 스팬 | LiveKit의 [내장 OpenTelemetry 추적](https://docs.livekit.io/deploy/observability/tracing/) |

=== "Python"

    1. **설치**

        [LiveKit Agents](https://docs.livekit.io/agents/)는 실시간 음성 및 멀티모달 AI 에이전트를 만들기 위한 오픈 소스 프레임워크입니다. OpenTelemetry 추적이 내장되어 있어, LiveKit에 트레이서 제공자를 전달하면 에이전트 세션, 턴, 발화 활동, 모델 호출의 스팬을 내보냅니다. 그 트레이서 제공자가 Phoenix를 가리키게 하면 모든 세션을 한곳에서 볼 수 있습니다.

        !!! note

            LiveKit에는 네이티브 OpenTelemetry 파이프라인이 있으므로 LiveKit 전용 OpenInference 계측기가 필요하지 않습니다.

        ```bash
        pip install arize-phoenix-otel livekit-agents
        ```

    2. **Phoenix에 연결**

        Phoenix 엔드포인트와 LiveKit 서버 자격 증명을 환경 변수로 설정합니다.

        ```bash
        export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
        export PHOENIX_API_KEY=[your_phoenix_api_key]
        export LIVEKIT_URL=[your_livekit_server_url]
        export LIVEKIT_API_KEY=[your_livekit_api_key]
        export LIVEKIT_API_SECRET=[your_livekit_api_secret]
        ```

        이것을 `instrumentation.py`로 저장하세요. Phoenix 트레이서 제공자를 만들어 LiveKit에 전달합니다. LiveKit은 모든 스팬에 메타데이터를 연결할 수도 있으며, 이는 안정적인 세션 또는 룸 어트리뷰트에 유용합니다.

        ```python title="instrumentation.py"
        import os

        from livekit.agents.telemetry import set_tracer_provider
        from opentelemetry.sdk.trace import TracerProvider
        from opentelemetry.util.types import AttributeValue
        from phoenix.otel import BatchSpanProcessor, register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "livekit-agents"),
        )

        # When you pass metadata, LiveKit adds its own span processor to the provider,
        # which would replace register()'s default exporter. Add the Phoenix exporter
        # explicitly so it stays in place.
        tracer_provider.add_span_processor(BatchSpanProcessor())

        def configure_livekit_tracing(
            metadata: dict[str, AttributeValue] | None = None,
        ) -> TracerProvider:
            set_tracer_provider(tracer_provider, metadata=metadata)
            return tracer_provider
        ```

    3. **앱 실행**

        !!! note

            이 예제는 기존 LiveKit Agents 앱에 Phoenix 추적을 추가하는 방법을 보여 줍니다. 앱이 사용하는 STT, LLM, TTS 플러그인으로 `AgentSession`을 구성하고, [LiveKit 빠른 시작](https://docs.livekit.io/agents/start/voice-ai/)에 설명된 대로 워커를 시작하세요.

        에이전트 세션이 시작되기 전에 추적을 구성하고, 작업이 종료될 때 스팬을 플러시하세요.

        ```python title="agent.py"
        from instrumentation import configure_livekit_tracing
        from livekit.agents import Agent, AgentSession, JobContext

        class Assistant(Agent):
            def __init__(self) -> None:
                super().__init__(instructions="You are a helpful voice AI assistant.")

        async def entrypoint(ctx: JobContext) -> None:
            tracer_provider = configure_livekit_tracing(
                metadata={
                    "session.id": ctx.room.name,
                    "livekit.room.name": ctx.room.name,
                }
            )

            async def flush_trace() -> None:
                tracer_provider.force_flush()

            ctx.add_shutdown_callback(flush_trace)

            session = AgentSession()
            await session.start(agent=Assistant(), room=ctx.room)
        ```

        메타데이터에 `session.id`를 설정하면 각 룸의 스팬이 하나의 Phoenix [세션](../../tracing/llm-traces/sessions.md)으로 묶입니다.

    4. **트레이스 확인**

        에이전트 세션을 실행하고 Phoenix에서 `livekit-agents` 프로젝트를 여세요. 스팬은 LiveKit 버전과 플러그인에 따라 다릅니다. 트레이스에는 다음이 포함됩니다.

        * 에이전트 세션 및 턴 스팬
        * 사용자 및 에이전트 발화 스팬
        * 에이전트 활동의 수명 주기 스팬
        * 메트릭이 있는 모델 및 실시간 모델 스팬
        * `set_tracer_provider`로 연결한 메타데이터

        LiveKit 스팬은 네이티브 OpenTelemetry 스팬입니다. 에이전트가 호출하는 LLM SDK의 프롬프트, 응답, 토큰, 도구 세부 정보도 캡처하려면 맞는 [OpenInference 계측기](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation)를 추가하고 같은 `tracer_provider`를 전달하세요.

    ### 문제 해결

    * **Phoenix에 스팬이 없습니다.** `configure_livekit_tracing()`이 `AgentSession.start(...)` 전에 실행되고 `force_flush()`가 워커 종료 전에 실행되는지 확인하세요.
    * **스팬이 잘못된 프로젝트로 갑니다.** 워커의 환경에서 `PHOENIX_PROJECT_NAME`을 설정하거나 `instrumentation.py`의 `project_name` 기본값을 바꾸세요.

## 관련 문서

- **[Pipecat](https://arize.com/docs/phoenix/integrations/agent-frameworks/pipecat)**

- **[OpenAI](../llm-providers/openai.md)**
