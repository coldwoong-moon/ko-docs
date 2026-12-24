<!-- 원문: https://deepeval.com/integrations/vector-databases/qdrant | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Qdrant

## 빠른 요약

Qdrant는 **빠른 검색에 최적화된** 벡터 데이터베이스이자 벡터 유사도 검색 엔진입니다. Rust로 작성되었고, Open AI 임베딩 100만 개에 대해 3ms의 응답을 달성하며, 메모리 압축 기능이 내장되어 있습니다.

!!! info "Info"
    CLI에서 다음 명령을 실행하면 Python에서 Qdrant를 쉽게 시작할 수 있습니다.

    ```
    pip install qdrant-client
    ```

DeepEval을 사용하면 `vector dimensionality`, `distance`(또는 유사도 함수), `embedding model`, `limit`(또는 top-K) 등 Qdrant 검색 파이프라인의 여러 하이퍼파라미터를 구성하여 Qdrant 리트리버를 평가하고, 속도뿐 아니라 **성능도 최적화**할 수 있습니다.

!!! tip "Tip"
    Qdrant에 대해 더 알아보려면 [공식 문서를 방문하세요](https://qdrant.tech/documentation/).

이 다이어그램은 Qdrant 리트리버가 외부 임베딩 모델 및 LLM 생성기와 통합되어 RAG 파이프라인을 향상하는 방법을 보여 줍니다.

  ![사용자 쿼리를 임베딩해 Qdrant의 문서 임베딩과 대조해 검색하고, 컨텍스트와 쿼리를 LLM에 전달하는 과정을 손으로 그린 스케치](../../../../deepeval/media/diagrams/external/reference/qdrant-rag-sketch.webp)

    출처: Ashish Abraham

## Qdrant 설정하기

Qdrant를 시작하려면 먼저 해당 URL을 제공하여 로컬 또는 클라우드에 호스팅된 Qdrant 인스턴스에 연결할 Python `QdrantClient`를 만드세요.

```python
import qdrant_client
import os

client = qdrant_client.QdrantClient(
    url="http://localhost:6333"  # Change this if using Qdrant Cloud
)
```

다음으로, 알맞은 벡터 구성으로 Qdrant 컬렉션을 만드세요. 이 컬렉션은 문서 임베딩을 `vectors`로, 해당 텍스트 청크를 메타데이터로 저장합니다. 아래 코드 조각에서는 `distance` 함수를 코사인 유사도로 설정하고 벡터 차원을 384로 정의합니다.

!!! tip "Tip"
    평가에서 만족스러운 점수를 얻지 못하면 `size`와 `distance` 같은 하이퍼파라미터의 값을 바꿔 가며 반복해서 테스트해 보세요.

```python
...

# Define collection name
collection_name = "documents"

# Create collection if it doesn't exist
if collection_name not in [col.name for col in client.get_collections().collections]:
    client.create_collection(
        collection_name=collection_name,
        vectors_config=qdrant_client.http.models.VectorParams(
            size=384,  # Vector dimensionality
            distance="cosine"  # Similarity function
        ),
    )
```

Qdrant 컬렉션에 문서를 추가하려면 먼저 청크를 임베딩한 다음 `PointStruct` 구조를 사용해 업서트하세요. 이 예제에서는 `sentence_transformers`의 `all-MiniLM-L6-v2`를 임베딩 모델로 사용합니다.

```python
# Load an embedding model
from sentence_transformers import SentenceTransformer
model = SentenceTransformer("all-MiniLM-L6-v2")

# Example document chunks
document_chunks = [
    "Qdrant is a vector database optimized for fast similarity search.",
    "It uses HNSW for efficient high-dimensional vector indexing.",
    "Qdrant supports disk-based storage for handling large datasets.",
    ...
]

# Store chunks with embeddings
for i, chunk in enumerate(document_chunks):
    embedding = model.encode(chunk).tolist()  # Convert text to vector
    client.upsert(
        collection_name=collection_name,
        points=[
            qdrant_client.http.models.PointStruct(
                id=i, vector=embedding, payload={"text": chunk}
            )
        ]
    )
```

다음 섹션에서는 이 `Qdrant` 컬렉션을 검색 엔진으로 사용해, 응답 생성을 위한 컨텍스트를 코사인 유사도로 검색합니다. 검색된 컨텍스트는 LLM 생성기에 전달되며, LLM 생성기는 RAG 파이프라인의 최종 응답을 생성합니다.

## Qdrant 검색 평가하기

Qdrant 리트리버를 평가하려면 먼저 `input`, `actual_output`, `expected_output`, `retrieval_context`가 담긴 `LLMTestCase`를 준비해야 합니다. 이를 위해 응답을 생성하고 검색 컨텍스트를 추출하기 전에 `input`과 `expected_output`을 정의해야 합니다.

이 예제에서는 다음 입력을 사용합니다.

```bash
"How does Qdrant work?"
```

그리고 그에 해당하는 기대 출력은 다음과 같습니다.

```bash
"Qdrant performs fast and scalable vector search using HNSW indexing and disk-based storage."
```

### 테스트 케이스 준비하기

RAG 파이프라인에서 응답, 즉 `actual_output`을 생성하려면 먼저 `Qdrant` 컬렉션에서 관련 컨텍스트를 검색해야 합니다. 이를 위해 위와 같은 임베딩 모델(`all-MiniLM-L6-v2`)로 `input`을 임베딩한 다음, 가장 비슷한 벡터 상위 3개를 검색하고 해당 텍스트를 추출하는 `search` 함수를 정의합니다.

```python
...

def search(query, top_k=3):
    query_embedding = model.encode(query).tolist()

    search_results = client.search(
        collection_name=collection_name,
        query_vector=query_embedding,
        limit=top_k  # Retrieve the top K most similar results
    )

    return [hit.payload["text"] for hit in search_results] if search_results else None

query = "How does Qdrant work?"
retrieval_context = search(query)
```

그런 다음 이 컨텍스트를 프롬프트 템플릿에 넣어 추가 컨텍스트를 제공하고 응답에 근거를 부여합니다.

```python
...

prompt = """
Answer the user question based on the supporting context

User Question:
{input}

Supporting Context:
{retrieval_context}
"""

actual_output = generate(prompt) # hypothetical function, replace with your own LLM
print(actual_output)
```

그런 다음 처음에 정의한 입력과 기대 출력을, 생성한 실제 출력과 검색한 검색 컨텍스트와 함께 `LLMTestCase`에 전달합니다.

```python
from deepeval.test_case import LLMTestCase

...

test_case = LLMTestCase(
    input=input,
    actual_output=actual_output,
    retrieval_context=retrieval_context,
    expected_output="Qdrant is a powerful vector database optimized for semantic search and retrieval.",
)
```

평가를 진행하기 전에 생성된 `actual_output`을 살펴보겠습니다.

```bash
Qdrant is a scalable vector database optimized for high-performance retrieval.
```

### 평가 실행하기

`Qdrant` 리트리버 엔진을 평가하려면 리트리버를 평가할 지표를 선택해 정의한 다음, 지표와 테스트 케이스를 `evaluate` 함수에 전달하세요.

!!! tip "Tip"
    사용자 지정 평가 기준이 없다면 `ContextualRecallMetric`, `ContextualPrecisionMetric`, `ContextualRelevancyMetric`으로 테스트 케이스를 평가하는 것이 가장 좋습니다. 이 지표들이 리트리버의 효과를 평가하기 때문입니다. [RAG 지표에 대해 여기에서 더 알아볼 수 있습니다](../../guides/guides-rag-evaluation.md)

```python
from deepeval.metrics import (
    ContextualRecallMetric,
    ContextualPrecisionMetric,
    ContextualRelevancyMetric,
)

...

contextual_recall = ContextualRecallMetric(),
contextual_precision = ContextualPrecisionMetric()
contextual_relevancy = ContextualRelevancyMetric()

evaluate(
    [test_case],
    metrics=[contextual_recall, contextual_precision, contextual_relevancy]
)
```

## Qdrant 검색 개선하기

여러 테스트 케이스를 실행한 뒤 **컨텍스트 정밀도** 점수가 예상보다 낮은 것을 관찰했다고 해 보겠습니다. 이는 리트리버가 관련 컨텍스트를 가져오고 있지만 그중 일부는 쿼리에 가장 잘 맞는 것이 아니어서 응답에 잡음이 생길 수 있음을 시사합니다.

### 주요 결과

| 쿼리 | 컨텍스트 정밀도 점수 | 컨텍스트 재현율 점수 |
| -------------------------------------------- | -------------------------- | ----------------------- |
| "How does Qdrant store vector data?"         | 0.39                       | 0.92                    |
| "Explain Qdrant's indexing method."          | 0.35                       | 0.89                    |
| "What makes Qdrant efficient for retrieval?" | 0.42                       | 0.83                    |

### 낮은 정밀도 해결하기

**정밀도**는 검색된 컨텍스트가 쿼리와 얼마나 잘 일치하는지 평가하므로, 점수가 낮으면 검색된 일부 결과의 의미적 관련성이 기대보다 떨어진다는 뜻인 경우가 많습니다. 가능한 해결 방법은 다음과 같습니다.

- **도메인에 더 특화된 임베딩 모델 사용하기**
  사용 사례가 기술 문서와 관련된다면 `all-MiniLM-L6-v2` 같은 범용 모델은 가장 알맞은 선택이 아닐 수 있습니다. 다음과 같은 모델을 테스트해 보세요.

  - 더 나은 검색 순위를 위한 `BAAI/bge-small-en`.
  - 밀집 구절 검색을 위한 `sentence-transformers/msmarco-distilbert-base-v4`.
  - 긴 문서 검색을 위한 `nomic-ai/nomic-embed-text-v1`.

- **벡터 차원 조정하기**
  모델을 바꾼다면 불일치를 피하도록 Qdrant의 벡터 차원이 임베딩 출력과 일치하는지 확인하세요.

- **관련성이 낮은 결과 필터링하기**
  메타데이터 필터를 적용하면 정밀도를 왜곡할 수 있는 관련 없는 청크를 제외하는 데 도움이 됩니다.

### 다음 단계

다른 임베딩 모델이나 다른 하이퍼파라미터를 테스트한 뒤에는 새 테스트 케이스를 생성하고 검색 품질을 다시 평가해 개선 정도를 측정하세요. **컨텍스트 정밀도**를 주시하세요. 이 점수의 상승은 더 집중되고 관련성 높은 컨텍스트 검색을 나타냅니다.

!!! info "Info"
    Qdrant 리트리버가 사용자에게 서비스되기 시작하면 [Confident AI](https://www.confident-ai.com/products/llm-observability)는 실패한 운영 추적을 실패 유형으로 묶어 알맞은 어노테이터에게 보내므로, 임베딩 모델을 비교할 다음 테스트 케이스는 운영 환경에서 고장 난 부분에서 나오게 됩니다.
