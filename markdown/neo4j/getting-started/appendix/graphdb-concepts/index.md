<!-- 원문: https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 그래프 데이터베이스 개념 {#graphdb-concepts}

## 소개 {#_introduction}

이 가이드에서는 그래프 데이터베이스의 기초를 다룹니다.

Neo4j는 *프로퍼티 그래프* 데이터베이스 모델을 사용합니다. 그래프 데이터 구조는 **노드**(개별 객체)로 이루어지며, 노드는 **관계**로 연결될 수 있습니다. 아래는 세 개의 노드(원)와 세 개의 관계(화살표)가 있는 그래프의 그림입니다.

**그래프 구조의 개념**

![세 개의 노드가 있는 그래프 개념](../../../../../neo4j/getting-started/_images/graph_concept_three_nodes-arr.svg)

Neo4j 프로퍼티 그래프 데이터베이스 모델은 다음과 같이 구성됩니다.

- **노드**는 도메인의 엔터티(개별 객체)를 설명합니다.
- **노드**는 어떤 종류의 노드인지 정의(분류)하는 **레이블**을 0개 이상 가질 수 있습니다.
- **관계**는 *소스 노드*와 *대상 노드* 사이의 연결을 설명합니다.
- **관계**에는 항상 방향(한 방향)이 있습니다.
- **관계**에는 어떤 유형의 관계인지 정의(분류)하는 **타입**(하나의 타입)이 있어야 합니다.
- 노드와 관계는 자신을 더 자세히 설명하는 **프로퍼티**(키-값 쌍)를 가질 수 있습니다.

!!! note "Note"

    수학에서 그래프 이론은 그래프를 연구하는 학문입니다.

    그래프 이론에서는 다음과 같이 부르기도 합니다.

    - 노드는 정점(vertex) 또는 점(point)이라고도 합니다.
    - 관계는 간선(edge), 링크(link) 또는 선(line)이라고도 합니다.

## 예제 그래프 {#graphdb-example-graph}

아래의 예제 그래프는 프로퍼티 그래프의 기본 개념을 소개합니다.

**예제 그래프**

![간단한 그래프](../../../../../neo4j/getting-started/_images/graph_simple-arr.svg)

예제 그래프를 만들려면 Cypher 절 `CREATE`를 사용합니다.

```cypher
CREATE (:Person:Actor {name: 'Tom Hanks', born: 1956})-[:ACTED_IN {roles: ['Forrest']}]->(:Movie {title: 'Forrest Gump', released: 1994})<-[:DIRECTED]-(:Person {name: 'Robert Zemeckis', born: 1951})
```

## 노드 {#graphdb-node}

노드는 도메인의 *엔터티*(개별 객체)를 나타내는 데 사용됩니다.

가장 단순한 그래프는 관계가 없는 단일 노드입니다. 단일 노드로 이루어진 다음 그래프를 살펴보세요.

**노드**

![단일 노드 그래프](../../../../../neo4j/getting-started/_images/graph_single_node-arr.svg)

노드 레이블은 다음과 같습니다.

- `Person`
- `Actor`

프로퍼티는 다음과 같습니다.

- `name: Tom Hanks`
- `born: 1956`

이 노드는 다음 Cypher 쿼리로 만들 수 있습니다.

```cypher
CREATE (:Person:Actor {name: 'Tom Hanks', born: 1956})
```

### 노드 레이블 {#graphdb-labels}

레이블은 노드를 집합으로 묶어(분류하여) 도메인의 형태를 만들며, 특정 레이블이 있는 모든 노드는 같은 집합에 속합니다.

예를 들어 사용자를 나타내는 모든 노드에 `User` 레이블을 붙일 수 있습니다. 그러면 특정 이름을 가진 모든 사용자를 찾는 것처럼 사용자 노드에 대해서만 작업을 수행하도록 Neo4j에 요청할 수 있습니다.

레이블은 런타임에 추가하고 제거할 수 있으므로 노드의 일시적인 상태를 표시하는 데도 사용할 수 있습니다. `Suspended` 레이블은 정지된 은행 계좌를, `Seasonal` 레이블은 현재 제철인 채소를 나타내는 데 사용할 수 있습니다.

노드는 레이블을 0개부터 여러 개까지 가질 수 있습니다.

예제 그래프에서는 노드 레이블 `Person`, `Actor`, `Movie`를 사용해 노드를 설명(분류)합니다. 데이터의 다른 차원을 표현하기 위해 레이블을 더 추가할 수 있습니다.

다음 그래프는 여러 레이블을 사용하는 방법을 보여 줍니다.

**여러 레이블**

![여러 레이블](../../../../../neo4j/getting-started/_images/graphdb-simple-labels-multi-arr.svg)

## 관계 {#graphdb-relationship}

관계는 *소스 노드*와 *대상 노드*가 어떻게 연결되어 있는지 설명합니다. 노드가 자기 자신과 관계를 가질 수도 있습니다.

관계의 특징은 다음과 같습니다.

- *소스 노드*와 *대상 노드*를 연결합니다.
- 방향(한 방향)이 있습니다.
- 어떤 유형의 관계인지 정의(분류)하는 **타입**(하나의 타입)이 있어야 합니다.
- 관계를 더 자세히 설명하는 프로퍼티(키-값 쌍)를 가질 수 있습니다.

관계는 노드를 구조로 조직하여 그래프가 리스트, 트리, 맵, 복합 엔터티와 같은 형태를 띨 수 있게 합니다. 이러한 구조를 결합하면 더 복잡하고 풍부하게 상호 연결된 구조를 만들 수 있습니다.

**관계**

![관계 예제 그래프](../../../../../neo4j/getting-started/_images/graph_example_relationship-arr.svg)

관계 타입: `ACTED_IN`

프로퍼티는 다음과 같습니다.

- `roles: ['Forrest']`
- `performance: 5`

`roles` 프로퍼티의 값은 항목이 하나(`'Forrest'`)인 배열입니다.

이 관계는 다음 Cypher 쿼리로 만들 수 있습니다.

```cypher
CREATE ()-[:ACTED_IN {roles: ['Forrest'], performance: 5}]->()
```

!!! note "Note"

    관계를 만들려면 *소스 노드*와 *대상 노드*를 만들거나 참조해야 합니다.

관계에는 항상 방향이 있습니다. 그러나 방향이 유용하지 않은 곳에서는 방향을 무시할 수 있습니다. 즉, 데이터 모델을 제대로 설명하는 데 필요한 경우가 아니면 반대 방향으로 중복 관계를 추가할 필요가 없습니다.

노드는 자기 자신에 대한 관계를 가질 수 있습니다. `Tom Hanks`가 자기 자신을 안다(`KNOWS`)는 것은 다음과 같이 표현합니다.

**단일 노드에 대한 관계**

![자기 자신과의 관계](../../../../../neo4j/getting-started/_images/graphdb-nodes-and-rel-self-arr.svg)

### 관계 타입 {#graphdb-relationship-type}

관계에는 정확히 하나의 관계 타입이 있어야 합니다.

아래는 `Tom Hanks` 노드를 *소스 노드*로, `Forrest Gump`를 *대상 노드*로 하는 `ACTED_IN` 관계입니다.

**관계 타입**

![노드와 관계](../../../../../neo4j/getting-started/_images/graphdb-nodes-and-rel-arr.svg)

`Tom Hanks` 노드에는 *나가는* 관계가 있고 `Forrest Gump` 노드에는 *들어오는* 관계가 있음을 확인하세요.

## 프로퍼티 {#graphdb-properties}

프로퍼티는 노드와 관계에 데이터를 저장하는 데 사용되는 키-값 쌍입니다.

프로퍼티의 값 부분에는 다음과 같은 특징이 있습니다.

- `number`, `string`, `boolean`과 같은 여러 데이터 타입을 담을 수 있습니다.
- 예를 들어 문자열, 숫자 또는 불리언 값이 들어 있는 동종 리스트(배열)를 담을 수 있습니다.

**숫자**

```cypher
CREATE (:Example {a: 1, b: 3.14})
```

- 프로퍼티 `a`의 타입은 `integer`이고 값은 `1`입니다.
- 프로퍼티 `b`의 타입은 `float`이고 값은 `3.14`입니다.

**문자열과 불리언**

```cypher
CREATE (:Example {c: 'This is an example string', d: true, e: false})
```

- 프로퍼티 `c`의 타입은 `string`이고 값은 `'This is an example string'`입니다.
- 프로퍼티 `d`의 타입은 `boolean`이고 값은 `true`입니다.
- 프로퍼티 `e`의 타입은 `boolean`이고 값은 `false`입니다.

**리스트**

```cypher
CREATE (:Example {f: [1, 2, 3], g: [2.71, 3.14], h: ['abc', 'example'], i: [true, true, false]})
```

- 프로퍼티 `f`에는 값이 `[1, 2, 3]`인 배열이 들어 있습니다.
- 프로퍼티 `g`에는 값이 `[2.71, 3.14]`인 배열이 들어 있습니다.
- 프로퍼티 `h`에는 값이 `['abc', 'example']`인 배열이 들어 있습니다.
- 프로퍼티 `i`에는 값이 `[true, true, false]`인 배열이 들어 있습니다.

!!! tip "Tip"

    사용할 수 있는 데이터 타입에 대한 자세한 설명은 [Cypher 매뉴얼 → 값과 타입](https://neo4j.com/docs/cypher-manual/current/values-and-types/)을 참고하세요.

## 순회와 경로 {#graphdb-traversal}

순회는 "내 친구들이 좋아하지만 나는 아직 갖고 있지 않은 음악은 무엇인가?", "이 전원 공급 장치가 고장 나면 어떤 웹 서비스가 영향을 받는가?"와 같은 질문의 답을 찾기 위해 그래프를 쿼리하는 방법입니다.

그래프를 순회한다는 것은 어떤 규칙에 따라 관계를 따라가며 노드를 방문하는 것을 뜻합니다. 대부분의 경우 그래프의 일부만 방문합니다.

**경로 매칭**

아주 작은 예제 데이터베이스에서 Tom Hanks가 출연한 영화를 찾으려면, `Tom Hanks` 노드에서 순회를 시작해 노드에 연결된 `ACTED_IN` 관계를 따라가고, 그 결과로 `Movie` 노드 `Forrest Gump`에 도달합니다(검은색 선 참고).

![순회](../../../../../neo4j/getting-started/_images/graphdb-traversal-arr.svg)

순회 결과는 길이가 `1`인 경로로 반환될 수 있습니다.

![경로](../../../../../neo4j/getting-started/_images/graphdb-path-arr.svg)

가능한 가장 짧은 경로의 길이는 0입니다. 이 경로에는 단일 노드만 있고 관계는 없습니다.

단일 노드만 포함하는 경로의 길이는 `0`입니다.

**길이가 0인 경로**

![길이가 0인 경로](../../../../../neo4j/getting-started/_images/graphdb-path-zero-arr.svg)

관계 하나를 포함하는 경로의 길이는 `1`입니다.

**길이가 1인 경로**

![자기 자신으로 돌아오는 경로 예제](../../../../../neo4j/getting-started/_images/graphdb-path-example-loop-arr.svg)

## 스키마 {#graphdb-schema}

Neo4j의 [스키마](../../cypher/schema.md)는 인덱스와 제약을 가리킵니다.

Neo4j는 흔히 *스키마 선택적*(schema optional)이라고 설명되며, 이는 인덱스와 제약을 반드시 만들 필요는 없다는 뜻입니다. 스키마를 미리 정의하지 않고도 노드, 관계, 프로퍼티와 같은 데이터를 만들 수 있습니다. 인덱스와 제약은 성능이나 모델링상의 이점을 얻고자 할 때 도입할 수 있습니다.

## 인덱스 {#graphdb-indexes}

인덱스는 성능을 높이는 데 사용됩니다. 인덱스를 사용하는 예제는 [인덱스 사용하기](../../cypher/schema.md#_using_indexes)를 참고하세요. Cypher에서 인덱스를 다루는 방법에 대한 자세한 설명은 [Cypher 매뉴얼 → 인덱스](https://neo4j.com/docs/cypher-manual/current/indexes-for-search-performance/)를 참고하세요.

## 제약 {#graphdb-constraints}

제약은 데이터가 도메인의 규칙을 따르도록 하는 데 사용됩니다. 제약을 사용하는 예제는 [제약 사용하기](../../cypher/schema.md#_using_constraints)를 참고하세요. Cypher에서 제약을 다루는 방법에 대한 자세한 설명은 [Cypher 매뉴얼 → 제약](https://neo4j.com/docs/cypher-manual/current/constraints)을 참고하세요.

## 명명 규칙 {#graphdb-naming-conventions}

노드 레이블, 관계 타입, 프로퍼티(키 부분)는 대소문자를 구분합니다. 예를 들어 프로퍼티 `name`은 프로퍼티 `Name`과 다릅니다.

다음과 같은 명명 규칙을 권장합니다.

**명명 규칙**

| 그래프 엔터티 | 권장 스타일 | 예 |
| --- | --- | --- |
| 노드 레이블 | 파스칼 표기법(PascalCase) | `:vehicle_owner`가 아니라 `:VehicleOwner` |
| 관계 타입 | 대문자 스네이크 표기법(Screaming snake case) | `:ownsVehicle`이 아니라 `:OWNS_VEHICLE` |
| 프로퍼티 | 카멜 표기법(camelCase) | `first_name`이 아니라 `firstName` |

정확한 명명 규칙은 [Cypher 매뉴얼 → 명명 규칙과 권장 사항](https://neo4j.com/docs/cypher-manual/current/syntax/naming/)을 참고하세요.
