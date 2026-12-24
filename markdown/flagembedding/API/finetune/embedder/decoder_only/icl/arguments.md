<!-- 원문: https://bge-model.com/API/finetune/embedder/decoder_only/icl/arguments.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 인수

### `DecoderOnlyEmbedderICLModelArguments` {#FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLModelArguments}

```python
class FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLModelArguments(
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

디코더 전용 icl 모델의 모델 인수 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/icl/arguments.py#L14-L79)

### `DecoderOnlyEmbedderICLDataArguments` {#FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLDataArguments}

```python
class FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLDataArguments(
    train_data: str = None,
    cache_path: Optional[str] = None,
    train_group_size: int = 8,
    query_max_len: int = 32,
    passage_max_len: int = 128,
    pad_to_multiple_of: Optional[int] = None,
    max_example_num_per_dataset: int = 100000000,
    query_instruction_for_retrieval: str = None,
    query_instruction_format: str = '{}{}',
    knowledge_distillation: bool = False,
    passage_instruction_for_retrieval: Optional[str] = None,
    passage_instruction_format: Optional[str] = '{}{}',
    shuffle_ratio: float = 0.0,
    same_dataset_within_batch: bool = False,
    small_threshold: int = 0,
    drop_threshold: int = 0,
    example_query_max_len: int = 64,
    example_passage_max_len: int = 96,
    retrieval_use_examples: bool = True,
    icl_suffix_str: str = '\nResponse:',
)
```

기반 클래스: `AbsEmbedderDataArguments`

디코더 전용 icl 모델의 데이터 인수 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/icl/arguments.py#L82-L102)
