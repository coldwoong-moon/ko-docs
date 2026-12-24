<!-- 원문: https://deepeval.com/integrations/models/ai-sdk | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Vercel AI SDK

`deepeval`은 모든 [Vercel AI SDK](https://ai-sdk.dev/) `LanguageModel`을 평가 지표에 사용할 수 있습니다. 이를 통해 애플리케이션이 이미 생성에 사용하는 것과 정확히 같은 모델 인스턴스로 평가할 수 있으며, 전용 `deepeval` 클래스가 없는 제공자도 포함됩니다.

!!! tip "AI SDK 앱 추적하기"
    이 페이지는 **심사자 모델**(`AISDKModel`)을 다룹니다. `generateText`, 도구, 스트리밍, 임베딩을 추적하고 평가하려면 [Vercel AI SDK 프레임워크 통합](../frameworks/ai-sdk.md)을 참고하세요.

### 환경 설정하기

평가에 사용할 제공자와 함께 AI SDK 핵심 패키지를 설치하세요.

```bash
npm install ai @ai-sdk/openai
```

각 AI SDK 공급자는 해당 공급자의 관례에 따라 환경에서 자체 API 키를 읽습니다.

```bash
# .env.local
OPENAI_API_KEY=<your-openai-api-key>
```

### 코드에서

AI SDK `LanguageModel`을 `AISDKModel`로 감싸 지표에 전달하세요.

```typescript
import { AnswerRelevancyMetric } from "deepeval/metrics";
import { AISDKModel } from "deepeval/models";
import { openai } from "@ai-sdk/openai";

const model = new AISDKModel({
  model: openai("gpt-4o"),
  temperature: 0,
});
const answerRelevancy = new AnswerRelevancyMetric({ model });
```

`AISDKModel`을 만들 때 필수 매개변수는 **1개**, 선택적 매개변수는 **4개**입니다.

- [필수] `model`: `@ai-sdk/openai`의 `openai("gpt-4o")` 같은 Vercel AI SDK `LanguageModel` 인스턴스입니다.
- [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
- [선택 사항] `maxOutputTokens`: 생성할 최대 토큰 수를 지정하는 숫자입니다.
- [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
- [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

그 밖에 전달하는 모든 키는 내부의 `generateText(...)`와 `generateObject(...)` 호출에 그대로 전달되므로, AI SDK는 받지만 `deepeval`이 이름을 지정하지 않은 매개변수는 나머지와 나란히 넣으면 됩니다.

```typescript
const model = new AISDKModel({
  model: openai("gpt-4o"),
  topP: 0.9,
  seed: 42,
  presencePenalty: 0.5,
});
```

### 가격

AI SDK를 통해 접근하는 모델의 가격은 `deepeval`의 모델 비용 레지스트리에서 가져오므로, `gpt-4o`의 비용은 `AISDKModel`로 접근하든 `OpenAIModel`로 접근하든 같습니다. 레지스트리에 없는 제공자는 `costPerInputToken`과 `costPerOutputToken`을 직접 제공할 때까지 비용을 `null`로 보고합니다.

```typescript
import { mistral } from "@ai-sdk/mistral";
import { AISDKModel } from "deepeval/models";

const model = new AISDKModel({
  model: mistral("mistral-large-latest"),
  costPerInputToken: 2 / 1e6,
  costPerOutputToken: 6 / 1e6,
});
```

### 지원되는 제공자

모든 AI SDK 제공자가 작동합니다. 다음은 가격이 자동으로 결정됩니다.

- `@ai-sdk/openai`
- `@ai-sdk/azure`
- `@ai-sdk/anthropic`
- `@ai-sdk/google` 및 `@ai-sdk/google-vertex`
- `@ai-sdk/xai`
- `@ai-sdk/deepseek`
- `@ai-sdk/amazon-bedrock`
- `ollama-ai-provider`

!!! note "Note"
    Mistral, Cohere, Groq, Together 등 다른 모든 AI SDK 제공자도 정상적으로 평가하며, 자동 가격 결정만 사용할 수 없습니다.
