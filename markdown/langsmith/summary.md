<!-- 원문: https://docs.langchain.com/langsmith/summary | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 요약 평가자를 정의하는 방법

일부 지표는 실험의 개별 실행이 아니라 전체 실험 수준에서만 정의할 수 있습니다. 예를 들어 데이터셋의 모든 예제에 걸쳐 평가 대상의 전체 통과율이나 f1 점수를 계산하고 싶을 수 있습니다. 이를 요약 평가자라고 합니다.

## 기본 예제

여기서는 정밀도와 재현율을 결합한 f1 점수를 계산합니다.

이런 종류의 지표는 실험의 모든 예제에 대해서만 계산할 수 있으므로, 평가자는 outputs 리스트와 reference_outputs 리스트를 받습니다.

=== "Python"

    ```python
    def f1_score_summary_evaluator(outputs: list[dict], reference_outputs: list[dict]) -> dict:
        true_positives = 0
        false_positives = 0
        false_negatives = 0

        for output_dict, reference_output_dict in zip(outputs, reference_outputs):
            output = output_dict["class"]
            reference_output = reference_output_dict["class"]

            if output == "Toxic" and reference_output == "Toxic":
                true_positives += 1
            elif output == "Toxic" and reference_output == "Not toxic":
                false_positives += 1
            elif output == "Not toxic" and reference_output == "Toxic":
                false_negatives += 1

        if true_positives == 0:
            return {"key": "f1_score", "score": 0.0}

        precision = true_positives / (true_positives + false_positives)
        recall = true_positives / (true_positives + false_negatives)
        f1_score = 2 * (precision * recall) / (precision + recall)

        return {"key": "f1_score", "score": f1_score}
    ```

그런 다음 이 평가자를 다음과 같이 `evaluate` 메서드에 전달할 수 있습니다.

=== "Python"

    ```python
    from langsmith import Client

    ls_client = Client()
    dataset = ls_client.clone_public_dataset(
        "https://smith.langchain.com/public/3d6831e6-1680-4c88-94df-618c8e01fc55/d"
    )

    def bad_classifier(inputs: dict) -> dict:
        return {"class": "Not toxic"}

    def correct(outputs: dict, reference_outputs: dict) -> bool:
        """Row-level correctness evaluator."""
        return outputs["class"] == reference_outputs["label"]

    results = ls_client.evaluate(
        bad_classifier,
        data=dataset,
        evaluators=[correct],
        summary_evaluators=[pass_50],
    )
    ```

LangSmith UI에서 해당 키와 함께 요약 평가자의 점수가 표시됩니다.

![summary_eval.png](../../langsmith/img/summary-eval.png.webp)

## 요약 평가자 인수

요약 평가자 함수에는 정해진 인수 이름을 사용해야 합니다. 다음 인수 중 필요한 것만 골라 받을 수 있습니다.

* `inputs: list[dict]`: 데이터셋의 단일 예제에 해당하는 입력의 리스트.
* `outputs: list[dict]`: 주어진 입력에 대해 각 실험이 생성한 dict 출력의 리스트.
* `reference_outputs/referenceOutputs: list[dict]`: 예제와 연결된 참조 출력의 리스트(있는 경우).
* `runs: list[Run]`: 주어진 예제에 대해 두 실험이 생성한 전체 [Run](run-data-format.md) 객체의 리스트. 각 실행의 중간 단계나 메타데이터에 접근해야 할 때 사용하세요.
* `examples: list[Example]`: 예제 입력, 출력(있는 경우), 메타데이터(있는 경우)를 포함한 모든 데이터셋 [Example](example-data-format.md) 객체.

## 요약 평가자 출력

요약 평가자는 다음 타입 중 하나를 반환해야 합니다.

Python과 JS/TS

* `dict`: `{"key": ..., "score": ...}` 형식의 딕셔너리로 지표 이름과 숫자 또는 불리언 점수를 전달할 수 있습니다.
* `list[dict]`: 하나의 요약 평가자에서 여러 지표를 기록하기 위한 이러한 딕셔너리의 리스트.

현재 Python에서만 지원

* `int | float | bool`: 평균을 내거나 정렬하는 등의 작업을 할 수 있는 연속형 지표로 해석됩니다. 함수 이름이 지표 이름으로 사용됩니다.
