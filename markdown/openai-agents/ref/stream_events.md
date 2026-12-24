<!-- 원문: https://openai.github.io/openai-agents-python/ref/stream_events/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Streaming events`

<a id="agents.stream_events"></a>

### `StreamEvent` {#agents.stream_events.StreamEvent}

`module-attribute`

```python
StreamEvent: TypeAlias = RawResponsesStreamEvent | RunItemStreamEvent | AgentUpdatedStreamEvent
```

에이전트에서 나온 스트리밍 이벤트입니다.

### `RawResponsesStreamEvent` {#agents.stream_events.RawResponsesStreamEvent}

`dataclass`

LLM에서 나온 스트리밍 이벤트입니다. 이는 '원시' 이벤트입니다. 즉, LLM에서 그대로 전달됩니다.

소스 코드: [`agents/stream_events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/stream_events.py#L10-L20)

#### `data` {#agents.stream_events.RawResponsesStreamEvent.data}

`instance-attribute`

```python
data: TResponseStreamEvent
```

LLM에서 나온 원시 responses 스트리밍 이벤트입니다.

#### `type` {#agents.stream_events.RawResponsesStreamEvent.type}

`class-attribute` `instance-attribute`

```python
type: Literal['raw_response_event'] = 'raw_response_event'
```

이벤트의 타입입니다.

### `RunItemStreamEvent` {#agents.stream_events.RunItemStreamEvent}

`dataclass`

`RunItem`을 감싸는 스트리밍 이벤트입니다. 에이전트가 LLM 응답을 처리하면서 새 메시지, 도구 호출, 도구 출력, 핸드오프 등에 대해 이러한 이벤트를 생성합니다.

소스 코드: [`agents/stream_events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/stream_events.py#L23-L48)

#### `name` {#agents.stream_events.RunItemStreamEvent.name}

`instance-attribute`

```python
name: Literal['message_output_created', 'handoff_requested', 'handoff_occured', 'tool_called', 'tool_search_called', 'tool_search_output_created', 'tool_output', 'reasoning_item_created', 'mcp_approval_requested', 'mcp_approval_response', 'mcp_list_tools']
```

이벤트의 이름입니다.

#### `item` {#agents.stream_events.RunItemStreamEvent.item}

`instance-attribute`

```python
item: RunItem
```

생성된 항목입니다.

### `AgentUpdatedStreamEvent` {#agents.stream_events.AgentUpdatedStreamEvent}

`dataclass`

새 에이전트가 실행 중임을 알리는 이벤트입니다.

소스 코드: [`agents/stream_events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/stream_events.py#L51-L58)

#### `new_agent` {#agents.stream_events.AgentUpdatedStreamEvent.new_agent}

`instance-attribute`

```python
new_agent: Agent[Any]
```

새 에이전트입니다.

