<!-- 원문: https://openai.github.io/openai-agents-python/ref/tracing/span_data/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Span data`

<a id="agents.tracing.span_data"></a>

### `SpanData` {#agents.tracing.span_data.SpanData}

기반 클래스: `abc.ABC`

트레이스의 스팬 데이터를 나타냅니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L11-L25)

#### `type` {#agents.tracing.span_data.SpanData.type}

`property` `abstractmethod`

```python
type: str
```

스팬의 타입을 반환합니다.

#### `export` {#agents.tracing.span_data.SpanData.export}

`abstractmethod`

```python
export() -> dict[str, Any]
```

스팬 데이터를 딕셔너리로 내보냅니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L16-L19)

### `AgentSpanData` {#agents.tracing.span_data.AgentSpanData}

기반 클래스: `SpanData`

트레이스의 에이전트 스팬을 나타냅니다. 이름, 핸드오프, 도구, 출력 타입을 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L28-L61)

### `TaskSpanData` {#agents.tracing.span_data.TaskSpanData}

기반 클래스: `SpanData`

한 번의 최상위 Runner 실행을 나타냅니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L64-L95)

### `TurnSpanData` {#agents.tracing.span_data.TurnSpanData}

기반 클래스: `SpanData`

에이전트 루프의 한 턴을 나타냅니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L98-L132)

### `FunctionSpanData` {#agents.tracing.span_data.FunctionSpanData}

기반 클래스: `SpanData`

트레이스의 함수 스팬을 나타냅니다. 입력, 출력, MCP 데이터(해당하는 경우)를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L135-L166)

### `GenerationSpanData` {#agents.tracing.span_data.GenerationSpanData}

기반 클래스: `SpanData`

트레이스의 생성 스팬을 나타냅니다. 입력, 출력, 모델, 모델 구성, 사용량, 선택적 도구 정의를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L169-L213)

### `ResponseSpanData` {#agents.tracing.span_data.ResponseSpanData}

기반 클래스: `SpanData`

트레이스의 응답 스팬을 나타냅니다. 응답과 입력을 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L216-L246)

### `HandoffSpanData` {#agents.tracing.span_data.HandoffSpanData}

기반 클래스: `SpanData`

트레이스의 핸드오프 스팬을 나타냅니다. 원본 에이전트와 대상 에이전트를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L249-L270)

### `CustomSpanData` {#agents.tracing.span_data.CustomSpanData}

기반 클래스: `SpanData`

트레이스의 사용자 정의 스팬을 나타냅니다. 이름과 데이터 프로퍼티 모음을 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L273-L294)

### `GuardrailSpanData` {#agents.tracing.span_data.GuardrailSpanData}

기반 클래스: `SpanData`

트레이스의 가드레일 스팬을 나타냅니다. 이름과 트리거 상태를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L297-L318)

### `TranscriptionSpanData` {#agents.tracing.span_data.TranscriptionSpanData}

기반 클래스: `SpanData`

트레이스의 전사 스팬을 나타냅니다. 입력, 출력, 모델, 모델 구성을 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L321-L363)

### `SpeechSpanData` {#agents.tracing.span_data.SpeechSpanData}

기반 클래스: `SpanData`

트레이스의 음성 스팬을 나타냅니다. 입력, 출력, 모델, 모델 구성, 첫 콘텐츠 타임스탬프를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L366-L405)

### `SpeechGroupSpanData` {#agents.tracing.span_data.SpeechGroupSpanData}

기반 클래스: `SpanData`

트레이스의 음성 그룹 스팬을 나타냅니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L408-L429)

### `MCPListToolsSpanData` {#agents.tracing.span_data.MCPListToolsSpanData}

기반 클래스: `SpanData`

트레이스의 MCP 도구 목록 스팬을 나타냅니다. 서버와 결과를 포함합니다.

소스 코드: [`agents/tracing/span_data.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/span_data.py#L432-L456)

