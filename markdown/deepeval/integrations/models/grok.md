<!-- 원문: https://deepeval.com/integrations/models/grok | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Grok

<!-- -->

=== "Python"

    DeepEval에서는 CLI나 Python에서 직접 xAI의 SDK를 통해 Grok 모델로 평가를 실행할 수 있습니다. DeepEval은 현재 지원 목록과 대조해 모델 이름을 검증합니다. [사용할 수 있는 Grok 모델](#available-grok-models)을 참고하세요.

    !!! info "Info"
        Grok을 사용하려면 먼저 xAI SDK를 설치해야 합니다.

        ```bash
        pip install xai-sdk
        ```

=== "TypeScript"

    DeepEval에서는 CLI나 코드에서 직접 xAI의 OpenAI 호환 API를 통해 Grok 모델로 평가를 실행할 수 있습니다. 자주 사용하는 모델 이름은 [사용할 수 있는 Grok 모델](#available-grok-models)을 참고하세요.

<!-- -->

### 명령줄

CLI로 Grok을 구성하려면 다음 명령을 실행하세요.

```bash
deepeval set-grok --model grok-4.1 \
    --temperature=0
```

위의 CLI 명령은 코드에서 재정의하지 않는 한 지정한 Grok 모델을 모든 지표의 기본 LLM 심사자로 설정합니다. 다른 기본 모델 제공자를 사용하려면 먼저 Grok 설정을 해제해야 합니다.

```bash
deepeval unset-grok
```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

또는 DeepEval의 모델 모음에 있는 `GrokModel`을 사용해 코드에서 모델을 직접 지정할 수 있습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import GrokModel

        model = GrokModel(
            model="grok-4.1",
            api_key="your-api-key",
            temperature=0
        )

        answer_relevancy = AnswerRelevancyMetric(model=model)
        ```

        `GrokModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **6개**입니다.

        - [선택 사항] `model`: 사용할 Grok 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GROK_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `api_key`: 인증을 위한 Grok API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GROK_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 설정되어 있지 않으면 `0.0`으로 되돌아갑니다.
        - [선택 사항] `cost_per_input_token`: 제공된 모델의 입력 토큰당 비용을 지정하는 부동소수점 수입니다. `deepeval`의 모델 비용 레지스트리에 있으면 기본값은 `GROK_COST_PER_INPUT_TOKEN`이고, 없으면 `None`입니다.
        - [선택 사항] `cost_per_output_token`: 제공된 모델의 출력 토큰당 비용을 지정하는 부동소수점 수입니다. `deepeval`의 모델 비용 레지스트리에 있으면 기본값은 `GROK_COST_PER_OUTPUT_TOKEN`이고, 없으면 `None`입니다.
        - [선택 사항] `generation_kwargs`: xAI SDK의 `client.chat.create(...)` 호출에 전달하는 추가 생성 매개변수의 딕셔너리입니다.

    === "ENV"

        `deepeval`에서 어떤 Grok 모델이든 직접 사용하려면 `env`에 `USE_GROK_MODEL=1`을 설정하고 지표를 초기화할 때 원하는 모델의 이름을 전달하기만 하면 됩니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            model="grok-4.1",
        )
        ```

        위와 같이 Grok 모델을 사용하려면 `GROK_API_KEY` 같은 다른 필요한 변수도 설정해야 합니다.

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { GrokModel } from "deepeval/models";

        const model = new GrokModel({
          model: "grok-4.1",
          apiKey: "your-api-key",
          temperature: 0,
        });

        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        `GrokModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

        - [선택 사항] `model`: 사용할 Grok 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GROK_MODEL_NAME`이며, 설정되어 있지 않으면 `grok-3`으로 되돌아갑니다.
        - [선택 사항] `apiKey`: 인증을 위한 Grok API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `GROK_API_KEY`, 그다음 `XAI_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `baseURL`: Grok API 엔드포인트의 기본 URL을 지정하는 문자열입니다. 기본값은 `https://api.x.ai/v1`입니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
        - [선택 사항] `defaultHeaders`: 모든 요청과 함께 보내는 추가 HTTP 헤더의 객체입니다.
        - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
        - [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

        그 밖에 전달하는 모든 키는 OpenAI의 `chat.completions.create(...)` 호출에 그대로 전달되므로, `deepeval`이 이름을 지정하지 않은 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

        ```typescript
        const model = new GrokModel({
          model: "grok-4",
          top_p: 0.9,
          max_tokens: 512,
        });
        ```

    === "ENV"

        `deepeval`에서 Grok 모델을 직접 사용하려면 `env`에 `GROK_MODEL_NAME`과 `GROK_API_KEY`를 설정하고 인수 없이 `GrokModel`을 만드세요.

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { GrokModel } from "deepeval/models";

        const answerRelevancy = new AnswerRelevancyMetric({
          model: new GrokModel(),
        });
        ```

    <!-- -->

!!! tip "Tip"
    추가 생성 매개변수를 전달하기 전에, 모델과 모델 제공자가 지원하는 매개변수를 [공식 문서](https://docs.x.ai/docs/guides/function-calling#function-calling-modes)에서 다시 확인하시기 바랍니다.

### 사용할 수 있는 Grok 모델

아래는 DeepEval에서 사용할 수 있는 Grok 모델의 전체 목록입니다.

- `grok-4.1`
- `grok-4`
- `grok-4-heavy`
- `grok-4-fast`
- `grok-beta`
- `grok-3`
- `grok-2`
- `grok-2-mini`
- `grok-code-fast-1`
