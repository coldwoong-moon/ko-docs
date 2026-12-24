<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/compare_llms/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Ragas 평가를 사용해 LLM 비교하기

검색 증강 생성(RAG) 시스템에 사용하는 LLM은 생성된 출력의 품질에 큰 영향을 줍니다. 여러 LLM이 생성한 결과를 평가하면 특정 사용 사례에 어떤 LLM이 적합한지 가늠할 수 있습니다.

이 튜토리얼 노트북은 Ragas 라이브러리를 사용해 자신의 데이터에 가장 적합한 LLM을 비교하고 선택하는 방법을 단계별로 안내합니다.

<figure markdown="span">
![Compare LLMs](../../../../ragas/_static/imgs/compare-llms-front.jpeg.webp){width="800"}
<figcaption>LLM 비교하기</figcaption>
</figure>


## 합성 테스트 데이터 만들기


!!! tip
    Ragas는 자신의 데이터셋으로도 동작합니다. 자신의 데이터셋을 ragas와 함께 사용하는 방법은 [데이터 준비](https://docs.ragas.io/en/stable/howtos/applications/data_preparation/)를 참고하세요.

Ragas는 검색 및 생성 작업에 특화된 평가 데이터셋을 만들 수 있는 독특한 테스트 생성 패러다임을 제공합니다. 전통적인 QA 생성기와 달리 Ragas는 문서 말뭉치에서 매우 다양하고 까다로운 테스트 케이스를 생성할 수 있습니다.

!!! tip
    동작 방식에 대한 자세한 내용은 [테스트셋 생성](../../concepts/index.md)을 참고하세요.

이 튜토리얼 노트북에서는 RAG를 만들기 위해 대규모 언어 모델과 관련된 Arxiv의 논문을 사용합니다.

!!! note
    더 나은 결과를 얻으려면 테스트셋 생성기로 50개 이상의 샘플 집합을 생성하세요

```python
import os
from llama_index import download_loader, SimpleDirectoryReader
from ragas.testset import TestsetGenerator
from ragas.testset.generator import TestsetGenerator
from ragas.testset.evolutions import simple, reasoning, multi_context
from langchain_openai import ChatOpenAI, OpenAIEmbeddings

os.environ["OPENAI_API_KEY"] = "Your OPEN AI key"

# load documents
reader = SimpleDirectoryReader("./arxiv-papers/", num_files_limit=30)
documents = reader.load_data()

# generator with openai models
generator_llm = ChatOpenAI(model="gpt-4o-mini")
critic_llm = ChatOpenAI(model="gpt-4o")
embeddings = OpenAIEmbeddings()

generator = TestsetGenerator.from_langchain(generator_llm, critic_llm, embeddings)

distributions = {simple: 0.5, multi_context: 0.4, reasoning: 0.1}

# generate testset
testset = generator.generate_with_llama_index_docs(documents, 100, distributions)
testset.to_pandas()
```

<p align="left">
<img src="../../../../ragas/_static/imgs/compare-llms-testset.png.webp" alt="test-outputs" width="800" height="600" />
</p>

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
from llama_index import VectorStoreIndex, SimpleDirectoryReader, ServiceContext
from llama_index.llms import HuggingFaceInferenceAPI
from llama_index.embeddings import HuggingFaceInferenceAPIEmbedding
import pandas as pd

nest_asyncio.apply()


def build_query_engine(llm):
    vector_index = VectorStoreIndex.from_documents(
        documents,
        service_context=ServiceContext.from_defaults(chunk_size=512, llm=llm),
        embed_model=HuggingFaceInferenceAPIEmbedding,
    )

    query_engine = vector_index.as_query_engine(similarity_top_k=2)
    return query_engine


# Function to evaluate as Llama index does not support async evaluation for HFInference API
def generate_responses(query_engine, test_questions, test_answers):
    responses = [query_engine.query(q) for q in test_questions]

    answers = []
    contexts = []
    for r in responses:
        answers.append(r.response)
        contexts.append([c.node.get_content() for c in r.source_nodes])
    dataset_dict = {
        "question": test_questions,
        "answer": answers,
        "contexts": contexts,
    }
    if test_answers is not None:
        dataset_dict["ground_truth"] = test_answers
    ds = Dataset.from_dict(dataset_dict)
    return ds
```

## ragas에서 지표 임포트하기

여기서는 검색기 구성 요소를 평가하는 데 필요한 지표를 임포트합니다.

```python
from datasets import Dataset
from ragas import evaluate
from ragas.metrics import (
    faithfulness,
    answer_relevancy,
    answer_correctness,
)

metrics = [
    faithfulness,
    answer_relevancy,
    answer_correctness,
]
```

## Zephyr 7B Alpha LLM 평가하기

첫 번째 LLM으로는 HuggingFace [zephyr-7b-alpha](https://huggingface.co/HuggingFaceH4/zephyr-7b-alpha)를 사용합니다. HuggingFaceInferenceAPI를 사용해 이 모델로 답변을 생성합니다. HuggingFaceInferenceAPI는 무료로 사용할 수 있으며 토큰은 [HuggingFaceToken](https://huggingface.co/docs/hub/security-tokens)을 사용해 설정할 수 있습니다.

```python
# Use zephyr model using HFInference API
zephyr_llm = HuggingFaceInferenceAPI(
    model_name="HuggingFaceH4/zephyr-7b-alpha", token="Your Hugging Face token"
)
query_engine1 = build_query_engine(zephyr_llm)
result_ds = generate_responses(query_engine1, test_questions, test_answers)
result_zephyr = evaluate(
    result_ds,
    metrics=metrics,
)

result_zephyr
```

```python
{"faithfulness": 0.8365, "answer_relevancy": 0.8831, "answer_correctness": 0.6605}
```

## Falcon-7B-Instruct LLM 평가하기
평가할 두 번째 모델로는 [Falcon-7B-Instruct](https://huggingface.co/tiiuae/falcon-7b-instruct)를 사용합니다. 이 모델도 HuggingFaceInferenceAPI와 함께 사용할 수 있습니다.

```python
falcon_llm = HuggingFaceInferenceAPI(
    model_name="tiiuae/falcon-7b-instruct", token="Your Huggingface token"
)
query_engine2 = build_query_engine(falcon_llm)
result_ds_falcon = generate_responses(query_engine2, test_questions, test_answers)
result = evaluate(
    result_ds_falcon,
    metrics=metrics,
)

result
```

```python
{"faithfulness": 0.6909, "answer_relevancy": 0.8651, "answer_correctness": 0.5850}
```

## 점수 비교하기

평가 결과를 보면, 제 데이터셋에 적용했을 때 제 RAG 파이프라인에서 HuggingFace zephyr-7b-alpha 모델의 `faithfulness`, `answer_correctness`, `answer_relevancy` 지표가 falcon-7b-instruct 모델보다 약간 더 뛰어나다는 것이 분명합니다.

전체 Colab 노트북은 [여기](https://colab.research.google.com/drive/10dNeU56XLOGUJ9gRuBFryyRwoy70rIeS?usp=sharing)를 참고하세요.

```python
import numpy as np
import matplotlib.pyplot as plt


def analysis(zephyr_df, falcon_df):
    sns.set_style("whitegrid")
    fig, axs = plt.subplots(1, 3, figsize=(12, 5))
    for i, col in enumerate(zephyr_df.columns):
        sns.kdeplot(
            data=[zephyr_df[col].values, falcon_df[col].values],
            legend=False,
            ax=axs[i],
            fill=True,
        )
        axs[i].set_title(f"{col} scores distribution")
        axs[i].legend(labels=["zephyr", "falcon"])
    plt.tight_layout()
    plt.show()


result_zephyr_df = result_zephyr.to_pandas()
result_falcon_df = result.to_pandas()
analysis(
    result_zephyr_df[["faithfulness", "answer_relevancy", "answer_correctness"]],
    result_falcon_df[["faithfulness", "answer_relevancy", "answer_correctness"]],
)
```

### 점수 분포 분석

<figure markdown="span">
![Compare LLMs](../../../../ragas/_static/imgs/compare-llm-result.png.webp){width="800"}
<figcaption>LLM 비교하기</figcaption>
</figure>
