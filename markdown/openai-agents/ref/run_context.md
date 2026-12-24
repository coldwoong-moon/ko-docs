<!-- 원문: https://openai.github.io/openai-agents-python/ref/run_context/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Run context`

<a id="agents.run_context"></a>

### `RunContextWrapper` {#agents.run_context.RunContextWrapper}

`dataclass`

기반 클래스: `Generic[TContext]`

`Runner.run()`에 전달한 컨텍스트 객체를 감쌉니다. 또한 지금까지의 에이전트 실행 사용량에 대한 정보를 담고 있습니다.

참고: 컨텍스트는 LLM에 전달되지 않습니다. 컨텍스트는 도구 함수, 콜백, 훅 등 직접 구현하는 코드에 의존성과 데이터를 전달하는 방법입니다.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L213-L1746)

#### `context` {#agents.run_context.RunContextWrapper.context}

`instance-attribute`

```python
context: TContext
```

`Runner.run()`에 직접 전달한 컨텍스트 객체(또는 None)입니다.

#### `usage` {#agents.run_context.RunContextWrapper.usage}

`class-attribute` `instance-attribute`

```python
usage: Usage = field(default_factory=Usage)
```

지금까지의 에이전트 실행 사용량입니다. 스트리밍 응답의 경우 스트림의 마지막 청크가 처리될 때까지 사용량이 최신 상태가 아닙니다.

#### `tool_input` {#agents.run_context.RunContextWrapper.tool_input}

`class-attribute` `instance-attribute`

```python
tool_input: Any | None = None
```

현재 에이전트 도구 실행의 구조화된 입력입니다(사용 가능한 경우).

#### `is_tool_approved` {#agents.run_context.RunContextWrapper.is_tool_approved}

```python
is_tool_approved(tool_name: str, call_id: str) -> bool | None
```

주어진 도구 호출에 대해 True/False/None을 반환합니다.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L934-L947)

#### `get_rejection_message` {#agents.run_context.RunContextWrapper.get_rejection_message}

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

#### `approve_tool` {#agents.run_context.RunContextWrapper.approve_tool}

```python
approve_tool(
    approval_item: ToolApprovalItem,
    always_approve: bool = False,
) -> None
```

도구 호출을 승인합니다. 선택적으로 이후의 호출에도 적용합니다.

영구적인 함수 도구 결정은 승인 항목의 에이전트에만 적용됩니다.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L1376-L1385)

#### `reject_tool` {#agents.run_context.RunContextWrapper.reject_tool}

```python
reject_tool(
    approval_item: ToolApprovalItem,
    always_reject: bool = False,
    rejection_message: str | None = None,
) -> None
```

도구 호출을 거부합니다. 선택적으로 이후의 호출에도 적용합니다.

영구적인 함수 도구 결정은 승인 항목의 에이전트에만 적용됩니다.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L1387-L1402)

#### `get_approval_status` {#agents.run_context.RunContextWrapper.get_approval_status}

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

### `AgentHookContext` {#agents.run_context.AgentHookContext}

`dataclass`

기반 클래스: `RunContextWrapper[TContext]`

에이전트 훅(on_start, on_end)에 전달되는 컨텍스트입니다.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L1749-L1751)

#### `context` {#agents.run_context.AgentHookContext.context}

`instance-attribute`

```python
context: TContext
```

`Runner.run()`에 직접 전달한 컨텍스트 객체(또는 None)입니다.

#### `usage` {#agents.run_context.AgentHookContext.usage}

`class-attribute` `instance-attribute`

```python
usage: Usage = field(default_factory=Usage)
```

지금까지의 에이전트 실행 사용량입니다. 스트리밍 응답의 경우 스트림의 마지막 청크가 처리될 때까지 사용량이 최신 상태가 아닙니다.

#### `tool_input` {#agents.run_context.AgentHookContext.tool_input}

`class-attribute` `instance-attribute`

```python
tool_input: Any | None = None
```

현재 에이전트 도구 실행의 구조화된 입력입니다(사용 가능한 경우).

#### `is_tool_approved` {#agents.run_context.AgentHookContext.is_tool_approved}

```python
is_tool_approved(tool_name: str, call_id: str) -> bool | None
```

주어진 도구 호출에 대해 True/False/None을 반환합니다.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L934-L947)

#### `get_rejection_message` {#agents.run_context.AgentHookContext.get_rejection_message}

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

#### `approve_tool` {#agents.run_context.AgentHookContext.approve_tool}

```python
approve_tool(
    approval_item: ToolApprovalItem,
    always_approve: bool = False,
) -> None
```

도구 호출을 승인합니다. 선택적으로 이후의 호출에도 적용합니다.

영구적인 함수 도구 결정은 승인 항목의 에이전트에만 적용됩니다.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L1376-L1385)

#### `reject_tool` {#agents.run_context.AgentHookContext.reject_tool}

```python
reject_tool(
    approval_item: ToolApprovalItem,
    always_reject: bool = False,
    rejection_message: str | None = None,
) -> None
```

도구 호출을 거부합니다. 선택적으로 이후의 호출에도 적용합니다.

영구적인 함수 도구 결정은 승인 항목의 에이전트에만 적용됩니다.

소스 코드: [`agents/run_context.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_context.py#L1387-L1402)

#### `get_approval_status` {#agents.run_context.AgentHookContext.get_approval_status}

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

