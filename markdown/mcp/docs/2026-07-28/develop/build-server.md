<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP 서버 만들기

Claude for Desktop과 다른 클라이언트에서 사용할 서버를 직접 만들어 봅니다.

이 튜토리얼에서는 간단한 MCP 날씨 서버를 만들고 호스트인 Claude for Desktop에 연결합니다.

### 만들 내용

`get_alerts`와 `get_forecast`라는 두 가지 도구를 노출하는 서버를 만듭니다. 그런 다음 서버를 MCP 호스트(여기서는 Claude for Desktop)에 연결합니다.

![](../../../../../mcp/images/current-weather.png.webp)

!!! note "Note"

    서버는 어떤 클라이언트에든 연결할 수 있습니다. 여기서는 간단하게 하려고 Claude for Desktop을 선택했지만, [직접 클라이언트를 만드는 방법](build-client.md)에 대한 가이드도 있습니다.

### 핵심 MCP 개념

MCP 서버는 크게 세 가지 유형의 기능을 제공할 수 있습니다.

1. **[리소스](../learn/server-concepts.md#resources)**: 클라이언트가 읽을 수 있는 파일 형태의 데이터(API 응답이나 파일 내용 등)
2. **[도구](../learn/server-concepts.md#tools)**: LLM이 (사용자 승인을 받아) 호출할 수 있는 함수
3. **[프롬프트](../learn/server-concepts.md#prompts)**: 사용자가 특정 작업을 수행하도록 돕는, 미리 작성된 템플릿

이 튜토리얼에서는 주로 도구에 초점을 맞춥니다.

=== "Python"

    날씨 서버를 만들어 보겠습니다! [여기서 만들 내용의 전체 코드는 이곳에서 볼 수 있습니다.](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/weather-server-python)

    ### 사전 지식

    이 빠른 시작은 다음에 익숙하다고 가정합니다.

    - Python
    - Claude 같은 LLM

    ### MCP 서버의 로깅

    MCP 서버를 구현할 때는 로깅 처리 방식에 주의하세요.

    **STDIO 기반 서버의 경우:** 절대로 stdout에 쓰지 마세요. stdout에 쓰면 JSON-RPC 메시지가 손상되어 서버가 동작하지 않습니다. `print()` 함수는 기본적으로 stdout에 쓰므로 STDIO 서버에서는 아예 사용하지 마세요.

    **HTTP 기반 서버의 경우:** 표준 출력 로깅은 HTTP 응답을 방해하지 않으므로 괜찮습니다.

    ### 모범 사례

    - stderr에 쓰는 표준 라이브러리의 `logging` 모듈을 사용하세요.
    - `logging.getLogger(__name__)`로 모듈마다 로거를 하나씩 만들고 도구에서 호출하세요.

    ### 간단한 예제

    ```python
    import logging

    logger = logging.getLogger(__name__)

    # ❌ Bad (STDIO)
    print("Processing request")

    # ✅ Good (STDIO)
    logger.info("Processing request")  # writes to stderr
    ```

    ### 시스템 요구 사항

    - Python 3.10 이상이 설치되어 있어야 합니다.
    - [Python MCP SDK](https://github.com/modelcontextprotocol/python-sdk) 2.0.0 이상을 사용해야 합니다([SDK 문서](https://py.sdk.modelcontextprotocol.io/) 참고).

    ### 환경 설정하기

    먼저 `uv`를 설치하고 Python 프로젝트와 환경을 설정합니다.

    === "macOS/Linux"

        ```bash
        curl -LsSf https://astral.sh/uv/install.sh | sh
        ```

    === "Windows"

        ```powershell
        powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
        ```

    설치한 뒤에는 `uv` 명령이 인식되도록 터미널을 다시 시작하세요.

    이제 프로젝트를 만들고 설정합니다.

    === "macOS/Linux"

        ```bash
        # Create a new directory for our project
        uv init weather
        cd weather

        # Create virtual environment and activate it
        uv venv
        source .venv/bin/activate

        # Install dependencies
        uv add "mcp[cli]"

        # Create our server file
        touch weather.py
        ```

    === "Windows"

        ```powershell
        # Create a new directory for our project
        uv init weather
        cd weather

        # Create virtual environment and activate it
        uv venv
        .venv\Scripts\activate

        # Install dependencies
        uv add mcp[cli]

        # Create our server file
        new-item weather.py
        ```

    이제 서버를 만들어 보겠습니다.

    ## 서버 만들기

    ### 패키지 임포트와 인스턴스 설정

    `weather.py`의 맨 위에 다음을 추가하세요.

    ```python
    from typing import Any

    import httpx2
    from mcp.server import MCPServer
    from mcp.server.mcpserver.exceptions import ToolError

    # Initialize MCPServer
    mcp = MCPServer("weather")

    # Constants
    NWS_API_BASE = "https://api.weather.gov"
    USER_AGENT = "weather-app/1.0"
    ```

    `httpx2`는 SDK 자체가 의존하는 HTTP 클라이언트이므로, `mcp`를 설치할 때 이미 함께 설치되었습니다.

    MCPServer 클래스는 Python 타입 힌트와 독스트링을 사용해 도구 정의를 자동으로 생성하므로, MCP 도구를 쉽게 만들고 유지 관리할 수 있습니다.

    ### 헬퍼 함수

    다음으로, National Weather Service API의 데이터를 쿼리하고 형식을 지정하는 헬퍼 함수를 추가합니다.

    ```python
    async def make_nws_request(url: str) -> dict[str, Any] | None:
        """Make a request to the NWS API with proper error handling."""
        headers = {"User-Agent": USER_AGENT, "Accept": "application/geo+json"}
        async with httpx2.AsyncClient(follow_redirects=True) as client:
            try:
                response = await client.get(url, headers=headers, timeout=30.0)
                response.raise_for_status()
                return response.json()
            except Exception:
                return None


    def format_alert(feature: dict) -> str:
        """Format an alert feature into a readable string."""
        props = feature["properties"]
        return f"""
    Event: {props.get("event", "Unknown")}
    Area: {props.get("areaDesc", "Unknown")}
    Severity: {props.get("severity", "Unknown")}
    Description: {props.get("description", "No description available")}
    Instructions: {props.get("instruction", "No specific instructions provided")}
    """
    ```

    ### 도구 실행 구현하기

    도구 실행 핸들러는 각 도구의 로직을 실제로 실행하는 역할을 합니다. 추가해 보겠습니다.

    ```python
    @mcp.tool()
    async def get_alerts(state: str) -> str:
        """Get weather alerts for a US state.

        Args:
            state: Two-letter US state code (e.g. CA, NY)
        """
        url = f"{NWS_API_BASE}/alerts/active/area/{state.upper()}"
        data = await make_nws_request(url)

        if not data or "features" not in data:
            raise ToolError("Unable to fetch alerts.")

        if not data["features"]:
            return "No active alerts for this state."

        alerts = [format_alert(feature) for feature in data["features"]]
        return "\n---\n".join(alerts)


    @mcp.tool()
    async def get_forecast(latitude: float, longitude: float) -> str:
        """Get weather forecast for a location.

        Args:
            latitude: Latitude of the location
            longitude: Longitude of the location
        """
        # First get the forecast grid endpoint
        points_url = f"{NWS_API_BASE}/points/{latitude},{longitude}"
        points_data = await make_nws_request(points_url)

        if not points_data:
            raise ToolError("Unable to fetch forecast data for this location.")

        # Get the forecast URL from the points response
        forecast_url = points_data["properties"]["forecast"]
        forecast_data = await make_nws_request(forecast_url)

        if not forecast_data:
            raise ToolError("Unable to fetch detailed forecast.")

        # Format the periods into a readable forecast
        periods = forecast_data["properties"]["periods"]
        if not periods:
            raise ToolError("No forecast periods available.")

        forecasts = []
        for period in periods[:5]:  # Only show next 5 periods
            forecast = f"""
    {period["name"]}:
    Temperature: {period["temperature"]}°{period["temperatureUnit"]}
    Wind: {period["windSpeed"]} {period["windDirection"]}
    Forecast: {period["detailedForecast"]}
    """
            forecasts.append(forecast)

        return "\n---\n".join(forecasts)
    ```

    ### 서버 실행하기

    마지막으로 서버를 초기화하고 실행합니다.

    ```python
    if __name__ == "__main__":
        mcp.run(transport="stdio")
    ```

    서버가 완성되었습니다! `uv run weather.py`를 실행해 MCP 서버를 시작하세요. 서버는 MCP 호스트의 메시지를 기다립니다.

    이제 기존 MCP 호스트인 Claude for Desktop에서 서버를 테스트해 보겠습니다.

    ## Claude for Desktop으로 서버 테스트하기

    먼저 Claude for Desktop이 설치되어 있는지 확인하세요. [최신 버전은 여기서 설치할 수 있습니다.](https://claude.ai/download) 이미 Claude for Desktop이 있다면 **최신 버전으로 업데이트되어 있는지 확인하세요.**

    사용하려는 MCP 서버에 맞게 Claude for Desktop을 설정해야 합니다. 텍스트 편집기에서 `~/Library/Application Support/Claude/claude_desktop_config.json`에 있는 Claude for Desktop 앱 설정을 여세요. 파일이 없으면 만드세요.

    예를 들어 [VS Code](https://code.visualstudio.com/)가 설치되어 있다면 다음과 같이 합니다.

    === "Linux"

        ```bash
        code ~/.config/Claude/claude_desktop_config.json
        ```

    === "macOS"

        ```bash
        code ~/Library/Application\ Support/Claude/claude_desktop_config.json
        ```

    === "Windows"

        ```powershell
        code $env:AppData\Claude\claude_desktop_config.json
        ```

    그런 다음 `mcpServers` 키에 서버를 추가합니다. MCP UI 요소는 서버가 하나 이상 올바르게 설정된 경우에만 Claude for Desktop에 나타납니다.

    여기서는 다음과 같이 날씨 서버 하나를 추가합니다.

    === "macOS/Linux"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "uv",
              "args": [
                "--directory",
                "/ABSOLUTE/PATH/TO/PARENT/FOLDER/weather",
                "run",
                "weather.py"
              ]
            }
          }
        }
        ```

    === "Windows"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "uv",
              "args": [
                "--directory",
                "C:\\ABSOLUTE\\PATH\\TO\\PARENT\\FOLDER\\weather",
                "run",
                "weather.py"
              ]
            }
          }
        }
        ```

    !!! warning "Warning"

        `command` 필드에 `uv` 실행 파일의 전체 경로를 넣어야 할 수도 있습니다. 이 경로는 macOS/Linux에서는 `which uv`, Windows에서는 `where uv`를 실행해 얻을 수 있습니다.

    !!! note "Note"

        서버의 절대 경로를 전달해야 합니다. 이 경로는 macOS/Linux에서는 `pwd`, Windows 명령 프롬프트에서는 `cd`를 실행해 얻을 수 있습니다. Windows에서는 JSON 경로에 이중 백슬래시(`\\`)나 슬래시(`/`)를 사용해야 합니다.

    이 설정은 Claude for Desktop에 다음을 알려 줍니다.

    1. "weather"라는 MCP 서버가 있습니다
    2. `uv --directory /ABSOLUTE/PATH/TO/PARENT/FOLDER/weather run weather.py`를 실행해 시작합니다

    파일을 저장하고 **Claude for Desktop**을 다시 시작하세요.

=== "TypeScript"

    날씨 서버를 만들어 보겠습니다! [여기서 만들 내용의 전체 코드는 이곳에서 볼 수 있습니다.](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/weather-server-typescript)

    ### 사전 지식

    이 빠른 시작은 다음에 익숙하다고 가정합니다.

    - TypeScript
    - Claude 같은 LLM

    ### MCP 서버의 로깅

    MCP 서버를 구현할 때는 로깅 처리 방식에 주의하세요.

    **STDIO 기반 서버의 경우:** `console.log()`는 기본적으로 표준 출력(stdout)에 쓰므로 절대 사용하지 마세요. stdout에 쓰면 JSON-RPC 메시지가 손상되어 서버가 동작하지 않습니다.

    **HTTP 기반 서버의 경우:** 표준 출력 로깅은 HTTP 응답을 방해하지 않으므로 괜찮습니다.

    ### 모범 사례

    - stderr에 쓰는 `console.error()`를 사용하거나, stderr 또는 파일에 쓰는 로깅 라이브러리를 사용하세요.

    ### 간단한 예제

    ```javascript
    // ❌ Bad (STDIO)
    console.log("Server started");

    // ✅ Good (STDIO)
    console.error("Server started"); // stderr is safe
    ```

    ### 시스템 요구 사항

    TypeScript의 경우 최신 버전의 Node가 설치되어 있는지 확인하세요.

    ### 환경 설정하기

    아직 설치하지 않았다면 먼저 Node.js와 npm을 설치합니다. [nodejs.org](https://nodejs.org/)에서 내려받을 수 있습니다.
    Node.js 설치를 확인하세요.

    ```bash
    node --version
    npm --version
    ```

    이 튜토리얼에는 Node.js 20 이상이 필요합니다.

    이제 프로젝트를 만들고 설정합니다.

    === "macOS/Linux"

        ```bash
        # Create a new directory for our project
        mkdir weather
        cd weather

        # Initialize a new npm project
        npm init -y

        # Install dependencies
        npm install @modelcontextprotocol/server zod
        npm install -D @types/node typescript

        # Create our files
        mkdir src
        touch src/index.ts
        ```

    === "Windows"

        ```powershell
        # Create a new directory for our project
        md weather
        cd weather

        # Initialize a new npm project
        npm init -y

        # Install dependencies
        npm install @modelcontextprotocol/server zod
        npm install -D @types/node typescript

        # Create our files
        md src
        new-item src\index.ts
        ```

    package.json을 업데이트해 type: "module"과 빌드 스크립트를 추가하세요.

    ```json title="package.json"
    {
      "type": "module",
      "bin": {
        "weather": "./build/index.js"
      },
      "scripts": {
        "build": "tsc && node -e \"require('fs').chmodSync('build/index.js', '755')\""
      },
      "files": ["build"]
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
        "rootDir": "./src",
        "strict": true,
        "esModuleInterop": true,
        "skipLibCheck": true,
        "forceConsistentCasingInFileNames": true
      },
      "include": ["src/**/*"],
      "exclude": ["node_modules"]
    }
    ```

    이제 서버를 만들어 보겠습니다.

    ## 서버 만들기

    ### 패키지 임포트와 상수 설정

    `src/index.ts`의 맨 위에 다음을 추가하세요.

    ```typescript
    import { McpServer } from "@modelcontextprotocol/server";
    import { serveStdio } from "@modelcontextprotocol/server/stdio";
    import { z } from "zod";

    const NWS_API_BASE = "https://api.weather.gov";
    const USER_AGENT = "weather-app/1.0";
    ```

    ### 헬퍼 함수

    다음으로, National Weather Service API의 데이터를 쿼리하고 형식을 지정하는 헬퍼 함수를 추가합니다.

    ```typescript
    // Helper function for making NWS API requests
    async function makeNWSRequest<T>(url: string): Promise<T | null> {
      const headers = {
        "User-Agent": USER_AGENT,
        Accept: "application/geo+json",
      };

      try {
        const response = await fetch(url, { headers });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return (await response.json()) as T;
      } catch (error) {
        console.error("Error making NWS request:", error);
        return null;
      }
    }

    interface AlertFeature {
      properties: {
        event?: string;
        areaDesc?: string;
        severity?: string;
        status?: string;
        headline?: string;
      };
    }

    // Format alert data
    function formatAlert(feature: AlertFeature): string {
      const props = feature.properties;
      return [
        `Event: ${props.event || "Unknown"}`,
        `Area: ${props.areaDesc || "Unknown"}`,
        `Severity: ${props.severity || "Unknown"}`,
        `Status: ${props.status || "Unknown"}`,
        `Headline: ${props.headline || "No headline"}`,
        "---",
      ].join("\n");
    }

    interface ForecastPeriod {
      name?: string;
      temperature?: number;
      temperatureUnit?: string;
      windSpeed?: string;
      windDirection?: string;
      shortForecast?: string;
    }

    interface AlertsResponse {
      features: AlertFeature[];
    }

    interface PointsResponse {
      properties: {
        forecast?: string;
      };
    }

    interface ForecastResponse {
      properties: {
        periods: ForecastPeriod[];
      };
    }
    ```

    ### 도구 실행 구현하기

    도구 실행 핸들러는 각 도구의 로직을 실제로 실행하는 역할을 합니다. 서버 인스턴스를 만들고 두 도구를 등록하는 `createServer()` 함수 안에 추가해 보겠습니다.

    ```typescript
    // Build a server instance and register its tools. serveStdio calls this
    // whenever it needs an instance, so every call must return a fresh one.
    function createServer() {
      const server = new McpServer({
        name: "weather",
        version: "1.0.0",
      });

      server.registerTool(
        "get_alerts",
        {
          description: "Get weather alerts for a state",
          inputSchema: z.object({
            state: z
              .string()
              .length(2)
              .describe("Two-letter state code (e.g. CA, NY)"),
          }),
        },
        async ({ state }) => {
          const stateCode = state.toUpperCase();
          const alertsUrl = `${NWS_API_BASE}/alerts/active?area=${stateCode}`;
          const alertsData = await makeNWSRequest<AlertsResponse>(alertsUrl);

          if (!alertsData) {
            return {
              content: [
                {
                  type: "text",
                  text: "Failed to retrieve alerts data",
                },
              ],
              isError: true,
            };
          }

          const features = alertsData.features || [];
          if (!features.length) {
            return {
              content: [
                {
                  type: "text",
                  text: `No active alerts for ${stateCode}`,
                },
              ],
            };
          }

          const formattedAlerts = features.map(formatAlert);
          const alertsText = `Active alerts for ${stateCode}:\n\n${formattedAlerts.join("\n")}`;

          return {
            content: [
              {
                type: "text",
                text: alertsText,
              },
            ],
          };
        },
      );

      server.registerTool(
        "get_forecast",
        {
          description: "Get weather forecast for a location",
          inputSchema: z.object({
            latitude: z
              .number()
              .min(-90)
              .max(90)
              .describe("Latitude of the location"),
            longitude: z
              .number()
              .min(-180)
              .max(180)
              .describe("Longitude of the location"),
          }),
        },
        async ({ latitude, longitude }) => {
          // Get grid point data
          const pointsUrl = `${NWS_API_BASE}/points/${latitude.toFixed(4)},${longitude.toFixed(4)}`;
          const pointsData = await makeNWSRequest<PointsResponse>(pointsUrl);

          if (!pointsData) {
            return {
              content: [
                {
                  type: "text",
                  text: `Failed to retrieve grid point data for coordinates: ${latitude}, ${longitude}. This location may not be supported by the NWS API (only US locations are supported).`,
                },
              ],
              isError: true,
            };
          }

          const forecastUrl = pointsData.properties?.forecast;
          if (!forecastUrl) {
            return {
              content: [
                {
                  type: "text",
                  text: "Failed to get forecast URL from grid point data",
                },
              ],
              isError: true,
            };
          }

          // Get forecast data
          const forecastData = await makeNWSRequest<ForecastResponse>(forecastUrl);
          if (!forecastData) {
            return {
              content: [
                {
                  type: "text",
                  text: "Failed to retrieve forecast data",
                },
              ],
              isError: true,
            };
          }

          const periods = forecastData.properties?.periods || [];
          if (periods.length === 0) {
            return {
              content: [
                {
                  type: "text",
                  text: "No forecast periods available",
                },
              ],
              isError: true,
            };
          }

          // Format forecast periods
          const formattedForecast = periods.map((period: ForecastPeriod) =>
            [
              `${period.name || "Unknown"}:`,
              `Temperature: ${period.temperature ?? "Unknown"}°${period.temperatureUnit || "F"}`,
              `Wind: ${period.windSpeed || "Unknown"} ${period.windDirection || ""}`,
              `${period.shortForecast || "No forecast available"}`,
              "---",
            ].join("\n"),
          );

          const forecastText = `Forecast for ${latitude}, ${longitude}:\n\n${formattedForecast.join("\n")}`;

          return {
            content: [
              {
                type: "text",
                text: forecastText,
              },
            ],
          };
        },
      );

      return server;
    }
    ```

    ### 서버 실행하기

    마지막으로 stdio로 서버를 제공합니다.

    ```typescript
    serveStdio(createServer, {
      onerror: (error) => console.error("Weather MCP Server error:", error),
    });
    console.error("Weather MCP Server running on stdio");
    ```

    `serveStdio`는 각 클라이언트와 프로토콜 리비전을 협상하므로, 같은 서버가 2026-07-28 클라이언트와 여전히 2025년 버전의 `initialize` 핸드셰이크로 시작하는 클라이언트 모두에 응답합니다. 인스턴스가 필요할 때마다 `createServer()`를 호출하며, 여기에는 클라이언트가 `initialize`로 되돌아가면 버려지는 `server/discover` 확인용 호출 한 번도 포함됩니다. 팩토리가 호출될 때마다 새 `McpServer`를 반환하는 이유가 바로 이것입니다. `server.connect(new StdioServerTransport())`로 서버를 직접 연결하는 코드도 여전히 컴파일되지만, 그렇게 시작한 서버는 2025년 버전의 클라이언트만 처리합니다.

    `npm run build`를 실행해 서버를 꼭 빌드하세요! 서버를 연결하는 데 매우 중요한 단계입니다.

    서버가 2026-07-28 클라이언트에 응답하는지 확인하려면, `modern` [프로토콜 세대](../tools/inspector/protocol-eras.md)로 [Inspector CLI](../tools/inspector/cli.md)를 사용해 도구를 나열하세요.

    ```bash
    npx @modelcontextprotocol/inspector --cli node build/index.js --protocol-era modern --method tools/list
    ```

    Inspector는 기본적으로 2025년 버전의 핸드셰이크만 실행하는 `legacy` 세대를 사용하므로, 같은 명령을 `--protocol-era legacy`로 한 번 더 실행하세요. 두 실행 모두 `get_alerts`와 `get_forecast`를 나열합니다.

    이제 기존 MCP 호스트인 Claude for Desktop에서 서버를 테스트해 보겠습니다.

    ## Claude for Desktop으로 서버 테스트하기

    먼저 Claude for Desktop이 설치되어 있는지 확인하세요. [최신 버전은 여기서 설치할 수 있습니다.](https://claude.ai/download) 이미 Claude for Desktop이 있다면 **최신 버전으로 업데이트되어 있는지 확인하세요.**

    사용하려는 MCP 서버에 맞게 Claude for Desktop을 설정해야 합니다. 텍스트 편집기에서 `~/Library/Application Support/Claude/claude_desktop_config.json`에 있는 Claude for Desktop 앱 설정을 여세요. 파일이 없으면 만드세요.

    예를 들어 [VS Code](https://code.visualstudio.com/)가 설치되어 있다면 다음과 같이 합니다.

    === "Linux"

        ```bash
        code ~/.config/Claude/claude_desktop_config.json
        ```

    === "macOS"

        ```bash
        code ~/Library/Application\ Support/Claude/claude_desktop_config.json
        ```

    === "Windows"

        ```powershell
        code $env:AppData\Claude\claude_desktop_config.json
        ```

    그런 다음 `mcpServers` 키에 서버를 추가합니다. MCP UI 요소는 서버가 하나 이상 올바르게 설정된 경우에만 Claude for Desktop에 나타납니다.

    여기서는 다음과 같이 날씨 서버 하나를 추가합니다.

    === "macOS/Linux"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "node",
              "args": ["/ABSOLUTE/PATH/TO/PARENT/FOLDER/weather/build/index.js"]
            }
          }
        }
        ```

    === "Windows"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "node",
              "args": ["C:\\PATH\\TO\\PARENT\\FOLDER\\weather\\build\\index.js"]
            }
          }
        }
        ```

    이 설정은 Claude for Desktop에 다음을 알려 줍니다.

    1. "weather"라는 MCP 서버가 있습니다
    2. `node /ABSOLUTE/PATH/TO/PARENT/FOLDER/weather/build/index.js`를 실행해 시작합니다

    파일을 저장하고 **Claude for Desktop**을 다시 시작하세요.

=== "Java"

    !!! note "Note"

        이 서버는 Java SDK의 최신 안정 릴리스가 지원하는 MCP 프로토콜 버전 2025-11-25를 사용합니다. 해당 버전도 지원하는 클라이언트는 연결할 수 있지만, 2026-07-28만 지원하는 클라이언트는 연결할 수 없습니다. [하위 호환성](../../../specification/2026-07-28/basic/versioning.md#backward-compatibility-with-initialization-based-versions)을 참고하세요.

    !!! note "Note"

        이것은 Spring AI MCP 자동 설정과 부트 스타터에 기반한 빠른 시작 데모입니다.
        동기 및 비동기 MCP 서버를 수동으로 만드는 방법을 알아보려면 [Java SDK 서버](https://java.sdk.modelcontextprotocol.io/) 문서를 참고하세요.

    날씨 서버를 만들어 보겠습니다!
    [여기서 만들 내용의 전체 코드는 이곳에서 볼 수 있습니다.](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server)

    자세한 내용은 [MCP Server Boot Starter](https://docs.spring.io/spring-ai/reference/api/mcp/mcp-server-boot-starter-docs.html) 레퍼런스 문서를 참고하세요.
    MCP 서버를 수동으로 구현하려면 [MCP Server Java SDK 문서](https://java.sdk.modelcontextprotocol.io/)를 참고하세요.

    ### MCP 서버의 로깅

    MCP 서버를 구현할 때는 로깅 처리 방식에 주의하세요.

    **STDIO 기반 서버의 경우:** `System.out.println()`이나 `System.out.print()`는 표준 출력(stdout)에 쓰므로 절대 사용하지 마세요. stdout에 쓰면 JSON-RPC 메시지가 손상되어 서버가 동작하지 않습니다.

    **HTTP 기반 서버의 경우:** 표준 출력 로깅은 HTTP 응답을 방해하지 않으므로 괜찮습니다.

    ### 모범 사례

    - stderr나 파일에 쓰는 로깅 라이브러리를 사용하세요.
    - 설정한 로깅 라이브러리가 stdout에 쓰지 않는지 확인하세요.

    ### 시스템 요구 사항

    - Java 17 이상이 설치되어 있어야 합니다.
    - [Spring Boot 4.1.x](https://docs.spring.io/spring-boot/installing.html) 이상

    ### 환경 설정하기

    [Spring Initializer](https://start.spring.io/)를 사용해 프로젝트를 시작하세요.

    다음 의존성을 추가해야 합니다.

    === "Maven"

        ```xml
        <dependencies>
              <dependency>
                  <groupId>org.springframework.ai</groupId>
                  <artifactId>spring-ai-starter-mcp-server</artifactId>
              </dependency>

              <dependency>
                  <groupId>org.springframework</groupId>
                  <artifactId>spring-web</artifactId>
              </dependency>
        </dependencies>
        ```

    === "Gradle"

        ```groovy
        dependencies {
          implementation "org.springframework.ai:spring-ai-starter-mcp-server"
          implementation "org.springframework:spring-web"
        }
        ```

    그런 다음 애플리케이션 프로퍼티를 설정해 애플리케이션을 구성하세요.

    === "application.properties"

        ```bash
        spring.main.bannerMode=off
        logging.pattern.console=
        ```

    === "application.yml"

        ```yaml
        logging:
          pattern:
            console:
        spring:
          main:
            banner-mode: off
        ```

    [서버 설정 프로퍼티](https://docs.spring.io/spring-ai/reference/api/mcp/mcp-server-boot-starter-docs.html#_configuration_properties)에 사용 가능한 모든 프로퍼티가 문서화되어 있습니다.

    이제 서버를 만들어 보겠습니다.

    ## 서버 만들기

    ### 날씨 서비스

    REST 클라이언트를 사용해 National Weather Service API의 데이터를 쿼리하는 [WeatherService.java](https://github.com/spring-projects/spring-ai-examples/blob/main/model-context-protocol/weather/starter-stdio-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java)를 구현해 보겠습니다.

    ```java
    @Service
    public class WeatherService {

    	private final RestClient restClient;

    	public WeatherService() {
    		this.restClient = RestClient.builder()
    			.baseUrl("https://api.weather.gov")
    			.defaultHeader("Accept", "application/geo+json")
    			.defaultHeader("User-Agent", "WeatherApiClient/1.0 (your@email.com)")
    			.build();
    	}

      @Tool(description = "Get weather forecast for a specific latitude/longitude")
      public String getWeatherForecastByLocation(
          double latitude,   // Latitude coordinate
          double longitude   // Longitude coordinate
      ) {
          // Returns detailed forecast including:
          // - Temperature and unit
          // - Wind speed and direction
          // - Detailed forecast description
      }

      @Tool(description = "Get weather alerts for a US state")
      public String getAlerts(
          @ToolParam(description = "Two-letter US state code (e.g. CA, NY)") String state
      ) {
          // Returns active alerts including:
          // - Event type
          // - Affected area
          // - Severity
          // - Description
          // - Safety instructions
      }

      // ......
    }
    ```

    `@Service` 어노테이션은 서비스를 애플리케이션 컨텍스트에 자동으로 등록합니다.
    Spring AI의 `@Tool` 어노테이션을 사용하면 MCP 도구를 쉽게 만들고 유지 관리할 수 있습니다.

    자동 설정이 이 도구들을 MCP 서버에 자동으로 등록합니다.

    ### Boot 애플리케이션 만들기

    ```java
    @SpringBootApplication
    public class McpServerApplication {

    	public static void main(String[] args) {
    		SpringApplication.run(McpServerApplication.class, args);
    	}

    	@Bean
    	public ToolCallbackProvider weatherTools(WeatherService weatherService) {
    		return  MethodToolCallbackProvider.builder().toolObjects(weatherService).build();
    	}
    }
    ```

    `MethodToolCallbackProvider` 유틸리티를 사용해 `@Tool` 메서드를 MCP 서버가 사용하는 실행 가능한 콜백으로 변환합니다.

    ### 서버 실행하기

    마지막으로 서버를 빌드합니다.

    ```bash
    ./mvnw clean install
    ```

    그러면 `target` 폴더에 `mcp-weather-stdio-server-0.0.1-SNAPSHOT.jar` 파일이 생성됩니다.

    이제 기존 MCP 호스트인 Claude for Desktop에서 서버를 테스트해 보겠습니다.

    ## Claude for Desktop으로 서버 테스트하기

    먼저 Claude for Desktop이 설치되어 있는지 확인하세요.
    [최신 버전은 여기서 설치할 수 있습니다.](https://claude.ai/download) 이미 Claude for Desktop이 있다면 **최신 버전으로 업데이트되어 있는지 확인하세요.**

    사용하려는 MCP 서버에 맞게 Claude for Desktop을 설정해야 합니다.
    텍스트 편집기에서 `~/Library/Application Support/Claude/claude_desktop_config.json`에 있는 Claude for Desktop 앱 설정을 여세요.
    파일이 없으면 만드세요.

    예를 들어 [VS Code](https://code.visualstudio.com/)가 설치되어 있다면 다음과 같이 합니다.

    === "Linux"

        ```bash
        code ~/.config/Claude/claude_desktop_config.json
        ```

    === "macOS"

        ```bash
        code ~/Library/Application\ Support/Claude/claude_desktop_config.json
        ```

    === "Windows"

        ```powershell
        code $env:AppData\Claude\claude_desktop_config.json
        ```

    그런 다음 `mcpServers` 키에 서버를 추가합니다.
    MCP UI 요소는 서버가 하나 이상 올바르게 설정된 경우에만 Claude for Desktop에 나타납니다.

    여기서는 다음과 같이 날씨 서버 하나를 추가합니다.

    === "macOS/Linux"

        ```json
        {
          "mcpServers": {
            "spring-ai-mcp-weather": {
              "command": "java",
              "args": [
                "-Dspring.ai.mcp.server.stdio=true",
                "-jar",
                "/ABSOLUTE/PATH/TO/PARENT/FOLDER/mcp-weather-stdio-server-0.0.1-SNAPSHOT.jar"
              ]
            }
          }
        }
        ```

    === "Windows"

        ```json
        {
          "mcpServers": {
            "spring-ai-mcp-weather": {
              "command": "java",
              "args": [
                "-Dspring.ai.mcp.server.stdio=true",
                "-jar",
                "C:\\ABSOLUTE\\PATH\\TO\\PARENT\\FOLDER\\mcp-weather-stdio-server-0.0.1-SNAPSHOT.jar"
              ]
            }
          }
        }
        ```

    !!! note "Note"

        서버의 절대 경로를 전달해야 합니다.

    이 설정은 Claude for Desktop에 다음을 알려 줍니다.

    1. "spring-ai-mcp-weather"라는 MCP 서버가 있습니다
    2. `java -Dspring.ai.mcp.server.stdio=true -jar /ABSOLUTE/PATH/TO/PARENT/FOLDER/mcp-weather-stdio-server-0.0.1-SNAPSHOT.jar`를 실행해 시작합니다

    파일을 저장하고 **Claude for Desktop**을 다시 시작하세요.

    ## Java 클라이언트로 서버 테스트하기

    ### MCP 클라이언트 수동으로 만들기

    `McpClient`를 사용해 서버에 연결합니다.

    ```java
    var stdioParams = ServerParameters.builder("java")
      .args("-Dspring.ai.mcp.server.stdio=true", "-jar", "/ABSOLUTE/PATH/TO/PARENT/FOLDER/mcp-weather-stdio-server-0.0.1-SNAPSHOT.jar")
      .build();

    var stdioTransport = new StdioClientTransport(stdioParams, McpJsonDefaults.getMapper());

    var mcpClient = McpClient.sync(stdioTransport).build();

    mcpClient.initialize();

    ListToolsResult toolsList = mcpClient.listTools();

    CallToolResult weather = mcpClient.callTool(
      new CallToolRequest("getWeatherForecastByLocation",
          Map.of("latitude", 47.6062, "longitude", -122.3321)));

    CallToolResult alert = mcpClient.callTool(
      new CallToolRequest("getAlerts", Map.of("state", "NY")));

    mcpClient.closeGracefully();
    ```

    ### MCP Client Boot Starter 사용하기

    `spring-ai-starter-mcp-client` 의존성을 사용해 새 부트 스타터 애플리케이션을 만듭니다.

    ```xml
    <dependency>
        <groupId>org.springframework.ai</groupId>
        <artifactId>spring-ai-starter-mcp-client</artifactId>
    </dependency>
    ```

    그리고 `spring.ai.mcp.client.stdio.servers-configuration` 프로퍼티가 `claude_desktop_config.json`을 가리키도록 설정합니다.
    기존 Anthropic Desktop 설정을 재사용할 수 있습니다.

    ```properties
    spring.ai.mcp.client.stdio.servers-configuration=file:PATH/TO/claude_desktop_config.json
    ```

    클라이언트 애플리케이션을 시작하면 자동 설정이 claude_desktop_config.json에서 MCP 클라이언트를 자동으로 만듭니다.

    자세한 내용은 [MCP Client Boot Starters](https://docs.spring.io/spring-ai/reference/api/mcp/mcp-client-boot-starter-docs.html) 레퍼런스 문서를 참고하세요.

    ## 더 많은 Java MCP 서버 예제

    [starter-webflux-server](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server)는 WebFlux 스타터로 HTTP 기반 MCP 서버를 만드는 방법을 보여 줍니다.
    Streamable HTTP로 제공하려면 `spring.ai.mcp.server.protocol=STREAMABLE` 프로퍼티를 설정하세요.
    Spring Boot의 자동 설정 기능을 사용해 MCP 도구, 리소스, 프롬프트를 정의하고 등록하는 방법을 보여 줍니다.

=== "Kotlin"

    !!! note "Note"

        이 서버는 Kotlin SDK의 최신 안정 릴리스가 지원하는 MCP 프로토콜 버전 2025-11-25를 사용합니다. 해당 버전도 지원하는 클라이언트는 연결할 수 있지만, 2026-07-28만 지원하는 클라이언트는 연결할 수 없습니다. [하위 호환성](../../../specification/2026-07-28/basic/versioning.md#backward-compatibility-with-initialization-based-versions)을 참고하세요.

    날씨 서버를 만들어 보겠습니다! [여기서 만들 내용의 전체 코드는 이곳에서 볼 수 있습니다.](https://github.com/modelcontextprotocol/kotlin-sdk/tree/main/samples/weather-stdio-server)

    ### 사전 지식

    이 빠른 시작은 다음에 익숙하다고 가정합니다.

    - Kotlin
    - Claude 같은 LLM

    ### MCP 서버의 로깅

    MCP 서버를 구현할 때는 로깅 처리 방식에 주의하세요.

    **STDIO 기반 서버의 경우:** `println()`은 기본적으로 표준 출력(stdout)에 쓰므로 절대 사용하지 마세요. stdout에 쓰면 JSON-RPC 메시지가 손상되어 서버가 동작하지 않습니다.

    **HTTP 기반 서버의 경우:** 표준 출력 로깅은 HTTP 응답을 방해하지 않으므로 괜찮습니다.

    ### 모범 사례

    - stderr나 파일에 쓰는 로깅 라이브러리를 사용하세요.

    ### 시스템 요구 사항

    - JDK 17 이상이 설치되어 있어야 합니다.

    ### 환경 설정하기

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
        mkdir weather
        cd weather

        # Initialize a new kotlin project
        gradle init
        ```

    === "Windows"

        ```powershell
        # Create a new directory for our project
        md weather
        cd weather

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
    val slf4jVersion = "2.0.17"

    plugins {
        kotlin("jvm") version "2.3.20"
        kotlin("plugin.serialization") version "2.3.20"
        id("com.gradleup.shadow") version "8.3.9"
        application
    }

    repositories {
        mavenCentral()
    }

    application {
        mainClass.set("MainKt")
    }

    dependencies {
        implementation("io.modelcontextprotocol:kotlin-sdk:$mcpVersion")
        implementation("io.ktor:ktor-client-content-negotiation:$ktorVersion")
        implementation("io.ktor:ktor-serialization-kotlinx-json:$ktorVersion")
        implementation("io.ktor:ktor-client-cio:$ktorVersion")
        implementation("org.slf4j:slf4j-simple:$slf4jVersion")
    }
    ```

    모든 것이 올바르게 설정되었는지 확인하세요.

    ```bash
    ./gradlew build
    ```

    이제 서버를 만들어 보겠습니다.

    ## 서버 만들기

    ### 인스턴스 설정하기

    서버 초기화 함수를 추가하세요.

    ```kotlin
    fun runMcpServer() {
        val server = Server(
            Implementation(
                name = "weather",
                version = "1.0.0",
            ),
            ServerOptions(
                capabilities = ServerCapabilities(tools = ServerCapabilities.Tools(listChanged = true)),
            ),
        )

        // register tools on server here

        val transport = StdioServerTransport(
            System.`in`.asInput(),
            System.out.asSink().buffered(),
        )

        runBlocking {
            val session = server.createSession(transport)
            val done = Job()
            session.onClose {
                done.complete()
            }
            done.join()
        }
    }
    ```

    ### 날씨 API 헬퍼 함수

    다음으로, National Weather Service API를 쿼리하고 그 응답을 변환하는 함수와 데이터 클래스를 추가합니다.

    ```kotlin
    val httpClient = HttpClient(CIO) {
        defaultRequest {
            url("https://api.weather.gov")
            headers {
                append("Accept", "application/geo+json")
                append("User-Agent", "WeatherApiClient/1.0")
            }
            contentType(ContentType.Application.Json)
        }
        install(ContentNegotiation) {
            json(Json { ignoreUnknownKeys = true })
        }
    }

    // Extension function to fetch weather alerts for a given state
    suspend fun HttpClient.getAlerts(state: String): List<String> {
        val alerts = this.get("/alerts/active/area/${state.uppercase()}").body<AlertsResponse>()
        return alerts.features.map { feature ->
            """
                Event: ${feature.properties.event}
                Area: ${feature.properties.areaDesc}
                Severity: ${feature.properties.severity}
                Status: ${feature.properties.status}
                Headline: ${feature.properties.headline}
            """.trimIndent()
        }
    }

    // Extension function to fetch forecast information for given latitude and longitude
    suspend fun HttpClient.getForecast(latitude: Double, longitude: Double): List<String> {
        val points = this.get("/points/$latitude,$longitude").body<PointsResponse>()
        val forecastUrl = points.properties.forecast ?: error("No forecast URL available")
        val forecast = this.get(forecastUrl).body<ForecastResponse>()
        return forecast.properties.periods.map { period ->
            """
                ${period.name}:
                Temperature: ${period.temperature}°${period.temperatureUnit}
                Wind: ${period.windSpeed} ${period.windDirection}
                ${period.shortForecast}
            """.trimIndent()
        }
    }

    @Serializable
    data class PointsResponse(val properties: PointsProperties)

    @Serializable
    data class PointsProperties(val forecast: String? = null)

    @Serializable
    data class ForecastResponse(val properties: ForecastProperties)

    @Serializable
    data class ForecastProperties(val periods: List<ForecastPeriod> = emptyList())

    @Serializable
    data class ForecastPeriod(
        val name: String? = null,
        val temperature: Int? = null,
        val temperatureUnit: String? = null,
        val windSpeed: String? = null,
        val windDirection: String? = null,
        val shortForecast: String? = null,
    )

    @Serializable
    data class AlertsResponse(val features: List<AlertFeature> = emptyList())

    @Serializable
    data class AlertFeature(val properties: AlertProperties)

    @Serializable
    data class AlertProperties(
        val event: String? = null,
        val areaDesc: String? = null,
        val severity: String? = null,
        val status: String? = null,
        val headline: String? = null,
    )
    ```

    ### 도구 실행 구현하기

    도구 실행 핸들러는 각 도구의 로직을 실제로 실행하는 역할을 합니다. 추가해 보겠습니다.

    ```kotlin
    // Register weather tools

    server.addTool(
        name = "get_alerts",
        description = "Get weather alerts for a US state. Input is a two-letter US state code (e.g. CA, NY)",
        inputSchema = ToolSchema(
            properties = buildJsonObject {
                putJsonObject("state") {
                    put("type", "string")
                    put("description", "Two-letter US state code (e.g. CA, NY)")
                }
            },
            required = listOf("state"),
        ),
    ) { request ->
        val state = request.arguments?.get("state")?.jsonPrimitive?.content
            ?: return@addTool CallToolResult(
                content = listOf(TextContent("The 'state' parameter is required.")),
                isError = true,
            )

        val alerts = httpClient.getAlerts(state)
        CallToolResult(content = alerts.map { TextContent(it) })
    }

    server.addTool(
        name = "get_forecast",
        description = "Get weather forecast for a location. Note: only US locations are supported by the NWS API.",
        inputSchema = ToolSchema(
            properties = buildJsonObject {
                putJsonObject("latitude") {
                    put("type", "number")
                    put("description", "Latitude of the location")
                }
                putJsonObject("longitude") {
                    put("type", "number")
                    put("description", "Longitude of the location")
                }
            },
            required = listOf("latitude", "longitude"),
        ),
    ) { request ->
        val latitude = request.arguments?.get("latitude")?.jsonPrimitive?.doubleOrNull
        val longitude = request.arguments?.get("longitude")?.jsonPrimitive?.doubleOrNull
        if (latitude == null || longitude == null) {
            return@addTool CallToolResult(
                content = listOf(TextContent("The 'latitude' and 'longitude' parameters are required.")),
                isError = true,
            )
        }

        val forecast = httpClient.getForecast(latitude, longitude)
        CallToolResult(content = forecast.map { TextContent(it) })
    }
    ```

    ### 서버 실행하기

    마지막으로 서버를 실행할 main 함수를 구현합니다.

    ```kotlin
    fun main() = runMcpServer()
    ```

    개발 중에는 서버를 직접 실행할 수 있습니다.

    ```bash
    ./gradlew run
    ```

    프로덕션에서 사용하려면 shadow JAR를 빌드하세요.

    ```bash
    ./gradlew build
    java -jar build/libs/weather-all.jar
    ```

    이제 기존 MCP 호스트인 Claude for Desktop에서 서버를 테스트해 보겠습니다.

    ## Claude for Desktop으로 서버 테스트하기

    먼저 Claude for Desktop이 설치되어 있는지 확인하세요. [최신 버전은 여기서 설치할 수 있습니다.](https://claude.ai/download) 이미 Claude for Desktop이 있다면 **최신 버전으로 업데이트되어 있는지 확인하세요.**

    사용하려는 MCP 서버에 맞게 Claude for Desktop을 설정해야 합니다.
    텍스트 편집기에서 `~/Library/Application Support/Claude/claude_desktop_config.json`에 있는 Claude for Desktop 앱 설정을 여세요.
    파일이 없으면 만드세요.

    예를 들어 [VS Code](https://code.visualstudio.com/)가 설치되어 있다면 다음과 같이 합니다.

    === "Linux"

        ```bash
        code ~/.config/Claude/claude_desktop_config.json
        ```

    === "macOS"

        ```bash
        code ~/Library/Application\ Support/Claude/claude_desktop_config.json
        ```

    === "Windows"

        ```powershell
        code $env:AppData\Claude\claude_desktop_config.json
        ```

    그런 다음 `mcpServers` 키에 서버를 추가합니다.
    MCP UI 요소는 서버가 하나 이상 올바르게 설정된 경우에만 Claude for Desktop에 나타납니다.

    여기서는 다음과 같이 날씨 서버 하나를 추가합니다.

    === "macOS/Linux"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "java",
              "args": [
                "-jar",
                "/ABSOLUTE/PATH/TO/PARENT/FOLDER/weather/build/libs/weather-all.jar"
              ]
            }
          }
        }
        ```

    === "Windows"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "java",
              "args": [
                "-jar",
                "C:\\PATH\\TO\\PARENT\\FOLDER\\weather\\build\\libs\\weather-all.jar"
              ]
            }
          }
        }
        ```

    이 설정은 Claude for Desktop에 다음을 알려 줍니다.

    1. "weather"라는 MCP 서버가 있습니다
    2. `java -jar /ABSOLUTE/PATH/TO/PARENT/FOLDER/weather/build/libs/weather-all.jar`를 실행해 시작합니다

    파일을 저장하고 **Claude for Desktop**을 다시 시작하세요.

=== "C#"

    날씨 서버를 만들어 보겠습니다! [여기서 만들 내용의 전체 코드는 이곳에서 볼 수 있습니다.](https://github.com/modelcontextprotocol/csharp-sdk/tree/main/samples/QuickstartWeatherServer)

    ### 사전 지식

    이 빠른 시작은 다음에 익숙하다고 가정합니다.

    - C#
    - Claude 같은 LLM
    - .NET 10 이상

    ### MCP 서버의 로깅

    MCP 서버를 구현할 때는 로깅 처리 방식에 주의하세요.

    **STDIO 기반 서버의 경우:** `Console.WriteLine()`이나 `Console.Write()`는 표준 출력(stdout)에 쓰므로 절대 사용하지 마세요. stdout에 쓰면 JSON-RPC 메시지가 손상되어 서버가 동작하지 않습니다.

    **HTTP 기반 서버의 경우:** 표준 출력 로깅은 HTTP 응답을 방해하지 않으므로 괜찮습니다.

    ### 모범 사례

    - stderr나 파일에 쓰는 로깅 라이브러리를 사용하세요.

    ### 시스템 요구 사항

    - [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) 이상이 설치되어 있어야 합니다.

    ### 환경 설정하기

    아직 설치하지 않았다면 먼저 `dotnet`을 설치합니다. `dotnet`은 [공식 Microsoft .NET 웹사이트](https://dotnet.microsoft.com/download/)에서 내려받을 수 있습니다. `dotnet` 설치를 확인하세요.

    ```bash
    dotnet --version
    ```

    이제 프로젝트를 만들고 설정합니다.

    === "macOS/Linux"

        ```bash
        # Create a new directory for our project
        mkdir weather
        cd weather
        # Initialize a new C# project
        dotnet new console
        ```

    === "Windows"

        ```powershell
        # Create a new directory for our project
        mkdir weather
        cd weather
        # Initialize a new C# project
        dotnet new console
        ```

    `dotnet new console`을 실행하면 새 C# 프로젝트가 만들어집니다.
    [Visual Studio](https://visualstudio.microsoft.com/)나 [Rider](https://www.jetbrains.com/rider/) 등 즐겨 쓰는 IDE에서 프로젝트를 열 수 있습니다.
    또는 [Visual Studio 프로젝트 마법사](https://learn.microsoft.com/en-us/visualstudio/get-started/csharp/tutorial-console?view=vs-2022)를 사용해 C# 애플리케이션을 만들 수도 있습니다.
    프로젝트를 만든 뒤 Model Context Protocol SDK와 호스팅을 위한 NuGet 패키지를 추가하세요.

    ```bash
    # Add the Model Context Protocol SDK NuGet package
    dotnet add package ModelContextProtocol
    # Add the .NET Hosting NuGet package
    dotnet add package Microsoft.Extensions.Hosting
    ```

    이제 서버를 만들어 보겠습니다.

    ## 서버 만들기

    프로젝트의 `Program.cs` 파일을 열고 내용을 다음 코드로 바꾸세요.

    ```csharp
    using Microsoft.Extensions.DependencyInjection;
    using Microsoft.Extensions.Hosting;
    using ModelContextProtocol;
    using System.Net.Http.Headers;

    var builder = Host.CreateEmptyApplicationBuilder(settings: null);

    builder.Services.AddMcpServer()
        .WithStdioServerTransport()
        .WithToolsFromAssembly();

    builder.Services.AddSingleton(_ =>
    {
        var client = new HttpClient() { BaseAddress = new Uri("https://api.weather.gov") };
        client.DefaultRequestHeaders.UserAgent.Add(new ProductInfoHeaderValue("weather-tool", "1.0"));
        return client;
    });

    var app = builder.Build();

    await app.RunAsync();
    ```

    !!! note "Note"

        `ApplicationHostBuilder`를 만들 때 `CreateDefaultBuilder` 대신 `CreateEmptyApplicationBuilder`를 사용해야 합니다. 이렇게 하면 서버가 콘솔에 추가 메시지를 쓰지 않습니다. 이는 STDIO 트랜스포트를 사용하는 서버에만 필요합니다.

    이 코드는 Model Context Protocol SDK를 사용해 표준 I/O 트랜스포트로 MCP 서버를 만드는 기본 콘솔 애플리케이션을 설정합니다.

    ### 날씨 API 헬퍼 함수

    JSON 요청 처리를 간소화하는 데 도움이 되는 `HttpClient` 확장 클래스를 만드세요.

    ```csharp
    using System.Text.Json;

    internal static class HttpClientExt
    {
        public static async Task<JsonDocument> ReadJsonDocumentAsync(this HttpClient client, string requestUri)
        {
            using var response = await client.GetAsync(requestUri);
            response.EnsureSuccessStatusCode();
            return await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
        }
    }
    ```

    다음으로, National Weather Service API를 쿼리하고 그 응답을 변환하는 도구 실행 핸들러가 담긴 클래스를 정의합니다.

    ```csharp
    using ModelContextProtocol.Server;
    using System.ComponentModel;
    using System.Globalization;
    using System.Text.Json;

    namespace QuickstartWeatherServer.Tools;

    [McpServerToolType]
    public static class WeatherTools
    {
        [McpServerTool, Description("Get weather alerts for a US state code.")]
        public static async Task<string> GetAlerts(
            HttpClient client,
            [Description("The US state code to get alerts for.")] string state)
        {
            using var jsonDocument = await client.ReadJsonDocumentAsync($"/alerts/active/area/{state.ToUpperInvariant()}");
            var jsonElement = jsonDocument.RootElement;
            var alerts = jsonElement.GetProperty("features").EnumerateArray();

            if (!alerts.Any())
            {
                return "No active alerts for this state.";
            }

            return string.Join("\n--\n", alerts.Select(alert =>
            {
                JsonElement properties = alert.GetProperty("properties");
                return $"""
                        Event: {properties.GetProperty("event").GetString()}
                        Area: {properties.GetProperty("areaDesc").GetString()}
                        Severity: {properties.GetProperty("severity").GetString()}
                        Description: {properties.GetProperty("description").GetString()}
                        Instruction: {properties.GetProperty("instruction").GetString()}
                        """;
            }));
        }

        [McpServerTool, Description("Get weather forecast for a location.")]
        public static async Task<string> GetForecast(
            HttpClient client,
            [Description("Latitude of the location.")] double latitude,
            [Description("Longitude of the location.")] double longitude)
        {
            var pointUrl = string.Create(CultureInfo.InvariantCulture, $"/points/{latitude},{longitude}");
            using var jsonDocument = await client.ReadJsonDocumentAsync(pointUrl);
            var forecastUrl = jsonDocument.RootElement.GetProperty("properties").GetProperty("forecast").GetString()
                ?? throw new Exception($"No forecast URL provided by {client.BaseAddress}points/{latitude},{longitude}");

            using var forecastDocument = await client.ReadJsonDocumentAsync(forecastUrl);
            var periods = forecastDocument.RootElement.GetProperty("properties").GetProperty("periods").EnumerateArray();

            return string.Join("\n---\n", periods.Select(period => $"""
                    {period.GetProperty("name").GetString()}
                    Temperature: {period.GetProperty("temperature").GetInt32()}°F
                    Wind: {period.GetProperty("windSpeed").GetString()} {period.GetProperty("windDirection").GetString()}
                    Forecast: {period.GetProperty("detailedForecast").GetString()}
                    """));
        }
    }
    ```

    ### 서버 실행하기

    마지막으로 다음 명령을 사용해 서버를 실행합니다.

    ```bash
    dotnet run
    ```

    그러면 서버가 시작되어 표준 입출력으로 들어오는 요청을 기다립니다.

    ## Claude for Desktop으로 서버 테스트하기

    먼저 Claude for Desktop이 설치되어 있는지 확인하세요. [최신 버전은 여기서 설치할 수 있습니다.](https://claude.ai/download) 이미 Claude for Desktop이 있다면 **최신 버전으로 업데이트되어 있는지 확인하세요.**
    사용하려는 MCP 서버에 맞게 Claude for Desktop을 설정해야 합니다. 텍스트 편집기에서 `~/Library/Application Support/Claude/claude_desktop_config.json`에 있는 Claude for Desktop 앱 설정을 여세요. 파일이 없으면 만드세요.
    예를 들어 [VS Code](https://code.visualstudio.com/)가 설치되어 있다면 다음과 같이 합니다.

    === "Linux"

        ```bash
        code ~/.config/Claude/claude_desktop_config.json
        ```

    === "macOS"

        ```bash
        code ~/Library/Application\ Support/Claude/claude_desktop_config.json
        ```

    === "Windows"

        ```powershell
        code $env:AppData\Claude\claude_desktop_config.json
        ```

    그런 다음 `mcpServers` 키에 서버를 추가합니다. MCP UI 요소는 서버가 하나 이상 올바르게 설정된 경우에만 Claude for Desktop에 나타납니다.
    여기서는 다음과 같이 날씨 서버 하나를 추가합니다.

    === "macOS/Linux"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "dotnet",
              "args": ["run", "--project", "/ABSOLUTE/PATH/TO/PROJECT", "--no-build"]
            }
          }
        }
        ```

    === "Windows"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "dotnet",
              "args": [
                "run",
                "--project",
                "C:\\ABSOLUTE\\PATH\\TO\\PROJECT",
                "--no-build"
              ]
            }
          }
        }
        ```

    이 설정은 Claude for Desktop에 다음을 알려 줍니다.

    1. "weather"라는 MCP 서버가 있습니다
    2. `dotnet run --project /ABSOLUTE/PATH/TO/PROJECT --no-build`를 실행해 시작합니다

    파일을 저장하고 **Claude for Desktop**을 다시 시작하세요.

=== "Ruby"

    날씨 서버를 만들어 보겠습니다! [여기서 만들 내용의 전체 코드는 이곳에서 볼 수 있습니다.](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/weather-server-ruby)

    ### 사전 지식

    이 빠른 시작은 다음에 익숙하다고 가정합니다.

    - Ruby
    - Claude 같은 LLM

    ### MCP 서버의 로깅

    MCP 서버를 구현할 때는 로깅 처리 방식에 주의하세요.

    **STDIO 기반 서버의 경우:** `puts`나 `print`는 기본적으로 표준 출력(stdout)에 쓰므로 절대 사용하지 마세요. stdout에 쓰면 JSON-RPC 메시지가 손상되어 서버가 동작하지 않습니다.

    **HTTP 기반 서버의 경우:** 표준 출력 로깅은 HTTP 응답을 방해하지 않으므로 괜찮습니다.

    ### 모범 사례

    - stderr나 파일에 쓰는 로깅 라이브러리를 사용하세요.

    ### 간단한 예제

    ```ruby
    # ❌ Bad (STDIO)
    puts "Processing request"

    # ✅ Good (STDIO)
    require "logger"
    logger = Logger.new($stderr)
    logger.info("Processing request")
    ```

    ### 시스템 요구 사항

    - Ruby 2.7 이상이 설치되어 있어야 합니다.

    ### 환경 설정하기

    먼저 Ruby가 설치되어 있는지 확인합니다. 다음을 실행해 확인할 수 있습니다.

    ```bash
    ruby --version
    ```

    이제 프로젝트를 만들고 설정합니다.

    === "macOS/Linux"

        ```bash
        # Create a new directory for our project
        mkdir weather
        cd weather

        # Create a Gemfile
        bundle init

        # Add the MCP SDK dependency
        bundle add mcp

        # Create our server file
        touch weather.rb
        ```

    === "Windows"

        ```powershell
        # Create a new directory for our project
        mkdir weather
        cd weather

        # Create a Gemfile
        bundle init

        # Add the MCP SDK dependency
        bundle add mcp

        # Create our server file
        new-item weather.rb
        ```

    이제 서버를 만들어 보겠습니다.

    ## 서버 만들기

    ### 패키지 임포트와 상수 설정

    `weather.rb`를 열고 맨 위에 다음 require와 상수를 추가하세요.

    ```ruby
    require "json"
    require "mcp"
    require "net/http"
    require "uri"

    NWS_API_BASE = "https://api.weather.gov"
    USER_AGENT = "weather-app/1.0"
    ```

    `mcp` gem은 서버 구현과 stdio 트랜스포트를 위한 클래스가 포함된 Ruby용 Model Context Protocol SDK를 제공합니다.

    ### 헬퍼 메서드

    다음으로, National Weather Service API의 데이터를 쿼리하고 형식을 지정하는 헬퍼 메서드를 추가합니다.

    ```ruby
    module HelperMethods
      def make_nws_request(url)
        uri = URI(url)
        request = Net::HTTP::Get.new(uri)
        request["User-Agent"] = USER_AGENT
        request["Accept"] = "application/geo+json"

        response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: true) do |http|
          http.request(request)
        end

        raise "HTTP #{response.code}: #{response.message}" unless response.is_a?(Net::HTTPSuccess)

        JSON.parse(response.body)
      end

      def format_alert(feature)
        properties = feature["properties"]

        <<~ALERT
          Event: #{properties["event"] || "Unknown"}
          Area: #{properties["areaDesc"] || "Unknown"}
          Severity: #{properties["severity"] || "Unknown"}
          Description: #{properties["description"] || "No description available"}
          Instructions: #{properties["instruction"] || "No specific instructions provided"}
        ALERT
      end
    end
    ```

    ### 도구 실행 구현하기

    이제 도구 클래스를 정의합니다. 각 도구는 `MCP::Tool`을 상속하고 도구 로직을 구현합니다.

    ```ruby
    class GetAlerts < MCP::Tool
      extend HelperMethods

      tool_name "get_alerts"
      description "Get weather alerts for a US state"
      input_schema(
        properties: {
          state: {
            type: "string",
            description: "Two-letter US state code (e.g. CA, NY)"
          }
        },
        required: ["state"]
      )

      def self.call(state:)
        url = "#{NWS_API_BASE}/alerts/active/area/#{state.upcase}"
        data = make_nws_request(url)

        if data["features"].empty?
          return MCP::Tool::Response.new([{
            type: "text",
            text: "No active alerts for this state."
          }])
        end

        alerts = data["features"].map { |feature| format_alert(feature) }
        MCP::Tool::Response.new([{
          type: "text",
          text: alerts.join("\n---\n")
        }])
      end
    end

    class GetForecast < MCP::Tool
      extend HelperMethods

      tool_name "get_forecast"
      description "Get weather forecast for a location"
      input_schema(
        properties: {
          latitude: {
            type: "number",
            description: "Latitude of the location"
          },
          longitude: {
            type: "number",
            description: "Longitude of the location"
          }
        },
        required: ["latitude", "longitude"]
      )

      def self.call(latitude:, longitude:)
        # First get the forecast grid endpoint.
        points_url = "#{NWS_API_BASE}/points/#{latitude},#{longitude}"
        points_data = make_nws_request(points_url)

        # Get the forecast URL from the points response.
        forecast_url = points_data["properties"]["forecast"]
        forecast_data = make_nws_request(forecast_url)

        # Format the periods into a readable forecast.
        periods = forecast_data["properties"]["periods"]
        forecasts = periods.first(5).map do |period|
          <<~FORECAST
            #{period["name"]}:
            Temperature: #{period["temperature"]}°#{period["temperatureUnit"]}
            Wind: #{period["windSpeed"]} #{period["windDirection"]}
            Forecast: #{period["detailedForecast"]}
          FORECAST
        end

        MCP::Tool::Response.new([{
          type: "text",
          text: forecasts.join("\n---\n")
        }])
      end
    end
    ```

    ### 서버 실행하기

    마지막으로 서버를 초기화하고 실행합니다.

    ```ruby
    server = MCP::Server.new(
      name: "weather",
      version: "1.0.0",
      tools: [GetAlerts, GetForecast]
    )

    transport = MCP::Server::Transports::StdioTransport.new(server)
    transport.open
    ```

    서버가 완성되었습니다! `bundle exec ruby weather.rb`를 실행해 MCP 서버를 시작하세요. 서버는 MCP 호스트의 메시지를 기다립니다.

    이제 기존 MCP 호스트인 Claude for Desktop에서 서버를 테스트해 보겠습니다.

    ## Claude for Desktop으로 서버 테스트하기

    먼저 Claude for Desktop이 설치되어 있는지 확인하세요. [최신 버전은 여기서 설치할 수 있습니다.](https://claude.ai/download) 이미 Claude for Desktop이 있다면 **최신 버전으로 업데이트되어 있는지 확인하세요.**

    사용하려는 MCP 서버에 맞게 Claude for Desktop을 설정해야 합니다. 텍스트 편집기에서 `~/Library/Application Support/Claude/claude_desktop_config.json`에 있는 Claude for Desktop 앱 설정을 여세요. 파일이 없으면 만드세요.

    예를 들어 [VS Code](https://code.visualstudio.com/)가 설치되어 있다면 다음과 같이 합니다.

    === "Linux"

        ```bash
        code ~/.config/Claude/claude_desktop_config.json
        ```

    === "macOS"

        ```bash
        code ~/Library/Application\ Support/Claude/claude_desktop_config.json
        ```

    === "Windows"

        ```powershell
        code $env:AppData\Claude\claude_desktop_config.json
        ```

    그런 다음 `mcpServers` 키에 서버를 추가합니다. MCP UI 요소는 서버가 하나 이상 올바르게 설정된 경우에만 Claude for Desktop에 나타납니다.

    여기서는 다음과 같이 날씨 서버 하나를 추가합니다.

    === "macOS/Linux"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "bundle",
              "args": ["exec", "ruby", "weather.rb"],
              "cwd": "/ABSOLUTE/PATH/TO/PARENT/FOLDER/weather"
            }
          }
        }
        ```

    === "Windows"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "bundle",
              "args": ["exec", "ruby", "weather.rb"],
              "cwd": "C:\\ABSOLUTE\\PATH\\TO\\PARENT\\FOLDER\\weather"
            }
          }
        }
        ```

    !!! note "Note"

        `cwd` 필드에 프로젝트 디렉터리의 절대 경로를 전달해야 합니다. 이 경로는 프로젝트 디렉터리에서 macOS/Linux의 경우 `pwd`, Windows 명령 프롬프트의 경우 `cd`를 실행해 얻을 수 있습니다. Windows에서는 JSON 경로에 이중 백슬래시(`\\`)나 슬래시(`/`)를 사용해야 합니다.

    이 설정은 Claude for Desktop에 다음을 알려 줍니다.

    1. "weather"라는 MCP 서버가 있습니다
    2. 지정한 디렉터리에서 `bundle exec ruby weather.rb`를 실행해 시작합니다

    파일을 저장하고 **Claude for Desktop**을 다시 시작하세요.

=== "Rust"

    날씨 서버를 만들어 보겠습니다! [여기서 만들 내용의 전체 코드는 이곳에서 볼 수 있습니다.](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/weather-server-rust)

    ### 사전 지식

    이 빠른 시작은 다음에 익숙하다고 가정합니다.

    - Rust 프로그래밍 언어
    - Rust의 async/await
    - Claude 같은 LLM

    ### MCP 서버의 로깅

    MCP 서버를 구현할 때는 로깅 처리 방식에 주의하세요.

    **STDIO 기반 서버의 경우:** `println!()`이나 `print!()`는 표준 출력(stdout)에 쓰므로 절대 사용하지 마세요. stdout에 쓰면 JSON-RPC 메시지가 손상되어 서버가 동작하지 않습니다.

    **HTTP 기반 서버의 경우:** 표준 출력 로깅은 HTTP 응답을 방해하지 않으므로 괜찮습니다.

    ### 모범 사례

    - Rust의 `tracing`이나 `log`처럼 stderr나 파일에 쓰는 로깅 라이브러리를 사용하세요.
    - 로깅 프레임워크가 stdout에 출력하지 않도록 설정하세요.

    ### 간단한 예제

    ```rust
    // ❌ Bad (STDIO)
    println!("Processing request");

    // ✅ Good (STDIO)
    eprintln!("Processing request"); // writes to stderr
    ```

    ### 시스템 요구 사항

    - Rust 1.88 이상이 설치되어 있어야 합니다. 이는 `rmcp` 크레이트가 선언한 최소 버전입니다.
    - Cargo(Rust를 설치하면 함께 설치됩니다).

    ### 환경 설정하기

    아직 설치하지 않았다면 먼저 Rust를 설치합니다. Rust는 [rust-lang.org](https://www.rust-lang.org/tools/install)에서 설치할 수 있습니다.

    === "macOS/Linux"

        ```bash
        curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
        ```

    === "Windows"

        ```powershell
        # Download and run rustup-init.exe from https://rustup.rs/
        ```

    Rust 설치를 확인하세요.

    ```bash
    rustc --version
    cargo --version
    ```

    이제 프로젝트를 만들고 설정합니다.

    === "macOS/Linux"

        ```bash
        # Create a new Rust project
        cargo new weather
        cd weather
        ```

    === "Windows"

        ```powershell
        # Create a new Rust project
        cargo new weather
        cd weather
        ```

    `Cargo.toml`을 업데이트해 필요한 의존성을 추가하세요.

    ```toml title="Cargo.toml"
    [package]
    name = "weather"
    version = "0.1.0"
    edition = "2024"

    [dependencies]
    rmcp = { version = "3.4", features = ["server", "macros", "transport-io"] }
    tokio = { version = "1.53", features = ["full"] }
    reqwest = { version = "0.13", features = ["json"] }
    serde = { version = "1.0", features = ["derive"] }
    serde_json = "1.0"
    anyhow = "1.0"
    ```

    이제 서버를 만들어 보겠습니다.

    ## 서버 만들기

    ### 패키지와 상수 임포트하기

    `src/main.rs`를 열고 맨 위에 다음 임포트와 상수를 추가하세요.

    ```rust
    use anyhow::Result;
    use rmcp::{
        ErrorData, ServerHandler, ServiceExt,
        handler::server::{router::tool::ToolRouter, tool::schema_for_output, wrapper::Parameters},
        model::*,
        schemars::{self, JsonSchema},
        tool, tool_handler, tool_router,
        transport::stdio,
    };
    use serde::Deserialize;
    use serde::de::DeserializeOwned;
    use serde::Serialize;

    const NWS_API_BASE: &str = "https://api.weather.gov";
    const USER_AGENT: &str = "weather-app/1.0";
    ```

    `rmcp` 크레이트는 서버 구현, 절차적 매크로, stdio 트랜스포트 기능이 포함된 Rust용 Model Context Protocol SDK를 제공합니다. `Parameters`는 클라이언트가 도구에 보내는 인수를 풀어 주고, `schema_for_output`은 도구가 결과에 대해 알리는 JSON Schema를 만들며, `stdio`는 표준 입출력 트랜스포트입니다.

    ### 데이터 구조

    다음으로, National Weather Service API의 응답을 역직렬화하기 위한 데이터 구조를 정의합니다.

    ```rust
    #[derive(Debug, Deserialize)]
    struct AlertsResponse {
        features: Vec<AlertFeature>,
    }

    #[derive(Debug, Deserialize)]
    struct AlertFeature {
        properties: AlertProperties,
    }

    #[derive(Debug, Deserialize)]
    struct AlertProperties {
        event: Option<String>,
        #[serde(rename = "areaDesc")]
        area_desc: Option<String>,
        severity: Option<String>,
        description: Option<String>,
        instruction: Option<String>,
    }

    #[derive(Debug, Deserialize)]
    struct PointsResponse {
        properties: PointsProperties,
    }

    #[derive(Debug, Deserialize)]
    struct PointsProperties {
        forecast: String,
    }

    #[derive(Debug, Deserialize)]
    struct ForecastResponse {
        properties: ForecastProperties,
    }

    #[derive(Debug, Deserialize)]
    struct ForecastProperties {
        periods: Vec<ForecastPeriod>,
    }

    #[derive(Debug, Deserialize)]
    struct ForecastPeriod {
        name: String,
        temperature: i32,
        #[serde(rename = "temperatureUnit")]
        temperature_unit: String,
        #[serde(rename = "windSpeed")]
        wind_speed: String,
        #[serde(rename = "windDirection")]
        wind_direction: String,
        #[serde(rename = "detailedForecast")]
        detailed_forecast: String,
    }
    ```

    각 도구는 텍스트와 함께 구조화된 콘텐츠도 반환합니다. 이를 설명하는 타입을 정의하세요. `JsonSchema`를 파생(derive)하면 서버가 그 형태를 도구의 출력 스키마로 알릴 수 있으며, 문서 주석은 그 스키마의 프로퍼티 설명이 됩니다.

    ```rust
    /// One element of `get_alerts`' structured content. Declaring `Vec<Alert>` as
    /// the output schema makes `structuredContent` a top-level JSON array rather
    /// than an object wrapping one, which revision 2026-07-28 is the first to allow.
    #[derive(Debug, Serialize, JsonSchema)]
    pub struct Alert {
        /// The kind of weather event.
        event: String,
        /// The area the alert covers.
        area: String,
        /// How severe the event is.
        severity: String,
        /// What is happening.
        description: String,
        /// What people in the area should do.
        instructions: String,
    }

    /// `get_forecast`' structured content: the object case.
    #[derive(Debug, Serialize, JsonSchema)]
    pub struct Forecast {
        /// Latitude the forecast is for.
        latitude: f32,
        /// Longitude the forecast is for.
        longitude: f32,
        /// The forecast periods, soonest first.
        periods: Vec<Period>,
    }

    #[derive(Debug, Serialize, JsonSchema)]
    pub struct Period {
        name: String,
        temperature: i32,
        temperature_unit: String,
        wind_speed: String,
        wind_direction: String,
        detailed_forecast: String,
    }
    ```

    ### 헬퍼 함수

    API 요청을 보내고, 텍스트 형식을 지정하고, 텍스트와 구조화된 콘텐츠를 모두 담은 도구 결과를 만드는 헬퍼 함수를 추가하세요.

    ```rust
    async fn make_nws_request<T: DeserializeOwned>(url: &str) -> Result<T> {
        let client = reqwest::Client::new();
        let rsp = client
            .get(url)
            .header(reqwest::header::USER_AGENT, USER_AGENT)
            .header(reqwest::header::ACCEPT, "application/geo+json")
            .send()
            .await?
            .error_for_status()?;
        Ok(rsp.json::<T>().await?)
    }

    fn format_alert(alert: &Alert) -> String {
        format!(
            "Event: {}\nArea: {}\nSeverity: {}\nDescription: {}\nInstructions: {}",
            alert.event, alert.area, alert.severity, alert.description, alert.instructions
        )
    }

    fn format_period(period: &Period) -> String {
        format!(
            "{}:\nTemperature: {}°{}\nWind: {} {}\nForecast: {}",
            period.name,
            period.temperature,
            period.temperature_unit,
            period.wind_speed,
            period.wind_direction,
            period.detailed_forecast
        )
    }

    /// Build a result carrying both channels.
    fn dual_channel_result(
        text: String,
        structured: impl Serialize,
    ) -> Result<CallToolResult, ErrorData> {
        let value = serde_json::to_value(structured).map_err(|e| {
            ErrorData::internal_error(format!("failed to serialize structured content: {e}"), None)
        })?;
        let mut result = CallToolResult::success(vec![ContentBlock::text(text)]);
        result.structured_content = Some(value);
        Ok(result)
    }
    ```

    `dual_channel_result`는 `content`에 사람이 읽을 수 있는 텍스트를, `structured_content`에 도구의 출력 스키마와 일치하는 JSON을 담은 `CallToolResult`를 만듭니다.

    ### 날씨 서버와 도구 구현하기

    이제 MCP 클라이언트가 보낼 요청 타입을 정의합니다.

    ```rust
    #[derive(serde::Deserialize, JsonSchema)]
    pub struct MCPForecastRequest {
        /// Latitude of the location.
        latitude: f32,
        /// Longitude of the location.
        longitude: f32,
    }

    #[derive(serde::Deserialize, JsonSchema)]
    pub struct MCPAlertRequest {
        /// Two-letter US state code (e.g. CA, NY).
        state: String,
    }
    ```

    이제 도구 핸들러가 있는 메인 Weather 서버 구조체를 구현합니다.

    ```rust
    #[derive(Clone)]
    pub struct Weather {
        tool_router: ToolRouter<Weather>,
    }

    #[tool_router(router = tool_router)]
    impl Weather {
        fn new() -> Self {
            Self {
                tool_router: Self::tool_router(),
            }
        }

        #[tool(
            description = "Get weather alerts for a US state.",
            output_schema = schema_for_output::<Vec<Alert>>()
        )]
        async fn get_alerts(
            &self,
            Parameters(MCPAlertRequest { state }): Parameters<MCPAlertRequest>,
        ) -> Result<CallToolResult, ErrorData> {
            let state = state.to_uppercase();
            let url = format!("{NWS_API_BASE}/alerts/active/area/{state}");

            let Ok(data) = make_nws_request::<AlertsResponse>(&url).await else {
                return Ok(CallToolResult::error(vec![ContentBlock::text(format!(
                    "Unable to fetch alerts for {state}."
                ))]));
            };

            // An empty result is an empty array, not an error.
            let alerts: Vec<Alert> = data
                .features
                .into_iter()
                .map(|feature| {
                    let props = feature.properties;
                    Alert {
                        event: props.event.unwrap_or_else(|| "Unknown".into()),
                        area: props.area_desc.unwrap_or_else(|| "Unknown".into()),
                        severity: props.severity.unwrap_or_else(|| "Unknown".into()),
                        description: props
                            .description
                            .unwrap_or_else(|| "No description available".into()),
                        instructions: props
                            .instruction
                            .unwrap_or_else(|| "No specific instructions provided".into()),
                    }
                })
                .collect();

            let text = if alerts.is_empty() {
                "No active alerts for this state.".to_string()
            } else {
                alerts
                    .iter()
                    .map(format_alert)
                    .collect::<Vec<_>>()
                    .join("\n---\n")
            };

            dual_channel_result(text, &alerts)
        }

        #[tool(
            description = "Get weather forecast for a location.",
            output_schema = schema_for_output::<Forecast>()
        )]
        async fn get_forecast(
            &self,
            Parameters(MCPForecastRequest {
                latitude,
                longitude,
            }): Parameters<MCPForecastRequest>,
        ) -> Result<CallToolResult, ErrorData> {
            let points_url = format!("{NWS_API_BASE}/points/{latitude},{longitude}");
            let Ok(points_data) = make_nws_request::<PointsResponse>(&points_url).await else {
                return Ok(CallToolResult::error(vec![ContentBlock::text(
                    "Unable to fetch forecast data for this location.",
                )]));
            };

            let forecast_url = points_data.properties.forecast;
            let Ok(forecast_data) = make_nws_request::<ForecastResponse>(&forecast_url).await else {
                return Ok(CallToolResult::error(vec![ContentBlock::text(
                    "Unable to fetch detailed forecast.",
                )]));
            };

            let forecast = Forecast {
                latitude,
                longitude,
                periods: forecast_data
                    .properties
                    .periods
                    .into_iter()
                    .take(5) // Next 5 periods only
                    .map(|p| Period {
                        name: p.name,
                        temperature: p.temperature,
                        temperature_unit: p.temperature_unit,
                        wind_speed: p.wind_speed,
                        wind_direction: p.wind_direction,
                        detailed_forecast: p.detailed_forecast,
                    })
                    .collect(),
            };

            let text = forecast
                .periods
                .iter()
                .map(format_period)
                .collect::<Vec<_>>()
                .join("\n---\n");

            dual_channel_result(text, &forecast)
        }
    }
    ```

    `#[tool_router]` 매크로는 라우팅 로직을 자동으로 생성하고, `#[tool]` 어트리뷰트는 메서드를 MCP 도구로 표시합니다. 각 도구는 `output_schema`를 선언하고 `Result<CallToolResult, ErrorData>`를 반환합니다. 날씨 서비스에 대한 요청이 실패하면 `CallToolResult::error`로 보고되며, 클라이언트는 이를 도구 실패로 받습니다.

    ### ServerHandler 구현하기

    서버의 이름, 버전, 지원 기능을 선언하기 위해 `ServerHandler` 트레이트를 구현하세요.

    ```rust
    #[tool_handler(router = self.tool_router)]
    impl ServerHandler for Weather {
        fn get_info(&self) -> ServerConfig {
            let mut info = ServerConfig::default();
            // Without this the server reports rmcp's own crate name and version
            // rather than its own.
            info.server_info = Implementation::new("weather", "1.0.0");
            info.capabilities = ServerCapabilities::builder().enable_tools().build();
            info
        }
    }
    ```

    `get_info`는 `ServerConfig`를 반환합니다. `server_info`를 설정하면 서버가 `rmcp` 크레이트의 이름과 버전 대신 자신의 이름과 버전을 보고합니다.

    ### 서버 실행하기

    마지막으로 stdio 트랜스포트로 서버를 실행할 main 함수를 구현합니다.

    ```rust
    #[tokio::main]
    async fn main() -> Result<()> {
        let service = Weather::new().serve(stdio()).await?;
        service.waiting().await?;
        Ok(())
    }
    ```

    다음 명령으로 서버를 빌드하세요.

    ```bash
    cargo build --release
    ```

    컴파일된 바이너리는 `target/release/weather`에 생성됩니다.

    이제 기존 MCP 호스트인 Claude for Desktop에서 서버를 테스트해 보겠습니다.

    ## Claude for Desktop으로 서버 테스트하기

    먼저 Claude for Desktop이 설치되어 있는지 확인하세요. [최신 버전은 여기서 설치할 수 있습니다.](https://claude.ai/download) 이미 Claude for Desktop이 있다면 **최신 버전으로 업데이트되어 있는지 확인하세요.**

    사용하려는 MCP 서버에 맞게 Claude for Desktop을 설정해야 합니다. 텍스트 편집기에서 `~/Library/Application Support/Claude/claude_desktop_config.json`에 있는 Claude for Desktop 앱 설정을 여세요. 파일이 없으면 만드세요.

    예를 들어 [VS Code](https://code.visualstudio.com/)가 설치되어 있다면 다음과 같이 합니다.

    === "Linux"

        ```bash
        code ~/.config/Claude/claude_desktop_config.json
        ```

    === "macOS"

        ```bash
        code ~/Library/Application\ Support/Claude/claude_desktop_config.json
        ```

    === "Windows"

        ```powershell
        code $env:AppData\Claude\claude_desktop_config.json
        ```

    그런 다음 `mcpServers` 키에 서버를 추가합니다. MCP UI 요소는 서버가 하나 이상 올바르게 설정된 경우에만 Claude for Desktop에 나타납니다.

    여기서는 다음과 같이 날씨 서버 하나를 추가합니다.

    === "macOS/Linux"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "/ABSOLUTE/PATH/TO/PARENT/FOLDER/weather/target/release/weather"
            }
          }
        }
        ```

    === "Windows"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "C:\\ABSOLUTE\\PATH\\TO\\PARENT\\FOLDER\\weather\\target\\release\\weather.exe"
            }
          }
        }
        ```

    !!! note "Note"

        컴파일된 바이너리의 절대 경로를 전달해야 합니다. 이 경로는 프로젝트 디렉터리에서 macOS/Linux의 경우 `pwd`, Windows 명령 프롬프트의 경우 `cd`를 실행해 얻을 수 있습니다. Windows에서는 JSON 경로에 이중 백슬래시(`\\`)나 슬래시(`/`)를 사용하고, `.exe` 확장자를 추가해야 합니다.

    이 설정은 Claude for Desktop에 다음을 알려 줍니다.

    1. "weather"라는 MCP 서버가 있습니다
    2. 지정한 경로의 컴파일된 바이너리를 실행해 시작합니다

    파일을 저장하고 **Claude for Desktop**을 다시 시작하세요.

=== "Go"

    날씨 서버를 만들어 보겠습니다! [여기서 만들 내용의 전체 코드는 이곳에서 볼 수 있습니다.](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/weather-server-go)

    ### 사전 지식

    이 빠른 시작은 다음에 익숙하다고 가정합니다.

    - Go
    - Claude 같은 LLM

    ### MCP 서버의 로깅

    MCP 서버를 구현할 때는 로깅 처리 방식에 주의하세요.

    **STDIO 기반 서버의 경우:** `fmt.Println()`이나 `fmt.Printf()`는 표준 출력(stdout)에 쓰므로 절대 사용하지 마세요. stdout에 쓰면 JSON-RPC 메시지가 손상되어 서버가 동작하지 않습니다.

    **HTTP 기반 서버의 경우:** 표준 출력 로깅은 HTTP 응답을 방해하지 않으므로 괜찮습니다.

    ### 모범 사례

    - `log.Println()`(기본적으로 stderr에 씁니다)이나, stderr 또는 파일에 쓰는 로깅 라이브러리를 사용하세요.
    - stderr에 명시적으로 쓰려면 `fmt.Fprintf(os.Stderr, ...)`를 사용하세요.

    ### 간단한 예제

    ```go
    // ❌ Bad (STDIO)
    fmt.Println("Processing request")

    // ✅ Good (STDIO)
    log.Println("Processing request") // defaults to stderr

    // ✅ Good (STDIO)
    fmt.Fprintln(os.Stderr, "Processing request")
    ```

    ### 시스템 요구 사항

    - Go 1.25 이상이 설치되어 있어야 합니다.

    ### 환경 설정하기

    아직 설치하지 않았다면 먼저 Go를 설치합니다. Go는 [go.dev](https://go.dev/dl/)에서 내려받아 설치할 수 있습니다.

    Go 설치를 확인하세요.

    ```bash
    go version
    ```

    이제 프로젝트를 만들고 설정합니다.

    === "macOS/Linux"

        ```bash
        # Create a new directory for our project
        mkdir weather
        cd weather

        # Initialize Go module
        go mod init weather

        # Install dependencies
        go get github.com/modelcontextprotocol/go-sdk/mcp

        # Create our server file
        touch main.go
        ```

    === "Windows"

        ```powershell
        # Create a new directory for our project
        md weather
        cd weather

        # Initialize Go module
        go mod init weather

        # Install dependencies
        go get github.com/modelcontextprotocol/go-sdk/mcp

        # Create our server file
        new-item main.go
        ```

    이제 서버를 만들어 보겠습니다.

    ## 서버 만들기

    ### 패키지와 상수 임포트하기

    `main.go`의 맨 위에 다음을 추가하세요.

    ```go
    package main

    import (
    	"cmp"
    	"context"
    	"encoding/json"
    	"fmt"
    	"io"
    	"log"
    	"net/http"
    	"strings"

    	"github.com/modelcontextprotocol/go-sdk/mcp"
    )

    const (
    	NWSAPIBase = "https://api.weather.gov"
    	UserAgent  = "weather-app/1.0"
    )
    ```

    ### 데이터 구조

    다음으로, 도구가 사용할 데이터 구조를 정의합니다.

    ```go
    type PointsResponse struct {
    	Properties struct {
    		Forecast string `json:"forecast"`
    	} `json:"properties"`
    }

    type ForecastResponse struct {
    	Properties struct {
    		Periods []ForecastPeriod `json:"periods"`
    	} `json:"properties"`
    }

    type ForecastPeriod struct {
    	Name             string `json:"name"`
    	Temperature      int    `json:"temperature"`
    	TemperatureUnit  string `json:"temperatureUnit"`
    	WindSpeed        string `json:"windSpeed"`
    	WindDirection    string `json:"windDirection"`
    	DetailedForecast string `json:"detailedForecast"`
    }

    type AlertsResponse struct {
    	Features []AlertFeature `json:"features"`
    }

    type AlertFeature struct {
    	Properties AlertProperties `json:"properties"`
    }

    type AlertProperties struct {
    	Event       string `json:"event"`
    	AreaDesc    string `json:"areaDesc"`
    	Severity    string `json:"severity"`
    	Description string `json:"description"`
    	Instruction string `json:"instruction"`
    }

    type ForecastInput struct {
    	Latitude  float64 `json:"latitude" jsonschema:"Latitude of the location"`
    	Longitude float64 `json:"longitude" jsonschema:"Longitude of the location"`
    }

    type AlertsInput struct {
    	State string `json:"state" jsonschema:"Two-letter US state code (e.g. CA, NY)"`
    }
    ```

    ### 헬퍼 함수

    다음으로, National Weather Service API의 데이터를 쿼리하고 형식을 지정하는 헬퍼 함수를 추가합니다.

    ```go
    func makeNWSRequest[T any](ctx context.Context, url string) (*T, error) {
    	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
    	if err != nil {
    		return nil, fmt.Errorf("failed to create request: %w", err)
    	}

    	req.Header.Set("User-Agent", UserAgent)
    	req.Header.Set("Accept", "application/geo+json")

    	client := http.DefaultClient
    	resp, err := client.Do(req)
    	if err != nil {
    		return nil, fmt.Errorf("failed to make request to %s: %w", url, err)
    	}
    	defer resp.Body.Close()

    	if resp.StatusCode != http.StatusOK {
    		body, _ := io.ReadAll(resp.Body)
    		return nil, fmt.Errorf("HTTP error %d: %s", resp.StatusCode, string(body))
    	}

    	var result T
    	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
    		return nil, fmt.Errorf("failed to decode response: %w", err)
    	}

    	return &result, nil
    }

    func formatAlert(alert AlertFeature) string {
    	props := alert.Properties
    	event := cmp.Or(props.Event, "Unknown")
    	areaDesc := cmp.Or(props.AreaDesc, "Unknown")
    	severity := cmp.Or(props.Severity, "Unknown")
    	description := cmp.Or(props.Description, "No description available")
    	instruction := cmp.Or(props.Instruction, "No specific instructions provided")

    	return fmt.Sprintf(`
    Event: %s
    Area: %s
    Severity: %s
    Description: %s
    Instructions: %s
    `, event, areaDesc, severity, description, instruction)
    }

    func formatPeriod(period ForecastPeriod) string {
    	return fmt.Sprintf(`
    %s:
    Temperature: %d°%s
    Wind: %s %s
    Forecast: %s
    `, period.Name, period.Temperature, period.TemperatureUnit,
    		period.WindSpeed, period.WindDirection, period.DetailedForecast)
    }
    ```

    ### 도구 실행 구현하기

    도구 실행 핸들러는 각 도구의 로직을 실제로 실행하는 역할을 합니다. 추가해 보겠습니다.

    ```go
    func getForecast(ctx context.Context, req *mcp.CallToolRequest, input ForecastInput) (
    	*mcp.CallToolResult, any, error,
    ) {
    	// Get points data
    	pointsURL := fmt.Sprintf("%s/points/%f,%f", NWSAPIBase, input.Latitude, input.Longitude)
    	pointsData, err := makeNWSRequest[PointsResponse](ctx, pointsURL)
    	if err != nil {
    		return &mcp.CallToolResult{
    			Content: []mcp.Content{
    				&mcp.TextContent{Text: "Unable to fetch forecast data for this location."},
    			},
    			IsError: true,
    		}, nil, nil
    	}

    	// Get forecast data
    	forecastURL := pointsData.Properties.Forecast
    	if forecastURL == "" {
    		return &mcp.CallToolResult{
    			Content: []mcp.Content{
    				&mcp.TextContent{Text: "Unable to fetch forecast URL."},
    			},
    			IsError: true,
    		}, nil, nil
    	}

    	forecastData, err := makeNWSRequest[ForecastResponse](ctx, forecastURL)
    	if err != nil {
    		return &mcp.CallToolResult{
    			Content: []mcp.Content{
    				&mcp.TextContent{Text: "Unable to fetch detailed forecast."},
    			},
    			IsError: true,
    		}, nil, nil
    	}

    	// Format the periods
    	periods := forecastData.Properties.Periods
    	if len(periods) == 0 {
    		return &mcp.CallToolResult{
    			Content: []mcp.Content{
    				&mcp.TextContent{Text: "No forecast periods available."},
    			},
    			IsError: true,
    		}, nil, nil
    	}

    	// Show next 5 periods
    	var forecasts []string
    	for i := range min(5, len(periods)) {
    		forecasts = append(forecasts, formatPeriod(periods[i]))
    	}

    	result := strings.Join(forecasts, "\n---\n")

    	return &mcp.CallToolResult{
    		Content: []mcp.Content{
    			&mcp.TextContent{Text: result},
    		},
    	}, nil, nil
    }

    func getAlerts(ctx context.Context, req *mcp.CallToolRequest, input AlertsInput) (
    	*mcp.CallToolResult, any, error,
    ) {
    	// Build alerts URL
    	stateCode := strings.ToUpper(input.State)
    	alertsURL := fmt.Sprintf("%s/alerts/active/area/%s", NWSAPIBase, stateCode)

    	alertsData, err := makeNWSRequest[AlertsResponse](ctx, alertsURL)
    	if err != nil {
    		return &mcp.CallToolResult{
    			Content: []mcp.Content{
    				&mcp.TextContent{Text: "Unable to fetch alerts."},
    			},
    			IsError: true,
    		}, nil, nil
    	}

    	// Check if there are any alerts
    	if len(alertsData.Features) == 0 {
    		return &mcp.CallToolResult{
    			Content: []mcp.Content{
    				&mcp.TextContent{Text: "No active alerts for this state."},
    			},
    		}, nil, nil
    	}

    	// Format alerts
    	var alerts []string
    	for _, feature := range alertsData.Features {
    		alerts = append(alerts, formatAlert(feature))
    	}

    	result := strings.Join(alerts, "\n---\n")

    	return &mcp.CallToolResult{
    		Content: []mcp.Content{
    			&mcp.TextContent{Text: result},
    		},
    	}, nil, nil
    }
    ```

    ### 서버 실행하기

    마지막으로 서버를 실행할 main 함수를 구현합니다.

    ```go
    func main() {
    	// Create MCP server
    	server := mcp.NewServer(&mcp.Implementation{
    		Name:    "weather",
    		Version: "1.0.0",
    	}, nil)

    	// Add get_forecast tool
    	mcp.AddTool(server, &mcp.Tool{
    		Name:        "get_forecast",
    		Description: "Get weather forecast for a location",
    	}, getForecast)

    	// Add get_alerts tool
    	mcp.AddTool(server, &mcp.Tool{
    		Name:        "get_alerts",
    		Description: "Get weather alerts for a US state",
    	}, getAlerts)

    	// Run server on stdio transport
    	if err := server.Run(context.Background(), &mcp.StdioTransport{}); err != nil {
    		log.Fatal(err)
    	}
    }
    ```

    다음 명령으로 서버를 빌드하세요.

    ```bash
    go build -o weather .
    ```

    컴파일된 바이너리는 `./weather`에 생성됩니다.

    이제 기존 MCP 호스트인 Claude for Desktop에서 서버를 테스트해 보겠습니다.

    ## Claude for Desktop으로 서버 테스트하기

    먼저 Claude for Desktop이 설치되어 있는지 확인하세요. [최신 버전은 여기서 설치할 수 있습니다.](https://claude.ai/download) 이미 Claude for Desktop이 있다면 **최신 버전으로 업데이트되어 있는지 확인하세요.**

    사용하려는 MCP 서버에 맞게 Claude for Desktop을 설정해야 합니다. 텍스트 편집기에서 `~/Library/Application Support/Claude/claude_desktop_config.json`에 있는 Claude for Desktop 앱 설정을 여세요. 파일이 없으면 만드세요.

    예를 들어 [VS Code](https://code.visualstudio.com/)가 설치되어 있다면 다음과 같이 합니다.

    === "Linux"

        ```bash
        code ~/.config/Claude/claude_desktop_config.json
        ```

    === "macOS"

        ```bash
        code ~/Library/Application\ Support/Claude/claude_desktop_config.json
        ```

    === "Windows"

        ```powershell
        code $env:AppData\Claude\claude_desktop_config.json
        ```

    그런 다음 `mcpServers` 키에 서버를 추가합니다. MCP UI 요소는 서버가 하나 이상 올바르게 설정된 경우에만 Claude for Desktop에 나타납니다.

    여기서는 다음과 같이 날씨 서버 하나를 추가합니다.

    === "macOS/Linux"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "/ABSOLUTE/PATH/TO/PARENT/FOLDER/weather/weather"
            }
          }
        }
        ```

    === "Windows"

        ```json
        {
          "mcpServers": {
            "weather": {
              "command": "C:\\ABSOLUTE\\PATH\\TO\\PARENT\\FOLDER\\weather\\weather.exe"
            }
          }
        }
        ```

    !!! note "Note"

        컴파일된 바이너리의 절대 경로를 전달해야 합니다. 이 경로는 프로젝트 디렉터리에서 macOS/Linux의 경우 `pwd`, Windows 명령 프롬프트의 경우 `cd`를 실행해 얻을 수 있습니다. Windows에서는 JSON 경로에 이중 백슬래시(`\\`)나 슬래시(`/`)를 사용하고, `.exe` 확장자를 추가해야 합니다.

    이 설정은 Claude for Desktop에 다음을 알려 줍니다.

    1. "weather"라는 MCP 서버가 있습니다
    2. 지정한 경로의 컴파일된 바이너리를 실행해 시작합니다

    파일을 저장하고 **Claude for Desktop**을 다시 시작하세요.

### 명령으로 테스트하기

Claude for Desktop이 `weather` 서버에서 노출한 두 도구를 인식하는지 확인해 보겠습니다. "Add files, connectors, and more /" ![](../../../../../mcp/images/claude-add-files-connectors-and-more.png){ style="display:inline;margin:0;height:1.3em;width:auto" } 아이콘을 찾으면 됩니다.

![](../../../../../mcp/images/visual-indicator-mcp-tools.png)

더하기 아이콘을 클릭한 뒤 "Connectors" 메뉴 위로 마우스를 옮기세요. 날씨 서버가 목록에 보여야 합니다.

![](../../../../../mcp/images/available-mcp-tools.png.webp)

Claude for Desktop이 서버를 인식하지 못하면 [문제 해결](#troubleshooting) 절에서 디버깅 팁을 확인하세요.

서버가 "Connectors" 메뉴에 나타났다면, 이제 Claude for Desktop에서 다음 명령을 실행해 서버를 테스트할 수 있습니다.

- What's the weather in Sacramento?
- What are the active weather alerts in Texas?

![](../../../../../mcp/images/current-weather.png.webp)

![](../../../../../mcp/images/weather-alerts.png.webp)

!!! note "Note"

    미국 National Weather Service를 사용하므로 쿼리는 미국 지역에 대해서만 동작합니다.

## 내부에서 일어나는 일

질문을 하면 다음과 같은 일이 일어납니다.

1. 클라이언트가 질문을 Claude에 보냅니다
2. Claude가 사용 가능한 도구를 분석하고 어떤 도구를 사용할지 결정합니다
3. 클라이언트가 MCP 서버를 통해 선택된 도구를 실행합니다
4. 결과가 Claude로 다시 전송됩니다
5. Claude가 자연어 응답을 작성합니다
6. 응답이 표시됩니다!

## 문제 해결

??? note "Claude for Desktop 통합 문제"

    **Claude for Desktop에서 로그 가져오기**

    MCP와 관련된 Claude.app 로그는 `~/Library/Logs/Claude`(macOS) 또는 `~/.config/Claude/logs/`(Linux)의 로그 파일에 기록됩니다.

    - `mcp.log`에는 MCP 연결과 연결 실패에 대한 일반 로그가 들어 있습니다.
    - 이름이 `mcp-server-SERVERNAME.log`인 파일에는 해당 이름의 서버가 stderr로 출력한 내용이 들어 있습니다. stdio 서버는 모든 로깅에 stderr를 사용할 수 있으므로, 이 파일에는 오류만 있는 것이 아닙니다.

    다음 명령을 실행하면 최근 로그를 나열하고 새로 추가되는 로그를 계속 볼 수 있습니다.

    === "macOS"

        ```bash
        # Check Claude's logs for errors
        tail -n 20 -f ~/Library/Logs/Claude/mcp*.log
        ```

    === "Linux"

        ```bash
        # Check Claude's logs for errors
        tail -n 20 -f ~/.config/Claude/logs/mcp*.log
        ```

    **Claude에 서버가 나타나지 않음**

    1. `claude_desktop_config.json` 파일의 문법을 확인합니다
    2. 프로젝트 경로가 상대 경로가 아닌 절대 경로인지 확인합니다
    3. Claude for Desktop을 완전히 다시 시작합니다

    !!! warning "Warning"

        Claude for Desktop을 제대로 다시 시작하려면 애플리케이션을 완전히 종료해야 합니다.

        - **Windows**: 시스템 트레이의 Claude 아이콘("숨겨진 아이콘" 메뉴에 숨어 있을 수 있습니다)을 마우스 오른쪽 버튼으로 클릭하고 "Quit" 또는 "Exit"를 선택합니다.
        - **macOS**: Cmd+Q를 누르거나 메뉴 막대에서 "Quit Claude"를 선택합니다.
        - **Linux**: 시스템 트레이의 Claude 아이콘을 마우스 오른쪽 버튼으로 클릭하고 "Quit"를 선택하거나, 터미널에서 `pkill -f claude-desktop`을 실행합니다.

        창을 닫기만 하면 애플리케이션이 완전히 종료되지 않으므로, MCP 서버 설정 변경이 적용되지 않습니다.

    **도구 호출이 아무 표시 없이 실패함**

    Claude가 도구를 사용하려고 하지만 실패하는 경우:

    1. Claude의 로그에서 오류를 확인합니다
    2. 서버가 오류 없이 빌드되고 실행되는지 확인합니다
    3. Claude for Desktop을 다시 시작해 봅니다

    **아무것도 효과가 없을 때 할 일**

    더 나은 디버깅 도구와 자세한 안내는 [디버깅 가이드](../tools/debugging.md)를 참고하세요.

??? note "날씨 API 문제"

    **오류: Failed to retrieve grid point data**

    보통 다음 중 하나를 의미합니다.

    1. 좌표가 미국 밖에 있습니다
    2. NWS API에 문제가 있습니다
    3. 요청 속도 제한에 걸렸습니다

    해결 방법:

    - 미국 좌표를 사용하고 있는지 확인합니다
    - 요청 사이에 짧은 지연을 추가합니다
    - NWS API 상태 페이지를 확인합니다

    **오류: No active alerts for [STATE]**

    이것은 오류가 아닙니다. 해당 주에 현재 기상 경보가 없다는 뜻일 뿐입니다. 다른 주로 시도하거나 악천후일 때 확인해 보세요.

!!! note "Note"

    더 고급 문제 해결 방법은 [MCP 디버깅](../tools/debugging.md) 가이드를 확인하세요

## 다음 단계

- **[클라이언트 만들기](build-client.md)**: 서버에 연결할 수 있는 MCP 클라이언트를 직접 만드는 방법을 알아봅니다
- **[예제 서버](../../../examples.md)**: 공식 MCP 서버와 구현 모음을 확인합니다
- **[디버깅 가이드](../tools/debugging.md)**: MCP 서버와 통합을 효과적으로 디버깅하는 방법을 알아봅니다
- **[에이전트 스킬로 만들기](build-with-agent-skills.md)**: 에이전트 스킬을 사용해 AI 코딩 어시스턴트가 서버를 설계하도록 안내합니다
