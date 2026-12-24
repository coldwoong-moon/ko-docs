<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/mcp | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# MCP

Python이나 TypeScript에서 클라이언트의 요청과 서버의 작업을 하나의 트레이스 아래에 두고 MCP 클라이언트와 서버를 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript | 다른 계측이 기록하는 스팬을 위한 클라이언트와 서버 간 컨텍스트 전파 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-mcp)과 [TypeScript](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-mcp)용 OpenInference |

=== "Python"

    1. **설치**

        [Model Context Protocol(MCP)](https://modelcontextprotocol.io/)은 AI 어시스턴트를 도구 및 데이터 소스에 연결하는 개방형 프로토콜입니다. OpenInference MCP 계측기는 MCP 클라이언트에서 서버로 트레이스 컨텍스트를 전파하므로 두 프로세스의 스팬이 올바른 계층 구조로 하나의 트레이스에 나타납니다.

        !!! note

            MCP 계측기는 자체 스팬을 기록하지 않습니다. 통합된 트레이스를 보려면 LLM 계측기나 자체 스팬 등으로 클라이언트와 서버 모두에서 OpenTelemetry 스팬을 기록하세요.

        예제는 OpenAI Agents SDK를 MCP 클라이언트로 사용하고 서버에는 FastMCP를 사용합니다. OpenAI 계측기가 두 프로세스의 모델 호출을 기록합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-mcp openinference-instrumentation-openai openai openai-agents fastmcp
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 MCP와 OpenAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "mcp-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        서버를 `server.py`로 저장합니다. 서버도 Phoenix에 연결하세요. stdio 전송은 stdout으로 MCP 메시지를 전달하므로 `register`에 `verbose=False`를 전달하세요. `tracer.tool`은 도구 함수에 대한 TOOL 스팬을 추가합니다.

        ```python title="server.py"
        import json
        import os

        import openai
        from fastmcp import FastMCP
        from phoenix.otel import register
        from pydantic import BaseModel

        # Connect the server to Phoenix too. register exports each span as it ends,
        # so no spans are lost when the client stops the server. The stdio transport
        # carries MCP messages on stdout, so turn off the banner that register prints.
        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "mcp-app"),
            auto_instrument=True,
            verbose=False,
        )

        # Get a tracer to add more instrumentation.
        tracer = tracer_provider.get_tracer("financial-analysis-server")

        client = openai.OpenAI()
        MODEL = "gpt-5.6-luna"

        mcp = FastMCP("Financial Analysis Server")

        class StockAnalysisRequest(BaseModel):
            ticker: str
            time_period: str = "short-term"  # short-term, medium-term, long-term

        @mcp.tool()
        @tracer.tool(name="MCP.analyze_stock")  # adds a TOOL span for this function
        def analyze_stock(request: StockAnalysisRequest) -> dict:
            """Analyzes a stock based on its ticker symbol and provides investment recommendations."""
            prompt = f"""
            Provide a detailed financial analysis for the stock ticker: {request.ticker}
            Time horizon: {request.time_period}

            Please include:
            1. Company overview
            2. Recent financial performance
            3. Key metrics (P/E ratio, market cap, etc.)
            4. Risk assessment
            5. Investment recommendation

            Format your response as a JSON object with the following structure:
            {{
                "ticker": "{request.ticker}",
                "company_name": "Full company name",
                "overview": "Brief company description",
                "financial_performance": "Analysis of recent performance",
                "key_metrics": {{
                    "market_cap": "Value in billions",
                    "pe_ratio": "Current P/E ratio",
                    "dividend_yield": "Current yield percentage",
                    "52_week_high": "Value",
                    "52_week_low": "Value"
                }},
                "risk_assessment": "Analysis of risks",
                "recommendation": "Buy/Hold/Sell recommendation with explanation",
                "time_horizon": "{request.time_period}"
            }}
            """

            response = client.chat.completions.create(
                model=MODEL,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
            )
            return json.loads(response.choices[0].message.content or "{}")

        # ... define any additional MCP tools you wish

        if __name__ == "__main__":
            mcp.run()
        ```

        stdio 서버 프로세스는 환경 변수를 몇 개만 상속하므로 클라이언트는 `fastmcp run`으로 서버를 시작하면서 전체 환경을 전달합니다. 그러면 서버가 OpenAI 키와 모든 Phoenix 설정을 받습니다. 에이전트 실행을 감싸는 AGENT 스팬은 모델 호출과 서버의 스팬을 하나의 트레이스에 넣습니다. `OPENAI_API_KEY`를 설정한 다음 `python app.py`를 실행하세요.

        ```python title="app.py"
        import asyncio
        from pathlib import Path

        from agents import Agent, Runner
        from agents.mcp import MCPServer, MCPServerStdio

        # Start a span for the agent run, so its model calls and the server's spans
        # share one trace.
        tracer = tracer_provider.get_tracer(__name__)

        async def run(mcp_server: MCPServer) -> None:
            agent = Agent(
                name="Assistant",
                instructions="Use the tools to answer the users question.",
                mcp_servers=[mcp_server],
            )
            question = "Analyze the stock ticker AAPL briefly."
            with tracer.start_as_current_span("Assistant", openinference_span_kind="agent") as span:
                span.set_input(question)
                result = await Runner.run(starting_agent=agent, input=question)
                span.set_output(result.final_output)
            print(result.final_output)

        async def main() -> None:
            async with MCPServerStdio(
                name="Financial Analysis Server",
                params={
                    "command": "fastmcp",
                    "args": ["run", str(Path(__file__).with_name("server.py"))],
                    # The server process inherits only a few environment variables by default,
                    # so pass the whole environment on to it: the OpenAI key and the Phoenix settings.
                    "env": dict(os.environ),
                },
                client_session_timeout_seconds=30,
            ) as server:
                await run(server)

        if __name__ == "__main__":
            asyncio.run(main())
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 에이전트 실행은 트레이스 하나입니다. AGENT 스팬 아래에 클라이언트의 LLM 스팬과 서버로의 도구 호출이 있으며, 서버의 `MCP.analyze_stock` TOOL 스팬과 그 도구가 수행하는 호출의 LLM 스팬이 함께 있습니다.

        ![MCP 도구 실행과 스팬 어트리뷰트를 보여 주는 Phoenix 트레이스](../../../../phoenix/img/assets_images_phoenix-docs-images_365fb8f4-image.jpeg.webp)

## 관련 문서

- **[Phoenix MCP 서버](../mcp.md)**

- **[OpenAI Agents](openai-agents.md)**
