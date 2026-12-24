<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/experiments | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험

@arizeai/phoenix-client로 실험 실행하기

experiments 모듈은 데이터셋 예제에 대해 작업을 실행하고, 실험 실행을 Phoenix에 기록하며, 일반 실험 평가자나 `@arizeai/phoenix-evals` 평가자로 각 실행을 평가할 수 있습니다.

## 일반적인 두 가지 패턴

평가 로직이 일반 TypeScript라면 `asExperimentEvaluator()`를 사용하세요.

모델 기반 심사가 필요하면 `@arizeai/phoenix-evals` 평가자를 직접 사용하세요.

## 코드 기반 예제

작업 출력을 참조 답변과 비교하거나 결정적 검사를 적용하기만 하려면 `asExperimentEvaluator()`를 사용하세요.

```ts
/* eslint-disable no-console */
import { createDataset } from "@arizeai/phoenix-client/datasets";
import {
  asExperimentEvaluator,
  runExperiment,
} from "@arizeai/phoenix-client/experiments";

async function main() {
  const { datasetId } = await createDataset({
    name: `simple-dataset-${Date.now()}`,
    description: "a simple dataset",
    examples: [
      {
        input: { name: "John" },
        output: { text: "Hello, John!" },
        metadata: {},
      },
      {
        input: { name: "Jane" },
        output: { text: "Hello, Jane!" },
        metadata: {},
      },
      {
        input: { name: "Bill" },
        output: { text: "Hello, Bill!" },
        metadata: {},
      },
    ],
  });

  const experiment = await runExperiment({
    dataset: { datasetId },
    task: async (example) => `hello ${example.input.name}`,
    evaluators: [
      asExperimentEvaluator({
        name: "matches",
        kind: "CODE",
        evaluate: async ({ output, expected }) => {
          const matches = output === expected?.text;
          return {
            label: matches ? "matches" : "does not match",
            score: matches ? 1 : 0,
            explanation: matches
              ? "output matches expected"
              : "output does not match expected",
            metadata: {},
          };
        },
      }),
      asExperimentEvaluator({
        name: "contains-hello",
        kind: "CODE",
        evaluate: async ({ output }) => {
          const matches =
            typeof output === "string" && output.includes("hello");
          return {
            label: matches ? "contains hello" : "does not contain hello",
            score: matches ? 1 : 0,
            explanation: matches
              ? "output contains hello"
              : "output does not contain hello",
            metadata: {},
          };
        },
      }),
    ],
  });

  console.table(experiment.runs);
  console.table(experiment.evaluationRuns);
}

main().catch(console.error);
```

이 패턴은 다음과 같은 경우에 유용합니다.

- 정확한 정답 규칙을 이미 알고 있는 경우
- 빠르고 결정적인 평가가 필요한 경우
- 평가 중에 다른 모델을 호출하고 싶지 않은 경우

## 모델 기반 예제

자동 추적과 심사자로서의 LLM 평가자를 갖춘 모델 기반 실험이 필요하다면 핵심 패턴은 다음과 같습니다.

Phoenix 패키지와 함께 AI SDK 패키지를 설치하세요. `@ai-sdk/otel`은 AI SDK 트레이스를 Phoenix로 보내는 텔레메트리 통합을 제공합니다.

```bash
npm install @arizeai/phoenix-client @arizeai/phoenix-evals ai @ai-sdk/openai @ai-sdk/otel
```

```ts
import { openai } from "@ai-sdk/openai";
import { OpenTelemetry } from "@ai-sdk/otel";
import { createDataset } from "@arizeai/phoenix-client/datasets";
import { runExperiment } from "@arizeai/phoenix-client/experiments";
import type { ExperimentTask } from "@arizeai/phoenix-client/types/experiments";
import { createClassificationEvaluator } from "@arizeai/phoenix-evals";
import { generateText } from "ai";

const model = openai("gpt-4o-mini");

const main = async () => {
  const answersQuestion = createClassificationEvaluator({
    name: "answersQuestion",
    model,
    promptTemplate:
      "Does the following answer the user's question: <question>{{input.question}}</question><answer>{{output}}</answer>",
    choices: {
      correct: 1,
      incorrect: 0,
    },
  });

  const dataset = await createDataset({
    name: "correctness-eval",
    description: "Evaluate the correctness of the model",
    examples: [
      {
        input: {
          question: "Is ArizeAI Phoenix Open-Source?",
          context: "ArizeAI Phoenix is Open-Source.",
        },
      },
      // ... more examples
    ],
  });

  const task: ExperimentTask = async (example) => {
    if (typeof example.input.question !== "string") {
      throw new Error("Invalid input: question must be a string");
    }
    if (typeof example.input.context !== "string") {
      throw new Error("Invalid input: context must be a string");
    }

    // The per-call `@ai-sdk/otel` integration traces this call through the
    // experiment's tracer provider that runExperiment mounts while tasks run.
    return generateText({
      model,
      instructions: `You answer questions based on this context: ${example.input.context}`,
      prompt: example.input.question,
      telemetry: { integrations: [new OpenTelemetry()] },
    }).then((response) => {
      if (typeof response.text === "string") {
        return response.text;
      }
      throw new Error("Invalid response: text is required");
    });
  };

  const experiment = await runExperiment({
    experimentName: "answers-question-eval",
    experimentDescription:
      "Evaluate the ability of the model to answer questions based on the context",
    dataset,
    task,
    evaluators: [answersQuestion],
    repetitions: 3,
  });

  console.log(experiment.id);
  console.log(Object.values(experiment.runs).length);
  console.log(experiment.evaluationRuns?.length ?? 0);
};

main().catch(console.error);
```

## 이 예제가 보여 주는 것

- `createDataset()`은 실험이 실행될 데이터셋을 만들거나 재사용합니다(이름을 기준으로 업서트합니다)
- `task`는 전체 데이터셋 예제 객체를 받습니다
- `generateText()`는 Phoenix가 실험에 연결하는 트레이스를 내보냅니다. 호출이 `telemetry.integrations`를 통해 `@ai-sdk/otel` 통합을 전달하기 때문이며, 이 통합이 없으면 AI SDK 스팬이 Phoenix에 전혀 도달하지 않습니다
- `@arizeai/phoenix-evals`의 `createClassificationEvaluator()`는 `runExperiment()`에 직접 전달할 수 있습니다
- `runExperiment()`는 작업 실행과 평가 실행을 모두 Phoenix에 기록합니다

## 작업 입력

`runExperiment()`는 `example.input`만이 아니라 전체 데이터셋 예제로 작업을 호출합니다.

따라서 작업은 보통 다음을 읽어야 합니다.

- 작업 입력은 `example.input`
- 참조 답변은 `example.output`
- 추가 컨텍스트는 `example.metadata`

위 예제에서 작업은 응답을 생성하기 전에 `example.input.question`과 `example.input.context`를 검증합니다.

## 평가자 입력

평가자는 실행될 때 다음 필드를 가진 정규화된 객체를 받습니다.

| 필드 | 설명 |
|---|---|
| `input` | 데이터셋 예제의 `input` 객체 |
| `output` | 해당 실행의 작업 출력 |
| `expected` | 데이터셋 예제의 `output` 객체 |
| `metadata` | 데이터셋 예제의 `metadata` 객체 |
| `traceId` | 작업 실행의 OpenTelemetry 트레이스 ID(선택 사항, `string \| null`) |

`createClassificationEvaluator()` 프롬프트가 `{{input.question}}`과 `{{output}}`을 참조할 수 있는 이유가 이것입니다.

`asExperimentEvaluator()`로 만든 코드 기반 평가자에서는 같은 필드를 `evaluate({ input, output, expected, metadata, traceId })` 안에서 사용할 수 있습니다.

## 기준 분류 평가자

`choices`로 기준 목록을 지정한 `createClassificationEvaluator()` 평가자는 모든 기준에 한 번의 요청으로 답합니다. [여러 기준 분류하기](../phoenix-evals/classification.md#classify-multiple-criteria)를 참고하세요.

`runExperiment()`, `evaluateExperiment()`, `resumeEvaluation()`은 각 기준을 해당 기준의 이름을 가진 별도의 평가로 기록합니다.

- 평가자가 분류할 수 없는 기준은 점수와 레이블 없이 기록됩니다. 설명에는 실패 이유가, `metadata.failure_kind`에는 실패 종류가 들어갑니다.
- 평가자가 예외를 던지면 각 기준에 오류가 기록됩니다.
- `resumeEvaluation()`은 하나 이상의 기준 평가가 없거나 오류가 있으면 평가자를 다시 실행합니다. 이때 모든 기준을 다시 기록합니다.
- `failure_kind`와 함께 기록된 기준은 완료된 것으로 간주되므로 `resumeEvaluation()`이 다시 실행하지 않습니다.

`getExperimentEvaluators()`는 기준 분류 평가자를 거부합니다. 이 평가자는 평가를 둘 이상 기록하기 때문입니다.

## 트레이스 기반 평가

각 작업 실행은 OpenTelemetry 트레이스 ID를 캡처합니다. 평가자는 `traceId`를 사용해 Phoenix에서 작업의 스팬을 가져와 실행 궤적을 평가할 수 있습니다. 예를 들어 특정 도구 호출이 이루어졌는지 확인하거나 중간 단계를 살펴볼 수 있습니다.

이 패턴은 `runExperiment()` 다음의 별도 단계로 `evaluateExperiment()`를 사용할 때 가장 잘 작동합니다. 그래야 평가자가 스팬을 쿼리하기 전에 모든 작업 스팬이 Phoenix에 수집됩니다.

`traceTool` 같은 헬퍼로 작업 코드를 추적하려면 `@arizeai/phoenix-client`와 함께 `@arizeai/phoenix-otel`을 설치하세요.

```bash
npm install @arizeai/phoenix-client @arizeai/phoenix-otel
```

```ts
import { createClient } from "@arizeai/phoenix-client";
import { createDataset } from "@arizeai/phoenix-client/datasets";
import {
  asExperimentEvaluator,
  evaluateExperiment,
  runExperiment,
} from "@arizeai/phoenix-client/experiments";
import { getSpans } from "@arizeai/phoenix-client/spans";
import { traceTool } from "@arizeai/phoenix-otel";

const client = createClient();

const { datasetId } = await createDataset({
  client,
  name: "tool-call-dataset",
  description: "Questions that require tool use",
  examples: [
    {
      input: { question: "What is the weather in San Francisco?" },
      output: { expectedTool: "getWeather" },
      metadata: {},
    },
  ],
});

// Step 1: Run the experiment with traced tool calls
const experiment = await runExperiment({
  client,
  dataset: { datasetId },
  setGlobalTracerProvider: true,
  task: async (example) => {
    // traceTool wraps a function with a TOOL span
    const getWeather = traceTool(
      ({ location }: { location: string }) => ({
        location,
        temperature: 72,
        condition: "sunny",
      }),
      { name: "getWeather" }
    );

    const city = (example.input.question as string).match(/in (.+)\?/)?.[1];
    const result = getWeather({ location: city ?? "Unknown" });
    return `The weather in ${result.location} is ${result.temperature}F.`;
  },
});

const projectName = experiment.projectName!;

// Step 2: Evaluate using traceId to inspect the task's spans
const evaluated = await evaluateExperiment({
  client,
  experiment,
  evaluators: [
    asExperimentEvaluator({
      name: "has-expected-tool-call",
      kind: "CODE",
      evaluate: async ({ traceId, expected }) => {
        if (!traceId) {
          return { label: "no trace", score: 0 };
        }

        // Fetch TOOL spans from this task's trace
        const { spans: toolSpans } = await getSpans({
          client,
          project: { projectName },
          traceIds: [traceId],
          spanKind: "TOOL",
        });

        const expectedTool = (expected as { expectedTool?: string })
          ?.expectedTool;
        const toolNames = toolSpans.map((s) => s.name);
        const found = toolNames.some((name) => name.includes(expectedTool!));

        return {
          label: found ? "tool called" : "no tool call",
          score: found ? 1 : 0,
          explanation: found
            ? `Found: ${toolNames.join(", ")}`
            : `Expected "${expectedTool}" but found none`,
        };
      },
    }),
  ],
});
```

핵심 사항은 다음과 같습니다.

- `traceTool`이나 다른 OTel 계측에서 나온 자식 스팬이 작업과 같은 트레이스에 들어가도록 `runExperiment()`에 `setGlobalTracerProvider: true`를 사용하세요
- 쿼리하기 전에 스팬이 수집되도록 `evaluateExperiment()`를 별도 단계로 사용하세요
- 작업 트레이스에서 특정 스팬을 가져오려면 `traceIds` 및 `spanKind` 필터와 함께 `getSpans()`를 사용하세요
- 드라이 런 모드에서는 실제 트레이스가 기록되지 않으므로 `traceId`가 `null`입니다

## `runExperiment()`의 반환값

반환되는 객체에는 실험 메타데이터와 함께 실행에서 나온 작업 결과와 평가 결과가 들어 있습니다.

- `experiment.id`는 Phoenix의 실험 ID입니다
- `experiment.projectName`은 작업 트레이스를 받은 Phoenix 프로젝트입니다
- `experiment.runs`는 실행 ID를 작업 실행 객체에 매핑한 맵입니다
- `experiment.evaluationRuns`에는 평가자를 제공한 경우 평가자 결과가 들어 있습니다

## 후속 헬퍼

후속 워크플로에는 다음 익스포트를 사용하세요.

- `createExperiment`
- `getExperiment`
- `getExperimentInfo`
- `getExperimentRuns`
- `listExperiments`
- `resumeExperiment`
- `resumeEvaluation`
- `deleteExperiment`

## 추적 동작

`runExperiment()`는 실험 중에 작업 스팬과 평가자 스팬이 Phoenix에 표시되도록 작업 실행을 위한 트레이서 제공자를 등록할 수 있습니다. 전역 추적이 활성화되어 있을 때 AI SDK를 호출하는 작업이 Phoenix로 트레이스를 내보낼 수 있는 이유가 이것입니다.
