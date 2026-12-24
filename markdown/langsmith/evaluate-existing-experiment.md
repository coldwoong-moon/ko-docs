<!-- 원문: https://docs.langchain.com/langsmith/evaluate-existing-experiment | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 기존 실험에 평가자 추가하기(Python 전용)

기존 실험의 평가는 현재 Python SDK에서만 지원됩니다.

실험을 실행한 뒤 **애플리케이션을 다시 실행하지 않고 새 평가 지표를 추가**하고 싶을 수 있습니다. 새 평가자를 추가했거나 기존 결과에 다른 채점 기준을 적용하려는 경우에 유용합니다. 모든 예제에서 대상 함수를 다시 실행하는 대신 기존 실험 트레이스를 직접 평가할 수 있습니다.

기존 실험에 평가자를 추가하려면 대상 함수 대신 실험 이름이나 ID를 `evaluate()` / `aevaluate()`에 전달합니다. 평가자는 원래 실험의 캐시된 트레이스에서 실행되며, 기록된 입력, 출력, 중간 단계에 접근합니다.

## 예제

```python
from langsmith import evaluate

def always_half(inputs: dict, outputs: dict) -> float:
    return 0.5

experiment_name = "my-experiment:abc"  # Replace with an actual experiment name or ID

evaluate(experiment_name, evaluators=[always_half])
```

## 관련 주제

* [실험에서 실패한 예제 재시도하기](evaluate-with-retry.md)
* [평가 실행하기](evaluate-llm-application.md)
* [비동기로 평가 실행하기](evaluation-async.md)
