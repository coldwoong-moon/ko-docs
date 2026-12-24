<!-- 원문: https://deepeval.com/integrations/audio-decision-models/openai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenAI 오디오 결정

`deepeval`은 `hybrid` 음성 평가 모드에서 음성 지표를 위한 오디오 결정 모델로 OpenAI의 오디오 모델을 사용할 수 있도록 지원합니다. 오디오 결정 모델은 읽는 대신 듣는 결정 모델입니다. 녹음을 듣고 그에 관한 예/아니요 질문에 얼마나 확신하는지와 함께 답합니다. 시작하려면 OpenAI API 키를 설정해야 합니다.

에코나 갑작스러운 잘림 같은 음성 지표는 신호 처리로 통화 녹음의 이벤트를 감지합니다. 빠르지만 사람이라면 문제라고 하지 않을 것을 표시할 수 있습니다. `hybrid` 모드에서는 오디오 결정 모델이 표시된 각 이벤트 주변의 짧은 클립을 듣고, 지표의 점수를 매기기 전에 실제가 아니라고 판단한 이벤트를 기각합니다.

### API 키 설정하기

DeepEval은 임포트할 때 `.env.local`, `.env` 순서로 자동 로드합니다(프로세스 환경 -> `.env.local` -> `.env`).

**권장(로컬 개발):**

```bash
# .env.local
OPENAI_API_KEY=<your-openai-api-key>
```

**대안(셸/CI):**

```bash
export OPENAI_API_KEY=<your-openai-api-key>
```

**대안(노트북):**

노트북 환경(Jupyter 또는 Colab)에서 작업한다면 셀에서 `OPENAI_API_KEY`를 설정하세요.

```bash
%env OPENAI_API_KEY=<your-openai-api-key>
```

### 명령줄

음성 지표는 기본적으로 모델을 호출하지 않는 `deterministic` 음성 평가 모드로 실행됩니다. 모든 음성 지표에서 표시된 이벤트를 다시 확인하려면 다음을 실행하세요.

```bash
deepeval set-voice-eval-mode hybrid
```

!!! info "Info"
    위의 명령은 Python 코드에서 재정의하지 않는 한 `hybrid`를 모든 음성 지표의 음성 평가 모드로 설정합니다. 기본값으로 되돌리려면 다음을 실행하세요.

    ```bash
    deepeval set-voice-eval-mode deterministic
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [CLI -> 영구 저장 및 비밀 정보](../../docs/command-line-interface.md#persistence--secrets)를 참고하세요.

### 코드에서

이 확인에 OpenAI 오디오 모델을 사용하려면 `OpenAIAudioDecisionModel`을 정의하고 음성 지표의 `audio_decision_model`로 전달하세요. 기본적으로 `model`은 `gpt-audio`로 설정됩니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import EchoMetric
    from deepeval.models import OpenAIAudioDecisionModel

    model = OpenAIAudioDecisionModel(model="gpt-audio")
    echo = EchoMetric(
        audio_decision_model=model,
        eval_mode="hybrid",
    )
    ```

    `OpenAIAudioDecisionModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **3개**입니다.

    - [선택 사항] `model`: 사용할 OpenAI 오디오 모델의 이름을 지정하는 문자열입니다. 기본값은 `gpt-audio`입니다.
    - [선택 사항] `api_key`: OpenAI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OPENAI_API_KEY`이며, 둘 다 설정되어 있지 않으면 모델을 만들 때 오류를 발생시킵니다.
    - [선택 사항] `base_url`: OpenAI API에 접근할 사용자 지정 엔드포인트를 지정하는 문자열입니다.

    !!! note "Note"
        `OpenAIAudioDecisionModel`은 예/아니요 질문에만 답합니다. 이 확인을 실행하는 모든 음성 지표가 예/아니요 질문을 하므로 모든 지표에서 작동합니다.

=== "ENV"

    먼저 API 키와 음성 평가 모드를 설정하세요.

    ```bash
    # .env.local
    OPENAI_API_KEY=<your-openai-api-key>
    DEEPEVAL_VOICE_EVAL_MODE=hybrid
    ```

    `deepeval set-voice-eval-mode hybrid`는 `DEEPEVAL_VOICE_EVAL_MODE`를 대신 기록합니다. 그러면 음성 지표는 `eval_mode` 없이도 확인을 실행하지만, 코드에서 `OpenAIAudioDecisionModel`은 여전히 전달해야 합니다. `audio_decision_model`이 없는 `hybrid` 지표는 [Hume의 오디오 결정 모델](https://deepeval.com/integrations/audio-decision-models/hume)을 사용하며 `HUME_API_KEY`가 필요하기 때문입니다.

    ```python
    from deepeval.metrics import EchoMetric
    from deepeval.models import OpenAIAudioDecisionModel

    echo = EchoMetric(audio_decision_model=OpenAIAudioDecisionModel())
    ```

    지표에 전달한 `eval_mode`는 `DEEPEVAL_VOICE_EVAL_MODE`보다 우선합니다. `deterministic` 모드에서는 전달한 `audio_decision_model`을 사용하지 않습니다.

<!-- -->

### 지원되는 지표

다음 음성 지표는 `audio_decision_model`과 `eval_mode`를 받습니다.

| 지표 | 클래스 | 표시된 각 클립에 대해 묻는 질문 |
| --- | --- | --- |
| [갑작스러운 잘림](../../docs/metrics-abrupt-cut-off.md) | `AbruptCutoffMetric` | 화자의 목소리가 단어나 문장 중간에 갑자기 잘리나요? |
| [오디오 끊김](../../docs/metrics-audio-dropout.md) | `AudioDropoutMetric` | 화자의 오디오가 단어 중간에 갑자기 끊기거나 조용해졌다가 다시 돌아오나요? |
| [끊긴 스트림](../../docs/metrics-dead-stream.md) | `DeadStreamMetric` | 전화가 끊긴 것처럼 화자의 오디오가 중간에 완전히 끊기나요? |
| [에코](../../docs/metrics-echo.md) | `EchoMetric` | 이 발신자의 회선에서 AI 에이전트 자신의 목소리가 되돌아 들리나요? |
| [배경 소음](../../docs/metrics-background-noise.md) | `BackgroundNoiseMetric` | 화자 뒤에서 거슬리는 배경 소음이 들리나요? |
| [급격한 음높이 도약](../../docs/metrics-abrupt-pitch-jump.md) | `AbruptPitchJumpMetric` | 오류가 나거나 갈라진 것처럼 화자의 목소리가 갑자기 다른 음높이로 뛰나요? |
| [멈춤](../../docs/metrics-pauses.md) | `PausesMetric` | 화자가 말하는 도중에 부자연스럽게 오래 멈추나요?<br>화자가 말하고 있어야 하는 이 클립의 대부분이 침묵인가요? |
| [음높이 변화](../../docs/metrics-pitch-variation.md) | `PitchVariationMetric` | 화자의 목소리가 로봇이 읽는 것처럼 밋밋하고 단조로운가요?<br>화자의 음높이가 부자연스럽게 들릴 정도로 불규칙하게 오르내리나요? |
| [말하기 속도](../../docs/metrics-speaking-rate.md) | `SpeakingRateMetric` | 화자가 부자연스럽게 느리게 말하나요?<br>화자가 부자연스럽게 빠르게 말하나요? |
| [응답 실패](../../docs/metrics-failed-response.md) | `FailedResponseMetric` | AI 에이전트가 여기에서 답하지 않고 침묵하나요? |
| [무음 응답](../../docs/metrics-silent-reply.md) | `SilentReplyMetric` | AI 에이전트가 여기에서 아무 말도 하지 않고 침묵하나요? |
| [에이전트 끼어들기](../../docs/metrics-agent-interruption.md) | `AgentInterruptionMetric` | 이 클립에서 배경 소음, 숨소리, 침묵만이 아니라 사람이 말하고 있나요? |
| [사용자 끼어들기](../../docs/metrics-user-interruption.md) | `UserInterruptionMetric` | 이 클립에서 배경 소음, 숨소리, 침묵만이 아니라 사람이 말하고 있나요? |

표시된 각 이벤트에 대해 `deepeval`은 이벤트 주변을 최소 5초 길이의 클립으로 자르고(응답 전체로 판단하는 이벤트는 응답 전체를 사용) 위의 질문을 합니다. 모델이 '예'에 50% 미만의 확률을 준 이벤트는 점수를 매기기 전에 버립니다. 클립을 자를 수 없거나 확인이 실패하면 이벤트를 유지하므로, API 오류 때문에 지표가 더 관대해지는 일은 없습니다. 예외는 모델이 확인하도록 표시되기만 한 이벤트이며, 들을 수 없으면 집계하지 않습니다. [말하기 속도](../../docs/metrics-speaking-rate.md)와 [급격한 음높이 도약](../../docs/metrics-abrupt-pitch-jump.md)은 경계에 있는 응답도 모델에 보내므로, `hybrid`에서는 결정론적 확인이라면 통과시켰을 응답을 표시할 수 있습니다.

[음성 자연스러움](../../docs/metrics-voice-naturalness.md)처럼 이 지표 중 하나라도 포함하는 복합 지표도 `audio_decision_model`과 `eval_mode`를 받아 해당 부분에 전달합니다.

### 사용할 수 있는 OpenAI 오디오 모델

- `gpt-audio`(기본값)
- `gpt-audio-1.5`
- `gpt-audio-2025-08-28`
- `gpt-audio-mini`
- `gpt-audio-mini-2025-10-06`
- `gpt-audio-mini-2025-12-15`
