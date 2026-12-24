<!-- 원문: https://docs.ragas.io/en/stable/concepts/test_data_generation/rag/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG용 테스트셋 생성

RAG 애플리케이션에서 사용자가 애플리케이션을 통해 문서 집합과 상호 작용할 때, 시스템이 마주할 수 있는 쿼리의 패턴은 다양합니다. 먼저 RAG 애플리케이션에서 마주할 수 있는 여러 유형의 쿼리를 이해해 보겠습니다.

## RAG의 쿼리 유형

```mermaid
graph TD
    A[Queries] --> B[Single-Hop Query]
    A --> C[Multi-Hop Query]

    B --> D1[Specific Query]

    B --> E1[Abstract Query]

    C --> F1[Specific Query]

    C --> G1[Abstract Query]
```

### 단일 홉 쿼리(Single-Hop Query)

단일 홉 쿼리는 관련 답변을 제공하기 위해 단일 문서나 출처에서 정보를 검색하면 되는 단순한 질문입니다. 답에 도달하는 데 한 단계만 필요합니다.

**예(구체적인 쿼리):**

- “What year did Albert Einstein publish the theory of relativity?”(Albert Einstein은 몇 년에 상대성 이론을 발표했나요?)

이는 해당 정보가 담긴 문서에서 한 번만 검색하면 답할 수 있는, 구체적이고 사실에 기반한 질문입니다.

**예(추상적인 쿼리):**

- “How did Einstein’s theory change our understanding of time and space?”(Einstein의 이론은 시간과 공간에 대한 우리의 이해를 어떻게 바꾸었나요?)

이 쿼리도 여전히 하나의 개념(상대성 이론)을 가리키지만, 원본 자료로부터 더 추상적이거나 해석적인 설명이 필요합니다.

### 다중 홉 쿼리(Multi-Hop Query)

다중 홉 쿼리는 여러 단계의 추론을 거치며 둘 이상의 출처에서 정보를 필요로 합니다. 시스템은 정확한 답변을 생성하기 위해 여러 문서에서 정보를 검색하고 이를 서로 연결해야 합니다.

**예(구체적인 쿼리):**

- “Which scientist influenced Einstein’s work on relativity, and what theory did they propose?”(어떤 과학자가 Einstein의 상대성 연구에 영향을 주었고, 그 과학자는 어떤 이론을 제안했나요?)

이 쿼리에 답하려면 시스템이 Einstein에게 영향을 준 과학자와 구체적인 이론에 대한 정보를 모두, 어쩌면 서로 다른 두 출처에서 검색해야 합니다.

**예(추상적인 쿼리):**

- “How have scientific theories on relativity evolved since Einstein’s original publication?”(Einstein의 최초 발표 이후 상대성에 관한 과학 이론은 어떻게 발전해 왔나요?)

이 추상적인 쿼리에는 이론의 발전에 대한 폭넓고 해석적인 응답을 구성하기 위해, 시간의 흐름과 여러 출처에 걸친 다수의 정보를 검색해야 합니다.

### RAG에서 구체적인 쿼리와 추상적인 쿼리 비교

- **구체적인 쿼리:** 명확하고 사실에 기반한 검색에 초점을 맞춥니다. RAG에서의 목표는 구체적인 질문을 직접 다루는 관련성 높은 정보를 하나 이상의 문서에서 검색하는 것입니다.

- **추상적인 쿼리:** 더 폭넓고 해석적인 응답이 필요합니다. RAG에서 추상적인 쿼리는 단순한 사실이 아니라 더 높은 수준의 추론, 설명, 의견이 담긴 문서에서 정보를 끌어오도록 검색 시스템에 요구합니다.

단일 홉과 다중 홉 모두에서, 구체적인 쿼리와 추상적인 쿼리의 구분은 정밀성(구체적)과 더 폭넓은 아이디어의 종합(추상적) 중 어디에 초점을 둘지 결정함으로써 검색과 생성 과정의 모습을 좌우합니다.

쿼리의 유형이 다르면 합성에 필요한 컨텍스트도 다릅니다. 이 문제를 해결하기 위해 Ragas는 테스트셋 생성에 지식 그래프 기반 접근 방식을 사용합니다.

## 지식 그래프 만들기

주어진 문서 집합에서 여러 유형의 쿼리를 만들어 내고자 할 때, 가장 큰 과제는 LLM이 쿼리를 만들 수 있도록 올바른 청크나 문서의 집합을 식별하는 것입니다. 이 문제를 해결하기 위해 Ragas는 테스트셋 생성에 지식 그래프 기반 접근 방식을 사용합니다.

<figure markdown="span">
  ![knowledge graph creation](../../../../ragas/_static/imgs/kg_rag.png.webp){width="auto"}
  <figcaption>지식 그래프 만들기</figcaption>
</figure>


지식 그래프는 다음 구성 요소를 사용해 만듭니다.

### 문서 분할기

문서를 청크로 나누어 계층적 노드를 형성합니다. 청크로 나눌 때는 여러 분할기를 사용할 수 있습니다. 예를 들어 재무 문서의 경우 손익 계산서, 대차 대조표, 현금 흐름표 같은 섹션을 기준으로 문서를 나누는 분할기를 사용할 수 있습니다. 도메인과 관련된 섹션을 기준으로 문서를 나누는 [사용자 지정 분할기]()를 직접 작성할 수도 있습니다.

#### 예제

```python
from ragas.testset.graph import Node

sample_nodes = [
    Node(
        properties={
            "page_content": "Einstein's theory of relativity revolutionized our understanding of space and time. It introduced the concept that time is not absolute but can change depending on the observer's frame of reference."
        }
    ),
    Node(
        properties={
            "page_content": "Time dilation occurs when an object moves close to the speed of light, causing time to pass slower relative to a stationary observer. This phenomenon is a key prediction of Einstein's special theory of relativity."
        }
    ),
]
sample_nodes
```
출력:
```bash
[Node(id: 4f6b94, type: , properties: ['page_content']),
 Node(id: 952361, type: , properties: ['page_content'])]
```

```mermaid
graph TD
    A[Node: 4f6b94] -.-> |Properties| A1[page_content]

    B[Node: 952361] -.-> |Properties| B1[page_content]
```

### 추출기

각 노드에서 노드 간 관계를 설정하는 데 쓸 수 있는 정보를 추출하기 위해 여러 추출기를 사용합니다. 예를 들어 재무 문서의 경우 회사 이름 같은 엔티티를 추출하는 엔티티 추출기, 각 노드에 있는 중요한 핵심 구절을 추출하는 핵심 구절 추출기 등을 사용할 수 있습니다. 도메인과 관련된 정보를 추출하는 사용자 지정 추출기를 직접 작성할 수도 있습니다.

추출기는 `LLMBasedExtractor`를 상속하는 LLM 기반이거나 `Extractor`를 상속하는 규칙 기반일 수 있습니다.

#### 예제

지식 그래프의 샘플 노드가 있다고 하겠습니다. `NERExtractor`를 사용해 노드에서 개체명을 추출할 수 있습니다.

```python
from ragas.testset.transforms.extractors import NERExtractor

extractor = NERExtractor()
output = [await extractor.extract(node) for node in sample_nodes]
output[0]
```
추출기의 유형과 추출된 정보로 이루어진 튜플을 반환합니다.

```bash
('entities', ['Einstein', 'theory of relativity', 'space', 'time', "observer's frame of reference"])
```

추출된 정보를 노드에 추가해 보겠습니다.

```python
_ = [
    node.properties.update({key: val}) for (key, val), node in zip(output, sample_nodes)
]
sample_nodes[0].properties
```

출력:
```bash
{'page_content': "Einstein's theory of relativity revolutionized our understanding of space and time. It introduced the concept that time is not absolute but can change depending on the observer's frame of reference.", 
'entities': ['Einstein', 'theory of relativity', 'space', 'time', 'observer']}
```

```mermaid
graph TD
    A[Node: 4f6b94] -.-> |Properties| A1[page_content]
    A -.-> |Properties| A2[entities]

    B[Node: 952361] -.-> |Properties| B1[page_content]
    B -.-> |Properties| B2[entities]
```


### 관계 빌더

추출된 정보는 노드 간 관계를 설정하는 데 사용됩니다. 예를 들어 재무 문서의 경우 노드에 있는 엔티티를 바탕으로 노드 간 관계를 설정할 수 있습니다.
도메인과 관련된 정보를 바탕으로 노드 간 관계를 설정하는 [사용자 지정 관계 빌더]()를 직접 작성할 수도 있습니다.

#### 예제

```python
from ragas.testset.graph import KnowledgeGraph
from ragas.testset.transforms.relationship_builders.traditional import (
    JaccardSimilarityBuilder,
)

kg = KnowledgeGraph(nodes=sample_nodes)
rel_builder = JaccardSimilarityBuilder(
    property_name="entities",
    key_name="PER",
    new_property_name="entity_jaccard_similarity",
)
relationships = await rel_builder.transform(kg)
relationships
```
출력:
```bash
[Relationship(Node(id: 4f6b94) <-> Node(id: 952361), type: jaccard_similarity, properties: ['entity_jaccard_similarity'])]
```
두 노드가 모두 같은 엔티티 "Einstein"을 가지고 있으므로, 엔티티 유사도를 바탕으로 노드 간 관계가 설정됩니다.

```mermaid
graph TD
    A[Node: 4f6b94] -.-> |Properties| A1[page_content]
    A -.-> |Properties| A2[entities]

    B[Node: 952361] -.-> |Properties| B1[page_content]
    B -.-> |Properties| B2[entities]

    A ===|entity_jaccard_similarity| B
```

이제 작업을 더 쉽게 해 주는 `transform`과 위의 구성 요소를 사용해 지식 그래프를 만드는 방법을 알아보겠습니다.

### 변환(Transforms)

지식 그래프를 만드는 데 사용하는 모든 구성 요소를 하나의 `transform`으로 결합한 다음, 이를 지식 그래프에 적용해 지식 그래프를 만들 수 있습니다. 변환은 지식 그래프에 순서대로 적용되는 구성 요소의 목록으로 이루어집니다. 구성 요소의 병렬 처리도 다룰 수 있습니다. 지식 그래프에 변환을 적용할 때는 `apply_transforms` 메서드를 사용합니다.

#### 예제
위의 구성 요소와 `transform`을 사용해 위의 지식 그래프를 만들어 보겠습니다.
```python
from ragas.testset.transforms import apply_transforms

transforms = [extractor, rel_builder]

apply_transforms(kg, transforms)
```


일부 구성 요소를 병렬로 적용하려면 `Parallel` 클래스로 감싸면 됩니다.

```python
from ragas.testset.transforms import KeyphraseExtractor, NERExtractor
from ragas.testset.transforms import apply_transforms, Parallel

tranforms = [Parallel(KeyphraseExtractor(), NERExtractor()), rel_builder]

apply_transforms(kg, transforms)
```


지식 그래프가 만들어지면 그래프를 순회해 여러 유형의 쿼리를 생성할 수 있습니다. 예를 들어 “Compare the revenue growth of Company X and Company Y from FY2020 through FY2023”(2020 회계연도부터 2023 회계연도까지 회사 X와 회사 Y의 매출 성장을 비교하세요)이라는 쿼리를 생성하려면, 그래프를 순회해 2020 회계연도부터 2023 회계연도까지 회사 X와 회사 Y의 매출 성장에 대한 정보가 담긴 노드를 찾으면 됩니다.

## 시나리오 생성

이제 어떤 유형의 쿼리든 생성할 수 있도록 올바른 컨텍스트를 만들어 내는 데 쓸 지식 그래프가 있습니다. 많은 사용자가 RAG 시스템과 상호 작용할 때, 이들은 페르소나(예: 시니어 엔지니어, 주니어 엔지니어 등), 쿼리 길이(짧음, 긺 등), 쿼리 스타일(격식체, 비격식체 등)에 따라 쿼리를 다양한 방식으로 표현할 수 있습니다. 이 모든 시나리오를 다루는 쿼리를 생성하기 위해 Ragas는 테스트셋 생성에 시나리오 기반 접근 방식을 사용합니다.

테스트셋 생성의 각 `Scenario`는 다음 매개변수의 조합입니다.

- 노드: 쿼리를 생성하는 데 사용하는 노드입니다
- 쿼리 길이: 원하는 쿼리의 길이로, 짧음, 중간, 긺 등이 될 수 있습니다.
- 쿼리 스타일: 쿼리의 스타일로, 웹 검색, 채팅 등이 될 수 있습니다.
- 페르소나: 사용자의 페르소나로, 시니어 엔지니어, 주니어 엔지니어 등이 될 수 있습니다. (곧 제공 예정)

<figure markdown="span">
  ![Scenario in Test Generation](../../../../ragas/_static/imgs/scenario_rag.png.webp){width="auto"}
  <figcaption>테스트 생성의 시나리오</figcaption>
</figure>


### 쿼리 합성기

`QuerySynthesizer`는 단일 쿼리 유형에 대해 여러 시나리오를 생성하는 역할을 합니다. `generate_scenarios` 메서드는 단일 쿼리 유형에 대한 시나리오를 생성하는 데 사용합니다. `generate_sample` 메서드는 단일 시나리오에 대한 쿼리와 참조 답변을 생성하는 데 사용합니다. 예제로 이해해 보겠습니다.

#### 예제

앞의 예제에서 엔티티 유사도를 바탕으로 서로 관련된 노드 두 개가 담긴 지식 그래프를 만들었습니다. 이제 지식 그래프(KG)에 엔티티 유사도를 바탕으로 서로 관련된 이런 노드 쌍이 20개 있다고 상상해 보세요.

두 엔티티를 비교하는 추상적인 질문을 하는 서로 다른 쿼리 50개를 만드는 것이 목표라고 해 보겠습니다. 먼저 KG를 쿼리해 엔티티 유사도를 바탕으로 서로 관련된 노드 쌍을 가져와야 합니다. 그런 다음 서로 다른 시나리오 50개를 얻을 때까지 각 노드 쌍에 대한 시나리오를 생성해야 합니다. 이 로직은 `generate_scenarios` 메서드에 구현되어 있습니다.


```python
from dataclasses import dataclass
from ragas.testset.synthesizers.base_query import QuerySynthesizer


@dataclass
class EntityQuerySynthesizer(QuerySynthesizer):
    async def _generate_scenarios(self, n, knowledge_graph, callbacks):
        """
        logic to query nodes with entity
        logic describing how to combine nodes,styles,length,persona to form n scenarios
        """

        return scenarios

    async def _generate_sample(self, scenario, callbacks):
        """
        logic on how to use tranform each scenario to EvalSample (Query,Context,Reference)
        you may create singleturn or multiturn sample
        """

        return SingleTurnSample(
            user_input=query, reference_contexs=contexts, reference=reference
        )
```
