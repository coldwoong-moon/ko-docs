<!-- 원문: https://bge-model.com/API/evaluation/msmarco/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `MSMARCOEvalRunner` {#FlagEmbedding.evaluation.msmarco.MSMARCOEvalRunner}

```python
class FlagEmbedding.evaluation.msmarco.MSMARCOEvalRunner(
    eval_args: AbsEvalArgs,
    model_args: AbsEvalModelArgs,
)
```

기반 클래스: `AbsEvalRunner`

MSMARCO의 평가 러너입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/msmarco/runner.py#L6-L23)

#### `load_data_loader` {#FlagEmbedding.evaluation.msmarco.MSMARCOEvalRunner.load_data_loader}

```python
load_data_loader() -> MSMARCOEvalDataLoader
```

인수에 따라 데이터 로더 인스턴스를 로드합니다.

**반환값**

- (`MSMARCOEvalDataLoader`): MSMARCO 데이터 로더 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/msmarco/runner.py#L10-L23)
