<!-- 원문: https://deepeval.com/integrations/frameworks/ai-sdk | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Vercel AI SDK

`Otel` `CicdEvals` `Traceability`

[Vercel AI SDK](https://ai-sdk.dev/)는 LLM 호출을 위한 TypeScript 도구 모음으로 `generateText`, `streamText`, 도구, 구조화된 출력, 임베딩을 제공하며, 모든 단계에 대한 OpenTelemetry 스팬이 내장되어 있습니다.

`deepeval` 통합은 이 `ai.*` 스팬을 살펴보고 평가할 수 있는 추적으로 바꾸는 OpenTelemetry 프로세서를 등록합니다. 텔레메트리를 활성화하는 것 외에는 AI SDK 호출을 다시 작성할 필요가 없습니다.

!!! tip "심사자 모델과 추적의 차이"
    이 페이지는 AI SDK 앱의 **추적과 평가**를 다룹니다. AI SDK `LanguageModel`을 지표의 심사자로 사용하려면 [Vercel AI SDK(모델)](../models/ai-sdk.md)를 참고하세요.

```text
ai_sdk_agent · deepeval

$ npx deepeval test run ai-sdk-agent.test.ts

● ai_sdk_agent

└─ ai.generateText  Task Completion  0.96  180ms
   ├─ gpt-4o-mini · chooseTool  G-Eval  0.44  62ms
   ├─ getWeather(city="Tokyo")  18ms
   └─ gpt-4o-mini · finalAnswer  Answer Relevancy  0.95  74ms

Trace score  0.78   ·   2/3 metrics passed
```

`deepeval`의 Vercel AI SDK 통합을 사용하면 다음을 할 수 있습니다.

- **모든 AI SDK 호출 추적** - `configureAiSdkTracing(...)`을 한 번 호출한 다음, 각 호출의 `telemetry`에 있는 `@ai-sdk/otel`의 `OpenTelemetry` 통합에 그 트레이서를 전달합니다.
- 해당하는 모든 LLM, 도구, 리트리버 스팬에 걸친 **순서가 있는 전체 [생성/도구 루프 궤적](../../docs/evaluation-trajectory-based-llm-evals.md) 평가**.
- 어떤 `deepeval` 지표로든 **추적이나 개별 구성 요소 평가**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 계측, 다른 실행 위치.
- 구성 옵션과 `deepeval`의 스팬 준비 헬퍼를 통해 **추적 및 스팬 데이터 사용자 지정**.

## 버전 호환성

!!! warning "AI SDK 7만 지원"
    `deepeval`은 Node.js 22 이상이 필요한 [confident-trace](https://www.npmjs.com/package/confident-trace) 위에서 `@ai-sdk/otel`을 통해 AI SDK 7(`ai>=7.0.93 <8`)을 추적합니다. AI SDK 5와 6의 `experimental_telemetry`는 더 이상 지원되지 않습니다.

## 시작하기

### 설치

```bash
npm install deepeval ai @ai-sdk/openai @ai-sdk/otel
```

로컬에서 평가하는 데는 Confident AI 계정이 필요 없습니다. 추적은 어느 쪽이든 프로세스 안에서 만들어지며 `CONFIDENT_API_KEY`는 업로드만 추가하므로, 공유 대시보드에서도 추적을 보고 싶을 때 `npx deepeval login`을 실행하세요.

### 계측하고 평가하기

시작할 때 `configureAiSdkTracing(...)`을 한 번 호출한 다음, 추적하려는 모든 AI SDK 호출의 `telemetry`에 있는 `@ai-sdk/otel`의 `OpenTelemetry` 통합에 그 트레이서를 전달하세요.

```typescript title="ai-sdk-agent.ts"
import { generateText, tool, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

import { OpenTelemetry } from "@ai-sdk/otel";
import { configureAiSdkTracing } from "deepeval/integrations/ai-sdk";
import { EvaluationDataset, Golden } from "deepeval/dataset";
import { TaskCompletionMetric } from "deepeval/metrics";

const telemetry = {
  integrations: [
    new OpenTelemetry({ tracer: configureAiSdkTracing({ name: "weather-app" }) }),
  ],
};

const ask = (question: string) =>
  generateText({
    model: openai("gpt-4o-mini"),
    prompt: question,
    tools: {
      getWeather: tool({
        description: "Get the current weather for a city.",
        inputSchema: z.object({ city: z.string() }),
        execute: async ({ city }) => ({
          weather: city.toLowerCase() === "tokyo" ? "Sunny, 72F" : "Rainy, 55F",
        }),
      }),
    },
    stopWhen: stepCountIs(2),
    telemetry,
  });

// Goldens are the inputs you want to evaluate.
const dataset = new EvaluationDataset({
  goldens: [new Golden({ input: "What's the weather in Tokyo?" })],
});

// The `TaskCompletionMetric` is passed into the `evalsIterator`.
for await (const golden of dataset.evalsIterator({
  metrics: [new TaskCompletionMetric()],
})) {
  await ask((golden as Golden).input);
}
```

완료되었습니다 ✅. `deepeval`로 Vercel AI SDK에 대한 완전한 추적 가능성을 갖춘 첫 번째 평가를 실행했습니다.

!!! caution "텔레메트리는 호출마다 명시적으로 켜야 합니다"
    AI SDK는 `telemetry`에 `deepeval`의 트레이서를 사용하는 `OpenTelemetry` 통합이 나열된 호출에 대해서만 스팬을 내보냅니다. 이를 잊으면 `deepeval`은 호출을 전혀 볼 수 없습니다. 구성은 한 번만 하고, 관심 있는 모든 `generateText` / `streamText`에 `telemetry`를 전달하세요.

## 무엇이 추적되나요

텔레메트리를 활성화한 각 최상위 AI SDK 호출(`generateText`, `streamText`, `generateObject`, `streamObject`)은 **추적**을 만듭니다. 그 안에서 AI SDK의 스팬은 다음과 같이 `deepeval` 스팬 타입에 대응합니다.

| AI SDK 스팬 | `deepeval` 스팬 |
| -------------------------------------------------------- | --------------- |
| `ai.generateText`, `ai.streamText`, `ai.generateObject`, `ai.streamObject` | 에이전트 |
| 이들의 모델 호출(`.doGenerate` / `.doStream`) | LLM |
| `ai.toolCall` | 도구 |

```text
Trace                              ← what the user observes
└── Agent: ai.generateText          ← one generateText(...) call
    ├── LLM: chat gpt-4o-mini        ← model chooses a tool
    ├── Tool: getWeather             ← tool input + output
    └── LLM: chat gpt-4o-mini        ← final answer
```

추적과 그 구성 요소 스팬은 독립적으로 평가할 수 있습니다. 모든 도구 호출은 에이전트와 추적의 `toolsCalled`에도 수집되므로 추적 수준 지표가 도구 사용에 대해 추론할 수 있습니다. `nextAgentSpan` / `nextLlmSpan` / `nextToolSpan`으로 에이전트 / LLM / 도구 지표를 준비하거나, `evalsIterator`의 추적 수준 지표로 전체 실행에 점수를 매기세요. 임베딩 호출은 추적되지 않습니다.

## 평가 실행하기

AI SDK 앱에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서(Vitest)

`toPass()` 매처를 사용하세요. 골든이 대상이고, `task`는 골든에 대해 판단할 추적을 만들어 냅니다. 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

```typescript title="ai-sdk-agent.test.ts"
import { it, expect } from "vitest";
import { EvaluationDataset, Golden } from "deepeval/dataset";
import { TaskCompletionMetric } from "deepeval/metrics";
import { ask } from "./ai-sdk-agent";
import "deepeval/vitest";

const dataset = new EvaluationDataset({
  goldens: [
    new Golden({ input: "What's the weather in Tokyo?" }),
    new Golden({ input: "What's the weather in London?" }),
  ],
});

it.each(dataset.goldens as Golden[])(
  "completes the weather task",
  async (golden) => {
    await expect(golden).toPass([new TaskCompletionMetric()], {
      task: (g) => ask(g.input),
    });
  },
);
```

다음과 같이 실행하세요.

```bash
npx deepeval test run ai-sdk-agent.test.ts
```

### 스크립트에서

`EvaluationDataset` + `evalsIterator(...)`를 사용하세요. 각 `Golden`은 AI SDK 실행 하나가 되며, 이터레이터에 전달한 지표는 그 결과로 나온 추적에 종단 간으로 점수를 매깁니다.

```typescript title="ai-sdk-agent.ts"
const dataset = new EvaluationDataset({
  goldens: [
    new Golden({ input: "What's the weather in Tokyo?" }),
    new Golden({ input: "What's the weather in London?" }),
  ],
});

for await (const golden of dataset.evalsIterator({
  metrics: [new TaskCompletionMetric()],
})) {
  await ask((golden as Golden).input);
}
```

!!! note "평가는 스팬을 자동으로 프로세스 안에 유지합니다"
    `evalsIterator()`나 `toPass()`가 실행되는 동안 `deepeval`은 지표가 읽을 수 있도록 스팬을 프로세스 안에서 수집합니다. 평가 밖에서는 `CONFIDENT_API_KEY`가 있으면 스팬을 OTLP로 Confident AI에 내보냅니다.

## 에이전트 궤적 평가하기

AI SDK의 경우 궤적 평가는 순서가 있는 전체 생성/도구 루프 추적, 즉 루트 생성과 해당하는 모든 모델, 도구, 리트리버 스팬에 실행 순서대로 점수를 매깁니다. 별도의 에이전트 스팬은 없습니다. 이는 최종 응답만 판단하는 출력 전용 평가나 전체 도구 루프를 고려하지 않고 스팬 하나에 점수를 매기는 구성 요소 평가와 다릅니다.

`evalsIterator(...)`에 궤적 지표를 전달한 다음, 골든마다 한 번씩 위에서 계측한 `ask(...)` 함수를 호출하세요. 그 `telemetry` 구성이 생성과 도구 루프를 하나의 추적 안에 유지합니다.

```typescript title="ai-sdk-agent.ts"
import {
  TaskCompletionMetric,
  StepEfficiencyMetric,
  PlanAdherenceMetric,
} from "deepeval/metrics";
...

const trajectoryMetrics = [
  new TaskCompletionMetric(),
  new StepEfficiencyMetric(),
  new PlanAdherenceMetric(),
];

for await (const golden of dataset.evalsIterator({
  metrics: trajectoryMetrics,
})) {
  await ask((golden as Golden).input);
}
```

지표 선택과 CI/CD 패턴은 [궤적 평가 가이드](../../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 궤적 점수를 더 좁은 수준에서 진단하려면 아래의 개별 구성 요소에 지표를 적용하세요.

## 구성 요소에 지표 적용하기

`evalsIterator`에 `metrics=[...]`를 전달하면 전체 AI SDK 실행을 평가합니다. 대신 구성 요소를 평가하려면 프로세서가 여는 다음 스팬에 지표를 준비하세요.

### LLM 호출

호출을 `nextLlmSpan(...)`으로 감싸세요. 프로세서는 준비된 지표를 콜백 안에서 여는 **첫 번째 LLM 스팬**에 적용하며, 이는 일반적으로 루트 `ai.generateText` / `ai.streamText` 스팬입니다.

```typescript title="ai-sdk-agent.ts"
import { AnswerRelevancyMetric } from "deepeval/metrics";
import { nextLlmSpan } from "deepeval/tracing";
...

for await (const golden of dataset.evalsIterator()) {
  await nextLlmSpan({ metrics: [new AnswerRelevancyMetric()] }, () =>
    ask((golden as Golden).input),
  );
}
```

!!! caution "실행당 일회성"
    `nextLlmSpan`은 AI SDK가 콜백 안에서 여는 **첫 번째** LLM 스팬의 구성을 준비합니다. 같은 `generateText`의 이후 모델 단계, 즉 도구를 선택하는 `doGenerate`와 그 뒤 최종 답변을 만드는 `doGenerate`는 이를 받지 못합니다. 모든 모델 호출에 점수를 매기려면 대신 `setTracingContext(...)`를 사용하거나, `evalsIterator({ metrics: [...] })`의 추적 수준 지표로 실행에 종단 간으로 점수를 매기세요.

### 도구 호출

도구의 `execute` 본문 안에서는 여러분의 코드가 **곧** 도구 스팬이므로 `updateCurrentSpan(...)`으로 접근하세요.

```typescript title="ai-sdk-agent.ts"
import { updateCurrentSpan } from "deepeval/tracing";
import { tool } from "ai";
import { z } from "zod";
...

const getWeather = tool({
  description: "Get the current weather for a city.",
  inputSchema: z.object({ city: z.string() }),
  execute: async ({ city }) => {
    updateCurrentSpan({
      metadata: { operation: "getWeather" },
    });
    return {
      weather: city.toLowerCase() === "tokyo" ? "Sunny, 72F" : "Rainy, 55F",
    };
  },
});
```

`nextToolSpan(...)`은 `nextLlmSpan`과 같은 일회성 의미로 도구 바깥에서 같은 필드를 준비합니다.

## 추적 및 스팬 데이터 사용자 지정하기

AI SDK가 스팬 생명 주기를 담당하므로 사용자 지정은 구성 시점이나 스팬 준비 경계에서 이루어집니다.

- 모든 추적에 적용되는 기본값에는 `configureAiSdkTracing({...})`을 사용하세요.
- AI SDK가 여는 다음 스팬에 구성 요소 수준 필드를 준비하려면 `nextAgentSpan(...)` / `nextLlmSpan(...)` / `nextToolSpan(...)`을 사용하세요.
- 코드가 이미 스팬 위에 있는 도구 본문 안에서는 `updateCurrentSpan(...)` / `updateCurrentTrace(...)`를 사용하세요.

구성 수준 기본값은 다음과 같습니다.

```typescript title="ai-sdk-agent.ts"
const tracer = configureAiSdkTracing({
  name: "weather-app",
  environment: "development",
});
```

## 고급 패턴

### `setTracingContext`로 일치하는 모든 스팬에 점수 매기기

`next*Span(...)`이 일회성인 반면 `setTracingContext(...)`는 범위 전체에 적용됩니다. 즉, 콜백 안에서 일치하는 **모든** 스팬에 적용됩니다. 도구 루프가 모델을 여러 번 호출하고 그 모두에 점수를 매기고 싶을 때 사용하세요.

```typescript title="ai-sdk-agent.ts"
import { AnswerRelevancyMetric, ToolCorrectnessMetric } from "deepeval/metrics";
import { setTracingContext } from "deepeval/tracing";
...

await setTracingContext(
  {
    llmSpanContext: {
      metrics: [new AnswerRelevancyMetric()],
      toolsMetrics: [new ToolCorrectnessMetric()],
    },
  },
  () => ask("What's the weather in Tokyo?"),
);
```

`toolsMetrics`는 `llmSpanContext`에 선언하지만 범위 안의 도구 스팬을 대상으로 합니다.

### 스트리밍

`streamText` / `streamObject`는 스트리밍이 아닌 대응 함수와 같은 스팬 타입을 만듭니다. 스팬이 완전한 출력과 함께 끝날 수 있도록 스트림을 끝까지 소비하세요.

```typescript title="ai-sdk-agent.ts"
import { streamText } from "ai";
...

const { textStream } = streamText({
  model: openai("gpt-4o-mini"),
  prompt: "Count from 1 to 5.",
  telemetry,
});

for await (const chunk of textStream) {
  // consume chunks so the span completes
}
```

## API 참고 문서

`configureAiSdkTracing({...})`은 다음 옵션을 받으며, `@ai-sdk/otel`의 `OpenTelemetry` 통합에 전달할 OpenTelemetry `Tracer`를 반환합니다.

| 필드 | 타입 | 설명 |
| ----------------------- | --------- | --------------------------------------------------------------------------- |
| `name` | `string` | 기본 추적 이름. |
| `environment` | `string` | 추적 환경. 예: `"development"` 또는 `"production"`. |

다음도 내보냅니다.

- `forceFlush()` - 대기 중인 스팬이 전송될 때까지 기다립니다(평가 밖에서 프로세스가 종료되기 전에 유용함).

네이티브 추적 헬퍼(`observe`, `updateCurrentTrace`, `updateCurrentSpan`, `nextLlmSpan`)는 [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "AI SDK 앱을 로컬에서 평가하려면 API 키가 필요한가요?"
    아니요. `CONFIDENT_API_KEY`가 없어도 `deepeval`은 모든 스팬을 프로세스 안에서 수집하므로 지표, 데이터셋, `evalsIterator()`, `toPass()`가 모두 작동합니다. 키로 얻는 것은 한 가지, 추적을 Confident AI에 업로드하는 기능입니다.

??? question "스팬이 하나도 보이지 않는 이유는 무엇인가요?"
    AI SDK 텔레메트리는 명시적으로 켜야 합니다. `configureAiSdkTracing(...)`을 한 번 호출했는지, 그 트레이서를 `generateText` / `streamText` 호출의 `telemetry`에 있는 `@ai-sdk/otel`의 `OpenTelemetry` 통합에 전달했는지 확인하세요. 그렇지 않으면 AI SDK는 스팬을 내보내지 않습니다.

??? question "AI SDK 앱의 지표를 CI/CD 게이트로 사용할 수 있나요?"
    네. Vitest 테스트에서 `expect(golden).toPass([...], { task: (g) => ask(g.input) })`를 사용하고 `npx deepeval test run`을 실행하면 지표가 실패할 때 빌드도 실패합니다.

??? question "이것은 Vercel AI SDK 모델 페이지와 같은 내용인가요?"
    아니요. 이 페이지는 추적과 평가를 위해 앱의 `generateText` / 도구 / 임베딩을 계측합니다. [모델 페이지](../models/ai-sdk.md)는 AI SDK `LanguageModel`을 지표의 심사자(`AISDKModel`)로 감쌉니다.

??? question "운영 환경에서 AI SDK 앱을 모니터링할 수 있나요?"
    네. `configureAiSdkTracing(...)`을 등록된 상태로 유지하고, 각 호출에 `telemetry`를 전달하고, 도구에서 `updateCurrentTrace(...)`로 `threadId`를 설정하세요. [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 운영 추적을 표시합니다.
