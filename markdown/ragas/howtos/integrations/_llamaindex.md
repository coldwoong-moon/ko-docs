<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/_llamaindex/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LlamaIndex

[LlamaIndex](https://github.com/run-llama/llama_index)는 LLM 애플리케이션이 비공개 데이터나 도메인별 데이터를 수집하고, 구조화하고, 접근하기 위한 데이터 프레임워크입니다. LLM을 자신의 데이터와 매우 쉽게 연결할 수 있게 해 줍니다. 그러나 LlamaIndex와 데이터에 가장 적합한 구성을 찾으려면 성능에 대한 객관적인 척도가 필요합니다. 여기에서 ragas가 등장합니다. Ragas는 `QueryEngine`을 평가하는 데 도움을 주고, 가장 높은 점수를 얻도록 구성을 자신 있게 조정할 수 있게 해 줍니다.

이 안내서는 LlamaIndex 프레임워크에 익숙하다고 가정합니다.

## 테스트셋 만들기

`QueryEngine`을 평가하려면 테스트셋이 필요합니다. 직접 만들거나 Ragas의 [테스트셋 생성기 모듈](../../getstarted/rag_testset_generation.md)을 사용해 작은 합성 테스트셋으로 시작할 수 있습니다.

LlamaIndex에서 어떻게 동작하는지 살펴보겠습니다

## 문서 불러오기


```python
from llama_index.core import SimpleDirectoryReader

documents = SimpleDirectoryReader("./nyc_wikipedia").load_data()
```

이제 대응하는 생성기 LLM과 비평 LLM으로 `TestsetGenerator` 객체를 초기화하겠습니다


```python
from ragas.testset import TestsetGenerator

from llama_index.llms.openai import OpenAI
from llama_index.embeddings.openai import OpenAIEmbedding

# generator with openai models
generator_llm = OpenAI(model="gpt-4o")
embeddings = OpenAIEmbedding(model="text-embedding-3-large")

generator = TestsetGenerator.from_llama_index(
    llm=generator_llm,
    embedding_model=embeddings,
)
```

이제 데이터셋을 생성할 준비가 모두 되었습니다


```python
# generate testset
testset = generator.generate_with_llamaindex_docs(
    documents,
    testset_size=5,
)
```


```python
df = testset.to_pandas()
df.head()
```


<!-- output --><div><table border="1" class="dataframe"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>reference_contexts</th><th>reference</th><th>synthesizer_name</th></tr></thead><tbody><tr><th>0</th><td>Cud yu pleese explane the role of New York Cit...</td><td>[New York, often called New York City or NYC, ...</td><td>New York City serves as the geographical and d...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>1</th><td>So like, what was New York City called before ...</td><td>[History == === Early history === In the pre-C...</td><td>Before it was called New York, the area was kn...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>2</th><td>what happen in new york with slavery and how i...</td><td>[and rechristened it "New Orange" after Willia...</td><td>In the early 18th century, New York became a c...</td><td>single_hop_specifc_query_synthesizer</td></tr><tr><th>3</th><td>What historical significance does Long Island ...</td><td>[&lt;1-hop&gt;\n\nHistory == === Early history === I...</td><td>Long Island holds historical significance in t...</td><td>multi_hop_specific_query_synthesizer</td></tr><tr><th>4</th><td>What role does the Staten Island Ferry play in...</td><td>[&lt;1-hop&gt;\n\nto start service in 2017; this wou...</td><td>The Staten Island Ferry plays a significant ro...</td><td>multi_hop_specific_query_synthesizer</td></tr></tbody></table></div>


`QueryEngine`을 테스트할 테스트 데이터셋이 있으니 이제 쿼리 엔진을 만들고 평가해 보겠습니다.

## `QueryEngine` 만들기

먼저 뉴욕시의 [Wikipedia 페이지](https://en.wikipedia.org/wiki/New_York_City)를 예로 들어 `VectorStoreIndex`를 만들고 ragas로 평가해 보겠습니다.

이미 데이터셋을 `documents`에 불러왔으므로 이를 사용하겠습니다.


```python
# build query engine
from llama_index.core import VectorStoreIndex

vector_index = VectorStoreIndex.from_documents(documents)

query_engine = vector_index.as_query_engine()
```

생성된 테스트셋의 샘플 질문으로 제대로 동작하는지 확인해 보겠습니다


```python
# convert it to pandas dataset
df = testset.to_pandas()
df["user_input"][0]
```


```text
'Cud yu pleese explane the role of New York City within the Northeast megalopolis, and how it contributes to the cultural and economic vibrancy of the region?'
```


```python
response_vector = query_engine.query(df["user_input"][0])

print(response_vector)
```

```text
New York City serves as a key hub within the Northeast megalopolis, playing a significant role in enhancing the cultural and economic vibrancy of the region. Its status as a global center of creativity, entrepreneurship, and cultural diversity contributes to the overall dynamism of the area. The city's renowned arts scene, including Broadway theatre and numerous cultural institutions, attracts artists and audiences from around the world, enriching the cultural landscape of the Northeast megalopolis. Economically, New York City's position as a leading financial and fintech center, home to major stock exchanges and a bustling real estate market, bolsters the region's economic strength and influence. Additionally, the city's diverse culinary scene, influenced by its immigrant history, adds to the cultural richness of the region, making New York City a vital component of the Northeast megalopolis's cultural and economic tapestry.
```


## `QueryEngine` 평가하기

`VectorStoreIndex`에 대한 `QueryEngine`이 생겼으니, Ragas의 llama_index 통합을 사용해 평가할 수 있습니다.

Ragas와 LlamaIndex로 평가를 실행하려면 3가지가 필요합니다

1. LlamaIndex `QueryEngine`: 평가할 대상입니다
2. 지표: Ragas는 `QueryEngine`의 여러 측면을 측정할 수 있는 지표의 집합을 정의합니다. 사용 가능한 지표와 그 의미는 [여기](https://docs.ragas.io/en/latest/concepts/metrics/available_metrics/)에서 확인할 수 있습니다
3. 질문: ragas가 `QueryEngine`을 테스트할 질문의 목록입니다.

먼저 질문을 생성하겠습니다. 평가에 사용하는 질문의 분포가 운영 환경에서 관찰되는 질문의 분포와 일치하도록, 이상적으로는 운영 환경에서 본 질문을 사용해야 합니다. 그래야 점수가 운영 환경의 성능을 반영하지만, 처음에는 몇 가지 예시 질문을 사용하겠습니다.

이제 평가에 사용할 지표를 임포트하겠습니다


```python
# import metrics
from ragas.metrics import (
    Faithfulness,
    AnswerRelevancy,
    ContextPrecision,
    ContextRecall,
)

# init metrics with evaluator LLM
from ragas.llms import LlamaIndexLLMWrapper

evaluator_llm = LlamaIndexLLMWrapper(OpenAI(model="gpt-4o"))
metrics = [
    Faithfulness(llm=evaluator_llm),
    AnswerRelevancy(llm=evaluator_llm),
    ContextPrecision(llm=evaluator_llm),
    ContextRecall(llm=evaluator_llm),
]
```

`evaluate()` 함수는 지표를 위해 "question"과 "ground_truth"의 딕셔너리를 기대합니다. `testset`을 이 형식으로 쉽게 변환할 수 있습니다


```python
# convert to Ragas Evaluation Dataset
ragas_dataset = testset.to_evaluation_dataset()
ragas_dataset
```


```text
EvaluationDataset(features=['user_input', 'reference_contexts', 'reference'], len=6)
```


마지막으로 평가를 실행해 보겠습니다


```python
from ragas.integrations.llama_index import evaluate

result = evaluate(
    query_engine=query_engine,
    metrics=metrics,
    dataset=ragas_dataset,
)
```


```python
# final scores
print(result)
```

```text
{'faithfulness': 0.7454, 'answer_relevancy': 0.9348, 'context_precision': 0.6667, 'context_recall': 0.4667}
```


추가 분석을 하려면 pandas DataFrame으로 변환할 수 있습니다.


```python
result.to_pandas()
```


<!-- output --><div><table border="1" class="dataframe"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>retrieved_contexts</th><th>reference_contexts</th><th>response</th><th>reference</th><th>faithfulness</th><th>answer_relevancy</th><th>context_precision</th><th>context_recall</th></tr></thead><tbody><tr><th>0</th><td>Cud yu pleese explane the role of New York Cit...</td><td>[and its ideals of liberty and peace. In the 2...</td><td>[New York, often called New York City or NYC, ...</td><td>New York City plays a significant role within ...</td><td>New York City serves as the geographical and d...</td><td>0.615385</td><td>0.918217</td><td>0.0</td><td>0.0</td></tr><tr><th>1</th><td>So like, what was New York City called before ...</td><td>[New York City is the headquarters of the glob...</td><td>[History == === Early history === In the pre-C...</td><td>New York City was named New Amsterdam before i...</td><td>Before it was called New York, the area was kn...</td><td>1.000000</td><td>0.967821</td><td>1.0</td><td>1.0</td></tr><tr><th>2</th><td>what happen in new york with slavery and how i...</td><td>[=== Province of New York and slavery ===\n\nI...</td><td>[and rechristened it "New Orange" after Willia...</td><td>Slavery became a significant part of New York'...</td><td>In the early 18th century, New York became a c...</td><td>1.000000</td><td>0.919264</td><td>1.0</td><td>1.0</td></tr><tr><th>3</th><td>What historical significance does Long Island ...</td><td>[==== River crossings ====\n\nNew York City is...</td><td>[&lt;1-hop&gt;\n\nHistory == === Early history === I...</td><td>Long Island played a significant role in the e...</td><td>Long Island holds historical significance in t...</td><td>0.500000</td><td>0.931895</td><td>0.0</td><td>0.0</td></tr><tr><th>4</th><td>What role does the Staten Island Ferry play in...</td><td>[==== Buses ====\n\nNew York City's public bus...</td><td>[&lt;1-hop&gt;\n\nto start service in 2017; this wou...</td><td>The Staten Island Ferry serves as a vital mode...</td><td>The Staten Island Ferry plays a significant ro...</td><td>0.500000</td><td>0.936920</td><td>1.0</td><td>0.0</td></tr><tr><th>5</th><td>How does Central Park's role as a cultural and...</td><td>[==== State parks ====\n\nThere are seven stat...</td><td>[&lt;1-hop&gt;\n\nCity has over 28,000 acres (110 km...</td><td>Central Park's role as a cultural and historic...</td><td>Central Park, located in middle-upper Manhatta...</td><td>0.857143</td><td>0.934841</td><td>1.0</td><td>0.8</td></tr></tbody></table></div>
