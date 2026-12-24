<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/compare_embeddings/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 검색기의 임베딩 비교하기

검색기의 성능은 검색 증강 생성(RAG) 시스템의 전반적인 효과를 결정하는 매우 중요하고 영향력 있는 요소입니다. 특히 사용하는 임베딩의 품질은 검색된 내용의 품질을 결정하는 데 핵심적인 역할을 합니다.

이 튜토리얼 노트북은 Ragas 라이브러리를 사용해 자신의 데이터에 가장 적합한 임베딩을 비교하고 선택하는 방법을 단계별로 안내합니다.

<figure markdown="span">
![Compare Embeddings](../../../../ragas/_static/imgs/compare-embeddings.jpeg.webp){width="600"}
<figcaption>임베딩 비교하기</figcaption>
</figure>

## 합성 테스트 데이터 만들기


!!! tip
    Ragas는 자신의 데이터셋으로도 동작합니다. 자신의 데이터셋을 ragas와 함께 사용하는 방법은 [데이터 준비](../customizations/testgenerator/index.md)를 참고하세요.

Ragas는 검색 및 생성 작업에 특화된 평가 데이터셋을 만들 수 있는 독특한 테스트 생성 패러다임을 제공합니다. 전통적인 QA 생성기와 달리 Ragas는 문서 말뭉치에서 매우 다양하고 까다로운 테스트 케이스를 생성할 수 있습니다.

!!! tip
    동작 방식에 대한 자세한 내용은 [테스트셋 생성](../../getstarted/rag_testset_generation.md)을 참고하세요.

이 튜토리얼 노트북에서는 RAG를 만들기 위해 대규모 언어 모델과 관련된 Semantic Scholar의 논문을 사용합니다.

```python
from llama_index.core import download_loader
from ragas.testset.evolutions import simple, reasoning, multi_context
from ragas.testset.generator import TestsetGenerator
from langchain_openai import ChatOpenAI
from ragas.embeddings import OpenAIEmbeddings
import openai

SemanticScholarReader = download_loader("SemanticScholarReader")
loader = SemanticScholarReader()
query_space = "large language models"
documents = loader.load_data(query=query_space, limit=100)

# generator with openai models
generator_llm = ChatOpenAI(model="gpt-4o-mini")
critic_llm = ChatOpenAI(model="gpt-4o")
openai_client = openai.OpenAI()
embeddings = OpenAIEmbeddings(client=openai_client)

generator = TestsetGenerator.from_langchain(generator_llm, critic_llm, embeddings)


distributions = {simple: 0.5, multi_context: 0.4, reasoning: 0.1}

# generate testset
testset = generator.generate_with_llamaindex_docs(documents, 100, distributions)
test_df = testset.to_pandas()
```

<figure markdown="span">
![testset-output](../../../../ragas/_static/imgs/testset_output.png.webp){width="800"}
<figcaption>테스트 출력</figcaption>
</figure>

```python
test_questions = test_df["question"].values.tolist()
test_answers = [[item] for item in test_df["answer"].values.tolist()]
```


## RAG 만들기

여기서는 llama-index를 사용해 준비한 문서로 기본적인 RAG 파이프라인을 만듭니다. 여기서의 목표는 파이프라인에서 각 테스트 질문에 대한 검색된 컨텍스트와 생성된 답변을 수집하는 것입니다. Ragas는 다양한 RAG 프레임워크와 통합되어 있어 ragas로 더 쉽게 평가할 수 있습니다.

!!! note
    langchain을 사용해 평가하는 방법은 [langchain-tutorial](../integrations/langchain.md)을 참고하세요

```python
import nest_asyncio
from llama_index.core import VectorStoreIndex, SimpleDirectoryReader, ServiceContext
from langchain.embeddings import HuggingFaceEmbeddings
from ragas.embeddings import OpenAIEmbeddings
import openai
import pandas as pd

nest_asyncio.apply()


def build_query_engine(embed_model):
    vector_index = VectorStoreIndex.from_documents(
        documents,
        service_context=ServiceContext.from_defaults(chunk_size=512),
        embed_model=embed_model,
    )

    query_engine = vector_index.as_query_engine(similarity_top_k=2)
    return query_engine
```

## ragas에서 지표 임포트하기

여기서는 검색기 구성 요소를 평가하는 데 필요한 지표를 임포트합니다.

```python
from ragas.metrics import (
    context_precision,
    context_recall,
)

metrics = [
    context_precision,
    context_recall,
]
```

## OpenAI 임베딩 평가하기

```python
from ragas.llama_index import evaluate

openai_model = OpenAIEmbedding()
query_engine1 = build_query_engine(openai_model)
result = evaluate(query_engine1, metrics, test_questions, test_answers)
```

```python
{"context_precision": 0.2378, "context_recall": 0.7159}
```

## Bge 임베딩 평가하기

```python
from ragas.llama_index import evaluate

flag_model = HuggingFaceEmbeddings(model_name="BAAI/bge-small-en-v1.5")
query_engine2 = build_query_engine(flag_model)
result = evaluate(query_engine2, metrics, test_questions, test_answers)
```

```python
{"context_precision": 0.2655, "context_recall": 0.7227}
```

## 점수 비교하기

평가 결과를 보면, 제 데이터셋에 적용했을 때 제 RAG 파이프라인에서 BGE 모델의 `context_precision`과 `context_recall` 지표가 OpenAI-Ada 모델보다 약간 더 뛰어나다는 것이 분명합니다.

점수를 더 분석하려면 결과를 pandas로 내보낼 수 있습니다.

```python
result_df = result.to_pandas()
result_df.head()
```

<figure markdown="span">
![compare-embeddings-results](../../../../ragas/_static/imgs/compare-emb-results.png.webp){width="800"}
<figcaption>임베딩 비교 결과</figcaption>
</figure>
