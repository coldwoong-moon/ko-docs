<!-- 원문: https://neo4j.com/docs/getting-started/cypher/schema/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 스키마 정의하기

이 가이드에서는 인덱스와 제약을 사용해 스키마를 정의하는 방법을 설명합니다. Neo4j는 흔히 *스키마 선택적*(schema optional)이라고 설명되지만, 성능 최적화나 [모델링](../data-modeling/index.md)상의 이점을 위해 필요할 때 인덱스와 제약을 추가할 수 있습니다.

## 예제 그래프 {#_example_graph}

이 가이드를 따라 하려면 다음 예제 그래프를 사용하세요.

```cypher
CREATE (forrestGump:Movie {title: 'Forrest Gump', released: 1994})
CREATE (robert:Person:Director {name: 'Robert Zemeckis', born: 1951})
CREATE (tom:Person:Actor {name: 'Tom Hanks', born: 1956})
CREATE (tom)-[:ACTED_IN {roles: ['Forrest']}]->(forrestGump)
CREATE (robert)-[:DIRECTED]->(forrestGump)
```

만들어지는 그래프는 다음과 같습니다.

![Tom Hanks와 Robert Zemeckis의 Person 노드가 Forrest Gump의 Movie 노드에 연결된 모습](../../../../neo4j/getting-started/_images/tomrobert-gump.svg)

## 인덱스 사용하기 {#_using_indexes}

[인덱스](https://neo4j.com/docs/cypher-manual/current/indexes/)는 데이터 조회 속도를 높여 성능을 개선하는 데 사용됩니다. 인덱스는 언제든지 추가할 수 있습니다.

다음 쿼리는 데이터베이스에서 이름으로 배우를 찾기 쉽게 하는 인덱스를 만듭니다.

```cypher
CREATE INDEX example_index_1 FOR (a:Actor) ON (a.name)
```

Cypher의 쿼리 플래너는 쿼리에 사용할 적절한 인덱스를 자동으로 선택합니다. 어떤 인덱스를 사용할지 직접 지정해야 하는 경우는 예외적인 상황뿐입니다. 자세한 내용은 [Cypher → Cypher 플래너를 위한 인덱스 힌트](https://www.neo4j.com/docs/cypher-manual/current/indexes/search-performance-indexes/index-hints/)를 참고하세요.

예를 들어 다음 쿼리는 앞에서 만든 `example_index_1`을 자동으로 사용합니다.

```cypher
MATCH (actor:Actor {name: 'Tom Hanks'})
RETURN actor
```

결과는 다음과 같습니다.

| `actor` |
| --- |
| `(:Person:Actor {born: 1956, name: "Tom Hanks"})` |
| 행: 1 |

### 복합 인덱스 {#_composite_index}

복합 인덱스는 특정 레이블을 가진 모든 노드의 여러 프로퍼티에 대한 인덱스입니다. 예를 들어 다음 문은 레이블이 `Actor`이고 `name` 프로퍼티와 `born` 프로퍼티를 모두 가진 모든 노드에 복합 인덱스를 만듭니다.

```cypher
CREATE INDEX example_index_2 FOR (a:Actor) ON (a.name, a.born)
```

예를 들어 `Actor` 레이블은 있지만 `born` 프로퍼티가 없는 노드는 인덱싱되지 않는다는 점에 유의하세요.

### 인덱스 표시하기 {#_show_indexes}

`SHOW INDEXES`를 사용하면 데이터베이스의 인덱스를 나열할 수 있습니다.

```cypher
SHOW INDEXES
```

현재 예제 데이터세트에서 결과는 다음과 같습니다.

| `id` | `name` | `state` | `populationPercent` | `type` | `entityType` | `labelsOrTypes` | `properties` | `indexProvider` | `owningConstraint` | `lastRead` | `readCount` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `1` | `"index_1b9dcc97"` | `"ONLINE"` | `100.0` | `"LOOKUP"` | `"RELATIONSHIP"` | `null` | `null` | `"token-lookup-1.0"` | `null` | `null` | `0` |
| `0` | `"index_460996c0"` | `"ONLINE"` | `100.0` | `"LOOKUP"` | `"RELATIONSHIP"` | `null` | `null` | `"token-lookup-1.0"` | `null` | `null` | `0` |
| 행: 2 |  |  |  |  |  |  |  |  |  |  |  |

## 제약 사용하기 {#_using_constraints}

[제약](https://neo4j.com/docs/cypher-manual/current/constraints/)은 데이터가 도메인의 규칙을 따르도록 하는 데 사용됩니다. 프로퍼티 고유성 제약, 프로퍼티 존재 제약, 프로퍼티 타입 제약, 키 제약이 있습니다.

| 제약 유형 | 설명 |
| --- | --- |
| [프로퍼티 고유성](https://neo4j.com/docs/cypher-manual/current/constraints/managing-constraints/#create-property-uniqueness-constraints) | 특정 레이블을 가진 모든 노드 또는 특정 타입의 모든 관계에서 결합된 프로퍼티 값이 고유하도록 보장합니다. |
| [프로퍼티 존재](https://neo4j.com/docs/cypher-manual/current/constraints/managing-constraints/#create-property-existence-constraints) | 특정 레이블을 가진 모든 노드 또는 특정 타입의 모든 관계에 프로퍼티가 존재하도록 보장합니다. *Enterprise Edition* |
| [프로퍼티 타입](https://neo4j.com/docs/cypher-manual/current/constraints/managing-constraints/#create-property-type-constraints) | 특정 레이블을 가진 모든 노드 또는 특정 타입의 모든 관계에서 프로퍼티가 필요한 프로퍼티 타입을 갖도록 보장합니다. *Enterprise Edition* |
| [키](https://neo4j.com/docs/cypher-manual/current/constraints/managing-constraints/#create-key-constraints) | 특정 레이블을 가진 모든 노드 또는 특정 타입의 모든 관계에서 모든 프로퍼티가 존재하고 결합된 프로퍼티 값이 고유하도록 보장합니다. *Enterprise Edition* |

제약은 언제든지 데이터베이스에 추가할 수 있습니다. 제약을 추가하려면 기존 데이터가 추가하려는 제약을 준수해야 하므로, 일찍(또는 데이터베이스가 아직 비어 있을 때) 추가하는 것이 좋습니다.

다음은 제약을 만드는 예제입니다.

```cypher
CREATE CONSTRAINT constraint_example_1 FOR (movie:Movie) REQUIRE movie.title IS UNIQUE
```

### 제약 표시하기 {#_show_constraints}

`SHOW CONSTRAINTS`를 사용하면 그래프에 존재하는 모든 제약을 찾을 수 있습니다.

```cypher
SHOW CONSTRAINTS
```

현재 예제에서 얻는 결과는 다음과 같습니다.

| `id` | `name` | `type` | `entityType` | `labelsOrTypes` | `properties` | `ownedIndex` | `propertyType` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `5` | `"constraint_example_1"` | `"UNIQUENESS"` | `"NODE"` | `["Movie"]` | `["title"]` | `"constraint_example_1"` | `null` |
| 행: 1 |  |  |  |  |  |  |  |

## 계속 학습하기 {#_keep_learning}

인덱스와 제약에 대한 자세한 내용은 Cypher 문서를 참고하세요.

- [검색 성능 인덱스](https://neo4j.com/docs/cypher-manual/current/indexes/search-performance-indexes/) → 인덱스와 기본 데이터 저장소 간의 정확한 일치를 더 빠르게 조회하는 방법을 확인합니다.
- [시맨틱 인덱스](https://neo4j.com/docs/cypher-manual/current/indexes/semantic-indexes/) → 시맨틱 인덱스가 데이터베이스에 있는 데이터의 의미나 맥락을 어떻게 포착하는지 자세히 알아봅니다.
- [인덱스 생성, 표시, 삭제](https://neo4j.com/docs/cypher-manual/current/indexes/search-performance-indexes/managing-indexes/) → 인덱스를 만들고, 표시하고, 삭제하는 방법을 알아봅니다.
- [제약 생성, 표시, 삭제](https://neo4j.com/docs/cypher-manual/current/constraints/managing-constraints/) → 제약을 만들고, 표시하고, 삭제하는 방법을 알아봅니다.
