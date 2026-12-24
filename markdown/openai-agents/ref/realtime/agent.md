<!-- 원문: https://openai.github.io/openai-agents-python/ref/realtime/agent/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `RealtimeAgent`

<a id="agents.realtime.agent.RealtimeAgent"></a>

기반 클래스: `AgentBase`, `Generic[TContext]`

`RealtimeSession` 안에서 음성 에이전트를 만드는 데 사용하기 위한 특화된 에이전트 인스턴스입니다. 이 에이전트의 특성상 일반 `Agent` 인스턴스가 지원하는 일부 구성 옵션은 지원되지 않습니다. 예를 들면 다음과 같습니다.

- `model` 선택은 지원되지 않습니다. 모든 RealtimeAgent는 `RealtimeSession` 안에서 동일한 모델이 처리하기 때문입니다.
- `modelSettings`는 지원되지 않습니다. 모든 RealtimeAgent는 `RealtimeSession` 안에서 동일한 모델이 처리하기 때문입니다.
- `outputType`은 지원되지 않습니다. RealtimeAgent는 구조화된 출력을 지원하지 않기 때문입니다.
- `toolUseBehavior`는 지원되지 않습니다. 모든 RealtimeAgent는 `RealtimeSession` 안에서 동일한 모델이 처리하기 때문입니다.
- `RealtimeSession`의 모든 에이전트는 하나의 음성을 공유합니다. `RealtimeRunner(config=...)`의 `model_settings` 아래에 `audio.output.voice`를 설정하세요. 모델이 처음 오디오로 응답한 후에는 음성을 변경할 수 없습니다.

`Agent`와 공유하는 기본 매개변수는 `AgentBase`를 참고하세요.

소스 코드: [`agents/realtime/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/agent.py#L27-L148)

### `instructions` {#agents.realtime.agent.RealtimeAgent.instructions}

`class-attribute` `instance-attribute`

```python
instructions: str | Callable[[RunContextWrapper[TContext], RealtimeAgent[TContext]], MaybeAwaitable[str]] | None = None
```

에이전트의 instructions입니다. 이 에이전트가 호출될 때 "시스템 프롬프트"로 사용됩니다. 에이전트가 무엇을 해야 하고 어떻게 응답하는지 설명합니다.

문자열이거나, 에이전트의 instructions를 동적으로 생성하는 함수일 수 있습니다. 함수를 제공하면 컨텍스트와 에이전트 인스턴스를 인수로 호출됩니다. 함수는 문자열을 반환해야 합니다.

### `prompt` {#agents.realtime.agent.RealtimeAgent.prompt}

`class-attribute` `instance-attribute`

```python
prompt: Prompt | None = None
```

프롬프트 객체입니다. 프롬프트를 사용하면 코드 외부에서 에이전트의 instructions, 도구 및 기타 구성을 동적으로 구성할 수 있습니다. OpenAI 모델에서만 사용할 수 있습니다.

### `handoffs` {#agents.realtime.agent.RealtimeAgent.handoffs}

`class-attribute` `instance-attribute`

```python
handoffs: list[RealtimeAgent[Any] | Handoff[TContext, RealtimeAgent[Any]]] = field(default_factory=list)
```

핸드오프는 에이전트가 작업을 위임할 수 있는 하위 에이전트입니다. 핸드오프 리스트를 제공하면 에이전트는 관련이 있을 때 이들에게 위임하도록 선택할 수 있습니다. 이를 통해 관심사를 분리하고 모듈화할 수 있습니다.

### `output_guardrails` {#agents.realtime.agent.RealtimeAgent.output_guardrails}

`class-attribute` `instance-attribute`

```python
output_guardrails: list[OutputGuardrail[TContext]] = field(default_factory=list)
```

응답을 생성한 후 에이전트의 최종 출력에 대해 실행되는 검사의 리스트입니다. 에이전트가 최종 출력을 생성하는 경우에만 실행됩니다.

### `hooks` {#agents.realtime.agent.RealtimeAgent.hooks}

`class-attribute` `instance-attribute`

```python
hooks: RealtimeAgentHooks | None = None
```

`RealtimeSession`은 이러한 훅을 호출하지 않습니다. 에이전트를 관찰하려면 세션 이벤트를 사용하세요.

<a id="agents.agent.AgentBase.name"></a>

### `name` {#agents.realtime.agent.RealtimeAgent.name}

`instance-attribute`

```python
name: str
```

에이전트의 이름입니다.

<a id="agents.agent.AgentBase.handoff_description"></a>

### `handoff_description` {#agents.realtime.agent.RealtimeAgent.handoff_description}

`class-attribute` `instance-attribute`

```python
handoff_description: str | None = None
```

에이전트에 대한 설명입니다. 에이전트가 핸드오프로 사용될 때, 에이전트가 무엇을 하며 언제 호출해야 하는지 LLM이 알 수 있도록 하는 데 사용됩니다.

<a id="agents.agent.AgentBase.tools"></a>

### `tools` {#agents.realtime.agent.RealtimeAgent.tools}

`class-attribute` `instance-attribute`

```python
tools: list[Tool] = field(default_factory=list)
```

에이전트가 사용할 수 있는 도구의 리스트입니다.

<a id="agents.agent.AgentBase.mcp_servers"></a>

### `mcp_servers` {#agents.realtime.agent.RealtimeAgent.mcp_servers}

`class-attribute` `instance-attribute`

```python
mcp_servers: list[MCPServer] = field(default_factory=list)
```

에이전트가 사용할 수 있는 [Model Context Protocol](https://modelcontextprotocol.io/) 서버의 리스트입니다. 에이전트가 실행될 때마다 이 서버들의 도구가 사용 가능한 도구 목록에 포함됩니다.

참고: 이러한 서버의 수명 주기는 직접 관리해야 합니다. 구체적으로, 에이전트에 전달하기 전에 `server.connect()`를 호출하고, 서버가 더 이상 필요하지 않으면 `server.cleanup()`을 호출해야 합니다. 연결과 정리를 같은 태스크에서 수행하려면 `agents.mcp`의 `MCPServerManager` 사용을 고려하세요.

<a id="agents.agent.AgentBase.mcp_config"></a>

### `mcp_config` {#agents.realtime.agent.RealtimeAgent.mcp_config}

`class-attribute` `instance-attribute`

```python
mcp_config: MCPConfig = field(default_factory=lambda: MCPConfig())
```

MCP 서버의 구성입니다.

### `clone` {#agents.realtime.agent.RealtimeAgent.clone}

```python
clone(**kwargs: Any) -> RealtimeAgent[TContext]
```

주어진 인수를 변경하여 에이전트의 사본을 만듭니다.

!!! notes "참고"
    - `dataclasses.replace`를 사용합니다. 이는 **얕은 복사**를 수행하며 `tools`, `handoffs`, `mcp_servers`, `output_guardrails` 같은 리스트 어트리뷰트를 절대 복사하지 않습니다. 이러한 각 어트리뷰트는 병합된 인수가 담고 있는 것 그대로입니다.
    - 전달하지 않은 어트리뷰트는 원래 에이전트의 리스트 자체로 전달되므로, 두 에이전트가 하나의 리스트와 그 항목을 함께 가집니다. 따라서 예를 들어 `cloned.tools.append(extra_tool)`처럼 어느 한 에이전트를 통해 추가하면 다른 에이전트도 변경됩니다.
    - 전달한 어트리뷰트는 주어진 그대로 사용되므로, 기존 것을 재사용한 경우에만 원래 에이전트와 리스트나 항목을 공유합니다. `agent.clone(tools=agent.tools)`는 여전히 그 리스트를 공유하지만, `agent.clone(tools=[other_tool])`은 아무것도 공유하지 않습니다.
    - 다른 어떤 에이전트도 가지고 있지 않은 리스트를 복제본에 주려면 새 리스트를 전달하세요. 예를 들면 `agent.clone(tools=[*agent.tools, extra_tool])`입니다. 여기에 복사된 항목은 여전히 원래 에이전트가 가진 것과 동일한 객체입니다.

!!! example "Example"
    ```python
    new_agent = agent.clone(instructions="New instructions")
    ```

소스 코드: [`agents/realtime/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/agent.py#L104-L126)

### `get_system_prompt` {#agents.realtime.agent.RealtimeAgent.get_system_prompt}

`async`

```python
get_system_prompt(run_context: RunContextWrapper[TContext]) -> str | None
```

에이전트의 시스템 프롬프트를 가져옵니다.

소스 코드: [`agents/realtime/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/agent.py#L128-L148)

<a id="agents.agent.AgentBase.get_mcp_tools"></a>

### `get_mcp_tools` {#agents.realtime.agent.RealtimeAgent.get_mcp_tools}

`async`

```python
get_mcp_tools(run_context: RunContextWrapper[TContext]) -> list[Tool]
```

MCP 서버에서 사용 가능한 도구를 가져옵니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L284-L306)

<a id="agents.agent.AgentBase.get_all_tools"></a>

### `get_all_tools` {#agents.realtime.agent.RealtimeAgent.get_all_tools}

`async`

```python
get_all_tools(run_context: RunContextWrapper[TContext]) -> list[Tool]
```

MCP 도구와 함수 도구를 포함한 모든 에이전트 도구입니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L308-L343)

