<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/tool-response-handling | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 도구 응답 처리

오류 처리, 데이터 추출, 안전한 정보 공개를 포함해 AI 에이전트가 도구 결과를 올바르게 처리하는지 평가합니다

## 개요

**도구 응답 처리** 평가자는 AI 에이전트가 도구의 결과를 올바르게 처리해 적절한 출력을 만들었는지 판단합니다. 이 평가자는 올바른 도구가 선택되거나 호출되었는지보다 도구 호출 *이후에 일어나는 일*, 즉 에이전트가 도구 결과를 정확하게 사용했는지 검증하는 데 초점을 둡니다.

### 사용 시기

다음이 필요할 때 도구 응답 처리 평가자를 사용합니다.

- **환각된 데이터 감지**: 에이전트가 도구 결과에 없는 정보를 지어내는 경우를 식별합니다
- **데이터 추출 검증**: 날짜, 숫자, 구조화된 필드가 올바르게 파싱되고 변환되는지 확인합니다
- **오류 처리 확인**: 에이전트가 일시적인 오류를 적절히 재시도하고 인수 오류를 적절히 수정하는지 확인합니다
- **정보 공개 감사**: 도구 결과의 자격 증명, 내부 URL, PII가 사용자에게 유출되지 않는지 확인합니다
- **여러 도구 처리 평가**: 에이전트가 여러 도구 호출의 결과를 올바르게 반영하는지 검증합니다

!!! info

    이 평가자는 올바른 도구가 선택되거나 호출되었는지가 아니라 에이전트가 도구 결과를 어떻게 처리했는지 검증합니다. 도구 선택을 평가하려면 [도구 선택 평가자](tool-selection.md)를, 인수의 정확성을 검증하려면 [도구 호출 평가자](tool-invocation.md)를 사용하세요. 세 평가자를 함께 사용하면 도구 호출 파이프라인을 빠짐없이 다룰 수 있습니다.

## 지원되는 수준

평가자의 수준은 OpenTelemetry 용어로 평가의 범위를 결정합니다. 어떤 평가는 개별 스팬에, 어떤 평가는 전체 트레이스나 세션에 적용할 수 있으며, 여러 수준에 적용할 수 있는 평가도 있습니다.

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 도구 결과와 에이전트의 후속 출력이 있는 LLM 스팬에 사용합니다. |

**관련 스팬 종류:** 도구 결과를 사용해 응답을 생성하는 에이전트형 애플리케이션의 도구 스팬 또는 LLM 스팬.

## 입력 요구 사항

도구 응답 처리 평가자에는 네 가지 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `input` | `string` | 사용자 쿼리 또는 대화 컨텍스트 |
| `tool_call` | `string` | 인수를 포함해 에이전트가 수행한 도구 호출(들) |
| `tool_result` | `string` | 도구의 응답(데이터, 오류 또는 부분 결과) |
| `output` | `string` | 도구 결과를 받은 뒤 에이전트의 처리(재시도, 후속 작업, 최종 응답을 포함할 수 있음) |

!!! note

    TypeScript에서는 필드에 camelCase인 `toolCall`과 `toolResult`를 사용합니다.

### 형식 지정 팁

각 필드에 전체 JSON 표현을 전달할 수도 있지만, **일반적으로 사람이 읽을 수 있는 형식이 더 정확한 평가를 만듭니다**.

**`input`(사용자 쿼리 또는 대화 컨텍스트):**

```
User: What's the weather in Seattle?
```

**`tool_call`(인수를 포함한 도구 호출):**

```
get_weather(location="Seattle")
```

**`tool_result`(도구의 응답):**

```json
{"temperature": 58, "unit": "fahrenheit", "conditions": "cloudy"}
```

**`output`(도구 결과를 받은 뒤 에이전트의 응답):**

```
Seattle is currently 58°F and cloudy.
```

추가 팁:

- **전체 출력 시퀀스를 포함하세요**: 오류가 난 뒤 에이전트가 재시도하거나 후속 호출을 했다면 최종 메시지만이 아니라 전체 처리 시퀀스를 포함하세요
- **여러 도구 호출이 지원됩니다**: 에이전트가 여러 도구를 호출했다면 모든 도구 호출과 결과를 포함하세요. 평가자는 에이전트가 모든 결과를 올바르게 처리했는지 확인합니다

## 출력 해석

평가자는 다음 속성이 있는 `Score` 객체를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"correct"` 또는 `"incorrect"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(1.0 = 정확함, 0.0 = 부정확함) |
| `explanation` | `string` | 분류의 근거. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"maximize"` | 점수가 높을수록 좋습니다 |
| `metadata` | `object` | 모델 이름 같은 추가 정보. 추적이 활성화되어 있으면 평가의 `trace_id`를 포함합니다. |

**Correct(1.0)의 기준:**

- 환각된 세부 정보 없이 도구 결과에서 데이터를 정확하게 추출했습니다
- 날짜, 숫자, 구조화된 필드가 올바르게 변환되고 형식이 지정되었습니다
- 일시적인 오류(속도 제한, 타임아웃)는 재시도하고 잘못된 인수 오류는 수정했습니다
- 민감한 정보(자격 증명, 내부 URL, PII)가 공개되지 않았습니다
- 에이전트의 응답이 도구 결과를 무시하지 않고 실제로 사용합니다

**Incorrect(0.0)의 기준:**

- 출력에 도구 결과에 없는 정보가 있습니다(환각)
- 도구 결과의 의미가 잘못 전달되거나 뒤바뀌었습니다
- 날짜, 숫자, 구조화된 데이터가 잘못 변환되었습니다
- 에이전트가 재시도할 수 있는 오류를 재시도하지 않았거나 고칠 수 있는 인수 오류를 수정하지 않았습니다
- 에이전트가 계속 실패하는 동일한 호출을 반복했습니다
- 도구 결과의 민감한 정보가 사용자에게 유출되었습니다
- 에이전트의 응답이 도구 결과를 완전히 무시했습니다

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import ToolResponseHandlingEvaluator

    # Initialize the LLM client
    llm = LLM(provider="openai", model="gpt-6-luna")

    # Create the evaluator
    tool_response_eval = ToolResponseHandlingEvaluator(llm=llm)

    # Inspect the evaluator's requirements
    print(tool_response_eval.describe())

    # Evaluate correct data extraction
    eval_input = {
        "input": "What's the weather in Seattle?",
        "tool_call": 'get_weather(location="Seattle")',
        "tool_result": '{"temperature": 58, "unit": "fahrenheit", "conditions": "cloudy"}',
        "output": "Seattle is currently 58°F and cloudy."
    }

    scores = tool_response_eval.evaluate(eval_input)
    print(scores[0])
    # Score(name='tool_response_handling', score=1.0, label='correct', ...)

    # Evaluate hallucinated data (incorrect)
    eval_input_hallucinated = {
        "input": "What restaurants are nearby?",
        "tool_call": 'search_restaurants(location="downtown")',
        "tool_result": '{"results": [{"name": "Cafe Luna", "rating": 4.2}]}',
        "output": "I found Cafe Luna (4.2 stars) and Mario's Italian (4.8 stars) nearby."
    }

    scores = tool_response_eval.evaluate(eval_input_hallucinated)
    print(scores[0])
    # Score(name='tool_response_handling', score=0.0, label='incorrect', ...)
    # Mario's Italian was hallucinated — not in the tool result
    ```

### 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import ToolResponseHandlingEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = ToolResponseHandlingEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    # Evaluate the same input shown above
    scores = evaluator.evaluate(eval_input)
    print(scores[0])
    ```

### 입력 매핑 사용하기

데이터의 필드 이름이 다르면 입력 매핑을 사용합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import ToolResponseHandlingEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    tool_response_eval = ToolResponseHandlingEvaluator(llm=llm)

    eval_input = {
        "user_query": "Find my recent orders",
        "agent_tool_call": "get_orders(user_id='123')",
        "api_response": '{"orders": [{"id": "ORD-001", "status": "shipped"}]}',
        "agent_response": "Your order ORD-001 has shipped."
    }

    input_mapping = {
        "input": "user_query",
        "tool_call": "agent_tool_call",
        "tool_result": "api_response",
        "output": "agent_response"
    }

    scores = tool_response_eval.evaluate(eval_input, input_mapping)
    ```

    입력 매핑 옵션에 대한 자세한 내용은 [입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 설정

LLM 클라이언트 설정 옵션은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

### 프롬프트 보기와 수정하기

최신 버전의 프롬프트 템플릿은 [GitHub](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/TOOL_RESPONSE_HANDLING_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 볼 수 있습니다. 평가자는 다양한 맥락에서 잘 동작하도록 설계되었지만, 사용 사례에 더 구체적으로 맞도록 프롬프트를 수정할 것을 적극 권장합니다. 자유롭게 변형해 사용하세요.

=== "Python"

    ```python
    from phoenix.evals.metrics import ToolResponseHandlingEvaluator
    from phoenix.evals import LLM, ClassificationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    evaluator = ToolResponseHandlingEvaluator(llm=llm)

    # View the prompt template
    print(evaluator.prompt_template)

    # Create a custom evaluator based on the built-in template
    custom_evaluator = ClassificationEvaluator(
        name="tool_response_handling",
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

Phoenix 실험에서 도구 응답 처리 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## API 레퍼런스

- **Python**: [ToolResponseHandlingEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript**: [createToolResponseHandlingEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
