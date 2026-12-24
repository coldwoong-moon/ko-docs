<!-- 원문: https://bge-model.com/API/abc/evaluation/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `AbsEvalRunner` {#FlagEmbedding.abc.evaluation.AbsEvalRunner}

```python
class FlagEmbedding.abc.evaluation.AbsEvalRunner(
    eval_args: AbsEvalArgs,
    model_args: AbsEvalModelArgs,
)
```

평가 러너의 추상 클래스입니다.

**매개변수**

- **`eval_args`** (`AbsEvalArgs`): 평가 인수를 담은 :class:AbsEvalArgs 객체입니다.
- **`model_args`** (`AbsEvalModelArgs`): 모델 인수를 담은 :class:AbsEvalModelArgs 객체입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/runner.py#L16-L229)
