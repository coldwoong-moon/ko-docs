<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/context_recall/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨텍스트 재현율(Context Recall)

컨텍스트 재현율은 관련 문서(또는 정보 조각) 중 몇 개를 성공적으로 검색했는지 측정합니다. 중요한 결과를 놓치지 않는 데 초점을 맞춥니다. 재현율이 높을수록 누락된 관련 문서가 적습니다. 간단히 말해 재현율은 중요한 것을 놓치지 않는 것에 관한 지표입니다.

놓치지 않는 것에 관한 지표이므로, 컨텍스트 재현율을 계산하려면 항상 비교할 참조가 필요합니다. LLM 기반 컨텍스트 재현율 지표는 `reference_contexts`를 대신해 `reference`를 사용합니다. 참조 컨텍스트에 주석을 다는 데는 시간이 매우 많이 들 수 있으므로 이 방식이 더 사용하기 쉽습니다. `reference`에서 컨텍스트 재현율을 추정하기 위해, 참조를 주장(claim)들로 나누고 각 주장을 분석해 검색된 컨텍스트에 근거할 수 있는지 판단합니다. 이상적인 상황에서는 참조 답변의 모든 주장이 검색된 컨텍스트에 근거할 수 있어야 합니다.

컨텍스트 재현율을 계산하는 공식은 다음과 같습니다.

$$
\text{Context Recall} = \frac{\text{Number of claims in the reference supported by the retrieved context}}{\text{Total number of claims in the reference}}
$$

## 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import ContextRecall

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = ContextRecall(llm=llm)

# Evaluate
result = await scorer.ascore(
    user_input="Where is the Eiffel Tower located?",
    retrieved_contexts=["Paris is the capital of France."],
    reference="The Eiffel Tower is located in Paris.",
)
print(f"Context Recall Score: {result.value}")
```

출력:

```
Context Recall Score: 1.0
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        user_input="Where is the Eiffel Tower located?",
        retrieved_contexts=["Paris is the capital of France."],
        reference="The Eiffel Tower is located in Paris.",
    )
    ```

## LLM 기반 컨텍스트 재현율(레거시 API)

!!! warning "레거시 API"
    다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다. 이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다.

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import LLMContextRecall

sample = SingleTurnSample(
    user_input="Where is the Eiffel Tower located?",
    response="The Eiffel Tower is located in Paris.",
    reference="The Eiffel Tower is located in Paris.",
    retrieved_contexts=["Paris is the capital of France."],
)

context_recall = LLMContextRecall(llm=evaluator_llm)
await context_recall.single_turn_ascore(sample)
```

출력:
```
1.0
```

## 비LLM 기반 컨텍스트 재현율

`NonLLMContextRecall` 지표는 `retrieved_contexts`와 `reference_contexts`를 사용해 계산하며, 값의 범위는 0에서 1 사이이고 값이 높을수록 성능이 좋습니다. 이 지표는 비LLM 문자열 비교 지표를 사용해 검색된 컨텍스트가 관련 있는지 식별합니다. 검색된 컨텍스트가 관련 있는지 식별하는 거리 척도로 어떤 비LLM 기반 지표든 사용할 수 있습니다.

컨텍스트 재현율을 계산하는 공식은 다음과 같습니다.

$$
\text{context recall} = {|\text{Number of relevant contexts retrieved}| \over |\text{Total number of reference contexts}|}
$$

### 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import NonLLMContextRecall

sample = SingleTurnSample(
    retrieved_contexts=["Paris is the capital of France."],
    reference_contexts=[
        "Paris is the capital of France.",
        "The Eiffel Tower is one of the most famous landmarks in Paris.",
    ],
)

context_recall = NonLLMContextRecall()
await context_recall.single_turn_ascore(sample)
```
출력
```
0.5
```

## ID 기반 컨텍스트 재현율

ID 기반 컨텍스트 재현율
IDBasedContextRecall은 검색된 컨텍스트의 ID를 참조 컨텍스트 ID와 비교해 재현율을 측정하는 직접적이고 효율적인 방법을 제공합니다. 이 지표는 문서에 고유 ID 체계가 있고 실제 내용을 비교하지 않고 검색 성능을 평가하려는 경우에 특히 유용합니다.

이 지표는 retrieved_context_ids와 reference_context_ids를 사용해 재현율을 계산하며, 값의 범위는 0에서 1 사이입니다. 값이 높을수록 성능이 좋습니다. 문자열 ID와 정수 ID 모두에서 동작합니다.

ID 기반 컨텍스트 재현율을 계산하는 공식은 다음과 같습니다.

$$ \text{ID-Based Context Recall} = \frac{\text{Number of reference context IDs found in retrieved context IDs}}{\text{Total number of reference context IDs}} $$

### 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import IDBasedContextRecall

sample = SingleTurnSample(
    retrieved_context_ids=["doc_1", "doc_2", "doc_3"],
    reference_context_ids=["doc_1", "doc_4", "doc_5", "doc_6"],
)

id_recall = IDBasedContextRecall()
await id_recall.single_turn_ascore(sample)
```

출력
```
0.25
```
