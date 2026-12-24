<!-- 원문: https://deepeval.com/integrations/stt/assemblyai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AssemblyAI STT

`deepeval`에서는 [음성 시뮬레이션](../../docs/conversation-simulator-voice-mode.md)을 실행할 때 AssemblyAI를 사용해 음성을 텍스트로 전사할 수 있습니다. 전사는 에이전트의 음성 응답을 멀티턴 지표가 판단하는 `Turn.content`로 바꾸는 과정이므로, 그 정확도가 해당 지표가 대화를 얼마나 충실하게 보는지를 직접 제한합니다.

!!! info "Info"
    AssemblyAI에는 공급업체 SDK가 아니라 일반 HTTP로 접근하므로 `pip install deepeval`만 있으면 됩니다. 추가로 설치할 패키지도, 고정할 버전도 없습니다.

### API 키 설정하기

DeepEval은 임포트할 때 `.env.local`, `.env` 순서로 자동 로드합니다(프로세스 환경 -> `.env.local` -> `.env`).

**권장(로컬 개발):**

```bash
# .env.local
ASSEMBLYAI_API_KEY=<your-assemblyai-api-key>
```

**대안(셸/CI):**

```bash
export ASSEMBLYAI_API_KEY=<your-assemblyai-api-key>
```

**대안(노트북):**

노트북 환경(Jupyter 또는 Colab)에서 작업한다면 셀에서 `ASSEMBLYAI_API_KEY`를 설정하세요.

```bash
%env ASSEMBLYAI_API_KEY=<your-assemblyai-api-key>
```

### 명령줄

모든 음성 시뮬레이션에서 AssemblyAI로 전사하려면 다음을 실행하세요.

```bash
deepeval set-stt assemblyai --model=universal-3-5-pro
```

`--model`은 선택 사항이며 기본값은 AssemblyAI 자체의 기본 모델입니다.

!!! info "Info"
    위의 명령은 Python 코드에서 재정의하지 않는 한 AssemblyAI를 기본 음성 텍스트 변환 제공자로 설정합니다. 다른 제공자를 사용하려면 해당 제공자로 `deepeval set-stt`를 실행하거나, OpenAI 기본값으로 되돌리세요.

    ```bash
    deepeval unset-stt
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

기본 OpenAI 모델 대신 AssemblyAI로 전사하려면 `VoiceConfig`에 `AssemblyAISTTModel`을 전달하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.models import AssemblyAISTTModel
    from deepeval.voice import VoiceConfig

    stt_model = AssemblyAISTTModel(
        model="universal-3-5-pro",
        language="en",
    )
    voice_config = VoiceConfig(
        stt_model=stt_model,
        ...,
    )
    ```

    `AssemblyAISTTModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **8개**입니다.

    - [선택 사항] `model`: 사용할 전사 모델의 이름을 지정하는 문자열입니다. 기본값은 `universal-3-5-pro`입니다.
    - [선택 사항] `api_key`: AssemblyAI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `ASSEMBLYAI_API_KEY`이며, 둘 다 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
    - [선택 사항] `base_url`: AssemblyAI API에 접근할 사용자 지정 엔드포인트를 지정하는 문자열입니다. 기본값은 `https://api.assemblyai.com`입니다.
    - [선택 사항] `language`: 음성 언어를 고정하는 [ISO-639-1](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes) 코드 문자열(예: `"en"`)입니다. 대신 AssemblyAI가 언어를 감지하게 하려면 `"auto"`를 전달하세요. 기본값은 `None`입니다.
    - [선택 사항] `cost_per_hour`: 비용 계산에 사용하는 시간당 가격을 재정의하는 부동소수점 수입니다. 기본값은 클립이 사용한 엔드포인트의 내장 가격입니다.
    - [선택 사항] `transcription_kwargs`: AssemblyAI의 전사 요청에 전달하는 추가 매개변수의 딕셔너리입니다.
    - [선택 사항] `timeout`: 요청을 포기하기 전까지 기다리는 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `120.0`입니다.
    - [선택 사항] `poll_interval_seconds`: 업로드 후 폴링 경로에서 상태 확인 사이의 시간(초)을 나타내는 부동소수점 수입니다. 기본값은 `1.0`이며, 동기 엔드포인트를 사용할 만큼 짧은 클립에서는 전혀 사용되지 않습니다.

    !!! tip "Tip"
        `speaker_labels`, `keyterms_prompt`, `redact_pii`처럼 `deepeval`에 해당 필드가 없는 AssemblyAI 매개변수는 `transcription_kwargs`로 전달할 수 있으며 그대로 전송됩니다.

=== "ENV"

    먼저 API 키를 설정하고 AssemblyAI를 전사 제공자로 선택하세요.

    ```bash
    # .env.local
    ASSEMBLYAI_API_KEY=<your-assemblyai-api-key>
    USE_ASSEMBLYAI_STT=1
    DEEPEVAL_STT_MODEL=universal-3-5-pro
    ```

    `deepeval set-stt assemblyai --model universal-3-5-pro`는 같은 변수들을 대신 기록합니다. `DEEPEVAL_STT_MODEL`은 선택 사항입니다. `universal-3-5-pro`가 여기에서 AssemblyAI의 기본값이므로, 생략해도 전사는 이 모델에서 실행됩니다.

    코드에서 모델 이름을 전달할 수도 있으며, 이는 `DEEPEVAL_STT_MODEL`보다 우선합니다.

    ```python
    from deepeval.voice import VoiceConfig

    voice_config = VoiceConfig(
        stt_model="universal-3-5-pro",
        ...,
    )
    ```

    `USE_ASSEMBLYAI_STT`를 설정하면 모델 이름만 쓰는 것이 `AssemblyAISTTModel(model=...)`의 축약형이 됩니다. 언어를 고정하려면 모델 객체 자체를 전달하세요.

<!-- -->

### 사용할 수 있는 AssemblyAI 모델

- `universal-3-5-pro`(기본값, 사용 중단된 `slam-1`을 대체함)
- `universal-2`

!!! info "Info"
    AssemblyAI에는 요청 한 번으로 완성된 전사문을 응답하는 동기 엔드포인트와, 요청이 세 번 필요한 이전의 업로드-생성-폴링 흐름이 있습니다. `deepeval`은 동기 엔드포인트를 우선하며, 이쪽이 훨씬 빠르고 실제로 모든 대화 턴이 사용하게 됩니다. 이 엔드포인트는 클립을 120초로 제한하므로, 그보다 긴 오디오나 길이를 측정할 수 없는 오디오는 자동으로 업로드 후 폴링으로 되돌아갑니다.
