<!-- 원문: https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 손실

`sentence_transformers.sparse_encoder.losses`는 학습 데이터로 희소 임베딩 모델을 파인튜닝할 때 사용할 수 있는 여러 손실 함수를 정의합니다. 손실 함수의 선택은 모델을 파인튜닝할 때 매우 중요한 역할을 합니다. 특정 다운스트림 작업에서 임베딩 모델이 얼마나 잘 작동할지를 결정합니다.

아쉽게도 "모든 경우에 맞는" 손실 함수는 없습니다. 어떤 손실 함수가 적합한지는 사용할 수 있는 학습 데이터와 목표 작업에 따라 다릅니다. 손실 함수의 선택 범위를 좁히려면 [손실 개요](../../sparse_encoder/loss_overview.md)를 살펴보세요.

!!! warning

    [`SparseEncoder`](model.md#sentence_transformers.sparse_encoder.model.SparseEncoder)를 학습하려면 아키텍처에 따라 [`SpladeLoss`](#sentence_transformers.sparse_encoder.losses.SpladeLoss)나 [`CSRLoss`](#sentence_transformers.sparse_encoder.losses.CSRLoss)가 필요합니다. 이들은 주 손실 함수 위에 희소성 정규화를 더하는 래퍼 손실이며, 주 손실 함수는 매개변수로 제공해야 합니다. 독립적으로 사용할 수 있는 손실은 [`SparseMSELoss`](#sentence_transformers.sparse_encoder.losses.SparseMSELoss)뿐입니다. 이 손실은 임베딩 수준의 증류를 수행하며, 교사의 희소 임베딩을 직접 복사해 희소성을 보장하기 때문입니다.


## SpladeLoss

### `SpladeLoss` {#sentence_transformers.sparse_encoder.losses.SpladeLoss}

```python
class sentence_transformers.sparse_encoder.losses.SpladeLoss(
    model: SparseEncoder,
    loss: nn.Module,
    document_regularizer_weight: float,
    query_regularizer_weight: float | None = None,
    document_regularizer: nn.Module | None = None,
    query_regularizer: nn.Module | None = None,
    document_regularizer_threshold: int | None = None,
    query_regularizer_threshold: int | None = None,
    use_document_regularizer_only: bool = False,
)
```

기반 클래스: `nn.Module`

SpladeLoss는 주 손실 함수와 효율성을 제어하는 정규화 항을 결합한, SPLADE(Sparse Lexical and Expansion) 모델의 손실 함수를 구현합니다.

이 손실 함수는 쿼리 표현과 문서 표현이 모두 희소해지도록 정규화해 추론 시점의 계산 요구량을 줄임으로써, (주 손실을 통한) 효과와 효율성 사이의 균형을 맞춥니다.

**매개변수**

- **`model`**: SparseEncoder 모델입니다.
- **`loss`**: 사용할 주 손실 함수입니다. CSR 관련 손실과 flops 손실을 제외한 모든 SparseEncoder 손실을 사용할 수 있습니다.
- **`document_regularizer_weight`**: 문서 정규화 항의 가중치입니다. 이 항은 문서 임베딩의 희소성을 유도합니다. 포지티브 문서에 적용되며, 네거티브 문서가 제공되면 모든 네거티브 문서에도 적용됩니다. 일부 논문에서는 이 매개변수를 "lambda_d"(document) 또는 "lambda_c"(corpus)라고 합니다.
- **`query_regularizer_weight`**: 쿼리 정규화 항의 가중치입니다. 이 항은 쿼리 임베딩의 희소성을 유도합니다. None이면 쿼리 정규화를 적용하지 않습니다. 추론이 필요 없는(inference-free) 설정이거나 use_document_regularizer_only=True인 경우에는 문제가 되지 않습니다. 그 외에는 query_regularizer_weight가 0보다 커야 합니다. 일부 논문에서는 이 매개변수를 "lambda_q"(query)라고 합니다.
- **`document_regularizer`**: 기본 FlopsLoss 대신 문서 정규화에 전용으로 사용할 선택적 정규화기입니다. 이를 사용하면 문서와 쿼리에 서로 다른 정규화 전략을 적용할 수 있습니다.
- **`query_regularizer`**: 기본 FlopsLoss 대신 쿼리 정규화에 전용으로 사용할 선택적 정규화기입니다. 이를 사용하면 쿼리와 문서에 서로 다른 정규화 전략을 적용할 수 있습니다.
- **`document_regularizer_threshold`**: FlopsLoss에서 고려할 문서 임베딩의 0이 아닌(활성) 요소 수에 대한 선택적 임계값입니다. 지정하면 0이 아닌(활성) 요소가 이 수보다 많은 문서 임베딩만 고려합니다. (기본 FlopsLoss를 사용하도록) document_regularizer가 None일 때만 사용합니다.
- **`query_regularizer_threshold`**: FlopsLoss에서 고려할 쿼리 임베딩의 0이 아닌(활성) 요소 수에 대한 선택적 임계값입니다. 지정하면 0이 아닌(활성) 요소가 이 수보다 많은 쿼리 임베딩만 고려합니다. (기본 FlopsLoss를 사용하도록) query_regularizer가 None일 때만 사용합니다.
- **`use_document_regularizer_only`**: True이면 모든 입력 임베딩을 문서로 취급하고 document_regularizer_weight로 함께 정규화합니다. 대칭적인 텍스트(예: 문서 쌍)나 그 이상으로 학습할 때 특히 유용합니다.

**참고 문헌**

- 자세한 내용은 논문 "From Distillation to Hard Negative Sampling: Making Sparse Neural IR Models More Effective" <https://huggingface.co/papers/2205.04733>를 참고하세요.

**요구 사항**

1. 입력 요구 사항은 선택한 손실에 따라 다릅니다.
2. 일반적으로 지식 증류 설정에서 교사 모델 및 관련 손실과 함께 사용합니다.

**예제**

```python
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

student_model = SparseEncoder("distilbert/distilbert-base-uncased")
teacher_model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
train_dataset = Dataset.from_dict(
    {
        "query": ["It's nice weather outside today.", "He drove to work."],
        "passage1": ["It's so sunny.", "He took the car to work."],
        "passage2": ["It's very sunny.", "She walked to the store."],
    }
)

def compute_labels(batch):
    emb_queries = teacher_model.encode(batch["query"])
    emb_passages1 = teacher_model.encode(batch["passage1"])
    emb_passages2 = teacher_model.encode(batch["passage2"])
    return {
        "label": teacher_model.similarity_pairwise(emb_queries, emb_passages1)
        - teacher_model.similarity_pairwise(emb_queries, emb_passages2)
    }

train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.SpladeLoss(
    student_model,
    loss=losses.SparseMarginMSELoss(student_model),
    document_regularizer_weight=3e-5,
    query_regularizer_weight=5e-5,
)

trainer = SparseEncoderTrainer(model=student_model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/splade.py#L16-L207)


## CachedSpladeLoss

### `CachedSpladeLoss` {#sentence_transformers.sparse_encoder.losses.CachedSpladeLoss}

```python
class sentence_transformers.sparse_encoder.losses.CachedSpladeLoss(
    model: SparseEncoder,
    loss: nn.Module,
    document_regularizer_weight: float,
    query_regularizer_weight: float | None = None,
    document_regularizer: nn.Module | None = None,
    query_regularizer: nn.Module | None = None,
    document_regularizer_threshold: int | None = None,
    query_regularizer_threshold: int | None = None,
    use_document_regularizer_only: bool = False,
    mini_batch_size: int = 32,
    mini_batch_num_tokens: int | None = None,
    show_progress_bar: bool = False,
)
```

기반 클래스: `CachedLossMixin`, `SpladeLoss`

임베딩에 대한 그래디언트를 캐시하는 손실들이 공유하는 GradCache 순전파입니다.

서브클래스는 `model`을 가진 `nn.Module`이어야 하고, `mini_batch_size`를 설정해야 하며, `calculate_loss()`를 구현해야 합니다. 그런 다음 자신의 `forward`에서 `forward_cached()`를 호출합니다.

GradCache 기법을 사용해 추가 GPU 메모리 사용 없이 유효 배치 크기를 훨씬 크게 할 수 있는, `SpladeLoss`의 캐시 버전입니다.

GradCache 미니 배치 임베딩을 SpladeLoss 수준에서 수행하므로, 기반 손실과 정규화기는 여전히 `compute_loss_from_embeddings()`를 통해 미리 계산된 임베딩을 받습니다. 따라서 기반 손실이나 정규화기를 변경할 필요가 없습니다.

GradCache 기법의 자세한 작동 방식은 다음과 같습니다.

> 1)  그래디언트와 계산 그래프 없이 빠른 임베딩 단계를 수행해 모든 임베딩을 미니 배치로 얻습니다.
> 2)  결합된 손실(기반 손실 + 정규화기)을 계산하고 임베딩까지 역전파한 뒤, 임베딩에 대한 그래디언트를 캐시합니다.
> 3)  그래디언트와 계산 그래프를 사용하는 두 번째 임베딩 단계를 수행하고, 캐시한 그래디언트를 역전파 체인에 연결합니다.

!!! note

    임베딩 패스(1단계와 3단계)만 미니 배치로 수행합니다. 감싼 기반 손실이 해당 계산을 담당하므로, 2단계에서는 전체 임베딩 배치에 대해 기반 손실을 한 번에 계산합니다. 미니 배치 처리는 메모리의 대부분을 차지하는 트랜스포머 활성화 값을 제한하므로 실제로는 여전히 유리한 절충입니다. 다만 기반 손실의 점수 행렬 자체는 청크로 나뉘지 않으므로 배치 크기가 매우 크면 메모리 상한이 될 수 있습니다.

**매개변수**

- **`model`**: SparseEncoder 모델입니다.
- **`loss`**: 사용할 주 손실 함수입니다. CSR 관련 손실과 flops 손실을 제외한 모든 SparseEncoder 손실을 사용할 수 있습니다. `compute_loss_from_embeddings` 메서드가 있어야 합니다.
- **`document_regularizer_weight`**: 문서 정규화 항의 가중치입니다. 이 항은 문서 임베딩의 희소성을 유도합니다. 일부 논문에서는 이 매개변수를 "lambda_d"(document) 또는 "lambda_c"(corpus)라고 합니다.
- **`query_regularizer_weight`**: 쿼리 정규화 항의 가중치입니다. 이 항은 쿼리 임베딩의 희소성을 유도합니다. None이면 쿼리 정규화를 적용하지 않습니다. 일부 논문에서는 이 매개변수를 "lambda_q"(query)라고 합니다.
- **`document_regularizer`**: 기본 FlopsLoss 대신 문서 정규화에 전용으로 사용할 선택적 정규화기입니다.
- **`query_regularizer`**: 기본 FlopsLoss 대신 쿼리 정규화에 전용으로 사용할 선택적 정규화기입니다.
- **`document_regularizer_threshold`**: FlopsLoss에서 고려할 문서 임베딩의 0이 아닌(활성) 요소 수에 대한 선택적 임계값입니다.
- **`query_regularizer_threshold`**: FlopsLoss에서 고려할 쿼리 임베딩의 0이 아닌(활성) 요소 수에 대한 선택적 임계값입니다.
- **`use_document_regularizer_only`**: True이면 모든 입력 임베딩을 문서로 취급하고 document_regularizer_weight로 함께 정규화합니다.
- **`mini_batch_size`**: 순전파의 미니 배치 크기로, 학습과 평가 중에 실제로 사용하는 메모리 양을 나타냅니다. 미니 배치 크기가 클수록 학습이 빠르지만 메모리를 더 많이 사용합니다. GPU 메모리가 허용하는 한 크게 설정하는 것이 좋습니다. 기본값은 32입니다.
- **`mini_batch_num_tokens`**: 설정하면 임베딩 미니 배치를 `mini_batch_size`개의 시퀀스 대신 (패딩을 제외한) 총 토큰 수를 기준으로 채우므로, 길이가 다양한 데이터에서 학습 속도가 빨라집니다. 입력 평탄화를 사용하는 플래시 어텐션처럼 패딩에 대한 연산을 피하는 모델에서 가장 효과적입니다. 자세한 내용은 추론 속도 높이기 문서를 참고하세요.
- **`show_progress_bar`**: True이면 학습 중에 미니 배치의 진행 표시줄을 표시합니다.

**참고 문헌**

- Scaling Deep Contrastive Learning Batch Size under Memory Limited Setup: <https://huggingface.co/papers/2101.06983>
- From Distillation to Hard Negative Sampling: Making Sparse Neural IR Models More Effective: <https://huggingface.co/papers/2205.04733>

**요구 사항**

1. 입력 요구 사항은 선택한 손실에 따라 다릅니다.
2. 더 뛰어난 성능을 얻으려면 `per_device_train_batch_size`는 크게, `mini_batch_size`는 작게 설정해 사용해야 합니다. 다만 학습 시간은 `SpladeLoss`보다 느립니다.

**예제**

```python
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

model = SparseEncoder("distilbert/distilbert-base-uncased")
train_dataset = Dataset.from_dict(
    {
        "anchor": ["It's nice weather outside today.", "He drove to work."],
        "positive": ["It's so sunny.", "He took the car to the office."],
    }
)
loss = losses.CachedSpladeLoss(
    model=model,
    loss=losses.SparseMultipleNegativesRankingLoss(model),
    document_regularizer_weight=3e-5,
    query_regularizer_weight=5e-5,
    mini_batch_size=32,
)

trainer = SparseEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/cached_splade.py#L35-L232)


## FlopsLoss

### `FlopsLoss` {#sentence_transformers.sparse_encoder.losses.FlopsLoss}

```python
class sentence_transformers.sparse_encoder.losses.FlopsLoss(
    model: SparseEncoder,
    threshold: float | None = None,
)
```

기반 클래스: `nn.Module`

FlopsLoss는 희소 인코더 모델의 희소성을 높이는 정규화 기법을 구현합니다. 평균 임베딩 벡터의 제곱 L2 노름을 계산하며, 임베딩에 0인 값이 더 많아지도록 유도해 추론 중에 필요한 부동소수점 연산(FLOPs) 수를 줄이는 데 도움이 됩니다. 임계값을 사용해 0이 아닌(활성) 요소가 너무 적은 임베딩을 무시할 수 있습니다.

이 손실은 독립적인 손실 함수로 사용하지 않고, `SpladeLoss` 같은 다른 손실 안에서 정규화 구성 요소로 사용합니다.

**매개변수**

- **`model`**: 정규화할 SparseEncoder 모델입니다.
- **`threshold`**: 임베딩의 0이 아닌(활성) 요소 수에 대한 선택적 임계값입니다. 지정하면 0이 아닌(활성) 요소가 이 수보다 많은 임베딩만 고려합니다. 지나치게 희소해 손실에 의미 있게 기여하지 못할 수 있는 임베딩을 무시하는 데 도움이 됩니다.

**참고 문헌**

- 자세한 내용은 일반 FLOPS 손실은 https://huggingface.co/papers/2004.05665 를, 임계값을 사용하는 FLOPS(l0 마스킹을 사용하는 FLOPS라고도 함)는 https://huggingface.co/papers/2504.14839 를 참고하세요.

**관계**

- `SpladeLoss` 안에서 쿼리 임베딩과 문서 임베딩을 모두 정규화하는 구성 요소로 사용합니다.

**예제**

- 이 손실은 일반적으로 다른 손실 구성 요소와 결합하는 `SpladeLoss` 클래스 안에서 사용합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/flops.py#L11-L67)


## CSRLoss


### `CSRLoss` {#sentence_transformers.sparse_encoder.losses.CSRLoss}

```python
class sentence_transformers.sparse_encoder.losses.CSRLoss(
    model: SparseEncoder,
    loss: nn.Module | None = None,
    beta: float = 0.1,
    gamma: float = 1.0,
)
```

기반 클래스: `nn.Module`

CSRLoss는 CSR(Contrastive Sparse Representation) 모델을 위한 결합 손실 함수를 구현합니다.

이 손실은 두 가지 구성 요소를 결합합니다.

1. 희소 표현이 원래 임베딩을 충실하게 재구성할 수 있도록 보장하는 재구성 손실 `CSRReconstructionLoss`
2. 의미적으로 비슷한 입력이 비슷한 표현을 갖도록 보장하는 주 손실(논문에서는 `SparseMultipleNegativesRankingLoss`)

총 손실은 두 손실의 선형 결합입니다.

**매개변수**

- **`model`**: SparseEncoder 모델입니다.
- **`loss`**: 사용할 주 손실 함수입니다. flops 손실과 CSRReconstruction 손실을 제외한 모든 SparseEncoder 손실을 사용할 수 있습니다. None이면 기본 손실인 SparseMultipleNegativesRankingLoss를 사용합니다.
- **`beta`**: 재구성 손실에서 L_aux 구성 요소의 가중치입니다. 기본값은 0.1입니다.
- **`gamma`**: 주 손실 구성 요소(기본값은 MNRL, 즉 InfoNCE)의 가중치입니다. 기본값은 1.0입니다.

**참고 문헌**

- 자세한 내용은 논문 "Beyond Matryoshka: Revisiting Sparse Coding for Adaptive Representation" <https://huggingface.co/papers/2503.01776>을 참고하세요.

**요구 사항**

1. 입력 요구 사항은 선택한 손실에 따라 다릅니다.
2. SparseEncoder 모델의 오토인코더 구성 요소를 사용합니다.

**관계**

- 재구성 구성 요소로 `CSRReconstructionLoss`를 사용합니다.

**예제**

```python
from datasets import Dataset
from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

model = SparseEncoder("sentence-transformers/all-MiniLM-L6-v2")
train_dataset = Dataset.from_dict(
    {
        "anchor": ["It's nice weather outside today.", "He drove to work."],
        "positive": ["It's so sunny.", "He took the car to the office."],
        "negative": ["It's quite rainy, sadly.", "She walked to the store."],
    }
)
loss = losses.CSRLoss(model, beta=0.1, gamma=1.0)

trainer = SparseEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/csr.py#L139-L238)


## CSRReconstructionLoss


### `CSRReconstructionLoss` {#sentence_transformers.sparse_encoder.losses.CSRReconstructionLoss}

```python
class sentence_transformers.sparse_encoder.losses.CSRReconstructionLoss(
    model: SparseEncoder,
    beta: float = 1.0,
)
```

기반 클래스: `nn.Module`

CSRReconstructionLoss는 CSR(Contrastive Sparse Representation) 모델의 재구성 손실 구성 요소를 구현합니다.

이 손실은 다음 세 가지 구성 요소를 통해 희소 인코딩이 원래 모델 임베딩을 정확하게 재구성할 수 있도록 보장합니다.

1. 원래 임베딩과 상위 k개 희소 구성 요소를 사용한 재구성 사이의 오차를 측정하는 1차 재구성 손실(L_k)
2. 상위 4k개 희소 구성 요소를 사용한 오차를 측정하는 2차 재구성 손실(L_4k)
3. 잔차 정보를 학습하는 데 도움이 되는 보조 손실(L_aux)

**매개변수**

- **`model`**: 오토인코더 구성 요소가 있는 SparseEncoder 모델입니다.
- **`beta`**: 보조 손실 구성 요소(L_aux)의 가중치입니다.

**참고 문헌**

- 자세한 내용은 논문 "Beyond Matryoshka: Revisiting Sparse Coding for Adaptive Representation" <https://huggingface.co/papers/2503.01776>을 참고하세요.

**요구 사항**

1. 모델이 필요한 재구성 구성 요소를 출력하도록 설정되어 있어야 합니다.
2. 조합형 희소 오토인코딩을 구현하는 SparseEncoder 모델과 함께 사용합니다.

**관계**

- `CSRLoss` 안에서 대조 손실과 결합하는 구성 요소로 사용합니다.

**예제**

- 이 손실은 단독으로 사용하지 않고 `CSRLoss` 클래스 안에서 사용합니다. 자세한 내용은 해당 손실을 참고하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/csr.py#L35-L136)


## SparseMultipleNegativesRankingLoss

### `SparseMultipleNegativesRankingLoss` {#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss}

```python
class sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss(
    model: SparseEncoder,
    scale: float = 1.0,
    similarity_fct=util.dot_score,
    gather_across_devices: bool = False,
    directions: tuple[Literal['query_to_doc', 'query_to_query', 'doc_to_query', 'doc_to_doc'], ...] = ('query_to_doc',),
    partition_mode: Literal['joint', 'per_direction'] = 'joint',
    hardness_mode: Literal['in_batch_negatives', 'hard_negatives', 'all_negatives'] | None = None,
    hardness_strength: float = 0.0,
)
```

기반 클래스: `MultipleNegativesRankingLoss`

(anchor, positive) 쌍, (anchor, positive, negative) 트리플렛 또는 (anchor, positive, negative_1, ..., negative_n) n-튜플의 데이터세트가 주어지면, 이 손실은 모델이 앵커 샘플과 포지티브 샘플에는 비슷한 임베딩을, 네거티브 샘플에는 다른 임베딩을 생성하도록 유도하는 대조 학습 목적 함수를 구현합니다.

쉽게 말해 이 손실은 다음과 같이 작동합니다.

1. 배치의 각 앵커(보통 쿼리)에 대해, 짝지어진 포지티브(보통 문서)와의 유사도가 배치 안의 다른 모든 문서(선택적 어려운 네거티브 포함)와의 유사도보다 높기를 원합니다. 이는 표준 순방향 MultipleNegativesRankingLoss / InfoNCE 항이며, "query_to_doc"으로 표기합니다.
2. 선택적으로 그 반대도 요구할 수 있습니다. 즉 각 문서에 대해, 짝지어진 쿼리의 유사도가 배치 안의 다른 모든 쿼리보다 높아야 합니다. 이는 대칭적인 역방향 항이며, "doc_to_query"로 표기합니다.
3. 선택적으로 각 쿼리에 대해, 배치 안의 다른 모든 쿼리와의 유사도가 짝지어진 문서와의 유사도보다 낮도록 추가로 요구할 수 있습니다. 이것이 "query_to_query" 항입니다.
4. 선택적으로 각 문서에 대해, 배치 안의 다른 모든 문서와의 유사도가 짝지어진 쿼리와의 유사도보다 낮도록 요구할 수도 있습니다. 어려운 네거티브의 경우 같은 쿼리에 속하는 문서(즉 입력에서 처음 두 열 이후의 열)는 제외합니다. 이것이 "doc_to_doc" 항입니다.

이 모두는 상호작용 방향의 선택과 점수를 정규화하는 방식을 달리해 구현하지만, 올바른 쌍(query, positive)의 유사도가 배치 내 모든 대안보다 높아야 한다는 핵심 아이디어는 같습니다.

이 모두는 서로 다른 `directions`와 `partition_mode` 값을 선택해 동일한 기본 공식으로 표현합니다. 입력의 선택적 네거티브는 해당 쿼리의 추가 어려운 네거티브 문서로 취급합니다.

여러 모드와 그 의미에 대한 자세한 내용은 `MultipleNegativesRankingLoss`를 참고하세요. 기본 설정은 InfoNCE 손실, SimCSE 손실, 배치 내 네거티브를 사용하는 교차 엔트로피 손실, 또는 간단히 배치 내 네거티브 손실이라고도 합니다.

**매개변수**

- **`model`**: SparseEncoder 모델입니다.
- **`scale`**: 유사도 함수의 출력에 이 스케일 값을 곱합니다. 일부 문헌에서는 이 스케일링 매개변수를 스케일의 역수인 온도로 표현합니다. 즉 scale = 1 / temperature이므로 scale=20.0은 temperature=0.05와 동등합니다. 내적 유사도에는 스케일 1.0을, 코사인 유사도에는 20.0에서 50.0 정도의 값을 자주 사용합니다.
- **`similarity_fct`**: 임베딩 간의 유사도 함수입니다. 기본적으로 내적을 사용합니다. 코사인 유사도로 설정할 수도 있습니다(이 경우 scale을 예를 들어 20.0으로 설정합니다).
- **`gather_across_devices`**: True이면 손실을 계산하기 전에 모든 장치의 임베딩을 모읍니다. 배치 크기를 더 크게 할 수 있으므로 여러 GPU로 학습할 때 권장하지만, 통신 오버헤드 때문에 학습이 느려질 수 있고 메모리 부족 오류가 발생할 가능성이 있습니다.
- **`directions`**: 손실에 포함할 유사도 상호작용 항입니다. 옵션은 다음과 같습니다.

    - "query_to_doc": 쿼리 -> 모든 문서(짝지어진 포지티브를 다루므로 항상 포함됩니다).
    - "query_to_query": 쿼리 -> 배치 안의 다른 모든 쿼리.
    - "doc_to_query": 문서 -> 모든 쿼리(대칭 항).
    - "doc_to_doc": 문서 -> 같은 쿼리에 속하는 문서를 제외한 배치 안의 다른 모든 문서.

      기본값 ("query_to_doc",)은 표준 MultipleNegativesRankingLoss / InfoNCE 동작과 일치합니다.

- **`partition_mode`**: 점수를 정규화하는 방식(소프트맥스 분모)입니다. - "joint": 선택한 모든 방향에 대해 하나의 결합 소프트맥스를 사용합니다. - "per_direction": 방향마다 소프트맥스를 하나씩 사용합니다. 방향마다 손실을 계산한 뒤 평균을 냅니다.
- **`hardness_mode`**: 난도 가중치를 적용하는 전략입니다. `None`(기본값)이면 비활성화합니다. 옵션은 `"in_batch_negatives"`, `"hard_negatives"`, `"all_negatives"`이며, 각각 배치 내 네거티브, 명시적 어려운 네거티브, 모든 네거티브의 로짓에 `hardness_strength * stop_grad(similarity)`를 더합니다. 여기서 `similarity`는 스케일을 적용하지 않은 `similarity_fct`의 출력(기본값은 내적)입니다. 자세한 내용은 `MultipleNegativesRankingLoss`를 참고하세요.
- **`hardness_strength`**: 난도 가중치의 강도로, 음수가 아니어야 합니다. `hardness_mode`가 `None`이면 무시합니다.

**요구 사항**

1. SpladeLoss나 CSRLoss 안에서 손실 함수로 사용해야 합니다.
2. (anchor, positive) 쌍 또는 (anchor, positive, negative) 트리플렛

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive) 쌍 | 없음 |
| (anchor, positive, negative) 트리플렛 | 없음 |
| (anchor, positive, negative_1, ..., negative_n) | 없음 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.

**관계**

- `SparseCachedMultipleNegativesRankingLoss`는 이 손실과 동등하지만, 캐싱을 사용해 추가 메모리 사용 없이 배치 크기를 훨씬 크게 할 수 있습니다(따라서 성능도 더 좋습니다). 다만 조금 더 느립니다.
- `SparseGISTEmbedLoss`는 이 손실과 동등하지만, 가이드 모델을 사용해 배치 내 네거티브 샘플 선택을 안내합니다. `SparseGISTEmbedLoss`는 약간의 학습 오버헤드를 대가로 더 강한 학습 신호를 제공합니다.

**예제**

```python
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

model = SparseEncoder("distilbert/distilbert-base-uncased")
train_dataset = Dataset.from_dict(
    {
        "anchor": ["It's nice weather outside today.", "He drove to work."],
        "positive": ["It's so sunny.", "He took the car to the office."],
    }
)
loss = losses.SpladeLoss(
    model=model, loss=losses.SparseMultipleNegativesRankingLoss(model), document_regularizer_weight=3e-5, query_regularizer_weight=5e-5
)

trainer = SparseEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/sparse_multiple_negatives_ranking.py#L13-L151)


## SparseMarginMSELoss

### `SparseMarginMSELoss` {#sentence_transformers.sparse_encoder.losses.SparseMarginMSELoss}

```python
class sentence_transformers.sparse_encoder.losses.SparseMarginMSELoss(
    model: SparseEncoder,
    similarity_fct=util.pairwise_dot_score,
)
```

기반 클래스: `MarginMSELoss`

예측 마진 `sim(Query, Pos) - sim(Query, Neg)`와 정답 마진 `gold_sim(Query, Pos) - gold_sim(Query, Neg)` 사이의 MSE 손실을 계산합니다. 기본적으로 sim()은 내적입니다. gold_sim은 보통 교사 모델의 유사도 점수입니다.

[`SparseMultipleNegativesRankingLoss`](#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)와 달리 두 문서가 반드시 포지티브와 네거티브일 필요는 없으며, 주어진 쿼리에 대해 둘 다 관련이 있거나 둘 다 관련이 없어도 됩니다. 이는 SparseMultipleNegativesRankingLoss에 비해 SparseMarginMSELoss의 장점이 될 수 있지만, SparseMarginMSELoss는 학습이 훨씬 느리다는 점에 유의하세요. SparseMultipleNegativesRankingLoss에서는 배치 크기가 64일 때 쿼리 하나를 문서 128개와 비교합니다. SparseMarginMSELoss에서는 쿼리 하나를 문서 두 개와만 비교합니다. SparseMarginMSELoss에 여러 네거티브를 사용할 수도 있지만, 그러면 학습이 더욱 느려집니다.

**매개변수**

- **`model`**: SparseEncoder입니다.
- **`similarity_fct`**: 사용할 유사도 함수입니다.

**참고 문헌**

- 자세한 내용은 https://huggingface.co/papers/2010.02666 을 참고하세요.

**요구 사항**

1. SpladeLoss나 CSRLoss 안에서 손실 함수로 사용해야 합니다.
2. (query, document_one, document_two) 트리플렛 또는 (query, positive, negative_1, ..., negative_n)
3. 일반적으로 지식 증류 구성에서 파인튜닝된 교사 M과 함께 사용합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (query, document_one, document_two) 트리플렛 | M(query, document_one) - M(query, document_two) |
| (query, document_one, document_two) 트리플렛 | [M(query, document_one), M(query, document_two)] |
| (query, positive, negative_1, ..., negative_n) | [M(query, positive) - M(query, negative_i) for i in 1..n] |
| (query, positive, negative_1, ..., negative_n) | [M(query, positive), M(query, negative_1), ..., M(query, negative_n)] |

**관계**

- `SparseMSELoss`는 이 손실과 비슷하지만, 네거티브 쌍을 통한 마진을 사용하지 않습니다.

**예제**

정답 레이블을 사용하는 경우, 예를 들어 입력에 대한 확정된 점수가 있는 경우입니다. 모델이 "품질"이 비슷한 입력을 서로 가깝게 임베딩하기를 원한다고 가정해 보겠습니다. "text1"의 품질이 5점 만점에 5점, "text2"의 품질이 5점 만점에 1점, "text3"의 품질이 5점 만점에 3점이라면, 쌍의 유사도를 품질 점수의 차이로 정의할 수 있습니다. 따라서 "text1"과 "text2" 사이의 유사도는 4이고, "text1"과 "text3" 사이의 유사도는 2입니다. 이를 "교사 모델"로 사용하면 레이블은 similarity("text1", "text2") - similarity("text1", "text3") = 4 - 2 = 2가 됩니다.

양수 값은 첫 번째 문서가 두 번째 문서보다 쿼리와 더 비슷함을 나타내고, 음수 값은 그 반대를 나타냅니다.

```python
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
train_dataset = Dataset.from_dict(
    {
        "text1": ["It's nice weather outside today.", "He drove to work."],
        "text2": ["It's so sunny.", "He took the car to work."],
        "text3": ["It's very sunny.", "She walked to the store."],
        "label": [0.1, 0.8],
    }
)

loss = losses.SpladeLoss(
    model, losses.SparseMarginMSELoss(model), document_regularizer_weight=3e-5, query_regularizer_weight=5e-5
)

trainer = SparseEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

교사 모델을 사용해 유사도 점수를 계산할 수도 있습니다. 이 경우 교사 모델로 유사도 점수를 계산해 실버 레이블로 사용할 수 있습니다. 이는 지식 증류에서 자주 사용합니다.

```python
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

student_model = SparseEncoder("distilbert/distilbert-base-uncased")
teacher_model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
train_dataset = Dataset.from_dict(
    {
        "query": ["It's nice weather outside today.", "He drove to work."],
        "passage1": ["It's so sunny.", "He took the car to work."],
        "passage2": ["It's very sunny.", "She walked to the store."],
    }
)


def compute_labels(batch):
    emb_queries = teacher_model.encode(batch["query"])
    emb_passages1 = teacher_model.encode(batch["passage1"])
    emb_passages2 = teacher_model.encode(batch["passage2"])
    return {
        "label": teacher_model.similarity_pairwise(emb_queries, emb_passages1)
        - teacher_model.similarity_pairwise(emb_queries, emb_passages2)
    }


train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.SpladeLoss(
    student_model, losses.SparseMarginMSELoss(student_model), document_regularizer_weight=3e-5, query_regularizer_weight=5e-5
)

trainer = SparseEncoderTrainer(model=student_model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

지식 증류 중에 여러 네거티브를 사용할 수도 있습니다.

```python
import torch
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

student_model = SparseEncoder("distilbert/distilbert-base-uncased")
teacher_model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
train_dataset = Dataset.from_dict(
    {
        "query": ["It's nice weather outside today.", "He drove to work."],
        "passage1": ["It's so sunny.", "He took the car to work."],
        "passage2": ["It's very cold.", "She walked to the store."],
        "passage3": ["Its rainy", "She took the bus"],
    }
)


def compute_labels(batch):
    emb_queries = teacher_model.encode(batch["query"])
    emb_passages1 = teacher_model.encode(batch["passage1"])
    emb_passages2 = teacher_model.encode(batch["passage2"])
    emb_passages3 = teacher_model.encode(batch["passage3"])
    return {
        "label": torch.stack(
            [
                teacher_model.similarity_pairwise(emb_queries, emb_passages1)
                - teacher_model.similarity_pairwise(emb_queries, emb_passages2),
                teacher_model.similarity_pairwise(emb_queries, emb_passages1)
                - teacher_model.similarity_pairwise(emb_queries, emb_passages3),
            ],
            dim=1,
        )
    }


train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.SpladeLoss(
    student_model, loss=losses.SparseMarginMSELoss(student_model), document_regularizer_weight=3e-5, query_regularizer_weight=5e-5
)

trainer = SparseEncoderTrainer(model=student_model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/sparse_margin_mse.py#L12-L177)


## SparseDistillKLDivLoss

### `SparseDistillKLDivLoss` {#sentence_transformers.sparse_encoder.losses.SparseDistillKLDivLoss}

```python
class sentence_transformers.sparse_encoder.losses.SparseDistillKLDivLoss(
    model: SparseEncoder,
    similarity_fct=pairwise_dot_score,
    temperature: float = 2.0,
    student_temperature: float | None = None,
    teacher_temperature: float | None = None,
)
```

기반 클래스: `DistillKLDivLoss`

학생 모델과 교사 모델의 유사도 점수에서 도출한 확률 분포 사이의 KL 발산 손실을 계산합니다. 기본적으로 유사도는 내적으로 계산합니다. 이 손실은 더 작은 학생 모델이 더 강력한 교사 모델로부터 학습하는 지식 증류를 위해 설계되었습니다.

이 손실은 교사 유사도 점수로 소프트맥스 확률을, 학생 모델로 로그 소프트맥스 확률을 계산한 다음, 이 분포들 사이의 KL 발산을 계산합니다.

**매개변수**

- **`model`**: SparseEncoder 모델(학생 모델)입니다.
- **`similarity_fct`**: 학생 모델에 사용할 유사도 함수입니다.
- **`temperature`**: 확률 분포를 부드럽게 만드는 온도 매개변수입니다(온도가 높을수록 분포가 부드러워집니다). 다른 손실과 결합할 때는 온도 1.0도 사용할 수 있지만, 더 높은 온도(예: 2.0 또는 4.0)를 사용하면 학생 모델의 활성 차원이 0개가 되는 것을 방지하는 데 도움이 될 수 있습니다. 기본값은 2.0입니다.
- **`student_temperature`**: 학생 쪽에서 `temperature`를 재정의합니다. 온도 제곱 스케일링이 성립하는 영역은 [`DistillKLDivLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.DistillKLDivLoss)를 참고하세요. 기본값은 None입니다.
- **`teacher_temperature`**: 교사 쪽에서 `temperature`를 재정의합니다. 교사 점수의 퍼진 정도에 맞추세요. 그보다 훨씬 낮은 온도로 나누면 목표가 원-핫으로 붕괴해 증류하려는 순위 정보가 사라집니다. 기본값은 None입니다.

**참고 문헌**

- 자세한 내용은 https://huggingface.co/papers/2010.11386 을 참고하세요.

**요구 사항**

1. SpladeLoss나 CSRLoss 안에서 손실 함수로 사용해야 합니다.
2. (query, positive, negative_1, ..., negative_n) 예제
3. 쿼리-포지티브 쌍과 쿼리-네거티브 쌍에 대한 교사 모델의 점수를 담은 레이블

**입력**

| 입력 | 레이블 |
|---|---|
| (query, positive, negative) | [Teacher(query, positive), Teacher(query, negative)] |
| (query, positive, negative_1, ..., negative_n) | [Teacher(query, positive), Teacher(query, negative_i)...] |

**관계**

- [`SparseMarginMSELoss`](#sentence_transformers.sparse_encoder.losses.SparseMarginMSELoss)와 비슷하지만 MSE 대신 KL 발산을 사용합니다.
- 순위를 보존하는 것이 중요한 증류 작업에 더 적합합니다.

**예제**

교사 모델을 사용해 증류용 유사도 점수를 계산하는 예는 다음과 같습니다.

```python
import torch
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

student_model = SparseEncoder("distilbert/distilbert-base-uncased")
teacher_model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
train_dataset = Dataset.from_dict(
    {
        "query": ["It's nice weather outside today.", "He drove to work."],
        "positive": ["It's so sunny.", "He took the car to work."],
        "negative": ["It's very cold.", "She walked to the store."],
    }
)


def compute_labels(batch):
    emb_queries = teacher_model.encode(batch["query"])
    emb_positives = teacher_model.encode(batch["positive"])
    emb_negatives = teacher_model.encode(batch["negative"])

    pos_scores = teacher_model.similarity_pairwise(emb_queries, emb_positives)
    neg_scores = teacher_model.similarity_pairwise(emb_queries, emb_negatives)

    # Stack the scores for positive and negative pairs
    return {"label": torch.stack([pos_scores, neg_scores], dim=1)}


train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.SpladeLoss(
    student_model, loss=losses.SparseDistillKLDivLoss(student_model), document_regularizer_weight=3e-5, query_regularizer_weight=5e-5
)

trainer = SparseEncoderTrainer(model=student_model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

여러 네거티브를 사용하는 예는 다음과 같습니다.

```python
import torch
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

student_model = SparseEncoder("distilbert/distilbert-base-uncased")
teacher_model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
train_dataset = Dataset.from_dict(
    {
        "query": ["It's nice weather outside today.", "He drove to work."],
        "positive": ["It's so sunny.", "He took the car to work."],
        "negative1": ["It's very cold.", "She walked to the store."],
        "negative2": ["Its rainy", "She took the bus"],
    }
)


def compute_labels(batch):
    emb_queries = teacher_model.encode(batch["query"])
    emb_positives = teacher_model.encode(batch["positive"])
    emb_negatives1 = teacher_model.encode(batch["negative1"])
    emb_negatives2 = teacher_model.encode(batch["negative2"])

    pos_scores = teacher_model.similarity_pairwise(emb_queries, emb_positives)
    neg_scores1 = teacher_model.similarity_pairwise(emb_queries, emb_negatives1)
    neg_scores2 = teacher_model.similarity_pairwise(emb_queries, emb_negatives2)

    # Stack the scores for positive and multiple negative pairs
    return {"label": torch.stack([pos_scores, neg_scores1, neg_scores2], dim=1)}


train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.SpladeLoss(
    student_model, loss=losses.SparseDistillKLDivLoss(student_model), document_regularizer_weight=3e-5, query_regularizer_weight=5e-5
)

trainer = SparseEncoderTrainer(model=student_model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/sparse_distill_kl_div.py#L12-L158)


## SparseTripletLoss

### `SparseTripletLoss` {#sentence_transformers.sparse_encoder.losses.SparseTripletLoss}

```python
class sentence_transformers.sparse_encoder.losses.SparseTripletLoss(
    model: SparseEncoder,
    distance_metric=TripletDistanceMetric.EUCLIDEAN,
    triplet_margin: float = 5,
)
```

기반 클래스: `TripletLoss`

이 클래스는 트리플렛 손실을 구현합니다. (anchor, positive, negative) 트리플렛이 주어지면, 이 손실은 앵커와 포지티브 사이의 거리를 최소화하고 앵커와 네거티브 사이의 거리를 최대화합니다. 다음 손실 함수를 계산합니다.

`loss = max(||anchor - positive|| - ||anchor - negative|| + margin, 0)`.

마진은 중요한 하이퍼파라미터이며 그에 맞게 조정해야 합니다.

**매개변수**

- **`model`**: SparseEncoder입니다.
- **`distance_metric`**: 두 임베딩 사이의 거리를 계산하는 함수입니다. TripletDistanceMetric 클래스에 사용할 수 있는 일반적인 거리 지표가 들어 있습니다.
- **`triplet_margin`**: 네거티브는 포지티브보다 앵커에서 최소한 이만큼 더 멀리 떨어져 있어야 합니다.

**참고 문헌**

- 자세한 내용은 https://en.wikipedia.org/wiki/Triplet_loss 를 참고하세요.

**요구 사항**

1. SpladeLoss나 CSRLoss 안에서 손실 함수로 사용해야 합니다.
2. (anchor, positive, negative) 트리플렛

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive, negative) 트리플렛 | 없음 |

**예제**

```python
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

model = SparseEncoder("distilbert/distilbert-base-uncased")
train_dataset = Dataset.from_dict(
    {
        "anchor": ["It's nice weather outside today.", "He drove to work."],
        "positive": ["It's so sunny.", "He took the car to the office."],
        "negative": ["It's quite rainy, sadly.", "She walked to the store."],
    }
)
loss = losses.SpladeLoss(
    model=model, loss=losses.SparseTripletLoss(model), document_regularizer_weight=3e-5, query_regularizer_weight=5e-5
)

trainer = SparseEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/sparse_triplet.py#L11-L71)


## SparseCosineSimilarityLoss

### `SparseCosineSimilarityLoss` {#sentence_transformers.sparse_encoder.losses.SparseCosineSimilarityLoss}

```python
class sentence_transformers.sparse_encoder.losses.SparseCosineSimilarityLoss(
    model: SparseEncoder,
    loss_fct: nn.Module = nn.MSELoss(),
    cos_score_transformation: nn.Module = nn.Identity(),
)
```

기반 클래스: `CosineSimilarityLoss`

SparseCosineSimilarityLoss는 입력이 입력 쌍(예: 텍스트)과 float 레이블로 구성되어 있을 것으로 기대합니다. 벡터 `u = model(input_A)`와 `v = model(input_B)`를 계산하고 둘 사이의 코사인 유사도를 측정합니다. 기본적으로 다음 손실을 최소화합니다. `||input_label - cos_score_transformation(cosine_sim(u,v))||_2`.

**매개변수**

- **`model`**: SparseEncoder 모델입니다.
- **`loss_fct`**: `cosine_similarity(u, v)`를 input_label과 비교하는 데 사용할 pytorch 손실 함수입니다. 기본적으로 MSE를 사용합니다. ``||input_label - cosine_sim(u, v)||_2``
- **`cos_score_transformation`**: cosine_similarity 위에 cos_score_transformation 함수를 적용합니다. 기본적으로 항등 함수를 사용합니다(즉 변화가 없습니다).

**요구 사항**

- SpladeLoss나 CSRLoss 안에서 손실 함수로 사용해야 합니다.
- `[0, 1]` 범위의 유사도 점수가 대응하는 입력 쌍

**입력**

| 입력 | 레이블 |
|---|---|
| (input_A, input_B) 쌍 | float 유사도 점수 |

**관계**

- `SparseAnglELoss`는 지표로 `pairwise_cos_sim` 대신 `pairwise_angle_sim`을 사용하는 `SparseCoSENTLoss`입니다.

**예제**

```python
from datasets import Dataset
from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

model = SparseEncoder("distilbert/distilbert-base-uncased")
train_dataset = Dataset.from_dict(
    {
        "sentence1": ["It's nice weather outside today.", "He drove to work."],
        "sentence2": ["It's so sunny.", "She walked to the store."],
        "score": [1.0, 0.3],
    }
)
loss = losses.SpladeLoss(
    model=model,
    loss=losses.SparseCosineSimilarityLoss(model),
    document_regularizer_weight=5e-5,
    use_document_regularizer_only=True,
)

trainer = SparseEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/sparse_cosine_similarity.py#L12-L77)


## SparseCoSENTLoss

### `SparseCoSENTLoss` {#sentence_transformers.sparse_encoder.losses.SparseCoSENTLoss}

```python
class sentence_transformers.sparse_encoder.losses.SparseCoSENTLoss(
    model: SparseEncoder,
    scale: float = 20.0,
    similarity_fct=util.pairwise_cos_sim,
)
```

기반 클래스: `CoSENTLoss`

이 클래스는 CoSENT(Cosine Sentence)를 구현합니다. 각 입력이 입력 쌍(예: 텍스트)과, 쌍 사이의 예상 유사도 점수를 나타내는 float 값 레이블로 구성되어 있을 것으로 기대합니다.

다음 손실 함수를 계산합니다.

`loss = log(1 + sum(exp(scale * (s(k,l) - s(i,j)))))`이며, 여기서 `s`는 `similarity_fct`가 반환하는 점수입니다. 합은 `(i,j)`의 유사도 레이블이 `(k,l)`의 유사도 레이블보다 큰, 배치 안의 모든 입력 쌍의 쌍에 대해 계산합니다.

**매개변수**

- **`model`**: SparseEncoder입니다.
- **`similarity_fct`**: 임베딩 간의 쌍별(PAIRWISE) 유사도를 계산하는 함수입니다. 기본값은 `util.pairwise_cos_sim`입니다.
- **`scale`**: 유사도 함수의 출력에 이 스케일 값을 곱합니다. 온도의 역수를 나타냅니다.

**참고 문헌**

- 자세한 내용은 https://kexue.fm/archives/8847 을 참고하세요.

**요구 사항**

- SpladeLoss나 CSRLoss 안에서 손실 함수로 사용해야 합니다.
- 유사도 함수의 범위에 있는 유사도 점수가 대응하는 입력 쌍. 기본값은 [-1,1]입니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (input_A, input_B) 쌍 | float 유사도 점수 |

**관계**

- `SparseAnglELoss`는 지표로 `pairwise_cos_sim` 대신 `pairwise_angle_sim`을 사용하는 SparseCoSENTLoss입니다.

**예제**

```python
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

model = SparseEncoder("distilbert/distilbert-base-uncased")
train_dataset = Dataset.from_dict(
    {
        "sentence1": ["It's nice weather outside today.", "He drove to work."],
        "sentence2": ["It's so sunny.", "She walked to the store."],
        "score": [1.0, 0.3],
    }
)
loss = losses.SpladeLoss(
    model=model, loss=losses.SparseCoSENTLoss(model), document_regularizer_weight=5e-5, use_document_regularizer_only=True
)

trainer = SparseEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/sparse_cosent.py#L12-L76)


## SparseAnglELoss

### `SparseAnglELoss` {#sentence_transformers.sparse_encoder.losses.SparseAnglELoss}

```python
class sentence_transformers.sparse_encoder.losses.SparseAnglELoss(
    model: SparseEncoder,
    scale: float = 20.0,
)
```

기반 클래스: `SparseCoSENTLoss`

이 클래스는 AnglE(Angle Optimized)를 구현합니다. `SparseCoSENTLoss`를 변형한 것으로, 다음 문제를 해결하도록 설계되었습니다. 코사인 함수의 그래디언트는 파형의 꼭대기나 바닥에 가까워질수록 0에 가까워집니다. 이는 최적화 과정을 방해할 수 있으므로, AnglE는 이 영향을 줄이기 위해 복소 공간에서의 각도 차이를 최적화할 것을 제안합니다.

각 입력이 입력 쌍(예: 텍스트)과, 쌍 사이의 예상 유사도 점수를 나타내는 float 값 레이블로 구성되어 있을 것으로 기대합니다.

다음 손실 함수를 계산합니다.

`loss = log(1 + sum(exp(scale * (s(k,l) - s(i,j)))))`이며, 여기서 `s`는 `pairwise_angle_sim`이 반환하는 점수입니다. 합은 `(i,j)`의 유사도 레이블이 `(k,l)`의 유사도 레이블보다 큰, 배치 안의 모든 입력 쌍의 쌍에 대해 계산합니다. 이는 유사도 함수만 다를 뿐 `SparseCoSENTLoss`와 같은 목적 함수입니다.

!!! note

    이 구현은 저자의 [참조 코드](https://github.com/SeanLee97/AnglE/blob/5155458cfa6f7fbc7a8a19a66960cd86eadfd534/angle_emb/loss.py)를 따릅니다. 게재된 논문의 식 3은 뺄셈 순서를 반대로 하여 각도 목적 함수를 표기합니다. `pairwise_angle_sim`이 반환하는 점수는 일반적인 기하학적 각도가 아닙니다. [#3368의 논의](https://github.com/huggingface/sentence-transformers/issues/3368)를 참고하세요.

**매개변수**

- **`model`**: SparseEncoder입니다.
- **`scale`**: 유사도 함수의 출력에 이 스케일 값을 곱합니다. 온도의 역수를 나타냅니다.

**참고 문헌**

- 자세한 내용은 https://huggingface.co/papers/2309.12871 을 참고하세요.

**요구 사항**

- SpladeLoss나 CSRLoss 안에서 손실 함수로 사용해야 합니다.
- 유사도 함수의 범위에 있는 유사도 점수가 대응하는 입력 쌍. 기본값은 [-1,1]입니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (input_A, input_B) 쌍 | float 유사도 점수 |

**관계**

- `SparseCoSENTLoss`는 지표로 `pairwise_angle_sim` 대신 `pairwise_cos_sim`을 사용하는 AnglELoss입니다.

**예제**

```python
from datasets import Dataset

from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

model = SparseEncoder("distilbert/distilbert-base-uncased")
train_dataset = Dataset.from_dict(
    {
        "sentence1": ["It's nice weather outside today.", "He drove to work."],
        "sentence2": ["It's so sunny.", "She walked to the store."],
        "score": [1.0, 0.3],
    }
)
loss = losses.SpladeLoss(
    model=model, loss=losses.SparseAnglELoss(model), document_regularizer_weight=5e-5, use_document_regularizer_only=True
)

trainer = SparseEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/sparse_angle.py#L12-L86)


## SparseMSELoss

### `SparseMSELoss` {#sentence_transformers.sparse_encoder.losses.SparseMSELoss}

```python
class sentence_transformers.sparse_encoder.losses.SparseMSELoss(model: SparseEncoder)
```

기반 클래스: `MSELoss`

계산한 임베딩과 목표 임베딩 사이의 MSE 손실을 계산합니다. 이 손실은 저희 논문 Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation에서 설명한 것처럼 임베딩을 새로운 언어로 확장할 때 사용합니다.

**매개변수**

- **`model`**: SparseEncoder입니다.

**요구 사항**

1. 일반적으로 지식 증류 설정에서 파인튜닝된 교사 M을 사용합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| 입력 | 모델 임베딩 |
| input_1, input_2, ..., input_N | 모델 임베딩 |

**관계**

- `SparseMarginMSELoss`는 이 손실과 동등하지만, 네거티브 쌍을 통한 마진을 사용합니다.

**예제**

```python
from datasets import Dataset
from sentence_transformers.sparse_encoder import SparseEncoder, SparseEncoderTrainer, losses

student_model = SparseEncoder("prithivida/Splade_PP_en_v1")
teacher_model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
train_dataset = Dataset.from_dict(
    {
        "english": ["The first sentence", "The second sentence", "The third sentence", "The fourth sentence"],
        "french": ["La première phrase", "La deuxième phrase", "La troisième phrase", "La quatrième phrase"],
    }
)


def compute_labels(batch):
    return {"label": teacher_model.encode(batch["english"], convert_to_sparse_tensor=False)}


train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.SparseMSELoss(student_model)

trainer = SparseEncoderTrainer(model=student_model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/losses/sparse_mse.py#L7-L59)
