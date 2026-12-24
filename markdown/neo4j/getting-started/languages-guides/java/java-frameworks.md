<!-- 원문: https://neo4j.com/docs/getting-started/languages-guides/java/java-frameworks/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Helidon, Micronaut {#java-frameworks}

Helidon이나 Micronaut를 사용하며 미리 구성된 Java 드라이버 인스턴스를 활용하려는 Java 개발자를 위한 페이지입니다. 이 페이지에서는 다른 Java 프레임워크에서 드라이버가 현재 어떻게 지원되는지 개괄합니다. 자세한 내용은 링크된 문서를 참고하세요.

## 드라이버 통합 {#qhm-summary}

두 통합의 목표는 관리되는 Neo4j 드라이버 인스턴스를 얻을 수 있도록 지원하는 것입니다. [Spring Framework](https://www.neo4j.com/developer/spring-data-neo4j/#adding-config)에서와 마찬가지로 *application.properties* 파일(또는 yaml)에 드라이버 프로퍼티를 제공하여 애플리케이션을 구성할 수 있습니다. 결과적으로 다음과 같이 사용할 수 있는 주입 가능한 드라이버 인스턴스를 얻게 됩니다.

```java
@Inject
Driver driver;
```

이는 비즈니스 작업 코드 베이스에서 사용합니다.

이 통합은 관리되는 드라이버 빈을 만드는 것 외에도 드라이버와 Neo4j 인스턴스 연결에 대한 상태 메트릭을 노출합니다.

## Helidon {#helion-integration}

Helidon 기반 애플리케이션에서는 Maven *pom.xml*에 Neo4j Java 드라이버 종속성을 선언해야 합니다.

```xml
<dependency>
    <groupId>io.helidon.integrations.neo4j</groupId>
    <artifactId>helidon-integrations-neo4j</artifactId>
    <version>${helidon.version}</version>
</dependency>
```

필수 연결 매개변수를 제공하면 관리되는 Java 드라이버 인스턴스를 얻게 됩니다.

**Helidon application.properties**

```properties
neo4j.uri = bolt://localhost:7687
neo4j.authentication.username = neo4j
neo4j.authentication.password = secret
# Enable metrics
neo4j.pool.metricsEnabled = true
```

상태 및 메트릭 시스템을 사용하려면 Helidon 프레임워크가 제공하는 해당 종속성도 선언해야 합니다.

```xml
<dependency>
        <groupId>io.helidon.integrations.neo4j</groupId>
        <artifactId>helidon-integrations-neo4j-health</artifactId>
        <version>${helidon.version}</version>
    </dependency>
    <dependency>
        <groupId>io.helidon.integrations.neo4j</groupId>
        <artifactId>helidon-integrations-neo4j-metrics</artifactId>
        <version>${helidon.version}</version>
</dependency>
```

이제 구성을 종합할 수 있습니다.

**메트릭과 상태가 포함된 구성**

```java
Neo4JSupport neo4j = Neo4JSupport.builder()
        .config(config)
        .helper(Neo4JMetricsSupport.create())
        .helper(Neo4JHealthSupport.create())
        .build();

Routing.builder()
        .register(health)
        .register(metrics)
        .register(movieService)
        .build();
```

그리고 관리되는 드라이버 빈을 가져옵니다.

## Micronaut {#micronaut-integration}

Micronaut에서 Neo4j 드라이버 지원을 활성화하려면 *micronaut-neo4j-bolt* 종속성을 선언해야 합니다.

```xml
<dependency>
    <groupId>io.micronaut.neo4j</groupId>
    <artifactId>micronaut-neo4j-bolt</artifactId>
</dependency>
```

필요한 연결 매개변수를 *application.properties*에 추가합니다.

**Micronaut application.properties**

```properties
neo4j.uri = bolt://localhost:7687
neo4j.username = neo4j
neo4j.password = secret
```

이 모듈은 내장 */health* 엔드포인트에 자체 정보를 자동으로 추가합니다.

## 자료 {#qhm-resources}

|  |  |
| --- | --- |
| Helidon 문서 | [참조](https://helidon.io/docs/v2/), [Helidon Neo4j](https://blogs.oracle.com/javamagazine/fast-flexible-data-access-in-java-using-the-helidon-microservices-platform#anchor_7) |
| Micronaut 문서 | [Neo4j 통합](https://micronaut-projects.github.io/micronaut-neo4j/latest/guide/), [가이드](https://docs.micronaut.io/latest/guide/) |
| 예 | [Helidon, Micronaut 및 더 많은 예제](https://github.com/michael-simons/neo4j-from-the-jvm-ecosystem) |
