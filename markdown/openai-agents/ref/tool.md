<!-- 원문: https://openai.github.io/openai-agents-python/ref/tool/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Tools`

<a id="agents.tool"></a>

### `MCPToolApprovalFunction` {#agents.tool.MCPToolApprovalFunction}

`module-attribute`

```python
MCPToolApprovalFunction = Callable[[MCPToolApprovalRequest], MaybeAwaitable[MCPToolApprovalFunctionResult]]
```

도구 호출을 승인하거나 거부하는 함수입니다.

### `ShellApprovalFunction` {#agents.tool.ShellApprovalFunction}

`module-attribute`

```python
ShellApprovalFunction = Callable[[RunContextWrapper[Any], 'ShellActionRequest', str], MaybeAwaitable[bool]]
```

셸 작업에 승인이 필요한지 결정하는 함수입니다. (run_context, action, call_id)를 받아 승인이 필요한지 여부를 반환합니다.

### `ShellOnApprovalFunction` {#agents.tool.ShellOnApprovalFunction}

`module-attribute`

```python
ShellOnApprovalFunction = Callable[[RunContextWrapper[Any], 'ToolApprovalItem'], MaybeAwaitable[ShellOnApprovalFunctionResult]]
```

승인이 필요할 때 셸 도구 호출을 자동으로 승인하거나 거부하는 함수입니다. (run_context, approval_item)을 받아 승인 결정을 반환합니다.

### `ApplyPatchApprovalFunction` {#agents.tool.ApplyPatchApprovalFunction}

`module-attribute`

```python
ApplyPatchApprovalFunction = Callable[[RunContextWrapper[Any], ApplyPatchOperation, str], MaybeAwaitable[bool]]
```

apply_patch 작업에 승인이 필요한지 결정하는 함수입니다. (run_context, operation, call_id)를 받아 승인이 필요한지 여부를 반환합니다.

### `ApplyPatchOnApprovalFunction` {#agents.tool.ApplyPatchOnApprovalFunction}

`module-attribute`

```python
ApplyPatchOnApprovalFunction = Callable[[RunContextWrapper[Any], 'ToolApprovalItem'], MaybeAwaitable[ApplyPatchOnApprovalFunctionResult]]
```

승인이 필요할 때 apply_patch 도구 호출을 자동으로 승인하거나 거부하는 함수입니다. (run_context, approval_item)을 받아 승인 결정을 반환합니다.

### `CustomToolOnApprovalFunction` {#agents.tool.CustomToolOnApprovalFunction}

`module-attribute`

```python
CustomToolOnApprovalFunction = Callable[[RunContextWrapper[Any], 'ToolApprovalItem'], MaybeAwaitable[CustomToolOnApprovalFunctionResult]]
```

승인이 필요할 때 사용자 정의 도구 호출을 자동으로 승인하거나 거부하는 함수입니다. (run_context, approval_item)을 받아 승인 결정을 반환합니다.

### `LocalShellExecutor` {#agents.tool.LocalShellExecutor}

`module-attribute`

```python
LocalShellExecutor = Callable[[LocalShellCommandRequest], MaybeAwaitable[str]]
```

셸에서 명령을 실행하는 함수입니다.

### `ShellToolContainerSkill` {#agents.tool.ShellToolContainerSkill}

`module-attribute`

```python
ShellToolContainerSkill = ShellToolSkillReference | ShellToolInlineSkill
```

컨테이너 스킬 구성입니다.

### `ShellToolContainerNetworkPolicy` {#agents.tool.ShellToolContainerNetworkPolicy}

`module-attribute`

```python
ShellToolContainerNetworkPolicy = ShellToolContainerNetworkPolicyAllowlist | ShellToolContainerNetworkPolicyDisabled
```

호스티드 셸 컨테이너의 네트워크 정책 구성입니다.

### `ShellToolHostedEnvironment` {#agents.tool.ShellToolHostedEnvironment}

`module-attribute`

```python
ShellToolHostedEnvironment = ShellToolContainerAutoEnvironment | ShellToolContainerReferenceEnvironment
```

호스티드 셸 환경의 변형입니다.

### `ShellToolEnvironment` {#agents.tool.ShellToolEnvironment}

`module-attribute`

```python
ShellToolEnvironment = ShellToolLocalEnvironment | ShellToolHostedEnvironment
```

지원되는 모든 셸 환경입니다.

### `ShellExecutor` {#agents.tool.ShellExecutor}

`module-attribute`

```python
ShellExecutor = Callable[[ShellCommandRequest], MaybeAwaitable[str | ShellResult]]
```

셸 명령 시퀀스를 실행하고 텍스트 또는 구조화된 출력을 반환합니다.

### `Tool` {#agents.tool.Tool}

`module-attribute`

```python
Tool = FunctionTool | FileSearchTool | WebSearchTool | ComputerTool[Any] | HostedMCPTool | CustomTool | ShellTool | ApplyPatchTool | LocalShellTool | ImageGenerationTool | CodeInterpreterTool | ToolSearchTool | ProgrammaticToolCallingTool
```

에이전트에서 사용할 수 있는 도구입니다.

### `FunctionToolCustomDataContext` {#agents.tool.FunctionToolCustomDataContext}

`dataclass`

함수 도구의 사용자 정의 데이터 추출기에 전달되는 컨텍스트입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L143-L157)

#### `tool_context` {#agents.tool.FunctionToolCustomDataContext.tool_context}

`instance-attribute`

```python
tool_context: ToolContext[Any]
```

도구 호출 컨텍스트입니다.

#### `tool` {#agents.tool.FunctionToolCustomDataContext.tool}

`instance-attribute`

```python
tool: FunctionTool
```

호출된 함수 도구입니다.

#### `output` {#agents.tool.FunctionToolCustomDataContext.output}

`instance-attribute`

```python
output: Any
```

모델이 볼 수 있는 도구 출력입니다.

#### `raw_item` {#agents.tool.FunctionToolCustomDataContext.raw_item}

`instance-attribute`

```python
raw_item: Mapping[str, Any]
```

모델에 다시 전달될 원시 도구 출력 항목입니다.

### `CustomToolCustomDataContext` {#agents.tool.CustomToolCustomDataContext}

`dataclass`

사용자 정의 도구의 사용자 정의 데이터 추출기에 전달되는 컨텍스트입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L160-L177)

#### `tool_context` {#agents.tool.CustomToolCustomDataContext.tool_context}

`instance-attribute`

```python
tool_context: ToolContext[Any]
```

도구 호출 컨텍스트입니다.

#### `tool` {#agents.tool.CustomToolCustomDataContext.tool}

`instance-attribute`

```python
tool: CustomTool
```

호출된 사용자 정의 도구입니다.

#### `input` {#agents.tool.CustomToolCustomDataContext.input}

`instance-attribute`

```python
input: str
```

모델이 제공한 원시 사용자 정의 도구 입력입니다.

#### `output` {#agents.tool.CustomToolCustomDataContext.output}

`instance-attribute`

```python
output: str
```

모델이 볼 수 있는 사용자 정의 도구 출력입니다.

#### `raw_item` {#agents.tool.CustomToolCustomDataContext.raw_item}

`instance-attribute`

```python
raw_item: Mapping[str, Any]
```

모델에 다시 전달될 원시 사용자 정의 도구 출력 항목입니다.

### `ComputerToolCustomDataContext` {#agents.tool.ComputerToolCustomDataContext}

`dataclass`

컴퓨터 도구의 사용자 정의 데이터 추출기에 전달되는 컨텍스트입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L180-L197)

#### `run_context` {#agents.tool.ComputerToolCustomDataContext.run_context}

`instance-attribute`

```python
run_context: RunContextWrapper[Any]
```

현재 실행 컨텍스트입니다.

#### `tool` {#agents.tool.ComputerToolCustomDataContext.tool}

`instance-attribute`

```python
tool: ComputerTool[Any]
```

호출된 컴퓨터 도구입니다.

#### `tool_call` {#agents.tool.ComputerToolCustomDataContext.tool_call}

`instance-attribute`

```python
tool_call: ResponseComputerToolCall
```

모델이 생성한 컴퓨터 도구 호출입니다.

#### `output` {#agents.tool.ComputerToolCustomDataContext.output}

`instance-attribute`

```python
output: str
```

모델에 반환된 스크린샷 데이터 URL입니다.

#### `raw_item` {#agents.tool.ComputerToolCustomDataContext.raw_item}

`instance-attribute`

```python
raw_item: Any
```

모델에 다시 전달될 원시 컴퓨터 호출 출력 항목입니다.

### `ApplyPatchToolCustomDataContext` {#agents.tool.ApplyPatchToolCustomDataContext}

`dataclass`

apply-patch의 사용자 정의 데이터 추출기에 전달되는 컨텍스트입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L200-L220)

#### `run_context` {#agents.tool.ApplyPatchToolCustomDataContext.run_context}

`instance-attribute`

```python
run_context: RunContextWrapper[Any]
```

현재 실행 컨텍스트입니다.

#### `tool` {#agents.tool.ApplyPatchToolCustomDataContext.tool}

`instance-attribute`

```python
tool: ApplyPatchTool
```

호출된 apply_patch 도구입니다.

#### `operations` {#agents.tool.ApplyPatchToolCustomDataContext.operations}

`instance-attribute`

```python
operations: list[ApplyPatchOperation]
```

모델이 요청한 패치 작업입니다.

#### `output` {#agents.tool.ApplyPatchToolCustomDataContext.output}

`instance-attribute`

```python
output: str
```

모델이 볼 수 있는 apply_patch 출력입니다.

#### `status` {#agents.tool.ApplyPatchToolCustomDataContext.status}

`instance-attribute`

```python
status: Literal['completed', 'failed']
```

직렬화된 apply_patch 출력 상태입니다.

#### `raw_item` {#agents.tool.ApplyPatchToolCustomDataContext.raw_item}

`instance-attribute`

```python
raw_item: Mapping[str, Any]
```

모델에 다시 전달될 원시 apply_patch 출력 항목입니다.

### `ToolOutputText` {#agents.tool.ToolOutputText}

기반 클래스: `BaseModel`

모델에 텍스트로 전송해야 하는 도구 출력을 나타냅니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L251-L255)

### `ToolOutputTextDict` {#agents.tool.ToolOutputTextDict}

기반 클래스: `TypedDict`

텍스트 도구 출력의 TypedDict 변형입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L258-L262)

### `ToolOutputImage` {#agents.tool.ToolOutputImage}

기반 클래스: `BaseModel`

모델에 이미지로 전송해야 하는 도구 출력을 나타냅니다.

`image_url`(URL 또는 데이터 URL)이나 이전에 업로드한 콘텐츠의 `file_id` 중 하나를 제공할 수 있습니다. 선택적 `detail`로 비전 세부 수준을 제어할 수 있습니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L265-L282)

#### `check_at_least_one_required_field` {#agents.tool.ToolOutputImage.check_at_least_one_required_field}

```python
check_at_least_one_required_field() -> ToolOutputImage
```

image_url 또는 file_id 중 하나 이상이 제공되었는지 검증합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L277-L282)

### `ToolOutputImageDict` {#agents.tool.ToolOutputImageDict}

기반 클래스: `TypedDict`

이미지 도구 출력의 TypedDict 변형입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L285-L291)

### `ToolOutputFileContent` {#agents.tool.ToolOutputFileContent}

기반 클래스: `BaseModel`

모델에 파일로 전송해야 하는 도구 출력을 나타냅니다.

`file_data`(base64), `file_url`, `file_id` 중 하나를 제공하세요. `file_data`를 사용할 때는 파일 이름을 알려 주기 위해 선택적으로 `filename`을 제공할 수도 있습니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L294-L312)

#### `check_at_least_one_required_field` {#agents.tool.ToolOutputFileContent.check_at_least_one_required_field}

```python
check_at_least_one_required_field() -> ToolOutputFileContent
```

file_data, file_url, file_id 중 하나 이상이 제공되었는지 검증합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L307-L312)

### `ToolOutputFileContentDict` {#agents.tool.ToolOutputFileContentDict}

기반 클래스: `TypedDict`

파일 콘텐츠 도구 출력의 TypedDict 변형입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L315-L322)

### `ToolOriginType` {#agents.tool.ToolOriginType}

기반 클래스: `str`, `Enum`

함수 도구 기반 실행 항목의 런타임 출처를 열거합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L331-L336)

### `ToolOrigin` {#agents.tool.ToolOrigin}

`dataclass`

함수 도구 기반 항목이 어디에서 왔는지 설명하는 직렬화 가능한 메타데이터입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L339-L383)

#### `to_json_dict` {#agents.tool.ToolOrigin.to_json_dict}

```python
to_json_dict() -> dict[str, str]
```

메타데이터를 JSON 호환 딕셔너리로 변환합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L348-L357)

#### `from_json_dict` {#agents.tool.ToolOrigin.from_json_dict}

`classmethod`

```python
from_json_dict(data: Any) -> ToolOrigin | None
```

JSON 호환 데이터에서 도구 출처 메타데이터를 역직렬화합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L359-L383)

### `ComputerCreate` {#agents.tool.ComputerCreate}

기반 클래스: `Protocol[ComputerT_co]`

현재 실행 컨텍스트에 대한 컴퓨터를 초기화합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L392-L395)

### `ComputerDispose` {#agents.tool.ComputerDispose}

기반 클래스: `Protocol[ComputerT_contra]`

실행 컨텍스트에 대해 초기화된 컴퓨터를 정리합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L398-L406)

### `ComputerProvider` {#agents.tool.ComputerProvider}

`dataclass`

기반 클래스: `Generic[ComputerT]`

실행별 컴퓨터 수명 주기 관리를 위한 생성/폐기 훅을 구성합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L409-L414)

### `FunctionToolResult` {#agents.tool.FunctionToolResult}

`dataclass`

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L420-L438)

#### `tool` {#agents.tool.FunctionToolResult.tool}

`instance-attribute`

```python
tool: FunctionTool
```

실행된 도구입니다.

#### `output` {#agents.tool.FunctionToolResult.output}

`instance-attribute`

```python
output: Any
```

도구의 출력입니다.

#### `run_item` {#agents.tool.FunctionToolResult.run_item}

`instance-attribute`

```python
run_item: RunItem | None
```

도구 호출의 결과로 생성된 실행 항목입니다.

도구 실행이 중단되어 아직 출력 항목을 내보내지 않아야 하는 경우 None일 수 있습니다.

#### `interruptions` {#agents.tool.FunctionToolResult.interruptions}

`class-attribute` `instance-attribute`

```python
interruptions: list[ToolApprovalItem] = field(default_factory=list)
```

중첩된 에이전트 실행의 인터럽션입니다(도구로서의 에이전트용).

#### `agent_run_result` {#agents.tool.FunctionToolResult.agent_run_result}

`class-attribute` `instance-attribute`

```python
agent_run_result: Any = None
```

중첩된 에이전트 실행 결과입니다(도구로서의 에이전트용).

### `FunctionTool` {#agents.tool.FunctionTool}

`dataclass`

함수를 감싸는 도구입니다. 대부분의 경우 Python 함수를 쉽게 감쌀 수 있게 해 주는 `function_tool` 헬퍼를 사용하여 FunctionTool을 만들어야 합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L486-L692)

#### `name` {#agents.tool.FunctionTool.name}

`instance-attribute`

```python
name: str
```

LLM에 표시되는 도구의 이름입니다. 일반적으로 함수의 이름입니다.

#### `description` {#agents.tool.FunctionTool.description}

`instance-attribute`

```python
description: str
```

LLM에 표시되는 도구에 대한 설명입니다.

#### `params_json_schema` {#agents.tool.FunctionTool.params_json_schema}

`instance-attribute`

```python
params_json_schema: dict[str, Any]
```

도구 매개변수의 JSON 스키마입니다.

#### `on_invoke_tool` {#agents.tool.FunctionTool.on_invoke_tool}

`instance-attribute`

```python
on_invoke_tool: Callable[[ToolContext[Any], str], Awaitable[Any]]
```

주어진 컨텍스트와 매개변수로 도구를 호출하는 함수입니다. 전달되는 매개변수는 다음과 같습니다.

1. 도구 실행 컨텍스트
2. JSON 문자열 형태의 LLM 인수

구조화된 도구 출력 타입(예: ToolOutputText, ToolOutputImage, ToolOutputFileContent) 중 하나, 도구 출력의 문자열 표현, 이들의 리스트, 또는 `str()`을 호출할 수 있는 무언가를 반환해야 합니다. 오류가 발생한 경우 예외를 발생시키거나(실행이 실패함) 문자열 오류 메시지를 반환할 수 있습니다(LLM으로 다시 전송됨).

#### `strict_json_schema` {#agents.tool.FunctionTool.strict_json_schema}

`class-attribute` `instance-attribute`

```python
strict_json_schema: bool = True
```

JSON 스키마가 strict 모드인지 여부입니다. 올바른 JSON 입력이 나올 가능성을 높이므로 True로 설정할 것을 **강력히** 권장합니다.

#### `is_enabled` {#agents.tool.FunctionTool.is_enabled}

`class-attribute` `instance-attribute`

```python
is_enabled: bool | Callable[[RunContextWrapper[Any], AgentBase], MaybeAwaitable[bool]] = True
```

도구의 활성화 여부입니다. 불리언이거나, 실행 컨텍스트와 에이전트를 받아 도구의 활성화 여부를 반환하는 콜러블입니다. 이를 사용하여 컨텍스트나 상태에 따라 도구를 동적으로 활성화하거나 비활성화할 수 있습니다.

#### `tool_input_guardrails` {#agents.tool.FunctionTool.tool_input_guardrails}

`class-attribute` `instance-attribute`

```python
tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None
```

이 도구를 호출하기 전에 실행할 입력 가드레일의 선택적 리스트입니다.

#### `tool_output_guardrails` {#agents.tool.FunctionTool.tool_output_guardrails}

`class-attribute` `instance-attribute`

```python
tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None
```

이 도구를 호출한 후에 실행할 출력 가드레일의 선택적 리스트입니다.

#### `needs_approval` {#agents.tool.FunctionTool.needs_approval}

`class-attribute` `instance-attribute`

```python
needs_approval: bool | Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]] = False
```

도구 실행 전에 승인이 필요한지 여부입니다. True이면 실행이 중단되며, 계속하기 전에 RunState.approve()로 도구 호출을 승인하거나 RunState.reject()로 거부해야 합니다. 불리언(항상 승인이 필요하거나 전혀 필요하지 않음)이거나, (run_context, tool_parameters, call_id)를 받아 해당 호출에 승인이 필요한지 여부를 반환하는 함수일 수 있습니다. 데코레이터를 적용한 Python 도구의 경우, 콜러블 정책은 검증이 값, 타입, 딕셔너리 순서를 유지할 때만 파싱된 원시 인수를 받습니다. 기본값, 변환 또는 검사할 수 없는 인수에는 수동 승인이 필요합니다. 애플리케이션 모델, 사용자 정의 검증기, 사용자 정의 기본값 팩토리는 검증이 실행되기 전에 수동 승인이 필요합니다. 유효하지 않은 인수에도 수동 승인이 필요합니다. 검증 오류는 승인 후에만 도구 본문을 호출하지 않고 도구의 실패 정책을 따릅니다.

#### `timeout_seconds` {#agents.tool.FunctionTool.timeout_seconds}

`class-attribute` `instance-attribute`

```python
timeout_seconds: float | None = None
```

각 도구 호출의 선택적 타임아웃(초)입니다.

#### `timeout_behavior` {#agents.tool.FunctionTool.timeout_behavior}

`class-attribute` `instance-attribute`

```python
timeout_behavior: ToolTimeoutBehavior = 'error_as_result'
```

타임아웃 이벤트를 처리하는 방법입니다.

- "error_as_result": 모델이 볼 수 있는 타임아웃 오류 문자열을 반환합니다.
- "raise_exception": ToolTimeoutError를 발생시키고 실행을 실패로 처리합니다.

#### `timeout_error_function` {#agents.tool.FunctionTool.timeout_error_function}

`class-attribute` `instance-attribute`

```python
timeout_error_function: ToolErrorFunction | None = None
```

timeout_behavior가 "error_as_result"일 때 사용하는 타임아웃 오류의 선택적 포매터입니다.

#### `defer_loading` {#agents.tool.FunctionTool.defer_loading}

`class-attribute` `instance-attribute`

```python
defer_loading: bool = False
```

도구 검색이 이 도구 정의를 불러올 때까지 Responses API가 이를 숨겨야 하는지 여부입니다.

#### `custom_data_extractor` {#agents.tool.FunctionTool.custom_data_extractor}

`class-attribute` `instance-attribute`

```python
custom_data_extractor: FunctionToolCustomDataExtractor | None = field(default=None, kw_only=True)
```

도구 출력 항목에 SDK 전용 사용자 정의 데이터를 첨부하는 선택적 콜백입니다.

#### `allowed_callers` {#agents.tool.FunctionTool.allowed_callers}

`class-attribute` `instance-attribute`

```python
allowed_callers: list[ToolCaller] | None = field(default=None, kw_only=True)
```

OpenAI Responses 모델에서 이 도구를 호출할 수 있는 호출자입니다.

#### `output_json_schema` {#agents.tool.FunctionTool.output_json_schema}

`class-attribute` `instance-attribute`

```python
output_json_schema: dict[str, Any] | None = field(default=None, kw_only=True)
```

프로그래밍 방식 호출자를 위해 이 도구의 출력을 설명하는 선택적 JSON 스키마입니다.

#### `mcp_annotations` {#agents.tool.FunctionTool.mcp_annotations}

`property`

```python
mcp_annotations: ToolAnnotations | None
```

이 도구가 변환될 때 캡처된 MCP 어노테이션의 사본을 반환합니다.

MCP 도구가 아니거나 어노테이션이 없는 MCP 도구인 경우 None을 반환합니다. 값은 설치된 MCP SDK의 ToolAnnotations 타입과 어트리뷰트 이름을 사용합니다. 생략된 힌트는 생략된 상태로 남습니다. 호출자는 이를 해석할 때 MCP 기본값을 적용해야 합니다.

이는 서버가 제공한 힌트이며, 부수 효과, 성공적인 실행 또는 안전한 재시도에 대한 증거가 아닙니다. 신뢰에 대한 결정은 애플리케이션의 몫입니다. 이 런타임 메타데이터는 도구 출처 직렬화에 포함되지 않습니다.

#### `qualified_name` {#agents.tool.FunctionTool.qualified_name}

`property`

```python
qualified_name: str
```

이 함수 도구를 식별하는 데 사용되는 공개 정규화된 이름을 반환합니다.

### `FileSearchTool` {#agents.tool.FileSearchTool}

`dataclass`

LLM이 벡터 스토어를 검색할 수 있게 하는 호스티드 도구입니다. 현재 Responses API를 사용하는 OpenAI 모델에서만 지원됩니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L856-L881)

#### `vector_store_ids` {#agents.tool.FileSearchTool.vector_store_ids}

`instance-attribute`

```python
vector_store_ids: list[str]
```

검색할 벡터 스토어의 ID입니다.

#### `max_num_results` {#agents.tool.FileSearchTool.max_num_results}

`class-attribute` `instance-attribute`

```python
max_num_results: int | None = None
```

반환할 최대 결과 수로, 1에서 50까지입니다. None 또는 0이면 제공자 기본값을 사용합니다.

#### `include_search_results` {#agents.tool.FileSearchTool.include_search_results}

`class-attribute` `instance-attribute`

```python
include_search_results: bool = False
```

LLM이 생성하는 출력에 검색 결과를 포함할지 여부입니다.

#### `ranking_options` {#agents.tool.FileSearchTool.ranking_options}

`class-attribute` `instance-attribute`

```python
ranking_options: RankingOptions | None = None
```

검색의 순위 지정 옵션입니다.

#### `filters` {#agents.tool.FileSearchTool.filters}

`class-attribute` `instance-attribute`

```python
filters: Filters | None = None
```

파일 어트리뷰트에 따라 적용할 필터입니다.

### `WebSearchToolImageSettings` {#agents.tool.WebSearchToolImageSettings}

기반 클래스: `TypedDict`

`search_content_types`에 `"image"`가 포함될 때 적용되는 `WebSearchTool`의 이미지 결과 설정입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L884-L891)

#### `max_results` {#agents.tool.WebSearchToolImageSettings.max_results}

`instance-attribute`

```python
max_results: int
```

반환할 이미지 결과의 개수입니다.

#### `caption` {#agents.tool.WebSearchToolImageSettings.caption}

`instance-attribute`

```python
caption: bool
```

사용 가능한 경우 각 이미지에 짧은 캡션을 포함할지 여부입니다.

### `WebSearchTool` {#agents.tool.WebSearchTool}

`dataclass`

LLM이 웹을 검색할 수 있게 하는 호스티드 도구입니다. 현재 Responses API를 사용하는 OpenAI 모델에서만 지원됩니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L894-L946)

#### `user_location` {#agents.tool.WebSearchTool.user_location}

`class-attribute` `instance-attribute`

```python
user_location: UserLocation | None = None
```

검색을 위한 선택적 위치입니다. 결과를 특정 위치와 관련되도록 사용자 정의할 수 있습니다.

#### `filters` {#agents.tool.WebSearchTool.filters}

`class-attribute` `instance-attribute`

```python
filters: WebSearchToolFilters | None = None
```

파일 어트리뷰트에 따라 적용할 필터입니다.

#### `search_context_size` {#agents.tool.WebSearchTool.search_context_size}

`class-attribute` `instance-attribute`

```python
search_context_size: Literal['low', 'medium', 'high'] = 'medium'
```

검색에 사용할 컨텍스트의 양입니다.

#### `external_web_access` {#agents.tool.WebSearchTool.external_web_access}

`class-attribute` `instance-attribute`

```python
external_web_access: bool | None = None
```

웹 검색 도구가 실시간 인터넷 콘텐츠를 가져올 수 있는지 여부입니다.

생략하면 API 기본값이 사용됩니다. 지원되는 경우 캐시되거나 인덱싱된 콘텐츠만 요청하려면 `False`로 설정하세요.

#### `search_content_types` {#agents.tool.WebSearchTool.search_content_types}

`class-attribute` `instance-attribute`

```python
search_content_types: list[Literal['text', 'image']] | None = None
```

검색이 반환할 수 있는 결과의 종류입니다.

생략하면 API 기본값(텍스트만)이 사용됩니다. 이미지 결과를 받으려면 `"image"`를 포함하세요. 이러한 결과를 사용자 정의하려면 `image_settings`를 사용하세요.

#### `image_settings` {#agents.tool.WebSearchTool.image_settings}

`class-attribute` `instance-attribute`

```python
image_settings: WebSearchToolImageSettings | None = None
```

`search_content_types`에 `"image"`가 포함될 때의 이미지 결과 설정입니다.

### `ComputerTool` {#agents.tool.ComputerTool}

`dataclass`

기반 클래스: `Generic[ComputerT]`

Responses API 컴퓨터 도구를 통해 노출되는 로컬 컴퓨터 하네스입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L949-L983)

#### `computer` {#agents.tool.ComputerTool.computer}

`instance-attribute`

```python
computer: ComputerT | ComputerCreate[ComputerT] | ComputerProvider[ComputerT]
```

컴퓨터 구현 또는 실행마다 컴퓨터를 생성하는 팩토리입니다.

#### `on_safety_check` {#agents.tool.ComputerTool.on_safety_check}

`class-attribute` `instance-attribute`

```python
on_safety_check: Callable[[ComputerToolSafetyCheckData], MaybeAwaitable[bool]] | None = None
```

컴퓨터 작업이 실행되기 전에 보류 중인 각 안전 검사에 대해 호출되는 선택적 콜백입니다.

검사를 확인하려면 True를, 실행 전에 UserError를 발생시키려면 False를 반환하세요. 생략하면 보류 중인 검사는 확인되지 않은 상태로 남고 경고와 함께 실행이 계속됩니다. 콜백은 모든 작업이 아니라 모델이 보류 중인 검사를 보고할 때만 실행됩니다.

#### `custom_data_extractor` {#agents.tool.ComputerTool.custom_data_extractor}

`class-attribute` `instance-attribute`

```python
custom_data_extractor: ComputerToolCustomDataExtractor | None = field(default=None, kw_only=True)
```

도구 출력 항목에 SDK 전용 사용자 정의 데이터를 첨부하는 선택적 콜백입니다.

### `ComputerToolSafetyCheckData` {#agents.tool.ComputerToolSafetyCheckData}

`dataclass`

컴퓨터 도구 안전 검사에 대한 정보입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1214-L1228)

#### `ctx_wrapper` {#agents.tool.ComputerToolSafetyCheckData.ctx_wrapper}

`instance-attribute`

```python
ctx_wrapper: RunContextWrapper[Any]
```

실행 컨텍스트입니다.

#### `agent` {#agents.tool.ComputerToolSafetyCheckData.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

컴퓨터 작업을 수행하는 에이전트입니다.

#### `tool_call` {#agents.tool.ComputerToolSafetyCheckData.tool_call}

`instance-attribute`

```python
tool_call: ResponseComputerToolCall
```

컴퓨터 도구 호출입니다.

#### `safety_check` {#agents.tool.ComputerToolSafetyCheckData.safety_check}

`instance-attribute`

```python
safety_check: PendingSafetyCheck
```

확인할 보류 중인 안전 검사입니다.

### `MCPToolApprovalRequest` {#agents.tool.MCPToolApprovalRequest}

`dataclass`

도구 호출을 승인해 달라는 요청입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1231-L1239)

#### `ctx_wrapper` {#agents.tool.MCPToolApprovalRequest.ctx_wrapper}

`instance-attribute`

```python
ctx_wrapper: RunContextWrapper[Any]
```

실행 컨텍스트입니다.

#### `data` {#agents.tool.MCPToolApprovalRequest.data}

`instance-attribute`

```python
data: McpApprovalRequest
```

MCP 도구 승인 요청의 데이터입니다.

### `MCPToolApprovalFunctionResult` {#agents.tool.MCPToolApprovalFunctionResult}

기반 클래스: `TypedDict`

MCP 도구 승인 함수의 결과입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1242-L1249)

#### `approve` {#agents.tool.MCPToolApprovalFunctionResult.approve}

`instance-attribute`

```python
approve: bool
```

도구 호출을 승인할지 여부입니다.

#### `reason` {#agents.tool.MCPToolApprovalFunctionResult.reason}

`instance-attribute`

```python
reason: NotRequired[str]
```

거부한 경우의 선택적 이유입니다.

### `ShellOnApprovalFunctionResult` {#agents.tool.ShellOnApprovalFunctionResult}

기반 클래스: `TypedDict`

셸 도구 on_approval 콜백의 결과입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1266-L1273)

#### `approve` {#agents.tool.ShellOnApprovalFunctionResult.approve}

`instance-attribute`

```python
approve: bool
```

도구 호출을 승인할지 여부입니다.

#### `reason` {#agents.tool.ShellOnApprovalFunctionResult.reason}

`instance-attribute`

```python
reason: NotRequired[str]
```

거부한 경우의 선택적 이유입니다.

### `ApplyPatchOnApprovalFunctionResult` {#agents.tool.ApplyPatchOnApprovalFunctionResult}

기반 클래스: `TypedDict`

apply_patch 도구 on_approval 콜백의 결과입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1292-L1299)

#### `approve` {#agents.tool.ApplyPatchOnApprovalFunctionResult.approve}

`instance-attribute`

```python
approve: bool
```

도구 호출을 승인할지 여부입니다.

#### `reason` {#agents.tool.ApplyPatchOnApprovalFunctionResult.reason}

`instance-attribute`

```python
reason: NotRequired[str]
```

거부한 경우의 선택적 이유입니다.

### `CustomToolOnApprovalFunctionResult` {#agents.tool.CustomToolOnApprovalFunctionResult}

기반 클래스: `TypedDict`

사용자 정의 도구 on_approval 콜백의 결과입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1310-L1317)

#### `approve` {#agents.tool.CustomToolOnApprovalFunctionResult.approve}

`instance-attribute`

```python
approve: bool
```

도구 호출을 승인할지 여부입니다.

#### `reason` {#agents.tool.CustomToolOnApprovalFunctionResult.reason}

`instance-attribute`

```python
reason: NotRequired[str]
```

거부한 경우의 선택적 이유입니다.

### `HostedMCPTool` {#agents.tool.HostedMCPTool}

`dataclass`

LLM이 원격 MCP 서버를 사용할 수 있게 하는 도구입니다. LLM은 코드로 왕복하지 않고도 도구를 자동으로 나열하고 호출합니다. stdio를 통해 로컬에서, VPC 또는 공개적으로 접근할 수 없는 다른 환경에서 MCP 서버를 실행하려는 경우, 또는 단순히 도구 호출을 로컬에서 실행하는 것을 선호하는 경우에는 대신 `agents.mcp`의 서버를 사용하고 에이전트에 `Agent(mcp_servers=[...])`를 전달할 수 있습니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1328-L1356)

#### `tool_config` {#agents.tool.HostedMCPTool.tool_config}

`instance-attribute`

```python
tool_config: Mcp
```

서버 URL과 기타 설정을 포함하는 MCP 도구 구성입니다.

#### `on_approval_request` {#agents.tool.HostedMCPTool.on_approval_request}

`class-attribute` `instance-attribute`

```python
on_approval_request: MCPToolApprovalFunction | None = None
```

MCP 도구에 대한 승인이 요청되면 호출되는 선택적 함수입니다. 제공하지 않으면 입력에 승인/거부를 직접 추가하고 `Runner.run(...)`을 다시 호출해야 합니다.

### `CodeInterpreterTool` {#agents.tool.CodeInterpreterTool}

`dataclass`

LLM이 샌드박스 환경에서 코드를 실행할 수 있게 하는 도구입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1359-L1378)

#### `tool_config` {#agents.tool.CodeInterpreterTool.tool_config}

`instance-attribute`

```python
tool_config: CodeInterpreter
```

컨테이너와 기타 설정을 포함하는 도구 구성입니다.

### `ImageGenerationToolConfig` {#agents.tool.ImageGenerationToolConfig}

기반 클래스: `TypedDict`

현재 모델과 품질 옵션을 포함한 Responses 이미지 생성 설정입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1381-L1395)

### `ImageGenerationTool` {#agents.tool.ImageGenerationTool}

LLM이 이미지를 생성할 수 있게 하는 도구입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1424-L1449)

#### `tool_config` {#agents.tool.ImageGenerationTool.tool_config}

`instance-attribute`

```python
tool_config: ImageGenerationToolConfig
```

`type="image_generation"`을 포함한 Responses API 이미지 생성 설정입니다.

`ImageGenerationToolConfig`, OpenAI SDK의 타입이 지정된 구성, 또는 알려진 이미지 옵션을 담은 인라인 딕셔너리를 받습니다. 재사용 가능한 구성에 어노테이션을 달려면 `ImageGenerationToolConfig`를 사용하세요. 읽기와 인덱스를 통한 변경에는 이 확장된 타입이 사용됩니다. 예를 들어 `model="gpt-image-2.5-sunburst"` 또는 `model="gpt-image-2.5-flare"`를 `quality="xhigh"` 또는 `quality="max"`와 함께 설정하세요. 설정은 변경 없이 전달되며, 모델별 지원 여부는 API가 검증합니다.

### `LocalShellCommandRequest` {#agents.tool.LocalShellCommandRequest}

`dataclass`

셸에서 명령을 실행해 달라는 요청입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1452-L1460)

#### `ctx_wrapper` {#agents.tool.LocalShellCommandRequest.ctx_wrapper}

`instance-attribute`

```python
ctx_wrapper: RunContextWrapper[Any]
```

실행 컨텍스트입니다.

#### `data` {#agents.tool.LocalShellCommandRequest.data}

`instance-attribute`

```python
data: LocalShellCall
```

로컬 셸 도구 호출의 데이터입니다.

### `LocalShellTool` {#agents.tool.LocalShellTool}

`dataclass`

LLM이 셸에서 명령을 실행할 수 있게 하는 도구입니다.

자세한 내용은 다음을 참고하세요: https://platform.openai.com/docs/guides/tools-local-shell

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1467-L1480)

#### `executor` {#agents.tool.LocalShellTool.executor}

`instance-attribute`

```python
executor: LocalShellExecutor
```

셸에서 명령을 실행하는 함수입니다.

### `ShellToolLocalSkill` {#agents.tool.ShellToolLocalSkill}

기반 클래스: `TypedDict`

로컬 셸 환경의 스킬 메타데이터입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1483-L1488)

### `ShellToolSkillReference` {#agents.tool.ShellToolSkillReference}

기반 클래스: `TypedDict`

호스티드 셸 스킬에 대한 참조입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1491-L1496)

### `ShellToolInlineSkillSource` {#agents.tool.ShellToolInlineSkillSource}

기반 클래스: `TypedDict`

인라인 스킬 소스 페이로드입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1499-L1504)

### `ShellToolInlineSkill` {#agents.tool.ShellToolInlineSkill}

기반 클래스: `TypedDict`

인라인 호스티드 셸 스킬 번들입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1507-L1513)

### `ShellToolContainerNetworkPolicyDomainSecret` {#agents.tool.ShellToolContainerNetworkPolicyDomainSecret}

기반 클래스: `TypedDict`

허용 목록 모드에서 단일 도메인에 바인딩된 시크릿입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1520-L1525)

### `ShellToolContainerNetworkPolicyAllowlist` {#agents.tool.ShellToolContainerNetworkPolicyAllowlist}

기반 클래스: `TypedDict`

호스티드 컨테이너의 허용 목록 네트워크 정책입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1528-L1533)

### `ShellToolContainerNetworkPolicyDisabled` {#agents.tool.ShellToolContainerNetworkPolicyDisabled}

기반 클래스: `TypedDict`

호스티드 컨테이너의 비활성화된 네트워크 정책입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1536-L1539)

### `ShellToolLocalEnvironment` {#agents.tool.ShellToolLocalEnvironment}

기반 클래스: `TypedDict`

로컬 셸 실행 환경입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1548-L1552)

### `ShellToolContainerAutoEnvironment` {#agents.tool.ShellToolContainerAutoEnvironment}

기반 클래스: `TypedDict`

자동으로 프로비저닝되는 호스티드 컨테이너 환경입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1555-L1562)

### `ShellToolContainerReferenceEnvironment` {#agents.tool.ShellToolContainerReferenceEnvironment}

기반 클래스: `TypedDict`

기존 호스티드 컨테이너에 대한 참조입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1565-L1569)

### `ShellCallOutcome` {#agents.tool.ShellCallOutcome}

`dataclass`

셸 명령의 종료 상태를 설명합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1581-L1586)

### `ShellCommandOutput` {#agents.tool.ShellCommandOutput}

`dataclass`

단일 셸 명령 실행의 구조화된 출력입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1589-L1605)

### `ShellResult` {#agents.tool.ShellResult}

`dataclass`

셸 실행기가 반환하는 결과입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1608-L1614)

### `ShellActionRequest` {#agents.tool.ShellActionRequest}

`dataclass`

차세대 셸 호출의 작업 페이로드입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1617-L1623)

### `ShellCallData` {#agents.tool.ShellCallData}

`dataclass`

셸 실행기에 제공되는 정규화된 셸 호출 데이터입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1626-L1633)

### `ShellCommandRequest` {#agents.tool.ShellCommandRequest}

`dataclass`

최신 셸 호출을 실행해 달라는 요청입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1636-L1641)

### `ShellTool` {#agents.tool.ShellTool}

`dataclass`

차세대 셸 도구입니다. LocalShellTool은 사용 중단되고 이 도구로 대체될 예정입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1663-L1715)

#### `needs_approval` {#agents.tool.ShellTool.needs_approval}

`class-attribute` `instance-attribute`

```python
needs_approval: bool | ShellApprovalFunction = False
```

셸 도구 실행 전에 승인이 필요한지 여부입니다. True이면 실행이 중단되며, 계속하기 전에 RunState.approve()로 도구 호출을 승인하거나 RunState.reject()로 거부해야 합니다. 불리언(항상 승인이 필요하거나 전혀 필요하지 않음)이거나, (run_context, action, call_id)를 받아 해당 호출에 승인이 필요한지 여부를 반환하는 함수일 수 있습니다.

#### `on_approval` {#agents.tool.ShellTool.on_approval}

`class-attribute` `instance-attribute`

```python
on_approval: ShellOnApprovalFunction | None = None
```

승인이 필요할 때 자동으로 승인하거나 거부하는 선택적 핸들러입니다. 제공하면 승인이 필요할 때 즉시 호출됩니다.

#### `environment` {#agents.tool.ShellTool.environment}

`class-attribute` `instance-attribute`

```python
environment: ShellToolEnvironment | None = None
```

셸 명령의 실행 환경입니다.

생략하면 로컬 모드가 사용됩니다.

#### `allowed_callers` {#agents.tool.ShellTool.allowed_callers}

`class-attribute` `instance-attribute`

```python
allowed_callers: list[ToolCaller] | None = field(default=None, kw_only=True)
```

OpenAI Responses 모델에서 이 도구를 호출할 수 있는 호출자입니다.

<a id="agents.tool.ShellTool.__post_init__"></a>

#### `__post_init__`

```python
__post_init__() -> None
```

셸 도구 구성을 검증하고 환경 필드를 정규화합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1689-L1711)

### `ApplyPatchTool` {#agents.tool.ApplyPatchTool}

`dataclass`

호스티드 apply_patch 도구입니다. 모델이 통합 diff를 통해 파일 변경을 요청할 수 있게 합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1718-L1753)

#### `needs_approval` {#agents.tool.ApplyPatchTool.needs_approval}

`class-attribute` `instance-attribute`

```python
needs_approval: bool | ApplyPatchApprovalFunction = False
```

apply_patch 도구 실행 전에 승인이 필요한지 여부입니다. True이면 실행이 중단되며, 계속하기 전에 RunState.approve()로 도구 호출을 승인하거나 RunState.reject()로 거부해야 합니다. 불리언(항상 승인이 필요하거나 전혀 필요하지 않음)이거나, (run_context, operation, call_id)를 받아 해당 호출에 승인이 필요한지 여부를 반환하는 함수일 수 있습니다.

#### `on_approval` {#agents.tool.ApplyPatchTool.on_approval}

`class-attribute` `instance-attribute`

```python
on_approval: ApplyPatchOnApprovalFunction | None = None
```

승인이 필요할 때 자동으로 승인하거나 거부하는 선택적 핸들러입니다. 제공하면 승인이 필요할 때 즉시 호출됩니다.

#### `custom_data_extractor` {#agents.tool.ApplyPatchTool.custom_data_extractor}

`class-attribute` `instance-attribute`

```python
custom_data_extractor: ApplyPatchToolCustomDataExtractor | None = field(default=None, kw_only=True)
```

도구 출력 항목에 SDK 전용 사용자 정의 데이터를 첨부하는 선택적 콜백입니다.

#### `allowed_callers` {#agents.tool.ApplyPatchTool.allowed_callers}

`class-attribute` `instance-attribute`

```python
allowed_callers: list[ToolCaller] | None = field(default=None, kw_only=True)
```

OpenAI Responses 모델에서 이 도구를 호출할 수 있는 호출자입니다.

### `CustomTool` {#agents.tool.CustomTool}

`dataclass`

JSON 인수 대신 하나의 원시 문자열 입력을 사용하는 Responses 사용자 정의 도구입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1756-L1808)

#### `needs_approval` {#agents.tool.CustomTool.needs_approval}

`class-attribute` `instance-attribute`

```python
needs_approval: bool | CustomToolApprovalFunction = False
```

원시 사용자 정의 도구 호출의 실행 전에 승인이 필요한지 여부입니다.

#### `on_approval` {#agents.tool.CustomTool.on_approval}

`class-attribute` `instance-attribute`

```python
on_approval: CustomToolOnApprovalFunction | None = None
```

승인이 필요할 때 자동으로 승인하거나 거부하는 선택적 핸들러입니다.

#### `custom_data_extractor` {#agents.tool.CustomTool.custom_data_extractor}

`class-attribute` `instance-attribute`

```python
custom_data_extractor: CustomToolCustomDataExtractor | None = field(default=None, kw_only=True)
```

도구 출력 항목에 SDK 전용 사용자 정의 데이터를 첨부하는 선택적 콜백입니다.

#### `allowed_callers` {#agents.tool.CustomTool.allowed_callers}

`class-attribute` `instance-attribute`

```python
allowed_callers: list[ToolCaller] | None = field(default=None, kw_only=True)
```

OpenAI Responses 모델에서 이 도구를 호출할 수 있는 호출자입니다.

#### `runtime_needs_approval` {#agents.tool.CustomTool.runtime_needs_approval}

```python
runtime_needs_approval() -> bool | CustomToolApprovalFunction
```

런타임 실행에서 사용하는 콜러블/불리언 승인 설정을 반환합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1798-L1800)

#### `runtime_on_approval` {#agents.tool.CustomTool.runtime_on_approval}

```python
runtime_on_approval() -> CustomToolOnApprovalFunction | None
```

런타임 실행에서 사용하는 승인 콜백을 반환합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1802-L1804)

### `ToolSearchTool` {#agents.tool.ToolSearchTool}

`dataclass`

모델이 네임스페이스별로 지연된 도구를 검색할 수 있게 하는 호스티드 Responses API 도구입니다.

`execution="client"`는 수동 Responses 오케스트레이션에서 지원되지만, 표준 OpenAI Agents 러너는 클라이언트 도구 검색 호출을 자동으로 실행하지 않습니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1811-L1825)

### `ProgrammaticToolCallingTool` {#agents.tool.ProgrammaticToolCallingTool}

`dataclass`

생성된 JavaScript가 다른 도구를 오케스트레이션할 수 있게 하는 호스티드 Responses 도구입니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1828-L1834)

### `with_function_tool_failure_error_handler` {#agents.tool.with_function_tool_failure_error_handler}

```python
with_function_tool_failure_error_handler(
    invoke_tool_impl: Callable[[ToolContext[Any], str], Awaitable[Any]],
    on_handled_error: Callable[[FunctionTool, Exception, str], None],
) -> Callable[[ToolContext[Any], str], Awaitable[Any]]
```

복사된 FunctionTool이 자기 자신을 기준으로 실패 정책을 해석하도록 도구 호출자를 감쌉니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L756-L773)

### `get_function_tool_origin` {#agents.tool.get_function_tool_origin}

```python
get_function_tool_origin(function_tool: FunctionTool) -> ToolOrigin | None
```

함수 도구의 스칼라 출처 메타데이터를 반환합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L845-L853)

### `resolve_computer` {#agents.tool.resolve_computer}

`async`

```python
resolve_computer(
    *,
    tool: ComputerTool[Any],
    run_context: RunContextWrapper[Any],
) -> ComputerLike
```

현재 실행에서 도구당 한 번 컴퓨터를 해석합니다.

독립적인 호출과 실행 정리가 시작된 후 완료된 획득은 래퍼별로 캐시를 공유합니다. 호출자는 dispose_resolved_computers로 이러한 컴퓨터를 해제해야 합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1098-L1170)

### `dispose_resolved_computers` {#agents.tool.dispose_resolved_computers}

`async`

```python
dispose_resolved_computers(*, run_context: RunContextWrapper[Any]) -> None
```

이 실행의 컴퓨터를 해제하거나, 실행 외부에서는 래퍼에 대해 독립적으로 해석된 컴퓨터를 해제합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1173-L1176)

### `tool_namespace` {#agents.tool.tool_namespace}

```python
tool_namespace(
    *,
    name: str,
    description: str | None,
    tools: list[FunctionTool],
) -> list[FunctionTool]
```

OpenAI Responses 도구 검색을 위해 함수 도구에 네임스페이스 메타데이터를 첨부합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1855-L1878)

### `get_function_tool_responses_only_features` {#agents.tool.get_function_tool_responses_only_features}

```python
get_function_tool_responses_only_features(tool: FunctionTool) -> tuple[str, ...]
```

함수 도구가 사용하는 Responses 전용 기능을 반환합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1881-L1892)

### `ensure_function_tool_supports_responses_only_features` {#agents.tool.ensure_function_tool_supports_responses_only_features}

```python
ensure_function_tool_supports_responses_only_features(
    tool: FunctionTool,
    *,
    backend_name: str,
) -> None
```

지원되지 않는 백엔드에서 Responses 전용 함수 도구 기능을 거부합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1895-L1910)

### `ensure_tool_choice_supports_backend` {#agents.tool.ensure_tool_choice_supports_backend}

```python
ensure_tool_choice_supports_backend(
    tool_choice: Literal['auto', 'required', 'none'] | str | Any | None,
    *,
    backend_name: str,
) -> None
```

백엔드별 변환기는 예약된 도구 선택을 검증해야 합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1913-L1923)

### `is_responses_tool_search_surface` {#agents.tool.is_responses_tool_search_surface}

```python
is_responses_tool_search_surface(tool: Tool) -> bool
```

호스티드 Responses 도구 검색을 통해 도구를 노출할 수 있으면 True를 반환합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1926-L1932)

### `has_responses_tool_search_surface` {#agents.tool.has_responses_tool_search_surface}

```python
has_responses_tool_search_surface(tools: list[Tool]) -> bool
```

도구 검색에 검색 가능한 적격 대상이 하나 이상 있으면 True를 반환합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1935-L1937)

### `is_required_tool_search_surface` {#agents.tool.is_required_tool_search_surface}

```python
is_required_tool_search_surface(tool: Tool) -> bool
```

도구에 계속 접근하기 위해 ToolSearchTool()이 필요하면 True를 반환합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1940-L1946)

### `has_required_tool_search_surface` {#agents.tool.has_required_tool_search_surface}

```python
has_required_tool_search_surface(tools: list[Tool]) -> bool
```

활성화된 대상 중 하나라도 ToolSearchTool()이 필요하면 True를 반환합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1949-L1951)

### `validate_responses_tool_search_configuration` {#agents.tool.validate_responses_tool_search_configuration}

```python
validate_responses_tool_search_configuration(
    tools: list[Tool],
    *,
    allow_opaque_search_surface: bool = False,
) -> None
```

Responses 전용 tool_search 및 지연 로딩 계약을 검증합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L1954-L1980)

### `validate_responses_programmatic_tool_calling_configuration` {#agents.tool.validate_responses_programmatic_tool_calling_configuration}

```python
validate_responses_programmatic_tool_calling_configuration(
    tools: list[Tool],
    *,
    tool_choice: Literal['auto', 'required', 'none'] | str | Any | None = None,
    allow_opaque_tool_search_surface: bool = False,
) -> None
```

전체 Responses 프로그래밍 방식 도구 호출 구성을 검증합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L2001-L2044)

### `prune_orphaned_tool_search_tools` {#agents.tool.prune_orphaned_tool_search_tools}

```python
prune_orphaned_tool_search_tools(tools: list[Tool]) -> list[Tool]
```

요청 변환에서 검증될 때까지 명시적인 ToolSearchTool 항목을 유지합니다.

tool_search 정의의 유효성은 요청 변환 중에만 알 수 있는 프롬프트 관리 대상에 따라 달라질 수 있으므로, 여기서 정리하면 명확한 오류를 드러내는 대신 잘못된 구성을 숨기게 됩니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L2047-L2054)

### `default_tool_error_function` {#agents.tool.default_tool_error_function}

```python
default_tool_error_function(
    ctx: RunContextWrapper[Any],
    error: Exception,
) -> str
```

예외를 모델에 노출하지 않고 고정된 오류 응답을 반환합니다.

애플리케이션이 승인한 오류 세부 정보를 반환하려면 사용자 정의 ``failure_error_function``을 제공하세요.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L2178-L2183)

### `default_tool_timeout_error_message` {#agents.tool.default_tool_timeout_error_message}

```python
default_tool_timeout_error_message(
    *,
    tool_name: str,
    timeout_seconds: float,
) -> str
```

도구가 타임아웃될 때 모델에 반환되는 기본 메시지를 만듭니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L2192-L2194)

### `set_function_tool_failure_error_function` {#agents.tool.set_function_tool_failure_error_function}

```python
set_function_tool_failure_error_function(
    function_tool: FunctionTool,
    failure_error_function: ToolErrorFunction | None | object = _UNSET_FAILURE_ERROR_FUNCTION,
) -> FunctionTool
```

도구 래퍼와 런타임 폴백을 위한 내부 실패 포매터 구성을 저장합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L2197-L2210)

### `resolve_function_tool_failure_error_function` {#agents.tool.resolve_function_tool_failure_error_function}

```python
resolve_function_tool_failure_error_function(
    function_tool: FunctionTool,
    context: RunContextWrapper[Any] | None = None,
) -> ToolErrorFunction | None
```

런타임에서 생성된 오류를 처리하기 위해 구성된 도구 실패 포매터를 반환합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L2213-L2222)

### `maybe_invoke_function_tool_failure_error_function` {#agents.tool.maybe_invoke_function_tool_failure_error_function}

`async`

```python
maybe_invoke_function_tool_failure_error_function(
    *,
    function_tool: FunctionTool,
    context: RunContextWrapper[Any],
    error: BaseException,
) -> str | None
```

구성된 실패 포매터가 있으면 호출합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L2275-L2330)

### `invoke_function_tool` {#agents.tool.invoke_function_tool}

`async`

```python
invoke_function_tool(
    *,
    function_tool: FunctionTool,
    context: ToolContext[Any],
    arguments: str,
) -> Any
```

함수 도구를 호출하며, 타임아웃 구성이 제공되면 이를 적용합니다.

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L2444-L2456)

### `function_tool` {#agents.tool.function_tool}

```python
function_tool(
    func: ToolFunction[...],
    *,
    name_override: str | None = None,
    description_override: str | None = None,
    docstring_style: DocstringStyle | None = None,
    use_docstring_info: bool = True,
    failure_error_function: ToolErrorFunction | None = None,
    strict_mode: bool = True,
    is_enabled: bool | Callable[[RunContextWrapper[Any], AgentBase], MaybeAwaitable[bool]] = True,
    needs_approval: bool | Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]] = False,
    tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None,
    tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None,
    timeout: float | None = None,
    timeout_behavior: ToolTimeoutBehavior = 'error_as_result',
    timeout_error_function: ToolErrorFunction | None = None,
    defer_loading: bool = False,
    custom_data_extractor: FunctionToolCustomDataExtractor | None = None,
    allowed_callers: list[ToolCaller] | None = None,
    output_type: Any | None = None,
    output_json_schema: dict[str, Any] | None = None,
) -> FunctionTool
function_tool(
    *,
    name_override: str | None = None,
    description_override: str | None = None,
    docstring_style: DocstringStyle | None = None,
    use_docstring_info: bool = True,
    failure_error_function: ToolErrorFunction | None = None,
    strict_mode: bool = True,
    is_enabled: bool | Callable[[RunContextWrapper[Any], AgentBase], MaybeAwaitable[bool]] = True,
    needs_approval: bool | Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]] = False,
    tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None,
    tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None,
    timeout: float | None = None,
    timeout_behavior: ToolTimeoutBehavior = 'error_as_result',
    timeout_error_function: ToolErrorFunction | None = None,
    defer_loading: bool = False,
    custom_data_extractor: FunctionToolCustomDataExtractor | None = None,
    allowed_callers: list[ToolCaller] | None = None,
    output_type: Any | None = None,
    output_json_schema: dict[str, Any] | None = None,
) -> Callable[[ToolFunction[...]], FunctionTool]
function_tool(
    func: ToolFunction[...] | None = None,
    *,
    name_override: str | None = None,
    description_override: str | None = None,
    docstring_style: DocstringStyle | None = None,
    use_docstring_info: bool = True,
    failure_error_function: ToolErrorFunction | None | object = _UNSET_FAILURE_ERROR_FUNCTION,
    strict_mode: bool = True,
    is_enabled: bool | Callable[[RunContextWrapper[Any], AgentBase], MaybeAwaitable[bool]] = True,
    needs_approval: bool | Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]] = False,
    tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None,
    tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None,
    timeout: float | None = None,
    timeout_behavior: ToolTimeoutBehavior = 'error_as_result',
    timeout_error_function: ToolErrorFunction | None = None,
    defer_loading: bool = False,
    custom_data_extractor: FunctionToolCustomDataExtractor | None = None,
    allowed_callers: list[ToolCaller] | None = None,
    output_type: Any | None = None,
    output_json_schema: dict[str, Any] | None = None,
) -> FunctionTool | Callable[[ToolFunction[...]], FunctionTool]
```

함수에서 FunctionTool을 만드는 데코레이터입니다. 기본적으로 다음을 수행합니다.

1. 함수 서명을 파싱하여 도구 매개변수의 JSON 스키마를 만듭니다.
2. 함수의 docstring을 사용하여 도구의 설명을 채웁니다.
3. 함수의 docstring을 사용하여 인수 설명을 채웁니다.

docstring 스타일은 자동으로 감지되지만 재정의할 수 있습니다.

함수가 첫 번째 인수로 `RunContextWrapper`를 받는 경우, 이는 도구를 사용하는 에이전트의 컨텍스트 타입과 *반드시* 일치해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `func` | `ToolFunction[...] \| None` | 감쌀 함수입니다. | `None` |
| `name_override` | `str \| None` | 제공하면 함수의 이름 대신 이 이름을 도구에 사용합니다. | `None` |
| `description_override` | `str \| None` | 제공하면 함수의 docstring 대신 이 설명을 도구에 사용합니다. | `None` |
| `docstring_style` | `DocstringStyle \| None` | 제공하면 도구의 docstring에 이 스타일을 사용합니다. 제공하지 않으면 스타일을 자동으로 감지하려고 시도합니다. | `None` |
| `use_docstring_info` | `bool` | True이면 함수의 docstring을 사용하여 도구의 설명과 인수 설명을 채웁니다. | `True` |
| `failure_error_function` | `ToolErrorFunction \| None \| object` | 제공하면 도구 호출이 실패할 때 이 함수를 사용하여 오류 메시지를 생성합니다. 오류 메시지는 LLM으로 전송됩니다. None을 전달하면 오류 메시지가 전송되지 않고 대신 예외가 발생합니다. | `_UNSET_FAILURE_ERROR_FUNCTION` |
| `strict_mode` | `bool` | 도구의 JSON 스키마에 strict 모드를 활성화할지 여부입니다. 올바른 JSON 입력이 나올 가능성을 높이므로 True로 설정할 것을 *강력히* 권장합니다. False이면 strict가 아닌 JSON 스키마를 허용합니다. 예를 들어 매개변수에 기본값이 있으면 선택 사항이 되고, 추가 프로퍼티가 허용되는 식입니다. 자세한 내용은 다음을 참고하세요: https://platform.openai.com/docs/guides/structured-outputs?api-mode=responses#supported-schemas | `True` |
| `is_enabled` | `bool \| Callable[[RunContextWrapper[Any], AgentBase], MaybeAwaitable[bool]]` | 도구의 활성화 여부입니다. 불리언이거나, 실행 컨텍스트와 에이전트를 받아 도구의 활성화 여부를 반환하는 콜러블일 수 있습니다. 비활성화된 도구는 런타임에 LLM에게 숨겨집니다. | `True` |
| `needs_approval` | `bool \| Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]]` | 도구 실행 전에 승인이 필요한지 여부입니다. True이면 실행이 중단되며, 계속하기 전에 RunState.approve()로 도구 호출을 승인하거나 RunState.reject()로 거부해야 합니다. 불리언(항상 승인이 필요하거나 전혀 필요하지 않음)이거나, (run_context, tool_parameters, call_id)를 받아 해당 호출에 승인이 필요한지 여부를 반환하는 함수일 수 있습니다. | `False` |
| `tool_input_guardrails` | `list[ToolInputGuardrail[Any]] \| None` | 도구를 호출하기 전에 실행할 가드레일의 선택적 리스트입니다. | `None` |
| `tool_output_guardrails` | `list[ToolOutputGuardrail[Any]] \| None` | 도구가 반환한 후에 실행할 가드레일의 선택적 리스트입니다. | `None` |
| `timeout` | `float \| None` | 각 도구 호출의 선택적 타임아웃(초)입니다. | `None` |
| `timeout_behavior` | `ToolTimeoutBehavior` | 타임아웃 처리 모드입니다. "error_as_result"는 모델이 볼 수 있는 메시지를 반환하고, "raise_exception"은 ToolTimeoutError를 발생시키고 실행을 실패로 처리합니다. | `'error_as_result'` |
| `timeout_error_function` | `ToolErrorFunction \| None` | timeout_behavior="error_as_result"일 때 타임아웃 메시지에 사용되는 선택적 포매터입니다. | `None` |
| `defer_loading` | `bool` | Responses API 도구 검색이 명시적으로 불러올 때까지 이 도구 정의를 숨길지 여부입니다. | `False` |
| `custom_data_extractor` | `FunctionToolCustomDataExtractor \| None` | 내보낸 ``ToolCallOutputItem``에 첨부할 SDK 전용 사용자 정의 데이터를 반환하는 선택적 콜백입니다. 반환된 매핑은 모델로 전송되지 않습니다. | `None` |
| `allowed_callers` | `list[ToolCaller] \| None` | OpenAI Responses 모델에서 도구를 호출할 수 있는 호출자입니다. 생성된 프로그램이 도구를 호출할 수 있게 하려면 ``"programmatic"``을 포함하세요. | `None` |
| `output_type` | `Any \| None` | strict 출력 스키마를 생성하고 검증하는 데 사용되는 선택적 Python 출력 타입입니다. 프로그래밍 방식 도구의 경우 생략하면 구조화된 반환 어노테이션에서 추론됩니다. 콜러블에 사용할 수 있는 반환 어노테이션이 없으면 이 재정의를 사용하세요. | `None` |
| `output_json_schema` | `dict[str, Any] \| None` | 프로그래밍 방식 호출자를 위해 도구의 출력을 설명하는 선택적 JSON 스키마입니다. 이 저수준 우회 수단은 ``output_type``과 함께 사용할 수 없습니다. | `None` |

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L2892-L3134)

