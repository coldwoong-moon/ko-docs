<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/answer_relevance/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

## 답변 관련성(Answer Relevancy)

**답변 관련성** 지표는 응답이 사용자 입력과 얼마나 관련 있는지 측정합니다. 범위는 0에서 1 사이이며, 점수가 높을수록 사용자 입력과 더 잘 맞습니다.

원래 질문을 직접적이고 적절하게 다루는 답변을 관련 있는 답변으로 봅니다. 이 지표는 사실 정확성을 평가하지 않고, 답변이 질문의 의도와 얼마나 잘 맞는지에 초점을 맞춥니다. 불완전하거나 불필요한 세부 사항이 포함된 답변에는 불이익을 줍니다.

이 지표는 `user_input`과 `response`를 사용해 다음과 같이 계산합니다.

1. 응답을 바탕으로 인공적인 질문의 집합(기본값은 3개)을 생성합니다. 이 질문들은 응답의 내용을 반영하도록 설계됩니다.
2. 사용자 입력의 임베딩($E_o$)과 생성된 각 질문의 임베딩($E_{g_i}$) 사이의 코사인 유사도를 계산합니다.
3. 이 코사인 유사도 점수의 평균을 구해 **답변 관련성**을 얻습니다.

$$
\text{Answer Relevancy} = \frac{1}{N} \sum_{i=1}^{N} \text{cosine similarity}(E_{g_i}, E_o)
$$  

$$
\text{Answer Relevancy} = \frac{1}{N} \sum_{i=1}^{N} \frac{E_{g_i} \cdot E_o}{\|E_{g_i}\| \|E_o\|}
$$  

각 기호의 의미는 다음과 같습니다.

- $E_{g_i}$: $i^{th}$ 번째 생성된 질문의 임베딩입니다.
- $E_o$: 사용자 입력의 임베딩입니다.
- $N$: 생성된 질문의 수입니다(기본값은 3이며 `strictness` 매개변수로 구성할 수 있습니다).

**참고**: 점수는 보통 0에서 1 사이에 들지만, 코사인 유사도의 수학적 범위가 -1에서 1이므로 이것이 보장되지는 않습니다.

### 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.embeddings.base import embedding_factory
from ragas.metrics.collections import AnswerRelevancy

# Setup LLM and embeddings
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)
embeddings = embedding_factory("openai", model="text-embedding-3-small", client=client)

# Create metric
scorer = AnswerRelevancy(llm=llm, embeddings=embeddings)

# Evaluate
result = await scorer.ascore(
    user_input="When was the first super bowl?",
    response="The first superbowl was held on Jan 15, 1967",
)
print(f"Answer Relevancy Score: {result.value}")
```

출력:

```
Answer Relevancy Score: 0.9165088378587264
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        user_input="When was the first super bowl?",
        response="The first superbowl was held on Jan 15, 1967",
    )
    ```

### 계산 방법

!!! example
    질문: Where is France and what is it's capital?

    관련성이 낮은 답변: France is in western Europe.

    관련성이 높은 답변: France is in western Europe and Paris is its capital.

주어진 질문에 대한 답변의 관련성을 계산하기 위해 두 단계를 따릅니다.

- **1단계:** 대규모 언어 모델(LLM)을 사용해 생성된 답변에서 질문의 변형 'n'개를 역으로 만들어 냅니다.
  예를 들어 첫 번째 답변에 대해 LLM은 다음과 같은 질문을 생성할 수 있습니다.
    - *질문 1:* "In which part of Europe is France located?"
    - *질문 2:* "What is the geographical location of France within Europe?"
    - *질문 3:* "Can you identify the region of Europe where France is situated?"

- **2단계:** 생성된 질문과 실제 질문 사이의 평균 코사인 유사도를 계산합니다.

바탕에 있는 개념은, 답변이 질문을 올바르게 다룬다면 답변만으로 원래 질문을 재구성할 수 있을 가능성이 매우 높다는 것입니다.


## 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

### SingleTurnSample을 사용하는 예제

```python
from ragas import SingleTurnSample
from ragas.metrics import ResponseRelevancy

sample = SingleTurnSample(
    user_input="When was the first super bowl?",
    response="The first superbowl was held on Jan 15, 1967",
    retrieved_contexts=[
        "The First AFL–NFL World Championship Game was an American football game played on January 15, 1967, at the Los Angeles Memorial Coliseum in Los Angeles."
    ],
)

scorer = ResponseRelevancy(llm=evaluator_llm, embeddings=evaluator_embeddings)
await scorer.single_turn_ascore(sample)
```

출력:

```
0.9165088378587264
```
