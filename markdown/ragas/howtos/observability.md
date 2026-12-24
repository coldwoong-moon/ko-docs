<!-- 원문: https://docs.ragas.io/en/stable/howtos/observability/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 관측 가능성 도구

## Phoenix (Arize)

### 1. 소개

RAG 파이프라인의 기준선을 만드는 것은 보통 어렵지 않지만, 이를 운영 환경에 적합하도록 개선하고 응답의 품질을 보장하는 것은 거의 항상 어렵습니다. 선택지가 넘쳐 날 때는 RAG에 적합한 도구와 매개변수를 고르는 것 자체가 까다로울 수 있습니다. 이 튜토리얼은 RAG를 만들면서 올바른 선택을 하고 품질을 보장하기 위한 견고한 워크플로를 공유합니다.

이 글은 오픈 소스 라이브러리를 조합해 RAG를 평가하고, 시각화하고, 분석하는 방법을 다룹니다. 다음을 사용합니다.

- 합성 테스트 데이터 생성과 평가를 위한 [Ragas](https://docs.ragas.io/en/stable/)
- 추적, 시각화, 클러스터 분석을 위한 Arize AI의 [Phoenix](https://docs.arize.com/phoenix)
- RAG 파이프라인 구축을 위한 [LlamaIndex](https://docs.llamaindex.ai/en/stable/)

이 글에서는 RAG 파이프라인을 만들기 위해 프롬프트 엔지니어링에 관한 arXiv 논문의 데이터를 사용합니다.

ℹ️ 이 노트북에는 OpenAI API 키가 필요합니다.

### 2. 의존성을 설치하고 라이브러리 임포트하기

아래 셀을 실행해 데이터셋을 다운로드하는 데 사용하는 Git LFS를 설치합니다.


```python
!git lfs install
```

Python 의존성을 설치하고 임포트합니다.


```python
!pip install "ragas<0.1.1" pypdf arize-phoenix "openinference-instrumentation-llama-index<1.0.0" "llama-index<0.10.0" pandas
```


```python
import pandas as pd

# Display the complete contents of DataFrame cells.
pd.set_option("display.max_colwidth", None)
```

### 3. OpenAI API 키 구성하기

OpenAI API 키가 아직 환경 변수로 설정되어 있지 않다면 설정합니다.


```python
import os
from getpass import getpass
import openai

if not (openai_api_key := os.getenv("OPENAI_API_KEY")):
    openai_api_key = getpass("🔑 Enter your OpenAI API key: ")
openai.api_key = openai_api_key
os.environ["OPENAI_API_KEY"] = openai_api_key
```

### 4. 합성 테스트 데이터셋 생성하기

평가를 위한 골든 테스트 데이터셋을 선별하는 일은 길고 지루하며 비용이 많이 드는 과정일 수 있어서 실용적이지 않습니다. 시작 단계이거나 데이터 소스가 계속 바뀔 때는 특히 그렇습니다. 고품질 데이터 포인트를 합성으로 생성한 다음 개발자가 확인하게 하면 이 문제를 해결할 수 있습니다. 이렇게 하면 테스트 데이터를 선별하는 데 드는 시간과 노력을 90% 줄일 수 있습니다.

아래 셀을 실행해 arXiv에서 PDF 형식의 프롬프트 엔지니어링 논문 데이터셋을 다운로드하고 LlamaIndex로 이 문서들을 읽습니다.


```python
!git clone https://huggingface.co/datasets/vibrantlabsai/prompt-engineering-papers
```


```python
from llama_index import SimpleDirectoryReader

dir_path = "./prompt-engineering-papers"
reader = SimpleDirectoryReader(dir_path, num_files_limit=2)
documents = reader.load_data()
```

이상적인 테스트 데이터셋에는 운영 중에 관찰되는 것과 비슷한 분포에서 나온, 품질이 높고 다양한 데이터 포인트가 들어 있어야 합니다. Ragas는 독특한 진화 기반 합성 데이터 생성 패러다임을 사용해, 생성되는 질문의 다양성도 보장하면서 최고 품질의 질문을 생성합니다. Ragas는 기본적으로 내부에서 OpenAI 모델을 사용하지만, 원하는 어떤 모델이든 자유롭게 사용할 수 있습니다. Ragas를 사용해 데이터 포인트 100개를 생성해 보겠습니다.


```python
from ragas.testset import TestsetGenerator
from langchain_openai import ChatOpenAI
from ragas.embeddings import OpenAIEmbeddings
import openai

TEST_SIZE = 25

# generator with openai models
generator_llm = ChatOpenAI(model="gpt-4o-mini")
critic_llm = ChatOpenAI(model="gpt-4o")
openai_client = openai.OpenAI()
embeddings = OpenAIEmbeddings(client=openai_client)

generator = TestsetGenerator.from_langchain(generator_llm, critic_llm, embeddings)

# generate testset
testset = generator.generate_with_llamaindex_docs(documents, test_size=TEST_SIZE)
test_df = testset.to_pandas()
test_df.head()
```

필요에 따라 질문 유형의 분포를 자유롭게 변경할 수 있습니다. 이제 테스트 데이터셋이 준비되었으니, LlamaIndex를 사용해 간단한 RAG 파이프라인을 만들어 보겠습니다.

### 5. LlamaIndex로 RAG 애플리케이션 만들기

LlamaIndex는 RAG 애플리케이션을 만들기 위한 사용하기 쉽고 유연한 프레임워크입니다. 단순하게 하기 위해 기본 LLM(gpt-3.5-turbo)과 임베딩 모델(openai-ada-2)을 사용합니다.

백그라운드에서 Phoenix를 실행하고, OpenInference 스팬과 추적이 Phoenix로 전송되어 수집되도록 LlamaIndex 애플리케이션을 계측합니다. [OpenInference](https://github.com/Arize-ai/openinference/tree/main/spec)는 LLM 애플리케이션 실행을 포착하고 저장하는, OpenTelemetry 위에 구축된 개방형 표준입니다. LLM의 실행과, 벡터 저장소에서의 검색이나 검색 엔진 또는 API 같은 외부 도구의 사용 등 이를 둘러싼 애플리케이션 맥락을 이해하는 데 사용하는 텔레메트리 데이터의 한 범주로 설계되었습니다.


```python
import phoenix as px
from llama_index import set_global_handler

session = px.launch_app()
set_global_handler("arize_phoenix")
```

쿼리 엔진을 만듭니다.


```python
from llama_index.core import VectorStoreIndex, ServiceContext
from llama_index.embeddings.openai import OpenAIEmbedding


def build_query_engine(documents):
    vector_index = VectorStoreIndex.from_documents(
        documents,
        service_context=ServiceContext.from_defaults(chunk_size=512),
        embed_model=OpenAIEmbedding(),
    )
    query_engine = vector_index.as_query_engine(similarity_top_k=2)
    return query_engine


query_engine = build_query_engine(documents)
```

Phoenix를 확인하면 말뭉치 데이터를 인덱싱할 때의 임베딩 스팬을 볼 수 있습니다. 노트북 뒷부분에서 시각화할 수 있도록 이 임베딩을 DataFrame으로 내보내 저장합니다.


```python
from phoenix.trace.dsl import SpanQuery

client = px.Client()
corpus_df = px.Client().query_spans(
    SpanQuery().explode(
        "embedding.embeddings",
        text="embedding.text",
        vector="embedding.vector",
    )
)
corpus_df.head()
```

누적된 추적을 비우기 위해 Phoenix를 다시 실행합니다.


```python
px.close_app()
session = px.launch_app()
```

### 6. LLM 애플리케이션 평가하기

Ragas는 RAG 파이프라인을 구성 요소별로도, 종단 간으로도 평가하는 데 사용할 수 있는 포괄적인 지표 목록을 제공합니다.

Ragas를 사용하려면 먼저 질문, 생성된 답변, 검색된 컨텍스트, 정답(주어진 질문에 대해 실제로 기대되는 답변)으로 이루어진 평가 데이터셋을 구성합니다.


```python
from datasets import Dataset
from tqdm.auto import tqdm
import pandas as pd


def generate_response(query_engine, question):
    response = query_engine.query(question)
    return {
        "answer": response.response,
        "contexts": [c.node.get_content() for c in response.source_nodes],
    }


def generate_ragas_dataset(query_engine, test_df):
    test_questions = test_df["question"].values
    responses = [generate_response(query_engine, q) for q in tqdm(test_questions)]

    dataset_dict = {
        "question": test_questions,
        "answer": [response["answer"] for response in responses],
        "contexts": [response["contexts"] for response in responses],
        "ground_truth": test_df["ground_truth"].values.tolist(),
    }
    ds = Dataset.from_dict(dataset_dict)
    return ds


ragas_eval_dataset = generate_ragas_dataset(query_engine, test_df)
ragas_evals_df = pd.DataFrame(ragas_eval_dataset)
ragas_evals_df.head()
```

Phoenix에서 LlamaIndex 애플리케이션 추적을 확인하세요.


```python
print(session.url)
```

![LlamaIndex application traces inside of Phoenix](https://storage.googleapis.com/arize-phoenix-assets/assets/docs/notebooks/ragas/ragas_trace_slide_over.gif)

DataFrame 두 개를 저장합니다. 하나에는 나중에 시각화할 임베딩 데이터가, 다른 하나에는 Ragas로 평가할 내보낸 추적과 스팬이 담겨 있습니다.


```python
# dataset containing embeddings for visualization
query_embeddings_df = px.Client().query_spans(
    SpanQuery().explode(
        "embedding.embeddings", text="embedding.text", vector="embedding.vector"
    )
)
query_embeddings_df.head()
```


```python
from phoenix.session.evaluation import get_qa_with_reference

# dataset containing span data for evaluation with Ragas
spans_dataframe = get_qa_with_reference(client)
spans_dataframe.head()
```

Ragas는 LangChain을 사용해 LLM 애플리케이션 데이터를 평가합니다. LLM 애플리케이션을 평가할 때 내부에서 무슨 일이 일어나는지 볼 수 있도록 OpenInference로 LangChain을 계측해 보겠습니다.


```python
from openinference.instrumentation.langchain import LangChainInstrumentor

LangChainInstrumentor().instrument()
```

LLM 추적을 평가하고 DataFrame 형식으로 평가 점수를 봅니다.


```python
from ragas import evaluate
from ragas.metrics import (
    faithfulness,
    answer_correctness,
    context_recall,
    context_precision,
)

evaluation_result = evaluate(
    dataset=ragas_eval_dataset,
    metrics=[faithfulness, answer_correctness, context_recall, context_precision],
)
eval_scores_df = pd.DataFrame(evaluation_result.scores)
```

스팬의 주석으로 볼 수 있도록 평가를 Phoenix에 제출합니다.


```python
from phoenix.trace import SpanEvaluations

# Assign span ids to your ragas evaluation scores (needed so Phoenix knows where to attach the spans).
eval_data_df = pd.DataFrame(evaluation_result.dataset)
assert eval_data_df.question.to_list() == list(
    reversed(spans_dataframe.input.to_list())  # The spans are in reverse order.
), "Phoenix spans are in an unexpected order. Re-start the notebook and try again."
eval_scores_df.index = pd.Index(
    list(reversed(spans_dataframe.index.to_list())), name=spans_dataframe.index.name
)

# Log the evaluations to Phoenix.
for eval_name in eval_scores_df.columns:
    evals_df = eval_scores_df[[eval_name]].rename(columns={eval_name: "score"})
    evals = SpanEvaluations(eval_name, evals_df)
    px.Client().log_evaluations(evals)
```

Phoenix를 확인하면 Ragas 평가가 애플리케이션 스팬의 주석으로 표시됩니다.


```python
print(session.url)
```

![ragas evaluations appear as annotations on your spans](https://storage.googleapis.com/arize-phoenix-assets/assets/docs/notebooks/ragas/ragas_evaluation_annotations.gif)

### 7. 임베딩을 시각화하고 분석하기

[임베딩](https://arize.com/blog-course/embeddings-meaning-examples-and-how-to-compute/)은 검색된 문서와 사용자 쿼리의 의미를 인코딩합니다. RAG 시스템의 필수적인 부분일 뿐 아니라, LLM 애플리케이션의 성능을 이해하고 디버깅하는 데도 매우 유용합니다.

Phoenix는 RAG 애플리케이션의 고차원 임베딩을 받아 차원을 축소하고, 의미상 유의미한 데이터 그룹으로 클러스터링합니다. 그런 다음 원하는 지표(예: Ragas로 계산한 충실성이나 답변 정확성)를 선택해 애플리케이션의 성능을 시각적으로 살펴보고 문제가 있는 클러스터를 찾아낼 수 있습니다. 이 방식의 장점은 세분화되면서도 의미 있는 데이터의 부분 집합에 대한 지표를 제공해, 데이터셋 전체의 전역 성능뿐 아니라 국소 성능도 분석할 수 있게 해 준다는 것입니다. LLM 애플리케이션이 어떤 종류의 쿼리에 답하는 데 어려움을 겪는지 직관을 얻는 데도 도움이 됩니다.

테스트 데이터셋에 대한 애플리케이션의 성능을 살펴보기 위해 Phoenix를 임베딩 시각화 도구로 다시 실행합니다.


```python
query_embeddings_df = query_embeddings_df.iloc[::-1]
assert ragas_evals_df.question.tolist() == query_embeddings_df.text.tolist()
assert test_df.question.tolist() == ragas_evals_df.question.tolist()
query_df = pd.concat(
    [
        ragas_evals_df[["question", "answer", "ground_truth"]].reset_index(drop=True),
        query_embeddings_df[["vector"]].reset_index(drop=True),
        test_df[["evolution_type"]],
        eval_scores_df.reset_index(drop=True),
    ],
    axis=1,
)
query_df.head()
```


```python
query_schema = px.Schema(
    prompt_column_names=px.EmbeddingColumnNames(
        raw_data_column_name="question", vector_column_name="vector"
    ),
    response_column_names="answer",
)
corpus_schema = px.Schema(
    prompt_column_names=px.EmbeddingColumnNames(
        raw_data_column_name="text", vector_column_name="vector"
    )
)
# relaunch phoenix with a primary and corpus dataset to view embeddings
px.close_app()
session = px.launch_app(
    primary=px.Dataset(query_df, query_schema, "query"),
    corpus=px.Dataset(corpus_df.reset_index(drop=True), corpus_schema, "corpus"),
)
```

Phoenix를 실행한 다음 아래 단계에 따라 원하는 지표로 데이터를 시각화할 수 있습니다.

- `vector` 임베딩을 선택합니다.
- `Color By > dimension`을 선택한 다음 원하는 차원을 선택해, 충실성이나 답변 정확성 같은 Ragas 평가 점수 등 특정 필드로 데이터에 색을 입힙니다.
- `metric` 드롭다운에서 원하는 지표를 선택해 클러스터별 집계 지표를 봅니다.

![inspect clusters of embeddings, view aggregate metrics, and color your data by the metric of your choice](https://storage.googleapis.com/arize-phoenix-assets/assets/docs/notebooks/ragas/ragas_correctness_clusters.gif)

### 8. 요약

축하합니다! Ragas와 Phoenix를 사용해 LlamaIndex 쿼리 엔진을 만들고 평가했습니다. 배운 내용을 정리해 보겠습니다.

- Ragas로 테스트 데이터셋을 부트스트랩하고 충실성과 답변 정확성 같은 지표를 계산해 LlamaIndex 쿼리 엔진을 평가했습니다.
- OpenInference로 쿼리 엔진을 계측해 LlamaIndex와 Ragas의 내부 동작을 모두 관찰할 수 있었습니다.
- Phoenix로 스팬과 추적을 수집하고, 쉽게 살펴볼 수 있도록 평가를 가져오고, 임베딩된 쿼리와 검색된 문서를 시각화해 성능이 낮은 부분을 식별했습니다.

이 노트북은 Ragas와 Phoenix의 기능에 대한 소개일 뿐입니다. 더 알아보려면 [Ragas](https://docs.ragas.io/en/stable/)와 [Phoenix 문서](https://docs.arize.com/phoenix/)를 참고하세요.

이 튜토리얼이 마음에 들었다면 GitHub에서 ⭐를 남겨 주세요.

- [Ragas](https://github.com/vibrantlabsai/ragas)
- [Phoenix](https://github.com/Arize-ai/phoenix)
- [OpenInference](https://github.com/Arize-ai/openinference)

## LangSmith

[LangSmith](https://docs.smith.langchain.com/)는 대규모 언어 모델(LLM)을 활용하는 애플리케이션의 개발과 배포를 향상하도록 설계된 고급 도구입니다. LLM 워크플로를 추적하고, 분석하고, 최적화하는 포괄적인 프레임워크를 제공해 개발자가 애플리케이션 안의 복잡한 상호 작용을 더 쉽게 관리할 수 있게 해 줍니다.

이 튜토리얼은 LangSmith를 사용해 Ragas 평가의 추적을 기록하는 방법을 설명합니다. Ragas는 LangChain을 기반으로 만들어졌으므로 LangSmith만 설정하면 추적이 자동으로 기록됩니다.

### 1. LangSmith 설정하기

LangSmith를 설정하려면 다음 환경 변수를 설정해야 합니다(자세한 내용은 [LangSmith 문서](https://docs.smith.langchain.com/#quick-start)를 참고하세요).

```bash
export LANGCHAIN_TRACING_V2=true
export LANGCHAIN_ENDPOINT=https://api.smith.langchain.com
export LANGCHAIN_API_KEY=<your-api-key>
export LANGCHAIN_PROJECT=<your-project>  # Defaults to "default" if not set
```

### 2. 데이터셋 가져오기

평가 데이터셋을 만들거나 인스턴스를 평가할 때는 용어가 `SingleTurnSample`이나 `MultiTurnSample`에서 사용하는 스키마와 일치하는지 확인하세요.


```python
from ragas import EvaluationDataset


dataset = [
    {
        "user_input": "Which CEO is widely recognized for democratizing AI education through platforms like Coursera?",
        "retrieved_contexts": [
            "Andrew Ng, CEO of Landing AI, is known for his pioneering work in deep learning and for democratizing AI education through Coursera."
        ],
        "response": "Andrew Ng is widely recognized for democratizing AI education through platforms like Coursera.",
        "reference": "Andrew Ng, CEO of Landing AI, is known for democratizing AI education through Coursera.",
    },
    {
        "user_input": "Who is Sam Altman?",
        "retrieved_contexts": [
            "Sam Altman, CEO of OpenAI, has advanced AI research and advocates for safe, beneficial AI technologies."
        ],
        "response": "Sam Altman is the CEO of OpenAI and advocates for safe, beneficial AI technologies.",
        "reference": "Sam Altman, CEO of OpenAI, has advanced AI research and advocates for safe AI.",
    },
    {
        "user_input": "Who is Demis Hassabis and how did he gain prominence?",
        "retrieved_contexts": [
            "Demis Hassabis, CEO of DeepMind, is known for developing systems like AlphaGo that master complex games."
        ],
        "response": "Demis Hassabis is the CEO of DeepMind, known for developing systems like AlphaGo.",
        "reference": "Demis Hassabis, CEO of DeepMind, is known for developing AlphaGo.",
    },
    {
        "user_input": "Who is the CEO of Google and Alphabet Inc., praised for leading innovation across Google's product ecosystem?",
        "retrieved_contexts": [
            "Sundar Pichai, CEO of Google and Alphabet Inc., leads innovation across Google's product ecosystem."
        ],
        "response": "Sundar Pichai is the CEO of Google and Alphabet Inc., praised for leading innovation across Google's product ecosystem.",
        "reference": "Sundar Pichai, CEO of Google and Alphabet Inc., leads innovation across Google's product ecosystem.",
    },
    {
        "user_input": "How did Arvind Krishna transform IBM?",
        "retrieved_contexts": [
            "Arvind Krishna, CEO of IBM, transformed the company by focusing on cloud computing and AI solutions."
        ],
        "response": "Arvind Krishna transformed IBM by focusing on cloud computing and AI solutions.",
        "reference": "Arvind Krishna, CEO of IBM, transformed the company through cloud computing and AI.",
    },
]

evaluation_dataset = EvaluationDataset.from_list(dataset)
```

### 3. ragas 지표 추적하기

데이터셋에 Ragas 평가를 실행하면 지정한 프로젝트 이름 또는 "default" 아래의 LangSmith 대시보드에 추적이 나타납니다.


```python
from ragas import evaluate
from ragas.llms import LangchainLLMWrapper
from langchain_openai import ChatOpenAI
from ragas.metrics import LLMContextRecall, Faithfulness, FactualCorrectness

llm = ChatOpenAI(model="gpt-4o-mini")
evaluator_llm = LangchainLLMWrapper(llm)

result = evaluate(
    dataset=evaluation_dataset,
    metrics=[LLMContextRecall(), Faithfulness(), FactualCorrectness()],
    llm=evaluator_llm,
)

result
```

출력
```
Evaluating:   0%|          | 0/15 [00:00<?, ?it/s]

{'context_recall': 1.0000, 'faithfulness': 0.9333, 'factual_correctness': 0.8520}
```

### 4. LangSmith 대시보드
![jpeg](../../../ragas/_static/langsmith_dashboard.png.webp)
