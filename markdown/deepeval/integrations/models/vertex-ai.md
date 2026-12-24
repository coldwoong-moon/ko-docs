<!-- 원문: https://deepeval.com/integrations/models/vertex-ai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Vertex AI

Gemini나 직접 파인튜닝한 모델을 포함한 Google Cloud의 Vertex AI 모델도 DeepEval에서 사용할 수 있습니다.

!!! info "Info"
    Vertex AI를 사용하려면 다음이 있어야 합니다.

    1. Vertex AI API가 활성화된 Google Cloud 프로젝트
    2. 설정된 애플리케이션 기본 자격 증명(Application Default Credentials):

    ```bash
    gcloud auth application-default login
    ```

### 명령줄

모든 지표에 Vertex AI를 통해 Gemini 모델을 사용하도록 deepeval 환경을 구성하려면 터미널에서 다음 명령을 실행하세요.

```bash
deepeval set-gemini \
    --model=<model> \ # e.g. "gemini-2.5-flash"
    --project=<project_id> \
    --location=<location> # e.g. "us-central1"
```

!!! info "Info"
    위의 CLI 명령은 Python 코드에서 재정의하지 않는 한 (Vertex AI를 통한) Gemini를 모든 지표의 기본 제공자로 설정합니다. 다른 기본 모델 제공자를 사용하려면 먼저 Gemini 설정을 해제해야 합니다.

    ```bash
    deepeval unset-gemini
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

<!-- -->

=== "Python"

    또는 DeepEval의 모델 모음에 있는 `GeminiModel`을 사용해 코드에서 모델을 직접 지정할 수 있습니다. 기본적으로 `model`은 `gemini-3.6-flash`로 설정됩니다.

    ```python
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.models import GeminiModel

    model = GeminiModel(
        model="gemini-2.5-pro",
        project="Your Project ID",
        location="us-central1",
        temperature=0
    )

    answer_relevancy = AnswerRelevancyMetric(model=model)
    ```

    Vertex AI를 통해 `GeminiModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

    - [선택 사항] `model`: 사용할 Gemini 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GEMINI_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
    - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 설정되어 있지 않으면 `0.0`으로 되돌아갑니다.
    - [선택 사항] `project`: Vertex AI에 사용할 Google Cloud 프로젝트 ID를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GOOGLE_CLOUD_PROJECT`입니다.
    - [선택 사항] `location`: Vertex AI에 사용할 Google Cloud 위치를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GOOGLE_CLOUD_LOCATION`입니다.
    - [선택 사항] `service_account_key`: Vertex AI를 사용할 때 인증을 위한 서비스 계정 키가 담긴 **JSON 문자열**입니다. 이 문자열은 서비스 계정 키 파일의 경로이거나 원시 JSON 문자열일 수 있습니다. 전달하지 않으면 기본값은 `GOOGLE_SERVICE_ACCOUNT_KEY`입니다.
    - [선택 사항] `use_vertexai`: Vertex AI(`True`) 또는 Gemini API 키 모드(`False`)를 명시적으로 강제하는 불리언입니다. 전달하지 않으면 기본값은 `GOOGLE_GENAI_USE_VERTEXAI`이며, 그것도 없으면 `project`와 `location`을 통한 자동 감지로 되돌아갑니다.
    - [선택 사항] `generation_kwargs`: 모델 제공자가 지원하는 추가 생성 매개변수의 딕셔너리입니다.

    !!! note "Note"
        Vertex AI를 사용하려면 project와 location을 (인수 또는 GOOGLE_CLOUD_PROJECT / GOOGLE_CLOUD_LOCATION으로) 설정해야 합니다. 애플리케이션 기본 자격 증명을 사용한다면 service_account_key는 선택 사항입니다.

    !!! tip "Tip"
        모델에 사용하려는 모든 `**kwargs`는 `generation_kwargs` 매개변수로 전달할 수 있습니다. 다만 모델과 모델 제공자가 지원하는 매개변수를 [공식 문서](https://cloud.google.com/vertex-ai/generative-ai/docs/multimodal/content-generation-parameters)에서 다시 확인하시기 바랍니다.

=== "TypeScript"

    또는 DeepEval의 모델 모음에 있는 `GeminiModel`을 사용해 코드에서 모델을 직접 지정할 수 있습니다. 기본적으로 `model`은 `gemini-3.6-flash`로 설정됩니다.

    ```typescript
    import { AnswerRelevancyMetric } from "deepeval/metrics";
    import { GeminiModel } from "deepeval/models";

    const model = new GeminiModel({
      model: "gemini-2.5-pro",
      useVertexAI: true,
      project: "Your Project ID",
      location: "us-central1",
      temperature: 0,
    });

    const answerRelevancy = new AnswerRelevancyMetric({ model });
    ```

    Vertex AI를 통해 `GeminiModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

    - [선택 사항] `model`: 사용할 Gemini 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GEMINI_MODEL_NAME`이며, 설정되어 있지 않으면 `gemini-3.6-flash`로 되돌아갑니다.
    - [선택 사항] `useVertexAI`: 요청을 Gemini API 대신 Vertex AI로 보내는 불리언입니다. `GOOGLE_GENAI_USE_VERTEXAI`가 정확히 문자열 `true`로 설정되어 있으면 기본값은 `true`이고, 그렇지 않으면 `false`입니다.
    - [선택 사항] `project`: Vertex AI에 사용할 Google Cloud 프로젝트 ID를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GOOGLE_CLOUD_PROJECT`입니다.
    - [선택 사항] `location`: Vertex AI에 사용할 Google Cloud 위치를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GOOGLE_CLOUD_LOCATION`입니다.
    - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
    - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
    - [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

    그 밖에 전달하는 모든 키는 `generateContent` 요청의 `config`에 병합되므로, `deepeval`이 이름을 지정하지 않은 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

    ```typescript
    const model = new GeminiModel({
      model: "gemini-2.5-pro",
      useVertexAI: true,
      topP: 0.9,
      maxOutputTokens: 512,
    });
    ```

    !!! note "Note"
        Vertex AI를 사용하려면 (옵션 또는 `GOOGLE_GENAI_USE_VERTEXAI=true`로) `useVertexAI`를 설정하고, project와 location도 (옵션 또는 GOOGLE_CLOUD_PROJECT / GOOGLE_CLOUD_LOCATION으로) 설정해야 합니다. 요청은 애플리케이션 기본 자격 증명으로 인증됩니다.

    !!! tip "Tip"
        추가 생성 매개변수를 전달하기 전에, 모델과 모델 제공자가 지원하는 매개변수를 [공식 문서](https://cloud.google.com/vertex-ai/generative-ai/docs/multimodal/content-generation-parameters)에서 다시 확인하시기 바랍니다.

<!-- -->

### 사용할 수 있는 Vertex AI 모델

!!! note "Note"
    이 목록은 사용할 수 있는 모델 중 일부만 표시합니다. 전체 목록은 Vertex AI의 공식 문서를 참고하세요.

아래는 자주 사용하는 Gemini 모델의 목록입니다.

`gemini-3-pro-preview`
`gemini-3-flash-preview`
`gemini-2.5-pro`
`gemini-2.5-flash`
`gemini-2.5-flash-lite`
`gemini-2.0-flash`
`gemini-2.0-flash-lite`
`gemini-pro-latest`
`gemini-flash-latest`
`gemini-flash-lite-latest`
