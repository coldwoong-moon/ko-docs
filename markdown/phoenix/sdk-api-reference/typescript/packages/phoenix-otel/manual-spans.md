<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-otel/manual-spans | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 수동 스팬

@arizeai/phoenix-otel로 원시 OpenTelemetry 스팬을 만들고, OpenInference 어트리뷰트를 구성하고, 민감한 데이터를 가리기

`@arizeai/phoenix-otel`은 OpenTelemetry `trace`, `context`, `SpanStatusCode` API와 함께 `@arizeai/openinference-core`의 어트리뷰트 빌더, `OITracer`, 유틸리티 도우미를 다시 내보냅니다.

대부분의 사용 사례에서는 [추적 도우미](tracing-helpers.md)에서 다루는 추적 도우미를 우선 사용하세요. 정확한 스팬 시점, 저수준 OpenTelemetry 상호 운용, 기록할 어트리뷰트에 대한 명시적 제어가 필요할 때 수동 스팬을 사용하세요.

## 먼저 권장: OpenInference 도우미

저수준 OpenTelemetry 제어가 필요 없다면 먼저 도우미 래퍼를 사용하세요.

```ts
import {
  context,
  register,
  setMetadata,
  setSession,
  withSpan,
} from "@arizeai/phoenix-otel";

register({ projectName: "support-bot" });

const retrieveDocs = withSpan(
  async (query: string) => {
    const response = await fetch(`/api/search?q=${query}`);
    return response.json();
  },
  { name: "retrieve-docs", kind: "RETRIEVER" }
);

const generateAnswer = withSpan(
  async (query: string, docs: unknown[]) => {
    return `Answer based on ${docs.length} documents`;
  },
  { name: "generate-answer", kind: "LLM" }
);

const ragPipeline = withSpan(
  async (query: string) => {
    const docs = await retrieveDocs(query);
    return generateAnswer(query, docs);
  },
  { name: "rag-pipeline", kind: "CHAIN" }
);

await context.with(
  setMetadata(
    setSession(context.active(), { sessionId: "session-abc-123" }),
    { environment: "production" }
  ),
  () => ragPipeline("What is Phoenix?")
);
```

## 원시 OpenTelemetry 스팬

시점과 어트리뷰트를 완전히 제어해야 할 때 원시 스팬을 사용하세요.

```ts
import {
  SpanStatusCode,
  register,
  trace,
} from "@arizeai/phoenix-otel";

register({ projectName: "support-bot" });

const tracer = trace.getTracer("support-bot");

await tracer.startActiveSpan("lookup-customer", async (span) => {
  try {
    span.setAttribute("customer.id", "cust_123");
    await Promise.resolve();
  } catch (error) {
    span.recordException(error as Error);
    span.setStatus({ code: SpanStatusCode.ERROR });
    throw error;
  } finally {
    span.end();
  }
});
```

일반 트레이서 스팬에 컨텍스트로 전파된 세션, 사용자, 메타데이터, 프롬프트 템플릿 어트리뷰트가 필요하다면, [컨텍스트 어트리뷰트](context-attributes.md)에 나온 것처럼 `getAttributesFromContext()`로 명시적으로 복사하세요.

## 어트리뷰트 도우미 API

어트리뷰트 도우미를 사용해 LLM, 검색기, 임베딩, 도구, 입력, 출력 스팬에 대한 OpenInference 호환 어트리뷰트 집합을 구성하세요.

```ts
import { getLLMAttributes, trace } from "@arizeai/phoenix-otel";

const tracer = trace.getTracer("llm-service");

tracer.startActiveSpan("llm-inference", (span) => {
  span.setAttributes(
    getLLMAttributes({
      provider: "openai",
      modelName: "gpt-4o-mini",
      inputMessages: [{ role: "user", content: "What is Phoenix?" }],
      outputMessages: [{ role: "assistant", content: "Phoenix is..." }],
      tokenCount: { prompt: 12, completion: 44, total: 56 },
      invocationParameters: { temperature: 0.2 },
    })
  );
  span.end();
});
```

자주 쓰는 도우미는 다음과 같습니다.

- `getLLMAttributes`
- `getEmbeddingAttributes`
- `getRetrieverAttributes`
- `getToolAttributes`
- `getMetadataAttributes`
- `getInputAttributes`
- `getOutputAttributes`
- `defaultProcessInput`
- `defaultProcessOutput`

## 트레이스 구성과 가리기

`OITracer`는 OpenTelemetry 트레이서를 감싸고 어트리뷰트가 기록되기 전에 OpenInference 트레이스 마스킹 규칙을 적용합니다. 전파된 컨텍스트 어트리뷰트도 자동으로 병합합니다.

```ts
import {
  OITracer,
  OpenInferenceSpanKind,
  trace,
  withSpan,
} from "@arizeai/phoenix-otel";

const tracer = new OITracer({
  tracer: trace.getTracer("my-service"),
  traceConfig: {
    hideInputs: true,
    hideOutputText: true,
    hideEmbeddingVectors: true,
    hideLLMTools: true,
    base64ImageMaxLength: 8_000,
  },
});

const safeLLMCall = withSpan(
  async (prompt: string) => `model response for ${prompt}`,
  {
    tracer,
    kind: OpenInferenceSpanKind.LLM,
    name: "safe-llm-call",
  }
);
```

환경 변수로 마스킹을 설정할 수도 있습니다.

- `OPENINFERENCE_HIDE_INPUTS`
- `OPENINFERENCE_HIDE_OUTPUTS`
- `OPENINFERENCE_HIDE_INPUT_MESSAGES`
- `OPENINFERENCE_HIDE_OUTPUT_MESSAGES`
- `OPENINFERENCE_HIDE_INPUT_IMAGES`
- `OPENINFERENCE_HIDE_INPUT_TEXT`
- `OPENINFERENCE_HIDE_OUTPUT_TEXT`
- `OPENINFERENCE_HIDE_EMBEDDING_VECTORS`
- `OPENINFERENCE_BASE64_IMAGE_MAX_LENGTH`
- `OPENINFERENCE_HIDE_PROMPTS`
- `OPENINFERENCE_HIDE_LLM_TOOLS`

## 유틸리티 도우미

이 패키지는 작은 안전 유틸리티도 다시 내보냅니다.

- `withSafety({ fn, onError? })`는 함수를 감싸고, 함수가 예외를 던지면 `null`을 반환합니다
- `safelyJSONStringify(value)`는 `JSON.stringify`를 감쌉니다
- `safelyJSONParse(value)`는 `JSON.parse`를 감쌉니다

```ts
import {
  safelyJSONParse,
  safelyJSONStringify,
  withSafety,
} from "@arizeai/phoenix-otel";

const safeDivide = withSafety({
  fn: (a: number, b: number) => a / b,
});

const serialized = safelyJSONStringify({ ok: true });
const parsed = safelyJSONParse(serialized ?? "{}");
const result = safeDivide(4, 2);
```
