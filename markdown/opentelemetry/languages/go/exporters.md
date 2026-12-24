<!-- 원문: https://opentelemetry.io/docs/languages/go/exporters/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 익스포터

텔레메트리가 올바르게 내보내지는지 확인하려면 [오픈텔레메트리 컬렉터](../../collector/index.md)로 텔레메트리를 전송한다. 프로덕션 환경에서는 컬렉터를 사용하는 것이 모범 사례이다. 텔레메트리를 시각화하려면 [Jaeger](https://jaegertracing.io/), [Zipkin](https://zipkin.io/), [Prometheus](https://prometheus.io/) 또는 [벤더별](https://opentelemetry.io/ecosystem/vendors/) 백엔드로 내보낸다.



## 사용 가능한 익스포터 {#available-exporters}

레지스트리에는 [Go용 익스포터 목록][reg]이 있다.





익스포터 중 [오픈텔레메트리 프로토콜(OTLP)][OTLP] 익스포터는 오픈텔레메트리 데이터 모델을 염두에 두고 설계되어, 정보 손실 없이 OTel 데이터를 내보낸다. 또한 텔레메트리 데이터를 다루는 많은 도구([Prometheus][], [Jaeger][], 대부분의 [벤더][vendors] 등)가 OTLP를 지원하므로 필요할 때 높은 유연성을 제공한다. OTLP에 대한 자세한 내용은 [OTLP 명세][OTLP]를 참고한다.

[Jaeger]: https://opentelemetry.io/blog/2022/jaeger-native-otlp/
[OTLP]: https://opentelemetry.io/docs/specs/otlp/
[Prometheus]: https://prometheus.io/docs/prometheus/2.55/feature_flags/#otlp-receiver
[reg]: https://opentelemetry.io/ecosystem/registry/?component=exporter&language=go
[vendors]: https://opentelemetry.io/ecosystem/vendors/



이 페이지에서는 주요 오픈텔레메트리 Go 익스포터와 그 설정 방법을 다룬다.

## 환경 변수를 사용한 자동 익스포터 구성 {#환경-변수를-사용한-자동-익스포터-구성}

[`go.opentelemetry.io/contrib/exporters/autoexport`](https://pkg.go.dev/go.opentelemetry.io/contrib/exporters/autoexport) 패키지를 사용하면 [표준 오픈텔레메트리 환경 변수](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/)로 익스포터를 자동으로 구성할 수 있다.

이 패키지는 **익스포터 선택자** 환경 변수를 읽어 런타임에 적절한 익스포터를 선택하고 초기화하는 팩토리 함수를 제공한다.

| 함수 | 환경 변수 | 설명 |
| --- | --- | --- |
| [`NewSpanExporter`](https://pkg.go.dev/go.opentelemetry.io/contrib/exporters/autoexport#NewSpanExporter) | `OTEL_TRACES_EXPORTER` | 트레이스 익스포터를 생성한다 |
| [`NewMetricReader`](https://pkg.go.dev/go.opentelemetry.io/contrib/exporters/autoexport#NewMetricReader) | `OTEL_METRICS_EXPORTER` | 메트릭 리더를 생성한다 |
| [`NewLogExporter`](https://pkg.go.dev/go.opentelemetry.io/contrib/exporters/autoexport#NewLogExporter) | `OTEL_LOGS_EXPORTER` | 로그 익스포터를 생성한다 |

선택자 변수에 지원되는 값은 `otlp`(기본값), `console`, `none`이다. `OTEL_METRICS_EXPORTER`에는 `prometheus`도 지원된다. `zipkin`처럼 [SDK 구성](../sdk-configuration/general.md#otel_traces_exporter)에 나열된 다른 값은 기본적으로 `autoexport`가 처리하지 않지만, `RegisterSpanExporter`, `RegisterMetricReader`, `RegisterLogExporter` 함수를 사용하여 추가할 수 있다. 지원되는 값의 공식 목록은 [`autoexport` 패키지 문서](https://pkg.go.dev/go.opentelemetry.io/contrib/exporters/autoexport)를 참고한다.

익스포터가 선택되면, 그 구성(엔드포인트, 헤더, 타임아웃, 프로토콜 등)은 기반이 되는 OTLP 익스포터 패키지가 표준 [OTLP 익스포터 환경 변수](../sdk-configuration/otlp-exporter.md)에서 읽는다.

사용 예:

```go
package main

import (
	"context"
	"log"

	"go.opentelemetry.io/contrib/exporters/autoexport"
	"go.opentelemetry.io/otel"
	sdkmetric "go.opentelemetry.io/otel/sdk/metric"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"
)

func main() {
	ctx := context.Background()

	// Create trace exporter using environment variables
	spanExporter, err := autoexport.NewSpanExporter(ctx)
	if err != nil {
		log.Print(err)
		return
	}

	// Create trace provider with the exporter
	tracerProvider := sdktrace.NewTracerProvider(
		sdktrace.WithBatcher(spanExporter),
	)
	defer func() {
		if err := tracerProvider.Shutdown(ctx); err != nil {
			log.Print(err)
		}
	}()
	otel.SetTracerProvider(tracerProvider)

	// Create metric reader using environment variables
	metricReader, err := autoexport.NewMetricReader(ctx)
	if err != nil {
		log.Print(err)
		return
	}

	// Create meter provider with the reader
	meterProvider := sdkmetric.NewMeterProvider(
		sdkmetric.WithReader(metricReader),
	)
	defer func() {
		if err := meterProvider.Shutdown(ctx); err != nil {
			log.Print(err)
		}
	}()
	otel.SetMeterProvider(meterProvider)

	// Run your application with these providers.
}
```

!!! note

    표준 OTLP 익스포터 패키지(`otlptracegrpc`, `otlptracehttp` 등)는 이미 `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_EXPORTER_OTLP_HEADERS`, `OTEL_EXPORTER_OTLP_TIMEOUT`, `OTEL_EXPORTER_OTLP_COMPRESSION` 같은 대부분의 OTLP 환경 변수를 읽는다.

    `autoexport` 패키지는 *어떤* 익스포터 구현을 사용할지 선택하는 **익스포터 선택자 변수**(`OTEL_TRACES_EXPORTER`, `OTEL_METRICS_EXPORTER`, `OTEL_LOGS_EXPORTER`)에 대한 지원을 추가한다.

    또한 Go SDK는 현재 `OTEL_SDK_DISABLED`를 지원하지 않는다는 점에 유의한다.


Go SDK와 contrib 패키지가 지원하는 환경 변수의 전체 개요는 [오픈텔레메트리 명세 준수 매트릭스](https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md)를 참고한다.

## 콘솔 {#콘솔}

콘솔 익스포터는 테스트와 디버깅을 위해 간단하게 설정할 수 있다. 출력 형식은 릴리스마다 바뀔 수 있다.

### 콘솔 트레이스 {#콘솔-트레이스}

[`go.opentelemetry.io/otel/exporters/stdout/stdouttrace`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/stdout/stdouttrace) 패키지에는 콘솔 트레이스 익스포터의 구현이 들어 있다.

### 콘솔 메트릭 {#콘솔-메트릭}

[`go.opentelemetry.io/otel/exporters/stdout/stdoutmetric`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/stdout/stdoutmetric) 패키지에는 콘솔 메트릭 익스포터의 구현이 들어 있다.

### 콘솔 로그 {#console-logs}

[`go.opentelemetry.io/otel/exporters/stdout/stdoutlog`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/stdout/stdoutlog) 패키지에는 콘솔 로그 익스포터가 들어 있다.

## OTLP {#otlp}

([컬렉터](../../collector/index.md)나 Jaeger >= v1.35.0 같은) OTLP 엔드포인트로 트레이스 데이터를 보내려면 해당 엔드포인트로 보내는 OTLP 익스포터를 구성해야 한다.

### HTTP를 통한 OTLP 트레이스 {#http를-통한-otlp-트레이스}

[`go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp)에는 바이너리 protobuf 페이로드와 함께 HTTP를 사용하는 OTLP 트레이스 익스포터의 구현이 들어 있다.

### gRPC를 통한 OTLP 트레이스 {#grpc를-통한-otlp-트레이스}

[`go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc)에는 gRPC를 사용하는 OTLP 트레이스 익스포터의 구현이 들어 있다.

### Jaeger {#jaeger}

OTLP 익스포터를 사용해 보려면, v1.35.0부터 도커 컨테이너에서 [Jaeger](https://www.jaegertracing.io/)를 OTLP 엔드포인트 겸 트레이스 시각화 용도로 실행할 수 있다.

```shell
docker run -d --name jaeger \
  -p 16686:16686 \
  -p 4317:4317 \
  -p 4318:4318 \
  jaegertracing/jaeger:latest
```

### HTTP를 통한 OTLP 메트릭 {#http를-통한-otlp-메트릭}

[`go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp)에는 바이너리 protobuf 페이로드와 함께 HTTP를 사용하는 OTLP 메트릭 익스포터의 구현이 들어 있다.

### gRPC를 통한 OTLP 메트릭 {#grpc를-통한-otlp-메트릭}

[`go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetricgrpc`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetricgrpc)에는 gRPC를 사용하는 OTLP 메트릭 익스포터의 구현이 들어 있다.

### HTTP를 통한 OTLP 로그 (실험적) {#http를-통한-otlp-로그-실험적}

[`go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp)에는 바이너리 protobuf 페이로드와 함께 HTTP를 사용하는 OTLP 로그 익스포터의 구현이 들어 있다.

### gRPC를 통한 OTLP 로그 (실험적) {#grpc를-통한-otlp-로그-실험적}

[`go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploggrpc`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploggrpc)에는 gRPC를 사용하는 OTLP 로그 익스포터의 구현이 들어 있다.

## Prometheus (실험적) {#prometheus-실험적}

Prometheus 익스포터는 Prometheus 스크레이프 HTTP 엔드포인트를 통해 메트릭을 보고하는 데 사용된다.

[`go.opentelemetry.io/otel/exporters/prometheus`](https://pkg.go.dev/go.opentelemetry.io/otel/exporters/prometheus)에는 Prometheus 메트릭 익스포터의 구현이 들어 있다.

Prometheus 익스포터를 사용하는 방법을 더 알아보려면 [prometheus 예제](https://github.com/open-telemetry/opentelemetry-go-contrib/tree/main/examples/prometheus)를 사용해 본다.
