<!-- 원문: https://neo4j.com/docs/getting-started/data-modeling/tutorial-refactoring/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 튜토리얼: 그래프 데이터 모델 리팩터링하기

리팩터링은 데이터 모델과 그래프를 변경하는 과정입니다. 데이터 모델을 리팩터링해야 하는 주된 이유는 다음과 같습니다.

- 모델링한 그래프가 모든 사용 사례를 다루지 못합니다.
- 새로운 사용 사례가 생겼습니다.
- 사용 사례에 대한 Cypher가 특히 그래프가 확장될 때 최적의 성능을 내지 못합니다.

이러한 요구를 해결하기 위해 이 튜토리얼에서는 업데이트된 Cypher와 함께 리팩터링된 데이터 모델의 설계, 구현, 테스트 과정을 안내합니다.

## 사전 요구 사항 {#_pre_requisites}

이 튜토리얼은 [튜토리얼: 그래프 데이터 모델 만들기](tutorial-data-modeling.md)의 후속입니다. 진행하기 전에 거기서 만든 데이터 모델이 필요합니다.

원한다면 지금 처음부터 만들 수도 있습니다. 원하는 [배포 방법](https://neo4j.com/docs/deployment-options)을 선택하고 다음 코드를 사용하여 데이터를 추가하세요.

```cypher
CREATE (Apollo13:Movie {title: 'Apollo 13', tmdbID: 568, released: '1995-06-30', imdbRating: 7.6, genres: ['Drama', 'Adventure', 'IMAX']})
CREATE (TomH:Person {name: 'Tom Hanks', tmdbID: 31, born: '1956-07-09'})
CREATE (MegR:Person {name: 'Meg Ryan', tmdbID: 5344, born: '1961-11-19'})
CREATE (DannyD:Person {name: 'Danny DeVito', tmdbID: 518, born: '1944-11-17'})
CREATE (JackN:Person {name: 'Jack Nicholson', tmdbID: 514, born: '1937-04-22'})
CREATE (SleeplessInSeattle:Movie {title: 'Sleepless in Seattle', tmdbID: 858, released: '1993-06-25', imdbRating: 6.8, genres: ['Comedy', 'Drama', 'Romance']})
CREATE (Hoffa:Movie {title: 'Hoffa', tmdbID: 10410, released: '1992-12-25', imdbRating: 6.6, genres: ['Crime', 'Drama']})

MERGE (TomH)-[:ACTED_IN {roles:'Jim Lovell'}]->(Apollo13)
MERGE (TomH)-[:ACTED_IN {roles:'Sam Baldwin'}]->(SleeplessInSeattle)
MERGE (MegR)-[:ACTED_IN {roles:'Annie Reed'}]->(SleeplessInSeattle)
MERGE (DannyD)-[:DIRECTED]->(Hoffa)
MERGE (DannyD)-[:ACTED_IN {roles:'Robert "Bobby" Ciaro'}]->(Hoffa)
MERGE (JackN)-[:ACTED_IN {roles:'Hoffa'}]->(Hoffa)

CREATE (Sandy:User {name: 'Sandy Jones', userID: 1})
CREATE (Clinton:User {name: 'Clinton Spencer', userID: 2})

MERGE (Sandy)-[:RATED {rating:5}]->(Apollo13)
MERGE (Sandy)-[:RATED {rating:4}]->(SleeplessInSeattle)
MERGE (Clinton)-[:RATED {rating:3}]->(Apollo13)
MERGE (Clinton)-[:RATED {rating:3}]->(SleeplessInSeattle)
MERGE (Clinton)-[:RATED {rating:3}]->(Hoffa)
```

## 남아 있거나 새로 생긴 사용 사례 {#_remaining_or_new_use_cases}

특정 언어로 볼 수 있는 영화가 무엇인지 알고 싶다고 가정합니다.

이 질문에 답하려면 먼저 [튜토리얼: 그래프 데이터 모델 만들기](tutorial-data-modeling.md)에서 사용자 정보를 추가했을 때와 같은 방법으로 이 정보를 그래프에 추가해야 합니다. 그러나 새 데이터를 추가하면 중복의 위험이 생기고, 이는 다시 [그래프의 성능](#_performance_check)에 영향을 줍니다.

이 상황을 보여 주기 위해 'Movie' 노드에 새 프로퍼티 `languages`와 해당 값을 추가하세요.

```cypher
MATCH (Apollo13:Movie {title:'Apollo 13'})
MATCH (SleeplessInSeattle:Movie {title:'Sleepless in Seattle'})
MATCH (Hoffa:Movie {title:'Hoffa'})
SET Apollo13.languages = ['English']
SET SleeplessInSeattle.languages = ['English']
SET Hoffa.languages = ['English', 'Italian', 'Latin']
```

업데이트된 그래프는 다음과 같이 보여야 합니다.

![acted in 관계와 directed 관계로 연결된 사람 노드와 영화 노드가 있는 그래프](../../../../neo4j/getting-started/_images/movie-languages.svg)

영어로 된 모든 영화를 검색하려면 다음 쿼리를 실행하세요.

```cypher
MATCH (m:Movie)
WHERE 'English' IN m.languages
RETURN m.title
```

이 쿼리의 결과는 질문에 답하며 영화 "Apollo 13", "Sleepless in Seattle", "Hoffa"를 반환합니다.

**결과**

| `m.title` |
| --- |
| "Apollo 13" |
| "Sleepless in Seattle" |
| "Hoffa" |

이 쿼리는 모든 `Movie` 노드를 검색한 다음 `languages` 프로퍼티에 값 `English`가 포함되어 있는지 테스트합니다. 이것이 잘못된 것은 아니지만, 그래프가 확장되면 두 가지 문제가 발생할 수 있습니다.

- **쿼리를 수행하려면 모든 `Movie` 노드를 검색해야 함** → 그래프가 확장될수록 이렇게 데이터를 모델링하면 이러한 쿼리의 성능이 떨어집니다. 이를 피하는 대안은 [인덱스를 만드는 것](https://neo4j.com/docs/cypher-manual/current/indexes/search-performance-indexes/managing-indexes/#create-indexes)입니다.
- **`language` 프로퍼티의 같은 프로퍼티 값이 많은 `Movie` 노드(이 경우 모든 노드)에 중복됨** → 많은 노드가 같은 프로퍼티 값을 공유한다면, 이는 그 프로퍼티 값을 노드나 관계와 같은 새 엔티티로 만들 수 있다는 신호입니다.

이러한 문제의 해결책은 `languages` 프로퍼티를 노드로 리팩터링하고 새 관계로 `Movie` 노드에 연결하는 것입니다.

| 현재 | 리팩터링 후 |
| --- | --- |
| ![language 프로퍼티가 있는 Movie 노드](../../../../neo4j/getting-started/_images/language-before.svg) | ![in language 프로퍼티를 통해 language 노드에 연결된 Movie 노드](../../../../neo4j/getting-started/_images/language-after.svg) |

## 중복 데이터 제거하기 {#_eliminating_duplicated_data}

노드 프로퍼티 `languages`를 노드로 리팩터링하려면 다음 쿼리를 사용할 수 있습니다.

```cypher
MATCH (m:Movie)
WITH m, m.languages AS languages
UNWIND languages AS language
MERGE (l:Language {name: language})
MERGE (m)-[:IN_LANGUAGE]->(l)
REMOVE m.languages
```

쿼리를 나누어 보면 수행해야 할 작업은 다음과 같습니다.

1. `Movie` 노드의 `languages` 프로퍼티를 [`UNWIND`](https://neo4j.com/docs/cypher-manual/current/clauses/unwind/)하고 그 항목을 새 `Language` 노드로 바꿉니다.
2. `IN_LANGUAGE` 관계를 만들어 `Movie` 노드를 해당하는 `Language` 노드에 연결합니다.
3. `Movie` 노드에서 languages 프로퍼티를 제거합니다.

이제 그래프는 다음과 같이 보여야 합니다.

![English를 나타내는 새 language 노드가 있는 리팩터링된 그래프](../../../../neo4j/getting-started/_images/language-nodes.svg)

이 리팩터링 후에는 값이 "English"인 `Language` 노드가 하나만 있고 해당 영화가 거기에 연결되어 있어야 합니다. 이렇게 하면 그래프에서 많은 중복이 제거되고 그래프가 확장될 때 성능이 향상됩니다.

## 복잡한 데이터 다루기 {#_dealing_with_complex_data}

각 영화의 제작사에 대한 정보가 필요한 새로운 사용 사례가 생겼다고 가정합니다. 제작사에 대한 데이터의 일부에는 실제 주소가 포함되며, 이는 복잡한 데이터로 볼 수 있습니다.

`ProductionCompany` 노드와 `address` 프로퍼티를 만들어 이 정보를 그래프에 추가할 수 있습니다.

```cypher
CREATE (p:ProductionCompany {name:'Imagine Entertainment', country:'US', postalCode:90212, state:'CA', city:'Beverly Hills', address1:'10351 Santa Monica Blvd'})
MERGE (Apollo13:Movie {title:'Apollo 13'})
CREATE (p)-[:PRODUCED]->(Apollo13)
CREATE (jerseyFilms:ProductionCompany {name:'Jersey Films', country:'US', postalCode:90049, state:'CA', city:'Los Angeles', address1:'10351 Santa Monica Blvd'})
MERGE (hoffa:Movie {title:'Hoffa'})
CREATE (jerseyFilms)-[:PRODUCED]->(hoffa)
```

![영화 Apollo 13과 Hoffa를 새 제작사 노드에 연결하는 그래프](../../../../neo4j/getting-started/_images/producers.svg)

그러나 복잡한 데이터를 이런 방식으로 노드에 저장하는 것은 다음을 비롯한 여러 이유로 이롭지 않을 수 있습니다.

- **중복 데이터**: 같은 위치에 여러 제작사가 있을 수 있으며, 그러면 같은 정보가 여러 노드에 반복됩니다.
  - 예: [이전 단계](#_remaining_or_new_use_cases)에서는 모든 `Movie` 노드에 "English" 항목이 중복되지 않도록 'languages' 프로퍼티를 노드가 되도록 리팩터링했습니다.
- **과다 가져오기(over-fetching)**: 노드의 정보와 관련된 쿼리에서 한 범주의 노드를 불필요하게 더 많이 검색해야 합니다.
  - 예: California에 있는 제작사를 반환하려면 `state` 키에서 프로퍼티 값 `California`를 검색하기 위해 `ProductionCompany` 노드의 모든 프로퍼티를 스캔해야 합니다. 대신 `California` 노드가 있으면 이 정보로 가는 더 짧은 경로가 될 수 있고 필요한 것보다 많은 정보를 검색할 필요가 없습니다.
  - 또는 [인덱스를 만들](https://neo4j.com/docs/cypher-manual/current/indexes/search-performance-indexes/managing-indexes/#create-indexes) 수도 있습니다.

**데이터 모델링의 목표는 쿼리가 접근하는 그래프의 크기를 줄이는 것입니다.** 그래프에 중복 데이터가 많거나 쿼리가 여전히 데이터를 과다하게 가져온다면 모델을 다시 리팩터링해야 할 수 있습니다.

현재 모델에서는 여러 주소 프로퍼티가 있는 새 노드 레이블 `ProductionCompany`의 형태로 정보를 더 추가했습니다. 프로퍼티 값에 중복 데이터가 많이 들어 있는데, 이는 바람직하지 않습니다. 모델을 더 효율적으로 만들려면 중복된 키 값이 있는지 확인하고 이를 노드나 관계와 같은 다른 엔티티로 바꿀 수 있는지 살펴보세요.

이 경우 두 제작사 모두 California에 있으므로, 주(state)를 `State` 노드로 바꾸고 새 관계 `LOCATED_AT`을 통해 제작사에 연결할 수 있습니다.

![이제 제작사 노드에는 state 프로퍼티가 하나 줄었고 California를 나타내는 state 노드에 연결됨](../../../../neo4j/getting-started/_images/california.svg)

이 리팩터링 후에는 주를 기준으로 제작사를 검색하는 쿼리가 모든 `ProductionCompany` 노드에서 `ProductionCompany.state` 프로퍼티를 평가하는 대신 `State.name` 값을 기준으로 필터링할 수 있습니다.

복잡한 데이터를 처리하기 위해 그래프를 어떻게 리팩터링할지는 답하려는 질문과 그래프가 확장될 때의 쿼리 성능에 따라 달라집니다. 다음 단계는 그래프를 테스트하여 [성능을 측정](#_performance_check)하는 것입니다.

## 구체적인 관계 사용하기 {#_using_specific_relationships}

구체적인 관계는 특정 정보를 지속적으로 검색해야 하는 반복적인 사용 사례가 프로젝트에 있을 때 사용할 수 있는 리팩터링 전략입니다. 이를 사용할 때의 이점은 다음과 같습니다.

- 검색해야 하는 노드 수를 줄입니다.
- 쿼리 성능을 향상합니다.

1995년과 관련된 배우 정보를 자주 검색해야 한다고 가정합니다. 이를 위한 쿼리는 다음과 같을 수 있습니다.

```cypher
MATCH (p:Person)-[:ACTED_IN]-(m:Movie)
WHERE p.name = 'Tom Hanks' AND m.released STARTS WITH '1995'
RETURN DISTINCT m.title AS Movie
```

그러나 예를 들어 `ACTED_IN_1995`라는 구체적인 관계를 만들면, 같은 정보를 쿼리할 때 대신 다음과 같이 코드를 작성합니다.

```cypher
MATCH (p:Person)-[:ACTED_IN_1995]-(m:Movie)
WHERE p.name = 'Tom Hanks'
RETURN m.title AS Movie
```

이렇게 하면 쿼리가 Tom Hanks에 연결된 모든 `Movie` 노드를 검색하여 모든 `m.released` 프로퍼티를 읽을 필요 없이, 구체적인 관계 `ACTED_IN_1995`로 Tom Hanks와 연결된 노드의 제목만 검색합니다. 따라서 과다 가져오기를 피하고 쿼리 성능을 향상할 수 있습니다.

## 그래프 다시 테스트하기 {#_retest_the_graph}

그래프를 리팩터링한 후에는 [사용 사례](tutorial-data-modeling.md#_define_the_use_case)에 대한 모든 쿼리를 다시 살펴보고 리팩터링의 이점을 활용하도록 다시 작성할 수 있는 쿼리가 있는지 판단해야 합니다. 목록은 다음과 같습니다.

| 사용 사례 | 쿼리 예제 |
| --- | --- |
| 영화에 출연한 사람은 누구인가요? | `MATCH (p:Person)-[:ACTED_IN]->(m:Movie {title:'Hoffa'})`<br>`RETURN p` |
| 영화를 감독한 사람은 누구인가요? | `MATCH (p:Person)-[:DIRECTED]->(m:Movie {title:'Hoffa'})`<br>`RETURN p` |
| 어떤 사람이 출연한 영화는 무엇인가요? | `MATCH (p:Person {name:'Tom Hanks'})-[:ACTED_IN]->(m:Movie)`<br>`RETURN m` |
| 영화를 평가한 사용자는 몇 명인가요? | `MATCH (m:Movie {title: 'Apollo 13'})`<br>`` RETURN COUNT {(:User)-[:RATED]->(m)} AS `Number of reviewers` `` |
| 영화에 출연한 사람 중 가장 어린 사람은 누구인가요? | `MATCH (p:Person)-[:ACTED_IN]-(m:Movie)`<br>`WHERE m.title = 'Hoffa'`<br>`` RETURN  p.name AS Actor, p.born as `Year Born` ORDER BY p.born DESC LIMIT 1 `` |
| 어떤 사람이 영화에서 맡은 배역은 무엇인가요? | `MATCH (p:Person {name:'Tom Hanks'})-[a:ACTED_IN]->(m:Movie {title: 'Apollo 13'})`<br>`RETURN a.roles` |
| imDB 기준으로 특정 연도에 평점이 가장 높은 영화는 무엇인가요? | `MATCH (m:Movie)`<br>`WHERE m.released STARTS WITH '1995'`<br>`RETURN  m.title as Movie, m.imdbRating as Rating ORDER BY m.imdbRating DESC LIMIT 1` |
| 어떤 배우가 출연한 드라마 영화는 무엇인가요? | `MATCH (p:Person)-[:ACTED_IN]-(m:Movie)`<br>`WHERE p.name = 'Tom Hanks' AND`<br>`'Drama' IN m.genres`<br>`RETURN m.title AS Movie` |
| 영화에 평점 5점을 준 사용자는 누구인가요? | `MATCH (u:User)-[r:RATED]-(m:Movie)`<br>`WHERE m.title = 'Apollo 13' AND`<br>`r.rating = 5`<br>`RETURN u.name as Reviewer` |
| 영어로 된 영화는 무엇인가요? | `MATCH (m:Movie)`<br>`WHERE m.languages = 'English'`<br>`RETURN m.title as Movie in English` |

이를 고려하여 이제 리팩터링의 이점을 활용하기 위해 다시 작성해야 할 쿼리가 있는지 판단하고, 해당하는 경우 다시 작성해야 합니다. 예를 들어 사용 사례 "영어로 된 영화는 무엇인가요?"의 경우는 다음과 같습니다.

| 이전 쿼리 | 리팩터링 후 쿼리 |
| --- | --- |
| `MATCH (m:Movie)`<br>`WHERE m.languages = 'English'`<br>`RETURN m.title as Movie in English` | `MATCH (m:Movie)-[:IN_LANGUAGE]->(l:Language)`<br>`WHERE l.name = 'English'`<br>`RETURN m.title as Movie in English` |

### 성능 확인 {#_performance_check}

실제 애플리케이션, 특히 완전히 확장된 그래프에서 테스트할 때는 새 쿼리를 프로파일링하여 성능이 향상되는지 확인할 수도 있습니다. 이 튜토리얼의 예제와 같은 작은 인스턴스 모델에서는 큰 향상을 볼 수 없겠지만, 검색된 행 수의 차이는 볼 수 있습니다.

예를 들어 모든 `Person` 노드를 검색하는 쿼리의 데이터베이스 히트 수를 보려면 쿼리 앞에 [`PROFILE`](https://neo4j.com/docs/cypher-manual/current/planning-and-tuning/) 절을 추가해야 합니다.

```cypher
PROFILE MATCH (n:Person)
RETURN n
```

결과는 다음과 같아야 합니다.

![모든 사람 노드를 검색할 때의 데이터베이스 히트 수를 보여 주는 쿼리 계획이 표시된 Neo4j Aura 스크린샷](../../../../neo4j/getting-started/_images/query-plan.svg)

쿼리 튜닝과 계획에 대한 더 자세한 내용은 [Cypher 매뉴얼 → 실행 계획과 쿼리 튜닝](https://neo4j.com/docs/cypher-manual/current/planning-and-tuning/)에서 확인할 수 있습니다.

## 계속 학습하기 {#_keep_learning}

모델에 계속 수행할 수 있는 리팩터링의 대부분은 그래프의 용도를 바꾸거나 정보를 더 추가하는 것입니다.

GraphAcademy의 대화형 과정 [Graph Data Modeling Fundamentals](https://graphacademy.neo4j.com/courses/modeling-fundamentals/)를 따라 하면 `Person` 노드를 `Actor` 노드와 `Director` 노드로 분할하는 방법, `Movie` 노드 프로퍼티 `genre`를 노드로 바꾸는 방법, 그 밖의 리팩터링 전략에 대한 더 많은 예제를 볼 수 있습니다.
