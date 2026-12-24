<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/overview | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 개요

@arizeai/phoenix-evals의 번들 문서

`@arizeai/phoenix-evals`는 TypeScript 워크플로를 위한 평가자 구성 요소를 제공합니다. LLM 기반 평가자, 코드 기반 평가자, 프롬프트 템플릿 도우미, Phoenix 실험과의 호환 지점을 포함합니다.

## 설치

`@arizeai/phoenix-evals`는 AI SDK 생태계의 모델 어댑터에 의존합니다. 이 패키지와 함께 사용할 모델의 제공자 어댑터를 하나 이상 설치하세요.

```bash
npm install @arizeai/phoenix-evals
```

### 일반적인 설정

```bash
npm install @arizeai/phoenix-evals @ai-sdk/openai
```

```bash
npm install @arizeai/phoenix-evals @ai-sdk/google
```

Phoenix 실험과 함께 사용할 수도 있습니다.

```bash
npm install @arizeai/phoenix-evals @arizeai/phoenix-client @ai-sdk/openai
```

### 런타임 요구 사항

- Node.js 22.12+(ESM 전용인 AI SDK v7에 필요)
- `@ai-sdk/openai`(v4+) 같은 AI SDK v7 호환 제공자 패키지
- 선택한 제공자에 필요한 자격 증명

## 최소 예제

```ts
import { openai } from "@ai-sdk/openai";
import { createFaithfulnessEvaluator } from "@arizeai/phoenix-evals";

const faithfulness = createFaithfulnessEvaluator({
  model: openai("gpt-4o-mini"),
});

const result = await faithfulness.evaluate({
  input: "What is Phoenix?",
  context: "Phoenix is an open-source AI observability platform from Arize.",
  output: "Phoenix is an open-source AI observability platform from Arize.",
});
```

## `node_modules`의 문서와 소스

설치한 뒤에는 코딩 에이전트가 설치된 패키지를 직접 살펴볼 수 있습니다.

```text
node_modules/@arizeai/phoenix-evals/docs/
node_modules/@arizeai/phoenix-evals/src/
```

번들 문서는 평가자 만들기, LLM 평가자, 분류 지표, 템플릿, 분류, Phoenix 통합을 다룹니다.

## 어디서 시작할까

- 사용자 지정 및 코드 기반 평가자 흐름은 [평가자 만들기](create-evaluator.md)
- 모델 기반 평가는 [LLM 평가자](llm-evaluators.md)와 [분류](classification.md)
- 정밀도/재현율/F-beta 코드 평가자는 [분류 지표](classification-metrics.md)
- 프롬프트 도우미와 실험 연결은 [템플릿](templates.md)과 [Phoenix 통합](phoenix-integration.md)

## 소스 구성

- `src/index.ts`는 보통 `@arizeai/phoenix-evals`에서 임포트하는 패키지 표면을 다시 내보냅니다
- `src/llm/`에는 분류 도우미와 내장 LLM 평가자 팩토리가 있습니다
- `src/code/`에는 결정론적 분류 지표 평가자(정밀도, 재현율, F-beta)가 있습니다
- `src/helpers/`에는 `createEvaluator`와 평가 결과 도우미가 있습니다
- `src/template/`에는 `formatTemplate`과 `getTemplateVariables`가 있습니다
- `src/types/`에는 공유 평가자 타입과 프롬프트 타입이 있습니다
