<!-- 원문: https://deepeval.com/integrations/vector-databases/pgvector | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# PGVector

## 빠른 요약

PGVector는 PostgreSQL 안에서 직접 **의미 검색**과 유사도 기반 검색을 할 수 있게 하는 오픈 소스 PostgreSQL 확장이며, LLM 애플리케이션과 RAG 파이프라인을 위한 확장 가능한 SQL 네이티브 솔루션입니다. PGVector에 대해 [여기](https://github.com/pgvector/pgvector)에서 더 알아보세요.

**PGVector** 리트리버를 만들 때는 `LIMIT`와 텍스트 청크를 인코딩할 `embedding model` 같은 하이퍼파라미터를 정의해야 합니다. DeepEval은 여러 하이퍼파라미터 조합에서 PGVector 리트리버가 얼마나 잘 작동하는지 평가하여 이러한 매개변수를 최적화하는 데 도움을 줍니다.

!!! info "Info"
    시작하려면 다음 명령으로 PGVector와 PostgreSQL 클라이언트를 설치하세요.

    ```
    pip install psycopg2 pgvector
    ```

## PGVector 설정하기

Python에서 PostgreSQL 데이터베이스와 상호작용하기 위해, PostgreSQL 클라이언트-서버 프로토콜을 따르는 저수준 데이터베이스 어댑터를 제공하는 `psycopg2` 라이브러리로 데이터베이스에 연결합니다. 이 연결로 SQL 쿼리를 실행하고, 결과를 가져오고, 트랜잭션을 관리할 수 있습니다.

```python
import psycopg2
import os

# Connect to PostgreSQL database
conn = psycopg2.connect(
    dbname="your_database",
    user="your_user",
    password=os.getenv("PG_PASSWORD"),  # Set in environment variable
    host="localhost",
    port="5432"
)
cursor = conn.cursor()
```

다음으로, `text` 청크와 그에 해당하는 임베딩 `vectors`를 저장할 테이블을 만들어야 합니다. 벡터 연산을 사용하려면 `pgvector` 확장을 활성화해야 합니다.

```python
# Enable the pgvector extension (only needed once)
cursor.execute("CREATE EXTENSION IF NOT EXISTS vector;")

# Define table schema for text and embeddings
cursor.execute("""
    CREATE TABLE IF NOT EXISTS documents (
        id SERIAL PRIMARY KEY,
        text TEXT,
        embedding vector(384)  -- Defines a 384-dimension vector
    );
""")
conn.commit()
```

마지막으로, 임베딩 모델을 사용해 문서 청크를 벡터로 변환하고 PostgreSQL에 저장해야 합니다. 여기에서는 `sentence-transformers`의 `all-MiniLM-L6-v2`로 임베딩을 생성해 `documents` 테이블에 삽입합니다.

```python
# Load an embedding model
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

# Example document chunks
document_chunks = [
    "PGVector brings vector search to PostgreSQL.",
    "RAG improves AI-generated responses with retrieved context.",
    "Vector search enables high-precision semantic retrieval.",
    ...
]

# Store chunks with embeddings in PGVector
for chunk in document_chunks:
    embedding = model.encode(chunk).tolist()  # Convert text to vector
    cursor.execute(
        "INSERT INTO documents (text, embedding) VALUES (%s, %s);",
        (chunk, embedding)
    )

conn.commit()
```

PGVector는 RAG 파이프라인의 **검색 엔진**으로 작동하며, 관련 문서 청크를 효율적으로 가져와 LLM 생성기에 근거 있는 컨텍스트를 제공합니다.

## PGVector 검색 평가하기

PGVector 리트리버 평가에는 **두 가지 핵심 단계**가 있습니다. 먼저 기대하는 LLM 응답과 함께 `input` 쿼리를 준비해 테스트 케이스를 생성해야 합니다. 그런 다음 이 `input`을 RAG 파이프라인으로 처리하여 쿼리, 실제 출력, 기대 출력, 검색된 컨텍스트가 담긴 `LLMTestCase`를 만듭니다.

테스트 케이스를 만든 다음 단계는 검색된 컨텍스트의 정밀도, 재현율, 관련성을 측정하도록 설계된 평가 지표로 검색 성능을 평가하는 것입니다.

### 테스트 케이스 준비하기

RAG 파이프라인에서 응답을 생성하는 첫 단계는 PGVector 테이블에서 관련 `retrieval_context`를 검색하는 것이므로, `input` 쿼리를 기반으로 유사도 검색을 수행해야 합니다. 아래 함수는 `input` 쿼리를 임베딩으로 인코딩하고 코사인 유사도를 사용해 가장 비슷한 문서 청크를 상위 `top-K`개(또는 `LIMIT`개) 검색합니다.

```python
...

def search(query, top_k=3):
    query_embedding = model.encode(query).tolist()

    cursor.execute("""
        SELECT text FROM documents
        ORDER BY embedding <-> %s  -- Use <-> for cosine similarity
        LIMIT %s;
    """, (query_embedding, top_k))

    return [row[0] for row in cursor.fetchall()]

query = "How does PGVector work?"
retrieval_context = search(query)
```

다음으로, 벡터 데이터베이스에서 검색한 `retrieval_context`를 프롬프트 템플릿에 넣어 `actual_output`이라고 하는 LLM 응답을 생성합니다. 이 단계로 `LLMTestCase`를 구성하는 데 필요한 매개변수가 모두 갖추어집니다.

```python
from deepeval.test_case import LLMTestCase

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
# PGVector enables efficient vector search within PostgreSQL for AI applications.

test_case = LLMTestCase(
    input=input,
    actual_output=actual_output,
    retrieval_context=retrieval_context,
    expected_output="PGVector is an extension that brings efficient vector search capabilities to PostgreSQL.",
)
```

### 평가 실행하기

`LLMTestCase`를 평가하기 전에 PGVector 리트리버의 효과를 측정하는 `deepeval` 지표를 정의해야 합니다. 핵심 검색 지표에는 **컨텍스트 재현율**, **컨텍스트 정밀도**, **컨텍스트 관련성**이 있으며, 검색된 `retrieval_context`가 얼마나 좋은지 평가합니다.

!!! info "Info"
    이러한 컨텍스트 지표와 이 지표들이 리트리버 평가와 관련 있는 이유는 이 [안내서](../../guides/guides-rag-evaluation.md)에서 더 알아볼 수 있습니다.

```python
from deepeval import evaluate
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

## PGVector 검색 개선하기

여러 테스트 케이스를 실행한 뒤 **컨텍스트 정밀도** 점수가 예상보다 낮다고 가정해 보겠습니다. 이는 리트리버가 관련 컨텍스트를 가져오고 있지만 그중 일부는 쿼리에 가장 잘 맞는 것이 아니어서 응답에 잡음이 들어갈 수 있음을 시사합니다.

### 주요 결과

| 쿼리 | 컨텍스트 정밀도 점수 | 컨텍스트 재현율 점수 |
| ---------------------------------------- | -------------------------- | ----------------------- |
| "How does PGVector store embeddings?"    | 0.42                       | 0.91                    |
| "Explain PGVector’s similarity search."  | 0.38                       | 0.87                    |
| "What makes PGVector efficient for RAG?" | 0.40                       | 0.85                    |

### 낮은 정밀도 해결하기

**정밀도**는 검색된 컨텍스트가 쿼리와 얼마나 잘 맞는지 측정하므로, 점수가 낮으면 검색된 일부 결과의 관련성이 기대보다 떨어진다는 뜻인 경우가 많습니다. 가능한 개선 방법은 다음과 같습니다.

- **도메인에 더 특화된 임베딩 모델 사용하기**
  사용 사례가 기술 문서와 관련된다면 `all-MiniLM-L6-v2` 같은 범용 모델은 이상적이지 않을 수 있습니다. 다음과 같은 모델을 테스트해 보세요.

  - 더 나은 검색 순위를 위한 `BAAI/bge-small-en`.
  - 밀집 구절 검색을 위한 `sentence-transformers/msmarco-distilbert-base-v4`.
  - 더 긴 텍스트 청크를 처리하기 위한 `nomic-ai/nomic-embed-text-v1`.

- **검색 매개변수 최적화하기**

  - 검색 쿼리의 `LIMIT`를 조정해 검색되는 결과의 수를 제어하세요.

### 다음 단계

임베딩 모델을 조정하든 검색 매개변수를 조정하든, 검색 전략을 다듬은 뒤에는 새 테스트 케이스를 생성하고 성능을 다시 평가하는 것이 매우 중요합니다. **컨텍스트 정밀도**에 집중하세요. 이 점수의 개선은 검색 과정이 더 정확하고 관련성이 높아졌음을 나타냅니다.

!!! info "Info"
    이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)는 pgvector 파이프라인의 실패한 운영 추적을 잡아내, 이 지표를 다시 실행할 수 있는 데이터셋으로 바꿉니다.
