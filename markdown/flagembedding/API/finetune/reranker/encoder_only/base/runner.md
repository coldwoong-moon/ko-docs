<!-- 원문: https://bge-model.com/API/finetune/reranker/encoder_only/base/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `EncoderOnlyRerankerRunner` {#FlagEmbedding.finetune.reranker.encoder_only.base.EncoderOnlyRerankerRunner}

```python
class FlagEmbedding.finetune.reranker.encoder_only.base.EncoderOnlyRerankerRunner(
    model_args: AbsRerankerModelArguments,
    data_args: AbsRerankerDataArguments,
    training_args: AbsRerankerTrainingArguments,
)
```

기반 클래스: `AbsRerankerRunner`

파인튜닝을 위한 인코더 전용 리랭커 러너입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/encoder_only/base/runner.py#L15-L76)

#### `load_tokenizer_and_model` {#FlagEmbedding.finetune.reranker.encoder_only.base.EncoderOnlyRerankerRunner.load_tokenizer_and_model}

```python
load_tokenizer_and_model() -> Tuple[PreTrainedTokenizer, AbsRerankerModel]
```

토크나이저와 모델을 로드합니다.

**반환값**

- (`Tuple[PreTrainedTokenizer, AbsEmbedderModel]`): 토크나이저와 모델 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/encoder_only/base/runner.py#L19-L61)

#### `load_trainer` {#FlagEmbedding.finetune.reranker.encoder_only.base.EncoderOnlyRerankerRunner.load_trainer}

```python
load_trainer() -> EncoderOnlyRerankerTrainer
```

트레이너를 로드합니다.

**반환값**

- (`EncoderOnlyRerankerTrainer`): 로드한 트레이너 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/encoder_only/base/runner.py#L63-L76)
