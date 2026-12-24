<!-- 원문: https://neo4j.com/docs/getting-started/languages-guides/java/spring-data-neo4j/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Spring Data Neo4j {#spring-data-neo4j}

Spring Framework나 Spring Boot를 사용하며 리액티브 개발 원칙을 활용하려는 Java 개발자를 위해, 이 가이드에서는 Spring Data Neo4j 프로젝트를 통한 Spring 통합을 소개합니다. 이 라이브러리는 객체 매핑, Spring Data 리포지토리, 변환, 트랜잭션 처리, 리액티브 지원 등을 포함하여 Neo4j에 편리하게 접근할 수 있게 합니다.

- [그래프 데이터베이스](https://neo4j.com/docs/getting-started/get-started-with-neo4j/graph-database/) 개념과 [프로퍼티 그래프 모델](https://neo4j.com/docs/getting-started/get-started-with-neo4j/graph-database/#property-graph)에 대한 이해
- [AuraDB Free 인스턴스 만들기](https://neo4j.com/cloud/aura/?ref=developer-guides) 및 [Cypher 쿼리 언어](https://neo4j.com/developer/cypher-query-language)에 대한 이해
- Spring에 대한 어느 정도의 지식/경험. [Spring Data](https://spring.io/projects/spring-data/)와 [Spring Boot](https://spring.io/projects/spring-boot/)를 알고 있으면 둘 다 큰 도움이 됩니다.
- 이 라이브러리에는 JDK 11 이상과 원하는 IDE를 사용하세요.

## 리액티브 개발 {#reactive-development}

Neo4j(버전 4.0 이상)는 드라이버를 사용하여 데이터베이스와 클라이언트 사이에서 데이터를 전달하는 데 [리액티브 선언문](https://www.reactivemanifesto.org/)의 원칙을 도입했습니다. 개발자는 리액티브 접근 방식을 활용하여 쿼리를 처리하고 결과를 반환할 수 있습니다. 이는 드라이버와 데이터베이스 간의 통신을 클라이언트의 데이터 요구에 따라 동적으로 관리하고 조정할 수 있다는 뜻입니다.

리액티브 프로그래밍 원칙에서는 소비하는 쪽(애플리케이션과 다른 시스템)이 특정 시간 창 안에 수신하는 데이터의 양을 지정할 수 있습니다. Neo4j의 데이터베이스 드라이버도 서버에 데이터를 요청하는 속도 제한을 유지하여 전체 Neo4j 스택에 걸쳐 흐름 제어를 제공합니다.

트랜잭션이나 데이터의 양이 얼마든 (활동이 많은 시간에도) 시스템은 사용 가능한 자원을 기준으로 한 번에 보내고 받을 수 있는 양의 제한을 유지할 수 있습니다. 이렇게 하면 과부하와 붕괴 또는 장애를 방지하고, 가동 중지 시간 동안의 전송 손실이나 나중에 밀린 작업을 따라잡는 부하도 방지할 수 있습니다.

[Project Reactor](https://projectreactor.io/)는 [Spring](https://spring.io/reactive)을 비롯한 많은 리액티브 개발 구현의 핵심 기반입니다. Neo4j는 Project Reactor 구성 요소의 Spring 구현을 사용하여 그래프 데이터베이스와 관련된 애플리케이션에 리액티브 지원을 제공합니다.

## Spring Data Neo4j {#spring-data}

Spring Data Neo4j 6는 Spring Data Neo4j 프로젝트의 새로운 메이저 버전입니다. 기능상의 이점 중 하나는 리액티브 트랜잭션에 대한 기능과 지원이지만, 완전히 불변인 엔티티와 [Java 레코드](https://docs.oracle.com/en/java/javase/14/docs/api/java.base/java/lang/Record.html) 기반 매핑 지원과 같은 다른 개선 사항과 추가 사항도 있습니다.

SDN은 명령형 애플리케이션 개발과 리액티브 애플리케이션 개발을 모두 제공하지만, 이 가이드에서는 리액티브 구현에 초점을 맞춥니다. SDN의 명령형 애플리케이션 코드와 문서는 [Github 프로젝트](https://github.com/spring-projects/spring-data-neo4j)에서 볼 수 있습니다.

SDN 라이브러리의 가장 두드러진 기능과 변경 사항 중 일부는 다음과 같습니다.

### 기능 {#_features}

- 명령형 애플리케이션 개발과 리액티브 애플리케이션 개발 모두 지원
- 내장 OGM(객체 그래프 매핑) 라이브러리를 사용한 가벼운 매핑
- 불변 엔티티(Java 언어와 Kotlin 언어 모두)
- 드라이버 위 템플릿(template-over-driver) 아키텍처를 위한 새로운 Neo4j 클라이언트 및 리액티브 클라이언트 기능

SDN은 (Spring Data JDBC나 JPA와 매우 비슷하게) 잘 알려지고 널리 이해되는 명령형 프로그래밍 모델을 완전히 지원합니다. 또한 [리액티브 트랜잭션](https://spring.io/blog/2019/05/16/reactive-transactions-with-spring)을 포함하여 [Reactive Streams](http://www.reactive-streams.org)를 기반으로 하는 더 새로운 리액티브 프로그래밍도 완전히 지원합니다. 두 기능 모두 같은 바이너리에 포함되어 있습니다.

!!! note "Note"

    리액티브 프로그래밍 모델에는 4.0 이상의 Neo4j 인스턴스(이전 버전은 리액티브 드라이버를 지원하지 않음)와 애플리케이션 측의 리액티브 Spring이 필요합니다.

SDN 6가 이전 버전의 Spring Data Neo4j와 다른 핵심적인 차이 하나는 OGM(객체-그래프 매핑) 계층이 더 이상 별도의 라이브러리가 아니라는 것입니다. 대신 이제 Spring Data 인프라가 OGM의 기능을 처리합니다.

## 시작하기 {#getting-started}

이어지는 몇 개의 절에서 리액티브 애플리케이션을 만드는 모든 단계를 살펴보겠습니다.

## 데이터베이스 준비하기 {#prepare-db}

이 예제에서는 모든 Neo4j 인스턴스에 무료로 포함되어 있고 크기가 작은 Neo4j 표준 영화 그래프 데이터 집합을 사용합니다.

아직 하지 않았다면 [Neo4j Desktop을 내려받고](https://neo4j.com/download/) [데이터베이스를 만들어 시작](https://neo4j.com/docs/desktop-manual/current/operations/create-dbms/)하세요.

웹 브라우저에서 URL [http://localhost:7474](http://localhost:7474/browser/?cmd=play&arg=movies)를 사용하여 데이터베이스와 상호 작용하고 데이터를 로드할 수 있습니다. 프롬프트에 실행할 준비가 된 명령(`:play movies`)이 있는 것을 확인하세요. 이 명령을 실행하면 명령줄 바로 아래에 대화형 슬라이드가 나타납니다. 이 가이드의 두 번째 슬라이드에서 긴 Cypher 문을 실행하여 데이터베이스를 영화 테스트 데이터로 채우세요.

## 새 Spring Boot 프로젝트 만들기 {#create-project}

Spring Boot 프로젝트를 설정하는 가장 쉬운 방법은 <https://start.spring.io>의 Spring Initializr를 사용하는 것입니다. 웹사이트를 사용하고 싶지 않은 경우를 위해 주요 IDE에도 통합되어 있습니다.

그런 다음 프로젝트의 기본 그룹, 아티팩트, 이름, 설명을 변경할 수 있습니다. 이어서 프로젝트 종속성을 선택할 수 있습니다. `Neo4j` 스타터와 `Spring Reactive Web` 스타터를 검색하여 추가하면 Spring 기반 리액티브 웹 애플리케이션을 만드는 데 필요한 것을 얻을 수 있습니다.

이 단계를 완료하면 하단의 `Generate` 버튼을 클릭하여 프로젝트의 골격을 만들고 내려받을 수 있습니다. Spring Initializr가 선택한 빌드 도구에 맞는 기본 파일과 설정을 갖춘 프로젝트 구조를 만들어 줍니다.

### 기타 종속성 {#_other_dependencies}

Github에서 프로젝트를 보고 있다면 `pom.xml`에 다른 종속성이 몇 가지 있는 것을 알아차렸을 수 있습니다. 두어 개는 프로젝트에 테스트를 추가하기 위한 것이고, 하나는 개발자 도구를 위한 것이며, 두어 개는 테스트 컨테이너를 위한 것입니다.

테스트 기능에 대한 자세한 내용은 [문서](https://docs.spring.io/spring-data/neo4j/docs/current/reference/html/#sdn.testing)에서 확인할 수 있습니다.

**테스트 및 개발 도구 종속성**

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>io.projectreactor</groupId>
    <artifactId>reactor-test</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>junit-jupiter</artifactId>
    <version>1.17.6</version>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>neo4j</artifactId>
    <version>1.17.6</version>
    <scope>test</scope>
</dependency>
```

## 구성 추가하기 {#adding-config}

이제 데이터베이스에 연결하기 위한 몇 가지 구성을 추가해야 합니다. `application.properties` 파일을 찾아 필요한 것을 구성할 수 있습니다.

```properties
spring.neo4j.uri=neo4j+s://abcd.databases.neo4j.io
spring.neo4j.authentication.username=neo4j
spring.neo4j.authentication.password=secret
```

!!! note "Note"

    비밀번호는 Neo4j 인스턴스를 만들 때 설정한 것으로 조정해야 합니다.

처음 세 줄은 Neo4j 데이터베이스 URI와 자격 증명입니다. 여기에 입력하는 사용자 이름과 비밀번호는 개별 데이터베이스의 것과 일치해야 합니다. 이것이 Neo4j 인스턴스에 연결하는 데 필요한 최소한의 구성입니다.

SDN 6에서 바로 사용할 수 있도록 제공되는 Spring Boot 드라이버 자동 구성 덕분에 드라이버에 대한 다른 구성을 추가할 필요가 없습니다.

### 기타 구성 {#_other_configurations}

#### 로깅 {#_logging}

정의할 수 있는 프로퍼티가 하나 더 있습니다. 필수 프로퍼티는 아니지만, Cypher 문을 확인하고 애플리케이션 뒤에서 무엇이 실행되는지 더 잘 파악할 수 있게 해 줍니다.

```properties
logging.level.org.springframework.data.neo4j=DEBUG
```

#### 데이터베이스 선택 {#_database_selection}

버전 4.0부터 Neo4j는 [멀티테넌트](https://neo4j.com/developer/multi-tenancy-worked-example/)입니다. 프로퍼티를 제공하여 데이터베이스를 정적으로 선택할 수 있습니다.

```properties
spring.data.neo4j.database = my-database
```

더 고급 사용 사례에서는 [여기](https://docs.spring.io/spring-data/neo4j/docs/current/reference/html/#faq.multidatabase.dynamically)에 설명된 대로 동적 선택을 수행할 수 있습니다.

## 도메인 만들기 {#create-domain}

프로젝트 종속성을 정의하고 구성을 설정했으므로 이제 데이터 도메인의 엔티티를 정의할 준비가 되었습니다! 도메인 계층은 다음 두 가지를 수행해야 합니다.

1. 그래프를 객체에 매핑합니다.
2. 해당 객체에 대한 접근을 제공합니다.

데이터에는 출연, 감독, 각본, 제작 등 사람들이 다양한 영화에 어떻게 참여했는지 보여 주는 영화 엔티티와 사람 엔티티가 있습니다. 각 엔티티인 `Movie`와 `Person`에 대해 도메인 클래스를 정의해야 합니다.

!!! note "Note"

    SDN은 Neo4j Java 드라이버가 지원하는 모든 데이터 타입을 지원합니다. Neo4j 타입을 네이티브 언어 타입에 매핑하는 방법은 문서의 [이 섹션](https://neo4j.com/docs/java-manual/current/cypher-workflow/#driver-type-mapping)을 참고하세요.

### 영화 엔티티 {#movie-entity}

```java
@Node("Movie")
public class MovieEntity {
	@Id
	private final String title;
	@Property("tagline")
	private final String description;
	@Relationship(type = "ACTED_IN", direction = INCOMING)
	private Set<PersonEntity> actors = new HashSet<>();
	@Relationship(type = "DIRECTED", direction = INCOMING)
	private Set<PersonEntity> directors = new HashSet<>();
	public MovieEntity(String title, String description) {
		this.title = title;
		this.description = description;
	}
	//Getters omitted for brevity
}
```

첫 번째 줄에서는 `@Node` 애너테이션을 사용하여 클래스를 관리되는 엔티티로 표시합니다. 이 애너테이션은 Neo4j 레이블도 구성하며, 기본값은 클래스 이름이지만 사용자 지정 레이블을 정의할 수도 있습니다.

클래스 정의 안의 처음 두어 줄은 엔티티의 id 필드를 `title` 속성으로 설정합니다. 제목은 이 도메인에서 고유한 비즈니스 키이지만, 다른 도메인에 고유 키가 없다면 필드에 `@Id` 애너테이션과 `@GeneratedValue` 애너테이션을 함께 사용하여 고유한 기술적 키를 생성할 수 있습니다. UUID용 생성기도 제공됩니다.

그 아래 두 줄은 `tagline`(또는 `description`) 프로퍼티를 설정합니다. `@Property` 애너테이션은 필드에 그래프 프로퍼티와 다른 이름을 매핑하는 방법으로 사용됩니다. 이렇게 하면 애플리케이션 엔티티와 데이터베이스 도메인 간의 차이를 매핑할 수 있습니다.

다음 애너테이션인 `@Relationship`은 영화 엔티티와 사람 엔티티 사이에 `ACTED_IN` 타입의 관계를 정의하여 특정 영화에 어떤 사람이 출연했는지 보여 줍니다. 그 아래 두 줄은 영화를 감독한 사람을 나타내기 위해 `MovieEntity`와 `PersonEntity` 사이의 또 다른 관계를 정의합니다.

그다음 코드 블록은 노드의 프로퍼티(`title`과 `description`)로 엔티티의 생성자를 정의합니다.

위에서 언급했듯이 SDN을 [Kotlin](https://kotlinlang.org/)과 함께 사용하고 Kotlin의 데이터 클래스로 도메인을 모델링할 수 있습니다. 순수하게 Java만 사용하고 싶거나 사용해야 한다면, [Project Lombok](https://projectlombok.org/)을 사용하여 정의와 상용구를 줄일 수도 있습니다.

### 사람 엔티티 {#person-entity}

```java
@Node("Person")
public class PersonEntity {
	@Id
	private final String name;
	private final Integer born;
	public PersonEntity(Integer born, String name) {
		this.born = born;
		this.name = name;
	}
    //Getters omitted
}
```

사람 엔티티를 위한 이 클래스는 위의 `MovieEntity` 클래스와 매우 비슷합니다. `@Node` 애너테이션은 이것이 데이터베이스 도메인 엔티티임을 정의합니다. 고유 키 필드(이 경우 `name` 프로퍼티)가 식별되고, `born` 프로퍼티가 이 클래스의 또 다른 속성으로 정의됩니다. 프로퍼티 다음에 클래스의 생성자가 이어집니다.

사람에서 영화로 돌아가는 관계는 정의하지 않았다는 점에 유의하세요. 이 사용 사례에서는 영화와 영화에 참여한 사람만 검색하려고 합니다. 애플리케이션에서 사람 엔티티에 대한 정보를 별도로 가져올 필요가 없으므로 반대 방향의 관계를 정의할 필요가 없습니다.

!!! note "Note"

    도메인에서 양쪽 모두의 관련 엔티티를 가져와야 한다면 양쪽에 애너테이션과 속성을 추가해야 합니다.

## Spring Data 리포지토리 정의하기 {#define-repository}

애플리케이션의 리포지토리는 기본으로 제공되는 `ReactiveNeo4jRepository`라는 리포지토리를 확장합니다.

!!! note "Note"

    명령형 애플리케이션을 만드는 경우 `Neo4jRepository`를 확장할 수 있습니다. 또한 기술적으로 금지되지는 않지만, 같은 애플리케이션에서 명령형 데이터베이스 접근과 리액티브 데이터베이스 접근을 섞는 것은 권장되지 않으며 지원되지 않습니다.

리포지토리가 리액티브 기능을 구현하므로, 메서드 반환에 [Project Reactor](https://projectreactor.io/)의 [Mono](https://projectreactor.io/docs/core/release/reference/#mono) 리액티브 타입과 [Flux](https://projectreactor.io/docs/core/release/reference/#flux) 리액티브 타입을 사용할 수 있습니다. `Mono` 타입은 0개 또는 1개의 결과를 반환하고, `Flux`는 0개 또는 n개의 결과를 반환합니다. 쿼리에서 단일 객체가 반환될 것으로 예상하면 반환 타입으로 `Mono`를 사용하고, 여러 객체가 반환될 수 있다고 예상하면 `Flux` 타입을 사용합니다.

### 영화 리포지토리 {#movie-repository}

```java
public interface MovieRepository extends ReactiveNeo4jRepository<MovieEntity, String> {
	Mono<MovieEntity> findOneByTitle(String title);
}
```

이 애플리케이션은 Neo4j 그래프 데이터베이스와 상호 작용해야 하므로 Neo4j용 리포지토리를 확장하는 인터페이스를 만듭니다.

애플리케이션에 리액티브 기능을 사용하려고 하므로, 확장된 여러 Spring 리포지토리 위에 Neo4j에 특화된 리액티브 구현 세부 사항을 제공하는 `ReactiveNeo4jRepository`를 확장합니다. ReactiveNeo4jRepository에는 두 가지 타입, 즉 클래스 타입과 그 id 타입을 지정해야 합니다. 여기에 `MovieEntity` 값과 `String` 값(영화 id 필드는 `title`임)을 추가하면 사용하려는 메서드를 정의하기 시작할 수 있습니다.

인터페이스 정의 안에는 `findOneByTitle()`에 대해 정의할 메서드가 하나 있습니다. 이 메서드를 사용하면 영화 제목을 기준으로 데이터베이스를 검색할 수 있으며, 관심 있는 영화에 대해 영화 하나가 반환되거나 아무것도 반환되지 않을 것으로 예상합니다.

0개 또는 1개의 반환 결과를 얻으려면 리액티브 반환 타입인 `Mono<MovieEntity>`를 사용할 수 있습니다. 사용자가 어떤 영화 제목이든 검색 값으로 입력할 수 있도록 메서드에 제목(String)도 전달합니다.

### 사람 리포지토리 {#person-repository}

Github 코드에 `PersonRepository` 인터페이스가 있지만, 해당 애플리케이션의 테스트 용도이므로 여기서는 자세히 다루지 않습니다. 이 애플리케이션을 사용한 SDN 테스트에 대한 자세한 내용은 [문서](https://docs.spring.io/spring-data/neo4j/docs/current/reference/html/#sdn.testing)에 있습니다.

그러나 이 인터페이스는 사용자 지정 쿼리와 `Flux` 반환 타입을 사용하는 방법을 보여 주므로, 예제나 다른 애플리케이션의 템플릿으로 참고할 만합니다.

## 컨트롤러 설정하기 {#controller-setup}

리포지토리를 통해 데이터베이스의 영화 데이터에 접근하는 메서드를 갖추었습니다. 이제 사용자가 이러한 메서드에 접근하고 데이터베이스를 쿼리할 수 있게 하는 엔드포인트를 정의해 보겠습니다.

컨트롤러는 데이터 계층과 사용자 인터페이스 사이에서 메신저 역할을 하며, 사용자의 요청을 받아들이고 응답을 반환합니다. 일반적으로 코드 로직과 데이터 조작은 여기에 배치되며, 받은 입력의 종류에 따라 서로 다른 응답을 조율합니다.

이 사용 사례의 범위는 영화이므로 영화 데이터에 접근하는 컨트롤러만 만들면 됩니다.

### MovieController.java {#movie-controller}

```java
@RestController
@RequestMapping("/movies")
public class MovieController {
	private final MovieRepository movieRepository;
	public MovieController(MovieRepository movieRepository) {
		this.movieRepository = movieRepository;
	}
	//method implementations with walkthroughs below
}
```

먼저 이것을 REST 요청용 컨트롤러로 선언하고(`@RestController`) 특정 경로의 요청을 컨트롤러 메서드에 매핑하는(`/movies` 엔드포인트가 있는 `@RequestMapping`) 두 가지 애너테이션이 필요합니다.

클래스 정의 안에서는 먼저 리포지토리 인터페이스를 주입하고 이를 위한 생성자를 만듭니다. 이렇게 하면 리포지토리 인터페이스와 도메인 클래스에서 데이터 계층에 접근할 수 있습니다.

이제 엔드포인트를 정의하고 데이터 메서드를 구현하는 코드를 더 추가해야 합니다.

```java
@PutMapping
Mono<MovieEntity> createOrUpdateMovie(@RequestBody MovieEntity newMovie) {
	return movieRepository.save(newMovie);
}
```

먼저 `createOrUpdateMovie()`를 구현합니다. put 요청(객체를 덮어쓰거나 대체)을 지정하기 위해 `@PutMapping` 애너테이션으로 시작합니다. 덮어쓰거나 만들 영화 하나를 지정하려고 하므로 반환 타입으로 `Mono`를 사용하고, 예상되는 모든 필드가 있는 영화 객체를 전달합니다. 메서드 안에서는 영화 리포지토리의 `save()` 메서드를 호출하여 새 영화나 업데이트된 영화를 저장합니다.

위에서 정의한 [`MovieRepository`](#movie-repository) 인터페이스로 다시 스크롤해 보면, 거기에 save 메서드를 정의하지 않았다는 것을 알 수 있습니다. 이는 Spring Data 리포지토리가 몇 가지 기본 메서드를 바로 사용할 수 있도록 제공하기 때문입니다. `save()`, `findAll()` 등의 메서드는 거의 모든 애플리케이션에 필요한 메서드이므로 Spring이 제공하며, 데이터 접근을 만들 때마다 이러한 기본 메서드를 구현할 필요가 없습니다.

컨트롤러에 `getMovies()`를 위한 메서드를 하나 더 추가해 보겠습니다.

```java
@GetMapping(value = { "", "/" }, produces = MediaType.TEXT_EVENT_STREAM_VALUE)
Flux<MovieEntity> getMovies() {
	return movieRepository.findAll();
}
```

`@GetMapping` 애너테이션은 데이터베이스에서 데이터를 검색하기만 하고 수정하거나 삽입하지 않는다는 것을 나타냅니다. 이 애너테이션에는 매개변수가 두 개 있습니다. 하나는 url 경로의 추가 깊이를 전달하는 것이고(이 경우 추가 깊이 없이 `/movies`만 사용), 다른 하나는 텍스트 이벤트 스트림을 반환하겠다는 것입니다. 이것이 미디어 타입인 이유는 `Flux`로 된 결과(0개에서 n개)를 예상하고 있으며, 모든 결과를 집계하여 한 번에 반환하는 것(명령형 json 객체)이 아니라 들어오는 대로 반환하려고(리액티브 스트림) 하기 때문입니다. 이전 메서드와 마찬가지로 영화 리포지토리를 호출하고, 기본으로 제공되는 `findAll()` 메서드에 접근하여 데이터베이스의 모든 영화를 반환합니다.

다음 메서드는 `MovieRepository` 인터페이스에서 정의한 것입니다.

```java
@GetMapping("/by-title")
Mono<MovieEntity> byTitle(@RequestParam String title) {
	return movieRepository.findOneByTitle(title);
}
```

처음의 `@GetMapping`은 `/by-title` 하위 경로를 지정합니다. 사용자가 검색 문자열로 제목을 입력하는 단일 영화를 검색하므로 `Mono` 타입으로 0개 또는 1개의 결과가 반환될 것으로 예상하고, 사용자가 정의한 영화 제목 매개변수를 메서드에 전달합니다. 반환에서는 다시 영화 리포지토리를 호출하고, 검색할 제목을 전달하여 앞에서 정의한 `findOneByTitle()` 메서드에 접근합니다.

마지막 메서드 정의에서는 사용자가 데이터베이스에서 영화를 삭제할 수 있게 하려고 합니다.

```java
@DeleteMapping("/\{id\}")
Mono<Void> delete(@PathVariable String id) {
	return movieRepository.deleteById(id);
}
```

`@DeleteMapping` 애너테이션을 사용하고 하위 경로 엔드포인트를 `/movies/{id}`로 지정합니다(여기서 id는 삭제하려는 영화의 id를 나타냅니다). 한 번에 영화 하나만 삭제하려고 하고, 영화가 삭제되어 더 이상 데이터베이스에 없으므로 객체가 반환될 것으로 예상하지 않습니다. 따라서 반환 타입으로 `Mono<Void>`를 지정합니다. 메서드를 정의하고 삭제할 영화의 id에 대한 경로 변수(사용자 입력이 url 경로를 정의함)를 전달한 다음, 기본으로 제공되는 `deleteById()` 메서드와 영화 id를 사용하여 영화 리포지토리를 호출합니다.

## 애플리케이션 실행하기 {#run-application}

모든 코드가 준비되었으므로 이제 애플리케이션을 빌드하고 실행하여 설정한 엔드포인트를 사용해 볼 수 있습니다! (IDE의 메뉴 옵션이나 명령줄에서) 애플리케이션을 실행한 다음 웹 브라우저나 명령줄을 열어 엔드포인트와 상호 작용할 수 있습니다. 이 예제에서는 명령줄에서 상호 작용하는 방법을 보여 줍니다.

어떤 방법으로 연결하든, `localhost:8080/movies` 경로를 사용하여 `findAll()` 메서드에 접근하고 데이터베이스의 모든 영화를 검색한 다음, 정의된 하위 경로를 추가하여 다른 메서드로 들어갑니다. 아래에 표시된 각 엔드포인트를 호출하여 모든 것이 예상대로 작동하는지 확인할 수 있습니다.

### 명령줄에서 상호 작용하기 {#_interacting_from_a_command_line}

명령줄에서 각 엔드포인트를 호출하는 구문은 다음과 같습니다.

- getMovies() 메서드의 경우 `localhost:8080/movies`

```bash
curl http://localhost:8080/movies
```

결과: 데이터베이스의 모든 영화를 검색합니다.

- createOrUpdateMovie() 메서드의 경우 `localhost:8080/movies <movieToUpdateOrCreate>`

```bash
curl -X "PUT" "http://localhost:8080/movies" \
     -H 'Content-Type: application/json; charset=utf-8' \
     -d $'{
  "title": "Aeon Flux",
  "description": "Reactive is the new cool"
}'
```

결과: 데이터베이스에 새 영화 `Aeon Flux`를 만듭니다.

- byTitle() 메서드의 경우 `localhost:8080/movies/by-title`

```bash
curl http://localhost:8080/movies/by-title\?title\=Aeon%20Flux
```

결과: 특정 영화(이 쿼리에서는 `Aeon Flux`)에 대한 정보를 검색합니다.

- delete() 메서드의 경우 `localhost:8080/movies/{id}`

```bash
curl -X DELETE http://localhost:8080/movies/847
```

결과: id를 사용하여 영화를 삭제합니다(이 경우 `Aeon Flux` 영화).

## 자료 {#sdn-resources}

|  |  |
| --- | --- |
| 프로젝트 | [Spring Data Neo4j](https://spring.io/projects/spring-data-neo4j/) |
| 소스 | <https://github.com/spring-projects/spring-data-neo4j> |
| 이슈 | [GitHub Issues](https://github.com/spring-projects/spring-data-neo4j/issues) |
| 문서 | [참조](https://docs.spring.io/spring-data/neo4j/docs/current/reference/html/), [JavaDoc](http://docs.spring.io/spring-data/data-neo4j/docs/current/api/), [변경 로그](https://github.com/spring-projects/spring-data-neo4j/releases) |
| 글 | [Introducing SDN 6](https://medium.com/neo4j/spring-data-neo4j-6-0-8b92164fff32) |
| 예 | [Spring의 SDN 예제](https://github.com/spring-projects/spring-data-neo4j), [SDN을 사용한 영화 애플리케이션](https://github.com/neo4j-examples/movies-java-spring-data-neo4j), [SDN 5/OGM에서 SDN 6로의 마이그레이션 예제](https://github.com/neo4j-examples/sdn-migration) |
