<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/sessions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션

@arizeai/phoenix-client에서 세션 다루기

sessions 모듈은 멀티턴 활동을 프로젝트 아래에 묶고 조회, 주석, 정리를 지원합니다.

## 세션 나열하기

```ts
import { listSessions } from "@arizeai/phoenix-client/sessions";

const sessions = await listSessions({
  projectName: "support-bot",
});

for (const session of sessions) {
  console.log({
    sessionId: session.sessionId,
    promptTokens: session.tokenCountPrompt,
    completionTokens: session.tokenCountCompletion,
    totalTokens: session.tokenCountTotal,
  });
}
```

각 세션에는 모든 스팬에 걸친 누적 프롬프트, 완성, 전체 토큰 수가 포함됩니다. 세션 토큰 사용량을 반환하지 않는 Phoenix 서버를 사용하면 이 필드가 `undefined`일 수 있습니다.

결과를 좁히려면 `filter` 표현식을 전달하세요. 이 언어는 [필터 표현식](../../../../tracing/how-to-tracing/filter-expressions.md) 페이지에 설명되어 있습니다.

```ts
const failedSessions = await listSessions({
  project: "support-bot",
  filter: "num_traces_with_error > 0 and duration_ms >= 60000",
});
```

빈 표현식은 필터링하지 않습니다. 잘못된 표현식은 HTTP 400을 반환하며, 오래된 서버는 표현식을 보내기 전에 거부됩니다.

## 세션과 턴 조회하기

```ts
import {
  getSession,
  getSessionTurns,
} from "@arizeai/phoenix-client/sessions";

const session = await getSession({
  sessionId: "cst_123",
});

const turns = await getSessionTurns({
  sessionId: "cst_123",
});
```

`getSession()`과 `getSessionTurns()`에는 `sessionId`만 필요합니다. `project` 선택자는 받지 않습니다.

## 세션에 주석 달기

세션 주석은 [세션 주석](session-annotations.md)에서 자세히 다룹니다. 간단한 예제는 다음과 같습니다.

```ts
import { addSessionAnnotation } from "@arizeai/phoenix-client/sessions";

await addSessionAnnotation({
  sessionAnnotation: {
    sessionId: "cst_123",
    name: "handoff-required",
    annotatorKind: "CODE",
    score: 1,
    label: "yes",
  },
});
```

## 세션에 노트 추가하기

세션에 자유 텍스트 노트를 덧붙이려면 `addSessionNote`를 사용하세요. 같은 세션에 여러 노트를 추가할 수 있으며 각 노트는 고유한 UUIDv4 식별자를 받습니다.

Phoenix 서버 `>= 14.17.0`이 필요합니다.

```ts
import { addSessionNote } from "@arizeai/phoenix-client/sessions";

const result = await addSessionNote({
  sessionNote: {
    sessionId: "cst_123",
    note: "Needs review — retrieval returned empty results on turn 3",
  },
});

console.log(result.id); // UUIDv4 for the created note
```

## 정리

식별자로 세션 레코드를 제거해야 할 때는 `deleteSession`이나 `deleteSessions`를 사용하세요.
