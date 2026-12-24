<!-- 원문: https://opentelemetry.io/docs/compatibility/prometheus/otlp-metrics-export/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Prometheus로 OTLP 메트릭 내보내기

## 소개 {#소개}

Prometheus는 풀(pull) 기반 모니터링을 위해 설계되고 최적화되었으며, 이 방식에서는 대상을 검색하고 정기적인 간격으로 메트릭 엔드포인트를 스크레이핑한다. 이 모델은 아키텍처의 핵심으로, 서비스 디스커버리와 일관된 대상 기반 수집 같은 기능을 뒷받침한다.

오픈텔레메트리의 도입이 늘어남에 따라 Prometheus의 최신 버전에는 OTLP를 통해 푸시(push) 기반 메트릭을 수신하는 기능이 도입되었다. 이 구성에서 오픈텔레메트리 SDK는 HTTP 기반 OTLP로 메트릭을 내보내고, Prometheus는 메트릭을 스크레이핑하는 대신 OTLP 리시버 역할을 한다. 이 접근 방식은 비교적 단순한 구성, 실험 또는 로컬 개발 환경에서 사용할 수 있다. 하지만 오픈텔레메트리를 사용하는 프로덕션 배포에서는 [오픈텔레메트리 컬렉터](../../collector/index.md#when-to-use-a-collector)를 중개자로 사용할 것을 강력히 권장한다.

이 가이드는 오픈텔레메트리 SDK에서 Prometheus OTLP 엔드포인트로 OTLP 메트릭을 직접 내보내도록 구성하는 방법을 설명한다. 필요한 환경 변수, 익스포터 구성, 그리고 서비스 식별, 내보내기 간격, 운영상의 장단점 같은 주요 고려 사항을 다룬다.

## 사전 요구 사항 {#사전-요구-사항}

시작하기 전에 다음 요구 사항이 충족되었는지 확인한다.

- Prometheus를 설정한다. [이 Prometheus 가이드의 prometheus.yml 구성 예시](https://prometheus.io/docs/guides/opentelemetry/#configuring-prometheus)를 따른다.
- [OTLP 리시버를 활성화한다](https://prometheus.io/docs/guides/opentelemetry/#enable-the-otlp-receiver)

Prometheus를 설정했다면 이제 애플리케이션이 OTLP 수집 엔드포인트로 메트릭을 직접 보내도록 구성할 수 있다.

### 환경 변수 사용 {#환경-변수-사용}

[표준 환경 변수](../../languages/sdk-configuration/index.md)로 오픈텔레메트리 SDK와 계측 라이브러리를 구성할 수 있다. 애플리케이션을 시작하기 전에 환경 변수를 설정한다. localhost의 Prometheus 서버로 오픈텔레메트리 메트릭을 보내려면 다음 오픈텔레메트리 변수가 필요하다.

```bash
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_METRICS_ENDPOINT=http://localhost:9090/api/v1/otlp
```

Prometheus를 사용할 때 메트릭만 필요하다면 트레이스와 로그를 끈다.

```bash
export OTEL_TRACES_EXPORTER=none
export OTEL_LOGS_EXPORTER=none
```

오픈텔레메트리 메트릭의 기본 푸시 간격은 60초이다. 이는 모니터링 요구 사항에 따라 조정할 수 있다. 예를 들어 간격을 15초로 하면 네트워크 및 처리 오버헤드가 커지는 대신 메트릭의 반응성이 높아지고 알림이 빨라진다.

```bash
export OTEL_METRIC_EXPORT_INTERVAL=15000
```

계측 라이브러리가 `service.name`과 `service.instance.id`를 기본으로 제공하지 않는다면 이를 설정할 것을 적극 권장한다. 이러한 속성이 없으면 서비스를 신뢰성 있게 식별하거나 인스턴스를 구분하기 어려워져 디버깅과 집계가 훨씬 힘들어진다. 아래 예시는 시스템에서 `uuidgen` 명령을 사용할 수 있다고 가정한다.

```bash
export OTEL_SERVICE_NAME="my-example-service"
export OTEL_RESOURCE_ATTRIBUTES="service.instance.id=$(uuidgen)"
```

!!! note

    `service.instance.id`가 인스턴스마다 고유한지, 그리고 리소스 속성이 변경될 때마다 새 `service.instance.id`가 생성되는지 확인한다. [권장하는 방법](https://opentelemetry.io/docs/specs/semconv/resource/service/#service-instance)은 인스턴스를 시작할 때마다 새 UUID를 생성하는 것이다.


### 텔레메트리 구성 {#텔레메트리-구성}

[언어별 SDK 문서](../../languages/index.md)의 OTLP 설정과 동일한 `exporter`와 `reader`를 사용하도록 오픈텔레메트리 구성을 업데이트한다. 환경 변수가 올바르게 설정되고 로드되면 오픈텔레메트리 SDK가 자동으로 읽는다.
