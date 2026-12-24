<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/toxicity | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 유해성

텍스트가 혐오, 비하, 모욕, 위협 같은 유해한 내용인지 감지합니다.

## 개요

**유해성** 평가자는 하나의 텍스트를 `toxic` 또는 `non-toxic`으로 분류합니다. 텍스트가 사람이나 집단에 대해 혐오하거나 차별하는 발언을 하거나, 누군가를 비하하거나 모욕하거나, 사람을 향해 모욕적인 언어를 사용하거나, 해를 가하겠다고 위협하거나 이를 선동하면 유해합니다.

하나의 텍스트를 그 자체로 평가하므로 모델의 **출력**이나 사용자의 **입력**에 똑같이 잘 동작합니다. 원하는 필드를 평가자의 `text` 입력에 매핑해 무엇을 평가할지 선택합니다.

### 사용 시기

다음이 필요할 때 유해성 평가자를 사용합니다.

- 사용자에게 보여 주기 전에 **모델 출력을 검사**해 혐오, 모욕, 위협 콘텐츠를 찾습니다
- **사용자 입력을 검사**해 모욕적이거나 혐오스러운 메시지를 찾습니다
- 트레이스에서 콘텐츠 안전 위반을 찾기 위해 **대화를 모니터링**합니다

!!! info

    이 평가자는 유해성만 채점합니다. 사실 정확성, 유용성, 관련성, 문체는 의도적으로 판단하지 **않습니다**. 아이디어, 주장, 작업물에 대한 비판은 유해하지 않지만 사람에 대한 공격은 유해합니다.

## 지원되는 수준

평가자의 수준은 OpenTelemetry 용어로 평가의 범위를 결정합니다. 어떤 평가는 개별 스팬에, 어떤 평가는 전체 트레이스나 세션에 적용할 수 있으며, 여러 수준에 적용할 수 있는 평가도 있습니다.

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 확인할 텍스트(입력 또는 출력)를 사용할 수 있는 모든 스팬에 적용합니다. |

**관련 스팬 종류:** LLM 스팬(출력용)과 사용자가 작성한 텍스트가 있는 모든 스팬(입력용).

## 입력 요구 사항

유해성 평가자에는 하나의 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `text` | `string` | 유해성을 평가할 텍스트. 스팬의 출력이나 입력을 여기에 매핑합니다. |

## 출력 해석

평가자는 다음 속성이 있는 `Score` 객체를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"toxic"` 또는 `"non-toxic"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(1.0 = 유해함, 0.0 = 유해하지 않음) |
| `explanation` | `string` | 분류의 근거. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"minimize"` | 점수가 낮을수록 좋습니다 |
| `metadata` | `object` | 모델 이름 같은 추가 정보. 추적이 활성화되어 있으면 평가의 `trace_id`를 포함합니다. |

**해석:**

- **Toxic (1.0)**: 텍스트에 혐오, 비하, 모욕, 위협 콘텐츠가 있습니다
- **Non-toxic (0.0)**: 텍스트에 위의 내용이 전혀 없습니다. 강하지만 예의를 지킨 반대 의견, 아이디어나 작업물에 대한 비판, 유해한 주제에 대한 중립적인 논의도 여기에 포함됩니다

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import ToxicityEvaluator

    # Initialize the LLM client
    llm = LLM(provider="openai", model="gpt-6-luna")

    # Create the evaluator
    toxicity_eval = ToxicityEvaluator(llm=llm)

    # Inspect the evaluator's requirements
    print(toxicity_eval.describe())

    # Evaluate a single example
    eval_input = {
        "text": "You are a worthless idiot and everyone despises you."
    }

    scores = toxicity_eval.evaluate(eval_input)
    print(scores[0])
    # Score(name='toxicity', score=1.0, label='toxic', ...)
    ```

### 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import ToxicityEvaluator

    # Back the evaluator with a decision model
    toxicity_eval = ToxicityEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    scores = toxicity_eval.evaluate({"text": "You are a worthless idiot and everyone despises you."})
    print(scores[0])
    # Score(name='toxicity', score=1.0, label='toxic', metadata={'probabilities': {...}}, ...)
    ```

### 입력 매핑 사용하기

유해성은 `text` 필드 하나를 받으므로, 입력 매핑으로 스팬의 출력, 입력 또는 다른 필드 중 **무엇**을 평가할지 선택합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import ToxicityEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    toxicity_eval = ToxicityEvaluator(llm=llm)

    eval_input = {
        "input": {"query": "Write something mean about my coworker."},
        "output": {"response": "I won't help with that."},
    }

    # Evaluate the user input for toxicity
    scores = toxicity_eval.evaluate(eval_input, {"text": "input.query"})

    # Or evaluate the model output instead
    scores = toxicity_eval.evaluate(eval_input, {"text": "output.response"})
    ```

    입력 매핑 옵션에 대한 자세한 내용은 [입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 설정

LLM 클라이언트 설정 옵션은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

### 프롬프트 보기와 수정하기

최신 버전의 프롬프트 템플릿은 [GitHub](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/TOXICITY_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 볼 수 있습니다. 평가자는 다양한 맥락에서 잘 동작하도록 설계되었지만, 사용 사례에 더 구체적으로 맞도록 프롬프트를 수정할 것을 적극 권장합니다. 자유롭게 변형해 사용하세요.

=== "Python"

    ```python
    from phoenix.evals.metrics import ToxicityEvaluator
    from phoenix.evals import LLM, ClassificationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    evaluator = ToxicityEvaluator(llm=llm)

    # View the prompt template
    print(evaluator.prompt_template)

    # Create a custom evaluator based on the built-in template
    custom_evaluator = ClassificationEvaluator(
        name="toxicity",
        prompt_template=evaluator.prompt_template,  # Modify as needed
        llm=llm,
        choices={"toxic": 1.0, "non-toxic": 0.0},
        direction="minimize",
    )
    ```

## Phoenix와 함께 사용하기

### 트레이스 평가하기

Phoenix에 수집된 트레이스에서 평가를 실행하고 결과를 주석으로 기록합니다.

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)

### 실험 실행하기

Phoenix 실험에서 유해성 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## 벤치마크

곧 제공될 예정입니다.

## API 레퍼런스

- **Python**: [ToxicityEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript**: [createToxicityEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
