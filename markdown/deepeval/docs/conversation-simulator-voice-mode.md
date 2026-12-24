<!-- 원문: https://deepeval.com/docs/conversation-simulator-voice-mode | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음성 모드

음성 모드를 사용하면 `ConversationSimulator`가 텍스트 챗봇 대신 **음성 에이전트**와 이야기할 수 있습니다. 애플리케이션을 `model_callback`으로 감싸는 대신 `VoiceConfig`를 전달합니다. 시뮬레이션된 각 사용자 턴은 소리 내어 말해져(텍스트 음성 변환) 실시간 연결로 에이전트에 스트리밍되고, 에이전트의 말로 된 응답은 녹음되고 전사되어(음성 텍스트 변환) 대화에 다시 들어갑니다.

결과는 텍스트 시뮬레이션에서 얻는 것과 같은 `ConversationalTestCase`의 리스트이며, `deepeval`의 멀티턴 지표에 바로 사용할 수 있습니다. 다만 모든 `Turn`에 실제로 말한 오디오도 담기고, 모든 어시스턴트 `Turn`에 에이전트가 응답하는 데 걸린 시간이 기록됩니다.

!!! tip "Tip"
    음성 평가가 처음인가요? 개념 섹션의 [음성](evaluation-voice.md)에서 음성 모델, 전송 방식, 커넥터, `ConversationalTestCase`의 음성 필드, 끼어들기 등 이 페이지의 바탕이 되는 개념을 설명합니다.

## 동작 방식

음성 모드에서도 시뮬레이터 모델은 여전히 사용자 역할을 하며 각 사용자 메시지를 텍스트로 생성합니다. 차이는 시뮬레이션된 사용자와 에이전트 사이에서 일어나는 일입니다.

- `tts_model`이 사용자 메시지를 음성으로 합성합니다.
- 오디오는 `connector`를 통해 음성 에이전트로 전송됩니다. 커넥터는 대화마다 실시간 통화 하나를 유지합니다(첫 턴 전에 연결하고 대화가 끝나면 연결을 해제합니다).
- 커넥터는 에이전트의 말로 된 응답을 포착하고 응답 지연 시간을 측정합니다.
- 커넥터가 자체적으로 전사 텍스트를 제공하지 않으면 `stt_model`이 응답 오디오를 전사합니다.
- 주고받은 양쪽의 내용이 대화의 `Turn`에 기록됩니다.

```mermaid
sequenceDiagram
    participant Simulator as ConversationSimulator
    participant TTS as tts_model
    participant Connector as connector
    participant Agent as Your Voice Agent
    participant STT as stt_model

    Simulator->>TTS: simulated user message (text)
    TTS-->>Simulator: user audio
    Simulator->>Connector: exchange_turn(user audio)
    Connector->>Agent: play audio over live call
    Agent-->>Connector: spoken reply
    Connector-->>Simulator: reply audio + latency_ms
    Simulator->>STT: reply audio
    STT-->>Simulator: assistant transcript
```

`LiveKitConnector`나 `WebRTCConnector` 같은 **전이중** 커넥터에서는 발신자가 말하는 동안에도 계속 들으므로, 에이전트가 턴 중간에 하는 말을 놓치지 않습니다. `CallbackVoiceConnector`처럼 두 목소리를 동시에 전달할 수 없는 커넥터에서는 양쪽이 번갈아 말합니다. 어느 쪽도 발신자가 끼어들게 하지는 않습니다. 끼어들기는 [끼어들기](conversation-simulator-voice-interruptions.md)를 참고하세요.

시뮬레이션된 쪽에서 누가 말하는지, 즉 목소리, 기질, 주변 소음은 골든의 [`Persona`](conversation-simulator-voice-personas.md)에서 옵니다.

시뮬레이션의 나머지, 즉 시나리오 기반 사용자 턴, [중지 로직](conversation-simulator-stopping-logic.md), [시뮬레이션 그래프](conversation-simulator-simulation-graph.md), [수명 주기 훅](conversation-simulator-lifecycle-hooks.md)은 텍스트 모드와 똑같이 작동합니다.

## 음성 모드 설정하기

`deepeval`의 `ConversationSimulator`에서 `voice_config`와 `model_callback`은 함께 사용할 수 없으므로 정확히 하나만 제공하세요.

먼저 배포된 음성 에이전트에 맞는 커넥터를 선택합니다. `deepeval`은 ElevenLabs 대화형 에이전트, LiveKit 에이전트, 호환되는 원시 오디오 WebSocket, 프로세스 내 Python 콜러블을 위한 커넥터를 제공합니다. 이 중 어느 것으로도 에이전트에 접근할 수 없을 때만 사용자 지정 커넥터를 구현하면 됩니다. [음성 커넥터](conversation-simulator-voice-connectors.md)를 참고하세요.

아래 예제는 기존 **ElevenLabs 대화형 에이전트**에 연결합니다. `ElevenLabsConnector`는 그 에이전트로 연결되는 다리이며, 시뮬레이터가 사용하는 TTS나 STT 모델이 아닙니다.

```python
from deepeval.voice import VoiceConfig, ElevenLabsConnector
from deepeval.simulator import ConversationSimulator

voice_config = VoiceConfig(
    connector=ElevenLabsConnector(agent_id="your-agent-id"),
    combine_audio_files=True,
)
simulator = ConversationSimulator(voice_config=voice_config)
```

`VoiceConfig`를 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **5개**입니다.

- `connector`: 음성 에이전트와 오디오를 주고받는 [`BaseVoiceConnector`](conversation-simulator-voice-connectors.md)입니다.
- [선택 사항] `tts_model`: 시뮬레이션된 사용자의 메시지를 말하는 [`DeepEvalBaseTTS`](#tts-and-stt-models)입니다. 기본값은 `OpenAITTSModel`입니다.
- [선택 사항] `stt_model`: 에이전트의 말로 된 응답을 전사하는 [`DeepEvalBaseSTT`](#tts-and-stt-models)입니다. 기본값은 `OpenAISTTModel`입니다.
- [선택 사항] `output_dir`: 대화 오디오 파일을 저장할 디렉터리 문자열이며, 오디오를 디스크에 쓰지 않으려면 `None`으로 설정합니다. 설정하지 않으면 `DEEPEVAL_VOICE_FOLDER` [환경 변수](environment-variables.md)를, 그다음 `".deepeval-voice-simulations"`를 사용합니다.
- [선택 사항] `combine_audio_files`: `True`로 설정하면(그리고 `output_dir`이 설정되어 있으면) 턴별 파일과 함께 전체 대화를 이어 붙인 WAV 하나도 쓰는 불리언입니다. `output_dir`이 `None`이면 효과가 없습니다. 기본값은 `True`입니다.
- [선택 사항] `record_call`: `True`로 설정하면 전체 통화를 양쪽 모두 실시간으로 일어난 그대로 녹음하고, 각 `ConversationalTestCase`의 [`audio`](#what-a-voice-simulation-produces)로 제공하는 불리언입니다. 기본값은 `False`입니다.

!!! info "Info"
    `combine_audio_files`는 각 `Turn`에 첨부된 클립을 이어 붙이므로 지표가 보는 내용을 정확히 담습니다. `record_call`은 전송 구간을 지나간 모든 프레임을 녹음합니다. 여기에는 턴이 되지 않은 에이전트 음성이 포함되고, 끼어들기 중에서는 발신자가 실제로 보낸 부분만 포함됩니다. 발신자는 왼쪽 채널, 에이전트는 오른쪽 채널에 담깁니다.

!!! tip "Tip"
    `VoiceConfig`의 커넥터는 `deepeval`이 에이전트에 접근하는 방법을 결정합니다. 각 `ConversationalGolden`의 [`Persona`](conversation-simulator-voice-personas.md)는 누가 전화하는지, 즉 목소리, 배경 소음, 끼어드는지 여부, 먼저 말하는지 여부, 언제 전화를 끊는지를 결정합니다.

!!! note "Note"
    음성 모드에는 `async_mode=True`(기본값)가 필요합니다. 최대 `max_concurrent`개의 통화가 동시에 실행되며, 각 통화는 전달한 커넥터의 자체 사본을 받으므로 두 통화가 세션을 공유하지 않습니다. 하나의 룸이나 통화에 묶인 커넥터(예: 고정된 `room`, `room_name`, `token`이 있는 `LiveKitConnector`)는 복사할 수 없습니다. 대신 새 커넥터를 만드는 함수를 전달하거나 `max_concurrent=1`로 설정하세요.

    ```python
    voice_config = VoiceConfig(
        connector=lambda: LiveKitConnector(agent_name="support-agent"),
    )
    ```

## TTS와 STT 모델

음성 모드에는 커넥터의 양쪽에 위치하는 두 가지 음성 모델이 등장합니다(이들이 LLM과 별개의 모델 계열이며 자체 기반 클래스를 갖는 이유는 [음성 개념](evaluation-voice.md#speech-models)을 참고하세요).

| 설정 필드 | 기반 클래스 | 역할 | 기본값 | 품질이 영향을 주는 부분 |
| --- | --- | --- | --- | --- |
| `tts_model` | `DeepEvalBaseTTS` | **시뮬레이션된 사용자의** 메시지를 에이전트에게 말함 | `OpenAITTSModel` (`gpt-4o-mini-tts`, `alloy`) | 에이전트가 듣는 내용. 불분명하거나 부자연스러운 음성은 에이전트 자체의 음성 인식을 저하시키고 전체 시뮬레이션을 왜곡합니다. |
| `stt_model` | `DeepEvalBaseSTT` | **에이전트의** 말로 된 응답을 `Turn.content`로 전사함 | `OpenAISTTModel` (`gpt-4o-transcribe`) | 전사 텍스트의 충실도. 모든 멀티턴 지표가 이 전사 텍스트를 심사하므로 STT 정확도가 평가 품질을 직접 제한합니다. |

커넥터가 이미 전사 텍스트를 전달하면 STT를 건너뜁니다. ElevenLabs를 포함한 일부 플랫폼은 오디오와 함께 에이전트의 전사 텍스트를 보냅니다. 전사 텍스트가 있으면 바로 `Turn.content`가 되고 해당 턴에서는 `stt_model`을 호출하지 않습니다.

음성 비용은 시뮬레이터 모델의 LLM 비용과 별도로 추적됩니다. 실행한 뒤 `simulator.tts_cost`와 `simulator.stt_cost`에 누적된 TTS 및 STT 지출이 담깁니다.

### 사용자 지정 음성 모델 사용하기

OpenAI 기본값은 편리하지만, 여기에서는 LLM 평가에서보다 전용 음성 제공자(Deepgram, AssemblyAI, ElevenLabs, Cartesia 등)가 더 중요한 경우가 많습니다. 전사 정확도가 지표가 대화를 얼마나 충실하게 보는지를 제한하므로 STT는 특히 그렇습니다. 전용 제공자를 사용하려면 해당 기반 클래스의 서브클래스를 만드세요.

```python
from deepeval.models.base_model import DeepEvalBaseTTS, DeepEvalBaseSTT
from deepeval.test_case import Audio

class MyTTSModel(DeepEvalBaseTTS):
    def synthesize(self, text: str, **kwargs) -> tuple[Audio, float | None]:
        audio_bytes = my_tts_provider.speak(text)
        return Audio.from_bytes(audio_bytes, mimeType="audio/wav"), None

    async def a_synthesize(self, text: str, **kwargs) -> tuple[Audio, float | None]:
        return self.synthesize(text, **kwargs)

    def load_model(self):
        return self

    def get_model_name(self) -> str:
        return "my-tts-model"

class MySTTModel(DeepEvalBaseSTT):
    def transcribe(self, audio: Audio, **kwargs) -> tuple[str, float | None]:
        return my_stt_provider.transcribe(audio.get_bytes()), None

    async def a_transcribe(self, audio: Audio, **kwargs) -> tuple[str, float | None]:
        return self.transcribe(audio, **kwargs)

    def load_model(self):
        return self

    def get_model_name(self) -> str:
        return "my-stt-model"
```

`synthesize`와 `transcribe`는 모두 결과와 선택적 비용의 튜플을 반환하며, 이 비용은 `tts_cost`/`stt_cost` 집계에 사용됩니다. 인스턴스를 `VoiceConfig(tts_model=MyTTSModel(), stt_model=MySTTModel(), ...)`에 전달하세요.

STT 모델에는 음성 전용 조절값인 `truncated_audio_pad_seconds`도 있습니다. [끼어들기](conversation-simulator-voice-interruptions.md)가 에이전트의 말을 단어 중간에서 끊으면, 자기회귀 전사기는 잘린 단어를 완성하고 문장에 구두점을 찍는 경향이 있어 발신자가 듣지 못한 말이 `Turn.content`에 들어갑니다. 침묵을 조금 덧붙이면 클립이 온전한 발화로 제시되어 이런 추측이 억제됩니다.

```python
class MySTTModel(DeepEvalBaseSTT):
    truncated_audio_pad_seconds = 0.3  # 0.0 (the default) transcribes as-is
```

이 패딩은 전사에만 사용하고 턴에 저장되는 오디오에는 사용하지 않으므로, 길이와 타이밍은 실제로 말한 그대로 유지됩니다. `OpenAISTTModel`은 `0.3`으로 설정합니다. 단어를 완성하지 않는 전사기에서는 `0.0`으로 두세요.

## 음성 시뮬레이션이 만들어 내는 것

시뮬레이션된 각 대화는 음성 데이터가 더해진 일반 `ConversationalTestCase`로 반환됩니다.

- `voice`가 `True`로 설정됩니다.
- 모든 사용자 `Turn`에는 에이전트에게 재생된 합성 `audio`가 담깁니다.
- 모든 어시스턴트 `Turn`에는 에이전트의 응답 `audio`, `content`에 담긴 전사 텍스트, `latency_ms`에 담긴 측정된 응답 시간이 있습니다.
- [끼어들기](conversation-simulator-voice-interruptions.md)를 활성화하면, 끼어들기로 중간에 끊긴 어시스턴트 턴에 `interrupted=True`가 설정됩니다. 좌절된 끼어들기는 사용자 턴의 `metadata`에도 나타날 수 있습니다.
- `record_call=True`이면 테스트 케이스의 `audio`에 전체 통화의 스테레오 WAV가 담깁니다. 발신자는 왼쪽 채널, 에이전트는 오른쪽 채널입니다.

`output_dir`이 `None`이 아니면 오디오를 디스크에도 씁니다. 턴마다 파일 하나, `combine_audio_files=True`이면 전체 대화를 합친 녹음, `record_call=True`이면 `deepeval-call-recording.wav`라는 전체 통화 녹음이 추가됩니다.

```text
.deepeval-voice-simulations/
└── simulation-2026-08-10_12-30-00/
    ├── deepeval-turn-1-user.wav
    ├── deepeval-turn-1-assistant.wav
    ├── deepeval-turn-2-user.wav
    ├── deepeval-turn-2-assistant.wav
    ├── deepeval-conversation.wav
    └── deepeval-call-recording.wav
```

한 번의 실행에서 여러 골든을 시뮬레이션하면, 각 대화는 골든의 `name`(이름이 없으면 `conversation-<index>`)을 딴 자체 하위 폴더를 갖습니다.

각 대화는 `deepeval.simulator`에서 에이전트와 발신자의 평균 및 최악 응답 시간이 담긴 `INFO` 줄 하나도 기록하므로, 모든 `Turn`을 열지 않고도 지연 시간을 읽을 수 있습니다.

코드를 바꾸지 않고 녹음을 다른 곳(임시 디스크나 저장소 바깥의 경로)에 보관하려면 `DEEPEVAL_VOICE_FOLDER`를 설정하세요. 명시적인 `VoiceConfig(output_dir=...)`는 이를 재정의하고, `DEEPEVAL_FILE_SYSTEM=READ_ONLY`는 둘 다 재정의해 아무것도 쓰지 않습니다.

!!! tip "Tip"
    출력이 표준 `ConversationalTestCase`이므로, 이미 텍스트에 사용하는 것과 같은 멀티턴 지표로 시뮬레이션된 음성 대화를 평가할 수 있습니다. 전사 텍스트는 각 `Turn`의 `content`에 있습니다.

## 자주 묻는 질문

??? question "음성 모드에서도 모델 콜백이 필요한가요?"
    아니요. `voice_config`가 `model_callback`을 대체하며, 둘 다 제공하면 오류가 발생합니다. 음성 모드에서 시뮬레이터는 Python 콜백 대신 `connector`를 통해 에이전트와 이야기합니다.

??? question "기본적으로 어떤 TTS와 STT 모델을 사용하나요?"
    OpenAI의 모델입니다. `OpenAITTSModel`이 시뮬레이션된 사용자의 말을 하고 `OpenAISTTModel`이 에이전트의 응답을 전사하며, 둘 다 `OPENAI_API_KEY`를 사용합니다. `DeepEvalBaseTTS`나 `DeepEvalBaseSTT`의 서브클래스를 만들어 `VoiceConfig`에 전달하면 어떤 사용자 지정 모델로든 바꿀 수 있습니다.

??? question "지연 시간은 어떻게 측정하나요?"
    커넥터는 사용자의 오디오를 보낸 시점부터 에이전트의 침묵이 아닌 첫 오디오까지의 시간을 측정해 어시스턴트 `Turn`의 `latency_ms`로 기록합니다. 턴의 끝을 감지하는 방법(침묵 임곗값, 턴 완료 이벤트)은 `VoiceProtocol`마다 정의되므로, 지연 시간은 프로토콜을 공유하는 커넥터끼리는 비교할 수 있지만 서로 다른 프로토콜 사이에서는 비교할 수 없습니다.

??? question "음성 시뮬레이션을 병렬로 실행할 수 있나요?"
    네. 최대 `max_concurrent`개의 통화가 동시에 실행되며, 각각 커넥터의 자체 사본을 사용합니다. 하나의 룸이나 통화에 묶인 커넥터는 통화가 시작되기 전에 오류와 함께 실행을 멈춥니다. 새 커넥터를 만드는 함수를 `VoiceConfig`에 전달하거나 `max_concurrent=1`로 설정하세요.

??? question "끼어들기도 턴 제한에 포함되나요?"
    네. 끼어들기 턴을 포함한 모든 사용자 턴이 `max_user_simulations`에 포함되므로, 끼어드는 페르소나는 더 적은 교환으로 제한에 도달합니다.

??? question "에이전트가 ElevenLabs나 LiveKit에 없어도 시뮬레이션할 수 있나요?"
    네. 음성 커넥터 페이지를 참고해 원시 오디오 에이전트에는 범용 `WebSocketConnector`를 사용하거나, 프로세스 내 콜러블을 `CallbackVoiceConnector`로 감싸거나, 다른 전송 방식에는 `BaseVoiceConnector`의 서브클래스를 만드세요.
