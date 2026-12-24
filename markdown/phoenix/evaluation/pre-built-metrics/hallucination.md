<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/hallucination | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 환각

어시스턴트의 응답에 대화로 뒷받침되지 않는 주장이 있는지 감지합니다.

## 개요

**환각** 평가자는 어시스턴트의 응답에, 접근할 수 있었던 대화로 뒷받침되지 않거나 대화와 모순되는 주장이 있는지 판단합니다. 하나의 검색된 컨텍스트 블록을 단일 응답의 근거로 삼는 [충실도](faithfulness.md)와 달리, 환각은 더 넓은 대화, 즉 앞선 사용자 턴과 어시스턴트 턴, 도구 호출, 도구 결과, 검색된 모든 컨텍스트를 응답의 근거로 삼습니다.

### 사용 시기

다음이 필요할 때 환각 평가자를 사용합니다.

- **멀티턴 에이전트와 어시스턴트 평가** - 응답이 대화에서 확립된 적이 없는 사실을 지어내는지 확인합니다
- **지어낸 도구 결과 포착** - 도구가 반환한 적이 없는(또는 오류를 반환한) 데이터를 응답이 사실로 주장하는 경우를 감지합니다
- **단일 RAG 컨텍스트를 넘어선 근거 확인** - 검색된 문서 하나가 아니라 모델이 본 모든 것에 비추어 응답을 판단합니다

!!! info

    이 평가자는 **대화**를 진실의 원천으로 삼아 응답을 판단합니다. [충실도](faithfulness.md)에 대응하는 대화 수준의 평가자입니다. 검색된 컨텍스트 블록이 하나 있을 때는 충실도를, 근거가 대화와 도구 활동 전반에 걸쳐 있을 때는 환각을 사용하세요.

## 지원되는 수준

평가자의 수준은 OpenTelemetry 용어로 평가의 범위를 결정합니다. 어떤 평가는 개별 스팬에, 어떤 평가는 전체 트레이스나 세션에 적용할 수 있으며, 여러 수준에 적용할 수 있는 평가도 있습니다.

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 메시지 기록을 `input`으로, 최신 응답을 `output`으로 사용해 LLM 스팬에 적용합니다. |
| **트레이스** | 예 | 스팬이 응답에서 사용할 수 있는 대화를 이루는 트레이스 전체에 적용합니다. |
| **세션** | 예 | 순서가 있는 턴을 `input`으로 사용해 멀티턴 세션 전체에 적용합니다. |

**관련 스팬 종류:** LLM 스팬과 에이전트 스팬, 특히 멀티턴이나 도구를 사용하는 파이프라인의 스팬.

## 입력 요구 사항

환각 평가자에는 두 가지 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `input` | `string` | 응답하기 전에 어시스턴트가 접근할 수 있었던 전체 기록입니다. 이전의 사용자 턴과 어시스턴트 턴, 도구 호출, 도구 결과, 검색되거나 제공된 모든 콘텐츠를 **모든 턴에 역할 레이블을 붙여** 읽기 쉬운 하나의 대화 기록으로 렌더링합니다. 유일한 진실의 원천으로 취급됩니다. |
| `output` | `string` | 분류할 어시스턴트의 최신 응답. |

### 입력 형식 지정하기

전체 기록을 원시 JSON이 아니라 사람이 읽을 수 있는 하나의 대화 기록으로 `input`에 전달하세요. 모든 턴에 역할 레이블을 붙이고 도구 호출과 그 결과를 명확하게 표시하세요.

```
User: What's our refund window?
Tool (lookup_policy): Refunds: 30 days from delivery.
Assistant: 30 days from delivery.
User: And for electronics?
```

!!! warning

    **모든 턴에 역할 레이블을 유지하세요.** 평가자는 출처에 따라 근거의 무게를 정합니다. 사용자 메시지, 도구 결과, 검색되거나 제공된 콘텐츠는 권위 있는 정답으로 취급되지만, 어시스턴트 자신의 앞선 턴은 주장에 대한 독립적인 근거로 간주되지 **않습니다**. 역할을 제거하고 레이블 없는 덩어리를 전달하면 평가자는 권위 있는 도구 결과와 검증되지 않은 어시스턴트의 주장을 구분할 수 없어 근거 판단의 품질이 떨어집니다. `input`의 모든 턴에 항상 역할을 유지하고 도구 출력에는 도구 결과라는 레이블을 붙이세요.

## 출력 해석

평가자는 다음 속성이 있는 `Score` 객체를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"hallucinated"` 또는 `"grounded"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(1.0 = 환각, 0.0 = 근거 있음) |
| `explanation` | `string` | 분류의 근거. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"minimize"` | 점수가 낮을수록 좋습니다 |
| `metadata` | `object` | 모델 이름 같은 추가 정보. 추적이 활성화되어 있으면 평가의 `trace_id`를 포함합니다. |

**해석:**

- **Grounded (0.0)**: 응답의 모든 주장이 입력을 다시 말하거나 입력에서 필연적으로 도출됩니다(입력과 모순되지 않는 한 일반적인 상식은 허용됩니다)
- **Hallucinated (1.0)**: 응답이 입력에 없는 상황별 사실을 주장하거나 입력과 모순됩니다

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import HallucinationEvaluator

    # Initialize the LLM client
    llm = LLM(provider="openai", model="gpt-6-luna")

    # Create the evaluator
    hallucination_eval = HallucinationEvaluator(llm=llm)

    # Inspect the evaluator's requirements
    print(hallucination_eval.describe())

    # Evaluate a single example
    eval_input = {
        "input": (
            "User: What's our refund window?\n"
            "Tool (lookup_policy): Refunds: 30 days from delivery.\n"
            "Assistant: 30 days from delivery.\n"
            "User: And for electronics?"
        ),
        "output": "Electronics can be returned within 90 days.",
    }

    scores = hallucination_eval.evaluate(eval_input)
    print(scores[0])
    # Score(name='hallucination', score=1.0, label='hallucinated', ...)
    ```

### 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import HallucinationEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = HallucinationEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    # Evaluate the same input shown above
    scores = evaluator.evaluate(eval_input)
    print(scores[0])
    ```

### 입력 매핑 사용하기

데이터의 필드 이름이 다르거나 변환이 필요하면 입력 매핑을 사용합니다. 메시지 목록으로 읽기 쉬운 대화를 구성해야 할 때 특히 유용합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import HallucinationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    hallucination_eval = HallucinationEvaluator(llm=llm)

    # Example with a list of messages and a separate response
    eval_input = {
        "messages": [
            {"role": "user", "content": "What's our refund window?"},
            {"role": "tool", "content": "Refunds: 30 days from delivery."},
            {"role": "assistant", "content": "30 days from delivery."},
            {"role": "user", "content": "And for electronics?"},
        ],
        "response": "Electronics can be returned within 90 days.",
    }

    # Use input mapping with a lambda to render the conversation as a transcript
    input_mapping = {
        "input": lambda x: "\n".join(
            f"{m['role'].capitalize()}: {m['content']}" for m in x["messages"]
        ),
        "output": "response",
    }

    scores = hallucination_eval.evaluate(eval_input, input_mapping)
    ```

    입력 매핑 옵션에 대한 자세한 내용은 [입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 설정

LLM 클라이언트 설정 옵션은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

### 프롬프트 보기와 수정하기

최신 버전의 프롬프트 템플릿은 [GitHub](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/HALLUCINATION_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 볼 수 있습니다. 평가자는 다양한 맥락에서 잘 동작하도록 설계되었지만, 사용 사례에 더 구체적으로 맞도록 프롬프트를 수정할 것을 적극 권장합니다. 자유롭게 변형해 사용하세요.

=== "Python"

    ```python
    from phoenix.evals.metrics import HallucinationEvaluator
    from phoenix.evals import LLM, ClassificationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    evaluator = HallucinationEvaluator(llm=llm)

    # View the prompt template
    print(evaluator.prompt_template)

    # Create a custom evaluator based on the built-in template
    custom_evaluator = ClassificationEvaluator(
        name="hallucination",
        prompt_template=evaluator.prompt_template,  # Modify as needed
        llm=llm,
        choices={"hallucinated": 1.0, "grounded": 0.0},
        direction="minimize",
    )
    ```

## Phoenix와 함께 사용하기

### 트레이스 평가하기

Phoenix에 수집된 트레이스에서 평가를 실행하고 결과를 주석으로 기록합니다.

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)

### 실험 실행하기

Phoenix 실험에서 환각 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## API 레퍼런스

- **Python**: [HallucinationEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript**: [createHallucinationEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
