<!-- 원문: https://opentelemetry.io/docs/languages/rust/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Rust

오픈텔레메트리(OpenTelemetry) Rust 문서에 온 것을 환영한다. 이 절에서는
오픈텔레메트리 API와 SDK를 사용하여 Rust에서 메트릭, 로그, 트레이스 등의
텔레메트리 데이터를 생성하고 수집하는 방법을 소개한다.

이 페이지들은 오픈텔레메트리 Rust를 시작하고 현재 기능과 상태를 이해하는
데 도움을 주기 위한 것이다.

## 상태와 릴리스 {#status-and-releases}

오픈텔레메트리 Rust의 주요 기능 컴포넌트의 현재 상태는 다음과 같다.

| 트레이스            | 메트릭               | 로그              |
| ------------------- | -------------------- | ----------------- |
| [베타](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#beta) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |

[최신 릴리스][latest release]를 포함한 릴리스 정보는 [릴리스][Releases]를
참고한다. 

[latest release]: https://github.com/open-telemetry/opentelemetry-rust/releases/latest
[Releases]: https://github.com/open-telemetry/opentelemetry-rust/releases

## 크레이트 {#크레이트}

OpenTelemetry for Rust는 다음 크레이트를 게시한다.

- [`opentelemetry`](https://crates.io/crates/opentelemetry)
- [`opentelemetry-api`](https://crates.io/crates/opentelemetry-api)
- [`opentelemetry-sdk`](https://crates.io/crates/opentelemetry-sdk)
- [`opentelemetry-aws`](https://crates.io/crates/opentelemetry-aws)
- [`opentelemetry-contrib`](https://crates.io/crates/opentelemetry-contrib)
- [`opentelemetry-datadog`](https://crates.io/crates/opentelemetry-datadog)
- [`opentelemetry-dynatrace`](https://crates.io/crates/opentelemetry-dynatrace)
- [`opentelemetry-http`](https://crates.io/crates/opentelemetry-http)
- [`opentelemetry-jaeger`](https://crates.io/crates/opentelemetry-jaeger)
- [`opentelemetry-otlp`](https://crates.io/crates/opentelemetry-otlp)
- [`opentelemetry-prometheus`](https://crates.io/crates/opentelemetry-prometheus)
- [`opentelemetry-semantic-conventions`](https://crates.io/crates/opentelemetry-semantic-conventions)
- [`opentelemetry-stackdriver`](https://crates.io/crates/opentelemetry-stackdriver)
- [`opentelemetry-zipkin`](https://crates.io/crates/opentelemetry-zipkin)

## 더 읽을거리 {#더-읽을거리}

- [크레이트 개요](https://github.com/open-telemetry/opentelemetry-rust#overview-of-crates)
