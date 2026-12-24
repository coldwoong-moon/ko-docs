<!-- 원문: https://bge-model.com/API/finetune/embedder/decoder_only/base/arguments.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 인수

### `DecoderOnlyEmbedderModelArguments` {#FlagEmbedding.finetune.embedder.decoder_only.base.DecoderOnlyEmbedderModelArguments}

```python
class FlagEmbedding.finetune.embedder.decoder_only.base.DecoderOnlyEmbedderModelArguments(
    model_name_or_path: str,
    config_name: str = None,
    tokenizer_name: str = None,
    cache_dir: str = None,
    trust_remote_code: bool = False,
    use_fast_tokenizer: bool = True,
    token: str = lambda: os.getenv('HF_TOKEN', None)(),
    peft_model_path: str = '',
    use_lora: bool = True,
    lora_rank: int = 64,
    lora_alpha: float = 16,
    lora_dropout: float = 0.1,
    target_modules: List[str] = default_target_modules(),
    use_flash_attn: bool = False,
    use_slow_tokenizer: bool = False,
    from_peft: str = None,
    modules_to_save: List[str] = None,
    raw_peft: str = None,
    additional_special_tokens: Optional[str] = None,
    save_merged_lora_model: bool = False,
    only_merge_lora_model: bool = False,
)
```

기반 클래스: `AbsEmbedderModelArguments`

디코더 전용 베이스 모델의 모델 인수 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/base/arguments.py#L11-L76)
