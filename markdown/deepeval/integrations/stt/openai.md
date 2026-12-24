<!-- 원문: https://deepeval.com/integrations/stt/openai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenAI STT

`deepeval`에서는 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 때 OpenAI를 사용해 음성을 텍스트로 전사할 수 있습니다. 전사는 에이전트의 음성 응답을 멀티턴 지표가 판단하는 `Turn.content`로 바꾸는 과정이므로, 그 정확도가 해당 지표가 대화를 얼마나 충실하게 보는지를 직접 제한합니다.

!!! tip "Tip"
    OpenAI는 음성 시뮬레이션의 기본 STT 모델이므로, `gpt-4o-transcribe`로 충분하다면 `OPENAI_API_KEY`만 있으면 됩니다.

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

모든 음성 시뮬레이션에서 OpenAI로 전사하려면 다음을 실행하세요.

```bash
deepeval set-stt openai --model=whisper-1
```

`--model`은 선택 사항이며 기본값은 OpenAI 자체의 기본 모델입니다.

!!! info "Info"
    아무것도 선택하지 않으면 이미 OpenAI가 음성 텍스트 변환 제공자이므로, 이 명령은 주로 모델을 고정하거나 다른 제공자를 설정한 뒤 되돌릴 때 필요합니다. 선택을 완전히 지워도 OpenAI가 됩니다.

    ```bash
    deepeval unset-stt
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

기본값이 아닌 모델로 전사하거나 언어를 고정하려면 `VoiceConfig`에 `OpenAISTTModel`을 전달하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.models import OpenAISTTModel
    from deepeval.voice import VoiceConfig

    stt_model = OpenAISTTModel(
        model="gpt-4o-transcribe",
        language="en",
    )
    voice_config = VoiceConfig(
        stt_model=stt_model,
        ...,
    )
    ```

    `OpenAISTTModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **8개**입니다.

    - [선택 사항] `model`: 사용할 전사 모델의 이름을 지정하는 문자열입니다. 기본값은 `gpt-4o-transcribe`입니다.
    - [선택 사항] `api_key`: OpenAI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OPENAI_API_KEY`이며, 둘 다 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
    - [선택 사항] `base_url`: OpenAI API에 접근할 사용자 지정 엔드포인트를 지정하는 문자열입니다. 기본값은 `None`입니다.
    - [선택 사항] `language`: 음성 언어를 고정하는 [ISO-639-1](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes) 코드 문자열(예: `"en"`)이며, 정확도와 지연 시간을 개선합니다. 대신 발화마다 언어를 감지하려면 `"auto"`를 전달하세요. 기본값은 `None`이며, 이 경우 결정을 OpenAI에 맡깁니다.
    - [선택 사항] `cost_per_1m_input_tokens`: 비용 계산에 사용하는 입력 토큰 가격을 재정의하는 부동소수점 수입니다. 기본값은 모델의 내장 가격입니다.
    - [선택 사항] `cost_per_1m_output_tokens`: 비용 계산에 사용하는 출력 토큰 가격을 재정의하는 부동소수점 수입니다. 기본값은 모델의 내장 가격입니다.
    - [선택 사항] `cost_per_minute`: 비용 계산에 사용하는 분당 가격을 재정의하는 부동소수점 수입니다. `whisper-1`처럼 시간으로 가격을 매기는 모델에만 적용됩니다.
    - [선택 사항] `transcription_kwargs`: OpenAI의 `audio.transcriptions.create(...)` 호출에 전달하는 추가 매개변수의 딕셔너리입니다.

    !!! tip "Tip"
        각 전사 요청과 함께 보내려는 `**kwargs`는 `transcription_kwargs` 매개변수로 전달할 수 있습니다. 그 밖에 전달하는 것은 대신 OpenAI 클라이언트 생성자로 가며, `organization`이나 `timeout` 같은 옵션이 여기에 해당합니다.

=== "ENV"

    먼저 API 키를 설정하세요.

    ```bash
    # .env.local
    OPENAI_API_KEY=<your-openai-api-key>
    DEEPEVAL_STT_MODEL=whisper-1
    ```

    `USE_*_STT` 플래그가 설정되어 있지 않으면 OpenAI가 전사 제공자이므로, `USE_OPENAI_STT=1`은 다른 제공자를 선택한 뒤 되돌릴 때만 필요합니다. `deepeval set-stt openai --model whisper-1`은 둘 다 대신 기록합니다.

    코드에서 모델 이름을 전달할 수도 있으며, 이는 `DEEPEVAL_STT_MODEL`보다 우선합니다.

    ```python
    from deepeval.voice import VoiceConfig

    voice_config = VoiceConfig(
        stt_model="whisper-1",
        ...,
    )
    ```

    모델 이름만 쓰는 것은 `OpenAISTTModel(model=...)`의 축약형이므로, `stt_model`을 완전히 생략해도 전사는 여전히 `gpt-4o-transcribe`에서 실행됩니다. 언어를 고정하려면 모델 객체 자체를 전달하세요.

<!-- -->

### 사용할 수 있는 OpenAI 모델

- `gpt-4o-transcribe`(기본값)
- `gpt-4o-mini-transcribe`
- `whisper-1`

`gpt-4o` 전사 모델은 토큰 단위로, `whisper-1`은 오디오 분 단위로 요금이 청구됩니다.
