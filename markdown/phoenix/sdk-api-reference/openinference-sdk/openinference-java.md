<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/openinference-sdk/openinference-java | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# OpenInference Java

!!! info

    Maven Central 저장소: [https://central.sonatype.com/search?q=arize](https://central.sonatype.com/search?q=arize)

**OpenInference Java SDK**는 OpenTelemetry를 사용하여 AI 애플리케이션에 추적 기능을 제공합니다. 여러 모델, 프레임워크, 벤더에 걸친 다양한 코드 실행을 계측하고 모니터링할 수 있게 합니다. SDK는 표준화된 어트리뷰트 이름과 값인 시맨틱 컨벤션을 사용하여 서로 다른 LLM 제공자와 프레임워크에서 일관된 추적을 보장합니다.

- **[openinference/java at main · Arize-ai/openinference](https://github.com/Arize-ai/openinference/tree/main/java)**

    GitHub

### 패키지 개요

**OpenInference Java**는 [OpenInference 프로젝트](https://github.com/Arize-ai/openinference)의 일부입니다. Java SDK는 세 가지 주요 패키지로 구성됩니다.

* [**openinference-semantic-conventions**](https://central.sonatype.com/artifact/com.arize/openinference-semantic-conventions)**:** OpenInference 시맨틱 컨벤션을 위한 Java 상수

* [**openinference-instrumentation**](https://central.sonatype.com/artifact/com.arize/openinference-instrumentation)**:**

* [**openinference-instrumentation-langchain4j**](https://central.sonatype.com/artifact/com.arize/openinference-instrumentation-langchain4j): LangChain4j 애플리케이션을 위한 자동 계측

* [**openinference-instrumentation-springAI**](https://central.sonatype.com/artifact/com.arize/openinference-instrumentation-springAI): Spring AI 애플리케이션을 위한 자동 계측

#### openinference-semantic-conventions

이 패키지는 OpenInference 시맨틱 컨벤션을 위한 Java 상수를 제공합니다. 시맨틱 컨벤션은 서로 다른 LLM 제공자, 모델, 프레임워크에서 일관된 추적을 보장하는 표준화된 어트리뷰트 이름과 값입니다. LLM 작업을 설명하는 공통 어휘를 정의하여 서로 다른 출처의 트레이스를 더 쉽게 분석하고 비교할 수 있게 합니다.

OpenInference 시맨틱 컨벤션에는 다음에 대한 표준화된 어트리뷰트가 포함됩니다.

* **스팬 종류**: LLM, Chain, Tool, Agent, Retriever, Embedding, Reranker, Guardrail, Evaluator

* **어트리뷰트**: 모델 이름, 토큰 수, 프롬프트, 완성, 임베딩 등.

#### openinference-instrumentation

이 패키지는 사용자 지정 수동 트레이스를 만들기 위한 기본 계측 유틸리티를 제공합니다

```java
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.openinference.instrumentation.OITracer;

// Create an OITracer
Tracer otelTracer = GlobalOpenTelemetry.getTracer("my-app");
OITracer tracer = new OITracer(otelTracer);

// Create an LLM span
Span span = tracer.llmSpanBuilder("chat", "gpt-5.6-luna")
    .setAttribute(SpanAttributes.LLM_MODEL_NAME, "gpt-5.6-luna")
    .setAttribute(SpanAttributes.LLM_PROVIDER, "openai")
    .startSpan();
```

#### openinference-instrumentation-langchain4j

이 패키지는 LangChain4j 애플리케이션을 위한 자동 계측을 제공하며, LangChain4j 컴포넌트의 트레이스를 자동으로 캡처합니다.

```java
import io.openinference.instrumentation.langchain4j.LangChain4jInstrumentor;

LangChain4jInstrumentor.instrument();
```

### 사전 요구 사항

* Java 11 이상

* OpenTelemetry Java 1.49.0 이상

* (선택 사항) 인증을 사용하는 경우 Phoenix API 키

#### Gradle

`build.gradle`에 의존성을 추가하세요.

```groovy
dependencies {
    // Core semantic conventions
    implementation 'io.openinference:openinference-semantic-conventions:1.0.0'

    // Base instrumentation utilities
    implementation 'io.openinference:openinference-instrumentation:1.0.0'

    // LangChain4j auto-instrumentation (optional)
    implementation 'io.openinference:openinference-instrumentation-langchain4j:1.0.0'
}
```

#### Maven

`pom.xml`에 의존성을 추가하세요.

```xml
<dependencies>
    <dependency>
        <groupId>io.openinference</groupId>
        <artifactId>openinference-semantic-conventions</artifactId>
        <version>1.0.0</version>
    </dependency>
    <dependency>
        <groupId>io.openinference</groupId>
        <artifactId>openinference-instrumentation</artifactId>
        <version>1.0.0</version>
    </dependency>
    <dependency>
        <groupId>io.openinference</groupId>
        <artifactId>openinference-instrumentation-langchain4j</artifactId>
        <version>1.0.0</version>
    </dependency>
</dependencies>
```

### 빠른 시작

#### 수동 계측

```java
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import io.openinference.instrumentation.OITracer;
import io.openinference.semconv.trace.SpanAttributes;

// Create an OITracer
Tracer otelTracer = GlobalOpenTelemetry.getTracer("my-app");
OITracer tracer = new OITracer(otelTracer);

// Create an LLM span
Span span = tracer.llmSpanBuilder("chat", "gpt-5.6-luna")
    .setAttribute(SpanAttributes.LLM_MODEL_NAME, "gpt-5.6-luna")
    .setAttribute(SpanAttributes.LLM_PROVIDER, "openai")
    .startSpan();

try {
    // Your LLM call here
    // ...

    // Set response attributes
    span.setAttribute(SpanAttributes.LLM_TOKEN_COUNT_PROMPT, 10L);
    span.setAttribute(SpanAttributes.LLM_TOKEN_COUNT_COMPLETION, 20L);
} finally {
    span.end();
}
```

#### 자동 계측(LangChain4j 사용)&#x20;

```java
import io.openinference.instrumentation.langchain4j.LangChain4jInstrumentor;
import dev.langchain4j.model.openai.OpenAiChatModel;

// Initialize OpenTelemetry (see OpenTelemetry Java docs for full setup)
initializeOpenTelemetry();

// Auto-instrument LangChain4j
LangChain4jInstrumentor.instrument();

// Use LangChain4j as normal - traces will be automatically created
OpenAiChatModel model = OpenAiChatModel.builder()
    .apiKey("your-api-key")
    .modelName("gpt-5.6-luna")
    .build();

String response = model.generate("What is the capital of France?");
```

#### Phoenix 추적을 위한 환경 구성 예제

Phoenix 자격 증명을 환경 변수로 설정하세요.

```bash
export PHOENIX_API_KEY="your-phoenix-api-key"
```

!!! warning

    Phoenix가 다른 곳에서 실행되고 있다면 필요에 따라 아래 코드의 엔드포인트를 조정하세요.

```java
private static void initializeOpenTelemetry() {
        // Create resource with service name
        Resource resource = Resource.getDefault()
                .merge(Resource.create(Attributes.of(
                        AttributeKey.stringKey("service.name"), "langchain4j",
                        AttributeKey.stringKey(SEMRESATTRS_PROJECT_NAME), "langchain4j-project",
                        AttributeKey.stringKey("service.version"), "0.1.0")));

        String apiKey = System.getenv("PHOENIX_API_KEY");
        OtlpGrpcSpanExporterBuilder otlpExporterBuilder = OtlpGrpcSpanExporter.builder()
                .setEndpoint("http://localhost:4317") // adjust as needed
                .setTimeout(Duration.ofSeconds(2));
        OtlpGrpcSpanExporter otlpExporter = null;
        if (apiKey != null && !apiKey.isEmpty()) {
            otlpExporter = otlpExporterBuilder
                    .setHeaders(() -> Map.of("Authorization", String.format("Bearer %s", apiKey)))
                    .build();
        } else {
            logger.log(Level.WARNING, "Please set PHOENIX_API_KEY environment variable if auth is enabled.");
            otlpExporter = otlpExporterBuilder.build();
        }

        // Create tracer provider with both OTLP (for Phoenix) and console exporters
        tracerProvider = SdkTracerProvider.builder()
                .addSpanProcessor(BatchSpanProcessor.builder(otlpExporter)
                        .setScheduleDelay(Duration.ofSeconds(1))
                        .build())
                .addSpanProcessor(SimpleSpanProcessor.create(LoggingSpanExporter.create()))
                .setResource(resource)
                .build();

        // Build OpenTelemetry SDK
        OpenTelemetrySdk.builder()
                .setTracerProvider(tracerProvider)
                .setPropagators(ContextPropagators.create(W3CTraceContextPropagator.getInstance()))
                .buildAndRegisterGlobal();

        System.out.println("OpenTelemetry initialized. Traces will be sent to Phoenix at http://localhost:6006");
}
```

### Phoenix의 관측 가능성

구성하고 나면 OpenInference 트레이스가 자동으로 Phoenix로 전송되며, Phoenix에서 다음을 할 수 있습니다.

* **성능 모니터링**: 지연 시간, 처리량, 오류율을 추적합니다

* **사용량 분석**: 토큰 사용량, 모델 성능, 비용 지표를 봅니다

* **문제 디버깅**: 요청 흐름을 추적하고 병목 지점을 찾습니다

* **품질 평가**: LLM 출력에 대한 평가를 실행합니다

### 지원

* **Slack**: [커뮤니티에 참여하기](https://arize.com/community/)

* **GitHub Issues**: [OpenInference 저장소](https://github.com/Arize-ai/openinference/issues)
