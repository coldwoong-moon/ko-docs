<!-- 원문: https://deepeval.com/docs/conversation-simulator-voice-personas | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 페르소나

`Persona`는 **시뮬레이션된 사용자가 누구이고, 어떻게 행동하며, 어떻게 들리는지**를 정의합니다.

페르소나는 `ConversationalGolden`과 짝을 이룹니다. 페르소나는 *누가* 전화하는지이고, 골든의 `scenario`와 `expected_outcome`은 그 사람이 *무엇을* 하려는지입니다.

```python
from deepeval.dataset import ConversationalGolden, Persona

golden = ConversationalGolden(
    scenario="Andy Byron wants to purchase a VIP ticket to a Coldplay concert.",
    expected_outcome="Successful purchase of a ticket.",
    persona=Persona(characteristics="Something."),
)
```

!!! note "Note"
    특성은 페르소나에, 과제는 골든에 두세요. "You are impatient and talk over people"은 `characteristics`에, "buy a VIP ticket"은 `scenario`에 들어갑니다. 둘을 섞으면 페르소나를 한 번밖에 쓸 수 없습니다. 같은 발신자를 여러 시나리오에, 같은 시나리오를 여러 발신자에게 실행하는 것이 핵심입니다.

## 페르소나 만들기

```python
from deepeval.dataset import Persona

persona = Persona(
    name="Andy Byron",
    characteristics="You are the CEO of Astronomer. You are curt and used to being deferred to. You speak in short sentences and interrupt long explanations.",
    voice="onyx",
)
```

`Persona`를 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **9개**입니다.

- `characteristics`: 사용자의 인구통계학적 특성, 성격, 감정 변화, 말하는 방식을 설명하는 프롬프트 문자열입니다.
- [선택 사항] `name`: 발신자의 이름 문자열입니다. 기본값은 `None`입니다.
- [선택 사항] `metadata`: 시뮬레이터가 활용할 수 있는, 발신자에 관한 구조화된 사실(계좌 번호, 이력서, 주문)의 딕셔너리입니다. 기본값은 `None`입니다.
- [선택 사항] `voice`: `tts_model`에 전달하는 음성 ID 문자열입니다. 기본값은 `None`(TTS 모델 자체의 기본 음성)입니다.
- [선택 사항] `interruption_behavior`: 발신자가 끼어들 수 있게 하는 [`InterruptionBehavior`](#interruptions)이며, 절대 끼어들지 않는 발신자는 `None`입니다. 기본값은 `None`입니다.
- [선택 사항] `speaks_first`: 발신자가 에이전트의 인사를 기다리지 않고 대화를 시작할지 나타내는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `muted`: `True`로 설정하면 발신자가 통화 내내 완전히 침묵하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `background_noise`: 발신자의 음성 아래에 주변 소리를 반복 재생하는 [`BackgroundNoiseSettings`](#background-noise)입니다. 기본값은 `None`입니다.
- [선택 사항] `multilingual_stt`: `True`로 설정하면 `stt_model`이 하나의 언어로 고정하지 않고 발화마다 에이전트의 언어를 감지하게 하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `hold_timeout`: 에이전트의 침묵이나 대기 음악이 이어질 때 발신자가 전화를 끊기까지의 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `None`입니다.

텍스트 시뮬레이션에는 `name`, `characteristics`, `metadata`만 적용됩니다. 나머지는 모두 음성 전용이며 `model_callback`으로 시뮬레이션할 때는 무시됩니다.

!!! caution "Caution"
    `persona`는 `ConversationalGolden`의 사용 중단된 `user_description`을 대체합니다. `user_description`을 전달해도 여전히 작동하며 자동으로 `Persona(characteristics=...)`로 변환됩니다.

## 특성 설정하기

`characteristics`는 **레이블이 아니라 프롬프트**입니다. 시뮬레이터 모델은 이를 바탕으로 발신자의 대사를 쓰고 TTS 모델은 그 텍스트를 그대로 말합니다. 따라서 감정, 머뭇거림, 속도는 음성 조절값이 아니라 페르소나에게 쓰라고 지시한 단어에서 나옵니다.

단어 선택과 대화 패턴으로 행동을 설명하세요.

```python
# Less effective — a label the model has to interpret
Persona(characteristics="You are an angry customer.")

# More effective — observable behavior the model can act out
Persona(
    characteristics="""You are extremely frustrated and losing patience. You use short, clipped sentences.
When you have to repeat information you have already given, you say things like "I already told you this."
Your language gets sharper the longer the agent takes to resolve your issue.""",
)
```

텍스트보다 음성에서 더 중요한 몇 가지는 다음과 같습니다.

- **발신자에게 감정의 흐름을 부여하세요.** 실제 발신자는 감정이 격해졌다가 누그러지기도 합니다. "You start calm but grow frustrated if the agent puts you on hold. If your issue is resolved, your tone softens."
- **구두점은 음성 신호입니다.** `!`는 강조로, `,`는 자연스러운 쉼으로, `-`는 짧은 끊김으로, 짧은 문장은 긴장으로 읽힙니다. `...`은 일부 TTS 엔진이 "dot dot dot"으로 소리 내어 읽으므로 피하세요.
- **군말은 평범하게 적으세요.** `um`, `uh`, `hmm`, `oh`, `well`로 쓰고, TTS 엔진이 한 글자씩 읽는 경우가 많은 `ummm`이나 `uhhhh`는 쓰지 마세요.
- **태그 블록이 잘 작동합니다.** `characteristics`는 자유 형식의 여러 줄 텍스트이므로, `<speaking_style>…</speaking_style>`이나 `<end_call>…</end_call>` 섹션은 말하는 방식과 통화 제어 지시를 분리하는 좋은 방법입니다.

## 오디오 설정하기

### 음성

`voice`는 `tts_model`에 그대로 전달되므로, 유효한 값은 [`VoiceConfig`](conversation-simulator-voice-mode.md#tts-and-stt-models)에 설정한 모델에 따라 다릅니다. 기본 `OpenAITTSModel`에서는 `"alloy"`, `"onyx"`, `"shimmer"` 등입니다.

```python
persona = Persona(
    characteristics="You are an older adult who is uncomfortable with technology.",
    voice="onyx",
)
```

속도, 음높이, 말하는 스타일은 페르소나 필드가 **아닙니다**. TTS 제공자마다 표기 방식이 다르기 때문입니다. 이는 TTS 모델 자체에 설정하고(`OpenAITTSModel(generation_kwargs={...})`) 페르소나는 이식 가능하게 유지하세요.

### 배경 소음

실제 통화는 녹음 부스에서 이루어지지 않습니다. `background_noise`는 발신자의 음성 아래에 주변 소리 오디오 파일을 반복 재생하므로, 에이전트의 음성 인식은 이 소음 속에서 작동해야 합니다.

```python
from deepeval.dataset import Persona, BackgroundNoiseSettings

persona = Persona(
    characteristics="You are calling from a busy cafe and keep losing your train of thought.",
    background_noise=BackgroundNoiseSettings(audio="cafe.wav", volume=0.3),
)
```

`BackgroundNoiseSettings`를 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **1개**입니다.

- `audio`: `.wav` 또는 `.mp3` 파일의 경로나 `http(s)` URL이며, 통화가 이어지는 동안 반복 재생됩니다.
- [선택 사항] `volume`: 소음을 얼마나 크게 섞을지 나타내는 `0.0`과 `1.0` 사이의 부동소수점 수입니다. 기본값은 `0.3`입니다.

!!! tip "Tip"
    매끄럽게 반복되는 파일을 고르세요. 갑작스러운 끊김이나 끝부분의 침묵은 대화 내내 반복됩니다. `.mp3` 파일에는 `pydub`와 `ffmpeg`가 설치되어 있어야 하고, `.wav` 파일에는 아무것도 필요하지 않습니다.

## 행동 설정하기

### 누가 먼저 말하는가

대부분의 음성 에이전트는 인사로 시작합니다. `speaks_first=False`로 설정하면 시뮬레이션된 발신자는 에이전트가 말할 때까지 조용히 있으므로, 인사가 대화의 첫 `Turn`이 됩니다.

```python
persona = Persona(
    characteristics="You are a patient caller who waits to be greeted.",
    speaks_first=False,
)
```

전이중 커넥터에서 발신자는 인사를 [`hold_timeout`](#hanging-up-on-hold-music)초(설정하지 않으면 15초) 동안 기다린 다음 어쨌든 먼저 말합니다.

### 침묵하는 발신자

`muted=True`이면 발신자는 전혀 말하지 않습니다. 모든 사용자 턴이 비어 있고 침묵만 전송됩니다. 에이전트가 정적을 어떻게 처리하는지, 즉 다시 재촉하는지, 상급자에게 넘기는지, 전화를 끊는지 테스트할 때 사용하세요.

```python
persona = Persona(characteristics="You are unable to speak.", muted=True)
```

### 대기 음악이 나올 때 전화 끊기

`hold_timeout`은 발신자가 통화를 끝내기 전에 참는 에이전트의 침묵(또는 대기 음악) 시간(초)입니다. 이 값이 없으면 시뮬레이션은 `max_user_simulations`가 소진될 때까지 실행됩니다.

```python
persona = Persona(
    characteristics="You are in a hurry and will not sit through hold music.",
    hold_timeout=15,
)
```

통화 전환 흐름에 가장 유용합니다. 10~15초로 설정하면 에이전트 자체의 타임아웃을 끝까지 기다리지 않고 인계가 실제로 이루어졌는지 확인할 수 있습니다.

### 다국어 인식

기본적으로 발신자는 `stt_model`에 설정된 언어로 에이전트의 말을 "듣습니다". `multilingual_stt=True`로 설정하면 대신 STT 모델이 발화마다 언어를 감지하며, 통화 중에 언어를 바꾸는 에이전트("For English press one, para español presione dos")에 적합합니다.

### 끼어들기

`interruption_behavior`는 발신자가 **끼어들도록** 허용합니다. 각 응답을 얌전히 기다리는 대신, 에이전트가 아직 말하는 동안 문장 중간에 말을 자르고 들어갈 수 있습니다.

```python
from deepeval.dataset import Persona, InterruptionBehavior

persona = Persona(
    characteristics="You are impatient and finish other people's sentences.",
    interruption_behavior=InterruptionBehavior(every=(1, 2), overlap="insist"),
)
```

`every`는 끼어들기 사이에 지나가는 에이전트 응답의 수를 설정하고(숫자 또는 `(fewest, most)` 범위), `overlap`은 양쪽이 동시에 말하게 되었을 때 발신자가 어떻게 하는지 제어합니다. `interruption_behavior`를 `None`으로 두면 발신자는 절대 끼어들지 않습니다. [전이중 커넥터](conversation-simulator-voice-connectors.md#full-duplex-custom-connectors)에서는 그래도 자신이 말하는 동안 에이전트가 하는 말을 모두 듣습니다.

!!! tip "Tip"
    끼어들기는 그 자체로 하나의 시뮬레이션 모드입니다. 발신자가 언제 끼어드는지, 동시 발화 중에 무슨 일이 일어나는지, 각 `Turn`에 무엇이 기록되는지는 [끼어들기](conversation-simulator-voice-interruptions.md)에서 다룹니다.

## 자주 묻는 질문

??? question "페르소나는 텍스트 시뮬레이션에서도 작동하나요?"
    네. 하지만 거기에서는 `name`과 `characteristics`만 의미가 있으며, 시뮬레이터 모델이 이를 바탕으로 역할극을 합니다. 음성, 배경 소음, 끼어들기, 행동 플래그에는 `VoiceConfig`가 필요하며 그렇지 않으면 무시됩니다.

??? question "페르소나 하나를 여러 골든에 재사용할 수 있나요?"
    그것이 의도입니다. 페르소나는 `ConversationalGolden`마다 연결되므로, `Persona` 하나를 만들고 그 발신자를 실행하려는 모든 골든에 같은 객체를 전달하세요. 페르소나와 시나리오의 조합표를 만들면 에이전트가 쉬운 발신자에게만 통하는 사례를 찾을 수 있습니다.

??? question "말하기 속도나 억양 필드가 없는 이유는 무엇인가요?"
    모든 `DeepEvalBaseTTS` 구현이 공유하는 합성 조절값이 `voice`뿐이기 때문입니다. 속도, 음높이, 스타일은 제공자마다 표기가 다르므로 페르소나가 아니라 TTS 모델에 속합니다. 억양은 실제로는 선택한 음성의 특성입니다.

??? question "페르소나가 Confident AI에 전송되나요?"
    현재 페르소나의 `characteristics`는 테스트 케이스의 사용자 설명으로 전송됩니다. 구조화된 음성 설정은 플랫폼에 해당 필드가 생길 때까지 로컬에 남습니다.
