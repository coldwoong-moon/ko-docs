<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/python/arize-phoenix-otel | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# arize-phoenix-otel

Phoenix를 인식하는 기본값을 갖춘 가벼운 OpenTelemetry 래퍼

[![PyPI Version](https://img.shields.io/pypi/v/arize-phoenix-otel)](https://pypi.org/project/arize-phoenix-otel/)

Phoenix를 인식하는 기본값을 갖춘, OpenTelemetry 기본 요소에 대한 가벼운 래퍼를 제공합니다. 일반적인 GenAI 패턴을 위한 추적 데코레이터도 포함합니다.

## 설치

```sh
pip install arize-phoenix-otel
```

!!! note

    `phoenix.otel`은 OpenInference 컨텍스트 관리자와 시맨틱 컨벤션을 다시 내보내므로, 수동 계측을 위해 `openinference-instrumentation`이나 `openinference-semantic-conventions`를 따로 설치할 필요가 없습니다.

!!! note

    `arize-phoenix-otel`의 버전은 Phoenix 서버와 독립적으로 관리되며 둘은 결합되어 있지 않습니다. 최근의 모든 SDK 버전은 모든 Phoenix 서버 버전과 동작하므로 버전 짝을 맞출 필요가 없습니다.

## 빠른 시작

```python
from phoenix.otel import register

tracer_provider = register()
```

이것으로 끝입니다! 기본적으로 `register`는 `PHOENIX_COLLECTOR_ENDPOINT` 환경 변수를 읽습니다. 변수가 설정되지 않았으면 `register`는 `http://localhost:6006`을 사용하고 gRPC로 `localhost:4317`에 내보냅니다.

## 설정

### 환경 변수

SDK는 다음 환경 변수를 자동으로 읽습니다.

| 변수 | 설명 |
|----------|-------------|
| `PHOENIX_COLLECTOR_ENDPOINT` | Phoenix 서버 URL. URL의 형태가 전송 방식을 정합니다. [프로토콜 선택](#protocol-selection)을 참고하세요. |
| `PHOENIX_PROJECT` | 트레이스의 프로젝트 이름(표준) |
| `PHOENIX_PROJECT_NAME` | `PHOENIX_PROJECT`의 별칭. 둘 다 설정되어 있으면 `PHOENIX_PROJECT`가 우선합니다 |
| `PHOENIX_API_KEY` | API 키(인증 헤더를 자동으로 추가) |
| `PHOENIX_CLIENT_HEADERS` | 요청의 사용자 지정 헤더 |
| `PHOENIX_GRPC_PORT` | `PHOENIX_COLLECTOR_ENDPOINT` 호스트의 gRPC 포트. 해당 엔드포인트에 경로가 없을 때 사용합니다. 기본값: `4317`. |

!!! note

    `register()`는 현재 디렉터리에서 위로 올라가며 찾은 `.env.phoenix` 파일에서 `PHOENIX_` 접두사가 붙은 설정도 자동으로 로드합니다(프로세스 환경 변수가 우선합니다). 사용하지 않으려면 `PHOENIX_DISCOVER_CONFIG=false`를 설정하세요. [환경 변수](../../sdk-api-reference.md#environment-variables)를 참고하세요.

```python
# Environment variables are picked up automatically
# export PHOENIX_COLLECTOR_ENDPOINT=https://your-phoenix.com:6006
# export PHOENIX_API_KEY=your-api-key

from phoenix.otel import register

tracer_provider = register()
```

### 엔드포인트 구성

코드에서 엔드포인트를 직접 구성할 수도 있습니다.

```python
from phoenix.otel import register

# HTTP endpoint (must include full path)
tracer_provider = register(endpoint="http://localhost:6006/v1/traces")

# gRPC endpoint
tracer_provider = register(endpoint="http://localhost:4317")

# Force a specific protocol
tracer_provider = register(endpoint="http://localhost:9999", protocol="grpc")

# HTTP to PHOENIX_COLLECTOR_ENDPOINT, when its gRPC port is not reachable
tracer_provider = register(protocol="http/protobuf")
```

!!! info

    `register`는 `endpoint` 인수를 주어진 그대로 사용합니다. HTTP라면 `/v1/traces` 경로를 포함하세요. gRPC라면 포트를 포함하세요. 기본값은 `4317`입니다.

### 프로토콜 선택

`register`, `TracerProvider`, `SimpleSpanProcessor`, `BatchSpanProcessor`는 작성된 엔드포인트를 보고 OTLP 전송 방식을 한 번 선택합니다.

[다이어그램: register가 수집기 엔드포인트에서 HTTP 또는 gRPC를 선택하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/otlp-protocol-selection.html?theme=light&layout=wide&v=8b7146a9de38569d)

일치하는 첫 번째 규칙이 적용됩니다.

1. `protocol`을 전달하면 SDK가 이를 사용합니다.
2. Phoenix Cloud URL은 HTTP를 사용합니다.
3. `/v1/traces`나 `/phoenix`처럼 경로가 있는 URL은 HTTP를 사용합니다. `PHOENIX_COLLECTOR_ENDPOINT`에서 온 값이라면 SDK는 경로를 유지하고 `/v1/traces`가 없으면 덧붙입니다. `endpoint` 인수는 주어진 그대로 사용합니다.
4. 경로가 없는 URL(`scheme://host[:port]`)은 gRPC를 사용합니다. `PHOENIX_COLLECTOR_ENDPOINT`에서 온 값이라면 SDK는 같은 호스트의 `PHOENIX_GRPC_PORT`(기본값 `4317`)로 보냅니다. `endpoint` 인수는 주어진 그대로 `host:port`로 사용합니다.

예를 들어 `PHOENIX_COLLECTOR_ENDPOINT`가 `http://localhost:6006`이면 SDK는 gRPC로 스팬을 `http://localhost:4317`에 보냅니다. `https://phoenix.example.com/phoenix`이면 HTTP로 스팬을 `https://phoenix.example.com/phoenix/v1/traces`에 보냅니다. `protocol="http/protobuf"`도 전달하면 `http://localhost:6006`은 `http://localhost:6006/v1/traces`가 됩니다.

예를 들어 리버스 프록시, 인그레스, 관리형 호스트 뒤에 있어 gRPC 포트에 접근할 수 없다면 `protocol="http/protobuf"`를 전달하세요.

### Register 옵션

| 매개변수 | 설명 |
|-----------|-------------|
| `project_name` | Phoenix 프로젝트 이름(또는 `PHOENIX_PROJECT` 환경 변수, 별칭 `PHOENIX_PROJECT_NAME`) |
| `endpoint` | 수집기 엔드포인트 URL |
| `protocol` | 전송 프로토콜: `"grpc"` 또는 `"http/protobuf"`. 엔드포인트에서 선택한 전송 방식을 재정의합니다. |
| `headers` | 요청의 사용자 지정 헤더 |
| `batch` | 스팬을 배치로 처리합니다(기본값: `False`) |
| `auto_instrument` | 지원되는 라이브러리를 자동으로 계측합니다 |

```python
from phoenix.otel import register

tracer_provider = register(
    project_name="my-app",
    headers={"Authorization": "Bearer TOKEN"},
    batch=True,
    auto_instrument=True,
)
```

---

!!! note

    `batch=True`이면 스팬은 내보내기 전에 대기열에서 기다립니다. 인터프리터가 정상적으로 종료될 때 트레이서 제공자가 `shutdown()`을 호출하여 대기 중인 스팬을 내보냅니다. `SIGTERM` 같은 시그널이 프로세스를 종료하거나 프로세스가 `os._exit()`를 호출하는 경우처럼 정상적으로 종료되지 않고 멈출 수 있다면, 멈추기 전에 `tracer_provider.shutdown()`이나 `tracer_provider.force_flush()`를 호출하세요. `batch=False`이면 각 스팬은 끝날 때 내보내집니다.

---

## 수동 계측 헬퍼

`phoenix.otel`은 OpenInference 컨텍스트 관리자와 시맨틱 컨벤션을 다시 내보내므로, 임포트 하나로 세션, 사용자, 메타데이터, 태그, 프롬프트 템플릿, 추적 억제 컨텍스트를 추가하고 OpenInference 스팬 어트리뷰트도 설정할 수 있습니다.

```python
from phoenix.otel import (
    # Context managers (usable as `with` blocks or decorators)
    suppress_tracing,
    using_attributes,
    using_metadata,
    using_prompt_template,
    using_session,
    using_tags,
    using_user,
    # OpenInference semantic conventions
    SpanAttributes,
    OpenInferenceSpanKindValues,
    OpenInferenceMimeTypeValues,
)

with using_session(session_id="abc-123"):
    # auto-instrumented spans inside this block inherit session.id
    ...
```

!!! info

    더 낮은 수준의 헬퍼(`get_llm_attributes`, `TraceConfig`, `Message`, `Image`, …)는 `openinference-instrumentation` 패키지에 있습니다.

수동 계측의 전체 과정은 [추적 헬퍼 사용하기](../../tracing/how-to-tracing/setup-tracing/instrument.md)를 참고하세요.

---

## 고급: OTel 기본 요소

세밀하게 제어하려면 Phoenix 래퍼를 OpenTelemetry 기본 요소의 드롭인 대체재로 사용하세요.

```python
from opentelemetry import trace as trace_api
from phoenix.otel import HTTPSpanExporter, TracerProvider, SimpleSpanProcessor

tracer_provider = TracerProvider()
span_exporter = HTTPSpanExporter(endpoint="http://localhost:6006/v1/traces")
span_processor = SimpleSpanProcessor(span_exporter=span_exporter)
tracer_provider.add_span_processor(span_processor)
trace_api.set_tracer_provider(tracer_provider)
```

이 래퍼는 적절한 `SpanExporter`를 자동으로 추론하도록 `endpoint` 인수를 받습니다.

??? note "추가 예제"

    **환경 변수 사용하기:**

    ```python
    # export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006

    from opentelemetry import trace as trace_api
    from phoenix.otel import TracerProvider

    tracer_provider = TracerProvider()
    trace_api.set_tracer_provider(tracer_provider)
    ```

    **사용자 지정 리소스:**

    ```python
    from opentelemetry import trace as trace_api
    from phoenix.otel import Resource, PROJECT_NAME, TracerProvider

    tracer_provider = TracerProvider(resource=Resource({PROJECT_NAME: "my-project"}))
    trace_api.set_tracer_provider(tracer_provider)
    ```

    **배치 처리:**

    ```python
    from opentelemetry import trace as trace_api
    from phoenix.otel import TracerProvider, BatchSpanProcessor

    tracer_provider = TracerProvider()
    tracer_provider.add_span_processor(BatchSpanProcessor())
    ```

    **사용자 지정 gRPC 엔드포인트:**

    ```python
    from opentelemetry import trace as trace_api
    from phoenix.otel import TracerProvider, BatchSpanProcessor, GRPCSpanExporter

    tracer_provider = TracerProvider()
    batch_processor = BatchSpanProcessor(
        span_exporter=GRPCSpanExporter(endpoint="http://custom-endpoint.com:6789")
    )
    tracer_provider.add_span_processor(batch_processor)
    ```

---

## 고급: TracerProvider 옵션

`register()`와 `TracerProvider`는 모두 사용자 지정 ID 생성기와 샘플링 같은 고급 기능을 위해 표준 OpenTelemetry `TracerProvider` 키워드 인수를 받습니다.

```python
from opentelemetry.sdk.extension.aws.trace import AwsXRayIdGenerator
from opentelemetry.sdk.trace.sampling import TraceIdRatioBased
from phoenix.otel import register

tracer_provider = register(
    project_name="my-app",
    id_generator=AwsXRayIdGenerator(),  # AWS X-Ray compatible IDs
    sampler=TraceIdRatioBased(0.1),     # Sample 10% of traces
)
```

---

## 레퍼런스 문서

- **[전체 API 레퍼런스](https://arize-phoenix.readthedocs.io/projects/otel/)**

    추적 설정, 데코레이터, OpenTelemetry 구성에 대한 전체 API 문서
