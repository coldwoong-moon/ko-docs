<!-- 원문: https://openai.github.io/openai-agents-python/ref/run/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Runner`

<a id="agents.run"></a>

### `Runner` {#agents.run.Runner}

소스 코드: [`agents/run.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run.py#L287-L577)

#### `run` {#agents.run.Runner.run}

`classmethod` `async`

```python
run(
    starting_agent: Agent[TContext],
    input: str | list[TResponseInputItem] | RunState[TContext],
    *,
    context: TContext | None = None,
    max_turns: int | None = DEFAULT_MAX_TURNS,
    hooks: RunHooks[TContext] | None = None,
    run_config: RunConfig | dict[str, Any] | None = None,
    error_handlers: RunErrorHandlers[TContext] | None = None,
    previous_response_id: str | None = None,
    auto_previous_response_id: bool = False,
    conversation_id: str | None = None,
    session: Session | None = None,
) -> RunResult
```

주어진 에이전트에서 시작하여 워크플로를 실행합니다.

에이전트는 최종 출력이 생성될 때까지 루프로 실행됩니다. 루프는 다음과 같이 실행됩니다.

  1. 주어진 입력으로 에이전트를 호출합니다.
  2. 최종 출력이 있으면(즉, 에이전트가 `agent.output_type` 타입의 무언가를 생성하면) 루프가 종료됩니다.
  3. 핸드오프가 있으면 새 에이전트로 루프를 다시 실행합니다.
  4. 그렇지 않으면 도구 호출(있는 경우)을 실행하고 루프를 다시 실행합니다.

다음 두 가지 경우에 에이전트가 예외를 발생시킬 수 있습니다.

  1. max_turns를 초과하면, 처리되지 않는 한 MaxTurnsExceeded 예외가 발생합니다.
  2. 가드레일 트립와이어가 트리거되면 해당하는 트립와이어 예외(예: InputGuardrailTripwireTriggered 또는 OutputGuardrailTripwireTriggered)가 발생합니다.

!!! note "Note"
    기본적으로 핸드오프는 대상의 입력 가드레일을 건너뜁니다. 첫 번째 모델 호출 전에 이를 실행하려면 ``RunConfig.run_handoff_input_guardrails``를 설정하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `starting_agent` | `Agent[TContext]` | 실행할 시작 에이전트입니다. | *필수* |
| `input` | `str \| list[TResponseInputItem] \| RunState[TContext]` | 에이전트에 전달할 초기 입력입니다. 사용자 메시지로 단일 문자열을 전달하거나 입력 항목의 리스트를 전달할 수 있습니다. | *필수* |
| `context` | `TContext \| None` | 에이전트를 실행할 때 사용할 컨텍스트입니다. | `None` |
| `max_turns` | `int \| None` | 에이전트를 실행할 최대 턴 수입니다. 턴은 한 번의 AI 호출(발생할 수 있는 도구 호출 포함)로 정의됩니다. 턴 제한을 비활성화하려면 ``None``을 전달하세요. | `DEFAULT_MAX_TURNS` |
| `hooks` | `RunHooks[TContext] \| None` | 다양한 수명 주기 이벤트에 대한 콜백을 받는 객체입니다. | `None` |
| `run_config` | `RunConfig \| dict[str, Any] \| None` | 전체 에이전트 실행에 대한 전역 설정입니다. | `None` |
| `error_handlers` | `RunErrorHandlers[TContext] \| None` | 오류 종류를 키로 하는 오류 핸들러입니다. | `None` |
| `previous_response_id` | `str \| None` | 이전 응답의 ID입니다. Responses API를 통해 OpenAI 모델을 사용하는 경우, 이를 통해 이전 턴의 입력 전달을 생략할 수 있습니다. | `None` |
| `auto_previous_response_id` | `bool` | True이면 아직 ``previous_response_id``가 제공되지 않은 첫 번째 턴에도 Responses API 응답 체이닝을 자동으로 활성화합니다. | `False` |
| `conversation_id` | `str \| None` | 대화 ID입니다(https://platform.openai.com/docs/guides/conversation-state?api-mode=responses). 제공하면 해당 대화를 사용하여 항목을 읽고 씁니다. 모든 에이전트는 지금까지의 대화 기록에 접근할 수 있으며, 그 출력 항목은 대화에 기록됩니다. OpenAI 모델만 사용하는 경우에만 이를 사용할 것을 권장합니다. 다른 모델 제공자는 Conversation 객체에 쓰지 않으므로 대화의 일부만 저장됩니다. | `None` |
| `session` | `Session \| None` | 대화 기록을 자동으로 관리하기 위한 세션입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RunResult` | 모든 입력, 가드레일 결과 및 마지막 에이전트의 출력을 담은 실행 결과입니다. 에이전트가 핸드오프를 수행할 수 있으므로 출력의 구체적인 타입은 알 수 없습니다. |

소스 코드: [`agents/run.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run.py#L288-L393)

#### `run_sync` {#agents.run.Runner.run_sync}

`classmethod`

```python
run_sync(
    starting_agent: Agent[TContext],
    input: str | list[TResponseInputItem] | RunState[TContext],
    *,
    context: TContext | None = None,
    max_turns: int | None = DEFAULT_MAX_TURNS,
    hooks: RunHooks[TContext] | None = None,
    run_config: RunConfig | dict[str, Any] | None = None,
    error_handlers: RunErrorHandlers[TContext] | None = None,
    previous_response_id: str | None = None,
    auto_previous_response_id: bool = False,
    conversation_id: str | None = None,
    session: Session | None = None,
) -> RunResult
```

주어진 에이전트에서 시작하여 워크플로를 동기적으로 실행합니다.

!!! note "Note"
    이는 `run` 메서드를 감싸기만 하므로 이미 이벤트 루프가 있는 경우(예: 비동기 함수 내부, Jupyter 노트북 또는 FastAPI 같은 비동기 컨텍스트)에는 작동하지 않습니다. 그러한 경우에는 대신 `run` 메서드를 사용하세요.

에이전트는 최종 출력이 생성될 때까지 루프로 실행됩니다. 루프는 다음과 같이 실행됩니다.

  1. 주어진 입력으로 에이전트를 호출합니다.
  2. 최종 출력이 있으면(즉, 에이전트가 `agent.output_type` 타입의 무언가를 생성하면) 루프가 종료됩니다.
  3. 핸드오프가 있으면 새 에이전트로 루프를 다시 실행합니다.
  4. 그렇지 않으면 도구 호출(있는 경우)을 실행하고 루프를 다시 실행합니다.

다음 두 가지 경우에 에이전트가 예외를 발생시킬 수 있습니다.

  1. max_turns를 초과하면, 처리되지 않는 한 MaxTurnsExceeded 예외가 발생합니다.
  2. 가드레일 트립와이어가 트리거되면 해당하는 트립와이어 예외(예: InputGuardrailTripwireTriggered 또는 OutputGuardrailTripwireTriggered)가 발생합니다.

!!! note "Note"
    기본적으로 핸드오프는 대상의 입력 가드레일을 건너뜁니다. 첫 번째 모델 호출 전에 이를 실행하려면 ``RunConfig.run_handoff_input_guardrails``를 설정하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `starting_agent` | `Agent[TContext]` | 실행할 시작 에이전트입니다. | *필수* |
| `input` | `str \| list[TResponseInputItem] \| RunState[TContext]` | 에이전트에 전달할 초기 입력입니다. 사용자 메시지로 단일 문자열을 전달하거나 입력 항목의 리스트를 전달할 수 있습니다. | *필수* |
| `context` | `TContext \| None` | 에이전트를 실행할 때 사용할 컨텍스트입니다. | `None` |
| `max_turns` | `int \| None` | 에이전트를 실행할 최대 턴 수입니다. 턴은 한 번의 AI 호출(발생할 수 있는 도구 호출 포함)로 정의됩니다. 턴 제한을 비활성화하려면 ``None``을 전달하세요. | `DEFAULT_MAX_TURNS` |
| `hooks` | `RunHooks[TContext] \| None` | 다양한 수명 주기 이벤트에 대한 콜백을 받는 객체입니다. | `None` |
| `run_config` | `RunConfig \| dict[str, Any] \| None` | 전체 에이전트 실행에 대한 전역 설정입니다. | `None` |
| `error_handlers` | `RunErrorHandlers[TContext] \| None` | 오류 종류를 키로 하는 오류 핸들러입니다. | `None` |
| `previous_response_id` | `str \| None` | 이전 응답의 ID입니다. Responses API를 통해 OpenAI 모델을 사용하는 경우, 이를 통해 이전 턴의 입력 전달을 생략할 수 있습니다. | `None` |
| `auto_previous_response_id` | `bool` | True이면 아직 ``previous_response_id``가 제공되지 않은 첫 번째 턴에도 Responses API 응답 체이닝을 자동으로 활성화합니다. | `False` |
| `conversation_id` | `str \| None` | 저장된 대화의 ID입니다(있는 경우). | `None` |
| `session` | `Session \| None` | 대화 기록을 자동으로 관리하기 위한 세션입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RunResult` | 모든 입력, 가드레일 결과 및 마지막 에이전트의 출력을 담은 실행 결과입니다. 에이전트가 핸드오프를 수행할 수 있으므로 출력의 구체적인 타입은 알 수 없습니다. |

소스 코드: [`agents/run.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run.py#L395-L497)

#### `run_streamed` {#agents.run.Runner.run_streamed}

`classmethod`

```python
run_streamed(
    starting_agent: Agent[TContext],
    input: str | list[TResponseInputItem] | RunState[TContext],
    context: TContext | None = None,
    max_turns: int | None = DEFAULT_MAX_TURNS,
    hooks: RunHooks[TContext] | None = None,
    run_config: RunConfig | dict[str, Any] | None = None,
    previous_response_id: str | None = None,
    auto_previous_response_id: bool = False,
    conversation_id: str | None = None,
    session: Session | None = None,
    *,
    error_handlers: RunErrorHandlers[TContext] | None = None,
) -> RunResultStreaming
```

주어진 에이전트에서 시작하여 워크플로를 스트리밍 모드로 실행합니다.

반환된 결과 객체에는 시맨틱 이벤트가 생성되는 대로 스트리밍하는 데 사용할 수 있는 메서드가 있습니다.

에이전트는 최종 출력이 생성될 때까지 루프로 실행됩니다. 루프는 다음과 같이 실행됩니다.

  1. 주어진 입력으로 에이전트를 호출합니다.
  2. 최종 출력이 있으면(즉, 에이전트가 `agent.output_type` 타입의 무언가를 생성하면) 루프가 종료됩니다.
  3. 핸드오프가 있으면 새 에이전트로 루프를 다시 실행합니다.
  4. 그렇지 않으면 도구 호출(있는 경우)을 실행하고 루프를 다시 실행합니다.

다음 두 가지 경우에 에이전트가 예외를 발생시킬 수 있습니다.

  1. max_turns를 초과하면, 처리되지 않는 한 MaxTurnsExceeded 예외가 발생합니다.
  2. 가드레일 트립와이어가 트리거되면 해당하는 트립와이어 예외(예: InputGuardrailTripwireTriggered 또는 OutputGuardrailTripwireTriggered)가 발생합니다.

!!! note "Note"
    기본적으로 핸드오프는 대상의 입력 가드레일을 건너뜁니다. 첫 번째 모델 호출 전에 이를 실행하려면 ``RunConfig.run_handoff_input_guardrails``를 설정하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `starting_agent` | `Agent[TContext]` | 실행할 시작 에이전트입니다. | *필수* |
| `input` | `str \| list[TResponseInputItem] \| RunState[TContext]` | 에이전트에 전달할 초기 입력입니다. 사용자 메시지로 단일 문자열을 전달하거나 입력 항목의 리스트를 전달할 수 있습니다. | *필수* |
| `context` | `TContext \| None` | 에이전트를 실행할 때 사용할 컨텍스트입니다. | `None` |
| `max_turns` | `int \| None` | 에이전트를 실행할 최대 턴 수입니다. 턴은 한 번의 AI 호출(발생할 수 있는 도구 호출 포함)로 정의됩니다. 턴 제한을 비활성화하려면 ``None``을 전달하세요. | `DEFAULT_MAX_TURNS` |
| `hooks` | `RunHooks[TContext] \| None` | 다양한 수명 주기 이벤트에 대한 콜백을 받는 객체입니다. | `None` |
| `run_config` | `RunConfig \| dict[str, Any] \| None` | 전체 에이전트 실행에 대한 전역 설정입니다. | `None` |
| `error_handlers` | `RunErrorHandlers[TContext] \| None` | 오류 종류를 키로 하는 오류 핸들러입니다. | `None` |
| `previous_response_id` | `str \| None` | 이전 응답의 ID입니다. Responses API를 통해 OpenAI 모델을 사용하는 경우, 이를 통해 이전 턴의 입력 전달을 생략할 수 있습니다. | `None` |
| `auto_previous_response_id` | `bool` | True이면 아직 ``previous_response_id``가 제공되지 않은 첫 번째 턴에도 Responses API 응답 체이닝을 자동으로 활성화합니다. | `False` |
| `conversation_id` | `str \| None` | 저장된 대화의 ID입니다(있는 경우). | `None` |
| `session` | `Session \| None` | 대화 기록을 자동으로 관리하기 위한 세션입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RunResultStreaming` | 실행에 대한 데이터와 이벤트를 스트리밍하는 메서드를 담은 결과 객체입니다. |

소스 코드: [`agents/run.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run.py#L499-L577)

<a id="agents.run_config.RunConfig"></a>

### `RunConfig` {#agents.run.RunConfig}

`dataclass`

전체 에이전트 실행에 대한 설정을 구성합니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L360-L630)

<a id="agents.run_config.RunConfig.model"></a>

#### `model` {#agents.run.RunConfig.model}

`class-attribute` `instance-attribute`

```python
model: str | Model | None = None
```

전체 에이전트 실행에 사용할 모델입니다. 설정하면 모든 에이전트에 설정된 모델을 재정의합니다. 아래에 전달하는 model_provider가 이 모델 이름을 해석할 수 있어야 합니다.

<a id="agents.run_config.RunConfig.model_provider"></a>

#### `model_provider` {#agents.run.RunConfig.model_provider}

`class-attribute` `instance-attribute`

```python
model_provider: ModelProvider = field(default_factory=MultiProvider)
```

문자열 모델 이름을 조회할 때 사용할 모델 제공자입니다. 기본값은 OpenAI입니다.

<a id="agents.run_config.RunConfig.model_settings"></a>

#### `model_settings` {#agents.run.RunConfig.model_settings}

`class-attribute` `instance-attribute`

```python
model_settings: ModelSettings | None = None
```

전역 모델 설정을 구성합니다. null이 아닌 값은 에이전트별 모델 설정을 재정의합니다. ``ModelSettings`` 인스턴스 또는 그 필드를 담은 딕셔너리를 받습니다.

<a id="agents.run_config.RunConfig.handoff_input_filter"></a>

#### `handoff_input_filter` {#agents.run.RunConfig.handoff_input_filter}

`class-attribute` `instance-attribute`

```python
handoff_input_filter: HandoffInputFilter | None = None
```

모든 핸드오프에 적용할 전역 입력 필터입니다. `Handoff.input_filter`가 설정되어 있으면 그것이 우선합니다. 입력 필터를 사용하면 새 에이전트로 전송되는 입력을 편집할 수 있습니다. 자세한 내용은 `Handoff.input_filter`의 문서를 참고하세요. 서버 관리형 대화(`conversation_id`, `previous_response_id` 또는 `auto_previous_response_id`)는 핸드오프 입력 필터를 지원하지 않습니다.

<a id="agents.run_config.RunConfig.nest_handoff_history"></a>

#### `nest_handoff_history` {#agents.run.RunConfig.nest_handoff_history}

`class-attribute` `instance-attribute`

```python
nest_handoff_history: bool = False
```

옵트인 베타: 손실 없는 메시지 항목을 원래 위치에 유지하면서 이전 실행 기록을 순서가 있는 어시스턴트 요약 구간으로 압축합니다. 중첩 핸드오프를 안정화하는 동안에는 기본적으로 비활성화되어 있습니다. 압축된 대화록 동작을 활성화하려면 True로 설정하세요. 중첩은 민감한 데이터를 제거하지 않습니다. 도구 인수와 출력이 요약 텍스트에 남을 수 있습니다. 이 설정이 True인 경우에도 명시적인 `Handoff.input_filter` 또는 `RunConfig.handoff_input_filter`는 자동 중첩을 대체합니다. 기록을 필터링하고 중첩하려면 사용자 정의 필터가 `agents.handoffs.nest_handoff_history`를 직접 호출해야 합니다. 그 호출 전에 `input_history`, `pre_handoff_items`, `new_items`를 정제하거나, 반환된 `input_history`를 정제하세요. 이 헬퍼는 중첩된 기록을 만들 때 기존 `input_items` 재정의를 무시합니다. 서버 관리형 대화(`conversation_id`, `previous_response_id` 또는 `auto_previous_response_id`)는 경고와 함께 이 동작을 자동으로 비활성화합니다.

<a id="agents.run_config.RunConfig.handoff_history_mapper"></a>

#### `handoff_history_mapper` {#agents.run.RunConfig.handoff_history_mapper}

`class-attribute` `instance-attribute`

```python
handoff_history_mapper: HandoffHistoryMapper | None = None
```

정규화된 대화록(기록 + 핸드오프 항목)을 받아 다음 에이전트에 전달할 입력 기록을 반환하는 선택적 함수입니다. `None`으로 두면 러너는 손실 없는 메시지 항목 주위에 순서가 있는 요약 구간을 사용합니다. 제공하면 함수의 반환값이 그대로 입력 기록으로 사용됩니다. 이 함수는 `nest_handoff_history`가 True일 때만 실행됩니다.

<a id="agents.run_config.RunConfig.input_guardrails"></a>

#### `input_guardrails` {#agents.run.RunConfig.input_guardrails}

`class-attribute` `instance-attribute`

```python
input_guardrails: list[InputGuardrail[Any]] | None = None
```

최초 실행 입력에 대해 실행할 입력 가드레일의 리스트입니다.

<a id="agents.run_config.RunConfig.output_guardrails"></a>

#### `output_guardrails` {#agents.run.RunConfig.output_guardrails}

`class-attribute` `instance-attribute`

```python
output_guardrails: list[OutputGuardrail[Any]] | None = None
```

실행의 최종 출력에 대해 실행할 출력 가드레일의 리스트입니다.

<a id="agents.run_config.RunConfig.tracing_disabled"></a>

#### `tracing_disabled` {#agents.run.RunConfig.tracing_disabled}

`class-attribute` `instance-attribute`

```python
tracing_disabled: bool = False
```

에이전트 실행에 대한 추적의 비활성화 여부입니다. 비활성화하면 에이전트 실행을 추적하지 않습니다.

<a id="agents.run_config.RunConfig.tracing"></a>

#### `tracing` {#agents.run.RunConfig.tracing}

`class-attribute` `instance-attribute`

```python
tracing: TracingConfig | None = None
```

이 실행의 추적 구성입니다.

<a id="agents.run_config.RunConfig.trace_include_sensitive_data"></a>

#### `trace_include_sensitive_data` {#agents.run.RunConfig.trace_include_sensitive_data}

`class-attribute` `instance-attribute`

```python
trace_include_sensitive_data: bool = field(default_factory=_default_trace_include_sensitive_data)
```

잠재적으로 민감한 데이터(예: 도구 호출 또는 LLM 생성의 입력/출력)를 트레이스에 포함할지 여부입니다. False이면 이러한 이벤트에 대한 스팬은 여전히 생성되지만 민감한 데이터는 포함되지 않습니다.

<a id="agents.run_config.RunConfig.workflow_name"></a>

#### `workflow_name` {#agents.run.RunConfig.workflow_name}

`class-attribute` `instance-attribute`

```python
workflow_name: str = 'Agent workflow'
```

추적에 사용되는 실행의 이름입니다. "Code generation workflow" 또는 "Customer support agent"처럼 실행의 논리적인 이름이어야 합니다.

<a id="agents.run_config.RunConfig.trace_id"></a>

#### `trace_id` {#agents.run.RunConfig.trace_id}

`class-attribute` `instance-attribute`

```python
trace_id: str | None = None
```

추적에 사용할 사용자 정의 트레이스 ID입니다. 제공하지 않으면 새 트레이스 ID를 생성합니다.

<a id="agents.run_config.RunConfig.group_id"></a>

#### `group_id` {#agents.run.RunConfig.group_id}

`class-attribute` `instance-attribute`

```python
group_id: str | None = None
```

동일한 대화 또는 프로세스의 여러 트레이스를 연결하기 위해 추적에 사용할 그룹화 식별자입니다. 예를 들어 채팅 스레드 ID를 사용할 수 있습니다.

<a id="agents.run_config.RunConfig.trace_metadata"></a>

#### `trace_metadata` {#agents.run.RunConfig.trace_metadata}

`class-attribute` `instance-attribute`

```python
trace_metadata: dict[str, Any] | None = None
```

트레이스에 포함할 추가 메타데이터의 선택적 딕셔너리입니다.

<a id="agents.run_config.RunConfig.session_input_callback"></a>

#### `session_input_callback` {#agents.run.RunConfig.session_input_callback}

`class-attribute` `instance-attribute`

```python
session_input_callback: SessionInputCallback | None = None
```

새 입력이 제공될 때 세션 기록을 처리하는 방법을 정의합니다.

- `None`(기본값): 새 입력이 세션 기록에 추가됩니다.
- `SessionInputCallback`: 기록과 새 입력을 받아 원하는 결합된 항목 리스트를 반환하는 사용자 정의 함수입니다.

<a id="agents.run_config.RunConfig.call_model_input_filter"></a>

#### `call_model_input_filter` {#agents.run.RunConfig.call_model_input_filter}

`class-attribute` `instance-attribute`

```python
call_model_input_filter: CallModelInputFilter | None = None
```

모델을 호출하기 직전에 호출되는 선택적 콜백입니다. 현재 에이전트, 컨텍스트, 모델 입력(instructions 및 입력 항목)을 받으며, 모델 호출에 사용할 (수정되었을 수 있는) `ModelInputData`를 반환해야 합니다.

이를 통해 모델로 전송되는 입력을 편집할 수 있습니다. 예를 들어 토큰 제한 안에 머물도록 할 수 있습니다. 또한 입력에 시스템 프롬프트를 추가하는 데 사용할 수도 있습니다.

<a id="agents.run_config.RunConfig.tool_error_formatter"></a>

#### `tool_error_formatter` {#agents.run.RunConfig.tool_error_formatter}

`class-attribute` `instance-attribute`

```python
tool_error_formatter: ToolErrorFormatter | None = None
```

모델에 반환되는 도구 오류 메시지의 형식을 지정하는 선택적 콜백입니다.

``None``을 반환하면 SDK 기본 메시지를 사용합니다.

일반적인 함수 도구 예외의 경우, 이 콜백은 도구가 암시적인 기본 실패 핸들러를 사용할 때만 적용됩니다. ``None``(오류 전파)을 포함한 명시적인 도구별 핸들러가 우선합니다. ``Agent.as_tool()``과 로컬 MCP 팩토리로 만든 도구는 기존 ``failure_error_function`` 정책을 유지하며, 이 콜백은 그 예외의 형식을 지정하지 않습니다. 타임아웃, 취소, 스키마 기반 프로그램 호출 실패는 기존 정책을 유지합니다. 콜백이 실패하면 기본 메시지를 사용합니다. 반환된 메시지는 모델 입력, 기록, 트레이스에 들어갈 수 있으므로 애플리케이션이 승인한 세부 정보만 반환하세요.

<a id="agents.run_config.RunConfig.session_settings"></a>

#### `session_settings` {#agents.run.RunConfig.session_settings}

`class-attribute` `instance-attribute`

```python
session_settings: SessionSettings | None = None
```

세션 설정을 구성합니다. null이 아닌 값은 세션의 기본 설정을 재정의합니다. 가져올 항목 수와 같은 세션 동작을 제어하는 데 사용됩니다.

<a id="agents.run_config.RunConfig.reasoning_item_id_policy"></a>

#### `reasoning_item_id_policy` {#agents.run.RunConfig.reasoning_item_id_policy}

`class-attribute` `instance-attribute`

```python
reasoning_item_id_policy: ReasoningItemIdPolicy | None = None
```

추론 항목을 다음 턴의 모델 입력으로 변환하는 방식을 제어합니다.

- ``None`` / ``"preserve"``는 추론 항목 ID를 그대로 유지합니다.
- ``"omit"``은 러너가 만든 모델 입력에서 추론 항목 ID를 제거합니다.

<a id="agents.run_config.RunConfig.sandbox"></a>

#### `sandbox` {#agents.run.RunConfig.sandbox}

`class-attribute` `instance-attribute`

```python
sandbox: SandboxRunConfig | None = None
```

`SandboxAgent` 실행을 위한 선택적 샌드박스 런타임 구성입니다.

<a id="agents.run_config.RunConfig.tool_execution"></a>

#### `tool_execution` {#agents.run.RunConfig.tool_execution}

`class-attribute` `instance-attribute`

```python
tool_execution: ToolExecutionConfig | None = None
```

로컬 도구 호출을 위한 선택적 SDK 측 실행 설정입니다.

<a id="agents.run_config.RunConfig.tool_not_found_behavior"></a>

#### `tool_not_found_behavior` {#agents.run.RunConfig.tool_not_found_behavior}

`class-attribute` `instance-attribute`

```python
tool_not_found_behavior: ToolNotFoundBehavior = 'raise_error'
```

모델이 내보낸 해석되지 않은 함수 도구 호출을 제어합니다.

- ``"raise_error"``는 기본 동작을 유지하며 ``ModelBehaviorError``를 발생시킵니다.
- ``"return_error_to_model"``은 모델이 볼 수 있는 ``function_call_output`` 오류를 반환하고 실행을 계속하게 합니다.

<a id="agents.run_config.RunConfig.tool_name_collision_policy"></a>

#### `tool_name_collision_policy` {#agents.run.RunConfig.tool_name_collision_policy}

`class-attribute` `instance-attribute`

```python
tool_name_collision_policy: ToolNameCollisionPolicy = 'warn'
```

함수 도구 이름과 핸드오프 이름 사이의 충돌을 제어합니다.

- ``"warn"``은 조치 가능한 경고를 로그에 기록하고 현재 디스패치에서 우선하는 것만 노출합니다.
- ``"error"``는 모델을 호출하기 전에 ``UserError``를 발생시킵니다.

네임스페이스가 지정된 도구와 지연 로딩 도구에 대한 기존의 엄격한 검증은 변경되지 않습니다.

<a id="agents.run_config.RunConfig.output_guardrail_blocked_message"></a>

#### `output_guardrail_blocked_message` {#agents.run.RunConfig.output_guardrail_blocked_message}

`class-attribute` `instance-attribute`

```python
output_guardrail_blocked_message: str | OutputGuardrailBlockedMessageFormatter | None = None
```

출력 가드레일이 거부한 종료 도구 출력을 대신하여 유지되는, 데이터가 없는 자리표시자를 사용자 정의합니다.

비어 있지 않은 문자열 또는 안전한 실행 메타데이터를 받는 동기 포매터를 전달하세요. ``None``이나 유효하지 않은 값을 반환하거나 포매터에서 예외가 발생하면 SDK 기본값을 사용합니다. 거부된 출력과 가드레일의 ``output_info``는 포매터에 절대 전달되지 않습니다.

<a id="agents.run_config.RunConfig.run_handoff_input_guardrails"></a>

#### `run_handoff_input_guardrails` {#agents.run.RunConfig.run_handoff_input_guardrails}

`class-attribute` `instance-attribute`

```python
run_handoff_input_guardrails: bool = False
```

각 핸드오프 후 대상 에이전트의 첫 번째 모델 호출 전에 그 에이전트의 입력 가드레일을 실행합니다.

이러한 검사는 가드레일이 평소에 병렬로 실행되는 경우에도 차단 방식으로 동작합니다. 로컬 기록을 사용하면 핸드오프 및 모델 입력 필터를 거친 후의 대상 에이전트 입력을 봅니다. 새로운 ``auto_previous_response_id=True`` 체인에서는 이미 서버로 전송된 도구 결과를 포함하여 이 실행의 이전 항목도 봅니다. 실행 수준 입력 가드레일은 다시 실행되지 않습니다. 원본 에이전트의 도구, 핸드오프 콜백, 대상 설정은 이미 실행되었을 수 있습니다.

가드레일이 적용된 핸드오프는 ``conversation_id``를 사용하거나, ``previous_response_id``로 시작하거나, 서버 관리형 기록을 재개하는 경우 대상 에이전트의 첫 번째 모델 호출 전에 ``UserError``를 발생시킵니다. 체크포인트로는 응답 체인이 어디서 시작되었는지 확인할 수 없습니다. 일시 중지를 넘나드는 가드레일 적용 핸드오프에는 로컬 기록을 사용하세요. 러너는 또한 서버 항목 참조, 기록이나 입력에 대한 요청 재정의, 그리고 컨텍스트 재작성으로 최초 입력이 변경되었거나 중복 제거로 항목의 다른 버전이 버려진 서버 체인을 거부합니다. 서버 기록을 가져오지는 않습니다. 이 검사는 SDK 입력 항목을 대상으로 하며, 사용자 정의 모델이 제공할 수 있는 추가 컨텍스트는 대상으로 하지 않습니다.

처음부터, 그리고 재개할 때마다 동일한 구성을 전달하세요. RunState는 이 옵션이 필요하다는 사실만 기록합니다. 이를 활성화하지 않고 재개하면 러너는 계속하기 전에 ``UserError``를 발생시킵니다. 옵션을 활성화하고 동일한 상태로 다시 시도하세요. 중첩된 에이전트 도구의 경우, 상위 실행은 도구의 구성을 확인하고 승인된 배치를 디스패치하기 전에 활성 도구를 해석하기 위한 설정을 실행할 수 있습니다. 이 옵션을 서버 관리형 기록 및 ``call_model_input_filter``와 함께 사용하면 실행 전에 ``UserError``가 발생합니다. 수명 주기 훅은 관찰자로 취급하세요. 가드레일이 적용된 전환 중, 대상 에이전트의 첫 응답이 성공하기 전에 만들어진 체크포인트는 재개할 수 없습니다.

