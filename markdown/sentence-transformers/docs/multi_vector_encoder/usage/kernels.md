<!-- 원문: https://www.sbert.net/docs/multi_vector_encoder/usage/kernels.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 커널 가속

커널은 모델이 이미 사용하는 연산의 최적화된 구현입니다. 예를 들어 MaxSim 커널은 메모리에 전체 토큰 유사도 행렬을 만들지 않고 쿼리와 문서의 토큰 임베딩을 비교합니다. 이렇게 하면 점수 계산이 빨라지고 더 큰 배치에 쓸 수 있는 GPU 메모리가 늘어날 수 있습니다.

Sentence Transformers는 Hugging Face Hub에서 커널을 불러와 해당 연산 대신 사용할 수 있습니다. 인코딩, 점수 계산, 학습 API는 그대로 사용합니다. 먼저 `use_kernels=True`를 사용해 라이브러리가 기본 커널을 고르게 하세요. `kernel_config`는 제공자를 직접 고르고 싶을 때만 필요합니다.

## 커널 활성화하기

선택적 의존성을 설치합니다.

```bash
pip install "sentence-transformers[kernels]"
```

그런 다음 모델을 불러올 때 커널을 활성화합니다.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder(
    "lightonai/mLateOn",
    device="cuda",
    use_kernels=True,
)
embeddings = model.encode_document(["The sky is blue.", "The sun is bright."])
```

[`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 백본에는 Sentence Transformers가 Transformers의 커널 통합을 사용해 지원되는 레이어의 대체 구현을 고릅니다. 다중 벡터 모델은 MaxSim 점수 계산과 계층적 토큰 풀링도 가속할 수 있습니다. 다음 절에서 각각의 사용법을 설명합니다.

[`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer), [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder), [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)도 `use_kernels=True`를 받아 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 백본에 커널을 활성화합니다.

커널은 각 연산을 실행하는 디바이스에 맞게 선택됩니다. 커널을 활성화한다고 모든 연산이 대체되는 것은 아닙니다. 디바이스나 빌드에 호환되는 커널이 없으면 원래 구현을 계속 사용합니다.

## MaxSim 점수 계산 가속하기

다중 벡터 모델은 각 텍스트를 여러 토큰 벡터로 표현합니다. MaxSim은 각 쿼리 토큰과 가장 잘 맞는 문서 토큰을 찾은 다음 그 매칭을 합산해 문서에 대한 쿼리의 점수를 계산합니다. 따라서 많은 쿼리와 문서를 비교하려면 텍스트당 벡터 하나를 비교할 때보다 훨씬 많은 작업이 필요할 수 있습니다.

커널을 활성화하면 [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)는 CUDA에서 지원되는 MaxSim 연산에 [sentence-transformers/late-interaction-kernels](https://huggingface.co/kernels/sentence-transformers/late-interaction-kernels) 커널을 사용합니다. 이 커널은 [Triton](https://triton-lang.org/)으로 구현되어 있으므로 점수 계산을 가속하려면 Triton을 설치해야 합니다. Triton이 설치되어 있지 않으면 제공자는 대신 PyTorch 점수 계산을 사용합니다. 모델에 커널을 활성화하고 평소처럼 점수를 계산하세요.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("lightonai/mLateOn", device="cuda", use_kernels=True)

queries = ["What is the capital of France?", "Which planet is known as the Red Planet?"]
documents = ["Paris is the capital of France.", "Mars is known as the Red Planet."]

query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)

scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[ 9.6585,  9.3487],
#         [11.2298, 11.5521]], device='cuda:0')
```

MeanMaxSim(점수를 -1과 1 사이로 정규화함)을 사용하려면 모델을 불러올 때 `similarity_fn_name="meanmaxsim"`을 전달하세요.

다중 벡터 손실도 기본적으로 모델의 점수 계산을 사용하므로, 커널을 활성화하면 학습도 가속할 수 있습니다.

```python
from sentence_transformers.multi_vector_encoder.losses import CachedMultiVectorMultipleNegativesRankingLoss

loss = CachedMultiVectorMultipleNegativesRankingLoss(model)
```

기본적으로 손실은 커널이 활성화된 모델의 유사도 함수를 사용합니다. 학습과 추론에 서로 다른 점수 계산을 쓰려면 `similarity_fct`를 전달하세요. `util.maxsim` 같은 독립 실행형 유틸리티는 커널을 쓰지 않는 평소 구현을 유지합니다.

## 토큰 풀링 가속하기

토큰 풀링은 저장하고 점수를 계산하는 문서 벡터의 수를 줄입니다. [`HierarchicalTokenPooling`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html#sentence_transformers.multi_vector_encoder.modules.HierarchicalTokenPooling)은 비슷한 토큰 벡터를 Ward 군집화로 묶고 각 그룹을 평균으로 대체해 이를 수행합니다. Ward 커널은 군집화 단계를 가속하고, 보호 토큰, 군집 평균, 출력 정규화는 풀러가 계속 처리합니다.

[`MultiVectorTokenPoolingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorTokenPoolingLoss)에 전달할 때를 포함해, 풀러는 기본적으로 모델의 커널 설정을 이어받습니다. 사용하지 않으려면 [`HierarchicalTokenPooling`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html#sentence_transformers.multi_vector_encoder.modules.HierarchicalTokenPooling)에 `use_kernels=False`를 설정하세요.

```python
from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.modules import HierarchicalTokenPooling

model = MultiVectorEncoder("lightonai/mLateOn", device="cuda", use_kernels=True)
pooler = HierarchicalTokenPooling(pool_factor=2)

documents = ["Paris is the capital of France.", "Mars is known as the Red Planet."]
pooled_embeddings = model.encode_document(documents, token_pooling=pooler)
```

이렇게 하면 풀러에 기본 [sentence-transformers/ward-clustering](https://huggingface.co/kernels/sentence-transformers/ward-clustering) 커널이 활성화됩니다. 또는 기존 임베딩을 독립적으로 풀링하려면 풀러 자체에 커널을 활성화할 수도 있습니다.

```python
pooler = HierarchicalTokenPooling(pool_factor=2, use_kernels=True)
pooled_embeddings = pooler.pool(document_embeddings)
```

풀러에 `kernel_config`를 명시해도 커널이 활성화되며, 모델의 Ward 설정보다 우선합니다.

예를 들어 [lightonai/mLateOn](https://huggingface.co/lightonai/mLateOn)으로 [SciFact](https://huggingface.co/datasets/BeIR/scifact)의 처음 5,000개 초록(제목 포함)을 인코딩하고 풀링한다고 합시다. `pool_factor=2`를 사용하면 풀링이 1,569,570개의 토큰 벡터를 786,032개로 줄여, 저장하고 점수를 계산할 벡터가 약 절반이 됩니다.

**문서 5,000개에 걸린 시간(bf16, 배치 크기 32, RTX 3090)**

| 작업 | 커널 없음(fastcluster) | Ward 커널 |
| --- | --- | --- |
| 기존 임베딩 풀링 | 7.00s | 1.02s |
| 인코딩과 풀링 | 23.14s | 18.91s |

여기서 풀링 자체는 약 6.9배 빨라졌으며, 인코딩과 풀링의 총시간은 18% 줄었습니다.

## 커널 직접 선택하기

기본값 중 하나를 특정 제공자로 바꾸려면 `KernelConfig`를 사용하세요. 각 매핑은 연산 이름을 저장소 및 그 대체 구현 클래스와 연결합니다. 예를 들어 `your-organization/your-kernels`에 호환되는 MaxSim 제공자가 있다고 합시다.

```python
from transformers import KernelConfig

model = MultiVectorEncoder(
    "lightonai/mLateOn",
    device="cuda",
    kernel_config=KernelConfig(
        {
            "STMaxSim": {
                "cuda": (
                    "your-organization/your-kernels:MaxSim",
                    {"version": 1, "trust_remote_code": True},
                ),
            },
        },
    ),
)
```

이 설정은 커널을 활성화하고 CUDA에서 모든 쌍의 점수 계산을 저장소의 `MaxSim` 클래스로 대체합니다. 다른 연산은 기본 커널을 유지합니다. 또한 `trust_remote_code=True`는 사용자 정의 제공자의 조직이 Hub의 [신뢰할 수 있는 커널 게시자](https://huggingface.co/docs/kernels/security#trusted-publishers)가 아니더라도 그 코드가 실행되도록 허용합니다. 더 많은 매핑 옵션은 [Transformers의 커널 불러오기 가이드](https://huggingface.co/docs/transformers/main/en/kernel_doc/loading_kernels#kernelconfig)도 참고하세요.

대체하려는 대상에 따라 연산 이름을 선택하세요.

| 연산 이름 | 제어하는 대상 |
| --- | --- |
| `STMaxSim` | `model.similarity`가 계산하는 모든 쌍의 점수. |
| `STMaxSimPairwise` | `model.similarity_pairwise`가 계산하는 짝지어진 쌍의 점수. |
| `STWardClustering` | 모델 설정을 이어받는 계층적 토큰 풀러의 Ward 군집화. |
| `RMSNorm` 같은 백본 레이어 이름 | Transformers의 커널 통합으로 설정하는 Transformer 레이어. |

백본에만 적용할 설정은 `model_kwargs`로 `use_kernels`와 `kernel_config`를 전달할 수도 있습니다. 백본에는 이 설정이 우선합니다. 예를 들어 `use_kernels=True, model_kwargs={"use_kernels": False}`는 백본의 원래 구현을 유지하면서 다중 벡터 모델의 점수 계산 커널과 풀링 커널을 활성화합니다.

!!! tip

    특수한 어텐션 구현을 선택할 때는 여전히 `model_kwargs`에 Transformers의 `attn_implementation` 옵션을 사용하는 방법을 권장합니다. 모델과 하드웨어 지원에 따라 `"sdpa"`, `"flash_attention_2"`, `"kernels-community/flash-attn2"` 등을 선택할 수 있습니다. 예를 들어 `model_kwargs={"attn_implementation": "kernels-community/flash-attn2"}`는 Hub에서 FlashAttention 2를 불러옵니다.

## 모델 다시 불러오기

커널 선택은 런타임 설정입니다. 일반 모델 체크포인트에는 저장되지 않으므로 불러올 때 커널을 다시 활성화하세요.

```python
model.save_pretrained("my_model")
model = MultiVectorEncoder("my_model", device="cuda", use_kernels=True)
```
