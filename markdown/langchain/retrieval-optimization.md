<!-- 원문: https://docs.langchain.com/oss/python/langchain/retrieval-optimization | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 검색 품질 개선하기

메타데이터 필터링, 쿼리 변환, 하이브리드 검색, 최대 한계 관련성, 재순위화로 LangChain의 RAG 검색 품질을 개선합니다.

검색 품질은 [RAG](https://docs.langchain.com/oss/python/deepagents/retrieval) 애플리케이션의 상한을 결정합니다. 모델은 받은 컨텍스트로만 답할 수 있기 때문입니다. 답변이 불완전하거나 틀렸을 때 원인은 모델이 아니라 검색기인 경우가 많습니다. 이 안내서에서는 비용이 적은 설정 변경부터 두 단계 재순위화 파이프라인까지, 검색기가 반환하는 것을 개선하는 기법을 다룹니다.

각 기법은 아래 기준 검색 도구의 본문을 변경합니다. 필요에 따라 결합하고, 도움이 되는 것만 남기도록 모든 변경을 고정된 데이터셋으로 측정하세요.

!!! tip

    실험에 점수를 매기려면 [LangSmith](https://smith.langchain.com)를 사용하세요. [RAG 평가 튜토리얼](https://docs.langchain.com/langsmith/evaluate-rag-tutorial)은 검색 품질과 답변 품질을 측정하는 방법을 보여 줍니다.

## 시작하기 전에

이 안내서는 인덱싱된 `vector_store`가 있고 검색을 [도구](tools.md)로 에이전트에 노출한다고 가정합니다. 인덱싱은 [시맨틱 검색 엔진 만들기](knowledge-base.md)를 참고하세요.

기준 검색 도구는 단일 유사도 검색을 실행합니다.

```python
from langchain.tools import tool

@tool(response_format="content_and_artifact")
def retrieve(query: str):
    """Retrieve information related to a query."""
    docs = vector_store.similarity_search(query, k=4)
    serialized = "\n\n".join(
        f"Source: {doc.metadata}\nContent: {doc.page_content}" for doc in docs
    )
    return serialized, docs
```

[create_agent](https://reference.langchain.com/python/langchain/agents/factory/create_agent)로 도구를 에이전트에 전달합니다.

```python
from langchain.agents import create_agent

agent = create_agent("claude-sonnet-4-6", [retrieve])
```

## 기법 선택하기

관찰되는 실패에 맞는 기법으로 시작한 다음 필요에 따라 다른 기법을 쌓으세요. 재순위화는 대부분의 애플리케이션에서 가장 큰 개선을 제공하며, 폭넓은 1단계 검색과 잘 결합됩니다.

| 증상 | 기법 |
|---------|-----------|
| 잘못된 부분집합(잘못된 테넌트, 날짜, 범주)에서 결과가 나옴 | [메타데이터로 필터링하기](#filter-by-metadata) |
| 질문과 다르게 표현된 관련 문서를 놓침 | [쿼리 변환하기](#transform-the-query) |
| 정확한 이름, 코드, 드문 키워드를 놓침 | [시맨틱 검색과 키워드 검색 결합하기](#combine-semantic-and-keyword-search) |
| 거의 중복된 여러 청크가 다른 정보를 밀어냄 | [최대 한계 관련성으로 결과 다양화하기](#diversify-results-with-maximal-marginal-relevance) |
| 결과가 대체로 관련 있지만 순서가 좋지 않음 | [검색된 문서 재순위화하기](#rerank-retrieved-documents) |

일반적인 고품질 파이프라인은 여러 기법을 결합합니다. 알맞은 범위로 필터링하고, 하이브리드 검색으로 폭넓은 후보 집합을 검색한 다음, 작은 집합으로 재순위화합니다. 출시하기 전에 [LangSmith 평가](https://docs.langchain.com/langsmith/evaluate-rag-tutorial)를 사용해 데이터셋에서 조합을 검증하세요.

아래 절들은 기준 도구의 본문을 변경합니다. 각각 독립적이므로 관찰되는 문제를 해결하는 것만 도입하세요.

## 메타데이터로 필터링하기

메타데이터 필터링은 유사도 검색이 실행되기 전에 검색 대상을 문서의 부분집합으로 제한합니다. 후보 집합을 줄여 정밀도를 높이고 지연 시간을 줄이며, 검색 범위를 테넌트, 날짜 범위, 범주, 절로 지정하는 가장 신뢰할 수 있는 방법입니다.

필터링하려면 인덱싱할 때 각 청크에 메타데이터를 첨부해야 합니다. 범위가 고정되어 있으면 정적 필터를 적용합니다.

```python hl_lines="4"
docs = vector_store.similarity_search(
    query,
    k=4,
    filter={"section": "introduction"},
)
```

모델이 범위를 선택하게 하려면 필터를 도구 인수로 노출합니다. 모델이 대화에서 값을 채웁니다.

```python
from typing import Literal

from langchain.tools import tool

@tool(response_format="content_and_artifact")
def retrieve(query: str, section: Literal["introduction", "methods", "results"]):
    """Retrieve information from a specific section of the document."""
    docs = vector_store.similarity_search(query, k=4, filter={"section": section})
    serialized = "\n\n".join(
        f"Source: {doc.metadata}\nContent: {doc.page_content}" for doc in docs
    )
    return serialized, docs
```

!!! note

    필터 문법은 벡터 저장소마다 다릅니다. 여기에 나온 딕셔너리 형식은 Pinecone과 PGVector 같은 대부분의 프로덕션 저장소에서 작동합니다. `InMemoryVectorStore`를 포함한 일부 저장소는 대신 조건 함수를 받습니다. 자세한 내용은 [벡터 저장소 통합](https://docs.langchain.com/oss/python/integrations/vectorstores)을 참고하세요.

## 쿼리 변환하기

사용자의 질문이 항상 좋은 검색 쿼리인 것은 아닙니다. 모호하거나, 대화체이거나, 서로 다른 정보 요구를 여러 개 담고 있을 수 있습니다. 검색하기 전에 질문을 하나 이상의 초점이 분명한 쿼리로 변환하면 재현율이 높아집니다.

[구조화된 출력](structured-output.md)으로 초점이 분명한 쿼리를 생성하고, 각각 검색을 실행한 다음, 결과를 병합합니다.

```python
from langchain.chat_models import init_chat_model
from pydantic import BaseModel, Field

class SearchQueries(BaseModel):
    """Focused search queries derived from a user question."""

    queries: list[str] = Field(description="One to three search queries.")

query_model = init_chat_model("claude-sonnet-4-6").with_structured_output(SearchQueries)

def expand_query(question: str) -> list[str]:
    result = query_model.invoke(
        f"Generate one to three focused search queries for: {question}"
    )
    return result.queries
```

생성된 각 쿼리로 검색하고 결과의 중복을 제거합니다.

```python
from langchain.tools import tool

@tool(response_format="content_and_artifact")
def retrieve(query: str):
    """Retrieve information related to a query."""
    seen, docs = set(), []
    for expanded in expand_query(query):
        for doc in vector_store.similarity_search(expanded, k=4):
            if doc.page_content not in seen:
                seen.add(doc.page_content)
                docs.append(doc)
    serialized = "\n\n".join(
        f"Source: {doc.metadata}\nContent: {doc.page_content}" for doc in docs
    )
    return serialized, docs
```

!!! tip

    에이전트는 대화를 바탕으로 무엇을 검색할지 결정하므로 이미 어느 정도 쿼리를 다시 작성합니다. 쿼리 변환은 2단계 RAG 체인처럼 턴마다 한 번 검색하거나, 단일 검색이 관련 문서를 놓칠 때 가장 유용합니다.

## 시맨틱 검색과 키워드 검색 결합하기

시맨틱(밀집) 검색은 의미를 매칭하지만 정확한 제품 코드, 식별자, 이름, 드문 키워드를 놓칠 수 있습니다. 키워드(희소) 검색은 그러한 용어를 정확히 매칭합니다. 하이브리드 검색은 둘 다 실행하고 순위를 결합하므로, 개념과 특정 용어가 섞인 쿼리의 재현율을 높입니다.

!!! note

    많은 벡터 저장소 통합이 하이브리드 검색을 기본으로 지원하며, 큰 말뭉치에는 이것이 가장 효율적입니다. 활성화하는 방법은 [벡터 저장소 통합](https://docs.langchain.com/oss/python/integrations/vectorstores)을 참고하고, 검색 도구 안에서 하이브리드 결과를 요청하세요.

검색기를 직접 결합하려면 벡터 저장소를 [`BM25Retriever`](https://docs.langchain.com/oss/python/integrations/retrievers) 같은 키워드 검색기와 짝짓고 상호 순위 융합(reciprocal rank fusion)으로 두 순위를 병합하세요. `BM25Retriever`에는 `rank_bm25` 패키지가 필요하며 같은 청크로 인메모리 인덱스를 만듭니다.

```python
from langchain.tools import tool
from langchain_community.retrievers import BM25Retriever

keyword_retriever = BM25Retriever.from_documents(chunks)
keyword_retriever.k = 10

def reciprocal_rank_fusion(result_lists, smoothing=60):
    scores, docs_by_key = {}, {}
    for docs in result_lists:
        for rank, doc in enumerate(docs):
            key = doc.page_content
            docs_by_key[key] = doc
            scores[key] = scores.get(key, 0) + 1 / (smoothing + rank)
    ranked = sorted(scores, key=scores.get, reverse=True)
    return [docs_by_key[key] for key in ranked]

@tool(response_format="content_and_artifact")
def retrieve(query: str):
    """Retrieve information related to a query."""
    dense = vector_store.similarity_search(query, k=10)
    sparse = keyword_retriever.invoke(query)
    docs = reciprocal_rank_fusion([dense, sparse])[:4]
    serialized = "\n\n".join(
        f"Source: {doc.metadata}\nContent: {doc.page_content}" for doc in docs
    )
    return serialized, docs
```

## 최대 한계 관련성으로 결과 다양화하기

일반 유사도 검색은 거의 중복된 청크를 여러 개 반환할 수 있어 반복된 정보에 컨텍스트를 낭비합니다. 최대 한계 관련성(Maximal marginal relevance, MMR)은 쿼리와 관련이 있으면서 서로 다양한 결과를 선택합니다.

`similarity_search` 대신 벡터 저장소의 최대 한계 관련성 검색을 사용합니다.

```python
docs = vector_store.max_marginal_relevance_search(
    query,
    k=4,  # number of documents to return
    fetch_k=20,  # number of candidates to consider before selecting
    lambda_mult=0.5,  # 1.0 favors relevance, 0.0 favors diversity
)
```

MMR은 유사도로 `fetch_k`개의 후보를 가져온 다음, 관련성과 중복성의 균형이 맞는 `k`개를 선택합니다. 모든 벡터 저장소가 MMR을 구현하는 것은 아니므로 [벡터 저장소 통합](https://docs.langchain.com/oss/python/integrations/vectorstores)을 확인하세요.

## 검색된 문서 재순위화하기

임베딩 유사도는 대략적인 관련성 신호이므로 유사도가 가장 높은 결과가 항상 가장 관련 있는 것은 아닙니다. 재순위화기(reranker)는 각 후보를 쿼리와 직접 비교해 점수를 매기고 순서를 다시 정하며, 보통 단일 기법으로는 품질을 가장 크게 높입니다. 두 단계 검색을 사용하세요. 유사도 검색으로 폭넓은 후보 집합을 가져온 다음, 작고 정밀도가 높은 집합으로 재순위화합니다.

도구 안에서 재순위화기를 호출합니다. 이 예제는 [`CohereRerank`](https://docs.langchain.com/oss/python/integrations/retrievers/cohere-reranker)를 사용합니다.

```python hl_lines="10 11"
from langchain.tools import tool
from langchain_cohere import CohereRerank

reranker = CohereRerank(model="rerank-v5.0-pro", top_n=4)

@tool(response_format="content_and_artifact")
def retrieve(query: str):
    """Retrieve information related to a query."""
    candidates = vector_store.similarity_search(query, k=20)
    docs = reranker.compress_documents(candidates, query)
    serialized = "\n\n".join(
        f"Source: {doc.metadata}\nContent: {doc.page_content}" for doc in docs
    )
    return serialized, docs
```

!!! note

    재순위화는 단계를 하나 추가하고, 호스팅된 재순위화기는 검색마다 API 호출을 추가하므로 지연 시간이 늘어납니다. 대부분의 RAG 애플리케이션에서는 품질 향상이 비용을 들일 만한 가치가 있습니다. API 호출이 없는 로컬 방법으로는 [크로스 인코더 재순위화기](https://docs.langchain.com/oss/python/integrations/document_transformers/cross_encoder_reranker)를 사용하세요. 다른 호스팅 방법으로는 [Voyage AI](https://docs.langchain.com/oss/python/integrations/document_transformers/voyageai-reranker)가 있습니다.

## 함께 보기

- [검색](https://docs.langchain.com/oss/python/deepagents/retrieval): 개념과 RAG 아키텍처
- [시맨틱 검색 엔진 만들기](knowledge-base.md): 벡터 저장소에 문서 인덱싱하기
- [Deep Agents를 사용한 RAG](https://docs.langchain.com/oss/python/deepagents/rag): Deep Agents로 검색과 생성을 처음부터 끝까지 구현하기
- [LangGraph로 사용자 지정 RAG 에이전트 만들기](https://docs.langchain.com/oss/python/langgraph/agentic-rag): 사용자 지정 그래프로 문서를 채점하고 쿼리 다시 작성하기
- [RAG 애플리케이션 평가하기](https://docs.langchain.com/langsmith/evaluate-rag-tutorial): 검색 품질과 답변 품질 측정
- [검색기 통합](https://docs.langchain.com/oss/python/integrations/retrievers)과 [벡터 저장소 통합](https://docs.langchain.com/oss/python/integrations/vectorstores)
