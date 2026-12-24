<!-- 원문: https://docs.langchain.com/langsmith/multiple-scores | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 한 평가자에서 여러 점수 반환하기

사용자 지정 평가자나 요약 평가자가 여러 지표를 반환하면 유용할 때가 있습니다. 예를 들어 LLM 판정자가 여러 지표를 생성한다면, LLM을 여러 번 호출하는 대신 한 번 호출해 여러 지표를 생성함으로써 시간과 비용을 절약할 수 있습니다.

Python SDK에서 여러 점수를 반환하려면 다음 형식의 딕셔너리/객체 리스트를 반환하기만 하면 됩니다.

```python
[
    # 'key' is the metric name
    # 'score' is the value of a numerical metric
    {"key": string, "score": number},
    # 'value' is the value of a categorical metric
    {"key": string, "value": string},
    ... # You may log as many as you wish
]
```

JS/TS SDK에서는 'results' 키에 위 형식의 리스트가 있는 객체를 반환합니다.

```typescript
{results: [{ key: string, score: number }, ...]};
```

각 딕셔너리에는 [피드백 필드](feedback-data-format.md)의 일부 또는 전부를 넣을 수 있습니다. 자세한 내용은 링크된 문서를 확인하세요.

예제:

- Python: `langsmith>=0.2.0` 필요
- TypeScript: 여러 점수 지원은 `langsmith@0.1.32` 이상에서 사용할 수 있습니다.

=== "Python"

    ```python
    def multiple_scores(outputs: dict, reference_outputs: dict) -> list[dict]:
        # Replace with real evaluation logic.
        precision = 0.8
        recall = 0.9
        f1 = 0.85
        return [
            {"key": "precision", "score": precision},
            {"key": "recall", "score": recall},
            {"key": "f1", "score": f1},
        ]
    ```

결과 실험의 행에는 각 점수가 표시됩니다.

![multiple_scores.png](../../langsmith/img/multiple-scores.png.webp)

## 관련 문서

* [범주형 지표와 숫자형 지표 반환하기](metric-type.md)
