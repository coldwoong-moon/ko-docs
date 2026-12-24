<!-- 원문: https://neo4j.com/docs/getting-started/cypher/procedures-functions/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Cypher를 확장하는 방법

이 가이드에서는 Neo4j의 쿼리 언어인 Cypher의 확장 메커니즘, 즉 사용자 정의 프로시저와 함수를 만들고, 사용하고, 배포하는 방법을 설명합니다.

## Cypher 확장하기 {#cypher-extension}

Cypher는 그래프 패턴과 컬렉션을 일급으로 지원하는 강력하고 표현력이 풍부한 언어입니다. 그러나 추가 그래프 알고리즘, 병렬화, 사용자 정의 변환처럼 현재 제공되는 것 이상이 필요할 때가 있습니다.

[Java 레퍼런스 → 사용자 정의 프로시저](https://neo4j.com/docs/java-reference/current/extending-neo4j/procedures/)와 [Java 레퍼런스 → 사용자 정의 함수](https://neo4j.com/docs/java-reference/current/extending-neo4j/functions/)에서 설명하는 대로 *사용자 정의 프로시저와 함수*로 Cypher를 확장할 수 있습니다.

Neo4j 자체도 사용자 정의 프로시저를 제공하고 활용합니다. **Neo4j Browser**가 노출하는 많은 모니터링, 인트로스펙션, 보안 기능이 프로시저로 구현되어 있습니다.

![프로시저와 함수, Bolt](../../../../neo4j/getting-started/_images/procedures-functions-bolt.jpg.webp)

## Neo4j의 프로시저와 함수 {#procedures-functions}

- 함수는 단순한 계산이나 변환이며 단일 값을 반환합니다.
- 함수는 모든 표현식이나 술어에서 사용할 수 있습니다.
- 프로시저는 더 복잡한 작업이며 결과의 스트림을 생성합니다.
- 프로시저는 데이터를 생성하거나, 가져오거나, 계산하여 Cypher 쿼리의 이후 처리 단계에서 사용할 수 있게 합니다.
- 데이터베이스에 배포된 프로시저를 호출하려면 `CALL` 절을 사용합니다(자세한 내용은 [Cypher 매뉴얼 → CALL 프로시저](https://neo4j.com/docs/cypher-manual/current/clauses/call/) 참고).

## Neo4j에서 함수와 프로시저를 나열하고 사용하기 {#cypher-list-extension}

Neo4j에는 여러 내장 프로시저가 포함되어 있습니다. 자세한 내용은 [운영 매뉴얼 → 프로시저](https://neo4j.com/docs/operations-manual/current/reference/procedures/)를 참고하세요.

DBMS에서 사용할 수 있는 모든 함수와 프로시저를 나열하려면 다음 Cypher 명령을 사용하세요.

- `SHOW FUNCTIONS`
- `SHOW PROCEDURES`

이 명령의 사용법을 빠르게 찾아보려면 [Cypher 치트 시트](https://neo4j.com/docs/cypher-cheat-sheet/current/)를 참고할 수 있습니다.

각 프로시저는 하나 이상의 데이터 열을 반환합니다. `YIELD` 절로 이 열을 선택하고 별칭을 지정하면 Cypher 쿼리에서 사용할 수 있습니다.

다른 Cypher 관리 명령과 마찬가지로 `SHOW PROCEDURES`는 Cypher 절의 일부와 함께 사용할 수 있습니다. 아래에서는 'db.' 접두사로 필터링하고 결과를 이름순으로 정렬하여 반환합니다.

```cypher
SHOW PROCEDURES
YIELD name, signature, description as text
WHERE name STARTS WITH 'db.'
RETURN * ORDER BY name ASC
```

아래는 사용 가능한 프로시저를 패키지와 같은 선택한 범주로 묶는 또 다른 예제입니다.

```cypher
SHOW PROCEDURES
YIELD name, signature, description
RETURN split(name,".")[0..-1] AS package,  count(*) AS count,
       collect(split(name,".")[-1]) AS names
ORDER BY count DESC
```

사용할 수 있는 프로시저의 집합은 설치 유형과 구성 설정에 따라 달라집니다. 결과는 다음과 같을 수 있습니다.

| package | count | names |
| --- | --- | --- |
| ["dbms"] | 20 | ["checkConfigValue", "components", "info",…] |
| ["db"] | 16 | ["awaitIndex", "awaitIndexes", "checkpoint",…] |
| ["db","stats"] | 6 | ["clear", "collect", "retrieve",…] |
| ["dbms", "cluster"] | 6 | ["checkConnectivity", "cordonServer", "protocols",…] |
| ["db", "index", "fulltext"] | 4 | ["awaitEventuallyConsistentIndexRefresh", "listAvailableAnalyzers",…] |

사용자 정의 함수는 Java로 작성하여 데이터베이스에 배포하며, 다른 Cypher 함수와 같은 방식으로 호출합니다. 개발하고 사용할 수 있는 함수는 크게 두 가지 유형입니다.

- 사용자 정의 스칼라 함수
- 사용자 정의 집계 함수

자세한 내용은 [Cypher 매뉴얼 → 사용자 정의 함수](https://neo4j.com/docs/cypher-manual/current/functions/user-defined/)를 참고하세요.

어떤 프로시저 라이브러리든 자체 관리형 서버에 배포하여 추가 프로시저와 함수를 사용할 수 있습니다.

[Neo4j Java 레퍼런스의 프로시저 절](https://neo4j.com/docs/java-reference/current/extending-neo4j/)도 살펴보세요.

## 프로시저와 함수 배포하기 {#deploy-extension}

직접 프로시저를 빌드하거나 커뮤니티 프로젝트에서 내려받으면 JAR 파일로 패키징되어 있습니다. 이 파일을 Neo4j 서버의 `$NEO4J_HOME/plugins` 디렉터리에 복사하고 다시 시작하면 됩니다.

!!! warning "Warning"

    프로시저와 함수는 저수준 Java API를 사용하므로 모든 Neo4j 내부뿐 아니라 파일 시스템과 시스템에도 접근할 수 있습니다. 따라서 어떤 프로시저를 왜 배포하는지 알고 있어야 합니다. 신뢰할 수 있는 출처의 프로시저만 설치하세요. 오픈 소스라면 소스 코드를 확인하고 직접 빌드하는 것이 가장 좋습니다.

    이러한 추가 기능의 보안을 보장하는 모범 사례는 [운영 매뉴얼 → 확장 보안](https://neo4j.com/docs/operations-manual/current/security/securing-extensions/)을 참고하세요.

!!! important "Important"

    일부 프로시저와 함수는 자체 관리형 Neo4j Enterprise Edition과 Community Edition에서 사용할 수 있습니다.<br>

    이 절에서 설명하는 사용자 정의 코드는 [AuraDB](https://neo4j.com/cloud/aura/?ref=developer-guides)와 호환되지 않습니다.<br>

    Neo4j AuraDB에서 사용할 수 있는 프로시저와 함수는 내장된 것과 [APOC Core 라이브러리](https://neo4j.com/docs/aura/platform/apoc/)의 일부로 제한됩니다.

## 프로시저와 함수 갤러리 {#procedure-function-gallery}

[APOC Core 라이브러리](https://neo4j.com/docs/apoc/current/introduction/)는 데이터 통합, 그래프 알고리즘, 데이터 변환 영역에서 기능을 늘려 주는 유용한 Cypher 프로시저 모음을 제공합니다.

예를 들어 다음은 여러 해상도의 타임스탬프를 형식화하고 파싱하는 함수입니다.

```cypher
RETURN apoc.date.format(timestamp()) as time,
       apoc.date.format(timestamp(),'ms','yyyy-MM-dd') as date,
       apoc.date.parse('13.01.1975','s','dd.MM.yyyy') as unixtime,
       apoc.date.parse('2017-01-05 13:03:07') as millis
```

| time | date | unixtime | millis |
| --- | --- | --- | --- |
| "2017-01-05 13:06:39" | "2017-01-05" | 158803200 | 1483621387000 |

[Neo4j Labs 프로젝트](https://neo4j.com/labs/)에서는 커뮤니티와 Neo4j 직원이 만든 라이브러리 모음을 찾을 수 있습니다. 이미 무엇이 있는지 확인해 보세요. 필요한 것 중 많은 부분을 이미 다루고 있을 것입니다. 예를 들면 다음과 같습니다.

- 인덱스 작업
- 데이터베이스/API 통합
- 그래프 리팩터링
- 가져오기와 내보내기
- 공간 인덱스 조회
- RDF 가져오기와 내보내기
- 그 밖의 여러 기능

!!! note "Note"

    커뮤니티 프로젝트와 Neo4j Labs 프로젝트는 공식적으로 지원되지 않으며, 이전 버전과의 호환성이나 사용 중단에 대한 SLA나 보장을 제공하지 않습니다.

## 자신만의 프로시저와 함수 개발하기 {#custom-extension}

프로시저를 작성하고 테스트하는 방법에 대한 자세한 내용은 [Neo4j Java 레퍼런스](https://neo4j.com/docs/java-reference/current/extending-neo4j/procedures-and-functions/introduction/)에서 찾을 수 있습니다.

[예제 GitHub 저장소](https://github.com/neo4j-examples/neo4j-procedure-template)에는 자세한 문서와 주석이 있으며, 직접 복제하여 출발점으로 사용할 수 있습니다.

다음은 처음에 참고할 몇 가지 팁입니다.

사용자 정의 함수가 더 단순하므로 먼저 살펴보겠습니다.

- `@UserFunction` 어노테이션이 붙은, 클래스의 public Java 메서드입니다.
- 기본 이름은 package-name.method-name입니다.
- 단일 값을 반환합니다.
- 읽기 전용입니다.

사용자 정의 프로시저도 비슷합니다.

- `@Procedure` 어노테이션이 붙은 Java 메서드입니다.
- 추가 어트리뷰트 `mode`(`READ, WRITE, DBMS`)가 있습니다.
- `public` 필드를 가진 단순한 객체의 Java 8 `Stream`을 반환합니다.
- 이 필드 이름은 `YIELD`에 사용할 수 있는 결과 열이 됩니다.

다음은 둘 모두에 해당합니다.

- `@Name` 어노테이션이 붙은 매개변수를 받습니다(선택적 기본값 가능).
- 주입된 `@Context public GraphDatabaseService`를 사용할 수 있습니다.
- Cypher 문의 트랜잭션 안에서 실행됩니다.
- 매개변수와 결과에 지원되는 타입은 `Long, Double, Boolean, String, Node, Relationship, Path, Object`입니다.
