<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-otel/tracing-helpers | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 추적 도우미

withSpan, 스팬 종류 래퍼(traceChain, traceAgent, traceTool, traceLLM, traceRetriever, traceReranker, traceEmbedding, traceGuardrail, traceEvaluator, tracePrompt), observe를 사용해 함수와 메서드를 OpenInference 스팬으로 감싸기

`@arizeai/phoenix-otel`은 `@arizeai/openinference-core`의 OpenInference 추적 도우미를 다시 내보내므로, 하나의 패키지 경로에서 Phoenix 내보내기를 구성하고 추적되는 함수를 작성할 수 있습니다.

```bash
npm install @arizeai/phoenix-otel
```

```ts
import { register, traceChain, traceTool } from "@arizeai/phoenix-otel";

register({ projectName: "my-app" });

const fetchWeather = traceTool(
  async (city: string) => ({ city, temp: 72 }),
  { name: "fetch-weather" }
);

const handleQuery = traceChain(
  async (query: string) => {
    const weather = await fetchWeather("San Francisco");
    return `It is ${weather.temp}F in ${weather.city}`;
  },
  { name: "handle-query" }
);

await handleQuery("What's the weather?");
```

## 다시 내보내기가 중요한 이유

`@arizeai/phoenix-otel`은 Phoenix 등록과 내보내기를 추가합니다. 추적 도우미 자체는 `@arizeai/openinference-core`에서 옵니다.

이 도우미는 래퍼를 만들 때가 아니라 래핑된 함수를 호출할 때 기본 트레이서를 확인합니다. 이는 다음을 의미합니다.

- 모듈을 로드할 때 래핑된 함수는 이후의 전역 제공자 변경을 계속 따릅니다
- 실험 범위의 제공자도 이전에 정의한 도우미에서 스팬을 받습니다
- 독립 실행형 추적과 실험 워크플로 사이를 오갈 때 같은 래퍼를 계속 사용할 수 있습니다

## API 레퍼런스

### `withSpan(fn, options?)`

범용 래퍼입니다. 다른 모든 도우미 래퍼는 이를 기반으로 합니다.

```ts
import { OpenInferenceSpanKind, withSpan } from "@arizeai/phoenix-otel";

const retrieveDocs = withSpan(
  async (query: string) => {
    return [`Document for ${query}`];
  },
  {
    name: "retrieve-docs",
    kind: OpenInferenceSpanKind.RETRIEVER,
  }
);
```

**옵션**(`SpanTraceOptions`):

| 필드 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `name` | `string` | `fn.name` | 스팬 이름. 없으면 함수 이름을 사용합니다. |
| `kind` | `OpenInferenceSpanKind` | `CHAIN` | `CHAIN`, `AGENT`, `TOOL`, `LLM`, `RETRIEVER` 같은 OpenInference 스팬 종류. |
| `tracer` | `Tracer` | 기본 트레이서 | 트레이서 인스턴스를 재정의합니다. 생략하면 래퍼가 실행될 때 기본 트레이서를 확인합니다. |
| `attributes` | `Attributes` | — | 모든 스팬에 병합되는 기본 어트리뷰트. |
| `processInput` | `(...args) => Attributes` | `defaultProcessInput` | 입력 인수에서 스팬 어트리뷰트를 추출하는 사용자 지정 함수. |
| `processOutput` | `(result) => Attributes` | `defaultProcessOutput` | 반환값에서 스팬 어트리뷰트를 추출하는 사용자 지정 함수. |
| `openTelemetrySpanKind` | `SpanKind` | `SpanKind.INTERNAL` | 기반이 되는 OpenTelemetry 스팬 종류. |

**동작:**

- 동기 함수와 비동기 함수를 모두 감쌉니다
- 입력과 출력 어트리뷰트를 자동으로 기록합니다
- 예외를 기록하고, 스팬을 `ERROR`로 표시하고, 스팬을 닫고, 예외를 다시 던집니다
- 호출 시점의 `this` 값을 유지합니다

### `traceChain(fn, options?)`

`withSpan(fn, { ...options, kind: OpenInferenceSpanKind.CHAIN })`의 축약형입니다.

```ts
import { traceChain } from "@arizeai/phoenix-otel";

const summarize = traceChain(
  async (text: string) => {
    return `Summary of ${text.length} chars`;
  },
  { name: "summarize" }
);
```

### `traceAgent(fn, options?)`

`withSpan(fn, { ...options, kind: OpenInferenceSpanKind.AGENT })`의 축약형입니다.

```ts
import { traceAgent } from "@arizeai/phoenix-otel";

const supportAgent = traceAgent(
  async (question: string) => {
    return { answer: `Working on: ${question}` };
  },
  { name: "support-agent" }
);
```

### `traceTool(fn, options?)`

`withSpan(fn, { ...options, kind: OpenInferenceSpanKind.TOOL })`의 축약형입니다.

```ts
import { traceTool } from "@arizeai/phoenix-otel";

const searchDocs = traceTool(
  async (query: string) => {
    const response = await fetch(`/api/search?q=${query}`);
    return response.json();
  },
  { name: "search-docs" }
);
```

### 추가 스팬 종류 래퍼

`traceChain`, `traceAgent`, `traceTool`과 함께 다음 래퍼가 나머지 OpenInference 스팬 종류를 다룹니다. 각각은 나열된 스팬 종류가 미리 설정된 `withSpan(fn, { ...options, kind })`의 축약형이고, 같은 `SpanTraceOptions`(`kind` 제외)를 받으며, 호출 시점에 기본 트레이서를 확인합니다.

!!! note

    이 래퍼에는 `@arizeai/openinference-core`에서 `@experimental` 표시가 있으며 향후 릴리스에서 변경될 수 있습니다.

| 래퍼 | 스팬 종류 | 용도 |
|---|---|---|
| `traceLLM(fn, options?)` | `LLM` | 대규모 언어 모델 호출. 채팅 또는 텍스트 완성과 그 밖의 파운데이션 모델 추론 호출. |
| `traceRetriever(fn, options?)` | `RETRIEVER` | 지식 베이스, 벡터 저장소, 검색 인덱스에서 문서나 컨텍스트 가져오기(RAG). |
| `traceReranker(fn, options?)` | `RERANKER` | 후보 문서를 모델에 전달하기 전에 관련성에 따라 재정렬하거나 채점하기. |
| `traceEmbedding(fn, options?)` | `EMBEDDING` | 시맨틱 검색과 정보 검색을 위해 텍스트나 다른 데이터를 벡터 표현으로 변환하기. |
| `traceGuardrail(fn, options?)` | `GUARDRAIL` | 콘텐츠 조정, PII 감지, 규정 준수 강제 같은 안전, 유효성, 정책 확인. |
| `traceEvaluator(fn, options?)` | `EVALUATOR` | 출력 품질을 평가하거나 채점하기. 관련성 채점, 정확성 확인, LLM-as-a-judge 평가. |
| `tracePrompt(fn, options?)` | `PROMPT` | 프롬프트를 모델에 보내기 전에 구성, 렌더링, 템플릿화하기. |

```ts
import {
  traceEmbedding,
  traceEvaluator,
  traceGuardrail,
  traceLLM,
  tracePrompt,
  traceReranker,
  traceRetriever,
} from "@arizeai/phoenix-otel";

// traceRetriever — fetch context from a vector store
const retrieveDocuments = traceRetriever(
  async (query: string) => vectorStore.similaritySearch(query, 5),
  { name: "vector-search" }
);

// traceReranker — reorder candidates by relevance
const rerankDocuments = traceReranker(
  async (query: string, documents: Document[]) =>
    reranker.rerank(query, documents),
  { name: "rerank" }
);

// traceEmbedding — turn text into vectors
const embedText = traceEmbedding(
  async (text: string) =>
    client.embeddings.create({ model: "text-embedding-3-small", input: text }),
  { name: "embed-text" }
);

// tracePrompt — render a prompt template
const renderPrompt = tracePrompt(
  (variables: Record<string, string>) => promptTemplate.format(variables),
  { name: "render-prompt" }
);

// traceLLM — call a language model
const chatCompletion = traceLLM(
  async (messages: Message[]) =>
    client.chat.completions.create({ model: "gpt-5.6-luna", messages }),
  { name: "chat-completion" }
);

// traceGuardrail — moderate or validate content
const moderateContent = traceGuardrail(
  async (text: string) => moderationClient.check(text),
  { name: "content-moderation" }
);

// traceEvaluator — score an answer (e.g. LLM-as-a-judge)
const evaluateAnswer = traceEvaluator(
  async (question: string, answer: string) => judge.score({ question, answer }),
  { name: "answer-evaluation" }
);
```

### `observe(options?)`

클래스 메서드용 데코레이터 팩토리입니다. TypeScript 5+ 표준 데코레이터를 사용하세요.

```ts
import { OpenInferenceSpanKind, observe } from "@arizeai/phoenix-otel";

class SupportBot {
  @observe({ kind: OpenInferenceSpanKind.AGENT })
  async handleTicket(ticketId: string) {
    return { resolved: true, ticketId };
  }

  @observe({ kind: OpenInferenceSpanKind.TOOL, name: "lookup-customer" })
  async lookupCustomer(customerId: string) {
    return { customerId, name: "Alice" };
  }
}
```

`observe`는 메서드의 `this` 컨텍스트를 유지하며, `name`을 전달하지 않으면 메서드 이름을 기본 스팬 이름으로 사용합니다.

## 입력 / 출력 처리

기본적으로 `withSpan`은 함수 인수를 `input.value`로, 반환값을 `output.value`로 직렬화합니다. 더 풍부한 OpenInference 어트리뷰트를 원하면 `processInput`과 `processOutput`으로 이를 재정의하세요.

```ts
import {
  OpenInferenceSpanKind,
  getInputAttributes,
  getRetrieverAttributes,
  withSpan,
} from "@arizeai/phoenix-otel";

const retriever = withSpan(
  async (query: string) => [`Doc A for ${query}`, `Doc B for ${query}`],
  {
    name: "retriever",
    kind: OpenInferenceSpanKind.RETRIEVER,
    processInput: (query) => getInputAttributes(query),
    processOutput: (documents) =>
      getRetrieverAttributes({
        documents: documents.map((content, index) => ({
          id: `doc-${index}`,
          content,
        })),
      }),
  }
);
```

모든 스팬 종류 래퍼(`traceChain`, `traceAgent`, `traceTool`, `traceLLM`, `traceRetriever`, `traceReranker`, `traceEmbedding`, `traceGuardrail`, `traceEvaluator`, `tracePrompt`)가 `withSpan`에 위임하므로 같은 사용자 지정 패턴이 모두에 적용됩니다.

## 도우미와 컨텍스트 어트리뷰트 결합하기

추적 도우미는 [컨텍스트 어트리뷰트](context-attributes.md)와 자연스럽게 조합됩니다. 세션 ID, 메타데이터, 태그를 모든 자식 스팬에 전파하려면 호출을 `context.with()`로 감싸세요.

```ts
import {
  context,
  register,
  setMetadata,
  setSession,
  traceAgent,
  traceTool,
} from "@arizeai/phoenix-otel";

register({ projectName: "support-bot" });

const searchKB = traceTool(
  async (query: string) => [{ title: "Password Reset", body: "..." }],
  { name: "search-kb" }
);

const supportAgent = traceAgent(
  async (question: string) => {
    const docs = await searchKB(question);
    return `Based on ${docs.length} articles: ...`;
  },
  { name: "support-agent" }
);

await context.with(
  setMetadata(
    setSession(context.active(), { sessionId: "sess-abc-123" }),
    { environment: "production", region: "us-east-1" }
  ),
  () => supportAgent("How do I reset my password?")
);
```

## 실험과 함께 사용하기

`@arizeai/phoenix-client`로 실험을 실행하면 실험 프레임워크가 실행별 전역 제공자를 연결할 수 있습니다. 래퍼는 호출 시점에 기본 트레이서를 확인하므로, 모듈 범위에서 정의한 추적 함수도 활성 제공자로 스팬을 보냅니다.

```ts
import { traceTool } from "@arizeai/phoenix-otel";
import { createClient } from "@arizeai/phoenix-client";
import {
  asExperimentEvaluator,
  runExperiment,
} from "@arizeai/phoenix-client/experiments";

const classifyIntent = traceTool(
  async (text: string) => ({ intent: "billing", confidence: 0.95 }),
  { name: "classify-intent" }
);

const client = createClient();

await runExperiment({
  client,
  datasetId: "my-dataset",
  task: async (example) => classifyIntent(example.input.text as string),
  evaluators: [
    asExperimentEvaluator({
      name: "contains-intent",
      evaluate: async ({ output }) => output.intent === "billing",
    }),
  ],
});
```
