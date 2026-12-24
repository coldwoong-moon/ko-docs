<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/_opik/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Comet Opik

이 노트북에서는 RAG(검색 증강 생성) 파이프라인을 모니터링하고 평가하기 위해 Opik을 Ragas와 함께 사용하는 방법을 소개합니다.

Opik을 Ragas와 함께 사용하는 주된 방법은 두 가지입니다.

1. Ragas 지표를 사용해 추적에 점수 매기기
2. Ragas `evaluate` 함수를 사용해 데이터셋에 점수 매기기

<center><img src="https://raw.githubusercontent.com/comet-ml/opik/main/apps/opik-documentation/documentation/static/img/opik-project-dashboard.png" alt="Comet Opik project dashboard screenshot with list of traces and spans" width="600" style="border: 0.5px solid #ddd;"/></center>

## 설정

[Comet](https://www.comet.com/site?utm_medium=docs&utm_source=ragas&utm_campaign=opik)은 Opik 플랫폼의 호스팅 버전을 제공합니다. [계정을 만들고](https://www.comet.com/signup?from=llm&utm_medium=docs&utm_source=ragas&utm_campaign=opik) API 키를 받으면 됩니다.

> Opik 플랫폼을 로컬에서 실행할 수도 있습니다. 자세한 내용은 [설치 안내서](https://www.comet.com/docs/opik/self-host/self_hosting_opik?utm_medium=docs&utm_source=ragas&utm_campaign=opik/)를 참고하세요.


```python
import getpass
import os

os.environ["OPIK_API_KEY"] = getpass.getpass("Opik API Key: ")
os.environ["OPIK_WORKSPACE"] = input(
    "Comet workspace (often the same as your username): "
)
```

Opik 플랫폼을 로컬에서 실행한다면 다음을 설정하면 됩니다.


```python
# import os
# os.environ["OPIK_URL_OVERRIDE"] = "http://localhost:5173/api"
```

## 환경 준비하기

먼저 필요한 라이브러리를 설치하고, OpenAI API 키를 구성하고, 새 Opik 데이터셋을 만듭니다.


```python
%pip install opik --quiet

import getpass
import os

os.environ["OPENAI_API_KEY"] = getpass.getpass("Enter your OpenAI API key: ")
```


## Opik을 Ragas와 통합하기

### Ragas 지표를 사용해 추적에 점수 매기기

Ragas는 RAG 파이프라인의 품질을 평가하는 데 사용할 수 있는 지표의 집합을 제공하며, 여기에는 `answer_relevancy`, `answer_similarity`, `answer_correctness`, `context_precision`, `context_recall`, `context_entity_recall`, `summarization_score` 등이 포함됩니다. 지표의 전체 목록은 [Ragas 문서](https://docs.ragas.io/en/latest/references/metrics.html#)에서 확인할 수 있습니다.

이 지표들은 즉석에서 계산해 Opik의 추적이나 스팬에 기록할 수 있습니다. 이 예제에서는 먼저 간단한 RAG 파이프라인을 만든 다음 `answer_relevancy` 지표를 사용해 점수를 매깁니다.

#### Ragas 지표 만들기

`evaluate` 함수를 사용하지 않고 Ragas 지표를 사용하려면 `RunConfig` 객체와 LLM 공급자로 지표를 초기화해야 합니다. 이 예제에서는 Opik 추적기를 활성화한 상태로 LangChain을 LLM 공급자로 사용합니다.

먼저 Ragas 지표를 초기화합니다.


```python
# Import the metric
# Import some additional dependencies
from langchain_openai.chat_models import ChatOpenAI
from langchain_openai.embeddings import OpenAIEmbeddings

from ragas.embeddings import LangchainEmbeddingsWrapper
from ragas.llms import LangchainLLMWrapper
from ragas.metrics import AnswerRelevancy

# Initialize the Ragas metric
llm = LangchainLLMWrapper(ChatOpenAI())
emb = LangchainEmbeddingsWrapper(OpenAIEmbeddings())

answer_relevancy_metric = AnswerRelevancy(llm=llm, embeddings=emb)
```

지표가 초기화되면 이를 사용해 샘플 질문에 점수를 매길 수 있습니다. 지표 채점은 비동기로 이루어지므로 채점 함수를 실행하려면 `asyncio` 라이브러리를 사용해야 합니다.


```python
# Run this cell first if you are running this in a Jupyter notebook
import nest_asyncio

nest_asyncio.apply()
```


```python
import asyncio

from ragas.dataset_schema import SingleTurnSample
from ragas.integrations.opik import OpikTracer


# Define the scoring function
def compute_metric(metric, row):
    row = SingleTurnSample(**row)

    opik_tracer = OpikTracer()

    async def get_score(opik_tracer, metric, row):
        score = await metric.single_turn_ascore(row, callbacks=[OpikTracer()])
        return score

    # Run the async function using the current event loop
    loop = asyncio.get_event_loop()

    result = loop.run_until_complete(get_score(opik_tracer, metric, row))
    return result


# Score a simple example
row = {
    "user_input": "What is the capital of France?",
    "response": "Paris",
    "retrieved_contexts": ["Paris is the capital of France.", "Paris is in France."],
}

score = compute_metric(answer_relevancy_metric, row)
print("Answer Relevancy score:", score)
```

```text
Answer Relevancy score: 1.0
```


이제 Opik으로 이동하면 `Default Project` 프로젝트에 새 추적이 만들어진 것을 볼 수 있습니다.

#### 추적에 점수 매기기

`update_current_trace` 함수로 현재 추적을 가져오고 그 함수에 피드백 점수를 전달해 추적에 점수를 매길 수 있습니다.

이 방식의 장점은 채점 스팬이 추적에 추가되어 RAG 파이프라인을 더 세밀하게 분석할 수 있다는 것입니다. 그러나 Ragas 지표 계산을 동기적으로 실행하므로 운영 환경의 사용 사례에는 적합하지 않을 수 있습니다.


```python
from opik import track
from opik.opik_context import update_current_trace


@track
def retrieve_contexts(question):
    # Define the retrieval function, in this case we will hard code the contexts
    return ["Paris is the capital of France.", "Paris is in France."]


@track
def answer_question(question, contexts):
    # Define the answer function, in this case we will hard code the answer
    return "Paris"


@track(name="Compute Ragas metric score", capture_input=False)
def compute_rag_score(answer_relevancy_metric, question, answer, contexts):
    # Define the score function
    row = {"user_input": question, "response": answer, "retrieved_contexts": contexts}
    score = compute_metric(answer_relevancy_metric, row)
    return score


@track
def rag_pipeline(question):
    # Define the pipeline
    contexts = retrieve_contexts(question)
    answer = answer_question(question, contexts)

    score = compute_rag_score(answer_relevancy_metric, question, answer, contexts)
    update_current_trace(
        feedback_scores=[{"name": "answer_relevancy", "value": round(score, 4)}]
    )

    return answer


rag_pipeline("What is the capital of France?")
```


```text
'Paris'
```


from datasets import load_dataset

from ragas import evaluate
from ragas.metrics import answer_relevancy, context_precision, faithfulness

fiqa_eval = load_dataset("vibrantlabsai/fiqa", "ragas_eval")

# Reformat the dataset to match the schema expected by the Ragas evaluate function
dataset = fiqa_eval["baseline"].select(range(3))

dataset = dataset.map(
    lambda x: {
        "user_input": x["question"],
        "reference": x["ground_truth"],
        "retrieved_contexts": x["contexts"],
    }
)

opik_tracer_eval = OpikTracer(tags=["ragas_eval"], metadata={"evaluation_run": True})

result = evaluate(
    dataset,
    metrics=[context_precision, faithfulness, answer_relevancy],
    callbacks=[opik_tracer_eval],
)

print(result)


```python
from datasets import load_dataset

from ragas import evaluate
from ragas.metrics import answer_relevancy, context_precision, faithfulness

fiqa_eval = load_dataset("vibrantlabsai/fiqa", "ragas_eval")

# Reformat the dataset to match the schema expected by the Ragas evaluate function
dataset = fiqa_eval["baseline"].select(range(3))

dataset = dataset.map(
    lambda x: {
        "user_input": x["question"],
        "reference": x["ground_truth"],
        "retrieved_contexts": x["contexts"],
    }
)

opik_tracer_eval = OpikTracer(tags=["ragas_eval"], metadata={"evaluation_run": True})

result = evaluate(
    dataset,
    metrics=[context_precision, faithfulness, answer_relevancy],
    callbacks=[opik_tracer_eval],
)

print(result)
```


```text
Evaluating:   0%|          | 0/6 [00:00<?, ?it/s]


{'context_precision': 1.0000, 'faithfulness': 0.7375, 'answer_relevancy': 0.9889}
```
