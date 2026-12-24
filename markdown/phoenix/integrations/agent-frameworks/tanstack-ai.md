<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/tanstack-ai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# TanStack AI

OpenInference 미들웨어로 TanStack AI 앱의 채팅, 도구 호출, 에이전트 루프 실행을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| TypeScript | 에이전트, LLM, 도구 스팬 | [TypeScript용 OpenInference](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-tanstack-ai) |

[TanStack AI](https://tanstack.com/ai/latest/docs/getting-started/overview)는 하나의 스트리밍 API로 여러 모델 제공자에서 채팅, 도구 호출, 에이전트 루프를 다루는 TypeScript 프레임워크입니다. `@arizeai/openinference-tanstack-ai`는 TanStack AI의 `middleware` 옵션에 연결되는 `openInferenceMiddleware`를 내보냅니다. 스트리밍 호출과 비스트리밍 호출을 모두 추적합니다.

!!! note

    이 통합은 새로 나온 것입니다. 문제를 발견하거나 개선 아이디어가 있으면 [OpenInference 저장소](https://github.com/Arize-ai/openinference)에 이슈나 토론을 여세요.

=== "TypeScript"

    1. **설치**

        TanStack AI가 ESM 전용이므로 이 패키지도 ESM 전용입니다. TanStack AI와 함께 사용하는 제공자 어댑터도 설치하세요. 예제에서는 `@tanstack/ai-openai`를 사용합니다.

        ```bash
        npm install @arizeai/openinference-tanstack-ai @arizeai/phoenix-otel @tanstack/ai @tanstack/ai-openai zod
        ```

    2. **Phoenix에 연결**

        이것을 `instrumentation.ts`로 저장하세요. `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보내며, Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 함께 사용합니다. 또한 미들웨어가 사용하는 트레이서 제공자를 전역으로 등록합니다. OpenTelemetry를 직접 설정한다면 미들웨어가 실행되기 전에 트레이서 제공자를 등록하세요.

        ```typescript title="instrumentation.ts"
        import { register } from "@arizeai/phoenix-otel";

        // Reads PHOENIX_COLLECTOR_ENDPOINT and PHOENIX_API_KEY from the environment.
        export const provider = register({
          projectName: process.env.PHOENIX_PROJECT_NAME ?? "tanstack-ai-app",
        });
        ```

    3. **앱 실행**

        어댑터에 사용할 OpenAI API 키를 설정하세요.

        ```bash
        export OPENAI_API_KEY="<your-openai-api-key>"
        ```

        미들웨어가 실행되기 전에 추적이 설정되도록 진입점의 맨 위에서 `instrumentation.ts`를 임포트하세요. 각 `chat()` 호출의 `middleware` 옵션에 `openInferenceMiddleware()`를 추가하세요. 마지막 스팬이 전송되도록 프로세스가 종료되기 전에 제공자를 종료하세요. `npx tsx app.ts`로 실행하세요.

        ```typescript title="app.ts"
        import { openInferenceMiddleware } from "@arizeai/openinference-tanstack-ai";
        import { chat, maxIterations, streamToText, toolDefinition } from "@tanstack/ai";
        import { openaiText } from "@tanstack/ai-openai";
        import { z } from "zod";

        import { provider } from "./instrumentation.js";

        const weatherTool = toolDefinition({
          name: "getWeather",
          description: "Get the weather for a city",
          inputSchema: z.object({ city: z.string() }),
          outputSchema: z.object({
            forecast: z.string(),
            temperatureF: z.number(),
          }),
        }).server(async ({ city }) => {
          return {
            forecast: city === "Boston" ? "sunny" : "cloudy",
            temperatureF: city === "Boston" ? 70 : 65,
          };
        });

        try {
          // openaiText reads OPENAI_API_KEY from the environment.
          const stream = chat({
            threadId: "phoenix-docs-example",
            adapter: openaiText("gpt-4o-mini"),
            messages: [{ role: "user", content: "What is the weather in Boston? Use the tool." }],
            tools: [weatherTool],
            agentLoopStrategy: maxIterations(3),
            middleware: [openInferenceMiddleware()],
          });
          console.log(await streamToText(stream));
        } finally {
          await provider.shutdown();
        }
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `chat()` 실행은 트레이스 하나입니다.

        - `chat()` 호출에 대한 AGENT 스팬 하나. 요청과 최종 응답이 있습니다.
        - 각 모델 턴에 대한 LLM 스팬 하나. 제공자, 모델, 입력 및 출력 메시지, 도구 정의, 토큰 수가 있습니다.
        - 각 도구 호출에 대한 TOOL 스팬 하나. 도구 이름, 인수, 출력, 발생한 오류가 있습니다.

        도구 루프에서 LLM 스팬과 TOOL 스팬은 AGENT 스팬의 자식입니다. 첫 번째 LLM 턴, TOOL 호출, 두 번째 LLM 턴 순서입니다. 더 많은 예제는 [패키지의 예제](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-tanstack-ai/examples)를 참고하세요.

        ![Phoenix의 TanStack AI 트레이스](../../../../phoenix/img/assets_images_tanstack-ai.png.webp)

    ### 비스트리밍 호출

    미들웨어는 `stream: false`인 호출도 같은 방식으로 추적합니다.

    ```typescript
    const text = await chat({
      threadId: "phoenix-docs-example",
      adapter: openaiText("gpt-4o-mini"),
      stream: false,
      systemPrompts: ["You are a concise technical explainer."],
      messages: [{ role: "user", content: "Explain OpenInference in one sentence." }],
      middleware: [openInferenceMiddleware()],
    });
    ```

    ### 자체 트레이서 사용하기

    기본적으로 미들웨어는 패키지의 전역 트레이서를 사용합니다. 앱에 이미 요청 범위 트레이서나 사용자 지정 트레이서가 있다면 미들웨어에 전달하세요.

    ```typescript
    import { openInferenceMiddleware } from "@arizeai/openinference-tanstack-ai";
    import { trace } from "@arizeai/phoenix-otel";

    const tracer = trace.getTracer("tanstack-ai-request");

    const middleware = openInferenceMiddleware({ tracer });
    ```

    ### 클라이언트와 서버 트레이스

    미들웨어는 서버 환경과 클라이언트 환경에서 동작합니다. 한 실행의 클라이언트 스팬과 서버 스팬을 트레이스 하나로 합치려면 앱이 둘 사이에 트레이스 컨텍스트를 전파해야 합니다.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[Vercel AI SDK](vercel.md)**
