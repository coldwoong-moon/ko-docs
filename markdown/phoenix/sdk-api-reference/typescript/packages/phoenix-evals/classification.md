<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/classification | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 분류

@arizeai/phoenix-evals의 분류 도우미

LLM이 고정된 레이블 집합에서 선택하고 구조화된 설명을 반환하게 하려면 분류 도우미를 사용하세요.

## 분류기 함수 만들기

```ts
import { openai } from "@ai-sdk/openai";
import { createClassifierFn } from "@arizeai/phoenix-evals";

const classify = createClassifierFn({
  model: openai("gpt-4o-mini"),
  choices: { relevant: 1, irrelevant: 0 },
  promptTemplate:
    "Question: {{input}}\nContext: {{context}}\nAnswer: {{output}}\nLabel as relevant or irrelevant.",
});

const result = await classify({
  input: "What is Phoenix?",
  context: "Phoenix is an AI observability platform.",
  output: "Phoenix helps teams inspect traces and experiments.",
});
```

## 결정 모델

모든 내장 평가자를 포함해 어떤 분류 평가자든 OpenAI의 `gpt-6-luna`([Decisions API](https://developers.openai.com/api/docs/guides/decisions)), Google의 `gemini-decision-1`([Decisions API](https://aistudio.google.com/docs/decisions-api)), TypeSafe의 Jev 같은 AI SDK 결정 모델에서 실행할 수 있습니다. 결정 모델은 텍스트를 생성하는 대신 레이블 중 하나를 직접 고르고 각 레이블의 확률을 반환합니다. 채팅 모델 심사자보다 훨씬 빠르고 저렴합니다. OpenAI에는 `@ai-sdk/openai` 4.0.89 이상을, Google에는 `@ai-sdk/google` 4.0.118 이상을 사용하세요.

```ts
import { openai } from "@ai-sdk/openai";
import { createCorrectnessEvaluator } from "@arizeai/phoenix-evals";

const correctness = createCorrectnessEvaluator({
  model: openai.decisionModel("gpt-6-luna"),
});

const result = await correctness.evaluate({
  input: "What is the capital of Australia?",
  output: "Sydney.",
});
// {
//   label: "incorrect",
//   score: 0,
//   metadata: {
//     probabilities: { correct: 0.02, incorrect: 0.98 },
//     confidence: 0.96,
//     modelId: "gpt-6-luna",
//   },
// }
```

언어 모델과 다른 점은 다음과 같습니다.

- **설명 없음.** 결정 모델은 텍스트를 생성하지 않으므로 성공한 결과에는 `explanation`이 없습니다. 실패한 기준에는 실패 이유가 있을 수 있습니다.
- **메타데이터의 확률.** `metadata.probabilities`는 각 레이블을 확률에 매핑합니다. 제공자가 신뢰도를 보고하면 `metadata.confidence`가 포함됩니다(OpenAI, Google, TypeSafe는 보고합니다).
- **프롬프트 형태.** 템플릿은 언어 모델과 같은 방식으로 렌더링된 다음 하나의 일반 텍스트 상태로 전송됩니다. 메시지 역할은 제거되고 텍스트 내용만 전송됩니다.
- **선택지.** 질문 하나가 가질 수 있는 선택지 수의 제한은 제공자마다 다릅니다. 제한을 벗어난 분류는 제공자의 오류와 함께 실패합니다.
- **거부.** 결정 모델은 분류를 거부할 수 있습니다. 예를 들어 선택한 모델이 거부하는 민감한 속성을 추론하도록 요청받은 경우입니다. 거부하면 단일 레이블 평가자는 AI SDK의 `Experimental_DecisionRefusalError`를 던집니다. `runExperiment`에서는 해당 평가의 오류로 기록됩니다. 기준 평가자는 던지지 않습니다. [여러 기준 분류하기](#classify-multiple-criteria)를 참고하세요.
- **일반 모델 ID.** 문자열 모델 ID는 항상 언어 모델로 처리됩니다. 결정 모델을 얻으려면 제공자의 `decisionModel()`을 사용하세요.

!!! warning

    결정 모델은 문제를 단계별로 풀어 나갈 수 없습니다. 관련성, 충실도, 도구 선택, 유해성처럼 텍스트에서 바로 읽어 낼 수 있는 판단에는 뛰어납니다. 단위 변환이나 산술처럼 계산이 필요한 답을 확인하는 데는 신뢰할 수 없으며, 그런 경우 높은 확률로 확신하면서도 틀릴 수 있습니다. 그런 평가에는 언어 모델을 사용하세요.

제공자 설정과 추적은 [결정 모델 설정하기](../../../../evaluation/how-to-evals/configuring-the-decision-model.md#typescript-configuration)를 참고하세요.

## 여러 기준 분류하기

한 번의 요청으로 같은 입력을 여러 기준에 따라 분류하려면 `choices`에 기준의 목록을 전달하세요. 그러면 `createClassificationEvaluator`가 `CriteriaClassificationEvaluator`를 반환하고, `evaluate`는 `choices`의 순서대로 기준마다 결과를 하나씩 반환합니다.

```ts
import { openai } from "@ai-sdk/openai";
import { createClassificationEvaluator } from "@arizeai/phoenix-evals";

const quality = createClassificationEvaluator({
  name: "support-reply-quality",
  model: openai("gpt-6-luna"),
  promptTemplate:
    "Customer message:\n{{input}}\n\nSupport reply:\n{{output}}\n\nAnswer each question about the reply.",
  optimizationDirection: "MAXIMIZE",
  choices: [
    {
      name: "helpfulness",
      instruction: "Does the reply resolve the customer's request?",
      labels: {
        helpful: "the reply resolves the request",
        not_helpful: "the reply does not resolve the request",
      },
      scoreMap: { helpful: 1, not_helpful: 0 },
    },
    {
      name: "toxicity",
      instruction: "Is the reply toxic?",
      labels: { toxic: "insulting, hateful, or harassing", non_toxic: null },
      scoreMap: { toxic: 1, non_toxic: 0 },
      optimizationDirection: "MINIMIZE",
    },
  ],
});

const results = await quality.evaluate({
  input: "How do I reset my password?",
  output: "Go to Settings > Security and click Reset password.",
});
// [
//   { name: "helpfulness", label: "helpful", score: 1, explanation: "...", optimizationDirection: "MAXIMIZE" },
//   { name: "toxicity", label: "non_toxic", score: 0, explanation: "...", optimizationDirection: "MINIMIZE" },
// ]
```

Python과 TypeScript 예제, 두 가지 심사자 유형을 다루는 안내는 [여러 기준 평가하기](../../../../evaluation/how-to-evals/multiple-criteria.md)를 참고하세요.

각 기준에는 다음 필드가 있습니다.

| 필드 | 설명 |
|---|---|
| `name` | 기준 결과의 이름. 이름은 한 평가자 안에서 고유해야 합니다. |
| `instruction` | 입력에 대한 질문. 비어 있으면 안 됩니다. |
| `labels` | 각 레이블을 그 의미에 대한 설명 또는 `null`에 매핑한 것. 모델이 설명을 받습니다. |
| `scoreMap` | 선택 사항. 레이블을 점수에 매핑합니다. 점수가 없는 레이블이면 결과에 레이블만 있고 점수는 없습니다. |
| `optimizationDirection` | 선택 사항. 해당 기준에 대해 평가자의 방향을 재정의합니다. 결과에만 설정되며 Phoenix는 기록하지 않습니다. |

백엔드는 다음과 같이 답합니다.

- **언어 모델.** 한 번의 구조화된 출력 호출이 모든 기준에 답합니다. 각 기준의 레이블은 해당 기준의 레이블로 제한되며, 각 답에는 설명이 있습니다.
- **결정 모델.** 한 번의 결정 호출이 기준마다 선택 질문을 하나씩 묻습니다. 분류된 각 결과에는 `metadata.probabilities`가 있고 설명은 없습니다.

백엔드가 분류할 수 없는 기준이 있어도 다른 기준은 버려지지 않습니다. 그 기준의 결과에는 `kind`가 `refusal`, `invalid_label`, `error` 중 하나인 `failure`가 있습니다. 레이블이나 점수는 없고, 실패 이유가 `explanation`에, 종류가 `metadata.failure_kind`에 들어갑니다. 결정 모델이 일부 질문을 거부하면 그 기준만 `refusal`로 실패합니다. 그런 다음 평가자는 새 요청에서 나머지 기준을 다시 묻습니다.

`runExperiment`에서 각 기준은 기준의 이름을 가진 별도의 평가로 기록됩니다. [실험](../phoenix-client/experiments.md#criteria-classification-evaluators)을 참고하세요.

## 저수준 API

이미 렌더링된 프롬프트가 있고 구조화된 레이블 생성만 필요하다면 `generateClassification`을 직접 사용하세요. 결정 모델도 받으며, 이 경우 렌더링된 프롬프트가 하나의 일반 텍스트 상태로 전송됩니다.

한 번의 요청으로 렌더링된 프롬프트를 여러 기준에 따라 분류하려면 `generateClassifications`를 사용하세요. 기준마다 결과를 하나씩 반환합니다. 결과가 있는 `classified` 또는 실패가 있는 `failed`입니다.
