<!-- 원문: https://docs.langchain.com/langsmith/assertions | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 어서션 사용하기

LangSmith Engine이 권장 사항의 트레이스에서 제안하는 어서션을 검토하고 편집한 다음, 오프라인 평가를 위한 데이터셋 예제로 저장합니다.

어서션은 영어로 쓴 기준을 자동화된 검사로 바꿉니다. 어서션은 올바른 답변에 포함되어야 하거나 포함되지 않아야 하는 내용에 대한 짧은 자유 형식의 주장입니다. [LangSmith Engine](https://docs.langchain.com/langsmith/engine)은 [권장 사항](https://docs.langchain.com/langsmith/engine-recommendations)의 근거가 되는 트레이스에 대한 어서션을 제안합니다. [단일 실행 주석 대기열](annotation-queues.md#single-run-annotation-queues)에서 이를 검토하고 편집하면 LangSmith가 [데이터셋 예제](example-data-format.md)에 저장합니다. 그러면 어떤 [오프라인 평가자](evaluation-concepts.md#offline-evaluations)든 애플리케이션의 새 출력이 각 주장을 충족하는지 확인할 수 있습니다.

실행의 출력이 잘못되었을 때 어서션을 사용하면 올바른 답변을 직접 작성하는 대신 설명할 수 있습니다.

!!! note

    **Assertions** 섹션은 LangSmith Engine이 오프라인 예제로 제안한 실행 항목에만 나타납니다. 다른 실행, [스레드](observability-concepts.md#threads) 항목, [쌍별 대기열](annotation-queues.md#pairwise-annotation-queues)에는 나타나지 않습니다. 어서션은 LangSmith UI에서만 사용할 수 있습니다.

## 제안된 어서션 검토하기

Engine이 제안하는 어서션을 검토하고 저장하려면 다음을 수행합니다.

1. Engine 권장 사항에서 **Engine proposed N examples**를 클릭한 다음 **Edit in annotation queue**를 클릭합니다. 자세한 내용은 [오프라인 예제 추가하기](https://docs.langchain.com/langsmith/engine-recommendations#add-offline-examples)를 참고하세요.
1. 주석 대기열의 측면 패널에서 **Assertions** 섹션을 찾습니다. Engine이 제안한 어서션으로 섹션을 채우고, 실행에는 **Proposed by Engine** 배너가 표시됩니다.
1. 각 어서션의 **key**와 **comment**를 편집합니다. key는 주장의 짧은 요약(예: `must_cite_source` 또는 `must_not_invent_url`)이고, comment는 주장을 설명하는 한 문장입니다.

    키는 자유 형식입니다. `must_`와 `must_not_` 접두사는 이름 지정 관례이며, LangSmith가 특별히 취급하지는 않습니다.

1. (선택 사항) **+ Add**를 클릭해 어서션을 추가하거나, 행의 삭제 아이콘을 클릭해 제거합니다.

    실행에 어서션이 있는 동안 LangSmith는 실행의 출력을 참조 출력이라는 레이블이 붙은 읽기 전용 어서션 미리 보기로 대체합니다. 데이터셋에 저장되는 것은 이 미리 보기입니다. 어서션은 이 실행이 생성한 내용이 아니라 올바른 답변에 포함되어야 하는 내용을 설명하므로 실행의 실제 출력은 저장되지 않습니다.

    프롬프트를 다듬는 등 예제를 저장하기 전에 실행의 **Inputs**를 편집하려면 대기열에서 [**Classic Trace View**](annotation-queues.md#data-formatting)를 활성화하세요. 어서션이 하나라도 남아 있는 동안 출력은 어서션 미리 보기로 잠겨 있습니다.

1. 측면 패널 아래쪽의 **Add to Dataset & Next**를 클릭합니다(키보드 단축키: macOS는 <kbd>⌘ Enter</kbd>, 그 외는 <kbd>Ctrl Enter</kbd>). LangSmith가 현재 실행을 대기열의 [기본 데이터셋](annotation-queues.md#basic-details)에 추가하거나, 기본값이 설정되어 있지 않으면 하나를 선택하라는 메시지를 표시합니다. 그런 다음 대기열이 다음 실행으로 이동합니다.

저장된 예제의 `outputs` 필드는 JSON으로 저장됩니다. 예를 들면 다음과 같습니다.

```json
{
  "assertions": [
    {
      "key": "must_cite_source",
      "comment": "The response cites the source URL it is drawing from."
    },
    {
      "key": "must_not_invent_url",
      "comment": "The response does not include URLs that do not appear in the inputs."
    }
  ]
}
```

예제의 `inputs` 필드에는 실행의 입력이, 변경했다면 편집한 버전이 저장됩니다. 저장된 예제의 전체 형태는 [예제 데이터 형식](example-data-format.md)을 참고하세요.

## 어서션으로 평가하기

`reference_outputs["assertions"]`에서 저장된 어서션을 읽고 어서션마다 피드백 점수를 하나씩 반환하는 [오프라인 평가자](evaluation-concepts.md#offline-evaluations)를 작성합니다. 최소 형태는 다음과 같습니다.

```python
def grade_against_assertions(outputs: dict, reference_outputs: dict) -> list[dict]:
    """Return one feedback score per assertion."""
    feedback = []
    for assertion in reference_outputs["assertions"]:
        # Replace with your scoring logic: LLM judge, regex, schema check, and so on.
        score = ...
        feedback.append({"key": assertion["key"], "score": score})
    return feedback
```

각 주장에 점수를 매기는 방법은 직접 정할 수 있습니다. 일반적인 패턴은 세 가지이며 한 평가자에서 결합할 수 있습니다.

- **[LLM-as-a-judge](llm-as-judge.md)**: 각 어서션에 대해 애플리케이션의 출력과 어서션의 `comment`로 모델에 프롬프트를 보내 점수를 반환하게 합니다. 주장이 주관적이거나 기계적으로 확인하기 어려울 때 가장 적합합니다.
- **[코드 기반 검사](code-evaluator-ui.md)**: 각 어서션에 대해 정규식 일치, 스키마 유효성 검사, 부분 문자열 포함 여부처럼 어서션의 `key`를 기준으로 하는 결정적 검사를 실행합니다. 주장에 명확하고 기계적인 답이 있을 때 가장 적합합니다.
- **[부분 점수 채점](multiple-scores.md)**: 불리언 대신 숫자 점수(예: 0.0~1.0)를 반환해 척도로 채점하고, 주장을 전부는 아니지만 일부 충족하는 출력에 "부분 점수"를 줍니다.
