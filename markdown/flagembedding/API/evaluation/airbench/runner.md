<!-- 원문: https://bge-model.com/API/evaluation/airbench/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `AIRBenchEvalRunner` {#FlagEmbedding.evaluation.air_bench.AIRBenchEvalRunner}

```python
class FlagEmbedding.evaluation.air_bench.AIRBenchEvalRunner(
    eval_args: AIRBenchEvalArgs,
    model_args: AIRBenchEvalModelArgs,
)
```

AIR Bench용 평가 러너입니다.

**매개변수**

- **`eval_args`** (`AIRBenchEvalArgs`): 평가 인수를 담은 :class:AIRBenchEvalArgs 객체입니다.
- **`model_args`** (`AIRBenchEvalModelArgs`): 모델 인수를 담은 :class:AIRBenchEvalModelArgs 객체입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/air_bench/runner.py#L12-L65)
