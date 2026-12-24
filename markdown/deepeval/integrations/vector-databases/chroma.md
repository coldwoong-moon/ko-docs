<!-- 원문: https://deepeval.com/integrations/vector-databases/chroma | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Chroma

## 빠른 요약

**Chroma**는 가장 인기 있는 오픈 소스 AI 애플리케이션 데이터베이스 중 하나이며, 임베딩 저장, 벡터 검색, 문서 저장, 메타데이터 필터링, 멀티모달 검색 등 많은 검색 기능을 지원합니다.

DeepEval을 사용하면 Chroma 검색 파이프라인에서 사용하는 `n_results`(top-K로 더 잘 알려짐)와 `embedding model` 같은 **하이퍼파라미터를 조정**하여 Chroma 리트리버를 쉽게 평가하고 최적화할 수 있습니다.

!!! caution "Caution"
    Chroma는 평가할 수 있는 선택적 리트리버일 뿐 아니라 `deepeval.synthesizer.generate_goldens_from_docs()` 메서드의 **필수 의존성**이기도 합니다.
    이 메서드는 컨텍스트를 구성하는 동안 청크를 저장하고 검색하는 내장 백엔드로 Chroma를 사용합니다. 문서에서 골든을 생성할 계획이라면 `chromadb`를 설치하세요.

!!! info "Info"
    시작하려면 CLI에서 다음 명령으로 Chroma를 설치하세요.

    ```
    pip install chromadb
    ```

RAG 파이프라인에서 Chroma를 사용하는 방법을 더 알아보려면 [이 페이지를 방문하세요](https://www.trychroma.com/).

## Chroma 설정하기

**Chroma**를 시작하려면 영구 클라이언트를 초기화하고 문서를 저장할 컬렉션을 만드세요. 컬렉션은 임베딩을 저장하고 검색하는 벡터 데이터베이스 역할을 하며, 영구 클라이언트는 세션이 바뀌어도 데이터가 유지되게 합니다.

```python
import chromadb

# Initialize Chroma client
client = chromadb.PersistentClient(path="./chroma_db")

# Create or load a collection
collection = client.get_or_create_collection(name="rag_documents")
```

다음으로, 문서 청크를 메타데이터로 함께 Chroma 컬렉션에 추가하기 전에 문서 청크를 벡터로 변환할 **임베딩 모델**을 정의하세요(여기에서는 `sentence_transformers`를 사용합니다).

```python
...

# Load an embedding model
from sentence_transformers import SentenceTransformer
model = SentenceTransformer("all-MiniLM-L6-v2")

# Example document chunks
document_chunks = [
    "Chroma is an open-source vector database for efficient embedding retrieval.",
    "It enables fast semantic search using vector similarity.",
    "Chroma retrieves relevant data with cosine similarity.",
    ...
]

# Store chunks with embeddings in Chroma
for i, chunk in enumerate(document_chunks):
    embedding = model.encode(chunk).tolist()  # Convert text to vector
    collection.add(
        ids=[str(i)],  # Unique ID for each document
        embeddings=[embedding],  # Vector representation
        metadatas=[{"text": chunk}]  # Store original text as metadata
    )
```

생성 중에 사용자 `input`을 기반으로 이 Chroma 컬렉션을 쿼리하여 관련 컨텍스트를 검색한 다음, 이를 입력과 함께 LLM의 프롬프트 템플릿에 전달하게 됩니다.

!!! note "Note"
    기본적으로 Chroma는 `cosine similarity`를 사용해 비슷한 청크를 찾습니다.

## Chroma 검색 평가하기

Chroma 리트리버를 평가하려면 먼저 `input` 쿼리를 준비하고 RAG 파이프라인에서 응답을 생성해 `LLMTestCase`를 만들어야 합니다. 또한 생성 중에 Chroma 컬렉션에서 검색된 컨텍스트를 추출하고 기대하는 LLM 응답을 준비해 `LLMTestCase`를 완성해야 합니다.

!!! information "정보"
    기본적으로 모든 지표에는 `input`과 `actual_output`이 필요합니다. 하지만 `retrieval_context`, `context`, `expected_output`은 선택 사항이며, 지표에 따라 추가 매개변수가 필요할 수도 있고 아닐 수도 있습니다. 구체적인 요구 사항을 확인하려면 [지표 섹션을 방문하세요](../../docs/metrics-introduction.md).

`LLMTestCase`를 준비한 뒤 Chroma 리트리버를 평가하는 일은 테스트 케이스와 선택한 지표를 DeepEval의 `evaluate` 함수에 전달하는 것만큼 쉽습니다.

### 테스트 케이스 준비하기

테스트 케이스를 준비하기 위해 `"How does Chroma work?"`를 입력으로 사용합니다. RAG 파이프라인에서 응답을 생성하기 전에 먼저 `search` 함수를 사용해 관련 컨텍스트를 검색해야 합니다. 아래 예제의 `search` 함수는 먼저 입력 쿼리를 임베딩한 다음 Chroma 컬렉션에서 가장 관련성이 높은 텍스트 청크 상위 3개(`n_results=3`)를 검색합니다.

```python
...

def search(query):
    query_embedding = model.encode(query).tolist()

    res = collection.query(
        query_embeddings=[query_embedding],
        n_results=3  # Retrieve top-K matches
    )

    return res["metadatas"][0][0]["text"] if res["metadatas"][0] else None

query = "How does Chroma work?"
retrieval_context = search(query)
```

다음으로, Chroma 컬렉션에서 검색한 컨텍스트를 LLM의 프롬프트 템플릿에 전달해 최종 응답을 생성합니다.

```python
...

prompt = """
Answer the user question based on the supporting context.

User Question:
{input}

Supporting Context:
{retrieval_context}
"""

actual_output = generate(prompt)  # Replace with your LLM function
print(actual_output)
print(expected_output)
```

RAG 파이프라인이 생성한 `actual_output`을 출력하면 다음과 같은 예가 나옵니다.

```
Chroma is a lightweight vector database designed for AI applications, enabling fast semantic retrieval.
```

이를 준비한 `expected_output`과 비교해 보겠습니다.

```
Chroma is an open-source vector database that enables fast retrieval using cosine similarity.
```

모든 요소가 준비되었으므로 입력과 기대 출력, 실제 출력과 검색된 컨텍스트를 제공하여 `LLMTestCase`를 만듭니다.

```python
from deepeval.test_case import LLMTestCase

...

test_case = LLMTestCase(
    input=input,
    actual_output=actual_output,
    retrieval_context=retrieval_context,
    expected_output=expected_output
)
```

### 평가 실행하기

평가를 실행하려면 Chroma 리트리버와 관련된 지표를 정의해야 합니다. 여기에는 RAG 리트리버를 특정해 평가하는 `ContextualRecallMetric`, `ContextualPrecisionMetric`, `ContextualRelevancyMetric`이 포함됩니다.

!!! tip "Tip"
    이 지표들이 어떻게 계산되고 왜 리트리버와 관련이 있는지 더 알아보려면 [개별 지표 페이지](../../docs/metrics-contextual-precision.md)를 방문하세요.

```python
from deepeval.metrics import (
    ContextualPrecisionMetric,
    ContextualRecallMetric,
    ContextualRelevancyMetric,
)

contextual_precision = ContextualPrecisionMetric()
contextual_recall = ContextualRecallMetric(),
contextual_relevancy = ContextualRelevancyMetric()
```

평가를 실행하려면 준비한 테스트 케이스를 정의한 리트리버 지표와 함께 `evaluate` 함수에 전달하기만 하면 됩니다.

```
from deepeval import evaluate

...

evaluate(
    [test_case],
    metrics=[contextual_recall, contextual_precision, contextual_relevancy]
)
```

## Chroma 검색 개선하기

여러 입력을 실행하고 여러 테스트 케이스를 준비한 결과, `Contextual Relevancy` 점수가 필요한 임곗값보다 낮은 것을 일관되게 관찰했다고 가정해 보겠습니다.

| 입력 | 컨텍스트 관련성 점수 | 컨텍스트 재현율 점수 |
| ------------------------------------------ | -------------------------------------------------------------- | ----------------------------------------------------------- |
| "How does Chroma work?"                    | 0.45                                                           | 0.85                                                        |
| "What is the retrieval process in Chroma?" | 0.43                                                           | 0.92                                                        |
| "Explain Chroma's vector database."        | 0.55                                                           | 0.67                                                        |

이는 Chroma 컬렉션에서 더 관련 있는 컨텍스트를 검색하려면 각 문서의 길이를 조정하거나 `n_results`를 조절해야 할 수 있음을 시사합니다. 컨텍스트 관련성은 **검색된 텍스트 청크와 top-K 선택**을 모두 평가하기 때문입니다.

!!! tip "Tip"
    어떤 지표가 어떤 검색 매개변수를 평가하는지 궁금하다면 [이 안내서를 확인하세요](../../guides/guides-rag-evaluation.md).

리트리버에서 실패한 점수에 따라, 결과에 만족할 때까지 Chroma 검색 파이프라인에서 여러 매개변수(예: `n_results`, `embedding model` 등)를 실험해 보세요. 평가를 여러 번 실행하는 for 루프를 작성하는 것만으로도 충분할 수 있습니다.

```python
...

def search(query, n_results):
    query_embedding = model.encode(query).tolist()

    res = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results  # Retrieve top-K matches
    )

    return res["metadatas"][0][0]["text"] if res["metadatas"][0] else None

# Define input and expected output
...

# Iterate over different top-K values
for top_k in [3, 5, 7]:
    retrieval_context = search(input_query, top_k)

    # Define test case
    ...

    # Evaluate the retrieval quality
    evaluate(
        [test_case],
        metrics=[contextual_recall, contextual_precision, contextual_relevancy]
    )
```

!!! note "Note"
    이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)는 누군가 평가를 작성하기도 전에 RAG 파이프라인의 실패한 운영 추적을 드러내고 골든으로 바꾸므로, 다음 Chroma 조정은 실제로 실패한 쿼리로 테스트하게 됩니다.
