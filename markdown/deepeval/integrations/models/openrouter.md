<!-- 원문: https://deepeval.com/integrations/models/openrouter | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenRouter

`deepeval`의 OpenRouter 통합을 사용하면 OpenRouter 게이트웨이를 통해 모든 [OpenRouter 지원 모델](https://openrouter.ai/models)을 연결해 `deepeval`의 모든 지표에 사용할 수 있습니다.

### 명령줄

CLI로 OpenRouter 모델을 구성하려면 다음 명령을 실행하세요.

```bash
deepeval set-openrouter \
    --model "openai/gpt-4.1" \ # Ex: openai/gpt-4.1
    --base-url "https://openrouter.ai/api/v1" \
    --temperature=0 \
    --prompt-api-key
```

!!! info "Info"
    위의 CLI 명령은 코드에서 재정의하지 않는 한 OpenRouter를 모든 지표의 기본 제공자로 설정합니다. 다른 기본 모델 제공자를 사용하려면 먼저 OpenRouter를 해제해야 합니다.

    ```bash
    deepeval unset-openrouter
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

또는 코드에서 `OpenRouterModel`을 직접 정의할 수 있습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import OpenRouterModel

        model = OpenRouterModel(
            model="openai/gpt-4.1",
            api_key="your-openrouter-api-key",
            # Optional: override the default OpenRouter endpoint
            base_url="https://openrouter.ai/api/v1",
            # Optional: pass OpenRouter headers via **kwargs
            default_headers={
                "HTTP-Referer": "https://your-site.com",
                "X-Title": "My eval pipeline",
            },
        )

        answer_relevancy = AnswerRelevancyMetric(model=model)
        ```

        `OpenRouterModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

        - [선택 사항] `model`: 사용할 OpenRouter 모델을 지정하는 문자열입니다. 설정되어 있으면 기본값은 `OPENROUTER_MODEL_NAME`이며, 그렇지 않으면 `openai/gpt-5.4`로 되돌아갑니다.
        - [선택 사항] `api_key`: 인증을 위한 OpenRouter API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OPENROUTER_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `base_url`: OpenRouter API 엔드포인트의 기본 URL을 지정하는 문자열입니다. 설정되어 있으면 기본값은 `OPENROUTER_BASE_URL`이며, 그렇지 않으면 "https://openrouter.ai/api/v1"로 되돌아갑니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 설정되어 있지 않으면 `0.0`으로 되돌아갑니다.
        - [선택 사항] `cost_per_input_token`: 제공된 모델의 입력 토큰당 비용을 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `OPENROUTER_COST_PER_INPUT_TOKEN`이며, 설정되어 있지 않으면 `None`으로 되돌아갑니다(이 경우 비용은 알 수 없음으로 보고됩니다).
        - [선택 사항] `cost_per_output_token`: 제공된 모델의 출력 토큰당 비용을 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `OPENROUTER_COST_PER_OUTPUT_TOKEN`이며, 설정되어 있지 않으면 `None`으로 되돌아갑니다(이 경우 비용은 알 수 없음으로 보고됩니다).
        - [선택 사항] `generation_kwargs`: OpenRouter의 `chat.completions.create(...)` 호출에 전달하는 추가 생성 매개변수의 딕셔너리입니다

        `OpenRouter` 클라이언트에 사용하려는 추가 `**kwargs`는 `OpenRouterModel(...)`에 직접 전달할 수 있습니다. 이들은 내부의 OpenAI 클라이언트 생성자에 전달됩니다. 선택한 모델이 지원하는 매개변수와 헤더를 [공식 OpenRouter 문서](https://openrouter.ai/docs)에서 다시 확인하는 것이 좋습니다.

        !!! tip "Tip"
            OpenRouter 전용 헤더는 kwargs로 전달하세요.

            ```python
            model = OpenRouterModel(
                model="openai/gpt-4.1",
                api_key="your-openrouter-api-key",
                default_headers={
                    "HTTP-Referer": "https://your-site.com",
                    "X-Title": "My eval pipeline",
                },
            )
            ```

    === "ENV"

        `deepeval`에서 어떤 OpenRouter 모델이든 직접 사용하려면 `env`에 `USE_OPENROUTER_MODEL=1`을 설정하고 지표를 초기화할 때 원하는 모델의 이름을 전달하기만 하면 됩니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            model="openai/gpt-4.1",
        )
        ```

        위와 같이 OpenRouter 모델을 사용하려면 `OPENROUTER_API_KEY` 같은 다른 필요한 변수도 설정해야 합니다.

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { OpenRouterModel } from "deepeval/models";

        const model = new OpenRouterModel({
          model: "openai/gpt-4.1",
          apiKey: "your-openrouter-api-key",
          // Optional: override the default OpenRouter endpoint
          baseURL: "https://openrouter.ai/api/v1",
          // Optional: pass OpenRouter headers via defaultHeaders
          defaultHeaders: {
            "HTTP-Referer": "https://your-site.com",
            "X-Title": "My eval pipeline",
          },
        });

        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        `OpenRouterModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

        - [선택 사항] `model`: 사용할 OpenRouter 모델을 지정하는 문자열입니다. 설정되어 있으면 기본값은 `OPENROUTER_MODEL_NAME`이며, 그렇지 않으면 `openai/gpt-5.4`로 되돌아갑니다.
        - [선택 사항] `apiKey`: 인증을 위한 OpenRouter API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OPENROUTER_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `baseURL`: OpenRouter API 엔드포인트의 기본 URL을 지정하는 문자열입니다. 설정되어 있으면 기본값은 `OPENROUTER_BASE_URL`이며, 그렇지 않으면 "https://openrouter.ai/api/v1"로 되돌아갑니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
        - [선택 사항] `defaultHeaders`: 모든 요청과 함께 보내는 추가 HTTP 헤더의 객체입니다. OpenRouter의 순위용 헤더인 `HTTP-Referer`와 `X-Title`이 그 예입니다.
        - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
        - [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

        그 밖에 전달하는 모든 키는 OpenRouter의 `chat.completions.create(...)` 호출에 그대로 전달되므로, `deepeval`이 이름을 지정하지 않은 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

        ```typescript
        const model = new OpenRouterModel({
          model: "openai/gpt-4.1",
          top_p: 0.9,
          seed: 42,
        });
        ```

        선택한 모델이 지원하는 매개변수와 헤더를 [공식 OpenRouter 문서](https://openrouter.ai/docs)에서 다시 확인하는 것이 좋습니다.

        !!! tip "Tip"
            OpenRouter 전용 헤더는 `defaultHeaders`로 전달하세요.

            ```typescript
            const model = new OpenRouterModel({
              model: "openai/gpt-4.1",
              apiKey: "your-openrouter-api-key",
              defaultHeaders: {
                "HTTP-Referer": "https://your-site.com",
                "X-Title": "My eval pipeline",
              },
            });
            ```

    === "ENV"

        `deepeval`에서 OpenRouter 모델을 직접 사용하려면 `env`에 `OPENROUTER_MODEL_NAME`과 `OPENROUTER_API_KEY`를 설정하고 인수 없이 `OpenRouterModel`을 만드세요.

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { OpenRouterModel } from "deepeval/models";

        const answerRelevancy = new AnswerRelevancyMetric({
          model: new OpenRouterModel(),
        });
        ```

    <!-- -->
