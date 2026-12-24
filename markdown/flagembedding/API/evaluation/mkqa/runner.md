<!-- 원문: https://bge-model.com/API/evaluation/mkqa/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `MKQAEvalRunner` {#FlagEmbedding.evaluation.mkqa.MKQAEvalRunner}

```python
class FlagEmbedding.evaluation.mkqa.MKQAEvalRunner(
    eval_args: AbsEvalArgs,
    model_args: AbsEvalModelArgs,
)
```

기반 클래스: `AbsEvalRunner`

MKQA의 평가 러너입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/runner.py#L7-L37)

#### `load_data_loader` {#FlagEmbedding.evaluation.mkqa.MKQAEvalRunner.load_data_loader}

```python
load_data_loader() -> MKQAEvalDataLoader
```

인수에 따라 데이터 로더 인스턴스를 로드합니다.

**반환값**

- (`MKQAEvalDataLoader`): MKQA 데이터 로더 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/runner.py#L11-L24)

#### `load_evaluator` {#FlagEmbedding.evaluation.mkqa.MKQAEvalRunner.load_evaluator}

```python
load_evaluator() -> MKQAEvaluator
```

인수에 따라 평가기 인스턴스를 로드합니다.

**반환값**

- (`MKQAEvaluator`): MKQA 평가기 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/runner.py#L26-L37)
