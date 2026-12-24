<!-- 원문: https://bge-model.com/API/abc/finetune/embedder/AbsArguments.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AbsArguments

### `AbsRerankerModelArguments` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerModelArguments}

```python
class FlagEmbedding.abc.finetune.reranker.AbsRerankerModelArguments(
    model_name_or_path: str,
    config_name: str = None,
    tokenizer_name: str = None,
    cache_dir: str = None,
    trust_remote_code: bool = False,
    model_type: str = 'encoder',
    use_fast_tokenizer: bool = True,
    token: str = lambda: os.getenv('HF_TOKEN', None)(),
)
```

리랭커 모델 인수의 추상 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsArguments.py#L8-L44)

### `AbsRerankerDataArguments` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerDataArguments}

```python
class FlagEmbedding.abc.finetune.reranker.AbsRerankerDataArguments(
    train_data: str = None,
    cache_path: Optional[str] = None,
    train_group_size: int = 8,
    query_max_len: int = 32,
    passage_max_len: int = 128,
    max_len: int = 512,
    pad_to_multiple_of: Optional[int] = None,
    max_example_num_per_dataset: int = 100000000,
    query_instruction_for_rerank: str = None,
    query_instruction_format: str = '{}{}',
    knowledge_distillation: bool = False,
    passage_instruction_for_rerank: Optional[str] = None,
    passage_instruction_format: Optional[str] = '{}{}',
    shuffle_ratio: float = 0.0,
    sep_token: str = '\n',
)
```

리랭커 데이터 인수의 추상 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsArguments.py#L51-L136)
