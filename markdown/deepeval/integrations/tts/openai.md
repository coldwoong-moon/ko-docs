<!-- 원문: https://deepeval.com/integrations/tts/openai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenAI TTS

`deepeval`에서는 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 때 OpenAI를 사용해 텍스트를 음성으로 변환할 수 있습니다. 합성은 시뮬레이션된 사용자의 메시지를 에이전트에게 말하는 과정이므로, 에이전트 자체의 음성 인식은 그 명료함에 의존해 작동합니다.

!!! tip "Tip"
    OpenAI는 음성 시뮬레이션의 기본 TTS이므로, `alloy` 목소리로 말하는 `gpt-4o-mini-tts`로 충분하다면 `OPENAI_API_KEY`만 있으면 됩니다.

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

모든 음성 시뮬레이션에서 OpenAI로 말하려면 다음을 실행하세요.

```bash
deepeval set-tts openai --model=tts-1-hd
```

`--model`은 선택 사항이며 기본값은 OpenAI 자체의 기본 모델입니다.

!!! info "Info"
    아무것도 선택하지 않으면 이미 OpenAI가 텍스트 음성 변환 제공자이므로, 이 명령은 주로 모델을 고정하거나 다른 제공자를 설정한 뒤 되돌릴 때 필요합니다. 선택을 완전히 지워도 OpenAI가 됩니다.

    ```bash
    deepeval unset-tts
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

기본값이 아닌 모델로 합성하거나 목소리를 고르려면 `VoiceConfig`에 `OpenAITTSModel`을 전달하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.models import OpenAITTSModel
    from deepeval.voice import VoiceConfig

    tts_model = OpenAITTSModel(
        model="gpt-4o-mini-tts",
        voice="coral",
    )
    voice_config = VoiceConfig(
        tts_model=tts_model,
        ...,
    )
    ```

    `OpenAITTSModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

    - [선택 사항] `model`: 사용할 음성 모델의 이름을 지정하는 문자열입니다. 기본값은 `gpt-4o-mini-tts`입니다.
    - [선택 사항] `api_key`: OpenAI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OPENAI_API_KEY`이며, 둘 다 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
    - [선택 사항] `base_url`: OpenAI API에 접근할 사용자 지정 엔드포인트를 지정하는 문자열입니다. 기본값은 `None`입니다.
    - [선택 사항] `voice`: 말할 때 사용할 `"alloy"`, `"onyx"`, `"shimmer"` 같은 OpenAI 목소리의 이름을 지정하는 문자열입니다. 기본값은 `alloy`입니다.
    - [선택 사항] `response_format`: 합성된 턴의 오디오 형식을 나타내는 문자열이며, `"wav"`, `"mp3"`, `"opus"`, `"aac"`, `"flac"`, `"pcm"` 중 하나입니다. 기본값은 `"wav"`입니다.
    - [선택 사항] `cost_per_1m_chars`: 비용 계산에 사용하는 문자당 가격을 재정의하는 부동소수점 수입니다. 기본값은 모델의 내장 가격입니다.
    - [선택 사항] `generation_kwargs`: OpenAI의 `audio.speech.create(...)` 호출에 전달하는 추가 매개변수의 딕셔너리입니다.

    !!! tip "Tip"
        각 합성 요청과 함께 보내려는 `**kwargs`는 `generation_kwargs` 매개변수로 전달할 수 있습니다. 그 밖에 전달하는 것은 대신 OpenAI 클라이언트 생성자로 가며, `organization`이나 `timeout` 같은 옵션이 여기에 해당합니다.

=== "ENV"

    먼저 API 키를 설정하세요.

    ```bash
    # .env.local
    OPENAI_API_KEY=<your-openai-api-key>
    DEEPEVAL_TTS_MODEL=tts-1-hd
    ```

    `USE_*_TTS` 플래그가 설정되어 있지 않으면 OpenAI가 음성 제공자이므로, `USE_OPENAI_TTS=1`은 다른 제공자를 선택한 뒤 되돌릴 때만 필요합니다. `deepeval set-tts openai --model tts-1-hd`는 둘 다 대신 기록합니다.

    코드에서 모델 이름을 전달할 수도 있으며, 이는 `DEEPEVAL_TTS_MODEL`보다 우선합니다.

    ```python
    from deepeval.voice import VoiceConfig

    voice_config = VoiceConfig(
        tts_model="tts-1-hd",
        ...,
    )
    ```

    모델 이름만 쓰는 것은 `OpenAITTSModel(model=...)`의 축약형이므로, `tts_model`을 완전히 생략해도 합성은 여전히 `gpt-4o-mini-tts`에서 실행됩니다. 목소리를 고르려면 모델 객체 자체를 전달하세요.

<!-- -->

### 사용할 수 있는 OpenAI 모델

- `gpt-4o-mini-tts`(기본값)
- `tts-1`
- `tts-1-hd`
