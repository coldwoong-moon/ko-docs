<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/spans | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 스팬

@arizeai/phoenix-client로 스팬 검색하고 관리하기

spans 모듈을 사용해 프로젝트 스팬을 검색하고, 스팬 삭제나 노트 추가 같은 스팬 수준 유지 관리를 수행하세요.

## 스팬 검색하기

```ts
import { getSpans } from "@arizeai/phoenix-client/spans";

const result = await getSpans({
  project: { projectName: "support-bot" },
  limit: 100,
  spanKind: ["LLM", "TOOL"],
  statusCode: "ERROR",
});

for (const span of result.spans) {
  console.log(span.name, span.context.trace_id);
}
```

`getSpans`는 스팬을 삽입 순서에 따라 가장 최근에 삽입된 것부터 반환합니다. 이는 스팬이 시작된 순서와 항상 같지는 않습니다. 시작 시간순으로 페이지를 넘기려면 `sort=start_time`과 함께 `GET /v1/projects/{project_identifier}/spans`를 호출하거나 Python 클라이언트에서 `get_spans(sort="start_time")`를 사용하세요(Phoenix 서버 20.16.0 이상).

### 속성으로 필터링하기

OpenInference 속성 키-값 쌍으로 스팬을 필터링하려면 `attributes` 매개변수를 사용하세요. 여러 항목은 AND로 결합됩니다. 값의 JS 타입이 저장된 속성을 어떻게 일치시킬지 결정합니다. `number`는 저장된 정수나 부동소수점과, `boolean`은 저장된 불리언과, `string`은 저장된 문자열과 일치합니다.

```ts
// Spans from a specific model
const result = await getSpans({
  project: { projectName: "support-bot" },
  attributes: { "llm.model_name": "gpt-4o" },
});

// Spans for a session and a specific user (AND semantics)
const result = await getSpans({
  project: { projectName: "support-bot" },
  attributes: {
    "session.id": "sess-abc123",
    "user.id": "user-42",
  },
});
```

유한하지 않은 숫자 값(`Infinity`, `NaN`)은 `RangeError`를 던집니다. Phoenix 서버 ≥ 14.9.0이 필요합니다.

## 루트 스팬 쿼리

결과를 루트 스팬으로만 제한하려면 `parentId: null`을 사용하세요.

```ts
const rootSpans = await getSpans({
  project: { projectName: "support-bot" },
  parentId: null,
});
```

## 스팬 유지 관리

### 노트 추가하기

스팬에 자유 텍스트 노트를 첨부하려면 `addSpanNote`를 사용하세요. 같은 스팬에 여러 노트를 추가할 수 있습니다. 노트는 각각 자체 타임스탬프를 가진 독립적인 항목입니다.

```ts
import { addSpanNote } from "@arizeai/phoenix-client/spans";

await addSpanNote({
  spanNote: {
    spanId: "abc123def456",
    note: "Escalated due to failed retrieval",
  },
});
```

### 스팬 삭제하기

```ts
import { deleteSpan } from "@arizeai/phoenix-client/spans";

await deleteSpan({
  spanIdentifier: "abc123def456",
});
```

`deleteSpan`은 OpenTelemetry `span_id`나 Phoenix의 전역 스팬 ID를 받습니다.

스팬 수준 주석(레이블, 점수, 평가)은 [스팬 주석](span-annotations.md)과 [문서 주석](document-annotations.md)을 참고하세요.
