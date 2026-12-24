<!-- 원문: https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 손실

`sentence_transformers.multi_vector_encoder.losses`는 `MultiVectorEncoder` 모델을 학습하기 위한 손실 함수를 정의합니다. 데이터세트 형식에 따라 어떤 손실을 선택할지는 [학습 개요](../../multi_vector_encoder/training_overview.md)를 참고하세요.

## MultiVectorDistillKLDivLoss

### `MultiVectorDistillKLDivLoss` {#sentence_transformers.multi_vector_encoder.losses.MultiVectorDistillKLDivLoss}

```python
class sentence_transformers.multi_vector_encoder.losses.MultiVectorDistillKLDivLoss(
    model: MultiVectorEncoder,
    *,
    similarity_fct: Callable | None = None,
    temperature: float = 1.0,
    student_temperature: float | None = None,
    teacher_temperature: float | None = None,
    mini_batch_size: int | None = None,
)
```

기반 클래스: `nn.Module`

[`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델용 KL 발산 증류 손실입니다.

데이터세트는 쿼리마다 `N`개의 후보 문서(포지티브 하나와 하나 이상의 네거티브)와 교사 점수 `(N,)`을 제공합니다. 이 손실은 같은 문서에 대한 모델의 유사도 점수를 계산하고, 소프트맥스를 적용한 교사 분포와 학생 분포 사이의 KL 발산을 최소화합니다.

**매개변수**

- **`model`**: [`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)입니다.
- **`similarity_fct`**: 쿼리 `(Q, q_tokens, dim)`과 쌓은 문서 `(Q, N, d_tokens, dim)`이 주어지면 `(Q, N)` 점수를 반환하는 콜러블입니다. 기본값은 `None`이며, 이때는 후보 열마다 `model.similarity_pairwise`를 사용합니다. XTR 방식의 점수 계산을 사용하려면 [`XTRKDScores`](scoring.md#sentence_transformers.multi_vector_encoder.scoring.XTRKDScores)를 전달하세요.
- **`temperature`**: 한쪽에 대해 따로 재정의하지 않는 한, 소프트맥스 전에 학생 로짓과 교사 로짓 모두에 적용하는 온도입니다. 기본값은 `1.0`입니다. 손실에는 학생 온도의 제곱을 곱합니다. 이렇게 하면 해당 논문(Hinton et al., 2015)이 다루는 영역, 즉 양쪽이 공유하는 온도가 `1.0` 이상인 경우에는 온도가 달라도 그래디언트의 크기가 비슷하게 유지됩니다. 그보다 낮으면 그래디언트가 오히려 줄어들고, 학생 온도가 날카로우면 보고되는 손실이 크게 작아지므로(`0.001`에서 1e-6배), 이 손실을 다른 손실과 함께 가중할 때는 KD 가중치를 다시 키우세요.
- **`student_temperature`**: `temperature`의 학생 쪽 재정의 값입니다. 학생 자체 점수의 퍼짐보다 훨씬 낮게 날카롭게 하면 그 분포가 원-핫으로 붕괴하고, 교사 분포까지 원-핫이 되면 손실과 그 그래디언트가 정확히 0이 됩니다. 기본값은 None입니다.
- **`teacher_temperature`**: `temperature`의 교사 쪽 재정의 값입니다. 고정된 값보다는 교사 점수의 퍼짐에 맞추세요. 행의 퍼짐을 온도로 나눈 값이 약 100을 넘으면 float32 소프트맥스가 정확히 0으로 언더플로하고, 언더플로한 후보는 모두 KL에서 완전히 빠지는데, 이것이 바로 증류로 전달하려는 순위 정보입니다. 기본값은 None입니다.
- **`mini_batch_size`**: 모델 순전파 한 번에 처리할 최대 행 수입니다. 병합된 `batch_size * n_ways` 문서 배치를 행 청크로 나누고 각 청크를 그 안의 가장 긴 문서에 맞춰 다시 자르므로, 유난히 긴 문서 하나는 자신이 속한 청크의 너비만 늘립니다. 이 손실에서는 행 사이의 상호작용이 없으므로 청크로 나누어도 결과가 정확히 같습니다. `None`(기본값)이면 병합된 순전파를 한 번 실행합니다.

**참고 문헌**

- 자세한 내용은 <https://huggingface.co/papers/2010.11386>을 참고하세요.
- 학생 온도와 교사 온도를 분리하는 방식은 DenseOn / LateOn을 따릅니다: <https://huggingface.co/papers/2607.27178>

**요구 사항**

1. 후보 문서가 두 개 이상인 (query, document_1, ..., document_N) 예제
2. 각 후보 문서에 대한 교사 모델의 점수를 담은 `(batch_size, N)` 형상의 레이블
3. [`resolve_ids()`](../util/dataset.md#sentence_transformers.util.dataset.resolve_ids)는 ID만 있는 KD 데이터세트에서 이 형태를 만들어 냅니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (query, document_1, ..., document_N) | [Teacher(query, document_i) for i in 1..N] |

**관계**

- `MultiVectorMarginMSELoss`는 같은 교사 점수를 증류하지만, KL 발산으로 전체 분포를 맞추는 대신 MSE로 마진을 맞춥니다.
- 밀집 모델에서 대응하는 것은 [`DistillKLDivLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.DistillKLDivLoss)입니다.

**예제**

```python
from datasets import Dataset

from sentence_transformers import MultiVectorEncoder, MultiVectorEncoderTrainer
from sentence_transformers.multi_vector_encoder.losses import MultiVectorDistillKLDivLoss

model = MultiVectorEncoder("answerdotai/ModernBERT-base")
# One label per document column, holding that document's teacher score.
train_dataset = Dataset.from_dict(
    {
        "query": ["What is the capital of France?", "Who painted the Mona Lisa?"],
        "positive": ["Paris is the capital of France.", "Leonardo da Vinci painted the Mona Lisa."],
        "negative": ["Berlin is the capital of Germany.", "Van Gogh painted The Starry Night."],
        "label": [[9.5, 2.1], [8.8, 1.4]],
    }
)
# Consider sharpening both distributions with a temperature below 1.0 when scoring many candidates.
loss = MultiVectorDistillKLDivLoss(model, temperature=0.25)

trainer = MultiVectorEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/losses/distill_kl_div.py#L21-L203)


## MultiVectorMarginMSELoss

### `MultiVectorMarginMSELoss` {#sentence_transformers.multi_vector_encoder.losses.MultiVectorMarginMSELoss}

```python
class sentence_transformers.multi_vector_encoder.losses.MultiVectorMarginMSELoss(
    model: MultiVectorEncoder,
    *,
    similarity_fct: Callable | None = None,
    mini_batch_size: int | None = None,
)
```

기반 클래스: `nn.Module`

[`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델용 Margin-MSE 증류 손실입니다.

밀집 모델용 [`sentence_transformers.sentence_transformer.losses.MarginMSELoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MarginMSELoss)를 변형한 것입니다. 쿼리, 포지티브 문서, 하나 이상의 네거티브 문서와 교사 마진 `score(q, pos) - score(q, neg)`가 주어지면, 학생의 유사도 마진을 MSE로 교사의 마진에 맞춥니다.

**매개변수**

- **`model`**: [`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)입니다.
- **`similarity_fct`**: 쌍별 점수 계산 함수로, 다른 다중 벡터 손실과 마찬가지로 ``similarity_fct(queries_embeddings, documents_embeddings, queries_mask=..., documents_mask=...)`` 형태로 호출됩니다. 기본값은 `None`이며, 이때는 `model.similarity_pairwise`를 사용합니다. XTR 방식의 점수 계산을 사용하려면 [`xtr_scores_pairwise()`](scoring.md#sentence_transformers.multi_vector_encoder.scoring.xtr_scores_pairwise)를 전달하세요.
- **`mini_batch_size`**: 모델 순전파 한 번에 처리할 최대 행 수입니다. 병합된 문서 배치를 행 청크로 나누고 각 청크를 그 안의 가장 긴 문서에 맞춰 다시 자르므로, 유난히 긴 문서 하나는 자신이 속한 청크의 너비만 늘립니다. 이 손실에서는 행 사이의 상호작용이 없으므로 청크로 나누어도 결과가 정확히 같습니다. `None`(기본값)이면 병합된 순전파를 한 번 실행합니다.

**참고 문헌**

- 자세한 내용은 다음을 참고하세요: https://huggingface.co/papers/2010.02666

**요구 사항**

1. (query, positive, negative_1, ..., negative_k) 예제
2. `(batch_size, k)` 형상의 교사 마진 또는 `(batch_size, k + 1)` 형상의 원시 교사 점수를 담은 레이블. 원시 점수는 내부에서 마진으로 변환됩니다. 네거티브가 하나이면 평면 `(batch_size,)` 마진도 사용할 수 있습니다.
3. 일반적으로 지식 증류 구성에서 파인튜닝된 교사 M과 함께 사용합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (query, positive, negative) | M(query, positive) - M(query, negative) |
| (query, positive, negative) | [M(query, positive), M(query, negative)] |
| (query, positive, negative_1, ..., negative_k) | [M(query, positive) - M(query, negative_i) for i in 1..k] |
| (query, positive, negative_1, ..., negative_k) | [M(query, positive), M(query, negative_1), ..., M(query, negative_k)] |

**관계**

- `MultiVectorDistillKLDivLoss`는 같은 교사 점수를 증류하지만, MSE로 마진을 맞추는 대신 KL 발산으로 전체 분포를 맞춥니다.
- 밀집 모델에서 대응하는 것은 [`MarginMSELoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MarginMSELoss)입니다.

**예제**

```python
from datasets import Dataset

from sentence_transformers import MultiVectorEncoder, MultiVectorEncoderTrainer
from sentence_transformers.multi_vector_encoder.losses import MultiVectorMarginMSELoss

model = MultiVectorEncoder("answerdotai/ModernBERT-base")
# label is the teacher margin score(query, positive) - score(query, negative), so a
# positive value means the teacher ranked the positive above the negative.
train_dataset = Dataset.from_dict(
    {
        "query": ["What is the capital of France?", "Who painted the Mona Lisa?"],
        "positive": ["Paris is the capital of France.", "Leonardo da Vinci painted the Mona Lisa."],
        "negative": ["Berlin is the capital of Germany.", "Van Gogh painted The Starry Night."],
        "label": [3.5, 2.8],
    }
)
loss = MultiVectorMarginMSELoss(model)

trainer = MultiVectorEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/losses/margin_mse.py#L14-L182)


## MultiVectorMatryoshkaLoss

### `MultiVectorMatryoshkaLoss` {#sentence_transformers.multi_vector_encoder.losses.MultiVectorMatryoshkaLoss}

```python
class sentence_transformers.multi_vector_encoder.losses.MultiVectorMatryoshkaLoss(
    model: MultiVectorEncoder,
    loss: nn.Module,
    matryoshka_dims: Sequence[int],
    matryoshka_weights: Sequence[float] | Sequence[int] | None = None,
    n_dims_per_step: int = -1,
)
```

기반 클래스: `nn.Module`

감싼 손실을 여러 차원에 걸쳐 합산해 축소된 토큰 임베딩 차원에 맞게 학습합니다. 토큰 임베딩은 점수를 매기기 전에 잘라 내고 L2 정규화합니다. 추론할 때도 같은 잘라 내기와 정규화를 적용하세요. 캐시를 사용하는 손실도 지원됩니다.

**매개변수**

- **`model`**: MultiVectorEncoder 모델입니다.
- **`loss`**: 사용할 손실 함수입니다. 예: `MultiVectorMultipleNegativesRankingLoss`, `MultiVectorDistillKLDivLoss` 등
- **`matryoshka_dims`**: 손실 함수에 사용할 토큰 임베딩 차원의 리스트입니다. 예: [128, 96, 64, 32]
- **`matryoshka_weights`**: 손실 함수에 사용할 가중치의 리스트입니다. 예: [1, 1, 1, 1]. None이면 모든 차원의 가중치가 1로 설정됩니다.
- **`n_dims_per_step`**: 스텝마다 사용할 차원의 수입니다. -1이면 모든 차원을 사용합니다. 0보다 크면 스텝마다 무작위로 추출한 n_dims_per_step개의 차원을 사용합니다. 기본값은 -1입니다.

**참고 문헌**

- 이 개념은 다음 논문에서 소개되었습니다: https://huggingface.co/papers/2205.13147
- Jina-ColBERT-v2는 이를 후기 상호작용 모델에 적용했습니다: https://huggingface.co/papers/2408.16829
- [마트료시카 임베딩](../../../examples/sentence_transformer/training/matryoshka/README.md)

**입력**

| 입력 | 레이블 |
|---|---|
| 모두 | 모두 |

**관계**

- 단일 벡터 모델에서 대응하는 것은 [`MatryoshkaLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MatryoshkaLoss)입니다.
- 풀링이 잘라 내기보다 먼저 이루어져 `MultiVectorEncoder.encode`와 일치하도록 이 손실을 `MultiVectorTokenPoolingLoss`로 감싸세요.

**예제**

```python
from datasets import Dataset

from sentence_transformers import MultiVectorEncoder, MultiVectorEncoderTrainer
from sentence_transformers.multi_vector_encoder.losses import (
    MultiVectorMatryoshkaLoss,
    MultiVectorMultipleNegativesRankingLoss,
)

model = MultiVectorEncoder("answerdotai/ModernBERT-base")
train_dataset = Dataset.from_dict(
    {
        "query": ["What is the capital of France?", "Who painted the Mona Lisa?"],
        "positive": ["Paris is the capital of France.", "Leonardo da Vinci painted the Mona Lisa."],
        "negative": ["Berlin is the capital of Germany.", "Van Gogh painted The Starry Night."],
    }
)
loss = MultiVectorMultipleNegativesRankingLoss(model)
loss = MultiVectorMatryoshkaLoss(model, loss, [128, 96, 64, 32])

trainer = MultiVectorEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/losses/matryoshka.py#L48-L206)


## MultiVectorMultipleNegativesRankingLoss

### `MultiVectorMultipleNegativesRankingLoss` {#sentence_transformers.multi_vector_encoder.losses.MultiVectorMultipleNegativesRankingLoss}

```python
class sentence_transformers.multi_vector_encoder.losses.MultiVectorMultipleNegativesRankingLoss(
    model: MultiVectorEncoder,
    *,
    scale: float = 1.0,
    similarity_fct: Callable | None = None,
    mini_batch_size: int | None = None,
    score_mini_batch_size: int | None = None,
    gather_across_devices: bool = False,
)
```

기반 클래스: `nn.Module`

[`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델용 배치 내 네거티브 대조 손실입니다.

배치의 각 쿼리에 대해 짝이 되는 포지티브 문서를 포지티브 샘플로 취급하고, 배치 내의 다른 모든 문서(그리고 명시적으로 제공된 하드 네거티브)를 네거티브로 사용합니다. 점수 계산에는 기본적으로 모델의 유사도를 사용합니다. 손실을 바꾸지 않고 점수 계산 전략을 바꾸려면 다른 `similarity_fct`(예: [`XTRScores`](scoring.md#sentence_transformers.multi_vector_encoder.scoring.XTRScores))를 전달하세요.

**매개변수**

- **`model`**: [`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델입니다.
- **`scale`**:

      `1 / temperature`입니다. 교차 엔트로피 전에 점수에 `scale`을 곱합니다. 기본값은 PyLate와 같은 `1.0`(`temperature=1.0`)입니다. 코사인 유사도는 `[-1, 1]`로 제한되어 ST의 밀집 모델용 [`MultipleNegativesRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)가 좁은 범위를 증폭하려고 `scale=20.0`을 사용하지만, MaxSim은 쿼리 토큰 유사도의 상한 없는 합(범위 `~[0, num_query_tokens]`)이므로 `1.0`에 가까운 스케일이 적절합니다. 밀집 손실이 내적 유사도에 `scale=1`을 권장하는 것과 같은 이유입니다. MeanMaxSim 점수 계산([`mean_colbert_scores()`](scoring.md#sentence_transformers.multi_vector_encoder.scoring.mean_colbert_scores))에서는 각 점수를 쿼리의 토큰 수로 나누므로, 대략 평균 쿼리 길이 정도의 스케일에서 시작하는 것이 적당합니다.

- **`similarity_fct`**: 점수 계산 콜러블입니다. 쿼리 `(Q, q_tokens, dim)`과 쌓은 문서 `(Q, N, d_tokens, dim)`을 받아 쿼리 우선 순서의 `(Q, Q*N)`을 반환합니다. 기본값은 `None`이며, 이때는 이 문서 배치로 `model.similarity`를 사용합니다. XTR 방식의 점수 계산을 사용하려면 [`XTRScores`](scoring.md#sentence_transformers.multi_vector_encoder.scoring.XTRScores)를 전달하세요.
- **`mini_batch_size`**: **임베딩** 단계에서 모델 순전파 한 번에 처리할 최대 행 수입니다. 문서 열들을 `batch_size * N`행의 배치 하나로 병합한 다음 행 청크로 나누어 각각 자체 너비로 임베딩하므로, 유난히 긴 문서 하나는 자신이 속한 청크의 너비만 늘립니다. 행 사이의 상호작용이 없으므로 청크로 나누어도 결과가 정확히 같지만, 모든 청크의 활성값이 역전파를 위해 계속 유지되므로 전체 메모리가 아니라 패딩 낭비를 제한합니다. 청크 크기로 메모리를 제한하려면 `CachedMultiVectorMultipleNegativesRankingLoss`를 사용하세요. `None`이면 병합된 배치를 한 번의 순전파로 실행합니다.
- **`score_mini_batch_size`**: 설정하면 점수 계산 단계에서 쿼리를 이 크기의 청크로 처리합니다. 유효 배치 크기가 클 때 점수 계산에 일시적으로 쓰이는 메모리를 제한하는 데 유용합니다. 그래디언트는 여전히 한 번의 역전파로 흐릅니다. 이 옵션은 쿼리 축을 청크로 나눕니다. 문서 축도 청크로 나누려면 `similarity_fct=partial(colbert_scores, chunk_elements=...)`로 점수 계산 함수에 예산을 바인딩하세요.
- **`gather_across_devices`**: True이면 문서 임베딩(과 마스크)을 DDP 랭크 전체에서 AllGather로 모아 모든 랭크의 쿼리가 문서의 전역 배치를 보게 합니다. 유효 배치가 매우 클 때 유용합니다.

**요구 사항**

1. (anchor, positive) 쌍, (anchor, positive, negative) 트리플렛 또는 (anchor, positive, negative_1, ..., negative_n) n-튜플

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive) 쌍 | 없음 |
| (anchor, positive, negative) 트리플렛 | 없음 |
| (anchor, positive, negative_1, ..., negative_n) | 없음 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.

**관계**

- `CachedMultiVectorMultipleNegativesRankingLoss`는 이 손실과 동등하지만 임베딩 패스를 캐시하므로, 속도가 느려지는 대신 같은 메모리에 훨씬 큰 배치 크기를 담을 수 있습니다.
- 밀집 모델에서 대응하는 것은 [`MultipleNegativesRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)이며, 토큰별 MaxSim 대신 풀링된 임베딩으로 점수를 매깁니다.

**예제**

```python
from datasets import Dataset

from sentence_transformers import MultiVectorEncoder, MultiVectorEncoderTrainer
from sentence_transformers.multi_vector_encoder.losses import MultiVectorMultipleNegativesRankingLoss

model = MultiVectorEncoder("answerdotai/ModernBERT-base")
train_dataset = Dataset.from_dict(
    {
        "query": ["What is the capital of France?", "Who painted the Mona Lisa?"],
        "positive": ["Paris is the capital of France.", "Leonardo da Vinci painted the Mona Lisa."],
        "negative": ["Berlin is the capital of Germany.", "Van Gogh painted The Starry Night."],
    }
)
loss = MultiVectorMultipleNegativesRankingLoss(model)

trainer = MultiVectorEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/losses/multiple_negatives_ranking.py#L22-L204)


## CachedMultiVectorMultipleNegativesRankingLoss

### `CachedMultiVectorMultipleNegativesRankingLoss` {#sentence_transformers.multi_vector_encoder.losses.CachedMultiVectorMultipleNegativesRankingLoss}

```python
class sentence_transformers.multi_vector_encoder.losses.CachedMultiVectorMultipleNegativesRankingLoss(
    model: MultiVectorEncoder,
    *,
    scale: float = 1.0,
    similarity_fct: Callable | None = None,
    mini_batch_size: int = 32,
    mini_batch_num_tokens: int | None = None,
    score_mini_batch_size: int | None = None,
    gather_across_devices: bool = False,
    show_progress_bar: bool = False,
)
```

기반 클래스: `nn.Module`

`MultiVectorMultipleNegativesRankingLoss`의 GradCache 버전입니다.

속도가 약간 느려지는 대신 캐시하지 않는 손실보다 훨씬 큰 유효 배치 크기를 사용할 수 있습니다. `mini_batch_size` 크기의 청크로 임베딩을 계산하고(`torch.no_grad` 아래에서), 전체 배치에 대해 교차 엔트로피 손실을 한 번 계산한 뒤, 임베딩별 그래디언트를 캐시합니다. 그런 다음 두 번째 패스에서 그래디언트를 활성화한 채 임베딩 순전파를 청크 단위로 다시 실행하며, 캐시된 그래디언트를 최종 `loss.backward()`에 공급합니다.

**매개변수**

- **`model`**: [`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)입니다.
- **`scale`**:

      `1 / temperature`입니다. 교차 엔트로피 전에 점수에 `scale`을 곱합니다. 기본값은 `1.0`(`temperature=1.0`)입니다. 코사인 유사도는 `[-1, 1]`로 제한되어 ST의 밀집 모델용 [`MultipleNegativesRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)가 좁은 범위를 증폭하려고 `scale=20.0`을 사용하지만, MaxSim은 쿼리 토큰 유사도의 상한 없는 합(범위 `~[0, num_query_tokens]`)이므로 `1.0`에 가까운 스케일이 적절합니다. 밀집 손실이 내적 유사도에 `scale=1`을 권장하는 것과 같은 이유입니다. MeanMaxSim 점수 계산([`mean_colbert_scores()`](scoring.md#sentence_transformers.multi_vector_encoder.scoring.mean_colbert_scores))에서는 각 점수를 쿼리의 토큰 수로 나누므로, 대략 평균 쿼리 길이 정도의 스케일에서 시작하는 것이 적당합니다.

- **`similarity_fct`**: 점수 계산 콜러블입니다. 기본값은 `None`이며, 이때는 `MultiVectorMultipleNegativesRankingLoss`에서 설명한 쌓은 문서 배치로 `model.similarity`를 사용합니다. XTR 방식의 점수 계산을 사용하려면 [`XTRScores`](scoring.md#sentence_transformers.multi_vector_encoder.scoring.XTRScores)를 전달하세요.
- **`mini_batch_size`**: **임베딩** 순전파/역전파의 청크 크기입니다. 청크 하나가 GPU 메모리에 들어갈 만큼 작게 유지하세요.
- **`mini_batch_num_tokens`**: 설정하면 임베딩 미니 배치를 `mini_batch_size`개의 시퀀스 대신 (패딩을 제외한) 총 토큰 수를 기준으로 채우므로, 길이가 다양한 데이터에서 학습 속도가 빨라집니다. 입력 평탄화를 사용하는 플래시 어텐션처럼 패딩에 대한 연산을 피하는 모델에서 가장 효과적입니다. 자세한 내용은 추론 속도 높이기 문서를 참고하세요.
- **`score_mini_batch_size`**: **점수 계산** 단계의 청크 크기입니다(`mini_batch_size`와는 독립적입니다). 값이 작을수록 유효 배치 크기가 클 때 흔히 병목이 되는, 점수 계산의 일시적 중간 결과 `(Q, Q*N, q_tokens, d_tokens)`가 줄어듭니다. 기본값은 `mini_batch_size`입니다.
- **`gather_across_devices`**: True이면 문서 임베딩을 DDP 랭크 전체에서 AllGather로 모읍니다.
- **`show_progress_bar`**: True이면 임베딩 단계와 점수 계산 단계의 TQDM 진행률 표시줄을 표시합니다.

**참고 문헌**

- 이 손실이 구현하는 캐싱 전략인 GradCache: https://github.com/luyug/GradCache
- Scaling Deep Contrastive Learning Batch Size under Memory Limited Setup: https://huggingface.co/papers/2101.06983

**요구 사항**

1. (anchor, positive) 쌍, (anchor, positive, negative) 트리플렛 또는 (anchor, positive, negative_1, ..., negative_n) n-튜플
2. 성능을 높이려면 큰 `per_device_train_batch_size`와 작은 `mini_batch_size`를 함께 사용해야 합니다. 대신 `MultiVectorMultipleNegativesRankingLoss`보다 학습이 느립니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive) 쌍 | 없음 |
| (anchor, positive, negative) 트리플렛 | 없음 |
| (anchor, positive, negative_1, ..., negative_n) | 없음 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.

**관계**

- `MultiVectorMultipleNegativesRankingLoss`와 동등하지만, 캐싱을 통해 추가 메모리 사용 없이 훨씬 큰 배치 크기를 사용할 수 있습니다. 대신 학습이 느려집니다.
- 밀집 모델에서 대응하는 것은 [`CachedMultipleNegativesRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss)입니다.

**예제**

```python
from datasets import Dataset

from sentence_transformers import (
    MultiVectorEncoder,
    MultiVectorEncoderTrainer,
    MultiVectorEncoderTrainingArguments,
)
from sentence_transformers.multi_vector_encoder.losses import (
    CachedMultiVectorMultipleNegativesRankingLoss,
)

model = MultiVectorEncoder("answerdotai/ModernBERT-base")
train_dataset = Dataset.from_dict(
    {
        "query": ["What is the capital of France?", "Who painted the Mona Lisa?"],
        "positive": ["Paris is the capital of France.", "Leonardo da Vinci painted the Mona Lisa."],
        "negative": ["Berlin is the capital of Germany.", "Van Gogh painted The Starry Night."],
    }
)
# The large batch is what this loss buys you, mini_batch_size bounds the memory it costs.
loss = CachedMultiVectorMultipleNegativesRankingLoss(model, mini_batch_size=8)
args = MultiVectorEncoderTrainingArguments(
    output_dir="models/multivector-cached-mnrl", per_device_train_batch_size=64
)

trainer = MultiVectorEncoderTrainer(model=model, args=args, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/losses/cached_multiple_negatives_ranking.py#L31-L363)


## MultiVectorTokenPoolingLoss

### `MultiVectorTokenPoolingLoss` {#sentence_transformers.multi_vector_encoder.losses.MultiVectorTokenPoolingLoss}

```python
class sentence_transformers.multi_vector_encoder.losses.MultiVectorTokenPoolingLoss(
    model: MultiVectorEncoder,
    loss: nn.Module,
    token_poolings: Sequence[BaseTokenPooling | None],
    *,
    weights: Sequence[float] | Sequence[int] | None = None,
    n_poolings_per_step: int = -1,
)
```

기반 클래스: `nn.Module`

감싼 손실을 여러 풀링 변형에 걸쳐 합산해 토큰 풀링에 맞게 학습합니다. 입력 임베딩은 한 번만 계산하며, 풀링은 기본적으로 문서에만 적용됩니다. 캐시를 사용하는 손실도 지원됩니다. 계층적 풀링은 클러스터 평균을 통과하는 스트레이트 스루(straight-through) 그래디언트를 사용합니다.

**매개변수**

- **`model`**: MultiVectorEncoder 모델입니다.
- **`loss`**: 사용할 손실 함수입니다. 예: `MultiVectorMultipleNegativesRankingLoss`, `MultiVectorDistillKLDivLoss` 등
- **`token_poolings`**: 변형마다 하나씩인 풀링 모듈입니다. 풀링하지 않은 검색도 학습하려면 None을 포함하세요. 사용자 정의 모듈은 입력 임베딩을 통과하는 그래디언트를 보존해야 합니다. 캐시를 사용하는 손실에는 학습 가능한 매개변수가 없는 풀러가 필요합니다. 계층적 풀러는 명시적으로 구성하지 않는 한 모델의 커널 설정을 상속합니다.
- **`weights`**: 변형별 손실에 대한 가중치의 리스트로, 마트료시카 손실처럼 합산합니다. None이면 모든 변형의 가중치가 1로 설정됩니다.
- **`n_poolings_per_step`**: 스텝마다 무작위로 추출할 변형의 수입니다. 기본값은 -1입니다(모든 변형).

**참고 문헌**

- 이 손실이 구현하는 개념인 Learn to Pool: https://stefan-jo.github.io/learn-to-pool
- LightOn은 이 방법을 LateOn 모델에 적용했습니다: https://huggingface.co/blog/lightonai/lateon-hpool-regularization

**입력**

| 입력 | 레이블 |
|---|---|
| 모두 | 모두 |

**권장 사항**

- 파이프라인에 풀링 모듈이 없는 모델을 감싸세요. 풀링은 멱등적이지 않으므로, 내장된 풀링 모듈이 있으면 모든 변형과 중복 적용됩니다.

**관계**

- 풀링이 잘라 내기보다 먼저 이루어져 `MultiVectorEncoder.encode`와 일치하도록 `MultiVectorMatryoshkaLoss`를 이 손실로 감싸세요.

**예제**

```python
from datasets import Dataset

from sentence_transformers import MultiVectorEncoder, MultiVectorEncoderTrainer
from sentence_transformers.multi_vector_encoder.losses import (
    MultiVectorMultipleNegativesRankingLoss,
    MultiVectorTokenPoolingLoss,
)
from sentence_transformers.multi_vector_encoder.modules import HierarchicalTokenPooling

model = MultiVectorEncoder("answerdotai/ModernBERT-base")
train_dataset = Dataset.from_dict(
    {
        "query": ["What is the capital of France?", "Who painted the Mona Lisa?"],
        "positive": ["Paris is the capital of France.", "Leonardo da Vinci painted the Mona Lisa."],
        "negative": ["Berlin is the capital of Germany.", "Van Gogh painted The Starry Night."],
    }
)
loss = MultiVectorMultipleNegativesRankingLoss(model)
token_poolings = [None, HierarchicalTokenPooling(pool_factor=2), HierarchicalTokenPooling(pool_factor=4)]
loss = MultiVectorTokenPoolingLoss(model, loss, token_poolings=token_poolings)

trainer = MultiVectorEncoderTrainer(model=model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/losses/token_pooling.py#L111-L270)
