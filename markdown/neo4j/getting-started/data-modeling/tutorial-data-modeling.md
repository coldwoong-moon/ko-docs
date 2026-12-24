<!-- 원문: https://neo4j.com/docs/getting-started/data-modeling/tutorial-data-modeling/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 튜토리얼: 그래프 데이터 모델 만들기

이 튜토리얼은 데이터를 사용하려는 목적에 맞게 데이터를 모델링하는 방법을 이해하는 데 도움을 주기 위해 만들어졌습니다. 주요 자료로 [영화 예제 데이터셋](../appendix/example-data.md)을 사용합니다.

!!! tip "Tip"

    데이터 모델링의 기초에 대한 대화형 과정은 [GraphAcademy](https://graphacademy.neo4j.com/courses/modeling-fundamentals/?ref=docs)를 참고하세요.

## 도메인 정의하기 {#_define_the_domain}

이 튜토리얼에서는 [영화 예제 데이터셋](../appendix/example-data.md)을 사용하며, 도메인에는 영화, 영화에 출연하거나 영화를 감독한 사람, 영화를 평가한 사용자가 포함됩니다. 도메인에 대한 인사이트는 이러한 엔티티 간의 연결(관계)에서 찾을 수 있습니다.

## 사용 사례 정의하기 {#_define_the_use_case}

도메인을 정의했으면 애플리케이션의 사용 사례를 식별해야 합니다. 다시 말해, 어떤 질문에 답하려고 하나요?

**질문 목록**을 만들면 애플리케이션의 사용 사례를 식별하는 데 도움이 됩니다. 이 질문들은 애플리케이션에 무엇이 필요한지, 그래프에 어떤 데이터가 포함되어야 하는지 정의하는 데 도움이 됩니다.

이 튜토리얼에서 애플리케이션은 다음 질문에 답할 수 있어야 합니다.

- 영화에 출연한 사람은 누구인가요?
- 영화를 감독한 사람은 누구인가요?
- 어떤 사람이 출연한 영화는 무엇인가요?
- 영화를 평가한 사용자는 몇 명인가요?
- 영화에 출연한 사람 중 가장 어린 사람은 누구인가요?
- 어떤 사람이 영화에서 맡은 배역은 무엇인가요?
- imDB 기준으로 특정 연도에 평점이 가장 높은 영화는 무엇인가요?
- 어떤 배우가 출연한 드라마 영화는 무엇인가요?
- 영화에 평점 5점을 준 사용자는 누구인가요?

## 목적 정의하기 {#_define_the_purpose}

애플리케이션의 그래프 데이터 모델을 설계할 때는 데이터 모델과 인스턴스 모델이 모두 필요할 수 있습니다.

### 데이터 모델 {#_data_model}

데이터 모델은 도메인의 노드와 관계를 설명하며 레이블, 타입, 프로퍼티를 포함합니다. 데이터는 포함하지 않지만 사용 사례에 답하는 데 어떤 정보가 필요할 수 있는지 보여 줍니다.

이 단계에서는 [노코드 도구](data-modeling-tools.md)를 사용하여 계획을 시각화할 수 있습니다. 예를 들어 [Arrows.app](https://arrows.app)을 사용하면 노드 레이블, 관계 타입, 프로퍼티를 포함하는 데이터 모델의 초안을 작성할 수 있습니다.

![두 관계로 연결된 사람 노드와 영화 노드를 보여 주는 샘플 데이터 모델](../../../../neo4j/getting-started/_images/sample-data-model.svg)

예제 도메인과 초기 질문을 염두에 두고, 첫 번째 모델에 있어야 할 정보를 나열할 수 있습니다.

- 영화에 출연한 사람, 영화를 감독한 사람, 영화를 평가한 사람의 구분
- 어떤 평점이 주어졌는지, 몇 개나 있는지, 언제 제출되었는지
- 배우가 영화에서 맡은 배역과 배우의 나이
- 영화의 장르
- 기타

모델에서 레이블, 관계 타입, 프로퍼티 키는 특정 구문을 따른다는 점에 유의하세요. Cypher에서는 이를 식별자라고 하며, 문자열 값과 마찬가지로 대소문자를 구분합니다.

자세한 내용은 Cypher [스타일 가이드](https://neo4j.com/docs/cypher-manual/current/styleguide)를 참고하세요. 필수는 아니지만 다음을 권장합니다.

- 레이블은 대문자로 시작하고 CamelCase를 사용합니다(예: `Person`, `Movie`, `ImdbUser`).
- 관계 타입은 모두 대문자로 쓰고 밑줄 문자를 구분 기호로 사용합니다(예: `DIRECTED`, `ACTED_IN`).
- 노드나 관계의 프로퍼티 키는 대문자로 시작하지 **않으며** camelCase를 사용할 수 있습니다(예: `name`, `userID`).

!!! note "Note"

    초기 모델을 만드는 이 단계에서는 모델의 상위 수준 설계, 즉 엔티티가 어떻게 연결되는지에 집중하세요. [엔티티 정의하기](#_define_entities) 단계에서는 특정 정보를 그래프에 어떻게 배치할지(예: 노드, 관계, 프로퍼티 등)를 더 자세히 설명합니다.

### 인스턴스 모델 {#_instance_model}

인스턴스 모델은 실제 모델에 저장되고 처리되는 데이터를 표현한 것입니다. 인스턴스 모델을 사용하여 사용 사례에 대해 테스트할 수 있습니다.

인스턴스 모델을 만들려면 샘플 데이터가 있어야 하며 이를 [원하는 배포](https://neo4j.com/docs/deployment-options)에 로드해야 합니다. 현재 예제는 작지만 대표성이 있는 데이터셋입니다.

![title 프로퍼티가 있는 영화 노드와 사람 노드를 포함하는 샘플 데이터 모델](../../../../neo4j/getting-started/_images/instance-example.svg)

```cypher
CREATE (Apollo13:Movie {title: 'Apollo 13', tmdbID: 568, released: '1995-06-30', imdbRating: 7.6, genres: ['Drama', 'Adventure', 'IMAX']})
CREATE (TomH:Person {name: 'Tom Hanks', tmdbID: 31, born: '1956-07-09'})
CREATE (MegR:Person {name: 'Meg Ryan', tmdbID: 5344, born: '1961-11-19'})
CREATE (DannyD:Person {name: 'Danny DeVito', tmdbID: 518, born: '1944-11-17'})
CREATE (JackN:Person {name: 'Jack Nicholson', tmdbID: 514, born: '1937-04-22'})
CREATE (SleeplessInSeattle:Movie {title: 'Sleepless in Seattle', tmdbID: 858, released: '1993-06-25', imdbRating: 6.8, genres: ['Comedy', 'Drama', 'Romance']})
CREATE (Hoffa:Movie {title: 'Hoffa', tmdbID: 10410, released: '1992-12-25', imdbRating: 6.6, genres: ['Crime', 'Drama']})
```

!!! note "Note"

    여기서 사용하는 데이터는 [영화 예제 데이터셋](../appendix/example-data.md)에서 찾을 수 있으며, Browser 가이드와 Aura 가이드에서도 사용할 수 있습니다. 그러나 데이터 모델링을 연습하려면 Cypher를 사용하여 데이터를 수동으로 추가하는 것을 권장합니다.

## 엔티티 정의하기 {#_define_entities}

인스턴스 모델은 데이터가 노드, 관계, 프로퍼티로 어떻게 저장될지 미리 보는 데 도움이 됩니다. 다음 단계는 더 자세한 내용으로 모델을 다듬는 것입니다.

### 레이블 {#_labels}

애플리케이션 사용 사례의 주요 명사는 모델에서 노드로 표현되며 **노드 레이블**로 사용할 수 있습니다. 예를 들면 다음과 같습니다.

- 어떤 사람이 영화에 출연했나요?
- 영화를 평가한 사용자는 몇 명인가요?

따라서 초기 모델의 노드는 **Person**, **Movie**, **User**입니다. 모델을 만드는 것은 반복적인 과정이며 [리팩터링](tutorial-refactoring.md) 후에는 모델이 다르게 보일 수 있다는 점에 유의하세요.

!!! note "Note"

    레이블에 대한 자세한 내용은 [그래프 데이터베이스 개념](../appendix/graphdb-concepts/index.md#graphdb-labels)을 읽어 보세요.

### 노드 프로퍼티 {#_node_properties}

노드 프로퍼티는 다음과 같은 용도로 사용할 수 있습니다.

**앵커(쿼리를 시작할 위치)**

```cypher
MATCH (p:Person {name: 'Tom Hanks'})-[:ACTED_IN]-(m:Movie)
RETURN m
```

**그래프 순회(탐색)**

```cypher
MATCH (p:Person)-[:ACTED_IN]-(m:Movie {title: 'Apollo 13'})-[:RATED]-(u:User)
RETURN p,u
```

**쿼리에서 데이터 반환**

```cypher
MATCH (p:Person {name: 'Tom Hanks'})-[:ACTED_IN]-(m:Movie)
RETURN m.title, m.released
```

이러한 프로퍼티를 사용하면 사용 사례 질문에 답하기 위해 그래프에서 무엇이 필요한지 더 쉽게 시각화할 수 있습니다. 예를 들면 다음과 같습니다.

| 사용 사례 | 필요한 단계 | 쿼리 예제 |
| --- | --- | --- |
| 영화에 출연한 사람은 누구인가요? | • **title**로 영화를 검색합니다.<br>• 배우의 **name**을 반환합니다. | `MATCH (m:Movie {title:'Hoffa'})<-[r:ACTED_IN]-(p:Person)`<br>`RETURN p.name` |
| 영화를 감독한 사람은 누구인가요? | • **title**로 영화를 검색합니다.<br>• 감독의 **name**을 반환합니다. | `MATCH (m:Movie {title:'Hoffa'})<-[r:DIRECTED]-(p:Person)`<br>`RETURN p.name` |
| 어떤 사람이 출연한 영화는 무엇인가요? | • **name**으로 사람을 검색합니다.<br>• 영화의 **title**을 반환합니다. | `MATCH (p:Person {name:'Tom Hanks'})-[:ACTED_IN]->(m:Movie)`<br>`RETURN m.title` |
| 영화에 출연한 사람 중 가장 어린 사람은 누구인가요? | • **title**로 영화를 검색합니다.<br>• 배우의 **나이**를 평가합니다.<br>• 나이가 가장 어린 배우의 **name**을 반환합니다. | `MATCH (m:Movie {title:'Sleepless in Seattle'})<-[r:ACTED_IN]-(p:Person)`<br>`RETURN p.name, p.born`<br>`ORDER BY p.born DESC`<br>`LIMIT 1` |
| imDB 기준으로 특정 연도에 평점이 가장 높은 영화는 무엇인가요? | • 특정 연도에 **개봉한** 모든 영화를 검색합니다.<br>• **imDB 평점**을 평가합니다.<br>• 평점이 가장 높은 영화의 **title**을 반환합니다. | `MATCH (m:Movie {release:date('1995')})`<br>`RETURN m.title, m.imdbRating`<br>`ORDER BY m.imdbRating DESC`<br>`LIMIT 1` |

#### 고유 식별자 {#_unique_identifiers}

Cypher에서는 데이터가 완전히 같은 서로 다른 두 노드를 만들 수 있습니다. 그러나 데이터 관리와 모델 관점에서 서로 다른 노드에는 서로 다른 데이터가 들어 있어야 합니다. **고유 식별자**를 사용하면 모든 노드가 별개의 구별되는 엔티티가 되도록 할 수 있습니다.

초기 인스턴스 모델에서 `Movies` 노드에 설정된 프로퍼티는 다음과 같습니다.

- `Movie.title`(문자열)
- `Movie.tmdbID`(정수)
- `Movie.released`(날짜)
- `Movie.imdbRating`(0-10 사이의 소수)
- `Movie.genres`(문자열 리스트)

`Person` 노드에 설정된 프로퍼티는 다음과 같습니다.

- `Person.name`(문자열)
- `Person.tmdbID`(정수)
- `Person.born`(날짜)

`Movie` 노드 프로퍼티 `tmdbID`는 고유 식별자의 좋은 예입니다. 데이터베이스에 제목이 같은 서로 다른 영화가 있을 수 있지만, 이 프로퍼티는 서로 다르므로 고유 식별자로 기능하기 때문입니다.

!!! tip "Tip"

    고유성 제약을 사용하여 고유 식별자를 강제하는 것을 강력히 권장합니다. 이 주제에 대한 자세한 내용은 [Cypher → 프로퍼티 고유성 제약 만들기](https://neo4j.com/docs/cypher-manual/current/constraints/managing-constraints/#create-property-uniqueness-constraints)를 읽어 보세요.

### 관계 {#_relationships}

관계는 노드 간의 연결이며, 이러한 연결은 사용 사례에서 동사에 해당합니다.

- 어떤 사람이 영화에 출연했나요?
- 어떤 사람이 영화를 감독했나요?

언뜻 보면 연결은 간단해 보이지만, 연결의 미시적 설계와 거시적 설계는 그래프 성능에서 가장 중요한 요소라고 할 수 있습니다. 처음에는 "연결은 동사다"라는 관점에서 관계를 생각하는 것이 효과적이지만, 모델을 발전시키면서 배우게 될 다른 중요한 고려 사항도 있습니다.

#### 이름 지정 {#_naming}

Neo4j가 관련된 연결만 순회할 수 있도록 그래프의 관계에 좋은 이름(타입)을 선택하고 가능한 한 구체적으로 지정하는 것이 중요합니다.

예를 들어 일반적인 관계 타입(예: `CONNECTED_TO`)으로 두 노드를 연결하는 대신, 엔티티가 연결되는 방식을 더 구체적이고 직관적으로 나타내는 것이 좋습니다.

이 튜토리얼 샘플에서는 관계를 다음과 같이 정의할 수 있습니다.

- `ACTED_IN`
- `DIRECTED`

이러한 선택지를 사용하면 관계의 방향도 미리 계획할 수 있습니다.

#### 관계 방향 {#_relationship_direction}

모든 관계에는 방향이 있어야 합니다. 관계를 만들 때는 방향을 명시적으로 지정하거나 패턴의 왼쪽에서 오른쪽 순서로 추론되도록 해야 합니다.

예제 사용 사례에서 `ACTED_IN` 관계는 `Person` 노드에서 `Movie` 노드로 향하도록 만들어야 합니다.

![acted in 관계를 통해 영화 노드에 연결되는 사람 노드를 보여 주는 예제](../../../../neo4j/getting-started/_images/relationship-direction.svg)

모든 `ACTED_IN` 관계와 `DIRECTED` 관계를 추가하려면 다음 문을 사용할 수 있습니다.

```cypher
MATCH (TomH:Person {name:'Tom Hanks'})
MATCH (MegR:Person {name:'Meg Ryan'})
MATCH (DannyD:Person {name:'Danny DeVito'})
MATCH (JackN:Person {name:'Jack Nicholson'})
MATCH (Apollo13:Movie {title:'Apollo 13'})
MATCH (SleeplessInSeattle:Movie {title:'Sleepless in Seattle'})
MATCH (Hoffa:Movie {title:'Hoffa'})

MERGE (TomH)-[:ACTED_IN]->(Apollo13)
MERGE (TomH)-[:ACTED_IN]->(SleeplessInSeattle)
MERGE (MegR)-[:ACTED_IN]->(SleeplessInSeattle)
MERGE (DannyD)-[:ACTED_IN]->(Hoffa)
MERGE (DannyD)-[:DIRECTED]->(Hoffa)
MERGE (JackN)-[:ACTED_IN]->(Hoffa)
```

이제 그래프는 다음과 같이 보여야 합니다.

![이제 모든 사람 노드가 acted in 또는 directed 관계를 통해 영화 노드에 연결됨](../../../../neo4j/getting-started/_images/relationships-graph.svg)

!!! tip "Tip"

    언제든지 쿼리 `MATCH (n) RETURN n`을 사용하여 그래프가 어떻게 생겼는지 볼 수 있습니다.

#### 관계 프로퍼티 {#_relationship_properties}

관계의 프로퍼티는 두 노드가 관련되는 방식을 풍부하게 표현하는 데 사용됩니다. 두 노드가 관련되어 있다는 사실뿐만 아니라 **어떻게** 관련되어 있는지 알아야 할 때 관계 프로퍼티를 사용하여 관계를 더 자세히 정의할 수 있습니다.

예제 질문 "어떤 사람이 영화에서 맡은 배역은 무엇인가요?"는 `ACTED_IN` 관계의 `roles` 프로퍼티를 사용하여 물을 수 있습니다.

![role 프로퍼티가 있는 acted in 관계로 사람 노드가 영화 노드에 연결되는 방식을 보여 주는 예제](../../../../neo4j/getting-started/_images/relationship-roles.svg)

배역에 대한 정보는 검색하기 전에 그래프에 추가되어 있어야 한다는 점에 유의하세요. 이를 위해 다음 Cypher 문을 사용할 수 있습니다.

```cypher
MERGE (TomH)-[:ACTED_IN {roles:'Jim Lovell'}]->(Apollo13)
MERGE (TomH)-[:ACTED_IN {roles:'Sam Baldwin'}]->(SleeplessInSeattle)
MERGE (MegR)-[:ACTED_IN {roles:'Annie Reed'}]->(SleeplessInSeattle)
MERGE (DannyD)-[:ACTED_IN {roles:'Robert "Bobby" Ciaro'}]->(Hoffa)
MERGE (JackN)-[:ACTED_IN {roles:'Hoffa'}]->(Hoffa)
```

그런 다음 Tom Hanks가 Apollo 13에서 어떤 배역을 맡았는지 찾으려면 다음 문을 사용합니다.

```cypher
MATCH (p:Person {name:'Tom Hanks'})-[r:ACTED_IN]->(m:Movie {title:'Apollo 13'})
RETURN r.roles
```

새 관계 프로퍼티를 추가하면 이제 그래프는 다음과 같이 보여야 합니다.

![사람 노드와 영화 노드가 있는 그래프](../../../../neo4j/getting-started/_images/roles-graph.svg)

## 데이터 더 추가하기 {#_add_more_data}

이제 노드 간의 첫 번째 연결을 만들었으므로 그래프에 더 많은 정보를 추가할 차례입니다. 이렇게 하면 다음과 같은 더 많은 질문에 답할 수 있습니다.

- 영화를 평가한 사용자는 몇 명인가요?
- 영화에 평점 5점을 준 사용자는 누구인가요?

이러한 질문에 답하려면 그래프에 사용자와 그 평점에 대한 정보가 필요하며, 이는 데이터 모델이 변경됨을 의미합니다. `ACTED_IN` 관계의 `roles` 프로퍼티와 같은 새 데이터를 추가하면서 [초기 데이터 모델](#_data_model)이 이미 그 과정에서 업데이트되었다는 점에 유의하세요.

![그래프에 새 사용자 노드 추가](../../../../neo4j/getting-started/_images/updated-model.svg)

먼저 그래프에 사용자를 추가할 수 있습니다.

```cypher
MERGE (Sandy:User {name: 'Sandy Jones', userID: 1})
MERGE (Clinton:User {name: 'Clinton Spencer, userID: 2'})
```

!!! note "Note"

    사용자 정보를 `Person` 노드로 추가할 수도 있지만, 사용자는 `Movie` 노드와 관련되는 방식이 다르므로 배우나 감독과 분리하는 것이 좋습니다.

그런 다음 `rating` 프로퍼티가 있는 `RATED` 관계를 통해 `User` 노드를 `Movie` 노드에 연결합니다.

```cypher
MERGE (Sandy)-[:RATED {rating:5}]->(Apollo13)
MERGE (Sandy)-[:RATED {rating:4}]->(SleeplessInSeattle)
MERGE (Clinton)-[:RATED {rating:3}]->(Apollo13)
MERGE (Clinton)-[:RATED {rating:3}]->(SleeplessInSeattle)
MERGE (Clinton)-[:RATED {rating:3}]->(Hoffa)
```

이제 그래프는 다음과 같이 보여야 합니다.

![acted in, directed, rated 관계로 연결된 사람, 영화, 사용자 노드가 있는 그래프](../../../../neo4j/getting-started/_images/user-ratings.svg)

## 모델 테스트하기 {#_test_the_model}

작은 테스트 데이터 집합으로 그래프를 채워 데이터 모델을 구현한 후에는, 모든 [사용 사례](#_define_the_use_case)를 충족하는지 테스트해야 합니다.

예를 들어 사용 사례 "영화에 출연한 사람은 누구인가요?"를 테스트하려면 다음 쿼리를 실행할 수 있습니다.

```cypher
MATCH (p:Person)-[:ACTED_IN]-(m:Movie)
WHERE m.title = 'Sleepless in Seattle'
RETURN p.name
```

이것은 간단한 테스트 예제일 뿐입니다. 사용 사례를 검토하다 보면 테스트를 완료하기 위해 그래프에 추가해야 할 데이터가 더 떠오를 수 있습니다.

또한 사용 사례를 테스트하는 데 사용하는 Cypher 문이 올바른지 확인하세요. 잘못 작성된 쿼리 때문에 데이터 모델이 실패했다고 추정하게 될 수 있습니다.

예를 들어 테스트에서 잘못된 노드 레이블을 사용하면 데이터가 그래프에 존재하지 않는다고 생각하게 될 수 있습니다.

이 시점에서 그래프의 확장성과, 노드와 관계가 수백만 개인 그래프에서 같은 쿼리를 작성할 경우 [성능이 얼마나 좋을지](https://neo4j.com/docs/cypher-manual/current/planning-and-tuning/)도 고려하기 시작할 수 있습니다.

## 리팩터링 {#_refactoring}

다음 단계인 리팩터링은 그래프 테스트를 마친 후 조정하는 것입니다. 지침은 [튜토리얼: 그래프 데이터 모델 리팩터링하기](tutorial-refactoring.md)를 참고하세요.
