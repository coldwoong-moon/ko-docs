<!-- 원문: https://arize.com/docs/phoenix/tracing/concepts-tracing/how-tracing-works | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 추적의 동작 방식

애플리케이션은 작업마다 스팬을 만들고, 스팬이 끝나면 각 스팬을 OTLP로 Phoenix 서버에 내보냅니다.

[다이어그램: 스팬이 OTLP를 통해 앱에서 Phoenix로 이동하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/otlp-export.html?theme=light&layout=wide&v=65b38a266508a06e)

스팬은 작업이 실행되는 동안 열려 있습니다. 상위 스팬은 하위 스팬보다 나중에 끝나므로 Phoenix는 보통 루트 스팬보다 하위 스팬을 먼저 받습니다.

## 계측

애플리케이션이 트레이스를 내보내려면 계측되어 있어야 합니다. 자동으로, 수동으로, 또는 두 방법을 모두 사용해 계측할 수 있습니다.

자동 계측은 시작할 때 추가하는 플러그인인 계측기를 사용합니다. 계측기는 사용하는 라이브러리에 대한 스팬을 만듭니다. [OpenInference](https://github.com/Arize-ai/openinference) 계측기는 주요 LLM 프레임워크와 SDK를 지원합니다. 전체 목록은 [통합](../../integrations.md)을 참고하세요.

## 내보내기

내보내기(exporter)는 계측이 만든 스팬을 수집기로 보냅니다. Phoenix OTel 패키지의 `register()`가 내보내기를 대신 설정합니다.

## 수집기

Phoenix 서버는 수집기이자 UI입니다. 예를 들어 `phoenix serve`나 컨테이너로 Phoenix를 실행하면, Phoenix는 자신에게 내보내는 모든 애플리케이션에서 스팬을 받습니다.

## OpenTelemetry Protocol

OpenTelemetry Protocol(줄여서 OTLP)은 트레이스가 애플리케이션에서 Phoenix 수집기로 전달되는 수단입니다. Phoenix는 HTTP 기반 OTLP와 gRPC 기반 OTLP를 지원합니다. 기본적으로 Phoenix는 포트 6006의 `/v1/traces`에서 HTTP 기반 OTLP를, 포트 4317에서 gRPC 기반 OTLP를 받습니다.

## 다음 단계

- [에이전트 계측하기](../how-to-tracing/setup-tracing.md): 애플리케이션에 추적을 설정합니다.
- [스팬 종류](otel-openinference/span-kinds.md): Phoenix가 각 스팬 종류에서 기대하는 어트리뷰트입니다.
