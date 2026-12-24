<!-- 원문: https://neo4j.com/docs/getting-started/languages-guides/java/quarkus/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Quarkus {#quarkus}

Quarkus를 사용하며 미리 구성된 Java 드라이버 인스턴스와 OGM 통합을 활용하려는 Java 개발자를 위한 페이지입니다. 자세한 내용은 링크된 문서를 참고하세요.

- [그래프 데이터베이스](https://neo4j.com/docs/getting-started/get-started-with-neo4j/graph-database/) 개념과 [프로퍼티 그래프 모델](https://neo4j.com/docs/getting-started/get-started-with-neo4j/graph-database/#property-graph)에 대한 이해
- [AuraDB Free 인스턴스 만들기](https://neo4j.com/cloud/aura/?ref=developer-guides) 및 [Cypher 쿼리 언어](https://neo4j.com/developer/cypher-query-language)에 대한 이해
- Quarkus에 대한 어느 정도의 지식/경험
- 이 라이브러리에는 JDK 17 이상, 최신 Maven 설치, 원하는 IDE를 사용하세요.
- Neo4j 데이터베이스를 로컬에서 실행하려면 Docker도 설치되어 있어야 합니다.

## 다루는 내용 {#quarkus-summary}

- 영화 예제 애플리케이션
- Quarkus Neo4j 드라이버 통합
- Neo4j OGM 통합
- 상태 확인 및 메트릭 지원

## 시작하기 {#getting-started}

이어지는 몇 개의 절에서 Neo4j를 사용하는 Quarkus 애플리케이션을 만드는 모든 단계를 살펴보겠습니다.

GitHub에서 영화 예제 프로젝트를 가져올 수 있습니다.

```bash
git clone https://github.com/sdaschner/movies-java-quarkus/
cd movies-java-quarkus/
```

### 로컬에서 빌드하고 실행하기 {#building-running}

Maven을 통해 프로젝트를 빌드할 수 있습니다.

```bash
mvn package
```

또한 Testcontainers를 통해 로컬 Neo4j 인스턴스를 시작하는 통합 테스트를 실행할 수 있습니다.

```bash
mvn test-compile failsafe:integration-test failsafe:verify
```

실행 가능한 JAR를 통해 Quarkus 애플리케이션을 실행합니다.

```bash
java -jar target/quarkus-app/quarkus-run.jar
```

그러면 Quarkus 애플리케이션이 시작되며, <http://localhost:8080/>에서 사용할 수 있습니다.

이제 사용해 보면서 영화 쿼리 예제를 살펴볼 수 있습니다.

### 데이터베이스를 로컬에서 실행하기 {#db-local}

기본적으로 이 예제는 <https://demo.neo4jlabs.com:7473>에 있는, 누구나 사용할 수 있는 데이터베이스로 실행됩니다.

예제 프로젝트와 함께 로컬 Neo4j 데이터베이스를 Docker 컨테이너로 실행할 수도 있습니다. 이렇게 하려면 `./run-graph-db.sh` 스크립트를 실행하고 *src/main/resources/application.properties*에 있는 Quarkus 애플리케이션 프로퍼티를 변경하세요.

```bash
# run in a separate shell, starts up a Docker container from neo4j:4.4.12
./run-graph-db.sh
```

**Quarkus application.properties**

```properties
quarkus.neo4j.uri=bolt://localhost:7687
quarkus.neo4j.authentication.username=neo4j
quarkus.neo4j.authentication.password=test
```

### Quarkus 개발 모드 {#quarkus-dev-mode}

개발 경험을 개선하고 코드를 빠르게 변경하기 위해, Neo4j 확장 및 Neo4j OGM 확장과 호환되는 Quarkus의 개발 모드를 사용할 수 있습니다.

```bash
mvn quarkus:dev
```

이 모드도 포트 8080으로 애플리케이션을 시작하지만, 소스 코드와의 연결을 유지하고 빠르게 다시 배포할 수 있게 합니다.

축하합니다! 이제 Neo4j를 사용하는 Quarkus 애플리케이션을 개발하는 데 필요한 모든 것을 갖추었습니다.

다음에서는 Quarkus 애플리케이션이 Neo4j 데이터베이스에 접근하는 방법과 OGM 매핑이 통합되는 방법을 설명합니다.

### 예제 이해하기 {#understanding-example}

이 Quarkus 애플리케이션은 [Neo4j-OGM Quarkus 확장](https://github.com/neo4j/neo4j-ogm-quarkus)을 사용합니다. [Object Graph Mapper](https://neo4j.com/developer/neo4j-ogm/)를 활용하려는 경우 이 확장을 사용하는 것을 권장합니다.

*pom.xml*에는 Neo4j Quarkus 확장 종속성과 OGM 종속성을 전이적으로 추가하는 다음 종속성이 포함되어 있습니다.

**Neo4j-OGM Quarkus 종속성**

```xml
<dependency>
  <groupId>org.neo4j</groupId>
  <artifactId>neo4j-ogm-quarkus</artifactId>
  <version>1.5.1</version>
</dependency>
```

이 종속성이 포함되면 Quarkus 애플리케이션은 Neo4j 드라이버를 구성하고 OGM 매핑 세션 팩토리를 주입 가능한 빈으로 설정합니다.

다음 클래스에서 OGM 세션 팩토리의 사용법을 파악할 수 있습니다.

```java
@ApplicationScoped
public class Searches {

    @Inject
    SessionFactory sessionFactory;

    public List<Movie> searchMoviesByTitle(String title) {
        Session session = sessionFactory.openSession();
        Iterable<Movie> iterable = session.query(Movie.class, "MATCH (movie:Movie) WHERE movie.title CONTAINS $title RETURN movie", Map.of("title", title));

        // [...]
    }
}
```

*Movie*와 같은 도메인 엔티티는 OGM 노드 엔티티 클래스로 선언됩니다.

```java
@NodeEntity
public class Movie {

    @Id
    public String title;
    public String tagline;
    public Integer released;
    public int votes;

    @Relationship(value = "DIRECTED", direction = INCOMING)
    @JsonbTypeSerializer(PersonNamesSerializer.class)
    public Set<Person> directors = new HashSet<>();

    @Relationship(value = "WROTE", direction = INCOMING)
    @JsonbTypeSerializer(PersonNamesSerializer.class)
    public Set<Person> writers = new HashSet<>();

    @Relationship(value = "PRODUCED", direction = INCOMING)
    @JsonbTypeSerializer(PersonNamesSerializer.class)
    public Set<Person> producers = new HashSet<>();

    @Relationship(value = "REVIEWED", direction = INCOMING)
    @JsonbTypeSerializer(ReviewsSerializer.class)
    public Set<Review> reviewers = new HashSet<>();

    @Relationship(value = "ACTED_IN", direction = INCOMING)
    @JsonbTypeSerializer(ActsSerializer.class)
    public Set<Act> actors = new HashSet<>();
}
```

더 자세한 설명은 [Object Graph Mapper 문서](https://neo4j.com/developer/neo4j-ogm/)를 살펴보세요. `@JsonbTypeSerializer` 애너테이션은 JAX-RS REST 엔드포인트에서 엔티티 객체가 JSON에 매핑되는 방식을 제어합니다.

`MovieResource`, `SearchResource`, `ActorsResource`, `GraphResource` JAX-RS 클래스의 코드를 따라가면서 개별 사용 사례를 이해할 수 있습니다.

`4.0`에서 추가된 또 다른 유용한 OGM 기능은 DTO 클래스와 Java 레코드의 매핑입니다. 이러한 타입은 임의의 쿼리 결과에서 매핑되며 해당 클래스에 애너테이션을 지정할 필요가 없습니다. 예제는 `Persons` 클래스와 `session.queryDto()` 메서드의 사용법을 참고하세요.

```java
@ApplicationScoped
public class Persons {

    @Inject
    SessionFactory sessionFactory;

    public List<ActorRecommendation> recommendCoActor(String name) {
        Session session = sessionFactory.openSession();
        return session.queryDto(" MATCH (actor:Person {name: $name}) [...] " +
			      " [...] " +
            " RETURN cocoActors.name AS actor, count(*) AS strength ORDER BY strength DESC",
            Map.of("name", name), ActorRecommendation.class);
    }
}
```

```java
public record ActorRecommendation(String actor, long strength) {

}
```

## Quarkus Neo4j 기능 {#quarkus-features}

다음에서는 Quarkus와 Neo4j에서 사용할 수 있는 통합 기능을 살펴봅니다.

### 드라이버 통합 {#driver-integration}

Quarkus Neo4j 통합의 목표는 관리되는 Neo4j 드라이버 인스턴스를 얻을 수 있도록 지원하는 것입니다. Quarkus 구성 메커니즘을 통해, 보통 *application.properties* 파일에서 드라이버 프로퍼티를 제공하여 애플리케이션을 구성할 수 있습니다. 결과적으로 다음과 같이 사용할 수 있는 주입 가능한 드라이버 인스턴스를 얻게 됩니다.

```java
@Inject
Driver driver;
```

이는 비즈니스 작업 코드 베이스에서 사용합니다.

!!! note "Note"

    영화 예제에서는 이 주입을 사용하지 않고 대신 OGM 세션 팩토리를 주입했다는 것을 알아차렸을 것입니다. 둘 다 작동하며, 어떤 방법을 선택할지는 사용 사례와 애플리케이션 설정에 따라 달라집니다.

이 통합은 관리되는 드라이버 빈을 만드는 것 외에도 드라이버와 Neo4j 인스턴스 연결에 대한 상태 메트릭을 노출합니다.

기존 Quarkus 애플리케이션에서는 프로젝트에 `quarkus-neo4j` 종속성을 추가해야 합니다.

```xml
<dependency>
    <groupId>io.quarkus</groupId>
    <artifactId>quarkus-neo4j</artifactId>
</dependency>
```

!!! note "Note"

    Neo4j-OGM 확장을 사용하는 경우 이 종속성은 전이적으로 포함되므로 명시적으로 선언하지 않아야 합니다.

필요에 따라 기본 연결 매개변수를 구성할 수 있습니다.

**Quarkus application.properties**

```properties
quarkus.neo4j.uri = bolt://localhost:7687
quarkus.neo4j.authentication.username = neo4j
quarkus.neo4j.authentication.password = secret
```

### 상태 확인 통합 {#health-check-integration}

상태 확인을 사용하려면 추가로 `quarkus-smallrye-health` 종속성이 필요합니다.

```xml
<dependency>
    <groupId>io.quarkus</groupId>
    <artifactId>quarkus-smallrye-health</artifactId>
</dependency>
```

### 메트릭 통합 {#metrics-integration}

메트릭을 지원하려면 (Quarkus가 권장하는) *MicroMeter* 종속성이나 (MicroProfile 명세가 꼭 필요한 경우에만) *SmallRye Metrics* 종속성을 선언해야 합니다.

**MicroMeter(Prometheus) 종속성**

```xml
<dependency>
    <groupId>io.quarkus</groupId>
    <artifactId>quarkus-micrometer-registry-prometheus</artifactId>
</dependency>
```

Neo4j의 메트릭은 *application.properties*에서 수동으로 활성화해야 합니다.

```properties
quarkus.neo4j.pool.metrics-enabled = true
```

### OGM 통합 {#ogm-integration}

도메인 엔티티에 선언적 객체 매핑을 제공하기 위해 Quarkus 애플리케이션을 Neo4j OGM과 통합할 수 있습니다. 공식 [Quarkus 확장](https://github.com/neo4j/neo4j-ogm-quarkus)이 있으며, 사용하지 않을 이유가 없다면 이를 사용하는 것을 권장합니다.

**Neo4j-OGM Quarkus 종속성**

```xml
<dependency>
  <groupId>org.neo4j</groupId>
  <artifactId>neo4j-ogm-quarkus</artifactId>
  <version>1.5.1</version>
</dependency>
<!-- with this, you can remove io.quarkus:quarkus-neo4j from your pom.xml again -->
```

이 종속성은 Neo4j OGM과 Quarkus Neo4j 종속성을 전이적으로 포함하므로 *pom.xml*에 필요한 유일한 Neo4j 종속성입니다.

Neo4j-OGM Quarkus 종속성은 OGM 세션 팩토리를 구성하고 빈으로 주입할 수 있게 합니다.

```java
@Inject
SessionFactory sessionFactory;
```

## 자료 {#quarkus-resources}

|  |  |
| --- | --- |
| Quarkus 문서 | [Neo4j 통합](https://quarkus.io/guides/neo4j), [구성 프로퍼티](https://quarkus.io/guides/neo4j#configuration-reference), [가이드](https://quarkus.io/guides/) |
| Neo4j-OGM Quarkus 확장 | [GitHub](https://github.com/neo4j/neo4j-ogm-quarkus) |
| 예 | [Quarkus 예제](https://github.com/michael-simons/neo4j-from-the-jvm-ecosystem), [Quarkus 영화 예제 애플리케이션](https://github.com/sdaschner/movies-java-quarkus/) |
