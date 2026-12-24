<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-patterns | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents 패턴

LangSmith Managed Agents 패턴으로 흔히 쓰는 워크플로를 위한 에이전트를 만듭니다.

패턴은 메모리, 스케줄, 채널, 브라우저, 서브에이전트 같은 LangSmith Managed Agents 기본 요소를 결합해 실제로 동작하는 에이전트를 만듭니다. 각 가이드를 출발점으로 삼아 지침과 도구를 자신의 워크플로에 맞게 조정하세요.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

![중앙의 에이전트가 채널, 스케줄, 메모리, 도구, 연결, 샌드박스, 서브에이전트, 스킬이라는 여덟 가지 Managed Agents 기본 요소에 연결된 모습.](../../langsmith/img/managed-agents-patterns-light.png.webp)

## 패턴

- [감시 모드](managed-agents-watch-mode.md): Slack 스레드나 채널을 따라가면서 기본적으로는 조용히 있고, 스레드 범위의 확인 작업을 관리합니다.
- [목표](managed-agents-goal-oriented.md): 여러 턴에 걸친 결과를 사용자 메모리에 기록하고, 반복되는 하트비트로 끝까지 이행하게 합니다.
- [하트비트](managed-agents-heartbeats.md): 사람마다 일정한 주기로 깨어나 대기 중인 작업을 확인하고, 필요할 때만 메시지를 보냅니다.
- [드리밍](managed-agents-dreaming.md): 대화 중에 메모를 남기고 밤사이 이를 지속되는 사용자 메모리로 통합합니다.
- [플레이북](managed-agents-playbooks.md): 공유 스킬을 사용자별 기본 설정과 스케줄을 갖춘, 채택할 수 있는 워크플로로 바꿉니다.
- [스웜](managed-agents-swarm.md): 기본 제공 `general-purpose` 비동기 서브에이전트, 전문 작업자, 대화 포크로 병렬 작업을 펼칩니다.

## 전체 예제

이 패턴들을 하나의 에이전트에 결합한 완전한 배포는 [Persistent Agent 샘플](https://github.com/langchain-samples/Persistent-Agent)을 참고하세요. 이 샘플은 Slack 스레드 감시, 매시간 하트비트로 확인하는 메모리 기반 목표, 밤사이 드리밍, 채택할 수 있는 플레이북, 백그라운드 서브에이전트를 함께 사용합니다.
