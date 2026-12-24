<!-- 원문: https://opentelemetry.io/docs/compatibility/migration/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 마이그레이션

## OpenTracing과 OpenCensus {#opentracing과-opencensus}

오픈텔레메트리는 OpenTracing과 OpenCensus의 병합으로 만들어졌다. 처음부터 오픈텔레메트리는 [OpenTracing과 OpenCensus 모두의 다음 주요 버전][to be the next major version of both OpenTracing and OpenCensus]으로 여겨졌다. 그렇기 때문에 오픈텔레메트리 프로젝트의 [핵심 목표][key goals] 중 하나는 두 프로젝트와의 하위 호환성과 기존 사용자를 위한 마이그레이션 방안을 제공하는 것이다.

이 프로젝트 중 하나를 사용하고 있었다면 [OpenTracing](opentracing.md)과 [OpenCensus](https://opentelemetry.io/blog/2023/sunsetting-opencensus/#how-to-migrate-to-opentelemetry)의 마이그레이션 안내를 따를 수 있다.

## Jaeger 클라이언트 {#jaeger-클라이언트}

[Jaeger 커뮤니티](https://www.jaegertracing.io/)는 자체 클라이언트 라이브러리를 사용 중단했으며, 오픈텔레메트리 API, SDK, 계측으로 [마이그레이션](https://www.jaegertracing.io/docs/latest/migration/)할 것을 권장한다.

Jaeger 백엔드는 v1.35부터 오픈텔레메트리 프로토콜(OTLP)을 사용하여 트레이스 데이터를 수신할 수 있다. 오픈텔레메트리 SDK와 컬렉터를 Jaeger 익스포터에서 OTLP 익스포터로 마이그레이션할 수 있다.

[to be the next major version of both OpenTracing and OpenCensus]: https://www.cncf.io/blog/2019/05/21/a-brief-history-of-opentelemetry-so-far/
[key goals]: https://medium.com/opentracing/merging-opentracing-and-opencensus-f0fe9c7ca6f0
