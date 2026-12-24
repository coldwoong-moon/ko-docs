<!-- 원문: https://docs.langchain.com/langsmith/fleet/schedules | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 스케줄

Fleet 에이전트를 반복 실행하도록 스케줄을 구성합니다.

스케줄은 시간을 기준으로 에이전트를 반복 실행합니다. 메시지나 이벤트에 응답하는 것뿐 아니라 에이전트가 선제적으로 작업해야 할 때 스케줄을 사용하세요.

일반적인 사용 사례는 다음과 같습니다.

- **일일 브리핑**: 매일 아침 이메일, 캘린더 일정 또는 Slack 활동을 요약합니다.
- **메모리 종합**: 에이전트의 메모리 파일을 주기적으로 검토하고 통합하여 컨텍스트를 깔끔하고 관련성 있게 유지합니다.
- **선제적 연락**: 주간 상태 업데이트, 후속 조치 알림 또는 정기 보고서의 초안을 작성합니다.
- **데이터 모니터링**: 정해진 주기로 대시보드, 메트릭 또는 피드를 확인하고 주목할 만한 내용을 알립니다.

!!! tip

    Slack 메시지나 이메일 같은 이벤트를 기준으로 에이전트를 시작하려면 대신 [채널](channels.md)을 사용하세요.

## 스케줄 추가하기

스케줄을 추가하는 방법은 다음과 같습니다.

1. **Schedules** 섹션에서 **+ Add**를 클릭합니다.
1. 스케줄이 실행될 시간을 선택합니다.

    !!! note

        스케줄은 UTC 기준입니다. 스케줄을 구성할 때 원하는 실행 시간을 UTC로 변환하세요.

1. (선택 사항) **Prompt**를 추가합니다. 사용자 지정 프롬프트로 예약된 실행마다 에이전트가 할 일을 지시할 수 있습니다. 예를 들면 다음과 같습니다.

    - "Summarize my unread emails from the last 24 hours and post a digest to #team-updates in Slack."(지난 24시간 동안 읽지 않은 이메일을 요약하고 Slack의 #team-updates에 요약본을 게시해 줘.)
    - "Review your memory files and consolidate any redundant or outdated entries."(메모리 파일을 검토하고 중복되거나 오래된 항목을 통합해 줘.)

1. **Create schedule**을 클릭합니다.
1. **Save changes**를 클릭합니다.
