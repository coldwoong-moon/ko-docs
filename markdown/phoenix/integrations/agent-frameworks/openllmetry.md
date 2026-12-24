<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/openllmetry | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# OpenLLMetry와 Traceloop

Traceloop의 OpenLLMetry 계측을 사용하는 LLM 앱의 OpenTelemetry 스팬을 Phoenix로 보내기 전에 OpenInference로 변환하여 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openllmetry) 스팬 프로세서 |

[OpenLLMetry](https://github.com/traceloop/openllmetry)는 20개 이상의 LLM 제공자와 프레임워크를 위한 Traceloop의 오픈 소스 OpenTelemetry 계측 모음입니다. [Traceloop SDK](https://www.traceloop.com/docs/openllmetry/introduction)(`traceloop-sdk`)는 이 계측을 켜는 `Traceloop.init()` 래퍼입니다. 같은 설정이 둘 다에 동작합니다. `openinference-instrumentation-openllmetry` 스팬 프로세서는 OpenLLMetry의 스팬을 Phoenix로 내보내기 전에 OpenInference 시맨틱 컨벤션으로 변환합니다.

=== "Python"

    1. **설치**

        `traceloop-sdk`는 `httpx`를 임포트하지만 의존성으로 선언하지 않으므로 `httpx`를 명시적으로 설치하세요.

        ```bash
        pip install traceloop-sdk openinference-instrumentation-openllmetry arize-phoenix-otel openai httpx
        ```

    2. **Phoenix에 연결**

        API 키를 환경 변수로 설정합니다.

        ```bash
        export OPENAI_API_KEY=[your_key_here]
        export PHOENIX_PROJECT_NAME=openllmetry
        export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
        export PHOENIX_API_KEY=[your_phoenix_api_key]
        ```

        이것을 `instrumentation.py`로 저장하세요. OpenInference 스팬 프로세서와 Phoenix 익스포터를 `Traceloop.init()`에 전달합니다. 변환 프로세서는 내보내기 프로세서보다 앞에 와야 합니다.

        ```python title="instrumentation.py"
        import os
        from typing import cast

        from openinference.instrumentation.openllmetry import OpenInferenceSpanProcessor
        from opentelemetry import trace
        from opentelemetry.sdk.trace import TracerProvider
        from phoenix.otel import PROJECT_NAME, HTTPSpanExporter, SimpleSpanProcessor
        from traceloop.sdk import Traceloop

        project_name = os.environ.get("PHOENIX_PROJECT_NAME", "openllmetry")

        # HTTPSpanExporter reads PHOENIX_COLLECTOR_ENDPOINT and PHOENIX_API_KEY.
        Traceloop.init(
            app_name=project_name,
            disable_batch=True,
            processor=[OpenInferenceSpanProcessor(), SimpleSpanProcessor(HTTPSpanExporter())],
            resource_attributes={PROJECT_NAME: project_name},
        )
        # Traceloop.init() installs an SDK TracerProvider as the global provider.
        tracer_provider = cast(TracerProvider, trace.get_tracer_provider())
        ```

        !!! info

            Traceloop SDK 대신 개별 계측기를 사용하려면 `opentelemetry-instrumentation-openai`처럼 필요한 OpenLLMetry 계측기를 설치하세요. 익스포터보다 앞에 `OpenInferenceSpanProcessor()`를 추가한 Phoenix 트레이서 제공자로 계측하세요. 변환 단계는 같습니다.

    3. **앱 실행**

        OpenLLMetry는 지원하는 모든 제공자를 같은 방식으로 계측합니다. 다른 제공자를 추적하려면 OpenAI 클라이언트를 [지원되는 다른 제공자](https://www.traceloop.com/docs/openllmetry/tracing/supported)로 바꾸고 설정은 그대로 두세요. `instrumentation.py`를 가장 먼저 임포트하고, 프로세스가 종료되기 전에 트레이서 제공자를 플러시하세요. `python app.py`로 실행하세요.

        ```python title="app.py"
        # Import instrumentation first so Traceloop.init() activates OpenLLMetry's
        # instrumentation before the OpenAI client is used.
        from instrumentation import tracer_provider
        from openai import OpenAI

        # The client reads OPENAI_API_KEY from the environment.
        client = OpenAI()

        response = client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[
                {"role": "user", "content": "Write a haiku about observability."},
            ],
        )

        print(response.choices[0].message.content)
        tracer_provider.force_flush()
        ```

    4. **트레이스 확인**

        Phoenix에서 `openllmetry` 프로젝트를 여세요. 트레이스에는 LLM 스팬 종류, 프롬프트와 응답, 모델 이름, 토큰 사용량이 있는 `openai.chat` 스팬이 있습니다.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**
