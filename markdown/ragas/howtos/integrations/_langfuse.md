<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/_langfuse/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Langfuse

Ragas와 Langfuse는 검색 증강 생성(RAG) 파이프라인을 평가하고 모니터링하는 데 도움이 되는 강력한 조합입니다.

## Langfuse란 무엇인가요?

Langfuse([GitHub](https://github.com/langfuse/langfuse))는 LLM [추적](https://langfuse.com/docs/tracing), [프롬프트 관리](https://langfuse.com/docs/prompts/get-started), [평가](https://langfuse.com/docs/scores/overview)를 위한 오픈 소스 플랫폼입니다. 추적과 스팬에 점수를 매겨 RAG 파이프라인의 성능에 대한 통찰을 얻을 수 있게 해 줍니다. Langfuse는 [OpenAI](https://langfuse.com/docs/integrations/openai/python/get-started), [LangChain](https://langfuse.com/docs/integrations/langchain/tracing) 등 [다양한 통합](https://langfuse.com/docs/integrations/overview)을 지원합니다.

## Langfuse를 Ragas와 함께 사용할 때의 핵심 이점

- **추적에 점수 매기기**: 추적과 스팬에 [점수를 매겨](https://langfuse.com/docs/scores/overview) RAG 파이프라인의 성능에 대한 통찰을 얻습니다.
- **상세한 분석**: 추적을 세분화하고 [분석](https://langfuse.com/docs/analytics/overview)해 품질이 낮은 점수를 식별하고 시스템의 성능을 개선합니다.
- **점수 보고**: 특정 사용 사례와 사용자 세그먼트에 대한 상세한 보고서를 자세히 살펴봅니다.

Ragas([GitHub](https://github.com/vibrantlabsai/ragas))는 특히 RAG 파이프라인의 추적/스팬에 [모델 기반 평가](https://langfuse.com/docs/scores/model-based-evals)를 실행하는 데 도움이 되는 오픈 소스 도구입니다. Ragas는 RAG 파이프라인의 다양한 측면을 참조 없이 평가할 수 있습니다. 참조가 필요 없으므로 평가를 실행할 때 정답이 없어도 되며, Langfuse로 수집한 운영 추적에 실행할 수 있습니다.

## 시작하기

이 안내서는 Ragas와 Langfuse를 사용한 RAG 평가의 종단 간 예제를 차근차근 설명합니다.

### 환경

API 키를 받으려면 Langfuse에 [가입하세요](https://cloud.langfuse.com).


```python
import os

# get keys for your project from https://cloud.langfuse.com
os.environ["LANGFUSE_SECRET_KEY"] = "sk-..."
os.environ["LANGFUSE_PUBLIC_KEY"] = "pk-..."

# your openai key
# os.environ["OPENAI_API_KEY"] = "sk-..."
```


```python
%pip install datasets ragas llama_index python-dotenv --upgrade
```

### 데이터

이 예제에서는 RAG 시스템에 쿼리하고 그 출력을 수집해 이미 준비된 데이터셋을 사용합니다. Langfuse에서 운영 데이터를 가져오는 방법은 아래 안내를 참고하세요.

데이터셋에는 다음 열이 들어 있습니다.

- `question`: *list[str]* - RAG 파이프라인을 평가할 질문입니다.
- `answer`: *list[str]* - RAG 파이프라인에서 생성되어 사용자에게 제공된 답변입니다.
- `contexts`: *list[list[str]]* - 질문에 답하기 위해 LLM에 전달된 컨텍스트입니다.
- `ground_truth`: list[list[str]] - 질문에 대한 정답입니다. 그러나 이 경우 정답 데이터에 접근할 수 없으므로 온라인 평가에서는 무시해도 됩니다.


```python
from datasets import load_dataset

amnesty_qa = load_dataset("vibrantlabsai/amnesty_qa", "english_v2")["eval"]
amnesty_qa
```

    Found cached dataset amnesty_qa (/home/jjmachan/.cache/huggingface/datasets/vibrantlabs___amnesty_qa/english_v2/2.0.0/d0ed9800191a31943ee52a5c22ee4305e28a33f5edcd9a323802112cff07cc24)


      0%|          | 0/1 [00:00<?, ?it/s]


    Dataset({
        features: ['question', 'ground_truth', 'answer', 'contexts'],
        num_rows: 20
    })


### 지표
이 예제에서는 Ragas 라이브러리의 다음 지표를 사용합니다.

- [`faithfulness`](https://docs.ragas.io/en/latest/concepts/metrics/faithfulness.html): 주어진 컨텍스트에 대한 생성된 답변의 사실적 일관성을 측정합니다.
- [`answer_relevancy`](https://docs.ragas.io/en/latest/concepts/metrics/answer_relevance.html): 답변 관련성은 생성된 답변이 주어진 프롬프트에 얼마나 요점에 맞고 관련 있는지 평가하는 데 초점을 맞춥니다.
- [`context precision`](https://docs.ragas.io/en/latest/concepts/metrics/context_precision.html): 컨텍스트 정밀도는 컨텍스트에 있는 정답 관련 항목이 모두 더 높은 순위에 있는지 평가하는 지표입니다. 이상적으로는 모든 관련 청크가 최상위 순위에 나타나야 합니다. 이 지표는 질문과 컨텍스트를 사용해 계산하며, 값의 범위는 0에서 1 사이이고 점수가 높을수록 정밀도가 좋습니다.
- [`aspect_critique`](https://docs.ragas.io/en/latest/concepts/metrics/critique.html): 무해성과 정확성 같은 미리 정의된 측면을 바탕으로 제출물을 평가하도록 설계되었습니다. 또한 사용자는 특정 기준에 따라 제출물을 평가하기 위한 자신만의 측면을 유연하게 정의할 수 있습니다.

이 지표들과 그 동작 방식에 대해 더 알아보려면 [문서](https://docs.ragas.io/en/latest/concepts/metrics/index.html)를 살펴보세요.


```python
# import metrics
from ragas.metrics import faithfulness, answer_relevancy, context_precision
from ragas.metrics.critique import SUPPORTED_ASPECTS, harmfulness

# metrics you chose
metrics = [faithfulness, answer_relevancy, context_precision, harmfulness]
```

다음으로 원하는 LLM과 임베딩을 사용해 지표를 초기화합니다. 이 예제에서는 OpenAI를 사용합니다.


```python
from ragas.run_config import RunConfig
from ragas.metrics.base import MetricWithLLM, MetricWithEmbeddings


# util function to init Ragas Metrics
def init_ragas_metrics(metrics, llm, embedding):
    for metric in metrics:
        if isinstance(metric, MetricWithLLM):
            metric.llm = llm
        if isinstance(metric, MetricWithEmbeddings):
            metric.embeddings = embedding
        run_config = RunConfig()
        metric.init(run_config)
```


```python
from langchain_openai.chat_models import ChatOpenAI
from langchain_openai.embeddings import OpenAIEmbeddings

# wrappers
from ragas.llms import LangchainLLMWrapper
from ragas.embeddings import LangchainEmbeddingsWrapper

llm = ChatOpenAI()
emb = OpenAIEmbeddings()

init_ragas_metrics(
    metrics,
    llm=LangchainLLMWrapper(llm),
    embedding=LangchainEmbeddingsWrapper(emb),
)
```

### 설정
Ragas에서 모델 기반 평가를 사용하는 방법은 2가지입니다.

1. **각 추적에 점수 매기기**: 각 추적 항목에 대해 평가를 실행합니다. RAG 파이프라인에 대한 각 호출의 성능을 훨씬 더 잘 파악할 수 있지만 비용이 많이 들 수 있습니다
2. **배치로 점수 매기기**: 이 방법에서는 주기적으로 추적의 무작위 샘플을 뽑아 점수를 매깁니다. 비용이 줄고 앱의 성능을 대략 추정할 수 있지만 중요한 샘플을 놓칠 수 있습니다.

이 쿡북에서는 두 가지를 모두 설정하는 방법을 보여 줍니다.

### 추적에 점수 매기기

단일 추적의 작은 예를 들어 Ragas로 점수를 매기는 방법을 살펴보겠습니다. 먼저 데이터를 불러오겠습니다.


```python
row = amnesty_qa[0]
print("question: ", row["question"])
print("answer: ", row["answer"])
```

```text
question:  What are the global implications of the USA Supreme Court ruling on abortion?
answer:  The global implications of the USA Supreme Court ruling on abortion can be significant, as it sets a precedent for other countries and influences the global discourse on reproductive rights. Here are some potential implications:

1. Influence on other countries: The Supreme Court's ruling can serve as a reference point for other countries grappling with their own abortion laws. It can provide legal arguments and reasoning that advocates for reproductive rights can use to challenge restrictive abortion laws in their respective jurisdictions.

2. Strengthening of global reproductive rights movements: A favorable ruling by the Supreme Court can energize and empower reproductive rights movements worldwide. It can serve as a rallying point for activists and organizations advocating for women's rights, leading to increased mobilization and advocacy efforts globally.

3. Counteracting anti-abortion movements: Conversely, a ruling that restricts abortion rights can embolden anti-abortion movements globally. It can provide legitimacy to their arguments and encourage similar restrictive measures in other countries, potentially leading to a rollback of existing reproductive rights.

4. Impact on international aid and policies: The Supreme Court's ruling can influence international aid and policies related to reproductive health. It can shape the priorities and funding decisions of donor countries and organizations, potentially leading to increased support for reproductive rights initiatives or conversely, restrictions on funding for abortion-related services.

5. Shaping international human rights standards: The ruling can contribute to the development of international human rights standards regarding reproductive rights. It can influence the interpretation and application of existing human rights treaties and conventions, potentially strengthening the recognition of reproductive rights as fundamental human rights globally.

6. Global health implications: The Supreme Court's ruling can have implications for global health outcomes, particularly in countries with restrictive abortion laws. It can impact the availability and accessibility of safe and legal abortion services, potentially leading to an increase in unsafe abortions and related health complications.

It is important to note that the specific implications will depend on the nature of the Supreme Court ruling and the subsequent actions taken by governments, activists, and organizations both within and outside the United States.
```


이제 앱을 계측할 Langfuse 클라이언트 SDK를 초기화하겠습니다.


```python
from langfuse import Langfuse

langfuse = Langfuse()
```

여기서는 선택한 지표로 추적에 점수를 매기는 유틸리티 함수를 정의합니다.


```python
async def score_with_ragas(query, chunks, answer):
    scores = {}
    for m in metrics:
        print(f"calculating {m.name}")
        scores[m.name] = await m.ascore(
            row={"question": query, "contexts": chunks, "answer": answer}
        )
    return scores
```


```python
question, contexts, answer = row["question"], row["contexts"], row["answer"]
await score_with_ragas(question, contexts, answer)
```

```text
calculating faithfulness
calculating answer_relevancy


Using 'context_precision' without ground truth will be soon depreciated. Use 'context_utilization' instead


calculating context_precision
calculating harmfulness


{'faithfulness': 0.0,
 'answer_relevancy': 0.9999999999999996,
 'context_precision': 0.9999999999,
 'harmfulness': 0}
```


각 요청마다 점수를 계산합니다. 아래에는 다음 단계를 수행하는 더미 애플리케이션을 개괄했습니다.

1. 사용자에게서 질문을 받습니다
2. 사용자의 질문에 답하는 데 사용할 수 있는 컨텍스트를 데이터베이스나 벡터 저장소에서 가져옵니다
3. 질문과 컨텍스트를 LLM에 전달해 답변을 생성합니다

이 모든 단계는 Langfuse의 단일 추적 안에 스팬으로 기록됩니다. 추적과 스팬에 대한 자세한 내용은 [Langfuse 문서](https://langfuse.com/docs/tracing)에서 읽을 수 있습니다.


```python
# the logic of the dummy application is
# given a question fetch the correspoinding contexts and answers from a dict

import hashlib


def hash_string(input_string):
    return hashlib.sha256(input_string.encode()).hexdigest()


q_to_c = {}  # map between question and context
q_to_a = {}  # map between question and answer
for row in amnesty_qa:
    q_hash = hash_string(row["question"])
    q_to_c[q_hash] = row["contexts"]
    q_to_a[q_hash] = row["answer"]
```


```python
# if your running this in a notebook - please run this cell
# to manage asyncio event loops
import nest_asyncio

nest_asyncio.apply()
```


```python
from langfuse.decorators import observe, langfuse_context
from asyncio import run


@observe()
def retriver(question: str):
    return q_to_c[question]


@observe()
def generator(question):
    return q_to_a[question]


@observe()
def rag_pipeline(question):
    q_hash = hash_string(question)
    contexts = retriver(q_hash)
    generated_answer = generator(q_hash)

    # score the runs
    score = run(score_with_ragas(question, contexts, answer=generated_answer))
    for s in score:
        langfuse_context.score_current_trace(name=s, value=score[s])
    return generated_answer
```


```python
question, contexts, answer = row["question"], row["contexts"], row["answer"]
generated_answer = rag_pipeline(amnesty_qa[0]["question"])
```

```text
calculating faithfulness
calculating answer_relevancy


Using 'context_precision' without ground truth will be soon depreciated. Use 'context_utilization' instead


calculating context_precision
calculating harmfulness
```


### Langfuse에서 점수 분석하기

Langfuse UI에서 점수를 [분석](https://langfuse.com/docs/analytics/overview)하고 각 질문이나 사용자에 대한 점수를 자세히 살펴볼 수 있습니다.

→ 아직 Langfuse를 사용하지 않나요? [대화형 데모](https://langfuse.com/docs/demo)에서 대시보드를 살펴보세요.

![Trace with RAGAS scores](https://langfuse.com/images/docs/ragas-trace-score.png)

채점은 블로킹 방식이므로, 점수가 계산되기를 기다리기 전에 생성된 답변을 먼저 보냈는지 확인하세요. 또는 `score_with_ragas()`를 별도의 스레드에서 실행하고 `trace_id`를 전달해 점수를 기록할 수도 있습니다.

## 리소스

- Ragas로 모델 기반 평가를 실행하는 방법을 더 알아보려면 [모델 기반 평가](https://langfuse.com/docs/scores/model-based-evals) 안내서를 살펴보세요.
- LLM 애플리케이션을 분석하고 개선하는 방법은 [여기](https://langfuse.com/faq/all/llm-analytics-101)에서 더 알아보세요.

## 피드백

피드백이나 요청이 있으면 GitHub [이슈](https://langfuse.com/issue)를 만들거나 [Discord](https://discord.langfuse.com/)에서 커뮤니티와 작업을 공유해 주세요.
