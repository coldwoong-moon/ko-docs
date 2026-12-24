<!-- 원문: https://docs.langchain.com/langsmith/metric-type | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 범주형 지표와 숫자형 지표 반환하기

LangSmith는 범주형 지표와 숫자형 지표를 모두 지원하며, 사용자 지정 평가자를 작성할 때 둘 중 어느 것이든 반환할 수 있습니다.

평가자 결과가 숫자형 지표로 기록되려면 다음과 같이 반환해야 합니다.

* (Python 전용) `int`, `float`, `bool`
* `{"key": "metric_name", "score": int | float | bool}` 형식의 딕셔너리

평가자 결과가 범주형 지표로 기록되려면 다음과 같이 반환해야 합니다.

* (Python 전용) `str`
* `{"key": "metric_name", "value": str | int | float | bool}` 형식의 딕셔너리

몇 가지 예는 다음과 같습니다.

- Python: `langsmith>=0.2.0` 필요
- TypeScript: 여러 점수 지원은 `langsmith@0.1.32` 이상에서 사용할 수 있습니다.

=== "Python"

    ```python
    def numerical_metric(inputs: dict, outputs: dict, reference_outputs: dict) -> float:
        # Evaluation logic...
        return 0.8
        # Equivalently
        # return {"score": 0.8}
        # Or
        # return {"key": "numerical_metric", "score": 0.8}

    def categorical_metric(inputs: dict, outputs: dict, reference_outputs: dict) -> str:
        # Evaluation logic...
        return "english"
        # Equivalently
        # return {"key": "categorical_metric", "score": "english"}
        # Or
        # return {"score": "english"}
    ```

## 관련 문서

* [한 평가자에서 여러 지표 반환하기](multiple-scores.md)
