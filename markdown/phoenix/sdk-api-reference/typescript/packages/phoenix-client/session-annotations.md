<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/session-annotations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션 주석

@arizeai/phoenix-client로 대화 평가를 위한 세션 수준 주석 기록하기

세션 주석은 멀티턴 대화나 스레드에 피드백을 첨부합니다. 세션이 목표를 달성했는지, 사람에게 넘겨야 했는지, 전반적인 만족도 점수 같은 대화 수준의 품질 신호에 사용하세요.

모든 함수는 `@arizeai/phoenix-client/sessions`에서 임포트합니다. 공통 주석 모델과 개념은 [주석](annotations.md)을 참고하세요.

!!! note

    **Phoenix Server &ge; 12.0.0**이 필요합니다. 서버가 너무 오래되었으면 클라이언트는 필요한 최소 버전을 담은 오류를 던집니다.

## 단일 세션 주석 추가하기

사람이 검토한 뒤 지원 세션을 해결됨으로 표시합니다.

```ts
import { addSessionAnnotation } from "@arizeai/phoenix-client/sessions";

await addSessionAnnotation({
  sessionAnnotation: {
    sessionId: "cst_abc123",
    name: "resolution",
    annotatorKind: "HUMAN",
    label: "resolved",
    score: 1,
    explanation: "User confirmed their issue was resolved.",
  },
});
```

## 세션 주석 일괄 기록하기

한 번의 요청으로 여러 세션에 주석을 달려면 `logSessionAnnotations`를 사용하세요. 이 예제는 핸드오프 감지를 위해 지원 세션 배치를 채점합니다.

```ts
import { logSessionAnnotations } from "@arizeai/phoenix-client/sessions";

await logSessionAnnotations({
  sessionAnnotations: [
    {
      sessionId: "cst_abc123",
      name: "handoff-required",
      annotatorKind: "CODE",
      score: 0,
      label: "no",
    },
    {
      sessionId: "cst_def456",
      name: "handoff-required",
      annotatorKind: "CODE",
      score: 1,
      label: "yes",
      explanation: "Sentiment dropped below threshold at turn 4.",
    },
  ],
});
```

## 대화 품질 채점

멀티턴 대화가 끝난 뒤 LLM을 사용해 전반적인 일관성과 목표 달성을 평가합니다.

```ts
import { addSessionAnnotation } from "@arizeai/phoenix-client/sessions";

// evaluationResult comes from your LLM judge pipeline
await addSessionAnnotation({
  sessionAnnotation: {
    sessionId: sessionId,
    name: "conversation-quality",
    annotatorKind: "LLM",
    score: evaluationResult.score,
    label: evaluationResult.score > 0.7 ? "good" : "needs-improvement",
    explanation: evaluationResult.reasoning,
    metadata: { model: "gpt-4o", evaluatorVersion: "v2" },
  },
});
```

## 최종 사용자 만족도(CSAT)

채팅 세션이 끝날 때 고객 만족도를 기록합니다. 일관된 채점을 위해 원시 평점을 0~1 척도로 정규화하세요.

```ts
import { addSessionAnnotation } from "@arizeai/phoenix-client/sessions";

// User submitted a 1-5 star rating at end of chat
await addSessionAnnotation({
  sessionAnnotation: {
    sessionId: sessionId,
    name: "csat",
    annotatorKind: "HUMAN",
    score: userRating / 5,
    label: userRating >= 4 ? "satisfied" : "unsatisfied",
    metadata: { rawRating: userRating, channel: "mobile-app" },
  },
});
```

## `identifier`를 사용한 멱등 업서트

세션 주석은 `(name, sessionId, identifier)`를 기준으로 고유합니다. `identifier` 필드는 쓰기가 새 주석을 만들지 기존 주석을 업데이트할지를 제어합니다.

`identifier`가 없으면 세션은 이름마다 주석을 하나만 가질 수 있습니다. `identifier`를 추가하면 같은 세션에 **같은 이름의 주석을 여러 개** 저장할 수 있고, 각 주석은 서로 다른 식별자로 구분됩니다. 같은 튜플을 다시 보내면 그 특정 주석이 제자리에서 업데이트됩니다.

```ts
import { addSessionAnnotation } from "@arizeai/phoenix-client/sessions";

await addSessionAnnotation({
  sessionAnnotation: {
    sessionId: sessionId,
    name: "goal-completion",
    annotatorKind: "LLM",
    score: 0.85,
    identifier: "goal-eval-v3",
  },
});
// Running this again updates the existing annotation.
// Using identifier: "goal-eval-v4" would create a second annotation.
```

## 매개변수 레퍼런스

### `SessionAnnotation`

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `sessionId` | `string` | 예 | 세션 / 대화 / 스레드 식별자 |
| `name` | `string` | 예 | 주석 이름(예: `"csat"`) |
| `annotatorKind` | `"HUMAN" \| "LLM" \| "CODE"` | 아니요 | 기본값은 `"HUMAN"` |
| `label` | `string` | 아니요* | 범주형 레이블 |
| `score` | `number` | 아니요* | 숫자 점수 |
| `explanation` | `string` | 아니요* | 자유 텍스트 설명 |
| `identifier` | `string` | 아니요 | 멱등 업서트용 |
| `metadata` | `Record<string, unknown>` | 아니요 | 임의의 메타데이터 |

\*`label`, `score`, `explanation` 중 하나 이상이 필요합니다.
