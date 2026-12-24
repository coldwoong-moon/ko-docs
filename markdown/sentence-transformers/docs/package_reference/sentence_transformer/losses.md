<!-- 원문: https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 손실

`sentence_transformers.sentence_transformer.losses`는 학습 데이터로 임베딩 모델을 파인튜닝하는 데 사용할 수 있는 여러 손실 함수를 정의합니다. 손실 함수의 선택은 모델을 파인튜닝할 때 매우 중요한 역할을 합니다. 임베딩 모델이 특정 다운스트림 작업에서 얼마나 잘 동작할지를 결정하기 때문입니다.

아쉽게도 "모든 경우에 맞는" 손실 함수는 없습니다. 어떤 손실 함수가 적합한지는 사용할 수 있는 학습 데이터와 목표 작업에 따라 다릅니다. [손실 개요](../../sentence_transformer/loss_overview.md)를 살펴보면 손실 함수의 선택 범위를 좁히는 데 도움이 됩니다.

## BatchAllTripletLoss


### `BatchAllTripletLoss` {#sentence_transformers.sentence_transformer.losses.BatchAllTripletLoss}

```python
class sentence_transformers.sentence_transformer.losses.BatchAllTripletLoss(
    model: SentenceTransformer,
    distance_metric=BatchHardTripletLossDistanceFunction.euclidean_distance,
    margin: float = 5,
)
```

기반 클래스: `nn.Module`

BatchAllTripletLoss는 (input, label) 쌍으로 이루어진 배치를 받아 가능한 모든 유효한 트리플렛의 손실을 계산합니다. 즉, 앵커와 포지티브는 레이블이 같아야 하고 앵커와 네거티브는 레이블이 달라야 합니다. 레이블은 정수여야 하며, 같은 레이블은 같은 클래스의 입력임을 나타냅니다. 학습 데이터세트에는 레이블 클래스마다 예제가 2개 이상 있어야 합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`distance_metric`**: 두 임베딩 사이의 거리를 반환하는 함수입니다. SiameseDistanceMetric 클래스에 사용할 수 있는 미리 정의된 지표가 있습니다.
- **`margin`**: 네거티브 샘플은 포지티브보다 앵커에서 최소한 이 마진만큼 더 멀리 떨어져 있어야 합니다.

**참고 문헌**

* 출처: https://github.com/NegatioN/OnlineMiningTripletLoss/blob/master/online_triplet_loss/losses.py
* 논문: In Defense of the Triplet Loss for Person Re-Identification, https://huggingface.co/papers/1703.07737
* 블로그 글: https://omoindrot.github.io/triplet-loss

**요구 사항**

1. 각 입력에는 클래스 레이블이 있어야 합니다.
2. 데이터세트에는 레이블 클래스마다 예제가 2개 이상 있어야 합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| 단일 입력 | 클래스 |

**권장 사항**

- 각 배치에 서로 다른 레이블이 2개 이상 있고 레이블마다 샘플이 2개 이상 있도록 하려면 `BatchSamplers.GROUP_BY_LABEL`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))을 사용하세요.

**관계**

- `BatchHardTripletLoss`는 가능한 모든 유효한 트리플렛 대신 가장 어려운 포지티브와 네거티브 샘플만 사용합니다.
- `BatchHardSoftMarginTripletLoss`는 가능한 모든 유효한 트리플렛 대신 가장 어려운 포지티브와 네거티브 샘플만 사용합니다. 또한 마진을 설정할 필요가 없습니다.
- `BatchSemiHardTripletLoss`는 가능한 모든 유효한 트리플렛 대신 유효한 트리플렛 중 준어려운(semi-hard) 트리플렛만 사용합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
# E.g. 0: sports, 1: economy, 2: politics
train_dataset = Dataset.from_dict({
    "sentence": [
        "He played a great game.",
        "The stock is up 20%",
        "They won 2-1.",
        "The last goal was amazing.",
        "They all voted against the bill.",
    ],
    "label": [0, 1, 0, 0, 2],
})
loss = losses.BatchAllTripletLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/batch_all_triplet.py#L13-L160)


## BatchHardSoftMarginTripletLoss


### `BatchHardSoftMarginTripletLoss` {#sentence_transformers.sentence_transformer.losses.BatchHardSoftMarginTripletLoss}

```python
class sentence_transformers.sentence_transformer.losses.BatchHardSoftMarginTripletLoss(
    model: SentenceTransformer,
    distance_metric=BatchHardTripletLossDistanceFunction.euclidean_distance,
)
```

기반 클래스: `BatchHardTripletLoss`

BatchHardSoftMarginTripletLoss는 (input, label) 쌍으로 이루어진 배치를 받아 가능한 모든 유효한 트리플렛의 손실을 계산합니다. 즉, 앵커와 포지티브는 레이블이 같아야 하고 앵커와 네거티브는 레이블이 달라야 합니다. 레이블은 정수여야 하며, 같은 레이블은 같은 클래스의 입력임을 나타냅니다. 학습 데이터세트에는 레이블 클래스마다 예제가 2개 이상 있어야 합니다. 이 소프트 마진 변형은 마진을 설정할 필요가 없습니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`distance_metric`**: 두 임베딩 사이의 거리를 반환하는 함수입니다. SiameseDistanceMetric 클래스에 사용할 수 있는 미리 정의된 지표가 있습니다.

정의: 쉬운 트리플렛(easy triplets) `distance(anchor, positive) + margin < distance(anchor, negative)`이므로 손실이 0인 트리플렛입니다.

어려운 트리플렛(hard triplets) 네거티브가 포지티브보다 앵커에 더 가까운 트리플렛입니다. 즉, `distance(anchor, negative) < distance(anchor, positive)`입니다.

준어려운 트리플렛(semi-hard triplets) 네거티브가 포지티브보다 앵커에 더 가깝지는 않지만 손실은 여전히 양수인 트리플렛입니다. 즉, `distance(anchor, positive) < distance(anchor, negative) + margin`입니다.

**참고 문헌**

* 출처: https://github.com/NegatioN/OnlineMiningTripletLoss/blob/master/online_triplet_loss/losses.py
* 논문: In Defense of the Triplet Loss for Person Re-Identification, https://huggingface.co/papers/1703.07737
* 블로그 글: https://omoindrot.github.io/triplet-loss

**요구 사항**

1. 각 입력에는 클래스 레이블이 있어야 합니다.
2. 데이터세트에는 레이블 클래스마다 예제가 2개 이상 있어야 합니다.
3. 데이터세트에는 어려운 포지티브와 네거티브가 있어야 합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| 단일 입력 | 클래스 |

**권장 사항**

- 각 배치에 서로 다른 레이블이 2개 이상 있고 레이블마다 샘플이 2개 이상 있도록 하려면 `BatchSamplers.GROUP_BY_LABEL`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))을 사용하세요.

**관계**

* `BatchHardTripletLoss`는 사용자가 지정한 마진을 사용하지만, 이 손실은 마진을 설정할 필요가 없습니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
# E.g. 0: sports, 1: economy, 2: politics
train_dataset = Dataset.from_dict({
    "sentence": [
        "He played a great game.",
        "The stock is up 20%",
        "They won 2-1.",
        "The last goal was amazing.",
        "They all voted against the bill.",
    ],
    "label": [0, 1, 0, 0, 2],
})
loss = losses.BatchHardSoftMarginTripletLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/batch_hard_soft_margin_triplet.py#L14-L166)


## BatchHardTripletLoss


### `BatchHardTripletLoss` {#sentence_transformers.sentence_transformer.losses.BatchHardTripletLoss}

```python
class sentence_transformers.sentence_transformer.losses.BatchHardTripletLoss(
    model: SentenceTransformer,
    distance_metric=BatchHardTripletLossDistanceFunction.euclidean_distance,
    margin: float = 5,
)
```

기반 클래스: `nn.Module`

BatchHardTripletLoss는 (input, label) 쌍으로 이루어진 배치를 받아 가능한 모든 유효한 트리플렛의 손실을 계산합니다. 즉, 앵커와 포지티브는 레이블이 같아야 하고 앵커와 네거티브는 레이블이 달라야 합니다. 그런 다음 가장 어려운 포지티브와 가장 어려운 네거티브를 찾습니다. 레이블은 정수여야 하며, 같은 레이블은 같은 클래스의 입력임을 나타냅니다. 학습 데이터세트에는 레이블 클래스마다 예제가 2개 이상 있어야 합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`distance_metric`**: 두 임베딩 사이의 거리를 반환하는 함수입니다. SiameseDistanceMetric 클래스에 사용할 수 있는 미리 정의된 지표가 있습니다.
- **`margin`**: 네거티브 샘플은 포지티브보다 앵커에서 최소한 이 마진만큼 더 멀리 떨어져 있어야 합니다.

정의: 쉬운 트리플렛(easy triplets) `distance(anchor, positive) + margin < distance(anchor, negative)`이므로 손실이 0인 트리플렛입니다.

어려운 트리플렛(hard triplets) 네거티브가 포지티브보다 앵커에 더 가까운 트리플렛입니다. 즉, `distance(anchor, negative) < distance(anchor, positive)`입니다.

준어려운 트리플렛(semi-hard triplets) 네거티브가 포지티브보다 앵커에 더 가깝지는 않지만 손실은 여전히 양수인 트리플렛입니다. 즉, `distance(anchor, positive) < distance(anchor, negative) + margin`입니다.

**참고 문헌**

* 출처: https://github.com/NegatioN/OnlineMiningTripletLoss/blob/master/online_triplet_loss/losses.py
* 논문: In Defense of the Triplet Loss for Person Re-Identification, https://huggingface.co/papers/1703.07737
* 블로그 글: https://omoindrot.github.io/triplet-loss

**요구 사항**

1. 각 입력에는 클래스 레이블이 있어야 합니다.
2. 데이터세트에는 레이블 클래스마다 예제가 2개 이상 있어야 합니다.
3. 데이터세트에는 어려운 포지티브와 네거티브가 있어야 합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| 단일 입력 | 클래스 |

**권장 사항**

- 각 배치에 서로 다른 레이블이 2개 이상 있고 레이블마다 샘플이 2개 이상 있도록 하려면 `BatchSamplers.GROUP_BY_LABEL`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))을 사용하세요.

**관계**

* `BatchAllTripletLoss`는 가장 어려운 포지티브와 네거티브 샘플만 사용하는 대신 가능한 모든 유효한 트리플렛을 사용합니다.
* `BatchSemiHardTripletLoss`는 가장 어려운 포지티브와 네거티브 샘플만 사용하는 대신 유효한 트리플렛 중 준어려운 트리플렛만 사용합니다.
* `BatchHardSoftMarginTripletLoss`는 마진을 설정할 필요가 없지만, 이 손실은 필요합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
# E.g. 0: sports, 1: economy, 2: politics
train_dataset = Dataset.from_dict({
    "sentence": [
        "He played a great game.",
        "The stock is up 20%",
        "They won 2-1.",
        "The last goal was amazing.",
        "They all voted against the bill.",
    ],
    "label": [0, 1, 0, 0, 2],
})
loss = losses.BatchHardTripletLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/batch_hard_triplet.py#L68-L289)


## BatchSemiHardTripletLoss


### `BatchSemiHardTripletLoss` {#sentence_transformers.sentence_transformer.losses.BatchSemiHardTripletLoss}

```python
class sentence_transformers.sentence_transformer.losses.BatchSemiHardTripletLoss(
    model: SentenceTransformer,
    distance_metric=BatchHardTripletLossDistanceFunction.euclidean_distance,
    margin: float = 5,
)
```

기반 클래스: `nn.Module`

BatchSemiHardTripletLoss는 (label, input) 쌍으로 이루어진 배치를 받아 가능한 모든 유효한 트리플렛의 손실을 계산합니다. 즉, 앵커와 포지티브는 레이블이 같아야 하고 앵커와 네거티브는 레이블이 달라야 합니다. 그런 다음 준어려운 포지티브와 네거티브를 찾습니다. 레이블은 정수여야 하며, 같은 레이블은 같은 클래스의 입력임을 나타냅니다. 학습 데이터세트에는 레이블 클래스마다 예제가 2개 이상 있어야 합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`distance_metric`**: 두 임베딩 사이의 거리를 반환하는 함수입니다. SiameseDistanceMetric 클래스에 사용할 수 있는 미리 정의된 지표가 있습니다.
- **`margin`**: 네거티브 샘플은 포지티브보다 앵커에서 최소한 이 마진만큼 더 멀리 떨어져 있어야 합니다.

정의: 쉬운 트리플렛(easy triplets) `distance(anchor, positive) + margin < distance(anchor, negative)`이므로 손실이 0인 트리플렛입니다.

어려운 트리플렛(hard triplets) 네거티브가 포지티브보다 앵커에 더 가까운 트리플렛입니다. 즉, `distance(anchor, negative) < distance(anchor, positive)`입니다.

준어려운 트리플렛(semi-hard triplets) 네거티브가 포지티브보다 앵커에 더 가깝지는 않지만 손실은 여전히 양수인 트리플렛입니다. 즉, `distance(anchor, positive) < distance(anchor, negative) + margin`입니다.

**참고 문헌**

* 출처: https://github.com/NegatioN/OnlineMiningTripletLoss/blob/master/online_triplet_loss/losses.py
* 논문: In Defense of the Triplet Loss for Person Re-Identification, https://huggingface.co/papers/1703.07737
* 블로그 글: https://omoindrot.github.io/triplet-loss

**요구 사항**

1. 각 입력에는 클래스 레이블이 있어야 합니다.
2. 데이터세트에는 레이블 클래스마다 예제가 2개 이상 있어야 합니다.
3. 데이터세트에는 준어려운 포지티브와 네거티브가 있어야 합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| 단일 입력 | 클래스 |

**권장 사항**

- 각 배치에 서로 다른 레이블이 2개 이상 있고 레이블마다 샘플이 2개 이상 있도록 하려면 `BatchSamplers.GROUP_BY_LABEL`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))을 사용하세요.

**관계**

- `BatchHardTripletLoss`는 준어려운 포지티브와 네거티브만 사용하는 대신 가장 어려운 포지티브와 네거티브 샘플만 사용합니다.
- `BatchAllTripletLoss`는 준어려운 포지티브와 네거티브만 사용하는 대신 가능한 모든 유효한 트리플렛을 사용합니다.
- `BatchHardSoftMarginTripletLoss`는 준어려운 포지티브와 네거티브만 사용하는 대신 가장 어려운 포지티브와 네거티브 샘플만 사용합니다. 또한 마진을 설정할 필요가 없습니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
# E.g. 0: sports, 1: economy, 2: politics
train_dataset = Dataset.from_dict({
    "sentence": [
        "He played a great game.",
        "The stock is up 20%",
        "They won 2-1.",
        "The last goal was amazing.",
        "They all voted against the bill.",
    ],
    "label": [0, 1, 0, 0, 2],
})
loss = losses.BatchSemiHardTripletLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/batch_semi_hard_triplet.py#L14-L186)


## ContrastiveLoss


### `ContrastiveLoss` {#sentence_transformers.sentence_transformer.losses.ContrastiveLoss}

```python
class sentence_transformers.sentence_transformer.losses.ContrastiveLoss(
    model: SentenceTransformer,
    distance_metric=SiameseDistanceMetric.COSINE_DISTANCE,
    margin: float = 0.5,
    size_average: bool = True,
)
```

기반 클래스: `nn.Module`

대조 손실입니다. 입력으로 텍스트 두 개와 0 또는 1의 레이블을 받습니다. label == 1이면 두 임베딩 사이의 거리를 줄입니다. label == 0이면 두 임베딩 사이의 거리를 늘립니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`distance_metric`**: 두 임베딩 사이의 거리를 반환하는 함수입니다. SiameseDistanceMetric 클래스에 사용할 수 있는 미리 정의된 지표가 있습니다.
- **`margin`**: 네거티브 샘플(label == 0)의 거리는 최소한 이 마진 값 이상이어야 합니다.
- **`size_average`**: 미니 배치의 크기로 평균을 냅니다.

**참고 문헌**

* 추가 정보: https://www.researchgate.net/publication/4246277_Dimensionality_Reduction_by_Learning_an_Invariant_Mapping
* [학습 예제 > Quora 중복 질문](../../../examples/sentence_transformer/training/quora_duplicate_questions/README.md)

**요구 사항**

1. (anchor, positive/negative) 쌍

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive/negative) 쌍 | positive이면 1, negative이면 0 |

**관계**

- `OnlineContrastiveLoss`는 이와 유사하지만 어려운 포지티브 쌍과 어려운 네거티브 쌍을 사용합니다. 더 나은 결과를 내는 경우가 많습니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "sentence1": ["It's nice weather outside today.", "He drove to work."],
    "sentence2": ["It's so sunny.", "She walked to the store."],
    "label": [1, 0],
})
loss = losses.ContrastiveLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/contrastive.py#L23-L142)


## OnlineContrastiveLoss


### `OnlineContrastiveLoss` {#sentence_transformers.sentence_transformer.losses.OnlineContrastiveLoss}

```python
class sentence_transformers.sentence_transformer.losses.OnlineContrastiveLoss(
    model: SentenceTransformer,
    distance_metric=SiameseDistanceMetric.COSINE_DISTANCE,
    margin: float = 0.5,
)
```

기반 클래스: `nn.Module`

이 온라인 대조 손실은 `ConstrativeLoss`와 유사하지만, 어려운 포지티브 쌍(멀리 떨어진 포지티브)과 어려운 네거티브 쌍(가까이 있는 네거티브)을 골라 그 쌍에 대해서만 손실을 계산합니다. 이 손실은 ContrastiveLoss보다 더 나은 성능을 내는 경우가 많습니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`distance_metric`**: 두 임베딩 사이의 거리를 반환하는 함수입니다. SiameseDistanceMetric 클래스에 사용할 수 있는 미리 정의된 지표가 있습니다.
- **`margin`**: 네거티브 샘플(label == 0)의 거리는 최소한 이 마진 값 이상이어야 합니다.

**참고 문헌**

- [학습 예제 > Quora 중복 질문](../../../examples/sentence_transformer/training/quora_duplicate_questions/README.md)

**요구 사항**

1. (anchor, positive/negative) 쌍
2. 데이터에 어려운 포지티브와 어려운 네거티브가 있어야 합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive/negative) 쌍 | positive이면 1, negative이면 0 |

**관계**

- `ContrastiveLoss`는 이와 유사하지만 어려운 포지티브 쌍과 어려운 네거티브 쌍을 사용하지 않습니다. `OnlineContrastiveLoss`가 더 나은 결과를 내는 경우가 많습니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "sentence1": ["It's nice weather outside today.", "He drove to work."],
    "sentence2": ["It's so sunny.", "She walked to the store."],
    "label": [1, 0],
})
loss = losses.OnlineContrastiveLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/online_contrastive.py#L16-L119)


## ContrastiveTensionLoss


### `ContrastiveTensionLoss` {#sentence_transformers.sentence_transformer.losses.ContrastiveTensionLoss}

```python
class sentence_transformers.sentence_transformer.losses.ContrastiveTensionLoss(
    model: SentenceTransformer,
)
```

기반 클래스: `nn.Module`

이 손실은 레이블 없이 단일 입력만 받습니다. 포지티브 쌍과 네거티브 쌍은 무작위 샘플링으로 자동 생성합니다. 포지티브 쌍은 동일한 입력 두 개로, 네거티브 쌍은 서로 다른 입력 두 개로 구성됩니다. 인코더 모델의 독립적인 사본을 만들어 각 쌍의 첫 번째 입력을 인코딩하는 데 사용합니다. 두 번째 입력은 원래 인코더 모델이 인코딩합니다. 생성한 레이블(포지티브이면 1, 네거티브이면 0)과 이진 교차 엔트로피 목적 함수를 사용하여 임베딩을 비교하고 점수를 매깁니다.

일반적으로 더 강한 학습 신호를 제공하는 `ContrastiveTensionLossInBatchNegatives`를 이 손실보다 권장합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.

**참고 문헌**

* Semantic Re-Tuning with Contrastive Tension: https://openreview.net/pdf?id=Ov_sMNau-PF
* [비지도 학습 > CT](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/CT/README.html)

**입력**

| 입력 \| 레이블 | |
|---|---|
| (input_A, input_B) 쌍 \| 없음 | |

**관계**

* `ContrastiveTensionLossInBatchNegatives`는 배치 내 네거티브 샘플링을 사용하므로 이 손실보다 더 강한 학습 신호를 제공합니다.

**예제**

때로는 동일하고(포지티브 쌍) 때로는 다른(네거티브 쌍) 입력 쌍으로 이루어진 데이터세트를 사용하는 경우:

```python
import random
from datasets import Dataset
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.losses import ContrastiveTensionDataLoader
from sentence_transformers.sentence_transformer.training_args import SentenceTransformerTrainingArguments
from sentence_transformers.sentence_transformer.trainer import SentenceTransformerTrainer

model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
# The dataset pairs must sometimes contain identical sentences (positive pairs) and sometimes different sentences (negative pairs).
train_dataset = Dataset.from_dict({
    "sentence_A": [
        "It's nice weather outside today.",
        "He drove to work.",
        "It's so sunny.",
    ]
    "sentence_B": [
        "It's nice weather outside today.",
        "He drove to work.",
        "It's so sunny.",
    ]
})
train_loss = ContrastiveTensionLoss(model=model)

args = SentenceTransformerTrainingArguments(
    num_train_epochs=10,
    per_device_train_batch_size=32,
    eval_steps=0.1,
    logging_steps=0.01,
    learning_rate=5e-5,
    save_strategy="no",
    fp16=True,
)
trainer = SentenceTransformerTrainer(model=model, args=args, train_dataset=train_dataset, loss=train_loss)
trainer.train()
```

단일 입력 쌍으로 이루어진 데이터세트를 사용하는 경우:

```python
import random
from datasets import Dataset
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.losses import ContrastiveTensionLoss
from sentence_transformers.sentence_transformer.training_args import SentenceTransformerTrainingArguments
from sentence_transformers.sentence_transformer.trainer import SentenceTransformerTrainer

model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
train_dataset = Dataset.from_dict({
    "text1": [
        "It's nice weather outside today.",
        "He drove to work.",
        "It's so sunny.",
    ]
})
sentences = train_dataset['text1']

def to_ct_pairs(sample, pos_neg_ratio=8):
    pos_neg_ratio = 1 / pos_neg_ratio
    sample["text2"] = sample["text1"] if random.random() < pos_neg_ratio else random.choice(sentences)
    return sample

pos_neg_ratio = 8  # 1 positive pair for 7 negative pairs
train_dataset = train_dataset.map(to_ct_pairs, fn_kwargs={"pos_neg_ratio": pos_neg_ratio})

train_loss = ContrastiveTensionLoss(model=model)

args = SentenceTransformerTrainingArguments(
    num_train_epochs=10,
    per_device_train_batch_size=32,
    eval_steps=0.1,
    logging_steps=0.01,
    learning_rate=5e-5,
    save_strategy="no",
    fp16=True,
)
trainer = SentenceTransformerTrainer(model=model, args=args, train_dataset=train_dataset, loss=train_loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/contrastive_tension.py#L17-L182)


## ContrastiveTensionLossInBatchNegatives


### `ContrastiveTensionLossInBatchNegatives` {#sentence_transformers.sentence_transformer.losses.ContrastiveTensionLossInBatchNegatives}

```python
class sentence_transformers.sentence_transformer.losses.ContrastiveTensionLossInBatchNegatives(
    model: SentenceTransformer,
    scale: float = 20.0,
    similarity_fct=cos_sim,
)
```

기반 클래스: `nn.Module`

이 손실은 레이블 없이 단일 입력만 받습니다. 포지티브 쌍과 네거티브 쌍은 무작위 샘플링으로 자동 생성합니다. 포지티브 쌍은 동일한 입력 두 개로, 네거티브 쌍은 서로 다른 입력 두 개로 구성됩니다. 인코더 모델의 독립적인 사본을 만들어 각 쌍의 첫 번째 입력을 인코딩하는 데 사용합니다. 두 번째 입력은 원래 인코더 모델이 인코딩합니다. `ContrastiveTensionLoss`와 달리 이 손실은 배치 네거티브 샘플링 전략을 사용합니다. 즉, 네거티브 쌍을 배치에서 샘플링합니다. 배치 내 네거티브 샘플링을 사용하면 원래의 `ContrastiveTensionLoss`보다 더 강한 학습 신호를 얻습니다. 성능은 대개 배치 크기가 커질수록 높아집니다.

학습용 [`datasets.Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)에는 텍스트 열이 하나 있어야 합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`scale`**: 유사도 함수의 출력에 이 스케일 값을 곱합니다.
- **`similarity_fct`**: 임베딩 사이의 유사도 함수입니다. 기본값은 cos_sim입니다. 내적으로 설정할 수도 있습니다(이 경우 scale을 1로 설정합니다).

**참고 문헌**

- Semantic Re-Tuning with Contrastive Tension: https://openreview.net/pdf?id=Ov_sMNau-PF
- [비지도 학습 > CT(배치 내 네거티브)](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/CT_In-Batch_Negatives/README.html)

**관계**

* `ContrastiveTensionLoss`는 배치 안에서 네거티브 쌍을 선택하지 않으므로 이 손실보다 학습 신호가 약합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| 단일 입력 | 없음 |

**예제**

```python
from sentence_transformers import SentenceTransformer, losses
from datasets import Dataset

model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')

train_dataset = Dataset.from_dict({
    "sentence": [
       "It's nice weather outside today.",
       "He drove to work.",
       "It's so sunny.",
    ]
})

train_loss = losses.ContrastiveTensionLossInBatchNegatives(model=model)

args = SentenceTransformerTrainingArguments(
    num_train_epochs=10,
    per_device_train_batch_size=32,
    eval_steps=0.1,
    logging_steps=0.01,
    learning_rate=5e-5,
    save_strategy="no",
    fp16=True,
)

trainer = SentenceTransformerTrainer(
    model=model,
    args=args,
    train_dataset=train_dataset,
    loss=train_loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/contrastive_tension.py#L185-L285)


## CoSENTLoss


### `CoSENTLoss` {#sentence_transformers.sentence_transformer.losses.CoSENTLoss}

```python
class sentence_transformers.sentence_transformer.losses.CoSENTLoss(
    model: SentenceTransformer,
    scale: float = 20.0,
    similarity_fct=util.pairwise_cos_sim,
)
```

기반 클래스: `nn.Module`

이 클래스는 CoSENT(Consistent SENTence embedding) 손실을 구현합니다. 각 입력은 입력 쌍(예: 텍스트)과 그 쌍의 기대 유사도 점수를 나타내는 부동소수점 값 레이블로 구성되어야 합니다.

다음 손실 함수를 계산합니다.

`loss = log(1 + sum(exp(scale * (s(k,l) - s(i,j)))))`이며, 여기서 `s`는 `similarity_fct`가 반환하는 점수입니다. 합은 `(i,j)`의 유사도 레이블이 `(k,l)`의 유사도 레이블보다 큰, 배치 안의 모든 입력 쌍의 쌍에 대해 계산합니다.

일화적인 실험에 따르면 이 손실 함수는 `CosineSimilarityLoss`보다 더 강력한 학습 신호를 만들어 수렴이 더 빠르고 최종 모델의 성능도 더 우수합니다. 따라서 어떤 학습 스크립트에서든 `CosineSimilarityLoss`를 CoSENTLoss로 바로 대체할 수 있습니다.

**매개변수**

- **`model`**: SentenceTransformerModel입니다.
- **`similarity_fct`**: 임베딩 간의 쌍별(PAIRWISE) 유사도를 계산하는 함수입니다. 기본값은 `util.pairwise_cos_sim`입니다.
- **`scale`**: 유사도 함수의 출력에 이 스케일 값을 곱합니다. 온도의 역수를 나타냅니다.

**참고 문헌**

- 자세한 내용은 다음을 참고하세요. https://penghao-bdsc.github.io/papers/CoSENT_TASLP2024.pdf

**요구 사항**

- 유사도 함수의 범위에 있는 유사도 점수가 대응하는 입력 쌍. 기본값은 [-1,1]입니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (input_A, input_B) 쌍 | float 유사도 점수 |

**관계**

- `AnglELoss`는 `pairwise_cos_sim` 대신 `pairwise_angle_sim`을 지표로 사용하는 CoSENTLoss입니다.
- `CosineSimilarityLoss`는 CoSENTLoss보다 학습 신호가 약한 것으로 보입니다. 저희 실험에 따르면 CoSENTLoss를 권장합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "sentence1": ["It's nice weather outside today.", "He drove to work."],
    "sentence2": ["It's so sunny.", "She walked to the store."],
    "score": [1.0, 0.3],
})
loss = losses.CoSENTLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/cosent.py#L14-L143)


## AnglELoss


### `AnglELoss` {#sentence_transformers.sentence_transformer.losses.AnglELoss}

```python
class sentence_transformers.sentence_transformer.losses.AnglELoss(
    model: SentenceTransformer,
    scale: float = 20.0,
)
```

기반 클래스: `CoSENTLoss`

이 클래스는 AnglE(Angle Optimized) 손실을 구현합니다. 이 손실은 다음 문제를 해결하도록 `CoSENTLoss`를 수정한 것입니다. 코사인 함수의 기울기는 파형의 꼭대기나 바닥에 가까워질수록 0에 가까워집니다. 이는 최적화 과정을 방해할 수 있으므로, AnglE는 이 효과를 완화하기 위해 복소 공간에서 각도 차이를 최적화할 것을 제안합니다.

각 입력은 텍스트 쌍과 그 쌍의 기대 유사도 점수를 나타내는 부동소수점 값 레이블로 구성되어야 합니다. 또는 앵커, 포지티브, 하나 이상의 네거티브로 구성된 트리플렛이나 n-튜플 입력도 처리할 수 있으며, 이 입력은 포지티브 쌍의 레이블이 1이고 네거티브의 레이블이 0인 쌍별 비교로 변환됩니다.

다음 손실 함수를 계산합니다.

`loss = log(1 + sum(exp(scale * (s(k,l) - s(i,j)))))`이며, `s`는 `pairwise_angle_sim`이 반환하는 점수입니다. 합은 배치에서 `(i,j)`의 유사도 레이블이 `(k,l)`의 유사도 레이블보다 큰 모든 입력 쌍의 짝에 대해 계산합니다. 이는 `CoSENTLoss`와 같은 목적 함수이며 유사도 함수만 다릅니다.

!!! note

    이 구현은 저자의 [참조 코드](https://github.com/SeanLee97/AnglE/blob/5155458cfa6f7fbc7a8a19a66960cd86eadfd534/angle_emb/loss.py)를 따릅니다. 게재된 논문의 식 3은 뺄셈 순서를 반대로 하여 각도 목적 함수를 표기합니다. `pairwise_angle_sim`이 반환하는 점수는 일반적인 기하학적 각도가 아닙니다. [#3368의 논의](https://github.com/huggingface/sentence-transformers/issues/3368)를 참고하세요.

원래 논문에서처럼 이 손실을 `MultipleNegativesRankingLoss`와 함께 사용하는 것을 권장합니다.

**매개변수**

- **`model`**: SentenceTransformerModel입니다.
- **`scale`**: 유사도 함수의 출력에 이 스케일 값을 곱합니다. 온도의 역수를 나타냅니다.

**참고 문헌**

- 자세한 내용은 https://huggingface.co/papers/2309.12871 을 참고하세요.

**요구 사항**

- 유사도 함수의 범위에 있는 유사도 점수가 대응하는 입력 쌍. 기본값은 [-1,1]입니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (input_A, input_B) 쌍 | float 유사도 점수 |
| (anchor, positive, negative) 트리플렛 | 없음 |
| (anchor, positive, negative_1, ..., negative_n) | 없음 |

**관계**

- `CoSENTLoss`는 `pairwise_angle_sim` 대신 `pairwise_cos_sim`을 지표로 사용하는 AnglELoss입니다.
- `CosineSimilarityLoss`는 `CoSENTLoss`나 `AnglELoss`보다 학습 신호가 약한 것으로 보입니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "sentence1": ["It's nice weather outside today.", "He drove to work."],
    "sentence2": ["It's so sunny.", "She walked to the store."],
    "score": [1.0, 0.3],
})
loss = losses.AnglELoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/angle.py#L10-L129)


## CosineSimilarityLoss

<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/SBERT_Siamese_Network.png" alt="SBERT Siamese Network Architecture" width="250"/>

문장 쌍마다 문장 A와 문장 B를 네트워크에 통과시켜 임베딩 *u*와 *v*를 얻습니다. 이 임베딩의 유사도를 코사인 유사도로 계산하고, 그 결과를 정답 유사도 점수와 비교합니다.

이를 통해 문장의 유사도를 인식하도록 네트워크를 파인튜닝할 수 있습니다.


### `CosineSimilarityLoss` {#sentence_transformers.sentence_transformer.losses.CosineSimilarityLoss}

```python
class sentence_transformers.sentence_transformer.losses.CosineSimilarityLoss(
    model: SentenceTransformer,
    loss_fct: nn.Module = nn.MSELoss(),
    cos_score_transformation: nn.Module = nn.Identity(),
)
```

기반 클래스: `nn.Module`

CosineSimilarityLoss의 입력은 두 개의 입력(예: 텍스트)과 부동소수점 레이블로 구성되어야 합니다. 벡터 `u = model(input_A)`와 `v = model(input_B)`를 계산하고 둘 사이의 코사인 유사도를 측정합니다. 기본적으로 손실 `||input_label - cos_score_transformation(cosine_sim(u,v))||_2`를 최소화합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`loss_fct`**: `cosine_similarity(u, v)`를 input_label과 비교하는 데 사용할 pytorch 손실 함수입니다. 기본적으로 MSE를 사용합니다. ``||input_label - cosine_sim(u, v)||_2``
- **`cos_score_transformation`**: cos_score_transformation 함수를 cosine_similarity 위에 적용합니다. 기본적으로 항등 함수를 사용합니다(즉, 변화가 없습니다).

**참고 문헌**

- [학습 예제 > 시맨틱 텍스트 유사도](../../../examples/sentence_transformer/training/sts/README.md)

**요구 사항**

1. `[0, 1]` 범위의 유사도 점수가 대응하는 입력 쌍

**입력**

| 입력 | 레이블 |
|---|---|
| (input_A, input_B) 쌍 | float 유사도 점수 |

**관계**

- `CoSENTLoss`는 CosineSimilarityLoss보다 학습 신호가 강한 것으로 보입니다. 저희 실험에 따르면 CoSENTLoss를 권장합니다.
- `AnglELoss`는 `pairwise_cos_sim` 대신 `pairwise_angle_sim`을 지표로 사용하는 `CoSENTLoss`입니다. 이 손실도 CosineSimilarityLoss보다 학습 신호가 강합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "sentence1": ["It's nice weather outside today.", "He drove to work."],
    "sentence2": ["It's so sunny.", "She walked to the store."],
    "score": [1.0, 0.3],
})
loss = losses.CosineSimilarityLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/cosine_similarity.py#L14-L108)


## DenoisingAutoEncoderLoss


### `DenoisingAutoEncoderLoss` {#sentence_transformers.sentence_transformer.losses.DenoisingAutoEncoderLoss}

```python
class sentence_transformers.sentence_transformer.losses.DenoisingAutoEncoderLoss(
    model: SentenceTransformer,
    decoder_name_or_path: str | None = None,
    tie_encoder_decoder: bool = True,
)
```

기반 클래스: `nn.Module`

이 손실은 손상된 입력과 그에 해당하는 원본 입력의 쌍을 입력으로 받습니다. 학습 중에 디코더는 인코딩된 임베딩에서 원본 입력을 재구성합니다. 여기서 'decoder_name_or_path' 인수는 디코더로 사용할 (Hugging Face가 지원하는) 사전 학습된 모델을 나타냅니다. 디코딩 과정이 포함되므로 디코더에는 (Hugging Face Transformers의 맥락에서) XXXLMHead라는 클래스가 있어야 합니다. 'tie_encoder_decoder' 플래그는 인코더와 디코더의 학습 가능한 매개변수를 묶을지 여부를 나타냅니다. 이렇게 묶으면 필요한 메모리양을 제한하면서 모델 성능에도 이로운 것으로 나타났습니다. 'tie_encoder_decoder' 플래그는 인코더와 디코더의 아키텍처가 같은 경우에만 동작합니다.

데이터 생성 과정(즉, '손상' 과정)은 이미 `DenoisingAutoEncoderDataset`에 구현되어 있으므로 일반 입력만 제공하면 됩니다.

**매개변수**

- **`model`** (`SentenceTransformer`): SentenceTransformer 모델입니다.
- **`decoder_name_or_path`** (`str, optional`): 디코더를 초기화할 모델 이름 또는 경로입니다(Hugging Face의 Transformers와 호환). 기본값은 None입니다.
- **`tie_encoder_decoder`** (`bool`): 인코더와 디코더의 학습 가능한 매개변수를 묶을지 여부입니다. 기본값은 True입니다.

**참고 문헌**

* TSDAE 논문: https://huggingface.co/papers/2104.06979
* [비지도 학습 > TSDAE](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/TSDAE/README.html)

**요구 사항**

1. 디코더에는 (Hugging Face Transformers의 맥락에서) XXXLMHead라는 클래스가 있어야 합니다.
2. 큰 말뭉치를 사용해야 합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (damaged_input, original_input) 쌍 | 없음 |
| `DenoisingAutoEncoderDataset`을 거친 입력 | 없음 |

**예제**

```python
import random
from datasets import Dataset
from nltk import word_tokenize
from nltk.tokenize.treebank import TreebankWordDetokenizer
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.losses import DenoisingAutoEncoderLoss
from sentence_transformers.sentence_transformer.trainer import SentenceTransformerTrainer

model_name = "google-bert/bert-base-cased"
model = SentenceTransformer(model_name)

def noise_transform(batch, del_ratio=0.6):
    texts = batch["text"]
    noisy_texts = []
    for text in texts:
        words = word_tokenize(text)
        n = len(words)
        if n == 0:
            noisy_texts.append(text)
            continue

        kept_words = [word for word in words if random.random() < del_ratio]
        # Guarantee that at least one word remains
        if len(kept_words) == 0:
            noisy_texts.append(random.choice(words))
            continue

        noisy_texts.append(TreebankWordDetokenizer().detokenize(kept_words))
    return {"noisy": noisy_texts, "text": texts}

train_sentences = [
    "First training sentence", "Second training sentence", "Third training sentence", "Fourth training sentence",
]

train_dataset = Dataset.from_dict({"text": train_sentences})
train_dataset.set_transform(transform=lambda batch: noise_transform(batch), columns=["text"], output_all_columns=True)
train_loss = DenoisingAutoEncoderLoss(model, decoder_name_or_path=model_name, tie_encoder_decoder=True)
trainer = SentenceTransformerTrainer(model=model, train_dataset=train_dataset, loss=train_loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/denoising_auto_encoder.py#L37-L237)


## GISTEmbedLoss


### `GISTEmbedLoss` {#sentence_transformers.sentence_transformer.losses.GISTEmbedLoss}

```python
class sentence_transformers.sentence_transformer.losses.GISTEmbedLoss(
    model: SentenceTransformer,
    guide: SentenceTransformer,
    temperature: float = 0.01,
    margin_strategy: Literal['absolute', 'relative'] = 'absolute',
    margin: float = 0.0,
    contrast_anchors: bool = True,
    contrast_positives: bool = True,
    gather_across_devices: bool = False,
)
```

기반 클래스: `nn.Module`

이 손실은 GISTEmbed 알고리즘으로 SentenceTransformer 모델을 학습하는 데 사용합니다. 모델과 가이드 모델을 입력으로 받고, 가이드 모델을 사용하여 배치 내 네거티브 샘플 선택을 안내합니다. 손실을 계산하는 데 코사인 유사도를 사용하며, 온도 매개변수를 사용하여 코사인 유사도의 크기를 조정합니다.

포지티브와 지나치게 유사한 어려운 네거티브를 버리기 위해 여러 거짓 네거티브 필터링 전략을 적용할 수 있습니다. 다음 두 전략을 지원합니다.

- "absolute": 유사도 점수가 `positive_score - margin`보다 큰 네거티브를 버립니다.
- "relative": 유사도 점수가 `positive_score - abs(positive_score) * margin`보다 큰 네거티브를 버립니다.

**매개변수**

- **`model`**: `transformers` 모델을 기반으로 하는 SentenceTransformer 모델입니다.
- **`guide`**: 배치 내 네거티브 샘플 선택을 안내할 SentenceTransformer 모델입니다.
- **`temperature`**: 코사인 유사도의 크기를 조정하는 온도 매개변수입니다. `MultipleNegativesRankingLoss`의 `scale` 매개변수의 역수입니다.
- **`margin_strategy`**: 거짓 네거티브 필터링에 사용하는 전략입니다. {"absolute", "relative"} 중 하나입니다.
- **`margin`**: 네거티브를 필터링하는 마진 값입니다. 기본값은 0.0이며, "absolute" 전략과 함께 사용하면 쿼리와의 유사도가 포지티브보다 높은 네거티브만 제거합니다.
- **`contrast_anchors`**: True이면 손실 계산에 앵커-앵커 쌍을 포함하여 앵커의 임베딩을 서로 더 멀리 떨어뜨립니다. 원래 GISTEmbed 논문에 따라 기본값은 True입니다.
- **`contrast_positives`**: True이면 손실 계산에 포지티브-포지티브 쌍을 포함하여 포지티브의 임베딩을 서로 더 멀리 떨어뜨립니다. 원래 GISTEmbed 논문에 따라 기본값은 True이지만, 일부 검색 작업에서는 False로 설정하면 더 나은 결과를 얻을 수 있습니다.
- **`gather_across_devices`**: True이면 손실을 계산하기 전에 모든 장치의 임베딩을 모읍니다. 배치 크기를 더 크게 할 수 있으므로 여러 GPU로 학습할 때 권장하지만, 통신 오버헤드 때문에 학습이 느려질 수 있고 메모리 부족 오류가 발생할 가능성이 있습니다.

**참고 문헌**

- 자세한 내용은 다음을 참고하세요. https://huggingface.co/papers/2402.16829

**요구 사항**

1. (anchor, positive, negative) 트리플렛
2. (anchor, positive) 쌍

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive, negative) 트리플렛 | 없음 |
| (anchor, positive) 쌍 | 없음 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.

**관계**

- `MultipleNegativesRankingLoss`는 이 손실과 비슷하지만, 배치 내 네거티브 샘플 선택을 안내하는 가이드 모델을 사용하지 않습니다. `GISTEmbedLoss`는 약간의 학습 오버헤드를 대가로 더 강한 학습 신호를 제공합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
guide = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
loss = losses.GISTEmbedLoss(model, guide)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/gist_embed.py#L16-L273)


## CachedGISTEmbedLoss


### `CachedGISTEmbedLoss` {#sentence_transformers.sentence_transformer.losses.CachedGISTEmbedLoss}

```python
class sentence_transformers.sentence_transformer.losses.CachedGISTEmbedLoss(
    model: SentenceTransformer,
    guide: SentenceTransformer,
    temperature: float = 0.01,
    mini_batch_size: int = 32,
    mini_batch_num_tokens: int | None = None,
    show_progress_bar: bool = False,
    margin_strategy: Literal['absolute', 'relative'] = 'absolute',
    margin: float = 0.0,
    contrast_anchors: bool = True,
    contrast_positives: bool = True,
    gather_across_devices: bool = False,
)
```

기반 클래스: `nn.Module`

이 손실은 `GISTEmbedLoss`와 `CachedMultipleNegativesRankingLoss`를 결합한 것입니다. 일반적으로 `MultipleNegativesRankingLoss`는 더 나은 성능을 얻으려면 더 큰 배치 크기가 필요합니다. `GISTEmbedLoss`는 배치 내 네거티브 샘플 선택에 가이드 모델을 사용하므로 `MultipleNegativesRankingLoss`보다 더 강한 학습 신호를 제공합니다. 한편 `CachedMultipleNegativesRankingLoss`는 계산을 임베딩과 손실 계산의 두 단계로 나누고 두 단계 모두 미니 배치로 확장할 수 있게 하여 배치 크기를 키울 수 있게 합니다(https://huggingface.co/papers/2101.06983).

`GISTEmbedLoss`의 가이드 선택과 `CachedMultipleNegativesRankingLoss`의 그레이디언트 캐시를 결합하면, `GISTEmbedLoss`에 견줄 만한 성능 수준을 유지하면서 메모리 사용량을 줄일 수 있습니다.

포지티브와 지나치게 유사한 어려운 네거티브를 버리기 위해 여러 거짓 네거티브 필터링 전략을 적용할 수 있습니다. 다음 두 전략을 지원합니다.

- "absolute": 유사도 점수가 `positive_score - margin`보다 큰 네거티브를 버립니다.
- "relative": 유사도 점수가 `positive_score - abs(positive_score) * margin`보다 큰 네거티브를 버립니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`guide`**: 배치 내 네거티브 샘플 선택을 안내할 SentenceTransformer 모델입니다.
- **`temperature`**: 코사인 유사도의 크기를 조정하는 온도 매개변수입니다.
- **`mini_batch_size`**: 순전파의 미니 배치 크기로, 학습과 평가 중에 실제로 사용하는 메모리 양을 나타냅니다. 미니 배치 크기가 클수록 학습이 빠르지만 메모리를 더 많이 사용합니다. GPU 메모리가 허용하는 한 크게 설정하는 것이 좋습니다. 기본값은 32입니다.
- **`mini_batch_num_tokens`**: 설정하면 임베딩 미니 배치를 `mini_batch_size`개의 시퀀스 대신 (패딩을 제외한) 총 토큰 수를 기준으로 채우므로, 길이가 다양한 데이터에서 학습 속도가 빨라집니다. 입력 평탄화를 사용하는 플래시 어텐션처럼 패딩에 대한 연산을 피하는 모델에서 가장 효과적입니다. 자세한 내용은 추론 속도 높이기 문서를 참고하세요.
- **`show_progress_bar`**: True이면 학습 중에 미니 배치의 진행률 표시줄을 표시합니다. 기본값은 False입니다.
- **`margin_strategy`**: 거짓 네거티브 필터링에 사용하는 전략입니다. {"absolute", "relative"} 중 하나입니다.
- **`margin`**: 네거티브를 필터링하는 마진 값입니다. 기본값은 0.0이며, "absolute" 전략과 함께 사용하면 쿼리와의 유사도가 포지티브보다 높은 네거티브만 제거합니다.
- **`contrast_anchors`**: True이면 손실 계산에 앵커-앵커 쌍을 포함하여 앵커의 임베딩을 서로 더 멀리 떨어뜨립니다. 원래 GISTEmbed 논문에 따라 기본값은 True입니다.
- **`contrast_positives`**: True이면 손실 계산에 포지티브-포지티브 쌍을 포함하여 포지티브의 임베딩을 서로 더 멀리 떨어뜨립니다. 원래 GISTEmbed 논문에 따라 기본값은 True이지만, 일부 검색 작업에서는 False로 설정하면 더 나은 결과를 얻을 수 있습니다.
- **`gather_across_devices`**: True이면 손실을 계산하기 전에 모든 장치의 임베딩을 모읍니다. 배치 크기를 더 크게 할 수 있으므로 여러 GPU로 학습할 때 권장하지만, 통신 오버헤드 때문에 학습이 느려질 수 있고 메모리 부족 오류가 발생할 가능성이 있습니다.

**참고 문헌**

- Efficient Natural Language Response Suggestion for Smart Reply, 4.4절: https://huggingface.co/papers/1705.00652
- Scaling Deep Contrastive Learning Batch Size under Memory Limited Setup: https://huggingface.co/papers/2101.06983
- GISTEmbed: Guided In-sample Selection of Training Negatives for Text Embedding Fine-tuning https://huggingface.co/papers/2402.16829

**요구 사항**

1. (anchor, positive) 쌍 또는 (anchor, positive, negative 쌍)
2. 성능을 높이려면 큰 배치 크기로 사용해야 하지만, `MultipleNegativesRankingLoss`보다 학습 시간이 깁니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive) 쌍 | 없음 |
| (anchor, positive, negative) 트리플렛 | 없음 |
| (anchor, positive, negative_1, ..., negative_n) | 없음 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.

**관계**

- `GISTEmbedLoss`와 동등하지만, 캐싱을 통해 훨씬 큰 배치 크기를 사용할 수 있습니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
guide = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
loss = losses.CachedGISTEmbedLoss(
    model,
    guide,
    mini_batch_size=64,
    margin_strategy="absolute",   # or "relative" (e.g., margin=0.05 for max. 95% of positive similarity)
    margin=0.1
)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/cached_gist_embed.py#L25-L433)


## GlobalOrthogonalRegularizationLoss


### `GlobalOrthogonalRegularizationLoss` {#sentence_transformers.sentence_transformer.losses.GlobalOrthogonalRegularizationLoss}

```python
class sentence_transformers.sentence_transformer.losses.GlobalOrthogonalRegularizationLoss(
    model: SentenceTransformer,
    similarity_fct=cos_sim,
    mean_weight: float | None = 1.0,
    second_moment_weight: float | None = 1.0,
    aggregation: Literal['mean', 'sum'] = 'mean',
)
```

기반 클래스: `nn.Module`

서로 관련 없는 입력 사이의 높은 평균 유사도와 유사도의 높은 2차 모멘트에 페널티를 주어 임베딩이 임베딩 공간에 잘 분포하도록 유도하는 전역 직교 정규화(Global Orthogonal Regularization, GOR) 손실입니다.

이 손실은 두 항으로 구성됩니다.

1. 평균 항: 관련 없는 임베딩 사이의 평균 유사도가 높으면 페널티를 줍니다.
2. 2차 모멘트 항: 유사도의 2차 모멘트가 높으면 페널티를 줍니다.

2차 모멘트가 높다는 것은 일부 임베딩의 유사도가 매우 높다는 뜻이며, 임베딩 공간의 특정 영역에 군집하거나 집중되어 있음을 시사합니다. 2차 모멘트가 낮다는 것은 유사도가 더 균일하게 분포한다는 뜻입니다.

이 손실은 각 입력 열(예: 쿼리와 문서)에 대해 독립적으로 호출되며, 평균 또는 합 집계를 사용하여 결과를 결합합니다. 따라서 어떤 데이터세트 구성(예: 단일 입력, 쌍, 트리플렛 등)에서도 이 손실을 사용할 수 있습니다.

이 손실은 `MultipleNegativesRankingLoss` 같은 주 손실 함수와 결합하는 것을 권장합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`similarity_fct`**: 임베딩 사이의 유사도를 계산하는 함수입니다(기본값: 코사인 유사도).
- **`mean_weight`**: 평균 항 손실 성분의 가중치입니다. None 또는 0을 사용하여 이 항을 비활성화할 수 있습니다(기본값: 1.0).
- **`second_moment_weight`**: 2차 모멘트 항 손실 성분의 가중치입니다. None 또는 0을 사용하여 이 항을 비활성화할 수 있습니다(기본값: 1.0).
- **`aggregation`**: 입력 열 사이의 손실을 결합하는 방법입니다. "mean" 또는 "sum"입니다(기본값: "mean"). EmbeddingGemma 논문은 "sum"을 사용합니다.

**참고 문헌**

- 자세한 내용은 <https://huggingface.co/papers/1708.06320> 또는 <https://huggingface.co/papers/2509.20354>를 참고하세요. 후자의 논문은 `mean_weight=0.0`과 `aggregation="sum"`을 사용한 GOR에 해당하는 방식을 사용합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| 임의 | 없음 |

**예제**

```python
import torch
from datasets import Dataset
from torch import Tensor
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer
from sentence_transformers.sentence_transformer.losses import GlobalOrthogonalRegularizationLoss, MultipleNegativesRankingLoss
from sentence_transformers.util import cos_sim

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})

class InfoNCEGORLoss(torch.nn.Module):
    def __init__(self, model: SentenceTransformer, similarity_fct=cos_sim, scale=20.0) -> None:
        super().__init__()
        self.model = model
        self.info_nce_loss = MultipleNegativesRankingLoss(model, similarity_fct=similarity_fct, scale=scale)
        self.gor_loss = GlobalOrthogonalRegularizationLoss(model, similarity_fct=similarity_fct)

    def forward(self, sentence_features: list[dict[str, Tensor]], labels: Tensor | None = None) -> Tensor:
        embeddings = [self.model(sentence_feature)["sentence_embedding"] for sentence_feature in sentence_features]
        info_nce_loss: dict[str, Tensor] = {
            "info_nce": self.info_nce_loss.compute_loss_from_embeddings(embeddings, labels)
        }
        gor_loss: dict[str, Tensor] = self.gor_loss.compute_loss_from_embeddings(embeddings, labels)
        return {**info_nce_loss, **gor_loss}

loss = InfoNCEGORLoss(model)
trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

또는 다중 작업 학습을 사용하여 두 손실로 함께 학습할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer
from sentence_transformers.sentence_transformer.losses import GlobalOrthogonalRegularizationLoss, MultipleNegativesRankingLoss
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
mnrl_loss = MultipleNegativesRankingLoss(model)
gor_loss = GlobalOrthogonalRegularizationLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset={"main": train_dataset, "gor": train_dataset},
    loss={"main": mnrl_loss, "gor": gor_loss},
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/global_orthogonal_regularization.py#L14-L221)


## EmbedDistillLoss


### `EmbedDistillLoss` {#sentence_transformers.sentence_transformer.losses.EmbedDistillLoss}

```python
class sentence_transformers.sentence_transformer.losses.EmbedDistillLoss(
    model: SentenceTransformer,
    distance_metric: Literal['mse', 'l2', 'cosine'] = 'cosine',
    projection_dim: int | None = None,
)
```

기반 클래스: `nn.Module`

학생 모델의 임베딩과 미리 계산한 교사 임베딩(레이블로 전달) 사이의 임베딩 증류 손실을 계산합니다. 배치의 각 입력 텍스트 열에 대해, 선택한 거리 지표로 학생의 임베딩을 교사 임베딩과 비교하고 열별 손실의 평균을 냅니다.

이는 EmbedDistill 논문(식 7/8)의 임베딩 일치 구성 요소입니다. 설계상 오프라인 전용입니다. 사용자가 (올바른 교사 프롬프트, 설정 등을 사용하여) 교사 임베딩을 미리 계산하고 데이터세트의 `label` 열에 저장합니다.

**매개변수**

- **`model`**: 학습할 학생 SentenceTransformer 모델입니다.
- **`distance_metric`**: 학생 임베딩과 교사 임베딩을 비교하는 방법입니다. `"cosine"`(1 - cosine_similarity, 유계), `"l2"`(유클리드 거리, EmbedDistill 논문에서 사용한 지표), `"mse"`(평균 제곱 오차) 중 하나입니다. 기본값은 `"cosine"`입니다.
- **`projection_dim`**: 설정하면 거리를 계산하기 전에 학생 임베딩을 교사의 임베딩 공간으로 매핑하는 학습 가능한 `nn.Linear(student_dim, projection_dim)`을 추가합니다. 학생과 교사의 임베딩 차원이 다를 때 사용하세요. 투영 계층은 손실에 속하며 학생과 함께 학습됩니다. 기본적으로 저장된 모델과 함께 저장되지 않습니다. 다단계 학습 등에서 여러 실행에 걸쳐 재사용하려면 `save_projection` / `load_projection`을 사용하세요. 기본값은 None(투영 없음)입니다.

**참고 문헌**

- EmbedDistill: A Geometric Knowledge Distillation for Information Retrieval: https://huggingface.co/papers/2301.12005
- [학습 > 모델 증류](../../../examples/sentence_transformer/training/distillation/README.md)

**요구 사항**

1. `label` 열에 저장된 미리 계산한 교사 임베딩. 텍스트 열이 하나이면 형상은 `(batch_size, teacher_dim)`입니다. 텍스트 열이 여러 개이고 열별 교사 임베딩이 있으면 형상은 `(batch_size, num_columns, teacher_dim)`입니다. 텍스트 열이 여러 개인데 레이블이 2차원이면 브로드캐스팅합니다(모든 열이 같은 교사 임베딩을 목표로 하며, 다국어 증류에 유용합니다).

**입력**

| 입력 | 레이블 |
|---|---|
| 입력 | 교사 임베딩 `(batch_size, teacher_dim)` |
| input_1, input_2, ..., input_N input_1, input_2, ..., input_N | 교사 임베딩 `(batch_size, N, teacher_dim)` 교사 임베딩 `(batch_size, teacher_dim)` |

**관계**

- `MSELoss`는 `distance_metric="mse"`로 고정한 서브클래스입니다. 교사와 차원이 같은 모델로 증류할 때(전형적인 단일 언어에서 다국어로의 구성) 사용하세요.
- `MarginMSELoss`와 `DistillKLDivLoss`는 임베딩 일치가 아니라 *점수 기반* 증류를 수행합니다. 교사 임베딩이 아니라 교사의 유사도 점수를 증류합니다.

**예제**

단일 텍스트 열의 교사 임베딩을 미리 계산한 다음 학습합니다.

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

student_model = SentenceTransformer("microsoft/mpnet-base")
teacher_model = SentenceTransformer("all-mpnet-base-v2")

train_dataset = Dataset.from_dict({
    "sentence": ["It's nice weather outside today.", "He drove to work."],
})

def add_teacher_embeddings(batch):
    return {"label": teacher_model.encode(batch["sentence"]).tolist()}

train_dataset = train_dataset.map(add_teacher_embeddings, batched=True)

loss = losses.EmbedDistillLoss(student_model, distance_metric="cosine")

trainer = SentenceTransformerTrainer(
    model=student_model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

열별 교사 임베딩(예: 쿼리 + 포지티브):

```python
import numpy as np
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

student_model = SentenceTransformer("microsoft/mpnet-base")
teacher_model = SentenceTransformer("all-mpnet-base-v2")

train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})

def add_teacher_embeddings(batch):
    anchor_emb = teacher_model.encode(batch["anchor"], prompt_name="query")
    positive_emb = teacher_model.encode(batch["positive"], prompt_name="document")
    return {"label": np.stack([anchor_emb, positive_emb], axis=1).tolist()}

train_dataset = train_dataset.map(add_teacher_embeddings, batched=True)

loss = losses.EmbedDistillLoss(student_model, distance_metric="cosine")
```

차원이 다른 모델 사이의 증류(학생 384, 교사 1024):

```python
loss = losses.EmbedDistillLoss(
    student_model,            # outputs 384-dim
    distance_metric="cosine",
    projection_dim=1024,      # teacher dim
)
```

2단계 학습(1단계의 투영을 2단계에서 재사용):

```python
# Stage 1
loss_stage1 = losses.EmbedDistillLoss(
    student_model,
    distance_metric="cosine",
    projection_dim=1024,
)
# ... train ...
loss_stage1.save_projection("output/projection.safetensors")

# Stage 2
loss_stage2 = losses.EmbedDistillLoss(
    student_model,
    distance_metric="cosine",
    projection_dim=1024,
)
loss_stage2.load_projection("output/projection.safetensors")
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/embed_distill.py#L16-L302)


## MSELoss


### `MSELoss` {#sentence_transformers.sentence_transformer.losses.MSELoss}

```python
class sentence_transformers.sentence_transformer.losses.MSELoss(
    model: SentenceTransformer,
    projection_dim: int | None = None,
)
```

기반 클래스: `EmbedDistillLoss`

학생의 임베딩과 미리 계산한 목표 임베딩(레이블로 전달) 사이의 MSE 손실을 계산합니다. *Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation*에서 설명한 대로 임베딩을 새로운 언어로 확장하는 데 사용합니다.

`MSELoss`는 `distance_metric="mse"`로 고정한 `EmbedDistillLoss`의 얇은 서브클래스입니다. 열별 거리 축약, 선택적 투영, 레이블 형상 규약은 공유하는 부모 클래스가 처리합니다.

예제는 언어 모델을 새로운 언어로 확장하는 방법을 다루는 [증류 문서](../../../examples/sentence_transformer/training/distillation/README.md)를 참고하세요.

**매개변수**

- **`model`**: 학습할 학생 SentenceTransformer 모델입니다.
- **`projection_dim`**: 설정하면 MSE를 계산하기 전에 학생 임베딩을 교사의 임베딩 공간으로 매핑하는 학습 가능한 `nn.Linear(student_dim, projection_dim)`을 추가합니다. 학생과 교사의 임베딩 차원이 다를 때 사용하세요. 투영 계층은 손실에 속하며 학생과 함께 학습됩니다. 여러 실행에 걸쳐 재사용하려면 `save_projection` / `load_projection`을 사용하세요. 기본값은 None(투영 없음)입니다.

**참고 문헌**

- Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation: https://huggingface.co/papers/2004.09813
- [학습 > 모델 증류](../../../examples/sentence_transformer/training/distillation/README.md)
- [학습 > 다국어 모델](../../../examples/sentence_transformer/training/multilingual/README.md)

**요구 사항**

1. `label` 열에 저장된 미리 계산한 교사 임베딩. 텍스트 열이 하나이면 형상은 `(batch_size, teacher_dim)`입니다. 텍스트 열이 여러 개이고 열별 교사 임베딩이 있으면 형상은 `(batch_size, num_columns, teacher_dim)`입니다. 텍스트 열이 여러 개인데 레이블이 2차원이면 브로드캐스팅합니다(모든 열이 같은 교사 임베딩을 목표로 하며, 다국어 증류에 유용합니다).

**입력**

| 입력 | 레이블 |
|---|---|
| 입력 | 교사 임베딩 `(batch_size, teacher_dim)` |
| input_1, input_2, ..., input_N input_1, input_2, ..., input_N | 교사 임베딩 `(batch_size, N, teacher_dim)` 교사 임베딩 `(batch_size, teacher_dim)` |

**관계**

- `EmbedDistillLoss`는 부모 클래스입니다. MSE가 아닌 거리 지표(예: `"cosine"` 또는 `"l2"`)를 선택하거나 열별 교사 임베딩을 제공하려면 이 클래스를 직접 사용하세요.
- `MarginMSELoss`는 형태가 동등하지만 (anchor, positive) 쌍과 (anchor, negative) 쌍 사이의 *점수 마진*을 증류합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

student_model = SentenceTransformer("microsoft/mpnet-base")
teacher_model = SentenceTransformer("sentence-transformers/all-mpnet-base-v2")
train_dataset = Dataset.from_dict({
    "english": ["The first sentence",  "The second sentence", "The third sentence",  "The fourth sentence"],
    "french": ["La première phrase",  "La deuxième phrase", "La troisième phrase",  "La quatrième phrase"],
})

def compute_labels(batch):
    return {
        "label": teacher_model.encode(batch["english"])
    }

train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.MSELoss(student_model)

trainer = SentenceTransformerTrainer(
    model=student_model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/mse.py#L10-L113)


## MarginMSELoss


### `MarginMSELoss` {#sentence_transformers.sentence_transformer.losses.MarginMSELoss}

```python
class sentence_transformers.sentence_transformer.losses.MarginMSELoss(
    model: SentenceTransformer,
    similarity_fct=pairwise_dot_score,
)
```

기반 클래스: `nn.Module`

예측 마진 `sim(Query, Pos) - sim(Query, Neg)`와 정답 마진 `gold_sim(Query, Pos) - gold_sim(Query, Neg)` 사이의 MSE 손실을 계산합니다. 기본적으로 sim()은 내적입니다. gold_sim은 보통 교사 모델의 유사도 점수입니다.

[`MultipleNegativesRankingLoss`](#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)와 달리 두 문서가 엄격하게 포지티브와 네거티브일 필요는 없습니다. 주어진 쿼리에 대해 둘 다 관련이 있거나 둘 다 관련이 없을 수도 있습니다. 이는 MultipleNegativesRankingLoss에 비해 MarginMSELoss가 갖는 장점일 수 있지만, MarginMSELoss는 학습이 훨씬 느리다는 점에 유의하세요. MultipleNegativesRankingLoss에서 배치 크기가 64이면 쿼리 하나를 문서 128개와 비교합니다. MarginMSELoss에서는 쿼리 하나를 문서 두 개와만 비교합니다. MarginMSELoss에 네거티브를 여러 개 사용할 수도 있지만 학습은 더욱 느려집니다.

**매개변수**

- **`model`**: SentenceTransformerModel입니다.
- **`similarity_fct`**: 사용할 유사도 함수입니다.

**참고 문헌**

- 자세한 내용은 https://huggingface.co/papers/2010.02666 을 참고하세요.
- [학습 예제 > MS MARCO](../../../examples/sentence_transformer/training/ms_marco/README.md)
- [비지도 학습 > 도메인 적응](../../../examples/sentence_transformer/domain_adaptation/README.md)

**요구 사항**

1. (query, document_one, document_two) 트리플렛 또는 (query, positive, negative_1, ..., negative_n)
2. 일반적으로 지식 증류 구성에서 파인튜닝된 교사 M과 함께 사용합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (query, document_one, document_two) 트리플렛 | M(query, document_one) - M(query, document_two) |
| (query, document_one, document_two) 트리플렛 | [M(query, document_one), M(query, document_two)] |
| (query, positive, negative_1, ..., negative_n) | [M(query, positive) - M(query, negative_i) for i in 1..n] |
| (query, positive, negative_1, ..., negative_n) | [M(query, positive), M(query, negative_1), ..., M(query, negative_n)] |

**관계**

- `MSELoss`는 이 손실과 비슷하지만, 네거티브 쌍을 통한 마진을 사용하지 않습니다.

**예제**

정답 레이블을 사용하는 경우, 예를 들어 입력에 대한 확정된 점수가 있는 경우입니다. 모델이 "품질"이 비슷한 입력을 서로 가깝게 임베딩하기를 원한다고 가정해 보겠습니다. "text1"의 품질이 5점 만점에 5점, "text2"의 품질이 5점 만점에 1점, "text3"의 품질이 5점 만점에 3점이라면, 쌍의 유사도를 품질 점수의 차이로 정의할 수 있습니다. 따라서 "text1"과 "text2" 사이의 유사도는 4이고, "text1"과 "text3" 사이의 유사도는 2입니다. 이를 "교사 모델"로 사용하면 레이블은 similarity("text1", "text2") - similarity("text1", "text3") = 4 - 2 = 2가 됩니다.

양수 값은 첫 번째 문서가 두 번째 문서보다 쿼리와 더 비슷함을 나타내고, 음수 값은 그 반대를 나타냅니다.

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "text1": ["It's nice weather outside today.", "He drove to work."],
    "text2": ["It's so sunny.", "He took the car to work."],
    "text3": ["It's very sunny.", "She walked to the store."],
    "label": [0.1, 0.8],
})
loss = losses.MarginMSELoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

교사 모델을 사용해 유사도 점수를 계산할 수도 있습니다. 이 경우 교사 모델로 유사도 점수를 계산해 실버 레이블로 사용할 수 있습니다. 이는 지식 증류에서 자주 사용합니다.

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

student_model = SentenceTransformer("microsoft/mpnet-base")
teacher_model = SentenceTransformer("sentence-transformers/all-mpnet-base-v2")
train_dataset = Dataset.from_dict({
    "query": ["It's nice weather outside today.", "He drove to work."],
    "passage1": ["It's so sunny.", "He took the car to work."],
    "passage2": ["It's very sunny.", "She walked to the store."],
})

def compute_labels(batch):
    emb_queries = teacher_model.encode(batch["query"])
    emb_passages1 = teacher_model.encode(batch["passage1"])
    emb_passages2 = teacher_model.encode(batch["passage2"])
    return {
        "label": teacher_model.similarity_pairwise(emb_queries, emb_passages1) - teacher_model.similarity_pairwise(emb_queries, emb_passages2)
    }

train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.MarginMSELoss(student_model)

trainer = SentenceTransformerTrainer(
    model=student_model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

지식 증류 중에 여러 네거티브를 사용할 수도 있습니다.

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset
import torch

student_model = SentenceTransformer("microsoft/mpnet-base")
teacher_model = SentenceTransformer("sentence-transformers/all-mpnet-base-v2")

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
loss = losses.MarginMSELoss(student_model)

trainer = SentenceTransformerTrainer(model=student_model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/margin_mse.py#L14-L235)


## MatryoshkaLoss


### `MatryoshkaLoss` {#sentence_transformers.sentence_transformer.losses.MatryoshkaLoss}

```python
class sentence_transformers.sentence_transformer.losses.MatryoshkaLoss(
    model: SentenceTransformer,
    loss: nn.Module,
    matryoshka_dims: Sequence[int],
    matryoshka_weights: Sequence[float] | Sequence[int] | None = None,
    n_dims_per_step: int = -1,
)
```

기반 클래스: `nn.Module`

MatryoshkaLoss는 다른 손실 함수를 여러 임베딩 차원에서 사용할 수 있게 하는 손실 *수정자*로 볼 수 있습니다. 사용자가 임베딩 차원을 낮추어 임베딩 비교 속도와 비용을 개선할 수 있는 모델을 학습하려는 경우에 유용합니다.

이 손실은 더 큰 배치 크기를 사용할 수 있게 하는 배치 내 네거티브 손실인 Cached... 손실과도 호환됩니다. 배치 크기가 클수록 네거티브를 더 많이 사용할 수 있어 더 강력한 모델이 되는 경우가 많습니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`loss`**: 사용할 손실 함수입니다. 예: `MultipleNegativesRankingLoss`, `CoSENTLoss` 등.
- **`matryoshka_dims`**: 손실 함수에 사용할 임베딩 차원의 리스트입니다. 예: [768, 512, 256, 128, 64].
- **`matryoshka_weights`**: 손실 함수에 사용할 가중치의 리스트입니다. 예: [1, 1, 1, 1, 1]. None이면 모든 차원의 가중치를 1로 설정합니다.
- **`n_dims_per_step`**: 스텝마다 사용할 차원의 수입니다. -1이면 모든 차원을 사용합니다. 0보다 크면 스텝마다 무작위로 추출한 n_dims_per_step개의 차원을 사용합니다. 기본값은 -1입니다.

**참고 문헌**

- 이 개념은 다음 논문에서 소개되었습니다: https://huggingface.co/papers/2205.13147
- [마트료시카 임베딩](../../../examples/sentence_transformer/training/matryoshka/README.md)

**입력**

| 입력 | 레이블 |
|---|---|
| 모두 | 모두 |

**관계**

- `Matryoshka2dLoss`는 이 손실을, 계층 축소로 추론 속도를 높일 수 있게 하는 `AdaptiveLayerLoss`와 결합하여 사용합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
loss = losses.MultipleNegativesRankingLoss(model)
loss = losses.MatryoshkaLoss(model, loss, [768, 512, 256, 128, 64])

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/matryoshka.py#L116-L284)


## Matryoshka2dLoss


### `Matryoshka2dLoss` {#sentence_transformers.sentence_transformer.losses.Matryoshka2dLoss}

```python
class sentence_transformers.sentence_transformer.losses.Matryoshka2dLoss(
    model: SentenceTransformer,
    loss: Module,
    matryoshka_dims: list[int],
    matryoshka_weights: list[float | int] | None = None,
    n_layers_per_step: int = 1,
    n_dims_per_step: int = 1,
    last_layer_weight: float = 1.0,
    prior_layers_weight: float = 1.0,
    kl_div_weight: float = 1.0,
    kl_temperature: float = 0.3,
    layer_weighting: Literal['uniform', 'log', 'linear'] | Callable[[int], float] = 'uniform',
)
```

기반 클래스: `AdaptiveLayerLoss`

Matryoshka2dLoss는 `AdaptiveLayerLoss`와 `MatryoshkaLoss`를 결합한 손실 *수정자*로 볼 수 있습니다. 이를 통해 1) 사용자가 사용할 모델 계층 수를 지정할 수 있고, 2) 사용자가 사용할 출력 차원을 지정할 수 있는 임베딩 모델을 학습할 수 있습니다.

전자는 사용자가 사용하는 계층 수를 줄여 추론 속도와 메모리 사용량을 개선할 수 있게 하려는 경우에 유용하고, 후자는 사용자가 출력 차원을 낮추어 다운스트림 작업(예: 검색)의 효율을 높이거나 저장 비용을 줄일 수 있게 하려는 경우에 유용합니다.

원래 2DMSE 구현에 따라 기본적으로 `n_layers_per_step=1`과 `n_dims_per_step=1`을 사용한다는 점에 유의하세요.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`loss`**: 사용할 손실 함수입니다. 예: `MultipleNegativesRankingLoss`, `CoSENTLoss` 등.
- **`matryoshka_dims`**: 손실 함수에 사용할 임베딩 차원의 리스트입니다. 예: [768, 512, 256, 128, 64].
- **`matryoshka_weights`**: 손실 함수에 사용할 가중치의 리스트입니다. 예: [1, 1, 1, 1, 1]. None이면 모든 차원의 가중치를 1로 설정합니다.
- **`n_layers_per_step`**: 스텝마다 사용할 계층의 수입니다. -1이면 모든 계층을 사용합니다. 0보다 크면 스텝마다 n_layers_per_step개의 계층을 무작위로 샘플링하여 사용합니다. 2DMSE 논문은 `n_layers_per_step=1`을 사용합니다. 기본값은 1입니다.
- **`n_dims_per_step`**: 스텝마다 사용할 차원의 수입니다. -1이면 모든 차원을 사용합니다. 0보다 크면 스텝마다 n_dims_per_step개의 차원을 무작위로 샘플링하여 사용합니다. 기본값은 1입니다.
- **`last_layer_weight`**: 마지막 계층의 손실에 사용할 가중치입니다. 모든 계층을 사용할 때의 성능에 더 집중하려면 이 값을 늘리세요. 기본값은 1.0입니다.
- **`prior_layers_weight`**: 이전 계층의 손실에 사용할 가중치입니다. 더 적은 계층을 사용할 때의 성능에 더 집중하려면 이 값을 늘리세요. 기본값은 1.0입니다.
- **`kl_div_weight`**: 이전 계층을 마지막 계층과 일치시키는 데 사용하는 KL 발산 손실의 가중치입니다. 더 적은 계층을 사용할 때의 성능에 더 집중하려면 이 값을 늘리세요. 기본값은 1.0입니다.
- **`kl_temperature`**: KL 발산 손실에 사용할 온도입니다. 0이면 KL 발산 손실을 사용하지 않습니다. 기본값은 0.3입니다.
- **`layer_weighting`**: 이전 계층 손실의 가중 방식입니다. "uniform", "log", "linear" 중 하나이거나 계층 인덱스를 가중치에 매핑하는 콜러블입니다. 자세한 내용은 `AdaptiveLayerLoss`를 참고하세요. 기본값은 "uniform"입니다.

**참고 문헌**

- 2D Matryoshka Sentence Embeddings(2DMSE) 논문을 참고하세요. https://huggingface.co/papers/2402.14776
- [마트료시카 임베딩](../../../examples/sentence_transformer/training/matryoshka/README.md)
- [적응형 계층](../../../examples/sentence_transformer/training/adaptive_layer/README.md)

**요구 사항**

1. 기본 손실은 `CachedMultipleNegativesRankingLoss`, `CachedMultipleNegativesSymmetricRankingLoss`, `CachedGISTEmbedLoss`일 수 없습니다.

**입력**

| 입력 | 레이블 |
|---|---|
| 모두 | 모두 |

**관계**

- 이 손실은 `MatryoshkaLoss`를 사용하며, 이 부분이 차원 축소를 담당합니다.
- 이 손실은 `AdaptiveLayerLoss`를 사용하며, 이 부분이 계층 축소를 담당합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
loss = losses.MultipleNegativesRankingLoss(model)
loss = losses.Matryoshka2dLoss(model, loss, [768, 512, 256, 128, 64])

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/matryoshka_2d.py#L14-L159)


## AdaptiveLayerLoss


### `AdaptiveLayerLoss` {#sentence_transformers.sentence_transformer.losses.AdaptiveLayerLoss}

```python
class sentence_transformers.sentence_transformer.losses.AdaptiveLayerLoss(
    model: SentenceTransformer,
    loss: nn.Module,
    n_layers_per_step: int = 1,
    last_layer_weight: float = 1.0,
    prior_layers_weight: float = 1.0,
    kl_div_weight: float = 1.0,
    kl_temperature: float = 0.3,
    layer_weighting: Literal['uniform', 'log', 'linear'] | Callable[[int], float] = 'uniform',
)
```

기반 클래스: `nn.Module`

AdaptiveLayerLoss는 Sentence Transformer 모델의 마지막이 아닌 계층에서 다른 손실 함수를 사용할 수 있게 하는 손실 *수정자*로 볼 수 있습니다. 사용자가 사용하는 계층 수를 줄여 추론 속도와 메모리 사용량을 개선할 수 있는 모델을 학습하려는 경우에 유용합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`loss`**: 사용할 손실 함수입니다. 예: `MultipleNegativesRankingLoss`, `CoSENTLoss` 등.
- **`n_layers_per_step`**: 스텝마다 사용할 계층의 수입니다. -1이면 모든 계층을 사용합니다. 0보다 크면 스텝마다 `n_layers_per_step`개의 계층을 무작위로 샘플링하여 사용하며, 항상 사용하는 마지막 계층은 여기에 포함되지 않습니다. 2DMSE 논문은 `n_layers_per_step=1`을 사용합니다. 기본값은 1입니다.
- **`last_layer_weight`**: 마지막 계층의 손실에 사용할 가중치입니다. 모든 계층을 사용할 때의 성능에 더 집중하려면 이 값을 늘리세요. 기본값은 1.0입니다.
- **`prior_layers_weight`**: 이전 계층의 손실에 사용할 가중치입니다. 더 적은 계층을 사용할 때의 성능에 더 집중하려면 이 값을 늘리세요. 기본값은 1.0입니다.
- **`kl_div_weight`**: 이전 계층을 마지막 계층과 일치시키는 데 사용하는 KL 발산 손실의 가중치입니다. 더 적은 계층을 사용할 때의 성능에 더 집중하려면 이 값을 늘리세요. 기본값은 1.0입니다.
- **`kl_temperature`**: KL 발산 손실에 사용할 온도입니다. 0이면 KL 발산 손실을 사용하지 않습니다. 기본값은 0.3입니다.
- **`layer_weighting`**: 이전 계층 손실의 가중 방식입니다. "uniform", "log", "linear" 중 하나이거나 계층 인덱스를 가중치에 매핑하는 콜러블입니다. "uniform"은 모든 이전 계층에 같은 가중치를 주며, 2DMSE 및 Starbucks 논문과 일치합니다. "log"는 계층 `i`에 가중치 `1 / (1 + ln(1 + i))`를 주며, ESE 논문과 일치합니다. "linear"는 계층 `i`에 가중치 `1 / (1 + i)`를 주며, 이 옵션이 생기기 전 이 손실의 동작입니다. 계층 인덱스 0은 임베딩 계층의 출력입니다. 이전 계층 손실은 항상 샘플링한 계층의 수로 평균을 내고 `prior_layers_weight`로 크기를 조정합니다. 기본값은 "uniform"입니다.

**참고 문헌**

- 이 개념은 2DMSE 논문에서 영감을 받았습니다. https://huggingface.co/papers/2402.14776
- "log" 계층 가중 방식은 ESE 논문을 따릅니다. https://arxiv.org/abs/2402.14776v2
- "uniform" 계층 가중 방식은 Starbucks 논문과도 일치합니다. https://huggingface.co/papers/2410.13230
- [적응형 계층](../../../examples/sentence_transformer/training/adaptive_layer/README.md)

**요구 사항**

1. 기본 손실은 훅에서 역전파하는 손실, 즉 `CachedMultipleNegativesRankingLoss`, `CachedMultipleNegativesSymmetricRankingLoss`, `CachedGISTEmbedLoss`, 또는 기본값인 `use_mini_batched_version=True`를 사용하는 `MegaBatchMarginLoss`일 수 없습니다.

**입력**

| 입력 | 레이블 |
|---|---|
| 모두 | 모두 |

**관계**

- `Matryoshka2dLoss`는 이 손실을, 출력 차원 축소로 다운스트림 작업(예: 검색)의 속도를 높일 수 있게 하는 `MatryoshkaLoss`와 결합하여 사용합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
loss = losses.MultipleNegativesRankingLoss(model=model)
loss = losses.AdaptiveLayerLoss(model, loss)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/adaptive_layer.py#L84-L309)


## MegaBatchMarginLoss


### `MegaBatchMarginLoss` {#sentence_transformers.sentence_transformer.losses.MegaBatchMarginLoss}

```python
class sentence_transformers.sentence_transformer.losses.MegaBatchMarginLoss(
    model: SentenceTransformer,
    positive_margin: float = 0.8,
    negative_margin: float = 0.3,
    use_mini_batched_version: bool = True,
    mini_batch_size: int = 50,
    mini_batch_num_tokens: int | None = None,
    show_progress_bar: bool = False,
)
```

기반 클래스: `CachedLossMixin`, `nn.Module`

임베딩에 대한 그래디언트를 캐시하는 손실들이 공유하는 GradCache 순전파입니다.

서브클래스는 `model`을 가진 `nn.Module`이어야 하고, `mini_batch_size`를 설정해야 하며, `calculate_loss()`를 구현해야 합니다. 그런 다음 자신의 `forward`에서 `forward_cached()`를 호출합니다.

(anchor_i, positive_i) 쌍으로 이루어진 큰 배치(예: 예제 500개 이상)가 주어지면, 배치의 각 쌍에 대해 가장 어려운 네거티브를 찾습니다. 즉, cos_sim(anchor_i, positive_j)가 최대가 되는 j != i를 찾습니다. 그런 다음 이로부터 트리플렛 (anchor_i, positive_i, positive_j)를 만들며, positive_j가 이 트리플렛의 네거티브 역할을 합니다.

그런 다음 트리플렛 손실과 같은 방식으로 학습합니다.

**매개변수**

- **`model`**: SentenceTransformerModel입니다.
- **`positive_margin`**: 포지티브 마진입니다. cos(anchor, positive)는 positive_margin보다 커야 합니다.
- **`negative_margin`**: 네거티브 마진입니다. cos(anchor, negative)는 negative_margin보다 작아야 합니다.
- **`use_mini_batched_version`**: 큰 배치 크기에는 메모리가 많이 필요하므로, 한 번에 미니 배치 하나의 활성화만 유지하는 미니 배치 버전을 사용할 수 있습니다(GradCache, https://huggingface.co/papers/2101.06983). 손실이나 그레이디언트는 바뀌지 않지만 모든 입력을 두 번 임베딩하므로, 메모리를 절약하는 대신 약 2배 느려집니다. 입력에 나눌 배치 차원이 없는 [`StaticEmbedding`](modules.md#sentence_transformers.sentence_transformer.modules.StaticEmbedding) 기반 모델과는 호환되지 않습니다.
- **`mini_batch_size`**: 미니 배치의 크기입니다. 데이터 로더의 배치 크기를 나누어떨어지게 할 필요는 없습니다. 이 값은 임베딩 단계의 활성화 메모리와 가장 어려운 네거티브를 마이닝하는 데 사용하는 유사도 행렬의 크기를 모두 제한하므로, 메모리가 부족하면 낮추세요.
- **`mini_batch_num_tokens`**: 설정하면 임베딩 미니 배치를 `mini_batch_size`개의 시퀀스 대신 (패딩을 제외한) 총 토큰 수를 기준으로 채우므로, 길이가 다양한 데이터에서 학습 속도가 빨라집니다. 입력 평탄화를 사용하는 플래시 어텐션처럼 패딩에 대한 연산을 피하는 모델에서 가장 효과적입니다. 자세한 내용은 추론 속도 높이기 문서를 참고하세요.
- **`show_progress_bar`**: True이면 학습 중에 미니 배치의 진행률 표시줄을 표시합니다. 기본값은 False입니다.

**참고 문헌**

- 이 손실 함수는 ParaNMT 논문에서 영감을 받았습니다. https://www.aclweb.org/anthology/P18-1042/

**요구 사항**

1. (anchor, positive) 쌍
2. 큰 배치(예제 500개 이상)

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive) 쌍 | 없음 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.

**관계**

- 가장 어려운 네거티브는 배치의 다른 포지티브에서 마이닝하므로 배치 크기가 네거티브의 품질을 직접 결정합니다. `use_mini_batched_version=True`를 사용하면 배치 크기를 키울 수 있습니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainingArguments, SentenceTransformerTrainer, losses
from datasets import Dataset

train_batch_size = 250
train_mini_batch_size = 32

model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
train_dataset = Dataset.from_dict({
    "anchor": [f"This is sentence number {i}" for i in range(500)],
    "positive": [f"This is sentence number {i}" for i in range(1, 501)],
})
loss = losses.MegaBatchMarginLoss(model=model, mini_batch_size=train_mini_batch_size)

args = SentenceTransformerTrainingArguments(
    output_dir="output",
    per_device_train_batch_size=train_batch_size,
)
trainer = SentenceTransformerTrainer(
    model=model,
    args=args,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/mega_batch_margin.py#L20-L224)


## MultipleNegativesRankingLoss

*MultipleNegativesRankingLoss*는 포지티브 쌍만 있는 경우에 훌륭한 손실 함수입니다. 예를 들어 패러프레이즈 쌍, 중복 질문 쌍, (query, response) 쌍, (source_language, target_language) 쌍처럼 유사한 텍스트의 쌍만 있는 경우입니다.


### `MultipleNegativesRankingLoss` {#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss}

```python
class sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss(
    model: SentenceTransformer,
    scale: float = 20.0,
    similarity_fct: Callable[[Tensor, Tensor], Tensor] = cos_sim,
    gather_across_devices: bool = False,
    directions: tuple[Literal['query_to_doc', 'query_to_query', 'doc_to_query', 'doc_to_doc'], ...] = ('query_to_doc',),
    partition_mode: Literal['joint', 'per_direction'] = 'joint',
    hardness_mode: Literal['in_batch_negatives', 'hard_negatives', 'all_negatives'] | None = None,
    hardness_strength: float = 0.0,
)
```

기반 클래스: `nn.Module`

(anchor, positive) 쌍, (anchor, positive, negative) 트리플렛 또는 (anchor, positive, negative_1, ..., negative_n) n-튜플의 데이터세트가 주어지면, 이 손실은 모델이 앵커 샘플과 포지티브 샘플에는 비슷한 임베딩을, 네거티브 샘플에는 다른 임베딩을 생성하도록 유도하는 대조 학습 목적 함수를 구현합니다.

쉽게 말해 이 손실은 다음과 같이 작동합니다.

1. 배치의 각 앵커(보통 쿼리)에 대해, 짝지어진 포지티브(보통 문서)와의 유사도가 배치 안의 다른 모든 문서(선택적 어려운 네거티브 포함)와의 유사도보다 높기를 원합니다. 이는 표준 순방향 MultipleNegativesRankingLoss / InfoNCE 항이며, "query_to_doc"으로 표기합니다.
2. 선택적으로 그 반대도 요구할 수 있습니다. 즉 각 문서에 대해, 짝지어진 쿼리의 유사도가 배치 안의 다른 모든 쿼리보다 높아야 합니다. 이는 대칭적인 역방향 항이며, "doc_to_query"로 표기합니다.
3. 선택적으로 각 쿼리에 대해, 배치 안의 다른 모든 쿼리와의 유사도가 짝지어진 문서와의 유사도보다 낮도록 추가로 요구할 수 있습니다. 이것이 "query_to_query" 항입니다.
4. 선택적으로 각 문서에 대해, 배치 안의 다른 모든 문서와의 유사도가 짝지어진 쿼리와의 유사도보다 낮도록 요구할 수도 있습니다. 어려운 네거티브의 경우 같은 쿼리에 속하는 문서(즉 입력에서 처음 두 열 이후의 열)는 제외합니다. 이것이 "doc_to_doc" 항입니다.

이 모두는 상호작용 방향의 선택과 점수를 정규화하는 방식을 달리해 구현하지만, 올바른 쌍(query, positive)의 유사도가 배치 내 모든 대안보다 높아야 한다는 핵심 아이디어는 같습니다.

이 모두는 서로 다른 `directions`와 `partition_mode` 값을 선택해 동일한 기본 공식으로 표현합니다. 입력의 선택적 네거티브는 해당 쿼리의 추가 어려운 네거티브 문서로 취급합니다.

기본 구성은 InfoNCE 손실, SimCSE 손실, 배치 내 네거티브를 사용한 교차 엔트로피 손실, 또는 간단히 배치 내 네거티브 손실이라고도 합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`scale`**: 유사도 함수의 출력에 이 스케일 값을 곱합니다. 일부 문헌에서는 스케일 매개변수를 온도라고 하며, 온도는 스케일의 역수입니다. 요약하면 `scale = 1 / temperature`이므로 `scale=20.0`은 `temperature=0.05`와 동등합니다. 스케일이 높을수록(온도가 낮을수록) 포지티브 예제를 더 강조하며, 10에서 100 사이의 값이 일반적입니다.
- **`similarity_fct`**: 임베딩 사이의 유사도 함수입니다. 기본값은 cos_sim입니다. 내적으로 설정할 수도 있습니다(이 경우 scale을 1로 설정합니다).
- **`gather_across_devices`**: True이면 손실을 계산하기 전에 모든 장치의 임베딩을 모읍니다. 배치 크기를 더 크게 할 수 있으므로 여러 GPU로 학습할 때 권장하지만, 통신 오버헤드 때문에 학습이 느려질 수 있고 메모리 부족 오류가 발생할 가능성이 있습니다.
- **`directions`**: 손실에 포함할 유사도 상호작용 항입니다. 옵션은 다음과 같습니다.

    - "query_to_doc": 쿼리 -> 모든 문서(짝지어진 포지티브를 다루므로 항상 포함됩니다).
    - "query_to_query": 쿼리 -> 배치 안의 다른 모든 쿼리.
    - "doc_to_query": 문서 -> 모든 쿼리(대칭 항).
    - "doc_to_doc": 문서 -> 같은 쿼리에 속하는 문서를 제외한 배치 안의 다른 모든 문서.

      기본값 ("query_to_doc",)은 표준 MultipleNegativesRankingLoss / InfoNCE 동작과 일치합니다.

- **`partition_mode`**: 점수를 정규화하는 방법(소프트맥스의 분모)입니다.

    - "joint": 선택한 모든 방향에 대해 하나의 결합 소프트맥스를 사용합니다.
    - "per_direction": 방향마다 소프트맥스를 하나씩 사용합니다. 방향별로 손실을 계산한 다음 평균을 냅니다. `"query_to_query"` 또는 `"doc_to_doc"` 방향과는 호환되지 않습니다.

- **`hardness_mode`**: 난이도 가중을 적용하는 전략입니다. `None`(기본값)이면 난이도 가중을 완전히 비활성화합니다. 옵션은 다음과 같습니다.

    - `"in_batch_negatives"`: 소프트맥스 안에서 모든 배치 내 네거티브 로짓에 `hardness_strength * stop_grad(cos_sim)`을 더합니다([Lan et al. 2025](https://huggingface.co/papers/2503.04812), 식 5). 배치 내 네거티브는 배치의 다른 샘플에 있는 모든 포지티브와 어려운 네거티브입니다. 쌍만 있는 형식을 포함한 모든 데이터 형식에서 동작합니다.
    - `"hard_negatives"`: 명시적인 어려운 네거티브의 로짓에만 `hardness_strength * stop_grad(cos_sim)`을 적용하고 배치 내 네거티브에는 페널티를 주지 않습니다. 명시적인 네거티브가 제공된 경우에만 활성화됩니다. [Schechter Vera et al. 2025](https://huggingface.co/papers/2509.20354)(EmbeddingGemma)에서 사용한 방식입니다.
    - `"all_negatives"`: 배치 내 네거티브와 명시적인 어려운 네거티브를 모두 포함한 모든 네거티브 로짓에 `hardness_strength * stop_grad(cos_sim)`을 적용하고 포지티브에만 페널티를 주지 않습니다. `"in_batch_negatives"`와 `"hard_negatives"`의 효과를 결합합니다.

- **`hardness_strength`**: 난이도 가중의 강도입니다. 의미는 `hardness_mode`에 따라 다릅니다.

    - `"in_batch_negatives"`의 경우: 난이도 페널티의 `alpha` 역할을 하며, [Lan et al. 2025](https://huggingface.co/papers/2503.04812)는 9를 사용합니다.
    - `"hard_negatives"`의 경우: 난이도 페널티의 `alpha` 역할을 하며, [Schechter Vera et al. 2025](https://huggingface.co/papers/2509.20354)는 5를 사용합니다.

      음수가 아니어야 합니다. `hardness_mode`가 `None`이면 무시합니다.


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

- `CachedMultipleNegativesRankingLoss`는 이 손실과 동등하지만, 캐싱을 사용해 추가 메모리 사용 없이 배치 크기를 훨씬 크게 할 수 있습니다(따라서 성능도 더 좋습니다). 다만 조금 더 느립니다.
- `GISTEmbedLoss`는 이 손실과 동등하지만, 가이드 모델을 사용해 배치 내 네거티브 샘플 선택을 안내합니다. `GISTEmbedLoss`는 약간의 학습 오버헤드를 대가로 더 강한 학습 신호를 제공합니다.

문헌에 나오는 손실 변형:

- 표준 InfoNCE / 전형적인 MultipleNegativesRankingLoss(쿼리 -> 문서만). 예: [van den Oord et al. 2018](https://huggingface.co/papers/1807.03748):

    ```python
    loss = MultipleNegativesRankingLoss(
        model,
        directions=("query_to_doc",),  # default
        partition_mode="joint",  # default
    )
    ```

    (anchor, positive, negative_1, ..., negative_n) n-튜플로 학습하는 경우 이 변형을 권장합니다.

- 대칭 InfoNCE(쿼리 -> 문서 및 문서 -> 쿼리). 예: [Günther et al. 2024](https://huggingface.co/papers/2310.19923):

    ```python
    loss = MultipleNegativesRankingLoss(
        model,
        directions=("query_to_doc", "doc_to_query"),
        partition_mode="per_direction",  # forward/backward computed separately and averaged
    )
    ```

    일부 상황에서는 이 변형이 표준 변형보다 성능이 좋을 수 있습니다.

- GTE의 개선된 대조 손실(쿼리/문서 + 같은 유형의 네거티브). 예: [Li et al. 2023](https://huggingface.co/papers/2308.03281):

    ```python
    loss = MultipleNegativesRankingLoss(
        model,
        directions=("query_to_doc", "query_to_query", "doc_to_query", "doc_to_doc"),
        partition_mode="joint",  # single softmax over all selected interaction terms
    )
    ```

    (anchor, positive) 쌍이나 (anchor, positive, negative) 트리플렛만으로 학습하는 경우, 더 강한 학습 신호를 제공할 수 있으므로 이 변형을 권장합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
loss = losses.MultipleNegativesRankingLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/multiple_negatives_ranking.py#L17-L394)


## CachedMultipleNegativesRankingLoss


### `CachedMultipleNegativesRankingLoss` {#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss}

```python
class sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss(
    model: SentenceTransformer,
    scale: float = 20.0,
    similarity_fct: Callable[[Tensor, Tensor], Tensor] = cos_sim,
    mini_batch_size: int = 32,
    mini_batch_num_tokens: int | None = None,
    gather_across_devices: bool = False,
    directions: tuple[Literal['query_to_doc', 'query_to_query', 'doc_to_query', 'doc_to_doc'], ...] = ('query_to_doc',),
    partition_mode: Literal['joint', 'per_direction'] = 'joint',
    show_progress_bar: bool = False,
    hardness_mode: Literal['in_batch_negatives', 'hard_negatives', 'all_negatives'] | None = None,
    hardness_strength: float = 0.0,
)
```

기반 클래스: `CachedLossMixin`, `nn.Module`

임베딩에 대한 그래디언트를 캐시하는 손실들이 공유하는 GradCache 순전파입니다.

서브클래스는 `model`을 가진 `nn.Module`이어야 하고, `mini_batch_size`를 설정해야 하며, `calculate_loss()`를 구현해야 합니다. 그런 다음 자신의 `forward`에서 `forward_cached()`를 호출합니다.

GradCache(https://huggingface.co/papers/2101.06983)로 `MultipleNegativesRankingLoss`(https://huggingface.co/papers/1705.00652)를 강화한 버전입니다.

배치 내 네거티브를 사용하는 대조 학습(여기서는 MNRL 손실)은 (GPU) 메모리 제한 때문에 보통 큰 배치 크기로 작업하기 어렵습니다. 그레이디언트 스케일링 같은 배치 확장 방법을 사용해도 동작하지 않습니다. 배치 내 네거티브 때문에 같은 배치 안의 데이터 포인트가 서로 독립적이지 않아 배치를 미니 배치로 나눌 수 없기 때문입니다. GradCache는 이 문제를 해결하는 영리한 방법입니다. 계산을 임베딩과 손실 계산의 두 단계로 나누고 두 단계 모두 미니 배치로 확장할 수 있게 하여 목표를 달성합니다. 그 결과 일정한 크기의 메모리(예: 배치 크기 = 32에서 동작하는 메모리)로 훨씬 큰 배치(예: 65536)를 처리할 수 있습니다.

자세한 과정은 다음과 같습니다.

    (1) 먼저 그레이디언트/계산 그래프 없이 빠른 임베딩 단계를 수행하여 모든 임베딩을 얻습니다. (2) 손실을 계산하고 임베딩까지 역전파한 다음 임베딩에 대한 그레이디언트를 캐시합니다. (3) 그레이디언트/계산 그래프와 함께 두 번째 임베딩 단계를 수행하고 캐시한 그레이디언트를 역전파 연쇄에 연결합니다.

참고: 모든 단계는 미니 배치로 수행합니다. GradCache의 원래 구현에서는 (2)를 미니 배치로 수행하지 않으므로 배치 크기가 크면 메모리가 많이 필요합니다. 한 가지 단점은 속도입니다. 논문에 따르면 그레이디언트 캐싱은 약 20%의 계산 시간을 희생합니다.

기반이 되는 손실 자체에 대한 자세한 내용은 `MultipleNegativesRankingLoss`를 참고하세요.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`scale`**: 유사도 함수의 출력에 이 스케일 값을 곱합니다. 일부 문헌에서는 스케일 매개변수를 온도라고 하며, 온도는 스케일의 역수입니다. 요약하면 `scale = 1 / temperature`이므로 `scale=20.0`은 `temperature=0.05`와 동등합니다. 스케일이 높을수록(온도가 낮을수록) 포지티브 예제를 더 강조하며, 10에서 100 사이의 값이 일반적입니다.
- **`similarity_fct`**: 임베딩 사이의 유사도 함수입니다. 기본값은 cos_sim입니다. 내적으로 설정할 수도 있습니다(이 경우 scale을 1로 설정합니다).
- **`mini_batch_size`**: 순전파의 미니 배치 크기로, 학습과 평가 중에 실제로 사용하는 메모리 양을 나타냅니다. 미니 배치 크기가 클수록 학습이 빠르지만 메모리를 더 많이 사용합니다. GPU 메모리가 허용하는 한 크게 설정하는 것이 좋습니다. 기본값은 32입니다.
- **`mini_batch_num_tokens`**: 설정하면 임베딩 미니 배치를 `mini_batch_size`개의 시퀀스 대신 (패딩을 제외한) 총 토큰 수를 기준으로 채우므로, 길이가 다양한 데이터에서 학습 속도가 빨라집니다. 입력 평탄화를 사용하는 플래시 어텐션처럼 패딩에 대한 연산을 피하는 모델에서 가장 효과적입니다. 자세한 내용은 추론 속도 높이기 문서를 참고하세요.
- **`gather_across_devices`**: True이면 손실을 계산하기 전에 모든 장치의 임베딩을 모읍니다. 배치 크기를 더 크게 할 수 있으므로 여러 GPU로 학습할 때 권장하지만, 통신 오버헤드 때문에 학습이 느려질 수 있고 메모리 부족 오류가 발생할 가능성이 있습니다.
- **`directions`**: 손실에 포함할 유사도 상호작용 항입니다. 옵션은 다음과 같습니다.

    - "query_to_doc": 쿼리 -> 모든 문서(짝지어진 포지티브를 다루므로 항상 포함됩니다).
    - "query_to_query": 쿼리 -> 배치 안의 다른 모든 쿼리.
    - "doc_to_query": 문서 -> 모든 쿼리(대칭 항).
    - "doc_to_doc": 문서 -> 같은 쿼리에 속하는 문서를 제외한 배치 안의 다른 모든 문서.

      기본값 ("query_to_doc",)은 표준 MultipleNegativesRankingLoss / InfoNCE 동작과 일치합니다.

- **`partition_mode`**: 점수를 정규화하는 방법(소프트맥스의 분모)입니다.

    - "joint": 선택한 모든 방향에 대해 하나의 결합 소프트맥스를 사용합니다.
    - "per_direction": 방향마다 소프트맥스를 하나씩 사용합니다. 방향별로 손실을 계산한 다음 평균을 냅니다. `"query_to_query"` 또는 `"doc_to_doc"` 방향과는 호환되지 않습니다.

- **`show_progress_bar`**: True이면 학습 중에 미니 배치의 진행률 표시줄을 표시합니다. 기본값은 False입니다.
- **`hardness_mode`**: 난이도 가중을 적용하는 전략입니다. `None`(기본값)이면 난이도 가중을 완전히 비활성화합니다. 옵션은 다음과 같습니다.

    - `"in_batch_negatives"`: 소프트맥스 안에서 모든 배치 내 네거티브 로짓에 `hardness_strength * stop_grad(cos_sim)`을 더합니다([Lan et al. 2025](https://huggingface.co/papers/2503.04812), 식 5). 배치 내 네거티브는 배치의 다른 샘플에 있는 모든 포지티브와 어려운 네거티브입니다.
    - `"hard_negatives"`: 명시적인 어려운 네거티브의 로짓에만 `hardness_strength * stop_grad(cos_sim)`을 적용하고 배치 내 네거티브에는 페널티를 주지 않습니다. 명시적인 네거티브가 제공된 경우에만 활성화됩니다. [Schechter Vera et al. 2025](https://huggingface.co/papers/2509.20354)(EmbeddingGemma)에서 사용한 방식입니다.
    - `"all_negatives"`: 배치 내 네거티브와 명시적인 어려운 네거티브를 모두 포함한 모든 네거티브 로짓에 `hardness_strength * stop_grad(cos_sim)`을 적용하고 포지티브에만 페널티를 주지 않습니다. `"in_batch_negatives"`와 `"hard_negatives"`의 효과를 결합합니다.

- **`hardness_strength`**: 난이도 가중의 강도입니다. 의미는 `hardness_mode`에 따라 다릅니다.

    - `"in_batch_negatives"`의 경우: 난이도 페널티의 `alpha` 역할을 하며, [Lan et al. 2025](https://huggingface.co/papers/2503.04812)는 9를 사용합니다.
    - `"hard_negatives"`의 경우: 난이도 페널티의 `alpha` 역할을 하며, [Schechter Vera et al. 2025](https://huggingface.co/papers/2509.20354)는 5를 사용합니다.

      음수가 아니어야 합니다. `hardness_mode`가 `None`이면 무시합니다.


**참고 문헌**

- Efficient Natural Language Response Suggestion for Smart Reply, 4.4절: https://huggingface.co/papers/1705.00652
- Scaling Deep Contrastive Learning Batch Size under Memory Limited Setup: https://huggingface.co/papers/2101.06983

**요구 사항**

1. (anchor, positive) 쌍, (anchor, positive, negative) 트리플렛 또는 (anchor, positive, negative_1, ..., negative_n) n-튜플
2. 성능을 높이려면 큰 `per_device_train_batch_size`와 작은 `mini_batch_size`로 사용해야 하지만, `MultipleNegativesRankingLoss`보다 학습 시간이 깁니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive) 쌍 | 없음 |
| (anchor, positive, negative) 트리플렛 | 없음 |
| (anchor, positive, negative_1, ..., negative_n) | 없음 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.

**관계**

- `MultipleNegativesRankingLoss`와 동등하지만, 캐싱을 통해 추가 메모리 사용 없이 훨씬 큰 배치 크기를 사용할 수 있습니다(따라서 성능이 더 좋습니다). 또한 이 손실은 `MultipleNegativesRankingLoss`보다 학습이 약 2배에서 2.4배 느립니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
loss = losses.CachedMultipleNegativesRankingLoss(model, mini_batch_size=64)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/cached_multiple_negatives_ranking.py#L26-L408)


## MultipleNegativesSymmetricRankingLoss


### `MultipleNegativesSymmetricRankingLoss` {#sentence_transformers.sentence_transformer.losses.MultipleNegativesSymmetricRankingLoss}

```python
class sentence_transformers.sentence_transformer.losses.MultipleNegativesSymmetricRankingLoss(
    model: SentenceTransformer,
    scale: float = 20.0,
    similarity_fct: Callable[[Tensor, Tensor], Tensor] = cos_sim,
    gather_across_devices: bool = False,
)
```

기반 클래스: `MultipleNegativesRankingLoss`

!!! warning

    이 클래스는 [`MultipleNegativesRankingLoss`](#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)에 병합되었으며 이제 사용이 중단되었습니다. 동일한 성능을 얻으려면 대신 `directions=("query_to_doc", "doc_to_query")`와 `partition_mode="per_direction"`을 지정한 [`MultipleNegativesRankingLoss`](#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)를 사용하세요.

    ```python
    loss = MultipleNegativesRankingLoss(
        model,
        directions=("query_to_doc", "doc_to_query"),
        partition_mode="per_direction",
    )
    ```

(anchor, positive) 쌍의 리스트가 주어지면, 이 손실은 다음 두 손실을 더합니다.

1. 순방향 손실: 앵커가 주어지면 배치의 모든 포지티브 중에서 유사도가 가장 높은 샘플을 찾습니다. 이는 `MultipleNegativesRankingLoss`와 동등합니다.
2. 역방향 손실: 포지티브가 주어지면 배치의 모든 앵커 중에서 유사도가 가장 높은 샘플을 찾습니다.

예를 들어 질문-답변 쌍에서 `MultipleNegativesRankingLoss`는 질문이 주어졌을 때 답변을 찾는 손실만 계산하지만, `MultipleNegativesSymmetricRankingLoss`는 답변이 주어졌을 때 질문을 찾는 손실도 추가로 계산합니다.

참고: 트리플렛을 전달하면 네거티브 항목은 무시됩니다. 포지티브에 대한 앵커만 검색합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`scale`**: 유사도 함수의 출력에 이 스케일 값을 곱합니다. 일부 문헌에서는 스케일 매개변수를 온도라고 하며, 온도는 스케일의 역수입니다. 요약하면 scale = 1 / temperature이므로 scale=20.0은 temperature=0.05와 동등합니다.
- **`similarity_fct`**: 임베딩 사이의 유사도 함수입니다. 기본값은 cos_sim입니다. 내적으로 설정할 수도 있습니다(이 경우 scale을 1로 설정합니다).
- **`gather_across_devices`**: True이면 손실을 계산하기 전에 모든 장치의 임베딩을 모읍니다. 배치 크기를 더 크게 할 수 있으므로 여러 GPU로 학습할 때 권장하지만, 통신 오버헤드 때문에 학습이 느려질 수 있고 메모리 부족 오류가 발생할 가능성이 있습니다.

**요구 사항**

1. (anchor, positive) 쌍

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive) 쌍 | 없음 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.

**관계**

- `MultipleNegativesRankingLoss`와 비슷하지만 손실 항이 하나 더 있습니다.
- `CachedMultipleNegativesSymmetricRankingLoss`는 이 손실과 동등하지만, 캐싱을 사용하여 추가 메모리 사용 없이 훨씬 큰 배치 크기를 사용할 수 있습니다(따라서 성능이 더 좋습니다). 다만 약간 더 느립니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
loss = losses.MultipleNegativesSymmetricRankingLoss(model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/multiple_negatives_symmetric_ranking.py#L13-L110)


## CachedMultipleNegativesSymmetricRankingLoss


### `CachedMultipleNegativesSymmetricRankingLoss` {#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesSymmetricRankingLoss}

```python
class sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesSymmetricRankingLoss(
    model: SentenceTransformer,
    scale: float = 20.0,
    similarity_fct: Callable[[Tensor, Tensor], Tensor] = util.cos_sim,
    mini_batch_size: int = 32,
    mini_batch_num_tokens: int | None = None,
    gather_across_devices: bool = False,
    show_progress_bar: bool = False,
)
```

기반 클래스: `CachedMultipleNegativesRankingLoss`

임베딩에 대한 그래디언트를 캐시하는 손실들이 공유하는 GradCache 순전파입니다.

서브클래스는 `model`을 가진 `nn.Module`이어야 하고, `mini_batch_size`를 설정해야 하며, `calculate_loss()`를 구현해야 합니다. 그런 다음 자신의 `forward`에서 `forward_cached()`를 호출합니다.

!!! warning

    이 클래스는 [`CachedMultipleNegativesRankingLoss`](#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss)에 병합되었으며 이제 사용이 중단되었습니다. 동일한 성능을 얻으려면 대신 `directions=("query_to_doc", "doc_to_query")`와 `partition_mode="per_direction"`을 지정한 [`CachedMultipleNegativesRankingLoss`](#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss)를 사용하세요.

    ```python
    loss = CachedMultipleNegativesRankingLoss(
        model,
        mini_batch_size=32,
        directions=("query_to_doc", "doc_to_query"),
        partition_mode="per_direction",
    )
    ```

GradCache(<https://huggingface.co/papers/2101.06983>)로 `MultipleNegativesSymmetricRankingLoss`(MNSRL)를 강화한 버전입니다.

(anchor, positive) 쌍의 리스트가 주어지면, MNSRL은 다음 두 손실을 더합니다.

1. 순방향 손실: 앵커가 주어지면 배치의 모든 포지티브 중에서 유사도가 가장 높은 샘플을 찾습니다.
2. 역방향 손실: 포지티브가 주어지면 배치의 모든 앵커 중에서 유사도가 가장 높은 샘플을 찾습니다.

예를 들어 질문-답변 쌍에서 순방향 손실은 주어진 질문의 답변을 찾고, 역방향 손실은 주어진 답변의 질문을 찾습니다. 이 손실은 시맨틱 텍스트 유사도 같은 대칭 작업에서 흔히 사용됩니다.

캐싱 수정을 통해 일정한 메모리 사용량으로 (더 나은 학습 신호를 제공하는) 큰 배치 크기를 사용할 수 있으므로, 일반적인 하드웨어에서도 최적의 학습 신호를 얻을 수 있습니다.

참고: 트리플렛을 전달하면 네거티브 항목은 무시됩니다. 포지티브에 대한 앵커만 검색합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델입니다.
- **`scale`**: 유사도 함수의 출력에 이 스케일 값을 곱합니다. 일부 문헌에서는 스케일 매개변수를 온도라고 하며, 온도는 스케일의 역수입니다. 요약하면 `scale = 1 / temperature`이므로 `scale=20.0`은 `temperature=0.05`와 동등합니다.
- **`similarity_fct`**: 임베딩 사이의 유사도 함수입니다. 기본값은 cos_sim입니다. 내적으로 설정할 수도 있습니다(이 경우 scale을 1로 설정합니다).
- **`mini_batch_size`**: 순전파의 미니 배치 크기로, 학습과 평가 중에 실제로 사용하는 메모리 양을 나타냅니다. 미니 배치 크기가 클수록 학습이 빠르지만 메모리를 더 많이 사용합니다. GPU 메모리가 허용하는 한 크게 설정하는 것이 좋습니다. 기본값은 32입니다.
- **`mini_batch_num_tokens`**: 설정하면 임베딩 미니 배치를 `mini_batch_size`개의 시퀀스 대신 (패딩을 제외한) 총 토큰 수를 기준으로 채우므로, 길이가 다양한 데이터에서 학습 속도가 빨라집니다. 입력 평탄화를 사용하는 플래시 어텐션처럼 패딩에 대한 연산을 피하는 모델에서 가장 효과적입니다. 자세한 내용은 추론 속도 높이기 문서를 참고하세요.
- **`gather_across_devices`**: True이면 손실을 계산하기 전에 모든 장치의 임베딩을 모읍니다. 배치 크기를 더 크게 할 수 있으므로 여러 GPU로 학습할 때 권장하지만, 통신 오버헤드 때문에 학습이 느려질 수 있고 메모리 부족 오류가 발생할 가능성이 있습니다.
- **`show_progress_bar`**: True이면 학습 중에 미니 배치의 진행률 표시줄을 표시합니다. 기본값은 False입니다.

**요구 사항**

1. (anchor, positive) 쌍
2. 성능을 높이려면 큰 배치 크기로 사용해야 하지만, 캐시를 사용하지 않는 버전보다 학습 시간이 깁니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive) 쌍 | 없음 |

**권장 사항**

- 배치 내 네거티브가 앵커나 포지티브 샘플과 중복되지 않도록 `BatchSamplers.NO_DUPLICATES`([`docs`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers))를 사용하세요.

**관계**

- `MultipleNegativesRankingLoss`와 비슷하지만 대칭 손실 항과 캐싱 메커니즘이 추가되어 있습니다.
- `CachedMultipleNegativesRankingLoss`에서 영감을 받아 대칭 손실 계산에 맞게 조정했습니다.

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
loss = losses.CachedMultipleNegativesSymmetricRankingLoss(model, mini_batch_size=32)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

**참고 문헌**

- Efficient Natural Language Response Suggestion for Smart Reply, 4.4절: https://huggingface.co/papers/1705.00652
- Scaling Deep Contrastive Learning Batch Size under Memory Limited Setup: https://huggingface.co/papers/2101.06983

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/cached_multiple_negatives_symmetric_ranking.py#L15-L135)


## SoftmaxLoss


### `SoftmaxLoss` {#sentence_transformers.sentence_transformer.losses.SoftmaxLoss}

```python
class sentence_transformers.sentence_transformer.losses.SoftmaxLoss(
    model: SentenceTransformer,
    embedding_dimension: int,
    num_labels: int,
    concatenation_sent_rep: bool = True,
    concatenation_sent_difference: bool = True,
    concatenation_sent_multiplication: bool = False,
    loss_fct: Callable = nn.CrossEntropyLoss(),
)
```

기반 클래스: `nn.Module`

이 손실은 저희의 SBERT 논문(https://huggingface.co/papers/1908.10084)에서 NLI 데이터로 SentenceTransformer 모델을 학습하는 데 사용했습니다. 두 트랜스포머 네트워크의 출력 위에 소프트맥스 분류기를 추가합니다.

https://huggingface.co/papers/2004.09813 에 따르면 `MultipleNegativesRankingLoss`는 더 나은 결과를 내는 경우가 많은 대안 손실 함수입니다.

**매개변수**

- **`model`** (`SentenceTransformer`): SentenceTransformer 모델입니다.
- **`embedding_dimension`** (`int`): 임베딩의 차원입니다.
- **`num_labels`** (`int`): 서로 다른 레이블의 수입니다.
- **`concatenation_sent_rep`** (`bool`): 소프트맥스 분류기에 벡터 u,v를 연결할지 여부입니다. 기본값은 True입니다.
- **`concatenation_sent_difference`** (`bool`): 소프트맥스 분류기에 abs(u-v)를 추가할지 여부입니다. 기본값은 True입니다.
- **`concatenation_sent_multiplication`** (`bool`): 소프트맥스 분류기에 u*v를 추가할지 여부입니다. 기본값은 False입니다.
- **`loss_fct`** (`Callable`): 사용자 지정 pytorch 손실 함수입니다. 설정하지 않으면 nn.CrossEntropyLoss()를 사용합니다. 기본값은 nn.CrossEntropyLoss()입니다.

**참고 문헌**

- Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks: https://huggingface.co/papers/1908.10084
- [학습 예제 > 자연어 추론](../../../examples/sentence_transformer/training/nli/README.md)

**요구 사항**

1. 클래스 레이블 또는 클래스에 대한 확률 분포를 가진 입력 쌍

레이블은 정수 클래스 인덱스이거나, `num_labels > 1`인 경우 형상이 `(batch_size, num_labels)`인 부동소수점 클래스 확률일 수 있습니다. 예를 들어 데이터세트에서 `"label": [[0.2, 0.3, 0.5], [0.6, 0.1, 0.3]]`과 같습니다. 확률은 음수가 아니어야 하고 쌍마다 합이 1이어야 합니다. 기본값인 `nn.CrossEntropyLoss`처럼 호환되는 손실 함수가 필요합니다.

**입력**

| 입력 | 레이블 |
|---|---|
| (input_A, input_B) 쌍 | 클래스 |
| (input_A, input_B) 쌍 | 클래스 확률 |

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "sentence1": [
        "A person on a horse jumps over a broken down airplane.",
        "A person on a horse jumps over a broken down airplane.",
        "A person on a horse jumps over a broken down airplane.",
        "Children smiling and waving at camera",
    ],
    "sentence2": [
        "A person is training his horse for a competition.",
        "A person is at a diner, ordering an omelette.",
        "A person is outdoors, on a horse.",
        "There are children present.",
    ],
    "label": [1, 2, 0, 0],
})
loss = losses.SoftmaxLoss(model, model.get_embedding_dimension(), num_labels=3)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/softmax.py#L19-L177)


## TripletLoss


### `TripletLoss` {#sentence_transformers.sentence_transformer.losses.TripletLoss}

```python
class sentence_transformers.sentence_transformer.losses.TripletLoss(
    model: SentenceTransformer,
    distance_metric=TripletDistanceMetric.EUCLIDEAN,
    triplet_margin: float = 5,
)
```

기반 클래스: `nn.Module`

이 클래스는 트리플렛 손실을 구현합니다. (anchor, positive, negative) 트리플렛이 주어지면, 이 손실은 앵커와 포지티브 사이의 거리를 최소화하고 앵커와 네거티브 사이의 거리를 최대화합니다. 다음 손실 함수를 계산합니다.

`loss = max(||anchor - positive|| - ||anchor - negative|| + margin, 0)`.

마진은 중요한 하이퍼파라미터이며 그에 맞게 조정해야 합니다.

**매개변수**

- **`model`**: SentenceTransformerModel입니다.
- **`distance_metric`**: 두 임베딩 사이의 거리를 계산하는 함수입니다. TripletDistanceMetric 클래스에 사용할 수 있는 일반적인 거리 지표가 들어 있습니다.
- **`triplet_margin`**: 네거티브는 포지티브보다 앵커에서 최소한 이만큼 더 멀리 떨어져 있어야 합니다.

**참고 문헌**

- 자세한 내용은 https://en.wikipedia.org/wiki/Triplet_loss 를 참고하세요.

**요구 사항**

1. (anchor, positive, negative) 트리플렛

**입력**

| 입력 | 레이블 |
|---|---|
| (anchor, positive, negative) 트리플렛 | 없음 |

**예제**

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
    "negative": ["It's quite rainy, sadly.", "She walked to the store."],
})
loss = losses.TripletLoss(model=model)

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/triplet.py#L23-L126)


## DistillKLDivLoss


### `DistillKLDivLoss` {#sentence_transformers.sentence_transformer.losses.DistillKLDivLoss}

```python
class sentence_transformers.sentence_transformer.losses.DistillKLDivLoss(
    model: SentenceTransformer,
    similarity_fct=pairwise_dot_score,
    temperature: float = 1.0,
    student_temperature: float | None = None,
    teacher_temperature: float | None = None,
)
```

기반 클래스: `nn.Module`

학생 모델과 교사 모델의 유사도 점수에서 도출한 확률 분포 사이의 KL 발산 손실을 계산합니다. 기본적으로 유사도는 내적으로 계산합니다. 이 손실은 더 작은 학생 모델이 더 강력한 교사 모델로부터 학습하는 지식 증류를 위해 설계되었습니다.

이 손실은 교사 유사도 점수로 소프트맥스 확률을, 학생 모델로 로그 소프트맥스 확률을 계산한 다음, 이 분포들 사이의 KL 발산을 계산합니다.

**매개변수**

- **`model`**: SentenceTransformer 모델(학생 모델)입니다.
- **`similarity_fct`**: 학생 모델에 사용할 유사도 함수입니다.
- **`temperature`**: 확률 분포를 부드럽게 하는 온도 매개변수입니다(온도가 높을수록 분포가 더 부드러움). 온도가 1.0이면 점수의 크기를 조정하지 않습니다. 참고: v5.0.1 릴리스에서 기본 온도가 2.0에서 1.0으로 변경되었습니다.
- **`student_temperature`**: 학생 쪽에서 `temperature`를 재정의합니다. 손실에는 학생 온도의 제곱을 곱하는데, 이 방식이 그레이디언트 크기를 비교 가능하게 유지하는 것은 Hinton 등이 다룬 영역, 즉 1.0 이상의 공유 온도에서만입니다. 그보다 낮으면 그레이디언트가 줄어들고 보고되는 손실도 크게 작아지므로, 이 손실과 다른 손실의 가중치를 조절할 때는 KD 가중치를 다시 키우세요. 학생 자신의 점수가 퍼진 정도보다 훨씬 낮게 온도를 낮춰 분포를 날카롭게 만들면 그 분포가 원-핫으로 붕괴하고, 교사의 분포까지 원-핫이 되면 손실과 그레이디언트가 정확히 0이 됩니다. 기본값은 None입니다.
- **`teacher_temperature`**: `temperature`의 교사 쪽 재정의 값입니다. 고정된 값보다는 교사 점수의 퍼짐에 맞추세요. 행의 퍼짐을 온도로 나눈 값이 약 100을 넘으면 float32 소프트맥스가 정확히 0으로 언더플로하고, 언더플로한 후보는 모두 KL에서 완전히 빠지는데, 이것이 바로 증류로 전달하려는 순위 정보입니다. 기본값은 None입니다.

**참고 문헌**

- 자세한 내용은 <https://huggingface.co/papers/2010.11386>을 참고하세요.
- 학생과 교사의 온도를 분리하는 방식은 DenseOn / LateOn을 따릅니다: <https://huggingface.co/papers/2607.27178>. 이 논문에서 공개한 값은 교사의 점수가 좁은 구간으로 재조정된 것을 가정하므로, 값을 그대로 가져다 쓰기 전에 아래의 온도 인수를 읽어 보세요.

**요구 사항**

1. (query, positive, negative_1, ..., negative_n) 예제
2. 쿼리-포지티브 쌍과 쿼리-네거티브 쌍에 대한 교사 모델의 점수를 담은 레이블

**입력**

| 입력 | 레이블 |
|---|---|
| (query, positive, negative) | [Teacher(query, positive), Teacher(query, negative)] |
| (query, positive, negative_1, ..., negative_n) | [Teacher(query, positive), Teacher(query, negative_i)...] |

**관계**

- [`MarginMSELoss`](#sentence_transformers.sentence_transformer.losses.MarginMSELoss)와 유사하지만 MSE 대신 KL 발산을 사용합니다.
- 순위를 보존하는 것이 중요한 증류 작업에 더 적합합니다.

**예제**

교사 모델을 사용해 증류용 유사도 점수를 계산하는 예는 다음과 같습니다.

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset
import torch

student_model = SentenceTransformer("microsoft/mpnet-base")
teacher_model = SentenceTransformer("sentence-transformers/all-mpnet-base-v2")
train_dataset = Dataset.from_dict({
    "query": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to work."],
    "negative": ["It's very cold.", "She walked to the store."],
})

def compute_labels(batch):
    emb_queries = teacher_model.encode(batch["query"])
    emb_positives = teacher_model.encode(batch["positive"])
    emb_negatives = teacher_model.encode(batch["negative"])

    pos_scores = teacher_model.similarity_pairwise(emb_queries, emb_positives)
    neg_scores = teacher_model.similarity_pairwise(emb_queries, emb_negatives)

    # Stack the scores for positive and negative pairs
    return {
        "label": torch.stack([pos_scores, neg_scores], dim=1)
    }

train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.DistillKLDivLoss(student_model)

trainer = SentenceTransformerTrainer(model=student_model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

여러 네거티브를 사용하는 예는 다음과 같습니다.

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, losses
from datasets import Dataset
import torch

student_model = SentenceTransformer("microsoft/mpnet-base")
teacher_model = SentenceTransformer("sentence-transformers/all-mpnet-base-v2")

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
    return {
        "label": torch.stack([pos_scores, neg_scores1, neg_scores2], dim=1)
    }

train_dataset = train_dataset.map(compute_labels, batched=True)
loss = losses.DistillKLDivLoss(student_model)

trainer = SentenceTransformerTrainer(model=student_model, train_dataset=train_dataset, loss=loss)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/losses/distill_kl_div.py#L19-L235)
