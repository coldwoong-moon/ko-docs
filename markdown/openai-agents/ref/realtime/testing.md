<!-- 원문: https://openai.github.io/openai-agents-python/ref/realtime/testing/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Testing`

<a id="agents.realtime.testing"></a>

세션 테스트를 위한 결정론적 Realtime 모델 전송입니다.

### `RealtimeScriptError` {#agents.realtime.testing.RealtimeScriptError}

기반 클래스: `Exception`

유효하지 않거나 완전히 소비되지 않은 Realtime 스크립트의 기본 예외입니다.

소스 코드: [`agents/realtime/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/testing.py#L26-L27)

### `UnexpectedRealtimeSend` {#agents.realtime.testing.UnexpectedRealtimeSend}

기반 클래스: `RealtimeScriptError`

발신 이벤트가 스크립트의 다음 단계와 일치하지 않을 때 발생합니다.

소스 코드: [`agents/realtime/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/testing.py#L30-L42)

### `UnconsumedRealtimeSteps` {#agents.realtime.testing.UnconsumedRealtimeSteps}

기반 클래스: `RealtimeScriptError`

구성된 모든 전송 단계를 소비하기 전에 테스트가 끝날 때 발생합니다.

소스 코드: [`agents/realtime/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/testing.py#L45-L50)

### `RealtimeStep` {#agents.realtime.testing.RealtimeStep}

`dataclass`

예상되는 하나의 발신 이벤트와 그것이 트리거하는 정규화된 수신 이벤트입니다.

소스 코드: [`agents/realtime/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/testing.py#L58-L70)

### `RealtimeConnectCall` {#agents.realtime.testing.RealtimeConnectCall}

기반 클래스: `TypedDict`

하나의 Realtime 연결 호출에 대한, 자격 증명이 없는 스냅샷입니다.

소스 코드: [`agents/realtime/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/testing.py#L73-L81)

### `ScriptedRealtimeModel` {#agents.realtime.testing.ScriptedRealtimeModel}

기반 클래스: `RealtimeModel`

결정론적 전송 단계를 가진 인메모리 리스너 기반 Realtime 전송입니다.

소스 코드: [`agents/realtime/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/testing.py#L99-L383)

#### `listeners` {#agents.realtime.testing.ScriptedRealtimeModel.listeners}

`property`

```python
listeners: tuple[RealtimeModelListener, ...]
```

현재 등록된 리스너를 반환합니다.

#### `connect_calls` {#agents.realtime.testing.ScriptedRealtimeModel.connect_calls}

`property`

```python
connect_calls: tuple[RealtimeConnectCall, ...]
```

기록된 연결 호출의 분리된 스냅샷을 반환합니다.

#### `sent_events` {#agents.realtime.testing.ScriptedRealtimeModel.sent_events}

`property`

```python
sent_events: tuple[RealtimeModelSendEvent, ...]
```

기록된 발신 이벤트의 분리된 스냅샷을 반환합니다.

#### `remaining_steps` {#agents.realtime.testing.ScriptedRealtimeModel.remaining_steps}

`property`

```python
remaining_steps: int
```

남아 있는 예상 발신 전송의 개수를 반환합니다.

#### `emit` {#agents.realtime.testing.ScriptedRealtimeModel.emit}

`async`

```python
emit(*events: RealtimeModelEvent) -> None
```

정규화된 모델 이벤트를 현재의 모든 리스너에게 순서대로 전달합니다.

소스 코드: [`agents/realtime/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/testing.py#L204-L210)

<a id="agents.realtime.model.RealtimeModel.mark_session_update_unsent"></a>

#### `mark_session_update_unsent` {#agents.realtime.testing.ScriptedRealtimeModel.mark_session_update_unsent}

```python
mark_session_update_unsent(event: RealtimeModelSendSessionUpdate) -> None
```

세션 갱신 실패를 전파하기 전에 확정적인 거부를 보고합니다.

전송이 갱신이 전송되지 않았음을 보장하는 경우에만 원래 이벤트와 함께 send_event에서 이를 호출하세요. 이렇게 하면 이전 에이전트가 활성 상태로 유지되고 재시도할 수 있습니다. 그렇지 않으면 실패하거나 취소된 제출은 세션을 닫습니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L205-L215)

<a id="agents.realtime.model.RealtimeModel.blocking_delivery"></a>

#### `blocking_delivery` {#agents.realtime.testing.ScriptedRealtimeModel.blocking_delivery}

```python
blocking_delivery() -> AbstractContextManager[None]
```

이 모델에서 전송을 차단할 수 있는 리스너 전달을 표시합니다.

send_event가 별도의 워커가 이벤트 전달을 마치기를 기다리는 경우, 전송이 시작될 때 이미 진행 중인 콜백을 포함하여 해당 워커의 각 리스너 콜백을 다음과 같이 감싸세요.

```python
with self.blocking_delivery():
    await listener.on_event(event)
```

이렇게 하면 세션이 차단된 송신자를 기다리는 대신 재진입하는 에이전트 갱신을 거부할 수 있습니다. 송신자 태스크에서 직접 await하는 경우는 자동으로 표시됩니다. send_event가 하위 태스크를 기다리는 경우 그 콜백도 blocking_delivery로 감싸세요. 이러한 콜백은 이전 설정에서의 작업에만 사용하세요. 새 설정을 사용하는 호출은 독립적인 수신 루프에서 또는 send_event가 반환된 후에 전달하세요. 독립적인 수신 루프는 표시하지 않은 채로 두세요.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L217-L234)

#### `assert_complete` {#agents.realtime.testing.ScriptedRealtimeModel.assert_complete}

```python
assert_complete() -> None
```

예상된 발신 전송 단계가 소비되지 않고 남아 있으면 예외를 발생시킵니다.

소스 코드: [`agents/realtime/testing.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/testing.py#L236-L242)

