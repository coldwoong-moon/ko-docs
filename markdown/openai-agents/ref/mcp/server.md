<!-- 원문: https://openai.github.io/openai-agents-python/ref/mcp/server/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `MCP Servers`

<a id="agents.mcp.server"></a>

### `MCPServer` {#agents.mcp.server.MCPServer}

기반 클래스: `abc.ABC`

Model Context Protocol 서버의 기본 클래스입니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L629-L952)

#### `name` {#agents.mcp.server.MCPServer.name}

`property` `abstractmethod`

```python
name: str
```

서버의 읽기 쉬운 이름입니다.

#### `cached_tools` {#agents.mcp.server.MCPServer.cached_tools}

`property`

```python
cached_tools: list[MCPTool] | None
```

사용 가능한 경우 가장 최근에 가져온 도구 목록을 반환합니다.

아직 도구를 가져오지 않았거나 캐싱이 비활성화된 경우 구현은 `None`을 반환할 수 있습니다.

<a id="agents.mcp.server.MCPServer.__init__"></a>

#### `__init__`

```python
__init__(
    use_structured_content: bool = False,
    require_approval: RequireApprovalSetting = None,
    failure_error_function: ToolErrorFunction | None | _UnsetType = _UNSET,
    tool_meta_resolver: MCPToolMetaResolver | None = None,
    custom_data_extractor: MCPToolCustomDataExtractor | None = None,
    *,
    tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None,
    tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None,
)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `use_structured_content` | `bool` | MCP 도구를 호출할 때 `tool_result.structured_content`를 사용할지 여부입니다. 하위 호환성을 위해 기본값은 False입니다. 대부분의 MCP 서버는 여전히 구조화된 콘텐츠를 `tool_result.content`에 포함하므로, 기본적으로 사용하면 콘텐츠가 중복됩니다. 서버가 구조화된 콘텐츠를 `tool_result.content`에 중복해서 넣지 않는다는 것을 알고 있다면 True로 설정할 수 있습니다. | `False` |
| `require_approval` | `RequireApprovalSetting` | 이 서버의 도구에 대한 승인 정책입니다. "always"/"never", 도구 이름을 이 값에 매핑하는 딕셔너리, 불리언, always/never 도구 리스트를 가진 객체(TS requireApproval과 동일한 방식), 또는 `(run_context, agent, tool)`을 받아 도구 호출에 승인이 필요한지 여부를 반환하는 동기/비동기 콜러블을 받습니다. needs_approval 정책으로 정규화됩니다. | `None` |
| `failure_error_function` | `ToolErrorFunction \| None \| _UnsetType` | MCP 도구의 실패를 모델이 볼 수 있는 오류 메시지로 변환하는 데 사용되는 선택적 함수입니다. 명시적으로 None으로 설정하면 도구 오류가 변환되지 않고 예외로 발생합니다. 설정하지 않으면 에이전트 수준의 구성(또는 SDK 기본값)이 사용됩니다. | `_UNSET` |
| `tool_meta_resolver` | `MCPToolMetaResolver \| None` | 도구 호출의 MCP 요청 메타데이터(`_meta`)를 생성하는 선택적 콜러블입니다. Agents SDK가 `call_tool`을 호출하기 전에 이를 호출합니다. | `None` |
| `custom_data_extractor` | `MCPToolCustomDataExtractor \| None` | 내보낸 MCP 도구 출력 항목에 대한 SDK 전용 사용자 정의 데이터를 생성하는 선택적 콜러블입니다. | `None` |
| `tool_input_guardrails` | `list[ToolInputGuardrail[Any]] \| None` | 도구가 호출되기 전에 이 서버의 모든 도구에 적용되는 가드레일의 선택적 리스트입니다. | `None` |
| `tool_output_guardrails` | `list[ToolOutputGuardrail[Any]] \| None` | 도구가 반환한 후에 이 서버의 모든 도구에 적용되는 가드레일의 선택적 리스트입니다. | `None` |

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L632-L676)

#### `connect` {#agents.mcp.server.MCPServer.connect}

`abstractmethod` `async`

```python
connect()
```

서버에 연결합니다. 예를 들어 서브프로세스를 생성하거나 네트워크 연결을 여는 것을 의미할 수 있습니다. 서버는 `cleanup()`이 호출될 때까지 연결된 상태로 유지되어야 합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L678-L684)

#### `cleanup` {#agents.mcp.server.MCPServer.cleanup}

`abstractmethod` `async`

```python
cleanup()
```

서버를 정리합니다. 예를 들어 서브프로세스를 종료하거나 네트워크 연결을 닫는 것을 의미할 수 있습니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L697-L702)

#### `list_tools` {#agents.mcp.server.MCPServer.list_tools}

`abstractmethod` `async`

```python
list_tools(
    run_context: RunContextWrapper[Any] | None = None,
    agent: AgentBase | None = None,
) -> list[MCPTool]
```

서버에서 사용할 수 있는 도구를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L704-L711)

#### `call_tool` {#agents.mcp.server.MCPServer.call_tool}

`abstractmethod` `async`

```python
call_tool(
    tool_name: str,
    arguments: dict[str, Any] | None,
    meta: dict[str, Any] | None = None,
) -> CallToolResult
```

서버에서 도구를 호출합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L713-L721)

#### `list_prompts` {#agents.mcp.server.MCPServer.list_prompts}

`abstractmethod` `async`

```python
list_prompts() -> ListPromptsResult
```

서버에서 사용할 수 있는 프롬프트를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L733-L738)

#### `get_prompt` {#agents.mcp.server.MCPServer.get_prompt}

`abstractmethod` `async`

```python
get_prompt(
    name: str,
    arguments: dict[str, Any] | None = None,
) -> GetPromptResult
```

서버에서 특정 프롬프트를 가져옵니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L740-L745)

#### `list_resources` {#agents.mcp.server.MCPServer.list_resources}

`async`

```python
list_resources(cursor: str | None = None) -> ListResourcesResult
```

서버에서 사용할 수 있는 리소스를 나열합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cursor` | `str \| None` | 이전 :class:`~mcp.types.ListResourcesResult`에서 MCP v2의 경우 ``next_cursor``, MCP v1의 경우 ``nextCursor``로 반환된 불투명한 페이지네이션 커서입니다. 다음 결과 페이지를 가져오려면 여기에 전달하세요. ``None``이면 첫 번째 페이지를 가져옵니다. | `None` |

:class:`~mcp.types.ListResourcesResult`를 반환합니다. 결과에 MCP v2의 ``next_cursor`` 필드 또는 MCP v1의 ``nextCursor``가 있으면 그 커서로 이 메서드를 다시 호출하여 다음 페이지를 가져오세요. 리소스를 지원하지 않는 서브클래스는 이를 구현하지 않은 채로 둘 수 있으며, 호출 시점에 :exc:`NotImplementedError`가 발생합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L747-L765)

#### `list_resource_templates` {#agents.mcp.server.MCPServer.list_resource_templates}

`async`

```python
list_resource_templates(
    cursor: str | None = None,
) -> ListResourceTemplatesResult
```

서버에서 사용할 수 있는 리소스 템플릿을 나열합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cursor` | `str \| None` | 이전 :class:`~mcp.types.ListResourceTemplatesResult`에서 MCP v2의 경우 ``next_cursor``, MCP v1의 경우 ``nextCursor``로 반환된 불투명한 페이지네이션 커서입니다. 다음 결과 페이지를 가져오려면 여기에 전달하세요. ``None``이면 첫 번째 페이지를 가져옵니다. | `None` |

:class:`~mcp.types.ListResourceTemplatesResult`를 반환합니다. 결과에 MCP v2의 ``next_cursor`` 필드 또는 MCP v1의 ``nextCursor``가 있으면 그 커서로 이 메서드를 다시 호출하여 다음 페이지를 가져오세요. 리소스 템플릿을 지원하지 않는 서브클래스는 이를 구현하지 않은 채로 둘 수 있으며, 호출 시점에 :exc:`NotImplementedError`가 발생합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L767-L787)

#### `read_resource` {#agents.mcp.server.MCPServer.read_resource}

`async`

```python
read_resource(uri: str) -> ReadResourceResult
```

URI로 특정 리소스의 콘텐츠를 읽습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `uri` | `str` | 읽을 리소스의 URI입니다. 지원되는 URI 형식은 :class:`~pydantic.networks.AnyUrl`을 참고하세요. | *필수* |

:class:`~mcp.types.ReadResourceResult`를 반환합니다. 리소스를 지원하지 않는 서브클래스는 이를 구현하지 않은 채로 둘 수 있으며, 호출 시점에 :exc:`NotImplementedError`가 발생합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L789-L803)

### `MCPServerStdioParams` {#agents.mcp.server.MCPServerStdioParams}

기반 클래스: `TypedDict`

`mcp.client.stdio.StdioServerParameters`와 동일하지만, 별도의 임포트 없이 매개변수를 전달할 수 있게 합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2251-L2277)

#### `command` {#agents.mcp.server.MCPServerStdioParams.command}

`instance-attribute`

```python
command: str
```

서버를 시작하기 위해 실행할 실행 파일입니다. 예를 들면 `python` 또는 `node`입니다.

#### `args` {#agents.mcp.server.MCPServerStdioParams.args}

`instance-attribute`

```python
args: NotRequired[list[str]]
```

`command` 실행 파일에 전달할 명령줄 인수입니다. 예를 들면 `['foo.py']` 또는 `['server.js', '--port', '8080']`입니다.

#### `env` {#agents.mcp.server.MCPServerStdioParams.env}

`instance-attribute`

```python
env: NotRequired[dict[str, str]]
```

서버에 설정할 환경 변수입니다.

#### `cwd` {#agents.mcp.server.MCPServerStdioParams.cwd}

`instance-attribute`

```python
cwd: NotRequired[str | Path]
```

프로세스를 생성할 때 사용할 작업 디렉터리입니다.

#### `encoding` {#agents.mcp.server.MCPServerStdioParams.encoding}

`instance-attribute`

```python
encoding: NotRequired[str]
```

서버와 메시지를 주고받을 때 사용하는 텍스트 인코딩입니다. 기본값은 `utf-8`입니다.

#### `encoding_error_handler` {#agents.mcp.server.MCPServerStdioParams.encoding_error_handler}

`instance-attribute`

```python
encoding_error_handler: NotRequired[Literal['strict', 'ignore', 'replace']]
```

텍스트 인코딩 오류 핸들러입니다. 기본값은 `strict`입니다.

가능한 값에 대한 설명은 https://docs.python.org/3/library/codecs.html#codec-base-classes 를 참고하세요.

### `MCPServerStdio` {#agents.mcp.server.MCPServerStdio}

기반 클래스: `_MCPServerWithClientSession`

stdio 전송을 사용하는 MCP 서버 구현입니다. 자세한 내용은 [사양] (https://spec.modelcontextprotocol.io/specification/2024-11-05/basic/transports/#stdio) 을 참고하세요.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2280-L2416)

<a id="agents.mcp.server._MCPServerWithClientSession.cached_tools"></a>

#### `cached_tools` {#agents.mcp.server.MCPServerStdio.cached_tools}

`property`

```python
cached_tools: list[MCPTool] | None
```

캐시된 도구 목록의 스냅샷이며, 캐시된 것이 없으면 `None`입니다.

호출자가 서버의 캐시를 변경할 수 없도록 깊은 복사된 도구를 반환합니다.

#### `name` {#agents.mcp.server.MCPServerStdio.name}

`property`

```python
name: str
```

서버의 읽기 쉬운 이름입니다.

<a id="agents.mcp.server._MCPServerWithClientSession.invalidate_tools_cache"></a>

#### `invalidate_tools_cache` {#agents.mcp.server.MCPServerStdio.invalidate_tools_cache}

```python
invalidate_tools_cache()
```

도구 캐시를 무효화합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L1251-L1254)

<a id="agents.mcp.server._MCPServerWithClientSession.connect"></a>

#### `connect` {#agents.mcp.server.MCPServerStdio.connect}

`async`

```python
connect()
```

서버에 연결합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L1541-L1543)

<a id="agents.mcp.server._MCPServerWithClientSession.list_tools"></a>

#### `list_tools` {#agents.mcp.server.MCPServerStdio.list_tools}

`async`

```python
list_tools(
    run_context: RunContextWrapper[Any] | None = None,
    agent: AgentBase | None = None,
) -> list[MCPTool]
```

서버에서 사용할 수 있는 도구를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L1744-L1751)

<a id="agents.mcp.server._MCPServerWithClientSession.call_tool"></a>

#### `call_tool` {#agents.mcp.server.MCPServerStdio.call_tool}

`async`

```python
call_tool(
    tool_name: str,
    arguments: dict[str, Any] | None,
    meta: dict[str, Any] | None = None,
) -> CallToolResult
```

서버에서 도구를 호출합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L1824-L1887)

<a id="agents.mcp.server._MCPServerWithClientSession.list_prompts"></a>

#### `list_prompts` {#agents.mcp.server.MCPServerStdio.list_prompts}

`async`

```python
list_prompts() -> ListPromptsResult
```

서버에서 사용할 수 있는 프롬프트를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2009-L2068)

<a id="agents.mcp.server._MCPServerWithClientSession.get_prompt"></a>

#### `get_prompt` {#agents.mcp.server.MCPServerStdio.get_prompt}

`async`

```python
get_prompt(
    name: str,
    arguments: dict[str, Any] | None = None,
) -> GetPromptResult
```

서버에서 특정 프롬프트를 가져옵니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2070-L2080)

<a id="agents.mcp.server._MCPServerWithClientSession.list_resources"></a>

#### `list_resources` {#agents.mcp.server.MCPServerStdio.list_resources}

`async`

```python
list_resources(cursor: str | None = None) -> ListResourcesResult
```

서버에서 사용할 수 있는 리소스를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2082-L2099)

<a id="agents.mcp.server._MCPServerWithClientSession.list_resource_templates"></a>

#### `list_resource_templates` {#agents.mcp.server.MCPServerStdio.list_resource_templates}

`async`

```python
list_resource_templates(
    cursor: str | None = None,
) -> ListResourceTemplatesResult
```

서버에서 사용할 수 있는 리소스 템플릿을 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2101-L2122)

<a id="agents.mcp.server._MCPServerWithClientSession.read_resource"></a>

#### `read_resource` {#agents.mcp.server.MCPServerStdio.read_resource}

`async`

```python
read_resource(uri: str) -> ReadResourceResult
```

URI로 특정 리소스의 콘텐츠를 읽습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `uri` | `str` | 읽을 리소스의 URI입니다. 지원되는 URI 형식은 :class:`~pydantic.networks.AnyUrl`을 참고하세요. | *필수* |

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2124-L2137)

<a id="agents.mcp.server._MCPServerWithClientSession.cleanup"></a>

#### `cleanup` {#agents.mcp.server.MCPServerStdio.cleanup}

`async`

```python
cleanup()
```

서버를 정리합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2139-L2141)

<a id="agents.mcp.server.MCPServerStdio.__init__"></a>

#### `__init__`

```python
__init__(
    params: MCPServerStdioParams,
    cache_tools_list: bool = False,
    name: str | None = None,
    client_session_timeout_seconds: float | None = 5,
    tool_filter: ToolFilter = None,
    use_structured_content: bool = False,
    max_retry_attempts: int = 0,
    retry_backoff_seconds_base: float = 1.0,
    message_handler: MessageHandlerFnT | None = None,
    require_approval: RequireApprovalSetting = None,
    failure_error_function: ToolErrorFunction | None | _UnsetType = _UNSET,
    tool_meta_resolver: MCPToolMetaResolver | None = None,
    custom_data_extractor: MCPToolCustomDataExtractor | None = None,
    retry_backoff_seconds_max: float | None = None,
    *,
    tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None,
    tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None,
    max_list_pages: int | None = None,
)
```

stdio 전송을 기반으로 새 MCP 서버를 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `params` | `MCPServerStdioParams` | 서버를 구성하는 매개변수입니다. 여기에는 서버를 시작하기 위해 실행할 명령, 명령에 전달할 인수, 서버에 설정할 환경 변수, 프로세스를 생성할 때 사용할 작업 디렉터리, 서버와 메시지를 주고받을 때 사용하는 텍스트 인코딩이 포함됩니다. | *필수* |
| `cache_tools_list` | `bool` | 도구 목록을 캐시할지 여부입니다. `True`이면 도구 목록이 캐시되어 서버에서 한 번만 가져옵니다. `False`이면 `list_tools()`를 호출할 때마다 서버에서 도구 목록을 가져옵니다. `invalidate_tools_cache()`를 호출하여 캐시를 무효화할 수 있습니다. 서버가 도구 목록을 변경하지 않는다는 것을 알고 있다면 `True`로 설정해야 합니다. 매번 서버로 왕복하는 것을 피하여 지연 시간을 크게 개선할 수 있기 때문입니다. | `False` |
| `name` | `str \| None` | 서버의 읽기 쉬운 이름입니다. 제공하지 않으면 명령에서 이름을 만듭니다. | `None` |
| `client_session_timeout_seconds` | `float \| None` | MCP ClientSession 읽기 타임아웃입니다. `datetime.timedelta`로 표현할 수 있고 1마이크로초 이상인 양의 유한한 값은 타임아웃을 설정합니다. `None`과 `0`은 타임아웃을 비활성화합니다. 다른 값은 서버를 생성할 때 거부됩니다. | `5` |
| `tool_filter` | `ToolFilter` | 도구를 필터링하는 데 사용할 도구 필터입니다. | `None` |
| `use_structured_content` | `bool` | MCP 도구를 호출할 때 `tool_result.structured_content`를 사용할지 여부입니다. 하위 호환성을 위해 기본값은 False입니다. 대부분의 MCP 서버는 여전히 구조화된 콘텐츠를 `tool_result.content`에 포함하므로, 기본적으로 사용하면 콘텐츠가 중복됩니다. 서버가 구조화된 콘텐츠를 `tool_result.content`에 중복해서 넣지 않는다는 것을 알고 있다면 True로 설정할 수 있습니다. | `False` |
| `max_retry_attempts` | `int` | 실패한 list_tools/call_tool 호출을 재시도할 횟수입니다. 기본값은 재시도하지 않는 것입니다. | `0` |
| `retry_backoff_seconds_base` | `float` | 재시도 사이의 지수 백오프에 대한 기본 지연(초)입니다. | `1.0` |
| `message_handler` | `MessageHandlerFnT \| None` | ClientSession이 전달하는 세션 메시지에 대해 호출되는 선택적 핸들러입니다. | `None` |
| `require_approval` | `RequireApprovalSetting` | 이 서버의 도구에 대한 승인 정책입니다. "always"/"never", 도구 이름을 이 값에 매핑하는 딕셔너리, 또는 always/never 도구 리스트를 가진 객체를 받습니다. | `None` |
| `failure_error_function` | `ToolErrorFunction \| None \| _UnsetType` | MCP 도구의 실패를 모델이 볼 수 있는 오류 메시지로 변환하는 데 사용되는 선택적 함수입니다. 명시적으로 None으로 설정하면 도구 오류가 변환되지 않고 예외로 발생합니다. 설정하지 않으면 에이전트 수준의 구성(또는 SDK 기본값)이 사용됩니다. | `_UNSET` |
| `tool_meta_resolver` | `MCPToolMetaResolver \| None` | 도구 호출의 MCP 요청 메타데이터(`_meta`)를 생성하는 선택적 콜러블입니다. Agents SDK가 `call_tool`을 호출하기 전에 이를 호출합니다. | `None` |
| `custom_data_extractor` | `MCPToolCustomDataExtractor \| None` | 내보낸 MCP 도구 출력 항목에 대한 SDK 전용 사용자 정의 데이터를 생성하는 선택적 콜러블입니다. | `None` |
| `retry_backoff_seconds_max` | `float \| None` | 재시도 사이의 최대 지연(초)이며, 음수가 아닌 유한한 값입니다. 기본값은 `None`이며, 이 경우 지수 백오프에 상한을 두지 않습니다. | `None` |
| `tool_input_guardrails` | `list[ToolInputGuardrail[Any]] \| None` | 도구가 호출되기 전에 이 서버의 모든 도구에 적용되는 가드레일의 선택적 리스트입니다. | `None` |
| `tool_output_guardrails` | `list[ToolOutputGuardrail[Any]] \| None` | 도구가 반환한 후에 이 서버의 모든 도구에 적용되는 가드레일의 선택적 리스트입니다. | `None` |
| `max_list_pages` | `int \| None` | 자동 `list_tools()` 또는 `list_prompts()` 호출당 성공한 페이지의 최대 개수입니다. 페이지네이션을 제한하려면 양의 정수를 설정하세요. `None`(기본값)은 페이지 제한을 적용하지 않습니다. 제한에 도달한 페이지가 마지막 페이지이면 성공합니다. 그렇지 않으면 부분 목록을 반환하거나 캐시하지 않고 `UserError`가 발생합니다. 실패한 요청은 기존 재시도 정책을 따르며 이 한도를 재설정하지 않습니다. 이는 페이지 크기를 제한하거나 명시적인 리소스 페이지네이션에 적용되지 않습니다. | `None` |

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2286-L2388)

#### `create_streams` {#agents.mcp.server.MCPServerStdio.create_streams}

```python
create_streams() -> AbstractAsyncContextManager[MCPStreamTransport]
```

서버의 스트림을 만듭니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2407-L2411)

### `MCPServerSseParams` {#agents.mcp.server.MCPServerSseParams}

기반 클래스: `TypedDict`

`mcp.client.sse.sse_client`의 매개변수와 동일합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2419-L2444)

#### `url` {#agents.mcp.server.MCPServerSseParams.url}

`instance-attribute`

```python
url: str
```

서버의 URL입니다.

#### `headers` {#agents.mcp.server.MCPServerSseParams.headers}

`instance-attribute`

```python
headers: NotRequired[dict[str, str]]
```

서버로 보낼 헤더입니다.

#### `timeout` {#agents.mcp.server.MCPServerSseParams.timeout}

`instance-attribute`

```python
timeout: NotRequired[float]
```

HTTP 요청의 타임아웃입니다. 기본값은 5초입니다.

#### `sse_read_timeout` {#agents.mcp.server.MCPServerSseParams.sse_read_timeout}

`instance-attribute`

```python
sse_read_timeout: NotRequired[float]
```

SSE 연결의 타임아웃(초)입니다. 기본값은 5분입니다.

#### `auth` {#agents.mcp.server.MCPServerSseParams.auth}

`instance-attribute`

```python
auth: NotRequired[Any]
```

설치된 MCP SDK의 HTTP 스택을 위한 선택적 인증 핸들러입니다.

MCP v1에서는 ``httpx.Auth``를, MCP v2에서는 ``httpx2.Auth``를 사용하세요.

#### `httpx_client_factory` {#agents.mcp.server.MCPServerSseParams.httpx_client_factory}

`instance-attribute`

```python
httpx_client_factory: NotRequired[HttpClientFactory]
```

설치된 MCP SDK의 HTTP 스택을 위한 사용자 정의 HTTP 클라이언트 팩토리입니다.

MCP v1에서는 ``httpx.AsyncClient``를, MCP v2에서는 ``httpx2.AsyncClient``를 반환하세요.

### `MCPServerSse` {#agents.mcp.server.MCPServerSse}

기반 클래스: `_MCPServerWithClientSession`

HTTP with SSE 전송을 사용하는 MCP 서버 구현입니다. 자세한 내용은 [사양] (https://spec.modelcontextprotocol.io/specification/2024-11-05/basic/transports/#http-with-sse) 을 참고하세요.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2447-L2581)

#### `cached_tools` {#agents.mcp.server.MCPServerSse.cached_tools}

`property`

```python
cached_tools: list[MCPTool] | None
```

캐시된 도구 목록의 스냅샷이며, 캐시된 것이 없으면 `None`입니다.

호출자가 서버의 캐시를 변경할 수 없도록 깊은 복사된 도구를 반환합니다.

#### `name` {#agents.mcp.server.MCPServerSse.name}

`property`

```python
name: str
```

서버의 읽기 쉬운 이름입니다.

#### `invalidate_tools_cache` {#agents.mcp.server.MCPServerSse.invalidate_tools_cache}

```python
invalidate_tools_cache()
```

도구 캐시를 무효화합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L1251-L1254)

#### `connect` {#agents.mcp.server.MCPServerSse.connect}

`async`

```python
connect()
```

서버에 연결합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L1541-L1543)

#### `list_tools` {#agents.mcp.server.MCPServerSse.list_tools}

`async`

```python
list_tools(
    run_context: RunContextWrapper[Any] | None = None,
    agent: AgentBase | None = None,
) -> list[MCPTool]
```

서버에서 사용할 수 있는 도구를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L1744-L1751)

#### `call_tool` {#agents.mcp.server.MCPServerSse.call_tool}

`async`

```python
call_tool(
    tool_name: str,
    arguments: dict[str, Any] | None,
    meta: dict[str, Any] | None = None,
) -> CallToolResult
```

서버에서 도구를 호출합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L1824-L1887)

#### `list_prompts` {#agents.mcp.server.MCPServerSse.list_prompts}

`async`

```python
list_prompts() -> ListPromptsResult
```

서버에서 사용할 수 있는 프롬프트를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2009-L2068)

#### `get_prompt` {#agents.mcp.server.MCPServerSse.get_prompt}

`async`

```python
get_prompt(
    name: str,
    arguments: dict[str, Any] | None = None,
) -> GetPromptResult
```

서버에서 특정 프롬프트를 가져옵니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2070-L2080)

#### `list_resources` {#agents.mcp.server.MCPServerSse.list_resources}

`async`

```python
list_resources(cursor: str | None = None) -> ListResourcesResult
```

서버에서 사용할 수 있는 리소스를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2082-L2099)

#### `list_resource_templates` {#agents.mcp.server.MCPServerSse.list_resource_templates}

`async`

```python
list_resource_templates(
    cursor: str | None = None,
) -> ListResourceTemplatesResult
```

서버에서 사용할 수 있는 리소스 템플릿을 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2101-L2122)

#### `read_resource` {#agents.mcp.server.MCPServerSse.read_resource}

`async`

```python
read_resource(uri: str) -> ReadResourceResult
```

URI로 특정 리소스의 콘텐츠를 읽습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `uri` | `str` | 읽을 리소스의 URI입니다. 지원되는 URI 형식은 :class:`~pydantic.networks.AnyUrl`을 참고하세요. | *필수* |

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2124-L2137)

#### `cleanup` {#agents.mcp.server.MCPServerSse.cleanup}

`async`

```python
cleanup()
```

서버를 정리합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2139-L2141)

<a id="agents.mcp.server.MCPServerSse.__init__"></a>

#### `__init__`

```python
__init__(
    params: MCPServerSseParams,
    cache_tools_list: bool = False,
    name: str | None = None,
    client_session_timeout_seconds: float | None = 5,
    tool_filter: ToolFilter = None,
    use_structured_content: bool = False,
    max_retry_attempts: int = 0,
    retry_backoff_seconds_base: float = 1.0,
    message_handler: MessageHandlerFnT | None = None,
    require_approval: RequireApprovalSetting = None,
    failure_error_function: ToolErrorFunction | None | _UnsetType = _UNSET,
    tool_meta_resolver: MCPToolMetaResolver | None = None,
    custom_data_extractor: MCPToolCustomDataExtractor | None = None,
    retry_backoff_seconds_max: float | None = None,
    *,
    tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None,
    tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None,
    max_list_pages: int | None = None,
)
```

HTTP with SSE 전송을 기반으로 새 MCP 서버를 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `params` | `MCPServerSseParams` | 서버를 구성하는 매개변수입니다. 여기에는 서버의 URL, 서버로 보낼 헤더, HTTP 요청의 타임아웃, SSE 연결의 타임아웃이 포함됩니다. | *필수* |
| `cache_tools_list` | `bool` | 도구 목록을 캐시할지 여부입니다. `True`이면 도구 목록이 캐시되어 서버에서 한 번만 가져옵니다. `False`이면 `list_tools()`를 호출할 때마다 서버에서 도구 목록을 가져옵니다. `invalidate_tools_cache()`를 호출하여 캐시를 무효화할 수 있습니다. 서버가 도구 목록을 변경하지 않는다는 것을 알고 있다면 `True`로 설정해야 합니다. 매번 서버로 왕복하는 것을 피하여 지연 시간을 크게 개선할 수 있기 때문입니다. | `False` |
| `name` | `str \| None` | 서버의 읽기 쉬운 이름입니다. 제공하지 않으면 URL에서 이름을 만듭니다. | `None` |
| `client_session_timeout_seconds` | `float \| None` | MCP ClientSession 읽기 타임아웃입니다. `datetime.timedelta`로 표현할 수 있고 1마이크로초 이상인 양의 유한한 값은 타임아웃을 설정합니다. `None`과 `0`은 타임아웃을 비활성화합니다. 다른 값은 서버를 생성할 때 거부됩니다. | `5` |
| `tool_filter` | `ToolFilter` | 도구를 필터링하는 데 사용할 도구 필터입니다. | `None` |
| `use_structured_content` | `bool` | MCP 도구를 호출할 때 `tool_result.structured_content`를 사용할지 여부입니다. 하위 호환성을 위해 기본값은 False입니다. 대부분의 MCP 서버는 여전히 구조화된 콘텐츠를 `tool_result.content`에 포함하므로, 기본적으로 사용하면 콘텐츠가 중복됩니다. 서버가 구조화된 콘텐츠를 `tool_result.content`에 중복해서 넣지 않는다는 것을 알고 있다면 True로 설정할 수 있습니다. | `False` |
| `max_retry_attempts` | `int` | 실패한 list_tools/call_tool 호출을 재시도할 횟수입니다. 기본값은 재시도하지 않는 것입니다. | `0` |
| `retry_backoff_seconds_base` | `float` | 재시도 사이의 지수 백오프에 대한 기본 지연(초)입니다. | `1.0` |
| `message_handler` | `MessageHandlerFnT \| None` | ClientSession이 전달하는 세션 메시지에 대해 호출되는 선택적 핸들러입니다. | `None` |
| `require_approval` | `RequireApprovalSetting` | 이 서버의 도구에 대한 승인 정책입니다. "always"/"never", 도구 이름을 이 값에 매핑하는 딕셔너리, 또는 always/never 도구 리스트를 가진 객체를 받습니다. | `None` |
| `failure_error_function` | `ToolErrorFunction \| None \| _UnsetType` | MCP 도구의 실패를 모델이 볼 수 있는 오류 메시지로 변환하는 데 사용되는 선택적 함수입니다. 명시적으로 None으로 설정하면 도구 오류가 변환되지 않고 예외로 발생합니다. 설정하지 않으면 에이전트 수준의 구성(또는 SDK 기본값)이 사용됩니다. | `_UNSET` |
| `tool_meta_resolver` | `MCPToolMetaResolver \| None` | 도구 호출의 MCP 요청 메타데이터(`_meta`)를 생성하는 선택적 콜러블입니다. Agents SDK가 `call_tool`을 호출하기 전에 이를 호출합니다. | `None` |
| `custom_data_extractor` | `MCPToolCustomDataExtractor \| None` | 내보낸 MCP 도구 출력 항목에 대한 SDK 전용 사용자 정의 데이터를 생성하는 선택적 콜러블입니다. | `None` |
| `retry_backoff_seconds_max` | `float \| None` | 재시도 사이의 최대 지연(초)이며, 음수가 아닌 유한한 값입니다. 기본값은 `None`이며, 이 경우 지수 백오프에 상한을 두지 않습니다. | `None` |
| `tool_input_guardrails` | `list[ToolInputGuardrail[Any]] \| None` | 도구가 호출되기 전에 이 서버의 모든 도구에 적용되는 가드레일의 선택적 리스트입니다. | `None` |
| `tool_output_guardrails` | `list[ToolOutputGuardrail[Any]] \| None` | 도구가 반환한 후에 이 서버의 모든 도구에 적용되는 가드레일의 선택적 리스트입니다. | `None` |
| `max_list_pages` | `int \| None` | 자동 `list_tools()` 또는 `list_prompts()` 호출당 성공한 페이지의 최대 개수입니다. 페이지네이션을 제한하려면 양의 정수를 설정하세요. `None`(기본값)은 페이지 제한을 적용하지 않습니다. 제한에 도달한 페이지가 마지막 페이지이면 성공합니다. 그렇지 않으면 부분 목록을 반환하거나 캐시하지 않고 `UserError`가 발생합니다. 실패한 요청은 기존 재시도 정책을 따르며 이 한도를 재설정하지 않습니다. 이는 페이지 크기를 제한하거나 명시적인 리소스 페이지네이션에 적용되지 않습니다. | `None` |

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2453-L2549)

#### `create_streams` {#agents.mcp.server.MCPServerSse.create_streams}

```python
create_streams() -> AbstractAsyncContextManager[MCPStreamTransport]
```

서버의 스트림을 만듭니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2551-L2576)

### `MCPServerStreamableHttpParams` {#agents.mcp.server.MCPServerStreamableHttpParams}

기반 클래스: `TypedDict`

`mcp.client.streamable_http.streamablehttp_client`의 매개변수와 동일합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2584-L2622)

#### `url` {#agents.mcp.server.MCPServerStreamableHttpParams.url}

`instance-attribute`

```python
url: str
```

서버의 URL입니다.

#### `headers` {#agents.mcp.server.MCPServerStreamableHttpParams.headers}

`instance-attribute`

```python
headers: NotRequired[dict[str, str]]
```

서버로 보낼 헤더입니다.

#### `timeout` {#agents.mcp.server.MCPServerStreamableHttpParams.timeout}

`instance-attribute`

```python
timeout: NotRequired[timedelta | float]
```

HTTP 요청의 타임아웃입니다. 기본값은 5초입니다.

#### `sse_read_timeout` {#agents.mcp.server.MCPServerStreamableHttpParams.sse_read_timeout}

`instance-attribute`

```python
sse_read_timeout: NotRequired[timedelta | float]
```

SSE 연결의 타임아웃(초)입니다. 기본값은 5분입니다.

#### `terminate_on_close` {#agents.mcp.server.MCPServerStreamableHttpParams.terminate_on_close}

`instance-attribute`

```python
terminate_on_close: NotRequired[bool]
```

닫을 때 종료합니다.

#### `httpx_client_factory` {#agents.mcp.server.MCPServerStreamableHttpParams.httpx_client_factory}

`instance-attribute`

```python
httpx_client_factory: NotRequired[HttpClientFactory]
```

설치된 MCP SDK의 HTTP 스택을 위한 사용자 정의 HTTP 클라이언트 팩토리입니다.

MCP v1에서는 ``httpx.AsyncClient``를, MCP v2에서는 ``httpx2.AsyncClient``를 반환하세요.

#### `auth` {#agents.mcp.server.MCPServerStreamableHttpParams.auth}

`instance-attribute`

```python
auth: NotRequired[Any]
```

설치된 MCP SDK의 HTTP 스택을 위한 선택적 인증 핸들러입니다.

MCP v1에서는 ``httpx.Auth``를, MCP v2에서는 ``httpx2.Auth``를 사용하세요.

#### `ignore_initialized_notification_failure` {#agents.mcp.server.MCPServerStreamableHttpParams.ignore_initialized_notification_failure}

`instance-attribute`

```python
ignore_initialized_notification_failure: NotRequired[bool]
```

최선을 다해 전송하는 ``notifications/initialized`` POST의 실패를 무시할지 여부입니다.

기본값은 ``False``입니다. ``True``로 설정하면 초기화 알림의 실패를 로그에 기록하고 무시하므로 동일한 전송에서 이후 요청을 계속할 수 있습니다. 이 옵션에는 MCP Python SDK v1이 필요합니다. MCP v2는 공개 전송 API가 이러한 실패를 노출하지 않으므로 연결하기 전에 이를 거부합니다.

### `MCPServerStreamableHttp` {#agents.mcp.server.MCPServerStreamableHttp}

기반 클래스: `_MCPServerWithClientSession`

Streamable HTTP 전송을 사용하는 MCP 서버 구현입니다. 자세한 내용은 [사양] (https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#streamable-http) 을 참고하세요.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2625-L3342)

#### `cached_tools` {#agents.mcp.server.MCPServerStreamableHttp.cached_tools}

`property`

```python
cached_tools: list[MCPTool] | None
```

캐시된 도구 목록의 스냅샷이며, 캐시된 것이 없으면 `None`입니다.

호출자가 서버의 캐시를 변경할 수 없도록 깊은 복사된 도구를 반환합니다.

#### `name` {#agents.mcp.server.MCPServerStreamableHttp.name}

`property`

```python
name: str
```

서버의 읽기 쉬운 이름입니다.

#### `session_id` {#agents.mcp.server.MCPServerStreamableHttp.session_id}

`property`

```python
session_id: str | None
```

사용 가능한 경우 서버가 할당한 레거시 MCP 세션 ID입니다.

MCP 2026-07-28은 프로토콜 세션을 사용하지 않으므로, 최신 연결에서 이 프로퍼티는 None을 반환합니다. 연결 전이거나 레거시 서버가 세션 ID를 발급하지 않는 경우에도 None을 반환합니다. 레거시 세션 ID는 이 인스턴스의 연결 동안 안정적이며, 레거시 세션 재개를 지원하는 서버에 다시 연결할 때 Mcp-Session-Id 요청 헤더로 전달할 수 있습니다.

예제:

```python
async with MCPServerStreamableHttp(params={"url": url}) as server:
    session_id = server.session_id

# In a new worker / process:
async with MCPServerStreamableHttp(
    params={"url": url, "headers": {"Mcp-Session-Id": session_id}}
) as server:
    # Resumes the same server-side session.
    ...
```

#### `invalidate_tools_cache` {#agents.mcp.server.MCPServerStreamableHttp.invalidate_tools_cache}

```python
invalidate_tools_cache()
```

도구 캐시를 무효화합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L1251-L1254)

#### `list_tools` {#agents.mcp.server.MCPServerStreamableHttp.list_tools}

`async`

```python
list_tools(
    run_context: RunContextWrapper[Any] | None = None,
    agent: AgentBase | None = None,
) -> list[MCPTool]
```

서버에서 사용할 수 있는 도구를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L1744-L1751)

#### `list_prompts` {#agents.mcp.server.MCPServerStreamableHttp.list_prompts}

`async`

```python
list_prompts() -> ListPromptsResult
```

서버에서 사용할 수 있는 프롬프트를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2009-L2068)

#### `get_prompt` {#agents.mcp.server.MCPServerStreamableHttp.get_prompt}

`async`

```python
get_prompt(
    name: str,
    arguments: dict[str, Any] | None = None,
) -> GetPromptResult
```

서버에서 특정 프롬프트를 가져옵니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2070-L2080)

#### `list_resources` {#agents.mcp.server.MCPServerStreamableHttp.list_resources}

`async`

```python
list_resources(cursor: str | None = None) -> ListResourcesResult
```

서버에서 사용할 수 있는 리소스를 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2082-L2099)

#### `list_resource_templates` {#agents.mcp.server.MCPServerStreamableHttp.list_resource_templates}

`async`

```python
list_resource_templates(
    cursor: str | None = None,
) -> ListResourceTemplatesResult
```

서버에서 사용할 수 있는 리소스 템플릿을 나열합니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2101-L2122)

#### `read_resource` {#agents.mcp.server.MCPServerStreamableHttp.read_resource}

`async`

```python
read_resource(uri: str) -> ReadResourceResult
```

URI로 특정 리소스의 콘텐츠를 읽습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `uri` | `str` | 읽을 리소스의 URI입니다. 지원되는 URI 형식은 :class:`~pydantic.networks.AnyUrl`을 참고하세요. | *필수* |

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2124-L2137)

<a id="agents.mcp.server.MCPServerStreamableHttp.__init__"></a>

#### `__init__`

```python
__init__(
    params: MCPServerStreamableHttpParams,
    cache_tools_list: bool = False,
    name: str | None = None,
    client_session_timeout_seconds: float | None = 5,
    tool_filter: ToolFilter = None,
    use_structured_content: bool = False,
    max_retry_attempts: int = 0,
    retry_backoff_seconds_base: float = 1.0,
    message_handler: MessageHandlerFnT | None = None,
    require_approval: RequireApprovalSetting = None,
    failure_error_function: ToolErrorFunction | None | _UnsetType = _UNSET,
    tool_meta_resolver: MCPToolMetaResolver | None = None,
    custom_data_extractor: MCPToolCustomDataExtractor | None = None,
    retry_backoff_seconds_max: float | None = None,
    *,
    tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None,
    tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None,
    max_list_pages: int | None = None,
    renew_expired_session: bool = False,
)
```

Streamable HTTP 전송을 기반으로 새 MCP 서버를 만듭니다.

MCP v2는 하나의 세션에서 동시 요청을 허용합니다. 연결이 끊기면 클라이언트가 결과를 받기 전에 여러 도구가 이미 효과를 발휘했을 수 있습니다. 다시 실행해도 안전한 경우에만 그러한 도구에 대해 재시도를 활성화하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `renew_expired_session` | `bool` | 서버가 발급한 세션 ID를 가진 요청이 HTTP 404를 받으면, 재시도하지 않고 오류를 반환합니다. 대기 중인 요청이 끝난 후의 다음 작업은 명시적 연결의 컨텍스트에서 새 세션을 시작합니다. 서버 측 상태는 손실될 수 있습니다. MCPUtil을 통해 호출되는 도구는 갱신된 세션과 격리된 재시도에서 발견된 정의와 일치해야 합니다. 변경 후에는 도구를 다시 검색하세요. 호출자가 제공한 ID는 절대 대체되지 않습니다. 기본값은 False입니다. | `False` |
| `params` | `MCPServerStreamableHttpParams` | 서버를 구성하는 매개변수입니다. 여기에는 서버의 URL, 서버로 보낼 헤더, HTTP 요청의 타임아웃, Streamable HTTP 연결의 타임아웃, 닫을 때 종료해야 하는지 여부, 선택적 사용자 정의 HTTP 클라이언트 팩토리가 포함됩니다. | *필수* |
| `cache_tools_list` | `bool` | 도구 목록을 캐시할지 여부입니다. `True`이면 도구 목록이 캐시되어 서버에서 한 번만 가져옵니다. `False`이면 `list_tools()`를 호출할 때마다 서버에서 도구 목록을 가져옵니다. `invalidate_tools_cache()`를 호출하여 캐시를 무효화할 수 있습니다. 서버가 도구 목록을 변경하지 않는다는 것을 알고 있다면 `True`로 설정해야 합니다. 매번 서버로 왕복하는 것을 피하여 지연 시간을 크게 개선할 수 있기 때문입니다. | `False` |
| `name` | `str \| None` | 서버의 읽기 쉬운 이름입니다. 제공하지 않으면 URL에서 이름을 만듭니다. | `None` |
| `client_session_timeout_seconds` | `float \| None` | MCP ClientSession 읽기 타임아웃입니다. `datetime.timedelta`로 표현할 수 있고 1마이크로초 이상인 양의 유한한 값은 타임아웃을 설정합니다. `None`과 `0`은 타임아웃을 비활성화합니다. 다른 값은 서버를 생성할 때 거부됩니다. | `5` |
| `tool_filter` | `ToolFilter` | 도구를 필터링하는 데 사용할 도구 필터입니다. | `None` |
| `use_structured_content` | `bool` | MCP 도구를 호출할 때 `tool_result.structured_content`를 사용할지 여부입니다. 하위 호환성을 위해 기본값은 False입니다. 대부분의 MCP 서버는 여전히 구조화된 콘텐츠를 `tool_result.content`에 포함하므로, 기본적으로 사용하면 콘텐츠가 중복됩니다. 서버가 구조화된 콘텐츠를 `tool_result.content`에 중복해서 넣지 않는다는 것을 알고 있다면 True로 설정할 수 있습니다. | `False` |
| `max_retry_attempts` | `int` | 실패한 list_tools/call_tool 호출을 재시도할 횟수입니다. 기본값은 재시도하지 않는 것입니다. | `0` |
| `retry_backoff_seconds_base` | `float` | 재시도 사이의 지수 백오프에 대한 기본 지연(초)입니다. | `1.0` |
| `message_handler` | `MessageHandlerFnT \| None` | ClientSession이 전달하는 세션 메시지에 대해 호출되는 선택적 핸들러입니다. | `None` |
| `require_approval` | `RequireApprovalSetting` | 이 서버의 도구에 대한 승인 정책입니다. "always"/"never", 도구 이름을 이 값에 매핑하는 딕셔너리, 또는 always/never 도구 리스트를 가진 객체를 받습니다. | `None` |
| `failure_error_function` | `ToolErrorFunction \| None \| _UnsetType` | MCP 도구의 실패를 모델이 볼 수 있는 오류 메시지로 변환하는 데 사용되는 선택적 함수입니다. 명시적으로 None으로 설정하면 도구 오류가 변환되지 않고 예외로 발생합니다. 설정하지 않으면 에이전트 수준의 구성(또는 SDK 기본값)이 사용됩니다. | `_UNSET` |
| `tool_meta_resolver` | `MCPToolMetaResolver \| None` | 도구 호출의 MCP 요청 메타데이터(`_meta`)를 생성하는 선택적 콜러블입니다. Agents SDK가 `call_tool`을 호출하기 전에 이를 호출합니다. | `None` |
| `custom_data_extractor` | `MCPToolCustomDataExtractor \| None` | 내보낸 MCP 도구 출력 항목에 대한 SDK 전용 사용자 정의 데이터를 생성하는 선택적 콜러블입니다. | `None` |
| `retry_backoff_seconds_max` | `float \| None` | 재시도 사이의 최대 지연(초)이며, 음수가 아닌 유한한 값입니다. 기본값은 `None`이며, 이 경우 지수 백오프에 상한을 두지 않습니다. | `None` |
| `tool_input_guardrails` | `list[ToolInputGuardrail[Any]] \| None` | 도구가 호출되기 전에 이 서버의 모든 도구에 적용되는 가드레일의 선택적 리스트입니다. | `None` |
| `tool_output_guardrails` | `list[ToolOutputGuardrail[Any]] \| None` | 도구가 반환한 후에 이 서버의 모든 도구에 적용되는 가드레일의 선택적 리스트입니다. | `None` |
| `max_list_pages` | `int \| None` | 자동 `list_tools()` 또는 `list_prompts()` 호출당 성공한 페이지의 최대 개수입니다. 페이지네이션을 제한하려면 양의 정수를 설정하세요. `None`(기본값)은 페이지 제한을 적용하지 않습니다. 제한에 도달한 페이지가 마지막 페이지이면 성공합니다. 그렇지 않으면 부분 목록을 반환하거나 캐시하지 않고 `UserError`가 발생합니다. 실패한 요청은 기존 재시도 정책을 따르며 이 한도를 재설정하지 않습니다. 이는 페이지 크기를 제한하거나 명시적인 리소스 페이지네이션에 적용되지 않습니다. | `None` |

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2631-L2747)

#### `create_streams` {#agents.mcp.server.MCPServerStreamableHttp.create_streams}

```python
create_streams() -> AbstractAsyncContextManager[MCPStreamTransport]
```

서버의 스트림을 만듭니다.

소스 코드: [`agents/mcp/server.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/server.py#L2897-L2901)

