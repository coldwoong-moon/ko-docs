<!-- 원문: https://openai.github.io/openai-agents-python/ref/agent/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Agents`

<a id="agents.agent"></a>

### `ToolsToFinalOutputFunction` {#agents.agent.ToolsToFinalOutputFunction}

`module-attribute`

```python
ToolsToFinalOutputFunction: TypeAlias = Callable[[RunContextWrapper[TContext], list[FunctionToolResult]], MaybeAwaitable[ToolsToFinalOutputResult]]
```

실행 컨텍스트와 도구 결과 리스트를 받아 `ToolsToFinalOutputResult`를 반환하는 함수입니다.

### `ToolsToFinalOutputResult` {#agents.agent.ToolsToFinalOutputResult}

`dataclass`

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L86-L96)

#### `is_final_output` {#agents.agent.ToolsToFinalOutputResult.is_final_output}

`instance-attribute`

```python
is_final_output: bool
```

이것이 최종 출력인지 여부입니다. False이면 LLM이 다시 실행되어 도구 호출 출력을 받습니다.

#### `final_output` {#agents.agent.ToolsToFinalOutputResult.final_output}

`class-attribute` `instance-attribute`

```python
final_output: Any | None = None
```

최종 출력입니다. `is_final_output`이 False이면 None일 수 있으며, 그렇지 않으면 에이전트의 `output_type`과 일치해야 합니다.

### `AgentToolStreamEvent` {#agents.agent.AgentToolStreamEvent}

기반 클래스: `TypedDict`

에이전트가 도구로 호출될 때 내보내는 스트리밍 이벤트입니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L139-L149)

#### `event` {#agents.agent.AgentToolStreamEvent.event}

`instance-attribute`

```python
event: StreamEvent
```

중첩된 에이전트 실행에서 나온 스트리밍 이벤트입니다.

#### `agent` {#agents.agent.AgentToolStreamEvent.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

이벤트를 내보내는 중첩된 에이전트입니다.

#### `tool_call` {#agents.agent.AgentToolStreamEvent.tool_call}

`instance-attribute`

```python
tool_call: ResponseFunctionToolCall | None
```

이 이벤트를 일으킨 도구 호출입니다(사용 가능한 경우).

### `StopAtTools` {#agents.agent.StopAtTools}

기반 클래스: `TypedDict`

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L152-L154)

#### `stop_at_tool_names` {#agents.agent.StopAtTools.stop_at_tool_names}

`instance-attribute`

```python
stop_at_tool_names: list[str]
```

도구 이름의 리스트이며, 이 중 하나라도 호출되면 에이전트는 더 이상 실행되지 않습니다.

### `MCPConfig` {#agents.agent.MCPConfig}

기반 클래스: `TypedDict`

MCP 서버의 구성입니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L157-L188)

#### `convert_schemas_to_strict` {#agents.agent.MCPConfig.convert_schemas_to_strict}

`instance-attribute`

```python
convert_schemas_to_strict: NotRequired[bool]
```

True이면 MCP 스키마를 strict 모드 스키마로 변환하려고 시도합니다. 이 변환은 최선을 다해 시도하는 방식이므로 일부 스키마는 변환되지 않을 수 있습니다. 기본값은 False입니다.

#### `failure_error_function` {#agents.agent.MCPConfig.failure_error_function}

`instance-attribute`

```python
failure_error_function: NotRequired[ToolErrorFunction | None]
```

MCP 도구의 실패를 모델이 볼 수 있는 메시지로 변환하는 선택적 함수입니다. 명시적으로 None으로 설정하면 도구 오류가 대신 예외로 발생합니다. 설정하지 않으면 기본값은 default_tool_error_function입니다.

#### `include_server_in_tool_names` {#agents.agent.MCPConfig.include_server_in_tool_names}

`instance-attribute`

```python
include_server_in_tool_names: NotRequired[bool]
```

True이면 여러 MCP 서버 사이의 이름 충돌을 피하기 위해 로컬 MCP 도구를 서버 접두사가 붙은 공개 이름으로 노출합니다. 기본값은 False입니다.

#### `tool_needs_approval` {#agents.agent.MCPConfig.tool_needs_approval}

`instance-attribute`

```python
tool_needs_approval: NotRequired[MCPToolApprovalPolicy]
```

True이면 각 로컬 MCP 호출 전에 승인을 요청합니다. 또는 승인을 요청하려면 True를 반환하는 동기 또는 비동기 콜백을 제공할 수 있습니다. 콜백은 실행 컨텍스트, 구성된 서버, 그리고 접두사가 붙지 않은 이름을 포함한 원래 도구의 사본을 받습니다. 신뢰할 수 있는 서버의 어노테이션만 신뢰하세요. 서버 수준의 require_approval도 여전히 적용되며, 승인을 요청하는 경우 우선합니다. 서버 정책만 유지하려면 이 옵션을 생략하거나 False를 사용하세요.

예를 들어 lambda ctx, server, tool: server is not booking or tool.name != "dates"를 사용합니다. 호출은 한 번에 하나씩 승인하거나 거부하세요. 이 옵션을 활성화하기 전에 모든 워커를 업그레이드하세요(RunState 스키마 1.27). 동일한 정책, 계정, 서버로 복원하세요. 스냅샷을 불러온 뒤에는 보류 중인 호출을 다시 승인하고 해당 상태로 바로 재개하세요. 서버를 직접 호출하면 이 정책을 거치지 않습니다. 사용자 정의 서버는 자체 도구 목록을 직접 확인해야 합니다.

### `AgentBase` {#agents.agent.AgentBase}

`dataclass`

기반 클래스: `Generic[TContext]`

`Agent`와 `RealtimeAgent`의 기본 클래스입니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L207-L343)

#### `name` {#agents.agent.AgentBase.name}

`instance-attribute`

```python
name: str
```

에이전트의 이름입니다.

#### `handoff_description` {#agents.agent.AgentBase.handoff_description}

`class-attribute` `instance-attribute`

```python
handoff_description: str | None = None
```

에이전트에 대한 설명입니다. 에이전트가 핸드오프로 사용될 때, 에이전트가 무엇을 하며 언제 호출해야 하는지 LLM이 알 수 있도록 하는 데 사용됩니다.

#### `tools` {#agents.agent.AgentBase.tools}

`class-attribute` `instance-attribute`

```python
tools: list[Tool] = field(default_factory=list)
```

에이전트가 사용할 수 있는 도구의 리스트입니다.

#### `mcp_servers` {#agents.agent.AgentBase.mcp_servers}

`class-attribute` `instance-attribute`

```python
mcp_servers: list[MCPServer] = field(default_factory=list)
```

에이전트가 사용할 수 있는 [Model Context Protocol](https://modelcontextprotocol.io/) 서버의 리스트입니다. 에이전트가 실행될 때마다 이 서버들의 도구가 사용 가능한 도구 목록에 포함됩니다.

참고: 이러한 서버의 수명 주기는 직접 관리해야 합니다. 구체적으로, 에이전트에 전달하기 전에 `server.connect()`를 호출하고, 서버가 더 이상 필요하지 않으면 `server.cleanup()`을 호출해야 합니다. 연결과 정리를 같은 태스크에서 수행하려면 `agents.mcp`의 `MCPServerManager` 사용을 고려하세요.

#### `mcp_config` {#agents.agent.AgentBase.mcp_config}

`class-attribute` `instance-attribute`

```python
mcp_config: MCPConfig = field(default_factory=lambda: MCPConfig())
```

MCP 서버의 구성입니다.

#### `get_mcp_tools` {#agents.agent.AgentBase.get_mcp_tools}

`async`

```python
get_mcp_tools(run_context: RunContextWrapper[TContext]) -> list[Tool]
```

MCP 서버에서 사용 가능한 도구를 가져옵니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L284-L306)

#### `get_all_tools` {#agents.agent.AgentBase.get_all_tools}

`async`

```python
get_all_tools(run_context: RunContextWrapper[TContext]) -> list[Tool]
```

MCP 도구와 함수 도구를 포함한 모든 에이전트 도구입니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L308-L343)

### `Agent` {#agents.agent.Agent}

`dataclass`

기반 클래스: `AgentBase`, `Generic[TContext]`

에이전트는 instructions, 도구, 가드레일, 핸드오프 등으로 구성된 AI 모델입니다.

에이전트의 "시스템 프롬프트"인 `instructions`를 전달할 것을 강력히 권장합니다. 또한 `handoff_description`을 전달할 수 있습니다. 이는 사람이 읽을 수 있는 에이전트 설명으로, 에이전트가 도구나 핸드오프 안에서 사용될 때 쓰입니다.

에이전트는 컨텍스트 타입에 대해 제네릭입니다. 컨텍스트는 직접 생성하는 (가변) 객체입니다. 도구 함수, 핸드오프, 가드레일 등에 전달됩니다.

`RealtimeAgent`와 공유하는 기본 매개변수는 `AgentBase`를 참고하세요.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L346-L1244)

#### `name` {#agents.agent.Agent.name}

`instance-attribute`

```python
name: str
```

에이전트의 이름입니다.

#### `handoff_description` {#agents.agent.Agent.handoff_description}

`class-attribute` `instance-attribute`

```python
handoff_description: str | None = None
```

에이전트에 대한 설명입니다. 에이전트가 핸드오프로 사용될 때, 에이전트가 무엇을 하며 언제 호출해야 하는지 LLM이 알 수 있도록 하는 데 사용됩니다.

#### `tools` {#agents.agent.Agent.tools}

`class-attribute` `instance-attribute`

```python
tools: list[Tool] = field(default_factory=list)
```

에이전트가 사용할 수 있는 도구의 리스트입니다.

#### `mcp_servers` {#agents.agent.Agent.mcp_servers}

`class-attribute` `instance-attribute`

```python
mcp_servers: list[MCPServer] = field(default_factory=list)
```

에이전트가 사용할 수 있는 [Model Context Protocol](https://modelcontextprotocol.io/) 서버의 리스트입니다. 에이전트가 실행될 때마다 이 서버들의 도구가 사용 가능한 도구 목록에 포함됩니다.

참고: 이러한 서버의 수명 주기는 직접 관리해야 합니다. 구체적으로, 에이전트에 전달하기 전에 `server.connect()`를 호출하고, 서버가 더 이상 필요하지 않으면 `server.cleanup()`을 호출해야 합니다. 연결과 정리를 같은 태스크에서 수행하려면 `agents.mcp`의 `MCPServerManager` 사용을 고려하세요.

#### `mcp_config` {#agents.agent.Agent.mcp_config}

`class-attribute` `instance-attribute`

```python
mcp_config: MCPConfig = field(default_factory=lambda: MCPConfig())
```

MCP 서버의 구성입니다.

#### `instructions` {#agents.agent.Agent.instructions}

`class-attribute` `instance-attribute`

```python
instructions: str | Callable[[RunContextWrapper[TContext], Agent[TContext]], MaybeAwaitable[str]] | None = None
```

에이전트의 instructions입니다. 이 에이전트가 호출될 때 "시스템 프롬프트"로 사용됩니다. 에이전트가 무엇을 해야 하고 어떻게 응답하는지 설명합니다.

문자열이거나, 에이전트의 instructions를 동적으로 생성하는 함수일 수 있습니다. 함수를 제공하면 컨텍스트와 에이전트 인스턴스를 인수로 호출됩니다. 함수는 문자열을 반환해야 합니다.

#### `prompt` {#agents.agent.Agent.prompt}

`class-attribute` `instance-attribute`

```python
prompt: Prompt | DynamicPromptFunction | None = None
```

저장된 프롬프트 참조 또는 이를 반환하는 함수이며, 이를 지원하는 제공자를 위한 것입니다.

OpenAI의 Responses API는 `prompt`를 `saved_prompts_deprecated`로 거부합니다. [마이그레이션](https://developers.openai.com/api/docs/guides/prompting/migrate-from-prompt-object)하려면 `prompt`를 제거하고 템플릿 변수를 코드에서 채우세요. 신뢰할 수 있는 `instructions`, `model`, `tools`, `model_settings`를 에이전트에 설정하세요. 메시지 역할과 순서를 유지하면서 입력을 `Runner.run()`에 전달하세요.

#### `handoffs` {#agents.agent.Agent.handoffs}

`class-attribute` `instance-attribute`

```python
handoffs: list[Agent[Any] | Handoff[TContext, Any]] = field(default_factory=list)
```

핸드오프는 에이전트가 작업을 위임할 수 있는 하위 에이전트입니다. 핸드오프 리스트를 제공하면 에이전트는 관련이 있을 때 이들에게 위임하도록 선택할 수 있습니다. 이를 통해 관심사를 분리하고 모듈화할 수 있습니다.

#### `model` {#agents.agent.Agent.model}

`class-attribute` `instance-attribute`

```python
model: str | Model | None = None
```

LLM을 호출할 때 사용할 모델 구현입니다.

설정하지 않으면 기본적으로 에이전트는 `agents.models.get_default_model()`에 구성된 기본 모델(현재 "gpt-5.6-luna")을 사용합니다.

#### `model_settings` {#agents.agent.Agent.model_settings}

`class-attribute` `instance-attribute`

```python
model_settings: ModelSettings = field(default_factory=_default_agent_model_settings)
```

모델별 조정 매개변수(예: temperature, top_p)를 구성합니다.

``ModelSettings`` 인스턴스 또는 그 필드를 담은 딕셔너리를 받습니다.

#### `input_guardrails` {#agents.agent.Agent.input_guardrails}

`class-attribute` `instance-attribute`

```python
input_guardrails: list[InputGuardrail[TContext]] = field(default_factory=list)
```

최초 입력 또는 새로 준비된 입력에 대한 검사입니다. 기본적으로 핸드오프는 이러한 검사를 건너뜁니다. 각 핸드오프 후 대상 에이전트의 첫 번째 모델 호출 전에 그 입력을 검사하려면 ``RunConfig.run_handoff_input_guardrails``를 설정하세요.

#### `output_guardrails` {#agents.agent.Agent.output_guardrails}

`class-attribute` `instance-attribute`

```python
output_guardrails: list[OutputGuardrail[TContext]] = field(default_factory=list)
```

응답을 생성한 후 에이전트의 최종 출력에 대해 실행되는 검사의 리스트입니다. 에이전트가 최종 출력을 생성하는 경우에만 실행됩니다.

#### `output_type` {#agents.agent.Agent.output_type}

`class-attribute` `instance-attribute`

```python
output_type: type[Any] | AgentOutputSchemaBase | None = None
```

출력 객체의 타입입니다. 제공하지 않으면 출력은 `str`입니다. 대부분의 경우 일반 Python 타입(예: 데이터클래스, Pydantic 모델, TypedDict 등)을 전달해야 합니다. 다음 두 가지 방법으로 이를 사용자 정의할 수 있습니다.

1. strict가 아닌 스키마를 원하면 `AgentOutputSchema(MyClass, strict_json_schema=False)`를 전달합니다.
2. 사용자 정의 JSON 스키마를 사용하려면(즉, SDK의 자동 스키마 생성을 사용하지 않으려면) `AgentOutputSchemaBase`의 서브클래스를 만들어 전달합니다.

#### `hooks` {#agents.agent.Agent.hooks}

`class-attribute` `instance-attribute`

```python
hooks: AgentHooks[TContext] | None = None
```

이 에이전트의 다양한 수명 주기 이벤트에 대한 콜백을 받는 클래스입니다.

#### `tool_use_behavior` {#agents.agent.Agent.tool_use_behavior}

`class-attribute` `instance-attribute`

```python
tool_use_behavior: Literal['run_llm_again', 'stop_on_first_tool'] | StopAtTools | ToolsToFinalOutputFunction = 'run_llm_again'
```

도구 사용을 처리하는 방식을 구성할 수 있습니다.

- "run_llm_again": 기본 동작입니다. 도구가 실행된 다음 LLM이 결과를 받아 응답합니다.
- "stop_on_first_tool": 첫 번째 도구 호출의 출력이 최종 결과로 처리됩니다.
    즉, 추가 처리를 위해 LLM으로 다시 전송되지 않고 최종 출력으로 바로 사용됩니다.
- StopAtTools 객체: `stop_at_tool_names`에 나열된 도구 중 하나라도 호출되면 에이전트가 실행을 중지합니다.
    최종 출력은 처음으로 일치한 도구 호출의 출력입니다.
    LLM은 도구 호출의 결과를 처리하지 않습니다.
- 함수: 함수를 전달하면 실행 컨텍스트와 도구 결과 리스트를 인수로 호출됩니다. 이 함수는 도구 호출이 최종 출력이 되는지를 결정하는 `ToolsToFinalOutputResult`를 반환해야 합니다.

  참고: 이 구성은 FunctionTool에만 적용됩니다. 파일 검색, 웹 검색 등의 호스티드 도구는 항상 LLM이 처리합니다.

#### `reset_tool_choice` {#agents.agent.Agent.reset_tool_choice}

`class-attribute` `instance-attribute`

```python
reset_tool_choice: bool = True
```

도구가 호출된 후 도구 선택을 기본값으로 재설정할지 여부입니다. 기본값은 True입니다. 이를 통해 에이전트가 도구 사용의 무한 루프에 빠지지 않도록 합니다.

#### `get_mcp_tools` {#agents.agent.Agent.get_mcp_tools}

`async`

```python
get_mcp_tools(run_context: RunContextWrapper[TContext]) -> list[Tool]
```

MCP 서버에서 사용 가능한 도구를 가져옵니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L284-L306)

#### `get_all_tools` {#agents.agent.Agent.get_all_tools}

`async`

```python
get_all_tools(run_context: RunContextWrapper[TContext]) -> list[Tool]
```

MCP 도구와 함수 도구를 포함한 모든 에이전트 도구입니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L308-L343)

#### `clone` {#agents.agent.Agent.clone}

```python
clone(**kwargs: Any) -> Agent[TContext]
```

주어진 인수를 변경하여 에이전트의 사본을 만듭니다.

참고:

- `dataclasses.replace`를 사용합니다. 이는 **얕은 복사**를 수행하며 `tools`, `handoffs`, `mcp_servers`, `input_guardrails`, `output_guardrails` 같은 리스트 어트리뷰트를 절대 복사하지 않습니다. 이러한 각 어트리뷰트는 병합된 인수가 담고 있는 것 그대로입니다.
- 전달하지 않은 어트리뷰트는 원래 에이전트의 리스트 자체로 전달되므로, 두 에이전트가 하나의 리스트와 그 항목을 함께 가집니다. 따라서 예를 들어 `cloned.tools.append(extra_tool)`처럼 어느 한 에이전트를 통해 추가하면 다른 에이전트도 변경됩니다.
- 전달한 어트리뷰트는 주어진 그대로 사용되므로, 기존 것을 재사용한 경우에만 원래 에이전트와 리스트나 항목을 공유합니다. `agent.clone(tools=agent.tools)`는 여전히 그 리스트를 공유하지만, `agent.clone(tools=[other_tool])`은 아무것도 공유하지 않습니다.
- 다른 어떤 에이전트도 가지고 있지 않은 리스트를 복제본에 주려면 새 리스트를 전달하세요. 예를 들면 `agent.clone(tools=[*agent.tools, extra_tool])`입니다. 여기에 복사된 항목은 여전히 원래 에이전트가 가진 것과 동일한 객체입니다.

예제:
    ```python
    new_agent = agent.clone(instructions="New instructions")
    ```

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L609-L651)

#### `as_tool` {#agents.agent.Agent.as_tool}

```python
as_tool(
    tool_name: str | None,
    tool_description: str | None,
    custom_output_extractor: Callable[[RunResult | RunResultStreaming], Awaitable[str]] | None = None,
    is_enabled: bool | Callable[[RunContextWrapper[Any], AgentBase[Any]], MaybeAwaitable[bool]] = True,
    on_stream: Callable[[AgentToolStreamEvent], MaybeAwaitable[None]] | None = None,
    run_config: RunConfig | dict[str, Any] | None = None,
    max_turns: int | None = None,
    hooks: RunHooks[TContext] | None = None,
    previous_response_id: str | None = None,
    conversation_id: str | None = None,
    session: Session | None = None,
    failure_error_function: ToolErrorFunction | None = default_tool_error_function,
    needs_approval: bool | Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]] = False,
    parameters: type[Any] | None = None,
    input_builder: StructuredToolInputBuilder | None = None,
    include_input_schema: bool = False,
    on_stream_max_pending_events: int | None = 1024,
) -> FunctionTool
```

이 에이전트를 다른 에이전트가 호출할 수 있는 도구로 변환합니다.

이는 다음 두 가지 점에서 핸드오프와 다릅니다.

1. 핸드오프에서는 새 에이전트가 대화 기록을 받습니다. 이 도구에서는 새 에이전트가 생성된 입력을 받습니다.
2. 핸드오프에서는 새 에이전트가 대화를 넘겨받습니다. 이 도구에서는 새 에이전트가 도구로 호출되고, 대화는 원래 에이전트가 계속 이어 갑니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `tool_name` | `str \| None` | 도구의 이름입니다. 제공하지 않으면 에이전트의 이름이 사용됩니다. | *필수* |
| `tool_description` | `str \| None` | 도구에 대한 설명으로, 도구가 무엇을 하며 언제 사용해야 하는지 나타내야 합니다. | *필수* |
| `custom_output_extractor` | `Callable[[RunResult \| RunResultStreaming], Awaitable[str]] \| None` | 에이전트에서 출력을 추출하는 함수입니다. 제공하지 않으면 최종 출력이 사용됩니다. 출력 가드레일이 실행된 경우에는 빈 최종 출력이 유지됩니다. 그렇지 않으면 빈 최종 출력은 중첩된 실행에서 비어 있지 않은 가장 최근의 메시지 또는 도구 출력으로 대체됩니다. 이 에이전트가 `as_tool()`을 통해 호출되면 중첩된 실행 결과는 `agent_tool_invocation` 메타데이터를 노출합니다. | `None` |
| `is_enabled` | `bool \| Callable[[RunContextWrapper[Any], AgentBase[Any]], MaybeAwaitable[bool]]` | 도구의 활성화 여부입니다. 불리언이거나, 실행 컨텍스트와 에이전트를 받아 도구의 활성화 여부를 반환하는 콜러블일 수 있습니다. 비활성화된 도구는 런타임에 LLM에게 숨겨집니다. | `True` |
| `on_stream` | `Callable[[AgentToolStreamEvent], MaybeAwaitable[None]] \| None` | 중첩된 에이전트 실행에서 스트리밍 이벤트를 받는 선택적 콜백(동기 또는 비동기)입니다. 콜백은 중첩된 에이전트, 이벤트를 일으킨 도구 호출(사용 가능한 경우), 각 스트림 이벤트를 담은 `AgentToolStreamEvent`를 받습니다. 콜백을 제공하면 중첩된 에이전트가 스트리밍 모드로 실행됩니다. | `None` |
| `on_stream_max_pending_events` | `int \| None` | 현재 처리 중인 이벤트를 제외하고 `on_stream`을 기다리는 이벤트의 최대 개수입니다. 기본값은 1024입니다. 한도를 변경하려면 양의 정수를, 무제한 대기열을 허용하려면 None을 사용하세요. 핸들러에 실행할 기회를 준 후에도 큐가 가득 차 있으면 중첩된 실행과 콜백 디스패치가 취소되고 도구는 `failure_error_function`을 통해 실패합니다. 이는 대기 중인 이벤트의 개수를 제한할 뿐, 이벤트의 크기나 실행의 총 메모리를 제한하지는 않습니다. `on_stream`을 제공하지 않으면 효과가 없습니다. | `1024` |
| `failure_error_function` | `ToolErrorFunction \| None` | 제공하면 도구(에이전트) 실행이 실패할 때 오류 메시지를 생성합니다. 메시지는 LLM으로 전송됩니다. None이면 예외가 대신 발생합니다. | `default_tool_error_function` |
| `needs_approval` | `bool \| Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]]` | 이 에이전트 도구가 승인을 위해 일시 중지해야 하는지 결정하는 불리언 또는 콜러블입니다. | `False` |
| `parameters` | `type[Any] \| None` | 도구 인수를 위한 구조화된 입력 타입(데이터클래스 또는 Pydantic 모델)입니다. | `None` |
| `input_builder` | `StructuredToolInputBuilder \| None` | 구조화된 데이터로 중첩된 에이전트의 입력을 만드는 선택적 함수입니다. | `None` |
| `include_input_schema` | `bool` | 구조화된 입력에 전체 JSON 스키마를 포함할지 여부입니다. | `False` |

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L675-L1201)

#### `get_prompt` {#agents.agent.Agent.get_prompt}

`async`

```python
get_prompt(
    run_context: RunContextWrapper[TContext],
) -> ResponsePromptParam | None
```

에이전트의 프롬프트를 가져옵니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L1234-L1244)

