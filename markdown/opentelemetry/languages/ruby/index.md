<!-- 원문: https://opentelemetry.io/docs/languages/ruby/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Ruby

오픈텔레메트리(OpenTelemetry) Ruby 문서에 온 것을 환영한다. 이 절에서는
오픈텔레메트리 API와 SDK를 사용하여 Ruby에서 메트릭, 로그, 트레이스 등의
텔레메트리 데이터를 생성하고 수집하는 방법을 소개한다.

이 페이지들은 오픈텔레메트리 Ruby를 시작하고 현재 기능과 상태를 이해하는
데 도움을 주기 위한 것이다.

## 상태와 릴리스 {#status-and-releases}

오픈텔레메트리 Ruby의 주요 기능 컴포넌트의 현재 상태는 다음과 같다.

| 트레이스            | 메트릭               | 로그              |
| ------------------- | -------------------- | ----------------- |
| [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |

[최신 릴리스][latest release]를 포함한 릴리스 정보는 [릴리스][Releases]를
참고한다. 

[latest release]: https://github.com/open-telemetry/opentelemetry-ruby/releases/latest
[Releases]: https://github.com/open-telemetry/opentelemetry-ruby/releases

## 누가 OpenTelemetry Ruby를 사용하는가? {#whos-using-opentelemetry-ruby}

OpenTelemetry Ruby는 다음을 비롯한 여러 조직에서 사용하고 있다.

- [Dropbox DocSend](https://www.docsend.com/)
- [Fulcrum](https://www.fulcrumapp.com/)
- [GitHub](https://github.com)
- [Heroku](https://heroku.com)
- [Puppet](https://puppet.com/)
- [Shopify](https://www.shopify.com/)
- [TableCheck](https://www.tablecheck.com/)
- [Uplight](https://uplight.com/)

전체 목록과 조직을 추가하는 방법은 [도입 조직](https://opentelemetry.io/ecosystem/adopters/)을 참고한다.

## 저장소 {#저장소}

- [OpenTelemetry for Ruby 저장소][repo]

[repo]: https://github.com/open-telemetry/opentelemetry-ruby
