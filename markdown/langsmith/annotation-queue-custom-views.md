<!-- 원문: https://docs.langchain.com/langsmith/annotation-queue-custom-views | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 주석 대기열용 사용자 지정 보기 만들기

Engine으로 사용자 지정 보기를 만들어 주석 대기열에서 실행과 스레드가 검토자에게 어떻게 표시되는지 제어합니다.

*사용자 지정 보기*(custom view)는 [주석 대기열](annotation-queues.md)의 가운데 창에 있는 기본 트레이스 보기를 [Engine](https://docs.langchain.com/langsmith/ask-engine)에 설명한 표시 화면으로 대체합니다. 도구 호출을 뺀 채팅 대화 기록이나 질문과 답변 카드처럼, 검토자가 점수를 매기는 데 필요한 것만 보여 주고 싶을 때 사용합니다.

사용자 지정 보기는 표시 전용입니다. LangSmith API나 네트워크를 호출할 수 없으며, 항목 목록, 루브릭, 검토자가 제출하는 피드백을 변경하지 않습니다. 사용자 지정 보기는 워크스페이스 리소스이므로 하나의 보기를 여러 대기열에서 사용할 수 있습니다.

사용자 지정 보기는 사용 중단될 예정인 [사용자 지정 출력 렌더링](custom-output-rendering.md)을 잇는 기능입니다. 대기열은 둘 중 하나만 사용할 수 있으며 둘 다 사용할 수는 없습니다.

!!! note

    사용자 지정 보기는 LangSmith Cloud에서 기본적으로 켜져 있습니다. 셀프 호스팅 LangSmith에서는 [Engine 채팅이 활성화된](https://docs.langchain.com/langsmith/self-host-insights-chat) v0.18 이상이 필요합니다.

## 요구 사항

- 대기열의 사용자 지정 보기를 만들거나, 편집하거나, 이름을 바꾸거나, 제거하려면 그 대기열에 대한 `annotation-queues:update` 권한이 필요합니다.
- 워크스페이스에서 보기를 삭제하려면 `annotation-queues:delete` 권한도 필요합니다.
- 사용자 지정 보기는 [단일 실행 주석 대기열](annotation-queues.md#single-run-annotation-queues)에서만 사용할 수 있으며 쌍별 대기열에서는 사용할 수 없습니다.

## 사용자 지정 보기 만들기

대기열의 사용자 지정 보기를 만들려면 다음과 같이 합니다.

1. 주석 대기열을 엽니다.
1. 항목 머리글에서 **Custom view** 토글을 켭니다. 대기열에 아직 보기가 없으면 창에 **No custom view configured for this annotation queue**가 표시됩니다.
1. **New custom view**를 클릭합니다. 채팅 패널이 열리고 Engine이 **What should reviewers see?**라고 묻습니다.
1. 보기를 설명하거나 **Show it as a chat conversation**, **Summarize as a Q&A card**, **Hide tool calls and system messages** 같은 제안을 선택합니다.
1. 현재 대기열 항목을 렌더링하는 실시간 미리보기를 확인합니다. 보기가 원하는 모습이 될 때까지 Engine에 변경 사항을 계속 설명합니다.
1. **Save**를 클릭하고 **Name your custom view** 대화 상자에 이름을 입력한 다음 **Save view**를 클릭합니다.

**Save**를 클릭하기 전까지는 아무것도 저장되지 않습니다. 초안을 버리려면 **Cancel**을 클릭합니다.

하나의 보기가 대기열의 모든 항목을 렌더링합니다. 대기열에 실행과 스레드가 모두 있으면 두 항목 유형을 모두 처리하도록 Engine에 요청하세요.

## 여러 대기열에서 보기 재사용하기

워크스페이스에 이미 있는 보기를 연결하려면 다음 중 하나를 수행합니다.

- 비어 있는 사용자 지정 보기 창에서 **Use an existing view**를 클릭하고 보기를 선택합니다.
- 대기열 설정의 **Custom View**에 있는 **Select a custom view** 선택기에서 보기를 선택합니다.

대기열에 [사용자 지정 출력 렌더링](custom-output-rendering.md#for-annotation-queues)이 켜져 있으면 설정 선택기가 비활성화됩니다. 사용자 지정 보기를 사용하려면 사용자 지정 출력 렌더링을 끄세요.

## 보기 편집하고 관리하기

**Custom view** 토글을 켠 상태에서 항목 머리글의 **Edit**를 클릭하면 보기 메뉴가 열립니다.

- **Edit current view**: Engine으로 저장된 보기를 다시 열고 변경 사항을 설명합니다.
- **Rename view**: 이름을 변경합니다. 새 이름은 그 보기를 사용하는 모든 대기열에 표시됩니다.
- **New custom view**: 이 대기열용으로 다른 보기를 만듭니다.
- **Remove custom view**: 이 대기열에서 보기를 분리합니다. 보기는 다른 대기열을 위해 워크스페이스에 남습니다.
- **Delete view**: 워크스페이스에서 보기를 삭제합니다. 그 보기를 사용하는 모든 대기열에서 제거되며 되돌릴 수 없습니다.

다른 대기열에서도 사용하는 보기의 편집 내용을 저장할 때 LangSmith는 적용 방법을 묻습니다.

- **Update for all queues**: 공유된 보기를 나타나는 모든 곳에서 변경합니다.
- **Save as new view**: 이 대기열만 사용하는 사본을 저장합니다.

## 기본 보기와 사용자 지정 보기 전환하기

항목 머리글의 **Custom view** 토글은 기본 트레이스 보기와 대기열의 사용자 지정 보기 사이를 전환합니다. 대기열에 사용자 지정 보기가 있으면 검토자는 그 보기에서 시작합니다. LangSmith는 대기열별로 각 검토자의 선택을 기억합니다.

## 함께 보기

- [주석 대기열 사용하기](annotation-queues.md)
- [Engine과 채팅하기](https://docs.langchain.com/langsmith/ask-engine)
- [사용자 지정 앱](custom-apps.md)
