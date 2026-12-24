<!-- 원문: https://bge-model.com/API/evaluation/beir/evaluator.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가기

### `BEIREvaluator` {#FlagEmbedding.evaluation.beir.evaluator.BEIREvaluator}

```python
class FlagEmbedding.evaluation.beir.evaluator.BEIREvaluator(
    eval_name: str,
    data_loader: AbsEvalDataLoader,
    overwrite: bool = False,
)
```

기반 클래스: `AbsEvaluator`

BEIR의 평가기 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/beir/evaluator.py#L12-L454)
