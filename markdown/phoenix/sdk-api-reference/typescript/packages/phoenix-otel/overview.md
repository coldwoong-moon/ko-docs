<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-otel/overview | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 개요

@arizeai/phoenix-otel로 OpenTelemetry를 Phoenix에 등록하고 OpenInference 도우미 사용하기

`@arizeai/phoenix-otel`은 Node.js를 위한 Phoenix 중심의 OpenTelemetry 패키지입니다. 제공자 설정, OTLP 내보내기, 계측 등록을 처리하고, 같은 패키지 경로에서 전체 `@arizeai/openinference-core` 도우미 표면과 OpenInference 시맨틱 컨벤션을 다시 내보냅니다.

## 설치

이 패키지와 함께 사용할 OpenTelemetry 계측을 설치하세요.

```bash
npm install @arizeai/phoenix-otel
```

Node.js 22.15 이상과 OpenTelemetry JS 3이 필요합니다.

### 계측 추가하기

```bash
npm install \
  @arizeai/phoenix-otel \
  @opentelemetry/instrumentation-http \
  @opentelemetry/instrumentation-express
```

## 이 패키지에 포함된 것

`@arizeai/phoenix-otel`은 Phoenix 등록과 OpenInference 작성 API를 결합합니다.

- Phoenix 등록: `register()`, `attachGlobalTracerProvider()`, `detachGlobalTracerProvider()`, `createNoOpProvider()`
- OpenInference 래퍼: `withSpan()`, `traceChain()`, `traceAgent()`, `traceTool()`, `traceLLM()`, `traceRetriever()`, `traceReranker()`, `traceEmbedding()`, `traceGuardrail()`, `traceEvaluator()`, `tracePrompt()`
- 데코레이터와 컨텍스트 전파: `observe()`, `setSession()`, `setUser()`, `setMetadata()`, `setTags()`, `setPromptTemplate()`, `setAttributes()`
- 어트리뷰트 빌더: `getLLMAttributes()`, `getRetrieverAttributes()`, `getEmbeddingAttributes()`, `getToolAttributes()`, `getMetadataAttributes()`, `getInputAttributes()`, `getOutputAttributes()`, `defaultProcessInput()`, `defaultProcessOutput()`
- 가리기와 안전 도우미: `OITracer`, `withSafety`, `safelyJSONStringify`, `safelyJSONParse`
- OpenTelemetry 유틸리티: `trace`, `context`, `SpanStatusCode`, `DiagLogLevel`, `registerInstrumentations()`, `BatchSpanProcessor`, `SimpleSpanProcessor`, `OTLPTraceExporter`, `AlwaysOnSampler`, `AlwaysOffSampler`, `ParentBasedSampler`, `TraceIdRatioBasedSampler`

다시 내보낸 OpenInference 래퍼는 래핑된 함수가 실행될 때 기본 트레이서를 확인하므로, 모듈 범위의 추적 도우미는 전역 제공자의 변경을 계속 따릅니다.

## 빠른 시작

```ts
import { register, traceChain } from "@arizeai/phoenix-otel";

const provider = register({ projectName: "support-bot" });

const handleQuery = traceChain(
  async (query: string) => {
    return `Handled: ${query}`;
  },
  { name: "handle-query" }
);

await handleQuery("Hello");
await provider.shutdown();
```

스팬의 형태를 직접 제어하려면 `withSpan()`이나 OpenTelemetry `trace` API로 전환하세요. 아래에 링크된 패키지 문서에서 두 패턴을 모두 다룹니다.

## `node_modules`의 문서와 소스

설치한 뒤에는 코딩 에이전트가 설치된 패키지를 직접 살펴볼 수 있습니다.

```text
node_modules/@arizeai/phoenix-otel/docs/
node_modules/@arizeai/phoenix-otel/src/
```

`@arizeai/phoenix-otel`은 `@arizeai/openinference-core`를 다시 내보내므로 이 의존성의 문서도 유용한 로컬 참고 자료입니다.

```text
node_modules/@arizeai/openinference-core/docs/
node_modules/@arizeai/openinference-core/src/
```

## 설정

`register()`는 명시적 옵션, 환경 변수 또는 둘 다를 사용할 수 있습니다. Phoenix 기본 URL을 전달하면 패키지가 이를 `/v1/traces`의 OTLP 수집기 엔드포인트로 정규화합니다.

### 환경 변수 기반 설정

```bash
export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
export PHOENIX_API_KEY=<your-api-key>
```

```ts
import { register } from "@arizeai/phoenix-otel";

const provider = register({
  projectName: "support-bot",
});
```

### 명시적 설정

```ts
import { DiagLogLevel, register } from "@arizeai/phoenix-otel";

const provider = register({
  projectName: "support-bot",
  url: "https://your-phoenix.example.com",
  apiKey: process.env.PHOENIX_API_KEY,
  headers: {
    "x-client-name": "support-bot-api",
    "x-client-version": "1.4.2",
  },
  batch: true,
  diagLogLevel: DiagLogLevel.INFO,
});
```

### 주요 옵션

| 옵션 | 설명 |
|---|---|
| `projectName` | 내보낸 스팬에 첨부되는 Phoenix 프로젝트 이름. 기본값은 `default`입니다. |
| `url` | Phoenix 기본 URL 또는 전체 수집기 엔드포인트. 필요하면 패키지가 `/v1/traces`를 덧붙입니다. |
| `apiKey` | 베어러 토큰으로 전송되는 API 키. 없으면 `PHOENIX_API_KEY`를 사용합니다. |
| `headers` | 인증 헤더와 병합되는 추가 OTLP 헤더. |
| `batch` | 배치로 내보내려면 `true`, 디버깅 중 즉시 내보내려면 `false`. |
| `instrumentations` | 제공자에 등록할 OpenTelemetry 계측. |
| `spanProcessors` | 사용자 지정 스팬 프로세서. 제공하면 기본 Phoenix 내보내기 설정을 대체합니다. |
| `sampler` | 어떤 스팬을 기록할지 결정하는 샘플러. 예: `new ParentBasedSampler({ root: new TraceIdRatioBasedSampler(0.1) })`. 기본값은 항상 켜짐입니다. |
| `spanLimits` | 스팬 어트리뷰트, 이벤트, 링크에 대한 제한. 예: `{ attributeValueLengthLimit: 4096 }`. |
| `global` | 제공자를 전역 OpenTelemetry API에 자동으로 연결할지 여부. |
| `diagLogLevel` | OpenTelemetry 진단 로깅 수준. |

### 환경 변수

| 변수 | 용도 |
|---|-----|
| `PHOENIX_COLLECTOR_ENDPOINT` | 기본 Phoenix 수집기 URL 또는 전체 OTLP 트레이스 엔드포인트. |
| `PHOENIX_API_KEY` | `apiKey`를 명시적으로 전달하지 않을 때 사용하는 API 키. |

`register()`는 `OTEL_TRACES_SAMPLER`, `OTEL_TRACES_SAMPLER_ARG`, `OTEL_SPAN_*`, `OTEL_ATTRIBUTE_*`, `OTEL_BSP_*`를 읽지 않습니다. 대신 `sampler`, `spanLimits`를 사용하거나 `spanProcessors`에 옵션을 지정한 `BatchSpanProcessor`를 사용하세요. 이 변수 중 하나가 설정되어 있지만 대응하는 설정이 코드에 구성되어 있지 않으면 경고가 한 번 기록됩니다. 자세한 내용은 패키지의 `MIGRATION.md`를 참고하세요.

## 계측

### Vercel AI SDK (v7+)

AI SDK v7의 텔레메트리 등록은 프로세스 전역이므로 애플리케이션에서 명시적으로 구성하세요. `ai`와 `@ai-sdk/otel`을 설치하면, 번들된 `@arizeai/openinference-vercel` 스팬 프로세서가 내보내기 전에 방출된 스팬을 OpenInference로 변환합니다.

```ts
import { OpenTelemetry } from "@ai-sdk/otel";
import { registerTelemetry } from "ai";
import { register } from "@arizeai/phoenix-otel";

const provider = register({ projectName: "my-ai-app" });

registerTelemetry(
  new OpenTelemetry({
    tracer: provider.getTracer("@arizeai/phoenix-otel/ai-sdk"),
    // Headers can contain authorization tokens and cookies.
    headers: false,
  })
);
```

- `registerTelemetry()`는 애플리케이션 시작 중에 한 번만 호출하세요
- 이 통합을 애플리케이션이 이미 등록한 로깅, 메트릭, 사용자 지정 통합과 함께 구성하세요
- AI SDK v6 이하는 다른 형태의 스팬을 방출합니다. AI SDK v6에는 `@arizeai/phoenix-otel` 1.x를 사용하세요

### OpenTelemetry 계측

프레임워크와 라이브러리 활동을 자동으로 캡처하려면 `register()`에 OpenTelemetry 계측을 전달하세요.

```ts
import { register } from "@arizeai/phoenix-otel";
import { ExpressInstrumentation } from "@opentelemetry/instrumentation-express";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";

register({
  projectName: "support-bot",
  instrumentations: [
    new HttpInstrumentation(),
    new ExpressInstrumentation(),
  ],
});
```

- 수동 설정을 위해 `registerInstrumentations()`도 다시 내보냅니다
- 자동 계측은 프로세스 시작 과정에서 아주 일찍 초기화할 때 가장 잘 동작합니다
- ESM 프로젝트에는 로더 기반 자동 계측보다 수동 라이브러리 계측이 필요한 경우가 많습니다

## 프로덕션

### 배치 처리 활성화하기

프로덕션에서는 `batch: true`를 유지하세요. 배치 스팬 프로세서는 내보내기 전에 스팬을 묶어 요청 수와 내보내기 오버헤드를 줄입니다. 로컬에서 즉각적인 피드백이 필요할 때만 배치 처리를 비활성화하세요.

```ts
const provider = register({
  projectName: "support-bot",
  url: "https://your-phoenix.example.com",
  apiKey: process.env.PHOENIX_API_KEY,
  batch: true,
});
```

### 제공자 수명 주기

프로세스가 종료되기 전에 제공자를 플러시하고 종료하세요. 그러지 않으면 처리 중인 배치가 유실될 수 있습니다.

```ts
process.on("SIGTERM", async () => {
  await provider.shutdown();
  process.exit(0);
});
```

스크립트, CLI 명령, 서버리스 핸들러처럼 수명이 짧은 프로세스에서는 다음과 같이 합니다.

```ts
await doWork();
await provider.shutdown();
```

### 사용자 지정 스팬 프로세서

내보내기를 완전히 제어해야 한다면 자체 `spanProcessors`를 전달하세요. 이는 기본 Phoenix 내보내기 설정을 대체합니다.

```ts
import {
  BatchSpanProcessor,
  OTLPTraceExporter,
  register,
} from "@arizeai/phoenix-otel";

const exporter = new OTLPTraceExporter({
  url: "https://your-phoenix.example.com/v1/traces",
  headers: { Authorization: `Bearer ${process.env.PHOENIX_API_KEY}` },
});

const provider = register({
  projectName: "support-bot",
  spanProcessors: [new BatchSpanProcessor({ exporter })],
});
```

## 문제 해결

트레이스가 Phoenix에 나타나지 않으면 다음과 같은 흔한 문제를 확인하세요.

- `projectName`이 살펴보고 있는 프로젝트인지 확인합니다
- `url`이나 `PHOENIX_COLLECTOR_ENDPOINT`가 수집기를 가리키는지 확인합니다
- 인증이 있는 환경에서 `PHOENIX_API_KEY`가 있는지 확인합니다
- 계측된 작업이 시작되기 전에 등록이 이루어지는지 확인합니다
- 배치 내보내기를 사용할 때는 프로세스가 종료되기 전에 `await provider.shutdown()`을 호출합니다

### 진단 로깅 활성화하기

```ts
import { DiagLogLevel, register } from "@arizeai/phoenix-otel";

const provider = register({
  projectName: "support-bot",
  batch: false,
  diagLogLevel: DiagLogLevel.DEBUG,
});

await provider.shutdown();
```

## 패키지 표면

| 범주 | 내보내는 항목 |
|----------|---------|
| **등록** | `register()`, `attachGlobalTracerProvider()`, `detachGlobalTracerProvider()`, `createNoOpProvider()` |
| **추적 도우미** | `withSpan()`, `traceChain()`, `traceAgent()`, `traceTool()`, `traceLLM()`, `traceRetriever()`, `traceReranker()`, `traceEmbedding()`, `traceGuardrail()`, `traceEvaluator()`, `tracePrompt()`, `observe()` |
| **컨텍스트 어트리뷰트** | `setSession()`, `setUser()`, `setMetadata()`, `setTags()`, `setPromptTemplate()`, `setAttributes()`, `getAttributesFromContext()` |
| **어트리뷰트 빌더** | `getLLMAttributes()`, `getToolAttributes()`, `getRetrieverAttributes()`, `getEmbeddingAttributes()`, `getMetadataAttributes()` |
| **가리기와 안전** | `OITracer`, `withSafety()`, `safelyJSONStringify()`, `safelyJSONParse()` |
| **시맨틱 컨벤션** | `SemanticConventions`, `OpenInferenceSpanKind`, `MimeType` |
| **OpenTelemetry** | `trace`, `context`, `SpanStatusCode`, `DiagLogLevel`, `suppressTracing`, `registerInstrumentations()`, `BatchSpanProcessor`, `SimpleSpanProcessor`, `OTLPTraceExporter`, `AlwaysOnSampler`, `AlwaysOffSampler`, `ParentBasedSampler`, `TraceIdRatioBasedSampler` |
| **타입** | `Tracer`, `Instrumentation`, `SpanTraceOptions`, `RegisterParams` |

## 어디서 시작할까

- `withSpan`, 스팬 종류 래퍼(`traceChain`, `traceAgent`, `traceTool`, `traceLLM`, `traceRetriever`, `traceReranker`, `traceEmbedding`, `traceGuardrail`, `traceEvaluator`, `tracePrompt`), `observe`로 함수를 감싸는 방법은 [추적 도우미](tracing-helpers.md)
- 세션, 사용자, 메타데이터, 태그, 프롬프트 템플릿의 전파와 수동 컨텍스트 전파는 [컨텍스트 어트리뷰트](context-attributes.md)
- 원시 OpenTelemetry 스팬, 어트리뷰트 빌더, `OITracer`, 유틸리티 도우미는 [수동 스팬](manual-spans.md)
