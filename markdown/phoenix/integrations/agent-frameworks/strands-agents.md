<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/strands-agents | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Strands Agents

Strands 자체의 OpenTelemetry 스팬을 OpenInference 스팬으로 변환해 Strands 에이전트의 에이전트 호출, 모델 호출, 도구 호출, 이벤트 루프 사이클을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 에이전트, 체인, LLM, 도구 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-strands-agents) |

[Strands Agents](https://strandsagents.com/)는 모델 주도 오케스트레이션을 사용해 몇 줄의 코드로 에이전트와 다중 에이전트 시스템을 만드는 오픈 소스 에이전트 SDK입니다. Amazon Bedrock, OpenAI, Anthropic 등 많은 모델 제공자를 지원합니다. Strands는 자체 OpenTelemetry 스팬을 기록합니다. OpenInference 스팬 프로세서가 이를 Phoenix용 OpenInference 스팬으로 다시 씁니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-strands-agents strands-agents openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요.

        !!! info

            **프로세서의 순서가 중요합니다.** `register()`는 Phoenix를 Strands의 전역 트레이서 제공자로 설정하지만, 익스포터를 사용하는 Phoenix의 기본 프로세서도 즉시 설치합니다. 첫 번째 `add_span_processor` 호출이 그 기본 프로세서를 `StrandsAgentsToOpenInferenceProcessor()`로 바꿉니다. 그런 다음 Phoenix가 변환된 OpenInference 스팬을 받도록 그 뒤에 Phoenix 익스포터를 다시 추가하세요.

        ```python title="app.py"
        import os

        from openinference.instrumentation.strands_agents import StrandsAgentsToOpenInferenceProcessor
        from phoenix.otel import HTTPSpanExporter, SimpleSpanProcessor, register

        # Strands reads the global tracer provider, so start with register() to make
        # Phoenix's provider the process-wide default.
        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "strands-agents"),
        )

        # This processor rewrites Strands' native spans into OpenInference spans, so it
        # must run before the Phoenix exporter that sends spans to your collector.
        tracer_provider.add_span_processor(StrandsAgentsToOpenInferenceProcessor())
        tracer_provider.add_span_processor(
            SimpleSpanProcessor(HTTPSpanExporter()),
        )
        ```

    3. **앱 실행**

        평소처럼 에이전트를 실행하세요. 이 예제는 OpenAI를 사용하며, 모델은 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        from strands import Agent
        from strands.models.openai import OpenAIModel

        model = OpenAIModel(model_id="gpt-4o-mini")
        agent = Agent(
            model=model,
            system_prompt="You are a helpful assistant.",
        )

        result = agent("Explain the theory of relativity in simple terms.")
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 에이전트 호출은 트레이스입니다. 에이전트 스팬 하나와 이벤트 루프 사이클의 체인 스팬, 모델 호출의 LLM 스팬, 도구 호출의 도구 스팬으로 구성됩니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-strands-agents/examples)와 [Strands Agents 문서](https://strandsagents.com/docs/user-guide/quickstart/overview/)를 참고하세요.

## 관련 문서

- **[Amazon Bedrock](../llm-providers/amazon-bedrock.md)**

- **[OpenAI](../llm-providers/openai.md)**
