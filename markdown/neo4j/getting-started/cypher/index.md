<!-- 원문: https://neo4j.com/docs/getting-started/cypher/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# Cypher란 무엇인가? {#cypher-intro}

!!! important "Important"

    이 페이지에서는 Cypher의 기초를 다룹니다. 전체 문서는 [Cypher 매뉴얼](https://neo4j.com/docs/cypher/)을 참고하세요.

**Cypher 쿼리의 시각적 표현**

![Cypher 배우기](../../../../neo4j/getting-started/_images/cypher-learning-arr.svg)

Cypher는 [GQL을 준수](https://neo4j.com/docs/cypher-manual/current/appendix/gql-conformance/)하는 Neo4j의 선언형 쿼리 언어입니다. [openCypher 프로젝트](http://openCypher.org)를 통해 오픈 소스로 제공되며, [SQL과 비슷](https://neo4j.com/docs/cypher-manual/current/introduction/cypher-overview/#_cypher_and_sql_key_differences)하지만 그래프에 최적화되어 있습니다.

직관적이고 자연어에 가까운 Cypher는 ASCII 아트 형태의 고유한 구문 설계를 바탕으로 패턴과 관계를 시각적으로 매칭하는 방법을 제공합니다.

```cypher
(:nodes)-[:ARE_CONNECTED_TO]->(:otherNodes)
```

소괄호는 `(:Nodes)`를 나타내고, 대괄호 `-[]->`는 `(:Nodes)` 사이의 관계를 나타냅니다. 이 쿼리 구문으로 그래프에 생성, 읽기, 업데이트, 삭제(CRUD) 작업을 수행할 수 있습니다.

!!! tip "Tip"

    Cypher로 쿼리해 보려면 설치가 필요 없는 무료 [Aura 인스턴스](https://neo4j.com/cloud/platform/aura-graph-database/)를 받으세요. 오른쪽 위의 학사모 아이콘을 사용하면 대화형 가이드에 접근할 수 있습니다. "Query fundamentals" 가이드에서 Cypher를 실습하며 입문할 수 있습니다.

## Cypher의 작동 방식 {#_how_does_cypher_work}

그래프는 [노드](#nodes)와 [관계](#relationships)로 이루어지며, 노드와 관계에는 [프로퍼티](#properties)가 할당될 수 있습니다. 노드와 관계로 단순한 패턴과 복잡한 패턴을 모두 표현하는 그래프를 만들 수 있습니다.

패턴 인식은 핵심적이고 근본적인 인지 과정입니다. Cypher에서는 패턴 매칭을 사용할 수 있으므로 학습 과정이 더 직관적입니다.

## Cypher 구문 {#cypher-syntax}

<https://www.youtube.com/embed/_dup3YOZSm8>

Cypher의 구성 요소는 자연어에 가깝고, 구문은 시각적으로 그래프처럼 보이도록 설계되었습니다.

**노드 4개와 관계 3개로 이루어진 그래프 예제**

![Cypher 소개 그래프](../../../../neo4j/getting-started/_images/cypherintro-graph1.svg)

이 그래프의 데이터를 말로 표현하면 다음과 비슷할 것입니다. *"Sally는 그래프를 좋아합니다. Sally는 John과 친구입니다. Sally는 Neo4j에서 일합니다."*

같은 정보를 Cypher로 작성하면 다음과 같습니다.

```cypher
(:Sally)-[:LIKES]->(:Graphs)
(:Sally)-[:IS_FRIENDS_WITH]->(:John)
(:Sally)-[:WORKS_FOR]->(:Neo4j)
```

이 쿼리로 정보를 Cypher의 핵심 요소인 노드와 관계로 바꿉니다.

### 노드 {#_nodes}

그래프의 주요 구성 요소는 노드와 관계입니다. 노드는 흔히 데이터 모델의 명사나 객체를 나타내는 데 사용됩니다. 앞의 예제에서는 `Sally`, `John`, `Graphs`, `Neo4j`가 노드입니다.

**노드의 시각적 표현**

![Cypher 소개 노드](../../../../neo4j/getting-started/_images/cypherintro-nodes.svg)

앞에서 언급했듯이 Cypher에서 노드는 소괄호 `(node)`로 표현됩니다. 괄호는 시각화에서 노드를 이루는 원을 나타냅니다.

#### 노드 레이블 {#_node_labels}

노드는 [레이블](#label)을 통해 묶을 수 있습니다. 레이블은 태그처럼 작동하며 쿼리에서 특정 유형의 엔터티를 지정할 수 있게 해 줍니다. 레이블은 Cypher가 노드를 구분하고 실행을 최적화하는 데 도움이 됩니다.

예제에서 `Sally`와 `John`은 모두 사람이므로 `Person` 레이블을, `Graphs`는 `Technology` 레이블을 가지며, `Neo4j`는 `Company`입니다.

**레이블로 묶은 노드. 이제 `Sally`, `John`, `Graphs`, `Neo4j`는 [프로퍼티](#cypher-properties)라는 점에 유의하세요.**

![Cypher 그래프 노드](../../../../neo4j/getting-started/_images/cypher-graph-nodes-arr.svg)

관계형 데이터베이스로 치면 SQL로 테이블의 특정 행을 참조하는 것과 같습니다. SQL로 `Person` 테이블에서 어떤 사람의 정보를 쿼리하듯이, Cypher에서는 `Person` 레이블로 그 정보를 쿼리할 수 있습니다.

!!! warning "Caution"

    Cypher가 일치하지 않는 노드 범주를 걸러 낼 수 있도록 레이블을 지정하지 않으면 쿼리는 데이터베이스의 모든 노드를 검사합니다. 매우 큰 그래프에서는 성능에 영향을 줄 수 있습니다.

#### 노드 변수 {#_node_variables}

쿼리의 일부에서 매칭한 노드를 쿼리의 뒷부분(예: [하위 절](https://neo4j.com/docs/cypher-manual/current/clauses/#reading-sub-clauses))에서 참조해야 한다면 **노드 변수**를 사용할 수 있습니다.

변수는 한 글자나 단어로 지을 수 있으며 소문자로 써야 합니다. 예를 들어 레이블이 `Person`인 모든 노드를 변수 `p`에 바인딩하려면 `(p:Person)`이라고 씁니다. 단어 전체를 변수로 사용하고 싶다면 `(person:Person)`도 똑같이 작동합니다.

**모든 Person 노드 가져오기**

```cypher
MATCH (p:Person)
RETURN p
```

### 관계 {#cypher-relationships}

그래프 데이터베이스에서 노드와 관계는 모두 일급 요소이며 동등한 가치를 가집니다. 관계형 데이터베이스에서 관계는 외래 키와 조인 테이블을 통해 암시될 뿐입니다.

Cypher에서 관계는 대괄호로 표현되며, 방향을 나타내는 화살표를 선택적으로 붙입니다(예: `(Node1)-[]->(Node2)`).

예제에서 노드를 연결하는 화살표는 노드 간의 관계를 나타냅니다.

**노드와 관계가 있는 그래프**

![Cypher 소개 그래프](../../../../neo4j/getting-started/_images/cypherintro-graph1.svg)

#### 관계의 방향 {#_relationship_directions}

관계에는 **항상** 방향이 있으며 화살표로 표시됩니다.

왼쪽에서 오른쪽으로 갈 수 있습니다.

```cypher
(p:Person)-[:LIKES]->(t:Technology)
```

오른쪽에서 왼쪽으로 갈 수도 있습니다.

```cypher
(p:Person)<-[:LIKES]-(t:Technology)
```

또는 무방향일 수도 있습니다(방향을 지정하지 **않은** 경우).

```cypher
MATCH (p:Person)-[:LIKES]-(t:Technology)
```

#### 무방향 관계 {#_undirected_relationships}

무방향 관계는 방향이 없다는 뜻이 아니라 **어느** 방향으로든 순회할 수 있다는 뜻입니다. 방향이 없는 관계를 **만들** 수는 없지만, 무방향으로 **쿼리**할 수는 있습니다(예제에서는 [`MATCH`](https://neo4j.com/docs/cypher-manual/current/clauses/match/) 절 사용).

쿼리를 잘못된 방향으로 작성하면 Cypher가 아무것도 반환하지 않으므로, 방향을 모를 때는 쿼리에 무방향 관계를 사용할 수 있습니다. 그러면 Cypher는 방향에 관계없이 지정한 관계 타입으로 연결된 **모든** 노드를 가져옵니다.

!!! note "Note"

    쿼리의 무방향 관계는 (방향마다 한 번씩) 두 번 순회되므로 같은 패턴이 두 번 반환됩니다. 이는 쿼리 성능에 영향을 줄 수 있습니다.

#### 관계 타입 {#_relationship_types}

레이블이 노드를 묶는 것과 비슷하게, 관계 타입은 관계를 분류하고 의미를 더합니다. 관계 타입에는 동사나 동사의 파생어를 사용하는 것이 모범 사례로 여겨집니다. 타입은 노드가 서로 어떻게 관련되는지를 설명합니다. 이렇게 하면 Cypher는 자연어와 거의 비슷해져서, 노드는 주어와 목적어(명사)가 되고 관계(동사)는 이들을 연결하는 서술어가 됩니다.

앞의 예제에서 관계 타입은 다음과 같습니다.

- `[:LIKES]`: Sally(노드)가 그래프(다른 노드)를 *좋아한다*는 것을 전달합니다.
- `[:IS_FRIENDS_WITH]`: Sally가 John과 *친구*라는 것을 전달합니다.
- `[:WORKS_FOR]`: Sally가 Neo4j에서 *일한다*는 것을 전달합니다.

!!! important "Important"

    관계 타입 앞에는 항상 콜론을 붙여야 한다는 점을 기억하세요. `(Person)-[LIKES]->(Technology)`라고 쓰면 `[LIKES]`는 관계 **타입**이 아니라 관계 **변수**를 나타냅니다. 이 경우 관계 타입이 선언되지 않았으므로, Cypher의 `RETURN` 절은 쿼리 결과를 가져오기 위해 모든 타입의 관계를 검색합니다.

#### 관계 변수 {#_relationship_variables}

노드와 같은 방식으로 관계에도 변수를 사용할 수 있습니다. 변수를 지정하고 나면 쿼리의 뒷부분에서 그 변수로 관계를 참조할 수 있습니다.

다음 예제를 살펴보세요.

```cypher
MATCH (p:Person)-[r:LIKES]->(t:Technology)
RETURN p,r,t
```

이 쿼리는 노드 레이블(`Person`에는 `p`, `Technology`에는 `t`)과 관계 타입(`:LIKES`에는 `r`) 모두에 변수를 지정합니다. 그러면 RETURN 절에서 변수(즉 `p`, `r`, `t`)를 사용해 바인딩된 엔터티를 반환할 수 있습니다.

결과는 다음과 같습니다.

**노드 변수와 관계 변수를 사용하는 예제 쿼리의 결과**

![Cypher 소개 변수](../../../../neo4j/getting-started/_images/cypherintro-variables.svg)

**결과**

| `p` | `r` | `t` |
| --- | --- | --- |
| `(:Person)` | `[:LIKES]` | `(:Technology)` |
| 행: 1 |  |  |

### 프로퍼티 {#cypher-properties}

프로퍼티는 추가 정보를 저장하는 데 사용되며, 노드와 관계 모두에 추가할 수 있고 다양한 데이터 타입을 가질 수 있습니다. 값과 타입의 전체 목록은 [Cypher 매뉴얼 → 값과 타입](https://neo4j.com/docs/cypher-manual/current/values-and-types/)을 참고하세요.

다음 예제에서 `sally`와 `john`은 **프로퍼티 값**이 "Sally"와 "John"인 `name` 프로퍼티를 가진 `Person` 노드의 [변수](#_node_variables)입니다.

**노드 프로퍼티와 관계 프로퍼티가 있는 그래프 예제**

![Cypher 소개 프로퍼티](../../../../neo4j/getting-started/_images/cypherintro-properties.svg)

이 정보를 그래프에 추가하려면 다음 쿼리를 사용합니다.

```cypher
CREATE (sally:Person {name:'Sally'})-[r:IS_FRIENDS_WITH]->(john:Person {name:'John'})
RETURN sally, r, john
```

프로퍼티는 중괄호(`{}`)로 감싸고, 키 뒤에는 콜론이 오며, 값은 작은따옴표나 큰따옴표로 감쌉니다.

이미 Sally와 John을 노드 레이블로 추가했지만 노드 프로퍼티로 바꾸고 싶다면 그래프를 리팩터링해야 합니다. 리팩터링은 [데이터 모델링](https://neo4j.com/docs/model)의 전략 중 하나이며, [이 튜토리얼](https://neo4j.com/docs/getting-started/data-modeling/graph-model-refactoring/)에서 자세히 알아볼 수 있습니다.

### Cypher의 패턴 {#cypher-patterns}

그래프 패턴 매칭은 Cypher의 핵심에 있습니다. 이는 선언적 패턴을 적용하여 그래프를 탐색하고, 설명하고, 그래프에서 데이터를 추출하는 데 사용되는 메커니즘입니다.

다음 예제를 살펴보세요.

```cypher
(sally:Person {name:'Sally'})-[l:LIKES]->(g:Technology {type: "Graphs"})
```

이 Cypher 코드는 하나의 패턴을 나타냅니다. `name` 프로퍼티가 *Sally*인 `Person` 노드가 `type` 프로퍼티가 *Graphs*인 `Technology` 노드와 `LIKES` 관계를 가진다는 것을 표현합니다.

키워드를 추가하여 **절**로 만들면 데이터베이스에 대한 여러 쿼리에서 이 패턴을 사용할 수 있습니다.

예를 들어 [`CREATE`](https://neo4j.com/docs/cypher-manual/current/clauses/create/) 절로 이 정보를 데이터베이스에 추가할 수 있습니다.

```cypher
CREATE (sally:Person {name: "Sally"})-[r:LIKES]->(t:Technology {type: "Graphs"})
```

이 데이터가 데이터베이스에 기록되면 다음 패턴으로 가져올 수 있습니다.

```cypher
MATCH (sally:Person {name: "Sally"})-[r:LIKES]->(t:Technology {type: "Graphs"})
RETURN sally,r,t
```

#### 패턴 변수 {#_pattern_variables}

노드 및 관계와 마찬가지로 패턴에도 변수를 사용할 수 있습니다. 앞의 예제에서 전체 패턴(`(Sally)-[:LIKES]->(Technology)`)을 변수(`p`)로 바꿀 수 있습니다.

```cypher
MATCH p = (sally:Person {name: "Sally"})-[r:LIKES]->(t:Technology {type: "Graphs"})
RETURN p
```

자세한 내용은 [Cypher 매뉴얼 → 패턴 → 구문과 의미 체계](https://neo4j.com/docs/cypher-manual/current/patterns/reference/)를 참고하세요.

## 계속 학습하기 {#_keep_learning}

Cypher 쿼리 작성을 더 배우고 싶다면 [Cypher 시작하기](intro-tutorial.md) 튜토리얼을 따라 해 보세요. [Cypher 매뉴얼](https://neo4j.com/docs/cypher-manual)에서는 다음에 대한 자세한 정보를 찾을 수 있습니다.

- [기본 쿼리](https://neo4j.com/docs/cypher-manual/current/queries/basic/)를 작성하는 방법과 데이터베이스에서 데이터를 읽는 데 사용할 수 있는 [절](https://neo4j.com/docs/cypher-manual/current/clauses/)
- [패턴](https://neo4j.com/docs/cypher-manual/current/patterns/)의 작동 방식과, 패턴을 사용해 그래프를 탐색하고 설명하며 그래프에서 데이터를 추출하는 방법
- Cypher에서 사용할 수 있는 [값과 타입](https://neo4j.com/docs/cypher-manual/current/values-and-types/) 및 [함수](https://neo4j.com/docs/cypher-manual/current/functions/)

### SQL에서 Cypher로 {#_from_sql_to_cypher}

SQL 경험이 있고 그래프 데이터베이스를 처음 접한다면, 주요 차이점과 그래프로의 전환에 대해 다음 자료를 참고할 수 있습니다.

- [Cypher와 SQL의 주요 차이점](https://neo4j.com/docs/cypher-manual/current/introduction/cypher-overview/#_cypher_and_sql_key_differences)
- [관계형 데이터베이스에서 그래프 데이터베이스로 전환하기](../appendix/graphdb-concepts/graphdb-vs-rdbms.md)
- [레퍼런스: Cypher와 SQL 비교](cypher-sql.md)
- [사용법: RDBMS에서 그래프로 가져오기](../data-import/relational-to-graph-import.md)
- [사용법: 관계형 데이터베이스에서 Neo4j로 가져오기](../data-import/relational-to-graph-import.md)
- [사용법: 관계형 데이터를 그래프로 모델링하기](../data-modeling/relational-to-graph-modeling.md)

### NoSQL에서 그래프로 {#_from_nosql_to_graphs}

NoSQL("Not only SQL") 시스템에 익숙하다면 그래프 데이터베이스로 [전환하는 방법](../appendix/graphdb-concepts/graphdb-vs-nosql.md)도 알아볼 수 있습니다.

### GraphAcademy {#_graphacademy}

[Cypher Fundamentals](https://graphacademy.neo4j.com/courses/cypher-fundamentals/) 과정에서 60분 만에 Cypher를 배우고 샌드박스로 연습할 수 있습니다.

### 기타 자료 {#_other_resources}

Cypher에 대한 지식을 넓히는 방법에 대한 더 많은 제안은 [자료](../appendix/getting-started-resources.md)를 참고하세요.

## 용어집 {#_glossary}

<a id="label"></a>레이블(label)
:   노드를 이름이 있고 인덱싱된 부분집합의 구성원으로 표시합니다. 노드에는 레이블을 0개 이상 할당할 수 있습니다.

<a id="labels"></a>레이블(labels)
:   레이블은 노드를 이름이 있고 인덱싱된 부분집합의 구성원으로 표시합니다. 노드에는 레이블을 0개 이상 할당할 수 있습니다.

<a id="node"></a>노드(node)
:   노드는 그래프 데이터 모델에서 엔터티 또는 개별 객체를 나타냅니다. 노드는 관계로 연결될 수 있고, 프로퍼티에 데이터를 담으며, 레이블로 분류됩니다.

<a id="nodes"></a>노드(nodes)
:   노드는 그래프 데이터 모델에서 엔터티 또는 개별 객체를 나타냅니다. 노드는 관계로 연결될 수 있고, 프로퍼티에 데이터를 담으며, 레이블로 분류됩니다.

<a id="relationship"></a>관계(relationship)
:   관계는 그래프 데이터 모델에서 노드 간의 연결을 나타냅니다. 관계는 소스 노드를 대상 노드에 연결하고, 프로퍼티에 데이터를 담으며, 타입으로 분류됩니다.

<a id="relationships"></a>관계(relationships)
:   관계는 그래프 데이터 모델에서 노드 간의 연결을 나타냅니다. 관계는 소스 노드를 대상 노드에 연결하고, 프로퍼티에 데이터를 담으며, 타입으로 분류됩니다.

<a id="property"></a>프로퍼티(property)
:   프로퍼티는 노드와 관계에 데이터를 저장하는 데 사용되는 키-값 쌍입니다.

<a id="properties"></a>프로퍼티(properties)
:   프로퍼티는 노드와 관계에 데이터를 저장하는 데 사용되는 키-값 쌍입니다.

<a id="cluster"></a>클러스터(cluster)
:   내결함성이나 읽기 확장성을 높이기 위해 함께 작동하는 여러 서버에 걸쳐 있는 Neo4j DBMS입니다. 클러스터의 데이터베이스는 클러스터의 서버 간에 복제되도록 구성할 수 있으며, 이를 통해 읽기 확장성이나 고가용성을 달성합니다.

<a id="clusters"></a>클러스터(clusters)
:   내결함성이나 읽기 확장성을 높이기 위해 함께 작동하는 여러 서버에 걸쳐 있는 Neo4j DBMS입니다. 클러스터의 데이터베이스는 클러스터의 서버 간에 복제되도록 구성할 수 있으며, 이를 통해 읽기 확장성이나 고가용성을 달성합니다.

<a id="graph"></a>그래프(graph)
:   일부 쌍이 관계로 연결된 노드 집합을 논리적으로 표현한 것입니다.

<a id="graphs"></a>그래프(graphs)
:   일부 쌍이 관계로 연결된 노드 집합을 논리적으로 표현한 것입니다.

<a id="schema"></a>스키마(schema)
:   노드와 관계에 대해 규정된 프로퍼티 존재 여부와 데이터 타입입니다.

<a id="schemas"></a>스키마(schemas)
:   노드와 관계에 대해 규정된 프로퍼티 존재 여부와 데이터 타입입니다.

<a id="database-schema"></a>데이터베이스 스키마(database schema)
:   노드와 관계에 대해 규정된 프로퍼티 존재 여부와 데이터 타입입니다.

<a id="indexes"></a>인덱스(indexes)
:   데이터베이스의 읽기 성능을 높이는 데이터 구조입니다. [지원되는 인덱스 범주에 대해 자세히 알아보세요](https://neo4j.com/docs/cypher-manual/current/indexes/).

<a id="indexed"></a>인덱싱됨(indexed)
:   데이터베이스의 읽기 성능을 높이는 데이터 구조입니다. [지원되는 인덱스 범주에 대해 자세히 알아보세요](https://neo4j.com/docs/cypher-manual/current/indexes/).

<a id="constraints"></a>제약(constraints)
:   제약은 데이터의 일관성과 신뢰성을 보장하는 데이터 모델링 규칙의 집합입니다. [Cypher에서 사용할 수 있는 제약을 확인하세요](https://neo4j.com/docs/cypher-manual/current/constraints/).

<a id="data-model"></a>데이터 모델(data model)
:   데이터 모델은 데이터베이스에서 정보를 구성하는 방식을 정의합니다. 좋은 데이터 모델은 데이터를 쿼리하고 이해하기 쉽게 해 줍니다. Neo4j에서 데이터 모델은 그래프 구조를 가집니다.

<a id="data-models"></a>데이터 모델(data models)
:   데이터 모델은 데이터베이스에서 정보를 구성하는 방식을 정의합니다. 좋은 데이터 모델은 데이터를 쿼리하고 이해하기 쉽게 해 줍니다. Neo4j에서 데이터 모델은 그래프 구조를 가집니다.
