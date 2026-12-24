<!-- 원문: https://openai.github.io/openai-agents-python/ref/responses_websocket_session/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Responses WebSocket Session`

<a id="agents.responses_websocket_session"></a>

### `ResponsesWebSocketSession` {#agents.responses_websocket_session.ResponsesWebSocketSession}

`dataclass`

WebSocket을 지원하는 공유 OpenAI 제공자에 실행을 고정하는 헬퍼입니다.

소스 코드: [`agents/responses_websocket_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/responses_websocket_session.py#L23-L86)

#### `aclose` {#agents.responses_websocket_session.ResponsesWebSocketSession.aclose}

`async`

```python
aclose() -> None
```

캐시된 제공자 모델 리소스(WebSocket 연결 포함)를 닫습니다.

소스 코드: [`agents/responses_websocket_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/responses_websocket_session.py#L54-L56)

#### `run` {#agents.responses_websocket_session.ResponsesWebSocketSession.run}

`async`

```python
run(
    starting_agent: Agent[Any],
    input: str | list[TResponseInputItem] | RunState[Any],
    **kwargs: Any,
) -> RunResult
```

세션의 공유 ``RunConfig``로 ``Runner.run``을 호출합니다.

소스 코드: [`agents/responses_websocket_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/responses_websocket_session.py#L68-L76)

#### `run_streamed` {#agents.responses_websocket_session.ResponsesWebSocketSession.run_streamed}

```python
run_streamed(
    starting_agent: Agent[Any],
    input: str | list[TResponseInputItem] | RunState[Any],
    **kwargs: Any,
) -> RunResultStreaming
```

세션의 공유 ``RunConfig``로 ``Runner.run_streamed``를 호출합니다.

소스 코드: [`agents/responses_websocket_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/responses_websocket_session.py#L78-L86)

### `responses_websocket_session` {#agents.responses_websocket_session.responses_websocket_session}

`async`

```python
responses_websocket_session(
    *,
    api_key: str | None = None,
    base_url: str | None = None,
    websocket_base_url: str | None = None,
    organization: str | None = None,
    project: str | None = None,
    openai_prefix_mode: MultiProviderOpenAIPrefixMode = 'alias',
    unknown_prefix_mode: MultiProviderUnknownPrefixMode = 'error',
    responses_websocket_options: OpenAIResponsesWebSocketOptions | None = None,
) -> AsyncIterator[ResponsesWebSocketSession]
```

여러 Runner 호출을 위한 공유 OpenAI Responses WebSocket 세션을 만듭니다.

이 헬퍼는 하나의 공유 ``OpenAIProvider``를 가진 WebSocket 구성 ``MultiProvider``를 기반으로 하는, 하나의 공유 ``RunConfig``를 주입하는 세션 객체를 반환합니다. 이를 통해 접두사 기반 모델 라우팅(예: ``openai/gpt-6.2-sol``)을 유지하면서, 턴 사이와 동일한 ``run_config``를 상속하는 중첩된 도구로서의 에이전트 실행에 걸쳐 WebSocket 연결을 활성 상태로 유지합니다.

구성된 OpenAI 호환 엔드포인트가 SDK의 기존 라우팅 접두사 동작 대신 네임스페이스가 포함된 모델 ID 문자열을 그대로 기대하는 경우 ``openai_prefix_mode="model_id"`` 및/또는 ``unknown_prefix_mode="model_id"``를 사용하세요.

``ping_interval`` 및 ``ping_timeout`` 같은 저수준 WebSocket keepalive 동작을 사용자 정의하려면 ``responses_websocket_options``를 전달하세요.

컨텍스트를 종료하기 전에 스트리밍 이터레이터를 모두 소비하거나 닫으세요. WebSocket 요청이 아직 진행 중일 때 컨텍스트를 종료하면 공유 연결이 강제로 닫힐 수 있습니다.

소스 코드: [`agents/responses_websocket_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/responses_websocket_session.py#L89-L139)

