<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/ag2 | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# AG2

AG2 다중 에이전트 앱의 에이전트 턴, LLM 호출, 도구 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 에이전트, LLM, 도구 스팬 | AG2 1.x: AG2에 내장된 `TelemetryMiddleware`, OTLP로 내보냄. AG2 Classic(0.14): [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-ag2) |

=== "Python"

    1. **설치**

        [AG2](https://github.com/ag2ai/ag2) 1.x는 `ag2` 패키지로 제공됩니다. `Agent` 프리미티브, 미들웨어 파이프라인, 도구, 다중 에이전트 네트워크를 중심으로 프레임워크를 다시 설계한 것입니다. `autogen`으로 임포트하는 0.x 계열은 [AG2 Classic](https://github.com/ag2ai/ag2classic)으로 유지 관리되며, `ConversableAgent`를 중심으로 한 다른 API를 가지고 있습니다. AG2 Classic을 추적하려면 [AG2 Classic](#ag2-classic)으로 이동하세요.

        AG2 1.x는 [OpenTelemetry GenAI 시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/gen-ai/)에 따라 `TelemetryMiddleware`를 통해 OpenTelemetry 스팬을 내보냅니다. OpenInference 계측기는 필요하지 않습니다. Phoenix는 스팬을 받을 때 `gen_ai.*` 어트리뷰트를 OpenInference로 변환합니다.

        !!! note

            GenAI 시맨틱 컨벤션 변환에는 Phoenix 15.10.0 이상이 필요합니다.

        `tracing` 추가 기능은 `TelemetryMiddleware`에 필요한 OpenTelemetry SDK를 설치합니다. `openai`를 에이전트가 사용하는 제공자 추가 기능(`anthropic`, `gemini`, `ollama` 등)으로 바꾸세요.

        ```bash
        pip install 'ag2[openai,tracing]>=1.0,<2' arize-phoenix-otel
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설정하지 마세요. `TelemetryMiddleware`가 이미 LLM 스팬을 기록하므로 제공자 계측기가 각 호출을 두 번 기록하게 됩니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        # register() returns an OpenTelemetry TracerProvider that exports to Phoenix.
        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "ag2-app"),
        )
        ```

    3. **앱 실행**

        `register`에서 얻은 트레이서 제공자를 `TelemetryMiddleware`에 전달합니다. `OpenAIConfig`는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        import asyncio

        from ag2 import Agent
        from ag2.config import OpenAIConfig
        from ag2.middleware.builtin import TelemetryMiddleware

        agent = Agent(
            "assistant",
            prompt="You are a helpful assistant.",
            config=OpenAIConfig(model="gpt-4o-mini"),
            middleware=[
                TelemetryMiddleware(tracer_provider=tracer_provider, agent_name="assistant"),
            ],
        )

        async def main() -> None:
            reply = await agent.ask("What is the capital of France?")
            print(reply.body)

        asyncio.run(main())
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. `TelemetryMiddleware`는 에이전트 루프의 각 단계를 감쌉니다. Phoenix는 GenAI 작업 이름을 OpenInference 스팬 종류에 매핑합니다.

        | AG2 훅 | `gen_ai.operation.name` | Phoenix 스팬 종류 |
        | --- | --- | --- |
        | `on_turn`: 전체 턴 | `invoke_agent` | `AGENT` |
        | `on_llm_call`: 각 LLM 호출 | `chat` | `LLM` |
        | `on_tool_execution`: 각 도구 | `execute_tool` | `TOOL` |
        | `on_human_input`: 사람이 개입하는 각 프롬프트 | `await_human_input` | *(일반 스팬)* |

        `ask()` 하나는 LLM 호출과 도구 호출을 아래에 둔 `AGENT` 루트 스팬입니다.

        ```text
        invoke_agent assistant [AGENT]
          ├── chat gpt-4o-mini          [LLM]
          ├── execute_tool get_weather  [TOOL]
          └── chat gpt-4o-mini          [LLM]
        ```

        Phoenix는 토큰 수(`gen_ai.usage.input_tokens`와 `output_tokens`, 프롬프트 캐시 읽기와 쓰기)를 자체 토큰 수 어트리뷰트로 변환하므로 비용과 사용량이 집계됩니다.

        ![Phoenix에서 모델 스팬과 도구 스팬이 중첩된 AG2 에이전트 트레이스](../../../../phoenix/img/assets_images_phoenix-docs-images_ag2-example-trace.png.webp)

        *Phoenix의 AG2 트레이스*

    ### 스팬 내용 가리기

    `TelemetryMiddleware`는 기본적으로 메시지 내용, 도구 인수, 도구 결과를 기록합니다. 프롬프트와 결과를 트레이스에 넣지 않으려면 `capture_content=False`로 미들웨어를 만들고 `middleware`로 에이전트에 전달하세요.

    ```python
    telemetry = TelemetryMiddleware(
        tracer_provider=tracer_provider,
        agent_name="assistant",
        capture_content=False,
    )
    ```

    전체 `TelemetryMiddleware` 레퍼런스는 [AG2 문서](https://docs.ag2.ai/)에 있습니다.

    ### AG2 Classic

    AG2 Classic 에이전트는 `ConversableAgent`입니다. 서로 채팅하고, 도구를 호출하고, 그룹 채팅과 순차 채팅에서 함께 일합니다.

    Phoenix는 `openinference-instrumentation-ag2` 패키지로 AG2 Classic을 추적합니다. `AG2Instrumentor().instrument()`는 `ConversableAgent`를 패치하고 채팅, 응답, 도구 실행의 스팬을 내보냅니다. 그룹 채팅 오케스트레이션을 거쳐도 스팬을 올바르게 중첩합니다.

    !!! note

        `openinference-instrumentation-ag2`는 AG2 Classic(`ag2>=0.14,<1.0`, `autogen`으로 임포트)을 대상으로 합니다. AG2 1.x는 계측하지 않습니다.

    AG2 Classic을 추적하는 방법은 다음과 같습니다.

    1. `openinference-instrumentation-ag2`, `ag2[openai]<1.0`, `arize-phoenix-otel`을 설치합니다.
    2. `openinference-instrumentation-openai` 같은 모델 제공자의 OpenInference 계측기도 설치합니다. AG2 Classic은 모델 클라이언트를 통해 LLM 호출을 보내므로 이 계측기가 에이전트 스팬 아래에 LLM 스팬을 기록합니다.
    3. 에이전트를 만들기 전에 `register(auto_instrument=True)`를 호출합니다. AG2 계측기와 모델 계측기가 모두 켜집니다.

    계측기는 세 종류의 스팬을 만듭니다.

    | AG2 Classic 메서드 | 스팬 이름 | 스팬 종류 |
    | --- | --- | --- |
    | `initiate_chat` / `a_initiate_chat`(`run`과 `initiate_chats`에서도 사용) | `<agent>.initiate_chat` | `AGENT` |
    | `generate_reply` / `a_generate_reply` | `<agent>.generate_reply` | `AGENT` |
    | `execute_function` / `a_execute_function` | `<tool>` | `TOOL` |

    도구 스팬에는 `tool.name`, `tool_call.id`, `tool_call.function.arguments`, 그리고 해석된 매개변수 타입이 있는 `tool.parameters`가 있습니다. 계측기는 추적 억제, 컨텍스트 어트리뷰트(`using_session`, `using_user`, `using_attributes`), `TraceConfig`를 사용한 민감한 데이터 마스킹도 지원합니다.

    그룹 채팅에서 트레이스는 전문 에이전트의 응답 사이에 관리자의 발언자 선택을 보여 줍니다.

    ```text
    _User.initiate_chat [AGENT]
      chat_manager.generate_reply [AGENT]
        finance_bot.generate_reply [AGENT]
          ChatCompletion [LLM]
        checking_agent.initiate_chat [AGENT]
          speaker_selection_agent.generate_reply [AGENT]
            ChatCompletion [LLM]
        summary_bot.generate_reply [AGENT]
          ChatCompletion [LLM]
    ```

    `initiate_chats`를 사용하면 대기열의 각 채팅이 자체 `AGENT` 스팬을 받습니다. `LLMConfig`의 `response_format`에 pydantic 모델을 사용하면 에이전트 스팬의 출력 값은 직렬화된 모델입니다. [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-ag2/examples)는 도구 호출, 그룹 채팅, 순차 채팅, 구조화된 출력을 보여 줍니다.

    `openinference-instrumentation-ag2`는 `openinference-instrumentation-autogen`을 대체합니다. `autogen` 계측기는 이제 `AG2Instrumentor`를 호출하는 사용 중단된 호환 계층입니다. `openinference-instrumentation-ag2`로 옮기고 `AG2Instrumentor`를 직접 사용하세요.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[AutoGen](autogen.md)**
