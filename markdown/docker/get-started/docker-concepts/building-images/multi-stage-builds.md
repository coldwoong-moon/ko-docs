<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/building-images/multi-stage-builds.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 다단계 빌드

<iframe src="https://www.youtube.com/embed/vR185cjwxZ8"></iframe>

## 설명

전통적인 빌드에서는 의존성 내려받기, 코드 컴파일, 애플리케이션 패키징 같은 모든 빌드 지시어가 하나의 빌드 컨테이너에서 순서대로 실행됩니다. 이 모든 레이어가 최종 이미지에 남습니다. 이 방식도 동작하지만 불필요한 무게를 지닌 큰 이미지가 만들어지고 보안 위험이 커집니다. 이때 다단계 빌드가 필요합니다.

다단계 빌드는 각기 특정한 목적을 가진 여러 단계를 Dockerfile에 도입합니다. 빌드의 서로 다른 부분을 서로 다른 여러 환경에서 동시에 실행하는 기능이라고 생각하면 됩니다. 빌드 환경을 최종 런타임 환경에서 분리하면 이미지 크기와 공격 표면을 크게 줄일 수 있습니다. 빌드 의존성이 큰 애플리케이션에 특히 유익합니다.

다단계 빌드는 모든 유형의 애플리케이션에 권장됩니다.

- JavaScript, Ruby, Python 같은 인터프리터 언어에서는 한 단계에서 코드를 빌드하고 축소한 다음, 프로덕션에 쓸 파일을 더 작은 런타임 이미지로 복사할 수 있습니다. 그러면 이미지가 배포에 최적화됩니다.
- C, Go, Rust 같은 컴파일 언어에서는 한 단계에서 컴파일하고 컴파일된 바이너리를 최종 런타임 이미지로 복사할 수 있습니다. 최종 이미지에 컴파일러 전체를 담을 필요가 없습니다.

의사 코드로 작성한 단순화된 다단계 빌드 구조의 예는 다음과 같습니다. 여러 개의 `FROM` 문과 새로운 `AS <stage-name>`에 주목하세요. 또한 두 번째 단계의 `COPY` 문은 이전 단계에서(`--from`) 복사합니다.

```dockerfile
# Stage 1: Build Environment
FROM builder-image AS build-stage 
# Install build tools (e.g., Maven, Gradle)
# Copy source code
# Build commands (e.g., compile, package)

# Stage 2: Runtime environment
FROM runtime-image AS final-stage  
#  Copy application artifacts from the build stage (e.g., JAR file)
COPY --from=build-stage /path/in/build/stage /path/to/place/in/final/stage
# Define runtime configuration (e.g., CMD, ENTRYPOINT) 
```

이 Dockerfile은 두 단계를 사용합니다.

- 빌드 단계는 애플리케이션을 컴파일하는 데 필요한 빌드 도구가 든 베이스 이미지를 사용합니다. 빌드 도구를 설치하고, 소스 코드를 복사하고, 빌드 명령을 실행하는 명령이 포함됩니다.
- 최종 단계는 애플리케이션을 실행하기에 적합한 더 작은 베이스 이미지를 사용합니다. 빌드 단계에서 컴파일된 아티팩트(예: JAR 파일)를 복사합니다. 마지막으로 애플리케이션을 시작하기 위한 런타임 구성을 (`CMD`나 `ENTRYPOINT`를 사용해) 정의합니다.

## 실습해 보기

이 실습 가이드에서는 다단계 빌드의 강력함을 활용해 샘플 Java 애플리케이션을 위한 군더더기 없고 효율적인 Docker 이미지를 만듭니다. Maven으로 빌드한 간단한 “Hello World” Spring Boot 기반 애플리케이션을 예제로 사용합니다.

1. Docker Desktop을 [내려받아 설치](https://www.docker.com/products/docker-desktop/)합니다.

2. 이 [미리 초기화된 프로젝트](https://start.spring.io/#!type=maven-project&language=java&platformVersion=4.0.1&packaging=jar&configurationFileFormat=properties&jvmVersion=21&groupId=com.example&artifactId=spring-boot-docker&name=spring-boot-docker&description=Demo%20project%20for%20Spring%20Boot&packageName=com.example.spring-boot-docker&dependencies=web)를 열어 ZIP 파일을 생성합니다. 다음과 같은 모습입니다.

    ![Java 21, Spring Web, Spring Boot 3.4.0을 선택한 Spring Initializr 도구 스크린샷](../../../../../docker/get-started/docker-concepts/building-images/images/multi-stage-builds-spring-initializer.webp)

    [Spring Initializr](https://start.spring.io/)는 Spring 프로젝트용 빠른 시작 생성기입니다. JVM 기반 프로젝트를 생성하는 확장 가능한 API를 제공하며, Java, Kotlin, Groovy용 기본 언어 생성이나 Maven 같은 여러 공통 개념의 구현을 포함합니다.

    **Generate**를 선택해 이 프로젝트의 zip 파일을 만들고 내려받습니다.

    이 데모에서는 메타데이터로 Maven 빌드 자동화와 Java, Spring Web 의존성, Java 21을 조합했습니다.

3. 프로젝트 디렉터리로 이동합니다. 파일의 압축을 풀면 다음과 같은 프로젝트 디렉터리 구조가 보입니다.

    ```plaintext
    spring-boot-docker
    ├── HELP.md
    ├── mvnw
    ├── mvnw.cmd
    ├── pom.xml
    └── src
        ├── main
        │   ├── java
        │   │   └── com
        │   │       └── example
        │   │           └── spring_boot_docker
        │   │               └── SpringBootDockerApplication.java
        │   └── resources
        │       ├── application.properties
        │       ├── static
        │       └── templates
        └── test
            └── java
                └── com
                    └── example
                        └── spring_boot_docker
                            └── SpringBootDockerApplicationTests.java

    15 directories, 7 files
    ```

    `src/main/java` 디렉터리에는 프로젝트의 소스 코드가, `src/test/java` 디렉터리에는 테스트 소스가 들어 있으며, `pom.xml` 파일은 프로젝트의 프로젝트 객체 모델(Project Object Model, POM)입니다.

    `pom.xml` 파일은 Maven 프로젝트 구성의 핵심입니다. 사용자 지정 프로젝트를 빌드하는 데 필요한 정보 대부분을 담은 단일 구성 파일입니다. POM은 방대하며 버거워 보일 수 있습니다. 다행히 아직은 모든 세부 사항을 이해하지 않아도 효과적으로 사용할 수 있습니다.

4. "Hello World!"를 표시하는 RESTful 웹 서비스를 만듭니다.

    `src/main/java/com/example/spring_boot_docker/` 디렉터리 아래의 `SpringBootDockerApplication.java` 파일을 다음 내용으로 수정합니다.

    ```java
    package com.example.spring_boot_docker;

    import org.springframework.boot.SpringApplication;
    import org.springframework.boot.autoconfigure.SpringBootApplication;
    import org.springframework.web.bind.annotation.RequestMapping;
    import org.springframework.web.bind.annotation.RestController;


    @RestController
    @SpringBootApplication
    public class SpringBootDockerApplication {

        @RequestMapping("/")
            public String home() {
            return "Hello World";
        }

        public static void main(String[] args) {
            SpringApplication.run(SpringBootDockerApplication.class, args);
        }

    }
    ```

    `SpringbootDockerApplication.java` 파일은 `com.example.spring_boot_docker` 패키지를 선언하고 필요한 Spring 프레임워크를 임포트하면서 시작합니다. 이 Java 파일은 사용자가 홈페이지를 방문하면 "Hello World"로 응답하는 간단한 Spring Boot 웹 애플리케이션을 만듭니다.

### Dockerfile 만들기

이제 프로젝트가 있으니 `Dockerfile`을 만들 준비가 되었습니다.

1. 다른 모든 폴더와 파일(src, pom.xml 등)이 있는 폴더에 `Dockerfile`이라는 파일을 만듭니다.

2. `Dockerfile`에 다음 줄을 추가해 베이스 이미지를 정의합니다.

    ```dockerfile
    FROM eclipse-temurin:21.0.8_9-jdk-jammy
    ```

3. 이제 `WORKDIR` 지시어로 작업 디렉터리를 정의합니다. 이후의 명령을 실행할 위치와 컨테이너 이미지 안에서 파일을 복사할 디렉터리를 지정합니다.

    ```dockerfile
    WORKDIR /app
    ```

4. Maven 래퍼 스크립트와 프로젝트의 `pom.xml` 파일을 모두 Docker 컨테이너 안의 현재 작업 디렉터리 `/app`으로 복사합니다.

    ```dockerfile
    COPY .mvn/ .mvn
    COPY mvnw pom.xml ./
    ```

5. 컨테이너 안에서 명령을 실행합니다. Maven 래퍼(`./mvnw`)를 사용해 최종 JAR 파일을 빌드하지 않고 프로젝트의 모든 의존성을 내려받는 `./mvnw dependency:go-offline` 명령을 실행합니다(빌드를 빠르게 하는 데 유용합니다).

    ```dockerfile
    RUN ./mvnw dependency:go-offline
    ```

6. 호스트 머신의 프로젝트에 있는 `src` 디렉터리를 컨테이너 안의 `/app` 디렉터리로 복사합니다.

    ```dockerfile
    COPY src ./src
    ```

7. 컨테이너가 시작될 때 실행할 기본 명령을 설정합니다. 이 명령은 컨테이너가 `spring-boot:run` 골로 Maven 래퍼(`./mvnw`)를 실행하게 하며, 그러면 Spring Boot 애플리케이션이 빌드되고 실행됩니다.

    ```dockerfile
    CMD ["./mvnw", "spring-boot:run"]
    ```

    그러면 다음과 같은 Dockerfile이 완성됩니다.

    ```dockerfile
    FROM eclipse-temurin:21.0.8_9-jdk-jammy
    WORKDIR /app
    COPY .mvn/ .mvn
    COPY mvnw pom.xml ./
    RUN ./mvnw dependency:go-offline
    COPY src ./src
    CMD ["./mvnw", "spring-boot:run"]
    ```

### 컨테이너 이미지 빌드하기

1. 다음 명령을 실행해 Docker 이미지를 빌드합니다.

    ```console
    $ docker build -t spring-helloworld .
    ```

2. `docker images` 명령으로 Docker 이미지의 크기를 확인합니다.

    ```console
    $ docker images
    ```

    그러면 다음과 같은 출력이 표시됩니다.

    ```console
    REPOSITORY          TAG       IMAGE ID       CREATED          SIZE
    spring-helloworld   latest    ff708d5ee194   3 minutes ago    880MB
    ```

    이 출력은 이미지 크기가 880MB임을 보여 줍니다. 전체 JDK, Maven 도구 체인 등이 들어 있습니다. 프로덕션에서는 이런 것이 최종 이미지에 필요하지 않습니다.

### Spring Boot 애플리케이션 실행하기

1. 이미지를 빌드했으니 이제 컨테이너를 실행할 차례입니다.

    ```console
    $ docker run -p 8080:8080 spring-helloworld
    ```

    그러면 컨테이너 로그에 다음과 비슷한 출력이 표시됩니다.

    ```plaintext
    [INFO] --- spring-boot:3.3.4:run (default-cli) @ spring-boot-docker ---
    [INFO] Attaching agents: []

         .   ____          _            __ _ _
        /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
       ( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
        \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
         '  |____| .__|_| |_|_| |_\__, | / / / /
        =========|_|==============|___/=/_/_/_/

        :: Spring Boot ::                (v3.3.4)

    2024-09-29T23:54:07.157Z  INFO 159 --- [spring-boot-docker] [           main]
    c.e.s.SpringBootDockerApplication        : Starting SpringBootDockerApplication using Java
    21.0.2 with PID 159 (/app/target/classes started by root in /app)
     ….
    ```

2. 웹 브라우저에서 [http://localhost:8080](http://localhost:8080)으로 접속하거나 다음 curl 명령으로 “Hello World” 페이지에 접근합니다.

    ```console
    $ curl localhost:8080
    Hello World
    ```

### 다단계 빌드 사용하기

1. 다음 Dockerfile을 살펴보세요.

    ```dockerfile
    FROM eclipse-temurin:21.0.8_9-jdk-jammy AS builder
    WORKDIR /opt/app
    COPY .mvn/ .mvn
    COPY mvnw pom.xml ./
    RUN ./mvnw dependency:go-offline
    COPY ./src ./src
    RUN ./mvnw clean install

    FROM eclipse-temurin:21.0.8_9-jre-jammy AS final
    WORKDIR /opt/app
    EXPOSE 8080
    COPY --from=builder /opt/app/target/*.jar /opt/app/*.jar
    ENTRYPOINT ["java", "-jar", "/opt/app/*.jar"]
    ```

    이 Dockerfile은 두 단계로 나뉘어 있습니다.

    - 첫 번째 단계는 이전 Dockerfile과 같으며, 애플리케이션을 빌드하기 위한 Java Development Kit(JDK) 환경을 제공합니다. 이 단계에는 builder라는 이름이 붙습니다.

    - 두 번째 단계는 `final`이라는 새 단계입니다. 애플리케이션을 실행하는 데 필요한 Java Runtime Environment(JRE)만 담은 더 작은 `eclipse-temurin:21.0.8_9-jre-jammy` 이미지를 사용합니다. 이 이미지는 컴파일된 애플리케이션(JAR 파일)을 실행하기에 충분한 Java Runtime Environment(JRE)를 제공합니다.

    > 프로덕션에서는 jlink를 사용해 JRE와 비슷한 사용자 지정 런타임을 만드는 것을 강력히 권장합니다. 모든 버전의 Eclipse Temurin에서 JRE 이미지를 사용할 수 있지만, `jlink`를 사용하면 애플리케이션에 필요한 Java 모듈만 담은 최소 런타임을 만들 수 있습니다. 그러면 최종 이미지의 크기를 크게 줄이고 보안을 높일 수 있습니다. 자세한 내용은 [이 페이지를 참고](https://hub.docker.com/_/eclipse-temurin)하세요.

    다단계 빌드를 사용하면 Docker 빌드가 컴파일, 패키징, 단위 테스트에는 하나의 베이스 이미지를, 애플리케이션 런타임에는 별도의 이미지를 사용합니다. 그 결과 최종 이미지에는 개발 도구나 디버깅 도구가 들어 있지 않으므로 크기가 더 작아집니다. 빌드 환경을 최종 런타임 환경에서 분리하면 이미지 크기를 크게 줄이고 최종 이미지의 보안을 높일 수 있습니다.

2. 이제 이미지를 다시 빌드하고 바로 사용할 수 있는 프로덕션 빌드를 실행합니다.

    ```console
    $ docker build -t spring-helloworld-builder .
    ```

    이 명령은 현재 디렉터리에 있는 `Dockerfile` 파일의 마지막 단계를 사용해 `spring-helloworld-builder`라는 Docker 이미지를 빌드합니다.

    !!! note "Note"

        다단계 Dockerfile에서 마지막 단계(final)는 빌드의 기본 대상입니다. 즉 `docker build` 명령에서 `--target` 플래그로 대상 단계를 명시적으로 지정하지 않으면 Docker가 기본적으로 마지막 단계를 자동으로 빌드합니다. JDK 환경이 있는 builder 단계만 빌드하려면 `docker build -t spring-helloworld-builder --target builder .`를 사용할 수 있습니다.

3. `docker images` 명령으로 이미지 크기 차이를 살펴봅니다.

    ```console
    $ docker images
    ```

    다음과 비슷한 출력이 표시됩니다.

    ```console
    spring-helloworld-builder latest    c5c76cb815c0   24 minutes ago      428MB
    spring-helloworld         latest    ff708d5ee194   About an hour ago   880MB
    ```

    최종 이미지는 원래 빌드 크기인 880MB에 비해 428MB에 불과합니다.

    각 단계를 최적화하고 필요한 것만 포함해, 같은 기능을 유지하면서 전체 이미지 크기를 크게 줄일 수 있었습니다. 그러면 성능이 향상될 뿐만 아니라 Docker 이미지가 더 가볍고, 더 안전하고, 관리하기 쉬워집니다.

## 추가 자료

* [다단계 빌드](../../../build/building/multi-stage.md)
* [Dockerfile 모범 사례](../../../build/building/best-practices.md)
* [베이스 이미지](../../../build/building/base-images.md)
* [Spring Boot Docker](https://spring.io/guides/topicals/spring-boot-docker)
