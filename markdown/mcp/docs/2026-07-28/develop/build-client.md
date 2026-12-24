<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/develop/build-client | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP 클라이언트 만들기

모든 MCP 서버와 통합할 수 있는 클라이언트를 직접 만들어 봅니다.

이 튜토리얼에서는 MCP 서버에 연결하는 LLM 기반 챗봇 클라이언트를 만드는 방법을 배웁니다.

시작하기 전에 [MCP 서버 만들기](build-server.md) 튜토리얼을 먼저 살펴보면 클라이언트와 서버가 통신하는 방식을 이해하는 데 도움이 됩니다.

=== "Python"

    [이 튜토리얼의 전체 코드는 여기서 볼 수 있습니다.](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/mcp-client-python)

    ## 시스템 요구 사항

    시작하기 전에 시스템이 다음 요구 사항을 충족하는지 확인하세요.

    - macOS, Windows 또는 Linux 컴퓨터
    - 최신 버전의 Python 설치
    - 최신 버전의 `uv` 설치
    - [Python MCP SDK](https://github.com/modelcontextprotocol/python-sdk) 2.0.0 이상 사용([SDK 문서](https://py.sdk.modelcontextprotocol.io/) 참고)

    ## 환경 설정하기

    먼저 `uv`로 새 Python 프로젝트를 만듭니다.

    === "macOS/Linux"

        ```bash
        # Create project directory
        uv init mcp-client
        cd mcp-client

        # Create virtual environment
        uv venv

        # Activate virtual environment
        source .venv/bin/activate

        # Install required packages
        uv add mcp anthropic python-dotenv

        # Remove boilerplate files
        rm main.py

        # Create our main file
        touch client.py
        ```

    === "Windows"

        ```powershell
        # Create project directory
        uv init mcp-client
        cd mcp-client

        # Create virtual environment
        uv venv

        # Activate virtual environment
        .venv\Scripts\activate

        # Install required packages
        uv add mcp anthropic python-dotenv

        # Remove boilerplate files
        del main.py

        # Create our main file
        new-item client.py
        ```

    ## API 키 설정하기

    [Anthropic Console](https://console.anthropic.com/settings/keys)에서 발급받은 Anthropic API 키가 필요합니다.

    키를 저장할 `.env` 파일을 만드세요.

    ```bash
    echo "ANTHROPIC_API_KEY=your-api-key-goes-here" > .env
    ```

    `.env`를 `.gitignore`에 추가하세요.

    ```bash
    echo ".env" >> .gitignore
    ```

    !!! warning "Warning"

        `ANTHROPIC_API_KEY`를 안전하게 보관하세요!

    ## 클라이언트 만들기

    ### 임포트와 설정

    먼저 임포트와 파일의 나머지 부분이 공유하는 요소를 설정합니다.

    ```python
    import asyncio
    import sys

    from mcp import Client, StdioServerParameters
    from mcp.client.stdio import stdio_client
    from mcp_types import TextContent

    from anthropic import Anthropic
    from dotenv import load_dotenv

    load_dotenv()  # load environment variables from .env

    MODEL = "claude-haiku-5-5"
    # The model thinks adaptively unless told otherwise, and max_tokens caps thinking
    # plus the reply, so leave room for both.
    MAX_TOKENS = 10000
    MAX_TOOL_TURNS = 10
    anthropic = Anthropic()
    ```

    `Client`는 프로그램이 서버와 통신할 때 사용하는 단일 객체입니다. 도구 나열, 도구 호출, 리소스 읽기가 모두 이 객체의 메서드입니다.

    ### 서버 연결 관리

    다음으로, 주어진 서버 스크립트에 대해 어떤 프로세스를 시작할지 결정합니다.

    ```python
    def server_params(server_script_path: str) -> StdioServerParameters:
        """Describe the subprocess that runs an MCP server

        Args:
            server_script_path: Path to the server script (.py or .js)
        """
        if server_script_path.endswith(".py"):
            command = "python"
        elif server_script_path.endswith(".js"):
            command = "node"
        else:
            raise ValueError("Server script must be a .py or .js file")

        return StdioServerParameters(command=command, args=[server_script_path])
    ```

    `StdioServerParameters`는 연결이 아니라 설정입니다. `stdio_client()`가 이를 stdio 트랜스포트로 바꾸고, `Client`는 `async with` 블록에 진입할 때 그 트랜스포트를 엽니다. 이 두 가지는 `main()`에서 수행합니다.

    ### 쿼리 처리 로직

    이제 쿼리를 처리하고 도구 호출을 다루는 핵심 기능을 추가합니다.

    ```python
    async def process_query(client: Client, query: str) -> str:
        """Process a query using Claude and available tools"""
        messages = [
            {
                "role": "user",
                "content": query
            }
        ]

        tool_list = await client.list_tools()
        available_tools = [{
            "name": tool.name,
            "description": tool.description,
            "input_schema": tool.input_schema
        } for tool in tool_list.tools]

        final_text = []

        # Initial Claude API call
        response = anthropic.messages.create(
            model=MODEL,
            max_tokens=MAX_TOKENS,
            messages=messages,
            tools=available_tools
        )

        for _ in range(MAX_TOOL_TURNS):
            # Process response and collect tool calls
            tool_uses = []
            for content in response.content:
                if content.type == 'text':
                    final_text.append(content.text)
                elif content.type == 'tool_use':
                    tool_uses.append(content)

            if not tool_uses:
                return "\n".join(final_text)

            tool_results = []
            for tool_use in tool_uses:
                # Execute tool call
                result = await client.call_tool(tool_use.name, tool_use.input)
                final_text.append(f"[Calling tool {tool_use.name} with args {tool_use.input}]")

                tool_results.append({
                    "type": "tool_result",
                    "tool_use_id": tool_use.id,
                    "content": "\n".join(
                        block.text
                        for block in result.content
                        if isinstance(block, TextContent)
                    ),
                    "is_error": result.is_error
                })

            # Replay the assistant turn as returned, then answer all of its
            # tool calls in a single user message
            messages.append({"role": "assistant", "content": response.content})
            messages.append({"role": "user", "content": tool_results})

            # Get next response from Claude
            response = anthropic.messages.create(
                model=MODEL,
                max_tokens=MAX_TOKENS,
                messages=messages,
                tools=available_tools
            )

        # The turn cap was hit. Keep the last response's text. If it asked for
        # more tools, say they were not run.
        final_text.extend(content.text for content in response.content if content.type == 'text')
        if any(content.type == 'tool_use' for content in response.content):
            final_text.append(f"[Stopped after {MAX_TOOL_TURNS} tool-use turns]")
        return "\n".join(final_text)
    ```

    `call_tool`은 `CallToolResult`를 반환합니다. 그 `content`는 블록의 리스트이므로, `.text`를 읽기 전에 `TextContent`로 좁힙니다. 도구에서 예외가 발생해도 여기서는 예외가 발생하지 않습니다. 대신 `is_error`가 설정된 결과로 응답하며, 이 플래그를 전달하면 Claude가 메시지를 읽고 다른 방법을 시도할 수 있습니다.

    각 턴에서는 Claude가 반환한 어시스턴트 메시지를 thinking 블록까지 포함해 그대로 다시 보내고, 그 턴의 모든 `tool_use` 블록에 하나의 사용자 메시지로 응답합니다. Messages API는 이 둘이 맞지 않는 대화를 거부합니다. Claude가 계속 도구를 호출할 수 있도록 모든 호출에 `tools`를 포함하며, 루프는 Claude가 도구 없이 답하거나 `MAX_TOOL_TURNS`에 도달할 때까지 실행됩니다. 한도에 도달하면 클라이언트는 중단했다고 알립니다.

    ### 대화형 채팅 인터페이스

    이제 채팅 루프를 추가합니다.

    ```python
    async def chat_loop(client: Client) -> None:
        """Run an interactive chat loop"""
        print("\nMCP Client Started!")
        print("Type your queries or 'quit' to exit.")

        while True:
            try:
                query = (await asyncio.to_thread(input, "\nQuery: ")).strip()
            except EOFError:
                break

            if query.lower() == 'quit':
                break

            try:
                response = await process_query(client, query)
                print("\n" + response)
            except Exception as e:
                print(f"\nError: {e}")
    ```

    `input()`은 블로킹 함수이므로 워커 스레드에서 실행됩니다. 덕분에 입력하는 동안에도 이벤트 루프가 연결을 처리할 수 있습니다.

    ### 메인 진입점

    마지막으로 메인 실행 로직을 추가합니다.

    ```python
    async def main() -> None:
        if len(sys.argv) < 2:
            print("Usage: uv run client.py <path_to_server_script>")
            sys.exit(1)

        async with Client(stdio_client(server_params(sys.argv[1]))) as client:
            tool_list = await client.list_tools()
            tool_names = [tool.name for tool in tool_list.tools]
            print("\nConnected to server with tools:", tool_names)

            await chat_loop(client)


    if __name__ == "__main__":
        asyncio.run(main())
    ```

    이 `async with`가 연결 수명 주기의 전부입니다. 블록에 진입하면 서버를 시작하고 서버와 프로토콜 버전을 합의하며, 블록을 벗어나면 연결을 끊고 서브프로세스를 종료합니다. 직접 닫아야 할 것은 없습니다.

    전체 `client.py` 파일은 [여기](https://github.com/modelcontextprotocol/quickstart-resources/blob/main/mcp-client-python/client.py)에서 볼 수 있습니다.

    ## 주요 구성 요소 설명

    ### 1. 클라이언트 초기화

    - 단일 `Client`가 연결을 담당하며, `async with`가 그 수명 주기의 전부입니다
    - 호출해야 할 connect/close 쌍이 없고, 나중에 정리할 것도 없습니다
    - Claude와 상호작용하도록 Anthropic 클라이언트를 설정합니다

    ### 2. 서버 연결

    - Python 서버와 Node.js 서버를 모두 지원합니다
    - 서버 스크립트 유형의 유효성을 검사합니다
    - 서버를 서브프로세스로 시작하고 stdio로 통신합니다
    - 연결이 열리면 사용 가능한 도구를 나열합니다

    ### 3. 쿼리 처리

    - 쿼리마다 새 대화를 시작합니다
    - Claude의 응답과 도구 호출을 처리합니다
    - 한 턴의 모든 도구 호출을 실행한 뒤 하나의 메시지로 모두 응답합니다
    - Claude가 도구를 요청하는 동안 `MAX_TOOL_TURNS`까지 반복합니다
    - 결과를 일관된 응답으로 결합합니다

    ### 4. 대화형 인터페이스

    - 간단한 명령줄 인터페이스를 제공합니다
    - 사용자 입력을 처리하고 응답을 표시합니다
    - 기본적인 오류 처리를 포함합니다
    - 정상적으로 종료할 수 있습니다

    ### 5. 리소스 관리

    - `async with` 블록을 벗어나면 연결을 끊고 서버 서브프로세스를 종료합니다
    - 쿼리가 실패하면 세션을 끝내지 않고 보고합니다
    - `quit`를 입력하거나 표준 입력을 닫으면 깔끔하게 종료됩니다

    ## 자주 변경하는 부분

    1. **도구 처리**
        - 특정 도구 유형을 처리하도록 `process_query()`를 수정합니다
        - 쿼리당 도구 호출 횟수를 늘리거나 줄이도록 `MAX_TOOL_TURNS`를 조정합니다
        - 도구 호출에 대한 사용자 정의 오류 처리를 추가합니다
        - 도구별 응답 형식을 구현합니다

    2. **응답 처리**
        - 도구 결과의 형식을 지정하는 방식을 변경합니다
        - 응답 필터링이나 변환을 추가합니다
        - 사용자 정의 로깅을 구현합니다

    3. **사용자 인터페이스**
        - GUI나 웹 인터페이스를 추가합니다
        - 풍부한 콘솔 출력을 구현합니다
        - 명령 기록이나 자동 완성을 추가합니다

    ## 클라이언트 실행하기

    임의의 MCP 서버로 클라이언트를 실행하려면 다음과 같이 합니다.

    ```bash
    uv run client.py path/to/server.py # python server
    uv run client.py path/to/build/index.js # node server
    ```

    !!! note "Note"

        [서버 빠른 시작의 날씨 튜토리얼](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/weather-server-python)을 이어서 진행하고 있다면 명령은 다음과 비슷합니다: `uv run client.py .../quickstart-resources/weather-server-python/weather.py`

    클라이언트는 다음을 수행합니다.

    1. 지정된 서버에 연결합니다
    2. 사용 가능한 도구를 나열합니다
    3. 다음을 할 수 있는 대화형 채팅 세션을 시작합니다.
        - 쿼리 입력하기
        - 도구 실행 보기
        - Claude의 응답 받기

    서버 빠른 시작의 날씨 서버에 연결했을 때의 모습은 다음과 같습니다.

    ![](../../../../../mcp/images/client-claude-cli-python.png.webp)

    ## 동작 방식

    쿼리를 제출하면 다음과 같은 일이 일어납니다.

    1. 클라이언트가 서버에서 사용 가능한 도구 목록을 가져옵니다
    2. 쿼리가 도구 설명과 함께 Claude로 전송됩니다
    3. Claude가 어떤 도구를 사용할지(또는 사용하지 않을지) 결정합니다
    4. 클라이언트가 서버를 통해 요청된 도구 호출을 실행합니다
    5. 결과가 Claude로 다시 전송되고, Claude가 도구를 계속 요청하는 동안 `MAX_TOOL_TURNS`까지 3~5단계가 반복됩니다
    6. Claude가 자연어 응답을 제공합니다
    7. 응답이 표시됩니다

    ## 모범 사례

    1. **오류 처리**
        - 실패한 도구가 예외를 발생시키기를 기대하지 말고 `result.is_error`를 확인하세요
        - 끝나지 않는 쿼리도 반환되도록 도구 루프에 한도를 유지하세요
        - 의미 있는 오류 메시지를 제공하세요
        - 연결 문제를 적절히 처리하세요

    2. **리소스 관리**
        - `async with` 블록이 연결을 소유하게 하세요
        - 서버가 필요한 동안에는 연결을 열어 두세요
        - 서버 연결 끊김을 처리하세요

    3. **보안**
        - API 키를 `.env`에 안전하게 저장하세요
        - 서버 응답의 유효성을 검사하세요
        - 도구 권한에 주의하세요

    4. **도구 이름**
        - 도구 이름은 [여기](../../../specification/2026-07-28/server/tools.md#tool-names)에 명시된 형식에 따라 유효성을 검사할 수 있습니다
        - 도구 이름이 명시된 형식을 따르면 MCP 클라이언트의 유효성 검사에 실패하지 않아야 합니다

    ## 문제 해결

    ### 서버 경로 문제

    - 서버 스크립트의 경로가 올바른지 다시 확인하세요
    - 상대 경로가 동작하지 않으면 절대 경로를 사용하세요
    - Windows 사용자는 경로에 슬래시(/)나 이스케이프한 백슬래시(\\)를 사용해야 합니다
    - 서버 파일의 확장자가 올바른지 확인하세요(Python은 .py, Node.js는 .js)

    올바른 경로 사용 예:

    ```bash
    # Relative path
    uv run client.py ./server/weather.py

    # Absolute path
    uv run client.py /Users/username/projects/mcp-server/weather.py

    # Windows path (either format works)
    uv run client.py C:/projects/mcp-server/weather.py
    uv run client.py C:\\projects\\mcp-server\\weather.py
    ```

    ### 응답 시간

    - 첫 응답이 돌아오기까지 최대 30초가 걸릴 수 있습니다
    - 이는 정상이며, 그동안 다음 작업이 이루어집니다.
        - 서버가 초기화됩니다
        - Claude가 쿼리를 처리합니다
        - 도구가 실행됩니다
    - 이후 응답은 보통 더 빠릅니다
    - 처음 기다리는 동안에는 프로세스를 중단하지 마세요

    ### 일반적인 오류 메시지

    다음과 같은 메시지가 보이는 경우:

    - `FileNotFoundError`: 명령(`python`, `node`)을 사용할 수 있는지 확인하세요
    - `Connection closed`: 서버 경로를 확인하고, 서버 명령을 직접 실행해 시작되는지 확인하세요
    - `Tool execution failed`: 도구에 필요한 환경 변수가 설정되어 있는지 확인하세요
    - `Timeout error`: `Client`의 `read_timeout_seconds`를 늘리는 것을 고려하세요

=== "TypeScript"

    [이 튜토리얼의 전체 코드는 여기서 볼 수 있습니다.](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/mcp-client-typescript)

    ## 시스템 요구 사항

    시작하기 전에 시스템이 다음 요구 사항을 충족하는지 확인하세요.

    - macOS, Windows 또는 Linux 컴퓨터
    - Node.js 20 이상 설치
    - 최신 버전의 `npm` 설치
    - Anthropic API 키(Claude)

    ## 환경 설정하기

    먼저 프로젝트를 만들고 설정합니다.

    === "macOS/Linux"

        ```bash
        # Create project directory
        mkdir mcp-client-typescript
        cd mcp-client-typescript

        # Initialize npm project
        npm init -y

        # Install dependencies
        npm install @anthropic-ai/sdk @modelcontextprotocol/client dotenv

        # Install dev dependencies
        npm install -D @types/node typescript

        # Create source file
        touch index.ts
        ```

    === "Windows"

        ```powershell
        # Create project directory
        md mcp-client-typescript
        cd mcp-client-typescript

        # Initialize npm project
        npm init -y

        # Install dependencies
        npm install @anthropic-ai/sdk @modelcontextprotocol/client dotenv

        # Install dev dependencies
        npm install -D @types/node typescript

        # Create source file
        new-item index.ts
        ```

    `package.json`을 업데이트해 `type: "module"`과 빌드 스크립트를 설정하세요.

    ```json title="package.json"
    {
      "type": "module",
      "scripts": {
        "build": "tsc && node -e \"require('fs').chmodSync('build/index.js', '755')\""
      }
    }
    ```

    프로젝트 루트에 `tsconfig.json`을 만드세요.

    ```json title="tsconfig.json"
    {
      "compilerOptions": {
        "target": "ES2022",
        "module": "Node16",
        "moduleResolution": "Node16",
        "types": ["node"],
        "outDir": "./build",
        "rootDir": "./",
        "strict": true,
        "esModuleInterop": true,
        "skipLibCheck": true,
        "forceConsistentCasingInFileNames": true
      },
      "include": ["index.ts"],
      "exclude": ["node_modules"]
    }
    ```

    ## API 키 설정하기

    [Anthropic Console](https://console.anthropic.com/settings/keys)에서 발급받은 Anthropic API 키가 필요합니다.

    키를 저장할 `.env` 파일을 만드세요.

    ```bash
    echo "ANTHROPIC_API_KEY=<your key here>" > .env
    ```

    `.env`를 `.gitignore`에 추가하세요.

    ```bash
    echo ".env" >> .gitignore
    ```

    !!! warning "Warning"

        `ANTHROPIC_API_KEY`를 안전하게 보관하세요!

    ## 클라이언트 만들기

    ### 기본 클라이언트 구조

    먼저 `index.ts`에서 임포트를 설정하고 기본 클라이언트 클래스를 만듭니다.

    ```typescript
    import { Anthropic } from "@anthropic-ai/sdk";
    import {
      ContentBlockParam,
      MessageParam,
      Tool,
      ToolResultBlockParam,
      ToolUseBlock,
    } from "@anthropic-ai/sdk/resources/messages/messages.mjs";
    import { Client } from "@modelcontextprotocol/client";
    import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
    import readline from "readline/promises";
    import dotenv from "dotenv";

    dotenv.config();

    const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
    if (!ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY is not set");
    }

    const MODEL = "claude-haiku-5-5";
    // The model thinks adaptively unless told otherwise, and max_tokens caps
    // thinking plus the reply, so leave room for both.
    const MAX_TOKENS = 10000;
    const MAX_TOOL_TURNS = 10;

    class MCPClient {
      private mcp: Client;
      private anthropic: Anthropic;
      private transport: StdioClientTransport | null = null;
      private tools: Tool[] = [];

      constructor() {
        this.anthropic = new Anthropic({
          apiKey: ANTHROPIC_API_KEY,
        });
        // 'auto' probes server/discover, falling back to the 2025-11-25 handshake.
        // The SDK's default is 'legacy'.
        this.mcp = new Client(
          { name: "mcp-client-cli", version: "1.0.0" },
          { versionNegotiation: { mode: "auto" } },
        );
      }
      // methods will go here
    }
    ```

    ### 서버 연결 관리

    다음으로, MCP 서버에 연결하는 메서드를 구현합니다.

    ```typescript
    async connectToServer(serverScriptPath: string) {
      try {
        const isJs = serverScriptPath.endsWith(".js");
        const isPy = serverScriptPath.endsWith(".py");
        if (!isJs && !isPy) {
          throw new Error("Server script must be a .js or .py file");
        }
        const command = isPy
          ? process.platform === "win32"
            ? "python"
            : "python3"
          : process.execPath;

        this.transport = new StdioClientTransport({
          command,
          args: [serverScriptPath],
        });
        await this.mcp.connect(this.transport);

        const toolsResult = await this.mcp.listTools();
        this.tools = toolsResult.tools.map((tool) => {
          return {
            name: tool.name,
            description: tool.description,
            input_schema: tool.inputSchema,
          };
        });
        console.log(
          "Connected to server with tools:",
          this.tools.map(({ name }) => name)
        );
      } catch (e) {
        console.log("Failed to connect to MCP server: ", e);
        throw e;
      }
    }
    ```

    ### 쿼리 처리 로직

    이제 쿼리를 처리하고 도구 호출을 다루는 핵심 기능을 추가합니다.

    ```typescript
    async processQuery(query: string) {
      const messages: MessageParam[] = [
        {
          role: "user",
          content: query,
        },
      ];

      let response = await this.anthropic.messages.create({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        messages,
        tools: this.tools,
      });

      const finalText: string[] = [];

      for (let turn = 0; turn < MAX_TOOL_TURNS; turn++) {
        const toolUses: ToolUseBlock[] = [];

        for (const block of response.content) {
          if (block.type === "text") {
            finalText.push(block.text);
          } else if (block.type === "tool_use") {
            toolUses.push(block);
          }
        }

        if (toolUses.length === 0) {
          return finalText.join("\n");
        }

        const toolResults: ToolResultBlockParam[] = [];
        for (const toolUse of toolUses) {
          const toolArgs = toolUse.input as { [x: string]: unknown } | undefined;
          finalText.push(
            `[Calling tool ${toolUse.name} with args ${JSON.stringify(toolArgs)}]`
          );

          const result = await this.mcp.callTool({
            name: toolUse.name,
            arguments: toolArgs,
          });

          toolResults.push({
            type: "tool_result",
            tool_use_id: toolUse.id,
            content: result.content
              .filter((block) => block.type === "text")
              .map((block) => block.text)
              .join("\n"),
            is_error: result.isError === true,
          });
        }

        messages.push({
          role: "assistant",
          content: response.content as unknown as ContentBlockParam[],
        });
        messages.push({ role: "user", content: toolResults });

        response = await this.anthropic.messages.create({
          model: MODEL,
          max_tokens: MAX_TOKENS,
          messages,
          tools: this.tools,
        });
      }

      // The turn cap was hit. Keep the last response's text. If it asked for
      // more tools, say they were not run.
      let wantsTools = false;
      for (const block of response.content) {
        if (block.type === "text") {
          finalText.push(block.text);
        } else if (block.type === "tool_use") {
          wantsTools = true;
        }
      }
      if (wantsTools) {
        finalText.push(`[Stopped after ${MAX_TOOL_TURNS} tool-use turns]`);
      }
      return finalText.join("\n");
    }
    ```

    각 턴에서는 서버를 호출하기 전에 모든 `tool_use` 블록을 수집한 다음, 어시스턴트 턴 전체를 반환된 그대로(thinking 블록 포함) 다시 보내고, 이어서 호출마다 `tool_result` 블록을 하나씩 담은 하나의 사용자 메시지를 보냅니다. `callTool`은 `content`가 블록의 리스트인 `CallToolResult`를 반환하므로, 코드는 `.text`를 읽기 전에 `text` 블록으로 좁힙니다. 도구가 실패해도 여기서는 예외가 발생하지 않습니다. 대신 `isError`가 설정된 결과로 응답하며, 이 플래그를 `is_error`로 전달하면 Claude가 메시지를 읽고 다른 방법을 시도할 수 있습니다. 모든 요청에 `tools`가 포함되므로, Claude는 답을 얻을 때까지 최대 `MAX_TOOL_TURNS`번 도구를 계속 호출할 수 있습니다.

    ### 대화형 채팅 인터페이스

    이제 채팅 루프와 정리 기능을 추가합니다.

    ```typescript
    async chatLoop() {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });
      // rl.question() doesn't reject on stdin EOF on its own. Wire its close
      // event to an AbortSignal so EOF (Ctrl-D) and SIGINT both unblock it.
      const ac = new AbortController();
      const onClose = () => ac.abort();
      rl.on("close", onClose);
      const onSigint = () => rl.close();
      process.once("SIGINT", onSigint);

      try {
        console.log("\nMCP Client Started!");
        console.log("Type your queries or 'quit' to exit.");

        while (true) {
          let message: string;
          try {
            message = await rl.question("\nQuery: ", { signal: ac.signal });
          } catch {
            break;
          }

          if (message.toLowerCase() === "quit") {
            break;
          }
          const response = await this.processQuery(message);
          console.log("\n" + response);
        }
      } finally {
        process.off("SIGINT", onSigint);
        rl.off("close", onClose);
        rl.close();
      }
    }

    async cleanup() {
      await this.mcp.close();
    }
    ```

    stdin을 닫거나(Ctrl-D) Ctrl-C를 누르면 대기 중인 `rl.question()`이 중단되고 루프를 빠져나오므로, 클라이언트는 `ERR_USE_AFTER_CLOSE`로 실패하지 않고 `cleanup()`에 도달해 상태 0으로 종료됩니다.

    ### 메인 진입점

    마지막으로 메인 실행 로직을 추가합니다.

    ```typescript
    async function main() {
      if (process.argv.length < 3) {
        console.log("Usage: node build/index.js <path_to_server_script>");
        return;
      }
      const mcpClient = new MCPClient();
      try {
        await mcpClient.connectToServer(process.argv[2]);
        await mcpClient.chatLoop();
      } catch (e) {
        console.error("Error:", e);
        await mcpClient.cleanup();
        process.exit(1);
      } finally {
        await mcpClient.cleanup();
        process.exit(0);
      }
    }

    main();
    ```

    ## 클라이언트 실행하기

    임의의 MCP 서버로 클라이언트를 실행하려면 다음과 같이 합니다.

    ```bash
    # Build TypeScript
    npm run build

    # Run the client
    node build/index.js path/to/server.py # python server
    node build/index.js path/to/build/index.js # node server
    ```

    !!! note "Note"

        [서버 빠른 시작의 날씨 튜토리얼](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/weather-server-typescript)을 이어서 진행하고 있다면 명령은 다음과 비슷합니다: `node build/index.js .../quickstart-resources/weather-server-typescript/build/index.js`

    **클라이언트는 다음을 수행합니다.**

    1. 지정된 서버에 연결합니다
    2. 사용 가능한 도구를 나열합니다
    3. 다음을 할 수 있는 대화형 채팅 세션을 시작합니다.
        - 쿼리 입력하기
        - 도구 실행 보기
        - Claude의 응답 받기

    ## 동작 방식

    쿼리를 제출하면 다음과 같은 일이 일어납니다.

    1. 클라이언트가 서버에서 사용 가능한 도구 목록을 가져옵니다
    2. 쿼리가 도구 설명과 함께 Claude로 전송됩니다
    3. Claude가 어떤 도구를 사용할지(또는 사용하지 않을지) 결정합니다
    4. 클라이언트가 서버를 통해 요청된 모든 도구 호출을 실행합니다
    5. 어시스턴트 턴과 모든 도구 결과가 도구를 다시 첨부한 하나의 요청으로 Claude에 전송됩니다
    6. Claude가 도구를 더 요청하거나(루프는 최대 `MAX_TOOL_TURNS`번까지 허용합니다) 자연어 응답을 제공합니다
    7. 응답이 표시됩니다

    ## 모범 사례

    1. **오류 처리**
        - 더 나은 오류 감지를 위해 TypeScript의 타입 시스템을 사용하세요
        - 실패한 도구가 예외를 발생시키기를 기대하지 말고 `result.isError`를 확인하세요
        - 의미 있는 오류 메시지를 제공하세요
        - 연결 문제를 적절히 처리하세요

    2. **보안**
        - API 키를 `.env`에 안전하게 저장하세요
        - 서버 응답의 유효성을 검사하세요
        - 도구 권한에 주의하세요

    ## 문제 해결

    ### 서버 경로 문제

    - 서버 스크립트의 경로가 올바른지 다시 확인하세요
    - 상대 경로가 동작하지 않으면 절대 경로를 사용하세요
    - Windows 사용자는 경로에 슬래시(/)나 이스케이프한 백슬래시(\\)를 사용해야 합니다
    - 서버 파일의 확장자가 올바른지 확인하세요(Node.js는 .js, Python은 .py)

    올바른 경로 사용 예:

    ```bash
    # Relative path
    node build/index.js ./server/build/index.js

    # Absolute path
    node build/index.js /Users/username/projects/mcp-server/build/index.js

    # Windows path (either format works)
    node build/index.js C:/projects/mcp-server/build/index.js
    node build/index.js C:\\projects\\mcp-server\\build\\index.js
    ```

    ### 응답 시간

    - 첫 응답이 돌아오기까지 최대 30초가 걸릴 수 있습니다
    - 이는 정상이며, 그동안 다음 작업이 이루어집니다.
        - 서버가 초기화됩니다
        - Claude가 쿼리를 처리합니다
        - 도구가 실행됩니다
    - 이후 응답은 보통 더 빠릅니다
    - 처음 기다리는 동안에는 프로세스를 중단하지 마세요

    ### 일반적인 오류 메시지

    다음과 같은 메시지가 보이는 경우:

    - `Error: Cannot find module`: 빌드 폴더를 확인하고 TypeScript 컴파일이 성공했는지 확인하세요
    - `Connection closed`: 서버 경로를 확인하고, 서버 명령을 직접 실행해 시작되는지 확인하세요
    - `Tool execution failed`: 도구에 필요한 환경 변수가 설정되어 있는지 확인하세요
    - `ANTHROPIC_API_KEY is not set`: .env 파일과 환경 변수를 확인하세요
    - `TypeError`: 도구 인수에 올바른 타입을 사용하고 있는지 확인하세요
    - `BadRequestError`: Anthropic API에 접근할 크레딧이 충분한지 확인하세요

=== "Java"

    !!! note "Note"

        이 클라이언트는 Java SDK의 최신 안정 릴리스가 지원하는 MCP 프로토콜 버전 2025-11-25를 사용합니다. 해당 버전을 받아들이는 서버에는 연결할 수 있지만, 2026-07-28만 받아들이는 서버에는 연결할 수 없습니다. [하위 호환성](../../../specification/2026-07-28/basic/versioning.md#backward-compatibility-with-initialization-based-versions)을 참고하세요.

    !!! note "Note"

        이것은 Spring AI MCP 자동 설정과 부트 스타터에 기반한 빠른 시작 데모입니다.
        동기 및 비동기 MCP 클라이언트를 수동으로 만드는 방법을 알아보려면 [Java SDK 클라이언트](https://java.sdk.modelcontextprotocol.io/) 문서를 참고하세요.

    이 예제는 Spring AI의 Model Context Protocol(MCP)과 [Brave Search MCP 서버](https://github.com/modelcontextprotocol/servers-archived/tree/main/src/brave-search)를 결합한 대화형 챗봇을 만드는 방법을 보여 줍니다. 이 애플리케이션은 Anthropic의 Claude AI 모델을 기반으로 한 대화형 인터페이스를 만들며, Brave Search로 인터넷을 검색해 실시간 웹 데이터와 자연어로 상호작용할 수 있게 합니다.
    [이 튜토리얼의 전체 코드는 여기서 볼 수 있습니다.](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot)

    ## 시스템 요구 사항

    시작하기 전에 시스템이 다음 요구 사항을 충족하는지 확인하세요.

    - Java 17 이상
    - Maven 3.6 이상
    - npm
    - Anthropic API 키(Claude)
    - Brave Search API 키

    ## 환경 설정하기

    1. `npx`가 포함된 [npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm)을 설치합니다.

    2. 저장소를 복제합니다.

        ```bash
        git clone https://github.com/spring-projects/spring-ai-examples.git
        cd spring-ai-examples/model-context-protocol/web-search/brave-chatbot
        ```

    3. API 키를 설정합니다.

        ```bash
        export ANTHROPIC_API_KEY='your-anthropic-api-key-here'
        export BRAVE_API_KEY='your-brave-api-key-here'
        ```

    4. 애플리케이션을 빌드합니다.

        ```bash
        ./mvnw clean install
        ```

    5. Maven으로 애플리케이션을 실행합니다.

        ```bash
        ./mvnw spring-boot:run
        ```

    !!! warning "Warning"

        `ANTHROPIC_API_KEY`와 `BRAVE_API_KEY`를 안전하게 보관하세요!

    ## 동작 방식

    애플리케이션은 여러 구성 요소를 통해 Spring AI를 Brave Search MCP 서버와 통합합니다.

    ### MCP 클라이언트 설정

    1. pom.xml에 필요한 의존성:

    ```xml
    <dependency>
        <groupId>org.springframework.ai</groupId>
        <artifactId>spring-ai-starter-mcp-client</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.ai</groupId>
        <artifactId>spring-ai-starter-model-anthropic</artifactId>
    </dependency>
    ```

    2. 애플리케이션 프로퍼티(application.yml):

    ```yml
    spring:
      ai:
        mcp:
          client:
            enabled: true
            name: brave-search-client
            version: 1.0.0
            type: SYNC
            request-timeout: 20s
            stdio:
              servers-configuration: classpath:/mcp-servers-config.json
            toolcallback:
              enabled: true
        anthropic:
          api-key: ${ANTHROPIC_API_KEY}
    ```

    이렇게 하면 `spring-ai-starter-mcp-client`가 활성화되어 제공된 서버 설정에 따라 하나 이상의 `McpClient`가 만들어집니다.
    `spring.ai.mcp.client.toolcallback.enabled=true` 프로퍼티는 모든 MCP 도구를 Spring AI 도구로 자동 등록하는 도구 콜백 메커니즘을 활성화합니다.
    기본적으로 활성화되어 있습니다.

    3. MCP 서버 설정(`mcp-servers-config.json`):

    ```json
    {
      "mcpServers": {
        "brave-search": {
          "command": "npx",
          "args": ["-y", "@modelcontextprotocol/server-brave-search@0.6.2"],
          "env": {
            "BRAVE_API_KEY": "<PUT YOUR BRAVE API KEY>"
          }
        }
      }
    }
    ```

    ### 채팅 구현

    챗봇은 MCP 도구가 통합된 Spring AI의 ChatClient로 구현됩니다.

    ```java
    var chatClient = chatClientBuilder
        .defaultSystem("You are useful assistant, expert in AI and Java.")
        .defaultTools(SyncMcpToolCallbackProvider.builder().mcpClients(mcpSyncClients).build())
        .defaultAdvisors(MessageChatMemoryAdvisor.builder(MessageWindowChatMemory.builder().build()).build())
        .build();
    ```

    주요 기능은 다음과 같습니다.

    - 자연어 이해에 Claude AI 모델을 사용합니다
    - MCP를 통해 Brave Search를 통합해 실시간 웹 검색 기능을 제공합니다
    - MessageWindowChatMemory를 사용해 대화 메모리를 유지합니다
    - 대화형 명령줄 애플리케이션으로 실행됩니다

    ### 빌드와 실행

    ```bash
    ./mvnw clean install
    java -jar ./target/ai-mcp-brave-chatbot-0.0.1-SNAPSHOT.jar
    ```

    또는

    ```bash
    ./mvnw spring-boot:run
    ```

    애플리케이션은 질문할 수 있는 대화형 채팅 세션을 시작합니다. 챗봇은 쿼리에 답하기 위해 인터넷에서 정보를 찾아야 할 때 Brave Search를 사용합니다.

    챗봇은 다음을 할 수 있습니다.

    - 내장된 지식으로 질문에 답하기
    - 필요할 때 Brave Search로 웹 검색하기
    - 대화의 이전 메시지에서 컨텍스트 기억하기
    - 여러 소스의 정보를 결합해 포괄적인 답변 제공하기

    ### 고급 설정

    MCP 클라이언트는 다음과 같은 추가 설정 옵션을 지원합니다.

    - `McpClientCustomizer<McpClient.SyncSpec>` 또는 `McpClientCustomizer<McpClient.AsyncSpec>` 빈을 통한 클라이언트 사용자 정의
    - 여러 트랜스포트 유형을 사용하는 여러 클라이언트: `STDIO`와 Streamable HTTP
    - Spring AI의 도구 실행 프레임워크와의 통합
    - 자동 클라이언트 초기화 및 수명 주기 관리

    Streamable HTTP로 원격 MCP 서버에 연결하려면 연결 URL을 설정하세요.

    ```properties
    spring.ai.mcp.client.streamable-http.connections.server1.url=http://localhost:8080
    ```

    WebFlux 기반 애플리케이션에서는 WebFlux 스타터를 대신 사용할 수 있습니다.

    ```xml
    <dependency>
        <groupId>org.springframework.ai</groupId>
        <artifactId>spring-ai-starter-mcp-client-webflux</artifactId>
    </dependency>
    ```

    비슷한 기능을 제공하지만 WebFlux 기반 Streamable HTTP 트랜스포트 구현을 사용하며, 프로덕션 배포에 권장됩니다.

=== "Kotlin"

    !!! note "Note"

        이 클라이언트는 Kotlin SDK의 최신 안정 릴리스가 지원하는 MCP 프로토콜 버전 2025-11-25를 사용합니다. 해당 버전을 받아들이는 서버에는 연결할 수 있지만, 2026-07-28만 받아들이는 서버에는 연결할 수 없습니다. [하위 호환성](../../../specification/2026-07-28/basic/versioning.md#backward-compatibility-with-initialization-based-versions)을 참고하세요.

    [이 튜토리얼의 전체 코드는 여기서 볼 수 있습니다.](https://github.com/modelcontextprotocol/kotlin-sdk/tree/main/samples/kotlin-mcp-client)

    ## 시스템 요구 사항

    시작하기 전에 시스템이 다음 요구 사항을 충족하는지 확인하세요.

    - JDK 17 이상
    - Anthropic API 키(Claude)

    ## 환경 설정하기

    아직 설치하지 않았다면 먼저 `java`와 `gradle`을 설치합니다.
    `java`는 [공식 Oracle JDK 웹사이트](https://www.oracle.com/java/technologies/downloads/)에서 내려받을 수 있습니다.
    `java` 설치를 확인하세요.

    ```bash
    java --version
    ```

    이제 프로젝트를 만들고 설정합니다.

    === "macOS/Linux"

        ```bash
        # Create a new directory for our project
        mkdir kotlin-mcp-client
        cd kotlin-mcp-client

        # Initialize a new kotlin project
        gradle init
        ```

    === "Windows"

        ```powershell
        # Create a new directory for our project
        md kotlin-mcp-client
        cd kotlin-mcp-client
        # Initialize a new kotlin project
        gradle init
        ```

    `gradle init`을 실행한 뒤 프로젝트 유형으로 **Application**을, 프로그래밍 언어로 **Kotlin**을 선택하세요.

    또는 [IntelliJ IDEA 프로젝트 마법사](https://kotlinlang.org/docs/jvm-get-started.html)를 사용해 Kotlin 애플리케이션을 만들 수도 있습니다.

    프로젝트를 만든 뒤 `build.gradle.kts`의 내용을 다음으로 바꾸세요.

    ```kotlin title="build.gradle.kts"
    // Check latest versions at https://github.com/modelcontextprotocol/kotlin-sdk/releases
    val mcpVersion = "0.16.0"
    val ktorVersion = "3.2.3"
    val anthropicVersion = "2.15.0"
    val slf4jVersion = "2.0.17"

    plugins {
        kotlin("jvm") version "2.3.20"
        id("com.gradleup.shadow") version "8.3.9"
        application
    }

    version = "0.1.0"

    repositories {
        mavenCentral()
    }

    application {
        mainClass.set("MainKt")
    }

    dependencies {
        implementation("io.modelcontextprotocol:kotlin-sdk:$mcpVersion")
        implementation("io.ktor:ktor-client-cio:$ktorVersion")
        implementation("com.anthropic:anthropic-java:$anthropicVersion")
        implementation("org.slf4j:slf4j-simple:$slf4jVersion")
    }
    ```

    모든 것이 올바르게 설정되었는지 확인하세요.

    ```bash
    ./gradlew build
    ```

    ## API 키 설정하기

    [Anthropic Console](https://console.anthropic.com/settings/keys)에서 발급받은 Anthropic API 키가 필요합니다.

    API 키를 설정하세요.

    ```bash
    export ANTHROPIC_API_KEY='your-anthropic-api-key-here'
    ```

    !!! warning "Warning"

        `ANTHROPIC_API_KEY`를 안전하게 보관하세요!

    ## 클라이언트 만들기

    ### 기본 클라이언트 구조

    먼저 기본 클라이언트 클래스를 만듭니다.

    ```kotlin
    private const val MODEL = "claude-haiku-5-5"
    // The model thinks adaptively unless told otherwise, and max_tokens caps thinking
    // plus the reply, so leave room for both.
    private const val MAX_TOKENS = 10_000L
    private const val MAX_TOOL_TURNS = 10

    class MCPClient(apiKey: String) : AutoCloseable {
        private val anthropic = AnthropicOkHttpClient.builder()
            .apiKey(apiKey)
            .build()

      private val mcp: Client = Client(
            clientInfo = Implementation(name = "mcp-client-cli", version = "1.0.0")
      )
        private var serverProcess: Process? = null
        private lateinit var tools: List<ToolUnion>

        // methods will go here

        override fun close() {
            runBlocking {
                mcp.close()
            }
            serverProcess?.destroy()
            anthropic.close()
        }
    }
    ```

    ### 서버 연결 관리

    다음으로, MCP 서버에 연결하는 메서드를 구현합니다.

    ```kotlin
    suspend fun connectToServer(serverScriptPath: String) {
        val command = buildList {
            when (serverScriptPath.substringAfterLast(".")) {
                "js" -> add("node")
                "py" -> add(if (System.getProperty("os.name").lowercase().contains("win")) "python" else "python3")
                "jar" -> addAll(listOf("java", "-jar"))
                else -> throw IllegalArgumentException("Server script must be a .js, .py or .jar file")
            }
            add(serverScriptPath)
        }

        val process = ProcessBuilder(command).start()
        serverProcess = process

        val transport = StdioClientTransport(
            input = process.inputStream.asSource().buffered(),
            output = process.outputStream.asSink().buffered(),
        )

        mcp.connect(transport)

        val toolsResult = mcp.listTools()
        tools = toolsResult.tools.map { tool ->
            ToolUnion.ofTool(
                Tool.builder()
                    .name(tool.name)
                    .description(tool.description ?: "")
                    .inputSchema(
                        Tool.InputSchema.builder()
                            .type(JsonValue.from(tool.inputSchema.type))
                            .properties(tool.inputSchema.properties?.toJsonValue() ?: EmptyJsonObject.toJsonValue())
                            .putAdditionalProperty("required", JsonValue.from(tool.inputSchema.required))
                            .build(),
                    )
                    .build(),
            )
        }
        println("Connected to server with tools: ${tools.joinToString(", ") { it.tool().get().name() }}")
    }
    ```

    ??? note "JsonObject.toJsonValue() 헬퍼"

        이 헬퍼는 Jackson을 사용해 kotlinx.serialization의 `JsonObject`를 Anthropic SDK의 `JsonValue`로 변환합니다.

        ```kotlin
        private fun JsonObject.toJsonValue(): JsonValue {
            val mapper = ObjectMapper()
            val node = mapper.readTree(this.toString())
            return JsonValue.fromJsonNode(node)
        }
        ```

    ### 쿼리 처리 로직

    이제 쿼리를 처리하고 도구 호출을 다루는 핵심 기능을 추가합니다. Claude는 한 턴에 여러 도구를 요청할 수 있고 결과를 읽은 뒤 더 요청할 수도 있으므로, 클라이언트는 루프를 실행합니다. 요청된 모든 도구를 실행하고, 모든 결과를 하나의 메시지로 다시 보내고, Claude가 도구 호출 없이 답하거나 `MAX_TOOL_TURNS`에 도달할 때까지 반복합니다.

    ```kotlin
    suspend fun processQuery(query: String): String {
        val messages = mutableListOf(
            MessageParam.builder()
                .role(MessageParam.Role.USER)
                .content(query)
                .build(),
        )

        var response = anthropic.messages().create(
            MessageCreateParams.builder()
                .model(MODEL)
                .maxTokens(MAX_TOKENS)
                .messages(messages)
                .tools(tools)
                .build(),
        )

        val finalText = mutableListOf<String>()

        repeat(MAX_TOOL_TURNS) {
            val toolUses = mutableListOf<ToolUseBlock>()
            response.content().forEach { block ->
                when {
                    block.isText() -> finalText.add(block.text().get().text())
                    block.isToolUse() -> toolUses.add(block.toolUse().get())
                }
            }

            if (toolUses.isEmpty()) return finalText.joinToString("\n")

            val toolResults = toolUses.map { toolUse ->
                val toolArgs = toolUse._input().convert(object : TypeReference<Map<String, JsonValue>>() {})
                finalText.add("[Calling tool ${toolUse.name()} with args $toolArgs]")

                val result = mcp.callTool(
                    name = toolUse.name(),
                    arguments = toolArgs ?: emptyMap(),
                )

                // content is a list of block types, so forward only the text ones. MCP
                // and Anthropic block shapes differ, so other kinds need converting.
                ContentBlockParam.ofToolResult(
                    ToolResultBlockParam.builder()
                        .toolUseId(toolUse.id())
                        .content(result.content.filterIsInstance<TextContent>().joinToString("\n") { it.text })
                        .apply { if (result.isError == true) isError(true) }
                        .build(),
                )
            }

            // Replay the full assistant turn, tool_use blocks included, then send
            // every tool result of this turn in one user message.
            messages.add(
                MessageParam.builder()
                    .role(MessageParam.Role.ASSISTANT)
                    .contentOfBlockParams(response.content().map { it.toParam() })
                    .build(),
            )
            messages.add(
                MessageParam.builder()
                    .role(MessageParam.Role.USER)
                    .contentOfBlockParams(toolResults)
                    .build(),
            )

            response = anthropic.messages().create(
                MessageCreateParams.builder()
                    .model(MODEL)
                    .maxTokens(MAX_TOKENS)
                    .messages(messages)
                    .tools(tools)
                    .build(),
            )
        }

        // The turn cap was hit. Keep the last response's text. If it asked for
        // more tools, say they were not run.
        var wantsTools = false
        response.content().forEach { block ->
            when {
                block.isText() -> finalText.add(block.text().get().text())
                block.isToolUse() -> wantsTools = true
            }
        }
        if (wantsTools) finalText.add("[Stopped after $MAX_TOOL_TURNS tool-use turns]")

        return finalText.joinToString("\n")
    }
    ```

    `callTool`은 `CallToolResult`를 반환합니다. 그 `content`는 블록의 리스트이므로, 코드는 `.text`를 읽기 전에 `TextContent`로 좁힙니다. 도구가 실패해도 여기서는 예외가 발생하지 않습니다. 대신 `isError`가 설정된 결과로 응답하며, 이 플래그를 `ToolResultBlockParam`을 통해 전달하면 Claude가 메시지를 읽고 다른 방법을 시도할 수 있습니다. 모든 도구 결과에는 응답 대상인 `tool_use` 블록의 `id`가 담기고, 어시스턴트 턴은 반환된 그대로 다시 전송되므로, 다음 호출에서도 대화가 유효하게 유지됩니다.

    ### 대화형 채팅

    채팅 루프를 추가합니다.

    ```kotlin
    suspend fun chatLoop() {
        println("\nMCP Client Started!")
        println("Type your queries or 'quit' to exit.")

        while (true) {
            print("\nQuery: ")
            val message = readlnOrNull() ?: break
            if (message.trim().lowercase() == "quit") break

            try {
                val response = processQuery(message)
                println("\n$response")
            } catch (e: Exception) {
                println("\nError: ${e.message}")
            }
        }
    }
    ```

    ### 메인 진입점

    마지막으로 메인 실행 함수를 추가합니다.

    ```kotlin
    fun main(args: Array<String>) = runBlocking {
        require(args.isNotEmpty()) { "Usage: java -jar <path> <path_to_server_script>" }

        val apiKey = System.getenv("ANTHROPIC_API_KEY")
        require(!apiKey.isNullOrBlank()) { "ANTHROPIC_API_KEY environment variable is not set" }

        val client = MCPClient(apiKey)
        client.use {
            client.connectToServer(args.first())
            client.chatLoop()
        }
    }
    ```

    ## 클라이언트 실행하기

    임의의 MCP 서버로 클라이언트를 실행하려면 다음과 같이 합니다.

    ```bash
    ./gradlew build

    # Run the client
    java -jar build/libs/kotlin-mcp-client-0.1.0-all.jar path/to/server.jar # JVM server
    java -jar build/libs/kotlin-mcp-client-0.1.0-all.jar path/to/server.py  # Python server
    java -jar build/libs/kotlin-mcp-client-0.1.0-all.jar path/to/build/index.js # Node server
    ```

    또는 Gradle로 직접 실행할 수도 있습니다.

    ```bash
    ./gradlew run --args="path/to/server.jar"
    ```

    !!! note "Note"

        서버 빠른 시작의 날씨 튜토리얼을 이어서 진행하고 있다면 명령은 다음과 비슷합니다: `java -jar build/libs/kotlin-mcp-client-0.1.0-all.jar .../samples/weather-stdio-server/build/libs/weather-stdio-server-0.1.0-all.jar`

    **클라이언트는 다음을 수행합니다.**

    1. 지정된 서버에 연결합니다
    2. 사용 가능한 도구를 나열합니다
    3. 다음을 할 수 있는 대화형 채팅 세션을 시작합니다.
        - 쿼리 입력하기
        - 도구 실행 보기
        - Claude의 응답 받기

    ## 동작 방식

    전체 워크플로의 개략도는 다음과 같습니다.

    ```mermaid
    ---
    config:
        theme: neutral
    ---
    sequenceDiagram
        actor User
        participant Client
        participant Claude
        participant MCP_Server as MCP Server
        participant Tools

        User->>Client: Send query
        Client<<->>MCP_Server: Get available tools
        Client->>Claude: Send query with tool descriptions
        loop Until Claude answers without tool_use blocks, or MAX_TOOL_TURNS is reached
            Claude-->>Client: Return tool_use blocks
            Client->>MCP_Server: Request every tool execution
            MCP_Server->>Tools: Execute chosen tools
            Tools-->>MCP_Server: Return results
            MCP_Server-->>Client: Send results
            Client->>Claude: Replay assistant turn, send all tool results in one message
        end
        Claude-->>Client: Provide final response
        Client-->>User: Display response
    ```

    쿼리를 제출하면 다음과 같은 일이 일어납니다.

    1. 클라이언트가 서버에서 사용 가능한 도구 목록을 가져옵니다
    2. 쿼리가 도구 설명과 함께 Claude로 전송됩니다
    3. Claude가 어떤 도구를 사용할지(또는 사용하지 않을지) 결정합니다
    4. 클라이언트가 서버를 통해 요청된 모든 도구 호출을 실행하고, 실패한 호출의 `isError` 플래그를 전달합니다
    5. 클라이언트가 어시스턴트 턴을 그대로 다시 보내고, 도구 설명을 다시 첨부해 모든 도구 결과를 하나의 메시지로 Claude에 보냅니다
    6. Claude가 도구 호출 없이 답하거나 `MAX_TOOL_TURNS`에 도달할 때까지 3~5단계가 반복됩니다
    7. 응답이 표시됩니다

    ## 모범 사례

    1. **오류 처리**
        - 실패한 도구는 예외를 발생시키는 대신 이 플래그로 응답하므로, 모든 도구 결과에서 `result.isError`를 확인하고 `isError(true)`로 전달하세요
        - 도구를 계속 요청하는 실행이 눈에 보이는 메시지와 함께 중단되도록 `MAX_TOOL_TURNS`를 유지하세요
        - Kotlin의 타입 시스템을 활용해 오류를 명시적으로 모델링하세요
        - 예외가 발생할 수 있는 외부 도구와 API 호출은 `try-catch` 블록으로 감싸세요
        - 명확하고 의미 있는 오류 메시지를 제공하세요
        - 네트워크 타임아웃과 연결 문제를 적절히 처리하세요

    2. **보안**
        - API 키와 시크릿을 `local.properties`, 환경 변수 또는 시크릿 관리자에 안전하게 저장하세요
        - 예상치 못하거나 안전하지 않은 데이터 사용을 피하도록 모든 외부 응답의 유효성을 검사하세요
        - 도구를 사용할 때 권한과 신뢰 경계에 주의하세요

    3. **환경**
        - `ANTHROPIC_API_KEY`는 하드코딩하지 말고 환경 변수로 설정하세요
        - 로컬 개발에서는 적절한 `.gitignore` 규칙과 함께 `.env` 파일을 사용하세요

    ## 문제 해결

    ### 서버 경로 문제

    - 서버 스크립트의 경로가 올바른지 다시 확인하세요
    - 상대 경로가 동작하지 않으면 절대 경로를 사용하세요
    - Windows 사용자는 경로에 슬래시(/)나 이스케이프한 백슬래시(\\)를 사용해야 합니다
    - 필요한 런타임이 설치되어 있는지 확인하세요(Java는 java, Node.js는 npm, Python은 uv)
    - 서버 파일의 확장자가 올바른지 확인하세요(Java는 .jar, Node.js는 .js, Python은 .py)

    올바른 경로 사용 예:

    ```bash
    # Relative path
    java -jar build/libs/kotlin-mcp-client-0.1.0-all.jar ./server/build/libs/server.jar

    # Absolute path
    java -jar build/libs/kotlin-mcp-client-0.1.0-all.jar /Users/username/projects/mcp-server/build/libs/server.jar

    # Windows path (either format works)
    java -jar build/libs/kotlin-mcp-client-0.1.0-all.jar C:/projects/mcp-server/build/libs/server.jar
    java -jar build/libs/kotlin-mcp-client-0.1.0-all.jar C:\\projects\\mcp-server\\build\\libs\\server.jar
    ```

    ### 빌드 문제

    - 모든 의존성이 포함된 shadow JAR를 만들려면 `./gradlew build`나 `./gradlew shadowJar`를 사용하세요(`./gradlew jar`가 아닙니다)
    - JDK 버전 오류가 발생하면 설치된 JDK가 17 이상인지 확인하세요

    ### 응답 시간

    - 첫 응답이 돌아오기까지 최대 30초가 걸릴 수 있습니다
    - 이는 정상이며, 그동안 다음 작업이 이루어집니다.
        - 서버가 초기화됩니다
        - Claude가 쿼리를 처리합니다
        - 도구가 실행됩니다
    - 이후 응답은 보통 더 빠릅니다
    - 처음 기다리는 동안에는 프로세스를 중단하지 마세요

    ### 일반적인 오류 메시지

    다음과 같은 메시지가 보이는 경우:

    - `Connection closed`: 서버 경로를 확인하고, 서버 명령을 직접 실행해 시작되는지 확인하세요
    - `Tool execution failed`: 도구에 필요한 환경 변수가 설정되어 있는지 확인하세요
    - `[Stopped after 10 tool-use turns]`: `MAX_TOOL_TURNS`가 소진되었을 때 Claude가 여전히 도구를 요청하고 있었습니다. 한도를 늘리거나 쿼리의 범위를 좁히세요
    - `ANTHROPIC_API_KEY is not set`: 환경 변수를 확인하세요

=== "C#"

    [이 튜토리얼의 전체 코드는 여기서 볼 수 있습니다.](https://github.com/modelcontextprotocol/csharp-sdk/tree/main/samples/QuickstartClient)

    ## 시스템 요구 사항

    시작하기 전에 시스템이 다음 요구 사항을 충족하는지 확인하세요.

    - .NET 10.0 이상
    - Anthropic API 키(Claude)
    - Windows, Linux 또는 macOS

    ## 환경 설정하기

    먼저 새 .NET 프로젝트를 만듭니다.

    ```bash
    dotnet new console -n QuickstartClient
    cd QuickstartClient
    ```

    그런 다음 프로젝트에 필요한 의존성을 추가합니다.

    ```bash
    dotnet add package ModelContextProtocol
    dotnet add package Anthropic
    dotnet add package Microsoft.Extensions.Hosting
    dotnet add package Microsoft.Extensions.AI
    ```

    ## API 키 설정하기

    [Anthropic Console](https://console.anthropic.com/settings/keys)에서 발급받은 Anthropic API 키가 필요합니다.

    ```bash
    dotnet user-secrets init
    dotnet user-secrets set "ANTHROPIC_API_KEY" "<your key here>"
    ```

    ## 클라이언트 만들기

    ### 기본 클라이언트 구조

    먼저 `Program.cs` 파일에 기본 클라이언트 클래스를 설정합니다.

    ```csharp
    using Anthropic;
    using Microsoft.Extensions.AI;
    using Microsoft.Extensions.Configuration;
    using Microsoft.Extensions.Hosting;
    using ModelContextProtocol.Client;

    var builder = Host.CreateApplicationBuilder(args);

    builder.Configuration
        .AddEnvironmentVariables()
        .AddUserSecrets<Program>();
    ```

    이렇게 하면 사용자 시크릿에서 API 키를 읽을 수 있는 .NET 콘솔 애플리케이션의 시작 부분이 만들어집니다.

    다음으로 MCP 클라이언트를 설정합니다.

    ```csharp
    var (command, arguments) = GetCommandAndArguments(args);

    var clientTransport = new StdioClientTransport(new()
    {
        Name = "Demo Server",
        Command = command,
        Arguments = arguments,
    });

    await using var mcpClient = await McpClient.CreateAsync(clientTransport);

    var tools = await mcpClient.ListToolsAsync();
    foreach (var tool in tools)
    {
        Console.WriteLine($"Connected to server with tools: {tool.Name}");
    }
    ```

    `Program.cs` 파일의 끝에 이 함수를 추가하세요.

    ```csharp
    static (string command, string[] arguments) GetCommandAndArguments(string[] args)
    {
        return args switch
        {
            [var script] when script.EndsWith(".py") => ("python", args),
            [var script] when script.EndsWith(".js") => ("node", args),
            [var script] when Directory.Exists(script) || (File.Exists(script) && script.EndsWith(".csproj")) => ("dotnet", ["run", "--project", script, "--no-build"]),
            _ => throw new NotSupportedException("An unsupported server script was provided. Supported scripts are .py, .js, or .csproj")
        };
    }
    ```

    이렇게 하면 명령줄 인수로 제공된 서버에 연결하는 MCP 클라이언트가 만들어집니다. 그런 다음 연결된 서버에서 사용 가능한 도구를 나열합니다.

    ### 쿼리 처리 로직

    이제 쿼리를 처리하고 도구 호출을 다루는 핵심 기능을 추가합니다.

    ```csharp
    using var anthropicClient = new AnthropicClient(new() { ApiKey = builder.Configuration["ANTHROPIC_API_KEY"] })
        .AsIChatClient("claude-haiku-5-5")
        .AsBuilder()
        .UseFunctionInvocation()
        .Build();

    var options = new ChatOptions
    {
        MaxOutputTokens = 10000,
        Tools = [.. tools]
    };

    Console.ForegroundColor = ConsoleColor.Green;
    Console.WriteLine("MCP Client Started!");
    Console.ResetColor();

    PromptForInput();
    while(Console.ReadLine() is string query && !"exit".Equals(query, StringComparison.OrdinalIgnoreCase))
    {
        if (string.IsNullOrWhiteSpace(query))
        {
            PromptForInput();
            continue;
        }

        await foreach (var message in anthropicClient.GetStreamingResponseAsync(query, options))
        {
            Console.Write(message);
        }
        Console.WriteLine();

        PromptForInput();
    }

    static void PromptForInput()
    {
        Console.WriteLine("Enter a command (or 'exit' to quit):");
        Console.ForegroundColor = ConsoleColor.Cyan;
        Console.Write("> ");
        Console.ResetColor();
    }
    ```

    ## 주요 구성 요소 설명

    ### 1. 클라이언트 초기화

    - 클라이언트는 `McpClient.CreateAsync()`로 초기화되며, 이 메서드는 트랜스포트 유형과 서버를 실행할 명령을 설정합니다.

    ### 2. 서버 연결

    - Python, Node.js, .NET 서버를 지원합니다.
    - 서버는 인수에 지정된 명령으로 시작됩니다.
    - 서버와의 통신에 stdio를 사용하도록 설정합니다.
    - 세션과 사용 가능한 도구를 초기화합니다.

    ### 3. 쿼리 처리

    - 채팅 클라이언트에 [Microsoft.Extensions.AI](https://learn.microsoft.com/dotnet/ai/ai-extensions)를 활용합니다.
    - 자동 도구(함수) 호출을 사용하도록 `IChatClient`를 설정합니다.
    - 클라이언트는 사용자 입력을 읽어 Claude에 보냅니다.
    - Claude가 도구를 요청하면 클라이언트는 서버에서 도구를 호출하고 결과를 Claude에 다시 보냅니다.
    - 클라이언트는 Claude의 응답을 사용자에게 표시합니다.

    ## 클라이언트 실행하기

    임의의 MCP 서버로 클라이언트를 실행하려면 다음과 같이 합니다.

    ```bash
    dotnet run -- path/to/server.csproj # dotnet server
    dotnet run -- path/to/server.py # python server
    dotnet run -- path/to/server.js # node server
    ```

    !!! note "Note"

        서버 빠른 시작의 날씨 튜토리얼을 이어서 진행하고 있다면 명령은 다음과 비슷합니다: `dotnet run -- path/to/QuickstartWeatherServer`.

    클라이언트는 다음을 수행합니다.

    1. 지정된 서버에 연결합니다
    2. 사용 가능한 도구를 나열합니다
    3. 다음을 할 수 있는 대화형 채팅 세션을 시작합니다.
        - 쿼리 입력하기
        - Claude의 응답 받기
    4. 끝나면 세션을 종료합니다

    날씨 서버 빠른 시작에 연결했을 때의 모습은 다음과 같습니다.

    ![](../../../../../mcp/images/quickstart-dotnet-client.png.webp)

=== "Ruby"

    [이 튜토리얼의 전체 코드는 여기서 볼 수 있습니다.](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/mcp-client-ruby)

    ## 시스템 요구 사항

    시작하기 전에 시스템이 다음 요구 사항을 충족하는지 확인하세요.

    - macOS, Windows 또는 Linux 컴퓨터
    - Ruby 3.2.0 이상 설치([Anthropic SDK](https://github.com/anthropics/anthropic-sdk-ruby)에 필요)
    - Anthropic API 키(Claude)

    ## 환경 설정하기

    먼저 새 Ruby 프로젝트를 만듭니다.

    === "macOS/Linux"

        ```bash
        # Create project directory
        mkdir mcp-client
        cd mcp-client

        # Create a Gemfile
        bundle init

        # Add required dependencies
        bundle add anthropic dotenv mcp

        # Create our main file
        touch client.rb
        ```

    === "Windows"

        ```powershell
        # Create project directory
        mkdir mcp-client
        cd mcp-client

        # Create a Gemfile
        bundle init

        # Add required dependencies
        bundle add anthropic dotenv mcp

        # Create our main file
        new-item client.rb
        ```

    ## API 키 설정하기

    [Anthropic Console](https://console.anthropic.com/settings/keys)에서 발급받은 Anthropic API 키가 필요합니다.

    키를 저장할 `.env` 파일을 만드세요.

    ```bash
    echo "ANTHROPIC_API_KEY=your-api-key-goes-here" > .env
    ```

    `.env`를 `.gitignore`에 추가하세요.

    ```bash
    echo ".env" >> .gitignore
    ```

    !!! warning "Warning"

        `ANTHROPIC_API_KEY`를 안전하게 보관하세요!

    ## 클라이언트 만들기

    ### 기본 클라이언트 구조

    먼저 require를 설정하고 기본 클라이언트 클래스를 만듭니다.

    ```ruby
    require "anthropic"
    require "dotenv/load"
    require "json"
    require "mcp"

    class MCPClient
      ANTHROPIC_MODEL = "claude-haiku-5-5"
      # The model thinks adaptively unless told otherwise, and max_tokens caps thinking
      # plus the reply, so leave room for both.
      MAX_TOKENS = 10000
      MAX_TOOL_TURNS = 10

      def initialize
        @mcp_client = nil
        @transport = nil
        @anthropic_client = nil
      end

      # methods will go here
    end
    ```

    ### 서버 연결 관리

    다음으로, MCP 서버에 연결하는 메서드를 구현합니다.

    ```ruby
    def connect_to_server(server_script_path)
      command = case File.extname(server_script_path)
      when ".rb"
        "ruby"
      when ".py"
        "python3"
      when ".js"
        "node"
      else
        raise ArgumentError, "Server script must be a .rb, .py, or .js file."
      end

      @transport = MCP::Client::Stdio.new(command: command, args: [server_script_path])
      @mcp_client = MCP::Client.new(transport: @transport)
      @mcp_client.connect

      tool_names = @mcp_client.tools.map(&:name)
      puts "\nConnected to server with tools: #{tool_names}"
    end
    ```

    ### 쿼리 처리 로직

    이제 쿼리를 처리하고 도구 호출을 다루는 핵심 기능을 추가합니다. 각 턴에서는 Claude가 요청한 모든 도구를 실행하고, 모든 결과를 하나의 메시지로 다시 보내고, 도구를 첨부해 Claude를 다시 호출합니다. 이 과정은 Claude가 도구 호출 없이 답하거나 `MAX_TOOL_TURNS`에 도달할 때까지 이어집니다.

    ```ruby
    def process_query(query)
      messages = [{ role: "user", content: query }]

      available_tools = @mcp_client.tools.map do |tool|
        { name: tool.name, description: tool.description, input_schema: tool.input_schema }
      end

      final_text = []

      # Initial Claude API call with tools.
      response = chat(messages, available_tools)

      # Keep calling tools until Claude answers without one, up to a cap.
      MAX_TOOL_TURNS.times do
        tool_uses = []
        response.content.each do |block|
          case block
          when Anthropic::Models::TextBlock
            final_text << block.text
          when Anthropic::Models::ToolUseBlock
            tool_uses << block
          end
        end

        return final_text.join("\n") if tool_uses.empty?

        # Execute every tool call in this response and collect the results.
        tool_results = tool_uses.map do |tool_use|
          result = @mcp_client.call_tool(name: tool_use.name, arguments: tool_use.input)
          final_text << "[Calling tool #{tool_use.name} with args #{tool_use.input.to_json}]"

          is_error = result.dig("result", "isError") == true

          # content is a list of block types, so forward only the text ones.
          tool_result_content = result.dig("result", "content")
          result_text = if tool_result_content.is_a?(Array)
            tool_result_content.filter_map { |content_item| content_item["text"] }.join("\n")
          else
            tool_result_content.to_s
          end

          { type: "tool_result", tool_use_id: tool_use.id, content: result_text, is_error: is_error }
        end

        # Append the assistant's response and all tool results, in one user
        # message, to the history. Every tool_use needs a matching tool_result.
        messages << { role: "assistant", content: assistant_content(response) }
        messages << { role: "user", content: tool_results }

        response = chat(messages, available_tools)
      end

      # The turn cap was hit. Keep the last response's text. If it asked for
      # more tools, say they were not run.
      response.content.each do |block|
        final_text << block.text if block.is_a?(Anthropic::Models::TextBlock)
      end
      if response.content.any?(Anthropic::Models::ToolUseBlock)
        final_text << "[Stopped after #{MAX_TOOL_TURNS} tool-use turns]"
      end
      final_text.join("\n")
    end
    ```

    ### 대화형 채팅 인터페이스

    이제 채팅 루프와 정리 기능을 추가하고, 이어서 `process_query`가 의존하는 private 헬퍼를 추가합니다.

    ```ruby
    def chat_loop
      puts <<~MESSAGE
        MCP Client Started!
        Type your queries or 'quit' to exit.
      MESSAGE

      loop do
        print "\nQuery: "
        line = $stdin.gets
        break if line.nil?

        query = line.chomp.strip
        break if query.downcase == "quit"
        next if query.empty?

        begin
          response = process_query(query)
          puts "\n#{response}"
        rescue => e
          puts "\nError: #{e.message}"
        end
      end
    end

    def cleanup
      @transport&.close
    end

    private

    # Convert a response's content blocks back into request parameters. Thinking
    # blocks must go back unchanged, signature included, or the API rejects the
    # follow-up request.
    def assistant_content(response)
      response.content.filter_map do |block|
        case block
        when Anthropic::Models::TextBlock
          { type: "text", text: block.text }
        when Anthropic::Models::ToolUseBlock
          { type: "tool_use", id: block.id, name: block.name, input: block.input }
        when Anthropic::Models::ThinkingBlock
          { type: "thinking", thinking: block.thinking, signature: block.signature }
        when Anthropic::Models::RedactedThinkingBlock
          { type: "redacted_thinking", data: block.data }
        end
      end
    end

    # Tools are passed on every call so Claude can keep calling them across turns.
    def chat(messages, tools)
      anthropic_client.messages.create(
        model: ANTHROPIC_MODEL,
        max_tokens: MAX_TOKENS,
        messages: messages,
        tools: tools
      )
    end

    def anthropic_client
      @anthropic_client ||= Anthropic::Client.new(api_key: ENV["ANTHROPIC_API_KEY"])
    end
    ```

    ### 메인 진입점

    마지막으로 메인 실행 로직을 추가합니다.

    ```ruby
    if ARGV.empty?
      puts "Usage: ruby client.rb <path_to_server_script>"
      exit 1
    end

    client = MCPClient.new

    begin
      client.connect_to_server(ARGV[0])

      api_key = ENV["ANTHROPIC_API_KEY"]
      if api_key.nil? || api_key.empty?
        puts <<~MESSAGE
          No ANTHROPIC_API_KEY found. To query these tools with Claude, set your API key:
            export ANTHROPIC_API_KEY=your-api-key-here
        MESSAGE
        exit
      end

      client.chat_loop
    rescue => e
      puts "Error: #{e.message}"
      exit 1
    ensure
      client.cleanup
    end
    ```

    전체 `client.rb` 파일은 [여기](https://github.com/modelcontextprotocol/quickstart-resources/blob/main/mcp-client-ruby/client.rb)에서 볼 수 있습니다.

    ## 주요 구성 요소 설명

    ### 1. 클라이언트 초기화

    - `MCPClient` 클래스는 지연 설정을 위해 nil 참조로 초기화됩니다
    - Anthropic 클라이언트는 `anthropic_client` 메서드를 통해 지연 초기화됩니다
    - `dotenv`를 사용해 `.env`에서 환경 변수를 불러옵니다

    ### 2. 서버 연결

    - Ruby, Python, Node.js 서버를 지원합니다
    - `File.extname`을 사용해 서버 스크립트 유형을 판단합니다
    - stdio 트랜스포트에 `MCP::Client::Stdio`를 사용합니다
    - MCP 클라이언트를 초기화하고 사용 가능한 도구를 나열합니다

    ### 3. 쿼리 처리

    - MCP 도구를 Anthropic 도구 형식(`name`, `description`, `input_schema`)으로 매핑합니다
    - 패턴 매칭에 `Anthropic::Models::TextBlock`과 `Anthropic::Models::ToolUseBlock`을 사용합니다
    - 최대 `MAX_TOOL_TURNS`번 반복하며 각 응답의 모든 도구 호출을 실행합니다
    - `@mcp_client.call_tool`로 도구 호출을 실행합니다
    - `result.dig("result", "content")`로 도구 결과 콘텐츠를, `result.dig("result", "isError")`로 오류 플래그를 추출합니다
    - 한 턴의 모든 `tool_result` 블록을 각각의 `tool_use_id`와 `is_error`를 담아 하나의 사용자 메시지로 보냅니다
    - `assistant_content`로 어시스턴트 턴을 그대로 다시 보내며, thinking 블록은 서명까지 온전히 유지됩니다
    - 모든 API 호출에 `tools`와 `MAX_TOKENS`를 전달하는 `chat` 헬퍼를 사용합니다

    ### 4. 대화형 인터페이스

    - 간단한 명령줄 인터페이스를 제공합니다
    - 사용자 입력을 처리하고 응답을 표시합니다
    - 빈 쿼리는 건너뜁니다
    - 기본적인 오류 처리를 포함합니다

    ### 5. 리소스 관리

    - `begin`...`ensure`로 트랜스포트를 적절히 정리합니다
    - 오류 처리를 위한 최상위 `rescue`가 있습니다
    - 서버 연결 후 API 키의 유효성을 검사합니다

    ## 클라이언트 실행하기

    임의의 MCP 서버로 클라이언트를 실행하려면 다음과 같이 합니다.

    ```bash
    bundle exec ruby client.rb path/to/server.rb # ruby server
    bundle exec ruby client.rb path/to/server.py # python server
    bundle exec ruby client.rb path/to/build/index.js # node server
    ```

    !!! note "Note"

        [서버 빠른 시작의 날씨 튜토리얼](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/weather-server-ruby)을 이어서 진행하고 있다면 명령은 다음과 비슷합니다: `bundle exec ruby client.rb /path/to/weather-server-ruby/weather.rb`

    클라이언트는 다음을 수행합니다.

    1. 지정된 서버에 연결합니다
    2. 사용 가능한 도구를 나열합니다
    3. 다음을 할 수 있는 대화형 채팅 세션을 시작합니다.
        - 쿼리 입력하기
        - 도구 실행 보기
        - Claude의 응답 받기

    ## 동작 방식

    쿼리를 제출하면 다음과 같은 일이 일어납니다.

    1. 클라이언트가 서버에서 사용 가능한 도구 목록을 가져옵니다
    2. 쿼리가 도구 설명과 함께 Claude로 전송됩니다
    3. Claude가 어떤 도구를 사용할지(또는 사용하지 않을지) 결정합니다
    4. 클라이언트가 서버를 통해 요청된 모든 도구 호출을 실행합니다
    5. 어시스턴트 턴과 모든 도구 결과가 도구를 다시 첨부해 Claude로 전송됩니다
    6. Claude가 도구 호출 없이 답하거나 `MAX_TOOL_TURNS`에 도달할 때까지 3~5단계가 반복됩니다
    7. Claude가 자연어 응답을 제공합니다
    8. 응답이 표시됩니다

    ## 모범 사례

    1. **오류 처리**
        - 도구 호출을 `begin`...`rescue` 블록으로 감싸세요
        - 실패한 도구가 예외를 발생시키기를 기대하지 말고, 각 도구 결과의 `isError`를 확인해 `is_error`로 전달하세요
        - 의미 있는 오류 메시지를 제공하세요
        - 연결 문제를 적절히 처리하세요

    2. **리소스 관리**
        - 작업이 끝나면 항상 트랜스포트를 닫으세요
        - 적절한 정리를 위해 `begin`...`ensure`를 사용하세요
        - 하나의 쿼리가 무한히 반복되지 않도록 `MAX_TOOL_TURNS`로 도구 사용 턴을 제한하세요
        - 서버 연결 끊김을 처리하세요

    3. **보안**
        - API 키를 `.env`에 안전하게 저장하세요
        - 서버 응답의 유효성을 검사하세요
        - 도구 권한에 주의하세요

    4. **도구 이름**
        - 도구 이름은 [여기](../../../specification/2026-07-28/server/tools.md#tool-names)에 명시된 형식에 따라 유효성을 검사할 수 있습니다
        - 도구 이름이 명시된 형식을 따르면 MCP 클라이언트의 유효성 검사에 실패하지 않아야 합니다

    ## 문제 해결

    ### 서버 경로 문제

    - 서버 스크립트의 경로가 올바른지 다시 확인하세요
    - 상대 경로가 동작하지 않으면 절대 경로를 사용하세요
    - Windows 사용자는 경로에 슬래시(/)나 이스케이프한 백슬래시(\\)를 사용해야 합니다
    - 서버 파일의 확장자가 올바른지 확인하세요(Python은 .py, Node.js는 .js, Ruby는 .rb)

    올바른 경로 사용 예:

    ```bash
    # Relative path
    bundle exec ruby client.rb ./server/weather.rb

    # Absolute path
    bundle exec ruby client.rb /Users/username/projects/mcp-server/weather.rb

    # Windows path (either format works)
    bundle exec ruby client.rb C:/projects/mcp-server/weather.rb
    bundle exec ruby client.rb C:\\projects\\mcp-server\\weather.rb
    ```

    ### 응답 시간

    - 첫 응답이 돌아오기까지 최대 30초가 걸릴 수 있습니다
    - 이는 정상이며, 그동안 다음 작업이 이루어집니다.
        - 서버가 초기화됩니다
        - Claude가 쿼리를 처리합니다
        - 도구가 실행됩니다
    - 이후 응답은 보통 더 빠릅니다
    - 처음 기다리는 동안에는 프로세스를 중단하지 마세요

    ### 일반적인 오류 메시지

    다음과 같은 메시지가 보이는 경우:

    - `Failed to spawn server process`: 명령(`ruby`, `python3`, `node`)을 사용할 수 있는지 확인하세요
    - `Server process has exited` 또는 `Failed to write to server process`: 서버 경로를 확인하고, 서버 명령을 직접 실행해 시작되는지 확인하세요
    - `Tool execution failed`: 도구에 필요한 환경 변수가 설정되어 있는지 확인하세요
    - `Anthropic::Errors::AuthenticationError`: `.env` 파일에 유효한 `ANTHROPIC_API_KEY`가 있는지 확인하세요
    - `[Stopped after 10 tool-use turns]`: Claude가 도구를 계속 요청해 클라이언트가 `MAX_TOOL_TURNS`에서 멈추고 그때까지 수집한 텍스트를 반환했습니다

=== "Rust"

    [이 튜토리얼의 전체 코드는 여기서 볼 수 있습니다.](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/mcp-client-rust)

    ## 시스템 요구 사항

    시작하기 전에 시스템이 다음 요구 사항을 충족하는지 확인하세요.

    - [Rust와 Cargo](https://www.rust-lang.org/tools/install) 1.88 이상
    - Anthropic API 키(Claude)
    - 연결할 Python, Node.js 또는 실행 파일 형태의 MCP 서버

    ## 환경 설정하기

    먼저 새 Rust 프로젝트를 만듭니다.

    ```bash
    cargo new mcp-client-rust
    cd mcp-client-rust
    ```

    `Cargo.toml`의 내용을 다음으로 바꾸세요.

    ```toml title="Cargo.toml"
    [package]
    name = "mcp-client-rust"
    version = "0.1.0"
    edition = "2024"

    [dependencies]
    anyhow = "1.0.104"
    jsonschema = "0.59"
    # Only the client half of rmcp is needed, over a child-process stdio transport.
    rmcp = { version = "3.4", features = [
        "client",
        "transport-io",
        "transport-child-process",
    ], default-features = false }
    # The Messages API is called directly, which keeps the provider's content
    # blocks verbatim. That matters for signed thinking blocks; see request_model.
    reqwest = { version = "0.13", features = ["json"] }
    serde = { version = "1.0", features = ["derive"] }
    serde_json = "1.0.151"
    tokio = { version = "1.53", features = ["full"] }
    dotenvy = "0.15.7"
    ```

    [`rmcp`](https://github.com/modelcontextprotocol/rust-sdk) 크레이트는 Rust MCP SDK와 자식 프로세스 stdio 트랜스포트를 제공합니다. 여기서는 클라이언트 쪽만 활성화합니다. 클라이언트는 [`reqwest`](https://docs.rs/reqwest)로 [Messages API](https://docs.anthropic.com/en/api/messages)를 직접 호출합니다. API를 직접 호출하면 각 응답의 콘텐츠 블록이 그대로 유지되는데, 이는 응답에 서명된 thinking 블록이 있을 때 중요합니다. [`jsonschema`](https://docs.rs/jsonschema) 크레이트는 도구가 선언한 스키마에 따라 구조화된 도구 결과의 유효성을 검사합니다.

    ## API 키 설정하기

    [Anthropic Console](https://console.anthropic.com/settings/keys)에서 발급받은 Anthropic API 키가 필요합니다.

    키를 저장할 `.env` 파일을 만드세요.

    ```bash
    echo "ANTHROPIC_API_KEY=your-api-key-goes-here" > .env
    ```

    `.env`를 `.gitignore`에 추가하세요.

    ```bash
    echo ".env" >> .gitignore
    ```

    클라이언트는 파일이 있으면 `.env`를 불러옵니다. 셸에서 `ANTHROPIC_API_KEY`를 내보내도 됩니다.

    !!! warning "Warning"

        `ANTHROPIC_API_KEY`를 안전하게 보관하세요!

    ## 클라이언트 만들기

    `src/main.rs`를 열고, 다음 절을 진행하면서 내용을 바꾸세요.

    ### 임포트와 클라이언트 구조

    먼저 임포트와 상수를 추가합니다.

    ```rust
    use anyhow::{Context, Result, bail};
    use jsonschema::Validator;
    use rmcp::model::{
        CallToolRequestParams, CallToolResult, ClientCapabilities, ClientConfig, Implementation,
        ProtocolVersion, Tool as McpTool,
    };
    use rmcp::service::{ClientLifecycleMode, ClientServiceExt, RoleClient, RunningService};
    use rmcp::transport::TokioChildProcess;
    use serde::{Deserialize, Serialize};
    use serde_json::{Value, json};
    use std::collections::HashMap;
    use std::time::Duration;
    use tokio::io::{self, AsyncBufReadExt, BufReader};
    use tokio::process::Command;

    const MODEL_ANTHROPIC: &str = "claude-haiku-5-5";
    /// The model may think before answering, and max_tokens caps thinking
    /// plus the reply, so leave room for both.
    const MAX_TOKENS: u32 = 10000;
    const MAX_TOOL_TURNS: usize = 10;

    const ANTHROPIC_API_BASE: &str = "https://api.anthropic.com";
    const ANTHROPIC_VERSION: &str = "2023-06-01";
    const REQUEST_TIMEOUT: Duration = Duration::from_secs(120);
    ```

    `MAX_TOKENS`는 thinking과 응답을 합친 길이를 제한합니다. `MAX_TOOL_TURNS`는 하나의 쿼리에서 허용되는 도구 호출 횟수를 제한합니다. `REQUEST_TIMEOUT`은 Messages API로 보내는 각 요청에 적용됩니다.

    다음으로, Messages API용 타입과 클라이언트 구조체를 추가합니다.

    ```rust
    /// One turn of the conversation, as the Messages API takes it.
    ///
    /// `content` is a list of raw blocks rather than typed ones on purpose. An
    /// assistant turn is fed straight back on the next request, and Claude requires
    /// the blocks it sent to return unchanged -- a thinking block's `signature`
    /// included. Reserialising through a narrower type would drop whatever it does
    /// not model.
    #[derive(Serialize, Clone)]
    struct Message {
        role: &'static str,
        content: Vec<Value>,
    }

    impl Message {
        fn user(content: Vec<Value>) -> Self {
            Message {
                role: "user",
                content,
            }
        }

        fn assistant(content: Vec<Value>) -> Self {
            Message {
                role: "assistant",
                content,
            }
        }
    }

    /// A tool as the Messages API declares it, converted from an MCP tool.
    #[derive(Serialize, Clone)]
    struct ToolDefinition {
        name: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        description: Option<String>,
        input_schema: Value,
    }

    #[derive(Serialize)]
    struct MessagesRequest<'a> {
        model: &'a str,
        max_tokens: u32,
        messages: &'a [Message],
        tools: &'a [ToolDefinition],
    }

    #[derive(Deserialize)]
    struct MessagesResponse {
        content: Vec<Value>,
    }

    /// The `type` of a content block, when it has one.
    fn block_type(block: &Value) -> &str {
        block
            .get("type")
            .and_then(Value::as_str)
            .unwrap_or_default()
    }

    struct MCPClient {
        http: reqwest::Client,
        session: Option<RunningService<RoleClient, ClientConfig>>,
        tools: Vec<ToolDefinition>,
        /// Compiled `outputSchema` per tool name. rmcp does not validate results,
        /// so this client does it with the `jsonschema` crate.
        output_schemas: HashMap<String, Validator>,
    }
    ```

    `Message`는 한 턴의 콘텐츠 블록을 원시 `serde_json::Value`로 담습니다. 어시스턴트 턴은 thinking 블록과 그 `signature`를 온전히 유지한 채 다음 요청에서 변경 없이 API로 다시 전송됩니다. `ToolDefinition`은 Messages API가 선언하는 형태의 도구입니다. `MCPClient`는 HTTP 클라이언트, 활성 MCP 세션, Messages API 형태의 도구, 그리고 `outputSchema`를 선언한 도구마다 컴파일된 검증기를 하나씩 보관합니다.

    ### 클라이언트 초기화

    다음으로, 생성자와 함께 `impl MCPClient` 블록을 엽니다. 이어지는 절의 메서드는 이 블록 안에 들어가며, 블록은 `cleanup` 뒤에서 닫힙니다.

    ```rust
    impl MCPClient {
        fn new() -> Result<Self> {
            Ok(MCPClient {
                http: reqwest::Client::builder()
                    .timeout(REQUEST_TIMEOUT)
                    .build()
                    .context("Failed to build HTTP client")?,
                session: None,
                tools: Vec::new(),
                output_schemas: HashMap::new(),
            })
        }
    ```

    `new`는 요청 타임아웃이 설정된 `reqwest::Client`를 만듭니다. API 키는 나중에 요청을 보낼 때 읽으므로, 키가 없어도 서버에 연결하고 도구를 나열할 수 있습니다.

    ### 구조화된 도구 출력의 유효성 검사

    `impl MCPClient` 블록 안에 이 메서드를 추가하세요.

    ```rust
        /// Check a result against its tool's declared `outputSchema`. Error results
        /// are exempt: they carry a message, not data.
        fn validate_tool_output(&self, name: &str, result: &CallToolResult) -> Result<()> {
            let Some(validator) = self.output_schemas.get(name) else {
                return Ok(());
            };
            if result.is_error.unwrap_or(false) {
                return Ok(());
            }
            let Some(structured) = &result.structured_content else {
                bail!("Tool {name} declares an output schema but returned no structured content");
            };
            if let Err(error) = validator.validate(structured) {
                bail!("Structured content from tool {name} does not match its output schema: {error}");
            }
            Ok(())
        }
    ```

    도구는 `outputSchema`를 선언할 수 있으며, 명세는 클라이언트가 이 스키마에 따라 `structuredContent`의 유효성을 검사하도록 요구합니다. rmcp는 이 작업을 하지 않으므로, 클라이언트는 도구마다 컴파일된 `jsonschema::Validator`를 보관하고 성공한 각 결과를 검사합니다. `is_error`가 설정된 결과는 메시지를 담고 있으므로 제외됩니다. 스키마를 선언하고도 구조화된 콘텐츠를 반환하지 않는 도구는 오류로 보고됩니다.

    ### 서버 연결 관리

    `impl MCPClient` 블록 안에 이 메서드를 추가하세요.

    ```rust
        async fn connect_to_server(&mut self, server_args: &[String]) -> Result<()> {
            if self.session.is_some() {
                bail!("Client is already connected to a server");
            }

            let mut command = Command::new(&server_args[0]);
            command.args(&server_args[1..]);

            let process = TokioChildProcess::new(command)
                .with_context(|| format!("Failed to spawn server process for {:?}", server_args))?;

            // Without a ClientConfig the client would report rmcp's own crate name
            // and version rather than its own.
            let config = ClientConfig::new(
                ClientCapabilities::default(),
                Implementation::new("mcp-client-rust", "1.0.0"),
            );

            // `Auto` probes server/discover and falls back to the 2025-11-25
            // initialize handshake, matching the Python and TypeScript clients.
            // `serve` alone would only ever do the legacy handshake, under which a
            // server cannot offer this era's features -- an array-rooted
            // `outputSchema`, for one, which get_alerts uses.
            let session = config
                .serve_with_lifecycle(
                    process,
                    ClientLifecycleMode::Auto {
                        preferred_versions: vec![ProtocolVersion::V_2026_07_28],
                        legacy_version: Some(ProtocolVersion::V_2025_11_25),
                    },
                )
                .await?;

            let rmcp_tools = session
                .list_all_tools()
                .await
                .context("Unable to list tools from server")?;

            let tool_names: Vec<String> = rmcp_tools
                .iter()
                .map(|tool| tool.name.to_string())
                .collect();

            let protocol_version = session
                .peer_info()
                .map(|info| info.protocol_version.to_string())
                .unwrap_or_else(|| "unknown".to_string());
            println!("Connected over protocol {protocol_version} with tools: {tool_names:?}");

            // An outputSchema root may be any JSON Schema, not just an object.
            for tool in &rmcp_tools {
                let Some(schema) = &tool.output_schema else {
                    continue;
                };
                let schema = Value::Object(schema.as_ref().clone());
                let validator = Validator::new(&schema).with_context(|| {
                    format!("Failed to compile output schema of tool {}", tool.name)
                })?;
                self.output_schemas.insert(tool.name.to_string(), validator);
            }

            self.tools = convert_tools(&rmcp_tools);
            self.session = Some(session);
            Ok(())
        }
    ```

    이 메서드는 다음을 수행합니다.

    1. 명령줄에서 제공된 명령과 인수를 사용해 서버를 자식 프로세스로 시작합니다
    2. `ClientConfig`를 통해 클라이언트의 이름을 `mcp-client-rust`로 지정합니다
    3. `serve_with_lifecycle`과 `ClientLifecycleMode::Auto`로 프로토콜을 협상합니다. 이 모드는 `2026-07-28`을 위해 `server/discover`를 확인하고, 안 되면 `2025-11-25`의 `initialize` 핸드셰이크로 되돌아갑니다
    4. 서버가 알리는 모든 도구를 나열하고, 협상된 프로토콜 버전을 도구 이름과 함께 출력합니다
    5. 각 도구의 `outputSchema`에서 검증기를 컴파일합니다
    6. 도구를 모델 요청에 사용되는 형태로 변환합니다

    rmcp의 `serve` 메서드만 사용하면 레거시 핸드셰이크만 수행합니다. `Auto` 모드를 사용하면 루트가 배열인 `outputSchema`를 포함해 현재 리비전의 기능을 사용할 수 있습니다.

    ### 쿼리 처리 로직

    이제 `impl MCPClient` 안에 핵심 쿼리 처리 메서드를 추가합니다.

    ```rust
        async fn process_query(&mut self, query: &str) -> Result<String> {
            let session = self
                .session
                .as_ref()
                .context("Client is not connected to any server")?;

            let mut messages = vec![Message::user(vec![json!({"type": "text", "text": query})])];
            let mut final_text = Vec::new();

            // Initial Claude API call with tools
            let mut content = self.request_model(&messages).await?;

            // Keep calling tools until Claude answers without one, up to a cap.
            for _ in 0..MAX_TOOL_TURNS {
                let mut tool_uses = Vec::new();
                for block in &content {
                    match block_type(block) {
                        "text" => {
                            if let Some(text) = block.get("text").and_then(Value::as_str) {
                                final_text.push(text.to_string());
                            }
                        }
                        "tool_use" => tool_uses.push(block.clone()),
                        _ => {}
                    }
                }

                if tool_uses.is_empty() {
                    return Ok(final_text.join("\n"));
                }

                // Execute every tool call in this response and collect the results
                let mut tool_results = Vec::new();
                for tool_use in &tool_uses {
                    let name = tool_use
                        .get("name")
                        .and_then(Value::as_str)
                        .context("tool_use block has no name")?;
                    let id = tool_use
                        .get("id")
                        .and_then(Value::as_str)
                        .context("tool_use block has no id")?;
                    let input = tool_use.get("input").cloned().unwrap_or(json!({}));

                    // Add information about the tool call to final text
                    final_text.push(format!("[Calling tool {name} with args {input}]"));

                    // Query the MCP server
                    let mut params = CallToolRequestParams::new(name.to_string());
                    if let Some(arguments) = input.as_object().cloned() {
                        params = params.with_arguments(arguments);
                    }
                    let tool_result = match session.call_tool(params).await {
                        Ok(result) => result,
                        // A rejected call is the model's mistake to correct, so it
                        // goes back as a failed tool_result rather than ending the
                        // query. Every tool_use still needs a matching result.
                        Err(error) => {
                            final_text.push(format!("[{name} failed: {error}]"));
                            tool_results.push(json!({
                                "type": "tool_result",
                                "tool_use_id": id,
                                "content": format!("Tool call {name} failed: {error}"),
                                "is_error": true,
                            }));
                            continue;
                        }
                    };

                    self.validate_tool_output(name, &tool_result)?;

                    // structured_content is data the application can use directly.
                    if let Some(Value::Array(items)) = &tool_result.structured_content {
                        final_text.push(format!("[{name} returned {} items]", items.len()));
                    }

                    // content is a list of block types; forward only the text ones.
                    let mut payload = tool_result
                        .content
                        .iter()
                        .filter_map(|block| block.as_text().map(|text| text.text.as_str()))
                        .collect::<Vec<_>>()
                        .join("\n");

                    // A structured result SHOULD also carry serialized JSON in a text
                    // block, but only SHOULD, so fall back to serializing it rather
                    // than sending the model an empty result.
                    if payload.is_empty() {
                        if let Some(structured) = &tool_result.structured_content {
                            payload = structured.to_string();
                        }
                    }

                    tool_results.push(json!({
                        "type": "tool_result",
                        "tool_use_id": id,
                        "content": payload,
                        "is_error": tool_result.is_error.unwrap_or(false),
                    }));
                }

                // Append the assistant's response and all tool results, in one user
                // message, to the history. Every tool_use needs a matching
                // tool_result, and the assistant's blocks go back as they arrived.
                messages.push(Message::assistant(content));
                messages.push(Message::user(tool_results));

                content = self.request_model(&messages).await?;
            }

            // The turn cap was hit. Keep the last response's text. If it asked for
            // more tools, say they were not run.
            let mut wants_tools = false;
            for block in &content {
                match block_type(block) {
                    "text" => {
                        if let Some(text) = block.get("text").and_then(Value::as_str) {
                            final_text.push(text.to_string());
                        }
                    }
                    "tool_use" => wants_tools = true,
                    _ => {}
                }
            }
            if wants_tools {
                final_text.push(format!("[Stopped after {MAX_TOOL_TURNS} tool-use turns]"));
            }

            Ok(final_text.join("\n"))
        }
    ```

    이 메서드는 사용자의 쿼리를 서버의 도구와 함께 Claude에 보낸 다음 루프를 실행합니다. 각 반복에서는 응답의 텍스트 블록과 `tool_use` 블록을 수집합니다. 응답에 도구 사용이 없으면 수집한 텍스트를 반환합니다. 그렇지 않으면 클라이언트는 MCP 세션을 통해 요청된 각 도구를 호출하고 `tool_use`마다 `tool_result` 블록을 하나씩 만듭니다. 서버가 거부한 호출은 `is_error`를 설정해 다시 보내므로, Claude가 메시지를 읽고 다른 방법을 시도할 수 있습니다. 성공한 결과는 출력 스키마에 따라 검사합니다. 텍스트 블록은 합쳐서 Claude에 전달하고, 텍스트 블록이 없으면 직렬화된 `structured_content`를 대신 보냅니다. `structured_content`가 배열이면, 클라이언트는 구조화된 데이터를 직접 사용하는 예로 항목 수를 출력합니다. 어시스턴트의 블록은 도착한 그대로 기록에 추가되고, 이어서 모든 도구 결과를 담은 하나의 사용자 메시지가 추가된 뒤 다음 요청이 전송됩니다. 루프는 `MAX_TOOL_TURNS`번 반복한 뒤 중단됩니다. 그 시점에는 마지막 응답의 텍스트를 유지하고, Claude가 도구를 더 요청했다면 안내를 추가합니다.

    ### 모델 요청 보내기

    `impl MCPClient` 안에 이 헬퍼 메서드를 추가하세요.

    ```rust
        /// Call Claude with the current history and return the content blocks of
        /// its reply, untouched. Tools are passed on every call so Claude can keep
        /// calling them across turns.
        async fn request_model(&self, messages: &[Message]) -> Result<Vec<Value>> {
            let api_key = std::env::var("ANTHROPIC_API_KEY").context("ANTHROPIC_API_KEY is not set")?;
            // The base URL is configurable so the client can point at a local stand-in.
            let base_url =
                std::env::var("ANTHROPIC_BASE_URL").unwrap_or_else(|_| ANTHROPIC_API_BASE.to_string());

            let request = MessagesRequest {
                model: MODEL_ANTHROPIC,
                max_tokens: MAX_TOKENS,
                messages,
                tools: &self.tools,
            };

            let response = self
                .http
                .post(format!("{}/v1/messages", base_url.trim_end_matches('/')))
                .header("x-api-key", api_key)
                .header("anthropic-version", ANTHROPIC_VERSION)
                .json(&request)
                .send()
                .await
                .context("Anthropic request failed")?;

            let status = response.status();
            let body = response
                .text()
                .await
                .context("Unable to read the Anthropic response")?;
            if !status.is_success() {
                bail!("Anthropic request failed with {status}: {body}");
            }

            let parsed: MessagesResponse =
                serde_json::from_str(&body).context("Unable to parse the Anthropic response")?;
            Ok(parsed.content)
        }
    ```

    `request_model`은 호출할 때마다 `ANTHROPIC_API_KEY`를 읽고, `x-api-key`와 `anthropic-version` 헤더를 사용해 기록을 `/v1/messages`로 전송합니다. `ANTHROPIC_BASE_URL`은 엔드포인트를 재정의하므로, 클라이언트가 로컬 대역을 가리키게 할 수 있습니다. Claude가 여러 턴에 걸쳐 도구를 계속 호출할 수 있도록 모든 요청에 도구를 보냅니다. 성공이 아닌 상태는 응답 본문이 포함된 오류가 됩니다. 응답의 콘텐츠 블록은 손대지 않고 그대로 반환합니다.

    ### 대화형 채팅 인터페이스

    `impl MCPClient` 안에 대화형 터미널 루프를 추가하세요.

    ```rust
        async fn chat_loop(&mut self) -> Result<()> {
            println!("\nMCP Client Started!");
            println!("Type your queries or 'quit' to exit.");

            let mut stdin = BufReader::new(io::stdin());
            let mut input = String::new();

            loop {
                print!("\nQuery: ");
                std::io::Write::flush(&mut std::io::stdout())?;

                input.clear();
                if stdin.read_line(&mut input).await? == 0 {
                    break; // EOF
                }

                let query = input.trim();
                if query.eq_ignore_ascii_case("quit") {
                    break;
                }
                if query.is_empty() {
                    continue;
                }

                match self.process_query(query).await {
                    Ok(response) => println!("\n{}", response),
                    Err(err) => println!("\nError: {:#}", err),
                }
            }

            Ok(())
        }
    ```

    루프는 사용자가 `quit`를 입력하거나 표준 입력을 닫을 때까지 쿼리를 받습니다. 쿼리 오류는 클라이언트를 종료하지 않고 출력됩니다. `{:#}` 형식은 `anyhow` 컨텍스트 체인 전체를 한 줄로 출력합니다.

    ### 정리

    MCP 세션과 자식 프로세스를 중지하기 위해 `impl MCPClient` 안에 이 메서드를 추가하세요. 닫는 중괄호가 `impl MCPClient` 블록을 끝냅니다.

    ```rust
        async fn cleanup(&mut self) -> Result<()> {
            if let Some(session) = self.session.take() {
                let _ = session.cancel().await;
            }
            Ok(())
        }
    }
    ```

    ### 메인 진입점

    다음으로, `impl MCPClient` 블록 밖에 비동기 진입점을 추가합니다.

    ```rust
    #[tokio::main]
    async fn main() -> Result<()> {
        // .env is optional; the key may come from the environment instead.
        let _ = dotenvy::dotenv();

        let mut args = std::env::args();
        let _ = args.next();
        let server_args: Vec<String> = args.collect();

        if server_args.is_empty() {
            eprintln!("Usage: cargo run -- <server_script_or_binary> [args...]");
            std::process::exit(1);
        }

        let mut client = MCPClient::new()?;

        let result = async {
            client.connect_to_server(&server_args).await?;

            // Connecting and listing tools needs no credentials; querying them
            // does. Matching the Python and TypeScript clients, report and exit
            // rather than failing, so the connection itself can be exercised
            // without a key.
            // Empty counts as unset, as it does in the other clients: `KEY= cmd`
            // is how the smoke test forces this path.
            if std::env::var("ANTHROPIC_API_KEY").map_or(true, |key| key.is_empty()) {
                println!(
                    "\nNo ANTHROPIC_API_KEY found. To query these tools with Claude, set your API key:"
                );
                println!("  export ANTHROPIC_API_KEY=your-api-key-here");
                return Ok(());
            }

            client.chat_loop().await
        }
        .await;

        let cleanup_result = client.cleanup().await;

        result?;
        cleanup_result?;

        Ok(())
    }
    ```

    진입점은 파일이 있으면 `.env`를 불러오고, 나머지 명령줄 인수를 모두 서버 명령으로 취급하고, 클라이언트를 연결하고, 종료하기 전에 정리가 실행되도록 보장합니다. `ANTHROPIC_API_KEY`가 설정되지 않았거나 비어 있으면, 클라이언트는 서버의 도구를 나열한 뒤 키를 설정하는 방법을 출력하고 종료합니다. 이를 통해 자격 증명 없이 MCP 연결을 확인할 수 있습니다.

    ### 모델에 도구 설명하기

    마지막으로, `impl MCPClient` 블록 밖에 이 함수를 추가하세요.

    ```rust
    fn convert_tools(tools: &[McpTool]) -> Vec<ToolDefinition> {
        tools
            .iter()
            .map(|tool| ToolDefinition {
                name: tool.name.to_string(),
                description: tool.description.as_deref().map(str::to_string),
                input_schema: Value::Object(tool.input_schema.as_ref().clone()),
            })
            .collect()
    }
    ```

    MCP와 Messages API는 서로 다른 Rust 타입으로 같은 정보를 담아 도구를 설명합니다. `convert_tools`는 각 MCP 도구의 이름, 설명, 입력 스키마를 `ToolDefinition`으로 복사하며, 이는 `tools` 매개변수가 기대하는 형태로 직렬화됩니다. 도구에 설명이 없으면 설명은 생략됩니다.

    ### 완성된 파일 확인하기

    클라이언트를 실행하기 전에 `src/main.rs`의 항목이 올바른 스코프에 있는지 확인하세요.

    - `new`, `validate_tool_output`, `connect_to_server`, `process_query`, `request_model`, `chat_loop`, `cleanup`은 하나의 `impl MCPClient` 블록 안에 있는 메서드입니다. 이 블록은 '클라이언트 초기화'에서 열리고 `cleanup` 뒤에서 닫힙니다.
    - `user`와 `assistant`는 `impl Message` 블록 안에 있는 메서드입니다.
    - `block_type`, `main`, `convert_tools`는 두 `impl` 블록 밖에 있는 함수입니다.

    Rust는 이 항목들이 특정 순서로 나타날 것을 요구하지 않지만, 메서드와 자유 함수는 올바른 스코프에 있어야 합니다. 파일을 [완성된 `src/main.rs` 예제](https://github.com/modelcontextprotocol/quickstart-resources/blob/main/mcp-client-rust/src/main.rs)와 비교한 뒤 컴파일되는지 확인하세요.

    ```bash
    cargo fmt --check
    cargo check
    ```

    ## 클라이언트 실행하기

    `cargo run --` 뒤에 평소 MCP 서버를 시작할 때 사용하는 명령을 붙이세요.

    ```bash
    # Python server
    cargo run -- python path/to/server.py

    # Node.js server
    cargo run -- node path/to/build/index.js

    # Executable server
    cargo run -- path/to/server-binary
    ```

    서버 명령 없이 `cargo run`만 실행하면 사용법 메시지를 출력하고 종료합니다.

    !!! note "Note"

        [서버 빠른 시작의 날씨 튜토리얼](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/weather-server-rust)을 이어서 진행하고 있다면, 먼저 서버를 빌드한 다음 이와 비슷한 명령을 실행하세요: `cargo run -- ../weather-server-rust/target/debug/weather`

    클라이언트는 다음을 수행합니다.

    1. 지정된 MCP 서버를 시작하고 연결합니다
    2. 협상된 프로토콜 버전과 해당 서버에서 사용 가능한 도구를 출력합니다
    3. 다음을 할 수 있는 대화형 채팅 세션을 시작합니다.
        - 쿼리 입력하기
        - 도구 실행 보기
        - Claude의 응답 받기

    날씨 서버에 연결하면 다음과 같은 줄이 출력됩니다.

    ```text
    Connected over protocol 2026-07-28 with tools: ["get_alerts", "get_forecast"]
    ```

    `ANTHROPIC_API_KEY`가 없으면 클라이언트는 이 줄 이후에 멈추고 키를 설정하는 방법을 출력합니다.

    ## 동작 방식

    사용자가 쿼리를 제출하면 다음과 같은 일이 일어납니다.

    1. 클라이언트가 쿼리와 서버의 도구 정의를 Claude에 보냅니다
    2. Claude가 어떤 도구를 사용할지(또는 사용하지 않을지) 결정합니다
    3. 클라이언트가 MCP 세션을 통해 요청된 모든 도구를 실행하고, 출력 스키마에 따라 구조화된 결과의 유효성을 검사합니다
    4. `is_error`로 표시된 실패를 포함한 도구 결과가 Claude 자신의 블록과 함께 변경 없이 Claude로 다시 전송됩니다
    5. Claude가 도구 호출 없이 답하거나 `MAX_TOOL_TURNS`에 도달할 때까지 2~4단계가 반복됩니다
    6. 수집된 텍스트가 터미널에 표시됩니다

    ## 모범 사례

    1. **오류 처리**
        - 프로세스, MCP, 모델 API 경계에서 오류에 컨텍스트를 추가하세요
        - 모든 `tool_use`가 응답을 받도록, 거부된 도구 호출은 `is_error`를 설정한 `tool_result`로 Claude에 다시 보내세요
        - 개별 쿼리 오류는 대화형 세션을 종료하지 않고 보고하세요

    2. **대화 기록**
        - thinking 블록과 그 서명을 포함해 어시스턴트 블록을 도착한 그대로 다시 전달하세요
        - Claude가 여러 턴에 걸쳐 도구를 계속 호출할 수 있도록 모든 요청에 도구 목록을 전달하세요
        - 쿼리당 도구 턴 수를 제한하세요

    3. **리소스 관리**
        - 정리할 때 항상 MCP 세션을 취소하세요
        - 연결이나 채팅 루프 작업이 실패해도 정리가 실행되도록 하세요
        - 세션이 활성 상태인 동안 두 번째 서버를 시작하지 마세요

    4. **보안**
        - API 키를 `.env`나 환경에 안전하게 저장하세요
        - 선언된 출력 스키마에 따라 구조화된 도구 결과의 유효성을 검사하세요
        - 신뢰할 수 있는 서버와 실행 명령에만 연결하세요

    ## 문제 해결

    ### 서버 명령 문제

    `cargo run --` 뒤의 인수는 완전한 명령이어야 합니다. 인터프리터로 실행되는 서버 스크립트에는 해당 런타임이 필요합니다.

    ```bash
    # Correct
    cargo run -- python ./server/weather.py
    cargo run -- node ./server/build/index.js

    # Incorrect: a Python script is not necessarily executable by itself
    cargo run -- ./server/weather.py
    ```

    명령을 찾을 수 없으면 절대 경로를 사용하거나 `PATH`에서 사용할 수 있는지 확인하세요.

    ### 환경 파일 문제

    `.env` 파일은 선택 사항입니다. 파일이 없으면 클라이언트는 환경에서 `ANTHROPIC_API_KEY`를 읽습니다. 키가 설정되지 않았거나 비어 있으면, 클라이언트는 연결해 서버의 도구를 출력하고 키를 설정하는 방법을 안내하며 종료합니다. 키를 내보내거나, 클라이언트를 실행하는 디렉터리에 다음 내용을 담은 `.env`를 만드세요.

    ```text
    ANTHROPIC_API_KEY=your-api-key-goes-here
    ```

    ### 도구 및 응답 오류

    - `Unable to list tools from server`: 서버가 성공적으로 시작되고 stdio로 통신하는지 확인하세요
    - 출력에 나타나는 `[... failed: ...]`: 서버가 도구 호출을 거부했습니다. 이 메시지는 실패한 `tool_result`로 Claude에도 전달되므로, Claude가 다른 인수로 다시 시도할 수 있습니다
    - `Tool ... declares an output schema but returned no structured content` 또는 `Structured content from tool ... does not match its output schema`: 서버의 결과가 자신의 `outputSchema`를 충족하지 않습니다
    - `Anthropic request failed with ...`: 상태 뒤에 응답 본문이 이어지며, 유효하지 않은 키나 크레딧 부족 같은 원인을 알려 줍니다
    - `[Stopped after 10 tool-use turns]`: 쿼리가 `MAX_TOOL_TURNS`에 도달했습니다. 더 많은 반복이 필요한 워크플로에서는 이 상수를 늘리세요

## 다음 단계

- **[예제 서버](../../../examples.md)**: 공식 MCP 서버와 구현 모음을 확인합니다
