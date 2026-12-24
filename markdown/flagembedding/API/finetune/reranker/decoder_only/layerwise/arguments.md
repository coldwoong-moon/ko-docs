<!-- 원문: https://bge-model.com/API/finetune/reranker/decoder_only/layerwise/arguments.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 인수

### `RerankerModelArguments` {#FlagEmbedding.finetune.reranker.decoder_only.layerwise.RerankerModelArguments}

```python
class FlagEmbedding.finetune.reranker.decoder_only.layerwise.RerankerModelArguments(
    model_name_or_path: str,
    config_name: str = None,
    tokenizer_name: str = None,
    cache_dir: str = None,
    trust_remote_code: bool = False,
    model_type: str = 'from_raw_model',
    use_fast_tokenizer: bool = True,
    token: str = lambda: os.getenv('HF_TOKEN', None)(),
    use_lora: bool = True,
    lora_rank: int = 64,
    lora_alpha: float = 16,
    lora_dropout: float = 0.1,
    target_modules: List[str] = default_target_modules(),
    modules_to_save: List[str] = None,
    use_flash_attn: bool = False,
    from_peft: str = None,
    raw_peft: List[str] = None,
    save_merged_lora_model: bool = False,
    start_layer: int = 8,
    head_multi: bool = False,
    head_type: str = 'simple',
)
```

기반 클래스: `AbsRerankerModelArguments`

디코더 전용 리랭커의 모델 인수 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/reranker/decoder_only/layerwise/arguments.py#L11-L78)
