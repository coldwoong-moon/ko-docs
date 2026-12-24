<!-- 원문: https://neo4j.com/docs/getting-started/cypher/updating/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 그래프 업데이트하기

이 튜토리얼에서는 노드, 관계, 프로퍼티를 변경, 제거, 추가하여 그래프의 정보를 업데이트하는 방법을 보여 줍니다. 중복을 피하는 방법도 다룹니다.

## 데이터세트 만들기 {#_create_the_dataset}

[무료 Aura 인스턴스를 만든](https://neo4j.com/product/auradb/?ref=docs-nav-get-started) 뒤 "Connect" 버튼을 사용하고 "Query"를 선택합니다. Cypher 편집기에 다음 Cypher를 복사해 붙여 넣고 쿼리를 실행하세요.

```cypher
CREATE (diana:Person {name: "Diana"})
CREATE (melissa:Person {name: "Melissa", twitter: "@melissa"})
CREATE (dan:Person {name: "Dan", twitter: "@dan", yearsExperience: 6})
CREATE (sally:Person {name: "Sally", yearsExperience: 4})
CREATE (john:Person {name: "John", yearsExperience: 5})
CREATE (jennifer:Person {name: "Jennifer", twitter: "@jennifer", yearsExperience: 5})
CREATE (joe:Person {name: "Joe"})
CREATE (mark:Person {name: "Mark", twitter: "@mark"})
CREATE (ann:Person {name: "Ann"})
CREATE (xyz:Company {name: "XYZ"})
CREATE (x:Company {name: "Company X"})
CREATE (a:Company {name: "Company A"})
CREATE (Neo4j:Company {name: "Neo4j"})
CREATE (abc:Company {name: "ABC"})
CREATE (query:Technology {type: "Query Languages"})
CREATE (etl:Technology {type: "Data ETL"})
CREATE (integrations:Technology {type: "Integrations"})
CREATE (graphs:Technology {type: "Graphs"})
CREATE (dev:Technology {type: "Application Development"})
CREATE (java:Technology {type: "Java"})
CREATE (diana)-[:LIKES]->(query)
CREATE (melissa)-[:LIKES]->(query)
CREATE (dan)-[:LIKES]->(etl)<-[:LIKES]-(melissa)
CREATE (xyz)<-[:WORKS_FOR]-(sally)-[:LIKES]->(integrations)<-[:LIKES]-(dan)
CREATE (sally)<-[:IS_FRIENDS_WITH]-(john)-[:LIKES]->(java)
CREATE (john)<-[:IS_FRIENDS_WITH]-(jennifer)-[:LIKES]->(java)
CREATE (john)-[:WORKS_FOR]->(xyz)
CREATE (sally)<-[:IS_FRIENDS_WITH]-(jennifer)-[:IS_FRIENDS_WITH]->(melissa)
CREATE (joe)-[:LIKES]->(query)
CREATE (x)<-[:WORKS_FOR]-(diana)<-[:IS_FRIENDS_WITH]-(joe)-[:IS_FRIENDS_WITH]->(mark)-[:LIKES]->(graphs)<-[:LIKES]-(jennifer)-[:WORKS_FOR]->(Neo4j)
CREATE (ann)<-[:IS_FRIENDS_WITH]-(jennifer)-[:IS_FRIENDS_WITH]->(mark)
CREATE (john)-[:LIKES]->(dev)<-[:LIKES]-(ann)-[:IS_FRIENDS_WITH]->(dan)-[:WORKS_FOR]->(abc)
CREATE (ann)-[:WORKS_FOR]->(abc)
CREATE (a)<-[:WORKS_FOR]-(melissa)-[:LIKES]->(graphs)<-[:LIKES]-(diana)
```

이제 노드 20개, 관계 31개, 프로퍼티 28개, 레이블 20개가 있는 그래프가 생겼을 것입니다.

![그래프에 추가된 모든 노드](../../../../neo4j/getting-started/_images/update-graph.svg)

## 노드에 프로퍼티 추가하기 {#_add_a_property_to_a_node}

Jennifer라는 사람의 생일을 추가하려면 다음 쿼리로 이 정보를 *프로퍼티*로 추가할 수 있습니다.

```cypher
MATCH (p:Person {name: 'Jennifer'})
SET p.birthdate = date('1980-01-01')
RETURN p
```

이 쿼리는 다음 작업을 수행합니다.

1. `MATCH` 절로 Jennifer의 노드를 찾습니다.
2. `SET`을 사용해 새 프로퍼티 `birthday`를 (`variable.property` 구문으로) 만들고 값을 설정합니다.
3. `RETURN`으로 Jennifer의 노드를 반환하여 정보가 올바르게 업데이트되었는지 확인합니다.

표 형식의 결과는 다음과 같습니다.

| `p` |
| --- |
| `(:Person {twitter: "@jennifer", birthdate: 1980-01-01, name: "Jennifer", yearsExperience: 5})` |
| 행: 1 |

## 프로퍼티 업데이트하기 {#_update_a_property}

Jennifer의 생일을 변경하려면 앞 예제와 같은 쿼리로 Jennifer의 노드를 다시 찾고, `SET` 절에서 다른 날짜를 지정하여 프로퍼티 값을 변경합니다.

```cypher
MATCH (p:Person {name: 'Jennifer'})
SET p.birthdate = date('1980-01-02')
RETURN p
```

표 형식의 결과는 다음과 같습니다.

| `p` |
| --- |
| `(:Person {twitter: "@jennifer", birthdate: 1980-01-02, name: "Jennifer", yearsExperience: 5})` |
| 행: 1 |

## 프로퍼티 삭제하기 {#_delete_properties}

프로퍼티를 제거하려면 `REMOVE` 절을 사용하거나 값을 `null`로 설정합니다. Neo4j는 값이 없는 프로퍼티를 저장하지 않으므로, 이렇게 하면 노드에서 프로퍼티가 제거됩니다.

**`REMOVE` 절 사용하기**

```cypher
MATCH (n:Person {name: 'Jennifer'})
REMOVE n.birthdate
```

**`SET` 절 사용하기**

```cypher
MATCH (n:Person {name: 'Jennifer'})
SET n.birthdate = null
```

두 방법 모두 결과는 "Set 1 property"이며, `MATCH`하면 결과에 `null` 값이 표시됩니다. 이는 프로퍼티에 값이 없으며 그래프에 더 이상 존재하지 않는다는 뜻입니다.

## 관계에 프로퍼티 추가하기 {#_add_a_property_to_a_relationship}

Jennifer의 고용 정보를 추가하려면 `[:WORKS_FOR]` 관계에 프로퍼티를 추가할 수 있습니다. 문은 노드에 프로퍼티를 추가할 때와 비슷합니다.

```cypher
MATCH (:Person {name: 'Jennifer'})-[rel:WORKS_FOR]-(:Company {name: 'Neo4j'})
SET rel.startYear = date({year: 2018})
RETURN rel
```

결과는 다음과 같습니다.

| `rel` |
| --- |
| `[:WORKS_FOR {startYear: 2018-01-01}]` |
| 행: 1 |

## 관계 삭제하기 {#_delete_a_relationship}

`DELETE` 절을 사용하면 관계와 노드를 모두 삭제할 수 있습니다. 그러나 Neo4j는 ACID를 준수하므로 관계가 남아 있는 노드는 삭제할 수 없습니다.

따라서 Jennifer의 노드와 같은 [노드를 삭제](#_delete_a_node)하려면 먼저 그 노드에 연결된 관계를 삭제해야 합니다.

```cypher
MATCH (j:Person {name:"Jennifer"})-[r]-(n)
DELETE r
```

방향에 관계없이 Jennifer에 연결된 **모든** 관계를 삭제하려는 것이므로 화살표에 방향이 없다는 점에 유의하세요.

결과로 다음 메시지가 표시됩니다. "Deleted 8 relationships"

## 노드 삭제하기 {#_delete_a_node}

[이전 단계](#_delete_a_relationship)에서 모든 관계를 삭제했다면 다음 쿼리로 Jennifer의 노드를 삭제할 수 있습니다.

```cypher
MATCH (j:Person {name:"Jennifer"})
DELETE j
```

결과로 다음 메시지가 표시됩니다. "Deleted 1 node"

`DETACH DELETE`를 사용하면 쿼리 하나로 노드와 그 노드의 모든 관계를 삭제할 수도 있습니다. 이 방법은 더 빠르지만 세밀한 제어는 어렵습니다.

```cypher
MATCH (m:Person {name: 'Mark'})
DETACH DELETE m
```

이 쿼리는 Mark의 노드에 연결된 모든 관계와 노드 자체를 제거합니다. 결과로 다음 메시지가 표시됩니다. "Deleted 1 node, deleted 2 relationships"

## 새 데이터 추가하기 {#_add_new_data}

그래프에 새 데이터를 추가할 때는 중복을 피하는 것이 중요합니다. 예를 들어 그래프에 이미 존재하는 노드를 `CREATE`로 만들려고 하면 다음과 같습니다.

```cypher
CREATE (ann:Person {name: 'Ann'})
RETURN ann
```

중복이 생깁니다. Ann의 노드를 `MATCH`해 보겠습니다.

```cypher
MATCH (ann:Person {name: 'Ann'})
RETURN ann
```

같은 정보를 담은 노드가 두 개 있음을 알 수 있습니다.

| `ann` |
| --- |
| `(:Person {name: "Ann"})` |
| `(:Person {name: "Ann"})` |
| 행: 2 |

그러나 `MERGE`를 사용하면 다음과 같습니다.

```cypher
MERGE (ann:Person {name: 'Ann'})
RETURN ann
```

Cypher는 새 노드를 만들지 않고 기존 노드를 반환합니다.

| `ann` |
| --- |
| `(:Person {name: "Ann"})` |
| 행: 1 |

그래프에 데이터가 없을 때 `MERGE`가 어떻게 작동하는지 시험해 볼 수 있습니다.

```cypher
MERGE (j:Person {name: 'Jack'})
RETURN j
```

"Created 1 node, set 1 property, added 1 label"이라는 메시지와 함께 다음 결과가 표시됩니다.

| `j` |
| --- |
| `(:Person {name: "Jack"})` |
| 행: 1 |

이는 그래프에서 Jack을 찾을 수 없어서 `MERGE`가 Jack을 추가했다는 뜻입니다.

기존 두 노드 사이에 관계를 추가하려면 먼저 두 노드를 `MATCH`해야 하며, 그렇지 않으면 같은 중복이 생깁니다. `CREATE`를 사용해 Ann과 Mark를 연결하면 다음과 같습니다.

```cypher
CREATE (a:Person {name: 'Ann'})-[r:IS_FRIENDS_WITH]->(m:Person {name: 'Mark'})
RETURN a, r, m
```

그 결과 Ann의 노드가 중복되고, ([이전 단계](#_delete_a_node)에서 제거되었으므로) 새 Mark 노드가 만들어지며, 둘 사이에 새 `IS_FRIENDS_WITH` 관계가 추가됩니다. 이를 확인하는 다음 메시지가 표시됩니다. "Created 2 nodes, created 1 relationship, set 2 properties, added 2 labels"

대신 `MERGE`를 사용하면 다음과 같습니다.

```cypher
MERGE (j:Person {name: 'Ann'})-[r:IS_FRIENDS_WITH]->(m:Person {name: 'Mark'})
RETURN j, r, m
```

결과적으로 중복이 더 늘어납니다. `MERGE`는 **전체** 패턴을 매칭하려 하며, 패턴이 존재하지 않으면 만듭니다.

그래프에 Ann과 Mark의 노드가 이미 있더라도 `(Ann)-[:IS_FRIENDS_WITH]->(Mark)` 패턴은 존재하지 않으므로 모든 요소가 새로 만들어집니다.

!!! note "Note"

    앞에서 중복을 만들었더라도 튜토리얼을 계속하기 전에 고칠 필요는 없습니다. 그러나 중복을 만들지 않았다면 Mark의 노드가 [이전 단계](#_delete_a_node)에서 제거되었으므로 새 노드를 만들어야 합니다. `CREATE`나 `MERGE` 중 하나로 만들 수 있습니다.

중복 없이 새 관계를 만들려면 먼저 Ann과 Mark의 노드를 `MATCH`한 다음 관계를 `MERGE`(또는 `CREATE`)해야 합니다.

```cypher
MATCH (a:Person {name: 'Ann'})
MATCH (m:Person {name: 'Mark'})
MERGE (a)-[r:IS_FRIENDS_WITH]->(m)
RETURN a, r, m
```

![Ann과 Mark의 노드가 IS_FRIENDS_WITH 관계로 연결된 모습](../../../../neo4j/getting-started/_images/ann-friends-mark.svg)

## 결론 {#_conclusion}

이 튜토리얼에서는 노드, 관계, 프로퍼티를 업데이트하는 방법을 살펴보았습니다. 그래프에서 데이터를 삭제하는 방법과 새 데이터를 추가할 때 중복을 피하는 방법도 확인했습니다.

## 계속 학습하기 {#_keep_learning}

그래프를 업데이트하는 방법을 더 배우고 데이터를 모델링하는 가장 좋은 방법을 찾으려면 다음을 참고하세요.

- [**데이터 모델링**](../data-modeling/index.md) → 튜토리얼과 참고 자료로 데이터 모델링을 시작하는 방법을 다루는 전체 섹션입니다.
