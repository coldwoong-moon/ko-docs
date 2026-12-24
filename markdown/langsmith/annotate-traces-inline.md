<!-- 원문: https://docs.langchain.com/langsmith/annotate-traces-inline | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스와 실행에 인라인으로 주석 달기

LangSmith에서는 애플리케이션 안에서 트레이스에 직접 피드백으로 주석을 달 수 있습니다. 사용자의 의견이나 특정 문제에 대한 메모처럼 트레이스에 맥락을 추가하는 데 유용합니다.
트레이스에는 인라인으로 주석을 달거나, 실행을 하나씩 자세히 살펴보고 피드백을 기록할 수 있는 주석 대기열로 트레이스를 보내 주석을 달 수 있습니다.
피드백 태그는 [워크스페이스](administration-overview.md#workspaces)와 연결됩니다.

대신 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)에 트레이스 검토를 요청하려면 트레이스 보기에서 **Flag for Engine**을 클릭하세요. 자세한 내용은 [Engine에 트레이스 표시하기](https://docs.langchain.com/langsmith/engine-recommendations#flag-a-trace-for-engine)를 참고하세요.

!!! note

    **루트 스팬뿐 아니라 트레이스의 모든 중간 실행(스팬)에 사용자 피드백을 붙일 수 있습니다.**

    이는 RAG 파이프라인의 검색 단계나 생성 단계처럼 LLM 애플리케이션의 특정 부분을 비평하는 데 유용합니다.

트레이스에 인라인으로 주석을 달려면 트레이스에 속한 특정 실행의 트레이스 보기에서 점 세 개 메뉴(`...`)를 연 다음 **Notes**를 클릭합니다.

그러면 워크스페이스와 연결된 피드백 태그 중에서 선택하고 특정 태그에 점수를 추가할 수 있는 창이 열립니다. 독립적인 의견을 추가할 수도 있습니다. 워크스페이스의 피드백 태그를 설정하려면 [피드백 기준 설정하기](set-up-feedback-criteria.md)를 따르세요.
창 안에서 새 피드백 기준을 설정할 수도 있습니다.

LangSmith UI의 인라인 피드백과 메모는 트레이스의 [보존 등급](usage-and-billing.md#data-retention-auto-upgrades)을 바꾸지 않습니다. 다른 작업이 명시적으로 보존을 연장하지 않는 한 트레이스는 프로젝트에 설정된 보존을 유지합니다.

![주석 사이드바](../../langsmith/img/annotation-sidebar.png.webp)

표시된 키보드 단축키를 사용하면 주석 과정을 간소화할 수 있습니다.
