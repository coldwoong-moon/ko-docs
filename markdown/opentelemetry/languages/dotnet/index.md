<!-- 원문: https://opentelemetry.io/docs/languages/dotnet/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# .NET

오픈텔레메트리(OpenTelemetry) .NET 문서에 온 것을 환영한다. 이 절에서는
오픈텔레메트리 API와 SDK를 사용하여 .NET에서 메트릭, 로그, 트레이스 등의
텔레메트리 데이터를 생성하고 수집하는 방법을 소개한다.

이 페이지들은 오픈텔레메트리 .NET를 시작하고 현재 기능과 상태를 이해하는
데 도움을 주기 위한 것이다.

## 상태와 릴리스 {#status-and-releases}

오픈텔레메트리 .NET의 주요 기능 컴포넌트의 현재 상태는 다음과 같다.

| 트레이스            | 메트릭               | 로그              |
| ------------------- | -------------------- | ----------------- |
| [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |

[최신 릴리스][latest release]를 포함한 릴리스 정보는 [릴리스][Releases]를
참고한다. 

[latest release]: https://github.com/open-telemetry/opentelemetry-dotnet/releases/latest
[Releases]: https://github.com/open-telemetry/opentelemetry-dotnet/releases

## 버전 지원 {#버전-지원}

OpenTelemetry for .NET은 .NET Framework 3.5 SP1을 제외하고 공식적으로 지원되는 모든 버전의 [.NET](https://dotnet.microsoft.com/download/dotnet)과 [.NET Framework](https://dotnet.microsoft.com/download/dotnet-framework)를 지원한다.

## 시그널 {#시그널}

OpenTelemetry .NET은 다음 시그널을 지원한다.

- [트레이스](https://opentelemetry.io/docs/languages/dotnet/traces): .NET 애플리케이션에서 분산 트레이스를 수집하는 방법을 알아본다.
- [메트릭](https://opentelemetry.io/docs/languages/dotnet/metrics): .NET 애플리케이션에서 메트릭을 수집하는 방법을 알아본다.
- [로그](https://opentelemetry.io/docs/languages/dotnet/logs): .NET 애플리케이션에서 로그를 수집하는 방법을 알아본다.

## 저장소 {#저장소}

OpenTelemetry .NET은 다음 저장소로 구성된다.

- [OpenTelemetry .NET](https://github.com/open-telemetry/opentelemetry-dotnet)
- [OpenTelemetry .NET Contrib](https://github.com/open-telemetry/opentelemetry-dotnet-contrib)
- [OpenTelemetry .NET 자동 계측](https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation)
