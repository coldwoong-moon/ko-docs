<!-- 원문: https://www.sbert.net/docs/sparse_encoder/pretrained_models.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사전 학습 모델

여러 Sparse Encoder 모델이 Hugging Face Hub에 공개되어 있습니다.

- **커뮤니티 모델**: [Hugging Face의 모든 Sparse Encoder 모델](https://huggingface.co/models?library=sentence-transformers&other=sparse).

!!! note

    `sentence-transformers` 라이브러리 태그는 네 가지 모델 유형이 모두 공유하므로, [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)로 불러오는 모델만 찾으려면 `sparse` 태그와 함께 사용하세요. Cross Encoder와 Multi-Vector Encoder 모델에는 `cross-encoder`와 `multi-vector`가 이에 해당하며, 라이브러리 태그만 사용했을 때 반환되는 모델의 대부분은 밀집 Sentence Transformer 모델입니다.

모델은 다음의 간단한 인터페이스로 매끄럽게 사용할 수 있습니다.

!!! info "모델 불러오기"

    `hf auth login`으로 로그인하면 Hugging Face Hub의 속도 제한이 완화되고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](../installation.md#log-in-to-hugging-face)를 참고하세요.


```python
from sentence_transformers import SparseEncoder

# Download from the 🤗 Hub
model = SparseEncoder("naver/splade-v3")
# Run inference
queries = ["what causes aging fast"]
documents = [
    "UV-A light, specifically, is what mainly causes tanning, skin aging, and cataracts, UV-B causes sunburn, skin aging and skin cancer, and UV-C is the strongest, and therefore most effective at killing microorganisms. Again â\x80\x93 single words and multiple bullets.",
    "Answers from Ronald Petersen, M.D. Yes, Alzheimer's disease usually worsens slowly. But its speed of progression varies, depending on a person's genetic makeup, environmental factors, age at diagnosis and other medical conditions. Still, anyone diagnosed with Alzheimer's whose symptoms seem to be progressing quickly â\x80\x94 or who experiences a sudden decline â\x80\x94 should see his or her doctor.",
    "Bell's palsy and Extreme tiredness and Extreme fatigue (2 causes) Bell's palsy and Extreme tiredness and Hepatitis (2 causes) Bell's palsy and Extreme tiredness and Liver pain (2 causes) Bell's palsy and Extreme tiredness and Lymph node swelling in children (2 causes)",
]
query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)
print(query_embeddings.shape, document_embeddings.shape)
# [1, 30522] [3, 30522]

# Get the similarity scores for the embeddings
similarities = model.similarity(query_embeddings, document_embeddings)
print(similarities)
# tensor([[11.3768, 10.8296,  4.3457]])
```


## 핵심 Sparse Encoder 모델

[MS MARCO 구절 검색](https://github.com/microsoft/MSMARCO-Passage-Ranking)은 Bing 검색 엔진의 실제 사용자 쿼리와 전문가가 주석을 단 관련 텍스트 구절을 짝지은, 표준으로 통하는 데이터세트입니다. 이 벤치마크로 학습한 모델은 프로덕션 검색 시스템의 임베딩 모델로 매우 효과적입니다. 성능 점수는 이 데이터세트에서의 평가를 반영합니다. 좋은 지표이지만 이것만 고려해서는 안 됩니다.

[BEIR(Benchmarking IR)](https://github.com/beir-cellar/beir)은 정보 검색 모델을 평가하는 이질적인 벤치마크로, 여기서는 13개의 다양한 데이터세트에 걸쳐 평가합니다. avg nDCG@10 점수는 13개 데이터세트 전체의 평균 성능을 나타냅니다.

아래 점수는 공개된 평가에서 가져온 것입니다. 이 모델들은 희소 신경망 검색의 근간을 이룹니다.

| 모델 이름 | MS MARCO MRR@10 | BEIR-13 평균 nDCG@10 | 매개변수 |
|---|:---:|:---:|---:|
| [lightonai/SlideOn](https://huggingface.co/lightonai/SlideOn) | NA | **58.7** | 174M |
| [nlpai-lab/KURE-Sparse-base](https://huggingface.co/nlpai-lab/KURE-Sparse-base) | NA | 58.6 | 593M |
| [lightonai/mSlideOn](https://huggingface.co/lightonai/mSlideOn) | NA | 58.1 | 339M |
| [Linkup-Platform/linkup-sparseup-embed-v1](https://huggingface.co/Linkup-Platform/linkup-sparseup-embed-v1) | NA | 56.4 | 150M |
| [omai-research/milco-650m](https://huggingface.co/omai-research/milco-650m) | NA | 55.5 | 593M |
| [opensearch-project/opensearch-neural-sparse-encoding-asym-v1](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-asym-v1) | NA | 55.5 | 쿼리 41M / 문서 137M |
| [nlpai-lab/KURE-Sparse-nano](https://huggingface.co/nlpai-lab/KURE-Sparse-nano) | NA | 53.2 | 149M |
| [opensearch-project/opensearch-neural-sparse-encoding-v2-distill](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-v2-distill) | NA | 52.8 | 67M |
| [opensearch-project/opensearch-neural-sparse-encoding-v1](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-v1) | NA | 52.4 | 133M |
| [naver/splade-v3](https://huggingface.co/naver/splade-v3) | **40.2** | 51.7 | 109M |
| [ibm-granite/granite-embedding-30m-sparse](https://huggingface.co/ibm-granite/granite-embedding-30m-sparse) | NA | 50.8 | 30M |
| [naver/splade-cocondenser-selfdistil](https://huggingface.co/naver/splade-cocondenser-selfdistil) | 37.6 | 50.7 | 109M |
| [naver/splade_v2_distil](https://huggingface.co/naver/splade_v2_distil) | 36.8 | 50.6 | 67M |
| [naver/splade-cocondenser-ensembledistil](https://huggingface.co/naver/splade-cocondenser-ensembledistil) | 38.0 | 50.5 | 109M |
| [naver/splade-v3-distilbert](https://huggingface.co/naver/splade-v3-distilbert) | 38.7 | 50.0 | 67M |
| [prithivida/Splade_PP_en_v2](https://huggingface.co/prithivida/Splade_PP_en_v2) | 37.8 | 49.4 | 109M |
| [naver/splade-v3-lexical](https://huggingface.co/naver/splade-v3-lexical) | 40.0 | 49.1 | 109M |
| [prithivida/Splade_PP_en_v1](https://huggingface.co/prithivida/Splade_PP_en_v1) | 37.2 | 48.7 | 109M |
| [naver/splade_v2_max](https://huggingface.co/naver/splade_v2_max) | 34.0 | 46.4 | 67M |
| [rasyosef/splade-mini](https://huggingface.co/rasyosef/splade-mini) | 34.1 | 44.5 | 11M |
| [rasyosef/splade-tiny](https://huggingface.co/rasyosef/splade-tiny) | 30.9 | 40.6 | 4M |
| BM25(기준선) | 18.4 | 45.6 | NA |

이 표에는 인덱스 저장 비용과 검색 지연 시간에 영향을 주는 희소성과 검색 FLOPS가 빠져 있습니다.

## 추론이 필요 없는 SPLADE 모델

추론이 필요 없는 Splade는 문서 부분에는 전통적인 Splade 아키텍처를 사용하고, 쿼리 부분에는 쿼리의 모든 토큰에 대해 미리 계산된 점수를 반환하기만 하는 [`SparseStaticEmbedding`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SparseStaticEmbedding) 모듈을 사용합니다. 따라서 이 모델들은 쿼리 확장을 잃지만 쿼리 추론이 거의 즉시 이루어지므로 속도 최적화에 매우 유용합니다.


| 모델 이름 | BEIR-13 평균 nDCG@10 | 매개변수 |
|---|:---:|---:|
| [opensearch-project/opensearch-neural-sparse-encoding-doc-v3-gte](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-doc-v3-gte) | **54.6** | 쿼리 0M / 문서 137M |
| [opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill) | 51.7 | 쿼리 0M / 문서 67M |
| [opensearch-project/opensearch-neural-sparse-encoding-doc-v2-distill](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-doc-v2-distill) | 50.4 | 쿼리 0M / 문서 67M |
| [opensearch-project/opensearch-neural-sparse-encoding-doc-v2-mini](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-doc-v2-mini) | 49.7 | 쿼리 0M / 문서 23M |
| [opensearch-project/opensearch-neural-sparse-encoding-doc-v1](https://huggingface.co/opensearch-project/opensearch-neural-sparse-encoding-doc-v1) | 49.0 | 쿼리 0M / 문서 133M |
| [naver/splade-v3-doc](https://huggingface.co/naver/splade-v3-doc) | 47.0 | 쿼리 0M / 문서 109M |

## 모델 컬렉션

다음은 Hugging Face Hub에서 사용할 수 있는 모델 컬렉션입니다.

- [**SPLADE 모델**](https://huggingface.co/collections/sparse-encoder/splade-models-6862be100374b320d826eeaa)
- [**추론이 필요 없는 SPLADE 모델**](https://huggingface.co/collections/sparse-encoder/inference-free-splade-models-6862be3a1d72eab38920bc6a)
