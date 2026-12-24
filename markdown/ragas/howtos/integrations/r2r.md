<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/r2r/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# R2R 통합

R2R은 멀티모달 콘텐츠 수집, 하이브리드 검색 기능, 사용자/문서 관리 등 운영 환경에 바로 쓸 수 있는 기능을 갖춘 AI 검색 증강 생성(RAG)용 올인원 솔루션입니다.

## 개요
이 튜토리얼에서는 다음을 수행합니다.

- R2R의 `/rag` 엔드포인트를 활용해 작은 데이터셋에 검색 증강 생성(RAG)을 수행합니다.
- 생성된 응답을 평가합니다.
- 평가의 추적을 분석합니다.

## R2R 설정

#### 의존성 설치하기

시작하려면 필요한 패키지를 설치합니다.


```python
%pip install r2r -q
```

#### 로컬 환경 설정하기

`R2R_API_KEY`, `OPENAI_API_KEY`, `RAGAS_APP_TOKEN`(선택 사항)을 구성합니다.


```python
from dotenv import load_dotenv

load_dotenv()
```

#### 데이터 가져오기


```python
dataset = [
    "OpenAI is one of the most recognized names in the large language model space, known for its GPT series of models. These models excel at generating human-like text and performing tasks like creative writing, answering questions, and summarizing content. GPT-4, their latest release, has set benchmarks in understanding context and delivering detailed responses.",
    "Anthropic is well-known for its Claude series of language models, designed with a strong focus on safety and ethical AI behavior. Claude is particularly praised for its ability to follow complex instructions and generate text that aligns closely with user intent.",
    "DeepMind, a division of Google, is recognized for its cutting-edge Gemini models, which are integrated into various Google products like Bard and Workspace tools. These models are renowned for their conversational abilities and their capacity to handle complex, multi-turn dialogues.",
    "Meta AI is best known for its LLaMA (Large Language Model Meta AI) series, which has been made open-source for researchers and developers. LLaMA models are praised for their ability to support innovation and experimentation due to their accessibility and strong performance.",
    "Meta AI with it's LLaMA models aims to democratize AI development by making high-quality models available for free, fostering collaboration across industries. Their open-source approach has been a game-changer for researchers without access to expensive resources.",
    "Microsoft’s Azure AI platform is famous for integrating OpenAI’s GPT models, enabling businesses to use these advanced models in a scalable and secure cloud environment. Azure AI powers applications like Copilot in Office 365, helping users draft emails, generate summaries, and more.",
    "Amazon’s Bedrock platform is recognized for providing access to various language models, including its own models and third-party ones like Anthropic’s Claude and AI21’s Jurassic. Bedrock is especially valued for its flexibility, allowing users to choose models based on their specific needs.",
    "Cohere is well-known for its language models tailored for business use, excelling in tasks like search, summarization, and customer support. Their models are recognized for being efficient, cost-effective, and easy to integrate into workflows.",
    "AI21 Labs is famous for its Jurassic series of language models, which are highly versatile and capable of handling tasks like content creation and code generation. The Jurassic models stand out for their natural language understanding and ability to generate detailed and coherent responses.",
    "In the rapidly advancing field of artificial intelligence, several companies have made significant contributions with their large language models. Notable players include OpenAI, known for its GPT Series (including GPT-4); Anthropic, which offers the Claude Series; Google DeepMind with its Gemini Models; Meta AI, recognized for its LLaMA Series; Microsoft Azure AI, which integrates OpenAI’s GPT Models; Amazon AWS (Bedrock), providing access to various models including Claude (Anthropic) and Jurassic (AI21 Labs); Cohere, which offers its own models tailored for business use; and AI21 Labs, known for its Jurassic Series. These companies are shaping the landscape of AI by providing powerful models with diverse capabilities.",
]
```

#### R2R 클라이언트 설정하기


```python
from r2r import R2RClient

client = R2RClient()
```

#### 데이터 수집하기


```python
ingest_response = client.documents.create(
    chunks=dataset,
)
```

#### `/rag` 엔드포인트 사용하기

[`/rag`](https://r2r-docs.sciphi.ai/api-and-sdks/retrieval/rag-app) 엔드포인트는 검색 결과를 언어 모델 출력과 통합해 검색 증강 생성을 지원합니다. 생성 과정은 `rag_generation_config` 매개변수로 사용자 지정할 수 있고, 검색 과정은 `search_settings`로 구성할 수 있습니다.


```python
query = "What makes Meta AI’s LLaMA models stand out?"

search_settings = {
    "limit": 2,
    "graph_settings": {"enabled": False, "limit": 2},
}

response = client.retrieval.rag(query=query, search_settings=search_settings)

print(response.results.generated_answer)
```
출력
```
Meta AI’s LLaMA models stand out due to their open-source nature, which supports innovation and experimentation by making high-quality models accessible to researchers and developers [1]. This approach democratizes AI development, fostering collaboration across industries and enabling researchers without access to expensive resources to work with advanced AI models [2].
```

## 평가

#### **Ragas로 `R2R Client` 평가하기**

`R2R Client`가 준비되었으므로 평가에 Ragas `r2r` 통합을 사용할 수 있습니다. 이 과정에는 다음 핵심 구성 요소가 관여합니다.

- **1. R2R 클라이언트와 구성**
RAG 설정을 지정하는 `R2RClient`와 `/rag` 구성입니다.

- **2. 평가 데이터셋**
Ragas 지표에 필요한 모든 입력을 포함하는 Ragas `EvaluationDataset`이 필요합니다.

- **3. Ragas 지표**
Ragas는 충실성, 답변 관련성, 컨텍스트 재현율 등 RAG의 여러 측면을 평가하는 다양한 평가 지표를 제공합니다. 사용 가능한 지표의 전체 목록은 [Ragas 문서](https://docs.ragas.io/en/latest/concepts/metrics/available_metrics/)에서 살펴볼 수 있습니다.


#### Ragas EvaluationDataset 구성하기
[`EvaluationDataset`](../../concepts/components/eval_dataset.md)은 평가 샘플을 나타내도록 설계된 Ragas의 데이터 유형입니다. 구조와 사용법에 대한 자세한 내용은 [핵심 개념 섹션](../../concepts/components/eval_dataset.md)에서 확인할 수 있습니다.

ragas의 `transform_to_ragas_dataset` 함수를 사용해 데이터의 EvaluationDataset을 얻습니다.

```python
questions = [
    "Who are the major players in the large language model space?",
    "What is Microsoft’s Azure AI platform known for?",
    "What kind of models does Cohere provide?",
]

references = [
    "The major players include OpenAI (GPT Series), Anthropic (Claude Series), Google DeepMind (Gemini Models), Meta AI (LLaMA Series), Microsoft Azure AI (integrating GPT Models), Amazon AWS (Bedrock with Claude and Jurassic), Cohere (business-focused models), and AI21 Labs (Jurassic Series).",
    "Microsoft’s Azure AI platform is known for integrating OpenAI’s GPT models, enabling businesses to use these models in a scalable and secure cloud environment.",
    "Cohere provides language models tailored for business use, excelling in tasks like search, summarization, and customer support.",
]

r2r_responses = []

search_settings = {
    "limit": 2,
    "graph_settings": {"enabled": False, "limit": 2},
}

for que in questions:
    response = client.retrieval.rag(query=que, search_settings=search_settings)
    r2r_responses.append(response)
```


```python
from ragas.integrations.r2r import transform_to_ragas_dataset

ragas_eval_dataset = transform_to_ragas_dataset(
    user_inputs=questions, r2r_responses=r2r_responses, references=references
)
```
출력
```
EvaluationDataset(features=['user_input', 'retrieved_contexts', 'response', 'reference'], len=3)
```


#### 지표 선택하기

RAG 엔드포인트를 평가하기 위해 다음 지표를 사용합니다.

- [응답 관련성(Response Relevancy)](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/answer_relevance/#response-relevancy): 응답이 사용자의 입력(쿼리)과 얼마나 관련 있는지 측정합니다.
- [컨텍스트 정밀도(Context Precision)](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/context_precision/): 관련 문서(또는 정보 조각) 중 몇 개가 성공적으로 검색되었는지 측정합니다.
- [충실성(Faithfulness)](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/): 응답이 검색된 컨텍스트와 사실적으로 얼마나 일관되는지 측정합니다.


```python
from ragas.metrics import AnswerRelevancy, ContextPrecision, Faithfulness
from ragas import evaluate
from langchain_openai import ChatOpenAI
from ragas.llms import LangchainLLMWrapper

llm = ChatOpenAI(model="gpt-4o-mini")
evaluator_llm = LangchainLLMWrapper(llm)

ragas_metrics = [
    AnswerRelevancy(llm=evaluator_llm),
    ContextPrecision(llm=evaluator_llm),
    Faithfulness(llm=evaluator_llm),
]

results = evaluate(dataset=ragas_eval_dataset, metrics=ragas_metrics)
```
출력
```
Querying Client: 100%|██████████| 3/3 [00:00<?, ?it/s]

Evaluating: 100%|██████████| 9/9 [00:00<?, ?it/s]
```


<!-- output --><div><table border="1" class="dataframe"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>retrieved_contexts</th><th>response</th><th>reference</th><th>answer_relevancy</th><th>context_precision</th><th>faithfulness</th></tr></thead><tbody><tr><th>0</th><td>Who are the major players in the large languag...</td><td>[In the rapidly advancing field of artificial ...</td><td>The major players in the large language model ...</td><td>The major players include OpenAI (GPT Series),...</td><td>1.000000</td><td>1.0</td><td>1.000000</td></tr><tr><th>1</th><td>What is Microsoft’s Azure AI platform known for?</td><td>[Microsoft’s Azure AI platform is famous for i...</td><td>Microsoft’s Azure AI platform is known for int...</td><td>Microsoft’s Azure AI platform is known for int...</td><td>0.948908</td><td>1.0</td><td>0.833333</td></tr><tr><th>2</th><td>What kind of models does Cohere provide?</td><td>[Cohere is well-known for its language models ...</td><td>Cohere provides language models tailored for b...</td><td>Cohere provides language models tailored for b...</td><td>0.903765</td><td>1.0</td><td>1.000000</td></tr></tbody></table></div>


#### 평가 추적하기

평가에서 나온 점수를 더 잘 이해하기 위해 아래 코드로 추적과 판정의 이유를 얻을 수 있습니다.


```python
results.upload()
```
![](../../../../ragas/_static/r2r_integration_ragas_app.png.webp)

즐거운 코딩 하세요
