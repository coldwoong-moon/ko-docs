<!-- 원문: https://openai.github.io/openai-agents-python/ref/realtime/events/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 실시간 이벤트

## 세션 이벤트

<a id="agents.realtime.events.RealtimeSessionEvent"></a>

실시간 세션이 내보내는 이벤트입니다.

## 이벤트 타입

### 에이전트 이벤트

<a id="agents.realtime.events.RealtimeAgentStartEvent"></a>

새 에이전트가 시작되었습니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L20-L30)

### `agent` {#agents.realtime.events.RealtimeAgentStartEvent.agent}

`instance-attribute`

```python
agent: RealtimeAgent
```

새 에이전트입니다.

### `info` {#agents.realtime.events.RealtimeAgentStartEvent.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

<a id="agents.realtime.events.RealtimeAgentEndEvent"></a>

에이전트가 종료되었습니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L33-L43)

### `agent` {#agents.realtime.events.RealtimeAgentEndEvent.agent}

`instance-attribute`

```python
agent: RealtimeAgent
```

종료된 에이전트입니다.

### `info` {#agents.realtime.events.RealtimeAgentEndEvent.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

### 오디오 이벤트

<a id="agents.realtime.events.RealtimeAudio"></a>

에이전트가 재생할 새 오디오를 생성할 때 트리거됩니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L201-L217)

### `audio` {#agents.realtime.events.RealtimeAudio.audio}

`instance-attribute`

```python
audio: RealtimeModelAudioEvent
```

모델 계층의 오디오 이벤트입니다.

### `item_id` {#agents.realtime.events.RealtimeAudio.item_id}

`instance-attribute`

```python
item_id: str
```

오디오를 담은 항목의 ID입니다.

### `content_index` {#agents.realtime.events.RealtimeAudio.content_index}

`instance-attribute`

```python
content_index: int
```

`item.content`에서 오디오 콘텐츠의 인덱스입니다.

### `info` {#agents.realtime.events.RealtimeAudio.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

<a id="agents.realtime.events.RealtimeAudioEnd"></a>

에이전트가 오디오 생성을 중지할 때 트리거됩니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L185-L198)

### `info` {#agents.realtime.events.RealtimeAudioEnd.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

### `item_id` {#agents.realtime.events.RealtimeAudioEnd.item_id}

`instance-attribute`

```python
item_id: str
```

오디오를 담은 항목의 ID입니다.

### `content_index` {#agents.realtime.events.RealtimeAudioEnd.content_index}

`instance-attribute`

```python
content_index: int
```

`item.content`에서 오디오 콘텐츠의 인덱스입니다.

<a id="agents.realtime.events.RealtimeAudioInterrupted"></a>

에이전트가 중단될 때 트리거됩니다. 사용자는 이를 수신하여 오디오 재생을 중지하거나 사용자에게 시각적 표시를 제공할 수 있습니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L220-L235)

### `info` {#agents.realtime.events.RealtimeAudioInterrupted.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

### `item_id` {#agents.realtime.events.RealtimeAudioInterrupted.item_id}

`instance-attribute`

```python
item_id: str
```

오디오를 담은 항목의 ID입니다.

### `content_index` {#agents.realtime.events.RealtimeAudioInterrupted.content_index}

`instance-attribute`

```python
content_index: int
```

`item.content`에서 오디오 콘텐츠의 인덱스입니다.

### 도구 이벤트

<a id="agents.realtime.events.RealtimeToolStart"></a>

기반 클래스: `_RealtimeToolCallEvent`

에이전트가 도구 호출을 시작합니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L71-L105)

### `agent` {#agents.realtime.events.RealtimeToolStart.agent}

`instance-attribute`

```python
agent: RealtimeAgent = agent
```

갱신된 에이전트입니다.

### `tool` {#agents.realtime.events.RealtimeToolStart.tool}

`instance-attribute`

```python
tool: Tool = tool
```

호출되는 도구입니다.

### `arguments` {#agents.realtime.events.RealtimeToolStart.arguments}

`instance-attribute`

```python
arguments: str = arguments
```

도구에 JSON 문자열로 전달되는 인수입니다.

### `info` {#agents.realtime.events.RealtimeToolStart.info}

`instance-attribute`

```python
info: RealtimeEventInfo = info
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

<a id="agents.realtime.events.RealtimeToolEnd"></a>

기반 클래스: `_RealtimeToolCallEvent`

에이전트가 도구 호출을 끝냈습니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L108-L147)

### `agent` {#agents.realtime.events.RealtimeToolEnd.agent}

`instance-attribute`

```python
agent: RealtimeAgent = agent
```

도구 호출을 끝낸 에이전트입니다.

### `tool` {#agents.realtime.events.RealtimeToolEnd.tool}

`instance-attribute`

```python
tool: Tool = tool
```

호출된 도구입니다.

### `arguments` {#agents.realtime.events.RealtimeToolEnd.arguments}

`instance-attribute`

```python
arguments: str = arguments
```

도구에 JSON 문자열로 전달되는 인수입니다.

### `output` {#agents.realtime.events.RealtimeToolEnd.output}

`instance-attribute`

```python
output: Any = output
```

도구 호출의 출력입니다.

### `info` {#agents.realtime.events.RealtimeToolEnd.info}

`instance-attribute`

```python
info: RealtimeEventInfo = info
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

### 핸드오프 이벤트

<a id="agents.realtime.events.RealtimeHandoffEvent"></a>

에이전트가 다른 에이전트로 핸드오프했습니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L46-L59)

### `from_agent` {#agents.realtime.events.RealtimeHandoffEvent.from_agent}

`instance-attribute`

```python
from_agent: RealtimeAgent
```

핸드오프한 에이전트입니다.

### `to_agent` {#agents.realtime.events.RealtimeHandoffEvent.to_agent}

`instance-attribute`

```python
to_agent: RealtimeAgent
```

핸드오프 대상 에이전트입니다.

### `info` {#agents.realtime.events.RealtimeHandoffEvent.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

### 가드레일 이벤트

<a id="agents.realtime.events.RealtimeGuardrailTripped"></a>

가드레일이 작동하여 에이전트가 중단되었습니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L277-L290)

### `guardrail_results` {#agents.realtime.events.RealtimeGuardrailTripped.guardrail_results}

`instance-attribute`

```python
guardrail_results: list[OutputGuardrailResult]
```

트리거된 모든 가드레일의 결과입니다.

### `message` {#agents.realtime.events.RealtimeGuardrailTripped.message}

`instance-attribute`

```python
message: str
```

가드레일이 트리거되었을 때 생성되던 메시지입니다.

### `info` {#agents.realtime.events.RealtimeGuardrailTripped.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

### 기록 이벤트

<a id="agents.realtime.events.RealtimeHistoryAdded"></a>

기록에 새 항목이 추가되었습니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L264-L274)

### `item` {#agents.realtime.events.RealtimeHistoryAdded.item}

`instance-attribute`

```python
item: RealtimeItem
```

기록에 추가된 새 항목입니다.

### `info` {#agents.realtime.events.RealtimeHistoryAdded.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

<a id="agents.realtime.events.RealtimeHistoryUpdated"></a>

기록이 갱신되었습니다. 세션의 전체 기록을 담고 있습니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L251-L261)

### `history` {#agents.realtime.events.RealtimeHistoryUpdated.history}

`instance-attribute`

```python
history: list[RealtimeItem]
```

세션의 전체 기록입니다.

### `info` {#agents.realtime.events.RealtimeHistoryUpdated.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

### 오류 이벤트

<a id="agents.realtime.events.RealtimeError"></a>

오류가 발생했습니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L238-L248)

### `error` {#agents.realtime.events.RealtimeError.error}

`instance-attribute`

```python
error: Any
```

발생한 오류입니다.

### `info` {#agents.realtime.events.RealtimeError.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

### 원시 모델 이벤트

<a id="agents.realtime.events.RealtimeRawModelEvent"></a>

모델 계층의 원시 이벤트를 전달합니다.

소스 코드: [`agents/realtime/events.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/events.py#L172-L182)

### `data` {#agents.realtime.events.RealtimeRawModelEvent.data}

`instance-attribute`

```python
data: RealtimeModelEvent
```

모델 계층의 원시 데이터입니다.

### `info` {#agents.realtime.events.RealtimeRawModelEvent.info}

`instance-attribute`

```python
info: RealtimeEventInfo
```

컨텍스트처럼 모든 이벤트에 공통되는 정보입니다.

