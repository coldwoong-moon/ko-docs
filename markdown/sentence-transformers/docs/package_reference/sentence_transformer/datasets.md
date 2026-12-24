<!-- 원문: https://www.sbert.net/docs/package_reference/sentence_transformer/datasets.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데이터세트

!!! note

    `sentence_transformers.sentence_transformer.datasets` 클래스는 사용이 중단되었으며, [사용 중단된 학습 방식](../../sentence_transformer/training_overview.md#deprecated-training)과의 호환성을 위해서만 존재합니다.

    - 이제 [`SentenceLabelDataset`](#sentence_transformers.sentence_transformer.datasets.SentenceLabelDataset) 대신 `BatchSamplers.GROUP_BY_LABEL`을 지정해 [`GroupByLabelBatchSampler`](../base/sampler.md#sentence_transformers.base.sampler.GroupByLabelBatchSampler)를 사용할 수 있습니다. 이 샘플러는 서로 다른 P개의 레이블에서 각각 K개의 샘플을 뽑아 배치를 구성하므로, 모든 배치에 레이블이 2개 이상 있고 레이블마다 샘플이 2개 이상 있습니다.
    - 이제 [`NoDuplicatesDataLoader`](#sentence_transformers.sentence_transformer.datasets.NoDuplicatesDataLoader) 대신 `BatchSamplers.NO_DUPLICATES`를 지정해 [`NoDuplicatesBatchSampler`](../base/sampler.md#sentence_transformers.base.sampler.NoDuplicatesBatchSampler)를 사용할 수 있습니다.


`sentence_transformers.sentence_transformer.datasets`에는 학습 입력 예제를 구성하는 클래스가 있습니다.

## ParallelSentencesDataset

`ParallelSentencesDataset`은 다국어 학습에 사용합니다. 자세한 내용은 [다국어 학습](../../../examples/sentence_transformer/training/multilingual/README.md)을 참고하세요.


### `ParallelSentencesDataset` {#sentence_transformers.sentence_transformer.datasets.ParallelSentencesDataset}

```python
class sentence_transformers.sentence_transformer.datasets.ParallelSentencesDataset(
    student_model: SentenceTransformer,
    teacher_model: SentenceTransformer,
    batch_size: int = 8,
    use_embedding_cache: bool = True,
)
```

기반 클래스: `Dataset`

이 데이터세트 리더는 병렬 문장을 읽어 들이는 데 사용할 수 있습니다. 즉, 같은 문장을 여러 언어로 적고 탭으로 구분한 파일을 읽습니다. 예를 들어 파일은 다음과 같은 형태일 수 있습니다(EN       DE      ES): hello world     hallo welt  hola mundo second sentence zweiter satz    segunda oración

첫 번째 열의 문장은 주어진 임베더를 사용해 문장 임베딩으로 매핑됩니다. 예를 들어 임베더는 영어용 단일 언어 문장 임베딩 방법입니다. 다른 언어의 문장도 이 영어 문장 임베딩에 매핑됩니다.

데이터세트에서 샘플을 가져오면 문장 하나와 그 문장에 해당하는 문장 임베딩을 얻습니다.

teacher_model은 encode 함수를 구현하는 어떤 클래스든 될 수 있습니다. encode 함수는 문장 리스트를 받아 문장 임베딩 리스트를 반환합니다.

교사 모델이 주어졌을 때 학생 모델을 학습하기 위한 병렬 문장 데이터세트 리더입니다.

**매개변수**

- **`student_model`** (`SentenceTransformer`): 학습할 학생 문장 임베딩 모델입니다.
- **`teacher_model`** (`SentenceTransformer`): 데이터세트 파일의 첫 번째 열에 대한 문장 임베딩을 제공하는 교사 모델입니다.
- **`batch_size`** (`int, optional`): 학습 배치 크기입니다. 기본값은 8입니다.
- **`use_embedding_cache`** (`bool, optional`): 임베딩 캐시를 사용할지 여부입니다. 기본값은 True입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/datasets/parallel_sentences.py#L28-L207)


## SentenceLabelDataset

레이블이 있는 문장이 있고 트리플렛 손실로 학습하려는 경우 `SentenceLabelDataset`을 사용할 수 있습니다.


### `SentenceLabelDataset` {#sentence_transformers.sentence_transformer.datasets.SentenceLabelDataset}

```python
class sentence_transformers.sentence_transformer.datasets.SentenceLabelDataset(
    examples: list[InputExample],
    samples_per_label: int = 2,
    with_replacement: bool = False,
)
```

기반 클래스: `IterableDataset`

이 데이터세트는 한 배치에 같은 레이블의 예제가 여러 개 필요한 BATCH_HARD_TRIPLET_LOSS 같은 특정 트리플렛 손실에 사용할 수 있습니다.

한 번에 한 레이블에서 연속되고 무작위이며 고유한 샘플 n개를 뽑습니다. 이 과정을 레이블마다 반복합니다.

고유한 샘플이 n개보다 적은 레이블은 무시합니다. 이는 비복원 추출에도 적용되어, 레이블에 남은 샘플이 n개보다 적어지면 그 레이블을 건너뜁니다.

레이블 수가 배치 크기보다 많은지, 배치 크기가 레이블당 뽑는 샘플 수로 나누어떨어지는지는 *확인하지 않습니다*.

SentenceLabelDataset용 LabelSampler를 생성합니다.

**매개변수**

- **`examples`** (`List[InputExample]`): InputExample의 리스트입니다.
- **`samples_per_label`** (`int, optional`): 레이블마다 뽑는 연속되고 무작위이며 고유한 샘플의 개수입니다. 배치 크기는 samples_per_label의 배수여야 합니다. 기본값은 2입니다.
- **`with_replacement`** (`bool, optional`): True이면 각 샘플을 최대 한 번만 뽑습니다(레이블당 전체 샘플 수에 따라 다름). False이면 한 샘플을 여러 번의 추출에서 뽑을 수 있지만, 같은 추출에서 여러 번 뽑지는 않습니다. 기본값은 False입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/datasets/sentence_label.py#L23-L111)


## DenoisingAutoEncoderDataset

`DenoisingAutoEncoderDataset`은 TSDAE 방법을 사용한 비지도 학습에 사용합니다.


### `DenoisingAutoEncoderDataset` {#sentence_transformers.sentence_transformer.datasets.DenoisingAutoEncoderDataset}

```python
class sentence_transformers.sentence_transformer.datasets.DenoisingAutoEncoderDataset(
    sentences: list[str],
    noise_fn=lambda s: DenoisingAutoEncoderDataset.delete(s),
)
```

기반 클래스: `Dataset`

DenoisingAutoEncoderDataset은 texts=[noise_fn(sentence), sentence] 형식의 InputExample을 반환합니다. DenoisingAutoEncoderLoss와 함께 사용하며, 여기서 디코더는 노이즈가 없는 문장을 재구성하려고 합니다.

**매개변수**

- **`sentences`**: 문장 리스트입니다.
- **`noise_fn`**: 노이즈 함수입니다. 문자열을 받아 단어를 삭제하는 등 노이즈를 넣은 문자열을 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/datasets/denoising_auto_encoder.py#L21-L62)


## NoDuplicatesDataLoader

`NoDuplicatesDataLoader`를 MultipleNegativeRankingLoss와 함께 사용하면 같은 배치에 중복이 없도록 보장할 수 있습니다.


### `NoDuplicatesDataLoader` {#sentence_transformers.sentence_transformer.datasets.NoDuplicatesDataLoader}

```python
class sentence_transformers.sentence_transformer.datasets.NoDuplicatesDataLoader(
    train_examples,
    batch_size,
)
```

MultipleNegativesRankingLoss와 함께 사용하는 특수한 데이터 로더입니다. 이 데이터 로더는 같은 배치에 중복 문장이 없도록 보장합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/datasets/no_duplicates_dataloader.py#L17-L60)
