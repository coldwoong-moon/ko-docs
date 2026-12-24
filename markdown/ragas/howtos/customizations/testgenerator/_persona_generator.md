<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/testgenerator/_persona_generator/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

## 테스트셋 생성의 페르소나

사용 사례와 관련이 있고 테스트셋을 생성하려는 여러 페르소나의 이름과 역할 설명으로 [Persona](https://docs.ragas.io/en/stable/references/generate/#ragas.testset.persona.Persona) 클래스를 정의하면, 테스트셋 생성 과정에 여러 페르소나를 추가할 수 있습니다.

예를 들어 [GitLab 핸드북](https://about.gitlab.com/handbook/)의 경우 신규 입사자, 관리자, 시니어 관리자 같은 여러 페르소나를 위한 테스트셋을 생성하고 싶을 수 있습니다. 따라서 다음과 같이 정의합니다.

1. 신규 입사자: 회사에 대해 잘 모르며, 시작하는 방법에 대한 정보를 찾고 있습니다.
2. 관리자: 여러 팀에 대해, 그리고 팀들이 서로 어떻게 협업하는지 알고 싶어 합니다.
3. 시니어 관리자: 회사의 비전과 그 실행 방식에 대해 알고 싶어 합니다.

이는 다음과 같이 정의할 수 있습니다.


```python
from ragas.testset.persona import Persona

persona_new_joinee = Persona(
    name="New Joinee",
    role_description="Don't know much about the company and is looking for information on how to get started.",
)
persona_manager = Persona(
    name="Manager",
    role_description="Wants to know about the different teams and how they collaborate with each other.",
)
persona_senior_manager = Persona(
    name="Senior Manager",
    role_description="Wants to know about the company vision and how it is executed.",
)

personas = [persona_new_joinee, persona_manager, persona_senior_manager]
personas
```


```text
[Persona(name='New Joinee', role_description="Don't know much about the company and is looking for information on how to get started."),
 Persona(name='Manager', role_description='Wants to know about the different teams and how they collaborate with each other.'),
 Persona(name='Senior Manager', role_description='Wants to know about the company vision and how it is executed.')]
```


그런 다음 이 페르소나들을 [TestsetGenerator](https://docs.ragas.io/en/stable/references/generate/#ragas.testset.generator.TestsetGenerator) 클래스에 전달해 테스트셋 생성 과정에서 사용할 수 있습니다.


```python
from openai import OpenAI
from ragas.testset import TestsetGenerator
from ragas.testset.graph import KnowledgeGraph
from ragas.llms import llm_factory

# Load the knowledge graph
kg = KnowledgeGraph.load("../../../../experiments/gitlab_kg.json")
# Initialize the Generator LLM
openai_client = OpenAI()
llm = llm_factory("gpt-4o-mini", client=openai_client)

# Initialize the Testset Generator
testset_generator = TestsetGenerator(knowledge_graph=kg, persona_list=personas, llm=llm)
# Generate the Testset
testset = testset_generator.generate(testset_size=10)
testset
```


```python
testset.to_pandas().head()
```


<!-- output --><div><table border="1" class="dataframe"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>reference_contexts</th><th>reference</th><th>synthesizer_name</th></tr></thead><tbody><tr><th>0</th><td>What the Director do in GitLab and how they wo...</td><td>[09db4f3e-1c10-4863-9024-f869af48d3e0\n\ntitle...</td><td>The Director at GitLab, such as the Director o...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>1</th><td>Wht is the rol of the VP in GitLab?</td><td>[56c84f1b-3558-4c80-b8a9-348e69a4801b\n\nJob F...</td><td>The VP, or Vice President, at GitLab is respon...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>2</th><td>What GitLab do for career progression?</td><td>[ead619a5-930f-4e2b-b797-41927a04d2e3\n\nGoals...</td><td>The Job frameworks at GitLab help team members...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>3</th><td>Wht is the S-grop and how do they work with ot...</td><td>[42babb12-b033-493f-b684-914e2b1b1d0f\n\nPeopl...</td><td>Members of the S-group are expected to demonst...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>4</th><td>How does Google execute its company vision?</td><td>[c3ed463d-1cdc-4ba4-a6ca-2c4ab12da883\n\nof mo...</td><td>To effectively execute the company vision, man...</td><td>single_hop_specifc_query_synthesizer</td></tr></tbody></table></div>


## 페르소나 자동 생성

지식 그래프에서 페르소나를 자동으로 생성하려면 [generate_personas_from_kg](https://docs.ragas.io/en/stable/references/generate/#ragas.testset.persona.generate_personas_from_kg) 함수를 사용하면 됩니다.


```python
from ragas.testset.persona import generate_personas_from_kg
from ragas.testset.graph import KnowledgeGraph
from ragas.llms import llm_factory

kg = KnowledgeGraph.load("../../../../experiments/gitlab_kg.json")
llm = llm_factory("gpt-4o-mini")

personas = generate_personas_from_kg(kg=kg, llm=llm, num_personas=5)
```


```python
personas
```


```text
[Persona(name='Organizational Development Manager', role_description='Responsible for implementing job frameworks and career development strategies to enhance employee growth and clarify roles within the company.'),
 Persona(name='DevSecOps Product Manager', role_description='Responsible for overseeing the development and strategy of DevSecOps solutions, ensuring alignment with company goals and user needs.'),
 Persona(name='Product Pricing Analyst', role_description='Responsible for developing and analyzing pricing strategies that align with customer needs and market demands.'),
 Persona(name='Site Reliability Engineer', role_description='Responsible for maintaining service reliability and performance, focusing on implementing rate limits to prevent outages and enhance system stability.'),
 Persona(name='Security Operations Engineer', role_description="Works on enhancing security logging processes and ensuring compliance within GitLab's infrastructure.")]
```
