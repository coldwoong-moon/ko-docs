<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/semantic-kernel | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Semantic Kernel

OpenLIT의 OpenTelemetry 스팬을 OpenInference로 변환해 Python Semantic Kernel 앱을 프롬프트, 응답, 토큰 사용량과 함께 Phoenix에서 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference OpenLIT 스팬 프로세서](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openlit) |

[Semantic Kernel](https://learn.microsoft.com/en-us/semantic-kernel/)은 커널 함수, 플러그인, 프롬프트 템플릿으로 LLM을 기존 코드와 결합하는 Microsoft의 오픈 소스 SDK입니다. [OpenLIT](https://github.com/openlit/openlit)이 초기화되면 Semantic Kernel이 OpenTelemetry 스팬을 내보냅니다. `openinference-instrumentation-openlit` 스팬 프로세서가 이를 Phoenix가 표시하는 OpenInference 형식으로 변환합니다.

!!! note

    이 단계는 Semantic Kernel의 Python 구현을 사용합니다. 같은 OpenTelemetry 접근 방식이 [C#](https://learn.microsoft.com/en-us/semantic-kernel/concepts/enterprise-readiness/observability/?pivots=programming-language-csharp)과 [Java](https://learn.microsoft.com/en-us/semantic-kernel/concepts/enterprise-readiness/observability/?pivots=programming-language-java)용 Semantic Kernel에도 적용됩니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openlit openlit semantic-kernel openai
        ```

    2. **Phoenix에 연결**

        API 키와 Phoenix 설정을 환경 변수로 설정합니다.

        ```bash
        export OPENAI_API_KEY=[your_key_here]
        export PHOENIX_PROJECT_NAME=semantic-kernel
        export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
        export PHOENIX_API_KEY=[your_phoenix_api_key]
        ```

        다음을 `instrumentation.py`로 저장합니다. Phoenix를 등록하고, Phoenix 익스포터 앞에 OpenInference 스팬 프로세서를 추가한 다음, OpenLIT을 초기화합니다.

        ```python title="instrumentation.py"
        import os

        import openlit
        from openinference.instrumentation.openlit import OpenInferenceSpanProcessor
        from phoenix.otel import BatchSpanProcessor, HTTPSpanExporter, register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "semantic-kernel"),
        )

        # Convert OpenLIT's spans to OpenInference. This replaces register()'s default
        # exporter, so add the Phoenix exporter back after it.
        tracer_provider.add_span_processor(OpenInferenceSpanProcessor())
        tracer_provider.add_span_processor(BatchSpanProcessor(HTTPSpanExporter()))

        # openlit.init() picks up the global tracer provider that register() set.
        # disable_metrics stops OpenLIT printing metrics to the console.
        openlit.init(disable_metrics=True)
        ```

        !!! info

            **프로세서의 순서가 중요합니다.** `register()`는 익스포터가 있는 기본 프로세서를 설치합니다. `OpenInferenceSpanProcessor()`가 그 기본 프로세서를 대체하고, 그 뒤에 추가하는 `BatchSpanProcessor`가 변환된 스팬을 Phoenix로 내보냅니다.

    3. **앱 실행**

        Semantic Kernel보다 먼저 `instrumentation.py`를 임포트한 다음 평소처럼 Semantic Kernel을 사용하세요. `python app.py`로 실행합니다.

        ```python title="app.py"
        import asyncio

        # Import instrumentation before Semantic Kernel, so tracing is set up first.
        from instrumentation import tracer_provider
        from semantic_kernel import Kernel
        from semantic_kernel.connectors.ai.open_ai import OpenAIChatCompletion
        from semantic_kernel.contents import ChatHistory

        async def main() -> None:
            # OpenAIChatCompletion reads OPENAI_API_KEY from the environment.
            kernel = Kernel()
            chat = OpenAIChatCompletion(ai_model_id="gpt-5.5")
            kernel.add_service(chat)

            history = ChatHistory()
            history.add_user_message("Why is the ocean salty? Answer in two sentences.")
            response = await chat.get_chat_message_content(
                chat_history=history,
                settings=chat.get_prompt_execution_settings_class()(),
            )
            print(str(response))

        asyncio.run(main())
        tracer_provider.force_flush()
        ```

    4. **트레이스 확인**

        Phoenix에서 `semantic-kernel` 프로젝트를 여세요. 각 채팅 완성은 프롬프트, 응답, 토큰 사용량이 있는 `chat gpt-5.5` LLM 스팬입니다. 스팬 이름에는 호출한 모델이 포함됩니다.

    ### 문제 해결

    - **코드는 실행되었지만 스팬이 나타나지 않습니다.** OpenLIT은 트레이서 제공자가 등록된 뒤에 초기화해야 합니다. `register()`와 `openlit.init()`이 모두 Semantic Kernel 호출보다 먼저 실행되는지 확인하세요.
    - **다른 LLM 제공자.** Semantic Kernel은 `connectors.ai.<provider>` 모듈을 통해 Azure OpenAI, Anthropic, Google, 기타 AI 서비스를 지원합니다. 같은 OpenLIT 및 OpenInference 설정으로 추적할 수 있습니다.

## 관련 문서

- **[OpenLIT](https://arize.com/docs/phoenix/integrations/agent-frameworks/openlit)**

- **[OpenAI](../llm-providers/openai.md)**
