<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/mastra | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Mastra

에이전트, 워크플로, 메모리를 위한 TypeScript 프레임워크인 Mastra로 만든 앱의 에이전트 실행, 도구 호출, 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| TypeScript | 에이전트, LLM, 도구 스팬 | [`@mastra/arize`](https://mastra.ai/docs/observability/tracing/exporters/arize) 익스포터 |

=== "TypeScript"

    1. **설치**

        ```bash
        npm install @ai-sdk/openai @mastra/arize @mastra/core @mastra/observability zod
        ```

    2. **Phoenix에 연결**

        이것을 `observability.ts`로 저장하세요. `ArizeExporter`는 Mastra의 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보내며, Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 함께 사용합니다. `PHOENIX_PROJECT_NAME`은 프로젝트를 설정합니다(기본값 `mastra-service`).

        !!! warning

            `/v1/traces` 경로가 중요합니다. Phoenix 자체 SDK와 달리 `ArizeExporter`는 OTLP 경로를 스스로 추가하지 않습니다. `http://localhost:6006` 같은 서버 URL만 제공하면 모든 스팬이 잘못된 경로로 갑니다. 그러면 Mastra의 배치 익스포터가 전송 오류를 숨기고 트레이스가 나타나지 않습니다. 아래 코드는 변수가 `/v1/traces`로 끝나지 않으면 이를 추가합니다.

            `PHOENIX_COLLECTOR_ENDPOINT`를 전체 URL로 설정했고 Python 서비스가 같은 변수를 읽는다면, `arize-phoenix-otel`의 `register()`에 `protocol="http/protobuf"`를 전달하세요. [프로토콜 선택](../../sdk-api-reference/python/arize-phoenix-otel.md#protocol-selection)을 참고하세요.

        ```typescript title="observability.ts"
        import { ArizeExporter } from "@mastra/arize";
        import { Observability } from "@mastra/observability";

        const collectorEndpoint = (
          process.env.PHOENIX_COLLECTOR_ENDPOINT ?? "http://localhost:6006"
        ).replace(/\/+$/, "");
        // ArizeExporter posts to the URL as given and does not add the OTLP path.
        const tracesUrl = collectorEndpoint.endsWith("/v1/traces")
          ? collectorEndpoint
          : `${collectorEndpoint}/v1/traces`;
        const projectName = process.env.PHOENIX_PROJECT_NAME ?? "mastra-service";

        export const observability = new Observability({
          configs: {
            default: {
              serviceName: projectName,
              exporters: [
                new ArizeExporter({
                  endpoint: tracesUrl,
                  apiKey: process.env.PHOENIX_API_KEY,
                  projectName,
                }),
              ],
            },
          },
        });
        ```

    3. **앱 실행**

        관측 가능성 구성을 `Mastra` 인스턴스에 전달한 다음 평소처럼 Mastra를 사용하세요. 이 에이전트는 도구를 호출하여 질문에 답합니다. `@ai-sdk/openai`는 환경에서 `OPENAI_API_KEY`를 읽습니다. 마지막 스팬이 전송되도록 프로세스가 종료되기 전에 Mastra를 종료하세요. `npx tsx app.ts`로 실행하세요.

        ```typescript title="app.ts"
        import { openai } from "@ai-sdk/openai";
        import { Mastra } from "@mastra/core";
        import { Agent } from "@mastra/core/agent";
        import { createTool } from "@mastra/core/tools";
        import { z } from "zod";

        import { observability } from "./observability.js";

        const weatherTool = createTool({
          id: "weatherTool",
          description: "Get current weather for a location",
          inputSchema: z.object({
            location: z.string().describe("The city and country"),
          }),
          execute: async ({ location }) => {
            // Simulate weather API call
            return {
              location,
              temperature: "22°C",
              condition: "Sunny",
              humidity: "60%",
            };
          },
        });

        const weatherAgent = new Agent({
          id: "weather-agent",
          name: "Weather Assistant",
          instructions:
            "You help users get weather information. Use the weather tool to get current conditions.",
          model: openai("gpt-4o-mini"),
          tools: { weatherTool },
        });

        const mastra = new Mastra({
          agents: { weatherAgent },
          observability,
        });

        try {
          const agent = mastra.getAgentById("weather-agent");
          const result = await agent.generate("What is the weather in Paris?");
          console.log(result.text);
        } finally {
          await mastra.shutdown();
        }
        ```

        대신 Mastra 개발 서버에서 에이전트를 실행하려면 Mastra 프로젝트의 `.env` 파일에 환경 변수를 넣으세요.

        ```bash
        PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
        PHOENIX_API_KEY=your-api-key # Optional, only if auth is enabled
        PHOENIX_PROJECT_NAME=mastra-service # Optional
        ```

        그런 다음 서버를 시작하세요.

        ```bash
        # Start the Mastra dev server
        mastra dev

        # or, build and run the production server with instrumentation enabled
        # npm run build
        # node --import=./.mastra/output/instrumentation.mjs .mastra/output/index.mjs
        ```

        개발 서버는 `http://localhost:4111`에서 Mastra 플레이그라운드를 시작하고 트레이스를 Phoenix로 보냅니다. `http://localhost:4111/playground`의 플레이그라운드에서 에이전트와 채팅하거나 Mastra가 생성하는 API 엔드포인트를 호출하세요. Mastra CLI에 대해서는 [Mastra 설치 안내](https://mastra.ai/docs/getting-started/installation)를 참고하세요.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 에이전트 실행은 트레이스 하나이며, 에이전트, 모델 호출, 도구 호출에 대한 스팬이 있습니다.

        ![Phoenix의 Mastra 트레이스](../../../../phoenix/img/assets_images_mastra-traces.png.webp)

## 관련 문서

- **[Vercel](vercel.md)**

- **[OpenAI](../llm-providers/openai.md)**
