<!-- 원문: https://openai.github.io/openai-agents-python/ref/tracing/traces/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Traces`

<a id="agents.tracing.traces"></a>

### `Trace` {#agents.tracing.traces.Trace}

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

#### `trace_id` {#agents.tracing.traces.Trace.trace_id}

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

#### `name` {#agents.tracing.traces.Trace.name}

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

#### `tracing_api_key` {#agents.tracing.traces.Trace.tracing_api_key}

`property` `abstractmethod`

```python
tracing_api_key: str | None
```

이 트레이스와 그 스팬을 내보낼 때 사용할 API 키입니다.

#### `start` {#agents.tracing.traces.Trace.start}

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

#### `finish` {#agents.tracing.traces.Trace.finish}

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

#### `export` {#agents.tracing.traces.Trace.export}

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

#### `to_json` {#agents.tracing.traces.Trace.to_json}

```python
to_json(*, include_tracing_api_key: bool = False) -> dict[str, Any] | None
```

저장 또는 전송을 위해 트레이스 메타데이터를 직렬화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `include_tracing_api_key` | `bool` | True이면 추적 API 키를 포함합니다. 시크릿이 의도치 않게 저장되는 것을 막기 위해 기본값은 False입니다. | `False` |

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L171-L184)

### `TraceState` {#agents.tracing.traces.TraceState}

`dataclass`

실행 상태 저장을 위한 직렬화 가능한 트레이스 메타데이터입니다.

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L195-L277)

### `ReattachedTrace` {#agents.tracing.traces.ReattachedTrace}

기반 클래스: `Trace`

트레이스 시작 이벤트를 다시 내보내지 않고 저장된 상태에서 다시 만든 트레이스 컨텍스트입니다.

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L305-L387)

#### `to_json` {#agents.tracing.traces.ReattachedTrace.to_json}

```python
to_json(*, include_tracing_api_key: bool = False) -> dict[str, Any] | None
```

저장 또는 전송을 위해 트레이스 메타데이터를 직렬화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `include_tracing_api_key` | `bool` | True이면 추적 API 키를 포함합니다. 시크릿이 의도치 않게 저장되는 것을 막기 위해 기본값은 False입니다. | `False` |

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L171-L184)

### `NoOpTrace` {#agents.tracing.traces.NoOpTrace}

기반 클래스: `Trace`

데이터를 기록하지 않는, 아무 작업도 하지 않는 Trace 구현입니다.

추적이 비활성화되었지만 트레이스 작업이 여전히 동작해야 할 때 사용됩니다. 올바른 컨텍스트 관리를 유지하지만 데이터를 저장하거나 내보내지 않습니다.

!!! example "Example"
    ```python
    # When tracing is disabled, traces become NoOpTrace
    with trace("Disabled Workflow") as t:
        # Operations still work but nothing is recorded
        await Runner.run(agent, "query")
    ```

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L407-L480)

#### `trace_id` {#agents.tracing.traces.NoOpTrace.trace_id}

`property`

```python
trace_id: str
```

트레이스의 고유 식별자입니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `str` | `str` | 이 트레이스의 고유 ID입니다. |

#### `name` {#agents.tracing.traces.NoOpTrace.name}

`property`

```python
name: str
```

이 트레이스의 워크플로 이름입니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `str` | `str` | 이 워크플로를 설명하는 사람이 읽을 수 있는 이름입니다. |

#### `to_json` {#agents.tracing.traces.NoOpTrace.to_json}

```python
to_json(*, include_tracing_api_key: bool = False) -> dict[str, Any] | None
```

저장 또는 전송을 위해 트레이스 메타데이터를 직렬화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `include_tracing_api_key` | `bool` | True이면 추적 API 키를 포함합니다. 시크릿이 의도치 않게 저장되는 것을 막기 위해 기본값은 False입니다. | `False` |

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L171-L184)

#### `export` {#agents.tracing.traces.NoOpTrace.export}

```python
export() -> dict[str, Any] | None
```

트레이스 데이터를 딕셔너리로 내보냅니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `dict[str, Any] \| None` | dict \| None: 내보낼 수 있는 형식의 트레이스 데이터이며, 데이터가 없으면 None입니다. |

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L470-L476)

### `TraceImpl` {#agents.tracing.traces.TraceImpl}

기반 클래스: `Trace`

추적 라이브러리가 기록할 트레이스입니다.

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L486-L575)

#### `to_json` {#agents.tracing.traces.TraceImpl.to_json}

```python
to_json(*, include_tracing_api_key: bool = False) -> dict[str, Any] | None
```

저장 또는 전송을 위해 트레이스 메타데이터를 직렬화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `include_tracing_api_key` | `bool` | True이면 추적 API 키를 포함합니다. 시크릿이 의도치 않게 저장되는 것을 막기 위해 기본값은 False입니다. | `False` |

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L171-L184)

### `reattach_trace` {#agents.tracing.traces.reattach_trace}

```python
reattach_trace(
    trace_state: TraceState,
    *,
    tracing_api_key: str | None = None,
) -> Trace | None
```

프로세서에 알리지 않고 저장된 상태에서 활성 트레이스 컨텍스트를 만듭니다.

소스 코드: [`agents/tracing/traces.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/traces.py#L390-L404)

