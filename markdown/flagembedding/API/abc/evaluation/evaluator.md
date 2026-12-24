<!-- 원문: https://bge-model.com/API/abc/evaluation/evaluator.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가기

### `AbsEvaluator` {#FlagEmbedding.abc.evaluation.AbsEvaluator}

```python
class FlagEmbedding.abc.evaluation.AbsEvaluator(
    eval_name: str,
    data_loader: AbsEvalDataLoader,
    overwrite: bool = False,
)
```

평가기의 기반 클래스입니다.

**매개변수**

- **`eval_name`** (`str`): 현재 평가의 실험 이름입니다.
- **`data_loader`** (`AbsEvalDataLoader`): 데이터를 다루는 data_loader입니다.
- **`overwrite`** (`bool`): True이면 기존 결과를 덮어씁니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/evaluator.py#L18-L500)
