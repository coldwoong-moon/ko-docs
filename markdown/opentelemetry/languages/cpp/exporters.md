<!-- 원문: https://opentelemetry.io/docs/languages/cpp/exporters/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 익스포터

텔레메트리가 올바르게 내보내지는지 확인하려면 [오픈텔레메트리 컬렉터](../../collector/index.md)로 텔레메트리를 전송한다. 프로덕션 환경에서는 컬렉터를 사용하는 것이 모범 사례이다. 텔레메트리를 시각화하려면 [Jaeger](https://jaegertracing.io/), [Zipkin](https://zipkin.io/), [Prometheus](https://prometheus.io/) 또는 [벤더별](https://opentelemetry.io/ecosystem/vendors/) 백엔드로 내보낸다.



## 사용 가능한 익스포터 {#available-exporters}

레지스트리에는 [C++용 익스포터 목록][reg]이 있다.





익스포터 중 [오픈텔레메트리 프로토콜(OTLP)][OTLP] 익스포터는 오픈텔레메트리 데이터 모델을 염두에 두고 설계되어, 정보 손실 없이 OTel 데이터를 내보낸다. 또한 텔레메트리 데이터를 다루는 많은 도구([Prometheus][], [Jaeger][], 대부분의 [벤더][vendors] 등)가 OTLP를 지원하므로 필요할 때 높은 유연성을 제공한다. OTLP에 대한 자세한 내용은 [OTLP 명세][OTLP]를 참고한다.

[Jaeger]: https://opentelemetry.io/blog/2022/jaeger-native-otlp/
[OTLP]: https://opentelemetry.io/docs/specs/otlp/
[Prometheus]: https://prometheus.io/docs/prometheus/2.55/feature_flags/#otlp-receiver
[reg]: https://opentelemetry.io/ecosystem/registry/?component=exporter&language=cpp
[vendors]: https://opentelemetry.io/ecosystem/vendors/



이 페이지에서는 주요 오픈텔레메트리 C++ 익스포터와 그 설정 방법을 다룬다.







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

이제 이 컬렉터는 OTLP로 텔레메트리를 받을 수 있다. 나중에 텔레메트리를 옵저버빌리티 백엔드로 전송하도록 [컬렉터를 구성](../../collector/configuration.md)할 수 있다.

## 의존성 {#otlp-dependencies}

([오픈텔레메트리 컬렉터](#collector-setup), [Jaeger](#jaeger), [Prometheus](#prometheus) 같은) OTLP 엔드포인트로 텔레메트리 데이터를 보내려면 데이터를 전송하는 두 가지 프로토콜 중에서 선택할 수 있다.

- HTTP/protobuf
- gRPC

[소스에서 OpenTelemetry C++를 빌드](https://github.com/open-telemetry/opentelemetry-cpp/blob/main/INSTALL.md)할 때 올바른 cmake 빌드 변수를 설정했는지 확인한다.

- `-DWITH_OTLP_GRPC=ON`: OTLP gRPC 익스포터 빌드를 활성화한다.
- `-DWITH_OTLP_HTTP=ON`: OTLP HTTP 익스포터 빌드를 활성화한다.

## 사용법 {#사용법}

다음으로 코드에서 익스포터가 OTLP 엔드포인트를 가리키도록 구성한다.

=== "HTTP/Proto"

    ```cpp
    #include "opentelemetry/exporters/otlp/otlp_http_exporter_factory.h"
    #include "opentelemetry/exporters/otlp/otlp_http_exporter_options.h"
    #include "opentelemetry/sdk/trace/processor.h"
    #include "opentelemetry/sdk/trace/batch_span_processor_factory.h"
    #include "opentelemetry/sdk/trace/batch_span_processor_options.h"
    #include "opentelemetry/sdk/trace/tracer_provider_factory.h"
    #include "opentelemetry/trace/provider.h"
    #include "opentelemetry/sdk/trace/tracer_provider.h"

    #include "opentelemetry/exporters/otlp/otlp_http_metric_exporter_factory.h"
    #include "opentelemetry/exporters/otlp/otlp_http_metric_exporter_options.h"
    #include "opentelemetry/metrics/provider.h"
    #include "opentelemetry/sdk/metrics/aggregation/default_aggregation.h"
    #include "opentelemetry/sdk/metrics/export/periodic_exporting_metric_reader.h"
    #include "opentelemetry/sdk/metrics/export/periodic_exporting_metric_reader_factory.h"
    #include "opentelemetry/sdk/metrics/meter_context_factory.h"
    #include "opentelemetry/sdk/metrics/meter_provider.h"
    #include "opentelemetry/sdk/metrics/meter_provider_factory.h"

    #include "opentelemetry/exporters/otlp/otlp_http_log_record_exporter_factory.h"
    #include "opentelemetry/exporters/otlp/otlp_http_log_record_exporter_options.h"
    #include "opentelemetry/logs/provider.h"
    #include "opentelemetry/sdk/logs/logger_provider_factory.h"
    #include "opentelemetry/sdk/logs/processor.h"
    #include "opentelemetry/sdk/logs/simple_log_record_processor_factory.h"

    namespace trace_api = opentelemetry::trace;
    namespace trace_sdk = opentelemetry::sdk::trace;

    namespace metric_sdk = opentelemetry::sdk::metrics;
    namespace metrics_api = opentelemetry::metrics;

    namespace otlp = opentelemetry::exporter::otlp;

    namespace logs_api = opentelemetry::logs;
    namespace logs_sdk = opentelemetry::sdk::logs;


    void InitTracer()
    {
      trace_sdk::BatchSpanProcessorOptions bspOpts{};
      otlp::OtlpHttpExporterOptions opts;
      opts.url = "http://localhost:4318/v1/traces";
      auto exporter  = otlp::OtlpHttpExporterFactory::Create(opts);
      auto processor = trace_sdk::BatchSpanProcessorFactory::Create(std::move(exporter), bspOpts);
      std::shared_ptr<trace_api::TracerProvider> provider = trace_sdk::TracerProviderFactory::Create(std::move(processor));
      trace_api::Provider::SetTracerProvider(provider);
    }

    void InitMetrics()
    {
      otlp::OtlpHttpMetricExporterOptions opts;
      opts.url = "http://localhost:4318/v1/metrics";
      auto exporter = otlp::OtlpHttpMetricExporterFactory::Create(opts);
      metric_sdk::PeriodicExportingMetricReaderOptions reader_options;
      reader_options.export_interval_millis = std::chrono::milliseconds(1000);
      reader_options.export_timeout_millis  = std::chrono::milliseconds(500);
      auto reader = metric_sdk::PeriodicExportingMetricReaderFactory::Create(std::move(exporter), reader_options);
      auto context = metric_sdk::MeterContextFactory::Create();
      context->AddMetricReader(std::move(reader));
      auto u_provider = metric_sdk::MeterProviderFactory::Create(std::move(context));
      std::shared_ptr<metrics_api::MeterProvider> provider(std::move(u_provider));
      metrics_api::Provider::SetMeterProvider(provider);
    }

    void InitLogger()
    {
      otlp::OtlpHttpLogRecordExporterOptions opts;
      opts.url = "http://localhost:4318/v1/logs";
      auto exporter  = otlp::OtlpHttpLogRecordExporterFactory::Create(opts);
      auto processor = logs_sdk::SimpleLogRecordProcessorFactory::Create(std::move(exporter));
      std::shared_ptr<logs_api::LoggerProvider> provider =
          logs_sdk::LoggerProviderFactory::Create(std::move(processor));
      logs_api::Provider::SetLoggerProvider(provider);
    }
    ```

=== "gRPC"

    ```cpp
    #include "opentelemetry/exporters/otlp/otlp_grpc_exporter_factory.h"
    #include "opentelemetry/exporters/otlp/otlp_grpc_exporter_options.h"
    #include "opentelemetry/sdk/trace/processor.h"
    #include "opentelemetry/sdk/trace/batch_span_processor_factory.h"
    #include "opentelemetry/sdk/trace/batch_span_processor_options.h"
    #include "opentelemetry/sdk/trace/tracer_provider_factory.h"
    #include "opentelemetry/trace/provider.h"
    #include "opentelemetry/sdk/trace/tracer_provider.h"

    #include "opentelemetry/exporters/otlp/otlp_grpc_metric_exporter_factory.h"
    #include "opentelemetry/exporters/otlp/otlp_grpc_metric_exporter_options.h"
    #include "opentelemetry/metrics/provider.h"
    #include "opentelemetry/sdk/metrics/aggregation/default_aggregation.h"
    #include "opentelemetry/sdk/metrics/export/periodic_exporting_metric_reader.h"
    #include "opentelemetry/sdk/metrics/export/periodic_exporting_metric_reader_factory.h"
    #include "opentelemetry/sdk/metrics/meter_context_factory.h"
    #include "opentelemetry/sdk/metrics/meter_provider.h"
    #include "opentelemetry/sdk/metrics/meter_provider_factory.h"

    #include "opentelemetry/exporters/otlp/otlp_grpc_log_record_exporter_factory.h"
    #include "opentelemetry/exporters/otlp/otlp_grpc_log_record_exporter_options.h"
    #include "opentelemetry/logs/provider.h"
    #include "opentelemetry/sdk/logs/logger_provider_factory.h"
    #include "opentelemetry/sdk/logs/processor.h"
    #include "opentelemetry/sdk/logs/simple_log_record_processor_factory.h"

    namespace trace_api = opentelemetry::trace;
    namespace trace_sdk = opentelemetry::sdk::trace;

    namespace metric_sdk = opentelemetry::sdk::metrics;
    namespace metrics_api = opentelemetry::metrics;

    namespace otlp = opentelemetry::exporter::otlp;

    namespace logs_api = opentelemetry::logs;
    namespace logs_sdk = opentelemetry::sdk::logs;

    void InitTracer()
    {
      trace_sdk::BatchSpanProcessorOptions bspOpts{};
      opentelemetry::exporter::otlp::OtlpGrpcExporterOptions opts;
      opts.endpoint = "localhost:4317";
      opts.use_ssl_credentials = true;
      opts.ssl_credentials_cacert_as_string = "ssl-certificate";
      auto exporter  = otlp::OtlpGrpcExporterFactory::Create(opts);
      auto processor = trace_sdk::BatchSpanProcessorFactory::Create(std::move(exporter), bspOpts);
      std::shared_ptr<opentelemetry::trace_api::TracerProvider> provider =
          trace_sdk::TracerProviderFactory::Create(std::move(processor));
      // Set the global trace provider
      trace_api::Provider::SetTracerProvider(provider);
    }

    void InitMetrics()
    {
      otlp::OtlpGrpcMetricExporterOptions opts;
      opts.endpoint = "localhost:4317";
      opts.use_ssl_credentials = true;
      opts.ssl_credentials_cacert_as_string = "ssl-certificate";
      auto exporter = otlp::OtlpGrpcMetricExporterFactory::Create(opts);
      metric_sdk::PeriodicExportingMetricReaderOptions reader_options;
      reader_options.export_interval_millis = std::chrono::milliseconds(1000);
      reader_options.export_timeout_millis  = std::chrono::milliseconds(500);
      auto reader = metric_sdk::PeriodicExportingMetricReaderFactory::Create(std::move(exporter), reader_options);
      auto context = metric_sdk::MeterContextFactory::Create();
      context->AddMetricReader(std::move(reader));
      auto u_provider = metric_sdk::MeterProviderFactory::Create(std::move(context));
      std::shared_ptr<opentelemetry::metrics::MeterProvider> provider(std::move(u_provider));
      metrics_api::Provider::SetMeterProvider(provider);
    }

    void InitLogger()
    {
      otlp::OtlpGrpcLogRecordExporterOptions opts;
      opts.endpoint = "localhost:4317";
      opts.use_ssl_credentials = true;
      opts.ssl_credentials_cacert_as_string = "ssl-certificate";
      auto exporter  = otlp::OtlpGrpcLogRecordExporterFactory::Create(opts);
      auto processor = logs_sdk::SimpleLogRecordProcessorFactory::Create(std::move(exporter));
      nostd::shared_ptr<logs_api::LoggerProvider> provider(
          logs_sdk::LoggerProviderFactory::Create(std::move(processor)));
      logs_api::Provider::SetLoggerProvider(provider);
    }
    ```


## 콘솔 {#콘솔}

개발 중에 계측을 디버깅하거나 로컬에서 값을 확인하려면 텔레메트리 데이터를 콘솔(stdout)에 쓰는 익스포터를 사용할 수 있다.

[소스에서 OpenTelemetry C++를 빌드](https://github.com/open-telemetry/opentelemetry-cpp/blob/main/INSTALL.md)할 때 `OStreamSpanExporter`는 기본적으로 빌드에 포함된다.

```cpp
#include "opentelemetry/exporters/ostream/span_exporter_factory.h"
#include "opentelemetry/sdk/trace/exporter.h"
#include "opentelemetry/sdk/trace/processor.h"
#include "opentelemetry/sdk/trace/simple_processor_factory.h"
#include "opentelemetry/sdk/trace/tracer_provider_factory.h"
#include "opentelemetry/trace/provider.h"

#include "opentelemetry/exporters/ostream/metrics_exporter_factory.h"
#include "opentelemetry/sdk/metrics/meter_provider.h"
#include "opentelemetry/sdk/metrics/meter_provider_factory.h"
#include "opentelemetry/metrics/provider.h"

#include "opentelemetry/exporters/ostream/log_record_exporter_factory.h"
#include "opentelemetry/logs/provider.h"
#include "opentelemetry/sdk/logs/logger_provider_factory.h"
#include "opentelemetry/sdk/logs/processor.h"
#include "opentelemetry/sdk/logs/simple_log_record_processor_factory.h"

namespace trace_api      = opentelemetry::trace;
namespace trace_sdk      = opentelemetry::sdk::trace;
namespace trace_exporter = opentelemetry::exporter::trace;

namespace metrics_sdk      = opentelemetry::sdk::metrics;
namespace metrics_api      = opentelemetry::metrics;
namespace metrics_exporter = opentelemetry::exporter::metrics;

namespace logs_api = opentelemetry::logs;
namespace logs_sdk = opentelemetry::sdk::logs;
namespace logs_exporter = opentelemetry::exporter::logs;

void InitTracer()
{
  auto exporter  = trace_exporter::OStreamSpanExporterFactory::Create();
  auto processor = trace_sdk::SimpleSpanProcessorFactory::Create(std::move(exporter));
  std::shared_ptr<opentelemetry::trace::TracerProvider> provider = trace_sdk::TracerProviderFactory::Create(std::move(processor));
  trace_api::Provider::SetTracerProvider(provider);
}

void InitMetrics()
{
    auto exporter = metrics_exporter::OStreamMetricExporterFactory::Create();
    auto u_provider = metrics_sdk::MeterProviderFactory::Create();
    std::shared_ptr<opentelemetry::metrics::MeterProvider> provider(std::move(u_provider));
    auto *p = static_cast<metrics_sdk::MeterProvider *>(u_provider.get());
    p->AddMetricReader(std::move(exporter));
    metrics_api::Provider::SetMeterProvider(provider);
}

void InitLogger()
{
  auto exporter = logs_exporter::OStreamLogRecordExporterFactory::Create();
  auto processor = logs_sdk::SimpleLogRecordProcessorFactory::Create(std::move(exporter));
  nostd::shared_ptr<logs_api::LoggerProvider> provider(
      logs_sdk::LoggerProviderFactory::Create(std::move(processor)));
  logs_api::Provider::SetLoggerProvider(provider);
}
```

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

[Prometheus](https://prometheus.io/)로 트레이스 데이터를 보내려면, [소스에서 OpenTelemetry C++를 빌드](https://github.com/open-telemetry/opentelemetry-cpp/blob/main/INSTALL.md)할 때 올바른 cmake 빌드 변수를 설정했는지 확인한다.

```shell
cmake -DWITH_PROMETHEUS=ON ...
```

[Prometheus 익스포터](https://github.com/open-telemetry/opentelemetry-cpp/tree/main/exporters/prometheus)를 사용하도록 오픈텔레메트리 구성을 업데이트한다.

```cpp
#include "opentelemetry/exporters/prometheus/exporter_factory.h"
#include "opentelemetry/exporters/prometheus/exporter_options.h"
#include "opentelemetry/metrics/provider.h"
#include "opentelemetry/sdk/metrics/meter_provider.h"
#include "opentelemetry/sdk/metrics/meter_provider_factory.h"

namespace metrics_sdk      = opentelemetry::sdk::metrics;
namespace metrics_api      = opentelemetry::metrics;
namespace metrics_exporter = opentelemetry::exporter::metrics;

void InitMetrics()
{
    metrics_exporter::PrometheusExporterOptions opts;
    opts.url = "localhost:9464";
    auto prometheus_exporter = metrics_exporter::PrometheusExporterFactory::Create(opts);
    auto u_provider = metrics_sdk::MeterProviderFactory::Create();
    auto *p = static_cast<metrics_sdk::MeterProvider *>(u_provider.get());
    p->AddMetricReader(std::move(prometheus_exporter));
    std::shared_ptr<metrics_api::MeterProvider> provider(std::move(u_provider));
    metrics_api::Provider::SetMeterProvider(provider);
}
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

[Zipkin](https://zipkin.io/)으로 트레이스 데이터를 보내려면, [소스에서 OpenTelemetry C++를 빌드](https://github.com/open-telemetry/opentelemetry-cpp/blob/main/INSTALL.md)할 때 올바른 cmake 빌드 변수를 설정했는지 확인한다.

```shell
cmake -DWITH_ZIPKIN=ON ...
```

[Zipkin 익스포터](https://github.com/open-telemetry/opentelemetry-cpp/tree/main/exporters/zipkin)를 사용하고 Zipkin 백엔드로 데이터를 보내도록 오픈텔레메트리 구성을 업데이트한다.

```cpp
#include "opentelemetry/exporters/zipkin/zipkin_exporter_factory.h"
#include "opentelemetry/sdk/resource/resource.h"
#include "opentelemetry/sdk/trace/processor.h"
#include "opentelemetry/sdk/trace/simple_processor_factory.h"
#include "opentelemetry/sdk/trace/tracer_provider_factory.h"
#include "opentelemetry/trace/provider.h"

namespace trace     = opentelemetry::trace;
namespace trace_sdk = opentelemetry::sdk::trace;
namespace zipkin    = opentelemetry::exporter::zipkin;
namespace resource  = opentelemetry::sdk::resource;

void InitTracer()
{
  zipkin::ZipkinExporterOptions opts;
  resource::ResourceAttributes attributes = {{"service.name", "zipkin_demo_service"}};
  auto resource                           = resource::Resource::Create(attributes);
  auto exporter                           = zipkin::ZipkinExporterFactory::Create(opts);
  auto processor = trace_sdk::SimpleSpanProcessorFactory::Create(std::move(exporter));
  std::shared_ptr<opentelemetry::trace::TracerProvider> provider =
      trace_sdk::TracerProviderFactory::Create(std::move(processor), resource);
  // Set the global trace provider
  trace::Provider::SetTracerProvider(provider);
}
```

## 사용자 정의 익스포터 {#custom-exporters}

마지막으로 자신만의 익스포터를 작성할 수도 있다. 자세한 내용은 [API 문서의 SpanExporter 인터페이스]()를 참고한다.

## 스팬과 로그 레코드 일괄 처리하기 {#batching-span-and-log-records}

오픈텔레메트리 SDK는 스팬을 하나씩("simple") 또는 일괄로 내보낼 수 있는 기본 스팬 및 로그 레코드 프로세서 모음을 제공한다. 일괄 처리를 사용하는 것을 권장하지만, 스팬이나 로그 레코드를 일괄 처리하고 싶지 않다면 다음과 같이 simple 프로세서를 대신 사용할 수 있다.

=== "Batch"

    ```cpp
    #include "opentelemetry/exporters/otlp/otlp_http_exporter_factory.h"
    #include "opentelemetry/exporters/otlp/otlp_http_exporter_options.h"
    #include "opentelemetry/sdk/trace/processor.h"
    #include "opentelemetry/sdk/trace/batch_span_processor_factory.h"
    #include "opentelemetry/sdk/trace/batch_span_processor_options.h"

    opentelemetry::sdk::trace::BatchSpanProcessorOptions options{};

    auto exporter  = opentelemetry::exporter::otlp::OtlpHttpExporterFactory::Create(opts);
    auto processor = opentelemetry::sdk::trace::BatchSpanProcessorFactory::Create(std::move(exporter), options);
    ```

=== "Simple"

    ```cpp
    #include "opentelemetry/exporters/otlp/otlp_http_exporter_factory.h"
    #include "opentelemetry/exporters/otlp/otlp_http_exporter_options.h"
    #include "opentelemetry/sdk/trace/processor.h"
    #include "opentelemetry/sdk/trace/simple_processor_factory.h"

    auto exporter  = opentelemetry::exporter::otlp::OtlpHttpExporterFactory::Create(opts);
    auto processor = opentelemetry::sdk::trace::SimpleSpanProcessorFactory::Create(std::move(exporter));
    ```
