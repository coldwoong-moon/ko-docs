<!-- 원문: https://www.sbert.net/docs/multi_vector_encoder/pretrained_models.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사전 학습 모델

여러 Multi-Vector Encoder 모델이 Hugging Face Hub에 공개되어 있습니다.

- **커뮤니티 모델**: [Hugging Face의 모든 Multi-Vector Encoder 모델](https://huggingface.co/models?library=sentence-transformers&other=multi-vector).

!!! note

    `sentence-transformers` 라이브러리 태그는 네 가지 모델 유형이 모두 공유하므로, [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)로 불러오는 모델만 찾으려면 `multi-vector` 태그와 함께 사용하세요. Cross Encoder와 Sparse Encoder 모델에는 `cross-encoder`와 `sparse`가 이에 해당하며, 라이브러리 태그만 사용했을 때 반환되는 모델의 대부분은 밀집 Sentence Transformer 모델입니다.

최신 상태로 유지되는 것은 이 커뮤니티 목록이며, [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)와 함께 동작하는 모든 모델에 `multi-vector` 태그를 붙이는 작업을 진행하고 있습니다. 아래 표는 직접 테스트하는 모델이므로 전체 목록이 아니라 출발점으로 삼으세요. 특히 텍스트 검색에서는 아직 태그가 없더라도 모든 PyLate 또는 Stanford-NLP ColBERT 체크포인트를 불러올 수 있습니다.

모델은 다음의 간단한 인터페이스로 매끄럽게 사용할 수 있습니다.

!!! info "모델 불러오기"

    `hf auth login`으로 로그인하면 Hugging Face Hub의 속도 제한이 완화되고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](../installation.md#log-in-to-hugging-face)를 참고하세요.


```python
from sentence_transformers import MultiVectorEncoder

# Download from the 🤗 Hub
model = MultiVectorEncoder("lightonai/LateOn")

# Run inference
queries = ["What is the capital of France?"]
documents = [
    "Paris is the capital of France.",
    "Berlin is the capital of Germany.",
]
query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)
print(query_embeddings[0].shape, document_embeddings[0].shape)
# (10, 128) (9, 128) - one 128-dimensional vector per token

# Get the late-interaction (MaxSim) similarity scores for the embeddings
similarities = model.similarity(query_embeddings, document_embeddings)
print(similarities)
# tensor([[9.1129, 8.8769]])
```

## 텍스트 검색 모델

이 모델들은 저장된 설정에서 학습된 접두사 토큰, 쿼리 확장, 구두점 스킵리스트를 복원해 불러옵니다. `revision`이 표시된 모델은 해당 저장소의 풀 리퀘스트가 병합될 때까지 이 값을 전달하세요. 병합된 후에는 모델 이름만으로 충분합니다.

NanoBEIR 열은 영어 텍스트 검색 품질을 빠르게 가늠하는 지표로, 각각 BEIR 데이터세트에서 쿼리 50개를 추출한 13개 [NanoBEIR 데이터세트](https://huggingface.co/datasets/sentence-transformers/NanoBEIR-en)의 평균 NDCG@10(높을수록 좋음)을 보여 줍니다. 주로 영어를 다루는 모델의 점수를 `MultiVectorNanoBEIREvaluator`로 계산했습니다. `-`는 모델을 평가하지 않았다는 뜻입니다. NanoBEIR는 작은 벤치마크이며, 그 점수가 실제 데이터에서의 평가를 대신할 수는 없다는 점에 유의하세요. 모델을 고르는 올바른 방법은 언제나 실제 데이터로 평가하는 것입니다.

| 모델 | 매개변수 | 차원 수 | NanoBEIR | 참고 |
| --- | :---: | :---: | :---: | --- |
| [multi-vector-encoder/merged-GLInt-LateOn](https://huggingface.co/multi-vector-encoder/merged-GLInt-LateOn) | 149M | 128 | 0.7061 | - |
| [chungimungi/GLInt](https://huggingface.co/chungimungi/GLInt) | 149M | 128 | 0.6914 | - |
| [lightonai/LateOn-regularized](https://huggingface.co/lightonai/LateOn-regularized) | 149M | 128 | 0.6897 | - |
| [lightonai/LateOn-hpool-regularized](https://huggingface.co/lightonai/LateOn-hpool-regularized) | 149M | 128 | 0.6876 | - |
| [lightonai/LateOn](https://huggingface.co/lightonai/LateOn) | 149M | 128 | 0.6868 | - |
| [LiquidAI/LFM2.5-ColBERT-350M](https://huggingface.co/LiquidAI/LFM2.5-ColBERT-350M) | 353M | 128 | 0.6864 | `trust_remote_code=True` 필요 |
| [lightonai/mLateOn](https://huggingface.co/lightonai/mLateOn) | 307M | 128 | 0.6851 | - |
| [lightonai/ColBERT-Zero](https://huggingface.co/lightonai/ColBERT-Zero) | 149M | 128 | 0.6824 | - |
| [VAGOsolutions/SauerkrautLM-Multi-ModernColBERT](https://huggingface.co/VAGOsolutions/SauerkrautLM-Multi-ModernColBERT) | 149M | 128 | 0.6741 | - |
| [lightonai/GTE-ModernColBERT-v1](https://huggingface.co/lightonai/GTE-ModernColBERT-v1) | 149M | 128 | 0.6720 | - |
| [topk-io/Iso-ModernColBERT](https://huggingface.co/topk-io/Iso-ModernColBERT) | 149M | 128 | 0.6687 | - |
| [perplexity-ai/pplx-embed-v1-late-0.6b](https://huggingface.co/perplexity-ai/pplx-embed-v1-late-0.6b) | 596M | 128 | 0.6662 | `trust_remote_code=True` 필요 |
| [VAGOsolutions/SauerkrautLM-Multi-Reason-ModernColBERT](https://huggingface.co/VAGOsolutions/SauerkrautLM-Multi-Reason-ModernColBERT) | 149M | 128 | 0.6616 | - |
| [answerdotai/answerai-colbert-small-v1](https://huggingface.co/answerdotai/answerai-colbert-small-v1) | 33M | 96 | 0.6550 | - |
| [mixedbread-ai/mxbai-edge-colbert-v0-32m](https://huggingface.co/mixedbread-ai/mxbai-edge-colbert-v0-32m) | 32M | 64 | 0.6524 | - |
| [jinaai/jina-colbert-v2](https://huggingface.co/jinaai/jina-colbert-v2) | 559M | 128 | 0.6517 | `trust_remote_code=True` 필요 |
| [DataScience-UIBK/Reason-mxbai-colbert-v0.1-32m](https://huggingface.co/DataScience-UIBK/Reason-mxbai-colbert-v0.1-32m) | 32M | 128 | 0.6486 | - |
| [LiquidAI/LFM2-ColBERT-350M](https://huggingface.co/LiquidAI/LFM2-ColBERT-350M) | 353M | 128 | 0.6441 | - |
| [lightonai/ColBERT-Zero-unsupervised-noprompts](https://huggingface.co/lightonai/ColBERT-Zero-unsupervised-noprompts) | 149M | 128 | 0.6430 | - |
| [mixedbread-ai/mxbai-edge-colbert-v0-17m](https://huggingface.co/mixedbread-ai/mxbai-edge-colbert-v0-17m) | 17M | 48 | 0.6407 | - |
| [lightonai/colbertv2.0](https://huggingface.co/lightonai/colbertv2.0) | 110M | 128 | 0.6201 | - |
| [lightonai/LateOn-Code](https://huggingface.co/lightonai/LateOn-Code) | 149M | 128 | 0.6169 | - |
| [lightonai/Agent-ModernColBERT](https://huggingface.co/lightonai/Agent-ModernColBERT) | 149M | 128 | 0.6164 | - |
| [lightonai/Reason-ModernColBERT](https://huggingface.co/lightonai/Reason-ModernColBERT) | 149M | 128 | 0.6078 | - |
| [colbert-ir/colbertv2.0](https://huggingface.co/colbert-ir/colbertv2.0) | 110M | 128 | 0.6053 | - |
| [VAGOsolutions/SauerkrautLM-Reason-EuroColBERT](https://huggingface.co/VAGOsolutions/SauerkrautLM-Reason-EuroColBERT) | 212M | 128 | 0.6039 | - |
| [VAGOsolutions/SauerkrautLM-EuroColBERT](https://huggingface.co/VAGOsolutions/SauerkrautLM-EuroColBERT) | 212M | 128 | 0.5965 | - |
| [antoinelouis/colbert-xm](https://huggingface.co/antoinelouis/colbert-xm) | 853M | 128 | 0.5915 | - |
| [mixedbread-ai/mxbai-colbert-large-v1](https://huggingface.co/mixedbread-ai/mxbai-colbert-large-v1) | 335M | 128 | 0.5733 | - |
| [lightonai/LateOn-Code-edge](https://huggingface.co/lightonai/LateOn-Code-edge) | 17M | 48 | 0.5274 | - |
| [NeuML/biomedbert-base-colbert](https://huggingface.co/NeuML/biomedbert-base-colbert) | 110M | 128 | 0.4320 | - |
| [NeuML/colbert-bert-tiny](https://huggingface.co/NeuML/colbert-bert-tiny) | 4M | 128 | 0.4035 | - |
| [yjoonjang/colbert-ko-v1](https://huggingface.co/yjoonjang/colbert-ko-v1) | 149M | 128 | - | - |
| [ytu-ce-cosmos/turkish-colbert](https://huggingface.co/ytu-ce-cosmos/turkish-colbert) | 111M | 256 | - | - |
| [samheym/GerColBERT](https://huggingface.co/samheym/GerColBERT) | 110M | 128 | - | - |
| [bclavie/JaColBERT](https://huggingface.co/bclavie/JaColBERT) | 111M | 128 | - | - |
| [bclavie/JaColBERTv2](https://huggingface.co/bclavie/JaColBERTv2) | 111M | 128 | - | - |
| [answerdotai/JaColBERTv2.4](https://huggingface.co/answerdotai/JaColBERTv2.4) | 111M | 128 | - | `revision="refs/pr/2"` |
| [answerdotai/JaColBERTv2.5](https://huggingface.co/answerdotai/JaColBERTv2.5) | 111M | 128 | - | `revision="refs/pr/5"` |

## 시각적 문서 검색 모델

ColPali 방식 모델은 페이지 이미지를 문서로, 텍스트를 쿼리로 임베딩합니다.

NanoViDoRe 열은 8개 하위 집합(컴퓨터 과학, 에너지, 영어와 프랑스어로 된 금융, HR, 산업, 제약, 물리학)으로 이루어진 간결한 시각적 문서 검색 벤치마크 [NanoViDoRe v3](https://huggingface.co/datasets/lightonai/NanoViDoRe_v3)의 평균 NDCG@10(높을수록 좋음)을 보여 줍니다. NanoBEIR와 마찬가지로 NanoViDoRe는 작은 벤치마크이므로 실제 데이터에서의 평가를 대신해서는 안 됩니다.

| 모델 | 매개변수 | 차원 수 | NanoViDoRe | 참고 |
| --- | :---: | :---: | :---: | --- |
| [perplexity-ai/pplx-embed-v2-late-9b](https://huggingface.co/perplexity-ai/pplx-embed-v2-late-9b) | 8.39B | 128 | 0.6633 | - |
| [webAI-Official/webAI-ColVec1.1-8b](https://huggingface.co/webAI-Official/webAI-ColVec1.1-8b) | 8.4B | 640 | 0.6580 | `trust_remote_code=True` 필요 |
| [webAI-Official/webAI-ColVec1.1-4b](https://huggingface.co/webAI-Official/webAI-ColVec1.1-4b) | 4.5B | 640 | 0.6520 | `trust_remote_code=True` 필요 |
| [vultr/VultronRetrieverPrime-Qwen3.5-8B](https://huggingface.co/vultr/VultronRetrieverPrime-Qwen3.5-8B) | 8.39B | 320 | 0.6423 | - |
| [vultr/VultronRetrieverCore-Qwen3.5-4.5B](https://huggingface.co/vultr/VultronRetrieverCore-Qwen3.5-4.5B) | 4.54B | 320 | 0.6410 | - |
| [tencent/EVIE-Preview-4.5B](https://huggingface.co/tencent/EVIE-Preview-4.5B) | 4.54B | 128 | 0.6405 | - |
| [nvidia/nemotron-colembed-vl-8b-v2](https://huggingface.co/nvidia/nemotron-colembed-vl-8b-v2) | 8.77B | 4096 | 0.6374 | `revision="refs/pr/4"`, `trust_remote_code=True` 필요 |
| [athrael-soju/colqwen3.5-4.5B-v3](https://huggingface.co/athrael-soju/colqwen3.5-4.5B-v3) | 4.54B | 320 | 0.6358 | - |
| [perplexity-ai/pplx-embed-v2-late-0.6b](https://huggingface.co/perplexity-ai/pplx-embed-v2-late-0.6b) | 594M | 128 | 0.6249 | - |
| [TomoroAI/tomoro-colqwen3-embed-8b](https://huggingface.co/TomoroAI/tomoro-colqwen3-embed-8b) | 8.8B | 320 | 0.6206 | `trust_remote_code=True` 필요 |
| [nvidia/nemotron-colembed-vl-4b-v2](https://huggingface.co/nvidia/nemotron-colembed-vl-4b-v2) | 4.83B | 2560 | 0.6200 | `revision="refs/pr/7"`, `trust_remote_code=True` 필요 |
| [OpenSearch-AI/Ops-Colqwen3-4B](https://huggingface.co/OpenSearch-AI/Ops-Colqwen3-4B) | 4.44B | 2560 | 0.6150 | `revision="refs/pr/5"`, `trust_remote_code=True` 필요 |
| [nvidia/llama-nemotron-colembed-vl-3b-v2](https://huggingface.co/nvidia/llama-nemotron-colembed-vl-3b-v2) | 4.41B | 3072 | 0.6112 | `revision="refs/pr/3"`, `trust_remote_code=True` 필요 |
| [tsystems/colqwen2.5-3b-multilingual-v1.0](https://huggingface.co/tsystems/colqwen2.5-3b-multilingual-v1.0) | 3.75B | 128 | 0.6039 | - |
| [tsystems/colqwen2.5-3b-multilingual-v1.0-merged](https://huggingface.co/tsystems/colqwen2.5-3b-multilingual-v1.0-merged) | 3.75B | 128 | 0.6027 | - |
| [TomoroAI/tomoro-colqwen3-embed-4b](https://huggingface.co/TomoroAI/tomoro-colqwen3-embed-4b) | 4.4B | 320 | 0.6019 | `trust_remote_code=True` 필요 |
| [nomic-ai/colnomic-embed-multimodal-7b](https://huggingface.co/nomic-ai/colnomic-embed-multimodal-7b) | 8.29B | 128 | 0.5942 | `revision="refs/pr/3"` |
| [nomic-ai/colnomic-embed-multimodal-3b](https://huggingface.co/nomic-ai/colnomic-embed-multimodal-3b) | 3.75B | 128 | 0.5929 | `revision="refs/pr/6"` |
| [VAGOsolutions/SauerkrautLM-ColQwen3-8b-v0.1](https://huggingface.co/VAGOsolutions/SauerkrautLM-ColQwen3-8b-v0.1) | 8.15B | 128 | 0.5819 | - |
| [Metric-AI/ColQwen2.5-3b-multilingual-v1.0](https://huggingface.co/Metric-AI/ColQwen2.5-3b-multilingual-v1.0) | 3.75B | 128 | 0.5763 | `revision="refs/pr/2"` |
| [vultr/VultronRetrieverFlash-Qwen3.5-0.8B](https://huggingface.co/vultr/VultronRetrieverFlash-Qwen3.5-0.8B) | 853M | 320 | 0.5693 | - |
| [VAGOsolutions/SauerkrautLM-ColQwen3-4b-v0.1](https://huggingface.co/VAGOsolutions/SauerkrautLM-ColQwen3-4b-v0.1) | 4.44B | 128 | 0.5656 | - |
| [VAGOsolutions/SauerkrautLM-ColQwen3-2b-v0.1](https://huggingface.co/VAGOsolutions/SauerkrautLM-ColQwen3-2b-v0.1) | 2.13B | 128 | 0.5530 | - |
| [Verm1ion/ColTurk-VDR-Qwen3VL-4B-v1.0](https://huggingface.co/Verm1ion/ColTurk-VDR-Qwen3VL-4B-v1.0) | 4.44B | 320 | 0.5434 | `revision="refs/pr/1"` |
| [vidore/colqwen2.5-v0.2](https://huggingface.co/vidore/colqwen2.5-v0.2) | 3.8B | 128 | 0.5402 | - |
| [vidore/colqwen2.5-v0.1](https://huggingface.co/vidore/colqwen2.5-v0.1) | 3.8B | 128 | 0.5395 | - |
| [vidore/colqwen-omni-v0.1](https://huggingface.co/vidore/colqwen-omni-v0.1) | 4.4B | 128 | 0.5309 | - |
| [VAGOsolutions/SauerkrautLM-ColQwen3-1.7b-Turbo-v0.1](https://huggingface.co/VAGOsolutions/SauerkrautLM-ColQwen3-1.7b-Turbo-v0.1) | 1.76B | 128 | 0.5035 | - |
| [vidore/colpali-v1.3](https://huggingface.co/vidore/colpali-v1.3) | 2.9B | 128 | 0.4802 | - |
| [vidore/colpali-v1.3-hf](https://huggingface.co/vidore/colpali-v1.3-hf) | 2.9B | 128 | 0.4793 | - |
| [vidore/colpali-v1.2](https://huggingface.co/vidore/colpali-v1.2) | 2.9B | 128 | 0.4691 | - |
| [vidore/colqwen2-v1.0](https://huggingface.co/vidore/colqwen2-v1.0) | 2.2B | 128 | 0.4685 | - |
| [vidore/colqwen2-v0.1](https://huggingface.co/vidore/colqwen2-v0.1) | 2.2B | 128 | 0.4526 | - |
| [vidore/colpali](https://huggingface.co/vidore/colpali) | 2.9B | 128 | 0.4516 | - |
| [vidore/colpali-v1.1](https://huggingface.co/vidore/colpali-v1.1) | 2.9B | 128 | 0.4314 | - |
| [VAGOsolutions/SauerkrautLM-ColLFM2-450M-v0.1](https://huggingface.co/VAGOsolutions/SauerkrautLM-ColLFM2-450M-v0.1) | 451M | 128 | 0.4249 | - |
| [vidore/colsmolvlm-v0.1](https://huggingface.co/vidore/colsmolvlm-v0.1) | 2.1B | 128 | 0.4054 | - |
| [VAGOsolutions/SauerkrautLM-ColMinistral3-3b-v0.1](https://huggingface.co/VAGOsolutions/SauerkrautLM-ColMinistral3-3b-v0.1) | 4.25B | 128 | 0.3978 | - |
| [vidore/colpali-hard-v1.1](https://huggingface.co/vidore/colpali-hard-v1.1) | 2.9B | 128 | 0.3949 | - |
| [vidore/colSmol-500M](https://huggingface.co/vidore/colSmol-500M) | 507M | 128 | 0.3459 | - |
| [vidore/colSmol-256M](https://huggingface.co/vidore/colSmol-256M) | 256M | 128 | 0.2673 | - |
| [ModernVBERT/colmodernvbert](https://huggingface.co/ModernVBERT/colmodernvbert) | 252M | 128 | 0.2632 | - |
| [vidore/colpali-v1.2-hf](https://huggingface.co/vidore/colpali-v1.2-hf) | 2.9B | 128 | - | - |
| [vidore/colqwen2-v1.0-hf](https://huggingface.co/vidore/colqwen2-v1.0-hf) | 2.2B | 128 | - | - |

이들 대부분은 LoRA 어댑터 저장소이며, 불러올 때 어댑터를 베이스에 직접 적용합니다. 일부는 Hub에 어댑터가 이미 가중치에 병합된 `-merged` 버전도 있습니다(예: [vidore/colpali-v1.3-merged](https://huggingface.co/vidore/colpali-v1.3-merged)).

`-hf`가 붙은 세 항목은 transformers 네이티브 `*ForRetrieval` 포팅입니다. 설정 없이 불러올 수 있지만 `transformers`의 모델링 코드를 더 많이, `sentence_transformers`의 코드를 더 적게 사용합니다. 포팅의 점수는 거의 같으므로 일반적으로는 원본 모델을 사용하는 편이 좋습니다.
