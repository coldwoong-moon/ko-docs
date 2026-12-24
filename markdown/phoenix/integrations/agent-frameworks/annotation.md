<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/annotation | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Java 어노테이션

직접 만든 Java 에이전트나 파이프라인을 추적합니다. 메서드에 @Agent, @Chain, @LLM, @Tool, @Span 어노테이션을 붙이면 각 호출이 OpenInference 스팬이 됩니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Java | 에이전트, 체인, LLM, 도구 스팬과 `@Span`을 통한 그 밖의 모든 종류 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/java/instrumentation/openinference-instrumentation-annotation) |

=== "Java"

    1. **설치**

        [`openinference-instrumentation-annotation`](https://central.sonatype.com/artifact/com.arize/openinference-instrumentation-annotation)은 프레임워크 전용 계측기 없이 모든 Java 애플리케이션에 OpenInference 의미 체계를 추가합니다. ByteBuddy 에이전트는 어노테이션이 붙은 각 메서드의 클래스가 로드될 때 그 메서드를 가로채어 호출을 OpenTelemetry 스팬으로 기록합니다.

        Java 17 이상과 Gradle이 필요합니다. 예제는 OpenAI를 호출하므로 [OpenAI Platform](https://platform.openai.com/api-keys)의 `OPENAI_API_KEY`도 필요합니다.

        !!! note

            `-parameters` 컴파일러 플래그가 필요합니다. 이 플래그는 어노테이션 에이전트가 매개변수 이름을 스팬 어트리뷰트로 기록할 수 있도록 클래스 파일에 이름을 유지합니다. 이 플래그가 없으면 매개변수가 `arg0`, `arg1` 등으로 나타납니다.

        `build.gradle`에 의존성을 추가하세요.

        ```groovy title="build.gradle"
        plugins {
            id 'application'
        }

        repositories {
            mavenCentral()
        }

        dependencies {
            // OpenInference annotation instrumentor + semantic conventions
            implementation 'com.arize:openinference-instrumentation-annotation:0.1.2'
            implementation 'com.arize:openinference-semantic-conventions:0.1.12'

            // OpenTelemetry SDK + OTLP exporter
            implementation 'io.opentelemetry:opentelemetry-sdk:1.50.0'
            implementation 'io.opentelemetry:opentelemetry-exporter-otlp:1.50.0'
        }

        // Required: emits parameter names into the class file so the
        // annotation agent can attach them as span attributes. Without this,
        // parameters appear as `arg0`, `arg1`, ... in your spans.
        compileJava {
            options.compilerArgs += '-parameters'
        }

        application {
            mainClass = 'example.Main'
        }
        ```

    2. **Phoenix에 연결**

        Phoenix 엔드포인트, 프로젝트 이름, OpenAI 키를 설정하세요. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`도 설정하세요.

        ```bash
        export PHOENIX_COLLECTOR_ENDPOINT="http://localhost:6006"
        export PHOENIX_PROJECT_NAME="annotation-tracing-example"
        export OPENAI_API_KEY="<your-openai-api-key>"

        # Only if your Phoenix instance has authentication enabled
        # export PHOENIX_API_KEY="<your-phoenix-api-key>"
        ```

        계측기는 시작할 때 세 가지가 필요합니다.

        - JVM이 어노테이션이 붙은 클래스를 로드하기 **전에** 설치된 ByteBuddy 에이전트.
        - OpenTelemetry 트레이서를 감싸는 `OITracer`.
        - 가로챈 메서드가 스팬을 보낼 곳을 알 수 있도록 그 `OITracer`를 `OpenInferenceAgent`에 등록하는 것.

        익스포터는 OTLP HTTP로 스팬을 `<PHOENIX_COLLECTOR_ENDPOINT>/v1/traces`에 보냅니다. `openinference.project.name` 리소스 어트리뷰트가 Phoenix 프로젝트를 선택합니다.

        ```java title="src/main/java/example/Main.java"
        package example;

        import com.arize.instrumentation.OITracer;
        import com.arize.instrumentation.OpenInferenceAgent;
        import com.arize.instrumentation.annotation.OpenInferenceAgentInstaller;
        import io.opentelemetry.api.common.AttributeKey;
        import io.opentelemetry.api.common.Attributes;
        import io.opentelemetry.api.trace.propagation.W3CTraceContextPropagator;
        import io.opentelemetry.context.propagation.ContextPropagators;
        import io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporter;
        import io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporterBuilder;
        import io.opentelemetry.sdk.OpenTelemetrySdk;
        import io.opentelemetry.sdk.resources.Resource;
        import io.opentelemetry.sdk.trace.SdkTracerProvider;
        import io.opentelemetry.sdk.trace.export.BatchSpanProcessor;

        import java.time.Duration;
        import java.util.concurrent.TimeUnit;

        public class Main {

            public static void main(String[] args) throws Exception {
                // Install the ByteBuddy agent BEFORE the JVM loads any annotated
                // class. QAService is first referenced further down in main(), so
                // installing here (as the first statement) is in time.
                OpenInferenceAgentInstaller.install();

                String endpoint = System.getenv().getOrDefault(
                    "PHOENIX_COLLECTOR_ENDPOINT", "http://localhost:6006");
                String apiKey = System.getenv("PHOENIX_API_KEY");
                String project = System.getenv().getOrDefault(
                    "PHOENIX_PROJECT_NAME", "annotation-tracing-example");

                // The openinference.project.name resource attribute selects the
                // Phoenix project that receives the traces.
                Resource resource = Resource.getDefault().merge(Resource.create(
                    Attributes.of(
                        AttributeKey.stringKey("service.name"), "annotation",
                        AttributeKey.stringKey("openinference.project.name"),
                        project)));

                // OTLP HTTP exporter pointed at the Phoenix collector.
                OtlpHttpSpanExporterBuilder exporterBuilder = OtlpHttpSpanExporter.builder()
                    .setEndpoint(endpoint.replaceAll("/+$", "") + "/v1/traces");
                if (apiKey != null && !apiKey.isEmpty()) {
                    exporterBuilder.addHeader("Authorization", "Bearer " + apiKey);
                }
                OtlpHttpSpanExporter exporter = exporterBuilder.build();

                SdkTracerProvider tracerProvider = SdkTracerProvider.builder()
                    .addSpanProcessor(BatchSpanProcessor.builder(exporter)
                        .setScheduleDelay(Duration.ofSeconds(1))
                        .build())
                    .setResource(resource)
                    .build();

                OpenTelemetrySdk.builder()
                    .setTracerProvider(tracerProvider)
                    .setPropagators(ContextPropagators.create(
                        W3CTraceContextPropagator.getInstance()))
                    .buildAndRegisterGlobal();

                // The OITracer wraps the SDK tracer with OpenInference semantic
                // attribute handling. Register it on the global agent so every
                // annotated method routes its span through it.
                OITracer tracer = new OITracer(
                    tracerProvider.get("com.arize.annotation"));
                OpenInferenceAgent.register(tracer);

                System.out.println("Phoenix tracing initialized for Annotations.");

                // First reference to QAService: class loading happens here,
                // safely AFTER OpenInferenceAgentInstaller.install() above.
                QAService service = new QAService();
                String answer = service.answer(
                    "Why is the ocean salty? Answer in two sentences.");
                System.out.println(answer);

                // Flush and shut down before exit, or the JVM may exit before the
                // BatchSpanProcessor delivers its queue.
                tracerProvider.forceFlush().join(10, TimeUnit.SECONDS);
                tracerProvider.shutdown().join(10, TimeUnit.SECONDS);
                OpenInferenceAgent.unregister();
            }
        }
        ```

    3. **앱 실행**

        서비스의 각 메서드에 해당 단계의 스팬 종류로 어노테이션을 붙이세요. 에이전트는 클래스가 로드될 때 메서드를 가로채므로 트레이서를 호출할 필요가 없습니다.

        ```java title="src/main/java/example/QAService.java"
        package example;

        import com.arize.instrumentation.annotation.Agent;
        import com.arize.instrumentation.annotation.Chain;
        import com.arize.instrumentation.annotation.ExcludeFromSpan;
        import com.arize.instrumentation.annotation.LLM;
        import com.arize.instrumentation.annotation.Tool;

        import java.net.URI;
        import java.net.http.HttpClient;
        import java.net.http.HttpRequest;
        import java.net.http.HttpResponse;
        import java.time.Duration;
        import java.util.Map;
        import java.util.regex.Matcher;
        import java.util.regex.Pattern;

        public class QAService {

            private static final HttpClient HTTP = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();

            @Agent(name = "qa-agent")
            public String answer(String question) {
                String context = retrieve(question);
                Map<String, Object> weather = getWeather("San Francisco");
                return generate(question, context, weather);
            }

            @Chain(name = "retriever")
            public String retrieve(String query) {
                return "OpenInference is an open standard for AI tracing.";
            }

            @Tool(name = "weather",
                  description = "Gets current weather for a location")
            public Map<String, Object> getWeather(String location) {
                return Map.of("temp", 68, "condition", "foggy",
                              "location", location);
            }

            @LLM(name = "generator")
            public String generate(String question, String context,
                                   @ExcludeFromSpan Map<String, Object> weather) {
                // @ExcludeFromSpan keeps the weather parameter out of the
                // captured input so the LLM span doesn't pick up unrelated
                // metadata that the language model never sees.
                String prompt = "Use this context to answer the question.\n"
                              + "Context: " + context + "\n\n"
                              + "Question: " + question;
                return openAiChatCompletion(prompt);
            }

            // Plain HTTPS call to OpenAI — no SDK with its own observability
            // hooks, so the only spans Phoenix receives are the annotation-driven
            // ones from @Agent / @Chain / @Tool / @LLM above.
            private String openAiChatCompletion(String prompt) {
                try {
                    String body = "{\"model\":\"gpt-5.5\","
                        + "\"messages\":[{\"role\":\"user\",\"content\":\""
                        + jsonEscape(prompt) + "\"}]}";

                    HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create("https://api.openai.com/v1/chat/completions"))
                        .timeout(Duration.ofMinutes(3))
                        .header("Authorization",
                                "Bearer " + System.getenv("OPENAI_API_KEY"))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(body))
                        .build();

                    HttpResponse<String> resp = HTTP.send(req,
                        HttpResponse.BodyHandlers.ofString());
                    if (resp.statusCode() != 200) {
                        throw new RuntimeException("OpenAI HTTP "
                            + resp.statusCode() + ": " + resp.body());
                    }
                    return extractContent(resp.body());
                } catch (Exception e) {
                    throw new RuntimeException(e);
                }
            }

            // Minimal extractor — pulls "content":"..." out of the response
            // body. Replace with Jackson / Gson in production code.
            private static String extractContent(String json) {
                Matcher m = Pattern.compile(
                    "\"content\"\\s*:\\s*\"((?:\\\\.|[^\"\\\\])*)\"")
                    .matcher(json);
                if (!m.find()) {
                    throw new RuntimeException("no content in: " + json);
                }
                return m.group(1)
                    .replace("\\n", "\n")
                    .replace("\\\"", "\"")
                    .replace("\\\\", "\\");
            }

            private static String jsonEscape(String s) {
                return s.replace("\\", "\\\\")
                        .replace("\"", "\\\"")
                        .replace("\n", "\\n");
            }
        }
        ```

        앱을 빌드하고 실행하세요.

        ```bash
        gradle run
        ```

        출력은 다음과 같습니다.

        ```text
        Phoenix tracing initialized for Annotations.
        The ocean is salty because rivers dissolve mineral salts from rocks and soil and carry them to the sea, where they accumulate over millions of years. Water leaves the ocean through evaporation, but the salts remain.
        ```

    4. **트레이스 확인**

        Phoenix에서 `annotation-tracing-example` 프로젝트를 여세요. `service.answer(...)`에 대한 각 호출은 트레이스 하나입니다.

        ```text
        qa-agent (AGENT)
        ├── retriever (CHAIN)
        ├── weather (TOOL)
        └── generator (LLM)
        ```

        루트 `qa-agent` 스팬을 선택하면 각 단계의 입력과 출력을 볼 수 있습니다. 전체 프로젝트는 [어노테이션 예제](https://github.com/Arize-ai/openinference/tree/main/java/examples/annotation-example)를 참고하세요.

    ### 어노테이션

    | 어노테이션 | 스팬 종류 | 비고 |
    | :--------- | :-------- | :---- |
    | `@Chain`   | `CHAIN`   | 일반적인 중간 단계(검색, 변환 등) |
    | `@LLM`     | `LLM`     | 언어 모델 호출 |
    | `@Tool`    | `TOOL`    | 에이전트나 LLM이 호출한 함수. `description`을 받습니다 |
    | `@Agent`   | `AGENT`   | 최상위 오케스트레이션 메서드 |
    | `@Span`    | 모든 종류 | 일반 스팬. 명시적인 `kind`가 필요합니다(예: `RETRIEVER` 또는 `EMBEDDING`) |

    메서드의 매개변수는 `input.value`가 되고 반환값은 `output.value`가 됩니다. 입력에서 제외하려면 매개변수에 `@ExcludeFromSpan`을 붙이세요. 매개변수나 필드를 특정 OpenInference 시맨틱 컨벤션 어트리뷰트에 매핑하려면 `@SpanMapping`을 사용하세요. 전체 레퍼런스는 [계측기의 README](https://github.com/Arize-ai/openinference/tree/main/java/instrumentation/openinference-instrumentation-annotation)에 있습니다.

    ### 문제 해결

    - **`OpenInferenceAgentInstaller.install()`이 실행되었지만 스팬이 없음.** ByteBuddy 에이전트는 설치된 **후에** 로드되는 클래스만 다시 씁니다. `install()`을 `main`의 첫 번째 문으로 만들고, 그 줄보다 앞에서 어노테이션이 붙은 클래스를 참조하지 마세요.
    - **매개변수가 `arg0`, `arg1` 등으로 나타남.** 컴파일러가 매개변수 이름을 제거했습니다. 설치 단계에서처럼 `build.gradle`에 `compileJava { options.compilerArgs += '-parameters' }`를 추가하세요.
    - **JVM이 종료될 때 스팬이 손실됨.** `BatchSpanProcessor`는 스팬을 비동기로 내보냅니다. `main`이 반환하기 전에 `tracerProvider.forceFlush().join(...)`과 `tracerProvider.shutdown().join(...)`을 호출하세요.
    - **스레드 간에 스팬이 손실됨.** OpenTelemetry 컨텍스트는 `CompletableFuture`, `ExecutorService`, 리액티브 파이프라인으로 넘어가는 작업을 자동으로 따라가지 않습니다. `io.opentelemetry.context.Context.current().wrap(...)`으로 작업을 감싸세요.
    - **민감한 필드가 스팬에 나타남.** `OITracer`를 생성할 때 `TraceConfig`를 전달하세요: `new OITracer(provider.get("..."), TraceConfig.builder().hideInputs(true).hideOutputs(true).build())`.

## 관련 문서

- **[LangChain4j](langchain4j.md)**

- **[Spring AI](springai.md)**

- **[Google ADK (Java)](google-adk.md)**
