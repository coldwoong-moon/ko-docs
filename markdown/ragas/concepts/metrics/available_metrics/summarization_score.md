<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/summarization_score/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 작업 지표

## 요약 점수(Summarization Score)

**요약 점수** 지표는 요약(`response`)이 `reference_contexts`의 중요한 정보를 얼마나 잘 담고 있는지 측정합니다. 이 지표의 바탕에 있는 직관은 좋은 요약이라면 컨텍스트에 있는 중요한 정보를 모두 담고 있어야 한다는 것입니다.

먼저 컨텍스트에서 중요한 핵심 구절의 집합을 추출합니다. 그런 다음 이 핵심 구절을 사용해 질문의 집합을 생성합니다. 컨텍스트에 대해서는 이 질문들의 답이 항상 `yes(1)`입니다. 이어서 이 질문들을 요약에 던지고, 전체 질문 수에 대한 올바르게 답한 질문 수의 비율로 요약 점수를 계산합니다.

`1`과 `0`의 목록인 답변을 사용해 질의응답 점수를 계산합니다. 질의응답 점수는 전체 질문 수에 대한 올바르게 답한 질문(답 = `1`) 수의 비율로 계산합니다.

$$
\text{QA score} = \frac{|\text{correctly answered questions}|}{|\text{total questions}|}
$$

간결성 점수를 제공해 더 긴 요약에 불이익을 주는 옵션도 있습니다. 이 옵션을 활성화하면 최종 점수는 요약 점수와 간결성 점수의 가중 평균으로 계산됩니다. 단순히 텍스트를 그대로 복사한 요약은 당연히 모든 질문에 올바르게 답하게 되므로, 간결성 점수는 이런 요약이 높은 점수를 받지 않도록 합니다.

$$
\text{conciseness score} = 1 - \frac{\min(\text{length of summary}, \text{length of context})}{\text{length of context} + \text{1e-10}}
$$

점수의 가중치를 제어하기 위한 계수 `coeff`(기본값 0.5)도 제공합니다.

최종 요약 점수는 다음과 같이 계산합니다.

$$
\text{Summarization Score} = \text{QA score}*\text{(1-coeff)} + \\
\text{conciseness score}*\text{coeff}
$$

### 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import SummaryScore

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = SummaryScore(llm=llm)

# Evaluate
result = await scorer.ascore(
    reference_contexts=[
        "A company is launching a new product, a smartphone app designed to help users track their fitness goals. The app allows users to set daily exercise targets, log their meals, and track their water intake. It also provides personalized workout recommendations and sends motivational reminders throughout the day."
    ],
    response="A company is launching a fitness tracking app that helps users set exercise goals, log meals, and track water intake, with personalized workout suggestions and motivational reminders.",
)
print(f"Summary Score: {result.value}")
```

출력:

```
Summary Score: 0.6423387096775146
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(reference_contexts=[...], response="...")
    ```


## 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import SummarizationScore


sample = SingleTurnSample(
    response="A company is launching a fitness tracking app that helps users set exercise goals, log meals, and track water intake, with personalized workout suggestions and motivational reminders.",
    reference_contexts=[
        "A company is launching a new product, a smartphone app designed to help users track their fitness goals. The app allows users to set daily exercise targets, log their meals, and track their water intake. It also provides personalized workout recommendations and sends motivational reminders throughout the day."
    ],
)

scorer = SummarizationScore(llm=evaluator_llm)
await scorer.single_turn_ascore(sample)
```

출력:

```
0.6423387096775146
```
