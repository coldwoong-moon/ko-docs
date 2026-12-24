<!-- 원문: https://deepeval.com/integrations/decision-models/typesafe-ai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# TypeSafe AI (Jev)

`deepeval`은 `hybrid`와 `system_one` [평가 모드](../../docs/evaluation-eval-modes.md)에서 지표와 분류기의 심사자로, 그리고 [`JevEval`](../../docs/metrics-jev-eval.md)에 [TypeSafe AI](https://typesafe.ai)의 [System One 모델](https://docs.typesafe.ai/concepts/system-one)인 Jev를 사용할 수 있습니다. 시작하려면 TypeSafe AI SDK를 설치하고 API 키를 설정해야 합니다.

### API 키 설정하기

TypeSafe AI SDK를 설치한 다음, CLI에서 `TYPESAFE_API_KEY`를 제공하세요.

<!-- -->

=== "Python"

    ```bash
    pip install typesafe-sdk
    export TYPESAFE_API_KEY=<your-typesafe-api-key>
    ```

=== "TypeScript"

    ```bash
    npm install @typesafe-ai/sdk
    export TYPESAFE_API_KEY=<your-typesafe-api-key>
    ```

<!-- -->

=== "Python"

    또는 노트북 환경(예: Jupyter 또는 Colab)에서 작업한다면 셀에서 `TYPESAFE_API_KEY`를 설정하세요.

    ```bash
    %env TYPESAFE_API_KEY=<your-typesafe-api-key>
    ```

<!-- -->

`deepeval`의 CLI로 저장할 수도 있으며, `--model`과 `--cost-per-input-token`도 받습니다(제거하려면 `deepeval unset-typesafe`를 실행하세요).

<!-- -->

=== "Python"

    ```bash
    deepeval set-typesafe --prompt-api-key --save=dotenv
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-typesafe --prompt-api-key --save=dotenv
    ```

<!-- -->

### 코드에서

`deepeval` 지표에 Jev를 사용하려면 `TypeSafeModel`을 정의하고 지표의 `system_one_model`로 전달하세요. 기본적으로 `model`은 `jev-latest`로 설정됩니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import TypeSafeModel

        model = TypeSafeModel(model="jev-latest")
        answer_relevancy = AnswerRelevancyMetric(
            system_one_model=model,
            eval_mode="system_one",
        )
        ```

        `TypeSafeModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **3개**입니다.

        - [선택 사항] `model`: 사용할 Jev 모델을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `TYPESAFE_MODEL_NAME`이며, 설정되어 있지 않으면 `jev-latest`로 되돌아갑니다.
        - [선택 사항] `api_key`: TypeSafe AI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `TYPESAFE_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `cost_per_input_token`: 제공된 모델의 입력 토큰당 비용을 지정하는 부동소수점 수입니다. 기본값은 `TYPESAFE_COST_PER_INPUT_TOKEN`이고, 그다음은 알려진 Jev 모델에 대한 `deepeval`의 가격입니다. Jev는 출력 토큰에 요금을 부과하지 않습니다.

        `TypeSafeModel(...)`에 전달한 추가 `**kwargs`는 내부의 `TypeSafeClient`에 전달됩니다.

    === "ENV"

        `TYPESAFE_API_KEY`를 설정한 상태에서 원하는 Jev 모델의 이름을 지표의 `system_one_model`로 전달하거나, 생략해 `TYPESAFE_MODEL_NAME`을 사용하세요(없으면 `jev-latest`로 되돌아감).

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            system_one_model="jev-latest",
            eval_mode="system_one",
        )
        ```

        `eval_mode`를 전달하지 않고 모든 지표에서 Jev를 사용하려면 `deepeval set-eval-mode hybrid` 또는 `deepeval set-eval-mode system_one`으로 평가 모드를 한 번 설정하세요.

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { TypeSafeModel } from "deepeval/models";

        const model = new TypeSafeModel({ model: "jev-latest" });
        const answerRelevancy = new AnswerRelevancyMetric({
          systemOneModel: model,
          evalMode: "system_one",
        });
        ```

        `TypeSafeModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **3개**입니다.

        - [선택 사항] `model`: 사용할 Jev 모델을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `TYPESAFE_MODEL_NAME`이며, 설정되어 있지 않으면 `jev-latest`로 되돌아갑니다.
        - [선택 사항] `apiKey`: TypeSafe AI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `TYPESAFE_API_KEY`이며, 설정되어 있지 않으면 모델을 만들 때 예외가 발생합니다.
        - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `TYPESAFE_COST_PER_INPUT_TOKEN`이고, 그다음은 알려진 Jev 모델에 대한 `deepeval`의 가격입니다. Jev는 출력 토큰에 요금을 부과하지 않습니다.

        `new TypeSafeModel({...})`에 전달한 `baseURL` 같은 다른 옵션은 모두 내부의 `TypeSafeClient`에 전달됩니다.

    === "ENV"

        `TYPESAFE_API_KEY`를 설정한 상태에서 원하는 Jev 모델의 이름을 지표의 `systemOneModel`로 전달하거나, 생략해 `TYPESAFE_MODEL_NAME`을 사용하세요(없으면 `jev-latest`로 되돌아감).

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";

        const answerRelevancy = new AnswerRelevancyMetric({
          systemOneModel: "jev-latest",
          evalMode: "system_one",
        });
        ```

        `evalMode`를 전달하지 않고 모든 지표에서 Jev를 사용하려면 `npx deepeval set-eval-mode hybrid` 또는 `npx deepeval set-eval-mode system_one`으로 평가 모드를 한 번 설정하세요.

    <!-- -->

### 사용할 수 있는 Jev 모델

!!! note "Note"
    이 목록은 사용할 수 있는 모델 중 일부만 표시합니다. 전체 목록은 [TypeSafe AI의 모델 페이지](https://docs.typesafe.ai/models)를 참고하세요.

아래는 자주 사용하는 Jev 모델의 목록입니다.

- `jev-latest`(현재 안정 릴리스의 별칭)
- `jev-preview`
- `jev-1.13.0`
