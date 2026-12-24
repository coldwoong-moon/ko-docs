<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-otel/context-attributes | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 컨텍스트 어트리뷰트

세션 ID, 사용자 ID, 메타데이터, 태그, 프롬프트 템플릿, 사용자 지정 어트리뷰트를 자식 스팬으로 전파하기

`@arizeai/phoenix-otel`은 `@arizeai/openinference-core`의 OpenInference 컨텍스트 세터를 다시 내보냅니다. 이 함수는 OpenTelemetry 컨텍스트에 값을 써서, 도우미가 만든 스팬과 계측된 많은 자식 스팬이 자동으로 상속할 수 있게 합니다.

사용할 수 있는 세터는 다음과 같습니다.

- `setSession(context, { sessionId })`
- `setUser(context, { userId })`
- `setMetadata(context, metadataObject)`
- `setTags(context, string[])`
- `setPromptTemplate(context, { template, variables?, version? })`
- `setAttributes(context, attributes)`

```bash
npm install @arizeai/phoenix-otel
```

```ts
import {
  context,
  setAttributes,
  setMetadata,
  setPromptTemplate,
  setSession,
  setTags,
  setUser,
} from "@arizeai/phoenix-otel";

let ctx = context.active();
ctx = setSession(ctx, { sessionId: "sess-42" });
ctx = setUser(ctx, { userId: "user-7" });
ctx = setMetadata(ctx, { tenant: "acme", environment: "prod" });
ctx = setTags(ctx, ["support", "priority-high"]);
ctx = setPromptTemplate(ctx, {
  template: "Answer using docs about {topic}",
  variables: { topic: "billing" },
  version: "v3",
});
ctx = setAttributes(ctx, { "app.request_id": "req-123" });

await context.with(ctx, async () => {
  await doTracedWork();
});
```

## 컨텍스트 전파의 동작 방식

각 세터는 `Context`를 받아 값이 첨부된 새 `Context`를 반환합니다. `context.with()`로 그 컨텍스트를 활성화하세요. 그러면 콜백 안에서 만든 모든 스팬이 전파된 어트리뷰트를 상속할 수 있습니다.

```ts
import { context, setSession } from "@arizeai/phoenix-otel";

const ctx = setSession(context.active(), { sessionId: "sess-123" });

await context.with(ctx, async () => {
  await myTracedFunction();
});
```

각 세터가 업데이트된 컨텍스트를 반환하므로 세터를 연결해 조합할 수 있습니다.

```ts
import {
  context,
  setMetadata,
  setSession,
  setTags,
  setUser,
} from "@arizeai/phoenix-otel";

const ctx = setTags(
  setMetadata(
    setUser(
      setSession(context.active(), { sessionId: "sess-123" }),
      { userId: "user-456" }
    ),
    { environment: "production", version: "1.4.2" }
  ),
  ["premium", "beta-feature"]
);

await context.with(ctx, () => runPipeline());
```

## API 레퍼런스

### `setSession(context, session)`

세션 ID를 첨부합니다. 스팬은 `session.id` 어트리뷰트를 받습니다.

```ts
import { context, setSession } from "@arizeai/phoenix-otel";

await context.with(
  setSession(context.active(), { sessionId: "conv-abc-123" }),
  () => handleConversation()
);
```

| 매개변수 | 타입 | 설명 |
|---|---|---|
| `context` | `Context` | 현재 OpenTelemetry 컨텍스트. |
| `session` | `{ sessionId: string }` | 세션 식별자. |

### `setUser(context, user)`

사용자 ID를 첨부합니다. 스팬은 `user.id` 어트리뷰트를 받습니다.

```ts
import { context, setUser } from "@arizeai/phoenix-otel";

await context.with(
  setUser(context.active(), { userId: "user-456" }),
  () => handleRequest()
);
```

| 매개변수 | 타입 | 설명 |
|---|---|---|
| `context` | `Context` | 현재 OpenTelemetry 컨텍스트. |
| `user` | `{ userId: string }` | 사용자 식별자. |

### `setMetadata(context, metadata)`

임의의 키-값 메타데이터를 첨부합니다. `metadata` 스팬 어트리뷰트에 JSON으로 직렬화됩니다.

```ts
import { context, setMetadata } from "@arizeai/phoenix-otel";

await context.with(
  setMetadata(context.active(), {
    environment: "production",
    region: "us-east-1",
    model: "gpt-4o",
  }),
  () => handleRequest()
);
```

| 매개변수 | 타입 | 설명 |
|---|---|---|
| `context` | `Context` | 현재 OpenTelemetry 컨텍스트. |
| `metadata` | `Record<string, unknown>` | 첨부할 키-값 쌍. |

### `setTags(context, tags)`

문자열 태그의 목록을 첨부합니다.

```ts
import { context, setTags } from "@arizeai/phoenix-otel";

await context.with(
  setTags(context.active(), ["premium-user", "beta-feature", "high-priority"]),
  () => handleRequest()
);
```

| 매개변수 | 타입 | 설명 |
|---|---|---|
| `context` | `Context` | 현재 OpenTelemetry 컨텍스트. |
| `tags` | `string[]` | 첨부할 태그. |

### `setAttributes(context, attributes)`

임의의 스팬 어트리뷰트를 첨부합니다. `setMetadata`와 달리 이들은 직렬화된 하나의 JSON 덩어리가 아니라 개별 스팬 어트리뷰트가 됩니다.

```ts
import { context, setAttributes } from "@arizeai/phoenix-otel";

await context.with(
  setAttributes(context.active(), {
    "deployment.environment": "staging",
    "request.priority": 1,
  }),
  () => handleRequest()
);
```

| 매개변수 | 타입 | 설명 |
|---|---|---|
| `context` | `Context` | 현재 OpenTelemetry 컨텍스트. |
| `attributes` | `Attributes` | 유효한 OpenTelemetry 스팬 어트리뷰트 값. |

### `setPromptTemplate(context, promptTemplate)`

프롬프트 템플릿과 그 변수 바인딩을 첨부합니다.

```ts
import { context, setPromptTemplate } from "@arizeai/phoenix-otel";

await context.with(
  setPromptTemplate(context.active(), {
    template: "Answer the user's question about {{topic}}: {{question}}",
    variables: { topic: "billing", question: "How do I upgrade?" },
    version: "v2.1",
  }),
  () => callLLM()
);
```

| 매개변수 | 타입 | 설명 |
|---|---|---|
| `context` | `Context` | 현재 OpenTelemetry 컨텍스트. |
| `promptTemplate` | `{ template: string; variables?: Record<string, string>; version?: string }` | 템플릿 텍스트, 바인딩된 변수, 선택적 버전. |

## 수동 스팬 전파

일반 OpenTelemetry 트레이서로 스팬을 수동으로 만든다면 전파된 어트리뷰트를 스팬에 명시적으로 복사하세요.

```ts
import {
  context,
  getAttributesFromContext,
  trace,
} from "@arizeai/phoenix-otel";

const tracer = trace.getTracer("manual-tracer");
const span = tracer.startSpan("manual-span");
span.setAttributes(getAttributesFromContext(context.active()));
span.end();
```

일반 트레이서 대신 `OITracer`를 사용하면 `startSpan()`과 `startActiveSpan()` 중에 컨텍스트 어트리뷰트를 자동으로 병합합니다.

## 여러 세터 결합하기

코드의 여러 부분이 서로 다른 요청 메타데이터를 알게 될 때는 컨텍스트를 점진적으로 구성하세요.

```ts
import {
  context,
  register,
  setMetadata,
  setSession,
  setUser,
  traceAgent,
  traceTool,
} from "@arizeai/phoenix-otel";

register({ projectName: "support-bot" });

const searchKB = traceTool(
  async (query: string) => [{ title: "Reset Guide" }],
  { name: "search-kb" }
);

const supportAgent = traceAgent(
  async (question: string) => {
    const docs = await searchKB(question);
    return `Found ${docs.length} articles`;
  },
  { name: "support-agent" }
);

async function handleRequest(userId: string, sessionId: string, question: string) {
  const ctx = setMetadata(
    setUser(
      setSession(context.active(), { sessionId }),
      { userId }
    ),
    { source: "web-chat" }
  );

  return context.with(ctx, () => supportAgent(question));
}
```

## 컨텍스트 값 지우기

각 세터에는 대응하는 지우기 함수가 있습니다.

- `clearSession`
- `clearUser`
- `clearMetadata`
- `clearTags`
- `clearPromptTemplate`
- `clearAttributes`

```ts
import {
  clearAttributes,
  clearMetadata,
  clearPromptTemplate,
  clearSession,
  clearTags,
  clearUser,
  context,
  setMetadata,
  setSession,
} from "@arizeai/phoenix-otel";

let ctx = setMetadata(
  setSession(context.active(), { sessionId: "sess-123" }),
  { environment: "prod" }
);

ctx = clearMetadata(ctx);
ctx = clearSession(ctx);
ctx = clearUser(ctx);
ctx = clearTags(ctx);
ctx = clearPromptTemplate(ctx);
ctx = clearAttributes(ctx);
```
