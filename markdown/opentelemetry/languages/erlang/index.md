<!-- 원문: https://opentelemetry.io/docs/languages/erlang/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Erlang/Elixir

오픈텔레메트리(OpenTelemetry) Erlang/Elixir 문서에 온 것을 환영한다. 이 절에서는
오픈텔레메트리 API와 SDK를 사용하여 Erlang/Elixir에서 메트릭, 로그, 트레이스 등의
텔레메트리 데이터를 생성하고 수집하는 방법을 소개한다.

이 페이지들은 오픈텔레메트리 Erlang/Elixir를 시작하고 현재 기능과 상태를 이해하는
데 도움을 주기 위한 것이다.

## 상태와 릴리스 {#status-and-releases}

오픈텔레메트리 Erlang/Elixir의 주요 기능 컴포넌트의 현재 상태는 다음과 같다.

| 트레이스            | 메트릭               | 로그              |
| ------------------- | -------------------- | ----------------- |
| [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |

[최신 릴리스][latest release]를 포함한 릴리스 정보는 [릴리스][Releases]를
참고한다. 

[latest release]: https://github.com/open-telemetry/opentelemetry-erlang/releases/latest
[Releases]: https://github.com/open-telemetry/opentelemetry-erlang/releases

API, SDK, OTLP 익스포터 패키지는 [`hex.pm`](https://hex.pm)에 [`opentelemetry_api`](https://hex.pm/packages/opentelemetry_api), [`opentelemetry`](https://hex.pm/packages/opentelemetry), [`opentelemetry_exporter`](https://hex.pm/packages/opentelemetry_exporter)로 게시된다.

## 버전 지원 {#버전-지원}

OpenTelemetry Erlang은 Erlang 23 이상과 Elixir 1.13 이상을 지원한다.

## 저장소 {#저장소}

- [opentelemetry-erlang](https://github.com/open-telemetry/opentelemetry-erlang): API, SDK, OTLP 익스포터가 들어 있는 메인 저장소.
- [opentelemetry-erlang-contrib](https://github.com/open-telemetry/opentelemetry-erlang-contrib): [Phoenix](https://www.phoenixframework.org/)와 [Ecto](https://hexdocs.pm/ecto/Ecto.html) 같은 Erlang/Elixir 프로젝트를 위한 유용한 라이브러리와 계측 라이브러리.
