<!-- 원문: https://opentelemetry.io/docs/languages/python/exporters/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 익스포터

텔레메트리가 올바르게 내보내지는지 확인하려면 [오픈텔레메트리 컬렉터](https://opentelemetry.io/docs/collector/)로 텔레메트리를 전송한다. 프로덕션 환경에서는 컬렉터를 사용하는 것이 모범 사례이다. 텔레메트리를 시각화하려면 [Jaeger](https://jaegertracing.io/), [Zipkin](https://zipkin.io/), [Prometheus](https://prometheus.io/) 또는 [벤더별](https://opentelemetry.io/ecosystem/vendors/) 백엔드로 내보낸다.



## 사용 가능한 익스포터 {#available-exporters}

레지스트리에는 [Python용 익스포터 목록][reg]이 있다.





익스포터 중 [오픈텔레메트리 프로토콜(OTLP)][OTLP] 익스포터는 오픈텔레메트리 데이터 모델을 염두에 두고 설계되어, 정보 손실 없이 OTel 데이터를 내보낸다. 또한 텔레메트리 데이터를 다루는 많은 도구([Prometheus][], [Jaeger][], 대부분의 [벤더][vendors] 등)가 OTLP를 지원하므로 필요할 때 높은 유연성을 제공한다. OTLP에 대한 자세한 내용은 [OTLP 명세][OTLP]를 참고한다.

[Jaeger]: https://opentelemetry.io/blog/2022/jaeger-native-otlp/
[OTLP]: https://opentelemetry.io/docs/specs/otlp/
[Prometheus]: https://prometheus.io/docs/prometheus/2.55/feature_flags/#otlp-receiver
[reg]: https://opentelemetry.io/ecosystem/registry/?component=exporter&language=python
[vendors]: https://opentelemetry.io/ecosystem/vendors/



이 페이지에서는 주요 오픈텔레메트리 Python 익스포터와 그 설정 방법을 다룬다.





!!! note

    [제로 코드 계측](../../zero-code/python/index.md)을 사용한다면 [구성 가이드](../../zero-code/python/configuration.md)에서 익스포터를 설정하는 방법을 알아볼 수 있다.






## OTLP {#otlp}

### 컬렉터 설정 {#collector-setup}

!!! note

    OTLP 컬렉터나 백엔드가 이미 설정되어 있다면 이 절을 건너뛰고 애플리케이션의 [OTLP 익스포터 의존성을 설정](#otlp-dependencies)해도 된다.


OTLP 익스포터를 시험하고 확인하려면 텔레메트리를 콘솔에 직접 쓰는 컬렉터를 도커 컨테이너에서 실행할 수 있다.

빈 디렉터리에 다음 내용으로 `collector-config.yaml` 파일을 만든다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
exporters:
  debug:
    verbosity: detailed
service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [debug]
    metrics:
      receivers: [otlp]
      exporters: [debug]
    logs:
      receivers: [otlp]
      exporters: [debug]
```

이제 도커 컨테이너에서 컬렉터를 실행한다.

```shell
docker run -p 4317:4317 -p 4318:4318 --rm -v $(pwd)/collector-config.yaml:/etc/otelcol/config.yaml otel/opentelemetry-collector
```

이제 이 컬렉터는 OTLP로 텔레메트리를 받을 수 있다. 나중에 텔레메트리를 옵저버빌리티 백엔드로 전송하도록 [컬렉터를 구성](https://opentelemetry.io/docs/collector/configuration/)할 수 있다.

## 의존성 {#otlp-dependencies}

([오픈텔레메트리 컬렉터](#collector-setup), [Jaeger](#jaeger), [Prometheus](#prometheus) 같은) OTLP 엔드포인트로 텔레메트리 데이터를 보내려면 데이터를 전송하는 두 가지 프로토콜 중에서 선택할 수 있다.

- [HTTP/protobuf](https://pypi.org/project/opentelemetry-exporter-otlp-proto-http/)
- [gRPC](https://pypi.org/project/opentelemetry-exporter-otlp-proto-grpc/)

먼저 해당 익스포터 패키지를 프로젝트의 의존성으로 설치한다.

=== "HTTP/Proto"

    ```shell
    pip install opentelemetry-exporter-otlp-proto-http
    ```

=== "gRPC"

    ```shell
    pip install opentelemetry-exporter-otlp-proto-grpc
    ```


## 사용법 {#사용법}

다음으로 코드에서 익스포터가 OTLP 엔드포인트를 가리키도록 구성한다.

=== "HTTP/Proto"

    ```python
    from opentelemetry.sdk.resources import SERVICE_NAME, Resource

    from opentelemetry import trace
    from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor

    from opentelemetry import metrics
    from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter
    from opentelemetry.sdk.metrics import MeterProvider
    from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader

    # Service name is required for most backends
    resource = Resource.create(attributes={
        SERVICE_NAME: "your-service-name"
    })

    tracerProvider = TracerProvider(resource=resource)
    processor = BatchSpanProcessor(OTLPSpanExporter(endpoint="<traces-endpoint>/v1/traces"))
    tracerProvider.add_span_processor(processor)
    trace.set_tracer_provider(tracerProvider)

    reader = PeriodicExportingMetricReader(
        OTLPMetricExporter(endpoint="<traces-endpoint>/v1/metrics")
    )
    meterProvider = MeterProvider(resource=resource, metric_readers=[reader])
    metrics.set_meter_provider(meterProvider)
    ```

=== "gRPC"

    ```python
    from opentelemetry.sdk.resources import SERVICE_NAME, Resource

    from opentelemetry import trace
    from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor

    from opentelemetry import metrics
    from opentelemetry.exporter.otlp.proto.grpc.metric_exporter import OTLPMetricExporter
    from opentelemetry.sdk.metrics import MeterProvider
    from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader

    # Service name is required for most backends
    resource = Resource.create(attributes={
        SERVICE_NAME: "your-service-name"
    })

    tracerProvider = TracerProvider(resource=resource)
    processor = BatchSpanProcessor(OTLPSpanExporter(endpoint="your-endpoint-here"))
    tracerProvider.add_span_processor(processor)
    trace.set_tracer_provider(tracerProvider)

    reader = PeriodicExportingMetricReader(
        OTLPMetricExporter(endpoint="localhost:5555")
    )
    meterProvider = MeterProvider(resource=resource, metric_readers=[reader])
    metrics.set_meter_provider(meterProvider)
    ```


## 콘솔 {#콘솔}

개발 중에 계측을 디버깅하거나 로컬에서 값을 확인하려면 텔레메트리 데이터를 콘솔(stdout)에 쓰는 익스포터를 사용할 수 있다.

`ConsoleSpanExporter`와 `ConsoleMetricExporter`는 `opentelemetry-sdk` 패키지에 포함되어 있다.

```python
from opentelemetry.sdk.resources import SERVICE_NAME, Resource

from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor, ConsoleSpanExporter

from opentelemetry import metrics
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader, ConsoleMetricExporter

# Service name is required for most backends,
# and although it's not necessary for console export,
# it's good to set service name anyways.
resource = Resource.create(attributes={
    SERVICE_NAME: "your-service-name"
})

tracerProvider = TracerProvider(resource=resource)
processor = BatchSpanProcessor(ConsoleSpanExporter())
tracerProvider.add_span_processor(processor)
trace.set_tracer_provider(tracerProvider)

reader = PeriodicExportingMetricReader(ConsoleMetricExporter())
meterProvider = MeterProvider(resource=resource, metric_readers=[reader])
metrics.set_meter_provider(meterProvider)
```

!!! note

    각 계측 종류에 대한 시간성 프리셋이 있다. 이 프리셋은 `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE` 환경 변수로 설정할 수 있다. 예:

    ```sh
    export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE="DELTA"
    ```

    `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE`의 기본값은 `"CUMULATIVE"`이다.

    이 환경 변수에 사용할 수 있는 값과 그에 해당하는 설정은 다음과 같다.

    - `CUMULATIVE`
      - `Counter`: `CUMULATIVE`
      - `UpDownCounter`: `CUMULATIVE`
      - `Histogram`: `CUMULATIVE`
      - `ObservableCounter`: `CUMULATIVE`
      - `ObservableUpDownCounter`: `CUMULATIVE`
      - `ObservableGauge`: `CUMULATIVE`
    - `DELTA`
      - `Counter`: `DELTA`
      - `UpDownCounter`: `CUMULATIVE`
      - `Histogram`: `DELTA`
      - `ObservableCounter`: `DELTA`
      - `ObservableUpDownCounter`: `CUMULATIVE`
      - `ObservableGauge`: `CUMULATIVE`
    - `LOWMEMORY`
      - `Counter`: `DELTA`
      - `UpDownCounter`: `CUMULATIVE`
      - `Histogram`: `DELTA`
      - `ObservableCounter`: `CUMULATIVE`
      - `ObservableUpDownCounter`: `CUMULATIVE`
      - `ObservableGauge`: `CUMULATIVE`

    `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE`를 `CUMULATIVE`, `DELTA`, `LOWMEMORY` 이외의 값으로 설정하면 경고를 로그로 남기고 이 환경 변수를 `CUMULATIVE`로 설정한다.


## Jaeger {#jaeger}

### 백엔드 설정 {#jaeger-backend-setup}

[Jaeger](https://www.jaegertracing.io/)는 트레이스 데이터를 수신하기 위해 OTLP를 네이티브로 지원한다. UI는 16686 포트에서 접근할 수 있고 OTLP는 4317 및 4318 포트에서 활성화된 상태로 도커 컨테이너에서 Jaeger를 실행할 수 있다.

```shell
docker run --rm \
  -p 16686:16686 \
  -p 4317:4317 \
  -p 4318:4318 \
  -p 9411:9411 \
  jaegertracing/jaeger:latest
```

### 사용법 {#jaeger-usage}

이제 [OTLP 익스포터](#otlp-dependencies)를 설정하는 지침을 따른다.

## Prometheus {#prometheus}

[Prometheus](https://prometheus.io/)로 메트릭 데이터를 보내려면 다음 중 하나를 할 수 있다.

- [Prometheus의 OTLP 리시버를 활성화](https://prometheus.io/docs/guides/opentelemetry/#enable-the-otlp-receiver)하고 [OTLP 익스포터](#otlp)를 사용한다(모범 사례). 또는
- 요청 시 메트릭을 수집하고 Prometheus 텍스트 형식으로 직렬화하는 HTTP 서버를 시작하는 `MetricReader`인 Prometheus 익스포터를 사용한다.

### 백엔드 설정 {#prometheus-setup}

Prometheus 서버 백엔드를 실행하고 메트릭 스크레이핑을 시작하려면 [Prometheus 시작 가이드](https://prometheus.io/docs/prometheus/latest/getting_started/)를 참고한다.

OTLP 리시버를 활성화하려면 [OTLP 리시버 활성화를 위한 Prometheus 가이드](https://prometheus.io/docs/guides/opentelemetry/#enable-the-otlp-receiver)를 참고한다.

## 의존성 {#prometheus-dependencies}

[익스포터 패키지](https://pypi.org/project/opentelemetry-exporter-prometheus/)를 애플리케이션의 의존성으로 설치한다.

```sh
pip install opentelemetry-exporter-prometheus
```

익스포터를 사용하고 Prometheus 백엔드로 데이터를 보내도록 오픈텔레메트리 구성을 업데이트한다.

```python
from prometheus_client import start_http_server

from opentelemetry import metrics
from opentelemetry.exporter.prometheus import PrometheusMetricReader
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.resources import SERVICE_NAME, Resource

# Service name is required for most backends
resource = Resource.create(attributes={
    SERVICE_NAME: "your-service-name"
})

# Start Prometheus client
start_http_server(port=9464, addr="localhost")
# Initialize PrometheusMetricReader which pulls metrics from the SDK
# on-demand to respond to scrape requests
reader = PrometheusMetricReader()
provider = MeterProvider(resource=resource, metric_readers=[reader])
metrics.set_meter_provider(provider)
```

위와 같이 하면 <http://localhost:9464/metrics> 에서 메트릭에 접근할 수 있다. Prometheus나 Prometheus 리시버가 있는 오픈텔레메트리 컬렉터가 이 엔드포인트에서 메트릭을 스크레이핑할 수 있다.

## Zipkin {#zipkin}

### 백엔드 설정 {#zipkin-setup}

!!! note

    Zipkin이나 Zipkin 호환 백엔드를 이미 설정했다면 이 절을 건너뛰고 애플리케이션의 [Zipkin 익스포터 의존성](#zipkin-dependencies)을 설정할 수 있다.


다음 명령을 실행하여 도커 컨테이너에서 [Zipkin](https://zipkin.io/)을 실행할 수 있다.

```shell
docker run --rm -d -p 9411:9411 --name zipkin openzipkin/zipkin
```

## 의존성 {#zipkin-dependencies}

[Zipkin](https://zipkin.io/)으로 트레이스 데이터를 보내려면 데이터를 전송하는 두 가지 프로토콜 중에서 선택할 수 있다.

- [HTTP/protobuf](https://pypi.org/project/opentelemetry-exporter-zipkin-proto-http/)
- [Thrift](https://pypi.org/project/opentelemetry-exporter-zipkin-json/)

익스포터 패키지를 애플리케이션의 의존성으로 설치한다.

=== "HTTP/Proto"

    ```shell
    pip install opentelemetry-exporter-zipkin-proto-http
    ```

=== "Thrift"

    ```shell
    pip install opentelemetry-exporter-zipkin-json
    ```


익스포터를 사용하고 Zipkin 백엔드로 데이터를 보내도록 오픈텔레메트리 구성을 업데이트한다.

=== "HTTP/Proto"

    ```python
    from opentelemetry import trace
    from opentelemetry.exporter.zipkin.proto.http import ZipkinExporter
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor
    from opentelemetry.sdk.resources import SERVICE_NAME, Resource

    resource = Resource.create(attributes={
        SERVICE_NAME: "your-service-name"
    })

    zipkin_exporter = ZipkinExporter(endpoint="http://localhost:9411/api/v2/spans")

    provider = TracerProvider(resource=resource)
    processor = BatchSpanProcessor(zipkin_exporter)
    provider.add_span_processor(processor)
    trace.set_tracer_provider(provider)
    ```

=== "Thrift"

    ```python
    from opentelemetry import trace
    from opentelemetry.exporter.zipkin.json import ZipkinExporter
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor
    from opentelemetry.sdk.resources import SERVICE_NAME, Resource

    resource = Resource.create(attributes={
        SERVICE_NAME: "your-service-name"
    })

    zipkin_exporter = ZipkinExporter(endpoint="http://localhost:9411/api/v2/spans")

    provider = TracerProvider(resource=resource)
    processor = BatchSpanProcessor(zipkin_exporter)
    provider.add_span_processor(processor)
    trace.set_tracer_provider(provider)
    ```


## 사용자 정의 익스포터 {#custom-exporters}

마지막으로 자신만의 익스포터를 작성할 수도 있다. 자세한 내용은 [API 문서의 SpanExporter 인터페이스]()를 참고한다.

## 스팬과 로그 레코드 일괄 처리하기 {#batching-span-and-log-records}

오픈텔레메트리 SDK는 스팬을 하나씩("simple") 또는 일괄로 내보낼 수 있는 기본 스팬 및 로그 레코드 프로세서 모음을 제공한다. 일괄 처리를 사용하는 것을 권장하지만, 스팬이나 로그 레코드를 일괄 처리하고 싶지 않다면 다음과 같이 simple 프로세서를 대신 사용할 수 있다.

```python
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.trace.export import SimpleSpanProcessor

processor = SimpleSpanProcessor(OTLPSpanExporter(endpoint="your-endpoint-here"))
```
