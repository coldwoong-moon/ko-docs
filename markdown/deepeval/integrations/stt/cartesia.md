<!-- 원문: https://deepeval.com/integrations/stt/cartesia | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Cartesia STT

`deepeval`에서는 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 때 Cartesia를 사용해 음성을 텍스트로 전사할 수 있습니다. 전사는 에이전트의 음성 응답을 멀티턴 지표가 판단하는 `Turn.content`로 바꾸는 과정이므로, 그 정확도가 해당 지표가 대화를 얼마나 충실하게 보는지를 직접 제한합니다.

!!! info "Info"
    Cartesia에는 공급업체 SDK가 아니라 일반 HTTP로 접근하므로 `pip install deepeval`만 있으면 됩니다. 추가로 설치할 패키지도, 고정할 버전도 없습니다.

### API 키 설정하기

DeepEval은 임포트할 때 `.env.local`, `.env` 순서로 자동 로드합니다(프로세스 환경 -> `.env.local` -> `.env`).

**권장(로컬 개발):**

```bash
# .env.local
CARTESIA_API_KEY=<your-cartesia-api-key>
```

**대안(셸/CI):**

```bash
export CARTESIA_API_KEY=<your-cartesia-api-key>
```

**대안(노트북):**

노트북 환경(Jupyter 또는 Colab)에서 작업한다면 셀에서 `CARTESIA_API_KEY`를 설정하세요.

```bash
%env CARTESIA_API_KEY=<your-cartesia-api-key>
```

### 명령줄

모든 음성 시뮬레이션에서 Cartesia로 전사하려면 다음을 실행하세요.

```bash
deepeval set-stt cartesia --model=ink-whisper
```

`--model`은 선택 사항이며 기본값은 Cartesia 자체의 기본 모델입니다.

!!! info "Info"
    위의 명령은 Python 코드에서 재정의하지 않는 한 Cartesia를 기본 음성 텍스트 변환 제공자로 설정합니다. 다른 제공자를 사용하려면 해당 제공자로 `deepeval set-stt`를 실행하거나, OpenAI 기본값으로 되돌리세요.

    ```bash
    deepeval unset-stt
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

기본 OpenAI 모델 대신 Ink로 전사하려면 `VoiceConfig`에 `CartesiaSTTModel`을 전달하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.models import CartesiaSTTModel
    from deepeval.voice import VoiceConfig

    stt_model = CartesiaSTTModel(
        model="ink-whisper",
        language="en",
    )
    voice_config = VoiceConfig(
        stt_model=stt_model,
        ...,
    )
    ```

    `CartesiaSTTModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **8개**입니다.

    - [선택 사항] `model`: 사용할 전사 모델의 이름을 지정하는 문자열입니다. 기본값은 `ink-whisper`입니다.
    - [선택 사항] `api_key`: Cartesia API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `CARTESIA_API_KEY`이며, 둘 다 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
    - [선택 사항] `base_url`: Cartesia API에 접근할 사용자 지정 엔드포인트를 지정하는 문자열입니다. 기본값은 `https://api.cartesia.ai`입니다.
    - [선택 사항] `language`: 음성 언어를 고정하는 [ISO-639-1](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes) 코드 문자열(예: `"en"`)입니다. 기본값은 `None`이며, Cartesia는 이를 영어로 해석합니다.
    - [선택 사항] `api_version`: 호출할 Cartesia API의 날짜를 나타내는 문자열이며 모든 요청에 전송됩니다. 기본값은 `2026-08-14`이며, 서버 측 릴리스가 실행 도중 응답 형태를 바꿀 수 없도록 고정되어 있습니다.
    - [선택 사항] `cost_per_minute`: 비용 계산에 사용하는 분당 가격을 설정하는 부동소수점 수입니다. 기본값은 `None`입니다.
    - [선택 사항] `transcription_kwargs`: Cartesia의 `/stt` 엔드포인트에 전달하는 추가 멀티파트 필드의 딕셔너리입니다.
    - [선택 사항] `timeout`: 요청을 포기하기 전까지 기다리는 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `120.0`입니다.

    !!! tip "Tip"
        `deepeval`에 해당 필드가 없는 Cartesia 매개변수는 `transcription_kwargs`로 전달할 수 있으며 그대로 전송됩니다.

=== "ENV"

    먼저 API 키를 설정하고 Cartesia를 전사 제공자로 선택하세요.

    ```bash
    # .env.local
    CARTESIA_API_KEY=<your-cartesia-api-key>
    USE_CARTESIA_STT=1
    DEEPEVAL_STT_MODEL=ink-whisper
    ```

    `deepeval set-stt cartesia --model ink-whisper`는 같은 변수들을 대신 기록합니다. `DEEPEVAL_STT_MODEL`은 선택 사항입니다. `ink-whisper`가 여기에서 Cartesia의 기본값이므로, 생략해도 전사는 이 모델에서 실행됩니다.

    코드에서 모델 이름을 전달할 수도 있으며, 이는 `DEEPEVAL_STT_MODEL`보다 우선합니다.

    ```python
    from deepeval.voice import VoiceConfig

    voice_config = VoiceConfig(
        stt_model="ink-whisper",
        ...,
    )
    ```

    `USE_CARTESIA_STT`를 설정하면 모델 이름만 쓰는 것이 `CartesiaSTTModel(model=...)`의 축약형이 됩니다. 언어를 고정하려면 모델 객체 자체를 전달하세요.

<!-- -->

### 사용할 수 있는 Cartesia 모델

- `ink-whisper`(기본값)

Cartesia의 배치 엔드포인트는 `ink-whisper` 계열만 제공합니다. `ink-2`는 실시간 전용이며 여기에서는 전사하지 못합니다.
