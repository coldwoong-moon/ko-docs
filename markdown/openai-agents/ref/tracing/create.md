<!-- 원문: https://openai.github.io/openai-agents-python/ref/tracing/create/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Creating traces/spans`

<a id="agents.tracing.create"></a>

### `trace` {#agents.tracing.create.trace}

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

### `get_current_trace` {#agents.tracing.create.get_current_trace}

```python
get_current_trace() -> Trace | None
```

현재 활성 트레이스가 있으면 반환합니다.

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L79-L81)

### `get_current_span` {#agents.tracing.create.get_current_span}

```python
get_current_span() -> Span[Any] | None
```

현재 활성 스팬이 있으면 반환합니다.

소스 코드: [`agents/tracing/create.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/create.py#L84-L86)

### `agent_span` {#agents.tracing.create.agent_span}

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

### `task_span` {#agents.tracing.create.task_span}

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

### `turn_span` {#agents.tracing.create.turn_span}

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

### `function_span` {#agents.tracing.create.function_span}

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

### `generation_span` {#agents.tracing.create.generation_span}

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

### `response_span` {#agents.tracing.create.response_span}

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

### `handoff_span` {#agents.tracing.create.handoff_span}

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

### `custom_span` {#agents.tracing.create.custom_span}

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

### `guardrail_span` {#agents.tracing.create.guardrail_span}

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

### `transcription_span` {#agents.tracing.create.transcription_span}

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

### `speech_span` {#agents.tracing.create.speech_span}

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

### `speech_group_span` {#agents.tracing.create.speech_group_span}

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

### `mcp_tools_span` {#agents.tracing.create.mcp_tools_span}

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

