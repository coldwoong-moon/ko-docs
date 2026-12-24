<!-- 원문: https://opentelemetry.io/docs/languages/js/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# JavaScript

오픈텔레메트리(OpenTelemetry) JavaScript 문서에 온 것을 환영한다. 이 절에서는
오픈텔레메트리 API와 SDK를 사용하여 JavaScript에서 메트릭, 로그, 트레이스 등의
텔레메트리 데이터를 생성하고 수집하는 방법을 소개한다.

이 페이지들은 오픈텔레메트리 JavaScript를 시작하고 현재 기능과 상태를 이해하는
데 도움을 주기 위한 것이다.

## 상태와 릴리스 {#status-and-releases}

오픈텔레메트리 JavaScript의 주요 기능 컴포넌트의 현재 상태는 다음과 같다.

| 트레이스            | 메트릭               | 로그              |
| ------------------- | -------------------- | ----------------- |
| [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |

[최신 릴리스][latest release]를 포함한 릴리스 정보는 [릴리스][Releases]를
참고한다. 

[latest release]: https://github.com/open-telemetry/opentelemetry-js/releases/latest
[Releases]: https://github.com/open-telemetry/opentelemetry-js/releases

!!! warning

    브라우저용 클라이언트 계측은 **실험적**이며 대부분 **명세가 정해지지 않았다**. 돕고 싶다면 [Browser SIG][]에 연락한다.


[Browser SIG]: https://github.com/open-telemetry/opentelemetry-browser

## 버전 지원 {#버전-지원}

OpenTelemetry JavaScript는 Node.js의 모든 활성(active) 또는 유지 관리(maintenance) LTS 버전을 지원한다. 이전 버전의 Node.js도 작동할 수 있지만, 오픈텔레메트리에서 테스트하지는 않는다.

OpenTelemetry JavaScript에는 공식적으로 지원하는 브라우저 목록이 없다. 현재 지원되는 주요 브라우저 버전에서 작동하는 것을 목표로 한다.

OpenTelemetry JavaScript는 TypeScript에 대해 지원 기간을 2년으로 정한 DefinitelyTyped의 지원 정책을 따른다. 2년이 넘은 TypeScript 버전에 대한 지원은 OpenTelemetry JavaScript의 마이너 릴리스에서 중단된다.

런타임 지원에 대한 자세한 내용은 [이 개요](https://github.com/open-telemetry/opentelemetry-js#supported-runtimes)를 참고한다.

## 저장소 {#저장소}

OpenTelemetry JavaScript는 다음 저장소로 구성된다.

- [opentelemetry-js](https://github.com/open-telemetry/opentelemetry-js), 핵심 배포판 API와 SDK가 들어 있는 핵심 저장소.
- [opentelemetry-js-contrib](https://github.com/open-telemetry/opentelemetry-js-contrib), API와 SDK의 핵심 배포판에 속하지 않는 기여물.

## 도움말 또는 피드백 {#도움말-또는-피드백}

OpenTelemetry JavaScript에 대해 질문이 있으면 [GitHub Discussions](https://github.com/open-telemetry/opentelemetry-js/discussions)나 [CNCF Slack](https://slack.cncf.io/)의 `#otel-js` 채널을 통해 문의한다.

OpenTelemetry JavaScript에 기여하고 싶다면 [기여 지침](https://github.com/open-telemetry/opentelemetry-js/blob/main/CONTRIBUTING.md)을 참고한다.
