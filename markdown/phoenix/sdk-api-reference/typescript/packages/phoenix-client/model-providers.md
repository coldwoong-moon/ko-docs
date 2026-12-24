<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/model-providers | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 모델 제공자

Phoenix 서버에서 활성화된 내장 모델 제공자 나열하기

```ts
import { getModelProviders } from "@arizeai/phoenix-client/models";

const modelProviders = await getModelProviders();
```

각 결과에는 타입이 지정된 `provider` 식별자와 표시용 `name`이 있습니다. 목록은 서버의 `PHOENIX_ALLOWED_PROVIDERS` 설정을 반영하며 비어 있을 수 있습니다. Phoenix 서버 20.4.0 이상이 필요합니다.
