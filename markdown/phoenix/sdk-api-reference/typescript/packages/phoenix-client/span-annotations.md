<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/span-annotations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 스팬 주석

@arizeai/phoenix-client로 스팬 수준 주석 기록하고 조회하기

스팬 주석은 LLM 호출, 도구 호출, 검색 단계 같은 추적된 개별 작업에 구조화된 피드백을 첨부합니다. 프로젝트의 어떤 스팬에든 품질 점수, 사람이 붙인 레이블, 심사자로서의 LLM 판정을 기록하는 데 사용하세요.

모든 함수는 `@arizeai/phoenix-client/spans`에서 임포트합니다. 공통 주석 모델과 개념은 [주석](annotations.md)을 참고하세요.

## `spanId` 얻기

`spanId`는 주석을 달려는 작업의 OpenTelemetry 스팬 ID입니다. 실제로는 보통 다음 두 가지 방법 중 하나로 얻습니다.

### `@arizeai/phoenix-otel`로 실행 중인 코드에서 얻기

런타임에 이미 작업을 추적하고 있다면 활성 스팬에서 스팬 ID를 캡처해, 나중에 주석을 기록할 애플리케이션 응답, 평가 작업, 피드백 이벤트와 함께 보관하세요.

```ts
import { register, trace } from "@arizeai/phoenix-otel";

register({ projectName: "support-bot" });

const tracer = trace.getTracer("support-bot");

const result = await tracer.startActiveSpan("answer-question", async (span) => {
  const spanId = span.spanContext().spanId;

  return {
    answer: "Phoenix is open source.",
    spanId,
  };
});
```

이미 추적되는 코드 안에 있고 현재 스팬만 필요하다면 `trace.getActiveSpan()?.spanContext().spanId`가 같은 OpenTelemetry ID를 제공합니다.

### 평가 중에 조회한 스팬에서 얻기

사후에 스팬에 주석을 다는 경우에는 먼저 Phoenix에서 스팬을 가져와 `span.context.span_id`에서 OpenTelemetry 스팬 ID를 읽으세요.

```ts
import { getSpans } from "@arizeai/phoenix-client/spans";

const { spans } = await getSpans({
  project: { projectName: "support-bot" },
  spanKind: "LLM",
  limit: 10,
});

for (const span of spans) {
  const spanId = span.context.span_id;
  console.log(span.name, spanId);
}
```

## 단일 스팬 주석 추가하기

스팬에 주석 하나를 첨부하려면 `addSpanAnnotation`을 사용하세요. 이 예제는 심사자로서의 LLM 근거성 평가를 기록합니다.

```ts
import { addSpanAnnotation } from "@arizeai/phoenix-client/spans";

await addSpanAnnotation({
  spanAnnotation: {
    spanId: "abc123def456",
    name: "groundedness",
    annotatorKind: "LLM",
    score: 1,
    label: "grounded",
    explanation: "Answer stayed within retrieved context.",
  },
});
```

## 스팬 주석 일괄 기록하기

한 번의 요청으로 여러 주석을 보내려면 `logSpanAnnotations`를 사용하세요. 한 번에 많은 스팬을 채점하는 야간 평가 파이프라인에 적합합니다.

```ts
import { logSpanAnnotations } from "@arizeai/phoenix-client/spans";

await logSpanAnnotations({
  spanAnnotations: [
    {
      spanId: "abc123def456",
      name: "helpfulness",
      annotatorKind: "CODE",
      score: 0.2,
      label: "poor",
    },
    {
      spanId: "789ghi012jkl",
      name: "helpfulness",
      annotatorKind: "CODE",
      score: 0.9,
      label: "excellent",
    },
  ],
});
```

## 사람의 피드백(좋아요/싫어요)

가장 흔한 주석 패턴은 최종 사용자의 반응을 캡처해 `HUMAN` 주석으로 기록하는 것입니다. 피드백을 애플리케이션의 사용자 모델과 연관 지으려면 메타데이터를 포함하세요.

```ts
import { addSpanAnnotation } from "@arizeai/phoenix-client/spans";

// User clicked thumbs-up on an LLM response
await addSpanAnnotation({
  spanAnnotation: {
    spanId: responseSpanId,
    name: "user-feedback",
    annotatorKind: "HUMAN",
    label: "positive",
    score: 1,
    metadata: { userId: "u_42", channel: "web-chat" },
  },
});
```

## `identifier`를 사용한 멱등 업서트

주석은 `(name, spanId, identifier)`를 기준으로 고유합니다. `identifier` 필드는 쓰기가 새 주석을 만들지 기존 주석을 업데이트할지를 제어합니다.

`identifier`가 없으면 스팬은 이름마다 주석을 하나만 가질 수 있으며, 다시 쓰면 덮어씁니다. `identifier`를 추가하면 같은 스팬에 **같은 이름의 주석을 여러 개** 저장할 수 있고, 각 주석은 서로 다른 식별자로 구분됩니다. 같은 `(name, spanId, identifier)` 튜플을 다시 보내면 그 특정 주석이 제자리에서 업데이트됩니다.

일반적인 패턴은 다음과 같습니다.

- **사용자마다 주석 하나**: 사용자 ID를 식별자로 사용하면 각 사용자의 피드백이 따로 저장되고, 다시 제출하면 이전 평점이 업데이트됩니다.
- **평가자 버전마다 주석 하나**: 평가자 버전 문자열을 사용하면 파이프라인을 다시 실행할 때 중복되지 않고 제자리에서 업데이트됩니다.
- **검토자마다 주석 하나**: 검토자의 이름이나 ID를 사용하면 여러 검토자가 같은 스팬에 각자 독립적으로 주석을 달 수 있습니다.

```ts
import { addSpanAnnotation } from "@arizeai/phoenix-client/spans";

// Two different users can each leave a "helpfulness" rating on the same span
await addSpanAnnotation({
  spanAnnotation: {
    spanId: "abc123def456",
    name: "helpfulness",
    annotatorKind: "HUMAN",
    score: 1,
    label: "helpful",
    identifier: "user-alice",
  },
});

await addSpanAnnotation({
  spanAnnotation: {
    spanId: "abc123def456",
    name: "helpfulness",
    annotatorKind: "HUMAN",
    score: 0,
    label: "not-helpful",
    identifier: "user-bob",
  },
});
// Both annotations coexist. If Alice re-submits, her annotation is updated.
```

## 스팬 주석 다시 읽기

하나 이상의 스팬에 대한 주석을 조회하려면 `getSpanAnnotations`를 사용하세요.

### 기본 읽기

```ts
import { getSpanAnnotations } from "@arizeai/phoenix-client/spans";

const result = await getSpanAnnotations({
  project: { projectName: "support-bot" },
  spanIds: ["abc123def456"],
});

for (const annotation of result.annotations) {
  console.log(annotation.name, annotation.result?.label);
}
```

### 필터링해서 읽기

여러 스팬에서 특정 주석 이름만 가져옵니다.

```ts
const result = await getSpanAnnotations({
  project: { projectName: "support-bot" },
  spanIds: ["abc123def456", "789ghi012jkl"],
  includeAnnotationNames: ["groundedness", "helpfulness"],
  limit: 50,
});
```

반대로 특정 이름을 제외하려면 `excludeAnnotationNames`를 사용하세요. 예를 들어 `"note"` 주석을 건너뛸 수 있습니다.

### 페이지네이션

결과 집합이 크면 커서 기반 페이지네이션을 사용하세요.

```ts
let cursor: string | undefined;
do {
  const page = await getSpanAnnotations({
    project: { projectName: "support-bot" },
    spanIds: spanIdBatch,
    cursor,
    limit: 100,
  });
  for (const annotation of page.annotations) {
    // process each annotation
  }
  cursor = page.nextCursor ?? undefined;
} while (cursor);
```

## 스팬 노트

`addSpanNote`는 스팬에 자유 텍스트 의견을 첨부합니다. 구조화된 주석(`name` + `identifier`로 구분)과 달리 노트는 추가만 됩니다. 호출할 때마다 고유한 UUIDv4 식별자를 가진 새 노트가 만들어지므로 같은 스팬에 여러 노트가 자연스럽게 쌓입니다.

따라서 노트는 **개방 코딩(open coding)**에 알맞은 메커니즘입니다. 검토자는 주석 이름이나 채점 기준을 미리 정의하지 않고도 탐색적 분석 중에 스팬에 정성적 관찰을 남길 수 있습니다. 쌓인 노트는 나중에 어떤 구조화된 주석을 만들지 정하는 데 참고가 됩니다.

```ts
import { addSpanNote } from "@arizeai/phoenix-client/spans";

await addSpanNote({
  spanNote: {
    spanId: "abc123def456",
    note: "Escalated: retrieval returned empty docs.",
  },
});
```

## 매개변수 레퍼런스

### `SpanAnnotation`

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `spanId` | `string` | 예 | OpenTelemetry 스팬 ID(16진수, `0x` 접두사 없음) |
| `name` | `string` | 예 | 주석 이름(예: `"groundedness"`) |
| `annotatorKind` | `"HUMAN" \| "LLM" \| "CODE"` | 아니요 | 기본값은 `"HUMAN"` |
| `label` | `string` | 아니요* | 범주형 레이블 |
| `score` | `number` | 아니요* | 숫자 점수 |
| `explanation` | `string` | 아니요* | 자유 텍스트 설명 |
| `identifier` | `string` | 아니요 | 멱등 업서트용 |
| `metadata` | `Record<string, unknown>` | 아니요 | 임의의 메타데이터 |

\*`label`, `score`, `explanation` 중 하나 이상이 필요합니다.

### `getSpanAnnotations` 옵션

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `project` | `{ projectName } \| { projectId }` | 예 | 프로젝트 선택자 |
| `spanIds` | `string[]` | 예 | 주석을 가져올 스팬 ID |
| `includeAnnotationNames` | `string[]` | 아니요 | 이 주석 이름만 반환 |
| `excludeAnnotationNames` | `string[]` | 아니요 | 이 주석 이름을 제외 |
| `cursor` | `string` | 아니요 | 페이지네이션 커서 |
| `limit` | `number` | 아니요 | 페이지당 최대 결과 수(기본값 100) |
