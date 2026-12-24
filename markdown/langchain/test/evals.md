<!-- 원문: https://docs.langchain.com/oss/python/langchain/test/evals | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 평가

AgentEvals와 LangSmith에서 결정적 매칭이나 LLM 심사자 평가자를 사용해 에이전트 궤적을 평가합니다.

평가("eval")는 에이전트가 만들어 내는 메시지와 도구 호출의 시퀀스인 실행 궤적을 평가해 에이전트가 얼마나 잘 수행하는지 측정합니다. 기본적인 정확성을 검증하는 [통합 테스트](integration-testing.md)와 달리, 평가는 참조나 루브릭에 비추어 에이전트 동작에 점수를 매기므로 프롬프트, 도구, 모델을 변경할 때 회귀를 잡아내는 데 유용합니다.

평가자는 에이전트 출력(그리고 선택적으로 참조 출력)을 받아 점수를 반환하는 함수입니다.

```python
def evaluator(*, outputs: dict, reference_outputs: dict):
    output_messages = outputs["messages"]
    reference_messages = reference_outputs["messages"]
    score = compare_messages(output_messages, reference_messages)
    return {"key": "evaluator_score", "score": score}
```

[`agentevals`](https://github.com/langchain-ai/agentevals) 패키지는 에이전트 궤적을 위한 미리 만들어진 평가자를 제공합니다. **궤적 매칭**(결정적 비교)을 수행하거나 **LLM 심사자**(정성적 평가)를 사용해 평가할 수 있습니다.

| 접근법 | 사용 시점 |
|----------|-------------|
| [궤적 매칭](#trajectory-match-evaluator) | 기대하는 도구 호출을 알고 있고 빠르고 결정적이며 비용이 없는 검사를 원할 때 |
| [LLM 심사자](#llm-as-judge-evaluator) | 엄격한 기대치 없이 전반적인 품질과 추론을 평가하고 싶을 때 |

## AgentEvals 설치하기

=== "pip"

    ```bash
    pip install -U agentevals
    ```

=== "uv"

    ```bash
    uv add agentevals
    ```

또는 [AgentEvals 저장소](https://github.com/langchain-ai/agentevals)를 직접 복제하세요.

## 궤적 매칭 평가자

AgentEvals는 에이전트의 궤적을 참조와 매칭하는 `create_trajectory_match_evaluator` 함수를 제공합니다. 네 가지 모드가 있습니다.

| 모드 | 설명 | 사용 사례 |
|------|-------------|----------|
| `strict` | 메시지 구조와 도구 호출이 같은 순서로 정확히 일치(메시지 내용은 다를 수 있음) | 특정 시퀀스 테스트(예: 인가 전 정책 조회) |
| `unordered` | 메시지 구조와 도구 호출이 참조와 같지만 도구 호출의 순서는 상관없음 | 순서가 중요하지 않을 때 정보 검색 검증 |
| `subset` | 에이전트가 참조에 있는 도구만 호출(추가 도구 없음) | 에이전트가 기대 범위를 넘지 않는지 확인 |
| `superset` | 에이전트가 최소한 참조 도구를 호출(추가 도구 허용) | 최소한의 필수 동작이 수행되었는지 검증 |

아래 예제는 `get_weather` 도구가 있는 에이전트라는 공통 구성을 공유합니다.

```python
from langchain.agents import create_agent
from langchain.tools import tool
from langchain.messages import HumanMessage, AIMessage, ToolMessage
from agentevals.trajectory.match import create_trajectory_match_evaluator

@tool
def get_weather(city: str):
    """Get weather information for a city."""
    return f"It's 75 degrees and sunny in {city}."

agent = create_agent("claude-sonnet-4-6", tools=[get_weather])
```

??? note "엄격한 매칭"

    `strict` 모드는 궤적이 같은 순서로 동일한 메시지와 같은 도구 호출을 담고 있는지 확인하며, 메시지 내용의 차이는 허용합니다. 동작을 인가하기 전에 정책 조회를 요구하는 것처럼 특정한 작업 순서를 강제해야 할 때 유용합니다.

    ```python hl_lines="1 2 3"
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

??? note "순서 없는 매칭"

    `unordered` 모드는 같은 도구 호출을 어떤 순서로든 허용합니다. 특정 정보를 검색했는지 검증하고 싶지만 순서는 중요하지 않을 때 도움이 됩니다. 예를 들어 에이전트가 서로 다른 도구 호출로 도시의 날씨와 행사를 모두 확인하는 경우입니다.

    ```python hl_lines="8 9 10"
    @tool
    def get_events(city: str):
        """Get events happening in a city."""
        return f"Concert at the park in {city} tonight."

    agent = create_agent("claude-sonnet-4-6", tools=[get_weather, get_events])

    evaluator = create_trajectory_match_evaluator(
        trajectory_match_mode="unordered",
    )

    def test_multiple_tools_any_order():
        result = agent.invoke({
            "messages": [HumanMessage(content="What's happening in SF today?")]
        })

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
        assert evaluation["score"] is True
    ```

??? note "부분집합 매칭과 상위집합 매칭"

    `superset` 모드와 `subset` 모드는 부분적인 궤적을 매칭합니다. `superset` 모드는 에이전트가 최소한 참조 궤적의 도구를 호출했는지 검증하며 추가 도구 호출을 허용합니다. `subset` 모드는 에이전트가 참조에 있는 도구 외의 도구를 호출하지 않았는지 확인합니다.

    ```python hl_lines="8 9 10"
    @tool
    def get_detailed_forecast(city: str):
        """Get detailed weather forecast for a city."""
        return f"Detailed forecast for {city}: sunny all week."

    agent = create_agent("claude-sonnet-4-6", tools=[get_weather, get_detailed_forecast])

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
        assert evaluation["score"] is True
    ```

!!! info

    `tool_args_match_mode` 속성이나 `tool_args_match_overrides`를 설정해, 실제 궤적과 참조의 도구 호출이 같은지 평가자가 판단하는 방식을 사용자 지정할 수도 있습니다. 기본적으로는 같은 도구에 대한 같은 인수의 도구 호출만 같은 것으로 간주합니다. 자세한 내용은 [저장소](https://github.com/langchain-ai/agentevals?tab=readme-ov-file#tool-args-match-modes)를 참고하세요.

## LLM 심사자 평가자

`create_trajectory_llm_as_judge` 함수로 LLM을 사용해 에이전트의 실행 경로를 평가할 수 있습니다. 궤적 매칭 평가자와 달리 참조 궤적이 필요하지 않지만, 있으면 제공할 수 있습니다.

??? note "참조 궤적 없이"

    ```python hl_lines="3 4 5 6"
    from agentevals.trajectory.llm import create_trajectory_llm_as_judge, TRAJECTORY_ACCURACY_PROMPT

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
        assert evaluation["score"] is True
    ```

??? note "참조 궤적과 함께"

    참조 궤적이 있으면 미리 만들어진 `TRAJECTORY_ACCURACY_PROMPT_WITH_REFERENCE` 프롬프트를 사용합니다.

    ```python
    from agentevals.trajectory.llm import create_trajectory_llm_as_judge, TRAJECTORY_ACCURACY_PROMPT_WITH_REFERENCE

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

    LLM이 궤적을 평가하는 방식을 더 세밀하게 설정하려면 [저장소](https://github.com/langchain-ai/agentevals?tab=readme-ov-file#trajectory-llm-as-judge)를 참고하세요.

### 비동기 지원

모든 `agentevals` 평가자는 Python asyncio를 지원합니다. 함수 이름의 `create_` 뒤에 `async`를 추가하면 비동기 버전을 사용할 수 있습니다.

??? note "비동기 심사자와 평가자 예제"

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

## LangSmith에서 평가 실행하기

시간에 따라 실험을 추적하려면 평가자 결과를 [LangSmith](https://smith.langchain.com)에 기록하세요. 먼저 필요한 환경 변수를 설정합니다.

```bash
export LANGSMITH_API_KEY="your_langsmith_api_key"
export LANGSMITH_TRACING="true"
```

LangSmith는 평가를 실행하는 두 가지 주요 접근법인 [pytest](https://docs.langchain.com/langsmith/pytest) 통합과 `evaluate` 함수를 제공합니다.

??? note "pytest 통합 사용하기"

    ```python
    import pytest
    from langsmith import testing as t
    from agentevals.trajectory.llm import create_trajectory_llm_as_judge, TRAJECTORY_ACCURACY_PROMPT

    trajectory_evaluator = create_trajectory_llm_as_judge(
        model="openai:gpt-5.4-mini",
        prompt=TRAJECTORY_ACCURACY_PROMPT,
    )

    @pytest.mark.langsmith
    def test_trajectory_accuracy():
        result = agent.invoke({
            "messages": [HumanMessage(content="What's the weather in SF?")]
        })

        reference_trajectory = [
            HumanMessage(content="What's the weather in SF?"),
            AIMessage(content="", tool_calls=[
                {"id": "call_1", "name": "get_weather", "args": {"city": "SF"}},
            ]),
            ToolMessage(content="It's 75 degrees and sunny in SF.", tool_call_id="call_1"),
            AIMessage(content="The weather in SF is 75 degrees and sunny."),
        ]

        t.log_inputs({})
        t.log_outputs({"messages": result["messages"]})
        t.log_reference_outputs({"messages": reference_trajectory})

        trajectory_evaluator(
            outputs=result["messages"],
            reference_outputs=reference_trajectory
        )
    ```

    pytest로 평가를 실행합니다.

    ```bash
    pytest test_trajectory.py --langsmith-output
    ```

??? note "evaluate 함수 사용하기"

    [LangSmith 데이터셋](https://docs.langchain.com/langsmith/manage-datasets)을 만들고 `evaluate` 함수를 사용합니다. 데이터셋의 스키마는 다음과 같아야 합니다.

    * **input**: `{"messages": [...]}` 에이전트를 호출할 입력 메시지.
    * **output**: `{"messages": [...]}` 에이전트 출력에서 기대하는 메시지 이력. 궤적 평가에서는 어시스턴트 메시지만 유지할 수도 있습니다.

    ```python
    from langsmith import Client
    from agentevals.trajectory.llm import create_trajectory_llm_as_judge, TRAJECTORY_ACCURACY_PROMPT

    client = Client()

    trajectory_evaluator = create_trajectory_llm_as_judge(
        model="openai:gpt-5.4-mini",
        prompt=TRAJECTORY_ACCURACY_PROMPT,
    )

    def run_agent(inputs):
        return agent.invoke(inputs)["messages"]

    experiment_results = client.evaluate(
        run_agent,
        data="your_dataset_name",
        evaluators=[trajectory_evaluator]
    )
    ```

!!! tip

    에이전트 평가에 대해 자세히 알아보려면 [LangSmith 문서](https://docs.langchain.com/langsmith/pytest)를 참고하세요.
