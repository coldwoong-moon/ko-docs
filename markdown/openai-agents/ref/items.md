<!-- 원문: https://openai.github.io/openai-agents-python/ref/items/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Items`

<a id="agents.items"></a>

### `TResponse` {#agents.items.TResponse}

`module-attribute`

```python
TResponse = Response
```

OpenAI SDK의 Response 타입에 대한 타입 별칭입니다.

### `TResponseInputItem` {#agents.items.TResponseInputItem}

`module-attribute`

```python
TResponseInputItem = ResponseInputItemParam
```

OpenAI SDK의 ResponseInputItemParam 타입에 대한 타입 별칭입니다.

### `TResponseOutputItem` {#agents.items.TResponseOutputItem}

`module-attribute`

```python
TResponseOutputItem = ResponseOutputItem
```

OpenAI SDK의 ResponseOutputItem 타입에 대한 타입 별칭입니다.

### `TResponseStreamEvent` {#agents.items.TResponseStreamEvent}

`module-attribute`

```python
TResponseStreamEvent = ResponseStreamEvent
```

OpenAI SDK의 ResponseStreamEvent 타입에 대한 타입 별칭입니다.

### `ToolCallItemTypes` {#agents.items.ToolCallItemTypes}

`module-attribute`

```python
ToolCallItemTypes: TypeAlias = ResponseFunctionToolCall | ResponseComputerToolCall | ResponseFileSearchToolCall | ResponseFunctionWebSearch | McpCall | ResponseCodeInterpreterToolCall | ImageGenerationCall | LocalShellCall | Program | dict[str, Any]
```

도구 호출 항목을 나타내는 타입입니다.

### `RunItem` {#agents.items.RunItem}

`module-attribute`

```python
RunItem: TypeAlias = InputItem | MessageOutputItem | ToolSearchCallItem | ToolSearchOutputItem | HandoffCallItem | HandoffOutputItem | ToolCallItem | ToolCallOutputItem | ReasoningItem | MCPListToolsItem | MCPApprovalRequestItem | MCPApprovalResponseItem | CompactionItem | ToolApprovalItem
```

에이전트가 생성한 항목입니다.

### `RunItemBase` {#agents.items.RunItemBase}

`dataclass`

기반 클래스: `Generic[T]`, `abc.ABC`

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L104-L160)

#### `agent` {#agents.items.RunItemBase.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.RunItemBase.raw_item}

`instance-attribute`

```python
raw_item: T
```

실행에서 나온 원시 Responses 항목입니다. 항상 출력 항목(즉, `openai.types.responses.ResponseOutputItem`) 또는 입력 항목(즉, `openai.types.responses.ResponseInputItemParam`)입니다.

#### `release_agent` {#agents.items.RunItemBase.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.RunItemBase.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L158-L160)

### `InputItem` {#agents.items.InputItem}

`dataclass`

기반 클래스: `RunItemBase[TResponseInputItem]`

실행을 재개하는 동안 받아들인 입력을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L163-L173)

#### `agent` {#agents.items.InputItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.InputItem.raw_item}

`instance-attribute`

```python
raw_item: TResponseInputItem
```

다음 모델 호출 전에 받아들인 정규화된 입력 항목입니다.

#### `input_id` {#agents.items.InputItem.input_id}

`class-attribute` `instance-attribute`

```python
input_id: str = field(default_factory=lambda: uuid4().hex)
```

정확히 한 번(exactly-once) 대화 추적에 사용되는 지속적인 발생 식별자입니다.

#### `release_agent` {#agents.items.InputItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.InputItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L158-L160)

### `MessageOutputItem` {#agents.items.MessageOutputItem}

`dataclass`

기반 클래스: `RunItemBase[ResponseOutputMessage]`

LLM의 메시지를 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L176-L183)

#### `agent` {#agents.items.MessageOutputItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.MessageOutputItem.raw_item}

`instance-attribute`

```python
raw_item: ResponseOutputMessage
```

원시 응답 출력 메시지입니다.

#### `release_agent` {#agents.items.MessageOutputItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.MessageOutputItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L158-L160)

### `ToolSearchCallItem` {#agents.items.ToolSearchCallItem}

`dataclass`

기반 클래스: `RunItemBase[ToolSearchCallRawItem]`

모델이 내보낸 Responses API 도구 검색 요청을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L186-L197)

#### `agent` {#agents.items.ToolSearchCallItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.ToolSearchCallItem.raw_item}

`instance-attribute`

```python
raw_item: ToolSearchCallRawItem
```

원시 도구 검색 호출 항목이며, 필요한 경우 부분 딕셔너리 스냅샷을 유지합니다.

#### `release_agent` {#agents.items.ToolSearchCallItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.ToolSearchCallItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

도구 검색 호출을 다시 전달할 수 있는 Responses 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L195-L197)

### `ToolSearchOutputItem` {#agents.items.ToolSearchOutputItem}

`dataclass`

기반 클래스: `RunItemBase[ToolSearchOutputRawItem]`

Responses API 도구 검색의 출력을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L200-L211)

#### `agent` {#agents.items.ToolSearchOutputItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.ToolSearchOutputItem.raw_item}

`instance-attribute`

```python
raw_item: ToolSearchOutputRawItem
```

원시 도구 검색 출력 항목이며, 필요한 경우 부분 딕셔너리 스냅샷을 유지합니다.

#### `release_agent` {#agents.items.ToolSearchOutputItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.ToolSearchOutputItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

도구 검색 출력을 다시 전달할 수 있는 Responses 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L209-L211)

### `HandoffCallItem` {#agents.items.HandoffCallItem}

`dataclass`

기반 클래스: `RunItemBase[ResponseFunctionToolCall]`

한 에이전트에서 다른 에이전트로의 핸드오프를 위한 도구 호출을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L306-L313)

#### `agent` {#agents.items.HandoffCallItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.HandoffCallItem.raw_item}

`instance-attribute`

```python
raw_item: ResponseFunctionToolCall
```

핸드오프를 나타내는 원시 응답 함수 도구 호출입니다.

#### `release_agent` {#agents.items.HandoffCallItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.HandoffCallItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L158-L160)

### `HandoffOutputItem` {#agents.items.HandoffOutputItem}

`dataclass`

기반 클래스: `RunItemBase[TResponseInputItem]`

핸드오프의 출력을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L316-L371)

#### `agent` {#agents.items.HandoffOutputItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.HandoffOutputItem.raw_item}

`instance-attribute`

```python
raw_item: TResponseInputItem
```

일어나고 있는 핸드오프를 나타내는 원시 입력 항목입니다.

#### `source_agent` {#agents.items.HandoffOutputItem.source_agent}

`instance-attribute`

```python
source_agent: Agent[Any]
```

핸드오프를 수행한 에이전트입니다.

#### `target_agent` {#agents.items.HandoffOutputItem.target_agent}

`instance-attribute`

```python
target_agent: Agent[Any]
```

핸드오프 대상 에이전트입니다.

#### `to_input_item` {#agents.items.HandoffOutputItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L158-L160)

### `ToolCallItem` {#agents.items.ToolCallItem}

`dataclass`

기반 클래스: `RunItemBase[Any]`

도구 호출(예: 함수 호출 또는 컴퓨터 작업 호출)을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L389-L424)

#### `agent` {#agents.items.ToolCallItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.ToolCallItem.raw_item}

`instance-attribute`

```python
raw_item: ToolCallItemTypes
```

원시 도구 호출 항목입니다.

#### `description` {#agents.items.ToolCallItem.description}

`class-attribute` `instance-attribute`

```python
description: str | None = None
```

항목 생성 시점에 알려진 경우의 선택적 도구 설명입니다.

#### `title` {#agents.items.ToolCallItem.title}

`class-attribute` `instance-attribute`

```python
title: str | None = None
```

항목 생성 시점에 알려진 경우의 선택적 짧은 표시 레이블입니다.

#### `tool_origin` {#agents.items.ToolCallItem.tool_origin}

`class-attribute` `instance-attribute`

```python
tool_origin: ToolOrigin | None = None
```

함수 도구 기반 항목의 출처를 설명하는 선택적 메타데이터입니다.

#### `tool_name` {#agents.items.ToolCallItem.tool_name}

`property`

```python
tool_name: str | None
```

사용 가능한 경우 원시 항목에서 도구 이름을 반환합니다.

#### `call_id` {#agents.items.ToolCallItem.call_id}

`property`

```python
call_id: str | None
```

사용 가능한 경우 원시 항목에서 호출 식별자를 반환합니다.

#### `release_agent` {#agents.items.ToolCallItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.ToolCallItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L158-L160)

### `ToolCallOutputItem` {#agents.items.ToolCallOutputItem}

`dataclass`

기반 클래스: `RunItemBase[Any]`

도구 호출의 출력을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L437-L499)

#### `agent` {#agents.items.ToolCallOutputItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.ToolCallOutputItem.raw_item}

`instance-attribute`

```python
raw_item: ToolCallOutputTypes
```

모델에서 나온 원시 항목입니다.

#### `output` {#agents.items.ToolCallOutputItem.output}

`instance-attribute`

```python
output: Any
```

도구 호출의 출력입니다. 도구 호출이 반환한 값 그대로이며, `raw_item`에는 출력의 문자열 표현이 들어 있습니다.

#### `tool_origin` {#agents.items.ToolCallOutputItem.tool_origin}

`class-attribute` `instance-attribute`

```python
tool_origin: ToolOrigin | None = None
```

함수 도구 기반 항목의 출처를 설명하는 선택적 메타데이터입니다.

#### `custom_data` {#agents.items.ToolCallOutputItem.custom_data}

`class-attribute` `instance-attribute`

```python
custom_data: dict[str, Any] | None = None
```

이 도구 출력에 첨부된 SDK 전용 사용자 정의 데이터입니다.

이 데이터는 ``raw_item``의 일부가 아니며, 출력 항목이 입력으로 다시 전달될 때 모델로 전송되지 않습니다. 실행이 실패한 경우, 사용자 정의 데이터 추출이 끝나지 않아 이 값이 설정되지 않을 수 있습니다.

#### `call_id` {#agents.items.ToolCallOutputItem.call_id}

`property`

```python
call_id: str | None
```

사용 가능한 경우 원시 항목에서 호출 식별자를 반환합니다.

#### `release_agent` {#agents.items.ToolCallOutputItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.ToolCallOutputItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

도구 출력을 다음 모델 턴의 입력 항목으로 변환합니다.

호스티드 도구 출력(예: shell/apply_patch)에는 SDK의 내부 관리를 위한 `status` 필드가 있지만, Responses API는 아직 이 매개변수를 받지 않습니다. 원래의 원시 항목은 그대로 유지하면서 모델로 다시 보내는 페이로드에서 이를 제거합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L469-L499)

### `ReasoningItem` {#agents.items.ReasoningItem}

`dataclass`

기반 클래스: `RunItemBase[ResponseReasoningItem]`

추론 항목을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L502-L509)

#### `agent` {#agents.items.ReasoningItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.ReasoningItem.raw_item}

`instance-attribute`

```python
raw_item: ResponseReasoningItem
```

원시 추론 항목입니다.

#### `release_agent` {#agents.items.ReasoningItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.ReasoningItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L158-L160)

### `MCPListToolsItem` {#agents.items.MCPListToolsItem}

`dataclass`

기반 클래스: `RunItemBase[McpListTools]`

도구를 나열하기 위한 MCP 서버 호출을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L512-L519)

#### `agent` {#agents.items.MCPListToolsItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.MCPListToolsItem.raw_item}

`instance-attribute`

```python
raw_item: McpListTools
```

원시 MCP 도구 목록 호출입니다.

#### `release_agent` {#agents.items.MCPListToolsItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.MCPListToolsItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L158-L160)

### `MCPApprovalRequestItem` {#agents.items.MCPApprovalRequestItem}

`dataclass`

기반 클래스: `RunItemBase[McpApprovalRequest]`

MCP 승인 요청을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L522-L529)

#### `agent` {#agents.items.MCPApprovalRequestItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.MCPApprovalRequestItem.raw_item}

`instance-attribute`

```python
raw_item: McpApprovalRequest
```

원시 MCP 승인 요청입니다.

#### `release_agent` {#agents.items.MCPApprovalRequestItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.MCPApprovalRequestItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L158-L160)

### `MCPApprovalResponseItem` {#agents.items.MCPApprovalResponseItem}

`dataclass`

기반 클래스: `RunItemBase[McpApprovalResponse]`

MCP 승인 요청에 대한 응답을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L532-L539)

#### `agent` {#agents.items.MCPApprovalResponseItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.MCPApprovalResponseItem.raw_item}

`instance-attribute`

```python
raw_item: McpApprovalResponse
```

원시 MCP 승인 응답입니다.

#### `release_agent` {#agents.items.MCPApprovalResponseItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.MCPApprovalResponseItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L158-L160)

### `CompactionItem` {#agents.items.CompactionItem}

`dataclass`

기반 클래스: `RunItemBase[TResponseInputItem]`

responses.compact의 압축 항목을 나타냅니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L542-L550)

#### `agent` {#agents.items.CompactionItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.CompactionItem.raw_item}

`instance-attribute`

```python
raw_item: T
```

실행에서 나온 원시 Responses 항목입니다. 항상 출력 항목(즉, `openai.types.responses.ResponseOutputItem`) 또는 입력 항목(즉, `openai.types.responses.ResponseInputItemParam`)입니다.

#### `release_agent` {#agents.items.CompactionItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

#### `to_input_item` {#agents.items.CompactionItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

이 항목을 모델에 전달하기에 적합한 입력 항목으로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L548-L550)

### `ToolApprovalItem` {#agents.items.ToolApprovalItem}

`dataclass`

기반 클래스: `RunItemBase[Any]`

실행 전에 승인이 필요한 도구 호출입니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L565-L696)

#### `agent` {#agents.items.ToolApprovalItem.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

실행을 통해 이 항목이 생성되게 한 에이전트입니다.

#### `raw_item` {#agents.items.ToolApprovalItem.raw_item}

`instance-attribute`

```python
raw_item: ToolApprovalRawItem
```

승인을 기다리는 원시 도구 호출입니다(함수, 호스티드, 셸 등).

#### `tool_name` {#agents.items.ToolApprovalItem.tool_name}

`class-attribute` `instance-attribute`

```python
tool_name: str | None = None
```

승인 추적을 위한 도구 이름입니다. 없으면 raw_item.name을 사용합니다.

#### `tool_namespace` {#agents.items.ToolApprovalItem.tool_namespace}

`class-attribute` `instance-attribute`

```python
tool_namespace: str | None = None
```

함수 도구 승인을 위한 선택적 Responses API 네임스페이스입니다.

#### `tool_origin` {#agents.items.ToolApprovalItem.tool_origin}

`class-attribute` `instance-attribute`

```python
tool_origin: ToolOrigin | None = None
```

승인된 도구 호출이 어디에서 왔는지 설명하는 선택적 메타데이터입니다.

#### `tool_lookup_key` {#agents.items.ToolApprovalItem.tool_lookup_key}

`class-attribute` `instance-attribute`

```python
tool_lookup_key: FunctionToolLookupKey | None = field(default=None, kw_only=True, repr=False)
```

승인 대상이 함수 도구일 때의 표준 함수 도구 조회 메타데이터입니다.

#### `name` {#agents.items.ToolApprovalItem.name}

`property`

```python
name: str | None
```

tool_name 또는 raw_item에서 도구 이름을 반환합니다(하위 호환).

#### `qualified_name` {#agents.items.ToolApprovalItem.qualified_name}

`property`

```python
qualified_name: str | None
```

합성된 지연 네임스페이스를 축약하여 표시하기 좋은 도구 이름을 반환합니다.

#### `arguments` {#agents.items.ToolApprovalItem.arguments}

`property`

```python
arguments: str | None
```

원시 항목에 도구 호출 인수가 있으면 반환합니다.

#### `call_id` {#agents.items.ToolApprovalItem.call_id}

`property`

```python
call_id: str | None
```

원시 항목에서 호출 식별자를 반환합니다.

#### `release_agent` {#agents.items.ToolApprovalItem.release_agent}

```python
release_agent() -> None
```

약한 참조를 유지하면서 에이전트에 대한 강한 참조를 해제합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L130-L139)

<a id="agents.items.ToolApprovalItem.__post_init__"></a>

#### `__post_init__`

```python
__post_init__() -> None
```

제공되지 않은 경우 원시 항목에서 tool_name을 채웁니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L598-L627)

<a id="agents.items.ToolApprovalItem.__hash__"></a>

#### `__hash__`

```python
__hash__() -> int
```

서로 다른 승인을 구분하여 유지하기 위해 객체 동일성으로 해시합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L629-L631)

<a id="agents.items.ToolApprovalItem.__eq__"></a>

#### `__eq__`

```python
__eq__(other: object) -> bool
```

동등성은 객체 동일성을 기준으로 합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L633-L635)

#### `to_input_item` {#agents.items.ToolApprovalItem.to_input_item}

```python
to_input_item() -> TResponseInputItem
```

ToolApprovalItem은 절대 입력으로 전송되어서는 안 됩니다. 잘못된 사용을 드러내기 위해 예외를 발생시킵니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L691-L696)

### `ModelResponse` {#agents.items.ModelResponse}

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L718-L761)

#### `output` {#agents.items.ModelResponse.output}

`instance-attribute`

```python
output: list[TResponseOutputItem]
```

모델이 생성한 출력(메시지, 도구 호출 등)의 리스트입니다.

#### `usage` {#agents.items.ModelResponse.usage}

`instance-attribute`

```python
usage: Usage
```

응답의 사용량 정보입니다.

#### `response_id` {#agents.items.ModelResponse.response_id}

`instance-attribute`

```python
response_id: str | None
```

이후의 모델 호출에서 응답을 참조하는 데 사용할 수 있는 응답 ID입니다. 모든 모델 제공자가 지원하지는 않습니다. Responses API를 통해 OpenAI 모델을 사용하는 경우, 이는 `response_id` 매개변수이며 `Runner.run`에 전달할 수 있습니다.

#### `request_id` {#agents.items.ModelResponse.request_id}

`class-attribute` `instance-attribute`

```python
request_id: str | None = None
```

모델 SDK가 제공하는 경우, 이 모델 호출의 전송 요청 ID입니다.

#### `raw_usage` {#agents.items.ModelResponse.raw_usage}

`class-attribute` `instance-attribute`

```python
raw_usage: dict[str, Any] | None = None
```

보존이 활성화된 경우, 제공자 사용량 페이로드의 JSON 호환 스냅샷입니다.

스냅샷은 Agents SDK가 누락된 사용량 필드를 정규화하기 전, 정규화되지 않은 제공자 페이로드를 사용할 수 있는 동안에만 캡처됩니다. 보존이 비활성화되었거나, 사용량 페이로드가 모델 어댑터에 도달하지 않았거나, 상위 단계의 정규화에서 필드 존재 정보가 이미 버려진 경우에는 ``None``입니다.

#### `to_input_items` {#agents.items.ModelResponse.to_input_items}

```python
to_input_items() -> list[TResponseInputItem]
```

출력을 모델에 전달하기에 적합한 입력 항목의 리스트로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L755-L761)

### `ItemHelpers` {#agents.items.ItemHelpers}

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L764-L1074)

#### `extract_last_content` {#agents.items.ItemHelpers.extract_last_content}

`classmethod`

```python
extract_last_content(message: TResponseOutputItem) -> str
```

메시지에서 마지막 텍스트 콘텐츠 또는 거부를 추출합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L765-L788)

#### `extract_last_text` {#agents.items.ItemHelpers.extract_last_text}

`classmethod`

```python
extract_last_text(message: TResponseOutputItem) -> str | None
```

메시지에서 마지막 텍스트 콘텐츠가 있으면 추출합니다. 거부는 무시합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L790-L800)

#### `extract_text` {#agents.items.ItemHelpers.extract_text}

`classmethod`

```python
extract_text(message: TResponseOutputItem) -> str | None
```

메시지에서 모든 텍스트 콘텐츠가 있으면 추출합니다. 거부는 무시합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L802-L820)

#### `extract_refusal` {#agents.items.ItemHelpers.extract_refusal}

`classmethod`

```python
extract_refusal(message: TResponseOutputItem) -> str | None
```

메시지에서 거부 콘텐츠가 있으면 추출합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L822-L833)

#### `input_to_new_input_list` {#agents.items.ItemHelpers.input_to_new_input_list}

`classmethod`

```python
input_to_new_input_list(
    input: str | list[TResponseInputItem],
) -> list[TResponseInputItem]
```

문자열 또는 입력 항목의 리스트를 입력 항목의 리스트로 변환합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L835-L847)

#### `text_message_outputs` {#agents.items.ItemHelpers.text_message_outputs}

`classmethod`

```python
text_message_outputs(items: list[RunItem]) -> str
```

메시지 출력 항목 리스트의 모든 텍스트 콘텐츠를 이어 붙입니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L849-L856)

#### `text_message_output` {#agents.items.ItemHelpers.text_message_output}

`classmethod`

```python
text_message_output(message: MessageOutputItem) -> str
```

단일 메시지 출력 항목에서 모든 텍스트 콘텐츠를 추출합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L858-L865)

#### `tool_call_output_item` {#agents.items.ItemHelpers.tool_call_output_item}

`classmethod`

```python
tool_call_output_item(
    tool_call: ResponseFunctionToolCall,
    output: Any,
    *,
    output_json_schema: dict[str, Any] | None = None,
    output_type_adapter: pydantic.TypeAdapter[Any] | None = None,
) -> FunctionCallOutput
```

도구 호출과 그 출력에서 도구 호출 출력 항목을 만듭니다.

일반 값(문자열로 변환됨) 또는 input_text/input_image/input_file 형태를 사용하는 구조화된 출력을 받습니다. 구조화된 출력은 Pydantic 모델이나 딕셔너리, 또는 그러한 항목의 이터러블로 제공할 수 있습니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L867-L956)

#### `copy_tool_call_caller` {#agents.items.ItemHelpers.copy_tool_call_caller}

`classmethod`

```python
copy_tool_call_caller(tool_call: Any, output_item: Any) -> Any
```

도구 호출의 프로그램 호출자 관계를 그 출력 항목으로 복사합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L958-L977)

### `coerce_tool_search_call_raw_item` {#agents.items.coerce_tool_search_call_raw_item}

```python
coerce_tool_search_call_raw_item(raw_item: Any) -> ToolSearchCallRawItem
```

부분 스냅샷을 허용하면서, 타입이 지정된 SDK tool_search 호출 모델을 우선합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L274-L286)

### `coerce_tool_search_output_raw_item` {#agents.items.coerce_tool_search_output_raw_item}

```python
coerce_tool_search_output_raw_item(raw_item: Any) -> ToolSearchOutputRawItem
```

부분 스냅샷을 허용하면서, 타입이 지정된 SDK tool_search 출력 모델을 우선합니다.

소스 코드: [`agents/items.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/items.py#L289-L303)

