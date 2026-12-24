<!-- 원문: https://opentelemetry.io/docs/languages/cpp/instrumentation/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 계측

[계측](../../concepts/instrumentation/index.md)은 앱에 옵저버빌리티(observability)
코드를 직접 추가하는 행위를 의미한다.

앱을 계측하려면 해당 언어의 오픈텔레메트리(OpenTelemetry) SDK를 사용해야 한다.
그런 다음 SDK로 오픈텔레메트리를 초기화하고, API로 코드를 계측한다. 그러면
앱뿐만 아니라 설치한 라이브러리 중 계측 기능이 포함된 라이브러리에서도
텔레메트리를 내보낸다.

라이브러리를 계측하려면 해당 언어의 오픈텔레메트리 API 패키지만 설치한다.
라이브러리는 자체적으로 텔레메트리를 내보내지 않는다. 오픈텔레메트리 SDK를
사용하는 앱의 일부일 때만 텔레메트리를 내보낸다. 라이브러리를 계측하는 방법에
대한 자세한 내용은 [라이브러리](../../concepts/instrumentation/libraries.md)를
참고한다.

오픈텔레메트리 API와 SDK에 대한 자세한 내용은 [명세](https://opentelemetry.io/docs/specs/otel/)를
참고한다.

!!! note

    계측하려는 라이브러리의 소스 코드를 사용할 수 없는 경우 OpenTelemetry C++는 자동 계측을 지원하지 않는다.


## 설정 {#설정}

[시작하기 가이드](getting-started.md)의 지침에 따라 OpenTelemetry C++를 빌드한다.

## 트레이스 {#트레이스}

### 트레이싱 초기화하기 {#트레이싱-초기화하기}

```cpp
auto provider = opentelemetry::trace::Provider::GetTracerProvider();
auto tracer = provider->GetTracer("foo_library", "1.0.0");
```

첫 번째 단계에서 얻은 `TracerProvider`는 보통 OpenTelemetry C++ SDK가 제공하는 싱글턴 객체다. API 인터페이스의 특정 구현을 제공하는 데 사용된다. SDK를 사용하지 않는 경우 API는 `TracerProvider`의 기본 no-op 구현을 제공한다.

두 번째 단계에서 얻은 `Tracer`는 스팬을 생성하고 시작하는 데 필요하다.

### 스팬 시작하기 {#스팬-시작하기}

```cpp
auto span = tracer->StartSpan("HandleRequest");
```

이 코드는 스팬을 생성하고, 이름을 `"HandleRequest"`로 설정하고, 시작 시간을 현재 시간으로 설정한다. 스팬을 추가 데이터로 보강하는 데 사용할 수 있는 다른 작업은 API 문서를 참고한다.

### 스팬을 활성으로 표시하기 {#스팬을-활성으로-표시하기}

```cpp
auto scope = tracer->WithActiveSpan(span);
```

이 코드는 스팬을 활성으로 표시하고 `Scope` 객체를 반환한다. 스코프 객체는 스팬이 활성 상태로 유지되는 시간을 제어한다. 스팬은 스코프 객체의 수명 동안 활성 상태로 유지된다.

부모를 명시적으로 지정하지 않고 생성한 모든 스팬은 현재 활성 스팬을 부모로 갖기 때문에 활성 스팬의 개념은 중요하다. 부모가 없는 스팬을 루트 스팬이라고 한다.

### 중첩된 스팬 생성하기 {#중첩된-스팬-생성하기}

```cpp
auto outer_span = tracer->StartSpan("Outer operation");
auto outer_scope = tracer->WithActiveSpan(outer_span);
{
    auto inner_span = tracer->StartSpan("Inner operation");
    auto inner_scope = tracer->WithActiveSpan(inner_span);
    // ... perform inner operation
    inner_span->End();
}
// ... perform outer operation
outer_span->End();
```

스팬은 중첩될 수 있으며 다른 스팬과 부모-자식 관계를 가질 수 있다. 어떤 스팬이 활성 상태이면, 새로 생성된 스팬은 활성 스팬의 트레이스 ID와 그 밖의 컨텍스트 속성을 상속한다.

### 컨텍스트 전파 {#컨텍스트-전파}

```cpp
// set global propagator
opentelemetry::context::propagation::GlobalTextMapPropagator::SetGlobalPropagator(
    nostd::shared_ptr<opentelemetry::context::propagation::TextMapPropagator>(
        new opentelemetry::trace::propagation::HttpTraceContext()));

// get global propagator
HttpTextMapCarrier<opentelemetry::ext::http::client::Headers> carrier;
auto propagator =
    opentelemetry::context::propagation::GlobalTextMapPropagator::GetGlobalPropagator();

//inject context to headers
auto current_ctx = opentelemetry::context::RuntimeContext::GetCurrent();
propagator->Inject(carrier, current_ctx);

//Extract headers to context
auto current_ctx = opentelemetry::context::RuntimeContext::GetCurrent();
auto new_context = propagator->Extract(carrier, current_ctx);
auto remote_span = opentelemetry::trace::propagation::GetSpan(new_context);
```

`Context`에는 스팬 ID, 트레이스 ID, 플래그를 비롯하여 현재 활성 스팬의 메타데이터가 들어 있다. 컨텍스트 전파는 분산 트레이싱에서 이 컨텍스트를 서비스 경계 너머로, 보통 HTTP 헤더를 통해 전달하는 중요한 메커니즘이다. 오픈텔레메트리는 W3C Trace Context HTTP 헤더를 사용하여 원격 서비스로 컨텍스트를 전파하는 텍스트 기반 접근 방식을 제공한다.

### 더 읽을거리 {#더-읽을거리}

- [트레이스 API](https://opentelemetry-cpp.readthedocs.io/en/latest/otel_docs/namespace_opentelemetry__trace.html)
- [트레이스 SDK](https://opentelemetry-cpp.readthedocs.io/en/latest/otel_docs/namespace_opentelemetry__sdk__trace.html)
- [간단한 메트릭 예제](https://github.com/open-telemetry/opentelemetry-cpp/tree/main/examples/metrics_simple)

## 메트릭 {#메트릭}

### 익스포터와 리더 초기화하기 {#익스포터와-리더-초기화하기}

익스포터와 리더를 초기화한다. 여기서는 기본적으로 stdout에 출력하는 OStream 익스포터를 초기화한다. 리더는 집계 저장소(Aggregation Store)에서 주기적으로 메트릭을 수집하여 내보낸다.

```cpp
std::unique_ptr<opentelemetry::sdk::metrics::MetricExporter> exporter{new opentelemetry::exporters::OStreamMetricExporter};
std::unique_ptr<opentelemetry::sdk::metrics::MetricReader> reader{
    new opentelemetry::sdk::metrics::PeriodicExportingMetricReader(std::move(exporter), options)};
```

### 미터 공급자 초기화하기 {#미터-공급자-초기화하기}

MeterProvider를 초기화하고 리더를 추가한다. 이후 Meter 객체를 얻을 때 이를 사용한다.

```cpp
auto provider = std::shared_ptr<opentelemetry::metrics::MeterProvider>(new opentelemetry::sdk::metrics::MeterProvider());
auto p = std::static_pointer_cast<opentelemetry::sdk::metrics::MeterProvider>(provider);
p->AddMetricReader(std::move(reader));
```

### 카운터 생성하기 {#카운터-생성하기}

Meter에서 Counter 인스트루먼트를 생성하고 측정값을 기록한다. MeterProvider가 반환하는 모든 Meter 포인터는 같은 Meter를 가리킨다. 즉, 라이브러리 곳곳에 Meter를 계속 전달하지 않아도 Meter가 여러 함수에서 수집한 메트릭을 결합할 수 있다.

```cpp
auto meter = provider->GetMeter(name, "1.2.0");
auto double_counter = meter->CreateDoubleCounter(counter_name);
// Create a label set which annotates metric values
std::map<std::string, std::string> labels = {{"key", "value"}};
auto labelkv = common::KeyValueIterableView<decltype(labels)>{labels};
double_counter->Add(val, labelkv);
```

### 히스토그램 생성하기 {#히스토그램-생성하기}

미터에서 히스토그램 인스트루먼트를 생성하고 측정값을 기록한다.

```cpp
auto meter = provider->GetMeter(name, "1.2.0");
auto histogram_counter = meter->CreateDoubleHistogram("histogram_name");
histogram_counter->Record(val, labelkv);
```

### 관찰 가능한 카운터 생성하기 {#관찰-가능한-카운터-생성하기}

미터에서 관찰 가능한 카운터 인스트루먼트를 생성하고 콜백을 추가한다. 콜백은 메트릭 수집 중에 측정값을 기록하는 데 사용된다. 수집이 이루어지는 동안 Instrument 객체를 활성 상태로 유지해야 한다.

```cpp
auto meter = provider->GetMeter(name, "1.2.0");
auto counter = meter->CreateDoubleObservableCounter(counter_name);
counter->AddCallback(MeasurementFetcher::Fetcher, nullptr);
```

### 뷰 생성하기 {#뷰-생성하기}

#### 카운터 인스트루먼트를 합계 집계에 매핑하기 {#카운터-인스트루먼트를-합계-집계에-매핑하기}

Counter 인스트루먼트를 합계 집계(Sum Aggregation)에 매핑하는 뷰를 생성한다. 이 뷰를 공급자에 추가한다. 사용자 정의 집계 구성과 속성 프로세서를 추가하려는 경우가 아니라면 뷰 생성은 선택 사항이다. 뷰가 없으면 메트릭 SDK가 인스트루먼트와 집계 사이의 기본 매핑으로 뷰를 생성한다.

```cpp
std::unique_ptr<opentelemetry::sdk::metrics::InstrumentSelector> instrument_selector{
    new opentelemetry::sdk::metrics::InstrumentSelector(opentelemetry::sdk::metrics::InstrumentType::kCounter, "counter_name")};
std::unique_ptr<opentelemetry::sdk::metrics::MeterSelector> meter_selector{
    new opentelemetry::sdk::metrics::MeterSelector(name, version, schema)};
std::unique_ptr<opentelemetry::sdk::metrics::View> sum_view{
    new opentelemetry::sdk::metrics::View{name, "description", opentelemetry::sdk::metrics::AggregationType::kSum}};
p->AddView(std::move(instrument_selector), std::move(meter_selector), std::move(sum_view));
```

#### 히스토그램 인스트루먼트를 히스토그램 집계에 매핑하기 {#히스토그램-인스트루먼트를-히스토그램-집계에-매핑하기}

```cpp
std::unique_ptr<opentelemetry::sdk::metrics::InstrumentSelector> histogram_instrument_selector{
    new opentelemetry::sdk::metrics::InstrumentSelector(opentelemetry::sdk::metrics::InstrumentType::kHistogram, "histogram_name")};
std::unique_ptr<opentelemetry::sdk::metrics::MeterSelector> histogram_meter_selector{
    new opentelemetry::sdk::metrics::MeterSelector(name, version, schema)};
std::unique_ptr<opentelemetry::sdk::metrics::View> histogram_view{
    new opentelemetry::sdk::metrics::View{name, "description", opentelemetry::sdk::metrics::AggregationType::kHistogram}};
p->AddView(std::move(histogram_instrument_selector), std::move(histogram_meter_selector),
    std::move(histogram_view));
```

#### 관찰 가능한 카운터 인스트루먼트를 합계 집계에 매핑하기 {#관찰-가능한-카운터-인스트루먼트를-합계-집계에-매핑하기}

```cpp
std::unique_ptr<opentelemetry::sdk::metrics::InstrumentSelector> observable_instrument_selector{
    new opentelemetry::sdk::metrics::InstrumentSelector(opentelemetry::sdk::metrics::InstrumentType::kObservableCounter,
                                     "observable_counter_name")};
std::unique_ptr<opentelemetry::sdk::metrics::MeterSelector> observable_meter_selector{
  new opentelemetry::sdk::metrics::MeterSelector(name, version, schema)};
std::unique_ptr<opentelemetry::sdk::metrics::View> observable_sum_view{
  new opentelemetry::sdk::metrics::View{name, "description", opentelemetry::sdk::metrics::AggregationType::kSum}};
p->AddView(std::move(observable_instrument_selector), std::move(observable_meter_selector),
         std::move(observable_sum_view));
```

### 더 읽을거리 {#더-읽을거리-1}

- [메트릭 API](https://opentelemetry-cpp.readthedocs.io/en/latest/otel_docs/namespace_opentelemetry__metrics.html#)
- [메트릭 SDK](https://opentelemetry-cpp.readthedocs.io/en/latest/otel_docs/namespace_opentelemetry__sdk__metrics.html)
- [간단한 메트릭 예제](https://github.com/open-telemetry/opentelemetry-cpp/tree/main/examples/metrics_simple)

## 로그 {#로그}

### 익스포터와 프로세서 초기화하기 {#익스포터와-프로세서-초기화하기}

익스포터와 프로세서를 초기화한다. 여기서는 기본적으로 로그 레코드를 stdout에 출력하는 OStream 익스포터를 초기화한다. 프로세서는 LogRecord가 익스포터에 도달하기 전에 내보낼 수 있는 표현으로 변환하는 역할을 한다.

```cpp
auto exporter = opentelemetry::exporter::logs::OStreamLogRecordExporterFactory::Create();
auto processor =
    opentelemetry::sdk::logs::SimpleLogRecordProcessorFactory::Create(std::move(exporter));
```

### 로거 공급자 등록하기 {#로거-공급자-등록하기}

`LoggerProviderFactory`를 사용하여 `LoggerProvider`를 생성하고 전역 공급자로 등록한다. 팩토리는 `unique_ptr`를 반환하지만 `SetLoggerProvider`는 `shared_ptr`를 기대한다는 점에 유의한다. 공급자를 사용하여 `Logger` 객체를 얻는다. 로거에 이름을 지정하여 로그를 내보내는 컴포넌트를 식별할 수 있다.

```cpp
// LoggerProviderFactory::Create returns a unique_ptr;
// wrap it in a shared_ptr for SetLoggerProvider
std::shared_ptr<opentelemetry::logs::LoggerProvider> provider(
    opentelemetry::sdk::logs::LoggerProviderFactory::Create(std::move(processor)));
opentelemetry::logs::Provider::SetLoggerProvider(provider);
auto logger = provider->GetLogger(name, "1.0.0");
```

### 로그 레코드 내보내기 {#로그-레코드-내보내기}

얻은 로거를 사용하여 구조화된 로그 레코드를 내보낸다. 지원되는 심각도 값에는 `kTrace`, `kDebug`, `kInfo`, `kWarn`, `kError`, `kFatal`이 있다.

선택적으로, 스팬을 스코프에 추가하고 그 스코프 안에서 로그를 남기는 방식으로 **암시적으로**, 또는 트레이스 ID, 스팬 ID, 플래그를 전달하는 방식으로 **명시적으로** 로그 레코드를 트레이스 컨텍스트로 보강한다.

#### 활성 스팬 스코프 사용하기 {#활성-스팬-스코프-사용하기}

스팬을 스코프에 추가하여 현재 활성 런타임 컨텍스트를 설정하면, 그 스코프 안에서 내보내는 모든 로그 레코드가 자동으로 스팬 컨텍스트 메타데이터를 갖는다.

```cpp
{
  auto span = get_tracer()->StartSpan("HandleRequest");
  auto scope = opentelemetry::trace::Scope{span};
  // This log record gets trace_id, span_id, and trace_flags, etc.
  // from the active scope
  logger->Info("Handling request");
}
```

#### 명시적 트레이스 컨텍스트 사용하기 {#명시적-트레이스-컨텍스트-사용하기}

트레이스 컨텍스트를 명시적으로 전달할 수도 있다.

```cpp
auto span = get_tracer()->StartSpan("HandleRequest");
auto ctx = span->GetContext();
logger->Info("Handling request", ctx.trace_id(), ctx.span_id(), ctx.trace_flags());
```

### 더 읽을거리 {#더-읽을거리-2}

- [로그 API](https://opentelemetry.io/docs/specs/otel/logs/api/)
- [로그 SDK](https://opentelemetry.io/docs/specs/otel/logs/sdk/)
- [샘플 로그 예제](https://github.com/open-telemetry/opentelemetry-cpp/tree/main/examples/logs_simple)

## 다음 단계 {#다음-단계}

또한 하나 이상의 텔레메트리 백엔드로 [텔레메트리 데이터를 내보내도록](exporters.md) 적절한 익스포터를 구성하는 것이 좋다.
