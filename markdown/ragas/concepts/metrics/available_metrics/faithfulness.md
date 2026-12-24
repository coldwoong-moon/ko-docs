<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

## 충실성(Faithfulness)

**충실성** 지표는 `response`가 `retrieved context`와 사실적으로 얼마나 일관되는지 측정합니다. 범위는 0에서 1 사이이며, 점수가 높을수록 일관성이 높습니다.

응답의 모든 주장이 검색된 컨텍스트로 뒷받침될 수 있으면 그 응답은 **충실하다**고 봅니다.

계산 방법은 다음과 같습니다.

1. 응답의 모든 주장을 식별합니다.
2. 각 주장을 검색된 컨텍스트에서 추론할 수 있는지 확인합니다.
3. 다음 공식을 사용해 충실성 점수를 계산합니다.

$$
\text{Faithfulness Score} = \frac{\text{Number of claims in the response supported by the retrieved context}}{\text{Total number of claims in the response}}
$$


### 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import Faithfulness

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = Faithfulness(llm=llm)

# Evaluate
result = await scorer.ascore(
    user_input="When was the first super bowl?",
    response="The first superbowl was held on Jan 15, 1967",
    retrieved_contexts=[
        "The First AFL–NFL World Championship Game was an American football game played on January 15, 1967, at the Los Angeles Memorial Coliseum in Los Angeles."
    ],
)
print(f"Faithfulness Score: {result.value}")
```

출력:

```
Faithfulness Score: 1.0
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        user_input="When was the first super bowl?",
        response="The first superbowl was held on Jan 15, 1967",
        retrieved_contexts=[...],
    )
    ```


### 계산 방법

!!! example
    **질문**: Where and when was Einstein born?

    **컨텍스트**: Albert Einstein (born 14 March 1879) was a German-born theoretical physicist, widely held to be one of the greatest and most influential scientists of all time

    **충실성이 높은 답변**: Einstein was born in Germany on 14th March 1879.

    **충실성이 낮은 답변**: Einstein was born in Germany on 20th March 1879.

충실성이 낮은 답변을 사용해 충실성을 어떻게 계산했는지 살펴보겠습니다.

- **1단계:** 생성된 답변을 개별 진술로 나눕니다.
    - 진술:
        - 진술 1: "Einstein was born in Germany."
        - 진술 2: "Einstein was born on 20th March 1879."

- **2단계:** 생성된 각 진술을 주어진 컨텍스트에서 추론할 수 있는지 확인합니다.
    - 진술 1: 예
    - 진술 2: 아니요

- **3단계:** 위에 제시된 공식을 사용해 충실성을 계산합니다.

    $$
    \text{Faithfulness} = { \text{1} \over \text{2} } = 0.5
    $$


## 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import Faithfulness

sample = SingleTurnSample(
    user_input="When was the first super bowl?",
    response="The first superbowl was held on Jan 15, 1967",
    retrieved_contexts=[
        "The First AFL–NFL World Championship Game was an American football game played on January 15, 1967, at the Los Angeles Memorial Coliseum in Los Angeles."
    ],
)
scorer = Faithfulness(llm=evaluator_llm)
await scorer.single_turn_ascore(sample)
```

출력:

```
1.0
```

### HHEM-2.1-Open을 사용한 충실성

[Vectara의 HHEM-2.1-Open](https://vectara.com/blog/hhem-2-1-a-better-hallucination-detection-model/)은 LLM이 생성한 텍스트에서 환각(hallucination)을 감지하도록 훈련된 분류기 모델(T5)입니다. 이 모델은 충실성 계산의 두 번째 단계, 즉 주장을 주어진 컨텍스트와 대조해 컨텍스트에서 추론할 수 있는지 판단할 때 사용할 수 있습니다. 이 모델은 무료이고 작으며 오픈 소스이므로 운영 환경의 사용 사례에서 매우 효율적입니다.

이 모델을 사용해 충실성을 계산하는 방법은 다음과 같습니다.

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import FaithfulnesswithHHEM


sample = SingleTurnSample(
    user_input="When was the first super bowl?",
    response="The first superbowl was held on Jan 15, 1967",
    retrieved_contexts=[
        "The First AFL–NFL World Championship Game was an American football game played on January 15, 1967, at the Los Angeles Memorial Coliseum in Los Angeles."
    ],
)
scorer = FaithfulnesswithHHEM(llm=evaluator_llm)
await scorer.single_turn_ascore(sample)
```

`device` 인수를 설정해 지정한 장치에 모델을 불러오고, `batch_size` 매개변수로 추론의 배치 크기를 조정할 수 있습니다. 기본적으로 모델은 배치 크기 10으로 CPU에 불러옵니다.

```python
my_device = "cuda:0"
my_batch_size = 10

scorer = FaithfulnesswithHHEM(device=my_device, batch_size=my_batch_size)
await scorer.single_turn_ascore(sample)
```
