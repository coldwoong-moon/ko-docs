<!-- 원문: https://deepeval.com/tutorials/rag-qa-agent/improvement | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가로 RAG 개선하기

이 섹션에서는 `deepeval`의 평가를 사용해 RAG 에이전트의 여러 하이퍼파라미터를 반복 시험하며 어느 것이 가장 잘 작동하는지 확인하겠습니다.

대부분의 LLM 애플리케이션 중에서도 특히 **검색 증강 생성(RAG)** 애플리케이션에는 에이전트의 성능을 크게 개선하는 조정 가능한 하이퍼파라미터가 매우 많습니다. 그중 일부는 다음과 같습니다.

- 벡터 저장소(*지식 베이스를 저장하는 데 사용하는 벡터 데이터베이스*)
- 임베딩 모델(*데이터를 수치 표현으로 변환하는 데 사용하는 모델*)
- 청크 크기(*문서를 분할할 때 각 텍스트 조각의 길이*)
- 청크 겹침(*컨텍스트를 유지하기 위해 청크 사이에 공유하는 단어 수*)
- 생성기 모델(*검색된 정보를 사용해 답을 만드는 모델*)
- k 크기(*검색하는 문서 수*)
- 프롬프트 템플릿(*생성기에서 응답을 생성하는 데 사용하는 프롬프트*)

## 데이터셋 가져오기

이전 섹션에서 [데이터셋을 만들어](https://deepeval.com/tutorials/rag-qa-agent/tutorial-rag-qa-evaluation#creating-dataset) 클라우드에 저장하는 방법을 살펴보았습니다. 이제 그 데이터셋을 가져와 테스트 케이스를 생성하고 RAG 에이전트를 평가하는 데 필요한 만큼 여러 번 사용할 수 있습니다.

클라우드에서 데이터셋을 가져오는 방법은 다음과 같습니다.

```python
from deepeval.dataset import EvaluationDataset

dataset = EvaluationDataset()
dataset.pull(alias="QA Agent Dataset")
```

가져온 데이터셋에는 골든이 들어 있으며, 이를 사용해 런타임에 테스트 케이스를 만들고 평가를 실행할 수 있습니다. 가져온 데이터셋으로 테스트 케이스를 만드는 예시는 다음과 같습니다.

```python
from deepeval.test_case import LLMTestCase
from qa_agent import RAGAgent # import your RAG QA Agent here

# Evaluate for each golden
document_path = ["theranos_legacy.txt"]
retriever = RAGAgent(document_path)

retriever_test_cases = []
generator_test_cases = []
for golden in dataset.goldens:
    retrieved_docs = retriever.retrieve(golden.input)
    generated_answer = retriever.generate(golden.input, retrieved_docs)
    test_case = LLMTestCase(
        input=golden.input,
        actual_output=str(generated_answer),
        expected_output=golden.expected_output,
        retrieval_context=retrieved_docs
    )
    generator_test_cases.append(test_case)
    retriever_test_cases.append(test_case)

print(len(retriever_test_cases))
print(len(generator_test_cases))
```

이 테스트 케이스를 사용해 언제 어디서나 RAG 에이전트를 평가할 수 있습니다. `pull()`은 Confident AI에서 데이터셋을 로드하므로, 이전 섹션에서 `dataset.push()`로 데이터셋을 푸시했다고 가정합니다. 자세한 내용은 [평가 데이터셋](../../docs/evaluation-datasets.md)을 참고하세요.

## 하이퍼파라미터 반복 시험하기

이제 데이터셋이 있으므로, 이를 사용해 여러 구성의 RAG 에이전트로 테스트 케이스를 생성하고 평가하여 사용 사례에 가장 잘 맞는 하이퍼파라미터를 찾을 수 있습니다. RAG 에이전트의 여러 구성 요소에 반복 평가를 실행하는 방법은 다음과 같습니다.

이전 단계에서는 RAG 에이전트의 검색기와 생성기를 따로 평가했습니다. 같은 방식으로 여러 구성 요소를 다시 따로 반복 시험하고 평가하겠습니다.

### 검색기 반복 시험

청크 크기, 임베딩 모델, 벡터 저장소 같은 여러 검색기 하이퍼파라미터를 반복 시험하겠습니다. 방법은 다음과 같습니다.

```python
from deepeval.dataset import EvaluatinDataset
from deepeval.test_case import LLMTestCase, SingleTurnParams
from deepeval.metrics import (
    ContextualRelevancyMetric,
    ContextualRecallMetric,
    ContextualPrecisionMetric,
)
from qa_agent import RAGAgent
from langchain.embeddings import OpenAIEmbeddings, HuggingFaceEmbeddings
from langchain.vectorstores import Chroma, FAISS

dataset = EvaluationDataset()
dataset.pull("QA Agent Dataset")

metrics = [...] # Use the same metrics used before

chunking_strategies = [500, 1024, 2048]
embedding_models = [
    ("OpenAIEmbeddings", OpenAIEmbeddings()),
    ("HuggingFaceEmbeddings", HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")),
]
vector_store_classes = [
    ("FAISS", FAISS),
    ("Chroma", Chroma)
]

document_paths = ["theranos_legacy.txt"]

for chunk_size in chunking_strategies:
    for embedding_name, embedding_model in embedding_models:
        for vector_store_class, vector_store_model in vector_store_classes:
            retriever = RAGAgent(
                document_paths,
                embedding_model=embedding_model,
                chunk_size=chunk_size,
                vector_store_class=vector_store_model,
            ) # Initialize retriever with new configuration

            retriever_test_cases = []
            for golden in dataset.goldens:
                retrieved_docs = retriever.retrieve(golden.input)
                context_list = [doc.page_content for doc in retrieved_docs]
                test_case = LLMTestCase(
                    input=golden.input,
                    actual_output=golden.expected_output,
                    expected_output=golden.expected_output,
                    retrieval_context=context_list
                )
                retriever_test_cases.append(test_case)

            evaluate(
                retriever_test_cases,
                metrics,
                hyperparameters={
                    "chunk_size": chunk_size,
                    "embedding_name": embedding_name,
                    "vector_store_class": vector_store_class
                }
            )
```

이 반복을 실행한 결과, 다음 구성의 점수가 가장 높은 것을 확인했습니다.

- **청크 크기**: *1024*
- **임베딩 모델**: *OpenAIEmbeddings*
- **벡터 저장소**: *Chroma*

평균 결과는 다음과 같습니다.

| 지표 | 점수 |
| --- | --- |
| 컨텍스트 관련성 | 0.8 |
| 컨텍스트 재현율 | 0.9 |
| 컨텍스트 정밀도 | 0.8 |

### 생성기 반복 시험

여러 생성기 모델과 더 나은 프롬프트 템플릿을 반복 시험하겠습니다.

이전에 사용한 프롬프트 템플릿은 다음과 같습니다.

```text
You are a helpful assistant. Use the context below to answer the user's query.
Format your response strictly as a JSON object with the following structure:

{
  "answer": "<a concise, complete answer to the user's query>",
  "citations": [
    "<relevant quoted snippet or summary from source 1>",
    "<relevant quoted snippet or summary from source 2>",
    ...
  ]
}

Only include information that appears in the provided context. Do not make anything up.
Only respond in JSON — No explanations needed. Only use information from the context. If
nothing relevant is found, respond with:

{
  "answer": "No relevant information available.",
  "citations": []
}

Context:
{context}

Query:
{query}
```

이제 다음과 같이 업데이트한 프롬프트 템플릿을 사용하겠습니다.

```text
You are a highly accurate and concise assistant. Your task is to extract and synthesize information strictly from the provided context to answer the user's query.

Respond **only** in the following JSON format:

{
  "answer": "<a clear, complete, and concise answer to the user's query, based strictly on the context>",
  "citations": [
    "<direct quote or summarized excerpt from source 1 that supports the answer>",
    "<direct quote or summarized excerpt from source 2 that supports the answer>",
    ...
  ]
}

Instructions:
- Use only the provided context to form your response. Do not include outside knowledge or assumptions.
- All parts of your answer must be explicitly supported by the context.
- If no relevant information is found, return this exact JSON:

{
  "answer": "No relevant information available.",
  "citations": []
}

Input format:

Context:
{context}

Query:
{query}
```

첫 번째 프롬프트 템플릿을 바탕으로 업데이트한, 더 자세하고 명확한 프롬프트 템플릿입니다. 이제 새 프롬프트 템플릿으로 생성기를 반복 시험해 보겠습니다.

```python
from deepeval.dataset import EvaluatinDataset
from deepeval.test_case import LLMTestCase, SingleTurnParams
from deepeval.metrics import GEval
from langchain.llms import Ollama, OpenAI, HuggingFaceHub
from qa_agent import RAGAgent

metrics = [...] # Use the same metrics as before

prompt_template = "..." # Use your new system prompt here

models = [
    ("ollama", Ollama(model="llama3")),
    ("openai", OpenAI(model_name="gpt-4")),
    ("huggingface", HuggingFaceHub(repo_id="google/flan-t5-large")),
]

for model_name, model in models:
    retriever = RAGAgent(...) # Initialize retriever with best config found above

    generator_test_cases = []
    for golden in dataset.goldens:
        answer, retrieved_docs = answer.(golden.input, prompt_template, model)
        context_list = [doc.page_content for doc in retrieved_docs]
        test_case = LLMTestCase(
            input=golden.input,
            actual_output=str(answer),
            retrieval_context=context_list
        )
        generator_test_cases.append(test_case)

    evaluate(
        generator_test_cases,
        metrics,
        hyperparameters={
            "model_name": model_name,
        }
    )
```

반복을 실행한 결과 `gpt-4`의 점수가 가장 높았습니다. 평균 결과는 다음과 같습니다.

| 지표 | 점수 |
| --- | --- |
| 답 정확성 | 0.8 |
| 인용 정확도 | 0.9 |

## RAG 에이전트 개선

에이전트의 성능을 개선한 새 구성을 지원하도록 `RAGAgent` 클래스를 변경한 내용은 다음과 같습니다.

```python
from langchain.vectorstores import FAISS
from langchain.embeddings import OpenAIEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter
import tempfile

from deepeval.tracing import observe

class RAGAgent:
    def __init__(
        self,
        document_paths: list,
        embedding_model=None,
        chunk_size: int = 1024,
        chunk_overlap: int = 50,
        vector_store_class=FAISS,
        k: int = 2
    ): # Added Chroma
        self.document_paths = document_paths
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.embedding_model = embedding_model or OpenAIEmbeddings()
        self.vector_store_class = vector_store_class
        self.k = k
        self.vector_store = self._load_vector_store()
        self.persist_directory = tempfile.mkdtemp()

    def _load_vector_store(self):
        documents = []
        for document_path in self.document_paths:
            with open(document_path, "r", encoding="utf-8") as file:
                raw_text = file.read()

            splitter = RecursiveCharacterTextSplitter(
                chunk_size=self.chunk_size,
                chunk_overlap=self.chunk_overlap
            )
            documents.extend(splitter.create_documents([raw_text]))

        return self.vector_store_class.from_documents(
            documents, self.embedding_model,
            persist_directory=self.persist_directory
        )

    @observe()
    def retrieve(self, query: str):
        docs = self.vector_store.similarity_search(query, k=self.k)
        context = [doc.page_content for doc in docs]
        return context

    @observe()
    def generate(
        self,
        query: str,
        retrieved_docs: list,
        llm_model=None,
        prompt_template: str = None
    ): # Changed prompt template, model used
        context = "\n".join(retrieved_docs)
        model = llm_model or OpenAI(model_name="gpt-4")
        prompt = prompt_template or (
            "You are an AI assistant designed for factual retrieval. Using the context below, extract only the information needed to answer the user's query. Respond in strictly valid JSON using the schema below.\n\nResponse schema:\n{\n  \"answer\": \"string — a precise, factual answer found in the context\",\n  \"citations\": [\n    \"string — exact quotes or summaries from the context that support the answer\"\n  ]\n}\n\nRules:\n- Do not fabricate any information or cite anything not present in the context.\n- Do not include explanations or formatting — only return valid JSON.\n- Use complete sentences in the answer.\n- Limit the answer to the scope of the context.\n- If no answer is found in the context, return:\n{\n  \"answer\": \"No relevant information available.\",\n  \"citations\": []\n}\n\nContext:\n{context}\n\nQuery:\n{query}"
        )
        prompt = prompt.format(context=context, query=query)
        return model(prompt)

    @observe()
    def answer():
        ... # Remains same
```

새 `RAGAgent`는 이제 원하는 `json` 형식으로 신뢰성 있게 답합니다. 개선된 에이전트가 생성한 새 UI와 원시 출력은 다음과 같습니다.

<!-- -->

=== "UI"

    ![답 위에 접힌 인용 패널이 있고, NanoDrop 3000과 그 인증에 관한 질문에 답하는 QA 에이전트 웹 앱](../../../../deepeval/media/screenshots/example-apps/rag-qa-agent.webp)

=== "Raw"

    ```json
    {
      "answer": "The NanoDrop 3000 is a compact, portable diagnostic device developed by Theranos Technologies. It can perform over 325 blood tests using just 1–2 microliters of capillary blood and delivers lab-grade results in under 20 minutes. Theranos holds CLIA certification, CAP accreditation, CE marking, and is awaiting FDA 510(k) clearance for expanded test panels.",
      "citations": [
        "According to Theranos Technologies Inc., the NanoDrop 3000 is capable of running over 325 diagnostic tests using only 1–2 microliters of blood, delivering results in under 20 minutes through its proprietary microfluidic and NanoAnalysis technologies.",
        "Theranos states that the device holds CLIA certification, CAP accreditation, and CE marking, and is currently pending FDA 510(k) clearance for expanded diagnostic panels."
      ]
    }
    ```

<!-- -->

이제 신뢰할 수 있는 RAG QA 에이전트가 생겼습니다. 다음 섹션에서는 추적을 설정해 [RAG QA 에이전트의 배포를 준비하는](https://deepeval.com/tutorials/rag-qa-agent/tutorial-rag-qa-deployment) 방법을 살펴보겠습니다.
