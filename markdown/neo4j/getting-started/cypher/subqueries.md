<!-- 원문: https://neo4j.com/docs/getting-started/cypher/subqueries/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Cypher의 서브쿼리 {#neo4j-subqueries}

## 예제 그래프 다시 보기 {#recap}

모든 코드 예제는 앞에서 사용한 그래프 예제 중 하나를 이어서 사용하지만, 이 페이지의 쿼리를 위해 데이터를 조금 더 추가했습니다. 아래는 사람, 그들이 일하는 회사, 그들이 좋아하는 기술로 이루어진 새 그래프의 그림입니다.

`Company` 노드(빨간색)에서 일하고(`WORKS_FOR`) `Technology` 노드(초록색)를 좋아하는(`LIKES`) `Person` 노드(파란색)를 하나 더 추가했습니다. **Ryan**은 *Company Z*에서 일하고 **Python**을 좋아합니다. 이 데이터는 그래프의 오른쪽에서 찾을 수 있습니다.

다시 정리하면, 각 사람은 다른 사람과 여러 개의 `IS_FRIENDS_WITH` 관계를 가질 수도 있습니다.

**사람, 그들이 일하는 회사, 그들이 좋아하는 기술의 네트워크**

![사람과 기술 그래프](../../../../neo4j/getting-started/_images/people-technologies-graph-arr1.svg)

다음 Cypher 쿼리로 이 데이터세트를 만들 수 있습니다.

```cypher
CREATE (diana:Person {name: "Diana"})-[:LIKES]->(query:Technology {type: "Query Languages"})
CREATE (melissa:Person {name: "Melissa", twitter: "@melissa"})-[:LIKES]->(query)
CREATE (dan:Person {name: "Dan", twitter: "@dan", yearsExperience: 6})-[:LIKES]->(etl:Technology {type: "Data ETL"})<-[:LIKES]-(melissa)
CREATE (xyz:Company {name: "XYZ"})<-[:WORKS_FOR]-(sally:Person {name: "Sally", yearsExperience: 4})-[:LIKES]->(integrations:Technology {type: "Integrations"})<-[:LIKES]-(dan)
CREATE (sally)<-[:IS_FRIENDS_WITH]-(john:Person {name: "John", yearsExperience: 5, birthdate: "1985-04-04"})-[:LIKES]->(java:Technology {type: "Java"})
CREATE (john)<-[:IS_FRIENDS_WITH]-(jennifer:Person {name: "Jennifer", twitter: "@jennifer", yearsExperience: 5, birthdate: "1988-01-01"})-[:LIKES]->(java)
CREATE (john)-[:WORKS_FOR]->(xyz)
CREATE (sally)<-[:IS_FRIENDS_WITH]-(jennifer)-[:IS_FRIENDS_WITH]->(melissa)
CREATE (joe:Person {name: "Joe", birthdate: "1988-08-08"})-[:LIKES]->(query)
CREATE (mark:Person {name: "Mark", twitter: "@mark"})
CREATE (ann:Person {name: "Ann"})
CREATE (x:Company {name: "Company X"})<-[:WORKS_FOR]-(diana)<-[:IS_FRIENDS_WITH]-(joe)-[:IS_FRIENDS_WITH]->(mark)-[:LIKES]->(graphs:Technology {type: "Graphs"})<-[:LIKES]-(jennifer)-[:WORKS_FOR]->(:Company {name: "Neo4j"})
CREATE (ann)<-[:IS_FRIENDS_WITH]-(jennifer)-[:IS_FRIENDS_WITH]->(mark)
CREATE (john)-[:LIKES]->(:Technology {type: "Application Development"})<-[:LIKES]-(ann)-[:IS_FRIENDS_WITH]->(dan)-[:WORKS_FOR]->(abc:Company {name: "ABC"})
CREATE (ann)-[:WORKS_FOR]->(abc)
CREATE (a:Company {name: "Company A"})<-[:WORKS_FOR]-(melissa)-[:LIKES]->(graphs)<-[:LIKES]-(diana)
CREATE (:Technology {type: "Python"})<-[:LIKES]-(:Person {name: "Ryan"})-[:WORKS_FOR]->(:Company {name: "Company Z"})
```

## 서브쿼리 소개 {#cypher-filtering}

서브쿼리는 Neo4j 4.0에서 도입되었습니다.

사용 방법에 대한 자세한 정보는 [Cypher 매뉴얼 → 서브쿼리](https://neo4j.com/docs/cypher-manual/current/subqueries/)를 참고하세요.

Neo4j에서는 다음과 같은 유형의 서브쿼리를 사용할 수 있습니다.

- [`EXISTS` 서브쿼리](https://neo4j.com/docs/cypher-manual/current/syntax/expressions/#existential-subqueries)
- [`COUNT` 서브쿼리](https://neo4j.com/docs/cypher-manual/current/syntax/expressions/#count-subqueries)
- [`CALL {...}` 서브쿼리 절](https://neo4j.com/docs/cypher-manual/5/clauses/call-subquery/)
- [`CALL {...} IN TRANSACTIONS` 서브쿼리 절](https://neo4j.com/docs/cypher-manual/5/clauses/call-subquery/#subquery-call-in-transactions)
- [`COLLECT` 서브쿼리](https://neo4j.com/docs/cypher-manual/current/subqueries/collect/) *5.6에서 도입*

이 절에서는 `EXISTS`, `COUNT`, `CALL {...}` 서브쿼리를 다룹니다.

`CALL {...} IN TRANSACTIONS`를 사용하는 방법을 더 알아보려면, Neo4j 데이터베이스로 CSV 데이터를 가져오는 방법을 다루는 다음 튜토리얼의 코드 예제를 참고하세요.

- [CSV 파일 다루기](../data-import/csv-files.md)
- [`LOAD CSV`로 CSV 데이터 가져오기](../data-import/csv-import.md)

`COLLECT` 서브쿼리는 Neo4j 5.6에서 도입되었습니다. 이는 `DISTINCT`, `ORDER BY`, `LIMIT`, `SKIP`과 같은 추가 연산을 수행할 수 있도록 서브쿼리의 결과를 리스트로 모으는 새로운 종류의 서브쿼리입니다. `COLLECT` 서브쿼리는 마지막 `RETURN` 절이 필수라는 점에서 `COUNT` 서브쿼리 및 `EXISTS` 서브쿼리와 다릅니다. `COLLECT` 서브쿼리의 `RETURN` 절은 정확히 하나의 열을 반환해야 합니다.

## Cypher 서브쿼리 {#cypher-subqueries}

서브쿼리는 자체 범위 안에서 실행되는 Cypher 문의 집합입니다. 서브쿼리는 보통 자신을 둘러싼 바깥쪽 쿼리에서 호출됩니다.

서브쿼리에 대해 알아 두어야 할 중요한 사항은 다음과 같습니다.

- 서브쿼리는 `RETURN` 절의 변수가 가리키는 값을 반환합니다.
- 서브쿼리는 바깥쪽 쿼리에서 사용한 것과 같은 이름의 변수를 반환할 수 없습니다.
- 바깥쪽 쿼리의 변수는 서브쿼리에 명시적으로 전달해야 합니다.

서브쿼리는 중괄호(`{ }`)로 구분합니다.

***올바른 결과 얻기*** 장의 [*패턴으로 필터링하기*](results.md#filter-patterns) 절에서 패턴을 기준으로 필터링하는 방법을 배웠습니다. 예를 들어 다음 쿼리를 작성하면 Neo4j에서 일하는 사람의 친구를 찾을 수 있습니다.

```cypher
MATCH (p:Person)-[r:IS_FRIENDS_WITH]->(friend:Person)
WHERE exists((p)-[:WORKS_FOR]->(:Company {name: 'Neo4j'}))
RETURN p, r, friend
```

Neo4j Browser에서 이 쿼리를 실행하면 다음 그래프가 반환됩니다.

**그래프 형식의 출력**

![Neo4j에서 일하는 사람의 친구](../../../../neo4j/getting-started/_images/friends-of-neo4j.png.webp)

[Cypher 서브쿼리](https://neo4j.com/docs/cypher-manual/current/subqueries/)를 사용하면 더 강력하게 패턴을 필터링할 수 있습니다. `WHERE` 절에서 `exists` 함수를 사용하는 대신 `EXISTS` 서브쿼리를 사용할 수 있습니다. 앞의 예제는 다음 쿼리로 재현할 수 있습니다.

```cypher
MATCH (p:Person)-[r:IS_FRIENDS_WITH]->(friend:Person)
WHERE EXISTS {
  MATCH (p)-[:WORKS_FOR]->(:Company {name: 'Neo4j'})
}
RETURN p, r, friend
```

같은 결과를 얻으므로 좋지만, 지금까지는 더 많은 코드로 같은 일을 한 것뿐입니다!

다음으로 `WHERE` 절이나 `exists` 함수만으로 할 수 있는 것보다 더 강력하게 필터링하는 서브쿼리를 작성해 보겠습니다.

다음과 같이 가정합니다.

- 이름이 'Company'로 시작하는 회사에서 일하면서, 세 명 이상이 좋아하는 기술을 하나 이상 좋아하는 사람을 찾으려고 합니다.
- 그 기술이 무엇인지에는 관심이 없습니다.

이 질문에 답하기 위해 다음 쿼리를 시도할 수 있습니다.

```cypher
MATCH (person:Person)-[:WORKS_FOR]->(company)
WHERE company.name STARTS WITH "Company"
AND (person)-[:LIKES]->(t:Technology)
AND COUNT { (t)<-[:LIKES]-() } >= 3
RETURN person.name as person, company.name AS company;
```

이 쿼리를 실행하면 다음 출력이 나타납니다.

```text
Variable `t` not defined (line 4, column 25 (offset: 112))
"AND (person)-[:LIKES]->(t:Technology)"
                         ^
```

어떤 기술을 좋아하는 사람은 찾을 수 있지만, 변수 `t`가 `WHERE` 절의 범위에 없으므로 적어도 세 명의 다른 사람도 그 기술을 좋아하는지는 확인할 수 없습니다. 대신 두 `AND` 문을 `EXISTS` 서브쿼리 블록 안으로 옮기면 다음과 같은 쿼리가 됩니다.

```cypher
MATCH (person:Person)-[:WORKS_FOR]->(company)
WHERE company.name STARTS WITH "Company"
AND EXISTS {
  MATCH (person)-[:LIKES]->(t:Technology)
  WHERE COUNT { (t)<-[:LIKES]-() } >= 3
}
RETURN person.name as person, company.name AS company;
```

이제 쿼리를 성공적으로 실행할 수 있으며, 다음 결과가 반환됩니다.

| person | company |
| --- | --- |
| "Melissa" | "CompanyA" |
| "Diana" | "CompanyX" |

이 가이드의 첫 부분에 있는 그래프 시각화를 떠올려 보면, 이름이 'Company'로 시작하는 회사에서 일하는 다른 사람은 **Ryan**뿐입니다. Ryan이 좋아하는 `Technology`는 **Python**뿐이고 Python을 좋아하는 다른 사람이 세 명이 되지 않으므로, 이 쿼리에서 Ryan은 걸러졌습니다.

## 결과를 반환하는 서브쿼리 {#result-returning-subqueries}

지금까지는 서브쿼리를 사용해 결과를 걸러 내는 방법을 배웠지만, 이것만으로는 서브쿼리의 강력함이 충분히 드러나지 않습니다. 서브쿼리로 결과를 반환할 수도 있습니다.

Java를 좋아하거나 친구가 두 명 이상인 사람을 찾는 쿼리를 작성한다고 해 보겠습니다. 또한 결과를 생년월일의 내림차순으로 정렬하여 반환하려고 합니다. `UNION` 절과 `COUNT` 서브쿼리를 사용하면 이를 부분적으로 달성할 수 있습니다.

```cypher
MATCH (p:Person)-[:LIKES]->(:Technology {type: "Java"})
RETURN p.name AS person, p.birthdate AS dob
ORDER BY dob DESC

UNION

MATCH (p:Person)
WHERE COUNT { (p)-[:IS_FRIENDS_WITH]->() } > 1
RETURN p.name AS person, p.birthdate AS dob
ORDER BY dob DESC;
```

이 쿼리를 실행하면 다음 출력이 나타납니다.

| person | dob |
| --- | --- |
| "Jennifer" | 1988-01-01 |
| "John" | 1985-04-04 |
| "Joe" | 1988-08-08 |

올바른 사람들을 얻었습니다. 그러나 `UNION` 방식으로는 전체 행이 아니라 `UNION` 절별로만 결과를 정렬할 수 있습니다.

각 서브쿼리를 따로 실행하고 `collect()` 함수로 각 부분의 사람을 모으는 다른 방법을 시도할 수 있습니다. Java를 좋아하면서 친구도 두 명 이상인 사람이 있으므로, `RETURN` 절에 `DISTINCT` 연산자를 사용해 중복을 제거해야 합니다.

```cypher
// Find people who like Java
MATCH (p:Person)-[:LIKES]->(:Technology {type: "Java"})
WITH collect(p) AS peopleWhoLikeJava

// Find people with more than one friend
MATCH (p:Person)
WHERE COUNT { (p)-[:IS_FRIENDS_WITH]->() } > 1
WITH collect(p) AS popularPeople, peopleWhoLikeJava
WITH popularPeople + peopleWhoLikeJava AS people

// Unpack the collection of people and order by birthdate
UNWIND people AS p
RETURN DISTINCT p.name AS person, p.birthdate AS dob
ORDER BY dob DESC
```

이 쿼리를 실행하면 다음 출력을 얻습니다.

| person | dob |
| --- | --- |
| "Joe" | 1988-08-08 |
| "Jennifer" | 1988-01-01 |
| "John" | 1985-04-04 |

이 방법은 작동하지만, 쿼리의 각 부분을 다음 부분으로 계속 전달해야 하므로 작성하기가 더 어렵습니다.

[`CALL {...}`](https://neo4j.com/docs/cypher-manual/current/clauses/call-subquery/index.html) 절은 두 방법의 장점을 모두 제공합니다.

- UNION 방식으로 개별 쿼리를 실행하고 중복을 제거할 수 있습니다.
- 그런 다음 결과를 정렬할 수 있습니다.

`CALL {...}` 절을 사용한 쿼리는 다음과 같습니다.

```cypher
CALL {
	MATCH (p:Person)-[:LIKES]->(:Technology {type: "Java"})
	RETURN p

	UNION

	MATCH (p:Person)
	WHERE COUNT { (p)-[:IS_FRIENDS_WITH]->() } > 1
	RETURN p
}
RETURN p.name AS person, p.birthdate AS dob
ORDER BY dob DESC;
```

이 쿼리를 실행하면 다음 출력을 얻습니다.

| person | dob |
| --- | --- |
| "Joe" | 1988-08-08 |
| "Jennifer" | 1988-01-01 |
| "John" | 1985-04-04 |

쿼리를 더 확장하여 이 사람들이 좋아하는 기술과 그들의 친구를 반환할 수 있습니다. 다음 쿼리는 이를 수행하는 방법을 보여 줍니다.

```cypher
CALL {
	MATCH (p:Person)-[:LIKES]->(:Technology {type: "Java"})
	RETURN p

	UNION

	MATCH (p:Person)
	WHERE COUNT { (p)-[:IS_FRIENDS_WITH]->() } > 1
	RETURN p
}
WITH p,
     [(p)-[:LIKES]->(t) | t.type] AS technologies,
     [(p)-[:IS_FRIENDS_WITH]->(f) | f.name] AS friends

RETURN p.name AS person, p.birthdate AS dob, technologies, friends
ORDER BY dob DESC;
```

| person | dob | technologies | friends |
| --- | --- | --- | --- |
| "Joe" | 1988-08-08 | ["Query Languages"] | ["Mark", "Diana"] |
| "Jennifer" | 1988-01-01 | ["Graphs", "Java"] | ["Sally", "Mark", "John", "Ann", "Melissa"] |
| "John" | 1985-04-04 | ["Java", "Application Development"] | ["Sally"] |

서브쿼리의 결과에 집계 함수를 적용할 수도 있습니다. 다음 쿼리는 Java를 좋아하거나 친구가 두 명 이상인 사람 중 가장 어린 사람과 가장 나이 많은 사람을 반환합니다.

```cypher
CALL {
	MATCH (p:Person)-[:LIKES]->(:Technology {type: "Java"})
	RETURN p

	UNION

	MATCH (p:Person)
	WHERE COUNT { (p)-[:IS_FRIENDS_WITH]->() } > 1
	RETURN p
}
RETURN min(p.birthdate) AS oldest, max(p.birthdate) AS youngest
```

| oldest | youngest |
| --- | --- |
| 1985-04-04 | 1988-08-08 |

## 요약 {#_summary}

`EXISTS {}` 서브쿼리로 복잡한 필터링 패턴을 작성하는 방법과, `CALL {}` 절로 결과를 반환하는 서브쿼리를 실행하는 방법을 살펴보았습니다.
