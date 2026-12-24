<!-- 원문: https://docs.langchain.com/langsmith/repetition | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 반복으로 평가하는 방법

LLM 출력은 결정적이지 않으므로 여러 번 반복해서 실행하면 시스템 성능을 더 정확하게 추정할 수 있습니다. 출력은 반복마다 다를 수 있습니다. 반복은 에이전트처럼 변동성이 큰 시스템에서 노이즈를 줄이는 방법입니다.

## 실험에 반복 설정하기

`evaluate` / `aevaluate` 함수([Python](https://reference.langchain.com/python/langsmith/evaluation/_runner/evaluate), [TypeScript](https://reference.langchain.com/javascript/langsmith/evaluation/EvaluateOptions))에 선택적 `num_repetitions` 매개변수를 추가해 데이터셋의 각 예제를 몇 번 평가할지 지정합니다. 예를 들어 데이터셋에 예제가 5개 있고 `num_repetitions=5`로 설정하면 각 예제가 5번 실행되어 총 25번 실행됩니다.

=== "Python"

    ```python
    from langsmith import evaluate

    results = evaluate(
        lambda inputs: label_text(inputs["text"]),
        data=dataset_name,
        evaluators=[correct_label],
        experiment_prefix="Toxic Queries",
        num_repetitions=3,
    )
    ```

## 반복으로 실행한 실험의 결과 보기

[반복](#)으로 실험을 실행했다면 출력 결과 열에 화살표가 표시되어 테이블에서 출력을 볼 수 있습니다. 반복의 각 실행을 보려면 출력 셀에 마우스를 올리고 펼친 보기를 클릭하세요. 반복으로 실험을 실행하면 LangSmith는 테이블에 각 피드백 점수의 평균을 표시합니다. 피드백 점수를 클릭하면 개별 실행의 피드백 점수나 반복 전체의 표준 편차를 볼 수 있습니다.

![반복](../../langsmith/img/repetitions.png.webp)
