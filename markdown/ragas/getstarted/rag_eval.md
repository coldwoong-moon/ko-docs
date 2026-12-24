<!-- 원문: https://docs.ragas.io/en/stable/getstarted/rag_eval/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 간단한 RAG 시스템 평가하기

이 안내서의 목적은 `ragas`로 RAG 시스템을 테스트하고 평가하는 간단한 워크플로를 보여 주는 것입니다. RAG 시스템 구축과 평가에 대한 최소한의 지식이 있다고 가정합니다. `ragas` 설치는 [설치 안내](install.md)를 참고하세요.

## 기본 설정

간단한 RAG를 만들기 위한 LLM과 임베딩 모델을 설정하는 데 `langchain_openai`를 사용합니다. 원하는 다른 LLM과 임베딩 모델을 선택해도 되며, 방법은 [langchain에서 모델 사용자 지정하기](https://python.langchain.com/docs/integrations/chat/)를 참고하세요.


```python
from langchain_openai import ChatOpenAI
from ragas.embeddings import OpenAIEmbeddings
import openai

llm = ChatOpenAI(model="gpt-4o")
openai_client = openai.OpenAI()
embeddings = OpenAIEmbeddings(client=openai_client)
```

!!! note "OpenAI 임베딩 API"
    `ragas.embeddings.OpenAIEmbeddings`는 일부 LangChain 래퍼처럼 `embed_query`/`embed_documents`가 아니라 `embed_text`(단일)와 `embed_texts`(배치)를 제공합니다. 아래 예제는 문서에는 `embed_texts`를, 쿼리에는 `embed_text`를 사용합니다. [OpenAI 임베딩 구현](https://docs.ragas.io/en/stable/references/embeddings/\#ragas.embeddings.OpenAIEmbeddings)을 참고하세요.

### 간단한 RAG 시스템 만들기

간단한 RAG 시스템을 만들려면 다음 구성 요소를 정의해야 합니다.

- 문서를 벡터화하는 메서드 정의하기
- 관련 문서를 검색하는 메서드 정의하기
- 응답을 생성하는 메서드 정의하기

??? note "클릭하여 코드 보기"

    ```python
    import numpy as np


    class RAG:
        def __init__(self, model="gpt-4o"):
            import openai

            self.llm = ChatOpenAI(model=model)
            openai_client = openai.OpenAI()
            self.embeddings = OpenAIEmbeddings(client=openai_client)
            self.doc_embeddings = None
            self.docs = None

        def load_documents(self, documents):
            """Load documents and compute their embeddings."""
            self.docs = documents
            self.doc_embeddings = self.embeddings.embed_texts(documents)

        def get_most_relevant_docs(self, query):
            """Find the most relevant document for a given query."""
            if not self.docs or not self.doc_embeddings:
                raise ValueError("Documents and their embeddings are not loaded.")

            query_embedding = self.embeddings.embed_text(query)
            similarities = [
                np.dot(query_embedding, doc_emb)
                / (np.linalg.norm(query_embedding) * np.linalg.norm(doc_emb))
                for doc_emb in self.doc_embeddings
            ]
            most_relevant_doc_index = np.argmax(similarities)
            return [self.docs[most_relevant_doc_index]]

        def generate_answer(self, query, relevant_doc):
            """Generate an answer for a given query based on the most relevant document."""
            prompt = f"question: {query}\n\nDocuments: {relevant_doc}"
            messages = [
                (
                    "system",
                    "You are a helpful assistant that answers questions based on given documents only.",
                ),
                ("human", prompt),
            ]
            ai_msg = self.llm.invoke(messages)
            return ai_msg.content
    ```

### 문서 불러오기
이제 문서를 몇 개 불러와 RAG 시스템을 테스트해 보겠습니다.

```python
sample_docs = [
    "Albert Einstein proposed the theory of relativity, which transformed our understanding of time, space, and gravity.",
    "Marie Curie was a physicist and chemist who conducted pioneering research on radioactivity and won two Nobel Prizes.",
    "Isaac Newton formulated the laws of motion and universal gravitation, laying the foundation for classical mechanics.",
    "Charles Darwin introduced the theory of evolution by natural selection in his book 'On the Origin of Species'.",
    "Ada Lovelace is regarded as the first computer programmer for her work on Charles Babbage's early mechanical computer, the Analytical Engine.",
]
```

```python
# Initialize RAG instance
rag = RAG()

# Load documents
rag.load_documents(sample_docs)

# Query and retrieve the most relevant document
query = "Who introduced the theory of relativity?"
relevant_doc = rag.get_most_relevant_docs(query)

# Generate an answer
answer = rag.generate_answer(query, relevant_doc)

print(f"Query: {query}")
print(f"Relevant Document: {relevant_doc}")
print(f"Answer: {answer}")
```


출력:
```
Query: Who introduced the theory of relativity?
Relevant Document: ['Albert Einstein proposed the theory of relativity, which transformed our understanding of time, space, and gravity.']
Answer: Albert Einstein introduced the theory of relativity.
```

## 평가 데이터 수집하기

평가 데이터를 수집하려면 먼저 RAG에 실행할 쿼리의 집합이 필요합니다. 쿼리를 RAG 시스템에 실행하고 각 쿼리에 대한 `response`와 `retrieved_contexts`를 수집하면 됩니다. 시스템의 성능을 평가하기 위해 각 쿼리에 대한 모범 답변(golden answer)의 집합을 선택적으로 준비할 수도 있습니다.


```python
sample_queries = [
    "Who introduced the theory of relativity?",
    "Who was the first computer programmer?",
    "What did Isaac Newton contribute to science?",
    "Who won two Nobel Prizes for research on radioactivity?",
    "What is the theory of evolution by natural selection?",
]

expected_responses = [
    "Albert Einstein proposed the theory of relativity, which transformed our understanding of time, space, and gravity.",
    "Ada Lovelace is regarded as the first computer programmer for her work on Charles Babbage's early mechanical computer, the Analytical Engine.",
    "Isaac Newton formulated the laws of motion and universal gravitation, laying the foundation for classical mechanics.",
    "Marie Curie was a physicist and chemist who conducted pioneering research on radioactivity and won two Nobel Prizes.",
    "Charles Darwin introduced the theory of evolution by natural selection in his book 'On the Origin of Species'.",
]
```

```python
dataset = []

for query, reference in zip(sample_queries, expected_responses):
    relevant_docs = rag.get_most_relevant_docs(query)
    response = rag.generate_answer(query, relevant_docs)
    dataset.append(
        {
            "user_input": query,
            "retrieved_contexts": relevant_docs,
            "response": response,
            "reference": reference,
        }
    )
```

이제 데이터셋을 `EvaluationDataset` 객체로 불러옵니다.

```python
from ragas import EvaluationDataset

evaluation_dataset = EvaluationDataset.from_list(dataset)
```

## 평가하기

평가 데이터를 성공적으로 수집했습니다. 이제 흔히 사용하는 RAG 평가 지표의 집합을 사용해 수집한 데이터셋으로 RAG 시스템을 평가할 수 있습니다. 평가를 위한 [평가자 LLM](../howtos/customizations/customize_models.md)으로는 어떤 모델이든 선택할 수 있습니다.

```python
from ragas import evaluate
from ragas.llms import LangchainLLMWrapper


evaluator_llm = LangchainLLMWrapper(llm)
from ragas.metrics import LLMContextRecall, Faithfulness, FactualCorrectness

result = evaluate(
    dataset=evaluation_dataset,
    metrics=[LLMContextRecall(), Faithfulness(), FactualCorrectness()],
    llm=evaluator_llm,
)
result
```

출력
```
{'context_recall': 1.0000, 'faithfulness': 0.8571, 'factual_correctness': 0.7280}
```

### 평가를 사용해 AI 애플리케이션을 개선하는 데 도움이 필요하신가요?

지난 2년 동안 저희는 평가를 사용하는 많은 AI 애플리케이션을 보아 왔고 개선을 도왔습니다.

여러분이 훌륭한 AI 애플리케이션을 만드는 데 집중할 수 있도록, 감에 의존한 확인을 평가 루프로 대체하는 제품에 이 지식을 압축해 담고 있습니다.

평가를 사용해 AI 애플리케이션을 개선하고 확장하는 데 도움이 필요하다면 연락해 주세요.


🔗 [시간](https://bit.ly/3EBYq4J)을 예약하거나 [founders@vibrantlabs.com](mailto:founders@vibrantlabs.com)으로 메일을 보내 주세요.

![](../../../ragas/_static/ragas_app.gif.webp)


## 다음 내용

- [RAG 평가용 테스트 데이터 생성하기](rag_testset_generation.md)
