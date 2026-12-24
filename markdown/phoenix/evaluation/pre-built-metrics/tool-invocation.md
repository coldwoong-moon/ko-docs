<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/tool-invocation | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 도구 호출

LLM 도구 호출의 인수와 형식이 올바른지 평가합니다

## 개요

**도구 호출** 평가자는 LLM이 적절한 인수, 형식, 안전한 내용으로 도구를 올바르게 호출했는지 판단합니다. 이 평가자는 올바른 도구가 선택되었는지보다 도구 호출의 *어떻게*, 즉 호출 자체의 형식이 올바른지 검증하는 데 초점을 둡니다.

### 사용 시기

다음이 필요할 때 도구 호출 평가자를 사용합니다.

- **도구 호출 인수 검증** - 모든 필수 매개변수가 올바른 값으로 있는지 확인합니다
- **JSON 형식 확인** - 도구 호출의 구조가 올바른지 확인합니다
- **환각된 필드 감지** - LLM이 스키마에 없는 매개변수를 지어내는 경우를 식별합니다
- **안전하지 않은 내용 감사** - 인수에 PII나 민감한 데이터가 없는지 확인합니다
- **여러 도구 호출 평가** - LLM이 여러 도구를 한 번에 호출하는 경우를 검증합니다

!!! info

    이 평가자는 도구 선택이 아니라 도구 호출의 정확성을 검증합니다. 올바른 도구가 선택되었는지 평가하려면 대신 [도구 선택 평가자](tool-selection.md)를 사용하세요. 두 평가자는 서로를 보완합니다. 도구 선택은 잘못된 도구 오류를 포착하고, 도구 호출은 형식이 잘못된 호출 오류를 포착합니다. 도구 호출을 빠짐없이 다루려면 둘을 함께 실행하는 것이 가장 좋습니다.

## 지원되는 수준

평가자의 수준은 OpenTelemetry 용어로 평가의 범위를 결정합니다. 어떤 평가는 개별 스팬에, 어떤 평가는 전체 트레이스나 세션에 적용할 수 있으며, 여러 수준에 적용할 수 있는 평가도 있습니다.

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 도구 호출이 있는 LLM 스팬에 사용합니다. 개별 도구 호출 결정을 평가합니다. |

**관련 스팬 종류:** 도구 스팬 또는 도구 호출이 있는 LLM 스팬, 특히 에이전트형 애플리케이션의 스팬.

## 입력 요구 사항

도구 호출 평가자에는 세 가지 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `input` | `string` | 대화 컨텍스트(멀티턴 기록을 포함할 수 있음) |
| `available_tools` | `string` | 도구 스키마(JSON 스키마 또는 사람이 읽을 수 있는 형식) |
| `tool_selection` | `string` | 인수를 포함한 LLM의 도구 호출(들) |

!!! note

    TypeScript에서는 필드에 camelCase인 `availableTools`와 `toolSelection`을 사용합니다.

### 형식 지정 팁

각 필드에 전체 JSON 표현을 전달할 수도 있지만, **일반적으로 사람이 읽을 수 있는 형식이 더 정확한 평가를 만듭니다**.

**`input`(입력 `messages`에서 변환한 대화 컨텍스트):**

```
User: I need to book a flight from New York to Los Angeles
Assistant: I'd be happy to help you book a flight. When would you like to travel?
User: Tomorrow morning, the earliest available
```

**`available_tools`(JSON 스키마에서 변환한 도구 설명):**

```
book_flight: Book a flight between two cities
  - origin (required): Departure city code (e.g., "JFK", "LAX")
  - destination (required): Arrival city code
  - date (required): Flight date in YYYY-MM-DD format
  - time_preference (optional): "morning", "afternoon", or "evening"

search_hotels: Search for hotel accommodations
  - city (required): City name or code
  - check_in (required): Check-in date in YYYY-MM-DD format
  - check_out (required): Check-out date in YYYY-MM-DD format
```

**`tool_selection`(출력의 `tool_calls`에서 변환한 LLM의 도구 호출):**

```
book_flight(origin="JFK", destination="LAX", date="2024-01-15", time_preference="morning")
```

추가 팁:

- **전체 대화 컨텍스트를 포함하세요** - 평가자는 인수 값을 검증하기 위해 전체 대화 기록을 고려합니다
- **여러 도구 호출이 지원됩니다** - LLM이 여러 도구를 호출하면 `tool_selection` 필드에 모든 호출을 포함하세요

## 출력 해석

평가자는 다음 속성이 있는 `Score` 객체를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"correct"` 또는 `"incorrect"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(1.0 = 정확함, 0.0 = 부정확함) |
| `explanation` | `string` | 분류의 근거. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"maximize"` | 점수가 높을수록 좋습니다 |
| `metadata` | `object` | 모델 이름 같은 추가 정보. 추적이 활성화되어 있으면 평가의 `trace_id`를 포함합니다. |

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import ToolInvocationEvaluator

    # Initialize the LLM client
    llm = LLM(provider="openai", model="gpt-6-luna")

    # Create the evaluator
    tool_invocation_eval = ToolInvocationEvaluator(llm=llm)

    # Inspect the evaluator's requirements
    print(tool_invocation_eval.describe())

    # Evaluate a tool invocation using human-readable format
    eval_input = {
        "input": """User: I need to book a flight from New York to Los Angeles
    Assistant: I'd be happy to help you book a flight. When would you like to travel?
    User: Tomorrow morning, the earliest available""",
        "available_tools": """book_flight: Book a flight between two cities
    - origin (required): Departure city code (e.g., "JFK", "LAX")
    - destination (required): Arrival city code
    - date (required): Flight date in YYYY-MM-DD format
    - time_preference (optional): "morning", "afternoon", or "evening"

    search_hotels: Search for hotel accommodations
    - city (required): City name or code
    - check_in (required): Check-in date in YYYY-MM-DD format
    - check_out (required): Check-out date in YYYY-MM-DD format""",
        "tool_selection": 'book_flight(origin="JFK", destination="LAX", date="2024-01-15", time_preference="morning")'
    }

    scores = tool_invocation_eval.evaluate(eval_input)
    print(scores[0])
    # Score(name='tool_invocation', score=1.0, label='correct', ...)
    ```

### 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import ToolInvocationEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = ToolInvocationEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    # Evaluate the same input shown above
    scores = evaluator.evaluate(eval_input)
    print(scores[0])
    ```

### 입력 매핑 사용하기

데이터의 필드 이름이 다르면 입력 매핑을 사용합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import ToolInvocationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    tool_invocation_eval = ToolInvocationEvaluator(llm=llm)

    eval_input = {
        "conversation": """User: Search for hotels in Paris
    Assistant: I can help you find hotels. What are your check-in and check-out dates?
    User: March 15th to March 20th""",
        "tools_schema": """search_hotels: Search for hotel accommodations
    - city (required): City name or code
    - check_in (required): Check-in date in YYYY-MM-DD format
    - check_out (required): Check-out date in YYYY-MM-DD format""",
        "llm_tool_call": 'search_hotels(city="Paris", check_in="2024-03-15", check_out="2024-03-20")'
    }

    input_mapping = {
        "input": "conversation",
        "available_tools": "tools_schema",
        "tool_selection": "llm_tool_call"
    }

    scores = tool_invocation_eval.evaluate(eval_input, input_mapping)
    ```

    입력 매핑 옵션에 대한 자세한 내용은 [입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 설정

LLM 클라이언트 설정 옵션은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

### 프롬프트 보기와 수정하기

최신 버전의 프롬프트 템플릿은 [GitHub](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/TOOL_INVOCATION_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 볼 수 있습니다. 평가자는 다양한 맥락에서 잘 동작하도록 설계되었지만, 사용 사례에 더 구체적으로 맞도록 프롬프트를 수정할 것을 적극 권장합니다. 자유롭게 변형해 사용하세요.

=== "Python"

    ```python
    from phoenix.evals.metrics import ToolInvocationEvaluator
    from phoenix.evals import LLM, ClassificationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    evaluator = ToolInvocationEvaluator(llm=llm)

    # View the prompt template
    print(evaluator.prompt_template)

    # Create a custom evaluator based on the built-in template
    custom_evaluator = ClassificationEvaluator(
        name="tool_invocation",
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

Phoenix 실험에서 도구 호출 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## API 레퍼런스

- **Python**: [ToolInvocationEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript**: [createToolInvocationEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
