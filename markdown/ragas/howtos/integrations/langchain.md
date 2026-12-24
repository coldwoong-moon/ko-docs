<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/langchain/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LangChain 통합

이 튜토리얼은 LangChain으로 만든 RAG 기반 Q&A 애플리케이션을 Ragas로 평가하는 방법을 보여 줍니다. 또한 Ragas 앱이 애플리케이션의 성능을 분석하고 향상하는 데 어떻게 도움이 되는지 살펴봅니다.

### 간단한 Q&A 애플리케이션 만들기

질의응답 시스템을 만들기 위해, 먼저 작은 데이터셋을 만들고 임베딩을 사용해 벡터 데이터베이스에 인덱싱합니다.


```python
import os
from dotenv import load_dotenv
from langchain_core.documents import Document

load_dotenv()

content_list = [
    "Andrew Ng is the CEO of Landing AI and is known for his pioneering work in deep learning. He is also widely recognized for democratizing AI education through platforms like Coursera.",
    "Sam Altman is the CEO of OpenAI and has played a key role in advancing AI research and development. He is a strong advocate for creating safe and beneficial AI technologies.",
    "Demis Hassabis is the CEO of DeepMind and is celebrated for his innovative approach to artificial intelligence. He gained prominence for developing systems that can master complex games like AlphaGo.",
    "Sundar Pichai is the CEO of Google and Alphabet Inc., and he is praised for leading innovation across Google's vast product ecosystem. His leadership has significantly enhanced user experiences on a global scale.",
    "Arvind Krishna is the CEO of IBM and is recognized for transforming the company towards cloud computing and AI solutions. He focuses on providing cutting-edge technologies to address modern business challenges.",
]

langchain_documents = []

for content in content_list:
    langchain_documents.append(
        Document(
            page_content=content,
        )
    )
```


```python
from ragas.embeddings import OpenAIEmbeddings
from langchain_core.vectorstores import InMemoryVectorStore
import openai

openai_client = openai.OpenAI()
embeddings = OpenAIEmbeddings(client=openai_client, model="text-embedding-3-small")
vector_store = InMemoryVectorStore(embeddings)

_ = vector_store.add_documents(langchain_documents)
```

이제 검색기, LLM, 프롬프트를 검색 QA 체인으로 통합하는 RAG 기반 시스템을 만듭니다. 검색기는 지식 기반에서 관련 문서를 가져옵니다. LLM은 프롬프트를 사용해 검색된 문서를 바탕으로 응답을 생성합니다. 프롬프트는 모델의 응답을 이끌어, 모델이 맥락을 이해하고 관련 있고 일관된 언어 기반 출력을 생성하도록 돕습니다.

LangChain에서는 벡터 저장소의 `.as_retriever` 메서드를 사용해 벡터 저장소에서 검색기를 만들 수 있습니다. 자세한 내용은 [벡터 저장소 검색기에 관한 LangChain 문서](https://python.langchain.com/docs/how_to/vectorstore_retriever/)를 참고하세요.


```python
retriever = vector_store.as_retriever(search_kwargs={"k": 1})
```


```python
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(model="gpt-4o-mini")
```

사용자 쿼리와 검색된 관련 데이터를 처리해 구조화된 프롬프트 안에 담아 모델에 전달하는 체인을 정의합니다. 그런 다음 모델의 출력을 파싱해 최종 응답을 문자열로 생성합니다.


```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser


template = """Answer the question based only on the following context:
{context}

Question: {query}
"""
prompt = ChatPromptTemplate.from_template(template)

qa_chain = prompt | llm | StrOutputParser()
```


```python
def format_docs(relevant_docs):
    return "\n".join(doc.page_content for doc in relevant_docs)


query = "Who is the CEO of OpenAI?"

relevant_docs = retriever.invoke(query)
qa_chain.invoke({"context": format_docs(relevant_docs), "query": query})
```
출력:
```
'The CEO of OpenAI is Sam Altman.'
```


### 평가하기


```python
sample_queries = [
    "Which CEO is widely recognized for democratizing AI education through platforms like Coursera?",
    "Who is Sam Altman?",
    "Who is Demis Hassabis and how did he gained prominence?",
    "Who is the CEO of Google and Alphabet Inc., praised for leading innovation across Google's product ecosystem?",
    "How did Arvind Krishna transformed IBM?",
]

expected_responses = [
    "Andrew Ng is the CEO of Landing AI and is widely recognized for democratizing AI education through platforms like Coursera.",
    "Sam Altman is the CEO of OpenAI and has played a key role in advancing AI research and development. He strongly advocates for creating safe and beneficial AI technologies.",
    "Demis Hassabis is the CEO of DeepMind and is celebrated for his innovative approach to artificial intelligence. He gained prominence for developing systems like AlphaGo that can master complex games.",
    "Sundar Pichai is the CEO of Google and Alphabet Inc., praised for leading innovation across Google's vast product ecosystem. His leadership has significantly enhanced user experiences globally.",
    "Arvind Krishna is the CEO of IBM and has transformed the company towards cloud computing and AI solutions. He focuses on delivering cutting-edge technologies to address modern business challenges.",
]
```

Q&A 시스템을 평가하려면 쿼리, expected_responses, 그 밖의 지표별 요구 사항을 [EvaluationDataset](https://docs.ragas.io/en/stable/references/evaluation_schema/#ragas.dataset_schema.EvaluationDataset)으로 구조화해야 합니다.


```python
from ragas import EvaluationDataset


dataset = []

for query, reference in zip(sample_queries, expected_responses):
    relevant_docs = retriever.invoke(query)
    response = qa_chain.invoke({"context": format_docs(relevant_docs), "query": query})
    dataset.append(
        {
            "user_input": query,
            "retrieved_contexts": [rdoc.page_content for rdoc in relevant_docs],
            "response": response,
            "reference": reference,
        }
    )

evaluation_dataset = EvaluationDataset.from_list(dataset)
```

Q&A 애플리케이션을 평가하기 위해 다음 지표를 사용합니다.


- `LLMContextRecall`: 검색된 컨텍스트가 참조 답변의 주장과 얼마나 잘 맞는지 평가하며, 참조 컨텍스트에 수동으로 주석을 달지 않고도 재현율을 추정합니다.
- `Faithfulness`: 생성된 답변의 모든 주장을 제공된 컨텍스트에서 직접 추론할 수 있는지 평가합니다.
- `Factual Correctness`: 주장 기반 평가와 자연어 추론을 사용해, 생성된 응답을 참조와 비교함으로써 사실 정확도를 확인합니다.

이 지표들과 RAG 시스템 평가에 이를 적용하는 방법에 대한 자세한 내용은 [Ragas 지표 문서](../../concepts/metrics/available_metrics/index.md)를 방문하세요.


```python
from ragas import evaluate
from ragas.llms import LangchainLLMWrapper
from ragas.metrics import LLMContextRecall, Faithfulness, FactualCorrectness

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
{'context_recall': 1.0000, 'faithfulness': 0.9000, 'factual_correctness': 0.9260}
```
