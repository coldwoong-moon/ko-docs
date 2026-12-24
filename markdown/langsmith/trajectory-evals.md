<!-- 원문: https://docs.langchain.com/langsmith/trajectory-evals | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 궤적 평가로 에이전트 평가하기

에이전트의 많은 동작은 실제 LLM을 사용할 때만 드러납니다. 에이전트가 어떤 도구를 호출하기로 결정하는지, 응답의 형식을 어떻게 지정하는지, 프롬프트 수정이 전체 실행 궤적에 영향을 주는지 등이 그렇습니다. LangChain의 [`agentevals`](https://github.com/langchain-ai/agentevals) 패키지는 실제 모델로 에이전트 궤적을 테스트하도록 특별히 설계된 평가자를 제공합니다.

!!! note

    이 안내에서는 궤적 평가를 위해 LangSmith와 통합되는 오픈 소스 [LangChain](https://docs.langchain.com/oss/python/langchain/overview) `agentevals` 패키지를 설명합니다.

AgentEvals를 사용하면 *궤적 일치*를 수행하거나 *LLM 판정자*를 사용해 에이전트의 궤적(도구 호출을 포함한 정확한 메시지 시퀀스)을 평가할 수 있습니다.

- **[궤적 일치](#trajectory-match-evaluator)**

    주어진 입력에 대한 참조 궤적을 하드코딩하고 단계별 비교로 실행을 검증합니다.

    예상 동작을 알고 있는 잘 정의된 워크플로를 테스트하는 데 이상적입니다. 어떤 도구를 어떤 순서로 호출해야 하는지에 대한 구체적인 기대가 있을 때 사용하세요. 이 방식은 추가 LLM 호출이 필요하지 않으므로 결정적이고 빠르며 비용 효율적입니다.

- **[LLM-as-judge](#llm-as-judge-evaluator)**

    LLM을 사용해 에이전트의 실행 궤적을 정성적으로 검증합니다. "판정자" LLM이 프롬프트 루브릭(참조 궤적을 포함할 수 있음)에 비추어 에이전트의 결정을 검토합니다.

    더 유연하고 효율성이나 적절성 같은 미묘한 측면을 평가할 수 있지만, LLM 호출이 필요하고 덜 결정적입니다. 엄격한 도구 호출이나 순서 요구 사항 없이 에이전트 궤적의 전반적인 품질과 합리성을 평가하려는 경우에 사용하세요.

## AgentEvals 설치하기

=== "Python"

    ```bash
    pip install agentevals
    ```

또는 [AgentEvals 저장소](https://github.com/langchain-ai/agentevals)를 직접 복제합니다.

## 궤적 일치 평가자

AgentEvals는 에이전트의 궤적을 참조 궤적과 대조하기 위해 Python에서는 `create_trajectory_match_evaluator` 함수를, TypeScript에서는 `createTrajectoryMatchEvaluator`를 제공합니다.

다음 모드를 사용할 수 있습니다.

| 모드 | 설명 | 사용 사례 |
|------|-------------|----------|
| [`strict`](#strict-match) | 메시지와 도구 호출이 같은 순서로 정확히 일치 | 특정 시퀀스 테스트(예: 인가 전에 정책 조회) |
| [`unordered`](#unordered-match) | 같은 도구 호출을 어떤 순서로든 허용 | 순서가 중요하지 않은 정보 검색 확인 |
| [`subset`](#subset-and-superset-match) | 에이전트가 참조에 있는 도구만 호출(추가 도구 없음) | 에이전트가 예상 범위를 벗어나지 않는지 확인 |
| [`superset`](#subset-and-superset-match) | 에이전트가 최소한 참조 도구를 호출(추가 도구 허용) | 필요한 최소 작업이 수행되는지 확인 |

### 엄격한 일치

`strict` 모드는 궤적에 같은 도구 호출이 있는 동일한 메시지가 같은 순서로 있는지 확인하지만, 메시지 내용의 차이는 허용합니다. 작업을 인가하기 전에 정책 조회를 요구하는 것처럼 특정 작업 순서를 강제해야 할 때 유용합니다.

=== "Python"

    ```python hl_lines="14 15 16"
    from langchain.agents import create_agent
    from langchain.tools import tool
    from langchain.messages import HumanMessage, AIMessage, ToolMessage
    from agentevals.trajectory.match import create_trajectory_match_evaluator

    @tool
    def get_weather(city: str):
        """Get weather information for a city."""
        return f"It's 75 degrees and sunny in {city}."

    agent = create_agent("gpt-6.1-sol", tools=[get_weather])

    evaluator = create_trajectory_match_evaluator(
        trajectory_match_mode="strict",
    )

    def test_weather_tool_called_strict():
        result = agent.invoke({
            "messages": [HumanMessage(content="What's the weather in San Francisco?")]
        })

        reference_trajectory = [
            HumanMessage(content="What's the weather in San Francisco?"),
            AIMessage(content="", tool_calls=[
                {"id": "call_1", "name": "get_weather", "args": {"city": "San Francisco"}}
            ]),
            ToolMessage(content="It's 75 degrees and sunny in San Francisco.", tool_call_id="call_1"),
            AIMessage(content="The weather in San Francisco is 75 degrees and sunny."),
        ]

        evaluation = evaluator(
            outputs=result["messages"],
            reference_outputs=reference_trajectory
        )
        # {
        #     'key': 'trajectory_strict_match',
        #     'score': True,
        #     'comment': None,
        # }
        assert evaluation["score"] is True
    ```

### 순서 없는 일치

`unordered` 모드는 같은 도구 호출을 어떤 순서로든 허용합니다. 올바른 도구 집합이 호출되는지 확인하고 싶지만 순서는 중요하지 않을 때 유용합니다. 예를 들어 에이전트가 한 도시의 날씨와 행사를 모두 확인해야 하지만 순서는 상관없는 경우입니다.

=== "Python"

    ```python hl_lines="19 20 21"
    from langchain.agents import create_agent
    from langchain.tools import tool
    from langchain.messages import HumanMessage, AIMessage, ToolMessage
    from agentevals.trajectory.match import create_trajectory_match_evaluator

    @tool
    def get_weather(city: str):
        """Get weather information for a city."""
        return f"It's 75 degrees and sunny in {city}."

    @tool
    def get_events(city: str):
        """Get events happening in a city."""
        return f"Concert at the park in {city} tonight."

    agent = create_agent("gpt-6.1-sol", tools=[get_weather, get_events])

    evaluator = create_trajectory_match_evaluator(
        trajectory_match_mode="unordered",
    )

    def test_multiple_tools_any_order():
        result = agent.invoke({
            "messages": [HumanMessage(content="What's happening in SF today?")]
        })

        # Reference shows tools called in different order than actual execution
        reference_trajectory = [
            HumanMessage(content="What's happening in SF today?"),
            AIMessage(content="", tool_calls=[
                {"id": "call_1", "name": "get_events", "args": {"city": "SF"}},
                {"id": "call_2", "name": "get_weather", "args": {"city": "SF"}},
            ]),
            ToolMessage(content="Concert at the park in SF tonight.", tool_call_id="call_1"),
            ToolMessage(content="It's 75 degrees and sunny in SF.", tool_call_id="call_2"),
            AIMessage(content="Today in SF: 75 degrees and sunny with a concert at the park tonight."),
        ]

        evaluation = evaluator(
            outputs=result["messages"],
            reference_outputs=reference_trajectory,
        )
        # {
        #     'key': 'trajectory_unordered_match',
        #     'score': True,
        # }
        assert evaluation["score"] is True
    ```

### 부분집합과 상위집합 일치

`superset`과 `subset` 모드는 도구 호출의 순서보다 어떤 도구가 호출되는지에 초점을 두므로, 에이전트의 도구 호출이 참조와 얼마나 엄격하게 맞아야 하는지 제어할 수 있습니다.

- 실행에서 몇 가지 핵심 도구가 호출되는지 확인하려 하지만 에이전트가 다른 도구를 추가로 호출해도 괜찮다면 `superset` 모드를 사용합니다. 에이전트의 궤적에는 최소한 참조 궤적의 모든 도구 호출이 있어야 하며, 참조에 없는 도구 호출이 더 있을 수 있습니다.
- 에이전트가 참조에 있는 것 외에 관련 없거나 불필요한 도구를 호출하지 않았는지 확인해 에이전트의 효율성을 보장하려면 `subset` 모드를 사용합니다. 에이전트의 궤적에는 참조 궤적에 나타나는 도구 호출만 있어야 합니다.

다음 예제는 `superset` 모드를 보여 줍니다. 참조 궤적에는 `get_weather` 도구만 필요하지만 에이전트가 다른 도구를 추가로 호출할 수 있습니다.

=== "Python"

    ```python hl_lines="19 20 21"
    from langchain.agents import create_agent
    from langchain.tools import tool
    from langchain.messages import HumanMessage, AIMessage, ToolMessage
    from agentevals.trajectory.match import create_trajectory_match_evaluator

    @tool
    def get_weather(city: str):
        """Get weather information for a city."""
        return f"It's 75 degrees and sunny in {city}."

    @tool
    def get_detailed_forecast(city: str):
        """Get detailed weather forecast for a city."""
        return f"Detailed forecast for {city}: sunny all week."

    agent = create_agent("gpt-6.1-sol", tools=[get_weather, get_detailed_forecast])

    evaluator = create_trajectory_match_evaluator(
        trajectory_match_mode="superset",
    )

    def test_agent_calls_required_tools_plus_extra():
        result = agent.invoke({
            "messages": [HumanMessage(content="What's the weather in Boston?")]
        })

        # Reference only requires get_weather, but agent may call additional tools
        reference_trajectory = [
            HumanMessage(content="What's the weather in Boston?"),
            AIMessage(content="", tool_calls=[
                {"id": "call_1", "name": "get_weather", "args": {"city": "Boston"}},
            ]),
            ToolMessage(content="It's 75 degrees and sunny in Boston.", tool_call_id="call_1"),
            AIMessage(content="The weather in Boston is 75 degrees and sunny."),
        ]

        evaluation = evaluator(
            outputs=result["messages"],
            reference_outputs=reference_trajectory,
        )
        # {
        #     'key': 'trajectory_superset_match',
        #     'score': True,
        #     'comment': None,
        # }
        assert evaluation["score"] is True
    ```

!!! info

    `tool_args_match_mode`(Python) 또는 `toolArgsMatchMode`(TypeScript) 프로퍼티와 `tool_args_match_overrides`(Python) 또는 `toolArgsMatchOverrides`(TypeScript) 프로퍼티를 설정해, 평가자가 실제 궤적과 참조의 도구 호출이 같은지 판단하는 방식을 사용자 지정할 수도 있습니다. 기본적으로 같은 도구에 같은 인수를 사용한 호출만 같다고 간주합니다. 자세한 내용은 [저장소](https://github.com/langchain-ai/agentevals?tab=readme-ov-file#tool-args-match-modes)를 참고하세요.

## LLM-as-judge 평가자

!!! note

    이 절에서는 `agentevals` 패키지의 궤적 전용 LLM-as-a-judge 평가자를 설명합니다. LangSmith의 범용 LLM-as-a-judge 평가자는 [LLM-as-a-judge 평가자](llm-as-judge.md)를 참고하세요.

LLM을 사용해 에이전트의 실행 경로를 평가할 수도 있습니다. 궤적 일치 평가자와 달리 참조 궤적이 필요하지 않지만, 있다면 제공할 수 있습니다.

### 참조 궤적 없이 사용하기

=== "Python"

    ```python hl_lines="14 15 16 17"
    from langchain.agents import create_agent
    from langchain.tools import tool
    from langchain.messages import HumanMessage, AIMessage, ToolMessage
    from agentevals.trajectory.llm import create_trajectory_llm_as_judge, TRAJECTORY_ACCURACY_PROMPT

    @tool
    def get_weather(city: str):
        """Get weather information for a city."""
        return f"It's 75 degrees and sunny in {city}."

    agent = create_agent("gpt-6.1-sol", tools=[get_weather])

    evaluator = create_trajectory_llm_as_judge(
        model="openai:gpt-5.4-mini",
        prompt=TRAJECTORY_ACCURACY_PROMPT,
    )

    def test_trajectory_quality():
        result = agent.invoke({
            "messages": [HumanMessage(content="What's the weather in Seattle?")]
        })

        evaluation = evaluator(
            outputs=result["messages"],
        )
        # {
        #     'key': 'trajectory_accuracy',
        #     'score': True,
        #     'comment': 'The provided agent trajectory is reasonable...'
        # }
        assert evaluation["score"] is True
    ```

### 참조 궤적과 함께 사용하기

참조 궤적이 있으면 프롬프트에 변수를 하나 더 추가하고 참조 궤적을 전달할 수 있습니다. 아래에서는 미리 만들어진 `TRAJECTORY_ACCURACY_PROMPT_WITH_REFERENCE` 프롬프트를 사용하고 `reference_outputs` 변수를 설정합니다.

=== "Python"

    ```python
    evaluator = create_trajectory_llm_as_judge(
        model="openai:gpt-5.4-mini",
        prompt=TRAJECTORY_ACCURACY_PROMPT_WITH_REFERENCE,
    )
    evaluation = evaluator(
        outputs=result["messages"],
        reference_outputs=reference_trajectory,
    )
    ```

!!! info

    LLM이 궤적을 평가하는 방식을 더 자세히 설정하려면 [저장소](https://github.com/langchain-ai/agentevals?tab=readme-ov-file#trajectory-llm-as-judge)를 방문하세요.

## 비동기 지원(Python)

모든 `agentevals` 평가자는 Python asyncio를 지원합니다. 팩토리 함수를 사용하는 평가자의 비동기 버전은 함수 이름에서 `create_` 뒤에 `async`를 추가하면 사용할 수 있습니다.

다음은 비동기 판정자와 평가자를 사용하는 예제입니다.

```python
from agentevals.trajectory.llm import create_async_trajectory_llm_as_judge, TRAJECTORY_ACCURACY_PROMPT
from agentevals.trajectory.match import create_async_trajectory_match_evaluator

async_judge = create_async_trajectory_llm_as_judge(
    model="openai:gpt-5.4-mini",
    prompt=TRAJECTORY_ACCURACY_PROMPT,
)

async_evaluator = create_async_trajectory_match_evaluator(
    trajectory_match_mode="strict",
)

async def test_async_evaluation():
    result = await agent.ainvoke({
        "messages": [HumanMessage(content="What's the weather?")]
    })

    evaluation = await async_judge(outputs=result["messages"])
    assert evaluation["score"] is True
```
