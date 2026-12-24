<!-- 원문: https://opentelemetry.io/docs/demo/services/currency/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 통화 서비스

이 서비스는 금액을 서로 다른 통화로 변환하는 기능을 제공한다.

[통화 서비스 소스](https://github.com/open-telemetry/opentelemetry-demo/blob/main/src/currency/)

## 트레이스 {#traces}

### 트레이싱 초기화하기 {#initializing-tracing}

오픈텔레메트리(OpenTelemetry) SDK는 `main`에서 `tracer_common.h`에 정의된 `initTracer` 함수를 사용하여 초기화한다. 스팬은 배치 스팬 프로세서를 거쳐 OTLP/HTTP 익스포터를 사용하여 내보낸다. 이 함수는 SDK `TracerProvider`를 반환하므로, 서버가 중지될 때 `main`에서 이를 종료하여 대기 중인 스팬을 모두 내보낼 수 있다.

```cpp
std::shared_ptr<opentelemetry::sdk::trace::TracerProvider> initTracer()
{
  auto exporter = opentelemetry::exporter::otlp::OtlpHttpExporterFactory::Create();
  auto processor =
      opentelemetry::sdk::trace::BatchSpanProcessorFactory::Create(std::move(exporter), {});
  std::vector<std::unique_ptr<opentelemetry::sdk::trace::SpanProcessor>> processors;
  processors.push_back(std::move(processor));

  auto context =
      opentelemetry::sdk::trace::TracerContextFactory::Create(std::move(processors));
  std::shared_ptr<opentelemetry::sdk::trace::TracerProvider> provider =
      opentelemetry::sdk::trace::TracerProviderFactory::Create(std::move(context));
  std::shared_ptr<opentelemetry::trace::TracerProvider> api_provider = provider;

  // Set the global trace provider
  opentelemetry::trace::Provider::SetTracerProvider(api_provider);

  // set global propagator
  opentelemetry::context::propagation::GlobalTextMapPropagator::SetGlobalPropagator(
      opentelemetry::nostd::shared_ptr<opentelemetry::context::propagation::TextMapPropagator>(
          new opentelemetry::trace::propagation::HttpTraceContext()));

  return provider;
}
```

익스포터는 기본 옵션으로 생성되므로, 내보내기 엔드포인트는 `OTEL_EXPORTER_OTLP_ENDPOINT` 환경 변수에서 읽으며 익스포터가 시그널 경로(예: `/v1/traces`)를 덧붙인다.

### 새 스팬 생성하기 {#create-new-spans}

`Tracer->StartSpan("spanName", attributes, options)`를 사용하여 새 스팬을 생성하고 시작할 수 있다. 스팬을 생성한 후에는 `Tracer->WithActiveSpan(span)`을 사용하여 활성 컨텍스트에 넣어야 한다. 스팬에 RPC 시맨틱 컨벤션 속성을 설정하는 `Convert` 함수에서 이 예제를 확인할 수 있다.

```cpp
std::string span_name = "Currency/Convert";
auto span =
    get_tracer("currency")->StartSpan(span_name,
                                  {{semconv::rpc::kRpcSystemName, semconv::rpc::RpcSystemNameValues::kGrpc},
                                   {semconv::rpc::kRpcMethod, "oteldemo.CurrencyService/Convert"},
                                   {semconv::rpc::kRpcResponseStatusCode, "OK"}},
                                  options);
auto scope = get_tracer("currency")->WithActiveSpan(span);
```

컬렉터의 `transform/sanitize_spans` 프로세서는 `set_semconv_span_name`을 사용하여 시맨틱 컨벤션에 따라 스팬 이름을 변경하므로, 이 스팬은 예거(Jaeger)에서 `Currency/Convert`가 아닌 `oteldemo.CurrencyService/Convert`로 표시된다. 원래 이름은 `original_span_name` 속성에 유지된다.

### 스팬에 속성 추가하기 {#adding-attributes-to-spans}

`Span->SetAttribute(key, value)`를 사용하여 스팬에 속성을 추가할 수 있다.

```cpp
span->SetAttribute("demo.exchange.from", from_code);
span->SetAttribute("demo.exchange.to", to_code);
```

### 스팬 이벤트 추가하기 {#add-span-events}

스팬 이벤트를 추가하려면 `Span->AddEvent(name)`을 사용한다.

```cpp
span->AddEvent("Conversion successful, response sent back");
```

### 스팬 상태 설정하기 {#set-span-status}

스팬 상태를 상황에 맞게 `Ok` 또는 `Error`로 설정한다.
`Span->SetStatus(status)`를 사용하여 설정할 수 있다.

```cpp
span->SetStatus(StatusCode::kOk);
```

### 트레이싱 컨텍스트 전파 {#tracing-context-propagation}

C++에서는 전파가 자동으로 처리되지 않는다. 호출자로부터 컨텍스트를 추출하고 이후
스팬에 전파 컨텍스트를 주입해야 한다. `GrpcServerCarrier` 클래스는 인바운드 gRPC
요청에서 컨텍스트를 추출하는 메서드를 정의하며, 이 메서드는 서비스 호출 구현에서
사용된다.

`GrpcServerCarrier` 클래스는 `tracer_common.h`에 다음과 같이 정의되어 있다.

```cpp
class GrpcServerCarrier : public opentelemetry::context::propagation::TextMapCarrier
{
public:
  GrpcServerCarrier(ServerContext *context) : context_(context) {}
  GrpcServerCarrier() = default;
  virtual opentelemetry::nostd::string_view Get(
      opentelemetry::nostd::string_view key) const noexcept override
  {
    auto it = context_->client_metadata().find(key.data());
    if (it != context_->client_metadata().end())
    {
      return it->second.data();
    }
    return "";
  }

  virtual void Set(opentelemetry::nostd::string_view key,
                   opentelemetry::nostd::string_view value) noexcept override
  {
   // 서버에서는 필요하지 않다
  }

  ServerContext *context_;
};
```

이 클래스는 `Convert` 메서드에서 컨텍스트를 추출하고 올바른 컨텍스트를 담는
`StartSpanOptions` 객체를 생성하는 데 사용되며, 해당 객체는 새 스팬을 생성할 때
사용된다.

```cpp
StartSpanOptions options;
options.kind = SpanKind::kServer;
GrpcServerCarrier carrier(context);

auto prop        = context::propagation::GlobalTextMapPropagator::GetGlobalPropagator();
auto current_ctx = context::RuntimeContext::GetCurrent();
auto new_context = prop->Extract(carrier, current_ctx);
options.parent   = GetSpan(new_context)->GetContext();
```

## 메트릭 {#metrics}

### 메트릭 초기화하기 {#initializing-metrics}

오픈텔레메트리 `MeterProvider`는 `main()`에서 `meter_common.h`에 정의된 `initMeter()` 함수를 사용하여 초기화한다. 메트릭은 주기적으로 메트릭을 내보내는 메트릭 리더를 거쳐 OTLP/HTTP 익스포터를 사용하여 내보낸다. 이 함수는 SDK `MeterProvider`를 반환하므로, 서버가 중지될 때 `main`에서 대기 중인 메트릭을 내보내고 종료할 수 있다.

```cpp
std::shared_ptr<metric_sdk::MeterProvider> initMeter()
{
  // Build MetricExporter
  otlp_exporter::OtlpHttpMetricExporterOptions otlpOptions;
  auto exporter = otlp_exporter::OtlpHttpMetricExporterFactory::Create(otlpOptions);

  // Build MeterProvider and Reader
  metric_sdk::PeriodicExportingMetricReaderOptions options;
  std::unique_ptr<metric_sdk::MetricReader> reader{
      new metric_sdk::PeriodicExportingMetricReader(std::move(exporter), options) };
  auto provider = std::make_shared<metric_sdk::MeterProvider>();
  provider->AddMetricReader(std::move(reader));
  std::shared_ptr<metrics_api::MeterProvider> api_provider = provider;
  metrics_api::Provider::SetMeterProvider(api_provider);
  return provider;
}
```

### IntCounter 시작하기 {#starting-intcounter}

`main()`에서 `meter_common.h`에 정의된 `initIntCounter()` 함수를 호출하여 전역 변수 `currency_counter`를 초기화한다.

```cpp
currency_counter = initIntCounter("demo.exchange.conversions", version);
```

이 함수는 주어진 이름에 `_counter`를 덧붙이므로, 카운터의 이름은 `demo.exchange.conversions_counter`가 된다.

```cpp
nostd::unique_ptr<metrics_api::Counter<uint64_t>> initIntCounter(std::string name, std::string version)
{
  std::string counter_name = name + "_counter";
  auto provider = metrics_api::Provider::GetMeterProvider();
  nostd::shared_ptr<metrics_api::Meter> meter = provider->GetMeter(name, version);
  auto int_counter = meter->CreateUInt64Counter(counter_name);
  return int_counter;
}
```

### 통화 변환 요청 수 세기 {#counting-currency-conversion-requests}

`CurrencyCounter()` 메서드는 다음과 같이 구현되어 있다.

```cpp
void CurrencyCounter(const std::string& to_code)
{
    std::map<std::string, std::string> labels = { {"demo.exchange.to", to_code} };
    auto labelkv = common::KeyValueIterableView<decltype(labels)>{ labels };
    currency_counter->Add(1, labelkv);
}
```

`Convert()` 함수가 호출될 때마다 `to_code`로 받은 통화 코드를 사용하여 변환 횟수를 세며, 이 코드는 `demo.exchange.to` 속성으로 기록된다.

```cpp
CurrencyCounter(to_code);
```

## 로그 {#logs}

오픈텔레메트리 `LoggerProvider`는 `main()`에서 `logger_common.h`에 정의된 `initLogger()` 함수를 사용하여 초기화한다. 로그 레코드는 배치 로그 레코드 프로세서를 거쳐 OTLP/HTTP 익스포터를 사용하여 내보낸다. 이 함수는 SDK `LoggerProvider`를 반환하므로, 서버가 중지될 때 `main`에서 이를 종료하여 대기 중인 로그 레코드를 모두 내보낼 수 있다.

```cpp
std::shared_ptr<logs_sdk::LoggerProvider> initLogger() {
  otlp::OtlpHttpLogRecordExporterOptions loggerOptions;
  auto exporter  = otlp::OtlpHttpLogRecordExporterFactory::Create(loggerOptions);
  auto processor = logs_sdk::BatchLogRecordProcessorFactory::Create(std::move(exporter), {});
  std::vector<std::unique_ptr<logs_sdk::LogRecordProcessor>> processors;
  processors.push_back(std::move(processor));
  auto context = logs_sdk::LoggerContextFactory::Create(std::move(processors));
  std::shared_ptr<logs_sdk::LoggerProvider> provider =
      logs_sdk::LoggerProviderFactory::Create(std::move(context));
  std::shared_ptr<logs::LoggerProvider> api_provider = provider;
  opentelemetry::logs::Provider::SetLoggerProvider(api_provider);
  return provider;
}
```

### LoggerProvider 사용하기 {#using-the-loggerprovider}

초기화된 로거 프로바이더는 `server.cpp`의 `main`에서 호출된다.

```cpp
logger = getLogger(name);
```

로거를 `logger`라는 전역 변수에 할당한다.

```cpp
nostd::shared_ptr<opentelemetry::logs::Logger> logger;
```

이후 코드 전반에서 로그를 한 줄 기록해야 할 때마다 이 변수를 사용한다. 각 로그 레코드에는 이벤트 이름, 명시적인 타임스탬프, 메시지, 그리고 필요한 경우 속성이 포함된다.

```cpp
logger->Info(eventName("currency.conversion"), std::chrono::system_clock::now(),
             "Conversion successful",
             opentelemetry::common::MakeAttributes(
                 {{"demo.exchange.from", from_code.c_str()},
                  {"demo.exchange.to", to_code.c_str()}}));
```

`eventName()` 헬퍼는 이벤트 이름을 `EventId`로 감싼다.

```cpp
EventId eventName(nostd::string_view name) {
  // The OTLP exporter ignores the numeric EventId and exports only the event name.
  // Use 0 to satisfy the C++ API; revisit when the C++ SDK provides guidance.
  return EventId{0, name};
}
```

이 서비스는 다음 이벤트 이름으로 로그 레코드를 생성한다.

- `currency.get_supported_currencies`: 지원되는 통화를 조회했다.
- `currency.conversion`: 변환에 성공했다.
- `currency.conversion_failed`: 변환에 실패했다(`Error` 심각도로 기록된다).
- `currency.server.ip_overwrite`: `IPV6_ENABLED`가 `true`이므로 수신 주소가 `[::]`로 변경되었다.
- `currency.server.started`: gRPC 서버가 시작되었다.
- `currency.server.stopping`: 서버가 `SIGINT` 또는 `SIGTERM`을 받아 종료하는 중이다.
