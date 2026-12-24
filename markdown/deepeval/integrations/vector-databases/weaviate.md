<!-- 원문: https://deepeval.com/integrations/vector-databases/weaviate | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Weaviate

## 빠른 요약

**Weaviate**는 최첨단 ML 모델을 사용해 데이터를 임베딩하는 클라우드 네이티브 오픈 소스 벡터 데이터베이스입니다. 빠르고 유연하며 운영 환경에 맞게 설계되어, 수백만 개의 객체에 대한 10-NN 최근접 이웃 검색을 밀리초 단위로 수행할 수 있습니다.

!!! tip "Tip"
    Weaviate를 검색 엔진으로 활용하는 방법을 더 알아보려면 [이 페이지를 방문하세요](https://weaviate.io/).

  ![문서를 청크로 나누고 임베딩해 Weaviate 벡터 데이터베이스에 넣고, 검색된 컨텍스트로 LLM 프롬프트 템플릿을 채우는 RAG 파이프라인](../../../../deepeval/media/diagrams/external/reference/weaviate-rag-pipeline.webp)

    Weaviate 검색 엔진을 사용하는 RAG 파이프라인(출처: Weaviate)

DeepEval로 **Weaviate** 리트리버를 쉽게 평가하여 Weaviate 엔진에 가장 알맞은 하이퍼파라미터를 찾을 수 있습니다. 이러한 매개변수에는 `with_limit`(top-K)와 `vectorizer`(임베딩 모델) 등이 있습니다.

!!! info "Info"
    CLI에서 다음 명령을 실행하면 Weaviate를 빠르게 시작할 수 있습니다.

    ```
    pip install weaviate-client
    ```

## Weaviate 설정하기

Weaviate를 사용하려면 Weaviate 클라이언트를 초기화하고 API 키로 인증을 구성하여 로컬 또는 클라우드에 호스팅된 인스턴스에 연결하세요.

```python
import weaviate
import os

client = weaviate.Client(
    url="http://localhost:8080",  # Change this if using Weaviate Cloud
    auth_client_secret=weaviate.AuthApiKey(os.getenv("WEAVIATE_API_KEY"))  # Set your API key
)
```

효율적인 유사도 검색을 위해, 원시 콘텐츠를 위한 `text` 속성과 임베딩을 위한 연관 벡터로 문서를 저장하는 **Weaviate 스키마**를 정의하세요. Weaviate는 내부 벡터화와 외부 벡터화를 모두 지원하므로, 이 스키마는 외부 임베딩 모델을 사용하도록 구성되어 있습니다.

```python
...

# Define the schema
class_name = "Document"
if not client.schema.exists(class_name):
    schema = {
        "classes": [
            {
                "class": class_name,
                "vectorizer": "none",  # Using an external embedding model
                "properties": [
                    {"name": "text", "dataType": ["text"]},  # Stores chunk text
                ]
            }
        ]
    }
    client.schema.create(schema)
```

Weaviate에 문서를 추가하기 전에 임베딩 모델을 사용해 텍스트를 벡터 표현으로 변환하세요. 여기에서는 `sentence_transformers`의 `all-MiniLM-L6-v2`를 사용합니다.

!!! tip "Tip"
    외부 임베딩 모델을 사용하면 데이터에 가장 알맞은 표현을 유연하게 선택할 수 있으며, 이는 Weaviate 엔진이 `Contextual Precision` 같은 지표에서 좋은 점수를 얻는 데 어려움을 겪을 때 중요할 수 있습니다.

```python
...

# Load an embedding model
from sentence_transformers import SentenceTransformer
model = SentenceTransformer("all-MiniLM-L6-v2")

# Example document chunks
document_chunks = [
    "Weaviate is a cloud-native vector database for scalable AI search.",
    "Weaviate enables fast semantic search across millions of vectors.",
    "It integrates with external embedding models for custom vectorization.",
    ...
]
# Store chunks with embeddings
with client.batch as batch:
    for i, chunk in enumerate(document_chunks):
        embedding = model.encode(chunk).tolist()  # Convert text to vector
        batch.add_data_object(
            {"text": chunk}, class_name=class_name, vector=embedding
        )
```

## Weaviate 검색 평가하기

Weaviate 리트리버를 설정하면 관련 컨텍스트를 반환하는 효과를 평가하기 시작할 수 있습니다. 여기에는 다음이 포함됩니다.

- **테스트 케이스 구성하기**: 일반적인 검색 시나리오를 나타내는 `input` 쿼리를 정의하고 기대 출력을 준비합니다. 그런 다음 주어진 입력에 대한 `actual_output`을 생성하고, 생성 중에 검색된 컨텍스트를 추출합니다.
- **테스트 케이스 평가하기**: 채워진 테스트 케이스와 선택한 리트리버 지표로 deepeval의 `evaluate` 함수를 실행하기만 하면 됩니다.

### 테스트 케이스 준비하기

RAG 파이프라인에서 `actual_output`을 생성하는 첫 단계는 입력 쿼리를 기반으로 Qdrant 컬렉션에서 관련 `retrieval_context`를 검색하는 것입니다. 아래는 쿼리를 인코딩하고, Qdrant에서 가장 관련성이 높은 벡터 상위 3개를 검색하고, 검색 결과에서 해당 텍스트를 추출하는 함수입니다.

```python
...

def search(query):
    query_embedding = model.encode(query).tolist()

    result = client.query.get("Document", ["text"]) \
        .with_near_vector({"vector": query_embedding}) \
        .with_limit(3) \
        .do()

    return [hit["text"] for hit in result["data"]["Get"]["Document"]] if result["data"]["Get"]["Document"] else None

query = "How does Weaviate work?"
retrieval_context = search(query)
```

다음으로, 검색된 컨텍스트를 LLM의 프롬프트 템플릿에 넣어 응답을 생성하세요.

```python
prompt = """
Answer the user question based on the supporting context.

User Question:
{input}

Supporting Context:
{retrieval_context}
"""

actual_output = generate(prompt)  # Replace with your LLM function
print(actual_output)
```

`actual_output`과 `retrieval_context`가 모두 생성되었으므로 이제 테스트 케이스를 구성하는 데 필요한 모든 매개변수가 갖추어졌습니다.

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(
    input=input,
    actual_output=actual_output,
    retrieval_context=retrieval_context,
    expected_output="Weaviate is a powerful vector database for AI applications, optimized for efficient semantic retrieval.",
)
```

평가를 진행하기 전에 생성된 `actual_output`을 살펴보겠습니다.

```
Weaviate is a cloud-native vector database that enables fast semantic search using vector embeddings and hybrid retrieval.
```

### 평가 실행하기

`LLMTestCase`를 평가하려면 관련 검색 지표를 정의하고 테스트 케이스와 함께 `evaluate` 함수에 전달하세요.

```python
from deepeval.metrics import (
    ContextualRecallMetric,
    ContextualPrecisionMetric,
    ContextualRelevancyMetric,
)
from deepeval import evaluate

...

contextual_recall = ContextualRecallMetric(),
contextual_precision = ContextualPrecisionMetric()
contextual_relevancy = ContextualRelevancyMetric()

evaluate(
    [test_case],
    metrics=[contextual_recall, contextual_precision, contextual_relevancy]
)
```

## Weaviate 검색 개선하기

Weaviate 리트리버를 평가했다면 이제 결과를 분석하고 검색 파이프라인을 미세하게 조정할 차례입니다. 아래는 더 많은 테스트 케이스에서 나온 평가 결과의 예입니다.

| 쿼리 | 컨텍스트 정밀도 | 컨텍스트 재현율 | 컨텍스트 관련성 |
| ------------------------------------------- | -------------------- | ----------------- | -------------------- |
| "How does Weaviate store vector data?"      | 0.62                 | 0.95              | 0.50                 |
| "Explain Weaviate's indexing method."       | 0.55                 | 0.89              | 0.47                 |
| "What makes Weaviate efficient for search?" | 0.68                 | 0.91              | 0.53                 |

- **컨텍스트 정밀도가 최적이 아님** → 검색된 일부 컨텍스트가 너무 일반적이거나 주제에서 벗어났을 수 있습니다.
- **컨텍스트 재현율이 높음** → Weaviate가 관련 문서를 충분히 검색하고 있습니다.
- **컨텍스트 관련성이 일관되지 않음** → 검색된 문서의 품질이 쿼리마다 다릅니다.

!!! info "Info"
    각 지표는 특정 검색 하이퍼파라미터의 영향을 받습니다. 이들이 결과에 어떤 영향을 미치는지 이해하려면 [이 RAG 평가 안내서](../../guides/guides-rag-evaluation.md)를 참고하세요.

### 검색 품질 개선하기

검색 성능을 높이려면 다음 Weaviate 하이퍼파라미터를 실험해 보세요.

1. **`with_limit` 조정하기(Top-K 검색)**

   - 정밀도가 낮으면 `with_limit`를 줄여 더 적지만 더 정확한 결과를 검색하세요.
   - 재현율이 지나치게 높고 관련 없는 결과가 섞여 있으면 `with_limit`를 조정해 양과 품질의 균형을 맞추세요.

2. **`vectorizer` 최적화하기(임베딩 모델)**

   - 도메인에 특화된 검색을 개선하려면 다른 임베딩 모델을 테스트하세요.
     - 순위 개선을 위한 `BAAI/bge-small-en`.
     - 더 긴 문서 검색을 위한 `nomic-ai/nomic-embed-text-v1`.
     - 구절 검색을 위한 `msmarco-distilbert-base-v4`.

3. **하이브리드 검색 구현하기(벡터 + BM25)**

   - Weaviate의 순수 벡터 검색이 정확히 일치하는 항목을 검색하지 못한다면 벡터 검색을 BM25 키워드 검색과 결합하는 것이 도움이 될 수 있습니다.

4. **고급 필터링 적용하기(`nearText`, `where` 제약 조건)**
   - 메타데이터 기반 필터링을 활용해 검색 결과를 다듬고 관련성이 낮은 청크를 제거하세요.

### 여러 구성 실험하기

검색 설정의 변형을 체계적으로 테스트하려면 여러 테스트 케이스를 실행하고 컨텍스트 지표 점수를 비교하세요.

```python
# Example of running multiple test cases with different retrieval settings
for vectorizer in ["all-MiniLM-L6-v2", "bge-small-en", "nomic-embed-text-v1"]:
    retrieval_context = search(query, vectorizer)

    test_case = LLMTestCase(
        input=query,
        actual_output=llm.generate(query, retrieval_context),
        retrieval_context=retrieval_context,
        expected_output="Weaviate is an optimized vector database for AI applications.",
    )

    evaluate([test_case], metrics=[contextual_recall, contextual_precision, contextual_relevancy])
```

### 개선 추적하기

Weaviate 리트리버를 조정한 뒤에는 **컨텍스트 정밀도**, **컨텍스트 재현율**, **컨텍스트 관련성**의 개선을 모니터링해 가장 알맞은 하이퍼파라미터 조합을 결정하세요.

!!! tip "Tip"
    조정한 리트리버가 운영에 들어가면 [Confident AI](https://www.confident-ai.com/products/llm-observability)는 모든 운영 추적에 평가를 실행하고 실패한 추적을 표시하므로, Weaviate 설정을 언제 다시 조정해야 하는지 알 수 있습니다.
