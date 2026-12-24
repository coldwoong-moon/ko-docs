<!-- 원문: https://bge-model.com/API/finetune/embedder/encoder_only/base/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `EncoderOnlyEmbedderRunner` {#FlagEmbedding.finetune.embedder.encoder_only.base.EncoderOnlyEmbedderRunner}

```python
class FlagEmbedding.finetune.embedder.encoder_only.base.EncoderOnlyEmbedderRunner(
    model_args: AbsEmbedderModelArguments,
    data_args: AbsEmbedderDataArguments,
    training_args: AbsEmbedderTrainingArguments,
)
```

기반 클래스: `AbsEmbedderRunner`

베이스 임베딩 모델의 파인튜닝 러너입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/runner.py#L15-L87)

#### `load_tokenizer_and_model` {#FlagEmbedding.finetune.embedder.encoder_only.base.EncoderOnlyEmbedderRunner.load_tokenizer_and_model}

```python
load_tokenizer_and_model() -> Tuple[PreTrainedTokenizer, AbsEmbedderModel]
```

토크나이저와 모델을 로드합니다.

**반환값**

- (`Tuple[PreTrainedTokenizer, AbsEmbedderModel]`): 토크나이저와 모델 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/runner.py#L19-L70)

#### `load_trainer` {#FlagEmbedding.finetune.embedder.encoder_only.base.EncoderOnlyEmbedderRunner.load_trainer}

```python
load_trainer() -> EncoderOnlyEmbedderTrainer
```

트레이너를 로드합니다.

**반환값**

- (`EncoderOnlyEmbedderTrainer`): 로드한 트레이너 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/base/runner.py#L72-L87)
