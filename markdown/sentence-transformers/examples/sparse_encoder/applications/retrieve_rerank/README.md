<!-- 원문: https://www.sbert.net/examples/sparse_encoder/applications/retrieve_rerank/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 검색과 재순위화

[시맨틱 검색](../semantic_search/README.md)에서는 SparseEncoder로 쿼리, 문장, 단락의 임베딩을 계산하는 방법과 이를 시맨틱 검색에 사용하는 방법을 살펴보았습니다. 질문 답변 검색 같은 복잡한 검색 작업에서는 **검색과 재순위화**를 사용해 검색을 크게 개선할 수 있습니다. 바이 인코더가 생성한 밀집 임베딩을 사용한 자세한 설명은 [여기](../../../sentence_transformer/applications/retrieve_rerank/README.md)에서 볼 수 있습니다.

## 개요

검색과 재순위화 방식은 두 단계로 구성됩니다.

1. **검색 단계**: 빠르지만 정확도가 낮은 방법(SparseEncoder/바이 인코더)으로 관련이 있을 수 있는 문서를 넉넉하게 검색합니다.
1. **재순위화 단계**: 더 정교하지만 느린 모델(크로스 인코더)로 검색된 문서를 재순위화해 정밀도를 높입니다.

이 방식은 첫 단계 검색의 효율성과 두 번째 단계 재순위화의 정확도를 결합합니다.

## 대화형 데모: Simple Wikipedia 검색

**파일**: [retrieve_rerank_simple_wikipedia.ipynb](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/applications/retrieve_rerank/retrieve_rerank_simple_wikipedia.ipynb) [ [Colab 버전](https://colab.research.google.com/github/huggingface/sentence-transformers/blob/main/examples/sparse_encoder/applications/retrieve_rerank/retrieve_rerank_simple_wikipedia.ipynb) ]

이 Jupyter 노트북은 [Simple English Wikipedia](https://simple.wikipedia.org/wiki/Main_Page)를 말뭉치로 사용하는 검색과 재순위화의 대화형 데모를 제공합니다. 이 예제에서는 다음을 할 수 있습니다.

- 쿼리나 질문 입력
- 여러 검색 방법 비교:
    - **BM25**(어휘/키워드 검색)
    - **희소 인코더** [ibm-granite/granite-embedding-30m-sparse](https://huggingface.co/ibm-granite/granite-embedding-30m-sparse)
    - **밀집 인코더** [sentence-transformers/multi-qa-MiniLM-L6-cos-v1](https://huggingface.co/sentence-transformers/multi-qa-MiniLM-L6-cos-v1)
- CrossEncoder [cross-encoder/ms-marco-MiniLM-L6-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2)로 결과 재순위화

## 종합 평가: 하이브리드 검색 파이프라인

**파일**: [hybrid_search.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/applications/retrieve_rerank/hybrid_search.py)

이 스크립트는 주어진 데이터세트(이 예제에서는 [NanoNFCorpus](https://huggingface.co/datasets/zeta-alpha-ai/NanoNFCorpus))에서 여러 검색 및 재순위화 방식을 비교하는 완전한 평가 파이프라인을 제공합니다. 다음이 포함됩니다.

1. [ibm-granite/granite-embedding-30m-sparse](https://huggingface.co/ibm-granite/granite-embedding-30m-sparse)를 사용한 **희소 검색**
1. [sentence-transformers/multi-qa-MiniLM-L6-cos-v1](https://huggingface.co/sentence-transformers/multi-qa-MiniLM-L6-cos-v1)을 사용한 **밀집 검색**
1. [cross-encoder/ms-marco-MiniLM-L6-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2)를 사용한 희소 결과와 밀집 결과의 **재순위화**
1. 상호 순위 융합 [ReciprocalRankFusionEvaluator](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#reciprocalrankfusionevaluator)를 사용한 **하이브리드 검색**
1. 융합된 결과에 크로스 인코더를 적용하는 **하이브리드 재순위화**

**출력**: 이 스크립트는 종합 지표를 생성하고 결과를 `runs/` 디렉터리에 저장합니다.

### 평가 결과

[NanoNFCorpus](https://huggingface.co/datasets/zeta-alpha-ai/NanoNFCorpus)에서 하이브리드 검색 평가를 실행한 예시 결과입니다. 재순위화는 `always_rerank_positives=False`를 사용하므로, 각 리랭커는 해당 검색 단계가 반환한 문서만 받습니다. MAP와 NDCG는 정규화에 알려진 모든 포지티브를 사용합니다.

```
================================================================================
EVALUATION SUMMARY
================================================================================
METHOD                            NDCG@10     MRR@10        MAP
--------------------------------------------------------------------------------
Sparse Retrieval                    32.20      46.91      14.30
Dense Retrieval                     27.35      41.59       8.95
Sparse + Reranking                  34.30      55.21      14.14
Dense + Reranking                   34.63      55.10      13.63
Hybrid RRF                          33.02      50.19      12.84
Hybrid RRF + Reranking              35.34      55.27      14.61
================================================================================
```

이 실행에서 재순위화는 세 가지 검색 방법 모두에서 MRR@10과 NDCG@10을 개선합니다. MAP는 밀집 검색과 하이브리드 검색에서 개선되고 희소 검색에서는 약간 감소합니다.

## 사전 학습 모델

### Sparse Encoder(검색)

SparseEncoder는 단락과 검색 쿼리의 임베딩을 독립적으로 생성합니다. 다음과 같이 사용할 수 있습니다.

```python
from sentence_transformers import SparseEncoder

model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

docs = [
    "My first paragraph. That contains information",
    "Python is a programming language.",
]
document_embeddings = model.encode_document(docs)

query = "What is Python?"
query_embedding = model.encode_query(query)
```

사전 학습된 Sparse Encoder 모델은 [사전 학습 Sparse-Encoder](../../../../docs/sparse_encoder/pretrained_models.md)를 참고하세요.

### Cross-Encoder(리랭커)

사전 학습된 Cross Encoder 모델은 [MS MARCO Cross-Encoder](../../../../docs/cross_encoder/pretrained_models.md#ms-marco)를 참고하세요.
