<!-- 원문: https://openai.github.io/openai-agents-python/ref/tracing/processors/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Processors`

<a id="agents.tracing.processors"></a>

### `ConsoleSpanExporter` {#agents.tracing.processors.ConsoleSpanExporter}

기반 클래스: `TracingExporter`

트레이스와 스팬을 콘솔에 출력합니다.

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L28-L42)

### `BackendSpanExporter` {#agents.tracing.processors.BackendSpanExporter}

기반 클래스: `TracingExporter`

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L45-L708)

<a id="agents.tracing.processors.BackendSpanExporter.__init__"></a>

#### `__init__`

```python
__init__(
    api_key: str | None = None,
    organization: str | None = None,
    project: str | None = None,
    endpoint: str = _OPENAI_TRACING_INGEST_ENDPOINT,
    max_retries: int = 3,
    base_delay: float = 1.0,
    max_delay: float = 30.0,
)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `api_key` | `str \| None` | "Authorization" 헤더의 API 키입니다. 제공하지 않으면 기본값은 `os.environ["OPENAI_API_KEY"]`입니다. | `None` |
| `organization` | `str \| None` | 사용할 OpenAI 조직입니다. 제공하지 않으면 기본값은 `os.environ["OPENAI_ORG_ID"]`입니다. | `None` |
| `project` | `str \| None` | 사용할 OpenAI 프로젝트입니다. 제공하지 않으면 기본값은 `os.environ["OPENAI_PROJECT_ID"]`입니다. | `None` |
| `endpoint` | `str` | 트레이스/스팬을 게시할 HTTP 엔드포인트입니다. | `_OPENAI_TRACING_INGEST_ENDPOINT` |
| `max_retries` | `int` | 실패 시 최대 재시도 횟수입니다. | `3` |
| `base_delay` | `float` | 첫 번째 백오프의 기본 지연(초)입니다. | `1.0` |
| `max_delay` | `float` | 백오프 증가의 최대 지연(초)입니다. | `30.0` |

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L61-L94)

#### `set_api_key` {#agents.tracing.processors.BackendSpanExporter.set_api_key}

```python
set_api_key(api_key: str)
```

익스포터의 OpenAI API 키를 설정합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `api_key` | `str` | 사용할 OpenAI API 키입니다. OpenAI Python 클라이언트가 사용하는 것과 동일한 키입니다. | *필수* |

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L96-L103)

#### `close` {#agents.tracing.processors.BackendSpanExporter.close}

```python
close()
```

기반 HTTP 클라이언트를 닫습니다.

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L703-L705)

### `BatchTraceProcessor` {#agents.tracing.processors.BatchTraceProcessor}

기반 클래스: `TracingProcessor`

몇 가지 구현 참고 사항은 다음과 같습니다.

1. 스레드 안전한 Queue를 사용합니다.
2. 성능 문제를 최소화하기 위해 백그라운드 스레드를 사용하여 스팬을 내보냅니다.
3. 스팬은 내보낼 때까지 메모리에 저장됩니다.

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L711-L889)

<a id="agents.tracing.processor_interface.TracingProcessor.on_function_tool_call_id"></a>

#### `on_function_tool_call_id` {#agents.tracing.processors.BatchTraceProcessor.on_function_tool_call_id}

```python
on_function_tool_call_id(span: Span[FunctionSpanData], call_id: str) -> None
```

러너 함수 도구에 대해 `on_span_start` 이후에 도구 호출 ID를 받습니다.

옵트인하려면 `TracingProcessor` 서브클래스에서 이 메서드를 재정의하세요. 기본 제공자는 `trace_include_sensitive_data=False`인 경우에도 ID를 전달합니다. 이를 신뢰할 수 없고 잠재적으로 민감한 것으로 취급하세요. SDK는 공유 스팬이나 그 내보내기에 ID를 추가하지 않습니다.

스팬을 기준으로 대응시키세요. 가드레일이나 승인으로 인해 도구 실행이 중지될 수 있습니다. 승인 후 새 스팬이 동일한 호출 ID를 가질 수 있습니다. 이 콜백에는 직접 만든 스팬, 다른 종류의 도구, 추적이 비활성화된 실행은 포함되지 않습니다.

소스 코드: [`agents/tracing/processor_interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processor_interface.py#L96-L108)

<a id="agents.tracing.processors.BatchTraceProcessor.__init__"></a>

#### `__init__`

```python
__init__(
    exporter: TracingExporter,
    max_queue_size: int = 8192,
    max_batch_size: int = 128,
    schedule_delay: float = 5.0,
    export_trigger_ratio: float = 0.7,
)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `exporter` | `TracingExporter` | 사용할 익스포터입니다. | *필수* |
| `max_queue_size` | `int` | 큐에 저장할 스팬의 최대 개수입니다. 이를 넘으면 스팬을 버리기 시작합니다. | `8192` |
| `max_batch_size` | `int` | 단일 배치로 내보낼 스팬의 최대 개수입니다. | `128` |
| `schedule_delay` | `float` | 내보낼 새 스팬을 확인하는 간격입니다. | `5.0` |
| `export_trigger_ratio` | `float` | 내보내기를 트리거하는 큐 크기의 비율입니다. | `0.7` |

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L718-L752)

#### `shutdown` {#agents.tracing.processors.BatchTraceProcessor.shutdown}

```python
shutdown(timeout: float | None = None)
```

애플리케이션이 중지될 때 호출됩니다. 스레드에 중지 신호를 보낸 다음 조인합니다.

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L793-L815)

#### `force_flush` {#agents.tracing.processors.BatchTraceProcessor.force_flush}

```python
force_flush()
```

큐에 있는 모든 스팬을 즉시 플러시하도록 강제합니다.

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L817-L821)

### `default_exporter` {#agents.tracing.processors.default_exporter}

```python
default_exporter() -> BackendSpanExporter
```

트레이스와 스팬을 배치로 백엔드에 내보내는 기본 익스포터입니다.

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L899-L913)

### `default_processor` {#agents.tracing.processors.default_processor}

```python
default_processor() -> BatchTraceProcessor
```

트레이스와 스팬을 배치로 백엔드에 내보내는 기본 프로세서입니다.

소스 코드: [`agents/tracing/processors.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/processors.py#L916-L935)

