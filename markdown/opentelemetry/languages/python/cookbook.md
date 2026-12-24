<!-- 원문: https://opentelemetry.io/docs/languages/python/cookbook/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 쿡북

이 페이지는 일반적인 시나리오를 위한 쿡북이다.

## 새 스팬 생성하기 {#새-스팬-생성하기}

```python
from opentelemetry import trace

tracer = trace.get_tracer("my.tracer")
with tracer.start_as_current_span("print") as span:
    print("foo")
    span.set_attribute("printed_string", "foo")
```

## 스팬 가져오기 및 수정하기 {#스팬-가져오기-및-수정하기}

```python
from opentelemetry import trace

current_span = trace.get_current_span()
current_span.set_attribute("hometown", "Seattle")
```

## 중첩된 스팬 생성하기 {#중첩된-스팬-생성하기}

```python
from opentelemetry import trace
import time

tracer = trace.get_tracer("my.tracer")

# Create a new span to track some work
with tracer.start_as_current_span("parent"):
    time.sleep(1)

    # Create a nested span to track nested work
    with tracer.start_as_current_span("child"):
        time.sleep(2)
        # the nested span is closed when it's out of scope

    # Now the parent span is the current span again
    time.sleep(1)

    # This span is also closed when it goes out of scope
```

## 서로 다른 컨텍스트에서 배기지 담기 {#서로-다른-컨텍스트에서-배기지-담기}

```python
from opentelemetry import trace, baggage

tracer = trace.get_tracer("my.tracer")
with tracer.start_as_current_span(name="root span") as root_span:
    parent_ctx = baggage.set_baggage("context", "parent")
    with tracer.start_as_current_span(
        name="child span", context=parent_ctx
    ) as child_span:
        child_ctx = baggage.set_baggage("context", "child")

print(baggage.get_baggage("context", parent_ctx))
print(baggage.get_baggage("context", child_ctx))
```

## 스팬 컨텍스트를 수동으로 설정하기 {#스팬-컨텍스트를-수동으로-설정하기}

보통은 애플리케이션이나 서빙 프레임워크가 트레이스 컨텍스트 전파를 처리해 준다. 하지만 어떤 경우에는 트레이스 컨텍스트를 직접 저장하고(`.inject` 사용) 다른 곳에서 복원해야(`.extract` 사용) 할 수 있다.

```python
from opentelemetry import trace, context
from opentelemetry.trace import NonRecordingSpan, SpanContext, TraceFlags
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, BatchSpanProcessor
from opentelemetry.trace.propagation.tracecontext import TraceContextTextMapPropagator

# Set up a simple processor to write spans out to the console so we can see what's happening.
trace.set_tracer_provider(TracerProvider())
trace.get_tracer_provider().add_span_processor(BatchSpanProcessor(ConsoleSpanExporter()))

tracer = trace.get_tracer("my.tracer")

# A TextMapPropagator works with any dict-like object as its Carrier by default. You can also implement custom getters and setters.
with tracer.start_as_current_span('first-trace'):
    carrier = {}
    # Write the current context into the carrier.
    TraceContextTextMapPropagator().inject(carrier)

# The below might be in a different thread, on a different machine, etc.
# As a typical example, it would be on a different microservice and the carrier would
# have been forwarded via HTTP headers.

# Extract the trace context from the carrier.
# Here's what a typical carrier might look like, as it would have been injected above.
carrier = {'traceparent': '00-a9c3b99a95cc045e573e163c3ac80a77-d99d251a8caecd06-01'}
# Then we use a propagator to get a context from it.
ctx = TraceContextTextMapPropagator().extract(carrier=carrier)

# Instead of extracting the trace context from the carrier, if you have a SpanContext
# object already you can get a trace context from it like this.
span_context = SpanContext(
    trace_id=2604504634922341076776623263868986797,
    span_id=5213367945872657620,
    is_remote=True,
    trace_flags=TraceFlags(0x01)
)
ctx = trace.set_span_in_context(NonRecordingSpan(span_context))

# Now there are a few ways to make use of the trace context.

# You can pass the context object when starting a span.
with tracer.start_as_current_span('child', context=ctx) as span:
    span.set_attribute('primes', [2, 3, 5, 7])

# Or you can make it the current context, and then the next span will pick it up.
# The returned token lets you restore the previous context.
token = context.attach(ctx)
try:
    with tracer.start_as_current_span('child') as span:
        span.set_attribute('evens', [2, 4, 6, 8])
finally:
    context.detach(token)
```

## 트레이스 상태와 트레이스 플래그 설정하기 {#트레이스-상태와-트레이스-플래그-설정하기}

[W3C 트레이스 컨텍스트](https://www.w3.org/TR/trace-context/)의 벤더별 `tracestate` 헤더를 담는 스팬의 [트레이스 상태](https://www.w3.org/TR/trace-context/#tracestate-header)와 [트레이스 플래그](https://www.w3.org/TR/trace-context/#trace-flags)는 `start_span`이나 `start_as_current_span`의 매개변수가 아니다. 이들은 스팬을 시작한 결과이지 입력이 아니므로, 설정하는 방법은 두 가지뿐이다. 유효한 부모 스팬 컨텍스트에서 상속하거나, 샘플러가 생성하게 하는 것이다.

흔한 실수는 트레이스 필드로 이루어진 일반 딕셔너리로 `Context`를 만드는 것이다. 이는 작동하지 않는다. `Context`는 `trace_id`와 `span_id` 필드를 가진 레코드가 아니라, 키가 런타임에 생성되는 불투명한 키-값 매핑이기 때문이다. 그 이름을 써넣으면 아무것도 읽지 않는 값이 저장되고, 스팬은 빈 트레이스 상태를 가진 루트 스팬으로 시작된다.

### 부모에서 트레이스 상태 상속하기 {#부모에서-트레이스-상태-상속하기}

트레이스 상태를 가진 부모 아래에서 스팬을 시작하려면 [스팬 컨텍스트를 수동으로 설정하기](#manually-setting-span-context)에서처럼 부모 스팬 컨텍스트를 `NonRecordingSpan`으로 감싸고 `Context`에 설정한다.

```python
from opentelemetry import trace
from opentelemetry.context import Context
from opentelemetry.trace import NonRecordingSpan, SpanContext, TraceFlags, TraceState
from opentelemetry.sdk.trace import TracerProvider

trace.set_tracer_provider(TracerProvider())
tracer: trace.Tracer = trace.get_tracer("my.tracer")

# The trace and span IDs must be valid, that is, non-zero. A span context built
# from all-zero IDs is not valid, so the SDK ignores it, starts a root span and
# discards the trace state without raising an error.
parent_span_context: SpanContext = SpanContext(
    trace_id=0x0AF7651916CD43DD8448EB211C80319C,
    span_id=0x00F067AA0BA902B7,
    is_remote=True,
    trace_flags=TraceFlags(TraceFlags.SAMPLED),
    trace_state=TraceState([("vendor_key", "vendor_value")]),
)
ctx: Context = trace.set_span_in_context(NonRecordingSpan(parent_span_context))

with tracer.start_as_current_span("child", context=ctx) as span:
    # Prints: vendor_key=vendor_value
    print(span.get_span_context().trace_state.to_header())
```

보통은 부모 스팬 컨텍스트를 직접 만들지 않는다. [전파](propagation.md)에 설명된 것처럼, 전파자가 들어오는 요청의 `traceparent`와 `tracestate` 헤더를 추출할 때 이를 대신한다.

### 트레이스 상태에 항목 추가하기 {#트레이스-상태에-항목-추가하기}

`TraceState`는 불변이므로 `add`, `update`, `delete`는 원본을 수정하지 않고 새 인스턴스를 반환한다. 들어오는 트레이스 상태에 자신의 항목을 추가하려면 받은 것으로부터 새 스팬 컨텍스트를 만든다.

```python
from opentelemetry import trace
from opentelemetry.context import Context
from opentelemetry.trace import NonRecordingSpan, SpanContext, TraceState
from opentelemetry.trace.propagation.tracecontext import TraceContextTextMapPropagator
from opentelemetry.sdk.trace import TracerProvider

trace.set_tracer_provider(TracerProvider())
tracer: trace.Tracer = trace.get_tracer("my.tracer")

carrier: dict[str, str] = {
    "traceparent": "00-0af7651916cd43dd8448eb211c80319c-00f067aa0ba902b7-01",
    "tracestate": "vendor_key=vendor_value",
}
incoming_ctx: Context = TraceContextTextMapPropagator().extract(carrier=carrier)
incoming: SpanContext = trace.get_current_span(incoming_ctx).get_span_context()

updated_trace_state: TraceState = incoming.trace_state.add("my_key", "my_value")

updated_span_context: SpanContext = SpanContext(
    trace_id=incoming.trace_id,
    span_id=incoming.span_id,
    is_remote=incoming.is_remote,
    trace_flags=incoming.trace_flags,
    trace_state=updated_trace_state,
)
updated_ctx: Context = trace.set_span_in_context(NonRecordingSpan(updated_span_context))

with tracer.start_as_current_span("child", context=updated_ctx) as span:
    # Prints: my_key=my_value,vendor_key=vendor_value
    print(span.get_span_context().trace_state.to_header())
```

W3C 트레이스 컨텍스트 명세의 요구에 따라 새 항목은 맨 앞에 배치된다.

### 루트 스팬에 트레이스 상태 설정하기 {#루트-스팬에-트레이스-상태-설정하기}

루트 스팬에는 상속할 부모가 없으므로 트레이스 상태를 부여하는 유일한 방법은 샘플러이다. SDK는 샘플러가 반환하는 `SamplingResult`에서 모든 새 스팬의 트레이스 상태를 가져온다. 이미 사용하는 샘플러를 감싸서, 샘플링 결정은 유지하고 트레이스 상태가 없을 때만 트레이스 상태를 제공하게 한다.

```python
from collections.abc import Sequence

from opentelemetry import trace
from opentelemetry.context import Context
from opentelemetry.trace import Link, SpanKind, TraceState
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.sampling import ALWAYS_ON, ParentBased, Sampler, SamplingResult
from opentelemetry.util.types import Attributes


class TraceStateSeedingSampler(Sampler):
    """Delegates the sampling decision and seeds a trace state onto root spans."""

    def __init__(self, delegate: Sampler, seed: TraceState) -> None:
        self._delegate: Sampler = delegate
        self._seed: TraceState = seed

    def should_sample(
        self,
        parent_context: Context | None,
        trace_id: int,
        name: str,
        kind: SpanKind | None = None,
        attributes: Attributes = None,
        links: Sequence[Link] | None = None,
        trace_state: TraceState | None = None,
    ) -> SamplingResult:
        result: SamplingResult = self._delegate.should_sample(
            parent_context, trace_id, name, kind, attributes, links, trace_state
        )
        if result.trace_state:
            return result
        return SamplingResult(result.decision, result.attributes, self._seed)

    def get_description(self) -> str:
        return f"TraceStateSeedingSampler{{{self._delegate.get_description()}}}"


# Only the root sampler is wrapped, so spans that do have a parent keep
# inheriting the trace state of that parent.
provider: TracerProvider = TracerProvider(
    sampler=ParentBased(
        root=TraceStateSeedingSampler(ALWAYS_ON, TraceState([("vendor_key", "vendor_value")]))
    )
)
tracer: trace.Tracer = provider.get_tracer("my.tracer")

with tracer.start_as_current_span("root") as span:
    # Prints: vendor_key=vendor_value
    print(span.get_span_context().trace_state.to_header())
```

### 트레이스 플래그 {#트레이스-플래그}

생성하는 스팬의 `sampled` 비트는 설정할 수 없다. SDK가 샘플링 결정에서 이를 도출한다. 샘플러가 스팬을 기록하고 샘플링하는 샘플링 결정을 반환하는 경우에만 스팬이 샘플링된 것으로 표시된다.

즉, 샘플러를 선택하여 트레이스 플래그를 제어한다. 기본 샘플러인 `ParentBased(root=ALWAYS_ON)`은 원격 부모의 결정을 따르므로, 위에 표시된 것처럼 `TraceFlags(TraceFlags.SAMPLED)`로 생성한 부모 스팬 컨텍스트는 샘플링되고 기록되는 자식을 만들고, `TraceFlags(TraceFlags.DEFAULT)`로 생성한 것은 둘 다 아닌 자식을 만든다. 트레이스 상태 상속은 샘플링 결정에 의존하지 않으므로 두 경우 모두 트레이스 상태가 상속된다.

## 서로 다른 리소스로 여러 트레이서 프로바이더 사용하기 {#서로-다른-리소스로-여러-트레이서-프로바이더-사용하기}

```python
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, BatchSpanProcessor

# Global tracer provider which can be set only once
trace.set_tracer_provider(
    TracerProvider(resource=Resource.create({"service.name": "service1"}))
)
trace.get_tracer_provider().add_span_processor(BatchSpanProcessor(ConsoleSpanExporter()))

tracer = trace.get_tracer("tracer.one")
with tracer.start_as_current_span("some-name") as span:
    span.set_attribute("key", "value")



another_tracer_provider = TracerProvider(
    resource=Resource.create({"service.name": "service2"})
)
another_tracer_provider.add_span_processor(BatchSpanProcessor(ConsoleSpanExporter()))

another_tracer = trace.get_tracer("tracer.two", tracer_provider=another_tracer_provider)
with another_tracer.start_as_current_span("name-here") as span:
    span.set_attribute("another-key", "another-value")
```
