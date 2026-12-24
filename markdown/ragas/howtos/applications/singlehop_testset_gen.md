<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/singlehop_testset_gen/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Ragas로 RAG 기반 질의응답용 합성 테스트셋 생성하기

## 개요

이 튜토리얼에서는 **Ragas의 테스트셋 생성 모듈**을 살펴보며 **검색 증강 생성(RAG) 기반 질의응답 봇**을 위한 **합성 테스트셋**을 만듭니다. 목표는 다음을 포함한 다양한 주제에 대한 고객 쿼리에 답할 수 있는 **Ragas 항공사 어시스턴트**를 설계하는 것입니다.

- 항공편 예약
- 항공편 변경 및 취소
- 수하물 정책
- 예약 조회
- 항공편 지연
- 기내 서비스
- 특별 지원

합성 데이터셋이 가능한 한 **현실적이고 다양하도록** **여러 고객 페르소나**를 만듭니다. 각 페르소나는 서로 다른 여행자 유형과 행동을 나타내며, **포괄적이고 대표성 있는 테스트셋**을 만드는 데 도움이 됩니다. 이 접근 방식을 사용하면 RAG 모델의 효과와 견고성을 철저히 평가할 수 있습니다.

시작해 보겠습니다!

## 문서를 다운로드하고 불러오기

아래 명령을 실행해 더미 Ragas Airline 데이터셋을 다운로드하고 LangChain으로 문서를 불러옵니다.

```sh
! git clone https://huggingface.co/datasets/vibrantlabsai/ragas-airline-dataset
```

```python
from langchain_community.document_loaders import DirectoryLoader

path = "ragas-airline-dataset"
loader = DirectoryLoader(path, glob="**/*.md")
docs = loader.load()
```

## LLM과 임베딩 모델 설정하기


```python
from ragas.llms import LangchainLLMWrapper
from ragas.embeddings import OpenAIEmbeddings
from langchain_openai import ChatOpenAI
import openai


generator_llm = LangchainLLMWrapper(ChatOpenAI(model="gpt-4o-mini"))
openai_client = openai.OpenAI()
generator_embeddings = OpenAIEmbeddings(
    client=openai_client, model="text-embedding-3-small"
)
```

## 지식 그래프 만들기

문서로 기본 지식 그래프를 만듭니다.


```python
from ragas.testset.graph import KnowledgeGraph
from ragas.testset.graph import Node, NodeType


kg = KnowledgeGraph()

for doc in docs:
    kg.nodes.append(
        Node(
            type=NodeType.DOCUMENT,
            properties={
                "page_content": doc.page_content,
                "document_metadata": doc.metadata,
            },
        )
    )

kg
```
출력
```
KnowledgeGraph(nodes: 8, relationships: 0)
```


## 변환 설정하기

이 튜토리얼에서는 노드만으로 구성된 지식 그래프를 사용해 단일 홉 쿼리 데이터셋을 만듭니다. 그래프를 보강하고 쿼리 생성을 개선하기 위해 세 가지 핵심 변환을 적용합니다.

- **제목 추출:** 언어 모델을 사용해 각 문서에서 명확한 섹션 제목을 추출합니다(예: *flight cancellations.md*의 “Airline Initiated Cancellations”). 이 제목들은 특정 주제를 분리해 내고, 초점이 분명한 질문을 생성하기 위한 직접적인 맥락을 제공합니다.
- **제목 기준 분할:** 추출된 제목을 바탕으로 문서를 다루기 쉬운 하위 섹션으로 나눕니다. 이렇게 하면 노드의 수가 늘어나고 더 세밀하고 맥락에 맞는 쿼리 생성이 보장됩니다.
- **핵심 구절 추출:** 의미적 씨앗 역할을 하는 핵심 주제 구절(예: 주요 좌석 정보)을 식별해 생성되는 쿼리의 다양성과 관련성을 풍부하게 합니다.


```python
from ragas.testset.transforms import apply_transforms
from ragas.testset.transforms import (
    HeadlinesExtractor,
    HeadlineSplitter,
    KeyphrasesExtractor,
)

headline_extractor = HeadlinesExtractor(llm=generator_llm, max_num=20)
headline_splitter = HeadlineSplitter(max_tokens=1500)
keyphrase_extractor = KeyphrasesExtractor(llm=generator_llm)

transforms = [headline_extractor, headline_splitter, keyphrase_extractor]

apply_transforms(kg, transforms=transforms)
```

```
Applying HeadlinesExtractor: 100%|██████████| 8/8 [00:00<?, ?it/s]
Applying HeadlineSplitter: 100%|██████████| 8/8 [00:00<?, ?it/s]
Applying KeyphrasesExtractor: 100%|██████████| 25/25 [00:00<?, ?it/s]
```

## 쿼리 생성을 위한 페르소나 구성하기

페르소나는 맥락과 관점을 제공해 생성된 쿼리가 자연스럽고, 사용자에 특화되고, 다양하도록 보장합니다. 쿼리를 여러 사용자 관점에 맞추면 테스트셋이 폭넓은 시나리오를 다루게 됩니다.

- **첫 탑승객:** 명확한 안내가 필요한 초보자에 맞춰 상세하고 단계적인 안내를 구하는 쿼리를 생성합니다.
- **상용 고객:** 경험 많은 여행자를 위해 간결하고 효율성에 초점을 맞춘 쿼리를 만듭니다.
- **화난 비즈니스석 탑승객:** 높은 기대와 즉각적인 해결 요구를 반영해 비판적이고 다급한 어조의 쿼리를 만들어 냅니다.


```python
from ragas.testset.persona import Persona

persona_first_time_flier = Persona(
    name="First Time Flier",
    role_description="Is flying for the first time and may feel anxious. Needs clear guidance on flight procedures, safety protocols, and what to expect throughout the journey.",
)

persona_frequent_flier = Persona(
    name="Frequent Flier",
    role_description="Travels regularly and values efficiency and comfort. Interested in loyalty programs, express services, and a seamless travel experience.",
)

persona_angry_business_flier = Persona(
    name="Angry Business Class Flier",
    role_description="Demands top-tier service and is easily irritated by any delays or issues. Expects immediate resolutions and is quick to express frustration if standards are not met.",
)

personas = [
    persona_first_time_flier,
    persona_frequent_flier,
    persona_angry_business_flier,
]
```

## 합성기를 사용한 쿼리 생성

합성기는 보강된 노드와 페르소나를 쿼리로 변환하는 역할을 합니다. 노드 프로퍼티(예: "entities" 또는 "keyphrases")를 선택하고, 이를 페르소나, 스타일, 쿼리 길이와 짝지은 다음, LLM을 사용해 노드의 내용을 바탕으로 쿼리와 답변의 쌍을 생성합니다.

쿼리 분포를 정의하기 위해 `SingleHopSpecificQuerySynthesizer` 인스턴스 두 개를 사용합니다.

- **제목 기반 합성기**: 추출된 문서 제목을 사용해 쿼리를 생성하며, 특정 섹션을 참조하는 구조화된 질문이 만들어집니다.
- **핵심 구절 기반 합성기**: 핵심 개념을 중심으로 쿼리를 구성하며, 더 폭넓고 주제 중심적인 질문을 생성합니다.

두 합성기의 가중치는 같으므로(각각 0.5) 구체적인 쿼리와 개념적인 쿼리가 균형 있게 섞이며, 결과적으로 테스트셋의 다양성이 높아집니다.


```python
from ragas.testset.synthesizers.single_hop.specific import (
    SingleHopSpecificQuerySynthesizer,
)

query_distibution = [
    (
        SingleHopSpecificQuerySynthesizer(llm=generator_llm, property_name="headlines"),
        0.5,
    ),
    (
        SingleHopSpecificQuerySynthesizer(
            llm=generator_llm, property_name="keyphrases"
        ),
        0.5,
    ),
]
```

## 테스트셋 생성


```python
from ragas.testset import TestsetGenerator

generator = TestsetGenerator(
    llm=generator_llm,
    embedding_model=generator_embeddings,
    knowledge_graph=kg,
    persona_list=personas,
)
```

이제 테스트셋을 생성할 수 있습니다.


```python
testset = generator.generate(testset_size=10, query_distribution=query_distibution)
testset.to_pandas()
```

```
Generating Scenarios: 100%|██████████| 2/2 [00:00<?, ?it/s]
Generating Samples: 100%|██████████| 10/10 [00:00<?, ?it/s]
```
출력


<!-- output --><div><table border="1"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>reference_contexts</th><th>reference</th><th>synthesizer_name</th></tr></thead><tbody><tr><th>0</th><td>Wut do I do if my baggage is Delayed, Lost, or...</td><td>[Baggage Policies\n\nThis section provides a d...</td><td>If your baggage is delayed, lost, or damaged, ...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>1</th><td>Wht asistance is provided by the airline durin...</td><td>[Flight Delays\n\nFlight delays can be caused ...</td><td>Depending on the length of the delay, Ragas Ai...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>2</th><td>What is Step 1: Check Fare Rules in the contex...</td><td>[Flight Cancellations\n\nFlight cancellations ...</td><td>Step 1: Check Fare Rules involves logging into...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>3</th><td>How can I access my booking online with Ragas ...</td><td>[Managing Reservations\n\nManaging your reserv...</td><td>To access your booking online with Ragas Airli...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>4</th><td>What assistance does Ragas Airlines provide fo...</td><td>[Special Assistance\n\nRagas Airlines provides...</td><td>Ragas Airlines provides special assistance ser...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>5</th><td>What steps should I take if my baggage is dela...</td><td>[Baggage Policies This section provides a deta...</td><td>If your baggage is delayed, lost, or damaged w...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>6</th><td>How can I resubmit the claim for my baggage is...</td><td>[Potential Issues and Resolutions for Baggage ...</td><td>To resubmit the claim for your baggage issue, ...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>7</th><td>Wut are the main causes of flight delays and h...</td><td>[Flight Delays Flight delays can be caused by ...</td><td>Flight delays can be caused by weather conditi...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>8</th><td>How can I request reimbursement for additional...</td><td>[2. Additional Expenses Incurred Due to Delay ...</td><td>To request reimbursement for additional expens...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>9</th><td>What are passenger-initiated cancelations?</td><td>[Flight Cancellations Flight cancellations can...</td><td>Passenger-initiated cancellations occur when a...</td><td>single_hop_specifc_query_synthesizer</td></tr></tbody></table></div>


## 마치며

이 튜토리얼에서는 Ragas 라이브러리를 사용한 테스트셋 생성을 주로 단일 홉 쿼리에 초점을 맞춰 살펴보았습니다. 다음 튜토리얼에서는 다중 홉 쿼리를 깊이 다루며, 이 개념들을 확장해 더 풍부한 테스트셋 시나리오를 만들어 보겠습니다.
