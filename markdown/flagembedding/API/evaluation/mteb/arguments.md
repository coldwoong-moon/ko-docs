<!-- 원문: https://bge-model.com/API/evaluation/mteb/arguments.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 인수

### `MTEBEvalArgs` {#FlagEmbedding.evaluation.mteb.arguments.MTEBEvalArgs}

```python
class FlagEmbedding.evaluation.mteb.arguments.MTEBEvalArgs(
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
    languages: List[str] = None,
    tasks: List[str] = None,
    task_types: List[str] = None,
    use_special_instructions: bool = False,
    examples_path: str = None,
)
```

기반 클래스: `AbsEvalArgs`

MTEB 평가용 인수 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mteb/arguments.py#L7-L26)
