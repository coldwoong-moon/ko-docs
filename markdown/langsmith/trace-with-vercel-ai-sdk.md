<!-- 원문: https://docs.langchain.com/langsmith/trace-with-vercel-ai-sdk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Vercel AI SDK 에이전트 추적하기(JS/TS 전용)

AI SDK v5, v6, v7에서 LangSmith로 Vercel AI SDK 에이전트를 추적합니다.

LangSmith를 사용해 Vercel AI SDK의 실행을 추적할 수 있습니다. 이 가이드는 AI SDK v5, v6, v7에서 추적을 설정하는 방법을 보여 줍니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

Vercel AI SDK, 모델 제공자 패키지, LangSmith를 설치합니다. 이 가이드의 코드 조각은 Vercel의 OpenAI 통합을 사용하지만 다른 Vercel AI SDK 제공자도 사용할 수 있습니다.

=== "AI SDK v7"

    !!! note

        `LangSmithTelemetry`에는 AI SDK v7이 필요하며 `langsmith>=0.7.2`에서 사용할 수 있습니다.

    === "npm"

        ```bash
        npm install ai @ai-sdk/openai zod langsmith
        ```

    === "yarn"

        ```bash
        yarn add ai @ai-sdk/openai zod langsmith
        ```

    === "pnpm"

        ```bash
        pnpm add ai @ai-sdk/openai zod langsmith
        ```

=== "AI SDK v5 and v6"

    !!! note

        `wrapAISDK`는 AI SDK v6을 지원하며 `langsmith>=0.3.63`이 필요합니다. 이전 버전의 AI SDK나 `langsmith`를 사용한다면 [OpenTelemetry(OTEL) 기반 방식](https://docs.langchain.com/langsmith/legacy-trace-with-vercel-ai-sdk)을 참고하세요.

    === "npm"

        ```bash
        npm install ai @ai-sdk/openai zod langsmith
        ```

    === "yarn"

        ```bash
        yarn add ai @ai-sdk/openai zod langsmith
        ```

    === "pnpm"

        ```bash
        pnpm add ai @ai-sdk/openai zod langsmith
        ```

## 환경 설정

```bash title="Shell"
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=<your-api-key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"

# The examples use OpenAI, but you can use any LLM provider of choice
export OPENAI_API_KEY=<your-openai-api-key>

# For LangSmith API keys linked to multiple workspaces, set the LANGSMITH_WORKSPACE_ID environment variable to specify which workspace to use.
export LANGSMITH_WORKSPACE_ID=<your-workspace-id>
```

## 기본 설정

=== "AI SDK v7"

    `LangSmithTelemetry`를 한 번 등록한 다음 평소처럼 AI SDK 메서드를 사용합니다.

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import { generateText, registerTelemetry } from "ai";
    import { LangSmithTelemetry } from "langsmith/experimental/vercel";

    registerTelemetry(LangSmithTelemetry());

    await generateText({
        model: openai("gpt-6-luna"),
        prompt: "Write a vegetarian lasagna recipe for 4 people.",
    });
    ```

    LangSmith 대시보드에 [이와 같은](https://smith.langchain.com/public/4f0e689e-c801-44d3-8857-93b47ab100cc/r) 트레이스가 표시됩니다.

    도구 호출이 있는 실행도 추적할 수 있습니다.

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import { generateText, registerTelemetry, stepCountIs, tool } from "ai";
    import { LangSmithTelemetry } from "langsmith/experimental/vercel";
    import { z } from "zod";

    registerTelemetry(LangSmithTelemetry());

    await generateText({
        model: openai("gpt-6-luna"),
        messages: [
            {
                role: "user",
                content: "What are my orders and where are they? My user ID is 123",
            },
        ],
        tools: {
            listOrders: tool({
                description: "list all orders",
                inputSchema: z.object({ userId: z.string() }),
                execute: async ({ userId }) => `User ${userId} has the following orders: 1`,
            }),
            viewTrackingInformation: tool({
                description: "view tracking information for a specific order",
                inputSchema: z.object({ orderId: z.string() }),
                execute: async ({ orderId }) => `Here is the tracking information for ${orderId}`,
            }),
        },
        stopWhen: stepCountIs(5),
    });
    ```

    결과는 [이와 같은](https://smith.langchain.com/public/6075fa2c-d255-4885-a66a-4fc798afaa9f/r) 트레이스가 됩니다.

=== "AI SDK v5 and v6"

    `wrapAISDK`로 AI SDK 메서드를 한 번 래핑한 다음, 래핑된 메서드를 평소처럼 호출합니다.

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import * as ai from "ai";
    import { wrapAISDK } from "langsmith/experimental/vercel";

    const { generateText } = wrapAISDK(ai);

    await generateText({
        model: openai("gpt-6-luna"),
        prompt: "Write a vegetarian lasagna recipe for 4 people.",
    });
    ```

    도구 호출이 있는 실행도 추적할 수 있습니다.

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import * as ai from "ai";
    import { wrapAISDK } from "langsmith/experimental/vercel";
    import { z } from "zod";

    const { generateText, tool } = wrapAISDK(ai);

    await generateText({
        model: openai("gpt-6-luna"),
        messages: [
            {
                role: "user",
                content: "What are my orders and where are they? My user ID is 123",
            },
        ],
        tools: {
            listOrders: tool({
                description: "list all orders",
                parameters: z.object({ userId: z.string() }),
                execute: async ({ userId }) => `User ${userId} has the following orders: 1`,
            }),
            viewTrackingInformation: tool({
                description: "view tracking information for a specific order",
                parameters: z.object({ orderId: z.string() }),
                execute: async ({ orderId }) => `Here is the tracking information for ${orderId}`,
            }),
        },
        maxSteps: 5,
    });
    ```

다른 AI SDK 메서드도 평소와 똑같이 사용할 수 있습니다.

### `traceable`과 함께 사용하기

AI SDK 호출을 `traceable` 호출로 감싸거나 AI SDK 도구 호출 안에서 이를 사용할 수 있습니다. LangSmith에서 실행을 함께 묶고 싶을 때 유용합니다.

=== "AI SDK v7"

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import { generateText, registerTelemetry, stepCountIs, tool } from "ai";
    import { LangSmithTelemetry } from "langsmith/experimental/vercel";
    import { traceable } from "langsmith/traceable";
    import { z } from "zod";

    registerTelemetry(LangSmithTelemetry());

    const wrapper = traceable(
        async (input: string) => {
            const { text } = await generateText({
                model: openai("gpt-6-luna"),
                messages: [
                    {
                        role: "user",
                        content: input,
                    },
                ],
                tools: {
                    listOrders: tool({
                        description: "list all orders",
                        inputSchema: z.object({ userId: z.string() }),
                        execute: async ({ userId }) => `User ${userId} has the following orders: 1`,
                    }),
                    viewTrackingInformation: tool({
                        description: "view tracking information for a specific order",
                        inputSchema: z.object({ orderId: z.string() }),
                        execute: async ({ orderId }) => `Here is the tracking information for ${orderId}`,
                    }),
                },
                stopWhen: stepCountIs(5),
            });
            return text;
        },
        { name: "wrapper" },
    );

    await wrapper("What are my orders and where are they? My user ID is 123.");
    ```

    결과 트레이스는 [이와 같습니다](https://smith.langchain.com/public/ff25bc26-9389-4798-8b91-2bdcc95d4a8e/r).

=== "AI SDK v5 and v6"

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import * as ai from "ai";
    import { wrapAISDK } from "langsmith/experimental/vercel";
    import { traceable } from "langsmith/traceable";
    import { z } from "zod";

    const { generateText, tool } = wrapAISDK(ai);

    const wrapper = traceable(
        async (input: string) => {
            const { text } = await generateText({
                model: openai("gpt-6-luna"),
                messages: [
                    {
                        role: "user",
                        content: input,
                    },
                ],
                tools: {
                    listOrders: tool({
                        description: "list all orders",
                        parameters: z.object({ userId: z.string() }),
                        execute: async ({ userId }) => `User ${userId} has the following orders: 1`,
                    }),
                    viewTrackingInformation: tool({
                        description: "view tracking information for a specific order",
                        parameters: z.object({ orderId: z.string() }),
                        execute: async ({ orderId }) => `Here is the tracking information for ${orderId}`,
                    }),
                },
                maxSteps: 5,
            });
            return text;
        },
        { name: "wrapper" },
    );

    await wrapper("What are my orders and where are they? My user ID is 123.");
    ```

## 서버리스 환경에서 추적하기

서버리스 환경에서 추적할 때는 환경이 종료되기 전에 모든 실행이 플러시될 때까지 기다리세요.

=== "AI SDK v7"

    LangSmith [`Client`](https://reference.langchain.com/javascript/langsmith/client/Client) 인스턴스를 `LangSmithTelemetry`에 전달한 다음 `await client.awaitPendingTraceBatches()`를 호출합니다. 직접 만드는 `traceable` 래퍼에도 전달해야 합니다.

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import { generateText, stepCountIs, tool } from "ai";
    import { Client } from "langsmith";
    import { LangSmithTelemetry } from "langsmith/experimental/vercel";
    import { traceable } from "langsmith/traceable";
    import { z } from "zod";

    const client = new Client();
    const telemetry = LangSmithTelemetry({ client });

    const wrapper = traceable(
        async (input: string) => {
            const { text } = await generateText({
                model: openai("gpt-6-luna"),
                messages: [
                    {
                        role: "user",
                        content: input,
                    },
                ],
                tools: {
                    listOrders: tool({
                        description: "list all orders",
                        inputSchema: z.object({ userId: z.string() }),
                        execute: async ({ userId }) => `User ${userId} has the following orders: 1`,
                    }),
                    viewTrackingInformation: tool({
                        description: "view tracking information for a specific order",
                        inputSchema: z.object({ orderId: z.string() }),
                        execute: async ({ orderId }) => `Here is the tracking information for ${orderId}`,
                    }),
                },
                stopWhen: stepCountIs(5),
                telemetry: { integrations: [telemetry] },
            });
            return text;
        },
        {
            name: "wrapper",
            client,
        },
    );

    try {
        await wrapper("What are my orders and where are they? My user ID is 123.");
    } finally {
        await client.awaitPendingTraceBatches();
    }
    ```

=== "AI SDK v5 and v6"

    LangSmith [`Client`](https://reference.langchain.com/javascript/langsmith/client/Client) 인스턴스를 `wrapAISDK`와 직접 만드는 `traceable` 래퍼에 전달한 다음 `await client.awaitPendingTraceBatches()`를 호출합니다.

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import * as ai from "ai";
    import { Client } from "langsmith";
    import { wrapAISDK } from "langsmith/experimental/vercel";
    import { traceable } from "langsmith/traceable";
    import { z } from "zod";

    const client = new Client();
    const { generateText, tool } = wrapAISDK(ai, { client });

    const wrapper = traceable(
        async (input: string) => {
            const { text } = await generateText({
                model: openai("gpt-6-luna"),
                messages: [
                    {
                        role: "user",
                        content: input,
                    },
                ],
                tools: {
                    listOrders: tool({
                        description: "list all orders",
                        parameters: z.object({ userId: z.string() }),
                        execute: async ({ userId }) => `User ${userId} has the following orders: 1`,
                    }),
                    viewTrackingInformation: tool({
                        description: "view tracking information for a specific order",
                        parameters: z.object({ orderId: z.string() }),
                        execute: async ({ orderId }) => `Here is the tracking information for ${orderId}`,
                    }),
                },
                maxSteps: 5,
            });
            return text;
        },
        {
            name: "wrapper",
            client,
        },
    );

    try {
        await wrapper("What are my orders and where are they? My user ID is 123.");
    } finally {
        await client.awaitPendingTraceBatches();
    }
    ```

`Next.js`를 사용한다면 이 로직을 넣을 수 있는 편리한 [`after`](https://nextjs.org/docs/app/api-reference/functions/after) 훅이 있습니다.

```typescript
import { after } from "next/server";
import { Client } from "langsmith";

export async function POST(request: Request) {
    const client = new Client();
    const body = await request.json();

    after(async () => {
        await client.awaitPendingTraceBatches();
    });

    return Response.json({ ok: true, body });
}
```

서버리스 환경에서 속도 제한을 관리하는 방법을 포함한 자세한 내용은 [서버리스 환경에서 JS 함수 추적하기](serverless-environments.md)를 참고하세요.

## LangSmith 구성 전달하기

메타데이터, 실행 이름, 태그, 사용자 지정 클라이언트 인스턴스 같은 LangSmith 전용 구성을 전달할 수 있습니다.

=== "AI SDK v7"

    통합을 전역으로 등록하면 구성이 이후의 AI SDK 호출에 적용됩니다.

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import { generateText, registerTelemetry } from "ai";
    import { LangSmithTelemetry } from "langsmith/experimental/vercel";

    registerTelemetry(
        LangSmithTelemetry({
            metadata: { key_for_all_runs: "value" },
            tags: ["myrun"],
        }),
    );

    await generateText({
        model: openai("gpt-6-luna"),
        prompt: "Write a vegetarian lasagna recipe for 4 people.",
    });
    ```

    단일 실행에 구성을 적용하려면 해당 AI SDK 호출에 텔레메트리 통합을 전달합니다.

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import { generateText } from "ai";
    import { LangSmithTelemetry } from "langsmith/experimental/vercel";

    await generateText({
        model: openai("gpt-6-luna"),
        prompt: "Write a vegetarian lasagna recipe for 4 people.",
        telemetry: {
            integrations: [
                LangSmithTelemetry({
                    metadata: { individual_key: "value" },
                    name: "my_individual_run",
                }),
            ],
        },
    });
    ```

=== "AI SDK v5 and v6"

    `wrapAISDK`에 구성을 전달하면 래핑된 메서드에 구성이 적용됩니다.

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import * as ai from "ai";
    import { wrapAISDK } from "langsmith/experimental/vercel";

    const { generateText } = wrapAISDK(ai, {
        metadata: { key_for_all_runs: "value" },
        tags: ["myrun"],
    });

    await generateText({
        model: openai("gpt-6-luna"),
        prompt: "Write a vegetarian lasagna recipe for 4 people.",
    });
    ```

    단일 실행에 구성을 적용하려면 해당 AI SDK 호출에 LangSmith 제공자 옵션을 전달합니다.

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import * as ai from "ai";
    import {
        createLangSmithProviderOptions,
        wrapAISDK,
    } from "langsmith/experimental/vercel";

    const { generateText } = wrapAISDK(ai);

    await generateText({
        model: openai("gpt-6-luna"),
        prompt: "Write a vegetarian lasagna recipe for 4 people.",
        providerOptions: {
            langsmith: createLangSmithProviderOptions<typeof ai.generateText>({
                metadata: { individual_key: "value" },
                name: "my_individual_run",
            }),
        },
    });
    ```

## 데이터 가리기

사용자 지정 입력/출력 처리 함수를 지정해 AI SDK가 LangSmith로 보내는 입력과 출력을 사용자 지정할 수 있습니다. LangSmith로 보내고 싶지 않은 민감한 데이터를 다룰 때 유용합니다.

출력 형식은 사용하는 AI SDK 메서드에 따라 다르므로 텔레메트리 구성을 각 AI SDK 호출에 개별적으로 정의해 전달하는 것이 좋습니다. 최상위에서 `generateText`를 호출하면 내부적으로 LLM을 호출하며 여러 번 호출할 수도 있으므로, AI SDK 호출 안의 자식 LLM 실행을 위한 별도의 함수도 제공해야 합니다.

다음은 `generateText`의 예제입니다.

=== "AI SDK v7"

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import { generateText } from "ai";
    import { LangSmithTelemetry } from "langsmith/experimental/vercel";

    const telemetry = LangSmithTelemetry({
        processInputs: (inputs) => {
            const messages = inputs.messages as Array<Record<string, unknown>> | undefined;
            return {
                messages: messages?.map((message) => ({
                    providerMetadata: message.providerOptions,
                    role: "assistant",
                    content: "REDACTED",
                })),
                prompt: "REDACTED",
            };
        },
        processOutputs: (outputs) => {
            return {
                providerMetadata: outputs.providerMetadata,
                role: "assistant",
                content: "REDACTED",
            };
        },
        processChildLLMRunInputs: (inputs) => {
            const messages = inputs.messages as Array<Record<string, unknown>> | undefined;
            return {
                messages: messages?.map((message) => ({
                    ...message,
                    content: "REDACTED CHILD INPUTS",
                })),
            };
        },
        processChildLLMRunOutputs: (outputs) => {
            return {
                providerMetadata: outputs.providerMetadata,
                content: "REDACTED CHILD OUTPUTS",
                role: "assistant",
            };
        },
    });

    const { text } = await generateText({
        model: openai("gpt-6-luna"),
        prompt: "What is the capital of France?",
        telemetry: { integrations: [telemetry] },
    });

    console.log(text);
    ```

=== "AI SDK v5 and v6"

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import * as ai from "ai";
    import {
        createLangSmithProviderOptions,
        wrapAISDK,
    } from "langsmith/experimental/vercel";

    const { generateText } = wrapAISDK(ai);

    const langsmith = createLangSmithProviderOptions<typeof ai.generateText>({
        processInputs: (inputs) => {
            return {
                messages: inputs.messages?.map((message) => ({
                    providerMetadata: message.providerOptions,
                    role: "assistant",
                    content: "REDACTED",
                })),
                prompt: "REDACTED",
            };
        },
        processOutputs: () => {
            return {
                role: "assistant",
                content: "REDACTED",
            };
        },
        processChildLLMRunInputs: (inputs) => {
            return {
                messages: inputs.prompt.map((message) => ({
                    ...message,
                    content: "REDACTED CHILD INPUTS",
                })),
            };
        },
        processChildLLMRunOutputs: () => {
            return {
                content: "REDACTED CHILD OUTPUTS",
                role: "assistant",
            };
        },
    });

    const { text } = await generateText({
        model: openai("gpt-6-luna"),
        prompt: "What is the capital of France?",
        providerOptions: { langsmith },
    });

    console.log(text);
    ```

실제 반환 값에는 가리지 않은 원래 결과가 있지만 LangSmith의 트레이스는 가려집니다.

도구 입력/출력을 가리려면 다음과 같이 `execute` 메서드를 `traceable`로 감쌉니다.

=== "AI SDK v7"

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import { generateText, stepCountIs, tool } from "ai";
    import { Client } from "langsmith";
    import { LangSmithTelemetry } from "langsmith/experimental/vercel";
    import { traceable } from "langsmith/traceable";
    import { z } from "zod";

    const client = new Client();
    const telemetry = LangSmithTelemetry({ client });

    await generateText({
        model: openai("gpt-6-luna"),
        messages: [
            {
                role: "user",
                content: "What are my orders? My user ID is 123.",
            },
        ],
        tools: {
            listOrders: tool({
                description: "list all orders",
                inputSchema: z.object({ userId: z.string() }),
                execute: traceable(
                    async ({ userId }) => {
                        return `User ${userId} has the following orders: 1`;
                    },
                    {
                        processInputs: () => ({ text: "REDACTED" }),
                        processOutputs: () => ({ text: "REDACTED" }),
                        run_type: "tool",
                        name: "listOrders",
                    },
                ) as (input: { userId: string }) => Promise<string>,
            }),
        },
        stopWhen: stepCountIs(5),
        telemetry: { integrations: [telemetry] },
    });

    await client.awaitPendingTraceBatches();
    ```

=== "AI SDK v5 and v6"

    ```typescript
    import { openai } from "@ai-sdk/openai";
    import * as ai from "ai";
    import { Client } from "langsmith";
    import { wrapAISDK } from "langsmith/experimental/vercel";
    import { traceable } from "langsmith/traceable";
    import { z } from "zod";

    const client = new Client();
    const { generateText, tool } = wrapAISDK(ai, { client });

    await generateText({
        model: openai("gpt-6-luna"),
        messages: [
            {
                role: "user",
                content: "What are my orders? My user ID is 123.",
            },
        ],
        tools: {
            listOrders: tool({
                description: "list all orders",
                parameters: z.object({ userId: z.string() }),
                execute: traceable(
                    async ({ userId }) => {
                        return `User ${userId} has the following orders: 1`;
                    },
                    {
                        processInputs: () => ({ text: "REDACTED" }),
                        processOutputs: () => ({ text: "REDACTED" }),
                        run_type: "tool",
                        name: "listOrders",
                    },
                ) as (input: { userId: string }) => Promise<string>,
            }),
        },
        maxSteps: 5,
    });

    await client.awaitPendingTraceBatches();
    ```

`traceable`의 반환 타입이 복잡하기 때문에 캐스트가 필요합니다. 캐스트를 피하려면 AI SDK `tool` 도우미를 생략할 수도 있습니다.
