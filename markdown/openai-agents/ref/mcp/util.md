<!-- 원문: https://openai.github.io/openai-agents-python/ref/mcp/util/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `MCP Util`

<a id="agents.mcp.util"></a>

### `HttpClientFactory` {#agents.mcp.util.HttpClientFactory}

기반 클래스: `Protocol`

MCP HTTP 클라이언트 팩토리 함수를 위한 프로토콜입니다.

팩토리는 설치된 MCP SDK가 요구하는 HTTP 스택을 사용해야 합니다. MCP v1은 ``httpx``, MCP v2는 ``httpx2``입니다. 이 프로토콜을 사용하면 어느 SDK의 비공개 팩토리 타입도 임포트하지 않아도 됩니다.

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L312-L325)

### `ToolFilterContext` {#agents.mcp.util.ToolFilterContext}

`dataclass`

도구 필터 함수가 사용할 수 있는 컨텍스트 정보입니다.

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L328-L339)

#### `run_context` {#agents.mcp.util.ToolFilterContext.run_context}

`instance-attribute`

```python
run_context: RunContextWrapper[Any]
```

현재 실행 컨텍스트입니다.

#### `agent` {#agents.mcp.util.ToolFilterContext.agent}

`instance-attribute`

```python
agent: AgentBase
```

도구 목록을 요청하는 에이전트입니다.

#### `server_name` {#agents.mcp.util.ToolFilterContext.server_name}

`instance-attribute`

```python
server_name: str
```

MCP 서버의 이름입니다.

### `ToolFilterStatic` {#agents.mcp.util.ToolFilterStatic}

기반 클래스: `TypedDict`

허용 목록과 차단 목록을 사용하는 정적 도구 필터 구성입니다.

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L357-L366)

#### `allowed_tool_names` {#agents.mcp.util.ToolFilterStatic.allowed_tool_names}

`instance-attribute`

```python
allowed_tool_names: NotRequired[list[str]]
```

허용할 도구 이름의 선택적 리스트(허용 목록)입니다. 설정하면 이 도구들만 사용할 수 있습니다.

#### `blocked_tool_names` {#agents.mcp.util.ToolFilterStatic.blocked_tool_names}

`instance-attribute`

```python
blocked_tool_names: NotRequired[list[str]]
```

제외할 도구 이름의 선택적 리스트(차단 목록)입니다. 설정하면 이 도구들은 필터링되어 제외됩니다.

### `MCPToolMetaContext` {#agents.mcp.util.MCPToolMetaContext}

`dataclass`

MCP 도구 메타 리졸버 함수가 사용할 수 있는 컨텍스트 정보입니다.

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L376-L390)

#### `run_context` {#agents.mcp.util.MCPToolMetaContext.run_context}

`instance-attribute`

```python
run_context: RunContextWrapper[Any]
```

현재 실행 컨텍스트입니다.

#### `server_name` {#agents.mcp.util.MCPToolMetaContext.server_name}

`instance-attribute`

```python
server_name: str
```

MCP 서버의 이름입니다.

#### `tool_name` {#agents.mcp.util.MCPToolMetaContext.tool_name}

`instance-attribute`

```python
tool_name: str
```

호출되는 도구의 이름입니다.

#### `arguments` {#agents.mcp.util.MCPToolMetaContext.arguments}

`instance-attribute`

```python
arguments: dict[str, Any] | None
```

파싱된 도구 인수입니다.

### `MCPToolCustomDataContext` {#agents.mcp.util.MCPToolCustomDataContext}

`dataclass`

MCP 도구의 사용자 정의 데이터 추출기에 전달되는 컨텍스트입니다.

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L393-L422)

#### `run_context` {#agents.mcp.util.MCPToolCustomDataContext.run_context}

`instance-attribute`

```python
run_context: RunContextWrapper[Any]
```

현재 실행 컨텍스트입니다.

#### `server_name` {#agents.mcp.util.MCPToolCustomDataContext.server_name}

`instance-attribute`

```python
server_name: str
```

MCP 서버의 이름입니다.

#### `tool_name` {#agents.mcp.util.MCPToolCustomDataContext.tool_name}

`instance-attribute`

```python
tool_name: str
```

서버에서 호출된 원래 MCP 도구 이름입니다.

#### `tool_display_name` {#agents.mcp.util.MCPToolCustomDataContext.tool_display_name}

`instance-attribute`

```python
tool_display_name: str
```

Agents SDK를 통해 노출되는 공개 도구 이름입니다.

#### `arguments` {#agents.mcp.util.MCPToolCustomDataContext.arguments}

`instance-attribute`

```python
arguments: Mapping[str, Any]
```

파싱된 도구 인수입니다.

#### `result_meta` {#agents.mcp.util.MCPToolCustomDataContext.result_meta}

`instance-attribute`

```python
result_meta: Mapping[str, Any] | None
```

MCP 도구 결과의 ``_meta`` 페이로드입니다(있는 경우).

#### `structured_content` {#agents.mcp.util.MCPToolCustomDataContext.structured_content}

`instance-attribute`

```python
structured_content: Mapping[str, Any] | None
```

MCP 도구 결과의 ``structuredContent`` 페이로드입니다(있는 경우).

#### `is_error` {#agents.mcp.util.MCPToolCustomDataContext.is_error}

`instance-attribute`

```python
is_error: bool | None
```

MCP 도구 결과의 ``isError`` 플래그입니다(있는 경우).

#### `tool_output` {#agents.mcp.util.MCPToolCustomDataContext.tool_output}

`instance-attribute`

```python
tool_output: ToolOutput
```

Agents SDK가 생성한, 모델이 볼 수 있는 도구 출력입니다.

### `MCPUtil` {#agents.mcp.util.MCPUtil}

MCP와 Agents SDK 도구 간의 상호 운용을 위한 유틸리티 모음입니다.

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L479-L1205)

#### `get_all_function_tools` {#agents.mcp.util.MCPUtil.get_all_function_tools}

`classmethod` `async`

```python
get_all_function_tools(
    servers: list[MCPServer],
    convert_schemas_to_strict: bool,
    run_context: RunContextWrapper[Any],
    agent: AgentBase,
    failure_error_function: ToolErrorFunction | None = default_tool_error_function,
    include_server_in_tool_names: bool = False,
    reserved_tool_names: set[str] | None = None,
) -> list[Tool]
```

MCP 서버 리스트에서 모든 함수 도구를 가져옵니다.

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L504-L580)

#### `get_function_tools` {#agents.mcp.util.MCPUtil.get_function_tools}

`classmethod` `async`

```python
get_function_tools(
    server: MCPServer,
    convert_schemas_to_strict: bool,
    run_context: RunContextWrapper[Any],
    agent: AgentBase,
    failure_error_function: ToolErrorFunction | None = default_tool_error_function,
    include_server_in_tool_names: bool = False,
    tool_name_override: Callable[[MCPTool], str] | None = None,
    reserved_tool_names: set[str] | None = None,
    server_index: int = 0,
) -> list[Tool]
```

단일 MCP 서버에서 모든 함수 도구를 가져옵니다.

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L629-L667)

#### `to_function_tool` {#agents.mcp.util.MCPUtil.to_function_tool}

`classmethod`

```python
to_function_tool(
    tool: MCPTool,
    server: MCPServer,
    convert_schemas_to_strict: bool,
    agent: AgentBase | None = None,
    failure_error_function: ToolErrorFunction | None = default_tool_error_function,
    tool_name_override: str | None = None,
) -> FunctionTool
```

MCP 도구를 Agents SDK 함수 도구로 변환합니다.

``agent`` 매개변수는 ``MCPUtil.to_function_tool(tool, server, strict)``를 사용하던 이전 호출 지점과의 하위 호환성을 위해 선택 사항입니다. 생략하면 이 헬퍼는 정적 정책에 대한 기존 동작을 유지합니다. 서버가 콜러블 승인 정책을 사용하는 경우, 동적 검사를 우회하지 않도록 승인은 기본적으로 필수입니다.

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L787-L918)

#### `invoke_mcp_tool` {#agents.mcp.util.MCPUtil.invoke_mcp_tool}

`classmethod` `async`

```python
invoke_mcp_tool(
    server: MCPServer,
    tool: MCPTool,
    context: RunContextWrapper[Any],
    input_json: str,
    *,
    meta: dict[str, Any] | None = None,
    tool_display_name: str | None = None,
) -> ToolOutput
```

MCP 도구를 호출하고 결과를 ToolOutput으로 반환합니다.

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L1005-L1205)

### `create_static_tool_filter` {#agents.mcp.util.create_static_tool_filter}

```python
create_static_tool_filter(
    allowed_tool_names: list[str] | None = None,
    blocked_tool_names: list[str] | None = None,
) -> ToolFilterStatic | None
```

허용 목록과 차단 목록 매개변수로 정적 도구 필터를 만듭니다.

ToolFilterStatic을 만들기 위한 편의 함수입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `allowed_tool_names` | `list[str] \| None` | 허용할 도구 이름의 선택적 리스트(허용 목록)입니다. | `None` |
| `blocked_tool_names` | `list[str] \| None` | 제외할 도구 이름의 선택적 리스트(차단 목록)입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `ToolFilterStatic \| None` | 필터링이 지정된 경우 ToolFilterStatic, 그렇지 않으면 None입니다. |

소스 코드: [`agents/mcp/util.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/util.py#L448-L472)

