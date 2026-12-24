<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Sandbox`

<a id="agents.sandbox"></a>

<a id="agents.sandbox.sandbox_agent.SandboxAgent"></a>

### `SandboxAgent` {#agents.sandbox.SandboxAgent}

`dataclass`

기반 클래스: `Agent[TContext]`

샌드박스별 구성을 가진 `Agent`입니다.

샌드박스 클라이언트, 클라이언트 옵션, 라이브 세션 같은 런타임 전송 세부 정보는 에이전트 자체에 저장되지 않고 `RunConfig(sandbox=...)`를 통해 실행 시점에 제공됩니다.

소스 코드: [`agents/sandbox/sandbox_agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandbox_agent.py#L30-L137)

<a id="agents.sandbox.sandbox_agent.SandboxAgent.default_manifest"></a>

#### `default_manifest` {#agents.sandbox.SandboxAgent.default_manifest}

`class-attribute` `instance-attribute`

```python
default_manifest: Manifest | None = None
```

`Runner` 샌드박스 실행이 만드는 새 세션의 기본 샌드박스 매니페스트입니다.

딕셔너리 입력으로는 로컬 호스트 소스나 추가 경로 권한을 승인할 수 없습니다. 이러한 항목은 애플리케이션 코드에서 호스트 경로를 검증한 후 신뢰할 수 있는 `Manifest` 인스턴스에 구성하세요.

<a id="agents.sandbox.sandbox_agent.SandboxAgent.base_instructions"></a>

#### `base_instructions` {#agents.sandbox.SandboxAgent.base_instructions}

`class-attribute` `instance-attribute`

```python
base_instructions: str | Callable[[RunContextWrapper[TContext], Agent[TContext]], Awaitable[str | None] | str | None] | None = None
```

SDK 샌드박스 기본 프롬프트의 재정의입니다. 대부분의 호출자는 `instructions`를 사용해야 합니다.

<a id="agents.sandbox.sandbox_agent.SandboxAgent.capabilities"></a>

#### `capabilities` {#agents.sandbox.SandboxAgent.capabilities}

`class-attribute` `instance-attribute`

```python
capabilities: Sequence[Capability] = field(default_factory=Capabilities.default)
```

매니페스트를 변경하고, instructions를 추가하고, 도구를 노출할 수 있는 샌드박스 기능입니다.

<a id="agents.sandbox.sandbox_agent.SandboxAgent.run_as"></a>

#### `run_as` {#agents.sandbox.SandboxAgent.run_as}

`class-attribute` `instance-attribute`

```python
run_as: User | str | None = None
```

셸, 파일 읽기, 패치 같은 모델 대상 샌드박스 도구에 사용되는 사용자 정체성입니다.

<a id="agents.agent.AgentBase.name"></a>

#### `name` {#agents.sandbox.SandboxAgent.name}

`instance-attribute`

```python
name: str
```

에이전트의 이름입니다.

<a id="agents.agent.AgentBase.handoff_description"></a>

#### `handoff_description` {#agents.sandbox.SandboxAgent.handoff_description}

`class-attribute` `instance-attribute`

```python
handoff_description: str | None = None
```

에이전트에 대한 설명입니다. 에이전트가 핸드오프로 사용될 때, 에이전트가 무엇을 하며 언제 호출해야 하는지 LLM이 알 수 있도록 하는 데 사용됩니다.

<a id="agents.agent.AgentBase.tools"></a>

#### `tools` {#agents.sandbox.SandboxAgent.tools}

`class-attribute` `instance-attribute`

```python
tools: list[Tool] = field(default_factory=list)
```

에이전트가 사용할 수 있는 도구의 리스트입니다.

<a id="agents.agent.AgentBase.mcp_servers"></a>

#### `mcp_servers` {#agents.sandbox.SandboxAgent.mcp_servers}

`class-attribute` `instance-attribute`

```python
mcp_servers: list[MCPServer] = field(default_factory=list)
```

에이전트가 사용할 수 있는 [Model Context Protocol](https://modelcontextprotocol.io/) 서버의 리스트입니다. 에이전트가 실행될 때마다 이 서버들의 도구가 사용 가능한 도구 목록에 포함됩니다.

참고: 이러한 서버의 수명 주기는 직접 관리해야 합니다. 구체적으로, 에이전트에 전달하기 전에 `server.connect()`를 호출하고, 서버가 더 이상 필요하지 않으면 `server.cleanup()`을 호출해야 합니다. 연결과 정리를 같은 태스크에서 수행하려면 `agents.mcp`의 `MCPServerManager` 사용을 고려하세요.

<a id="agents.agent.AgentBase.mcp_config"></a>

#### `mcp_config` {#agents.sandbox.SandboxAgent.mcp_config}

`class-attribute` `instance-attribute`

```python
mcp_config: MCPConfig = field(default_factory=lambda: MCPConfig())
```

MCP 서버의 구성입니다.

<a id="agents.agent.Agent.instructions"></a>

#### `instructions` {#agents.sandbox.SandboxAgent.instructions}

`class-attribute` `instance-attribute`

```python
instructions: str | Callable[[RunContextWrapper[TContext], Agent[TContext]], MaybeAwaitable[str]] | None = None
```

에이전트의 instructions입니다. 이 에이전트가 호출될 때 "시스템 프롬프트"로 사용됩니다. 에이전트가 무엇을 해야 하고 어떻게 응답하는지 설명합니다.

문자열이거나, 에이전트의 instructions를 동적으로 생성하는 함수일 수 있습니다. 함수를 제공하면 컨텍스트와 에이전트 인스턴스를 인수로 호출됩니다. 함수는 문자열을 반환해야 합니다.

<a id="agents.agent.Agent.prompt"></a>

#### `prompt` {#agents.sandbox.SandboxAgent.prompt}

`class-attribute` `instance-attribute`

```python
prompt: Prompt | DynamicPromptFunction | None = None
```

저장된 프롬프트 참조 또는 이를 반환하는 함수이며, 이를 지원하는 제공자를 위한 것입니다.

OpenAI의 Responses API는 `prompt`를 `saved_prompts_deprecated`로 거부합니다. [마이그레이션](https://developers.openai.com/api/docs/guides/prompting/migrate-from-prompt-object)하려면 `prompt`를 제거하고 템플릿 변수를 코드에서 채우세요. 신뢰할 수 있는 `instructions`, `model`, `tools`, `model_settings`를 에이전트에 설정하세요. 메시지 역할과 순서를 유지하면서 입력을 `Runner.run()`에 전달하세요.

<a id="agents.agent.Agent.handoffs"></a>

#### `handoffs` {#agents.sandbox.SandboxAgent.handoffs}

`class-attribute` `instance-attribute`

```python
handoffs: list[Agent[Any] | Handoff[TContext, Any]] = field(default_factory=list)
```

핸드오프는 에이전트가 작업을 위임할 수 있는 하위 에이전트입니다. 핸드오프 리스트를 제공하면 에이전트는 관련이 있을 때 이들에게 위임하도록 선택할 수 있습니다. 이를 통해 관심사를 분리하고 모듈화할 수 있습니다.

<a id="agents.agent.Agent.model"></a>

#### `model` {#agents.sandbox.SandboxAgent.model}

`class-attribute` `instance-attribute`

```python
model: str | Model | None = None
```

LLM을 호출할 때 사용할 모델 구현입니다.

설정하지 않으면 기본적으로 에이전트는 `agents.models.get_default_model()`에 구성된 기본 모델(현재 "gpt-5.6-luna")을 사용합니다.

<a id="agents.agent.Agent.model_settings"></a>

#### `model_settings` {#agents.sandbox.SandboxAgent.model_settings}

`class-attribute` `instance-attribute`

```python
model_settings: ModelSettings = field(default_factory=_default_agent_model_settings)
```

모델별 조정 매개변수(예: temperature, top_p)를 구성합니다.

``ModelSettings`` 인스턴스 또는 그 필드를 담은 딕셔너리를 받습니다.

<a id="agents.agent.Agent.input_guardrails"></a>

#### `input_guardrails` {#agents.sandbox.SandboxAgent.input_guardrails}

`class-attribute` `instance-attribute`

```python
input_guardrails: list[InputGuardrail[TContext]] = field(default_factory=list)
```

최초 입력 또는 새로 준비된 입력에 대한 검사입니다. 기본적으로 핸드오프는 이러한 검사를 건너뜁니다. 각 핸드오프 후 대상 에이전트의 첫 번째 모델 호출 전에 그 입력을 검사하려면 ``RunConfig.run_handoff_input_guardrails``를 설정하세요.

<a id="agents.agent.Agent.output_guardrails"></a>

#### `output_guardrails` {#agents.sandbox.SandboxAgent.output_guardrails}

`class-attribute` `instance-attribute`

```python
output_guardrails: list[OutputGuardrail[TContext]] = field(default_factory=list)
```

응답을 생성한 후 에이전트의 최종 출력에 대해 실행되는 검사의 리스트입니다. 에이전트가 최종 출력을 생성하는 경우에만 실행됩니다.

<a id="agents.agent.Agent.output_type"></a>

#### `output_type` {#agents.sandbox.SandboxAgent.output_type}

`class-attribute` `instance-attribute`

```python
output_type: type[Any] | AgentOutputSchemaBase | None = None
```

출력 객체의 타입입니다. 제공하지 않으면 출력은 `str`입니다. 대부분의 경우 일반 Python 타입(예: 데이터클래스, Pydantic 모델, TypedDict 등)을 전달해야 합니다. 다음 두 가지 방법으로 이를 사용자 정의할 수 있습니다.

1. strict가 아닌 스키마를 원하면 `AgentOutputSchema(MyClass, strict_json_schema=False)`를 전달합니다.
2. 사용자 정의 JSON 스키마를 사용하려면(즉, SDK의 자동 스키마 생성을 사용하지 않으려면) `AgentOutputSchemaBase`의 서브클래스를 만들어 전달합니다.

<a id="agents.agent.Agent.hooks"></a>

#### `hooks` {#agents.sandbox.SandboxAgent.hooks}

`class-attribute` `instance-attribute`

```python
hooks: AgentHooks[TContext] | None = None
```

이 에이전트의 다양한 수명 주기 이벤트에 대한 콜백을 받는 클래스입니다.

<a id="agents.agent.Agent.tool_use_behavior"></a>

#### `tool_use_behavior` {#agents.sandbox.SandboxAgent.tool_use_behavior}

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

<a id="agents.agent.Agent.reset_tool_choice"></a>

#### `reset_tool_choice` {#agents.sandbox.SandboxAgent.reset_tool_choice}

`class-attribute` `instance-attribute`

```python
reset_tool_choice: bool = True
```

도구가 호출된 후 도구 선택을 기본값으로 재설정할지 여부입니다. 기본값은 True입니다. 이를 통해 에이전트가 도구 사용의 무한 루프에 빠지지 않도록 합니다.

<a id="agents.agent.AgentBase.get_mcp_tools"></a>

#### `get_mcp_tools` {#agents.sandbox.SandboxAgent.get_mcp_tools}

`async`

```python
get_mcp_tools(run_context: RunContextWrapper[TContext]) -> list[Tool]
```

MCP 서버에서 사용 가능한 도구를 가져옵니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L284-L306)

<a id="agents.agent.Agent.clone"></a>

#### `clone` {#agents.sandbox.SandboxAgent.clone}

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

<a id="agents.agent.Agent.as_tool"></a>

#### `as_tool` {#agents.sandbox.SandboxAgent.as_tool}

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

<a id="agents.agent.Agent.get_prompt"></a>

#### `get_prompt` {#agents.sandbox.SandboxAgent.get_prompt}

`async`

```python
get_prompt(
    run_context: RunContextWrapper[TContext],
) -> ResponsePromptParam | None
```

에이전트의 프롬프트를 가져옵니다.

소스 코드: [`agents/agent.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent.py#L1234-L1244)

<a id="agents.sandbox.manifest.Manifest"></a>

### `Manifest` {#agents.sandbox.Manifest}

기반 클래스: `BaseModel`

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L249-L597)

<a id="agents.sandbox.manifest.Manifest.with_in_container_mount_credential_exposure_acknowledged"></a>

#### `with_in_container_mount_credential_exposure_acknowledged` {#agents.sandbox.Manifest.with_in_container_mount_credential_exposure_acknowledged}

```python
with_in_container_mount_credential_exposure_acknowledged(
    *mount_paths: str | PurePath,
) -> Manifest
```

정확한 컨테이너 내 마운트 경로에 대해 마운트 범위의 자격 증명 노출을 승인합니다.

이 신뢰할 수 있는 애플리케이션 측 정책은 런타임 전용이며 직렬화되지 않습니다.

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L299-L311)

<a id="agents.sandbox.manifest.Manifest.with_in_container_mount_broad_credential_exposure_acknowledged"></a>

#### `with_in_container_mount_broad_credential_exposure_acknowledged` {#agents.sandbox.Manifest.with_in_container_mount_broad_credential_exposure_acknowledged}

```python
with_in_container_mount_broad_credential_exposure_acknowledged(
    *mount_paths: str | PurePath,
) -> Manifest
```

정확한 컨테이너 내 마운트 경로에 대해 광범위한 자격 증명 노출을 승인합니다.

광범위한 권한에는 관리형 또는 워크로드 정체성과 외부 자격 증명 파일이 포함됩니다. 이 신뢰할 수 있는 애플리케이션 측 정책은 런타임 전용이며 직렬화되지 않습니다.

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L313-L326)

<a id="agents.sandbox.manifest.Manifest.describe"></a>

#### `describe` {#agents.sandbox.Manifest.describe}

```python
describe(depth: int | None = 1) -> str
```

root 안에 있는 것들의 파일 시스템 표현을 인라인 설명과 함께 보기 좋게 출력합니다. depth는 트리를 얼마나 깊이 렌더링할지 제어합니다. None이면 모든 수준을 렌더링합니다. 예를 들면 다음과 같습니다.

```text
/workspace                      (root)
├── repo/                       # /workspace/repo — my repo
│   └── README.md               # /workspace/repo/README.md
├── data/                       # /workspace/data
│   └── config.json             # /workspace/data/config.json — config
├── mount-data/                 # /workspace/mount-data (mount)
└── notes.txt                   # /workspace/notes.txt
...
```

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L577-L597)

<a id="agents.run_config.SandboxRunConfig"></a>

### `SandboxRunConfig` {#agents.sandbox.SandboxRunConfig}

`dataclass`

`Runner`를 위한 샌드박스 런타임 구성을 묶은 것입니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L225-L357)

<a id="agents.run_config.SandboxRunConfig.client"></a>

#### `client` {#agents.sandbox.SandboxRunConfig.client}

`class-attribute` `instance-attribute`

```python
client: BaseSandboxClient[Any] | None = None
```

샌드박스 세션을 생성하거나 재개하는 데 사용되는 샌드박스 클라이언트입니다.

<a id="agents.run_config.SandboxRunConfig.options"></a>

#### `options` {#agents.sandbox.SandboxRunConfig.options}

`class-attribute` `instance-attribute`

```python
options: Any | None = None
```

새 세션을 생성할 때 사용되는 샌드박스 클라이언트별 옵션입니다.

<a id="agents.run_config.SandboxRunConfig.session"></a>

#### `session` {#agents.sandbox.SandboxRunConfig.session}

`class-attribute` `instance-attribute`

```python
session: BaseSandboxSession | None = None
```

현재 프로세스에 대한 라이브 샌드박스 세션 재정의입니다.

<a id="agents.run_config.SandboxRunConfig.session_state"></a>

#### `session_state` {#agents.sandbox.SandboxRunConfig.session_state}

`class-attribute` `instance-attribute`

```python
session_state: SandboxSessionState | None = None
```

`RunState` 페이로드를 사용하지 않을 때 재개할 명시적인 샌드박스 세션 상태입니다.

<a id="agents.run_config.SandboxRunConfig.manifest"></a>

#### `manifest` {#agents.sandbox.SandboxRunConfig.manifest}

`class-attribute` `instance-attribute`

```python
manifest: Manifest | None = None
```

새 세션 생성을 위한 선택적 샌드박스 매니페스트 재정의입니다.

딕셔너리 입력으로는 로컬 호스트 소스나 추가 경로 권한을 승인할 수 없습니다. 이러한 항목은 애플리케이션 코드에서 호스트 경로를 검증한 후 신뢰할 수 있는 `Manifest` 인스턴스에 구성하세요.

<a id="agents.run_config.SandboxRunConfig.snapshot"></a>

#### `snapshot` {#agents.sandbox.SandboxRunConfig.snapshot}

`class-attribute` `instance-attribute`

```python
snapshot: SnapshotSpec | SnapshotBase | None = None
```

새 세션 생성에 사용되는 선택적 샌드박스 스냅샷입니다.

<a id="agents.run_config.SandboxRunConfig.concurrency_limits"></a>

#### `concurrency_limits` {#agents.sandbox.SandboxRunConfig.concurrency_limits}

`class-attribute` `instance-attribute`

```python
concurrency_limits: SandboxConcurrencyLimits = field(default_factory=SandboxConcurrencyLimits)
```

샌드박스 구체화 작업의 동시성 제한입니다.

<a id="agents.run_config.SandboxRunConfig.archive_limits"></a>

#### `archive_limits` {#agents.sandbox.SandboxRunConfig.archive_limits}

`class-attribute` `instance-attribute`

```python
archive_limits: SandboxArchiveLimits | None = None
```

샌드박스 아카이브 추출의 리소스 제한입니다.

SDK 아카이브 리소스 제한이 없는 기본 동작을 유지하려면 `None`으로 설정하세요. SDK 기본값을 활성화하려면 `SandboxArchiveLimits()`를 사용하세요.

<a id="agents.run_config.SandboxRunConfig.cwd"></a>

#### `cwd` {#agents.sandbox.SandboxRunConfig.cwd}

`class-attribute` `instance-attribute`

```python
cwd: str | PurePath | None = None
```

샌드박스 워크스페이스 루트를 기준으로 하는, 모델에 표시되는 선택적 작업 디렉터리입니다.

내장된 `exec_command`, `view_image`, `apply_patch` 도구가 사용하는 상대 경로는 이 디렉터리를 기준으로 해석됩니다. 경로를 다루는 사용자 정의 기능은 바인딩된 `SandboxWorkspaceScope`를 명시적으로 적용해야 합니다. 러너가 `cwd`를 검증할 때 디렉터리가 존재하고 구성된 샌드박스 사용자가 접근할 수 있어야 합니다. 새 세션의 경우 러너는 해당 검증 전에 매니페스트를 구체화합니다. 이 설정은 상대 경로 해석만 변경합니다. 실행을 `cwd`로 제한하거나, 공유 세션의 워크스페이스 정책이 허용하는 다른 경로에 대한 접근을 막거나, `Manifest.root`를 변경하거나, `BaseSandboxSession`을 직접 사용할 때의 경로 동작을 변경하지 않습니다.

<a id="agents.sandbox.capabilities.capability.Capability"></a>

### `Capability` {#agents.sandbox.Capability}

기반 클래스: `BaseModel`

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L16-L69)

<a id="agents.sandbox.capabilities.capability.Capability.clone"></a>

#### `clone` {#agents.sandbox.Capability.clone}

```python
clone() -> Capability
```

이 기능의 실행별 사본을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L28-L33)

<a id="agents.sandbox.capabilities.capability.Capability.bind"></a>

#### `bind` {#agents.sandbox.Capability.bind}

```python
bind(session: BaseSandboxSession) -> None
```

라이브 세션을 이 플러그인에 바인딩합니다(기본적으로 아무 작업도 하지 않음).

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L35-L37)

<a id="agents.sandbox.capabilities.capability.Capability.bind_run_as"></a>

#### `bind_run_as` {#agents.sandbox.Capability.bind_run_as}

```python
bind_run_as(user: User | None) -> None
```

모델 대상 작업을 위한 샌드박스 사용자 정체성을 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L39-L41)

<a id="agents.sandbox.capabilities.capability.Capability.bind_workspace_scope"></a>

#### `bind_workspace_scope` {#agents.sandbox.Capability.bind_workspace_scope}

```python
bind_workspace_scope(scope: SandboxWorkspaceScope) -> None
```

이 실행에 대한 모델 대상의 불변 경로 범위를 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L43-L45)

<a id="agents.sandbox.capabilities.capability.Capability.required_capability_types"></a>

#### `required_capability_types` {#agents.sandbox.Capability.required_capability_types}

```python
required_capability_types() -> set[str]
```

이 기능과 함께 있어야 하는 기능 타입을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L47-L49)

<a id="agents.sandbox.capabilities.capability.Capability.instructions"></a>

#### `instructions` {#agents.sandbox.Capability.instructions}

`async`

```python
instructions(manifest: Manifest) -> str | None
```

실행 준비 중에 추가되는 결정론적 instructions 조각을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L57-L60)

<a id="agents.sandbox.capabilities.capability.Capability.sampling_params"></a>

#### `sampling_params` {#agents.sandbox.Capability.sampling_params}

```python
sampling_params(sampling_params: dict[str, Any]) -> dict[str, Any]
```

이 기능에 필요한 추가 모델 요청 매개변수를 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L62-L65)

<a id="agents.sandbox.capabilities.capability.Capability.process_context"></a>

#### `process_context` {#agents.sandbox.Capability.process_context}

```python
process_context(context: list[TResponseInputItem]) -> list[TResponseInputItem]
```

샘플링 전에 모델 입력 컨텍스트를 변환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L67-L69)

