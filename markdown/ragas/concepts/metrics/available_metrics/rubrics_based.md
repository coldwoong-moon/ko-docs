<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/rubrics_based/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 루브릭 기반 평가

루브릭 기반 평가 지표를 사용하면 사용자 지정 채점 기준으로 LLM 응답을 평가할 수 있습니다. Ragas는 두 가지 유형의 루브릭 지표를 제공합니다.

1. **DomainSpecificRubrics**: 데이터셋의 모든 샘플에 같은 루브릭을 사용합니다(초기화할 때 설정)
2. **InstanceSpecificRubrics**: 각 샘플이 고유한 루브릭을 가질 수 있습니다(평가마다 전달)

루브릭은 보통 1에서 5까지의 각 점수에 대한 설명으로 이루어집니다. LLM은 루브릭에 지정된 설명을 바탕으로 응답을 평가하고 점수를 매깁니다.

## 도메인별 루브릭

모든 샘플에 같은 평가 기준을 적용하려면 `DomainSpecificRubrics`를 사용하세요. 채점 기준이 일정하게 유지되는 도메인 전체의 평가에 유용합니다.

### 예제

```python
from openai import AsyncOpenAI
from ragas.llms.base import llm_factory
from ragas.metrics.collections import DomainSpecificRubrics

# Setup
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Reference-free evaluation (default)
metric = DomainSpecificRubrics(llm=llm)
result = await metric.ascore(
    user_input="What's the longest river in the world?",
    response="The longest river in the world is the Nile, stretching approximately 6,650 kilometers through northeastern Africa.",
)
print(f"Score: {result.value}, Feedback: {result.reason}")

# Reference-based evaluation
metric_with_ref = DomainSpecificRubrics(llm=llm, with_reference=True)
result = await metric_with_ref.ascore(
    user_input="What's the longest river in the world?",
    response="The longest river in the world is the Nile.",
    reference="The Nile is a major north-flowing river in northeastern Africa.",
)
```

### 사용자 지정 루브릭

자신만의 루브릭을 정의해 채점 기준을 사용자 지정할 수 있습니다.

```python
from ragas.metrics.collections import DomainSpecificRubrics

my_custom_rubrics = {
    "score1_description": "Answer and ground truth are completely different",
    "score2_description": "Answer and ground truth are somewhat different",
    "score3_description": "Answer and ground truth are somewhat similar",
    "score4_description": "Answer and ground truth are similar",
    "score5_description": "Answer and ground truth are exactly the same",
}

metric = DomainSpecificRubrics(llm=llm, rubrics=my_custom_rubrics, with_reference=True)
```

### 검색된 컨텍스트와 함께 사용하기

이 지표는 검색된 컨텍스트를 사용한 평가도 지원합니다.

```python
result = await metric.ascore(
    user_input="What's the longest river in the world?",
    response="Based on the context, the Nile is the longest river.",
    retrieved_contexts=[
        "Scientists debate whether the Amazon or the Nile is the longest river.",
        "The Nile River was central to Ancient Egyptians' wealth and power.",
    ],
)
```

### 편의 클래스

의도를 더 분명히 하려면 편의 클래스를 사용하세요.

```python
from ragas.metrics.collections import (
    RubricsScoreWithoutReference,
    RubricsScoreWithReference,
)

# Reference-free
metric_no_ref = RubricsScoreWithoutReference(llm=llm)

# Reference-based
metric_with_ref = RubricsScoreWithReference(llm=llm)
```

## 기본 루브릭

### 참조 없는 루브릭(기본값)

| 점수 | 설명 |
|-------|-------------|
| 1 | 응답이 완전히 잘못되었으며 사용자 입력의 어떤 측면도 다루지 못합니다. |
| 2 | 응답이 부분적으로 정확하지만 큰 오류나 중대한 누락이 있습니다. |
| 3 | 응답이 대체로 정확하지만 명확성, 철저함, 사소한 세부 사항이 부족합니다. |
| 4 | 응답이 정확하고 명확하며, 사소한 누락이나 약간의 부정확함만 있습니다. |
| 5 | 응답이 완전히 정확하고 명확하며 사용자 입력을 철저히 다룹니다. |

### 참조 기반 루브릭

| 점수 | 설명 |
|-------|-------------|
| 1 | 응답이 완전히 잘못되었거나, 관련이 없거나, 참조와 일치하지 않습니다. |
| 2 | 응답이 참조와 부분적으로 일치하지만 큰 오류나 누락이 있습니다. |
| 3 | 응답이 전반적으로 참조와 일치하지만 충분한 세부 사항이나 명확성이 부족합니다. |
| 4 | 응답이 대체로 정확하고 참조와 밀접하게 일치하며 사소한 문제만 있습니다. |
| 5 | 응답이 전적으로 정확하고 참조와 완전히 일치하며 명확하고 상세합니다. |

---

## 인스턴스별 루브릭

샘플마다 다른 평가 기준이 필요하면 `InstanceSpecificRubrics`를 사용하세요. 다음과 같은 경우에 유용합니다.

- 질문마다 다른 평가 기준이 필요한 경우
- 특정 작업 요구 사항에 따라 채점을 사용자 지정하려는 경우
- 데이터셋 전체에 걸쳐 평가 기준이 달라지는 경우

### 예제

```python
from openai import AsyncOpenAI
from ragas.llms.base import llm_factory
from ragas.metrics.collections import InstanceSpecificRubrics

# Setup
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

metric = InstanceSpecificRubrics(llm=llm)

# Each sample can have its own rubrics
email_rubrics = {
    "score1_description": "The email is unprofessional or inappropriate",
    "score2_description": "The email lacks proper formatting or tone",
    "score3_description": "The email is acceptable but could be improved",
    "score4_description": "The email is professional with minor issues",
    "score5_description": "The email is highly professional and well-written",
}

result = await metric.ascore(
    user_input="Write a professional email declining a meeting invitation",
    response="Dear John, Thank you for the invitation...",
    rubrics=email_rubrics,
)
print(f"Score: {result.value}, Feedback: {result.reason}")

# Different rubrics for a different type of task
code_rubrics = {
    "score1_description": "The code doesn't work or has critical bugs",
    "score2_description": "The code has significant issues or is poorly structured",
    "score3_description": "The code works but lacks optimization or best practices",
    "score4_description": "The code is good with minor improvements possible",
    "score5_description": "The code is excellent, efficient, and follows best practices",
}

result = await metric.ascore(
    user_input="Write a function to sort a list",
    response="def sort_list(arr): return sorted(arr)",
    rubrics=code_rubrics,
)
```

### 참조 및 컨텍스트와 함께 사용하기

```python
result = await metric.ascore(
    user_input="Explain the water cycle",
    response="The water cycle involves evaporation, condensation, and precipitation.",
    reference="The water cycle describes how water evaporates from surfaces, rises into the atmosphere, condenses into clouds, and falls as precipitation.",
    retrieved_contexts=["Water cycle information from encyclopedia..."],
    rubrics={
        "score1_description": "Explanation is completely wrong",
        "score2_description": "Explanation has major inaccuracies",
        "score3_description": "Explanation is partially correct",
        "score4_description": "Explanation is mostly correct",
        "score5_description": "Explanation is comprehensive and accurate",
    },
)
```

---

## 레거시 API

!!! warning "사용 중단됨"
    아래의 레거시 API는 사용 중단되었습니다. 대신 `ragas.metrics.collections.DomainSpecificRubrics`나 `ragas.metrics.collections.InstanceSpecificRubrics`를 사용하세요.

```python
from ragas import evaluate
from datasets import Dataset

from ragas.metrics import rubrics_score_without_reference, rubrics_score_with_reference

rows = {
    "question": [
        "What's the longest river in the world?",
    ],
    "ground_truth": [
        "The Nile is a major north-flowing river in northeastern Africa.",
    ],
    "answer": [
        "The longest river in the world is the Nile, stretching approximately 6,650 kilometers (4,130 miles) through northeastern Africa.",
    ],
    "contexts": [
        [
            "Scientists debate whether the Amazon or the Nile is the longest river in the world.",
            "The Nile River was central to the Ancient Egyptians' rise to wealth and power.",
        ],
    ],
}

dataset = Dataset.from_dict(rows)

result = evaluate(
    dataset,
    metrics=[rubrics_score_without_reference, rubrics_score_with_reference],
)
```

레거시 API로 사용자 지정 루브릭을 사용하는 방법:

```python
from ragas.metrics._domain_specific_rubrics import RubricsScore

my_custom_rubrics = {
    "score1_description": "answer and ground truth are completely different",
    "score2_description": "answer and ground truth are somewhat different",
    "score3_description": "answer and ground truth are somewhat similar",
    "score4_description": "answer and ground truth are similar",
    "score5_description": "answer and ground truth are exactly the same",
}

rubrics_score = RubricsScore(rubrics=my_custom_rubrics)
```
