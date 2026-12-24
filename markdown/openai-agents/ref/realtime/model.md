<!-- 원문: https://openai.github.io/openai-agents-python/ref/realtime/model/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Model`

<a id="agents.realtime.model"></a>

### `RealtimePlaybackState` {#agents.realtime.model.RealtimePlaybackState}

기반 클래스: `TypedDict`

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L49-L57)

#### `current_item_id` {#agents.realtime.model.RealtimePlaybackState.current_item_id}

`instance-attribute`

```python
current_item_id: str | None
```

현재 재생 중인 항목의 항목 ID입니다.

#### `current_item_content_index` {#agents.realtime.model.RealtimePlaybackState.current_item_content_index}

`instance-attribute`

```python
current_item_content_index: int | None
```

현재 재생 중인 항목 콘텐츠의 인덱스입니다.

#### `elapsed_ms` {#agents.realtime.model.RealtimePlaybackState.elapsed_ms}

`instance-attribute`

```python
elapsed_ms: float | None
```

재생된 오디오의 밀리초 수입니다.

### `RealtimePlaybackTracker` {#agents.realtime.model.RealtimePlaybackTracker}

사용자 정의 재생 로직이 있거나 오디오가 지연되거나 다른 속도로 재생될 것으로 예상되는 경우, RealtimePlaybackTracker의 인스턴스를 만들어 세션에 전달하세요. 오디오 재생 진행 상황을 추적하고 사용자가 오디오를 일부 재생했을 때 `on_play_bytes` 또는 `on_play_ms`를 호출하는 것은 직접 해야 합니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L60-L126)

#### `on_play_bytes` {#agents.realtime.model.RealtimePlaybackTracker.on_play_bytes}

```python
on_play_bytes(item_id: str, item_content_index: int, bytes: bytes) -> None
```

오디오를 일부 재생했을 때 직접 호출합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `item_id` | `str` | 재생되는 오디오의 항목 ID입니다. | *필수* |
| `item_content_index` | `int` | `item.content`에서 오디오 콘텐츠의 인덱스입니다. | *필수* |
| `bytes` | `bytes` | 완전히 재생된 오디오 바이트입니다. | *필수* |

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L72-L81)

#### `on_play_ms` {#agents.realtime.model.RealtimePlaybackTracker.on_play_ms}

```python
on_play_ms(item_id: str, item_content_index: int, ms: float) -> None
```

오디오를 일부 재생했을 때 직접 호출합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `item_id` | `str` | 재생되는 오디오의 항목 ID입니다. | *필수* |
| `item_content_index` | `int` | `item.content`에서 오디오 콘텐츠의 인덱스입니다. | *필수* |
| `ms` | `float` | 재생된 오디오의 밀리초 수입니다. | *필수* |

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L83-L96)

#### `on_interrupted` {#agents.realtime.model.RealtimePlaybackTracker.on_interrupted}

```python
on_interrupted() -> None
```

오디오 재생이 중단되었을 때 모델이 호출합니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L98-L101)

#### `set_audio_format` {#agents.realtime.model.RealtimePlaybackTracker.set_audio_format}

```python
set_audio_format(format: RealtimeAudioFormat) -> None
```

오디오 형식을 설정하기 위해 모델이 호출합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `format` | `RealtimeAudioFormat` | 사용할 오디오 형식입니다. | *필수* |

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L103-L109)

#### `get_state` {#agents.realtime.model.RealtimePlaybackTracker.get_state}

```python
get_state() -> RealtimePlaybackState
```

현재 재생 상태를 가져오기 위해 모델이 호출합니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L111-L126)

### `RealtimeModelListener` {#agents.realtime.model.RealtimeModelListener}

기반 클래스: `abc.ABC`

실시간 전송 이벤트의 리스너입니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L129-L135)

#### `on_event` {#agents.realtime.model.RealtimeModelListener.on_event}

`abstractmethod` `async`

```python
on_event(event: RealtimeModelEvent) -> None
```

실시간 전송이 이벤트를 내보낼 때 호출됩니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L132-L135)

### `RealtimeModelConfig` {#agents.realtime.model.RealtimeModelConfig}

기반 클래스: `TypedDict`

실시간 모델에 연결하기 위한 옵션입니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L138-L179)

#### `api_key` {#agents.realtime.model.RealtimeModelConfig.api_key}

`instance-attribute`

```python
api_key: NotRequired[str | Callable[[], MaybeAwaitable[str]]]
```

연결할 때 사용할 API 키(또는 키를 반환하는 함수)입니다. 설정하지 않으면 모델은 합리적인 기본값을 사용하려고 시도합니다. 예를 들어 OpenAI Realtime 모델은 `OPENAI_API_KEY` 환경 변수를 사용하려고 시도합니다.

#### `url` {#agents.realtime.model.RealtimeModelConfig.url}

`instance-attribute`

```python
url: NotRequired[str]
```

연결할 때 사용할 URL입니다. 설정하지 않으면 모델은 합리적인 기본값을 사용합니다. 예를 들어 OpenAI Realtime 모델은 기본 OpenAI WebSocket URL을 사용합니다.

#### `headers` {#agents.realtime.model.RealtimeModelConfig.headers}

`instance-attribute`

```python
headers: NotRequired[dict[str, str]]
```

연결할 때 사용할 헤더입니다. 설정하지 않으면 모델은 합리적인 기본값을 사용합니다. 이를 설정하면 authorization 헤더가 내부적으로 설정되지 않는다는 점에 유의하세요. 예를 들어 Azure OpenAI Realtime WebSocket 연결에는 {"api-key": "your api key here"}를 사용합니다.

#### `initial_model_settings` {#agents.realtime.model.RealtimeModelConfig.initial_model_settings}

`instance-attribute`

```python
initial_model_settings: NotRequired[RealtimeSessionModelSettings]
```

연결할 때 사용할 초기 모델 설정입니다.

#### `playback_tracker` {#agents.realtime.model.RealtimeModelConfig.playback_tracker}

`instance-attribute`

```python
playback_tracker: NotRequired[RealtimePlaybackTracker]
```

오디오 재생 진행 상황을 추적할 때 사용할 재생 추적기입니다. 설정하지 않으면 모델은 오디오가 실시간 속도로 즉시 재생된다고 가정하는 기본 구현을 사용합니다.

재생 추적기는 중단을 처리하는 데 유용합니다. 모델은 실시간 재생 속도보다 훨씬 빠르게 오디오를 생성합니다. 따라서 중단이 발생하면 사용자에게 오디오가 얼마나 재생되었는지 모델이 아는 것이 유용합니다. 지연 시간이 짧은 시나리오에서는 오디오가 실시간 속도로 즉시 재생된다고 가정해도 괜찮습니다. 그러나 전화 통화나 기타 원격 상호작용 같은 시나리오에서는 오디오가 사용자에게 재생되는 시점을 모델에 알려 주는 재생 추적기를 설정할 수 있습니다.

#### `call_id` {#agents.realtime.model.RealtimeModelConfig.call_id}

`instance-attribute`

```python
call_id: NotRequired[str]
```

새 세션을 만드는 대신 기존 실시간 통화에 연결합니다.

제공하면 전송은 모델 이름 대신 `call_id` 쿼리 문자열 매개변수를 사용하여 연결합니다. 이 저장소에서 이 흐름에 대해 제공되는 예제는 Realtime Calls API를 통한 SIP입니다.

### `RealtimeModel` {#agents.realtime.model.RealtimeModel}

기반 클래스: `abc.ABC`

실시간 모델에 연결하고 이벤트를 송수신하기 위한 인터페이스입니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L182-L258)

#### `connect` {#agents.realtime.model.RealtimeModel.connect}

`abstractmethod` `async`

```python
connect(options: RealtimeModelConfig) -> None
```

모델에 대한 연결을 수립하고 유지합니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L185-L188)

#### `add_listener` {#agents.realtime.model.RealtimeModel.add_listener}

`abstractmethod`

```python
add_listener(listener: RealtimeModelListener) -> None
```

모델에 리스너를 추가합니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L190-L193)

#### `remove_listener` {#agents.realtime.model.RealtimeModel.remove_listener}

`abstractmethod`

```python
remove_listener(listener: RealtimeModelListener) -> None
```

모델에서 리스너를 제거합니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L195-L198)

#### `send_event` {#agents.realtime.model.RealtimeModel.send_event}

`abstractmethod` `async`

```python
send_event(event: RealtimeModelSendEvent) -> None
```

모델에 이벤트를 보냅니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L200-L203)

#### `mark_session_update_unsent` {#agents.realtime.model.RealtimeModel.mark_session_update_unsent}

```python
mark_session_update_unsent(event: RealtimeModelSendSessionUpdate) -> None
```

세션 갱신 실패를 전파하기 전에 확정적인 거부를 보고합니다.

전송이 갱신이 전송되지 않았음을 보장하는 경우에만 원래 이벤트와 함께 send_event에서 이를 호출하세요. 이렇게 하면 이전 에이전트가 활성 상태로 유지되고 재시도할 수 있습니다. 그렇지 않으면 실패하거나 취소된 제출은 세션을 닫습니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L205-L215)

#### `blocking_delivery` {#agents.realtime.model.RealtimeModel.blocking_delivery}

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

#### `send_event_if` {#agents.realtime.model.RealtimeModel.send_event_if}

`async`

```python
send_event_if(
    event: RealtimeModelSendEvent,
    send_if: Callable[[], bool],
) -> bool
```

전송의 커밋 경계에서 조건부로 이벤트를 보냅니다.

조건부 전송을 지원하는 사용자 정의 전송은 이 메서드를 재정의하고 실제 이벤트 커밋 경계에서 ``send_if``를 다시 확인하거나 직렬화해야 합니다. 그 await 전에 별도로 확인하는 것은 원자적이지 않으므로, 기본 구현은 ``send_event``를 호출하지 않고 ``False``를 반환합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool` | 이벤트가 커밋되었으면 ``True``, 조건이 false가 되었거나 전송이 조건부 전송을 구현하지 않으면 ``False``입니다. |

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L236-L249)

#### `close` {#agents.realtime.model.RealtimeModel.close}

`abstractmethod` `async`

```python
close() -> None
```

세션을 닫습니다.

소스 코드: [`agents/realtime/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/model.py#L255-L258)

