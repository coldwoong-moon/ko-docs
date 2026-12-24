<!-- 원문: https://opentelemetry.io/docs/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 문서

오픈텔레메트리(OpenTelemetry)는 OTel이라고도 불리며, 벤더 중립적인 오픈소스
[옵저버빌리티(observability)](concepts/observability-primer.md#what-is-observability)
프레임워크이다. [트레이스](concepts/signals/traces.md),
[메트릭](concepts/signals/metrics.md), [로그](concepts/signals/logs.md)와 같은
텔레메트리 데이터를 계측(instrument)하고 생성, 수집, 내보내기(export)하는 데
사용된다.

오픈텔레메트리는 업계 표준으로서
[90개 이상의 옵저버빌리티 벤더가 지원](https://opentelemetry.io/ecosystem/vendors/)하며, 여러
[라이브러리, 서비스, 애플리케이션에 통합](https://opentelemetry.io/ecosystem/integrations/)되어 있고,
[수많은 최종 사용자가 도입](https://opentelemetry.io/ecosystem/adopters/)하고 있다.

![오픈텔레메트리 참조 아키텍처](../../opentelemetry/img/otel-diagram.svg)
