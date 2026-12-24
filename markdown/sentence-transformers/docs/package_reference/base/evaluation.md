<!-- 원문: https://www.sbert.net/docs/package_reference/base/evaluation.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가

### `BaseEvaluator` {#sentence_transformers.base.evaluation.BaseEvaluator}

```python
class sentence_transformers.base.evaluation.BaseEvaluator()
```

모든 평가기의 기반 클래스입니다. 특히 이 클래스는 `greater_is_better`와 `primary_metric` 어트리뷰트를 도입합니다. 전자는 평가 점수가 높을수록 더 좋은지를 나타내는 불리언으로, 학습 인수에서 `load_best_model_at_end`가 `True`로 설정된 경우 최고의 체크포인트를 선택하는 데 사용됩니다.

후자는 평가기의 주요 지표를 나타내는 문자열입니다. 평가기가 지표의 딕셔너리를 반환할 때는 항상 정의해야 하며, 주요 지표는 모델 선택과 로깅 중 하나 이상에 사용되는 주요 지표를 가리키는 키입니다.

사용자 지정 평가기를 만들려면 이 클래스를 확장하고 __call__을 구현하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/evaluation/evaluator.py#L10-L97)

### `SequentialEvaluator` {#sentence_transformers.base.evaluation.SequentialEvaluator}

```python
class sentence_transformers.base.evaluation.SequentialEvaluator(
    evaluators: Iterable[BaseEvaluator],
    main_score_function=lambda scores: scores[-1],
)
```

기반 클래스: `BaseEvaluator`

이 평가기에는 여러 하위 평가기를 전달할 수 있습니다. 모델을 평가할 때 데이터가 모든 하위 평가기에 순차적으로 전달됩니다.

모든 점수는 최종 점수 값 하나를 도출하는 'main_score_function'에 전달됩니다.

**매개변수**

- **`evaluators`** (`Iterable[BaseEvaluator]`): BaseEvaluator 객체의 모음입니다.
- **`main_score_function`** (`function, optional`): 점수 리스트를 받아 주요 점수를 반환하는 함수입니다. 기본적으로 리스트의 마지막 점수를 선택합니다.

**예제**

```python
evaluator1 = BinaryClassificationEvaluator(...)
evaluator2 = InformationRetrievalEvaluator(...)
evaluator3 = MSEEvaluator(...)
seq_evaluator = SequentialEvaluator([evaluator1, evaluator2, evaluator3])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/evaluation/sequential.py#L12-L64)
