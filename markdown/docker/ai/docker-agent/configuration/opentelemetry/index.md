<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/opentelemetry/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenTelemetry 추적

_Docker Agent는 에이전트 실행의 OpenTelemetry 트레이스를 모든 OTLP/HTTP 백엔드로 내보낼 수 있습니다. 이는 [제품 분석 텔레메트리](../telemetry/index.md)와는 별개이며 `--otel` 플래그로 사용을 선택해야 합니다._

활성화하면 Docker Agent는 [OpenTelemetry 시맨틱 규칙](https://opentelemetry.io/docs/specs/semconv/gen-ai/)에 따라 OpenTelemetry GenAI(`gen_ai.*`)와 MCP(`mcp.*`) 스팬을 내보냅니다. 스팬은 에이전트 턴, 모델 호출(토큰 사용량과 비용 어트리뷰트 포함), 도구 호출, MCP 클라이언트/서버 활동, 하위 에이전트 핸드오프, 공급자 폴백을 포괄합니다. W3C `traceparent` 컨텍스트가 전파되므로 전체 실행이 하나의 연결된 트레이스 트리로 렌더링됩니다.

## 활성화하기

```bash
docker agent run agent.yaml --otel
```

익스포터 엔드포인트를 구성하지 않으면 스팬은 로컬에서 아무 동작도 하지 않는 no-op으로 기록됩니다. 스팬을 어딘가로 보내려면 아래에 설명된 표준 OTLP 환경 변수를 설정하세요.

## 구성

Docker Agent는 다음 표준 OTLP 환경 변수를 읽습니다.

| 변수 | 용도 |
| --- | --- |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | 기본 OTLP/HTTP 엔드포인트입니다. 신호 하위 경로(`/v1/traces`, `/v1/metrics`, `/v1/logs`)가 자동으로 덧붙습니다. |
| `OTEL_EXPORTER_OTLP_HEADERS` | 모든 내보내기 요청과 함께 보내는 쉼표로 구분된 `key=value` 헤더입니다(예: `Authorization` 헤더). |
| `OTEL_RESOURCE_ATTRIBUTES` | 모든 스팬에 병합되는 추가 리소스 어트리뷰트입니다. |
| `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` | 프롬프트와 응답 메시지 내용을 스팬 어트리뷰트로 캡처하려면 `true`로 설정합니다. 기본적으로 꺼져 있습니다. |

!!! note "Note"

    **전체 신호 URL이 아닌 기본 엔드포인트**

    `OTEL_EXPORTER_OTLP_ENDPOINT`를 **기본** 엔드포인트(예: `https://cloud.langfuse.com/api/public/otel`)로 설정하세요. Docker Agent가 `/v1/traces`를 덧붙여 주며, 이는 Langfuse와 LangSmith가 문서화한 값과 일치합니다. `host:port`만 지정해도 되며, 이 경우 `https://`(localhost의 경우 `http://`)가 붙습니다.

!!! warning "Warning"

    **메시지 내용에 민감한 데이터가 포함될 수 있음**

    대화 기록에는 PII, 시크릿, 내부 문서가 흔히 포함되므로 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT`는 기본적으로 꺼져 있습니다. 해당 내용을 내보내도 되는 백엔드와 환경에서만 활성화하세요.

## 백엔드

지원되는 프로토콜은 HTTP 기반 OTLP(`http/protobuf`)입니다. gRPC 엔드포인트는 현재 지원되지 않습니다.

### Langfuse

[Langfuse](https://langfuse.com)는 OTLP 엔드포인트를 제공하며, 프로젝트의 공개 키와 비밀 키로 만든 HTTP Basic 인증을 사용합니다.

```bash
# Base64 of "public_key:secret_key"
LANGFUSE_AUTH=$(echo -n "pk-lf-...:sk-lf-..." | base64)

export OTEL_EXPORTER_OTLP_ENDPOINT="https://cloud.langfuse.com/api/public/otel"
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Basic ${LANGFUSE_AUTH}"

docker agent run agent.yaml --otel
```

리전별 호스트와 자체 호스팅 호스트는 같은 `/api/public/otel` 기본 경로를 사용합니다.

| 리전 | 엔드포인트 |
| --- | --- |
| EU | `https://cloud.langfuse.com/api/public/otel` |
| US | `https://us.cloud.langfuse.com/api/public/otel` |
| 자체 호스팅(>= v3.22.0) | `http://localhost:3000/api/public/otel` |

### LangSmith

[LangSmith](https://docs.langchain.com/langsmith/trace-with-opentelemetry)는 `x-api-key` 헤더(`Basic`/`Bearer` 접두사 없는 원본 API 키)로 인증합니다. 선택적인 `Langsmith-Project` 헤더는 트레이스를 이름이 지정된 프로젝트로 라우팅합니다.

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="https://api.smith.langchain.com/otel"
export OTEL_EXPORTER_OTLP_HEADERS="x-api-key=<your-api-key>,Langsmith-Project=<project>"

docker agent run agent.yaml --otel
```

### OpenTelemetry Collector

모든 OTLP/HTTP 컬렉터(OpenTelemetry Collector, Grafana Alloy, Jaeger 등)는 기본 엔드포인트를 가리키도록 설정하면 동작합니다.

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4318"
docker agent run agent.yaml --otel
```

!!! note "Note"

    **Langfuse와 LangSmith는 트레이스만 수집함**

    두 백엔드 모두 트레이스 신호만 받습니다. Docker Agent는 메트릭과 로그 익스포터도 같은 엔드포인트에 연결하므로, 트레이스 전용 백엔드에서는 이들의 주기적인 내보내기가 `404`를 반환합니다. 트레이스에는 해가 없지만 디버그 로그에 나타납니다. 메트릭과 로그도 필요하면 모든 신호를 지원하는 OTLP 컬렉터를 엔드포인트로 지정하세요.

## 스키마 URL

트레이스, 메트릭, 로그 등 모든 OTLP 내보내기에는 리소스 어트리뷰트가 따르는 [시맨틱 규칙](https://opentelemetry.io/docs/specs/semconv/) 버전을 선언하는 리소스 `schema_url`이 포함됩니다. Docker Agent는 다음을 내보냅니다.

```text
https://opentelemetry.io/schemas/1.43.0
```

이 URL은 게시된 [1.43.0 스키마](https://opentelemetry.io/schemas/1.43.0)로 연결되며 데이터가 생성될 때 따른 규칙을 식별합니다. Docker Agent는 자체 트레이서, 미터, 로거 스코프에 스키마 URL을 설정하지 않으므로 이들의 계측 스코프 `schema_url` 필드는 비어 있습니다. 번들된 계측은 이를 설정할 수 있습니다. ADK 트레이서(`gcp.vertex.agent`, A2A를 제공할 때 활성화)는 자신의 스코프에 `1.36.0`을 선언합니다. 비어 있지 않은 스코프 `schema_url`은 해당 스코프의 데이터에만 적용되며 리소스 `schema_url`과는 독립적입니다.

대부분의 사용자에게 이는 그대로 통과하는 메타데이터입니다. OTLP를 수집하거나 전달하는 컬렉터와 백엔드는 버전이 올라가도 변경할 필요가 없습니다. 스키마를 인식하는 사용자는 이 URL을 사용해 규칙 버전 간에 텔레메트리를 변환할 수 있습니다.

!!! note "Note"

    **스키마를 검증하거나 변환하는 파이프라인**

    파이프라인이 스키마 URL을 허용 목록과 대조하거나 번들된 스키마 정의로 텔레메트리를 변환한다면(예: Collector의 스키마 프로세서), Docker Agent를 업그레이드할 때 지원 버전에 `1.43.0`을 추가하세요. OTel SDK 1.45로 마이그레이션하기 전에는 Docker Agent가 `https://opentelemetry.io/schemas/1.41.0`을 내보냈습니다. `1.41.0`에서 `1.43.0`으로 이동할 때 Docker Agent 텔레메트리에 적용되는 게시된 스키마 변환은 없습니다. `1.42.0` 스키마의 유일한 변환은 Docker Agent가 내보내지 않는 `v8js` 메트릭의 이름을 바꾸는 것이고, `1.43.0`에는 변환이 없습니다.

## 로컬에서 트레이스 검사하기

백엔드를 구축하지 않고 텔레메트리 활동을 디버그 로그(기본값은 `~/.cagent/cagent.debug.log`)에 출력하려면 `--debug`를 사용하세요.

```bash
docker agent run agent.yaml --otel --debug
```
