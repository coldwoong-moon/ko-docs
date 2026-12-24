<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/context_precision/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨텍스트 정밀도(Context Precision)

컨텍스트 정밀도는 주어진 쿼리에 대해 검색된 컨텍스트에서 관련 있는 청크를 관련 없는 청크보다 높은 순위에 두는 검색기의 능력을 평가하는 지표입니다. 구체적으로는 검색된 컨텍스트의 관련 청크가 순위의 상단에 얼마나 배치되어 있는지 평가합니다.

컨텍스트의 각 청크에 대한 precision@k의 평균으로 계산합니다. Precision@k는 순위 k까지의 전체 청크 수에 대한 순위 k까지의 관련 청크 수의 비율입니다.

$$
\text{Context Precision@K} = \frac{\sum_{k=1}^{K} \left( \text{Precision@k} \times v_k \right)}{\text{Total number of relevant items in the top } K \text{ results}}
$$

$$
\text{Precision@k} = {\text{true positives@k} \over  (\text{true positives@k} + \text{false positives@k})}
$$

여기서 $K$는 `retrieved_contexts`의 전체 청크 수이고, $v_k \in \{0, 1\}$은 순위 $k$에서의 관련성 지시자입니다.

## 예제

### 컨텍스트 정밀도

`ContextPrecision` 지표는 각 컨텍스트를 참조 답변과 비교해 검색된 컨텍스트가 질문에 답하는 데 유용한지 평가합니다. 참조 답변이 있을 때 사용하세요.

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import ContextPrecision

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = ContextPrecision(llm=llm)

# Evaluate
result = await scorer.ascore(
    user_input="Where is the Eiffel Tower located?",
    reference="The Eiffel Tower is located in Paris.",
    retrieved_contexts=[
        "The Eiffel Tower is located in Paris.",
        "The Brandenburg Gate is located in Berlin.",
    ],
)
print(f"Context Precision Score: {result.value}")
```

출력:
```
Context Precision Score: 0.9999999999
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        user_input="Where is the Eiffel Tower located?",
        reference="The Eiffel Tower is located in Paris.",
        retrieved_contexts=[...],
    )
    ```

### 컨텍스트 활용도(Context Utilization)

`ContextUtilization` 지표는 각 컨텍스트를 생성된 응답과 비교해 검색된 컨텍스트가 유용한지 평가합니다. 참조 답변은 없지만 생성된 응답이 있을 때 사용하세요.

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import ContextUtilization

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = ContextUtilization(llm=llm)

# Evaluate
result = await scorer.ascore(
    user_input="Where is the Eiffel Tower located?",
    response="The Eiffel Tower is located in Paris.",
    retrieved_contexts=[
        "The Eiffel Tower is located in Paris.",
        "The Brandenburg Gate is located in Berlin.",
    ],
)
print(f"Context Utilization Score: {result.value}")
```

출력:
```
Context Utilization Score: 0.9999999999
```

배열의 두 번째 위치에 관련 없는 청크가 있더라도 컨텍스트 정밀도는 그대로입니다. 그러나 관련 없는 이 청크가 첫 번째 위치에 놓이면 컨텍스트 정밀도가 낮아집니다.

```python
result = await scorer.ascore(
    user_input="Where is the Eiffel Tower located?",
    response="The Eiffel Tower is located in Paris.",
    retrieved_contexts=[
        "The Brandenburg Gate is located in Berlin.",
        "The Eiffel Tower is located in Paris.",
    ],
)
print(f"Context Utilization Score: {result.value}")
```

출력:
```
Context Utilization Score: 0.49999999995
```

## 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

### SingleTurnSample을 사용하는 예제

```python
from ragas import SingleTurnSample
from ragas.metrics import LLMContextPrecisionWithoutReference

context_precision = LLMContextPrecisionWithoutReference(llm=evaluator_llm)

sample = SingleTurnSample(
    user_input="Where is the Eiffel Tower located?",
    response="The Eiffel Tower is located in Paris.",
    retrieved_contexts=["The Eiffel Tower is located in Paris."],
)

await context_precision.single_turn_ascore(sample)
```

출력:
```
0.9999999999
```

### 참조 없는 컨텍스트 정밀도

`LLMContextPrecisionWithoutReference` 지표는 참조 답변이 없어도 사용할 수 있습니다. 검색된 컨텍스트가 관련 있는지 추정하기 위해, 이 방법은 LLM을 사용해 `retrieved_contexts`의 각 청크를 `response`와 비교합니다.

#### 예제

```python
from ragas import SingleTurnSample
from ragas.metrics import LLMContextPrecisionWithoutReference

context_precision = LLMContextPrecisionWithoutReference(llm=evaluator_llm)

sample = SingleTurnSample(
    user_input="Where is the Eiffel Tower located?",
    response="The Eiffel Tower is located in Paris.",
    retrieved_contexts=["The Eiffel Tower is located in Paris."],
)

await context_precision.single_turn_ascore(sample)
```

출력:
```
0.9999999999
```

### 참조가 있는 컨텍스트 정밀도

`LLMContextPrecisionWithReference` 지표는 `user_input`에 연결된 검색된 컨텍스트와 참조 응답이 모두 있을 때 사용할 수 있습니다. 검색된 컨텍스트가 관련 있는지 추정하기 위해, 이 방법은 LLM을 사용해 `retrieved_contexts`의 각 청크를 `reference`와 비교합니다.

#### 예제

```python
from ragas import SingleTurnSample
from ragas.metrics import LLMContextPrecisionWithReference

context_precision = LLMContextPrecisionWithReference(llm=evaluator_llm)

sample = SingleTurnSample(
    user_input="Where is the Eiffel Tower located?",
    reference="The Eiffel Tower is located in Paris.",
    retrieved_contexts=["The Eiffel Tower is located in Paris."],
)

await context_precision.single_turn_ascore(sample)
```

출력:
```
0.9999999999
```

## 비LLM 기반 컨텍스트 정밀도

이 지표는 비LLM 기반 방법(예: [레벤슈타인 거리 측정](https://en.wikipedia.org/wiki/Levenshtein_distance))을 사용해 검색된 컨텍스트가 관련 있는지 판단합니다.

### 참조 컨텍스트가 있는 컨텍스트 정밀도

`NonLLMContextPrecisionWithReference` 지표는 `user_input`에 대해 검색된 컨텍스트와 참조 컨텍스트가 모두 있는 상황을 위해 설계되었습니다. 검색된 컨텍스트가 관련 있는지 판단하기 위해, 이 방법은 비LLM 기반 유사도 척도로 `retrieved_contexts`의 각 검색된 컨텍스트 또는 청크를 `reference_contexts`의 모든 컨텍스트와 비교합니다.

이 지표를 사용하려면 rapidfuzz 패키지를 설치해야 합니다: `pip install rapidfuzz`.

#### 예제

```python
from ragas import SingleTurnSample
from ragas.metrics import NonLLMContextPrecisionWithReference

context_precision = NonLLMContextPrecisionWithReference()

sample = SingleTurnSample(
    retrieved_contexts=["The Eiffel Tower is located in Paris."],
    reference_contexts=[
        "Paris is the capital of France.",
        "The Eiffel Tower is one of the most famous landmarks in Paris.",
    ],
)

await context_precision.single_turn_ascore(sample)
```

출력:
```
0.9999999999
```

## ID 기반 컨텍스트 정밀도

IDBasedContextPrecision은 검색된 컨텍스트의 ID를 참조 컨텍스트 ID와 비교해 정밀도를 측정하는 직접적이고 효율적인 방법을 제공합니다. 이 지표는 문서에 고유 ID 체계가 있고 실제 내용을 비교하지 않고 검색 성능을 평가하려는 경우에 특히 유용합니다.

이 지표는 retrieved_context_ids와 reference_context_ids를 사용해 정밀도를 계산하며, 값의 범위는 0에서 1 사이입니다. 값이 높을수록 성능이 좋습니다. 문자열 ID와 정수 ID 모두에서 동작합니다.

ID 기반 컨텍스트 정밀도를 계산하는 공식은 다음과 같습니다.

$$ \text{ID-Based Context Precision} = \frac{\text{Number of retrieved context IDs found in reference context IDs}}{\text{Total number of retrieved context IDs}} $$

### 예제

```python
from ragas import SingleTurnSample
from ragas.metrics import IDBasedContextPrecision

sample = SingleTurnSample(
    retrieved_context_ids=["doc_1", "doc_2", "doc_3", "doc_4"],
    reference_context_ids=["doc_1", "doc_4", "doc_5", "doc_6"],
)

id_precision = IDBasedContextPrecision()
await id_precision.single_turn_ascore(sample)
```

출력:
```
0.5
```

이 예제에서는 검색된 컨텍스트 ID 4개 중 2개("doc_1"과 "doc_4")만 참조 컨텍스트 ID에서 발견되므로 정밀도 점수는 0.5, 즉 50%입니다.
