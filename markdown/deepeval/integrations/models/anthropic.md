<!-- 원문: https://deepeval.com/integrations/models/anthropic | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Anthropic

`deepeval`은 모든 평가 지표에 어떤 Anthropic 모델이든 사용할 수 있도록 지원합니다. 시작하려면 Anthropic API 키를 설정해야 합니다.

### API 키 설정하기

`deepeval`의 LLM 기반 평가(LLM으로 평가하는 지표)에 Anthropic을 사용하려면 CLI에서 `ANTHROPIC_API_KEY`를 제공하세요.

```bash
export ANTHROPIC_API_KEY=<your-anthropic-api-key>

```

또는 노트북 환경(예: Jupyter 또는 Colab)에서 작업한다면 셀에서 `ANTHROPIC_API_KEY`를 설정하세요.

```bash
%env ANTHROPIC_API_KEY=<your-anthropic-api-key>
```

### 코드에서

<!-- -->

=== "Python"

    `deepeval` 지표에 Anthropic 모델을 사용하려면 `AnthropicModel`을 정의하고 사용할 모델을 지정하세요. 기본적으로 `model`은 `claude-opus-5`로 설정됩니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import AnthropicModel

        model = AnthropicModel(
            model="claude-3-7-sonnet-latest",
            temperature=0
        )
        answer_relevancy = AnswerRelevancyMetric(model=model)
        ```

        `AnthropicModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **6개**입니다.

        - [선택 사항] `model`: 사용할 Claude 모델을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `ANTHROPIC_MODEL_NAME`이며, 설정되어 있지 않으면 `claude-opus-5`로 되돌아갑니다.
        - [선택 사항] `api_key`: Anthropic API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `ANTHROPIC_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 둘 다 설정되어 있지 않으면 온도를 보내지 않고 Anthropic의 기본값이 적용됩니다. 0보다 작으면 예외가 발생하며, 이를 거부하는 모델이나 사고 요청에는 절대 보내지 않습니다.
        - [선택 사항] `cost_per_input_token`: 제공된 모델의 입력 토큰당 비용을 지정하는 부동소수점 수입니다. `deepeval`의 모델 비용 레지스트리에 있으면 기본값은 `ANTHROPIC_COST_PER_INPUT_TOKEN`이고, 없으면 `None`입니다.
        - [선택 사항] `cost_per_output_token`: 제공된 모델의 출력 토큰당 비용을 지정하는 부동소수점 수입니다. `deepeval`의 모델 비용 레지스트리에 있으면 기본값은 `ANTHROPIC_COST_PER_OUTPUT_TOKEN`이고, 없으면 `None`입니다.
        - [선택 사항] `generation_kwargs`: Anthropic의 `messages.create(...)` 호출에 전달하는 추가 생성 매개변수의 딕셔너리입니다.

        매개변수는 초기화할 때 모델에 명시적으로 전달하거나 선택적 설정으로 구성할 수 있습니다. **필수** 매개변수는 런타임에 필요하지만, 생성자 인수로 명시적으로 제공하거나 `deepeval` 설정/환경 변수로 제공할 수 **있습니다**(생성자 인수가 우선). Anthropic 관련 환경 변수는 [환경 변수와 설정](../../docs/evaluation-flags-and-configs.md#model-settings-anthropic)을 참고하세요.

        지표가 구조화된 출력을 요청하면, Anthropic의 [구조화된 출력](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)을 지원하는 모델(Claude Sonnet 4.5, Haiku 4.5, Opus 4.5 이상)에는 스키마를 보내므로, 판정이 자유 텍스트에서 파싱되는 대신 스키마로 제약됩니다. 더 오래된 모델이거나 API가 스키마를 거부하면 응답에서 JSON을 파싱하는 방식으로 되돌아갑니다.

        긴 판정 목록이 잘리지 않도록 응답은 기본적으로 출력 토큰 `8192`개로 제한됩니다(그 이상을 허용하지 않는 Claude 3 모델은 `4096`, `DEEPEVAL_MODEL_THINKING`이 켜져 있으면 `16384`).

        !!! tip "Tip"
            `max_tokens` 같은 생성 매개변수는 `generation_kwargs`로 전달하세요(`messages.create(...)`에 전달됩니다).

            `AnthropicModel(...)`에 전달하는 추가 `**kwargs`는 기반 Anthropic 클라이언트에 전달되며 생성 매개변수로 취급되지 **않습니다**.

    === "ENV"

        `deepeval`에서 어떤 Anthropic 모델이든 직접 사용하려면 `env`에 `USE_ANTHROPIC_MODEL=1`을 설정하고 지표를 초기화할 때 원하는 모델의 이름을 전달하기만 하면 됩니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            model="claude-3-7-sonnet-latest",
        )
        ```

        위와 같이 Anthropic 모델을 사용하려면 `ANTHROPIC_API_KEY` 같은 다른 필요한 변수도 설정해야 합니다.

    <!-- -->

=== "TypeScript"

    `deepeval` 지표에 Anthropic 모델을 사용하려면 `AnthropicModel`을 정의하고 사용할 모델을 지정하세요. 기본적으로 `model`은 `claude-opus-5`로 설정됩니다.

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { AnthropicModel } from "deepeval/models";

        const model = new AnthropicModel({
          model: "claude-sonnet-4-6",
          temperature: 0,
        });
        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        `AnthropicModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **6개**입니다.

        - [선택 사항] `model`: 사용할 Claude 모델을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `ANTHROPIC_MODEL_NAME`이며, 설정되어 있지 않으면 `claude-opus-5`로 되돌아갑니다.
        - [선택 사항] `apiKey`: Anthropic API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `ANTHROPIC_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
        - [선택 사항] `maxTokens`: 생성할 토큰의 최대 수를 지정하는 숫자입니다. 기본값은 `4096`입니다.
        - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
        - [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

        그 밖에 전달하는 모든 키는 Anthropic의 `messages.create(...)` 호출에 그대로 전달되므로, 전용 옵션이 없는 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

        ```typescript
        const model = new AnthropicModel({
          model: "claude-sonnet-4-6",
          top_p: 0.9,
          stop_sequences: ["\n\n"],
        });
        ```

    === "ENV"

        모든 옵션에는 이를 뒷받침하는 환경 변수가 있으므로, `env`에 `ANTHROPIC_MODEL_NAME`과 `ANTHROPIC_API_KEY`를 설정하고 인수 없이 모델을 만들 수 있습니다.

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { AnthropicModel } from "deepeval/models";

        const answerRelevancy = new AnswerRelevancyMetric({
          model: new AnthropicModel(),
        });
        ```

    <!-- -->

### 사용할 수 있는 Anthropic 모델

!!! note "Note"
    이 목록은 사용할 수 있는 모델 중 일부만 표시합니다. 전체 목록은 Anthropic의 공식 문서를 참고하세요.

아래는 자주 사용하는 Anthropic 모델의 목록입니다.

- `claude-fable-5-1`
- `claude-opus-5-5`
- `claude-sonnet-5`
- `claude-opus-5`
- `claude-fable-5`
- `claude-opus-4-8`
- `claude-opus-4-7`
- `claude-opus-4-5`
- `claude-sonnet-4-6`
- `claude-sonnet-4-5`
- `claude-haiku-4-5`
