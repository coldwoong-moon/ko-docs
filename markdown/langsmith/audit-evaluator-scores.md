<!-- 원문: https://docs.langchain.com/langsmith/audit-evaluator-scores | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가자 점수를 감사하는 방법

LLM-as-a-judge 평가자가 항상 옳은 것은 아닙니다. 그래서 평가자가 남긴 점수를 사람이 직접 감사하고 필요하면 수정하는 것이 유용한 경우가 많습니다. LangSmith에서는 UI나 SDK에서 평가자 점수를 수정할 수 있습니다.

## 비교 보기에서

비교 보기에서 피드백 태그를 클릭하면 피드백 세부 정보가 표시됩니다. 거기서 오른쪽의 "편집" 아이콘을 클릭하면 수정 보기가 나타납니다. 그런 다음 "Make correction" 아래의 텍스트 상자에 원하는 점수를 입력합니다. 원한다면 수정에 설명을 붙일 수도 있습니다. 이 설명은 [퓨샷 평가자](create-few-shot-evaluators.md)를 사용할 때 유용하며, `few_shot_explanation` 프롬프트 변수 자리에 퓨샷 예제로 자동으로 삽입됩니다.

![평가자 감사 비교 보기](../../langsmith/img/corrections-comparison-view.png.webp)

## 실행 테이블에서

실행 테이블에서 "Feedback" 열을 찾아 피드백 태그를 클릭하면 피드백 세부 정보가 표시됩니다. 마찬가지로 오른쪽의 "편집" 아이콘을 클릭하면 수정 보기가 나타납니다.

![평가자 감사 실행 테이블](../../langsmith/img/corrections-runs-table.png.webp)

## SDK에서

SDK의 `update_feedback` 함수에 `correction` dict를 사용해 수정할 수 있습니다. UI에 렌더링되려면 숫자에 해당하는 `score` 키를 지정해야 합니다.

=== "Python"

    ```python
    import langsmith

    client = langsmith.Client()

    client.update_feedback(
        my_feedback_id,
        correction={
            "score": 1,
        },
    )
    ```
