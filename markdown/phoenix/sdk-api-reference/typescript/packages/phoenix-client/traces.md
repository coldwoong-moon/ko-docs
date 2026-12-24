<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/traces | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 트레이스

@arizeai/phoenix-client로 트레이스 조회, 이동, 주석 달기

traces 모듈은 트레이스 조회, 프로젝트 이전, 트레이스 수준 주석 함수를 제공합니다.

## 트레이스 조회하기

프로젝트별 트레이스 중심 페이지네이션, 선택적인 인라인 스팬, 세션, 오류 상태, 지연 시간에 따른 필터링이 필요하면 `getTraces`를 사용하세요.

```ts
import { getTraces } from "@arizeai/phoenix-client/traces";

const result = await getTraces({
  project: { projectName: "support-bot" },
  startTime: new Date("2026-03-01T00:00:00Z"),
  endTime: new Date("2026-03-02T00:00:00Z"),
  includeSpans: true,
  limit: 50,
});

for (const trace of result.traces) {
  console.log(trace.trace_id);
}

console.log(result.nextCursor);
```

### 지원되는 필터

- `project`
- `startTime`
- `endTime`
- `sort`
- `order`
- `limit`
- `cursor`
- `includeSpans`
- `sessionId`
- `filter`: 트레이스 DSL 표현식. 다른 필터와 AND로 결합됩니다
- `error`(사용 중단, `filter` 사용)
- `minLatencyMs`(사용 중단, `filter` 사용)
- `maxLatencyMs`(사용 중단, `filter` 사용)

```ts
// Slow traces that contain at least one errored span
const slowFailures = await getTraces({
  project: { projectName: "support-bot" },
  filter: "error_count > 0 and latency_ms >= 1000",
});
```

### 참고 사항

- `getTraces`에는 프로젝트 트레이스 목록 조회를 지원하는 Phoenix 서버가 필요합니다
- 페이지네이션을 계속하려면 반환된 `nextCursor`를 사용하세요
- 스팬 세부 정보도 포함하는 트레이스 중심 조회가 필요하면 `includeSpans`를 설정하세요
- `project`는 `{ project }`, `{ projectId }`, `{ projectName }` 중 하나를 받습니다
- `filter`는 트레이스 필터 표현식을 받습니다. 이 언어는 [필터 표현식](../../../../tracing/how-to-tracing/filter-expressions.md) 페이지에 설명되어 있으며, 그 페이지의 [필드 이름 찾기](../../../../tracing/how-to-tracing/filter-expressions.md#finding-field-names) 절은 프로젝트에서 유효한 이름을 찾는 방법을 다룹니다.
- `error`, `minLatencyMs`, `maxLatencyMs`는 Phoenix 서버 >= 20.8.0에서 계속 지원됩니다. 각각 `error_count > 0` / `error_count == 0`, `latency_ms >= N`, `latency_ms <= N`으로 바꾸세요. 지연 시간 경계는 경곗값을 포함하며, 오류에는 자식 스팬이 포함됩니다.

## 다른 프로젝트로 트레이스 이동하기

하나 이상의 트레이스를 현재 프로젝트에서 대상 프로젝트로 옮기려면 `transferTraces`를 사용하세요. 이 작업은 트레이스를 **복사하지 않고 이동합니다**. 이전에 성공하면 트레이스는 원본 프로젝트에 더 이상 나타나지 않습니다.

한 호출의 모든 트레이스는 현재 같은 원본 프로젝트에 속해야 합니다. 각 트레이스 식별자는 OpenTelemetry 트레이스 ID나 Phoenix 트레이스 GlobalID일 수 있고, 대상은 프로젝트 이름이나 프로젝트 GlobalID일 수 있습니다.

```ts
import { transferTraces } from "@arizeai/phoenix-client/traces";

const result = await transferTraces({
  traceIdentifiers: ["8f3a...", "VHJhY2U6Mg=="],
  destinationProjectIdentifier: "production",
});

console.log(`Moved ${result.transferredTraceCount} traces`);
console.log(`Destination project: ${result.destinationProjectId}`);
```

결과에는 이동한 고유 트레이스의 수와 대상 프로젝트의 확인된 GlobalID가 들어 있습니다. Phoenix는 빈 목록, 찾을 수 없는 트레이스 또는 프로젝트 식별자, 여러 원본 프로젝트의 트레이스를 섞은 요청을 거부합니다.

`transferTraces`에는 Phoenix 서버 20.4.0 이상이 필요합니다.

## 단일 트레이스에 주석 달기

트레이스 하나에 레이블, 점수, 설명을 첨부하려면 `addTraceAnnotation`을 사용하세요. `identifier`를 지정하면 그 식별자를 가진 주석이 이미 있을 때 Phoenix가 주석을 업서트합니다.

```ts
import { addTraceAnnotation } from "@arizeai/phoenix-client/traces";

const result = await addTraceAnnotation({
  traceAnnotation: {
    traceId: "abc123",
    name: "correctness",
    label: "correct",
    score: 1.0,
    annotatorKind: "HUMAN",
  },
});

// result is { id: string } when sync: true, or null when sync: false (default)
```

주석 ID를 즉시 받으려면 `sync: true`를 설정하세요. 처리량이 더 높은 비동기 쓰기를 원하면 생략하거나 `false`를 전달하세요.

### TraceAnnotation 필드

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `traceId` | `string` | 예 | OpenTelemetry 트레이스 ID(16진수, `0x` 접두사 없음) |
| `name` | `string` | 예 | 측정 대상(예: `"groundedness"`). `"note"` 이름은 예약되어 있으므로 대신 `addTraceNote`를 사용하세요. |
| `annotatorKind` | `"HUMAN" \| "LLM" \| "CODE"` | 아니요 | 기본값은 `"HUMAN"` |
| `label` | `string` | label/score/explanation 중 하나 이상 | 범주형 결과(예: `"correct"`) |
| `score` | `number` | label/score/explanation 중 하나 이상 | 숫자 결과(예: `0.95`) |
| `explanation` | `string` | label/score/explanation 중 하나 이상 | 자유 텍스트 근거 |
| `identifier` | `string` | 아니요 | 멱등 업서트를 위한 안정적인 ID |
| `metadata` | `Record<string, unknown>` | 아니요 | 임의의 컨텍스트 |

## 여러 트레이스에 주석 달기

한 번의 요청으로 여러 트레이스에 주석을 일괄 기록하려면 `logTraceAnnotations`를 사용하세요.

```ts
import { logTraceAnnotations } from "@arizeai/phoenix-client/traces";

const results = await logTraceAnnotations({
  traceAnnotations: [
    { traceId: "abc123", name: "faithfulness", score: 0.9, annotatorKind: "LLM" },
    { traceId: "def456", name: "faithfulness", score: 0.7, annotatorKind: "LLM" },
  ],
  sync: true,
});

for (const r of results) {
  console.log(r.id);
}
```

`logTraceAnnotations`는 모든 주석을 하나의 POST로 보내고 `{ id: string }` 객체의 배열을 반환합니다(`sync: false`이면 빈 배열).
