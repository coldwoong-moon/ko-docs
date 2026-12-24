<!-- 원문: https://bge-model.com/API/abc/finetune/reranker/AbsRunner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AbsRunner

## AbsRerankerTrainer

### `AbsRerankerRunner` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerRunner}

```python
class FlagEmbedding.abc.finetune.reranker.AbsRerankerRunner(
    model_args: AbsRerankerModelArguments,
    data_args: AbsRerankerDataArguments,
    training_args: AbsRerankerTrainingArguments,
)
```

기반 클래스: `ABC`

리랭커 모델의 파인튜닝을 실행하는 추상 클래스입니다.

**매개변수**

- **`model_args`** (`AbsRerankerModelArguments`): 모델 인수입니다.
- **`data_args`** (`AbsRerankerDataArguments`): 데이터 인수입니다.
- **`training_args`** (`AbsRerankerTrainingArguments`): 학습 인수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsRunner.py#L24-L144)

### 메서드

### `load_tokenizer_and_model` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerRunner.load_tokenizer_and_model}

```python
@abstractmethod
load_tokenizer_and_model() -> Tuple[PreTrainedTokenizer, AbsRerankerModel]
```

토크나이저와 모델을 로드하는 추상 메서드입니다.

**반환값**

- (`Tuple[PreTrainedTokenizer, AbsRerankerModel]`): 로드한 토크나이저와 모델 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsRunner.py#L79-L86)

### `load_trainer` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerRunner.load_trainer}

```python
@abstractmethod
load_trainer() -> AbsRerankerTrainer
```

트레이너를 로드하는 추상 메서드입니다.

**반환값**

- (`AbsRerankerTrainer`): 로드한 트레이너 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsRunner.py#L88-L95)

### `load_train_dataset` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerRunner.load_train_dataset}

```python
load_train_dataset() -> AbsRerankerTrainDataset
```

데이터 인수에 따라 학습 데이터세트를 로드합니다.

**반환값**

- (`AbsRerankerTrainDataset`): 로드한 데이터세트 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsRunner.py#L97-L113)

### `load_data_collator` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerRunner.load_data_collator}

```python
load_data_collator() -> AbsRerankerCollator
```

알맞은 데이터 콜레이터를 로드합니다.

**반환값**

- (`AbsRerankerCollator`): 로드한 데이터 콜레이터입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsRunner.py#L115-L134)

### `run` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerRunner.run}

```python
run()
```

학습 과정을 실행합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsRunner.py#L136-L144)
