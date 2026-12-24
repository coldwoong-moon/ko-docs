<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/testgenerator/_testgen-customisation/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 문서에서 사용자 지정 다중 홉 쿼리 만들기

이 튜토리얼에서는 문서에서 사용자 지정 다중 홉 쿼리를 만드는 방법을 배웁니다. 이는 표준 쿼리 유형으로는 만들 수 없는 쿼리를 만들게 해 주는 매우 강력한 기능입니다. 사용 사례에 더 특화된 쿼리를 만드는 데도 도움이 됩니다.

### 샘플 문서 불러오기
[GitLab 핸드북 샘플](https://huggingface.co/datasets/vibrantlabsai/Sample_Docs_Markdown)의 문서를 사용합니다. 아래 명령을 실행해 다운로드할 수 있습니다.


```python
! git clone https://huggingface.co/datasets/vibrantlabsai/Sample_Docs_Markdown
```


```python
from langchain_community.document_loaders import DirectoryLoader, TextLoader

path = "Sample_Docs_Markdown/"
loader = DirectoryLoader(path, glob="**/*.md")
docs = loader.load()
```

### KG 만들기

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
```

### LLM과 임베딩 모델 설정하기
[원하는 모델](../customize_models.md)을 사용할 수 있으며, 여기서는 open-ai의 모델을 사용합니다.


```python
from openai import OpenAI
from ragas.llms import llm_factory
from ragas.embeddings import OpenAIEmbeddings

openai_client = OpenAI()
llm = llm_factory("gpt-4o-mini", client=openai_client)
embedding = OpenAIEmbeddings(client=openai_client)
```

### 추출기와 관계 빌더 설정하기

다중 홉 쿼리를 만들려면 이에 사용할 수 있는 문서의 집합을 이해해야 합니다. Ragas는 문서/노드 사이의 관계를 사용해 다중 홉 쿼리를 만들 적격한 노드를 고릅니다. 구체적으로, 노드 A와 노드 B가 어떤 관계(예: 엔티티 또는 핵심 구절의 중첩)로 연결되어 있다면 둘 사이에서 다중 홉 쿼리를 만들 수 있습니다.

여기서는 추출기 2개와 관계 빌더 2개를 사용합니다.

- 제목 추출기: 문서에서 제목을 추출합니다
- 핵심 구절 추출기: 문서에서 핵심 구절을 추출합니다
- 제목 분할기: 제목을 기준으로 문서를 노드로 나눕니다
- OverlapScore 빌더: 핵심 구절의 중첩을 바탕으로 노드 사이의 관계를 만듭니다


```python
from ragas.testset.transforms import Parallel, apply_transforms
from ragas.testset.transforms import (
    HeadlinesExtractor,
    HeadlineSplitter,
    KeyphrasesExtractor,
    OverlapScoreBuilder,
)


headline_extractor = HeadlinesExtractor(llm=llm)
headline_splitter = HeadlineSplitter(min_tokens=300, max_tokens=1000)
keyphrase_extractor = KeyphrasesExtractor(
    llm=llm, property_name="keyphrases", max_num=10
)
relation_builder = OverlapScoreBuilder(
    property_name="keyphrases",
    new_property_name="overlap_score",
    threshold=0.01,
    distance_threshold=0.9,
)

transforms = [
    headline_extractor,
    headline_splitter,
    keyphrase_extractor,
    relation_builder,
]

apply_transforms(kg, transforms=transforms)
```
출력
```
Applying KeyphrasesExtractor:   6%|██████▏                                                                                                         | 2/36 [00:01<00:17,  1.94it/s]Property 'keyphrases' already exists in node 'a2f389'. Skipping!
Applying KeyphrasesExtractor:  17%|██████████████████▋                                                                                             | 6/36 [00:01<00:04,  6.37it/s]Property 'keyphrases' already exists in node '3068c0'. Skipping!
Applying KeyphrasesExtractor:  53%|██████████████████████████████████████████████████████████▌                                                    | 19/36 [00:02<00:01,  8.88it/s]Property 'keyphrases' already exists in node '854bf7'. Skipping!
Applying KeyphrasesExtractor:  78%|██████████████████████████████████████████████████████████████████████████████████████▎                        | 28/36 [00:03<00:00,  9.73it/s]Property 'keyphrases' already exists in node '2eeb07'. Skipping!
Property 'keyphrases' already exists in node 'd68f83'. Skipping!
Applying KeyphrasesExtractor:  83%|████████████████████████████████████████████████████████████████████████████████████████████▌                  | 30/36 [00:03<00:00,  9.35it/s]Property 'keyphrases' already exists in node '8fdbea'. Skipping!
Applying KeyphrasesExtractor:  89%|██████████████████████████████████████████████████████████████████████████████████████████████████▋            | 32/36 [00:04<00:00,  7.76it/s]Property 'keyphrases' already exists in node 'ef6ae0'. Skipping!
```

### 페르소나 구성하기

[자동 페르소나 생성기](_persona_generator.md)를 사용해 이를 자동으로 수행할 수도 있습니다.


```python
from ragas.testset.persona import Persona

person1 = Persona(
    name="gitlab employee",
    role_description="A junior gitlab employee curious on workings on gitlab",
)
persona2 = Persona(
    name="Hiring manager at gitlab",
    role_description="A hiring manager at gitlab trying to underestand hiring policies in gitlab",
)
persona_list = [person1, persona2]
```

### 다중 홉 쿼리 만들기

`MultiHopQuerySynthesizer`를 상속하고, 쿼리를 만들기 위한 시나리오를 생성하는 함수를 수정합니다.

**단계**:

- 노드 사이의 관계를 바탕으로 적격한 (nodeA, relationship, nodeB)의 집합을 찾습니다
- 적격한 각 집합에 대해
    - 핵심 구절을 하나 이상의 페르소나와 매칭합니다.
    - (노드, 페르소나, 쿼리 스타일, 쿼리 길이)의 가능한 모든 조합을 만듭니다
    - 조합에서 필요한 수의 쿼리를 샘플링합니다


```python
from dataclasses import dataclass
import typing as t
from ragas.testset.synthesizers.multi_hop.base import (
    MultiHopQuerySynthesizer,
    MultiHopScenario,
)
from ragas.testset.synthesizers.prompts import (
    ThemesPersonasInput,
    ThemesPersonasMatchingPrompt,
)


@dataclass
class MyMultiHopQuery(MultiHopQuerySynthesizer):
    theme_persona_matching_prompt = ThemesPersonasMatchingPrompt()

    async def _generate_scenarios(
        self,
        n: int,
        knowledge_graph,
        persona_list,
        callbacks,
    ) -> t.List[MultiHopScenario]:

        # query and get (node_a, rel, node_b) to create multi-hop queries
        results = kg.find_two_nodes_single_rel(
            relationship_condition=lambda rel: (
                True if rel.type == "keyphrases_overlap" else False
            )
        )

        num_sample_per_triplet = max(1, n // len(results))

        scenarios = []
        for triplet in results:
            if len(scenarios) < n:
                node_a, node_b = triplet[0], triplet[-1]
                overlapped_keywords = triplet[1].properties["overlapped_items"]
                if overlapped_keywords:
                    # match the keyword with a persona for query creation
                    themes = list(dict(overlapped_keywords).keys())
                    prompt_input = ThemesPersonasInput(
                        themes=themes, personas=persona_list
                    )
                    persona_concepts = (
                        await self.theme_persona_matching_prompt.generate(
                            data=prompt_input, llm=self.llm, callbacks=callbacks
                        )
                    )

                    overlapped_keywords = [list(item) for item in overlapped_keywords]

                    # prepare and sample possible combinations
                    base_scenarios = self.prepare_combinations(
                        [node_a, node_b],
                        overlapped_keywords,
                        personas=persona_list,
                        persona_item_mapping=persona_concepts.mapping,
                        property_name="keyphrases",
                    )

                    # get number of required samples from this triplet
                    base_scenarios = self.sample_diverse_combinations(
                        base_scenarios, num_sample_per_triplet
                    )

                    scenarios.extend(base_scenarios)

        return scenarios


query = MyMultiHopQuery(llm=llm)
scenarios = await query.generate_scenarios(
    n=10, knowledge_graph=kg, persona_list=persona_list
)

scenarios[4]
```
출력
```
MultiHopScenario(
nodes=2
combinations=['Diversity Inclusion & Belonging', 'Diversity, Inclusion & Belonging Goals']
style=Web search like queries
length=short
persona=name='Hiring manager at gitlab' role_description='A hiring manager at gitlab trying to underestand hiring policies in gitlab')
```

### 다중 홉 쿼리 실행하기


```python
result = await query.generate_sample(scenario=scenarios[-1])
result.user_input
```

출력
```
'How does GitLab ensure that its DIB roundtables are effective in promoting diversity and inclusion?'
```


야호! 다중 홉 쿼리를 만들었습니다. 이제 문서 사이의 관계를 만들고 탐색해 이런 쿼리를 얼마든지 만들 수 있습니다.

##
