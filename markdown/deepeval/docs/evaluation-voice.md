<!-- 원문: https://deepeval.com/docs/evaluation-voice | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 음성

**음성 에이전트**는 글을 입력하는 대신 말로 대화하는 대화형 AI 시스템입니다. 전화 지원 창구, 식당 예약 봇, 앱 내 음성 어시스턴트가 그 예입니다. 이를 평가한다는 것은 *말로 이루어진* 대화를 평가한다는 뜻이며, 여기에는 텍스트 대화보다 분명히 더 많은 것이 있습니다.

- **무엇을 말했는가**: `TurnRelevancyMetric` 같은 일반 멀티턴 지표가 심사할 수 있는 전사 텍스트입니다.
- **어떻게 들렸는가**: 통화 양쪽의 실제 오디오입니다.
- **언제 일어났는가**: 응답 지연 시간과 턴 교대 동작입니다.

`deepeval`은 음성을 일급 모달리티로 취급하며, 음성은 **대화를 평가하는 방법이 아니라 만들어 내는 방법**을 바꿉니다. 골든이 들어가고, 테스트 케이스가 나오고, 그 위에 지표를 적용하는, 이미 알고 있는 파이프라인은 그대로입니다. 시뮬레이션된 음성 대화는 표준 `ConversationalTestCase`를 만들며, 그 `Turn`에는 전사 텍스트와 함께 오디오와 타이밍이 담깁니다. 따라서 기존 LLM-as-a-judge 지표가 계속 동작하면서 오디오와 타이밍 데이터는 음성 전용 분석을 위해 보존됩니다.

이를 가능하게 하는 것은 세 가지입니다. TTS 모델은 시뮬레이션된 발신자를 대신해 말하고, STT 모델은 에이전트의 응답을 전사하고, 커넥터는 `deepeval`을 배포된 음성 에이전트에 연결합니다. 이 페이지에서는 이 조각들이 어떻게 맞물리는지, 음성 데이터가 테스트 케이스에 어떻게 나타나는지, 끼어들기를 활성화하면 턴 교대가 어떻게 바뀌는지 설명합니다. 실제로 음성 시뮬레이션을 실행하려면 `ConversationSimulator`의 [음성 모드](conversation-simulator-voice-mode.md)를 참고하세요.

## 음성이 다른 이유

텍스트 챗봇은 함수입니다. 메시지로 호출하면 메시지를 반환합니다. 배포된 음성 에이전트는 **실시간 통화**입니다. 오디오가 실제 전송 계층을 통해 양방향으로 스트리밍되고, 에이전트는 내부에서 자체 음성 인식과 음성 합성을 실행하며, "턴이 언제 끝나는가"는 반환문이 아니라 침묵과 타이밍을 바탕으로 한 판단입니다.

이는 평가에 두 가지 결과를 가져옵니다.

1. **자체 음성 모델이 필요합니다.** 사용자를 시뮬레이션하려면 `deepeval`이 에이전트에게 메시지를 *말하고*(텍스트 음성 변환) 그 응답을 *들어야* 합니다(음성 텍스트 변환). 이들은 에이전트 바깥에 있으며, 시뮬레이션된 발신자의 입과 귀입니다.
2. **에이전트로 연결되는 다리가 필요합니다.** "이 오디오를 내 에이전트로 보내기"를 위한 보편적인 API는 없습니다. 에이전트는 배포된 위치에 따라 서로 다른 프로토콜로 접근합니다. `deepeval` 커넥터는 그 실시간 세션을 열고 시뮬레이터와 에이전트 사이에서 오디오를 전달합니다.

## 음성 평가의 동작 방식

음성 에이전트 평가는 텍스트 챗봇 평가와 같은 루프를 따릅니다. 시뮬레이션된 사용자가 대화가 끝날 때까지 애플리케이션과 이야기하고, 그 결과에 점수를 매깁니다. 음성 버전은 그 루프에 음성 단계 두 개를 넣고 함수 호출을 실시간 연결로 바꿉니다.

1. **사용자 메시지를 생성합니다.** 시뮬레이터 모델은 텍스트 시뮬레이션과 똑같이 [`ConversationalGolden`](evaluation-datasets.md)의 `scenario`와 [`persona`](conversation-simulator-voice-personas.md)를 바탕으로 사용자 역할을 합니다.
2. **메시지를 말합니다** *(음성 전용)*. TTS 모델이 메시지를 오디오로 합성합니다. 이것이 시뮬레이션된 발신자의 목소리입니다.
3. **에이전트에게 재생하고 응답을 녹음합니다** *(음성 전용)*. 커넥터는 실시간 전송 계층으로 오디오를 스트리밍하고, 에이전트가 말을 마치기를 기다리고, `latency_ms`와 함께 응답 오디오를 포착합니다.
4. **응답을 전사합니다** *(음성 전용)*. STT 모델이 에이전트의 오디오를 어시스턴트 턴의 `content`로 바꿉니다.
5. **계속할지 결정합니다.** 텍스트에서와 똑같이 [중지 로직](conversation-simulator-stopping-logic.md)이 골든의 `expected_outcome`을 기준으로 대화를 확인합니다.
6. **대화에 점수를 매깁니다.** 전사 텍스트에 오디오와 타이밍이 더해진 완성된 `ConversationalTestCase`를, 텍스트 대화에 사용하는 것과 같은 [멀티턴 지표](metrics-introduction.md)로 평가합니다.

```mermaid
sequenceDiagram
    participant Simulator as ConversationSimulator
    participant TTS as TTS model
    participant Connector
    participant Agent as Your Voice Agent
    participant STT as STT model

    Simulator->>TTS: 1. simulated user message (text)
    TTS-->>Simulator: 2. user audio
    Simulator->>Connector: user audio
    Connector->>Agent: 3. audio over a live transport (WebRTC / WebSocket)
    Agent-->>Connector: spoken reply
    Connector-->>Simulator: reply audio + latency_ms
    Simulator->>STT: 4. reply audio
    STT-->>Simulator: assistant transcript
```

!!! info "Info"
    플랫폼이 이미 전사 텍스트를 제공하면 4단계는 건너뜁니다. (ElevenLabs 같은) 일부 커넥터는 오디오와 함께 에이전트 자체의 전사 텍스트를 받으며, `deepeval`은 이를 직접 사용합니다.

!!! warning "Warning"
    2~4단계는 파이프라인이 측정 대상을 왜곡할 수 있는 곳입니다. 다음 절충 사항을 알아 두세요.

    - **기본적으로 끼어들기 없음**: 시뮬레이션된 발신자는 응답하기 전에 에이전트가 말을 마치기를 기다리므로, 페르소나가 요구하지 않는 한 끼어들기는 시험되지 않습니다. [끼어들기](#interruptions)를 참고하세요.
    - **기본적으로 이상적인 발신자**: TTS 음성은 깨끗하고 스튜디오 수준이며, 배경 소음, 먹먹한 마이크, 머뭇거림이 없습니다. [페르소나](conversation-simulator-voice-personas.md)로 주변 소음과 다른 목소리를 추가할 수 있지만, 통과는 여전히 오디오 견고성보다 대화 능력을 더 많이 증명합니다.
    - **STT 오류가 에이전트 오류처럼 보임**: 전사 정확도가 평가 정확도의 상한이므로, STT 모델은 파이프라인에서 품질에 가장 중요한 선택입니다.
    - **턴 종료는 휴리스틱임**: 침묵 임곗값은 긴 쉼을 잘라 내고 `latency_ms`를 늘릴 수 있습니다. 그래서 지연 시간은 같은 프로토콜 안에서만 비교할 수 있습니다.

## 음성 지표

음성 지표는 테스트 케이스와 같은 세 부분 모델을 따릅니다.

- **무엇을 말했는가**는 여전히 [`TurnRelevancyMetric`](metrics-turn-relevancy.md), [`GoalAccuracyMetric`](metrics-goal-accuracy.md), [`ToolUseMetric`](metrics-tool-use.md) 같은 기존 대화형 지표가 담당합니다.
- **어떻게 들렸는가**는 [`VoiceNaturalnessMetric`](metrics-voice-naturalness.md), [`SpeechIntelligibilityMetric`](metrics-speech-intelligibility.md), [`VoiceConsistencyMetric`](metrics-voice-consistency.md), [`AudioIntegrityMetric`](metrics-audio-integrity.md), [`AudioGlitchMetric`](metrics-audio-glitch.md)이 평가합니다. 결함을 한 번에 하나씩 추적하려면 [`AudioDropoutMetric`](metrics-audio-dropout.md), [`AudioClippingMetric`](metrics-audio-clipping.md), [`AudioLoopMetric`](metrics-audio-loop.md), [`AbruptCutoffMetric`](metrics-abrupt-cut-off.md), [`HeldToneMetric`](metrics-held-tone.md), [`DeadStreamMetric`](metrics-dead-stream.md), [`EchoMetric`](metrics-echo.md)을 사용하세요. 레벨 문제를 따로 추적하려면 [`BackgroundNoiseMetric`](metrics-background-noise.md), [`LoudnessMetric`](metrics-loudness.md), [`VolumeVarianceMetric`](metrics-volume-variance.md)을 사용하세요. 목소리 자체를 추적하려면 [`PitchVariationMetric`](metrics-pitch-variation.md), [`AbruptPitchJumpMetric`](metrics-abrupt-pitch-jump.md), [`PitchConsistencyMetric`](metrics-pitch-consistency.md), [`LoudnessConsistencyMetric`](metrics-loudness-consistency.md), [`SpeakingRateMetric`](metrics-speaking-rate.md), [`PausesMetric`](metrics-pauses.md)을 사용하세요.
- **언제 일어났는가**는 [`TurnTakingNaturalnessMetric`](metrics-turn-taking-naturalness.md)과 [`AgentResponsivenessMetric`](metrics-agent-responsiveness.md)이 평가합니다. 타이밍 문제를 한 번에 하나씩 추적하려면 [`ResponseLatencyMetric`](metrics-response-latency.md), [`ResponseDelayConsistencyMetric`](metrics-response-delay-consistency.md), [`TimeToFirstResponseMetric`](metrics-time-to-first-response.md), [`AgentInterruptionMetric`](metrics-agent-interruption.md), [`UserInterruptionMetric`](metrics-user-interruption.md)을 사용하세요. 응답성 문제를 한 번에 하나씩 추적하려면 [`FailedResponseMetric`](metrics-failed-response.md), [`SilentReplyMetric`](metrics-silent-reply.md), [`UnexpectedCallEndMetric`](metrics-unexpected-call-end.md), [`RepromptMetric`](metrics-reprompt.md)을 사용하세요.
- **에이전트가 무엇을 들었는가**는 [`TranscriptionAccuracyMetric`](metrics-transcription-accuracy.md)이 평가하며, 발신자가 말한 것을 에이전트 자체의 음성 텍스트 변환이 만들어 낸 전사와 비교합니다. `use_llm=False`이면 LLM에 묻는 대신 잘못 들은 단어를 셉니다.

[`VoiceReliabilityMetric`](metrics-voice-reliability.md)은 선택적인 운영 요약입니다. 모든 응답성 검사와 오디오 무결성 검사를 함께 실행하고, 어떤 검사에도 걸리지 않은 교환의 비율로 점수를 매깁니다.

결합 지표(`VoiceNaturalnessMetric`, `SpeechIntelligibilityMetric`, `VoiceConsistencyMetric`, `AudioIntegrityMetric`, `AudioGlitchMetric`, `AgentResponsivenessMetric`, `VoiceReliabilityMetric`, `TurnTakingNaturalnessMetric`)는 각각 위의 단일 문제 지표 묶음을 기본 한도로 집계합니다. 점수는 어떤 하위 지표에도 걸리지 않은 에이전트 응답의 비율(두 응답성 집계 지표의 경우 교환의 비율)이며, 문제가 두 개인 항목은 한 번만 셉니다. 통화에 에이전트 턴이 없거나 에이전트 오디오를 디코딩할 수 없을 때 점수를 0으로 강제하는 것은 `AudioIntegrityMetric`과 `VoiceReliabilityMetric`뿐입니다.

34개의 음성 지표는 모두 0에서 1 사이의 점수를 반환하며, 높을수록 좋습니다. 지연 시간, 음량, 클리핑 비율, 쉼 길이, 말하기 속도 같은 측정값은 진단 근거로 지표의 이유와 세부 내역에 나타납니다. 이는 보편적인 품질 점수가 아닙니다. 쉼이나 응답 지연이 자연스럽게 들리는지는 대화에서 무슨 일이 일어나고 있었는지에 따라 다릅니다. 세부 내역의 이벤트에는 시간 위치가 있습니다. `offset_seconds`와 `duration_seconds`는 턴의 오디오 안에서 문제의 위치를 나타내고, `start_time`은 알려진 경우 통화의 시계에서 그 위치를 나타냅니다.

지표들은 같은 `ConversationalTestCase`의 서로 다른 부분을 사용합니다.

- `VoiceNaturalnessMetric`, `SpeechIntelligibilityMetric`, `AudioIntegrityMetric`은 각 어시스턴트의 `Turn.audio`를 분석합니다.
- `VoiceConsistencyMetric`은 최소 세 턴에 걸쳐 어시스턴트 오디오를 비교합니다.
- `AudioDropoutMetric`부터 `DeadStreamMetric`까지의 단일 결함 지표는 각 어시스턴트의 `Turn.audio`를 분석합니다. `EchoMetric`은 대신 테스트 케이스의 스테레오 `audio`를 읽습니다. 에이전트의 목소리가 되돌아 새는 것은 발신자 채널에서만 나타나기 때문입니다. `AbruptCutoffMetric`은 에이전트가 다시 이어 간 응답을 알아보기 위해 `Turn.audio.start_time`도 사용하며, `interrupted`로 표시된 턴은 건너뜁니다.
- `BackgroundNoiseMetric`, `LoudnessMetric`, `VolumeVarianceMetric`은 각 어시스턴트의 `Turn.audio`를 분석합니다. 한도(`min_snr_db`, `min_dbfs`/`max_dbfs`, `max_drift_db`)는 지표를 만들 때 바꿀 수 있습니다.
- `PitchVariationMetric`, `AbruptPitchJumpMetric`, `PausesMetric`은 각 어시스턴트의 `Turn.audio`를 분석합니다. `PitchConsistencyMetric`과 `LoudnessConsistencyMetric`은 최소 세 턴에 걸쳐 어시스턴트 오디오를 비교합니다. `SpeakingRateMetric`은 말한 단어 수를 세기 위해 각 어시스턴트의 `Turn.content`도 사용합니다.
- `AudioGlitchMetric`은 각 어시스턴트의 `Turn.audio`에서 지속음, 끊긴 스트림, 잘림, 클리핑을 분석합니다. 발신자의 오디오에는 점수를 매기지 않습니다.
- `TurnTakingNaturalnessMetric`은 아래의 타이밍 지표를 집계하므로 같은 통화 타임라인을 읽습니다. 테스트 케이스의 스테레오 `audio`가 있으면 그것을, 없으면 각 `Turn.audio.start_time`과 `Audio.duration`을 사용하며, `Turn.role`로 화자를 식별합니다.
- `ResponseLatencyMetric`, `ResponseDelayConsistencyMetric`, `TimeToFirstResponseMetric`, `AgentInterruptionMetric`은 같은 통화 타임라인을 읽으며, 발신자의 턴은 발신자가 언제 말하고 있었는지 아는 데만 사용합니다. `UserInterruptionMetric`은 반대쪽에서 그 타임라인을 읽어 발신자가 언제 에이전트의 말 위로 말하기 시작하는지 확인합니다. 한도(`max_latency_seconds`, `max_shift_seconds`, `max_wait_seconds`)는 지표를 만들 때 바꿀 수 있습니다.
- `FailedResponseMetric`은 턴의 순서, 턴의 `Turn.content`, 턴에 `Turn.audio`가 있는지를 읽습니다. `SilentReplyMetric`은 말할 `Turn.content`가 있는 각 어시스턴트의 `Turn.audio`를 분석합니다. `UnexpectedCallEndMetric`은 통화가 어떻게 끝났는지 알기 위해 테스트 케이스의 `metadata`와 마지막 턴들의 텍스트를 읽습니다. `RepromptMetric`은 턴의 순서와 발신자 발화의 텍스트를 읽습니다. 네 지표 모두 오디오가 없는 대화는 건너뜁니다.
- `AgentResponsivenessMetric`은 이 네 지표를 집계하며, 각 교환(발신자의 발화와 그에 대한 에이전트의 응답)을 한 번씩 셉니다.
- `TranscriptionAccuracyMetric`은 각 사용자의 `Turn.content`를 에이전트가 그에 대해 보고한 `Turn.provider_transcript`와 짝짓거나, `compare_against="audio"`이면 각 `Turn.audio`를 다시 전사해 시스템이 사용한 텍스트와 비교합니다.

`start_time`이 없는 오디오 클립도 어떻게 들렸는지는 평가할 수 있습니다. 그러나 침묵이나 겹침을 정직하게 추론하는 데는 사용할 수 없으므로, 타이밍 지표는 오디오에 통화 기준 위치가 없는 테스트 케이스를 건너뜁니다.

## 음성 모델

텍스트 음성 변환(TTS)과 음성 텍스트 변환(STT)은 LLM과 별개의 모델 계열이며, 공급자도 대체로 다릅니다. 실제로 다른 모델 유형이므로 `deepeval`은 `DeepEvalBaseLLM`에 `synthesize`/`transcribe` 메서드를 덧붙이는 대신 `DeepEvalBaseTTS`와 `DeepEvalBaseSTT`라는 자체 기본 클래스를 제공합니다. 음성 시뮬레이션에서 둘은 반대 역할을 하며, 품질의 중요도도 비대칭입니다.

`deepeval`은 현재 기본적으로 OpenAI의 TTS와 STT 모델을 사용합니다. 다른 공급자를 사용하려면 사용자 지정 음성 모델을 제공하세요. 필수 메서드는 [음성 모드](conversation-simulator-voice-mode.md#tts-and-stt-models)를 참고하세요.

### 텍스트 음성 변환(TTS)

TTS 모델은 텍스트를 음성 오디오로 바꿉니다. 음성 시뮬레이션에서 **TTS 모델은 시뮬레이션된 사용자의 목소리입니다**. 시뮬레이터가 생성하는 모든 사용자 메시지는 에이전트에 도달하기 전에 음성으로 합성됩니다.

일부 LLM 공급자(OpenAI, Gemini)도 TTS를 제공하지만, ElevenLabs, Cartesia, Inworld 같은 전문 업체가 자연스러움과 목소리 다양성에서 앞서 있습니다. 시뮬레이션 목적으로는 상용 음성 제품보다 기준이 낮습니다. 부자연스럽거나 알아듣기 어려운 음성은 전체 시뮬레이션을 왜곡하므로, 에이전트 자체의 음성 인식이 병목이 되지 않을 만큼 합성이 명확하면 됩니다.

### 음성 텍스트 변환(STT)

STT 모델은 음성 오디오를 텍스트로 바꿉니다. 음성 시뮬레이션에서 **STT 모델은 `deepeval`이 에이전트의 말을 듣는 방법입니다**. 각 음성 응답의 전사는 지표가 심사하는 `Turn.content`가 됩니다.

따라서 둘 중 STT의 품질이 더 중요합니다. 전사 정확도가 평가 품질을 직접 제한하며, 단어 오류율(WER) 같은 음성 전용 측정값을 좌우합니다.

## 끼어들기

기본적으로 시뮬레이션된 발신자는 끼어들지 않습니다. 말을 마친 다음 에이전트가 끝낼 때까지 기다렸다가 계속합니다. 이는 대화를 평가하는 가장 간단한 방법이지만, 말이 겹치거나 끼어드는 상황은 시험하지 않습니다.

통화에서 일어나는 일은 두 가지 별개의 요소가 결정합니다.

- **커넥터**는 오디오가 동시에 양방향으로 흐를 수 있는지 결정합니다. `LiveKitConnector` 같은 전이중(full-duplex) 커넥터는 발신자가 말하는 동안에도 듣게 하고, `CallbackVoiceConnector`처럼 그럴 수 없는 커넥터는 번갈아 가며 진행합니다.
- **페르소나**는 발신자가 이를 이용해 끼어들지 결정합니다. 끼어들기를 활성화하면 발신자가 에이전트의 말 위로 말할 수 있으며, 말이 겹치면 어느 한쪽이 양보합니다.

발신자가 얼마나 자주 끼어드는지와 겹침을 어떻게 처리하는지는 발신자의 특성이므로, 시뮬레이션된 발신자의 끼어들기 여부는 [페르소나](conversation-simulator-voice-personas.md)에서 구성합니다. 구성과 이중 통신 커넥터 요구 사항은 [끼어들기](conversation-simulator-voice-interruptions.md)를 참고하세요.

## 전송 계층과 커넥터

**전송 계층(transport)** 은 WebRTC나 WebSocket처럼 오디오가 이동하는 방법입니다. **커넥터(connector)** 는 그 전송 계층을 사용해 에이전트에 도달하는 `deepeval` 통합입니다. 커넥터는 기존 에이전트가 배포된 방식에 따라 선택하며, STT나 TTS 모델이 아닙니다.

`deepeval`은 현재 다음 커넥터를 제공합니다.

| 커넥터                | 에이전트가 다음과 같을 때 사용                     | 제공해야 하는 것                                                |
| ------------------------ | ------------------------------------------------ | --------------------------------------------------------------- |
| `ElevenLabsConnector`    | ElevenLabs 대화형 에이전트               | 에이전트 ID, 비공개 에이전트라면 API 키               |
| `LiveKitConnector`       | LiveKit 룸에서 실행 중                        | LiveKit URL, API 키, API 시크릿, 선택적 에이전트 디스패치 |
| `WebSocketConnector`     | 호환되는 원시 오디오 WebSocket으로 노출됨 | URL과 메시지 스키마                                 |
| `CallbackVoiceConnector` | 같은 Python 프로세스에서 직접 호출 가능   | 사용자 오디오를 받아 에이전트 응답을 반환하는 콜러블  |

처음 두 개는 공급자 통합입니다. `WebSocketConnector`는 구성 기반이므로 사용자 지정 WebSocket 에이전트에는 보통 새 래퍼 클래스가 필요하지 않습니다. `CallbackVoiceConnector`는 프로세스 내 옵션이며 파이프라인을 만들거나 테스트하는 동안 유용합니다. 전송 계층이나 메시지 수명 주기가 다른 에이전트에만 사용자 지정 `BaseVoiceConnector`가 필요합니다.

설치, 자격 증명, 메시지 스키마 옵션, 사용자 지정 커넥터 안내는 [음성 커넥터](conversation-simulator-voice-connectors.md)를 참고하세요.

커넥터는 시뮬레이션된 대화 전체에 걸쳐 에이전트 세션 하나를 유지합니다. 반이중(half-duplex) 모드에서는 한 번에 전체 교환 하나씩 그 세션을 진행합니다.

| 메서드            | 역할                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `connect()`       | 사용 가능한 에이전트 세션을 열고 유지합니다. 룸에 참여하거나 소켓을 열고, 인증하고, 오디오가 흐를 수 있을 때까지 기다립니다. |
| `exchange_turn()` | 사용자 오디오를 에이전트에게 재생하고, 음성 응답을 기다리고, 타이밍을 측정합니다.                                           |
| `disconnect()`    | 세션을 종료하고 리소스를 해제합니다.                                                                       |

`exchange_turn()`은 [음성 평가의 동작 방식](#how-voice-evals-work)의 3단계입니다. `connect()`와 `disconnect()`는 전체 대화를 감쌉니다. 즉, 대화마다 실시간 통화가 하나씩 있습니다.

```mermaid
sequenceDiagram
    participant Simulator as ConversationSimulator
    participant Connector
    participant Agent as Your Voice Agent

    Simulator->>Connector: connect()
    Connector->>Agent: join room / open socket / place call
    loop Every turn (step 3 of the loop)
        Simulator->>Connector: exchange_turn(user audio)
        Connector->>Agent: play user audio
        Agent-->>Connector: spoken reply
        Note over Connector: detect end of turn<br/>(silence / turn-complete event)
        Connector-->>Simulator: reply audio + latency_ms
    end
    Simulator->>Connector: disconnect()
    Connector->>Agent: end the call
```

커넥터마다 실시간 통화가 하나이므로, 시뮬레이션된 모든 대화는 자체 커넥터 사본을 받습니다. 최대 `max_concurrent`개의 통화가 세션을 공유하지 않고 동시에 실행됩니다. 시뮬레이터는 각 교환을 `ConversationalTestCase`의 일반 [`Turn`](#voice-data-on-test-cases)에 매핑합니다. 전송 응답 타입은 프로세스 내 에이전트를 감쌀 때만 직접 만들며, 자세한 내용은 [콜백](conversation-simulator-voice-connectors.md#callback)을 참고하세요. 커넥터별 턴 종료 동작은 [턴 감지](conversation-simulator-voice-connectors.md#turn-detection)에서 다룹니다.

## 테스트 케이스의 음성 데이터

음성 데이터는 이미 사용하는 것과 같은 테스트 케이스 클래스에 담기므로 이후 단계는 바꿀 필요가 없습니다. 음성 대화도 여전히 `Turn`으로 이루어진 `ConversationalTestCase`이며(`Turn` 클래스의 전체 구조는 [멀티턴 테스트 케이스](evaluation-multiturn-test-cases.md#turns)를 참고하세요), 그 위에 몇 가지 음성 필드가 추가됩니다.

```python
class Turn:
    role: Literal["user", "assistant"]
    content: str
    # Voice
    audio: Optional[Audio] = None
    latency_ms: Optional[float] = None
    interrupted: Optional[bool] = None
    ...
```

- **`Turn.audio`** 에는 해당 턴의 [`Audio`](#audio-data-model) 객체가 들어 있습니다. 사용자 턴에서는 합성된 사용자 음성, 어시스턴트 턴에서는 에이전트의 응답입니다. 클립 길이는 턴이 아니라 `Audio.duration`(초)에 있습니다.
- **`Turn.latency_ms`** 는 사용자의 오디오를 보낸 뒤 에이전트가 말을 시작하기까지 걸린 시간을 기록합니다(어시스턴트 턴만). 이는 대기 시간이며 응답이 얼마나 오래 지속되었는지가 아닙니다.
- **`Turn.interrupted`** 는 사용자가 끼어들어 이 어시스턴트 응답이 중간에 끊겼을 때 `True`입니다. 끼어들기를 시험하지 않았거나(반이중) 턴이 정상적으로 끝났으면 `None`으로 남습니다.

전사 텍스트는 여전히 각 `Turn.content`에 있으므로 모든 멀티턴 지표가 음성 대화에서도 그대로 동작합니다. 오디오와 타이밍 필드는 별도의 형식이 아니라 추가 신호입니다.

### `Audio` 데이터 모델

`deepeval`의 `Audio` 클래스 데이터 모델은 다음과 같습니다.

```python
class Audio:
    dataBase64: Optional[str] = None
    mimeType: Optional[str] = None
    url: Optional[str] = None
    sampleRate: Optional[int] = None
    encoding: Optional[str] = None
    duration: Optional[float] = None
    start_time: Optional[float] = None
```

`Audio`에는 필드가 **7개** 있습니다.

- [선택 사항] `url`: 로컬 파일 경로 또는 `http(s)://` URL인 문자열입니다. 설정하면 `mimeType`, `filename`, (로컬 파일의 경우) `dataBase64`가 자동으로 도출됩니다. 기본값은 `None`입니다.
- [선택 사항] `dataBase64`: 객체에 저장된 base64로 인코딩한 오디오 바이트의 문자열입니다. `Audio.from_bytes(...)`를 사용하거나 로컬 `url`을 불러올 때 자동으로 설정되며, 보통 직접 전달하지 않습니다. 기본값은 `None`입니다.
- [선택 사항] `mimeType`: `"audio/wav"`, `"audio/mpeg"`, `"audio/opus"`, `"audio/aac"`, `"audio/flac"`, `"audio/pcm"` 같은 오디오 MIME 타입을 지정하는 문자열입니다. `url`로 만들 때는 파일 확장자에서 추측합니다(대체값은 `"audio/wav"`). `Audio.from_bytes(...)`에는 필수입니다. 기본값은 `None`입니다.
- [선택 사항] `sampleRate`: Hz 단위의 정수 샘플링 속도입니다(예: `24000`). 메타데이터일 뿐이므로 알고 있을 때 설정하세요. 기본값은 `None`입니다.
- [선택 사항] `encoding`: 컨테이너/코덱 레이블 문자열입니다(예: `"wav"`). 메타데이터일 뿐입니다. 기본값은 `None`입니다.
- [선택 사항] `duration`: 이 오디오 클립의 길이를 초 단위로 나타내는 숫자입니다. 메타데이터일 뿐이며, 에이전트가 응답하는 데 걸린 시간(`Turn.latency_ms`)이 아니라 음성의 길이 *자체*입니다. 기본값은 `None`입니다.
- [선택 사항] `start_time`: 통화 시작부터 이 클립의 첫 프레임까지의 초입니다. 음성 시뮬레이션은 실시간 단조 통화 시계에서 이 값을 채웁니다. `duration`과 함께 사용하면 전체 통화 녹음을 중복 저장하지 않고도 지표가 실제 침묵과 겹침을 재구성할 수 있습니다. 직접 만들었거나 예전 방식의 오디오에서는 기본값이 `None`입니다.

`Audio`는 다음 두 방법 중 정확히 하나로 만드세요.

```python
from deepeval.test_case import Audio

# From a local or remote file — mimeType, filename, and bytes are handled for you
recording = Audio(url="./agent-reply.wav")

# From raw bytes (e.g. TTS or connector output) — encodes into dataBase64 for you
recording = Audio.from_bytes(wav_bytes, mimeType="audio/wav", sampleRate=24000)
```

`Audio.from_bytes(...)`는 지원되는 메모리 내 생성자입니다. 원시 `bytes`와 `mimeType`을 전달하면 내부적으로 `dataBase64`로 저장합니다. 일반적으로 `dataBase64=`를 직접 전달해서는 안 됩니다.

!!! info "Info"
    음성 시뮬레이션 중에는 `Audio` 객체를 직접 만들 일이 없습니다. TTS 모델과 커넥터가 객체를 만들어 `Turn`에 연결합니다. 녹음된 운영 통화로 만드는 경우처럼 테스트 케이스를 직접 조립할 때만 수동으로 만들게 됩니다.

## 음성 대화 시뮬레이션하기

`ConversationSimulator`는 이 모든 것을 하나로 묶습니다. `model_callback` 대신 `VoiceConfig`(커넥터 + 선택적 음성 모델)를 전달하면 시뮬레이션된 모든 대화가 음성 통화가 됩니다.

이 예제에서 `ElevenLabsConnector`는 기존 ElevenLabs 대화형 에이전트에 연결합니다. 이는 에이전트로 연결하는 다리이며, 시뮬레이션된 발신자가 사용하는 TTS와 STT 모델은 `VoiceConfig` 기본값 그대로입니다.

```python
from deepeval.voice import VoiceConfig, ElevenLabsConnector
from deepeval.simulator import ConversationSimulator

simulator = ConversationSimulator(
    voice_config=VoiceConfig(connector=ElevenLabsConnector(agent_id="your-agent-id")),
)
```

구성과 사용자 지정 음성 모델은 [음성 모드](conversation-simulator-voice-mode.md)를, 커넥터 목록은 [음성 커넥터](conversation-simulator-voice-connectors.md)를, 누가 전화를 거는지는 [페르소나](conversation-simulator-voice-personas.md)를, 끼어들기는 [끼어들기](conversation-simulator-voice-interruptions.md)를 참고하세요.

## 자주 묻는 질문

??? question "에이전트에 이미 TTS와 STT가 있는데 `deepeval`에 자체 TTS와 STT가 필요한 이유는 무엇인가요?"
    에이전트의 음성 스택은 테스트 대상 시스템의 *내부*에 있습니다. `deepeval`의 음성 모델은 통화의 반대편에 있습니다. 시뮬레이션된 발신자의 입과 귀로서 에이전트에게 사용자 턴을 말하고, 지표가 대화를 심사할 수 있도록 에이전트의 답을 전사합니다.

??? question "에이전트에 연결하려면 어떤 커넥터를 사용해야 하나요?"
    에이전트가 이미 배포된 방식에 맞는 커넥터를 사용하세요. ElevenLabs 대화형 에이전트에는 `ElevenLabsConnector`, LiveKit 룸에는 `LiveKitConnector`, 호환되는 원시 오디오 WebSocket에는 `WebSocketConnector`를 사용합니다. 같은 Python 프로세스에서 호출할 수 있는 에이전트에는 `CallbackVoiceConnector`를 사용하세요.

??? question "`latency_ms`는 정확히 무엇을 측정하나요?"
    시뮬레이션된 사용자의 오디오를 보낸 때부터 에이전트의 음성 응답을 포착한 때까지의 시간입니다. 정확한 측정 경계는 커넥터의 전송 계층에 따라 다르므로, 같은 유형의 커넥터로 측정한 지연 시간끼리 비교하세요.

??? question "기존 멀티턴 지표가 음성 대화에서도 동작하나요?"
    네. 음성 시뮬레이션은 전사 텍스트가 각 `Turn.content`에 있는 표준 `ConversationalTestCase`를 만들며, `TurnRelevancyMetric` 같은 지표는 텍스트 대화와 똑같이 이를 심사합니다. 오디오와 `latency_ms` 필드는 그 위에 더해지는 추가 신호입니다.

??? question "커넥터 하나로 여러 대화를 동시에 처리할 수 있나요?"
    커넥터는 단일 실시간 통화를 유지하므로, 시뮬레이터는 각 대화에 자체 사본을 주고, 첫 턴 전에 연결하고, 대화가 끝나면 연결을 끊습니다. 최대 `max_concurrent`개의 통화가 동시에 실행됩니다. 하나의 룸이나 통화에 묶인 커넥터는 복사할 수 없으므로, 대신 새 커넥터를 만드는 함수를 전달하세요.
