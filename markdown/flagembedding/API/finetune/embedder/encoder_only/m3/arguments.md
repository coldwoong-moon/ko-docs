<!-- 원문: https://bge-model.com/API/finetune/embedder/encoder_only/m3/arguments.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 인수

### `EncoderOnlyEmbedderM3ModelArguments` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3ModelArguments}

```python
class FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3ModelArguments(
    model_name_or_path: str,
    config_name: str = None,
    tokenizer_name: str = None,
    cache_dir: str = None,
    trust_remote_code: bool = False,
    use_fast_tokenizer: bool = True,
    token: str = lambda: os.getenv('HF_TOKEN', None)(),
    colbert_dim: int = -1,
)
```

기반 클래스: `AbsEmbedderModelArguments`

M3의 모델 인수 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/arguments.py#L9-L14)

### `EncoderOnlyEmbedderM3TrainingArguments` {#FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3TrainingArguments}

```python
class FlagEmbedding.finetune.embedder.encoder_only.m3.EncoderOnlyEmbedderM3TrainingArguments(
    negatives_cross_device: bool = False,
    temperature: Optional[float] = 0.02,
    fix_position_embedding: bool = False,
    sentence_pooling_method: str = 'cls',
    normalize_embeddings: bool = True,
    sub_batch_size: Optional[int] = None,
    kd_loss_type: str = 'kl_div',
    use_mrl: bool = False,
    mrl_dims: List[int] = lambda: [](),
    unified_finetuning: bool = False,
    use_self_distill: bool = False,
    fix_encoder: bool = False,
    self_distill_start_step: int = -1,
)
```

기반 클래스: `AbsEmbedderTrainingArguments`

M3의 학습 인수 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/encoder_only/m3/arguments.py#L17-L25)
