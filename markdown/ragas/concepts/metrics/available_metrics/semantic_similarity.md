<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/semantic_similarity/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

## 의미 유사도(Semantic Similarity)

**의미 유사도** 지표는 생성된 응답과 참조(정답) 답변 사이의 의미적 닮음을 평가합니다. 범위는 0에서 1 사이이며, 점수가 높을수록 생성된 답변과 정답이 더 잘 맞습니다.

이 지표는 임베딩과 코사인 유사도를 사용해 두 답변이 의미적으로 얼마나 비슷한지 측정하며, 이는 생성된 응답의 품질에 대한 귀중한 통찰을 제공할 수 있습니다.


### 예제

```python
from openai import AsyncOpenAI
from ragas.embeddings import OpenAIEmbeddings
from ragas.metrics.collections import SemanticSimilarity

# Setup embeddings
client = AsyncOpenAI()
embeddings = OpenAIEmbeddings(model="text-embedding-3-small", client=client)

# Create metric
scorer = SemanticSimilarity(embeddings=embeddings)

# Evaluate
result = await scorer.ascore(
    reference="The Eiffel Tower is located in Paris. It has a height of 1000ft.",
    response="The Eiffel Tower is located in Paris.",
)
print(f"Semantic Similarity Score: {result.value}")
```

출력:

```
Semantic Similarity Score: 0.8151
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        reference="The Eiffel Tower is located in Paris. It has a height of 1000ft.",
        response="The Eiffel Tower is located in Paris.",
    )
    ```


### 계산 방법

!!! example

    **참조**: Albert Einstein's theory of relativity revolutionized our understanding of the universe.

    **유사도가 높은 응답**: Einstein's groundbreaking theory of relativity transformed our comprehension of the cosmos.

    **유사도가 낮은 응답**: Isaac Newton's laws of motion greatly influenced classical physics.

유사도가 높은 응답에 대해 의미 유사도를 어떻게 계산했는지 살펴보겠습니다.

- **1단계:** 지정한 임베딩 모델을 사용해 참조 답변을 벡터화합니다.
- **2단계:** 같은 임베딩 모델을 사용해 생성된 응답을 벡터화합니다.
- **3단계:** 두 벡터 사이의 코사인 유사도를 계산합니다.
- **4단계:** 코사인 유사도 값(0-1)이 최종 점수입니다.


## 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import SemanticSimilarity
from ragas.embeddings import LangchainEmbeddingsWrapper

sample = SingleTurnSample(
    response="The Eiffel Tower is located in Paris.",
    reference="The Eiffel Tower is located in Paris. It has a height of 1000ft.",
)

scorer = SemanticSimilarity(embeddings=LangchainEmbeddingsWrapper(evaluator_embedding))
await scorer.single_turn_ascore(sample)
```

출력:

```
0.8151371879226978
```
