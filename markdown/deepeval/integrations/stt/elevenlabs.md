<!-- 원문: https://deepeval.com/integrations/stt/elevenlabs | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ElevenLabs STT

`deepeval`에서는 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 때 ElevenLabs를 사용해 음성을 텍스트로 전사할 수 있습니다. 전사는 에이전트의 음성 응답을 멀티턴 지표가 판단하는 `Turn.content`로 바꾸는 과정이므로, 그 정확도가 해당 지표가 대화를 얼마나 충실하게 보는지를 직접 제한합니다.

!!! caution "Caution"
    이 페이지는 ElevenLabs에서 호스팅되는 음성 에이전트에 연결하는 [`ElevenLabsConnector`](../voice-agent-connectors/elevenlabs.md)와 관련이 없습니다. 이 페이지는 에이전트의 응답을 전사하는 모델에 관한 것이며, 어떤 플랫폼의 에이전트에도 사용할 수 있습니다.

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

모든 음성 시뮬레이션에서 ElevenLabs로 전사하려면 다음을 실행하세요.

```bash
deepeval set-stt elevenlabs --model=scribe_v2
```

`--model`은 선택 사항이며 기본값은 ElevenLabs 자체의 기본 모델입니다.

!!! info "Info"
    위의 명령은 Python 코드에서 재정의하지 않는 한 ElevenLabs를 기본 음성 텍스트 변환 제공자로 설정합니다. 다른 제공자를 사용하려면 해당 제공자로 `deepeval set-stt`를 실행하거나, OpenAI 기본값으로 되돌리세요.

    ```bash
    deepeval unset-stt
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

기본 OpenAI 모델 대신 Scribe로 전사하려면 `VoiceConfig`에 `ElevenLabsSTTModel`을 전달하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.models import ElevenLabsSTTModel
    from deepeval.voice import VoiceConfig

    stt_model = ElevenLabsSTTModel(
        model="scribe_v2",
        language="en",
    )
    voice_config = VoiceConfig(
        stt_model=stt_model,
        ...,
    )
    ```

    `ElevenLabsSTTModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

    - [선택 사항] `model`: 사용할 전사 모델의 이름을 지정하는 문자열입니다. 기본값은 `scribe_v2`입니다.
    - [선택 사항] `api_key`: ElevenLabs API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `ELEVENLABS_API_KEY`이며, 둘 다 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
    - [선택 사항] `base_url`: ElevenLabs API에 접근할 사용자 지정 엔드포인트를 지정하는 문자열입니다. 기본값은 `https://api.elevenlabs.io`입니다.
    - [선택 사항] `language`: 음성 언어를 고정하는 [ISO-639-1](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes) 코드 문자열(예: `"en"`)입니다. 대신 Scribe가 언어를 감지하게 하려면 `"auto"`를 전달하세요. 기본값은 `None`이며, 이 경우에도 언어를 감지합니다.
    - [선택 사항] `cost_per_hour`: 비용 계산에 사용하는 시간당 가격을 재정의하는 부동소수점 수입니다. 기본값은 모델의 내장 가격입니다.
    - [선택 사항] `transcription_kwargs`: ElevenLabs의 `/v1/speech-to-text` 엔드포인트에 전달하는 추가 멀티파트 필드의 딕셔너리입니다.
    - [선택 사항] `timeout`: 요청을 포기하기 전까지 기다리는 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `120.0`입니다.

    !!! tip "Tip"
        `diarize`, `tag_audio_events`, `num_speakers`처럼 `deepeval`에 해당 필드가 없는 ElevenLabs 매개변수는 `transcription_kwargs`로 전달할 수 있으며 그대로 전송됩니다.

=== "ENV"

    먼저 API 키를 설정하고 ElevenLabs를 전사 제공자로 선택하세요.

    ```bash
    # .env.local
    ELEVENLABS_API_KEY=<your-elevenlabs-api-key>
    USE_ELEVENLABS_STT=1
    DEEPEVAL_STT_MODEL=scribe_v2
    ```

    `deepeval set-stt elevenlabs --model scribe_v2`는 같은 변수들을 대신 기록합니다. `DEEPEVAL_STT_MODEL`은 선택 사항입니다. 생략하면 전사는 ElevenLabs의 기본 모델에서 실행됩니다.

    코드에서 모델 이름을 전달할 수도 있으며, 이는 `DEEPEVAL_STT_MODEL`보다 우선합니다.

    ```python
    from deepeval.voice import VoiceConfig

    voice_config = VoiceConfig(
        stt_model="scribe_v2",
        ...,
    )
    ```

    `USE_ELEVENLABS_STT`를 설정하면 모델 이름만 쓰는 것이 `ElevenLabsSTTModel(model=...)`의 축약형이 됩니다. 언어를 고정하려면 모델 객체 자체를 전달하세요.

<!-- -->

### 사용할 수 있는 ElevenLabs 모델

- `scribe_v2`(기본값)
- `scribe_v1`(v2로 대체되어 사용 중단됨)
