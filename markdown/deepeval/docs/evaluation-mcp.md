<!-- 원문: https://deepeval.com/docs/evaluation-mcp | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 컨텍스트 프로토콜(MCP)

**모델 컨텍스트 프로토콜(MCP)** 은 AI 시스템, 특히 대규모 언어 모델(LLM)이 외부 도구 및 데이터 소스와 상호 작용하는 방식을 표준화하기 위해 **Anthropic**이 개발한 오픈 소스 프레임워크입니다.

## 아키텍처

MCP 아키텍처는 세 가지 주요 구성 요소로 이루어집니다.

- **호스트**: 하나 이상의 MCP 클라이언트를 조율하고 관리하는 AI 애플리케이션입니다.
- **클라이언트**: 서버와 일대일 연결을 유지하고, 호스트가 사용할 컨텍스트를 서버에서 가져옵니다.
- **서버**: 단일 클라이언트와 짝을 이루며, 클라이언트가 호스트에 전달할 컨텍스트를 제공합니다.

![클라이언트 세 개를 포함하는 MCP 호스트 LLM 애플리케이션으로, 각 클라이언트가 양방향 링크로 자체 서버와 일대일로 연결된 그림](../../../deepeval/media/diagrams/in-house/agents/mcp-architecture.webp)

예를 들어 Claude는 MCP 호스트 역할을 합니다. Claude가 Google Sheets 같은 MCP 서버에 연결하면, Claude 런타임은 그 서버와의 전용 연결을 유지하는 MCP 클라이언트를 인스턴스화합니다. 이어서 Claude가 Google Docs 같은 다른 MCP 서버에 연결하면, 두 번째 연결을 유지하기 위해 추가 MCP 클라이언트를 인스턴스화합니다. 이렇게 하면 호스트(Claude)가 여러 클라이언트를 조율하면서 MCP 클라이언트와 MCP 서버 사이의 일대일 관계가 유지됩니다.

## 기본 요소

`deepeval`은 MCP 기본 요소(primitive)를 따릅니다. 평가하기 전에 이 기본 요소를 사용해 `deepeval`에서 `MCPServer` 클래스를 만들어야 합니다.

MCP 서버가 노출할 수 있는 핵심 기본 요소는 세 가지입니다.

- **도구**: LLM 앱이 작업을 수행하기 위해 호출할 수 있는 실행 가능한 함수입니다
- **리소스**: LLM 앱에 컨텍스트 정보를 제공하는 데이터 소스입니다
- **프롬프트**: 언어 모델과의 상호 작용을 구조화하는 데 도움이 되는 재사용 가능한 템플릿입니다

`mcp`의 `ClientSession`에서 세 가지 기본 요소를 모두 가져올 수 있습니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from mcp import ClientSession

    session = ClientSession(...)

    # List available tools
    tool_list = await session.list_tools()
    resource_list = await session.list_resources()
    prompt_list = await session.list_prompts()
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { Client } from "@modelcontextprotocol/sdk/client/index.js";

    const session = new Client({ name: "my-mcp-client", version: "1.0.0" });

    // List available tools
    const toolList = await session.listTools();
    const resourceList = await session.listResources();
    const promptList = await session.listPrompts();
    ```

<!-- -->

!!! info "Info"
    평가에 활용할 수 있도록 이 기본 요소를 노출하는 것은 MCP **서버 개발자**의 몫입니다. 즉, 상호 작용하는 MCP 서버를 항상 제어할 수 있는 것은 아닙니다.

## MCP 서버

`MCPServer` 클래스는 여러 MCP 서버와 그 서버가 제공하는 기본 요소에 대한 정보를 담기 위해 **`deepeval`이 제공하는** 추상화이며, 평가 중에 사용할 수 있습니다.

`MCPServer` 인스턴스를 만드는 방법은 다음과 같습니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case import MCPServer

    mcp_server = MCPServer(
        server_name="GitHub",
        transport="stdio",
        available_tools=tool_list.tools, # get from ClientSession
        available_resources=resource_list.resources, # get from ClientSession
        available_prompts=prompt_list.prompts # get from ClientSession
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { MCPServer } from "deepeval/test-case";

    const mcpServer = new MCPServer({
      serverName: "GitHub",
      transport: "stdio",
      availableTools: toolList.tools, // get from Client
      availableResources: resourceList.resources, // get from Client
      availablePrompts: promptList.prompts, // get from Client
    });
    ```

<!-- -->

`MCPServer`는 매개변수 **5개**를 받습니다.

- `server_name`: MCP 서버에 대한 세부 정보를 저장하기 위해 제공할 수 있는 선택적 문자열입니다.
- [선택 사항] `transport`: MCP 서버가 사용하는 전송 유형을 저장하는 선택적 리터럴입니다. 이 정보는 MCP 테스트 케이스의 평가에 영향을 주지 않습니다.
- [선택 사항] `available_tools`: MCP 서버에서 사용할 수 있는 도구의 선택적 리스트입니다.
- [선택 사항] `available_prompts`: MCP 서버에서 사용할 수 있는 프롬프트의 선택적 리스트입니다.
- [선택 사항] `available_resources`: MCP 서버에서 사용할 수 있는 리소스의 선택적 리스트입니다.

!!! tip "Tip"
    `list` 메서드의 응답에서 `.tools`, `.resources`, `.prompts`를 제공해야 합니다. 이들은 각각 `mcp.types`의 `Tool`, `Resource`, `Prompt` 타입이며, 공식 [MCP python sdk](https://github.com/modelcontextprotocol/python-sdk)에서 표준화되어 있습니다.

## 런타임의 MCP

런타임에는 필연적으로 MCP 서버를 호출하게 되고, 그러면 서버가 도구, 프롬프트, 리소스를 호출합니다. MCP 기반 LLM 앱에 평가를 실행하려면 주어진 입력에 대해 호출된 각 기본 요소를 형식에 맞게 만들어야 합니다.

### 도구

상호 작용 중에 에이전트가 호출한 모든 도구에 대해 `MCPToolCall` 객체의 리스트를 제공하세요. 아래 예제는 도구를 호출하고 대응하는 `MCPToolCall`을 만드는 방법을 보여 줍니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from mcp import ClientSession
    from deepeval.test_case import MCPToolCall

    session = ClientSession(...)

    # Replace with your values
    tool_name = "..."
    tool_args = "..."

    # Call tool
    result = await session.call_tool(tool_name, tool_args)

    # Format into deepeval
    mcp_tool_called = MCPToolCall(
        name=tool_name,
        args=tool_args,
        result=result,
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { Client } from "@modelcontextprotocol/sdk/client/index.js";
    import { MCPToolCall } from "deepeval/test-case";

    const session = new Client({ name: "my-mcp-client", version: "1.0.0" });

    // Replace with your values
    const toolName = "...";
    const toolArgs = { /* ... */ };

    // Call tool
    const result = await session.callTool({ name: toolName, arguments: toolArgs });

    // Format into deepeval
    const mcpToolCalled = new MCPToolCall({
      name: toolName,
      args: toolArgs,
      result,
    });
    ```

<!-- -->

`session.call_tool()`이 반환하는 `result`는 `mcp.types`의 `CallToolResult`입니다.

### 리소스

에이전트가 읽은 모든 리소스에 대해 `MCPResourceCall` 객체의 리스트를 제공하세요. 아래 예제는 리소스를 읽고 대응하는 `MCPResourceCall`을 만드는 방법을 보여 줍니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from mcp import ClientSession
    from deepeval.test_case import MCPResourceCall

    session = ClientSession(...)

    # Replace with your values
    uri = "..."

    # Read resource
    result = await session.read_resource(uri)

    # Format into deepeval
    mcp_resource_called = MCPResourceCall(
        uri=uri,
        result=result,
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { Client } from "@modelcontextprotocol/sdk/client/index.js";
    import { MCPResourceCall } from "deepeval/test-case";

    const session = new Client({ name: "my-mcp-client", version: "1.0.0" });

    // Replace with your values
    const uri = "...";

    // Read resource
    const result = await session.readResource({ uri });

    // Format into deepeval
    const mcpResourceCalled = new MCPResourceCall({
      uri,
      result,
    });
    ```

<!-- -->

`session.read_resource()`가 반환하는 `result`는 `mcp.types`의 `ReadResourceResult`입니다.

### 프롬프트

에이전트가 가져온 모든 프롬프트에 대해 `MCPPromptCall` 객체의 리스트를 제공하세요. 아래 예제는 프롬프트를 가져오고 대응하는 `MCPPromptCall`을 만드는 방법을 보여 줍니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from mcp import ClientSession
    from deepeval.test_case import MCPPromptCall

    session = ClientSession(...)

    # Replace with your values
    prompt_name = "..."

    # Get prompt
    result = await session.get_prompt(prompt_name)

    # Format into deepeval
    mcp_prompt_called = MCPPromptCall(
        name=prompt_name,
        result=result,
    )
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { Client } from "@modelcontextprotocol/sdk/client/index.js";
    import { MCPPromptCall } from "deepeval/test-case";

    const session = new Client({ name: "my-mcp-client", version: "1.0.0" });

    // Replace with your values
    const promptName = "...";

    // Get prompt
    const result = await session.getPrompt({ name: promptName });

    // Format into deepeval
    const mcpPromptCalled = new MCPPromptCall({
      name: promptName,
      result,
    });
    ```

<!-- -->

`session.get_prompt()`가 반환하는 `result`는 `mcp.types`의 `GetPromptResult`입니다.

## MCP 평가하기

**단일 턴과 멀티턴** 사용 사례 모두에서 MCP를 평가할 수 있습니다. MCP 평가는 4단계로 이루어집니다.

- `MCPServer` 정의하기
- 런타임 기본 요소 데이터를 `deepeval`로 전달하기
- 이 데이터를 사용해 단일 턴 또는 멀티턴 테스트 케이스 만들기
- 정의한 테스트 케이스에 MCP 지표 실행하기

### 단일 턴

[`LLMTestCase`](evaluation-test-cases.md#llm-test-case)는 단일 턴 테스트 케이스이며, MCP 평가를 지원하기 위해 다음 선택적 매개변수를 받습니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case.mcp import (
        MCPServer,
        MCPToolCall,
        MCPResourceCall,
        MCPPromptCall
    )
    from deepeval.test_case import LLMTestCase
    from deepeval.metrics import MCPUseMetric
    from deepeval import evaluate

    # Create test case
    test_case = LLMTestCase(
        input="...", # Your input
        actual_output="..." # Your LLM app's output
        mcp_servers=[MCPServer(...)],
        mcp_tools_called=[MCPToolCall(...)],
        mcp_prompts_called=[MCPPromptCall(...)],
        mcp_resources_called=[MCPResourceCall(...)]
    )

    # Run evaluations
    evaluate(test_cases=[test_case], metrics=[MCPUseMetric])
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import {
      MCPServer,
      MCPToolCall,
      MCPResourceCall,
      MCPPromptCall,
      LLMTestCase,
    } from "deepeval/test-case";
    import { MCPUseMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    // Create test case
    const testCase = new LLMTestCase({
      input: "...", // Your input
      actualOutput: "...", // Your LLM app's output
      mcpServers: [new MCPServer({ serverName: "..." })],
      // Each `result` is the one your MCP client returned, unchanged
      mcpToolsCalled: [new MCPToolCall({ name: "...", args: {}, result: toolResult })],
      mcpPromptsCalled: [new MCPPromptCall({ name: "...", result: promptResult })],
      mcpResourcesCalled: [
        new MCPResourceCall({ uri: "...", result: resourceResult }),
      ],
    });

    // Run evaluations
    await evaluate([testCase], [new MCPUseMetric()]);
    ```

<!-- -->

보통 테스트 케이스의 모든 MCP 매개변수는 선택 사항입니다. 그러나 `MCPUseMetric` 같은 MCP 지표를 사용하려면 다음 중 일부를 제공해야 합니다.

- `mcp_servers`: `MCPServer`의 리스트입니다
- `mcp_tools_called`: LLM 앱이 사용한 `MCPToolCall` 객체의 리스트입니다
- `mcp_resources_called`: LLM 앱이 사용한 `MCPResourceCall` 객체의 리스트입니다
- `mcp_prompts_called`: LLM 앱이 사용한 `MCPPromptCall` 객체의 리스트입니다

`MCPUseMetric`에 대해서는 [여기](metrics-mcp-use.md)에서 더 알아볼 수 있습니다.

### 멀티턴

[`ConversationalTestCase`](evaluation-multiturn-test-cases.md#conversational-test-case)는 `MCPServer` 인스턴스를 추가하는 `mcp_server`라는 선택적 매개변수를 받으며, 이는 MCP 상호 작용을 어떻게 평가해야 하는지 `deepeval`에 알려 줍니다.

<!-- -->

=== "Python"

    ```python title="main.py"
    from deepeval.test_case import ConversationalTestCase
    from deepeval.metrics import MultiTurnMCPMetric
    from deepeval.test_case.mcp import MCPServer
    from deepeval import evaluate

    test_case = ConversationalTestCase(
        turns=turns,
        mcp_servers=[MCPServer(...), MCPServer(...)]
    )

    evaluate(test_cases=[test_case], metrics=[MultiTurnMCPMetric()])
    ```

=== "TypeScript"

    ```typescript title="main.ts"
    import { ConversationalTestCase, MCPServer } from "deepeval/test-case";
    import { MultiTurnMCPUseMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const testCase = new ConversationalTestCase({
      turns,
      mcpServers: [new MCPServer({ serverName: "..." }), new MCPServer({ serverName: "..." })],
    });

    await evaluate([testCase], [new MultiTurnMCPUseMetric()]);
    ```

<!-- -->

??? note "런타임에 턴의 MCP 기본 요소를 설정하는 방법을 보려면 여기를 클릭하세요"

    런타임에 기본 요소를 설정하기 위해 `Turn` 객체는 `LLMTestCase`와 마찬가지로 `mcp_tools_called`, `mcp_resources_called`, `mcp_prompts_called` 같은 선택적 매개변수를 받습니다.

    <!-- -->

    === "Python"

        ```python
        from deepeval.test_case.mcp import (
            MCPServer,
            MCPToolCall,
            MCPResourceCall,
            MCPPromptCall
        )
        from deepeval.test_case.mcp import MCPServer

        turns = [
            Turn(role="user", content="Some example input"),
            Turn(
                role="assistant",
                content="Do this too", # Your content here for a tool / resource / prompt call
                mcp_tools_called=[MCPToolCall(...)],
                mcp_resources_called=[MCPResourceCall(...)],
                mcp_prompts_called=[MCPPromptCall(...)],
            )
        ]

        test_case = ConversationalTestCase(
            turns=turns,
            mcp_servers=[MCPServer(...)],
        )
        ```

    === "TypeScript"

        ```typescript
        import {
          ConversationalTestCase,
          Turn,
          MCPServer,
          MCPToolCall,
          MCPResourceCall,
          MCPPromptCall,
        } from "deepeval/test-case";

        const turns = [
          new Turn({ role: "user", content: "Some example input" }),
          new Turn({
            role: "assistant",
            content: "Do this too", // Your content here for a tool / resource / prompt call
            // Each `result` is the one your MCP client returned, unchanged
            mcpToolsCalled: [
              new MCPToolCall({ name: "...", args: {}, result: toolResult }),
            ],
            mcpResourcesCalled: [
              new MCPResourceCall({ uri: "...", result: resourceResult }),
            ],
            mcpPromptsCalled: [
              new MCPPromptCall({ name: "...", result: promptResult }),
            ],
          }),
        ];

        const testCase = new ConversationalTestCase({
          turns,
          mcpServers: [new MCPServer({ serverName: "..." })],
        });
        ```

    <!-- -->

### 공유 MCP 서버

!!! info "Info"
    `evaluate()`의 `mcp_servers`는 현재 Python에서만 사용할 수 있습니다.

실행의 모든 테스트 케이스가 같은 MCP 서버와 통신한다면, 각 테스트 케이스에 반복해서 쓰는 대신 `evaluate()`에 한 번만 제공할 수 있습니다.

```python title="main.py"
from deepeval.test_case import LLMTestCase, MCPServer
from deepeval.metrics import MCPUseMetric
from deepeval import evaluate

evaluate(
    test_cases=[LLMTestCase(...), LLMTestCase(...)],
    metrics=[MCPUseMetric()],
    mcp_servers=[MCPServer(...)],
)
```

!!! info "Info"
    테스트 케이스의 `mcp_servers`가 우선하므로, 자체 서버를 정의한 테스트 케이스는 그대로 유지됩니다.

### 공식 MCP SDK 사용하기

공식 MCP Python SDK로 서버를 만들었다면 그 객체를 그대로 전달하세요. `deepeval`이 도구, 리소스, 프롬프트를 대신 읽으므로 `deepeval`의 `MCPServer`를 직접 만들 필요가 없습니다.

SDK의 서버 클래스도 이름이 *똑같이* `MCPServer`이므로, 둘 다 임포트할 때는 하나에 별칭을 붙이세요.

```python title="main.py"
from mcp.server import MCPServer
from deepeval.test_case import LLMTestCase
from deepeval import evaluate

server = MCPServer(name="GitHub")

@server.tool()
def search_issues(query: str) -> str:
    ...

evaluate(
    test_cases=[LLMTestCase(...)],
    metrics=[...],
    mcp_servers=[server],
)
```

테스트 케이스에 직접 전달하는 것을 포함해 `mcp_servers`를 받는 곳이라면 어디서나 두 형태를 모두 사용할 수 있으며, 한 리스트에 섞을 수도 있습니다. 공식 서버는 `list_tools()`, `list_resources()`, `list_prompts()`를 호출해 `deepeval`의 `MCPServer`로 변환되므로, 평가가 시작되면 `test_case.mcp_servers`에는 항상 `deepeval`의 `MCPServer`가 들어 있습니다.

!!! caution "Caution"
    SDK의 **서버** 객체만 지원합니다. 앱이 자체 MCP 서버를 정의하는 것이 아니라 다른 사람의 MCP 서버를 *사용할* 때 갖게 되는 `ClientSession`은 아직 받지 않습니다. 이 경우에는 [위에서](#mcp-server) 보여 준 대로 계속 `deepeval`의 `MCPServer`를 만들고 `session.list_tools()`의 기본 요소를 전달하세요.

`mcp_servers`를 제공하면 `deepeval`에 **각 도구 호출을 분류하는** 방법도 알려 줍니다. `name`이 MCP 서버 중 하나의 `available_tools` 항목과 일치하는 `ToolCall`은 `ToolCallType.MCP`로 태그가 지정되고, 나머지는 모두 `ToolCallType.FUNCTION`으로 유지됩니다.

```python title="main.py"
from mcp.types import Tool
from deepeval.test_case import LLMTestCase, ToolCall, MCPServer
from deepeval import evaluate

test_case = LLMTestCase(
    input="...",
    actual_output="...",
    tools_called=[ToolCall(name="search_issues"), ToolCall(name="my_local_tool")],
)

evaluate(
    test_cases=[test_case],
    metrics=[...],
    mcp_servers=[
        MCPServer(server_name="GitHub", available_tools=[Tool(name="search_issues")])
    ],
)

print(test_case.tools_called[0].type) # ToolCallType.MCP
print(test_case.tools_called[1].type) # ToolCallType.FUNCTION
```

이는 `LLMTestCase`의 `tools_called`와 `expected_tools`, 그리고 `ConversationalTestCase`에 있는 각 `Turn`의 `tools_called`에 적용됩니다. 테스트 실행을 Confident AI로 보낼 때 이 유형이 포함되며, Confident AI에서는 MCP 도구 호출이 일반 함수 호출과 별도로 레이블이 붙습니다.

!!! caution "Caution"
    도구 호출은 **이름으로** 일치시킵니다. 서버 중 하나의 MCP 도구와 이름이 같은 일반 함수는 `ToolCallType.MCP`로 태그가 지정됩니다.

!!! tip "Tip"
    [`ToolCorrectnessMetric`](metrics-tool-correctness.md)은 이름과 함께 유형도 일치시키므로, `MCP` 도구 호출은 이름이 같은 기대 `FUNCTION` 도구 호출에 대해 정확한 것으로 간주되지 않습니다.

✅ 완료했습니다. 이제 [MCP 지표](metrics-multi-turn-mcp-use.md)를 사용해 MCP 기반 애플리케이션에 평가를 실행할 수 있습니다.

## 자주 묻는 질문

??? question "`deepeval`은 MCP 기반 애플리케이션에서 무엇을 평가하나요?"
    앱이 도구, 리소스, 프롬프트 같은 MCP 기본 요소를 어떻게 사용하는지 평가합니다. 단일 턴과 멀티턴 상호 작용 모두에서 MCP 서버에 대한 호출을 포착하고 MCP 전용 지표로 점수를 매깁니다.

??? question "평가할 수 있는 세 가지 MCP 기본 요소는 무엇인가요?"
    **도구**(모델이 호출할 수 있는 함수), **리소스**(서버가 노출하는 데이터), **프롬프트**(서버가 제공하는 프롬프트 템플릿)입니다. 각각 런타임에 포착되어 `deepeval`의 테스트 케이스 객체로 만들어집니다.

??? question "테스트 케이스에 MCP 데이터를 연결하려면 어떻게 하나요?"
    단일 턴에서는 `LLMTestCase`의 MCP 호출 매개변수를 채우세요. 멀티턴에서는 `mcp_servers`를 통해 `ConversationalTestCase`에 `MCPServer` 인스턴스를 전달하고, 선택적으로 각 `Turn`에 `mcp_tools_called` 같은 턴별 호출을 설정하세요.

??? question "어떤 지표가 MCP 테스트 케이스와 함께 동작하나요?"
    `MultiTurnMCPMetric` 같은 [MCP 지표](metrics-multi-turn-mcp-use.md)를 사용해 앱이 올바른 도구, 리소스, 프롬프트를 정확하게 호출했는지 점수를 매기세요.

??? question "운영 환경에서 실패한 MCP 도구 호출을 잡아낼 수 있나요?"
    MCP 평가는 로컬에서 실행됩니다. 서비스가 시작되면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 도구, 리소스, 프롬프트 호출이 잘못된 운영 추적을 드러내고 다음 평가로 바꿉니다. 선택 사항이며 평가 코드를 바꿀 필요가 없습니다.
