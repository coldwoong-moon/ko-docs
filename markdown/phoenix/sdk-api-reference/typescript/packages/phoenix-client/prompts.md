<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/prompts | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트

@arizeai/phoenix-client로 프롬프트 관리하기

prompts 모듈을 사용하면 Phoenix에서 프롬프트 버전을 만들고, 선택자로 다시 가져오고, 프롬프트 버전 태그를 관리하고, 프롬프트 목록을 조회하고, 프롬프트의 설명과 메타데이터를 업데이트하고, 프롬프트를 삭제하고, 프롬프트 버전을 지원되는 제공자 SDK에 맞게 변환할 수 있습니다.

## 프롬프트 만들기

```ts
import {
  createPrompt,
  promptVersion,
} from "@arizeai/phoenix-client/prompts";

await createPrompt({
  name: "support-response",
  description: "Customer support reply prompt",
  version: promptVersion({
    modelProvider: "OPENAI",
    modelName: "gpt-4o-mini",
    template: [{ role: "user", content: "Reply to {{question}}" }],
  }),
});
```

## 사용자 지정 제공자 대상으로 지정하기

Phoenix에 설정된 사용자 지정 모델 제공자로 버전을 보내려면 `customProviderId`를 전달하세요.

```ts
import {
  createPrompt,
  promptVersion,
} from "@arizeai/phoenix-client/prompts";

await createPrompt({
  name: "support-response",
  version: promptVersion({
    modelProvider: "OPENAI",
    modelName: "gpt-4o-mini",
    customProviderId: "R2VuZXJhdGl2ZU1vZGVsQ3VzdG9tUHJvdmlkZXI6MQ==",
    template: [{ role: "user", content: "Reply to {{question}}" }],
  }),
});
```

호출 매개변수 형식은 여전히 `modelProvider`가 선택하므로 제공자의 SDK가 그 형식을 처리할 수 있어야 합니다. 예를 들어 `OPENAI` 버전에는 OpenAI 호환 제공자가 필요합니다. Phoenix는 호환되지 않는 제공자를 `422`로, 알 수 없는 제공자를 `404`로 거부합니다. 다시 읽어 온 버전에는 이 값이 `custom_provider_id`로 들어 있습니다.

`customProviderId`로 버전을 만들려면 Phoenix 서버 23.0.0 이상이 필요합니다. `createPrompt`는 먼저 서버 버전을 확인하고, 서버가 더 오래된 버전이면 예외를 던집니다. 오래된 서버는 이 필드를 무시하고 아무 알림 없이 내장 제공자로 버전을 저장하기 때문입니다. `customProviderId`가 없는 버전은 확인하지 않습니다.

## 선택자로 가져오기

```ts
import { getPrompt } from "@arizeai/phoenix-client/prompts";

const prompt = await getPrompt({
  prompt: { name: "support-response", tag: "production" },
});
```

`prompt`는 `{ name }`, `{ name, tag }`, `{ versionId }` 중 하나로 선택할 수 있습니다.

## 버전 태그 관리하기

```ts
import {
  deletePromptVersionTag,
  upsertPromptVersionTag,
} from "@arizeai/phoenix-client/prompts";

await upsertPromptVersionTag({
  prompt: { versionId: "UHJvbXB0VmVyc2lvbjox" },
  name: "production",
  description: "Currently deployed version",
});

await deletePromptVersionTag({
  prompt: { versionId: "UHJvbXB0VmVyc2lvbjox" },
  name: "staging",
});
```

태그 이름은 개별 버전이 아니라 프롬프트 안에서 고유합니다. 새 이름을 업서트하면 대상 버전에 태그가 만들어집니다. 같은 프롬프트의 다른 버전에 이미 있는 이름을 업서트하면 그 태그가 대상 버전으로 옮겨지고 설명이 업데이트됩니다. 서로 관련 없는 프롬프트에서는 같은 이름을 독립적으로 사용할 수 있습니다.

삭제할 때도 `prompt.versionId`로 식별되는 프롬프트 안에서 이름을 찾습니다. 태그는 그 프롬프트의 어떤 버전에 붙어 있어도 됩니다.

태그 업서트에는 Phoenix 8.22.0 이상이 필요합니다. 태그 삭제에는 Phoenix 13.20.0 이상이 필요합니다.

## 설명과 메타데이터 업데이트하기

```ts
import { updatePrompt } from "@arizeai/phoenix-client/prompts";

await updatePrompt({
  promptIdentifier: "support-response",
  description: "Customer support reply prompt",
  metadata: { team: "ml", env: "production" },
});
```

`promptIdentifier`는 프롬프트 이름 또는 ID입니다. 필드를 변경하지 않으려면 생략하고, 설명을 지우려면 `description: null`을 전달하세요. `metadata`는 기존 메타데이터 객체에 병합되지 않고 전체를 대체합니다.

Phoenix 서버 19.18.0 이상이 필요합니다.

## 프롬프트 삭제하기

```ts
import { deletePrompt } from "@arizeai/phoenix-client/prompts";

await deletePrompt({ prompt: { name: "support-response" } });

// Or by prompt id
await deletePrompt({ prompt: { promptId: "UHJvbXB0OjE=" } });
```

`prompt`는 `getPrompt`와 같은 방식의 선택자를 받지만, 프롬프트의 한 버전이 아니라 프롬프트 자체를 식별하는 두 선택자 `{ name }`과 `{ promptId }`로 제한됩니다. 버전 선택자인 `{ versionId }`나 `{ name, tag }`를 전달하면 전체 프롬프트를 대신 삭제하지 않고 거부됩니다. 따라서 버전을 담은 변수 때문에 지정한 것보다 많이 삭제되는 일은 없습니다.

삭제는 연쇄적으로 적용됩니다. 프롬프트의 모든 버전이 버전 태그와 레이블까지 함께 제거되며, 삭제는 되돌릴 수 없습니다. 존재하지 않는 프롬프트는 `Prompt not found: <identifier>`로 거부됩니다. LLM 평가자가 사용하는 프롬프트는 삭제할 수 없습니다. 서버는 해당 평가자의 이름과 함께 `409 Conflict`를 반환하고 아무것도 삭제하지 않습니다. 먼저 그 평가자를 삭제하거나 변경하세요.

Phoenix 서버 13.20.0 이상이 필요합니다.

## 다른 SDK로 변환하기

```ts
import { toSDK } from "@arizeai/phoenix-client/prompts";

const promptAsAI = toSDK({
  sdk: "ai",
  prompt,
  variables: { question: "Where is my order?" },
});
```

지원되는 `sdk` 대상은 다음과 같습니다.

- `ai`
- `openai`
- `anthropic`
