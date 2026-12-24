<!-- 원문: https://deepeval.com/integrations/decision-models/openai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenAI Decisions

`deepeval`은 `hybrid`와 `system_one` [평가 모드](../../docs/evaluation-eval-modes.md)의 지표와 [`JevEval`](../../docs/metrics-jev-eval.md)을 위한 결정 모델로 OpenAI의 [Decisions API](https://developers.openai.com/api/docs/guides/decisions)를 사용할 수 있도록 지원합니다. 결정 모델은 텍스트를 생성하지 않고, 범위가 정해진 질문(예/아니요, 척도 평점, 집합에서 고른 옵션 하나)에 보정된 확률로 답합니다. 시작하려면 OpenAI API 키를 설정해야 합니다.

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

### 코드에서

`deepeval` 지표에 Decisions API를 사용하려면 `OpenAIDecisionModel`을 정의하고 지표의 `system_one_model`로 전달하세요. 기본적으로 `model`은 `gpt-6-luna`로 설정됩니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.models import OpenAIDecisionModel

    model = OpenAIDecisionModel(model="gpt-6-luna")
    answer_relevancy = AnswerRelevancyMetric(
        system_one_model=model,
        eval_mode="system_one",
    )
    ```

    `OpenAIDecisionModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **4개**입니다.

    - [선택 사항] `model`: 사용할 결정 모델을 지정하는 문자열입니다. 기본값은 `gpt-6-luna`이며, 현재 Decisions API가 지원하는 유일한 모델입니다.
    - [선택 사항] `api_key`: OpenAI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OPENAI_API_KEY`이며, 둘 다 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
    - [선택 사항] `base_url`: OpenAI API에 접근할 사용자 지정 엔드포인트를 지정하는 문자열입니다.
    - [선택 사항] `cost_per_input_token`: 입력 토큰당 비용을 지정하는 부동소수점 수입니다. 기본값은 `gpt-6-luna`에 대한 `deepeval`의 가격입니다. Decisions API는 출력 토큰에 요금을 부과하지 않습니다.

    모델이 답하기를 거부한 질문은 오류를 발생시키므로, `hybrid`에서는 해당 결정이 LLM으로 되돌아갑니다.

=== "ENV"

    `OPENAI_API_KEY`를 설정하면 모든 지표에 `eval_mode`를 전달하는 대신 평가 모드를 한 번만 선택할 수 있습니다.

    ```bash
    deepeval set-eval-mode system_one
    ```

    이렇게 하면 `DEEPEVAL_EVAL_MODE=system_one`이 설정됩니다. 모델 이름만 전달하거나 `system_one_model`을 아예 전달하지 않으면 [TypeSafe AI의 Jev](https://deepeval.com/integrations/decision-models/typesafe-ai)가 선택되므로, 지표에는 여전히 코드에서 `OpenAIDecisionModel`을 전달해야 합니다.

    ```python
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.models import OpenAIDecisionModel

    answer_relevancy = AnswerRelevancyMetric(system_one_model=OpenAIDecisionModel())
    ```

<!-- -->

### 사용할 수 있는 OpenAI 결정 모델

- `gpt-6-luna`(기본값)

Decisions API는 현재 `gpt-6-luna`만 지원합니다.
