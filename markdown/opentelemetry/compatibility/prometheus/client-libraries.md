<!-- 원문: https://opentelemetry.io/docs/compatibility/prometheus/client-libraries/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Prometheus 클라이언트 라이브러리와 오픈텔레메트리 비교

!!! note

    이 페이지는 Java와 Go를 다룬다. 다른 언어의 예시는 추가될 예정이다.


이 가이드는 [Prometheus 클라이언트 라이브러리](https://prometheus.io/docs/instrumenting/clientlibs/)에 익숙하고 오픈텔레메트리 메트릭 API와 SDK에서 그에 상응하는 패턴을 이해하려는 개발자를 위한 것이다. 가장 일반적인 패턴을 다루지만 모든 것을 망라하지는 않는다.

## 개념상의 차이 {#개념상의-차이}

코드를 살펴보기 전에 두 시스템 사이의 몇 가지 구조적 차이를 이해하면 도움이 된다. 두 시스템 간의 전체 변환 규칙은 [Prometheus 및 OpenMetrics 호환성](https://opentelemetry.io/docs/specs/otel/compatibility/prometheus_and_openmetrics/) 명세에 문서화되어 있다. 이 섹션에서는 새 계측 코드를 작성하는 데 가장 관련이 깊은 차이를 다룬다.

### 레지스트리(MeterProvider) {#레지스트리meterprovider}

Prometheus에서 메트릭은 레지스트리에 등록되며, 기본적으로는 전역 레지스트리에 등록된다. 코드 어디에서나 메트릭을 선언할 수 있고, 등록되면 스크레이핑할 수 있게 된다. 익스포터(HTTP 서버 또는 OTLP 푸시)는 별도의 독립적인 단계로 레지스트리에 연결된다.

오픈텔레메트리에서 `MeterProvider`와 `Meter`는 메트릭 API의 일부다. `MeterProvider`에서 라이브러리나 컴포넌트로 범위가 지정된 `Meter`를 얻고, 그 `Meter`로 인스트루먼트를 생성한다. 이러한 측정값이 어떻게 처리되는지, 즉 어떤 익스포터가 받는지, 어떻게 집계되는지, 어떤 일정으로 처리되는지는 `MeterProvider`에 바인딩된 SDK와 그 구성이 결정하며, 이는 계측 코드 자체와 분리되어 있다([API와 SDK](#otel-api-and-sdk) 참고).

Prometheus와 마찬가지로 오픈텔레메트리는 전역 `MeterProvider`(계측 코드에서 명시적으로 연결할 필요가 없음)와, 이를 지원하는 라이브러리에 전달할 수 있는 명시적인 `MeterProvider` 인스턴스를 모두 지원한다.

### 레이블 이름(속성) {#레이블-이름속성}

Prometheus에서는 메트릭을 생성할 때 레이블 *이름*을 선언해야 한다. 레이블 *값*은 기록할 때 `labelValues(...)`를 통해 바인딩된다.

오픈텔레메트리에는 레이블을 미리 선언하는 과정이 없다. 속성의 키와 값은 측정할 때 `Attributes`를 통해 함께 제공된다.

### 이름 규칙 {#이름-규칙}

Prometheus는 `snake_case` 메트릭 이름을 사용한다. 카운터 이름은 `_total`로 끝난다. 모든 메트릭이 평평한 전역 네임스페이스를 공유하므로, 충돌을 피하기 위해 관례적으로 Prometheus 메트릭 이름 앞에 애플리케이션이나 라이브러리 이름을 붙인다(예: `smart_home_hvac_on_seconds_total`).

오픈텔레메트리는 관례적으로 [점으로 구분된 이름](https://opentelemetry.io/docs/specs/semconv/general/naming/)을 사용한다. 소유권과 네임스페이스는 계측 범위(`Meter` 이름, 예: `smart.home`)에 담기므로 메트릭 이름 자체에는 접두사가 필요하지 않다(예: `hvac.on`). Prometheus로 내보낼 때 익스포터는 이름을 변환한다. 점은 밑줄이 되고, 단위 약어는 전체 단어로 확장되며(예: `s` → `seconds`), 카운터에는 `_total` 접미사가 붙는다. 단위가 `s`이고 이름이 `hvac.on`인 오픈텔레메트리 카운터는 `hvac_on_seconds_total`로 내보내진다. 이름 변환 규칙 전체는 [호환성 명세](https://opentelemetry.io/docs/specs/otel/compatibility/prometheus_and_openmetrics/)를 참고한다. 변환 전략은 구성할 수 있다. 예를 들어 UTF-8 문자를 유지하거나 단위 및 타입 접미사를 생략할 수 있다. 자세한 내용은 [Prometheus 익스포터](https://opentelemetry.io/docs/specs/otel/metrics/sdk_exporters/prometheus/) 구성 레퍼런스를 참고한다.

### 상태를 갖는 인스트루먼트와 콜백 인스트루먼트 {#상태를-갖는-인스트루먼트와-콜백-인스트루먼트}

두 시스템 모두 두 가지 기록 방식을 지원한다.

- **Prometheus**는 자체 누적값을 유지하는 *상태를 갖는(stateful)* 인스트루먼트(`Counter`, `Gauge`)와, 스크레이프 시점에 콜백을 호출해 현재 값을 반환하는 함수 기반 인스트루먼트를 구분한다. 이름은 클라이언트 라이브러리마다 다르다(Go에서는 `GaugeFunc`/`CounterFunc`, Java에서는 `GaugeWithCallback`/`CounterWithCallback`).
- **오픈텔레메트리**는 이를 *동기(synchronous)* (카운터, 히스토그램 등)와 *비동기(asynchronous)* (등록된 콜백을 통해 관측)라고 부른다. 의미는 같다.

또한 Prometheus의 `Gauge`는 서로 다른 두 가지 OTel 인스트루먼트 타입에 해당한다. 합산할 수 없는 값(예: 온도)에는 `Gauge`, 증가하거나 감소할 수 있는 합산 가능한 값(예: 활성 연결)에는 `UpDownCounter`를 사용한다. 자세한 내용은 [게이지](#gauge)를 참고한다.

### OTel: API와 SDK {#otel-api와-sdk}

오픈텔레메트리는 **API** 패키지와 **SDK** 패키지라는 2계층 설계로 계측과 구성을 분리한다. API는 메트릭을 기록하는 데 사용하는 인터페이스를 정의한다. SDK는 구현, 즉 구체적인 프로바이더, 익스포터, 처리 파이프라인을 제공한다.

계측 코드는 API에만 의존해야 한다. SDK는 애플리케이션을 시작할 때 한 번 구성하고, 코드베이스의 나머지 부분에 전달되는 API 참조에 연결한다. 이렇게 하면 계측 라이브러리 코드가 특정 SDK 버전과 분리된 상태로 유지되며, 테스트를 위해 아무 동작도 하지 않는(no-op) 구현으로 바꾸기도 간단해진다.

### OTel: 계측 범위 {#otel-계측-범위}

Prometheus 메트릭은 전역적이다. 한 프로세스의 모든 메트릭은 이름과 레이블로만 식별되며 동일한 평평한 네임스페이스를 공유한다.

오픈텔레메트리는 각 인스트루먼트 그룹의 범위를 `Meter`로 지정하며, 이는 이름과 선택적인 버전으로 식별된다(예: `smart.home`). Prometheus로 내보낼 때 범위의 이름과 버전은 모든 메트릭 포인트에 `otel_scope_name`과 `otel_scope_version` 레이블로 추가된다. 추가적인 범위 속성도 `otel_scope_[attr name]`이라는 이름의 레이블로 추가된다. 이러한 레이블은 자동으로 나타나며 Prometheus를 쓰던 사용자에게는 낯설 수 있다. 익스포터의 `without_scope_info` 옵션으로 이를 생략할 수 있다. 자세한 내용은 [Prometheus 익스포터](https://opentelemetry.io/docs/specs/otel/metrics/sdk_exporters/prometheus/) 구성 레퍼런스를 참고한다. 범위 정보를 생략하는 것은 각 메트릭 이름이 단일 범위에서만 생성될 때만 안전하다는 점에 유의한다. 두 범위가 같은 이름의 메트릭을 방출하면 범위 레이블이 둘을 구분하는 유일한 수단이다. 이 레이블이 없으면 출처를 구별할 방법이 없는 중복 시계열이 생기고, 이는 Prometheus에서 유효하지 않은 출력을 만들어 낸다.

### OTel: 집계 시간성 {#otel-집계-시간성}

Prometheus 메트릭은 항상 누적(cumulative)이다. 오픈텔레메트리는 누적 시간성과 델타(delta) 시간성을 모두 지원하지만, Prometheus 익스포터는 모든 인스트루먼트에 누적을 강제한다. Prometheus에서 마이그레이션하는 개발자는 이를 의식할 필요가 없다. 이미 의존하고 있는 동작이 그대로 유지된다.

### OTel: 리소스 속성 {#otel-리소스-속성}

Prometheus는 `job`과 `instance` 레이블로 스크레이프 대상을 식별하며, 이 레이블은 스크레이프 시점에 Prometheus 서버가 추가한다.

오픈텔레메트리에는 `Resource`가 있다. 이는 프로세스에서 나오는 모든 텔레메트리에 첨부되는 구조화된 메타데이터로, `service.name`과 `service.instance.id` 같은 속성을 가진다. Prometheus로 내보낼 때 익스포터는 리소스 속성을 `job`과 `instance` 레이블에 매핑하고, 나머지 속성은 `target_info` 메트릭으로 노출한다(`target_info`는 OpenMetrics 1.0 관례이다. 현재 Prometheus에서 이를 직접 방출하고 있다면, OTel에서 그에 상응하는 방법은 리소스 속성을 설정하는 것이다). 정확한 매핑 규칙은 [호환성 명세](https://opentelemetry.io/docs/specs/otel/compatibility/prometheus_and_openmetrics/)를 참고한다. `target_info` 메트릭은 `without_target_info`로 생략할 수 있고, 특정 리소스 속성은 `with_resource_constant_labels`로 메트릭 수준 레이블로 승격할 수 있다. 자세한 내용은 [Prometheus 익스포터](https://opentelemetry.io/docs/specs/otel/metrics/sdk_exporters/prometheus/) 구성 레퍼런스를 참고한다.

## 초기화 {#initialization}

아래 예시는 두 가지 주요 배포 패턴인 Prometheus 스크레이프 엔드포인트 노출과 OTLP 엔드포인트로의 푸시를 다룬다.

### Prometheus 스크레이프 엔드포인트 노출하기 {#prometheus-스크레이프-엔드포인트-노출하기}

=== "Java"

    Prometheus


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.Counter;
    import io.prometheus.metrics.exporter.httpserver.HTTPServer;
    import java.io.IOException;

    public class PrometheusScrapeInit {
      public static void main(String[] args) throws IOException, InterruptedException {
        // Create a counter and register it with the default PrometheusRegistry.
        Counter doorOpens =
            Counter.builder()
                .name("door_opens_total")
                .help("Total number of times a door has been opened")
                .labelNames("door")
                .register();

        // Start the HTTP server; Prometheus scrapes http://localhost:9464/metrics.
        HTTPServer server = HTTPServer.builder().port(9464).buildAndStart();
        Runtime.getRuntime().addShutdownHook(new Thread(server::close));

        doorOpens.labelValues("front").inc();

        Thread.currentThread().join(); // sleep forever
      }
    }
    ```

    OpenTelemetry


    ```java
    package otel;

    import io.opentelemetry.api.OpenTelemetry;
    import io.opentelemetry.api.common.AttributeKey;
    import io.opentelemetry.api.common.Attributes;
    import io.opentelemetry.api.metrics.LongCounter;
    import io.opentelemetry.api.metrics.Meter;
    import io.opentelemetry.exporter.prometheus.PrometheusHttpServer;
    import io.opentelemetry.sdk.OpenTelemetrySdk;
    import io.opentelemetry.sdk.metrics.SdkMeterProvider;

    public class OtelScrapeInit {
      // Preallocate attribute keys and, when values are static, entire Attributes objects.
      private static final AttributeKey<String> DOOR = AttributeKey.stringKey("door");
      private static final Attributes FRONT_DOOR = Attributes.of(DOOR, "front");

      public static void main(String[] args) throws InterruptedException {
        // Configure the SDK: register a Prometheus reader that serves /metrics.
        OpenTelemetrySdk sdk =
            OpenTelemetrySdk.builder()
                .setMeterProvider(
                    SdkMeterProvider.builder()
                        .registerMetricReader(PrometheusHttpServer.builder().setPort(9464).build())
                        .build())
                .build();
        Runtime.getRuntime().addShutdownHook(new Thread(sdk::close));

        // Instrumentation code uses the OpenTelemetry API type, not the SDK type directly.
        OpenTelemetry openTelemetry = sdk;

        // Metrics are served at http://localhost:9464/metrics.
        Meter meter = openTelemetry.getMeter("smart.home");
        LongCounter doorOpens =
            meter
                .counterBuilder("door.opens")
                .setDescription("Total number of times a door has been opened")
                .build();

        doorOpens.add(1, FRONT_DOOR);

        Thread.currentThread().join(); // sleep forever
      }
    }
    ```

=== "Go"

    Prometheus


    ```go
    package main

    import (
    	"net/http"

    	"github.com/prometheus/client_golang/prometheus"
    	"github.com/prometheus/client_golang/prometheus/promhttp"
    )

    func main() {
    	// Create a counter and register it with a custom registry.
    	reg := prometheus.NewRegistry()
    	doorOpens := prometheus.NewCounterVec(prometheus.CounterOpts{
    		Name: "door_opens_total",
    		Help: "Total number of times a door has been opened",
    	}, []string{"door"})
    	reg.MustRegister(doorOpens)

    	// Prometheus scrapes http://localhost:9464/metrics.
    	http.Handle("/metrics", promhttp.HandlerFor(reg, promhttp.HandlerOpts{}))
    	go http.ListenAndServe(":9464", nil) //nolint:errcheck

    	doorOpens.WithLabelValues("front").Inc()

    	select {} // sleep forever
    }
    ```

    OpenTelemetry


    ```go
    package main

    import (
    	"context"
    	"net/http"

    	"github.com/prometheus/client_golang/prometheus/promhttp"
    	"go.opentelemetry.io/otel/attribute"
    	"go.opentelemetry.io/otel/exporters/prometheus"
    	"go.opentelemetry.io/otel/metric"
    	sdkmetric "go.opentelemetry.io/otel/sdk/metric"
    )

    func main() {
    	ctx := context.Background()
    	// Configure the SDK: register a Prometheus reader that serves /metrics.
    	exporter, err := prometheus.New()
    	if err != nil {
    		panic(err)
    	}
    	provider := sdkmetric.NewMeterProvider(sdkmetric.WithReader(exporter))
    	defer provider.Shutdown(ctx) //nolint:errcheck

    	// Metrics are served at http://localhost:9464/metrics.
    	http.Handle("/metrics", promhttp.Handler())
    	go http.ListenAndServe(":9464", nil) //nolint:errcheck

    	// Instrumentation code uses the API, not the SDK, directly.
    	meter := provider.Meter("smart.home")
    	doorOpens, err := meter.Int64Counter("door.opens",
    		metric.WithDescription("Total number of times a door has been opened"))
    	if err != nil {
    		panic(err)
    	}

    	doorOpens.Add(ctx, 1, metric.WithAttributes(attribute.String("door", "front")))

    	select {} // sleep forever
    }
    ```


### OTLP 엔드포인트로 메트릭 푸시하기 {#otlp-엔드포인트로-메트릭-푸시하기}

=== "Java"

    Prometheus


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.Counter;
    import io.prometheus.metrics.exporter.opentelemetry.OpenTelemetryExporter;

    public class PrometheusOtlpInit {
      public static void main(String[] args) throws Exception {
        // Create a counter and register it with the default PrometheusRegistry.
        Counter doorOpens =
            Counter.builder()
                .name("door_opens_total")
                .help("Total number of times a door has been opened")
                .labelNames("door")
                .register();

        // Start the OTLP exporter. It reads from the default PrometheusRegistry and
        // pushes metrics to the configured endpoint on a fixed interval.
        OpenTelemetryExporter exporter =
            OpenTelemetryExporter.builder()
                .protocol("http/protobuf")
                .endpoint("http://localhost:4318")
                .intervalSeconds(60)
                .buildAndStart();
        Runtime.getRuntime().addShutdownHook(new Thread(exporter::close));

        doorOpens.labelValues("front").inc();

        Thread.currentThread().join(); // sleep forever
      }
    }
    ```

    OpenTelemetry


    ```java
    package otel;

    import io.opentelemetry.api.OpenTelemetry;
    import io.opentelemetry.api.metrics.LongCounter;
    import io.opentelemetry.api.metrics.Meter;
    import io.opentelemetry.exporter.otlp.http.metrics.OtlpHttpMetricExporter;
    import io.opentelemetry.sdk.OpenTelemetrySdk;
    import io.opentelemetry.sdk.metrics.SdkMeterProvider;
    import io.opentelemetry.sdk.metrics.export.PeriodicMetricReader;
    import java.time.Duration;

    public class OtelOtlpInit {
      public static void main(String[] args) throws InterruptedException {
        // Configure the SDK: export metrics over OTLP/HTTP on a fixed interval.
        OpenTelemetrySdk sdk =
            OpenTelemetrySdk.builder()
                .setMeterProvider(
                    SdkMeterProvider.builder()
                        .registerMetricReader(
                            PeriodicMetricReader.builder(
                                    OtlpHttpMetricExporter.builder()
                                        .setEndpoint("http://localhost:4318")
                                        .build())
                                .setInterval(Duration.ofSeconds(60))
                                .build())
                        .build())
                .build();
        Runtime.getRuntime().addShutdownHook(new Thread(sdk::close));

        // Instrumentation code uses the OpenTelemetry API type, not the SDK type directly.
        OpenTelemetry openTelemetry = sdk;

        Meter meter = openTelemetry.getMeter("smart.home");
        LongCounter doorOpens =
            meter
                .counterBuilder("door.opens")
                .setDescription("Total number of times a door has been opened")
                .build();

        doorOpens.add(1);

        Thread.currentThread().join(); // sleep forever
      }
    }
    ```

=== "Go"

    Prometheus

    Prometheus Go 클라이언트 라이브러리에는 OTLP 푸시 익스포터가 포함되어 있지 않다.

    OpenTelemetry


    ```go
    package main

    import (
    	"context"

    	"go.opentelemetry.io/otel/attribute"
    	"go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp"
    	"go.opentelemetry.io/otel/metric"
    	sdkmetric "go.opentelemetry.io/otel/sdk/metric"
    )

    func main() {
    	ctx := context.Background()
    	// Configure the SDK: export metrics over OTLP/HTTP on a fixed interval.
    	// The endpoint defaults to localhost:4318 and can be configured via
    	// the OTEL_EXPORTER_OTLP_ENDPOINT environment variable.
    	exporter, err := otlpmetrichttp.New(ctx)
    	if err != nil {
    		panic(err)
    	}
    	provider := sdkmetric.NewMeterProvider(
    		sdkmetric.WithReader(sdkmetric.NewPeriodicReader(exporter)),
    	)
    	defer provider.Shutdown(ctx) //nolint:errcheck

    	meter := provider.Meter("smart.home")
    	doorOpens, err := meter.Int64Counter("door.opens",
    		metric.WithDescription("Total number of times a door has been opened"))
    	if err != nil {
    		panic(err)
    	}

    	doorOpens.Add(ctx, 1, metric.WithAttributes(attribute.String("door", "front")))

    	select {} // sleep forever
    }
    ```


## 카운터 {#counter}

카운터는 단조 증가하는 값을 기록한다. Prometheus의 `Counter`는 오픈텔레메트리의 `Counter` 인스트루먼트에 대응한다.

- **단위 표기**: Prometheus는 메트릭 이름에 단위를 넣는다(`hvac_on_seconds_total`). 오픈텔레메트리는 이름(`hvac.on`)과 단위(`s`)를 분리하며, Prometheus 익스포터가 단위 접미사를 자동으로 덧붙인다.

### 카운터 {#카운터}

Prometheus의 `Counter`에는 오픈텔레메트리에 상응하는 것이 없는 두 가지 시계열 관리 기능이 있다.

- **시계열 사전 초기화**: Prometheus 클라이언트는 레이블 값 조합을 미리 초기화하여, 아직 아무것도 기록되지 않았어도 스크레이프 출력에 값 0으로 나타나게 할 수 있다. 오픈텔레메트리에는 상응하는 기능이 없으며, 데이터 포인트는 첫 `add()` 호출 때 처음 나타난다.
- **시계열 사전 바인딩**: Prometheus 클라이언트에서는 `labelValues()`의 결과를 캐시하여 특정 레이블 값 조합에 미리 바인딩할 수 있다. 이후 호출은 내부 시계열 조회를 건너뛰고 데이터 포인트로 바로 간다. 오픈텔레메트리에는 상응하는 기능이 없지만 [논의가 진행 중](https://github.com/open-telemetry/opentelemetry-specification/issues/4126)이다.

=== "Java"

    Prometheus


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.Counter;

    public class PrometheusCounter {
      public static void counterUsage() {
        Counter hvacOnTime =
            Counter.builder()
                .name("hvac_on_seconds_total")
                .help("Total time the HVAC system has been running, in seconds")
                .labelNames("zone")
                .register();

        // Pre-bind to label value sets: subsequent calls go directly to the data point,
        // skipping the internal series lookup.
        var upstairs = hvacOnTime.labelValues("upstairs");
        var downstairs = hvacOnTime.labelValues("downstairs");

        upstairs.inc(127.5);
        downstairs.inc(3600.0);

        // Pre-initialize zones so they appear in /metrics with value 0 on startup.
        hvacOnTime.initLabelValues("basement");
      }
    }
    ```

    OpenTelemetry


    ```java
    package otel;

    import io.opentelemetry.api.OpenTelemetry;
    import io.opentelemetry.api.common.AttributeKey;
    import io.opentelemetry.api.common.Attributes;
    import io.opentelemetry.api.metrics.DoubleCounter;
    import io.opentelemetry.api.metrics.Meter;

    public class OtelCounter {
      // Preallocate attribute keys and, when values are static, entire Attributes objects.
      private static final AttributeKey<String> ZONE = AttributeKey.stringKey("zone");
      private static final Attributes UPSTAIRS = Attributes.of(ZONE, "upstairs");
      private static final Attributes DOWNSTAIRS = Attributes.of(ZONE, "downstairs");

      public static void counterUsage(OpenTelemetry openTelemetry) {
        Meter meter = openTelemetry.getMeter("smart.home");
        // HVAC on-time is fractional — use ofDoubles() to get a DoubleCounter.
        // No upfront label declaration: attributes are provided at record time.
        DoubleCounter hvacOnTime =
            meter
                .counterBuilder("hvac.on")
                .setDescription("Total time the HVAC system has been running")
                .setUnit("s")
                .ofDoubles()
                .build();

        hvacOnTime.add(127.5, UPSTAIRS);
        hvacOnTime.add(3600.0, DOWNSTAIRS);
      }
    }
    ```

    주요 차이점:

    - `inc(value)` → `add(value)`. Prometheus와 달리 오픈텔레메트리에서는 값을 명시해야 하며, 인수 없는 `inc()` 단축형은 없다.
    - 오픈텔레메트리는 `LongCounter`(정수, 기본값)와 `DoubleCounter`(`.ofDoubles()` 사용, 소수 값)를 구분한다. Prometheus는 단일 `Counter` 타입을 사용한다.
    - 핫 패스에서 호출마다 할당이 일어나지 않도록 `AttributeKey` 인스턴스(항상)와 `Attributes` 객체(값이 정적일 때)를 미리 할당한다.

=== "Go"

    Prometheus


    ```go
    package main

    import "github.com/prometheus/client_golang/prometheus"

    var hvacOnTime = prometheus.NewCounterVec(prometheus.CounterOpts{
    	Name: "hvac_on_seconds_total",
    	Help: "Total time the HVAC system has been running, in seconds",
    }, []string{"zone"})

    func prometheusCounterUsage(reg *prometheus.Registry) {
    	reg.MustRegister(hvacOnTime)

    	// Pre-bind to label value sets: subsequent calls avoid the series lookup.
    	upstairs := hvacOnTime.WithLabelValues("upstairs")
    	downstairs := hvacOnTime.WithLabelValues("downstairs")

    	upstairs.Add(127.5)
    	downstairs.Add(3600.0)

    	// Pre-initialize a series so it appears in /metrics with value 0.
    	hvacOnTime.WithLabelValues("basement")
    }
    ```

    OpenTelemetry


    ```go
    package main

    import (
    	"context"

    	"go.opentelemetry.io/otel/attribute"
    	"go.opentelemetry.io/otel/metric"
    )

    // Preallocate attribute options when values are static to avoid per-call allocation.
    var (
    	zoneUpstairsOpts   = []metric.AddOption{metric.WithAttributes(attribute.String("zone", "upstairs"))}
    	zoneDownstairsOpts = []metric.AddOption{metric.WithAttributes(attribute.String("zone", "downstairs"))}
    )

    func otelCounterUsage(ctx context.Context, meter metric.Meter) {
    	// No upfront label declaration: attributes are provided at record time.
    	hvacOnTime, err := meter.Float64Counter("hvac.on",
    		metric.WithDescription("Total time the HVAC system has been running"),
    		metric.WithUnit("s"))
    	if err != nil {
    		panic(err)
    	}

    	hvacOnTime.Add(ctx, 127.5, zoneUpstairsOpts...)
    	hvacOnTime.Add(ctx, 3600.0, zoneDownstairsOpts...)
    }
    ```

    주요 차이점:

    - `Add(value)` → `Add(ctx, value, metric.WithAttributes(...))`. 모든 인스트루먼트 호출은 첫 번째 인수로 `context.Context`를 요구한다.
    - Go에서 `meter.Float64Counter`와 `meter.Int64Counter`는 별개의 메서드다. Prometheus는 단일 `Counter` 타입을 사용한다.
    - 인스트루먼트를 생성하면 `(Instrument, error)`가 반환되며 오류를 반드시 처리해야 한다.


### 콜백(비동기) 카운터 {#콜백비동기-카운터}

총계를 장치나 런타임 같은 외부 소스가 유지하고 있어서, 직접 증가시키지 않고 수집 시점에 관측하려는 경우 콜백 카운터(오픈텔레메트리에서는 비동기 카운터)를 사용한다.

=== "Java"

    Prometheus


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.CounterWithCallback;

    public class PrometheusCounterCallback {
      public static void counterCallbackUsage() {
        // Each zone has its own smart energy meter tracking cumulative joule totals.
        // Use a callback counter to report those values at scrape time without
        // maintaining separate counters in application code.
        CounterWithCallback.builder()
            .name("energy_consumed_joules_total")
            .help("Total energy consumed in joules")
            .labelNames("zone")
            .callback(
                callback -> {
                  callback.call(SmartHomeDevices.totalEnergyJoules("upstairs"), "upstairs");
                  callback.call(SmartHomeDevices.totalEnergyJoules("downstairs"), "downstairs");
                })
            .register();
      }
    }
    ```

    OpenTelemetry


    ```java
    package otel;

    import io.opentelemetry.api.OpenTelemetry;
    import io.opentelemetry.api.common.AttributeKey;
    import io.opentelemetry.api.common.Attributes;
    import io.opentelemetry.api.metrics.Meter;

    public class OtelCounterCallback {
      private static final AttributeKey<String> ZONE = AttributeKey.stringKey("zone");
      private static final Attributes UPSTAIRS = Attributes.of(ZONE, "upstairs");
      private static final Attributes DOWNSTAIRS = Attributes.of(ZONE, "downstairs");

      public static void counterCallbackUsage(OpenTelemetry openTelemetry) {
        Meter meter = openTelemetry.getMeter("smart.home");
        // Each zone has its own smart energy meter tracking cumulative joule totals.
        // Use an asynchronous counter to report those values when a MetricReader
        // collects metrics, without maintaining separate counters in application code.
        meter
            .counterBuilder("energy.consumed")
            .setDescription("Total energy consumed")
            .setUnit("J")
            .ofDoubles()
            .buildWithCallback(
                measurement -> {
                  measurement.record(SmartHomeDevices.totalEnergyJoules("upstairs"), UPSTAIRS);
                  measurement.record(SmartHomeDevices.totalEnergyJoules("downstairs"), DOWNSTAIRS);
                });
      }
    }
    ```

    주요 차이점:

    - 오픈텔레메트리는 정수 카운터와 부동소수점 카운터를 구분하며, `.ofDoubles()`는 부동소수점 변형을 선택한다. Prometheus의 `CounterWithCallback`은 항상 부동소수점 값을 사용한다.

=== "Go"

    Prometheus


    ```go
    package main

    import "github.com/prometheus/client_golang/prometheus"

    type energyCollector struct{ desc *prometheus.Desc }

    func newEnergyCollector() *energyCollector {
    	return &energyCollector{desc: prometheus.NewDesc(
    		"energy_consumed_joules_total",
    		"Total energy consumed in joules",
    		[]string{"zone"}, nil,
    	)}
    }

    func (c *energyCollector) Describe(ch chan<- *prometheus.Desc) { ch <- c.desc }
    func (c *energyCollector) Collect(ch chan<- prometheus.Metric) {
    	ch <- prometheus.MustNewConstMetric(c.desc, prometheus.CounterValue, totalEnergyJoules("upstairs"), "upstairs")
    	ch <- prometheus.MustNewConstMetric(c.desc, prometheus.CounterValue, totalEnergyJoules("downstairs"), "downstairs")
    }

    func prometheusCounterCallbackUsage(reg *prometheus.Registry) {
    	// Each zone has its own smart energy meter tracking cumulative joule totals.
    	// Implement prometheus.Collector to report those values at scrape time.
    	reg.MustRegister(newEnergyCollector())
    }
    ```

    OpenTelemetry


    ```go
    package main

    import (
    	"context"

    	"go.opentelemetry.io/otel/attribute"
    	"go.opentelemetry.io/otel/metric"
    )

    var (
    	zoneUpstairs   = attribute.String("zone", "upstairs")
    	zoneDownstairs = attribute.String("zone", "downstairs")
    )

    func otelCounterCallbackUsage(meter metric.Meter) {
    	// Each zone has its own smart energy meter tracking cumulative joule totals.
    	// Use an observable counter to report those values when metrics are collected.
    	_, err := meter.Float64ObservableCounter("energy.consumed",
    		metric.WithDescription("Total energy consumed"),
    		metric.WithUnit("J"),
    		metric.WithFloat64Callback(func(_ context.Context, o metric.Float64Observer) error {
    			o.Observe(totalEnergyJoules("upstairs"), metric.WithAttributes(zoneUpstairs))
    			o.Observe(totalEnergyJoules("downstairs"), metric.WithAttributes(zoneDownstairs))
    			return nil
    		}))
    	if err != nil {
    		panic(err)
    	}
    }
    ```

    주요 차이점:

    - Prometheus 예시는 레이블이 붙은 카운터 값을 보고하기 위해 `Describe`와 `Collect` 메서드로 `prometheus.Collector`를 구현한다.
    - 오픈텔레메트리는 `Float64ObservableCounter`와 `Int64ObservableCounter`를 구분한다.


## 게이지 {#gauge}

게이지는 증가하거나 감소할 수 있는 순간값을 기록한다. Prometheus는 이러한 모든 값에 단일 `Gauge` 타입을 사용하지만, 오픈텔레메트리는 알맞은 인스트루먼트를 고를 때 **합산 가능한** 값과 **합산 불가능한** 값을 구분한다.

- **합산 불가능한** 값은 여러 인스턴스에 걸쳐 더해도 의미가 없다. 예를 들어 온도의 경우 세 방의 센서 측정값을 더해도 쓸모 있는 숫자가 나오지 않는다. 이러한 값은 OTel의 `Gauge`와 `ObservableGauge`에 대응한다.
- **합산 가능한** 값은 여러 인스턴스에 걸쳐 더했을 때 의미가 있다. 예를 들어 서비스 인스턴스 전체의 연결된 장치 수를 더하면 유용한 총계가 된다. 이러한 값은 OTel의 `UpDownCounter`와 `ObservableUpDownCounter`에 대응한다.

이 구분은 절댓값, 증가 및 감소, 콜백 변형 등 모든 게이지 패턴에 적용된다. 더 자세한 설명은 [인스트루먼트 선택 가이드](https://opentelemetry.io/docs/specs/otel/metrics/supplementary-guidelines/#instrument-selection)를 참고한다.

### 게이지: 절댓값(abs) {#게이지-절댓값abs}

구성 값이나 장치 설정값처럼 절댓값으로 기록되는 값에는 이 패턴을 사용한다. Prometheus의 `Gauge`는 오픈텔레메트리의 `Gauge` 인스트루먼트에 대응한다.

=== "Java"

    Prometheus


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.Gauge;

    public class PrometheusGauge {
      public static void gaugeUsage() {
        Gauge thermostatSetpoint =
            Gauge.builder()
                .name("thermostat_setpoint_celsius")
                .help("Target temperature set on the thermostat")
                .labelNames("zone")
                .register();

        thermostatSetpoint.labelValues("upstairs").set(22.5);
        thermostatSetpoint.labelValues("downstairs").set(20.0);
      }
    }
    ```

    OpenTelemetry


    ```java
    package otel;

    import io.opentelemetry.api.OpenTelemetry;
    import io.opentelemetry.api.common.AttributeKey;
    import io.opentelemetry.api.common.Attributes;
    import io.opentelemetry.api.metrics.DoubleGauge;
    import io.opentelemetry.api.metrics.Meter;

    public class OtelGauge {
      // Preallocate attribute keys and, when values are static, entire Attributes objects.
      private static final AttributeKey<String> ZONE = AttributeKey.stringKey("zone");
      private static final Attributes UPSTAIRS = Attributes.of(ZONE, "upstairs");
      private static final Attributes DOWNSTAIRS = Attributes.of(ZONE, "downstairs");

      public static void gaugeUsage(OpenTelemetry openTelemetry) {
        Meter meter = openTelemetry.getMeter("smart.home");
        DoubleGauge thermostatSetpoint =
            meter
                .gaugeBuilder("thermostat.setpoint")
                .setDescription("Target temperature set on the thermostat")
                .setUnit("Cel")
                .build();

        thermostatSetpoint.set(22.5, UPSTAIRS);
        thermostatSetpoint.set(20.0, DOWNSTAIRS);
      }
    }
    ```

    주요 차이점:

    - `set(value)` → `set(value, attributes)`. 메서드 이름은 같다.
    - 오픈텔레메트리는 `LongGauge`(정수, `.ofLongs()` 사용)와 `DoubleGauge`(기본값)를 구분한다. Prometheus는 단일 `Gauge` 타입을 사용한다.
    - 핫 패스에서 호출마다 할당이 일어나지 않도록 `AttributeKey` 인스턴스(항상)와 `Attributes` 객체(값이 정적일 때)를 미리 할당한다.

=== "Go"

    Prometheus


    ```go
    package main

    import "github.com/prometheus/client_golang/prometheus"

    var thermostatSetpoint = prometheus.NewGaugeVec(prometheus.GaugeOpts{
    	Name: "thermostat_setpoint_celsius",
    	Help: "Target temperature set on the thermostat",
    }, []string{"zone"})

    func prometheusGaugeUsage(reg *prometheus.Registry) {
    	reg.MustRegister(thermostatSetpoint)

    	thermostatSetpoint.WithLabelValues("upstairs").Set(22.5)
    	thermostatSetpoint.WithLabelValues("downstairs").Set(20.0)
    }
    ```

    OpenTelemetry


    ```go
    package main

    import (
    	"context"

    	"go.opentelemetry.io/otel/attribute"
    	"go.opentelemetry.io/otel/metric"
    )

    // Preallocate attribute options when values are static to avoid per-call allocation.
    var (
    	zoneUpstairsGaugeOpts   = []metric.RecordOption{metric.WithAttributes(attribute.String("zone", "upstairs"))}
    	zoneDownstairsGaugeOpts = []metric.RecordOption{metric.WithAttributes(attribute.String("zone", "downstairs"))}
    )

    func otelGaugeUsage(ctx context.Context, meter metric.Meter) {
    	thermostatSetpoint, err := meter.Float64Gauge("thermostat.setpoint",
    		metric.WithDescription("Target temperature set on the thermostat"),
    		metric.WithUnit("Cel"))
    	if err != nil {
    		panic(err)
    	}

    	thermostatSetpoint.Record(ctx, 22.5, zoneUpstairsGaugeOpts...)
    	thermostatSetpoint.Record(ctx, 20.0, zoneDownstairsGaugeOpts...)
    }
    ```

    주요 차이점:

    - `Set(value)` → `Record(ctx, value, metric.WithAttributes(...))`.
    - Go에서 `meter.Float64Gauge`와 `meter.Int64Gauge`는 별개의 메서드다. Prometheus는 단일 `Gauge` 타입을 사용한다.


### 콜백 게이지: 절댓값(abs) {#콜백-게이지-절댓값abs}

센서 측정값처럼 합산 불가능한 값이 외부에서 유지되고 있어서, 직접 추적하지 않고 수집 시점에 관측하려는 경우 콜백 게이지(오픈텔레메트리에서는 비동기 게이지)를 사용한다.

=== "Java"

    Prometheus


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.GaugeWithCallback;

    public class PrometheusGaugeCallback {
      public static void gaugeCallbackUsage() {
        // Temperature sensors maintain their own readings in firmware.
        // Use a callback gauge to report those values at scrape time without
        // maintaining a separate gauge in application code.
        GaugeWithCallback.builder()
            .name("room_temperature_celsius")
            .help("Current temperature in the room")
            .labelNames("room")
            .callback(
                callback -> {
                  callback.call(SmartHomeDevices.livingRoomTemperatureCelsius(), "living_room");
                  callback.call(SmartHomeDevices.bedroomTemperatureCelsius(), "bedroom");
                })
            .register();
      }
    }
    ```

    OpenTelemetry


    ```java
    package otel;

    import io.opentelemetry.api.OpenTelemetry;
    import io.opentelemetry.api.common.AttributeKey;
    import io.opentelemetry.api.common.Attributes;
    import io.opentelemetry.api.metrics.Meter;

    public class OtelGaugeCallback {
      private static final AttributeKey<String> ROOM = AttributeKey.stringKey("room");
      private static final Attributes LIVING_ROOM = Attributes.of(ROOM, "living_room");
      private static final Attributes BEDROOM = Attributes.of(ROOM, "bedroom");

      public static void gaugeCallbackUsage(OpenTelemetry openTelemetry) {
        Meter meter = openTelemetry.getMeter("smart.home");
        // Temperature sensors maintain their own readings in firmware.
        // Use an asynchronous gauge to report those values when a MetricReader
        // collects metrics, without maintaining separate gauges in application code.
        meter
            .gaugeBuilder("room.temperature")
            .setDescription("Current temperature in the room")
            .setUnit("Cel")
            .buildWithCallback(
                measurement -> {
                  measurement.record(SmartHomeDevices.livingRoomTemperatureCelsius(), LIVING_ROOM);
                  measurement.record(SmartHomeDevices.bedroomTemperatureCelsius(), BEDROOM);
                });
      }
    }
    ```

=== "Go"

    Prometheus


    ```go
    package main

    import "github.com/prometheus/client_golang/prometheus"

    type temperatureCollector struct{ desc *prometheus.Desc }

    func newTemperatureCollector() *temperatureCollector {
    	return &temperatureCollector{desc: prometheus.NewDesc(
    		"room_temperature_celsius",
    		"Current temperature in the room",
    		[]string{"room"}, nil,
    	)}
    }

    func (c *temperatureCollector) Describe(ch chan<- *prometheus.Desc) { ch <- c.desc }
    func (c *temperatureCollector) Collect(ch chan<- prometheus.Metric) {
    	ch <- prometheus.MustNewConstMetric(c.desc, prometheus.GaugeValue, livingRoomTemperatureCelsius(), "living_room")
    	ch <- prometheus.MustNewConstMetric(c.desc, prometheus.GaugeValue, bedroomTemperatureCelsius(), "bedroom")
    }

    func prometheusGaugeCallbackUsage(reg *prometheus.Registry) {
    	// Temperature sensors maintain their own readings in firmware.
    	// Implement prometheus.Collector to report those values at scrape time.
    	reg.MustRegister(newTemperatureCollector())
    }
    ```

    OpenTelemetry


    ```go
    package main

    import (
    	"context"

    	"go.opentelemetry.io/otel/attribute"
    	"go.opentelemetry.io/otel/metric"
    )

    var (
    	roomLivingRoom = attribute.String("room", "living_room")
    	roomBedroom    = attribute.String("room", "bedroom")
    )

    func otelGaugeCallbackUsage(meter metric.Meter) {
    	// Temperature sensors maintain their own readings in firmware.
    	// Use an observable gauge to report those values when metrics are collected.
    	_, err := meter.Float64ObservableGauge("room.temperature",
    		metric.WithDescription("Current temperature in the room"),
    		metric.WithUnit("Cel"),
    		metric.WithFloat64Callback(func(_ context.Context, o metric.Float64Observer) error {
    			o.Observe(livingRoomTemperatureCelsius(), metric.WithAttributes(roomLivingRoom))
    			o.Observe(bedroomTemperatureCelsius(), metric.WithAttributes(roomBedroom))
    			return nil
    		}))
    	if err != nil {
    		panic(err)
    	}
    }
    ```

    주요 차이점:

    - Prometheus 예시는 레이블이 붙은 게이지 값을 보고하기 위해 `Describe`와 `Collect` 메서드로 `prometheus.Collector`를 구현한다.


### 게이지: 증가 및 감소(inc, dec) {#게이지-증가-및-감소inc-dec}

Prometheus의 `Gauge`는 연결된 장치 수나 활성 세션 수처럼 점진적으로 변하는 값의 증가와 감소를 지원한다. 오픈텔레메트리의 `Gauge`는 절댓값만 기록하므로, 이 패턴은 오픈텔레메트리의 `UpDownCounter` 인스트루먼트에 대응한다.

=== "Java"

    Prometheus


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.Gauge;

    public class PrometheusUpDownCounter {
      public static void upDownCounterUsage() {
        // Prometheus uses Gauge for values that can increase or decrease.
        Gauge devicesConnected =
            Gauge.builder()
                .name("devices_connected")
                .help("Number of smart home devices currently connected")
                .labelNames("device_type")
                .register();

        // Increment when a device connects, decrement when it disconnects.
        devicesConnected.labelValues("thermostat").inc();
        devicesConnected.labelValues("thermostat").inc();
        devicesConnected.labelValues("lock").inc();
        devicesConnected.labelValues("lock").dec();
      }
    }
    ```

    OpenTelemetry


    ```java
    package otel;

    import io.opentelemetry.api.OpenTelemetry;
    import io.opentelemetry.api.common.AttributeKey;
    import io.opentelemetry.api.common.Attributes;
    import io.opentelemetry.api.metrics.LongUpDownCounter;
    import io.opentelemetry.api.metrics.Meter;

    public class OtelUpDownCounter {
      // Preallocate attribute keys and, when values are static, entire Attributes objects.
      private static final AttributeKey<String> DEVICE_TYPE = AttributeKey.stringKey("device_type");
      private static final Attributes THERMOSTAT = Attributes.of(DEVICE_TYPE, "thermostat");
      private static final Attributes LOCK = Attributes.of(DEVICE_TYPE, "lock");

      public static void upDownCounterUsage(OpenTelemetry openTelemetry) {
        Meter meter = openTelemetry.getMeter("smart.home");
        LongUpDownCounter devicesConnected =
            meter
                .upDownCounterBuilder("devices.connected")
                .setDescription("Number of smart home devices currently connected")
                .build();

        // add() accepts positive and negative values.
        devicesConnected.add(1, THERMOSTAT);
        devicesConnected.add(1, THERMOSTAT);
        devicesConnected.add(1, LOCK);
        devicesConnected.add(-1, LOCK);
      }
    }
    ```

    주요 차이점:

    - `inc()` / `dec()` → `add(1)` / `add(-1)`. `add()`는 양수와 음수를 모두 받는다.
    - Prometheus의 타입은 `Gauge`이고, 오픈텔레메트리의 타입은 `LongUpDownCounter`(또는 `.ofDoubles()`를 통한 `DoubleUpDownCounter`)이다.

=== "Go"

    Prometheus


    ```go
    package main

    import "github.com/prometheus/client_golang/prometheus"

    // Prometheus uses Gauge for values that can increase or decrease.
    var devicesConnected = prometheus.NewGaugeVec(prometheus.GaugeOpts{
    	Name: "devices_connected",
    	Help: "Number of smart home devices currently connected",
    }, []string{"device_type"})

    func prometheusUpDownCounterUsage(reg *prometheus.Registry) {
    	reg.MustRegister(devicesConnected)

    	// Increment when a device connects, decrement when it disconnects.
    	devicesConnected.WithLabelValues("thermostat").Inc()
    	devicesConnected.WithLabelValues("thermostat").Inc()
    	devicesConnected.WithLabelValues("lock").Inc()
    	devicesConnected.WithLabelValues("lock").Dec()
    }
    ```

    OpenTelemetry


    ```go
    package main

    import (
    	"context"

    	"go.opentelemetry.io/otel/attribute"
    	"go.opentelemetry.io/otel/metric"
    )

    // Preallocate attribute options when values are static to avoid per-call allocation.
    var (
    	deviceThermostatAddOpts = []metric.AddOption{metric.WithAttributes(attribute.String("device_type", "thermostat"))}
    	deviceLockAddOpts       = []metric.AddOption{metric.WithAttributes(attribute.String("device_type", "lock"))}
    )

    func otelUpDownCounterUsage(ctx context.Context, meter metric.Meter) {
    	devicesConnected, err := meter.Int64UpDownCounter("devices.connected",
    		metric.WithDescription("Number of smart home devices currently connected"))
    	if err != nil {
    		panic(err)
    	}

    	// Add() accepts positive and negative values.
    	devicesConnected.Add(ctx, 1, deviceThermostatAddOpts...)
    	devicesConnected.Add(ctx, 1, deviceThermostatAddOpts...)
    	devicesConnected.Add(ctx, 1, deviceLockAddOpts...)
    	devicesConnected.Add(ctx, -1, deviceLockAddOpts...)
    }
    ```

    주요 차이점:

    - `Inc()` / `Dec()` → `Add(ctx, 1, ...)` / `Add(ctx, -1, ...)`. `Add()`는 양수와 음수를 모두 받는다.
    - Prometheus의 타입은 `Gauge`이고, 오픈텔레메트리의 타입은 `Int64UpDownCounter`(또는 `meter.Float64UpDownCounter`를 통한 `Float64UpDownCounter`)이다.


### 콜백 게이지: 증가 및 감소(inc, dec) {#콜백-게이지-증가-및-감소inc-dec}

그렇지 않으면 `inc()`/`dec()`로 추적했을 합산 가능한 수를 장치 관리자나 연결 풀 등 외부에서 유지하고 있어서 수집 시점에 관측하려는 경우 콜백 게이지(오픈텔레메트리에서는 비동기 업다운 카운터)를 사용한다.

=== "Java"

    Prometheus


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.GaugeWithCallback;

    public class PrometheusUpDownCounterCallback {
      public static void upDownCounterCallbackUsage() {
        // The device manager maintains the count of connected devices.
        // Use a callback gauge to report that value at scrape time.
        GaugeWithCallback.builder()
            .name("devices_connected")
            .help("Number of smart home devices currently connected")
            .labelNames("device_type")
            .callback(
                callback -> {
                  callback.call(SmartHomeDevices.connectedDeviceCount("thermostat"), "thermostat");
                  callback.call(SmartHomeDevices.connectedDeviceCount("lock"), "lock");
                })
            .register();
      }
    }
    ```

    OpenTelemetry


    ```java
    package otel;

    import io.opentelemetry.api.OpenTelemetry;
    import io.opentelemetry.api.common.AttributeKey;
    import io.opentelemetry.api.common.Attributes;
    import io.opentelemetry.api.metrics.Meter;

    public class OtelUpDownCounterCallback {
      private static final AttributeKey<String> DEVICE_TYPE = AttributeKey.stringKey("device_type");
      private static final Attributes THERMOSTAT = Attributes.of(DEVICE_TYPE, "thermostat");
      private static final Attributes LOCK = Attributes.of(DEVICE_TYPE, "lock");

      public static void upDownCounterCallbackUsage(OpenTelemetry openTelemetry) {
        Meter meter = openTelemetry.getMeter("smart.home");
        // The device manager maintains the count of connected devices.
        // Use an asynchronous up-down counter to report that value when a MetricReader
        // collects metrics.
        meter
            .upDownCounterBuilder("devices.connected")
            .setDescription("Number of smart home devices currently connected")
            .buildWithCallback(
                measurement -> {
                  measurement.record(SmartHomeDevices.connectedDeviceCount("thermostat"), THERMOSTAT);
                  measurement.record(SmartHomeDevices.connectedDeviceCount("lock"), LOCK);
                });
      }
    }
    ```

=== "Go"

    Prometheus


    ```go
    package main

    import "github.com/prometheus/client_golang/prometheus"

    type deviceCountCollector struct{ desc *prometheus.Desc }

    func newDeviceCountCollector() *deviceCountCollector {
    	return &deviceCountCollector{desc: prometheus.NewDesc(
    		"devices_connected",
    		"Number of smart home devices currently connected",
    		[]string{"device_type"}, nil,
    	)}
    }

    func (c *deviceCountCollector) Describe(ch chan<- *prometheus.Desc) { ch <- c.desc }
    func (c *deviceCountCollector) Collect(ch chan<- prometheus.Metric) {
    	ch <- prometheus.MustNewConstMetric(c.desc, prometheus.GaugeValue, float64(connectedDeviceCount("thermostat")), "thermostat")
    	ch <- prometheus.MustNewConstMetric(c.desc, prometheus.GaugeValue, float64(connectedDeviceCount("lock")), "lock")
    }

    func prometheusUpDownCounterCallbackUsage(reg *prometheus.Registry) {
    	// The device manager maintains the count of connected devices.
    	// Implement prometheus.Collector to report those values at scrape time.
    	reg.MustRegister(newDeviceCountCollector())
    }
    ```

    OpenTelemetry


    ```go
    package main

    import (
    	"context"

    	"go.opentelemetry.io/otel/attribute"
    	"go.opentelemetry.io/otel/metric"
    )

    var (
    	deviceThermostat = attribute.String("device_type", "thermostat")
    	deviceLock       = attribute.String("device_type", "lock")
    )

    func otelUpDownCounterCallbackUsage(meter metric.Meter) {
    	// The device manager maintains the count of connected devices.
    	// Use an observable up-down counter to report that value when metrics are collected.
    	_, err := meter.Int64ObservableUpDownCounter("devices.connected",
    		metric.WithDescription("Number of smart home devices currently connected"),
    		metric.WithInt64Callback(func(_ context.Context, o metric.Int64Observer) error {
    			o.Observe(int64(connectedDeviceCount("thermostat")), metric.WithAttributes(deviceThermostat))
    			o.Observe(int64(connectedDeviceCount("lock")), metric.WithAttributes(deviceLock))
    			return nil
    		}))
    	if err != nil {
    		panic(err)
    	}
    }
    ```

    주요 차이점:

    - Prometheus 예시는 레이블이 붙은 게이지 값을 보고하기 위해 `Describe`와 `Collect` 메서드로 `prometheus.Collector`를 구현한다.
    - `Int64ObservableUpDownCounter`는 `metric.WithInt64Callback`을 사용한다.


## 히스토그램 {#histogram}

히스토그램은 측정값 집합의 분포를 기록하며, 관측 횟수와 합계, 그리고 구성 가능한 버킷 경계 안에 들어가는 관측 수를 추적한다.

Prometheus와 오픈텔레메트리는 모두 클래식(명시적 버킷) 히스토그램과 네이티브(base2 지수) 히스토그램을 지원한다. Prometheus에는 `Summary` 타입도 있는데, OTel에는 직접 상응하는 것이 없다. 아래의 [서머리](#summary)를 참고한다.

Prometheus의 `Histogram`은 오픈텔레메트리의 `Histogram` 인스트루먼트에 대응한다.

### 클래식(명시적) 히스토그램 {#클래식명시적-히스토그램}

두 시스템 모두 고정된 버킷 경계가 관측값을 개별 범위로 나누는 클래식 히스토그램을 지원한다.

- **버킷 구성**: Prometheus는 인스트루먼트를 생성할 때 인스트루먼트 자체에 버킷 경계를 선언한다. 오픈텔레메트리에서 버킷 경계는 인스트루먼트에 힌트로 설정되며, SDK 수준에서 구성한 뷰로 재정의하거나 대체할 수 있다. 이러한 분리 덕분에 계측 코드는 수집 구성과 독립적으로 유지된다. 경계를 지정하지 않고 뷰도 구성하지 않으면 SDK는 밀리초 단위 지연 시간에 맞게 설계된 기본 집합(`[0, 5, 10, 25, 50, 75, 100, 250, 500, 750, 1000, 2500, 5000, 7500, 10000]`)을 사용하는데, 이는 초 단위 측정값에는 맞지 않을 가능성이 높다. 기존 히스토그램을 마이그레이션할 때는 항상 경계를 제공하거나 뷰를 구성한다.

=== "Java"

    Prometheus


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.Histogram;

    public class PrometheusHistogram {
      public static void histogramUsage() {
        Histogram deviceCommandDuration =
            Histogram.builder()
                .name("device_command_duration_seconds")
                .help("Time to receive acknowledgment from a smart home device")
                .labelNames("device_type")
                .classicUpperBounds(0.1, 0.25, 0.5, 1.0, 2.5, 5.0)
                .register();

        deviceCommandDuration.labelValues("thermostat").observe(0.35);
        deviceCommandDuration.labelValues("lock").observe(0.85);
      }
    }
    ```

    OpenTelemetry


    ```java
    package otel;

    import io.opentelemetry.api.OpenTelemetry;
    import io.opentelemetry.api.common.AttributeKey;
    import io.opentelemetry.api.common.Attributes;
    import io.opentelemetry.api.metrics.DoubleHistogram;
    import io.opentelemetry.api.metrics.Meter;
    import java.util.List;

    public class OtelHistogram {
      // Preallocate attribute keys and, when values are static, entire Attributes objects.
      private static final AttributeKey<String> DEVICE_TYPE = AttributeKey.stringKey("device_type");
      private static final Attributes THERMOSTAT = Attributes.of(DEVICE_TYPE, "thermostat");
      private static final Attributes LOCK = Attributes.of(DEVICE_TYPE, "lock");

      public static void histogramUsage(OpenTelemetry openTelemetry) {
        Meter meter = openTelemetry.getMeter("smart.home");
        // setExplicitBucketBoundariesAdvice() sets default boundaries as a hint to the SDK.
        // Views configured at the SDK level take precedence over this advice.
        DoubleHistogram deviceCommandDuration =
            meter
                .histogramBuilder("device.command.duration")
                .setDescription("Time to receive acknowledgment from a smart home device")
                .setUnit("s")
                .setExplicitBucketBoundariesAdvice(List.of(0.1, 0.25, 0.5, 1.0, 2.5, 5.0))
                .build();

        deviceCommandDuration.record(0.35, THERMOSTAT);
        deviceCommandDuration.record(0.85, LOCK);
      }
    }
    ```

    주요 차이점:

    - `observe(value)` → `record(value, attributes)`.
    - 오픈텔레메트리는 `LongHistogram`(정수, `.ofLongs()` 사용)과 `DoubleHistogram`(기본값)을 구분한다. Prometheus는 단일 `Histogram` 타입을 사용한다.
    - 핫 패스에서 호출마다 할당이 일어나지 않도록 `AttributeKey` 인스턴스(항상)와 `Attributes` 객체(값이 정적일 때)를 미리 할당한다.
    - SDK 뷰는 `setExplicitBucketBoundariesAdvice()`로 설정한 경계를 재정의할 수 있으며, 속성 필터링, 최솟값/최댓값 기록, 인스트루먼트 이름 변경 등 히스토그램 수집의 다른 측면도 구성할 수 있다.

=== "Go"

    Prometheus


    ```go
    package main

    import "github.com/prometheus/client_golang/prometheus"

    var deviceCommandDuration = prometheus.NewHistogramVec(prometheus.HistogramOpts{
    	Name:    "device_command_duration_seconds",
    	Help:    "Time to receive acknowledgment from a smart home device",
    	Buckets: []float64{0.1, 0.25, 0.5, 1.0, 2.5, 5.0},
    }, []string{"device_type"})

    func prometheusHistogramUsage(reg *prometheus.Registry) {
    	reg.MustRegister(deviceCommandDuration)

    	deviceCommandDuration.WithLabelValues("thermostat").Observe(0.35)
    	deviceCommandDuration.WithLabelValues("lock").Observe(0.85)
    }
    ```

    OpenTelemetry


    ```go
    package main

    import (
    	"context"

    	"go.opentelemetry.io/otel/attribute"
    	"go.opentelemetry.io/otel/metric"
    )

    // Preallocate attribute options when values are static to avoid per-call allocation.
    var (
    	deviceThermostatOpts = []metric.RecordOption{metric.WithAttributes(attribute.String("device_type", "thermostat"))}
    	deviceLockOpts       = []metric.RecordOption{metric.WithAttributes(attribute.String("device_type", "lock"))}
    )

    func otelHistogramUsage(ctx context.Context, meter metric.Meter) {
    	// WithExplicitBucketBoundaries sets default boundaries as a hint to the SDK.
    	// Views configured at the SDK level take precedence over this hint.
    	deviceCommandDuration, err := meter.Float64Histogram("device.command.duration",
    		metric.WithDescription("Time to receive acknowledgment from a smart home device"),
    		metric.WithUnit("s"),
    		metric.WithExplicitBucketBoundaries(0.1, 0.25, 0.5, 1.0, 2.5, 5.0))
    	if err != nil {
    		panic(err)
    	}

    	deviceCommandDuration.Record(ctx, 0.35, deviceThermostatOpts...)
    	deviceCommandDuration.Record(ctx, 0.85, deviceLockOpts...)
    }
    ```

    주요 차이점:

    - `Observe(value)` → `Record(ctx, value, metric.WithAttributes(...))`.
    - Go에서 `metric.WithExplicitBucketBoundaries(...)`는 가변 인수를 받는다(슬라이스가 아님). Prometheus는 `HistogramOpts`의 `Buckets` 필드를 사용한다.
    - SDK 뷰는 `WithExplicitBucketBoundaries()`로 설정한 경계를 재정의할 수 있으며, 속성 필터링, 최솟값/최댓값 기록, 인스트루먼트 이름 변경 등 히스토그램 수집의 다른 측면도 구성할 수 있다.


### 네이티브(base2 지수) 히스토그램 {#네이티브base2-지수-히스토그램}

두 시스템 모두 수동으로 구성하지 않아도 관측된 범위를 포괄하도록 버킷 경계를 자동으로 조정하는 네이티브(base2 지수) 히스토그램을 지원한다.

- **형식 선택**: Prometheus 인스트루먼트는 클래식 형식만, 네이티브 형식만, 또는 둘 다 동시에 방출할 수 있어 계측을 변경하지 않고도 점진적으로 마이그레이션할 수 있다. 오픈텔레메트리에서는 형식 선택을 계측 코드 바깥, 즉 익스포터나 뷰에서 구성하므로 어느 쪽이든 계측 코드를 변경할 필요가 없다.
- **계측 코드**: 오픈텔레메트리 계측 코드는 클래식 히스토그램과 네이티브 히스토그램에서 동일하다. 같은 `record()` 호출이 SDK 구성에 따라 둘 중 한 형식을 만들어 낸다.

=== "Java"

    Prometheus

    Prometheus에서는 인스트루먼트를 생성할 때 히스토그램 형식을 제어한다. 아래 예시는 `.nativeOnly()`를 사용해 네이티브 형식으로 제한한다. 이를 생략하면 클래식 형식과 네이티브 형식을 동시에 방출한다.


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.Histogram;

    public class PrometheusHistogramNative {
      public static void nativeHistogramUsage() {
        Histogram deviceCommandDuration =
            Histogram.builder()
                .name("device_command_duration_seconds")
                .help("Time to receive acknowledgment from a smart home device")
                .labelNames("device_type")
                .nativeOnly()
                .register();

        deviceCommandDuration.labelValues("thermostat").observe(0.35);
        deviceCommandDuration.labelValues("lock").observe(0.85);
      }
    }
    ```

=== "Go"

    Prometheus

    Prometheus에서 `NativeHistogramBucketFactor`를 설정하면 클래식 버킷 구성과 함께 네이티브 히스토그램이 활성화되며, 두 형식이 동시에 보고된다.


    ```go
    package main

    import "github.com/prometheus/client_golang/prometheus"

    var nativeDeviceCommandDuration = prometheus.NewHistogramVec(prometheus.HistogramOpts{
    	Name:                        "device_command_duration_seconds",
    	Help:                        "Time to receive acknowledgment from a smart home device",
    	NativeHistogramBucketFactor: 1.1,
    }, []string{"device_type"})

    func nativeHistogramUsage(reg *prometheus.Registry) {
    	reg.MustRegister(nativeDeviceCommandDuration)

    	nativeDeviceCommandDuration.WithLabelValues("thermostat").Observe(0.35)
    	nativeDeviceCommandDuration.WithLabelValues("lock").Observe(0.85)
    }
    ```

    주요 차이점:

    - Go에서 네이티브 히스토그램을 활성화하려면 `NativeHistogramBucketFactor`를 1.0보다 큰 값으로 반드시 설정해야 하며, 이는 선택 사항이 아니다. 0(제로 값)으로 설정하면 네이티브 히스토그램이 완전히 비활성화된다. 이 값은 연속된 버킷 경계 사이의 최대 비율을 제어한다. 값이 작을수록 해상도가 세밀해지지만 버킷이 더 많아진다. 흔히 사용하는 값인 `1.1`과 비슷한 버킷 밀도를 얻으려면 `AggregationBase2ExponentialHistogram`에 `MaxScale: 3`을 설정한다.


오픈텔레메트리에서 계측 코드는 클래식 히스토그램의 경우와 동일하다. base2 지수 형식은 계측 계층 바깥에서 별도로 구성한다.

권장하는 방법은 메트릭 익스포터에서 구성하는 것이다. 이렇게 하면 계측 코드를 건드리지 않고 해당 익스포터를 통해 내보내는 모든 히스토그램에 적용된다.

=== "Java"

    ```java
    package otel;

    import io.opentelemetry.exporter.otlp.http.metrics.OtlpHttpMetricExporter;
    import io.opentelemetry.sdk.metrics.Aggregation;
    import io.opentelemetry.sdk.metrics.InstrumentType;
    import io.opentelemetry.sdk.metrics.export.DefaultAggregationSelector;

    public class OtelHistogramExponentialExporter {
      static OtlpHttpMetricExporter createExporter() {
        // Configure the exporter to use exponential histograms for all histogram instruments.
        // This is the preferred approach — it applies globally without modifying instrumentation code.
        return OtlpHttpMetricExporter.builder()
            .setEndpoint("http://localhost:4318")
            .setDefaultAggregationSelector(
                DefaultAggregationSelector.getDefault()
                    .with(InstrumentType.HISTOGRAM, Aggregation.base2ExponentialBucketHistogram()))
            .build();
      }
    }
    ```

=== "Go"

    ```go
    package main

    import (
    	"context"

    	"go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp"
    	sdkmetric "go.opentelemetry.io/otel/sdk/metric"
    )

    func createExponentialExporter(ctx context.Context) (*otlpmetrichttp.Exporter, error) {
    	// Configure the exporter to use exponential histograms for all histogram instruments.
    	// This is the preferred approach — it applies globally without modifying instrumentation code.
    	return otlpmetrichttp.New(ctx,
    		otlpmetrichttp.WithAggregationSelector(func(ik sdkmetric.InstrumentKind) sdkmetric.Aggregation {
    			if ik == sdkmetric.InstrumentKindHistogram {
    				return sdkmetric.AggregationBase2ExponentialHistogram{}
    			}
    			return sdkmetric.DefaultAggregationSelector(ik)
    		}),
    	)
    }
    ```


더 세밀하게 제어하려면, 예를 들어 특정 인스트루먼트에는 base2 지수 히스토그램을 사용하고 다른 인스트루먼트에는 명시적 버킷을 유지하려면, 대신 뷰를 구성한다.

=== "Java"

    ```java
    package otel;

    import io.opentelemetry.sdk.metrics.Aggregation;
    import io.opentelemetry.sdk.metrics.InstrumentSelector;
    import io.opentelemetry.sdk.metrics.SdkMeterProvider;
    import io.opentelemetry.sdk.metrics.View;

    public class OtelHistogramExponentialView {
      static SdkMeterProvider createMeterProvider() {
        // Use a view for per-instrument control — select a specific instrument by name
        // to use exponential histograms while keeping explicit buckets for others.
        return SdkMeterProvider.builder()
            .registerView(
                InstrumentSelector.builder().setName("device.command.duration").build(),
                View.builder().setAggregation(Aggregation.base2ExponentialBucketHistogram()).build())
            .build();
      }
    }
    ```

=== "Go"

    ```go
    func createExponentialView() sdkmetric.View {
    	// Use a view for per-instrument control — select a specific instrument by name
    	// to use exponential histograms while keeping explicit buckets for others.
    	return sdkmetric.NewView(
    		sdkmetric.Instrument{Name: "device.command.duration"},
    		sdkmetric.Stream{Aggregation: sdkmetric.AggregationBase2ExponentialHistogram{}!},
    	)
    }
    ```


### 서머리 {#summary}

Prometheus의 `Summary`는 스크레이프 시점에 클라이언트 측에서 분위수를 계산하고 이를 레이블이 붙은 시계열로 노출한다(예: `{quantile="0.95"}`). 오픈텔레메트리에는 직접 상응하는 것이 없다.

분위수 추정에는 **base2 지수 히스토그램**으로 대체하는 것을 권장한다. 이 히스토그램은 관측된 범위를 포괄하도록 버킷 경계를 자동으로 조정하며, PromQL의 `histogram_quantile()`로 쿼리 시점에 오차가 제한된 분위수를 계산할 수 있다. `Summary`와 달리 결과를 여러 인스턴스에 걸쳐 집계할 수 있다. [네이티브(base2 지수) 히스토그램](#native-base2-exponential-histogram)을 참고한다.

분위수는 필요 없고 횟수와 합계만 필요하다면, 명시적 버킷 경계가 없는 히스토그램으로 최소한의 오버헤드만 들여 이 통계를 얻을 수 있다. 아래 예시는 이 더 간단한 방법을 보여 준다.

=== "Java"

    Prometheus


    ```java
    package otel;

    import io.prometheus.metrics.core.metrics.Summary;

    public class PrometheusSummary {
      public static void summaryUsage() {
        Summary deviceCommandDuration =
            Summary.builder()
                .name("device_command_duration_seconds")
                .help("Time to receive acknowledgment from a smart home device")
                .labelNames("device_type")
                .quantile(0.5, 0.05)
                .quantile(0.95, 0.01)
                .quantile(0.99, 0.001)
                .register();

        deviceCommandDuration.labelValues("thermostat").observe(0.35);
        deviceCommandDuration.labelValues("lock").observe(0.85);
      }
    }
    ```

    OpenTelemetry


    ```java
    package otel;

    import io.opentelemetry.api.OpenTelemetry;
    import io.opentelemetry.api.common.AttributeKey;
    import io.opentelemetry.api.common.Attributes;
    import io.opentelemetry.api.metrics.DoubleHistogram;
    import io.opentelemetry.api.metrics.Meter;
    import java.util.List;

    public class OtelHistogramAsSummary {
      private static final AttributeKey<String> DEVICE_TYPE = AttributeKey.stringKey("device_type");
      private static final Attributes THERMOSTAT = Attributes.of(DEVICE_TYPE, "thermostat");
      private static final Attributes LOCK = Attributes.of(DEVICE_TYPE, "lock");

      public static void summaryReplacement(OpenTelemetry openTelemetry) {
        Meter meter = openTelemetry.getMeter("smart.home");
        // No explicit bucket boundaries: captures count and sum, a good stand-in for most
        // Summary use cases. For quantile estimation, add boundaries that bracket your thresholds.
        DoubleHistogram deviceCommandDuration =
            meter
                .histogramBuilder("device.command.duration")
                .setDescription("Time to receive acknowledgment from a smart home device")
                .setUnit("s")
                .setExplicitBucketBoundariesAdvice(List.of())
                .build();

        deviceCommandDuration.record(0.35, THERMOSTAT);
        deviceCommandDuration.record(0.85, LOCK);
      }
    }
    ```

=== "Go"

    Prometheus


    ```go
    package main

    import "github.com/prometheus/client_golang/prometheus"

    var summaryDeviceCommandDuration = prometheus.NewSummaryVec(prometheus.SummaryOpts{
    	Name:       "device_command_duration_seconds",
    	Help:       "Time to receive acknowledgment from a smart home device",
    	Objectives: map[float64]float64{0.5: 0.05, 0.95: 0.01, 0.99: 0.001},
    }, []string{"device_type"})

    func summaryUsage(reg *prometheus.Registry) {
    	reg.MustRegister(summaryDeviceCommandDuration)

    	summaryDeviceCommandDuration.WithLabelValues("thermostat").Observe(0.35)
    	summaryDeviceCommandDuration.WithLabelValues("lock").Observe(0.85)
    }
    ```

    OpenTelemetry


    ```go
    package main

    import (
    	"context"

    	"go.opentelemetry.io/otel/attribute"
    	"go.opentelemetry.io/otel/metric"
    )

    // Preallocate attribute options when values are static to avoid per-call allocation.
    var (
    	summaryThermostatOpts = []metric.RecordOption{metric.WithAttributes(attribute.String("device_type", "thermostat"))}
    	summaryLockOpts       = []metric.RecordOption{metric.WithAttributes(attribute.String("device_type", "lock"))}
    )

    func summaryReplacement(ctx context.Context, meter metric.Meter) {
    	// No explicit bucket boundaries: captures count and sum only.
    	// For quantile estimation, prefer a base2 exponential histogram instead.
    	deviceCommandDuration, err := meter.Float64Histogram("device.command.duration",
    		metric.WithDescription("Time to receive acknowledgment from a smart home device"),
    		metric.WithUnit("s"),
    		metric.WithExplicitBucketBoundaries()) // no boundaries
    	if err != nil {
    		panic(err)
    	}

    	deviceCommandDuration.Record(ctx, 0.35, summaryThermostatOpts...)
    	deviceCommandDuration.Record(ctx, 0.85, summaryLockOpts...)
    }
    ```
