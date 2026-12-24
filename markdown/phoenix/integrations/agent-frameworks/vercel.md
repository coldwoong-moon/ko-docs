<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/vercel | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Vercel

AI SDK의 OpenTelemetry 통합을 통해 Node.js, Next.js, Vercel Eve에서 Vercel AI SDK 호출, 에이전트, 결정 모델을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| TypeScript | 에이전트, 체인, LLM, 도구, 결정 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-vercel) |

=== "TypeScript"

    1. **설치**

        Phoenix는 AI SDK의 OpenTelemetry 통합인 `@ai-sdk/otel`을 통해 [Vercel AI SDK](https://github.com/vercel/ai) 7 이상을 추적합니다. AI SDK 버전에 맞는 패키지 버전을 사용하세요.

        | Vercel AI SDK | @arizeai/phoenix-otel | @arizeai/openinference-vercel |
        | --- | --- | --- |
        | v7 이상 | 2.x | 3.x |
        | v6 이하 | 1.x | 2.x |

        AI SDK v7 텔레메트리에는 Node.js 22 이상이 필요합니다.

        !!! warning

            설치된 `@opentelemetry/api` 버전이 `@ai-sdk/otel`이 설치하는 버전과 일치하는지 확인하세요. 그렇지 않으면 AI SDK가 구성한 트레이서 제공자로 트레이스를 보내지 않습니다. 다른 패키지보다 먼저 `ai`를 설치하면 패키지 관리자가 올바른 버전을 결정합니다.

        ```bash
        npm install @ai-sdk/openai @ai-sdk/otel @arizeai/phoenix-otel ai
        ```

    2. **Phoenix에 연결**

        이것을 `instrumentation.ts`로 저장하세요. `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보내며, Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 함께 사용합니다. AI SDK v7부터는 `registerTelemetry(new OpenTelemetry(...))`로 텔레메트리 통합을 등록한 후에만 SDK가 [텔레메트리](https://ai-sdk.dev/docs/ai-sdk-core/telemetry)를 내보냅니다.

        ```typescript title="instrumentation.ts"
        import { OpenTelemetry } from "@ai-sdk/otel";
        import { register } from "@arizeai/phoenix-otel";
        import { registerTelemetry } from "ai";

        // Handles all the OpenTelemetry setup and exports spans to Phoenix.
        // Reads PHOENIX_COLLECTOR_ENDPOINT and PHOENIX_API_KEY from the environment.
        export const provider = register({
          projectName: process.env.PHOENIX_PROJECT_NAME ?? "my-ai-sdk-app",
        });

        // Point the AI SDK's telemetry at OpenTelemetry. headers: false keeps
        // outgoing LLM request headers (which can contain credentials) off of spans.
        registerTelemetry(new OpenTelemetry({ headers: false }));
        ```

        통합을 등록하면 호출별 구성 없이 모든 AI SDK 호출이 추적됩니다. `functionId` 같은 호출별 메타데이터에는 호출의 `telemetry` 옵션을 사용하고, 해당 호출의 추적을 끄려면 `isEnabled: false`를 설정하세요.

    3. **앱 실행**

        프로그램의 나머지 부분이 실행되기 전에 `instrumentation.ts`를 임포트하세요. 진입점에서 임포트를 맨 앞에 두거나 `node --import ./instrumentation.ts index.ts`로 시작하세요. `register()`는 기본적으로 배치 스팬 프로세서를 사용하므로, 짧게 실행되는 스크립트는 마지막 스팬이 전송되기 전에 종료될 수 있습니다. 아래 예제처럼 프로세스가 종료되기 전에 `await provider.shutdown()`을 호출하거나, `register()`에 `batch: false`를 전달하여 각 스팬이 끝날 때 보내세요. `npx tsx app.ts`로 실행하세요.

        ```typescript title="app.ts"
        import { openai } from "@ai-sdk/openai";
        import { generateText } from "ai";

        import { provider } from "./instrumentation.js";

        try {
          const result = await generateText({
            model: openai("gpt-4o"),
            prompt: "Write a short story about a cat.",
            // Optional per-call metadata:
            telemetry: { functionId: "story-agent" },
          });
          console.log(result.text);
        } finally {
          await provider.shutdown();
        }
        ```

        에이전트도 같은 방식으로 추적됩니다. `ToolLoopAgent` 실행은 트레이스 하나이며, 에이전트, 각 LLM 단계, 모든 도구 호출이 스팬으로 있습니다.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `generateText` 호출은 트레이스 하나이며, 프롬프트, 응답, 토큰 수를 담은 모델 요청의 LLM 스팬이 있습니다.

    ### 결정 모델

    `openai.decisionModel()`을 통한 OpenAI의 `gpt-6-luna`나 `@ai-sdk/typesafe-ai`를 통한 TypeSafe의 Jev 같은 AI SDK 결정 모델은 텍스트를 생성하는 대신 공유 상태에 대한 타입이 지정된 질문에 답합니다. AI SDK의 `experimental_decide`를 통한 호출은 추가 계측기 없이 LLM 스팬이 아니라 [DECISION 스팬](../../tracing/concepts-tracing/otel-openinference/span-kinds.md#decision)으로 추적됩니다.

    결정 스팬에는 `@arizeai/openinference-vercel` 3.3.0 이상, `ai` 7.0.128 이상, `@ai-sdk/otel` 1.0.128 이상이 필요합니다. `@arizeai/phoenix-otel` 2.x는 캐럿 범위로 `@arizeai/openinference-vercel`에 의존하므로, 새로 설치하면 3.3.0 이상으로 결정됩니다. 기존 프로젝트에서는 락 파일의 버전을 확인하세요. 더 오래된 버전이라면 `npm update @arizeai/openinference-vercel`을 실행하세요.

    `OpenTelemetry` 통합의 두 옵션이 Phoenix가 받는 내용을 제어합니다.

    - `experimental_decision: true`는 결정 상태, 질문, 답변을 기록합니다. 이 옵션이 없으면 스팬에 모델과 토큰 수는 있지만 입력이나 출력은 없습니다.
    - `enrichSpan: enrichSpanWithOpenInference`는 호출당 두 스팬 중 어느 것이 모델 호출인지 프로세서에 알려 줍니다. AI SDK는 같은 `gen_ai.*` 어트리뷰트를 가진 바깥쪽 작업 스팬과 자식 모델 호출 스팬을 내보냅니다. 이 옵션이 없으면 Phoenix는 둘 다 DECISION 스팬으로 받습니다. `enrichSpanWithOpenInference`는 ESM 전용인 `@arizeai/phoenix-otel/vercel` 하위 경로에 있습니다.

    `instrumentation.ts`에서 두 옵션과 함께 통합을 등록하세요.

    ```typescript title="instrumentation.ts"
    import { OpenTelemetry } from "@ai-sdk/otel";
    import { register } from "@arizeai/phoenix-otel";
    import { enrichSpanWithOpenInference } from "@arizeai/phoenix-otel/vercel";
    import { registerTelemetry } from "ai";

    export const provider = register({
      projectName: process.env.PHOENIX_PROJECT_NAME ?? "my-ai-sdk-app",
    });

    registerTelemetry(
      new OpenTelemetry({
        headers: false,
        experimental_decision: true,
        enrichSpan: enrichSpanWithOpenInference,
      })
    );
    ```

    그러면 결정 호출에 호출별 구성이 필요하지 않습니다.

    ```typescript title="app.ts"
    import { openai } from "@ai-sdk/openai";
    import { experimental_decide } from "ai";

    import { provider } from "./instrumentation.js";

    try {
      const { answers } = await experimental_decide({
        model: openai.decisionModel("gpt-6-luna"),
        state: "Customer message: My invoice shows a charge I don't recognize.",
        questions: {
          department: {
            type: "choice",
            instructions: "Which team should handle this message?",
            criteria: {
              billing: "Charges, refunds, and invoices",
              technical: "Bugs, outages, and setup problems",
              sales: "Pricing, plans, and upgrades",
            },
          },
        },
      });
      console.log(answers.department.choice, answers.department.probabilities);
    } finally {
      await provider.shutdown();
    }
    ```

    각 호출은 Phoenix에 `decide <model>`이라는 이름의 스팬 두 개로 나타납니다(예: `decide gpt-6-luna`). 바깥쪽 스팬은 결정 작업에 대한 CHAIN 스팬이며, 상태와 질문이 입력이고 답변이 출력입니다. 그 자식은 모델 호출에 대한 DECISION 스팬이며 다음 어트리뷰트가 있습니다.

    - `decision.system`과 `decision.provider`(예: `openai` 또는 `typesafe`).
    - `decision.request.model_name`, `decision.response.model_name`, `decision.model_name`. 응답 모델에는 `@ai-sdk/otel` 1.0.138 이상이 필요합니다. 이전 버전은 결정 스팬에 이를 기록하지 않습니다.
    - `decision.token_count.input`과 `decision.token_count.output`. 답변은 생성된 토큰이 아니라 타입이 지정된 값이므로 출력 수는 `0`인 경우가 많습니다.

    Phoenix는 DECISION 스팬의 입력 카드에 결정 모델을 표시합니다. 모델과 사용량은 `llm.*`이 아니라 `decision.*` 아래에 기록되므로, 결정 호출은 LLM 스팬 토큰 수에 포함되지 않습니다. 토큰과 비용은 결정 모델 가격으로 계산되어 비용 요약에 나타납니다([비용 추적](../../tracing/how-to-tracing/cost-tracking.md#decision-spans) 참고).

    !!! note

        `@arizeai/phoenix-evals`의 TypeScript [분류 평가자](https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/classification#decision-models)도 결정 모델을 제공하면 같은 방식으로 결정 스팬을 기록합니다. 자체 텔레메트리 통합에서 `experimental_decision`을 켜므로, 추가 설정 없이 상태, 질문, 답변이 기록됩니다. `enrichSpan`은 설정하지 않으므로 바깥쪽 작업 스팬도 CHAIN 스팬이 아니라 DECISION 스팬입니다.

    ### Next.js

    Next.js 프로젝트에서는 `instrumentation.ts`의 `register()` 함수에서 텔레메트리 통합과 `@vercel/otel`을 등록하세요. `@arizeai/phoenix-otel`이 사용하는 것과 같은 프로세서인 [`@arizeai/openinference-vercel`](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-vercel)의 OpenInference 스팬 프로세서를 사용하세요.

    ```bash
    npm install @ai-sdk/otel @arizeai/openinference-semantic-conventions @arizeai/openinference-vercel @opentelemetry/api @vercel/otel ai
    ```

    ```typescript title="instrumentation.ts"
    // Vercel / Next.js environment instrumentation
    import { OpenTelemetry } from "@ai-sdk/otel";
    import { SEMRESATTRS_PROJECT_NAME } from "@arizeai/openinference-semantic-conventions";
    import {
      isOpenInferenceSpan,
      OpenInferenceSimpleSpanProcessor,
    } from "@arizeai/openinference-vercel";
    import { OTLPHttpProtoTraceExporter, registerOTel } from "@vercel/otel";
    import { registerTelemetry } from "ai";

    // e.g. http://localhost:6006
    // e.g. https://your-phoenix.example.com
    const COLLECTOR_ENDPOINT =
      process.env.PHOENIX_COLLECTOR_ENDPOINT ?? "http://localhost:6006";
    // The project name that appears in Phoenix
    const SERVICE_NAME =
      process.env.PHOENIX_PROJECT_NAME ?? "phoenix-vercel-ai-sdk-app";

    /**
     * Register function used by Next.js to instantiate instrumentation
     * correctly in all environments that Next.js can be deployed to
     */
    export function register() {
      // Register the AI SDK telemetry integration. Header capture is disabled
      // because request headers can contain credentials.
      registerTelemetry(new OpenTelemetry({ headers: false }));

      registerOTel({
        serviceName: SERVICE_NAME,
        attributes: {
          [SEMRESATTRS_PROJECT_NAME]: SERVICE_NAME,
        },
        spanProcessors: [
          new OpenInferenceSimpleSpanProcessor({
            exporter: new OTLPHttpProtoTraceExporter({
              url: `${COLLECTOR_ENDPOINT}/v1/traces`,
              // Only needed when Phoenix has auth enabled.
              headers: process.env.PHOENIX_API_KEY
                ? { Authorization: `Bearer ${process.env.PHOENIX_API_KEY}` }
                : undefined,
            }),
            spanFilter: isOpenInferenceSpan,
          }),
        ],
      });
    }
    ```

    Vercel의 [계측 안내](https://nextjs.org/docs/app/guides/open-telemetry#using-vercelotel)는 Next.js 프로젝트에서 계측 파일과 `@vercel/otel`을 구성하는 방법을 설명합니다.

    !!! info

        OpenInference 스팬 필터가 켜져 있으면 Next.js 앱의 AI SDK 스팬은 루트 스팬이 아닙니다. Next.js는 이 스팬을 OpenInference 스팬이 아닌 자체 HTTP 요청의 스팬 아래에 둡니다.

    <iframe src="https://cdn.iframe.ly/ry2U623" title=""></iframe>

    ### Vercel Eve

    [Eve](https://eve.dev/)는 내구성 있는 백엔드 AI 에이전트를 위한 Vercel의 파일 시스템 우선 TypeScript 프레임워크입니다. `agent/` 디렉터리의 파일로 에이전트를 정의하면 Eve가 이를 Vercel Functions에서 실행되는 앱으로 컴파일합니다. Eve는 모든 턴, 모델 호출, 도구 실행에 대해 AI SDK OpenTelemetry 스팬을 내보냅니다.

    Node.js 24 이상(Eve의 CLI에 필요), [Eve 에이전트](https://eve.dev/docs/getting-started) 프로젝트(`npx eve@latest init my-agent`), [셀프 호스팅 Phoenix 인스턴스](../../self-hosting.md)가 필요합니다.

    #### Eve 추적 설정하기

    Eve 프로젝트에 `@arizeai/phoenix-otel`과 AI SDK용 OpenInference 스팬 프로세서를 설치하세요.

    ```bash
    npm install @arizeai/openinference-vercel @arizeai/phoenix-otel
    ```

    `http://localhost:6006`의 로컬 Phoenix에는 구성이 필요하지 않습니다. 그 밖의 경우에는 다음을 설정하세요.

    ```bash title=".local.env"
    PHOENIX_COLLECTOR_ENDPOINT="http://localhost:6006"

    # optional; defaults to the agent name
    PHOENIX_PROJECT_NAME="weather-agent"

    # only if your Phoenix has auth enabled
    # PHOENIX_API_KEY="<your-phoenix-api-key>"
    ```

    Eve는 서버가 시작될 때 `agent/instrumentation.ts`를 찾아 한 번 실행합니다. `setup` 콜백에서 `register()`를 호출하세요.

    ```typescript title="agent/instrumentation.ts"
    import {
      isOpenInferenceSpan,
      OpenInferenceSimpleSpanProcessor,
    } from "@arizeai/openinference-vercel";
    import {
      ensureCollectorEndpoint,
      OTLPTraceExporter,
      register,
    } from "@arizeai/phoenix-otel";
    import { defineInstrumentation } from "eve/instrumentation";

    export default defineInstrumentation({
      setup: ({ agentName }) => {
        register({
          projectName: process.env.PHOENIX_PROJECT_NAME ?? agentName,
          spanProcessors: [
            // The simple (non-batched) processor delivers each span as it ends,
            // which is safe on the short-lived serverless functions Eve deploys to.
            // Swap in OpenInferenceBatchSpanProcessor if you prefer batching.
            new OpenInferenceSimpleSpanProcessor({
              exporter: new OTLPTraceExporter({
                // Accepts a base URL or one that already ends in /v1/traces.
                url: ensureCollectorEndpoint(
                  process.env.PHOENIX_COLLECTOR_ENDPOINT ?? "http://localhost:6006"
                ),
                // Only needed when Phoenix has auth enabled.
                headers: process.env.PHOENIX_API_KEY
                  ? { Authorization: `Bearer ${process.env.PHOENIX_API_KEY}` }
                  : undefined,
              }),
              spanFilter: isOpenInferenceSpan,
              reparentOrphanedSpans: true,
            }),
          ],
        });
      },
    });
    ```

    ??? note "spanFilter와 reparentOrphanedSpans 옵션이 하는 일"

        - **`spanFilter: isOpenInferenceSpan`**은 AI 스팬만 유지합니다. 원시 HTTP 및 fetch 스팬과 Eve 워크플로 엔진의 스팬을 버립니다.
        - **`reparentOrphanedSpans: true`**는 필터 때문에 부모가 없어진 AI 스팬에 새 루트를 제공합니다. Eve의 `ai.eve.turn` 래퍼를 **에이전트** 루트로 만들므로 각 턴이 트레이스 하나가 됩니다.

    #### Eve 실행하기

    Eve 개발 서버를 시작하세요.

    ```bash
    npm run dev
    ```

    개발 서버는 기본적으로 `http://127.0.0.1:2000`에서 수신 대기합니다. 포트를 변경하려면 `--port`를 전달하세요. 내장 HTTP 채널에서 세션을 여세요.

    ```bash
    curl -X POST http://127.0.0.1:2000/eve/v1/session \
      -H 'content-type: application/json' \
      -d '{"message":"What is the weather in Brooklyn?"}'
    ```

    응답은 본문의 `continuationToken`과 `x-eve-session-id` 헤더를 반환합니다. 턴이 완료되는 것을 보려면 세션의 수명 주기 이벤트를 스트리밍하세요.

    ```bash
    curl http://127.0.0.1:2000/eve/v1/session/<sessionId>/stream
    ```

    날씨 에이전트의 경우 스트림에 세션 시작, 도구 호출, 최종 메시지가 표시됩니다.

    ```text
    {"type":"session.started","data":{"runtime":{"agentName":"weather-agent"}}}
    {"type":"actions.requested","data":{"actions":[{"kind":"tool-call","toolName":"get_weather","input":{"city":"Brooklyn"}}]}}
    {"type":"message.completed","data":{"message":"The weather in Brooklyn is **sunny** and **72°F**.","finishReason":"stop"}}
    ```

    #### Eve 트레이스 읽기

    Phoenix에서 프로젝트를 여세요. 이름은 에이전트의 이름이거나 `PHOENIX_PROJECT_NAME`의 값입니다. 새 스팬은 턴 이후 약 30초 안에 나타납니다. 각 트레이스는 들어오는 메시지부터 최종 답변까지의 전체 에이전트 턴 하나입니다.

    Eve는 AI SDK의 [`@ai-sdk/otel`](https://ai-sdk.dev/docs/ai-sdk-core/telemetry) 텔레메트리 어댑터를 등록합니다. 이 어댑터는 `invoke_agent gpt-4o-mini`, `step 1`, `chat gpt-4o-mini`, `execute_tool get_weather`처럼 OpenTelemetry GenAI 규칙에 따라 스팬 이름을 짓습니다. OpenInference 스팬 프로세서는 내보낼 때 어트리뷰트를 OpenInference로 변환합니다. 각 스팬에는 스팬 종류도 있습니다.

    - **agent**: 에이전트 턴의 한 단계로, 추론과 오케스트레이션입니다.
    - **llm**: 모델 요청, 즉 `chat` 스팬입니다. 프롬프트, 응답, 토큰 사용량을 담습니다.
    - **tool**: 도구 실행, 즉 `execute_tool` 스팬입니다. `get_weather` 같은 `tool.name` 어트리뷰트를 담습니다.

    트리를 위에서부터 읽으세요. 루트는 Eve의 `ai.eve.turn` 스팬이며, 턴마다 하나씩 있는 **agent** 스팬입니다. 그 아래에는 Eve가 수행한 각 단계마다 `invoke_agent` 스팬(**agent** 종류)이 하나씩 있습니다. 각 스팬에는 모델 요청, 즉 **llm** 종류의 `chat` 스팬이 있는 `step 1` 스팬(**chain** 종류)이 들어 있습니다. 단계에서 도구를 실행했다면 **tool** 종류의 `execute_tool` 스팬이 `tool.name`을 담습니다.

    Eve는 모든 스팬에 `ai.settings.context.eve.*` 접두사 아래로 세션 식별자를 추가합니다: `ai.settings.context.eve.session.id`, `ai.settings.context.eve.turn.id`, `ai.settings.context.eve.step.index`, `ai.settings.context.eve.channel.kind`. 이를 사용하여 모든 스팬의 세션과 턴을 찾을 수 있습니다.

    ![각 단계의 agent, llm, tool 스팬이 중첩된 ai.eve.turn 에이전트 루트 스팬을 보여 주는 Vercel Eve 에이전트 턴의 Phoenix 트레이스 뷰](../../../../phoenix/img/assets_images_phoenix-docs-images_screen_phoenix-eve.jpg.webp)

    *Phoenix의 Vercel Eve 턴 트레이스: 단계별 agent, llm, tool 스팬 위에 있는 ai.eve.turn 에이전트 루트.*

    #### Eve 문제 해결

    - **Phoenix에 트레이스가 없음.** Eve는 경로로 파일을 찾으므로 파일이 정확히 `agent/instrumentation.ts`인지 확인하세요. `PHOENIX_COLLECTOR_ENDPOINT`가 Phoenix를 가리키는지 확인하세요(기본값은 `http://localhost:6006`). Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`도 설정하세요. OpenTelemetry 디버그 로그를 보려면 `export OTEL_LOG_LEVEL=debug`를 설정하고 다시 실행하세요.
    - **트레이스가 잘못된 프로젝트에 있음.** Phoenix는 프로젝트 이름 리소스 어트리뷰트에 따라 스팬을 프로젝트로 보냅니다. `PHOENIX_PROJECT_NAME`을 설정하거나 예제의 에이전트 이름 대체값을 사용하세요. 프로젝트 이름이 없으면 스팬은 `default` 프로젝트로 갑니다.
    - **모델 인증 오류.** Eve는 AI Gateway를 통해 모델 호출을 보내므로, `AI_GATEWAY_API_KEY`를 설정하거나 `vercel link`를 실행하여 `VERCEL_OIDC_TOKEN`을 사용하세요. 게이트웨이를 건너뛰려면 `OPENAI_API_KEY`를 사용하는 `@ai-sdk/openai`처럼 에이전트를 직접 제공자 모델로 바꾸세요. 새 AI Gateway 키도 결제 수단을 추가할 때까지 실패합니다. 무료 크레딧만 사용하더라도 턴이 `GatewayInternalServerError: AI Gateway requires a valid credit card on file to service requests`로 실패합니다. 이를 해제하려면 Vercel **AI Gateway** 대시보드에서 카드를 추가하세요. 자세한 내용은 Vercel의 [Eve 관측 가능성 문서](https://vercel.com/docs/eve/observability)에 있습니다.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[TypeSafe AI](../llm-providers/typesafe.md)**

- **[Mastra](mastra.md)**

- **[LangChain](langchain.md)**
