<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/ci-evals-jest | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# CI 평가 테스트: Jest

@arizeai/phoenix-client/jest를 Jest 프로젝트에 연결하기

`@arizeai/phoenix-client/jest`는 Vitest 진입점과 같은 API를 제공하지만 Jest의 전역 객체(`describe`, `test`, `it`, `beforeAll`, `afterAll`)에 바인딩됩니다.

## 설정

별도의 `phoenix.jest.config.cjs`를 만드세요.

```js
module.exports = {
  testMatch: ["**/*.eval.?(c|m)[jt]s"],
  reporters: ["default", "@arizeai/phoenix-client/jest/reporter"],
  setupFiles: ["dotenv/config"],
  testTimeout: 30000,
};
```

- `testMatch`는 평가 스위트를 일반 테스트와 분리합니다.
- `reporters`는 Jest의 기본 리포터를 유지하고 실행이 끝날 때 Phoenix 요약 블록을 추가합니다.
- `setupFiles: ["dotenv/config"]`는 `.env`에서 `PHOENIX_ENDPOINT`, `PHOENIX_API_KEY`와 그 밖의 환경 변수를 로드합니다.
- LLM 호출이 느릴 수 있으므로 `testTimeout`을 늘렸습니다.

!!! note

    `jsdom` 테스트 환경은 지원되지 않습니다. `testEnvironment`를 생략하거나 `"node"`로 설정하세요. TypeScript나 ESM에는 Jest 문서에 따라 `ts-jest` / `@swc/jest`를 사용하세요.

`package.json`에 스크립트를 추가합니다.

```json
{
  "scripts": {
    "eval": "jest --config phoenix.jest.config.cjs"
  }
}
```

## API

```ts
import * as px from "@arizeai/phoenix-client/jest";
```

내보내는 이름은 Vitest 진입점과 정확히 일치합니다.

- `describe`, `describe.only`, `describe.skip`
- `test`, `test.only`, `test.skip`, `test.each`
- `it`(`test`의 별칭)
- `logOutput`, `logAnnotation`, `evaluate`

전체 API 레퍼런스는 [CI 평가 테스트: Vitest](ci-evals-vitest.md)를 참고하세요. 제공되는 API는 동일합니다. 유일한 차이는 임포트 경로와 내부 러너입니다.

## 참고 사항

- 이 모듈은 스위트를 선언하는 시점에 `globalThis`에서 Jest 전역 객체를 읽으므로, Jest 테스트 실행 밖에서 임포트하면 도움이 되는 오류 메시지와 함께 예외를 던집니다.
- Jest의 `--bail` 플래그는 실험을 중간에 끝냅니다. Phoenix 리포터는 실행된 스위트의 요약을 여전히 출력합니다.
