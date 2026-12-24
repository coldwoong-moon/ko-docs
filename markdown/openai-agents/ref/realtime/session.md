<!-- 원문: https://openai.github.io/openai-agents-python/ref/realtime/session/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `RealtimeSession`

<a id="agents.realtime.session.RealtimeSession"></a>

기반 클래스: `RealtimeModelListener`

실시간 모델에 대한 연결입니다. 모델의 이벤트를 스트리밍해 주며, 모델에 메시지와 오디오를 보낼 수 있게 합니다.

!!! example "Example"
    ```python
    runner = RealtimeRunner(agent)
    async with await runner.run() as session:
        # Send messages
        await session.send_message("Hello")
        await session.send_audio(audio_bytes)

        # Stream events
        async for event in session:
            if event.type == "audio":
                # Handle audio event
                pass
    ```

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L241-L2554)

### `model` {#agents.realtime.session.RealtimeSession.model}

`property`

```python
model: RealtimeModel
```

리스너를 추가하거나 기타 직접적인 상호작용을 위해 기반 모델에 접근합니다.

<a id="agents.realtime.session.RealtimeSession.__init__"></a>

### `__init__`

```python
__init__(
    model: RealtimeModel,
    agent: RealtimeAgent,
    context: TContext | None,
    model_config: RealtimeModelConfig | None = None,
    run_config: RealtimeRunConfig | None = None,
)
```

세션을 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model` | `RealtimeModel` | 사용할 모델입니다. | *필수* |
| `agent` | `RealtimeAgent` | 현재 에이전트입니다. | *필수* |
| `context` | `TContext \| None` | 컨텍스트 객체입니다. | *필수* |
| `model_config` | `RealtimeModelConfig \| None` | 모델 구성입니다. | `None` |
| `run_config` | `RealtimeRunConfig \| None` | 가드레일을 포함한 런타임 구성입니다. | `None` |

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L261-L333)

<a id="agents.realtime.session.RealtimeSession.__aenter__"></a>

### `__aenter__`

`async`

```python
__aenter__() -> RealtimeSession
```

모델에 연결하여 세션을 시작합니다. 이후 모델에서 이벤트를 스트리밍하고 모델에 메시지와 오디오를 보낼 수 있습니다.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L340-L436)

### `enter` {#agents.realtime.session.RealtimeSession.enter}

`async`

```python
enter() -> RealtimeSession
```

비동기 컨텍스트 관리자에 진입합니다. 이 메서드 대신 비동기 컨텍스트 관리자 패턴을 사용할 것을 강력히 권장합니다. 이 메서드를 사용하는 경우 작업이 끝나면 직접 `close()`를 호출해야 합니다.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L438-L443)

<a id="agents.realtime.session.RealtimeSession.__aexit__"></a>

### `__aexit__`

`async`

```python
__aexit__(_exc_type: Any, _exc_val: Any, _exc_tb: Any) -> None
```

세션을 종료합니다.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L445-L447)

<a id="agents.realtime.session.RealtimeSession.__aiter__"></a>

### `__aiter__`

`async`

```python
__aiter__() -> AsyncIterator[RealtimeSessionEvent]
```

세션의 이벤트를 반복합니다.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L449-L482)

### `close` {#agents.realtime.session.RealtimeSession.close}

`async`

```python
close() -> None
```

세션을 닫습니다.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L484-L500)

### `send_message` {#agents.realtime.session.RealtimeSession.send_message}

`async`

```python
send_message(message: RealtimeUserInput) -> None
```

모델에 메시지를 보냅니다.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L516-L518)

### `send_audio` {#agents.realtime.session.RealtimeSession.send_audio}

`async`

```python
send_audio(audio: bytes, *, commit: bool = False) -> None
```

모델에 원시 오디오 청크를 보냅니다.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L520-L522)

### `interrupt` {#agents.realtime.session.RealtimeSession.interrupt}

`async`

```python
interrupt() -> None
```

실행 중인 도구를 취소하지 않고 모델 생성과 오디오 재생을 중단합니다.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L524-L526)

### `update_agent` {#agents.realtime.session.RealtimeSession.update_agent}

`async`

```python
update_agent(agent: RealtimeAgent) -> None
```

모델이 설정 제출을 받아들인 후 활성 에이전트를 전환합니다.

독립적인 읽기 작업은 요청을 받은 시점에 진행 중인 제출을 기다립니다. 송신자를 차단하는 콜백은 이전에 커밋된 에이전트를 사용합니다. 제출을 차단하는 인라인 도구나 리스너는 이 세션을 재진입하여 갱신할 수 없습니다. 이러한 호출은 UserError를 발생시킵니다. 독립적인 갱신은 차례를 기다립니다. 설정 제출이 실패하거나 결과를 알 수 없는 상태로 취소되면 세션이 닫힙니다. 계속하기 전에 새 세션을 시작하세요.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L528-L542)

### `approve_tool_call` {#agents.realtime.session.RealtimeSession.approve_tool_call}

`async`

```python
approve_tool_call(call_id: str, *, always: bool = False) -> None
```

보류 중인 도구 호출을 승인하고 실행을 재개합니다.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L1337-L1385)

### `reject_tool_call` {#agents.realtime.session.RealtimeSession.reject_tool_call}

`async`

```python
reject_tool_call(
    call_id: str,
    *,
    always: bool = False,
    rejection_message: str | None = None,
) -> None
```

보류 중인 도구 호출을 거부하고 모델에 알립니다.

소스 코드: [`agents/realtime/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/session.py#L1387-L1432)

