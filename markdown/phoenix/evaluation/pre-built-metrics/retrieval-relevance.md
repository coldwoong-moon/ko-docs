<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/retrieval-relevance | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 검색 관련성

외부에서 검색된 정보가 해당 요청과 관련이 있는지 평가합니다.

## 개요

**검색 관련성** 평가자는 한 단계에서 검색된 외부 정보가 해당 요청과 관련이 있는지 판단합니다. **출처에 구애받지 않습니다**. 검색된 정보는 벡터 데이터베이스/시맨틱 검색, 도구나 함수 호출, MCP 서버, 웹 검색, 데이터베이스 쿼리에서 올 수 있습니다. 검색 단계마다 검색된 정보 전체를 요청에 비추어 종합적으로 채점합니다.

### 사용 시기

다음이 필요할 때 검색 관련성 평가자를 사용합니다.

- **RAG 품질 진단** - 검색된 문서가 실제로 사용자의 질문과 관계가 있는지 확인합니다
- **도구 및 MCP 기반 검색 평가** - 도구 호출, MCP 쿼리, 웹 검색이 성공했는지만이 아니라 요청과 관련된 정보를 반환했는지 판단합니다
- **검색 전략 비교** - 서로 다른 파이프라인에서 검색기, 재순위 지정기, 에이전트가 찾아낸 내용의 관련성을 측정합니다

!!! info

    이 평가자는 **요청에 비추어 검색된 정보**를 판단하며, 최종 답변과는 무관합니다. 답변이 컨텍스트에 근거하는지 판단하려면 [충실도 평가자](faithfulness.md)를 사용하세요.

## 지원되는 수준

평가자의 수준은 OpenTelemetry 용어로 평가의 범위를 결정합니다. 어떤 평가는 개별 스팬에, 어떤 평가는 전체 트레이스나 세션에 적용할 수 있으며, 여러 수준에 적용할 수 있는 평가도 있습니다.

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 검색을 수행한 스팬에 적용합니다. 요청을 `input`으로, 검색된 정보를 `context`로 제공하세요. |

**관련 스팬 종류:** `RETRIEVER`와 `RERANKER` 스팬, 정보를 반환하는 `TOOL` 스팬(지식 베이스, 웹 검색, MCP, SQL), 스스로 정보를 검색한 `LLM` 스팬(예: 결과가 메시지 콘텐츠에 포함되는 서버 측/네이티브 웹 검색). 부수 효과가 있는 작업 도구(예: `send_email`)와 순수한 LLM 턴은 검색 단계가 아니므로 채점하지 않아야 합니다.

## 입력 요구 사항

검색 관련성 평가자에는 두 가지 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `input` | `string` | 검색이 처리하던 요청 |
| `context` | `string` | 해당 단계에서 검색된 외부 정보. 반환된 모든 항목을 이어 붙입니다 |

### 형식 지정 팁

가장 좋은 결과를 얻으려면 다음을 따르세요.

- **사용자의 요청을 `input`으로 사용하세요.** 도구 및 SQL 단계에서는 재구성된 도구 인수나 생성된 SQL 쿼리보다 사용자의 요청(예: 트레이스 루트의 `input.value`)을 사용하는 것이 좋습니다.
- **검색된 여러 항목은** 명확한 구분자로 하나의 `context` 문자열로 **이어 붙이세요**(아래 [입력 매핑](#using-input-mapping) 참고).

    ```
    Our return policy allows returns within 30 days of purchase.

    Refunds are processed within 5 business days.
    ```

- 가능하면 원시 JSON 대신 **사람이 읽을 수 있는 문자열을 사용하세요**.

## 출력 해석

평가자는 다음 속성이 있는 `Score` 객체를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"relevant"` 또는 `"irrelevant"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(1.0 = 관련 있음, 0.0 = 관련 없음) |
| `explanation` | `string` | 분류의 근거. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"maximize"` | 점수가 높을수록 좋습니다 |
| `metadata` | `object` | 모델 이름 같은 추가 정보. 추적이 활성화되어 있으면 평가의 `trace_id`를 포함합니다. |

**해석:**

- **Relevant (1.0)**: 검색된 정보에 요청을 다루는 데 실질적으로 도움이 되는 내용이 있습니다. 검색된 정보의 의미 있는 일부라도 도움이 되면, 결과가 부분적이거나 관련 없는 자료와 섞여 있더라도 그 단계는 관련이 있습니다.
- **Irrelevant (0.0)**: 검색된 정보가 요청을 다루는 데 도움이 되지 않습니다. 주제에서 벗어났거나, 다른 대상이나 기간에 관한 것이거나, 간접적으로만 관련되거나, 비어 있거나, 오류입니다.

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import RetrievalRelevanceEvaluator

    # Initialize the LLM client
    llm = LLM(provider="openai", model="gpt-6-luna")

    # Create the evaluator
    relevance_eval = RetrievalRelevanceEvaluator(llm=llm)

    # Inspect the evaluator's requirements
    print(relevance_eval.describe())

    # Evaluate a single example
    eval_input = {
        "input": "What is the capital of France?",
        "context": "Paris is the capital and largest city of France."
    }

    scores = relevance_eval.evaluate(eval_input)
    print(scores[0])
    # Score(name='retrieval_relevance', score=1.0, label='relevant', ...)
    ```

### 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import RetrievalRelevanceEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = RetrievalRelevanceEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    # Evaluate the same input shown above
    scores = evaluator.evaluate(eval_input)
    print(scores[0])
    ```

### 입력 매핑 사용하기

데이터의 필드 이름이 다르거나 변환이 필요하면 입력 매핑을 사용합니다. 검색된 여러 항목을 하나의 컨텍스트 문자열로 결합할 때 특히 유용합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import RetrievalRelevanceEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    relevance_eval = RetrievalRelevanceEvaluator(llm=llm)

    # Example with a query and multiple retrieved documents
    eval_input = {
        "query": "What is the return policy?",
        "retrieved": {
            "documents": [
                "Our return policy allows returns within 30 days.",
                "Refunds are processed within 5 business days."
            ]
        }
    }

    # Use input mapping with a lambda to concatenate documents
    input_mapping = {
        "input": "query",
        "context": lambda x: "\n\n".join(x["retrieved"]["documents"])
    }

    scores = relevance_eval.evaluate(eval_input, input_mapping)
    ```

    입력 매핑 옵션에 대한 자세한 내용은 [입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 설정

LLM 클라이언트 설정 옵션은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

### 프롬프트 보기와 수정하기

최신 버전의 프롬프트 템플릿은 [GitHub](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/RETRIEVAL_RELEVANCE_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 볼 수 있습니다. 평가자는 다양한 맥락에서 잘 동작하도록 설계되었지만, 사용 사례에 더 구체적으로 맞도록 프롬프트를 수정할 것을 적극 권장합니다. 자유롭게 변형해 사용하세요.

=== "Python"

    ```python
    from phoenix.evals.metrics import RetrievalRelevanceEvaluator
    from phoenix.evals import LLM, ClassificationEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    evaluator = RetrievalRelevanceEvaluator(llm=llm)

    # View the prompt template
    print(evaluator.prompt_template)

    # Create a custom evaluator based on the built-in template
    custom_evaluator = ClassificationEvaluator(
        name="retrieval_relevance",
        prompt_template=evaluator.prompt_template,  # Modify as needed
        llm=llm,
        choices={"relevant": 1.0, "irrelevant": 0.0},
        direction="maximize",
    )
    ```

## Phoenix와 함께 사용하기

### 트레이스 평가하기

Phoenix에 수집된 트레이스에서 평가를 실행하고 결과를 주석으로 기록합니다.

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)

### 실험 실행하기

Phoenix 실험에서 검색 관련성 평가자를 사용합니다.

- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## API 레퍼런스

- **Python**: [RetrievalRelevanceEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript**: [createRetrievalRelevanceEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
