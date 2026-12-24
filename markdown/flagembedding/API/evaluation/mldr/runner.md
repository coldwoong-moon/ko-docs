<!-- 원문: https://bge-model.com/API/evaluation/mldr/runner.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 러너

### `MLDREvalRunner` {#FlagEmbedding.evaluation.mldr.MLDREvalRunner}

```python
class FlagEmbedding.evaluation.mldr.MLDREvalRunner(
    eval_args: AbsEvalArgs,
    model_args: AbsEvalModelArgs,
)
```

기반 클래스: `AbsEvalRunner`

MIRACL의 평가 러너입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mldr/runner.py#L6-L23)

#### `load_data_loader` {#FlagEmbedding.evaluation.mldr.MLDREvalRunner.load_data_loader}

```python
load_data_loader() -> MLDREvalDataLoader
```

인수에 따라 데이터 로더 인스턴스를 로드합니다.

**반환값**

- (`MLDREvalDataLoader`): MLDR 데이터 로더 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mldr/runner.py#L10-L23)
