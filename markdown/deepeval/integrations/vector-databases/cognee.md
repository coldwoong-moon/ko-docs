<!-- 원문: https://deepeval.com/integrations/vector-databases/cognee | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Cognee

## 빠른 요약

Cognee는 누구나 LLM 애플리케이션에 그래프 RAG를 쉽게 구현할 수 있게 하는 오픈 소스 프레임워크입니다. [웹사이트를 방문하면](https://www.cognee.ai/) 더 알아볼 수 있습니다.

!!! info "Info"
    Cognee를 사용하면 [`ContextualRelevancyMetric`](../../docs/metrics-contextual-relevancy.md), [`ContextualRecallMetric`](../../docs/metrics-contextual-recall.md), [`ContextualPrecisionMetric`](../../docs/metrics-contextual-precision.md) 점수가 오르는 것을 볼 수 있을 것입니다.

`retrieval_context`를 검색하기 위해 단순한 임베딩 검색과 재순위화에 의존하는 기존 벡터 데이터베이스와 달리, Cognee는 데이터에서 "의미 그래프"를 만들어 저장하므로 더 정확한 검색이 가능합니다.

## Cognee 설정하기

환경 변수에 LLM API 키를 추가하기만 하면 됩니다.

```bash
import os

os.environ["LLM_API_KEY"] = "YOUR_OPENAI_API_KEY"
```

Networkx를 사용한다면 Graphistry 계정을 만들어 결과를 시각화할 수도 있습니다.

```python
import cognee

cognee.config.set_graphistry_config({
    "username": "YOUR_USERNAME",
    "password": "YOUR_PASSWORD"
})
```

마지막으로 데이터를 Cognee에 수집하고 검색을 몇 번 실행하세요.

```python
from cognee.api.v1.search import SearchType

...
text = "Cognee is the Graph RAG Framework"
await cognee.add(text) # add a new piece of information
await cognee.cognify() # create a semantic graph using cognee

retrieval_context = await cognee.search(SearchType.INSIGHTS, query_text="What is Cognee?")
for context in retrieval_context:
    print(context)
```

## Cognee RAG 파이프라인 평가하기

Cognee로 구동되는 RAG 파이프라인의 단위 테스트는 `EvaluationDataset`을 정의하고 평가 시점에 `actual_output`과 `retrieval_context`를 생성하는 것만큼 간단합니다. 이전 예제를 바탕으로, 먼저 RAG를 테스트하는 데 필요한 모든 매개변수를 생성하세요.

```python
...

input = "What is Cognee?"
retrieval_context = await cognee.search(SearchType.INSIGHTS, query_text="What is Cognee?")

prompt = """
Answer the user question based on the supporting context

User Question:
{input}

Supporting Context:
{retrieval_context}
"""

actual_output = generate(prompt) # hypothetical function, replace with your own LLM
```

그런 다음 `evaluate()`를 실행하기만 하면 됩니다.

```python
from deepeval.metrics import (
    ContextualRecallMetric,
    ContextualPrecisionMetric,
    ContextualRelevancyMetric,
)
from deepeval.test_case import LLMTestCase
from deepeval import evaluate

...
test_case = LLMTestCase(
    input=input,
    actual_output=actual_output,
    retrieval_context=retrieval_context,
    expected_output="Cognee is the Graph RAG Framework.",
)
evaluate(
    [test_case],
    metrics=[
        ContextualRecallMetric(),
        ContextualPrecisionMetric(),
        ContextualRelevancyMetric(),
    ],
)
```

이게 전부입니다! 컨텍스트 지표 점수가 오른 것이 보이나요?
