<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/arconia | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Arconia

Arconia의 OpenInference 시맨틱 컨벤션으로 Spring Boot 앱의 Spring AI 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Java | Spring AI 모델 및 도구 스팬 | [Arconia OpenInference 시맨틱 컨벤션](https://docs.arconia.io/arconia/latest/observability/semantic-conventions/openinference/) |

[Arconia](https://docs.arconia.io/)는 기존 Spring Boot 애플리케이션에 추가하여 개발자 경험을 개선하고, 상용구 코드를 줄이고, 클라우드 네이티브 패턴을 도입하는 오픈 소스 프레임워크입니다. Spring AI는 자체 모델, 도구, 워크플로를 계측합니다. Arconia는 그 텔레메트리를 OpenInference 시맨틱 컨벤션에 따라 내보내므로 Phoenix가 이를 LLM 트레이스로 보여 줍니다.

=== "Java"

    1. **설치**

        Java 21 이상이 필요합니다. Arconia Phoenix Dev Service를 사용하려면 Docker나 Podman도 필요합니다.

        의존성을 추가하세요. Arconia BOM(`io.arconia:arconia-bom`)과 Spring AI BOM(`org.springframework.ai:spring-ai-bom`)이 버전을 관리합니다.

        === "build.gradle"

            ```groovy
            dependencies {
                implementation 'io.arconia:arconia-openinference-ai-semantic-conventions'
                implementation 'io.arconia:arconia-opentelemetry-spring-boot-starter'

                implementation 'org.springframework.boot:spring-boot-starter-webmvc'
                implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'

                testAndDevelopmentOnly 'io.arconia:arconia-dev-services-phoenix'
            }
            ```

        === "pom.xml"

            ```xml
            <dependencies>
              <dependency>
                  <groupId>io.arconia</groupId>
                  <artifactId>arconia-openinference-ai-semantic-conventions</artifactId>
              </dependency>
              <dependency>
                  <groupId>io.arconia</groupId>
                  <artifactId>arconia-opentelemetry-spring-boot-starter</artifactId>
              </dependency>
              <dependency>
                  <groupId>org.springframework.ai</groupId>
                  <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
              </dependency>
              <dependency>
                  <groupId>org.springframework.boot</groupId>
                  <artifactId>spring-boot-starter-webmvc</artifactId>
              </dependency>
              <dependency>
                <groupId>io.arconia</groupId>
                <artifactId>arconia-dev-services-phoenix</artifactId>
                <scope>runtime</scope>
                <optional>true</optional>
              </dependency>
            </dependencies>
            ```

    2. **Phoenix에 연결**

        Arconia Phoenix Dev Service를 추가했다면 애플리케이션이 시작될 때 Phoenix 인스턴스를 시작하고 연결합니다. 코드나 구성이 필요하지 않습니다. 애플리케이션 로그에 Phoenix UI의 URL이 표시됩니다.

        ```text
        ...Phoenix UI: http://localhost:<port>
        ```

        기본적으로 Arconia는 HTTP/Protobuf 형식의 OTLP로 트레이스를 내보냅니다. Dev Service에 대한 자세한 내용은 [Phoenix Dev Service](https://docs.arconia.io/arconia/latest/dev-services/phoenix/)를 참고하세요.

        Dev Service를 사용하지 않는다면 직접 [Phoenix를 시작하고](../../get-started.md#run-phoenix) 실행 상태로 두세요.

        !!! warning

            Phoenix Dev Service를 사용하지 않는다면 Arconia가 Phoenix 인스턴스를 가리키게 하세요. 기본 OTLP HTTP/Protobuf 대상은 `http://localhost:4318`이며, 이는 Phoenix가 수신 대기하는 곳이 *아닙니다*.

        OTLP 엔드포인트를 Phoenix로 설정하세요(예: 로컬 Phoenix라면 `http://localhost:6006`). Phoenix에 인증이 켜져 있다면 `Authorization` 헤더로 API 키를 보내세요. Phoenix는 `openinference.project.name` 리소스 어트리뷰트가 지정하는 프로젝트에, 없으면 `default` 프로젝트에 트레이스를 넣습니다.

        ```yaml title="application.yml"
        arconia:
          otel:
            exporter:
              otlp:
                endpoint: ${PHOENIX_COLLECTOR_ENDPOINT}
                headers:
                  Authorization: Bearer ${PHOENIX_API_KEY}
            resource:
              attributes:
                openinference.project.name: arconia-app
        ```

        `application.properties`에서 키는 `arconia.otel.exporter.otlp.endpoint`, `arconia.otel.exporter.otlp.headers[Authorization]`, `arconia.otel.resource.attributes.openinference.project.name`입니다. 표준 OpenTelemetry 환경 변수를 사용할 수도 있습니다.

        ```bash
        export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:6006"
        export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer <your-phoenix-api-key>"
        export OTEL_RESOURCE_ATTRIBUTES="openinference.project.name=arconia-app"
        ```

    3. **앱 실행**

        Arconia는 Spring Boot와 Spring AI에 연결됩니다. 코드는 변경하지 않습니다. 앱이 모델을 호출할 때마다 Spring AI가 스팬을 만들고 Arconia가 이를 Phoenix로 보냅니다. 모델 제공자의 API 키를 설정하세요(예: Mistral AI라면 `spring.ai.mistralai.api-key`).

        ```java title="ArconiaTracingApplication.java"
        package io.arconia.demo;

        import org.slf4j.Logger;
        import org.slf4j.LoggerFactory;
        import org.springframework.ai.chat.client.ChatClient;
        import org.springframework.boot.SpringApplication;
        import org.springframework.boot.autoconfigure.SpringBootApplication;
        import org.springframework.web.bind.annotation.GetMapping;
        import org.springframework.web.bind.annotation.RestController;

        @SpringBootApplication
        public class ArconiaTracingApplication {
            public static void main(String[] args) {
                SpringApplication.run(ArconiaTracingApplication.class, args);
            }
        }

        @RestController
        class ChatController {

            private static final Logger logger = LoggerFactory.getLogger(ChatController.class);
            private final ChatClient chatClient;

            ChatController(ChatClient.Builder chatClientBuilder) {
                this.chatClient = chatClientBuilder.clone().build();
            }

            @GetMapping("/chat")
            String chat(String question) {
                logger.info("Received question: {}", question);
                return chatClient
                        .prompt(question)
                        .call()
                        .content();
            }
        }
        ```

        전체 앱은 [Arconia 예제](https://github.com/arconia-io/arconia-examples/tree/main/arconia-opentelemetry/spring-ai-phoenix)에 있습니다.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. `/chat`에 대한 각 요청은 트레이스 하나이며, 채팅 클라이언트 호출과 모델 호출에 대한 스팬이 있습니다. 트레이스를 사용하여 지연 시간과 오류를 모니터링하고, 토큰 수와 비용을 확인하고, 느린 단계를 찾고, 모델 출력에 대한 평가를 실행하세요.

## 관련 문서

- **[Spring AI](springai.md)**

- **[LangChain4j](langchain4j.md)**
