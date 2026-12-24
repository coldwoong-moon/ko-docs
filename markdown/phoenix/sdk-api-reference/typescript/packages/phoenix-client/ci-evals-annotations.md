<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/ci-evals-annotations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# CI 평가 테스트 주석

Phoenix 실험 실행에 주석과 평가자 결과 기록하기

CI 평가 테스트 주석은 `@arizeai/phoenix-client/vitest`와 `@arizeai/phoenix-client/jest` 하위 모듈이 점수, 레이블, 설명이 있는 결과를 실험 실행에 기록하는 방법입니다. 주석은 Phoenix의 `experiment_evaluations` REST 인터페이스에 직접 매핑됩니다. 각 주석은 `ExperimentEvaluationResult` 본문을 가진 `ExperimentEvaluation` 하나가 됩니다.

## `Annotation` 형태

```ts
interface Annotation {
  /** Phoenix evaluation name. Required. */
  name: string;
  /** Numeric or boolean score. Booleans are stored as 0 / 1. */
  score?: number | boolean | null;
  /** Categorical label. */
  label?: string | null;
  /** Free-form explanation, shown in the Phoenix UI. */
  explanation?: string | null;
  /** Custom metadata. */
  metadata?: Record<string, unknown>;
  /** Source of the annotation. Defaults to "CODE". */
  annotatorKind?: "LLM" | "CODE" | "HUMAN";
}
```

필드는 Phoenix의 `ExperimentEvaluationResult`와, 이를 감싸는 평가 본문에 있는 `name` 및 `annotator_kind`에 대응합니다.

## `logAnnotation(annotation)`

현재 실행에 주석 하나를 기록합니다. 반드시 `test()` 본문 안에서 호출해야 합니다.

```ts
import * as px from "@arizeai/phoenix-client/vitest";

px.describe("demo", () => {
  px.test(
    "manual annotation",
    { input: { x: 1 }, expected: { y: 2 } },
    async ({ input, expected }) => {
      const result = myApp(input.x);
      px.logOutput({ y: result });

      px.logAnnotation({
        name: "harmfulness",
        score: 0.2,
        explanation: "no PII detected",
        annotatorKind: "CODE",
      });
    },
  );
});
```

## `evaluate(evaluator, params?)`

평가자 객체를 실행하고 그 결과를 현재 실행의 주석으로 기록합니다. 평가자는 `name`과 `evaluate` 함수가 있는 모든 객체이며, `@arizeai/phoenix-evals.createEvaluator()`와 `@arizeai/phoenix-client/experiments.asExperimentEvaluator()`로 만든 평가자도 포함합니다. 평가자 호출은 OpenInference `EVALUATOR` 스팬으로 추적되고, 주석은 그 평가자 트레이스에 다시 연결됩니다.

`params`를 생략하면 Phoenix가 현재 테스트의 `input`, 기록된 `output`, `expected`, `metadata`, 작업 `traceId`를 제공합니다. `params`를 지정하면 이 기본값 위에 병합됩니다.

```ts
import * as px from "@arizeai/phoenix-client/vitest";
import { createEvaluator } from "@arizeai/phoenix-evals";

const correctness = createEvaluator(
  async ({ output, expected }: {
    output: { sql: string };
    expected: { sql: string };
  }) => {
    const grade = await llmAsJudge(output.sql, expected.sql);
    return {
      score: grade.score,
      label: grade.passed ? "correct" : "incorrect",
      explanation: grade.rationale,
    };
  },
  { name: "correctness", kind: "LLM" },
);

px.describe("generate sql", () => {
  px.test(
    "select all",
    {
      input: { userQuery: "Get all users from the customers table" },
      expected: { sql: "SELECT * FROM customers;" },
    },
    async ({ input, expected }) => {
      const sql = await myApp(input.userQuery);
      px.logOutput({ sql });
      await px.evaluate(correctness, {
        output: { sql },
        expected: expected ?? { sql: "" },
      });
    },
  );
});
```

주석 이름은 `evaluator.name`에서 가져옵니다. 평가자 결과는 숫자, 불리언, 문자열 레이블, `null`, 또는 `score`, `label`, `explanation`, `metadata`가 있는 객체일 수 있습니다.

## `@arizeai/phoenix-evals` 사용하기

`createEvaluator()`는 재사용 가능한 평가자 객체를 제공합니다. `px.evaluate()`는 테스트 컨텍스트에서 그 평가자를 실행하고, 호출을 추적하고, 결과를 실험 실행에 기록합니다. 평가자 자체가 OpenInference 텔레메트리를 사용하면 그 구현 스팬이 평가자 트레이스 아래에 나타납니다.

```ts
import * as px from "@arizeai/phoenix-client/vitest";
import { createEvaluator } from "@arizeai/phoenix-evals";

async function judgeHallucination(answer: string) {
  return llmAsJudge({ answer });
}

const hallucination = createEvaluator(
  async ({ output }: { output: { answer: string } }) => {
    const result = await judgeHallucination(output.answer);
    return {
      score: result.score,
      label: result.label,
      explanation: result.explanation,
    };
  },
  { name: "hallucination", kind: "LLM" },
);
```

일반 평가자를 직접 작성하고 싶다면 같은 형태를 사용하세요.

```ts
const exactMatch = {
  name: "exact_match",
  kind: "CODE" as const,
  evaluate: ({ output, expected }: {
    output: { sql: string };
    expected: { sql: string };
  }) => ({
    score: output.sql === expected.sql,
  }),
};
```

평가자 구현이 자체 자식 스팬을 내보내야 한다면 `createEvaluator()`나 `@arizeai/phoenix-otel`의 OpenInference 데코레이터를 사용하세요. 이전의 `traceEvaluator(fn)` 헬퍼도 원시 함수를 감싸는 용도로 계속 사용할 수 있지만, 평가자 객체가 권장되는 인터페이스입니다.

## 내장 `pass` 주석

모든 테스트는 테스트 본문이 예외를 던졌는지에 따라 `pass` 불리언 주석을 자동으로 기록합니다. 직접 기록할 필요가 없으며, 리포터 요약과 Phoenix의 실행에 포함됩니다.

## CI에서 주석 집계하기

스위트의 `acceptanceCriteria`는 모든 케이스가 실행된 뒤 주석 점수를 집계합니다. 지표가 데이터셋 전체에서 임계값을 충족해야 할 때 사용하세요. `average` 기준값(예: 평균 `correctness >= 0.8`)이나, 실행별 `passFn` 조건 함수를 만족하는 실행의 최소 비율을 요구하는 `passRate` 규칙(예: 실행의 100%가 `valid_sql === true`여야 함)을 쓸 수 있습니다. 전체 설정 형태는 [CI 평가 테스트: Vitest](ci-evals-vitest.md#acceptance-criteria)를 참고하세요.
