<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/springai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Spring AI

Spring AI가 기록하는 Micrometer 관측을 통해 Java로 만든 Spring AI 앱의 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Java | LLM 스팬 | [OpenInference](https://central.sonatype.com/artifact/com.arize/openinference-instrumentation-springAI) |

=== "Java"

    1. **설치**

        [Spring AI](https://spring.io/projects/spring-ai)는 Spring Framework를 확장하므로 익숙한 Spring 패턴으로 Java 애플리케이션에 AI 기능을 추가할 수 있습니다. Spring AI에는 Java 17 이상이 필요합니다. `build.gradle`에 의존성을 추가하세요.

        ```groovy title="build.gradle"
        dependencies {
        	implementation 'org.springframework.ai:spring-ai-starter-model-openai:1.0.1'
        	implementation 'io.micrometer:micrometer-tracing-bridge-brave:1.5.1'
        	implementation 'com.arize:openinference-instrumentation-springAI:0.1.9'

        	// OpenTelemetry
        	implementation 'io.opentelemetry:opentelemetry-sdk:1.49.0'
        	implementation 'io.opentelemetry:opentelemetry-exporter-otlp:1.49.0'
        	implementation 'io.opentelemetry:opentelemetry-exporter-logging:1.49.0'

        	testImplementation 'org.springframework.boot:spring-boot-starter-test'
        	testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
        }
        ```

    2. **Phoenix에 연결**

        이 코드는 OTLP gRPC로 스팬을 `http://localhost:4317`의 로컬 Phoenix와 콘솔로 보냅니다. 환경에서 `PHOENIX_PROJECT_NAME`과 `PHOENIX_API_KEY`를 읽습니다.

        !!! warning

            Phoenix 인스턴스가 localhost에 있지 않다면 코드의 엔드포인트를 변경하세요. 인증이 켜져 있다면 `PHOENIX_API_KEY`를 **Settings** 페이지의 API 키로 설정하세요.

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
        import io.opentelemetry.sdk.trace.export.SimpleSpanProcessor;
        import io.opentelemetry.exporter.logging.LoggingSpanExporter;
        import java.time.Duration;
        import java.util.Map;
        import java.util.concurrent.TimeUnit;

        private static SdkTracerProvider tracerProvider;

        private static void initializeOpenTelemetry() {
                // Create resource with service name
                Resource resource = Resource.getDefault()
                        .merge(Resource.create(Attributes.of(
                                AttributeKey.stringKey("service.name"), "spring-ai",
                                AttributeKey.stringKey("openinference.project.name"),
                                System.getenv().getOrDefault("PHOENIX_PROJECT_NAME", "spring-ai-project"),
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

    3. **앱 실행**

        `SpringAIInstrumentor`를 관측 핸들러로 등록하고 레지스트리를 채팅 모델에 제공하세요. 그러면 각 모델 호출이 스팬을 만듭니다. 코드는 환경에서 `OPENAI_API_KEY`를 읽고, 종료하기 전에 트레이서 제공자를 플러시하고 종료합니다.

        ```java
        import com.arize.instrumentation.springAI.SpringAIInstrumentor;
        import com.arize.instrumentation.OITracer;
        import com.arize.instrumentation.TraceConfig;
        import io.micrometer.observation.ObservationRegistry;
        import org.springframework.ai.openai.api.OpenAiApi;
        import org.springframework.ai.openai.OpenAiChatOptions;
        import org.springframework.ai.chat.model.ChatResponse;
        import org.springframework.ai.chat.prompt.Prompt;
        import org.springframework.ai.openai.OpenAiChatModel;

        initializeOpenTelemetry();

        // 2. Create OITracer + instrumentor
        OITracer tracer = new OITracer(tracerProvider.get("com.example.springai"), TraceConfig.getDefault());
        ObservationRegistry registry = ObservationRegistry.create();
        registry.observationConfig().observationHandler(new SpringAIInstrumentor(tracer));

        // 3. Build Spring AI model
        String apiKey = System.getenv("OPENAI_API_KEY");
        OpenAiApi openAiApi = OpenAiApi.builder().apiKey(apiKey).build();
        OpenAiChatOptions options = OpenAiChatOptions.builder().model("gpt-4o-mini").build();

        OpenAiChatModel model = OpenAiChatModel.builder()
            .openAiApi(openAiApi)
            .defaultOptions(options)
            .observationRegistry(registry)
            .build();

        // 4. Use it — traces are automatically created
        ChatResponse response = model.call(new Prompt("What is the capital of France?"));
        System.out.println("Response: " + response.getResult().getOutput().getText());
        tracerProvider.forceFlush().join(10, TimeUnit.SECONDS);
        tracerProvider.shutdown().join(10, TimeUnit.SECONDS);
        ```

        전체 프로그램은 OpenInference 저장소의 [Spring AI 예제](https://github.com/Arize-ai/openinference/blob/main/java/examples/spring-ai-example/src/main/java/com/arize/openinference/examples/SpringAI.java)를 참고하세요.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 모델 호출은 모델 이름, 입력 및 출력 메시지, 토큰 사용량이 있는 LLM 스팬입니다. 트레이스를 사용하여 지연 시간과 오류를 추적하고, 토큰 사용량과 비용을 확인하고, 병목 지점을 찾고, 모델 출력에 대한 평가를 실행하세요.

## 관련 문서

- **[LangChain4j](langchain4j.md)**

- **[Java용 Google ADK](google-adk.md)**
