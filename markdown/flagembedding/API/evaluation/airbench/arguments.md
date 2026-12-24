<!-- 원문: https://bge-model.com/API/evaluation/airbench/arguments.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 인수

### `AIRBenchEvalModelArgs` {#FlagEmbedding.evaluation.air_bench.AIRBenchEvalModelArgs}

```python
class FlagEmbedding.evaluation.air_bench.AIRBenchEvalModelArgs(
    embedder_name_or_path: str,
    embedder_model_class: Optional[str] = None,
    normalize_embeddings: bool = True,
    pooling_method: str = 'cls',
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
    model_cache_dir: str = None,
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

AIR Bench용 평가 모델 인수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/air_bench/arguments.py#L6-L118)
