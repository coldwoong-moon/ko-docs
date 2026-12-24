<!-- 원문: https://openai.github.io/openai-agents-python/ref/handoffs/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Handoffs`

<a id="agents.handoffs"></a>

### `HandoffInputFilter` {#agents.handoffs.HandoffInputFilter}

`module-attribute`

```python
HandoffInputFilter: TypeAlias = Callable[[HandoffInputData], MaybeAwaitable[HandoffInputData]]
```

다음 에이전트에 전달되는 입력 데이터를 필터링하는 함수입니다.

### `HandoffHistoryMapper` {#agents.handoffs.HandoffHistoryMapper}

`module-attribute`

```python
HandoffHistoryMapper: TypeAlias = Callable[[list[TResponseInputItem]], list[TResponseInputItem]]
```

이전 대화록을 중첩된 요약 페이로드로 매핑하는 함수입니다.

### `HandoffInputData` {#agents.handoffs.HandoffInputData}

`dataclass`

소스 코드: [`agents/handoffs/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/__init__.py#L72-L117)

#### `input_history` {#agents.handoffs.HandoffInputData.input_history}

`instance-attribute`

```python
input_history: str | tuple[TResponseInputItem, ...]
```

`Runner.run()`이 호출되기 전의 입력 기록입니다.

#### `pre_handoff_items` {#agents.handoffs.HandoffInputData.pre_handoff_items}

`instance-attribute`

```python
pre_handoff_items: tuple[RunItem, ...]
```

핸드오프가 호출된 에이전트 턴 이전에 생성된 항목입니다.

#### `new_items` {#agents.handoffs.HandoffInputData.new_items}

`instance-attribute`

```python
new_items: tuple[RunItem, ...]
```

현재 에이전트 턴 중에 생성된 새 항목으로, 핸드오프를 트리거한 항목과 핸드오프 출력의 응답을 나타내는 도구 출력 메시지를 포함합니다.

#### `run_context` {#agents.handoffs.HandoffInputData.run_context}

`class-attribute` `instance-attribute`

```python
run_context: RunContextWrapper[Any] | None = None
```

핸드오프가 호출된 시점의 실행 컨텍스트입니다. 이 프로퍼티는 나중에 추가되었으므로 하위 호환성을 위해 선택 사항입니다.

#### `input_items` {#agents.handoffs.HandoffInputData.input_items}

`class-attribute` `instance-attribute`

```python
input_items: tuple[RunItem, ...] | None = None
```

다음 에이전트의 입력에 포함할 항목입니다. 설정하면 다음 에이전트의 입력을 만들 때 new_items 대신 이 항목이 사용됩니다. 이를 통해 세션 기록을 위해 new_items의 모든 항목을 유지하면서 에이전트 입력에서 중복 항목을 필터링할 수 있습니다.

#### `clone` {#agents.handoffs.HandoffInputData.clone}

```python
clone(**kwargs: Any) -> HandoffInputData
```

주어진 인수를 변경하여 핸드오프 입력 데이터의 사본을 만듭니다. 예를 들어 다음과 같이 할 수 있습니다.

```
new_handoff_input_data = handoff_input_data.clone(new_items=())
```

소스 코드: [`agents/handoffs/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/__init__.py#L103-L117)

### `Handoff` {#agents.handoffs.Handoff}

`dataclass`

기반 클래스: `Generic[TContext, TAgent]`

핸드오프는 에이전트가 다른 에이전트에 작업을 위임하는 것입니다.

예를 들어 고객 지원 시나리오에서는 어떤 에이전트가 사용자의 요청을 처리할지 결정하는 "분류 에이전트"와 결제, 계정 관리 등 서로 다른 영역을 전문으로 하는 하위 에이전트가 있을 수 있습니다.

소스 코드: [`agents/handoffs/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/__init__.py#L127-L244)

#### `tool_name` {#agents.handoffs.Handoff.tool_name}

`instance-attribute`

```python
tool_name: str
```

핸드오프를 나타내는 도구의 이름입니다.

#### `tool_description` {#agents.handoffs.Handoff.tool_description}

`instance-attribute`

```python
tool_description: str
```

핸드오프를 나타내는 도구에 대한 설명입니다.

#### `input_json_schema` {#agents.handoffs.Handoff.input_json_schema}

`instance-attribute`

```python
input_json_schema: dict[str, Any]
```

핸드오프 도구 호출 인수의 JSON 스키마입니다.

이 스키마는 핸드오프 도구의 ``parameters``로 모델에 노출됩니다. ``on_invoke_handoff``에 전달되는 구조화된 페이로드만 설명하며, 다음 에이전트의 주 입력을 대체하지 않습니다.

#### `on_invoke_handoff` {#agents.handoffs.Handoff.on_invoke_handoff}

`instance-attribute`

```python
on_invoke_handoff: Callable[[RunContextWrapper[Any], str], Awaitable[TAgent]]
```

핸드오프를 호출하는 함수입니다.

전달되는 매개변수는 (1) 핸드오프 실행 컨텍스트, (2) JSON 문자열 형태의 LLM 인수(``input_json_schema``가 비어 있으면 빈 문자열)입니다. 에이전트를 반환해야 합니다.

#### `agent_name` {#agents.handoffs.Handoff.agent_name}

`instance-attribute`

```python
agent_name: str
```

핸드오프 대상 에이전트의 이름입니다.

#### `input_filter` {#agents.handoffs.Handoff.input_filter}

`class-attribute` `instance-attribute`

```python
input_filter: HandoffInputFilter | None = None
```

다음 에이전트에 전달되는 입력을 필터링하는 함수입니다.

기본적으로 새 에이전트는 전체 대화 기록을 봅니다. 경우에 따라 입력을 필터링하고 싶을 수 있습니다(예: 오래된 입력을 제거하거나 기존 입력에서 도구를 제거). 이 함수는 핸드오프를 트리거한 입력 항목과 핸드오프 도구의 출력을 나타내는 도구 호출 출력 항목을 포함하여 지금까지의 전체 대화 기록을 받습니다. 입력 기록이나 새 항목은 원하는 대로 자유롭게 수정할 수 있습니다. 다음 에이전트는 입력 기록과 함께, 제공된 경우 ``input_items``를 받고, 그렇지 않으면 ``new_items``를 받습니다. 세션 기록을 위해 ``new_items``를 그대로 유지하면서 모델 입력을 필터링하려면 ``input_items``를 사용하세요. 받는 에이전트의 모델은 전달된 기록을 받습니다. 이 필터를 사용하여 공유해도 되는 콘텐츠를 선택하고, 공유해서는 안 되는 콘텐츠를 제거하거나 가리세요. 중첩된 핸드오프 기록은 민감 정보 제거 메커니즘이 아닙니다. ``nest_handoff_history``는 ``input_history``, ``pre_handoff_items``, ``new_items``로 기록을 만들며 ``input_items``는 무시합니다. 중첩하기 전에 이 세 가지 소스 필드를 정제하거나, 중첩된 결과를 반환하기 전에 반환된 ``input_history``를 정제하세요. 후자의 방식은 원래 ``new_items``를 세션 기록에 사용할 수 있도록 유지합니다. ``input_items``만 필터링해서는 중첩된 기록이 정제되지 않습니다.

스트리밍 실행에서는 필터가 ``tool_called`` 및 ``handoff_requested``처럼 러너가 이미 내보낸 이벤트를 철회할 수 없습니다. 러너는 해당 턴의 나머지 실행 항목 이벤트에 반환된 ``new_items``를 사용합니다. 출력 항목을 제거하면 ``tool_output``과 ``handoff_occured``가 나오지 않을 수 있습니다. 활성 에이전트를 추적하려면 ``agent_updated_stream_event``를 사용하세요.

서버 관리형 대화(`conversation_id`, `previous_response_id` 또는 `auto_previous_response_id`)는 핸드오프 입력 필터를 지원하지 않습니다.

#### `nest_handoff_history` {#agents.handoffs.Handoff.nest_handoff_history}

`class-attribute` `instance-attribute`

```python
nest_handoff_history: bool | None = None
```

이 핸드오프에 대해서만 실행 수준의 ``nest_handoff_history`` 동작을 재정의합니다.

서버 관리형 대화(`conversation_id`, `previous_response_id` 또는 `auto_previous_response_id`)는 경고와 함께 중첩된 핸드오프 기록을 자동으로 비활성화합니다.

#### `strict_json_schema` {#agents.handoffs.Handoff.strict_json_schema}

`class-attribute` `instance-attribute`

```python
strict_json_schema: bool = True
```

입력 JSON 스키마가 strict 모드인지 여부입니다. 올바른 JSON 입력이 나올 가능성을 높이므로 True로 설정할 것을 강력히 권장합니다.

#### `is_enabled` {#agents.handoffs.Handoff.is_enabled}

`class-attribute` `instance-attribute`

```python
is_enabled: bool | Callable[[RunContextWrapper[Any], AgentBase[Any]], MaybeAwaitable[bool]] = True
```

핸드오프의 활성화 여부입니다.

불리언이거나, 실행 컨텍스트와 에이전트를 받아 핸드오프의 활성화 여부를 반환하는 콜러블입니다. 이를 사용하여 컨텍스트나 상태에 따라 핸드오프를 동적으로 활성화하거나 비활성화할 수 있습니다.

#### `failure_error_function` {#agents.handoffs.Handoff.failure_error_function}

`class-attribute` `instance-attribute`

```python
failure_error_function: ToolErrorFunction | None = None
```

``Runner``가 사용하는 선택적 호출 오류 포매터입니다(Realtime 세션에는 사용되지 않음).

``None``은 예외 전파를 유지합니다. 동기 또는 비동기 포매터는 호출한 에이전트로 전송될 도구 출력을 반환하며, 그 에이전트는 전환하지 않고 다시 시도하거나 답변할 수 있습니다. 일반적인 메시지에는 ``agents.default_tool_error_function``을 전달하세요. 사용자 정의 포매터는 애플리케이션이 승인한 오류 세부 정보만 반환해야 하며, 복구할 수 없는 오류는 다시 발생시킬 수 있습니다. 이는 애플리케이션의 ``on_invoke_handoff``/``on_handoff`` 예외도 처리합니다. 복구해도 콜백의 부수 효과는 롤백되지 않습니다. 취소와 포매터 오류는 전파됩니다. 전환 훅과 입력 필터는 호출이 성공한 후에만 실행되며 이 핸들러의 대상이 아닙니다.

<a id="agents.handoffs.history.set_conversation_history_wrappers"></a>

### `set_conversation_history_wrappers` {#agents.handoffs.set_conversation_history_wrappers}

```python
set_conversation_history_wrappers(
    *,
    start: str | None = None,
    end: str | None = None,
) -> None
```

생성된 대화 요약을 감싸는 마커를 재정의합니다.

어느 한쪽을 변경하지 않으려면 ``None``을 전달하세요.

소스 코드: [`agents/handoffs/history.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/history.py#L52-L66)

<a id="agents.handoffs.history.reset_conversation_history_wrappers"></a>

### `reset_conversation_history_wrappers` {#agents.handoffs.reset_conversation_history_wrappers}

```python
reset_conversation_history_wrappers() -> None
```

기본 ``<CONVERSATION HISTORY>`` 마커를 복원합니다.

소스 코드: [`agents/handoffs/history.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/history.py#L69-L74)

<a id="agents.handoffs.history.get_conversation_history_wrappers"></a>

### `get_conversation_history_wrappers` {#agents.handoffs.get_conversation_history_wrappers}

```python
get_conversation_history_wrappers() -> tuple[str, str]
```

중첩된 대화 요약에 현재 사용되는 시작/끝 마커를 반환합니다.

소스 코드: [`agents/handoffs/history.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/history.py#L77-L80)

<a id="agents.handoffs.history.nest_handoff_history"></a>

### `nest_handoff_history` {#agents.handoffs.nest_handoff_history}

```python
nest_handoff_history(
    handoff_input_data: HandoffInputData,
    *,
    history_mapper: HandoffHistoryMapper | None = None,
) -> HandoffInputData
```

민감한 데이터를 제거하지 않고 다음 에이전트를 위해 이전 대화록을 요약합니다.

대화록은 ``input_history``, ``pre_handoff_items``, ``new_items``로 만들어집니다. 기존 ``input_items`` 재정의는 무시됩니다. 따라서 이 소스 필드의 도구 인수와 출력이 생성된 요약 텍스트에 남을 수 있습니다.

이 함수를 호출하기 전에 세 가지 소스 필드를 모두 정제하거나, 중첩된 결과를 전달하기 전에 반환된 ``input_history``를 정제하세요. 반환된 기록을 정제하면 원래 ``new_items``를 세션 기록에 계속 사용할 수 있습니다. ``input_items``만 필터링해서는 민감한 콘텐츠가 중첩된 기록에 들어가는 것을 막을 수 없습니다.

소스 코드: [`agents/handoffs/history.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/history.py#L83-L104)

### `handoff` {#agents.handoffs.handoff}

```python
handoff(
    agent: Agent[TContext],
    *,
    tool_name_override: str | None = None,
    tool_description_override: str | None = None,
    input_filter: Callable[[HandoffInputData], HandoffInputData] | None = None,
    nest_handoff_history: bool | None = None,
    is_enabled: bool | Callable[[RunContextWrapper[Any], Agent[Any]], MaybeAwaitable[bool]] = True,
    failure_error_function: ToolErrorFunction | None = None,
) -> Handoff[TContext, Agent[TContext]]
handoff(
    agent: Agent[TContext],
    *,
    on_handoff: OnHandoffWithInput[THandoffInput],
    input_type: type[THandoffInput],
    tool_description_override: str | None = None,
    tool_name_override: str | None = None,
    input_filter: Callable[[HandoffInputData], HandoffInputData] | None = None,
    nest_handoff_history: bool | None = None,
    is_enabled: bool | Callable[[RunContextWrapper[Any], Agent[Any]], MaybeAwaitable[bool]] = True,
    failure_error_function: ToolErrorFunction | None = None,
) -> Handoff[TContext, Agent[TContext]]
handoff(
    agent: Agent[TContext],
    *,
    on_handoff: OnHandoffWithoutInput,
    tool_description_override: str | None = None,
    tool_name_override: str | None = None,
    input_filter: Callable[[HandoffInputData], HandoffInputData] | None = None,
    nest_handoff_history: bool | None = None,
    is_enabled: bool | Callable[[RunContextWrapper[Any], Agent[Any]], MaybeAwaitable[bool]] = True,
    failure_error_function: ToolErrorFunction | None = None,
) -> Handoff[TContext, Agent[TContext]]
handoff(
    agent: Agent[TContext],
    tool_name_override: str | None = None,
    tool_description_override: str | None = None,
    on_handoff: OnHandoffWithInput[THandoffInput] | OnHandoffWithoutInput | None = None,
    input_type: type[THandoffInput] | None = None,
    input_filter: Callable[[HandoffInputData], HandoffInputData] | None = None,
    nest_handoff_history: bool | None = None,
    is_enabled: bool | Callable[[RunContextWrapper[Any], Agent[TContext]], MaybeAwaitable[bool]] = True,
    failure_error_function: ToolErrorFunction | None = None,
) -> Handoff[TContext, Agent[TContext]]
```

에이전트에서 핸드오프를 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `agent` | `Agent[TContext]` | 핸드오프할 대상 에이전트입니다. | *필수* |
| `tool_name_override` | `str \| None` | 핸드오프를 나타내는 도구 이름의 선택적 재정의입니다. | `None` |
| `tool_description_override` | `str \| None` | 핸드오프를 나타내는 도구 설명의 선택적 재정의입니다. | `None` |
| `on_handoff` | `OnHandoffWithInput[THandoffInput] \| OnHandoffWithoutInput \| None` | 핸드오프가 호출될 때 실행되는 함수입니다. ``handoff()`` 헬퍼는 항상 여기에 지정된 특정 ``agent``를 반환하므로, ``on_handoff``는 동적인 대상 선택이 아니라 부수 효과나 기록 관리에 사용하세요. | `None` |
| `input_type` | `type[THandoffInput] \| None` | 핸드오프 도구 호출 인수의 타입입니다. 제공하면 모델이 생성한 JSON 인수를 이 타입에 대해 검증하고 파싱된 값을 ``on_handoff``에 전달합니다. 이는 핸드오프 도구 페이로드에만 영향을 주며, 다음 에이전트의 주 입력에는 영향을 주지 않습니다. | `None` |
| `input_filter` | `Callable[[HandoffInputData], HandoffInputData] \| None` | 다음 에이전트에 전달되는 입력을 필터링하는 함수입니다. | `None` |
| `nest_handoff_history` | `bool \| None` | RunConfig 수준의 ``nest_handoff_history`` 플래그에 대한 선택적 재정의입니다. ``None``이면 실행의 구성을 사용합니다. | `None` |
| `is_enabled` | `bool \| Callable[[RunContextWrapper[Any], Agent[TContext]], MaybeAwaitable[bool]]` | 핸드오프의 활성화 여부입니다. 불리언이거나, 실행 컨텍스트와 에이전트를 받아 핸드오프의 활성화 여부를 반환하는 콜러블일 수 있습니다. 비활성화된 핸드오프는 런타임에 LLM에게 숨겨집니다. | `True` |
| `failure_error_function` | `ToolErrorFunction \| None` | Runner를 위한 선택적 동기 또는 비동기 호출 오류 포매터입니다. None은 예외 전파를 유지합니다. 모델이 볼 수 있는 일반적인 피드백에는 ``default_tool_error_function``을, 또는 애플리케이션이 승인한 세부 정보를 반환하는 사용자 정의 포매터를 전달하세요. 실패가 처리된 후에도 호출한 에이전트가 활성 상태로 유지됩니다. 애플리케이션 콜백 오류도 부수 효과를 롤백하지 않고 처리됩니다. 포매터는 복구하기에 안전하지 않은 오류를 다시 발생시킬 수 있습니다. 취소, 포매터 오류, 그리고 전환 훅이나 입력 필터의 오류는 전파됩니다. | `None` |

소스 코드: [`agents/handoffs/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/__init__.py#L289-L414)

<a id="agents.handoffs.history.default_handoff_history_mapper"></a>

### `default_handoff_history_mapper` {#agents.handoffs.default_handoff_history_mapper}

```python
default_handoff_history_mapper(
    transcript: list[TResponseInputItem],
) -> list[TResponseInputItem]
```

대화록을 요약하는 단일 어시스턴트 메시지를 반환합니다.

소스 코드: [`agents/handoffs/history.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/handoffs/history.py#L321-L327)

