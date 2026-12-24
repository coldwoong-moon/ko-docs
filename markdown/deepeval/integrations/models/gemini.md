<!-- 원문: https://deepeval.com/integrations/models/gemini | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Gemini

`deepeval`에서는 명령줄이나 Python 코드 안에서 직접 Gemini 모델을 사용 가능한 모든 LLM 기반 지표에 통합할 수 있습니다.

### 명령줄

모든 지표에 Gemini 모델을 사용하도록 deepeval 환경을 구성하려면 터미널에서 다음 명령을 실행하세요.

```bash
deepeval set-gemini \
    --model=<model> # e.g. "gemini-2.5-flash"
```

!!! info "Info"
    위의 CLI 명령은 Python 코드에서 재정의하지 않는 한 Gemini를 모든 지표의 기본 제공자로 설정합니다. 다른 기본 모델 제공자를 사용하려면 먼저 Gemini 설정을 해제해야 합니다.

    ```bash
    deepeval unset-gemini
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

<!-- -->

=== "Python"

    또는 `deepeval`의 모델 모음에 있는 `GeminiModel`을 사용해 코드에서 모델을 직접 지정할 수 있습니다. 기본적으로 `model`은 `gemini-3.6-flash`로 설정됩니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import GeminiModel

        model = GeminiModel(
            model="gemini-2.5-pro",
            api_key="Your Gemini API Key",
            temperature=0,
            cost_per_input_token=0.00000125,
            cost_per_output_token=0.00000500
        )

        answer_relevancy = AnswerRelevancyMetric(model=model)
        ```

        `GeminiModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **6개**입니다.

        - [선택 사항] `model`: 사용할 Gemini 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GEMINI_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `api_key`: 인증을 위한 Google API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GOOGLE_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 설정되어 있지 않으면 `0.0`으로 되돌아갑니다. Gemini 3 모델에서는 온도를 아예 보내지 않는 것으로 되돌아가므로 Google의 기본값인 `1.0`이 적용됩니다. Google은 더 낮은 값을 쓰면 모델이 반복에 빠지거나 추론이 나빠질 수 있다고 경고합니다. 직접 전달하거나 `TEMPERATURE`에 설정한 온도는 항상 전송됩니다.
        - [선택 사항] `cost_per_input_token`: 제공된 모델의 입력 토큰당 비용을 지정하는 부동소수점 수입니다. 설정되어 있으면 기본값은 `GEMINI_COST_PER_INPUT_TOKEN`이며, 없으면 `deepeval`의 모델 비용 레지스트리로 되돌아가고, 그것도 없으면 `None`입니다.
        - [선택 사항] `cost_per_output_token`: 제공된 모델의 출력 토큰당 비용을 지정하는 부동소수점 수입니다. 설정되어 있으면 기본값은 `GEMINI_COST_PER_OUTPUT_TOKEN`이며, 없으면 `deepeval`의 모델 비용 레지스트리로 되돌아가고, 그것도 없으면 `None`입니다.
        - [선택 사항] `generation_kwargs`: Gemini API의 `generate_content(...)` 호출에 전달하는 추가 생성 매개변수의 딕셔너리입니다.

        매개변수는 초기화할 때 모델에 명시적으로 전달하거나 선택적 설정으로 구성할 수 있습니다. **필수** 매개변수는 런타임에 필요하지만, 생성자 인수로 명시적으로 제공하거나 `deepeval` 설정/환경 변수로 제공할 수 **있습니다**(생성자 인수가 우선). Gemini 관련 환경 변수는 [환경 변수와 설정](../../docs/evaluation-flags-and-configs.md#model-settings-gemini)을 참고하세요.

        !!! note "Note"
            Vertex AI를 사용하지 않는 한 런타임에 (`api_key`나 `GOOGLE_API_KEY`로) API 키를 제공해야 합니다. [Vertex AI](https://deepeval.com/docs/integrations/models/vertex-ai)를 참고하세요.

    === "ENV"

        `deepeval`에서 어떤 Gemini 모델이든 직접 사용하려면 `env`에 `USE_GEMINI_MODEL=1`을 설정하고 지표를 초기화할 때 원하는 모델의 이름을 전달하기만 하면 됩니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            model="gemini-2.5-pro",
        )
        ```

        위와 같이 Gemini 모델을 사용하려면 `GOOGLE_API_KEY` 같은 다른 필요한 변수도 설정해야 합니다.

    <!-- -->

=== "TypeScript"

    또는 `deepeval`의 모델 모음에 있는 `GeminiModel`을 사용해 코드에서 모델을 직접 지정할 수 있습니다. 기본적으로 `model`은 `gemini-3.6-flash`로 설정됩니다.

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { GeminiModel } from "deepeval/models";

        const model = new GeminiModel({
          model: "gemini-2.5-pro",
          apiKey: "Your Gemini API Key",
          temperature: 0,
          costPerInputToken: 0.00000125,
          costPerOutputToken: 0.000005,
        });

        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        `GeminiModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **8개**입니다.

        - [선택 사항] `model`: 사용할 Gemini 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GEMINI_MODEL_NAME`이며, 설정되어 있지 않으면 `gemini-3.6-flash`로 되돌아갑니다.
        - [선택 사항] `apiKey`: 인증을 위한 Google API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GOOGLE_API_KEY`, 그다음 `GEMINI_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다. Gemini 3 모델에서는 직접 전달하거나 `TEMPERATURE`를 설정하지 않는 한 생략되므로 Google의 기본값인 `1.0`이 적용됩니다. Google은 더 낮은 값을 쓰면 모델이 반복에 빠지거나 추론이 나빠질 수 있다고 경고합니다.
        - [선택 사항] `useVertexAI`: 요청을 Gemini API 대신 Vertex AI로 보내는 불리언입니다. `GOOGLE_GENAI_USE_VERTEXAI`가 정확히 문자열 `true`로 설정되어 있으면 기본값은 `true`이고, 그렇지 않으면 `false`입니다.
        - [선택 사항] `project`: Vertex AI에 사용할 Google Cloud 프로젝트 ID를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GOOGLE_CLOUD_PROJECT`입니다.
        - [선택 사항] `location`: Vertex AI에 사용할 Google Cloud 위치를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GOOGLE_CLOUD_LOCATION`입니다.
        - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
        - [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

        그 밖에 전달하는 모든 키는 `generateContent` 요청의 `config`에 병합되므로, `deepeval`이 이름을 지정하지 않은 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

        ```typescript
        const model = new GeminiModel({
          model: "gemini-2.5-pro",
          topP: 0.9,
          maxOutputTokens: 512,
        });
        ```

        !!! note "Note"
            Vertex AI를 사용하지 않는 한 런타임에 (`apiKey`, `GOOGLE_API_KEY`, `GEMINI_API_KEY`로) API 키를 제공해야 합니다. [Vertex AI](https://deepeval.com/docs/integrations/models/vertex-ai)를 참고하세요.

    === "ENV"

        모든 옵션에는 이를 뒷받침하는 환경 변수가 있으므로, `env`에 `GEMINI_MODEL_NAME`과 `GOOGLE_API_KEY`를 설정하고 인수 없이 모델을 만들 수 있습니다.

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { GeminiModel } from "deepeval/models";

        const answerRelevancy = new AnswerRelevancyMetric({
          model: new GeminiModel(),
        });
        ```

    <!-- -->

### 사용할 수 있는 Gemini 모델

!!! note "Note"
    이 목록은 사용할 수 있는 모델 중 일부만 표시합니다. 전체 목록은 Gemini의 공식 문서를 참고하세요.

아래는 자주 사용하는 Gemini 모델의 목록입니다.

`gemini-3.8-flash`
`gemini-3.7-flash`
`gemini-3.6-flash`
`gemini-3.5-flash`
`gemini-3.1-pro-preview`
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
