<!-- 원문: https://neo4j.com/docs/getting-started/cypher/results/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 결과 다듬기

이 가이드에서는 필터링, 정렬, 비교, 별칭 지정 등으로 Cypher 쿼리의 결과를 다듬는 방법을 설명합니다.

## 예제 데이터세트 {#_example_dataset}

[무료 Aura 인스턴스](https://neo4j.com/product/auradb/?ref=docs-nav-get-started)를 만든 뒤 "Connect" 버튼을 사용하고 "Query"를 선택합니다. Cypher 편집기에 다음 Cypher를 복사해 붙여 넣고 쿼리를 실행하세요.

```cypher
CREATE (matrix:Movie {title: 'The Matrix', released: 1997})
CREATE (cloudAtlas:Movie {title: 'Cloud Atlas', released: 2012})
CREATE (forrestGump:Movie {title: 'Forrest Gump', released: 1994})
CREATE (larryCrowne:Movie {title: 'Larry Crowne', released: 2011})
CREATE (keanu:Person {name: 'Keanu Reeves', born: 1964})
CREATE (robert:Person {name: 'Robert Zemeckis', born: 1951})
CREATE (tom:Person {name: 'Tom Hanks', born: 1956})
CREATE (tom)-[:ACTED_IN {roles: ['Forrest']}]->(forrestGump)
CREATE (tom)-[:ACTED_IN {roles: ['Zachry']}]->(cloudAtlas)
CREATE (tom)-[:ACTED_IN {roles: ['Larry Crowne']}]->(larryCrowne)
CREATE (tom)-[:DIRECTED]->(larryCrowne)
CREATE (robert)-[:DIRECTED]->(forrestGump)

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
CREATE (x)<-[:WORKS_FOR]-(diana)<-[:IS_FRIENDS_WITH]-(joe)-[:IS_FRIENDS_WITH]->(mark)-[:LIKES]->(graphs)<-[:LIKES]-(jennifer)-[:WORKS_FOR {startYear: 2017}]->(Neo4j)
CREATE (ann)<-[:IS_FRIENDS_WITH]-(jennifer)-[:IS_FRIENDS_WITH]->(mark)
CREATE (john)-[:LIKES]->(dev)<-[:LIKES]-(ann)-[:IS_FRIENDS_WITH]->(dan)-[:WORKS_FOR]->(abc)
CREATE (ann)-[:WORKS_FOR]->(abc)
CREATE (a)<-[:WORKS_FOR]-(melissa)-[:LIKES]->(graphs)<-[:LIKES]-(diana)
```

## 필터링 {#_filter}

[`WHERE`](https://neo4j.com/docs/cypher-manual/current/clauses/where/) 하위 절이나 [`FILTER`](https://neo4j.com/docs/cypher-manual/current/clauses/filter/) 절(Cypher 25에서만 사용 가능)을 사용하면 결과를 필터링하여 데이터의 일부만 반환할 수 있습니다.

### 프로퍼티 {#_property}

**프로퍼티**로 결과를 필터링할 수 있습니다. 예를 들어 예제 데이터세트에서 Twitter 계정이 있는 사람을 찾으려면 다음 쿼리를 사용할 수 있습니다.

```cypher
MATCH (p:Person)
RETURN p.name, p.twitter
```

**모든** `Person` 노드를 `MATCH`하므로 `twitter` 프로퍼티가 있는지와 관계없이 모두 반환됩니다. 그래프의 `Person` 노드 12개 중 4개(Melissa, Dan, Jennifer, Mark)만 `twitter` 프로퍼티에 값이 있습니다. 쿼리가 **모든** `Person` 노드를 매칭하고 반환하므로 나머지 8개의 `null` 결과도 얻게 됩니다.

Neo4j에서 프로퍼티는 값이 있을 때만 존재(저장)합니다. `null` 프로퍼티 값은 저장되지 않습니다. 따라서 노드와 관계에는 가치 있고 필요한 정보만 유지됩니다.

값이 있는 결과만 반환하려면 `WHERE` 하위 절을 사용하여 `null`이 아닌 결과만 반환하도록 지정할 수 있습니다.

```cypher
MATCH (p:Person)
WHERE p.twitter IS NOT NULL
RETURN p.name, p.twitter
```

또는 Cypher 25에서 `FILTER`를 사용할 수 있습니다.

```cypher
CYPHER 25
MATCH (p:Person)
FILTER p.twitter IS NOT NULL
RETURN p.name, p.twitter
```

!!! important "Important"

    다른 Cypher 버전을 사용하고 있다면 쿼리의 첫 번째 줄에 `CYPHER 25`를 추가해야 합니다. 이는 기본 언어 버전을 변경하지 **않으며**, 이 쿼리가 Cypher 25로 실행되도록 할 뿐입니다. 그렇게 하지 않으면 이 Cypher 버전에만 있는 `FILTER` 절이 작동하지 않습니다.

    `FILTER`와 `WHERE`를 비교한 내용은 [Cypher → `FILTER`](https://neo4j.com/docs/cypher-manual/current/clauses/filter/#filter-where-differeces)를 참고하세요.

결과는 다음과 같습니다.

| `p.name` | `p.twitter` |
| --- | --- |
| `"Melissa"` | `"@melissa"` |
| `"Dan"` | `"@dan"` |
| `"Jennifer"` | `"@jennifer"` |
| `"Mark"` | `"@mark"` |
| 행: 4 |  |

### 문자열과 부분 값 {#_strings_and_partial_values}

특정 [술어](https://neo4j.com/docs/cypher-manual/current/expressions/predicates/)를 `WHERE`와 함께 사용하면 노드나 관계에 저장된 값의 일부를 기준으로 결과를 필터링할 수 있습니다.

#### `STARTS WITH` {#_starts_with}

`STARTS WITH` 연산자는 지정한 문자열(예: 문자 "M")로 시작하는 프로퍼티 값을 검색합니다.

```cypher
MATCH (p:Person)
WHERE p.name STARTS WITH 'M'
RETURN p.name;
```

결과는 다음과 같습니다.

| `p.name` |
| --- |
| `"Melissa"` |
| `"Mark"` |
| 행: 2 |

#### `CONTAINS` {#_contains}

`CONTAINS` 연산자는 지정한 문자열이 프로퍼티 값에 포함되어 있는지(예: 문자 "a"가 들어 있는지) 확인합니다.

```cypher
MATCH (p:Person)
WHERE p.name CONTAINS 'a'
RETURN p.name;
```

결과는 다음과 같습니다.

| `p.name` |
| --- |
| `"Keanu Reeves"` |
| `"Tom Hanks"` |
| `"Diana"` |
| `"Melissa"` |
| `"Dan"` |
| `"Sally"` |
| `"Mark"` |
| 행: 7 |

#### `ENDS_WITH` {#_ends_with}

`ENDS_WITH` 연산자는 프로퍼티 값의 끝에서 지정한 문자열을 검색합니다(예: "n"으로 끝나는 `name`).

```cypher
MATCH (p:Person)
WHERE p.name ENDS WITH 'n'
RETURN p.name;
```

결과는 다음과 같습니다.

| `p.name` |
| --- |
| `"Dan"` |
| `"John"` |
| `"Ann"` |
| 행: 3 |

또는 문자열 연산자 없이 정규 표현식을 사용하여 프로퍼티 값을 찾을 수 있습니다. 예를 들어 대소문자를 구분하면서(쿼리는 기본적으로 대소문자를 구분합니다) "Jo"가 들어 있는 이름을 찾으려면 다음과 같이 합니다.

```cypher
MATCH (p:Person)
WHERE p.name =~ 'Jo.*'
RETURN p.name
```

| `p.name` |
| --- |
| `"John"` |
| `"Joe"` |
| 행: 2 |

쿼리가 대소문자를 구분하지 않게 하려면 `CONTAINS`와 함께 `toLower()`를 사용할 수 있습니다.

```cypher
MATCH (p:Person)
WHERE toLower(p.name) CONTAINS "jo"
RETURN p.name
```

또는 `toUpper()`를 사용할 수 있습니다.

```cypher
MATCH (p:Person)
WHERE toUpper(p.name) CONTAINS "JO"
RETURN p.name
```

두 방법 모두 대소문자와 관계없이 "jo"가 들어 있는 모든 `name` 프로퍼티 값을 반환합니다.

#### `IN` {#_in}

`IN` 연산자를 사용하면 프로퍼티가 주어진 값 리스트에 있는지 검사할 수 있습니다. 예를 들어 그래프에서 `yearsExperience` 값이 "1", "5" 또는 "6"인 `Person` 노드가 있는지 확인하려면 다음과 같이 합니다.

```cypher
MATCH (p:Person)
WHERE p.yearsExperience IN [1, 5, 6]
RETURN p.name, p.yearsExperience
```

결과를 보면 경력이 1년인 사람은 없지만 5년 또는 6년인 사람은 세 명입니다.

| `p.name` | `p.yearsExperience` |
| --- | --- |
| `"Dan"` | `5` |
| `"John"` | `6` |
| `"Jennifer"` | `5` |
| 행: 3 |  |

### 패턴 {#filter-patterns}

예를 들어 Neo4j에서 일하는 사람과 친구인 사람을 찾으려면, 친구 관계에 있는 `p:Person`에서 나가는 `[:WORKS_FOR]->(:Company {name:'Neo4j'})` 관계가 존재하는지를 기준으로 필터링할 수 있습니다.

```cypher
MATCH (p:Person)-[r:IS_FRIENDS_WITH]->(friend:Person)
WHERE exists((p)-[:WORKS_FOR]->(:Company {name: 'Neo4j'}))
RETURN p, r, friend;
```

결과는 다음과 같습니다.

![Jennifer가 Ann과 어떻게 연결되어 있는지 보여 주는 그래프](../../../../neo4j/getting-started/_images/cypher-filter-exists-ptrn-arr.svg)

또는 결과에서 특정 패턴을 제외하여 필터링할 수도 있습니다. 예를 들어 Jennifer의 친구 중 어떤 회사에서도 일하지 않는 사람을 찾으려면 다음 쿼리를 사용합니다.

```cypher
MATCH (p:Person)-[r:IS_FRIENDS_WITH]->(friend:Person)
WHERE p.name = 'Jennifer'
AND NOT exists((friend)-[:WORKS_FOR]->(:Company))
RETURN friend.name;
```

결과로 "Mark"만 얻습니다.

#### `OPTIONAL` 패턴 {#_optional_patterns}

모든 기준을 충족하지 않더라도 쿼리에서 결과를 반환하고 싶을 때가 있습니다. 이때는 선택적 절에 일치하는 것이 없으면 null 값을 반환하는 `OPTIONAL MATCH`를 사용할 수 있습니다.

예를 들어 이름이 "J"로 시작하고 선택적으로 회사에서 일하는 사람을 검색하려면 다음과 같이 합니다.

```cypher
MATCH (p:Person)
WHERE p.name STARTS WITH 'J'
OPTIONAL MATCH (p)-[:WORKS_FOR]-(other:Company)
RETURN p.name, other.name;
```

다음 결과를 얻습니다.

| `p.name` | `other.name` |
| --- | --- |
| `"Jennifer"` | `"Neo4j"` |
| `"John"` | `"XYZ"` |
| `"Joe"` | `null` |
| 행: 3 |  |

Joe의 이름이 문자 'J'로 시작하므로 Joe가 반환되지만, 회사 이름은 `null`입니다. 이는 Joe가 `COMPANY` 노드에 대한 `WORKS_FOR` 관계를 갖고 있지 않기 때문입니다. `OPTIONAL MATCH`를 사용했으므로 Joe의 `Person` 노드는 첫 번째 매칭에서 여전히 반환되지만, 선택적 매칭은 찾지 못하므로 `other.name`에는 `null` 결과가 반환됩니다.

차이를 확인하려면 두 번째 MATCH 앞의 `OPTIONAL` 없이 쿼리를 실행해 보세요. 결과에 Joe의 행이 더 이상 반환되지 않습니다. Cypher가 이 문을 `AND` 매칭으로 읽기 때문에 사람이 첫 번째 기준(이름이 "J"로 시작)과 두 번째 기준(회사에서 일함)을 모두 충족해야 하기 때문입니다.

#### 더 복잡한 패턴 {#_more_complex_patterns}

관계가 두 개 이상인 패턴도 쿼리할 수 있습니다. 예를 들어 같은 회사에서 일하면서 친구이기도 한 사람을 알고 싶다면 다음과 같이 합니다.

```cypher
MATCH (p1:Person)-[:WORKS_FOR]->(company:Company)<-[:WORKS_FOR]-(p2:Person),
(p1)-[:IS_FRIENDS_WITH]->(p2)
RETURN p1.name AS people1, p2.name AS people2, company.name AS company
```

결과는 다음과 같습니다.

| `people1` | `people2` | `company` |
| --- | --- | --- |
| `"John"` | `"Sally"` | `"XYZ"` |
| `"Ann"` | `"Dan"` | `"ABC"` |
| 행: 2 |  |  |

쿼리의 첫 번째 줄 끝에 쉼표가 있고, 다음 줄에서 `MATCH`에 다른 패턴이 추가된다는 점에 유의하세요. 앞에서 [`WHERE exists(<pattern>)`](#filter-patterns)를 사용했을 때와 비슷하게, 이렇게 하면 서로 다른 패턴을 연결할 수 있습니다.

이 구조를 사용하면 서로 다른 여러 패턴을 추가하고 연결할 수 있으므로, 특정 패턴으로 그래프의 여러 부분을 순회할 수 있습니다.

패턴을 쿼리하는 방법에 대한 자세한 내용은 [Cypher → 패턴](https://neo4j.com/docs/cypher-manual/current/patterns/)을 참고하세요.

## 값 비교하기 {#_compare_values}

### 동등 비교 {#_equality}

비교를 사용해 값을 필터링할 수 있습니다. 먼저 동등 비교부터 살펴보겠습니다.

```cypher
MATCH (m:Movie)
WHERE m.title = 'The Matrix'
RETURN m
```

결과는 다음과 같습니다.

| `m` |
| --- |
| `(:Movie {title: "The Matrix", released: 1997})` |
| 행: 1 |

### 숫자 비교 {#_numerical}

또 다른 방법은 숫자 비교로 리스트 안에 값이 존재하는지 확인하는 것입니다.

다음 예제의 `WHERE` 절에는 "2000"년 이후에 개봉한 영화를 찾는 초과 비교가 들어 있습니다.

```cypher
MATCH (m:Movie)
WHERE m.released > 2000
RETURN m.title, m.released
```

결과는 다음과 같습니다.

| `m` | `m.release` |
| --- | --- |
| `"Cloud Atlas"` | `2012` |
| `"Larry Crowne"` | `2011` |
| 행: 2 |  |

Cypher에는 다른 유형의 숫자 비교를 할 수 있는 다른 수학 연산자가 있습니다. 연산자의 전체 목록과 예제는 [Cypher → 수학 연산자](https://neo4j.com/docs/cypher-manual/current/expressions/mathematical-operators/)를 참고하세요.

### 불리언 {#_boolean}

Cypher의 불리언 연산자를 사용하면 논리 조건을 결합하거나 평가할 수 있습니다.

예를 들어 그래프에서 영화를 감독했지만 그 영화에 출연하지는 않은 사람을 찾으려면 다음과 같이 합니다.

```cypher
MATCH (p:Person)-[:DIRECTED]->(m)
WHERE NOT (p)-[:ACTED_IN]->(m)
RETURN p, m
```

결과는 다음과 같습니다.

![Robert Zemeckis와 Forrest Gump의 노드](../../../../neo4j/getting-started/_images/robert-forrest.svg)

이는 쿼리가 `ACTED_IN`이 **아니라** `DIRECTED` 관계를 **통해서만** `Movie` 노드에 연결된 `Person` 노드를 찾기 때문입니다. `ACTED_IN` 관계 제한을 없애면 다음과 같습니다.

```cypher
MATCH (p:Person)-[:DIRECTED]->(m)
RETURN p, m
```

Tom Hanks는 영화 "Larry Crowne"을 감독**하면서** 출연**도** 했으므로, 결과에 Tom Hanks와 이 영화가 포함됩니다.

![Tom Hanks와 Robert Zemeckis의 노드, 그리고 Forrest Gump와 Larry Crowne 영화 노드](../../../../neo4j/getting-started/_images/tomrobert-movies.svg)

연산자의 전체 목록과 예제는 [Cypher → 불리언 연산자](https://neo4j.com/docs/cypher-manual/current/expressions/predicates/boolean-operators/)를 참고하세요.

## 값의 범위 {#_range_of_values}

예를 들어 특정 기간 안의 이벤트나 나이 값 등을 찾고 싶을 때, 숫자나 날짜의 특정 범위에 있는 데이터를 쿼리할 수 있습니다.

경력이 3년에서 7년 사이인 사람을 알고 싶다면 다음과 같이 합니다.

```cypher
MATCH (p:Person)
WHERE 3 <= p.yearsExperience <= 7
RETURN p
```

결과는 다음과 같습니다.

![Cypher 범위 필터링](../../../../neo4j/getting-started/_images/cypher-filter-ranges-arr.svg)

## 결과에 별칭 지정하기 {#_aliasing_results}

기본적으로 Cypher는 표 형식의 결과에서 레이블을 열 이름으로 반환합니다. 그러나 `AS`로 별칭을 사용하면 결과를 더 이해하기 쉽게 만들 수 있습니다.

예를 들어 표 형식의 결과에서 열 제목을 레이블 `p.name` 대신 `name`으로 하려면 다음과 같이 합니다.

```cypher
MATCH (p:Person)
RETURN p.name AS name
```

결과는 다음과 같습니다.

| `name` |
| --- |
| `"Keanu Reeves"` |
| `"Robert Zemeckis"` |
| `"Tom Hanks"` |
| `"Diana"` |
| `"Melissa"` |
| `"Dan"` |
| `"Sally"` |
| `"John"` |
| `"Jennifer"` |
| `"Joe"` |
| `"Mark"` |
| `"Ann"` |
| 행: 12 |

## 중복 피하기 {#_avoiding_duplication}

예를 들어 `IS_FRIENDS_WITH` 관계로 연결된 사람을 찾으려면 다음과 같이 합니다.

```cypher
MATCH (p:Person)-[:IS_FRIENDS_WITH]-(friend:Person)
RETURN friend.name;
```

결과는 다음과 같습니다.

| `friend.name` |
| --- |
| `"Joe"` |
| `"Jennifer"` |
| `"Ann"` |
| `"John"` |
| `"Jennifer"` |
| `"Sally"` |
| `"Jennifer"` |
| `"Melissa"` |
| `"Sally"` |
| `"John"` |
| `"Mark"` |
| `"Ann"` |
| `"Diana"` |
| `"Mark"` |
| `"Jennifer"` |
| `"Joe"` |
| `"Dan"` |
| `"Jennifer"` |
| 행: 18 |

일부 이름이 두 번 이상 나타난다는 점에 유의하세요. 예를 들어 "Sally"는 두 개의 `IS_FRIENDS_WITH` 관계로 두 사람과 연결되어 있으므로 두 번 나타납니다. 이를 피하려면 `RETURN` 뒤에 `DISTINCT`를 추가하세요.

```cypher
MATCH (p:Person)-[:IS_FRIENDS_WITH]->(friend:Person)
RETURN DISTINCT friend.name;
```

이제 결과는 다음과 같습니다.

| `friend.name` |
| --- |
| `"Sally"` |
| `"Melissa"` |
| `"John"` |
| `"Mark"` |
| `"Ann"` |
| `"Diana"` |
| `"Dan"` |
| 행: 7 |

## 정렬 {#_order}

결과를 정렬하려면 `RETURN` 절 뒤에 [`ORDER BY`](https://neo4j.com/docs/cypher-manual/current/clauses/order-by/) 절을 사용할 수 있습니다. 예를 들어 각 사람의 경력 연수를 내림차순으로 나열하려면 다음과 같이 합니다.

```cypher
MATCH (p:Person)
RETURN p.yearsExperience AS yearsExperience
ORDER BY yearsExperience DESC
```

결과는 다음과 같습니다.

| `yearsExperience` |
| --- |
| `null` |
| `null` |
| `null` |
| `null` |
| `null` |
| `null` |
| `null` |
| `null` |
| `6` |
| `5` |
| `5` |
| `4` |
| 행: 12 |

처음 8개 행의 결과가 `null`이라는 점에 유의하세요. 이는 반환된 모든 `Person` 노드에 `yearsExperience` 프로퍼티가 있는 것은 아니라는 뜻입니다.

내림차순으로 정렬할 때 `null`은 가능한 가장 큰 값으로 간주되므로 숫자 값보다 먼저 반환됩니다. 오름차순이었다면 `null` 값은 마지막에 나타납니다.

선택적으로 `WHERE`와 `IS NOT NULL`을 사용하여 `null` 값이 반환되지 않게 할 수 있습니다.

```cypher
MATCH (p:Person)
WHERE p.yearsExperience IS NOT NULL
RETURN p.yearsExperience AS yearsExperience
ORDER BY yearsExperience DESC
```

## 개수 제한 {#_limit}

반환되는 결과의 수를 제한하려면 `LIMIT`를 사용할 수 있습니다. 예를 들어 현재 예제 그래프에는 `Person` 노드가 12개 있는데 그중 3개만 가져오려면 다음과 같이 합니다.

```cypher
MATCH (p:Person)
RETURN p
LIMIT 3
```

결과는 다음과 같습니다.

| `p` |
| --- |
| `(:Person {born: 1964, name: "Keanu Reeves"})` |
| `(:Person {born: 1951, name: "Robert Zemeckis"})` |
| `(:Person {born: 1956, name: "Tom Hanks"})` |
| 행: 3 |

[`ORDER BY`](#_order)로 결과의 순서를 지정하지 않았으므로 쿼리는 그래프에 추가된 처음 세 개의 `Person` 노드를 가져옵니다. 무작위 결과를 얻으려면 쿼리에 `ORDER BY rand()`를 추가할 수 있습니다.

```cypher
MATCH (p:Person)
RETURN p
ORDER BY rand()
LIMIT 3
```

이제 이 쿼리를 실행할 때마다 무작위로 선택된 `Person` 노드 세 개를 얻습니다.

## 집계 {#_aggregate}

Cypher는 값의 집합에서 단일 값을 계산할 수 있는 여러 [집계 함수](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/)를 제공합니다.

집계 함수를 `RETURN` 절이나 `WITH` 절과 함께 사용하여 결과를 집계할 수 있습니다.

| 함수 | 설명 |
| --- | --- |
| [`avg()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-avg) | `INTEGER`, `FLOAT` 또는 `DURATION` 값 집합의 평균을 반환합니다. |
| [`collect()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-collect) | 표현식이 반환한 값이 들어 있는 리스트를 반환합니다. |
| [`count()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-count) | 값 또는 행의 개수를 반환합니다. |
| [`max()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-max) | 값 집합의 최댓값을 반환합니다. |
| [`min()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-min) | 값 집합의 최솟값을 반환합니다. |
| [`percentileCont()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-percentilecont) | 선형 보간을 사용하여 그룹에서 값의 백분위수를 반환합니다. |
| [`percentileDisc()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-percentiledisc) | 반올림 방법을 사용하여 그룹에서 주어진 백분위수에 가장 가까운 `INTEGER` 또는 `FLOAT` 값을 반환합니다. |
| [`stDev()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-stdev) | 그룹에서 주어진 값에 대해 모집단의 표본에 대한 표준 편차를 반환합니다. |
| [`stDevP()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-stdevp) | 그룹에서 주어진 값에 대해 전체 모집단에 대한 표준 편차를 반환합니다. |
| [`sum()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-sum) | INTEGER, FLOAT 또는 DURATION 값 집합의 합을 반환합니다. |

모든 집계 함수의 전체 목록과 예제는 [Cypher → 집계](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/)를 참고하세요.

## 풀기(UNWIND) {#_unwind}

살펴보거나 값을 분리하려는 리스트가 있을 때 Cypher는 [`UNWIND`](https://neo4j.com/docs/cypher-manual/current/clauses/unwind/) 함수를 제공합니다.

예를 들어 예제 그래프에서 "Graphs"나 "Query Languages"를 좋아하는 사람을 확인하려면 다음과 같이 합니다.

```cypher
WITH ['Graphs','Query Languages'] AS likedTech
UNWIND likedTech AS technology
MATCH (p:Person)-[r:LIKES]-(t:Technology {type: technology})
RETURN t.type, p.name AS people;
```

결과는 다음과 같습니다.

| `t.type` | `people` |
| --- | --- |
| `"Graphs"` | `"Diana"` |
| `"Graphs"` | `"Melissa"` |
| `"Graphs"` | `"Jennifer"` |
| `"Graphs"` | `"Mark"` |
| `"Query Languages"` | `"Diana"` |
| `"Query Languages"` | `"Melissa"` |
| `"Query Languages"` | `"Joe"` |
| 행: 7 |  |

[`collect()`](https://neo4j.com/docs/cypher-manual/current/functions/aggregating/#functions-collect) 함수를 사용하여 결과를 묶을 수 있습니다. 쿼리를 다음과 같이 다시 작성하면 됩니다.

```cypher
WITH ['Graphs','Query Languages'] AS likedTech
UNWIND likedTech AS technology
MATCH (p:Person)-[r:LIKES]-(t:Technology {type: technology})
RETURN t.type, collect(p.name) AS people;
```

결과가 더 깔끔해집니다.

| `t.type` | `people` |
| --- | --- |
| `"Graphs"` | `["Diana", "Melissa", "Jennifer", "Mark"]` |
| `"Query Languages"` | `["Diana", "Melissa", "Joe"]` |
| 행: 2 |  |

## 항목 수 {#_number_of_items}

요소의 리스트가 있으면 [`size()`](https://neo4j.com/docs/cypher-manual/current/functions/scalar/#functions-size) 함수로 리스트의 요소 수를 반환할 수도 있습니다.

예를 들어 그래프의 각 사람에게 친구가 몇 명 있는지 알고 싶다면 다음과 같이 합니다.

```cypher
MATCH (p:Person)-[:IS_FRIENDS_WITH]-(friend:Person)
RETURN p.name, size(collect(friend.name)) AS numberOfFriends;
```

`collect()` 함수가 `size()` 함수 **안에서** 사용된다는 점에 유의하세요. 이 함수 없이 `size(friend.name)`만 사용하면, 함수는 `friend.name` 프로퍼티의 문자열 값에 있는 문자 수를 셉니다. 여기서는 각 사람의 친구 수를 알고 싶은 것이므로, `collect()`는 모든 `friend.name` 값을 집계하는 집계 함수로 작동하고 `size()`는 그 개수를 숫자로 반환합니다.

결과는 다음과 같습니다.

| `p.name` | `numberOfFriends` |
| --- | --- |
| `"Diana"` | `1` |
| `"Melissa"` | `1` |
| `"Dan"` | `1` |
| `"Sally"` | `2` |
| `"John"` | `2` |
| `"Jennifer"` | `5` |
| `"Joe"` | `2` |
| `"Mark"` | `2` |
| `"Ann"` | `1` |
| 행: 9 |  |

또 하나 주목할 점은 관계에 방향을 추가하는 경우입니다.

```cypher
MATCH (p:Person)-[:IS_FRIENDS_WITH]->(friend:Person)
RETURN p.name, size(collect(friend.name)) AS numberOfFriends;
```

다른 결과를 얻습니다.

| `p.name` | `numberOfFriends` |
| --- | --- |
| `"John"` | `1` |
| `"Jennifer"` | `5` |
| `"Joe"` | `2` |
| `"Ann"` | `1` |
| 행: 4 |  |

이는 `IS_FRIENDS_WITH` 관계에 방향이 있기 때문입니다.

예를 들어 Jennifer는 `(mark)-[:IS_FRIENDS_WITH]->(jennifer)`가 아니라 Jennifer에서 Mark로 나가는 `IS_FRIENDS_WITH` 관계(즉 `(jennifer)-[:IS_FRIENDS_WITH]->(mark)`)를 통해 Mark와 연결되어 있습니다.

실제로 중요한 것은 Jennifer와 Mark가 친구라는 사실이므로 관계의 방향은 중요하지 않습니다. 그러나 이 정보를 그래프에 추가할 때는 관계에 [방향이 있어야 합니다](index.md#_relationship_directions). 반면 이를 쿼리할 때는 방향이 필요하지 않습니다.

반대 방향의 새 패턴(즉 `(mark)-[:IS_FRIENDS_WITH]->(jennifer)`)을 만드는 것이 구문상 잘못은 아니지만, "누가 누구와 친구인가?"라는 질문에 답하는 데 방향이 중요하지 않다면 중복 정보입니다. 그래서 무방향 관계를 사용하는 쿼리로 더 정확한 결과를 얻습니다.

## 계속 학습하기 {#_keep_learning}

Cypher에는 쿼리 결과를 다듬기 위한 다른 자료도 많습니다. 계속 학습하려면 다음 페이지를 참고하세요.

1. [조합된 쿼리](https://neo4j.com/docs/cypher-manual/current/queries/composed-queries/) → `UNION`, `WHEN`, `NEXT`를 사용하여 쿼리를 결합하고, 선형 조합과 서로 다른 쿼리 분기를 만드는 방법을 확인합니다.
2. [`SKIP`](https://neo4j.com/docs/cypher-manual/current/clauses/skip/) → 출력에 행을 포함하기 시작할 행을 정의합니다.
3. [표현식](https://neo4j.com/docs/cypher-manual/current/expressions/) → 값을 평가하는 데 사용할 수 있는 연산자와 표현식입니다.
4. [함수](https://neo4j.com/docs/cypher-manual/current/functions/) → 기존 Cypher 함수의 전체 목록입니다.
5. [인덱스](https://neo4j.com/docs/cypher-manual/current/indexes/) → 데이터 조회 속도를 높이는 전략입니다.
