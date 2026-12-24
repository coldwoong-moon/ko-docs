<!-- 원문: https://deepeval.com/integrations/tts/elevenlabs | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ElevenLabs TTS

`deepeval`에서는 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 때 ElevenLabs를 사용해 텍스트를 음성으로 변환할 수 있습니다. 합성은 시뮬레이션된 사용자의 메시지를 에이전트에게 말하는 과정이므로, 에이전트 자체의 음성 인식은 그 명료함에 의존해 작동합니다.

ElevenLabs에는 공급업체 SDK가 아니라 일반 HTTP로 접근하므로 `pip install deepeval`만 있으면 됩니다. 추가로 설치할 패키지도, 고정할 버전도 없습니다.

!!! note "Note"
    이 페이지는 ElevenLabs에서 호스팅되는 음성 에이전트에 연결하는 [`ElevenLabsConnector`](../voice-agent-connectors/elevenlabs.md)와 관련이 없습니다. 이 페이지는 대화에서 시뮬레이션된 사용자 쪽을 말하는 모델에 관한 것이며, 어떤 플랫폼의 에이전트에도 사용할 수 있습니다.

### API 키 설정하기

DeepEval은 임포트할 때 `.env.local`, `.env` 순서로 자동 로드합니다(프로세스 환경 -> `.env.local` -> `.env`).

**권장(로컬 개발):**

```bash
# .env.local
ELEVENLABS_API_KEY=<your-elevenlabs-api-key>
```

**대안(셸/CI):**

```bash
export ELEVENLABS_API_KEY=<your-elevenlabs-api-key>
```

**대안(노트북):**

노트북 환경(Jupyter 또는 Colab)에서 작업한다면 셀에서 `ELEVENLABS_API_KEY`를 설정하세요.

```bash
%env ELEVENLABS_API_KEY=<your-elevenlabs-api-key>
```

### 명령줄

모든 음성 시뮬레이션에서 ElevenLabs로 말하려면 다음을 실행하세요.

```bash
deepeval set-tts elevenlabs --model=eleven_flash_v2_5
```

`--model`은 선택 사항이며 기본값은 ElevenLabs 자체의 기본 모델입니다.

!!! info "Info"
    위의 명령은 Python 코드에서 재정의하지 않는 한 ElevenLabs를 기본 텍스트 음성 변환 제공자로 설정합니다. 다른 제공자를 사용하려면 해당 제공자로 `deepeval set-tts`를 실행하거나, OpenAI 기본값으로 되돌리세요.

    ```bash
    deepeval unset-tts
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

기본 OpenAI 모델 대신 ElevenLabs로 합성하려면 `VoiceConfig`에 `ElevenLabsTTSModel`을 전달하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.models import ElevenLabsTTSModel
    from deepeval.voice import VoiceConfig

    tts_model = ElevenLabsTTSModel(
        model="eleven_flash_v2_5",
        voice="JBFqnCBsd6RMkjVDRZzb",
    )
    voice_config = VoiceConfig(
        tts_model=tts_model,
        ...,
    )
    ```

    `ElevenLabsTTSModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **10개**입니다.

    - [선택 사항] `model`: 사용할 음성 모델의 이름을 지정하는 문자열입니다. 기본값은 `eleven_flash_v2_5`입니다.
    - [선택 사항] `api_key`: ElevenLabs API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `ELEVENLABS_API_KEY`이며, 둘 다 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
    - [선택 사항] `base_url`: ElevenLabs API에 접근할 사용자 지정 엔드포인트를 지정하는 문자열입니다. 기본값은 `https://api.elevenlabs.io`입니다.
    - [선택 사항] `voice`: Voice Library 또는 자신의 계정에 있는 음성 ID 문자열입니다. 기본값은 `JBFqnCBsd6RMkjVDRZzb`(George)입니다.
    - [선택 사항] `sample_rate`: 합성에 사용할 정수 샘플 레이트로, `8000`, `16000`, `22050`, `24000`, `32000`, `44100`, `48000` 중 하나입니다. 그 밖의 값은 즉시 오류를 발생시킵니다. 기본값은 `24000`입니다.
    - [선택 사항] `language_code`: 말하는 언어를 강제하는 [ISO-639-1](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes) 코드 문자열입니다. 기본값은 `None`입니다.
    - [선택 사항] `voice_settings`: `stability`, `similarity_boost`, `speed` 같은 ElevenLabs 음성 설정의 딕셔너리입니다. 기본값은 `None`입니다.
    - [선택 사항] `cost_per_1m_chars`: 비용 계산에 사용하는 문자당 가격을 재정의하는 부동소수점 수입니다. 기본값은 모델의 내장 가격입니다.
    - [선택 사항] `generation_kwargs`: ElevenLabs의 텍스트 음성 변환 요청 본문에 전달하는 추가 매개변수의 딕셔너리입니다.
    - [선택 사항] `timeout`: 요청을 포기하기 전까지 기다리는 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `120.0`입니다.

    !!! tip "Tip"
        `seed`, `previous_text`, `apply_text_normalization`처럼 `deepeval`에 해당 필드가 없는 ElevenLabs 매개변수는 `generation_kwargs`로 전달할 수 있으며 그대로 전송됩니다.

=== "ENV"

    먼저 API 키를 설정하고 ElevenLabs를 음성 제공자로 선택하세요.

    ```bash
    # .env.local
    ELEVENLABS_API_KEY=<your-elevenlabs-api-key>
    USE_ELEVENLABS_TTS=1
    DEEPEVAL_TTS_MODEL=eleven_flash_v2_5
    ```

    `deepeval set-tts elevenlabs --model eleven_flash_v2_5`는 같은 변수들을 대신 기록합니다. `DEEPEVAL_TTS_MODEL`은 선택 사항입니다. `eleven_flash_v2_5`가 여기에서 ElevenLabs의 기본값이므로, 생략해도 합성은 이 모델에서 실행됩니다.

    코드에서 모델 이름을 전달할 수도 있으며, 이는 `DEEPEVAL_TTS_MODEL`보다 우선합니다.

    ```python
    from deepeval.voice import VoiceConfig

    voice_config = VoiceConfig(
        tts_model="eleven_flash_v2_5",
        ...,
    )
    ```

    `USE_ELEVENLABS_TTS`를 설정하면 모델 이름만 쓰는 것이 `ElevenLabsTTSModel(model=...)`의 축약형이 되며, 기본 George 음성으로 말합니다. 다른 음성을 고르거나 샘플 레이트를 바꾸려면 모델 객체 자체를 전달하세요.

<!-- -->

### 사용할 수 있는 ElevenLabs 모델

- `eleven_flash_v2_5`(기본값)
- `eleven_flash_v2`
- `eleven_turbo_v2_5`
- `eleven_turbo_v2`
- `eleven_multilingual_v2`
- `eleven_v3`
- `eleven_v3_conversational`
