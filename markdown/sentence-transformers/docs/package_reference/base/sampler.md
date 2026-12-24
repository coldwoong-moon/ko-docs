<!-- 원문: https://www.sbert.net/docs/package_reference/base/sampler.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 샘플러

## BatchSamplers


### `BatchSamplers` {#sentence_transformers.base.sampler.BatchSamplers}

```python
class sentence_transformers.base.sampler.BatchSamplers()
```

기반 클래스: `ExplicitEnum`

배치 샘플러에 사용할 수 있는 문자열 식별자를 저장합니다.

배치 샘플러는 학습 중에 샘플을 배치로 묶는 방식을 결정합니다. 유효한 옵션은 다음과 같습니다.

- `BatchSamplers.BATCH_SAMPLER`: **[기본값]** 기본 PyTorch 배치 샘플러인 [`DefaultBatchSampler`](#sentence_transformers.base.sampler.DefaultBatchSampler)를 사용합니다.

- `BatchSamplers.NO_DUPLICATES`: 배치에 중복 샘플이 없도록 보장하는 [`NoDuplicatesBatchSampler`](#sentence_transformers.base.sampler.NoDuplicatesBatchSampler)를 사용합니다.

- `BatchSamplers.NO_DUPLICATES_HASHED`: `precompute_hashes=True`로 [`NoDuplicatesBatchSampler`](#sentence_transformers.base.sampler.NoDuplicatesBatchSampler)를 사용합니다. 약간의 메모리 비용으로 중복 검사를 더 빠르게 하기 위해 해시를 미리 계산하는 변형입니다. `xxhash` 라이브러리가 설치되어 있어야 합니다.

    둘 다 다음과 같이 배치 내 네거티브를 사용하는 손실에 권장됩니다.

    > - [`MultipleNegativesRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)
    > - [`CachedMultipleNegativesRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss)
    > - [`MultipleNegativesSymmetricRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MultipleNegativesSymmetricRankingLoss)
    > - [`CachedMultipleNegativesSymmetricRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesSymmetricRankingLoss)
    > - [`MegaBatchMarginLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MegaBatchMarginLoss)
    > - [`GISTEmbedLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.GISTEmbedLoss)
    > - [`CachedGISTEmbedLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.CachedGISTEmbedLoss)

- `BatchSamplers.GROUP_BY_LABEL`: 최소 2개의 서로 다른 레이블에서 각각 최소 2개의 샘플을 뽑아 각 배치를 구성하는 [`GroupByLabelBatchSampler`](#sentence_transformers.base.sampler.GroupByLabelBatchSampler)를 사용합니다. 이렇게 하면 모든 배치에 여러 클래스가 포함되는 것이 보장되며, 이는 배치 내 트리플렛 마이닝에 필요합니다. 다음 손실에 권장됩니다.
    - [`BatchAllTripletLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.BatchAllTripletLoss)
    - [`BatchHardSoftMarginTripletLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.BatchHardSoftMarginTripletLoss)
    - [`BatchHardTripletLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.BatchHardTripletLoss)
    - [`BatchSemiHardTripletLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.BatchSemiHardTripletLoss)

사용자 지정 배치 샘플러를 사용하려면 [`DefaultBatchSampler`](#sentence_transformers.base.sampler.DefaultBatchSampler)를 서브클래싱하고 (인스턴스가 아닌) 클래스를 [`SentenceTransformerTrainingArguments`](../sentence_transformer/training_args.md#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments)(또는 [`CrossEncoderTrainingArguments`](../cross_encoder/training_args.md#sentence_transformers.cross_encoder.training_args.CrossEncoderTrainingArguments) 등)의 `batch_sampler` 인수에 전달하면 됩니다. 또는 `dataset`, `batch_size`, `drop_last`, `valid_label_columns`, `generator`, `seed`를 받아 [`DefaultBatchSampler`](#sentence_transformers.base.sampler.DefaultBatchSampler) 인스턴스를 반환하는 함수를 전달할 수도 있습니다.

사용법:

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, SentenceTransformerTrainingArguments
from sentence_transformers.sentence_transformer.training_args import BatchSamplers
from sentence_transformers.sentence_transformer.losses import MultipleNegativesRankingLoss
from datasets import Dataset

model = SentenceTransformer("microsoft/mpnet-base")
train_dataset = Dataset.from_dict({
    "anchor": ["It's nice weather outside today.", "He drove to work."],
    "positive": ["It's so sunny.", "He took the car to the office."],
})
loss = MultipleNegativesRankingLoss(model)
args = SentenceTransformerTrainingArguments(
    output_dir="checkpoints",
    batch_sampler=BatchSamplers.NO_DUPLICATES,
)
trainer = SentenceTransformerTrainer(
    model=model,
    args=args,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/sampler.py#L40-L112)


### `DefaultBatchSampler` {#sentence_transformers.base.sampler.DefaultBatchSampler}

```python
class sentence_transformers.base.sampler.DefaultBatchSampler(
    dataset: Dataset,
    batch_size: int,
    drop_last: bool,
    valid_label_columns: list[str] | None = None,
    generator: torch.Generator | None = None,
    seed: int = 0,
)
```

기반 클래스: `SetEpochMixin`, `BatchSampler`

이 샘플러는 SentenceTransformer 라이브러리에서 사용되는 기본 배치 샘플러입니다. PyTorch의 BatchSampler와 동등합니다.

**매개변수**

- **`dataset`** (`Dataset`): 샘플을 추출할 데이터세트입니다.
- **`batch_size`** (`int`): 배치당 샘플 수입니다.
- **`drop_last`** (`bool`): True이면 데이터세트 크기가 배치 크기로 나누어떨어지지 않을 때 마지막 불완전한 배치를 버립니다.
- **`valid_label_columns`** (`List[str], optional`): 레이블인지 확인할 열 이름의 리스트입니다. `valid_label_columns` 중 데이터세트에서 처음으로 발견된 열 이름이 레이블 열로 사용됩니다.
- **`generator`** (`torch.Generator, optional`): 인덱스를 섞기 위한 선택적 난수 생성기입니다.
- **`seed`** (`int`): 재현성을 보장하기 위한 난수 생성기의 시드입니다. 기본값은 0입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/sampler.py#L200-L230)


### `NoDuplicatesBatchSampler` {#sentence_transformers.base.sampler.NoDuplicatesBatchSampler}

```python
class sentence_transformers.base.sampler.NoDuplicatesBatchSampler(
    dataset: Dataset,
    batch_size: int,
    drop_last: bool,
    valid_label_columns: list[str] | None = None,
    generator: torch.Generator | None = None,
    seed: int = 0,
    precompute_hashes: bool = False,
    precompute_num_proc: int | None = None,
    precompute_batch_size: int = 1000,
)
```

기반 클래스: `DefaultBatchSampler`

이 샘플러는 SentenceTransformer 라이브러리에서 사용되는 기본 배치 샘플러입니다. PyTorch의 BatchSampler와 동등합니다.

**매개변수**

- **`dataset`** (`Dataset`): 샘플을 추출할 데이터세트입니다.
- **`batch_size`** (`int`): 배치당 샘플 수입니다.
- **`drop_last`** (`bool`): True이면 데이터세트 크기가 배치 크기로 나누어떨어지지 않을 때 마지막 불완전한 배치를 버립니다.
- **`valid_label_columns`** (`List[str], optional`): 레이블인지 확인할 열 이름의 리스트입니다. `valid_label_columns` 중 데이터세트에서 처음으로 발견된 열 이름이 레이블 열로 사용됩니다.
- **`generator`** (`torch.Generator, optional`): 인덱스를 섞기 위한 선택적 난수 생성기입니다.
- **`seed`** (`int`): 재현성을 보장하기 위한 난수 생성기의 시드입니다. 기본값은 0입니다.

이 샘플러는 각 배치에 담긴 샘플의 값이 열을 통틀어서도 고유하도록 배치를 만듭니다. 손실이 배치의 다른 샘플을 배치 내 네거티브로 간주하고, 네거티브가 앵커/포지티브 샘플과 중복되지 않도록 보장하려는 경우에 유용합니다.

다음 손실에 권장됩니다.

- [`MultipleNegativesRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)
- [`CachedMultipleNegativesRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesRankingLoss)
- [`MultipleNegativesSymmetricRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MultipleNegativesSymmetricRankingLoss)
- [`CachedMultipleNegativesSymmetricRankingLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.CachedMultipleNegativesSymmetricRankingLoss)
- [`MegaBatchMarginLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.MegaBatchMarginLoss)
- [`GISTEmbedLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.GISTEmbedLoss)
- [`CachedGISTEmbedLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.CachedGISTEmbedLoss)

**매개변수**

- **`dataset`** (`Dataset`): 샘플을 추출할 데이터세트입니다.
- **`batch_size`** (`int`): 배치당 샘플 수입니다.
- **`drop_last`** (`bool`): True이면 데이터세트 크기가 배치 크기로 나누어떨어지지 않을 때 마지막 불완전한 배치를 버립니다.
- **`valid_label_columns`** (`List[str], optional`): 레이블인지 확인할 열 이름의 리스트입니다. `valid_label_columns` 중 데이터세트에서 처음으로 발견된 열 이름이 레이블 열로 사용됩니다.
- **`generator`** (`torch.Generator, optional`): 인덱스를 섞기 위한 선택적 난수 생성기입니다.
- **`seed`** (`int`): 재현성을 보장하기 위한 난수 생성기의 시드입니다. 기본값은 0입니다.
- **`precompute_hashes`** (`bool, optional`): True이면 중복 검사 속도를 높이기 위해 `datasets.map`을 사용해 데이터세트 필드의 xxhash 64비트 값을 미리 계산합니다. `xxhash`가 설치되어 있어야 하며 추가 메모리를 사용합니다. 이론적으로 밀집 int64 해시 행렬에 대략 `len(dataset) * num_columns * 8`바이트를 사용하지만, 실제 메모리 사용량은 다를 수 있습니다. 미디어(이미지/오디오) 데이터세트에 특히 권장됩니다. 미리 계산하지 않으면 중복 검사를 할 때마다 데이터세트에서 해당 행을 다시 읽고, 그때마다 미디어를 다시 디코딩하기 때문입니다. 기본값은 False입니다.
- **`precompute_num_proc`** (`int, optional`): `datasets.map`으로 해싱할 때의 프로세스 수입니다. `None`으로 설정하면 `precompute_hashes`가 True일 때 기본값은 `min(8, cpu_count - 1)`입니다.
- **`precompute_batch_size`** (`int, optional`): `datasets.map` 해싱의 배치 크기입니다. 기본값은 1000입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/sampler.py#L412-L681)


### `GroupByLabelBatchSampler` {#sentence_transformers.base.sampler.GroupByLabelBatchSampler}

```python
class sentence_transformers.base.sampler.GroupByLabelBatchSampler(
    dataset: Dataset,
    batch_size: int,
    drop_last: bool,
    valid_label_columns: list[str] | None = None,
    generator: torch.Generator | None = None,
    seed: int = 0,
)
```

기반 클래스: `DefaultBatchSampler`

배치 내 트리플렛 마이닝을 위해 샘플을 레이블별로 묶는 배치 샘플러입니다.

샘플은 각 레이블 안에서 섞인 다음 라운드 로빈 방식으로 교차 배치되어, 레이블이 잘 섞인 스트림이 만들어집니다. 이 스트림을 정확히 `batch_size` 크기의 배치로 나눕니다. 모든 배치에는 서로 다른 레이블이 여러 개, 각각 최소 2개의 샘플과 함께 포함되는 것이 보장됩니다.

레이블은 차례대로 샘플을 2개씩 내보냅니다. 남은 레이블이 2개 미만이 되면 스트림이 중단되므로, 지배적인 레이블의 끝부분은 나머지로 남습니다. 배치별 균형이 매우 좋습니다.

다음 손실에 권장됩니다.

- [`BatchAllTripletLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.BatchAllTripletLoss)
- [`BatchHardSoftMarginTripletLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.BatchHardSoftMarginTripletLoss)
- [`BatchHardTripletLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.BatchHardTripletLoss)
- [`BatchSemiHardTripletLoss`](../sentence_transformer/losses.md#sentence_transformers.sentence_transformer.losses.BatchSemiHardTripletLoss)

**매개변수**

- **`dataset`** (`Dataset`): 샘플을 추출할 데이터세트입니다.
- **`batch_size`** (`int`): 배치당 샘플 수입니다. 4 이상의 짝수여야 합니다.
- **`drop_last`** (`bool`): True이면 데이터세트 크기가 배치 크기로 나누어떨어지지 않을 때 마지막 불완전한 배치를 버립니다.
- **`valid_label_columns`** (`List[str], optional`): 레이블인지 확인할 열 이름의 리스트입니다. `valid_label_columns` 중 데이터세트에서 처음으로 발견된 열 이름이 레이블 열로 사용됩니다.
- **`generator`** (`torch.Generator, optional`): 인덱스를 섞기 위한 선택적 난수 생성기입니다.
- **`seed`** (`int`): 재현성을 보장하기 위한 난수 생성기의 시드입니다. 기본값은 0입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/sampler.py#L233-L353)


## MultiDatasetBatchSamplers


### `MultiDatasetBatchSamplers` {#sentence_transformers.base.sampler.MultiDatasetBatchSamplers}

```python
class sentence_transformers.base.sampler.MultiDatasetBatchSamplers()
```

기반 클래스: `ExplicitEnum`

다중 데이터세트 배치 샘플러에 사용할 수 있는 문자열 식별자를 저장합니다.

다중 데이터세트 배치 샘플러는 학습 중에 여러 데이터세트에서 배치를 어떤 순서로 샘플링할지 결정합니다. 유효한 옵션은 다음과 같습니다.

- `MultiDatasetBatchSamplers.ROUND_ROBIN`: 하나가 소진될 때까지 각 데이터세트에서 라운드 로빈으로 샘플링하는 [`RoundRobinBatchSampler`](#sentence_transformers.base.sampler.RoundRobinBatchSampler)를 사용합니다. 이 전략에서는 각 데이터세트의 모든 샘플이 사용되지 않을 가능성이 높지만, 각 데이터세트에서 균등하게 샘플링합니다.
- `MultiDatasetBatchSamplers.PROPORTIONAL`: **[기본값]** 각 데이터세트에서 크기에 비례해 샘플링하는 [`ProportionalBatchSampler`](#sentence_transformers.base.sampler.ProportionalBatchSampler)를 사용합니다. 이 전략에서는 각 데이터세트의 모든 샘플이 사용되며, 더 큰 데이터세트에서 더 자주 샘플링합니다.

사용자 지정 다중 데이터세트 배치 샘플러를 사용하려면 [`MultiDatasetDefaultBatchSampler`](#sentence_transformers.base.sampler.MultiDatasetDefaultBatchSampler)를 서브클래싱하고 (인스턴스가 아닌) 클래스를 [`SentenceTransformerTrainingArguments`](../sentence_transformer/training_args.md#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments)(또는 [`CrossEncoderTrainingArguments`](../cross_encoder/training_args.md#sentence_transformers.cross_encoder.training_args.CrossEncoderTrainingArguments) 등)의 `multi_dataset_batch_sampler` 인수에 전달하면 됩니다. 또는 `dataset`([`ConcatDataset`](https://pytorch.org/docs/stable/generated/torch.utils.data.ConcatDataset.html)), `batch_samplers`(즉 [`ConcatDataset`](https://pytorch.org/docs/stable/generated/torch.utils.data.ConcatDataset.html)에 있는 각 데이터세트의 배치 샘플러 리스트), `generator`, `seed`를 받아 [`MultiDatasetDefaultBatchSampler`](#sentence_transformers.base.sampler.MultiDatasetDefaultBatchSampler) 인스턴스를 반환하는 함수를 전달할 수도 있습니다.

사용법:

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, SentenceTransformerTrainingArguments
from sentence_transformers.sentence_transformer.training_args import MultiDatasetBatchSamplers
from sentence_transformers.sentence_transformer.losses import CoSENTLoss
from datasets import Dataset, DatasetDict

model = SentenceTransformer("microsoft/mpnet-base")
train_general = Dataset.from_dict({
    "sentence_A": ["It's nice weather outside today.", "He drove to work."],
    "sentence_B": ["It's so sunny.", "He took the car to the bank."],
    "score": [0.9, 0.4],
})
train_medical = Dataset.from_dict({
    "sentence_A": ["The patient has a fever.", "The doctor prescribed medication.", "The patient is sweating."],
    "sentence_B": ["The patient feels hot.", "The medication was given to the patient.", "The patient is perspiring."],
    "score": [0.8, 0.6, 0.7],
})
train_legal = Dataset.from_dict({
    "sentence_A": ["This contract is legally binding.", "The parties agree to the terms and conditions."],
    "sentence_B": ["Both parties acknowledge their obligations.", "By signing this agreement, the parties enter into a legal relationship."],
    "score": [0.7, 0.8],
})
train_dataset = DatasetDict({
    "general": train_general,
    "medical": train_medical,
    "legal": train_legal,
})

loss = CoSENTLoss(model)
args = SentenceTransformerTrainingArguments(
    output_dir="checkpoints",
    multi_dataset_batch_sampler=MultiDatasetBatchSamplers.PROPORTIONAL,
)
trainer = SentenceTransformerTrainer(
    model=model,
    args=args,
    train_dataset=train_dataset,
    loss=loss,
)
trainer.train()
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/sampler.py#L115-L183)


### `MultiDatasetDefaultBatchSampler` {#sentence_transformers.base.sampler.MultiDatasetDefaultBatchSampler}

```python
class sentence_transformers.base.sampler.MultiDatasetDefaultBatchSampler(
    dataset: ConcatDataset,
    batch_samplers: list[BatchSampler],
    generator: torch.Generator | None = None,
    seed: int = 0,
)
```

기반 클래스: `SetEpochMixin`, `BatchSampler`, `ABC`

여러 배치 샘플러에서 배치를 생성하는 추상 기반 배치 샘플러입니다. 특정 샘플링 전략을 구현하려면 이 클래스를 서브클래싱해야 하며, 직접 사용할 수는 없습니다.

**매개변수**

- **`dataset`** (`ConcatDataset`): 여러 데이터세트를 연결한 것입니다.
- **`batch_samplers`** (`List[BatchSampler]`): ConcatDataset의 각 데이터세트마다 하나씩 있는 배치 샘플러의 리스트입니다.
- **`generator`** (`torch.Generator, optional`): 재현 가능한 샘플링을 위한 생성기입니다. 기본값은 None입니다.
- **`seed`** (`int`): 재현성을 보장하기 위한 난수 생성기의 시드입니다. 기본값은 0입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/sampler.py#L684-L726)


### `RoundRobinBatchSampler` {#sentence_transformers.base.sampler.RoundRobinBatchSampler}

```python
class sentence_transformers.base.sampler.RoundRobinBatchSampler(
    dataset: ConcatDataset,
    batch_samplers: list[BatchSampler],
    generator: torch.Generator | None = None,
    seed: int = 0,
)
```

기반 클래스: `MultiDatasetDefaultBatchSampler`

하나가 소진될 때까지 여러 배치 샘플러에서 라운드 로빈 방식으로 배치를 생성하는 배치 샘플러입니다. 이 샘플러에서는 각 데이터세트의 모든 샘플이 사용될 가능성은 낮지만, 각 데이터세트에서 균등하게 샘플링하는 것은 보장됩니다.

**매개변수**

- **`dataset`** (`ConcatDataset`): 여러 데이터세트를 연결한 것입니다.
- **`batch_samplers`** (`List[BatchSampler]`): ConcatDataset의 각 데이터세트마다 하나씩 있는 배치 샘플러의 리스트입니다.
- **`generator`** (`torch.Generator, optional`): 재현 가능한 샘플링을 위한 생성기입니다. 기본값은 None입니다.
- **`seed`** (`int`): 재현성을 보장하기 위한 난수 생성기의 시드입니다. 기본값은 0입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/sampler.py#L729-L756)


### `ProportionalBatchSampler` {#sentence_transformers.base.sampler.ProportionalBatchSampler}

```python
class sentence_transformers.base.sampler.ProportionalBatchSampler(
    dataset: ConcatDataset,
    batch_samplers: list[BatchSampler],
    generator: torch.Generator | None = None,
    seed: int = 0,
)
```

기반 클래스: `MultiDatasetDefaultBatchSampler`

모든 데이터세트가 동시에 소진될 때까지 각 데이터세트에서 크기에 비례해 샘플링하는 배치 샘플러입니다. 이 샘플러에서는 각 데이터세트의 모든 샘플이 사용되며, 더 큰 데이터세트에서 더 자주 샘플링합니다.

**매개변수**

- **`dataset`** (`ConcatDataset`): 여러 데이터세트를 연결한 것입니다.
- **`batch_samplers`** (`List[BatchSampler]`): ConcatDataset의 각 데이터세트마다 하나씩 있는 배치 샘플러의 리스트입니다.
- **`generator`** (`torch.Generator, optional`): 재현 가능한 샘플링을 위한 생성기입니다. 기본값은 None입니다.
- **`seed`** (`int`): 재현성을 보장하기 위한 난수 생성기의 시드입니다. 기본값은 0입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/sampler.py#L759-L791)
