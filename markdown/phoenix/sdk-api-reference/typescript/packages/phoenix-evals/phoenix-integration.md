<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/phoenix-integration | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Phoenix 통합

Phoenix 실험과 함께 @arizeai/phoenix-evals 사용하기

평가자 기반 실험을 실행하고 태스크 트레이스와 평가 결과를 모두 Phoenix에 저장하려면 `@arizeai/phoenix-evals`를 `@arizeai/phoenix-client`와 함께 사용하세요.

## 예제

```ts
import { openai } from "@ai-sdk/openai";
import { createFaithfulnessEvaluator } from "@arizeai/phoenix-evals";
import { createDataset } from "@arizeai/phoenix-client/datasets";
import {
  asExperimentEvaluator,
  runExperiment,
} from "@arizeai/phoenix-client/experiments";

await createDataset({
  name: "support-eval",
  description: "Support questions with expected answers",
  examples: [
    {
      input: {
        question: "Is Phoenix open source?",
        context: "Phoenix is open source.",
      },
      output: {
        answer: "Phoenix is open source.",
      },
    },
  ],
});

const faithfulness = createFaithfulnessEvaluator({
  model: openai("gpt-4o-mini"),
});

await runExperiment({
  dataset: { datasetName: "support-eval" },
  task: async ({ question, context }) =>
    `${question} Answer using only this context: ${context}`,
  evaluators: [
    asExperimentEvaluator({
      name: "faithfulness",
      kind: "LLM",
      evaluate: async ({ input, output }) =>
        faithfulness.evaluate({
          input: String(input.question ?? ""),
          context: String(input.context ?? ""),
          output: String(output ?? ""),
        }),
    }),
  ],
});
```

## 각 패키지의 역할

- `@arizeai/phoenix-evals`는 평가자 로직을 만듭니다
- `@arizeai/phoenix-client`는 실험 실행과 저장을 처리합니다
- 함께 사용하면 Phoenix에 평가자 트레이스와 실험 결과가 만들어집니다
