<!-- 원문: https://openai.github.io/openai-agents-python/ref/tracing/processor_interface/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Processor interface`

<a id="agents.tracing.processor_interface"></a>

### `TracingProcessor` {#agents.tracing.processor_interface.TracingProcessor}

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

#### `on_trace_start` {#agents.tracing.processor_interface.TracingProcessor.on_trace_start}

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

#### `on_trace_end` {#agents.tracing.processor_interface.TracingProcessor.on_trace_end}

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

#### `on_span_start` {#agents.tracing.processor_interface.TracingProcessor.on_span_start}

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

#### `on_function_tool_call_id` {#agents.tracing.processor_interface.TracingProcessor.on_function_tool_call_id}

```python
on_function_tool_call_id(span: Span[FunctionSpanData], call_id: str) -> None
```

러너 함수 도구에 대해 `on_span_start` 이후에 도구 호출 ID를 받습니다.

옵트인하려면 `TracingProcessor` 서브클래스에서 이 메서드를 재정의하세요. 기본 제공자는 `trace_include_sensitive_data=False`인 경우에도 ID를 전달합니다. 이를 신뢰할 수 없고 잠재적으로 민감한 것으로 취급하세요. SDK는 공유 스팬이나 그 내보내기에 ID를 추가하지 않습니다.

스팬을 기준으로 대응시키세요. 가드레일이나 승인으로 인해 도구 실행이 중지될 수 있습니다. 승인 후 새 스팬이 동일한 호출 ID를 가질 수 있습니다. 이 콜백에는 직접 만든 스팬, 다른 종류의 도구, 추적이 비활성화된 실행은 포함되지 않습니다.

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L96-L108)

#### `on_span_end` {#agents.tracing.processor_interface.TracingProcessor.on_span_end}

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

#### `shutdown` {#agents.tracing.processor_interface.TracingProcessor.shutdown}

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

#### `force_flush` {#agents.tracing.processor_interface.TracingProcessor.force_flush}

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

### `TracingExporter` {#agents.tracing.processor_interface.TracingExporter}

기반 클래스: `abc.ABC`

트레이스와 스팬을 내보냅니다. 예를 들어 로그에 기록하거나 백엔드로 보낼 수 있습니다.

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L147-L157)

#### `export` {#agents.tracing.processor_interface.TracingExporter.export}

`abstractmethod`

```python
export(items: list[Trace | Span[Any]]) -> None
```

트레이스와 스팬의 리스트를 내보냅니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items` | `list[Trace \| Span[Any]]` | 내보낼 항목입니다. | *필수* |

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L150-L157)

