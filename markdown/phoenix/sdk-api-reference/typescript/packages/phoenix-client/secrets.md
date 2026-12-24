<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/secrets | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 비밀

Phoenix TypeScript 클라이언트로 암호화된 제공자 자격 증명을 원자적으로 관리하기

암호화된 제공자 자격 증명을 하나의 원자적 요청으로 만들거나 교체하거나 삭제하려면 `@arizeai/phoenix-client/secrets` 진입점의 `upsertOrDeleteSecrets`를 사용하세요.

!!! warning

    Phoenix 인증이 활성화되어 있으면 비밀 관리에 관리자 권한이 필요합니다. 요청 배치를 로그에 남기거나 그 값을 자격 증명 저장소 밖에 보관하지 마세요.

## 비밀 생성, 업데이트, 삭제하기

각 배치 항목에는 `key`와 필수인 `value`가 있습니다.

- 문자열 값은 비밀을 만들거나 업데이트합니다.
- `null`은 비밀을 삭제합니다.
- 키가 두 번 이상 나오면 마지막 항목이 적용됩니다.

```ts
import { upsertOrDeleteSecrets } from "@arizeai/phoenix-client/secrets";

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) throw new Error("OPENAI_API_KEY is required");

const result = await upsertOrDeleteSecrets({
  secrets: [
    { key: "OPENAI_API_KEY", value: apiKey },
    { key: "OLD_PROVIDER_API_KEY", value: null },
  ],
});

console.log(result.upsertedKeys);
console.log(result.deletedKeys);
```

이 작업은 `upsertedKeys`와 `deletedKeys`만 반환합니다. 제출한 비밀 값은 절대 반환되지 않으며 헬퍼 오류 메시지에도 추가되지 않습니다.

## 명시적 클라이언트 사용하기

특정 Phoenix 인스턴스를 대상으로 해야 하면 `client`를 전달하세요. 그렇지 않으면 헬퍼가 표준 Phoenix 환경 설정으로 클라이언트를 만듭니다.

```ts
import { createClient } from "@arizeai/phoenix-client";
import { upsertOrDeleteSecrets } from "@arizeai/phoenix-client/secrets";

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) throw new Error("OPENAI_API_KEY is required");

const client = createClient({
  options: { baseUrl: "https://phoenix.example.com" },
});

await upsertOrDeleteSecrets({
  client,
  secrets: [{ key: "OPENAI_API_KEY", value: apiKey }],
});
```
