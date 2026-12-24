<!-- 원문: https://bge-model.com/API/evaluation/beir/data_loader.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터 로더

### `BEIREvalDataLoader` {#FlagEmbedding.evaluation.beir.data_loader.BEIREvalDataLoader}

```python
class FlagEmbedding.evaluation.beir.data_loader.BEIREvalDataLoader(
    eval_name: str,
    dataset_dir: Optional[str] = None,
    cache_dir: Optional[str] = None,
    token: Optional[str] = None,
    force_redownload: bool = False,
)
```

기반 클래스: `AbsEvalDataLoader`

BEIR용 데이터 로더 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/beir/data_loader.py#L15-L471)
