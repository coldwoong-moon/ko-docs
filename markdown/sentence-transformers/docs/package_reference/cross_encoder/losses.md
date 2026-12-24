<!-- 원문: https://www.sbert.net/docs/package_reference/cross_encoder/losses.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 손실

`sentence_transformers.cross_encoder.losses`는 학습 데이터로 Cross Encoder 모델을 파인튜닝할 때 사용할 수 있는 여러 손실 함수를 정의합니다. 손실 함수의 선택은 모델을 파인튜닝할 때 매우 중요한 역할을 합니다. 특정 다운스트림 작업에서 모델이 얼마나 잘 작동할지를 결정합니다.

아쉽게도 "모든 경우에 맞는" 손실 함수는 없습니다. 어떤 손실 함수가 적합한지는 사용할 수 있는 학습 데이터와 목표 작업에 따라 다릅니다. 손실 함수의 선택 범위를 좁히려면 [손실 개요](../../cross_encoder/loss_overview.md)를 살펴보세요.

## ADRMSELoss


### `ADRMSELoss` {#sentence_transformers.cross_encoder.losses.ADRMSELoss}

```python
class sentence_transformers.cross_encoder.losses.ADRMSELoss(
    model: CrossEncoder,
    alpha: float = 1.0,
    activation_fn: nn.Module | None = nn.Identity(),
    mini_batch_size: int | None = None,
)
```

기반 클래스: `nn.Module`

Cross Encoder를 위한 ADR-MSE(Approx Discounted Rank Mean Squared Error) listwise 순위 손실입니다. 이 손실은 실제 순위 위치와 예측 순위의 미분 가능한 근삿값 사이의 오차를 직접 최소화하며, nDCG에서 영감을 받은 로그 할인 가중치를 사용합니다.

각 문서의 예측 순위는 ApproxRank 공식 $\hat{\pi}(d_i) = 1 + \sum_{j \neq i} \sigma(\alpha \cdot (s_j - s_i))$를 사용해 미분 가능한 방식으로 근사합니다. 여기서 $\sigma$는 로지스틱 시그모이드입니다. 동점 레이블은 평균 순위로 처리하므로, 관련성 레이블이 같은 문서는 분수 형태의 목표 순위를 공유하며, 모델이 이 문서들에 같은 점수를 부여하면 ApproxRank가 그 목표 순위에 도달할 수 있습니다.

!!! note

    `ADRMSELoss`에서는 쿼리당 문서 수가 샘플마다 달라도 됩니다.

!!! note

    동점 레이블의 순위는 평균을 내므로, 모델이 동점 문서에 같은 점수를 부여하면 ApproxRank 목표에 도달할 수 있습니다. 이렇게 하면 임의로 동점을 가르는 바람에 최소 손실이 0이 되지 않는 문제를 피할 수 있습니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`alpha`** (`float`): ApproxRank 시그모이드 안의 온도입니다. 값이 클수록 하드 순위를 더 엄밀하게(덜 매끄럽게) 근사하지만, 점수 차이가 큰 쌍의 그래디언트가 약해집니다. 기본값은 Rank-DistiLLM 논문과 같은 1.0입니다.
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다. 기본값은 [`Identity`](https://pytorch.org/docs/stable/generated/torch.nn.Identity.html)입니다.
- **`mini_batch_size`** (`int, optional`): 각 순전파에서 처리할 샘플 수입니다. 학습 과정의 메모리 사용량과 속도에 큰 영향을 줍니다. 다음 세 가지 경우가 있습니다.

    - `mini_batch_size`가 None이면 `mini_batch_size`를 배치 크기로 설정합니다.
    - `mini_batch_size`가 0보다 크면 배치를 `mini_batch_size` 크기의 미니 배치로 나눕니다.
    - `mini_batch_size`가 0 이하이면 전체 배치를 한 번에 처리합니다.

      기본값은 None입니다.


**참고 문헌**

- Rank-DistiLLM: Closing the Effectiveness Gap Between Cross-Encoders and LLMs for Passage Re-Ranking: https://huggingface.co/papers/2405.07920
- [Cross Encoder > 학습 예제 > MS MARCO](../../../examples/cross_encoder/training/ms_marco/README.md)

**요구 사항**

1. 쿼리 하나와 여러 문서(listwise 방식)
2. 문서에는 관련성 점수나 레이블이 있어야 합니다. 이진 레이블과 연속 레이블을 모두 지원합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (query, [doc1, doc2, ..., docN]) | [score1, score2, ..., scoreN] | 1 |

**권장 사항**

- 어려운 네거티브를 사용해 질문-답변 쌍을 필요한 입력 형식으로 변환하려면 [`mine_hard_negatives`](../util/hard_negatives.md#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 `output_format="labeled-list"`와 함께 사용하세요.

**관계**

- [`LambdaLoss`](#sentence_transformers.cross_encoder.losses.LambdaLoss)는 같은 입력을 받으며, 일반적으로 다른 listwise 손실보다 성능이 좋습니다.
- [`RankNetLoss`](#sentence_transformers.cross_encoder.losses.RankNetLoss)는 Rank-DistiLLM 논문이 `ADRMSELoss`와 직접 비교하는 pairwise 손실입니다. 이 논문의 LLM 증류 설정에서는 RankNet이 근소하게 더 효과적이었습니다(nDCG@10 차이 약 0.002 이내).

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

model = CrossEncoder("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What is the capital of France?"],
    "docs": [
        ["Pandas are a kind of bear.", "Pandas are kind of like fish."],
        ["The capital of France is Paris.", "Paris is the capital of France.", "Paris is quite large."],
    ],
    "scores": [[0.95, 0.1], [0.98, 0.92, 0.2]],
})
loss = losses.ADRMSELoss(model)

trainer = CrossEncoderTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/adr_mse.py#L10-L238)


## BinaryCrossEntropyLoss


### `BinaryCrossEntropyLoss` {#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss}

```python
class sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss(
    model: CrossEncoder,
    activation_fn: nn.Module = nn.Identity(),
    pos_weight: Tensor | None = None,
    **kwargs,
)
```

기반 클래스: `nn.Module`

CrossEncoder 모델의 이진 교차 엔트로피 손실(Binary Cross Entropy Loss)을 계산합니다. 이 손실은 포지티브 쌍에는 높은 로짓을, 네거티브 쌍에는 낮은 로짓을 예측하도록 모델을 학습할 때 사용합니다. 클래스 하나를 예측하도록 모델을 `num_labels = 1`(기본값)로 초기화해야 합니다.

강력한 [CrossEncoder MS MARCO 리랭커 모델](https://huggingface.co/models?author=cross-encoder&search=marco) 중 다수를 학습하는 데 사용되었습니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다. 기본값은 [`Identity`](https://pytorch.org/docs/stable/generated/torch.nn.Identity.html)입니다.
- **`pos_weight`** (`Tensor, optional`): 포지티브 예제의 가중치입니다. 가중치가 4라면 `torch.tensor(4)`처럼 [`torch.Tensor`](https://pytorch.org/docs/stable/generated/torch.Tensor.html)여야 합니다. 기본값은 None입니다.
- **`**kwargs`**: 내부의 [`torch.nn.BCEWithLogitsLoss`](https://pytorch.org/docs/stable/generated/torch.nn.BCEWithLogitsLoss.html)에 전달하는 추가 키워드 인수입니다.

**참고 문헌**

- [`torch.nn.BCEWithLogitsLoss`](https://pytorch.org/docs/stable/generated/torch.nn.BCEWithLogitsLoss.html)
- [Cross Encoder > 학습 예제 > 의미적 텍스트 유사도](../../../examples/cross_encoder/training/sts/README.md)
- [Cross Encoder > 학습 예제 > Quora 중복 질문](../../../examples/cross_encoder/training/quora_duplicate_questions/README.md)
- [Cross Encoder > 학습 예제 > MS MARCO](../../../examples/cross_encoder/training/ms_marco/README.md)
- [Cross Encoder > 학습 예제 > 리랭커](../../../examples/cross_encoder/training/rerankers/README.md)

**요구 사항**

1. 클래스 하나를 예측하도록 모델을 `num_labels = 1`(기본값)로 초기화해야 합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (anchor, positive/negative) 쌍 | 포지티브이면 1, 네거티브이면 0 | 1 |
| (input_A, input_B) 쌍 | 0과 1 사이의 float 유사도 점수 | 1 |

**권장 사항**

- 어려운 네거티브를 사용해 질문-답변 쌍을 레이블이 1 또는 0인 `(anchor, positive/negative) pairs` 형식으로 변환하려면 [`mine_hard_negatives`](../util/hard_negatives.md#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 `output_format="labeled-pair"`와 함께 사용하세요.

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

model = CrossEncoder("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What are pandas?"],
    "response": ["Pandas are a kind of bear.", "Pandas are a kind of fish."],
    "label": [1, 0],
})
loss = losses.BinaryCrossEntropyLoss(model)

trainer = CrossEncoderTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/binary_cross_entropy.py#L9-L121)


## CrossEntropyLoss


### `CrossEntropyLoss` {#sentence_transformers.cross_encoder.losses.CrossEntropyLoss}

```python
class sentence_transformers.cross_encoder.losses.CrossEntropyLoss(
    model: CrossEncoder,
    activation_fn: nn.Module = nn.Identity(),
    **kwargs,
)
```

기반 클래스: `nn.Module`

CrossEncoder 모델의 교차 엔트로피 손실(Cross Entropy Loss)을 계산합니다. 이 손실은 주어진 입력 쌍의 올바른 클래스 레이블을 예측하도록 모델을 학습할 때 사용합니다. 클래스 수는 모델 출력 레이블 수와 같아야 합니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다. 기본값은 [`Identity`](https://pytorch.org/docs/stable/generated/torch.nn.Identity.html)입니다.
- **`**kwargs`**: 내부의 [`torch.nn.CrossEntropyLoss`](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)에 전달하는 추가 키워드 인수입니다.

**참고 문헌**

- [`torch.nn.CrossEntropyLoss`](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)
- [Cross Encoder > 학습 예제 > 자연어 추론](../../../examples/cross_encoder/training/nli/README.md)

**요구 사항**

1. 여러 클래스를 예측하도록 모델을 `num_labels > 1`로 초기화할 수 있습니다.
2. 데이터세트의 클래스 수는 모델 출력 레이블 수(`model.num_labels`)와 같아야 합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (input_A, input_B) 쌍 | 클래스 | num_classes |

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

model = CrossEncoder("microsoft/mpnet-base", num_labels=2)
train_dataset = Dataset.from_dict({
    "sentence1": ["How can I be a good geologist?", "What is the capital of France?"],
    "sentence2": ["What should I do to be a great geologist?", "What is the capital of Germany?"],
    "label": [1, 0],  # 1: duplicate, 0: not duplicate
})
loss = losses.CrossEntropyLoss(model)

trainer = CrossEncoderTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/cross_entropy.py#L9-L84)


## LambdaLoss


### `LambdaLoss` {#sentence_transformers.cross_encoder.losses.LambdaLoss}

```python
class sentence_transformers.cross_encoder.losses.LambdaLoss(
    model: CrossEncoder,
    weighting_scheme: BaseWeightingScheme | None = NDCGLoss2PPScheme(),
    k: int | None = None,
    sigma: float = 1.0,
    eps: float = 1e-10,
    reduction_log: Literal['natural', 'binary'] = 'binary',
    activation_fn: nn.Module | None = nn.Identity(),
    mini_batch_size: int | None = None,
)
```

기반 클래스: `nn.Module`

순위 지표 최적화를 위한 LambdaLoss 프레임워크입니다. 이 손실 함수는 순위 지표 최적화를 위한 LambdaLoss 프레임워크를 구현하며, LambdaRank와 NDCG 변형을 포함한 다양한 가중치 방식을 제공합니다. 이 구현은 모델 추론 중에 유효한 문서만 처리해 패딩된 문서를 효율적으로 다루도록 최적화되어 있습니다.

!!! note

    `LambdaLoss`에서는 쿼리당 문서 수가 샘플마다 달라도 됩니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`weighting_scheme`** (`BaseWeightingScheme, optional`): 손실에 사용할 가중치 방식입니다.

    - [`NoWeightingScheme`](#sentence_transformers.cross_encoder.losses.NoWeightingScheme): 가중치 방식을 사용하지 않습니다(가중치 = 1.0).
    - [`NDCGLoss1Scheme`](#sentence_transformers.cross_encoder.losses.NDCGLoss1Scheme): NDCG Loss1 가중치 방식입니다.
    - [`NDCGLoss2Scheme`](#sentence_transformers.cross_encoder.losses.NDCGLoss2Scheme): NDCG Loss2 가중치 방식입니다.
    - [`LambdaRankScheme`](#sentence_transformers.cross_encoder.losses.LambdaRankScheme): LambdaRank 가중치 방식입니다.
    - [`NDCGLoss2PPScheme`](#sentence_transformers.cross_encoder.losses.NDCGLoss2PPScheme): NDCG Loss2++ 가중치 방식입니다.

      기본값은 NDCGLoss2PPScheme입니다. 원래 LambdaLoss 논문에서 NDCGLoss2PPScheme이 가장 좋은 성능을 보였고, NDCGLoss2Scheme이 근소한 차이로 뒤를 이었습니다.

- **`k`** (`int, optional`): NDCG@K에서 고려할 문서 수입니다. 두 문서 중 하나 이상이 모델의 상위 K개에 들면 그 문서 쌍이 손실에 기여합니다. 기본값은 None입니다(모든 문서 사용).
- **`sigma`** (`float`): 시그모이드에 사용하는 점수 차이 가중치입니다.
- **`eps`** (`float`): 수치 안정성을 위한 작은 상수입니다.
- **`reduction_log`** (`str`): 사용할 로그의 종류입니다. - "natural": 자연로그(log) - "binary": 이진로그(log2)
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다. 기본값은 [`Identity`](https://pytorch.org/docs/stable/generated/torch.nn.Identity.html)입니다.
- **`mini_batch_size`** (`int, optional`): 각 순전파에서 처리할 샘플 수입니다. 학습 과정의 메모리 사용량과 속도에 큰 영향을 줍니다. 다음 세 가지 경우가 있습니다.

    - `mini_batch_size`가 None이면 `mini_batch_size`를 배치 크기로 설정합니다.
    - `mini_batch_size`가 0보다 크면 배치를 `mini_batch_size` 크기의 미니 배치로 나눕니다.
    - `mini_batch_size`가 0 이하이면 전체 배치를 한 번에 처리합니다.

      기본값은 None입니다.


**참고 문헌**

- The LambdaLoss Framework for Ranking Metric Optimization: https://marc.najork.org/papers/cikm2018.pdf
- Context-Aware Learning to Rank with Self-Attention: https://huggingface.co/papers/2005.10084
- [Cross Encoder > 학습 예제 > MS MARCO](../../../examples/cross_encoder/training/ms_marco/README.md)

**요구 사항**

1. 쿼리 하나와 여러 문서(listwise 방식)
2. 문서에는 관련성 점수나 레이블이 있어야 합니다. 이진 레이블과 연속 레이블을 모두 지원합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (query, [doc1, doc2, ..., docN]) | [score1, score2, ..., scoreN] | 1 |

**권장 사항**

- 어려운 네거티브를 사용해 질문-답변 쌍을 필요한 입력 형식으로 변환하려면 [`mine_hard_negatives`](../util/hard_negatives.md#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 `output_format="labeled-list"`와 함께 사용하세요.

**관계**

- 경험적으로 [`LambdaLoss`](#sentence_transformers.cross_encoder.losses.LambdaLoss)는 입력 형식이 같은 다른 손실보다 성능이 좋습니다.

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

model = CrossEncoder("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What is the capital of France?"],
    "docs": [
        ["Pandas are a kind of bear.", "Pandas are kind of like fish."],
        ["The capital of France is Paris.", "Paris is the capital of France.", "Paris is quite large."],
    ],
    "labels": [[1, 0], [1, 1, 0]],
})
loss = losses.LambdaLoss(model)

trainer = CrossEncoderTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/lambda_loss.py#L104-L361)


### `NoWeightingScheme` {#sentence_transformers.cross_encoder.losses.NoWeightingScheme}

```python
class sentence_transformers.cross_encoder.losses.NoWeightingScheme(*args, **kwargs)
```

기반 클래스: `BaseWeightingScheme`

가중치 방식을 사용하지 않는 구현입니다(가중치 = 1.0).

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/lambda_loss.py#L35-L39)


### `NDCGLoss1Scheme` {#sentence_transformers.cross_encoder.losses.NDCGLoss1Scheme}

```python
class sentence_transformers.cross_encoder.losses.NDCGLoss1Scheme(*args, **kwargs)
```

기반 클래스: `BaseWeightingScheme`

NDCG Loss1 가중치 방식의 구현입니다.

NDCG 지표를 최적화하는 데 사용하지만, 원래 LambdaLoss 논문에서 NDCGLoss2Scheme과 NDCGLoss2PPScheme의 성능이 더 뛰어난 것으로 나타났으므로 이 가중치 방식은 권장하지 않습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/lambda_loss.py#L42-L51)


### `NDCGLoss2Scheme` {#sentence_transformers.cross_encoder.losses.NDCGLoss2Scheme}

```python
class sentence_transformers.cross_encoder.losses.NDCGLoss2Scheme(*args, **kwargs)
```

기반 클래스: `BaseWeightingScheme`

NDCG Loss2 가중치 방식의 구현입니다.

이 방식은 NDCGLoss1Scheme보다 더 엄밀한 경계를 사용하며, 원래 LambdaLoss 논문에서 더 뛰어난 성능을 보였습니다. NDCG 지표를 최적화하는 데 사용합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/lambda_loss.py#L54-L70)


### `LambdaRankScheme` {#sentence_transformers.cross_encoder.losses.LambdaRankScheme}

```python
class sentence_transformers.cross_encoder.losses.LambdaRankScheme(*args, **kwargs)
```

기반 클래스: `BaseWeightingScheme`

LambdaRank 가중치 방식의 구현입니다.

이 가중치는 NDCG의 느슨한 상한을 최적화합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/lambda_loss.py#L73-L82)


### `NDCGLoss2PPScheme` {#sentence_transformers.cross_encoder.losses.NDCGLoss2PPScheme}

```python
class sentence_transformers.cross_encoder.losses.NDCGLoss2PPScheme(mu: float = 10.0)
```

기반 클래스: `BaseWeightingScheme`

NDCG Loss2++ 가중치 방식의 구현입니다.

NDCGLoss2와 LambdaRank 방식을 결합한 하이브리드 가중치 방식입니다. 원래 LambdaLoss 논문에서 가장 좋은 성능을 보였습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/lambda_loss.py#L85-L101)


## ListMLELoss


### `ListMLELoss` {#sentence_transformers.cross_encoder.losses.ListMLELoss}

```python
class sentence_transformers.cross_encoder.losses.ListMLELoss(
    model: CrossEncoder,
    activation_fn: nn.Module | None = nn.Identity(),
    mini_batch_size: int | None = None,
    respect_input_order: bool = True,
)
```

기반 클래스: `PListMLELoss`

이 손실 함수는 순열의 최대 우도 추정에 기반한 listwise 방식을 사용하는 ListMLE 순위 학습(learning to rank) 알고리즘을 구현합니다. 정답 레이블이 유도하는 순열의 우도를 최대화합니다.

!!! note

    `ListMLELoss`에서는 쿼리당 문서 수가 샘플마다 달라도 됩니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다. 기본값은 [`Identity`](https://pytorch.org/docs/stable/generated/torch.nn.Identity.html)입니다.
- **`mini_batch_size`** (`int, optional`): 각 순전파에서 처리할 샘플 수입니다. 학습 과정의 메모리 사용량과 속도에 큰 영향을 줍니다. 다음 세 가지 경우가 있습니다.

    - `mini_batch_size`가 None이면 `mini_batch_size`를 배치 크기로 설정합니다.
    - `mini_batch_size`가 0보다 크면 배치를 `mini_batch_size` 크기의 미니 배치로 나눕니다.
    - `mini_batch_size`가 0 이하이면 전체 배치를 한 번에 처리합니다.

      기본값은 None입니다.

- **`respect_input_order`** (`bool`): 문서의 원래 입력 순서를 따를지 여부입니다. True이면 입력 문서가 이미 관련성 순(가장 관련성 높은 문서가 먼저)으로 정렬되어 있다고 가정합니다. False이면 레이블 값으로 문서를 정렬합니다. 기본값은 True입니다.

**참고 문헌**

- Listwise approach to learning to rank: theory and algorithm: https://dl.acm.org/doi/abs/10.1145/1390156.1390306
- [Cross Encoder > 학습 예제 > MS MARCO](../../../examples/cross_encoder/training/ms_marco/README.md)

**요구 사항**

1. 쿼리 하나와 여러 문서(listwise 방식)
2. 문서에는 관련성 점수나 레이블이 있어야 합니다. 이진 레이블과 연속 레이블을 모두 지원합니다.
3. 문서는 정의된 순위 순서로 정렬되어 있어야 합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (query, [doc1, doc2, ..., docN]) | [score1, score2, ..., scoreN] | 1 |

**권장 사항**

- 어려운 네거티브를 사용해 질문-답변 쌍을 필요한 입력 형식으로 변환하려면 [`mine_hard_negatives`](../util/hard_negatives.md#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 `output_format="labeled-list"`와 함께 사용하세요.

**관계**

- [`PListMLELoss`](#sentence_transformers.cross_encoder.losses.PListMLELoss)는 [`ListMLELoss`](#sentence_transformers.cross_encoder.losses.ListMLELoss)를 확장한 것으로, 손실에 위치별 가중치를 적용할 수 있습니다. [`PListMLELoss`](#sentence_transformers.cross_encoder.losses.PListMLELoss)는 일반적으로 [`ListMLELoss`](#sentence_transformers.cross_encoder.losses.ListMLELoss)보다 성능이 좋으므로 이쪽을 권장합니다.
- [`LambdaLoss`](#sentence_transformers.cross_encoder.losses.LambdaLoss)는 같은 입력을 받으며, 일반적으로 이 손실보다 성능이 좋습니다.

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

model = CrossEncoder("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What is the capital of France?"],
    "docs": [
        ["Pandas are a kind of bear.", "Pandas are kind of like fish."],
        ["The capital of France is Paris.", "Paris is the capital of France.", "Paris is quite large."],
    ],
    "labels": [[1, 0], [1, 1, 0]],
})

# Standard ListMLE loss respecting input order
loss = losses.ListMLELoss(model)

trainer = CrossEncoderTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/list_mle.py#L9-L126)


## PListMLELoss


### `PListMLELoss` {#sentence_transformers.cross_encoder.losses.PListMLELoss}

```python
class sentence_transformers.cross_encoder.losses.PListMLELoss(
    model: CrossEncoder,
    lambda_weight: PListMLELambdaWeight | None = PListMLELambdaWeight(),
    activation_fn: nn.Module | None = nn.Identity(),
    mini_batch_size: int | None = None,
    respect_input_order: bool = True,
)
```

기반 클래스: `nn.Module`

위치 인식 가중치를 사용하는 순위 학습용 PListMLE 손실입니다. 이 손실 함수는 순열의 최대 우도 추정에 기반한 listwise 방식을 사용하는 ListMLE 순위 알고리즘을 구현합니다. 위치 인식 가중치를 적용해, 정답 레이블이 유도하는 순열의 우도를 최대화합니다.

이 손실은 Position-Aware ListMLE 또는 p-ListMLE라고도 합니다.

!!! note

    `PListMLELoss`에서는 쿼리당 문서 수가 샘플마다 달라도 됩니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`lambda_weight`** (`PListMLELambdaWeight, optional`): 사용할 가중치 방식입니다. 지정하면 순위 위치마다 다른 가중치를 적용하는 Position-Aware ListMLE를 구현합니다. 기본값은 None입니다(표준 PListMLE).
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다. 기본값은 [`Identity`](https://pytorch.org/docs/stable/generated/torch.nn.Identity.html)입니다.
- **`mini_batch_size`** (`int, optional`): 각 순전파에서 처리할 샘플 수입니다. 학습 과정의 메모리 사용량과 속도에 큰 영향을 줍니다. 다음 세 가지 경우가 있습니다.

    - `mini_batch_size`가 None이면 `mini_batch_size`를 배치 크기로 설정합니다.
    - `mini_batch_size`가 0보다 크면 배치를 `mini_batch_size` 크기의 미니 배치로 나눕니다.
    - `mini_batch_size`가 0 이하이면 전체 배치를 한 번에 처리합니다.

      기본값은 None입니다.

- **`respect_input_order`** (`bool`): 문서의 원래 입력 순서를 따를지 여부입니다. True이면 입력 문서가 이미 관련성 순(가장 관련성 높은 문서가 먼저)으로 정렬되어 있다고 가정합니다. False이면 레이블 값으로 문서를 정렬합니다. 기본값은 True입니다.

**참고 문헌**

- Position-Aware ListMLE: A Sequential Learning Process for Ranking: https://auai.org/uai2014/proceedings/individuals/164.pdf
- [Cross Encoder > 학습 예제 > MS MARCO](../../../examples/cross_encoder/training/ms_marco/README.md)

**요구 사항**

1. 쿼리 하나와 여러 문서(listwise 방식)
2. 문서에는 관련성 점수나 레이블이 있어야 합니다. 이진 레이블과 연속 레이블을 모두 지원합니다.
3. 문서는 정의된 순위 순서로 정렬되어 있어야 합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (query, [doc1, doc2, ..., docN]) | [score1, score2, ..., scoreN] | 1 |

**권장 사항**

- 어려운 네거티브를 사용해 질문-답변 쌍을 필요한 입력 형식으로 변환하려면 [`mine_hard_negatives`](../util/hard_negatives.md#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 `output_format="labeled-list"`와 함께 사용하세요.

**관계**

- [`PListMLELoss`](#sentence_transformers.cross_encoder.losses.PListMLELoss)는 [`ListMLELoss`](#sentence_transformers.cross_encoder.losses.ListMLELoss)를 확장한 것으로, 손실에 위치별 가중치를 적용할 수 있습니다. [`PListMLELoss`](#sentence_transformers.cross_encoder.losses.PListMLELoss)는 일반적으로 [`ListMLELoss`](#sentence_transformers.cross_encoder.losses.ListMLELoss)보다 성능이 좋으므로 이쪽을 권장합니다.
- [`LambdaLoss`](#sentence_transformers.cross_encoder.losses.LambdaLoss)는 같은 입력을 받으며, 일반적으로 이 손실보다 성능이 좋습니다.

**예제**

```python
import torch

from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

model = CrossEncoder("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What is the capital of France?"],
    "docs": [
        ["Pandas are a kind of bear.", "Pandas are kind of like fish."],
        ["The capital of France is Paris.", "Paris is the capital of France.", "Paris is quite large."],
    ],
    "labels": [[1, 0], [1, 1, 0]],
})

# Either: Position-Aware ListMLE with default weighting
lambda_weight = losses.PListMLELambdaWeight()
loss = losses.PListMLELoss(model, lambda_weight=lambda_weight)

# or: Position-Aware ListMLE with custom weighting function
def custom_discount(mask):
    ranks = mask.cumsum(dim=-1)
    return (1.0 / torch.log1p(ranks)).masked_fill(~mask, 0)

lambda_weight = losses.PListMLELambdaWeight(rank_discount_fn=custom_discount)
loss = losses.PListMLELoss(model, lambda_weight=lambda_weight)

trainer = CrossEncoderTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/plist_mle.py#L49-L303)


### `PListMLELambdaWeight` {#sentence_transformers.cross_encoder.losses.PListMLELambdaWeight}

```python
class sentence_transformers.cross_encoder.losses.PListMLELambdaWeight(rank_discount_fn=None)
```

기반 클래스: `nn.Module`

Position-Aware ListMLE 손실의 가중치 방식을 구현하기 위한 기반 클래스입니다.

PListMLE 손실의 람다 가중치를 초기화합니다.

**매개변수**

- **`rank_discount_fn`**: 형상이 [batch_size, num_docs]인 유효 위치의 불리언 마스크를 같은 형상의 위치 가중치로 매핑하는 함수입니다. 패딩된 위치에는 0인 가중치를 반환해야 합니다. None이면 2^(num_docs - rank) - 1을 사용합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/plist_mle.py#L10-L46)


## ListNetLoss


### `ListNetLoss` {#sentence_transformers.cross_encoder.losses.ListNetLoss}

```python
class sentence_transformers.cross_encoder.losses.ListNetLoss(
    model: CrossEncoder,
    activation_fn: nn.Module | None = nn.Identity(),
    mini_batch_size: int | None = None,
)
```

기반 클래스: `nn.Module`

순위 학습을 위한 ListNet 손실입니다. 이 손실 함수는 listwise 방식으로 순위 모델을 학습하는 ListNet 순위 알고리즘을 구현합니다. 예측 순위 분포와 정답 순위 분포 사이의 교차 엔트로피를 최소화합니다. 이 구현은 모델 추론 중에 유효한 문서만 처리해 패딩된 문서를 효율적으로 다루도록 최적화되어 있습니다.

!!! note

    `ListNetLoss`에서는 쿼리당 문서 수가 샘플마다 달라도 됩니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다. 기본값은 [`Identity`](https://pytorch.org/docs/stable/generated/torch.nn.Identity.html)입니다.
- **`mini_batch_size`** (`int, optional`): 각 순전파에서 처리할 샘플 수입니다. 학습 과정의 메모리 사용량과 속도에 큰 영향을 줍니다. 다음 세 가지 경우가 있습니다.

    - `mini_batch_size`가 None이면 `mini_batch_size`를 배치 크기로 설정합니다.
    - `mini_batch_size`가 0보다 크면 배치를 `mini_batch_size` 크기의 미니 배치로 나눕니다.
    - `mini_batch_size`가 0 이하이면 전체 배치를 한 번에 처리합니다.

      기본값은 None입니다.


**참고 문헌**

- Learning to Rank: From Pairwise Approach to Listwise Approach: https://www.microsoft.com/en-us/research/publication/learning-to-rank-from-pairwise-approach-to-listwise-approach/
- Context-Aware Learning to Rank with Self-Attention: https://huggingface.co/papers/2005.10084
- [Cross Encoder > 학습 예제 > MS MARCO](../../../examples/cross_encoder/training/ms_marco/README.md)

**요구 사항**

1. 쿼리 하나와 여러 문서(listwise 방식)
2. 문서에는 관련성 점수나 레이블이 있어야 합니다. 이진 레이블과 연속 레이블을 모두 지원합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (query, [doc1, doc2, ..., docN]) | [score1, score2, ..., scoreN] | 1 |

**권장 사항**

- 어려운 네거티브를 사용해 질문-답변 쌍을 필요한 입력 형식으로 변환하려면 [`mine_hard_negatives`](../util/hard_negatives.md#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 `output_format="labeled-list"`와 함께 사용하세요.

**관계**

- [`LambdaLoss`](#sentence_transformers.cross_encoder.losses.LambdaLoss)는 같은 입력을 받으며, 일반적으로 이 손실보다 성능이 좋습니다.

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

model = CrossEncoder("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What is the capital of France?"],
    "docs": [
        ["Pandas are a kind of bear.", "Pandas are kind of like fish."],
        ["The capital of France is Paris.", "Paris is the capital of France.", "Paris is quite large."],
    ],
    "labels": [[1, 0], [1, 1, 0]],
})
loss = losses.ListNetLoss(model)

trainer = CrossEncoderTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/list_net.py#L10-L196)


## MultipleNegativesRankingLoss


### `MultipleNegativesRankingLoss` {#sentence_transformers.cross_encoder.losses.MultipleNegativesRankingLoss}

```python
class sentence_transformers.cross_encoder.losses.MultipleNegativesRankingLoss(
    model: CrossEncoder,
    num_negatives: int | None = 4,
    scale: int = 10.0,
    activation_fn: nn.Module | None = nn.Sigmoid(),
)
```

기반 클래스: `nn.Module`

(anchor, positive) 쌍 또는 (anchor, positive, negative) 트리플렛의 리스트가 주어지면 이 손실은 다음을 최적화합니다.

- 앵커(예: 질문)가 주어졌을 때, 배치 안의 모든 포지티브와 네거티브(예: 모든 답변) 가운데 대응하는 포지티브(즉 답변)에 가장 높은 유사도를 부여합니다.

선택 사항인 네거티브를 제공하면, 모두 모델이 올바른 포지티브를 고를 때의 추가 선택지로 사용됩니다. 합리적인 범위 안에서는 이 "고르기"가 어려울수록 모델이 더 강력해집니다. 따라서 배치 크기가 클수록 배치 내 네거티브가 많아지고, 그 결과 (어느 지점까지는) 성능이 향상됩니다.

이 손실 함수는 각 배치에서 네거티브 문서 `n-1`개를 무작위로 샘플링하므로, 포지티브 쌍(예: (query, answer))이 있는 검색 설정의 임베딩을 학습하는 데 매우 적합합니다.

이 손실은 InfoNCE 손실, SimCSE 손실, 배치 내 네거티브를 사용하는 교차 엔트로피 손실, 또는 간단히 배치 내 네거티브 손실이라고도 합니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`num_negatives`** (`int, optional`): 각 앵커에 대해 샘플링할 배치 내 네거티브의 수입니다. 기본값은 4입니다.
- **`scale`** (`int, optional`): 유사도 함수의 출력에 이 스케일 값을 곱합니다. 기본값은 10.0입니다.
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다. 기본값은 [`Sigmoid`](https://pytorch.org/docs/stable/generated/torch.nn.Sigmoid.html)입니다.

!!! note

    현재 기본값은 앞으로 바뀔 수 있습니다. 여러 값을 실험해 보기를 권장합니다.

**참고 문헌**

- Efficient Natural Language Response Suggestion for Smart Reply, 4.4절: https://huggingface.co/papers/1705.00652

**요구 사항**

1. 클래스 하나를 예측하도록 모델을 `num_labels = 1`(기본값)로 초기화해야 합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (anchor, positive) 쌍 | 없음 | 1 |
| (anchor, positive, negative) 트리플렛 | 없음 | 1 |
| (anchor, positive, negative_1, ..., negative_n) | 없음 | 1 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.
- 질문-답변 쌍을 어려운 네거티브가 있는 트리플렛으로 변환하려면 [`mine_hard_negatives`](../util/hard_negatives.md#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 `output_format="n-tuple"` 또는 `output_format="triplet"`과 함께 사용하세요.

**관계**

- `CachedMultipleNegativesRankingLoss`는 이 손실과 동등하지만, 캐싱을 사용해 추가 메모리 사용 없이 배치 크기를 훨씬 크게 할 수 있습니다(따라서 성능도 더 좋습니다). 다만 조금 더 느립니다.

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

model = CrossEncoder("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What is the capital of France?"],
    "answer": ["Pandas are a kind of bear.", "The capital of France is Paris."],
})
loss = losses.MultipleNegativesRankingLoss(model)

trainer = CrossEncoderTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/multiple_negatives_ranking.py#L12-L197)


## CachedMultipleNegativesRankingLoss


### `CachedMultipleNegativesRankingLoss` {#sentence_transformers.cross_encoder.losses.CachedMultipleNegativesRankingLoss}

```python
class sentence_transformers.cross_encoder.losses.CachedMultipleNegativesRankingLoss(
    model: CrossEncoder,
    num_negatives: int | None = 4,
    scale: float = 10.0,
    activation_fn: nn.Module | None = nn.Sigmoid(),
    mini_batch_size: int = 32,
    show_progress_bar: bool = False,
)
```

기반 클래스: `MultipleNegativesRankingLoss`

손실에 대한 로짓의 그래디언트를 캐시하는, [`MultipleNegativesRankingLoss`](#sentence_transformers.cross_encoder.losses.MultipleNegativesRankingLoss)의 강화 버전입니다. 추가 메모리 사용 없이 배치 크기를 훨씬 크게 할 수 있습니다. 다만 조금 더 느립니다.

자세한 과정은 다음과 같습니다.

> 1)  먼저 그래디언트와 계산 그래프 없이 빠른 예측 단계를 수행해 모든 로짓을 얻습니다.
> 2)  손실을 계산하고 로짓까지 역전파한 뒤, 로짓에 대한 그래디언트를 캐시합니다.
> 3)  그래디언트와 계산 그래프를 사용하는 두 번째 예측 단계를 수행하고, 캐시한 그래디언트를 역전파 체인에 연결합니다.

참고: 모든 단계는 미니 배치로 수행합니다. GradCache의 원래 구현에서는 (2)를 미니 배치로 수행하지 않으므로 배치 크기가 크면 메모리가 많이 필요합니다. 논문에 따르면 그래디언트 캐싱은 계산 시간을 약 20% 희생합니다.

(anchor, positive) 쌍 또는 (anchor, positive, negative) 트리플렛의 리스트가 주어지면 이 손실은 다음을 최적화합니다.

- 앵커(예: 질문)가 주어졌을 때, 배치 안의 모든 포지티브와 네거티브(예: 모든 답변) 가운데 대응하는 포지티브(즉 답변)에 가장 높은 유사도를 부여합니다.

선택 사항인 네거티브를 제공하면, 모두 모델이 올바른 포지티브를 고를 때의 추가 선택지로 사용됩니다. 합리적인 범위 안에서는 이 "고르기"가 어려울수록 모델이 더 강력해집니다. 따라서 배치 크기가 클수록 배치 내 네거티브가 많아지고, 그 결과 (어느 지점까지는) 성능이 향상됩니다.

이 손실 함수는 각 배치에서 네거티브 문서 `n-1`개를 무작위로 샘플링하므로, 포지티브 쌍(예: (query, answer))이 있는 검색 설정의 임베딩을 학습하는 데 매우 적합합니다.

이 손실은 GradCache를 사용하는 InfoNCE 손실이라고도 합니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`num_negatives`** (`int, optional`): 각 앵커에 대해 샘플링할 배치 내 네거티브의 수입니다. 기본값은 4입니다.
- **`scale`** (`int, optional`): 유사도 함수의 출력에 이 스케일 값을 곱합니다. 기본값은 10.0입니다.
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다. 기본값은 [`Sigmoid`](https://pytorch.org/docs/stable/generated/torch.nn.Sigmoid.html)입니다.
- **`mini_batch_size`** (`int, optional`): 순전파의 미니 배치 크기입니다. 메모리 사용량을 좌우합니다. 기본값은 32입니다.
- **`show_progress_bar`** (`bool, optional`): 순전파 중에 진행 표시줄을 표시할지 여부입니다. 기본값은 False입니다.

!!! note

    현재 기본값은 앞으로 바뀔 수 있습니다. 여러 값을 실험해 보기를 권장합니다.

**참고 문헌**

- Efficient Natural Language Response Suggestion for Smart Reply, 4.4절: https://huggingface.co/papers/1705.00652
- Scaling Deep Contrastive Learning Batch Size under Memory Limited Setup: https://huggingface.co/papers/2101.06983
- [Cross Encoder > 학습 예제 > MS MARCO](../../../examples/cross_encoder/training/ms_marco/README.md)
- [Cross Encoder > 학습 예제 > 리랭커](../../../examples/cross_encoder/training/rerankers/README.md)

**요구 사항**

1. 클래스 하나를 예측하도록 모델을 `num_labels = 1`(기본값)로 초기화해야 합니다.
2. 성능을 높이려면 큰 `per_device_train_batch_size`와 작은 `mini_batch_size`로 사용해야 하지만, `MultipleNegativesRankingLoss`보다 학습 시간이 깁니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (anchor, positive) 쌍 | 없음 | 1 |
| (anchor, positive, negative) 트리플렛 | 없음 | 1 |
| (anchor, positive, negative_1, ..., negative_n) | 없음 | 1 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.
- 질문-답변 쌍을 어려운 네거티브가 있는 트리플렛으로 변환하려면 [`mine_hard_negatives`](../util/hard_negatives.md#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 `output_format="n-tuple"` 또는 `output_format="triplet"`과 함께 사용하세요.

**관계**

- [`MultipleNegativesRankingLoss`](#sentence_transformers.cross_encoder.losses.MultipleNegativesRankingLoss)와 동등하지만, 캐싱을 사용해 추가 메모리 사용 없이 배치 크기를 훨씬 크게 할 수 있습니다(따라서 성능도 더 좋습니다). 이 손실은 [`MultipleNegativesRankingLoss`](#sentence_transformers.cross_encoder.losses.MultipleNegativesRankingLoss)보다 학습 속도도 느립니다.

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

model = CrossEncoder("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What is the capital of France?"],
    "answer": ["Pandas are a kind of bear.", "The capital of France is Paris."],
})
loss = losses.CachedMultipleNegativesRankingLoss(model, mini_batch_size=32)

trainer = CrossEncoderTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/cached_multiple_negatives_ranking.py#L18-L285)


## MSELoss


### `MSELoss` {#sentence_transformers.cross_encoder.losses.MSELoss}

```python
class sentence_transformers.cross_encoder.losses.MSELoss(
    model: CrossEncoder,
    activation_fn: nn.Module = nn.Identity(),
    **kwargs,
)
```

기반 클래스: `nn.Module`

계산한 쿼리-문서 점수와 목표 쿼리-문서 점수 사이의 MSE 손실을 계산합니다. 이 손실은 교사 Cross Encoder 모델이나 정답 레이블로부터 Cross Encoder 모델을 증류할 때 사용합니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다.
- **`**kwargs`**: 내부의 [`torch.nn.MSELoss`](https://pytorch.org/docs/stable/generated/torch.nn.MSELoss.html)에 전달하는 추가 키워드 인수입니다.

!!! note

    레이블의 크기와 모델이 생성하는 값의 크기에 모두 주의하세요. 교사 모델이 Sigmoid를 사용해 로짓을 [0, 1] 범위로 제한한다면, 손실에도 Sigmoid 활성화 함수를 사용하는 것이 좋을 수 있습니다.

**참고 문헌**

- Improving Efficient Neural Ranking Models with Cross-Architecture Knowledge Distillation: https://huggingface.co/papers/2010.02666
- [Cross Encoder > 학습 예제 > 증류](../../../examples/cross_encoder/training/distillation/README.md)

**요구 사항**

1. 클래스 하나를 예측하도록 모델을 `num_labels = 1`(기본값)로 초기화해야 합니다.
2. 일반적으로 지식 증류 설정에서 파인튜닝된 CrossEncoder 교사 M을 사용합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (input_A, input_B) 쌍 | 유사도 점수 | 1 |

**관계**

- `MarginMSELoss`는 이 손실과 비슷하지만, 네거티브 쌍을 통한 마진을 사용합니다.

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

student_model = CrossEncoder("microsoft/mpnet-base")
teacher_model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L12-v2")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What is the capital of France?"],
    "answer": ["Pandas are a kind of bear.", "The capital of France is Paris."],
})

def compute_labels(batch):
    return {
        "label": teacher_model.predict(list(zip(batch["query"], batch["answer"])))
    }

train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.MSELoss(student_model)

trainer = CrossEncoderTrainer(
    model=student_model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/mse.py#L9-L114)


## MarginMSELoss


### `MarginMSELoss` {#sentence_transformers.cross_encoder.losses.MarginMSELoss}

```python
class sentence_transformers.cross_encoder.losses.MarginMSELoss(
    model: CrossEncoder,
    activation_fn: nn.Module = nn.Identity(),
    **kwargs,
)
```

기반 클래스: `nn.Module`

예측 마진 `sim(Query, Pos) - sim(Query, Neg)`와 정답 마진 `gold_sim(Query, Pos) - gold_sim(Query, Neg)` 사이의 MSE 손실을 계산합니다. 이 손실은 교사 Cross Encoder 모델이나 정답 레이블로부터 Cross Encoder 모델을 증류할 때 자주 사용합니다.

[`MultipleNegativesRankingLoss`](#sentence_transformers.cross_encoder.losses.MultipleNegativesRankingLoss)와 달리 두 문서가 반드시 포지티브와 네거티브일 필요는 없으며, 주어진 쿼리에 대해 둘 다 관련이 있거나 둘 다 관련이 없어도 됩니다. 이는 MultipleNegativesRankingLoss에 비해 MarginMSELoss의 장점이 될 수 있습니다.

!!! note

    레이블의 크기와 모델이 생성하는 값의 크기에 모두 주의하세요. 교사 모델이 Sigmoid를 사용해 로짓을 [0, 1] 범위로 제한한다면, 손실에도 Sigmoid 활성화 함수를 사용하는 것이 좋을 수 있습니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다.
- **`**kwargs`**: 내부의 [`torch.nn.MSELoss`](https://pytorch.org/docs/stable/generated/torch.nn.MSELoss.html)에 전달하는 추가 키워드 인수입니다.

**참고 문헌**

- Improving Efficient Neural Ranking Models with Cross-Architecture Knowledge Distillation: https://huggingface.co/papers/2010.02666
- [Cross Encoder > 학습 예제 > 증류](../../../examples/cross_encoder/training/distillation/README.md)

**요구 사항**

1. 클래스 하나를 예측하도록 모델을 `num_labels = 1`(기본값)로 초기화해야 합니다.
2. 일반적으로 지식 증류 설정에서 파인튜닝된 CrossEncoder 교사 M을 사용합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (query, document_one, document_two) 트리플렛 | gold_sim(query, document_one) - gold_sim(query, document_two) | 1 |
| (query, document_one, document_two) 트리플렛 | [gold_sim(query, document_one), gold_sim(query, document_two)] | 1 |
| (query, positive, negative_1, ..., negative_n) | [gold_sim(query, positive) - gold_sim(query, negative_i) for i in 1..n] | 1 |
| (query, positive, negative_1, ..., negative_n) | [gold_sim(query, positive), gold_sim(query, negative_1), ..., gold_sim(query, negative_n)] | 1 |

**관계**

- `MSELoss`는 이 손실과 비슷하지만, 네거티브 쌍을 통한 마진을 사용하지 않습니다.

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

student_model = CrossEncoder("microsoft/mpnet-base")
teacher_model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L12-v2")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What is the capital of France?"],
    "positive": ["Pandas are a kind of bear.", "The capital of France is Paris."],
    "negative": ["Pandas are a kind of fish.", "The capital of France is Berlin."],
})

def compute_labels(batch):
    positive_scores = teacher_model.predict(list(zip(batch["query"], batch["positive"])))
    negative_scores = teacher_model.predict(list(zip(batch["query"], batch["negative"])))
    return {
        "label": positive_scores - negative_scores
    }

train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.MarginMSELoss(student_model)

trainer = CrossEncoderTrainer(
    model=student_model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/margin_mse.py#L10-L183)


## RankNetLoss


### `RankNetLoss` {#sentence_transformers.cross_encoder.losses.RankNetLoss}

```python
class sentence_transformers.cross_encoder.losses.RankNetLoss(
    model: CrossEncoder,
    k: int | None = None,
    sigma: float = 1.0,
    eps: float = 1e-10,
    reduction_log: Literal['natural', 'binary'] = 'binary',
    activation_fn: nn.Module | None = nn.Identity(),
    mini_batch_size: int | None = None,
)
```

기반 클래스: `LambdaLoss`

순위 학습을 위한 RankNet 손실 구현입니다. 이 손실 함수는 신경망으로 문서의 쌍별 비교를 최적화해 순위 함수를 학습하는 RankNet 알고리즘을 구현합니다. 이 구현은 모델 추론 중에 유효한 문서만 처리해 패딩된 문서를 효율적으로 다루도록 최적화되어 있습니다.

**매개변수**

- **`model`** (`CrossEncoder`): 학습할 CrossEncoder 모델입니다.
- **`k`** (`int, optional`): 문서 쌍을 선택하는 컷오프입니다. 문서 중 하나 이상이 모델의 상위 K개에 들면 그 쌍이 손실에 기여합니다. 기본값은 None입니다(모든 문서 사용).
- **`sigma`** (`float`): 시그모이드에 사용하는 점수 차이 가중치입니다(기본값: 1.0).
- **`eps`** (`float`): 수치 안정성을 위한 작은 상수입니다(기본값: 1e-10).
- **`reduction_log`** (`str`): 사용할 로그의 종류로, "natural"(log) 또는 "binary"(log2)입니다.
- **`activation_fn`** (`Module`): 손실을 계산하기 전에 로짓에 적용하는 활성화 함수입니다. 기본값은 [`Identity`](https://pytorch.org/docs/stable/generated/torch.nn.Identity.html)입니다.
- **`mini_batch_size`** (`int, optional`): 각 순전파에서 처리할 샘플 수입니다. 학습 과정의 메모리 사용량과 속도에 큰 영향을 줍니다. 다음 세 가지 경우가 있습니다. - `mini_batch_size`가 None이면 `mini_batch_size`를 배치 크기로 설정합니다. - `mini_batch_size`가 0보다 크면 배치를 `mini_batch_size` 크기의 미니 배치로 나눕니다. - `mini_batch_size`가 0 이하이면 전체 배치를 한 번에 처리합니다. 기본값은 None입니다.

**참고 문헌**

- Learning to Rank using Gradient Descent: https://icml.cc/Conferences/2015/wp-content/uploads/2015/06/icml_ranking.pdf
- [Cross Encoder > 학습 예제 > MS MARCO](../../../examples/cross_encoder/training/ms_marco/README.md)

**요구 사항**

1. 쿼리 하나와 여러 문서(pairwise 방식)
2. 문서에는 관련성 점수나 레이블이 있어야 합니다. 이진 레이블과 연속 레이블을 모두 지원합니다.

**입력**

| 입력 | 레이블 | 모델 출력 레이블 수 |
|---|---|---|
| (query, [doc1, doc2, ..., docN]) | [score1, score2, ..., scoreN] | 1 |

**권장 사항**

- 어려운 네거티브를 사용해 질문-답변 쌍을 필요한 입력 형식으로 변환하려면 [`mine_hard_negatives`](../util/hard_negatives.md#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 `output_format="labeled-list"`와 함께 사용하세요.

**관계**

- [`LambdaLoss`](#sentence_transformers.cross_encoder.losses.LambdaLoss)는 각 점수 쌍에 가중치를 부여하는, 이 손실의 확장으로 볼 수 있습니다. 반대로 이 손실은 가중치 방식을 사용하지 않는 [`LambdaLoss`](#sentence_transformers.cross_encoder.losses.LambdaLoss)의 특수한 경우로 볼 수 있습니다.
- 경험적으로 기본 NDCGLoss2++ 가중치 방식을 사용하는 [`LambdaLoss`](#sentence_transformers.cross_encoder.losses.LambdaLoss)는 입력 형식이 같은 다른 손실보다 성능이 좋습니다.

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder, CrossEncoderTrainer, losses
from datasets import Dataset

model = CrossEncoder("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "query": ["What are pandas?", "What is the capital of France?"],
    "docs": [
        ["Pandas are a kind of bear.", "Pandas are kind of like fish."],
        ["The capital of France is Paris.", "Paris is the capital of France.", "Paris is quite large."],
    ],
    "labels": [[1, 0], [1, 1, 0]],
})
loss = losses.RankNetLoss(model)

trainer = CrossEncoderTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/losses/rank_net.py#L11-L126)
