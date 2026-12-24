<!-- 원문: https://bge-model.com/API/abc/finetune/embedder/AbsRunner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AbsRunner

## AbsEmbedderTrainer

### `AbsEmbedderRunner` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderRunner}

```python
class FlagEmbedding.abc.finetune.embedder.AbsEmbedderRunner(
    model_args: AbsEmbedderModelArguments,
    data_args: AbsEmbedderDataArguments,
    training_args: AbsEmbedderTrainingArguments,
)
```

기반 클래스: `ABC`

임베딩 모델의 파인튜닝을 실행하는 추상 클래스입니다.

**매개변수**

- **`model_args`** (`AbsEmbedderModelArguments`): 모델 인수입니다.
- **`data_args`** (`AbsEmbedderDataArguments`): 데이터 인수입니다.
- **`training_args`** (`AbsEmbedderTrainingArguments`): 학습 인수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsRunner.py#L24-L151)

### 메서드

### `load_tokenizer_and_model` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderRunner.load_tokenizer_and_model}

```python
@abstractmethod
load_tokenizer_and_model() -> Tuple[PreTrainedTokenizer, AbsEmbedderModel]
```

토크나이저와 모델을 로드하는 추상 메서드입니다.

**반환값**

- (`Tuple[PreTrainedTokenizer, AbsEmbedderModel]`): 로드한 토크나이저와 모델 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsRunner.py#L79-L86)

### `load_trainer` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderRunner.load_trainer}

```python
@abstractmethod
load_trainer() -> AbsEmbedderTrainer
```

트레이너를 로드하는 추상 메서드입니다.

**반환값**

- (`AbsEmbedderTrainer`): 로드한 트레이너 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsRunner.py#L88-L95)

### `load_train_dataset` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderRunner.load_train_dataset}

```python
load_train_dataset() -> AbsEmbedderTrainDataset
```

데이터 인수에 따라 학습 데이터세트를 로드합니다.

**반환값**

- (`AbsEmbedderTrainDataset`): 로드한 데이터세트 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsRunner.py#L97-L119)

### `load_data_collator` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderRunner.load_data_collator}

```python
load_data_collator() -> AbsEmbedderCollator
```

알맞은 데이터 콜레이터를 로드합니다.

**반환값**

- (`AbsEmbedderCollator`): 로드한 데이터 콜레이터입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsRunner.py#L121-L141)

### `run` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderRunner.run}

```python
run()
```

학습 과정을 실행합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsRunner.py#L143-L151)
