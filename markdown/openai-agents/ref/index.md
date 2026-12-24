<!-- 원문: https://openai.github.io/openai-agents-python/ref/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# Agents 모듈

<a id="agents"></a>

<a id="agents.responses_websocket_session.ResponsesWebSocketSession"></a>

### `ResponsesWebSocketSession` {#agents.ResponsesWebSocketSession}

`dataclass`

WebSocket을 지원하는 공유 OpenAI 제공자에 실행을 고정하는 헬퍼입니다.

소스 코드: [`agents/responses_websocket_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/responses_websocket_session.py#L23-L86)

<a id="agents.responses_websocket_session.ResponsesWebSocketSession.aclose"></a>

#### `aclose` {#agents.ResponsesWebSocketSession.aclose}

`async`

```python
aclose() -> None
```

캐시된 제공자 모델 리소스(WebSocket 연결 포함)를 닫습니다.

소스 코드: [`agents/responses_websocket_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/responses_websocket_session.py#L54-L56)

<a id="agents.responses_websocket_session.ResponsesWebSocketSession.run"></a>

#### `run` {#agents.ResponsesWebSocketSession.run}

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

<a id="agents.responses_websocket_session.ResponsesWebSocketSession.run_streamed"></a>

#### `run_streamed` {#agents.ResponsesWebSocketSession.run_streamed}

```python
run_streamed(
    starting_agent: Agent[Any],
    input: str | list[TResponseInputItem] | RunState[Any],
    **kwargs: Any,
) -> RunResultStreaming
```

세션의 공유 ``RunConfig``로 ``Runner.run_streamed``를 호출합니다.

소스 코드: [`agents/responses_websocket_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/responses_websocket_session.py#L78-L86)

### `set_default_openai_key` {#agents.set_default_openai_key}

```python
set_default_openai_key(key: str, use_for_tracing: bool = True) -> None
```

LLM 요청(및 선택적으로 tracing())에 사용할 기본 OpenAI API 키를 설정합니다. 이는 OPENAI_API_KEY 환경 변수가 아직 설정되지 않은 경우에만 필요합니다.

제공하면 OPENAI_API_KEY 환경 변수 대신 이 키가 사용됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `key` | `str` | 사용할 OpenAI 키입니다. | *필수* |
| `use_for_tracing` | `bool` | 트레이스를 OpenAI로 보내는 데도 이 키를 사용할지 여부입니다. 기본값은 True입니다. False이면 OPENAI_API_KEY 환경 변수를 설정하거나, 추적에 사용할 API 키로 set_tracing_export_api_key()를 호출해야 합니다. | `True` |

소스 코드: [`agents/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/__init__.py#L282-L294)

### `set_default_openai_client` {#agents.set_default_openai_client}

```python
set_default_openai_client(
    client: AsyncOpenAI,
    use_for_tracing: bool = True,
) -> None
```

LLM 요청 및/또는 추적에 사용할 기본 OpenAI 클라이언트를 설정합니다. 제공하면 기본 OpenAI 클라이언트 대신 이 클라이언트가 사용됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `client` | `AsyncOpenAI` | 사용할 OpenAI 클라이언트입니다. | *필수* |
| `use_for_tracing` | `bool` | 이 클라이언트의 API 키를 트레이스 업로드에 사용할지 여부입니다. False이면 OPENAI_API_KEY 환경 변수를 설정하거나, 추적에 사용할 API 키로 set_tracing_export_api_key()를 호출해야 합니다. | `True` |

소스 코드: [`agents/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/__init__.py#L297-L307)

### `set_default_openai_api` {#agents.set_default_openai_api}

```python
set_default_openai_api(api: Literal['chat_completions', 'responses']) -> None
```

OpenAI LLM 요청에 사용할 기본 API를 설정합니다. 기본적으로 responses API를 사용하지만, 대신 chat completions API를 사용하도록 설정할 수 있습니다.

소스 코드: [`agents/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/__init__.py#L310-L314)

### `set_default_openai_responses_transport` {#agents.set_default_openai_responses_transport}

```python
set_default_openai_responses_transport(
    transport: Literal['http', 'websocket'],
) -> None
```

OpenAI Responses API 요청의 기본 전송 방식을 설정합니다.

기본적으로 Responses API는 HTTP 전송을 사용합니다. OpenAI 제공자가 Responses 모델을 해석할 때 WebSocket 전송을 사용하려면 이를 ``"websocket"``으로 설정하세요.

소스 코드: [`agents/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/__init__.py#L317-L323)

<a id="agents.tracing.set_tracing_export_api_key"></a>

### `set_tracing_export_api_key` {#agents.set_tracing_export_api_key}

```python
set_tracing_export_api_key(api_key: str) -> None
```

백엔드 익스포터의 OpenAI API 키를 설정합니다.

소스 코드: [`agents/tracing/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/__init__.py#L142-L146)

<a id="agents.tracing.set_tracing_disabled"></a>

### `set_tracing_disabled` {#agents.set_tracing_disabled}

```python
set_tracing_disabled(disabled: bool) -> None
```

추적을 전역적으로 비활성화할지 여부를 설정합니다.

소스 코드: [`agents/tracing/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/__init__.py#L135-L139)

<a id="agents.tracing.set_trace_processors"></a>

### `set_trace_processors` {#agents.set_trace_processors}

```python
set_trace_processors(processors: list[TracingProcessor]) -> None
```

트레이스 프로세서의 리스트를 설정합니다. 현재 프로세서 리스트를 대체합니다.

소스 코드: [`agents/tracing/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tracing/__init__.py#L103-L107)

### `enable_verbose_stdout_logging` {#agents.enable_verbose_stdout_logging}

```python
enable_verbose_stdout_logging() -> None
```

표준 출력으로 상세 로깅을 활성화합니다. 디버깅에 유용합니다.

소스 코드: [`agents/__init__.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/__init__.py#L349-L367)

