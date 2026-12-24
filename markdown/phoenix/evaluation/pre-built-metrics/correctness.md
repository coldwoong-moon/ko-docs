<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/correctness | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 정확성

LLM 응답이 전반적으로 정확하고 완전한지 평가합니다.

## 개요

**정확성** 평가자는 LLM의 응답이 사실에 맞고 완전하며 논리적으로 일관되는지 평가합니다. 외부 컨텍스트나 참조 응답 없이 답변의 품질을 평가합니다.

### 사용 시기

다음이 필요할 때 정확성 평가자를 사용합니다.

- **사실 정확성 검증** - 응답에 정확한 정보가 있는지 확인합니다
- **답변의 완전성 확인** - 응답이 질문의 모든 부분을 다루는지 확인합니다
- **논리적 불일치 감지** - 응답 안의 모순을 식별합니다
- **일반 지식 응답 평가** - 검색된 컨텍스트에 의존하지 않는 답변을 평가합니다
- **빠른 직관적 점검** - 광범위한 잠재적 문제를 빠르게 포착합니다

!!! info

    검색된 문서에 비추어 응답을 평가하려면 대신 [충실도 평가자](faithfulness.md)를 사용하세요. 정확성은 일반 지식을 평가하는 데 가장 적합합니다.

## 지원되는 수준

평가자의 수준은 OpenTelemetry 용어로 평가의 범위를 결정합니다. 어떤 평가는 개별 스팬에, 어떤 평가는 전체 트레이스나 세션에 적용할 수 있으며, 여러 수준에 적용할 수 있는 평가도 있습니다.

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 응답의 품질을 평가하려는 LLM 스팬에 적용합니다. |
| **트레이스** | 예 | 전체 트레이스의 최종 응답을 평가합니다. |
| **세션** | 예 | 대화 세션 전반의 응답을 평가합니다. |

**관련 스팬 종류:** LLM 스팬, 특히 LLM 응답이 검색된 컨텍스트에 근거하지 않는 스팬.

## 입력 요구 사항

정확성 평가자에는 두 가지 입력이 필요합니다.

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
| `label` | `"correct"` 또는 `"incorrect"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(1.0 = 정확함, 0.0 = 부정확함) |
| `explanation` | `string` | 분류의 근거. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"maximize"` | 점수가 높을수록 좋습니다 |
| `metadata` | `object` | 모델 이름 같은 추가 정보. 추적이 활성화되어 있으면 평가의 `trace_id`를 포함합니다. |

**해석:**

- **Correct (1.0)**: 응답이 사실에 맞고 완전하며 논리적으로 일관됩니다
- **Incorrect (0.0)**: 응답에 사실 오류가 있거나, 불완전하거나, 논리적 불일치가 있습니다

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import CorrectnessEvaluator

    # Initialize the LLM client
    llm = LLM(provider="openai", model="gpt-6-luna")

    # Create the evaluator
    correctness_eval = CorrectnessEvaluator(llm=llm)

    # Inspect the evaluator's requirements
    print(correctness_eval.describe())

    # Evaluate a single example
    eval_input = {
        "input": "What is the capital of France?",
        "output": "Paris is the capital of France."
    }

    scores = correctness_eval.evaluate(eval_input)
    print(scores[0])
    # Score(name='correctness', score=1.0, label='correct', ...)
    ```

### 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import CorrectnessEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = CorrectnessEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    # Evaluate the same input shown above
    scores = evaluator.evaluate(eval_input)
    print(scores[0])
    ```

### 입력 매핑 사용하기

데이터의 필드 이름이 다르거나 변환이 필요하면 입력 매핑을 사용합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import CorrectnessEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    correctness_eval = CorrectnessEvaluator(llm=llm)

    # Example with different field names
    eval_input = {
        "question": "What is the speed of light?",
        "answer": "The speed of light is approximately 299,792 km/s."
    }

    # Use input mapping to match expected field names
    input_mapping = {
        "input": "question",
        "output": "answer"
    }

    scores = correctness_eval.evaluate(eval_input, input_mapping)
    ```

    입력 매핑 옵션에 대한 자세한 내용은 [입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 설정

LLM 클라이언트 설정 옵션은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

### 프롬프트 보기와 수정하기

최신 버전의 프롬프트 템플릿은 [GitHub](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/CORRECTNESS_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 볼 수 있습니다. 평가자는 다양한 맥락에서 잘 동작하도록 설계되었지만, 사용 사례에 더 구체적으로 맞도록 프롬프트를 수정할 것을 적극 권장합니다. 자유롭게 변형해 사용하세요.

=== "Python"

    ```python
    from phoenix.evals.metrics import CorrectnessEvaluator
    from phoenix.evals import LLM, ClassificationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    evaluator = CorrectnessEvaluator(llm=llm)

    # View the prompt template
    print(evaluator.prompt_template)

    # Create a custom evaluator based on the built-in template
    custom_evaluator = ClassificationEvaluator(
        name="correctness",
        prompt_template=evaluator.prompt_template,  # Modify as needed
        llm=llm,
        choices={"correct": 1.0, "incorrect": 0.0},
        direction="maximize",
    )
    ```

## Phoenix와 함께 사용하기

### 트레이스 평가하기

Phoenix에 수집된 트레이스에서 평가를 실행하고 결과를 주석으로 기록합니다.

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)

### 실험 실행하기

Phoenix 실험에서 정확성 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## API 레퍼런스

- **Python**: [CorrectnessEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript**: [createCorrectnessEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
