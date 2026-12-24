<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/ci-evals-vitest | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# CI 평가 테스트: Vitest

@arizeai/phoenix-client/vitest를 Vitest 프로젝트에 연결하기

`@arizeai/phoenix-client/vitest`는 Vitest 진입점과 함께, 실행이 끝날 때 Phoenix 형식의 요약을 출력하는 선택적 리포터를 제공합니다.

## 설정

평가 파일이 일반 단위 테스트 설정에 휩쓸려 들어가지 않도록 별도의 `phoenix.vitest.config.ts`를 만드세요.

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["**/*.eval.?(c|m)[jt]s"],
    reporters: ["default", "@arizeai/phoenix-client/vitest/reporter"],
    setupFiles: ["dotenv/config"],
    testTimeout: 30000,
  },
});
```

- `include`는 `*.eval.ts` 규칙과 일치하는 파일을 찾아 평가 스위트를 단위 테스트와 분리합니다.
- `reporters`는 Vitest의 기본 진단을 유지하고 Phoenix 요약 블록을 활성화합니다.
- `setupFiles: ["dotenv/config"]`는 `.env`에서 `PHOENIX_ENDPOINT`, `PHOENIX_API_KEY`와 그 밖의 환경 변수를 로드합니다.
- LLM 호출이 느릴 수 있으므로 `testTimeout`을 늘렸습니다.

!!! note

    `jsdom` 테스트 환경은 지원되지 않습니다. `environment`를 생략하거나 `"node"`로 설정하세요.

`package.json`에 스크립트를 추가합니다.

```json
{
  "scripts": {
    "eval": "vitest run --config phoenix.vitest.config.ts"
  }
}
```

이 스크립트는 의도적으로 감시 모드 대신 `vitest run`을 사용합니다. 많은 평가자가 오래 걸리는 LLM 호출을 포함하기 때문입니다.

## API

```ts
import * as px from "@arizeai/phoenix-client/vitest";
```

### `describe(name, fn, config?)`

Phoenix 테스트 스위트를 선언합니다. 스위트 이름은 Phoenix 서버에서 데이터셋과 실험의 이름이 됩니다. `describe.only`와 `describe.skip`은 Vitest의 변형과 똑같이 작동합니다.

```ts
px.describe("my suite", () => { ... }, {
  datasetName: "override-dataset-and-experiment-name",
  description: "what this suite is for",
  metadata: { model: "gpt-4o-mini" },
  client: myCustomPhoenixClient, // overrides createClient()
  repetitions: 3,                // run each test in this suite 3x
  acceptanceCriteria: [
    { annotationName: "token_f1", metric: "average", threshold: 0.8 },
    {
      annotationName: "token_f1",
      metric: "passRate",
      passFn: (a) => typeof a.score === "number" && a.score >= 0.5,
      minPassRate: 0.9,
    },
  ],
  dryRun: true,                  // run this suite locally; sync nothing
});
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `datasetName` | `string` | 데이터셋 / 실험 이름을 재정의합니다(기본값은 스위트 이름). |
| `description` | `string` | 데이터셋과 실험에 기록되는 설명. |
| `metadata` | `Record<string, unknown>` | 실험에 적용되는 스위트 수준 메타데이터. |
| `client` | `PhoenixClient` | 미리 설정된 `@arizeai/phoenix-client` 인스턴스. |
| `repetitions` | `number` | 스위트의 각 테스트를 이 횟수만큼 실행합니다(기본값 `1`, `PHOENIX_TEST_REPETITIONS`가 기본값을 재정의). 테스트별 `repetitions`가 우선합니다. |
| `acceptanceCriteria` | `AcceptanceCriterion[]` | 모든 테스트가 실행된 뒤 스위트를 실패시키는 집계 주석 임계값. |
| `dryRun` | `boolean` | 스위트 전체를 로컬에서 실행합니다. Phoenix에 데이터셋, 실험, 실행, 주석이 만들어지지 않습니다. `PHOENIX_TEST_TRACKING=false`와 효과가 같지만 이 스위트로 범위가 한정됩니다. |

### `test(name, params, fn, timeout?)`

Phoenix 테스트 케이스 하나를 선언합니다. `params` 객체는 Phoenix `Example` 필드를 담습니다. `test.only`, `test.skip`, `test.each`는 Vitest의 의미를 그대로 따릅니다. `it`은 `test`를 다시 내보낸 것입니다.

```ts
px.test(
  "a case",
  {
    input: { userQuery: "..." },
    expected: { sql: "..." },
    metadata: { hard: true },
    id: "stable-example-id",
  },
  async ({ input, expected, metadata }) => {
    const sql = await myApp(input.userQuery);
    px.logOutput({ sql });
    expect(sql).toEqual(expected?.sql);
  },
);
```

| 매개변수 필드 | 매핑 대상 |
|---|---|
| `input` | `Example.input` |
| `expected` | `Example.output`(참조) |
| `metadata` | `Example.metadata` |
| `id` | `Example.id`(안정적인 업서트 ID) |
| `repetitions` | 이 예제에 대한 실행 횟수(스위트 값을 재정의). `"<name> [rep i/N]"`으로 보고됩니다. |
| `dryRun` | `true`이면 스위트가 동기화되더라도 이 케이스는 일반 로컬 테스트로 실행됩니다. 데이터셋 예제도 실행도 없고 아무것도 업로드되지 않습니다. |

### `test.each(table)(name, fn, timeout?)`

같은 테스트 본문을 여러 예제에 대해 실행합니다.

```ts
const DATASET = [
  { input: { userQuery: "whats up" }, expected: { sql: "n/a" } },
  { input: { userQuery: "how are you?" }, expected: { sql: "n/a" } },
];

px.describe("offtopic inputs", () => {
  px.test.each(DATASET)("offtopic input", async ({ input, expected }) => {
    const sql = await myApp(input.userQuery);
    px.logOutput({ sql });
  });
});
```

이름 템플릿은 Vitest의 `test.each`와 동등하게 `%i`, `%s`, `%j`를 지원합니다. 자리표시자가 없으면 행 인덱스가 뒤에 붙습니다.

### 로깅

- `px.logOutput(value)`는 실행의 실제 `output`을 기록합니다.
- `px.logAnnotation({ name, score, ... })`은 주석을 기록합니다.
- `px.evaluate(evaluator, params?)`는 평가자 객체를 실행하고 그 결과를 평가자 트레이스에 연결된 주석으로 기록합니다. 평가자는 `@arizeai/phoenix-evals.createEvaluator()`, `asExperimentEvaluator()`에서 만든 것이거나 일반 `{ name, evaluate }` 객체일 수 있습니다.

전체 주석 형태는 [CI 평가 테스트 주석](ci-evals-annotations.md)을 참고하세요.

### 인수 기준

CI에서 집계된 주석 점수로 스위트에 게이트를 두려면 `acceptanceCriteria`를 사용하세요. 기준은 스위트가 끝난 *이후에* 실행되므로 모든 케이스가 그대로 실행되고, 리포터는 실패하기 전에 전체 점수표를 표시합니다. 각 기준은 하나의 `metric`으로 하나의 주석(`annotationName`으로 지정)을 집계합니다.

- `metric: "average"`: 전체 품질에 게이트를 둡니다. 모든 실행의 평균 점수가 `threshold`를 충족해야 합니다(`direction` 방향으로 비교).
- `metric: "passRate"`: 일관성에 게이트를 둡니다. 각 실행은 `passFn` 조건 함수가 `true`를 반환하면 통과하고, 스위트는 통과한 실행의 비율이 `minPassRate` 이상이면 통과합니다(예: `minPassRate: 0.9` ⇒ 90%가 통과해야 함).

`passFn`은 실행의 주석을 받아 불리언을 반환하므로 점수 하한, 범위, 레이블 일치, 메타데이터 검사 등 어떤 통과 규칙이든 표현할 수 있습니다.

```ts
px.describe("text-to-sql scorecard", () => {
  // tests log token_f1 (0–1), valid_sql (boolean), and latency_ms annotations
}, {
  acceptanceCriteria: [
    // overall quality: the mean token_f1 must be >= 0.8
    { annotationName: "token_f1", metric: "average", threshold: 0.8 },
    // consistency: at least 90% of runs must score >= 0.7 on token_f1
    {
      annotationName: "token_f1",
      metric: "passRate",
      passFn: (a) => typeof a.score === "number" && a.score >= 0.7,
      minPassRate: 0.9,
    },
    // hard floor: every run must produce valid SQL (boolean must be true)
    {
      annotationName: "valid_sql",
      metric: "passRate",
      passFn: (a) => a.score === true,
      minPassRate: 1,
    },
    // budget: lower is better, so the mean latency must stay <= 800ms
    {
      annotationName: "latency_ms",
      metric: "average",
      threshold: 800,
      direction: "minimize",
    },
  ],
});
```

| 필드 | 설명 |
|---|---|
| `annotationName` | 집계할 주석. 실행이 같은 주석을 두 번 이상 기록하면 마지막 것이 사용됩니다. |
| `metric` | `"average"`는 `annotationName`에 기록된 숫자/불리언 점수의 평균을 `threshold`와 비교합니다(평균이 유지되면 약한 실행을 허용). `"passRate"`는 주석이 있는 실행 중 `passFn`이 `true`를 반환하는 실행을 세고, 그 **비율**이 `minPassRate`에 도달할 것을 요구합니다. |
| `threshold` | **`average` 전용.** 평균이 충족해야 하는 기준값(`direction` 방향). |
| `direction` | **`average` 전용.** `"maximize"`(기본값, 평균이 높을수록 좋으며 `>=`일 때 `threshold`를 충족) 또는 `"minimize"`(낮을수록 좋으며 `<=`일 때 충족). 비용, 지연 시간, 오류율에는 `"minimize"`를 사용하세요. |
| `passFn` | **`passRate` 전용.** `annotationName`에 대한 마지막 주석(`score`, `label`, `explanation`, `metadata`, …)을 받아 실행 하나가 통과하는지 결정하는 `(annotation) => boolean` 조건 함수. |
| `minPassRate` | **`passRate` 전용.** 스위트가 통과하기 위해 통과해야 하는, 주석이 있는 실행의 최소 비율(`0`–`1`, `1` = 전부). `passRate >= minPassRate`이면 스위트가 통과합니다. |

**집계되는 실행.** 기준은 해당 주석을 기록한 실행에 대해 계산됩니다. 모든 테스트가 같은 주석을 기록할 필요는 없으므로, 주석이 없는 실행은 실패가 아니라 그 기준의 대상 밖입니다. 기록하기 전에 예외를 던진 테스트는 이미 실패한 Vitest 테스트이므로 다시 세지 않습니다. 건너뛴 테스트는 제외됩니다. 드라이 런 테스트는 로컬에서 실제로 실행되므로 포함됩니다.

**예외적인 경우.** 숫자/불리언 점수가 없는 `average` 기준이나 주석이 한 번도 기록되지 않은 `passRate` 기준은 공허하게 통과하지 않고 실패합니다.

리포터의 `Acceptance Criteria` 블록에서 보고되는 값은 `average`의 경우 **평균**이고, `passRate`의 경우 **주석이 있는 실행 중 통과한 비율**입니다(따라서 완전히 통과한 `passRate` 기준은 `1.000`으로 표시됩니다). 각 줄은 커버리지로 끝납니다. 예를 들어 `70 of 100 runs`는 스위트에서 건너뛰지 않은 전체 실행 중 기준이 다룬 실행을 뜻합니다. 모든 테스트가 주석을 기록해야 하는 경우라면, 여기서 차이가 나는 것은 일부 실행이 기록하지 않았다는 뜻입니다.

## 리포터 출력

`@arizeai/phoenix-client/vitest/reporter`가 로드되면 러너는 실행이 끝날 때 통과/실패 수, 주석 집계, 인수 기준, Phoenix 데이터셋과 실험 링크가 담긴 블록을 스위트마다 출력합니다. 기본 Vitest 리포터도 함께 실행됩니다.
