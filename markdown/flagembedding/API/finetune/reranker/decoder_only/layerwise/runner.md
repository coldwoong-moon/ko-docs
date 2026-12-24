<!-- 원문: https://bge-model.com/API/finetune/reranker/decoder_only/layerwise/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `DecoderOnlyRerankerRunner` {#FlagEmbedding.finetune.reranker.decoder_only.layerwise.DecoderOnlyRerankerRunner}

```python
class FlagEmbedding.finetune.reranker.decoder_only.layerwise.DecoderOnlyRerankerRunner(
    model_args: RerankerModelArguments,
    data_args: AbsRerankerDataArguments,
    training_args: AbsRerankerTrainingArguments,
)
```

기반 클래스: `AbsRerankerRunner`

파인튜닝을 위한 디코더 전용 계층별 리랭커 러너입니다.

**매개변수**

- **`model_args`** (`RerankerModelArguments`): 모델 인수 인스턴스입니다.
- **`data_args`** (`AbsRerankerDataArguments`): 데이터 인수 인스턴스입니다.
- **`training_args`** (`AbsRerankerTrainingArguments`): 트레이너 인수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/layerwise/runner.py#L18-L109)

#### `load_tokenizer_and_model` {#FlagEmbedding.finetune.reranker.decoder_only.layerwise.DecoderOnlyRerankerRunner.load_tokenizer_and_model}

```python
load_tokenizer_and_model() -> Tuple[PreTrainedTokenizer, AbsRerankerModel]
```

토크나이저와 모델을 로드합니다.

**반환값**

- (`Tuple[PreTrainedTokenizer, AbsEmbedderModel]`): 토크나이저와 모델 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/layerwise/runner.py#L35-L80)

#### `load_trainer` {#FlagEmbedding.finetune.reranker.decoder_only.layerwise.DecoderOnlyRerankerRunner.load_trainer}

```python
load_trainer() -> DecoderOnlyRerankerTrainer
```

트레이너를 로드합니다.

**반환값**

- (`DecoderOnlyRerankerTrainer`): 로드한 트레이너 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/layerwise/runner.py#L82-L95)

#### `run` {#FlagEmbedding.finetune.reranker.decoder_only.layerwise.DecoderOnlyRerankerRunner.run}

```python
run()
```

파인튜닝을 실행합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/layerwise/runner.py#L97-L109)
