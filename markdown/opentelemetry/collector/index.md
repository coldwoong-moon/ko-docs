<!-- 원문: https://opentelemetry.io/docs/collector/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 컬렉터

![Jaeger, OTLP, Prometheus가 통합된 오픈텔레메트리 컬렉터 다이어그램](../../../opentelemetry/collector/img/otel-collector.svg)

## 소개 {#소개}

오픈텔레메트리 컬렉터는 텔레메트리 데이터를 수신, 처리하고 내보내는 방법에 대한 벤더 중립적인 구현을 제공한다. 컬렉터를 사용하면 여러 에이전트/컬렉터를 실행하고 운영하고 유지 관리할 필요가 없다. 향상된 확장성으로 동작하며, 오픈소스 관측 가능성 데이터 형식(예: Jaeger, Prometheus, Fluent Bit 등)을 하나 이상의 오픈소스 또는 상용 백엔드로 전송하는 것을 지원한다.

## 목표 {#목표}

- *사용성*: 합리적인 기본 구성을 갖추고, 널리 쓰이는 프로토콜을 지원하며, 별도 설정 없이 바로 실행되고 수집한다.
- *성능*: 다양한 부하와 구성에서 매우 안정적이고 성능이 뛰어나다.
- *관측 가능성*: 관측 가능한 서비스의 모범이다.
- *확장성*: 핵심 코드를 건드리지 않고 사용자 정의할 수 있다.
- *통합*: 단일 코드베이스로, 트레이스, 메트릭, 로그를 지원하며 에이전트나 컬렉터로 배포할 수 있다.

## 컬렉터를 사용해야 하는 경우 {#컬렉터를-사용해야-하는-경우}

대부분의 언어별 계측 라이브러리에는 널리 쓰이는 백엔드와 OTLP용 익스포터가 있다. 그렇다면 다음과 같은 의문이 들 수 있다.

> 각 서비스가 백엔드로 직접 데이터를 보내는 대신 컬렉터를 사용해 데이터를 보내야 하는 상황은 언제인가?

오픈텔레메트리를 시험해 보고 시작하는 단계에서는 데이터를 백엔드로 직접 보내는 것이 빠르게 가치를 얻는 좋은 방법이다. 또한 개발 환경이나 소규모 환경에서는 컬렉터 없이도 괜찮은 결과를 얻을 수 있다.

그러나 일반적으로는 서비스와 함께 컬렉터를 사용하는 것을 권장한다. 서비스가 데이터를 빠르게 넘길 수 있고, 재시도, 배치 처리, 암호화, 나아가 민감한 데이터 필터링 같은 추가 처리를 컬렉터가 맡을 수 있기 때문이다.

[컬렉터를 설정](quick-start.md)하는 것도 생각보다 쉽다. 각 언어의 기본 OTLP 익스포터는 로컬 컬렉터 엔드포인트를 가정하므로, 컬렉터를 실행하면 자동으로 텔레메트리를 수신하기 시작한다.

## 컬렉터 보안 {#컬렉터-보안}

모범 사례를 따라 컬렉터가 안전하게 [호스팅][hosted]되고 [구성][configured]되도록 한다.

## 상태 {#상태}

**컬렉터**의 상태는 [혼합][mixed]이다. 현재 핵심 컬렉터 컴포넌트의 [안정성 수준][stability levels]이 서로 다르기 때문이다.

**컬렉터 컴포넌트**는 성숙도 수준이 서로 다르다. 각 컴포넌트의 안정성은 해당 컴포넌트의 `README.md`에 문서화되어 있다. 사용할 수 있는 모든 컬렉터 컴포넌트의 목록은 [레지스트리][registry]에서 찾을 수 있다.

컬렉터 소프트웨어 아티팩트에 대한 지원은 해당 아티팩트의 대상 사용자에 따라 일정 기간 보장된다. 이 지원에는 최소한 치명적인 버그와 보안 문제의 수정이 포함된다. 자세한 내용은 [지원 정책](https://github.com/open-telemetry/opentelemetry-collector/blob/main/VERSIONING.md)을 참고한다.

## 배포판과 릴리스 {#releases}

[최신 릴리스][latest release]를 포함한 컬렉터 배포판과 릴리스에 대한 정보는 [배포판](distributions.md)을 참고한다.

[configured]: ../security/config-best-practices.md
[hosted]: ../security/hosting-best-practices.md
[latest release]: https://github.com/open-telemetry/opentelemetry-collector-releases/releases/latest
[mixed]: https://opentelemetry.io/docs/specs/otel/document-status/#mixed
[registry]: https://opentelemetry.io/ecosystem/registry/?language=collector
[stability levels]: https://github.com/open-telemetry/opentelemetry-collector#stability-levels
