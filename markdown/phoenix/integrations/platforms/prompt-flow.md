<!-- 원문: https://arize.com/docs/phoenix/integrations/platforms/prompt-flow | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Prompt Flow

Microsoft Prompt Flow 플로와 그 안의 OpenAI 호출 트레이스를 Phoenix로 보냅니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 플로 함수 및 OpenAI 호출 스팬 | Prompt Flow의 [내장 OpenTelemetry 추적](https://microsoft.github.io/promptflow/how-to-guides/tracing/index.html) |

=== "Python"

    1. **설치**

        [Prompt Flow](https://microsoft.github.io/promptflow/)는 LLM 프롬프트 워크플로를 설계하고, 오케스트레이션하고, 테스트하고, 모니터링하기 위한 프레임워크입니다. OpenTelemetry로 플로와 OpenAI 호출을 추적하므로, OpenInference 계측기 없이 OTLP 익스포터로 스팬을 Phoenix에 보냅니다.

        ```bash
        pip install promptflow openai
        ```

    2. **Phoenix에 연결**

        Prompt Flow의 `setup_exporter_from_environ`은 OpenTelemetry 환경 변수에 있는 엔드포인트에 대한 OTLP 익스포터를 추가합니다. 주어진 엔드포인트로 그대로 내보내므로, 코드에서 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)에 `/v1/traces` 경로를 추가합니다. `PHOENIX_API_KEY`를 설정하면 코드가 이를 `authorization` 헤더로 보냅니다. `openinference.project.name` 리소스 어트리뷰트가 Phoenix 프로젝트를 설정합니다.

        ```python title="app.py"
        import os

        from opentelemetry.sdk.environment_variables import (
            OTEL_EXPORTER_OTLP_HEADERS,
            OTEL_EXPORTER_OTLP_TRACES_ENDPOINT,
        )
        from opentelemetry.sdk.resources import Resource
        from opentelemetry.sdk.trace import TracerProvider
        from opentelemetry.trace import set_tracer_provider
        from promptflow.tracing._start_trace import setup_exporter_from_environ

        # Prompt Flow exports to the URL as given, so add the OTLP traces path.
        phoenix_endpoint = os.environ.get("PHOENIX_COLLECTOR_ENDPOINT", "http://localhost:6006")
        os.environ[OTEL_EXPORTER_OTLP_TRACES_ENDPOINT] = phoenix_endpoint.rstrip("/") + "/v1/traces"
        if api_key := os.environ.get("PHOENIX_API_KEY"):
            os.environ[OTEL_EXPORTER_OTLP_HEADERS] = f"authorization=Bearer {api_key}"

        # Prompt Flow adds its exporter to this provider. The resource sets the Phoenix project.
        tracer_provider = TracerProvider(
            resource=Resource(
                {"openinference.project.name": os.environ.get("PHOENIX_PROJECT_NAME", "prompt-flow-app")}
            )
        )
        set_tracer_provider(tracer_provider)
        setup_exporter_from_environ()
        ```

    3. **앱 실행**

        평소처럼 플로를 만드세요. 트레이스에서 보려는 각 함수에 `@trace` 데코레이터를 붙이세요. 플로 안의 OpenAI 호출은 Prompt Flow가 대신 추적합니다. OpenAI 클라이언트는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        from openai import OpenAI
        from promptflow.tracing import trace

        @trace
        def answer(question: str) -> str:
            # The client reads OPENAI_API_KEY from the environment.
            client = OpenAI()
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": question}],
            )
            return response.choices[0].message.content or ""

        print(answer("Why is the ocean salty?"))
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. `@trace` 함수의 각 호출은 입력과 출력이 있는 스팬입니다. 그 안의 OpenAI 호출은 메시지, 모델, 토큰 수가 있는 자식 스팬입니다.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[Microsoft Agent Framework](../agent-frameworks/microsoft-agent-framework.md)**
