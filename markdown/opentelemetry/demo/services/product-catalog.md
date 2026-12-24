<!-- 원문: https://opentelemetry.io/docs/demo/services/product-catalog/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 상품 카탈로그 서비스

이 서비스는 상품 정보를 반환하는 역할을 한다. 모든 상품을 가져오거나 특정 상품을
검색하거나 개별 상품의 상세 정보를 반환하는 데 사용할 수 있다.

이 서비스는 아래에서 설명하는 것처럼 오픈텔레메트리(OpenTelemetry) SDK를 수동으로 설정한다. [주문 처리 서비스](checkout.md)는 데모의 또 다른 Go 서비스이며, 대신 [`otelc`](https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation)를 사용하여 컴파일 타임에 계측된다. 따라서 두 서비스는 함께 Go의 두 가지 계측 방식인 수동 SDK 인스턴스화와 `otelc`를 모두 보여준다.

[상품 카탈로그 서비스 소스](https://github.com/open-telemetry/opentelemetry-demo/blob/main/src/product-catalog/)

## 오픈텔레메트리 SDK 초기화 {#opentelemetry-sdk-initialization}

오픈텔레메트리 SDK는 `otel.go` 파일의 코드에서 수동으로 설정한다. `initOpenTelemetry` 함수는 전역 전파자를 설정하고, 공유 리소스를 만들며, 트레이서, 미터, 로거 프로바이더를 초기화한다. 이 함수는 모든 프로바이더를 종료하는 단일 함수를 반환한다.

```go
func initOpenTelemetry(ctx context.Context) (func(context.Context) error, error) {
    var shutdownFuncs []func(context.Context) error
    shutdown := func(ctx context.Context) error {
        var err error
        for _, fn := range shutdownFuncs {
            err = errors.Join(err, fn(ctx))
        }
        return err
    }

    otel.SetTextMapPropagator(propagation.NewCompositeTextMapPropagator(
        propagation.TraceContext{},
        propagation.Baggage{},
    ))

    res := initResource(ctx)

    tp, err := initTracerProvider(ctx, res)
    if err != nil {
        return shutdown, err
    }
    shutdownFuncs = append(shutdownFuncs, tp.Shutdown)

    mp, err := initMeterProvider(ctx, res)
    if err != nil {
        return shutdown, err
    }
    shutdownFuncs = append(shutdownFuncs, mp.Shutdown)

    lp, err := initLoggerProvider(ctx, res)
    if err != nil {
        return shutdown, err
    }
    shutdownFuncs = append(shutdownFuncs, lp.Shutdown)

    return shutdown, nil
}
```

모든 익스포터는 HTTP를 통한 OTLP를 사용하고 표준 `OTEL_EXPORTER_OTLP_*` 환경 변수로 설정되므로, 서비스에 엔드포인트나 프로토콜이 하드 코딩되어 있지 않다.

### 리소스 {#resource}

리소스는 `OTEL_RESOURCE_ATTRIBUTES`와 `OTEL_SERVICE_NAME` 환경 변수, 그리고 텔레메트리 SDK, 컨테이너, 호스트, OS, 프로세스 리소스 탐지기로 만들어진다. 모든 프로바이더가 동일한 리소스를 공유한다.

```go
func initResource(ctx context.Context) *resource.Resource {
    res, err := resource.New(ctx,
        resource.WithFromEnv(),
        resource.WithTelemetrySDK(),
        resource.WithContainer(),
        resource.WithHost(),
        resource.WithOS(),
        resource.WithProcess(),
    )
    if err != nil {
        logger.Warn("Built partial OpenTelemetry resource", slog.Any("error", err))
    }
    if res == nil {
        res = resource.Default()
    }
    return res
}
```

### 종료 {#shutdown}

모든 텔레메트리가 내보내지도록 서비스가 종료될 때 프로바이더를 종료해야 한다. 이 서비스는 `main`의 지연 실행 함수(deferred function)에서 `initOpenTelemetry`가 반환한 종료 함수를 호출한다.

```go
shutdownOTel, err := initOpenTelemetry(ctx)
if err != nil {
    logger.Error(fmt.Sprintf("Failed to initialize OpenTelemetry SDK: %v", err))
    os.Exit(1)
}
defer func() {
    if err := shutdownOTel(ctx); err != nil {
        logger.Error(fmt.Sprintf("Error shutting down OpenTelemetry SDK: %v", err))
    }
    logger.Info("Shutdown OpenTelemetry SDK")
}()
```

## 트레이스 {#traces}

### 트레이싱 초기화하기 {#initializing-tracing}

트레이서 프로바이더는 배치 스팬 프로세서와 함께 OTLP/HTTP 트레이스 익스포터를 사용하는 `initTracerProvider` 함수가 생성한다.

```go
func initTracerProvider(ctx context.Context, res *resource.Resource) (*sdktrace.TracerProvider, error) {
    exporter, err := otlptracehttp.New(ctx)
    if err != nil {
        return nil, fmt.Errorf("creating OTLP trace exporter: %w", err)
    }
    tp := sdktrace.NewTracerProvider(
        sdktrace.WithBatcher(exporter),
        sdktrace.WithResource(res),
    )
    otel.SetTracerProvider(tp)
    return tp, nil
}
```

### gRPC 자동 계측 추가하기 {#adding-grpc-auto-instrumentation}

이 서비스는 gRPC 요청을 수신하며, main 함수에서 gRPC 서버를 생성할 때 해당 요청에 대한 계측을 설정한다. 상태 확인 요청은 스팬을 생성하지 않도록 필터링한다.

```go
srv := grpc.NewServer(
    grpc.StatsHandler(otelgrpc.NewServerHandler(
        otelgrpc.WithFilter(filters.Not(filters.HealthCheck())),
    )),
)
```

### 자동 계측된 스팬에 속성 추가하기 {#add-attributes-to-auto-instrumented-spans}

자동 계측된 코드가 실행되는 동안 컨텍스트에서 현재 스팬을 가져올 수 있다.

```go
span := trace.SpanFromContext(ctx)
```

스팬에 속성을 추가하려면 스팬 객체의 `SetAttributes`를 사용한다. `GetProduct`
함수에서는 상품 ID에 대한 속성을 스팬에 추가한다.

```go
span.SetAttributes(
    attribute.String("demo.product.id", req.Id),
)
```

### 스팬 상태 설정하기 {#setting-span-status}

이 서비스는 피처 플래그(feature flag)에 따른 오류 상황을 감지하고 처리할 수
있다. 오류 상황에서는 스팬 객체의 `SetStatus`를 사용하여 스팬 상태를 그에 맞게
설정한다. `GetProduct` 함수에서 이를 확인할 수 있다.

```go
msg := fmt.Sprintf("failed to query product: %v", dbErr)
span.SetStatus(otelcodes.Error, msg)
```

### 스팬 이벤트 추가하기 {#add-span-events}

스팬 이벤트를 추가하려면 스팬 객체의 `AddEvent`를 사용한다. `GetProduct`
함수에서는 오류 상황을 처리하거나 상품을 성공적으로 찾았을 때 스팬 이벤트를
추가한다.

```go
span.AddEvent(msg)
```

## 메트릭 {#metrics}

### 메트릭 초기화하기 {#initializing-metrics}

미터 프로바이더는 주기적 리더와 함께 OTLP/HTTP 메트릭 익스포터를 사용하는 `initMeterProvider` 함수가 생성한다.

```go
func initMeterProvider(ctx context.Context, res *resource.Resource) (*sdkmetric.MeterProvider, error) {
    exporter, err := otlpmetrichttp.New(ctx)
    if err != nil {
        return nil, fmt.Errorf("creating OTLP metric exporter: %w", err)
    }
    mp := sdkmetric.NewMeterProvider(
        sdkmetric.WithReader(sdkmetric.NewPeriodicReader(exporter)),
        sdkmetric.WithResource(res),
    )
    otel.SetMeterProvider(mp)
    return mp, nil
}
```

메트릭의 시간성(temporality)과 기본 히스토그램 집계는 `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE`와 `OTEL_EXPORTER_OTLP_METRICS_DEFAULT_HISTOGRAM_AGGREGATION` 환경 변수로 설정할 수 있다.

### Go 런타임 자동 계측 추가하기 {#adding-golang-runtime-auto-instrumentation}

Go 런타임은 main 함수에서 계측한다.

```go
err = runtime.Start(runtime.WithMinimumReadMemStatsInterval(time.Second))
if err != nil {
    logger.Error(err.Error())
}
```

## 로그 {#logs}

두 가지 방법으로 오픈텔레메트리 컬렉터에 로그를 보낼 수 있다.

- 컬렉터로 직접 전송
- 파일 또는 `stdout`을 통해 전송

두 방법의 사용법은 [수동 계측](../../languages/go/instrumentation.md) 문서의
[로그](../../languages/go/instrumentation.md#logs) 섹션에서 확인할 수 있다.

상품 카탈로그 서비스는 컬렉터로 로그를 직접 보내며, 구조화된 로그를 출력하는
`slog` 로깅 패키지와 연결하는 로그 브리지(log bridge)를 사용하여 로그를
전송한다.

### LoggerProvider 초기화 {#loggerprovider-initialization}

로거 프로바이더는 배치 로그 레코드 프로세서와 함께 OTLP/HTTP 로그 익스포터를 사용하는 `initLoggerProvider` 함수가 생성한다.

```go
func initLoggerProvider(ctx context.Context, res *resource.Resource) (*sdklog.LoggerProvider, error) {
    exporter, err := otlploghttp.New(ctx)
    if err != nil {
        return nil, fmt.Errorf("creating OTLP log exporter: %w", err)
    }
    lp := sdklog.NewLoggerProvider(
        sdklog.WithProcessor(sdklog.NewBatchProcessor(exporter)),
        sdklog.WithResource(res),
    )
    global.SetLoggerProvider(lp)
    return lp, nil
}
```

### 로깅 기능 {#logging-functionality}

이 서비스는 `slog` 패키지용 로그 브리지를 사용하여 컬렉터에 로그를 보낸다. 로그는 구조화된 형식으로 출력된다.

먼저 로거를 초기화한다.

```go
var logger *slog.Logger

func init() {
    logger = otelslog.NewLogger("product-catalog")
}
```

로거에 보내기 전에 `fmt.Sprintf`를 사용하여 출력 형식을 지정한다는 점에
유의한다.

```go
logger.Info(fmt.Sprintf("Product Catalog gRPC server started on port: %s", port))
logger.Error(fmt.Sprintf("Error shutting down OpenTelemetry SDK: %v", err))
```

`slog`를 사용하면 출력에 추가 속성을 첨부할 수 있다는 장점이 있다. 다음 예제는 `demo.product.name`과 `demo.product.id` 속성을 첨부한다. 이를 통해 로그 출력의 일부로 이러한 속성을 확인하고 파싱할 수 있으며, 그라파나(Grafana)에서 별도의 열로 더 쉽게 확인할 수 있다.

```go
logger.LogAttrs(
    ctx,
    slog.LevelInfo, fmt.Sprintf("Product found: %s (%s) in %d ms", found.Name, req.Id, elapsed.Milliseconds()),
    slog.String("demo.product.name", found.Name),
    slog.String("demo.product.id", req.Id),
)
```
