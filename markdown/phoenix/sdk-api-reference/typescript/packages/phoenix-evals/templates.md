<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/templates | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 템플릿

@arizeai/phoenix-evals의 템플릿 도우미

템플릿 도우미를 사용하면 Mustache 방식의 프롬프트 템플릿을 평가자 실행과 분리해 더 쉽게 관리할 수 있습니다.

## 템플릿 렌더링하기

```ts
import { formatTemplate } from "@arizeai/phoenix-evals";

const prompt = formatTemplate({
  template: [
    {
      role: "user",
      content: "Rate the answer to {{question}}",
    },
  ],
  variables: {
    question: "What is retrieval-augmented generation?",
  },
});
```

## 변수 찾기

```ts
import { getTemplateVariables } from "@arizeai/phoenix-evals";

const variables = getTemplateVariables({
  template: "Answer {{question}} using {{context}}",
});
```
