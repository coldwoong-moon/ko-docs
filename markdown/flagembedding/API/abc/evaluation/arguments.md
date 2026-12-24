<!-- 원문: https://bge-model.com/API/abc/evaluation/arguments.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 인수

### `AbsEvalArgs` {#FlagEmbedding.abc.evaluation.AbsEvalArgs}

```python
class FlagEmbedding.abc.evaluation.AbsEvalArgs(
    eval_name: str = None,
    dataset_dir: Optional[str] = None,
    force_redownload: bool = False,
    dataset_names: Optional[str] = None,
    splits: str = 'test',
    corpus_embd_save_dir: str = None,
    output_dir: str = './search_results',
    search_top_k: int = 1000,
    rerank_top_k: int = 100,
    cache_path: str = None,
    token: str = lambda: os.getenv('HF_TOKEN', None)(),
    overwrite: bool = False,
    ignore_identical_ids: bool = False,
    k_values: int = lambda: [1, 3, 5, 10, 100, 1000](),
    eval_output_method: str = 'markdown',
    eval_output_path: str = './eval_results.md',
    eval_metrics: str = lambda: ['ndcg_at_10', 'recall_at_10'](),
)
```

평가 인수의 기반 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/arguments.py#L9-L78)

### `AbsEvalModelArgs` {#FlagEmbedding.abc.evaluation.AbsEvalModelArgs}

```python
class FlagEmbedding.abc.evaluation.AbsEvalModelArgs(
    embedder_name_or_path: str,
    embedder_model_class: Optional[str] = None,
    normalize_embeddings: bool = True,
    pooling_method: Optional[str] = None,
    use_fp16: bool = True,
    devices: Optional[str] = None,
    query_instruction_for_retrieval: Optional[str] = None,
    query_instruction_format_for_retrieval: str = '{}{}',
    examples_for_task: Optional[str] = None,
    examples_instruction_format: str = '{}{}',
    trust_remote_code: bool = False,
    reranker_name_or_path: Optional[str] = None,
    reranker_model_class: Optional[str] = None,
    reranker_peft_path: Optional[str] = None,
    use_bf16: bool = False,
    query_instruction_for_rerank: Optional[str] = None,
    query_instruction_format_for_rerank: str = '{}{}',
    passage_instruction_for_rerank: Optional[str] = None,
    passage_instruction_format_for_rerank: str = '{}{}',
    cache_dir: str = None,
    domain_for_pseudo_moe: Optional[str] = None,
    embedder_batch_size: int = 3000,
    reranker_batch_size: int = 3000,
    embedder_query_max_length: int = 512,
    embedder_passage_max_length: int = 512,
    truncate_dim: Optional[int] = None,
    reranker_query_max_length: Optional[int] = None,
    reranker_max_length: int = 512,
    normalize: bool = False,
    prompt: Optional[str] = None,
    cutoff_layers: List[int] = None,
    compress_ratio: int = 1,
    compress_layers: Optional[int] = None,
)
```

평가할 때 쓰는 모델 인수의 기반 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/arguments.py#L81-L196)
