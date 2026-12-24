<!-- 원문: https://deepeval.com/integrations/frameworks/mastra | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Mastra

`Native` `CicdEvals` `Traceability`

[Mastra](https://mastra.ai/)는 에이전트, 도구, 워크플로를 만들기 위한 TypeScript 프레임워크이며, 에이전트가 수행하는 모든 단계에 대해 스팬을 내보내는 자체 관측성 계층을 갖추고 있습니다.

`deepeval` 통합은 그 관측성 계층에 `DeepEvalExporter`를 연결합니다. Mastra 앱을 다시 작성하지 않아도 모든 에이전트 실행, 모델 생성, 도구 호출, RAG 작업이 살펴보고 평가할 수 있는 스팬이 됩니다.

```text
mastra_agent · deepeval

$ npx deepeval test run mastra-agent.test.ts

● mastra_agent

└─ Weather Agent  Task Completion  0.96  180ms
   ├─ gpt-4o-mini · chooseTool  G-Eval  0.44  62ms
   ├─ getWeather(city="Tokyo")  18ms
   └─ gpt-4o-mini · finalAnswer  Answer Relevancy  0.95  74ms

Trace score  0.78   ·   2/3 metrics passed
```

`deepeval`의 Mastra 통합을 사용하면 다음을 할 수 있습니다.

- **모든 에이전트 실행 추적** - `Mastra` 인스턴스에 익스포터를 한 번 등록하면 모든 `generate(...)` 호출이 추적을 만듭니다.
- 해당하는 모든 에이전트, LLM, 도구, 리트리버 스팬에 걸친 **순서가 있는 전체 [에이전트 궤적](../../docs/evaluation-trajectory-based-llm-evals.md) 평가**.
- 어떤 `deepeval` 지표로든 **추적이나 개별 구성 요소 평가**.
- **스크립트나 CI/CD에서 평가 실행** - 같은 익스포터, 다른 실행 위치.
- 익스포터 구성, Mastra의 요청별 `tracingOptions`, `deepeval`의 스팬 준비 헬퍼를 통해 **추적 및 스팬 데이터 사용자 지정**.

## 버전 호환성

!!! warning "호환성 근거"
    과거 버전 대응 관계는 제공되지 않습니다. 아래 조합은 CI에서 테스트한 정확한 버전입니다.

| Mastra 패키지 | 호환되는 `deepeval` 버전 |
| --- | --- |
| `@mastra/core==1.51.0`; `@mastra/observability==1.16.1` | `0.9.11` |

## 시작하기

### 설치

```bash
npm install -D deepeval @mastra/core @mastra/observability
```

로컬에서 평가하는 데는 Confident AI 계정이 필요 없습니다. 추적은 어느 쪽이든 프로세스 안에서 만들어지며 `CONFIDENT_API_KEY`는 업로드만 추가하므로, 공유 대시보드에서도 추적을 보고 싶을 때 `npx deepeval login`을 실행하세요.

### 계측하고 평가하기

`Mastra` 인스턴스의 `Observability` 구성에 `DeepEvalExporter`를 등록한 다음, 에이전트로 골든을 실행하세요.

```typescript title="mastra-agent.ts"
import { Observability } from "@mastra/observability";
import { createTool } from "@mastra/core/tools";
import { Mastra } from "@mastra/core/mastra";
import { Agent } from "@mastra/core/agent";
import { z } from "zod";

import { DeepEvalExporter } from "deepeval/integrations/mastra";
import { EvaluationDataset, Golden } from "deepeval/dataset";
import { TaskCompletionMetric } from "deepeval/metrics";

const getWeather = createTool({
  id: "getWeather",
  description: "Get the current weather for a city.",
  inputSchema: z.object({ city: z.string() }),
  outputSchema: z.object({ weather: z.string() }),
  execute: async ({ city }) => ({
    weather: city.toLowerCase() === "tokyo" ? "Sunny, 72F" : "Rainy, 55F",
  }),
});

const weatherAgent = new Agent({
  id: "weather-agent",
  name: "Weather Agent",
  instructions: "Always use getWeather, then reply in one sentence.",
  model: "openai/gpt-4o-mini",
  tools: { getWeather },
});

const mastra = new Mastra({
  agents: { weatherAgent },
  observability: new Observability({
    configs: {
      deepeval: {
        serviceName: "weather-app",
        exporters: [new DeepEvalExporter()],
      },
    },
  }),
});

const ask = (question: string) =>
  mastra.getAgent("weatherAgent").generate(question);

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

완료되었습니다 ✅. `deepeval`로 Mastra에 대한 완전한 추적 가능성을 갖춘 첫 번째 평가를 실행했습니다.

## 무엇이 추적되나요

모든 Mastra 실행은 **추적**, 즉 사용자가 관찰하는 종단 간 단위를 만듭니다. 그 안에서 Mastra가 내보내는 각 스팬은 다음과 같이 일치하는 `deepeval` 스팬 타입에 대응합니다.

| Mastra 스팬 타입 | `deepeval` 스팬 |
| ---------------------------------------------------------------------- | --------------- |
| `AGENT_RUN`, `WORKFLOW_RUN` | 에이전트 |
| `MODEL_GENERATION`                                                       | LLM             |
| `TOOL_CALL`, `MCP_TOOL_CALL`, `PROVIDER_TOOL_CALL`, `CLIENT_TOOL_CALL` | 도구 |
| `RAG_EMBEDDING`, `RAG_VECTOR_OPERATION` | 리트리버 |
| 그 밖의 모든 것 | 사용자 지정 |

```text
Trace                            ← what the user observes
└── Agent: Weather Agent          ← one generate(...) call
    ├── LLM: gpt-4o-mini         ← component span: model chooses a tool
    ├── Tool: getWeather         ← component span: tool input + output
    └── LLM: gpt-4o-mini         ← component span: final answer
```

추적과 그 구성 요소 스팬은 독립적으로 평가할 수 있습니다. 스트리밍 청크 스팬(`MODEL_CHUNK`)과 Mastra의 지속 시간이 0인 이벤트 스팬은 잡음이 되지 않도록 버리며, 모든 도구 호출은 추적의 `toolsCalled`에도 수집되므로 추적 수준 지표가 도구 사용에 대해 추론할 수 있습니다.

## 평가 실행하기

Mastra 앱에 대한 평가를 실행할 수 있는 곳은 두 가지입니다. 결과를 어디에서 보고 싶은지에 따라 선택하세요. 개발 중에는 터미널, 통과/실패 게이트로는 CI 파이프라인입니다.

### CI/CD에서(Vitest)

`toPass()` 매처를 사용하세요. 골든이 대상이고, `task`는 골든에 대해 판단할 추적을 만들어 냅니다. 지표가 실패하면 테스트가 실패하고 빌드도 실패합니다.

```typescript title="mastra-agent.test.ts"
import { it, expect } from "vitest";
import { EvaluationDataset, Golden } from "deepeval/dataset";
import { TaskCompletionMetric } from "deepeval/metrics";
import { ask } from "./mastra-agent";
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
npx deepeval test run mastra-agent.test.ts
```

### 스크립트에서

`EvaluationDataset` + `evalsIterator(...)`를 사용하세요. 각 `Golden`은 Mastra 실행 하나가 되며, 이터레이터에 전달한 지표는 그 결과로 나온 추적에 종단 간으로 점수를 매깁니다.

```typescript title="mastra-agent.ts"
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

await mastra.observability.shutdown();
```

!!! note "평가 중에는 플러시할 필요가 없습니다"
    Mastra는 자체 버스에서 스팬 이벤트를 전달하므로 `await generate(...)`가 이미 반환된 뒤에 도착할 수 있습니다. `evalsIterator()`와 `toPass()`는 모두 점수를 매기기 전에 익스포터가 안정될 때까지 기다리므로, 평가 안에서는 수동으로 플러시할 필요가 없습니다. 평가 밖, 예를 들어 즉시 종료되는 운영 스크립트에서는 프로세스가 종료되기 전에 대기 중인 스팬이 내보내지도록 `await mastra.observability.shutdown()`으로 끝내세요.

## 에이전트 궤적 평가하기

궤적 평가는 순서가 있는 전체 Mastra 추적, 즉 에이전트 실행과 해당하는 모든 LLM, 도구, 리트리버 스팬에 Mastra가 만든 순서대로 점수를 매깁니다. 이는 최종 응답만 판단하는 출력 전용 평가나 전체 실행 경로를 고려하지 않고 개별 스팬에 점수를 매기는 구성 요소 평가와 다릅니다.

`evalsIterator(...)`에 궤적 지표를 전달한 다음, 골든마다 한 번씩 계측된 Mastra 에이전트를 호출하세요. 점수 매기기 콜백은 `generate(...)`가 만드는 Mastra 소유의 추적 안에 두고, 호출을 `observe(...)`로 감싸지 마세요.

```typescript title="mastra-agent.ts"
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
  await mastra.getAgent("weatherAgent").generate((golden as Golden).input);
}
```

지표 선택과 CI/CD 패턴은 [궤적 평가 가이드](../../docs/evaluation-trajectory-based-llm-evals.md)를 참고하세요. 궤적 점수를 더 좁은 수준에서 진단하려면 아래의 개별 구성 요소에 지표를 적용하세요.

## 구성 요소에 지표 적용하기

`evalsIterator`에 `metrics=[...]`를 전달하면 전체 Mastra 실행을 평가합니다. 대신 구성 요소를 평가하려면 Mastra가 해당 구성 요소를 만드는 곳에 지표를 붙이세요.

### 에이전트 스팬(하위 에이전트)

호출을 `nextAgentSpan(...)`으로 감싸세요. 익스포터는 준비된 구성을 콜백 안에서 여는 **첫 번째 에이전트 스팬**에 적용합니다. 하위 에이전트나 워크플로 단계에 따로 점수를 매길 때 유용합니다.

```typescript title="mastra-agent.ts"
import { TaskCompletionMetric } from "deepeval/metrics";
import { nextAgentSpan } from "deepeval/tracing";
...

for await (const golden of dataset.evalsIterator()) {
  await nextAgentSpan({ metrics: [new TaskCompletionMetric()] }, () =>
    ask((golden as Golden).input),
  );
}
```

### LLM 호출

호출을 `nextLlmSpan(...)`으로 감싸세요. 익스포터는 준비된 구성을 콜백 안에서 여는 **첫 번째 LLM 스팬**에 적용하며, 같은 실행의 이후 모델 생성에는 아무것도 적용되지 않습니다.

```typescript title="mastra-agent.ts"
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
    `nextLlmSpan`은 Mastra가 콜백 안에서 여는 **첫 번째** LLM 스팬의 구성을 준비합니다. 같은 실행의 이후 모델 생성, 즉 도구를 선택하는 턴과 그 뒤 최종 답변을 만드는 턴은 이를 받지 못합니다. 모든 모델 호출에 점수를 매기려면 대신 `setTracingContext(...)`를 사용하거나, `evalsIterator({ metrics: [...] })`의 추적 수준 지표로 실행에 종단 간으로 점수를 매기세요.

### 도구 호출

Mastra 도구 본문 안에서는 코드가 **곧** 도구 스팬이므로 `updateCurrentSpan(...)`으로 직접 접근하세요. 호출별로 `expectedTools`를 제공할 수 있는 유일한 곳이며, 이를 대신 추론할 수 있는 것은 없습니다.

```typescript title="mastra-agent.ts"
import { ToolCorrectnessMetric } from "deepeval/metrics";
import { updateCurrentSpan } from "deepeval/tracing";
import { ToolCall } from "deepeval/test-case";
...

const getWeather = createTool({
  id: "getWeather",
  description: "Get the current weather for a city.",
  inputSchema: z.object({ city: z.string() }),
  outputSchema: z.object({ weather: z.string() }),
  execute: async ({ city }) => {
    updateCurrentSpan({
      metrics: [new ToolCorrectnessMetric()],
      toolsCalled: [new ToolCall({ name: "getWeather", inputParameters: { city } })],
      expectedTools: [new ToolCall({ name: "getWeather" })],
    });

    return { weather: city.toLowerCase() === "tokyo" ? "Sunny, 72F" : "Rainy, 55F" };
  },
});
```

`nextToolSpan(...)`은 `nextLlmSpan`과 같은 일회성 의미로 도구 바깥에서 같은 필드를 준비합니다. 지표가 아니라 추적 가능성과 메타데이터만 필요한 결정론적 도구에 권장합니다.

### 검색기 호출

Mastra의 RAG 임베딩과 벡터 작업 스팬은 리트리버 스팬이 되므로, `nextRetrieverSpan(...)`은 콜백 안의 첫 번째 리트리버 스팬에 지표를 준비합니다.

```typescript title="mastra-agent.ts"
import { ContextualRelevancyMetric } from "deepeval/metrics";
import { nextRetrieverSpan } from "deepeval/tracing";
...

for await (const golden of dataset.evalsIterator()) {
  await nextRetrieverSpan({ metrics: [new ContextualRelevancyMetric()] }, () =>
    ask((golden as Golden).input),
  );
}
```

## 추적 및 스팬 데이터 사용자 지정하기

Mastra가 스팬 생명 주기를 담당하므로 사용자 지정은 익스포터나 스팬 준비 경계에서 이루어집니다.

- 익스포터가 만드는 모든 추적에 적용되는 기본값에는 `new DeepEvalExporter({...})`를 사용하세요.
- 호출마다 바뀌는 값에는 Mastra의 요청별 `tracingOptions`를 사용하세요. 이 값은 익스포터의 기본값을 **재정의**합니다.
- Mastra가 여는 다음 스팬에 구성 요소 수준 필드를 준비하려면 `nextAgentSpan(...)` / `nextLlmSpan(...)` / `nextToolSpan(...)` / `nextRetrieverSpan(...)`을 사용하세요.
- 코드가 이미 스팬 위에 있는 도구 본문 안에서는 `updateCurrentSpan(...)`을 사용하세요.

익스포터 수준 기본값은 다음과 같습니다.

```typescript title="mastra-agent.ts"
const exporter = new DeepEvalExporter({
  name: "weather-app",
  environment: "development",
  tags: ["mastra", "weather"],
  metadata: { team: "support" },
});
```

루트 스팬의 `metadata`와 `tags`에서 읽는 요청별 컨텍스트는 다음과 같습니다.

```typescript title="mastra-agent.ts"
await mastra.getAgent("weatherAgent").generate("What's the weather in Tokyo?", {
  tracingOptions: {
    metadata: { threadId: "thread-123", team: "growth" },
    tags: ["production"],
  },
});
```

`threadId`와 `traceName`은 추적 필드로 읽히며, `sessionId`는 `threadId`의 별칭으로 받아들여집니다. 그 밖의 모든 키는 추적의 `metadata`로 넘어가 익스포터 구성이 이미 설정한 내용에 병합됩니다.

## 고급 패턴

### `setTracingContext`로 일치하는 모든 스팬에 점수 매기기

`next*Span(...)`이 일회성인 반면 `setTracingContext(...)`는 범위 전체에 적용됩니다. 즉, 콜백 안에서 일치하는 **모든** 스팬에 적용됩니다. 에이전트가 실행마다 모델을 여러 번 호출하고 그 모두에 점수를 매기고 싶을 때 필요한 것이 바로 이것입니다.

```typescript title="mastra-agent.ts"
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

`toolsMetrics`는 `llmSpanContext`에 선언하지만 범위 안의 도구 스팬을 대상으로 합니다. `agentSpanContext`는 에이전트 스팬에 대해 같은 일을 합니다.

### Mastra 실행은 자체 추적을 소유합니다

콜백 기반 통합과 달리, 익스포터는 바깥쪽 스팬 아래에 중첩하지 않고 각 Mastra 추적 ID마다 **새 추적**을 시작합니다. 따라서 `generate(...)`를 `observe(...)`로 감싸면 중첩된 트리 하나가 아니라 형제 추적 두 개가 만들어지며, `evalsIterator()` / `toPass()`는 콜백이 추적을 둘 이상 만들었다고 경고합니다. 이때 추적 수준 지표는 턴의 출력을 담은 추적만 판단합니다.

그러므로 실행을 감싸는 대신 자체 로직을 Mastra 도구나 워크플로 단계에 넣고, Mastra가 그 부모가 되게 하세요.

## API 참고 문서

`new DeepEvalExporter({...})`는 다음 구성을 받습니다. 각각은 해당 익스포터가 만드는 추적의 기본값입니다.

| 필드 | 타입 | 설명 |
| ------------------------- | ------------------------ | ------------------------------------------------------------------------------------------ |
| `environment` | `string` | 추적 환경. 예: `"development"` 또는 `"production"`. |
| `name` | `string` | 기본 추적 이름. 없으면 Observability 구성의 `serviceName`으로 되돌아갑니다. |
| `tags` | `string[]` | 이 익스포터가 만드는 추적에 적용하는 태그. |
| `metadata` | `Record<string, any>` | 익스포터가 추적을 시작할 때 적용하는 추적 메타데이터. |
| `threadId` | `string` | 관련된 실행을 하나의 추적 스레드로 묶습니다. |
| `debug` | `boolean` | 익스포터 오류를 삼키지 않고 로그로 남깁니다. |

익스포터는 추적 수준 `metrics`를 절대 설정하지 않습니다. 이는 평가의 `evalsIterator({ metrics })`나 `toPass([...])`에서 옵니다.

네이티브 추적 헬퍼(`observe`, `updateCurrentTrace`, `updateCurrentSpan`)는 [추적 참고 문서](../../docs/evaluation-llm-tracing.md)를 참고하세요.

## 자주 묻는 질문

??? question "Mastra 앱을 로컬에서 평가하려면 API 키가 필요한가요?"
    아니요. `DeepEvalExporter`는 모든 스팬을 프로세스 안에서 만들므로 `CONFIDENT_API_KEY`를 설정하지 않아도 지표, 데이터셋, `evalsIterator()`, `toPass()`가 모두 작동합니다. 키로 얻는 것은 한 가지, 추적을 Confident AI에 업로드하는 기능이며, 키가 없으면 `deepeval`은 실행을 실패시키지 않고 그 단계를 건너뜁니다.

??? question "Mastra 실행 안의 하위 에이전트를 평가할 수 있나요?"
    네. Mastra는 `AGENT_RUN`과 `WORKFLOW_RUN`마다 에이전트 스팬을 내보내므로, `nextAgentSpan({ metrics: [...] }, () => ...)`으로 지표를 준비하면 부모를 건드리지 않고 해당 하위 에이전트에만 점수를 매깁니다. 콜백마다 한 번만 적용되므로 모든 에이전트 스팬에 점수를 매기려면 대신 `agentSpanContext`와 함께 `setTracingContext`를 사용하세요.

??? question "Mastra 에이전트의 지표로 CI/CD를 게이트할 수 있나요?"
    네. Vitest 테스트에서 `expect(golden).toPass([...], { task: (g) => ask(g.input) })`를 사용하고 `npx deepeval test run`을 실행하면 지표가 실패할 때 빌드도 실패합니다. 매처는 점수를 매기기 전에 Mastra의 익스포터가 안정될 때까지 기다리므로, 비동기로 전달되는 스팬이 경쟁 상태를 일으키지 않습니다.

??? question "운영 환경에서 Mastra 앱을 모니터링할 수 있나요?"
    네. 익스포터를 등록된 상태로 유지하고 요청마다 `threadId`가 있는 `tracingOptions.metadata`를 전달하세요. [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 Mastra 추적을 표시하며, 이는 바로 다음 `evalsIterator()` 실행을 위한 골든이 될 수 있습니다.
