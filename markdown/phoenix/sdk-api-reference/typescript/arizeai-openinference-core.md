<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-openinference-core | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# @arizeai/openinference-core

TypeScript에서 LLM 추적을 위한 OpenInference Core 유틸리티

[![NPM Version](https://img.shields.io/npm/v/%40arizeai%2Fopeninference-core)](https://www.npmjs.com/package/@arizeai/openinference-core)

이 패키지는 추적 도우미, 데코레이터, 컨텍스트 어트리뷰트 전파를 포함한 LLM 트레이스용 OpenInference Core 유틸리티를 제공합니다.

!!! note

    Phoenix로 추적한다면 `@arizeai/phoenix-otel`이 Phoenix 등록 기능과 함께 이 패키지의 도우미, 컨텍스트 유틸리티, 어트리뷰트 빌더, `OITracer`를 하나의 임포트 경로에서 다시 내보냅니다. 래퍼는 래핑된 함수가 실행될 때 기본 트레이서를 확인하므로, 실험이나 제공자를 교체하는 다른 워크플로에 유용합니다.

## 설치

```bash
npm install @arizeai/openinference-core
```

---

## 추적 도우미

이 패키지는 OpenInference 스팬으로 함수, 에이전트, LLM 작업을 계측하는 편리한 도우미를 제공합니다.

### withSpan

모든 함수(동기 또는 비동기)를 OpenTelemetry 추적으로 감쌉니다.

```typescript
import { withSpan } from "@arizeai/openinference-core";
import { OpenInferenceSpanKind } from "@arizeai/openinference-semantic-conventions";

const processUserQuery = async (query: string) => {
  const response = await fetch(`/api/process?q=${query}`);
  return response.json();
};

const tracedProcess = withSpan(processUserQuery, {
  name: "user-query-processor",
  kind: OpenInferenceSpanKind.CHAIN,
});
```

### traceChain

워크플로 시퀀스를 추적하는 편의 래퍼입니다.

```typescript
import { traceChain } from "@arizeai/openinference-core";

const ragPipeline = async (question: string) => {
  const documents = await retrieveDocuments(question);
  const context = documents.map((d) => d.content).join("\n");
  const answer = await generateAnswer(question, context);
  return answer;
};

const tracedRag = traceChain(ragPipeline, { name: "rag-pipeline" });
```

### traceAgent

자율 에이전트를 추적하는 편의 래퍼입니다.

```typescript
import { traceAgent } from "@arizeai/openinference-core";

const simpleAgent = async (question: string) => {
  const documents = await retrieveDocuments(question);
  const analysis = await analyzeContext(question, documents);
  return await executePlan(analysis);
};

const tracedAgent = traceAgent(simpleAgent, { name: "qa-agent" });
```

### traceTool

외부 도구를 추적하는 편의 래퍼입니다.

```typescript
import { traceTool } from "@arizeai/openinference-core";

const weatherTool = async (city: string) => {
  const response = await fetch(`https://api.weather.com/v1/${city}`);
  return response.json();
};

const tracedWeatherTool = traceTool(weatherTool, { name: "weather-api" });
```

### 추가 스팬 종류 래퍼

나머지 OpenInference 스팬 종류에도 각각 대응하는 래퍼가 있습니다. `traceChain`/`traceAgent`/`traceTool`과 마찬가지로, 각각은 `withSpan(fn, { ...options, kind })`의 축약형이며 `kind`를 제외한 같은 옵션을 받습니다. 이 래퍼에는 `@experimental` 표시가 있으며 향후 릴리스에서 변경될 수 있습니다.

| 래퍼 | 스팬 종류 | 용도 |
| --- | --- | --- |
| `traceLLM` | `LLM` | 언어 모델 호출. 채팅/텍스트 완성과 그 밖의 추론 호출 |
| `traceRetriever` | `RETRIEVER` | 지식 베이스, 벡터 저장소, 검색 인덱스에서 문서 가져오기(RAG) |
| `traceReranker` | `RERANKER` | 관련성에 따라 후보 문서를 재정렬하거나 채점하기 |
| `traceEmbedding` | `EMBEDDING` | 텍스트나 데이터를 벡터 표현으로 변환하기 |
| `traceGuardrail` | `GUARDRAIL` | 안전, 유효성, 정책 확인(콘텐츠 조정, PII, 규정 준수) |
| `traceEvaluator` | `EVALUATOR` | 출력 품질 채점. 관련성, 정확성, LLM-as-a-judge |
| `tracePrompt` | `PROMPT` | 모델 호출 전에 프롬프트를 구성, 렌더링, 템플릿화하기 |

```typescript
import {
  traceEmbedding,
  traceEvaluator,
  traceGuardrail,
  traceLLM,
  tracePrompt,
  traceReranker,
  traceRetriever,
} from "@arizeai/openinference-core";

const retrieveDocuments = traceRetriever(
  async (query: string) => vectorStore.similaritySearch(query, 5),
  { name: "vector-search" }
);

const evaluateAnswer = traceEvaluator(
  async (question: string, answer: string) => judge.score({ question, answer }),
  { name: "answer-evaluation" }
);
```

---

## 데코레이터

### @observe

클래스 메서드를 자동으로 추적하는 데코레이터입니다.

```typescript
import { observe } from "@arizeai/openinference-core";

class ChatService {
  @observe({ kind: "CHAIN" })
  async processMessage(message: string) {
    return `Processed: ${message}`;
  }

  @observe({ name: "llm-call", kind: "LLM" })
  async callLLM(prompt: string) {
    return await llmClient.generate(prompt);
  }
}
```

---

## 스팬 사용자 지정

이 패키지는 컨텍스트 어트리뷰트 전파를 사용해 중요한 애플리케이션 메타데이터를 추적하는 유틸리티를 제공합니다.

| 함수 | 설명 |
|---|---|
| `setSession` | 멀티턴 대화를 추적하고 그룹화할 세션 ID를 지정합니다 |
| `setUser` | 특정 사용자와의 여러 대화를 추적할 사용자 ID를 지정합니다 |
| `setMetadata` | 운영에 필요한 사용자 지정 메타데이터를 추가합니다 |
| `setTags` | 특정 키워드로 스팬을 필터링할 태그를 추가합니다 |
| `setPromptTemplate` | 사용한 프롬프트 템플릿을 버전, 변수와 함께 추적합니다 |
| `setAttributes` | 여러 사용자 지정 어트리뷰트를 한 번에 추가합니다 |

!!! note

    모든 `@arizeai/openinference` 자동 계측 패키지는 컨텍스트에서 어트리뷰트를 가져와 스팬에 추가합니다.

### 예제: setSession

```typescript
import { context } from "@opentelemetry/api";
import { setSession } from "@arizeai/openinference-core";

context.with(setSession(context.active(), { sessionId: "session-id" }), () => {
  // Calls within this block will generate spans with the attributes:
  // "session.id" = "session-id"
});
```

### 세터 연결하기

각 세터 함수는 새 활성 컨텍스트를 반환하므로 서로 연결할 수 있습니다.

```typescript
import { context } from "@opentelemetry/api";
import { setAttributes, setSession } from "@arizeai/openinference-core";

context.with(
  setAttributes(setSession(context.active(), { sessionId: "session-id" }), {
    myAttribute: "test",
  }),
  () => {
    // Calls within this block will generate spans with the attributes:
    // "myAttribute" = "test"
    // "session.id" = "session-id"
  },
);
```

### 수동 스팬 컨텍스트 전파

스팬을 수동으로 만들면서 컨텍스트 어트리뷰트를 전파하려면 `getAttributesFromContext` 유틸리티를 사용하세요.

```typescript
import { getAttributesFromContext } from "@arizeai/openinference-core";
import { context, trace } from "@opentelemetry/api";

const contextAttributes = getAttributesFromContext(context.active());
const tracer = trace.getTracer("example");
const span = tracer.startSpan("example span");
span.setAttributes(contextAttributes);
span.end();
```

---

## 어트리뷰트 도우미

일반적인 LLM 작업에 맞는 형식의 어트리뷰트를 생성합니다.

### getLLMAttributes

LLM 작업용 어트리뷰트를 생성합니다.

```typescript
import { getLLMAttributes } from "@arizeai/openinference-core";
import { trace } from "@opentelemetry/api";

const tracer = trace.getTracer("llm-service");

tracer.startActiveSpan("llm-inference", (span) => {
  const attributes = getLLMAttributes({
    provider: "openai",
    modelName: "gpt-5.6-luna",
    inputMessages: [{ role: "user", content: "What is AI?" }],
    outputMessages: [{ role: "assistant", content: "AI is..." }],
    tokenCount: { prompt: 10, completion: 50, total: 60 },
  });
  span.setAttributes(attributes);
  span.end();
});
```

### getEmbeddingAttributes

임베딩 작업용 어트리뷰트를 생성합니다.

```typescript
import { getEmbeddingAttributes } from "@arizeai/openinference-core";
import { trace } from "@opentelemetry/api";

const tracer = trace.getTracer("embedding-service");

tracer.startActiveSpan("generate-embeddings", (span) => {
  const attributes = getEmbeddingAttributes({
    modelName: "text-embedding-ada-002",
    embeddings: [
      { text: "The quick brown fox", vector: [0.1, 0.2, 0.3] },
      { text: "jumps over the lazy dog", vector: [0.4, 0.5, 0.6] },
    ],
  });
  span.setAttributes(attributes);
  span.end();
});
```

### getRetrieverAttributes

문서 검색용 어트리뷰트를 생성합니다.

```typescript
import { getRetrieverAttributes } from "@arizeai/openinference-core";
import { trace } from "@opentelemetry/api";

const tracer = trace.getTracer("retriever-service");

async function retrieveDocuments(query: string) {
  return tracer.startActiveSpan("retrieve-documents", async (span) => {
    const documents = await vectorStore.similaritySearch(query, 5);
    const attributes = getRetrieverAttributes({
      documents: documents.map((doc) => ({
        content: doc.pageContent,
        id: doc.metadata.id,
        score: doc.score,
        metadata: doc.metadata,
      })),
    });
    span.setAttributes(attributes);
    span.end();
    return documents;
  });
}
```

### getToolAttributes

도구 정의용 어트리뷰트를 생성합니다.

```typescript
import { getToolAttributes } from "@arizeai/openinference-core";
import { trace } from "@opentelemetry/api";

const tracer = trace.getTracer("tool-service");

tracer.startActiveSpan("define-tool", (span) => {
  const attributes = getToolAttributes({
    name: "search_web",
    description: "Search the web for information",
    parameters: {
      query: { type: "string", description: "The search query" },
      maxResults: { type: "number", description: "Maximum results to return" },
    },
  });
  span.setAttributes(attributes);
  span.end();
});
```

---

## 트레이스 구성

데이터 개인 정보 보호와 페이로드 크기 같은 설정을 제어합니다. 보안상의 이유로 민감한 정보가 기록되지 않게 하거나, base64로 인코딩된 이미지의 크기를 제한하고 싶을 수 있습니다.

!!! note

    이 값은 환경 변수로도 제어할 수 있습니다. 자세한 내용은 [구성 명세](https://github.com/Arize-ai/openinference/blob/main/spec/configuration.md)를 참고하세요.

```typescript
import { OpenAIInstrumentation } from "@arizeai/openinference-instrumentation-openai";

const traceConfig = { hideInputs: true };

const instrumentation = new OpenAIInstrumentation({ traceConfig });
```

---

## 레퍼런스 문서

- **[OpenInference JS 문서](https://openinf.dev/js/)**

    전체 API 문서와 예제

- **[npm](https://www.npmjs.com/package/@arizeai/openinference-core)**

    npm의 패키지
