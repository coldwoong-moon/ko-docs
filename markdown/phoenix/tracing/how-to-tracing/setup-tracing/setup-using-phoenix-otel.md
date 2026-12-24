<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/setup-tracing/setup-using-phoenix-otel | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 텔레메트리 설정하기

Phoenix에 맞춘 기본값으로 OpenTelemetry 추적을 설정합니다

Phoenix OTEL SDK는 Phoenix에 적합한 기본값을 갖춘 OpenTelemetry의 가벼운 래퍼를 제공합니다.

!!! note

    **Go 사용자:** Phoenix는 Go용 `phoenix-otel` SDK 래퍼를 제공하지 않습니다. 표준 [OpenTelemetry Go SDK](https://opentelemetry.io/docs/languages/go/)를 직접 설정하고 OTLP/HTTP 내보내기의 대상을 Phoenix로 지정하세요. 전체 예제는 Go 통합 페이지인 [OpenAI Go SDK](../../../integrations/llm-providers/openai.md), [Anthropic SDK Go](../../../integrations/llm-providers/anthropic.md), [Gemini Go SDK](../../../integrations/llm-providers/google-gen-ai.md)에 있습니다.

## 설치

=== "Python"

    ```bash
    pip install arize-phoenix-otel
    ```

## 설정

Phoenix 인스턴스에 연결하도록 환경 변수를 설정합니다.

```bash
# Local Phoenix (no API key needed)
export PHOENIX_COLLECTOR_ENDPOINT="http://localhost:6006"

# A deployed Phoenix with authentication
# export PHOENIX_COLLECTOR_ENDPOINT="https://phoenix.example.com"
# export PHOENIX_API_KEY="<your-api-key>"
```

!!! tip

    수집기 엔드포인트와 API 키는 Phoenix 인스턴스의 **Settings** 페이지에서 찾을 수 있습니다.

## 등록

`register()`를 호출해 추적을 초기화합니다. SDK가 환경 변수를 자동으로 읽습니다.

수동 계측을 위해 `arize-phoenix-otel`(>=0.16.0)과 `@arizeai/phoenix-otel`은 자주 쓰는 OpenInference 도우미를 모두 다시 내보내므로 의존성 하나로 충분합니다.

- **Python**: 컨텍스트 관리자(`using_session`, `using_user`, `using_metadata`, `using_tags`, `using_attributes`, `using_prompt_template`, `suppress_tracing`)와 시맨틱 컨벤션(`SpanAttributes`, `OpenInferenceSpanKindValues`, `OpenInferenceMimeTypeValues`).
- **TypeScript**: `withSpan`, `traceChain`, `traceAgent`, `traceTool`, `observe`와 `setSession`, `setMetadata` 같은 컨텍스트 설정 함수.

=== "Python"

    ```python
    from phoenix.otel import register

    tracer_provider = register(
        project_name="my-llm-app",
        auto_instrument=True,  # automatically instruments OpenAI, LangChain, etc.
    )
    ```

    ??? note "설정 옵션"

        | 매개변수 | 설명 |
        |-----------|-------------|
        | `project_name` | Phoenix의 프로젝트 이름(또는 `PHOENIX_PROJECT` 환경 변수) |
        | `auto_instrument` | 지원되는 모든 라이브러리를 자동으로 계측 |
        | `batch` | 스팬을 일괄 처리(기본값: `False`) |
        | `endpoint` | 사용자 지정 수집기 엔드포인트 URL |
        | `protocol` | 전송 프로토콜: `"grpc"` 또는 `"http/protobuf"` |
        | `headers` | 각 스팬 페이로드와 함께 보낼 헤더 |
        | `api_key` | 인증용 API 키(또는 `PHOENIX_API_KEY` 환경 변수) |

## 프로젝트로 트레이스 보내기

Phoenix는 트레이스를 프로젝트로 묶습니다. 프로젝트를 설정하지 않으면 Phoenix는 트레이스를 `default` 프로젝트에 넣습니다.

다음 방법 중 하나로 프로젝트를 설정하세요.

- [등록](#register)에 나온 대로 `register()`에 `project_name`(Python) 또는 `projectName`(TypeScript)을 전달합니다.
- `register()`를 호출하기 전에 `PHOENIX_PROJECT` 환경 변수를 설정합니다. SDK는 `PHOENIX_PROJECT_NAME`도 읽습니다.
- `register()` 없이 OpenTelemetry를 설정한다면 추적기 제공자에 `openinference.project.name` 리소스 어트리뷰트를 설정합니다.
- 코드에서 리소스 어트리뷰트를 설정할 수 없다면 OTLP HTTP 내보내기에 `x-project-name` 헤더를 설정합니다. OpenTelemetry Collector나 다른 설정 기반 도구에는 이 방법을 사용하세요. 헤더는 리소스 어트리뷰트보다 우선합니다.

=== "Resource attribute"

    ```python
    from openinference.semconv.resource import ResourceAttributes
    from opentelemetry.sdk.resources import Resource
    from opentelemetry.sdk.trace import TracerProvider

    tracer_provider = TracerProvider(
        resource=Resource(attributes={ResourceAttributes.PROJECT_NAME: "my-llm-app"})
    )
    ```

=== "HTTP header"

    ```bash
    export OTEL_EXPORTER_OTLP_HEADERS="x-project-name=my-llm-app"
    ```

    OpenTelemetry Collector에서는 `otlphttp` 내보내기에 헤더를 설정합니다.

    ```yaml
    exporters:
      otlphttp:
        endpoint: "http://phoenix:6006"
        headers:
          x-project-name: "my-llm-app"
    ```

!!! note

    OTLP gRPC 엔드포인트는 `x-project-name` 헤더를 읽지 않습니다. gRPC로 내보낸다면 리소스 어트리뷰트를 설정하세요.

## 계측

LLM 호출의 트레이스를 캡처하도록 계측을 추가합니다.

=== "Python"

    `auto_instrument=True`를 사용하면 Phoenix가 Python 환경에 설치된 **모든** OpenInference 계측기 패키지를 자동으로 찾아 활성화합니다. 추가 코드는 필요하지 않습니다.

    ```bash
    # Install instrumentors for your frameworks
    pip install openinference-instrumentation-openai
    pip install openinference-instrumentation-langchain
    # ... any other OpenInference packages you need
    ```

    사용할 수 있는 모든 패키지는 [통합](../../../integrations.md)을 참고하고, 수동 계측에는 [자체 코드 추적하기](instrument.md)를 사용하세요.

## 스팬을 일괄로 내보내기

스팬 프로세서는 `register()`가 각 스팬을 언제 내보낼지 결정합니다.

- 단순 스팬 프로세서는 각 스팬이 끝날 때 코드가 계속 실행되기 전에 스팬을 내보냅니다. 스팬이 Phoenix에 바로 나타나지만 각 스팬이 네트워크 호출을 기다립니다. 개발하는 동안 사용하세요.
- 일괄 스팬 프로세서는 각 스팬을 큐에 넣고 백그라운드에서 큐를 내보냅니다. 5초 이내에 내보내며, 스팬이 512개 쌓이면 더 일찍 내보냅니다. 더 적은 수의 더 큰 요청을 보내므로 프로덕션에서 사용하세요.

Python에서 `register()`는 `batch=True`를 전달하지 않으면 단순 프로세서를 사용합니다. TypeScript에서는 `batch: false`를 전달하지 않으면 일괄 프로세서를 사용합니다.

[다이어그램: 스팬 프로세서가 스팬을 내보내는 시점과 프로세스가 종료될 때 손실되는 것](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/span-processors.html?theme=light&layout=wide&v=f43917a5639b8ef4)

=== "Python"

    ```python
    from phoenix.otel import register

    tracer_provider = register(project_name="my-llm-app", batch=True)
    ```

프로세스가 종료될 때 아직 큐에 있는 스팬은 손실됩니다. 프로세스가 종료되기 전에 추적기 제공자의 `shutdown()`을 호출해 스팬을 내보내세요. Python에서는 인터프리터가 정상 종료될 때 추적기 제공자가 직접 `shutdown()`을 호출합니다. TypeScript의 수명이 짧은 스크립트나 서버리스 함수는 반드시 `await tracerProvider.shutdown()`을 호출해야 합니다.

## 고급 설정

추적 동작을 더 세밀하게 제어하려면 SDK 레퍼런스 문서를 참고하세요.

- **[Python arize-phoenix-otel](https://arize.com/docs/phoenix/sdk-api-reference/python/arize-phoenix-otel)**

    일괄 처리, 사용자 지정 엔드포인트, gRPC/HTTP 전송, 샘플링, OTel 기본 요소

- **[TypeScript @arizeai/phoenix-otel](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-otel)**

    진단 로깅, 사용자 지정 헤더, 전체 API 레퍼런스

## 다음 단계

- [프로젝트](../../llm-traces/projects.md): 애플리케이션이 보내는 스팬, 트레이스, 세션을 봅니다.
- [통합](../../../integrations.md): 프레임워크나 모델 제공자를 위한 자동 계측 패키지입니다.
- [자체 코드 추적하기](instrument.md): 데코레이터와 도우미로 직접 스팬을 만듭니다.
