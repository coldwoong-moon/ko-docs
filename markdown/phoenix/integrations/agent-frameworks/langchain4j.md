<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/langchain4j | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# LangChain4j

LLM 기반 애플리케이션을 위한 Java 라이브러리인 LangChain4j로 만든 앱의 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Java | LLM 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/java/instrumentation/openinference-instrumentation-langchain4j) |

=== "Java"

    1. **설치**

        [LangChain4j](https://docs.langchain4j.dev/)는 LLM으로 개발하기 위한 API, 도구, 패턴을 Java 애플리케이션에 제공합니다. OpenInference 계측기는 LangChain4j 채팅 모델에 모델 리스너를 연결하며, 각 요청과 응답은 LLM 스팬이 됩니다.

        Java 11 이상이 필요합니다. `build.gradle`에 의존성을 추가하세요.

        ```groovy title="build.gradle"
        dependencies {
            // OpenInference instrumentation
            implementation 'com.arize:openinference-instrumentation-langchain4j:0.1.8'

            // LangChain4j
            implementation 'dev.langchain4j:langchain4j-open-ai:1.22.0'

            // OpenTelemetry
            implementation 'io.opentelemetry:opentelemetry-sdk:1.49.0'
            implementation 'io.opentelemetry:opentelemetry-exporter-otlp:1.49.0'
            implementation 'io.opentelemetry:opentelemetry-exporter-logging:1.49.0'
        }
        ```

    2. **Phoenix에 연결**

        !!! warning

            코드는 OTLP gRPC로 스팬을 `http://localhost:4317`에 보냅니다. Phoenix가 localhost에서 실행되지 않는다면 코드의 엔드포인트를 변경하세요. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 **Settings** 페이지의 API 키로 설정하세요.

        프로젝트 이름과 OpenAI 키를 설정하세요.

        ```bash
        export PHOENIX_PROJECT_NAME="langchain4j-project"
        export OPENAI_API_KEY="<your-openai-api-key>"

        # Only if your Phoenix instance has authentication enabled
        # export PHOENIX_API_KEY="<your-phoenix-api-key>"
        ```

        이 트레이서 설정을 메인 클래스에 추가하세요. `openinference.project.name` 리소스 어트리뷰트가 Phoenix 프로젝트를 선택합니다.

        ```java
        import io.opentelemetry.api.common.AttributeKey;
        import io.opentelemetry.api.common.Attributes;
        import io.opentelemetry.api.trace.propagation.W3CTraceContextPropagator;
        import io.opentelemetry.context.propagation.ContextPropagators;
        import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter;
        import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporterBuilder;
        import io.opentelemetry.sdk.OpenTelemetrySdk;
        import io.opentelemetry.sdk.resources.Resource;
        import io.opentelemetry.sdk.trace.SdkTracerProvider;
        import io.opentelemetry.sdk.trace.export.BatchSpanProcessor;
        import java.time.Duration;
        import java.util.concurrent.TimeUnit;

        private static SdkTracerProvider tracerProvider;

        private static void initializeOpenTelemetry() {
            // Create resource with service name
            Resource resource = Resource.getDefault()
                    .merge(Resource.create(Attributes.of(
                            AttributeKey.stringKey("service.name"), "langchain4j",
                            AttributeKey.stringKey("openinference.project.name"),
                            System.getenv().getOrDefault("PHOENIX_PROJECT_NAME", "langchain4j-project"),
                            AttributeKey.stringKey("service.version"), "0.1.0")));

            String apiKey = System.getenv("PHOENIX_API_KEY");
            OtlpGrpcSpanExporterBuilder otlpExporterBuilder = OtlpGrpcSpanExporter.builder()
                    .setEndpoint("http://localhost:4317");
            if (apiKey != null && !apiKey.isEmpty()) {
                otlpExporterBuilder.addHeader("Authorization", "Bearer " + apiKey);
            }
            OtlpGrpcSpanExporter otlpExporter = otlpExporterBuilder.build();

            // Create a tracer provider with the OTLP exporter for Phoenix.
            tracerProvider = SdkTracerProvider.builder()
                    .addSpanProcessor(BatchSpanProcessor.builder(otlpExporter)
                            .setScheduleDelay(Duration.ofSeconds(1))
                            .build())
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

    3. **앱 실행**

        `main`에서 먼저 트레이서를 초기화하세요. 그런 다음 요청과 응답이 LLM 스팬이 되도록 OpenInference 모델 리스너를 LangChain4j 채팅 모델에 연결하세요. 마지막 스팬이 전송되도록 JVM이 종료되기 전에 트레이서 제공자를 플러시하고 종료하세요.

        ```java
        import com.arize.instrumentation.langchain4j.LangChain4jInstrumentor;
        import dev.langchain4j.model.openai.OpenAiChatModel;
        import java.util.List;

        initializeOpenTelemetry();

        // Create the OpenInference listener for LangChain4j model events.
        LangChain4jInstrumentor instrumentor = LangChain4jInstrumentor.instrument();

        // Use LangChain4j as normal; the listener emits an OpenInference LLM span.
        OpenAiChatModel model = OpenAiChatModel.builder()
            .apiKey(System.getenv("OPENAI_API_KEY"))
            .modelName("gpt-4o-mini")
            .listeners(List.of(instrumentor.createModelListener()))
            .build();

        String response = model.chat("What is the capital of France?");
        System.out.println(response);
        tracerProvider.forceFlush().join(10, TimeUnit.SECONDS);
        tracerProvider.shutdown().join(10, TimeUnit.SECONDS);
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `model.chat(...)` 호출은 모델 이름, 입력 및 출력 메시지, 토큰 수가 있는 LLM 스팬입니다. 전체 프로젝트는 [LangChain4j 예제](https://github.com/Arize-ai/openinference/tree/main/java/examples/langchain4j-example)를 참고하세요.

## 관련 문서

- **[LangChain](langchain.md)**

- **[Java 어노테이션](annotation.md)**

- **[Spring AI](springai.md)**
