<!-- 원문: https://bge-model.com/API/finetune/reranker/decoder_only/base/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `DecoderOnlyEmbedderRunner` {#FlagEmbedding.finetune.embedder.decoder_only.base.DecoderOnlyEmbedderRunner}

```python
class FlagEmbedding.finetune.embedder.decoder_only.base.DecoderOnlyEmbedderRunner(
    model_args: DecoderOnlyEmbedderModelArguments,
    data_args: AbsEmbedderDataArguments,
    training_args: AbsEmbedderTrainingArguments,
)
```

기반 클래스: `AbsEmbedderRunner`

디코더 전용 임베딩 모델의 러너 클래스입니다.

**매개변수**

- **`model_args`** (`DecoderOnlyEmbedderModelArguments`): 모델 인수 인스턴스입니다.
- **`data_args`** (`AbsEmbedderDataArguments`): 데이터 인수 인스턴스입니다.
- **`training_args`** (`AbsEmbedderTrainingArguments`): 트레이너 인수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/base/runner.py#L17-L134)

#### `load_tokenizer_and_model` {#FlagEmbedding.finetune.embedder.decoder_only.base.DecoderOnlyEmbedderRunner.load_tokenizer_and_model}

```python
load_tokenizer_and_model() -> Tuple[PreTrainedTokenizer, AbsEmbedderModel]
```

토크나이저와 모델을 로드합니다.

**반환값**

- (`Tuple[PreTrainedTokenizer, AbsEmbedderModel]`): 토크나이저와 모델 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/base/runner.py#L36-L102)

#### `load_trainer` {#FlagEmbedding.finetune.embedder.decoder_only.base.DecoderOnlyEmbedderRunner.load_trainer}

```python
load_trainer() -> DecoderOnlyEmbedderTrainer
```

트레이너를 로드합니다.

**반환값**

- (`DecoderOnlyEmbedderTrainer`): 로드한 트레이너 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/base/runner.py#L104-L119)

#### `run` {#FlagEmbedding.finetune.embedder.decoder_only.base.DecoderOnlyEmbedderRunner.run}

```python
run()
```

파인튜닝을 실행합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/base/runner.py#L121-L134)
