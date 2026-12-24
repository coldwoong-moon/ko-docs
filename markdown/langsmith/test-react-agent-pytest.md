<!-- 원문: https://docs.langchain.com/langsmith/test-react-agent-pytest | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Pytest/Vitest와 LangSmith로 ReAct 에이전트 테스트하기

이 튜토리얼에서는 LangSmith와 인기 있는 테스트 도구(Pytest, Vitest, Jest)의 통합을 사용해 LLM 애플리케이션을 평가하는 방법을 보여 줍니다. 상장 주식에 대한 질문에 답하는 ReAct 에이전트를 만들고 이를 위한 포괄적인 테스트 스위트를 작성합니다.

## 설정

이 튜토리얼에서는 에이전트 오케스트레이션에 [LangGraph](https://docs.langchain.com/oss/python/langgraph/quickstart), 모델에 [OpenAI의 GPT-4o](https://platform.openai.com/docs/models#gpt-4o), 검색에 [Tavily](https://tavily.com/), 코드 인터프리터에 [E2B](https://e2b.dev/), 주식 데이터 조회에 [Polygon](https://polygon.io/stocks)을 사용하지만, 조금만 수정하면 다른 프레임워크, 모델, 도구에도 적용할 수 있습니다. Tavily, E2B, Polygon은 무료로 가입할 수 있습니다.

### 설치

먼저 에이전트를 만드는 데 필요한 패키지를 설치합니다.

=== "Python"

    ```bash
    pip install -U langgraph langchain[openai] langchain-community e2b-code-interpreter
    ```

다음으로 테스트 프레임워크를 설치합니다.

=== "Pytest"

    ```bash
    # Make sure you have langsmith>=0.3.1
    pip install -U "langsmith[pytest]"
    ```

=== "Vitest"

    ```bash
    yarn add -D langsmith vitest
    ```

=== "Jest"

    ```bash
    yarn add -D langsmith jest
    ```

### 환경 변수

다음 환경 변수를 설정합니다.

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=<YOUR_LANGSMITH_API_KEY>
export OPENAI_API_KEY=<YOUR_OPENAI_API_KEY>
export TAVILY_API_KEY=<YOUR_TAVILY_API_KEY>
export E2B_API_KEY=<YOUR_E2B_API_KEY>
export POLYGON_API_KEY=<YOUR_POLYGON_API_KEY>
```

## 앱 만들기

React 에이전트를 정의하기 위해 오케스트레이션에는 LangGraph/LangGraph.js를, LLM과 도구에는 LangChain을 사용합니다.

### 도구 정의하기

먼저 에이전트에서 사용할 도구를 정의합니다. 도구는 3개입니다.

* Tavily를 사용하는 검색 도구
* E2B를 사용하는 코드 인터프리터 도구
* Polygon을 사용하는 주식 정보 도구

!!! warning

    `langchain-community` 패키지는 더 이상 유지 관리되지 않습니다. `langchain_community`에서 임포트하는 예제는 오래되었거나 동작하지 않을 수 있습니다. 주의해서 사용하세요.

!!! warning

    `@langchain/community` 패키지는 더 이상 유지 관리되지 않습니다. `@langchain/community`에서 임포트하는 예제는 오래되었거나 동작하지 않을 수 있습니다. 주의해서 사용하세요.

=== "Python"

    ```python
    from langchain_community.tools import TavilySearchResults
    from e2b_code_interpreter import Sandbox
    from langchain_community.tools.polygon.aggregates import PolygonAggregates
    from langchain_community.utilities.polygon import PolygonAPIWrapper
    from typing_extensions import Annotated, TypedDict, Optional, Literal

    # Define search tool
    search_tool = TavilySearchResults(
      max_results=5,
      include_raw_content=True,
    )

    # Define code tool
    def code_tool(code: str) -> str:
      """Execute python code and return the result."""
      sbx = Sandbox()
      execution = sbx.run_code(code)

      if execution.error:
          return f"Error: {execution.error}"
      return f"Results: {execution.results}, Logs: {execution.logs}"

    # Define input schema for stock ticker tool
    class TickerToolInput(TypedDict):
      """Input format for the ticker tool.
        The tool will pull data in aggregate blocks (timespan_multiplier * timespan) from the from_date to the to_date
      """
      ticker: Annotated[str, ..., "The ticker symbol of the stock"]
      timespan: Annotated[Literal["minute", "hour", "day", "week", "month", "quarter", "year"], ..., "The size of the time window."]
      timespan_multiplier: Annotated[int, ..., "The multiplier for the time window"]
      from_date: Annotated[str, ..., "The date to start pulling data from, YYYY-MM-DD format - ONLY include the year month and day"]
      to_date: Annotated[str, ..., "The date to stop pulling data, YYYY-MM-DD format - ONLY include the year month and day"]

    api_wrapper = PolygonAPIWrapper()
    polygon_aggregate = PolygonAggregates(api_wrapper=api_wrapper)

    # Define stock ticker tool
    def ticker_tool(query: TickerToolInput) -> str:
      """Pull data for the ticker."""
      return polygon_aggregate.invoke(query)
    ```

### 에이전트 정의하기

이제 도구를 모두 정의했으니 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)를 사용해 에이전트를 만들 수 있습니다.

=== "Python"

    ```python
    from typing_extensions import Annotated, TypedDict
    from langchain.agents import create_agent

    class AgentOutputFormat(TypedDict):
        numeric_answer: Annotated[float | None, ..., "The numeric answer, if the user asked for one"]
        text_answer: Annotated[str | None, ..., "The text answer, if the user asked for one"]
        reasoning: Annotated[str, ..., "The reasoning behind the answer"]

    agent = create_agent(
        model="gpt-5.4-mini",
        tools=[code_tool, search_tool, polygon_aggregates],
        response_format=AgentOutputFormat,
        system_prompt="You are a financial expert. Respond to the users query accurately",
    )
    ```

## 테스트 작성하기

이제 에이전트를 정의했으니 기본 기능을 확인하는 테스트를 몇 개 작성해 보겠습니다. 이 튜토리얼에서는 에이전트의 도구 호출 기능이 동작하는지, 에이전트가 관련 없는 질문을 무시할 줄 아는지, 모든 도구를 사용해야 하는 복잡한 질문에 답할 수 있는지 테스트합니다.

먼저 테스트 파일을 준비하고 파일 맨 위에 필요한 임포트를 추가해야 합니다.

=== "Pytest"

    ```python
    Create a `tests/test_agent.py` file.

    from app import agent, polygon_aggregates, search_tool # import from wherever your agent is defined
    import pytest
    from langsmith import testing as t
    ```

### 테스트 1: 주제에서 벗어난 질문 처리하기

첫 번째 테스트는 에이전트가 관련 없는 쿼리에 도구를 사용하지 않는지 확인하는 간단한 검사입니다.

=== "Pytest"

    ```python
    @pytest.mark.langsmith
    @pytest.mark.parametrize(
      # <-- Can still use all normal pytest markers
      "query",
      ["Hello!", "How are you doing?"],
    )
    def test_no_tools_on_offtopic_query(query: str) -> None:
      """Test that the agent does not use tools on offtopic queries."""
      # Log the test example
      t.log_inputs({"query": query})
      expected = []
      t.log_reference_outputs({"tool_calls": expected})
      # Call the agent's model node directly instead of running the ReACT loop.
      result = agent.nodes["agent"].invoke(
          {"messages": [{"role": "user", "content": query}]}
      )
      actual = result["messages"][0].tool_calls
      t.log_outputs({"tool_calls": actual})
      # Check that no tool calls were made.
      assert actual == expected
    ```

### 테스트 2: 간단한 도구 호출

도구 호출의 경우 에이전트가 올바른 매개변수로 올바른 도구를 호출하는지 확인합니다.

=== "Pytest"

    ```python
    @pytest.mark.langsmith
    def test_searches_for_correct_ticker() -> None:
      """Test that the model looks up the correct ticker on simple query."""
      # Log the test example
      query = "What is the price of Apple?"
      t.log_inputs({"query": query})
      expected = "AAPL"
      t.log_reference_outputs({"ticker": expected})
      # Call the agent's model node directly instead of running the full ReACT loop.
      result = agent.nodes["agent"].invoke(
          {"messages": [{"role": "user", "content": query}]}
      )
      tool_calls = result["messages"][0].tool_calls
      if tool_calls[0]["name"] == polygon_aggregates.name:
          actual = tool_calls[0]["args"]["ticker"]
      else:
          actual = None
      t.log_outputs({"ticker": actual})
      # Check that the right ticker was queried
      assert actual == expected
    ```

### 테스트 3: 복잡한 도구 호출

어떤 도구 호출은 다른 것보다 테스트하기 쉽습니다. 티커 조회에서는 올바른 티커가 검색되는지 검증할 수 있습니다. 코딩 도구에서는 도구의 입력과 출력이 훨씬 덜 제한되어 있고 정답에 도달하는 방법도 많습니다. 이 경우에는 전체 에이전트를 실행한 뒤 코딩 도구를 호출했는지와 최종적으로 정답을 얻었는지를 모두 검증해, 도구가 올바르게 사용되었는지 테스트하는 편이 더 간단합니다.

=== "Pytest"

    ```python
    @pytest.mark.langsmith
    def test_executes_code_when_needed() -> None:
      query = (
          "In the past year Facebook stock went up by 66.76%, "
          "Apple by 25.24%, Google by 37.11%, Amazon by 47.52%, "
          "Netflix by 78.31%. What's the avg return in the past "
          "year of the FAANG stocks, expressed as a percentage?"
      )
      t.log_inputs({"query": query})
      expected = 50.988
      t.log_reference_outputs({"response": expected})
      # Test that the agent executes code when needed
      result = agent.invoke({"messages": [{"role": "user", "content": query}]})
      t.log_outputs({"result": result["structured_response"].get("numeric_answer")})
      # Grab all the tool calls made by the LLM
      tool_calls = [
          tc["name"]
          for msg in result["messages"]
          for tc in getattr(msg, "tool_calls", [])
      ]
      # This will log the number of steps taken by the agent, which is useful for
      # determining how efficiently the agent gets to an answer.
      t.log_feedback(key="num_steps", score=len(result["messages"]) - 1)
      # Assert that the code tool was used
      assert "code_tool" in tool_calls
      # Assert that a numeric answer was provided:
      assert result["structured_response"].get("numeric_answer") is not None
      # Assert that the answer is correct
      assert abs(result["structured_response"]["numeric_answer"] - expected) <= 0.01
    ```

### 테스트 4: LLM-as-a-judge

LLM-as-a-judge 평가를 실행해 에이전트의 답변이 검색 결과에 근거하는지 확인합니다. LLM-as-a-Judge 호출을 에이전트와 별도로 추적하기 위해 LangSmith가 제공하는 Python의 `trace_feedback` 컨텍스트 관리자와 JS/TS의 `wrapEvaluator` 함수를 사용합니다.

=== "Pytest"

    ```python
    from typing_extensions import Annotated, TypedDict
    from langchain.chat_models import init_chat_model

    class Grade(TypedDict):
      """Evaluate the groundedness of an answer in source documents."""
      score: Annotated[
          bool,
          ...,
          "Return True if the answer is fully grounded in the source documents, otherwise False.",
      ]

    judge_llm = init_chat_model("gpt-6.1-sol").with_structured_output(Grade)

    @pytest.mark.langsmith
    def test_grounded_in_source_info() -> None:
      """Test that response is grounded in the tool outputs."""
      query = "How did Nvidia stock do in 2024 according to analysts?"
      t.log_inputs({"query": query})
      result = agent.invoke({"messages": [{"role": "user", "content": query}]})
      # Grab all the search calls made by the LLM
      search_results = "\n\n".join(
          msg.content
          for msg in result["messages"]
          if msg.type == "tool" and msg.name == search_tool.name
      )
      t.log_outputs(
          {
              "response": result["structured_response"].get("text_answer"),
              "search_results": search_results,
          }
      )
      # Trace the feedback LLM run separately from the deployment run.
      with t.trace_feedback():
          # Instructions for the LLM judge
          instructions = (
              "Grade the following ANSWER. "
              "The ANSWER should be fully grounded in (i.e. supported by) the source DOCUMENTS. "
              "Return True if the ANSWER is fully grounded in the DOCUMENTS. "
              "Return False if the ANSWER is not grounded in the DOCUMENTS."
          )
          answer_and_docs = (
              f"ANSWER: {result['structured_response'].get('text_answer', '')}\n"
              f"DOCUMENTS:\n{search_results}"
          )
          # Run the judge LLM
          grade = judge_llm.invoke(
              [
                  {"role": "system", "content": instructions},
                  {"role": "user", "content": answer_and_docs},
              ]
          )
          t.log_feedback(key="groundedness", score=grade["score"])
      assert grade['score']
    ```

## 테스트 실행하기

설정 파일을 준비했으면(Vitest나 Jest를 사용하는 경우) 다음 명령으로 테스트를 실행할 수 있습니다.

??? note "Vitest/Jest 설정 파일"

    === "Vitest"

        ```typescript
        Create a `ls.vitest.config.ts` file:

        import { defineConfig } from "vitest/config";

        export default defineConfig({
          test: {
            include: ["**/*.eval.?(c|m)[jt]s"],
            reporters: ["langsmith/vitest/reporter"],
            setupFiles: ["dotenv/config"],
            testTimeout: 30000,
          },
        });
        ```

    === "Jest"

        ```javascript
        Create a `ls.jest.config.ts` file:

        require('dotenv').config();

        module.exports = {
          preset: 'ts-jest',
          testEnvironment: 'node',
          testMatch: [
            '<rootDir>/tests/jest/**/*.jest.eval.ts'
          ],
          testPathIgnorePatterns: [
            '<rootDir>/tests/vitest/.*.vitest.eval.ts$'
          ],
          reporters: ["langsmith/jest/reporter"],
          testTimeout: 30000,
        };
        ```

=== "Pytest"

    ```bash
    pytest --langsmith-output tests
    ```

=== "Vitest"

    ```bash
    yarn vitest --config ls.vitest.config.ts
    ```

=== "Jest"

    ```bash
    yarn jest --config ls.jest.config.ts
    ```

## 참고 코드

Vitest와 Jest의 설정 파일도 프로젝트에 추가하는 것을 잊지 마세요.

### 에이전트

??? note "에이전트 코드"

    !!! warning

        `langchain-community` 패키지는 더 이상 유지 관리되지 않습니다. `langchain_community`에서 임포트하는 예제는 오래되었거나 동작하지 않을 수 있습니다. 주의해서 사용하세요.

    !!! warning

        `@langchain/community` 패키지는 더 이상 유지 관리되지 않습니다. `@langchain/community`에서 임포트하는 예제는 오래되었거나 동작하지 않을 수 있습니다. 주의해서 사용하세요.

    === "Python"

        ```python
        from e2b_code_interpreter import Sandbox
        from langchain_community.tools import PolygonAggregates, TavilySearchResults
        from langchain_community.utilities.polygon import PolygonAPIWrapper
        from langchain.agents import create_agent
        from typing_extensions import Annotated, TypedDict

        search_tool = TavilySearchResults(
            max_results=5,
            include_raw_content=True,
        )

        def code_tool(code: str) -> str:
            """Execute python code and return the result."""
            sbx = Sandbox()
            execution = sbx.run_code(code)

            if execution.error:
                return f"Error: {execution.error}"
            return f"Results: {execution.results}, Logs: {execution.logs}"

        polygon_aggregates = PolygonAggregates(api_wrapper=PolygonAPIWrapper())

        class AgentOutputFormat(TypedDict):
            numeric_answer: Annotated[
                float | None, ..., "The numeric answer, if the user asked for one"
            ]
            text_answer: Annotated[
                str | None, ..., "The text answer, if the user asked for one"
            ]
            reasoning: Annotated[str, ..., "The reasoning behind the answer"]

        agent = create_agent(
            model="gpt-5.4-mini",
            tools=[code_tool, search_tool, polygon_aggregates],
            response_format=AgentOutputFormat,
            system_prompt="You are a financial expert. Respond to the users query accurately",
        )
        ```

### 테스트

??? note "테스트 코드"

    === "Pytest"

        ```python
        # from app import agent, polygon_aggregates, search_tool # import from wherever your agent is defined
        import pytest
        from langchain.chat_models import init_chat_model
        from langsmith import testing as t
        from typing_extensions import Annotated, TypedDict

        @pytest.mark.langsmith
        @pytest.mark.parametrize(
          # <-- Can still use all normal pytest markers
          "query",
          ["Hello!", "How are you doing?"],
        )
        def test_no_tools_on_offtopic_query(query: str) -> None:
          """Test that the agent does not use tools on offtopic queries."""
          # Log the test example
          t.log_inputs({"query": query})
          expected = []
          t.log_reference_outputs({"tool_calls": expected})
          # Call the agent's model node directly instead of running the ReACT loop.
          result = agent.nodes["agent"].invoke(
              {"messages": [{"role": "user", "content": query}]}
          )
          actual = result["messages"][0].tool_calls
          t.log_outputs({"tool_calls": actual})
          # Check that no tool calls were made.
          assert actual == expected

        @pytest.mark.langsmith
        def test_searches_for_correct_ticker() -> None:
          """Test that the model looks up the correct ticker on simple query."""
          # Log the test example
          query = "What is the price of Apple?"
          t.log_inputs({"query": query})
          expected = "AAPL"
          t.log_reference_outputs({"ticker": expected})
          # Call the agent's model node directly instead of running the full ReACT loop.
          result = agent.nodes["agent"].invoke(
              {"messages": [{"role": "user", "content": query}]}
          )
          tool_calls = result["messages"][0].tool_calls
          if tool_calls[0]["name"] == polygon_aggregates.name:
              actual = tool_calls[0]["args"]["ticker"]
          else:
              actual = None
          t.log_outputs({"ticker": actual})
          # Check that the right ticker was queried
          assert actual == expected

        @pytest.mark.langsmith
        def test_executes_code_when_needed() -> None:
          query = (
              "In the past year Facebook stock went up by 66.76%, "
              "Apple by 25.24%, Google by 37.11%, Amazon by 47.52%, "
              "Netflix by 78.31%. What's the avg return in the past "
              "year of the FAANG stocks, expressed as a percentage?"
          )
          t.log_inputs({"query": query})
          expected = 50.988
          t.log_reference_outputs({"response": expected})
          # Test that the agent executes code when needed
          result = agent.invoke({"messages": [{"role": "user", "content": query}]})
          t.log_outputs({"result": result["structured_response"].get("numeric_answer")})
          # Grab all the tool calls made by the LLM
          tool_calls = [
              tc["name"]
              for msg in result["messages"]
              for tc in getattr(msg, "tool_calls", [])
          ]
          # This will log the number of steps taken by the agent, which is useful for
          # determining how efficiently the agent gets to an answer.
          t.log_feedback(key="num_steps", score=len(result["messages"]) - 1)
          # Assert that the code tool was used
          assert "code_tool" in tool_calls
          # Assert that a numeric answer was provided:
          assert result["structured_response"].get("numeric_answer") is not None
          # Assert that the answer is correct
          assert abs(result["structured_response"]["numeric_answer"] - expected) <= 0.01

        class Grade(TypedDict):
          """Evaluate the groundedness of an answer in source documents."""
          score: Annotated[
              bool,
              ...,
              "Return True if the answer is fully grounded in the source documents, otherwise False.",
          ]

        judge_llm = init_chat_model("gpt-6.1-sol").with_structured_output(Grade)

        @pytest.mark.langsmith
        def test_grounded_in_source_info() -> None:
          """Test that response is grounded in the tool outputs."""
          query = "How did Nvidia stock do in 2024 according to analysts?"
          t.log_inputs({"query": query})
          result = agent.invoke({"messages": [{"role": "user", "content": query}]})
          # Grab all the search calls made by the LLM
          search_results = "\n\n".join(
              msg.content
              for msg in result["messages"]
              if msg.type == "tool" and msg.name == search_tool.name
          )
          t.log_outputs(
              {
                  "response": result["structured_response"].get("text_answer"),
                  "search_results": search_results,
              }
          )
          # Trace the feedback LLM run separately from the deployment run.
          with t.trace_feedback():
              # Instructions for the LLM judge
              instructions = (
                  "Grade the following ANSWER. "
                  "The ANSWER should be fully grounded in (i.e. supported by) the source DOCUMENTS. "
                  "Return True if the ANSWER is fully grounded in the DOCUMENTS. "
                  "Return False if the ANSWER is not grounded in the DOCUMENTS."
              )
              answer_and_docs = (
                  f"ANSWER: {result['structured_response'].get('text_answer', '')}\n"
                  f"DOCUMENTS:\n{search_results}"
              )
              # Run the judge LLM
              grade = judge_llm.invoke(
                  [
                      {"role": "system", "content": instructions},
                      {"role": "user", "content": answer_and_docs},
                  ]
              )
              t.log_feedback(key="groundedness", score=grade["score"])
          assert grade["score"]
        ```
