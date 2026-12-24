<!-- 원문: https://deepeval.com/integrations/models/openai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenAI

기본적으로 DeepEval은 모든 평가 지표에 `gpt-5.4`를 사용합니다. 이를 활성화하려면 OpenAI API 키를 설정해야 합니다. DeepEval은 다른 모든 OpenAI 모델도 지원하며, 코드에서 직접 구성할 수 있습니다.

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

모든 지표에 사용할 OpenAI 모델을 지정하려면 CLI에서 다음 명령을 실행하세요.

```bash
deepeval set-openai \
    --model=gpt-4.1 \
    --cost-per-input-token=0.000002 \
    --cost-per-output-token=0.000008
```

!!! info "Info"
    위의 CLI 명령은 코드에서 재정의하지 않는 한 `gpt-4.1`을 모든 지표의 기본 모델로 설정합니다. 다른 기본 모델 제공자를 사용하려면 먼저 현재 설정을 해제해야 합니다.

    ```bash
    deepeval unset-openai
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

`gpt-5.4` 외의 OpenAI 모델도 코드에서 직접 구성해 사용할 수 있습니다.

!!! info "Info"
    높은 수준의 추론이 필요한 지표에는 `gpt-4.1`처럼 추론 능력이 더 강한 모델을 사용하는 것이 좋을 수 있습니다. 예를 들면 수학적 정확성을 위한 사용자 지정 GEval이 있습니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import OpenAIModel

        model = OpenAIModel(
            model="gpt-4.1",
            temperature=0,
            cost_per_input_token=0.000002,
            cost_per_output_token=0.000008
        )
        answer_relevancy = AnswerRelevancyMetric(model=model)
        ```

        `OpenAIModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

        - [선택 사항] `model`: 사용할 GPT 모델의 이름을 지정하는 문자열입니다. 설정하지 않으면 기본값은 `OPENAI_MODEL_NAME`이며, 그것도 없으면 `gpt-5.4`로 되돌아갑니다.
        - [선택 사항] `api_key`: 인증을 위한 OpenAI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OPENAI_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `base_url`: OpenAI URL을 지정하는 문자열입니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 설정되어 있지 않으면 `0.0`으로 되돌아갑니다.
        - [선택 사항] `cost_per_input_token`: 제공된 모델의 입력 토큰당 비용을 지정하는 부동소수점 수입니다. `deepeval`의 모델 비용 레지스트리에 있으면 기본값은 `OPENAI_COST_PER_INPUT_TOKEN`이고, 없으면 `None`입니다.
        - [선택 사항] `cost_per_output_token`: 제공된 모델의 출력 토큰당 비용을 지정하는 부동소수점 수입니다. `deepeval`의 모델 비용 레지스트리에 있으면 기본값은 `OPENAI_COST_PER_OUTPUT_TOKEN`이고, 없으면 `None`입니다.
        - [선택 사항] `generation_kwargs`: OpenAI의 `chat.completions.create(...)`와 `beta.chat.completions.parse(...)` 호출에 전달하는 추가 생성 매개변수의 딕셔너리입니다.

    === "ENV"

        `deepeval`은 기본적으로 평가에 OpenAI 모델을 사용합니다. OpenAI 모델을 사용하려면 지표를 초기화할 때 원하는 모델의 이름을 전달하고 `OPENAI_API_KEY`를 설정하기만 하면 됩니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            model="gpt-4.1",
        )
        ```

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { OpenAIModel } from "deepeval/models";

        const model = new OpenAIModel({
          model: "gpt-4.1",
          temperature: 0,
          costPerInputToken: 0.000002,
          costPerOutputToken: 0.000008,
        });
        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        `OpenAIModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

        - [선택 사항] `model`: 사용할 OpenAI 모델의 이름을 지정하는 문자열입니다. 설정하지 않으면 기본값은 `OPENAI_MODEL_NAME`이며, 그것도 없으면 `gpt-5.4`로 되돌아갑니다.
        - [선택 사항] `apiKey`: 인증을 위한 OpenAI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OPENAI_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `baseURL`: OpenAI URL을 지정하는 문자열입니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
        - [선택 사항] `defaultHeaders`: 모든 요청과 함께 보내는 추가 HTTP 헤더의 객체입니다.
        - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
        - [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

        그 밖에 전달하는 모든 키는 OpenAI의 `chat.completions.create(...)` 호출에 그대로 전달되므로, `deepeval`이 이름을 지정하지 않은 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

        ```typescript
        const model = new OpenAIModel({
          model: "gpt-4.1",
          top_p: 0.9,
          seed: 42,
          max_completion_tokens: 512,
        });
        ```

    === "ENV"

        `deepeval`은 기본적으로 평가에 OpenAI 모델을 사용합니다. OpenAI 모델을 사용하려면 지표를 초기화할 때 원하는 모델의 이름을 전달하고 `OPENAI_API_KEY`를 설정하기만 하면 됩니다.

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";

        const answerRelevancy = new AnswerRelevancyMetric({
          model: "gpt-4.1",
        });
        ```

    <!-- -->

!!! info "Info"
    사용자 지정 제공자의 세부 정보로 API 키와 기본 URL을 설정하면 사용자 지정 제공자를 사용할 수 있습니다.

!!! tip "Tip"
    추가 생성 매개변수를 전달하기 전에, 모델과 모델 제공자가 지원하는 매개변수를 [공식 문서](https://platform.openai.com/docs/api-reference/responses/create)에서 다시 확인하세요.

<!-- -->

=== "Python"

    ### 결정 모델로 사용하기

    OpenAI의 Decisions API도 `hybrid`와 `system_one` 지표에서 결정을 내릴 수 있습니다. [OpenAI Decisions](../decision-models/openai.md)를 참고하세요.

<!-- -->

### 사용할 수 있는 OpenAI 모델

!!! note "Note"
    이 목록은 사용할 수 있는 모델 중 일부만 표시합니다. 전체 목록은 OpenAI의 공식 문서를 참고하세요.

아래는 자주 사용하는 OpenAI 모델의 목록입니다.

- `gpt-6-astra`
- `gpt-6-sol`
- `gpt-6-luna`
- `gpt-5.6-sol`
- `gpt-5.6-terra`
- `gpt-5.6-luna`
- `gpt-5.5`
- `gpt-5.4`
- `gpt-5`
- `gpt-5-mini`
- `gpt-5-nano`
- `gpt-4.1`
- `gpt-4.5-preview`
- `gpt-4o`
- `gpt-4o-mini`
- `o1`
- `o1-pro`
- `o1-mini`
- `o3-mini`
- `gpt-4-turbo`
- `gpt-4`
- `gpt-4-32k`
- `gpt-3.5-turbo`
- `gpt-3.5-turbo-instruct`
- `gpt-3.5-turbo-16k-0613`
- `davinci-002`
- `babbage-002`

<!-- -->

=== "Python"

    !!! caution "G-Eval에는 로그 확률이 필요합니다"
        `GEval`과 `ConversationalGEval`은 토큰 수준의 로그 확률로 점수를 계산하는데, 일부 OpenAI 모델은 이를 제공하지 않습니다. `gpt-6-astra`, `gpt-6-sol`, `gpt-6-luna`, `gpt-5.6-sol`, `gpt-5.6-terra`, `gpt-5.6-luna`, `gpt-5.5`, `gpt-5.4-mini`, `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5-chat-latest`, `gpt-5.1`, `gpt-5.2` 모델은 로그 확률을 반환하지 않으므로, 이 지표의 심사자 모델로 이 중 하나를 전달하면 `AttributeError: log_probs unsupported.`가 발생합니다. `GEval`과 `ConversationalGEval`에는 `gpt-5.4`(기본값)나 `gpt-4.1`처럼 로그 확률을 지원하는 모델을 사용하세요. 다른 지표에는 영향이 없습니다.

    !!! note "추론 모델"
        GPT-5 및 GPT-6 계열 같은 추론 모델은 기본값이 아닌 `temperature` 값을 거부합니다. `deepeval`은 인식하는 모델에서 이 매개변수를 생략하므로, 전달한 `temperature`는 해당 모델에서 무시됩니다.

=== "TypeScript"

    !!! note "추론 모델"
        `o1`과 `o3-mini` 같은 추론 모델은 `temperature` 매개변수를 거부합니다. `deepeval`은 인식하는 모델에서 이를 자동으로 생략합니다. 너무 새로워 인식되지 않는 모델에서 오류가 발생하면 `temperature: null`을 전달해 생략하세요.

<!-- -->
