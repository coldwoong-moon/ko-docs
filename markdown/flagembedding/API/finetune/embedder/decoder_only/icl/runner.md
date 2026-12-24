<!-- 원문: https://bge-model.com/API/finetune/embedder/decoder_only/icl/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `DecoderOnlyEmbedderICLRunner` {#FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLRunner}

```python
class FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLRunner(
    model_args: DecoderOnlyEmbedderICLModelArguments,
    data_args: DecoderOnlyEmbedderICLDataArguments,
    training_args: AbsEmbedderTrainingArguments,
)
```

기반 클래스: `AbsEmbedderRunner`

디코더 전용 icl 모델의 러너 클래스입니다.

**매개변수**

- **`model_args`** (`DecoderOnlyEmbedderICLModelArguments`): 모델 인수 인스턴스입니다.
- **`data_args`** (`DecoderOnlyEmbedderICLDataArguments`): 데이터 인수 인스턴스입니다.
- **`training_args`** (`AbsEmbedderTrainingArguments`): 트레이너 인수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/icl/runner.py#L18-L159)

#### `load_tokenizer_and_model` {#FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLRunner.load_tokenizer_and_model}

```python
load_tokenizer_and_model() -> Tuple[PreTrainedTokenizer, AbsEmbedderModel]
```

토크나이저와 모델을 로드합니다.

**반환값**

- (`Tuple[PreTrainedTokenizer, AbsEmbedderModel]`): 토크나이저와 모델 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/icl/runner.py#L37-L103)

#### `load_train_dataset` {#FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLRunner.load_train_dataset}

```python
load_train_dataset() -> DecoderOnlyEmbedderICLSameDatasetTrainDataset
```

학습용 데이터세트 인스턴스를 로드합니다.

**예외**

- **`NotImplementedError`**: `DecoderOnlyEmbedderICLRunner`에서는 `same_dataset_within_batch`만 지원합니다.

**반환값**

- (`DecoderOnlyEmbedderICLSameDatasetTrainDataset`): 데이터세트 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/icl/runner.py#L122-L144)

#### `load_trainer` {#FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLRunner.load_trainer}

```python
load_trainer() -> DecoderOnlyEmbedderICLTrainer
```

트레이너를 로드합니다.

**반환값**

- (`DecoderOnlyEmbedderICLTrainer`): 로드한 트레이너 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/icl/runner.py#L105-L120)

#### `run` {#FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLRunner.run}

```python
run()
```

파인튜닝을 실행합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/icl/runner.py#L146-L159)
