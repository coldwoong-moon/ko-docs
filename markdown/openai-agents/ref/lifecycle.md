<!-- 원문: https://openai.github.io/openai-agents-python/ref/lifecycle/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Lifecycle`

<a id="agents.lifecycle"></a>

### `RunHooks` {#agents.lifecycle.RunHooks}

`module-attribute`

```python
RunHooks = RunHooksBase[TContext, Agent]
```

`Agent`를 사용할 때의 실행 훅입니다.

### `AgentHooks` {#agents.lifecycle.AgentHooks}

`module-attribute`

```python
AgentHooks = AgentHooksBase[TContext, Agent]
```

`Agent`를 위한 에이전트 훅입니다.

### `RunHooksBase` {#agents.lifecycle.RunHooksBase}

기반 클래스: `Generic[TContext, TAgent]`

에이전트 실행의 다양한 수명 주기 이벤트에 대한 콜백을 받는 클래스입니다. 서브클래스를 만들고 필요한 메서드를 재정의하세요.

#### `on_llm_start` {#agents.lifecycle.RunHooksBase.on_llm_start}

`async`

```python
on_llm_start(
    context: RunContextWrapper[TContext],
    agent: Agent[TContext],
    system_prompt: str | None,
    input_items: list[TResponseInputItem],
) -> None
```

이 에이전트에 대해 LLM을 호출하기 직전에 호출됩니다.

#### `on_llm_end` {#agents.lifecycle.RunHooksBase.on_llm_end}

`async`

```python
on_llm_end(
    context: RunContextWrapper[TContext],
    agent: Agent[TContext],
    response: ModelResponse,
) -> None
```

이 에이전트에 대한 LLM 호출이 반환된 직후에 호출됩니다.

#### `on_agent_start` {#agents.lifecycle.RunHooksBase.on_agent_start}

`async`

```python
on_agent_start(context: AgentHookContext[TContext], agent: TAgent) -> None
```

에이전트가 호출되기 전에 호출됩니다. 현재 에이전트가 바뀔 때마다 호출됩니다.

동시 실행에서 에이전트를 공유할 때는 ``agent.tools``를 변경하지 마세요. 동시 실행이 같은 에이전트를 사용하는 동안 도구 리스트를 교체하면, 새로 해석된 도구가 모델에 도달하기 전에 ``UserError``가 발생합니다. 공유 리스트의 제자리 변경은 격리되지 않습니다. ``FunctionTool.is_enabled`` 및 ``FunctionTool.needs_approval``을 포함한 공유 도구 객체의 변경은 격리되거나 감지되지 않습니다. 실행별로 구성을 변경하려면 독립적인 에이전트, 도구 리스트, 도구 객체를 사용하세요. 리스트만 복사하면 도구 객체는 여전히 공유됩니다. 또는 도구 구성을 변경하지 않고 컨텍스트 기반의 활성화 및 승인 콜백을 사용하세요.

직렬화된 ``RunState``를 복원할 때는 상태를 불러오기 전에, 훅에서 만든 도구를 제공하는 에이전트에 다시 만들어 두세요. 직렬화된 상태에는 Python 도구 정의가 포함되지 않으며, 보류 중인 승인 호출이 해결되기 전에 시작 훅이 다시 실행되지 않습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `context` | `AgentHookContext[TContext]` | 에이전트 훅 컨텍스트입니다. | *필수* |
| `agent` | `TAgent` | 곧 호출될 에이전트입니다. | *필수* |

#### `on_agent_end` {#agents.lifecycle.RunHooksBase.on_agent_end}

`async`

```python
on_agent_end(
    context: AgentHookContext[TContext],
    agent: TAgent,
    output: Any,
) -> None
```

에이전트가 최종 출력을 생성할 때 호출됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `context` | `AgentHookContext[TContext]` | 에이전트 훅 컨텍스트입니다. | *필수* |
| `agent` | `TAgent` | 출력을 생성한 에이전트입니다. | *필수* |
| `output` | `Any` | 에이전트가 생성한 최종 출력입니다. | *필수* |

#### `on_handoff` {#agents.lifecycle.RunHooksBase.on_handoff}

`async`

```python
on_handoff(
    context: RunContextWrapper[TContext],
    from_agent: TAgent,
    to_agent: TAgent,
) -> None
```

핸드오프가 발생할 때 호출됩니다.

#### `on_tool_start` {#agents.lifecycle.RunHooksBase.on_tool_start}

`async`

```python
on_tool_start(
    context: RunContextWrapper[TContext],
    agent: TAgent,
    tool: Tool,
) -> None
```

로컬 도구가 호출되기 직전에 호출됩니다.

함수 도구 호출의 경우 ``context``는 일반적으로 ``ToolContext`` 인스턴스이며, ``tool_call_id``, ``tool_name``, ``tool_arguments`` 같은 도구 호출별 메타데이터를 노출합니다. 다른 종류의 로컬 도구는 대신 일반 ``RunContextWrapper``를 제공할 수 있습니다.

#### `on_tool_end` {#agents.lifecycle.RunHooksBase.on_tool_end}

`async`

```python
on_tool_end(
    context: RunContextWrapper[TContext],
    agent: TAgent,
    tool: Tool,
    result: object,
) -> None
```

로컬 도구가 호출된 직후에 호출됩니다.

함수 도구 호출의 경우 ``context``는 일반적으로 ``ToolContext`` 인스턴스이며, ``tool_call_id``, ``tool_name``, ``tool_arguments`` 같은 도구 호출별 메타데이터를 노출합니다. 다른 종류의 로컬 도구는 대신 일반 ``RunContextWrapper``를 제공할 수 있습니다.

단순한 도구 출력은 일반적으로 ``str`` 값입니다. 함수 도구는 구조화된 도구 출력 객체나, SDK가 모델로 보내기 전에 문자열로 변환할 수 있는 임의의 값을 반환할 수도 있습니다.

### `AgentHooksBase` {#agents.lifecycle.AgentHooksBase}

기반 클래스: `Generic[TContext, TAgent]`

특정 에이전트의 다양한 수명 주기 이벤트에 대한 콜백을 받는 클래스입니다. 특정 에이전트의 이벤트를 받으려면 `agent.hooks`에 이를 설정할 수 있습니다.

서브클래스를 만들고 필요한 메서드를 재정의하세요.

#### `on_start` {#agents.lifecycle.AgentHooksBase.on_start}

`async`

```python
on_start(context: AgentHookContext[TContext], agent: TAgent) -> None
```

에이전트가 호출되기 전에 호출됩니다. 실행 중인 에이전트가 이 에이전트로 바뀔 때마다 호출됩니다.

동시 실행에서 에이전트를 공유할 때는 ``agent.tools``를 변경하지 마세요. 동시 실행이 같은 에이전트를 사용하는 동안 도구 리스트를 교체하면, 새로 해석된 도구가 모델에 도달하기 전에 ``UserError``가 발생합니다. 공유 리스트의 제자리 변경은 격리되지 않습니다. ``FunctionTool.is_enabled`` 및 ``FunctionTool.needs_approval``을 포함한 공유 도구 객체의 변경은 격리되거나 감지되지 않습니다. 실행별로 구성을 변경하려면 독립적인 에이전트, 도구 리스트, 도구 객체를 사용하세요. 리스트만 복사하면 도구 객체는 여전히 공유됩니다. 또는 도구 구성을 변경하지 않고 컨텍스트 기반의 활성화 및 승인 콜백을 사용하세요.

직렬화된 ``RunState``를 복원할 때는 상태를 불러오기 전에, 훅에서 만든 도구를 제공하는 에이전트에 다시 만들어 두세요. 직렬화된 상태에는 Python 도구 정의가 포함되지 않으며, 보류 중인 승인 호출이 해결되기 전에 시작 훅이 다시 실행되지 않습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `context` | `AgentHookContext[TContext]` | 에이전트 훅 컨텍스트입니다. | *필수* |
| `agent` | `TAgent` | 이 에이전트 인스턴스입니다. | *필수* |

#### `on_end` {#agents.lifecycle.AgentHooksBase.on_end}

`async`

```python
on_end(context: AgentHookContext[TContext], agent: TAgent, output: Any) -> None
```

에이전트가 최종 출력을 생성할 때 호출됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `context` | `AgentHookContext[TContext]` | 에이전트 훅 컨텍스트입니다. | *필수* |
| `agent` | `TAgent` | 이 에이전트 인스턴스입니다. | *필수* |
| `output` | `Any` | 에이전트가 생성한 최종 출력입니다. | *필수* |

#### `on_handoff` {#agents.lifecycle.AgentHooksBase.on_handoff}

`async`

```python
on_handoff(
    context: RunContextWrapper[TContext],
    agent: TAgent,
    source: TAgent,
) -> None
```

SDK는 제어권을 넘기는 에이전트에서 이 훅을 호출합니다.

`agent` 매개변수는 제어권을 받는 에이전트입니다.

`source` 매개변수는 제어권을 넘기는 에이전트이며, 이 훅을 소유합니다.

#### `on_tool_start` {#agents.lifecycle.AgentHooksBase.on_tool_start}

`async`

```python
on_tool_start(
    context: RunContextWrapper[TContext],
    agent: TAgent,
    tool: Tool,
) -> None
```

로컬 도구가 호출되기 직전에 호출됩니다.

함수 도구 호출의 경우 ``context``는 일반적으로 ``ToolContext`` 인스턴스이며, ``tool_call_id``, ``tool_name``, ``tool_arguments`` 같은 도구 호출별 메타데이터를 노출합니다. 다른 종류의 로컬 도구는 대신 일반 ``RunContextWrapper``를 제공할 수 있습니다.

#### `on_tool_end` {#agents.lifecycle.AgentHooksBase.on_tool_end}

`async`

```python
on_tool_end(
    context: RunContextWrapper[TContext],
    agent: TAgent,
    tool: Tool,
    result: object,
) -> None
```

로컬 도구가 호출된 직후에 호출됩니다.

함수 도구 호출의 경우 ``context``는 일반적으로 ``ToolContext`` 인스턴스이며, ``tool_call_id``, ``tool_name``, ``tool_arguments`` 같은 도구 호출별 메타데이터를 노출합니다. 다른 종류의 로컬 도구는 대신 일반 ``RunContextWrapper``를 제공할 수 있습니다.

단순한 도구 출력은 일반적으로 ``str`` 값입니다. 함수 도구는 구조화된 도구 출력 객체나, SDK가 모델로 보내기 전에 문자열로 변환할 수 있는 임의의 값을 반환할 수도 있습니다.

#### `on_llm_start` {#agents.lifecycle.AgentHooksBase.on_llm_start}

`async`

```python
on_llm_start(
    context: RunContextWrapper[TContext],
    agent: Agent[TContext],
    system_prompt: str | None,
    input_items: list[TResponseInputItem],
) -> None
```

에이전트가 LLM 호출을 하기 직전에 호출됩니다.

#### `on_llm_end` {#agents.lifecycle.AgentHooksBase.on_llm_end}

`async`

```python
on_llm_end(
    context: RunContextWrapper[TContext],
    agent: Agent[TContext],
    response: ModelResponse,
) -> None
```

에이전트가 LLM 응답을 받은 직후에 호출됩니다.

