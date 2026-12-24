<!-- 원문: https://docs.langchain.com/langsmith/set-up-feedback-criteria | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 피드백 기준 설정하기

!!! tip

    **권장 자료**

    이 내용을 살펴보기 전에 다음을 읽어 두면 도움이 됩니다.

    - [추적과 피드백에 대한 개념 안내](observability-concepts.md)
    - [피드백 데이터 형식 참조 안내](feedback-data-format.md)

[LangSmith UI](https://smith.langchain.com)에서는 피드백 기준을 피드백 태그라고 부릅니다. 사람 피드백의 경우 연속형, 범주형, 자유 형식 피드백으로 새 피드백 기준을 설정할 수 있습니다.

!!! info

    SDK를 사용해 프로그램으로 피드백 태그를 관리할 수도 있습니다. [프로그램으로 피드백과 주석 대기열 관리하기](annotation-queues-sdk.md)를 참고하세요.

강제 피드백 태그는 워크스페이스 전체에서 해당 키의 규칙을 정하므로 [주석 대기열](annotation-queues.md)과 [트레이스](annotate-traces-inline.md)의 피드백 양식이 이를 따릅니다. 강제 피드백 태그를 만들고, 편집하고, 삭제하려면 `feedback-configs:manage-enforced` 권한이 필요합니다. 내장된 [워크스페이스 관리자](rbac.md#workspace-admin) 역할에는 이 권한이 포함되어 있습니다. [사용자 지정 역할](rbac.md#custom-roles)에 이 접근 권한을 주려면 해당 권한을 부여하세요.

새 피드백 기준을 설정하려면 **Settings** > **Workspace** > **Enforced Feedback Tags**로 이동한 다음 **+ Enforced feedback tag**를 클릭합니다. 강제 피드백 태그의 변경이 적용되기까지 몇 분이 걸립니다.

## 연속형 피드백

연속형 피드백의 경우 피드백 태그 이름을 입력한 다음 최솟값과 최댓값을 선택합니다. 부동 소수점 수를 포함해 이 범위 안의 모든 값이 피드백 점수로 허용됩니다.

![Continuous 유형이 선택된 강제 피드백 태그 양식. Feedback Tag 이름과 Minimum, Maximum 필드가 표시됩니다.](../../langsmith/img/feedback-continuous-light.png.webp)

## 범주형 피드백

범주형 피드백의 경우 피드백 태그 이름을 입력한 다음 각각 점수에 대응하는 범주의 목록을 추가합니다. 피드백을 제공할 때 이 범주 중 하나를 피드백 점수로 선택할 수 있습니다.
범주 레이블과 점수는 각각 `value`와 `score` 필드에 피드백으로 기록됩니다.

![Categorical 유형이 선택된 강제 피드백 태그 양식. Allow multiple selections 스위치와 레이블 및 점수의 Categories 목록이 표시됩니다.](../../langsmith/img/feedback-categorical-light.png.webp)

### 다중 선택 허용하기

기본적으로 검토자는 범주를 정확히 하나 고릅니다. 대화가 다루는 모든 주제처럼 같은 항목에 여러 범주를 고를 수 있게 하려면 범주형 태그를 만들거나 편집할 때 **Allow multiple selections**를 켜세요. 이 설정이 있는 태그는 태그 목록에 **Multi-select** 배지가 표시됩니다.

LangSmith는 각 선택을 태그의 키 아래에 별도의 피드백 항목으로 저장합니다. 선택을 해제하면 해당 항목이 삭제됩니다. [주석 대기열](annotation-queues.md)에서 필수 다중 선택 항목은 하나 이상 선택해야 합니다.

한 실행이 다중 선택 태그의 키 아래에 여러 점수를 가질 수 있으므로 [복합 평가자](composite-evaluators-ui.md)에는 이 태그를 포함할 수 없습니다.

주석 대기열의 완료된 실행을 CSV로 다운로드하면 각 다중 선택 태그는 하나의 열을 유지합니다. 각 실행의 셀에는 서로 다른 선택이 검토자가 고른 순서대로 세미콜론으로 구분되어 나열됩니다. 여러 검토자가 고른 선택은 한 번만 나타납니다. **Include reviewer detail (name, comment per row)**을 선택하면 대신 셀에 각 검토자의 피드백이 나열됩니다.

범주가 10개를 넘는 태그는 단일 선택과 다중 선택 태그 모두 검토 창에 옵션 목록 대신 검색 상자를 표시합니다.

## 자유 형식 피드백

자유 형식 피드백의 경우 피드백 태그 이름을 입력하고 유형으로 **Freeform**을 선택합니다. 검토자는 점수나 범주 대신 텍스트를 입력합니다. [주석 대기열](annotation-queues.md)에서는 자유 형식 루브릭 항목에 각 입력이 저장되기 전에 일치해야 하는 **Regex validator**도 설정할 수 있습니다. 정성적인 관찰이나 설명에 자유 형식 태그를 사용하세요.

![Freeform 유형이 선택된 강제 피드백 태그 양식. Feedback Tag 이름과 Type 필드만 표시됩니다.](../../langsmith/img/feedback-freeform-light.png.webp)

## 함께 보기

- [어서션 사용하기](assertions.md): [LangSmith Engine](https://docs.langchain.com/langsmith/engine)이 반복되는 문제에 대해 제안하는 자유 형식 인수 기준을 검토합니다.
- [주석 대기열 사용하기](annotation-queues.md): 검토 루브릭에서 피드백 태그를 사용합니다.
