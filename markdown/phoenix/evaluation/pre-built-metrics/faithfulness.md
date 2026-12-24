<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/faithfulness | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 충실도

LLM 응답이 제공된 컨텍스트에 충실한지 평가합니다.

## 개요

**충실도** 평가자는 LLM의 응답이 제공된 컨텍스트에 근거하고 충실한지 판단하는 특화된 환각 감지 지표입니다. 참조 컨텍스트로 뒷받침되지 않거나 참조 컨텍스트와 모순되는 정보가 응답에 있는 경우를 감지합니다.

### 사용 시기

다음이 필요할 때 충실도 평가자를 사용합니다.

- **RAG(검색 증강 생성) 출력 검증** - 답변이 검색된 문서나 검색 결과에 기반하는지 확인합니다
- **근거 기반 응답의 환각 감지** - LLM이 컨텍스트에 없는 정보를 지어내는 경우를 식별합니다
- **비공개 데이터에 대한 Q&A 시스템 평가** - 응답에 지식 베이스의 정보만 포함되어 있는지 확인합니다

!!! info

    이 평가자는 컨텍스트가 제공되는 **근거 기반** 응답을 위해 특별히 설계되었습니다. 일반적인 세상 지식이나 LLM이 학습 중에 배운 사실을 검증하도록 설계되지 않았습니다.

## 지원되는 수준

평가자의 수준은 OpenTelemetry 용어로 평가의 범위를 결정합니다. 어떤 평가는 개별 스팬에, 어떤 평가는 전체 트레이스나 세션에 적용할 수 있으며, 여러 수준에 적용할 수 있는 평가도 있습니다.

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | RAG 컨텍스트가 있는 LLM 스팬에 가장 적합합니다. `input`, `output`, 검색된 `context`를 사용할 수 있는 스팬에 적용하세요. |

**관련 스팬 종류:** LLM 스팬, 특히 문서를 검색해 컨텍스트로 사용하는 RAG 파이프라인의 LLM 스팬.

## 입력 요구 사항

충실도 평가자에는 세 가지 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `input` | `string` | 사용자의 쿼리나 질문 |
| `output` | `string` | 평가할 LLM의 응답 |
| `context` | `string` | 참조 컨텍스트 또는 검색된 문서 |

### 형식 지정 팁

가장 좋은 결과를 얻으려면 다음을 따르세요.

- 모든 입력에 원시 JSON 대신 **사람이 읽을 수 있는 문자열을 사용**합니다
- **멀티턴 대화의 경우** 입력을 읽기 쉬운 대화 형식으로 지정합니다.

    ```
    User: What is the refund policy?
    Assistant: You can request a refund within 30 days.
    User: How do I request one?
    ```

- **검색된 문서가 여러 개인 경우** 명확한 구분자로 이어 붙입니다(아래 [입력 매핑](#using-input-mapping) 예제 참고).

    ```
    Our return policy allows returns within 30 days of purchase.

    Refunds are processed within 5 business days.

    Items must be in original condition with tags attached.
    ```

## 출력 해석

평가자는 다음 속성이 있는 `Score` 객체를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"faithful"` 또는 `"unfaithful"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(1.0 = 충실함, 0.0 = 충실하지 않음) |
| `explanation` | `string` | 분류의 근거. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"maximize"` | 점수가 높을수록 좋습니다 |
| `metadata` | `object` | 모델 이름 같은 추가 정보. 추적이 활성화되어 있으면 평가의 `trace_id`를 포함합니다. |

**해석:**

- **Faithful (1.0)**: 응답이 컨텍스트로 완전히 뒷받침되며 지어낸 정보가 없습니다
- **Unfaithful (0.0)**: 응답에 컨텍스트에 없는 정보가 있거나 컨텍스트와 모순됩니다

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import FaithfulnessEvaluator

    # Initialize the LLM client
    llm = LLM(provider="openai", model="gpt-6-luna")

    # Create the evaluator
    faithfulness_eval = FaithfulnessEvaluator(llm=llm)

    # Inspect the evaluator's requirements
    print(faithfulness_eval.describe())

    # Evaluate a single example
    eval_input = {
        "input": "What is the capital of France?",
        "output": "Paris is the capital of France.",
        "context": "Paris is the capital and largest city of France."
    }

    scores = faithfulness_eval.evaluate(eval_input)
    print(scores[0])
    # Score(name='faithfulness', score=1.0, label='faithful', ...)
    ```

### 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import FaithfulnessEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = FaithfulnessEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    # Evaluate the same input shown above
    scores = evaluator.evaluate(eval_input)
    print(scores[0])
    ```

### 입력 매핑 사용하기

데이터의 필드 이름이 다르거나 변환이 필요하면 입력 매핑을 사용합니다. 여러 문서를 하나의 컨텍스트 문자열로 결합해야 할 때 특히 유용합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import FaithfulnessEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    faithfulness_eval = FaithfulnessEvaluator(llm=llm)

    # Example with nested data and multiple documents
    eval_input = {
        "input": {"query": "What is the return policy?"},
        "output": {"response": "You can return items within 30 days."},
        "retrieved": {
            "documents": [
                "Our return policy allows returns within 30 days.",
                "Refunds are processed within 5 business days."
            ]
        }
    }

    # Use input mapping with a lambda to concatenate documents
    input_mapping = {
        "input": "input.query",
        "output": "output.response",
        "context": lambda x: "\n\n".join(x["retrieved"]["documents"])
    }

    scores = faithfulness_eval.evaluate(eval_input, input_mapping)
    ```

    입력 매핑 옵션에 대한 자세한 내용은 [입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 설정

LLM 클라이언트 설정 옵션은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

### 프롬프트 보기와 수정하기

최신 버전의 프롬프트 템플릿은 [GitHub](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/FAITHFULNESS_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 볼 수 있습니다. 평가자는 다양한 맥락에서 잘 동작하도록 설계되었지만, 사용 사례에 더 구체적으로 맞도록 프롬프트를 수정할 것을 적극 권장합니다. 자유롭게 변형해 사용하세요.

=== "Python"

    ```python
    from phoenix.evals.metrics import FaithfulnessEvaluator
    from phoenix.evals import LLM, ClassificationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    evaluator = FaithfulnessEvaluator(llm=llm)

    # View the prompt template
    print(evaluator.prompt_template)

    # Create a custom evaluator based on the built-in template
    custom_evaluator = ClassificationEvaluator(
        name="faithfulness",
        prompt_template=evaluator.prompt_template,  # Modify as needed
        llm=llm,
        choices={"faithful": 1.0, "unfaithful": 0.0},
        direction="maximize",
    )
    ```

## Phoenix와 함께 사용하기

### 트레이스 평가하기

Phoenix에 수집된 트레이스에서 평가를 실행하고 결과를 주석으로 기록합니다.

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)

### 실험 실행하기

Phoenix 실험에서 충실도 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## API 레퍼런스

- **Python**: [FaithfulnessEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript**: [createFaithfulnessEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
