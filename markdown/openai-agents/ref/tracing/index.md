<!-- 원문: https://openai.github.io/openai-agents-python/ref/tracing/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 추적 모듈

<a id="agents.tracing"></a>

<a id="agents.tracing.config.TracingConfig"></a>

### `TracingConfig` {#agents.tracing.TracingConfig}

기반 클래스: `TypedDict`

추적 동작과 내보내기의 구성입니다.

소스 코드: [`agents/tracing/config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/config.py#L6-L13)

<a id="agents.tracing.config.TracingConfig.api_key"></a>

#### `api_key` {#agents.tracing.TracingConfig.api_key}

`instance-attribute`

```python
api_key: str
```

트레이스를 내보내는 데 사용되는 선택적 API 키입니다.

<a id="agents.tracing.config.TracingConfig.include_task_and_turn_spans"></a>

#### `include_task_and_turn_spans` {#agents.tracing.TracingConfig.include_task_and_turn_spans}

`instance-attribute`

```python
include_task_and_turn_spans: bool
```

러너가 작업 스팬과 턴 스팬을 만드는지 여부입니다. 생략하면 기본값은 True입니다.

<a id="agents.tracing.processor_interface.TracingProcessor"></a>

### `TracingProcessor` {#agents.tracing.TracingProcessor}

기반 클래스: `abc.ABC`

OpenAI Agents 시스템에서 트레이스와 스팬을 처리하고 모니터링하기 위한 인터페이스입니다.

이 추상 클래스는 모든 추적 프로세서가 구현해야 하는 인터페이스를 정의합니다. 프로세서는 트레이스와 스팬이 시작되고 끝날 때 알림을 받아 추적 데이터를 수집, 처리, 내보낼 수 있습니다.

!!! example "Example"
    ```python
    class CustomProcessor(TracingProcessor):
        def __init__(self):
            self.active_traces = {}
            self.active_spans = {}

        def on_trace_start(self, trace):
            self.active_traces[trace.trace_id] = trace

        def on_trace_end(self, trace):
            # Process completed trace
            del self.active_traces[trace.trace_id]

        def on_span_start(self, span):
            self.active_spans[span.span_id] = span

        def on_span_end(self, span):
            # Process completed span
            del self.active_spans[span.span_id]

        def shutdown(self):
            # Clean up resources
            self.active_traces.clear()
            self.active_spans.clear()

        def force_flush(self):
            # Force processing of any queued items
            pass
    ```

!!! notes "참고"
    - 모든 메서드는 스레드 안전해야 합니다.
    - 메서드는 오랫동안 차단되어서는 안 됩니다.
    - 에이전트 실행을 방해하지 않도록 오류를 적절히 처리하세요.

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L10-L144)

<a id="agents.tracing.processor_interface.TracingProcessor.on_trace_start"></a>

#### `on_trace_start` {#agents.tracing.TracingProcessor.on_trace_start}

`abstractmethod`

```python
on_trace_start(trace: Trace) -> None
```

새 트레이스가 실행을 시작할 때 호출됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `trace` | `Trace` | 시작된 트레이스입니다. 워크플로 이름과 메타데이터를 담고 있습니다. | *필수* |

!!! notes "참고"
    - 트레이스가 시작될 때 동기적으로 호출됩니다.
    - 실행을 차단하지 않도록 빠르게 반환해야 합니다.
    - 모든 오류는 내부에서 잡아 처리해야 합니다.

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L54-L66)

<a id="agents.tracing.processor_interface.TracingProcessor.on_trace_end"></a>

#### `on_trace_end` {#agents.tracing.TracingProcessor.on_trace_end}

`abstractmethod`

```python
on_trace_end(trace: Trace) -> None
```

트레이스가 실행을 완료할 때 호출됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `trace` | `Trace` | 모든 스팬과 결과를 담은 완료된 트레이스입니다. | *필수* |

!!! notes "참고"
    - 트레이스가 끝날 때 동기적으로 호출됩니다.
    - 완전한 트레이스를 내보내거나 처리하기에 좋은 시점입니다.
    - 트레이스별 리소스의 정리를 처리해야 합니다.

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L68-L80)

<a id="agents.tracing.processor_interface.TracingProcessor.on_span_start"></a>

#### `on_span_start` {#agents.tracing.TracingProcessor.on_span_start}

`abstractmethod`

```python
on_span_start(span: Span[Any]) -> None
```

새 스팬이 실행을 시작할 때 호출됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `span` | `Span[Any]` | 시작된 스팬입니다. 작업 세부 정보와 컨텍스트를 담고 있습니다. | *필수* |

!!! notes "참고"
    - 스팬이 시작될 때 동기적으로 호출됩니다.
    - 실행을 차단하지 않도록 빠르게 반환해야 합니다.
    - 스팬은 현재 트레이스/스팬 아래에 자동으로 중첩됩니다.

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L82-L94)

<a id="agents.tracing.processor_interface.TracingProcessor.on_function_tool_call_id"></a>

#### `on_function_tool_call_id` {#agents.tracing.TracingProcessor.on_function_tool_call_id}

```python
on_function_tool_call_id(span: Span[FunctionSpanData], call_id: str) -> None
```

러너 함수 도구에 대해 `on_span_start` 이후에 도구 호출 ID를 받습니다.

옵트인하려면 `TracingProcessor` 서브클래스에서 이 메서드를 재정의하세요. 기본 제공자는 `trace_include_sensitive_data=False`인 경우에도 ID를 전달합니다. 이를 신뢰할 수 없고 잠재적으로 민감한 것으로 취급하세요. SDK는 공유 스팬이나 그 내보내기에 ID를 추가하지 않습니다.

스팬을 기준으로 대응시키세요. 가드레일이나 승인으로 인해 도구 실행이 중지될 수 있습니다. 승인 후 새 스팬이 동일한 호출 ID를 가질 수 있습니다. 이 콜백에는 직접 만든 스팬, 다른 종류의 도구, 추적이 비활성화된 실행은 포함되지 않습니다.

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L96-L108)

<a id="agents.tracing.processor_interface.TracingProcessor.on_span_end"></a>

#### `on_span_end` {#agents.tracing.TracingProcessor.on_span_end}

`abstractmethod`

```python
on_span_end(span: Span[Any]) -> None
```

스팬이 실행을 완료할 때 호출됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `span` | `Span[Any]` | 실행 결과를 담은 완료된 스팬입니다. | *필수* |

!!! notes "참고"
    - 스팬이 끝날 때 동기적으로 호출됩니다.
    - 차단하거나 예외를 발생시켜서는 안 됩니다.
    - 개별 스팬을 내보내거나 처리하기에 좋은 시점입니다.

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L110-L122)

<a id="agents.tracing.processor_interface.TracingProcessor.shutdown"></a>

#### `shutdown` {#agents.tracing.TracingProcessor.shutdown}

`abstractmethod`

```python
shutdown() -> None
```

애플리케이션이 중지될 때 리소스를 정리하기 위해 호출됩니다.

다음과 같은 필요한 정리를 수행해야 합니다.

- 큐에 있는 트레이스/스팬 플러시
- 연결 닫기
- 리소스 해제

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L124-L133)

<a id="agents.tracing.processor_interface.TracingProcessor.force_flush"></a>

#### `force_flush` {#agents.tracing.TracingProcessor.force_flush}

`abstractmethod`

```python
force_flush() -> None
```

큐에 있는 트레이스/스팬을 즉시 처리하도록 강제합니다.

!!! notes "참고"
    - 반환하기 전에 큐에 있는 모든 항목을 처리해야 합니다.
    - 종료 전이나 즉각적인 처리가 필요할 때 유용합니다.
    - 처리가 완료되는 동안 차단될 수 있습니다.

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L135-L144)

<a id="agents.tracing.span_data.SpanData"></a>

### `SpanData` {#agents.tracing.SpanData}

기반 클래스: `abc.ABC`

트레이스의 스팬 데이터를 나타냅니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L11-L25)

<a id="agents.tracing.span_data.SpanData.type"></a>

#### `type` {#agents.tracing.SpanData.type}

`property` `abstractmethod`

```python
type: str
```

스팬의 타입을 반환합니다.

<a id="agents.tracing.span_data.SpanData.export"></a>

#### `export` {#agents.tracing.SpanData.export}

`abstractmethod`

```python
export() -> dict[str, Any]
```

스팬 데이터를 딕셔너리로 내보냅니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L16-L19)

<a id="agents.tracing.spans.SpanError"></a>

### `SpanError` {#agents.tracing.SpanError}

기반 클래스: `TypedDict`

스팬 실행 중에 발생한 오류를 나타냅니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `message` | `str` | 사람이 읽을 수 있는 오류 설명입니다. |
| `data` | `dict[str, Any] \| None` | 추가 오류 컨텍스트를 담은 선택적 딕셔너리입니다. |

소스 코드: [`agents/tracing/spans.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/spans.py#L19-L28)

<a id="agents.tracing.span_data.AgentSpanData"></a>

### `AgentSpanData` {#agents.tracing.AgentSpanData}

기반 클래스: `SpanData`

트레이스의 에이전트 스팬을 나타냅니다. 이름, 핸드오프, 도구, 출력 타입을 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L28-L61)

<a id="agents.tracing.traces.Trace"></a>

### `Trace` {#agents.tracing.Trace}

기반 클래스: `abc.ABC`

관련 스팬과 메타데이터를 담은 완전한 종단 간 워크플로입니다.

트레이스는 논리적 워크플로 또는 작업(예: "Customer Service Query" 또는 "Code Generation")을 나타내며, 해당 워크플로 중에 발생하는 모든 스팬(개별 작업)을 담습니다.

!!! example "Example"
    ```python
    # Basic trace usage
    with trace("Order Processing") as t:
        validation_result = await Runner.run(validator, order_data)
        if validation_result.approved:
            await Runner.run(processor, order_data)

    # Trace with metadata and grouping
    with trace(
        "Customer Service",
        group_id="chat_123",
        metadata={"customer": "user_456"}
    ) as t:
        result = await Runner.run(support_agent, query)
    ```

!!! notes "참고"
    - 설명적인 워크플로 이름을 사용하세요.
    - 일관된 group_id로 관련 트레이스를 그룹화하세요.
    - 필터링/분석을 위해 관련 메타데이터를 추가하세요.
    - 확실한 정리를 위해 컨텍스트 관리자를 사용하세요.
    - 트레이스 데이터를 추가할 때 개인정보 보호를 고려하세요.

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L51-L184)

<a id="agents.tracing.traces.Trace.trace_id"></a>

#### `trace_id` {#agents.tracing.Trace.trace_id}

`property` `abstractmethod`

```python
trace_id: str
```

이 트레이스의 고유 식별자를 가져옵니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `str` | `str` | 'trace_<32_alphanumeric>' 형식의 트레이스 고유 ID입니다. |

!!! notes "참고"
    - ID는 전역적으로 고유합니다.
    - 스팬을 상위 트레이스에 연결하는 데 사용됩니다.
    - 대시보드에서 트레이스를 조회하는 데 사용할 수 있습니다.

<a id="agents.tracing.traces.Trace.name"></a>

#### `name` {#agents.tracing.Trace.name}

`property` `abstractmethod`

```python
name: str
```

이 워크플로 트레이스의 사람이 읽을 수 있는 이름을 가져옵니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `str` | `str` | 워크플로 이름입니다(예: "Customer Service", "Data Processing"). |

!!! notes "참고"
    - 설명적이고 의미가 있어야 합니다.
    - 대시보드에서 그룹화와 필터링에 사용됩니다.
    - 트레이스의 목적을 식별하는 데 도움이 됩니다.

<a id="agents.tracing.traces.Trace.tracing_api_key"></a>

#### `tracing_api_key` {#agents.tracing.Trace.tracing_api_key}

`property` `abstractmethod`

```python
tracing_api_key: str | None
```

이 트레이스와 그 스팬을 내보낼 때 사용할 API 키입니다.

<a id="agents.tracing.traces.Trace.start"></a>

#### `start` {#agents.tracing.Trace.start}

`abstractmethod`

```python
start(mark_as_current: bool = False)
```

트레이스를 시작하고 선택적으로 현재 트레이스로 표시합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `mark_as_current` | `bool` | true이면 이 트레이스를 실행 컨텍스트의 현재 트레이스로 표시합니다. | `False` |

!!! notes "참고"
    - 스팬을 추가하기 전에 호출해야 합니다.
    - 한 번에 하나의 트레이스만 현재 트레이스가 될 수 있습니다.
    - mark_as_current를 사용할 때 스레드 안전합니다.

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L91-L104)

<a id="agents.tracing.traces.Trace.finish"></a>

#### `finish` {#agents.tracing.Trace.finish}

`abstractmethod`

```python
finish(reset_current: bool = False)
```

트레이스를 끝내고 선택적으로 현재 트레이스를 재설정합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `reset_current` | `bool` | true이면 현재 트레이스를 실행 컨텍스트의 이전 트레이스로 재설정합니다. | `False` |

!!! notes "참고"
    - 트레이스를 완료하려면 호출해야 합니다.
    - 열려 있는 모든 스팬을 마무리합니다.
    - reset_current를 사용할 때 스레드 안전합니다.

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L106-L119)

<a id="agents.tracing.traces.Trace.export"></a>

#### `export` {#agents.tracing.Trace.export}

`abstractmethod`

```python
export() -> dict[str, Any] | None
```

트레이스 데이터를 직렬화 가능한 딕셔너리로 내보냅니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `dict[str, Any] \| None` | dict \| None: 트레이스 데이터를 담은 딕셔너리이며, 추적이 비활성화된 경우 None입니다. |

!!! notes "참고"
    - 모든 스팬과 그 데이터를 포함합니다.
    - 트레이스를 백엔드로 보내는 데 사용됩니다.
    - 메타데이터와 그룹 ID를 포함할 수 있습니다.

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L151-L163)

<a id="agents.tracing.traces.Trace.to_json"></a>

#### `to_json` {#agents.tracing.Trace.to_json}

```python
to_json(*, include_tracing_api_key: bool = False) -> dict[str, Any] | None
```

저장 또는 전송을 위해 트레이스 메타데이터를 직렬화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `include_tracing_api_key` | `bool` | True이면 추적 API 키를 포함합니다. 시크릿이 의도치 않게 저장되는 것을 막기 위해 기본값은 False입니다. | `False` |

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L171-L184)

<a id="agents.tracing.spans.Span"></a>

### `Span` {#agents.tracing.Span}

기반 클래스: `abc.ABC`, `Generic[TSpanData]`

타이밍과 컨텍스트가 있는 추적 가능한 작업을 나타내기 위한 기본 클래스입니다.

스팬은 트레이스 안의 단일 작업(예: LLM 호출, 도구 실행 또는 에이전트 실행)을 나타냅니다. 스팬은 타이밍, 작업 간의 관계, 작업별 데이터를 추적합니다.

!!! type-args "타입 인수"
    TSpanData: 이 스팬이 담는 스팬별 데이터의 타입입니다.

!!! example "Example"
    ```python
    # Creating a custom span
    with custom_span("database_query", {
        "operation": "SELECT",
        "table": "users"
    }) as span:
        results = await db.query("SELECT * FROM users")
        span.span_data.data["output"] = {"count": len(results)}

    # Handling errors in spans
    with custom_span("risky_operation") as span:
        try:
            result = perform_risky_operation()
        except Exception as e:
            span.set_error({
                "message": str(e),
                "data": {"operation": "risky_operation"}
            })
            raise
    ```

    참고:

    - 스팬은 현재 트레이스 아래에 자동으로 중첩됩니다.
    - 확실한 시작/종료를 위해 컨텍스트 관리자를 사용하세요.
    - 관련 데이터를 포함하되 민감한 정보는 피하세요.
    - set_error()를 사용하여 오류를 적절히 처리하세요.

소스 코드: [`agents/tracing/spans.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/spans.py#L59-L213)

<a id="agents.tracing.spans.Span.trace_id"></a>

#### `trace_id` {#agents.tracing.Span.trace_id}

`property` `abstractmethod`

```python
trace_id: str
```

이 스팬이 속한 트레이스의 ID입니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `str` | `str` | 상위 트레이스의 고유 식별자입니다. |

<a id="agents.tracing.spans.Span.span_id"></a>

#### `span_id` {#agents.tracing.Span.span_id}

`property` `abstractmethod`

```python
span_id: str
```

이 스팬의 고유 식별자입니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `str` | `str` | 트레이스 안에서 스팬의 고유 ID입니다. |

<a id="agents.tracing.spans.Span.span_data"></a>

#### `span_data` {#agents.tracing.Span.span_data}

`property` `abstractmethod`

```python
span_data: TSpanData
```

이 스팬의 작업별 데이터입니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `TSpanData` | `TSpanData` | 이 스팬 타입에 특정한 데이터입니다(예: LLM 생성 데이터). |

<a id="agents.tracing.spans.Span.parent_id"></a>

#### `parent_id` {#agents.tracing.Span.parent_id}

`property` `abstractmethod`

```python
parent_id: str | None
```

상위 스팬이 있는 경우 그 ID입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str \| None` | str \| None: 상위 스팬의 ID이며, 루트 스팬인 경우 None입니다. |

<a id="agents.tracing.spans.Span.error"></a>

#### `error` {#agents.tracing.Span.error}

`property` `abstractmethod`

```python
error: SpanError | None
```

스팬 실행 중에 발생한 오류입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `SpanError \| None` | SpanError \| None: 오류가 발생한 경우 오류 세부 정보이며, 그렇지 않으면 None입니다. |

<a id="agents.tracing.spans.Span.started_at"></a>

#### `started_at` {#agents.tracing.Span.started_at}

`property` `abstractmethod`

```python
started_at: str | None
```

스팬이 실행을 시작한 시각입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str \| None` | str \| None: 스팬 시작의 ISO 형식 타임스탬프이며, 시작되지 않은 경우 None입니다. |

<a id="agents.tracing.spans.Span.ended_at"></a>

#### `ended_at` {#agents.tracing.Span.ended_at}

`property` `abstractmethod`

```python
ended_at: str | None
```

스팬이 실행을 끝낸 시각입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str \| None` | str \| None: 스팬 종료의 ISO 형식 타임스탬프이며, 끝나지 않은 경우 None입니다. |

<a id="agents.tracing.spans.Span.tracing_api_key"></a>

#### `tracing_api_key` {#agents.tracing.Span.tracing_api_key}

`property` `abstractmethod`

```python
tracing_api_key: str | None
```

이 스팬을 내보낼 때 사용할 API 키입니다.

<a id="agents.tracing.spans.Span.trace_metadata"></a>

#### `trace_metadata` {#agents.tracing.Span.trace_metadata}

`property`

```python
trace_metadata: dict[str, Any] | None
```

이 스팬이 상속한 트레이스 수준 메타데이터입니다(사용 가능한 경우).

<a id="agents.tracing.spans.Span.start"></a>

#### `start` {#agents.tracing.Span.start}

`abstractmethod`

```python
start(mark_as_current: bool = False)
```

스팬을 시작합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `mark_as_current` | `bool` | true이면 스팬이 현재 스팬으로 표시됩니다. | `False` |

소스 코드: [`agents/tracing/spans.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/spans.py#L128-L136)

<a id="agents.tracing.spans.Span.finish"></a>

#### `finish` {#agents.tracing.Span.finish}

`abstractmethod`

```python
finish(reset_current: bool = False) -> None
```

스팬을 끝냅니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `reset_current` | `bool` | true이면 현재 스팬인 이 스팬이 재설정됩니다. | `False` |

소스 코드: [`agents/tracing/spans.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/spans.py#L138-L146)

<a id="agents.tracing.span_data.TaskSpanData"></a>

### `TaskSpanData` {#agents.tracing.TaskSpanData}

기반 클래스: `SpanData`

한 번의 최상위 Runner 실행을 나타냅니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L64-L95)

<a id="agents.tracing.span_data.TurnSpanData"></a>

### `TurnSpanData` {#agents.tracing.TurnSpanData}

기반 클래스: `SpanData`

에이전트 루프의 한 턴을 나타냅니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L98-L132)

<a id="agents.tracing.context.TraceCtxManager"></a>

### `TraceCtxManager` {#agents.tracing.TraceCtxManager}

트레이스가 없으면 만들고 실행 동안 그 수명 주기를 관리합니다.

소스 코드: [`agents/tracing/context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/context.py#L101-L148)

<a id="agents.tracing.span_data.FunctionSpanData"></a>

### `FunctionSpanData` {#agents.tracing.FunctionSpanData}

기반 클래스: `SpanData`

트레이스의 함수 스팬을 나타냅니다. 입력, 출력, MCP 데이터(해당하는 경우)를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L135-L166)

<a id="agents.tracing.span_data.GenerationSpanData"></a>

### `GenerationSpanData` {#agents.tracing.GenerationSpanData}

기반 클래스: `SpanData`

트레이스의 생성 스팬을 나타냅니다. 입력, 출력, 모델, 모델 구성, 사용량, 선택적 도구 정의를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L169-L213)

<a id="agents.tracing.span_data.ResponseSpanData"></a>

### `ResponseSpanData` {#agents.tracing.ResponseSpanData}

기반 클래스: `SpanData`

트레이스의 응답 스팬을 나타냅니다. 응답과 입력을 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L216-L246)

<a id="agents.tracing.span_data.HandoffSpanData"></a>

### `HandoffSpanData` {#agents.tracing.HandoffSpanData}

기반 클래스: `SpanData`

트레이스의 핸드오프 스팬을 나타냅니다. 원본 에이전트와 대상 에이전트를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L249-L270)

<a id="agents.tracing.provider.TraceProvider"></a>

### `TraceProvider` {#agents.tracing.TraceProvider}

기반 클래스: `ABC`

트레이스와 스팬을 만들기 위한 인터페이스입니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L268-L367)

<a id="agents.tracing.provider.TraceProvider.register_processor"></a>

#### `register_processor` {#agents.tracing.TraceProvider.register_processor}

`abstractmethod`

```python
register_processor(processor: TracingProcessor) -> None
```

모든 트레이스와 스팬을 받을 프로세서를 추가합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L271-L273)

<a id="agents.tracing.provider.TraceProvider.set_processors"></a>

#### `set_processors` {#agents.tracing.TraceProvider.set_processors}

`abstractmethod`

```python
set_processors(processors: list[TracingProcessor]) -> None
```

프로세서 리스트를 ``processors``로 대체합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L275-L277)

<a id="agents.tracing.provider.TraceProvider.get_processors"></a>

#### `get_processors` {#agents.tracing.TraceProvider.get_processors}

```python
get_processors() -> tuple[TracingProcessor, ...]
```

등록된 프로세서의 스냅샷을 등록 순서대로 반환합니다.

사용자 정의 제공자는 검사를 지원하기 위해 이 선택적 메서드를 재정의할 수 있습니다. 기존 제공자는 이를 구현하지 않아도 계속 사용할 수 있습니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L279-L285)

<a id="agents.tracing.provider.TraceProvider.remove_processor"></a>

#### `remove_processor` {#agents.tracing.TraceProvider.remove_processor}

```python
remove_processor(processor: TracingProcessor) -> None
```

이 인스턴스 자체의 모든 등록을 종료하지 않고 제거합니다.

사용자 정의 제공자는 제거를 지원하기 위해 이 선택적 메서드를 재정의할 수 있습니다. 기존 제공자는 이를 구현하지 않아도 계속 사용할 수 있습니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L287-L293)

<a id="agents.tracing.provider.TraceProvider.get_current_trace"></a>

#### `get_current_trace` {#agents.tracing.TraceProvider.get_current_trace}

`abstractmethod`

```python
get_current_trace() -> Trace | None
```

현재 활성 트레이스가 있으면 반환합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L295-L297)

<a id="agents.tracing.provider.TraceProvider.get_current_span"></a>

#### `get_current_span` {#agents.tracing.TraceProvider.get_current_span}

`abstractmethod`

```python
get_current_span() -> Span[Any] | None
```

현재 활성 스팬이 있으면 반환합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L299-L301)

<a id="agents.tracing.provider.TraceProvider.set_disabled"></a>

#### `set_disabled` {#agents.tracing.TraceProvider.set_disabled}

`abstractmethod`

```python
set_disabled(disabled: bool) -> None
```

추적을 전역적으로 활성화하거나 비활성화합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L303-L305)

<a id="agents.tracing.provider.TraceProvider.is_disabled"></a>

#### `is_disabled` {#agents.tracing.TraceProvider.is_disabled}

```python
is_disabled() -> bool
```

전역 추적이 비활성화되었는지 여부입니다.

기존 사용자 정의 제공자는 ``set_disabled`` 구현이 사용하는 것과 동일한 상태를 보고하도록 이 조회를 재정의할 때까지 서버 추적을 비활성화된 상태로 유지합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L307-L313)

<a id="agents.tracing.provider.TraceProvider.time_iso"></a>

#### `time_iso` {#agents.tracing.TraceProvider.time_iso}

`abstractmethod`

```python
time_iso() -> str
```

현재 시각을 ISO 8601 형식으로 반환합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L315-L317)

<a id="agents.tracing.provider.TraceProvider.gen_trace_id"></a>

#### `gen_trace_id` {#agents.tracing.TraceProvider.gen_trace_id}

`abstractmethod`

```python
gen_trace_id() -> str
```

새 트레이스 식별자를 생성합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L319-L321)

<a id="agents.tracing.provider.TraceProvider.gen_span_id"></a>

#### `gen_span_id` {#agents.tracing.TraceProvider.gen_span_id}

`abstractmethod`

```python
gen_span_id() -> str
```

새 스팬 식별자를 생성합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L323-L325)

<a id="agents.tracing.provider.TraceProvider.gen_group_id"></a>

#### `gen_group_id` {#agents.tracing.TraceProvider.gen_group_id}

`abstractmethod`

```python
gen_group_id() -> str
```

새 그룹 식별자를 생성합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L327-L329)

<a id="agents.tracing.provider.TraceProvider.create_trace"></a>

#### `create_trace` {#agents.tracing.TraceProvider.create_trace}

`abstractmethod`

```python
create_trace(
    name: str,
    trace_id: str | None = None,
    group_id: str | None = None,
    metadata: dict[str, Any] | None = None,
    disabled: bool = False,
    tracing: TracingConfig | None = None,
) -> Trace
```

새 트레이스를 만듭니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L331-L341)

<a id="agents.tracing.provider.TraceProvider.create_span"></a>

#### `create_span` {#agents.tracing.TraceProvider.create_span}

`abstractmethod`

```python
create_span(
    span_data: TSpanData,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[TSpanData]
```

새 스팬을 만듭니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L343-L351)

<a id="agents.tracing.provider.TraceProvider.force_flush"></a>

#### `force_flush` {#agents.tracing.TraceProvider.force_flush}

```python
force_flush() -> None
```

등록된 모든 프로세서가 버퍼링된 트레이스/스팬을 즉시 플러시하도록 강제합니다.

기본 구현은 아무 작업도 하지 않으므로, 기존 사용자 정의 ``TraceProvider`` 구현은 이 메서드를 추가하지 않아도 계속 작동합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L353-L359)

<a id="agents.tracing.provider.TraceProvider.shutdown"></a>

#### `shutdown` {#agents.tracing.TraceProvider.shutdown}

```python
shutdown() -> None
```

제공자가 사용하는 모든 리소스를 정리합니다.

기본 구현은 아무 작업도 하지 않으므로, 기존 사용자 정의 ``TraceProvider`` 구현은 이 메서드를 추가하지 않아도 계속 작동합니다.

소스 코드: [`agents/tracing/provider.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/provider.py#L361-L367)

<a id="agents.tracing.span_data.CustomSpanData"></a>

### `CustomSpanData` {#agents.tracing.CustomSpanData}

기반 클래스: `SpanData`

트레이스의 사용자 정의 스팬을 나타냅니다. 이름과 데이터 프로퍼티 모음을 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L273-L294)

<a id="agents.tracing.span_data.GuardrailSpanData"></a>

### `GuardrailSpanData` {#agents.tracing.GuardrailSpanData}

기반 클래스: `SpanData`

트레이스의 가드레일 스팬을 나타냅니다. 이름과 트리거 상태를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L297-L318)

<a id="agents.tracing.span_data.TranscriptionSpanData"></a>

### `TranscriptionSpanData` {#agents.tracing.TranscriptionSpanData}

기반 클래스: `SpanData`

트레이스의 전사 스팬을 나타냅니다. 입력, 출력, 모델, 모델 구성을 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L321-L363)

<a id="agents.tracing.span_data.SpeechSpanData"></a>

### `SpeechSpanData` {#agents.tracing.SpeechSpanData}

기반 클래스: `SpanData`

트레이스의 음성 스팬을 나타냅니다. 입력, 출력, 모델, 모델 구성, 첫 콘텐츠 타임스탬프를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L366-L405)

<a id="agents.tracing.span_data.SpeechGroupSpanData"></a>

### `SpeechGroupSpanData` {#agents.tracing.SpeechGroupSpanData}

기반 클래스: `SpanData`

트레이스의 음성 그룹 스팬을 나타냅니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L408-L429)

<a id="agents.tracing.span_data.MCPListToolsSpanData"></a>

### `MCPListToolsSpanData` {#agents.tracing.MCPListToolsSpanData}

기반 클래스: `SpanData`

트레이스의 MCP 도구 목록 스팬을 나타냅니다. 서버와 결과를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L432-L456)

<a id="agents.tracing.util.gen_trace_id"></a>

### `gen_trace_id` {#agents.tracing.gen_trace_id}

```python
gen_trace_id() -> str
```

새 트레이스 ID를 생성합니다.

소스 코드: [`agents/tracing/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/util.py#L9-L11)

<a id="agents.tracing.util.gen_span_id"></a>

### `gen_span_id` {#agents.tracing.gen_span_id}

```python
gen_span_id() -> str
```

새 스팬 ID를 생성합니다.

소스 코드: [`agents/tracing/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/util.py#L14-L16)

<a id="agents.tracing.setup.set_trace_provider"></a>

### `set_trace_provider` {#agents.tracing.set_trace_provider}

```python
set_trace_provider(provider: TraceProvider) -> None
```

추적 유틸리티가 사용하는 전역 트레이스 제공자를 설정합니다.

소스 코드: [`agents/tracing/setup.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/setup.py#L27-L36)

<a id="agents.tracing.create.trace"></a>

### `trace` {#agents.tracing.trace}

```python
trace(
    workflow_name: str,
    trace_id: str | None = None,
    group_id: str | None = None,
    metadata: dict[str, Any] | None = None,
    tracing: TracingConfig | None = None,
    disabled: bool = False,
) -> Trace
```

새 트레이스를 만듭니다. 트레이스는 자동으로 시작되지 않습니다. 컨텍스트 관리자로 사용하거나(`with trace(...):`) `trace.start()` + `trace.finish()`를 직접 호출해야 합니다.

워크플로 이름과 선택적 그룹화 식별자 외에도, 임의의 메타데이터 딕셔너리를 제공하여 추가 사용자 정의 정보를 트레이스에 첨부할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `workflow_name` | `str` | 논리적 앱 또는 워크플로의 이름입니다. 예를 들어 코딩 에이전트에는 "code_bot"을, 고객 지원 에이전트에는 "customer_support_agent"를 제공할 수 있습니다. | *필수* |
| `trace_id` | `str \| None` | 트레이스의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_trace_id()`를 사용하여 트레이스 ID를 생성할 것을 권장합니다. | `None` |
| `group_id` | `str \| None` | 동일한 대화 또는 프로세스의 여러 트레이스를 연결하기 위한 선택적 그룹화 식별자입니다. 예를 들어 채팅 스레드 ID를 사용할 수 있습니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 트레이스에 첨부할 추가 메타데이터의 선택적 딕셔너리입니다. | `None` |
| `tracing` | `TracingConfig \| None` | 이 트레이스를 내보내기 위한 선택적 추적 구성입니다. | `None` |
| `disabled` | `bool` | True이면 Trace를 반환하지만 그 Trace는 기록되지 않습니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Trace` | 새로 만들어진 트레이스 객체입니다. |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L31-L76)

<a id="agents.tracing.setup.get_trace_provider"></a>

### `get_trace_provider` {#agents.tracing.get_trace_provider}

```python
get_trace_provider() -> TraceProvider
```

추적 유틸리티가 사용하는 전역 트레이스 제공자를 가져옵니다.

기본 제공자와 프로세서는 처음 접근할 때 지연 초기화되므로, SDK를 임포트해도 네트워크 클라이언트나 스레딩 기본 요소가 만들어지지 않습니다.

소스 코드: [`agents/tracing/setup.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/setup.py#L39-L66)

<a id="agents.tracing.create.get_current_trace"></a>

### `get_current_trace` {#agents.tracing.get_current_trace}

```python
get_current_trace() -> Trace | None
```

현재 활성 트레이스가 있으면 반환합니다.

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L79-L81)

<a id="agents.tracing.create.get_current_span"></a>

### `get_current_span` {#agents.tracing.get_current_span}

```python
get_current_span() -> Span[Any] | None
```

현재 활성 스팬이 있으면 반환합니다.

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L84-L86)

<a id="agents.tracing.create.agent_span"></a>

### `agent_span` {#agents.tracing.agent_span}

```python
agent_span(
    name: str,
    handoffs: list[str] | None = None,
    tools: list[str] | None = None,
    output_type: str | None = None,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[AgentSpanData]
```

새 에이전트 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with agent_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 에이전트의 이름입니다. | *필수* |
| `handoffs` | `list[str] \| None` | 이 에이전트가 제어권을 넘길 수 있는 에이전트 이름의 선택적 리스트입니다. | `None` |
| `tools` | `list[str] \| None` | 이 에이전트가 사용할 수 있는 도구 이름의 선택적 리스트입니다. | `None` |
| `output_type` | `str \| None` | 에이전트가 생성하는 출력 타입의 선택적 이름입니다. | `None` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Span[AgentSpanData]` | 새로 만들어진 에이전트 스팬입니다. |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L89-L121)

### `add_trace_processor` {#agents.tracing.add_trace_processor}

```python
add_trace_processor(span_processor: TracingProcessor) -> None
```

새 트레이스 프로세서를 추가합니다. 이 프로세서는 모든 트레이스/스팬을 받습니다.

소스 코드: [`agents/tracing/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/__init__.py#L96-L100)

### `set_trace_processors` {#agents.tracing.set_trace_processors}

```python
set_trace_processors(processors: list[TracingProcessor]) -> None
```

트레이스 프로세서의 리스트를 설정합니다. 현재 프로세서 리스트를 대체합니다.

소스 코드: [`agents/tracing/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/__init__.py#L103-L107)

### `get_trace_processors` {#agents.tracing.get_trace_processors}

```python
get_trace_processors() -> tuple[TracingProcessor, ...]
```

프로세서의 불변 스냅샷을 등록 순서대로 반환합니다.

이후의 등록 변경은 이 튜플을 바꾸지 않습니다. ``set_trace_processors(list(snapshot))``로 이를 복원하려면 트레이스 사이에서 변경을 조율하세요. 스냅샷과 복원은 다른 등록에 대해 원자적이지 않습니다. 사용자 정의 제공자는 ``get_processors``를 구현하여 옵트인해야 합니다. 그렇지 않으면 ``NotImplementedError``가 발생합니다.

소스 코드: [`agents/tracing/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/__init__.py#L110-L119)

### `remove_trace_processor` {#agents.tracing.remove_trace_processor}

```python
remove_trace_processor(processor: TracingProcessor) -> None
```

이 프로세서 인스턴스 자체의 모든 등록을 제거합니다.

기본 제공자는 없는 인스턴스를 무시합니다. 프로세서는 트레이스 사이에서 제거하세요. 제거는 이미 진행 중인 콜백을 기다리거나 활성 트레이스/스팬의 균형을 맞추지 않습니다. 프로세서를 플러시하거나 종료하지도 않습니다. 작업이 끝난 후의 정리는 여전히 프로세서 소유자의 책임입니다. 사용자 정의 제공자는 ``remove_processor``를 구현하여 옵트인해야 합니다. 그렇지 않으면 ``NotImplementedError``가 발생합니다.

소스 코드: [`agents/tracing/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/__init__.py#L122-L132)

<a id="agents.tracing.create.task_span"></a>

### `task_span` {#agents.tracing.task_span}

```python
task_span(
    name: str,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[TaskSpanData]
```

새 작업 스팬을 만듭니다. 이는 한 번의 최상위 Runner 호출을 나타냅니다.

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L124-L136)

### `set_tracing_disabled` {#agents.tracing.set_tracing_disabled}

```python
set_tracing_disabled(disabled: bool) -> None
```

추적을 전역적으로 비활성화할지 여부를 설정합니다.

소스 코드: [`agents/tracing/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/__init__.py#L135-L139)

<a id="agents.tracing.create.turn_span"></a>

### `turn_span` {#agents.tracing.turn_span}

```python
turn_span(
    turn: int,
    agent_name: str,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[TurnSpanData]
```

새 턴 스팬을 만듭니다. 이는 에이전트 루프의 한 턴을 나타냅니다.

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L139-L152)

### `set_tracing_export_api_key` {#agents.tracing.set_tracing_export_api_key}

```python
set_tracing_export_api_key(api_key: str) -> None
```

백엔드 익스포터의 OpenAI API 키를 설정합니다.

소스 코드: [`agents/tracing/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/__init__.py#L142-L146)

### `flush_traces` {#agents.tracing.flush_traces}

```python
flush_traces() -> None
```

버퍼링된 트레이스와 스팬을 즉시 내보내도록 강제합니다.

기본 ``BatchTraceProcessor``는 이미 백그라운드에서 주기적으로 트레이스를 내보냅니다. 워커, 백그라운드 작업 또는 요청 핸들러에서 다음 예약된 플러시를 기다리지 않고 작업 단위가 끝난 직후 트레이스를 바로 볼 수 있어야 할 때 이를 호출하세요.

소스 코드: [`agents/tracing/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/__init__.py#L149-L157)

<a id="agents.tracing.create.function_span"></a>

### `function_span` {#agents.tracing.function_span}

```python
function_span(
    name: str,
    input: str | None = None,
    output: str | None = None,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[FunctionSpanData]
```

새 함수 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with function_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 함수의 이름입니다. | *필수* |
| `input` | `str \| None` | 함수의 입력입니다. | `None` |
| `output` | `str \| None` | 함수의 출력입니다. | `None` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Span[FunctionSpanData]` | 새로 만들어진 함수 스팬입니다. |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L155-L185)

<a id="agents.tracing.create.generation_span"></a>

### `generation_span` {#agents.tracing.generation_span}

```python
generation_span(
    input: Sequence[Mapping[str, Any]] | None = None,
    output: Sequence[Mapping[str, Any]] | None = None,
    model: str | None = None,
    model_config: Mapping[str, Any] | None = None,
    usage: dict[str, Any] | None = None,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
    tools: Sequence[Mapping[str, Any]] | None = None,
) -> Span[GenerationSpanData]
```

새 생성 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with generation_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

이 스팬은 입력 메시지 시퀀스, 생성된 출력, 모델 이름과 구성, 사용량 데이터를 포함한 모델 생성의 세부 정보를 캡처합니다. 모델 응답 식별자만 캡처하면 되는 경우에는 대신 `response_span()`을 사용하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `input` | `Sequence[Mapping[str, Any]] \| None` | 모델로 전송된 입력 메시지의 시퀀스입니다. | `None` |
| `output` | `Sequence[Mapping[str, Any]] \| None` | 모델에서 받은 출력 메시지의 시퀀스입니다. | `None` |
| `model` | `str \| None` | 생성에 사용된 모델 식별자입니다. | `None` |
| `model_config` | `Mapping[str, Any] \| None` | 사용된 모델 구성(하이퍼파라미터)입니다. | `None` |
| `tools` | `Sequence[Mapping[str, Any]] \| None` | 핸드오프를 포함하여 이 생성에 제공된, SDK가 변환한 도구 정의입니다. | `None` |
| `usage` | `dict[str, Any] \| None` | 사용량 정보(입력 토큰, 출력 토큰 등)의 딕셔너리입니다. | `None` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Span[GenerationSpanData]` | 새로 만들어진 생성 스팬입니다. |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L188-L236)

<a id="agents.tracing.create.response_span"></a>

### `response_span` {#agents.tracing.response_span}

```python
response_span(
    response: Response | None = None,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[ResponseSpanData]
```

새 응답 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with response_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `response` | `Response \| None` | OpenAI Response 객체입니다. | `None` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L239-L262)

<a id="agents.tracing.create.handoff_span"></a>

### `handoff_span` {#agents.tracing.handoff_span}

```python
handoff_span(
    from_agent: str | None = None,
    to_agent: str | None = None,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[HandoffSpanData]
```

새 핸드오프 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with handoff_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `from_agent` | `str \| None` | 핸드오프하는 에이전트의 이름입니다. | `None` |
| `to_agent` | `str \| None` | 핸드오프를 받는 에이전트의 이름입니다. | `None` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Span[HandoffSpanData]` | 새로 만들어진 핸드오프 스팬입니다. |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L265-L293)

<a id="agents.tracing.create.custom_span"></a>

### `custom_span` {#agents.tracing.custom_span}

```python
custom_span(
    name: str,
    data: dict[str, Any] | None = None,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[CustomSpanData]
```

자체 메타데이터를 추가할 수 있는 새 사용자 정의 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with custom_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 사용자 정의 스팬의 이름입니다. | *필수* |
| `data` | `dict[str, Any] \| None` | 스팬과 연관시킬 임의의 구조화된 데이터입니다. | `None` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Span[CustomSpanData]` | 새로 만들어진 사용자 정의 스팬입니다. |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L296-L325)

<a id="agents.tracing.create.guardrail_span"></a>

### `guardrail_span` {#agents.tracing.guardrail_span}

```python
guardrail_span(
    name: str,
    triggered: bool = False,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[GuardrailSpanData]
```

새 가드레일 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with guardrail_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 가드레일의 이름입니다. | *필수* |
| `triggered` | `bool` | 가드레일이 트리거되었는지 여부입니다. | `False` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L328-L353)

<a id="agents.tracing.create.transcription_span"></a>

### `transcription_span` {#agents.tracing.transcription_span}

```python
transcription_span(
    model: str | None = None,
    input: str | None = None,
    input_format: str | None = 'pcm',
    output: str | None = None,
    model_config: Mapping[str, Any] | None = None,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[TranscriptionSpanData]
```

새 전사 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with transcription_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model` | `str \| None` | 음성 텍스트 변환에 사용된 모델의 이름입니다. | `None` |
| `input` | `str \| None` | 음성 텍스트 변환 전사의 오디오 입력으로, 오디오 바이트를 base64로 인코딩한 문자열입니다. | `None` |
| `input_format` | `str \| None` | 오디오 입력의 형식입니다(기본값은 "pcm"). | `'pcm'` |
| `output` | `str \| None` | 음성 텍스트 변환 전사의 출력입니다. | `None` |
| `model_config` | `Mapping[str, Any] \| None` | 사용된 모델 구성(하이퍼파라미터)입니다. | `None` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Span[TranscriptionSpanData]` | 새로 만들어진 음성 텍스트 변환 스팬입니다. |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L356-L397)

<a id="agents.tracing.create.speech_span"></a>

### `speech_span` {#agents.tracing.speech_span}

```python
speech_span(
    model: str | None = None,
    input: str | None = None,
    output: str | None = None,
    output_format: str | None = 'pcm',
    model_config: Mapping[str, Any] | None = None,
    first_content_at: str | None = None,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[SpeechSpanData]
```

새 음성 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with speech_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model` | `str \| None` | 텍스트 음성 변환에 사용된 모델의 이름입니다. | `None` |
| `input` | `str \| None` | 텍스트 음성 변환의 텍스트 입력입니다. | `None` |
| `output` | `str \| None` | 텍스트 음성 변환의 오디오 출력으로, PCM 오디오 바이트를 base64로 인코딩한 문자열입니다. | `None` |
| `output_format` | `str \| None` | 오디오 출력의 형식입니다(기본값은 "pcm"). | `'pcm'` |
| `model_config` | `Mapping[str, Any] \| None` | 사용된 모델 구성(하이퍼파라미터)입니다. | `None` |
| `first_content_at` | `str \| None` | 오디오 출력의 첫 번째 바이트가 나온 시각입니다. | `None` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L400-L440)

<a id="agents.tracing.create.speech_group_span"></a>

### `speech_group_span` {#agents.tracing.speech_group_span}

```python
speech_group_span(
    input: str | None = None,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[SpeechGroupSpanData]
```

새 음성 그룹 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with speech_group_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `input` | `str \| None` | 음성 요청에 사용된 입력 텍스트입니다. | `None` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L443-L466)

<a id="agents.tracing.create.mcp_tools_span"></a>

### `mcp_tools_span` {#agents.tracing.mcp_tools_span}

```python
mcp_tools_span(
    server: str | None = None,
    result: list[str] | None = None,
    span_id: str | None = None,
    parent: Trace | Span[Any] | None = None,
    disabled: bool = False,
) -> Span[MCPListToolsSpanData]
```

새 MCP 도구 목록 스팬을 만듭니다. 스팬은 자동으로 시작되지 않습니다. `with mcp_tools_span() ...`을 사용하거나 `span.start()` + `span.finish()`를 직접 호출해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `server` | `str \| None` | MCP 서버의 이름입니다. | `None` |
| `result` | `list[str] \| None` | MCP 도구 목록 호출의 결과입니다. | `None` |
| `span_id` | `str \| None` | 스팬의 ID입니다. 선택 사항입니다. 제공하지 않으면 ID를 생성합니다. ID의 형식이 올바르도록 보장하려면 `util.gen_span_id()`를 사용하여 스팬 ID를 생성할 것을 권장합니다. | `None` |
| `parent` | `Trace \| Span[Any] \| None` | 상위 스팬 또는 트레이스입니다. 제공하지 않으면 현재 트레이스/스팬을 자동으로 상위 항목으로 사용합니다. | `None` |
| `disabled` | `bool` | True이면 Span을 반환하지만 그 Span은 기록되지 않습니다. | `False` |

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L469-L494)

