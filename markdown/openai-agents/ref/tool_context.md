<!-- 원문: https://openai.github.io/openai-agents-python/ref/tool_context/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Tool Context`

<a id="agents.tool_context"></a>

### `ToolContext` {#agents.tool_context.ToolContext}

`dataclass`

기반 클래스: `RunContextWrapper[TContext]`

도구 호출의 컨텍스트입니다.

소스 코드: [`agents/tool_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_context.py#L44-L262)

#### `run_config` {#agents.tool_context.ToolContext.run_config}

`class-attribute` `instance-attribute`

```python
run_config: RunConfig | None = None
```

이 도구 호출의 활성 실행 구성입니다(사용 가능한 경우).

#### `tool_name` {#agents.tool_context.ToolContext.tool_name}

`class-attribute` `instance-attribute`

```python
tool_name: str = _assert_must_pass_tool_name() if tool_name is _MISSING else cast(str, tool_name)
```

호출되는 도구의 이름입니다.

#### `tool_arguments` {#agents.tool_context.ToolContext.tool_arguments}

`class-attribute` `instance-attribute`

```python
tool_arguments: str = _assert_must_pass_tool_arguments() if tool_arguments is _MISSING else cast(str, tool_arguments)
```

도구 호출의 원시 인수 문자열입니다.

#### `tool_call_id` {#agents.tool_context.ToolContext.tool_call_id}

`class-attribute` `instance-attribute`

```python
tool_call_id: str = _assert_must_pass_tool_call_id() if tool_call_id is _MISSING else cast(str, tool_call_id)
```

도구 호출의 ID입니다.

#### `tool_call` {#agents.tool_context.ToolContext.tool_call}

`class-attribute` `instance-attribute`

```python
tool_call: ResponseFunctionToolCall | None = tool_call
```

이 호출과 연관된 도구 호출 객체입니다.

#### `tool_namespace` {#agents.tool_context.ToolContext.tool_namespace}

`class-attribute` `instance-attribute`

```python
tool_namespace: str | None = tool_namespace if isinstance(tool_namespace, str) else get_tool_call_namespace(tool_call)
```

이 도구 호출의 Responses API 네임스페이스입니다(있는 경우).

#### `agent` {#agents.tool_context.ToolContext.agent}

`class-attribute` `instance-attribute`

```python
agent: AgentBase[Any] | None = agent
```

이 도구 호출의 활성 에이전트입니다(사용 가능한 경우).

#### `qualified_tool_name` {#agents.tool_context.ToolContext.qualified_tool_name}

`property`

```python
qualified_tool_name: str
```

사용 가능한 경우 네임스페이스로 정규화된 도구 이름을 반환합니다.

<a id="agents.run_context.RunContextWrapper.context"></a>

#### `context` {#agents.tool_context.ToolContext.context}

`instance-attribute`

```python
context: TContext
```

`Runner.run()`에 직접 전달한 컨텍스트 객체(또는 None)입니다.

<a id="agents.run_context.RunContextWrapper.usage"></a>

#### `usage` {#agents.tool_context.ToolContext.usage}

`class-attribute` `instance-attribute`

```python
usage: Usage = field(default_factory=Usage)
```

지금까지의 에이전트 실행 사용량입니다. 스트리밍 응답의 경우 스트림의 마지막 청크가 처리될 때까지 사용량이 최신 상태가 아닙니다.

<a id="agents.run_context.RunContextWrapper.tool_input"></a>

#### `tool_input` {#agents.tool_context.ToolContext.tool_input}

`class-attribute` `instance-attribute`

```python
tool_input: Any | None = None
```

현재 에이전트 도구 실행의 구조화된 입력입니다(사용 가능한 경우).

<a id="agents.tool_context.ToolContext.__init__"></a>

#### `__init__`

```python
__init__(
    context: TContext,
    usage: Usage | object = _MISSING,
    tool_name: str | object = _MISSING,
    tool_call_id: str | object = _MISSING,
    tool_arguments: str | object = _MISSING,
    tool_call: ResponseFunctionToolCall | None = None,
    *,
    tool_namespace: str | None = None,
    agent: AgentBase[Any] | None = None,
    run_config: RunConfig | dict[str, Any] | None = None,
    turn_input: list[TResponseInputItem] | None = None,
    _approvals: dict[_ApprovalKey, _ApprovalRecord] | None = None,
    tool_input: Any | None = None,
)
```

새 컨텍스트 필드를 받으면서 v0.7 위치 인수 생성자를 유지합니다.

소스 코드: [`agents/tool_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_context.py#L69-L122)

#### `approve_tool` {#agents.tool_context.ToolContext.approve_tool}

```python
approve_tool(
    approval_item: ToolApprovalItem,
    always_approve: bool = False,
) -> None
```

이 컨텍스트의 호출을 승인하거나, 노출된 중첩 승인을 그 소유자에게 전달합니다.

소스 코드: [`agents/tool_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_context.py#L185-L187)

#### `reject_tool` {#agents.tool_context.ToolContext.reject_tool}

```python
reject_tool(
    approval_item: ToolApprovalItem,
    always_reject: bool = False,
    rejection_message: str | None = None,
) -> None
```

이 컨텍스트의 호출을 거부하거나, 노출된 중첩 거부를 그 소유자에게 전달합니다.

소스 코드: [`agents/tool_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_context.py#L189-L198)

#### `from_agent_context` {#agents.tool_context.ToolContext.from_agent_context}

`classmethod`

```python
from_agent_context(
    context: RunContextWrapper[TContext],
    tool_call_id: str,
    tool_call: ResponseFunctionToolCall | None = None,
    agent: AgentBase[Any] | None = None,
    *,
    tool_name: str | None = None,
    tool_arguments: str | None = None,
    tool_namespace: str | None = None,
    run_config: RunConfig | dict[str, Any] | None = None,
) -> ToolContext
```

RunContextWrapper에서 ToolContext를 만듭니다.

소스 코드: [`agents/tool_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_context.py#L200-L262)

<a id="agents.run_context.RunContextWrapper.is_tool_approved"></a>

#### `is_tool_approved` {#agents.tool_context.ToolContext.is_tool_approved}

```python
is_tool_approved(tool_name: str, call_id: str) -> bool | None
```

주어진 도구 호출에 대해 True/False/None을 반환합니다.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L934-L947)

<a id="agents.run_context.RunContextWrapper.get_rejection_message"></a>

#### `get_rejection_message` {#agents.tool_context.ToolContext.get_rejection_message}

```python
get_rejection_message(
    tool_name: str,
    call_id: str,
    *,
    tool_namespace: str | None = None,
    existing_pending: ToolApprovalItem | None = None,
    tool_lookup_key: FunctionToolLookupKey | None = None,
) -> str | None
```

도구 호출에 대해 저장된 거부 메시지가 있으면 반환합니다.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L1119-L1207)

<a id="agents.run_context.RunContextWrapper.get_approval_status"></a>

#### `get_approval_status` {#agents.tool_context.ToolContext.get_approval_status}

```python
get_approval_status(
    tool_name: str,
    call_id: str,
    *,
    tool_namespace: str | None = None,
    existing_pending: ToolApprovalItem | None = None,
    tool_lookup_key: FunctionToolLookupKey | None = None,
    current_invocation: ToolApprovalItem | None = None,
) -> bool | None
```

현재 또는 보류 중인 호출을 사용하여 실행 결정을 확인합니다.

에이전트가 소유한 함수 결정에는 에이전트를 담은 호출이 필요합니다. 모호하지 않은 함수 결정을 이름만으로 확인하려면 ``is_tool_approved``를 사용하세요.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L1404-L1609)

