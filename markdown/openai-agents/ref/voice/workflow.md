<!-- 원문: https://openai.github.io/openai-agents-python/ref/voice/workflow/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Workflow`

<a id="agents.voice.workflow"></a>

### `VoiceWorkflowBase` {#agents.voice.workflow.VoiceWorkflowBase}

기반 클래스: `abc.ABC`

음성 워크플로의 기본 클래스입니다. `run` 메서드를 구현해야 합니다. "워크플로"는 전사를 받아, 텍스트 음성 변환 모델이 음성으로 바꿀 텍스트를 산출하는 임의의 코드입니다. 대부분의 경우 `Agent`를 만들고 `Runner.run_streamed()`로 실행하여 스트림의 텍스트 이벤트 일부 또는 전부를 반환하게 됩니다. `VoiceWorkflowHelper` 클래스를 사용하면 스트림에서 텍스트 이벤트를 추출하는 데 도움이 됩니다. 단일 시작 에이전트가 있고 사용자 정의 로직이 없는 간단한 워크플로라면 `SingleAgentVoiceWorkflow`를 직접 사용할 수 있습니다.

소스 코드: [`agents/voice/workflow.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/workflow.py#L13-L41)

#### `run` {#agents.voice.workflow.VoiceWorkflowBase.run}

`abstractmethod`

```python
run(transcription: str) -> AsyncIterator[str]
```

음성 워크플로를 실행합니다. 입력 전사를 받으며, 사용자에게 말할 텍스트를 산출해야 합니다. 여기에서 원하는 로직을 실행할 수 있습니다. 대부분의 경우 최종 로직은 `Runner.run_streamed()`를 호출하고 스트림의 텍스트 이벤트를 산출하는 것입니다.

소스 코드: [`agents/voice/workflow.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/workflow.py#L25-L33)

#### `on_start` {#agents.voice.workflow.VoiceWorkflowBase.on_start}

`async`

```python
on_start() -> AsyncIterator[str]
```

사용자 입력을 받기 전에 실행되는 선택적 메서드입니다. TTS를 통해 인사말이나 안내를 전달하는 데 사용할 수 있습니다. 기본적으로 아무 작업도 하지 않습니다.

소스 코드: [`agents/voice/workflow.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/workflow.py#L35-L41)

### `VoiceWorkflowHelper` {#agents.voice.workflow.VoiceWorkflowHelper}

소스 코드: [`agents/voice/workflow.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/workflow.py#L44-L53)

#### `stream_text_from` {#agents.voice.workflow.VoiceWorkflowHelper.stream_text_from}

`classmethod` `async`

```python
stream_text_from(result: RunResultStreaming) -> AsyncIterator[str]
```

`RunResultStreaming` 객체를 감싸 스트림의 텍스트 이벤트를 산출합니다.

소스 코드: [`agents/voice/workflow.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/workflow.py#L45-L53)

### `SingleAgentWorkflowCallbacks` {#agents.voice.workflow.SingleAgentWorkflowCallbacks}

소스 코드: [`agents/voice/workflow.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/workflow.py#L56-L59)

#### `on_run` {#agents.voice.workflow.SingleAgentWorkflowCallbacks.on_run}

```python
on_run(workflow: SingleAgentVoiceWorkflow, transcription: str) -> None
```

워크플로가 실행될 때 호출됩니다.

소스 코드: [`agents/voice/workflow.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/workflow.py#L57-L59)

### `SingleAgentVoiceWorkflow` {#agents.voice.workflow.SingleAgentVoiceWorkflow}

기반 클래스: `VoiceWorkflowBase`

단일 에이전트를 실행하는 간단한 음성 워크플로입니다. 각 전사와 결과가 입력 기록에 추가됩니다. 더 복잡한 워크플로(예: 여러 Runner 호출, 사용자 정의 메시지 기록, 사용자 정의 로직, 사용자 정의 구성)의 경우 `VoiceWorkflowBase`의 서브클래스를 만들고 자체 로직을 구현하세요.

소스 코드: [`agents/voice/workflow.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/workflow.py#L62-L113)

#### `on_start` {#agents.voice.workflow.SingleAgentVoiceWorkflow.on_start}

`async`

```python
on_start() -> AsyncIterator[str]
```

사용자 입력을 받기 전에 실행되는 선택적 메서드입니다. TTS를 통해 인사말이나 안내를 전달하는 데 사용할 수 있습니다. 기본적으로 아무 작업도 하지 않습니다.

소스 코드: [`agents/voice/workflow.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/workflow.py#L35-L41)

<a id="agents.voice.workflow.SingleAgentVoiceWorkflow.__init__"></a>

#### `__init__`

```python
__init__(
    agent: Agent[TContext],
    callbacks: SingleAgentWorkflowCallbacks | None = None,
    *,
    context: TContext | None = None,
)
```

새 단일 에이전트 음성 워크플로를 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `agent` | `Agent[TContext]` | 실행할 에이전트입니다. | *필수* |
| `callbacks` | `SingleAgentWorkflowCallbacks \| None` | 워크플로 중에 호출할 선택적 콜백입니다. | `None` |
| `context` | `TContext \| None` | 모든 에이전트 실행에 전달되는 선택적 애플리케이션 컨텍스트입니다. | `None` |

소스 코드: [`agents/voice/workflow.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/voice/workflow.py#L69-L86)

