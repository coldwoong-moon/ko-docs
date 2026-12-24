<!-- 원문: https://openai.github.io/openai-agents-python/ref/models/openai_responses/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `OpenAI Responses model`

<a id="agents.models.openai_responses"></a>

### `OpenAIResponsesWebSocketOptions` {#agents.models.openai_responses.OpenAIResponsesWebSocketOptions}

기반 클래스: `TypedDict`

저수준 OpenAI Responses WebSocket 연결 옵션입니다.

소스 코드: [`agents/models/openai_responses.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_responses.py#L235-L257)

#### `ping_interval` {#agents.models.openai_responses.OpenAIResponsesWebSocketOptions.ping_interval}

`instance-attribute`

```python
ping_interval: NotRequired[float | None]
```

클라이언트가 보내는 keepalive ping 사이의 시간(초)입니다.

기반이 되는 ``websockets`` 라이브러리의 기본값은 보통 20.0입니다. keepalive ping을 비활성화하려면 ``None``으로 설정하세요.

#### `ping_timeout` {#agents.models.openai_responses.OpenAIResponsesWebSocketOptions.ping_timeout}

`instance-attribute`

```python
ping_timeout: NotRequired[float | None]
```

연결을 끊기 전에 pong 응답을 기다리는 시간(초)입니다.

ping은 활성화한 상태로 유지하되 지연 시간이 크게 급증할 때의 heartbeat 타임아웃을 비활성화하려면 ``None``으로 설정하세요.

#### `max_size` {#agents.models.openai_responses.OpenAIResponsesWebSocketOptions.max_size}

`instance-attribute`

```python
max_size: NotRequired[int | None]
```

수신 WebSocket 메시지의 최대 크기(바이트)입니다.

SDK의 기본값은 ``None``(제한 없음)입니다. 프록시 뒤나 메모리가 제한된 컨테이너에서 오래 실행되는 에이전트 프로세스의 메모리 사용량을 제한하려면 명시적인 바이트 제한을 설정하세요.

### `ResponsesWebSocketError` {#agents.models.openai_responses.ResponsesWebSocketError}

기반 클래스: `RuntimeError`

WebSocket 전송 오류 프레임에 대해 발생하는 오류입니다.

소스 코드: [`agents/models/openai_responses.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_responses.py#L423-L449)

### `OpenAIResponsesModel` {#agents.models.openai_responses.OpenAIResponsesModel}

기반 클래스: `Model`

OpenAI Responses API를 사용하는 `Model` 구현입니다.

소스 코드: [`agents/models/openai_responses.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_responses.py#L521-L1178)

<a id="agents.models.interface.Model.get_default_model_settings"></a>

#### `get_default_model_settings` {#agents.models.openai_responses.OpenAIResponsesModel.get_default_model_settings}

```python
get_default_model_settings() -> ModelSettings | None
```

이 모델의 기본값을 반환하거나, 에이전트의 암시적 기본값을 유지하려면 None을 반환합니다.

기본 구현은 문자열 ``model`` 이름을 노출하는 어댑터를 인식합니다. 네임스페이스가 포함된 식별자를 사용하는 어댑터는 표준 모델 이름을 사용하여 이를 재정의할 수 있습니다. 명시적인 에이전트 설정과 명시적인 모델 선택이 이 훅보다 우선합니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L47-L57)

<a id="agents.models.interface.Model.close"></a>

#### `close` {#agents.models.openai_responses.OpenAIResponsesModel.close}

`async`

```python
close() -> None
```

모델이 보유한 모든 리소스를 해제합니다.

지속 연결을 유지하는 모델은 이를 재정의할 수 있습니다. 기본 구현은 아무 작업도 하지 않습니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L74-L80)

#### `stream_response` {#agents.models.openai_responses.OpenAIResponsesModel.stream_response}

`async`

```python
stream_response(
    system_instructions: str | None,
    input: str | list[TResponseInputItem],
    model_settings: ModelSettings,
    tools: list[Tool],
    output_schema: AgentOutputSchemaBase | None,
    handoffs: list[Handoff],
    tracing: ModelTracing,
    previous_response_id: str | None = None,
    conversation_id: str | None = None,
    prompt: ResponsePromptParam | None = None,
) -> AsyncIterator[ResponseStreamEvent]
```

생성되는 대로 부분 메시지와 사용량 정보를 산출합니다.

소스 코드: [`agents/models/openai_responses.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_responses.py#L719-L873)

### `OpenAIResponsesWSModel` {#agents.models.openai_responses.OpenAIResponsesWSModel}

기반 클래스: `OpenAIResponsesModel`

WebSocket 전송을 통해 OpenAI Responses API를 사용하는 `Model` 구현입니다.

WebSocket 전송은 현재 `response.create` 프레임을 전송하며 항상 이벤트를 스트리밍합니다. `get_response()`는 종료 응답 이벤트를 받을 때까지 스트리밍된 이벤트를 소비하는 방식으로 구현됩니다. 성공한 WebSocket 응답은 현재 요청 ID를 노출하지 않으므로, 이 전송에서 `ModelResponse.request_id`는 `None`으로 남습니다.

소스 코드: [`agents/models/openai_responses.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_responses.py#L1181-L1905)

#### `get_default_model_settings` {#agents.models.openai_responses.OpenAIResponsesWSModel.get_default_model_settings}

```python
get_default_model_settings() -> ModelSettings | None
```

이 모델의 기본값을 반환하거나, 에이전트의 암시적 기본값을 유지하려면 None을 반환합니다.

기본 구현은 문자열 ``model`` 이름을 노출하는 어댑터를 인식합니다. 네임스페이스가 포함된 식별자를 사용하는 어댑터는 표준 모델 이름을 사용하여 이를 재정의할 수 있습니다. 명시적인 에이전트 설정과 명시적인 모델 선택이 이 훅보다 우선합니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L47-L57)

#### `stream_response` {#agents.models.openai_responses.OpenAIResponsesWSModel.stream_response}

`async`

```python
stream_response(
    system_instructions: str | None,
    input: str | list[TResponseInputItem],
    model_settings: ModelSettings,
    tools: list[Tool],
    output_schema: AgentOutputSchemaBase | None,
    handoffs: list[Handoff],
    tracing: ModelTracing,
    previous_response_id: str | None = None,
    conversation_id: str | None = None,
    prompt: ResponsePromptParam | None = None,
) -> AsyncIterator[ResponseStreamEvent]
```

생성되는 대로 부분 메시지와 사용량 정보를 산출합니다.

소스 코드: [`agents/models/openai_responses.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_responses.py#L719-L873)

#### `close` {#agents.models.openai_responses.OpenAIResponsesWSModel.close}

`async`

```python
close() -> None
```

지속 WebSocket 연결이 열려 있으면 닫습니다.

소스 코드: [`agents/models/openai_responses.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_responses.py#L1799-L1809)

### `Converter` {#agents.models.openai_responses.Converter}

소스 코드: [`agents/models/openai_responses.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/openai_responses.py#L1915-L2457)

