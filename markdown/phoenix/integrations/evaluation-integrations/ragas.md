<!-- 원문: https://arize.com/docs/phoenix/integrations/evaluation-integrations/ragas | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Ragas

Phoenix 실험에서 Ragas의 도구 호출 정확도 및 에이전트 목표 정확도 메트릭으로 OpenAI Agents SDK 에이전트에 점수를 매깁니다.

| 언어 | Phoenix의 결과 | 라이브러리 |
| --- | --- | --- |
| Python | 에이전트 트레이스 · 실험 평가 | [ragas](https://pypi.org/project/ragas/) |

[Ragas](https://docs.ragas.io/en/stable/)는 LLM 애플리케이션을 위한 견고한 평가 메트릭을 제공해 품질을 쉽게 평가할 수 있게 하는 라이브러리입니다. Phoenix와 통합하면 목표 정확도와 도구 호출 정확도 같은 메트릭으로 실험을 보강해, 성능을 더 효과적으로 평가하고 시간에 따른 개선을 추적하는 데 도움이 됩니다.

워크플로는 다음 단계로 구성됩니다.

- [OpenAI Agents SDK](../agent-frameworks/openai-agents.md)로 수학 에이전트 만들기

- 에이전트 활동을 추적해 상호작용 모니터링하기

- 성능 분석을 위한 벤치마크 데이터셋 생성하기

- Ragas로 에이전트 성능 평가하기

=== "Python"

    1. **설치**

        !!! note

            Ragas 0.4.3 이하는 `langchain-community` 0.4에서 제거된 `langchain_community.chat_models.vertexai`에서 `ChatVertexAI`를 임포트하므로 `import ragas`가 실패합니다. Ragas 0.4.4 이상을 설치하세요. 더 이전의 0.4.x 릴리스를 사용해야 한다면 `langchain-community<0.4`로 고정하세요.

        ```bash
        pip install arize-phoenix-client arize-phoenix-otel openinference-instrumentation-openai-agents openai-agents openai ragas pandas
        ```

        에이전트와 목표 정확도 심사자가 OpenAI를 호출하므로 `OPENAI_API_KEY`를 설정하세요.

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보내고, Phoenix 클라이언트는 같은 URL로 데이터셋과 실험을 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 OpenAI Agents SDK 계측기를 켜므로 각 에이전트 실행이 추적됩니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "ragas-agent"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        각 코드 블록은 같은 `app.py`의 한 부분입니다. 블록을 순서대로 실행하세요.

        **에이전트를 만듭니다.** 에이전트는 수학 문제를 풉니다. 수식을 계산하는 함수 도구가 있으며, `Runner` 클래스가 에이전트를 실행하고 최종 출력을 반환합니다.

        ```python title="app.py"
        from agents import function_tool

        @function_tool
        def solve_equation(equation: str) -> str:
            """Use python to evaluate the math equation, instead of thinking about it yourself.

            Args:
               equation: string to pass into eval() in python
            """
            return str(eval(equation))
        ```

        ```python title="app.py"
        from agents import Agent

        agent = Agent(
            name="Math Solver",
            instructions="You solve math problems by evaluating them with python and returning the result",
            tools=[solve_equation],
        )
        ```

        **평가자를 정의합니다.** 에이전트는 여러 이유로 잘못될 수 있습니다. 두 가지 Ragas 메트릭이 에이전트가 올바르게 응답했는지 보여 줍니다.

        1. **도구 호출 정확도**: 에이전트가 올바른 인수로 올바른 도구를 선택했나요?

        2. **에이전트 목표 정확도**: 에이전트가 명시된 목표를 달성하고 올바른 결과에 도달했나요?

        `ragas.metrics.collections`에서 두 메트릭을 임포트하고 `ascore` 메서드로 결과를 얻습니다. `AgentGoalAccuracyWithReference`는 최종 출력을 참조와 비교해 에이전트가 목표를 달성했는지 확인합니다. `ToolCallAccuracy`는 도구 호출을 참조 도구 호출과 비교합니다.

        평가자는 에이전트 메시지를 Ragas가 점수를 매기는 메시지로 변환하는 도우미 `conversation_to_ragas_messages`를 사용합니다. 이 도우미는 `result.to_input_list()`가 반환하는 항목을 읽습니다. 사용하는 에이전트의 메시지 형식에 맞게 바꾸세요.

        ```python title="app.py"
        import json
        from typing import Any, Union

        from ragas.messages import AIMessage, HumanMessage, ToolCall, ToolMessage

        def conversation_to_ragas_messages(
            messages: list[dict[str, Any]],
        ) -> list[Union[HumanMessage, AIMessage, ToolMessage]]:
            ragas_messages: list[Union[HumanMessage, AIMessage, ToolMessage]] = []
            for message in messages:
                item_type = message.get("type", "message")
                if item_type == "function_call":
                    tool_call = ToolCall(name=message["name"], args=json.loads(message["arguments"]))
                    ragas_messages.append(AIMessage(content="", tool_calls=[tool_call]))
                elif item_type == "function_call_output":
                    ragas_messages.append(ToolMessage(content=str(message["output"])))
                elif message.get("role") == "user":
                    ragas_messages.append(HumanMessage(content=str(message["content"])))
                elif message.get("role") == "assistant":
                    text = "".join(part.get("text", "") for part in message["content"])
                    ragas_messages.append(AIMessage(content=text))
            return ragas_messages
        ```

        태스크 함수가 에이전트를 실행합니다. 데이터셋의 각 질문은 수식 자체이므로 참조 도구 호출은 질문을 `solve_equation`에 전달합니다.

        ```python title="app.py"
        import asyncio

        from agents import Runner

        async def solve_math_problem(input: Any) -> dict[str, Any]:
            if isinstance(input, dict):
                input = next(iter(input.values()))
            result = await Runner.run(agent, input)
            return {"final_output": result.final_output, "messages": result.to_input_list()}
        ```

        ```python title="app.py"
        from openai import AsyncOpenAI
        from ragas.llms import llm_factory
        from ragas.metrics.collections import AgentGoalAccuracyWithReference, ToolCallAccuracy

        tool_call_accuracy = ToolCallAccuracy()
        goal_accuracy = AgentGoalAccuracyWithReference(llm=llm_factory("gpt-4o", client=AsyncOpenAI()))

        async def tool_call_evaluator(input: dict[str, Any], output: dict[str, Any]) -> float:
            result = await tool_call_accuracy.ascore(
                user_input=conversation_to_ragas_messages(output["messages"]),
                reference_tool_calls=[
                    ToolCall(name="solve_equation", args={"equation": input["question"]})
                ],
            )
            return float(result.value)

        async def goal_evaluator(output: dict[str, Any], expected: dict[str, Any]) -> float:
            result = await goal_accuracy.ascore(
                user_input=conversation_to_ragas_messages(output["messages"]),
                reference=expected["final_output"],
            )
            return float(result.value)
        ```

        **실험을 실행합니다.** 질문 데이터셋을 업로드합니다. 그러면 실험이 에이전트의 모델, 프롬프트, 매개변수 변경을 추적합니다.

        ```python title="app.py"
        import pandas as pd
        from phoenix.client import Client

        conversations = [
            {"question": "(12 + 8) * 3", "final_output": "60"},
            {"question": "2 ** 10 - 24", "final_output": "1000"},
            {"question": "144 / (6 * 4)", "final_output": "6.0"},
        ]

        dataset_df = pd.DataFrame(
            {
                "question": [conv["question"] for conv in conversations],
                "final_output": [conv["final_output"] for conv in conversations],
            }
        )

        dataset = Client().datasets.create_dataset(
            name="math-questions",
            dataframe=dataset_df,
            input_keys=["question"],
            output_keys=["final_output"],
        )
        ```

        태스크와 평가자가 비동기이므로 `async_run_experiment`로 실험을 실행하세요. `run_experiment`는 동기 태스크와 평가자만 받습니다.

        ```python title="app.py"
        from phoenix.client.experiments import async_run_experiment

        experiment = asyncio.run(
            async_run_experiment(
                dataset=dataset,
                task=solve_math_problem,
                evaluators=[goal_evaluator, tool_call_evaluator],
            )
        )
        ```

    4. **트레이스 확인**

        Phoenix에서 **Datasets**를 열고 `math-questions`를 선택합니다. 실험에는 질문마다 실행이 하나씩 나열되며, 각 실행에 `goal_evaluator` 점수와 `tool_call_evaluator` 점수가 있습니다. 각 실행의 에이전트, LLM, 도구 스팬은 `register`가 설정하는 프로젝트로 갑니다.

        <iframe src="https://cdn.iframe.ly/pfbHJUh" title=""></iframe>

## 관련 문서

- **[Ragas의 NVIDIA RAG 메트릭](ragas-nvidia-rag-metrics.md)**
