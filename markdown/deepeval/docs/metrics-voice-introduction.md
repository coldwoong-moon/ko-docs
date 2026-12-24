<!-- 원문: https://deepeval.com/docs/metrics-voice-introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음성 지표 소개

`deepeval`은 음성 에이전트를 평가하기 위해 바로 사용할 수 있는 SOTA 지표를 30개 이상 제공합니다. 다른 지표는 에이전트가 무엇을 말했는지 심사하는 반면, 음성 지표는 통화가 어떻게 들렸고 어떻게 흘러갔는지 심사하며, 단어 중간에 잘린 응답, 에이전트가 답하기 전의 긴 기다림, 발신자의 말 위로 말하는 에이전트처럼 특정한 문제 하나를 잡아냅니다.

## 빠른 요약

음성 지표는 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md#conversational-test-case)의 전사뿐 아니라 **오디오** 에 점수를 매깁니다. 에이전트가 **말한 내용** 을 심사하려면 [턴 관련성](metrics-turn-relevancy.md) 같은 일반 멀티턴 지표와 함께 사용하세요.

대부분의 음성 지표는 **특정한 문제 하나** 를 확인하므로, 실패한 점수가 고쳐야 할 곳을 바로 가리킵니다. [음성 자연스러움](metrics-voice-naturalness.md) 같은 **복합 지표** 는 여러 지표를 점수 하나로 결합해 더 폭넓은 품질을 봅니다. 거의 모두 기본적으로 **결정적** 이며 오디오를 직접 측정하므로, 빠르고 무료이며 반복할 수 있습니다.

모든 음성 지표는 보통 통화에서 문제가 없는 비율인 **0~1 사이의 점수** 와 **이유** 를 출력합니다. 점수가 `threshold` 이상이면 지표가 통과하며, 기본값은 `0.5`입니다.

<!-- -->

=== "Audio Defects"

    오디오 결함 지표는 에이전트의 오디오 자체에 있는 결함, 즉 발신자에게 통화가 불량한 것처럼 들리는 문제를 잡아냅니다.

    [오디오 샘플: `tab-audio-defects` (deepeval.com)](https://deepeval.com/docs/metrics-voice-introduction)

    **단일 문제 지표:**

    - [오디오 끊김](metrics-audio-dropout.md): 말하는 도중에 끊기는 오디오.
    - [오디오 클리핑](metrics-audio-clipping.md): 너무 커서 왜곡된 오디오.
    - [오디오 루프](metrics-audio-loop.md): 같은 조각을 반복하며 멈춰 버린 오디오.
    - [갑작스러운 잘림](metrics-abrupt-cut-off.md): 소리 도중에 멈추는 응답.
    - [지속음](metrics-held-tone.md): 멈춰 버린 음이나 웅웅거리는 소리.
    - [끊긴 스트림](metrics-dead-stream.md): 도중에 완전히 끊겨 버리는 오디오.
    - [에코](metrics-echo.md): 발신자 쪽을 통해 되돌아오는 에이전트의 목소리.

    **복합 지표:**

    - [오디오 결함](metrics-audio-glitch.md): 에이전트의 오디오 스트림에 있는 모든 결함.
    - [오디오 무결성](metrics-audio-integrity.md): 모든 응답의 오디오가 온전하게 도착했는지 여부.

=== "Audio Level"

    오디오 레벨 지표는 에이전트의 소리가 얼마나 큰지, 그리고 목소리 뒤에서 무엇이 들리는지에 초점을 맞춥니다.

    [오디오 샘플: `tab-audio-level` (deepeval.com)](https://deepeval.com/docs/metrics-voice-introduction)

    **단일 문제 지표:**

    - [배경 소음](metrics-background-noise.md): 에이전트의 말 뒤에 깔린 쉭쉭거리는 소리, 웅웅거리는 소리 또는 실내 소음.
    - [음량](metrics-loudness.md): 너무 작거나 너무 큰 에이전트의 소리.
    - [음량 일관성](metrics-loudness-consistency.md): 응답마다 달라지는 음량.
    - [음량 변동](metrics-volume-variance.md): 응답 안에서 서서히 달라지는 음량.

=== "Prosody"

    운율(prosody) 지표는 음높이부터 속도까지 에이전트가 말을 전달하는 방식을 평가합니다.

    [오디오 샘플: `tab-prosody` (deepeval.com)](https://deepeval.com/docs/metrics-voice-introduction)

    **단일 문제 지표:**

    - [음높이 변화](metrics-pitch-variation.md): 단조롭고 로봇 같은 낭독, 또는 심하게 출렁이는 목소리.
    - [급격한 음높이 도약](metrics-abrupt-pitch-jump.md): 갈라지거나 삑 하고 튀는 목소리.
    - [음높이 일관성](metrics-pitch-consistency.md): 한 응답에서만 뚜렷하게 더 낮거나 높은 목소리.
    - [말하기 속도](metrics-speaking-rate.md): 너무 서두르거나 질질 끄는 말.
    - [멈춤](metrics-pauses.md): 문장 중간의 긴 공백, 또는 말보다 많은 침묵.

=== "Responsiveness"

    응답성 지표는 발신자가 들을 수 있는 답을 실제로 받았는지 확인합니다.

    [오디오 샘플: `tab-responsiveness` (deepeval.com)](https://deepeval.com/docs/metrics-voice-introduction)

    **단일 문제 지표:**

    - [응답 실패](metrics-failed-response.md): 끝내 답을 받지 못한 발신자의 발화.
    - [무음 응답](metrics-silent-reply.md): 발신자가 들을 수 없었던 응답.
    - [예기치 않은 통화 종료](metrics-unexpected-call-end.md): 좋지 않게 끝난 통화.
    - [재촉](metrics-reprompt.md): 에이전트가 응답하기 전에 다시 말해야 했던 발신자.

    **복합 지표:**

    - [에이전트 응답성](metrics-agent-responsiveness.md): 발신자의 모든 발화가 답을 받았는지 여부.
    - [음성 신뢰성](metrics-voice-reliability.md): 에이전트 응답성과 오디오 무결성을 합친 점수 하나.

=== "Speech Quality"

    말소리 품질 지표는 에이전트의 목소리를 전체적으로 심사하고, 에이전트가 발신자의 말을 정확히 들었는지도 심사합니다.

    [오디오 샘플: `tab-speech-quality` (deepeval.com)](https://deepeval.com/docs/metrics-voice-introduction)

    **단일 문제 지표:**

    - [전사 정확도](metrics-transcription-accuracy.md): 에이전트 자체의 음성 텍스트 변환이 발신자의 말을 정확히 들었는지 여부.

    **복합 지표:**

    - [음성 자연스러움](metrics-voice-naturalness.md): 에이전트가 전반적으로 얼마나 자연스럽게 들리는지.
    - [음성 명료도](metrics-speech-intelligibility.md): 에이전트의 말을 얼마나 쉽게 알아들을 수 있는지.
    - [음성 일관성](metrics-voice-consistency.md): 모든 응답에서 에이전트가 같은 목소리로 들리는지 여부.

=== "Timing"

    타이밍 지표는 통화의 양쪽을 하나의 시계로 읽어 각 쪽이 **언제** 말했는지 평가합니다.

    [오디오 샘플: `tab-timing` (deepeval.com)](https://deepeval.com/docs/metrics-voice-introduction)

    **단일 문제 지표:**

    - [응답 지연 시간](metrics-response-latency.md): 에이전트가 답하기 전의 긴 기다림.
    - [응답 지연 일관성](metrics-response-delay-consistency.md): 응답마다 크게 달라지는 기다림.
    - [첫 응답까지의 시간](metrics-time-to-first-response.md): 통화가 연결된 뒤 늦게 나오는 인사.
    - [에이전트 끼어들기](metrics-agent-interruption.md): 발신자가 말하는 중에 말하는 에이전트.
    - [사용자 끼어들기](metrics-user-interruption.md): 에이전트가 말하는 중에 말하는 발신자.

    **복합 지표:**

    - [턴 교대 자연스러움](metrics-turn-taking-naturalness.md): 에이전트가 얼마나 자연스럽게 턴을 주고받는지.

=== "Custom"

    사용자 지정 음성 지표를 사용하면 **사용자 지정 기준** 을 일상 언어로 정의할 수 있으며, 전사만 읽지 않고 각 턴의 오디오를 **듣는** 모델이 심사합니다.

    - [대화형 G-Eval](metrics-llm-evals.md): 직접 정한 기준이며, `MultiTurnParams.AUDIO`를 사용해 심사자가 각 턴을 듣게 합니다([방법 보기](#create-your-own-voice-metric)).

    화가 난 발신자에게 침착함을 유지하는 것처럼, 음성 에이전트가 특히 잘해야 하는 것에 대해 사용자 지정 지표를 **하나 이상** 두는 것을 목표로 하세요.

<!-- -->

음성 지표는 시뮬레이션된 통화나 녹음된 운영 통화에 점수를 매길 수 있습니다. 첫 번째 예제는 [음성 모드의 `ConversationSimulator`](conversation-simulator-voice-mode.md)로 통화를 시뮬레이션한 다음, 그 통화에 대해 **종단 간** 평가를 실행합니다.

```python title="main.py"
from deepeval import evaluate
from deepeval.dataset import ConversationalGolden
from deepeval.metrics import AbruptCutoffMetric, ResponseLatencyMetric
from deepeval.simulator import ConversationSimulator
from deepeval.voice import ElevenLabsConnector, VoiceConfig

simulator = ConversationSimulator(
    voice_config=VoiceConfig(
        connector=ElevenLabsConnector(agent_id="your-agent-id"),
    )
)
test_cases = simulator.simulate(
    [ConversationalGolden(scenario="The caller asks to check an order.")]
)

evaluate(
    test_cases=test_cases,
    metrics=[AbruptCutoffMetric(), ResponseLatencyMetric()],
)
```

## `deepeval` 음성 지표를 사용하는 이유

`deepeval`의 음성 지표는 다음과 같은 이유로 전사만 사용하는 평가보다 한 단계 앞섭니다.

- 오디오 자체를 측정하므로 전사가 잡아낼 수 없는 것, 즉 무음, 클리핑, 잘림, 느린 응답을 잡아냅니다.
- 지표마다 문제 하나를 확인하므로 실패한 점수가 고쳐야 할 곳을 바로 가리키며, 숫자 하나가 필요할 때는 복합 지표가 있습니다.
- 거의 모두 기본적으로 결정적이므로 유료 모델 호출과 토큰 비용이 없고, 같은 오디오에는 매번 같은 점수가 나옵니다.
- 지표에 모델이 필요한 곳에만 모델을 사용하며, 정확도를 높이기 위해 그 지표가 심사하는 것에 맞춰 고릅니다.
- 모든 문제를 통화상의 [이벤트](#events)로 배치하므로 녹음에서 해당 지점으로 바로 이동할 수 있습니다.
- 계산한 모든 점수에 대한 이유를 제공합니다.

!!! info "Info"
    각 지표가 어떤 모델을 사용하는지, 그 모델이 지표를 어떻게 더 정확하게 만드는지 보려면 [음성 모델로 정확도 높이기](#using-voice-models-to-enhance-accuracy)를 참고하세요.

## 나만의 음성 지표 만들기

기본 제공 음성 지표는 어떤 음성 에이전트에나 생길 수 있는 문제를 측정합니다. 어조, 공감, 에이전트가 답답해하는 발신자를 다룬 방식처럼 사용 사례에 해당하는 기준에는 [대화형 G-Eval](metrics-llm-evals.md)에 `MultiTurnParams.AUDIO`를 추가해 심사자가 전사와 함께 각 턴의 오디오를 듣게 하세요.

```python title="main.py"
from deepeval.metrics import ConversationalGEval
from deepeval.models import GeminiModel
from deepeval.test_case import MultiTurnParams

empathy = ConversationalGEval(
    name="Empathy",
    criteria="Determine whether the assistant sounds patient and empathetic when the user explains a problem, in its tone of voice as well as its words, and acknowledges the problem before moving on.",
    evaluation_params=[MultiTurnParams.AUDIO],
    model=GeminiModel(model="gemini-2.5-flash"),
)

empathy.measure(test_case)
print(empathy.score, empathy.reason)
```

각 턴의 `Turn.audio` 클립은 턴 순서대로 심사자에게 첨부됩니다. 심사자는 Gemini나 `gpt-audio`처럼 오디오를 받는 모델이어야 합니다. `gpt-audio`처럼 오디오가 있는 요청만 받는 모델은 `criteria`에서 평가 단계를 생성할 수 없으므로 대신 `evaluation_steps`를 전달하세요.

!!! caution "Caution"
    사용자 지정 음성 지표는 심사자의 청력만큼만 좋으며, 범용 오디오 모델은 짧거나 미묘한 문제를 놓칩니다. 기본 제공 음성 지표는 각각 자신의 문제에 맞춰 조정되어 있으므로, 기본 제공 음성 지표가 다루는 것에는 그 지표를 사용하세요.

## 음성 모델로 정확도 높이기

일부 음성 지표는 판단이 더 정확해지는 곳에 모델도 사용하며, 각 모델은 그 지표가 심사하는 것에 맞춰 골랐습니다.

| 모델 | 사용하는 지표 | 하는 일 |
| --- | --- | --- |
| [음성 감지 모델](#speech-detection) | 전사 정확도를 제외한 모든 지표 | 이 모델이 없으면 어떤 소리든 누군가 말하는 것으로 세므로, 기침이 발신자의 끼어들기처럼 보이거나 배경 소음이 발신자가 계속 말하는 것처럼 보일 수 있습니다. Silero VAD는 음성으로 들리는 소리만 세므로, 타이밍과 침묵을 실제 음성에서 측정합니다. 기본적으로 켜져 있으며 로컬에서 실행됩니다 |
| [오디오 결정 모델](#audio-decision-model) | 갑작스러운 잘림, 오디오 끊김, 끊긴 스트림, 에코, 배경 소음, 급격한 음높이 도약, 멈춤, 음높이 변화, 말하기 속도, 응답 실패, 무음 응답, 에이전트 끼어들기, 사용자 끼어들기 | Hume 또는 `gpt-audio` 같은 OpenAI 오디오 모델이 발견된 각 문제를 듣고 실제가 아닌 것을 기각합니다. `hybrid` 평가 모드에서만 사용됩니다 |
| [결정 모델](https://deepeval.com/integrations/decision-models/typesafe-ai) | 재촉, 전사 정확도 | 발신자가 정말로 말을 반복했는지와 같은 예/아니요 질문에 보정된 확률로 답하는 Jev입니다 |
| [LLM](metrics-introduction.md#configure-llm-judges) | 전사 정확도 | 에이전트가 발신자의 말을 정확히 들었는지 심사합니다. 대신 단어 오류율을 사용하려면 `use_llm=False`로 설정하세요 |
| [음성 텍스트 변환](../integrations/stt/openai.md) | 끊긴 스트림, 무음 응답, 전사 정확도 | 실제로 무엇이 들리는지 확인하기 위해 오디오를 다시 전사합니다. 끊긴 스트림과 무음 응답은 `stt_model`을 전달할 때만 사용하고, 전사 정확도는 `compare_against="audio"`와 함께 사용합니다 |

### 음성 감지

누군가 말하고 있는 때를 알아야 하는 지표는 기본적으로 켜져 있는 `use_speech_detection`을 받습니다. 이를 사용하면 [Silero VAD](https://github.com/snakers4/silero-vad) 모델이 음성을 들은 구간만 말하는 것으로 셉니다.

![](../../../deepeval/media/voice/metrics-voice-introduction-1.svg)

TV 같은 배경 목소리도 여전히 음성이므로 셉니다. `pip install onnxruntime`이 필요합니다.

### 오디오 결정 모델

음성 지표는 다음 두 평가 모드 중 하나로 실행됩니다.

| 모드 | 동작 | 비용 |
| --- | --- | --- |
| `"deterministic"`(기본값) | 지표가 오디오를 측정하고 스스로 결정합니다 | 무료 |
| `"hybrid"` | 위와 같으며, 그런 다음 발견된 각 문제를 듣는 모델이 다시 확인합니다 | 문제마다 유료 요청 하나 |

이를 지원하는 지표에서 `eval_mode`로 설정하거나, 모든 음성 지표에 대해 [`DEEPEVAL_VOICE_EVAL_MODE`](environment-variables.md#deepeval-voice-eval-mode)로 설정하세요.

대부분의 지표에서 이 모델은 거짓 경보만 제거하여 정밀도를 높입니다. [말하기 속도](metrics-speaking-rate.md)와 [급격한 음높이 도약](metrics-abrupt-pitch-jump.md)은 경계선에 있는 경우도 이 모델에 보내므로, 하이브리드 모드에서는 결정적 검사라면 통과했을 응답을 표시할 수 있습니다.

모델은 각 문제 주변을 최소 5초, 또는 응답 전체로 심사하는 문제라면 응답 전체를 듣고 예/아니요 질문 하나에 답합니다.

![](../../../deepeval/media/voice/metrics-voice-introduction-2.svg)

두 가지 문제가 발견되었습니다. 모델은 각각의 주변에서 음영 처리된 5초를 듣습니다. 잘림은 확인되었으므로 셉니다. 끊김은 들리지 않으므로 그 거짓 경보는 기각됩니다.

이를 지원하는 지표는 다음과 같으며, 각각 자신이 듣는 쪽의 통화에 대해 고유한 질문을 합니다.

| 지표 | 듣는 쪽 | 질문 |
| --- | --- | --- |
| [갑작스러운 잘림](metrics-abrupt-cut-off.md#second-check) | 에이전트 | "화자의 목소리가 단어나 문장 중간에 갑자기 잘리는가?" |
| [오디오 끊김](metrics-audio-dropout.md#second-check) | 에이전트 | "화자의 오디오가 단어 중간에 갑자기 끊기거나 조용해졌다가 다시 돌아오는가?" |
| [끊긴 스트림](metrics-dead-stream.md#second-check) | 에이전트 | "화자의 오디오가 마치 전화가 끊긴 것처럼 도중에 완전히 끊기는가?" |
| [에코](metrics-echo.md#second-check) | 발신자 | "이 발신자의 회선에서 AI 에이전트 자신의 목소리가 되돌아 울리는 것이 들리는가?" |
| [배경 소음](metrics-background-noise.md#second-check) | 에이전트 | "화자 뒤에 거슬리는 배경 소음이 있는가?" |
| [급격한 음높이 도약](metrics-abrupt-pitch-jump.md#second-check) | 에이전트 | "화자의 목소리가 마치 오작동하거나 갈라진 것처럼 갑자기 다른 음높이로 튀는가?" |
| [멈춤](metrics-pauses.md#second-check) | 에이전트 | "화자가 말하는 도중에 부자연스럽게 오랫동안 멈추는가?"<br>"화자가 말하고 있어야 하는데 이 클립의 대부분이 침묵인가?" |
| [음높이 변화](metrics-pitch-variation.md#second-check) | 에이전트 | "화자의 목소리가 로봇이 읽는 것처럼 밋밋하고 단조롭게 들리는가?"<br>"화자의 음높이가 부자연스럽게 들릴 만큼 불규칙하게 오르내리는가?" |
| [말하기 속도](metrics-speaking-rate.md#second-check) | 에이전트 | "화자가 부자연스럽게 느리게 말하는가?"<br>"화자가 부자연스럽게 빠르게 말하는가?" |
| [응답 실패](metrics-failed-response.md#second-check) | 에이전트 | "AI 에이전트가 여기서 답하지 않고 침묵하는가?" |
| [무음 응답](metrics-silent-reply.md#second-check) | 에이전트 | "AI 에이전트가 여기서 아무 말도 하지 않고 침묵하는가?" |
| [에이전트 끼어들기](metrics-agent-interruption.md#second-check) | 발신자 | "이 클립에 배경 소음, 숨소리, 침묵만 있는 것이 아니라 사람이 말하고 있는가?" |
| [사용자 끼어들기](metrics-user-interruption.md#second-check) | 발신자 | "이 클립에 배경 소음, 숨소리, 침묵만 있는 것이 아니라 사람이 말하고 있는가?" |

- **기각됨.** 모델이 문제가 실제일 가능성보다 실제가 아닐 가능성이 높다고 판단하면, 점수에 불리하게 반영되지 않으며 `events`에서 제외됩니다. 세부 내역의 `dismissed_events`와 이유에 몇 개가 기각되었는지 나옵니다.
- **유지됨.** 클립을 잘라 낼 수 없거나 모델이 실패하면 문제는 그대로 남고 경고가 기록됩니다. 예외는 [말하기 속도](metrics-speaking-rate.md)와 [급격한 음높이 도약](metrics-abrupt-pitch-jump.md)에서 지표가 모델의 확인을 받으려고 표시하기만 한 문제이며, 듣지 못하면 세지 않습니다.
- **모델.** `audio_decision_model`을 전달하지 않으면 [`HumeDecisionModel()`](https://deepeval.com/integrations/audio-decision-models/hume)(`HUME_API_KEY`를 읽음)을 사용합니다. `gpt-audio` 또는 `gpt-audio-mini`를 사용하는 [`OpenAIAudioDecisionModel()`](../integrations/audio-decision-models/openai.md)(`OPENAI_API_KEY`를 읽음)도 사용할 수 있습니다. 키가 없으면 지표를 만들 때 실패합니다.

이들 중 하나라도 포함하는 복합 지표, 예를 들어 [음성 자연스러움](metrics-voice-naturalness.md)과 [턴 교대 자연스러움](metrics-turn-taking-naturalness.md)도 `eval_mode`와 `audio_decision_model`을 받아 해당 부분에 전달합니다. 다른 음성 지표는 평가 모드를 무시합니다.

## 지원되는 오디오 형식

음성 지표는 `ConversationalTestCase`에서 두 가지 형식으로 오디오를 읽으므로, 음성 플랫폼이 제공하는 쪽을 사용하거나 둘 다 사용할 수 있습니다.

| 형식 | 넣는 곳 | 사용하는 경우 |
| --- | --- | --- |
| [전체 통화 오디오](#full-call-audio) | 테스트 케이스의 `audio` | [대화 시뮬레이터](conversation-simulator-voice-mode.md)와 대부분의 음성 플랫폼이 녹음하는 것처럼 전체 통화의 스테레오 WAV 녹음 하나가 있는 경우 |
| [턴별 오디오](#per-turn-audio) | 각 `Turn`의 `audio` | 플랫폼이 통화를 턴마다 클립 하나로 자르는 경우 |

각 지표가 지원하는 형식은 다음과 같습니다.

| 지표 | 전체 통화 오디오 | 턴별 오디오 |
| --- | :---: | :---: |
| [오디오 끊김](metrics-audio-dropout.md) | ✓ | ✓ |
| [오디오 클리핑](metrics-audio-clipping.md) | ✓ | ✓ |
| [오디오 루프](metrics-audio-loop.md) | ✓ | ✓ |
| [갑작스러운 잘림](metrics-abrupt-cut-off.md) | ✓ | ✓ |
| [지속음](metrics-held-tone.md) | ✓ | ✓ |
| [끊긴 스트림](metrics-dead-stream.md) | ✓ | ✓ |
| [에코](metrics-echo.md) | ✓ | ✗ |
| [오디오 결함](metrics-audio-glitch.md) | ✓ | ✓ |
| [오디오 무결성](metrics-audio-integrity.md) | 일부\* | ✓ |
| [배경 소음](metrics-background-noise.md) | ✓ | ✓ |
| [음량](metrics-loudness.md) | ✓ | ✓ |
| [음량 일관성](metrics-loudness-consistency.md) | ✓ | ✓ |
| [음량 변동](metrics-volume-variance.md) | ✓ | ✓ |
| [음높이 변화](metrics-pitch-variation.md) | ✓ | ✓ |
| [급격한 음높이 도약](metrics-abrupt-pitch-jump.md) | ✓ | ✓ |
| [음높이 일관성](metrics-pitch-consistency.md) | ✓ | ✓ |
| [말하기 속도](metrics-speaking-rate.md) | ✓ | ✓ |
| [멈춤](metrics-pauses.md) | ✓ | ✓ |
| [응답 실패](metrics-failed-response.md) | ✗ | ✓ |
| [무음 응답](metrics-silent-reply.md) | ✗ | ✓ |
| [예기치 않은 통화 종료](metrics-unexpected-call-end.md) | ✓ | ✓ |
| [재촉](metrics-reprompt.md) | ✗ | ✓ |
| [에이전트 응답성](metrics-agent-responsiveness.md) | 일부\* | ✓ |
| [음성 신뢰성](metrics-voice-reliability.md) | 일부\* | ✓ |
| [전사 정확도](metrics-transcription-accuracy.md) | ✗ | ✓† |
| [음성 자연스러움](metrics-voice-naturalness.md) | ✓ | ✓ |
| [음성 명료도](metrics-speech-intelligibility.md) | ✓ | ✓ |
| [음성 일관성](metrics-voice-consistency.md) | ✓ | ✓ |
| [응답 지연 시간](metrics-response-latency.md) | ✓ | ✓ |
| [응답 지연 일관성](metrics-response-delay-consistency.md) | ✓ | ✓ |
| [첫 응답까지의 시간](metrics-time-to-first-response.md) | ✓ | ✓ |
| [에이전트 끼어들기](metrics-agent-interruption.md) | ✓ | ✓ |
| [사용자 끼어들기](metrics-user-interruption.md) | ✓ | ✓ |
| [턴 교대 자연스러움](metrics-turn-taking-naturalness.md) | ✓ | ✓ |

\* 전체 통화 오디오만 있으면 이 복합 지표들은 턴별 오디오가 필요한 [응답 실패](metrics-failed-response.md), [무음 응답](metrics-silent-reply.md), [재촉](metrics-reprompt.md)을 제외하고 나머지에 점수를 매깁니다.

† 기본적으로 전사 정확도는 오디오를 읽지 않고 각 에이전트 턴의 `provider_transcript`만 읽으므로, 어느 형식이든, 또는 둘 다 없어도 실행됩니다. `compare_against="audio"`를 사용하면 턴별 오디오가 필요합니다.

둘 다 있으면, 타이밍 지표는 통화의 양쪽이 하나의 시계에 있는 전체 통화 오디오를 사용하고, 응답이 어떻게 들리는지 심사하는 지표는 각 턴 자체의 클립을 사용합니다. 결과의 `timing_source`는 무엇이 사용되었는지 `"call_recording"` 또는 `"turn_timestamps"`로 알려 줍니다.

`hybrid` 평가 모드에서, 순간이나 범위에 배치된 문제는 전체 통화 오디오가 있으면 거기에서, 없으면 턴의 클립에서 듣습니다. 응답 전체로 심사한 문제는 해당 턴의 클립에서, 오디오가 있는 턴이 없으면 전체 통화 오디오에서 잘라 낸 응답에서 듣습니다.

일부 오디오는 완전히 평가할 수 없습니다.

| 제공하는 것 | 평가할 수 있는 것 |
| --- | --- |
| `start_time`이 없는 턴별 오디오 | 응답이 어떻게 들리는지 심사하는 지표만. 턴을 통화 시계에 배치할 수 없으므로 타이밍 지표는 건너뜁니다 |
| 턴별 오디오가 없는 모노 녹음 | 없음. 발신자와 에이전트를 구분할 수 없기 때문입니다 |
| 오디오 없음 | 없음 |

평가할 수 없는 지표는 점수를 매기지 않고 건너뛰며, 이유에 그 까닭이 나옵니다. [전사 정확도](metrics-transcription-accuracy.md)는 예외이며, 대신 `MissingTestCaseParamsError`가 발생합니다.

### 전체 통화 오디오

전체 통화의 스테레오 녹음 하나이며, 발신자와 에이전트가 별도의 채널에 있는 16비트 PCM WAV 파일입니다.

```python
from deepeval.test_case import Audio, ConversationalTestCase, Turn

test_case = ConversationalTestCase(
    turns=[
        Turn(role="user", content="Can you tell me when my order will arrive?"),
        Turn(role="assistant", content="Sure, it's scheduled to arrive this Thursday."),
    ],
    # One stereo file with both sides of the call
    audio=Audio(url="call.wav"),
    # The channel the agent is on, "right" by default
    agent_channel="right",
)
```

![](../../../deepeval/media/voice/metrics-voice-introduction-3.svg)

두 채널은 하나의 시계를 공유하므로, [응답 지연 시간](metrics-response-latency.md)과 끼어들기 지표처럼 통화의 시간을 재는 지표는 각 쪽이 언제 말했고 언제 말이 겹쳤는지 정확히 압니다. 응답이 어떻게 들리는지 심사하는 지표는 에이전트 채널에서 각 에이전트 응답을 첫 소리부터 발신자가 말할 때까지 잘라 냅니다. 따라서 응답 도중의 멈춤은 응답 안에 남고, 발신자가 에이전트의 말 위로 말해도 응답이 나뉘지 않습니다. 이러한 지표의 이벤트는 응답이 시작되는 위치를 `reply_start`로 알려 줍니다.

[응답 지연 시간](metrics-response-latency.md), 끼어들기 지표, [갑작스러운 잘림](metrics-abrupt-cut-off.md)처럼 통화의 시간을 재는 지표는 에이전트가 자신의 침묵 최소 1초 뒤에 말하기 시작할 때마다 **시간 측정 응답(timed reply)** 하나로 셉니다. 전사기가 응답 하나를 여러 턴으로 나눌 수 있으므로 전사가 아니라 소리를 기준으로 셉니다.

![](../../../deepeval/media/voice/metrics-voice-introduction-4.svg)

지표의 페이지에 달리 나와 있지 않은 한 에이전트의 응답에만 점수를 매깁니다. 각 지표의 페이지에는 어떤 응답을 왜 건너뛰는지 나와 있습니다.

### 턴별 오디오

턴마다 클립 하나이며, 각각 `Audio.start_time`으로 통화 시계에 배치됩니다.

```python
from deepeval.test_case import Audio, ConversationalTestCase, Turn

test_case = ConversationalTestCase(
    turns=[
        Turn(
            role="user",
            content="Can you tell me when my order will arrive?",
            # This turn's own clip, starting 0.3s into the call
            audio=Audio(url="turn_1.wav", start_time=0.3),
        ),
        Turn(
            role="assistant",
            content="Sure, it's scheduled to arrive this Thursday.",
            audio=Audio(url="turn_2.wav", start_time=3.1),
        ),
    ],
)
```

응답이 어떻게 들리는지 심사하는 지표는 각 에이전트 턴의 클립을 응답 하나로 보고 점수를 매깁니다. 전체 통화 오디오가 없으면 타이밍 지표도 각 클립 안의 음성을 들어 클립을 사용하므로, 타이밍은 각 클립의 `start_time`만큼만 정확합니다.

## 음성 지표 사용하기

[간단한 요약](#quick-summary)에서처럼 음성 지표를 다른 지표와 같이 `evaluate()`에 전달하거나, 테스트 케이스 하나를 직접 측정하세요.

```python
from deepeval.metrics import AbruptCutoffMetric

metric = AbruptCutoffMetric()
metric.measure(test_case)

print(metric.score, metric.reason)
print(metric.score_breakdown)
```

모든 음성 지표는 다음 선택적 매개변수를 받습니다.

- `threshold`: 최소 통과 점수입니다. [점수 전용 모드](metrics-introduction.md#metric-thresholds)를 사용하려면 `None`으로 설정하세요. 기본값은 `0.5`입니다.
- `include_reason`: 점수에 대한 한 줄 요약을 포함할지 여부입니다. 기본값은 `True`입니다.
- `strict_mode`: 완벽한 점수를 요구합니다. 1 미만의 점수는 모두 0이 되고 임곗값은 1이 됩니다. 기본값은 `False`입니다.
- `verbose_mode`: 상세 지표 로그에 점수 세부 내역을 출력합니다. 기본값은 `False`입니다.
- `flaky`: [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)합니다. 기본값은 `False`입니다.

[전사 정확도](metrics-transcription-accuracy.md)를 제외한 모든 음성 지표는 `use_speech_detection`도 받으며, `False`로 설정하면 [음성 감지를 끕니다](#speech-detection). 일부는 `eval_mode`, `audio_decision_model`, `stt_model`도 받습니다. [전사 정확도](metrics-transcription-accuracy.md)는 LLM이나 Jev가 심사하므로 대신 그 매개변수를 받습니다. 각 지표의 페이지에 그 지표가 받는 매개변수가 나와 있습니다.

### 점수 세부 내역

점수만으로는 많은 것이 가려집니다. 응답 5개 중 3개가 괜찮았든 50개 중 30개가 괜찮았든 0.6은 똑같아 보이고, 확인할 수 없었던 응답은 점수에 전혀 나타나지 않습니다. 점수 세부 내역은 무엇을 셌는지, 그중 몇 개에 문제가 있었는지, 무엇을 왜 건너뛰었는지 보여 주므로, 실제 실패와 측정할 수 없었던 오디오를 구분할 수 있습니다.

`measure()` 뒤에 `metric.score_breakdown`에서 읽으세요.

| 필드 | 의미 |
| --- | --- |
| `eligible_turns` | 센 항목의 수이며, 보통 에이전트의 응답 |
| `turns_with_events` | 그중 문제가 있었던 항목의 수 |
| `events` | 발견된 문제마다 항목 하나 |
| `skipped` | 디코딩되지 않는 오디오처럼 확인할 수 없었던 턴과 그 이유 |
| `timing_source` | 전체 통화 오디오와 턴별 오디오 중 무엇을 사용했는지 |

대부분의 지표에서 점수는 센 항목 가운데 문제가 없는 항목의 비율인 `(eligible_turns - turns_with_events) / eligible_turns`입니다.

### 이벤트

각 이벤트는 잘린 응답이나 5초의 기다림 같은 문제 하나이며, 통화에서 발생한 순간에 배치됩니다. 문제를 찾으려고 녹음 전체를 듣는 대신 해당 지점으로 바로 이동할 수 있습니다.

`measure()` 뒤에 지표에서 읽으세요.

```python
metric.measure(test_case)

for event in metric.score_breakdown["events"]:
    print(event["type"], event.get("start_time"), event.get("description"))
```

`evaluate()`로 지표를 실행하면 결과에 `score_breakdown`이 포함되지 않습니다. 세부 내역은 각 지표의 `verbose_logs`에 텍스트로만 나타나므로, 이벤트가 데이터로 필요하면 `measure()`를 호출하세요.

`mark`는 이벤트의 위치가 무엇을 나타내는지 알려 줍니다.

![](../../../deepeval/media/voice/metrics-voice-introduction-5.svg)

- **순간(Moment):** 응답이 잘린 곳처럼 문제가 발생한 지점.
- **범위(Range):** 오디오가 끊긴 구간처럼 문제가 지속된 구간.
- **응답 전체(Whole reply):** 너무 빠르게 말한 응답처럼 문제를 심사한 에이전트 응답.

모든 이벤트는 다음 모델을 따릅니다.

```python
from typing import Optional
from pydantic import BaseModel

class VoiceEvent(BaseModel):
    type: str                                # What kind of problem it is
    description: Optional[str] = None        # A one-line summary, such as "Agent took 5.2s to reply"
    start_time: Optional[float] = None       # Seconds from the start of the call. None when it can't be placed on the call's clock
    duration_seconds: Optional[float] = None # How long it lasts
    mark: Optional[str] = None               # "moment", "range" or "whole_reply", as above
    timing_source: Optional[str] = None      # "call_recording" or "turn_timestamps"
    turn: Optional[int] = None               # Per-turn audio only: which turn it's in, counting from 0
    role: Optional[str] = None               # Whose audio it is, on metrics that report it
    offset_seconds: Optional[float] = None   # Seconds from the start of that turn's clip, or of the reply with full call audio
```

`score_breakdown["events"]`에서 각 이벤트는 딕셔너리이며, `None`인 필드는 제외됩니다. 통화 녹음에서 들은 응답에 관한 이벤트에는 그 응답이 통화 시작부터 몇 초 지점에서 시작되는지 나타내는 `reply_start`도 있으며, 각 지표의 페이지에는 해당 지표의 이벤트에 있는 추가 필드가 나와 있습니다.
