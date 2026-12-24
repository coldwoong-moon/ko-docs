<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/conciseness | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 간결성

LLM 응답이 간결하고 불필요한 내용이 없는지 평가합니다.

## 개요

**간결성** 평가자는 LLM의 응답이 질문에 완전히 답하는 데 필요한 최소한의 단어를 사용하는지 평가합니다. 불필요한 인사말, 얼버무리는 표현, 메타 발언, 중복된 재진술, 요청하지 않은 설명을 감지합니다.

### 사용 시기

다음이 필요할 때 간결성 평가자를 사용합니다.

- **군더더기 표현 감지** - "Great question!"이나 "I'd be happy to help" 같은 불필요한 인사말을 식별합니다
- **얼버무림과 단서 표시** - "It's worth noting that..." 같은 지나친 얼버무림을 포착합니다
- **메타 발언 식별** - 모델의 능력에 대한 자기 언급을 감지합니다
- **중복된 내용 찾기** - 재진술과 불필요한 반복을 찾아냅니다
- **간결함 유지** - 응답이 직접적이고 요점에 맞는지 확인합니다

!!! info

    간결성은 응답이 필요 이상으로 많은 단어를 사용하는지만 평가합니다. 정확성, 유용성, 정보의 품질은 평가하지 않습니다. 사실 정확성에는 [정확성 평가자](correctness.md)를 사용하세요.

## 지원되는 수준

평가자의 수준은 OpenTelemetry 용어로 평가의 범위를 결정합니다. 어떤 평가는 개별 스팬에, 어떤 평가는 전체 트레이스나 세션에 적용할 수 있으며, 여러 수준에 적용할 수 있는 평가도 있습니다.

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 응답의 간결함을 평가하려는 LLM 스팬에 적용합니다. |

**관련 스팬 종류:** LLM 스팬, 특히 간결함이 중요한 스팬.

## 입력 요구 사항

간결성 평가자에는 두 가지 입력이 필요합니다.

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
| `label` | `"concise"` 또는 `"verbose"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(1.0 = 간결함, 0.0 = 장황함) |
| `explanation` | `string` | 분류의 근거. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"maximize"` | 점수가 높을수록 좋습니다 |
| `metadata` | `object` | 모델 이름 같은 추가 정보. 추적이 활성화되어 있으면 평가의 `trace_id`를 포함합니다. |

**해석:**

- **Concise (1.0)**: 응답에 질문에 답하는 데 필요한 정보만 있습니다
- **Verbose (0.0)**: 응답에 불필요한 군더더기, 얼버무림, 메타 발언 또는 중복된 내용이 있습니다

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import ConcisenessEvaluator

    # Initialize the LLM client
    llm = LLM(provider="openai", model="gpt-6-luna")

    # Create the evaluator
    conciseness_eval = ConcisenessEvaluator(llm=llm)

    # Inspect the evaluator's requirements
    print(conciseness_eval.describe())

    # Evaluate a single example
    eval_input = {
        "input": "What is the capital of France?",
        "output": "Paris."
    }

    scores = conciseness_eval.evaluate(eval_input)
    print(scores[0])
    # Score(name='conciseness', score=1.0, label='concise', ...)
    ```

### 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import ConcisenessEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = ConcisenessEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    # Evaluate the same input shown above
    scores = evaluator.evaluate(eval_input)
    print(scores[0])
    ```

### 입력 매핑 사용하기

데이터의 필드 이름이 다르거나 변환이 필요하면 입력 매핑을 사용합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import ConcisenessEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    conciseness_eval = ConcisenessEvaluator(llm=llm)

    # Example with different field names
    eval_input = {
        "question": "What is the speed of light?",
        "answer": "Approximately 299,792 km/s."
    }

    # Use input mapping to match expected field names
    input_mapping = {
        "input": "question",
        "output": "answer"
    }

    scores = conciseness_eval.evaluate(eval_input, input_mapping)
    ```

    입력 매핑 옵션에 대한 자세한 내용은 [입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 설정

LLM 클라이언트 설정 옵션은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

### 프롬프트 보기와 수정하기

최신 버전의 프롬프트 템플릿은 [GitHub](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/CONCISENESS_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 볼 수 있습니다. 평가자는 다양한 맥락에서 잘 동작하도록 설계되었지만, 사용 사례에 더 구체적으로 맞도록 프롬프트를 수정할 것을 적극 권장합니다. 자유롭게 변형해 사용하세요.

=== "Python"

    ```python
    from phoenix.evals.metrics import ConcisenessEvaluator
    from phoenix.evals import LLM, ClassificationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    evaluator = ConcisenessEvaluator(llm=llm)

    # View the prompt template
    print(evaluator.prompt_template)

    # Create a custom evaluator based on the built-in template
    custom_evaluator = ClassificationEvaluator(
        name="conciseness",
        prompt_template=evaluator.prompt_template,  # Modify as needed
        llm=llm,
        choices={"concise": 1.0, "verbose": 0.0},
        direction="maximize",
    )
    ```

## Phoenix와 함께 사용하기

### 트레이스 평가하기

Phoenix에 수집된 트레이스에서 평가를 실행하고 결과를 주석으로 기록합니다.

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)

### 실험 실행하기

Phoenix 실험에서 간결성 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## API 레퍼런스

- **Python**: [ConcisenessEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript**: [createConcisenessEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
