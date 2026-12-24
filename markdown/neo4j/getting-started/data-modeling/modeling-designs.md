<!-- 원문: https://neo4j.com/docs/getting-started/data-modeling/modeling-designs/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 모델링 설계 {#modeling-designs}

이 페이지에서는 Neo4j에서 흔히 사용하는 그래프 데이터 모델링 패턴과 설계의 예를 소개합니다. 목적은 그래프 데이터 모델을 구축할 때 사용할 수 있는 선택지와, 알려진 전략을 프로젝트에 맞게 조정하는 방법을 개괄하는 것입니다.

## 중간 노드 {#_intermediate_nodes}

중간 노드(intermediary node)는 그래프에 있어야 하지만 초기 모델에 깔끔하게 들어맞지 않는 것처럼 보이는 데이터를 담는 노드입니다.

때로는 하나의 관계에 많은 정보를 담아야 합니다. 수학적 그래프에서는 이를 **하이퍼에지(hyperedge)**, 즉 셋 이상의 노드를 연결하는 관계로 해결할 수 있습니다. 이는 Neo4j에서 지원되지 않지만 중간 노드를 사용하여 해결할 수 있습니다.

예를 들어 회사에서 일하는 사람이 있고 그 사람의 역할에 대한 정보를 담아야 한다고 가정합니다.

![하나의 관계가 두 노드에 연결되는 하이퍼에지의 예](../../../../neo4j/getting-started/_images/hyperedge.svg)

수학적 그래프에서는 같은 `WORKED_AT` 관계를 사용하여 `Person` 노드를 `Role` 노드와 `Company` 노드 모두에 연결할 수 있습니다. 그러나 이는 Neo4j에서 지원되지 않습니다.

대신 `Role` 노드를 `WORKED_AT` 관계의 프로퍼티로 바꾸거나, `Person`, `Company`, `Role` 노드 사이에 **중간 노드**를 사용할 수 있습니다.

![Company 노드와 Role 노드 모두에 하나의 관계를 사용하는 대신 사용하는 방식](../../../../neo4j/getting-started/_images/refactored-hyperedge.svg)

이 새 그래프에서는 Patrick이 Acme 회사에서 일한다고 말하는 대신, Patrick에게 **고용 이벤트**가 있고 이것이 새 노드가 됩니다. 고용 이벤트는 고용 시작 날짜와 종료 날짜를 담으며, 다른 세 노드와 논리적으로 관련됩니다.

고용 이벤트는 추상적인 개념이지만, 관련된 추가 정보를 연결하는 좋은 방법입니다.

### 컨텍스트 공유하기 {#_sharing_context}

이전 예제를 확장한 이 버전에서는 이름이 David인 새 `Person` 노드가 추가되었습니다.

![고용 노드와 회사 노드 사이의 공유 컨텍스트를 보여 주는 그래프](../../../../neo4j/getting-started/_images/intermediate-nodes-employement-sharing-context-example.svg)

이 확장된 예제는 공통 이벤트(중간 노드)를 사용하여 여러 노드 간의 공유 컨텍스트를 보여 줄 수 있다는 점을 강조합니다. 구체적으로 이 예제에서 `Person` 노드는 `Role` 노드와 `Company` 노드를 통해 컨텍스트를 공유합니다. `Employment` 노드는 어떤 사람의 경력, 같은 `Company`에 있던 서로 다른 개인 간의 겹치는 기간, 같은 `Role`을 가졌던 사람과 같은 세부 정보를 추적하는 방법을 제공합니다.

추가된 고용 이벤트에는 각 개인이 특정 회사에서 일한 시기에 대한 정보가 들어 있으므로, 중간 노드를 사용하면 "같은 시기에 같은 회사에서 일한 사람은 누구인가요?"라는 질문에도 답할 수 있습니다. `MATCH` 절은 Patrick과 David가 모두 Acme에서 일했으며, 고용 이벤트가 2004년부터 2005년까지 겹치므로 그 기간에 동료였다는 것을 보여 줍니다.

```cypher
MATCH (p1:Person)-[w1:WORKED_AT]->(c:Company {name: "Acme"}),
      (p2:Person)-[w2:WORKED_AT]->(c)
WHERE p1 <> p2
  AND w1.startDate <= w2.endDate
  AND w2.startDate <= w1.endDate
RETURN p1.name AS Person1, p2.name AS Person2
ORDER BY Person1, Person2
```

### 데이터 공유하기 {#_sharing_data}

중간 노드는 데이터를 공유하는 방법을 제공하여 중복 정보를 줄임으로써 모델에 가치를 더할 수도 있습니다. 이 예제에서 Sarah는 Lucy에게 이메일을 보내면서 David와 Claire를 참조로 추가합니다. 각 이메일의 내용은 모든 관계의 프로퍼티입니다.

![Sarah 노드가 David와 Claire에게 testing이라는 메시지로 이메일을 보내는 예제 그래프](../../../../neo4j/getting-started/_images/sarah-email-before.svg)

대신 모델을 펼치면(fan out), 모든 관계에서 `content` 프로퍼티를 떼어 내어 중간 노드 `Email`로 바꿈으로써 중복을 줄일 수 있습니다.

![같은 프로퍼티를 중간 노드로 바꾸어 반복하지 않는 방법의 예](../../../../neo4j/getting-started/_images/sarah-email-after.svg)

프로퍼티 값 `content`를 하나의 `Email` 노드로 옮기면, 이전에 그 값을 가지고 있던 `User` 노드와의 관계를 통해 참조할 수 있습니다. 이제 중복이 없습니다.

### 데이터 정리하기 {#_organizing_data}

중간 노드는 구조를 정리하는 데도 도움이 될 수 있습니다. 이전 예제에서 Sarah는 같은 이메일 메시지를 여러 사람에게 보냈습니다. Sarah가 중간 노드를 사용하지 않고 더 많은 사람에게 더 많은 이메일 메시지를 보내면 그래프는 금세 다음과 같이 커집니다.

![Sarah라는 사용자가 다른 여러 사용자에게 이메일을 보낸 방식을 보여 주는 그래프](../../../../neo4j/getting-started/_images/sarah-emailed.svg)

모든 `EMAILED` 관계에 메시지 내용을 담은 프로퍼티가 포함되면, 중복 외에도 두 가지 다른 문제가 발생할 수 있습니다.

- **Sarah의 노드가 매우 조밀해짐**: Sarah가 참조(CC)를 포함하여 이메일을 보낼 때마다 Sarah의 노드에 관계가 하나씩 더 생깁니다.
- **이메일 내용을 검색하는 비용이 큼**: 데이터를 이렇게 모델링하면, 여러 'EMAILED' 관계에서 내용을 검색하여 Sarah의 수신자 네트워크에서 누가 특정 메시지를 받았는지 알아내는 비용이 매우 큽니다.

모델을 펼치고 각 이메일 메시지를 나타내는 중간 노드를 추가하면, 수신자 수와 관계없이 Sarah의 노드에는 이메일 메시지당 관계가 하나만 있습니다.

![Sarah가 다른 여러 사용자에게 보낸 이메일의 중간 노드가 있는 업데이트된 그래프](../../../../neo4j/getting-started/_images/sarah-emailed-intermediate.svg)

이 모델을 사용하면 이제 `content` 프로퍼티에 메시지 내용이 들어 있는 특정 `Email` 노드를 찾은 다음, `TO` 관계를 통해 어떤 사용자가 연결되어 있는지 확인하여 수신자를 찾을 수 있습니다.

두 모델 모두 모아서 검사하는(gather-and-inspect) 접근 방식을 사용하지만, 리팩터링 후에는 문제의 범위가 크게 줄어듭니다. 첫 번째 반복에서 특정 이메일을 받은 사람을 확인하려면 `EMAILED` 관계를 통해 Sarah에게 연결된 모든 사용자를 찾아야 합니다. 두 번째 반복에서는 올바른 `Email` 노드만 찾은 다음, 거기서 연결된 모든 수신자로 순회하면 됩니다.

요약하면, 데이터 모델링을 시작할 때는 중간 노드의 필요성을 인식하는 경우가 드물기 때문에, 리팩터링하는 동안 중간 노드의 쓰임새를 많이 발견하게 될 가능성이 높습니다.

## 연결 리스트 {#_linked_list}

연결 리스트(linked list)는 컴퓨터 과학에서 흔히 사용되며 객체의 순서가 중요할 때 특히 유용합니다. **단일 연결 리스트(simple-linked list)**에서는 각 노드가 다음 노드에만 연결됩니다.

![next 관계로 순서대로 연결된 Dr Who 에피소드](../../../../neo4j/getting-started/_images/simple-linked-list.svg)

**이중 연결 리스트(double-linked list)**에서는 각 노드가 다음 노드와 이전 노드 모두에 연결됩니다.

![next 관계와 previous 관계로 이중 연결된 Dr Who 에피소드](../../../../neo4j/getting-started/_images/double-linked-list.svg)

이중 연결 리스트는 관계 하나가 중복되고(하나가 다음이면 다른 하나는 이전이므로) Cypher에서 양방향 매칭도 가능하므로 권장되지 않습니다. 또한 관계 타입으로 동사를 사용하는 것이 일반적인 관행이지만, 연결 리스트에서는 대신 "next"나 "previous"와 같은 용어를 사용하여 순차적인 항목을 연결해도 괜찮습니다.

### 인터리브 연결 리스트 {#_interleaved_linked_list}

인터리브 리스트(interleaved list)는 시간순이 아니라 컨텍스트에 따라 항목 집합의 순서를 정하려는 경우에 사용합니다. 이 예제는 Dr. Who 에피소드의 연결 리스트와 인터리브 연결 리스트를 결합합니다.

![next 관계와 next in production 관계로 Dr Who 에피소드를 연결하는 인터리브 리스트의 예](../../../../neo4j/getting-started/_images/interleaved-list.svg)

TV 에피소드가 방영되는 순서는 제작되는 순서와 다른 경우가 많습니다. 이 예제에는 시즌 12의 Dr. Who 에피소드 다섯 개가 포함되어 있으며 다음을 보여 줍니다.

- `NEXT` 관계를 사용하고 단일 연결 리스트를 통해 나타낸 에피소드의 방영 순서
- `NEXT_IN_PRODUCTION` 관계를 사용하여 나타낸 에피소드의 제작 순서. 이 관계는 인터리브 연결 리스트를 만듭니다. 1, 3, 2, 5, 4 순서로 이어지므로 선형 리스트가 아닙니다.

관계가 상호 배타적이지 않으므로 이 예제는 이중 연결 리스트가 **아니라는** 점에 유의하세요.

### 연결 리스트의 헤드와 테일 {#_head_and_tail_of_a_linked_list}

연결 리스트를 다룰 때는 진입점으로 사용되는 "부모" 노드가 있는 경우가 많습니다. 부모는 거의 항상 적절한 이름의 관계를 사용하여 순서의 첫 번째 항목을 가리킵니다. 때로는 다른 관계가 리스트의 마지막 항목을 가리키기도 합니다.

이 예제에서는 순서상의 위치를 나타내는 `FIRST` 관계와 `LAST` 관계를 볼 수 있습니다.

![시즌 12의 Dr Who 에피소드 다섯 개로 이루어진 리스트](../../../../neo4j/getting-started/_images/head-tail-list.svg)

일부 구현에는 현재 관심 대상인 노드를 추적하는 데 사용하는 "진행" 포인터도 있습니다. 이는 다음과 같이 관계를 통해 수행할 수 있습니다.

![시즌 노드에서 나오는 latest aired 관계의 도움으로 가장 최근에 방영된 에피소드를 가리킴](../../../../neo4j/getting-started/_images/latest-aired.svg)

여기서 진행 포인터는 `LATEST_AIRED` 관계이며 가장 최근에 방영된 에피소드(즉, "The Ark in Space")를 보여 줍니다. `NEXT` 에피소드("The Sontaran Experiment")가 방영되면 현재 관계를 삭제하고 새 `LATEST_AIRED` 포인터를 만들어 관계를 업데이트하므로, 항상 현재 항목을 가리킵니다.
