<!-- 원문: https://opentelemetry.io/docs/demo/services/checkout/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 주문 처리 서비스

이 서비스는 사용자의 주문을 처리하는 역할을 한다. 주문 처리 서비스는 주문을 처리하기 위해 여러 다른 서비스를 호출한다. 이 서비스는 오픈텔레메트리(OpenTelemetry) Go 컴파일 타임 계측 도구인 `otelc`를 사용하여 컴파일 타임에 계측된다.

[주문 처리 서비스 소스](https://github.com/open-telemetry/opentelemetry-demo/blob/main/src/checkout/)

## 계측 방식 {#instrumentation-approach}

이 서비스는 오픈텔레메트리 Go 컴파일 타임 계측 도구인 [`otelc`](https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation)를 사용하여 컴파일 타임에 Go 애플리케이션을 계측하는 방법을 보여준다. [상품 카탈로그 서비스](product-catalog.md)는 데모의 또 다른 Go 서비스이다. 이 서비스는 오픈텔레메트리 SDK를 수동으로 설정하므로, 두 서비스는 함께 Go의 두 가지 계측 방식인 `otelc`와 수동 SDK 인스턴스화를 모두 보여준다.

주문 처리 서비스의 Dockerfile은 `go build` 대신 `go tool otelc go build`로 바이너리를 빌드한다. 컴파일 타임에 `otelc`는 다음을 수행한다.

- 오픈텔레메트리 SDK를 초기화하고, 프로세스가 끝날 때 종료한다. 서비스에는 `initTracerProvider`, `initMeterProvider`, `initLoggerProvider`나 리소스 설정 코드가 없으며, 지연 실행되는 `Shutdown()` 호출도 없다.
- gRPC 서버와 클라이언트, 그리고 `net/http` 클라이언트를 계측한다.
- Go 런타임 메트릭을 등록한다.
- `log/slog` 출력에 트레이스 ID와 스팬 ID를 추가한다.

`otelc`는 서비스의 `go.mod`에 `tool` 의존성으로 선언되어 있다. 계측은 `OTEL_EXPORTER_OTLP_ENDPOINT`와 같은 표준 `OTEL_*` 환경 변수를 통해 설정한다.

`otelc`가 대체하지 않는 코드는 서비스에 그대로 남아 있다. 커스텀 스팬을 생성하고 속성과 이벤트를 추가하는 오픈텔레메트리 API 호출과 [로그](#logs)에서 설명하는 로그 브리지가 여기에 해당한다.

## 트레이스 {#traces}

### gRPC 및 HTTP 계측하기 {#instrumenting-grpc-and-http}

gRPC 서버, 아웃바운드 gRPC 클라이언트, 아웃바운드 HTTP 클라이언트에는 계측 코드가 필요하지 않다. `otelc`가 컴파일 타임에 이들을 계측하므로, 서버와 클라이언트는 오픈텔레메트리 옵션이나 래퍼 없이 생성된다.

```go
srv := grpc.NewServer()
```

```go
svc.httpClient = &http.Client{}
```

### 오픈텔레메트리 API로 스팬 생성하기 {#creating-spans-with-the-opentelemetry-api}

`otelc`로 계측하더라도 직접 스팬을 생성할 수 있다. 서비스는 프로세스가 시작될 때 `otelc`가 설정하는 전역 트레이서 프로바이더에서 트레이서를 가져온다.

```go
tracer = otel.Tracer("checkout")
```

그런 다음 `tracer.Start`로 스팬을 생성한다. 서비스는 이 방법으로 `prepareOrderItemsAndShippingQuoteFromCart` 스팬과 카프카(Kafka) 프로듀서 스팬을 생성한다.

```go
ctx, span := tracer.Start(ctx, "prepareOrderItemsAndShippingQuoteFromCart")
defer span.End()
```

카프카 프로듀서는 `otelc`가 계측하지 않는다. 서비스는 전역 전파자를 사용하여 프로듀서 스팬을 직접 생성하고 카프카 메시지 헤더에 트레이스 컨텍스트를 주입한다.

### 스팬에 속성 추가하기 {#add-attributes-to-spans}

계측된 코드가 실행되는 동안 컨텍스트에서 현재 스팬을 가져올 수 있다.

```go
span := trace.SpanFromContext(ctx)
```

스팬에 속성을 추가하려면 스팬 객체의 `SetAttributes`를 사용한다. `PlaceOrder`
함수에서는 스팬에 여러 속성을 추가한다.

```go
span.SetAttributes(
    attribute.String("demo.order.id", orderID.String()),
    attribute.Float64("demo.shipping.amount", shippingCostFloat),
    attribute.Float64("demo.order.amount", totalPriceFloat),
    attribute.Int("demo.order.items.count", len(prep.orderItems)),
    shippingTrackingAttribute,
)
```

### 스팬 이벤트 추가하기 {#add-span-events}

스팬 이벤트를 추가하려면 스팬 객체의 `AddEvent`를 사용한다. `PlaceOrder`
함수에서는 여러 스팬 이벤트를 추가한다. 일부 이벤트에는 추가 속성이 있고,
나머지에는 없다.

속성 없이 스팬 이벤트 추가하기:

```go
span.AddEvent("prepared")
```

추가 속성과 함께 스팬 이벤트 추가하기:

```go
span.AddEvent("charged",
    trace.WithAttributes(attribute.String("demo.payment.transaction.id", txID)))
```

## 메트릭 {#metrics}

이 서비스에는 메트릭 설정 코드가 없다. `otelc`가 컴파일 타임에 미터 프로바이더를 초기화하고 Go 런타임 메트릭을 등록하므로, 서비스는 `runtime.Start()`나 `MeterProvider.Shutdown()`을 호출하지 않는다.

## 로그 {#logs}

두 가지 방법으로 오픈텔레메트리 컬렉터에 로그를 보낼 수 있다.

- 컬렉터로 직접 전송
- 파일 또는 `stdout`을 통해 전송

두 방법의 사용법은 [수동 계측](../../languages/go/instrumentation.md) 문서의
[로그](../../languages/go/instrumentation.md#logs) 섹션에서 확인할 수 있다.

주문 처리 서비스는 컬렉터로 로그를 직접 보내며, 구조화된 로그를 출력하는 `slog`
로깅 패키지와 연결하는 로그 브리지(log bridge)를 사용하여 로그를 전송한다.

`otelc`를 사용하더라도 로그 브리지는 여전히 필요하다. `otelc`의 `log/slog` 계측은 로그 출력에 트레이스 ID와 스팬 ID를 추가할 뿐, OTLP로 로그를 내보내지는 않는다. [opentelemetry-go-compile-instrumentation#1414](https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation/issues/1414)를 참고한다.

### 로깅 기능 {#logging-functionality}

로그는 `slog` 패키지를 사용하여 구조화된 형식으로 출력된다.

먼저 로거를 초기화한다.

```go
logger *slog.Logger
logger = otelslog.NewLogger("checkout")
slog.SetDefault(logger)
```

로거에 보내기 전에 `fmt.Sprintf`를 사용하여 출력 형식을 지정한다는 점에
유의한다.

```go
logger.Info(fmt.Sprintf("starting to listen on tcp: %q", lis.Addr().String()))
logger.Error(fmt.Sprintf("Failed to write message: %+v", err))
```

`slog`를 사용하면 출력에 추가 속성을 첨부할 수 있다는 장점이 있다. 다음 예제는 주문 ID, 배송비, 총금액, 사용자 ID와 같은 몇 가지 속성을 첨부한다. 이를 통해 로그 출력의 일부로 이러한 속성을 확인하고 파싱할 수 있으며, 그라파나(Grafana)에서 별도의 열로 더 쉽게 확인할 수 있다.

```go
logger.LogAttrs(
    ctx,
    slog.LevelInfo,
    fmt.Sprintf(
        "Order placed: %s, %d distinct items, total %.2f %s in %d ms",
        orderID.String(),
        len(prep.orderItems),
        totalPriceFloat,
        req.UserCurrency,
        time.Since(start).Milliseconds(),
    ),
    slog.String("demo.order.id", orderID.String()),
    slog.Float64("demo.shipping.amount", shippingCostFloat),
    slog.Float64("demo.order.amount", totalPriceFloat),
    slog.Int("demo.order.items.count", len(prep.orderItems)),
    slog.String("demo.shipping.tracking.id", shippingTrackingID),
    slog.String("user.id", req.UserId),
)
```

## 설정 {#configuration}

주문 처리 서비스는 호출하는 서비스의 주소 외에도 flagd와 카프카에 연결하기 위해 다음 환경 변수를 읽는다.

### flagd {#flagd}

| 변수 | 기본값 | 설명 |
| --- | --- | --- |
| `FLAGD_PROTOCOL` | `grpc` | 피처 플래그를 평가하는 데 사용하는 프로토콜. `grpc`는 flagd gRPC 프로바이더를 사용하고, `ofrep`는 flagd의 OFREP 엔드포인트를 사용한다. |
| `FLAGD_HOST` | `localhost` | 두 프로토콜 모두에서 사용하는 flagd의 호스트 이름. 도커 컴포즈(Docker Compose)는 이를 `flagd`로 설정한다. |
| `FLAGD_PORT` | `8013` | `FLAGD_HOST`에 있는 flagd gRPC 엔드포인트의 포트. `FLAGD_PROTOCOL`이 `grpc`일 때 사용한다. |
| `FLAGD_OFREP_PORT` | `8016` | `FLAGD_HOST`에 있는 flagd OFREP 엔드포인트의 포트. `FLAGD_PROTOCOL`이 `ofrep`일 때 사용한다. |

지원되지 않는 `FLAGD_PROTOCOL` 값을 사용하면 서비스가 시작 시 실패한다.

### 카프카 {#kafka}

| 변수 | 기본값 | 설명 |
| --- | --- | --- |
| `KAFKA_ADDR` | | 카프카 브로커 주소. 설정하지 않으면 주문이 카프카에 발행되지 않는다. |
| `KAFKA_TOPIC` | `orders` | 주문 메시지를 발행하는 토픽. |
| `KAFKA_SECURITY_PROTOCOL` | `PLAINTEXT` | `PLAINTEXT`, `SSL`, `SASL_PLAINTEXT` 또는 `SASL_SSL`. `SSL`과 `SASL_SSL`은 TLS를 활성화하고, `SASL_PLAINTEXT`와 `SASL_SSL`은 SASL을 활성화한다. |
| `KAFKA_SASL_MECHANISM` | `PLAIN` | `PLAIN`, `SCRAM-SHA-256` 또는 `SCRAM-SHA-512`. `SASL_PLAINTEXT` 또는 `SASL_SSL`과 함께 사용할 때만 쓰인다. |
| `KAFKA_SASL_USERNAME` | | SASL 사용자 이름. `SASL_PLAINTEXT` 또는 `SASL_SSL`을 사용할 때 필수이다. |
| `KAFKA_SASL_PASSWORD` | | SASL 비밀번호. `SASL_PLAINTEXT` 또는 `SASL_SSL`을 사용할 때 필수이다. |

도커 컴포즈는 전체 배포에서만 `compose.full.yaml` 파일을 통해 이러한 변수를 주문 처리 서비스에 전달한다. 최소 배포에서는 `KAFKA_ADDR`이 설정되지 않으므로 서비스가 카프카에 주문을 발행하지 않는다.

카프카 설정은 `KAFKA_ADDR`이 설정되어 있고 서비스가 시작 시 카프카 프로듀서를 생성할 때만 검증된다.

- 지원되지 않는 `KAFKA_SECURITY_PROTOCOL` 값을 사용하면 서비스가 시작 시 실패한다.
- `SASL_PLAINTEXT` 또는 `SASL_SSL`을 사용할 때 지원되지 않는 `KAFKA_SASL_MECHANISM` 값을 사용하거나 사용자 이름 또는 비밀번호가 누락된 경우에도 서비스가 시작 시 실패한다.
- `PLAINTEXT` 또는 `SSL`을 사용할 때 `KAFKA_SASL_*` 변수는 무시된다.

`SSL`과 `SASL_SSL`을 사용할 때 서비스는 시스템 트러스트 스토어를 기준으로 브로커 인증서를 검증한다. 사설 인증 기관(CA)이 발급한 인증서를 사용하는 브로커에 연결하려면 주문 처리 서비스 컨테이너의 트러스트 스토어에 해당 CA를 추가한다.
