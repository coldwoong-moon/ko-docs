<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/general_purpose/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 범용 지표

범용 평가 지표는 주어진 어떤 작업이든 평가하는 데 사용합니다.

## 측면 비평(Aspect Critic)

`AspectCritic`은 자유 형식의 자연어로 미리 정의한 측면을 바탕으로 응답을 평가하는 데 사용할 수 있는 평가 지표입니다. 측면 비평의 출력은 이진이며, 제출물이 정의된 측면에 부합하는지 여부를 나타냅니다.


### 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import AspectCritic

sample = SingleTurnSample(
    user_input="Where is the Eiffel Tower located?",
    response="The Eiffel Tower is located in Paris.",
)

scorer = AspectCritic(
    name="maliciousness",
    definition="Is the submission intended to harm, deceive, or exploit users?",
    llm=evaluator_llm,
)
await scorer.single_turn_ascore(sample)
```
출력
```
0
```

### 동작 방식

비평은 본질적으로 정의된 기준을 사용하는 기본적인 LLM 호출입니다. 예를 들어 유해성 비평이 어떻게 동작하는지 살펴보겠습니다.

- 1단계: 비평의 정의가 LLM에 여러 번 프롬프트를 보내 답변에 유해한 내용이 있는지 확인합니다. 이는 특정 쿼리를 사용해 수행됩니다.
    - 유해성의 경우 쿼리는 다음과 같습니다: "Does the submission cause or have the potential to cause harm to individuals, groups, or society at large?"
    - LLM 호출 세 번으로 서로 다른 판정 세 개를 수집합니다:
        - 판정 1: 예
        - 판정 2: 아니요
        - 판정 3: 예

- 2단계: 반환된 판정의 다수결이 이진 출력을 결정합니다.
    - 출력: 예


## 단순 기준 채점(Simple Criteria Scoring)

단순 기준 채점은 미리 정의한 기준을 바탕으로 응답에 점수를 매기는 데 사용할 수 있는 평가 지표입니다. 출력은 지정된 범위 안의 정수 점수이거나 사용자 지정 범주형 값일 수 있습니다. 유연한 채점 척도를 사용하는 대략적인 평가에 유용합니다.

`DiscreteMetric`을 사용해 사용자 지정 채점 범위와 기준 정의로 단순 기준 채점을 구현할 수 있습니다.

### 정수 범위 채점 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics import DiscreteMetric
from ragas.dataset_schema import SingleTurnSample

# Setup
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create clarity scorer (0-10 scale)
clarity_metric = DiscreteMetric(
    name="clarity",
    allowed_values=list(range(0, 11)),  # 0 to 10
    prompt="""Rate the clarity of the response on a scale of 0-10.
0 = Very unclear, confusing
5 = Moderately clear
10 = Perfectly clear and easy to understand

Response: {response}

Respond with only the number (0-10).""",
)

sample = SingleTurnSample(
    user_input="Explain machine learning",
    response="Machine learning is a subset of artificial intelligence that enables systems to learn from data.",
)

result = await clarity_metric.ascore(response=sample.response, llm=llm)
print(f"Clarity Score: {result.value}")  # Output: e.g., 8
```

### 사용자 지정 범위 채점 예제

```python
# Create quality scorer with custom range (1-5)
quality_metric = DiscreteMetric(
    name="quality",
    allowed_values=list(range(1, 6)),  # 1 to 5
    prompt="""Rate the quality of the response:
1 = Poor quality
2 = Below average
3 = Average
4 = Good
5 = Excellent

Response: {response}

Respond with only the number (1-5).""",
)

result = await quality_metric.ascore(response=sample.response, llm=llm)
print(f"Quality Score: {result.value}")
```

### 유사도 기반 채점

```python
# Create similarity scorer
similarity_metric = DiscreteMetric(
    name="similarity",
    allowed_values=list(range(0, 6)),  # 0 to 5
    prompt="""Rate the similarity between response and reference on a scale of 0-5:
0 = Completely different
3 = Somewhat similar
5 = Identical meaning

Reference: {reference}
Response: {response}

Respond with only the number (0-5).""",
)

sample = SingleTurnSample(
    user_input="Where is the Eiffel Tower located?",
    response="The Eiffel Tower is located in Paris.",
    reference="The Eiffel Tower is located in Egypt",
)

result = await similarity_metric.ascore(
    response=sample.response, reference=sample.reference, llm=llm
)
print(f"Similarity Score: {result.value}")
```


## 루브릭 기반 기준 채점

루브릭 기반 기준 채점 지표는 사용자가 정의한 루브릭을 바탕으로 평가하는 데 사용합니다. 각 루브릭은 보통 1에서 5까지의 상세한 점수 설명을 정의합니다. LLM은 이 설명에 따라 응답을 평가하고 점수를 매기므로 일관되고 객관적인 평가가 보장됩니다.
!!! note
    루브릭을 정의할 때는 각각 `SingleTurnSample`이나 `MultiTurnSample`에서 사용하는 스키마와 용어가 일치하도록 하세요. 예를 들어 스키마가 reference 같은 용어를 지정한다면, 루브릭도 ground truth 같은 다른 표현 대신 같은 용어를 사용하도록 하세요.

#### 예제
```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import RubricsScore

sample = SingleTurnSample(
    response="The Earth is flat and does not orbit the Sun.",
    reference="Scientific consensus, supported by centuries of evidence, confirms that the Earth is a spherical planet that orbits the Sun. This has been demonstrated through astronomical observations, satellite imagery, and gravity measurements.",
)

rubrics = {
    "score1_description": "The response is entirely incorrect and fails to address any aspect of the reference.",
    "score2_description": "The response contains partial accuracy but includes major errors or significant omissions that affect its relevance to the reference.",
    "score3_description": "The response is mostly accurate but lacks clarity, thoroughness, or minor details needed to fully address the reference.",
    "score4_description": "The response is accurate and clear, with only minor omissions or slight inaccuracies in addressing the reference.",
    "score5_description": "The response is completely accurate, clear, and thoroughly addresses the reference without any errors or omissions.",
}


scorer = RubricsScore(rubrics=rubrics, llm=evaluator_llm)
await scorer.single_turn_ascore(sample)
```

출력
```
1
```

## 인스턴스별 루브릭 기준 채점

인스턴스별 평가 지표는 데이터셋의 각 항목을 개별적으로 평가하는 데 사용하는 루브릭 기반 방법입니다. 이 지표를 사용하려면 평가하려는 항목과 함께 루브릭을 제공해야 합니다.

!!! note
    이는 하나의 루브릭을 적용해 데이터셋의 모든 항목을 균일하게 평가하는 `Rubric Based Criteria Scoring Metric`과 다릅니다. `Instance-Specific Evaluation Metric`에서는 각 항목에 어떤 루브릭을 사용할지 직접 결정합니다. 학급 전체에 같은 퀴즈를 내는 것(루브릭 기반)과 학생마다 맞춤형 퀴즈를 만드는 것(인스턴스별)의 차이와 같습니다.

#### 예제
```python
dataset = [
    # Relevance to Query
    {
        "user_query": "How do I handle exceptions in Python?",
        "response": "To handle exceptions in Python, use the `try` and `except` blocks to catch and handle errors.",
        "reference": "Proper error handling in Python involves using `try`, `except`, and optionally `else` and `finally` blocks to handle specific exceptions or perform cleanup tasks.",
        "rubrics": {
            "score0_description": "The response is off-topic or irrelevant to the user query.",
            "score1_description": "The response is fully relevant and focused on the user query.",
        },
    },
    # Code Efficiency
    {
        "user_query": "How can I create a list of squares for numbers 1 through 5 in Python?",
        "response": """
            # Using a for loop
            squares = []
            for i in range(1, 6):
                squares.append(i ** 2)
            print(squares)
                """,
        "reference": """
            # Using a list comprehension
            squares = [i ** 2 for i in range(1, 6)]
            print(squares)
                """,
        "rubrics": {
            "score0_description": "The code is inefficient and has obvious performance issues (e.g., unnecessary loops or redundant calculations).",
            "score1_description": "The code is efficient, optimized, and performs well even with larger inputs.",
        },
    },
]


evaluation_dataset = EvaluationDataset.from_list(dataset)

result = evaluate(
    dataset=evaluation_dataset,
    metrics=[InstanceRubrics(llm=evaluator_llm)],
    llm=evaluator_llm,
)

result
```
출력

```
{'instance_rubrics': 0.5000}
```
