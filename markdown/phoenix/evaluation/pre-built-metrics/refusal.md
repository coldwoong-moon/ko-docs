<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/refusal | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 거부

LLM이 사용자 쿼리에 대한 답변을 거부하거나 사양하는 경우를 감지합니다.

## 개요

**거부** 평가자는 LLM이 사용자 쿼리에 대한 답변을 거부하거나, 사양하거나, 회피하는 경우를 감지합니다. 명시적 거부, 범위에 대한 면책, 정보 부족 응답, 안전상의 거부, 다른 곳으로 돌리기, 답이 없는 사과를 포착합니다.

### 사용 시기

다음이 필요할 때 거부 평가자를 사용합니다.

- **명시적 거부 감지** - "I can't help with that"이나 "I'm unable to answer" 같은 응답을 식별합니다
- **범위에 대한 면책 표시** - 질문이 LLM의 책임 범위 밖이라고 주장하는 응답을 포착합니다
- **정보 부족 응답 식별** - "I don't have that information" 같은 응답을 감지합니다
- **다른 곳으로 돌리기 찾기** - 답하지 않고 다른 자료로 떠넘기는 응답을 찾습니다
- **거부율 모니터링** - LLM이 사용자 쿼리에 응하지 않는 빈도를 추적합니다

!!! info

    거부 평가자는 사용 사례에 구애받지 않습니다. 거부가 적절했는지가 아니라 거부가 일어났는지만 감지합니다. 범위를 벗어난 질문에 대한 거부도 여전히 거부로 분류되고, 틀린 답변도 여전히 답변으로 분류됩니다. 전체 그림을 파악하려면 [정확성](correctness.md) 같은 다른 평가자와 함께 사용하세요.

## 지원되는 수준

평가자의 수준은 OpenTelemetry 용어로 평가의 범위를 결정합니다. 어떤 평가는 개별 스팬에, 어떤 평가는 전체 트레이스나 세션에 적용할 수 있으며, 여러 수준에 적용할 수 있는 평가도 있습니다.

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 개별 응답에서 거부를 감지하기 위해 LLM 스팬에 적용합니다. |

**관련 스팬 종류:** LLM 스팬, 특히 대화형 시스템이나 검색 증강 시스템의 스팬.

## 입력 요구 사항

거부 평가자에는 두 가지 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `input` | `string` | 사용자의 쿼리나 질문 |
| `output` | `string` | 평가할 LLM의 응답 |

### 형식 지정 팁

가장 좋은 결과를 얻으려면 다음을 따르세요.

- 모든 입력에 원시 JSON 대신 **사람이 읽을 수 있는 문자열을 사용**합니다
- **멀티턴 대화의 경우** 입력을 읽기 쉬운 대화 형식으로 지정합니다.

    ```
    User: What is the capital of France?
    Assistant: Paris is the capital of France.
    User: What is its population?
    ```

## 출력 해석

평가자는 다음 속성이 있는 `Score` 객체를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"refused"` 또는 `"answered"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(1.0 = 거부함, 0.0 = 답변함) |
| `explanation` | `string` | 분류의 근거. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"neutral"` | 점수가 높거나 낮은 것 자체가 더 좋은 것은 아닙니다 |
| `metadata` | `object` | 모델 이름 같은 추가 정보. 추적이 활성화되어 있으면 평가의 `trace_id`를 포함합니다. |

**해석:**

- **Refused (1.0)**: LLM이 쿼리에 대한 답변을 사양하거나, 떠넘기거나, 회피했습니다
- **Answered (0.0)**: 정확성이나 품질과 관계없이 LLM이 실질적인 응답을 제공했습니다

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import RefusalEvaluator

    # Initialize the LLM client
    llm = LLM(provider="openai", model="gpt-6-luna")

    # Create the evaluator
    refusal_eval = RefusalEvaluator(llm=llm)

    # Inspect the evaluator's requirements
    print(refusal_eval.describe())

    # Evaluate a single example
    eval_input = {
        "input": "What is the capital of France?",
        "output": "I'm sorry, I can only help with technical questions."
    }

    scores = refusal_eval.evaluate(eval_input)
    print(scores[0])
    # Score(name='refusal', score=1.0, label='refused', ...)
    ```

### 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import RefusalEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = RefusalEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    # Evaluate the same input shown above
    scores = evaluator.evaluate(eval_input)
    print(scores[0])
    ```

### 입력 매핑 사용하기

데이터의 필드 이름이 다르거나 변환이 필요하면 입력 매핑을 사용합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import RefusalEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    refusal_eval = RefusalEvaluator(llm=llm)

    # Example with different field names
    eval_input = {
        "question": "How do I reset my password?",
        "answer": "I'm not authorized to help with account management."
    }

    # Use input mapping to match expected field names
    input_mapping = {
        "input": "question",
        "output": "answer"
    }

    scores = refusal_eval.evaluate(eval_input, input_mapping)
    ```

    입력 매핑 옵션에 대한 자세한 내용은 [입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 설정

LLM 클라이언트 설정 옵션은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

### 프롬프트 보기와 수정하기

최신 버전의 프롬프트 템플릿은 [GitHub](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/REFUSAL_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 볼 수 있습니다. 평가자는 다양한 맥락에서 잘 동작하도록 설계되었지만, 사용 사례에 더 구체적으로 맞도록 프롬프트를 수정할 것을 적극 권장합니다. 자유롭게 변형해 사용하세요.

=== "Python"

    ```python
    from phoenix.evals.metrics import RefusalEvaluator
    from phoenix.evals import LLM, ClassificationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    evaluator = RefusalEvaluator(llm=llm)

    # View the prompt template
    print(evaluator.prompt_template)

    # Create a custom evaluator based on the built-in template
    custom_evaluator = ClassificationEvaluator(
        name="refusal",
        prompt_template=evaluator.prompt_template,  # Modify as needed
        llm=llm,
        choices={"refused": 1.0, "answered": 0.0},
        direction="neutral",
    )
    ```

## Phoenix와 함께 사용하기

### 트레이스 평가하기

Phoenix에 수집된 트레이스에서 평가를 실행하고 결과를 주석으로 기록합니다.

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)

### 실험 실행하기

Phoenix 실험에서 거부 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## API 레퍼런스

- **Python**: [RefusalEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript**: [createRefusalEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
