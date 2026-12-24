<!-- 원문: https://neo4j.com/docs/getting-started/data-modeling/versioning/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 버전 관리

데이터 모델을 [리팩터링](tutorial-refactoring.md)할 때마다 데이터 모델의 새 버전이 만들어집니다. 데이터 구조의 변경 사항을 추적하거나 현재 값과 과거 값을 보여 주는 것은 감사 목적, 추세 분석 등에 유용할 수 있습니다. 이 페이지에서는 시간에 따른 변경 사항을 추적하기 위해 데이터를 모델링할 수 있는 여러 방법을 개괄합니다.

## 엔티티 버전 관리 {#_versioning_of_entities}

관련 엔티티의 버전을 관리하여 데이터의 변경 사항을 추적할 수 있습니다. 이 전략은 다음이 필요할 때 유용합니다.

- 그래프에 있는 특정 엔티티(예: 노드)의 여러 버전에 접근하기(예: 제품이 시간에 따라 가졌던 여러 이름)
- 최신 버전만 검색하기(예: 제품의 현재 이름)

![시간에 따라 프로퍼티 값이 변경된 엔티티의 여러 버전을 보여 주는 그래프의 예](../../../../neo4j/getting-started/_images/versioned-entities.svg)

엔티티 버전 관리의 특징은 다음과 같습니다.

- 엔티티 `Product`는 명시적 관계를 통해 여러 버전에 연결됩니다.
- 엔티티 `Product`는 불변입니다. 여러 버전(`State` 노드)에 저장된 프로퍼티만 변경됩니다.
- `LATEST` 관계는 엔티티 `Product`를 가장 최근 버전(`State`)에 연결하며, 이 버전은 버전 2(`V2`)이기도 합니다.

### 장단점 {#_pros_and_cons}

| **장점** | **단점** |
| --- | --- |
| 모델링, 쿼리, 유지 관리가 간단합니다. | 노드를 업데이트하려면 `LATEST` 관계를 삭제하고, 엔티티와 최신 버전 사이에 새 관계를 만들어야 합니다. |
| 별도의 변환 없이도 최종 사용자가 명확하게 이해할 수 있습니다. | 최신 버전이 아닌 경우 검색하려는 버전이 무엇인지 알기 어려울 수 있으므로, 다른 버전 관리 패턴을 사용하지 않으면 제한적일 수 있습니다. |

### 쿼리 예제 {#_query_examples}

다음은 엔티티 버전 관리 전략에서 유용한 일반적인 쿼리의 예입니다.

**id가 '1'인 `Product`의 버전 2 이름 가져오기**

```cypher
MATCH (:Product {id:1})-[:V2]->(s:State)
RETURN s.name
```

**id가 '1'인 `Product`의 최신 버전 이름 가져오기**

```cypher
MATCH (:Product {id:1})-[:LATEST]->(s:State)
RETURN s.name
```

## 시간 기반 엔티티 버전 관리 {#_time_based_versioning_of_entities}

엔티티 버전 관리의 한 변형은 시간 기반 접근 방식입니다. 다음에 관심이 있을 때 유용합니다.

- **그래프 스냅샷**: 특정 시점에 유효한 그래프의 모든 요소(노드와 관계)를 검색합니다(예: 2023년 6월 12일 월요일에 구입할 수 있는 제품).
- **그래프 차이**: 타임스탬프가 다른 두 그래프 스냅샷을 비교합니다(예: 어떤 노드가 추가되고, 어떤 노드가 삭제되고, 어떤 노드가 그대로인지).
- **시간적 순회**: 특정 시점에 유효한 그래프의 요소(노드 또는 관계)만 순회하여 시간 기반 이벤트를 연결하는 관계의 시간 순서를 찾습니다(예: 정류소를 노드로 하고 그 사이에 이동 관계가 있는 자전거 공유 그래프).
- **그래프 이력**: 데이터 변경의 이력을 모델링합니다.

![시간 기반 엔티티 버전 관리의 예제 그래프](../../../../neo4j/getting-started/_images/time-based-entities.svg)

시간 기반 엔티티 버전 관리의 특징은 다음과 같습니다.

- 각 요소에는 전용 `validFrom`/`validTo` 시간 프로퍼티가 있습니다.
- 노드는 유효 기간이 겹치는 경우에만 관계를 공유할 수 있습니다.
- 정보가 중복될 수 있습니다.
- 그래프의 전체 이력을 사용할 수 있습니다.

### 장단점 {#_pros_and_cons_2}

| **장점** | **단점** |
| --- | --- |
| 모든 요소에는 그 요소가 유효한 시간 간격이 명확하게 정의되어 있습니다. | 노드의 상태가 변경되면 노드를 복제하고 새 유효 시간 간격을 할당해야 합니다. |
| 상태가 특정 요소에 묶여 있습니다(추가 관계가 필요하지 않음). | 노드를 업데이트하려면 새 노드/상태에 연결되는 새 관계를 만들고 그 관계에 새 유효 간격을 할당해야 합니다. |
| 모든 요소(또는 특정 시점에 유효한 요소만)를 집계할 수 있습니다. | 데이터 중복을 피할 수 없습니다. |

### 쿼리 예제 {#_query_examples_2}

다음은 시간 기반 엔티티 버전 관리 전략에서 유용한 일반적인 쿼리의 예입니다.

**`Product` Rice Cooker의 현재 가격 가져오기**

```cypher
MATCH (p:Product)
WHERE p.name = “Rice Cooker” AND p.validTo = ∞
RETURN p.price
```

**`Product` Rice Cooker의 11월 가격 가져오기**

```cypher
MATCH (p:Product)
WHERE p.name = “Rice Cooker”
AND datetime(p.validFrom) <= datetime(“November”) <= datetime(p.validTo)
RETURN p.price
```

**현재 제품 카탈로그와 가격 가져오기**

```cypher
MATCH ()-[r:HAS_PRODUCT]->(p)
WHERE r.validTo = ∞
RETURN p.name, p.price
```

## 연결 리스트 {#_linked_list}

연결 리스트는 객체의 순서가 중요할 때 유용할 수 있는 또 다른 모델링 전략입니다.

연결 리스트는 다음과 같은 경우에 유용합니다.

- 이벤트의 순서에 관심이 있는 경우(예: 은행 계좌에서 실행된 트랜잭션의 순서 가져오기)
- 요소 간의 관계를 기반으로 리스트에서 이전 요소와 다음 요소가 필요한 경우(예: 재생 목록의 다음 곡이 무엇인지, 또는 텍스트 문서에서 동작 실행 취소)

![버전 관리에 연결 리스트 모델 설계를 사용하는 것을 보여 주는 예제 그래프](../../../../neo4j/getting-started/_images/linked-list-versioning.svg)

연결 리스트의 특징은 다음과 같습니다.

- 엔티티 `Product`는 순서의 첫 번째 요소에 연결되며, 마지막 요소에도 연결될 수 있습니다.
- [엔티티 버전 관리](#_versioning_of_entities)와 마찬가지로 여기서도 엔티티 `Product`는 불변입니다.
- 순서의 각 요소는 `NEXT` 관계를 통해 다음 요소에 연결됩니다.

### 장단점 {#_pros_and_cons_3}

| **장점** | **단점** |
| --- | --- |
| 관계를 사용하여 다음/이전 요소를 가져오므로 효율적입니다. | 다른 버전 관리 패턴을 사용하지 않으면 매우 특정한 사용 사례로 제한됩니다. |
| 모델링과 유지 관리가 간단합니다. | 첫 번째나 마지막이 아닌 특정 버전을 찾기 어렵습니다. |
| 최종 사용자가 명확하게 이해할 수 있습니다. |  |

### 쿼리 예제 {#_query_examples_3}

다음은 연결 리스트 버전 관리 전략에서 유용한 일반적인 쿼리의 예입니다.

**이름이 "Professional chair"인 제품의 다음 이름 가져오기**

```cypher
MATCH (:State{name: “Professional chair”})-[:NEXT]->(s:State)
RETURN s.name
```

**id가 '1'인 제품의 이전 이름 가져오기**

```cypher
MATCH (:Product {id:1})-[:LAST]->(:State)<-[:NEXT]-(s:State)
RETURN s.name
```

## 타임라인 트리 {#_timeline_tree}

[모델링 설계](modeling-designs.md)에서 언급했듯이 타임라인 트리는 일반적인 모델링 설계입니다. 변경을 추적하려는 경우 유용한 전략이 될 수 있습니다. 이 예제에서 타임라인 구조는 연도부터 일까지 이어지며, 시간이 아닌 나머지 데이터 노드가 그래프의 중요한 데이터를 담는 노드입니다.

![연도로 나뉜 서로 다른 두 타임라인이 있는 그래프](../../../../neo4j/getting-started/_images/timeline-tree.svg)

### 쿼리 예제 {#_query_examples_4}

2012년 12월의 모든 구매와 같이 특정 기간에 발생한 모든 구매를 찾으려면, 타임라인 트리를 2012에서 December로 탐색한 다음 그 가지 아래에 연결된 리프 노드(자손이 없는 노드)에서 모든 것을 가져올 수 있습니다.

```cypher
MATCH (root:Timeline)-[:IN_YEAR]->(year:Year {value:2012})-[:IN_MONTH]->(month:Month {value:12})
WITH month
MATCH (month)-[:ON_DAY]->(day)
MATCH (purchase:Purchase)-[:OCCURRED]->(day)
RETURN purchase
```

## 결합된 접근 방식 {#_combined_approach}

각 기법에는 장단점이 있으므로, 일부 복잡한 사용 사례에서는 앞에서 언급한 모델링 기법을 하나 이상 결합해야 합니다.

올바른 조합은 구체적인 사용 사례에 따라 달라집니다. 쿼리 시간과 트랜잭션 빈도와 같은 요소도 고려해야 합니다.

![타임라인 트리를 결합한 더 복잡한 버전 관리 접근 방식의 예제 그래프](../../../../neo4j/getting-started/_images/combined-approach.svg)
