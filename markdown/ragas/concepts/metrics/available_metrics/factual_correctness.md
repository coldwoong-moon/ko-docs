<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/factual_correctness/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

## 사실 정확성(Factual Correctness)

`FactualCorrectness`는 생성된 `response`의 사실 정확도를 `reference`와 비교해 평가하는 지표입니다. 이 지표는 생성된 응답이 참조와 어느 정도 일치하는지 판단하는 데 사용합니다. 사실 정확성 점수의 범위는 0에서 1 사이이며, 값이 높을수록 성능이 좋습니다. 응답과 참조의 일치를 측정하기 위해, 이 지표는 먼저 LLM으로 응답과 참조를 주장(claim)들로 나눈 다음, 자연어 추론을 사용해 응답과 참조 사이의 사실적 중첩을 판단합니다. 사실적 중첩은 정밀도, 재현율, F1 점수로 정량화하며 `mode` 매개변수로 제어할 수 있습니다.

### 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import FactualCorrectness

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = FactualCorrectness(llm=llm)

# Evaluate
result = await scorer.ascore(
    response="The Eiffel Tower is located in Paris.",
    reference="The Eiffel Tower is located in Paris. It has a height of 1000ft.",
)
print(f"Factual Correctness Score: {result.value}")
```

출력:

```
Factual Correctness Score: 0.67
```

기본적으로 모드는 `f1`로 설정되어 있습니다. `mode` 매개변수를 설정해 모드를 `precision`이나 `recall`로 바꿀 수 있습니다.

```python
# Precision mode - measures what fraction of response claims are supported by reference
scorer = FactualCorrectness(llm=llm, mode="precision")
result = await scorer.ascore(
    response="The Eiffel Tower is located in Paris.",
    reference="The Eiffel Tower is located in Paris. It has a height of 1000ft.",
)
print(f"Precision Score: {result.value}")
```

출력:

```
Precision Score: 1.0
```

`atomicity`와 `coverage` 매개변수로 주장 분해의 세분성을 구성할 수도 있습니다.

```python
# High granularity - more detailed claim decomposition
scorer = FactualCorrectness(
    llm=llm,
    mode="f1",
    atomicity="high",  # More atomic claims
    coverage="high",  # Comprehensive coverage
)
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        response="The Eiffel Tower is located in Paris.",
        reference="The Eiffel Tower is located in Paris. It has a height of 1000ft.",
    )
    ```

### 계산 방법

참 양성(TP), 거짓 양성(FP), 거짓 음성(FN)을 계산하는 공식은 다음과 같습니다.

$$
\text{True Positive (TP)} = \text{Number of claims in response that are present in reference}
$$

$$
\text{False Positive (FP)} = \text{Number of claims in response that are not present in reference}
$$

$$
\text{False Negative (FN)} = \text{Number of claims in reference that are not present in response}
$$

정밀도, 재현율, F1 점수를 계산하는 공식은 다음과 같습니다.

$$
\text{Precision} = {TP \over (TP + FP)}
$$

$$
\text{Recall} = {TP \over (TP + FN)}
$$

$$
\text{F1 Score} = {2 \times \text{Precision} \times \text{Recall} \over (\text{Precision} + \text{Recall})}
$$

### 주장의 수 제어하기

응답과 참조의 각 문장은 하나 이상의 주장으로 나눌 수 있습니다. 한 문장에서 생성되는 주장의 수는 애플리케이션에 필요한 `atomicity`와 `coverage`의 수준에 따라 결정됩니다.


#### 예제

```python
scorer = FactualCorrectness(mode="precision", atomicity="low")
```
출력
```
1.0
```


#### 원자성과 포함 범위 이해하기

주장 분해에서는 두 가지 중요한 매개변수가 출력에 영향을 줍니다.

1. **원자성(Atomicity)**
2. **포함 범위(Coverage)**

이 매개변수들은 생성되는 주장의 세분성과 완전성을 제어하는 데 도움을 줍니다.

#### 원자성

**원자성**은 문장이 의미를 지닌 가장 작은 구성 요소로 얼마나 나뉘는지를 가리킵니다. 매우 상세한 주장이 필요한지, 아니면 더 통합된 관점이 필요한지에 따라 조정할 수 있습니다.

- **높은 원자성**: 문장이 더 나눌 수 없는 기본적인 주장들로 나뉩니다. 그 결과 각각 별개의 정보를 나타내는 더 작은 주장이 여러 개 생깁니다.
  
  **예:**

  - 원래 문장:
    - "Albert Einstein was a German theoretical physicist who developed the theory of relativity and contributed to quantum mechanics."
  - 분해된 주장:
    - "Albert Einstein was a German theoretical physicist."
    - "Albert Einstein developed the theory of relativity."
    - "Albert Einstein contributed to quantum mechanics."

- **낮은 원자성**: 문장이 더 온전하게 유지되어, 여러 정보를 담을 수 있는 더 적은 수의 주장이 생깁니다.
  
  **예:**

  - 원래 문장:
    - "Albert Einstein was a German theoretical physicist who developed the theory of relativity and contributed to quantum mechanics."
  - 분해된 주장:
    - "Albert Einstein was a German theoretical physicist who developed the theory of relativity and contributed to quantum mechanics."

#### 포함 범위

**포함 범위**는 주장이 원래 문장의 정보를 얼마나 포괄적으로 나타내는지를 가리킵니다. 모든 세부 사항을 포함하거나 내용을 일반화하도록 조정할 수 있습니다.

- **높은 포함 범위**: 분해된 주장이 원래 문장에 있는 모든 정보를 담아 모든 세부 사항을 보존합니다.
  
  **예:**

  - 원래 문장:
    - "Marie Curie was a Polish and naturalized-French physicist and chemist who conducted pioneering research on radioactivity."
  - 분해된 주장:
    - "Marie Curie was a Polish physicist."
    - "Marie Curie was a naturalized-French physicist."
    - "Marie Curie was a chemist."
    - "Marie Curie conducted pioneering research on radioactivity."

- **낮은 포함 범위**: 분해된 주장이 핵심 사항만 다루며, 더 일반화된 관점을 제공하기 위해 일부 세부 사항을 생략합니다.
  
  **예:**

  - 원래 문장:
    - "Marie Curie was a Polish and naturalized-French physicist and chemist who conducted pioneering research on radioactivity."
  - 분해된 주장:
    - "Marie Curie was a physicist."
    - "Marie Curie conducted research on radioactivity."

#### 원자성과 포함 범위 조합하기

원자성과 포함 범위를 모두 조정하면 특정 사용 사례의 요구에 맞게 세부 수준과 완전성을 사용자 지정할 수 있습니다.

- **높은 원자성과 높은 포함 범위**: 원래 문장의 모든 측면을 다루는 매우 상세하고 포괄적인 주장을 만듭니다.

  **예:**

  - 원래 문장:
    - "Charles Babbage was an English mathematician, philosopher, inventor, and mechanical engineer."
  - 분해된 주장:
    - "Charles Babbage was an English mathematician."
    - "Charles Babbage was a philosopher."
    - "Charles Babbage was an inventor."
    - "Charles Babbage was a mechanical engineer."

- **낮은 원자성과 낮은 포함 범위**: 구체적인 내용으로 들어가지 않고 핵심 아이디어를 요약해, 세부 사항이 적은 더 적은 수의 주장을 만듭니다.

  **예:**

  - 원래 문장:
    - "Charles Babbage was an English mathematician, philosopher, inventor, and mechanical engineer."
  - 분해된 주장:
    - "Charles Babbage was an English mathematician."
    - "Charles Babbage was an inventor."

#### 실제 적용

- 심층 분석이나 정보 추출을 위해 상세하고 포괄적인 분해가 필요하면 **높은 원자성과 높은 포함 범위**를 사용하세요.
- 요약처럼 핵심 정보만 필요하면 **낮은 원자성과 낮은 포함 범위**를 사용하세요.

주장의 수를 유연하게 제어할 수 있으므로, 애플리케이션의 요구 사항에 맞는 적절한 세분성 수준으로 정보를 제시할 수 있습니다.

## 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics._factual_correctness import FactualCorrectness


sample = SingleTurnSample(
    response="The Eiffel Tower is located in Paris.",
    reference="The Eiffel Tower is located in Paris. I has a height of 1000ft.",
)

scorer = FactualCorrectness(llm=evaluator_llm)
await scorer.single_turn_ascore(sample)
```

출력:

```
0.67
```

### 모드 변경하기

기본적으로 모드는 `F1`로 설정되어 있으며, `mode` 매개변수를 설정해 `precision`이나 `recall`로 바꿀 수 있습니다.

```python
scorer = FactualCorrectness(llm=evaluator_llm, mode="precision")
```

출력:

```
1.0
```

### 원자성 제어하기

```python
scorer = FactualCorrectness(mode="precision", atomicity="low")
```

출력:

```
1.0
```
