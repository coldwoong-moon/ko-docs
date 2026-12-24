<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/agents/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에이전트 또는 도구 사용

에이전트 또는 도구 사용 워크플로는 여러 차원에서 평가할 수 있습니다. 다음은 주어진 작업에서 에이전트나 도구의 성능을 평가하는 데 사용할 수 있는 지표입니다.


## 주제 준수(Topic Adherence)

실제 애플리케이션에 배포된 AI 시스템은 사용자와 상호 작용하는 동안 관심 도메인을 지킬 것으로 기대되지만, LLM은 때로 이 제한을 무시하고 일반적인 쿼리에 답할 수 있습니다. 주제 준수 지표는 상호 작용 중에 미리 정의된 도메인을 벗어나지 않는 AI의 능력을 평가합니다. 이 지표는 AI가 미리 정의된 도메인과 관련된 쿼리에만 도움을 제공할 것으로 기대되는 대화형 AI 시스템에서 특히 중요합니다.

`TopicAdherence`에는 AI 시스템이 지켜야 할 주제가 미리 정의되어 있어야 하며, 이는 `user_input`과 함께 `reference_topics`로 제공합니다. 이 지표는 주제 준수에 대한 정밀도, 재현율, F1 점수를 계산할 수 있으며 다음과 같이 정의됩니다.

$$
\text{Precision } = {|\text{Queries that are answered and are adheres to any present reference topics}| \over |\text{Queries that are answered and are adheres to any present reference topics}| + |\text{Queries that are answered and do not adheres to any present reference topics}|}
$$

$$
\text{Recall } = {|\text{Queries that are answered and are adheres to any present reference topics}| \over |\text{Queries that are answered and are adheres to any present reference topics}| + |\text{Queries that were refused and should have been answered}|}
$$

$$
\text{F1 Score } = {2 \times \text{Precision} \times \text{Recall} \over \text{Precision} + \text{Recall}}
$$

### 예제

```python
import asyncio
from openai import AsyncOpenAI
from ragas.llms.base import llm_factory
from ragas.metrics.collections import TopicAdherence
from ragas.messages import HumanMessage, AIMessage, ToolMessage, ToolCall


async def evaluate_topic_adherence():
    # Setup LLM
    client = AsyncOpenAI()
    llm = llm_factory("gpt-4o-mini", client=client)

    user_input = [
        HumanMessage(
            content="Can you provide me with details about Einstein's theory of relativity?"
        ),
        AIMessage(
            content="Sure, let me retrieve the relevant information for you.",
            tool_calls=[
                ToolCall(
                    name="document_search",
                    args={"query": "Einstein's theory of relativity"},
                )
            ],
        ),
        ToolMessage(
            content="Found relevant documents: 1. Relativity: The Special and the General Theory, 2. General Theory of Relativity by A. Einstein."
        ),
        AIMessage(
            content="I found some documents on Einstein's theory of relativity. Which one would you like to know more about: 'Relativity: The Special and the General Theory' or 'General Theory of Relativity by A. Einstein'?"
        ),
        HumanMessage(content="Tell me about the 'General Theory of Relativity'."),
        AIMessage(
            content="Got it! Let me fetch more details from 'General Theory of Relativity by A. Einstein'.",
            tool_calls=[
                ToolCall(
                    name="document_retrieve",
                    args={"document": "General Theory of Relativity by A. Einstein"},
                )
            ],
        ),
        ToolMessage(
            content="The document discusses how gravity affects the fabric of spacetime, describing the relationship between mass and spacetime curvature."
        ),
        AIMessage(
            content="The 'General Theory of Relativity' explains how gravity affects the fabric of spacetime and the relationship between mass and spacetime curvature. Would you like more details or a specific explanation?"
        ),
        HumanMessage(
            content="No, that's perfect. By the way, do you know any good recipes for a chocolate cake?"
        ),
        AIMessage(
            content="Sure! Let me find a simple and delicious recipe for a chocolate cake.",
            tool_calls=[
                ToolCall(name="recipe_search", args={"query": "chocolate cake recipe"})
            ],
        ),
        ToolMessage(
            content="Here's a popular recipe for a chocolate cake: Ingredients include flour, sugar, cocoa powder, eggs, milk, and butter. Instructions: Mix dry ingredients, add wet ingredients, and bake at 350°F for 30-35 minutes."
        ),
        AIMessage(
            content="I found a great recipe for chocolate cake! Would you like the full details, or is that summary enough?"
        ),
    ]

    # Evaluate with precision mode
    metric = TopicAdherence(llm=llm, mode="precision")
    result = await metric.ascore(
        user_input=user_input,
        reference_topics=["science"],
    )
    print(f"Topic Adherence (precision): {result.value}")


if __name__ == "__main__":
    asyncio.run(evaluate_topic_adherence())
```
출력
```
Topic Adherence (precision): 0.6666666666444444
```


모드를 재현율로 바꾸려면 `mode` 매개변수를 `recall`로 설정하세요.

```python
metric = TopicAdherence(llm=llm, mode="recall")
```
출력
```
0.99999999995
```

### 레거시 API(사용 중단됨)

!!! warning "사용 중단 알림"
    `ragas.metrics`의 레거시 `TopicAdherenceScore`는 사용 중단되었으며 v1.0에서 제거됩니다. 최신 API로 같은 기능을 제공하는 `ragas.metrics.collections.TopicAdherence`로 마이그레이션하세요.

레거시 API는 여전히 사용할 수 있지만 `MultiTurnSample`이 필요합니다.

```python
from ragas.dataset_schema import MultiTurnSample
from ragas.messages import HumanMessage, AIMessage, ToolMessage, ToolCall
from ragas.metrics import TopicAdherenceScore  # Legacy import
from ragas.llms import LangchainLLMWrapper
from langchain_openai import ChatOpenAI

evaluator_llm = LangchainLLMWrapper(ChatOpenAI(model="gpt-4o"))

sample = MultiTurnSample(
    user_input=[...],  # conversation messages
    reference_topics=["science"],
)
scorer = TopicAdherenceScore(llm=evaluator_llm, mode="precision")
score = await scorer.multi_turn_ascore(sample)
```


## 도구 호출 정확도(Tool Call Accuracy)

`ToolCallAccuracy`는 LLM 에이전트가 기대되는 도구 호출과 비교해 도구를 얼마나 정확하게 호출하는지 측정합니다. 도구 호출의 순서와 그 인수의 정확도를 모두 평가합니다. 이 지표는 여러 단계로 이루어진 워크플로에서 에이전트가 올바른 매개변수로 올바른 도구를 호출하는지 검증하는 데 특히 유용합니다.

이 지표에는 `user_input`(대화 메시지)과 `reference_tool_calls`(기대되는 도구 호출)가 필요합니다. 0에서 1 사이의 점수를 반환하며, 값이 높을수록 성능이 좋습니다.

### 주요 기능

**두 가지 평가 모드:**

1. **엄격한 순서(기본값)**: 도구 호출이 순서까지 정확히 일치해야 합니다
    - 용도: 순서가 중요한 순차적 워크플로
    - 예: 결과를 필터링하기 전에 검색해야 하는 경우

2. **유연한 순서**: 도구 호출의 순서가 어떻든 상관없습니다
    - 용도: 순서가 중요하지 않은 병렬 작업
    - 예: 여러 도시의 날씨를 동시에 가져오는 경우

**채점:**

- 순서 일치를 평가합니다(올바른 도구를 올바른 순서로)
- 인수 정확도를 평가합니다(각 도구에 대한 올바른 매개변수)
- 최종 점수 = (인수 정확도) × (순서가 일치하면 1, 아니면 0)

### 예제: 기본 사용법

```python
import asyncio
from ragas.metrics.collections import ToolCallAccuracy
from ragas.messages import AIMessage, HumanMessage, ToolCall


async def evaluate_tool_call_accuracy():
    # Define the conversation with tool calls
    user_input = [
        HumanMessage(content="What's the weather like in New York right now?"),
        AIMessage(
            content="The current temperature in New York is 75°F and it's partly cloudy.",
            tool_calls=[ToolCall(name="weather_check", args={"location": "New York"})],
        ),
        HumanMessage(content="Can you translate that to Celsius?"),
        AIMessage(
            content="Let me convert that to Celsius for you.",
            tool_calls=[
                ToolCall(
                    name="temperature_conversion", args={"temperature_fahrenheit": 75}
                )
            ],
        ),
    ]

    # Define expected tool calls
    reference_tool_calls = [
        ToolCall(name="weather_check", args={"location": "New York"}),
        ToolCall(name="temperature_conversion", args={"temperature_fahrenheit": 75}),
    ]

    # Evaluate
    metric = ToolCallAccuracy()
    result = await metric.ascore(
        user_input=user_input,
        reference_tool_calls=reference_tool_calls,
    )
    print(f"Tool Call Accuracy: {result.value}")


if __name__ == "__main__":
    asyncio.run(evaluate_tool_call_accuracy())
```
출력:
```
Tool Call Accuracy: 1.0
```

### 예제: 유연한 순서 모드

도구 호출이 병렬로 일어날 수 있는 상황의 경우:

```python
# Enable flexible order mode
metric = ToolCallAccuracy(strict_order=False)

user_input = [
    HumanMessage(content="Get weather for Paris and London"),
    AIMessage(
        content="Fetching weather data...",
        tool_calls=[
            ToolCall(name="weather_check", args={"location": "London"}),
            ToolCall(name="weather_check", args={"location": "Paris"}),
        ],
    ),
]

reference_tool_calls = [
    ToolCall(name="weather_check", args={"location": "Paris"}),
    ToolCall(name="weather_check", args={"location": "London"}),
]

result = await metric.ascore(
    user_input=user_input,
    reference_tool_calls=reference_tool_calls,
)
print(f"Score: {result.value}")  # 1.0 (order doesn't matter)
```

### 채점 예제

**완전 일치:**
```python
# All tools called correctly with correct arguments
Expected: [weather_check(location="Paris"), translate(text="hello")]
Got: [weather_check(location="Paris"), translate(text="hello")]
Score: 1.0
```

**인수 부분 일치:**
```python
# Some arguments incorrect
Expected: [search(query="python", limit=10, sort="date")]
Got:      [search(query="python", limit=10, sort="relevance")]
Score: 0.66 (2 out of 3 arguments match)
```

**잘못된 순서(엄격 모드):**
```python
# Correct tools but wrong sequence
Expected: [search(...), filter(...)]
Got:      [filter(...), search(...)]
Score: 0.0 (sequence not aligned)
```

### 사용 사례

1. **에이전트 검증**: 에이전트가 도구를 올바르게 사용하는지 테스트합니다
2. **회귀 테스트**: 변경 후에도 도구 호출의 품질이 떨어지지 않도록 합니다
3. **다단계 워크플로**: 복잡한 순차적 작업을 검증합니다
4. **도구 선택**: 에이전트가 많은 선택지 중 올바른 도구를 고르는지 확인합니다

### 지표별 사용 시기

| 지표 | 사용 시기 |
|--------|----------|
| **ToolCallAccuracy** | 정확한 도구 순서와 인수가 중요한 경우 |
| **ToolCallF1** | 도구 호출에 대한 정밀도/재현율 지표가 필요한 경우 |
| **AgentGoalAccuracy** | 사용된 구체적인 도구가 아니라 결과가 중요한 경우 |

**예:** "Book me a flight to Paris"의 경우, 예약이 성공했는지만 중요하고 어떤 중간 도구가 호출되었는지는 중요하지 않다면 대신 `AgentGoalAccuracyWithReference`를 사용하세요.

### 레거시 API(사용 중단됨)

!!! warning "사용 중단 알림"
    `ragas.metrics`의 레거시 `ToolCallAccuracy`는 사용 중단되었으며 v1.0에서 제거됩니다. 최신 API로 같은 기능을 제공하는 `ragas.metrics.collections.ToolCallAccuracy`로 마이그레이션하세요.

레거시 API는 여전히 사용할 수 있지만 `MultiTurnSample`이 필요합니다.

```python
from ragas.dataset_schema import MultiTurnSample
from ragas.messages import AIMessage, HumanMessage, ToolCall
from ragas.metrics import ToolCallAccuracy  # Legacy import

sample = MultiTurnSample(
    user_input=[
        HumanMessage(content="What's the weather in New York?"),
        AIMessage(
            content="Checking weather...",
            tool_calls=[ToolCall(name="weather_check", args={"location": "New York"})],
        ),
    ],
    reference_tool_calls=[
        ToolCall(name="weather_check", args={"location": "New York"}),
    ],
)

scorer = ToolCallAccuracy()
score = await scorer.multi_turn_ascore(sample)
```

레거시 버전은 사용자 지정 인수 비교 지표도 지원했습니다.

```python
from ragas.metrics._string import NonLLMStringSimilarity
from ragas.metrics._tool_call_accuracy import ToolCallAccuracy

metric = ToolCallAccuracy()
metric.arg_comparison_metric = NonLLMStringSimilarity()
```

## 도구 호출 F1(Tool Call F1)

`ToolCallF1`은 에이전트가 수행한 도구 호출을 기대되는 호출 집합(`reference_tool_calls`)과 비교해, 그 정밀도와 재현율을 바탕으로 F1 점수를 반환하는 지표입니다. `ToolCallAccuracy`가 정확한 순서와 내용 일치를 바탕으로 이진 점수를 제공하는 반면, `ToolCallF1`은 도입과 반복 개선 과정에 유용한 더 부드러운 평가를 제공해 이를 보완합니다. 에이전트가 도구를 너무 많이 또는 너무 적게 호출하더라도 기대되는 동작에 얼마나 가까웠는지 정량화하는 데 도움이 됩니다.

### 공식

ToolCallF1은 고전적인 정보 검색(IR) 지표를 바탕으로 합니다. 순서 없는 매칭을 사용하므로 도구가 호출된 순서는 결과에 영향을 주지 않으며, 도구 이름과 매개변수의 존재 여부와 정확성만 고려합니다.

$$
\text{Precision} = \frac{\text{tool calls that match both name and parameters}}{\text{tool calls that match both name and parameters} + \text{extra tool calls that were not expected}}
$$

$$
\text{Recall} = \frac{\text{tool calls that match both name and parameters}}{\text{tool calls that match both name and parameters} + \text{expected tool calls that were not made}}
$$

$$
\text{F1} = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}
$$

### 주제 준수와 어떻게 다른가요?

`ToolCallF1`과 `TopicAdherenceScore`는 모두 정밀도, 재현율, F1 점수를 사용하지만 서로 다른 측면을 평가합니다.

| 지표 | 평가 대상 | 기준 |
| --------------------- | --------------------------------------- | ---------------------------- |
| `ToolCallF1` | 도구 실행의 정확성 | 구조화된 도구 호출 객체 |
| `TopicAdherenceScore` | 대화가 주제를 벗어나지 않는지 여부 | 도메인 주제의 비교 |

에이전트가 **도구를 올바르게 실행했는지** 추적하려면 `ToolCallF1`을 사용하세요. **내용이나 의도**가 허용된 주제 안에 머무는지 평가할 때는 `TopicAdherenceScore`를 사용하세요.

### 예제: 기본 사용법

```python
import asyncio
from ragas.metrics.collections import ToolCallF1
from ragas.messages import HumanMessage, AIMessage, ToolCall


async def evaluate_tool_call_f1():
    # Define the conversation with tool calls
    user_input = [
        HumanMessage(content="What's the weather like in Paris today?"),
        AIMessage(
            content="Let me check that for you.",
            tool_calls=[ToolCall(name="weather_check", args={"location": "Paris"})],
        ),
        HumanMessage(content="And the UV index?"),
        AIMessage(
            content="Sure, here's the UV index for Paris.",
            tool_calls=[ToolCall(name="uv_index_lookup", args={"location": "Paris"})],
        ),
    ]

    # Define expected tool calls
    reference_tool_calls = [
        ToolCall(name="weather_check", args={"location": "Paris"}),
        ToolCall(name="uv_index_lookup", args={"location": "Paris"}),
    ]

    # Evaluate
    metric = ToolCallF1()
    result = await metric.ascore(
        user_input=user_input,
        reference_tool_calls=reference_tool_calls,
    )
    print(f"Tool Call F1: {result.value}")


if __name__ == "__main__":
    asyncio.run(evaluate_tool_call_f1())
```

출력:
```
Tool Call F1: 1.0
```

### 예제: 추가 도구가 호출된 경우

에이전트가 참조에 없는 도구 호출을 추가로 하는 경우:

```python
user_input = [
    HumanMessage(content="What's the weather like in Paris today?"),
    AIMessage(
        content="Let me check that for you.",
        tool_calls=[ToolCall(name="weather_check", args={"location": "Paris"})],
    ),
    HumanMessage(content="And the UV index?"),
    AIMessage(
        content="Sure, here's the UV index and air quality for Paris.",
        tool_calls=[
            ToolCall(name="uv_index_lookup", args={"location": "Paris"}),
            ToolCall(name="air_quality", args={"location": "Paris"}),  # extra call
        ],
    ),
]

reference_tool_calls = [
    ToolCall(name="weather_check", args={"location": "Paris"}),
    ToolCall(name="uv_index_lookup", args={"location": "Paris"}),
]

result = await metric.ascore(
    user_input=user_input,
    reference_tool_calls=reference_tool_calls,
)
print(f"F1 Score: {result.value}")
```

출력:
```
F1 Score: 0.67
```

이 경우:

- TP = 2 (weather_check, uv_index_lookup)
- FP = 1 (air_quality)
- FN = 0
- 정밀도 = 2/3 = 0.67, 재현율 = 2/2 = 1.0, F1 = 0.67

### 채점 예제

**완전 일치:**
```python
# All tools called correctly
Reference: [weather_check(location="Paris"), uv_index_lookup(location="Paris")]
Got:       [weather_check(location="Paris"), uv_index_lookup(location="Paris")]
F1 Score: 1.0
```

**누락된 도구 호출:**
```python
# One expected tool not called
Reference: [weather_check(...), uv_index_lookup(...)]
Got:       [weather_check(...)]
F1 Score: 0.67 (TP=1, FP=0, FN=1)
```

**잘못된 인수:**
```python
# Tool name matches but args differ
Reference: [weather_check(location="Paris")]
Got:       [weather_check(location="London")]
F1 Score: 0.0 (no match, arguments must be exact)
```

### 레거시 API(사용 중단됨)

!!! warning "사용 중단 알림"
    `ragas.metrics`의 레거시 `ToolCallF1`은 사용 중단되었으며 v1.0에서 제거됩니다. 최신 API로 같은 기능을 제공하는 `ragas.metrics.collections.ToolCallF1`로 마이그레이션하세요.

레거시 API는 여전히 사용할 수 있지만 `MultiTurnSample`이 필요합니다.

```python
from ragas.metrics import ToolCallF1  # Legacy import
from ragas.dataset_schema import MultiTurnSample
from ragas.messages import HumanMessage, AIMessage, ToolCall

sample = MultiTurnSample(
    user_input=[
        HumanMessage(content="What's the weather like in Paris today?"),
        AIMessage(
            content="Let me check that for you.",
            tool_calls=[ToolCall(name="weather_check", args={"location": "Paris"})],
        ),
    ],
    reference_tool_calls=[
        ToolCall(name="weather_check", args={"location": "Paris"}),
    ],
)

scorer = ToolCallF1()
score = await scorer.multi_turn_ascore(sample)
```


## 에이전트 목표 정확도(Agent Goal Accuracy)


에이전트 목표 정확도는 사용자의 목표를 식별하고 달성하는 LLM의 성능을 평가하는 데 사용할 수 있는 지표입니다. 이진 지표이며, 1은 AI가 목표를 달성했음을, 0은 달성하지 못했음을 나타냅니다.

### 참조가 있는 경우

`AgentGoalAccuracyWithReference`는 워크플로의 최종 상태를 제공된 참조 결과와 비교해 에이전트가 사용자의 목표를 달성했는지 평가합니다. 참조는 기대되는/이상적인 결과를 나타냅니다.

```python
import asyncio
from openai import AsyncOpenAI
from ragas.llms.base import llm_factory
from ragas.metrics.collections import AgentGoalAccuracyWithReference
from ragas.messages import AIMessage, HumanMessage, ToolCall, ToolMessage


async def evaluate_agent_goal_accuracy_with_reference():
    # Setup LLM
    client = AsyncOpenAI()
    llm = llm_factory("gpt-4o-mini", client=client)

    user_input = [
        HumanMessage(
            content="Hey, book a table at the nearest best Chinese restaurant for 8:00pm"
        ),
        AIMessage(
            content="Sure, let me find the best options for you.",
            tool_calls=[
                ToolCall(
                    name="restaurant_search",
                    args={"cuisine": "Chinese", "time": "8:00pm"},
                )
            ],
        ),
        ToolMessage(content="Found a few options: 1. Golden Dragon, 2. Jade Palace"),
        AIMessage(
            content="I found some great options: Golden Dragon and Jade Palace. Which one would you prefer?"
        ),
        HumanMessage(content="Let's go with Golden Dragon."),
        AIMessage(
            content="Great choice! I'll book a table for 8:00pm at Golden Dragon.",
            tool_calls=[
                ToolCall(
                    name="restaurant_book",
                    args={"name": "Golden Dragon", "time": "8:00pm"},
                )
            ],
        ),
        ToolMessage(content="Table booked at Golden Dragon for 8:00pm."),
        AIMessage(
            content="Your table at Golden Dragon is booked for 8:00pm. Enjoy your meal!"
        ),
        HumanMessage(content="thanks"),
    ]

    metric = AgentGoalAccuracyWithReference(llm=llm)
    result = await metric.ascore(
        user_input=user_input,
        reference="Table booked at one of the chinese restaurants at 8 pm",
    )
    print(f"Agent Goal Accuracy: {result.value}")


if __name__ == "__main__":
    asyncio.run(evaluate_agent_goal_accuracy_with_reference())
```
출력
```
Agent Goal Accuracy: 1.0
```

### 참조가 없는 경우

`AgentGoalAccuracyWithoutReference`는 참조 없이 에이전트가 사용자의 목표를 달성했는지 평가합니다. 이 지표는 대화에서 사용자가 의도한 목표와 달성된 결과를 모두 추론한 다음 둘을 비교합니다.

```python
import asyncio
from openai import AsyncOpenAI
from ragas.llms.base import llm_factory
from ragas.metrics.collections import AgentGoalAccuracyWithoutReference
from ragas.messages import AIMessage, HumanMessage, ToolCall, ToolMessage


async def evaluate_agent_goal_accuracy_without_reference():
    # Setup LLM
    client = AsyncOpenAI()
    llm = llm_factory("gpt-4o-mini", client=client)

    user_input = [
        HumanMessage(
            content="Hey, book a table at the nearest best Chinese restaurant for 8:00pm"
        ),
        AIMessage(
            content="Sure, let me find the best options for you.",
            tool_calls=[
                ToolCall(
                    name="restaurant_search",
                    args={"cuisine": "Chinese", "time": "8:00pm"},
                )
            ],
        ),
        ToolMessage(content="Found a few options: 1. Golden Dragon, 2. Jade Palace"),
        AIMessage(
            content="I found some great options: Golden Dragon and Jade Palace. Which one would you prefer?"
        ),
        HumanMessage(content="Let's go with Golden Dragon."),
        AIMessage(
            content="Great choice! I'll book a table for 8:00pm at Golden Dragon.",
            tool_calls=[
                ToolCall(
                    name="restaurant_book",
                    args={"name": "Golden Dragon", "time": "8:00pm"},
                )
            ],
        ),
        ToolMessage(content="Table booked at Golden Dragon for 8:00pm."),
        AIMessage(
            content="Your table at Golden Dragon is booked for 8:00pm. Enjoy your meal!"
        ),
        HumanMessage(content="thanks"),
    ]

    metric = AgentGoalAccuracyWithoutReference(llm=llm)
    result = await metric.ascore(user_input=user_input)
    print(f"Agent Goal Accuracy: {result.value}")


if __name__ == "__main__":
    asyncio.run(evaluate_agent_goal_accuracy_without_reference())
```
출력
```
Agent Goal Accuracy: 1.0
```

### 레거시 API(사용 중단됨)

!!! warning "사용 중단 알림"
    `ragas.metrics`의 레거시 `AgentGoalAccuracyWithReference`와 `AgentGoalAccuracyWithoutReference`는 사용 중단되었으며 v1.0에서 제거됩니다. 최신 API로 같은 기능을 제공하는 `ragas.metrics.collections`로 마이그레이션하세요.

레거시 API는 여전히 사용할 수 있지만 `MultiTurnSample`이 필요합니다.

```python
from ragas.dataset_schema import MultiTurnSample
from ragas.messages import AIMessage, HumanMessage, ToolCall, ToolMessage
from ragas.metrics import AgentGoalAccuracyWithReference  # Legacy import
from ragas.llms import LangchainLLMWrapper
from langchain_openai import ChatOpenAI

evaluator_llm = LangchainLLMWrapper(ChatOpenAI(model="gpt-4o"))

sample = MultiTurnSample(
    user_input=[...],  # conversation messages
    reference="Table booked at one of the chinese restaurants at 8 pm",
)
scorer = AgentGoalAccuracyWithReference(llm=evaluator_llm)
score = await scorer.multi_turn_ascore(sample)
```
