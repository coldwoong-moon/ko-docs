<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/ci-evals | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# CI 평가 테스트

데이터셋 기반 Phoenix 평가를 Vitest 또는 Jest 테스트로 실행하기

`@arizeai/phoenix-client/vitest`와 `@arizeai/phoenix-client/jest`를 사용하면 로컬 개발과 CI에 깔끔하게 들어맞는 일반 Vitest 또는 Jest 테스트로 평가를 작성할 수 있습니다. 각 `describe()` 블록은 Phoenix 데이터셋과 새 실험이 되고, 각 `test()`는 데이터셋 예제와 기록된 실험 실행이 되며, 어설션 결과는 `pass` 불리언 주석으로 캡처됩니다. `logOutput()` / `logAnnotation()` / `evaluate()`로 기록한 것은 모두 실행에 남습니다. 스위트 수준의 `acceptanceCriteria`는 집계된 주석 지표를 기준으로 CI를 실패시킬 수 있습니다. 예를 들어 평균 품질이 `0.8` 아래로 떨어질 때 실패시킬 수 있습니다.

추적은 `@arizeai/phoenix-otel`(OpenInference)이 제공합니다. OpenInference로 계측된 LLM 호출과 에이전트 호출은 각 테스트의 작업 스팬 아래에 자식 스팬으로 나타납니다.

## 설치

```bash
npm install -D @arizeai/phoenix-client @arizeai/phoenix-evals vitest dotenv
# or, for jest:
npm install -D @arizeai/phoenix-client @arizeai/phoenix-evals jest dotenv
```

## 최소 예제

```ts
import * as px from "@arizeai/phoenix-client/vitest";
import { expect } from "vitest";

px.describe("generate sql demo", () => {
  px.test(
    "generates select all",
    {
      input: { userQuery: "Get all users from the customers table" },
      expected: { sql: "SELECT * FROM customers;" },
    },
    async ({ input, expected }) => {
      const sql = await myApp(input.userQuery);
      px.logOutput({ sql });
      expect(sql).toEqual(expected?.sql);
    },
  );
});
```

## `node_modules`의 문서와 소스

설치한 뒤에는 코딩 에이전트가 설치된 패키지를 직접 살펴볼 수 있습니다.

```text
node_modules/@arizeai/phoenix-client/docs/
node_modules/@arizeai/phoenix-client/src/
```

이렇게 하면 에이전트는 버전이 일치하는 문서와 함께, 프로젝트에 실제로 포함된 구현을 그대로 얻습니다.

## 모듈 맵

| 임포트 | 용도 |
|---|---|
| `@arizeai/phoenix-client/vitest` | Vitest 진입점(`describe`, `test`, `it`, `logOutput`, `logAnnotation`, `evaluate`) |
| `@arizeai/phoenix-client/vitest/reporter` | 실행이 끝날 때 Phoenix 형식의 요약을 출력하는 Vitest 리포터 |
| `@arizeai/phoenix-client/jest` | 같은 API를 Jest 전역 객체에 연결한 것 |
| `@arizeai/phoenix-client/jest/reporter` | Jest 리포터 |

## Phoenix 용어

공개 API는 처음부터 끝까지 Phoenix 용어를 사용합니다. 이 패키지에서 보는 이름은 Phoenix UI와 REST API에 표시되는 이름과 일치합니다.

| 테스트 필드 | Phoenix 개념 |
| --- | --- |
| `input` | `Example.input` |
| `expected` | `Example.output`(참조) |
| `metadata` | `Example.metadata` |
| `id` | `Example.id`(안정적인 업서트 ID) |
| `logOutput(value)` | `ExperimentRun.output` |
| `Annotation.name` | `ExperimentEvaluation.name` |
| `Annotation.score` | `ExperimentEvaluationResult.score` |
| `Annotation.label` | `ExperimentEvaluationResult.label` |
| `Annotation.explanation` | `ExperimentEvaluationResult.explanation` |
| `Annotation.annotatorKind`  | `annotator_kind`(`LLM` / `CODE` / `HUMAN`) |

## 설정

Vitest와 Jest 하위 모듈은 표준 `@arizeai/phoenix-client` 및 `@arizeai/phoenix-otel` 설정을 재사용하므로, 표준 Phoenix 환경 변수로 설정합니다.

| 변수 | 용도 |
| --- | --- |
| `PHOENIX_ENDPOINT` | Phoenix 기본 URL |
| `PHOENIX_API_KEY` | Phoenix용 Bearer 토큰 |
| `PHOENIX_CLIENT_HEADERS` | Phoenix 클라이언트와 트레이서로 전달되는 선택적 JSON 헤더 |
| `PHOENIX_TEST_TRACKING=false` | 현재 실행에서 Phoenix로의 동기화를 비활성화(기록은 기본적으로 켜져 있음) |
| `PHOENIX_TEST_REPETITIONS` | 각 테스트를 실행하는 기본 횟수 |
| `PHOENIX_TEST_REPORTER=verbose` | 모든 테스트 행과 테스트별 `output:` 세부 정보를 표시(기본값은 간결한 보기) |
| `PHOENIX_TEST_REPORTER_MAX_ROWS` | 간결한 모드에서 스위트마다 표시하는 최대 테스트 행 수(기본값 `10`, 실패는 절대 숨기지 않음) |
| `PHOENIX_TEST_COLOR` | ANSI 색상을 강제로 켜거나 끔(그렇지 않으면 자동: TTY에서는 켜지고 CI / `NO_COLOR`에서는 꺼짐) |

`describe()`는 설정 객체에서 `repetitions`와 `dryRun`도 받으며, 집계 점수 임계값을 위한 `acceptanceCriteria`도 받습니다. `test()`는 매개변수에서 `repetitions`와 `dryRun`을 받습니다. [CI 평가 테스트: Vitest](ci-evals-vitest.md) / [CI 평가 테스트: Jest](ci-evals-jest.md)를 참고하세요.

## 반복

비결정성을 측정하려면 테스트(또는 스위트 전체)를 두 번 이상 실행하세요. 각 반복은 같은 데이터셋 예제에 대한 별도의 실험 실행이며 자체 `repetition_number`를 가지므로 Phoenix 비교 보기에서 나란히 정렬됩니다. 결정 순서는 테스트별 `repetitions` → 스위트 `repetitions` → `PHOENIX_TEST_REPETITIONS` → `1`입니다.

## 드라이 런 모드

드라이 런은 테스트 본문을 실행하지만(트레이서가 연결되어 있으면 추적도 함) Phoenix에 데이터셋, 실험, 실행, 주석을 만들지 않습니다. 리포터는 여전히 로컬 요약을 출력합니다.

- **전체 프로세스**: `PHOENIX_TEST_TRACKING=false`.
- **스위트 하나**: `describe(name, fn, { dryRun: true })`.
- **테스트 하나**: `test(name, { input, dryRun: true }, fn)`. 스위트의 나머지가 동기화되더라도 이 케이스는 데이터셋 예제 없이, 아무것도 업로드하지 않고 일반 로컬 테스트로 실행됩니다.

## 리포터 출력

Vitest 리포터와 Jest 리포터는 실행이 끝날 때 Phoenix 형식의 요약을 출력합니다. 기본 출력은 **간결**하며 큰 스위트에도 잘 맞습니다.

- 모든 스위트에 걸친 **점수판**: 통과 수, 게이트가 적용된 지표의 평균, 인수 판정, 실험 링크를 스위트마다 한 행으로 표시합니다.
- 스위트별 **결과 테이블**: 실패와 평가자 *미달*(주석 점수가 인수 기준에 못 미치는 실행)만 표시하며, 스위트 전체에 대한 `AGGREGATE` 행이 있습니다. 통과한 행은 `… N passing rows hidden` 바닥글 뒤에 숨겨집니다. 이 행의 전체 세부 정보(입력, 출력, 주석)는 항상 JSON 아티팩트에 기록됩니다(`PHOENIX_TEST_REPORT_DIR` 참고).

모든 테스트 행을 펼치고 테스트별 `output:` 세부 정보 블록을 다시 표시하려면 `PHOENIX_TEST_REPORTER=verbose`로 설정하세요. `PHOENIX_TEST_REPORTER_MAX_ROWS`는 간결한 모드에서 스위트마다 표시하는 행 수를 제한합니다(실패는 절대 숨기지 않습니다).

## 인수 기준

인수 기준은 스위트를 CI 게이트로 만듭니다. 모든 테스트가 실행된 뒤 Phoenix는 기록된 주석 점수를 집계하고, 충족하지 못한 기준이 있으면 스위트를 실패시킵니다. 인수 기준은 모든 테스트 *이후에* 실행되므로 모든 케이스가 그대로 실행되고, 리포터는 실패하기 전에 전체 점수표를 출력합니다. 따라서 첫 번째 회귀만이 아니라 모든 회귀를 한 번의 실행에서 볼 수 있습니다.

각 기준은 하나의 `metric`으로 하나의 주석(`annotationName`으로 지정)을 집계합니다.

- **`average`**: 전체 품질에 게이트를 둡니다. 모든 실행의 평균 점수가 `threshold`를 충족해야 합니다(`direction` 방향으로 비교). 평균이 유지되는 한 약한 실행 몇 개는 허용됩니다.
- **`passRate`**: 일관성에 게이트를 둡니다. 각 실행은 `passFn` 조건 함수가 `true`를 반환하면 *통과*하고, 스위트는 통과한 실행의 **비율**이 `minPassRate` 이상이면 통과합니다(예: `minPassRate: 0.9` ⇒ 90%가 통과해야 함, `minPassRate: 1` ⇒ 모두 통과해야 함).

`passFn`은 실행의 주석(`score`, `label`, `explanation`, `metadata`, …)을 받아 불리언을 반환하므로 점수 하한, 점수 범위, 레이블 일치, 메타데이터 검사 등 어떤 통과 규칙이든 표현할 수 있습니다.

```ts
px.describe("text-to-sql", () => {
  // each test logs `token_f1` (0–1), `valid_sql` (boolean), and `latency_ms`
}, {
  acceptanceCriteria: [
    // overall quality: the mean token_f1 across the suite must be >= 0.8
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

### 방향

`direction`은 `average` 지표에만 적용됩니다. `passRate`는 자체 비교를 `passFn` 안에 담습니다.

- `"maximize"`(기본값): 높을수록 좋습니다. 평균이 `threshold`에 대해 `>=`이면 충족합니다.
- `"minimize"`: 낮을수록 좋습니다. 평균이 `threshold`에 대해 `<=`이면 충족합니다. 비용, 지연 시간, 오류율 주석에 사용하세요.

### 점수 계산 세부 사항

- **`passFn`의 유연성**: `passFn`은 주석 전체를 받으므로 `passRate` 기준은 점수 하한(`a.score >= 0.7`), 범위(`a.score >= 0.5 && a.score <= 0.9`), 레이블(`a.label === "correct"`) 또는 이들의 어떤 조합에도 게이트를 둘 수 있습니다. 불리언은 `a.score === true` / `false`로 전달됩니다.
- **`average`의 불리언**은 평균을 계산할 때 `1`(`true`) / `0`(`false`)으로 셉니다.
- **중복 주석**: 실행이 같은 `annotationName`을 두 번 이상 기록하면 마지막 것이 사용됩니다.
- **집계되는 실행**: 기준은 해당 주석을 기록한 실행에 대해 계산됩니다. 모든 테스트가 같은 주석을 기록할 필요는 없으므로, 주석이 없는 실행은 실패가 아니라 그 기준의 대상 밖입니다. 주석을 기록하기 전에 예외를 던진 테스트는 Vitest / Jest에서 이미 실패한 테스트이므로 그 기준의 값에 포함되지 않습니다. 하지만 전체 실행 수에는 포함됩니다.
- **누락된 주석**: 숫자/불리언 점수가 없는 `average` 기준이나 주석이 한 번도 기록되지 않은 `passRate` 기준은 공허하게 통과하지 않고 "no … found" 사유와 함께 실패합니다.
- **건너뛰기와 드라이 런**: 건너뛴 테스트는 집계에서 제외됩니다. 드라이 런 테스트는 로컬에서 실제로 실행되므로 포함됩니다.

### 리포터 출력

기준은 모든 테스트가 끝난 뒤 한 번 평가됩니다. 하나라도 실패하면 스위트는 집계된 오류 하나를 던지고, 리포터는 각 기준의 관측값, 충족해야 했던 기준값, 커버리지(`70 of 100 runs`: 건너뛰지 않은 전체 실행 중 주석을 기록한 실행)를 나열한 `Acceptance Criteria` 블록을 출력합니다. 보고되는 값은 `average`의 경우 **평균**이고, `passRate`의 경우 **주석이 있는 실행 중 통과한 비율**입니다(따라서 완전히 통과한 `passRate` 기준은 `1.000`으로 표시됩니다).

## 어디서 시작할까

- [CI 평가 테스트: Vitest](ci-evals-vitest.md): 설정, 리포터, 그리고 Vitest에서 제공되는 전체 `describe` / `test` / `test.each` API
- [CI 평가 테스트: Jest](ci-evals-jest.md): Jest 프로젝트에서의 같은 API
- [CI 평가 테스트 주석](ci-evals-annotations.md): `logAnnotation`, `evaluate`, `Annotation` 형태
