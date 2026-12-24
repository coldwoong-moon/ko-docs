<!-- 원문: https://deepeval.com/integrations/vector-databases/elasticsearch | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Elasticsearch

## 빠른 요약

DeepEval을 사용하면 **Elasticsearch** 리트리버를 평가하고 `top-K`, `embedding model`, `similarity function` 같은 검색 하이퍼파라미터를 최적화할 수 있습니다.

!!! info "Info"
    시작하려면 CLI에서 다음 명령으로 Elasticsearch를 설치하세요.

    ```
    pip install elasticsearch
    ```

Elasticsearch는 RAG 애플리케이션을 위한 고성능 벡터 데이터베이스로 작동하는 빠르고 확장 가능한 검색 엔진입니다. **대규모 검색 워크로드**를 효율적으로 처리하므로 운영 환경에 이상적입니다. Elasticsearch에 대해 [여기](https://www.elastic.co/guide/en/elasticsearch/reference/current/getting-started.html)에서 더 알아보세요.

이 다이어그램은 Elasticsearch 리트리버가 RAG 파이프라인에 어떻게 들어맞는지 보여 줍니다.

  ![Elastic의 RAG 다이어그램: 사용자 질문을 임베딩해 벡터 DB에서 유사도 검색을 하고, 비슷한 구절을 LLM의 프롬프트에 넣음](../../../../deepeval/media/diagrams/external/reference/elastic-rag-in-action.webp)

    출처: Elasticsearch

## Elasticsearch 설정하기

시작하려면 사용자 이름 `"elastic"`과 `ELASTIC_PASSWORD` 환경 변수를 사용해 로컬 Elastic 클러스터에 연결하세요.

```python
import os

from elasticsearch import Elasticsearch

username = 'elastic'
password = os.getenv('ELASTIC_PASSWORD') # Value you set in the environment variable

client = Elasticsearch(
    "http://localhost:9200",
    basic_auth=(username, password)
)
```

다음으로, `text`와 `dense_vector`로 된 `embedding`을 저장하기에 알맞은 타입 매핑으로 Elasticsearch 인덱스를 만드세요.

```python
# Create index if it doesn't exist
if not es.indices.exists(index=index_name):
    es.indices.create(index=index_name, body={
        "mappings": {
            "properties": {
                "text": {"type": "text"},  # Stores chunk text
                "embedding": {"type": "dense_vector", "dims": 384}  # Stores embeddings
            }
        }
    })
```

마지막으로, 검색을 위해 Elasticsearch에 인덱싱하기 전에 문서 청크를 벡터로 변환할 임베딩 모델을 정의하세요.

```python
# Load an embedding model
from sentence_transformers import SentenceTransformer
model = SentenceTransformer("all-MiniLM-L6-v2")

# Example document chunks
document_chunks = [
    "Elasticsearch is a distributed search engine.",
    "RAG improves AI-generated responses with retrieved context.",
    "Vector search enables high-precision semantic retrieval.",
    ...
]

# Store chunks with embeddings
for i, chunk in enumerate(document_chunks):
    embedding = model.encode(chunk).tolist()  # Convert text to vector
    es.index(index=index_name, id=i, body={"text": chunk, "embedding": embedding})
```

Elasticsearch를 RAG 파이프라인의 일부로 사용하려면, 이를 사용해 관련 컨텍스트를 검색하고 생성용 프롬프트 템플릿에 넣기만 하면 됩니다. 그러면 모델이 정확하고 근거 있는 응답을 생성하는 데 필요한 컨텍스트를 갖게 됩니다.

## Elasticsearch 검색 평가하기

Elasticsearch 리트리버 평가는 두 단계로 이루어집니다.

1. 기대하는 LLM 응답과 함께 `input` 쿼리를 준비하고, `input`을 사용해 RAG 파이프라인에서 응답을 생성하여 입력, 실제 출력, 기대 출력, 검색 컨텍스트가 담긴 `LLMTestCase`를 만듭니다.
2. 선택한 검색 지표로 테스트 케이스를 평가합니다.

!!! information "정보"
    `LLMTestCase`를 사용하면 LLM 애플리케이션의 단위 테스트를 만들어 RAG 애플리케이션의 구체적인 약점을 찾을 수 있습니다.

### 테스트 케이스 준비하기

RAG 파이프라인에서 응답을 생성하는 첫 단계는 Elasticsearch 인덱스에서 관련 `retrieval_context`를 검색하는 것이므로, 먼저 `input` 쿼리에 대해 이 검색을 수행하세요.

```python
def search(query):
    query_embedding = model.encode(query).tolist()

    res = es.search(index=index_name, body={
        "knn": {
            "field": "embedding",
            "query_vector": query_embedding,
            "k": 3  # Retrieve the top match
            "num_candidates": 10  # Controls search speed vs accuracy
        }
    })

    return res["hits"]["hits"][0]["_source"]["text"] if res["hits"]["hits"] else None

query = "How does Elasticsearch work?"
retrieval_context = search(query)
```

다음으로, 검색된 컨텍스트를 LLM의 프롬프트 템플릿에 전달해 응답을 생성하세요.

```python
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

RAG 파이프라인이 생성한 `actual_output`을 살펴보겠습니다.

```
Elasticsearch indexes document chunks using an inverted index for fast full-text search and retrieval.
```

마지막으로, 준비한 입력과 기대 출력, 생성한 실제 출력과 검색 컨텍스트를 사용해 `LLMTestCase`를 만드세요.

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(
    input=input,
    actual_output=actual_output,
    retrieval_context=retrieval_context,
    expected_output="Elasticsearch uses inverted indexes for keyword searches and dense vector similarity for semantic search.",
)
```

### 평가 실행하기

`LLMTestCase`에 대한 평가를 실행하려면 먼저 Elasticsearch 리트리버를 평가할 관련 `deepeval` 지표인 컨텍스트 재현율, 컨텍스트 정밀도, 컨텍스트 관련성을 정의해야 합니다.

!!! note "Note"
    이 **컨텍스트 지표**는 리트리버를 평가하는 데 도움이 됩니다. 리트리버 평가에 대한 자세한 내용은 이 [안내서](../../guides/guides-rag-evaluation.md)를 확인하세요.

```python
from deepeval.metrics import (
    ContextualRecallMetric,
    ContextualPrecisionMetric,
    ContextualRelevancyMetric,
)

contextual_recall = ContextualRecallMetric(),
contextual_precision = ContextualPrecisionMetric()
contextual_relevancy = ContextualRelevancyMetric()
```

마지막으로 테스트 케이스와 지표를 `evaluate` 함수에 전달해 평가를 시작하세요.

```
from deepeval import evaluate

evaluate(
    [test_case],
    metrics=[contextual_recall, contextual_precision, contextual_relevancy]
)
```

## Elasticsearch 검색 개선하기

아래는 평가 실행의 가상 지표 점수를 정리한 표입니다.

| 지표 | 점수 |
| ------------------------------------------ | ----------------------------------------- |
| 컨텍스트 정밀도 | 0.85 |
| 컨텍스트 재현율 | 0.92 |
| 컨텍스트 관련성 | 0.44 |

!!! info "Info"
    각 컨텍스트 지표는 **특정 하이퍼파라미터**를 평가합니다. 더 알아보려면 [RAG 평가에 대한 이 안내서](../../guides/guides-rag-evaluation.md)를 읽어 보세요.

Elasticsearch 리트리버를 개선하려면 다양한 하이퍼파라미터를 실험하고, 여러 리트리버 버전의 생성 결과로 `LLMTestCase`를 준비해야 합니다.

궁극적으로 **컨텍스트 지표 점수**(위에서 정의한 세 지표)의 개선과 퇴보를 분석하면 Elasticsearch 리트리버에 가장 알맞은 하이퍼파라미터 조합을 결정하는 데 도움이 됩니다.

!!! tip "Tip"
    리트리버의 하이퍼파라미터 조정에 대한 더 자세한 안내는 [이 안내서](../../guides/guides-optimizing-hyperparameters.md)를 확인하세요.
