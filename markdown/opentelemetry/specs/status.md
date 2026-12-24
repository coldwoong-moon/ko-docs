<!-- 원문: https://opentelemetry.io/docs/specs/status/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 명세 상태 요약

오픈텔레메트리는 시그널 단위로 개발된다. 트레이싱, 메트릭, 배기지, 로깅이 시그널의 예이다. 시그널은 분산 시스템 전반에서 데이터를 연관 짓는 공유 메커니즘인 컨텍스트 전파 위에 구축된다.

각 시그널은 네 가지 [핵심 컴포넌트](../concepts/components.md)로 구성된다.

- API
- SDK
- [오픈텔레메트리 프로토콜](https://opentelemetry.io/docs/specs/otlp/)(OTLP)
- [컬렉터](../collector/index.md)

시그널에는 플러그인과 계측으로 이루어진 생태계인 contrib 컴포넌트도 있다. 모든 계측은 동일한 시맨틱 컨벤션을 공유하므로, HTTP 요청 같은 일반적인 작업을 관측할 때 동일한 데이터를 생성하게 된다.

시그널과 컴포넌트에 대해 더 알아보려면 OTel 명세의 [개요](https://opentelemetry.io/docs/specs/otel/overview/)를 참고한다.

## 컴포넌트 수명 주기 {#컴포넌트-수명-주기}

컴포넌트는 초안(Draft), 실험적(Experimental), 안정(Stable), 사용 중단(Deprecated), 제거(Removed)의 개발 수명 주기를 따른다.

- **초안** 컴포넌트는 설계 중이며 아직 명세에 추가되지 않았다.
- **실험적** 컴포넌트는 릴리스되어 베타 테스트에 사용할 수 있다.
- **안정** 컴포넌트는 하위 호환되며 장기 지원 대상이다.
- **사용 중단** 컴포넌트는 안정적이지만 결국 제거될 수 있다.

수명 주기와 장기 지원에 대한 전체 정의는 [버전 관리와 안정성](https://opentelemetry.io/docs/specs/otel/versioning-and-stability/)을 참고한다.

## 현재 상태 {#현재-상태}

다음은 현재 사용할 수 있는 시그널에 대한 개략적인 상태 보고이다. 오픈텔레메트리 클라이언트는 공유 명세를 준수하지만 서로 독립적으로 개발된다는 점에 유의한다.

각 클라이언트의 현재 상태는 해당 [GitHub 저장소](https://github.com/open-telemetry)의 README에서 확인하는 것을 권장한다. 특정 기능에 대한 클라이언트 지원은 [명세 준수 표](https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md)에서 확인할 수 있다.

다음 각 섹션에서 **컬렉터** 상태는 **프로토콜** 상태와 같다는 점에 유의한다.

### 트레이싱 {#트레이싱}

- [명세][tracing]
- **[API](https://opentelemetry.io/docs/specs/otel/trace/api/):** 안정
- **[SDK](https://opentelemetry.io/docs/specs/otel/trace/sdk/):** 안정
- **[프로토콜](https://opentelemetry.io/docs/specs/otlp/):** 안정
- 참고:
    - 트레이싱 명세는 이제 완전히 안정화되었으며 장기 지원 대상이다.
    - 트레이싱 명세는 여전히 확장할 수 있지만, 하위 호환되는 방식으로만 가능하다.
    - 오픈텔레메트리 클라이언트는 트레이싱 구현이 완료되면 v1.0으로 버전이 지정된다.

### 메트릭 {#메트릭}

- [명세][metrics]
- **[API](https://opentelemetry.io/docs/specs/otel/metrics/api/):** 안정
- **[SDK](https://opentelemetry.io/docs/specs/otel/metrics/sdk/):** 혼합
- **[프로토콜](https://opentelemetry.io/docs/specs/otlp/):** 안정
- 참고:
    - 오픈텔레메트리 메트릭은 현재 활발히 개발 중이다.
    - 데이터 모델은 안정화되었으며 OTLP 프로토콜의 일부로 릴리스되었다.
    - 메트릭 파이프라인에 대한 실험적 지원을 컬렉터에서 사용할 수 있다.
    - 컬렉터의 Prometheus 지원은 Prometheus 커뮤니티와 협력하여 개발 중이다.

### 배기지 {#배기지}

- [명세][baggage]
- **[API](https://opentelemetry.io/docs/specs/otel/baggage/api/):** 안정
- **SDK:** 안정
- **프로토콜:** 해당 없음
- 참고:
    - 오픈텔레메트리 배기지는 이제 완전히 안정화되었다.
    - 배기지는 관측 가능성 도구가 아니라, 다운스트림 서비스가 접근할 수 있도록 임의의 키와 값을 트랜잭션에 첨부하는 시스템이다. 따라서 배기지에는 OTLP나 컬렉터 컴포넌트가 없다.

### 로깅 {#로깅}

- [명세][logging]
- **[브리지 API](https://opentelemetry.io/docs/specs/otel/logs/api/):** 안정
- **[SDK](https://opentelemetry.io/docs/specs/otel/logs/sdk/):** 안정
- **[프로토콜](https://opentelemetry.io/docs/specs/otlp/):** 안정
- 참고:
    - [로그 데이터 모델][logs data model]은 오픈텔레메트리 프로토콜의 일부로 릴리스되었다.
    - Stanza가 오픈텔레메트리 프로젝트에 기증된 덕분에 여러 데이터 형식에 대한 로그 처리가 컬렉터에 추가되었다.
    - 오픈텔레메트리 Log Bridge API를 사용하면 기존 로그 프레임워크의 로그를 오픈텔레메트리로 연결하는 어펜더를 작성할 수 있다. Logs Bridge API는 최종 사용자가 직접 호출하도록 만들어진 것이 아니다. 로그 어펜더는 여러 언어에서 개발 중이다.
    - 오픈텔레메트리 로그 SDK는 Log Bridge API의 표준 구현이다. 애플리케이션은 로그를 처리하고 내보내는 방법(예: OTLP 사용)을 나타내도록 SDK를 구성한다.
    - 오픈텔레메트리 Log Bridge API에는 [이벤트 시맨틱 컨벤션][event semantic conventions]을 준수하는 로그 레코드 방출에 대한 실험적 지원이 포함되어 있다.

### 프로파일 {#프로파일}

- [명세][profiles]
- **[프로토콜](https://opentelemetry.io/docs/specs/otlp/):** 개발 중

[baggage]: https://opentelemetry.io/docs/specs/otel/baggage/
[event semantic conventions]: https://opentelemetry.io/docs/specs/semconv/general/events/
[logging]: https://opentelemetry.io/docs/specs/otel/logs/
[logs data model]: https://opentelemetry.io/docs/specs/otel/logs/data-model/
[metrics]: https://opentelemetry.io/docs/specs/otel/metrics/
[profiles]: https://opentelemetry.io/docs/specs/otel/profiles/
[tracing]: https://opentelemetry.io/docs/specs/otel/trace/
