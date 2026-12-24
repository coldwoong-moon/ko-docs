<!-- 원문: https://opentelemetry.io/docs/languages/go/sampling/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 샘플링

[샘플링](../../concepts/sampling/index.md)은 시스템이 생성하는 스팬의 양을 제한하는 과정이다. 정확히 어떤 샘플러를 사용해야 하는지는 구체적인 필요에 따라 다르지만, 일반적으로 트레이스가 시작될 때 결정을 내리고 그 샘플링 결정이 다른 서비스로 전파되도록 해야 한다.

다음과 같이 [`WithSampler`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#WithSampler) 옵션을 사용하여 트레이서 공급자에 [`Sampler`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#Sampler)를 설정할 수 있다.

```go
provider := trace.NewTracerProvider(
    trace.WithSampler(trace.AlwaysSample()),
)
```

[`AlwaysSample`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#AlwaysSample)과 [`NeverSample`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#NeverSample)은 이름만으로 알 수 있는 값이다. `AlwaysSample`은 모든 스팬이 샘플링됨을 의미하고, `NeverSample`은 어떤 스팬도 샘플링되지 않음을 의미한다. 처음 시작하거나 개발 환경에 있을 때는 `AlwaysSample`을 사용한다.

다른 샘플러는 다음과 같다.

- [`TraceIDRatioBased`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#TraceIDRatioBased)는 샘플러에 지정한 비율에 따라 스팬의 일부를 샘플링한다. .5로 설정하면 전체 스팬의 절반이 샘플링된다.
- [`ParentBased`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#ParentBased)는 스팬의 부모에 따라 다르게 동작하는 샘플러 데코레이터다. 스팬에 부모가 없으면 데코레이트된 샘플러를 사용하여 샘플링 결정을 내린다. 기본적으로 `ParentBased`는 부모가 샘플링된 스팬을 샘플링하고, 부모가 샘플링되지 않은 스팬은 샘플링하지 않는다.

기본적으로 트레이서 공급자는 `AlwaysSample` 샘플러와 함께 `ParentBased` 샘플러를 사용한다.

프로덕션 환경에서는 `TraceIDRatioBased` 샘플러와 함께 `ParentBased` 샘플러를 사용하는 것을 고려한다.

## 사용자 정의 샘플러 {#사용자-정의-샘플러}

내장 샘플러가 요구 사항에 맞지 않으면 [`Sampler`](https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#Sampler) 인터페이스를 구현하여 사용자 정의 샘플러를 만들 수 있다. 사용자 정의 샘플러는 두 가지 메서드를 구현해야 한다.

- `ShouldSample(parameters SamplingParameters) SamplingResult`: 제공된 매개변수를 기반으로 샘플링 결정을 내린다.
- `Description() string`: 샘플러에 대한 설명을 반환한다.

!!! important "부모의 tracestate 보존하기"

    `ShouldSample`에서는 *반드시* 부모의 tracestate를 `SamplingResult`에 보존해야 한다. 그렇게 하지 않으면 벤더별 또는 애플리케이션별 트레이스 데이터를 전달하는 데 tracestate에 의존하는 분산 시스템에서 컨텍스트 전파가 깨진다.

    부모 스팬 컨텍스트에서 tracestate를 추출한다.

    ```go
    psc := trace.SpanContextFromContext(parameters.ParentContext)
    ```

    `SamplingResult`를 만들 때 `psc.TraceState()`를 그대로 전달한다.


### 예제 {#예제}

다음 예제는 tracestate를 올바르게 보존하면서 속성 값에 따라 스팬을 샘플링하는 사용자 정의 샘플러를 보여준다.

```go
package sampler

import (
    sdktrace "go.opentelemetry.io/otel/sdk/trace"
    "go.opentelemetry.io/otel/trace"
)

// AttributeBasedSampler samples spans based on an attribute value.
// It always samples spans with the "high.priority" attribute set to true.
type AttributeBasedSampler struct {
    fallback sdktrace.Sampler
}

// NewAttributeBasedSampler creates a new AttributeBasedSampler.
func NewAttributeBasedSampler(fallback sdktrace.Sampler) *AttributeBasedSampler {
    return &AttributeBasedSampler{fallback: fallback}
}

func (s *AttributeBasedSampler) ShouldSample(p sdktrace.SamplingParameters) sdktrace.SamplingResult {
    // Always extract the parent span context to get the tracestate.
    psc := trace.SpanContextFromContext(p.ParentContext)

    // Check if any attribute indicates high priority.
    for _, attr := range p.Attributes {
        if attr.Key == "high.priority" && attr.Value.AsBool() {
            return sdktrace.SamplingResult{
                Decision:   sdktrace.RecordAndSample,
                Attributes: p.Attributes,
                // Critical: preserve the parent's tracestate
                Tracestate: psc.TraceState(),
            }
        }
    }

    // Fall back to the default sampler for other spans.
    result := s.fallback.ShouldSample(p)

    // Ensure tracestate is preserved even when using fallback.
    // Built-in samplers already handle this, but it's good practice to verify.
    return sdktrace.SamplingResult{
        Decision:   result.Decision,
        Attributes: result.Attributes,
        Tracestate: psc.TraceState(),
    }
}

func (s *AttributeBasedSampler) Description() string {
    return "AttributeBasedSampler"
}
```

### 사용자 정의 샘플러 사용하기 {#사용자-정의-샘플러-사용하기}

사용자 정의 샘플러를 트레이서 공급자와 함께 사용할 수 있다.

```go
sampler := NewAttributeBasedSampler(sdktrace.TraceIDRatioBased(0.1))

provider := sdktrace.NewTracerProvider(
    sdktrace.WithSampler(sampler),
)
```

`ParentBased` 샘플러와 조합할 수도 있다.

```go
provider := sdktrace.NewTracerProvider(
    sdktrace.WithSampler(
        sdktrace.ParentBased(
            NewAttributeBasedSampler(sdktrace.TraceIDRatioBased(0.1)),
        ),
    ),
)
```

### 추가 고려 사항 {#추가-고려-사항}

사용자 정의 샘플러를 구현할 때는 다음 사항을 염두에 둔다.

1. **부모의 샘플링 결정 무시**: 부모의 샘플링 결정을 존중하려면 샘플러를 `ParentBased`로 감싸거나 `psc.IsSampled()`를 직접 확인한다.

2. **ShouldSample에서의 무거운 연산**: `ShouldSample` 함수는 스팬을 생성할 때마다 동기적으로 호출된다. 네트워크 호출이나 복잡한 계산처럼 성능에 영향을 줄 수 있는 비용이 큰 작업은 피한다.

[`Sampler`]: https://pkg.go.dev/go.opentelemetry.io/otel/sdk/trace#Sampler
