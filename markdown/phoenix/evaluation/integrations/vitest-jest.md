<!-- 원문: https://arize.com/docs/phoenix/evaluation/integrations/vitest-jest | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Vitest와 Jest로 CI에서 평가하기

Phoenix 클라이언트는 평가를 Vitest나 Jest 테스트로 실행하고 Phoenix에 기록합니다. 각 스위트 실행은 실험입니다. 실패한 테스트나 충족하지 못한 인수 기준은 CI 작업을 실패시킵니다.

Python은 [pytest](pytest.md)를 참고하세요. 태스크마다 k번 시도하는 샌드박스 태스크에서 에이전트의 작업을 테스트하려면 [Harbor](harbor-ci.md)를 참고하세요. 데이터셋의 모든 예제에 하나의 작업과 같은 평가자를 실행하려면 [`runExperiment`](https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/experiments)를 사용하세요. 여러 방식을 비교하려면 [CI에서 평가하기](overview.md)를 참고하세요.

## 요구 사항

- `@arizeai/phoenix-client`
- Vitest 1 이상 또는 Jest 27 이상
- Phoenix 서버 15.0.0 이상

=== "Vitest"

    ```bash
    npm install -D @arizeai/phoenix-client vitest
    ```

=== "Jest"

    ```bash
    npm install -D @arizeai/phoenix-client jest ts-jest typescript
    ```

## 테스트 러너 설정하기

평가를 `*.eval.ts` 파일에 넣고 자체 설정을 지정해 단위 테스트와 함께 실행되지 않게 하세요. Phoenix 리포터는 테스트 출력 끝에 요약을 추가합니다.

=== "phoenix.vitest.config.ts"

    ```ts
    import { defineConfig } from "vitest/config";

    export default defineConfig({
      test: {
        include: ["**/*.eval.ts"],
        reporters: ["default", "@arizeai/phoenix-client/vitest/reporter"],
        testTimeout: 30_000,
      },
    });
    ```

=== "phoenix.jest.config.cjs"

    ```js
    module.exports = {
      preset: "ts-jest",
      testMatch: ["**/*.eval.ts"],
      reporters: ["default", "@arizeai/phoenix-client/jest/reporter"],
      testTimeout: 30_000,
    };
    ```

## 테스트 작성하기

테스트 러너의 `describe`와 `test` 대신 Phoenix 클라이언트의 것을 사용하세요.

```ts title="support-agent.eval.ts"
import * as px from "@arizeai/phoenix-client/vitest";
import { expect } from "vitest";

// Replace with a call to your support agent.
async function answerCustomer(message: string): Promise<string> {
  const answers: Record<string, string> = {
    "I was charged twice for order 48213.":
      "I refunded the duplicate charge of $64.99 for order 48213. It reaches your card in 5 to 10 business days.",
    "Where is order 51907? It was due on Tuesday.":
      "Order 51907 is two days late. UPS now expects to deliver it on Thursday, tracking number 1Z84X2E60395.",
    "My headphones broke 45 days after delivery. Can I get a refund?":
      "Under our refund policy, refunds close 30 days after delivery, but your headphones are under warranty for 1 year. I can send a replacement.",
    "How do I cancel my Plus membership before it renews?":
      "Go to Account > Membership and select Cancel membership. Under our membership policy, you keep Plus until the end of the billing period.",
  };
  return answers[message] ?? "Sorry, I couldn't find an answer to that.";
}

const CASES = [
  {
    id: "duplicate-charge",
    input: { message: "I was charged twice for order 48213." },
    expected: { mustInclude: "refunded" },
  },
  {
    id: "late-delivery",
    input: { message: "Where is order 51907? It was due on Tuesday." },
    expected: { mustInclude: "Thursday" },
  },
  {
    id: "refund-after-30-days",
    input: { message: "My headphones broke 45 days after delivery. Can I get a refund?" },
    expected: { mustInclude: "warranty" },
  },
  {
    id: "cancel-membership",
    input: { message: "How do I cancel my Plus membership before it renews?" },
    expected: { mustInclude: "Cancel membership" },
  },
];

px.describe("support-agent-regression", () => {
  px.test.each(CASES)((row) => row.id ?? "case", async ({ input, expected }) => {
    const answer = await answerCustomer(input.message);
    px.logOutput({ answer });
    px.logAnnotation({ name: "response-length", score: answer.split(" ").length });
    expect(answer).toContain(expected?.mustInclude);
  });
});
```

Jest에서는 `@arizeai/phoenix-client/jest`에서 `px`를, `@jest/globals`에서 `expect`를 임포트하세요.

| Vitest 또는 Jest | Phoenix |
| --- | --- |
| `px.describe()` | 스위트의 이름을 가진 데이터셋 |
| `px.test()` 또는 `px.test.each()`의 행 | `input`과 참조 출력 `expected`가 있는 데이터셋 예제 |
| 각 스위트 실행 | 데이터셋에 대한 실험 |
| `px.logOutput()` 또는 테스트가 반환하는 값 | 실행의 출력 |
| 테스트 결과 | `pass` 주석: 테스트가 통과하면 점수 1, 실패하면 0 |
| `px.logAnnotation()`과 `px.evaluate()` | 지정한 이름을 가진 주석 |

입력을 편집할 때 새 예제가 추가되는 대신 해당 예제가 업데이트되도록 `id`를 설정하세요. `id`가 없으면 클라이언트는 입력으로 예제를 일치시킵니다. 건너뛴 테스트는 기록되지 않습니다.

## 테스트 실행하기

Phoenix 서버의 URL을 설정합니다. 인증이 켜져 있으면 API 키를 설정합니다.

```bash
export PHOENIX_ENDPOINT=http://localhost:6006
export PHOENIX_API_KEY=<your-api-key>
npx vitest run --config phoenix.vitest.config.ts
```

Jest에서는 `npx jest --config phoenix.jest.config.cjs`를 실행하세요.

리포터는 각 스위트의 요약을 출력합니다. 테스트가 실패하거나 실행이 인수 기준을 충족하지 못하면 요약에 그러한 각 실행과 트레이스 ID도 표시됩니다. Phoenix의 데이터셋과 실험으로 연결되는 링크도 있습니다. 모든 스위트에 이 세부 정보를 표시하려면 `PHOENIX_TEST_REPORTER=verbose`로 설정하세요.

기록하지 않고 테스트를 실행하려면 `PHOENIX_TEST_TRACKING=false`로 설정하세요.

## 집계 점수에 게이트 두기

모델은 실행마다 다른 답변을 내므로 낮은 점수 하나가 항상 회귀인 것은 아닙니다. 인수 기준은 모든 실행에 걸친 점수가 임계값에 못 미치면 스위트를 실패시킵니다. 인수 기준은 모든 테스트 이후에 확인되며, 모든 테스트가 통과하더라도 충족하지 못한 기준은 스위트를 실패시킵니다.

기준을 추가하려면 `px.describe()`의 세 번째 인수로 전달합니다. `support-agent.eval.ts`에 있는 스위트의 이 버전에서는 각 테스트가 지연 시간과 답변이 정책을 인용하는지도 기록합니다.

```ts title="support-agent.eval.ts"
px.describe(
  "support-agent-regression",
  () => {
    px.test.each(CASES)((row) => row.id ?? "case", async ({ input, expected }) => {
      const start = performance.now();
      const answer = await answerCustomer(input.message);
      px.logOutput({ answer });
      px.logAnnotation({ name: "response-length", score: answer.split(" ").length });
      px.logAnnotation({ name: "latency-ms", score: performance.now() - start });
      px.logAnnotation({ name: "cites-policy", score: answer.includes("policy") });
      expect(answer).toContain(expected?.mustInclude);
    });
  },
  {
    acceptanceCriteria: [
      {
        annotationName: "cites-policy",
        metric: "passRate",
        passFn: (annotation) => annotation.score === true,
        minPassRate: 0.9,
      },
      { annotationName: "latency-ms", metric: "average", threshold: 2000, direction: "minimize" },
    ],
  },
);
```

네 테스트가 모두 통과하지만 네 답변 중 두 개만 정책을 인용하므로 스위트가 실패합니다.

```text
Acceptance criteria failed:
  FAIL cites-policy passRate 0.500 (need pass rate >= 0.900; 4 of 4 runs)
```

| 필드 | 설명 |
| --- | --- |
| `annotationName` | 확인할 주석. |
| `metric` | `"average"`: 평균 점수가 `threshold`에 도달해야 합니다. `"passRate"`: `passFn`이 `true`를 반환하는 실행의 비율이 `minPassRate`에 도달해야 합니다. |
| `threshold` | `average`용. 평균이 도달해야 하는 값. |
| `direction` | `average`용. `"maximize"`(기본값): 평균이 `threshold` 이상이어야 합니다. `"minimize"`: 평균이 `threshold` 이하여야 합니다. 지연 시간과 비용에는 `"minimize"`를 사용하세요. |
| `passFn` | `passRate`용. `score`, `label`, `explanation`, `metadata`가 있는 한 실행의 주석을 받아 실행이 통과하면 `true`를 반환하는 함수. |
| `minPassRate` | `passRate`용. 0~1의 값. `1`은 모든 실행이 통과해야 함을 뜻합니다. |

기준은 해당 주석을 기록한 실행만 사용합니다. 불리언 점수는 1 또는 0으로 계산됩니다. 실행이 주석을 두 번 이상 기록하면 마지막 값이 사용됩니다. 해당 주석을 기록한 실행이 없으면 기준은 실패합니다.

LLM 심사자로 평가하려면 [분류기](../how-to-evals/custom-llm-evaluators.md) 같은 `@arizeai/phoenix-evals`의 평가자를 `px.evaluate()`에 전달합니다. Phoenix는 각 평가를 테스트의 트레이스와 별도로 추적합니다.

## CI에서 실행하기

테스트나 인수 기준이 실패하면 테스트 러너는 0이 아닌 코드로 종료되고 CI 작업이 실패합니다. Phoenix로의 업로드가 실패해도 테스트 결과는 바뀌지 않습니다.

```yaml title=".github/workflows/evals.yml"
name: evals
on: pull_request

jobs:
  evals:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - run: npm ci
      - run: npx vitest run --config phoenix.vitest.config.ts
        env:
          PHOENIX_ENDPOINT: ${{ secrets.PHOENIX_ENDPOINT }}
          PHOENIX_API_KEY: ${{ secrets.PHOENIX_API_KEY }}
```

## Phoenix의 결과

실패한 스위트의 요약은 해당 실험으로 연결됩니다. 데이터셋의 **Experiments** 탭에는 스위트 실행마다 실험 하나가 각 주석의 평균과 함께 표시됩니다.

![스위트를 여섯 번 실행한 뒤 support-agent-regression 데이터셋의 Experiments 탭. 각 실행의 지연 시간과 pass 및 cites-policy 점수 차트, 실험 표가 있습니다](../../../../phoenix/img/assets_images_phoenix-docs-images_evaluation_integrations_vitest-experiments.webp)

실험에서 `evals["pass"].score == 0` 필터는 실패한 테스트만 표시합니다.

## 옵션

전체 API는 [TypeScript 레퍼런스](https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/ci-evals)에 있습니다.

### 함수

| 함수 | 설명 |
| --- | --- |
| `px.logOutput(value)` | 실행의 출력을 기록합니다. 두 번째 호출은 첫 번째 값을 대체합니다. |
| `px.logAnnotation({ name, score, label, explanation, metadata, annotatorKind })` | 주석을 기록합니다. 불리언 점수는 1 또는 0으로 저장됩니다. `annotatorKind`는 기본적으로 `"CODE"`입니다. `pass`라는 이름은 예약되어 있으며 무시됩니다. |
| `px.evaluate(evaluator, params)` | `name`, `evaluate`, 선택적 `kind`가 있는 객체인 평가자를 실행하고 결과를 기록합니다. `params`가 없으면 평가자는 테스트의 `input`, `output`, `expected`, `metadata`, `traceId`를 받습니다. |
| `px.traceEvaluator(fn, { name })` | 각 호출이 평가로 추적되도록 함수를 감쌉니다. 함수가 `{ name, score }`를 반환하면 결과가 주석으로 기록됩니다. |

### 스위트 옵션

`px.describe()`의 세 번째 인수로 전달합니다.

| 옵션 | 설명 | 기본값 |
| --- | --- | --- |
| `datasetName` | 데이터셋과 실험의 이름. | 스위트 이름 |
| `description` | 데이터셋과 실험의 설명. | `Phoenix test dataset auto-generated from <suite name>` |
| `metadata` | 각 실험의 메타데이터. 클라이언트는 `PHOENIX_ENVIRONMENT`, `ENVIRONMENT` 또는 `NODE_ENV`에서 `environment`도 추가합니다. | |
| `repetitions` | 각 테스트를 실행할 횟수. 각 반복은 같은 예제에 대한 실행입니다. | `PHOENIX_TEST_REPETITIONS` 또는 `1` |
| `dryRun` | `true`는 기록하지 않고 스위트를 실행합니다. | `false` |
| `acceptanceCriteria` | [집계 점수에 게이트 두기](#gate-on-aggregate-scores)를 참고하세요. | |
| `client` | 다른 서버나 헤더를 사용하기 위한 `createClient()`의 클라이언트. | 환경 변수에서 만든 클라이언트 |

### 테스트 필드

| 필드 | 설명 |
| --- | --- |
| `input` | 필수. 예제의 입력. |
| `expected` | 참조 출력. `reference`와 `output`은 이 필드의 다른 이름입니다. 하나만 설정하세요. |
| `id` | 예제의 ID. |
| `metadata` | 예제의 메타데이터. |
| `splits` | 예제의 분할. |
| `repetitions` | 이 테스트를 실행할 횟수. |
| `dryRun` | `true`는 기록하지 않고 이 테스트를 실행합니다. |

### 환경 변수

| 변수 | 설명 | 기본값 |
| --- | --- | --- |
| `PHOENIX_ENDPOINT` | Phoenix 서버의 URL. | `http://localhost:6006` |
| `PHOENIX_API_KEY` | 인증이 켜져 있는 경우의 API 키. | |
| `PHOENIX_TEST_TRACKING` | `false`, `0`, `off`, `no`는 기록하지 않고 모든 스위트를 실행합니다. | 기록 켜짐 |
| `PHOENIX_TEST_REPETITIONS` | `repetitions`를 설정하지 않은 테스트와 스위트의 반복 횟수. | `1` |

리포터 설정은 [TypeScript 레퍼런스](https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/ci-evals)를 참고하세요. 다른 연결 변수는 [환경 변수](https://arize.com/docs/phoenix/sdk-api-reference#environment-variables)를 참고하세요.

## 다음 단계

- [프로젝트 평가자 모니터링하기](../project-evaluators/monitor.md): 실제 트래픽에 대한 평가자의 상태와 결과를 다룹니다.
- [pytest로 CI에서 평가하기](pytest.md): Python으로 작성한 같은 테스트입니다.
- [Harbor로 CI에서 에이전트 평가하기](harbor-ci.md): pass@1과 pass@k로 게이트를 두는 샌드박스 에이전트 태스크입니다.
