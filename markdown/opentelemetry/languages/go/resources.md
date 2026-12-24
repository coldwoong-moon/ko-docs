<!-- 원문: https://opentelemetry.io/docs/languages/go/resources/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 리소스

[리소스](../../concepts/resources/index.md)는 텔레메트리를 생성하는 엔터티를 리소스 속성으로 나타낸다. 예를 들어 쿠버네티스의 컨테이너에서 실행되며 텔레메트리를 생성하는 프로세스에는 프로세스 이름, 파드 이름, 네임스페이스가 있고 디플로이먼트 이름도 있을 수 있다. 이 네 가지 속성을 모두 리소스에 포함할 수 있다.

옵저버빌리티(observability) 백엔드에서 리소스 정보를 사용하면 관심 있는 동작을 더 잘 조사할 수 있다. 예를 들어 트레이스나 메트릭 데이터가 시스템의 지연 시간을 나타내면, 특정 컨테이너, 파드, 쿠버네티스 디플로이먼트로 범위를 좁힐 수 있다.

리소스는 트레이서, 미터, 로거 공급자를 초기화할 때 할당해야 하며, 속성과 비슷한 방식으로 생성한다.

```go
res := resource.NewWithAttributes(
    semconv.SchemaURL,
    semconv.ServiceNameKey.String("myService"),
    semconv.ServiceVersionKey.String("1.0.0"),
    semconv.ServiceInstanceIDKey.String("abcdef12345"),
)

provider := sdktrace.NewTracerProvider(
    ...
    sdktrace.WithResource(res),
)
```

리소스 속성에 [관례적인 이름](../../concepts/semantic-conventions.md)을 제공하기 위해 `semconv` 패키지를 사용한다는 점에 유의한다. 이렇게 하면 이러한 시맨틱 컨벤션으로 생성된 텔레메트리를 사용하는 쪽에서 관련 속성을 쉽게 찾고 그 의미를 이해할 수 있다.

`resource.Detector` 구현을 통해 리소스를 자동으로 탐지할 수도 있다. 이러한 `Detector`는 현재 실행 중인 프로세스, 프로세스가 실행되는 운영 체제, 그 운영 체제 인스턴스를 호스팅하는 클라우드 공급자 또는 그 밖의 여러 리소스 속성에 대한 정보를 찾아낼 수 있다.

```go
res, err := resource.New(
	context.Background(),
	resource.WithFromEnv(),      // Discover and provide attributes from OTEL_RESOURCE_ATTRIBUTES and OTEL_SERVICE_NAME environment variables.
	resource.WithTelemetrySDK(), // Discover and provide information about the OpenTelemetry SDK used.
	resource.WithProcess(),      // Discover and provide process information.
	resource.WithOS(),           // Discover and provide OS information.
	resource.WithContainer(),    // Discover and provide container information.
	resource.WithHost(),         // Discover and provide host information.
	resource.WithAttributes(attribute.String("foo", "bar")), // Add custom resource attributes.
	// resource.WithDetectors(thirdparty.Detector{}), // Bring your own external Detector implementation.
)
if errors.Is(err, resource.ErrPartialResource) || errors.Is(err, resource.ErrSchemaURLConflict) {
	log.Println(err) // Log non-fatal issues.
} else if err != nil {
	log.Fatalln(err) // The error may be fatal.
}
```
