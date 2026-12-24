<!-- 원문: https://deepeval.com/integrations/models/portkey | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Portkey

`deepeval`의 Portkey AI 통합을 사용하면 Portkey 게이트웨이를 통해 어떤 모델에든 연결해 `deepeval`의 모든 지표에 사용할 수 있습니다.

### 명령줄

CLI로 Portkey 모델을 구성하려면 다음 명령을 실행하세요.

```bash
deepeval set-portkey \
    --model "your-model" \ # Ex: gpt-4.1
    --provider "your-provider" \ # Ex: openai
    --base-url "your-base-url" \
    --temperature=0
```

!!! info "Info"
    위의 CLI 명령은 코드에서 재정의하지 않는 한 Portkey를 모든 지표의 기본 제공자로 설정합니다. 다른 기본 모델 제공자를 사용하려면 먼저 Portkey를 해제해야 합니다.

    ```bash
    deepeval unset-portkey
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

또는 코드에서 `PortkeyModel`을 직접 정의할 수 있습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import PortkeyModel

        model = PortkeyModel(
            model="gpt-4.1",
            provider="openai",
            api_key="your-api-key",
            base_url="your-base-url"
        )

        answer_relevancy = AnswerRelevancyMetric(model=model)
        ```

        `PortkeyModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **6개**입니다.

        - [선택 사항] `model`: 사용할 Portkey 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `PORTKEY_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `api_key`: 인증을 위한 Portkey API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `PORTKEY_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `provider`: 모델의 Portkey 제공자를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `PORTKEY_PROVIDER_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `base_url`: 모델 API의 기본 URL을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `PORTKEY_BASE_URL`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 설정되어 있지 않으면 `0.0`으로 되돌아갑니다.
        - [선택 사항] `generation_kwargs`: Portkey의 `chat.completions.create(...)` 호출에 전달하는 추가 생성 매개변수의 딕셔너리입니다.

        `Portkey` 클라이언트에 사용하려는 추가 `**kwargs`는 `PortkeyModel(...)`에 직접 전달할 수 있습니다. 이들은 내부의 OpenAI 클라이언트 생성자에 전달됩니다. 선택한 모델과 제공자가 지원하는 매개변수를 [공식 Portkey 문서](https://portkey.ai/docs)에서 다시 확인하는 것이 좋습니다.

        !!! tip "Tip"
            `max_tokens` 같은 생성 매개변수는 `generation_kwargs`로 전달하세요(`chat.completions.create(...)`에 전달됩니다).

    === "ENV"

        `deepeval`에서 어떤 Portkey 모델이든 직접 사용하려면 `env`에 `USE_PORTKEY_MODEL=1`을 설정하고 지표를 초기화할 때 원하는 모델의 이름을 전달하기만 하면 됩니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            model="gpt-4.1",
        )
        ```

        위와 같이 Portkey 모델을 사용하려면 `PORTKEY_API_KEY` 같은 다른 필요한 변수도 설정해야 합니다.

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { PortkeyModel } from "deepeval/models";

        const model = new PortkeyModel({
          model: "gpt-4.1",
          provider: "openai",
          apiKey: "your-api-key",
          baseURL: "your-base-url",
        });

        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        `PortkeyModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **8개**입니다.

        - [선택 사항] `model`: 사용할 Portkey 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `PORTKEY_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `apiKey`: 인증을 위한 Portkey API 키를 지정하는 문자열입니다. `x-portkey-api-key` 헤더로 전송됩니다. 전달하지 않으면 기본값은 `PORTKEY_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `provider`: 모델의 Portkey 제공자를 지정하는 문자열입니다. `x-portkey-provider` 헤더로 전송됩니다. 전달하지 않으면 기본값은 `PORTKEY_PROVIDER_NAME`입니다.
        - [선택 사항] `baseURL`: 모델 API의 기본 URL을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `PORTKEY_BASE_URL`이며, 설정되어 있지 않으면 `https://api.portkey.ai/v1`로 되돌아갑니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
        - [선택 사항] `defaultHeaders`: 모든 요청과 함께 보내는 추가 HTTP 헤더의 객체입니다.
        - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
        - [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

        그 밖에 전달하는 모든 키는 Portkey의 `chat.completions.create(...)` 호출에 그대로 전달되므로, `deepeval`이 이름을 지정하지 않은 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

        ```typescript
        const model = new PortkeyModel({
          model: "gpt-4.1",
          top_p: 0.9,
          max_tokens: 512,
        });
        ```

        선택한 모델과 제공자가 지원하는 매개변수를 [공식 Portkey 문서](https://portkey.ai/docs)에서 다시 확인하는 것이 좋습니다.

    === "ENV"

        `deepeval`에서 Portkey 모델을 직접 사용하려면 `env`에 `PORTKEY_MODEL_NAME`, `PORTKEY_PROVIDER_NAME`, `PORTKEY_API_KEY`를 설정하고 인수 없이 `PortkeyModel`을 만드세요.

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { PortkeyModel } from "deepeval/models";

        const answerRelevancy = new AnswerRelevancyMetric({
          model: new PortkeyModel(),
        });
        ```

    <!-- -->
