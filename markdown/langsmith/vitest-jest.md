<!-- 원문: https://docs.langchain.com/langsmith/vitest-jest | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Vitest/Jest로 평가를 실행하는 방법

LangSmith는 JavaScript와 TypeScript 개발자가 익숙한 구문으로 [데이터셋](evaluation-concepts.md#datasets)을 정의하고 평가할 수 있도록 [Vitest](https://vitest.dev/) 및 [Jest](https://jestjs.io/)와의 통합을 제공합니다.

![Jest/Vitest 리포터 출력](../../langsmith/img/jest-vitest-reporter-output.png.webp)

[`evaluate()`](https://reference.langchain.com/javascript/langsmith/evaluation/evaluate) 평가 흐름과 비교했을 때 Vitest나 Jest 테스트 프레임워크는 다음과 같은 경우에 유용합니다.

* **각 예제에 서로 다른 평가 로직이 필요한 경우**: 표준 평가 흐름은 모든 데이터셋 예제에 걸쳐 애플리케이션과 평가자가 일관되게 실행된다고 가정합니다. 더 복잡한 시스템이나 포괄적인 평가에서는 시스템의 특정 부분을 특정 입력 유형과 지표로 평가해야 할 수 있습니다. 이런 이질적인 평가는 함께 추적되는 별개의 테스트 케이스 모음으로 작성하는 편이 더 간단합니다.
* **이진 기대 조건을 단언하려는 경우**: LangSmith에서 어서션을 추적하고 로컬에서(예: CI 파이프라인에서) 어서션 오류를 발생시킵니다. 테스트 도구는 시스템 출력을 평가하는 동시에 그에 대한 기본 속성을 단언할 때 도움이 됩니다.
* **Vitest/Jest 생태계의 모의 객체, watch 모드, 로컬 결과 또는 기타 기능을 활용하려는 경우**.

!!! info

    JS/TS SDK 버전 `langsmith>=0.3.1`이 필요합니다.

!!! info

    Python SDK에는 이와 비슷한 [pytest 통합](pytest.md)이 있습니다.

## 설정

통합을 다음과 같이 설정합니다. 기존 테스트 설정 파일을 사용해 LangSmith 평가를 다른 단위 테스트와 함께 (표준 `*.test.ts` 파일로) 추가할 수도 있지만, 아래 예제에서는 평가를 실행하기 위한 별도의 테스트 설정 파일과 명령도 설정합니다. 테스트 파일 이름이 `.eval.ts`로 끝난다고 가정합니다.

이렇게 하면 사용자 지정 테스트 리포터와 LangSmith의 기타 접점이 기존 테스트 출력을 수정하지 않습니다.

### Vitest

아직 설치하지 않았다면 필요한 개발 의존성을 설치합니다.

=== "yarn"

    ```bash
    yarn add -D vitest dotenv
    ```

=== "npm"

    ```bash
    npm install -D vitest dotenv
    ```

=== "pnpm"

    ```bash
    pnpm add -D vitest dotenv
    ```

다음 예제들에는 `openai`(그리고 `langsmith`)도 의존성으로 필요합니다.

=== "yarn"

    ```bash
    yarn add langsmith openai
    ```

=== "npm"

    ```bash
    npm install langsmith openai
    ```

=== "pnpm"

    ```bash
    pnpm add langsmith openai
    ```

그런 다음 아래의 기본 설정으로 별도의 `ls.vitest.config.ts` 파일을 만듭니다.

```typescript
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["**/*.eval.?(c|m)[jt]s"],
    reporters: ["langsmith/vitest/reporter"],
    setupFiles: ["dotenv/config"],
    testTimeout: 30000,
  },
});
```

* `include`는 프로젝트에서 `eval.ts`의 변형으로 끝나는 파일만 실행되도록 합니다.
* `reporters`는 위에 표시된 것처럼 출력 서식을 보기 좋게 만드는 역할을 합니다.
* `setupFiles`는 `dotenv`를 실행해 평가를 실행하기 전에 환경 변수를 불러옵니다.
* `testTimeout`은 각 테스트의 전역 기본 타임아웃을 설정합니다. LLM 호출은 느릴 수 있으므로 Vitest 기본값보다 늘립니다.

!!! warning

    JSDom 환경은 현재 지원되지 않습니다. 설정에서 `"environment"` 필드를 생략하거나 `"node"`로 설정해야 합니다.

마지막으로, 방금 만든 설정으로 Vitest를 실행하도록 `package.json`의 `scripts` 필드에 다음을 추가합니다.

```json
{
  "name": "YOUR_PROJECT_NAME",
  "scripts": {
    "eval": "vitest run --config ls.vitest.config.ts"
  },
  "dependencies": {
    ...
  },
  "devDependencies": {
    ...
  }
}
```

많은 평가자에 오래 실행되는 LLM 호출이 포함될 수 있으므로, 이 스크립트는 평가를 실행할 때 Vitest의 기본 watch 모드를 비활성화한다는 점에 유의하세요.

### Jest

아직 설치하지 않았다면 필요한 개발 의존성을 설치합니다.

=== "yarn"

    ```bash
    yarn add -D jest dotenv
    ```

=== "npm"

    ```bash
    npm install -D jest dotenv
    ```

=== "pnpm"

    ```bash
    pnpm add -D jest dotenv
    ```

아래 예제들에는 `openai`(그리고 `langsmith`)도 의존성으로 필요합니다.

=== "yarn"

    ```bash
    yarn add langsmith openai
    ```

=== "npm"

    ```bash
    npm install langsmith openai
    ```

=== "pnpm"

    ```bash
    pnpm add langsmith openai
    ```

!!! info

    다음 설정 지침은 기본 JS 파일과 CJS용입니다. TypeScript와 ESM 지원을 추가하려면 Jest의 공식 문서를 참고하거나 [Vitest](#vitest)를 사용하세요.

그런 다음 `ls.jest.config.cjs`라는 별도의 설정 파일을 만듭니다.

```javascript
module.exports = {
  testMatch: ["**/*.eval.?(c|m)[jt]s"],
  reporters: ["langsmith/jest/reporter"],
  setupFiles: ["dotenv/config"],
  testTimeout: 30000,
};
```

* `testMatch`는 프로젝트에서 `eval.js`의 변형으로 끝나는 파일만 실행되도록 합니다.
* `reporters`는 위에 표시된 것처럼 출력 서식을 보기 좋게 만드는 역할을 합니다.
* `setupFiles`는 `dotenv`를 실행해 평가를 실행하기 전에 환경 변수를 불러옵니다.
* `testTimeout`은 각 테스트의 전역 기본 타임아웃을 설정합니다. LLM 호출은 느릴 수 있으므로 Jest 기본값보다 늘립니다.

!!! warning

    JSDom 환경은 현재 지원되지 않습니다. 설정에서 `"testEnvironment"` 필드를 생략하거나 `"node"`로 설정해야 합니다.

마지막으로, 방금 만든 설정으로 Jest를 실행하도록 `package.json`의 `scripts` 필드에 다음을 추가합니다.

```json
{
  "name": "YOUR_PROJECT_NAME",
  "scripts": {
    "eval": "jest --config ls.jest.config.cjs"
  },
  "dependencies": {
    ...
  },
  "devDependencies": {
    ...
  }
}
```

## 평가 정의하고 실행하기

이제 익숙한 Vitest/Jest 구문을 사용해 평가를 테스트로 정의할 수 있습니다. 다만 몇 가지 주의할 점이 있습니다.

* `describe`와 `test`는 [`langsmith/jest`](https://reference.langchain.com/javascript/langsmith/jest) 또는 [`langsmith/vitest`](https://reference.langchain.com/javascript/langsmith/lib/vitest) 진입점에서 임포트해야 합니다.
* 테스트 케이스를 `describe` 블록으로 감싸야 합니다.
* 테스트를 선언할 때 시그니처가 약간 다릅니다. 예제 입력과 예상 출력을 담은 인수가 하나 더 있습니다.

`sql.eval.ts`라는 파일(TypeScript 없이 Jest를 사용한다면 `sql.eval.js`)을 만들고 다음 코드를 붙여 넣어 시험해 보세요.

```typescript
import * as ls from "langsmith/vitest";
import { expect } from "vitest";
// import * as ls from "langsmith/jest";
// import { expect } from "@jest/globals";
import OpenAI from "openai";
import { traceable } from "langsmith/traceable";
import { wrapOpenAI } from "langsmith/wrappers/openai";

// Add "openai" as a dependency and set OPENAI_API_KEY as an environment variable
const tracedClient = wrapOpenAI(new OpenAI());

const generateSql = traceable(
  async (userQuery: string) => {
    const result = await tracedClient.chat.completions.create({
      model: "gpt-5.4-mini",
      messages: [
        {
          role: "system",
          content:
            "Convert the user query to a SQL query. Do not wrap in any markdown tags.",
        },
        {
          role: "user",
          content: userQuery,
        },
      ],
    });
    return result.choices[0].message.content;
  },
  { name: "generate_sql" }
);

ls.describe("generate sql demo", () => {
  ls.test(
    "generates select all",
    {
      inputs: { userQuery: "Get all users from the customers table" },
      referenceOutputs: { sql: "SELECT * FROM customers;" },
    },
    async ({ inputs, referenceOutputs }) => {
      const sql = await generateSql(inputs.userQuery);
      ls.logOutputs({ sql }); // <-- Log run outputs, optional
      expect(sql).toEqual(referenceOutputs?.sql); // <-- Assertion result logged under 'pass' feedback key
    }
  );
});
```

각 [ls.test](https://reference.langchain.com/javascript/langsmith/lib/vitest/test) 케이스는 데이터셋 예제에 대응하고, [`ls.describe()`](https://reference.langchain.com/javascript/langsmith/lib/vitest/describe)는 LangSmith 데이터셋을 정의한다고 생각하면 됩니다. 테스트 모음을 실행할 때 LangSmith [추적 환경 변수](#setup)가 설정되어 있으면 SDK는 다음을 수행합니다.

* LangSmith에 `ls.describe()`에 전달된 이름과 같은 이름의 [데이터셋](evaluation-concepts.md#datasets)이 없으면 만듭니다.
* 테스트 케이스에 전달된 각 입력과 예상 출력에 대해, 일치하는 것이 아직 없으면 데이터셋에 [예제](evaluation-concepts.md#datasets)를 만듭니다.
* 테스트 케이스마다 결과가 하나씩 있는 새 [실험](evaluation-concepts.md#experiment)을 만듭니다.
* 각 테스트 케이스의 통과/실패 비율을 `pass` 피드백 키로 수집합니다.

이 테스트를 실행하면 테스트 케이스의 통과/실패를 기준으로 한 기본 `pass` 불리언 피드백 키가 생깁니다. 또한 [`ls.logOutputs()`](https://reference.langchain.com/javascript/langsmith/lib/vitest/logOutputs)로 기록하거나 테스트 함수에서 반환한 출력을 실험에 대한 앱의 "실제" 결과 값으로 추적합니다.

아직 없다면 `OPENAI_API_KEY`와 LangSmith 자격 증명이 담긴 `.env` 파일을 만듭니다.

```bash
OPENAI_API_KEY="YOUR_KEY_HERE"
LANGSMITH_API_KEY="YOUR_LANGSMITH_KEY"
LANGSMITH_TRACING="true"
```

이제 이전 단계에서 설정한 `eval` 스크립트를 사용해 테스트를 실행합니다.

=== "yarn"

    ```bash
    yarn run eval
    ```

=== "npm"

    ```bash
    npm run eval
    ```

=== "pnpm"

    ```bash
    pnpm run eval
    ```

그러면 선언한 테스트가 실행됩니다!

실행이 끝나면, LangSmith 환경 변수를 설정한 경우 테스트 결과와 함께 LangSmith에 만들어진 실험으로 연결되는 링크가 표시됩니다.

그 테스트 모음에 대한 실험은 다음과 같은 모습입니다.

![실험](../../langsmith/img/simple-vitest.png.webp)

## 피드백 추적하기

기본적으로 LangSmith는 각 테스트 케이스의 통과/실패 비율을 `pass` 피드백 키로 수집합니다. [`ls.logFeedback()`](https://reference.langchain.com/javascript/langsmith/lib/vitest/logFeedback)이나 [`ls.wrapEvaluator()`](https://reference.langchain.com/javascript/langsmith/lib/vitest/wrapEvaluator)로 피드백을 추가할 수 있습니다. 그러려면 `sql.eval.ts` 파일(TypeScript 없이 Jest를 사용한다면 `sql.eval.js`)로 다음을 시도해 보세요.

```typescript
import * as ls from "langsmith/vitest";
// import * as ls from "langsmith/jest";
import OpenAI from "openai";
import { traceable } from "langsmith/traceable";
import { wrapOpenAI } from "langsmith/wrappers/openai";

// Add "openai" as a dependency and set OPENAI_API_KEY as an environment variable
const tracedClient = wrapOpenAI(new OpenAI());

const generateSql = traceable(
  async (userQuery: string) => {
    const result = await tracedClient.chat.completions.create({
      model: "gpt-5.4-mini",
      messages: [
        {
          role: "system",
          content:
            "Convert the user query to a SQL query. Do not wrap in any markdown tags.",
        },
        {
          role: "user",
          content: userQuery,
        },
      ],
    });
    return result.choices[0].message.content ?? "";
  },
  { name: "generate_sql" }
);

const myEvaluator = async (params: {
  outputs: { sql: string };
  referenceOutputs: { sql: string };
}) => {
  const { outputs, referenceOutputs } = params;
  const instructions = [
    "Return 1 if the ACTUAL and EXPECTED answers are semantically equivalent, ",
    "otherwise return 0. Return only 0 or 1 and nothing else.",
  ].join("\n");
  const grade = await tracedClient.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      {
        role: "system",
        content: instructions,
      },
      {
        role: "user",
        content: `ACTUAL: ${outputs.sql}\nEXPECTED: ${referenceOutputs?.sql}`,
      },
    ],
  });
  const score = parseInt(grade.choices[0].message.content ?? "");
  return { key: "correctness", score };
};

ls.describe("generate sql demo", () => {
  ls.test(
    "generates select all",
    {
      inputs: { userQuery: "Get all users from the customers table" },
      referenceOutputs: { sql: "SELECT * FROM customers;" },
    },
    async ({ inputs, referenceOutputs }) => {
      const sql = await generateSql(inputs.userQuery);
      ls.logOutputs({ sql });
      const wrappedEvaluator = ls.wrapEvaluator(myEvaluator);
      // Will automatically log "correctness" as feedback
      await wrappedEvaluator({
        outputs: { sql },
        referenceOutputs,
      });
      // You can also manually log feedback with `ls.logFeedback()`
      ls.logFeedback({
        key: "harmfulness",
        score: 0.2,
      });
    }
  );
  ls.test(
    "offtopic input",
    {
      inputs: { userQuery: "what's up" },
      referenceOutputs: { sql: "sorry that is not a valid query" },
    },
    async ({ inputs, referenceOutputs }) => {
      const sql = await generateSql(inputs.userQuery);
      ls.logOutputs({ sql });
      const wrappedEvaluator = ls.wrapEvaluator(myEvaluator);
      // Will automatically log "correctness" as feedback
      await wrappedEvaluator({
        outputs: { sql },
        referenceOutputs,
      });
      // You can also manually log feedback with `ls.logFeedback()`
      ls.logFeedback({
        key: "harmfulness",
        score: 0.2,
      });
    }
  );
});
```

`myEvaluator` 함수를 [`ls.wrapEvaluator()`](https://reference.langchain.com/javascript/langsmith/lib/vitest/wrapEvaluator)로 감싼 것에 주목하세요. 이렇게 하면 LLM-as-judge 호출이 테스트 케이스의 나머지 부분과 별도로 추적되어 복잡해지지 않으며, 감싼 함수의 반환값이 `{ key: string; score: number | boolean }`과 일치하면 피드백이 편리하게 만들어집니다. 이 경우 평가자 트레이스는 기본 테스트 케이스 실행에 나타나는 대신 `correctness` 피드백 키와 연관된 트레이스에 나타납니다.

UI에서 해당 피드백 칩을 클릭하면 LangSmith에서 평가자 실행을 볼 수 있습니다.

## 테스트 케이스 하나를 여러 예제로 실행하기

[`ls.test.each()`](https://reference.langchain.com/javascript/langsmith/lib/vitest/test)를 사용하면 같은 테스트 케이스를 여러 예제에 대해 실행하고 테스트를 매개변수화할 수 있습니다. 서로 다른 입력에 대해 앱을 같은 방식으로 평가하려는 경우에 유용합니다.

```typescript
import * as ls from "langsmith/vitest";
// import * as ls from "langsmith/jest";

const DATASET = [
  {
    inputs: { userQuery: "what's up" },
    referenceOutputs: { sql: "sorry that is not a valid query" }
  },
  {
    inputs: { userQuery: "what color is the sky?" },
    referenceOutputs: { sql: "sorry that is not a valid query" }
  },
  {
    inputs: { userQuery: "how are you today?" },
    referenceOutputs: { sql: "sorry that is not a valid query" }
  }
];

ls.describe("generate sql demo", () => {
  ls.test.each(DATASET)(
    "offtopic inputs",
    async ({ inputs, referenceOutputs }) => {
      ...
    },
  );
});
```

추적이 활성화되어 있으면 로컬 데이터셋의 각 예제가 LangSmith에 만들어진 데이터셋과 동기화됩니다.

## 기존 데이터셋 사용하기(Vitest 전용)

[예제](evaluation-concepts.md#examples)를 인라인으로 정의하는 대신 LangSmith의 기존 데이터셋에 대해 테스트를 실행할 수 있습니다.

- [`client.listExamples()`](https://reference.langchain.com/javascript/langsmith/index/Client/listExamples)를 사용해 LangSmith에 이미 있는 데이터셋에서 예제를 가져옵니다.
- 비동기 제너레이터를 순회하며 예제를 배열(예: `testExamples`)로 모읍니다.
- 배열을 [`ls.test.each()`](https://reference.langchain.com/javascript/langsmith/lib/vitest/test)에 전달해 데이터셋의 각 예제에 대해 테스트 로직을 실행합니다.

```typescript hl_lines="3 30 31 32 33 34 35 36 37 38 39 40 41 42 43 47"
import * as ls from "langsmith/vitest";
import { expect } from "vitest";
import { Client, Example } from "langsmith";
import OpenAI from "openai";
import { traceable } from "langsmith/traceable";
import { wrapOpenAI } from "langsmith/wrappers/openai";

const tracedClient = wrapOpenAI(new OpenAI());

const generateSql = traceable(
  async (userQuery: string) => {
    const result = await tracedClient.chat.completions.create({
      model: "gpt-5.4-mini",
      messages: [
        {
          role: "system",
          content:
            "Convert the user query to a SQL query. Do not wrap in any markdown tags.",
        },
        {
          role: "user",
          content: userQuery,
        },
      ],
    });
    return result.choices[0].message.content;
  },
  { name: "generate_sql" }
);

// Fetch examples from an existing dataset
const client = new Client();

const examples = client.listExamples({
  datasetName: "generate sql demo",
});

const testExamples: Example[] = [];

for await (const example of examples) {
  testExamples.push(example);
}

ls.describe(
  "generate sql demo",
  () => {
    ls.test.each(testExamples)(
      "generates valid sql",
      async ({ inputs, referenceOutputs }) => {
        const sql = await generateSql(inputs.userQuery);
        ls.logOutputs({ sql });
        expect(sql).toEqual(referenceOutputs?.sql);
      }
    );
  }
);
```

## 출력 기록하기

테스트를 실행할 때마다 테스트는 데이터셋 예제와 동기화되고 실행으로 추적됩니다. 실행의 최종 출력을 추적하려면 다음과 같이 [`ls.logOutputs()`](https://reference.langchain.com/javascript/langsmith/lib/vitest/logOutputs)를 사용할 수 있습니다.

```typescript
import * as ls from "langsmith/vitest";
// import * as ls from "langsmith/jest";

ls.describe("generate sql demo", () => {
  ls.test(
    "offtopic input",
    {
      inputs: { userQuery: "..." },
      referenceOutputs: { sql: "..." }
    },
    async ({ inputs, referenceOutputs }) => {
      ls.logOutputs({ sql: "SELECT * FROM users;" })
    },
  );
});
```

기록된 출력은 리포터 요약과 LangSmith에 나타납니다.

테스트 함수에서 값을 직접 반환할 수도 있습니다.

```typescript
import * as ls from "langsmith/vitest";
// import * as ls from "langsmith/jest";

ls.describe("generate sql demo", () => {
  ls.test(
    "offtopic input",
    {
      inputs: { userQuery: "..." },
      referenceOutputs: { sql: "..." }
    },
    async ({ inputs, referenceOutputs }) => {
      return { sql: "SELECT * FROM users;" }
    },
  );
});
```

다만 이렇게 하면 어서션 실패나 다른 오류로 테스트가 완료되지 못했을 때 출력이 나타나지 않는다는 점을 기억하세요.

## 중간 호출 추적하기

LangSmith는 테스트 케이스가 실행되는 동안 발생하는 추적 가능한 모든 중간 호출을 자동으로 추적합니다.

## 특정 테스트만 실행하거나 건너뛰기

`ls.test()`와 `ls.describe()`에 Vitest/Jest의 `.skip`과 `.only` 메서드를 체이닝할 수 있습니다.

```typescript
import * as ls from "langsmith/vitest";
// import * as ls from "langsmith/jest";

ls.describe("generate sql demo", () => {
  ls.test.skip(
    "offtopic input",
    {
      inputs: { userQuery: "..." },
      referenceOutputs: { sql: "..." }
    },
    async ({ inputs, referenceOutputs }) => {
      return { sql: "SELECT * FROM users;" }
    },
  );
  ls.test.only(
    "other",
    {
      inputs: { userQuery: "..." },
      referenceOutputs: { sql: "..." }
    },
    async ({ inputs, referenceOutputs }) => {
      return { sql: "SELECT * FROM users;" }
    },
  );
});
```

## 테스트 모음 구성하기

전체 모음에는 `ls.describe()`에 추가 인수를 전달하고, 개별 테스트에는 `ls.test()`에 `config` 필드를 전달해 메타데이터나 사용자 지정 클라이언트 같은 값으로 테스트 모음을 구성할 수 있습니다.

```typescript
ls.describe("test suite name", () => {
  ls.test(
    "test name",
    {
      inputs: { ... },
      referenceOutputs: { ... },
      // Extra config for the test run
      config: { tags: [...], metadata: { ... } }
    },
    {
      name: "test name",
      tags: ["tag1", "tag2"],
      skip: true,
      only: true,
    }
  );
}, {
  testSuiteName: "overridden value",
  metadata: { ... },
  // Custom client
  client: new Client(),
});
```

테스트 모음은 `process.env.ENVIRONMENT`, `process.env.NODE_ENV`, `process.env.LANGSMITH_ENVIRONMENT`에서 환경 변수를 자동으로 추출해, 만들어진 실험에 메타데이터로 설정합니다. 그런 다음 LangSmith UI에서 메타데이터로 실험을 필터링할 수 있습니다.

구성 옵션의 전체 목록은 [API 레퍼런스](https://reference.langchain.com/javascript/langsmith/lib/vitest/describe)를 참고하세요.

## 드라이런 모드

결과를 LangSmith에 동기화하지 않고 테스트를 실행하려면 LangSmith 추적 환경 변수를 생략하거나 환경에 `LANGSMITH_TEST_TRACKING=false`를 설정하면 됩니다.

테스트는 평소대로 실행되지만 실험 로그는 LangSmith로 전송되지 않습니다.
