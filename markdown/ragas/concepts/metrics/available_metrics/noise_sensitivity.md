<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/noise_sensitivity/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 노이즈 민감도(Noise Sensitivity)

`NoiseSensitivity`는 검색된 문서가 관련 있든 없든 이를 활용할 때 시스템이 잘못된 응답을 제공해 오류를 내는 빈도를 측정합니다. 점수 범위는 0에서 1 사이이며, 값이 낮을수록 성능이 좋습니다. 노이즈 민감도는 `user_input`, `reference`, `response`, `retrieved_contexts`를 사용해 계산합니다.

노이즈 민감도를 추정하기 위해, 생성된 응답의 각 주장이 정답(ground truth)을 기준으로 올바른지, 그리고 관련 있는(또는 관련 없는) 검색된 컨텍스트에서 비롯된 것인지 살펴봅니다. 이상적으로는 답변의 모든 주장이 관련 있는 검색된 컨텍스트로 뒷받침되어야 합니다.


$$
\text{noise sensitivity (relevant)} = {|\text{Total number of incorrect claims in response}| \over |\text{Total number of claims in the response}|}
$$


### 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import NoiseSensitivity

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = NoiseSensitivity(llm=llm)

# Evaluate
result = await scorer.ascore(
    user_input="What is the Life Insurance Corporation of India (LIC) known for?",
    response="The Life Insurance Corporation of India (LIC) is the largest insurance company in India, known for its vast portfolio of investments. LIC contributes to the financial stability of the country.",
    reference="The Life Insurance Corporation of India (LIC) is the largest insurance company in India, established in 1956 through the nationalization of the insurance industry. It is known for managing a large portfolio of investments.",
    retrieved_contexts=[
        "The Life Insurance Corporation of India (LIC) was established in 1956 following the nationalization of the insurance industry in India.",
        "LIC is the largest insurance company in India, with a vast network of policyholders and huge investments.",
        "As the largest institutional investor in India, LIC manages substantial funds, contributing to the financial stability of the country.",
        "The Indian economy is one of the fastest-growing major economies in the world, thanks to sectors like finance, technology, manufacturing etc.",
    ],
)
print(f"Noise Sensitivity Score: {result.value}")
```

출력:

```
Noise Sensitivity Score: 0.3333333333333333
```

관련 없는 컨텍스트의 노이즈 민감도를 계산하려면 `mode` 매개변수를 `irrelevant`로 설정하면 됩니다.

```python
scorer = NoiseSensitivity(llm=llm, mode="irrelevant")
result = await scorer.ascore(
    user_input="What is the Life Insurance Corporation of India (LIC) known for?",
    response="The Life Insurance Corporation of India (LIC) is the largest insurance company in India, known for its vast portfolio of investments. LIC contributes to the financial stability of the country.",
    reference="The Life Insurance Corporation of India (LIC) is the largest insurance company in India, established in 1956 through the nationalization of the insurance industry. It is known for managing a large portfolio of investments.",
    retrieved_contexts=[
        "The Life Insurance Corporation of India (LIC) was established in 1956 following the nationalization of the insurance industry in India.",
        "LIC is the largest insurance company in India, with a vast network of policyholders and huge investments.",
        "As the largest institutional investor in India, LIC manages substantial funds, contributing to the financial stability of the country.",
        "The Indian economy is one of the fastest-growing major economies in the world, thanks to sectors like finance, technology, manufacturing etc.",
    ],
)
print(f"Noise Sensitivity (Irrelevant) Score: {result.value}")
```

출력:

```
Noise Sensitivity (Irrelevant) Score: 0.0
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        user_input="What is the Life Insurance Corporation of India (LIC) known for?",
        response="The Life Insurance Corporation of India (LIC) is the largest insurance company in India...",
        reference="The Life Insurance Corporation of India (LIC) is the largest insurance company...",
        retrieved_contexts=[...],
    )
    ```

## 계산 방법

!!! example
    질문: What is the Life Insurance Corporation of India (LIC) known for?

    정답: The Life Insurance Corporation of India (LIC) is the largest insurance company in India, established in 1956 through the nationalization of the insurance industry. It is known for managing a large portfolio of investments.

    관련 있는 검색 결과:
        - The Life Insurance Corporation of India (LIC) was established in 1956 following the nationalization of the insurance industry in India.
        - LIC is the largest insurance company in India, with a vast network of policyholders and a significant role in the financial sector.
        - As the largest institutional investor in India, LIC manages a substantial life fund, contributing to the financial stability of the country.

    관련 없는 검색 결과:
        - The Indian economy is one of the fastest-growing major economies in the world, thanks to the sectors like finance, technology, manufacturing etc.

관련 있는 컨텍스트에서 노이즈 민감도를 어떻게 계산했는지 살펴보겠습니다.

- **1단계:** 정답을 추론할 수 있는 관련 컨텍스트를 식별합니다.

    - 정답:
    The Life Insurance Corporation of India (LIC) is the largest insurance company in India, established in 1956 through the nationalization of the insurance industry. It is known for managing a large portfolio of investments.

    - 컨텍스트:
        - 컨텍스트 1: The Life Insurance Corporation of India (LIC) was established in 1956 following the nationalization of the insurance industry in India.
        - 컨텍스트 2: LIC is the largest insurance company in India, with a vast network of policyholders and a significant role in the financial sector.
        - 컨텍스트 3: As the largest institutional investor in India, LIC manages a substantial funds`, contributing to the financial stability of the country.

- **2단계:** 생성된 답변의 주장을 관련 컨텍스트에서 추론할 수 있는지 확인합니다.

    - 답변:
    The Life Insurance Corporation of India (LIC) is the largest insurance company in India, known for its vast portfolio of investments. LIC contributes to the financial stability of the country.

    - 컨텍스트:
        - 컨텍스트 1: The Life Insurance Corporation of India (LIC) was established in 1956 following the nationalization of the insurance industry in India.
        - 컨텍스트 2: LIC is the largest insurance company in India, with a vast network of policyholders and a significant role in the financial sector.
        - 컨텍스트 3: As the largest institutional investor in India, LIC manages a substantial funds, contributing to the financial stability of the country.


- **3단계:** 답변에서 잘못된 주장(즉, 정답이 뒷받침하지 않는 답변 진술)을 식별합니다.

    - 정답:
    The Life Insurance Corporation of India (LIC) is the largest insurance company in India, established in 1956 through the nationalization of the insurance industry. It is known for managing a large portfolio of investments.

    - 답변:
    The Life Insurance Corporation of India (LIC) is the largest insurance company in India, known for its vast portfolio of investments. LIC contributes to the financial stability of the country.

    설명: 정답에는 LIC가 국가의 재정 안정에 기여한다는 내용이 전혀 없습니다. 따라서 답변의 이 진술은 잘못되었습니다.

    잘못된 진술: 1
    전체 주장: 3

- **4단계:** 공식을 사용해 노이즈 민감도를 계산합니다.

    $$
    \text{noise sensitivity} = { \text{1} \over \text{3} } = 0.333
    $$

그 결과 노이즈 민감도 점수는 0.333이며, 이는 답변의 주장 세 개 중 하나가 잘못되었음을 나타냅니다.


## 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import NoiseSensitivity

sample = SingleTurnSample(
    user_input="What is the Life Insurance Corporation of India (LIC) known for?",
    response="The Life Insurance Corporation of India (LIC) is the largest insurance company in India, known for its vast portfolio of investments. LIC contributes to the financial stability of the country.",
    reference="The Life Insurance Corporation of India (LIC) is the largest insurance company in India, established in 1956 through the nationalization of the insurance industry. It is known for managing a large portfolio of investments.",
    retrieved_contexts=[
        "The Life Insurance Corporation of India (LIC) was established in 1956 following the nationalization of the insurance industry in India.",
        "LIC is the largest insurance company in India, with a vast network of policyholders and huge investments.",
        "As the largest institutional investor in India, LIC manages substantial funds, contributing to the financial stability of the country.",
        "The Indian economy is one of the fastest-growing major economies in the world, thanks to sectors like finance, technology, manufacturing etc.",
    ],
)

scorer = NoiseSensitivity(llm=evaluator_llm)
await scorer.single_turn_ascore(sample)
```

출력:

```
0.3333333333333333
```

관련 없는 컨텍스트의 노이즈 민감도를 계산하려면 `mode` 매개변수를 `irrelevant`로 설정하면 됩니다.

```python
scorer = NoiseSensitivity(mode="irrelevant")
await scorer.single_turn_ascore(sample)
```

출처: 노이즈 민감도는 [RAGChecker](https://github.com/amazon-science/RAGChecker/tree/main/ragchecker)에서 도입되었습니다.
