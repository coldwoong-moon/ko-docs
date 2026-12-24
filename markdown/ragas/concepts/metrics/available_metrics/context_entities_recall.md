<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/context_entities_recall/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

## 컨텍스트 엔티티 재현율(Context Entities Recall)

`ContextEntityRecall` 지표는 `reference`에만 있는 엔티티의 수를 기준으로, `reference`와 `retrieved_contexts` 양쪽에 있는 엔티티의 수를 바탕으로 검색된 컨텍스트의 재현율을 측정합니다. 간단히 말해 `reference`에서 어느 정도 비율의 엔티티가 재현되었는지를 나타내는 척도입니다. 이 지표는 관광 안내 데스크, 역사 질의응답 같은 사실 기반 사용 사례에 유용합니다. 엔티티가 중요한 경우에는 이를 포함하는 `retrieved_contexts`가 필요하므로, `reference`에 있는 엔티티와의 비교를 바탕으로 엔티티 검색 메커니즘을 평가하는 데 도움이 됩니다.

이 지표를 계산하기 위해 두 집합을 사용합니다.

- **$RE$**: 참조에 있는 엔티티의 집합입니다.
- **$RCE$**: 검색된 컨텍스트에 있는 엔티티의 집합입니다.

두 집합에 공통인 엔티티의 수($RCE \cap RE$)를 계산하고, 이를 참조에 있는 엔티티의 전체 수($RE$)로 나눕니다. 공식은 다음과 같습니다.

$$
\text{Context Entity Recall} = \frac{\text{Number of common entities between $RCE$ and $RE$}}{\text{Total number of entities in $RE$}}
$$


### 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import ContextEntityRecall

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = ContextEntityRecall(llm=llm)

# Evaluate
result = await scorer.ascore(
    reference="The Eiffel Tower is located in Paris.",
    retrieved_contexts=["The Eiffel Tower is located in Paris."],
)
print(f"Context Entity Recall Score: {result.value}")
```

출력:
```
Context Entity Recall Score: 0.999999995
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        reference="The Eiffel Tower is located in Paris.",
        retrieved_contexts=["The Eiffel Tower is located in Paris."],
    )
    ```

### 계산 방법


!!! example
    **참조**: The Taj Mahal is an ivory-white marble mausoleum on the right bank of the river Yamuna in the Indian city of Agra. It was commissioned in 1631 by the Mughal emperor Shah Jahan to house the tomb of his favorite wife, Mumtaz Mahal.
    **엔티티 재현율이 높은 컨텍스트**: The Taj Mahal is a symbol of love and architectural marvel located in Agra, India. It was built by the Mughal emperor Shah Jahan in memory of his beloved wife, Mumtaz Mahal. The structure is renowned for its intricate marble work and beautiful gardens surrounding it.
    **엔티티 재현율이 낮은 컨텍스트**: The Taj Mahal is an iconic monument in India. It is a UNESCO World Heritage Site and attracts millions of visitors annually. The intricate carvings and stunning architecture make it a must-visit destination.

위에 주어진 참조와 검색된 컨텍스트를 살펴보겠습니다.

- **1단계**: 참조에 있는 엔티티를 찾습니다.
    - 정답의 엔티티(RE) - ['Taj Mahal', 'Yamuna', 'Agra', '1631', 'Shah Jahan', 'Mumtaz Mahal']
- **2단계**: 검색된 컨텍스트에 있는 엔티티를 찾습니다.
    - 컨텍스트의 엔티티(RCE1) - ['Taj Mahal', 'Agra', 'Shah Jahan', 'Mumtaz Mahal', 'India']
    - 컨텍스트의 엔티티(RCE2) - ['Taj Mahal', 'UNESCO', 'India']
- **3단계**: 위에 주어진 공식을 사용해 엔티티 재현율을 계산합니다.

    $$
    \text{context entity recall 1} = \frac{| RCE1 \cap RE |}{| RE |}
                                 = 4/6
                                 = 0.666
    $$

    $$
    \text{context entity recall 2} = \frac{| RCE2 \cap RE |}{| RE |}
                                 = 1/6
    $$

    첫 번째 컨텍스트는 참조에 대한 엔티티 포함 범위가 더 넓으므로 엔티티 재현율이 높은 것을 볼 수 있습니다. 이 두 검색된 컨텍스트가 같은 문서 집합에 대해 두 검색 메커니즘이 가져온 것이라면, 엔티티가 중요한 사용 사례에서는 첫 번째 메커니즘이 다른 것보다 낫다고 말할 수 있습니다.

## 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

### SingleTurnSample을 사용하는 예제

```python
from ragas import SingleTurnSample
from ragas.metrics import ContextEntityRecall

sample = SingleTurnSample(
    reference="The Eiffel Tower is located in Paris.",
    retrieved_contexts=["The Eiffel Tower is located in Paris."],
)

scorer = ContextEntityRecall(llm=evaluator_llm)

await scorer.single_turn_ascore(sample)
```
출력:
```
0.999999995
```
