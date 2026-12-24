<!-- 원문: https://openai.github.io/openai-agents-python/ref/tracing/spans/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Spans`

<a id="agents.tracing.spans"></a>

### `Span` {#agents.tracing.spans.Span}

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

#### `trace_id` {#agents.tracing.spans.Span.trace_id}

`property` `abstractmethod`

```python
trace_id: str
```

이 스팬이 속한 트레이스의 ID입니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `str` | `str` | 상위 트레이스의 고유 식별자입니다. |

#### `span_id` {#agents.tracing.spans.Span.span_id}

`property` `abstractmethod`

```python
span_id: str
```

이 스팬의 고유 식별자입니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `str` | `str` | 트레이스 안에서 스팬의 고유 ID입니다. |

#### `span_data` {#agents.tracing.spans.Span.span_data}

`property` `abstractmethod`

```python
span_data: TSpanData
```

이 스팬의 작업별 데이터입니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `TSpanData` | `TSpanData` | 이 스팬 타입에 특정한 데이터입니다(예: LLM 생성 데이터). |

#### `parent_id` {#agents.tracing.spans.Span.parent_id}

`property` `abstractmethod`

```python
parent_id: str | None
```

상위 스팬이 있는 경우 그 ID입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str \| None` | str \| None: 상위 스팬의 ID이며, 루트 스팬인 경우 None입니다. |

#### `error` {#agents.tracing.spans.Span.error}

`property` `abstractmethod`

```python
error: SpanError | None
```

스팬 실행 중에 발생한 오류입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `SpanError \| None` | SpanError \| None: 오류가 발생한 경우 오류 세부 정보이며, 그렇지 않으면 None입니다. |

#### `started_at` {#agents.tracing.spans.Span.started_at}

`property` `abstractmethod`

```python
started_at: str | None
```

스팬이 실행을 시작한 시각입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str \| None` | str \| None: 스팬 시작의 ISO 형식 타임스탬프이며, 시작되지 않은 경우 None입니다. |

#### `ended_at` {#agents.tracing.spans.Span.ended_at}

`property` `abstractmethod`

```python
ended_at: str | None
```

스팬이 실행을 끝낸 시각입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str \| None` | str \| None: 스팬 종료의 ISO 형식 타임스탬프이며, 끝나지 않은 경우 None입니다. |

#### `tracing_api_key` {#agents.tracing.spans.Span.tracing_api_key}

`property` `abstractmethod`

```python
tracing_api_key: str | None
```

이 스팬을 내보낼 때 사용할 API 키입니다.

#### `trace_metadata` {#agents.tracing.spans.Span.trace_metadata}

`property`

```python
trace_metadata: dict[str, Any] | None
```

이 스팬이 상속한 트레이스 수준 메타데이터입니다(사용 가능한 경우).

#### `start` {#agents.tracing.spans.Span.start}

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

#### `finish` {#agents.tracing.spans.Span.finish}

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

### `NoOpSpan` {#agents.tracing.spans.NoOpSpan}

기반 클래스: `Span[TSpanData]`

데이터를 기록하지 않는, 아무 작업도 하지 않는 Span 구현입니다.

추적이 비활성화되었지만 스팬 작업이 여전히 동작해야 할 때 사용됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `span_data` | `TSpanData` | 이 스팬의 작업별 데이터입니다. | *필수* |

소스 코드: [`agents/tracing/spans.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/spans.py#L216-L286)

#### `trace_metadata` {#agents.tracing.spans.NoOpSpan.trace_metadata}

`property`

```python
trace_metadata: dict[str, Any] | None
```

이 스팬이 상속한 트레이스 수준 메타데이터입니다(사용 가능한 경우).

### `SpanImpl` {#agents.tracing.spans.SpanImpl}

기반 클래스: `Span[TSpanData]`

소스 코드: [`agents/tracing/spans.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/spans.py#L289-L423)

